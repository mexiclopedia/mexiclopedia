-- 30 · Confiar (Luis 22/12): «Solo puedes retar al mismo amigo cada 24 h. Él tiene 24 h y no 48 para responder.
--      Te puede retar a ti, pero igual solo 1 vez cada 24 h» → una confianza por amigo y por dirección cada 24 h; vence a las 24 h.
create or replace function public.conf_vencida(c public.confianzas) returns boolean
language sql stable as $$ select c.estado = 'enviada' and now() > c.creado + interval '24 hours' $$;

create or replace function public.conf_reciente(de_id uuid, para_id uuid, salvo bigint default 0) returns boolean
language sql stable set search_path = public as $$
  select exists (select 1 from confianzas c where c.de = de_id and c.para = para_id and c.id <> salvo and c.creado > now() - interval '24 hours')
$$;

create or replace function public.confiar(amigo_id uuid, univ text)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); ids text[]; c confianzas;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  perform 1 from profiles where user_id = uid for update;
  if (select count(*) from confianzas where de = uid and dia_envio = hoy_mx()) >= 3 then raise exception 'tope_confianzas'; end if;
  if amigo_id is not null and not son_amigos(uid, amigo_id) then raise exception 'no_amigos'; end if;
  if amigo_id is not null and conf_reciente(uid, amigo_id) then raise exception 'ya_confiaste'; end if;
  select array_agg(id) into ids from (
    select q.id from preguntas q
     where q.activa and q.universo = univ and q.foto_ex is not null
     order by (amigo_id is not null and exists (select 1 from preguntas_vistas v where v.user_id = amigo_id and v.pregunta_id = q.id)), random()
     limit 5) t;
  if coalesce(array_length(ids, 1), 0) < 5 then raise exception 'sin_preguntas'; end if;
  insert into confianzas (de, para, universo, preguntas) values (uid, amigo_id, univ, ids) returning * into c;
  return json_build_object('id', c.id, 'token', c.token);
end $function$;

-- un enlace que toma alguien en quien ya confiaste en las últimas 24 h no cuenta
create or replace function public.confianza_tomar(t text)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); c confianzas;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into c from confianzas where token = t for update;
  if not found or c.de = uid then return json_build_object('ok', false); end if;
  if c.para is null then
    if conf_reciente(c.de, uid, c.id) then return json_build_object('ok', false, 'ya', true); end if;
    update confianzas set para = uid where id = c.id; c.para := uid;
  end if;
  if c.para <> uid then return json_build_object('ok', false); end if;
  if not invitacion_dar(uid, c.de) and not son_amigos(uid, c.de) then perform hacer_amigos(uid, c.de, 'usuario', 'usuario'); end if;
  return json_build_object('ok', not conf_vencida(c) and c.estado in ('enviada', 'jugando'), 'id', c.id);
end $function$;

create or replace function public.amigos_estado()
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); p profiles; i int;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where user_id = uid;
  i := inv_cuenta(uid);
  return json_build_object(
    'inv', p.inv, 'i', i, 'cobrado', p.inv_cobrado, 'ms_amigos', p.ms_amigos,
    'amigos', coalesce((select json_agg(json_build_object('id', a.amigo, 'u', q.username, 'origen', a.origen, 'visto', a.visto,
                 'abrio', exists (select 1 from openings o where o.user_id = a.amigo), 'cartas', q.n_cartas,
                 'confiado', conf_reciente(uid, a.amigo))
                 order by a.creado)
               from amistades a join profiles q on q.user_id = a.amigo
              where a.user_id = uid and q.username is not null), '[]'),
    'solicitudes', coalesce((select json_agg(json_build_object('id', s.de, 'u', q.username) order by s.creado)
               from solicitudes s join profiles q on q.user_id = s.de
              where s.para = uid and s.estado = 'pendiente' and q.username is not null), '[]'),
    'enviadas_hoy', (select count(*) from confianzas where de = uid and dia_envio = hoy_mx()),
    'recibidas', coalesce((select json_agg(json_build_object('id', c.id, 'u', q.username, 'universo', c.universo, 'estado', c.estado,
                 'vence', c.creado + interval '24 hours') order by c.creado)
               from confianzas c join profiles q on q.user_id = c.de
              where c.para = uid and c.estado in ('enviada', 'jugando') and not conf_vencida(c)), '[]'),
    'ganadas', coalesce((select json_agg(json_build_object('id', c.id, 'u', coalesce(q.username, 'tu amigo'), 'universo', c.universo,
                 'aciertos', c.aciertos, 'ambar', c.amb_de, 'cobrado', c.cobrado) order by c.dia_resp, c.id)
               from confianzas c left join profiles q on q.user_id = c.para
              where c.de = uid and c.estado = 'hecha' and c.aciertos >= 3 and (not c.cobrado or c.dia_resp >= hoy_mx() - 1)), '[]')
  );
end $function$;

revoke execute on function public.conf_reciente(uuid, uuid, bigint) from public, anon, authenticated;
