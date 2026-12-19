# P0 — Bun migration evidence

Date: 2026-12-19 | ADR-0002 | Issue #2
Status: configuration/source migration; native Bun verification pending.

## Configuration

- Root workspace named `gena-studio`, with six production-layer packages plus
  a separate test workspace. All imports/manifests use `@gena-studio/*`.
- Bun 1.5.0 target, `bun:test`, Bun script commands, Bun-compatible TS config.
- Removed pnpm workspace/lock, Node version file and active Python baseline check.
  The new ES module equivalent retains all 48 draft requirement checks.
- No external runtime packages, secrets, actual accounts or paid operations.

## Local verification (not Bun acceptance)

- Ran both migrated ES module checks under the available Node 24.24.0 runtime:
  six package boundaries and 48 baseline requirement IDs passed.
- Ran a temporary Node-compatible test copy with local workspace symlinks:
  9/9 fixtures passed. The only test copy change was the runner import;
  temporary files and links were removed. This supports business-rule
  regression confidence, not Bun package installation, typecheck or runtime
  compatibility.
- No Bun-generated lockfile was fabricated.

## Limitations and acceptance steps

Bun executable was not found in the current Linux x64 environment; official
installer connectivity timed out. No native Bun installation, lockfile generation,
strict typecheck, tests or cross-platform support is claimed.

On an actual Bun 1.5.0 development environment:
1. Confirm `bun --version` matches the target.
2. `bun install --ignore-scripts`; review and commit real `bun.lock`.
3. `bun install --frozen-lockfile --ignore-scripts`.
4. `bun run verify` (architecture, baseline, typecheck, native tests).
5. Record output and complete required platform/provider checks separately.
6. Reassess R-06 and R-07, obtain owner review before merging.

The earlier Node/pnpm test report is retained for historical traceability only.
