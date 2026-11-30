# 3in1 Task Studio Documentation (Working Title)

**Documentation status:** Reassessed 2026-11-29 at worktree revision `6d9d73994fb7f5d8a4265ae7aa053760a881e104` — the repository-wide static audit, canonical gap register, and improved-system map are available. Product, architecture, security, operations, QA, deployment, credential, storage, privacy, and other decisions remain open. Implementation is **not approved and was not performed by this audit**.

All maintained project documentation is centralized in this directory. The existing source code is evidence, not authority.

## Normative documents

| Document | Authority and purpose |
|---|---|
| [SSOT.md](./SSOT.md) | **Single Source of Truth.** Target product vision, journeys, screen/module contracts, architecture, logical data schema, versioned HTTP wire contract, security, quality, operations, roadmap, and REQ-to-J/S/E/W traceability. |
| [CURRENT_STATE_AUDIT.md](./CURRENT_STATE_AUDIT.md) | Evidence-based assessment of the checked-out implementation, contradictions, gaps, and recommended disposition. It does not redefine the target. |
| [VALIDATION_AND_READINESS.md](./VALIDATION_AND_READINESS.md) | Cross-document validation, traceability checks, release blockers, ownership decisions, and documentation sign-off status. |
| [PROJECT_GAP_REGISTER.md](./PROJECT_GAP_REGISTER.md) | **Canonical issue register.** Evidence revision, prioritized defects/risks/opportunities, dependencies, implementation packages, and verification requirements. |
| [PROJECT_SYSTEM_MAP.md](./PROJECT_SYSTEM_MAP.md) | **Derived relationship map.** Mermaid mind map plus architecture, ERD, critical workflow, state, and module diagrams; it does not redefine target behavior. |
| [WORKOPS_ER_ARCHIVE.svg](./WORKOPS_ER_ARCHIVE.svg) | Historical ER visualization; informative only. The entity contract in the SSOT is authoritative. |

## Implementation references (non-normative)

These guides describe the current repository layout and commands. They do not define target behavior, authorize external operations, or override the SSOT. The gap register is the sole detailed issue authority; current-state and readiness documents link to its stable issue IDs rather than duplicating every finding.

| Document | Purpose |
|---|---|
| [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) | Source map, backend/UI flow, feature integration locations, and focused validation guidance. |
| [SCRIPT_REFERENCE.md](./SCRIPT_REFERENCE.md) | App commands, standalone scripts, workflow/deployment locations, working-directory requirements, and side-effect boundaries. |
| [ai-agent-environment/README.md](./ai-agent-environment/README.md), [ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md](./ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md) & [../AGENTS.md](../AGENTS.md) | Developer-environment 3-repository AI-agent ecosystem (`ECC + EGM + Gravitas`: `265` skills, `85` Copilot / `86` Claude agents, `20` Copilot prompts, `112` Claude commands); these do not override `SSOT.md` or bypass the implementation phase gate. |

## Archive

[archive/](./archive/) contains preserved legacy plans, reports, setup references, security/operations text, and transformation strategies. Archived documents are **non-normative**. They remain useful as evidence and migration context only. A file in the archive must not be used to override the SSOT or invent an acceptance claim.

## Authority rules

1. If two documents conflict, the SSOT wins.
2. Current implementation may satisfy, partially satisfy, or contradict the SSOT; [CURRENT_STATE_AUDIT.md](./CURRENT_STATE_AUDIT.md) records that distinction.
3. A test or report proves only the exact behavior and revision it exercised. Fixtures, local checks, and historical claims do not prove release readiness for any deployment profile.
4. Proposed targets are requirements, not statements that code already implements them.
5. Unresolved decisions and risks remain open until an owner records a dated resolution and the related acceptance evidence.
6. Change the SSOT before implementing a material behavior change. Implementation tickets must link to requirement (`REQ`) IDs and applicable journey (`J`), screen (`S`), edge-case (`E`), and work-package (`W`) identifiers.

## Phase boundary

This documentation phase makes no source-code, runtime, configuration, database, dependency, or CI/CD changes. The product must remain unchanged until product, architecture, security, operations, and QA reviewers approve the SSOT and the readiness gates in [VALIDATION_AND_READINESS.md](./VALIDATION_AND_READINESS.md).

The next phase may begin only after explicit approval. At that point implementation should follow the work-package order in the SSOT and preserve the safety, traceability, and external-validation gates.
