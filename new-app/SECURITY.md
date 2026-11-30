# Security

This application can mutate Azure DevOps work items. Its safety boundary is more important than availability or convenience.

## Environment Security

- Provider tokens and operator credentials must remain outside source control. `.env` is excluded by `.gitignore`; use `.env.example` as the non-secret configuration template. Production secrets should come from an approved secret manager.
- Automated tests use `NODE_ENV=test`, skip `.env` loading and environment-file inspection, and must not depend on operator secrets or local databases.
- Never print token values, patch bodies, employee-sensitive evidence, or provider responses in logs, errors, telemetry, or browser storage.
- Production startup fails closed when required authentication is absent. Development-only fallbacks must remain disabled for release profiles.

## Authentication and request boundary

- Mutation routes derive actor identity server-side. Clients never declare tenant, role, or authorization in a request body.
- Loopback, Host, Origin, Fetch Metadata, CSRF, and process-nonce checks are required for the approved local profile.
- Shared or hosted use requires a separately approved authentication, authorization, credential-custody, and deployment threat model.
- Readiness exposes configuration status, never token values.

## Rate Limiting

- **General Limiter:** finite per-client request budget for ordinary API traffic.
- **Strict Limiter:** lower budget for sensitive mutation endpoints.
- **Auth Limiter:** bounded authentication attempts.
- **Bulk Operations Limiter:** bounded large-operation requests.

Tests must not disable production protection. A rate limit is a throttle, not proof that a mutation is safe to retry.

## Mutation and recovery safety

- Every write requires exact scope, current source revision, explicit confirmation, current capability/policy/calendar/consent evidence, and a durable idempotency key.
- Intent is durable before provider dispatch. Remote acceptance, independent verification, and local audit status remain distinct.
- Accepted or uncertain outcomes are never blindly retried. Recovery uses bounded read-only reconciliation and a new reviewed intent only after definitive non-acceptance or an operator-approved repair path.
- Before release, crash, restart, cancellation, duplicate submission, stale version, and ambiguous-response paths must have executable tests.

## Credential and data protection

- The target operational design stores only opaque OS-vault credential references in the database; no plaintext fallback is permitted.
- Database, WAL/SHM files, backups, logs, and exports must be owner-only and excluded from Git.
- SQLite file permissions are not encryption. Data-at-rest and backup protection require separately tested OS encryption, key ownership, recovery, and key-loss behavior.
- Telemetry and provider snapshots remain separate from mutation authority.

## Testing

Run the deterministic application checks from `new-app/`:

```text
npm run typecheck
npm run typecheck:tests
npm run lint
npm test
npm run build
npm run test:e2e
```

CI and local tests must not contact live Azure DevOps or GitHub by default. Live staging preflights require explicit authorization and may be read-only unless a separately approved, bounded test mutation is documented and verified.

Security-focused suites should cover strict JSON input validation, idempotency conflict, stale versions, loopback/Host/Origin/CSRF rejection, authentication, redaction, vault lock/failure, rate limiting, and ambiguous provider outcomes.

## Troubleshooting

The entries below are written as **Problem** / **Solution** pairs.

- **Problem: Startup refuses to run. Solution:** inspect safe readiness diagnostics for database version, permissions, loopback/profile conflicts, credential status, and capability readiness. Do not relax fail-closed checks to restore availability.
- **A provider call timed out:** identify the run/action by request ID and use read-only reconciliation. Do not resubmit an accepted or uncertain write.
- **A vault is unavailable:** pause dependent policies and re-enter or restore credentials through the approved OS flow. Never create a plaintext fallback.
- **A version conflict occurs:** reload the current safe version and review the new diff. Do not silently merge or overwrite configuration.
- **Sensitive information appears in diagnostics:** stop sharing the artifact, revoke exposed credentials if applicable, redact the retained evidence, and fix the logging/export boundary before continuing.

## Reporting

Report security defects privately to the project owner. Include a safe reproduction, affected SHA/profile, and sanitized request/run ID. Do not attach tokens, databases, backups, `.env` files, provider payloads, or employee-identifying journals.
