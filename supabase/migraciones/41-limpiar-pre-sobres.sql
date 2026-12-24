-- Primeros sobres sin cuenta nunca reclamados: se borran a los 2 días (Luis 24/12), cada noche 09:17 UTC
create or replace function public.limpiar_pre_sobres() returns int language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  with x as (delete from pre_sobres where dueno is null and reclamado_por is null and creado < now() - interval '2 days' returning 1)
  select count(*) into n from x;
  return n;
end $$;
revoke execute on function public.limpiar_pre_sobres() from public, anon, authenticated;
select cron.schedule('limpiar-pre-sobres', '17 9 * * *', 'select public.limpiar_pre_sobres()');
