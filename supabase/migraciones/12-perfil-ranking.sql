-- Perfil (vitrina de 3 cartas, fecha de alta) y Ranking mundial real (cartas distintas activas).
alter table public.profiles add column if not exists vitrina text[];

create or replace function public.guardar_vitrina(ids text[]) returns json
language plpgsql security definer set search_path = public as $$
declare v text[];
begin
  select array_agg(x order by o) into v from (
    select u.x, min(u.o) o from unnest(ids) with ordinality u(x, o)
     where exists (select 1 from collection c where c.user_id = auth.uid() and c.card_id = u.x)
     group by u.x order by min(u.o) limit 3) s;
  update profiles set vitrina = v where user_id = auth.uid();
  return json_build_object('vitrina', v);
end $$;
revoke all on function public.guardar_vitrina(text[]) from public, anon;
grant execute on function public.guardar_vitrina(text[]) to authenticated;

-- Ranking: lugar = 1 + jugadores con más cartas distintas activas; vecinos (2 arriba, 2 abajo) y los 3 primeros.
create or replace view public.ranking_v with (security_invoker = false) as
  select p.user_id, coalesce(p.username, 'jugador') username, coalesce(x.n, 0) n,
         (rank() over (order by coalesce(x.n, 0) desc))::int pos,
         (row_number() over (order by coalesce(x.n, 0) desc, p.created_at, p.user_id))::int ord
    from public.profiles p
    left join (select c.user_id, count(*)::int n from public.collection c join public.cards k on k.id = c.card_id and k.active group by c.user_id) x
      on x.user_id = p.user_id;
revoke all on public.ranking_v from public, anon, authenticated;

create or replace function public.ranking_lista() returns json
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); pop int; mine int; pos int; mo int; vec json; top json; sig json;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select count(*) into pop from ranking_v;
  select n, r.pos, ord into mine, pos, mo from ranking_v r where user_id = uid;
  select coalesce(json_agg(json_build_object('pos', r.pos, 'u', r.username, 'n', r.n, 'me', r.user_id = uid) order by r.ord), '[]') into vec
    from ranking_v r where r.ord between mo - 2 and mo + 2;
  select coalesce(json_agg(json_build_object('u', username, 'n', n) order by ord), '[]') into top
    from (select * from ranking_v order by ord limit 3) t;
  select json_build_object('u', username, 'falta', n - mine + 1) into sig
    from ranking_v where n > mine order by n asc, ord desc limit 1;
  return json_build_object('pos', pos, 'pop', pop, 'cartas', mine, 'vecinos', vec, 'top', top, 'siguiente', sig);
end $$;
revoke all on function public.ranking_lista() from public, anon;
grant execute on function public.ranking_lista() to authenticated;

-- my_state: + vitrina y fecha de alta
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
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end,
    'cal_k', p.cal_k, 'cal_ok', calendario_ok(p), 'uni_libre', p.uni_libre,
    'uni_hoy', coalesce(p.uni_dia = hoy_mx(), false),
    'vitrina', p.vitrina, 'creado', p.created_at);
end $$;
