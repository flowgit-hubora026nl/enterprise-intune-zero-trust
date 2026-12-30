# FlowORA — Client-facing demo cards and Upwork portfolio copy

> **Publication honesty:** These are independent reference implementations and interactive demos.
> They are not paid client engagements, client testimonials or proof of customer ROI. Do not copy
> screenshots from a real organization's tenant. Screenshots supplied by CI contain synthetic data.

## Portfolio overview

**Title:** Microsoft Intune, CSV Cleanup & n8n Workflow Automation — Interactive Demos

**One-line summary:** Try hands-on demos of Microsoft endpoint controls, data quality automation, and employee lifecycle workflows before discussing a production engagement.

**Project overview:**
I work on practical Microsoft 365 administration, endpoint management and business automation.
This independent portfolio illustrates how I approach scoping, change control, data quality
and auditable processes. Every demo is interactive, uses synthetic or browser-local data, and
has reviewable code. It is not a representation of prior paid client work.

---

## Case 01 — Enterprise Endpoint Security and Intune

**Recommended Upwork title:** Microsoft Intune & Entra Conditional Access — Reference Deployment

**The challenge:** A distributed organization needs consistent device compliance and carefully
tested access controls, without accidentally locking out staff or emergency administrator accounts.

**What you can try:** Inspect a fictitious fleet of 200 Windows and mobile endpoints. Search,
filter at-risk devices, select individual records, and change policy criteria to see the simulated
compliance impact. The underlying repository also contains guarded PowerShell and Microsoft Graph
policy generators, report-only Conditional Access defaults, rollout notes and offline tests.

**My approach:** Begin with an assessment, define a pilot group, document exceptions, validate
in report-only mode and require explicit authorization before live changes.

**Scope note:** The interactive fleet is entirely synthetic. Microsoft tenant integration,
Autopilot provisioning, BitLocker configuration and live enforcement are not demonstrated.

**Service concept:** Intune compliance and Conditional Access pilot review / deployment planning.

---

## Case 02 — CSV Data Cleanup and Deduplication

**Recommended Upwork title:** CSV Data Cleanup Automation — Working In-Browser Tool

**The challenge:** Duplicate rows, inconsistent casing and whitespace create unnecessary manual work
in spreadsheet-driven operations and imports.

**What you can try:** Load sample data or select a local CSV. Trim cells, normalize email fields,
choose a duplicate key, remove duplicates, compare before/after tables, and export a cleaned CSV.
The actual processing runs in the browser without sending the selected file to a server.

**My approach:** Understand source data, define matching rules, preserve a reviewable source copy,
test edge cases, and document downstream import requirements.

**Scope note:** This is a working sample tool, not a fully validated enterprise ETL platform.
The 2 MB / 5,000-row cap is a deliberate demo limit. Preview only displays the first 25 records.
Formula-like exported cells are escaped to mitigate spreadsheet injection.

**Service concept:** Small fixed-scope cleanup, deduplication and workflow automation project.

---

## Case 03 — n8n Workflow Automation

**Recommended Upwork title:** n8n Automation & Workflow Design — Interactive Workflow Explorer

**The challenge:** Companies often want repeatable business automations but need to understand
what each workflow does, where data travels and what safeguards exist before granting access.

**What you can try:** Inspect a sanitized nine-node M365 ↔ ERP integration architecture
based on a business-owned n8n export. Click each integration step and trace an example accepted
or rejected event without connecting to production. Switch to a separate, runnable CSV-cleanup
reference workflow, which generates synthetic records, normalizes emails and removes duplicates.
You can also load a local n8n JSON export to inspect its topology without uploading it.

**My approach:** Map the business process, approve inputs and expected results, design safe
failure handling, validate using synthetic test records, then deploy only with documented
scope and access controls.

**Scope note:** The M365/ERP architecture originated from my own n8n export, but it was
inactive, includes unfinished settings and has not been validated in production. Its public
diagram removes identifiers, credentials and execution parameters. The independent CSV sample
is runnable in an n8n lab, but is not evidence of live ERP synchronization. No paid client
work or verified outcomes are claimed.

**Service concept:** n8n automation architecture review, fixed-scope workflow build / improvement and safe integration testing.

[Read the detailed M365 / ERP case study](CASE-STUDY-N8N-M365-ERP.md).

---

## Recommended demo walkthrough

1. Show the portfolio home page and reassure the customer: no login, no real customer data.
2. Open the example matching their project rather than demonstrating all three every time.
3. Invite them to interact: adjust a policy, clean a sample spreadsheet, or explore a real n8n workflow topology.
4. Explain what is working today vs. what a production engagement would require.
5. Offer a scoped first milestone with deliverables, validation criteria and communication
   through the platform where the engagement originated.

## Publishing checklist

- [ ] GitHub Pages enabled: repository Settings → Pages → Deploy from branch: main /docs.
- [ ] Open the published URL and test all three demos on desktop and mobile.
- [ ] Review the latest GitHub Actions **Interactive demo browser checks** job.
- [ ] Download its screenshots artifact for graphics. Do not hide the synthetic-data label.
- [ ] Upload three separate Upwork portfolio entries for the three capability areas.
- [ ] Link to the public GitHub repository only where platform rules permit.
- [ ] Use a consistent business name/logo and remove any placeholder positioning.
- [ ] Do not claim production integrations, real client results or reviews without evidence.

## Source and demo links

- [GitHub repository](https://github.com/flowgit-hubora026nl/enterprise-intune-zero-trust)
- [Publishing guide](DEMO-LAUNCH.md)
- **Planned Pages URL (after publishing is enabled):**
  https://flowgit-hubora026nl.github.io/enterprise-intune-zero-trust/
