# FlowORA — REAL n8n Sandbox, ERP and Teams Demo

The customer-facing browser demo is here:
- [ERP + Teams demo](https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/erp-demo.html)
- [n8n-style architecture explorer](https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/n8n-studio.html)

The browser demo computes real JavaScript logic using **fictional** order records, visually updates
a mock ERP and audit trail, and displays a Teams-style message. This browser page makes NO
outbound n8n, Microsoft, ERP, Redis, Postgres or Teams calls.

The next artifact is more important for your own server:
- **[Download importable credential-free n8n workflow](assets/flowora-erp-sync-demo.import.json)**

This is a distinct, **inactive** n8n workflow with real Webhook, Code, IF and Respond-to-Webhook
nodes. The Code nodes implement a bounded, synthetic order processing pipeline.
It does not contain Microsoft Teams credentials, Microsoft Graph calls, HTTP requests to an ERP,
PostgreSQL connections, Redis connections or persistent writes. The Teams *notification* is a
structured preview object returned in the JSON response.

## Test in self-hosted n8n, locally

1. Download the importable workflow JSON using the link above.
2. Open your n8n editor **locally**, on your own computer, and create a dedicated project or
   sandbox workflow. Do not mix it with your active outreach automations.
3. Choose **Import JSON** and select the downloaded file.
4. Keep it **inactive**. Open the **Webhook | Synthetic Order** node and choose
   **Listen for test event**. Note the TEST URL shown by *your* n8n.
5. On the same machine, use your HTTP client to POST a synthetic order to that test URL.
   A standard local example (adjust the host/port to your environment):

   ```bash
   curl -X POST http://localhost:5678/webhook-test/flowora-sandbox-orders \
     -H "Content-Type: application/json" \
     -d '{"orderId":"DEMO-1001","quantity":2,"scenario":"accepted"}'
   ```

6. Expected outcome: JSON contains a fictional order, an ERP upsert **preview**, a synthetic
   audit event and a `teamsPreview` with `sent:false`.
7. Repeat with `{"orderId":"DEMO-1001","quantity":2,"scenario":"rejected"}` and inspect the
   exception branch. No real Teams message should be sent.
8. Inspect the n8n execution graph and confirm both branches behave as intended.

**Compatibility note:** n8n versions and IF/Respond-to-Webhook node formats can change.
The JSON is structurally checked in CI, but it has not yet been executed on your n8n instance.
If import shows any node or parameter migration warning, review it before testing. Do not
activate or publish the webhook externally until you have a protected isolated demo setup.

## Differences between this demo and your original exported workflow

| Feature | Original exported architecture | Safe importable sandbox |
|---|---|---|
| M365/source webhook | Yes, inactive | Synthetic local test webhook |
| HMAC signature verification | Placeholder, not implemented | Not claimed; local-only input |
| Redis idempotency | A Redis node, not validated | No persistence; intentionally mocked |
| ERP API | Example endpoint, not validated | In-memory ERP preview |
| PostgreSQL audit + DLQ | Unverified mappings | In-memory audit/exception output |
| Microsoft Teams | Real Teams node, placeholder configuration | A Teams-style card payload, **no message sent** |
| External credentials | Present in private export | **None** |
| Production operation | Not demonstrated | Inactive by default; local test only |

## How to show REAL n8n execution to a prospective client

Record a short video **inside your own self-hosted editor** running the sandbox flow with fictitious
data. Hide your n8n URL, credentials, account names and any background workflows. A video showing
nodes turning green and the JSON output is considerably more convincing than a static diagram.

The portfolio can display this video alongside the interactive business demo. If you want
visitors to click a button and actually invoke your n8n backend, a public static GitHub Pages
site is **not sufficient** to safely bridge to your home PC. A separate execution architecture
must be provisioned:

1. Prefer a dedicated n8n DEMO instance/container; never use production API credentials.
2. Make only the sandbox webhook reachable via an authenticated gateway. Do not expose the n8n
   admin editor or the whole computer to the public internet.
3. Put a TLS-capable reverse proxy/tunnel and a server-side gateway between the browser and n8n.
4. The gateway must enforce **fixed synthetic inputs**, request size limits, a strict allowlist,
   timeouts, bot/abuse controls and per-client rate limiting. Store secrets server-side only.
5. Never include API keys, webhook auth tokens or Cloudflare Access service tokens in website JS.
6. Only after an end-to-end live test, label a site button **Live n8n demo**.
7. For actual Microsoft Teams delivery, use a **separate Teams test tenant/channel** with a
   dedicated, least-privilege credential and explicit authorization. Do not send automated
   messages to your production team or clients from a public demo.

## Client-safe commercial wording

**"Try a live-style integration demo built around my n8n architecture. Choose a fictional order
and see the ERP, audit and Teams notification outcomes. The public website runs an isolated
simulation. The importable n8n sandbox workflow lets you inspect the same approach in a real
n8n test environment."**

This wording is intentionally precise. Do not claim real Teams message delivery, a working ERP
API or production customer outcomes until independently verified.

Official documentation:
- https://docs.n8n.io/build/manage-workflows/export-and-import/
- https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
- https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook/
