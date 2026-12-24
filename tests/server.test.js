import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { start } from '../server.js';
import { toolsFor } from '../mcp.js';

let app, base, dir, claude, codex;
const post = (path, body, headers = {}) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
const act = async (action, input = {}) => (await (await post('/api/run', [{ action, input }])).json()).results[0];
const agent = key => {
  const rpc = async (method, params) => (await post('/mcp', { jsonrpc: '2.0', id: 1, method, params }, { authorization: `Bearer ${key}` })).json();
  return { rpc, call: async (name, args = {}) => { const { result, error } = await rpc('tools/call', { name, arguments: args }); return error ? { error: error.message } : result.isError ? { error: result.content[0].text } : JSON.parse(result.content[0].text); } };
};

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'dodo-'));
  const mods = join(dir, 'mods');
  mkdirSync(join(mods, 'counter'), { recursive: true });
  mkdirSync(join(mods, 'broken'), { recursive: true });
  writeFileSync(join(mods, 'counter', 'server.js'), `export default dodo => {
    dodo.on('done', () => dodo.data.set('n', (dodo.data.get('n') || 0) + 1));
    dodo.action('total', 'How many tasks were done.', { type: 'object', properties: {} }, () => ({ total: dodo.data.get('n') || 0 }), { read: true });
  };`);
  mkdirSync(join(mods, 'hello'));
  const readme = readFileSync(join(import.meta.dir, '..', 'README.md'), 'utf8');
  for (const file of ['server.js', 'client.js']) writeFileSync(join(mods, 'hello', file), readme.split(`\`mods/hello/${file}\`:`)[1].match(/```js\n([^]*?)```/)[1]);
  writeFileSync(join(mods, 'broken', 'server.js'), "export default dodo => { dodo.on('created', () => { throw new Error('boom'); }); };");
  app = await start({ port: 0, dir: join(dir, 'data'), mods });
  base = `http://127.0.0.1:${app.server.port}`;
  claude = agent((await act('connect_agent', { kind: 'claude', boards: ['time'] })).result.key);
  codex = agent((await act('connect_agent', { kind: 'codex', boards: ['time'] })).result.key);
});
afterAll(() => { app.stop(); rmSync(dir, { recursive: true }); });

test('every action is an MCP tool or is explicitly kept for people', () => {
  const tools = new Set(toolsFor(app.actions).map(t => t.name));
  const kept = Object.values(app.actions).filter(a => !tools.has(a.name)).map(a => a.name).sort();
  expect(kept).toEqual(['approve_task', 'connect_agent', 'create_board', 'delete_chat', 'delete_task', 'disconnect_agent', 'duplicate_task', 'get_chat', 'list_agents', 'list_chats', 'restore_chat', 'send_back', 'send_message', 'update_agent', 'update_person']);
});

test('two agents race for a task and only one gets it, then hand over, review and approval', async () => {
  const { result: t } = await act('create_task', { board: 'time', title: 'Corrida' });
  const race = await Promise.all([claude.call('accept_task', { id: t.id }), codex.call('accept_task', { id: t.id })]);
  expect(race.filter(r => r.error).length).toBe(1);
  const [win, lose, to] = race[0].error ? [codex, claude, 'claude'] : [claude, codex, 'codex'];
  expect((await lose.call('update_task', { id: t.id, notes: 'x' })).error).toContain('Accept');
  expect((await win.call('update_task', { id: t.id, notes: 'Cause: time zone', column: 'doing' })).columnName).toBe('Doing');
  expect((await win.call('update_task', { id: t.id, column: 'Done' })).error).toContain('request_review');
  await win.call('hand_over', { id: t.id, to, note: 'Pode corrigir' });
  expect((await win.call('update_task', { id: t.id, notes: 'y' })).error).toContain('Accept');
  expect((await lose.call('list_tasks', { forMe: true })).some(k => k.id === t.id)).toBe(true);
  await lose.call('accept_task', { id: t.id });
  await lose.call('request_review', { id: t.id });
  expect((await act('approve_task', { id: t.id })).result.done).toBe(true);
  expect((await act('get_task', { id: t.id })).result.comments.map(c => c.event)).toEqual([true, true, false, true, true, true, true]);
});

test('tasks can be listed by tag and by due date', async () => {
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv'); };
  const { result: b } = await act('create_board', { name: 'Filtros', columns: ['A', 'B'], tags: [{ id: 'gx', name: 'Urgente', color: '#112233' }] });
  for (const [title, end, tags, column] of [['ontem', day(-1), ['gx'], 0], ['hoje', day(0), [], 0], ['sete', day(7), [], 0], ['oito', day(8), [], 0], ['solta', '', [], 0], ['feita', day(-1), ['gx'], 1]]) await act('create_task', { board: b.id, title, end, tags, column });
  const titles = async input => (await act('list_tasks', { board: b.id, ...input })).result.map(t => t.title).sort().join();
  expect(await titles({ due: 'late' })).toBe('ontem');
  expect(await titles({ due: 'today' })).toBe('hoje');
  expect(await titles({ due: 'week' })).toBe('hoje,sete');
  expect(await titles({ due: 'none' })).toBe('solta');
  expect(await titles({ tag: 'urgente' })).toBe('feita,ontem');
  expect(await titles({ tag: 'gx', open: true })).toBe('ontem');
  expect(await titles({ tag: 'nada' })).toBe('');
});

test('conversations are kept, listed newest first, and private to people', async () => {
  await act('send_message', { id: 'ta', message: 'm1', text: ' Primeira\n conversa ' });
  await act('send_message', { id: 'ta', message: 'm1', text: 'repetida' });
  await Bun.sleep(3);
  await act('send_message', { id: 'tb', text: 'Segunda' });
  expect((await act('list_chats')).result.map(c => c.title)).toEqual(['Segunda', 'Primeira conversa']);
  expect((await act('get_chat', { id: 'ta' })).result.messages.map(m => m.text)).toEqual(['Primeira\n conversa']);
  await act('delete_chat', { id: 'tb' });
  expect((await act('get_chat', { id: 'tb' })).error).toContain('not found');
  expect((await act('list_chats')).result.length).toBe(1);
  await act('restore_chat', { id: 'tb' });
  expect((await act('get_chat', { id: 'tb' })).result.messages.length).toBe(1);
  expect((await claude.call('list_chats')).error).toContain('Unknown tool');
});

test('a board has its own fields, projects and sprints', async () => {
  const { result: b } = await act('create_board', { name: 'Plano', columns: ['A', 'B'], modules: ['projects', 'sprints'], projects: [{ id: 'j1', name: 'Site', color: '#112233' }], sprints: [{ id: 's1', name: 'Sprint 1', start: '2026-01-01', end: '2026-01-14' }], fields: [{ id: 'f1', name: 'Custo', type: 'number' }, { id: 'f2', name: 'Prioridade', type: 'select', options: ['Alta', 'Baixa'] }] });
  const { result: t } = await act('create_task', { board: b.id, title: 'x', project: 'j1', sprint: 's1', values: { f1: 12.5, f2: 'Alta' } });
  expect(t.values).toEqual({ f1: 12.5, f2: 'Alta' });
  for (const [bad, words] of [[{ values: { f1: 'caro' } }, 'number'], [{ values: { f2: 'Outra' } }, 'one of'], [{ values: { zz: 1 } }, 'not found'], [{ project: 'nada' }, 'not found'], [{ sprint: 'j1' }, 'not found']]) expect((await act('update_task', { id: t.id, ...bad })).error).toContain(words);
  expect((await act('list_tasks', { board: b.id, project: 'site', sprint: 's1' })).result.length).toBe(1);
  await act('update_board', { id: b.id, fields: [{ id: 'f1', name: 'Custo', type: 'number' }], projects: [], modules: ['sprints'] });
  const { result: after } = await act('get_task', { id: t.id });
  expect([after.values, after.project, after.sprint]).toEqual([{ f1: 12.5 }, '', 's1']);
  expect((await act('get_board', { id: b.id })).result.modules).toEqual(['sprints']);
  expect((await claude.call('update_board', { id: 'time', modules: ['sprints'] })).error).toContain('Only a person');
  expect((await claude.call('get_board', { id: 'time' })).fields).toEqual([]);
});

test('an agent only sees its boards and cannot do what is kept for people', async () => {
  expect((await claude.call('list_boards')).map(b => b.id)).toEqual(['time']);
  expect((await claude.call('get_board', { id: 'eu' })).error).toContain('not found');
  const own = (await act('list_tasks', { board: 'eu' })).result[0];
  for (const [name, args] of [['get_task', { id: own.id }], ['comment', { task: own.id, text: 'oi' }], ['accept_task', { id: own.id }]]) expect((await claude.call(name, args)).error).toContain('not found');
  expect((await claude.call('delete_task', { id: 'k1' })).error).toContain('Unknown tool');
  expect((await claude.rpc('initialize', { protocolVersion: '2025-06-18' })).result.protocolVersion).toBe('2025-06-18');
});

test('a hold expires after silence, and a revoked key stops working', async () => {
  const { result: t } = await act('create_task', { board: 'time', title: 'Parada' });
  await claude.call('accept_task', { id: t.id });
  const doc = app.store.task(t.id);
  app.store.saveTask({ ...doc, lease: new Date(Date.now() - 1000).toISOString() });
  expect((await codex.call('accept_task', { id: t.id })).agentState).toBe('working');
  const { result } = await act('connect_agent', { kind: 'kimi', boards: ['time'] }), kimi = agent(result.key);
  expect(Array.isArray(await kimi.call('list_boards'))).toBe(true);
  await act('disconnect_agent', { kind: 'kimi' });
  expect((await post('/mcp', {}, { authorization: `Bearer ${result.key}` })).status).toBe(401);
});

test('bad input is refused and changes nothing', async () => {
  const bad = [['create_task', { board: 'time', title: '  ' }], ['create_task', { board: 'nope', title: 'x' }], ['update_task', { id: 'k1', nope: 1 }], ['update_task', { id: 'k1', column: 9 }], ['update_task', { id: 'k1', start: '2026-02-02', end: '2026-01-01' }], ['update_task', { id: 'k1', assignees: ['claude', 'codex'] }], ['update_task', { id: 'k1', assignees: ['ghost'] }], ['update_task', { id: 'k1', parent: 'k2' }], ['toString', {}], ['accept_task', { id: 'k1' }]];
  const was = JSON.stringify(app.store.task('k1'));
  for (const [name, input] of bad) expect([name, !!(await act(name, input)).error]).toEqual([name, true]);
  expect(JSON.stringify(app.store.task('k1'))).toBe(was);
});

test('a deleted task and its subtasks come back whole', async () => {
  const before = app.store.task('k1'), kids = app.store.tasks('time').filter(t => t.parent === 'k1').map(t => t.id);
  expect((await act('delete_task', { id: 'k1' })).result.deleted).toBe(4);
  await act('create_task', { id: 'k1', board: 'time', title: 'x' });
  expect(app.store.task('k1')).toMatchObject({ title: before.title, comments: before.comments });
  for (const id of kids) await act('create_task', { id, board: 'time', title: 'x' });
  expect((await act('get_task', { id: 'k1' })).result.subtasks.length).toBe(3);
});

test('attachments are stored, and a web page upload cannot run', async () => {
  const up = await fetch(`${base}/api/files?task=k1&name=${encodeURIComponent('página <x>.html')}`, { method: 'POST', headers: { 'content-type': 'text/html' }, body: '<script>1</script>' });
  const f = (await up.json()).changes.tasks[0].files.at(-1), got = await fetch(`${base}/files/k1/${f.id}`);
  expect(got.headers.get('content-type')).toBe('application/octet-stream');
  expect(got.headers.get('content-disposition')).toStartWith('attachment');
  expect(await got.text()).toBe('<script>1</script>');
  expect((await fetch(`${base}/%2e%2e%2fserver.js`)).status).toBe(404);
  expect((await fetch(`${base}/mods/counter/server.js`)).status).toBe(404);
});

test('other sites, hosts and open networks are refused', async () => {
  expect((await post('/api/run', [], { origin: 'https://evil.example' })).status).toBe(403);
  expect((await fetch(base + '/api/state', { headers: { host: 'evil.example' } })).status).toBe(403);
  expect(start({ port: 0, host: '0.0.0.0', dir: join(dir, 'x') })).rejects.toThrow('DODO_PASSWORD');
  const locked = await start({ port: 0, dir: join(dir, 'locked'), mods: join(dir, 'none'), password: 'abre-te' }), at = `http://127.0.0.1:${locked.server.port}/api/state`;
  expect((await fetch(at)).status).toBe(401);
  expect((await fetch(at, { headers: { authorization: `Basic ${btoa('eu:abre-te')}` } })).status).toBe(200);
  locked.stop();
});

test('a mod adds an action to the API and MCP, and a broken mod is turned off alone', async () => {
  const { result: t } = await act('create_task', { board: 'time', title: 'Mod' });
  await act('update_task', { id: t.id, column: 2 });
  await Bun.sleep(5);
  expect((await claude.call('counter_total')).total).toBeGreaterThan(0);
  expect((await act('counter_total')).result.total).toBeGreaterThan(0);
  expect((await claude.call('hello_score')).done).toBeGreaterThan(0);
  expect(await (await fetch(base + '/mods/hello/client.js')).text()).toContain("dodo.command('Score'");
  expect(app.mods.list.find(m => m.id === 'broken').error).toBe('boom');
  expect(app.mods.list.find(m => m.id === 'counter').error).toBe('');
});

test('changes reach every open screen, and data survives a restart', async () => {
  const stop = new AbortController(), res = await fetch(base + '/api/events', { signal: stop.signal }), reader = res.body.getReader();
  let seen = '';
  const until = async word => { while (!seen.includes(word)) seen += new TextDecoder().decode((await reader.read()).value); };
  await until('event: hello');
  await act('create_task', { id: 'live1', board: 'time', title: 'Ao vivo' });
  await until('"live1"');
  stop.abort();
  const again = await start({ port: 0, dir: join(dir, 'data'), mods: join(dir, 'none') });
  expect(again.store.task('live1').title).toBe('Ao vivo');
  again.stop();
});

test('a mod can be installed from the page, and unsafe ones are refused', async () => {
  const send = async (id, files) => { const r = await fetch(`${base}/api/mods`, { method: 'POST', body: JSON.stringify({ id, files }) }); return [r.status, await r.json()]; };
  expect(await send('neon', { 'style.css': '.card{color:red}' })).toEqual([200, { id: 'neon' }]);
  expect(await (await fetch(`${base}/mods/neon/style.css`)).text()).toBe('.card{color:red}');
  for (const [id, files] of [['neon', { 'style.css': '' }], ['../out', { 'client.js': '' }], ['a', { 'server.js': '' }], ['b', { 'client.js': '', '../../c.js': '' }], ['c', {}]]) expect((await send(id, files))[0]).toBe(400);
});

test('a profile picture is a dodo or a small image, never anything else', async () => {
  const save = async avatar => (await (await fetch(`${base}/api/run`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify([{ action: 'update_person', input: { id: 'v', avatar } }]) })).json()).results[0];
  for (const good of ['dodo:grape.orange.open.none.round.bowtie.none.mint', 'data:image/webp;base64,AAAA', '']) expect((await save(good)).error).toBeUndefined();
  for (const bad of ['javascript:alert(1)', 'data:image/svg+xml;base64,AAAA', 'https://example.com/a.png', 'dodo:"><img>']) expect((await save(bad)).error).toBeTruthy();
});

test('every text on the screen has a Portuguese translation', async () => {
  const { PT } = await import('../public/pt.js');
  const { HELP: en } = await import('../public/help.en.js'), { HELP: pt } = await import('../public/help.pt.js');
  const same = new Set(['Dodo', 'Rodrigues', 'Coral', 'Rio', 'Chef', 'Viking', '3D', 'Nerd', 'Gamer', 'None']);
  for (const file of ['app.js', 'welcome.js']) {
    const source = await Bun.file(join(import.meta.dir, '../public', file)).text();
    const keys = [...source.matchAll(/\btr\('((?:[^'\\]|\\.)+)'/g)].map(m => m[1].replaceAll("\\'", "'"));
    expect(keys.length).toBeGreaterThan(20);
    expect(keys.filter(k => !Object.hasOwn(PT, k) && !same.has(k))).toEqual([]);
  }
  expect(pt.map(h => [h.id, h.g, h.steps?.length, h.go?.[0], h.make])).toEqual(en.map(h => [h.id, h.g, h.steps?.length, h.go?.[0], h.make]));
});

test('the browser version is complete and needs no server', async () => {
  const out = join(dir, 'site');
  expect(Bun.spawnSync([join(import.meta.dir, '../site/build.sh'), out]).exitCode).toBe(0);
  const app = join(out, 'app');
  expect(readFileSync(join(app, 'index.html'), 'utf8')).toContain('data-store="browser"');
  for (const { id } of JSON.parse(readFileSync(join(app, 'mods/list.json'), 'utf8'))) expect(await Bun.file(join(app, 'mods', id, 'client.js')).exists()).toBe(true);
  for (const file of ['app.js', 'sync.js', 'browser.js', 'engine.js', 'actions.js', 'seed.js']) {
    const source = readFileSync(join(app, file), 'utf8');
    expect(source).not.toMatch(/from '(node|bun):|\bBun\.|\bBuffer\b|process\.env/);
    for (const [, path] of source.matchAll(/from '\.\/([\w.-]+)'/g)) expect(await Bun.file(join(app, path)).exists()).toBe(true);
  }
});

test('holidays follow the calendar and the language', async () => {
  const source = await Bun.file(join(import.meta.dir, '../public/start.js')).text();
  const on = (day, lang) => {
    const root = { dataset: {}, style: { setProperty() {} }, toggleAttribute() {} };
    const Fixed = class extends Date { constructor() { super(`${day}T12:00:00`); } };
    new Function('document', 'localStorage', 'requestAnimationFrame', 'location', 'Date', source)({ documentElement: root }, { getItem: key => key === 'dodo-lang' ? lang : null }, () => {}, { hash: '' }, Object.assign(Fixed, { UTC: Date.UTC }));
    return root.dataset.today;
  };
  for (const [day, en, pt] of [['2026-12-24', 'christmas', 'christmas'], ['2027-01-01', 'newyear', 'newyear'], ['2027-02-07', 'lunar', 'carnaval'], ['2027-02-14', 'valentine', ''], ['2027-06-12', '', 'valentine'], ['2027-06-24', '', 'junina'], ['2027-03-28', 'easter', 'easter'], ['2028-04-16', 'easter', 'easter'], ['2026-10-31', 'halloween', 'halloween'], ['2026-11-18', '', '']]) {
    expect([day, on(day, 'en'), on(day, 'pt')]).toEqual([day, en, pt]);
  }
});

test('the dodo recognises systems and browsers', async () => {
  const { spot } = await import('../public/gossip.js');
  const see = (userAgent, touch = false, more = {}) => Object.values(spot({ userAgent, ...more }, touch)).join(' ');
  const chrome = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
  expect(see(`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${chrome} Edg/143.0.0.0`)).toBe('windows edge');
  expect(see(`Mozilla/5.0 (X11; Linux x86_64) ${chrome}`)).toBe('linux chrome');
  expect(see(`Mozilla/5.0 (X11; Linux x86_64) ${chrome}`, false, { brave: {} })).toBe('linux brave');
  expect(see('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0')).toBe('linux firefox');
  expect(see(`Mozilla/5.0 (Linux; Android 10; K) ${chrome}`, true)).toBe('android chrome');
  expect(see('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15')).toBe('mac safari');
  expect(see('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1', true)).toBe('ios chrome');
  expect(see('something else')).toBe(' ');
});

test('the copy reminder waits for changes and respects later', async () => {
  const kept = {}, before = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
  try {
    const { copyDue, copied, later } = await import('../public/keep.js');
    const day = 864e5, now = Date.now(), changed = days => [{ u: new Date(now + days * day).toISOString() }];
    expect(copyDue(changed(1), now + 2 * day)).toBe(false);
    expect(copyDue(changed(1), now + 8 * day)).toBe(true);
    expect(copyDue(changed(-1), now + 8 * day)).toBe(false);
    later();
    expect(copyDue(changed(1), now + 7 * day - 1000)).toBe(false);
    copied();
    expect(copyDue(changed(1), now + 8 * day)).toBe(false);
    expect(copyDue(changed(1), now + 15 * day)).toBe(true);
  } finally { globalThis.localStorage = before; }
});

test('the extension has every text in both languages', async () => {
  const dir = join(import.meta.dir, '../extension'), read = path => Bun.file(join(dir, path)).text();
  const [en, pt] = await Promise.all(['en', 'pt_BR'].map(async l => JSON.parse(await read(`_locales/${l}/messages.json`))));
  expect(Object.keys(pt)).toEqual(Object.keys(en));
  const manifest = await read('manifest.json'), code = (await Promise.all(['background.js', 'options.js', 'popup.js'].map(read))).join('\n'), pages = await read('options.html') + await read('popup.html');
  const used = [...manifest.matchAll(/__MSG_(\w+)__/g), ...code.matchAll(/word\('(\w+)'/g), ...pages.matchAll(/data-word="(\w+)"/g)].map(m => m[1]);
  for (const key of Object.keys(en)) expect(used).toContain(key);
  for (const key of used) expect(en[key]?.message).toBeTruthy();
  expect(JSON.parse(manifest).permissions).toEqual(['activeTab', 'contextMenus', 'scripting', 'storage']);
  expect(JSON.parse(manifest).host_permissions).toEqual(['https://dodo.kbrianps.com/*']);
});

test('only the extension can put the bridge in a frame', async () => {
  const { CALLERS } = await import('../public/callers.js'), { key } = await Bun.file(join(import.meta.dir, '../extension/manifest.json')).json();
  const hash = new Bun.CryptoHasher('sha256').update(Buffer.from(key, 'base64')).digest('hex').slice(0, 32);
  expect(CALLERS).toEqual([`chrome-extension://${[...hash].map(c => String.fromCharCode(97 + parseInt(c, 16))).join('')}`]);
  const app = await start({ port: 0, dir: mkdtempSync(join(tmpdir(), 'dodo-')) });
  try {
    const get = path => fetch(`http://localhost:${app.server.port}${path}`), bridge = await get('/bridge.html');
    expect(bridge.headers.get('content-security-policy')).toContain(`frame-ancestors ${CALLERS[0]}`);
    expect(bridge.headers.get('x-frame-options')).toBe(null);
    expect((await get('/')).headers.get('x-frame-options')).toBe('DENY');
  } finally { app.stop(); }
});
