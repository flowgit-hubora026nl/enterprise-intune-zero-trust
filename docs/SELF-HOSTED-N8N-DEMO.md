# FlowORA n8n Studio — Self-hosted n8n integration plan

The public site at [n8n-studio.html](n8n-studio.html) is an **independent n8n-style architecture explorer**.
Its featured M365/ERP graph comes from a **sanitized inactive export**. It is not a logged-in n8n
editor and does not execute workflow steps on the self-hosted machine.

## What exists today

- Full-screen pan/zoom canvas with 9 sanitized architecture nodes and the two IF branches.
- Node inspector that explains each operation and the implementation gaps.
- Local JSON workflow import (max 2 MB, up to 80 nodes); only names, types,
  relative positions and connections are used. No JSON is uploaded.
- Demo-only accepted/rejected event routing with generated local execution history.
- Separate, importable [CSV cleanup reference](assets/reference-n8n-csv-cleanup.json).
- A back-link and embedded preview in the main FlowORA portfolio.

The featured M365/ERP export had placeholder signature validation, an inactive flag and
unverified downstream setup. Do not describe this integration as verified or production-ready.

## The owner's n8n instance runs on a personal PC

**Do not put the n8n editor URL, API key, credentials or local IP in a public GitHub repository
or in a browser's JavaScript.** Do not forward the n8n editor port from a home router just for a demo.
An unauthenticated webhook may be abused if exposed directly.

A public GitHub Pages site is static: it cannot securely authenticate users or safely store an
n8n API token on your behalf.

## If you later want a real, clickable n8n execution

1. Make a separate, isolated n8n **demo workflow** with no access to the production tenant,
   CRM, mailbox or client database.
2. Allow only a small, schema-validated set of synthetic input options — for example
   accepted or invalid, not arbitrary recipient addresses, URLs or text.
3. Put a small backend between the public UI and n8n. The backend stores secrets server-side,
   rate-limits requests, rejects invalid input, and imposes timeouts and output-size limits.
4. Use a securely deployed endpoint with TLS, appropriate authentication/abuse controls
   and preferably a distinct test environment. Avoid exposing the n8n administration UI.
5. Log only synthetic event IDs and operational status; do not retain visitor data or
   publish execution logs containing customer records.
6. Independently validate the workflow before presenting it as live.

**This has not been set up or connected.** A dedicated hosting environment and endpoint must
be selected and approved before this stage.

## How to show genuine n8n skills safely

- Use the real workflow architecture, but remove credentials, endpoint URLs,
  header values, tokens, client names, account IDs, webhook identifiers and real data.
- Display implementation scope and known gaps instead of inventing outcomes.
- If desired, record a short walkthrough directly in the self-hosted editor using
  synthetic data, with all instance URLs, secrets, browser account details and logs hidden.
- Keep an importable, credential-free demonstration workflow in source control.

Official product documentation:
- https://docs.n8n.io/build/manage-workflows/export-and-import/
- https://docs.n8n.io/connect/n8n-api/authentication/
