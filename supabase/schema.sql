-- Mexiclopedia · esquema Supabase (fase 1 de prueba: cuentas, sobres, álbum, bienvenida)
-- Toda la lógica de azar y saldos vive aquí (funciones SECURITY DEFINER): el navegador no puede hacer trampa.

create table public.cards (
  id        text primary key,            -- p. ej. 'v4692'
  num       text not null,               -- número de álbum
  name      text not null,
  rarity    text not null check (rarity in ('C','R','UR','M','L','UL')),
  universe  text not null,
  theme     text not null,
  img       text not null,               -- ruta de la imagen renderizada (cartas/v4692.webp)
  hook      text default '',             -- gancho
  story     text default '',             -- Descúbrelo
  fact      text default '',             -- dato
  active    boolean not null default true
);

create table public.profiles (
  user_id        uuid primary key references auth.users on delete cascade,
  username       text unique,
  ambar          int  not null default 0 check (ambar >= 0),
  amatista       int  not null default 0 check (amatista >= 0),
  reserve        int  not null default 6 check (reserve between 0 and 6),  -- sobres gratis guardados
  reserve_since  timestamptz not null default now(),                      -- inicio del reloj de recarga
  welcome_done   boolean not null default false,
  created_at     timestamptz not null default now()
);

create table public.collection (
  user_id  uuid references auth.users on delete cascade,
  card_id  text references public.cards,
  qty      int not null default 1,
  first_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index on public.collection(card_id);

create table public.openings (
  id        bigserial primary key,
  user_id   uuid references auth.users on delete cascade,
  kind      text not null,                -- 'free' | 'welcome'
  cards     text[] not null,
  opened_at timestamptz not null default now()
);
create index on public.openings(user_id);

alter table public.cards      enable row level security;
alter table public.profiles   enable row level security;
alter table public.collection enable row level security;
alter table public.openings   enable row level security;

create policy "cartas visibles" on public.cards      for select using (active);
create policy "mi perfil"       on public.profiles   for select using ((select auth.uid()) = user_id);
create policy "mi colección"    on public.collection for select using ((select auth.uid()) = user_id);
create policy "mis aperturas"   on public.openings   for select using ((select auth.uid()) = user_id);
-- Sin políticas de insert/update: solo las funciones de abajo escriben.

-- Perfil automático al crear la cuenta
create function public.on_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.on_new_user();

-- Recarga de la reserva: 1 sobre cada 2 h, máx. 6; con la reserva llena el reloj se detiene
create function public.refill(p public.profiles) returns public.profiles
language plpgsql set search_path = public as $$
declare gained int;
begin
  if p.reserve >= 6 then
    p.reserve_since := now();
  else
    gained := floor(extract(epoch from now() - p.reserve_since) / 7200);
    if gained > 0 then
      p.reserve := least(6, p.reserve + gained);
      p.reserve_since := case when p.reserve >= 6 then now()
                              else p.reserve_since + make_interval(hours => 2 * gained) end;
    end if;
  end if;
  return p;
end $$;

create function public.random_card(r text) returns text
language sql volatile set search_path = public as $$
  select id from cards where active and rarity = r order by random() limit 1
$$;

-- Un sobre: 3 Común, 1 Rara, 1 especial (UR 55 %, Mística 33 %, Legendaria 10 %, UL 2 %)
create function public.draw_pack(forced text default null) returns text[]
language plpgsql volatile set search_path = public as $$
declare x float := random(); special text;
begin
  special := coalesce(forced, case when x < 0.55 then 'UR' when x < 0.88 then 'M'
                                   when x < 0.98 then 'L' else 'UL' end);
  return array(select id from (select id from cards where active and rarity = 'C'
                                order by random() limit 3) c)
         || array[random_card('R'), random_card(special)];
end $$;

create function public.add_cards(uid uuid, ids text[]) returns void
language sql set search_path = public as $$
  insert into collection(user_id, card_id, qty)
  select uid, c, count(*) from unnest(ids) c group by c
  on conflict (user_id, card_id) do update set qty = collection.qty + excluded.qty
$$;

-- Estado del jugador (aplica la recarga)
create function public.my_state() returns json
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  update profiles set reserve = p.reserve, reserve_since = p.reserve_since where user_id = p.user_id;
  return json_build_object('ambar', p.ambar, 'amatista', p.amatista, 'reserve', p.reserve,
    'next_at', case when p.reserve < 6 then p.reserve_since + interval '2 hours' end,
    'welcome_done', p.welcome_done, 'username', p.username);
end $$;

-- Abrir un sobre gratis de la reserva
create function public.open_free_pack() returns text[]
language plpgsql security definer set search_path = public as $$
declare p profiles; got text[];
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  p := refill(p);
  if p.reserve < 1 then raise exception 'sin_sobres'; end if;
  if p.reserve = 6 then p.reserve_since := now(); end if;  -- el reloj arranca al abrir
  got := draw_pack();
  update profiles set reserve = p.reserve - 1, reserve_since = p.reserve_since where user_id = p.user_id;
  perform add_cards(p.user_id, got);
  insert into openings(user_id, kind, cards) values (p.user_id, 'free', got);
  return got;
end $$;

-- Bienvenida: 10 sobres de una vez, garantiza 1 UL + 2 Legendarias
create function public.open_welcome() returns text[]
language plpgsql security definer set search_path = public as $$
declare p profiles; got text[] := '{}'; i int;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if p.welcome_done then raise exception 'ya_abierta'; end if;
  for i in 1..10 loop
    got := got || draw_pack(case i when 1 then 'UL' when 2 then 'L' when 3 then 'L' end);
  end loop;
  update profiles set welcome_done = true where user_id = p.user_id;
  perform add_cards(p.user_id, got);
  insert into openings(user_id, kind, cards) values (p.user_id, 'welcome', got);
  return got;
end $$;

revoke execute on function public.refill, public.random_card, public.draw_pack, public.add_cards from public, anon, authenticated;
revoke execute on function public.my_state, public.open_free_pack, public.open_welcome, public.on_new_user from public, anon;
grant execute on function public.my_state, public.open_free_pack, public.open_welcome to authenticated;
