-- Premio de insignia con varios sobres (Luis 24/12): se abren TODOS juntos, como el pack de 10 adaptado a N.
-- Los sobres del premio están en profiles.extra. preparar_n(n) arma n sobres de 6 cartas (mismas reglas que
-- preparar_sobre) y los guarda en pend_n; confirmar_n(esperado) los guarda: una fila de openings por sobre.
alter table profiles add column if not exists pend_n text[];

create or replace function public.preparar_n(n int) returns json
 language plpgsql security definer set search_path to 'public' as $$
declare p profiles; pack text[]; todas text[]; nf text := ''; vistos text[] := '{}'; i int; k int;
begin
  if n is null or n < 2 or n > 10 then raise exception 'n_invalido'; end if;
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if coalesce(p.extra, 0) < n then return json_build_object('fuente', null); end if;
  todas := p.pend_n;
  if todas is null or coalesce(array_length(todas, 1), 0) <> n * 6 then
    todas := '{}';
    for k in 1..n loop
      pack := armar_sobre(p);
      pack := pack || carta_saldo(p.user_id, pack);
      todas := todas || pack;
      p.forzar := null;
    end loop;
    update profiles set pend_n = todas where user_id = p.user_id;
  end if;
  for i in 1..n * 6 loop
    nf := nf || case when not exists (select 1 from collection where user_id = p.user_id and card_id = todas[i]) and not (todas[i] = any(vistos)) then '1' else '0' end;
    vistos := vistos || todas[i];
  end loop;
  return json_build_object('cartas', todas, 'nf', nf, 'mc', 999, 'fuente', 'regalo', 'n', n);
end $$;

create or replace function public.confirmar_n(esperado text[]) returns json
 language plpgsql security definer set search_path to 'public' as $$
declare p profiles; todas text[]; n int; i int; k int; cid text; rar text; es_nueva boolean; ul_nueva boolean;
  vistos text[] := '{}'; v int; ganado int := 0; uls int; salida json[] := '{}';
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  todas := p.pend_n;
  if todas is null then raise exception 'sin_sobres'; end if;
  if esperado is not null and todas is distinct from esperado then raise exception 'sobre_cambio'; end if;
  n := array_length(todas, 1) / 6;
  if coalesce(p.extra, 0) < n then raise exception 'sin_sobres'; end if;
  if p.m_day is distinct from hoy_mx() then p.m_day := hoy_mx(); p.m_today := 0; end if;
  uls := p.ul_sin;
  for k in 0..n - 1 loop
    ul_nueva := false;
    for i in 1..6 loop
      cid := todas[k * 6 + i];
      select rarity into rar from cards where id = cid;
      es_nueva := not exists (select 1 from collection where user_id = p.user_id and card_id = cid) and not (cid = any(vistos));
      if es_nueva and rar = 'UL' then ul_nueva := true; end if;
      v := 0;
      if not es_nueva then v := valor_m(rar); p.m_today := p.m_today + v; ganado := ganado + v; end if;
      vistos := vistos || cid;
      salida := salida || json_build_object('id', cid, 'nueva', es_nueva, 'm', v, 'tope', false, 'saldo', i = 6);
    end loop;
    uls := ul_sin_nuevo(p.user_id, uls, ul_nueva);
    insert into openings(user_id, kind, cards) values (p.user_id, 'regalo', todas[k * 6 + 1 : k * 6 + 6]);
  end loop;
  update profiles set extra = extra - n, pend_n = null, forzar = null, ul_sin = uls,
         saldo_m = saldo_m + ganado, m_day = p.m_day, m_today = p.m_today
   where user_id = p.user_id;
  perform add_cards(p.user_id, todas);
  return json_build_object('cartas', array_to_json(salida), 'm', ganado, 'fuente', 'regalo', 'n', n);
end $$;

revoke execute on function public.preparar_n(int) from anon;
revoke execute on function public.confirmar_n(text[]) from anon;

-- m38 (24/12): códigos de M (tipo 'm' en codigos_tipo_check, codigo_info y canjear_codigo) + códigos de prueba PRUEBAM1/M2/S1/S3/10
