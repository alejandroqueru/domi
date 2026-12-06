# backend — API y worker

Servicio **Hono** (TypeScript) desplegado en Vercel. Base de datos con **Drizzle**. Es el único proyecto que toca la base de datos. Nunca tiene llaves privadas de usuarios.

| Carpeta | Qué va aquí |
|---|---|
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
| `tests/` | Pruebas de las rutas: verificación de pagos de renta, reparto de mediación solo con solicitud, evidencia y motivo. |

Las reglas del negocio no se escriben aquí: vienen de `packages/domain`.
