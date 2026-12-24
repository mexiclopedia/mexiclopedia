-- Sobres regalados (Luis 24/12): el regalo (código de sobres o insignia con premio de sobres) se cobra SOLO al abrir.
-- regalo_preparar arma los N sobres (los mismos si se vuelve a intentar); regalo_confirmar cobra el regalo y guarda las cartas.
alter table profiles add column if not exists pend_ref text;

create or replace function public.regalo_preparar(origen text, ref text, niv int default 0) returns json
 language plpgsql security definer set search_path to 'public' as $$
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
 language plpgsql security definer set search_path to 'public' as $$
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

revoke execute on function public.regalo_preparar(text, text, int) from anon;
revoke execute on function public.regalo_confirmar(text[]) from anon;

-- m40 (24/12): refill arranca el reloj si la reserva tiene espacio y estaba parado (cuenta nueva que aún no abre un sobre real)
