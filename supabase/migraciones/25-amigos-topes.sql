-- 25 · Amigos: topes a prueba de envíos simultáneos + misión 7 solo con confianza mandada (prueba del 22/12)
-- 1) confiar: bloquea el perfil de quien envía antes de contar (3 al día)
create or replace function public.confiar(amigo_id uuid, univ text)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); ids text[]; c confianzas;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  perform 1 from profiles where user_id = uid for update;
  if (select count(*) from confianzas where de = uid and dia_envio = hoy_mx()) >= 3 then raise exception 'tope_confianzas'; end if;
  if amigo_id is not null and not son_amigos(uid, amigo_id) then raise exception 'no_amigos'; end if;
  select array_agg(id) into ids from (
    select q.id from preguntas q
     where q.activa and q.universo = univ and q.foto_ex is not null
     order by (amigo_id is not null and exists (select 1 from preguntas_vistas v where v.user_id = amigo_id and v.pregunta_id = q.id)), random()
     limit 5) t;
  if coalesce(array_length(ids, 1), 0) < 5 then raise exception 'sin_preguntas'; end if;
  insert into confianzas (de, para, universo, preguntas) values (uid, amigo_id, univ, ids) returning * into c;
  return json_build_object('id', c.id, 'token', c.token);
end $function$;

-- 2) confianza_responder: bloquea los dos perfiles (orden fijo) antes de pagar (tope de 3 ganadas al día por persona)
create or replace function public.confianza_responder(cid bigint, resp boolean)
 returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); c confianzas; q preguntas; tarde boolean; ok boolean;
begin
  select * into c from confianzas where id = cid and para = uid for update;
  if not found or c.estado <> 'jugando' or c.idx >= 5 or c.q_at is null then raise exception 'sin_confianza'; end if;
  select * into q from preguntas where id = c.preguntas[c.idx + 1];
  tarde := now() > c.q_at + interval '16.5 seconds';
  ok := not tarde and resp is not null and resp = q.respuesta;
  update confianzas set idx = idx + 1, q_at = null, aciertos = aciertos + ok::int,
         respuestas = respuestas || jsonb_build_array(jsonb_build_object('r', resp, 'ok', ok, 't', tarde))
   where id = cid returning * into c;
  if c.idx >= 5 then
    perform 1 from profiles where user_id in (c.de, c.para) order by user_id for update;
    update confianzas set estado = 'hecha', dia_resp = hoy_mx() where id = cid returning * into c;
    c := conf_pagar(c);
  end if;
  return json_build_object('ok', ok, 'tarde', tarde, 'respuesta', q.respuesta, 'sabias', q.sabias,
    'fin', c.idx >= 5, 'aciertos', c.aciertos, 'ambar', c.amb_para);
end $function$;

-- 3) misión 7 (cuentas nuevas): cuenta solo una confianza que alguien recibió (un enlace sin mandar no cuenta)
create or replace function public.mision_ok(p profiles, i integer)
 returns boolean language plpgsql stable set search_path to 'public' as $function$
declare abiertos int; casillas int;
begin
  select count(*) into abiertos from openings where user_id = p.user_id;
  if i = 1 then return abiertos >= 1; end if;
  if i = 2 then return abiertos >= 3; end if;
  if i = 3 then return abiertos >= 5; end if;
  if i = 4 then return p.descubrio; end if;
  if i = 5 then return exists (select 1 from retos where user_id = p.user_id and estado = 'terminado'); end if;
  if i = 6 then return p.ambar_gastado > 0; end if;
  if i = 7 and p.ms_amigos then return exists (select 1 from confianzas where de = p.user_id and para is not null); end if;
  if i = 7 then return exists (select 1 from openings where user_id = p.user_id and kind like 'uni%'); end if;
  if i = 8 and p.ms_amigos then return p.envio_enlace; end if;
  if i = 8 then return p.compartio; end if;
  if i = 9 then return exists (select 1 from mercado_ordenes where user_id = p.user_id); end if;
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $function$;
revoke execute on function public.mision_ok from public, anon, authenticated;
