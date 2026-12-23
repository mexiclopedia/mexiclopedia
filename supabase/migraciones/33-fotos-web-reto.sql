-- Reto: preguntas sin carta con foto (Luis 23/12 «Busca fotos en línea que vayan con la pregunta»).
-- foto_web = foto principal libre del artículo fuente (Wikimedia Commons), en public/fi/q/<k>.jpg, crédito en fi/q/cred.json.
-- Sin fotos de personas vivas ni fallecidas desde 1976 (derecho de imagen, auditoría legal 15/12).
alter table public.preguntas add column if not exists foto_web text;
create or replace function public.refrescar_fotos_reto() returns void
language sql security definer set search_path = public as $$
  update preguntas q set foto_ex = coalesce((select 'fi/v/' || k.num || '.jpg' from cards k where k.active and k.universe = q.universo and k.theme = q.tema
     and position(lower(k.name) in lower(q.afirmacion)) > 0 order by length(k.name) desc limit 1), q.foto_web);
$$;
revoke all on function public.refrescar_fotos_reto() from public, anon, authenticated;
