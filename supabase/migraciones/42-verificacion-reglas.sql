-- Verificación de reglas 24/12
-- 1) Sobres regalados (insignia o código) solo se cobran AL ABRIRLOS (regalo_preparar/regalo_confirmar, Luis 24/12):
--    insignias_recoger y canjear_codigo ya no los mandan a «extra».
create or replace function public.insignias_recoger(clave text, niv integer) returns json
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); d record; p profiles;
begin
  select * into d from insignias_def() x where x.k = clave and x.nivel = niv;
  if d.premio = 'sobres' then raise exception 'abrir_regalo'; end if;
  update insignias set cobrada = now() where user_id = uid and k = clave and nivel = niv and cobrada is null;
  if not found then raise exception 'no_disponible'; end if;
  update profiles set
    ambar = ambar + case when d.premio = 'ambar' then d.n else 0 end,
    saldo_m = saldo_m + case when d.premio = 'm' then d.n else 0 end
   where user_id = uid returning * into p;
  return json_build_object('premio', d.premio, 'n', d.n, 'ambar', p.ambar, 'saldo_m', p.saldo_m, 'extra', p.extra);
end $$;

create or replace function public.canjear_codigo(c text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare k codigos; v text := upper(regexp_replace(coalesce(c, ''), '[^A-Za-z0-9]', '', 'g')); r json; cid text; rep boolean := false; val int := 0;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  r := codigo_ver(v);
  if r ->> 'estado' <> 'ok' then raise exception 'codigo_%', r ->> 'estado'; end if;
  select * into k from codigos where code = v for update;
  if k.tipo = 'sobre' then raise exception 'abrir_regalo'; end if;
  if k.tipo = 'ambar' then
    update profiles set ambar = ambar + k.n where user_id = auth.uid();
  elsif k.tipo = 'm' then
    update profiles set saldo_m = saldo_m + k.n where user_id = auth.uid();
  else
    cid := coalesce(k.carta_id, (select id from cards x where x.active
             and not exists (select 1 from collection o where o.user_id = auth.uid() and o.card_id = x.id) order by random() limit 1),
             (select id from cards where active order by random() limit 1));
    rep := exists (select 1 from collection where user_id = auth.uid() and card_id = cid);
    if rep then
      val := valor_m((select rarity from cards where id = cid));
      update profiles set saldo_m = saldo_m + val where user_id = auth.uid();
    end if;
    perform mercado_dar(auth.uid(), cid);
  end if;
  insert into codigos_usados (code, user_id, premio) values (v, auth.uid(), coalesce(cid, k.tipo || ':' || k.n));
  return json_build_object('tipo', k.tipo, 'n', k.n, 'quien', k.quien, 'carta', case when cid is not null then mercado_carta_json(cid) end,
                           'repetida', rep, 'valor', val);
end $$;

-- 2) El primer sobre sin cuenta se puede reclamar hasta 14 días (cuentas con correo por confirmar):
--    la limpieza nocturna borra solo los de más de 15 días (antes 2, chocaba con esa regla).
create or replace function public.limpiar_pre_sobres() returns int language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  with x as (delete from pre_sobres where dueno is null and reclamado_por is null and creado < now() - interval '15 days' returning 1)
  select count(*) into n from x;
  return n;
end $$;
revoke execute on function public.limpiar_pre_sobres() from public, anon, authenticated;

-- 3) Valor M de la Full art = 28 (hoja de reglas: 2 × 14 días); antes caía en 1.
create or replace function public.valor_m(r text) returns integer language sql immutable set search_path to 'public' as $$
  select case r when 'C' then 1 when 'R' then 2 when 'UR' then 3 when 'M' then 4 when 'L' then 6 when 'UL' then 14 when 'FA' then 28 else 1 end
$$;
