# M365 ↔ ERP Event Sync — n8n Architecture Case

> **Independent portfolio work.** This case is based on a real n8n workflow export supplied by the
> portfolio owner. The publicly displayed graph has been carefully sanitized. The source export
> was **inactive** and includes unfinished configuration. No customer deployment, verified
> transaction volume, security certification, production availability or achieved ROI is claimed.

## The business challenge

When business records move between Microsoft 365 systems and an ERP/CRM, repeated events,
malformed payloads and unreliable downstream services can cause duplicate updates or silent failures.

The objective is a reviewable integration pattern that separates intake, validation, processing,
audit events and exception handling.

## Explore the interactive design

[Open the FlowORA n8n explorer](./index.html#laboratory) and choose
**n8n Workflows → M365 / ERP architecture**.

The viewer shows **nine node roles and eight connections** extracted from the business-owned
workflow topology. It lets visitors select nodes and trace two *illustrative* paths, one accepted
and one rejected. Neither path triggers an n8n execution or a Microsoft API call.

| Stage | Role in the exported architecture | Evidence level |
|---|---|---|
| Event intake | Webhook receives a business event | Node exists in export |
| Authenticity & event key | Planned signature and deduplication key | **Code placeholder** |
| Deduplication | Redis lookup component | Node exists; end-to-end behavior unverified |
| Validation | Conditional routing stage | Node exists; prerequisite schema validation not proven |
| Batching | Limited batch stage | Node exists; full-loop behavior unverified |
| ERP update | External HTTP request | Example endpoint, not a connected production endpoint |
| Audit record | PostgreSQL logging stage | Node exists; field mappings not validated |
| Exception queue | PostgreSQL failure branch | Node exists; failure retention unverified |
| Operations notification | Teams message stage | Node exists; configured execution unverified |

## Architecture overview

```mermaid
flowchart LR
  A[Incoming business event] --> B[Signature and event-key design]
  B --> C[Deduplication lookup]
  C --> D{Validation decision}
  D -->|accepted| E[Batch processing]
  E --> F[ERP update request]
  F --> G[Audit record]
  D -->|rejected| H[Exception queue]
  H --> I[Operations notification]
```

This diagram represents topology, **not operational success**. The production implementation
would also need explicit error routing for failed updates and other scenarios.

## From reference architecture to production-ready delivery

1. **Verify integrity:** implement real webhook verification using secure key management,
   stable idempotency keys and replay controls.
2. **Validate inputs:** explicit JSON schema validation and correct pass/fail data routing.
3. **Control retries:** bounded exponential backoff and clear handling for API rate limits.
4. **Protect downstream systems:** idempotent ERP writes, small batches, timeouts and
   operational concurrency limits.
5. **Observe outcomes:** database mappings, safe logs, failure replay, incident alerts,
   rollback and reconciliation procedures.
6. **Prove results:** synthetic integration tests, failure-injection tests and a
   separately approved pilot before production activation.

## Why this matters

The design emphasizes safe integration boundaries, duplicate-event awareness, traceability
and controlled exception handling. It also makes implementation limitations transparent.
For a paid engagement, each control should be translated into acceptance criteria, validated
in a customer-approved non-production environment, and documented at handover.

## Data handling and source policy

The public site and the [sanitized topology](assets/m365-erp-topology.public.json) contain
**no credential references, webhook identifiers, instance IDs, endpoint URLs, execution data,
company-specific records or original Code-node parameters**. The raw export remains private.

A separate [runnable CSV-cleanup n8n example](assets/reference-n8n-csv-cleanup.json) is provided
for people who want to import an independently developed workflow into their own n8n lab. It
is *not* this ERP integration and must not be presented as proof of ERP connectivity.

**Service concept:** n8n integration architecture review, secure workflow implementation,
operational exception-handling and integration testing — priced only after a scoped discovery.
