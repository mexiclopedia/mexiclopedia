-- Bienvenida: 10 misiones en orden (hoja de trabajo / demo). Premios decididos en el servidor.
-- Sobres regalados van a «extra» (pueden pasar del tope de 6 de la reserva); se usan cuando la reserva está en 0.
alter table public.profiles add column if not exists extra     int  not null default 0 check (extra >= 0);
alter table public.profiles add column if not exists forzar    text check (forzar in ('M','L','UL'));   -- rareza segura de la carta 5 del próximo sobre
alter table public.profiles add column if not exists ms_c      int  not null default 0;                -- misiones reclamadas (0-10)
alter table public.profiles add column if not exists descubrio boolean not null default false;         -- tocó «Descúbrelo» alguna vez

-- ¿Se cumplió la misión i? (5-9 dependen de Reto, ámbar, sobres de universo, compartir y Mercado: se activan al publicarse)
create or replace function public.mision_ok(p public.profiles, i int) returns boolean
language plpgsql stable set search_path = public as $$
declare abiertos int; casillas int;
begin
  select count(*) into abiertos from openings where user_id = p.user_id and kind = 'free';
  if i = 1 then return abiertos >= 1; end if;
  if i = 2 then return abiertos >= 3; end if;
  if i = 3 then return abiertos >= 5; end if;
  if i = 4 then return p.descubrio; end if;
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $$;

create or replace function public.marcar_descubrelo() returns void
language sql security definer set search_path = public as $$
  update profiles set descubrio = true where user_id = auth.uid() and not descubrio
$$;

-- Reclamar la misión en curso
create or replace function public.reclamar_mision() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; i int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  i := p.ms_c + 1;
  if i > 10 then raise exception 'sin_misiones'; end if;
  if not mision_ok(p, i) then raise exception 'mision_pendiente'; end if;
  update profiles set ms_c = i, extra = extra + 1,
         forzar   = case i when 1 then 'M' when 7 then 'L' when 10 then 'UL' else forzar end,
         saldo_m  = saldo_m + case when i = 3 then 12 else 0 end
   where user_id = p.user_id;
  return json_build_object('mision', i);
end $$;

-- Abrir sobre: primero la reserva (para que el reloj corra), luego los regalados; respeta la rareza segura
create or replace function public.abrir_sobre() returns json
language plpgsql security definer set search_path = public as $$
declare
  p profiles; pack text[]; todas text[]; s6 text; i int; cid text; rar text; usa_extra boolean;
  es_nueva boolean; vistos text[] := '{}'; v int; tope int; ganado int := 0; hoy date;
  salida json[] := '{}';
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  if p.reserve < 1 and p.extra < 1 then raise exception 'sin_sobres'; end if;
  usa_extra := p.reserve < 1;
  if not usa_extra and p.reserve = 6 then p.reserve_since := now(); end if;

  hoy := (now() at time zone 'America/Mexico_City')::date;
  if p.m_day is distinct from hoy then p.m_day := hoy; p.m_today := 0; end if;

  pack  := draw_pack(p.forzar);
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

  update profiles set reserve = p.reserve - case when usa_extra then 0 else 1 end,
         extra = p.extra - case when usa_extra then 1 else 0 end,
         reserve_since = p.reserve_since, forzar = null,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, 'free', todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'segura', p.forzar);
end $$;

create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; mi int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since where user_id = p.user_id;
  mi := case when p.ms_c < 10 then p.ms_c + 1 end;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'saldo_m', p.saldo_m,
    'reserve', p.reserve, 'extra', p.extra, 'segura', p.forzar,
    'next_at', case when p.reserve < 6 then p.reserve_since + interval '2 hours' end,
    'server_now', now(), 'welcome_done', p.welcome_done, 'username', p.username,
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end);
end $$;

revoke execute on function public.mision_ok from public, anon, authenticated;
revoke execute on function public.marcar_descubrelo, public.reclamar_mision from public, anon;
grant  execute on function public.marcar_descubrelo, public.reclamar_mision to authenticated;
