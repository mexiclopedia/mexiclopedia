-- Reserva: cada sobre cuenta para el día (CDMX) en que se completó su carga de 3 h.
-- Antes, al cambiar de día, las horas de la noche anterior se sumaban todas al cupo del día nuevo
-- (3 sobres de golpe después de medianoche y luego 24 h de espera).
create or replace function public.refill(p public.profiles) returns public.profiles
language plpgsql set search_path = public as $$
declare hoy date := hoy_mx(); d date; fin timestamptz; hasta timestamptz; ganados int; caben int; vueltas int := 0;
begin
  if p.reserve >= 6 then
    p.reserve_since := null;
    if p.carga_dia is distinct from hoy then p.carga_dia := hoy; p.carga_hoy := 0; end if;
    return p;
  end if;
  if p.reserve_since is null or p.reserve_since > now() then
    if p.carga_dia is distinct from hoy then p.carga_dia := hoy; p.carga_hoy := 0; end if;
    return p;
  end if;
  d := least(coalesce(p.carga_dia, (p.reserve_since at time zone 'America/Mexico_City')::date), hoy);
  d := greatest(d, hoy - 3);                     -- con 2 días la reserva ya está llena
  loop
    vueltas := vueltas + 1;
    if p.carga_dia is distinct from d then p.carga_dia := d; p.carga_hoy := 0; end if;
    fin := ((d + 1)::timestamp at time zone 'America/Mexico_City');
    hasta := least(now(), fin);
    if p.reserve_since < hasta then
      ganados := floor(extract(epoch from hasta - p.reserve_since) / 10800);
      caben := least(6 - p.reserve, 3 - p.carga_hoy);
      if ganados > 0 and caben > 0 then
        ganados := least(ganados, caben);
        p.reserve := p.reserve + ganados;
        p.carga_hoy := p.carga_hoy + ganados;
        p.reserve_since := p.reserve_since + make_interval(hours => 3 * ganados);
      end if;
    end if;
    if p.reserve >= 6 then p.reserve_since := null; p.carga_dia := hoy; if d < hoy then p.carga_hoy := 0; end if; exit; end if;
    if p.carga_hoy >= 3 then p.reserve_since := greatest(p.reserve_since, fin); end if;   -- ya cargó 3 ese día: sigue a medianoche
    exit when d >= hoy or vueltas > 5;
    d := d + 1;
  end loop;
  return p;
end $$;
