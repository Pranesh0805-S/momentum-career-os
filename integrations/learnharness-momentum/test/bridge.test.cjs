'use strict';
// Run with: node --test integrations/learnharness-momentum/test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const backend = require('../dist/backend.cjs');

const ORIGIN = 'https://momentum-career-os.vercel.app';

function mockCtx(dir) {
  const handlers = {};
  return {
    handlers,
    dataDirectory: dir,
    handle: (name, fn) => { handlers[name] = fn; },
    learning: {
      listSessions: () => [{ id: 's1', title: 'Big-O', kind: 'teaching', createdAt: '2026-12-11', updatedAt: '2026-12-11', messageCount: 4, phase: 'teach' }],
      graph: () => ({
        propositions: [{ id: 'p1', name: 'Single pass', statement: 'One loop is O(n).', createdAt: '2026-12-11' }],
        chains: [{ id: 'c1', premises: ['p1'], conclusion: 'p1', createdAt: '2026-12-11' }],
        nodeSessions: { p1: ['s1'] }
      })
    }
  };
}

function request(port, { method = 'GET', pathname, headers = {}, body, host } = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : JSON.stringify(body);
    const req = http.request({
      host: '127.0.0.1', port, path: pathname, method,
      headers: { ...(host ? { Host: host } : {}), ...headers, ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}) }
    }, (res) => {
      let raw = '';
      res.on('data', (c) => { raw += c; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, json: raw ? JSON.parse(raw) : null }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'momentum-bridge-'));
  const ctx = mockCtx(dir);
  const bridge = backend._internals.createBridge(ctx, { portStart: 48100, portEnd: 48120 });
  const port = await bridge.start();
  assert.ok(port, 'server should start');
  t.after(async () => { await bridge.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
  return { ctx, bridge, port, dir };
}

async function pair(port, bridge) {
  const res = await request(port, { method: 'POST', pathname: '/v1/pair', headers: { Origin: ORIGIN }, body: { code: bridge.info().code } });
  assert.equal(res.status, 200);
  return res.json.token;
}

test('rejects foreign and missing origins', async (t) => {
  const { port } = await setup(t);
  assert.equal((await request(port, { pathname: '/v1/status', headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await request(port, { pathname: '/v1/status' })).status, 403);
});

test('rejects unexpected Host header (DNS rebinding)', async (t) => {
  const { port } = await setup(t);
  const res = await request(port, { pathname: '/v1/status', headers: { Origin: ORIGIN }, host: 'attacker.example' });
  assert.equal(res.status, 421);
});

test('preflight allows the Momentum origin and private network access', async (t) => {
  const { port } = await setup(t);
  const res = await request(port, { method: 'OPTIONS', pathname: '/v1/progress', headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'GET' } });
  assert.equal(res.status, 204);
  assert.equal(res.headers['access-control-allow-origin'], ORIGIN);
  assert.equal(res.headers['access-control-allow-private-network'], 'true');
});

test('status works unpaired; data endpoints need a token', async (t) => {
  const { port } = await setup(t);
  const status = await request(port, { pathname: '/v1/status', headers: { Origin: ORIGIN } });
  assert.equal(status.status, 200);
  assert.equal(status.json.paired, false);
  assert.equal((await request(port, { pathname: '/v1/progress', headers: { Origin: ORIGIN } })).status, 401);
  assert.equal((await request(port, { pathname: '/v1/progress', headers: { Origin: ORIGIN, Authorization: 'Bearer AAAAAAAAAAAAAAAAAAAAAAAAAAAA' } })).status, 401);
});

test('pairing with the right code returns a token that unlocks progress and plan', async (t) => {
  const { port, bridge } = await setup(t);
  const token = await pair(port, bridge);
  const auth = { Origin: ORIGIN, Authorization: 'Bearer ' + token };

  assert.equal((await request(port, { pathname: '/v1/status', headers: auth })).json.paired, true);

  const progress = await request(port, { pathname: '/v1/progress', headers: auth });
  assert.equal(progress.status, 200);
  assert.equal(progress.json.schema, 'momentum-learnharness-progress');
  assert.equal(progress.json.sessions.length, 1);
  assert.equal(progress.json.concepts[0].name, 'Single pass');

  assert.deepEqual((await request(port, { pathname: '/v1/plan', headers: auth })).json, { plan: null });
  const plan = { schema: 'momentum-learning-plan', version: 1, programme: { name: 'x' }, focus: [{ title: 'a' }], learning: [], topics: [] };
  const saved = await request(port, { method: 'PUT', pathname: '/v1/plan', headers: auth, body: plan });
  assert.equal(saved.status, 200);
  assert.equal(saved.json.focusItems, 1);
  assert.equal((await request(port, { pathname: '/v1/plan', headers: auth })).json.plan.focus[0].title, 'a');

  const withSegments = { ...plan, segments: [
    { id: 's1', date: '2026-12-21', week: 1, title: 'Python for ML', minutes: 80, done: false, prompt: 'Teach me Python', questions: ['q1'], resources: [{ title: 'Doc', url: 'https://example.com/a', kind: 'doc' }, { title: 'Bad', url: 'javascript:alert(1)', kind: 'doc' }], extra: 'dropped' },
    { title: 'no id is dropped' }
  ] };
  const savedSeg = await request(port, { method: 'PUT', pathname: '/v1/plan', headers: auth, body: withSegments });
  assert.equal(savedSeg.status, 200);
  assert.equal(savedSeg.json.segments, 1);
  const storedSeg = (await request(port, { pathname: '/v1/plan', headers: auth })).json.plan.segments[0];
  assert.equal(storedSeg.resources.length, 1, 'non-https links are dropped');
  assert.equal(storedSeg.extra, undefined, 'unknown segment fields are dropped');
  assert.equal(storedSeg.prompt, 'Teach me Python');

  const bad = await request(port, { method: 'PUT', pathname: '/v1/plan', headers: auth, body: { schema: 'nope' } });
  assert.equal(bad.status, 400);
});

test('pairing code rotates after use and wrong codes are rate limited', async (t) => {
  const { port, bridge } = await setup(t);
  const first = bridge.info().code;
  await pair(port, bridge);
  assert.notEqual(bridge.info().code, first, 'code rotates after a successful pairing');

  let last;
  for (let i = 0; i < 5; i += 1) {
    last = await request(port, { method: 'POST', pathname: '/v1/pair', headers: { Origin: ORIGIN }, body: { code: '000000' === bridge.info().code ? '111111' : '000000' } });
  }
  assert.equal(last.status, 429);
});

test('tokens are stored hashed and can be revoked', async (t) => {
  const { port, bridge, dir } = await setup(t);
  const token = await pair(port, bridge);
  const stored = fs.readFileSync(path.join(dir, 'bridge-tokens.json'), 'utf8');
  assert.ok(!stored.includes(token), 'raw token must not be written to disk');

  const auth = { Origin: ORIGIN, Authorization: 'Bearer ' + token };
  assert.equal((await request(port, { method: 'DELETE', pathname: '/v1/pair', headers: auth })).status, 200);
  assert.equal((await request(port, { pathname: '/v1/progress', headers: auth })).status, 401);
});

test('revokeAll invalidates every paired browser', async (t) => {
  const { port, bridge } = await setup(t);
  const token = await pair(port, bridge);
  await bridge.revokeAll();
  assert.equal((await request(port, { pathname: '/v1/progress', headers: { Origin: ORIGIN, Authorization: 'Bearer ' + token } })).status, 401);
});

test('extra origins from bridge-config.json are honoured', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'momentum-bridge-'));
  fs.writeFileSync(path.join(dir, 'bridge-config.json'), JSON.stringify({ allowedOrigins: ['http://127.0.0.1:8123'] }));
  const bridge = backend._internals.createBridge(mockCtx(dir), { portStart: 48130, portEnd: 48140 });
  const port = await bridge.start();
  t.after(async () => { await bridge.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
  assert.equal((await request(port, { pathname: '/v1/status', headers: { Origin: 'http://127.0.0.1:8123' } })).status, 200);
});

test('activate() registers the in-app handlers and starts the bridge', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'momentum-bridge-'));
  const ctx = mockCtx(dir);
  await backend.activate(ctx);
  try {
    for (const name of ['export-learning-progress', 'get-momentum-plan', 'save-momentum-plan', 'get-bridge-info', 'new-pairing-code', 'revoke-all-browsers']) {
      assert.equal(typeof ctx.handlers[name], 'function', name);
    }
    const info = await ctx.handlers['get-bridge-info']();
    assert.equal(info.running, true);
    assert.match(info.code, /^\d{6}$/);
    assert.equal((await ctx.handlers['export-learning-progress']()).concepts.length, 1);
  } finally {
    await backend.deactivate();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
