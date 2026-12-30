# Deployment and validation guide

> **Lab / pilot only.** This repository has not been validated against a live Microsoft tenant. The code creates objects if explicitly approved; it does not configure full device management.

## Prerequisites

1. PowerShell 7.2+ with `Microsoft.Graph.Authentication` and a compatible Microsoft Graph PowerShell SDK installation.
2. A test tenant with applicable Microsoft Intune and Entra licensing.
3. A pilot security group containing only designated test users.
4. One or more tested emergency-access accounts; pass a user object ID to the script's exclusion parameter.
5. A qualified operator with the Graph scopes and roles needed for Intune policy and Conditional Access policy creation.
6. Change approval, a test computer, and a rollback owner.

## Phase 0 — offline validation

```powershell
./scripts/Preview-ReferencePolicies.ps1
Install-Module Pester -Scope CurrentUser
Invoke-Pester ./tests
```

Examine the payload shape, especially assignment strategy, CA scope, required scheduled actions and any tenant-specific device prerequisites. Run `Invoke-ScriptAnalyzer` on scripts as a pre-commit check.

## Phase 1 — pilot-safe creation

1. Sign in to the intended test tenant as an authorized administrator.
2. Export a metadata inventory with `Export-PolicyInventory.ps1` for the change record (store securely).
3. Run `Deploy-ReferencePolicies.ps1` **without `-Apply`** and review the JSON payload.
4. Confirm the group and excluded emergency account are legitimate object IDs.
5. Run with `-Apply` only after review; accept confirmation prompts separately.
6. Verify in Intune that the compliance policy exists and **has no assignments**.
7. Verify in Entra that the Conditional Access policy is **report-only**, targets pilot users and explicitly excludes emergency access.

## Phase 2 — manually assign and test

This version intentionally **does not assign policies**. Use the admin portal under a change ticket after reviewing the impact.

Pilot acceptance criteria:

- Pilot device enrolls and reports compliance state as expected.
- Encryption/secure-boot criteria are correctly reflected (do not assume compliance implies configuration management).
- Non-pilot users are unaffected.
- Emergency access is excluded and can be used after normal sign-in is unavailable.
- Conditional Access report-only results match expectations across browser and modern clients.
- There is a documented rollback owner and a tested procedure.

## Phase 3 — full-scale rollout design (future work)

Plan Autopilot enrollment, company portal/app deployment, configuration profiles, device filters, MAM where relevant, dynamic membership, policy conflicts, geographic offices/time zones, helpdesk support, pilot expansion and a 30/60/90-day rollout roadmap.

**Important:** Implementing an automatic full production policy rollout is outside this repository's current scope.
