/* FlowORA Interactive Engineering Lab
 * Standalone browser-only demonstrations. No network calls, telemetry or credentials.
 * Sample security data and workflow events are synthetic.
 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var repo = 'https://github.com/flowgit-hubora026nl/enterprise-intune-zero-trust';
  var today = new Date();
  var pad = function (x) { return String(x).padStart(2, '0'); };
  var dateLocal = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());

  // Accessible tab navigation.
  var tabs = Array.from(document.querySelectorAll('.demo-tab'));
  function showTab(key, focus) {
    tabs.forEach(function (b) {
      var active = b.dataset.demo === key;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
      $('panel-' + b.dataset.demo).hidden = !active;
      if (active && focus) b.focus();
    });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { showTab(b.dataset.demo); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      var next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      showTab(tabs[next].dataset.demo, true);
    });
  });
  document.querySelectorAll('[data-open-demo]').forEach(function (b) {
    b.addEventListener('click', function () {
      showTab(b.dataset.openDemo);
      $('laboratory').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Direct links from Upwork can open a specific demo without revealing any account data.
  var requestedDemo = new URLSearchParams(window.location.search).get('demo');
  if (['intune', 'csv', 'workflow'].includes(requestedDemo)) showTab(requestedDemo);

  // 01: Synthetic endpoint compliance. All entities and findings are generated locally.
  var first = ['Alex', 'Sam', 'Taylor', 'Jordan', 'Morgan', 'Cameron', 'Charlie', 'Avery', 'Reese', 'Quinn', 'Harper', 'Riley', 'Jamie', 'Robin', 'Casey', 'Drew'];
  var last = ['Morgan', 'Lee', 'Nguyen', 'Brown', 'Jones', 'Taylor', 'Patel', 'Miller', 'Chen', 'Smith', 'Wilson', 'Garcia', 'Walker'];
  var departments = ['Operations', 'Finance', 'Sales', 'Engineering', 'HR', 'Support'];
  var locations = ['Amsterdam', 'London', 'Berlin', 'Dublin'];
  var devices = Array.from({ length: 200 }, function (_, i) {
    return {
      id: 'WKS-' + String(i + 1).padStart(4, '0'),
      owner: first[i % first.length] + ' ' + last[(i * 3 + Math.floor(i / 16)) % last.length],
      dept: departments[(i * 7 + Math.floor(i / 7)) % departments.length],
      location: locations[i % locations.length],
      platform: i % 10 < 7 ? 'Windows 11' : (i % 10 < 9 ? 'iOS' : 'Android'),
      encrypted: i >= 8,
      currentOS: i < 8 || i >= 15,
      defender: i % 11 !== 0
    };
  });
  var selectedDevice = null;
  function findings(d) {
    var issues = [];
    if ($('requireEncryption').checked && !d.encrypted) issues.push('Disk encryption missing');
    if ($('requireOS').checked && !d.currentOS) issues.push('Outdated operating system');
    if ($('requireDefender').checked && !d.defender) issues.push('Endpoint protection not verified');
    return issues;
  }
  function detail(d) {
    var target = $('deviceDetail');
    target.replaceChildren();
    var title = document.createElement('h4');
    title.className = 'detail-title';
    title.textContent = d.id + ' · ' + d.owner;
    target.appendChild(title);
    var list = document.createElement('ul');
    list.className = 'detail-list';
    var fields = [
      ['Platform', d.platform],
      ['Department', d.dept + ' · ' + d.location],
      ['Encryption', d.encrypted ? 'Reported enabled' : 'Not reported'],
      ['OS version', d.currentOS ? 'Current' : 'Outdated'],
      ['Protection', d.defender ? 'Reported healthy' : 'Review required'],
      ['Scenario', findings(d).length ? findings(d).join('; ') : 'Compliant with selected criteria']
    ];
    fields.forEach(function (entry) {
      var li = document.createElement('li');
      var b = document.createElement('strong');
      b.textContent = entry[0] + ': ';
      li.appendChild(b);
      li.appendChild(document.createTextNode(entry[1]));
      list.appendChild(li);
    });
    target.appendChild(list);
  }
  function renderDevices() {
    var search = $('deviceSearch').value.toLowerCase().trim();
    var filter = $('deviceFilter').value;
    var risk = devices.filter(function (d) { return findings(d).length > 0; }).length;
    $('metric-compliant').textContent = String(200 - risk);
    $('metric-risk').textContent = String(risk);
    $('metric-compliance-rate').textContent = ((200 - risk) / 2).toFixed(1) + '% under current scenario';
    $('scenarioRiskCount').textContent = String(risk);
    $('scenarioProgress').style.width = (risk / 2) + '%';
    var list = devices.filter(function (d) {
      var matches = (d.id + ' ' + d.owner + ' ' + d.dept + ' ' + d.platform).toLowerCase().includes(search);
      return matches && (filter === 'all' || (filter === 'risk' && findings(d).length) || (filter === 'ok' && !findings(d).length));
    });
    var node = $('deviceList');
    node.replaceChildren();
    list.slice(0, 15).forEach(function (d) {
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'device-row' + (d.id === selectedDevice ? ' selected' : '');
      row.setAttribute('aria-label', 'Inspect ' + d.id + ' for ' + d.owner);
      var avatar = document.createElement('span');
      avatar.className = 'device-avatar';
      avatar.textContent = d.owner.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('');
      var meta = document.createElement('span');
      meta.className = 'device-meta';
      var name = document.createElement('strong');
      name.textContent = d.id + ' · ' + d.owner;
      var note = document.createElement('small');
      note.textContent = d.platform + ' · ' + d.dept;
      meta.append(name, note);
      var chip = document.createElement('span');
      chip.className = 'status-chip' + (findings(d).length ? ' risk' : '');
      chip.textContent = findings(d).length ? 'Review' : 'Compliant';
      row.append(avatar, meta, chip);
      row.addEventListener('click', function () { selectedDevice = d.id; detail(d); renderDevices(); });
      node.appendChild(row);
    });
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'detail-empty';
      empty.textContent = 'No devices match this filter.';
      node.appendChild(empty);
    }
    $('devicePagination').textContent = 'Showing ' + Math.min(list.length, 15) + ' of ' + list.length + ' matching synthetic endpoints.';
    var selected = devices.find(function (d) { return d.id === selectedDevice; });
    if (selected) detail(selected);
  }
  ['deviceSearch', 'deviceFilter', 'requireEncryption', 'requireOS', 'requireDefender'].forEach(function (id) {
    $(id).addEventListener(id === 'deviceSearch' ? 'input' : 'change', renderDevices);
  });
  renderDevices();

  // 02: Genuine in-browser CSV parsing, normalization, deduplication and export.
  var sampleCSV = 'Name,Email,Company,Country\n" Alex Morgan ","ALEX@example.com","Northstar Co","NL"\n"Alex Morgan","alex@example.com","Northstar Co","NL"\n"Sam Lee"," sam.lee@example.com ","Cedar Labs","UK"\n"Avery Cole","not-an-email","Beacon Studio","US"\n"Jamie Park","jamie@example.com","Acme Group","DE"\n"Jamie Park","JAMIE@example.com","Acme Group","DE"\n"Taylor Reed","taylor@example.com","Beacon Studio","NL"\n"Robin Fox","robin@example.com","Maple Works","FR"\n';
  var original = null, cleaned = null, activeHeaders = [];
  function delimiterOf(text) {
    var firstLine = text.split(/\r\n|\n|\r/)[0] || '';
    var options = [',', ';', '\t'];
    function countSep(line, sep) {
      var quote = false, n = 0;
      for (var i = 0; i < line.length; i++) {
        if (line[i] === '"') {
          if (quote && line[i + 1] === '"') i++; else quote = !quote;
        } else if (line[i] === sep && !quote) n++;
      }
      return n;
    }
    return options.reduce(function (a, b) { return countSep(firstLine, b) > countSep(firstLine, a) ? b : a; });
  }
  function parseCSV(text) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var sep = delimiterOf(text), rows = [], row = [], cell = '', quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
        } else cell += c;
      } else {
        if (c === '"' && cell === '') quoted = true;
        else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n' || c === '\r') {
          if (c === '\r' && text[i + 1] === '\n') i++;
          row.push(cell); if (row.some(function (x) { return x.trim(); })) rows.push(row);
          row = []; cell = '';
          if (rows.length > 5001) throw new Error('Maximum 5,000 data rows supported.');
        } else cell += c;
      }
    }
    if (quoted) throw new Error('Malformed CSV: an enclosed quote was never closed.');
    row.push(cell);
    if (row.some(function (x) { return x.trim(); })) rows.push(row);
    if (rows.length < 2) throw new Error('Add a header row and at least one data row.');
    if (rows.length > 5001) throw new Error('Maximum 5,000 data rows supported.');
    var headers = rows[0].map(function (x) { return x.trim(); });
    if (headers.some(function (x) { return !x; }) || new Set(headers.map(function (x) { return x.toLowerCase(); })).size !== headers.length)
      throw new Error('Column names must be nonempty and unique.');
    var data = rows.slice(1).map(function (cells, i) {
      if (cells.length > headers.length || (cells.length !== headers.length && cells.some(function (x) { return x.trim(); })))
        throw new Error('Column count mismatch on CSV row ' + (i + 2) + '.');
      while (cells.length < headers.length) cells.push('');
      return cells.slice(0, headers.length);
    });
    return { headers: headers, rows: data };
  }
  function showError(message) {
    $('csvError').hidden = !message;
    $('csvError').textContent = message || '';
  }
  function makeTable(id, csv) {
    var table = $(id);
    table.replaceChildren();
    if (!csv || !csv.rows.length) {
      var body = document.createElement('tbody');
      var tr = document.createElement('tr');
      var td = document.createElement('td');
      td.className = 'empty-cell';
      td.textContent = csv ? 'No data rows remain after cleanup.' : 'No results yet.';
      tr.appendChild(td); body.appendChild(tr); table.appendChild(body);
      return;
    }
    var thead = document.createElement('thead'), headrow = document.createElement('tr');
    csv.headers.forEach(function (h) { var th = document.createElement('th'); th.textContent = h; headrow.appendChild(th); });
    thead.appendChild(headrow); table.appendChild(thead);
    var tbody = document.createElement('tbody');
    csv.rows.slice(0, 25).forEach(function (r) {
      var tr = document.createElement('tr');
      r.forEach(function (value) { var td = document.createElement('td'); td.textContent = value; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
  }
  function loadCSV(text, name) {
    try {
      showError('');
      if (new Blob([text]).size > 2 * 1024 * 1024) throw new Error('File is too large. Maximum 2 MB.');
      original = parseCSV(text);
      activeHeaders = original.headers;
      cleaned = null;
      var key = $('csvKey');
      key.replaceChildren();
      activeHeaders.forEach(function (h) {
        var option = document.createElement('option');
        option.value = h; option.textContent = h;
        key.appendChild(option);
      });
      var email = activeHeaders.find(function (h) { return h.toLowerCase().includes('email'); });
      if (email) key.value = email;
      $('csvClean').disabled = false;
      $('csvDownload').disabled = true;
      $('csvStatus').textContent = name + ' loaded · ' + original.rows.length + ' rows, ' + original.headers.length + ' columns.';
      $('beforeCount').textContent = original.rows.length + ' original records';
      $('afterCount').textContent = 'Run cleanup to see changes';
      $('savedRows').textContent = '—';
      makeTable('beforeTable', original);
      makeTable('afterTable', null);
    } catch (e) {
      original = null; cleaned = null;
      $('csvClean').disabled = true; $('csvDownload').disabled = true;
      showError(e.message || 'Unable to parse this CSV.');
      $('csvStatus').textContent = 'Could not load data.';
    }
  }
  $('sampleCsv').addEventListener('click', function () { loadCSV(sampleCSV, 'Sample dataset'); });
  $('csvFile').addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { showError('File is too large. Maximum 2 MB.'); return; }
    var reader = new FileReader();
    reader.onload = function () { loadCSV(String(reader.result), file.name); };
    reader.onerror = function () { showError('This file could not be opened.'); };
    reader.readAsText(file, 'UTF-8');
    event.target.value = '';
  });
  $('csvClean').addEventListener('click', function () {
    if (!original) return;
    var trim = $('csvTrim').checked, normalize = $('csvNormalize').checked, dedup = $('csvDedup').checked;
    var keyIndex = activeHeaders.indexOf($('csvKey').value), emailIndices = [];
    activeHeaders.forEach(function (h, i) { if (h.toLowerCase().includes('email')) emailIndices.push(i); });
    var seen = new Set(), changed = 0, duplicates = 0;
    var result = [];
    original.rows.forEach(function (row) {
      var clean = row.map(function (v, i) {
        var out = trim ? v.trim() : v;
        if (normalize && emailIndices.includes(i)) out = out.toLowerCase();
        if (out !== v) changed++;
        return out;
      });
      var key = keyIndex < 0 ? clean.join('\u001f') : clean[keyIndex].trim().toLowerCase();
      // Empty keys are not merged; different missing IDs may represent separate records.
      if (dedup && key && seen.has(key)) { duplicates++; return; }
      if (key) seen.add(key);
      result.push(clean);
    });
    cleaned = { headers: original.headers.slice(), rows: result };
    makeTable('afterTable', cleaned);
    $('afterCount').textContent = result.length + ' cleaned records · showing up to 25';
    $('savedRows').textContent = duplicates + ' removed';
    $('csvStatus').textContent = result.length + ' records ready · ' + duplicates + ' duplicates removed · ' + changed + ' cells normalized.';
    $('csvDownload').disabled = false;
    showError('');
  });
  function escapeFormula(s) {
    // OWASP-style spreadsheet injection mitigation: do not allow formula-like cells on export.
    // Includes leading ASCII control characters that might be ignored by spreadsheet software.
    if (/^[\s\x00-\x1f]*[=+\-@]/.test(s)) return "'" + s;
    return s;
  }
  function toCSV(data) {
    function cell(v) {
      var safe = escapeFormula(String(v));
      return '"' + safe.replace(/"/g, '""') + '"';
    }
    return [data.headers.map(cell).join(','), ...data.rows.map(function (r) { return r.map(cell).join(','); })].join('\r\n');
  }
  function downloadText(name, text, mime) {
    var blob = new Blob([text], { type: mime });
    var link = document.createElement('a');
    var url = URL.createObjectURL(blob);
    link.href = url; link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  $('csvDownload').addEventListener('click', function () {
    if (cleaned) downloadText('flowora-cleaned-data.csv', '\uFEFF' + toCSV(cleaned), 'text/csv;charset=utf-8');
  });
  loadCSV(sampleCSV, 'Sample dataset');
  $('csvClean').click();


  // 03a: n8n JSON workflow explorer — metadata-only and entirely browser-local.
  // Never publish the raw imported workflow: exports can contain credentials, headers,
  // URLs, business names and sensitive parameters. We intentionally display only topology.
  var n8nReference = {
    name: 'CSV Cleanup — n8n Reference Flow',
    nodes: [
      { id: 'manual-trigger', name: 'Manual Trigger', type: 'n8n-nodes-base.manualTrigger', position: [180, 250] },
      { id: 'generate-demo-records', name: 'Generate Sample Records', type: 'n8n-nodes-base.code', position: [440, 250] },
      { id: 'normalize-deduplicate', name: 'Normalize and Deduplicate', type: 'n8n-nodes-base.code', position: [720, 250] },
      { id: 'review-result', name: 'Review Cleaned Data', type: 'n8n-nodes-base.code', position: [1000, 250] }
    ],
    connections: {
      'Manual Trigger': { main: [[{node:'Generate Sample Records', type:'main',index:0}]] },
      'Generate Sample Records': { main: [[{node:'Normalize and Deduplicate', type:'main',index:0}]] },
      'Normalize and Deduplicate': { main: [[{node:'Review Cleaned Data', type:'main',index:0}]] }
    }
  };
  var n8nEnterprise = {
    "name": "M365 ↔ ERP Event Sync — Sanitized Architecture",
    "description": "Based on a user-supplied inactive n8n export; structure only, execution not validated.",
    "source": "sanitized-architecture",
    "status": "architecture-review",
    "nodes": [
      {
        "name": "Incoming Business Event",
        "type": "n8n-nodes-base.webhook",
        "position": [
          150,
          280
        ]
      },
      {
        "name": "Signature & Event Key (Design)",
        "type": "n8n-nodes-base.code",
        "position": [
          360,
          280
        ]
      },
      {
        "name": "Duplicate Lookup (Redis)",
        "type": "n8n-nodes-base.redis",
        "position": [
          570,
          280
        ]
      },
      {
        "name": "Validation Decision",
        "type": "n8n-nodes-base.if",
        "position": [
          790,
          280
        ]
      },
      {
        "name": "Batch Processing",
        "type": "n8n-nodes-base.splitInBatches",
        "position": [
          1000,
          190
        ]
      },
      {
        "name": "ERP Update Request",
        "type": "n8n-nodes-base.httpRequest",
        "position": [
          1220,
          190
        ]
      },
      {
        "name": "Audit Record (Postgres)",
        "type": "n8n-nodes-base.postgres",
        "position": [
          1440,
          190
        ]
      },
      {
        "name": "Exception Queue (Postgres)",
        "type": "n8n-nodes-base.postgres",
        "position": [
          1000,
          440
        ]
      },
      {
        "name": "Operations Alert (Teams)",
        "type": "n8n-nodes-base.microsoftTeams",
        "position": [
          1220,
          440
        ]
      }
    ],
    "connections": {
      "Incoming Business Event": {
        "main": [
          [
            {
              "node": "Signature & Event Key (Design)",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Signature & Event Key (Design)": {
        "main": [
          [
            {
              "node": "Duplicate Lookup (Redis)",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Duplicate Lookup (Redis)": {
        "main": [
          [
            {
              "node": "Validation Decision",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Validation Decision": {
        "main": [
          [
            {
              "node": "Batch Processing",
              "type": "main",
              "index": 0
            }
          ],
          [
            {
              "node": "Exception Queue (Postgres)",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Batch Processing": {
        "main": [
          [
            {
              "node": "ERP Update Request",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "ERP Update Request": {
        "main": [
          [
            {
              "node": "Audit Record (Postgres)",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "Exception Queue (Postgres)": {
        "main": [
          [
            {
              "node": "Operations Alert (Teams)",
              "type": "main",
              "index": 0
            }
          ]
        ]
      }
    }
  };
  var activeN8n = null;
  var n8nImported = false;
  function prettyNodeType(t) {
    var end = (t || '').split('.').pop();
    var names = { manualTrigger:'Manual Trigger', webhook:'Webhook', code:'Code', httpRequest:'HTTP Request', set:'Edit Fields', if:'IF Condition', switch:'Switch', merge:'Merge', scheduleTrigger:'Schedule Trigger', microsoftOutlook:'Outlook', microsoftExcel:'Excel', googleSheets:'Google Sheets', noOp:'No-op' };
    return names[end] || end.replace(/([A-Z])/g,' $1').replace(/^./, c => c.toUpperCase()) || 'Node';
  }
  function parseN8nGraph(obj) {
    if (!obj || Array.isArray(obj) || !Array.isArray(obj.nodes) || typeof obj.connections !== 'object' || !obj.connections)
      throw new Error('Unsupported file: choose a single n8n workflow JSON export.');
    if (obj.nodes.length < 1 || obj.nodes.length > 150) throw new Error('Please use a workflow with 1–150 nodes.');
    var nodes = obj.nodes.map(function (n, i) {
      if (!n || typeof n.name !== 'string' || typeof n.type !== 'string')
        throw new Error('Invalid node structure in this export.');
      return {
        id: 'node-' + i,
        name: n.name.slice(0, 90),
        type: n.type.slice(0, 150),
        position: Array.isArray(n.position) && n.position.length >= 2 && n.position.slice(0,2).every(Number.isFinite)
          ? [Number(n.position[0]), Number(n.position[1])] : [i * 260, 100]
      };
    });
    var lookup = new Map(nodes.map(function (n) { return [n.name, n]; }));
    if (lookup.size !== nodes.length) throw new Error('The workflow contains duplicate node names.');
    var edges = [], keys = Object.keys(obj.connections || {}).slice(0,200);
    keys.forEach(function (src) {
      if (!lookup.has(src)) return;
      var buckets = obj.connections[src];
      if (!buckets || typeof buckets !== 'object') return;
      Object.keys(buckets).slice(0,8).forEach(function (kind) {
        var group = buckets[kind];
        if (!Array.isArray(group)) return;
        group.slice(0,12).forEach(function (output) {
          if (!Array.isArray(output)) return;
          output.slice(0,20).forEach(function (link) {
            if (link && typeof link.node === 'string' && lookup.has(link.node) && edges.length < 300)
              edges.push({ from: lookup.get(src).id, to: lookup.get(link.node).id });
          });
        });
      });
    });
    return { name: String(obj.name || 'Unnamed n8n workflow').slice(0,100), nodes:nodes, edges:edges };
  }
  function renderN8n(raw, imported) {
    var graph = parseN8nGraph(raw);
    n8nImported = imported;
    activeN8n = graph;
    $('n8nError').hidden = true;
    $('n8nWorkflowName').textContent = graph.name;
    var enterprise = !imported && raw.source === 'sanitized-architecture';
    $('n8nWorkflowDescription').textContent = imported
      ? 'Locally loaded workflow JSON: topology only. No file upload.'
      : enterprise
      ? 'Based on a real, inactive n8n export. Credentials and private settings removed; execution is not validated.'
      : 'Runnable, credential-free n8n sample. Download and import into a lab instance.';
    $('n8nTracePanel').hidden = !enterprise;
    $('n8nTraceResult').textContent = 'Select a scenario and highlight its illustrative path.';
    $('n8nNodes').textContent = String(graph.nodes.length);
    $('n8nConnections').textContent = String(graph.edges.length);
    $('n8nSource').textContent = imported ? 'Local JSON import' : enterprise ? 'Sanitized design' : 'Runnable example';

    var minX = Math.min.apply(null, graph.nodes.map(n => n.position[0]));
    var maxX = Math.max.apply(null, graph.nodes.map(n => n.position[0]));
    var minY = Math.min.apply(null, graph.nodes.map(n => n.position[1]));
    var maxY = Math.max.apply(null, graph.nodes.map(n => n.position[1]));
    var width = Math.min(Math.max(800, maxX-minX+380), 5000);
    var height = Math.min(Math.max(290, maxY-minY+230), 3000);
    var scaleX = width>1600 ? 1600/width : 1;
    var scaleY = height>1000 ? 1000/height : 1;
    width *= scaleX; height *= scaleY;
    var positions = {};
    graph.nodes.forEach(function (n) { positions[n.id] = { x: 52+(n.position[0]-minX)*scaleX, y: 58+(n.position[1]-minY)*scaleY }; });
    var wrap = $('n8nCanvasWrap');
    var nodeLayer = $('n8nNodeLayer'), edgeSvg = $('n8nEdges');
    wrap.style.minHeight = Math.round(height) + 'px';
    nodeLayer.style.width = Math.round(width) + 'px'; nodeLayer.style.height = Math.round(height) + 'px';
    edgeSvg.setAttribute('width',String(width));edgeSvg.setAttribute('height',String(height));
    edgeSvg.setAttribute('viewBox','0 0 '+width+' '+height);
    edgeSvg.replaceChildren(); nodeLayer.replaceChildren();
    graph.edges.forEach(function (e) {
      var a = positions[e.from], b = positions[e.to];if(!a||!b)return;
      var x1=a.x+178,y1=a.y+34,x2=b.x,y2=b.y+34;
      var bend=Math.max(55,Math.abs(x2-x1)*.5);
      var path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d','M'+x1+' '+y1+' C'+(x1+bend)+' '+y1+','+(x2-bend)+' '+y2+','+x2+' '+y2);
      path.setAttribute('fill','none');path.setAttribute('stroke','#c49b71');path.setAttribute('stroke-width','2.3');
      path.dataset.from = e.from;
      path.dataset.to = e.to;
      path.classList.add('n8n-edge');
      edgeSvg.appendChild(path);
    });
    graph.nodes.forEach(function (n, i) {
      var btn = document.createElement('button');btn.type='button';btn.className='n8n-node';
      btn.style.left = positions[n.id].x+'px';btn.style.top=positions[n.id].y+'px';
      var icon=document.createElement('span'); icon.className='n8n-node-icon';icon.textContent=prettyNodeType(n.type).slice(0,2).toUpperCase();
      var txt=document.createElement('span');txt.className='n8n-node-text';
      var title=document.createElement('strong');title.textContent=n.name;
      var sub=document.createElement('small');sub.textContent=prettyNodeType(n.type);
      txt.append(title,sub);btn.append(icon,txt);
      btn.addEventListener('click',function(){
        nodeLayer.querySelectorAll('button').forEach(b=>b.classList.remove('selected'));
        btn.classList.add('selected');
        $('n8nSelectedName').textContent = n.name;
        $('n8nSelectedType').textContent = prettyNodeType(n.type)+' · '+n.type;
        var incoming=graph.edges.filter(e=>e.to===n.id).length,outgoing=graph.edges.filter(e=>e.from===n.id).length;
        $('n8nSelectedLinks').textContent = incoming+' incoming · '+outgoing+' outgoing connection'+(outgoing===1?'':'s');
      });nodeLayer.appendChild(btn);if(i===0)btn.click();
    });
    wrap.scrollLeft=0;wrap.scrollTop=0;
  }
  function n8nIssue(s) {$('n8nError').textContent=s;$('n8nError').hidden=false;}
  $('n8nImport').addEventListener('change',function(e){
    var file=e.target.files && e.target.files[0];if(!file)return;
    if(file.size>2*1024*1024){n8nIssue('Maximum file size is 2 MB.');e.target.value='';return;}
    var reader=new FileReader();
    reader.onload=function(){try{renderN8n(JSON.parse(String(reader.result)),true);}catch(err){n8nIssue(err.message||'Unable to read workflow.');}};
    reader.onerror=function(){n8nIssue('Unable to read this file.');};
    reader.readAsText(file,'UTF-8');
    e.target.value='';
  });

  $('n8nPreset').addEventListener('change', function () {
    renderN8n(this.value === 'enterprise' ? n8nEnterprise : n8nReference, false);
  });
  $('n8nReset').addEventListener('click',function(){
    renderN8n($('n8nPreset').value === 'enterprise' ? n8nEnterprise : n8nReference,false);
  });
  $('n8nTrace').addEventListener('click',function(){
    if(!activeN8n || n8nImported || $('n8nTracePanel').hidden) return;
    var selected = $('n8nScenario').value;
    var ids = selected === 'accepted'
      ? ['node-0','node-1','node-2','node-3','node-4','node-5','node-6']
      : ['node-0','node-1','node-2','node-3','node-7','node-8'];
    var chosen = new Set(ids);
    var nodes=Array.from($('n8nNodeLayer').querySelectorAll('button.n8n-node'));
    nodes.forEach(function(n,i){n.classList.toggle('trace-visited',chosen.has('node-'+i));});
    Array.from($('n8nEdges').querySelectorAll('path.n8n-edge')).forEach(function(path){
      var a=path.dataset.from,b=path.dataset.to;
      var ai=ids.indexOf(a),bi=ids.indexOf(b);
      path.classList.toggle('trace-visited',ai>=0 && bi===ai+1);
    });
    $('n8nTraceResult').textContent = selected === 'accepted'
      ? 'Illustrative accepted-event route: intake → validation → batch → ERP update → audit. The export does not prove these steps execute successfully.'
      : 'Illustrative rejected-event route: intake → validation gate → exception queue → Teams alert. The export does not prove error handling works.';
  });

  $('n8nSafeExport').addEventListener('click',function(){
    if(!activeN8n)return;
    var safe = {
      disclaimer:'Minimal n8n workflow topology only. Review node names, types and structure for private information before public sharing. Not an executable workflow.',
      title:'Redacted workflow overview',
      nodes:activeN8n.nodes.map(function(n,i){return {id:n.id,type:prettyNodeType(n.type),name:'Step '+String(i+1)};}),
      connections:activeN8n.edges.slice()
    };
    downloadText('n8n-topology-redacted.json',JSON.stringify(safe,null,2),'application/json;charset=utf-8');
  });
  renderN8n(n8nEnterprise,false);

  // 03: Synthetic process engine. Every event is local and explicitly described as simulated.
  var workflowBusy = false, audit = [];
  var presets = {
    onboard: [
      ['Validate request', 'Confirm authorized scope and effective date'],
      ['Create Entra identity', 'Dry-run identity creation and uniqueness check'],
      ['Assign access plan', 'Simulate department-based group / license mapping'],
      ['Prepare collaboration', 'Simulate Microsoft Teams and mailbox prerequisites'],
      ['Record approval and handover', 'Produce a reviewable completion event']
    ],
    offboard: [
      ['Validate departure', 'Confirm approval and retention requirements'],
      ['Block sign-in', 'Simulate disabling the identity'],
      ['Revoke sessions', 'Simulate access token/session revocation'],
      ['Plan data handover', 'Simulate mailbox and file ownership transition'],
      ['Finalize audit', 'Simulate device recovery and license reclamation']
    ]
  };
  $('workflowStart').value = dateLocal;
  function writeLog() {
    $('workflowLog').textContent = audit.length
      ? audit.map(function (a) { return '[' + a.time + '] ' + a.message; }).join('\n')
      : 'Ready for your first demonstration.';
    $('workflowLog').scrollTop = $('workflowLog').scrollHeight;
  }
  function logEvent(message) {
    audit.push({ time: new Date().toLocaleTimeString('en-GB', { hour12: false }), message: message, simulated: true });
    writeLog();
  }
  function drawSteps(type, completeIndex, currentIndex) {
    var list = $('workflowSteps');
    list.replaceChildren();
    presets[type].forEach(function (step, index) {
      var li = document.createElement('li');
      if (index <= completeIndex) li.className = 'done';
      else if (index === currentIndex) li.className = 'running';
      var no = document.createElement('span');
      no.className = 'step-number';
      no.textContent = index <= completeIndex ? '✓' : String(index + 1);
      var txt = document.createElement('div'), title = document.createElement('strong'), sub = document.createElement('small');
      title.textContent = step[0]; sub.textContent = step[1];
      txt.append(title, sub); li.append(no, txt); list.appendChild(li);
    });
  }
  drawSteps('onboard', -1, -1);
  $('workflowType').addEventListener('change', function () {
    if (!workflowBusy) drawSteps(this.value, -1, -1);
  });
  $('workflowForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (workflowBusy) return;
    var type = $('workflowType').value;
    var name = $('workflowName').value.trim().replace(/\s+/g, ' ');
    var team = $('workflowTeam').value, date = $('workflowStart').value;
    if (name.length < 2 || !date) {
      $('workflowError').textContent = 'Please provide a name and a valid effective date.';
      $('workflowError').hidden = false;
      return;
    }
    $('workflowError').hidden = true;
    workflowBusy = true; audit = [];
    $('workflowRun').disabled = true; $('workflowExport').disabled = true;
    $('workflowState').textContent = 'RUNNING';
    $('workflowSubtitle').textContent = (type === 'onboard' ? 'Onboarding' : 'Offboarding') + ' · ' + team + ' · ' + date;
    logEvent('SIMULATED request started for ' + name + ' (' + team + ')');
    logEvent('No Graph API calls; no user or tenant changes.');
    var index = 0;
    function next() {
      if (index >= presets[type].length) {
        workflowBusy = false;
        $('workflowRun').disabled = false; $('workflowExport').disabled = false;
        $('workflowState').textContent = 'COMPLETE (DEMO)';
        $('workflowSubtitle').textContent = 'All ' + presets[type].length + ' simulated stages complete. No live changes.';
        logEvent('SIMULATED workflow complete. Review would precede any live implementation.');
        return;
      }
      drawSteps(type, index - 1, index);
      logEvent('PREVIEW: ' + presets[type][index][0]);
      window.setTimeout(function () {
        logEvent('SIMULATED OK: ' + presets[type][index][1]);
        drawSteps(type, index, -1);
        index++;
        window.setTimeout(next, 220);
      }, 420);
    }
    next();
  });
  $('workflowExport').addEventListener('click', function () {
    if (!audit.length || workflowBusy) return;
    var output = {
      disclaimer: 'Synthetic portfolio demo. No real Microsoft 365 actions performed.',
      workflow: $('workflowType').value,
      department: $('workflowTeam').value,
      effectiveDate: $('workflowStart').value,
      eventCount: audit.length,
      events: audit.slice()
    };
    downloadText('flowora-simulated-audit.json', JSON.stringify(output, null, 2), 'application/json;charset=utf-8');
  });

  // The site deliberately does not collect analytics, set cookies, or call third-party services.
  window.FlowORADemo = Object.freeze({ version: '1.0', portfolioRepository: repo, connectedToTenant: false });
})();
