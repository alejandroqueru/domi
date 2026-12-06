# Plan — backend y contratos

Lo construimos nosotros; la interfaz la hace otro miembro del equipo y consume la API del backend. Cada fase sigue las reglas de AGENTS.md: primero las pruebas, después el código. Sin estimaciones de tiempo.

## Fase 0 — Base del repo

- Configuración de TypeScript estricta compartida, Vitest y un comando para correr todas las pruebas.
- `apps/backend`: app de Hono vacía con una ruta de salud, validación de variables de entorno con un esquema y conexión de Drizzle al pooler de Supabase.
- `packages/domain` listo para importar desde `backend` y `app`.
- `contracts/lease`: proyecto de Soroban que compila y corre `cargo test`.

## Fase 1 — Pruebas en testnet (antes de construir sobre ellas)

Las seis pruebas de arquitectura.md, sección 10, como scripts en `scripts/testnet`:

1. Cuenta multifirma como `disputeResolver`.
2. El admin no puede cambiar roles después de fondear.
3. Cavos `signXdr` firma el XDR de Trustless Work.
4. Cavos patrocina la trustline de USDC.
5. Cavos `invokeContract` con comisión patrocinada.
6. Un contrato `C…` como `disputeResolver`.

Más: si `/stellar/send-transaction` acepta fee-bump. Si alguna falla, se aplica su plan B y se actualiza arquitectura.md antes de seguir.

## Fase 2 — Reglas del negocio (`packages/domain`)

Funciones puras, con pruebas de cada regla de contexto.md, sección 8:

- Estados del alquiler y transiciones permitidas (`borrador` → `invitado` → `aceptado` → `depositado` → `en_revision_entrada` → `activo` → `finalizado` → `en_reclamo` → `liberado`, más `cancelado`).
- Invitación válida: no vencida, no usada, no anulada, y quien la acepta no es el anfitrión del alquiler.
- Rol por alquiler: dado un usuario y un alquiler, saber si es anfitrión, inquilino o ninguno.
- Un apartamento tiene a lo sumo un alquiler vigente.
- Tope del depósito, plazos (revisión de entrada, reclamo, respuesta de 7 días), estados de cada mes y multa por atraso.
- Quién puede mover el depósito y cómo (las tres vías de la mediación).

## Fase 3 — Cuentas, sesión y datos

- Sesión: el usuario firma un mensaje de reto con su billetera (Cavos o Freighter); el backend verifica la firma y entrega una cookie de sesión. Así el backend sabe quién es sin manejar llaves.
- Esquema de Drizzle y migraciones: `users`, `properties`, `property_photos`, `leases`, `invitations`, `inventory_items`, `rent_payments`, `payment_receipts`, `claims`, `claim_evidence`, `ramp_orders`, `escrow_events`.
- Storage: buckets privados; cada archivo de evidencia guarda SHA-256 y fecha del servidor y no se puede reemplazar.

## Fase 4 — Apartamentos, alquileres e invitaciones

- `properties`: crear y editar apartamentos, subir y ordenar fotos. Solo el anfitrión.
- `leases`: crear el alquiler de un apartamento (queda `invitado`), listar "mis alquileres" separados en anfitrión e inquilino, ver un alquiler solo si se es parte de él.
- `invitations`:
  - Generar: código aleatorio largo; se guarda solo su hash. Devuelve el enlace; el QR lo dibuja la interfaz a partir del enlace.
  - Anular y volver a generar (la anterior deja de servir).
  - Ver: con el código, muestra el apartamento, fotos y reglas sin necesidad de cuenta.
  - Aceptar: con sesión iniciada, liga al inquilino al alquiler en una sola operación atómica, para que dos personas no puedan usar la misma invitación.
- Aceptar las reglas: las fija y pasa a `aceptado`.

## Fase 5 — Contrato Domi Lease

Con la skill `soroban-contract` y sus seis prácticas:

- Registrar el acuerdo (firman anfitrión e inquilino) con el id del alquiler, las dos direcciones, la renta y el hash de las reglas. La dirección del apartamento y los datos personales no van a la cadena.
- Pagar la renta en la app, confirmar un pago externo con el hash del comprobante, registrar hashes de evidencia, multa por atraso, registrar decisiones de la plataforma y consultar el historial.
- `cargo test` completo, despliegue en testnet y generación de `packages/lease-client`.

## Fase 6 — Depósito y escrow

- Crear la cuenta de liquidación multifirma del alquiler.
- Desplegar y fondear el escrow de Trustless Work (XDR firmado por el inquilino en el navegador).
- Entrega de llaves, inventario de entrada inmutable, revisión de entrada con anexos y reclamo de `entrega`.
- Liberación del 100% al inquilino, reparto firmado por las dos partes y reparto por decisión de la plataforma.

## Fase 7 — Renta, reclamos y worker

- Renta: armar el pago por Domi Lease; subir y confirmar comprobantes externos.
- Reclamos: `multa_atraso`, `arreglo`, `entrega`, con los checks de verificación, respuestas y panel de mediación.
- Worker (Vercel Cron): rentas vencidas, fin de la revisión de entrada, reclamos sin respuesta, invitaciones vencidas y cierre del alquiler.
- Modo de pruebas: "adelantar tiempo" para todo el flujo.

## Fase 8 — Rampas y certificado

- MoonPay sandbox (XLM convertido a USDC) y MoneyGram widget, con mocks detrás de `RAMPS_MOCK`.
- Endpoint público del certificado, leído de Domi Lease, sin datos sensibles.

## Contrato con la interfaz

El backend exporta el tipo de su app de Hono; la interfaz usa el cliente tipado de Hono (`hc`) y obtiene rutas, entradas y respuestas con tipos, sin documentación aparte. Cada fase termina con sus rutas listas para que la interfaz las use.
