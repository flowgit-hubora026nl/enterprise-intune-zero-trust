// Playwright smoke tests for the standalone portfolio demo.
// Runs against local file:// content; no real user, tenant or API connection.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox'] });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => {
    if (/^https?:/i.test(req.url())) errors.push('Unexpected outbound request: ' + req.url());
  });
  const entry = path.resolve(__dirname, '../docs/index.html');
  await page.goto(pathToFileURL(entry).href, { waitUntil: 'load' });

  assert.match(await page.title(), /FlowORA/);
  assert.equal(await page.locator('#deviceList .device-row').count(), 15);
  assert.equal(await page.locator('#metric-risk').innerText(), '15');
  await page.locator('#deviceFilter').selectOption('risk');
  assert.match(await page.locator('#devicePagination').innerText(), /15 matching/);
  await page.locator('#requireEncryption').uncheck();
  assert.equal(await page.locator('#metric-risk').innerText(), '7');
  await page.locator('#requireOS').uncheck();
  assert.equal(await page.locator('#metric-risk').innerText(), '0');
  await page.locator('#requireDefender').check();
  assert.notEqual(await page.locator('#metric-risk').innerText(), '0');
  fs.mkdirSync('test-artifacts', { recursive: true });
  await page.locator('#requireDefender').uncheck();
  await page.locator('#requireEncryption').check();
  await page.locator('#requireOS').check();
  await page.locator('#panel-intune').screenshot({ path: 'test-artifacts/endpoint-security-demo.png' });

  await page.locator('#tab-csv').click();
  assert.equal(await page.locator('#beforeTable tbody tr').count(), 8);
  assert.match(await page.locator('#afterCount').innerText(), /6 cleaned/);
  assert.match(await page.locator('#savedRows').innerText(), /2 removed/);
  assert(await page.locator('#csvDownload').isEnabled());
  await page.locator('#panel-csv').screenshot({ path: 'test-artifacts/csv-cleanup-demo.png' });

  await page.locator('#tab-workflow').click();
  assert.match(await page.locator('#n8nWorkflowName').innerText(), /M365.*ERP/);
  assert.equal(await page.locator('.n8n-node').count(), 9);
  assert.equal(await page.locator('#n8nConnections').innerText(), '8');
  assert.match(await page.locator('#n8nSource').innerText(), /Sanitized design/);
  await page.locator('#n8nScenario').selectOption('rejected');
  await page.locator('#n8nTrace').click();
  assert.equal(await page.locator('.n8n-node.trace-visited').count(), 6);
  assert.match(await page.locator('#n8nTraceResult').innerText(), /illustrative rejected-event route/i);
  await page.locator('#panel-workflow').screenshot({ path: 'test-artifacts/m365-erp-n8n-architecture.png' });
  await page.locator('#n8nPreset').selectOption('csv');
  assert.equal(await page.locator('.n8n-node').count(), 4);
  assert.equal(await page.locator('#n8nConnections').innerText(), '3');
  await page.locator('#n8nImport').setInputFiles('docs/assets/reference-n8n-csv-cleanup.json');
  assert.equal(await page.locator('#n8nSource').innerText(), 'Local JSON import');
  await page.locator('.n8n-node').nth(2).click();
  assert.match(await page.locator('#n8nSelectedName').innerText(), /Normalize/);
  await page.locator('#n8nSafeExport').click();
  await page.locator('#n8nReset').click();
  await page.locator('#n8nPreset').selectOption('enterprise');
  assert.equal(await page.locator('.n8n-node').count(), 9);
  await page.locator('.workflow-legacy summary').click();
  await page.locator('#workflowName').fill('Alex Morgan');
  await page.locator('#workflowType').selectOption('offboard');
  await page.locator('#workflowRun').click();
  await page.locator('#workflowState').getByText('COMPLETE (DEMO)').waitFor({ timeout: 10000 });
  assert.equal(await page.locator('#workflowSteps li.done').count(), 5);
  assert.match(await page.locator('#workflowLog').innerText(), /No Graph API calls/);
  assert(await page.locator('#workflowExport').isEnabled());
  await page.locator('#panel-workflow').screenshot({ path: 'test-artifacts/workflow-automation-demo.png' });

  fs.mkdirSync('test-artifacts', { recursive: true });
  await page.screenshot({ path: 'test-artifacts/flowora-desktop.png', fullPage: true });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', e => errors.push(e.message));
  await mobile.goto(pathToFileURL(entry).href, { waitUntil: 'load' });
  assert.equal(await mobile.locator('.solution-card').count(), 3);
  assert(await mobile.locator('#tab-csv').isVisible());
  const noOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 3);
  assert(noOverflow, 'Horizontal overflow detected on mobile viewport');
  await mobile.screenshot({ path: 'test-artifacts/flowora-mobile.png', fullPage: true });

  assert.deepEqual(errors, [], 'Browser errors or unexpected network requests');
  await browser.close();
  process.stdout.write('PASS: navigation, 200-device policy model, CSV cleanup, workflow, mobile layout and local-only mode.\n');
})().catch(err => { console.error(err); process.exitCode = 1; });
