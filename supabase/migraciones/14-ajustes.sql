-- Ajustes: avisos por categoría, sonido y quién ve mi perfil (se guardan en la cuenta). Borrar mi cuenta.
alter table public.profiles add column if not exists ajustes jsonb;

create or replace function public.guardar_ajustes(a jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if jsonb_typeof(a) <> 'object' or length(a::text) > 500 then raise exception 'ajustes_invalidos'; end if;
  update profiles set ajustes = jsonb_build_object(
    'off', coalesce(a->'off', '[]'::jsonb), 'snd', coalesce(a->'snd', '1'::jsonb), 'vis', coalesce(a->'vis', '"Amigos"'::jsonb))
   where user_id = auth.uid();
end $$;
revoke all on function public.guardar_ajustes(jsonb) from public, anon;
grant execute on function public.guardar_ajustes(jsonb) to authenticated;

-- Borrar mi cuenta: queda pedida al instante (ya no se puede jugar con ella) y se borra definitivamente
-- en un plazo de 30 días (colección, saldos, órdenes y retos se van en cascada con el usuario).
alter table public.profiles add column if not exists borrar_pedido timestamptz;
create or replace function public.borrar_cuenta() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  update profiles set borrar_pedido = now(), username = null where user_id = auth.uid();
end $$;
revoke all on function public.borrar_cuenta() from public, anon;
grant execute on function public.borrar_cuenta() to authenticated;

-- el Ranking no cuenta las cuentas por borrar
create or replace view public.ranking_v with (security_invoker = false) as
  select p.user_id, coalesce(p.username, 'jugador') username, coalesce(x.n, 0) n,
         (rank() over (order by coalesce(x.n, 0) desc))::int pos,
         (row_number() over (order by coalesce(x.n, 0) desc, p.created_at, p.user_id))::int ord
    from public.profiles p
    left join (select c.user_id, count(*)::int n from public.collection c join public.cards k on k.id = c.card_id and k.active group by c.user_id) x
      on x.user_id = p.user_id
   where p.borrar_pedido is null;

create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; mi int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if p.borrar_pedido is not null then raise exception 'cuenta_borrada'; end if;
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
    'vitrina', p.vitrina, 'creado', p.created_at, 'ajustes', p.ajustes);
end $$;
