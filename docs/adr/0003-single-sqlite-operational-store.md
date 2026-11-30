# ADR-0003: Use one local SQLite WAL operational store

**Date**: 2026-11-30  
**Status**: accepted  
**Deciders**: Requesting user (storage direction)

## Context

DEC-003 was open on the operational store, driver, supported runtime, migration, and recovery behavior. The implementation currently has multiple file/relational and SQLite/PostgreSQL paths, which cannot safely serve as competing authorities for plans, runs, policies, audit, and reconciliation.

## Decision

Resolve DEC-003 for the approved local profile: use one installation-anchored SQLite WAL database at `new-app/data/workops.db` with `better-sqlite3` on the approved Node 22 baseline. The database is created safely on first run, reused and migrated when present, and never silently replaced by JSON, PostgreSQL, in-memory, or empty fallback storage. A single service owns all writes; CLI mutations do not open a competing writer.

Driver/OS compatibility, migration, backup, restore, permissions, and native-addon packaging remain release gates. The one-database direction applies to operational authority only. D0 must separately amend the SSOT for the physical ownership of the currently separate derived Azure telemetry/export database; no implementation may choose that topology implicitly.

This decision applies to REQ-11/13/15, J03/J09/J11/J13/J14, S01/S06/S11/S13, E09/E11-E15/E19-E25/E29-E30, and W05/W06/W07/W08/W20/W22.

## Alternatives Considered

### Alternative 1: Keep SQLite and PostgreSQL as equal profiles
- **Pros**: Preserves hosted-scale options.
- **Cons**: Adds schema, locking, migration, scheduler, and recovery branches before the local product is proven.
- **Why not**: Multi-host PostgreSQL belongs to W25 and a separate scale decision.

### Alternative 2: Continue parallel JSON/file and relational adapters
- **Pros**: Minimizes immediate removal work.
- **Cons**: Enables split truth, destructive replacement, incomplete migration, and unsafe fallback.
- **Why not**: Durable plans/runs and reconciliation require one transactional authority.

## Consequences

### Positive
- Provides one transactional authority for plans, runs, policies, audit, and configuration.
- Makes migration, backup, restore, and startup failure behavior testable.
- Eliminates silent persistence fallback.

### Negative
- Native dependency compatibility must be proven for approved platforms.
- A live migration must be explicitly authorized and uses forward-only, generation-based recovery.

### Risks
- Corruption or incompatible schema can stop startup. Mitigate by preserving files, refusing fallback, validating sidecars/schema, and tested restore into a new path before promotion.
- Multiple processes could contend for SQLite writes. Mitigate with one-writer service ownership, disabled worker/daemon paths, and loopback-forwarded CLI mutations.
