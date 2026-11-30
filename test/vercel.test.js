import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { createVercelHandler } from '../api/traily.js';

test('Vercel gateway protects the workspace and saves work orders across instances', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'traily-vercel-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const env = {
    TRAILY_DEMO_PASSWORD: 'local-test-password-only',
    TURSO_DATABASE_URL: pathToFileURL(join(directory, 'traily.db')).href,
    TURSO_AUTH_TOKEN: 'unused-local-test-token'
  };
  const gateway = createVercelHandler(env);
  const origin = 'https://traily.example.test';
  const credential = 'Basic ' + Buffer.from('traily:' + env.TRAILY_DEMO_PASSWORD).toString('base64');
  function ask(path, { handler = gateway, body, auth = credential, source = origin } = {}) {
    const headers = { 'oai-authenticated-user-id': 'ignored-client-header' };
    if (auth) headers.Authorization = auth;
    if (body) {
      headers.Origin = source;
      headers['Content-Type'] = 'application/json';
    }
    return handler(new Request(origin + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body)
    }));
  }

  assert.equal((await ask('/api/traily', { handler: createVercelHandler({}) })).status, 503);
  const signIn = await ask('/api/traily', { auth: null });
  assert.equal(signIn.status, 401);
  assert.match(signIn.headers.get('WWW-Authenticate'), /^Basic /);
  assert.equal((await ask('/api/workspace', { auth: 'Basic d3Jvbmc=' })).status, 401);
  assert.match(await (await ask('/api/traily')).text(), /Traily \| Healthcare Operations/);

  const workspace = await (await ask('/api/traily?path=workspace')).json();
  assert.equal(workspace.equipment.length, 24);
  assert.equal(workspace.work.length, 12);
  assert.equal(workspace.portfolio.length, 15);

  const order = {
    asset: 'AST-001', problem: 'Equipment does not start', impact: 'Unable to run checks',
    severity: 'High', requestKey: 'vercel-test-order'
  };
  assert.equal((await ask('/api/orders', { body: order, source: 'https://wrong.example.test' })).status, 403);
  const created = await ask('/api/traily?path=orders', { body: order });
  assert.equal(created.status, 201);
  const { id } = (await created.json()).order;
  const assigned = await ask('/api/orders/' + id + '/assign', { body: {} });
  assert.equal((await assigned.json()).order.status, 'In progress');

  const restarted = createVercelHandler(env);
  const persisted = await (await ask('/api/workspace', { handler: restarted })).json();
  assert.equal(persisted.work.length, 13);
  assert.equal(persisted.work.find(item => item.id === id).status, 'In progress');
});
