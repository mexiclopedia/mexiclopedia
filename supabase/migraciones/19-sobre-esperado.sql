-- Con dos pestañas abiertas, la pestaña vieja animaba un sobre que la otra ya había abierto y el servidor guardaba otro (Luis 22/12).
-- confirmar_sobre(esperado) solo guarda si el sobre pendiente es exactamente el que la pantalla mostró; si no, no cobra nada y avisa.
create or replace function public.confirmar_sobre(esperado text[]) returns json
language plpgsql security definer set search_path = public as $$
declare pend text[];
begin
  select pendiente into pend from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if esperado is not null and pend is distinct from esperado then raise exception 'sobre_cambio'; end if;
  return public.confirmar_sobre();
end $$;
revoke all on function public.confirmar_sobre(text[]) from public, anon;
grant execute on function public.confirmar_sobre(text[]) to authenticated;
