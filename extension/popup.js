import { CLOUD, LOCAL } from './homes.js';

const $ = id => document.getElementById(id);
const word = (key, ...parts) => chrome.i18n.getMessage(key, parts);
const web = url => /^https?:/.test(url || '') ? url : '';
const size = n => n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toLocaleString(chrome.i18n.getUILanguage(), { maximumFractionDigits: 1 })} MB`;
const LIMIT = 10e6, KIND = /^(application\/pdf|image\/(png|jpeg|gif|webp|avif|svg\+xml))$/;

document.documentElement.lang = chrome.i18n.getUILanguage();
for (const e of document.querySelectorAll('[data-word]')) e.textContent = word(e.dataset.word);
$('go').textContent = word('create');
$('note').placeholder = word('paste');

const kept = await chrome.storage.local.get({ home: LOCAL, to: 'cloud', places: {} });
const { picked = {} } = await chrome.storage.session.get('picked');
chrome.storage.session.remove('picked');
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const homes = { cloud: CLOUD, local: kept.home };
let to = kept.to, boards = [];

const extras = [];
const show = () => {
  $('along').replaceChildren(...extras.map(x => {
    const row = document.createElement('label'), box = document.createElement('input'), text = document.createElement('span'), more = document.createElement('small');
    box.type = 'checkbox';
    box.checked = x.on;
    box.disabled = !!x.bad;
    box.addEventListener('change', () => x.turn ? x.turn(box.checked) : x.on = box.checked);
    more.textContent = x.bad || x.more;
    more.title = more.textContent;
    text.append(x.name, more);
    row.append(box, text);
    if (x.on && x.file?.type.startsWith('image/')) { const img = new Image(); img.alt = ''; img.src = x.src ||= URL.createObjectURL(x.file); row.append(img); }
    return row;
  }));
};
const holds = (x, file) => {
  if (file.size > LIMIT) { x.on = false; x.bad = word('big'); } else { x.file = file; x.more = `${file.name}, ${size(file.size)}`; }
  show();
};
const naming = (url, type) => {
  let name = '';
  try { name = decodeURIComponent(new URL(url).pathname.split('/').pop()); } catch {}
  const end = type === 'application/pdf' ? 'pdf' : type.split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg');
  return name.toLowerCase().endsWith(`.${end}`) || end === 'jpg' && /\.jpeg$/i.test(name) ? name.slice(-150) : `${(name.replace(/\.\w{1,5}$/, '') || tab.title || 'dodo').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 100)}.${end}`;
};
const bring = async (x, url) => {
  x.more = word('reading');
  show();
  try {
    const answer = await fetch(url, { credentials: 'include' }), type = (answer.headers.get('content-type') || '').split(';')[0];
    if (!answer.ok || !KIND.test(type)) throw new Error(type);
    if (+answer.headers.get('content-length') > LIMIT) { answer.body.cancel(); holds(x, { size: LIMIT + 1 }); return; }
    const blob = await answer.blob();
    holds(x, new File([blob], naming(url, type), { type }));
  } catch { x.on = false; x.bad = word('unread'); show(); }
};

let page = {};
try { [{ result: page }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => ({ text: getSelection().toString().trim(), type: document.contentType }) }); } catch {}
page ||= {};
const type = KIND.test(page.type) ? page.type : /\.pdf($|[?#])/i.test(tab.url || '') ? 'application/pdf' : '';
$('title').value = (picked.text?.split('\n')[0] || (type && naming(tab.url, type)) || tab.title || '').replace(/\s+/g, ' ').trim().slice(0, 200);
$('note').value = (picked.text ? picked.text.length > 200 || picked.text.includes('\n') ? picked.text : '' : page.text || '').slice(0, 15000);

const address = web(picked.link) || web(tab.url);
if (address) extras.push({ name: word('link'), more: address, on: true, link: address });
if (type) { const x = { name: type === 'application/pdf' ? 'PDF' : word('image'), more: '', on: true }; extras.push(x); x.busy = bring(x, tab.url); }
if (picked.image) { const x = { name: word('image'), more: '', on: true }; extras.push(x); x.busy = bring(x, picked.image); }
const shot = { name: word('shot'), more: word('visible'), on: false, turn: async on => {
  shot.on = on;
  if (on && !shot.file) try {
    let blob = await (await fetch(await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' }))).blob();
    if (blob.size > LIMIT) blob = await (await fetch(await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 85 }))).blob();
    holds(shot, new File([blob], `${word('shot').toLowerCase()}.${blob.type === 'image/png' ? 'png' : 'jpg'}`, { type: blob.type }));
  } catch { shot.on = false; shot.bad = word('unshot'); }
  show();
} };
extras.push(shot);
show();
addEventListener('paste', ev => {
  for (const file of ev.clipboardData.files) { ev.preventDefault(); const x = { name: file.type.startsWith('image/') ? word('image') : word('file'), more: file.name, on: true }; extras.push(x); holds(x, file); }
});

const asked = new Map();
let count = 0, wake;
addEventListener('message', ({ source, origin, data }) => {
  if (source !== $('bridge').contentWindow || origin !== new URL(homes[to]).origin) return;
  if (data.ready) return wake?.();
  const wait = asked.get(data.id);
  asked.delete(data.id);
  if (data.error) wait?.[1](new Error(data.error)); else wait?.[0](data.done);
});
const ask = (job, input) => new Promise((ok, no) => { asked.set(++count, [ok, no]); $('bridge').contentWindow.postMessage({ id: count, job, input }, new URL(homes[to]).origin); });
const columns = () => {
  const b = boards.find(x => x.id === $('board').value), last = kept.places[to];
  $('column').replaceChildren(...b.columns.map((n, i) => new Option(n, i, false, last?.board === b.id && last.column === i)));
};
const connect = async next => {
  to = next;
  asked.clear();
  $('go').disabled = true;
  $('away').hidden = true;
  $('place').hidden = false;
  $('board').replaceChildren(new Option(word('opening')));
  $('column').replaceChildren(new Option('…'));
  try {
    await new Promise((ok, no) => { wake = ok; setTimeout(() => no(new Error('silent')), 4000); $('bridge').src = `${homes[to]}bridge.html#${chrome.i18n.getUILanguage().slice(0, 2)}`; });
    const found = await ask('boards');
    if (to !== next) return;
    boards = found;
    const last = boards.find(b => b.id === kept.places[to]?.board) || boards.find(b => !b.team) || boards[0];
    $('board').replaceChildren(...boards.map(b => new Option(b.name, b.id, false, b === last)));
    columns();
    $('go').disabled = false;
  } catch {
    if (to !== next) return;
    $('place').hidden = true;
    $('away').textContent = next === 'local' ? word('away', new URL(homes.local).host) : word('offline');
    $('away').hidden = false;
  }
};
$('homes').append(...Object.entries(homes).map(([id, url]) => {
  const row = document.createElement('label'), dot = document.createElement('input'), text = document.createElement('span');
  Object.assign(dot, { type: 'radio', name: 'home', value: id, checked: id === to });
  dot.addEventListener('change', () => connect(id));
  text.textContent = new URL(url).host;
  row.append(dot, text);
  return row;
}));
$('board').addEventListener('change', columns);
$('title').addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); $('form').requestSubmit(); } });

$('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  if ($('go').disabled) return;
  const title = $('title').value.replace(/\s+/g, ' ').trim();
  if (!title) return $('title').focus();
  $('go').disabled = true;
  $('said').textContent = word('saving');
  await Promise.all(extras.map(x => x.on && x.busy));
  const on = extras.filter(x => x.on && !x.bad), board = $('board').value, column = +$('column').value;
  try {
    const { id, lost } = await ask('add', { board, column, title, notes: [$('note').value.trim(), ...on.map(x => x.link)].filter(Boolean).join('\n\n'), files: on.map(x => x.file).filter(Boolean) });
    await chrome.storage.local.set({ to, places: { ...kept.places, [to]: { board, column } } });
    $('form').hidden = true;
    $('done').hidden = false;
    $('open').onclick = async () => { await chrome.tabs.create({ url: `${homes[to]}#task=${id}` }); close(); };
    if (lost.length) { $('lost').textContent = word('lost', lost.join(', ')); $('lost').hidden = false; } else setTimeout(close, 2500);
  } catch { $('said').textContent = word('unsaved'); $('go').disabled = false; }
});
connect(homes[to] ? to : 'cloud');
$('title').focus();
$('title').setSelectionRange($('title').value.length, $('title').value.length);
$('title').scrollTop = 0;
