# Contexto del producto — Domi

Documento base del producto. Las decisiones técnicas están en [arquitectura.md](arquitectura.md) y **mandan sobre este documento** donde haya diferencias.

## 1. Qué es y para quién

App web para alquileres de vivienda en Costa Rica, construida sobre Stellar (testnet) para una hackathon. Equipo de 2 devs; el top 5 compite por US$5.000 ante jueces de Stellar y BAF.

- Nombre: **Domi**. Usar una constante `APP_NAME` para poder cambiarlo en un solo lugar.
- Qué resuelve:
  1. **Depósito de garantía protegido:** queda en un escrow neutral. Ni el propietario ni la plataforma pueden moverlo fuera de las reglas acordadas.
  2. **Pago de renta dentro de la app:** en USDC/XLM o con comprobante SINPE, con historial verificable en la cadena.
  3. **Reclamos de multas y arreglos** con evidencia, aceptación o mediación.
  4. **Historial de "buen inquilino"** que el inquilino puede compartir.

## 2. Contexto de Costa Rica

- Alquilan unos 340.000–366.000 hogares (INEC). El depósito de garantía (art. 59, Ley 7527 "Ley de Inquilinato") suele ser 1 mes de renta y es de los conflictos más comunes: retención, descuentos sin pruebas, devolución tarde. Los pleitos típicos son pintura, desgaste normal vs. daño y acuerdos verbales.
- Proyecto de ley (expediente 25.288, nov. 2025) para garantizar la devolución del depósito.
- Muchas rentas se pactan en USD, pero la ley permite pagar en colones al tipo de cambio de venta del BCCR. Hoy la renta se paga por SINPE Móvil o transferencia.
- Identificación: cédula física (9 dígitos) o DIMEX/pasaporte para extranjeros (solo validar el formato).
- Privacidad (Ley 8968): en la cadena solo van estados, montos y hashes. Los datos personales y archivos van en Supabase.
- Interfaz en español de Costa Rica con trato de "usted"; código y commits en inglés. Sin lenguaje cripto en la interfaz ("dólares digitales", "pagar con tarjeta", "pagar en efectivo").
- Plantilla de reglas basada en la Ley 7527, con el aviso "no es asesoría legal". Solo se permiten multas pactadas explícitamente en el contrato. Las reglas incluyen la cláusula de devolución automática: "si al vencer el plazo de reclamo no hay reclamos, el depósito vuelve al inquilino".

## 3. Roles

El rol depende de cada alquiler, no de la cuenta: una misma persona puede ser anfitrión de un apartamento e inquilino de otro. No hay marketplace: el inquilino llega por la invitación del anfitrión.

- **Propietario / anfitrión / inmobiliaria:** registra sus apartamentos con sus fotos, crea el alquiler, invita al inquilino, sube el inventario de entrada, confirma rentas pagadas fuera de la app, abre reclamos y recibe pagos.
- **Inquilino:** acepta reglas, deposita, revisa la entrada, paga la renta, abre o responde reclamos, recibe la devolución y comparte su certificado.
- **Mediador (la plataforma):** tercero neutral que resuelve disputas de depósito y de reclamos viendo la evidencia de ambas partes. Nunca mueve el depósito por iniciativa propia: solo actúa a solicitud de una parte y con pruebas (detalle en arquitectura.md, sección 3).

## 4. Flujos funcionales

### A. Registrar el apartamento e invitar (anfitrión)

1. El anfitrión entra a la app y crea su cuenta (correo/Google o Freighter).
2. Registra el apartamento: nombre, dirección (provincia/cantón/distrito) y fotos del apartamento. Las fotos son libres, solo las ve el inquilino invitado y no sirven como prueba de estado. (El inventario de entrada se sube al entregar las llaves; ver B.5.) Un apartamento se puede alquilar varias veces, un alquiler a la vez.
3. Crea el alquiler de ese apartamento: renta y moneda (USD o CRC), día de pago, depósito (por defecto = 1 renta), fechas de inicio y fin, plazo de reclamo al final (por defecto 15 días), plazo de revisión de entrada (por defecto 3 días) y multa por atraso (opcional: monto o %, días de gracia). La mediación la hace la plataforma; el propietario no elige mediador.
4. La app genera la invitación como enlace y código QR. Es de un solo uso, vence (por defecto 7 días) y el anfitrión la puede anular o generar otra.

### B. Aceptar y depositar (inquilino)

1. Abre el enlace o escanea el QR, entra o crea su cuenta, y el alquiler queda ligado a su cuenta: desde ahí le aparece cada vez que entra. La invitación ya no sirve para nadie más.
2. Revisa el apartamento, sus fotos y las reglas, y acepta. Desde ese momento las reglas quedan fijas.
3. Si no tiene USDC, elige cómo fondear su billetera: tarjeta (MoonPay), efectivo (MoneyGram) o "ya tengo USDC".
4. Firma el depósito al escrow desde su billetera. La app muestra "Depósito protegido" con el equivalente en colones (tipo de cambio BCCR).
5. Entrega de llaves y revisión de entrada: el propietario marca la entrega y sube el inventario de entrada por espacio (sala, cocina, cuartos, baños) con fotos y notas; ese inventario no se edita después. El inquilino confirma o reporta problemas dentro del plazo de revisión; lo que reporte se agrega como anexo. Si la vivienda no se entregó, no existe o no corresponde a lo mostrado en la app, recupera el 100% del depósito con la aceptación del propietario o la decisión de la plataforma. El primer mes de renta se paga después de esta revisión. Detalle en arquitectura.md, sección 4.

### C. Pagar la renta (cada mes)

- **Opción 1, USDC o XLM:** el inquilino paga a través del contrato Domi Lease, que envía el dinero directo al propietario (la app no custodia) y registra el mes, la fecha y si fue a tiempo.
- **Opción 2, SINPE o transferencia:** el inquilino paga fuera de la app y sube el comprobante (archivo + hash). El propietario confirma firmando en el contrato, y el pago queda registrado en la cadena con la huella del comprobante.
- **Opción 3 (opcional), XML de la factura electrónica de Hacienda:** se sube el XML como comprobante; se leen la clave, el monto y la fecha, y queda ligado al mes.
- Estados de cada mes: `pendiente` → `pagada_a_tiempo` | `pagada_con_atraso` | `pendiente_confirmacion` | `vencida`.
- Si el propietario no confirma un pago externo real, el inquilino lo solicita con su comprobante y la plataforma decide.
- Un pago atrasado genera la multa pactada si el contrato la define.

### D. Reclamos: multas y arreglos

- Tipos:
  - `multa_atraso`: automática, según el contrato.
  - `arreglo`: lo abre cualquiera de las partes, con fotos, factura y monto. Ejemplos: el propietario cobra un daño, o el inquilino reporta una reparación que debe asumir el propietario.
  - `entrega`: lo abre el inquilino dentro del plazo de revisión cuando la vivienda no se entregó, no existe o no corresponde a lo mostrado en la app.
- Antes de llegar a la otra parte, todo reclamo pasa los checks de verificación (cláusula en el contrato, evidencia fechada por el servidor con hash, comparación con el inventario de entrada, factura o cotización, tope del depósito). Detalle en arquitectura.md, sección 4.
- Resolución:
  - Aceptar y pagar ahora: USDC directo o SINPE con comprobante.
  - Aceptar el descuento del depósito: se aplica al liberar.
  - Disputar: decide la plataforma.
  - Sin respuesta en 7 días: pasa a la plataforma.
- Reglas:
  - La suma de descuentos aceptados o decididos nunca supera el depósito.
  - El depósito no se reduce a mitad del contrato: los descuentos se aplican al liberar.

### E. Fin del contrato

1. Inventario de salida: fotos comparadas con las de entrada.
2. El propietario puede proponer un descuento final con evidencia (mismo mecanismo de reclamo).
3. Liberación:
   - Sin reclamos pendientes al vencer el plazo: devolución automática del 100% al inquilino.
   - Con descuentos aceptados: reparto firmado por las dos partes.
   - Con reclamo pendiente: se espera la aceptación o la decisión de la plataforma y luego se reparte.
4. Quien recibe puede retirar en efectivo con MoneyGram, o quedarse con el USDC.
5. (P1) Rendimiento del depósito simulado (70% inquilino / 30% plataforma), mostrado al liberar.

### F. Historial y certificado

"X de Y pagos a tiempo", reclamos resueltos y depósito devuelto, leído del contrato Domi Lease. Distingue el origen de cada pago: pagado en la app, confirmado por el propietario o confirmado por la plataforma. Se comparte por enlace público sin datos sensibles.

## 5. Rampas

### MoonPay (tarjeta)

- En sandbox solo hay XLM en Stellar testnet (`xlm`); `usdc_xlm` existe solo en producción.
- Flujo en sandbox: widget → compra de XLM a la billetera del inquilino → la app convierte a USDC de prueba (path payment en el DEX de testnet o, si no hay liquidez, envío del equivalente desde una cuenta "treasury" de la app).
- El sandbox entrega ~1/100 del monto cotizado: calcular con el monto cotizado.
- Tarjeta de prueba 4242 4242 4242 4242, CVC 123, vencimiento 12/2030, con dirección de EE. UU. o el Reino Unido.
- La billetera debe tener XLM antes de comprar (Friendbot o patrocinio).
- Claves solo en el servidor; firmar la URL del widget en el backend.
- En producción usar `usdc_xlm` (configuración por entorno).

### MoneyGram Ramps (efectivo), camino WIDGET

No mezclar con el camino legacy SEP-10/SEP-24.

- Sesión: `POST https://playground.xramps.moneygram.com/api/v1/sessions` con `ramps_sk_*` (solo en el servidor), `chain: "stellar"` y `walletAddress` del inquilino.
- Widget con el SDK (`createRamps`) y `ramps_pk_*`.
- El USDC llega a la billetera del cliente (no se puede mandar a otra dirección); después el inquilino firma el depósito al escrow.
- USDC de testnet: emisor `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`. El escrow usa el mismo activo.
- Estado vía `GET /v1/transactions/{id}/status` o webhooks.
- Límites: entrada 5–950 USDC, salida 5–2.500 USDC.

### General

- Plan B: mocks de ambos widgets detrás de un feature flag si no llegan las claves de sandbox.
- Siempre mostrar la comisión estimada antes de pagar.

## 6. Arquitectura base

- **Proyectos:** `apps/app` (aplicación con sesión), `apps/backend` (API y worker) y `apps/landing` (sitio público), en un solo repo (ver arquitectura.md, sección 9).
- **Cliente (`app` y `landing`):** Next.js (App Router) + TypeScript + Tailwind. Toda firma ocurre en el cliente; el backend nunca tiene llaves privadas de usuarios. (Billetera: ver arquitectura.md.)
- **Backend:** Hono (TypeScript) en Vercel, con Drizzle como ORM, organizado por módulos: `properties`, `leases`, `invitations`, `rent`, `claims`, `escrow`, `ramps`, `worker`. Vercel Cron cada hora para plazos, atrasos y liberaciones.
- **Contratos:** escrow de Trustless Work para el depósito y contrato propio Domi Lease para acuerdo, rentas, evidencia e historial (ver arquitectura.md).
- **Datos:** Supabase Postgres (+ RLS por rol) accedido solo desde el backend con Drizzle, y Supabase Storage (fotos, comprobantes, facturas; guardar SHA-256).
- **Externos:** Stellar testnet (Horizon/RPC), Trustless Work, Cavos, MoonPay sandbox, MoneyGram playground, tipo de cambio BCCR (o un valor fijo configurable en testnet).

### Modelo de datos sugerido

- `users` (nombre, cédula/DIMEX, wallet) — sin rol fijo: el rol sale de cada alquiler
- `properties` (anfitrión, nombre, dirección provincia/cantón/distrito)
- `property_photos` (property, archivo, orden) — fotos del apartamento, sin valor de prueba
- `leases` (property, anfitrión, inquilino (vacío hasta aceptar la invitación), renta, moneda, depósito, fechas, plazo de reclamo, plazo de revisión, fecha de entrega de llaves, regla de multa, estado, escrow_id, cuenta de liquidación)
- `invitations` (lease, token (solo se guarda su hash), vence_en, usada_en, usada_por, anulada_en)
- `inventory_items` (lease, espacio, fase entrada/salida, archivo, hash, subido_en del servidor, es_anexo, subido_por)
- `rent_payments` (lease, mes, método usdc|xlm|sinpe|xml, tx_hash o archivo+hash, monto, estado, confirmado_por)
- `payment_receipts` (rent_payment o claim, archivo, hash, subido_en del servidor, subido_por, confirmado_por)
- `claims` (lease, tipo multa_atraso|arreglo|entrega, creado_por, monto, estado, resolución: pagado_ahora|descuento_deposito|plataforma, decisión, motivo_hash)
- `claim_evidence` (claim, archivo, hash, subido_en del servidor, subido_por)
- `ramp_orders` (proveedor, sesión, estado, montos)
- `escrow_events` (tipo, tx_hash, monto)

### Estados del alquiler

`borrador` → `invitado` → `aceptado` → `depositado` → `en_revision_entrada` → `activo` → `finalizado` → `en_reclamo` (opcional) → `liberado`

Desde `en_revision_entrada` también puede pasar a `cancelado`, con el depósito devuelto al inquilino.

## 7. Prioridades

- **P0 (producto mínimo, tiene que funcionar completo):** flujos A, B (con "ya tengo USDC" y la revisión de entrada), C (USDC por el contrato + comprobante SINPE confirmado en la cadena), D (arreglo + multa + disputa), E (liberación automática y con descuento).
- **P1:** MoonPay y MoneyGram reales en sandbox, XML de Hacienda, certificado compartible, rendimiento simulado, notificaciones por correo.
- **Fuera de alcance:** seguro o garantía de alquiler, puntaje crediticio, contrato legal completo, app móvil nativa, mainnet.

## 8. Reglas de ingeniería

- Secretos solo en `.env.local`, con `.env.example` al día. Nunca claves secretas en el cliente.
- Pruebas obligatorias:
  - descuentos ≤ depósito;
  - liberación tras el plazo;
  - solo el mediador resuelve disputas;
  - la llave de mediación es distinta de las llaves operativas (worker, admin, patrocinadora), y la llave del worker no puede repartir;
  - un reparto de mediación sin solicitud de una parte, evidencia y motivo registrado se rechaza;
  - la devolución automática solo ocurre sin reclamos al vencer el plazo y solo al inquilino;
  - una multa sin cláusula en el contrato, o por encima de lo pactado, se rechaza;
  - un cobro por un daño ya anotado en el inventario de entrada se rechaza;
  - el reclamo de `entrega` devuelve el 100% al inquilino solo con la aceptación del propietario o la decisión del mediador;
  - un pago externo solo queda registrado con la firma del propietario o una decisión de la plataforma;
  - nadie mueve fondos fuera de las reglas;
  - verificación de pagos de renta (monto, destino, mes).
- Modo de pruebas: plazos en minutos, botón "adelantar tiempo" y `npm run seed:demo` con datos ticos.
- Primero el P0 completo en testnet, después pulir.
- Sin estimaciones de tiempo en planes ni tareas.
- Primero el producto; el guion del demo y el pitch se preparan cuando esté terminado.
