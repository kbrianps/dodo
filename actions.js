import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const AGENTS = { claude: 'Claude Code', codex: 'Codex', opencode: 'OpenCode', kimi: 'Kimi', gemini: 'Gemini CLI', bot: 'Outro agente' };
export const LEASE = 30 * 60e3;
export const MAX_FILE = 10e6;
export const hashKey = key => createHash('sha256').update(key).digest('hex');

export class Refused extends Error {}
const refuse = text => { throw new Refused(text); };

const id = { type: 'string', pattern: '^[A-Za-z0-9_-]{1,64}$' };
const date = { type: 'string', pattern: '^(\\d{4}-\\d{2}-\\d{2})?$', description: 'YYYY-MM-DD, or empty for no date' };
const text = max => ({ type: 'string', maxLength: max });
const name = max => ({ type: 'string', minLength: 1, maxLength: max });
const listOf = (items, max = 200) => ({ type: 'array', items, maxItems: max });
const object = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const column = { type: ['string', 'integer'], description: 'Column name, or its position starting at 0. The last column means done.' };
const tag = object({ id, name: name(30), color: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' } }, ['id', 'name', 'color']);
const check = object({ text: name(200), done: { type: 'boolean' } }, ['text', 'done']);
const project = object({ id, name: name(60), color: tag.properties.color, end: date, done: { type: 'boolean' } }, ['id', 'name', 'color']);
const sprint = object({ id, name: name(60), start: date, end: date, done: { type: 'boolean' } }, ['id', 'name', 'start', 'end']);
const field = object({ id, name: name(40), type: { type: 'string', enum: ['text', 'number', 'date', 'select', 'check'] }, options: listOf(name(60), 50), card: { type: 'boolean' } }, ['id', 'name', 'type']);
const plan = {
  off: { ...listOf({ type: 'string', enum: ['assignees', 'start', 'end', 'tags', 'notes', 'checklist', 'subtasks', 'files', 'comments'] }), description: 'Built-in task fields hidden on this board' },
  fields: { ...listOf(field, 30), description: 'Custom task fields' },
  modules: { ...listOf({ type: 'string', enum: ['projects', 'sprints'] }), description: 'Optional modules turned on' },
  projects: listOf(project, 200), sprints: listOf(sprint, 500)
};
const fields = {
  values: { type: 'object', properties: {}, open: true, description: 'Custom field values by field id. Dates as YYYY-MM-DD. Leave a field out to clear it' },
  project: { ...text(64), description: 'Project id from get_board, or empty' }, sprint: { ...text(64), description: 'Sprint id from get_board, or empty' },
  title: name(200), notes: text(20000), column, parent: { ...text(64), description: 'Id of the parent task, or empty' },
  assignees: { ...listOf(id, 30), description: 'Ids from list_people. At most one AI agent' }, tags: { ...listOf(id, 50), description: 'Tag ids from get_board' },
  start: date, end: date, checklist: listOf(check), order: { type: 'number' }, agentState: { type: 'string', enum: ['', 'waiting', 'working', 'review'] }
};

export const check1 = (schema, value, at = 'input') => {
  const types = [schema.type].flat();
  const kind = Array.isArray(value) ? 'array' : value === null ? 'null' : Number.isInteger(value) ? 'integer' : typeof value;
  if (!types.includes(kind) && !(kind === 'integer' && types.includes('number'))) refuse(`${at} must be ${types.join(' or ')}`);
  if (schema.enum && !schema.enum.includes(value)) refuse(`${at} must be one of: ${schema.enum.map(v => v || '(empty)').join(', ')}`);
  if (kind === 'string') {
    if (value.length < (schema.minLength || 0) || !value.trim() && schema.minLength) refuse(`${at} must not be empty`);
    if (value.length > (schema.maxLength ?? Infinity)) refuse(`${at} is longer than ${schema.maxLength} characters`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) refuse(`${at} has an invalid format`);
  }
  if (kind === 'array') {
    if (value.length > (schema.maxItems ?? Infinity)) refuse(`${at} has more than ${schema.maxItems} items`);
    value.forEach((v, i) => check1(schema.items, v, `${at}[${i}]`));
  }
  if (kind === 'object') {
    for (const k of schema.required || []) if (!(k in value)) refuse(`${at}.${k} is required`);
    for (const [k, v] of Object.entries(value)) {
      if (schema.open) continue;
      if (!Object.hasOwn(schema.properties, k)) refuse(`${at}.${k} is not a known field`);
      check1(schema.properties[k], v, `${at}.${k}`);
    }
  }
};

export const createActions = store => {
  const actions = {};
  const define = (key, description, input, run, extra = {}) => {
    if (actions[key]) throw new Error(`Action ${key} already exists`);
    actions[key] = { name: key, description, input, run, ...extra };
  };
  const now = () => new Date().toISOString();
  const agentOf = t => t.assignees.find(a => AGENTS[a]);
  const holds = (t, who) => t.agentState === 'working' && agentOf(t) === who.agent;
  const expired = t => Date.parse(t.lease || 0) < Date.now();
  const boardFor = (who, key) => { const b = store.board(key); if (!b || who.agent && !who.boards.includes(key)) refuse(`Board ${key} was not found`); return b; };
  const taskFor = (who, key) => { const t = store.task(key); if (!t) refuse(`Task ${key} was not found`); boardFor(who, t.board); return t; };
  const held = (who, key) => { const t = taskFor(who, key); if (who.agent && !holds(t, who)) refuse('Accept this task before changing it'); return t; };
  const columnOf = (b, v) => {
    const i = typeof v === 'number' ? v : b.columns.findIndex(c => c.toLowerCase() === v.trim().toLowerCase());
    if (!b.columns[i]) refuse(`Column not found. Columns: ${b.columns.join(', ')}`);
    return i;
  };
  const people = () => new Set([...store.people().map(p => p.id), ...Object.keys(AGENTS)]);
  const suits = (f, v) => f.type === 'number' ? Number.isFinite(v) : f.type === 'check' ? typeof v === 'boolean' : typeof v === 'string' && v.length <= 2000 && (f.type === 'date' ? /^\d{4}-\d{2}-\d{2}$/.test(v) : f.type !== 'select' || f.options?.includes(v));
  const verify = (t, b, touched, before = {}) => {
    for (const [one, many] of [['project', 'projects'], ['sprint', 'sprints']]) if (touched[one] && !b[many].some(x => x.id === t[one])) refuse(`${one} ${t[one]} was not found`);
    if (touched.values) for (const [key, v] of Object.entries(t.values)) {
      const f = b.fields.find(x => x.id === key);
      if (!f) refuse(`Field ${key} was not found`);
      if (v !== before[key] && !suits(f, v)) refuse(`${f.name} must be ${f.type === 'select' ? 'one of: ' + f.options?.join(', ') : `a valid ${f.type}`}`);
    }
    if (touched.assignees) {
      const all = people(), odd = t.assignees.find(a => !all.has(a));
      if (odd) refuse(`Person ${odd} was not found`);
      t.assignees = [...new Set(t.assignees)];
      if (t.assignees.filter(a => AGENTS[a]).length > 1) refuse('Only one AI agent can hold a task');
    }
    if (touched.tags) { const odd = t.tags.find(g => !b.tags.some(x => x.id === g)); if (odd) refuse(`Tag ${odd} was not found`); }
    if (touched.parent && t.parent) {
      const up = store.task(t.parent);
      if (!up || up.board !== t.board || up.id === t.id) refuse('Parent task was not found on this board');
      if (up.parent || store.tasks(t.board).some(k => k.parent === t.id)) refuse('Subtasks go one level deep');
    }
    if (t.start && t.end && t.end < t.start) refuse('The end date is before the start date');
    if (!agentOf(t)) t.agentState = '';
    else if (!t.agentState) t.agentState = 'waiting';
  };
  const save = (ctx, t) => { store.saveTask({ ...t, updatedAt: now(), ...t.agentState === 'working' && { lease: new Date(Date.now() + LEASE).toISOString() } }); ctx.tasks.add(t.id); return store.task(t.id); };
  const say = (t, who, words, event = false, key) => t.comments.push({ id: key || randomUUID(), author: who.agent || who.person, text: words, event, at: now() });
  const lastOrder = b => store.tasks(b).reduce((n, t) => Math.max(n, t.order), 0) + 1;
  const show = t => { const { lease, ...rest } = t, b = store.board(t.board); return { values: {}, project: '', sprint: '', ...rest, columnName: b.columns[t.column], done: t.column === b.columns.length - 1, files: t.files.filter(f => !f.gone) }; };
  const one = object({ id }, ['id']);

  define('list_boards', 'List the boards you can see, with their columns and tags.', object({}), (_, who) => store.boards().filter(b => !who.agent || who.boards.includes(b.id)), { read: true });
  define('get_board', 'Read one board with all its tasks.', one, (i, who) => ({ ...boardFor(who, i.id), tasks: store.tasks(i.id).map(show) }), { read: true });
  define('create_board', 'Create a board. The last column always means done.', object({ id, name: name(60), columns: listOf(name(40), 12), team: { type: 'boolean' }, tags: listOf(tag, 50), ...plan }, ['name', 'columns']), (i, who, ctx) => {
    if (i.columns.length < 2) refuse('A board needs at least two columns');
    const b = { id: i.id || 'b' + randomUUID().slice(0, 8), name: i.name.trim(), team: i.team ?? false, columns: i.columns, tags: i.tags || [], ...Object.fromEntries(Object.keys(plan).map(k => [k, i[k] || []])) };
    if (store.board(b.id)) refuse(`Board ${b.id} already exists`);
    store.saveBoard(b);
    ctx.boards.add(b.id);
    return store.board(b.id);
  }, { human: true });
  define('update_board', 'Change a board. Each column may say which position it had before, so its tasks follow it.', object({ id, name: name(60), team: { type: 'boolean' }, tags: listOf(tag, 50), columns: listOf(object({ name: name(40), from: { type: 'integer' } }, ['name']), 12), ...plan }, ['id']), (i, who, ctx) => {
    const b = boardFor(who, i.id), end = b.columns.length - 1;
    if (who.agent && (i.off || i.fields || i.modules)) refuse('Only a person can change fields and modules');
    if (i.columns) {
      if (who.agent) refuse('Only a person can change columns');
      if (i.columns.length < 2) refuse('A board needs at least two columns');
      for (const t of store.tasks(b.id)) {
        const at = i.columns.findIndex(c => c.from === t.column), to = at >= 0 ? at : t.column === end ? i.columns.length - 1 : 0;
        if (to !== t.column) save(ctx, { ...t, column: to });
      }
      b.columns = i.columns.map(c => c.name);
    }
    if (i.tags) for (const t of store.tasks(b.id)) { const keep = t.tags.filter(g => i.tags.some(x => x.id === g)); if (keep.length !== t.tags.length) save(ctx, { ...t, tags: keep }); }
    for (const [one, many] of [['project', 'projects'], ['sprint', 'sprints']]) if (i[many]) for (const t of store.tasks(b.id)) if (t[one] && !i[many].some(x => x.id === t[one])) save(ctx, { ...t, [one]: '' });
    if (i.fields) for (const t of store.tasks(b.id)) { const left = Object.entries(t.values || {}).filter(([k]) => i.fields.some(f => f.id === k)); if (left.length !== Object.keys(t.values || {}).length) save(ctx, { ...t, values: Object.fromEntries(left) }); }
    const next = Object.fromEntries(Object.keys(plan).map(k => [k, i[k] ?? b[k]]));
    store.saveBoard({ ...b, ...next, name: i.name?.trim() ?? b.name, team: i.team ?? b.team, tags: i.tags ?? b.tags });
    ctx.boards.add(b.id);
    return store.board(b.id);
  });
  define('list_people', 'List the people and AI agents that can be assigned.', object({}), () => [...store.people().map(p => ({ id: p.id, name: p.name, agent: false })), ...Object.entries(AGENTS).map(([key, n]) => ({ id: key, name: n, agent: true }))], { read: true });
  define('update_person', 'Change a name or profile colour.', object({ id, name: name(40), color: tag.properties.color, avatar: { type: 'string', maxLength: 60000, pattern: '^(|dodo:[a-z.]{1,120}|data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+)$', description: 'A dodo made in the profile creator, or a small picture as a data URL. Empty shows the initial.' }, welcomed: { type: 'boolean' }, about: object({ place: text(40), work: text(40), crowd: text(40), agents: listOf(id, 20) }) }, ['id']), (i, who, ctx) => {
    const p = store.people().find(x => x.id === i.id) || refuse('Person was not found');
    store.savePerson({ ...p, ...i });
    ctx.people = true;
    return { ...p, ...i };
  }, { human: true });

  define('list_tasks', 'Search tasks. An agent looking for work should ask for forMe: true, which lists tasks waiting for it.', object({ board: id, column, assignee: id, text: text(100), tag: { ...text(64), description: 'Tag id or name' }, project: { ...text(64), description: 'Project id or name' }, sprint: { ...text(64), description: 'Sprint id or name' }, due: { type: 'string', enum: ['late', 'today', 'week', 'none'], description: 'Tasks that are not done and are late, end today, end from today to 7 days ahead, or have no end date' }, forMe: { type: 'boolean' }, open: { type: 'boolean', description: 'Only tasks that are not done' } }), (i, who) => {
    const want = i.text?.trim().toLowerCase(), day = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
    const today = day(0), week = day(7), due = { late: e => e && e < today, today: e => e === today, week: e => e >= today && e <= week, none: e => !e }[i.due];
    const boards = i.board ? [boardFor(who, i.board)] : actions.list_boards.run({}, who);
    return boards.flatMap(b => {
      const at = i.column === undefined ? -1 : i.board ? columnOf(b, i.column) : b.columns.findIndex((c, n) => n === i.column || c === i.column);
      if (i.column !== undefined && at < 0) return [];
      const tag = i.tag && b.tags.find(g => g.id === i.tag || g.name.toLowerCase() === i.tag.trim().toLowerCase());
      if (i.tag && !tag) return [];
      const pick = (list, v) => v && list.find(x => x.id === v || x.name.toLowerCase() === v.trim().toLowerCase()), project = pick(b.projects, i.project), sprint = pick(b.sprints, i.sprint);
      if (i.project && !project || i.sprint && !sprint) return [];
      return store.tasks(b.id).filter(t => (!project || t.project === project.id) && (!sprint || t.sprint === sprint.id) && (!tag || t.tags.includes(tag.id)) && (!due || t.column < b.columns.length - 1 && due(t.end)) && (at < 0 || t.column === at) && (!i.assignee || t.assignees.includes(i.assignee)) && (!i.open || t.column < b.columns.length - 1)
        && (!want || `${t.title} ${t.notes}`.toLowerCase().includes(want))
        && (!i.forMe || (who.agent ? t.column < b.columns.length - 1 && agentOf(t) === who.agent && (t.agentState === 'waiting' || t.agentState === 'working') : t.assignees.includes(who.person))));
    }).map(show);
  }, { read: true });
  define('get_task', 'Read one task with its subtasks, comments, checklist and attachments.', one, (i, who) => { const t = taskFor(who, i.id); return { ...show(t), subtasks: store.tasks(t.board).filter(k => k.parent === t.id).map(show) }; }, { read: true });
  define('create_task', 'Create a task or, with parent, a subtask.', object({ id, board: id, ...fields }, ['board', 'title']), (i, who, ctx) => {
    const b = boardFor(who, i.board), old = i.id && store.task(i.id, 1);
    if (i.id && store.task(i.id)) refuse(`Task ${i.id} already exists`);
    if (old) {
      if (old.board !== i.board) refuse(`Task ${i.id} already exists`);
      return save(ctx, { ...old, order: i.order ?? old.order, column: i.column === undefined ? old.column : columnOf(b, i.column) });
    }
    const t = { id: i.id || 'k' + randomUUID().slice(0, 12), title: '', notes: '', parent: '', assignees: [], agentState: '', tags: [], start: '', end: '', checklist: [], files: [], comments: [], order: lastOrder(b.id), ...i, column: columnOf(b, i.column ?? 0) };
    if (who.agent) t.agentState = '';
    verify(t, b, i);
    return show(save(ctx, t));
  });
  define('update_task', 'Change any field of a task. An AI agent must accept the task first.', object({ id, ...fields }, ['id']), (i, who, ctx) => {
    const t = held(who, i.id), b = store.board(t.board), was = t.column, before = t.values, bot = agentOf(t);
    if (who.agent && (i.agentState !== undefined || i.assignees && agentOf(i) !== who.agent)) refuse('Use hand_over or request_review to change who holds the task');
    Object.assign(t, i, { column: i.column === undefined ? t.column : columnOf(b, i.column) });
    if (who.agent && t.column === b.columns.length - 1 && t.column !== was) refuse('Use request_review. A person approves the task as done');
    if (agentOf(t) !== bot && i.agentState === undefined) t.agentState = agentOf(t) ? 'waiting' : '';
    verify(t, b, i, before);
    if (who.agent && t.column !== was) say(t, who, `moved to ${b.columns[t.column]}`, true);
    return show(save(ctx, t));
  });
  define('duplicate_task', 'Copy a task and its subtasks, without comments.', one, (i, who, ctx) => {
    const t = taskFor(who, i.id), all = store.tasks(t.board), next = all.find(k => k.order > t.order && !k.parent === !t.parent);
    const copy = (k, up, order) => show(save(ctx, { ...k, id: 'k' + randomUUID().slice(0, 12), parent: up, order, comments: [], lease: undefined, agentState: agentOf(k) ? 'waiting' : '' }));
    const twin = copy(t, t.parent, next ? (t.order + next.order) / 2 : t.order + 1);
    for (const k of all) if (k.parent === t.id) copy(k, twin.id, k.order);
    return twin;
  }, { human: true });
  define('delete_task', 'Delete a task and its subtasks. Creating a task with the same id brings it back.', one, (i, who, ctx) => {
    const t = store.task(i.id);
    if (!t) return { deleted: 0 };
    const all = [t, ...store.tasks(t.board).filter(k => k.parent === t.id)];
    for (const k of all) { store.saveTask(k, 1); ctx.gone.add(k.id); ctx.tasks.delete(k.id); }
    return { deleted: all.length };
  }, { human: true });
  define('comment', 'Write a comment. Mention people and agents with @ and their name.', object({ task: id, text: name(5000), id }, ['task', 'text']), (i, who, ctx) => {
    const t = taskFor(who, i.task);
    if (i.id && t.comments.some(c => c.id === i.id)) return show(t);
    say(t, who, i.text.trim(), false, i.id);
    return show(save(ctx, t));
  });

  define('attach_file', 'Attach a file, sent as base64. Up to 10 MB.', object({ task: id, name: name(200), type: text(100), base64: text(14e6) }, ['task', 'name', 'base64']), async (i, who, ctx) => {
    const t = held(who, i.task), bytes = Buffer.from(i.base64, 'base64');
    if (!bytes.length || bytes.length > MAX_FILE) refuse('The file is empty or larger than 10 MB');
    const f = { id: randomUUID(), name: i.name, size: bytes.length, type: i.type || 'application/octet-stream' };
    await Bun.write(join(store.files, f.id), bytes);
    const fresh = held(who, i.task);
    fresh.files.push(f);
    save(ctx, fresh);
    return f;
  }, { async: true });
  define('read_file', 'Read an attachment. Text comes as text, anything else as base64.', object({ task: id, file: id }, ['task', 'file']), async (i, who) => {
    const f = taskFor(who, i.task).files.find(x => x.id === i.file && !x.gone), path = f && join(store.files, f.id);
    if (!f || !existsSync(path)) refuse('Attachment was not found');
    const bytes = Buffer.from(await Bun.file(path).arrayBuffer());
    return /^text\/|json|xml/.test(f.type) ? { ...f, text: bytes.toString() } : { ...f, base64: bytes.toString('base64') };
  }, { read: true, async: true });
  const mark = gone => (i, who, ctx) => {
    const t = held(who, i.task), f = t.files.find(x => x.id === i.file) || refuse('Attachment was not found');
    f.gone = gone;
    return show(save(ctx, t));
  };
  define('remove_file', 'Remove an attachment. restore_file brings it back.', object({ task: id, file: id }, ['task', 'file']), mark(true));
  define('restore_file', 'Bring back a removed attachment.', object({ task: id, file: id }, ['task', 'file']), mark(false));

  define('accept_task', 'Accept a task before working on it. Only one agent can hold a task. A hold ends after 30 minutes without activity.', one, (i, who, ctx) => {
    const t = taskFor(who, i.id), bot = agentOf(t), b = store.board(t.board);
    if (t.column === b.columns.length - 1) refuse('This task is already done');
    if (t.agentState === 'working' && !expired(t)) refuse(`${AGENTS[bot]} already accepted this task`);
    if (t.agentState === 'review') refuse('This task is waiting for a person to review it');
    if (bot && bot !== who.agent && t.agentState !== 'working') refuse(`This task is assigned to ${AGENTS[bot]}`);
    t.assignees = [...t.assignees.filter(a => !AGENTS[a]), who.agent];
    t.agentState = 'working';
    say(t, who, 'accepted the task', true);
    return show(save(ctx, t));
  }, { agent: true });
  define('hand_over', 'Pass a task you hold to another AI agent. Write a note with what it needs to know.', object({ id, to: { type: 'string', enum: Object.keys(AGENTS) }, note: text(5000) }, ['id', 'to']), (i, who, ctx) => {
    const t = held(who, i.id);
    if (i.to === who.agent) refuse('You already hold this task');
    if (i.note?.trim()) say(t, who, i.note.trim());
    say(t, who, `handed the task to ${AGENTS[i.to]}`, true);
    t.assignees = [...t.assignees.filter(a => !AGENTS[a]), i.to];
    t.agentState = 'waiting';
    return show(save(ctx, t));
  }, { agent: true });
  define('request_review', 'Say the work is ready. A person then approves it or sends it back.', object({ id, note: text(5000) }, ['id']), (i, who, ctx) => {
    const t = held(who, i.id);
    if (i.note?.trim()) say(t, who, i.note.trim());
    say(t, who, 'asked for review', true);
    t.agentState = 'review';
    return show(save(ctx, t));
  }, { agent: true });
  const review = (words, apply) => (i, who, ctx) => {
    const t = taskFor(who, i.id);
    if (t.agentState !== 'review') refuse('This task is not waiting for review');
    say(t, who, `${words} ${AGENTS[agentOf(t)]}`, true);
    apply(t);
    return show(save(ctx, t));
  };
  define('approve_task', 'Approve the work of an AI agent and mark the task as done.', one, review('aprovou o trabalho de', t => { t.column = store.board(t.board).columns.length - 1; t.agentState = 'waiting'; }), { human: true });
  define('send_back', 'Send a reviewed task back to its AI agent.', one, review('devolveu para', t => { t.agentState = 'waiting'; }), { human: true });

  const chatFor = (who, key) => { const c = store.chat(key); if (!c || c.person !== who.person) refuse(`Conversation ${key} was not found`); return c; };
  define('list_chats', 'List your conversations with dodo, newest first.', object({}), (_, who) => store.chats(who.person).map(({ messages, ...c }) => c), { read: true, human: true });
  define('get_chat', 'Read one conversation with dodo.', one, (i, who) => { const { person, gone, ...c } = chatFor(who, i.id); if (gone) refuse(`Conversation ${i.id} was not found`); return c; }, { read: true, human: true });
  define('send_message', 'Write to dodo. An id that does not exist yet starts a conversation, named after its first message.', object({ id, message: id, text: name(5000) }, ['id', 'text']), (i, who, ctx) => {
    const c = store.chat(i.id) ? chatFor(who, i.id) : { id: i.id, person: who.person, title: i.text.trim().replace(/\s+/g, ' ').slice(0, 80), messages: [] };
    const message = { id: i.message || randomUUID(), author: who.person, text: i.text.trim(), at: now() };
    if (!c.messages.some(m => m.id === message.id)) c.messages.push(message);
    store.saveChat({ ...c, at: message.at, gone: 0 });
    ctx.chats = [c.id];
    return message;
  }, { human: true });
  const hide = gone => (i, who, ctx) => { store.saveChat({ ...chatFor(who, i.id), gone }); ctx.chats = [i.id]; return { id: i.id }; };
  define('delete_chat', 'Delete a conversation with dodo.', one, hide(1), { human: true });
  define('restore_chat', 'Bring back a deleted conversation.', one, hide(0), { human: true });

  define('list_agents', 'List connected AI agents.', object({}), () => store.agents(), { read: true, human: true });
  define('connect_agent', 'Create the access key of an AI agent. The key is shown once and replaces the previous one.', object({ kind: { type: 'string', enum: Object.keys(AGENTS) }, boards: listOf(id) }, ['kind', 'boards']), (i, who) => {
    i.boards.forEach(b => boardFor(who, b));
    const key = 'dodo_' + randomBytes(24).toString('base64url');
    store.saveAgent(i.kind, hashKey(key), i.boards);
    return { key };
  }, { human: true });
  define('update_agent', 'Choose which boards an AI agent can use.', object({ kind: { type: 'string', enum: Object.keys(AGENTS) }, boards: listOf(id) }, ['kind', 'boards']), i => { if (!store.limitAgent(i.kind, i.boards)) refuse('This agent is not connected'); return store.agents(); }, { human: true });
  define('disconnect_agent', 'Revoke the access key of an AI agent.', object({ kind: { type: 'string', enum: Object.keys(AGENTS) } }, ['kind']), i => { store.dropAgent(i.kind); return store.agents(); }, { human: true });

  return { actions, define, show };
};
