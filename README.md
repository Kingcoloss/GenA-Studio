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
bun install --frozen-lockfile --ignore-scripts
bun run verify
```

The committed native lock and Bun 1.5.0 were verified by the merged foundation CI.
This revision adds a limited, synthetic compatibility spike:

```sh
bun run p0:probe
# Optional: trusted FFmpeg and ffprobe installed on PATH
bun run p0:probe --media
```

This is not an installable plugin or a real project workflow. No actual MCP host
registration, production SQLite workspace, provider integrations, CapCut handoff
or editing are verified. See the [P0 compatibility matrix](docs/engineering/P0_COMPATIBILITY.md).
All production requirement and risk acceptance gates remain open.
For the selected macOS ARM64 + ChatGPT Desktop setup see the
[Desktop host pilot runbook](docs/engineering/P0_MACOS_HOST_PILOT.md).
`bun run p0:desktop-config` prints local command and arguments only;
it never changes the host configuration.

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
