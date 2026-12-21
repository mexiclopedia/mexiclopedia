-- Mercado (hoja sec. 5): carta del día 9:00-19:00 CDMX, cotización viva, avance guardado en M,
-- cierre automático al 100 %, carta que te falta desde el 50 % del álbum. Misión 9 = primera compra.
-- Todo pasa por funciones: las tablas no tienen políticas (el navegador no las lee directo).

create table if not exists public.mercado_dia (
  dia      date primary key,
  card_id  text not null references public.cards,
  rareza   text not null,
  apertura int  not null,
  especial boolean not null default false,       -- uno de los 2 días al azar de la semana (L 60 · UL 30 · FA 10)
  creada   timestamptz not null default now()
);
create table if not exists public.mercado_semana (lunes date primary key, dias int[] not null);  -- 0 = lunes … 6 = domingo
create table if not exists public.mercado_hist (
  dia date not null, t timestamptz not null, v numeric not null, primary key (dia, t)
);
create table if not exists public.mercado_ordenes (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  dia date not null, at timestamptz not null default now(),
  m int not null, pct numeric not null, cot numeric not null
);
create index if not exists mercado_ordenes_dia on public.mercado_ordenes (dia, at);
create index if not exists mercado_ordenes_user on public.mercado_ordenes (user_id);
create table if not exists public.mercado_falta (
  user_id uuid not null references auth.users on delete cascade,
  dia date not null, card_id text not null references public.cards,
  comprada boolean not null default false,
  primary key (user_id, dia)
);
alter table public.mercado_dia     enable row level security;
alter table public.mercado_semana  enable row level security;
alter table public.mercado_hist    enable row level security;
alter table public.mercado_ordenes enable row level security;
alter table public.mercado_falta   enable row level security;

alter table public.profiles add column if not exists avance_m   int not null default 0 check (avance_m >= 0); -- avance guardado, en M pagados
alter table public.profiles add column if not exists avance_dia date;            -- día de la carta con la que se calculó avance_pct
alter table public.profiles add column if not exists avance_pct numeric not null default 0;
alter table public.profiles add column if not exists mk_lock    numeric;         -- cotización bloqueada 1 minuto
alter table public.profiles add column if not exists mk_lock_hasta timestamptz;
alter table public.profiles add column if not exists mk_cierre  json;            -- último cierre automático {dia, card, pct, v, sobrante}

-- Reloj del Mercado (en pruebas locales se reemplaza para simular otras horas).
create or replace function public.mk_now() returns timestamptz
language sql stable as $$ select now() $$;

-- Saldo diario mediano de los jugadores en su primer mes (hoja: ~13 M/día, recalculado cada semana).
-- Mientras no haya jugadores suficientes se usa el valor de la hoja.
create or replace function public.mercado_m_dia() returns numeric
language sql stable as $$ select 13::numeric $$;

create or replace function public.mercado_dias(r text) returns numeric
language sql immutable as $$
  select case r when 'C' then 0.5 when 'R' then 1 when 'UR' then 1.5 when 'M' then 2 when 'L' then 3 when 'UL' then 7 when 'FA' then 14 else 1 end
$$;

create or replace function public.mercado_hora(t timestamptz) returns numeric
language sql stable as $$
  select extract(hour from t at time zone 'America/Mexico_City') + extract(minute from t at time zone 'America/Mexico_City') / 60.0
       + floor(extract(second from t at time zone 'America/Mexico_City')) / 3600.0
$$;

create or replace function public.mercado_ts(d date, h numeric) returns timestamptz
language sql stable as $$ select (d + make_interval(secs => h * 3600)) at time zone 'America/Mexico_City' $$;

-- Carta del día (se elige la primera vez que alguien la pide).
create or replace function public.mercado_carta(d date) returns public.mercado_dia
language plpgsql security definer set search_path = public as $$
declare r mercado_dia; lun date := d - (extract(isodow from d)::int - 1); ds int[]; esp boolean;
        w jsonb; tot numeric := 0; x numeric; k text; cid text;
begin
  select * into r from mercado_dia where dia = d;
  if found then return r; end if;
  select dias into ds from mercado_semana where lunes = lun;
  if not found then
    select array_agg(g order by random()) into ds from (select g from generate_series(0, 6) g order by random() limit 2) s;
    insert into mercado_semana values (lun, ds) on conflict do nothing;
    select dias into ds from mercado_semana where lunes = lun;
  end if;
  esp := (extract(isodow from d)::int - 1) = any(ds);
  w := case when esp then '{"L":60,"UL":30,"FA":10}'::jsonb
            else '{"C":25,"R":25,"UR":20,"M":15,"L":10,"UL":4,"FA":1}'::jsonb end;
  -- solo rarezas con alguna carta activa que no haya salido en los últimos 90 días
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') into w from jsonb_each(w) e
   where exists (select 1 from cards c where c.active and c.rarity = e.key
                   and not exists (select 1 from mercado_dia m where m.card_id = c.id and m.dia > d - 90 and m.dia < d));
  if w = '{}' then   -- día especial sin L/UL disponibles: pesos normales
    select coalesce(jsonb_object_agg(e.key, e.value), '{}') into w from jsonb_each('{"C":25,"R":25,"UR":20,"M":15,"L":10,"UL":4,"FA":1}'::jsonb) e
     where exists (select 1 from cards c where c.active and c.rarity = e.key
                     and not exists (select 1 from mercado_dia m where m.card_id = c.id and m.dia > d - 90 and m.dia < d));
  end if;
  if w = '{}' then raise exception 'mercado_sin_cartas'; end if;
  select sum(value::numeric) into tot from jsonb_each_text(w);
  x := random() * tot;
  for k in select key from jsonb_each_text(w) order by key loop
    x := x - (w ->> k)::numeric;
    exit when x < 0;
  end loop;
  select c.id into cid from cards c where c.active and c.rarity = k
     and not exists (select 1 from mercado_dia m where m.card_id = c.id and m.dia > d - 90 and m.dia < d)
   order by random() limit 1;
  insert into mercado_dia (dia, card_id, rareza, apertura, especial)
  values (d, cid, k, greatest(1, round(mercado_dias(k) * mercado_m_dia())), esp) on conflict do nothing;
  select * into r from mercado_dia where dia = d;
  return r;
end $$;

-- Cotización viva: un punto cada 5 min; compara lo comprado en los últimos 15 min con un ritmo de referencia
-- (10 % de la carta cada 15 min). Más rápido sube, más lento baja, 1 % por paso como máximo. Piso ½, techo ×2.
create or replace function public.mercado_tick(d date) returns numeric
language plpgsql security definer set search_path = public as $$
declare r mercado_dia; t0 timestamptz := mercado_ts(d, 9); t1 timestamptz := mercado_ts(d, 19);
        lim timestamptz := least(mk_now(), t1); lt timestamptz; lv numeric; nt timestamptz; rate numeric; ref numeric; x numeric;
begin
  select * into r from mercado_dia where dia = d for update;
  if not found then return null; end if;
  if mk_now() < t0 then return r.apertura; end if;
  select t, v into lt, lv from mercado_hist where dia = d order by t desc limit 1;
  if lt is null then
    insert into mercado_hist values (d, t0, r.apertura);
    lt := t0; lv := r.apertura;
  end if;
  ref := r.apertura * 0.10;
  while lt + interval '5 minutes' <= lim loop
    nt := lt + interval '5 minutes';
    select coalesce(sum(m), 0) into rate from mercado_ordenes where dia = d and at > nt - interval '15 minutes' and at <= nt;
    x := greatest(-1, least(1, (rate - ref) / ref));
    lv := least(2 * r.apertura, greatest(0.5 * r.apertura, lv * (1 + 0.01 * x)));
    insert into mercado_hist values (d, nt, round(lv, 2)) on conflict do nothing;
    lt := nt;
  end loop;
  return round(lv, 2);
end $$;

create or replace function public.mercado_dar(uid uuid, cid text) returns void
language sql security definer set search_path = public as $$
  insert into collection (user_id, card_id) values (uid, cid)
  on conflict (user_id, card_id) do update set qty = collection.qty + 1
$$;

create or replace function public.mercado_prob(r text) returns text
language sql stable set search_path = public as $$
  select case when n = 0 then '' else
    replace(to_char(e / n * 100, 'FM990.000'), ',', '.') || ' %' end
  from (select (select count(*) from cards where active and rarity = r)::numeric n,
               case r when 'C' then 3 when 'R' then 0.8 when 'UR' then 0.57 when 'M' then 0.365 when 'L' then 0.21 when 'UL' then 0.045 else 0.01 end::numeric e) s
$$;

create or replace function public.mercado_carta_json(cid text) returns json
language sql stable set search_path = public as $$
  select json_build_object('id', id, 'num', num, 'nombre', name, 'rareza', rarity, 'universo', universe, 'tema', theme, 'img', img)
  from cards where id = cid
$$;

-- Estado del Mercado para la pantalla. Hace el recálculo diario del avance y el cierre automático.
create or replace function public.mercado_estado() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); ab boolean; dm date; r mercado_dia;
        cot numeric; own boolean; cierre json; hist json; forma json; ords json; falta json; tf mercado_falta;
        tiene int; total int; sob int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  ab := h >= 9 and h < 19;
  dm := d;
  if h < 9 then dm := coalesce((select max(dia) from mercado_dia where dia < d), d); end if;
  r := mercado_carta(dm);
  -- termina la gráfica de ayer hasta las 19:00 (sirve para la previsión de los días siguientes)
  if exists (select 1 from mercado_dia where dia = d - 1) then perform mercado_tick(d - 1); end if;
  cot := case when dm = d and h >= 9 then mercado_tick(dm)
              else coalesce((select v from mercado_hist where dia = dm order by t desc limit 1), r.apertura) end;
  own := exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id);

  if ab then
    -- recálculo diario: el avance guardado (en M) vale avance_m / apertura de la carta de hoy
    if p.avance_dia is distinct from d then
      p.avance_pct := round(p.avance_m::numeric / r.apertura * 100, 2);
      p.avance_dia := d;
    end if;
    -- cierre automático al abrir el Mercado (nunca sobre una carta que ya tienes)
    if p.avance_pct >= 100 and not own then
      sob := greatest(0, p.avance_m - r.apertura);
      perform mercado_dar(p.user_id, r.card_id);
      p.mk_cierre := json_build_object('dia', d, 'card', r.card_id, 'pct', round(p.avance_pct), 'v', p.avance_m, 'sobrante', sob);
      p.saldo_m := p.saldo_m + sob;
      p.avance_m := 0; p.avance_pct := 0;
      own := true;
    end if;
    update profiles set avance_pct = p.avance_pct, avance_dia = p.avance_dia, avance_m = p.avance_m,
                        saldo_m = p.saldo_m, mk_cierre = p.mk_cierre where user_id = p.user_id;
  end if;
  if p.mk_cierre is not null and (p.mk_cierre ->> 'dia')::date = dm then cierre := p.mk_cierre; end if;

  select coalesce(json_agg(json_build_array(round(mercado_hora(t), 4), v) order by t), '[]') into hist
    from mercado_hist where dia = dm;
  -- previsión: forma media del día (v / apertura cada media hora) de las 10 últimas cartas de la misma rareza
  select case when count(*) = 0 then null else json_agg(json_build_array(s, f) order by s) end into forma from (
    select s, round(avg(rel), 4) f from (
      select (floor(mercado_hora(q.t) * 2) / 2) s, q.v / m.apertura rel
        from mercado_hist q join (select * from mercado_dia where rareza = r.rareza and dia < d order by dia desc limit 10) m on m.dia = q.dia
    ) z group by s) y;
  select coalesce(json_agg(json_build_object('h', to_char(at at time zone 'America/Mexico_City', 'FMHH24:MI'),
                  'm', o.m, 'pct', o.pct, 'cot', o.cot) order by at), '[]') into ords
    from mercado_ordenes o where o.user_id = p.user_id and o.dia = dm;

  -- la carta que te falta (desde el 50 % del álbum)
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

  return json_build_object('dia', dm, 'abierto', ab, 'antes', h < 9, 'hora', round(h, 4), 'server_now', mk_now(),
    'carta', mercado_carta_json(r.card_id), 'apertura', r.apertura, 'especial', r.especial, 'prob', mercado_prob(r.rareza),
    'cot', cot, 'hist', hist, 'forma', forma, 'ya_la_tienes', own, 'cierre', cierre,
    'avance_m', p.avance_m, 'avance_pct', case when ab then p.avance_pct else
        case when r.apertura > 0 then round(p.avance_m::numeric / r.apertura * 100, 2) else 0 end end,
    'saldo_m', p.saldo_m, 'ordenes', ords, 'falta', falta, 'socio', false);
end $$;

-- Bloquea la cotización 1 minuto para confirmar una orden.
create or replace function public.mercado_cotizar() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); r mercado_dia; cot numeric;
begin
  if h < 9 or h >= 19 then raise exception 'mercado_cerrado'; end if;
  select * into p from profiles where user_id = auth.uid() for update;
  r := mercado_carta(d);
  if exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id) then raise exception 'ya_la_tienes'; end if;
  cot := mercado_tick(d);
  update profiles set mk_lock = cot, mk_lock_hasta = mk_now() + interval '60 seconds' where user_id = p.user_id;
  return json_build_object('cot', cot, 'precio', cot, 'hasta', mk_now() + interval '60 seconds', 'server_now', mk_now());
end $$;

-- Compra avance con saldo M (monto exacto) a la cotización bloqueada.
create or replace function public.mercado_comprar(monto int) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); r mercado_dia; precio numeric; maxm int; pc numeric; gano boolean := false;
begin
  if h < 9 or h >= 19 then raise exception 'mercado_cerrado'; end if;
  select * into p from profiles where user_id = auth.uid() for update;
  r := mercado_carta(d);
  if exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id) then raise exception 'ya_la_tienes'; end if;
  if p.mk_lock is null or p.mk_lock_hasta < mk_now() then raise exception 'precio_vencido'; end if;
  if p.avance_dia is distinct from d then
    p.avance_pct := round(p.avance_m::numeric / r.apertura * 100, 2);
  end if;
  precio := p.mk_lock;                         -- Socio: ×0.9 (cuando exista el Socio)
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
    p.avance_m := 0; p.avance_pct := 0; gano := true;
  end if;
  update profiles set saldo_m = p.saldo_m, avance_m = p.avance_m, avance_pct = p.avance_pct, avance_dia = d,
                      mk_lock = null, mk_lock_hasta = null where user_id = p.user_id;
  return json_build_object('m', monto, 'pct', pc, 'avance_pct', case when gano then 100 else p.avance_pct end,
                           'avance_m', p.avance_m, 'saldo_m', p.saldo_m, 'gano', gano);
end $$;

-- La carta que te falta: entera, a 1× su apertura, solo con saldo M (el avance no cuenta).
create or replace function public.mercado_falta_comprar() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; d date := (mk_now() at time zone 'America/Mexico_City')::date; h numeric := mercado_hora(mk_now()); tf mercado_falta; precio int;
begin
  if h < 9 or h >= 19 then raise exception 'mercado_cerrado'; end if;
  select * into p from profiles where user_id = auth.uid() for update;
  select * into tf from mercado_falta where user_id = p.user_id and dia = d for update;
  if not found then raise exception 'sin_carta_que_falta'; end if;
  if tf.comprada or exists (select 1 from collection where user_id = p.user_id and card_id = tf.card_id) then raise exception 'ya_la_tienes'; end if;
  select greatest(1, round(mercado_dias(rarity) * mercado_m_dia())) into precio from cards where id = tf.card_id;
  if p.saldo_m < precio then raise exception 'saldo_insuficiente'; end if;
  update profiles set saldo_m = saldo_m - precio where user_id = p.user_id;
  update mercado_falta set comprada = true where user_id = p.user_id and dia = d;
  perform mercado_dar(p.user_id, tf.card_id);
  return json_build_object('card', tf.card_id, 'precio', precio, 'saldo_m', p.saldo_m - precio);
end $$;

-- Misión 9: compra tu primera parte en el Mercado.
create or replace function public.mision_ok(p public.profiles, i int) returns boolean
language plpgsql stable set search_path = public as $$
declare abiertos int; casillas int;
begin
  select count(*) into abiertos from openings where user_id = p.user_id;
  if i = 1 then return abiertos >= 1; end if;
  if i = 2 then return abiertos >= 3; end if;
  if i = 3 then return abiertos >= 5; end if;
  if i = 4 then return p.descubrio; end if;
  if i = 5 then return exists (select 1 from retos where user_id = p.user_id and estado = 'terminado'); end if;
  if i = 6 then return p.ambar_gastado > 0; end if;
  if i = 7 then return exists (select 1 from openings where user_id = p.user_id and kind like 'uni%'); end if;
  if i = 8 then return p.compartio; end if;
  if i = 9 then return exists (select 1 from mercado_ordenes where user_id = p.user_id); end if;
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $$;

revoke all on function public.mercado_carta(date), public.mercado_tick(date), public.mercado_dar(uuid, text)
  from public, anon, authenticated;
revoke all on function public.mercado_estado(), public.mercado_cotizar(), public.mercado_comprar(int), public.mercado_falta_comprar()
  from public, anon;
grant execute on function public.mercado_estado(), public.mercado_cotizar(), public.mercado_comprar(int), public.mercado_falta_comprar()
  to authenticated;
