import { CALLERS } from './callers.js';
import { newId, server } from './sync.js';

let lang = location.hash === '#pt' ? 'pt' : 'en';
try { lang = localStorage.getItem('dodo-lang') || lang; } catch {}
const opening = document.documentElement.dataset.store === 'browser' ? import('./browser.js').then(m => m.connect({ lang })) : Promise.resolve(server);
const jobs = {
  boards: async link => (await link.state()).boards.map(({ id, name, team, columns, off = [] }) => ({ id, name, team, columns, off })),
  add: async (link, { board, column, title, notes, files }) => {
    const id = newId('k'), { results: [made] } = await link.run([{ action: 'create_task', input: { id, board, column, title, notes, assignees: ['v'] } }]);
    if (made.error) throw new Error(made.error);
    const lost = [];
    for (const file of files) try { if ((await link.upload(id, file)).error) lost.push(file.name); } catch { lost.push(file.name); }
    return { id, lost };
  }
};
addEventListener('message', async ({ origin, source, data }) => {
  if (!CALLERS.includes(origin) || source !== parent || !Object.hasOwn(jobs, data?.job)) return;
  try { source.postMessage({ id: data.id, done: await jobs[data.job](await opening, data.input) }, origin); } catch (error) { source.postMessage({ id: data.id, error: String(error.message || error) }, origin); }
});
if (parent !== window) for (const origin of CALLERS) parent.postMessage({ ready: true }, origin);
