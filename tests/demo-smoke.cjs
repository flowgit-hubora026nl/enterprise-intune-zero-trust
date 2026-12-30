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
  assert(await page.locator('.n8n-iframe-shell iframe').count() === 1, 'Studio should appear in the portfolio');
  await page.locator('.n8n-advanced summary').click();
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


  // Dedicated full-screen n8n-style architecture explorer.
  const studio = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  studio.on('pageerror', e => errors.push('studio: ' + e.message));
  studio.on('request', req => { if (/^https?:/i.test(req.url())) errors.push('Outbound studio request: ' + req.url()); });
  await studio.goto(pathToFileURL(path.resolve(__dirname, '../docs/n8n-studio.html')).href, { waitUntil: 'load' });
  assert.match(await studio.title(), /Workflow Editor/);
  assert.equal(await studio.locator('.flow-node').count(), 9);
  assert.equal(await studio.locator('.connection').count(), 8);
  await studio.locator('.flow-node[data-node="3"]').click();
  assert.match(await studio.locator('#inspectName').innerText(), /Validation Decision/);
  assert.match(await studio.locator('#inspectStatus').innerText(), /not verified|no verified/i);
  await studio.locator('#closeInspector').click();
  await studio.locator('#zoomIn').click();
  assert.notEqual(await studio.locator('#zoomValue').innerText(), '100%');
  await studio.locator('#fitView').click();
  await studio.locator('#scenarioSelect').selectOption('rejected');
  await studio.locator('#runScenario').click();
  await studio.locator('.flow-node.visited').first().waitFor();
  await studio.locator('#runScenario').waitFor({ state: 'visible' });
  await studio.waitForFunction(() => !document.getElementById('runScenario').disabled, null, {timeout: 6000});
  assert.equal(await studio.locator('.flow-node.visited').count(), 6);
  assert(await studio.locator('#studioTeamsPreview').isVisible(),'Teams notification preview should appear');
  assert.match(await studio.locator('#studioTeamsTitle').innerText(), /exception queue/i);
  assert.match(await studio.locator('#studioTeamsMessage').innerText(), /No Teams message was sent/);
  await studio.locator('#hideStudioTeams').click();
  assert(await studio.locator('#studioTeamsPreview').isHidden());
  await studio.locator('[data-view="executions"]').click();
  assert.match(await studio.locator('#historyJson').innerText(), /SIMULATED/);
  await studio.locator('[data-view="editor"]').click();
  await studio.locator('#workflowSelect').selectOption('csv');
  assert.equal(await studio.locator('.flow-node').count(), 4);
  await studio.locator('#importFile').setInputFiles('docs/assets/reference-n8n-csv-cleanup.json');
  assert.equal(await studio.locator('#workflowSelect').inputValue(), 'local');
  assert.equal(await studio.locator('.flow-node').count(), 4);
  await studio.locator('#workflowSelect').selectOption('enterprise');
  await studio.screenshot({path:'test-artifacts/n8n-studio-desktop.png',fullPage:true});
  const studioMobile = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  studioMobile.on('pageerror', e => errors.push('studio-mobile: '+e.message));
  await studioMobile.goto(pathToFileURL(path.resolve(__dirname,'../docs/n8n-studio.html')).href,{waitUntil:'load'});
  assert.equal(await studioMobile.locator('.flow-node').count(),9);
  const mobileOverflow = await studioMobile.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 3);
  assert(mobileOverflow,'n8n studio has unexpected horizontal page overflow');
  await studioMobile.screenshot({path:'test-artifacts/n8n-studio-mobile.png',fullPage:true});


  // Customer-facing ERP + Teams browser simulation.
  const erpPage = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  erpPage.on('pageerror', e => errors.push('erp-demo: '+e.message));
  erpPage.on('request', req => {
    if (/^https?:/i.test(req.url())) errors.push('Unexpected ERP demo outbound request: '+req.url());
  });
  await erpPage.goto(pathToFileURL(path.resolve(__dirname, '../docs/erp-demo.html')).href,{waitUntil:'load'});
  assert.match(await erpPage.title(), /ERP Sync/);
  assert.match(await erpPage.locator('#payloadPreview').innerText(), /DEMO-1001/);
  await erpPage.locator('#runButton').click();
  await erpPage.waitForFunction(()=>!document.getElementById('runButton').disabled && document.getElementById('runState').textContent.includes('COMPLETE'),null,{timeout:10000});
  assert.equal(await erpPage.locator('.process-step.done').count(),7);
  assert.match(await erpPage.locator('#erpOutput').innerText(), /Northstar Demo Ltd/);
  assert.match(await erpPage.locator('#teamsOutput').innerText(), /ERP Sync Preview Completed/);
  assert.match(await erpPage.locator('#teamsOutput').innerText(), /NOT SENT/);
  assert(await erpPage.locator('#exportResult').isEnabled());
  await erpPage.locator('#scenario').selectOption('rejected');
  await erpPage.locator('#runButton').click();
  await erpPage.waitForFunction(()=>!document.getElementById('runButton').disabled && document.getElementById('runState').textContent.includes('REJECTED'),null,{timeout:10000});
  assert.match(await erpPage.locator('#erpOutput').innerText(), /No ERP update/);
  assert.match(await erpPage.locator('#teamsOutput').innerText(), /ERP Sync Exception/);
  assert.match(await erpPage.locator('#teamsOutput').innerText(), /No external system was changed/);
  await erpPage.screenshot({path:'test-artifacts/erp-and-teams-demo.png',fullPage:true});
  const erpMobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  erpMobile.on('pageerror',e=>errors.push('erp-mobile: '+e.message));
  await erpMobile.goto(pathToFileURL(path.resolve(__dirname,'../docs/erp-demo.html')).href,{waitUntil:'load'});
  assert(await erpMobile.locator('#runButton').isVisible());
  assert(await erpMobile.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth+3),'ERP mobile horizontal overflow');
  await erpMobile.screenshot({path:'test-artifacts/erp-and-teams-mobile.png',fullPage:true});
  // Importable n8n artifact must have no credentials or real network integration.
  const sandboxFlow=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../n8n/flowora-erp-sync-demo.import.json'),'utf8'));
  assert.equal(sandboxFlow.active,false);
  assert.equal(sandboxFlow.nodes.length,11);
  assert(sandboxFlow.nodes.every(n=>n.type!=='n8n-nodes-base.microsoftTeams' && n.type!=='n8n-nodes-base.httpRequest'),'No live Teams/ERP nodes in public sandbox');
  assert(sandboxFlow.nodes.every(n=>!n.credentials),'No credential references in public sandbox workflow');
  assert.deepEqual(errors, [], 'Browser errors or unexpected network requests');
  await browser.close();
  process.stdout.write('PASS: navigation, 200-device policy model, CSV cleanup, workflow, mobile layout and local-only mode.\n');
})().catch(err => { console.error(err); process.exitCode = 1; });
