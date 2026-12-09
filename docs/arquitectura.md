# Arquitectura — Domi

Decisiones acordadas antes de escribir código. El contexto completo del producto está en [contexto.md](contexto.md).

> Estado: diseño acordado y en construcción (ver [plan.md](plan.md)). Resultados de las pruebas en testnet en la sección 10.

## 1. Resumen de decisiones

| Tema | Decisión |
|---|---|
| Backend | **Hono** en Vercel, con **Drizzle** como ORM sobre Supabase Postgres. Solo el backend toca la base de datos. |
| Repositorio | **Un solo repo** con tres proyectos en `apps/`: `app` (frontend), `backend` (API y worker) y `landing` (sitio público), más el contrato propio en `contracts/` y código compartido en `packages/` (sección 9). |
| Escrow | **Trustless Work V2**, escrow `single-release`, uno por alquiler (además da acceso a un premio extra). |
| Contrato propio | **Domi Lease** (Rust, Soroban): acuerdo, rentas, pagos externos confirmados, evidencia, multas e historial (sección 5). No toca el depósito. |
| Activo | USDC de testnet, emisor `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` (recomendado por Trustless Work, el mismo de MoneyGram). |
| Reparto del depósito | Lo firma una **cuenta de liquidación multifirma** por alquiler: los dos juntos, o la plataforma como mediadora con su llave de mediación. |
| Mediación | **La plataforma es la mediadora**, neutral, con una llave de mediación separada de las operativas. **Nunca mueve el depósito por iniciativa propia**: solo con la autorización de las dos partes o por la solicitud con pruebas de una de ellas (sección 3). |
| Billetera web2 | **Cavos** (`@cavos/kit`): cuenta clásica `G…`, registro con correo o Google, reservas y comisiones patrocinadas, `signXdr` para firmar XDR externo, recuperación de cuenta. |
| Billetera cripto | **Freighter** (Stellar Wallets Kit) para quien ya tiene billetera. |
| Descartado | Passkey Kit / Smart Account Kit (cuentas `C…`): las rampas no depositan directo a `C…` y Trustless Work no confirma roles con `C…`. Escrow propio: lo hace Trustless Work. |
| Acceso | **Sin marketplace.** El anfitrión registra el apartamento, crea el alquiler e invita al inquilino con un enlace o QR de un solo uso. El rol es por alquiler: una persona puede ser anfitrión de uno e inquilino de otro. |
| Plazos | Viven en la app (Supabase + worker). Por eso "adelantar tiempo" (modo de pruebas) funciona en todo el flujo. |
| Principio | La lógica de la app manda; los proveedores se adaptan a ella. Primero el producto; demo y pitch después. |

## 2. Vista general

```mermaid
flowchart TB
  subgraph Clientes["Clientes en el navegador"]
    P[Propietario]
    I[Inquilino]
    M["Mediador<br/>(plataforma)"]
    W["Billetera Cavos o Freighter<br/>toda firma ocurre aquí"]
  end

  LD["landing<br/>sitio público y certificado"]
  APP["app<br/>pantallas con sesión"]

  subgraph Vercel["backend en Vercel"]
    L["Alquileres<br/>contrato, inventario"]
    R["Rentas<br/>contrato o SINPE"]
    C["Reclamos<br/>multas y arreglos"]
    E["Escrow<br/>arma XDR, no firma"]
    RA["Rampas<br/>sesiones y webhooks"]
    WK["Worker<br/>cron: plazos y cierre"]
  end

  SB[("Supabase<br/>Postgres + Storage")]
  TW["Trustless Work<br/>escrow del depósito"]
  DL["Domi Lease<br/>contrato propio"]
  EXT["MoonPay<br/>tipo de cambio BCCR"]

  Clientes --> APP
  Clientes --> LD
  APP -->|HTTPS| Vercel
  LD -->|HTTPS| Vercel
  Vercel --> SB
  Vercel --> TW
  Vercel --> DL
  Vercel --> EXT
```

- El backend **nunca** tiene llaves privadas de usuarios. Arma transacciones (XDR), el usuario las firma en su billetera y el backend las envía.
- El backend sí tiene llaves **de servicio** de la plataforma: la patrocinadora y el `releaseSigner` (worker). Ninguna de las dos puede repartir el depósito.
- La **llave de mediación** de la plataforma no la usa el backend ni ningún proceso automático: la usa una persona desde el panel de mediación.
- La cuenta `admin` de Trustless Work es un requisito técnico para crear escrows. No se usa; se guarda sin tocar.

## 3. El escrow y sus roles

Un escrow `single-release` de Trustless Work por alquiler:

| Rol | Quién | Qué puede hacer |
|---|---|---|
| `receiver` | Inquilino | Recibe la devolución. |
| `serviceProvider` | Propietario | Abrir disputa. |
| `approver` + `releaseSigner` | Llave de servicio de la plataforma (worker) | Aprobar y liberar el **100% solo al inquilino**. Abrir la disputa técnica de liquidación. |
| `disputeResolver` | Cuenta de liquidación del alquiler | Repartir el saldo. |
| `platform` | Cuenta de la plataforma | Comisión de plataforma: **0%**. |
| `admin` | Llave de la plataforma guardada sin uso | Requisito técnico. No debe poder cambiar roles tras el depósito (prueba pendiente). |

El que fondea no necesita rol: el inquilino firma `fund` desde su billetera.

### Cuenta de liquidación (multifirma)

Una cuenta clásica de Stellar creada por la plataforma para cada alquiler:

| Firmante | Peso |
|---|---|
| Plataforma (llave de mediación) | 2 |
| Inquilino | 1 |
| Propietario | 1 |
| Llave maestra de la cuenta | 0 (desactivada) |
| **Umbral** | **2** |

Un reparto vale solo si **firman inquilino y propietario juntos**, o si **firma la plataforma como mediadora**. La llave del worker y las demás llaves operativas no son firmantes: no pueden repartir.

### La plataforma como mediadora

**Principio: la plataforma nunca mueve el depósito por iniciativa propia. Siempre hay una persona que lo pide.** Hay tres formas:

1. **Autorización de las dos partes:** firman ellas mismas. La plataforma no interviene; solo arma la transacción y se cierra el escrow.
2. **Solicitud con pruebas de una parte:** reclamo disputado o sin respuesta, reclamo de `entrega`, estafa o injusticia, o una parte que no firma un reparto que ya había aceptado. Solo entonces la plataforma revisa y decide.
3. **Devolución automática del 100% al inquilino al final, sin reclamos:** la autorizan las dos partes desde el inicio, porque está escrita en las reglas que aceptan ("si al vencer el plazo de reclamo no hay reclamos, el depósito vuelve al inquilino"). La plataforma solo cumple lo firmado.

| Movimiento | Quién lo pide | Qué hace la plataforma |
|---|---|---|
| Depósito al escrow | El inquilino, con su firma | Nada |
| Devolución del 100% al final sin reclamos | Las dos partes, al aceptar las reglas | El worker ejecuta `release-funds` (solo al inquilino) |
| Reparto acordado al final (con descuentos aceptados) | Las dos partes, firmando juntas | Nada; solo arma la transacción |
| Reclamo disputado o sin respuesta en 7 días | La parte que reclamó, con pruebas | Revisa y decide como mediadora |
| Reclamo de `entrega` | El inquilino, con pruebas | Revisa y decide como mediadora |
| Estafa o injusticia | La víctima, con su solicitud y pruebas | Si se comprueba, actúa a favor de la víctima |
| Una parte no firma un reparto que ya aceptó | La otra parte; la aceptación registrada es la prueba | Firma el reparto ya acordado |

**Salvaguardas para que la neutralidad sea verificable** (en la cadena la llave de mediación sí podría repartir sola, así que la garantía son estas reglas y la transparencia):

1. **Llave separada:** distinta de la del worker, la admin y la patrocinadora. La usa una persona desde el panel de mediación, nunca un proceso automático. Comprometer el servidor no permite repartir.
2. **Nunca sin caso abierto:** solo actúa sobre una solicitud con evidencia.
3. **"Comprobado" bien definido:** la evidencia debe cumplir los checks de verificación de la sección 4. Sin eso, no se actúa.
4. **Decisión escrita:** el motivo y la lista de pruebas se guardan con su hash. El resumen y el hash van en el motivo de la disputa de Trustless Work (hasta 500 caracteres) y en Domi Lease, así que quedan registrados en la cadena.
5. **Aviso previo:** las dos partes ven la decisión y tienen un plazo para responder o aportar pruebas antes de que se firme.
6. **Solo entre las partes:** la plataforma solo arma repartos entre inquilino y propietario. Cualquiera puede comprobar en la cadena que el dinero nunca fue a otra dirección.
7. **Firmantes visibles:** la app muestra los firmantes reales de la cuenta de liquidación, leídos de la cadena.

### Restricciones de Trustless Work que dan forma al diseño

- `release-funds` entrega **todo** el monto al `receiver`. No hay liberación parcial.
- Solo se reparte con `resolve-dispute`, que exige que el escrow esté en disputa, lo firma el `disputeResolver` y la suma de `distributions` debe ser **igual al saldo completo**.
- No hay liberación por tiempo: alguien con `releaseSigner` siempre firma.
- Cada liberación o reparto cobra **0,3%** de protocolo.
- Todos los endpoints devuelven XDR sin firmar; se envía firmado a `/stellar/send-transaction`.
- El XDR de `resolve-dispute` vence en minutos. Como las dos partes firman en momentos distintos, el backend le pone un plazo de 7 días (solo cambia el límite de tiempo del sobre, sin tocar los datos de Soroban ni la comisión) antes de que nadie firme. Probado en testnet con `npm run testnet:settlement -w @domi/backend`.

## 4. Flujo de un alquiler

```mermaid
flowchart TD
  A["Anfitrión registra el apartamento<br/>y crea el alquiler: reglas, plazos"] --> B["Inquilino abre el enlace o QR<br/>entra con correo/Google o Freighter"]
  B --> C{"¿Tiene dólares<br/>digitales?"}
  C -- No --> D["Compra con tarjeta<br/>o en efectivo"]
  C -- Sí --> E
  D --> E["Acepta las reglas y<br/>firma el depósito al escrow"]
  E --> F["Anfitrión entrega llaves y<br/>sube inventario de entrada"]
  F --> G{"Revisión del<br/>inquilino"}
  G -- "Todo bien o<br/>detalles anotados" --> H["Contrato activo"]
  G -- "Casa no entregada<br/>o distinta" --> X{"¿Anfitrión<br/>acepta?"}
  X -- Sí --> XR["Devolución del 100%<br/>al inquilino · cancelado"]
  X -- No --> XP{"Plataforma<br/>revisa pruebas"}
  XP -- "Inquilino<br/>tiene razón" --> XR
  XP -- No --> H
  H --> R["Renta mensual<br/>por el contrato o SINPE confirmado"]
  H --> M["Reclamo con pruebas<br/>multa o arreglo"]
  M --> NN{"Respuesta de<br/>la otra parte"}
  NN -- "Paga ya" --> PY["Pago directo<br/>depósito intacto"]
  NN -- "Descontar" --> DLD["Descuento anotado<br/>para el final"]
  NN -- "Disputa o<br/>7 días sin respuesta" --> PD["Plataforma decide<br/>con pruebas"]
  PD --> DLD
  H --> Z["Fin del contrato<br/>inventario de salida"]
  Z --> Q{"¿Cómo<br/>cierra?"}
  Q -- "Sin reclamos" --> AU["Devolución automática<br/>100% al inquilino"]
  Q -- "Descuentos<br/>aceptados" --> SP["Reparto firmado<br/>por ambas partes"]
  Q -- "Disputa<br/>pendiente" --> PF["Plataforma decide<br/>y firma el reparto"]
  AU --> L["Liberado · retiro en efectivo<br/>o se queda en dólares digitales"]
  SP --> L
  PF --> L
```

### Caminos del dinero del depósito

```mermaid
flowchart LR
  I["Inquilino<br/>firma el depósito"] --> E["Escrow<br/>Trustless Work · USDC"]
  E -->|release-funds| A["Devolver el 100%<br/>solo al inquilino<br/>lo firma el worker"]
  E -->|dispute + resolve-dispute| B["Repartir el saldo<br/>inquilino y propietario<br/>firman ambos o la plataforma<br/>como mediadora, con pruebas"]
```

**Durante el contrato no se mueve nada del escrow.** El escrow se reparte **una sola vez, al final** (o al cancelar en la revisión de entrada):

- Un reparto en Trustless Work distribuye todo el saldo y cierra el escrow, así que no se puede "sacar una parte" a mitad del contrato.
- El depósito es la garantía del propietario durante todo el contrato.

**Principio de neutralidad:** la plata entra al escrow y nadie la toca hasta que se cumplan las reglas que aceptaron las dos partes. Ninguna parte cobra con solo decirlo: el propietario necesita evidencia verificada para descontar y el inquilino necesita evidencia verificada para recuperar el depósito antes de tiempo. Si no se ponen de acuerdo, decide la plataforma como mediadora, siempre a solicitud de una de las partes.

### Revisión de entrada (protege al inquilino)

El depósito entra al escrow **antes** de la entrega de llaves. El propietario ve la plata bloqueada y sabe que el inquilino va en serio; el inquilino sabe que el propietario no la puede tocar.

1. El propietario marca "entregué las llaves" en la app y sube el **inventario de entrada**: fotos por espacio.
2. El inquilino tiene un **plazo de revisión** (por defecto 3 días, configurable; minutos en el modo de pruebas) para confirmar que la vivienda coincide con lo mostrado en la app y con el inventario de entrada, o para reportar un problema con sus propias fotos.
3. El primer mes de renta se paga después de confirmar la entrada o de vencer el plazo sin reportes.

| Lo que reporta el inquilino | Qué pasa |
|---|---|
| Confirma, o no reporta nada al vencer el plazo | El inventario de entrada queda aceptado y el alquiler pasa a `activo`. |
| Detalles: algo dañado o falta algo del inventario | Se agrega como **anexo** al inventario de entrada (estado previo), así que no se le puede cobrar al salir. El inventario original no se edita. El propietario puede repararlo o reponerlo. El alquiler sigue. |
| Problema grave: no le entregaron las llaves, la vivienda no existe, es muy distinta a lo mostrado en la app o no se puede habitar | Reclamo de `entrega`. Si el propietario lo acepta, el worker libera el 100% al inquilino (`release-funds`). Si lo disputa, o no responde en 7 días, decide la plataforma: el mediador firma su decisión con el hash del motivo en Domi Lease (`record_claim_decision`); si le da la razón al inquilino, el worker libera el 100% al inquilino (sin abrir una disputa en Trustless Work, porque la devolución anticipada solo puede ir al inquilino); si no, el alquiler pasa a `activo`. Con la devolución, el worker registra el destino del depósito en Domi Lease y el alquiler queda `cancelado`. |

- El inquilino no puede usar este reclamo para recuperar el depósito y quedarse: exige evidencia del plazo de revisión, y sin la aceptación del propietario lo decide una persona de la plataforma, con pruebas, nunca un proceso automático.
- La devolución anticipada solo puede ir al inquilino.
- Límite: Domi protege el depósito. La renta va directo al propietario y no pasa por el escrow; por eso el primer mes se paga hasta confirmar la entrada.

### Verificación de reclamos (protege a las dos partes)

Antes de que un reclamo llegue a la otra parte, la app revisa:

- **Base en el contrato:** una multa existe solo si su cláusula está en las reglas aceptadas, y el monto no puede pasar lo pactado. La multa por atraso sale del registro de rentas; nadie la escribe a mano.
- **Evidencia fechada por el servidor:** fotos y videos con la fecha y hora del servidor al subirlos (no la del dispositivo) y su SHA-256 guardado en ese momento y registrado en Domi Lease. Se prefiere abrir la cámara del navegador, pero en una app web no se puede garantizar que la foto no venga de la galería.
- **Comparación con la entrada:** un cobro por daño debe señalar un espacio del inventario. La app muestra lado a lado la foto de entrada y la de salida; si el daño ya estaba anotado en la entrada, el cobro se rechaza.
- **Monto respaldado:** un arreglo lleva factura electrónica de Hacienda (se leen clave, monto y fecha) o una cotización.
- **Desgaste normal:** la plantilla de reglas lista lo que no se cobra (por ejemplo, pintura gastada por el uso o desgaste normal de pisos) y la plataforma lo aplica.
- **Tope:** la suma de descuentos nunca supera el depósito.
- **Plazos:** los reclamos de salida se abren solo dentro del plazo de reclamo y los de entrega solo dentro del plazo de revisión.

La otra parte siempre ve la evidencia completa y puede aceptar o disputar.

### Imágenes y comprobantes

Hay cuatro tipos de archivos, separados entre sí:

| Tipo | Quién lo sube | Cuándo | Para qué | Quién lo valida |
|---|---|---|---|---|
| **Fotos del apartamento** | Propietario | Al registrar el apartamento | Mostrar cómo es la vivienda al inquilino invitado. Libres; no sirven como prueba de estado. | — |
| **Inventario de entrada** | Propietario | Al entregar las llaves | Estado de entrada por espacio (sala, cocina, cuartos, baños), con notas. Es la base para comparar daños al final. | El inquilino, en la revisión de entrada |
| **Fotos de reclamos** | Inquilino o propietario | Al abrir o responder un reclamo | Prueba de un daño, un arreglo o una entrega fallida. Incluye las fotos del inventario de salida. | La otra parte; la plataforma si hay disputa |
| **Comprobantes de pago externo** | Quien pagó (normalmente el inquilino) | Al pagar una renta o una multa fuera de la app | Prueba de pago por SINPE, transferencia o factura de Hacienda (XML) | Quien recibió (normalmente el propietario), firmando en Domi Lease |

Reglas para todos los tipos salvo las fotos del apartamento:

- Fecha y hora del servidor al subirlos, y SHA-256 guardado en ese momento.
- No se editan. Mientras el inventario de entrada esté abierto (antes de registrar las llaves), el anfitrión puede **quitar** un elemento cargado por error; al cerrarlo queda inmutable. El inventario de entrada solo admite **anexos** del inquilino durante la revisión de entrada.
- Durante el alquiler `activo`, anfitrión e inquilino pueden abrir un **reporte** (problema en la vivienda, con fotos). No mueve dinero: la otra parte lo confirma o lo disputa. El cobro por daño (`arreglo`) y la multa siguen siendo del anfitrión.
- Los archivos y datos personales van en Supabase Storage; en la cadena solo el hash.

### Reclamos durante el contrato

Cuando se acepta una multa o un arreglo, el inquilino elige:

1. **Pagar ya**: USDC directo al propietario o SINPE con comprobante. El depósito no se toca.
2. **Descontar del depósito**: la app lo anota como aceptado y se cobra en el reparto final. La app valida que la suma de descuentos nunca supere el depósito; el escrow además exige que el reparto sume exactamente el saldo.
3. **Disputar**: decide la plataforma.
4. **Sin respuesta en 7 días**: pasa a la plataforma.

Ejemplo: depósito de US$450, multa de US$30 descontada en marzo y otra de US$20 en junio. Al final: US$400 al inquilino y US$50 al propietario, menos el 0,3% de protocolo.

### Fin del contrato

| Situación | Qué pasa |
|---|---|
| Sin descuentos ni reclamos pendientes al vencer el plazo | El worker aprueba y libera: el inquilino recibe el 100% menos 0,3%. Automático, porque las dos partes lo autorizaron al aceptar las reglas. |
| Con descuentos aceptados o decididos | El worker abre la disputa técnica ("liquidación final") y arma el reparto. Inquilino y propietario lo firman cada uno cuando quieran dentro de 7 días; el backend junta las dos firmas y lo envía con fee-bump. Si alguno no firma a tiempo, la parte que firmó puede solicitarlo y la plataforma firma el mismo reparto ya aceptado. Después el worker registra el reparto en Domi Lease (`record_deposit_outcome`) y el alquiler queda `liberado`. |
| Con reclamo pendiente | Se espera la decisión de la plataforma como mediadora y luego se sigue como en la fila anterior. |

**Garantías explícitas:**

- La llave del worker solo puede devolver el depósito **al inquilino**. Nunca a la plataforma ni al propietario, y nunca puede repartir.
- La llave de mediación solo se usa a solicitud de una parte, con pruebas y con las salvaguardas de la sección 3.

## 5. Contratos

| Contrato | De quién | Para qué |
|---|---|---|
| Escrow de Trustless Work | Existente | Guarda el depósito de cada alquiler hasta el final |
| USDC y XLM (contratos de los tokens, SAC) | Existentes | Las dos monedas de la app: cada alquiler elige una para la renta y el depósito |
| **Domi Lease** | **Propio** (Rust, Soroban) | Acuerdo, rentas, pagos externos, evidencia, multas e historial |

Un contrato es un programa publicado en Stellar; cada acción es una **función** de ese programa. Domi Lease es un solo contrato porque todas sus funciones comparten los datos del alquiler. Debe estar muy bien construido: pruebas completas, control de autorización en cada función y nada de datos personales.

### Funciones de Domi Lease

| Función | Quién la usa | Qué hace |
|---|---|---|
| Registrar el acuerdo | Propietario e inquilino (los dos firman, en dos pasos: el propietario propone y el inquilino acepta con el mismo hash) | Guarda el resumen de las reglas: renta, depósito, día de pago, multas pactadas y plazos, más el hash del documento completo |
| Pagar renta en la app | Inquilino | Envía la renta en la moneda del alquiler (USDC o XLM) directo al propietario y registra el mes, la fecha y si fue a tiempo |
| Confirmar pago externo | Propietario | Registra "recibí la renta de este mes" por SINPE o transferencia, con el hash del comprobante |
| Registrar decisión | Plataforma (llave de mediación, solo con solicitud y pruebas) | Registra un pago externo que el propietario no confirmó, o la decisión sobre un reclamo, con el hash del motivo |
| Registrar evidencia | Inquilino o propietario | Guarda el hash del inventario de entrada y de salida, y de las fotos de reclamos |
| Registrar destino del depósito | Operador (llave del worker) | Al liberar el escrow, registra una sola vez cuánto volvió al inquilino y cuánto fue al propietario, con la dirección del escrow para verificarlo |
| Calcular multa por atraso | El contrato, con sus propios datos | Aplica la multa pactada cuando un pago llega tarde |
| Consultar historial | Cualquiera | "11 de 12 pagos a tiempo, depósito devuelto": la base del certificado |

### Historial de pagos en la cadena

| Forma de pago | Cómo llega a la cadena | Quién lo respalda |
|---|---|---|
| En la app (USDC o XLM) | Pago a través de Domi Lease | La red: el pago existe |
| Externo (SINPE, transferencia) | El propietario confirma firmando en Domi Lease, con el hash del comprobante | El propietario, que recibió el dinero |
| Externo sin confirmar | El inquilino lo solicita con su comprobante; la plataforma revisa y registra su decisión | La plataforma, con pruebas |

- El certificado muestra el origen de cada pago, así que nadie puede inflar su historial.
- La app no puede verificar un SINPE por su cuenta (no tiene acceso a los bancos); lo que garantiza la cadena es que el registro y el comprobante no se cambian después.
- Monedas: solo USDC y XLM. No hay depósitos ni rentas en colones dentro de la app; los colones solo se muestran como equivalente o se pagan por SINPE fuera de la app y se confirman. Trustless Work acepta escrows en XLM (probado en testnet: desplegar, fondear y liberar).
- El modo de pruebas no cambia el reloj de la cadena: los plazos de revisión, reclamos y liberación viven fuera de la cadena, y un pago atrasado se muestra pagando un mes ya vencido.
- Se **registra**, no se tokeniza: un pago de renta no se transfiere. (Opcional después: certificado de buen inquilino como token no transferible.)

### Guardián del reparto (descartado)

Se pensó como un contrato propio que reemplazara a la cuenta multifirma como `disputeResolver`. Trustless Work solo acepta direcciones `G…` en ese rol (sección 10, prueba 6), así que se mantiene la multifirma.

## 6. Billeteras y onboarding

### Usuario web2 (Cavos)

1. Abre el enlace de invitación o escanea el código QR.
2. Se registra con correo o Google. Cavos crea su cuenta `G…` (`create()`), patrocinada por el relayer: queda con 0 XLM.
3. Se activa la trustline de USDC (`addTrustline`).
4. Firma lo que haga falta con `signXdr` (o `invokeContract` para Domi Lease); el backend envía la transacción.

El usuario nunca crea, instala ni fondea una billetera. Cavos es gratis hasta 1.000 billeteras.

### Usuario con billetera

Elige "Ya tengo billetera" y conecta Freighter.

### Plan B si Cavos no patrocina la trustline

Una sola transacción de **reservas patrocinadas**, firmada por la cuenta patrocinadora de la plataforma (servidor) y por el usuario (navegador):

1. `beginSponsoringFutureReserves` (plataforma)
2. `createAccount` con 0 XLM (plataforma)
3. `changeTrust` USDC (usuario)
4. `endSponsoringFutureReserves` (usuario)

Costo: 1,5 XLM bloqueados por usuario (1 por la cuenta y 0,5 por la trustline), recuperables. Las comisiones posteriores se cubren con fee-bump.

## 7. Rampas

- **MoonPay (tarjeta):** única rampa por ahora. En sandbox solo entrega XLM. Si el alquiler es en USDC, el usuario firma un path payment XLM→USDC en el DEX de testnet hacia su propia billetera (hay liquidez; la cuenta treasury queda como respaldo no implementado). En producción se usa `usdc_xlm`.
- **MoneyGram (efectivo):** fuera por ahora.
- MoonPay deposita en una cuenta `G…`, una razón más para no usar cuentas `C…`.
- Siempre se muestra la comisión estimada antes de pagar.
- Plan B: mocks detrás de un feature flag.

## 8. Worker y cron

- **Cron (Vercel):** llama al worker cada hora.
- **Worker (código nuestro):**
  1. Marca rentas vencidas (más los días de gracia) y aplica la multa por atraso si el contrato la define.
  2. Al vencer el plazo de revisión de entrada sin reportes: da el inventario de entrada por aceptado y pasa el alquiler a `activo`.
  3. Pasa a la plataforma los reclamos sin respuesta tras 7 días.
  4. Al vencer el plazo de reclamos: libera el 100% o prepara el reparto final.
- **Modo de pruebas:** "adelantar tiempo" mueve el reloj de la app y ejecuta el worker al instante. El desfase se guarda en la base para que valga en todas las instancias de Vercel; la red sigue con su hora real.
- Las rentas e invitaciones vencidas no las marca el worker: su estado se calcula al leerlas. Los reclamos sin respuesta pasan a `en_mediacion` y el alquiler terminado con reclamos abiertos pasa a `en_reclamo`.
- En el plan Hobby de Vercel un cron corre como máximo una vez al día; para cada hora hace falta el plan Pro. En el modo de pruebas no importa, porque "adelantar tiempo" corre el worker.

## 9. Estructura del repositorio

Un solo repo (`domi`) con tres proyectos separados por responsabilidad dentro de `apps/`, más el contrato y el código compartido. Todo cambia, se revisa y se prueba en un mismo lugar. Cada proyecto se despliega en Vercel por separado (mismo repo, distinta carpeta raíz); el contrato se despliega aparte con un script.

```
domi/
├── apps/
│   ├── app/                ← aplicación con sesión (Next.js): pantallas, panel de mediación, billeteras
│   ├── backend/            ← API y worker (TypeScript): rutas, integraciones, cron
│   └── landing/            ← sitio público (Next.js): inicio, cómo funciona, certificado público
├── contracts/
│   └── lease/              ← contrato Domi Lease (Rust, Soroban), con sus pruebas
├── packages/
│   ├── domain/             ← reglas del negocio compartidas, sin dependencias externas
│   └── lease-client/       ← cliente TypeScript generado del contrato
├── supabase/migrations/    ← base de datos
├── scripts/                ← pruebas en testnet, desplegar el contrato, crear cuentas, datos de prueba
└── docs/
```

| Proyecto | Responsabilidad | Habla con |
|---|---|---|
| `app` | Pantallas con sesión. Hace firmar al usuario en su billetera (Cavos o Freighter). | `backend` por HTTP |
| `backend` | Arma y envía transacciones, guarda datos, aplica las reglas, corre el worker. Nunca tiene llaves de usuarios. | Supabase, Trustless Work, Domi Lease, Stellar, rampas, BCCR |
| `landing` | Sitio público y certificado de buen inquilino. | `backend` (lectura del historial) |

- **`packages/domain`** guarda las reglas como código puro (descuentos ≤ depósito, plazos, estados, multas, quién mueve el depósito). El `backend` las aplica y la `app` las usa para validar en pantalla: las mismas reglas en los dos lados.
- **`packages/lease-client`** se genera con Stellar CLI a partir del contrato; `backend` y `app` llaman sus funciones como funciones normales. Se regenera cada vez que cambia el contrato.
- Los proyectos se enlazan con **workspaces** del gestor de paquetes, así comparten `packages/` sin publicarlos.
- Al estar separados, `app` y `landing` llaman al `backend` en otro dominio: hay que configurar CORS y el manejo de sesión entre dominios.

| Parte | Herramienta |
|---|---|
| app y landing | Next.js, TypeScript, Tailwind |
| backend | **Hono** (TypeScript) en Vercel + Vercel Cron; validación de entrada con esquemas y cliente con tipos para la `app` |
| Base de datos desde el backend | **Drizzle** (ORM) sobre Postgres de Supabase, por el pooler de conexiones; transacciones para escrituras que van juntas. `supabase-js` solo para Storage. |
| Contrato | Rust con `soroban-sdk` y Stellar CLI |
| Pruebas | Vitest (domain, backend), pruebas de navegador (app), pruebas en Rust (contrato) |
| Base de datos | Supabase, con migraciones en el repo |
| Monorepo | Workspaces (npm o pnpm) |
| Revisión automática | GitHub Actions: pruebas de todos los proyectos y del contrato en cada cambio |
| Secretos | `.env.local` fuera de git y `.env.example` en el repo; las llaves de la plataforma solo en el `backend` |

## 10. Pruebas en testnet

Se corren con `npm run testnet:setup -w @domi/scripts` (cuentas, USDC y cuenta de liquidación multifirma) y luego `npm run testnet:escrow -w @domi/scripts`. Las de Cavos se corren en una página local con `npm run testnet:cavos -w @domi/scripts` (http://localhost:5173), donde el usuario entra con su correo. Necesitan `TRUSTLESS_WORK_API_KEY` y `NEXT_PUBLIC_CAVOS_APP_ID` en `.env.local`.

| # | Qué se probó | Resultado | Consecuencia |
|---|---|---|---|
| 1 | La cuenta multifirma como `disputeResolver`, con el XDR de varias firmas enviado por `/stellar/send-transaction` | **Pasa.** El inquilino solo (peso 1) es rechazado (`STELLAR_TX_BAD_AUTH`); inquilino + propietario (peso 2) reparten; la llave de mediación sola (peso 2) reparte. | Se mantiene la cuenta de liquidación multifirma tal como está diseñada. |
| 2 | El `admin` no puede cambiar el `receiver` después de fondear | **Pasa en la API:** antes de fondear el admin sí puede editar; después, cambiar el receptor es rechazado (`ESCROW_PROPERTIES_MISMATCH`) y el receptor sigue siendo el inquilino. No se probó llamando al contrato del escrow directo, sin la API. | Se aplica de todos modos el plan B: el `admin` es una llave que nadie usa. |
| 3 | `signXdr` de Cavos firma XDR de Trustless Work y de la cuenta de liquidación | **Pasa.** (a) El inquilino con Cavos firmó el fondeo de un escrow; como su cuenta tiene 0 XLM, la plataforma la envolvió en fee-bump y la envió por RPC. (b) Su firma de Cavos más la del propietario (peso 2) repartieron desde la cuenta multifirma, enviado por Trustless Work. | Se mantiene el diseño. Las transacciones de Trustless Work que firma un usuario de Cavos se envían con fee-bump de la plataforma por RPC. |
| 4 | Cavos patrocina la trustline de USDC | **Pasa.** La cuenta queda con 0 XLM, la trustline activa y 4 reservas patrocinadas. | No hace falta el plan B. |
| 5 | Cavos llama a un contrato (`invokeContract`) con comisiones patrocinadas | **Pasa** con una transferencia de USDC por su contrato: la comisión la pagó el relayer de Cavos y la cuenta siguió en 0 XLM. Repetida con Domi Lease (prueba 5b): la billetera de Cavos aceptó el acuerdo y pagó la renta en USDC con `invokeContract`; el alquiler quedó `Agreed` con 1 mes pagado a tiempo y la cuenta siguió en 0 XLM. | Se mantiene el diseño. |
| 6 | Un contrato (`C…`) como `disputeResolver` | **Falla.** La API exige una dirección `G…` (`roles.disputeResolvers must be a valid Stellar address (G... 56 chars)`). | **Sin guardián del reparto:** se mantiene la cuenta multifirma. |
| Extra | `/stellar/send-transaction` con fee-bump | **No se acepta** según la documentación (`STELLAR_TX_FEE_BUMP_REJECTED`); tampoco transacciones que llamen a contratos ajenos a Trustless Work (`STELLAR_TX_CONTRACT_NOT_ALLOWED`). | Cuando la plataforma pague la comisión con fee-bump, la transacción se envía directo por RPC. |

Lo aprendido de Cavos para la app:

- `Cavos.connect` recibe el objeto `auth` (`CavosAuth`), no solo la identidad: de ahí saca el token de inicio de sesión.
- El sitio debe estar en **allowed web origins** del panel de Cavos (también `http://localhost:<puerto>` para desarrollo).
- `@cavos/kit` usa `@stellar/stellar-sdk` 16: la app debe usar la misma versión, o los valores (`ScVal`) que arma no los reconoce el kit.
- El navegador necesita `Buffer` (paquete `buffer`) antes de cargar el kit.
- Cavos guarda la llave de control en el navegador. Un navegador nuevo queda en `needs-device-approval` y solo se aprueba con una passkey (`enrollPasskey`) o un código de recuperación (`setupRecovery`); la app debe ofrecer uno al crear la billetera.
- El vault de Cavos pide aprobación al usuario en llamadas a contratos y limita los pagos (USDC: 25 por transacción, 100 por día). Un depósito mayor a 25 USDC por `invokeContract` o `signXdr` puede pedir aprobación extra; hay que revisarlo con montos reales.

## 11. Referencias

- Trustless Work V2: https://docs.trustlesswork.com (MCP de la documentación: `https://docs.trustlesswork.com/trustless-work/~gitbook/mcp`)
- Cavos: https://docs.cavos.xyz/llms-full.txt
- Cuentas `C…` y rampas: https://developers.stellar.org/docs/build/guides/transactions/send-and-receive-c-accounts
- Reservas patrocinadas y fee-bump: https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship
