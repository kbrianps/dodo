import { t as tr, locale } from './i18n.js';

const SYSTEMS = {
  windows: ['Windows', tr('Windows! Please do not update me right now.')], mac: ['macOS', tr('A Mac! Is there an adapter for my beak?')], linux: ['Linux', tr('Linux! I bet you will tell me which distro.')],
  android: ['Android', tr('Android! I miss when versions were named after sweets.')], ios: ['iOS', tr('An Apple in your hand! How is the battery? I can wait.')], chromeos: ['ChromeOS', tr('A Chromebook! Light as a feather. I know feathers.')]
};
const BROWSERS = {
  chrome: ['Chrome', tr('Chrome! How many tabs are open? You can tell me the truth.')], firefox: ['Firefox', tr('Firefox! A fox and a bird, what could go wrong?')], safari: ['Safari', tr('Safari! Good thing I was already extinct.')],
  edge: ['Edge', tr('Edge! So you are the one who uses it.')], opera: ['Opera', tr('Opera! I only sing coo.')], brave: ['Brave', tr('Brave! So am I, until a cat shows up.')], samsung: ['Samsung Internet', tr('Samsung Internet! You like to be different.')]
};
const CITIES = { Sao_Paulo: 'São Paulo', Belem: 'Belém', Cuiaba: 'Cuiabá', Maceio: 'Maceió', Araguaina: 'Araguaína', Santarem: 'Santarém', Bogota: 'Bogotá', Asuncion: 'Asunción', Zurich: 'Zürich' };

export const spot = (nav, touch) => {
  const ua = nav.userAgent;
  return {
    system: /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) || /macintosh/i.test(ua) && touch ? 'ios' : /cros/i.test(ua) ? 'chromeos' : /windows/i.test(ua) ? 'windows' : /mac os|macintosh/i.test(ua) ? 'mac' : /linux/i.test(ua) ? 'linux' : '',
    browser: nav.brave ? 'brave' : /edg(e|a|ios)?\//i.test(ua) ? 'edge' : /opr\/|opera/i.test(ua) ? 'opera' : /samsungbrowser/i.test(ua) ? 'samsung' : /firefox|fxios/i.test(ua) ? 'firefox' : /chrome|crios|chromium/i.test(ua) ? 'chrome' : /safari/i.test(ua) ? 'safari' : ''
  };
};

export const clock = (now, time) => {
  const hour = now.getHours(), day = now.getDay();
  if (hour < 5) return tr('It is {time}. Should we not both be asleep?', { time });
  if (hour < 8) return tr('{time} and already up? Early birds are my people.', { time });
  if (day === 5 && hour >= 16) return tr('Friday, {time}, and you are organising tasks?', { time });
  if (day === 0 || day === 6) return tr('It is the weekend! The tasks can wait. I cannot.');
  if (hour === 12) return tr('It is {time}. Have you had lunch? I had three tasks.', { time });
  return '';
};

export const gossip = () => {
  const { system, browser } = spot(navigator, navigator.maxTouchPoints > 1), now = new Date();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', name = zone.split('/').at(-1), city = zone.includes('/') && !zone.startsWith('Etc/') ? CITIES[name] || name.replaceAll('_', ' ') : '';
  return {
    hello: system && browser ? tr('{system} with {browser}? I know things. It stays between us.', { system: SYSTEMS[system][0], browser: BROWSERS[browser][0] }) : '',
    lines: [
      SYSTEMS[system]?.[1], city && tr('You are on {city} time. Did I get it right?', { city }), BROWSERS[browser]?.[1], clock(now, now.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })),
      matchMedia('(prefers-color-scheme:dark)').matches && tr('Dark mode! I hide better at night.'), matchMedia('(pointer:coarse)').matches && tr('I felt that finger.'),
      tr('Relax: every browser tells this to every site. I do not send it anywhere.')
    ].filter(Boolean)
  };
};
