# Publishing genuine n8n automations — FlowORA

The portfolio's **n8n Workflow Explorer** displays the topology of exported n8n workflows.
It reads a JSON file in the visitor's browser and shows node names, types and connections.
**It does not connect to your account, run workflows, or upload JSON to any server.**

The project also includes a runnable, credential-free [reference workflow](assets/reference-n8n-csv-cleanup.json)
that creates synthetic records, trims fields, normalizes emails and deduplicates them.
This is **our sample**, not an export from your business n8n account.

## How to export your actual workflow safely

1. Open a flow in your **n8n** account.
2. Open the workflow menu (three dots) in the editor.
3. Choose **Export JSON**.
4. Save the file locally.
5. Before sharing it, inspect and remove **all credentials, credential names, business/client names, email addresses,
   webhook URLs and paths, API URLs with tokens, Authorization headers, secrets, access tokens, personal records,
   code-embedded passwords, node parameters, environment-specific values and any private workflow notes**.
6. Test the sanitized copy with **Load n8n JSON** on the FlowORA demo site.

**Do not place raw n8n exports in a public GitHub repository.** n8n documentation warns that exported
workflows can contain credential names and IDs, and HTTP Request nodes can contain authentication headers.

Source: [n8n Export and Import documentation](https://docs.n8n.io/build/manage-workflows/export-and-import/).

## How to make a *published* case study

A potential client does not need your exact private configuration. The final public case can consist of:

- A tailored, approved public workflow diagram with generic node labels and app icons.
- A 30–60 second walkthrough with synthetic input and output.
- A short explanation of the business problem, workflow safeguards, manual approvals, and measurable tests.
- A link to an independently verifiable test or a sanitized reference workflow.
- A clear disclosure: **self-built portfolio case, not a commissioned client project**.

The browser provides **Download public-safe overview**. It deliberately replaces workflow and node names
with generic labels and removes all parameters, expressions, credentials, IDs and data. Its node-type
summary can still reveal integrations; **review before publishing**.

If you provide actual workflows for the showroom, choose 1–3 examples and approve the sanitized
material before we put any of it on a public website.

## Live interactive execution: a separate architecture

A production n8n instance should never be exposed through a browser-embedded API key.

To let visitors trigger a **real** automation safely:

1. Create a separate demo-only workflow and credentials/environment.
2. Accept only synthetic, schema-validated inputs from a limited set of options.
3. Proxy requests through an authenticated, rate-limited backend.
4. Apply anti-abuse controls, timeouts, small response limits, and logging without collecting personal data.
5. Avoid outbound sales emails, changes to client tenants, paid external calls and production credentials.
6. Review and test failure handling before enabling a public “Run demo” button.

The n8n REST API uses an `X-N8N-API-KEY` credential; it **must never** be embedded in the
public GitHub Pages JavaScript. The currently published viewer has **no API key or webhook URL**.

Source: [n8n Public REST API authentication](https://docs.n8n.io/connect/n8n-api/authentication/).

## Next step

Export one **non-sensitive** workflow from your account and send its carefully reviewed/sanitized JSON to
the assistant, or share screenshots of the nodes if you cannot safely provide the file.
The assistant can then prepare a customer-facing, specifically tailored, approved diagram and demo.
