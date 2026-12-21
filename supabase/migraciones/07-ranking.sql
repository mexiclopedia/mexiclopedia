-- Ranking real (pantallas «Mi sobre de hoy», Perfil, Ranking): lugar por cartas distintas activas
-- y los 3 temas donde el jugador queda mejor (top % entre todos los jugadores).
create or replace function public.mi_ranking() returns json
language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  pop int; mine int; pos int; temas json;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select count(*) into pop from profiles;
  select count(*) into mine from collection c join cards k on k.id = c.card_id and k.active where c.user_id = uid;
  select 1 + count(*) into pos from (
    select c.user_id from collection c join cards k on k.id = c.card_id and k.active
    group by c.user_id having count(*) > mine) x;
  with por_tema as (
    select c.user_id, k.universe, k.theme, count(*) n
    from collection c join cards k on k.id = c.card_id and k.active
    group by c.user_id, k.universe, k.theme),
  mios as (select universe, theme, n from por_tema where user_id = uid),
  lugar as (
    select m.universe, m.theme, m.n,
      1 + (select count(*) from por_tema o where o.universe = m.universe and o.theme = m.theme and o.n > m.n) as l
    from mios m)
  select coalesce(json_agg(json_build_object('u', universe, 't', theme, 'top', greatest(1, ceil(l * 100.0 / greatest(pop, 1))::int)) order by l, n desc), '[]')
    into temas from (select * from lugar order by l, n desc limit 3) z;
  return json_build_object('pos', pos, 'pop', pop, 'cartas', mine, 'temas', temas);
end $$;
revoke all on function public.mi_ranking() from public, anon;
grant execute on function public.mi_ranking() to authenticated;
