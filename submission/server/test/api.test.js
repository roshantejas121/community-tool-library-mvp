import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import fs from 'node:fs/promises';
import { app, dataFile } from '../index.js';

let server;
let baseUrl;

before(async () => {
  await fs.rm(dataFile, { force: true });
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(() => server.close());

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  return { response, body: await response.json() };
}

test('creates and lists a tool', async () => {
  const created = await request('/api/tools', { method: 'POST', body: { name: 'Cordless Drill', description: '18V drill', owner: 'Asha' } });
  assert.equal(created.response.status, 201);
  assert.equal(created.body.tool.status, 'available');
  const listed = await request('/api/tools');
  assert.equal(listed.response.status, 200);
  assert.equal(listed.body.tools.length, 1);
  assert.equal(listed.body.tools[0].name, 'Cordless Drill');
});

test('borrows and returns a tool with persisted state', async () => {
  const listed = await request('/api/tools');
  const id = listed.body.tools[0].id;
  const borrowed = await request(`/api/tools/${id}/borrow`, { method: 'PATCH', body: { borrower: 'Ravi' } });
  assert.equal(borrowed.response.status, 200);
  assert.equal(borrowed.body.tool.status, 'borrowed');
  assert.equal(borrowed.body.tool.borrowedBy, 'Ravi');
  const duplicateBorrow = await request(`/api/tools/${id}/borrow`, { method: 'PATCH', body: { borrower: 'Mina' } });
  assert.equal(duplicateBorrow.response.status, 409);
  const returned = await request(`/api/tools/${id}/return`, { method: 'PATCH' });
  assert.equal(returned.response.status, 200);
  assert.equal(returned.body.tool.status, 'available');
  assert.equal(returned.body.tool.borrowedBy, null);
});

test('rejects invalid input', async () => {
  const invalid = await request('/api/tools', { method: 'POST', body: { name: '', owner: '' } });
  assert.equal(invalid.response.status, 400);
  assert.ok(invalid.body.errors.name);
  assert.ok(invalid.body.errors.owner);
});
