# Rollback playbook

**Scope:** two reference objects only — one Windows compliance policy and one report-only Conditional Access policy. This document contains operator steps, not an automated delete script.

## Before testing

- Record the created object IDs in the change ticket (not GitHub).
- Confirm appropriate admin and emergency-access paths independently.
- Confirm a person is accountable for rollback.
- Make sure no compliance assignments or CA enforcement settings were introduced outside the planned pilot.

## If pilot sign-ins unexpectedly fail

1. Verify the identity of the affected user, device and policy evaluation path.
2. Check the tenant's Conditional Access policy state, target groups and report-only assessment; remember that report-only policies should not themselves enforce denial.
3. If any production policy was changed separately, follow that policy's approved rollback plan.
4. Revert pilot assignments or disable the affected pilot Conditional Access policy through the admin portal as necessary, using authorized administrator access.
5. Capture sanitized sign-in findings and open a root-cause review.

## If compliance policy affects devices

1. Remove pilot group assignment from the compliance policy after assessing dependencies.
2. Confirm policy status changes across tested devices; allow for device check-in timing.
3. Check other compliance and Conditional Access policies before concluding access is restored.
4. Delete reference objects only when the change owner confirms there are no dependencies.

## Evidence to retain

- Ticket number, deployment time, created object IDs, rollback reason, screenshots with identifying data obscured and verification sign-off.
