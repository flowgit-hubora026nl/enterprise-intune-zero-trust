/* FlowORA — independent n8n-style architecture explorer.
 * No cloud API calls, credentials, cookies, analytics or production execution.
 * All event routes below are clearly labeled SIMULATIONS.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const enterprise = {
    title: 'M365 ↔ ERP Event Sync',
    subtitle: 'Sanitized from a user-supplied inactive n8n workflow export',
    mode: 'M365 / ERP architecture',
    nodes: [
      ['webhook','Incoming Business Event','n8n-nodes-base.webhook', '⤳','trigger', [110,366], 'Receives a source event from an approved integration webhook.', 'Structure present; webhook endpoint hidden. Authentication not validated.'],
      ['hmac','Signature & Event Key','n8n-nodes-base.code','{ }','code',[365,366], 'Intended to validate the event signature and create an idempotency key.', 'Design placeholder: supplied Code node does NOT actually verify HMAC or compute a cryptographic key.'],
      ['redis','Duplicate Lookup','n8n-nodes-base.redis','▤','db',[615,366], 'Intended to look up an event key and reject repeated requests.', 'Redis credential and deduplication semantics require implementation and tests.'],
      ['if','Validation Decision','n8n-nodes-base.if','◇','logic',[865,366], 'Branches based on the validity of the incoming data.', 'valid_schema is referenced, but no verified earlier step populates it.'],
      ['batch','Batch Processing','n8n-nodes-base.splitInBatches','⇆','logic',[1105,200], 'Groups accepted records into manageable batches.', 'Batch size is configured as five. Rate-limit recovery needs separate testing.'],
      ['erp','ERP Update Request','n8n-nodes-base.httpRequest','⇄','integration',[1340,200], 'Intended to update or upsert a record in an ERP/CRM.', 'Example endpoint only; full 429 backoff, validation and production credentials are unverified.'],
      ['audit','Audit Record','n8n-nodes-base.postgres','▥','db',[1580,200], 'Records a transaction result for auditability.', 'Audit schema and mapping need verification in a test database.'],
      ['dlq','Exception Queue','n8n-nodes-base.postgres','▤','db',[1105,535], 'Captures rejected events for review or replay.', 'Dead-letter queue configuration is incomplete in the supplied export.'],
      ['teams','Operations Alert','n8n-nodes-base.microsoftTeams','✣','alert',[1340,535], 'Proposes a Teams notification to operations for exceptions.', 'Team, channel and message are placeholder values in the export.']
    ],
    edges: [[0,1],[1,2],[2,3],[3,4,'true'],[3,7,'false'],[4,5],[5,6],[7,8]]
  };
  const csv = {
    title:'CSV Data Cleanup',
    subtitle:'Credential-free n8n example that can be imported and run in a test n8n instance',
    mode:'Sample cleanup flow',
    nodes:[
      ['start','Manual Trigger','n8n-nodes-base.manualTrigger','▶','trigger',[160,350],'Starts a sample transformation manually.','Runnable reference step; does not contact external systems.'],
      ['data','Generate Sample Records','n8n-nodes-base.code','{ }','code',[440,350],'Generates synthetic contact rows with duplicate emails.','Works only with fictitious test records.'],
      ['clean','Normalize and Deduplicate','n8n-nodes-base.code','{ }','code',[720,350],'Trims whitespace, normalizes emails and removes duplicates.','Actual code is available in the repository example.'],
      ['result','Review Cleaned Data','n8n-nodes-base.code','{ }','code',[1000,350],'Returns a cleaned summary and records.','Run the importable workflow in your own safe n8n lab to verify output.']
    ],
    edges:[[0,1],[1,2],[2,3]]
  };
  let graph = enterprise, sourceType='sanitized architecture', panX=0,panY=0,zoom=1,selected=null,running=false, visited=[],history=[],drag=null;
  const embedded = new URLSearchParams(location.search).get('embedded')==='1';
  if(embedded) document.body.classList.add('embedded');
  const ids = new Map();
  const allNodes = () => graph.nodes.map((n,i)=>({id:n[0],name:n[1],type:n[2],glyph:n[3],kind:n[4],position:n[5],description:n[6],status:n[7],index:i}));
  function getEdges(){return graph.edges.map(e=>({from:e[0],to:e[1],label:e[2]||''}));}
  function showError(message) {$('canvasError').textContent=message;$('canvasError').hidden=!message;}
  function edgePath(a,b) {
    const x1=a.position[0]+130,y1=a.position[1]+38,x2=b.position[0]+28,y2=b.position[1]+38;
    let dx=Math.max(65,(x2-x1)*.52);
    return 'M '+x1+' '+y1+' C '+(x1+dx)+' '+y1+' '+(x2-dx)+' '+y2+' '+x2+' '+y2;
  }
  function createEl(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  function render() {
    showError('');
    ids.clear();selected=null;visited=[];
    $('inspector').hidden=true;
    $('studioTitle').textContent=graph.title;
    $('studioSubtitle').textContent=graph.subtitle;
    $('canvasMode').textContent=graph.mode;
    const nodes=allNodes(),edges=getEdges(),layer=$('nodes'),svg=$('connections');
    layer.replaceChildren();svg.replaceChildren();
    const w=Math.max(1370,...nodes.map(n=>n.position[0]+220))+120,h=Math.max(690,...nodes.map(n=>n.position[1]+170))+55;
    $('world').style.width=w+'px';$('world').style.height=h+'px';
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('width',w);svg.setAttribute('height',h);
    nodes.forEach(n=>ids.set(n.index,n));
    const ns='http://www.w3.org/2000/svg';
    const defs=document.createElementNS(ns,'defs'),marker=document.createElementNS(ns,'marker');
    marker.setAttribute('id','arrowhead');marker.setAttribute('markerWidth','6');marker.setAttribute('markerHeight','6');marker.setAttribute('refX','4');marker.setAttribute('refY','3');marker.setAttribute('orient','auto');
    const arr=document.createElementNS(ns,'path');arr.setAttribute('d','M0 0 L6 3 L0 6 Z');arr.setAttribute('fill','#bcb7be');marker.appendChild(arr);defs.appendChild(marker);svg.appendChild(defs);
    edges.forEach((e,i)=>{
      const a=ids.get(e.from),b=ids.get(e.to);if(!a||!b)return;
      const path=document.createElementNS(ns,'path');path.setAttribute('d',edgePath(a,b));path.setAttribute('class','connection');path.setAttribute('data-edge',i);path.setAttribute('marker-end','url(#arrowhead)');svg.appendChild(path);
      if(e.label){const txt=document.createElementNS(ns,'text');txt.setAttribute('class','connection-label '+(e.label==='true'?'accepted':'rejected'));
        const xp=(a.position[0]+b.position[0]+158)/2,yp=(a.position[1]+b.position[1])/2+10;txt.setAttribute('x',xp);txt.setAttribute('y',yp);txt.textContent=e.label;svg.appendChild(txt);}
    });
    nodes.forEach(n=>{
      const btn=createEl('button','flow-node');btn.type='button';btn.style.left=n.position[0]+'px';btn.style.top=n.position[1]+'px';btn.dataset.node=String(n.index);
      btn.setAttribute('aria-label','Inspect '+n.name);
      const tile=createEl('span','node-tile'),icon=createEl('span','node-icon '+n.kind,n.glyph),portIn=createEl('span','port in'),portOut=createEl('span','port out'),check=createEl('span','node-check','✓');check.hidden=true;
      tile.append(icon,portIn,portOut,check);
      btn.append(tile,createEl('span','node-name',n.name),createEl('span','node-hint',n.type.split('.').pop()));
      btn.addEventListener('click',()=>selectNode(n.index));
      layer.append(btn);
    });
    renderMinimap(nodes);
    requestAnimationFrame(fit);
  }
  function selectNode(index) {
    const n=ids.get(index);if(!n)return;selected=index;
    document.querySelectorAll('.flow-node').forEach(el=>el.classList.toggle('selected',Number(el.dataset.node)===index));
    $('inspector').hidden=false;
    $('inspectIcon').textContent=n.glyph;
    $('inspectName').textContent=n.name;
    $('inspectType').textContent=n.type;
    $('inspectIn').textContent=String(getEdges().filter(e=>e.to===index).length);
    $('inspectOut').textContent=String(getEdges().filter(e=>e.from===index).length);
    $('inspectSummary').textContent=n.description;
    $('inspectStatus').textContent=n.status;
    $('inspectOutput').textContent=JSON.stringify({preview:'synthetic only',step:n.name,event_type:graph===enterprise?'order.updated':'contact.cleanup',status:'not executed'},null,2);
  }
  $('closeInspector').addEventListener('click',()=>{$('inspector').hidden=true;selected=null;document.querySelectorAll('.flow-node').forEach(n=>n.classList.remove('selected'));});
  function setTransform(){zoom=Math.max(.35,Math.min(1.7,zoom));$('world').style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';$('zoomValue').textContent=Math.round(zoom*100)+'%';}
  function fit(){
    const rect=$('canvasMain').getBoundingClientRect();const world=$('world');
    const w=world.offsetWidth,h=world.offsetHeight;
    if(rect.width<=0||rect.height<=0||!w||!h)return;
    const useW=rect.width-100,useH=rect.height-205;
    zoom=Math.max(.35,Math.min(1.05,Math.min(useW/w,useH/h)));
    panX=(rect.width-w*zoom)/2;panY=45+Math.max(0,(useH-h*zoom)/2);
    setTransform();
  }
  $('zoomIn').addEventListener('click',()=>{zoom*=1.18;setTransform();});
  $('zoomOut').addEventListener('click',()=>{zoom/=1.18;setTransform();});
  $('fitView').addEventListener('click',fit);
  const canvas=$('canvasMain');
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button,select,a,input')||!$('inspector').hidden&&e.target.closest('#inspector'))return;
    drag={x:e.clientX,y:e.clientY,startX:panX,startY:panY,pointerId:e.pointerId};
    canvas.classList.add('panning');canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{if(!drag)return;panX=drag.startX+e.clientX-drag.x;panY=drag.startY+e.clientY-drag.y;setTransform();});
  function endDrag(e){if(!drag)return;drag=null;canvas.classList.remove('panning');try{canvas.releasePointerCapture(e.pointerId);}catch(err){}}
  canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
  canvas.addEventListener('wheel',e=>{
    if(e.target.closest('#inspector,.execute-bar'))return;
    e.preventDefault();const rect=canvas.getBoundingClientRect(),mx=e.clientX-rect.left,my=e.clientY-rect.top,old=zoom;
    zoom=Math.max(.35,Math.min(1.7,zoom*(e.deltaY>0?.9:1.1)));
    panX=mx-(mx-panX)*zoom/old;panY=my-(my-panY)*zoom/old;setTransform();
  },{passive:false});
  window.addEventListener('resize',()=>{if(!$('canvas').hidden)fit();});
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (!$('canvas').hidden && $('canvasMain').getBoundingClientRect().width > 0) requestAnimationFrame(fit);
    }).observe($('canvasMain'));
  }

  function renderMinimap(nodes) {
    const target=$('minimap');target.replaceChildren();target.append(createEl('span','minimap-branch','WORKFLOW MAP'));
    const w=$('world').offsetWidth||1850,h=$('world').offsetHeight||750;
    nodes.forEach(n=>{const el=createEl('div','minimap-node');el.style.left=(7+n.position[0]/w*150)+'px';el.style.top=(22+n.position[1]/h*63)+'px';target.appendChild(el);});
  }
  function routeIndices() {
    if(graph===enterprise)return $('scenarioSelect').value==='rejected'?[0,1,2,3,7,8]:[0,1,2,3,4,5,6];
    return allNodes().map(n=>n.index);
  }
  function resetTrace(){
    document.querySelectorAll('.flow-node').forEach(n=>{n.classList.remove('visited');const check=n.querySelector('.node-check');if(check)check.hidden=true;});
    document.querySelectorAll('.connection').forEach(e=>e.classList.remove('visited','faded'));
  }
  const pause=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
  $('runScenario').addEventListener('click',async()=>{
    if(running)return;running=true;$('runScenario').disabled=true;resetTrace();
    const route=routeIndices(),steps=[],stamp=new Date().toISOString();
    for(let i=0;i<route.length;i++){
      const index=route[i];steps.push(ids.get(index)?.name||'Step');
      const el=document.querySelector('[data-node="'+index+'"]');
      if(el){el.classList.add('visited');el.querySelector('.node-check').hidden=false;}
      if(i){const a=route[i-1],b=index; const edgeIndex=getEdges().findIndex(e=>e.from===a&&e.to===b);if(edgeIndex>=0){const edge=document.querySelector('[data-edge="'+edgeIndex+'"]');if(edge)edge.classList.add('visited');}}
      await pause(225);
    }
    const result={id:'DEMO-'+String(history.length+1).padStart(3,'0'),status:'SIMULATED',outcome:$('scenarioSelect').value,created_at:stamp,source:graph.title,route:steps,production_execution:false};
    if(graph===enterprise){
      $('studioTeamsPreview').hidden=false;
      $('studioTeamsTitle').textContent = result.outcome==='rejected'
        ? '⚠ Demo event routed to exception queue'
        : '✓ Demo ERP sync preview completed';
      $('studioTeamsMessage').textContent = result.outcome==='rejected'
        ? 'A fictional event was rejected and routed to a mock operations alert. No Teams message was sent.'
        : 'A synthetic business event passed the architecture preview. This is not a real ERP update or Teams notification.';
    }else{
      $('studioTeamsPreview').hidden=true;
    }
    history.unshift(result);history=history.slice(0,8);renderHistory();running=false;$('runScenario').disabled=false;
  });
  $('scenarioSelect').addEventListener('change',resetTrace);
  $('hideStudioTeams').addEventListener('click',()=>{$('studioTeamsPreview').hidden=true;});
  function renderHistory(){
    $('historyList').replaceChildren();history.forEach(entry=>{
      const item=createEl('div','history-item');
      item.append(createEl('strong','',entry.id+' · '+entry.source),createEl('span','',entry.outcome+' · '+entry.route.length+' simulated steps · '+entry.created_at.slice(11,19)+' UTC'));
      $('historyList').append(item);
    });
    if(history[0])$('historyJson').textContent=JSON.stringify(history[0],null,2);
  }
  const views=Array.from(document.querySelectorAll('.view-tab'));
  function switchView(view){views.forEach(b=>b.classList.toggle('selected',b.dataset.view===view));$('canvas').hidden=view!=='editor';$('executionPanel').hidden=view!=='executions';if(view==='editor')requestAnimationFrame(fit);}
  views.forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
  $('backEditor').addEventListener('click',()=>switchView('editor'));
  function renderGraph(next,type){graph=next;sourceType=type;render();$('scenarioSelect').disabled=graph!==enterprise; if(graph!==enterprise)$('scenarioSelect').value='accepted';else $('scenarioSelect').disabled=false;}
  $('workflowSelect').addEventListener('change',e=>renderGraph(e.target.value==='csv'?csv:enterprise,e.target.value==='csv'?'importable reference':'sanitized architecture'));
  $('importButton').addEventListener('click',()=>$('importFile').click());
  $('importFile').addEventListener('change',e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(f.size>2*1024*1024){showError('Maximum local workflow file size is 2 MB.');e.target.value='';return;}
    const rd=new FileReader();
    rd.onload=()=>{
      try{
        const raw=JSON.parse(String(rd.result));
        if(!raw||!Array.isArray(raw.nodes)||raw.nodes.length<1||raw.nodes.length>80||!raw.connections)throw Error('Choose a single n8n workflow JSON with 1–80 nodes.');
        const safeNodes=raw.nodes.map((n,i)=>{
          if(typeof n.name!=='string'||typeof n.type!=='string')throw Error('Invalid node structure.');
          return ['local-'+i,n.name.slice(0,90),n.type.slice(0,100),'{ }','code',Array.isArray(n.position)&&n.position.slice(0,2).every(Number.isFinite)?[Number(n.position[0]),Number(n.position[1])]:[i*230,300],'This node appears in your locally opened JSON export.','Only the type, name, connections and position are displayed. No parameters or credentials are displayed.'];
        });
        const byName=new Map(safeNodes.map((n,i)=>[n[1],i]));
        if(byName.size!==safeNodes.length)throw Error('Duplicate node names cannot be mapped.');
        const edges=[];Object.entries(raw.connections).slice(0,100).forEach(([name,group])=>{
          if(!byName.has(name)||!group||typeof group!=='object')return;
          Object.values(group).slice(0,8).forEach(outputs=>{if(!Array.isArray(outputs))return;outputs.slice(0,8).forEach(row=>{if(!Array.isArray(row))return;row.slice(0,20).forEach(link=>{
            if(link&&byName.has(link.node)&&edges.length<160)edges.push([byName.get(name),byName.get(link.node)]);
          });});});
        });
        const xs=safeNodes.map(n=>n[5][0]),ys=safeNodes.map(n=>n[5][1]);const minX=Math.min(...xs),minY=Math.min(...ys);
        safeNodes.forEach(n=>{n[5]=[Math.min(4500,Math.max(50,(n[5][0]-minX)*.72+120)),Math.min(2800,Math.max(90,(n[5][1]-minY)*.72+270))];});
        const data={title:'Local workflow import',subtitle:'Only a local topology preview · never uploaded',mode:'Locally opened JSON',nodes:safeNodes,edges};
        renderGraph(data,'local import');
        if(!$('workflowSelect').querySelector('[value="local"]')){const opt=document.createElement('option');opt.value='local';opt.textContent='Local JSON import';$('workflowSelect').append(opt);}
        $('workflowSelect').value='local';
      }catch(err){showError(err.message||'Unable to open workflow JSON.');}
    };
    rd.onerror=()=>showError('Could not read the selected file.');rd.readAsText(f,'utf-8');e.target.value='';
  });
  ['studioInfo','railInfo'].forEach(id=>$(id).addEventListener('click',()=>$('aboutDialog').showModal()));
  render();
})();
