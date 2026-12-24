import { PT } from './seed.pt.js';

let words = {};
const say = text => words[text] ?? text;
const INKS = ['#c2571a', '#2f7d4f', '#2e6fb0', '#8a5bb5', '#b8860b', '#b23b3b', '#5c6b73'];
const STATES = { espera: 'waiting', aceita: 'working', revisar: 'review' };
const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const list = a => a.map(([text, done]) => ({ text, done: !!done }));

const people = () => [['v', say('You'), '#00707c'], ['l', 'Lívia', '#8a4b08'], ['c', 'Caio', '#4b5b9b'], ['m', 'Maria Antônia', '#7a3f63'], ['r', 'Rui', '#4d6632']];

const samples = () => {
  const BASE = [say('To do'), say('Doing'), say('Done')];
  let seq = 0;
  const task = (b, c, t, o = {}) => ({ id: 'k' + ++seq, b, c, t, ...o });
  const a = task('time', 0, say('Close the budget for the brand identity'), { g: ['g2', 'g1'], p: ['v', 'l'], s: iso(0), e: iso(0), chk: list([[say('Include taxes'), 1], [say('Check the printer\'s discount')]]), com: [{ p: 'l', t: say('The printer replied, the price dropped 8%.') }] });
  const b = task('time', 1, say('Booking app prototype'), { g: ['g3'], p: ['v', 'c'], s: iso(-3), e: iso(3), n: say('Start with the phone version.') });
  const boards = [{ id: 'eu', name: say('Personal'), team: false, cols: [...BASE], tags: [] }, { id: 'time', name: say('Tide Studio'), team: true, cols: [...BASE], tags: [{ id: 'g1', n: say('Client'), c: INKS[2] }, { id: 'g2', n: say('Finance'), c: INKS[1] }, { id: 'g3', n: 'Design', c: INKS[3] }] }];
  const tasks = [a,
    task('time', 2, say('Check the hours of the last project'), { up: a.id, p: ['v'] }),
    task('time', 2, say('Get quotes for printing the signs'), { up: a.id, p: ['l'] }),
    task('time', 0, say('Send for approval'), { up: a.id, p: ['v'], e: iso(0) }),
    task('time', 0, say('Review the contract with the São João da Barra Fishing Association'), { g: ['g1'], p: ['m'], e: iso(-1), com: [{ p: 'm', t: say('Only the deadline clause is missing.') }, { p: 'v', t: say('I will look at it this afternoon.') }] }),
    task('time', 0, say('Choose photos for the annual report'), { s: iso(2), e: iso(6), p: ['c', 'r', 'l'] }),
    task('time', 1, say('Fix the time zone error in the weekly report'), { p: ['codex'], a: { codex: 'revisar' }, g: ['g3'], n: say('Times show three hours ahead. Ask @Caio if the test covers daylight saving time.'), com: [{ p: 'v', t: say('@Claude Code find the cause and write it down here.') }, { p: 'claude', ev: 1, t: 'accepted the task' }, { p: 'claude', t: say('Cause: the date was saved without a time zone. I wrote the path in the notes. @Codex can fix it.') }, { p: 'claude', ev: 1, t: 'handed the task to Codex' }, { p: 'codex', ev: 1, t: 'accepted the task' }, { p: 'codex', t: say('Fixed, with one test for each time zone.') }, { p: 'codex', ev: 1, t: 'asked for review' }] }),
    task('time', 0, say('Change the Wi-Fi password')),
    b,
    task('time', 2, say('Search flow'), { up: b.id, p: ['c'] }),
    task('time', 1, say('Payment screen'), { up: b.id, p: ['v'], e: iso(1) }),
    task('time', 0, say('Test with five people'), { up: b.id, p: ['c', 'v'], s: iso(2), e: iso(3) }),
    task('time', 1, say('Answer the city council\'s questions'), { p: ['r'], e: iso(0), com: [{ p: 'r', t: say('I answered 6 of 9.') }] }),
    task('time', 2, say('Post the design opening'), { p: ['l'] }),
    task('time', 2, say('Update the January schedule'), { p: ['v'] }),
    task('eu', 0, say('Book the dentist'), { p: ['v'], e: iso(1) }),
    task('eu', 0, say('Buy my sister\'s present'), { p: ['v'], e: iso(0) }),
    task('eu', 2, say('Pay the building fee'), { p: ['v'] })
  ];
  return { boards, tasks };
};

export const seed = (store, lang) => {
  words = lang === 'pt' ? PT : {};
  const { boards, tasks } = samples(), at = new Date().toISOString();
  for (const [id, name, color] of people()) store.savePerson({ id, name, color });
  for (const b of boards) store.saveBoard({ id: b.id, name: b.name, team: b.team, columns: b.cols, tags: b.tags.map(t => ({ id: t.id, name: t.n, color: t.c })) });
  tasks.forEach((k, i) => store.saveTask({
    id: k.id, board: k.b, column: k.c, title: k.t, notes: k.n || '', parent: k.up || '', assignees: k.p || [], agentState: STATES[Object.values(k.a || {})[0]] || '',
    tags: k.g || [], start: k.s || '', end: k.e || '', checklist: k.chk || [], files: [], order: i + 1, updatedAt: at,
    comments: (k.com || []).map((c, n) => ({ id: `${k.id}-${n}`, author: c.p, text: c.t, event: !!c.ev, at }))
  }));
};
