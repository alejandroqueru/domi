<p align="center">
  <img src="docs/assets/domi-mark.svg" alt="Fidu" width="88" />
</p>

<h1 align="center">Fidu</h1>

<p align="center">
  <strong>Protected deposits for home rentals in Costa Rica</strong><br/>
  Built on <a href="https://stellar.org">Stellar</a> · Pura Vida Hackathon · path to <a href="https://instawards.netlify.app/">Instawards</a><br/>
  <a href="https://fidu.lat">https://fidu.lat</a>
</p>

<p align="center">
  <img src="docs/assets/domi-banner.svg" alt="Fidu — protected deposits" width="920" />
</p>

<p align="center">
  <a href="#what-it-is">What it is</a> ·
  <a href="#the-problem">The problem</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#scope-of-work">Scope of Work</a> ·
  <a href="#repository">Repository</a>
</p>

---

## What it is

**Fidu** is the web platform for home rentals in Costa Rica. The security deposit sits in a **neutral escrow** on Stellar: neither the landlord nor the platform can move it outside the rules both parties accepted.

**Domi** is the little house mascot that walks with you from move-in to move-out.

With Fidu you can:

- protect the deposit from day one  
- pay rent in the app (digital dollars / USDC) or with a SINPE receipt  
- open late-fee and repair claims with evidence  
- return the deposit at the end under the rules — or automatically if nobody claims in time  
- share a verifiable “good tenant” history  

There is no marketplace. The tenant arrives through the landlord’s **invitation** (link or QR).

---

## The problem

Hundreds of thousands of households rent in Costa Rica. The deposit (art. 59, Law 7527) is usually one month of rent — and one of the most common conflicts:

| Today | With Fidu |
| --- | --- |
| Withholding and discounts without proof | Timestamped evidence and fixed rules |
| Late or incomplete refunds | Automatic release when there are no claims |
| Verbal agreements that are hard to prove | On-chain history (amounts, states, hashes) |
| The platform or one party decides alone | Escrow: only with signatures, evidence, or the agreed rule |

Fidu does not custody the deposit “by hand.” It lives in a **Trustless Work** escrow; the app only builds the transactions. **Every signature happens in the user’s wallet.**

---

## Architecture

```mermaid
flowchart TB
  subgraph Clients["Browser"]
    P[Landlord]
    I[Tenant]
    M[Mediator · platform]
    W[Cavos or Freighter]
  end

  LD[landing]
  APP[app]

  subgraph API["backend · Hono on Vercel"]
    L[Leases]
    R[Rent]
    C[Claims]
    E[Escrow · builds XDR]
    WK[Worker · deadlines]
  end

  SB[(Supabase)]
  TW[Trustless Work · deposit]
  DL[Domi Lease · Soroban]
  EXT[Ramps]

  Clients --> APP
  Clients --> LD
  APP --> API
  LD --> API
  API --> SB
  API --> TW
  API --> DL
  API --> EXT
  W -.->|signs| APP
```

### Key pieces

| Piece | Role |
| --- | --- |
| **`apps/app`** | Screens, session, and browser signing |
| **`apps/backend`** | API, business rules, deadline worker |
| **`apps/landing`** | Public site and shareable certificate |
| **Trustless Work** | `single-release` escrow for the deposit (one per lease) |
| **Domi Lease** | Soroban contract: agreement, rent, evidence, and history |
| **Supabase** | Personal data, photos, and receipts (only hashes on-chain) |
| **`packages/domain`** | Pure rules: deposit cap, deadlines, fees, who may release |

**Principle:** the platform is the mediator, but it **never moves the deposit on its own initiative**. Only with both parties’ signatures, an evidence-backed request, or the automatic full refund to the tenant that both accepted in the rules.

---

## Scope of Work

Scope document for Instawards / Pura Vida Hackathon:

**[Fidu — Instaward (SOW)](./Fidu%20-%20Instawards%20SOW.pdf)**

---

## Repository

```text
fidu/
├── apps/
│   ├── app/          # Next.js · signed-in product
│   ├── backend/      # Hono · API and worker
│   └── landing/      # Next.js · public site
├── contracts/        # Domi Lease · Soroban
├── packages/
│   ├── domain/       # business rules
│   └── lease-client/ # generated contract client
├── supabase/         # migrations
└── docs/             # brand assets
```

### Local setup

```bash
npm install
cp .env.example .env.local   # fill in secrets
npm run dev                  # backend + app + landing
```

```bash
npm test
npm run typecheck
```

Live product: **[https://fidu.lat](https://fidu.lat)**

---

<p align="center">
  <img src="docs/assets/domi-character.svg" alt="Domi, Fidu’s little house" width="96" /><br/>
  <em>Domi — safe and sound, from move-in to move-out.</em>
</p>
