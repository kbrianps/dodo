const DAY = 864e5;
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const record = () => { let r = read('dodo-copy'); if (!r?.since) save('dodo-copy', r = { since: new Date().toISOString() }); return r; };

export const lastCopy = () => record().at || '';
export const copied = () => { const now = new Date().toISOString(); save('dodo-copy', { since: now, at: now }); };
export const later = () => save('dodo-copy', { ...record(), later: new Date(Date.now() + 7 * DAY).toISOString() });
export const copyDue = (tasks, now = Date.now()) => {
  const { since, at, later: until } = record();
  return now - Date.parse(since) > (at ? 14 : 7) * DAY && !(until && now < Date.parse(until)) && tasks.some(k => k.u > since);
};

export const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
export const installer = () => window.dodoInstall;
export const install = async () => {
  const ask = window.dodoInstall;
  if (!ask) return false;
  window.dodoInstall = null;
  ask.prompt();
  return (await ask.userChoice).outcome === 'accepted';
};
export const apple = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || /macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1;

export const offline = async fresh => {
  if (!navigator.serviceWorker) return;
  const reg = await navigator.serviceWorker.register('./sw.js');
  const tell = worker => fresh(() => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage('update');
  });
  if (reg.waiting && navigator.serviceWorker.controller) tell(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    worker.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) tell(worker); });
  });
};
