-- 44 · «La reserva es la reserva» (Luis 24/12 17:47).
-- Un sobre normal solo sale de la reserva (o con ámbar): los sobres regalados ya no se guardan aparte para abrirlos después.
-- Premios de sobres que no pasan por la pantalla de regalo (racha de 7 días del Reto, escalón de 10 amigos, y misiones /
-- calendario apagados): entran a la reserva hasta 6; lo que no cabe queda en «extra» y el juego lo abre EN ESE MOMENTO
-- (regalo_preparar('extra')). Si sale con la ✕, se le vuelve a ofrecer al volver a entrar.

create or replace function public.fuente_sobre(p profiles) returns text
language sql immutable as $$
  select case when p.reserve > 0 then 'reserva' when p.ambar >= 20 then 'ambar' end
$$;

create or replace function public.dar_sobres(uid uuid, n int) returns void
language plpgsql security definer set search_path = public as $$
declare p profiles; cabe int;
begin
  select * into p from profiles where user_id = uid for update;
  if not found or n < 1 then return; end if;
  p := refill(p);
  cabe := least(n, greatest(0, 6 - p.reserve));
  p.reserve := p.reserve + cabe;
  if p.reserve >= 6 then p.reserve_since := null; end if;
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy,
         extra = coalesce(extra, 0) + (n - cabe)
   where user_id = uid;
end $$;
revoke all on function public.dar_sobres(uuid, int) from public, anon, authenticated;

create or replace function public.reto_cerrar(uid uuid, r retos) returns void
language plpgsql set search_path = public as $$
declare p profiles; total int;
begin
  select * into p from profiles where user_id = uid for update;
  total := r.ambar;
  if r.estado = 'jugando' and not exists (select 1 from retos where user_id = uid and estado = 'terminado' and dia <> r.dia) then
    total := greatest(total, 20);                     -- el primer Reto de una cuenta asegura 20 ámbar
  end if;
  update retos set estado = case when r.estado = 'salio' then 'salio' else 'terminado' end,
                   ambar = case when r.estado = 'salio' then 0 else total end, q_at = null
   where user_id = uid and dia = r.dia;
  if r.estado <> 'salio' then update profiles set ambar = ambar + total where user_id = uid; end if;
  -- racha: días seguidos jugados; cada 7 = 1 sobre sorpresa de regalo (a la reserva; si está llena, se abre al momento)
  if p.racha_dia = r.dia then return; end if;
  p.racha := case when p.racha_dia = r.dia - 1 then p.racha + 1 else 1 end;
  update profiles set racha = p.racha, racha_dia = r.dia where user_id = uid;
  if p.racha % 7 = 0 then perform dar_sobres(uid, 1); end if;
end $$;

create or replace function public.escalon_reclamar(n integer) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; sig int;
begin
  select * into p from profiles where user_id = uid for update;
  sig := case when p.inv_cobrado < 1 then 1 when p.inv_cobrado < 5 then 5 when p.inv_cobrado < 10 then 10 end;
  if sig is null or n <> sig or inv_cuenta(uid) < n then raise exception 'sin_regalo'; end if;
  update profiles set inv_cobrado = n,
         ambar = ambar + case n when 1 then 20 else 0 end,
         saldo_m = saldo_m + case n when 1 then 5 else 0 end,
         uni_libre = uni_libre + case n when 5 then 1 else 0 end
   where user_id = uid;
  if n = 10 then perform dar_sobres(uid, 10); end if;
  return json_build_object('escalon', n);
end $$;

-- Regalo pendiente («extra», lo que no cupo en la reserva): se abre con la misma pantalla que los regalos de insignia o código
create or replace function public.regalo_preparar(origen text, ref text, niv integer default 0) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; uid uuid := auth.uid(); n int; clave text; v text; r json; kc codigos; d record;
  pack text[]; todas text[]; nf text := ''; vistos text[] := '{}'; i int; j int;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where user_id = uid for update;
  if not found then raise exception 'sin_perfil'; end if;
  if origen = 'codigo' then
    v := upper(regexp_replace(coalesce(ref, ''), '[^A-Za-z0-9]', '', 'g'));
    r := codigo_ver(v);
    if r ->> 'estado' <> 'ok' then raise exception 'codigo_%', r ->> 'estado'; end if;
    select * into kc from codigos where code = v;
    if kc.tipo <> 'sobre' then raise exception 'no_es_sobre'; end if;
    n := kc.n; clave := 'c:' || v;
  elsif origen = 'insignia' then
    if not exists (select 1 from insignias where user_id = uid and k = ref and nivel = niv and cobrada is null) then raise exception 'no_disponible'; end if;
    select * into d from insignias_def() x where x.k = ref and x.nivel = niv;
    if d.premio <> 'sobres' then raise exception 'no_es_sobre'; end if;
    n := d.n; clave := 'i:' || ref || ':' || niv;
  elsif origen = 'extra' then
    n := least(coalesce(p.extra, 0), 10);
    if n < 1 then raise exception 'no_disponible'; end if;
    clave := 'x:' || n;
  else raise exception 'origen_invalido'; end if;
  if n < 1 or n > 10 then raise exception 'n_invalido'; end if;
  todas := case when p.pend_ref = clave then p.pend_n end;
  if todas is null or coalesce(array_length(todas, 1), 0) <> n * 6 then
    todas := '{}';
    for j in 1..n loop
      pack := armar_sobre(p);
      pack := pack || carta_saldo(p.user_id, pack);
      todas := todas || pack;
      p.forzar := null;
    end loop;
    update profiles set pend_n = todas, pend_ref = clave where user_id = uid;
  end if;
  for i in 1..n * 6 loop
    nf := nf || case when not exists (select 1 from collection where user_id = uid and card_id = todas[i]) and not (todas[i] = any(vistos)) then '1' else '0' end;
    vistos := vistos || todas[i];
  end loop;
  return json_build_object('cartas', todas, 'nf', nf, 'mc', 999, 'fuente', 'regalo', 'n', n);
end $$;

create or replace function public.regalo_confirmar(esperado text[]) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; uid uuid := auth.uid(); todas text[]; n int; i int; j int; cid text; rar text; es_nueva boolean; ul_nueva boolean;
  vistos text[] := '{}'; v int; ganado int := 0; uls int; salida json[] := '{}'; q text[]; r json;
begin
  select * into p from profiles where user_id = uid for update;
  if not found then raise exception 'sin_perfil'; end if;
  todas := p.pend_n;
  if todas is null or p.pend_ref is null then raise exception 'sin_sobres'; end if;
  if esperado is not null and todas is distinct from esperado then raise exception 'sobre_cambio'; end if;
  n := array_length(todas, 1) / 6;
  q := string_to_array(p.pend_ref, ':');
  if q[1] = 'c' then
    r := codigo_ver(q[2]);
    if r ->> 'estado' <> 'ok' then raise exception 'codigo_%', r ->> 'estado'; end if;
    insert into codigos_usados (code, user_id, premio) values (q[2], uid, 'sobre:' || n);
  elsif q[1] = 'x' then
    if coalesce(p.extra, 0) < n then raise exception 'no_disponible'; end if;
    update profiles set extra = extra - n where user_id = uid;
  else
    update insignias set cobrada = now() where user_id = uid and k = q[2] and nivel = q[3]::int and cobrada is null;
    if not found then raise exception 'no_disponible'; end if;
  end if;
  if p.m_day is distinct from hoy_mx() then p.m_day := hoy_mx(); p.m_today := 0; end if;
  uls := p.ul_sin;
  for j in 0..n - 1 loop
    ul_nueva := false;
    for i in 1..6 loop
      cid := todas[j * 6 + i];
      select rarity into rar from cards where id = cid;
      es_nueva := not exists (select 1 from collection where user_id = uid and card_id = cid) and not (cid = any(vistos));
      if es_nueva and rar = 'UL' then ul_nueva := true; end if;
      v := 0;
      if not es_nueva then v := valor_m(rar); p.m_today := p.m_today + v; ganado := ganado + v; end if;
      vistos := vistos || cid;
      salida := salida || json_build_object('id', cid, 'nueva', es_nueva, 'm', v, 'tope', false, 'saldo', i = 6);
    end loop;
    uls := ul_sin_nuevo(uid, uls, ul_nueva);
    insert into openings(user_id, kind, cards) values (uid, 'regalo', todas[j * 6 + 1 : j * 6 + 6]);
  end loop;
  update profiles set pend_n = null, pend_ref = null, forzar = null, ul_sin = uls,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = uid;
  perform add_cards(uid, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'fuente', 'regalo', 'n', n);
end $$;
