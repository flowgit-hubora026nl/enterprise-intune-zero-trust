# FlowORA Interactive Engineering Lab — publishing guide

This repository includes a self-contained, no-build portfolio site at [index.html](index.html).
The site showcases **three** demonstrators:

1. **Endpoint security:** A deterministic, fictitious 200-device inventory with searchable policy findings.
2. **CSV cleanup:** Real browser-local parsing, trimming, email normalization, deduplication and CSV export.
3. **M365 lifecycle workflow:** Local simulation of employee onboarding/offboarding with a downloadable synthetic audit log.

All demonstration UI and business logic live in docs/index.html and docs/assets/. No analytics,
CDN assets, cookies, Microsoft Graph calls, email sending, cloud storage or backend connection.

## Publish on GitHub Pages

A repository administrator must enable GitHub Pages once:

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch **main** and folder **/docs**, then click **Save**.
4. Once the Pages build completes, verify the site at:
   https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/

The URL is a **planned publication URL** until GitHub Pages is enabled. Do not claim it is live
before opening it and checking the interactive features.

GitHub Pages documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## How to verify

1. Open the published site on desktop and on a mobile browser.
2. **Security:** default risk count 15. Uncheck disk encryption → 7. Uncheck OS → 0.
3. **CSV:** load included sample, see 8 source records, 6 result records, 2 duplicates removed.
4. **Workflow:** submit fictitious user, wait for five simulated stages, export JSON log.
5. Check browser console for errors. Confirm no outbound requests while interacting with demos.
6. Review GitHub Actions job "Interactive demo browser checks" and its screenshots.

The Pages UI uses no external services and remains functional in a file:// browser.
The static browser tests use Google Chrome on GitHub Actions.

## Responsible client presentation

- Present this as an **independent reference portfolio** and **not** as a paid client engagement.
- The security dashboard data are synthetic. It neither exports nor discovers devices from a tenant.
- The workflow audit trail and approval steps are simulated, not evidence of live M365 changes.
- The CSV processor is a working local tool. It does not store/upload file content.
- Tenant deployment requires explicit scope, licensing, permission review, a lab validation phase,
  change approval and a documented rollback plan.
- Never paste private tenant IDs, client records, secrets, or real employee data into a public demo.
- For Upwork, keep pre-contract communications on-platform and comply with its current policies.

## Client presentation idea

**Headline:** Secure and automate your Microsoft 365 environment — with systems you can inspect before committing.

**Short pitch:** Explore three hands-on demos: an endpoint compliance simulator, real in-browser CSV
data cleanup, and a sample employee lifecycle workflow. Every capability has documented limitations.
Ask for a scoped pilot before any production change.

**Suggested 60-second walkthrough:** Start at the landing page → switch policy criteria →
load and clean the demo CSV → run the onboarding workflow → show the source repository and CI result.

## Technical note

The independent Intune reference implementation in the repository root is **not the web demo**.
Its live Microsoft Graph write path remains untested in a tenant. This demonstration adds no permission
or secret to that code and does not change policy defaults.
