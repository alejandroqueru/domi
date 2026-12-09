<p align="center">
  <img src="docs/assets/domi-mark.svg" alt="Domi" width="88" />
</p>

<h1 align="center">Domi</h1>

<p align="center">
  <strong>Depósito protegido para alquileres de vivienda en Costa Rica</strong><br/>
  Construido sobre <a href="https://stellar.org">Stellar</a> · Pura Vida Hackathon · camino a <a href="https://instawards.netlify.app/">Instawards</a>
</p>

<p align="center">
  <img src="docs/assets/domi-banner.svg" alt="Domi — depósito protegido" width="920" />
</p>

<p align="center">
  <a href="#qué-es">Qué es</a> ·
  <a href="#el-problema">El problema</a> ·
  <a href="#arquitectura">Arquitectura</a> ·
  <a href="#scope-of-work">Scope of Work</a> ·
  <a href="#repositorio">Repositorio</a>
</p>

---

## Qué es

**Domi** es una app web para alquileres de vivienda en Costa Rica. El depósito de garantía queda en un **escrow neutral** en Stellar: ni el propietario ni la plataforma pueden moverlo fuera de las reglas que ambas partes aceptaron.

Con Domi usted puede:

- proteger el depósito desde el día uno  
- pagar la renta en la app (dólares digitales / USDC) o con comprobante SINPE  
- abrir reclamos de multas y arreglos con evidencia  
- devolver el depósito al final según las reglas — o automáticamente si nadie reclama a tiempo  
- compartir un historial verificable de “buen inquilino”

No hay marketplace. El inquilino llega por la **invitación** del propietario (enlace o QR).

---

## El problema

En Costa Rica alquilan cientos de miles de hogares. El depósito (art. 59, Ley 7527) suele ser un mes de renta… y es de los conflictos más comunes:

| Hoy | Con Domi |
| --- | --- |
| Retenciones y descuentos sin pruebas | Evidencia fechada y reglas fijas |
| Devoluciones tarde o incompletas | Liberación automática si no hay reclamos |
| Acuerdos verbales difíciles de probar | Historial en cadena (montos, estados, hashes) |
| La plataforma o una de las partes decide sola | Escrow: solo con firmas, evidencia o la regla pactada |

El dinero del depósito no lo custodia Domi “a mano”. Vive en un escrow de **Trustless Work**; la app solo arma las transacciones. **Toda firma ocurre en la billetera del usuario.**

---

## Arquitectura

```mermaid
flowchart TB
  subgraph Clientes["Navegador"]
    P[Propietario]
    I[Inquilino]
    M[Mediador · plataforma]
    W[Cavos o Freighter]
  end

  LD[landing]
  APP[app]

  subgraph API["backend · Hono en Vercel"]
    L[Alquileres]
    R[Rentas]
    C[Reclamos]
    E[Escrow · arma XDR]
    WK[Worker · plazos]
  end

  SB[(Supabase)]
  TW[Trustless Work · depósito]
  DL[Domi Lease · Soroban]
  EXT[Rampas · BCCR]

  Clientes --> APP
  Clientes --> LD
  APP --> API
  LD --> API
  API --> SB
  API --> TW
  API --> DL
  API --> EXT
  W -.->|firma| APP
```

### Piezas clave

| Pieza | Rol |
| --- | --- |
| **`apps/app`** | Pantallas, sesión y firmas en el navegador |
| **`apps/backend`** | API, reglas de negocio, worker de plazos |
| **`apps/landing`** | Sitio público y certificado compartible |
| **Trustless Work** | Escrow `single-release` del depósito (uno por alquiler) |
| **Domi Lease** | Contrato Soroban: acuerdo, rentas, evidencia e historial |
| **Supabase** | Datos personales, fotos y comprobantes (en cadena solo hashes) |
| **`packages/domain`** | Reglas puras: tope del depósito, plazos, multas, quién puede liberar |

**Principio:** la plataforma es mediadora, pero **nunca mueve el depósito por iniciativa propia**. Solo con firmas de ambas partes, una solicitud con evidencia, o la devolución automática al inquilino que ambas aceptaron en las reglas.

Detalle técnico: [`docs/arquitectura.md`](docs/arquitectura.md) · producto: [`docs/contexto.md`](docs/contexto.md).

---

## Scope of Work

Documento de alcance para Instawards / Pura Vida Hackathon:

**[Fidu — Instaward (SOW)](./Fidu%20-%20Instaward.pdf)**

---

## Repositorio

```text
domi/
├── apps/
│   ├── app/          # Next.js · producto con sesión
│   ├── backend/      # Hono · API y worker
│   └── landing/      # Next.js · sitio público
├── contracts/        # Domi Lease · Soroban
├── packages/
│   ├── domain/       # reglas de negocio
│   └── lease-client/ # cliente generado del contrato
├── supabase/         # migraciones
└── docs/             # contexto, arquitectura, plan
```

### Arranque local

```bash
npm install
cp .env.example .env.local   # completar secretos
npm run dev                  # backend + app + landing
```

```bash
npm test
npm run typecheck
```

---

<p align="center">
  <img src="docs/assets/domi-character.svg" alt="" width="96" /><br/>
  <em>Safe and sound — de la entrega a la devolución.</em>
</p>
