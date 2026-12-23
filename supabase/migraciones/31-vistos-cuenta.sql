-- 31 · Tutoriales vistos guardados en la cuenta (Luis 23/12: «Cómo funciona» del Mercado una sola vez por cuenta, no por aparato)
alter table public.profiles add column if not exists vistos text[] not null default '{}';
create or replace function public.cuenta_estado() returns json
language sql stable security definer set search_path to 'public' as $function$
  select json_build_object('username', username, 'falta', nacimiento is null, 'menor', menor, 'vistos', vistos) from profiles where user_id = auth.uid();
$function$;
create or replace function public.marcar_visto(k text) returns void
language sql security definer set search_path to 'public' as $function$
  update profiles set vistos = array_append(vistos, left(k, 20))
   where user_id = auth.uid() and not (left(k, 20) = any(vistos)) and coalesce(array_length(vistos, 1), 0) < 50;
$function$;
revoke execute on function public.marcar_visto(text) from public, anon;
grant execute on function public.marcar_visto(text) to authenticated;
