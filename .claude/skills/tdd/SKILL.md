---
name: tdd
description: Test-first workflow for any code change in Domi (TypeScript or Rust). Use before writing or changing any function, route, component, contract function or bug fix.
---

# Test-first workflow

Follow these steps in order. Do not write production code before step 4.

## 1. Define the behavior

List the behaviors as test names, in English, before touching code:
- the main success case;
- edge cases (zero, limits, empty, duplicates, dates on the boundary);
- failure cases (invalid input, unauthorized caller, missing data);
- the business rules from docs/contexto.md (section 8) and docs/arquitectura.md that apply.

If a behavior is unclear, check the docs; if the docs do not answer it, ask before guessing.

## 2. Write the tests

- One behavior per test; the name states it (`rejects a discount that exceeds the deposit`).
- Arrange, act, assert. No logic inside tests.
- Inject time and external services; no real network, no real clock, no shared state.
- Location:
  - business rules: `packages/domain/tests`;
  - backend routes and integrations: `apps/backend/tests`;
  - full flows: `apps/app/tests/e2e`;
  - contracts: `contracts/<name>/src/tests.rs`.

## 3. Run them and see them fail

Run only the new tests. Each must fail for the expected reason (missing function, wrong result), not because of a typo or setup error.

## 4. Write the minimum code

Make the tests pass with the simplest code. No extra options, abstractions or "future" features. No comments.

## 5. Refactor

With tests green: improve names, remove duplication, extract small functions, keep one responsibility per file. Rerun the tests after each change.

## 6. Run everything

Run the full suite of the affected project (and `cargo test` for contracts). Report the result. Do not finish with failing or skipped tests.

## Bug fixes

Write a test that reproduces the bug first, see it fail, then fix.
