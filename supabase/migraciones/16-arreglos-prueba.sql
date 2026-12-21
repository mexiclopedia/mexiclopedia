-- Arreglos de la prueba completa del 21/12.

-- 1) @usuario para todas las cuentas: «jugador» + 4 cifras al crearla (se cambia en Perfil).
create or replace function public.usuario_libre() returns text
language plpgsql volatile set search_path = public as $$
declare u text;
begin
  loop
    u := 'jugador' || lpad((floor(random() * 10000))::int::text, 4, '0');
    exit when not exists (select 1 from profiles where username = u);
  end loop;
  return u;
end $$;
create or replace function public.on_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(user_id, username) values (new.id, usuario_libre());
  return new;
end $$;
update public.profiles set username = public.usuario_libre() where username is null and borrar_pedido is null;

-- 2) Conteo de cartas por jugador y por tema guardado (el ranking ya no recuenta toda la colección).
alter table public.profiles add column if not exists n_cartas int not null default 0;
create table if not exists public.tema_cuenta (
  user_id  uuid not null references auth.users on delete cascade,
  universe text not null,
  theme    text not null,
  n        int  not null default 0,
  primary key (user_id, universe, theme)
);
alter table public.tema_cuenta enable row level security;
create index if not exists tema_cuenta_lugar on public.tema_cuenta (universe, theme, n);
create index if not exists profiles_n_cartas on public.profiles (n_cartas);

create or replace function public.contar_carta() returns trigger
language plpgsql security definer set search_path = public as $$
declare k cards;
begin
  select * into k from cards where id = new.card_id and active;
  if not found then return new; end if;
  update profiles set n_cartas = n_cartas + 1 where user_id = new.user_id;
  insert into tema_cuenta (user_id, universe, theme, n) values (new.user_id, k.universe, k.theme, 1)
  on conflict (user_id, universe, theme) do update set n = tema_cuenta.n + 1;
  return new;
end $$;
create or replace trigger collection_contar after insert on public.collection
  for each row execute function public.contar_carta();

-- Recuento completo (correr después de activar o desactivar cartas).
create or replace function public.recontar_cartas() returns void
language sql security definer set search_path = public as $$
  update profiles p set n_cartas = coalesce((select count(*) from collection c join cards k on k.id = c.card_id and k.active where c.user_id = p.user_id), 0);
  insert into tema_cuenta (user_id, universe, theme, n)
    select c.user_id, k.universe, k.theme, count(*) from collection c join cards k on k.id = c.card_id and k.active group by 1, 2, 3
  on conflict (user_id, universe, theme) do update set n = excluded.n;
  update tema_cuenta t set n = 0 where not exists (select 1 from collection c join cards k on k.id = c.card_id and k.active
    where c.user_id = t.user_id and k.universe = t.universe and k.theme = t.theme);
$$;
revoke all on function public.recontar_cartas(), public.contar_carta(), public.usuario_libre() from public, anon, authenticated;
select public.recontar_cartas();

create or replace view public.ranking_v with (security_invoker = false) as
  select p.user_id, coalesce(p.username, 'jugador') username, p.n_cartas n,
         (rank() over (order by p.n_cartas desc))::int pos,
         (row_number() over (order by p.n_cartas desc, p.created_at, p.user_id))::int ord
    from public.profiles p
   where p.borrar_pedido is null;
revoke all on public.ranking_v from public, anon, authenticated;

create or replace function public.mi_ranking() returns json
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); pop int; mine int; pos int; temas json;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select count(*) into pop from profiles where borrar_pedido is null;
  select n_cartas into mine from profiles where user_id = uid;
  select 1 + count(*) into pos from profiles where n_cartas > mine and borrar_pedido is null;
  select coalesce(json_agg(json_build_object('u', universe, 't', theme, 'top', greatest(1, ceil(l * 100.0 / greatest(pop, 1))::int)) order by l, n desc), '[]')
    into temas from (
      select m.universe, m.theme, m.n,
             1 + (select count(*) from tema_cuenta o where o.universe = m.universe and o.theme = m.theme and o.n > m.n) l
        from tema_cuenta m where m.user_id = uid and m.n > 0
       order by l, m.n desc limit 3) z;
  return json_build_object('pos', pos, 'pop', pop, 'cartas', coalesce(mine, 0), 'temas', temas);
end $$;
revoke all on function public.mi_ranking() from public, anon;
grant execute on function public.mi_ranking() to authenticated;

-- 3) Reto: la foto «exacta» de cada pregunta se guarda (antes se buscaba en las 4,560 preguntas en cada reto).
alter table public.preguntas add column if not exists foto_ex text;
create or replace function public.refrescar_fotos_reto() returns void
language sql security definer set search_path = public as $$
  update preguntas q set foto_ex = (select 'fi/v/' || k.num || '.jpg' from cards k where k.active and k.universe = q.universo and k.theme = q.tema
     and position(lower(k.name) in lower(q.afirmacion)) > 0 order by length(k.name) desc limit 1);
$$;
revoke all on function public.refrescar_fotos_reto() from public, anon, authenticated;
select public.refrescar_fotos_reto();
create or replace function public.reto_foto_exacta(q public.preguntas) returns text
language sql stable set search_path = public as $$ select q.foto_ex $$;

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
       where q.activa and q.nivel = n and q.foto_ex is not null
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

-- 4) Garantía UL: si ya no te falta ninguna UL activa, el contador vuelve a 0 (antes la carta 5 quedaba en UL para siempre).
create or replace function public.ul_sin_nuevo(uid uuid, ul_sin int, ul_nueva boolean) returns int
language sql stable set search_path = public as $$
  select case when ul_nueva or not exists (select 1 from cards k where k.active and k.rarity = 'UL'
                and not exists (select 1 from collection c where c.user_id = uid and c.card_id = k.id))
              then 0 else ul_sin + 1 end
$$;
revoke all on function public.ul_sin_nuevo(uuid, int, boolean) from public, anon, authenticated;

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
      tope := greatest(0, 30 - p.m_today);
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
