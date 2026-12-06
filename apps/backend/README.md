# backend — API y worker

Servicio **Hono** (TypeScript) desplegado en Vercel. Base de datos con **Drizzle**. Es el único proyecto que toca la base de datos. Nunca tiene llaves privadas de usuarios.

| Carpeta | Qué va aquí |
|---|---|
| `src/routes/auth` | Inicio de sesión con firma de billetera: `POST /auth/challenge`, `POST /auth/verify`, `POST /auth/logout`, `GET /auth/me`. |
| `src/routes/properties` | Apartamentos del anfitrión y sus fotos. |
| `src/routes/leases` | Crear alquiler de un apartamento, aceptación de reglas, entrega de llaves, revisión de entrada. Lista los alquileres del usuario como anfitrión y como inquilino. |
| `src/routes/invitations` | Generar, anular y aceptar la invitación (enlace y QR, un solo uso, con vencimiento). Al aceptarla, el alquiler queda ligado a la cuenta del inquilino. |
| `src/routes/rent` | Armar el pago de renta por Domi Lease, subir y confirmar comprobantes externos. |
| `src/routes/claims` | Reclamos (`multa_atraso`, `arreglo`, `entrega`), evidencia, respuestas y decisiones de la plataforma. |
| `src/routes/escrow` | Arma los XDR de Trustless Work (desplegar, fondear, liberar, disputar, repartir) y envía los firmados. |
| `src/routes/ramps` | Sesiones y webhooks de MoonPay y MoneyGram. |
| `src/routes/worker` | Lo llama Vercel Cron cada hora: rentas vencidas, revisión de entrada, reclamos sin respuesta, cierre. |
| `src/lib/trustless-work` | Cliente de la API de Trustless Work V2. |
| `src/lib/stellar` | RPC/Horizon, cuenta de liquidación multifirma, patrocinio, verificación de transacciones. |
| `src/lib/lease-contract` | Uso del cliente generado de Domi Lease (`packages/lease-client`). |
| `src/db` | Esquema de Drizzle (tablas en TypeScript) y conexión a Postgres por el pooler de Supabase. Las migraciones generadas van a `supabase/migrations`. |
| `src/lib/supabase` | Solo Storage con `supabase-js` (archivos con SHA-256 y fecha del servidor). |
| `src/lib/ramps` | MoonPay y MoneyGram. |
| `src/lib/exchange-rate` | Tipo de cambio de venta del BCCR (o valor fijo configurable en testnet). |
| `tests/` | Pruebas unitarias (`npm test`): rutas y librerías, sin red ni base de datos. |
| `tests/integration` | Pruebas contra la base y el Storage locales y contra Horizon de testnet (`npm run test:integration`). Necesitan `npx supabase start`. |

Las reglas del negocio no se escriben aquí: vienen de `packages/domain`.

## Sesión

1. La app pide `POST /auth/challenge` con la dirección `G…` del usuario y recibe un mensaje y un token (vence en 5 minutos).
2. El usuario firma el mensaje con su billetera: Freighter con `signMessage` (SEP-53, `scheme: "sep53"`) o Cavos con `wallet.signMessage` (`scheme: "cavos"`; firma la llave de control, que es firmante de la cuenta).
3. La app envía `POST /auth/verify` con el mensaje, el token, la firma en base64, el firmante y el esquema. El backend verifica la firma y, si el firmante no es la cuenta misma, que sea firmante de la cuenta en Horizon con peso suficiente.
4. La sesión queda en la cookie `domi_session` (httpOnly, 7 días). La app debe llamar al backend desde su mismo dominio (por ejemplo con un rewrite de Next.js de `/api/*` al backend) para que la cookie funcione.

## Base de datos

- El esquema está en `src/db/schema.ts`. Para cambiarlo: editar el esquema, correr `npm run db:generate -w @domi/backend` y aplicar en local con `npx supabase db reset`.
- Reglas en SQL a mano (triggers, Storage) con `npx drizzle-kit generate --custom --name=<nombre>` desde `apps/backend`.
- Todas las tablas tienen RLS activado y sin políticas: solo el backend (rol `postgres`) las lee y escribe.
- La evidencia (inventario, fotos de reclamos, comprobantes) no se puede cambiar ni borrar: un trigger lo impide.
