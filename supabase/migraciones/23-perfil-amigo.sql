-- Perfil de un amigo (Amigos → tocar su fila). Solo si son amigos.
create or replace function public.perfil_amigo(u text) returns json
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; pos int; uni json;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where username = lower(u) and borrar_pedido is null;
  if p.user_id is null or not son_amigos(uid, p.user_id) then raise exception 'no_amigo'; end if;
  select 1 + count(*) into pos from profiles where n_cartas > p.n_cartas and borrar_pedido is null;
  select coalesce(json_agg(json_build_object('u', universe, 'pct', pct) order by pct desc), '[]') into uni from (
    select k.universe, floor(count(c.card_id) * 100.0 / count(*))::int pct
      from cards k left join collection c on c.card_id = k.id and c.user_id = p.user_id
     where k.active group by k.universe) z;
  return json_build_object('u', p.username, 'creado', p.created_at, 'n', p.n_cartas, 'pos', pos,
    'vit', coalesce(p.vitrina, '{}'), 'amigos', (select count(*) from amistades where user_id = p.user_id),
    'conf', exists (select 1 from confianzas where de = uid and para = p.user_id and dia_envio = hoy_mx()),
    'uni', uni);
end $$;
revoke all on function public.perfil_amigo(text) from public, anon;
grant execute on function public.perfil_amigo(text) to authenticated;
