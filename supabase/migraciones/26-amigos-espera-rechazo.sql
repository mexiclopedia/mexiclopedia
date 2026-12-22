-- 26 · Tras un rechazo, 30 días sin volver a pedir amistad a esa persona (salvo que ella te pida).
-- Elegido por el coordinador el 22/12 (recomendación de la prueba de Amigos), pendiente de que Luis lo confirme. APLICADA 22/12.
alter table public.solicitudes add column if not exists respondida timestamptz;
-- amigo_responder: guarda respondida = now(); amigo_solicitar: raise 'espera_rechazo' si hay rechazo de < 30 días
-- (cuerpo completo aplicado con apply_migration «amigos_espera_rechazo»; ver pg_get_functiondef)
