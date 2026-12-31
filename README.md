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

This is not an installable plugin or a real project workflow. Plugin-first host-neutral stage commands are planned in [ADR-0004](docs/engineering/adr/0004-plugin-first-host-agnostic.md); the local MCP fixture is optional infrastructure evidence, not a plugin entry point. No actual MCP host
registration, production SQLite workspace, provider integrations, CapCut handoff
or editing are verified. See the [P0 compatibility matrix](docs/engineering/P0_COMPATIBILITY.md).
All production requirement and risk acceptance gates remain open.

## Branches

Normal development: short-lived feature branches -> develop via owner-reviewed
PR and native CI. Main receives separately reviewed milestone promotions only.
PR #9 is held in draft as optional infrastructure, not a prerequisite of the
plugin pilot. No direct commits or auto-merge.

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

## Proposed v4.3.0 design baseline (owner review required)

- [SRS — requirements and stage catalog](docs/engineering/SRS.md)
- [System Design — host packages, contracts and P0-A/B test plan](docs/engineering/SYSTEM_DESIGN.md)
- [Risk and compliance delta](docs/engineering/COMPLIANCE_DELTA.md)

PR #11 integrated the Plugin-first direction into develop. This documentation
revision does not install or implement plugins; all product requirements and
actual host/provider acceptance remain pending.

## P0-A package candidates (issue #13)

See [P0-A build/test and host pilot guide](docs/engineering/P0_A_PLUGIN_PACKAGES.md).
Three independent bundles for each of OpenAI, Claude Code and Gemini CLI
are generated locally with the pinned Bun runtime. Fixed synthetic status,
resume diagnostic and Writer init preview only. No real provider or MCP
installation, and no actual host acceptance. Owner review before merge.
