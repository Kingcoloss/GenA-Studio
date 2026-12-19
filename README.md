# ShortMediaStudio

Short-form series production through three independent AI-host plugins: Writer,
Assets, and Editor. A shared local core follows Clean Architecture. No standalone
application or new cloud service.

## P0 foundation

- `packages/domain/`: pure domain entities, invariants, and capability types.
- `packages/application/`: use cases and outbound ports.
- `packages/infrastructure/`: replaceable synthetic repository and capability adapters.
- `plugins/{writer,assets,editor}/`: separate inbound interfaces.
- `tests/`: offline fixture tests.

Node.js 24 and pnpm 11.25.0 are the locally verified foundation; Python 3 is used
for the engineering-baseline check. Run from a checkout:

```sh
pnpm install --frozen-lockfile --offline --ignore-scripts
pnpm run check
```

Node runs erasable TypeScript directly. No compiler or third-party runtime
dependencies are installed in this starter; strict TypeScript compilation is
a remaining P0 task. Host registration, MCP transport, persistent SQLite,
real provider integrations, media editing and CapCut are not implemented yet.
Do not use fixture services with real project data.

## Engineering

- [Clean Architecture ADR](docs/engineering/adr/0001-clean-architecture.md)
- [Architecture](docs/engineering/ARCHITECTURE.md)
- [P0 evidence and limitations](docs/engineering/P0_FOUNDATION_EVIDENCE.md)
- [Project plan](docs/engineering/PROJECT_PLAN.md)
- [Requirement matrix](docs/engineering/TRACEABILITY.md)
- [Contributing](CONTRIBUTING.md)

See the existing Apache 2.0 license. Leave private account profiles, keys,
production assets and media outside this public repository.
