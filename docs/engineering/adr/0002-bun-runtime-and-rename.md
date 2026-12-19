# ADR-0002 — Bun runtime/package manager and GenA Studio

Date: 2026-12-19  
Status: owner-selected; implementation draft in PR #3; native verification pending.  
Related: ADR-0001, issue #2, NFR-04/05, R-06/R-07.

## Decision

Use **GenA Studio** as the product name, `GenA-Studio` as the requested
repository name (GitHub URL-safe), `gena-studio` as the private workspace
root name and `@gena-studio/*` for private workspace packages. Do not create
a duplicate repository; retain its existing history, issues and pull requests.
The repository settings change is separately verified.

Select Bun 1.5.0 as the target runtime and package manager. Use npm-compatible
root package.json workspaces; retain the dependency inversion rules of ADR-0001.
Use `bun test` with `bun:test`, `bun run` for scripts and `bun check` as the
proposed strict TypeScript gate. Use Bun-compatible ES module resolution.
Generate and review the text `bun.lock` using the actual runtime, then enable
frozen installs. No Node/pnpm fallback is a supported product runtime.

## Rationale and consequences

One toolchain simplifies scripting, TypeScript execution, workspaces and tests.
Bun does not make every Node SDK compatible; real MCP, Playwright, image/video
tools, SQLite and CapCut adapters require independent OS/architecture testing.
Keep runtime-specific APIs (such as a future SQLite adapter) in Infrastructure,
not Domain or Application. If an external SDK requires another executable, treat
that as an explicitly reviewed adapter dependency, not the main app runtime.
Pin dependencies, review compatibility/security, and record verification.

Existing Node/pnpm evidence is historical and cannot be carried forward as Bun
evidence. The new toolchain gate remains open until an actual Bun environment
generates the lockfile and passes installation, typecheck and tests.

## Official references

- https://bun.com/blog/bun-v1.5
- https://bun.com/guides/install/workspaces
- https://bun.com/docs/pm/lockfile
- https://bun.com/docs/typescript
- https://bun.com/docs/test
