(() => {
  const root = document.documentElement, read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const today = (now, lang) => {
    const year = now.getFullYear(), date = (now.getMonth() + 1) * 100 + now.getDate(), within = (from, to) => date >= from && date <= to;
    const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
    const easter = Math.round((Date.UTC(year, now.getMonth(), now.getDate()) - Date.UTC(year, Math.floor(f / 31) - 1, f % 31 + 1)) / 864e5);
    if (within(1229, 1231) || within(101, 102)) return 'newyear';
    if (within(1210, 1226)) return 'christmas';
    if (within(1025, 1031)) return 'halloween';
    if (lang === 'pt' ? within(610, 612) : within(212, 214)) return 'valentine';
    if (lang === 'pt' && within(613, 630)) return 'junina';
    if (easter >= -3 && easter <= 1) return 'easter';
    const carnival = easter >= -51 && easter <= -47;
    if (carnival && lang === 'pt') return 'carnaval';
    try {
      const moon = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(now).map(x => [x.type, x.value]));
      if (moon.month === '1' && moon.day <= 5) return 'lunar';
    } catch {}
    return carnival ? 'carnaval' : '';
  };
  root.dataset.today = today(new Date(), read('dodo-lang'));
  if ('site' in root.dataset) return;
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); window.dodoInstall = ev; });
  if (/^#add\?(.*&)?quick=1(&|$)/.test(location.hash)) root.dataset.quick = '';
  root.dataset.loading = read('dodo-welcomed') ? 'back' : 'first';
  if (root.dataset.loading === 'first') root.dataset.feast = root.dataset.today;
  try {
    const { look, paint, scheme, quiet, pick, feast, dress } = JSON.parse(read('dodo-paint'));
    root.dataset.look = look;
    root.dataset.paint = paint;
    root.dataset.feast = feast || '';
    root.dataset.dress = dress || '';
    root.style.colorScheme = scheme;
    root.style.setProperty('--pick', pick);
    root.toggleAttribute('data-quiet', quiet);
  } catch {}
  requestAnimationFrame(() => {
    const files = ['sync', 'voice', 'feathers', 'holidays', 'gossip', 'keep', 'avatar', 'i18n', 'pt', 'modkit', 'welcome', `help.${read('dodo-lang') === 'pt' ? 'pt' : 'en'}`];
    if (root.dataset.store === 'browser') files.push('browser', 'actions', 'engine', 'seed', 'seed.pt');
    for (const file of files) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: `./${file}.js` }));
  });
})();
