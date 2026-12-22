-- 22/12 Luis: se quita el tope de 30 M al día en sobres gratis (las repetidas siempre suman su valor completo).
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
  return json_build_object('cartas', pack, 'nf', nf, 'mc', 999, 'fuente', f, 'universo', univ);
end $$;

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
  return json_build_object('cartas', pack, 'nf', nf, 'mc', 999, 'fuente', f);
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
      tope := 1000000; -- sin tope diario de M (Luis 22/12)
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
         forzar = null, pendiente = null, ul_sin = ul_sin_nuevo(p.user_id, p.ul_sin, ul_nueva),
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, fuente, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'segura', p.forzar, 'fuente', fuente);
end $$;
