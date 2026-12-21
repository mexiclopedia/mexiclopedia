-- Sobres v2 (igual a la demo): 5 cartas + CARTA 6 DE SALDO; repetidas → saldo M (tope 30 M/día en sobres gratis)
alter table public.profiles add column if not exists saldo_m int not null default 0 check (saldo_m >= 0);
alter table public.profiles add column if not exists m_day   date;
alter table public.profiles add column if not exists m_today int not null default 0;

-- Valor de una repetida en M: C 1 · R 2 · UR 3 · M 4 · L 6 · UL 14
create or replace function public.valor_m(r text) returns int
language sql immutable set search_path = public as $$
  select case r when 'C' then 1 when 'R' then 2 when 'UR' then 3 when 'M' then 4 when 'L' then 6 when 'UL' then 14 else 1 end
$$;

-- Carta 6 de saldo: una carta que ya tienes (Común 70 %, Rara 25 %, UR 5 %) que no venga en el sobre.
-- Si aún no tienes de ese nivel baja un nivel; en el primer sobre repite una Común del mismo sobre.
create or replace function public.carta_saldo(uid uuid, pack text[]) returns text
language plpgsql volatile set search_path = public as $$
declare x float := random(); lv int; d int; got text; niveles text[] := array['C','R','UR'];
begin
  lv := case when x < 0.70 then 1 when x < 0.95 then 2 else 3 end;
  for d in 0..2 loop
    select c.card_id into got from collection c join cards k on k.id = c.card_id
     where c.user_id = uid and k.active and k.rarity = niveles[greatest(1, lv - d)] and not (c.card_id = any(pack))
     order by random() limit 1;
    exit when got is not null;
  end loop;
  if got is null then
    select id into got from cards where id = any(pack) and rarity = 'C' limit 1;
  end if;
  return coalesce(got, pack[1]);
end $$;

-- Abrir un sobre gratis: devuelve las 6 cartas en orden, cuáles son nuevas, cuántos M dio cada repetida
create or replace function public.abrir_sobre() returns json
language plpgsql security definer set search_path = public as $$
declare
  p profiles; pack text[]; todas text[]; s6 text; i int; cid text; rar text;
  es_nueva boolean; vistos text[] := '{}'; v int; tope int; ganado int := 0; hoy date;
  salida json[] := '{}';
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  if p.reserve < 1 then raise exception 'sin_sobres'; end if;
  if p.reserve = 6 then p.reserve_since := now(); end if;   -- el reloj arranca al abrir con la reserva llena

  hoy := (now() at time zone 'America/Mexico_City')::date;
  if p.m_day is distinct from hoy then p.m_day := hoy; p.m_today := 0; end if;

  pack  := draw_pack();
  s6    := carta_saldo(p.user_id, pack);
  todas := pack || s6;

  for i in 1..6 loop
    cid := todas[i];
    select rarity into rar from cards where id = cid;
    es_nueva := not exists (select 1 from collection where user_id = p.user_id and card_id = cid)
                and not (cid = any(vistos));
    v := 0;
    if not es_nueva then
      tope := greatest(0, 30 - p.m_today);
      v := least(valor_m(rar), tope);
      p.m_today := p.m_today + v;
      ganado := ganado + v;
    end if;
    vistos := vistos || cid;
    salida := salida || json_build_object('id', cid, 'nueva', es_nueva, 'm', v,
                                         'tope', (not es_nueva and v < valor_m(rar)), 'saldo', i = 6);
  end loop;

  update profiles set reserve = p.reserve - 1, reserve_since = p.reserve_since,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, 'free', todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado);
end $$;

-- Estado del jugador (aplica la recarga) + saldo M
create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since where user_id = p.user_id;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'saldo_m', p.saldo_m,
    'reserve', p.reserve, 'next_at', case when p.reserve < 6 then p.reserve_since + interval '2 hours' end,
    'server_now', now(), 'welcome_done', p.welcome_done, 'username', p.username);
end $$;

revoke execute on function public.valor_m, public.carta_saldo from public, anon, authenticated;
revoke execute on function public.abrir_sobre from public, anon;
grant  execute on function public.abrir_sobre to authenticated;
