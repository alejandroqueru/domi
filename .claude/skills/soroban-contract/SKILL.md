---
name: soroban-contract
description: How to write, change and review Soroban contracts in Domi (contracts/). Use for any Rust contract work, together with the tdd skill.
---

# Soroban contract workflow

Read [contracts/AGENTS.md](../../../contracts/AGENTS.md) first; it holds the rules. This skill is the step-by-step.

## Steps

1. **Define the function** in words: who calls it, who must authorize it (whoever loses something or whose consent is recorded), what it reads, what it writes, which event it emits and which errors it returns.
2. **Write the tests in `tests.rs` first** (tdd skill), with `Env::default()`, `env.mock_all_auths()` only where authorization is not under test, and explicit auth checks where it is:
   - success case and the stored state afterwards;
   - the event published;
   - unauthorized caller fails;
   - each error variant is reachable;
   - TTL is extended on read and write.
3. **Add types** in `types.rs`, **keys** in the `DataKey` enum in `storage.rs`, **errors** in `errors.rs`, **events** in `events.rs`.
4. **Implement** in `lib.rs`: validate inputs, `require_auth()`, delegate to storage helpers, publish the event, return `Result<T, Error>`.
5. **Run `cargo test`** until everything passes. Then `cargo clippy` with no warnings and `cargo fmt`.
6. **Build and deploy to testnet** with the script in `scripts/deploy`, exercise the function with `scripts/testnet`, and record the transaction hashes.
7. **Regenerate `packages/lease-client`** if a public function changed.

## Review checklist

- [ ] Explicit imports; no `soroban_sdk::*`.
- [ ] All keys in `DataKey`.
- [ ] Correct storage type; TTL renewed with named constants.
- [ ] `require_auth()` on the right address in every state-changing function.
- [ ] No `unwrap()`, `expect()` or `panic!`; storage read with `unwrap_or` or `ok_or(Error::…)`.
- [ ] Checked arithmetic on `i128` amounts.
- [ ] An event per state change.
- [ ] No personal data stored.
- [ ] One responsibility per file; no comments.
- [ ] `cargo test`, `cargo clippy` and `cargo fmt` clean.
