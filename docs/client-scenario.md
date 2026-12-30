# Hypothetical customer brief

**Scenario type:** independent reference project; not a real client or commission.

A fictional services firm employs 150–175 remote employees across five countries using approximately 200 corporate Windows laptops. It wants centrally managed device configurations, secure access to Microsoft 365, standard deployment and a consistent leaver process.

## Business outcomes (targets; not achieved results)

1. Reduce unmanaged Windows endpoints with an inventory and controlled enrollment.
2. Define pilot compliance signals for encryption and secure boot.
3. Evaluate Conditional Access in report-only mode before enforcing it.
4. Prepare zero-touch onboarding requirements for a future Autopilot phase.
5. Produce auditable implementation documents, rollback plan and handover materials.

## Assumptions

- All users, groups, device IDs and organization details are fictional.
- Microsoft licensing must be independently assessed; Intune and appropriate Entra ID capabilities are not free.
- Corporate Windows endpoints are in scope. iOS / Android policy design is excluded from this first deliverable.
- Preventing sign-in from personal devices requires more than a single policy; unsupported edge cases and alternate access routes must be assessed.
- The 200-device scale is a design constraint, not tested throughput.

## Definition of done for the reference repository

- Valid policy payloads exist with explicit safe defaults.
- Dry-run does not contact Microsoft Graph.
- A guarded, permission-aware create path is available for authorized lab testing.
- The CI workflow is documented and test scripts are included.
- Security assumptions, risks, pilot gates and rollback are documented.
