import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import initSqlJs from 'sql.js';
import { api } from '../server/model.js';
import { createDemoApi } from '../web/demo-storage.js';

test('the static demo seeds and saves work locally without configuration', async () => {
  const { Database } = await initSqlJs();
  const schema = await readFile(new URL('../drizzle/0000_facility.sql', import.meta.url), 'utf8');
  const makeStorage = () => {
    const entries = new Map();
    return { getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value) };
  };
  const storage = makeStorage();
  const open = (store = storage) => createDemoApi({ Database, schema, api, storage: store });
  const call = (handler, path, body) => handler(new Request('https://traily.example/api/' + path, body === undefined ? {} : {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' }
  }));

  const demo = open();
  const seeded = await (await call(demo, 'workspace')).json();
  assert.equal(seeded.work.length, 28);
  assert.equal(new Set(seeded.work.map(order => order.asset_id)).size, 21);
  assert.equal(seeded.equipment.length, 24);
  assert.equal(seeded.portfolio.length, 15);
  const created = await call(demo, 'orders', {
    asset: 'AST-001', problem: 'Equipment does not start', impact: 'Unable to run checks',
    severity: 'High', requestKey: 'browser-test-order'
  });
  assert.equal(created.status, 201);
  const { id } = (await created.json()).order;
  const assigned = await (await call(demo, 'orders/' + id + '/assign', {})).json();
  assert.equal(assigned.order.status, 'In progress');
  // Simulate a browser that previously saved the original seed and a work-order edit.
  const key = 'traily-demo-sqlite-v1';
  const prior = new Database(Uint8Array.from(atob(storage.getItem(key)), char => char.charCodeAt(0)));
  prior.run('DELETE FROM orders WHERE id <= -113');
  storage.setItem(key, btoa(Array.from(prior.export(), byte => String.fromCharCode(byte)).join('')));
  prior.close();
  const before = storage.getItem(key);
  const reloaded = await (await call(open(), 'workspace')).json();
  assert.notEqual(storage.getItem(key), before);
  assert.equal(reloaded.work.length, 29);
  assert.equal(reloaded.work.find(item => item.id === id).status, 'In progress');
  const separateBrowser = await (await call(open(makeStorage()), 'workspace')).json();
  assert.equal(separateBrowser.work.length, 28);
});
