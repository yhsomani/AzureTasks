# ADR-0001: Adopt the local single-operator loopback profile

**Date**: 2026-11-30  
**Status**: accepted  
**Deciders**: Requesting user (product/deployment direction)

## Context

DEC-011 was open between a local, single-operator profile and a shared or hosted profile. The target must have one explicit trust, deployment, and accountability model before authentication, listener binding, release packaging, or UI session behavior is changed.

## Decision

Resolve DEC-011 for the first release as a local, single-operator application. The HTTP service binds only to `127.0.0.1`, uses the constant application actor `local_operator`, and exposes no application accounts or role tiers. Foreign-origin/non-loopback access remains rejected. Shared or hosted operation is excluded and requires a new threat model and new decision record.

This decision applies to W01, W08, W20, W22, and the affected REQ-01/11/13/15, J01/J09/J11/J13/J14, S01/S11/S13, and E21-E25/E30 acceptance work. It does not approve live provider operations.

## Alternatives Considered

### Alternative 1: Preserve authenticated hosted access
- **Pros**: Reuses existing Basic/OIDC and role middleware.
- **Cons**: The maintained target lacks a complete shared actor, tenant-isolation, authorization, session, privacy, and operations contract.
- **Why not**: It would require an independent shared/hosted product design before safe implementation.

### Alternative 2: Support local and shared modes together
- **Pros**: Maximizes deployment flexibility.
- **Cons**: Doubles trust-boundary complexity and risks an unsafe hybrid fallback.
- **Why not**: The first release needs one testable boundary.

## Consequences

### Positive
- Establishes a concrete loopback, origin, CSRF, and operator contract.
- Allows hosted-only auth/session code to be removed in a coordinated migration.
- Avoids inventing per-user attribution where the application has one local operator.

### Negative
- Networked multi-user access is unsupported until a new design is approved.
- Docker, Helm, ingress, and LAN-listener behavior must be excluded or redesigned for release.

### Risks
- A compromised local OS account can access application data. Mitigate through OS account controls, owner-only files, vault custody, redaction, write pause, and recovery evidence.
- A partial auth-removal change could fail open. Remove or replace the boundary atomically and prove the complete real composition in tests.
