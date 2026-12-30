/* FlowORA ERP + Teams showcase.
 * The public site runs a genuine deterministic browser-side simulation,
 * never an n8n, ERP, M365, Redis, Postgres or Teams integration.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const catalog = Object.freeze({
    'DEMO-1001': Object.freeze({sku:'M365-BUSINESS', customer:'Northstar Demo Ltd', unitPrice:199}),
    'DEMO-1002': Object.freeze({sku:'DEVICE-SETUP', customer:'Cedar Demo GmbH', unitPrice:85}),
    'DEMO-1003': Object.freeze({sku:'ERP-SUPPORT', customer:'Beacon Demo BV', unitPrice:129})
  });
  const stepsAccepted = [
    {label:'Webhook',subtitle:'Synthetic input',glyph:'⤳'},
    {label:'Validate',subtitle:'Schema check',glyph:'✓'},
    {label:'Dedupe',subtitle:'Mock Redis',glyph:'▤'},
    {label:'ERP update',subtitle:'In-memory',glyph:'⇄'},
    {label:'Audit',subtitle:'Mock log',glyph:'≡'},
    {label:'Teams',subtitle:'Card preview',glyph:'T'},
    {label:'Response',subtitle:'Demo result',glyph:'↗'}
  ];
  const stepsRejected = [
    {label:'Webhook',subtitle:'Synthetic input',glyph:'⤳'},
    {label:'Validate',subtitle:'Invalid demo',glyph:'!'},
    {label:'Exception',subtitle:'Mock DLQ',glyph:'▤'},
    {label:'Audit',subtitle:'Mock log',glyph:'≡'},
    {label:'Teams',subtitle:'Incident preview',glyph:'T'},
    {label:'Response',subtitle:'Rejected',glyph:'↗'}
  ];
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const resultRows = (target, fields) => {
    target.replaceChildren();
    fields.forEach(([label, value]) => {
      const row=document.createElement('div');row.className='result-field';
      const span=document.createElement('span');span.textContent=label;
      const strong=document.createElement('strong');strong.textContent=String(value);
      row.append(span,strong);target.append(row);
    });
  };
  const makeNode = (step,index) => {
    const wrap=document.createElement('div');wrap.className='process-step';wrap.dataset.step=String(index);
    const icon=document.createElement('span');icon.className='step-icon';icon.textContent=step.glyph;
    const name=document.createElement('strong');name.textContent=step.label;
    const sub=document.createElement('small');sub.textContent=step.subtitle;
    wrap.append(icon,name,sub);return wrap;
  };
  const badge=(id,text,variant)=>{const e=$(id);e.textContent=text;e.className='result-badge'+(variant?' '+variant:'');};
  function renderSteps(steps) {const target=$('processSteps');target.replaceChildren();steps.forEach((s,i)=>target.append(makeNode(s,i)));}
  function payload() {
    return {scenario:$('scenario').value,orderId:$('orderId').value,quantity:Number($('quantity').value),demoOnly:true};
  }
  function updatePayload(){ $('payloadPreview').textContent=JSON.stringify(payload(),null,2); }
  ['scenario','orderId','quantity'].forEach(id=>$(id).addEventListener('change',()=>{updatePayload();renderSteps($('scenario').value==='accepted'?stepsAccepted:stepsRejected);}));
  $('quantity').addEventListener('input',updatePayload);
  let busy=false, latest=null, counter=0;
  function showTeams(item) {
    const target=$('teamsOutput');target.replaceChildren();
    const message=document.createElement('div');message.className='teams-message';
    const avatar=document.createElement('span');avatar.className='teams-avatar';avatar.textContent='F';
    const content=document.createElement('div');content.style.flex='1';content.style.minWidth='0';
    const messageHead=document.createElement('div');messageHead.className='teams-message-header';
    const author=document.createElement('strong');author.textContent='FlowORA Demo Bot';
    messageHead.append(author,document.createTextNode('Operations · Synthetic message'));
    const card=document.createElement('div');card.className='teams-card'+(item.accepted?'':' warning');
    const heading=document.createElement('h5');heading.textContent=item.accepted?'✓ ERP Sync Preview Completed':'⚠ ERP Sync Exception — Demo';
    const desc=document.createElement('p');desc.textContent=item.accepted
      ? 'A fictional order passed validation and produced an in-memory ERP record.'
      : 'A synthetic rejected event followed the exception branch. No external system was changed.';
    card.append(heading,desc);
    const fields=item.accepted
      ? [['Order',item.order.orderId],['Customer',item.order.customer],['Total','€'+item.order.total.toFixed(2)],['Event',item.eventId]]
      : [['Event',item.eventId],['Reason',item.reason],['Route','Mock exception queue']];
    fields.forEach(([key,value])=>{
      const row=document.createElement('div');row.className='teams-fact';
      const k=document.createElement('span');k.textContent=key;
      const v=document.createElement('strong');v.textContent=value;
      row.append(k,v);card.append(row);
    });
    const footer=document.createElement('div');footer.className='teams-card-footer';footer.textContent='NOT SENT • Microsoft Teams-style visualization • synthetic data only';
    card.append(footer);content.append(messageHead,card);message.append(avatar,content);target.append(message);
    badge('teamsBadge','Preview ready','ready');
  }
  function renderResults(item) {
    latest=item;
    if(item.accepted){
      const o=item.order;
      resultRows($('erpOutput'),[
        ['Operation','Upsert preview'],['Order',o.orderId],['Customer',o.customer],['Quantity',o.quantity],
        ['Value','€'+o.total.toFixed(2)],['Stored in ERP?','No — in memory only']
      ]);
      badge('erpBadge','Prepared','ready');
    }else{
      resultRows($('erpOutput'),[
        ['Operation','No ERP update'],['Reason',item.reason],
        ['Queue','demo-dead-letter (in memory)'],['Written to database?','No']
      ]);
      badge('erpBadge','Rejected','warn');
    }
    resultRows($('auditOutput'),[
      ['Event ID',item.eventId],
      ['Decision',item.accepted?'ACCEPTED':'REJECTED'],
      ['Recorded at',item.timestamp],
      ['Target',item.accepted?'ERP preview':'Exception preview'],
      ['Persisted?','No']
    ]);
    badge('auditBadge',item.accepted?'Accepted':'Exception',item.accepted?'ready':'warn');
    showTeams(item);
    $('exportResult').disabled=false;
    $('runState').textContent=item.accepted?'COMPLETE (DEMO)':'REJECTED (DEMO)';
    $('runState').className='run-state '+(item.accepted?'complete':'exception');
    $('runSummary').textContent=item.accepted
      ? 'Processed a fictional order through the browser-side integration model.'
      : 'Rejected a fictional event and displayed a demo Teams incident preview.';
  }
  async function runEvent(e) {
    e.preventDefault();if(busy)return;
    const input=payload();
    const qty=input.quantity;
    if(!Number.isInteger(qty)||qty<1||qty>5||!catalog[input.orderId]) {
      $('runSummary').textContent='Choose a fictional order and a quantity between 1 and 5.';
      $('runState').textContent='INVALID INPUT';
      $('runState').className='run-state exception';
      return;
    }
    const accepted=input.scenario==='accepted';
    const steps=accepted?stepsAccepted:stepsRejected;
    renderSteps(steps);
    busy=true;$('runButton').disabled=true;$('exportResult').disabled=true;
    $('runState').textContent='PROCESSING';$('runState').className='run-state';
    $('runSummary').textContent='Processing synthetic event...';
    const eventId='FLOWORA-DEMO-'+String(++counter).padStart(3,'0');
    const c=catalog[input.orderId];
    for(let i=0;i<steps.length;i++){
      const row=$('processSteps').querySelector('[data-step="'+i+'"]');
      row.classList.add('active');
      await sleep(220);
      row.classList.remove('active');
      row.classList.add(i===1&&!accepted?'failed':'done');
    }
    const o={orderId:input.orderId,sku:c.sku,customer:c.customer,quantity:qty,
      unitPrice:c.unitPrice,total:c.unitPrice*qty,currency:'EUR'};
    renderResults({
      eventId, timestamp:new Date().toISOString(), accepted, reason:accepted?null:'Intentional demo rejection',
      order:accepted?o:null, scenario:input.scenario,
      auditPersisted:false, teamsMessageSent:false, erpUpdated:false,
      executionEnvironment:'Browser-local simulated event pipeline',
      n8nExecuted:false
    });
    busy=false;$('runButton').disabled=false;
  }
  $('eventForm').addEventListener('submit',runEvent);
  $('exportResult').addEventListener('click',()=>{
    if(!latest)return;
    const blob=new Blob([JSON.stringify({disclaimer:'Synthetic browser demo only. No n8n/ERP/Teams calls.',...latest},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='flowora-demo-event.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
  updatePayload();renderSteps(stepsAccepted);
  window.FlowORAERP = Object.freeze({catalogIds:Object.keys(catalog),mode:'browser-simulated',n8nConnected:false,teamsConnected:false});
})();