-- Amigos (hoja de reglas, sec. Amigos y «Invitar»; Luis 22/12: construirlo ya)
-- Lista = invitados, quien te invitó y amigos agregados por @usuario (solicitud que el otro acepta).
-- Confiar: eliges universo y amigo (o mandas un enlace); el amigo responde 5 preguntas en 48 h.
--   3/5 = 5 · 4/5 = 8 · 5/5 = 10 ámbar cada uno. Envías hasta 3 al día. Tope compartido: entre enviadas y
--   recibidas solo 3 ganadas al día dan ámbar (cuenta el día en que el amigo responde). Puedes jugar todas las recibidas.
--   Quien responde cobra al terminar; quien confió cobra con RECOGER en la campana (no caduca).
-- Invitar: el invitado recibe 20 ámbar. Escalones: 1 amigo = 20 ámbar + 5 M (cuando abre su primer sobre),
--   5 = sobre de universo a elegir, 10 = pack de 10. Del escalón 5 en adelante solo cuentan amigos que jugaron 3 días distintos.
--   Una confianza por enlace a quien no juega cuenta como invitación.

alter table public.profiles add column if not exists inv text;
alter table public.profiles add column if not exists invitado_por uuid references auth.users on delete set null;
alter table public.profiles add column if not exists inv_cobrado int not null default 0;
update public.profiles set inv = substr(md5(random()::text || user_id::text), 1, 8) where inv is null;
alter table public.profiles alter column inv set default substr(md5(random()::text || clock_timestamp()::text), 1, 8);
create unique index if not exists profiles_inv on public.profiles (inv);

create table if not exists public.amistades (
  user_id uuid references auth.users on delete cascade,
  amigo   uuid references auth.users on delete cascade,
  origen  text not null check (origen in ('invite', 'invitado', 'usuario')),  -- invite = yo lo invité
  visto   boolean not null default true,
  creado  timestamptz not null default now(),
  primary key (user_id, amigo)
);
alter table public.amistades enable row level security;

create table if not exists public.solicitudes (
  de     uuid references auth.users on delete cascade,
  para   uuid references auth.users on delete cascade,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada')),
  creado timestamptz not null default now(),
  primary key (de, para)
);
alter table public.solicitudes enable row level security;

create table if not exists public.confianzas (
  id         bigserial primary key,
  de         uuid not null references auth.users on delete cascade,
  para       uuid references auth.users on delete cascade,             -- null = enlace aún sin abrir
  token      text not null unique default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  universo   text not null,
  preguntas  text[] not null,
  respuestas jsonb not null default '[]',
  idx        int not null default 0,
  q_at       timestamptz,
  aciertos   int not null default 0,
  estado     text not null default 'enviada' check (estado in ('enviada', 'jugando', 'hecha', 'salio')),
  creado     timestamptz not null default now(),
  dia_envio  date not null default (now() at time zone 'America/Mexico_City')::date,
  dia_resp   date,
  amb_de     int not null default 0,
  amb_para   int not null default 0,
  cobrado    boolean not null default false
);
alter table public.confianzas enable row level security;
create index if not exists confianzas_de on public.confianzas (de, dia_envio);
create index if not exists confianzas_para on public.confianzas (para, estado);

-- ---------- ayudas ----------
create or replace function public.son_amigos(a uuid, b uuid) returns boolean
language sql stable set search_path = public as $$ select exists (select 1 from amistades where user_id = a and amigo = b) $$;

create or replace function public.hacer_amigos(a uuid, b uuid, origen_a text, origen_b text, visto_a boolean default true) returns void
language plpgsql set search_path = public as $$
begin
  if a = b then return; end if;
  insert into amistades (user_id, amigo, origen, visto) values (a, b, origen_a, visto_a) on conflict do nothing;
  insert into amistades (user_id, amigo, origen) values (b, a, origen_b) on conflict do nothing;
end $$;

-- días distintos en que alguien jugó (abrió un sobre o hizo el Reto)
create or replace function public.dias_jugados(uid uuid) returns int
language sql stable set search_path = public as $$
  select count(*)::int from (
    select (opened_at at time zone 'America/Mexico_City')::date d from openings where user_id = uid
    union select dia from retos where user_id = uid) t
$$;

-- amigos que cuentan para los escalones: 1 con su primer sobre; del 5 en adelante, los que jugaron 3 días
create or replace function public.inv_cuenta(uid uuid) returns int
language sql stable set search_path = public as $$
  select greatest(count(*) filter (where dias_jugados(p.user_id) >= 3), least(count(*) filter (where exists
           (select 1 from openings o where o.user_id = p.user_id)), 4))::int
    from profiles p where p.invitado_por = uid
$$;

create or replace function public.conf_vencida(c public.confianzas) returns boolean
language sql stable as $$ select c.estado = 'enviada' and now() > c.creado + interval '48 hours' $$;

-- ---------- estado para la pantalla ----------
create or replace function public.amigos_estado() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; i int;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where user_id = uid;
  i := inv_cuenta(uid);
  return json_build_object(
    'inv', p.inv, 'i', i, 'cobrado', p.inv_cobrado,
    'amigos', coalesce((select json_agg(json_build_object('id', a.amigo, 'u', q.username, 'origen', a.origen, 'visto', a.visto,
                 'abrio', exists (select 1 from openings o where o.user_id = a.amigo), 'cartas', q.n_cartas,
                 'confiado', exists (select 1 from confianzas c where c.de = uid and c.para = a.amigo and c.dia_envio = hoy_mx()))
                 order by a.creado)
               from amistades a join profiles q on q.user_id = a.amigo
              where a.user_id = uid and q.username is not null), '[]'),
    'solicitudes', coalesce((select json_agg(json_build_object('id', s.de, 'u', q.username) order by s.creado)
               from solicitudes s join profiles q on q.user_id = s.de
              where s.para = uid and s.estado = 'pendiente' and q.username is not null), '[]'),
    'enviadas_hoy', (select count(*) from confianzas where de = uid and dia_envio = hoy_mx()),
    'recibidas', coalesce((select json_agg(json_build_object('id', c.id, 'u', q.username, 'universo', c.universo, 'estado', c.estado,
                 'vence', c.creado + interval '48 hours') order by c.creado)
               from confianzas c join profiles q on q.user_id = c.de
              where c.para = uid and c.estado in ('enviada', 'jugando') and not conf_vencida(c)), '[]'),
    'ganadas', coalesce((select json_agg(json_build_object('id', c.id, 'u', coalesce(q.username, 'tu amigo'), 'universo', c.universo,
                 'aciertos', c.aciertos, 'ambar', c.amb_de, 'cobrado', c.cobrado) order by c.dia_resp, c.id)
               from confianzas c left join profiles q on q.user_id = c.para
              where c.de = uid and c.estado = 'hecha' and c.aciertos >= 3 and (not c.cobrado or c.dia_resp >= hoy_mx() - 1)), '[]')
  );
end $$;

-- ---------- solicitudes por @usuario ----------
create or replace function public.amigo_solicitar(u text) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); otro uuid;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select user_id into otro from profiles where username = lower(regexp_replace(coalesce(u, ''), '^@', '')) and borrar_pedido is null;
  if otro is null then raise exception 'no_existe'; end if;
  if otro = uid then raise exception 'eres_tu'; end if;
  if son_amigos(uid, otro) then raise exception 'ya_amigos'; end if;
  if exists (select 1 from solicitudes where de = otro and para = uid and estado = 'pendiente') then
    update solicitudes set estado = 'aceptada' where de = otro and para = uid;
    perform hacer_amigos(uid, otro, 'usuario', 'usuario');
    return json_build_object('amigos', true);
  end if;
  insert into solicitudes (de, para) values (uid, otro)
    on conflict (de, para) do update set estado = 'pendiente', creado = now() where solicitudes.estado <> 'pendiente';
  return json_build_object('amigos', false);
end $$;

create or replace function public.amigo_responder(de_id uuid, si boolean) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  update solicitudes set estado = case when si then 'aceptada' else 'rechazada' end
   where de = de_id and para = uid and estado = 'pendiente';
  if found and si then perform hacer_amigos(uid, de_id, 'usuario', 'usuario'); end if;
end $$;

create or replace function public.amigo_visto(amigo_id uuid) returns void
language sql security definer set search_path = public as $$
  update amistades set visto = true where user_id = auth.uid() and amigo = amigo_id
$$;

-- ---------- invitaciones ----------
-- solo una cuenta nueva (7 días, sin invitación previa) puede usar un enlace; el invitado recibe 20 ámbar
create or replace function public.invitacion_dar(uid uuid, quien uuid) returns boolean
language plpgsql set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where user_id = uid for update;
  if quien is null or quien = uid or p.invitado_por is not null or p.created_at < now() - interval '7 days'
     or exists (select 1 from profiles where user_id = quien and invitado_por = uid) then return false; end if;
  update profiles set invitado_por = quien, ambar = ambar + 20 where user_id = uid;
  perform hacer_amigos(quien, uid, 'invite', 'invitado', false);
  return true;
end $$;

create or replace function public.invitacion_usar(c text) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); quien uuid; ok boolean;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select user_id into quien from profiles where inv = c;
  if quien is null then return json_build_object('ok', false); end if;
  ok := invitacion_dar(uid, quien);
  if not ok and quien <> uid and not son_amigos(uid, quien) then perform hacer_amigos(uid, quien, 'usuario', 'usuario'); end if;
  return json_build_object('ok', ok, 'de', (select username from profiles where user_id = quien), 'ambar', case when ok then 20 else 0 end);
end $$;

-- escalones: se cobran en orden (1, 5, 10)
create or replace function public.escalon_reclamar(n int) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; sig int;
begin
  select * into p from profiles where user_id = uid for update;
  sig := case when p.inv_cobrado < 1 then 1 when p.inv_cobrado < 5 then 5 when p.inv_cobrado < 10 then 10 end;
  if sig is null or n <> sig or inv_cuenta(uid) < n then raise exception 'sin_regalo'; end if;
  update profiles set inv_cobrado = n,
         ambar = ambar + case n when 1 then 20 else 0 end,
         saldo_m = saldo_m + case n when 1 then 5 else 0 end,
         uni_libre = uni_libre + case n when 5 then 1 else 0 end,
         extra = extra + case n when 10 then 10 else 0 end
   where user_id = uid;
  return json_build_object('escalon', n);
end $$;

-- ---------- confiar ----------
create or replace function public.confiar(amigo_id uuid, univ text) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ids text[]; c confianzas;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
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
end $$;

-- abrir un enlace de confianza: quien no juega cuenta como invitación; quien ya juega queda como amigo
create or replace function public.confianza_tomar(t text) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c confianzas;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into c from confianzas where token = t for update;
  if not found or c.de = uid then return json_build_object('ok', false); end if;
  if c.para is null then update confianzas set para = uid where id = c.id; c.para := uid; end if;
  if c.para <> uid then return json_build_object('ok', false); end if;
  if not invitacion_dar(uid, c.de) and not son_amigos(uid, c.de) then perform hacer_amigos(uid, c.de, 'usuario', 'usuario'); end if;
  return json_build_object('ok', not conf_vencida(c) and c.estado in ('enviada', 'jugando'), 'id', c.id);
end $$;

create or replace function public.confianza_empezar(cid bigint) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c confianzas;
begin
  select * into c from confianzas where id = cid and para = uid for update;
  if not found or conf_vencida(c) or c.estado not in ('enviada', 'jugando') then raise exception 'sin_confianza'; end if;
  if c.estado = 'enviada' then
    update confianzas set estado = 'jugando' where id = cid;
    insert into preguntas_vistas (user_id, pregunta_id, visto) select uid, x, hoy_mx() from unnest(c.preguntas) x
      on conflict (user_id, pregunta_id) do update set visto = excluded.visto;
  end if;
  return json_build_object('id', c.id, 'idx', c.idx, 'universo', c.universo,
    'de', (select username from profiles where user_id = c.de), 'respuestas', c.respuestas);
end $$;

create or replace function public.confianza_pregunta(cid bigint) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c confianzas; q preguntas;
begin
  select * into c from confianzas where id = cid and para = uid for update;
  if not found or c.estado <> 'jugando' or c.idx >= 5 then raise exception 'sin_confianza'; end if;
  if c.q_at is null then c.q_at := now(); update confianzas set q_at = c.q_at where id = cid; end if;
  select * into q from preguntas where id = c.preguntas[c.idx + 1];
  return json_build_object('n', c.idx + 1, 'afirmacion', q.afirmacion, 'universo', q.universo, 'tema', q.tema,
    'restante', greatest(0, 15 - extract(epoch from now() - c.q_at)), 'foto', reto_foto(q));
end $$;

-- ámbar por confianza ganada, con el tope compartido de 3 ganadas al día por persona
create or replace function public.conf_pagar(c public.confianzas) returns public.confianzas
language plpgsql set search_path = public as $$
declare monto int := case c.aciertos when 3 then 5 when 4 then 8 when 5 then 10 else 0 end; hoy date := hoy_mx();
begin
  if monto = 0 then return c; end if;
  if (select count(*) from confianzas x where x.dia_resp = hoy and x.id <> c.id
        and ((x.de = c.de and x.amb_de > 0) or (x.para = c.de and x.amb_para > 0))) < 3 then c.amb_de := monto; end if;
  if (select count(*) from confianzas x where x.dia_resp = hoy and x.id <> c.id
        and ((x.de = c.para and x.amb_de > 0) or (x.para = c.para and x.amb_para > 0))) < 3 then c.amb_para := monto; end if;
  update confianzas set amb_de = c.amb_de, amb_para = c.amb_para where id = c.id;
  if c.amb_para > 0 then update profiles set ambar = ambar + c.amb_para where user_id = c.para; end if;
  return c;
end $$;

create or replace function public.confianza_responder(cid bigint, resp boolean) returns json
language plpgsql security definer set search_path = public as $$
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
    update confianzas set estado = 'hecha', dia_resp = hoy_mx() where id = cid returning * into c;
    c := conf_pagar(c);
  end if;
  return json_build_object('ok', ok, 'tarde', tarde, 'respuesta', q.respuesta, 'sabias', q.sabias,
    'fin', c.idx >= 5, 'aciertos', c.aciertos, 'ambar', c.amb_para);
end $$;

create or replace function public.confianza_salir(cid bigint) returns void
language sql security definer set search_path = public as $$
  update confianzas set estado = 'salio', dia_resp = hoy_mx() where id = cid and para = auth.uid() and estado in ('enviada', 'jugando')
$$;

create or replace function public.confianza_recoger(cid bigint) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c confianzas;
begin
  update confianzas set cobrado = true where id = cid and de = uid and estado = 'hecha' and not cobrado returning * into c;
  if not found then raise exception 'nada_que_recoger'; end if;
  if c.amb_de > 0 then update profiles set ambar = ambar + c.amb_de where user_id = uid; end if;
  return json_build_object('ambar', c.amb_de);
end $$;

revoke all on function public.son_amigos(uuid, uuid), public.hacer_amigos(uuid, uuid, text, text, boolean), public.dias_jugados(uuid),
  public.inv_cuenta(uuid), public.invitacion_dar(uuid, uuid), public.conf_pagar(public.confianzas) from public, anon, authenticated;
revoke all on function public.amigos_estado(), public.amigo_solicitar(text), public.amigo_responder(uuid, boolean), public.amigo_visto(uuid),
  public.invitacion_usar(text), public.escalon_reclamar(int), public.confiar(uuid, text), public.confianza_tomar(text),
  public.confianza_empezar(bigint), public.confianza_pregunta(bigint), public.confianza_responder(bigint, boolean),
  public.confianza_salir(bigint), public.confianza_recoger(bigint) from public, anon;
grant execute on function public.amigos_estado(), public.amigo_solicitar(text), public.amigo_responder(uuid, boolean), public.amigo_visto(uuid),
  public.invitacion_usar(text), public.escalon_reclamar(int), public.confiar(uuid, text), public.confianza_tomar(text),
  public.confianza_empezar(bigint), public.confianza_pregunta(bigint), public.confianza_responder(bigint, boolean),
  public.confianza_salir(bigint), public.confianza_recoger(bigint) to authenticated;
