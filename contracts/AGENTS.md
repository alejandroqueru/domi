# contracts/AGENTS.md

Rules for Soroban contracts (Rust). They add to the root [AGENTS.md](../AGENTS.md): tests first, clean code, no comments.

Use the `soroban-contract` skill when writing or changing a contract.

## The six practices

1. **Explicit imports.** Import each item by name: `use soroban_sdk::{contract, contractimpl, Address, Env};`. Never `use soroban_sdk::*` and never a glob import.
2. **Every storage key in a `DataKey` enum** (`#[contracttype]`), defined in `storage.rs`. No raw `Symbol` or string keys.
3. **Right storage type and TTL renewal.**
   - `instance`: contract-wide configuration (admin, token address, platform mediation address).
   - `persistent`: data that must survive (leases, payments, evidence hashes, decisions).
   - `temporary`: short-lived data that may expire.
   - Renew the TTL (`extend_ttl`) whenever persistent or instance data is read or written, with named threshold and extension constants.
4. **`require_auth()` from whoever loses something** or whose consent the action records: the payer for a rent payment, both parties for the lease agreement, the landlord for confirming an external payment, the platform mediation address for a decision.
5. **Read storage with `unwrap_or` (or `ok_or(Error::…)`), never `unwrap()` or `expect()`.** Missing data is a typed error, not a panic.
6. **Test with `cargo test`, then on testnet.** Every public function has unit tests for success, authorization and failure cases before it is deployed. Then deploy and exercise it on testnet with a script in `scripts/`.

## One file per responsibility

```
contracts/lease/src/
├── lib.rs        ← #![no_std], module declarations, the contract and its public functions
├── storage.rs    ← DataKey, read/write helpers, TTL constants and renewal
├── types.rs      ← #[contracttype] structs and enums
├── events.rs     ← event publishing, one function per event
├── errors.rs     ← #[contracterror] Error enum
└── tests.rs      ← #[cfg(test)] unit tests
```

Split further (for example `payments.rs`, `evidence.rs`) when a file grows past one responsibility. `lib.rs` stays thin: it checks auth and delegates.

## More rules

- **Errors:** public functions return `Result<T, Error>`. No `panic!`, no `unwrap()`, no `expect()`.
- **Amounts:** `i128`, validated positive. Use checked arithmetic and keep `overflow-checks = true` in the release profile.
- **Events:** every state change publishes an event, so the backend and indexers can follow it.
- **No personal data on-chain:** only addresses, amounts, dates, states and hashes (Ley 8968).
- **Validate every input** at the start of the function: lease exists, caller is a party, month not already paid, amounts within the agreed rules.
- **No comments.** Names and small functions explain the code.
- **Simplicity:** no upgradeability, admin backdoors or features that the docs do not require.
- After any change to a public function, regenerate `packages/lease-client`.
