# Mexiclopedia · sitio oficial

Juego gratuito de cartas sobre la cultura mexicana: abre sobres, completa tu álbum, aprende jugando.

## Arquitectura (la opción más barata)

| Parte | Servicio | Costo |
|---|---|---|
| Sitio e imágenes de cartas | Cloudflare Pages (`public/`) | gratis |
| Cuentas, álbumes, saldos y azar de los sobres | Supabase (región East US, la más cercana a México) | gratis; Pro 25 USD/mes al abrir al público |
| Correos de acceso (código, sin contraseña) | Resend | gratis hasta 3,000/mes |
| Dominio | Cloudflare Registrar | ~11 USD/año (.com) |

Toda la lógica que da cartas o saldo vive en funciones de la base de datos (`supabase/schema.sql`): el navegador solo pide y muestra, así nadie puede hacer trampa.

## Fase de prueba (privada)

- Sobres gratis (reserva: 1 cada 2 h, máx. 6) · bienvenida (10 sobres, 1 UL + 2 Legendarias garantizadas) · álbum.
- 150 cartas de la Edición 1 (`supabase/seed-cards.sql`).

## Instalar la base de datos

En el editor SQL de Supabase, ejecutar en orden `supabase/schema.sql` y `supabase/seed-cards.sql`.
