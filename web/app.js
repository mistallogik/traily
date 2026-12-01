const root = document.querySelector('#app');
const notice = document.querySelector('#notice');
let data, noticeTimer, globalQuery, refreshListing;
let listingPage = 1;
const pageSize = 10;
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
 plus:'M10 4v12 M4 10h12',
 message:'M17 9.5a7 7 0 0 1-7 7H4l1.1-3A7 7 0 1 1 17 9.5Z',
 bell:'M6 8a4 4 0 0 1 8 0v4l1.8 2H4.2L6 12V8z M8.5 17a1.5 1.5 0 0 0 3 0',
 close:'M6 6l8 8 M14 6l-8 8', down:'m5 8 5 5 5-5'
};
const designIcons = {grid:'readiness',box:'equipment-neutral',tools:'tools',building:'home',settings:'settings',home:'home',search:'search',refresh:'refresh',alert:'alert',check:'check',attention:'attention',unavailable:'unavailable',reports:'reports',chevron:'chevron-right'};
const asset = (name, attributes='') => `<img src="/assets/${name}" alt="" ${attributes}>`;
const sidebarIcons={grid:'readiness-active',box:'equipment',tools:'tools-active'};
const icon = (key, active=false) => designIcons[key] ? asset(((active&&sidebarIcons[key])||designIcons[key])+'.svg','class="icon" width="20" height="20" aria-hidden="true"') : `<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${glyphs[key]}"/></svg>`;
const esc = (text) => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = new Intl.NumberFormat('en-NG');
const money = (n) => '₦' + nf.format(n || 0);
const date = (v, clock = false) => v ? new Intl.DateTimeFormat('en-GB', {timeZone:'Africa/Lagos', day:'numeric',month:'short',year:'numeric',...(clock?{hour:'2-digit',minute:'2-digit'}:{})}).format(new Date(v)) + (clock?' WAT':'') : '—';
const tone = (label) => ['Operational','Verified','Ready · verified','Service restored'].includes(label) ? 'good' : ['Out of service','At risk','High','High priority'].includes(label) ? 'bad' : ['Needs attention','Pending verification','In progress','New','Degraded','Medium'].includes(label) ? 'warn' : '';
const pill = (label) => `<span class="pill ${tone(label)}">${esc(label)}</span>`;
const link = (to, label, primary=false, symbol='') => `<a class="button ${primary?'primary':''}" href="#${to}">${symbol?icon(symbol):''}${esc(label)}</a>`;
const btn = (label, primary=true, attr='') => `<button ${attr} class="${primary?'primary':''}">${esc(label)}</button>`;
const opt = (values, current='') => values.map(v=>`<option ${v===current?'selected':''}>${esc(v)}</option>`).join('');
const page = (_context,title,desc='',actions='') => `<header class="page"><div><h1>${esc(title)}</h1>${desc?`<p class="sub">${esc(desc)}</p>`:''}</div><div class="actions page-actions"><span class="demo-stamp">Illustrative demo data</span>${actions}</div></header>`;
const widths = {
 services:[26,24,33,17], equipment:[22.4,13.9,12.7,10.9,15.4,16,8.7],
 queue:[17.5,29,13,16,16.5,8], schedule:[18,23,18,13,18,10], portfolio:[30,21,15,11,13,10],
 'facility-assets':[32,29,23,16]
};
const table = (labels, body, kind='', sort='') => {
 const columns = widths[kind];
 const headers=labels.map((label,i)=>sort&&i===0
  ? `<th scope="col" aria-sort="${sort}"><button type="button" class="table-sort" data-sort="schedule">${esc(label)} ${asset('sort.svg','width="20" height="20"')}</button></th>`
  : `<th scope="col">${esc(label)}</th>`).join('');
 const group=columns?`<colgroup>${columns.map(n=>`<col style="width:${n}%">`).join('')}</colgroup>`:'';
 return `<div class="table-scroll ${kind?'table-'+kind:''}" tabindex="0" role="region" aria-label="${esc(labels.filter(Boolean).join(', '))}"><table>${group}<thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table></div>`;
};
const tabs = (name, choices, selected=choices[0], label=name) => `<fieldset class="segments" aria-label="${esc(label)}">${choices.map(choice=>`<label><input type="radio" name="${name}" value="${esc(choice)}" ${selected===choice?'checked':''}><span>${esc(choice)}</span></label>`).join('')}</fieldset>`;
function pageRows(rows) {
 const offset=(listingPage-1)*pageSize;
 return rows.slice(offset,offset+pageSize);
}
function tableFooter(matches,kind) {
 const pages=Math.ceil(matches/pageSize);
 const first=(listingPage-1)*pageSize+1;
 const control=(label,to,disabled)=>`<button type="button" data-page="${to}" ${disabled?'disabled':''}>${label}</button>`;
 return `<footer class="table-footer"><span>${first}–${Math.min(matches,listingPage*pageSize)} of ${matches} ${kind}</span><div class="pager" aria-label="Pagination">${control('Previous',listingPage-1,listingPage<=1)}<span class="page-current" aria-label="Current page">${listingPage} / ${pages}</span>${control('Next',listingPage+1,listingPage>=pages)}</div><span>${pageSize} / page</span></footer>`;
}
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
 const stats=[['box','Total assets',total(),'4 equipment groups'],['check','Verified available',Math.round(data.totals.Operational/total()*100)+'%',`${data.totals.Operational} of ${total()} verified`],['alert','Needs attention',data.totals['Needs attention'],'Inspection or follow-up'],['shield','Out of service',data.totals['Out of service'],'Unavailable equipment']];
 const generator=selected('AST-003');
 const handoff=[
  [ox,'Emergency oxygen',ready?'Service restored · Supervisor verification recorded':routine?routine.status+' · '+routine.number:'Out of service · Report fault to Biomedical Engineering'],
  [generator,'Generator inspection',generator.department+' · '+date(generator.next_service)],
  [selected('AST-004'),'Radiology checks','Ultrasound functional check on record']
 ];
 const handoffRows=handoff.map(([equipment,title,detail])=>{
  const photo=assetProfile(equipment).photos[0];
  return `<div class="line-item handoff-item">${photoMarkup(photo.src,'','class="handoff-avatar" width="34" height="34"')}<div><strong>${esc(title)}</strong><p class="small muted">${esc(detail)}</p></div></div>`;
 }).join('');
 return page('Facility workspace',data.facility.name,`Facility workspace · ${data.facility.location} · ${data.facility.reference} (read-only reference)`,`<button type="button" data-refresh>${icon('refresh')} Refresh</button>`)
 +`<div class="metrics">${stats.map(([i,l,n,d],index)=>`<section class="card metric"><span class="mini-icon">${icon(i==='alert'?'attention':i==='shield'?'unavailable':i)}</span><div class="micro">${esc(l)}</div><div class="metric-value"><strong class="number">${typeof n==='number'?nf.format(n):esc(n)}</strong><span class="pill ${['','good','warn','bad'][index]}">${esc(d)}</span></div></section>`).join('')}</div>`
 +`<div class="hero-grid"><section class="card hero ${ready?'good':''}"><div class="hero-top"><div class="hero-cap micro"><span class="signal">${icon(ready?'check':'alert')}</span>${ready?'Service restored':'Service at risk'}</div>${pill(ready?'Verified':'High priority')}</div><h2>Emergency oxygen</h2><p class="muted">${ready?'A supervisor verified the repair and returned the concentrator to service.':'The emergency bay has reduced oxygen capacity while its concentrator is out of service.'}</p><div class="hero-bottom"><div><div class="micro">AST-001${routine?' / '+esc(routine.number):''}</div><p class="small muted">${routine?esc(routine.status)+' · Biomedical Engineering':ready?'Supervisor verification on record':'Emergency bay · Fault awaiting report'}</p></div>${next}</div></section>
 ${panel('Shift handoff','Open issues and latest checks',handoffRows)}</div>

 <section class="card pad mt"><div class="rowhead"><div><h2>Readiness by service</h2><p class="sub">Facility team view · latest verified equipment and infrastructure checks</p></div>${link('equipment','Open asset register')}</div>${table(['Service / department','Readiness','Current evidence','Last check'],checklist,'services')}</section>
 ${availabilityTrend()}`;
}
function availabilityTrend(){
 const current=Math.round(data.totals.Operational/total()*100);
 const points=[79,80,80,82,82,83,current];
 return `<section class="card pad mt trend"><div><h2>Availability over the week</h2><p class="sub">Illustrative historical snapshots · latest value from the workspace</p></div><div class="trend-series">${points.map((n,i)=>`<figure><div class="trend-value"><span class="trend-bar" style="height:${Math.max(2,(n-75)*4)}px"></span><span>${n}%</span></div><figcaption>${i<6?(21+i)+' Nov':'Latest'}</figcaption></figure>`).join('')}</div></section>`;
}
const equipmentGroups={
 Clinical:['Respiratory','Treatment','Infusion','Monitoring','Patient care','Resuscitation','Sterilization'],
 Utilities:['Power','Water'], Diagnostics:['Imaging','Diagnostics'], 'Cold chain':['Cold chain']
};
function register() {
 const focus=selected('AST-001');
 const counts = [
  ['Registered assets',total(),'Across participating departments'],
  ['Require follow-up',data.totals['Needs attention']+data.totals['Out of service'],`${data.totals['Needs attention']} degraded · ${data.totals['Out of service']} out of service`],
  ['Checks due for review',12,'Illustrative preventive maintenance backlog']
 ];
 return page('Facility workspace','Equipment register',`${data.facility.name} · Facility inventory`,link('fault/AST-001','Report a fault',true,'plus'))
  +`<div class="register-summary">${counts.map(([title,value,description])=>`<section class="card metric"><div class="micro">${title}</div><div class="metric-value"><strong class="number">${value}</strong><span class="small muted">${esc(description)}</span></div></section>`).join('')}</div>
  <div class="callout ${focus.status==='Operational'?'':'fault-tone'} pinned-asset"><div>${icon('box')}<div><strong>Oxygen concentrator · AST-001</strong><p class="small">Emergency bay · High criticality · ${esc(focus.status)}</p></div></div>${link('asset/AST-001/health','Open health record')}</div>
  <section class="full-table"><div class="table-toolbar">${tabs('equipment-category',['All',...Object.keys(equipmentGroups)])}<div class="toolbar-controls"><label class="search-field">${icon('search')}<input id="asset-search" aria-label="Search equipment or scan an asset ID" placeholder="Search equipment…" autocomplete="off"></label><select id="department" aria-label="Department"><option>All departments</option>${opt([...new Set(equipment().map(a=>a.department))].sort())}</select><select id="asset-status" aria-label="Equipment status"><option>All statuses</option>${opt(['Operational','Needs attention','Out of service','Not verified'])}</select></div></div><div id="asset-results"></div></section>`;
}
function assetRows() {
 const q=document.querySelector('#asset-search').value;
 const d=document.querySelector('#department').value;
 const s=document.querySelector('#asset-status').value;
 const group=document.querySelector('[name="equipment-category"]:checked').value;
 const rows=equipment().filter(a=>search([a.name,a.id,a.department].join(' '),q)&&(d==='All departments'||d===a.department)&&(s==='All statuses'||s===a.status)&&(group==='All'||equipmentGroups[group].includes(a.category)));
 return rows.length?equipmentTable(rows):empty('No equipment matches','Try another name, department, or status.');
}
function equipmentTable(rows) {
 const result=table(['Equipment','Department','Category','Criticality','Status','Last service',''],pageRows(rows).map(a=>`<tr><td><a href="#asset/${a.id}"><strong>${esc(a.name)}</strong></a><span class="meta">${a.id}</span></td><td>${esc(a.department)}</td><td>${esc(a.category)}</td><td>${esc(a.criticality)}</td><td>${pill(a.status)}</td><td class="muted">${date(a.service_date)}</td><td class="table-action">${link('asset/'+a.id,'View')}</td></tr>`).join(''),'equipment');
 return result+tableFooter(rows.length,'tracked assets');
}
const recordTabs = {overview:'Overview', health:'Health record', orders:'Work orders', documents:'Documents'};
let gallery = { id:null, filter:'All photos', index:0 };

function assetPath(id, tab='overview') {
 return 'asset/'+id+(tab==='overview'?'':'/'+tab);
}
function photoMarkup(src, label, attributes='') {
 return '<img src="'+esc(src)+'" alt="'+esc(label)+'" '+attributes+'>';
}
function detailRows(rows) {
 return `<dl class="asset-detail-list">${rows.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value||'—')}</dd></div>`).join('')}</dl>`;
}
function photoGallery(a, profile) {
 const filtered = profile.photos.filter(photo=>gallery.filter==='All photos'||photo.category===gallery.filter);
 const photo = filtered[gallery.index];
 if(!photo) return empty('No photos on file','Photos for this asset will appear here when available.');
 const categories=['All photos',...new Set(profile.photos.map(item=>item.category))];
 const filters=categories.map(category=>`<button type="button" data-photo-filter="${esc(category)}" aria-pressed="${gallery.filter===category}">${esc(category)} <span>${category==='All photos'?profile.photos.length:profile.photos.filter(item=>item.category===category).length}</span></button>`).join('');
 return `<div class="gallery-filters" aria-label="Photo categories">${filters}</div>
 <figure class="gallery-stage">
  <button type="button" class="gallery-image" data-photo-open aria-label="Enlarge ${esc(photo.label.toLowerCase())}">${photoMarkup(photo.src,a.name+' · '+photo.label)}</button>
  ${filtered.length>1?`<button type="button" class="gallery-arrow prev" data-photo-step="-1" aria-label="Previous photo">‹</button><button type="button" class="gallery-arrow next" data-photo-step="1" aria-label="Next photo">›</button>`:''}
  <figcaption><span>${esc(photo.label)}</span><span aria-live="polite">${gallery.index+1} / ${filtered.length}</span></figcaption>
 </figure>
 <div class="gallery-thumbs" aria-label="Photo thumbnails">${filtered.map((item,index)=>`<button type="button" data-photo-index="${index}" aria-label="${esc(item.label)}" aria-pressed="${index===gallery.index}">${photoMarkup(item.src,'')}<span>${esc(item.label)}</span></button>`).join('')}</div>`;
}
function warrantyRows(a, profile) {
 return [
  ['Provider',profile.manufacturer],['Coverage',profile.years?profile.years+' years · parts and labour':''],
  ['Start date',profile.expiry?date(a.commissioned):''],['Expiry date',profile.expiry?date(profile.expiry):'']
 ];
}
function assetOverview(a, profile) {
 const front = profile.photos[0];
 const status = profile.expiry ? profile.expiry.toISOString().slice(0,10)>=data.asOf.slice(0,10) ? 'Active' : 'Expired' : 'Unknown';
 return `<div class="record-grid asset-overview"><div class="stack">
 <section class="card pad asset-gallery"><div class="asset-section-heading"><h2>Asset gallery</h2><span class="small muted">${profile.photos.length} sample photos</span></div><div id="asset-gallery-content">${photoGallery(a,profile)}</div></section>
 ${panel('Specifications','',detailRows(profile.specs.length?profile.specs:[['Technical information','No specifications on file']]))}
 </div><div class="stack">
 ${panel('Asset summary','',`<div class="passport asset-passport"><div class="asset-figure">${front?photoMarkup(front.src,''):icon('box')}</div><div><h2>${esc(a.name)}</h2><p class="sub">${esc(a.id)}</p><div class="actions mt">${pill(a.status)}</div></div></div>`+
 detailRows([['Category',a.category],['Department',a.department],['Facility',data.facility.name],['Criticality',a.criticality],['Commissioned',date(a.commissioned)]]))}
 ${panel('Manufacturer','',detailRows([['Manufacturer',profile.manufacturer],['Model',profile.model],['Serial number',profile.serial]]))}
 ${panel('Warranty details','',`<span class="pill ${status==='Active'?'good':status==='Expired'?'warn':''}">${status}</span>`+detailRows(warrantyRows(a,profile)))}
 </div></div>`;
}
function eventsFor(a, orders) {
 const history=orders.flatMap(j=>[
  [j.verified_at,'Supervisor verified closure',j.verification_note,'good',j],
  [j.submitted_at,'Repair evidence submitted',j.repair,'good',j],
  [j.assigned_at,'Assigned to Biomedical Engineering',j.assigned_to,'',j],
  [j.created_at,'Fault report created',j.problem,'bad',j]
 ]);
 history.push([a.service_date,'Scheduled equipment check','Service record on file.','good'],[a.commissioned,'Equipment commissioned','Added to the facility inventory.','']);
 return history.filter(([when])=>when).sort((left,right)=>right[0].localeCompare(left[0])).map(([when,title,text,t,order])=>`<article class="event ${t}"><span class="signal">${icon(t==='good'?'check':t==='bad'?'alert':'clock')}</span><h3>${esc(title)}</h3><p class="sub">${esc(text)}</p><p class="small muted">${date(when,when.includes('T'))}${order?` · <a href="#order/${order.id}">${esc(order.number)}</a>`:''}</p></article>`).join('');
}
function assetHealth(a, orders) {
 const newest=orders[0], opened=active(a.id);
 return `<div class="record-grid health-grid">${panel('Health events & audit trail','Reported faults, repair evidence, and supervisor decisions',eventsFor(a,orders))}<div class="stack">
 ${panel('Return to service',newest?.number || 'Current equipment status',`<div class="actions">${pill(newest?.status || a.status)}</div><p class="sub mt">${opened?'A supervisor must verify repair evidence before this work order can close.':a.last_check?'Supervisor verification is on record.':'Follow the equipment status and maintenance schedule.'}</p>${newest?`<div class="mt">${link('order/'+newest.id,'View work order')}</div>`:''}`)}
 ${panel('Maintenance plan','Preventive service',detailRows([['Next maintenance',date(a.next_service)],['Latest scheduled check',date(a.service_date)],['Recorded maintenance cost',money(a.cost)]])+`<div class="mt">${link('schedule','View schedule')}</div>`)}
 </div></div>`;
}
function assetOrders(orders) {
 return `<section class="full-table"><div class="asset-section-heading"><h2>Linked work orders</h2><span class="small muted">${orders.length} total · ${orders.filter(order=>order.status!=='Verified').length} open</span></div>${
  orders.length?table(['Work order','Reported issue','Priority','Status','Assigned team',''],orders.map(j=>`<tr><td><strong>${esc(j.number)}</strong><span class="meta">${date(j.created_at)}</span></td><td>${esc(j.problem)}</td><td>${pill(j.severity)}</td><td>${pill(j.status)}</td><td>${esc(j.assigned_to||'Unassigned')}</td><td>${link('order/'+j.id,'Open')}</td></tr>`).join(''),'queue'):empty('No linked work orders','Fault reports and maintenance activity for this asset will appear here.')
 }</section>`;
}
function demoDocuments(a, profile) {
 return [
  ['Equipment specifications','Specification sheet',[['Manufacturer',profile.manufacturer],['Model',profile.model],['Serial number',profile.serial],...profile.specs]],
  ['Warranty record','Warranty',warrantyRows(a,profile)],
  ['Preventive maintenance record','Service history',[['Last service',date(a.service_date)],['Next maintenance',date(a.next_service)],['Responsible department',a.department]]]
 ];
}
function assetDocuments(a, profile, orders) {
 const records=demoDocuments(a,profile).map(([title,type],index)=>`<tr><td><strong>${esc(title)}</strong></td><td>${esc(type)}</td><td>Demo document</td><td><button type="button" data-asset-document="${index}">View document</button></td></tr>`);
 const evidence=orders.filter(order=>order.evidence).map(order=>`<tr><td><strong>${esc(order.evidence)}</strong><span class="meta">${esc(order.number)}</span></td><td>Repair evidence</td><td>Reference</td><td>${link('order/'+order.id,'Open work order')}</td></tr>`);
 return `<section class="full-table"><div class="asset-section-heading"><h2>Supporting documents</h2><span class="small muted">${records.length+evidence.length} records</span></div>${table(['Document','Type','Availability',''],[...records,...evidence].join(''),'asset-documents')}</section>`;
}
function record(id, routeTab) {
 const a=selected(id); if(!a)return missing();
 const profile=assetProfile(a), orders=jobs().filter(j=>j.asset_id===a.id), opened=active(id);
 if(gallery.id!==id)gallery={id,filter:'All photos',index:0};
 const tab=Object.hasOwn(recordTabs,routeTab)?routeTab:'overview';
 const actions=opened?link('order/'+opened.id,'Open work order',true):[A,E].includes(data.role)?link('fault/'+id,'Report fault',true,'plus'):'';
 let content;
 if(tab==='health')content=assetHealth(a,orders);
 else if(tab==='orders')content=assetOrders(orders);
 else if(tab==='documents')content=assetDocuments(a,profile,orders);
 else content=assetOverview(a,profile);
 return page('Assets',a.name,`${a.id} · ${a.department} · ${data.facility.name}`,actions)
 +`<nav class="asset-tabs" aria-label="Asset details">${Object.entries(recordTabs).map(([key,label])=>`<a href="#${assetPath(id,key)}" ${key===tab?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
 ${content}<dialog class="asset-dialog" id="asset-dialog" aria-labelledby="asset-dialog-title"></dialog>`;
}
function queue() {
 const count=jobs().filter(o=>o.status!=='Verified').length;
 return page('Facility maintenance','Work orders',`${count} open across ${data.facility.name}`,[A,E].includes(data.role)?link('fault/AST-001','Report fault',true,'plus'):'')
 +`<section class="full-table"><div class="table-toolbar">${tabs('work-status',['All','New','In progress','Pending verification','Verified'])}<label class="search-field">${icon('search')}<input id="work-search" aria-label="Search work orders" placeholder="Search work orders…"></label></div><div id="work-results"></div></section>`;
}
function queueRows(){
 const q=document.querySelector('#work-search').value,s=document.querySelector('[name="work-status"]:checked').value;
 const rows=jobs().filter(j=>search([j.number,j.problem,selected(j.asset_id)?.name].join(' '),q)&&(s==='All'||s===j.status));
 return rows.length?table(['Work order','Equipment / problem','Priority','Status','Assigned team',''],pageRows(rows).map(j=>`<tr><td><strong>${esc(j.number)}</strong><span class="meta">${date(j.created_at)}</span></td><td>${esc(selected(j.asset_id)?.name)}<span class="meta">${esc(j.problem)}</span></td><td>${pill(j.severity)}</td><td>${pill(j.status)}</td><td>${esc(j.assigned_to||'Unassigned')}</td><td>${link('order/'+j.id,'Open')}</td></tr>`).join(''),'queue')+tableFooter(rows.length,'work orders'):empty('No work orders found','Report an equipment fault or change your filters.');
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
 return page('Equipment / Fault report','Report a fault',`${a.name} · ${id} · ${a.department}`,link('asset/'+id+'/health','Back to health record'))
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
 else action=`<div class="callout"><strong>Verified return to service</strong><p>${esc(o.verification_note)}</p></div><div class="actions">${link('asset/'+a.id+'/health','Updated Asset Health Record',true)}${link('readiness','Service readiness')}</div>`;
 const evidence=o.submitted_at?`<section class="card pad mb"><h2>Submitted repair evidence</h2>
  <div class="line-item">${icon('tools')}<div><strong>Repair</strong><p class="small muted">${esc(o.repair)}</p></div></div>
  <div class="line-item">${icon('box')}<div><strong>Parts and cost</strong><p class="small muted">${esc(o.part||'No parts recorded')} · ${money(o.cost)}</p></div></div>
  <div class="line-item">${icon('check')}<div><strong>Functional check</strong><p class="small muted">${esc(o.check_result)}${o.evidence?' · '+esc(o.evidence):''}</p></div></div></section>`:'';
 const milestone = [[o.created_at,'Fault reported'],[o.assigned_at,'Assigned'],[o.submitted_at,'Evidence submitted'],[o.verified_at,'Supervisor verified']].filter(x=>x[0]).reverse();
 return page('Maintenance / Work order',o.number,a.name+' · '+a.department,link('work','Work-order queue'))
 +`<div class="record-grid"><div>${panel('Issue and service impact','Reported by '+o.reporter,`<div class="actions">${pill(state)}${pill(o.severity)}</div><h3 class="mt">${esc(o.problem)}</h3><p class="sub">${esc(o.impact)}</p>`,'mb')}
 ${evidence}${panel(state==='New'?'Triage':state==='In progress'?'Repair workspace':state==='Pending verification'?'Supervisor verification':'Closeout','',action)}</div>
 <div class="stack">${panel('Equipment record',a.id+' · '+a.department,`<div class="passport"><div class="asset-figure">${a.id==='AST-001'?asset('oxygen.jpg','class="equipment-photo" width="48" height="48"'):icon('box')}</div><div><h3>${esc(a.name)}</h3><div class="mt">${pill(a.status)}</div></div></div><div class="mt">${link('asset/'+a.id+'/health','View Asset Health Record')}</div>`)}
 ${panel('Work order activity',o.assigned_to||'Unassigned',milestone.map(([time,title])=>`<div class="line-item">${icon('clock')}<div><strong>${esc(title)}</strong><p class="small muted">${date(time,true)}</p></div></div>`).join(''))}</div></div>`;
}
const portfolioView = { query:'', zone:'All regions', state:'All states', area:'All LGAs', page:1 };
const facilityByReference = reference => data.portfolio.find(f=>f.reference===reference);
const facilityValues = (facilities,field) => [...new Set(facilities.map(f=>f[field]))].sort();
const zoneFacilities = () => data.portfolio.filter(f=>portfolioView.zone==='All regions'||portfolioView.zone===f.zone);
const facilityStates = () => facilityValues(zoneFacilities(),'region');
const facilityAreas = () => facilityValues(zoneFacilities().filter(f=>portfolioView.state==='All states'||portfolioView.state===f.region),'area');
function portfolio() {
 return page('Portfolio','Facility portfolio',`Regions, locations, and equipment counts for ${data.portfolio.length} facilities`)
 + `<section class="full-table"><div class="filters">
 <label class="grow">Find a facility<input id="site-search" placeholder="Name, location, or HFR reference" value="${esc(portfolioView.query)}"></label>
 <label>Region<select id="site-zone">${opt(['All regions',...facilityValues(data.portfolio,'zone')],portfolioView.zone)}</select></label>
 <label>State or territory<select id="site-region">${opt(['All states',...facilityStates()],portfolioView.state)}</select></label>
 <label>Local government area<select id="site-area">${opt(['All LGAs',...facilityAreas()],portfolioView.area)}</select></label>
 </div><div id="site-results"></div></section>`;
}
function portfolioRows() {
 const { query, state, area } = portfolioView;
 const rows=zoneFacilities().filter(f=>search([f.name,f.reference,f.location,f.zone,f.area].join(' '),query)&&(state==='All states'||state===f.region)&&(area==='All LGAs'||area===f.area));
 return rows.length?table(['Facility','Location','Region','Total assets','Verified available','Critical risks'],pageRows(rows).map(f=>`<tr>
 <td><a class="facility-name" href="#facility/${esc(f.reference)}"><strong>${esc(f.name)}</strong></a><span class="meta">${esc(f.reference)}</span></td>
 <td>${esc(f.location)}<span class="meta">${esc(f.area)} LGA</span></td><td>${esc(f.zone)}</td><td>${nf.format(f.total)}</td><td>${nf.format(f.available)}</td><td>${f.risks}</td>
 </tr>`).join(''),'portfolio')+tableFooter(rows.length,'facilities'):empty('No facilities match','Try a different facility name, region, state, or LGA.');
}
function updatePortfolioFilters(control) {
 if(control.id==='site-search')portfolioView.query=control.value;
 if(control.id==='site-zone'){
  portfolioView.zone=control.value;
  portfolioView.state='All states';
  document.getElementById('site-region').innerHTML=opt(['All states',...facilityStates()]);
 }
 if(control.id==='site-zone'||control.id==='site-region'){
  portfolioView.state=document.getElementById('site-region').value;
  portfolioView.area='All LGAs';
  document.getElementById('site-area').innerHTML=opt(['All LGAs',...facilityAreas()]);
 }
 if(control.id==='site-area')portfolioView.area=control.value;
 portfolioView.page=1;
}
const facilityAssetGroups = {
 'Clinical equipment': {
  categories:equipmentGroups.Clinical, code:'CLN',
  examples:[['Infusion pump','Inpatient care'],['Patient monitor','Emergency'],['Suction pump','Theatres'],['Examination couch','Outpatient'],['Oxygen concentrator','Inpatient care']]
 },
 'Diagnostics & imaging': {
  categories:equipmentGroups.Diagnostics, code:'DIA',
  examples:[['Benchtop centrifuge','Laboratory'],['Ultrasound system','Radiology'],['Hematology analyser','Laboratory'],['Laboratory microscope','Laboratory'],['Digital X-ray unit','Radiology']]
 },
 'Utilities & infrastructure': {
  categories:equipmentGroups.Utilities, code:'UTL',
  examples:[['Standby generator','Facilities & Utilities'],['Water transfer pump','Facilities & Utilities'],['Solar inverter','Facilities & Utilities'],['Backup power supply','Facilities & Utilities']]
 },
 'Cold chain': {
  categories:equipmentGroups['Cold chain'], code:'CLD',
  examples:[['Vaccine refrigerator','Pharmacy'],['Medical freezer','Pharmacy'],['Medicine refrigerator','Pharmacy'],['Vaccine carrier','Immunization']]
 }
};
function facilityInventory(facility, tracked) {
 const siteId=facility.reference.split('-').at(-1);
 return facility.assetBreakdown.flatMap(({category,count})=>{
  const {categories,code,examples}=facilityAssetGroups[category];
  const records=tracked.filter(a=>categories.includes(a.category)).map(a=>({...a,group:category,tracked:true}));
  // The sample rows fill out the inventory counts without duplicating detailed workspace records.
  const samples=Array.from({length:Math.max(0,count-records.length)},(_,index)=>{
   const [name,department]=examples[index%examples.length];
   return {id:`EQ-${siteId}-${code}-${String(index+1).padStart(3,'0')}`,name,department,group:category};
  });
  return [...records,...samples];
 });
}
function facilityAssetRows(inventory) {
 const group=document.querySelector('[name="facility-asset-category"]:checked').value;
 const rows=group==='All'?inventory:inventory.filter(a=>a.group===group);
 if(!rows.length)return empty('No assets in this category','Choose another category to see this facility’s equipment.');
 return table(['Equipment','Category','Department','Record'],pageRows(rows).map(a=>`<tr>
  <td>${a.tracked?`<a href="#${assetPath(a.id)}"><strong>${esc(a.name)}</strong></a>`:`<strong>${esc(a.name)}</strong>`}<span class="meta">${esc(a.id)}</span></td>
  <td>${esc(a.group)}</td><td>${esc(a.department)}</td><td>${a.tracked?link(assetPath(a.id),'View'):'<span class="muted">Sample inventory</span>'}</td>
 </tr>`).join(''),'facility-assets')+tableFooter(rows.length,'assets');
}
function facilityDetail(reference) {
 const facility=facilityByReference(reference);
 if(!facility)return page('Portfolio','Facility unavailable','Choose a facility from the portfolio.',link('portfolio','Back to portfolio'));
 const summary=[['Total assets',facility.total,'Across all equipment categories'],['Verified available',facility.available,`Of ${nf.format(facility.total)} total assets`],['Critical service risks',facility.risks,facility.risks===1?'Service at risk':'Services at risk']];
 return page('Portfolio',facility.name,`${facility.location} · ${facility.zone}`,link('portfolio','Back to portfolio'))
 +`<div class="register-summary">${summary.map(([label,value,note])=>`<section class="card metric"><div class="micro">${label}</div><div class="metric-value"><strong class="number">${nf.format(value)}</strong><span class="small muted">${note}</span></div></section>`).join('')}</div>
 ${panel('Facility information','',`<dl class="facility-facts">${[['Location',facility.location],['Region',facility.zone],['State or territory',facility.region],['Local government area',facility.area],['Registry reference',facility.reference]].map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`,'mb')}
 <section class="full-table" aria-labelledby="facility-assets-title"><div class="asset-section-heading"><h2 id="facility-assets-title">Assets</h2></div>
 ${data.role===O?'<p class="sub">Individual asset records are available in the facility roles.</p>':`<div class="table-toolbar">${tabs('facility-asset-category',['All',...facility.assetBreakdown.map(({category})=>category)],'All','Asset category')}</div><div id="facility-asset-results"></div>`}</section>`;
}
function schedule() {
 const departments=[...new Set(equipment().map(a=>a.department))].sort();
 return page('Maintenance','Maintenance plan','Plan preventive maintenance and review the latest equipment checks.')
 + `<section class="full-table"><div class="table-toolbar">${tabs('service-window',['All dates','Overdue','Next 7 days','Next 30 days'])}<div class="toolbar-controls"><label class="search-field">${icon('search')}<input id="schedule-search" aria-label="Search maintenance plan" placeholder="Search equipment…"></label><select id="schedule-department" aria-label="Department"><option>All departments</option>${opt(departments)}</select><select id="schedule-sort" aria-label="Sort maintenance dates"><option>Earliest first</option><option>Latest first</option></select></div></div><div id="schedule-results"></div></section>`;
}
function scheduleRows() {
 const query=document.getElementById('schedule-search').value;
 const department=document.getElementById('schedule-department').value;
 const direction=document.getElementById('schedule-sort').value==='Latest first'?-1:1;
 const window=document.querySelector('[name="service-window"]:checked').value;
 const dateWestAfrica=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(data.asOf));
 const now=Date.parse(dateWestAfrica);
 const days=window==='Next 7 days'?7:window==='Next 30 days'?30:null;
 const rows=equipment().filter(a=>{
  const difference=(Date.parse(a.next_service)-now)/86400000;
  const dateMatches=window==='Overdue'?difference<0:days===null||(difference>=0&&difference<=days);
  return search(a.name+' '+a.id,query)&&(department==='All departments'||department===a.department)&&dateMatches;
 }).sort((a,b)=>direction*a.next_service.localeCompare(b.next_service)||a.id.localeCompare(b.id));
 return rows.length?table(['Scheduled date','Equipment','Department','Criticality','Current status',''],pageRows(rows).map(a=>`<tr><td><strong>${date(a.next_service)}</strong></td><td><a href="#asset/${a.id}"><strong>${esc(a.name)}</strong></a><span class="meta">${a.id}</span></td><td>${esc(a.department)}</td><td>${pill(a.criticality)}</td><td>${pill(a.status)}</td><td class="table-action">${link('asset/'+a.id,'View')}</td></tr>`).join(''),'schedule',direction===1?'ascending':'descending')+tableFooter(rows.length,'scheduled checks'):empty('No checks match','Choose a broader date range or department.');
}
function settings(){
 return page('Facility workspace','Facility identity and access',data.facility.name)
 + panel('Health Facility Registry','Fictional read-only reference',`<h3>${esc(data.facility.reference)}</h3><p class="sub">${esc(data.facility.location)} · Illustrative facility information</p><hr><h2>Workspace roles</h2>${[[A,'Report faults and assign work orders'],[E,'Report faults and submit repair evidence'],[S,'Review evidence and verify closure'],[O,'View aggregate facility readiness']].map(([name,desc])=>`<div class="line-item">${icon('shield')}<div><strong>${esc(name)}</strong><p class="small muted">${esc(desc)}</p></div></div>`).join('')}`);
}
function missing(){return page('Traily workspace','Record unavailable','Check the record address or your current role.',link(data.role===O?'portfolio':'readiness','Back to workspace'));}
const pages={readiness:dashboard,equipment:register,asset:record,work:queue,order:orderPage,fault,portfolio,facility:facilityDetail,schedule,settings,profile:profilePage};
const nav=[['readiness','Readiness','grid'],['equipment','Assets','box'],['work','Maintenance','tools'],['schedule','Maintenance plan','calendar'],['portfolio','Facility portfolio','reports'],['settings','Settings','settings']];
const breadcrumbLabels={equipment:'Assets',asset:'Assets',fault:'Assets',work:'Maintenance',order:'Maintenance',schedule:'Maintenance plan',portfolio:'Portfolio',facility:'Portfolio',settings:'Settings',profile:'Profile'};
function render(){
 if(!data)return;
 headerPanel='';
 if(demoSignedOut){
  root.innerHTML=`<main class="demo-exit">${panel('You’re logged out of the demo','',btn('Return to demo',true,'type="button" data-demo-resume'))}</main>`;
  root.querySelector('[data-demo-resume]').focus();
  return;
 }
 listingPage=1;
 refreshListing=undefined;
 const route=(location.hash.slice(1)||'readiness').split('/');
 const key=data.role===O&&!['facility','settings','profile'].includes(route[0])?'portfolio':route[0];
 const target=key===route[0]?route[1]:undefined;
 if(key==='portfolio')listingPage=portfolioView.page;
 const activeKey=({asset:'equipment',fault:'equipment',order:'work',facility:'portfolio'})[key]||key;
 const targetLabel=(key==='facility'?facilityByReference(target)?.name:key==='order'?job(target)?.number:key==='asset'?selected(target)?.name:target)||target;
 const screen=(Object.hasOwn(pages,key)?pages[key]:missing)(target,route[2]);
 const home=data.role===O?'portfolio':'readiness';
 const crumb=key==='readiness'?'<strong class="workspace-title">Service readiness</strong>':`<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#${home}">${icon('home')} Home</a>${icon('chevron')}<a href="#${esc(activeKey)}">${esc(breadcrumbLabels[key]||'Workspace')}</a>${target?`${icon('chevron')}<span>${esc(targetLabel)}</span>`:''}</nav>`;
 root.innerHTML=`<div class="layout"><aside class="sidebar"><a class="brand" href="#${home}">${asset('traily.svg','class="brand-mark" width="36" height="36"')}<span>Traily</span></a>${personaSwitcher()}<p class="side-label eyebrow">${data.role===O?'Oversight':'Facility'}</p><nav class="nav" aria-label="Workspace">${nav.filter(([id])=>data.role!==O||id==='portfolio').map(([id,label,i])=>`<a class="${id===activeKey?'active':''}" ${id===activeKey?'aria-current="page"':''} href="#${id}">${icon(i,id===activeKey)}${esc(label)}</a>`).join('')}</nav></aside><div class="workspace"><header class="top">${crumb}${headerTools()}</header><main id="main" tabindex="-1">${screen}</main></div></div>`;
 updateConnection();
 renderHeaderPanel();
 const filters = [
  ['asset-results',assetRows,'#asset-search,#department,#asset-status,[name="equipment-category"]'],
  ['work-results',queueRows,'#work-search,[name="work-status"]'],
  ['site-results',portfolioRows,'#site-search,#site-zone,#site-region,#site-area'],
  ['schedule-results',scheduleRows,'#schedule-search,#schedule-department,#schedule-sort,[name="service-window"]']
 ];
 const facility=key==='facility'&&data.role!==O?facilityByReference(target):null;
 if(facility){
  const inventory=facilityInventory(facility,facility.linked?equipment():[]);
  filters.push(['facility-asset-results',()=>facilityAssetRows(inventory),'[name="facility-asset-category"]']);
 }
 if(globalQuery !== undefined){
  const field=document.getElementById(data.role===O?'site-search':'asset-search');
  if(field){
   field.value=globalQuery;
   if(field.id==='site-search'){updatePortfolioFilters(field);listingPage=1;}
   globalQuery=undefined;
  }
 }
 for(const [container,build,selectors] of filters){
  const output=document.getElementById(container);if(!output)continue;
  refreshListing=()=>output.innerHTML=build();
  if(selectors)document.querySelectorAll(selectors).forEach(control=>control.addEventListener('input',()=>{
   if(container==='site-results')updatePortfolioFilters(control);
   listingPage=1;
   refreshListing();
  }));
  refreshListing();
 }
}
const browserDemo = document.querySelector('script[data-browser-demo]');
let demoApi;
async function api(path,body){
 const request = new Request(new URL('/api/'+path,location.origin),body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(browserDemo && !demoApi){
  demoApi = await import('/demo-storage.js').then(module=>module.openBrowserDemo());
 }
 const response = await (browserDemo ? demoApi(request) : fetch(request));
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
function showAssetDialog(title, body) {
 const dialog=document.querySelector('#asset-dialog');
 dialog.innerHTML=`<div class="asset-section-heading"><h2 id="asset-dialog-title">${esc(title)}</h2><form method="dialog"><button type="submit" autofocus>Close</button></form></div>${body}`;
 dialog.showModal();
 return dialog;
}

function handleAssetControl(button) {
 if(!button.matches('[data-photo-filter],[data-photo-step],[data-photo-index],[data-photo-open],[data-asset-document]'))return false;
 const a=selected(gallery.id), profile=assetProfile(a);
 const control=Object.keys(button.dataset)[0], value=button.dataset[control];
 const filtered=profile.photos.filter(photo=>gallery.filter==='All photos'||photo.category===gallery.filter);
 if(control==='assetDocument'){
  const [title,,rows]=demoDocuments(a,profile)[Number(value)];
  const text=[title,a.name+' · '+a.id,'Illustrative Traily demo document','',...rows.map(([label,entry])=>label+': '+(entry||'—'))].join('\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const name=a.id+'-'+title.toLowerCase().replaceAll(' ','-')+'.txt';
  const dialog=showAssetDialog(title,detailRows(rows)+`<div class="actions mt"><a class="button" href="${url}" download="${esc(name)}">Download text</a></div>`);
  document.addEventListener('hashchange',()=>URL.revokeObjectURL(url),{once:true});
  dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
  return true;
 }
 if(control==='photoOpen'){
  const photo=filtered[gallery.index];
  const dialog=showAssetDialog(photo.label,photoMarkup(photo.src,a.name+' · '+photo.label,'class="gallery-expanded"'));
  dialog.classList.add('photo-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('photo-dialog'),{once:true});
  return true;
 }
 if(control==='photoFilter'){gallery.filter=value;gallery.index=0;}
 if(control==='photoIndex')gallery.index=Number(value);
 if(control==='photoStep')gallery.index=(gallery.index+Number(value)+filtered.length)%filtered.length;
 const galleryContent=document.querySelector('#asset-gallery-content');
 galleryContent.innerHTML=photoGallery(a,profile);
 const attribute='data-'+control.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
 galleryContent.querySelector('['+attribute+'="'+CSS.escape(value)+'"]')?.focus({preventScroll:true});
 return true;
}
root.addEventListener('input',e=>{
 if(e.target.closest('#fault-form'))saveDraft(e.target.closest('#fault-form'),true);
});
root.addEventListener('change',e=>{
 if(e.target.matches('[data-unread-preference]')){
  notificationPrefs.showUnread=e.target.checked;
  saveNotifications();
  renderHeaderPanel('[data-unread-preference]');
 }
});
root.addEventListener('click',e=>{
 if(handleHeaderClick(e))return;
 const b=e.target.closest('button');
 if(!b||handleAssetControl(b))return;
 if(b.dataset.personaRole){
  const switcher=b.closest('details');
  switcher.open=false;
  switcher.querySelector('summary').focus();
  if(b.dataset.personaRole!==data.role)changeRole(b.dataset.personaRole);
  return;
 }
 if(b.hasAttribute('data-page')&&refreshListing){
  const results=b.closest('.table-footer').parentElement;
  listingPage=Number(b.dataset.page);
  if(results.id==='site-results')portfolioView.page=listingPage;
  refreshListing();
  results.querySelector('.table-scroll')?.focus({preventScroll:true});
  return;
 }
 if(b.dataset.role)changeRole(b.dataset.role);
 if(b.hasAttribute('data-save'))saveDraft(b.closest('form'));
 if(b.dataset.sample){
   const form=b.closest('form');
   for(const [name,value] of Object.entries(examples[b.dataset.sample]))form.elements[name].value=value;
   if(b.dataset.sample==='fault')saveDraft(form,true);
 }
 if(b.hasAttribute('data-retry'))start();
 if(b.dataset.sort==='schedule'){
   const field=document.getElementById('schedule-sort');
   field.selectedIndex=field.selectedIndex===0?1:0;
   field.dispatchEvent(new Event('input'));
   document.querySelector('.table-sort')?.focus();
 }
 if(b.hasAttribute('data-refresh'))load().then(()=>toast('Readiness refreshed')).catch(e=>toast(e.message));
});
root.addEventListener('submit',async e=>{
 const form=e.target, kind=form.dataset.kind;
 if(form.id==='global-search'){e.preventDefault();globalQuery=form.elements.query.value;navigate(data.role===O?'portfolio':'equipment');return;}
 if(!kind)return;
 e.preventDefault();
 const id=form.dataset.id, error=form.querySelector('.field-error'), submit=form.querySelector('button:not([type]), button[type=submit]');
 error.hidden=true;submit.disabled=true;
 try{
   let response;
   if(kind==='fault'){
     const draft=saveDraft(form,true);
     if(!browserDemo && !navigator.onLine)throw Error('Saved on this device. Reconnect and submit to receive a work-order number.');
     response=await api('orders',{...draft,asset:id});
     try {localStorage.removeItem('traily-fault-'+id);} catch {}
   } else{
     const values=fieldValues(form);
     if(kind==='verify')values.confirm=form.elements.confirm.checked;
     response=await api('orders/'+id+'/'+kind,values);
   }
   await load();
   navigate(kind==='verify'?'asset/'+response.order.asset_id+'/health':'order/'+response.order.id);
   toast(({fault:response.order.number+' created',assign:'Work assigned to Biomedical Engineering',repair:'Repair evidence submitted for verification',verify:'Closure verified · Equipment returned to service'})[kind]);
 }catch(e){error.textContent=e.message;error.hidden=false;submit.disabled=false;}
});
function start(){load().catch(e=>{root.innerHTML=`<main>${panel('Traily workspace',e.message,btn('Try again',true,'type="button" data-retry'))}</main>`;});}
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);document.querySelector('main')?.focus({preventScroll:true});});
window.addEventListener('online',updateConnection);
window.addEventListener('offline',updateConnection);
start();
