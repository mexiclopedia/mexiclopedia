-- Elegir tu @usuario desde Mi perfil: 3-20 caracteres a-z 0-9 _ . (único).
create or replace function public.cambiar_usuario(u text) returns json
language plpgsql security definer set search_path = public as $$
declare v text := lower(trim(both from regexp_replace(coalesce(u, ''), '^@', '')));
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if v !~ '^[a-z0-9_.]{3,20}$' then raise exception 'usuario_invalido'; end if;
  if exists (select 1 from profiles where username = v and user_id <> auth.uid()) then raise exception 'usuario_ocupado'; end if;
  update profiles set username = v where user_id = auth.uid();
  return json_build_object('username', v);
exception when unique_violation then raise exception 'usuario_ocupado';
end $$;
revoke all on function public.cambiar_usuario(text) from public, anon;
grant execute on function public.cambiar_usuario(text) to authenticated;
