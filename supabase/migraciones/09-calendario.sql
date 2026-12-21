-- Calendario de bienvenida (hoja de trabajo / demo): al terminar las 10 misiones, 7 regalos, uno por día (hora de México).
-- Día 1: 12 M · 2: 1 sobre sorpresa · 3: 20 ámbar · 4: 1 sobre con al menos una Legendaria · 5: 1 sobre de universo a elegir
-- (queda como crédito «uni_libre» para la Tienda) · 6: 12 M · 7: pack de 10 sobres con al menos una Ultra Legendaria.
alter table public.profiles add column if not exists cal_k     int  not null default 0;   -- regalos reclamados (0-7)
alter table public.profiles add column if not exists cal_dia   date;                      -- último día reclamado
alter table public.profiles add column if not exists uni_libre int  not null default 0;   -- sobres de universo a elegir (gratis)

create or replace function public.calendario_ok(p public.profiles) returns boolean
language sql stable as $$
  select p.ms_c >= 10 and p.cal_k < 7 and (p.cal_dia is null or p.cal_dia < public.hoy_mx());
$$;

create or replace function public.reclamar_calendario() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; k int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if not calendario_ok(p) then raise exception 'calendario_pendiente'; end if;
  k := p.cal_k + 1;
  update profiles set cal_k = k, cal_dia = hoy_mx(),
         saldo_m   = saldo_m + case when k in (1, 6) then 12 else 0 end,
         extra     = extra + case k when 2 then 1 when 4 then 1 when 7 then 10 else 0 end,
         ambar     = ambar + case when k = 3 then 20 else 0 end,
         uni_libre = uni_libre + case when k = 5 then 1 else 0 end,
         forzar    = case k when 4 then 'L' when 7 then 'UL' else forzar end,
         pendiente = case when k in (4, 7) then null else pendiente end
   where user_id = p.user_id;
  return json_build_object('dia', k);
end $$;
revoke all on function public.reclamar_calendario() from public, anon;
grant execute on function public.reclamar_calendario() to authenticated;

create or replace function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; mi int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since, carga_dia = p.carga_dia, carga_hoy = p.carga_hoy
   where user_id = p.user_id;
  mi := case when p.ms_c < 10 then p.ms_c + 1 end;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'saldo_m', p.saldo_m,
    'reserve', p.reserve, 'extra', p.extra, 'segura', p.forzar, 'carga_hoy', p.carga_hoy,
    'next_at', case when p.reserve < 6 and p.reserve_since is not null then p.reserve_since + interval '3 hours' end,
    'server_now', now(), 'username', p.username,
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end,
    'cal_k', p.cal_k, 'cal_ok', calendario_ok(p), 'uni_libre', p.uni_libre);
end $$;
