# ADR-0002: Use the OS-native credential vault for provider secrets

**Date**: 2026-11-30  
**Status**: accepted  
**Deciders**: Requesting user (credential-custody direction)

## Context

DEC-002 was open on provider-secret custody. Azure/GitHub credentials must not be silently duplicated in `.env`, JSON, SQLite, browser storage, logs, plans, or audit data. The first release still requires concrete supported-OS adapters, lock/unlock failure behavior, rotation, deletion, and recovery evidence.

## Decision

Resolve DEC-002 for the first-release design: provider secrets are stored only through an approved OS-native credential-vault adapter. SQLite stores opaque references and non-secret status metadata only. There is no plaintext fallback. Replacing or deleting credentials uses a durable cross-store operation state machine, pauses affected policies, preserves the last valid reference on failure, and never returns or logs secret values.

The approved platforms/adapters remain an implementation and compatibility gate under DEC-010 and supply-chain review. This decision applies to REQ-01/13/14/15, J01/J11/J12/J14, S01/S13, E21-E25/E28, and W05/W08/W17/W20/W22.

## Alternatives Considered

### Alternative 1: Store encrypted tokens in SQLite
- **Pros**: One application-owned datastore.
- **Cons**: Requires key custody, rotation, backup, and recovery design that DEC-012 has not approved; database copies could contain secrets.
- **Why not**: It broadens the secret authority and recovery threat model.

### Alternative 2: Continue with `.env` or shell environment credentials
- **Pros**: Simple development setup and current compatibility.
- **Cons**: Weak lifecycle controls, accidental process/log exposure, and no write-only token-management flow.
- **Why not**: It conflicts with the target local settings and recovery contract.

## Consequences

### Positive
- Separates secret custody from operational records and backups.
- Supports explicit token rotation, status checks, deletion, and restart resolution.
- Prevents database backup from becoming a plaintext credential backup.

### Negative
- Native addon selection and OS behavior must be tested and packaged.
- Vault and SQLite are not one atomic transaction; durable recovery states are required.

### Risks
- Vault lockout or package incompatibility can block dependent integrations. Mitigate with fail-closed checks, non-secret diagnostics, tested recovery, and an explicit supported-OS matrix.
- Database restore can contain stale references. Mitigate by separate vault-reference validation and paused policies after restore.
