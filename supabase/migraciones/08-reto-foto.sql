-- Reto en pantalla: cada pregunta lleva la foto de una carta activa de su tema
-- (la carta cuyo nombre aparece en la afirmación). El Reto elige solo preguntas con esa foto, para que la imagen
-- corresponda siempre a lo que se pregunta. reto_estado dice además si es el primer Reto de la cuenta.
create or replace function public.reto_foto_exacta(q public.preguntas) returns text
language sql stable set search_path = public as $$
  select 'fi/v/' || k.num || '.jpg' from cards k where k.active and k.universe = q.universo and k.theme = q.tema
     and position(lower(k.name) in lower(q.afirmacion)) > 0 order by length(k.name) desc limit 1;
$$;

create or replace function public.reto_foto(q public.preguntas) returns text
language sql stable set search_path = public as $$
  select coalesce(reto_foto_exacta(q),
    (select 'fi/v/' || k.num || '.jpg' from cards k where k.active and k.universe = q.universo and k.theme = q.tema
       order by md5(k.id || q.id) limit 1),
    (select 'fi/v/' || k.num || '.jpg' from cards k where k.active and k.universe = q.universo order by md5(k.id || q.id) limit 1));
$$;

create or replace function public.reto_pregunta() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos; q preguntas;
begin
  select * into r from retos where user_id = uid and dia = hoy_mx() for update;
  if not found or r.estado <> 'jugando' or r.idx >= 9 then raise exception 'sin_reto'; end if;
  if r.q_at is null then r.q_at := now(); update retos set q_at = r.q_at where user_id = uid and dia = r.dia; end if;
  select * into q from preguntas where id = r.preguntas[r.idx + 1];
  return json_build_object('n', r.idx + 1, 'afirmacion', q.afirmacion, 'universo', q.universo, 'tema', q.tema,
    'ambar', reto_ambar(r.idx + 1), 'restante', greatest(0, 15 - extract(epoch from now() - r.q_at)), 'foto', reto_foto(q));
end $$;

create or replace function public.reto_estado() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos; p profiles;
begin
  perform reto_viejos(uid);
  select * into r from retos where user_id = uid and dia = hoy_mx();
  select * into p from profiles where user_id = uid;
  return json_build_object('estado', coalesce(r.estado, 'nuevo'), 'idx', coalesce(r.idx, 0),
    'aciertos', coalesce(r.aciertos, 0), 'ambar', coalesce(r.ambar, 0), 'respuestas', coalesce(r.respuestas, '[]'),
    'racha', case when p.racha_dia >= hoy_mx() - 1 then p.racha else 0 end,
    'dias', (select coalesce(json_agg(json_build_object('dia', dia, 'aciertos', aciertos, 'estado', estado) order by dia), '[]')
               from retos where user_id = uid and dia > hoy_mx() - 7),
    'manana', ((hoy_mx() + 1)::timestamp at time zone 'America/Mexico_City'),
    'primero', not exists (select 1 from retos where user_id = uid and estado = 'terminado' and dia <> hoy_mx()));
end $$;

create or replace function public.reto_empezar() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos; ids text[] := '{}'; n int; parte text[];
begin
  perform reto_viejos(uid);
  select * into r from retos where user_id = uid and dia = hoy_mx();
  if found then
    if r.estado <> 'jugando' then raise exception 'ya_jugado'; end if;
    return reto_estado();
  end if;
  for n in 1..3 loop
    select array_agg(id) into parte from (
      select q.id from preguntas q
       where q.activa and q.nivel = n and q.universo in (select distinct universe from cards where active)
         and reto_foto_exacta(q) is not null
       order by (exists (select 1 from preguntas_vistas v where v.user_id = uid and v.pregunta_id = q.id and v.visto > hoy_mx() - 183)), random()
       limit 3) t;
    ids := ids || coalesce(parte, '{}');
  end loop;
  if coalesce(array_length(ids, 1), 0) < 9 then raise exception 'sin_preguntas'; end if;
  insert into retos(user_id, dia, preguntas) values (uid, hoy_mx(), ids);
  insert into preguntas_vistas(user_id, pregunta_id, visto) select uid, x, hoy_mx() from unnest(ids) x
    on conflict (user_id, pregunta_id) do update set visto = excluded.visto;
  return reto_estado();
end $$;
