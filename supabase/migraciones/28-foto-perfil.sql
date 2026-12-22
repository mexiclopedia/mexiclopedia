-- 28 · Foto de perfil (Luis 22/12: «Solo las de Mexiclopedia», ninguna de carta L/UL): 16 fotos + 13 pictos.
alter table public.profiles add column if not exists avatar text;

create or replace function public.avatar_lista() returns text[] language sql immutable as $$
  select array['chihuahueno','lobo','guajolote','venado','tortuga','orca','zopilote','pezvela','tordo','manati','jamaica','tabachin','calabaza','flautas','donas','velas',
               'p-arte','p-cine','p-deportes','p-genio','p-historia','p-mitos','p-musica','p-naturaleza','p-oficios','p-patrimonio','p-popcultura','p-sabores','p-television'];
$$;

-- quien no ha elegido recibe una de las 16 fotos, fija según su cuenta
create or replace function public.avatar_de(uid uuid, a text) returns text language sql immutable as $$
  select coalesce(a, (avatar_lista())[1 + abs(hashtext(uid::text)) % 16]);
$$;

create or replace function public.mi_avatar() returns text language sql stable security definer set search_path to 'public' as $$
  select avatar_de(user_id, avatar) from profiles where user_id = auth.uid();
$$;
grant execute on function public.mi_avatar() to authenticated;

create or replace function public.guardar_avatar(a text) returns text language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if not (a = any(avatar_lista())) then raise exception 'avatar_invalido'; end if;
  update profiles set avatar = a where user_id = auth.uid();
  return a;
end $$;
revoke execute on function public.guardar_avatar(text) from public, anon;
grant execute on function public.guardar_avatar(text) to authenticated;

-- avatares de los @ que salen en Ranking y Amigos (los @ ya son públicos en el ranking)
create or replace function public.avatares_de(us text[]) returns json language sql stable security definer set search_path to 'public' as $$
  select coalesce(json_object_agg(username, avatar_de(user_id, avatar)), '{}'::json)
    from profiles where username = any(us[1:200]) and borrar_pedido is null;
$$;
revoke execute on function public.avatares_de(text[]) from public, anon;
grant execute on function public.avatares_de(text[]) to authenticated;
