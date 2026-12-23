import { existsSync, mkdirSync, readdirSync, watch, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const loadMods = async (dir, { define, store, run }) => {
  const list = [], hooks = [], routes = new Map();
  const fail = (mod, error) => { mod.error = String(error?.message || error); console.error(`Mod ${mod.id} was turned off:`, error); };
  const scan = async () => {
    const here = existsSync(dir) ? readdirSync(dir).sort() : [];
    for (const mod of [...list]) if (!here.includes(mod.id)) { mod.error = 'removed'; list.splice(list.indexOf(mod), 1); }
    for (const id of here) {
      if (!/^[a-z0-9-]+$/.test(id) || list.some(m => m.id === id)) continue;
      const mod = { id, client: existsSync(join(dir, id, 'client.js')), style: existsSync(join(dir, id, 'style.css')), error: '' }, file = join(dir, id, 'server.js');
      if (!mod.client && !mod.style && !existsSync(file)) continue;
      list.push(mod);
      if (!existsSync(file)) continue;
      try {
        const { default: start } = await import(pathToFileURL(file).href);
        await start({
          api: 1,
          on: (event, fn) => hooks.push({ mod, event, fn }),
          action: (name, description, input, fn, extra = {}) => define(`${id.replaceAll('-', '_')}_${name}`, description, input, (...args) => { if (mod.error) throw new Error(`Mod ${id} is off`); return fn(...args); }, { ...extra, mod: id }),
          route: (path, fn) => routes.set(`/mods/${id}/api/${path}`, { mod, fn }),
          data: store.modData(id),
          run: (name, input) => run(name, input, { person: 'v' })
        });
      } catch (error) { fail(mod, error); }
    }
  };
  await scan();
  const emit = (event, detail) => {
    for (const h of hooks) {
      if (h.event !== event || h.mod.error) continue;
      Promise.resolve().then(() => h.fn(structuredClone(detail))).catch(error => fail(h.mod, error));
    }
  };
  const route = async (path, req) => {
    const r = routes.get(path);
    if (!r || r.mod.error) return null;
    try { return await r.fn(req); } catch (error) { fail(r.mod, error); return new Response('Mod failed', { status: 500 }); }
  };
  const install = (id, files) => {
    if (!dir) return 'Mods are turned off';
    if (!/^[a-z0-9-]{1,40}$/.test(id || '')) return 'Use only lowercase letters, numbers and hyphens in the mod name';
    if (existsSync(join(dir, id))) return 'A mod with this name already exists';
    const all = Object.entries(files || {});
    if (!all.some(([n]) => n === 'client.js' || n === 'style.css')) return 'A mod needs client.js or style.css';
    if (all.some(([n, text]) => !/^(client\.js|style\.css|README\.md|public\/[\w-]+\.(js|css|svg|json))$/.test(n) || typeof text !== 'string')) return 'Only client.js, style.css, README.md and text files in public/ can be installed here';
    if (all.reduce((n, [, text]) => n + text.length, 0) > 1e6) return 'The mod is larger than 1 MB';
    for (const [n, text] of all) { mkdirSync(dirname(join(dir, id, n)), { recursive: true }); writeFileSync(join(dir, id, n), text); }
    return '';
  };
  const follow = changed => {
    if (!existsSync(dir)) return () => {};
    let wait;
    const w = watch(dir, { recursive: true }, () => { clearTimeout(wait); wait = setTimeout(changed, 250); });
    return () => { clearTimeout(wait); w.close(); };
  };
  return { list, emit, route, scan, install, follow };
};
