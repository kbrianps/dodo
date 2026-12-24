import { Refused, check1, createActions } from './actions.js';

export const createEngine = ({ store, send = () => {}, emit = () => {} }) => {
  const { actions, define, show } = createActions(store);
  const empty = () => ({ tasks: new Set(), boards: new Set(), gone: new Set() });
  const pack = own => own.tasks.size + own.boards.size + own.gone.size || own.people || own.chats ? { tasks: [...own.tasks].map(id => store.task(id)).filter(Boolean).map(show), boards: [...own.boards].map(store.board), gone: [...own.gone].filter(id => !store.task(id)), ...own.people && { people: store.people() }, ...own.chats && { chats: own.chats } } : null;
  const run = async (name, input, who, ctx) => {
    const action = Object.hasOwn(actions, name) && actions[name];
    if (!action) throw new Refused(`Unknown action: ${name}`);
    if (action.human && who.agent) throw new Refused('Only a person can do this');
    if (action.agent && !who.agent) throw new Refused('Only an AI agent can do this');
    check1(action.input, input);
    const own = empty(), before = new Map();
    const result = action.async || action.mod ? await action.run(input, who, own) : store.atomic(() => { if (input.id && !action.read) before.set(input.id, store.task(input.id)); return action.run(input, who, own); });
    const changes = pack(own);
    if (changes) {
      send('change', changes);
      for (const t of changes.tasks) {
        const was = before.get(t.id), end = store.board(t.board).columns.length - 1;
        emit('task', { action: name, task: t, by: who });
        if (name === 'create_task') emit('created', { task: t, by: who });
        else if (was && was.column !== t.column) { emit('moved', { task: t, from: was.column, by: who }); if (t.column === end) emit('done', { task: t, by: who }); }
      }
      for (const id of changes.gone) emit('deleted', { id, by: who });
    }
    if (ctx) { for (const k of ['tasks', 'boards', 'gone']) for (const v of own[k]) ctx[k].add(v); if (own.people) ctx.people = true; if (own.chats) ctx.chats = [...ctx.chats || [], ...own.chats]; }
    return result;
  };
  const runAll = async (ops, who) => {
    const all = empty(), results = [];
    for (const op of ops) {
      try { results.push({ result: await run(op?.action, op?.input || {}, who, all) }); }
      catch (e) { if (!(e instanceof Refused)) console.error(e); results.push({ error: e instanceof Refused ? e.message : 'dodo failed to run this action' }); }
    }
    return { results, changes: pack(all) };
  };
  const state = () => ({ boards: store.boards(), tasks: store.tasks().map(show), people: store.people() });
  return { actions, define, run, runAll, state };
};
