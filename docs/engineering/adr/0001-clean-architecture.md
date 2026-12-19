# ADR-0001 — Clean Architecture as project base

Date: 2026-12-19  
Decision: owner-selected; implementation in P0 pending PR review.  
Related: issue #2, CORE-01/02/04, NFR-04/05, R-04/R-05/R-06/R-07.

## Context

Three host plugins must share local project state and switch providers while
keeping device dependencies, browser sessions, host-specific schemas and
media commands independent of business rules. Different hosts and operating
systems may expose different capabilities.

## Decision

Use a modular TypeScript monorepo with the inward dependency rule:

| Layer | Owns | May import |
|---|---|---|
| Domain | Entities, value types, invariants, business errors | No other package or runtime SDK |
| Application | Use cases, outbound ports, orchestration policy | Domain |
| Infrastructure | Adapters implementing ports, local data, provider and media drivers | Domain, Application |
| Inbound interfaces | Writer / Assets / Editor host adapters | Domain, Application |
| Composition roots (future) | Host-specific wiring of interfaces to selected adapters | Outer and inner layers |

Application invokes ports at runtime; Infrastructure implements those ports
but is not imported by Application. Use dependency injection at the outer
composition root. Independent plugin packages must never import one another.
Use a shared approved workspace and stable contracts to exchange data, not
direct plugin-to-plugin calls.

- Domain stays deterministic and free of browser/storage/network/OS code.
- Capability route checks deny the unsupported combination, including when the
  requested provider is absent. Generation, cancellation and approvals will
  have explicit ports before external operations are added.
- Test with synthetic ports before integrating external systems. Add one
  provider adapter at a time without editing domain rules merely to fit it.
- DTO mapping, runtime schema validation and structured error conversion at
  host boundaries will be versioned separately when actual host schemas exist.

## Alternatives considered

1. Single layered standalone app: rejected (would introduce a new UI/host).
2. Direct provider calls from each plugin: rejected (duplicates logic, couples
   business rules to provider SDK behavior, undermines shared revisions).
3. Distributed services: deferred (not needed for local-first workflow).

## Consequences and trade-offs

More interfaces and composition overhead than a small script, but isolates
brittle providers and makes tests independent of accounts, billing, and OS.
The architecture check covers declared dependencies and literal imports in
current sources; it is not full static analysis. Adopt compiler and lint rules
with dependency review before production. An adapter boundary does not make
a provider trustworthy; retain scoped approval, credential isolation and
security checks.

## Verification

The P0 fixture uses a single injected repository for three independent inbound
adapters, and uses an injected registry to check explicit capability routes.
The acceptance matrix remains pending for full product requirements. See
[P0 evidence](../P0_FOUNDATION_EVIDENCE.md).
