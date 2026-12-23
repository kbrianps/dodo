import { join, normalize, sep } from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { AGENTS, MAX_FILE, Refused, check1, createActions, hashKey } from './actions.js';
import { openDb } from './db.js';
import { handleMcp } from './mcp.js';
import { loadMods } from './mods.js';
import pkg from './package.json';

const SAFE_IMAGES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const HEADERS = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY', 'cache-control': 'no-cache',
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'"
};
const LOCAL = ['localhost', '127.0.0.1', '[::1]'];
const same = (a, b) => { const x = Buffer.from(hashKey(a)), y = Buffer.from(hashKey(b)); return timingSafeEqual(x, y); };

export const start = async ({ port = 3636, host = '127.0.0.1', dir = join(import.meta.dir, 'data'), mods: modDir = join(import.meta.dir, 'mods'), password = '' } = {}) => {
  if (!LOCAL.includes(host) && !password) throw new Error('Set DODO_PASSWORD before opening dodo beyond this computer');
  const store = openDb(dir), { actions, define, show } = createActions(store), streams = new Set();
  let mods;
  const encode = new TextEncoder();
  const send = (event, data, only) => { const bytes = encode.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); for (const s of only ? [only] : streams) try { s.enqueue(bytes); } catch { streams.delete(s); } };
  const run = async (name, input, who, ctx) => {
    const action = Object.hasOwn(actions, name) && actions[name];
    if (!action) throw new Refused(`Unknown action: ${name}`);
    if (action.human && who.agent) throw new Refused('Only a person can do this');
    if (action.agent && !who.agent) throw new Refused('Only an AI agent can do this');
    check1(action.input, input);
    const own = { tasks: new Set(), boards: new Set(), gone: new Set() };
    const before = new Map();
    const result = action.async || action.mod ? await action.run(input, who, own) : store.db.transaction(() => { if (input.id && !action.read) before.set(input.id, store.task(input.id)); return action.run(input, who, own); }).immediate();
    const changes = pack(own);
    if (changes) {
      send('change', changes);
      for (const t of changes.tasks) {
        const was = before.get(t.id), end = store.board(t.board).columns.length - 1;
        mods.emit('task', { action: name, task: t, by: who });
        if (name === 'create_task') mods.emit('created', { task: t, by: who });
        else if (was && was.column !== t.column) { mods.emit('moved', { task: t, from: was.column, by: who }); if (t.column === end) mods.emit('done', { task: t, by: who }); }
      }
      for (const id of changes.gone) mods.emit('deleted', { id, by: who });
    }
    if (ctx) for (const k of ['tasks', 'boards', 'gone']) for (const v of own[k]) ctx[k].add(v);
    return result;
  };
  const pack = own => own.tasks.size + own.boards.size + own.gone.size || own.people || own.chats ? { tasks: [...own.tasks].map(id => store.task(id)).filter(Boolean).map(show), boards: [...own.boards].map(store.board), gone: [...own.gone].filter(id => !store.task(id)), ...own.people && { people: store.people() }, ...own.chats && { chats: own.chats } } : null;
  const state = () => ({ boards: store.boards(), tasks: store.tasks().map(show), people: store.people(), mods: mods.list, version: pkg.version });
  mods = await loadMods(modDir, { define, store, run });

  const json = (body, status = 200) => Response.json(body, { status, headers: HEADERS });
  const file = async (root, path, extra = {}) => {
    const full = normalize(join(root, path));
    if (!full.startsWith(root + sep)) return json({ error: 'Not found' }, 404);
    const f = Bun.file(full);
    return await f.exists() ? new Response(f, { headers: { ...HEADERS, ...extra } }) : json({ error: 'Not found' }, 404);
  };
  const server = Bun.serve({
    port, hostname: host, maxRequestBodySize: 20e6,
    error: e => { console.error(e); return json({ error: 'dodo failed' }, 500); },
    async fetch(req, srv) {
      const url = new URL(req.url), path = decodeURIComponent(url.pathname), origin = req.headers.get('origin');
      if (!password && !LOCAL.includes(url.hostname)) return json({ error: 'Unknown host' }, 403);
      if (origin && URL.parse(origin)?.host !== req.headers.get('host')) return json({ error: 'Other sites cannot use dodo' }, 403);
      if (path === '/mcp') {
        const key = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1], found = key && store.agentByHash(hashKey(key));
        if (!found) return new Response('Unauthorized', { status: 401, headers: { ...HEADERS, 'www-authenticate': 'Bearer' } });
        if (req.method !== 'POST') return new Response(null, { status: 405, headers: { ...HEADERS, allow: 'POST' } });
        store.seeAgent(found.kind);
        let body;
        try { body = await req.json(); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON' } }, 400); }
        const who = { agent: found.kind, boards: found.boards }, tools = { actions, run, version: pkg.version };
        const out = Array.isArray(body) ? (await Promise.all(body.map(m => handleMcp(m, who, tools)))).filter(Boolean) : await handleMcp(body, who, tools);
        return out === null || Array.isArray(out) && !out.length ? new Response(null, { status: 202, headers: HEADERS }) : json(out);
      }
      if (password) {
        const given = Buffer.from(req.headers.get('authorization')?.replace(/^Basic /, '') || '', 'base64').toString();
        if (!same(given.slice(given.indexOf(':') + 1), password)) return new Response('Unauthorized', { status: 401, headers: { ...HEADERS, 'www-authenticate': 'Basic realm="dodo", charset="UTF-8"' } });
      }
      const me = { person: 'v' };
      if (path === '/api/state' && req.method === 'GET') { await mods.scan(); return json(state()); }
      if (path === '/api/actions' && req.method === 'GET') return json(Object.values(actions).map(a => ({ name: a.name, description: a.description, input: a.input, who: a.human ? 'person' : a.agent ? 'agent' : 'both' })));
      if (path === '/api/events' && req.method === 'GET') {
        srv.timeout(req, 0);
        await mods.scan();
        let me1, beat;
        return new Response(new ReadableStream({
          start(c) { me1 = c; streams.add(c); send('hello', state(), c); beat = setInterval(() => { try { c.enqueue(encode.encode(': beat\n\n')); } catch { clearInterval(beat); } }, 25e3); },
          cancel() { clearInterval(beat); streams.delete(me1); }
        }), { headers: { ...HEADERS, 'content-type': 'text/event-stream' } });
      }
      if (path === '/api/run' && req.method === 'POST') {
        const ops = await req.json().catch(() => null);
        if (!Array.isArray(ops) || ops.length > 2000) return json({ error: 'Send a list of { action, input }' }, 400);
        const all = { tasks: new Set(), boards: new Set(), gone: new Set() }, results = [];
        for (const op of ops) {
          try { results.push({ result: await run(op?.action, op?.input || {}, me, all) }); }
          catch (e) { if (!(e instanceof Refused)) console.error(e); results.push({ error: e instanceof Refused ? e.message : 'dodo failed to run this action' }); }
        }
        return json({ results, changes: pack(all) });
      }
      if (path === '/api/mods' && req.method === 'POST') {
        const { id, files } = await req.json().catch(() => ({})), error = mods.install(id, files);
        return error ? json({ error }, 400) : json({ id });
      }
      if (path === '/api/files' && req.method === 'POST') {
        const bytes = Buffer.from(await req.arrayBuffer()), all = { tasks: new Set(), boards: new Set(), gone: new Set() };
        if (bytes.length > MAX_FILE) return json({ error: 'The file is larger than 10 MB' }, 413);
        try { await run('attach_file', { task: url.searchParams.get('task') || '', name: url.searchParams.get('name') || '', type: req.headers.get('content-type') || '', base64: bytes.toString('base64') }, me, all); return json({ changes: pack(all) }); }
        catch (e) { if (e instanceof Refused) return json({ error: e.message }, 400); throw e; }
      }
      const hit = path.match(/^\/files\/([\w-]+)\/([\w-]+)$/);
      if (hit) {
        const f = store.task(hit[1])?.files.find(x => x.id === hit[2]), image = f && SAFE_IMAGES.includes(f.type);
        return f ? file(store.files, f.id, { 'content-type': image ? f.type : 'application/octet-stream', 'content-disposition': `${image ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}` }) : json({ error: 'Not found' }, 404);
      }
      if (path.startsWith('/mods/')) {
        const own = await mods.route(path, req);
        if (own) return own;
        return /^\/mods\/[a-z0-9-]+\/(client\.js|style\.css)$|^\/mods\/[a-z0-9-]+\/public\//.test(path) ? file(modDir, path.slice(6)) : json({ error: 'Not found' }, 404);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return json({ error: 'Not found' }, 404);
      return file(join(import.meta.dir, 'public'), path === '/' ? 'index.html' : path);
    }
  });
  const unfollow = mods.follow(() => send('mods', {}));
  return { server, store, run, actions, mods, stop: () => { unfollow(); server.stop(true); store.db.close(); } };
};

if (import.meta.main) {
  const { server } = await start({ port: Number(process.env.DODO_PORT) || 3636, host: process.env.DODO_HOST || '127.0.0.1', dir: process.env.DODO_DATA || join(import.meta.dir, 'data'), password: process.env.DODO_PASSWORD || '', ...process.env.DODO_MODS === 'off' && { mods: '' } });
  console.log(`dodo is running at http://${LOCAL.includes(server.hostname) ? 'localhost' : server.hostname}:${server.port}`);
}
