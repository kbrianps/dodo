const STATES = { espera: 'waiting', aceita: 'working', revisar: 'review' };
const LOCAL = Object.fromEntries(Object.entries(STATES).map(([a, b]) => [b, a]));
const FIELDS = { t: 'title', n: 'notes', c: 'column', up: 'parent', s: 'start', e: 'end', p: 'assignees', g: 'tags', chk: 'checklist', a: 'agentState', o: 'order', v: 'values', j: 'project', r: 'sprint' };
const PLAN = ['off', 'fields', 'modules', 'projects', 'sprints'];
const size = n => n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(1).replace('.', ',') + ' MB';
const out = (key, k) => key === 'a' ? STATES[Object.values(k.a)[0]] || '' : key === 'chk' ? k.chk.map(c => ({ text: c.t, done: c.d })) : k[key];
const into = (key, t, agents) => key === 'a' ? (bot => bot && t.agentState ? { [bot]: LOCAL[t.agentState] } : {})(t.assignees.find(p => agents[p])) : key === 'chk' ? t.checklist.map(c => ({ t: c.text, d: c.done })) : structuredClone(t[FIELDS[key]]);
const key = v => JSON.stringify(v);

export const newId = letter => letter + [...crypto.getRandomValues(new Uint8Array(9))].map(b => (b % 36).toString(36)).join('');

const post = async (path, body, headers = {}, keepalive = false) => { const r = await fetch(path, { method: 'POST', headers, body, keepalive }); if (r.status >= 500) throw new Error(r.status); return r.json(); };
export const server = {
  state: async () => (await fetch('/api/state')).json(),
  run: (ops, keepalive) => post('/api/run', JSON.stringify(ops), { 'content-type': 'application/json' }, keepalive),
  upload: (task, file) => post(`/api/files?task=${task}&name=${encodeURIComponent(file.name)}`, file, { 'content-type': file.type || 'application/octet-stream' }),
  fileUrl: (task, f) => `/files/${task}/${f.id}`,
  listen: ({ hello, change, mods, lost }) => {
    const es = new EventSource('/api/events');
    es.addEventListener('hello', ev => hello(JSON.parse(ev.data)));
    es.addEventListener('change', ev => change(JSON.parse(ev.data)));
    es.addEventListener('mods', mods);
    es.onerror = lost;
  }
};

export const createSync = ({ link, state, agents, busy, refresh, people, chats, mods, modded, news, online, failed }) => {
  const base = new Map(), boards = new Map();
  let sent = new Map(), sending = false, timer, later = [], ready = false, down = false;

  const order = () => {
    const by = new Map();
    for (const k of state.k) by.set(k.b, [...by.get(k.b) || [], k]);
    for (const list of by.values()) {
      let max = 0;
      list.forEach((k, i) => {
        const next = list.slice(i + 1).find(n => n.o !== undefined);
        if (k.o === undefined || k.o <= max || next && base.has(k.id) && k.moved) {
          k.o = next && next.o > max ? (max + next.o) / 2 : max + 1;
        }
        delete k.moved;
        max = k.o;
      });
    }
  };
  const board = b => ({ id: b.id, name: b.name, team: b.team, tags: b.tags.map(t => ({ id: t.id, name: t.n, color: t.c })), ...Object.fromEntries(PLAN.map(k => [k, b[k]])) });
  const diff = () => {
    order();
    const ops = [], add = (action, input) => ops.push({ action, input });
    for (const b of state.boards) {
      const was = boards.get(b.id), now = board(b);
      if (!was) add('create_board', { ...now, columns: b.cols });
      else {
        const part = Object.fromEntries(['tags', 'projects', 'sprints'].filter(k => key(now[k]) !== key(was[k])).map(k => [k, now[k]]));
        if (Object.keys(part).length) add('update_board', { id: b.id, ...part });
      }
    }
    for (const k of [...state.k].sort((x, y) => !!x.up - !!y.up)) {
      const was = base.get(k.id), now = Object.fromEntries(Object.entries(FIELDS).map(([f, n]) => [n, out(f, k)]));
      if (!was) add('create_task', { id: k.id, board: k.b, ...now });
      else {
        const part = Object.fromEntries(Object.entries(now).filter(([n, v]) => key(v) !== key(was[n])));
        if (Object.keys(part).length) add('update_task', { id: k.id, ...part });
        const has = new Set(k.f.map(f => f.id)), had = new Set(was.files.map(f => f.id));
        for (const f of had) if (!has.has(f)) add('remove_file', { task: k.id, file: f });
        for (const f of has) if (!had.has(f)) add('restore_file', { task: k.id, file: f });
      }
      for (const c of k.com) if (!c.ev && !was?.comments.some(x => x.id === c.id)) { c.id ||= newId('c'); add('comment', { task: k.id, id: c.id, text: c.t }); }
    }
    const here = new Set(state.k.map(k => k.id));
    for (const id of base.keys()) if (!here.has(id)) add('delete_task', { id });
    return ops;
  };
  const merge = ({ tasks, boards: list, gone, people: all }) => {
    let changed = false;
    if (all) { people(all); changed = true; }
    for (const b of list) {
      const was = boards.get(b.id);
      if (was && was.rev >= b.rev) continue;
      const mine = state.boards.find(x => x.id === b.id), next = { id: b.id, name: b.name, team: b.team, cols: b.columns, tags: b.tags.map(t => ({ id: t.id, n: t.name, c: t.color })), ...Object.fromEntries(PLAN.map(k => [k, structuredClone(b[k])])) };
      if (!mine) { state.boards.push(next); changed = true; }
      else if (key(mine) !== key(next)) { Object.assign(mine, next); changed = true; }
      boards.set(b.id, b);
    }
    for (const t of tasks) {
      const was = base.get(t.id), sentNow = sent.get(t.id);
      if (was && was.rev >= t.rev) continue;
      let k = state.k.find(x => x.id === t.id);
      if (!k) {
        if (was) { base.set(t.id, t); continue; }
        k = { id: t.id, b: t.board, com: [], f: [] };
        for (const f of Object.keys(FIELDS)) k[f] = into(f, t, agents);
        state.k.push(k);
        changed = true;
      } else for (const [f, n] of Object.entries(FIELDS)) {
        const now = key(out(f, k));
        const clean = sentNow && n in sentNow ? sentNow[n] : was?.[n];
        if (now === key(t[n]) || (was || sentNow) && now !== key(clean)) continue;
        k[f] = into(f, t, agents);
        changed = true;
      }
      k.u = t.updatedAt;
      const com = [...t.comments.map(c => ({ id: c.id, p: c.author, t: c.text, ...c.event && { ev: 1 } })), ...k.com.filter(c => c.id && !t.comments.some(x => x.id === c.id) && !was?.comments.some(x => x.id === c.id) || !c.id && !c.ev)];
      if (key(com) !== key(k.com)) { k.com = com; changed = true; }
      const fresh = ready && was ? t.comments.filter(c => !was.comments.some(x => x.id === c.id)) : [];
      if (fresh.length) news(k, fresh);
      const known = sentNow?.fileIds || was?.files.map(f => f.id) || [];
      const kept = k.f.filter(f => !known.includes(f.id) && !t.files.some(x => x.id === f.id));
      const files = t.files.filter(f => !known.includes(f.id) || k.f.some(x => x.id === f.id)).map(f => ({ id: f.id, n: f.name, s: size(f.size), url: link.fileUrl(t.id, f), img: /^image\/(png|jpeg|gif|webp)$/.test(f.type), big: k.f.find(x => x.id === f.id)?.big || false }));
      files.push(...kept);
      if (key(files) !== key(k.f)) { k.f = files; changed = true; }
      base.set(t.id, t);
    }
    for (const id of gone) {
      if (!base.delete(id) || sent.get(id)?.deleted) continue;
      const i = state.k.findIndex(k => k.id === id);
      if (i >= 0) { state.k.splice(i, 1); changed = true; }
    }
    if (changed) state.k.sort((a, b) => (a.o ?? Infinity) - (b.o ?? Infinity));
    return changed;
  };
  const take = change => {
    if (busy()) { later.push(change); return; }
    refresh(() => merge(change));
  };
  const reset = full => {
    base.clear();
    boards.clear();
    state.k = [];
    state.boards = [];
    merge({ ...full, gone: [] });
    if (!state.boards.some(b => b.id === state.b)) state.b = state.boards.at(-1).id;
  };
  const push = async () => {
    clearTimeout(timer);
    if (!ready || sending) return;
    if (busy()) return queue(60);
    if (later.length) { const list = later; later = []; list.forEach(take); }
    const ops = diff();
    if (!ops.length) return;
    sending = true;
    sent = new Map();
    for (const { action, input } of ops) {
      const id = input.task || input.id;
      if (/_board$/.test(action)) continue;
      const k = state.k.find(x => x.id === id);
      sent.set(id, { ...sent.get(id), ...!input.task && structuredClone(input), fileIds: k?.f.map(f => f.id), deleted: action === 'delete_task' });
    }
    let wait = 0;
    try {
      const { results, changes } = await link.run(ops);
      down = false;
      online(true);
      if (changes) take(changes);
      const bad = results.find(r => r.error);
      if (bad) {
        console.error('dodo refused a change:', bad.error);
        const full = await link.state();
        refresh(() => { reset(full); return true; });
        failed(bad.error);
      }
    } catch { down = true; online(false); wait = 2500; }
    sent = new Map();
    sending = false;
    queue(wait);
  };
  const queue = (ms = 60) => { clearTimeout(timer); timer = setTimeout(push, ms); };
  const run = async (action, input = {}) => {
    try {
      const { results: [r], changes } = await link.run([{ action, input }], true);
      if (changes) take(changes);
      if (r.error) { failed(r.error); return null; }
      return r.result;
    } catch { online(false); return null; }
  };
  const upload = async (task, file) => {
    try {
      const body = await link.upload(task, file);
      if (body.error) return failed(body.error);
      take(body.changes);
    } catch { online(false); }
  };
  const flush = async () => { down = false; for (let i = 0; i < 100 && !down && (sending || !busy() && diff().length); i++) { await push(); await new Promise(r => setTimeout(r, 20)); } return !diff().length; };
  const open = () => new Promise((done, stop) => Promise.resolve(link.listen({
    hello: full => {
      online(true);
      if (!ready) { people(full.people); reset(full); ready = true; mods(full.mods); done(); return; }
      const alive = new Set(full.tasks.map(t => t.id));
      take({ ...full, gone: [...base.keys()].filter(id => !alive.has(id)) });
      queue();
      chats();
    },
    change: change => { if (change.chats) chats(); take(change); },
    mods: () => modded(),
    lost: () => online(false)
  })).catch(stop));
  addEventListener('beforeunload', ev => { if (ready && diff().length) { push(); ev.preventDefault(); } });
  return { open, queue, run, upload, flush };
};
