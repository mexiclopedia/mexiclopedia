-- Misión 7 (abre un sobre de universo): al llegar a ella se regala un sobre de universo a elegir (Luis 22/12),
-- con el mismo crédito que el día 5 del calendario (uni_libre). Así ninguna cuenta se atora juntando 40 ámbar.
create or replace function public.reclamar_mision() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; i int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  i := p.ms_c + 1;
  if i > 10 then raise exception 'sin_misiones'; end if;
  if not mision_ok(p, i) then raise exception 'mision_pendiente'; end if;
  update profiles set ms_c = i, extra = extra + 1,
         forzar   = case i when 1 then 'M' when 7 then 'L' when 10 then 'UL' else forzar end,
         pendiente = case when i in (1, 7, 10) then null else pendiente end,
         saldo_m  = saldo_m + case when i = 3 then 12 else 0 end,
         uni_libre = uni_libre + case when i = 6 then 1 else 0 end
   where user_id = p.user_id;
  return json_build_object('mision', i);
end $$;
-- Cuentas que ya están en la misión 7 y aún no la cumplen.
update public.profiles p set uni_libre = uni_libre + 1
 where ms_c = 6 and uni_libre = 0 and not exists (select 1 from public.openings o where o.user_id = p.user_id and o.kind like 'uni%');
