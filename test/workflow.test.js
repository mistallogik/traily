import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openLocalDatabase} from '../scripts/local.mjs';
import worker from '../dist/server/index.js';

test('persistent maintenance record and authorization', async () => {
 const db=openLocalDatabase(':memory:');
 // Simulate an upgrade where workspace assets and a work order already exist.
 await db.prepare("INSERT INTO assets VALUES (?,?,?,?,?,?,?,?,?,?)").bind(
  'AST-003','Generator','Facilities & Utilities','Power','High','Needs attention','2026-11-03','2026-11-28','2022-06-30',64500
 ).run();
 await db.prepare(`INSERT INTO orders (id,request_key,asset_id,problem,impact,severity,status,reporter,created_at)
  VALUES (40,'existing-live-order','AST-003','Existing order','Routine follow-up','Medium','New','Facility Administrator','2026-11-18T08:00:00Z')`).bind().run();
 const root='https://traily.test';
 const call=async(p,body,user='test-admin')=>{
  const headers={'oai-authenticated-user-id':user};
  if(body!==undefined)Object.assign(headers,{'Origin':root,'Content-Type':'application/json'});
  const r=await worker.fetch(new Request(root+'/api/'+p,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),{DB:db});
  return [r.status,await r.json()];
 };
 try {
  const [,start]=await call('workspace');
  assert.equal(start.totals.Operational,210);
  assert.equal(start.totals['Not verified'],2);
  assert.equal(start.equipment.length,24);
  assert.equal(start.portfolio.length,15);
  assert.equal(new Set(start.portfolio.map(f=>f.region)).size,6);
  for(const site of start.portfolio){
   assert.ok(site.location && site.zone && site.area);
   assert.equal(site.assetBreakdown.reduce((sum,{count})=>sum+count,0),site.total);
   assert.ok(site.available<=site.total);
  }
  assert.equal(start.work.filter(o=>o.id<0).length,27);
  assert.deepEqual(new Set(start.work.map(o=>o.status)),new Set(['New','In progress','Pending verification','Verified']));
  assert.deepEqual(start.work.filter(o=>o.asset_id==='AST-003').map(o=>o.problem),['Existing order']);
  assert.deepEqual(start.work.filter(o=>o.asset_id==='AST-020').map(o=>o.status),['Pending verification','Verified']);
  const sample=start.work.find(o=>o.id<0&&o.status==='New');
  assert.equal((await call('orders/'+sample.id+'/assign',{}))[1].order.status,'In progress');
  const [,reload]=await call('workspace');
  assert.equal(reload.work.length,start.work.length);
  assert.equal(reload.work.find(o=>o.id===sample.id).status,'In progress');
  const fault={asset:'AST-001',problem:'Power failure',impact:'Emergency bay capacity reduced',severity:'High',requestKey:'test-order-1'};
  const [status,result]=await call('orders',fault);
  assert.equal(status,201);
  assert.equal(result.order.number,'WO-DEMO-0224');
  const id=result.order.id;
  assert.equal((await call('orders',fault))[1].order.id,id);
  assert.equal((await call('orders',{...fault,requestKey:'second-order'}))[0],409);
  assert.equal((await call('orders/'+id+'/verify',{confirm:true,note:'Reviewed'}))[0],403);
  assert.equal((await call('orders/'+id+'/assign',{}))[1].order.status,'In progress');
  await call('role',{role:'Biomedical Engineer'},'test-engineer');
  assert.equal((await call('orders/'+id+'/repair',{cost:14500,repair:'Replaced power module',part:'Module',check:'Passed'},'test-engineer'))[1].order.status,'Pending verification');
  assert.equal((await call('workspace'))[1].totals.Operational,210);
  await call('role',{role:'Facility Supervisor'},'test-supervisor');
  assert.equal((await call('orders/'+id+'/verify',{confirm:true,note:'Functional check verified'},'test-supervisor'))[1].order.status,'Verified');
  assert.equal((await call('orders/'+id+'/verify',{confirm:true,note:'Duplicate'},'test-supervisor'))[0],409);
  const [,final]=await call('workspace');
  assert.equal(final.totals.Operational,211);
  assert.equal(final.totals['Out of service'],9);
  assert.equal(final.risks,0);
  assert.equal(final.equipment[0].cost,38500);
  assert.equal(final.work.find(o=>o.id===id).verified_by,'Facility Supervisor');
  await call('role',{role:'State Oversight'},'test-oversight');
  const [,overview]=await call('workspace',undefined,'test-oversight');
  assert.equal(overview.portfolio[0].available,211);
  assert.deepEqual(overview.portfolio[0].assetBreakdown,start.portfolio[0].assetBreakdown);
  assert.equal(overview.equipment,undefined);
  assert.equal(overview.work,undefined);
  assert.equal((await call('orders',fault,'test-oversight'))[0],403);
 }finally{db.close();}
});
