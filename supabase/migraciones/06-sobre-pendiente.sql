-- Sobre pendiente: el servidor arma el sobre antes de que se vea (la escena de la demo necesita las cartas al cargar),
-- pero solo se COBRA cuando el sobre explota (regla «un sobre solo se gasta cuando explota»). No se puede volver a sortear.
alter table public.profiles add column if not exists pendiente text[];

create or replace function public.fuente_sobre(p public.profiles) returns text
language sql immutable as $$
  select case when p.reserve > 0 then 'reserva' when p.extra > 0 then 'regalo' when p.ambar >= 20 then 'ambar' end
$$;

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
  pack := p.pendiente;
  if pack is null then
    pack := armar_sobre(p);
    pack := pack || carta_saldo(p.user_id, pack);
    update profiles set pendiente = pack where user_id = p.user_id;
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
  fuente := fuente_sobre(p);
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
         ambar   = p.ambar   - case when fuente = 'ambar'   then 20 else 0 end,
         ambar_gastado = p.ambar_gastado + case when fuente = 'ambar' then 20 else 0 end,
         reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy,
         forzar = null, pendiente = null, ul_sin = case when ul_nueva then 0 else p.ul_sin + 1 end,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, fuente, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'segura', p.forzar, 'fuente', fuente);
end $$;

-- abrir de una vez (preparar + cobrar)
create or replace function public.abrir_sobre() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform preparar_sobre();
  return confirmar_sobre();
end $$;

-- una rareza segura nueva (misión) obliga a rearmar el sobre pendiente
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
         pendiente = case when i in (1, 7, 10) then null else pendiente end,
         saldo_m  = saldo_m + case when i = 3 then 12 else 0 end
   where user_id = p.user_id;
  return json_build_object('mision', i);
end $$;

revoke execute on function public.fuente_sobre from public, anon, authenticated;
revoke execute on function public.preparar_sobre, public.confirmar_sobre from public, anon;
grant  execute on function public.preparar_sobre, public.confirmar_sobre to authenticated;
