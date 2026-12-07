# AGENTS.md

Rules for every agent and every developer working in this repo. They are mandatory.

## Project

Domi: home rentals in Costa Rica on Stellar testnet. The deposit is protected in a Trustless Work escrow; rent, external payments, evidence and history are recorded by our Soroban contract, Domi Lease. The app name lives in an `APP_NAME` constant.

Read before working:
- [docs/contexto.md](docs/contexto.md): product, flows, priorities.
- [docs/arquitectura.md](docs/arquitectura.md): agreed decisions. It overrides contexto.md where they differ.
- [docs/plan.md](docs/plan.md): build order for backend and contracts.
- [docs/frontend.md](docs/frontend.md): how `apps/app` connects to the backend (typed client, session, signing). Required before any work in `apps/app`.

## Product rules

- UI in Costa Rican Spanish using "usted", no crypto jargon ("dólares digitales", "pagar con tarjeta"). Code, identifiers, tests and commits in English.
- Users' private keys never reach the backend; every user signature happens in the browser.
- The escrow is split only once, at the end of the lease (or on cancellation during the move-in review). Nobody, including the platform, moves the deposit outside the rules.
- The platform is the mediator but never moves the deposit on its own initiative: only with both parties' signatures, a party's evidence-backed request, or the automatic full refund to the tenant that both accepted in the rules.
- Only hashes, amounts and states go on-chain; personal data and files stay in Supabase.
- Secrets only in `.env.local`; keep `.env.example` up to date. Never a secret in client code or in a `NEXT_PUBLIC_*` variable.

## How to write code: tests first

Every change follows this order. No exceptions.

1. **Define the behavior.** Write down, as test names, what the code must do, including edge cases and failure cases.
2. **Write the tests.** Unit tests first; integration tests where the code talks to something external.
3. **Run them and see them fail** for the right reason.
4. **Write the minimum code** that makes them pass.
5. **Refactor** with the tests green: names, duplication, structure.
6. **Run the whole suite** before finishing.

A bug fix starts with a test that reproduces the bug.

Use the `tdd` skill for this workflow.

## Clean code

- **Simplicity over over-engineering.** Write the simplest code that meets the tests. No abstractions, layers, generics or options "for the future".
- **No comments.** Code explains itself through names and structure. If something needs a comment, rename or extract a function instead. Documentation goes in `docs/` or in a README.
- **Clear names** in English: functions are verbs (`calculateLateFee`), values are nouns (`depositAmount`), booleans read as questions (`isOverdue`).
- **Blank lines between steps.** Inside a function, separate each logical step with one blank line: the setup, each `if` block, the work inside a block before its `throw` or `return`, and the final `return`. Blank lines never carry trailing spaces. Example:

  ```ts
  export function parseEnv(source: Record<string, string | undefined>): Env {
    const result = envSchema.safeParse(source);

    if (!result.success) {
      const invalidKeys = result.error.issues.map((issue) => issue.path.join("."));

      throw new Error(`Invalid environment variables: ${invalidKeys.join(", ")}`);
    }

    return result.data;
  }
  ```

  The same applies to Rust and to tests (arrange, act and assert separated by blank lines).
- **Small functions** that do one thing. Small files with one responsibility.
- **No dead code**, no commented-out code, no unused exports, no `console.log` left behind.
- **No magic values:** named constants.
- **Fail explicitly:** validate inputs at the boundaries and return or throw typed errors. Never swallow an error.

## Separation of responsibilities

| Place | Responsibility | Must not |
|---|---|---|
| `packages/domain` | Business rules as pure functions: deposit cap, deadlines, lease and month states, late fees, who may move the deposit | Import Trustless Work, Supabase, Stellar, HTTP or framework code |
| `apps/backend/src/routes` | Thin handlers: validate input, call domain and lib, return a response | Contain business rules |
| `apps/backend/src/lib` | One folder per integration (Trustless Work, Stellar, Domi Lease, Supabase, ramps, exchange rate) | Contain business rules or know about HTTP |
| `apps/app` | Screens, user signatures through the wallet, calls to the backend | Hold platform keys or decide business rules on its own (it reuses `packages/domain`) |
| `apps/landing` | Public site and public certificate | Hold any secret |
| `contracts/` | Soroban contracts | See [contracts/AGENTS.md](contracts/AGENTS.md) |
| `packages/lease-client` | Generated client of Domi Lease | Be edited by hand |

## TypeScript

- `strict` mode. No `any`, no non-null assertions (`!`), no `@ts-ignore`.
- Validate external input (HTTP bodies, webhooks, env vars) with a schema at the boundary.
- Money: integer amounts in the asset's smallest unit, never floating point.
- Dates: UTC and server time for anything that is evidence or a deadline.

## Testing

- Vitest for `packages/domain` and `apps/backend`; browser tests for full flows in `apps/app`; `cargo test` for contracts.
- One behavior per test. Test names describe the behavior: `rejects a discount that exceeds the deposit`.
- Tests are independent and deterministic: no real network, no real clock (inject time), no shared state.
- Every rule listed in docs/contexto.md, section 8, has a test.

## Git

- Small commits with a clear message in English, imperative mood, in the form `<area>/phase<N>: short description`, where `<area>` is the part of the repo the commit touches (`backend`, `app`, `landing`, `domain`, `contracts`, `scripts`, `docs`) and `<N>` is the phase of [docs/plan.md](docs/plan.md). Example: `backend/phase1: add health route`. One area per commit.
- No AI attribution anywhere: no `Co-Authored-By` lines for an AI, no "Generated with" footers, no mention of Claude or any agent in commits, pull requests, branches or code.
- Never commit `.env.local`, keys or generated build output.
- Tests pass before every commit.

## Planning

- No time estimates in plans or tasks.
- Focus on the product; demo scripts and pitch come after it is finished.
