# backend — API y worker

Servicio **Hono** (TypeScript) desplegado en Vercel. Base de datos con **Drizzle**. Es el único proyecto que toca la base de datos. Nunca tiene llaves privadas de usuarios.

| Carpeta | Qué va aquí |
|---|---|
| `src/routes/auth` | Inicio de sesión con firma de billetera: `POST /auth/challenge`, `POST /auth/verify`, `POST /auth/logout`, `GET /auth/me`. |
| `src/routes/users` | Perfil del usuario: nombre, apellidos, correo, foto y cambio de billetera. |
| `src/routes/properties` | Apartamentos del anfitrión y sus fotos. |
| `src/routes/leases` | Crear alquiler de un apartamento, aceptación de reglas, entrega de llaves, revisión de entrada. Lista los alquileres del usuario como anfitrión y como inquilino. |
| `src/routes/invitations` | Generar, anular y aceptar la invitación (enlace y QR, un solo uso, con vencimiento). Al aceptarla, el alquiler queda ligado a la cuenta del inquilino. |
| `src/routes/rent` | Armar el pago de renta por Domi Lease, subir y confirmar comprobantes externos. |
| `src/routes/claims` | Reclamos (`multa_atraso`, `arreglo`, `entrega`), evidencia, respuestas y decisiones de la plataforma. |
| `src/routes/leases/chain.ts` | Acuerdo en Domi Lease (propone el anfitrión, acepta el inquilino) y depósito al escrow de Trustless Work. |
| `src/routes/transactions` | Recibe cualquier transacción firmada por el usuario, comprueba que sea la que armó el backend y la envía con la comisión patrocinada. |
| `src/routes/ramps` | Órdenes de compra con MoonPay y su webhook. |
| `src/routes/worker` | Lo llama Vercel Cron una vez al día: rentas vencidas, revisión de entrada, reclamos sin respuesta, cierre. |
| `src/lib/trustless-work` | Cliente de la API de Trustless Work V2. |
| `src/lib/stellar` | RPC/Horizon, cuenta de liquidación multifirma, patrocinio, verificación de transacciones. |
| `src/lib/lease-contract` | Uso del cliente generado de Domi Lease (`packages/lease-client`). |
| `src/db` | Esquema de Drizzle (tablas en TypeScript) y conexión a Postgres por el pooler de Supabase. Las migraciones generadas van a `supabase/migrations`. |
| `src/lib/supabase` | Solo Storage con `supabase-js` (archivos con SHA-256 y fecha del servidor). |
| `src/lib/moonpay` | URL firmada del widget, firma del webhook y consulta de órdenes de MoonPay. |
| `src/lib/exchange-rate` | Tipo de cambio de venta del BCCR (o valor fijo configurable en testnet). |
| `tests/` | Pruebas unitarias (`npm test`): librerías y rutas de sesión, sin red ni base de datos. |
| `tests/integration` | Pruebas contra la base y el Storage locales y contra Horizon de testnet (`npm run test:integration`), incluidas las rutas que usan la base. Necesitan `npx supabase start`. |

Las reglas del negocio no se escriben aquí: vienen de `packages/domain`.

## Cliente tipado para la app

`@domi/backend/client` exporta `createDomiClient(baseUrl)` (cliente `hc` de Hono con `credentials: "include"`), `AppType`, `InferRequestType` e `InferResponseType`. Los cuerpos JSON y los formularios se validan con `zValidator`, así que la app recibe tipados las rutas, los parámetros, las entradas y las respuestas. Un JSON mal formado responde `400 { error: "malformed_body" }`. Cómo usarlo desde la app: [docs/frontend.md](../../docs/frontend.md).

## Variables de entorno

En el `.env.local` de la raíz:

- `DATABASE_URL`, `SESSION_SECRET`, `STELLAR_HORIZON_URL`, `NEXT_PUBLIC_APP_URL` (enlace de invitación), `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` (fotos y evidencia).
- Cadena: `NEXT_PUBLIC_STELLAR_NETWORK` (`testnet` o `public`), `NEXT_PUBLIC_STELLAR_RPC_URL`, `NEXT_PUBLIC_USDC_ISSUER`, `NEXT_PUBLIC_LEASE_CONTRACT_ID`, `TRUSTLESS_WORK_API_KEY` y `TRUSTLESS_WORK_API_URL` (opcional, beta por defecto).
- Rampas (opcionales): `NEXT_PUBLIC_MOONPAY_PUBLISHABLE_KEY` (`pk_`), `MOONPAY_SECRET_KEY` (`sk_`), `MOONPAY_WEBHOOK_KEY`, `MOONPAY_CURRENCY_CODE` (`xlm` en sandbox) y `RAMPS_MOCK`. Sin llaves y sin `RAMPS_MOCK=true`, las rutas de rampas responden 503.
- Llaves de la plataforma: `WORKER_SECRET_KEY`, `SPONSOR_SECRET_KEY`, `ESCROW_ADMIN_PUBLIC_KEY` y `MEDIATION_PUBLIC_KEY`. El backend no arranca si la llave de mediación es la misma que la del worker, la patrocinadora o la admin. En testnet se llenan con `npm run platform:accounts -w @domi/scripts` (solo escribe las vacías y no imprime secretos).

## Sesión

1. La app pide `POST /auth/challenge` con la dirección `G…` del usuario y recibe un mensaje y un token (vence en 5 minutos).
2. El usuario firma el mensaje con su billetera: Freighter con `signMessage` (SEP-53, `scheme: "sep53"`) o Cavos con `wallet.signMessage` (`scheme: "cavos"`; firma la llave de control, que es firmante de la cuenta).
3. La app envía `POST /auth/verify` con el mensaje, el token, la firma en base64, el firmante y el esquema. El backend verifica la firma y, si el firmante no es la cuenta misma, que sea firmante de la cuenta en Horizon con peso suficiente.
4. La sesión queda en la cookie `domi_session` (httpOnly, 7 días). La app debe llamar al backend desde su mismo dominio (por ejemplo con un rewrite de Next.js de `/api/*` al backend) para que la cookie funcione.

## Perfil

| Ruta | Qué hace |
|---|---|
| `GET /users/me` | Perfil: `id`, `walletAddress`, `firstName`, `lastNames`, `email`, `role`, `documentType`, `documentNumber`, `photoUrl` (URL firmada o `null`). |
| `PATCH /users/me` | Cambia solo los campos enviados (`firstName`, `lastNames`, `email`, `role` = `host` \| `tenant`, `documentType` = `cedula` \| `dimex` \| `pasaporte`, `documentNumber`); `null` los borra. El correo se guarda en minúsculas y todavía no se verifica. `role` es el rol con el que la persona se registró: solo decide la primera pantalla; los permisos salen de cada alquiler (`hostId`, `tenantId`). Error: `400 invalid_profile`. |
| `PUT /users/me/photo` | Sube o reemplaza la foto (formulario con `file`, JPEG, PNG, WebP o HEIC, máximo 10 MB) en el bucket privado `profile-photos`. |
| `DELETE /users/me/photo` | Quita la foto. |
| `PUT /users/me/wallet` | Mueve la cuenta a otra billetera. Se pide `POST /auth/challenge` con la dirección nueva, se firma con esa billetera y se envía el mismo cuerpo que `POST /auth/verify`. Renueva la cookie; la sesión anterior deja de servir. Errores: `401 invalid_signature`, `409 same_wallet`, `409 wallet_taken`, `409 lease_in_progress` (algún alquiler está entre `invitado` y `en_reclamo`; el depósito y el acuerdo en la red siguen atados a la dirección vieja). |

## Apartamentos, alquileres e invitaciones

Todas piden sesión, salvo ver una invitación. Los montos van en enteros, en la unidad más pequeña de la moneda. Los errores responden `{ "error": "<código>" }`.

| Ruta | Quién | Qué hace |
|---|---|---|
| `POST /properties` | Cualquier usuario | Registra un apartamento: nombre, provincia, cantón, distrito y dirección opcional. |
| `GET /properties` | Anfitrión | Lista sus apartamentos con las fotos. |
| `GET /properties/:id`, `PATCH /properties/:id` | Anfitrión | Ver y editar un apartamento propio. |
| `POST /properties/:id/photos` | Anfitrión | Sube una foto (`multipart`, campo `file`; JPEG, PNG, WebP o HEIC, hasta 10 MB). |
| `PUT /properties/:id/photos/order` | Anfitrión | Ordena las fotos con la lista completa de sus ids. |
| `POST /leases` | Anfitrión | Crea el alquiler de un apartamento propio; queda `invitado`. Depósito por defecto = 1 renta; revisión 3 días, reclamo 15 días. Si un término no sirve, responde 422 con el motivo. |
| `GET /leases` | Cualquier usuario | "Mis alquileres": `{ asHost, asTenant }`. |
| `GET /leases/:id` | Anfitrión o inquilino | El alquiler con su `role`. Al anfitrión le dice cuándo vence la invitación abierta. |
| `POST /leases/:id/invitation` | Anfitrión | Genera el enlace (vence en 7 días, un solo uso) y anula el anterior. El QR lo dibuja la interfaz con el enlace. |
| `DELETE /leases/:id/invitation` | Anfitrión | Anula la invitación abierta. |
| `GET /invitations/:token` | Cualquiera, sin sesión | Muestra apartamento, fotos y términos. Responde 410 si fue anulada, usada o venció. |
| `POST /invitations/:token/accept` | Inquilino | Liga al inquilino al alquiler en una sola operación; si dos la usan a la vez, solo una gana. |
| `POST /leases/:id/accept-rules` | Inquilino | Fija las reglas (guarda su hash SHA-256) y pasa el alquiler a `aceptado`. |

Las fotos son privadas: las respuestas traen direcciones firmadas que vencen en una hora.

## Acuerdo en la cadena y depósito

Cada paso que firma un usuario devuelve `{ transactionId, xdr, expiresAt }`. La app firma el `xdr` con la billetera (Cavos `signXdr` o Freighter) y lo manda a `POST /transactions/:transactionId/submit` con `{ signedXdr }`. El backend comprueba que sea la misma transacción que armó, le pone la comisión con la cuenta patrocinadora (fee-bump) y la envía. El usuario no necesita XLM para comisiones.

| Ruta | Quién | Qué hace |
|---|---|---|
| `POST /leases/:id/chain/proposal` | Anfitrión | Con las reglas ya aceptadas, arma `propose_lease` en Domi Lease. |
| `POST /leases/:id/chain/acceptance` | Inquilino | Después de la propuesta, arma `accept_lease` con el mismo hash de reglas. |
| `POST /leases/:id/deposit` | Inquilino | Con el acuerdo firmado por los dos: crea la cuenta de liquidación multifirma (reservas patrocinadas; mediación 2, inquilino 1, propietario 1, umbral 2, llave maestra en 0), despliega el escrow con la llave del worker (en USDC o XLM, según el alquiler) y arma el depósito. Cada una se crea una sola vez. |
| `POST /transactions/:id/submit` | Quien debe firmar | Envía la transacción firmada. 404 si no es suya, 409 si ya se envió, 410 si venció, 422 si no es la que armó el backend, 502 si la red la rechaza (se puede reintentar). Al depositar, el alquiler pasa a `depositado`. |

| `POST /leases/:id/inventory` | Anfitrión | Con el depósito hecho, sube una foto del inventario de entrada (`multipart`: `file`, `space` y `note` opcional). Guarda su SHA-256 y la hora del servidor. |
| `DELETE /leases/:id/inventory/:itemId` | Anfitrión | Mientras el inventario esté abierto (antes de registrar las llaves), elimina un elemento de entrada por error. |
| `GET /leases/:id/inventory` | Anfitrión o inquilino | Inventario de entrada, anexos del inquilino y `reviewDeadline` (fin del plazo de revisión). |
| `POST /leases/:id/keys` | Anfitrión | Marca la entrega de llaves: cierra el inventario (ya no acepta fotos) y arma `record_evidence` con su huella. Al enviarla, el alquiler pasa a `en_revision_entrada`. |
| `POST /leases/:id/inventory/annexes` | Inquilino | Dentro del plazo de revisión, agrega una foto de un detalle como anexo (estado previo: no se le puede cobrar al salir). |
| `POST /leases/:id/entry-review/confirm` | Inquilino | Confirma la entrada y arma `record_evidence` con la huella de sus anexos. Al enviarla, el alquiler pasa a `activo`. |

| `POST /leases/:id/claims/delivery` | Inquilino | Dentro del plazo de revisión, abre el reclamo de `entrega` (`multipart`: `description` y de 1 a 5 fotos en `files`). Responde `{ claim, signature }`: `signature` registra la huella de la evidencia en Domi Lease. Mientras esté abierto, no se puede confirmar la entrada. |
| `GET /claims/:id` | Anfitrión o inquilino | El reclamo con su evidencia. |
| `POST /claims/:id/accept` | Anfitrión | Acepta el reclamo: el worker libera el 100% del depósito al inquilino, registra el destino del depósito en Domi Lease y el alquiler queda `cancelado`. Si la red falla responde 502 y se puede reintentar sin liberar dos veces. |
| `POST /claims/:id/dispute` | La otra parte (anfitrión en `entrega`, inquilino en `multa_atraso` y `arreglo`) | Disputa el reclamo: pasa a la plataforma. |

### Multas y arreglos

El anfitrión los abre con el alquiler `activo`, o `finalizado` / `en_reclamo` dentro del plazo de reclamos. La suma de los reclamos abiertos y los descuentos nunca pasa el depósito (409 `exceeds_deposit`). Al abrirlo responde `{ claim, signature }`: `signature` registra la huella del reclamo en Domi Lease. Sin respuesta en 7 días, pasa a la plataforma.

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /leases/:id/claims` | Anfitrión o inquilino | Todos los reclamos del alquiler (entrega, multa y arreglo), del más viejo al más nuevo, sin evidencia. Para el detalle, `GET /claims/:id`. |
| `POST /leases/:id/claims/late-fee` | Anfitrión | Con `{ month }`, cobra la multa pactada de un mes pagado con atraso o vencido. El monto sale del registro de rentas, no se escribe. 409 con `no_clause`, `rent_not_late` o `claim_already_open` (una por mes). |
| `POST /leases/:id/claims/repair` | Anfitrión | `multipart`: `description`, `amount`, `itemId` (espacio del inventario de entrada), de 1 a 5 fotos en `files` y la factura de Hacienda o cotización en `invoice`. 422 con `no_entry_reference`, `preexisting_damage` (el daño está en un anexo de entrada) o `missing_invoice`. |
| `POST /leases/:id/claims/report` | Anfitrión o inquilino | Con el alquiler `activo`, reporta un problema (`multipart`: `description` y 1 a 5 fotos en `files`). Sin cobro; la otra parte confirma o disputa. |
| `POST /claims/:id/discount` | Inquilino | Acepta y lo descuenta del depósito al final. |
| `POST /claims/:id/payment` | Inquilino | Acepta y lo paga ya fuera de la app: `multipart` con el comprobante en `file`. |
| `POST /claims/:id/payment/confirm` | Anfitrión | Confirma que recibió el pago: el reclamo queda resuelto. |

La decisión del mediador (`POST /mediation/claims/:id/decision`) también sirve para estos reclamos: a favor del propietario cuenta como descuento del depósito; el alquiler no cambia de estado.

### Renta

Los meses van del mes de inicio al de fin del contrato (`YYYY-MM`). Se paga en la moneda del alquiler (USDC o XLM) desde la app, o por SINPE fuera de la app con comprobante. Estados: `pendiente`, `vencida`, `pendiente_confirmacion`, `pagada_a_tiempo` y `pagada_con_atraso`. A tiempo es hasta el día de pago más los días de gracia.

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /leases/:id/rent` | Anfitrión o inquilino | Todos los meses con `dueDate`, `amount`, `status`, `lateFee` (la multa pactada si va con atraso), `method`, `paidAt`, `confirmedBy` y `txHash`. |
| `GET /leases/:id/rent/:month` | Anfitrión o inquilino | Un mes, con el comprobante (`sha256` y enlace temporal) si lo hay. |
| `POST /leases/:id/rent/:month/pay` | Inquilino | Con el alquiler activo, arma `pay_rent` en Domi Lease (el dinero va directo al propietario). Al enviarla, el mes queda pagado. 409 si ya está pagado. |
| `POST /leases/:id/rent/:month/receipt` | Inquilino | Pago fuera de la app (`multipart`: `file` en foto, PDF o XML de Hacienda, y `paidAt` en ISO). El mes queda `pendiente_confirmacion`. |
| `POST /leases/:id/rent/:month/confirm` | Anfitrión | Arma `confirm_external_payment` con la fecha de pago y la huella del comprobante. Al enviarla, el mes queda pagado y confirmado por el propietario. |
| `POST /leases/:id/rent/:month/decision-request` | Inquilino | Si el anfitrión no confirmó el comprobante en 7 días, pide que decida la plataforma. 409 con `landlord_still_has_time` o `nothing_to_decide`. |

### Liquidación final del depósito

El alquiler debe estar `finalizado` o `en_reclamo`, con el plazo de reclamos vencido (fin del contrato más `claimPeriodDays`) y sin reclamos de salida abiertos. Los descuentos son los reclamos de salida aceptados como `descuento_deposito` y los que la plataforma decidió a favor del propietario.

| Ruta | Quién | Qué hace |
|---|---|---|
| `POST /leases/:id/settlement` | Anfitrión o inquilino | Cierra el depósito. Sin descuentos, el worker devuelve el 100% al inquilino, registra el destino en Domi Lease y el alquiler queda `liberado` (`kind: "refund"`). Con descuentos, el worker abre la disputa técnica en Trustless Work y arma el reparto (`kind: "split"`). Si ya existe, lo devuelve; si venció sin firmas completas y nadie pidió mediación, lo arma de nuevo. 409 con `lease_not_finished`, `before_deadline` u `open_claims`. |
| `GET /leases/:id/settlement` | Anfitrión o inquilino | El reparto: `{ toTenant, toLandlord, xdr, expiresAt, tenantSigned, landlordSigned, mediationRequested, released }`. |
| `POST /leases/:id/settlement/sign` | Anfitrión o inquilino | Con `{ signedXdr }` (el `xdr` firmado en la billetera) guarda la firma. Cuando ya firmaron los dos, junta las firmas, envía el reparto con fee-bump, registra el destino en Domi Lease y el alquiler queda `liberado`. 410 si venció, 422 si no es la transacción o no trae la firma de quien llama. |
| `POST /leases/:id/settlement/mediation` | La parte que ya firmó | Si la otra parte no firmó dentro de los 7 días, pide que la plataforma firme el mismo reparto. 409 con `sign_first` o `signing_window_open`. |

Los plazos corren en días, o en minutos con `TEST_MODE=true`.

## Mediación

Solo la cuenta de `MEDIATION_PUBLIC_KEY` entra a estas rutas (inicia sesión con esa billetera). Ve los reclamos disputados y los que llevan 7 días sin respuesta.

| Ruta | Qué hace |
|---|---|
| `GET /mediation/claims` | Reclamos que esperan su decisión. |
| `GET /mediation/claims/:id` | El reclamo con su evidencia y el estado del alquiler. |
| `POST /mediation/claims/:id/decision` | Con `{ decidedFor: "tenant" \| "landlord", summary }` (motivo de 20 a 2000 caracteres) arma `record_claim_decision` con el hash del motivo para que el mediador lo firme. Al enviarlo: a favor del inquilino, se devuelve el 100% y el alquiler queda `cancelado`; a favor del propietario, el alquiler pasa a `activo`. |
| `POST /mediation/claims/:id/refund` | Reintenta la devolución si la decisión quedó registrada pero la devolución falló. |
| `GET /mediation/rent-payments` | Pagos de renta que un inquilino pidió decidir. |
| `POST /mediation/rent-payments/:leaseId/:month/decision` | Con `{ confirmed, summary }`. Si confirma, arma `record_payment_decision` con la huella del comprobante y del motivo para que el mediador lo firme; al enviarlo, el mes queda pagado y confirmado por la plataforma. Si rechaza, el mes vuelve a quedar sin pagar (`lastReceiptRejected: true`) y el inquilino puede pagar en la app o subir otro comprobante. |
| `GET /mediation/settlements` | Repartos que una parte pidió mediar. |
| `POST /mediation/settlements/:leaseId/transaction` | Arma el mismo reparto ya acordado para que lo firme el mediador (peso 2) y lo envíe por `POST /transactions/:id/submit`. Al enviarlo se registra el destino en Domi Lease y el alquiler queda `liberado`. |

`GET /leases/:id` muestra `chainProposedAt`, `chainAgreedAt` y `escrowContractId`. Cada transacción queda en la tabla `escrow_events`.

## Worker

Vercel Cron llama `GET /worker/run` una vez al día a las 06:00 UTC (`vercel.json`; el plan Hobby no permite más seguido) con `Authorization: Bearer CRON_SECRET`. Responde lo que hizo:

| Campo | Qué hizo |
|---|---|
| `activated` | Alquileres que pasaron a `activo` porque venció la revisión de entrada sin reclamo de entrega abierto. |
| `finished` | Alquileres que pasaron a `finalizado` al terminar el último día del contrato. |
| `escalatedClaims` | Reclamos sin respuesta en 7 días que pasaron a `en_mediacion`. |
| `inClaim` | Alquileres finalizados con reclamos abiertos que pasaron a `en_reclamo`. |
| `refunded` | Depósitos devueltos al 100% al vencer el plazo de reclamos. |
| `awaitingSignatures` | Repartos armados que esperan la firma de las partes. |
| `escalatedSettlements` | Repartos que solo una parte firmó y que pasaron a mediación al vencer el plazo de firma, a nombre de quien firmó. Si nadie firmó, el reparto se vuelve a armar con un plazo nuevo. |
| `failed` | Alquileres cuyo cierre falló; se reintenta en la próxima corrida. |

Las rentas vencidas y las invitaciones vencidas no necesitan al worker: su estado se calcula al leerlas.

## Modo de pruebas

Con `TEST_MODE=true`, los plazos corren en minutos y el reloj de la app se puede adelantar. El desfase se guarda en la tabla `test_clock`, así que vale para todas las instancias.

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /test-mode/clock` | Cualquiera | `{ testMode, timeScale, now }`. |
| `POST /test-mode/advance` | Con sesión | Con `{ minutes }` (hasta un año) adelanta el reloj y corre el worker al instante. Responde `{ now, worker }`. 404 sin modo de pruebas. |

El reloj adelantado solo mueve los plazos de la app. La red sigue con su hora real: el vencimiento de las transacciones firmadas se compara con la hora real, y la fecha de un pago externo nunca se registra en Domi Lease después de la hora real. Las sesiones también vencen con la hora real, así que adelantar el reloj no cierra la sesión de nadie.

Pruebas en testnet con las cuentas de prueba:

- `npm run testnet:deposit -w @domi/backend`: depósito, entrada, reclamo de entrega, decisión del mediador y devolución del 100%.
- `npm run testnet:settlement -w @domi/backend`: disputa técnica, reparto firmado por separado por inquilino y propietario y registro del reparto en Domi Lease.
- `npm run testnet:rent -w @domi/backend`: con un alquiler en XLM, pago de renta en la app, confirmación de un pago por SINPE y decisión del mediador sobre un pago no confirmado.

## Rampas

Por ahora solo MoonPay (tarjeta). MoneyGram queda afuera.

1. `POST /ramps/orders {dollars, leaseId?}` crea la orden (20 a 2000 USD) y devuelve `widgetUrl`: el widget de MoonPay firmado con la llave secreta, con la billetera `G…` del usuario y el id de la orden como `externalTransactionId`.
2. MoonPay avisa a `POST /ramps/moonpay/webhook`. Solo se acepta si la firma `Moonpay-Signature-V2` es válida y tiene menos de 5 minutos.
3. `GET /ramps/orders` y `GET /ramps/orders/:id` muestran el estado. Si la orden no ha terminado, el detalle también le pregunta a MoonPay.
4. Con `RAMPS_MOCK=true` el widget es la página `/rampas/simulada` y `POST /ramps/orders/:id/mock-complete` la da por completada.

El sandbox de MoonPay solo entrega XLM. Si el alquiler es en USDC, `POST /leases/:id/conversions {usdcAmount}` arma un path payment XLM→USDC en el DEX hacia la misma billetera (máximo 2 % sobre la cotización). El usuario lo firma y se envía como cualquier otra transacción; queda el evento `converted_to_usdc`.

## Base de datos

- El esquema está en `src/db/schema.ts`. Para cambiarlo: editar el esquema, correr `npm run db:generate -w @domi/backend` y aplicar en local con `npx supabase db reset`.
- Reglas en SQL a mano (triggers, Storage) con `npx drizzle-kit generate --custom --name=<nombre>` desde `apps/backend`.
- Todas las tablas tienen RLS activado y sin políticas: solo el backend (rol `postgres`) las lee y escribe.
- La evidencia (inventario, fotos de reclamos, comprobantes) no se puede cambiar ni borrar: un trigger lo impide.
