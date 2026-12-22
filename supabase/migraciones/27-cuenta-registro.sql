-- 27 · Registro (diseño C, Luis 20/12): fecha de nacimiento obligatoria, menores de 13 sin cuenta, 13-17 marcados como menores.
alter table public.profiles add column if not exists nacimiento date;
alter table public.profiles add column if not exists menor boolean not null default false;

-- ¿Está libre este @? (la pantalla de registro lo pregunta antes de tener cuenta)
create or replace function public.usuario_libre(u text) returns boolean
 language sql stable security definer set search_path to 'public' as $$
  select lower(trim(both from regexp_replace(coalesce(u, ''), '^@', ''))) ~ '^[a-z0-9_.]{3,20}$'
     and not exists (select 1 from profiles where username = lower(trim(both from regexp_replace(coalesce(u, ''), '^@', ''))) and user_id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid))
     and lower(trim(both from regexp_replace(coalesce(u, ''), '^@', ''))) not in ('mexiclopedia','admin','soporte','ayuda','oficial');
$$;
grant execute on function public.usuario_libre(text) to anon, authenticated;

-- Estado de la cuenta: ¿falta el paso de fecha de nacimiento?
create or replace function public.cuenta_estado() returns json
 language sql stable security definer set search_path to 'public' as $$
  select json_build_object('username', username, 'falta', nacimiento is null, 'menor', menor) from profiles where user_id = auth.uid();
$$;
grant execute on function public.cuenta_estado() to authenticated;

-- Completar la cuenta: @ + fecha de nacimiento (edad con la fecha de México). Menor de 13 → se borra la cuenta recién creada, sin guardar nada.
create or replace function public.completar_cuenta(u text, nac date) returns json
 language plpgsql security definer set search_path to 'public', 'auth' as $function$
declare uid uuid := auth.uid(); v text := lower(trim(both from regexp_replace(coalesce(u, ''), '^@', ''))); e int;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  if nac is null or nac > hoy_mx() or nac < date '1900-01-01' then raise exception 'fecha_invalida'; end if;
  e := extract(year from age(hoy_mx(), nac))::int;
  if e < 13 then
    if (select nacimiento from public.profiles where user_id = uid) is null then delete from auth.users where id = uid; end if;
    return json_build_object('menor_13', true);
  end if;
  if v !~ '^[a-z0-9_.]{3,20}$' then raise exception 'usuario_invalido'; end if;
  if v in ('mexiclopedia','admin','soporte','ayuda','oficial') or exists (select 1 from public.profiles where username = v and user_id <> uid) then raise exception 'usuario_ocupado'; end if;
  update public.profiles set username = v, nacimiento = nac, menor = e < 18 where user_id = uid;
  return json_build_object('username', v, 'menor', e < 18);
exception when unique_violation then raise exception 'usuario_ocupado';
end $function$;
revoke execute on function public.completar_cuenta(text, date) from public, anon;
grant execute on function public.completar_cuenta(text, date) to authenticated;
