-- Misiones 7 y 8 de Amigos para las cuentas nuevas (hoja: «cuando llegue Amigos vuelven»; Luis 22/12, tarjeta)
-- 7 = confía en un amigo (premio: 1 sobre con una Legendaria segura) · 8 = envía tu enlace de invitación (1 sobre).
-- Las cuentas que ya existían siguen con 7 = sobre de universo (con su sobre de regalo) y 8 = comparte tu resultado del Reto.
alter table public.profiles add column if not exists ms_amigos boolean not null default false;
alter table public.profiles alter column ms_amigos set default true;
alter table public.profiles add column if not exists envio_enlace boolean not null default false;

create or replace function public.mision_ok(p public.profiles, i int) returns boolean
language plpgsql stable set search_path = public as $$
declare abiertos int; casillas int;
begin
  select count(*) into abiertos from openings where user_id = p.user_id;
  if i = 1 then return abiertos >= 1; end if;
  if i = 2 then return abiertos >= 3; end if;
  if i = 3 then return abiertos >= 5; end if;
  if i = 4 then return p.descubrio; end if;
  if i = 5 then return exists (select 1 from retos where user_id = p.user_id and estado = 'terminado'); end if;
  if i = 6 then return p.ambar_gastado > 0; end if;
  if i = 7 and p.ms_amigos then return exists (select 1 from confianzas where de = p.user_id); end if;
  if i = 7 then return exists (select 1 from openings where user_id = p.user_id and kind like 'uni%'); end if;
  if i = 8 and p.ms_amigos then return p.envio_enlace; end if;
  if i = 8 then return p.compartio; end if;
  if i = 9 then return exists (select 1 from mercado_ordenes where user_id = p.user_id); end if;
  if i = 10 then
    select count(*) into casillas from collection c join cards k on k.id = c.card_id where c.user_id = p.user_id and k.active;
    return casillas >= 50;
  end if;
  return false;
end $$;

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
         uni_libre = uni_libre + case when i = 6 and not p.ms_amigos then 1 else 0 end  -- regalo de la misión 7 «sobre de universo»
   where user_id = p.user_id;
  return json_build_object('mision', i);
end $$;

-- compartir tu enlace (invitación o confianza por enlace) cumple la misión 8 de las cuentas nuevas
create or replace function public.marcar_enlace() returns void
language sql security definer set search_path = public as $$ update profiles set envio_enlace = true where user_id = auth.uid() $$;
revoke all on function public.marcar_enlace() from public, anon;
grant execute on function public.marcar_enlace() to authenticated;
revoke all on function public.mision_ok(public.profiles, int) from public, anon, authenticated;

create or replace function public.amigos_estado() returns json
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; i int;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  select * into p from profiles where user_id = uid;
  i := inv_cuenta(uid);
  return json_build_object(
    'inv', p.inv, 'i', i, 'cobrado', p.inv_cobrado, 'ms_amigos', p.ms_amigos,
    'amigos', coalesce((select json_agg(json_build_object('id', a.amigo, 'u', q.username, 'origen', a.origen, 'visto', a.visto,
                 'abrio', exists (select 1 from openings o where o.user_id = a.amigo), 'cartas', q.n_cartas,
                 'confiado', exists (select 1 from confianzas c where c.de = uid and c.para = a.amigo and c.dia_envio = hoy_mx()))
                 order by a.creado)
               from amistades a join profiles q on q.user_id = a.amigo
              where a.user_id = uid and q.username is not null), '[]'),
    'solicitudes', coalesce((select json_agg(json_build_object('id', s.de, 'u', q.username) order by s.creado)
               from solicitudes s join profiles q on q.user_id = s.de
              where s.para = uid and s.estado = 'pendiente' and q.username is not null), '[]'),
    'enviadas_hoy', (select count(*) from confianzas where de = uid and dia_envio = hoy_mx()),
    'recibidas', coalesce((select json_agg(json_build_object('id', c.id, 'u', q.username, 'universo', c.universo, 'estado', c.estado,
                 'vence', c.creado + interval '48 hours') order by c.creado)
               from confianzas c join profiles q on q.user_id = c.de
              where c.para = uid and c.estado in ('enviada', 'jugando') and not conf_vencida(c)), '[]'),
    'ganadas', coalesce((select json_agg(json_build_object('id', c.id, 'u', coalesce(q.username, 'tu amigo'), 'universo', c.universo,
                 'aciertos', c.aciertos, 'ambar', c.amb_de, 'cobrado', c.cobrado) order by c.dia_resp, c.id)
               from confianzas c left join profiles q on q.user_id = c.para
              where c.de = uid and c.estado = 'hecha' and c.aciertos >= 3 and (not c.cobrado or c.dia_resp >= hoy_mx() - 1)), '[]')
  );
end $$;

