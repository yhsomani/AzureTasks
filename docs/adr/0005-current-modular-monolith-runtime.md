# ADR-0005: Retain the current TypeScript modular-monolith runtime

**Date**: 2026-11-30  
**Status**: accepted  
**Deciders**: Requesting user (architecture/runtime direction)

## Context

DEC-014 required an explicit runtime/framework decision before W00. A framework rewrite would delay the safety, durability, migration, and provider-verification work and would invalidate the current tests and source map. The existing Node/TypeScript/Express/React structure can support the target when module boundaries and tests are corrected incrementally.

## Decision

Resolve DEC-014 for the implementation: retain Node 22, TypeScript, Express 5, React 19, Vite, and the modular-monolith architecture with ports/adapters and pure domain rules. Keep the web SPA migration shell, add no second application runtime, and refactor incrementally. The first-release implementation follows the existing hexagonal seams in `new-app/`; framework migration requires a new ADR.

This decision applies to W00-W22 and all first-release work. Exact dependency versions, native `better-sqlite3` packaging, Node support, and security/compatibility evidence remain implementation and release gates.

## Alternatives Considered

### Alternative 1: Replace the frontend or backend framework
- **Pros**: Could improve a chosen framework-specific capability or developer experience.
- **Cons**: Introduces a broad rewrite, invalidates current evidence, and postpones critical mutation safety and reconciliation.
- **Why not**: No approved requirement currently depends on a framework replacement.

### Alternative 2: Split into microservices
- **Pros**: Independent scaling boundaries in theory.
- **Cons**: Adds distributed transactions, identity, deployment, observability, and failure-recovery complexity.
- **Why not**: The approved profile is one local operator and one service-owned SQLite writer.

## Consequences

### Positive
- Reuses the current package, adapters, React shell, tests, and composition boundaries.
- Allows safety work to proceed without a parallel rewrite.
- Keeps domain invariants independent from Express, React, provider, and persistence details.

### Negative
- Existing technical debt must be fixed within the current module boundaries.
- React/Express/TypeScript dependency and package supply-chain evidence remains necessary.

### Risks
- Existing modules may leak infrastructure concerns into domain logic. Mitigate with import-boundary tests, focused architecture review, and small package allowlists.
- Native dependency and Node compatibility may fail on an approved OS. Mitigate with exact version pinning, packaging evidence, and a release gate rather than a silent runtime workaround.
