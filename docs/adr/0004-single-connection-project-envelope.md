# ADR-0004: Limit the first release to one connection and project

**Date**: 2026-11-30  
**Status**: accepted  
**Deciders**: Requesting user (product/scope direction)

## Context

DEC-007 was open on the supported connection/project count and real workload envelope. Multi-connection identity, cursor, cache, credential, plan, run, provider-query, and audit ownership is not implemented consistently, while the first-release target must have one auditable scope boundary.

## Decision

Resolve DEC-007 for the first release: support exactly one configured Azure DevOps connection/project per installation, one provider-credential reference per configured provider, and a bounded roster/date/action scope enforced by the SSOT. Every read and mutation is qualified to that saved connection/project. Multiple connection/project support belongs to W24 and a separate decision and isolation design.

This decision applies to REQ-01/02/07/10/11/13, J01/J02/J03/J06/J09/J10/J11, S01-S05/S08/S13, E01/E02/E06-E10/E17/E21-E25/E29, and W05-W13/W20-W22.

## Alternatives Considered

### Alternative 1: Multiple connections/projects in the first release
- **Pros**: Broader delivery-intelligence coverage.
- **Cons**: Requires pervasive scope qualification, new isolation contracts, cache/cursor changes, and cross-project collision tests.
- **Why not**: The current gaps and safety requirements make it a separate program.

### Alternative 2: Keep the envelope unbounded
- **Pros**: Avoids an explicit configuration restriction.
- **Cons**: Unbounded reads and UI mutation scope risk provider truncation and incomplete evidence.
- **Why not**: Durable safety requires explicit configured scope and server-enforced limits.

## Consequences

### Positive
- Makes IDs, cursors, credentials, plans, runs, and audit scope unambiguous.
- Enables one-project identity and capability evidence before mutation.
- Contains the first local release to a testable tenant boundary.

### Negative
- Users cannot switch among projects from one installation.
- Existing delivery-intelligence UI must show only the configured project or an explicit out-of-scope result.

### Risks
- Real workload may exceed bounded provider/read limits. Mitigate with explicit truncation/partial states, bounded pages, date windows, and a hard before-dispatch completeness gate.
- Provider IDs may collide outside the configured project. Mitigate by retaining connection/project qualification even in v1 storage and tests.
