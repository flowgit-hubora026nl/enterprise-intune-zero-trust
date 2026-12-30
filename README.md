# Enterprise Intune & Entra ID Zero Trust — Reference Implementation

> **Independent portfolio/lab project, not a commissioned client deployment.** This repository illustrates an approach to a hypothetical international business with ~200 corporate endpoints. No customer implementation, production rollout, verified customer outcomes, or live tenant validation is claimed.

![Status](https://img.shields.io/badge/status-reference%20implementation-blue) ![Mode](https://img.shields.io/badge/default-dry--run-green) ![Policy](https://img.shields.io/badge/conditional%20access-report--only-orange)

## Customer-facing n8n ERP + Teams demo (December 2026)

- **[Try the ERP + Teams interactive demo](https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/erp-demo.html)** — submit a fictional order, watch the processing path, and inspect an in-memory ERP record, generated audit event, and Teams-style message preview. Runs entirely in the browser; it does **not** call real external services.
- **[Explore the n8n-style architecture](https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/n8n-studio.html)** — pan, zoom and inspect the sanitized workflow structure.
- **[Import the separate safe n8n sandbox workflow](n8n/flowora-erp-sync-demo.import.json)** — an inactive, credential-free Webhook/Code/IF/Respond pipeline for testing on a private n8n instance. Execution in the user's self-hosted instance has **not** been verified.
- **[How to test locally and eventually connect securely](docs/ERP-N8N-LIVE-DEMO-SETUP.md)** — detailed instructions and safeguards.

**Integrity:** The business demo is a working *browser simulation* with synthetic data. The separate
importable n8n JSON contains executable nodes but has not been run on the owner's self-hosted PC.
No production ERP, Teams, Redis, Postgres or Microsoft 365 connection is implied.

## Interactive engineering showroom

A browser-based showroom has been added under [`docs/index.html`](docs/index.html) with three hands-on experiences:

- **Endpoint Security:** filter 200 synthetic devices and adjust policy-scenario criteria.
- **CSV Cleanup:** parse local CSV files, normalize fields, remove duplicates and download the result.
- **M365 Workflow:** simulate onboarding/offboarding and export an audit-style JSON log.

**The showroom is a self-contained portfolio demonstration, not a live Microsoft tenant.**
The CSV tool processes records entirely inside the visitor's browser. The security and
workflow interfaces use synthetic data and simulations; no Graph API calls or credentials.

The site is ready to publish using GitHub Pages from `main /docs`. See the
[launch and verification checklist](docs/DEMO-LAUNCH.md). Automated browser smoke tests
are defined in [`.github/workflows/demo-smoke.yml`](.github/workflows/demo-smoke.yml).

## What problem does this solve?

A distributed organization needs consistent Windows security policies, pilot-safe access controls, centralized reporting and a documented transition toward managed endpoints. The repository illustrates repeatable Microsoft Graph + PowerShell policy preparation, deployment controls, and an implementation playbook.

## What is actually implemented?

| Capability | Status |
|---|---|
| Windows compliance policy payload generator | Implemented, offline preview |
| Conditional Access pilot policy payload generator | Implemented, report-only by design |
| Explicit pilot group and emergency account exclusion | Implemented, validated |
| Dry-run by default; gated write to Microsoft Graph | Implemented, **not exercised in a tenant** |
| Duplicate-name guard and optional confirmation before create | Implemented, **not live-verified** |
| Metadata-only inventory exporter | Implemented, **not live-verified** |
| Offline Pester tests and CI workflow | Included, **CI not run in this package** |
| Autopilot profile creation, Win32 app deployment, remote wipe | **Architecture / future work only** |
| BitLocker configuration enforcement | **Not implemented** — policy checks for encryption *compliance*, it does not configure BitLocker itself |
| Pilot assignment / production enforcement | **Intentionally manual and not performed** |

## Architecture

```mermaid
flowchart TD
  A[GitHub: reviewed PowerShell and policy definitions] --> B[Offline validation and dry-run preview]
  B --> C{Approved change?}
  C -- No --> D[No tenant modification]
  C -- Yes --> E[Microsoft Graph delegated auth]
  E --> F[Intune: unassigned Windows compliance policy]
  E --> G[Entra ID: report-only Conditional Access]
  F --> H[Pilot review and manual policy assignment]
  G --> H
  H --> I[Sign-in logs / pilot acceptance / rollback]
  I --> J{Approve rollout?}
  J -- No --> K[Remediation]
  J -- Yes --> L[Change-controlled production rollout]
```

## Quick start (offline, **no tenant access required**)

Requires PowerShell 7.2+.

```powershell
pwsh ./scripts/Preview-ReferencePolicies.ps1
pwsh ./scripts/Preview-ReferencePolicies.ps1 -OutputPath ./artifacts/preview.json
```

The preview accepts valid-looking **demo GUIDs** for a locally generated mock plan. It does not authenticate and never deploys anything.

## Optional tenant integration (danger: changes to tenant)

This path is **not part of the demonstrated implementation**. Only run against a lab or approved pilot tenant with the correct Microsoft 365 / Intune / Entra licensing and permissions. Review [Deployment guide](docs/deployment-guide.md) first.

```powershell
Install-Module Microsoft.Graph.Authentication -Scope CurrentUser

# Safe offline preview; no Graph connection made:
./scripts/Deploy-ReferencePolicies.ps1 `
  -TenantId '<real-tenant-guid>' `
  -PilotGroupId '<real-pilot-group-guid>' `
  -EmergencyAccessUserId '<real-break-glass-user-guid>'

# Explicit opt-in; creates one unassigned Intune policy and one report-only CA policy:
./scripts/Deploy-ReferencePolicies.ps1 `
  -TenantId '<real-tenant-guid>' `
  -PilotGroupId '<real-pilot-group-guid>' `
  -EmergencyAccessUserId '<real-break-glass-user-guid>' -Apply
```

The script will prompt before each write. It **does not** create security groups, assign compliance policies, configure devices or enable access-policy enforcement. The report-only CA policy may still affect telemetry and should be tested in a controlled environment.

## Files

- [`scripts/modules/ReferencePolicies.psm1`](scripts/modules/ReferencePolicies.psm1): validated policy generators.
- [`scripts/Deploy-ReferencePolicies.ps1`](scripts/Deploy-ReferencePolicies.ps1): guarded Graph write path.
- [`scripts/Export-PolicyInventory.ps1`](scripts/Export-PolicyInventory.ps1): metadata-only inventory.
- [`tests/ReferencePolicies.Tests.ps1`](tests/ReferencePolicies.Tests.ps1): local policy safety checks.
- [`docs/client-scenario.md`](docs/client-scenario.md): realistic problem statement and assumptions.
- [`docs/security-controls.md`](docs/security-controls.md): design considerations.
- [`docs/deployment-guide.md`](docs/deployment-guide.md): implementation and acceptance gates.
- [`docs/rollback-runbook.md`](docs/rollback-runbook.md): recovery playbook.
- [`portfolio/upwork-portfolio.md`](portfolio/upwork-portfolio.md): client-facing copy.

## Test and evidence policy

Four offline Python JSON/safety checks passed while packaging this repository. PowerShell/Pester and Graph integration were not executed here. Code and JSON are supplied as a reference implementation. The author should run PowerShell/Pester locally or in GitHub Actions, configure a licensed lab tenant, and capture **their own** anonymized screenshots before describing features as validated. Do not claim that a real 200-device organization used this project.

## Security

- No hard-coded credentials, client secrets or access tokens.
- GitHub Actions are designed to require no Microsoft tenant secrets.
- All tenant exports belong under ignored `artifacts/` and should be handled as confidential.
- **No user-wide policies are created**; a pilot group is mandatory.
- Conditional Access starts **report-only**, with mandatory emergency account exclusion.
- Carefully assess legacy clients, admin accounts, licensing, emergency access and access-policy side effects before promoting any policy to enforced.

## Sources

- [Microsoft Graph: create Windows compliance policy](https://learn.microsoft.com/en-us/graph/api/intune-deviceconfig-windows10compliancepolicy-create?view=graph-rest-1.0)
- [Microsoft Graph: create Conditional Access policy](https://learn.microsoft.com/en-us/graph/api/conditionalaccessroot-post-policies?view=graph-rest-1.0)
- [Microsoft: Conditional Access policy planning](https://learn.microsoft.com/en-us/entra/identity/conditional-access/plan-conditional-access)

## License

MIT. The Microsoft product names are used descriptively; this project is not affiliated with or endorsed by Microsoft.

## Publishing

For Dutch publication steps, see [`portfolio/publication-checklist-nl.md`](portfolio/publication-checklist-nl.md). The portfolio copy respects Upwork's portfolio character limits as documented at creation. Recheck platform requirements before submission.
