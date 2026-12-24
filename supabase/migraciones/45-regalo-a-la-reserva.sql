-- 45 · Sobres de insignias y códigos (Luis 24/12 18:21, «sí» a la duda): si caben en la reserva, entran a la reserva;
-- si no caben, se abren en ese momento (regalo_preparar / regalo_confirmar, como antes).
create or replace function public.regalo_reserva(origen text, ref text, niv integer default 0) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; uid uuid := auth.uid(); n int; v text; r json; kc codigos; d record;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where user_id = uid for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  if origen = 'codigo' then
    v := upper(regexp_replace(coalesce(ref, ''), '[^A-Za-z0-9]', '', 'g'));
    r := codigo_ver(v);
    if r ->> 'estado' <> 'ok' then raise exception 'codigo_%', r ->> 'estado'; end if;
    select * into kc from codigos where code = v;
    if kc.tipo <> 'sobre' then raise exception 'no_es_sobre'; end if;
    n := kc.n;
  elsif origen = 'insignia' then
    if not exists (select 1 from insignias where user_id = uid and k = ref and nivel = niv and cobrada is null) then raise exception 'no_disponible'; end if;
    select * into d from insignias_def() x where x.k = ref and x.nivel = niv;
    if d.premio <> 'sobres' then raise exception 'no_es_sobre'; end if;
    n := d.n;
  else raise exception 'origen_invalido'; end if;
  if p.reserve + n > 6 then return json_build_object('ok', false, 'n', n, 'reserva', p.reserve); end if;
  if origen = 'codigo' then insert into codigos_usados (code, user_id, premio) values (v, uid, 'sobre:' || n);
  else update insignias set cobrada = now() where user_id = uid and k = ref and nivel = niv and cobrada is null; end if;
  perform dar_sobres(uid, n);
  return json_build_object('ok', true, 'n', n);
end $$;
