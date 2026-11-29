# Documentation Archive

The files in this directory preserve historical plans, reports, README/setup text, security statements, operations guidance, architecture proposals, and transformation strategies exactly for provenance.

## Authority

Archived files are **non-normative**. They may describe different revisions, contain outdated paths, claim behavior that was never deployed, or disagree with the current implementation and target. In particular, archived README/operations/security files may describe `.env` token setup, hosted deployment, Basic/OIDC login, roles, external secret stores, or file-journal recovery; none of those is the target local startup/security contract. Do not use them as implementation requirements, acceptance proof, security assurances, or a production-readiness decision.

Use these authoritative documents instead:

- [SSOT](../SSOT.md) for the target product and implementation contract;
- [Current-State Audit](../CURRENT_STATE_AUDIT.md) for checked-out repository evidence;
- [Validation and Readiness](../VALIDATION_AND_READINESS.md) for unresolved decisions, validation and sign-off.

For the proposed startup, storage, OS credential-vault, and recovery contracts, use [SSOT §27](../SSOT.md#27-runtime-startup-and-local-operations-contract); these depend on open decisions DEC-002, DEC-003, and DEC-011. The local-only controls in [SSOT §13](../SSOT.md#13-security-privacy-and-governance) apply only if DEC-011 is approved.

Links inside archived files are retained for historical context and may point to the original pre-consolidation locations. Missing or changed source paths in an archive must not be resolved by recreating obsolete runtime files.
