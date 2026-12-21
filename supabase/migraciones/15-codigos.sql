-- Canjear código (hoja: los códigos dan carta, sobre o ámbar). 8 caracteres A-Z 0-9 (se muestran como XXXX-XXXX).
-- unico = un solo uso en total (regalo para una persona); si no, cada cuenta lo usa una vez (hasta max_usos en total).
create table if not exists public.codigos (
  code     text primary key check (code ~ '^[A-Z0-9]{8}$'),
  quien    text not null,                         -- «Te lo regala …»
  tipo     text not null check (tipo in ('carta', 'sobre', 'ambar')),
  carta_id text references public.cards,           -- tipo carta (null = una carta al azar que no tienes)
  n        int  not null default 1,               -- ámbar o número de sobres
  unico    boolean not null default false,
  max_usos int,
  vence    date,                                  -- último día válido (hora de México)
  activo   boolean not null default true,
  creado   timestamptz not null default now()
);
create table if not exists public.codigos_usados (
  code    text not null references public.codigos,
  user_id uuid not null references auth.users on delete cascade,
  at      timestamptz not null default now(),
  premio  text,
  primary key (code, user_id)
);
alter table public.codigos        enable row level security;
alter table public.codigos_usados enable row level security;

create or replace function public.codigo_info(k public.codigos) returns json
language sql stable set search_path = public as $$
  select json_build_object('quien', k.quien, 'tipo', k.tipo, 'n', k.n,
    'label', case k.tipo when 'carta' then '1 carta' when 'sobre' then k.n || case when k.n = 1 then ' sobre' else ' sobres' end else k.n || ' ámbar' end,
    'sub', case k.tipo when 'carta' then coalesce((select rarity_nombre from (select case rarity when 'C' then 'Común' when 'R' then 'Rara' when 'UR' then 'Ultra Rara' when 'M' then 'Mística' when 'L' then 'Legendaria' else 'Ultra Legendaria' end rarity_nombre from cards where id = k.carta_id) z), 'sorpresa')
                       when 'sobre' then 'sorpresa' else 'al instante' end)
$$;

-- Revisa un código sin usarlo (para la ficha «¡Código válido!»).
create or replace function public.codigo_ver(c text) returns json
language plpgsql stable security definer set search_path = public as $$
declare k codigos; v text := upper(regexp_replace(coalesce(c, ''), '[^A-Za-z0-9]', '', 'g')); u codigos_usados;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  select * into k from codigos where code = v and activo;
  if not found then return json_build_object('estado', 'no'); end if;
  if k.vence is not null and hoy_mx() > k.vence then
    return json_build_object('estado', 'vencido', 'vence', to_char(k.vence, 'FMDD') || ' de ' ||
      (array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[extract(month from k.vence)::int] || ' de ' || extract(year from k.vence));
  end if;
  select * into u from codigos_usados where code = v and user_id = auth.uid();
  if found then return json_build_object('estado', 'usado', 'el', to_char(u.at at time zone 'America/Mexico_City', 'FMDD/MM'), 'unico', k.unico); end if;
  if k.unico and exists (select 1 from codigos_usados where code = v) then return json_build_object('estado', 'agotado', 'unico', true); end if;
  if k.max_usos is not null and (select count(*) from codigos_usados where code = v) >= k.max_usos then return json_build_object('estado', 'agotado', 'unico', true); end if;
  return json_build_object('estado', 'ok', 'info', codigo_info(k));
end $$;

-- Usa el código: da el premio. Carta repetida = su valor en saldo M (fuera del tope diario).
create or replace function public.canjear_codigo(c text) returns json
language plpgsql security definer set search_path = public as $$
declare k codigos; v text := upper(regexp_replace(coalesce(c, ''), '[^A-Za-z0-9]', '', 'g')); r json; cid text; rep boolean := false; val int := 0;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  r := codigo_ver(v);
  if r ->> 'estado' <> 'ok' then raise exception 'codigo_%', r ->> 'estado'; end if;
  select * into k from codigos where code = v for update;
  if k.tipo = 'ambar' then
    update profiles set ambar = ambar + k.n where user_id = auth.uid();
  elsif k.tipo = 'sobre' then
    update profiles set extra = extra + k.n where user_id = auth.uid();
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

-- Historial «Ya canjeaste».
create or replace function public.mis_codigos() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('code', u.code, 'el', to_char(u.at at time zone 'America/Mexico_City', 'FMDD/MM'), 'info', codigo_info(k)) order by u.at), '[]')
  from codigos_usados u join codigos k on k.code = u.code where u.user_id = auth.uid()
$$;

revoke all on function public.codigo_info(public.codigos) from public, anon, authenticated;
revoke all on function public.codigo_ver(text), public.canjear_codigo(text), public.mis_codigos() from public, anon;
grant execute on function public.codigo_ver(text), public.canjear_codigo(text), public.mis_codigos() to authenticated;

-- Código de prueba (privado, 20 usos, vence 31/01/2027).
insert into public.codigos (code, quien, tipo, n, max_usos, vence) values ('PRUEBA20', 'Mexiclopedia', 'ambar', 20, 20, '2027-01-31') on conflict do nothing;
