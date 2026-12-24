import { Database } from 'bun:sqlite';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { seed } from './seed.js';

export const hashKey = key => createHash('sha256').update(key).digest('hex');

export const openDb = dir => {
  const files = join(dir, 'files');
  mkdirSync(files, { recursive: true });
  const db = new Database(join(dir, 'dodo.sqlite'), { create: true, strict: true });
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000');
  db.exec(`CREATE TABLE IF NOT EXISTS boards (id TEXT PRIMARY KEY, rev INTEGER, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, board TEXT NOT NULL, rev INTEGER, gone INTEGER NOT NULL DEFAULT 0, doc TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS tasks_board ON tasks (board, gone);
    CREATE TABLE IF NOT EXISTS people (id TEXT PRIMARY KEY, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, person TEXT NOT NULL, at TEXT NOT NULL, gone INTEGER NOT NULL DEFAULT 0, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS agents (kind TEXT PRIMARY KEY, hash TEXT NOT NULL UNIQUE, boards TEXT NOT NULL, seen TEXT);
    CREATE TABLE IF NOT EXISTS mod_data (mod TEXT, key TEXT, value TEXT, PRIMARY KEY (mod, key));
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value INTEGER)`);
  const read = row => row && { ...JSON.parse(row.doc), id: row.id, rev: row.rev };
  const plan = b => b && { off: [], fields: [], modules: [], projects: [], sprints: [], ...b };
  const store = {
    db, files,
    atomic: fn => db.transaction(fn).immediate(),
    decode: text => Buffer.from(text, 'base64'),
    encode: bytes => Buffer.from(bytes).toString('base64'),
    writeFile: (id, bytes) => Bun.write(join(files, id), bytes),
    readFile: async id => existsSync(join(files, id)) ? new Uint8Array(await Bun.file(join(files, id)).arrayBuffer()) : null,
    newKey: () => 'dodo_' + randomBytes(24).toString('base64url'),
    rev: () => db.query("INSERT INTO meta VALUES ('rev', 1) ON CONFLICT (key) DO UPDATE SET value = value + 1 RETURNING value").get().value,
    boards: () => db.query('SELECT * FROM boards ORDER BY rowid').all().map(read).map(plan),
    board: id => plan(read(db.query('SELECT * FROM boards WHERE id = ?').get(id))),
    saveBoard: ({ rev, ...doc }) => db.query('INSERT INTO boards VALUES ($id, $rev, $doc) ON CONFLICT (id) DO UPDATE SET rev = $rev, doc = $doc').run({ id: doc.id, rev: store.rev(), doc: JSON.stringify(doc) }),
    tasks: board => (board ? db.query('SELECT * FROM tasks WHERE gone = 0 AND board = ?').all(board) : db.query('SELECT * FROM tasks WHERE gone = 0').all()).map(read).sort((a, b) => a.order - b.order),
    task: (id, gone = 0) => read(db.query('SELECT * FROM tasks WHERE id = ? AND gone = ?').get(id, gone)),
    saveTask: ({ rev, ...doc }, gone = 0) => db.query('INSERT INTO tasks VALUES ($id, $board, $rev, $gone, $doc) ON CONFLICT (id) DO UPDATE SET board = $board, rev = $rev, gone = $gone, doc = $doc').run({ id: doc.id, board: doc.board, rev: store.rev(), gone, doc: JSON.stringify(doc) }),
    people: () => db.query('SELECT * FROM people ORDER BY rowid').all().map(r => JSON.parse(r.doc)),
    savePerson: p => db.query('INSERT INTO people VALUES ($id, $doc) ON CONFLICT (id) DO UPDATE SET doc = $doc').run({ id: p.id, doc: JSON.stringify(p) }),
    chats: person => db.query('SELECT id, at, doc FROM chats WHERE person = ? AND gone = 0 ORDER BY at DESC').all(person).map(r => ({ ...JSON.parse(r.doc), id: r.id, at: r.at })),
    chat: id => { const r = db.query('SELECT * FROM chats WHERE id = ?').get(id); return r && { ...JSON.parse(r.doc), id: r.id, at: r.at, person: r.person, gone: r.gone }; },
    saveChat: ({ id, person, at, gone = 0, ...doc }) => db.query('INSERT INTO chats VALUES ($id, $person, $at, $gone, $doc) ON CONFLICT (id) DO UPDATE SET at = $at, gone = $gone, doc = $doc').run({ id, person, at, gone, doc: JSON.stringify(doc) }),
    agents: () => db.query('SELECT kind, boards, seen FROM agents').all().map(a => ({ ...a, boards: JSON.parse(a.boards) })),
    agentByHash: hash => { const a = db.query('SELECT kind, boards FROM agents WHERE hash = ?').get(hash); return a && { kind: a.kind, boards: JSON.parse(a.boards) }; },
    saveAgent: (kind, key, boards) => db.query('INSERT INTO agents VALUES ($kind, $hash, $boards, NULL) ON CONFLICT (kind) DO UPDATE SET hash = $hash, boards = $boards').run({ kind, hash: hashKey(key), boards: JSON.stringify(boards) }),
    limitAgent: (kind, boards) => db.query('UPDATE agents SET boards = $boards WHERE kind = $kind').run({ kind, boards: JSON.stringify(boards) }).changes,
    seeAgent: kind => db.query('UPDATE agents SET seen = $seen WHERE kind = $kind').run({ kind, seen: new Date().toISOString() }),
    dropAgent: kind => db.query('DELETE FROM agents WHERE kind = ?').run(kind),
    modData: mod => ({
      get: key => { const r = db.query('SELECT value FROM mod_data WHERE mod = ? AND key = ?').get(mod, key); return r ? JSON.parse(r.value) : undefined; },
      set: (key, value) => { db.query('INSERT INTO mod_data VALUES ($mod, $key, $value) ON CONFLICT (mod, key) DO UPDATE SET value = $value').run({ mod, key, value: JSON.stringify(value) }); }
    })
  };
  if (!store.boards().length) db.transaction(() => seed(store, process.env.DODO_LANG))();
  return store;
};
