-- 26 · Tras un rechazo, 30 días sin volver a pedir amistad a esa persona (salvo que ella te pida).
-- Elegido por el coordinador el 22/12 (recomendación de la prueba de Amigos), pendiente de que Luis lo confirme. APLICADA 22/12.
alter table public.solicitudes add column if not exists respondida timestamptz;
create or replace function public.amigo_responder(de_id uuid, si boolean)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid();
begin
  update solicitudes set estado = case when si then 'aceptada' else 'rechazada' end, respondida = now()
   where de = de_id and para = uid and estado = 'pendiente';
  if found and si then perform hacer_amigos(uid, de_id, 'usuario', 'usuario'); end if;
end $function$;
create or replace function public.amigo_solicitar(u text)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); otro uuid;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select user_id into otro from profiles where username = lower(regexp_replace(coalesce(u, ''), '^@', '')) and borrar_pedido is null;
  if otro is null then raise exception 'no_existe'; end if;
  if otro = uid then raise exception 'eres_tu'; end if;
  if son_amigos(uid, otro) then raise exception 'ya_amigos'; end if;
  if exists (select 1 from solicitudes where de = otro and para = uid and estado = 'pendiente') then
    update solicitudes set estado = 'aceptada', respondida = now() where de = otro and para = uid;
    perform hacer_amigos(uid, otro, 'usuario', 'usuario');
    return json_build_object('amigos', true);
  end if;
  if exists (select 1 from solicitudes where de = uid and para = otro and estado = 'rechazada'
              and coalesce(respondida, creado) > now() - interval '30 days') then raise exception 'espera_rechazo'; end if;
  insert into solicitudes (de, para) values (uid, otro)
    on conflict (de, para) do update set estado = 'pendiente', creado = now(), respondida = null where solicitudes.estado <> 'pendiente';
  return json_build_object('amigos', false);
end $function$;
