const demoProfiles = {
 'Facility Administrator': {name:'Nneka Eze',email:'nneka.eze@example.test',photo:'profile-nneka.jpg'},
 'Biomedical Engineer': {name:'Chidi Balogun',email:'chidi.balogun@example.test',photo:'profile-chidi.jpg'},
 'Facility Supervisor': {name:'Adaeze Okafor',email:'adaeze.okafor@example.test',photo:'profile-adaeze.jpg'},
 'State Oversight': {name:'Amina Bello',email:'amina.bello@example.test',photo:'profile-amina.jpg'}
};

const demoNotifications = [
 {id:'pump', title:'Syringe pump repair ready for verification', meta:'AST-020 · Intensive Care · Repair evidence submitted', route:'asset/AST-020/orders'},
 {id:'generator', title:'Generator fuel gauge fault reported', meta:'AST-003 · Facilities & Utilities · New work order', route:'asset/AST-003/orders'},
 {id:'ventilator', title:'Transport ventilator needs an assignment', meta:'AST-011 · Emergency · Triage required', route:'asset/AST-011/orders'},
 {id:'defibrillator', title:'Defibrillator returned to service', meta:'AST-014 · Theatres · Closure verified', route:'asset/AST-014/health', read:true, followed:true},
 {id:'maintenance', title:'Preventive checks added to the maintenance plan', meta:'Facility workspace · Maintenance plan', route:'schedule', read:true},
 {id:'cart', title:'Medication cart repair closed', meta:'AST-022 · Pharmacy · Closure verified', route:'asset/AST-022/health', read:true, archived:true},
 {id:'ikeja', title:'Ikeja readiness summary updated', meta:'Lagos · Facility Portfolio · Readiness update', route:'facility/HFR-DEMO-011', oversight:true},
 {id:'central', title:'Central Teaching Hospital submitted an update', meta:'FCT · Facility Portfolio · Readiness update', route:'facility/HFR-DEMO-001', oversight:true, followed:true}
];
const notificationTabs = ['All','Inbox','Following','Archived'];
const notificationStorage = 'traily-demo-notifications-v1';
let notificationPrefs = {items:{}, showUnread:true};
try {
 const saved=JSON.parse(localStorage.getItem(notificationStorage));
 if(saved && typeof saved==='object')notificationPrefs={items:saved.items||{},showUnread:saved.showUnread!==false};
} catch {}
let headerPanel='', notificationTab='All', demoSignedOut=false;

const scopedNotifications = () => demoNotifications.filter(item=>Boolean(item.oversight)===(data.role===O));
const notificationState = item => ({...item,...notificationPrefs.items[item.id]});
const notificationItems = () => scopedNotifications().map(notificationState);
const unreadCount = () => notificationItems().filter(item=>!item.read&&!item.archived).length;
function saveNotifications(){
 try { localStorage.setItem(notificationStorage,JSON.stringify(notificationPrefs)); } catch {}
}
function changeNotification(id, values){
 notificationPrefs.items[id]={...notificationPrefs.items[id],...values};
}
const profileImage = (role=data.role) => asset(demoProfiles[role].photo,'class="profile-avatar" width="32" height="32"');
const personaIdentity = role => `${profileImage(role)}<span class="persona-identity"><strong>${esc(demoProfiles[role].name)}</strong><small>${esc(role)}</small></span>`;
function personaSwitcher(){
 return `<section class="workspace-demo" aria-label="Workspace demo">
  <p class="eyebrow">Workspace demo</p>
  <details class="persona-switcher">
   <summary aria-label="Switch demo persona, ${esc(demoProfiles[data.role].name)}, ${esc(data.role)}">${personaIdentity(data.role)}${icon('down')}</summary>
   <div class="persona-options" role="group" aria-label="Demo personas">${data.roles.map(role=>`<button type="button" data-persona-role="${esc(role)}" ${role===data.role?'aria-current="true"':''}>${personaIdentity(role)}${role===data.role?icon('check'):''}</button>`).join('')}</div>
  </details>
 </section>`;
}
function profilePage(){
 const profile=demoProfiles[data.role];
 return page('Profile','Profile','Demo account')
 + panel('Account information','',`<div class="profile-page-identity">${profileImage()}<div><h3>${esc(profile.name)}</h3><p class="sub">${esc(data.role)}</p></div></div>
 ${detailRows([['Email',profile.email],['Workspace',data.facility.name]])}`);
}
function headerTools(){
 const shortcut=/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform||navigator.platform)?'⌘ K':'Ctrl K';
 return `<div class="top-tools"><form id="global-search" class="search-field global-search">${icon('search')}<input name="query" aria-label="Search workspace" placeholder="Search…" autocomplete="off"><kbd aria-hidden="true">${shortcut}</kbd></form>
 <span id="connection" class="online"></span>
 <button type="button" class="header-control" data-header-panel="messages" aria-label="Messages" aria-controls="header-popover" aria-expanded="false">${icon('message')}</button>
 <button type="button" class="header-control" data-header-panel="notifications" aria-label="Notifications" aria-controls="header-popover" aria-expanded="false">${icon('bell')}<span class="header-unread" aria-hidden="true" ${notificationPrefs.showUnread&&unreadCount()?'':'hidden'}></span></button>
 <button type="button" class="header-control profile-trigger" data-header-panel="profile" aria-label="Profile menu" aria-controls="header-popover" aria-expanded="false">${profileImage()}</button>
 <div id="header-popover" class="header-popover" tabindex="-1" hidden></div></div>`;
}
function headerPopover(){
 if(headerPanel==='profile')return `<div class="profile-menu-identity"><strong>${esc(demoProfiles[data.role].name)}</strong><p>${esc(data.role)}</p></div>
 <div class="profile-menu-links"><a href="#profile" data-header-link>Profile</a><a href="#settings" data-header-link>Settings</a><button type="button" data-demo-logout>Log out</button></div>`;
 if(headerPanel==='messages'){
  const messages=data.role===O?[
   ['Portfolio team','The latest facility readiness updates are available in the portfolio.','portfolio'],
   ['Operations desk','Ikeja’s latest equipment counts are ready to review.','facility/HFR-DEMO-011']
  ]:[
   ['Biomedical Engineering','The syringe pump’s functional check is ready for supervisor review.','asset/AST-020/orders'],
   ['Facilities & Utilities','Fuel levels are being recorded manually while the generator issue is open.','asset/AST-003/orders']
  ];
  return `${popoverHeading('Messages')}<div class="notification-list">${messages.map(([from,text,route])=>`<article class="notification-item"><span class="notification-icon">${icon('message')}</span><div><h3>${esc(from)}</h3><p>${esc(text)}</p><a class="button" href="#${route}" data-header-link>View details</a></div></article>`).join('')}</div>`;
 }
 if(headerPanel==='preferences')return `${popoverHeading('Notification settings')}<div class="notification-preferences">
  <label class="check"><input type="checkbox" data-unread-preference ${notificationPrefs.showUnread?'checked':''}> Show the unread indicator in the header</label>
  <button type="button" data-header-back>Back to notifications</button></div>`;
 const items=notificationItems();
 const count=unreadCount();
 const shown=items.filter(item=>{
  if(notificationTab==='Archived')return item.archived;
  if(item.archived)return false;
  return notificationTab==='Inbox'?!item.read:notificationTab==='Following'?item.followed:true;
 });
 const controls=notificationTabs.map(tab=>`<button type="button" data-notification-tab="${tab}" aria-pressed="${notificationTab===tab}">${tab}${tab==='Inbox'&&count?` <span class="inbox-count">${count}</span>`:''}</button>`).join('');
 const rows=shown.map(item=>`<article class="notification-item"><span class="notification-icon">${icon('file')}${item.read?'':'<span aria-label="Unread" role="img"></span>'}</span>
 <div><h3>${esc(item.title)}</h3><p>${esc(item.meta)}</p><div class="notification-actions">
 <a class="button" href="#${item.route}" data-header-link data-read-notification="${item.id}">View details</a>
 ${item.archived?`<button type="button" data-notification-restore="${item.id}">Restore</button>`:`<button type="button" data-notification-follow="${item.id}">${item.followed?'Unfollow':'Follow'}</button><button type="button" data-notification-archive="${item.id}">Archive</button>`}
 </div></div></article>`).join('');
 return `${popoverHeading('Notifications',`<button type="button" class="header-text-button" data-mark-all ${count?'':'disabled'}>Mark all as read</button>`)}
 <div class="notification-filters"><div role="group" aria-label="Notification filters">${controls}</div><span>Newest</span></div>
 <div class="notification-list">${rows||empty('No '+notificationTab.toLowerCase()+' notifications',notificationTab==='Following'?'Follow an update to find it here.':'You’re all caught up.')}</div>
 <footer class="notification-footer"><span>Updates within your assigned scope</span><button type="button" class="header-text-button" data-manage-notifications>Manage notifications</button></footer>`;
}
function popoverHeading(title, controls=''){
 return `<div class="header-popover-heading"><h2 id="header-panel-title" tabindex="-1">${title}</h2><div>${controls}<button type="button" class="header-control" data-close-header aria-label="Close ${title.toLowerCase()}">${icon('close')}</button></div></div>`;
}
function renderHeaderPanel(focus){
 const popover=document.querySelector('#header-popover');
 if(!popover)return;
 const owner=headerPanel==='preferences'?'notifications':headerPanel;
 document.querySelectorAll('[data-header-panel]').forEach(button=>button.setAttribute('aria-expanded',String(button.dataset.headerPanel===owner)));
 const badge=document.querySelector('.header-unread');
 const count=unreadCount();
 badge.hidden=!(notificationPrefs.showUnread&&count);
 badge.parentElement.setAttribute('aria-label',count?`Notifications, ${count} unread`:'Notifications');
 popover.hidden=!headerPanel;
 if(!headerPanel)return;
 popover.dataset.panel=headerPanel;
 popover.setAttribute('role','region');
 popover.setAttribute('aria-label',headerPanel==='preferences'?'Notification settings':headerPanel==='profile'?'Profile menu':headerPanel==='messages'?'Messages':'Notifications');
 popover.innerHTML=headerPopover();
 if(focus)(popover.querySelector(focus)||popover).focus({preventScroll:true});
}
function closeHeaderPanel(restoreFocus=false){
 const owner=headerPanel==='preferences'?'notifications':headerPanel;
 if(!owner)return;
 headerPanel='';
 renderHeaderPanel();
 if(restoreFocus)document.querySelector(`[data-header-panel="${owner}"]`)?.focus();
}
function handleHeaderClick(event){
 const control=event.target.closest('button,a');
 if(!control)return false;
 const attrs=control.dataset;
 if(attrs.headerPanel){
  const opened=headerPanel==='preferences'?'notifications':headerPanel;
  if(opened===attrs.headerPanel)closeHeaderPanel(true);
  else {
   headerPanel=attrs.headerPanel;
   renderHeaderPanel(headerPanel==='profile'?'a':'#header-panel-title');
  }
  return true;
 }
 if(Object.hasOwn(attrs,'closeHeader')){closeHeaderPanel(true);return true;}
 if(Object.hasOwn(attrs,'headerLink')){
  if(attrs.readNotification){changeNotification(attrs.readNotification,{read:true});saveNotifications();}
  closeHeaderPanel();
  return true;
 }
 if(Object.hasOwn(attrs,'demoLogout')){
  closeHeaderPanel();
  demoSignedOut=true;
  render();
  return true;
 }
 if(Object.hasOwn(attrs,'demoResume')){
  demoSignedOut=false;
  render();
  document.querySelector('#main')?.focus();
  return true;
 }
 if(attrs.notificationTab){
  notificationTab=attrs.notificationTab;
  renderHeaderPanel(`[data-notification-tab="${notificationTab}"]`);
  return true;
 }
 if(Object.hasOwn(attrs,'manageNotifications')||Object.hasOwn(attrs,'headerBack')){
  headerPanel=Object.hasOwn(attrs,'manageNotifications')?'preferences':'notifications';
  renderHeaderPanel('[data-close-header]');
  return true;
 }
 if(Object.hasOwn(attrs,'markAll')){
  notificationItems().filter(item=>!item.archived).forEach(item=>changeNotification(item.id,{read:true}));
 } else if(attrs.notificationFollow){
  const id=attrs.notificationFollow;
  const item=notificationItems().find(entry=>entry.id===id);
  changeNotification(id,{followed:!item.followed});
 } else if(attrs.notificationArchive)changeNotification(attrs.notificationArchive,{archived:true});
 else if(attrs.notificationRestore)changeNotification(attrs.notificationRestore,{archived:false});
 else return false;
 saveNotifications();
 renderHeaderPanel(attrs.notificationFollow?`[data-notification-follow="${attrs.notificationFollow}"]`:`[data-notification-tab="${notificationTab}"]`);
 return true;
}
document.addEventListener('click',event=>{
 if(headerPanel&&!event.composedPath().includes(document.querySelector('.top-tools')))closeHeaderPanel();
 const switcher=document.querySelector('.persona-switcher[open]');
 if(switcher&&!event.composedPath().includes(switcher))switcher.open=false;
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  if(headerPanel){event.preventDefault();closeHeaderPanel(true);}
  const switcher=document.querySelector('.persona-switcher[open]');
  if(switcher){event.preventDefault();switcher.open=false;switcher.querySelector('summary').focus();}
 }
 if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
  const field=document.querySelector('#global-search input');
  if(field){event.preventDefault();closeHeaderPanel();field.focus();}
 }
});
