-- 29 · Reserva (Luis 22/12: «No pongas límites, son cada 2h»): 1 sobre gratis cada 2 h, SIN tope diario; la reserva guarda hasta 6.
create or replace function public.refill(p profiles) returns profiles language plpgsql set search_path to 'public' as $function$
declare ganados int;
begin
  if p.carga_dia is distinct from hoy_mx() then p.carga_dia := hoy_mx(); p.carga_hoy := 0; end if;
  if p.reserve >= 6 then p.reserve_since := null; return p; end if;
  if p.reserve_since is null then return p; end if;
  if p.reserve_since > now() then p.reserve_since := now(); end if;  -- relojes que el tope diario había empujado al día siguiente
  ganados := least(floor(extract(epoch from now() - p.reserve_since) / 7200)::int, 6 - p.reserve);
  if ganados > 0 then
    p.reserve := p.reserve + ganados;
    p.carga_hoy := p.carga_hoy + ganados;
    p.reserve_since := p.reserve_since + make_interval(hours => 2 * ganados);
  end if;
  if p.reserve >= 6 then p.reserve_since := null; end if;
  return p;
end $function$;

create or replace function public.my_state() returns json language plpgsql security definer set search_path to 'public' as $function$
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
    'next_at', case when p.reserve < 6 and p.reserve_since is not null then p.reserve_since + interval '2 hours' end,
    'server_now', now(), 'username', p.username,
    'mision', mi, 'mision_ok', case when mi is not null then mision_ok(p, mi) else false end,
    'cal_k', p.cal_k, 'cal_ok', calendario_ok(p), 'uni_libre', p.uni_libre,
    'uni_hoy', coalesce(p.uni_dia = hoy_mx(), false),
    'vitrina', p.vitrina, 'creado', p.created_at, 'ajustes', p.ajustes);
end $function$;

-- relojes empujados al día siguiente por el tope: corren desde el último sobre que abrieron
update public.profiles p set reserve_since = coalesce((select max(opened_at) from openings o where o.user_id = p.user_id and o.kind = 'reserva'), now())
 where reserve_since > now();
