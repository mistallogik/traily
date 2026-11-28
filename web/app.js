const root = document.querySelector('#app');
const notice = document.querySelector('#notice');
let data, noticeTimer;
const A = 'Facility Administrator', E = 'Biomedical Engineer', S = 'Facility Supervisor', O = 'State Oversight';
const glyphs = {
 pulse:'M2 10h5l2-5 4 10 2-5h3', grid:'M3 3h6v6H3z M11 3h6v6h-6z M3 11h6v6H3z M11 11h6v6h-6z',
 box:'M10 2l7 4v8l-7 4-7-4V6z M3 6l7 4 7-4 M10 10v8',
 tools:'M12 3a5 5 0 0 0-6 6l-4 5a2 2 0 0 0 3 3l5-4a5 5 0 0 0 6-6l-3 3-3-3z',
 alert:'M10 3l8 14H2z M10 8v3 M10 14h.01', check:'m4 10 4 4 8-8',
 calendar:'M3 5h14v12H3z M6 3v4 M14 3v4 M3 9h14', list:'M6 5h11 M6 10h11 M6 15h11 M3 5h.01 M3 10h.01 M3 15h.01',
 shield:'M10 2l6 2v5c0 5-6 8-6 8S4 14 4 9V4z M7 9l2 2 4-4',
 building:'M3 17V6l7-3 7 3v11z M8 17v-5h4v5 M7 8h.01 M13 8h.01',
 clock:'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M10 5v5l3 2',
 file:'M5 2h7l4 4v12H5z M12 2v5h4 M8 10h5 M8 13h5',
 plus:'M10 4v12 M4 10h12'
};
const icon = (key) => `<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${glyphs[key]}"/></svg>`;
const esc = (text) => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = new Intl.NumberFormat('en-NG');
const money = (n) => '₦' + nf.format(n || 0);
const date = (v, clock = false) => v ? new Intl.DateTimeFormat('en-GB', {timeZone:'Africa/Lagos', day:'numeric',month:'short',year:'numeric',...(clock?{hour:'2-digit',minute:'2-digit'}:{})}).format(new Date(v)) + (clock?' WAT':'') : '—';
const tone = (label) => ['Operational','Verified','Ready · verified','Service restored'].includes(label) ? 'good' : ['Out of service','At risk','High'].includes(label) ? 'bad' : ['Needs attention','Pending verification','In progress','New','Degraded','Medium'].includes(label) ? 'warn' : '';
const pill = (label) => `<span class="pill ${tone(label)}">${esc(label)}</span>`;
const link = (to, label, primary=false, symbol='') => `<a class="button ${primary?'primary':''}" href="#${to}">${symbol?icon(symbol):''}${esc(label)}</a>`;
const btn = (label, primary=true, attr='') => `<button ${attr} class="${primary?'primary':''}">${esc(label)}</button>`;
const opt = (values, current='') => values.map(v=>`<option ${v===current?'selected':''}>${esc(v)}</option>`).join('');
const page = (crumb,title,desc='',actions='') => `<header class="page"><div><div class="eyebrow">${esc(crumb)}</div><h1>${esc(title)}</h1>${desc?`<p class="sub">${esc(desc)}</p>`:''}</div><div class="actions">${actions}</div></header>`;
const table = (labels, body) => `<div class="table-scroll"><table><thead><tr>${labels.map(k=>`<th scope="col">${esc(k)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
const empty = (title,detail) => `<div class="empty"><strong>${esc(title)}</strong><p>${esc(detail)}</p></div>`;
const panel = (title, desc, inside, extra='') => `<section class="card pad ${extra}"><div class="rowhead"><div><h2>${esc(title)}</h2>${desc?`<p class="sub">${esc(desc)}</p>`:''}</div></div>${inside}</section>`;
const roleCallout = (role, detail) => `<div class="callout"><p>${esc(detail)}</p><button class="mt" type="button" data-role="${esc(role)}">${esc('Continue as '+role)}</button></div>`;
const equipment = () => data.equipment || [];
const jobs = () => data.work || [];
const selected = (id) => equipment().find(a=>a.id===id);
const job = (id) => jobs().find(a=>a.id===Number(id));
const active = (id) => jobs().find(a=>a.asset_id===id && a.status!=='Verified');
const total = () => Object.values(data.totals).reduce((a,b)=>a+b,0);
const search = (record,q) => record.toLowerCase().includes(q.trim().toLowerCase());

function dashboard() {
 const ox = selected('AST-001');
 const routine = active(ox.id);
 const ready = ox.status === 'Operational';
 const next = routine ? link('order/'+routine.id,'Open work order',true) : ready ? link('asset/'+ox.id,'View verified record',true) : link('fault/'+ox.id,'Report fault',true,'plus');
 const serviceRows = [['Oxygen · Emergency','AST-001'],['Dialysis','AST-002'],['Power · Facilities & Utilities','AST-003'],['Imaging · Radiology','AST-004'],['Diagnostics · Laboratory','AST-005']];
 const checklist = serviceRows.map(([name,id])=>{
   const a=selected(id), work=active(id);
   const state=({'Operational':'Ready · verified','Out of service':'At risk','Needs attention':'Degraded'})[a.status] || 'Not verified';
   const evidence=work ? work.impact : a.last_check ? 'Functional check verified by supervisor' : state==='Ready · verified' ? 'Equipment check on record' : id==='AST-001' ? 'AST-001 out of service; emergency bay capacity reduced' : 'Equipment requires attention';
   return `<tr><td><a href="#asset/${id}"><strong>${esc(name)}</strong></a></td><td>${pill(state)}</td><td>${esc(evidence)}</td><td class="muted">${a.last_check?date(a.last_check,true):date(a.service_date)}</td></tr>`;
 }).join('')+`<tr><td><strong>Water · Facilities &amp; Utilities</strong></td><td>${pill('Not verified')}</td><td>Current infrastructure check unavailable</td><td class="muted">No recent check</td></tr>`;
 const stats=[['box','Total assets',total(),'Across registered equipment'],['check','Verified available',data.totals.Operational,`of ${total()} assets`],['alert','Needs attention',data.totals['Needs attention'],'Inspection or follow-up'],['shield','Out of service',data.totals['Out of service'],'Unavailable equipment']];
 return page('Facility workspace','Service readiness',`${data.facility.name} · ${data.facility.reference}`,link('equipment','Equipment register'))
 +`<div class="hero-grid"><section class="card hero ${ready?'good':''}"><div class="hero-top"><div class="hero-cap micro"><span class="signal">${icon(ready?'check':'alert')}</span>${ready?'Service restored':'Service at risk'}</div>${pill(ready?'Verified':'High')}</div><h2>Emergency oxygen</h2><p class="muted">${ready?'A supervisor verified the repair and returned the concentrator to service.':'The emergency bay has reduced oxygen capacity while its concentrator is out of service.'}</p><div class="hero-bottom"><div><div class="micro">AST-001${routine?' / '+esc(routine.number):''}</div><p class="small muted">${routine?esc(routine.status)+' · Biomedical Engineering':ready?'Supervisor verification on record':'Emergency bay · Fault awaiting report'}</p></div>${next}</div></section>
 ${panel('Shift handoff','Open issues and latest checks',`<div class="line-item"><span class="dot ${ready?'good':''}"></span><div><strong>Emergency oxygen</strong><p class="small muted">${ready?'Service restored · Supervisor verification recorded':routine?esc(routine.status)+' · '+esc(routine.number):'Out of service · Report fault to Biomedical Engineering'}</p></div></div><div class="line-item"><span class="dot warn"></span><div><strong>Generator inspection</strong><p class="small muted">Facilities &amp; Utilities · ${date(selected('AST-003').next_service)}</p></div></div><div class="line-item"><span class="dot good"></span><div><strong>Radiology checks</strong><p class="small muted">Ultrasound functional check on record</p></div></div>`)}</div>
 <div class="metrics">${stats.map(([i,l,n,d])=>`<section class="card metric"><span class="mini-icon">${icon(i)}</span><div class="micro">${esc(l)}</div><strong class="number">${nf.format(n)}</strong><p class="small muted">${esc(d)}</p></section>`).join('')}</div>
 ${panel('Readiness by service','Verified checks and open service risks',table(['Service / department','Readiness','Current evidence','Last check'],checklist))}`;
}
function register() {
 const focus=selected('AST-001');
 return page('Facility workspace','Equipment register',`${data.facility.name} · ${equipment().length} tracked equipment records`,link('fault/AST-001','Report a fault',true,'plus'))
  +`<div class="callout ${focus.status==='Operational'?'':'warning'} mb"><div class="rowhead" style="margin:0"><div><strong>Oxygen concentrator · AST-001</strong><p class="small">Emergency bay · ${esc(focus.status)} · High criticality</p></div>${link('asset/AST-001','Open health record')}</div></div>
  <section class="card pad"><div class="filters"><label class="grow">Search equipment or scan an asset ID<input id="asset-search" placeholder="Name, department, or AST-001" autocomplete="off"></label><label>Department<select id="department"><option>All departments</option>${opt([...new Set(equipment().map(a=>a.department))].sort())}</select></label><label>Status<select id="asset-status"><option>All statuses</option>${opt(['Operational','Needs attention','Out of service','Not verified'])}</select></label></div><div id="asset-results"></div></section>`;
}
function assetRows() {
 const q=document.querySelector('#asset-search').value;
 const d=document.querySelector('#department').value;
 const s=document.querySelector('#asset-status').value;
 const rows=equipment().filter(a=>search([a.name,a.id,a.department].join(' '),q)&&(d==='All departments'||d===a.department)&&(s==='All statuses'||s===a.status));
 return rows.length?table(['Equipment','Department','Category','Status','Criticality','Next service',''],rows.map(a=>`<tr><td><a href="#asset/${a.id}"><strong>${esc(a.name)}</strong></a><span class="meta">${a.id}</span></td><td>${esc(a.department)}</td><td>${esc(a.category)}</td><td>${pill(a.status)}</td><td>${esc(a.criticality)}</td><td class="muted">${date(a.next_service)}</td><td>${link('asset/'+a.id,'View')}</td></tr>`).join('')):empty('No equipment matches','Try another name, department, or status.');
}
function eventsFor(asset) {
 const history=jobs().filter(j=>j.asset_id===asset.id).flatMap(j=>[
  [j.verified_at,'Supervisor verified closure',j.verification_note,'good'],
  [j.submitted_at,'Repair evidence submitted',j.repair,'good'],
  [j.assigned_at,'Assigned to Biomedical Engineering',j.number,''],
  [j.created_at,'Fault report created',j.problem,'bad']
 ]).filter(e=>e[0]).sort((a,b)=>b[0].localeCompare(a[0]));
 history.push([asset.service_date,'Scheduled equipment check','Service record on file.','good'],[asset.commissioned,'Equipment commissioned','Added to the facility inventory.','']);
 return history.map(([when,title,text,t])=>`<article class="event ${t}"><span class="signal">${icon(t==='good'?'check':t==='bad'?'alert':'clock')}</span><h3>${esc(title)}</h3><p class="sub">${esc(text)}</p><p class="small muted">${date(when,when.includes('T'))}</p></article>`).join('');
}
function record(id) {
 const a=selected(id); if(!a)return missing();
 const j=active(id), newest=jobs().find(o=>o.asset_id===id);
 const actions=j?link('order/'+j.id,'Open work order',true):[A,E].includes(data.role)?link('fault/'+id,'Report fault',true,'plus'):'';
 const details=[['Department',a.department],['Commissioned',date(a.commissioned)],['Next maintenance',date(a.next_service)],['Maintenance cost',money(a.cost)]];
 return page('Equipment / Asset Health Record',a.name,`${a.id} · ${a.department} · ${data.facility.name}`,actions)
 +`<section class="card pad mb"><div class="passport"><div class="asset-figure">${icon('box')}</div><div><h2>${esc(a.name)}</h2><p class="sub">${esc(a.category)} · ${esc(a.id)}</p><div class="actions mt">${pill(a.status)}${pill(a.criticality+' criticality')}</div></div></div><div class="specs">${details.map(([k,v])=>`<div><span class="micro">${k}</span><p>${esc(v)}</p></div>`).join('')}</div></section>
 <div class="record-grid">${panel('Health events & audit trail','Reported faults, repair evidence, and supervisor decisions',eventsFor(a))}<div class="stack">
 ${panel('Return to service',newest?.number || 'Current equipment status',`<div class="actions">${pill(newest?.status || a.status)}</div><p class="sub mt">${j?'A supervisor must verify repair evidence before this work order can close.':a.last_check?'Supervisor verification is on record.':'Follow the equipment status and maintenance schedule.'}</p>${newest?`<div class="mt">${link('order/'+newest.id,'View work order')}</div>`:''}`)}
 ${panel('Maintenance plan','Preventive service',`<h3>${date(a.next_service)}</h3><p class="sub">Latest scheduled check · ${date(a.service_date)}</p><div class="mt">${link('schedule','View schedule')}</div>`)}
 </div></div>`;
}
function queue() {
 const count=jobs().filter(o=>o.status!=='Verified').length;
 return page('Facility maintenance','Work orders',`${count} open across ${data.facility.name}`,[A,E].includes(data.role)?link('fault/AST-001','Report fault',true,'plus'):'')
 +`<section class="card pad"><div class="filters"><label class="grow">Search work orders<input id="work-search" placeholder="Work order, equipment, or reported fault"></label><label>Status<select id="work-status"><option>All statuses</option>${opt(['New','In progress','Pending verification','Verified'])}</select></label></div><div id="work-results"></div></section>`;
}
function queueRows(){
 const q=document.querySelector('#work-search').value,s=document.querySelector('#work-status').value;
 const rows=jobs().filter(j=>search([j.number,j.problem,selected(j.asset_id)?.name].join(' '),q)&&(s==='All statuses'||s===j.status));
 return rows.length?table(['Work order','Equipment / problem','Priority','Status','Assigned team',''],rows.map(j=>`<tr><td><strong>${esc(j.number)}</strong><span class="meta">${date(j.created_at)}</span></td><td>${esc(selected(j.asset_id)?.name)}<span class="meta">${esc(j.problem)}</span></td><td>${pill(j.severity)}</td><td>${pill(j.status)}</td><td>${esc(j.assigned_to||'Unassigned')}</td><td>${link('order/'+j.id,'Open')}</td></tr>`).join('')):empty('No work orders found','Report an equipment fault or change your filters.');
}
function getDraft(id) {
 try { return JSON.parse(localStorage.getItem('traily-fault-'+id)) || {}; } catch { return {}; }
}
function formError() { return '<div class="field-error" role="alert" hidden></div>'; }
function fault(id) {
 const a=selected(id); if(!a)return missing();
 if(![A,E].includes(data.role))return page('Equipment','Report a fault',a.name)+panel('Reporting access','',''+roleCallout(A,'Switch to the Facility Administrator role to report a fault.'));
 if(active(id))return page('Equipment','Report a fault',a.name)+panel('Work order already open','','<p class="sub">Use the current work order to follow up or add repair evidence.</p><div class="mt">'+link('order/'+active(id).id,'View work order',true)+'</div>');
 const draft=getDraft(id);
 return page('Equipment / Fault report','Report a fault',`${a.name} · ${id} · ${a.department}`,link('asset/'+id,'Back to health record'))
 +`<div class="record-grid">${panel('Fault details','Describe the failure and its effect on service delivery.',`<form class="form" id="fault-form" data-kind="fault" data-id="${id}">
 <label>Describe the fault<textarea name="problem" maxlength="500" required>${esc(draft.problem)}</textarea></label>
 <label>Priority<select name="severity">${opt(['High','Medium','Low'],draft.severity||'High')}</select></label>
 <label>Service impact<textarea name="impact" maxlength="500" required>${esc(draft.impact)}</textarea></label>
 <div class="actions form-actions">${btn('Submit fault report')}${btn('Save on this device',false,'type="button" data-save')}${id==='AST-001'?btn('Use scenario details',false,'type="button" data-sample="fault"'):''}</div>
 ${draft.problem?'<p class="small muted">Draft available on this device.</p>':''}${formError()}</form>`)}
 ${panel('Triage context',data.facility.name,`<div class="actions">${pill(a.status)}</div><div class="line-item">${icon('building')}<div><strong>Department</strong><p class="small muted">${esc(a.department)}</p></div></div><div class="line-item">${icon('shield')}<div><strong>Closeout</strong><p class="small muted">A supervisor verifies the repair before return to service.</p></div></div>`)}</div>`;
}
function orderPage(id) {
 const o=job(id);if(!o)return missing();
 const a=selected(o.asset_id), state=o.status;
 let action='';
 if(state==='New') action=data.role===A
  ?`<form class="form" data-kind="assign" data-id="${id}"><p class="sub">Assign the job to Biomedical Engineering.</p><div>${btn('Assign to Biomedical Engineering')}</div>${formError()}</form>`
  :roleCallout(A,'The facility administrator assigns new jobs.');
 else if(state==='In progress') action=data.role===E
  ?`<form class="form" data-kind="repair" data-id="${id}">
    <label>Repair performed<textarea name="repair" maxlength="500" required></textarea></label>
    <div class="form-row"><label>Parts used<input name="part" maxlength="200"></label><label>Parts cost (₦)<input name="cost" type="number" min="0" max="100000000" step="1" value="0" required></label></div>
    <label>Functional check<textarea name="check" maxlength="500" required></textarea></label>
    <label>Evidence reference<input name="evidence" maxlength="200" placeholder="Inspection reference or filename"></label>
    <div class="actions form-actions">${btn('Submit for verification')}${a.id==='AST-001'?btn('Use scenario evidence',false,'type="button" data-sample="repair"'):''}</div>${formError()}</form>`
  :roleCallout(E,'An engineer records the work, parts, and functional check.');
 else if(state==='Pending verification') action=data.role===S
  ?`<form class="form" data-kind="verify" data-id="${id}">
    <label>Verification note<textarea name="note" maxlength="500" required></textarea></label>
    <label class="check"><input name="confirm" type="checkbox" required> I reviewed the functional check and approve return to service.</label>
    <div class="actions form-actions">${btn('Verify closure')}${a.id==='AST-001'?btn('Use scenario note',false,'type="button" data-sample="verify"'):''}</div>${formError()}</form>`
  :roleCallout(S,'The equipment remains out of service until the supervisor approves the evidence.');
 else action=`<div class="callout"><strong>Verified return to service</strong><p>${esc(o.verification_note)}</p></div><div class="actions">${link('asset/'+a.id,'Updated Asset Health Record',true)}${link('readiness','Service readiness')}</div>`;
 const evidence=o.submitted_at?`<section class="card pad mb"><h2>Submitted repair evidence</h2>
  <div class="line-item">${icon('tools')}<div><strong>Repair</strong><p class="small muted">${esc(o.repair)}</p></div></div>
  <div class="line-item">${icon('box')}<div><strong>Parts and cost</strong><p class="small muted">${esc(o.part||'No parts recorded')} · ${money(o.cost)}</p></div></div>
  <div class="line-item">${icon('check')}<div><strong>Functional check</strong><p class="small muted">${esc(o.check_result)}${o.evidence?' · '+esc(o.evidence):''}</p></div></div></section>`:'';
 const milestone = [[o.created_at,'Fault reported'],[o.assigned_at,'Assigned'],[o.submitted_at,'Evidence submitted'],[o.verified_at,'Supervisor verified']].filter(x=>x[0]).reverse();
 return page('Maintenance / Work order',o.number,a.name+' · '+a.department,link('work','Work-order queue'))
 +`<div class="record-grid"><div>${panel('Issue and service impact','Reported by '+o.reporter,`<div class="actions">${pill(state)}${pill(o.severity)}</div><h3 class="mt">${esc(o.problem)}</h3><p class="sub">${esc(o.impact)}</p>`,'mb')}
 ${evidence}${panel(state==='New'?'Triage':state==='In progress'?'Repair workspace':state==='Pending verification'?'Supervisor verification':'Closeout','',action)}</div>
 <div class="stack">${panel('Equipment record',a.id+' · '+a.department,`<div class="passport"><div class="asset-figure">${icon('box')}</div><div><h3>${esc(a.name)}</h3><div class="mt">${pill(a.status)}</div></div></div><div class="mt">${link('asset/'+a.id,'View Asset Health Record')}</div>`)}
 ${panel('Work order activity',o.assigned_to||'Unassigned',milestone.map(([time,title])=>`<div class="line-item">${icon('clock')}<div><strong>${esc(title)}</strong><p class="small muted">${date(time,true)}</p></div></div>`).join(''))}</div></div>`;
}
function portfolio() {
 const facility=data.portfolio.find(f=>f.linked);
 return page('Portfolio / Federal Capital Territory','Facility portfolio','Approved summaries for participating facilities')
 +`<section class="card pad mb"><div class="filters"><label class="grow">Find a facility<input id="site-search" placeholder="Facility name or HFR reference"></label><label>Local government area<select id="site-area"><option>All LGAs</option>${opt(data.portfolio.map(a=>a.area))}</select></label></div><div id="site-results"></div></section>
 ${panel('Facility access','Individual asset records and work orders are available to authorized facility roles.',data.role===O?roleCallout(A,`Open the facility workspace for ${facility.name}.`):link('readiness','Open facility workspace',true))}`;
}
function portfolioRows() {
 const q=document.querySelector('#site-search').value; const area=document.querySelector('#site-area').value;
 const rows=data.portfolio.filter(a=>search(a.name+' '+a.reference,q)&&(area==='All LGAs'||area===a.area));
 return rows.length?table(['Facility','LGA','Verified available','Critical service risk'],rows.map(f=>`<tr><td><strong>${esc(f.name)}</strong><span class="meta">${esc(f.reference)} · Read-only reference</span></td><td>${esc(f.area)}</td><td>${f.available} of ${f.total}</td><td>${f.risks}</td></tr>`).join('')):empty('No facilities match','Try a different facility name or LGA.');
}
function schedule() {
 const rows=[...equipment()].sort((a,b)=>a.next_service.localeCompare(b.next_service));
 return page('Maintenance','Preventive schedule',data.facility.name)
 + panel('Upcoming equipment checks','Ordered by scheduled service date',table(['Scheduled date','Equipment','Department','Current status'],rows.map(a=>`<tr><td>${date(a.next_service)}</td><td><a href="#asset/${a.id}">${esc(a.name)}</a></td><td>${esc(a.department)}</td><td>${pill(a.status)}</td></tr>`).join('')));
}
function settings(){
 return page('Facility workspace','Facility identity and access',data.facility.name)
 + panel('Health Facility Registry','Fictional read-only reference',`<h3>${esc(data.facility.reference)}</h3><p class="sub">${esc(data.facility.location)} · Illustrative facility information</p><hr><h2>Workspace roles</h2>${[[A,'Report faults and assign work orders'],[E,'Report faults and submit repair evidence'],[S,'Review evidence and verify closure'],[O,'View aggregate facility readiness']].map(([name,desc])=>`<div class="line-item">${icon('shield')}<div><strong>${esc(name)}</strong><p class="small muted">${esc(desc)}</p></div></div>`).join('')}`);
}
function missing(){return page('Traily workspace','Record unavailable','Check the record address or your current role.',link(data.role===O?'portfolio':'readiness','Back to workspace'));}
const pages={readiness:dashboard,equipment:register,asset:record,work:queue,order:orderPage,fault,portfolio,schedule,settings};
const nav=[['readiness','Service readiness','grid'],['equipment','Equipment','box'],['work','Work orders','tools'],['schedule','Maintenance plan','calendar'],['portfolio','Facility portfolio','building'],['settings','Facility access','shield']];
function render(){
 if(!data)return;
 const route=(location.hash.slice(1)||'readiness').split('/');
 const key=data.role===O?'portfolio':route[0], target=route[1];
 const activeKey=({asset:'equipment',fault:'equipment',order:'work'})[key]||key;
 const screen=(Object.hasOwn(pages,key)?pages[key]:missing)(target);
 const initials=data.role.split(' ').map(x=>x[0]).slice(0,2).join('');
 root.innerHTML=`<div class="layout"><aside class="sidebar"><a class="brand" href="#${data.role===O?'portfolio':'readiness'}"><span class="mark">${icon('pulse')}</span>Traily</a><p class="side-label eyebrow">${data.role===O?'Oversight':'Facility workspace'}</p><nav class="nav" aria-label="Workspace">${nav.filter(([id])=>data.role!==O||id==='portfolio').map(([id,label,i])=>`<a class="${id===activeKey?'active':''}" ${id===activeKey?'aria-current="page"':''} href="#${id}">${icon(i)}${esc(label)}</a>`).join('')}</nav><div class="side-bottom"><strong>Healthcare operations</strong>Illustrative demo data</div></aside><div class="workspace"><header class="top"><div class="top-title"><strong>${data.role===O?'FCT portfolio':'Traily workspace'}</strong><span>·</span><span>Demo data</span></div><div class="top-tools"><span id="connection" class="online"></span><label class="role-select"><span>Demo role</span><select aria-label="Demo role" id="role">${opt(data.roles,data.role)}</select></label><div class="avatar" aria-hidden="true">${esc(initials)}</div></div></header><main id="main" tabindex="-1">${screen}</main></div></div>`;
 updateConnection();
 for(const [container,build,filters] of [['asset-results',assetRows,['asset-search','department','asset-status']],['work-results',queueRows,['work-search','work-status']],['site-results',portfolioRows,['site-search','site-area']]]){
  const output=document.getElementById(container);if(!output)continue;
  const refresh=()=>output.innerHTML=build();
  filters.forEach(k=>document.getElementById(k).addEventListener('input',refresh));
  refresh();
 }
}
async function api(path,body){
 const response=await fetch('/api/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const reply=await response.json().catch(()=>({error:'The workspace is currently unavailable.'}));
 if(!response.ok)throw Error(reply.error||'Something went wrong.');
 return reply;
}
function toast(text){
 notice.textContent=text;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>notice.textContent='',4400);
}
async function load(){
 data=await api('workspace');
 render();
}
function updateConnection(){
 const status=document.querySelector('#connection');
 if(status)status.textContent=navigator.onLine?'':'Offline';
}
function navigate(to){
 const hash='#'+to;
 if(location.hash===hash)render();
 else location.hash=hash;
}
function fieldValues(form){return Object.fromEntries(new FormData(form).entries());}
const examples={
 fault:{problem:'The oxygen concentrator will not power on.',impact:'Emergency bay oxygen capacity is reduced. Backup equipment is in use.',severity:'High'},
 repair:{repair:'Replaced failed power supply module.',part:'1 power supply module',cost:'14500',check:'Equipment powered on and passed the documented functional check.',evidence:'functional-check-AST-001.pdf'},
 verify:{note:'Reviewed the functional check and approved return to service.'}
};
function saveDraft(form,quiet=false){
 const id=form.dataset.id;
 const draft={...fieldValues(form),requestKey:getDraft(id).requestKey||crypto.randomUUID()};
 try {localStorage.setItem('traily-fault-'+id,JSON.stringify(draft));}
 catch {if(!quiet)toast('This browser could not save a local draft.');return draft;}
 if(!quiet)toast('Saved on this device · Pending sync');
 return draft;
}
async function changeRole(role){
 try{
  await api('role',{role});
  const current=location.hash==='#portfolio'||data.role===O;
  await load();
  if(role===O)navigate('portfolio');
  else if(current)navigate('readiness');
  toast('Demo role set to '+role);
 }catch(e){toast(e.message);render();}
}
root.addEventListener('input',e=>{
 if(e.target.closest('#fault-form'))saveDraft(e.target.closest('#fault-form'),true);
});
root.addEventListener('change',e=>{if(e.target.id==='role')changeRole(e.target.value);});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.role)changeRole(b.dataset.role);
 if(b.hasAttribute('data-save'))saveDraft(b.closest('form'));
 if(b.dataset.sample){
   const form=b.closest('form');
   for(const [name,value] of Object.entries(examples[b.dataset.sample]))form.elements[name].value=value;
   if(b.dataset.sample==='fault')saveDraft(form,true);
 }
 if(b.hasAttribute('data-retry'))start();
});
root.addEventListener('submit',async e=>{
 const form=e.target, kind=form.dataset.kind;
 if(!kind)return;
 e.preventDefault();
 const id=form.dataset.id, error=form.querySelector('.field-error'), submit=form.querySelector('button:not([type]), button[type=submit]');
 error.hidden=true;submit.disabled=true;
 try{
   let response;
   if(kind==='fault'){
     const draft=saveDraft(form,true);
     if(!navigator.onLine)throw Error('Saved on this device. Reconnect and submit to receive a work-order number.');
     response=await api('orders',{...draft,asset:id});
     try {localStorage.removeItem('traily-fault-'+id);} catch {}
   } else{
     const values=fieldValues(form);
     if(kind==='verify')values.confirm=form.elements.confirm.checked;
     response=await api('orders/'+id+'/'+kind,values);
   }
   await load();
   navigate(kind==='verify'?'asset/'+response.order.asset_id:'order/'+response.order.id);
   toast(({fault:response.order.number+' created',assign:'Work assigned to Biomedical Engineering',repair:'Repair evidence submitted for verification',verify:'Closure verified · Equipment returned to service'})[kind]);
 }catch(e){error.textContent=e.message;error.hidden=false;submit.disabled=false;}
});
function start(){load().catch(e=>{root.innerHTML=`<main>${panel('Traily workspace',e.message,btn('Try again',true,'type="button" data-retry'))}</main>`;});}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);document.querySelector('main')?.focus({preventScroll:true});});
window.addEventListener('online',updateConnection);
window.addEventListener('offline',updateConnection);
start();
