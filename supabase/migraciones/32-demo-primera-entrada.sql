-- 32 · Demo de primera entrada (Luis 22-23/12). Solo cuentas nuevas. El servidor elige el sobre de la demo
-- (4 cartas fijas de un paquete + 1 UL al azar + la repetida) y cobra el cierre UNA sola vez por cuenta.
--   con demo: cartas del sobre (la repetida suma su M), 40 ámbar, Reto del día hecho, 20 % de la carta del Mercado como avance, 3 sobres
--   sin demo: 3 sobres (lo que ya trae una cuenta nueva), nada más
alter table public.profiles add column if not exists demo text;          -- null = aún no; 'hecha' | 'sin' | 'vieja'
alter table public.profiles add column if not exists demo_pack text[];
update public.profiles set demo = 'vieja' where demo is null and created_at < now() - interval '1 minute';

create table if not exists public.demo_paquetes (n int primary key, cartas text[] not null); -- 6 posiciones; la 5.ª (null) es la UL al azar
alter table public.demo_paquetes enable row level security;
insert into public.demo_paquetes (n, cartas) values
  (0, array['v1857','v1888','v1817','v1842',null,'v1857']),
  (1, array['v5020','v1859','v1811','v1842',null,'v5020']),
  (2, array['v5570','v1860','v1970','v1845',null,'v5570'])
on conflict (n) do update set cartas = excluded.cartas;

create or replace function public.cuenta_estado() returns json
language sql stable security definer set search_path to 'public' as $function$
  select json_build_object('username', username, 'falta', nacimiento is null, 'menor', menor, 'vistos', vistos, 'demo', demo) from profiles where user_id = auth.uid();
$function$;

create or replace function public.demo_sobre() returns json
language plpgsql security definer set search_path to 'public' as $function$
declare p profiles; t text[]; esp text;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_sesion'; end if;
  if p.demo is not null then raise exception 'demo_cerrada'; end if;
  if p.demo_pack is null then
    select cartas into t from demo_paquetes order by random() limit 1;
    select id into esp from cards where active and rarity = 'UL' order by random() limit 1;
    t[5] := esp;
    update profiles set demo_pack = t where user_id = p.user_id;
    p.demo_pack := t;
  end if;
  return json_build_object('cartas', p.demo_pack);
end $function$;

create or replace function public.demo_cerrar(hecha boolean) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare p profiles; c text; m int := 0; r mercado_dia; d date := hoy_mx(); av int := 0;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_sesion'; end if;
  if p.demo is not null then return json_build_object('ok', false, 'ya', p.demo); end if;
  if not hecha or p.demo_pack is null then
    update profiles set demo = 'sin' where user_id = p.user_id;
    return json_build_object('ok', true, 'demo', 'sin');
  end if;
  foreach c in array p.demo_pack loop
    if exists (select 1 from collection where user_id = p.user_id and card_id = c) then
      update collection set qty = qty + 1 where user_id = p.user_id and card_id = c;
      m := m + valor_m((select rarity from cards where id = c));
    else
      insert into collection (user_id, card_id) values (p.user_id, c);
    end if;
  end loop;
  insert into openings (user_id, kind, cards) values (p.user_id, 'demo', p.demo_pack);
  -- Reto del día hecho (en la demo se le da todo el ámbar: 40)
  insert into retos (user_id, dia, preguntas, estado, ambar, idx) values (p.user_id, d, '{}', 'terminado', 40, 0)
    on conflict do nothing;
  -- Mercado: el 20 % de la carta del día (precio real); si se cierra hoy, el avance pasa a mañana como cualquier avance
  begin
    r := mercado_carta((mk_now() at time zone 'America/Mexico_City')::date);
    if not exists (select 1 from collection where user_id = p.user_id and card_id = r.card_id) then
      av := greatest(2, ceil(r.apertura * 0.2 - 1e-9));
    end if;
  exception when others then av := 0;
  end;
  update profiles set demo = 'hecha', ambar = ambar + 40, saldo_m = saldo_m + case when av > 0 then 0 else m end, -- en la demo la M de la repetida se usó en el Mercado
         avance_m = avance_m + av, avance_pct = case when av > 0 then least(99, avance_pct + 20) else avance_pct end, -- la demo muestra justo el 20 %
         avance_dia = case when av > 0 then (mk_now() at time zone 'America/Mexico_City')::date else avance_dia end,
         racha = 1, racha_dia = d
   where user_id = p.user_id;
  return json_build_object('ok', true, 'demo', 'hecha', 'm', m, 'avance', av);
end $function$;

revoke execute on function public.demo_sobre(), public.demo_cerrar(boolean) from public, anon;
grant execute on function public.demo_sobre(), public.demo_cerrar(boolean) to authenticated;
