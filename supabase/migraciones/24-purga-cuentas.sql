-- APLICADA 22/12/2026 con el OK de Luis (tarjeta).
-- Borrado definitivo: 30 días después de pedir «Borrar mi cuenta» (borrar_cuenta, migr. 14) se borra la cuenta
-- de Auth; todas las tablas del juego tienen on delete cascade. Corre cada día a las 3:00 (hora de México = 09:00 UTC).
create extension if not exists pg_cron;
create or replace function public.purgar_cuentas() returns int
language plpgsql security definer set search_path = public, auth as $$
declare n int;
begin
  with x as (delete from auth.users u using public.profiles p
              where p.user_id = u.id and p.borrar_pedido is not null and p.borrar_pedido < now() - interval '30 days'
              returning u.id)
  select count(*) into n from x;
  return n;
end $$;
revoke all on function public.purgar_cuentas() from public, anon, authenticated;
select cron.schedule('purgar-cuentas', '0 9 * * *', 'select public.purgar_cuentas()');
