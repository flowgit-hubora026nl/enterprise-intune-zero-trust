# Security architecture and limitations

| Concern | Reference design | Boundary / caution |
|---|---|---|
| Disk encryption | Windows compliance checks `bitLockerEnabled` and `storageRequireEncryption` | Does **not** configure BitLocker recovery key escrow or encryption settings |
| Boot integrity | Check `secureBootEnabled` | Hardware and firmware suitability need validation |
| User access | CA grant `compliantDevice` | Pilot Windows users only; report-only; not a universal unmanaged-device block |
| Emergency access | Exclude one explicitly supplied emergency account | Organizations should maintain independently secured, tested emergency accounts, typically two |
| Identity | Microsoft Graph delegated permissions | Admin role and tenant licensing required; least privilege by operation |
| Secure changes | Dry-run and independent confirmation on writes | Production use needs formal review and change control |
| Scope | Pilot group included by object ID | No `All` users or tenant-wide assignment |
| Observability | Metadata-only policy listing and sign-in telemetry review runbook | Export script does not read sign-in logs; a manual review is required |
| Mobile | Not included | iOS and Android must be separately scoped and tested |
| Autopilot | Roadmap only | Requires hardware registration, licenses, group assignments and deployment profile testing |

## Threat model (short)

- **Accidental tenant lockout:** reduce by report-only CA and emergency-account exclusion; never switch to enforcement without a tested exclusion.
- **Unexpected device noncompliance:** start with an unassigned compliance policy; test a known pilot device first.
- **Credential exposure:** no secrets in repository; interactive login via Graph module.
- **Unauthorized configuration changes:** review PRs, use separate pilot tenant and two-step change approval.
- **Data leakage through exports:** inventory output may contain real policy names and object IDs; keep outputs local and never commit.
- **False sense of protection:** compliance is one signal, not a complete Zero Trust strategy. Verify guest scenarios, mobile platforms, app registrations and legacy protocols separately.

## Architecture decision: safety over automatic rollout

Automating cross-tenant policy assignments is deliberately excluded. In real consulting, a scripted implementation is only useful if it does not lock the customer out of Microsoft 365. A cautious pilot builds confidence more than an unsafe one-click production rollout.
