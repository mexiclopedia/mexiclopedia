-- Luis 24/12: el avance guardado NUNCA gana la carta al día siguiente. Al recalcularse con la carta nueva
-- llega como máximo al 99 %, y el jugador decide si compra el último %. Lo que valía de más queda
-- guardado aparte (avance_extra) y vuelve al saldo M cuando gana la carta. Sin cierre automático.
alter table public.profiles add column if not exists avance_extra integer not null default 0;

create or replace function public.mk_recalc(p profiles, ap numeric) returns profiles
language plpgsql stable set search_path to 'public' as $$
declare total int := coalesce(p.avance_m, 0) + coalesce(p.avance_extra, 0); ex int;
begin
  if ap is null or ap <= 0 then return p; end if;
  if total::numeric / ap * 100 > 99 then
    ex := greatest(0, floor(total - 0.99 * ap))::int;
    p.avance_m := total - ex; p.avance_extra := ex; p.avance_pct := 99;
  else
    p.avance_m := total; p.avance_extra := 0; p.avance_pct := round(total::numeric / ap * 100, 2);
  end if;
  return p;
end $$;

create or replace function public.mercado_comprar(monto integer)
 returns json language plpgsql security definer set search_path to 'public' as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); r mercado_dia; precio numeric; maxm int; pc numeric; gano boolean := false; sob int := 0;
begin
  if h < 9 or h >= 19 then raise exception 'mercado_cerrado'; end if;
  select * into p from profiles where user_id = auth.uid() for update;
  r := mercado_carta(d);
  if exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id) then raise exception 'ya_la_tienes'; end if;
  if p.mk_lock is null or p.mk_lock_hasta < mk_now() then raise exception 'precio_vencido'; end if;
  if p.avance_dia is distinct from d then p := mk_recalc(p, r.apertura); end if;
  precio := p.mk_lock;
  maxm := ceil((100 - p.avance_pct) / 100 * precio - 1e-9);
  if monto is null or monto < 1 then raise exception 'monto_invalido'; end if;
  if monto > maxm then monto := maxm; end if;
  if monto > p.saldo_m then raise exception 'saldo_insuficiente'; end if;
  if monto < 1 then raise exception 'monto_invalido'; end if;
  pc := least(100 - p.avance_pct, round(monto / precio * 100, 2));
  insert into mercado_ordenes (user_id, dia, at, m, pct, cot) values (p.user_id, d, mk_now(), monto, pc, p.mk_lock);
  p.saldo_m := p.saldo_m - monto;
  p.avance_m := p.avance_m + monto;
  p.avance_pct := p.avance_pct + pc;
  if p.avance_pct >= 99.95 then
    perform mercado_dar(p.user_id, r.card_id);
    sob := coalesce(p.avance_extra, 0);
    p.saldo_m := p.saldo_m + sob;
    p.avance_m := 0; p.avance_pct := 0; p.avance_extra := 0; gano := true;
  end if;
  update profiles set saldo_m = p.saldo_m, avance_m = p.avance_m, avance_pct = p.avance_pct, avance_extra = p.avance_extra, avance_dia = d,
                      mk_lock = null, mk_lock_hasta = null where user_id = p.user_id;
  return json_build_object('m', monto, 'pct', pc, 'avance_pct', case when gano then 100 else p.avance_pct end,
                           'avance_m', p.avance_m + p.avance_extra, 'saldo_m', p.saldo_m, 'gano', gano, 'sobrante', sob);
end $$;

create or replace function public.mercado_estado()
 returns json language plpgsql security definer set search_path to 'public' as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); ab boolean; dm date; r mercado_dia;
        cot numeric; own boolean; cierre json; hist json; forma json; ords json; falta json; tf mercado_falta;
        tiene int; total int; q profiles;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  ab := h >= 9 and h < 19;
  dm := d;
  if h < 9 then dm := coalesce((select max(dia) from mercado_dia where dia < d), d); end if;
  r := mercado_carta(dm);
  if exists (select 1 from mercado_dia where dia = d - 1) then perform mercado_tick(d - 1); end if;
  cot := case when dm = d and h >= 9 then mercado_tick(dm)
              else coalesce((select v from mercado_hist where dia = dm order by t desc limit 1), r.apertura) end;
  own := exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id);

  -- sin cierre automático: el avance guardado llega como máximo al 99 % de la carta del día (Luis 24/12)
  if ab and p.avance_dia is distinct from d then
    p := mk_recalc(p, r.apertura);
    p.avance_dia := d;
    update profiles set avance_pct = p.avance_pct, avance_dia = p.avance_dia, avance_m = p.avance_m, avance_extra = p.avance_extra
     where user_id = p.user_id;
  end if;
  if p.mk_cierre is not null and (p.mk_cierre ->> 'dia')::date = dm then cierre := p.mk_cierre; end if;

  select coalesce(json_agg(json_build_array(round(mercado_hora(t), 4), v) order by t), '[]') into hist
    from mercado_hist where dia = dm;
  select case when count(*) = 0 then null else json_agg(json_build_array(s, f) order by s) end into forma from (
    select s, round(avg(rel), 4) f from (
      select (floor(mercado_hora(q2.t) * 2) / 2) s, q2.v / m.apertura rel
        from mercado_hist q2 join (select * from mercado_dia where rareza = r.rareza and dia < d order by dia desc limit 10) m on m.dia = q2.dia
    ) z group by s) y;
  select coalesce(json_agg(json_build_object('h', to_char(at at time zone 'America/Mexico_City', 'FMHH24:MI'),
                  'm', o.m, 'pct', o.pct, 'cot', o.cot) order by at), '[]') into ords
    from mercado_ordenes o where o.user_id = p.user_id and o.dia = dm;

  select count(*) into total from cards where active;
  select count(*) into tiene from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
  if ab and total > 0 and tiene * 2 >= total and tiene < total then
    select * into tf from mercado_falta where user_id = p.user_id and dia = d;
    if not found then
      insert into mercado_falta (user_id, dia, card_id)
      select p.user_id, d, k.id from cards k where k.active
         and not exists (select 1 from collection c where c.user_id = p.user_id and c.card_id = k.id)
       order by random() limit 1
      on conflict do nothing;
      select * into tf from mercado_falta where user_id = p.user_id and dia = d;
    end if;
  end if;
  if tf.card_id is not null then
    select json_build_object('carta', mercado_carta_json(tf.card_id), 'precio', greatest(1, round(mercado_dias(k.rarity) * mercado_m_dia())),
           'comprada', tf.comprada or exists (select 1 from collection c where c.user_id = p.user_id and c.card_id = tf.card_id))
      into falta from cards k where k.id = tf.card_id;
  end if;

  q := case when ab then p else mk_recalc(p, r.apertura) end;
  return json_build_object('dia', dm, 'abierto', ab, 'antes', h < 9, 'hora', round(h, 4), 'server_now', mk_now(),
    'carta', mercado_carta_json(r.card_id), 'apertura', r.apertura, 'especial', r.especial, 'prob', mercado_prob(r.rareza),
    'cot', cot, 'hist', hist, 'forma', forma, 'ya_la_tienes', own, 'cierre', cierre,
    'avance_m', coalesce(p.avance_m, 0) + coalesce(p.avance_extra, 0), 'avance_pct', q.avance_pct,
    'saldo_m', p.saldo_m, 'ordenes', ords, 'falta', falta, 'socio', false);
end $$;
