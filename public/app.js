import { apple, copied, copyDue, install as installApp, installed, installer, lastCopy, later, offline } from './keep.js';
import { createSync, newId, server } from './sync.js';
import { plan as cooing, speak, mourn } from './voice.js';
import { drop as feathers } from './feathers.js';
import { HOLIDAYS } from './holidays.js';
import { TABS, PRESETS, partsOf, pack, unpack, random, move, paint as portrait } from './avatar.js';
import { t as tr, translate, lang, locale, LANGS } from './i18n.js';
const { GROUPS, HELP } = await import(`./help.${lang}.js`);
import { slug, template, request } from './modkit.js';
import { createWelcome } from './welcome.js';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const LOCAL = root.dataset.store === 'browser';
const REPO = 'https://github.com/kbrianps/dodo';
if (LOCAL) for (const h of HELP) {
  if (h.id === 'dados') h.x = tr('Only in this browser, on this device. Nothing goes to a server. Clearing the data of this site erases everything, so download a copy now and then in Settings, Your data.');
  if (h.id === 'agentes' || h.id === 'criarmod') h.x += ' ' + tr('This needs dodo running on a computer.');
}
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const less = matchMedia('(prefers-reduced-motion:reduce)');
let prefs = { name: '', color: '#00707c', motion: true, voice: true, alerts: false, feathers: true, words: true, holidays: true, mods: {} };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem('dodo-prefs')) }; } catch {}
prefs.mods ||= {};
for (const k of ['feathers', 'words']) if (prefs.mods[k] === false) { prefs[k] = false; delete prefs.mods[k]; }
addEventListener('keydown', ev => { if (/^(Tab|Arrow|Home$|End$)/.test(ev.key) && !(ev.key !== 'Tab' && ev.target.closest?.('input,textarea') && !ev.target.closest('.menu'))) root.setAttribute('data-keys', ''); }, true);
addEventListener('pointerdown', () => root.removeAttribute('data-keys'), true);
const calm = { get matches() { return less.matches || !prefs.motion || root.dataset.look === 'serio'; } };
const mods = [], hooks = [], words = [], commands = [], pages = [], decor = [];
const WORDS = { done: 'Dodone', undone: 'Undodone', all: tr('All dodone.') };
let page = null, mounted = null, leave = null;
const active = id => { const m = mods.find(x => x.id === id); return (prefs.mods[id] ?? !m?.off) && !m?.error; };
const quiet = () => root.dataset.look === 'serio' || !!TONES[tone]?.[2]?.quiet;
const sober = s => quiet() ? lang === 'pt' ? s.replaceAll('dodô', 'assistente') : s.replace(/\b(t)he dodo\b/gi, '$1he assistant') : s;
const word = (key, plain) => (!quiet() && (words.find(w => active(w.mod) && w.map[key])?.map[key] || prefs.words && WORDS[key])) || plain;
const broke = (id, error) => { const m = mods.find(x => x.id === id); m.error = String(error?.message || error); console.error(`Mod ${id} was turned off:`, error); toast(tr('The mod {name} failed and was turned off', { name: m.name })); };
const fire = (event, detail) => { for (const h of hooks) if (h.event === event && active(h.mod)) try { h.fn(detail); } catch (error) { broke(h.mod, error); } };
const shed = (x, y, n) => { if (prefs.feathers && !calm.matches) feathers(x, y, n, TONES[hue()]?.[2]?.colors, HOLIDAYS[feast()]?.shape); };
const LOOKS = {
  discreto: { name: tr('Quiet'), about: tr('Mostly text and space, with short, quick motion.'), ms: 170, ease: 'cubic-bezier(.2,.8,.2,1)', tilt: 0 },
  equilibrado: { name: tr('Balanced'), about: tr('Neutral base, colour only on actions, and buttons that press down. Clearing the board drops feathers.'), ms: 330, ease: 'cubic-bezier(.3,1.35,.5,1)', tilt: 1.6 },
  brincalhao: { name: tr('Playful'), about: tr('Colour all over, big shapes and bouncy springs. Every finished task drops feathers.'), ms: 480, ease: 'cubic-bezier(.3,1.75,.45,1)', tilt: 4 },
  serio: { name: tr('Serious'), about: tr('No mascot, sounds or jokes. Sober colours and minimal motion.'), ms: 140, ease: 'ease-out', tilt: 0 }
};
const PEOPLE = { v: [tr('You'), '#00707c'] };
const BOT = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13v1.5M15 13v1.5M1.5 12.5v3M22.5 12.5v3"/><circle cx="12" cy="3.5" r="1"/></svg>`;
const AGENTS = {
  claude: ['Claude Code', '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"></path></svg>`],
  codex: ['Codex', '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path clip-rule="evenodd" d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393zm5.446 6.24a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z"></path></svg>`],
  opencode: ['OpenCode', '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="M16 6H8v12h8V6zm4 16H4V2h16v20z"></path></svg>`],
  kimi: ['Kimi', '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z"></path><path d="M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z"></path></svg>`],
  gemini: ['Gemini CLI', '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="M16.793 10.358v3.867L7.236 18.82v-2.8l7.751-3.728-7.75-3.728V5.763l9.556 4.595z"></path><path clip-rule="evenodd" d="M19.608 0A4.392 4.392 0 0124 4.392v15.216A4.392 4.392 0 0119.608 24H4.392A4.392 4.392 0 010 19.608V4.392A4.392 4.392 0 014.392 0h15.216zM4.26 1.444A2.816 2.816 0 001.444 4.26v15.48a2.816 2.816 0 002.816 2.816h15.48a2.816 2.816 0 002.816-2.816V4.26a2.816 2.816 0 00-2.816-2.816H4.26z"></path></svg>`],
  bot: [tr('Another agent'), '', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13v1.5M15 13v1.5M1.5 12.5v3M22.5 12.5v3"/><circle cx="12" cy="3.5" r="1"/></svg>`]
};
Object.assign(PEOPLE, AGENTS);
const STATES = { espera: tr('Waiting to accept'), aceita: tr('Working'), revisar: tr('Needs review') };
const applyPrefs = () => { PEOPLE.v = [prefs.name.trim() || tr('You'), prefs.color, prefs.avatar || '']; root.toggleAttribute('data-still', !prefs.motion); if (!prefs.motion) $('logo').classList.remove('shut'); };
applyPrefs();
const tip = id => { const h = HELP.find(x => x.id === id); return `<button type="button" class="tip" data-tip="${id}" aria-label="${tr('Help: ')}${sober(h.t)}">?</button>`; };
const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const away = s => Math.round((new Date(s + 'T12:00') - new Date(iso(0) + 'T12:00')) / 864e5);
const task = (b, c, t, o = {}) => ({ id: newId('k'), b, c, t, up: '', p: [], g: [], a: {}, f: [], s: '', e: '', chk: [], com: [], n: '', v: {}, j: '', r: '', ...o });
const list = a => a.map(([t, d]) => ({ t, d: !!d }));
const INKS = ['#c2571a', '#2f7d4f', '#2e6fb0', '#8a5bb5', '#b8860b', '#b23b3b', '#5c6b73'];
const BASE = [tr('To do'), tr('Doing'), tr('Done')];
const EXAMPLES = {
  branco: { name: tr('Blank'), cols: BASE, k: [] },
  lancamento: { name: tr('Product launch'), cols: [tr('Ideas'), tr('Planned'), tr('Producing'), tr('Review'), tr('Launched')], k: [
    [0, tr('Short video of real use')], [1, tr('Write the sales page'), { e: iso(5), chk: list([[tr('Title and promise')], [tr('Common questions')], [tr('Price')]]) }], [2, tr('Photograph the product'), { s: iso(-1), e: iso(2) }], [3, tr('Review the announcement email'), { e: iso(1) }], [4, tr('Set the launch date')]] },
  conteudo: { name: tr('Content calendar'), cols: [tr('Topics'), tr('Writing'), tr('Reviewing'), tr('Published')], k: [
    [0, tr('Interview with a long-time client')], [0, tr('Five common beginner mistakes')], [1, tr('Behind the scenes at the workshop'), { e: iso(3) }], [2, tr('Wood care guide'), { e: iso(1) }], [3, tr('Year in review')]] },
  contratacao: { name: tr('Hiring'), cols: [tr('Applied'), tr('Interview'), tr('Offer'), tr('Hired')], k: [
    [0, tr('Read the portfolios received'), { e: iso(2) }], [1, tr('Talk to the candidate from Niterói'), { e: iso(1), chk: list([[tr('Send the invite'), 1], [tr('Pick the questions')]]) }], [2, tr('Prepare the internship offer')]] },
  semana: { name: tr('My week'), cols: [tr('This week'), tr('Today'), tr('Done')], k: [
    [0, tr('Answer the waiting emails'), { e: iso(2) }], [0, tr('Prepare Friday\'s meeting'), { chk: list([[tr('Topics')], [tr('Numbers for the month')]]) }], [1, tr('Choose the week\'s three priorities'), { e: iso(0) }], [2, tr('Get to know dodo')]] },
  estudos: { name: tr('Studies'), cols: [tr('Subjects'), tr('Studying'), tr('Review|verb'), tr('Learned')], k: [
    [0, tr('Read chapter 3')], [0, tr('Do the exercise sheet'), { e: iso(4) }], [1, tr('Summary of the last class'), { e: iso(1), chk: list([[tr('Main ideas')], [tr('Questions for the teacher')]]) }], [2, tr('Redo the questions I got wrong'), { e: iso(3) }]] },
  software: { name: tr('Development'), cols: [tr('Queue'), tr('Doing'), tr('Review'), tr('Shipped')], modules: ['sprints', 'projects'], k: [
    [0, tr('Keep the filter after a reload')], [0, tr('Update the dependencies')], [1, tr('Fix the login on phones'), { e: iso(1), chk: list([[tr('Reproduce the error'), 1], [tr('Write the test')], [tr('Fix it')]]) }], [2, tr('New payment screen'), { e: iso(3) }]] },
  criacao: { name: tr('Creative requests'), cols: [tr('Requests'), tr('Creating'), tr('Approval'), tr('Delivered')], modules: ['projects'], k: [
    [0, tr('Invitation for the March event')], [1, tr('Three directions for the logo'), { e: iso(4), chk: list([[tr('References'), 1], [tr('Sketches')], [tr('Presentation')]]) }], [2, tr('Exhibition poster'), { e: iso(1) }]] },
  vendas: { name: tr('Sales'), cols: [tr('Contact'), tr('Offer'), tr('Negotiation'), tr('Closed')], k: [
    [0, tr('Call the bakery back'), { e: iso(0) }], [1, tr('Send the school a proposal'), { e: iso(2) }], [2, tr('Agree on the deadline with the clinic'), { e: iso(1) }]] },
  casa: { name: tr('Home and routine'), cols: [tr('This week'), tr('Today'), tr('Done')], k: [
    [0, tr('Change the water filter')], [1, tr('Groceries'), { e: iso(0), chk: list([[tr('Coffee')], [tr('Rice')], [tr('Washing powder'), 1]]) }], [2, tr('Take out the recycling')]] }
};
const S = { b: '', view: 'board', boards: [], k: [] };
let edit = null, tour = -1, tone = 'auto', tint = '#c2410c';
const SIZES = { p: tr('Small'), m: tr('Medium'), g: tr('Large') };
try { root.dataset.side = localStorage.getItem('dodo-side') || ''; root.dataset.size = SIZES[localStorage.getItem('dodo-size')] ? localStorage.getItem('dodo-size') : 'm'; } catch {}
try { tone = localStorage.getItem('dodo-tone') || tone; tint = localStorage.getItem('dodo-tint') || tint; if (tone === 'serio') { tone = 'auto'; localStorage.setItem('dodo-tone', tone); localStorage.setItem('dodo-look', 'serio'); } } catch {}
const board = (id = S.b) => S.boards.find(b => b.id === id);
const last = (id = S.b) => board(id).cols.length - 1;
const isDone = k => k.c === last(k.b);
const kids = k => S.k.filter(t => t.up === k.id);
let openId = null, drag = null, removed = null, timer, fresh1 = null;

const LETTER = '<svg class="letter" viewBox="0 0 90 90" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"><circle cx="40" cy="57" r="20"/><path d="M60 11V77"/></g></svg>';
const WORDMARK = '<svg class="wordmark" viewBox="0 4 248 92" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"><circle cx="30" cy="58" r="20"/><path d="M50 12V78"/><circle cx="92" cy="58" r="20"/><circle cx="154" cy="58" r="20"/><path d="M174 12V78"/><circle cx="216" cy="58" r="20"/></g></svg>';
const dodo = (hat = HOLIDAYS[feast()]?.hat || '') => quiet() ? WORDMARK : `<svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="27" cy="38" r="15" fill="#fff"/><circle class="eye" cx="31" cy="40" r="6.5" fill="#10262b"/><rect class="lid" x="12" y="23" width="30" height="30" fill="#3f5f68"/><path class="lash" d="M18 41q9 8 18 0" fill="none" stroke="#10262b" stroke-width="3" stroke-linecap="round" opacity="0"/><circle cx="27" cy="38" r="20" fill="none" stroke="var(--bird)" stroke-width="12"/><path class="low" fill="#9c540b" d="M42 40c3 12 11 17 24 19l3 9c-15 1-27-8-29-22Z"/><g class="up"><path fill="#efa22f" d="M41 27c10-5 18 0 25 0 12-2 21 7 21 20 0 14-6 23-15 28 0-9-4-14-11-16-9-1-16-3-20-10-4-7-5-18 0-22Z"/><path fill="#c46f12" d="M68 27c11-1 19 8 19 20 0 14-6 23-15 28 0-9-4-14-11-16 9-7 12-20 7-32Z"/></g>${hat && `<g class="hat">${hat}</g>`}</svg>`;
const CROSS = '<svg class="cross" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
const CHECKED = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Selecionado"><path d="M6 12.5l4 4 8-8.5"/></svg>';
const DOTS = '<svg class="dots" viewBox="0 0 18 18" aria-hidden="true"><circle cx="3.5" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="14.5" cy="9" r="1.6"/></svg>';
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-8.5"/></svg>';
const drawn2 = new Map();
const pictured = v => { if (v.startsWith('data:')) return esc(v); if (!drawn2.has(v)) drawn2.set(v, 'data:image/svg+xml,' + encodeURIComponent(portrait(unpack(v)))); return drawn2.get(v); };
const face = p => AGENTS[p] ? `<span class="face bot" title="${tr('{name}, AI agent', { name: AGENTS[p][0] })}">${AGENTS[p][2]}</span>` : PEOPLE[p][2] ? `<img class="face" src="${pictured(PEOPLE[p][2])}" alt="" title="${esc(PEOPLE[p][0])}" draggable="false">` : `<span class="face" style="background:${PEOPLE[p][1]}" title="${esc(PEOPLE[p][0])}">${esc([...PEOPLE[p][0]][0])}</span>`;
const mine = c => S.k.filter(k => k.b === S.b && !k.up && (c === undefined || k.c === c));
const DUE = { late: tr('Overdue'), today: tr('Due today'), week: tr('Next 7 days'), none: tr('No date') };
const plain = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const filters = {}, pinned = new Set();
const has = (b, key) => !b.off.includes(key);
const uses = (b, key) => b.modules.includes(key);
const groups = () => {
  const b = board(), f = filters[S.b], all = S.k.filter(k => k.b === S.b), list = [];
  if (has(b, 'assignees')) {
    const used = Object.keys(PEOPLE).filter(id => f.on.p?.includes(id) || all.some(k => k.p.includes(id)));
    list.push({ key: 'p', title: tr('Assignees'), fits: (k, id) => id ? k.p.includes(id) : !k.p.length, options: [...used.map(id => [id, PEOPLE[id][0], '', face(id)]), ...f.on.p?.includes('') || all.some(k => !k.p.length) ? [['', tr('Unassigned')]] : []] });
  }
  if (uses(b, 'sprints') && b.sprints.length) list.push({ key: 'r', title: 'Sprints', fits: (k, id) => k.r === id, options: [...b.sprints.map(x => [x.id, x.name + (x.done ? tr(' (closed)') : '')]), ['', tr('No sprint')]] });
  if (uses(b, 'projects') && b.projects.length) list.push({ key: 'j', title: tr('Projects'), fits: (k, id) => k.j === id, options: [...b.projects.map(x => [x.id, x.name + (x.done ? tr(' (closed) ') : ''), x.color]), ['', tr('No project')]] });
  if (has(b, 'tags') && b.tags.length) list.push({ key: 'g', title: 'Tags', fits: (k, id) => id ? k.g.includes(id) : !k.g.length, options: [...b.tags.map(t => [t.id, t.n, t.c]), ['', tr('No tag')]] });
  if (has(b, 'end')) list.push({ key: 'd', title: tr('Due'), fits: dueIs, options: Object.entries(DUE) });
  for (const x of b.fields) {
    if (x.type === 'select') list.push({ key: x.id, title: x.name, fits: (k, id) => (k.v[x.id] || '') === id, options: [...x.options.map(o => [o, o]), ['', `${x.name}: ${tr('empty')}`]] });
    if (x.type === 'check') list.push({ key: x.id, title: x.name, fits: (k, id) => !!k.v[x.id] === (id === 'y'), options: [['y', `${x.name}: ${tr('yes')}`], ['n', `${x.name}: ${tr('no')}`]] });
  }
  return list;
};
let lens = null;
const filter = () => {
  if (lens?.b === S.b) return lens;
  const f = filters[S.b] ||= { q: '', on: {} }, all = groups();
  for (const key of Object.keys(f.on)) {
    const g = all.find(x => x.key === key);
    f.on[key] = f.on[key].filter(id => g?.options.some(o => o[0] === id));
    if (!f.on[key].length) delete f.on[key];
  }
  const picks = all.filter(g => f.on[g.key]).map(g => [g, f.on[g.key]]);
  return lens = { b: S.b, f, all, picks, q: plain(f.q.trim()), n: (f.q.trim() ? 1 : 0) + picks.reduce((n, [, ids]) => n + ids.length, 0) };
};
const filtering = () => filter().n;
const dueIs = (k, d) => { const n = k.e ? away(k.e) : null; return !isDone(k) && (d === 'none' ? n === null : n !== null && (d === 'late' ? n < 0 : d === 'today' ? n === 0 : n >= 0 && n <= 7)); };
const fits = k => {
  const { picks, q } = filter();
  return picks.every(([g, ids]) => ids.some(id => g.fits(k, id))) && (!q || plain([k.t, k.n, ...k.chk.map(i => i.t), ...k.com.map(m => m.t), ...Object.values(k.v)].join('\n')).includes(q));
};
const kidsShown = k => { const all = kids(k); return !filtering() || pinned.has(k.id) || fits(k) ? all : all.filter(t => pinned.has(t.id) || fits(t)); };
const shown = c => { const l = mine(c); return filtering() ? l.filter(k => drag?.id === k.id || pinned.has(k.id) || fits(k) || kidsShown(k).length) : l; };
const look = () => LOOKS[root.dataset.look];
const short = s => new Date(s + 'T12:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ');
const when = ({ ...k }) => {
  if (!has(board(k.b), 'start')) k.s = '';
  if (!has(board(k.b), 'end')) k.e = '';
  if (isDone(k)) return '';
  if (k.s && away(k.s) > 0) return `<span>${short(k.s)}${k.e && k.e !== k.s ? tr(' to ') + short(k.e) : ''}</span>`;
  if (!k.e) return '';
  const n = away(k.e);
  if (n < 0) return `<span class="late">${n === -1 ? tr('Due yesterday') : tr('Due {n} days ago', { n: -n })}</span>`;
  return `<span>${n === 0 ? tr('Today') : n === 1 ? tr('Tomorrow') : tr('Due {date}', { date: short(k.e) })}</span>`;
};
const LAP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 8a5.5 5.5 0 1 1-1.7-4M12.5 1.5V4.5H9.5"/></svg>';
const ICON = {
  chk: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4l1.5 1.5L6 3M2 11l1.5 1.5L6 10M9 4.5h5M9 11.5h5"/></svg>',
  clip: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 7.5l-5 5a3 3 0 01-4.3-4.3l5.5-5.5a2 2 0 012.9 2.9L6.7 11a1 1 0 01-1.4-1.4L10 5"/></svg>',
  com: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3h11v8H7l-3 2.5V11H2.5z"/></svg>'
};
const agentOf = k => k.p.find(p => AGENTS[p]);
const names = () => Object.values(PEOPLE).map(p => p[0]).filter(n => n !== tr('Another agent')).sort((a, b) => b.length - a.length);
const eventText = text => { const moved = /^(moved to |handed the task to |approved the work of |sent the task back to )(.+)$/.exec(text); return moved ? tr(moved[1]) + moved[2] : tr(text); };
const linked = h => h.replace(/https?:\/\/(?:&#38;|[^\s&\u0001\u0002])+/g, all => { const url = all.replace(/[.,;:!?)\]]+$/, m => all.endsWith('&#38;') ? m : ''); return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${all.slice(url.length)}`; });
const rich = t => linked(names().reduce((h, n) => h.replaceAll('@' + esc(n), `\u0001${esc(n)}\u0002`), esc(t))).replaceAll('\u0001', '<b class="at">@').replaceAll('\u0002', '</b>');
const shownValue = (x, v) => x.type === 'date' ? short(v) : x.type === 'check' ? tr('yes') : x.type === 'number' ? v.toLocaleString(locale) : v;
const tagsOf = k => !has(board(k.b), 'tags') ? [] : board(k.b).tags.filter(t => k.g.includes(t.id));
const tagHtml = t => `<span class="tag" style="--t:${t.c}">${esc(t.n)}</span>`;
const outline = k => { const b = board(k.b); return { id: k.id, title: k.t, board: k.b, column: k.c, columnName: b.cols[k.c], done: isDone(k), parent: k.up, assignees: [...k.p], mine: k.p.includes('v') || !b.team, review: Object.values(k.a).includes('revisar'), tags: tagsOf(k).map(t => t.n), start: k.s, end: k.e, updatedAt: k.u || new Date().toISOString() }; };
const decorate = k => {
  const out = { cls: '', text: '' };
  for (const d of decor) if (active(d.mod)) try {
    const r = d.fn(outline(k));
    if (r?.className) out.cls += ' ' + esc(r.className);
    if (r?.text) out.text += `<span class="own">${esc(r.text)}</span>`;
  } catch (error) { broke(d.mod, error); }
  return out;
};
const line = d => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${d}</svg>`;
let everyone = false;
const owned = () => S.k.filter(k => !isDone(k) && (everyone || k.p.includes('v') || !board(k.b).team));
const lateOnes = () => owned().filter(k => k.e && away(k.e) < 0);
const todays = () => owned().filter(k => k.e && away(k.e) === 0 || k.s && away(k.s) === 0 && !(k.e && away(k.e) < 0));
const soon = () => owned().filter(k => k.e && away(k.e) > 0 && away(k.e) <= 7);
const reviews = () => S.k.filter(k => !isDone(k) && Object.values(k.a).includes('revisar'));
const byDate = (a, b) => (a.e || '9') < (b.e || '9') ? -1 : 1;
const group = (title, list, more) => !list.length ? '' : `<section><h2>${title} <span>${list.length}</span></h2><div class="list">${[...list].sort(byDate).slice(0, more ? 5 : 200).map(card).join('')}</div>${more && list.length > 5 ? `<button class="add" data-page="${more}">${tr('See all')}</button>` : ''}</section>`;
const whose = () => `<div class="seg whose">${[['', tr('Mine')], ['1', tr('Everyone')]].map(([v, n]) => `<button data-whose="${v}" aria-pressed="${everyone === !!v}">${n}</button>`).join('')}</div>`;
const calmly = text => `<div class="rest-day"><p>${text}</p><button class="btn alt" data-do="new">${tr('New task')}</button></div>`;
pages.push(
  { id: 'home', name: tr('Home'), icon: line('<path d="M4.5 11 12 4.5 19.5 11v8.5h-5v-5h-5v5h-5z"/>'), count: () => 0, html: () => {
    const h = new Date().getHours(), a = lateOnes().length, t = todays().length, wait = reviews().length;
    const name = prefs.name.trim() ? `, ${esc(prefs.name.trim())}` : '';
    const lists = group(tr('Waiting for your review'), reviews()) + group(tr('Overdue'), lateOnes(), 'late') + group(tr('Today'), todays(), 'today') + group(tr('Next 7 days'), soon());
    return `<div class="hello"><h2>${prefs.holidays && !quiet() && HOLIDAYS[root.dataset.today] ? HOLIDAYS[root.dataset.today].greet : h < 5 ? tr('Good evening') : h < 12 ? tr('Good morning') : h < 18 ? tr('Good afternoon') : tr('Good evening')}${name}</h2><p>${[a && (a > 1 ? tr('{n} overdue', { n: a }) : tr('1 overdue')), t && tr('{n} for today', { n: t }), wait && tr('{n} waiting for your review', { n: wait })].filter(Boolean).join(', ') || tr('Nothing urgent here.')}</p>${whose()}</div>
${LOCAL && copyDue(S.k) ? `<div class="nudge"><p>${lastCopy() ? tr('Your last copy is from {date}.', { date: new Date(lastCopy()).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) }) : tr('Your boards are only in this browser. A copy keeps them safe.')}</p><button class="btn" data-do="backup">${tr('Download a copy')}</button><button class="btn alt" data-do="later">${tr('Remind me later')}</button></div>` : ''}<div class="split"><div>${lists || calmly(tr('No tasks with a date in the next 7 days.'))}</div><section><h2>${tr('Boards')}</h2><div class="tiles">${S.boards.map(b => { const all = S.k.filter(k => k.b === b.id && !k.up), d = all.filter(isDone).length; return `<button data-board="${b.id}"><b>${esc(b.name)}</b><span>${all.length ? tr('{done} of {all} finished', { done: d, all: all.length }) : tr('Empty')}</span><i class="bar"><i style="width:${all.length ? d / all.length * 100 : 0}%"></i></i></button>`; }).join('')}</div></section></div>`;
  } },
  { id: 'today', name: tr('Today'), icon: line('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'), count: () => todays().length, html: () => `<div class="hello">${whose()}</div>${group(tr('For today'), todays()) || calmly(tr('Nothing for today. Enjoy it.'))}` },
  { id: 'late', name: tr('Overdue'), icon: line('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'), count: () => lateOnes().length, html: () => `<div class="hello">${whose()}</div>${group(tr('Past their date'), lateOnes()) || calmly(tr('No overdue tasks.'))}` }
);
pages.push(
  { id: 'mods', low: true, name: 'Mods', icon: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M10 4.5a2 2 0 0 1 4 0V7h4.5v4.5H16a2 2 0 0 0 0 4h2.5V20h-13V7H10z"/></svg>', count: () => 0, html: () => `<div class="modpage"><section><h2>${tr('Installed')}</h2>${mods.map(m => `<button class="switch" role="switch" aria-checked="${active(m.id)}" data-mod="${m.id}"${m.error ? ' disabled' : ''}><span>${esc(m.name)}<small>${esc(m.error ? tr('Turned off by an error: ') + m.error : m.about)}</small></span><i></i></button>`).join('') || '<p>' + tr('No mods installed.') + '</p>'}
${LOCAL ? '</section><section>' : `<div class="dropmod"><b>${tr('Install a mod')}</b><p>${tr('Drop the mod folder here. It arrives turned off, so you decide when to turn it on. A mod can access everything: install only those from people you trust.')}</p><button class="btn alt" data-do="pickMod">${tr('Choose folder')}</button></div></section>
<section class="makemod">`}<h2>${tr('Create a mod')} ${tip('criarmod')}</h2>${LOCAL ? `<p>${tr('To install or create mods, run dodo on a computer.')} <a href="${REPO}" target="_blank" rel="noopener">${tr('See how to run it')}</a></p></section></div>` : `<label>${tr('Name')}<input class="field" id="mod-name" maxlength="40" value="${esc(modName)}" placeholder="${tr('For example: Water counter')}" autocomplete="off"></label>
<div class="kinds">${Object.entries(KINDS).map(([id, [n, x]]) => `<button data-kind-of="${id}" aria-pressed="${modKind === id}"><b>${n}</b><span>${x}</span></button>`).join('')}</div><button class="btn" data-do="makeMod">${tr('Create with an example')}</button>
<h2>${tr('Ask an AI')}</h2><label>${tr('What should it do?')}<textarea class="field" id="mod-idea" rows="3" maxlength="2000" placeholder="${tr('For example: a page with my habits and how many days in a row I kept each one')}">${esc(modIdea)}</textarea></label><button class="btn alt" data-do="askMod">${tr('Copy the request')}</button><p>${tr('Paste it into Claude Code, Codex or another agent open in your dodo folder. When it saves, the mod shows up here.')}</p></section></div>`}` },
  { id: 'help', low: true, name: tr('Help'), icon: '', count: () => 0, html: () => `<div class="helpage${topic ? ' reading' : ''}"><div class="index"><input class="field" id="h-q" type="search" value="${esc(asked)}" placeholder="${tr('What do you want to do?')}" aria-label="${tr('Search help')}" autocomplete="off"><div id="h-list">${topics()}</div></div><article class="article">${article()}</article></div>` }
);
const mount = () => {
  const p = pages.find(x => x.id === page && (x.html || active(x.mod))), box = $('page');
  if (!p) page = null;
  if (mounted !== page) {
    try { leave?.(); } catch (error) { console.error(error); }
    leave = null;
    mounted = page;
    box.innerHTML = '';
    box.classList.toggle('core', !!p?.html);
    if (!p || p.html) save('dodo-page', page || '');
    if (p && !p.html) try { leave = p.render(box); } catch (error) { page = mounted = null; box.innerHTML = ''; broke(p.mod, error); }
  }
  if (p?.html) box.innerHTML = p.html();
  box.hidden = !page;
  root.toggleAttribute('data-page', !!page);
  return page && p;
};
const card = k => {
  const b = board(k.b), all = has(b, 'subtasks') ? kids(k) : [], d = all.filter(isDone).length, c = k.chk.filter(i => i.d).length;
  const steps = all.length ? `<span class="steps" title="${tr('Subtasks')}"><i style="--p:${d / all.length * 100}%"></i>${d} ${tr('of')} ${all.length}</span>` : '';
  const chk = has(b, 'checklist') && k.chk.length ? `<span class="count" title="Checklist" aria-label="Checklist: ${c} ${tr('of')} ${k.chk.length}">${ICON.chk}${c}/${k.chk.length}</span>` : '';
  const talk = has(b, 'comments') && k.com.length ? `<span class="count" title="${tr('Comments')}" aria-label="${tr('{n} comments', { n: k.com.length })}">${ICON.com}${k.com.length}</span>` : '';
  const files = has(b, 'files') && k.f.length ? `<span class="count" title="${tr('Attachments')}" aria-label="${k.f.length} anexos">${ICON.clip}${k.f.length}</span>` : '';
  const bot = has(b, 'assignees') && agentOf(k);
  const robot = bot && !isDone(k) ? `<span class="robot${k.a[bot] === 'revisar' ? ' ask' : ''}" title="${tr('Assigned to {name}, an AI agent', { name: AGENTS[bot][0] })}">${BOT}${STATES[k.a[bot]]}</span>` : '';
  const faces = has(b, 'assignees') && (b.team || bot) && k.p.length ? `<span class="faces">${k.p.map(face).join('')}</span>` : '';
  const goal = uses(b, 'projects') && b.projects.find(x => x.id === k.j), lap = uses(b, 'sprints') && b.sprints.find(x => x.id === k.r);
  const own = b.fields.filter(x => x.card && k.v[x.id] !== undefined).map(x => `<span class="own"><i>${esc(x.name)}</i> ${esc(shownValue(x, k.v[x.id]))}</span>`).join('');
  const marks = (goal ? `<span class="goal" title="${tr('Project')}" style="--t:${goal.color}">${esc(goal.name)}</span>` : '') + (lap && !filter().f.on.r ? `<span class="count" title="Sprint">${LAP}${esc(lap.name)}</span>` : '') + tagsOf(k).map(tagHtml).join('') + own + (page ? `<span class="own">${esc(b.name)}</span>` : '');
  const part = !page && S.view === 'board' && !k.up && filtering() && !pinned.has(k.id) && !fits(k) && kidsShown(k)[0];
  const via = part ? `<span class="via">${tr('Subtask:')} ${esc(part.t)}</span>` : '';
  const marked = decorate(k);
  const row = `<article class="card${marked.cls}${isDone(k) ? ' done' : ''}${k.up && !page ? ' kid' : ''}${drag?.id === k.id ? ' ghost' : ''}" data-id="${k.id}"><button class="check" role="checkbox" aria-checked="${isDone(k)}" aria-label="${tr('Finish ')}${esc(k.t)}" data-do="check">${tick}</button><button class="open" data-do="open">${esc(k.t)}</button><div class="meta">${via}${marks}${when(k)}${steps}${chk}${files}${talk}${marked.text}${robot}${faces}</div></article>`;
  return row + (S.view === 'list' && !page ? kidsShown(k).map(card).join('') : '');
};
const empty = c => filtering() ? tr('No tasks match this filter.') : c === last() ? tr('Nothing finished yet.') : c ? tr('Nothing here. Pull a task in.') : tr('Nothing waiting for you.');

const DRAFTS = ['f-chat', 'f-com', 'f-kid', 'f-chk'];
let draftOf = null;
const keep = fn => {
  const a = document.activeElement, host = a?.closest('[data-id]');
  const own = a?.id ? '#' + CSS.escape(a.id) : [...(a?.attributes || [])].filter(t => t.name.startsWith('data-')).map(t => `[${t.name}="${CSS.escape(t.value)}"]`).join('');
  const drafts = DRAFTS.map(id => [id, $(id)]).filter(([id, e]) => e?.value && (id === 'f-chat' || draftOf === openId)).map(([id, e]) => [id, e, e.value]);
  const at = /^(INPUT|TEXTAREA)$/.test(a?.tagName) && a.type !== 'search' ? [a.selectionStart, a.selectionEnd] : null;
  fn();
  draftOf = openId;
  for (const [id, e, v] of drafts) if (!e.isConnected && $(id)) $(id).value = v;
  if (own && !a.isConnected) {
    const e = document.querySelector((host && host !== a ? `[data-id="${host.dataset.id}"] ` : '') + own);
    e?.focus({ preventScroll: true });
    if (at && at[0] !== null && e?.setSelectionRange && e.type !== 'date') e.setSelectionRange(...at);
  }
};
const spot = () => page ? `page ${page} ${page === 'help' ? topic : ''}` : `${S.b} ${S.view}`;
let lastSpot = '', sieve = '';
const arrive = last => {
  if (calm.matches || drag) return;
  const { ms, ease } = look(), far = 6 + ms / 28, box = $('page');
  const parts = page === 'help' ? last.startsWith('page help') ? '.article' : '.index,.article' : page === 'mods' ? '.modpage>section' : '.hello,section>h2,.card,.rest-day,.tiles button';
  const all = page ? pages.find(p => p.id === page)?.html ? [...box.querySelectorAll(parts)] : [...box.children] : S.view === 'list' ? cards() : [...$('board').children];
  const step = page || S.view === 'list' ? ms / 14 : ms / 7;
  all.filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).forEach((e, i) => e.animate([{ transform: `translateY(${far}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms, delay: Math.min(i, 14) * step, fill: 'backwards', easing: ease }));
  for (const e of box.querySelectorAll('.tiles .bar i')) e.animate([{ width: 0 }, { width: e.style.width }], { duration: ms * 2, delay: ms * .7, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
  $('brief').querySelector('strong').animate([{ transform: 'translateY(-6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms * .8, easing: 'ease-out' });
  document.querySelector('#nav [aria-pressed=true]>:first-child')?.animate([{ transform: 'scale(.7)' }, { transform: 'none' }], { duration: ms, easing: ease });
};
const draw = () => { keep(render); entitle(); sync.queue(); sieve = JSON.stringify(filter()); const last = lastSpot; lastSpot = spot(); if (lastSpot !== last) arrive(last); };
const live = b => b.sprints.find(x => !x.done && away(x.start) <= 0 && away(x.end) >= 0);
const plans = b => {
  const part = (kind, key, title, line) => {
    if (!uses(b, kind)) return '';
    const open = b[kind].filter(x => !x.done);
    if (kind === 'sprints') open.sort((x, y) => x.start < y.start ? -1 : 1);
    return `<p class="under">${title}<button data-newplan="${kind}" aria-label="${tr('Create ')}${kind === 'sprints' ? 'sprint' : tr('project')}" title="${tr('Create')}">${PLUS}</button></p>` + open.map(x => {
      const all = S.k.filter(k => k.b === b.id && k[key] === x.id), done = all.filter(isDone).length;
      return `<div class="plan"><button data-plan="${key}" data-id="${x.id}" aria-pressed="${!!filter().f.on[key]?.includes(x.id)}" title="${esc(x.name)}">${line(x)}<span>${esc(x.name)}</span>${all.length ? `<small>${done}/${all.length}</small>` : ''}</button><button class="more2" data-editplan="${kind}" data-of="${x.id}" aria-label="${tr('Edit ')}${esc(x.name)}" title="${tr('Edit')}">${DOTS}</button></div>`;
    }).join('');
  };
  return part('sprints', 'r', 'Sprints', x => `<i class="lap${x === live(b) ? ' now' : ''}" title="${x === live(b) ? tr('In progress') : away(x.start) > 0 ? tr('Not started yet') : tr('Past its end')}">${LAP}</i>`) + part('projects', 'j', tr('Projects'), x => `<i class="goaldot" style="background:${x.color}"></i>`);
};
const render = () => {
  lens = null;
  root.dataset.view = S.view;
  const cols = board().cols, at = mount();
  const slide = document.querySelector('.boards')?.scrollTop || 0;
  const row = (act, label, icon) => `<button data-do="${act}" aria-pressed="${page === { help: 'help', modsPage: 'mods' }[act]}" title="${label}">${icon}<span>${label}</span></button>`;
  $('nav').innerHTML = `<div class="boards">${pages.filter(p => p.html && !p.low).map(p => { const n = p.count(); return `<button data-page="${p.id}" aria-pressed="${page === p.id}" title="${p.name}">${p.icon}<span>${p.name}</span>${n ? `<small>${n}</small>` : ''}</button>`; }).join('')}<hr>${S.boards.map(b => { const n = S.k.filter(k => k.b === b.id && !k.up && !isDone(k)).length; return `<button data-board="${b.id}" aria-pressed="${!at && S.b === b.id}" title="${esc(b.name)}"><i class="ini" aria-hidden="true">${esc([...b.name][0] || '?')}</i><span>${esc(b.name)}</span>${n ? `<small aria-label="${tr('{n} open', { n })}">${n}</small>` : ''}</button>` + (b.id === S.b ? plans(b) : ''); }).join('')}${row('newBoard', tr('Create board'), PLUS)}</div>${pages.filter(p => !p.html && active(p.mod)).map(p => `<button data-page="${p.id}" aria-pressed="${page === p.id}" title="${esc(p.name)}">${p.icon}<span>${esc(p.name)}</span><small>${esc(p.mark)}</small></button>`).join('')}${row('modsPage', 'Mods', MODICON.replace('<svg', '<svg class="ico" aria-hidden="true"'))}${row('settings', tr('Settings'), GEAR)}${row('help', tr('Help'), ASK)}${row('side', root.dataset.side === 'mini' ? tr('Expand') : tr('Collapse'), PANEL)}`;
  $('top').innerHTML = `<button class="btn" data-do="new">${tr('New task')}</button><button class="me" data-do="me" aria-label="${tr('Your profile')}" aria-haspopup="menu">${face('v')}</button>`;
  document.querySelector('.burger').innerHTML = BURGER;
  document.querySelector('.boards').scrollTop = slide;
  const all = mine(), done = mine(last()).length, left = all.length - done;
  const due = all.filter(k => !isDone(k) && k.e && away(k.e) <= 0).length;
  const sum = !all.length ? tr('Empty board') : !left ? word('all', tr('Board complete.')) : due ? tr(due > 1 ? '{n} tasks for today' : '1 task for today', { n: due }) : tr('Nothing due today');
  const b = $('brief');
  if (!b.firstChild) b.innerHTML = '<div><strong></strong><p><span></span><i class="bar"><i></i></i></p></div><div class="tools"></div>';
  b.querySelector('strong').textContent = at ? at.name : board().name;
  b.querySelector('p span').textContent = sum;
  b.querySelector('.bar i').style.width = (all.length ? done / all.length * 100 : 0) + '%';
  b.querySelector('.tools').innerHTML = `<div class="seg" id="views">${[['board', tr('Board')], ['list', tr('List')]].map(([id, n]) => `<button data-view-to="${id}" aria-pressed="${S.view === id}">${n}</button>`).join('')}</div>${tip('visoes')}<button class="btn alt" data-do="filter" aria-haspopup="menu">${tr('Filter')}${filtering() ? ` <b class="n">${filtering()}</b>` : ''}</button><button class="btn alt" data-do="editBoard">${tr('Edit')}<span class="rest"> ${tr('board')}</span></button>`;
  const chip = (key, id, text, mark = '') => `<button class="chip" data-unfilter="${esc(key)}" data-value="${esc(id)}" aria-label="${tr('Remove filter ')}${esc(text)}">${mark}<span>${esc(text)}</span>${CROSS}</button>`;
  const { f, picks } = filter();
  $('filters').hidden = !filtering();
  $('filters').innerHTML = !filtering() ? '' : (f.q.trim() ? chip('q', '', `"${f.q.trim()}"`) : '') + picks.flatMap(([g, ids]) => ids.map(id => { const [, text, color, mark] = g.options.find(o => o[0] === id); return chip(g.key, id, text, mark || (color ? `<i style="background:${color}"></i>` : '')); })).join('') + '<button class="clear" data-do="clearFilter">' + tr('Clear filters') + '</button>';
  $('tabs').innerHTML = at ? '' : cols.map((n, i) => `<button data-tab="${i}" aria-pressed="${i === tab}">${esc(n)} ${shown(i).length}</button>`).join('');
  $('board').style.setProperty('--n', cols.length);
  $('board').innerHTML = at ? '' : cols.map((n, i) => {
    const l = shown(i), total = mine(i).length;
    return `<section class="col" data-col="${i}"><h2>${esc(n)} <span>${l.length < total ? `${l.length} ${tr('of')} ${total}` : total}</span></h2><div class="list">${l.map(card).join('')}${l.length ? '' : `<div class="none">${empty(i)}</div>`}<button class="add" data-do="add">${tr('Add task')}</button></div></section>`;
  }).join('');
  if (drawn !== `${quiet()} ${feast()}`) {
    drawn = `${quiet()} ${feast()}`;
    $('logo').innerHTML = `<span class="word"><svg viewBox="0 4 186 92" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"><circle cx="30" cy="58" r="20"/><path d="M50 12V78"/><circle cx="92" cy="58" r="20"/><circle cx="154" cy="58" r="20"/><path d="M174 12V78"/></g></svg></span><span class="bird">${dodo()}</span>`;
    $('fab').innerHTML = dodo();
    $('fab').setAttribute('aria-label', sober(tr('Talk to the dodo')));
    $('chat').setAttribute('aria-label', sober(tr('Chat with the dodo')));
    document.querySelector('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent((quiet() ? LETTER.replace('<g ', '<rect width="90" height="90" rx="20" fill="#1f3a5f"/><g transform="translate(12 11) scale(.76)" ') : dodo('')).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('var(--bird)', '#5f8089').replace('height="30" fill="#3f5f68"', 'height="13" fill="#3f5f68"').replace('currentColor', '#fff'));
  }
  guide();
};
let tab = 0, drawn = null;
const cards = () => [...$(page ? 'page' : 'board').querySelectorAll('.card')];
const headings = () => page ? [...$('page').querySelectorAll('section>h2')] : [];
const nameOf = e => e.dataset.id || 'h ' + e.firstChild.textContent;
const pulse = e => e.animate([{ scale: 1 }, { scale: 1 + look().ms / 12000 }, { scale: 1 }], { duration: look().ms, easing: 'ease-in-out' });
const touched = new Set();
let places = new Map();
const leaving = (gone, ms) => {
  for (const { e, r } of gone) {
    const k = find(e.dataset.id), done = k && isDone(k);
    e.removeAttribute('data-id');
    e.inert = true;
    e.classList.add('leaving');
    e.classList.toggle('done', !!done);
    Object.assign(e.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(e);
    if (done) {
      e.querySelector('.check').setAttribute('aria-checked', 'true');
      e.querySelector('.check svg').animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.35)' }, { transform: 'none' }], { duration: ms * .8, easing: 'ease-out' });
    }
    const end = done ? 'translateX(36px)' : 'scale(.94)';
    e.animate([{ transform: 'none', opacity: 1 }, ...done ? [{ transform: 'none', opacity: 1, offset: .5 }] : [], { transform: end, opacity: 0 }], { duration: done ? ms * 1.6 : ms * .7, easing: 'ease-in', fill: 'forwards' }).finished.finally(() => e.remove());
  }
};
const counts = () => new Map([...document.querySelectorAll('#nav button')].map(b => [b.dataset.page || b.dataset.board || b.dataset.plan + b.dataset.id, b.querySelector('small')]));
const seen = r => r && r.bottom > -200 && r.top < innerHeight + 200;
const change = fn => {
  const from = spot(), filtered = sieve, numbers = new Map([...counts()].map(([id, e]) => [id, e?.textContent])), bars = [...document.querySelectorAll('.tiles .bar i')].map(e => e.style.width);
  const was = new Map([...cards(), ...headings()].map(e => { const r = e.getBoundingClientRect(); return [nameOf(e), { e, r, text: seen(r) && e.textContent }]; }));
  places = new Map([...was].map(([id, { r }]) => [id, r]));
  const x = $('board').scrollLeft;
  fn();
  draw();
  $('board').scrollLeft = x;
  if (calm.matches || from !== spot()) return;
  const { ms, ease } = look();
  const now = [...cards(), ...headings()], here = new Set(now.map(nameOf)), quick = drag || $('sheet').open;
  const gone = [...was].filter(([id, { e, r }]) => e.dataset.id && !here.has(id) && seen(r)).map(([, v]) => v);
  const wait = !quick && gone.some(({ e }) => { const k = find(e.dataset.id); return k && isDone(k); }) ? ms * .7 : 0;
  const moves = now.map(e => [e, was.get(nameOf(e)), e.getBoundingClientRect()]).filter(([, a, z]) => seen(a?.r) || seen(z));
  for (const [e, a, z] of moves) {
    if (e.classList.contains('ghost')) continue;
    if (!a) { if (e.dataset.id === fresh1) e.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: ms * 1.2, delay: 110, fill: 'backwards', easing: ease }); continue; }
    const dx = a.r.left - z.left, dy = a.r.top - z.top;
    if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)`, zIndex: dx ? 3 : 0 }, { transform: 'none', zIndex: dx ? 3 : 0 }], drag ? { duration: 150, easing: 'cubic-bezier(.2,.8,.2,1)' } : { duration: ms, delay: wait, fill: 'backwards', easing: Math.hypot(dx, dy) > 160 ? 'cubic-bezier(.2,1.08,.4,1)' : ease });
    if (!e.dataset.id || drag) continue;
    if (a.text && a.text !== e.textContent) touched.add(e.dataset.id);
    if (!$('sheet').open && touched.delete(e.dataset.id)) pulse(e);
  }
  if (!quick && gone.length <= 8 && filtered === sieve) leaving(gone, ms);
  for (const [id, e] of counts()) if (e && numbers.has(id) && numbers.get(id) !== e.textContent) e.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: ms, easing: ease });
  document.querySelectorAll('.tiles .bar i').forEach((e, i) => { if (bars[i] && bars[i] !== e.style.width) e.animate([{ width: bars[i] }, { width: e.style.width }], { duration: ms * 1.5, easing: 'ease-out' }); });
};
let making = null, adding = false;
const kept = {};
const find = id => making && making.id === id ? making : S.k.find(k => k.id === id);
const place = (k, c, before) => {
  S.k.splice(S.k.indexOf(k), 1);
  k.c = c;
  k.moved = true;
  const i = before ? S.k.indexOf(before) : S.k.length;
  S.k.splice(i, 0, k);
};
const finished = k => {
  const at = page && places.get(k.id), el = $(page ? 'page' : 'board').querySelector(`[data-id="${k.id}"]`);
  if (!at && !el && (k.up || !filtering())) return;
  if (el && !calm.matches) el.querySelector('.check svg').animate([{ transform: 'scale(.6)' }, { transform: root.dataset.look === 'discreto' ? 'none' : 'scale(1.25)' }, { transform: 'none' }], { duration: look().ms, easing: 'ease-out' });
  const zero = mine().every(isDone);
  const small = innerWidth <= 760;
  const r = at || ($('board').children[k.c] || el).getBoundingClientRect();
  const party = { title: k.t, all: zero, x: at ? r.left + 24 : zero || small ? innerWidth / 2 : r.left + 40, y: at ? r.top + 20 : zero || small ? innerHeight / 2 : r.top + 70 };
  if (!quiet()) {
    if (root.dataset.look === 'brincalhao') shed(party.x, party.y, party.all ? 26 : 9);
    else if (party.all && root.dataset.look === 'equilibrado') shed(party.x, party.y, 18);
  }
  fire('done', party);
};
const moveTo = (k, c) => {
  if (page) S.b = k.b;
  const was = k.c;
  if (was === c) return;
  change(() => place(k, c, mine(c)[0]));
  if (isDone(k)) { finished(k); emit('done'); toast(word('done', tr('Task finished')), () => { change(() => place(k, was, mine(was)[0])); if (word('undone')) toast(word('undone')); }); } else emit('move');
};
const toast = (text, undo, label = tr('Undo')) => {
  clearTimeout(timer);
  removed = undo;
  $('toast').innerHTML = `<span>${esc(text)}</span>${undo ? `<button data-do="undo">${label}</button>` : ''}`;
  ($('sheet').open ? $('sheet') : document.body).append($('toast'));
  $('toast').hidden = false;
  if (!calm.matches) $('toast').animate([{ transform: 'translateY(18px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: look().ms, easing: look().ease });
  const mine1 = timer = setTimeout(async () => {
    if (!calm.matches) await $('toast').animate([{ opacity: 1 }, { transform: 'translateY(10px)', opacity: 0 }], { duration: 140, easing: 'ease-in' }).finished.catch(() => {});
    if (timer === mine1) $('toast').hidden = true;
  }, 5000);
};
const goTab = c => { tab = c; if (S.view === 'list') return; const el = $('board').children[c]; $('board').scrollTo({ left: el.offsetLeft - 16, behavior: calm.matches ? 'auto' : 'smooth' }); };
const showSheet = html => { const d = $('sheet'), box = $('sheet-in'), y = box.scrollTop, old = d.open ? [...box.querySelectorAll('.prop')].map(e => e.textContent) : []; keep(() => { $('sheet-in').innerHTML = html; }); if (!d.open) { d.showModal(); box.scrollTop = 0; } else box.scrollTop = y; const props = [...box.querySelectorAll('.prop')]; if (!calm.matches && props.length === old.length) props.forEach((e, i) => { if (e.textContent !== old[i]) e.animate([{ scale: .94 }, { scale: 1 }], { duration: look().ms, easing: look().ease }); }); };
const dateText = v => !v ? tr('No date') : away(v) === 0 ? tr('Today') : away(v) === 1 ? tr('Tomorrow') : new Date(v + 'T12:00').toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
const dateProp = (id, name, v) => `<label class="prop"><span>${name}</span><b class="${v ? '' : 'none'}">${dateText(v)}</b><input type="date" id="${id}" value="${v}"></label>`;
const prop = (id, name, value, blank, wide) => `<button class="prop${wide ? ' wide' : ''}" data-prop="${id}" aria-haspopup="menu"><span>${name}</span><b class="${value ? '' : 'none'}">${value || blank}</b></button>`;
const ownProp = (x, v) => x.type === 'date' ? dateProp('v-' + x.id, esc(x.name), v || '')
  : x.type === 'check' ? `<button class="prop" data-owncheck="${x.id}" role="checkbox" aria-checked="${!!v}"><span>${esc(x.name)}</span><b class="${v ? '' : 'none'}">${v ? tr('Yes') : tr('No')}</b></button>`
  : x.type === 'select' ? prop('own-' + x.id, esc(x.name), esc(v || ''), tr('Empty'), true)
  : `<label class="prop wide typed"><span>${esc(x.name)}</span><input id="v-${x.id}" data-own="${x.id}" value="${esc(v ?? '')}" placeholder="${tr('Empty')}" autocomplete="off" maxlength="2000"${x.type === 'number' ? ' type="number" step="any"' : ''}></label>`;
let listing = '';
const noteHtml = k => `<div class="bare note" id="f-note" tabindex="0" role="button" aria-label="${tr('Edit notes')}">${rich(k.n)}</div>`;
const sheet = () => {
  const k = find(openId);
  if (!k) return;
  const isNew = k === making;
  $('sheet').ariaLabel = isNew ? tr('New task') : tr('Details');
  const up = k.up && find(k.up), team = board(k.b).team, all = kids(k);
  const talk = k.com.map(c => c.ev ? `<div class="log-line">${face(c.p)}<span><b>${esc(PEOPLE[c.p][0])}</b> ${esc(eventText(c.t))}</span></div>` : `<div class="talk">${face(c.p)}<b>${esc(PEOPLE[c.p][0])}</b><p>${rich(c.t)}</p></div>`).join('');
  const bot = agentOf(k), wait = bot && k.a[bot] === 'revisar' && !isDone(k);
  const files = k.f.map((f, i) => `<div class="file${f.big ? ' open' : ''}">${f.img ? `<button data-file="${i}" aria-label="${tr('Enlarge ')}${esc(f.n)}"><img src="${f.url}" alt=""></button>` : `<a class="kind" href="${f.url}" download="${esc(f.n)}" aria-label="${tr('Download ')}${esc(f.n)}">${esc((f.n.split('.').pop() || '').slice(0, 5).toUpperCase())}</a>`}<p>${esc(f.n)}<small>${f.s}</small></p><button class="x" data-unfile="${i}" aria-label="${tr('Remove ')}${esc(f.n)}">${CROSS}</button></div>`).join('');
  const checks = k.chk.map((s, i) => `<div class="sub${s.d ? ' on' : ''}"><button class="check" role="checkbox" aria-checked="${s.d}" aria-label="${esc(s.t)}" data-chk="${i}">${tick}</button><span>${esc(s.t)}</span><button class="x" data-unchk="${i}" aria-label="${tr('Remove ')}${esc(s.t)}">${CROSS}</button></div>`).join('');
  const subs = all.map(t => `<div class="sub${isDone(t) ? ' on' : ''}"><button class="check" role="checkbox" aria-checked="${isDone(t)}" aria-label="${tr('Finish ')}${esc(t.t)}" data-kid="${t.id}">${tick}</button><button data-open="${t.id}">${esc(t.t)}</button><small>${when(t)}</small>${team ? `<span class="faces count">${t.p.map(face).join('')}</span>` : ''}</div>`).join('');
  const add = (form, id, text) => `<form data-form="${form}"><input class="bare" id="${id}" placeholder="${text}" aria-label="${text}" autocomplete="off" maxlength="200"></form>`;
  const b = board(k.b);
  const showSubs = has(b, 'subtasks') && !up && (all.length || listing === 'kid'), showChecks = has(b, 'checklist') && (k.chk.length || listing === 'chk');
  showSheet(`<div class="task${isNew ? ' making' : ''}"><div class="act">${isNew ? '' : `<button class="x" data-do="taskMore" aria-label="${tr('More actions')}" aria-haspopup="menu">${DOTS}</button>`}<button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
<div class="head">${isNew ? '' : `<button class="check" role="checkbox" aria-checked="${isDone(k)}" aria-label="${tr('Finish task')}" data-do="finish">${tick}</button>`}<textarea class="name" id="f-name" rows="1" aria-label="${tr('Title')}" placeholder="${tr('What needs to be done?')}" maxlength="200">${esc(k.t)}</textarea>${up ? `<button class="back" data-open="${up.id}">${tr('Subtask of')} <u>${esc(up.t)}</u></button>` : ''}</div>
<div class="side">${isNew && S.boards.length > 1 ? prop('board', tr('Board'), esc(b.name), '', true) : ''}${prop('col', tr('Column'), esc(board(k.b).cols[k.c]), '', true)}${!has(b, 'assignees') ? '' : team || bot ? prop('who', tr('Assignees'), k.p.map(p => `<span>${face(p)}${esc(PEOPLE[p][0])}</span>`).join(''), tr('Nobody'), true) : prop('who', tr('AI agent'), '', tr('None'), true)}${bot && !isNew && has(b, 'assignees') ? prop('state', tr('Agent status'), `<span class="robot">${BOT}${STATES[k.a[bot]]}</span>`, '', true) : ''}${uses(b, 'sprints') ? prop('sprint', 'Sprint', esc(b.sprints.find(x => x.id === k.r)?.name || ''), tr('None|feminine'), true) : ''}${uses(b, 'projects') ? prop('project', tr('Project'), (x => x ? `<span class="goal" style="--t:${x.color}">${esc(x.name)}</span>` : '')(b.projects.find(x => x.id === k.j)), tr('None'), true) : ''}${has(b, 'start') ? dateProp('f-s', tr('Start'), k.s) : ''}${has(b, 'end') ? dateProp('f-e', tr('End'), k.e) : ''}${has(b, 'tags') ? prop('tags', 'Tags', tagsOf(k).map(tagHtml).join(''), tr('None|feminine'), true) : ''}${b.fields.map(x => ownProp(x, k.v[x.id])).join('')}</div>
<div class="body">${wait ? `<div class="review"><p><b>${AGENTS[bot][0]}</b> ${tr('has finished and asks for your review.')}</p><div><button class="btn alt" data-do="sendBack">${tr('Send back')}</button><button class="btn" data-do="approve">${tr('Approve')}</button></div></div>` : ''}
${!has(b, 'notes') ? '' : k.n && listing !== 'n' ? noteHtml(k) : `<textarea class="bare" id="f-n" rows="1" aria-label="${tr('Notes')}" placeholder="${tr('Write a note. Use @ to mention someone')}">${esc(k.n)}</textarea>`}
${showSubs ? `<section><h3>${tr('Subtasks')}${all.length ? `<small>${all.filter(isDone).length} ${tr('of')} ${all.length}</small>` : ''}${tip('subtarefas')}</h3>${subs}${add('kid', 'f-kid', tr('Add subtask'))}</section>` : ''}
${showChecks ? `<section class="box"><h3>Checklist${k.chk.length ? `<small>${k.chk.filter(c => c.d).length} ${tr('of')} ${k.chk.length}</small>` : ''}${tip('checklist')}</h3>${checks}${add('chk', 'f-chk', tr('Add item'))}</section>` : ''}
${files && has(b, 'files') ? `<section><h3>${tr('Attachments')}<small>${k.f.length}</small></h3><div class="files">${files}</div></section>` : ''}
${`<div class="row" style="justify-content:start;gap:4px 20px">${has(b, 'subtasks') && !isNew && !up && !showSubs ? '<button class="more" data-begin="kid">' + tr('Add subtasks') + '</button>' : ''}${showChecks || !has(b, 'checklist') ? '' : '<button class="more" data-begin="chk">' + tr('Add checklist') + '</button>'}${isNew || !has(b, 'files') ? '' : '<button class="more" data-do="attach">' + tr('Add attachment') + '</button>'}</div>`}
${isNew ? '<div class="foot"><button class="btn alt" data-do="createMore" title="Shift + Enter">' + tr('Create and continue') + '</button><button class="btn" data-do="create">' + tr('Create task') + '</button></div>' : !has(b, 'comments') ? '' : `<section class="talks">${talk}<form data-form="com"><input class="field" id="f-com" placeholder="${tr('Comment, or use @ to mention')}" aria-label="${tr('Write a comment')}" autocomplete="off"></form></section>`}</div></div>`);
  grow();
};
const grow = () => { for (const id of ['f-name', 'f-n']) { const e = $(id); if (e) { e.style.height = 'auto'; e.style.height = e.scrollHeight + 'px'; } } };
const tidy = k => { const b = board(k.b); k.c = Math.min(k.c, b.cols.length - 1); k.g = k.g.filter(id => b.tags.some(t => t.id === id)); if (!b.projects.some(x => x.id === k.j)) k.j = ''; if (!b.sprints.some(x => x.id === k.r)) k.r = ''; k.v = Object.fromEntries(Object.entries(k.v).filter(([id]) => b.fields.some(x => x.id === id))); return k; };
const newTask = c => {
  making = kept[S.b] ? tidy(kept[S.b]) : task(S.b, c || 0, '', board().team ? {} : { p: ['v'] });
  if (page === 'today' && !making.e) making.e = iso(0);
  if (page && !making.p.length) making.p = ['v'];
  if (c !== undefined) making.c = c;
  for (const key of ['j', 'r']) if (filter().f.on[key]?.length === 1) making[key] = filter().f.on[key][0];
  openId = making.id;
  listing = '';
  sheet();
  $('f-name').focus();
};
const openLink = () => {
  const go = location.hash.match(/^#go=(home|today|late)$/)?.[1], add = /^#add\?/.test(location.hash) && new URLSearchParams(location.hash.slice(5));
  if (!go && !add) return false;
  history.replaceState(null, '', location.pathname + location.search);
  if (go) { goPage(go); return true; }
  if ($('sheet').open) $('sheet').close();
  let last;
  try { last = localStorage.getItem('dodo-add-board'); } catch {}
  const b = S.boards.find(x => x.id === last) || S.boards.find(x => !x.team) || board();
  making = task(b.id, 0, (add.get('title') || '').replace(/\s+/g, ' ').trim().slice(0, 200), { n: (add.get('notes') || '').slice(0, 5000), p: ['v'] });
  S.b = b.id;
  adding = true;
  openId = making.id;
  listing = '';
  sheet();
  $('f-name').focus();
  return true;
};
const wrap = async () => {
  if (await sync.flush() && 'quick' in root.dataset) window.close();
  setTimeout(() => { delete root.dataset.quick; }, 400);
};
const create = more => {
  const k = making, item = $('f-chk')?.value.trim();
  if (!k) return;
  k.t = k.t.trim();
  if (!k.t) return $('f-name').focus();
  if (item) k.chk.push({ t: item, d: false });
  making = null;
  delete kept[k.b];
  if (adding) save('dodo-add-board', k.b);
  fresh1 = k.id;
  if (filtering()) pinned.add(k.id);
  if (more === true) {
    change(() => S.k.push(tidy(k)));
    newTask(k.c);
    return toast(tr('Task created'));
  }
  $('sheet').close();
  change(() => S.k.push(tidy(k)));
  if (!page && S.view === 'board' && innerWidth <= 760) { tab = k.c; draw(); $('board').scrollLeft = $('board').children[k.c].offsetLeft - 16; }
  (page ? $('page') : $('board')).querySelector(`[data-id="${k.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  emit('add');
  toast(page ? `${tr('Task created in')} ${board(k.b).name}` : tr('Task created'), () => { openId = k.id; sheet(); }, tr('Open'));
};
$('sheet').addEventListener('keydown', ev => {
  if (!making || ev.key !== 'Enter' || ev.isComposing || !(ev.target.id === 'f-name' || ev.ctrlKey || ev.metaKey)) return;
  ev.preventDefault();
  create(ev.shiftKey);
});
const pick = (kind, q = '') => {
  const k = find(openId), again = () => { sheet(); change(() => {}); pick(kind); }, at = $('sheet').querySelector(`[data-prop="${kind}"]`);
  const flip = (key, id) => () => { k[key] = k[key].includes(id) ? k[key].filter(x => x !== id) : [...k[key], id]; again(); };
  if (kind === 'board') return under(at, S.boards.map(x => [x.name, () => { Object.assign(k, { b: x.id, c: 0, g: [], v: {}, j: '', r: '', a: {}, p: x.team ? k.p.filter(p => !AGENTS[p]) : ['v'] }); S.b = x.id; sheet(); change(() => {}); }, x.id === k.b ? tr('In use') : '']));
  if (kind === 'col') return under(at, board(k.b).cols.map((n, i) => [n, () => { if (k === making) k.c = i; else moveTo(k, i); sheet(); }, i === k.c ? tr('Current') : '']));
  if (kind === 'state') return under(at, Object.entries(STATES).map(([id, n]) => [n, () => { k.a[agentOf(k)] = id; sheet(); change(() => {}); }, k.a[agentOf(k)] === id ? tick : '']));
  if (kind.startsWith('own-')) {
    const x = board(k.b).fields.find(f => f.id === kind.slice(4)), set = v => () => { if (v) k.v[x.id] = v; else delete k.v[x.id]; sheet(); change(() => {}); };
    return under(at, [...x.options.map(o => [o, set(o), k.v[x.id] === o ? tick : '']), '-', [tr('Empty'), set('')]]);
  }
  if (kind === 'sprint' || kind === 'project') {
    const b = board(k.b), many = kind + 's', key = kind === 'sprint' ? 'r' : 'j', set = id => () => { k[key] = id; sheet(); change(() => {}); };
    return under(at, [...b[many].filter(x => !x.done || x.id === k[key]).map(x => [x.name, set(x.id), k[key] === x.id ? tick : '', '', x.color]), ...b[many].length ? ['-', [kind === 'sprint' ? tr('None|feminine') : tr('None'), set('')]] : [tr('Create it in the sidebar, under the board name.'), [tr('Close'), () => {}]]]);
  }
  if (kind === 'who') {
    const row = ([id, p]) => [p[0], () => { if (AGENTS[id]) { const had = k.p.includes(id); k.p = k.p.filter(x => !AGENTS[x]); k.a = {}; if (!had) { k.a[id] = 'espera'; k.p.push(id); } again(); } else flip('p', id)(); }, k.p.includes(id) ? tick : '', '', '', face(id)];
    const all = Object.entries(PEOPLE).filter(([id]) => !LOCAL || !AGENTS[id] || k.p.includes(id));
    return under(at, [...(board(k.b).team ? [...all.filter(([id]) => !AGENTS[id]).map(row), ...all.some(([id]) => AGENTS[id]) ? ['-', tr('AI agents')] : []] : []), ...all.filter(([id]) => AGENTS[id]).map(row)]);
  }
  const b = board(k.b), same = v => v.trim().toLowerCase();
  under(at, b.tags.map(t => [t.n, flip('g', t.id), k.g.includes(t.id) ? tick : '', '', t.c]), {
    hint: tr('Find or create a tag'), empty: tr('Type a name and press Enter to create it.'),
    enter: v => {
      let t = b.tags.find(x => same(x.n) === same(v));
      if (!t) { t = { id: newId('g'), n: v.trim(), c: INKS[b.tags.length % INKS.length] }; b.tags.push(t); }
      if (!k.g.includes(t.id)) k.g.push(t.id);
      again();
    }
  });
};
const BUILTIN = { assignees: tr('Assignees'), start: tr('Start'), end: tr('End'), tags: 'Tags', notes: tr('Notes'), checklist: 'Checklist', subtasks: tr('Subtasks'), files: tr('Attachments'), comments: tr('Comments') };
const TYPES = { text: tr('Text'), number: tr('Number'), date: tr('Date'), select: tr('Options'), check: tr('Yes or no') };
const MODULES = { sprints: ['Sprints', tr('Short cycles with a start and an end.')], projects: [tr('Projects'), tr('Tasks grouped by a shared goal.')] };
let plan = null;
const planSheet = (kind, id) => {
  if (kind) {
    const b = board(), old = id && b[kind].find(x => x.id === id), end = b.sprints.reduce((n, x) => x.end > n ? x.end : n, '');
    const from = end && away(end) >= 0 ? away(end) + 1 : 0;
    openId = null;
    plan = { kind, isNew: !old, ...old ? structuredClone(old) : kind === 'sprints' ? { id: newId('s'), name: `Sprint ${b.sprints.length + 1}`, start: iso(from), end: iso(from + 13) } : { id: newId('j'), name: '', color: INKS[b.projects.length % INKS.length], end: '' } };
  }
  const p = plan, lap = p.kind === 'sprints', left = S.k.filter(k => k.b === S.b && k[lap ? 'r' : 'j'] === p.id && !isDone(k)).length, next = lap && board().sprints.filter(x => !x.done && x.id !== p.id && x.start > p.start).sort((x, y) => x.start < y.start ? -1 : 1)[0];
  const day = (key, name) => `<label><h3>${name}</h3><input type="date" class="field" id="p-${key}" data-plan="${key}" value="${p[key] || ''}"></label>`;
  $('sheet').ariaLabel = lap ? 'Sprint' : tr('Project');
  showSheet(`<div class="sheet"><div class="top"><b>${p.isNew ? tr('Create') : tr('Edit')} ${lap ? 'sprint' : tr('project')}</b><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
<label><h3>${tr('Name')}</h3><input class="field" id="p-plan" data-plan="name" value="${esc(p.name)}" maxlength="60" autocomplete="off" placeholder="${lap ? tr('Sprint name') : tr('Project name')}"></label>
${lap ? `<div class="two">${day('start', tr('Start'))}${day('end', tr('End'))}</div>` : `<div><h3>${tr('Colour')}</h3><div class="opts">${INKS.map(c => `<button class="ink" data-plancolor="${c}" aria-pressed="${p.color === c}" aria-label="${tr('Colour ')}${c}"><i style="background:${c}"></i></button>`).join('')}</div></div>${day('end', tr('Due'))}`}
<button class="btn" data-do="savePlan">${p.isNew ? tr('Create') : tr('Save')} ${lap ? 'sprint' : tr('project')}</button>
${p.isNew ? '' : `<div class="row"><button class="more" data-do="endPlan">${lap ? tr('Close sprint') : tr('Close project')}</button><button class="more bad" data-do="dropPlan">${tr('Delete')}</button></div>${lap && left ? `<p class="fine">${tr(left === 1 ? 'When you close it, its open task moves to {place}.' : 'When you close it, its {n} open tasks move to {place}.', { n: left, place: next ? esc(next.name) : tr('no sprint') })}</p>` : ''}`}</div>`);
  if (kind && p.isNew) $('p-plan').select();
};
const savePlan = () => {
  const { kind, isNew, ...x } = plan, list = board()[kind];
  x.name = x.name.trim();
  if (!x.name) return $('p-plan').focus();
  if (kind === 'sprints' && (!x.start || !x.end || x.end < x.start)) { toast(tr('Choose an end after the start')); return $('p-end').focus(); }
  if (isNew) list.push(x); else Object.assign(list.find(y => y.id === x.id), x);
  $('sheet').close();
  draw();
};
const leavePlan = (words, apply) => {
  const { kind, id } = plan, b = board(), key = kind === 'sprints' ? 'r' : 'j', list = structuredClone(b[kind]), was = S.k.filter(k => k.b === b.id && k[key] === id);
  $('sheet').close();
  change(() => apply(b, kind, key, id, was));
  toast(words, () => change(() => { b[kind] = list; for (const k of was) k[key] = id; }));
};
const endPlan = () => leavePlan(plan.kind === 'sprints' ? tr('Sprint closed') : tr('Project closed'), (b, kind, key, id, was) => {
  const x = b[kind].find(y => y.id === id), next = b.sprints.filter(y => !y.done && y.id !== id && y.start > x.start).sort((p, q) => p.start < q.start ? -1 : 1)[0];
  x.done = true;
  if (kind === 'sprints') for (const k of was) if (!isDone(k)) k.r = next?.id || '';
});
const dropPlan = () => leavePlan(plan.kind === 'sprints' ? tr('Sprint deleted') : tr('Project deleted'), (b, kind, key, id, was) => { b[kind] = b[kind].filter(x => x.id !== id); for (const k of was) k[key] = ''; });
const boardSheet = () => {
  const e = edit;
  showSheet(`<div class="sheet"><div class="top"><b>${e.id ? tr('Edit board') : tr('Create board')}</b><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
${e.id ? '' : `<div><h3>${tr('Start from an example')}</h3><div class="opts">${Object.entries(EXAMPLES).map(([id, x]) => `<button data-example="${id}" aria-pressed="${e.from === id}">${x.name}</button>`).join('')}</div></div>`}
<label><h3>${tr('Name')}</h3><input class="field" id="b-name" value="${esc(e.name)}" maxlength="40" autocomplete="off" placeholder="${tr('Board name')}"></label>
<div><h3>${tr('Who uses it')} ${tip('quem')}</h3><div class="opts"><button data-team="" aria-pressed="${!e.team}">${tr('Just me')}</button><button data-team="1" aria-pressed="${e.team}">${tr('My team')}</button></div></div>
<div><h3>${tr('Columns')} ${tip('colunas')}</h3>${e.cols.map((c, i) => `<div class="colrow"><input class="field" id="b-col-${i}" data-colname="${i}" value="${esc(c.n)}" maxlength="30" aria-label="${tr('Column ')}${i + 1}" autocomplete="off">${e.cols.length > 2 ? `<button class="x" data-uncol="${i}" aria-label="${tr('Remove column')}">${CROSS}</button>` : ''}</div>`).join('')}
${e.cols.length < 8 ? '<button class="add" data-do="addCol">' + tr('Add column') + '</button>' : ''}</div>
<div><h3>${tr('Task fields')} ${tip('campos')}</h3><div class="opts small">${Object.entries(BUILTIN).map(([id, n]) => `<button data-offfield="${id}" aria-pressed="${!e.off.includes(id)}">${n}</button>`).join('')}</div>
${e.fields.map((f, i) => `<div class="fieldrow"><input class="field" id="b-field-${i}" data-fieldname="${i}" value="${esc(f.name)}" maxlength="40" placeholder="${tr('Field name')}" aria-label="${tr('Field ')}${i + 1}" autocomplete="off"><select class="field" data-fieldtype="${i}" aria-label="${tr('Type of field ')}${i + 1}"${f.kept ? ' disabled title="O tipo não muda depois de salvo"' : ''}>${Object.entries(TYPES).map(([t, n]) => `<option value="${t}"${f.type === t ? ' selected' : ''}>${n}</option>`).join('')}</select><button class="x" data-unfield="${i}" aria-label="${tr('Remove field ')}${esc(f.name)}">${CROSS}</button>${f.type === 'select' ? `<input class="field opt" id="b-opts-${i}" data-fieldopts="${i}" value="${esc(f.options.join(', '))}" placeholder="${tr('Options, separated by commas')}" aria-label="${tr('Options of field ')}${i + 1}" autocomplete="off">` : ''}<button class="switch opt" role="switch" aria-checked="${!!f.card}" data-oncard="${i}"><span>${tr('Show on the card')}</span><i></i></button></div>`).join('')}
<button class="add" data-do="addField">${tr('Add field')}</button></div>
<div><h3>${tr('Modules')} ${tip('modulos')}</h3>${Object.entries(MODULES).map(([id, [n, x]]) => `<button class="switch" role="switch" aria-checked="${e.modules.includes(id)}" data-module="${id}"><span>${n}<small style="display:block;color:var(--soft)">${x}</small></span><i></i></button>`).join('')}
${e.id ? ['sprints', 'projects'].flatMap(m => e.modules.includes(m) ? board(e.id)[m].filter(x => x.done).map(x => `<button class="more" data-reopen="${m}" data-of="${x.id}">${tr('Reopen')} ${esc(x.name)}</button>`) : []).join('<br>') : ''}</div>
${e.tags?.length ? `<div><h3>Tags</h3>${e.tags.map((t, i) => `<div class="colrow"><button class="x" data-ink="${i}" aria-label="${tr('Change colour of ')}${esc(t.n)}"><i class="dot" style="background:${t.c}"></i></button><input class="field" id="b-tag-${i}" data-tagname="${i}" value="${esc(t.n)}" maxlength="30" aria-label="Tag ${i + 1}" autocomplete="off"><button class="x" data-untag="${i}" aria-label="${tr('Remove tag ')}${esc(t.n)}">${CROSS}</button></div>`).join('')}<p class="fine">${tr('Click the colour to change it.')}</p></div>` : ''}
<button class="btn" data-do="saveBoard">${e.id ? tr('Save board') : tr('Create board')}</button></div>`);
};
const makeBoard = (b, x, place) => {
  page = null;
  const id = newId('b');
  S.boards.push({ id, tags: [], projects: [], sprints: [], ...b });
  for (const [c, t, o] of x.k) S.k.push(task(id, place(c), t, { ...structuredClone(o || {}), ...!b.team && { p: ['v'] } }));
  S.b = id;
};
const saveBoard = async () => {
  const e = edit, name = e.name.trim();
  const setup = { off: e.off, modules: e.modules, fields: e.fields.filter(f => f.name.trim()).map(({ kept, ...f }) => ({ ...f, name: f.name.trim(), type: f.type === 'select' && !f.options.length ? 'text' : f.type })) };
  if (!name) return $('b-name').focus();
  const cols = e.cols.map((c, i) => c.n.trim() || tr('Column ') + (i + 1));
  if (e.id) {
    await sync.flush();
    const ok = await sync.run('update_board', { id: e.id, name, team: e.team, ...setup, tags: e.tags.filter(t => t.n.trim()).map(t => ({ id: t.id, name: t.n.trim(), color: t.c })), columns: cols.map((n, i) => ({ name: n, ...e.cols[i].was >= 0 && { from: e.cols[i].was } })) });
    if (!ok) return;
  } else {
    const x = EXAMPLES[e.from];
    makeBoard({ name, team: e.team, cols, ...setup }, x, c => Math.max(0, e.cols.findIndex(q => q.was === c)));
  }
  tab = 0;
  $('sheet').close();
  draw();
  $('board').scrollLeft = 0;
  document.querySelector('.boards [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
const talk = { id: '', all: [], list: null, past: false };
const HISTORY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5M12 8v4.5l3 2"/></svg>';
const PLUS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const GEAR = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
const ASK = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.3 2.1c-.8.4-1.1.8-1.1 1.6M12 16.4v.1"/></svg>';
const MODICON = '<svg viewBox="0 0 24 24"><path d="M10 4.5a2 2 0 0 1 4 0V7h4.5v4.5H16a2 2 0 0 0 0 4h2.5V20h-13V7H10z"/></svg>';
const PANEL = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/></svg>';
const BURGER = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const BACK = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
const chatTime = at => { const d = new Date(at), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'), n = away(day); return n === 0 ? d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : n === -1 ? tr('Yesterday') : short(day); };
const chat = () => {
  const l0 = $('chat').querySelector('.log'), low = !l0 || l0.scrollHeight - l0.scrollTop - l0.clientHeight < 40, y = l0?.scrollTop, title = talk.list?.find(c => c.id === talk.id)?.title;
  const x = (act, label, icon) => `<button class="x" data-do="${act}" aria-label="${label}" title="${label}">${icon}</button>`;
  const close = x('chat', tr('Close'), CROSS), plus = x('newChat', tr('New chat'), PLUS);
  keep(() => {
    $('chat').innerHTML = talk.past
      ? `<header>${x('pastChats', tr('Back to the chat'), BACK)}<b>${tr('Chats')}</b>${plus}${close}</header><div class="log past">${(talk.list || []).map(c => `<div class="chatrow"><button data-chat="${c.id}"${c.id === talk.id ? ' aria-current="true"' : ''}><span>${esc(c.title)}</span><small>${chatTime(c.at)}</small></button><button class="x" data-unchat="${c.id}" aria-label="${tr('Delete ')}${esc(c.title)}" title="${tr('Delete')}">${CROSS}</button></div>`).join('') || '<p class="fine">' + tr('Your chats show up here.') + '</p>'}</div>`
      : `<header><b>${title ? `<span>${esc(title)}</span>` : `<span>${quiet() ? tr('Assistant') : tr('Dodo')}</span>${tip('dodo')}`}</b>${x('pastChats', tr('Earlier chats'), HISTORY)}${plus}${close}</header><div class="log">${talk.all.map(m => `<div class="said${m.author === 'dodo' ? '' : ' me'}">${esc(m.text)}</div>`).join('')}<div class="said">${talk.all.length ? tr('I cannot answer yet, but your message is saved. Meanwhile, press N to create a task.') : tr('I am not connected yet. Soon you will write it your way and I will suggest the tasks.')}</div></div><form data-form="chat"><input class="field" id="f-chat" placeholder="${tr('Write it your way')}" aria-label="${sober(tr('Message to the dodo'))}" autocomplete="off" maxlength="5000"><button class="btn">${tr('Send')}</button></form>`;
  });
  const l = $('chat').querySelector('.log');
  l.scrollTop = talk.past ? y || 0 : low ? l.scrollHeight : y;
};
const openTalk = async id => {
  Object.assign(talk, { id, all: [], past: false });
  chat();
  $('f-chat').focus();
  await loadChats();
};
const loadChats = async () => {
  if ($('chat').hidden) return;
  const list = await sync.run('list_chats');
  if (!list) return;
  const first = !talk.list;
  talk.list = list;
  if (first && !talk.id && !talk.all.length && list[0]) talk.id = list[0].id;
  if (talk.id && !talk.sending && !list.some(c => c.id === talk.id)) Object.assign(talk, { id: '', all: [] });
  const id = talk.id, got = list.some(c => c.id === id) && await sync.run('get_chat', { id });
  if (id !== talk.id) return;
  if (got) talk.all = [...got.messages, ...talk.all.filter(m => m.wait && !got.messages.some(x => x.id === m.id))];
  chat();
};
const sendChat = async text => {
  chirp(text, $('chat'));
  const id = talk.id ||= newId('t'), m = { id: newId('m'), author: 'v', text, wait: true };
  talk.all.push(m);
  talk.sending = (talk.sending || 0) + 1;
  chat();
  $('chat').querySelector('.log').scrollTop = 1e9;
  const ok = await sync.run('send_message', { id, message: m.id, text });
  talk.sending--;
  if (ok) { m.wait = false; return; }
  talk.all = talk.all.filter(x => x !== m);
  if (talk.id === id && !talk.all.length) talk.id = '';
  chat();
  if ($('f-chat') && !$('f-chat').value) $('f-chat').value = text;
  toast(tr('Could not send it. Your message is back in the field'));
};
let dress = null, tab2 = 'race';
const bare = () => ['hat', 'clothes'].includes(tab2) || ['race', 'beak'].includes(tab2) && partsOf('suit')[wearing().suit][1].skin ? { suit: 'none' } : {};
const wearing = () => dress || unpack(prefs.avatar?.startsWith('dodo:') ? prefs.avatar : '');
const chooser = kind => {
  openId = null;
  const now = wearing(), tile = (a, name, attrs, on) => `<button ${attrs} aria-pressed="${on}"><img src="${pictured(pack(a))}" alt="" draggable="false"><span>${name}</span></button>`;
  const y = $('sheet-in').querySelector('.looks')?.scrollTop || 0;
  showSheet(`<div class="sheet maker"><div class="top"><h2 style="font-size:20px">${tr('Profile picture')}</h2><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
<div class="studio"><div class="mirror"><div class="live${calm.matches ? '' : ' alive'}" role="img" aria-label="${tr('Your dodo')}">${portrait(now)}</div><button class="btn" data-do="wear">${tr('Use this one')}</button><button class="btn alt" data-do="shuffle">${tr('Surprise me')}</button><button class="btn alt" data-do="photo">${tr('Upload a photo')}</button>${prefs.avatar ? '<button class="bare2" data-do="bald">' + tr('Back to my initial') + '</button>' : ''}</div>
<div><div class="opts small">${[['ready', tr('Ready-made')], ...Object.entries(TABS)].map(([id, n]) => `<button data-maker="${id}" aria-pressed="${tab2 === id}">${n}</button>`).join('')}</div>
<div class="looks">${tab2 === 'ready' ? PRESETS.map(([id, n, a]) => tile(a, n, `data-ready="${id}"`, pack(a) === pack(now))).join('') : Object.entries(partsOf(tab2)).map(([id, [n]]) => tile({ ...now, ...bare(), [tab2]: id }, n, `data-part="${id}"`, now[tab2] === id)).join('')}</div></div></div></div>`);
  $('sheet-in').querySelector('.looks').scrollTop = y;
  if (kind && !calm.matches) move($('sheet-in').querySelector('.live svg'), kind);
};
const usePicture = v => { prefs.avatar = v; dress = null; savePrefs(); saveMe(); };
const crop = async file => {
  try {
    const img = await createImageBitmap(file), side = Math.min(img.width, img.height), c = document.createElement('canvas');
    c.width = c.height = 192;
    c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
    const url = [.86, .7, .5].map(q => c.toDataURL('image/webp', q)).find(u => u.length < 6e4);
    if (!url) throw new Error('too large');
    usePicture(url);
    $('sheet').close();
    toast(tr('Picture changed'));
  } catch { toast(tr('Could not read this image. Try PNG or JPG')); }
};
const settings = async () => {
  openId = null;
  const on = await sync.run('list_agents') || [], safe = LOCAL && await navigator.storage?.persisted?.().catch(() => false);
  showSheet(`<div class="sheet"><div class="top"><h2 style="font-size:20px">${tr('Settings')}</h2><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
<label><h3>${tr('Your name')}</h3><input class="field" id="p-name" value="${esc(prefs.name)}" maxlength="40" autocomplete="off" placeholder="${tr('How your team sees you')}"></label>
<div><h3>${tr('Profile picture')}</h3><div class="mine">${face('v')}<button class="btn alt" data-do="avatar">${tr('Change picture')}</button></div></div>
<div${prefs.avatar ? ' hidden' : ''}><h3>${tr('Your profile colour')}</h3><div class="opts">${[['#00707c', tr('Turquoise')], ['#8a4b08', tr('Brown')], ['#4b5b9b', tr('Blue')], ['#7a3f63', tr('Plum')], ['#4d6632', tr('Green')], ['#4a5552', tr('Graphite')]].map(([c, n]) => `<button data-mycolor="${c}" aria-pressed="${prefs.color === c}"><i style="background:${c}"></i>${n}</button>`).join('')}</div></div>
<div><h3>${tr('Style')}</h3><div class="opts">${Object.entries(LOOKS).map(([id, l]) => `<button data-look="${id}" aria-pressed="${root.dataset.look === id}">${l.name}</button>`).join('')}</div><p class="fine" style="margin-top:8px">${look().about}</p></div>
<div><h3>${tr('Language')}</h3><div class="opts">${Object.entries(LANGS).map(([id, n]) => `<button data-lang="${id}" lang="${id}" aria-pressed="${lang === id}">${n}</button>`).join('')}</div></div>
<div><h3>${tr('Size')}</h3><div class="opts">${Object.entries(SIZES).map(([id, n]) => `<button data-size-to="${id}" aria-pressed="${root.dataset.size === id}">${n}</button>`).join('')}</div></div>
${[[tr('Theme'), tones().filter(([, x]) => !x[2]?.holiday)], [tr('Holiday themes'), tones().filter(([, x]) => x[2]?.holiday)]].map(([title, all], i) => all.length ? `<div><h3>${title}</h3><div class="opts">${all.map(([id, [n, bg]]) => `<button data-tone="${id}" aria-pressed="${chosen() === id}"><i style="background:${bg || tint}"></i>${n}</button>`).join('')}</div>${i ? `<button class="switch" role="switch" aria-checked="${prefs.holidays}" data-pref="holidays"><span>${tr('Celebrate on the day')}<small style="display:block;color:var(--soft)">${tr('The dodo dresses up. The colours change only in the Automatic theme')}</small></span><i></i></button>` : ''}</div>` : '').join('')}
<div><h3>${quiet() ? tr('Motion') : tr('Motion, sound and humour')}</h3>${[['motion', tr('Animations')], ...quiet() ? [] : [['voice', tr('The dodo\'s voice')], ['feathers', tr('Feathers when celebrating')], ['words', tr('Puns in notices, such as “Dodone”')]]].map(([k, n]) => `<button class="switch" role="switch" aria-checked="${prefs[k]}" data-pref="${k}"><span>${n}</span><i></i></button>`).join('')}</div>
<div><h3>${tr('System notifications')} ${tip('avisos')}</h3><button class="switch" role="switch" aria-checked="${alerting()}" data-do="alerts"><span>${tr('Notify me on this computer')}<small style="display:block;color:var(--soft)">${tr('Mentions, comments, reviews and what is due today')}</small></span><i></i></button></div>
${LOCAL && !installed() ? `<div><h3>${tr('Install dodo')}</h3><p class="fine">${tr('It gets its own icon and window, and opens without internet.')} ${installer() ? '' : apple() ? tr('In Safari, tap Share and then Add to Home Screen.') : tr('Look for Install or Add to home screen in the browser menu.')}</p>${installer() ? `<button class="btn alt" data-do="install">${tr('Install')}</button>` : ''}</div>` : ''}${LOCAL ? `<div><h3>${tr('Your data')}</h3><p class="fine">${tr('Everything is saved only in this browser. Clearing the data of this site erases it, so keep a copy.')} ${safe ? tr('The browser agreed not to clear it on its own.') : ''}</p><p class="fine">${lastCopy() ? tr('Last copy: {date}', { date: new Date(lastCopy()).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) }) : tr('No copy downloaded yet.')}</p><div class="opts"><button class="btn alt" data-do="backup">${tr('Download a copy')}</button><button class="btn alt" data-do="restore">${tr('Restore a copy')}</button></div></div>` : ''}<div><h3>${tr('AI agents')}</h3>${LOCAL ? `<p class="fine">${tr('Agents work on dodo when it runs on a computer.')} <a href="${REPO}" target="_blank" rel="noopener">${tr('See how to run it')}</a></p>` : Object.entries(AGENTS).map(([id, g]) => { const c = on.find(x => x.kind === id); return `<div class="agentrow">${face(id)}<span>${g[0]}<small>${c ? `${tr('Connected')}${c.seen ? tr(', last seen ') + new Date(c.seen).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : tr(', not used yet')}` : tr('Not connected')}</small></span><button class="btn alt" data-agent="${id}">${c ? tr('Manage') : tr('Connect')}</button></div>`; }).join('')}</div>
<div><h3>Mods ${tip('mods')}</h3><button class="btn alt" data-do="modsPage">${tr('Open the Mods page')}</button></div>
<p class="fine">${LOCAL ? '' : tr('Name, picture, colour and agents are kept on the server. Language, style, size, theme and active mods are kept in this browser.')}</p></div>`);
};
let agentBoards = [];
const agentSheet = async (kind, key = '', same = false) => {
  const c = (await sync.run('list_agents') || []).find(a => a.kind === kind), url = location.origin + '/mcp';
  if (!same && !key) agentBoards = c ? c.boards : S.boards.map(b => b.id);
  const header = `Authorization: Bearer ${key}`;
  const how = {
    claude: [tr('Paste in the terminal:'), `claude mcp add --transport http dodo ${url} --header "${header}"`],
    gemini: [tr('Paste in the terminal:'), `gemini mcp add --transport http dodo ${url} --header "${header}"`],
    kimi: [tr('Paste in the terminal:'), `kimi mcp add --transport http dodo ${url} --header "${header}"`],
    codex: [tr('Paste in ~/.codex/config.toml:'), `[mcp_servers.dodo]\nurl = "${url}"\nhttp_headers = { Authorization = "Bearer ${key}" }`],
    opencode: [tr('Paste in opencode.json:'), JSON.stringify({ mcp: { dodo: { type: 'remote', url, headers: { Authorization: `Bearer ${key}` } } } }, null, 2)]
  }[kind] || [tr('MCP server over HTTP:'), `${url}\n${header}`];
  showSheet(`<div class="sheet"><div class="top"><h2 style="font-size:20px;display:flex;gap:10px;align-items:center">${face(kind)}${AGENTS[kind][0]}</h2><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div>
<div><h3>${tr('Boards it can use')}</h3><div class="opts">${S.boards.map(b => `<button data-agentboard="${b.id}" data-of="${kind}"${c ? ' data-live="1"' : ''} aria-pressed="${agentBoards.includes(b.id)}">${esc(b.name)}</button>`).join('')}</div></div>
${key ? `<div><h3>${how[0]}</h3><pre class="key" id="key">${esc(how[1])}</pre><p class="fine">${tr('The key is shown only now. Keep it somewhere safe. If you lose it, create another.')}</p></div><button class="btn" data-do="copyKey">${tr('Copy')}</button>` : `<button class="btn" data-do="connect" data-kind="${kind}">${c ? tr('Create a new key') : tr('Create key')}</button>${c ? '<p class="fine">' + tr('Creating a new key turns off the previous one.') + '</p>' : ''}`}
${c && !key ? `<button class="btn alt" data-do="disconnect" data-kind="${kind}">${tr('Disconnect')}</button>` : ''}<button class="btn alt" data-do="settings">${tr('Back')}</button></div>`);
};
const entitle = () => {
  const at = $('welcome').open ? tr('Welcome') : !$('sheet').open ? '' : openId ? openId === making?.id ? tr('New task') : find(openId)?.t : $('sheet').querySelector('h2')?.textContent;
  document.title = `dodo | ${at || pages.find(p => p.id === page)?.name || `${tr('Tasks:')} ${board().name}`}`;
};
const alerting = () => prefs.alerts && 'Notification' in window && Notification.permission === 'granted';
const badge = () => new Promise(done => {
  const img = new Image();
  img.onerror = () => done('');
  img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(img, 0, 0, 128, 128); done(c.toDataURL()); };
  img.src = document.querySelector('link[rel=icon]').href.replace('%3Csvg', '%3Csvg width="128" height="128"');
});
const alertMe = async (title, body, tag, id) => {
  if (!alerting()) return false;
  try {
    const n = new Notification(title, { body, tag, icon: await badge() });
    n.onclick = () => { window.focus(); n.close(); if (id && find(id)) { openId = id; sheet(); } };
    return true;
  } catch { return false; }
};
const away2 = () => document.hidden || !document.hasFocus();
const news = (k, list) => {
  if (!away2()) return;
  const own = k.p.includes('v') || !S.boards.find(b => b.id === k.b)?.team;
  for (const c of list) {
    if (c.author === 'v') continue;
    const who = PEOPLE[c.author]?.[0] || tr('Someone');
    if (c.event ? /asked for review|revisão/.test(c.text) : c.text.includes('@' + PEOPLE.v[0])) alertMe(tr(c.event ? '{who} asked for your review' : '{who} mentioned you', { who }), c.event ? k.t : `${k.t}\n${c.text}`, c.id, k.id);
    else if (!c.event && own) alertMe(tr('{who} commented', { who }), `${k.t}\n${c.text}`, c.id, k.id);
  }
};
const daily = () => {
  if (!alerting() || new Date().getHours() < 8 || localStorage.getItem('dodo-daily') === iso(0)) return;
  const due = S.k.filter(k => k.e && k.e <= iso(0) && !isDone(k) && (k.p.includes('v') || !S.boards.find(b => b.id === k.b)?.team));
  if (!due.length) return;
  save('dodo-daily', iso(0));
  if (away2()) alertMe(due.length === 1 ? tr('One task for today') : tr('{n} tasks for today', { n: due.length }), due.slice(0, 4).map(k => k.t).join('\n'), 'dodo-' + iso(0), due.length === 1 ? due[0].id : '');
};
let topic = '', asked = '';
const guides = () => HELP.filter(h => !(quiet() && h.id === 'palavras'));
const textOf = h => [h.t, h.x, ...h.steps || [], h.end, ...(h.keys || []).flat()].filter(Boolean).join(' ');
const topics = () => {
  const words = plain(asked.trim()).split(/\s+/), hits = guides().filter(h => words.every(w => plain(sober(textOf(h))).includes(w)));
  return Object.entries(GROUPS).map(([g, title]) => { const all = hits.filter(h => h.g === g); return all.length ? `<section><h2>${title}</h2>${all.map(h => `<button data-topic="${h.id}" aria-pressed="${h.id === (topic || guides()[0].id)}">${sober(h.t)}</button>`).join('')}</section>` : ''; }).join('') || '<p>' + tr('Nothing found. Try a shorter word.') + '</p>';
};
const article = () => {
  const all = guides(), i = Math.max(0, all.findIndex(h => h.id === topic)), h = all[i], next = all[i + 1];
  const go = h.make ? `<button class="btn" data-try="${h.make}">${tr('Create this board')}</button>` : h.go ? `<button class="btn" data-go-to="${h.go[0]}">${h.go[1]}</button>` : '';
  return `<button class="back" data-topic="">${tr('All topics')}</button><h1>${sober(h.t)}</h1>${h.x ? `<p>${sober(h.x)}</p>` : ''}${h.steps ? `<ol>${h.steps.map(t => `<li>${sober(t)}</li>`).join('')}</ol>` : ''}${h.keys ? `<div class="keys">${h.keys.map(([k, x]) => `<b>${k}</b><span>${x}</span>`).join('')}</div>` : ''}${h.end ? `<p>${sober(h.end)}</p>` : ''}${h.code ? `<pre class="key">${esc(h.code)}</pre>` : ''}${go}${next ? `<button class="next" data-topic="${next.id}"><small>${tr('Next')}</small>${sober(next.t)}</button>` : ''}`;
};
const goPage = id => { closeHint(); closeMenu(); if ($('sheet').open) $('sheet').close(); page = id; draw(); $('page').scrollTop = 0; };
const help = id => { topic = id || ''; asked = ''; goPage('help'); if (id) document.querySelector('.index [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); $('page').scrollTop = 0; };
let modName = '', modKind = 'page', modIdea = '';
const KINDS = { page: [tr('A page'), tr('It shows in the bar on the left, like Pomodoro.')], card: [tr('A mark on the cards'), tr('A text or a colour on some tasks.')], command: [tr('A command'), tr('An action in your profile menu.')], style: [tr('Just looks'), tr('A style file, no programming.')] };
const install = async (id, files) => {
  const r = await fetch('/api/mods', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, files }) }).then(x => x.json()).catch(() => ({ error: 'offline' }));
  if (r.error) { toast(/already/.test(r.error) ? tr('There is already a mod with this name') : /needs/.test(r.error) ? tr('This folder has no client.js or style.css') : /Only client/.test(r.error) ? tr('This mod has files that can only be copied by hand') : tr('Could not install this mod')); return false; }
  return true;
};
const bring = async list => {
  const files = {}, first = list[0]?.path.split('/') || [], id = slug(first.length > 1 ? first[0] : (first[0] || '').replace(/\.\w+$/, ''));
  for (const { path, file } of list) {
    const inside = first.length > 1 ? path.split('/').slice(1).join('/') : list.length === 1 ? /\.css$/.test(path) ? 'style.css' : 'client.js' : path;
    if (/(^|\/)\./.test(inside)) continue;
    if (file.size > 1e6) return toast(tr('The mod is larger than 1 MB'));
    files[inside] = await file.text();
  }
  if (await install(id, files)) save('dodo-notice', tr('Mod {id} installed. Turn it on whenever you like', { id }));
};
const walk = async (entry, at = '') => entry.isFile ? [{ path: at + entry.name, file: await new Promise((ok, no) => entry.file(ok, no)) }] : (await Promise.all((await new Promise((ok, no) => entry.createReader().readEntries(ok, no))).map(e => walk(e, `${at}${entry.name}/`)))).flat();
const closeHint = () => { $('hint').hidden = true; };
const showHint = e => {
  const h = HELP.find(x => x.id === e.dataset.tip), b = $('hint'), at = e.getBoundingClientRect();
  ($('sheet').open ? $('sheet') : document.body).append(b);
  b.innerHTML = `<div>${sober(h.tip)}</div><button data-help="${h.id}">${tr('Learn more')}</button>`;
  b.hidden = false;
  b.style.left = Math.max(12, Math.min(at.left - 20, innerWidth - b.offsetWidth - 12)) + 'px';
  b.style.top = (at.bottom + b.offsetHeight + 16 < innerHeight ? at.bottom + 8 : at.top - b.offsetHeight - 8) + 'px';
};
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('.hint,.tip')) closeHint(); }, true);
for (const e of ['wheel', 'touchmove', 'resize']) addEventListener(e, closeHint, { passive: true });
$('sheet').addEventListener('cancel', ev => { if (!$('menu').hidden) { ev.preventDefault(); closeMenu(true); } else if (!$('hint').hidden) { ev.preventDefault(); closeHint(); } });

const attach = async list => {
  const id = openId;
  if (!id || !list.length) return;
  if (making) return toast(tr('Create the task before attaching files'));
  await sync.flush();
  for (const f of list) if (f.size > 10e6) toast(tr('{name} is larger than 10 MB', { name: f.name })); else await sync.upload(id, f);
};
$('f-file').addEventListener('change', ev => { attach([...ev.target.files]); ev.target.value = ''; });
$('sheet').addEventListener('dragover', ev => { if (openId && ev.dataTransfer.types.includes('Files')) { ev.preventDefault(); $('sheet').classList.add('over'); } });
$('sheet').addEventListener('dragleave', ev => { if (!$('sheet').contains(ev.relatedTarget)) $('sheet').classList.remove('over'); });
$('sheet').addEventListener('drop', ev => { ev.preventDefault(); $('sheet').classList.remove('over'); attach([...ev.dataTransfer.files]); });
$('sheet').addEventListener('paste', ev => { if (openId && ev.clipboardData.files.length) { ev.preventDefault(); attach([...ev.clipboardData.files]); } });
const editNote = () => { if (getSelection().toString()) return; listing = 'n'; sheet(); const e = $('f-n'); e.focus(); e.setSelectionRange(e.value.length, e.value.length); };
$('sheet').addEventListener('click', ev => { if (ev.target.closest('#f-note') && !ev.target.closest('a')) editNote(); });
$('sheet').addEventListener('keydown', ev => { if (ev.target.id === 'f-note' && ev.key === 'Enter') { ev.preventDefault(); editNote(); } });
$('sheet').addEventListener('focusout', ev => {
  if (ev.target.id !== 'f-n') return;
  setTimeout(() => {
    const e = $('f-n'), k = find(openId);
    if (!e || !k || e === document.activeElement || !document.hasFocus()) return;
    listing = listing === 'n' ? '' : listing;
    if (k.n.trim()) e.outerHTML = noteHtml(k);
  });
});
let atField = null;
const closeAts = () => { $('ats').hidden = true; };
const openAts = field => {
  const hit = /(?:^|\s)@([^@\n]{0,20})$/.exec(field.value.slice(0, field.selectionStart));
  const plain = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const team = board(find(openId).b).team;
  const list = hit ? Object.entries(PEOPLE).filter(([id, p]) => id !== 'bot' && (team || AGENTS[id] || id === 'v') && !(LOCAL && AGENTS[id]) && plain(p[0]).startsWith(plain(hit[1]))) : [];
  if (!list.length) return closeAts();
  atField = field;
  const m = $('ats'), at = field.getBoundingClientRect();
  $('sheet').append(m);
  m.innerHTML = list.map(([id, p], i) => `<button type="button" role="option" tabindex="-1" aria-selected="${!i}" data-at="${id}">${face(id)}<span>${esc(p[0])}</span></button>`).join('');
  m.hidden = false;
  m.style.left = Math.min(at.left, innerWidth - m.offsetWidth - 8) + 'px';
  m.style.top = Math.max(8, at.bottom + m.offsetHeight + 8 < innerHeight ? at.bottom + 4 : at.top - m.offsetHeight - 4) + 'px';
};
const putAt = id => {
  const f = atField, end = f.selectionStart, start = f.value.lastIndexOf('@', end - 1), text = '@' + PEOPLE[id][0] + ' ';
  f.setRangeText(text, start, end, 'end');
  closeAts();
  f.focus();
  f.dispatchEvent(new Event('input', { bubbles: true }));
  closeAts();
};
$('ats').addEventListener('pointerdown', ev => { ev.preventDefault(); const b = ev.target.closest('[data-at]'); if (b) putAt(b.dataset.at); });
$('sheet').addEventListener('input', ev => { if (/^f-(n|com)$/.test(ev.target.id)) openAts(ev.target); });
$('sheet').addEventListener('keydown', ev => {
  if ($('ats').hidden || ev.target !== atField) return;
  const all = [...$('ats').children], i = all.findIndex(b => b.ariaSelected === 'true');
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); const n = (i + (ev.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length; all.forEach((b, j) => { b.ariaSelected = String(j === n); }); all[n].scrollIntoView({ block: 'nearest' }); }
  if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); putAt(all[i].dataset.at); }
  if (ev.key === 'Escape') { ev.preventDefault(); closeAts(); }
}, true);
$('sheet').addEventListener('focusout', () => setTimeout(() => { if (document.activeElement !== atField) closeAts(); }, 100));

const STEPS = [
  { on: 'add', at: () => document.querySelector('#head [data-do=new]'), t: tr('Create a task'), x: tr('Use this button or press N. Type the title and press Enter.') },
  { on: 'move', at: () => document.querySelector('.card'), t: tr('Move the task'), x: tr('On a computer, drag it to another column. On a phone, hold the card and choose the column.') },
  { on: 'open', at: () => document.querySelector('.card'), t: tr('Open the details'), x: tr('Click the card to see assignees, dates, subtasks, checklist and comments.') },
  { on: 'done', at: () => document.querySelector('.card:not(.done) .check'), t: tr('Finish it'), x: tr('Click the circle. If it was a mistake, you can undo it.') },
  { on: 'view', at: () => $('views'), t: tr('Board or list'), x: tr('Switch views whenever you like. The tasks are the same.') },
  { on: 'chat', at: () => $('fab'), t: tr('Meet the chat'), x: tr('Here you will ask for tasks in your own words. The AI is not connected yet.') }
];
const guide = () => {
  const el = tour >= 0 && !$('sheet').open && !drag && STEPS[tour].at();
  $('spot').hidden = $('tour').hidden = !el;
  if (!el) return;
  const { t, x } = STEPS[tour];
  $('tour').innerHTML = `<b>${t}</b><p>${x}</p><div class="row"><span>${tour + 1} ${tr('of')} ${STEPS.length}</span><div><button data-do="endTour">${tr('Leave')}</button><button data-do="nextTour">${tour + 1 < STEPS.length ? tr('Next step') : tr('Finish')}</button></div></div>`;
  const r = el.getBoundingClientRect(), b = $('tour'), h = b.offsetHeight, w = b.offsetWidth;
  $('spot').style.cssText = `left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
  b.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px';
  b.style.top = Math.max(12, r.bottom + h + 24 < innerHeight ? r.bottom + 16 : r.top - h - 16) + 'px';
};
const goTour = i => {
  tour = i < STEPS.length ? i : -1;
  if (tour < 0) { guide(); return toast(tr('Tutorial finished')); }
  STEPS[tour].at()?.scrollIntoView({ block: 'nearest' });
  guide();
  setTimeout(guide, 650);
};
const emit = name => { if (tour >= 0 && STEPS[tour].on === name) { const at = tour; setTimeout(() => { if (tour === at) goTour(at + 1); }, 550); } };

const remove = k => {
  const i = S.k.indexOf(k), gone = [k, ...kids(k)];
  change(() => { S.k = S.k.filter(t => !gone.includes(t)); });
  toast(gone.length > 1 ? tr('Task and {n} subtasks deleted', { n: gone.length - 1 }) : tr('Task deleted'), () => change(() => S.k.splice(i, 0, ...gone)));
};
const duplicate = async k => { await sync.flush(); const r = await sync.run('duplicate_task', { id: k.id }); if (r) toast(tr('Task duplicated')); };
let items = [], origin = null;
const closeMenu = back => { if ($('menu').hidden) return; $('menu').hidden = true; if (back) (origin?.isConnected ? origin : origin?.dataset.do && document.querySelector(`[data-do="${origin.dataset.do}"]`))?.focus?.({ preventScroll: true }); };
const openMenu = (x, y, list, field) => {
  const m = $('menu');
  ($('sheet').open ? $('sheet') : document.body).append(m);
  items = list.filter(Boolean);
  origin = document.activeElement;
  m.classList.remove('wide');
  m.style.maxHeight = '';
  m.innerHTML = (field ? `<input id="m-q" placeholder="${field.hint}" aria-label="${field.hint}" autocomplete="off" maxlength="30">${list.length ? '' : `<p class="fine">${field.empty}</p>`}` : '') + items.map((it, i) => it === '-' ? '<hr>' : typeof it === 'string' ? `<p class="fine">${it}</p>` : `<button role="menuitem" tabindex="-1" data-item="${i}" class="${it[3] || ''}">${it[5] || (it[4] ? `<i${field ? ' class="sq"' : ''} style="background:${it[4]}"></i>` : '')}<span>${esc(it[0])}</span>${it[2] ? `<kbd>${it[2] === tick ? CHECKED : it[2]}</kbd>` : ''}</button>`).join('');
  m.hidden = false;
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
  m.querySelector(field ? 'input' : 'button').focus({ preventScroll: true });
  if (field?.live) {
    $('m-q').value = field.value;
    $('m-q').oninput = ev => field.live(ev.target.value);
    $('m-q').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); closeMenu(true); } };
  } else if (field) {
    $('m-q').oninput = ev => { for (const b of m.querySelectorAll('button')) b.style.display = b.textContent.toLowerCase().includes(ev.target.value.trim().toLowerCase()) ? '' : 'none'; };
    $('m-q').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); const v = ev.target.value; if (v.trim()) { closeMenu(); field.enter(v); } } };
  }
  if (!calm.matches && !field?.still) m.animate([{ transform: 'scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 110, easing: 'ease-out' });
};
const TONES = {
  auto: [tr('Automatic'), 'linear-gradient(90deg,#fff 50%,#131a19 50%)'],
  claro: [tr('Light'), '#fff'],
  escuro: [tr('Dark'), '#131a19'],
  dodo: [tr('Dodo'), 'linear-gradient(135deg,#0d7f8b 60%,#efa22f 60%)'],
  carnaval: [tr('Carnival'), 'conic-gradient(#e5383b 0 17%,#f58a07 0 34%,#ffc928 0 51%,#2b9348 0 68%,#1a78c2 0 85%,#6a2fc4 0)', { colors: ['#e5383b', '#f58a07', '#ffc928', '#2b9348', '#1a78c2', '#6a2fc4'] }],
  cor: [tr('Pick a colour'), ''],
  ...Object.fromEntries(Object.entries(HOLIDAYS).filter(([id]) => id !== 'carnaval').map(([id, h]) => [id, [h.name, h.swatch, { colors: h.colors, holiday: true }]]))
};
const tones = () => { const all = Object.entries(TONES).filter(([id, t]) => (!t[2]?.mod || active(t[2].mod)) && (root.dataset.look !== 'serio' || t[2]?.quiet || ['auto', 'claro', 'escuro', 'cor'].includes(id))); return [...all.filter(([id]) => id !== 'cor'), ...all.filter(([id]) => id === 'cor')]; };
const chosen = () => tones().some(([id]) => id === tone) ? tone : 'auto';
const feast = () => quiet() ? '' : HOLIDAYS[chosen()] ? chosen() : prefs.holidays && root.dataset.today || '';
const hue = () => chosen() === 'auto' && feast() || chosen();
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const paint = () => {
  if (TONES[tone]?.[2]?.mod ? !active(TONES[tone][2].mod) : !TONES[tone]) tone = 'auto';
  const shade = hue();
  root.toggleAttribute('data-quiet', quiet());
  root.dataset.feast = feast();
  root.dataset.dress = TONES[shade][2]?.holiday ? shade : '';
  root.dataset.paint = TONES[shade][2]?.holiday ? 'dodo' : root.dataset.look === 'serio' && ['auto', 'claro', 'escuro'].includes(shade) ? 'serio' : shade === 'auto' && root.dataset.look === 'brincalhao' ? 'dodo' : shade;
  root.style.colorScheme = { claro: 'light', escuro: 'dark' }[shade] || '';
  const [red, green, blue] = [1, 3, 5].map(i => { const v = parseInt(tint.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const light = .2126 * red + .7152 * green + .0722 * blue;
  root.style.setProperty('--pick', tint);
  root.style.setProperty('--onpick', light > .18 ? '#14100a' : '#fff');
  save('dodo-paint', JSON.stringify({ look: root.dataset.look, paint: root.dataset.paint, scheme: root.style.colorScheme, quiet: quiet(), pick: tint, feast: feast(), dress: root.dataset.dress }));
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
};
let meTimer;
const sendMe = () => { if (!meTimer) return; clearTimeout(meTimer); meTimer = 0; sync.run('update_person', { id: 'v', name: prefs.name.trim() || tr('You'), color: prefs.color, avatar: prefs.avatar || '' }); };
const saveMe = () => { clearTimeout(meTimer); meTimer = setTimeout(sendMe, 400); };
addEventListener('pagehide', sendMe);
const savePrefs = () => { save('dodo-prefs', JSON.stringify(prefs)); applyPrefs(); draw(); };
const setTone = id => { tone = id; save('dodo-tone', id); paint(); draw(); };
const toneItems = () => tones().filter(([id, x]) => !x[2]?.holiday || id === tone).map(([id, [n, bg]]) => [n, () => { if (id === 'cor') { $('tint').value = tint; $('tint').click(); } setTone(id); }, chosen() === id ? tr('In use') : '', '', bg || tint]);
const lookItems = () => Object.entries(LOOKS).map(([id, l]) => [l.name, () => useLook(id), root.dataset.look === id ? tr('In use') : '']);
const under = (e, list, field) => { const b = e.getBoundingClientRect(); openMenu(b.left, b.bottom + 6, list, field); };
const boardItems = c => [[tr('New task'), () => newTask(c), c ? '' : 'N'], [S.view === 'board' ? tr('See as a list') : tr('See as a board'), () => { S.view = S.view === 'board' ? 'list' : 'board'; change(() => {}); emit('view'); }], '-', [tr('Filter'), () => filterMenu(), 'F'], [tr('Edit board'), () => act.editBoard()], [tr('Create board'), () => act.newBoard()], [tr('Change theme'), () => under(document.querySelector('[data-do=me]'), toneItems())]];
const setFilter = fn => { fn(filter().f); lens = null; pinned.clear(); change(() => {}); };
const toggle = (f, key, id) => { const now = f.on[key] || []; f.on[key] = now.includes(id) ? now.filter(x => x !== id) : [...now, id]; };
const filterMenu = at => {
  if (page) { page = null; draw(); }
  const { f, all } = filter(), rows = [];
  for (const g of all) {
    if (g.options.length < 2 && !f.on[g.key]) continue;
    if (rows.length) rows.push('-');
    rows.push(esc(g.title), ...g.options.map(([id, name, color, mark]) => [name, () => {
      const i = rows.findIndex(r => r[6] === g.key + ' ' + id), y = $('menu').scrollTop;
      setFilter(f => toggle(f, g.key, id));
      filterMenu({ i, y });
    }, f.on[g.key]?.includes(id) ? tick : '', '', color, mark, g.key + ' ' + id]));
  }
  const b = document.querySelector('[data-do=filter]');
  under(b, rows, { hint: tr('Search tasks'), value: f.q, still: !!at, live: v => setFilter(f => { f.q = v; }) });
  origin = b;
  const top = b.getBoundingClientRect().bottom + 6;
  $('menu').classList.add('wide');
  $('menu').style.left = Math.max(8, Math.min(b.getBoundingClientRect().left, innerWidth - $('menu').offsetWidth - 8)) + 'px';
  if (innerHeight - top > 260) { $('menu').style.top = top + 'px'; $('menu').style.maxHeight = innerHeight - top - 8 + 'px'; }
  $('menu').scrollTop = at?.y || 0;
  if (at || matchMedia('(pointer:coarse)').matches) $('menu').querySelector(`[data-item="${at ? at.i : 1}"]`).focus({ preventScroll: true });
};
const taskItems = k => [
  [tr('Open'), () => { openId = k.id; sheet(); emit('open'); guide(); }],
  [isDone(k) ? tr('Reopen') : tr('Finish'), () => moveTo(k, isDone(k) ? 0 : last(k.b))], '-',
  ...board(k.b).cols.map((n, i) => i !== k.c && i !== last(k.b) && [`${tr('Move to')} ${n}`, () => moveTo(k, i)]), '-',
  !k.up && [tr('Add subtask'), () => { openId = k.id; listing = 'kid'; sheet(); $('f-kid').focus(); }],
  [tr('Duplicate'), () => duplicate(k)], '-',
  [tr('Delete'), () => remove(k), '', 'bad']
];
document.addEventListener('contextmenu', ev => {
  const t = ev.target;
  if (t.closest('input,textarea,.talk p,.said,.note')) return closeMenu();
  ev.preventDefault();
  if (held) return;
  press = null;
  if (drag || $('sheet').open || t.closest('.menu,.chat,.tour')) return;
  const el = t.closest('.card'), col = t.closest('.col');
  if (page && !el) return;
  if (page) S.b = find(el.dataset.id).b;
  const r = t.getBoundingClientRect();
  const x = ev.clientX || r.left + 12, y = ev.clientY || r.bottom;
  const b = t.closest('[data-board]');
  if (b && b.dataset.board !== S.b) { S.b = b.dataset.board; tab = 0; draw(); }
  openMenu(x, y, el ? taskItems(find(el.dataset.id)) : boardItems(col ? +col.dataset.col : 0));
});
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('.menu')) closeMenu(); }, true);
for (const e of ['wheel', 'touchmove', 'resize', 'blur']) addEventListener(e, ev => { if (e === 'blur' ? ev.target === window : !ev.target.closest?.('.menu')) closeMenu(); }, { capture: true, passive: true });
$('menu').addEventListener('keydown', ev => {
  const all = [...$('menu').querySelectorAll('button')].filter(b => b.style.display !== 'none'), i = all.indexOf(document.activeElement);
  const to = { ArrowDown: (i + 1) % all.length, ArrowUp: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[ev.key];
  ev.stopPropagation();
  if (to !== undefined && all.length && !(ev.target.id === 'm-q' && /Home|End/.test(ev.key))) { ev.preventDefault(); all[to].focus(); }
  if (ev.key === 'Escape' || ev.key === 'Tab') { ev.preventDefault(); closeMenu(true); }
});

const act = {
  new: () => newTask(),
  create,
  add: e => newTask(+e.closest('.col').dataset.col),
  createMore: () => create(true),
  help: () => help(),
  side: () => {
    if (innerWidth <= 760) { root.toggleAttribute('data-nav', true); document.querySelector('aside [aria-pressed=true]')?.focus(); return; }
    root.dataset.side = root.dataset.side === 'mini' ? '' : 'mini';
    save('dodo-side', root.dataset.side);
    render();
  },
  chat: () => { const c = $('chat'); c.hidden = !c.hidden; if (!c.hidden) { talk.past = false; chat(); $('f-chat').focus(); loadChats(); emit('chat'); if (!calm.matches) c.animate([{ transform: 'translateY(12px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); } },
  newChat: () => openTalk(''),
  pastChats: () => { talk.past = !talk.past; chat(); $('chat').querySelector(talk.past ? '[data-chat],[data-do=newChat]' : '#f-chat').focus(); loadChats(); },
  close: () => $('sheet').close(),
  open: e => { openId = e.closest('.card').dataset.id; sheet(); emit('open'); guide(); },
  check: e => { const k = find(e.closest('.card').dataset.id); moveTo(k, isDone(k) ? 0 : last(k.b)); },
  undo: () => { const back = removed; removed = null; $('toast').hidden = true; back?.(); if (openId) sheet(); },
  attach: () => $('f-file').click(),
  approve: async () => { const id = openId, was = find(id).c; await sync.flush(); if (await sync.run('approve_task', { id })) { finished(find(id)); emit('done'); toast(word('done', tr('Task finished')), () => sync.run('update_task', { id, column: was, agentState: 'review' })); } },
  sendBack: async () => { const id = openId; await sync.flush(); if (await sync.run('send_back', { id })) $('f-com')?.focus(); },
  connect: async e => { const kind = e.dataset.kind, r = await sync.run('connect_agent', { kind, boards: agentBoards }); if (r) agentSheet(kind, r.key); },
  disconnect: async e => { if (await sync.run('disconnect_agent', { kind: e.dataset.kind })) settings(); },
  settings: () => settings(),
  copyKey: async e => { try { await navigator.clipboard.writeText($('key').textContent); e.textContent = tr('Copied'); } catch { getSelection().selectAllChildren($('key')); } },
  finish: () => { const k = find(openId); moveTo(k, isDone(k) ? 0 : last(k.b)); sheet(); },
  taskMore: e => {
    const k = find(openId);
    under(e, [
      [tr('Duplicate'), () => { duplicate(k); }],
      k.up && [tr('Make independent'), () => { k.up = ''; sheet(); change(() => {}); toast(tr('It is now an independent task')); }], '-',
      [tr('Delete'), () => { if (k.up) openId = k.up; else $('sheet').close(); remove(k); if (openId) sheet(); }, '', 'bad']
    ]);
  },
  newBoard: () => { openId = null; edit = { id: '', from: 'branco', name: '', team: false, cols: BASE.map((n, was) => ({ n, was })), off: [], fields: [], modules: [] }; boardSheet(); },
  editBoard: () => { openId = null; const b = board(); edit = { id: b.id, name: b.name, team: b.team, cols: b.cols.map((n, was) => ({ n, was })), tags: structuredClone(b.tags), off: [...b.off], fields: b.fields.map(f => ({ ...structuredClone(f), options: [...f.options || []], kept: true })), modules: [...b.modules] }; boardSheet(); },
  addField: () => { edit.fields.push({ id: newId('f'), name: '', type: 'text', options: [], card: false }); boardSheet(); $('b-field-' + (edit.fields.length - 1)).focus(); },
  savePlan: () => savePlan(),
  endPlan: () => endPlan(),
  dropPlan: () => dropPlan(),
  me: e => under(e, [[tr('Settings'), () => settings()], ...LOCAL && installer() ? [[tr('Install dodo'), () => act.install()]] : [], [tr('Change picture'), () => act.avatar()], [tr('Style'), () => under(document.querySelector('[data-do=me]'), lookItems()), look().name], [tr('Theme'), () => under(document.querySelector('[data-do=me]'), toneItems()), TONES[tone][0]], '-', [tr('Help'), () => help(), '?'], [tr('See the tutorial'), () => act.tour()], [tr('Redo the introduction'), () => welcome(about)], ...commands.filter(c => active(c.mod)).map(c => [c.name, () => { try { c.fn(); } catch (error) { broke(c.mod, error); } }])]),
  avatar: () => { dress = wearing(); tab2 = 'ready'; chooser('ready'); },
  shuffle: () => { dress = random(); chooser('random'); },
  wear: () => { usePicture(pack(wearing())); $('sheet').close(); toast(tr('Picture changed')); chirp('Hum hum!', $('logo')); },
  bald: () => { usePicture(''); $('sheet').close(); toast(tr('Your initial is back')); },
  photo: () => $('f-photo').click(),
  alerts: async () => {
    if (alerting()) prefs.alerts = false;
    else {
      if (!('Notification' in window) || !isSecureContext) return toast(tr('This address does not allow notifications. Use localhost or https'));
      if (await Notification.requestPermission() !== 'granted') return toast(tr('The browser blocked notifications. Allow them in the icon next to the address'));
      prefs.alerts = true;
      if (!await alertMe(tr('Notifications are on'), tr('This is how they will look.'), 'dodo-test')) { prefs.alerts = false; toast(tr('This browser does not show system notifications')); }
    }
    savePrefs();
    settings();
  },
  hush: () => hush(),
  modsPage: () => goPage('mods'),
  backup: async () => {
    await sync.flush();
    const url = URL.createObjectURL(await link.backup());
    Object.assign(document.createElement('a'), { href: url, download: `dodo-${iso(0)}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
    copied();
    if (page === 'home') mount();
    if ($('sheet').open) settings(); else toast(tr('Copy downloaded'));
  },
  later: () => { later(); mount(); },
  install: async () => { const done = await installApp(); if ($('sheet').open) settings(); if (done) toast(tr('dodo installed')); },
  restore: () => showSheet(`<div class="sheet"><div class="top"><h2 style="font-size:20px">${tr('Restore a copy')}</h2><button class="x" data-do="close" aria-label="${tr('Close')}">${CROSS}</button></div><p>${tr('The copy replaces every board, task and file saved in this browser. This cannot be undone.')}</p><button class="btn" data-do="pickCopy">${tr('Choose the copy and replace')}</button><button class="btn alt" data-do="settings">${tr('Back')}</button></div>`),
  pickCopy: () => $('f-copy').click(),
  pickMod: () => $('f-mod').click(),
  makeMod: async () => { const id = slug(modName); if (!id) { $('mod-name').focus(); return toast(tr('Give the mod a name')); } prefs.mods[id] = true; save('dodo-prefs', JSON.stringify(prefs)); if (await install(id, template(modKind, modName.trim()))) save('dodo-notice', tr('Ready. Edit mods/{file} and watch it change here', { file: `${id}/${modKind === 'style' ? 'style.css' : 'client.js'}` })); },
  askMod: () => { if (!modIdea.trim()) { $('mod-idea').focus(); return toast(tr('Write what the mod should do')); } navigator.clipboard.writeText(request(modIdea, slug(modName) || 'my-mod')).then(() => toast(tr('Request copied')), () => toast(tr('Could not copy'))); },
  addCol: () => { edit.cols.splice(-1, 0, { n: '', was: -1 }); boardSheet(); $('b-col-' + (edit.cols.length - 2)).focus(); },
  saveBoard,
  filter: () => filterMenu(),
  clearFilter: () => { setFilter(f => Object.assign(f, { q: '', on: {} })); document.querySelector('[data-do=filter]').focus({ preventScroll: true }); },
  tour: () => { page = null; if (filtering()) act.clearFilter(); $('toast').hidden = true; goTour(0); },
  nextTour: () => goTour(tour + 1),
  endTour: () => { tour = -1; guide(); }
};
let moved = false, press = null, hold = 0, held = false;
document.addEventListener('click', ev => {
  if (moved) { moved = false; return; }
  if (ev.target === $('sheet')) return $('sheet').close();
  const e = ev.target.closest('button');
  if (ev.target.id === 'shade') root.removeAttribute('data-nav');
  if (!e) return;
  if (e.closest('aside')) root.removeAttribute('data-nav');
  if (page && e.closest('.card')) S.b = find(e.closest('.card').dataset.id).b;
  const d = e.dataset;
  if (d.item) { const run = items[d.item][1]; closeMenu(true); run(); }
  else if (d.tip) { const same = !$('hint').hidden && $('hint').dataset.of === d.tip; $('hint').dataset.of = d.tip; if (same) closeHint(); else showHint(e); }
  else if (d.help) help(d.help);
  else if (d.mod) { prefs.mods[d.mod] = !active(d.mod); savePrefs(); applyMods(); paint(); draw(); }
  else if (d.chat) openTalk(d.chat);
  else if (d.unchat) { const id = d.unchat; sync.run('delete_chat', { id }).then(ok => ok && toast(tr('Chat deleted'), () => sync.run('restore_chat', { id }))); }
  else if (d.agent) agentSheet(d.agent);
  else if (d.agentboard) { const on = agentBoards.includes(d.agentboard); agentBoards = on ? agentBoards.filter(b => b !== d.agentboard) : [...agentBoards, d.agentboard]; agentSheet(d.of, '', true); if (d.live) sync.run('update_agent', { kind: d.of, boards: agentBoards }); }
  else if (d.pref) { prefs[d.pref] = !prefs[d.pref]; savePrefs(); settings(); }
  else if (d.mycolor) { prefs.color = d.mycolor; savePrefs(); saveMe(); settings(); }
  else if (d.tone) { if (d.tone === 'cor') { $('tint').value = tint; $('tint').click(); } setTone(d.tone); settings(); }
  else if (d.do) act[d.do](e);
  else if (d.unfilter) { setFilter(f => { if (d.unfilter === 'q') f.q = ''; else toggle(f, d.unfilter, d.value); }); document.querySelector('[data-do=filter]').focus({ preventScroll: true }); }
  else if (d.sizeTo) { root.dataset.size = d.sizeTo; save('dodo-size', d.sizeTo); draw(); settings(); }
  else if (d.look) { useLook(d.look); settings(); }
  else if (d.maker) { tab2 = d.maker; chooser(); $('sheet-in').querySelector('.looks').scrollTop = 0; }
  else if (d.ready) { dress = { ...PRESETS.find(x => x[0] === d.ready)[2] }; chooser('ready'); }
  else if (d.part) { dress = { ...wearing(), ...bare(), [tab2]: d.part }; chooser(tab2); }
  else if (d.topic !== undefined) { const y = document.querySelector('.index').scrollTop; topic = d.topic; draw(); document.querySelector('.index').scrollTop = y; $('page').scrollTop = 0; }
  else if (d.goTo) { if (d.goTo.startsWith('page:')) goPage(d.goTo.slice(5)); else act[d.goTo](e); }
  else if (d.try) { const x = EXAMPLES[d.try]; makeBoard({ name: x.name, team: false, cols: [...x.cols], off: [], fields: [], modules: [...x.modules || []] }, x, c => c); tab = 0; draw(); toast(`${tr('Board')} ${x.name} criado`); }
  else if (d.lang) { save('dodo-lang', d.lang); if (d.lang !== lang) sync.flush().finally(() => location.reload()); }
  else if (d.kindOf) { modKind = d.kindOf; draw(); }
  else if (d.say) { const b = said?.buttons[d.say]; hush(); b?.run(); }
  else if (d.whose !== undefined) { everyone = !!d.whose; draw(); }
  else if (d.page) { page = d.page; root.removeAttribute('data-nav'); draw(); }
  else if (d.board) { page = null; S.b = d.board; tab = 0; draw(); $('board').scrollLeft = 0; }
  else if (d.viewTo) { S.view = d.viewTo; change(() => {}); emit('view'); }
  else if (d.open) { openId = d.open; listing = ''; sheet(); $('sheet-in').scrollTop = 0; }
  else if (d.kid) { const k = find(d.kid); change(() => place(k, isDone(k) ? 0 : last(k.b))); sheet(); }
  else if (d.unchk) { find(openId).chk.splice(d.unchk, 1); sheet(); change(() => {}); }
  else if (d.example) { const x = EXAMPLES[d.example], auto = !edit.name || edit.name === EXAMPLES[edit.from].name; edit.from = d.example; if (auto) edit.name = d.example === 'branco' ? '' : x.name; edit.cols = x.cols.map((n, was) => ({ n, was })); edit.modules = [...x.modules || []]; boardSheet(); }
  else if ('team' in d) { edit.team = !!d.team; boardSheet(); }
  else if (d.plan) setFilter(f => { f.on[d.plan] = f.on[d.plan]?.includes(d.id) ? [] : [d.id]; });
  else if (d.newplan) planSheet(d.newplan);
  else if (d.editplan) planSheet(d.editplan, d.of);
  else if (d.plancolor) { plan.color = d.plancolor; planSheet(); }
  else if (d.owncheck) { const k = find(openId); if (k.v[d.owncheck]) delete k.v[d.owncheck]; else k.v[d.owncheck] = true; sheet(); change(() => {}); }
  else if (d.offfield) { edit.off = edit.off.includes(d.offfield) ? edit.off.filter(x => x !== d.offfield) : [...edit.off, d.offfield]; boardSheet(); }
  else if (d.module) { edit.modules = edit.modules.includes(d.module) ? edit.modules.filter(x => x !== d.module) : [...edit.modules, d.module]; boardSheet(); }
  else if (d.oncard) { edit.fields[d.oncard].card = !edit.fields[d.oncard].card; boardSheet(); }
  else if (d.unfield) { edit.fields.splice(d.unfield, 1); boardSheet(); }
  else if (d.reopen) { const x = board()[d.reopen].find(x => x.id === d.of); x.done = false; draw(); boardSheet(); }
  else if (d.ink) { const t = edit.tags[d.ink]; t.c = INKS[(INKS.indexOf(t.c) + 1) % INKS.length]; boardSheet(); }
  else if (d.untag) { edit.tags.splice(d.untag, 1); boardSheet(); }
  else if (d.uncol) { edit.cols.splice(d.uncol, 1); boardSheet(); }
  else if (d.tab) { goTab(+d.tab); draw(); }
  else if (d.prop) pick(d.prop);
  else if (d.file) { const f = find(openId).f[d.file]; f.big = !f.big; sheet(); }
  else if (d.unfile) { const k = find(openId), [f] = k.f.splice(d.unfile, 1), i = +d.unfile; sheet(); change(() => {}); toast(tr('Attachment removed'), () => { k.f.splice(i, 0, f); change(() => {}); }); }
  else if (d.begin) { listing = d.begin; sheet(); $('f-' + d.begin).focus(); }
  else if (d.chk) { const s = find(openId).chk[d.chk]; s.d = !s.d; sheet(); change(() => {}); }
});
document.addEventListener('click', ev => { if (ev.target.type === 'date') try { ev.target.showPicker(); } catch {} });
document.addEventListener('submit', ev => {
  ev.preventDefault();
  const f = ev.target, input = f.querySelector('input'), v = input.value.trim();
  if (!v) return;
  input.value = '';
  if (f.dataset.form === 'chat') { sendChat(v); $('f-chat').focus(); return; }
  const k = find(openId), id = input.id;
  if (f.dataset.form === 'kid') S.k.push(task(k.b, 0, v, { up: k.id })); else if (f.dataset.form === 'chk') k.chk.push({ t: v, d: false }); else k.com.push({ p: 'v', t: v });
  sheet();
  $(id).focus();
  change(() => {});
});
$('tint').addEventListener('input', ev => { tint = ev.target.value; save('dodo-tint', tint); setTone('cor'); });
document.addEventListener('input', ev => {
  const k = find(openId), v = ev.target.value;
  if (ev.target.id === 'b-name') edit.name = v;
  if (ev.target.id === 'p-name') { prefs.name = v; savePrefs(); saveMe(); }
  if (ev.target.id === 'h-q') { asked = v; $('h-list').innerHTML = topics(); }
  if (ev.target.id === 'mod-name') modName = v;
  if (ev.target.id === 'mod-idea') modIdea = v;
  if (ev.target.dataset.own && k) { const x = ev.target.dataset.own, n = ev.target.type === 'number'; if (v.trim() && !(n && !Number.isFinite(+v))) k.v[x] = n ? +v : v; else delete k.v[x]; }
  if (ev.target.dataset.fieldname) edit.fields[ev.target.dataset.fieldname].name = v;
  if (ev.target.dataset.fieldopts) edit.fields[ev.target.dataset.fieldopts].options = v.split(',').map(o => o.trim()).filter(Boolean);
  if (ev.target.dataset.plan) plan[ev.target.dataset.plan] = v;
  if (ev.target.dataset.tagname) edit.tags[ev.target.dataset.tagname].n = v;
  if (ev.target.dataset.colname) edit.cols[ev.target.dataset.colname].n = v;
  if (!k) return;
  const id = ev.target.id;
  if (id === 'f-name' || id === 'f-n') grow();
  if (id === 'f-name' && (v.trim() || k === making)) k.t = v.replace(/\n/g, ' ');
  else if (id === 'f-n') { k.n = v; listing = 'n'; }
  sync.queue(250);
});
document.addEventListener('change', ev => {
  const k = find(openId), v = ev.target.value, id = ev.target.id;
  if (ev.target.dataset.fieldtype) { edit.fields[ev.target.dataset.fieldtype].type = v; return boardSheet(); }
  if (k && id.startsWith('v-') && ev.target.type === 'date') { if (v) k.v[id.slice(2)] = v; else delete k.v[id.slice(2)]; sheet(); change(() => {}); return; }
  if (!k || !/^f-[se]$/.test(id)) return;
  if (id === 'f-s') { k.s = v; if (k.e && v > k.e) k.e = v; } else { k.e = v; if (v && k.s > v) k.s = v; }
  for (const [i, d] of [['f-s', k.s], ['f-e', k.e]]) if ($(i)) { $(i).value = d; $(i).previousElementSibling.textContent = dateText(d); $(i).previousElementSibling.className = d ? '' : 'none'; }
  sync.queue();
});
$('sheet').addEventListener('close', () => { if ($('sheet').open) return; const k = making; making = null; openId = null; edit = null; plan = null; listing = ''; closeHint(); closeMenu(); closeAts(); document.body.append($('toast'), $('hint'), $('menu')); change(() => {}); adding = false; if ('quick' in root.dataset) return void wrap(); if (!k) return; if (k.t.trim() || k.n.trim() || k.chk.length) { kept[k.b] = k; toast(tr('Draft kept'), () => { delete kept[k.b]; }, tr('Discard')); } else delete kept[k.b]; });
const typing = t => t.closest('input:not(#tint),textarea') && !(t.closest('#sheet') && !$('sheet').open);
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && drag) return drop(true);
  if (ev.key === 'Escape' && root.hasAttribute('data-nav') && !$('sheet').open) { root.removeAttribute('data-nav'); return document.querySelector('.burger').focus(); }
  if (ev.key === 'Escape' && !$('sheet').open && tour >= 0) return act.endTour();
  if (ev.key === 'Escape' && !$('sheet').open && !$('chat').hidden) { if (talk.past) return act.pastChats(); $('chat').hidden = true; return $('fab').focus(); }
  if (ev.key === 'Escape' && !$('hint').hidden) return closeHint();
  if (ev.key === '?' && !$('sheet').open && !typing(ev.target)) { ev.preventDefault(); return help(); }
  if (ev.key.toLowerCase() === 'f' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !$('sheet').open && !typing(ev.target)) { ev.preventDefault(); return filterMenu(); }
  if (ev.key.toLowerCase() === 'n' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !$('sheet').open && !typing(ev.target)) { ev.preventDefault(); newTask(); }
});

const letGo = () => clearTimeout(hold);
document.addEventListener('pointerdown', ev => {
  moved = held = false;
  const el = ev.target.closest('.card');
  letGo();
  if (el && ev.pointerType === 'touch') {
    const { clientX: x, clientY: y } = ev;
    press = { x, y };
    hold = setTimeout(() => { held = moved = true; press = null; navigator.vibrate?.(8); openMenu(x, y, taskItems(find(el.dataset.id))); }, 480);
    return;
  }
  if (!el || page || el.classList.contains('kid') || ev.pointerType === 'touch' || ev.button || ev.target.closest('.check')) return;
  press = { id: el.dataset.id, x: ev.clientX, y: ev.clientY };
});
document.addEventListener('pointermove', ev => {
  if (ev.pointerType === 'touch') { if (press && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 8) letGo(); return; }
  if (press && !drag && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 5) {
    const el = $('board').querySelector(`[data-id="${press.id}"]`), r = el.getBoundingClientRect(), k = find(press.id);
    const fly = el.cloneNode(true);
    fly.classList.add('fly');
    fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
    document.body.append(fly);
    drag = { id: k.id, fly, r, c: k.c, next: mine(k.c)[mine(k.c).indexOf(k) + 1] };
    change(() => {});
  }
  if (!drag) return;
  const dx = ev.clientX - press.x, dy = ev.clientY - press.y;
  drag.fly.style.transform = `translate(${dx}px,${dy}px) rotate(${look().tilt}deg)`;
  const col = [...$('board').children].find(c => { const r = c.getBoundingClientRect(); return S.view === 'list' ? ev.clientY >= r.top - 11 && ev.clientY <= r.bottom + 11 : ev.clientX >= r.left - 10 && ev.clientX <= r.right + 10; });
  if (!col) return;
  const c = +col.dataset.col, k = find(drag.id);
  const others = shown(c).filter(t => t !== k);
  const y = drag.r.top + dy + scrollY;
  const at0 = e => { let top = 0; for (let n = e; n; n = n.offsetParent) top += n.offsetTop; return top; };
  const row = id => $('board').querySelector(`[data-id="${id}"]`);
  const hole = [k, ...(S.view === 'list' ? kidsShown(k) : [])].map(t => row(t.id)), from = at0(hole[0]);
  const gap = parseFloat(getComputedStyle(hole[0].parentElement).rowGap) || 0;
  const size = hole.reduce((n, e) => n + e.offsetHeight + gap, 0);
  const before = others.find(t => { const e = row(t.id), top = at0(e); return y < top - (c === k.c && top > from ? size : 0) + e.offsetHeight / 2; });
  const now = shown(k.c), at = now[now.indexOf(k) + 1];
  if (c !== k.c || before !== at) change(() => place(k, c, before));
});
const drop = cancel => {
  const g = drag, k = find(g.id);
  if (cancel) change(() => place(k, g.c, g.next));
  drag = null;
  press = null;
  moved = true;
  setTimeout(() => { moved = false; }, 0);
  const to = $('board').querySelector(`[data-id="${g.id}"]`), z = to.getBoundingClientRect();
  const end = () => { sync.queue(); g.fly.remove(); to.classList.remove('ghost'); if (g.c !== k.c) emit('move'); if (isDone(k) && g.c !== k.c) finished(k); guide(); };
  if (calm.matches) return end();
  g.fly.animate([{ transform: g.fly.style.transform }, { transform: `translate(${z.left - g.r.left}px,${z.top - g.r.top}px)` }], { duration: 190, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = end;
};
addEventListener('pointerup', () => { letGo(); if (drag) drop(false); press = null; });
addEventListener('pointercancel', () => { letGo(); if (drag) drop(true); press = null; });
let settle;
$('board').addEventListener('scroll', () => {
  clearTimeout(settle);
  settle = setTimeout(() => {
    const i = Math.round($('board').scrollLeft / $('board').clientWidth);
    if (innerWidth <= 760 && S.view === 'board' && i !== tab) { tab = i; [...$('tabs').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); }
  }, 90);
});
const route = () => { let h = location.hash.slice(1); try { h = LOOKS[h] ? h : localStorage.getItem('dodo-look'); } catch {} if (LOOKS[h]) root.dataset.look = h; paint(); draw(); };
addEventListener('hashchange', () => { if (!('loading' in root.dataset) && openLink()) return; route(); });
for (const e of ['resize', 'scroll']) addEventListener(e, () => { if (tour >= 0) guide(); });
let nap;
const fold = wait => {
  clearTimeout(nap);
  nap = setTimeout(() => {
    if (calm.matches || quiet()) return;
    $('logo').classList.add('shut');
    $('logo').querySelector('.lid').animate([{ transform: 'scaleY(.43)' }, { transform: 'scaleY(1)' }, { transform: 'scaleY(.43)' }], { duration: 240, delay: 760, easing: 'ease-in-out' });
  }, wait);
};
const unfold = () => { clearTimeout(nap); $('logo').classList.remove('shut'); };
$('logo').addEventListener('pointerenter', unfold);
$('logo').addEventListener('pointerleave', () => fold(500));
const TRICKS = {
  squawk: { ms: 640, up: [[0], [-20], [0], [-20], [-20], [0]], low: [[0], [16], [0], [16], [16], [0]], bird: ['rotate(0)', 'rotate(-9deg)', 'rotate(-3deg)', 'rotate(-13deg)', 'rotate(-13deg)', 'rotate(0)'] },
  hop: { ms: 760, bird: ['translateY(0) scale(1,1)', 'translateY(3px) scale(1.16,.8)', 'translateY(-13px) scale(.9,1.12)', 'translateY(0) scale(1.14,.84)', 'translateY(-4px) scale(.97,1.04)', 'translateY(0) scale(1,1)'] },
  roll: { ms: 900, bird: ['translateX(0) rotate(0)', 'translateX(-6px) rotate(-25deg)', 'translateX(16px) rotate(200deg)', 'translateX(0) rotate(360deg)'], blink: 1 },
  dizzy: { ms: 1100, eye: ['translate(0,0)', 'translate(-3px,5px)', 'translate(-9px,3px)', 'translate(-8px,0)', 'translate(0,0)', 'translate(-3px,5px)', 'translate(-9px,3px)', 'translate(-8px,0)', 'translate(0,0)'], bird: ['rotate(0)', 'rotate(7deg)', 'rotate(-7deg)', 'rotate(6deg)', 'rotate(-4deg)', 'rotate(0)'] },
  sneeze: { ms: 1000, up: [[0], [-10], [-14], [-26], [0], [0]], low: [[0], [6], [8], [20], [0], [0]], bird: ['translateX(0) rotate(0)', 'translateX(-3px) rotate(-12deg)', 'translateX(-5px) rotate(-20deg)', 'translateX(7px) rotate(16deg)', 'translateX(2px) rotate(4deg)', 'translateX(0) rotate(0)'], blink: 1, puff: 560 },
  flip: { ms: 820, bird: ['scaleX(1)', 'scaleX(-1)', 'scaleX(-1)', 'scaleX(-1)', 'scaleX(1)'] },
  grow: { ms: 1000, bird: ['scale(1)', 'scale(.92,.96)', 'scale(1.3)', 'scale(1.26,1.32)', 'scale(1.3)', 'scale(1)'] },
  shiver: { ms: 700, bird: ['translateX(0)', 'translateX(-4px) rotate(-3deg)', 'translateX(4px) rotate(3deg)', 'translateX(-4px) rotate(-3deg)', 'translateX(4px) rotate(3deg)', 'translateX(-2px)', 'translateX(0)'], blink: 1 },
  gulp: { ms: 900, eat: 1, up: [[0], [-22], [-22], [0], [-8], [0]], low: [[0], [16], [16], [0], [6], [0]], bird: ['scale(1)', 'scale(1.04)', 'scale(1.04)', 'scale(1.16,.94)', 'scale(.97,1.04)', 'scale(1)'] }
};
let trick = -1, tricks = [], puff;
const perform = (bird, name) => {
  for (const a of tricks) a.cancel();
  clearTimeout(puff);
  tricks = [];
  if (quiet() || calm.matches) return;
  const t = TRICKS[name], o = { duration: t.ms, easing: 'ease-in-out' };
  const go = (el, frames) => frames && tricks.push(el.animate(frames.map(f => ({ transform: Array.isArray(f) ? `rotate(${f[0]}deg)` : f })), o));
  go(bird.querySelector('svg'), t.bird);
  for (const part of ['up', 'low', 'eye']) go(bird.querySelector('.' + part), t[part]);
  if (t.blink) go(bird.querySelector('.lid'), ['scaleY(.43)', 'scaleY(1)', 'scaleY(1)', 'scaleY(.43)']);
  if (t.puff) puff = setTimeout(() => { const r = bird.getBoundingClientRect(); shed(r.right, r.top + 20, 7); fire('sneeze', { x: r.right, y: r.top + 20 }); }, t.puff);
};
const play = () => {
  const logo = $('logo');
  if (quiet() || calm.matches) return;
  const all = Object.keys(TRICKS);
  trick = (trick + 1) % all.length;
  const t = TRICKS[all[trick]];
  perform(logo.querySelector('.bird'), all[trick]);
  if (t.eat) { fold(60); nap2 = setTimeout(() => { if (logo.matches(':hover')) unfold(); }, 1500); } else { unfold(); if (!logo.matches(':hover')) fold(2400); }
};
let nap2;
$('logo').addEventListener('click', () => { clearTimeout(nap2); play(); chirp('Hum hum', $('logo')); });
const styles = {};
const applyMods = () => { if (said && !active(said.mod)) hush(); for (const [id, el] of Object.entries(styles)) el.disabled = !active(id); };
const loadMods = async list => {
  for (const { id, client, style, error } of list) {
    const m = { id, name: id, about: '', error };
    mods.push(m);
    if (style) (styles[id] ||= document.head.appendChild(document.createElement('style'))).textContent += await fetch(`./mods/${id}/style.css`).then(r => r.text()).catch(() => '');
    if (!client) { if (style) m.about = tr('Changes only the looks.'); else mods.splice(mods.indexOf(m), 1); continue; }
    try {
      const mod = await import(`./mods/${id}/client.js`);
      Object.assign(m, { name: translate(mod.name || id, null, mod.pt), about: translate(mod.about || '', null, mod.pt), off: !!mod.off });
      await mod.default({
        api: 1,
        lang,
        t: (text, values) => translate(text, values, mod.pt),
        on: (event, fn) => hooks.push({ mod: id, event, fn }),
        words: map => words.push({ mod: id, map }),
        css: text => { (styles[id] ||= document.head.appendChild(document.createElement('style'))).textContent += text; },
        theme: ({ id: key, name, swatch, quiet = false, colors }) => { TONES[key] ||= [name, swatch, { quiet, colors, mod: id }]; },
        command: (name, fn) => commands.push({ mod: id, name, fn }),
        run: (action, input) => sync.run(action, input),
        toast: text => toast(text),
        notify: (title, body = '') => { if (away2() && alerting()) alertMe(title, body, `mod-${id}`); else toast(body ? `${title}. ${body}` : title); },
        page: ({ id: key = id, name, icon = MODICON, render }) => { const p = { mod: id, id: key, name, icon: icon.replace('<svg', '<svg class="ico" aria-hidden="true"'), mark: '', render }; pages.push(p); return { badge: text => { p.mark = text; const e = document.querySelector(`[data-page="${key}"] small`); if (e) e.textContent = text; } }; },
        card: fn => decor.push({ mod: id, fn }),
        tasks: () => S.k.map(outline),
        boards: () => S.boards.map(b => ({ id: b.id, name: b.name, team: b.team, columns: [...b.cols] })),
        go: goPage,
        create: () => newTask(),
        say: (text, buttons = []) => active(id) && speakUp(text, buttons, id),
        open: key => { if (find(key)) { openId = key; sheet(); } },
        refresh: () => draw(),
        local: { get: (key, other = null) => { try { return JSON.parse(localStorage.getItem(`dodo-mod-${id}-${key}`)) ?? other; } catch { return other; } }, set: (key, value) => save(`dodo-mod-${id}-${key}`, JSON.stringify(value)) },
        get calm() { return calm.matches; },
        get look() { return root.dataset.look; },
        get colors() { return TONES[hue()]?.[2]?.colors; }
      });
    } catch (error) { broke(id, error); }
  }
  applyMods();
  paint();
  if (board()) draw();
};
let about = {}, welcomed = true;
const chirp = (text, from) => {
  if (quiet()) return;
  const notes = cooing(text);
  if (prefs.voice) speak(notes);
  if (calm.matches) return;
  for (const [part, turn] of [['.up', -15], ['.low', 11]]) for (const n of notes) from.querySelector(part)?.animate([{ transform: 'none' }, { transform: `rotate(${turn}deg)` }, { transform: 'none' }], { delay: n.at * 1000 + 30, duration: n.len * 1000, easing: 'ease-in-out' });
};
let said = null;
const hush = () => { said = null; $('peek').hidden = true; };
const speakUp = (text, buttons, mod) => {
  if ($('sheet').open || $('welcome').open || drag || !$('chat').hidden || typing(document.activeElement)) return false;
  said = { buttons, mod };
  $('peek').innerHTML = `<p>${esc(text)}</p><button class="x" data-do="hush" aria-label="${tr('Close')}">${CROSS}</button>${buttons.length ? `<div>${buttons.map((b, i) => `<button class="btn alt" data-say="${i}">${esc(b.label)}</button>`).join('')}</div>` : ''}`;
  $('peek').hidden = false;
  chirp(text, $('fab'));
  return true;
};
const useLook = id => { if (id === 'serio' && !quiet() && prefs.voice) mourn(); root.dataset.look = id; save('dodo-look', id); if (location.hash) history.replaceState(null, '', '#' + id); paint(); draw(); };
const welcome = createWelcome({
  box: $('welcome'), face: () => dodo(), esc, looks: LOOKS, agents: LOCAL ? null : AGENTS, agentFace: face, exampleName: id => EXAMPLES[id].name,
  quiet, perform, holiday: () => feast(), say: chirp, still: () => calm.matches, look: () => root.dataset.look, setLook: useLook,
  voice: () => prefs.voice, setVoice: on => { prefs.voice = on; save('dodo-prefs', JSON.stringify(prefs)); },
  name: () => prefs.name,
  finish: ({ name, look: _, ...me }, example) => {
    about = me;
    welcomed = true;
    prefs.name = name;
    savePrefs();
    sync.run('update_person', { id: 'v', name: name || tr('You'), welcomed: true, about: me });
    if (example) {
      const x = EXAMPLES[example];
      makeBoard({ name: x.name, team: me.crowd === 'team', cols: [...x.cols], off: [], fields: [], modules: [...x.modules || []] }, x, c => c);
      tab = 0;
      change(() => {});
    }
    if (me.agents.length) toast(`${tr('Want to connect')} ${AGENTS[me.agents[0]][0]}?`, () => agentSheet(me.agents[0]), tr('Connect'));
    else toast(tr('Want to see how it works?'), () => act.tour(), tr('See the tutorial'));
  }
});
const ready = () => { delete root.dataset.loading; $('boot')?.remove(); };
const offended = () => { ready(); $('net').textContent = tr('This browser did not let dodo save. Leave private browsing or allow site data, then reload.'); $('net').hidden = false; };
const link = LOCAL ? await import('./browser.js').then(m => m.connect({ lang })).catch(error => { offended(); throw error; }) : server;
const sync = createSync({
  state: S, link, agents: AGENTS, busy: () => !!drag,
  refresh: fn => {
    if (!fn()) return;
    if (!board()) S.b = S.boards[0].id;
    change(() => {});
    if (!openId) return;
    if (find(openId)) return sheet();
    $('sheet').close();
    toast(tr('This task was deleted'));
  },
  people: all => { const me = all.find(p => p.id === 'v'); about = me.about || {}; welcomed = !!me.welcomed; for (const p of all) PEOPLE[p.id] = [p.name, p.color, p.avatar || '']; prefs.name = ['You', 'Você'].includes(PEOPLE.v[0]) ? '' : PEOPLE.v[0]; prefs.color = PEOPLE.v[1]; prefs.avatar = PEOPLE.v[2]; },
  chats: () => loadChats(),
  mods: loadMods,
  modded: () => { if ($('sheet').open || typing(document.activeElement)) toast(tr('The mods changed'), () => location.reload(), tr('Reload')); else location.reload(); },
  news: (k, list) => news(k, list),
  online: ok => { $('net').hidden = ok; },
  failed: () => { delete root.dataset.quick; toast(LOCAL ? tr('Could not save. This browser may be out of space') : tr('Could not save. The board went back to what is on the server')); }
});
await sync.open();
S.b = S.boards.at(-1).id;
$('f-photo').addEventListener('change', ev => { const f = ev.target.files[0]; ev.target.value = ''; if (f) crop(f); });
for (const id of ['sheet', 'welcome']) new MutationObserver(entitle).observe($(id), { attributes: true, attributeFilter: ['open'], childList: true });
$('f-copy').addEventListener('change', async ev => {
  const f = ev.target.files[0];
  ev.target.value = '';
  if (!f) return;
  try { await sync.flush(); await link.restore(f); } catch (error) { console.error(error); return toast(tr('This file is not a complete copy of dodo. Nothing changed')); }
  save('dodo-notice', tr('Copy restored'));
  save('dodo-welcomed', '1');
  location.reload();
});
$('f-mod').addEventListener('change', ev => { const all = [...ev.target.files].map(file => ({ path: file.webkitRelativePath || file.name, file })); ev.target.value = ''; if (all.length) bring(all); });
addEventListener('dragover', ev => { if (page === 'mods' && !LOCAL) ev.preventDefault(); });
addEventListener('drop', async ev => { if (page !== 'mods' || LOCAL) return; ev.preventDefault(); const all = (await Promise.all([...ev.dataTransfer.items].map(i => i.webkitGetAsEntry()).filter(Boolean).map(e => walk(e)))).flat(); if (all.length) bring(all); });
try { page = localStorage.getItem('dodo-page') ?? 'home'; } catch { page = 'home'; }
route();
daily();
setInterval(daily, 6e5);
fold(1500);
root.lang = locale;
for (const e of document.querySelectorAll('body [aria-label]')) if (e.id !== 'logo') e.setAttribute('aria-label', tr(e.getAttribute('aria-label')));
$('net').textContent = tr($('net').textContent);
try { const n = localStorage.getItem('dodo-notice'); if (n) { localStorage.removeItem('dodo-notice'); toast(n); } } catch {}
if (welcomed) save('dodo-welcomed', '1');
else if (!/^#add\?/.test(location.hash)) try { if (!localStorage.getItem('dodo-welcomed')) welcome(about); } catch { welcome(about); }
openLink();
ready();
if (LOCAL) offline(update => toast(tr('A new version of dodo is ready'), async () => { await sync.flush(); update(); }, tr('Update'))).catch(error => console.warn('dodo will not open offline:', error));
