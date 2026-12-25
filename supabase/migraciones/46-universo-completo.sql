-- 46 · 25/12: un sobre de universo solo se arma si el universo tiene cartas de cada rareza que el sobre puede pedir
-- (3 Comunes distintas, y al menos 1 Rara, UR, Mística, Legendaria y UL). Mitos y leyendas (1 Común, 0 UL) armaba
-- sobres con cartas vacías. Se puede revertir quitando la línea de universo_completo en preparar_sobre_uni.
create or replace function public.universo_completo(univ text) returns boolean
language sql stable set search_path = public as $$
  select (select count(*) from cards where active and universe = univ and rarity = 'C') >= 3
     and (select count(distinct rarity) from cards where active and universe = univ and rarity in ('R','UR','M','L','UL')) = 5
$$;

create or replace function public.preparar_sobre_uni(univ text) returns json
language plpgsql security definer set search_path = public as $$
declare p profiles; pack text[]; nf text := ''; i int; vistos text[] := '{}'; f text;
begin
  select * into p from profiles where user_id = auth.uid() for update;
  if not found then raise exception 'sin_perfil'; end if;
  if not exists (select 1 from cards where active and universe = univ) then raise exception 'universo_sin_cartas'; end if;
  if not universo_completo(univ) then raise exception 'universo_sin_cartas'; end if;
  f := fuente_uni(p);
  if f is null then return json_build_object('fuente', null); end if;
  pack := case when p.pend_uni = univ then p.pendiente end;
  if pack is null then
    pack := armar_sobre(p, univ);
    pack := pack || carta_saldo(p.user_id, pack);
    update profiles set pendiente = pack, pend_uni = univ where user_id = p.user_id;
  end if;
  for i in 1..6 loop
    nf := nf || case when not exists (select 1 from collection where user_id = p.user_id and card_id = pack[i]) and not (pack[i] = any(vistos)) then '1' else '0' end;
    vistos := vistos || pack[i];
  end loop;
  if p.m_day is distinct from hoy_mx() then p.m_today := 0; end if;
  return json_build_object('cartas', pack, 'nf', nf, 'mc', 999, 'fuente', f, 'universo', univ);
end $$;
