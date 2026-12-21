-- Sobre de universo (hoja sec. 2 y 3): mismo molde, cartas solo del universo elegido.
-- Se paga con un sobre de universo gratis (calendario día 5: uni_libre) o con 40 ámbar (máximo 1 al día, hora de México).
-- Es un regalo/compra con ámbar: sin nuevas aseguradas ni protección; repetidas dentro del tope de 30 M. Misión 7 = abrir uno.
alter table public.profiles add column if not exists pend_uni text;   -- universo del sobre pendiente (null = sorpresa)
alter table public.profiles add column if not exists uni_dia  date;   -- último día con sobre de universo pagado con ámbar

create or replace function public.fuente_uni(p public.profiles) returns text
language sql stable as $$
  select case when p.uni_libre > 0 then 'uni_libre'
              when p.ambar >= 40 and (p.uni_dia is null or p.uni_dia < public.hoy_mx()) then 'uni_ambar' end
$$;

create or replace function public.preparar_sobre_uni(univ text) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; pack text[]; nf text := ''; i int; vistos text[] := '{}'; f text;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if not exists (select 1 from cards where active and universe = univ) then raise exception 'universo_sin_cartas'; end if;
  f := fuente_uni(p);
  if f is null then return json_build_object('fuente', null); end if;
  pack := case when p.pend_uni = univ then p.pendiente end;
  if pack is null then
    pack := armar_sobre(p, univ);
    pack := pack || carta_saldo(p.user_id, pack);
    update profiles set pendiente = pack, pend_uni = univ where user_id = p.user_id;
  end if;
  for i in 1..6 loop
    nf := nf || case when not exists (select 1 from collection where user_id = p.user_id and card_id = pack[i]) and not (pack[i] = any(vistos)) then '1' else '0' end;
    vistos := vistos || pack[i];
  end loop;
  if p.m_day is distinct from hoy_mx() then p.m_today := 0; end if;
  return json_build_object('cartas', pack, 'nf', nf, 'mc', greatest(0, 30 - p.m_today), 'fuente', f, 'universo', univ);
end $$;
revoke all on function public.preparar_sobre_uni(text) from public, anon;
grant execute on function public.preparar_sobre_uni(text) to authenticated;

create or replace function public.preparar_sobre() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; pack text[]; nf text := ''; i int; vistos text[] := '{}'; f text;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy where user_id = p.user_id;
  f := fuente_sobre(p);
  if f is null then return json_build_object('fuente', null); end if;
  pack := case when p.pend_uni is null then p.pendiente end;
  if pack is null then
    pack := armar_sobre(p);
    pack := pack || carta_saldo(p.user_id, pack);
    update profiles set pendiente = pack, pend_uni = null where user_id = p.user_id;
  end if;
  for i in 1..6 loop
    nf := nf || case when not exists (select 1 from collection where user_id = p.user_id and card_id = pack[i]) and not (pack[i] = any(vistos)) then '1' else '0' end;
    vistos := vistos || pack[i];
  end loop;
  if p.m_day is distinct from hoy_mx() then p.m_today := 0; end if;
  return json_build_object('cartas', pack, 'nf', nf, 'mc', greatest(0, 30 - p.m_today), 'fuente', f);
end $$;

create or replace function public.confirmar_sobre() returns json
language plpgsql security definer set search_path = public as $$
declare
  p profiles; todas text[]; i int; cid text; rar text; fuente text;
  es_nueva boolean; vistos text[] := '{}'; v int; tope int; ganado int := 0; ul_nueva boolean := false;
  salida json[] := '{}';
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  fuente := case when p.pend_uni is not null then fuente_uni(p) else fuente_sobre(p) end;
  if fuente is null then raise exception 'sin_sobres'; end if;
  todas := p.pendiente;
  if todas is null then
    todas := armar_sobre(p);
    todas := todas || carta_saldo(p.user_id, todas);
  end if;
  if fuente = 'reserva' and p.reserve_since is null then p.reserve_since := now(); end if;
  if p.m_day is distinct from hoy_mx() then p.m_day := hoy_mx(); p.m_today := 0; end if;
  for i in 1..6 loop
    cid := todas[i];
    select rarity into rar from cards where id = cid;
    es_nueva := not exists (select 1 from collection where user_id = p.user_id and card_id = cid) and not (cid = any(vistos));
    if es_nueva and rar = 'UL' then ul_nueva := true; end if;
    v := 0;
    if not es_nueva then
      tope := greatest(0, 30 - p.m_today);
      v := least(valor_m(rar), tope);
      p.m_today := p.m_today + v; ganado := ganado + v;
    end if;
    vistos := vistos || cid;
    salida := salida || json_build_object('id', cid, 'nueva', es_nueva, 'm', v, 'tope', (not es_nueva and v < valor_m(rar)), 'saldo', i = 6);
  end loop;
  update profiles set
         reserve = p.reserve - case when fuente = 'reserva' then 1 else 0 end,
         extra   = p.extra   - case when fuente = 'regalo'  then 1 else 0 end,
         ambar   = p.ambar   - case fuente when 'ambar' then 20 when 'uni_ambar' then 40 else 0 end,
         ambar_gastado = p.ambar_gastado + case fuente when 'ambar' then 20 when 'uni_ambar' then 40 else 0 end,
         uni_libre = p.uni_libre - case when fuente = 'uni_libre' then 1 else 0 end,
         uni_dia = case when fuente = 'uni_ambar' then hoy_mx() else p.uni_dia end, pend_uni = null,
         reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy,
         forzar = null, pendiente = null, ul_sin = case when ul_nueva then 0 else p.ul_sin + 1 end,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, fuente, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'segura', p.forzar, 'fuente', fuente);
end $$;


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
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $$;

-- my_state: + uni_hoy (ya compró hoy su sobre de universo con ámbar) — aplicado como my_state_uni_hoy
create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; mi int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy
   where user_id = p.user_id;
  mi := case when p.ms_c < 10 then p.ms_c + 1 end;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'saldo_m', p.saldo_m,
    'reserve', p.reserve, 'extra', p.extra, 'segura', p.forzar, 'carga_hoy', p.carga_hoy,
    'next_at', case when p.reserve < 6 and p.reserve_since is not null then p.reserve_since + interval '3 hours' end,
    'server_now', now(), 'username', p.username,
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end,
    'cal_k', p.cal_k, 'cal_ok', calendario_ok(p), 'uni_libre', p.uni_libre,
    'uni_hoy', coalesce(p.uni_dia = hoy_mx(), false));
end $$;
