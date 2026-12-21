-- Reglas de la hoja de trabajo (secciones 3 y 4): reserva, molde del sobre, empujón al tema, garantía UL, sobre con ámbar.

-- ---------- Reserva: 1 sobre cada 3 h, máx. 3 cargas por día (CDMX), guarda hasta 6 ----------
-- reserve_since NULL = reloj detenido (reserva llena, o cuenta nueva que aún no abre su primer sobre).
alter table public.profiles alter column reserve_since drop not null;
alter table public.profiles alter column reserve set default 3;
alter table public.profiles alter column reserve_since set default null;
alter table public.profiles add column if not exists carga_dia date;
alter table public.profiles add column if not exists carga_hoy int not null default 0;
alter table public.profiles add column if not exists ul_sin    int not null default 0;     -- sobres seguidos sin una UL nueva
alter table public.profiles add column if not exists ambar_gastado int not null default 0;
alter table public.profiles add column if not exists compartio boolean not null default false;

create or replace function public.hoy_mx() returns date
language sql stable as $$ select (now() at time zone 'America/Mexico_City')::date $$;

create or replace function public.refill(p public.profiles) returns public.profiles
language plpgsql set search_path = public as $$
declare hoy date := hoy_mx(); ganados int; caben int; manana timestamptz;
begin
  if p.carga_dia is distinct from hoy then p.carga_dia := hoy; p.carga_hoy := 0; end if;
  if p.reserve >= 6 then p.reserve_since := null; return p; end if;
  if p.reserve_since is null or p.reserve_since > now() then return p; end if;
  ganados := floor(extract(epoch from now() - p.reserve_since) / 10800);
  caben := least(6 - p.reserve, 3 - p.carga_hoy);
  if ganados > 0 and caben > 0 then
    ganados := least(ganados, caben);
    p.reserve := p.reserve + ganados;
    p.carga_hoy := p.carga_hoy + ganados;
    p.reserve_since := p.reserve_since + make_interval(hours => 3 * ganados);
  end if;
  if p.reserve >= 6 then
    p.reserve_since := null;
  elsif p.carga_hoy >= 3 then
    -- ya cargó 3 hoy: el reloj vuelve a correr a medianoche CDMX
    manana := ((hoy + 1)::timestamp at time zone 'America/Mexico_City');
    p.reserve_since := greatest(p.reserve_since, manana);
  end if;
  return p;
end $$;

-- ---------- Molde del sobre ----------
-- Cartas 1-3 Común · carta 4 Rara 80 / UR 20 · carta 5 UR 37 · M 36.5 · L 21 · UL 4.5 · FA 1 (sin Full art publicadas, se reparte entre las demás).
-- Garantía UL invisible: desde 20 sobres sin UL nueva sube 1 punto por sobre; a los 40, UL segura (una que no tienes).
-- Empujón al tema: cada carta, con 30 % (50 % los primeros 60 días de la cuenta), sale del tema que tienes más cerca de completar, si ahí te falta una de esa rareza.
create or replace function public.rareza_carta5(ul_sin int) returns text
language plpgsql volatile as $$
declare ul float := 4.5 + greatest(0, ul_sin - 19) * 1.0; resto float; x float;
begin
  if ul_sin >= 39 then return 'UL'; end if;
  resto := 100 - ul;                         -- se reparte UR/M/L en proporción 37 : 36.5 : 21
  x := random() * 100;
  if x < ul then return 'UL'; end if;
  x := (x - ul) / resto * 94.5;
  return case when x < 37 then 'UR' when x < 73.5 then 'M' else 'L' end;
end $$;

create or replace function public.tema_cercano(uid uuid, univ text) returns text
language sql stable set search_path = public as $$
  select k.universe || '|' || k.theme from cards k
   left join collection c on c.card_id = k.id and c.user_id = uid
   where k.active and (univ is null or k.universe = univ)
   group by k.universe, k.theme
  having count(c.card_id) < count(*)
   order by count(c.card_id)::float / count(*) desc, count(*) - count(c.card_id) asc
   limit 1
$$;

-- Una carta de rareza r: con empujón (del tema cercano, que no tienes) o al azar en el alcance; nunca repite dentro del sobre.
create or replace function public.sacar_carta(uid uuid, r text, univ text, tema text, ya text[], empujon float, nueva boolean) returns text
language plpgsql volatile set search_path = public as $$
declare got text;
begin
  if (nueva or random() < empujon) and tema is not null then
    select k.id into got from cards k
     where k.active and k.rarity = r and k.universe || '|' || k.theme = tema and not (k.id = any(ya))
       and not exists (select 1 from collection c where c.user_id = uid and c.card_id = k.id)
     order by random() limit 1;
  end if;
  if got is null and nueva then
    select k.id into got from cards k
     where k.active and k.rarity = r and (univ is null or k.universe = univ) and not (k.id = any(ya))
       and not exists (select 1 from collection c where c.user_id = uid and c.card_id = k.id)
     order by random() limit 1;
  end if;
  if got is null then
    select k.id into got from cards k
     where k.active and k.rarity = r and (univ is null or k.universe = univ) and not (k.id = any(ya))
     order by random() limit 1;
  end if;
  return got;
end $$;

create or replace function public.armar_sobre(p public.profiles, univ text default null) returns text[]
language plpgsql volatile set search_path = public as $$
declare emp float; tema text; pack text[] := '{}'; r4 text; r5 text; i int; segura boolean;
begin
  emp := case when p.created_at > now() - interval '60 days' then 0.5 else 0.3 end;
  tema := tema_cercano(p.user_id, univ);
  for i in 1..3 loop pack := pack || sacar_carta(p.user_id, 'C', univ, tema, pack, emp, false); end loop;
  r4 := case when random() < 0.8 then 'R' else 'UR' end;
  pack := pack || sacar_carta(p.user_id, r4, univ, tema, pack, emp, false);
  segura := p.forzar is not null or p.ul_sin >= 39;          -- rareza asegurada = una que no tienes
  r5 := coalesce(p.forzar, rareza_carta5(p.ul_sin));
  pack := pack || sacar_carta(p.user_id, r5, univ, tema, pack, emp, segura);
  return pack;
end $$;

-- ---------- Abrir un sobre ----------
-- Orden: reserva → sobres de regalo («extra») → 20 ámbar. Devuelve las 6 cartas con su estado.
create or replace function public.abrir_sobre() returns json
language plpgsql security definer set search_path = public as $$
declare
  p profiles; pack text[]; todas text[]; s6 text; i int; cid text; rar text; fuente text;
  es_nueva boolean; vistos text[] := '{}'; v int; tope int; ganado int := 0; ul_nueva boolean := false;
  salida json[] := '{}';
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  fuente := case when p.reserve > 0 then 'reserva' when p.extra > 0 then 'regalo' when p.ambar >= 20 then 'ambar' end;
  if fuente is null then raise exception 'sin_sobres'; end if;
  if fuente = 'reserva' and p.reserve_since is null then p.reserve_since := now(); end if;  -- el reloj arranca al abrir

  if p.m_day is distinct from hoy_mx() then p.m_day := hoy_mx(); p.m_today := 0; end if;

  pack  := armar_sobre(p);
  s6    := carta_saldo(p.user_id, pack);
  todas := pack || s6;

  for i in 1..6 loop
    cid := todas[i];
    select rarity into rar from cards where id = cid;
    es_nueva := not exists (select 1 from collection where user_id = p.user_id and card_id = cid)
                and not (cid = any(vistos));
    if es_nueva and rar = 'UL' then ul_nueva := true; end if;
    v := 0;
    if not es_nueva then
      tope := greatest(0, 30 - p.m_today);
      v := least(valor_m(rar), tope);
      p.m_today := p.m_today + v;
      ganado := ganado + v;
    end if;
    vistos := vistos || cid;
    salida := salida || json_build_object('id', cid, 'nueva', es_nueva, 'm', v,
                                         'tope', (not es_nueva and v < valor_m(rar)), 'saldo', i = 6);
  end loop;

  update profiles set
         reserve = p.reserve - case when fuente = 'reserva' then 1 else 0 end,
         extra   = p.extra   - case when fuente = 'regalo'  then 1 else 0 end,
         ambar   = p.ambar   - case when fuente = 'ambar'   then 20 else 0 end,
         ambar_gastado = p.ambar_gastado + case when fuente = 'ambar' then 20 else 0 end,
         reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy,
         forzar = null, ul_sin = case when ul_nueva then 0 else p.ul_sin + 1 end,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  insert into openings(user_id, kind, cards) values (p.user_id, fuente, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'segura', p.forzar, 'fuente', fuente);
end $$;

-- ---------- Reto del día (sección 4) ----------
create table if not exists public.preguntas (
  id text primary key, nivel int not null, universo text not null, tema text not null,
  afirmacion text not null, respuesta boolean not null, sabias text default '', fuente text default '',
  activa boolean not null default true
);
alter table public.preguntas enable row level security;   -- sin políticas: las respuestas no salen al navegador

create table if not exists public.retos (
  user_id uuid references auth.users on delete cascade,
  dia date not null,
  preguntas text[] not null,
  respuestas jsonb not null default '[]',   -- [{"r":true,"ok":true,"t":false}]
  idx int not null default 0,
  q_at timestamptz,
  aciertos int not null default 0,
  ambar int not null default 0,
  estado text not null default 'jugando' check (estado in ('jugando','terminado','salio')),
  primary key (user_id, dia)
);
alter table public.retos enable row level security;
create policy "mis retos" on public.retos for select using ((select auth.uid()) = user_id);

create table if not exists public.preguntas_vistas (
  user_id uuid references auth.users on delete cascade,
  pregunta_id text references public.preguntas,
  visto date not null,
  primary key (user_id, pregunta_id)
);
alter table public.preguntas_vistas enable row level security;

alter table public.profiles add column if not exists racha int not null default 0;
alter table public.profiles add column if not exists racha_dia date;

-- Misiones: los sobres abiertos cuentan de cualquier fuente; la 6 = gastar ámbar; la 8 = compartir el Reto
create or replace function public.mision_ok(p public.profiles, i int) returns boolean
language plpgsql stable set search_path = public as $$
declare abiertos int; casillas int;
begin
  select count(*) into abiertos from openings where user_id = p.user_id;
  if i = 1 then return abiertos >= 1; end if;
  if i = 2 then return abiertos >= 3; end if;
  if i = 3 then return abiertos >= 5; end if;
  if i = 4 then return p.descubrio; end if;
  if i = 5 then return exists (select 1 from retos where user_id = p.user_id and estado = 'terminado'); end if;
  if i = 6 then return p.ambar_gastado > 0; end if;
  if i = 8 then return p.compartio; end if;
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $$;

create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; mi int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy
   where user_id = p.user_id;
  mi := case when p.ms_c < 10 then p.ms_c + 1 end;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'saldo_m', p.saldo_m,
    'reserve', p.reserve, 'extra', p.extra, 'segura', p.forzar, 'carga_hoy', p.carga_hoy,
    'next_at', case when p.reserve < 6 and p.reserve_since is not null then p.reserve_since + interval '3 hours' end,
    'server_now', now(), 'username', p.username,
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end);
end $$;

create or replace function public.marcar_compartido() returns void
language sql security definer set search_path = public as $$
  update profiles set compartio = true where user_id = auth.uid() and not compartio
$$;

revoke execute on function public.refill, public.rareza_carta5, public.tema_cercano, public.sacar_carta, public.armar_sobre, public.mision_ok from public, anon, authenticated;
revoke execute on function public.marcar_compartido from public, anon;
grant  execute on function public.marcar_compartido to authenticated;

-- ---------- Reto del día: funciones ----------
create or replace function public.reto_ambar(i int) returns int
language sql immutable as $$ select (array[2,2,3,3,4,5,6,7,8])[i] $$;

-- Cierra lo que haya quedado a medias de días anteriores (cuenta lo ganado y el día como jugado)
create or replace function public.reto_cerrar(uid uuid, r public.retos) returns void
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
  -- racha: días seguidos jugados; cada 7 = 1 sobre sorpresa de regalo
  if p.racha_dia = r.dia then return; end if;
  p.racha := case when p.racha_dia = r.dia - 1 then p.racha + 1 else 1 end;
  update profiles set racha = p.racha, racha_dia = r.dia,
         extra = extra + case when p.racha % 7 = 0 then 1 else 0 end
   where user_id = uid;
end $$;

create or replace function public.reto_viejos(uid uuid) returns void
language plpgsql set search_path = public as $$
declare r retos;
begin
  for r in select * from retos where user_id = uid and estado = 'jugando' and dia < hoy_mx() loop
    perform reto_cerrar(uid, r);
  end loop;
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
    'manana', ((hoy_mx() + 1)::timestamp at time zone 'America/Mexico_City'));
end $$;

-- Empieza el Reto de hoy: 9 preguntas (3 fáciles, 3 medias, 3 difíciles), sin repetir antes de 6 meses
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

-- Pregunta en curso (sin la respuesta). El reloj de 15 s empieza la primera vez que se pide.
create or replace function public.reto_pregunta() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos; q preguntas;
begin
  select * into r from retos where user_id = uid and dia = hoy_mx() for update;
  if not found or r.estado <> 'jugando' or r.idx >= 9 then raise exception 'sin_reto'; end if;
  if r.q_at is null then r.q_at := now(); update retos set q_at = r.q_at where user_id = uid and dia = r.dia; end if;
  select * into q from preguntas where id = r.preguntas[r.idx + 1];
  return json_build_object('n', r.idx + 1, 'afirmacion', q.afirmacion, 'universo', q.universo, 'tema', q.tema,
    'ambar', reto_ambar(r.idx + 1), 'restante', greatest(0, 15 - extract(epoch from now() - r.q_at)));
end $$;

create or replace function public.reto_responder(resp boolean) returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos; q preguntas; tarde boolean; ok boolean; gana int := 0;
begin
  select * into r from retos where user_id = uid and dia = hoy_mx() for update;
  if not found or r.estado <> 'jugando' or r.idx >= 9 or r.q_at is null then raise exception 'sin_reto'; end if;
  select * into q from preguntas where id = r.preguntas[r.idx + 1];
  tarde := now() > r.q_at + interval '16.5 seconds';      -- 15 s + margen de red
  ok := not tarde and resp is not null and resp = q.respuesta;
  if ok then gana := reto_ambar(r.idx + 1); end if;
  update retos set idx = idx + 1, q_at = null, aciertos = aciertos + ok::int, ambar = ambar + gana,
         respuestas = respuestas || jsonb_build_array(jsonb_build_object('r', resp, 'ok', ok, 't', tarde))
   where user_id = uid and dia = r.dia
   returning * into r;
  if r.idx >= 9 then perform reto_cerrar(uid, r); select * into r from retos where user_id = uid and dia = r.dia; end if;
  return json_build_object('ok', ok, 'tarde', tarde, 'respuesta', q.respuesta, 'sabias', q.sabias, 'fuente', q.fuente,
    'gana', gana, 'fin', r.idx >= 9, 'aciertos', r.aciertos, 'ambar', r.ambar);
end $$;

create or replace function public.reto_salir() returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos;
begin
  select * into r from retos where user_id = uid and dia = hoy_mx() for update;
  if not found or r.estado <> 'jugando' then return; end if;
  update retos set estado = 'salio', ambar = 0 where user_id = uid and dia = r.dia returning * into r;
  perform reto_cerrar(uid, r);
end $$;

-- Repaso de las 9 (solo cuando el Reto de hoy ya terminó)
create or replace function public.reto_repaso() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r retos;
begin
  select * into r from retos where user_id = uid and dia = hoy_mx();
  if not found or r.estado = 'jugando' then raise exception 'sin_repaso'; end if;
  return (select json_agg(json_build_object('afirmacion', q.afirmacion, 'respuesta', q.respuesta, 'sabias', q.sabias,
            'universo', q.universo, 'tema', q.tema, 'tuya', r.respuestas -> (t.i - 1)::int) order by t.i)
          from unnest(r.preguntas) with ordinality t(id, i) join preguntas q on q.id = t.id);
end $$;

revoke execute on function public.reto_cerrar, public.reto_viejos from public, anon, authenticated;
revoke execute on function public.reto_estado, public.reto_empezar, public.reto_pregunta, public.reto_responder, public.reto_salir, public.reto_repaso from public, anon;
grant  execute on function public.reto_estado, public.reto_empezar, public.reto_pregunta, public.reto_responder, public.reto_salir, public.reto_repaso to authenticated;
