import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openLocalDatabase} from '../scripts/local.mjs';
import worker from '../dist/server/index.js';

test('persistent maintenance record and authorization', async () => {
 const db=openLocalDatabase(':memory:');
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
  const fault={asset:'AST-001',problem:'Power failure',impact:'Emergency bay capacity reduced',severity:'High',requestKey:'test-order-1'};
  const [status,result]=await call('orders',fault);
  assert.equal(status,201);
  assert.equal(result.order.number,'WO-DEMO-0184');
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
  assert.equal(final.work[0].verified_by,'Facility Supervisor');
  await call('role',{role:'State Oversight'},'test-oversight');
  const [,overview]=await call('workspace',undefined,'test-oversight');
  assert.equal(overview.portfolio[0].available,211);
  assert.equal(overview.equipment,undefined);
  assert.equal(overview.work,undefined);
  assert.equal((await call('orders',fault,'test-oversight'))[0],403);
 }finally{db.close();}
});
