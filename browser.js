import { check1, Refused } from './actions.js';
import { createEngine } from './engine.js';
import { seed } from './seed.js';

const TABLES = ['boards', 'tasks', 'people', 'chats'];
const me = { person: 'v' };
const settle = request => new Promise((ok, no) => { request.onsuccess = () => ok(request.result); request.onerror = () => no(request.error); });
const ended = tx => new Promise((ok, no) => { tx.oncomplete = ok; tx.onabort = tx.onerror = () => no(tx.error || new Error('Not saved')); });
const encode = async blob => { const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); }); return url.slice(url.indexOf(',') + 1); };
const decode = text => { try { return Uint8Array.from(atob(text), c => c.charCodeAt(0)); } catch { throw new Refused('The file could not be read'); } };
const IMAGE = /^image\/(png|jpeg|gif|webp)$/;

export const connect = async ({ lang }) => {
  const opening = indexedDB.open('dodo', 1);
  opening.onupgradeneeded = () => { opening.result.createObjectStore('rows'); opening.result.createObjectStore('files'); };
  const db = await settle(opening);
  const tabs = new BroadcastChannel('dodo'), files = new Map(), urls = new Map();
  let tables, meta, dirty, asked = false;

  const load = async () => {
    const tx = db.transaction('rows'), rows = tx.objectStore('rows'), [keys, values] = await Promise.all([settle(rows.getAllKeys()), settle(rows.getAll())]);
    tables = Object.fromEntries(TABLES.map(t => [t, new Map()]));
    meta = { rev: 0, n: 0 };
    dirty = new Set();
    keys.map((key, i) => [key, values[i]]).sort((a, b) => (a[1].n || 0) - (b[1].n || 0)).forEach(([key, value]) => {
      if (key === 'meta') meta = value;
      else { const at = key.indexOf('/'); tables[key.slice(0, at)].set(key.slice(at + 1), value); }
    });
  };
  const loadFiles = async () => {
    const store = db.transaction('files').objectStore('files'), keys = await settle(store.getAllKeys());
    for (const key of keys) if (!files.has(key)) files.set(key, await settle(db.transaction('files').objectStore('files').get(key)));
  };
  const put = (table, id, row) => { tables[table].set(id, { ...row, n: tables[table].get(id)?.n ?? ++meta.n }); dirty.add(`${table}/${id}`); };
  const commit = async (added = [], clear = false) => {
    const tx = db.transaction(['rows', 'files'], 'readwrite'), rows = tx.objectStore('rows'), done = ended(tx);
    if (clear) { rows.clear(); tx.objectStore('files').clear(); }
    for (const key of dirty) { const at = key.indexOf('/'); rows.put(tables[key.slice(0, at)].get(key.slice(at + 1)), key); }
    rows.put(meta, 'meta');
    for (const [id, blob] of added) tx.objectStore('files').put(blob, id);
    await done;
    dirty.clear();
  };

  const rows = table => [...tables[table]].map(([id, row]) => ({ id, ...row }));
  const read = row => row && { ...JSON.parse(row.doc), rev: row.rev };
  const plan = b => b && { off: [], fields: [], modules: [], projects: [], sprints: [], ...b };
  let fresh = [];
  const store = {
    atomic: fn => {
      const kept = [Object.fromEntries(TABLES.map(t => [t, new Map(tables[t])])), { ...meta }, new Set(dirty)];
      try { return fn(); } catch (error) { [tables, meta, dirty] = kept; throw error; }
    },
    boards: () => rows('boards').map(read).map(plan),
    board: id => plan(read(tables.boards.get(id))),
    saveBoard: ({ rev, ...doc }) => put('boards', doc.id, { rev: ++meta.rev, doc: JSON.stringify(doc) }),
    tasks: board => rows('tasks').filter(r => !r.gone && (!board || r.board === board)).map(read).sort((a, b) => a.order - b.order),
    task: (id, gone = 0) => { const r = tables.tasks.get(id); return r && r.gone === gone ? read(r) : undefined; },
    saveTask: ({ rev, ...doc }, gone = 0) => put('tasks', doc.id, { board: doc.board, gone, rev: ++meta.rev, doc: JSON.stringify(doc) }),
    people: () => rows('people').map(r => JSON.parse(r.doc)),
    savePerson: p => { meta.rev++; put('people', p.id, { doc: JSON.stringify(p) }); },
    chats: person => rows('chats').filter(r => r.person === person && !r.gone).sort((a, b) => a.at < b.at ? 1 : -1).map(r => ({ ...JSON.parse(r.doc), id: r.id, at: r.at })),
    chat: id => { const r = tables.chats.get(id); return r && { ...JSON.parse(r.doc), id, at: r.at, person: r.person, gone: r.gone }; },
    saveChat: ({ id, person, at, gone = 0, ...doc }) => { meta.rev++; put('chats', id, { person, at, gone, doc: JSON.stringify(doc) }); },
    agents: () => [],
    newKey: () => { throw new Refused('AI agents need dodo running on a computer'); },
    decode,
    writeFile: (id, bytes) => { fresh.push([id, new Blob([bytes])]); },
    readFile: async id => files.has(id) ? new Uint8Array(await files.get(id).arrayBuffer()) : null
  };
  const engine = createEngine({ store });

  const plant = async () => {
    const { rev } = meta;
    tables = Object.fromEntries(TABLES.map(t => [t, new Map()]));
    dirty = new Set();
    seed(store, lang);
    meta = { ...meta, rev: Math.max(meta.rev, rev) + 1, lang };
    meta.fresh = meta.rev;
    await commit([], true);
  };
  const turn = job => navigator.locks.request('dodo', async () => {
    const live = await settle(db.transaction('rows').objectStore('rows').get('meta'));
    if (!meta || live?.rev !== meta.rev) await load();
    return job();
  });
  await turn(async () => { if (!tables.boards.size || meta.fresh === meta.rev && meta.lang !== lang) await plant(); });
  await loadFiles();

  const runAll = ops => turn(async () => {
    fresh = [];
    const { rev } = meta, out = await engine.runAll(ops, me);
    if (meta.rev === rev) return out;
    try { await commit(fresh); } catch (error) {
      console.error(error);
      meta = null;
      return { results: ops.map(() => ({ error: 'The browser could not save' })), changes: null };
    }
    for (const [id, blob] of fresh) files.set(id, blob);
    if (out.changes) tabs.postMessage(out.changes);
    if (!asked) { asked = true; navigator.storage?.persist?.(); }
    return out;
  });
  const state = () => turn(() => engine.state());

  const backup = () => turn(async () => {
    await loadFiles();
    const { schema, ...data } = { schema: 1, ...engine.state(), chats: rows('chats').map(r => ({ id: r.id, at: r.at, gone: r.gone, ...JSON.parse(r.doc) })) };
    const used = data.tasks.flatMap(t => t.files.map(f => f.id));
    return new Blob([JSON.stringify({ dodo: schema, ...data, files: Object.fromEntries(await Promise.all(used.filter(id => files.has(id)).map(async id => [id, await encode(files.get(id))]))) })], { type: 'application/json' });
  });
  const restore = async file => {
    const copy = JSON.parse(await file.text());
    if (copy.dodo !== 1) throw new Refused('This is not a copy of dodo');
    const id = { type: 'string', pattern: '^[A-Za-z0-9_-]{1,64}$' }, text = { type: 'string', maxLength: 20000 }, only = (schema, value, at) => { const known = Object.fromEntries(Object.entries(value).filter(([k]) => Object.hasOwn(schema.properties, k))); check1(schema, known, at); return known; };
    const shape = (properties, required) => ({ type: 'object', properties, required, additionalProperties: false }), { create_board, create_task, update_person } = engine.actions;
    const comment = shape({ id, author: id, text, event: { type: 'boolean' }, at: text }, ['id', 'author', 'text', 'at']), attachment = shape({ id, name: text, size: { type: 'number' }, type: text }, ['id', 'name', 'size', 'type']), message = shape({ id, author: id, text, at: text }, ['id', 'author', 'text', 'at']);
    const boards = copy.boards.map(b => only({ ...create_board.input, required: ['id', 'name', 'columns'] }, b, 'board'));
    const tasks = copy.tasks.map(t => ({ notes: '', parent: '', assignees: [], agentState: '', tags: [], start: '', end: '', checklist: [], order: 1, column: 0, values: {}, project: '', sprint: '', ...only({ ...create_task.input, required: ['id', 'board', 'title'] }, t, 'task'), updatedAt: String(t.updatedAt), comments: t.comments.map(c => only(comment, c, 'comment')), files: t.files.map(f => only(attachment, f, 'file')) }));
    const people = copy.people.map(p => only({ ...update_person.input, required: ['id', 'name', 'color'] }, p, 'person'));
    const chats = copy.chats.map(c => ({ ...only(shape({ id, title: text, at: text }, ['id', 'title', 'at']), c, 'chat'), gone: c.gone ? 1 : 0, person: 'v', messages: c.messages.map(m => only(message, m, 'message')) }));
    if (!boards.length || !people.some(p => p.id === 'v') || tasks.some(t => !Number.isInteger(t.column) || !boards.find(b => b.id === t.board)?.columns[t.column])) throw new Refused('This copy is incomplete');
    const blobs = tasks.flatMap(t => t.files).filter(f => Object.hasOwn(copy.files, f.id)).map(f => [f.id, new Blob([decode(copy.files[f.id])])]);
    await turn(async () => {
      tables = Object.fromEntries(TABLES.map(t => [t, new Map()]));
      dirty = new Set();
      boards.forEach(store.saveBoard);
      tasks.forEach(t => store.saveTask(t));
      people.forEach(store.savePerson);
      chats.forEach(store.saveChat);
      delete meta.fresh;
      try { await commit(blobs, true); } catch (error) { meta = null; throw error; }
    });
    tabs.postMessage('reload');
  };

  const mods = await fetch('./mods/list.json').then(r => r.json()).catch(() => []);
  return {
    browser: true, state, backup, restore,
    run: runAll,
    listen: async ({ hello, change }) => {
      tabs.onmessage = async ({ data }) => { if (data === 'reload') return location.reload(); await loadFiles(); change(data); };
      hello({ ...await state(), mods });
    },
    upload: async (task, file) => {
      const { results: [r], changes } = await runAll([{ action: 'attach_file', input: { task, name: file.name, type: file.type, base64: await encode(file) } }]);
      return { ...r, changes };
    },
    fileUrl: (task, f) => {
      if (!urls.has(f.id) && files.has(f.id)) urls.set(f.id, URL.createObjectURL(new Blob([files.get(f.id)], { type: IMAGE.test(f.type) ? f.type : 'application/octet-stream' })));
      return urls.get(f.id) || '#';
    }
  };
};
