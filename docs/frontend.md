# Conectar la app (frontend) con el backend y los contratos

Guía para quien construye `apps/app`, persona o agente. Léala completa antes de escribir la primera llamada al backend. Las reglas de [AGENTS.md](../AGENTS.md) siguen valiendo: interfaz en español de Costa Rica con "usted", sin lenguaje cripto, y ninguna llave privada sale del navegador.

El detalle de cada ruta (qué valida, qué estados cambia, qué errores devuelve) está en [apps/backend/README.md](../apps/backend/README.md). Esta guía explica cómo conectarse y los patrones que se repiten.

## 1. Qué habla con qué

```
Navegador (apps/app)
  ├─ billetera (Cavos o Freighter): firma mensajes y transacciones
  └─ /api/*  ──rewrite de Next.js──▶  backend (Hono)
                                        ├─ Supabase (datos y archivos)
                                        ├─ Trustless Work (escrow del depósito)
                                        └─ Domi Lease (contrato Soroban)
```

- **La app nunca llama a los contratos.** Ni a Domi Lease ni al escrow de Trustless Work. El backend arma cada transacción (XDR), la app la hace firmar con la billetera del usuario y se la devuelve al backend, que la envía con la comisión patrocinada. Por eso la app **no necesita** `packages/lease-client` ni ningún cliente de contratos.
- **La app solo habla con el backend**, siempre por el cliente tipado de la sección 3.
- **Reglas de negocio:** si la pantalla necesita validar algo antes de enviarlo (tope del depósito, plazos, estados), use `@domi/domain`, el mismo paquete que usa el backend. No copie reglas.

## 2. Mismo dominio: rewrite `/api`

La sesión vive en la cookie `domi_session` (httpOnly, Secure, SameSite=Lax). El backend **no tiene CORS**: la app debe llamarlo desde su mismo dominio. En `apps/app/next.config.ts`:

```ts
import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  transpilePackages: ["@domi/backend", "@domi/domain"],
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/:path*` }];
  },
};

export default nextConfig;
```

- `BACKEND_URL` es una variable del servidor (no `NEXT_PUBLIC_*`). En local: `http://localhost:4000` (`npm run dev -w @domi/backend`). En Vercel: la URL del backend desplegado.
- Todas las llamadas del navegador van a `/api/...`. Nunca a la URL del backend directamente.

## 3. Cliente tipado

El backend exporta su tipo y un cliente de Hono (`hc`) ya configurado:

```ts
import { createDomiClient, type InferRequestType, type InferResponseType } from "@domi/backend/client";

export const api = createDomiClient("/api");
```

- Agregue `"@domi/backend": "*"` a las dependencias de `apps/app` (es un workspace) y `hono` si el bundler lo pide.
- El cliente ya manda `credentials: "include"`.
- **Solo importe `@domi/backend/client`.** Nada más del backend: el resto es código de servidor.
- Rutas, parámetros, cuerpos JSON, formularios y respuestas salen tipados del backend. Si el backend cambia, el typecheck de la app falla en el lugar exacto.

Ejemplos:

```ts
const response = await api.leases.$post({
  json: { propertyId, currency: "XLM", rentAmount: 10_000_000, paymentDay: 5, startDate: "2027-01-01", endDate: "2027-12-31" },
});

const lease = await api.leases[":id"].$get({ param: { id: leaseId } });

const month = await api.leases[":id"].rent[":month"].$get({ param: { id: leaseId, month: "2027-01" } });

const receipt = await api.leases[":id"].rent[":month"].receipt.$post({
  param: { id: leaseId, month: "2027-02" },
  form: { file, paidAt: new Date().toISOString() },
});

type NewLease = InferRequestType<typeof api.leases.$post>["json"];
type LeaseView = InferResponseType<(typeof api.leases)[":id"]["$get"], 200>;
```

Para varios archivos en un campo (`files` en reclamos), pase un arreglo: `form: { description, files: [foto1, foto2] }`.

## 4. Convenciones de datos

| Dato | Formato |
|---|---|
| Montos | Enteros en la unidad mínima de 7 decimales. 1 USDC = 1 XLM = `10_000_000`. Nunca decimales ni `float`. Para mostrar, divida entre `10_000_000`. |
| Monedas | Solo `"USDC"` y `"XLM"`. Los colones no existen en la app. |
| Fechas de contrato | `"YYYY-MM-DD"` (`startDate`, `endDate`). |
| Meses de renta | `"YYYY-MM"`. |
| Momentos | ISO 8601 en UTC (`expiresAt`, `paidAt`, `createdAt`). Muestre en hora de Costa Rica. |
| Errores | `{ "error": "codigo" }` con el estado HTTP. Traduzca cada código a un mensaje en español para el usuario. `401 unauthorized` significa volver a iniciar sesión. `400 malformed_body` es un error de la app, no del usuario. |

## 5. Inicio de sesión con la billetera

1. `api.auth.challenge.$post({ json: { address } })` con la dirección `G…`. Devuelve `{ message, token }` (vence en 5 minutos).
2. El usuario firma `message`:
   - **Cavos** (usuarios sin billetera): `wallet.signMessage(message)`, esquema `"cavos"`, con `signer` = `publicKey` de la firma (la llave de control, que no es la dirección de la cuenta) y `signature` = la firma en base64. El usuario entra con Google (`auth.getGoogleOAuthUrl(redirectUri)` y, al volver, `auth.handleCallback(location.search, redirectUri)` con el mismo `redirectUri`) o con correo y código; después `Cavos.connect(...)`. Vea `scripts/testnet/cavos/main.ts`.
   - **Antes de firmar el mensaje con Cavos, la cuenta debe existir en la red.** Si `wallet.status === "undeployed"`, llame `await wallet.create()` (patrocinado). El backend comprueba en la red que la llave de control firma por esa cuenta; sin la cuenta creada responde `401 invalid_signature`. La trustline de USDC va con `wallet.addTrustline({ code: "USDC", issuer: NEXT_PUBLIC_USDC_ISSUER })`.
   - **Panel de Cavos:** cada `redirectUri` (por ejemplo `http://localhost:3000/` y la URL de Vercel) debe estar en **Callback URLs**, y cada dominio en **Allowed origins**. Si no, Google responde `redirect_uri is not registered for this app` y la billetera no carga.
   - **Freighter** (por Stellar Wallets Kit): `signMessage` SEP-53, esquema `"sep53"`.
3. `api.auth.verify.$post({ json: { message, token, scheme, signer, signature } })`, con `signature` en base64 y `signer` la dirección que firmó. Responde el usuario y deja la cookie.
4. `api.auth.me.$get()` dice quién está conectado; `api.auth.logout.$post()` cierra la sesión.

La billetera necesita en testnet XLM para existir y, para alquileres en USDC, la trustline de USDC.

## 6. Firmar transacciones (el patrón que más se repite)

Muchas rutas no hacen el cambio de una vez: devuelven una **transacción pendiente** que el usuario debe firmar.

```json
{ "transactionId": "uuid", "xdr": "AAAA…", "expiresAt": "2027-01-01T00:05:00.000Z" }
```

A veces viene dentro de otro objeto, por ejemplo `{ claim, signature: { transactionId, xdr, expiresAt } }` en los reclamos.

Pasos:
1. Firmar `xdr` con la billetera del usuario: Cavos `wallet.signXdr(xdr)`; Freighter con `signTransaction(xdr, { networkPassphrase })` del Wallets Kit. Red: `Networks.TESTNET` (`NEXT_PUBLIC_STELLAR_NETWORK`).
2. Enviar `api.transactions[":id"].submit.$post({ param: { id: transactionId }, json: { signedXdr } })`.
3. El backend comprueba que sea exactamente la transacción que armó y que la firmó el usuario de la sesión, la envía con la comisión patrocinada y aplica el efecto (por ejemplo, marca el mes como pagado).

Si vence (`expiresAt`) o el envío responde `410 transaction_expired`, vuelva a llamar la ruta original para recibir una nueva.

Rutas que devuelven una transacción pendiente: acuerdo (`/leases/:id/chain/proposal` y `/acceptance`), depósito (`/leases/:id/deposit`), entrega de llaves (`/leases/:id/keys`), confirmar revisión de entrada, reclamos (`/claims/delivery`, `/claims/late-fee`, `/claims/repair`), pagar renta (`/rent/:month/pay`), confirmar pago externo (`/rent/:month/confirm`), conversión a USDC (`/leases/:id/conversions`) y las decisiones del panel de mediación.

**Excepción, el reparto final del depósito:** lo firman las dos partes por separado. Lea `xdr` de `api.leases[":id"].settlement.$get(...)`, fírmelo y envíelo a `api.leases[":id"].settlement.sign.$post({ param, json: { signedXdr } })`. Cuando firma la segunda parte, el backend lo envía. Si al vencer el plazo solo una parte firmó, el caso pasa solo a mediación; si nadie firmó, el backend arma un reparto nuevo con otro plazo.

## 7. Archivos

Fotos, comprobantes y evidencia van como formulario (`form`). Fotos: JPEG, PNG, WebP o HEIC. Comprobantes: además PDF o XML. Cada archivo queda con su SHA-256 y no se puede reemplazar. Las URLs que devuelve el backend son firmadas y vencen: no las guarde, vuelva a pedir el recurso.

## 8. Pantallas y rutas

| Pantalla | Rutas |
|---|---|
| Perfil | `GET/PATCH /users/me` (`firstName`, `lastNames`, `email`, `role` = `host` \| `tenant` para la pantalla inicial, no da permisos, `documentType` = `cedula` \| `dimex` \| `pasaporte`, `documentNumber`; el nombre va separado de los apellidos), `PUT/DELETE /users/me/photo`, `PUT /users/me/wallet` (firma un challenge con la billetera nueva, igual que el inicio de sesión; solo sin alquileres en curso, si no `409 lease_in_progress`). El correo es para avisos (renta, multas, depósito): pídalo al terminar el primer inicio de sesión. |
| Mis apartamentos | `GET/POST /properties`, `GET/PATCH /properties/:id`, `POST /properties/:id/photos`, `PUT /properties/:id/photos/order` |
| Mis alquileres | `GET /leases` (separados en anfitrión e inquilino), `POST /leases`, `GET /leases/:id` |
| Invitación | El anfitrión genera con `POST /leases/:id/invitation` (devuelve `link`; el QR lo dibuja la app con ese enlace) y anula con `DELETE`. La app debe tener la página **`/invitacion/[token]`**: muestra `GET /invitations/:token` sin sesión y, con sesión, acepta con `POST /invitations/:token/accept`. |
| Aceptar reglas y acuerdo | `POST /leases/:id/accept-rules`, `chain/proposal` (anfitrión), `chain/acceptance` (inquilino) |
| Depósito | `POST /leases/:id/deposit` (inquilino). Si el alquiler es en USDC y el usuario solo tiene XLM: `POST /leases/:id/conversions { usdcAmount }` |
| Entrada | `POST /leases/:id/inventory` (anfitrión, foto + `space` + `note`; cada foto tiene un `id` que el reclamo por arreglo debe citar como `itemId`), `GET /leases/:id/inventory`, `POST /leases/:id/keys`, `POST /leases/:id/inventory/annexes` (inquilino), `POST /leases/:id/entry-review/confirm`, `POST /leases/:id/claims/delivery` |
| Renta | `GET /leases/:id/rent` (calendario), `GET /leases/:id/rent/:month`, `pay`, `receipt` (SINPE), `confirm` (anfitrión), `decision-request` |
| Reclamos | `GET /leases/:id/claims` (lista del alquiler, para que la otra parte vea los reclamos abiertos), `GET /claims/:id`, `accept`, `dispute`, `discount`, `payment` (comprobante), `payment/confirm` |
| Cierre del depósito | `POST/GET /leases/:id/settlement`, `settlement/sign`, `settlement/mediation` |
| Panel de mediación | `/mediation/*`. Solo para la billetera de mediación de la plataforma; cualquier otra recibe `403 only_mediator`. Ojo: la decisión usa `decidedFor: "tenant" \| "landlord"`, mientras el rol del alquiler se llama `"host"`. |
| Comprar con tarjeta | `POST /ramps/orders { dollars, leaseId? }` devuelve `widgetUrl`: ábralo. `GET /ramps/orders/:id` muestra el estado. |

## 9. Rampas simuladas

Sin llaves de MoonPay, el backend usa rampas simuladas (`RAMPS_MOCK=true`) y `widgetUrl` apunta a **`/rampas/simulada?orden=<id>`** de la app. Esa página debe existir: muestra la orden y un botón "Completar pago" que llama `POST /ramps/orders/:id/mock-complete`. En mock, ese endpoint acredita XLM de prueba desde la cuenta patrocinadora a la billetera del usuario (como MoonPay sandbox). Si el depósito es en USDC, la pantalla de depósito ofrece convertir XLM→USDC antes de pagar. Con MoonPay real, al terminar el usuario vuelve a `/rampas/listo`.

## 10. Modo de pruebas (demo)

Con `TEST_MODE=true` los plazos corren en minutos. `GET /test-mode/clock` da la hora de la app y `POST /test-mode/advance { minutes }` la adelanta y corre el worker. Muestre siempre las fechas usando la hora de `clock`, no la del navegador, para que la demo sea coherente. Adelantar el reloj no cierra sesiones: vencen con la hora real.

## 11. Antes de dar por terminada una pantalla

- Typecheck limpio de la app usando el cliente tipado, sin `any` ni conversiones forzadas de tipos.
- Cada código de error de esa ruta tiene un mensaje en español.
- Las firmas pasan por `src/lib/wallets`; ningún secreto ni llave en el código del cliente.
