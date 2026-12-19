# GenA Studio

Formerly ShortMediaStudio. Three independent AI-host plugins for short-form
series production: Writer, Assets, and Editor. A shared local core follows Clean
Architecture. No standalone application or new cloud service.

## P0 foundation

- `packages/domain/`: pure domain entities, invariants, and capability types.
- `packages/application/`: use cases and outbound ports.
- `packages/infrastructure/`: replaceable synthetic repository and capability adapters.
- `plugins/{writer,assets,editor}/`: separate inbound interfaces.
- `tests/`: fixture tests using `bun:test`.

## Runtime and installation

Target: **Bun 1.5.0** for runtime, package management, scripts, TypeScript checking,
and tests. See [Bun migration evidence](docs/engineering/P0_BUN_MIGRATION.md).

Run from a checkout with Bun 1.5.0 installed:

```sh
bun --version
bun install --ignore-scripts
bun run verify
```

The first native Bun installation must generate and review `bun.lock`; commit
that generated file, then use `bun install --frozen-lockfile --ignore-scripts`
for reproducible installs. No hand-authored or unverified lockfile is supplied.
No Node or pnpm runtime is required by the proposed development commands.

**Status:** Bun is not installed in the migration workspace. No native Bun
install, strict typecheck or test result is asserted yet. Host registration,
MCP transport, persistent SQLite, real provider integrations, media editing and
CapCut are not implemented. Fixture services are not for real project data.

## Engineering

- [Clean Architecture ADR](docs/engineering/adr/0001-clean-architecture.md)
- [Bun and product naming ADR](docs/engineering/adr/0002-bun-runtime-and-rename.md)
- [Architecture](docs/engineering/ARCHITECTURE.md)
- [P0 foundation evidence (historical)](docs/engineering/P0_FOUNDATION_EVIDENCE.md)
- [Bun migration evidence](docs/engineering/P0_BUN_MIGRATION.md)
- [Project plan](docs/engineering/PROJECT_PLAN.md)
- [Requirement matrix](docs/engineering/TRACEABILITY.md)
- [Contributing](CONTRIBUTING.md)

See the existing Apache 2.0 license. Leave private account profiles, keys,
production assets and media outside this public repository.
