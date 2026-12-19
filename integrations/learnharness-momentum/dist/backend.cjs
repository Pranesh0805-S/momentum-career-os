'use strict';

/*
 * Momentum Learning Bridge — backend (runs inside LearnHarness as trusted local code).
 *
 * v1.1 adds LIVE LOCAL SYNC: a tiny HTTP server bound to 127.0.0.1 only, so the Momentum web app
 * (running in your browser on the same computer) can pull learning progress and push the learning
 * plan without exporting/importing files. The manual JSON files still work exactly as before.
 *
 * Security model:
 *  - Listens on 127.0.0.1 only (never reachable from the network).
 *  - Every request must come from an allowed browser Origin (default: the Momentum site). Requests
 *    with a missing/foreign Origin are rejected, and the Host header must be 127.0.0.1/localhost
 *    (blocks DNS-rebinding).
 *  - A browser must be PAIRED first by typing the 6-digit code shown in the plugin. Wrong codes are
 *    rate limited and the code rotates after every successful pairing and after 5 minutes.
 *  - Pairing returns a random bearer token; only its SHA-256 hash is stored on disk.
 *  - Only learning summaries are exposed (same data as the manual export). No transcripts,
 *    attachments, provider settings or API keys.
 */

const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');

const VERSION = '1.1.0';
const PORT_START = 47821;
const PORT_END = 47830;
const DEFAULT_ORIGINS = ['https://momentum-career-os.vercel.app'];
const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_BAD_CODES = 5;
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_TOKENS = 10;

function text(value, max = 4000) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

/* ---------- Data helpers shared by the in-app view and the HTTP API ---------- */

function buildProgress(ctx) {
  const summaries = ctx.learning.listSessions();
  const sessions = summaries.map((item) => ({
    id: text(item.id, 256),
    title: text(item.title, 300) || 'Untitled session',
    kind: item.kind === 'practice' ? 'practice' : 'teaching',
    createdAt: text(item.createdAt, 80),
    updatedAt: text(item.updatedAt, 80),
    messageCount: Number.isFinite(item.messageCount) ? item.messageCount : 0,
    phase: text(item.phase, 40),
    pendingQuestion: Boolean(item.pendingQuestion),
    pendingProblem: Boolean(item.pendingProblem)
  })).filter((item) => item.id);

  const graph = ctx.learning.graph();
  const concepts = (Array.isArray(graph.propositions) ? graph.propositions : []).map((node) => ({
    id: text(node.id, 256),
    name: text(node.name, 300),
    statement: text(node.statement, 4000),
    createdAt: text(node.createdAt, 80),
    sessionIds: Array.isArray(graph.nodeSessions?.[node.id]) ? graph.nodeSessions[node.id].map((id) => text(id, 256)) : []
  })).filter((node) => node.id);

  const chains = (Array.isArray(graph.chains) ? graph.chains : []).map((chain) => ({
    id: text(chain.id, 256),
    premises: Array.isArray(chain.premises) ? chain.premises.map((id) => text(id, 256)) : [],
    conclusion: text(chain.conclusion, 256),
    createdAt: text(chain.createdAt, 80)
  })).filter((chain) => chain.id);

  return {
    schema: 'momentum-learnharness-progress',
    version: 1,
    source: 'LearnHarness',
    exportedAt: new Date().toISOString(),
    sessions,
    concepts,
    chains,
    graphCounts: { propositions: concepts.length, reasoningChains: chains.length }
  };
}

function planFile(ctx) {
  return path.join(ctx.dataDirectory, 'momentum-learning-plan.json');
}

async function readPlan(ctx) {
  try {
    const plan = JSON.parse(await fs.readFile(planFile(ctx), 'utf8'));
    if (plan?.schema !== 'momentum-learning-plan' || plan?.version !== 1) {
      throw new Error('Saved Momentum plan has an unsupported format.');
    }
    return plan;
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
}

function httpsUrl(value) {
  const raw = text(value, 500);
  return /^https:\/\/[^\s]+$/.test(raw) ? raw : '';
}

// Learning segments (one per Learn block): whitelisted and size-limited, never trusted as-is.
function cleanSegments(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).map((item) => {
    const seg = item && typeof item === 'object' ? item : {};
    return {
      id: text(seg.id, 120),
      date: text(seg.date, 20),
      week: Number.isFinite(seg.week) ? seg.week : 0,
      title: text(seg.title, 200),
      minutes: Number.isFinite(seg.minutes) ? seg.minutes : 0,
      done: seg.done === true,
      resources: (Array.isArray(seg.resources) ? seg.resources : []).slice(0, 8).map((r) => ({
        title: text(r && r.title, 200),
        url: httpsUrl(r && r.url),
        kind: text(r && r.kind, 20)
      })).filter((r) => r.title && r.url),
      prompt: text(seg.prompt, 6000),
      questions: (Array.isArray(seg.questions) ? seg.questions : []).slice(0, 10).map((q) => text(q, 300)).filter(Boolean)
    };
  }).filter((seg) => seg.id && seg.title);
}

async function writePlan(ctx, input) {
  if (!input || input.schema !== 'momentum-learning-plan' || input.version !== 1) {
    throw new Error('Expected a Momentum learning plan export (schema v1).');
  }
  if (!Array.isArray(input.focus) || !Array.isArray(input.learning) || !Array.isArray(input.topics)) {
    throw new Error('The Momentum plan is missing required learning sections.');
  }
  const plan = {
    schema: 'momentum-learning-plan',
    version: 1,
    exportedAt: text(input.exportedAt, 80) || new Date().toISOString(),
    programme: input.programme && typeof input.programme === 'object' ? input.programme : {},
    focus: input.focus.slice(0, 100),
    learning: input.learning.slice(0, 100),
    topics: input.topics.slice(0, 200),
    segments: cleanSegments(input.segments),
    importedAt: new Date().toISOString()
  };
  await atomicWrite(planFile(ctx), plan);
  return {
    saved: true,
    focusItems: plan.focus.length,
    learningItems: plan.learning.length,
    topics: plan.topics.length,
    segments: plan.segments.length,
    importedAt: plan.importedAt
  };
}

async function atomicWrite(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = file + '.tmp';
  await fs.writeFile(temp, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
  await fs.rename(temp, file);
}

/* ---------- Live local bridge ---------- */

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest();
}

function createBridge(ctx, options = {}) {
  const portStart = options.portStart ?? PORT_START;
  const portEnd = options.portEnd ?? PORT_END;
  const tokenFile = path.join(ctx.dataDirectory, 'bridge-tokens.json');
  const configFile = path.join(ctx.dataDirectory, 'bridge-config.json');

  let server = null;
  let port = null;
  let tokens = [];
  let extraOrigins = [];
  let code = null;
  let codeExpires = 0;
  let badCodes = 0;
  let lastError = '';

  function newCode() {
    code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    codeExpires = Date.now() + CODE_TTL_MS;
    badCodes = 0;
    return code;
  }

  function currentCode() {
    if (!code || Date.now() > codeExpires) newCode();
    return code;
  }

  async function loadState() {
    try {
      const raw = JSON.parse(await fs.readFile(tokenFile, 'utf8'));
      tokens = Array.isArray(raw.tokens) ? raw.tokens.filter((t) => typeof t?.hash === 'string') : [];
    } catch { tokens = []; }
    try {
      const raw = JSON.parse(await fs.readFile(configFile, 'utf8'));
      extraOrigins = (Array.isArray(raw.allowedOrigins) ? raw.allowedOrigins : [])
        .filter((o) => typeof o === 'string' && /^https?:\/\/[^/\s]+$/.test(o));
    } catch { extraOrigins = []; }
  }

  const saveTokens = () => atomicWrite(tokenFile, { tokens });

  function originAllowed(origin) {
    return typeof origin === 'string' && (DEFAULT_ORIGINS.includes(origin) || extraOrigins.includes(origin));
  }

  function hostAllowed(host) {
    return host === `127.0.0.1:${port}` || host === `localhost:${port}`;
  }

  function findToken(header) {
    const match = /^Bearer ([A-Za-z0-9_-]{20,128})$/.exec(header || '');
    if (!match) return null;
    const hash = sha256(match[1]);
    let found = null;
    for (const entry of tokens) {
      const stored = Buffer.from(entry.hash, 'hex');
      if (stored.length === hash.length && crypto.timingSafeEqual(stored, hash)) found = entry;
    }
    return found;
  }

  function send(res, status, body, origin) {
    const payload = JSON.stringify(body);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    };
    if (origin) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Vary'] = 'Origin';
    }
    res.writeHead(status, headers);
    res.end(payload);
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) { reject(Object.assign(new Error('Request too large.'), { status: 413 })); req.destroy(); return; }
        chunks.push(chunk);
      });
      req.on('end', () => {
        try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
        catch { reject(Object.assign(new Error('Body must be valid JSON.'), { status: 400 })); }
      });
      req.on('error', reject);
    });
  }

  async function handle(req, res) {
    const origin = req.headers.origin;
    if (!hostAllowed(req.headers.host)) return send(res, 421, { error: 'Unexpected host.' });
    if (!originAllowed(origin)) return send(res, 403, { error: 'Origin not allowed. Add it in bridge-config.json if this is your own Momentum site.' });

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Private-Network': 'true',
        'Access-Control-Max-Age': '600',
        'Vary': 'Origin'
      });
      return res.end();
    }

    const url = new URL(req.url, 'http://127.0.0.1');
    const route = req.method + ' ' + url.pathname;

    try {
      if (route === 'GET /v1/status') {
        const entry = findToken(req.headers.authorization);
        return send(res, 200, { app: 'momentum-bridge', version: VERSION, paired: Boolean(entry) }, origin);
      }

      if (route === 'POST /v1/pair') {
        const body = await readBody(req);
        const given = text(String(body.code ?? ''), 12).replace(/\D/g, '');
        const expected = currentCode();
        const ok = given.length === expected.length &&
          crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
        if (!ok) {
          badCodes += 1;
          if (badCodes >= MAX_BAD_CODES) {
            newCode();
            return send(res, 429, { error: 'Too many wrong codes. A new code is now shown in the plugin.' }, origin);
          }
          return send(res, 403, { error: 'That code is not correct.', attemptsLeft: MAX_BAD_CODES - badCodes }, origin);
        }
        const token = crypto.randomBytes(32).toString('base64url');
        tokens.push({ id: crypto.randomUUID(), hash: sha256(token).toString('hex'), origin, createdAt: new Date().toISOString(), lastUsedAt: null });
        if (tokens.length > MAX_TOKENS) tokens = tokens.slice(-MAX_TOKENS);
        await saveTokens();
        newCode();
        return send(res, 200, { token, version: VERSION }, origin);
      }

      const entry = findToken(req.headers.authorization);
      if (!entry) return send(res, 401, { error: 'Not paired. Enter the pairing code from the plugin.' }, origin);
      entry.lastUsedAt = new Date().toISOString();

      if (route === 'GET /v1/progress') return send(res, 200, buildProgress(ctx), origin);
      if (route === 'GET /v1/plan') return send(res, 200, { plan: await readPlan(ctx) }, origin);
      if (route === 'PUT /v1/plan') return send(res, 200, await writePlan(ctx, await readBody(req)), origin);
      if (route === 'DELETE /v1/pair') {
        tokens = tokens.filter((t) => t !== entry);
        await saveTokens();
        return send(res, 200, { revoked: true }, origin);
      }
      return send(res, 404, { error: 'Not found.' }, origin);
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 400;
      return send(res, status, { error: error?.message || 'Request failed.' }, origin);
    }
  }

  function listenOn(candidate) {
    return new Promise((resolve, reject) => {
      const instance = http.createServer((req, res) => { handle(req, res).catch(() => { try { send(res, 500, { error: 'Internal error.' }); } catch { /* ignore */ } }); });
      instance.once('error', reject);
      instance.listen(candidate, '127.0.0.1', () => { instance.removeListener('error', reject); resolve(instance); });
    });
  }

  async function start() {
    await loadState();
    newCode();
    for (let candidate = portStart; candidate <= portEnd; candidate += 1) {
      try {
        server = await listenOn(candidate);
        port = candidate;
        lastError = '';
        return port;
      } catch (error) {
        if (error?.code !== 'EADDRINUSE') { lastError = error?.message || String(error); return null; }
      }
    }
    lastError = `Ports ${portStart}-${portEnd} are all in use.`;
    return null;
  }

  async function stop() {
    if (!server) return;
    await new Promise((resolve) => server.close(resolve));
    server = null;
    port = null;
  }

  return {
    start,
    stop,
    info() {
      return {
        running: Boolean(server),
        port,
        code: server ? currentCode() : null,
        codeExpiresAt: server ? new Date(codeExpires).toISOString() : null,
        pairedBrowsers: tokens.map((t) => ({ id: t.id, origin: t.origin, createdAt: t.createdAt, lastUsedAt: t.lastUsedAt })),
        allowedOrigins: [...DEFAULT_ORIGINS, ...extraOrigins],
        version: VERSION,
        error: lastError
      };
    },
    newCode() { newCode(); return this.info(); },
    async revokeAll() { tokens = []; await saveTokens(); newCode(); return this.info(); }
  };
}

/* ---------- LearnHarness plugin entry points ---------- */

let activeBridge = null;

async function activate(ctx) {
  ctx.handle('export-learning-progress', async () => buildProgress(ctx));
  ctx.handle('get-momentum-plan', async () => readPlan(ctx));
  ctx.handle('save-momentum-plan', async (input) => writePlan(ctx, input));

  activeBridge = createBridge(ctx);
  // Register every handler synchronously (before the server starts) so the view can always call them.
  ctx.handle('get-bridge-info', async () => activeBridge.info());
  ctx.handle('new-pairing-code', async () => activeBridge.newCode());
  ctx.handle('revoke-all-browsers', async () => activeBridge.revokeAll());
  try { await activeBridge.start(); } catch (error) { /* the manual file exchange keeps working */ }
}

async function deactivate() {
  if (activeBridge) await activeBridge.stop();
  activeBridge = null;
}

module.exports = { activate, deactivate, _internals: { createBridge, buildProgress, readPlan, writePlan } };
