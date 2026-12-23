import { t } from './i18n.js';

const shade = (hex, by) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) + by * 255))).toString(16).padStart(2, '0')).join('');
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const both = f => f(44) + f(76);
const mirror = inside => inside + `<g transform="matrix(-1 0 0 1 120 0)">${inside}</g>`;
const word = (x, y, size, fill, text) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}">${text}</text>`;
const INK = '#1b2733';
const BODY = 'M17 126c0-28 16-42 43-42s43 14 43 42z', COAT = 'M15 126c0-30 17-44 45-44s45 14 45 44z';
const HEAD = 'M60 17c25 0 39 15 39 37S84 91 60 91 21 76 21 54s14-37 39-37z';
const HOOD = 'M60 10c30 0 46 18 46 45S88 96 60 96 14 82 14 55s16-45 46-45zM60 25c-20 0-32 11-32 30s12 33 32 33 32-14 32-33-12-30-32-30z';
const hood = c => p(HOOD, c, 'fill-rule="evenodd"');
const star = (x, y, r, fill) => p(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('') + 'z', fill, `stroke="${fill}" stroke-width="2" stroke-linejoin="round"`);
const heart = (x, y, s, fill) => p(`M${x} ${y + s}C${x - s * 1.7} ${y - s * .1} ${x - s} ${y - s * 1.3} ${x} ${y - s * .45}C${x + s} ${y - s * 1.3} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}z`, fill, `stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"`);

export const RACES = { mauritius: ['Mauritius', '#6ea7bd'], reunion: ['Réunion', '#f4ecdf'], rodrigues: ['Rodrigues', '#b98157'], gum: ['Bubblegum', '#ff9cc0'], avocado: ['Avocado', '#7ccb68'], grape: ['Grape', '#a487ec'], gold: ['Gold', '#ffcb4d'], lagoon: ['Lagoon', '#41c3b4'], coal: ['Charcoal', '#5a6675'] };
export const BEAKS = { orange: ['Orange', '#ffa62b'], lemon: ['Lemon', '#ffd84f'], pink: ['Pink', '#ff8fa8'], ash: ['Ash', '#aebbc4'], red: ['Red', '#f2604c'], ink: ['Black', '#4a5561'] };
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const GROUNDS = {
  teal: ['Turquoise', '#0d7f8b'], sun: ['Sun', '#ffd166'], coral: ['Coral', '#ef7a5a'], sky: ['Sky', '#8ecae6'], mint: ['Mint', '#a8dfc1'], lilac: ['Lilac', '#c9b6ea'], night: ['Night', '#1f2a44'], sand: ['Sand', '#ecdfc6'],
  rays: ['Rays', '#ffd166', () => many(9, i => { const a = i * 40 * Math.PI / 180, b = a + .35, q = t => `${(60 + Math.cos(t) * 110).toFixed(1)} ${(54 + Math.sin(t) * 110).toFixed(1)}`; return p(`M60 54L${q(a)}L${q(b)}z`, '#ffbd3d'); })],
  dots: ['Dots', '#ef7a5a', () => many(49, i => dot(i % 7 * 20 + (Math.floor(i / 7) % 2 ? 10 : 0) - 4, Math.floor(i / 7) * 20 - 6, 4, '#ffd9c9'))],
  stripes: ['Stripes', '#8ecae6', () => many(9, i => p(`M${i * 30 - 130} 120L${i * 30 + 2} -12h15L${i * 30 - 115} 120z`, '#b9e0f2'))],
  confetti: ['Confetti', '#5b3f8f', () => many(34, i => `<rect x="${i * 47 % 128 - 4}" y="${i * 71 % 126 - 10}" width="5" height="9" rx="1.5" fill="${['#ffc928', '#ef7a5a', '#7be0d2', '#ff9db0'][i % 4]}" transform="rotate(${i * 53 % 180} ${i * 47 % 128 - 2} ${i * 71 % 126 - 6})"/>`)],
  space: ['Space', '#17203a', () => many(26, i => dot(i * 53 % 130 - 4, i * 37 % 110 - 10, i % 3 ? 1 : 1.8, '#fff')) + dot(102, 12, 11, '#ef7a5a') + line('M86 18c10 2 24-4 32-12', '#ffd9c9', 3)],
  beach: ['Beach', '#8ecae6', () => dot(100, 12, 13, '#ffd166') + p('M-6 66h132v30H-6z', '#1a93a8') + line('M-6 74c12-5 20 5 32 0s20 5 32 0 20 5 32 0 20 5 36 0', '#bfeaf0', 2.5) + p('M-6 92c40-8 90-8 132 0v30H-6z', '#f0d9a8')],
  rio: ['Rio', '#ffb27a', () => dot(28, 20, 14, '#ffe08a') + p('M-6 92c10-14 22-20 34-20 6 0 10 2 14 6 6-40 18-58 28-58s20 18 26 56c8-10 18-12 30-10v56H-6z', '#7a4f8a') + p('M-6 94c30-8 96-8 132 0v28H-6z', '#5b3f78')],
  forest: ['Forest', '#cfeccb', () => many(6, i => p(`M${i * 26 - 16} 122l20-${i % 2 ? 88 : 68} 20 ${i % 2 ? 88 : 68}z`, i % 2 ? '#4f9d63' : '#7cc08a'))]
};
const ball = x => dot(x, 51, 11, '#fff') + dot(x + (60 - x) / 8, 52, 7.6, INK) + dot(x + (60 - x) / 8 + 2.6, 48.6, 2.8, '#fff') + dot(x + (60 - x) / 8 - 2.8, 55, 1.4, '#fff');
const small = x => dot(x, 51, 11, '#fff') + dot(x + (60 - x) / 6, 53, 6, INK) + dot(x + (60 - x) / 6 + 2, 51, 1.9, '#fff');
export const EYES = {
  open: ['Bright', () => both(ball)],
  sleepy: ['Unbothered', c => both(x => small(x) + p(`M${x - 11.6} 51.500a11.6 11.6 0 0 1 23.2 0z`, shade(c, -.1)))],
  happy: ['Happy', () => both(x => line(`M${x - 8} 54c2-9 14-9 16 0`, INK, 4.2))],
  wink: ['Winking', () => ball(44) + line('M68 53c3-5 13-5 16 0', INK, 4.2)],
  angry: ['Fierce', c => both(small) + mirror(p('M30 35l25 9.500v5L31 43z', shade(c, -.32)))],
  love: ['In love', () => both(x => heart(x, 51, 9.5, '#f0405e'))],
  star: ['Starry', () => both(x => star(x, 51, 9.5, '#ffb800'))],
  shy: ['Teary', () => both(x => dot(x, 51, 11.5, INK) + dot(x + 3, 47, 4, '#fff') + dot(x - 4, 55, 2.2, '#fff') + dot(x + 3, 57, 1.5, '#fff'))]
};
export const HATS = {
  none: ['None', () => ''],
  cap: ['Cap', () => p('M27 34C26 4 94 4 93 34z', '#f2604c') + p('M60 11c-9 6-12 14-12 23h24c0-9-3-17-12-23z', '#ff8371') + p('M25 32c20-7 50-7 70 0 5 3 5 10-1 9-20-6-48-6-68 0-6 1-6-6-1-9z', '#cf4334') + dot(60, 11, 3.2, '#cf4334') + word(60, 30, 13, '#fff', 'd')],
  top: ['Top hat', () => p('M37-9h46l-3 34H40z', '#2b3542') + p('M39 13h42l-1 9H40z', '#f2604c') + oval(60, 25, 37, 6.5, '#2b3542') + p('M43-5h5l1 15h-4z', '#4c5a6b')],
  beanie: ['Beanie', () => dot(60, 0, 8, '#fff') + p('M27 32C25 0 95 0 93 32z', '#4a93e0') + line('M46 11v14M60 8v16M74 11v14', '#3a7cc4', 3) + box(23, 23, 74, 13, 6.5, '#2f6cb0')],
  crown: ['Crown', () => p('M33 31L27 3l18 12L60-6l15 21L93 3l-6 28z', '#ffc928', 'stroke="#ffc928" stroke-width="3" stroke-linejoin="round"') + box(32, 24, 56, 8, 3, '#eda900') + dot(60, 14, 4, '#f0405e') + dot(41, 18, 2.8, '#4a93e0') + dot(79, 18, 2.8, '#4a93e0')],
  straw: ['Straw hat', () => oval(60, 28, 49, 9, '#f2cf7e') + p('M34 27C34-4 86-4 86 27c-14 5-38 5-52 0z', '#f8dc97') + p('M34 20c14 5 38 5 52 0v8c-14 5-38 5-52 0z', '#f2604c')],
  chef: ['Chef', () => dot(41, 7, 13, '#fff') + dot(79, 7, 13, '#fff') + dot(60, 2, 15, '#fff') + box(38, 6, 44, 26, 4, '#fff') + line('M50 12v11M60 10v13M70 12v11', '#d5dde3', 2.5) + box(37, 25, 46, 8, 3, '#e9eef2')],
  viking: ['Viking', () => mirror(p('M31 25C15 24 8 9 13-6c6 12 12 15 24 16z', '#fff3da')) + p('M27 32C25 0 95 0 93 32z', '#a9b7c2') + p('M55 8h10v27H55z', '#8897a4') + box(24, 26, 72, 9, 4.5, '#7b8a97') + [34, 47, 73, 86].map(x => dot(x, 30.5, 2, '#dfe6eb')).join('')],
  phones: ['Headphones', () => line('M20 50C17 4 103 4 100 50', '#2b3542', 7) + mirror(box(11, 42, 16, 27, 8, '#f2604c') + box(22, 45, 6, 21, 3, '#2b3542'))],
  grad: ['Graduate', () => p('M36 16h48v15c-13 6-35 6-48 0z', '#2b3542') + p('M60-6l46 17-46 17-46-17z', '#3d4a5a', 'stroke="#3d4a5a" stroke-width="2" stroke-linejoin="round"') + line('M60 11l33 6v16', '#ffc928', 2.8) + box(90, 31, 6, 10, 2.5, '#ffc928')],
  bow: ['Bow', () => `<g transform="rotate(16 82 22)">${p('M82 22L64 11c-4 7-4 15 0 22zM82 22l18-11c4 7 4 15 0 22z', '#f0567f', 'stroke="#f0567f" stroke-width="4" stroke-linejoin="round"')}${dot(82, 22, 6, '#c93a62')}</g>`],
  party: ['Party', () => p('M36 29L60-10l24 39c-14 6-34 6-48 0z', '#a487ec') + p('M49 8l22 12 5 8-34-10z', '#ffcb4d') + dot(60, -8, 6, '#f0567f') + dot(52, 25, 2.8, '#41c3b4') + dot(62, 6, 2.5, '#fff')],
  cowboy: ['Cowboy', () => p('M9 20c8 8 24 12 51 12s43-4 51-12c3 13-18 21-51 21S6 33 9 20z', '#a0693e') + p('M33 30c0-26 8-36 16-34 5 1 7 5 11 5s6-4 11-5c8-2 16 8 16 34-16 5-38 5-54 0z', '#b97e4e') + p('M33 24c16 5 38 5 54 0v7c-16 5-38 5-54 0z', '#6f4323')],
  flowers: ['Flowers', () => [[29, 31, '#f0567f'], [44, 22, '#ffcb4d'], [60, 19, '#ff9cc0'], [76, 22, '#a487ec'], [91, 31, '#f2604c']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => dot((x + Math.cos(a * Math.PI / 180) * 4.6).toFixed(1), (y + Math.sin(a * Math.PI / 180) * 4.6).toFixed(1), 4, c)).join('') + dot(x, y, 3, '#fff6d6')).join('')]
};
export const GLASSES = {
  none: ['None', () => ''],
  round: ['Round', () => both(x => dot(x, 51, 14.5, 'rgb(255 255 255/.18)', `stroke="${INK}" stroke-width="3.2"`)) + line('M58.5 49.500h3', INK, 3.2)],
  dark: ['Shades', () => p('M25 40h70c4 0 4 4 3 6-1 14-8 20-20 20-10 0-14-8-16-17h-4c-2 9-6 17-16 17-12 0-19-6-20-20-1-2-1-6 3-6z', '#18212b') + line('M34 46l-3 9M70 46l-3 9', '#5f7285', 3.2)],
  pixel: ['Deal with it', () => p('M22 41h76v6h-5v6h-5v5h-5v5H70v-5h-5v-6h-5v-4h-3v4h-5v6h-5v5H34v-5h-5v-5h-5v-6h-2z', '#10161c') + p('M35 47h5v5h-5zM40 52h5v5h-5zM71 47h5v5h-5zM76 52h5v5h-5z', '#fff')],
  heart: ['Hearts', () => both(x => heart(x, 51, 13.5, '#f0405e') + line(`M${x - 8} 48c0-3 2-4 4-4`, '#ffb3c0', 2.6)) + line('M57 48h6', '#c92a48', 3.4)],
  monocle: ['Monocle', () => dot(76, 51, 14, 'rgb(255 255 255/.2)', 'stroke="#eda900" stroke-width="3.4"') + line('M88 59c7 12 3 24-3 32', '#eda900', 2)],
  three: ['3D', () => box(25, 37, 70, 28, 6, '#fff') + box(30, 42, 25, 18, 3, '#f0405e') + box(65, 42, 25, 18, 3, '#35b4ec') + line('M35 47l5-2M70 47l5-2', '#fff', 2.2)],
  patch: ['Eye patch', () => line('M23 41C44 33 76 33 97 43', INK, 3) + p('M63 40c8-3 18-3 26 1 1 13-3 23-13 23S62 54 63 40z', INK)]
};
export const CLOTHES = {
  none: ['None', () => ''],
  shirt: ['T-shirt', () => p(COAT, '#f2604c') + line('M42 90c8 10 28 10 36 0', '#fff', 4) + star(60, 112, 7, '#ffcb4d')],
  suit: ['Suit', () => p(COAT, '#34455a') + p('M42 84l18 30 18-30z', '#fff') + p('M55 98h10l3 28H52z', '#f0405e') + p('M54 93h12l-2 8h-8z', '#c92a48') + mirror(p('M42 82l-9 7 6 13-6 3 21 21 5-9z', '#46596f'))],
  hoodie: ['Hoodie', () => p(COAT, '#6d7fe0') + p('M32 88c6 16 50 16 56 0l5 6c-8 20-58 20-66 0z', '#5465c4') + line('M51 104v14M69 104v14', '#fff', 3)],
  bowtie: ['Bow tie', () => p('M60 99L43 90c-3 6-3 12 0 18zM60 99l17-9c3 6 3 12 0 18z', '#f0405e', 'stroke="#f0405e" stroke-width="3" stroke-linejoin="round"') + dot(60, 99, 5, '#c92a48')],
  scarf: ['Scarf', () => p('M29 84c14 11 48 11 62 0l4 11c-16 13-54 13-70 0z', '#2fa866') + p('M70 97l15-3 4 32H72z', '#2fa866') + line('M73 106l13-1M74 115l13-1', '#bff0d4', 3)],
  cape: ['Hero', () => p('M22 86C8 96 4 112 4 126h112c0-14-4-30-18-40z', '#e23b4c') + p(BODY, '#3478d8') + p('M45 100h30l3 7-18 17-18-17z', '#ffcb4d', 'stroke="#ffcb4d" stroke-width="2" stroke-linejoin="round"') + word(60, 116, 14, '#e23b4c', 'D')],
  beach: ['Hawaiian', () => p(COAT, '#1fb3a0') + p('M44 84l16 22 16-22z', '#fff4dc') + mirror(p('M44 82l-10 7 12 14 13 6z', '#37cbb8')) + [[30, 108], [42, 118], [90, 108], [78, 118]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => dot((x + Math.cos(a * Math.PI / 180) * 3.2).toFixed(1), (y + Math.sin(a * Math.PI / 180) * 3.2).toFixed(1), 2.8, '#fff')).join('') + dot(x, y, 2.2, '#ffcb4d')).join('')],
  chain: ['Gold chain', () => line('M36 88c4 24 44 24 48 0', '#ffc928', 5) + dot(60, 111, 9, '#ffc928', 'stroke="#eda900" stroke-width="2"') + word(60, 115.5, 13, '#8a5c00', 'd')]
};
export const SUITS = {
  none: ['None', {}],
  kong: ['Dodo Kong', { body: () => p(COAT, '#6b4630') + oval(60, 122, 22, 20, '#c99a70') + p('M52 94h16l3 26-11 6-11-6z', '#f0405e') + word(60, 113, 11, '#ffdf6b', 'DK'), hood: () => mirror(dot(15, 54, 10, '#6b4630') + dot(15, 54, 5.5, '#c99a70')) + hood('#6b4630') + p('M44 12c2-9 8-14 17-14-3 4-3 6-1 8 4-4 9-5 14-3-5 2-7 5-7 10z', '#6b4630') }],
  zilla: ['Dodozilla', { back: () => mirror(p('M22 34L4 26l6 17-13 6 15 9-9 13 17-1z', '#b6f28a')) + p('M44 14l4-17 12-8 12 8 4 17z', '#b6f28a'), body: () => p(COAT, '#3aa66b') + oval(60, 124, 23, 26, '#c8f2a6') + line('M46 108h28M43 117h34', '#8fd07c', 3), hood: () => hood('#3aa66b') + mirror(p('M42 13l-4-9 12 5z', '#2b8553') + dot(30, 24, 2.6, '#2b8553') + dot(24, 34, 2, '#2b8553')) }],
  fox: ['Dodo Mozila', { back: () => p('M76 126c26-2 44-18 42-44-2-18-14-28-10-44-18 10-20 26-16 40 4 16-4 30-16 48z', '#ff7a1a') + p('M98 116c14-10 18-26 10-44-2 18-4 30-10 44z', '#ffcb4d'), body: () => p(COAT, '#ff8a2b') + p('M40 88c4 20 12 30 20 34 8-4 16-14 20-34z', '#fff3e0'), hood: () => mirror(p('M20 40L16 0l28 14z', '#ff7a1a', 'stroke="#ff7a1a" stroke-width="4" stroke-linejoin="round"') + p('M25 28L23 9l13 7z', '#5b3a8c')) + hood('#ff8a2b') + mirror(p('M15 62c4 16 14 28 30 32-8-8-14-16-17-30z', '#fff3e0')) }],
  titan: ['Dodanos', { body: () => p(COAT, '#2f5ea8') + mirror(p('M15 126c0-22 8-35 24-41l5 41z', '#ffc23d')) + ['#f0405e', '#a487ec', '#35b4ec', '#3cc278', '#ff8a2b'].map((c, i) => dot(46 + i * 7, 109, 3, c)).join(''), hood: () => p('M18 62C10 4 110 4 102 62l-11 14-2-34c-6-6-14-9-23-9l-6 9-6-9c-9 0-17 3-23 9l-2 34z', '#ffc23d') + p('M54 9h12l-2 25-4 6-4-6z', '#eda400') + line('M25 45v18M95 45v18', '#eda400', 3), over: c => line('M50 86v5M57 88v5M64 88v5M71 86v5', shade(c, -.2), 2.5) }],
  doom: ['Doodom', { body: () => p(COAT, '#5f9a48') + box(40, 100, 40, 28, 5, '#457534') + line('M48 108h24M48 116h24', '#a6da83', 3) + mirror(oval(24, 100, 13, 12, '#78b35e')), hood: () => p('M60 6c32 0 48 20 47 50-1 24-14 38-22 40l-6-14 11-18V37H30v27l11 18-6 14C27 94 14 80 13 56 12 26 28 6 60 6z', '#6fae55') + p('M54 7h12v24H54z', '#8bcb70') + mirror(box(11, 48, 9, 20, 4, '#457534')), over: () => box(28, 36, 64, 31, 9, 'rgb(120 220 255/.32)', 'stroke="#457534" stroke-width="4"') + line('M37 44l-3 9M46 42l-5 14', '#fff', 3) }],
  lingo: ['Dodolingo', { body: () => p(COAT, '#58cc02') + oval(60, 124, 24, 26, '#b9f06b') + mirror(p('M15 126c0-18 5-28 14-34 6 12 5 24 1 34z', '#47a302')), hood: () => p('M18 34C14 18 16 6 20-3c9 9 20 13 40 13s31-4 40-13c4 9 6 21 2 37z', '#58cc02') + hood('#58cc02') + mirror(p('M28 41c4-8 12-13 22-11-8 3-14 7-18 14z', '#89e219')) }],
  dolphin: ['Dodolphin', { body: () => p(COAT, '#3f9fe6') + oval(60, 124, 23, 27, '#e4f6ff') + mirror(p('M20 96C6 96-2 104-5 116c10-3 18-3 25 0z', '#2f86cc')), hood: () => p('M50 16C50-2 60-12 78-12c-8 8-8 18-4 30z', '#2f86cc') + hood('#3f9fe6') + mirror(line('M27 26c4-5 8-8 13-10', '#8fd0ff', 4)), front: () => p('M-8 116c12-8 22-8 34 0s22 8 34 0 22-8 34 0 22 8 34 0v14H-8z', '#bfeaff') }],
  astro: ['Astrododo', { body: () => p(COAT, '#f3f6f9') + box(42, 104, 36, 18, 5, '#c9d5de') + dot(50, 113, 3.4, '#f0405e') + dot(60, 113, 3.4, '#ffcb4d') + dot(70, 113, 3.4, '#3cc278') + mirror(line('M22 112c3-6 7-10 12-13', '#4a93e0', 4)), over: () => dot(60, 52, 49, 'rgb(170 225 255/.18)', 'stroke="#f3f6f9" stroke-width="7"') + line('M24 40c4-12 12-20 24-24', '#fff', 5) + dot(20, 51, 2.8, '#fff') }],
  ninja: ['Dodo Ninja', { body: () => p(COAT, '#2f3a49') + line('M40 90l36 36M80 90l-36 36', '#f0405e', 5), hood: () => p('M60 12c29 0 45 17 45 43S88 96 60 96 15 81 15 55s16-43 45-43zM26 52c0 10 4 16 12 16h44c8 0 12-6 12-16s-6-14-14-14H40c-8 0-14 4-14 14z', '#2f3a49', 'fill-rule="evenodd"') + p('M100 27l18-9-4 12 8 8-20-1z', '#d12b45', 'stroke="#d12b45" stroke-width="2" stroke-linejoin="round"') + p('M18 31c26-10 58-10 84 0l2 10c-28-9-60-9-88 0z', '#f0405e') }],
  vampire: ['Dodracula', { back: () => mirror(p('M60 126L4 126C0 96 4 74 16 58c6 18 22 34 44 42z', '#232c39') + p('M54 108C34 98 22 84 17 70c-4 12-4 24 0 36z', '#f0405e')), body: () => p(BODY, '#2f3a49') + p('M42 86l18 36 18-36z', '#fff') + dot(60, 101, 5, '#f0405e', 'stroke="#ffc928" stroke-width="2.5"'), hood: () => p('M22 52C18 24 34 13 60 13s42 11 38 39c-3-10-8-16-15-20-7 1-13 3-23 13-10-10-16-12-23-13-7 4-12 10-15 20z', '#232c39') + line('M36 22c6-4 12-5 18-5', '#4c5a6b', 3), over: () => mirror(p('M46 80l3 8 3-7z', '#fff')) }]
};
const PARTS = { race: RACES, beak: BEAKS, eyes: EYES, hat: HATS, glasses: GLASSES, clothes: CLOTHES, suit: SUITS, ground: GROUNDS };
for (const all of Object.values(PARTS)) for (const x of Object.values(all)) x[0] = t(x[0]);
const BASE = { race: 'mauritius', beak: 'orange', eyes: 'open', hat: 'none', glasses: 'none', clothes: 'none', suit: 'none', ground: 'sun' };
export const TABS = { ground: t('Background'), race: t('Breed'), beak: t('Beak'), eyes: t('Eyes'), hat: t('Hat'), glasses: t('Glasses'), clothes: t('Clothes'), suit: t('Costume') };
export const partsOf = tab => PARTS[tab];
export const pack = a => 'dodo:' + Object.keys(BASE).map(k => a[k]).join('.');
export const unpack = s => { const all = String(s).slice(5).split('.'); return Object.fromEntries(Object.keys(BASE).map((k, i) => [k, Object.hasOwn(PARTS[k], all[i]) ? all[i] : BASE[k]])); };
export const random = () => { const any = k => { const all = Object.keys(PARTS[k]); return all[Math.floor(Math.random() * all.length)]; }; return { ...Object.fromEntries(Object.keys(BASE).map(k => [k, any(k)])), ...Math.random() < .7 && { suit: 'none' } }; };
const make = (id, name, parts) => [id, t(name), { ...BASE, ...parts }];
export const PRESETS = [
  make('classic', 'Classic', {}),
  make('stylish', 'Stylish', { race: 'grape', glasses: 'dark', hat: 'cap', clothes: 'chain', ground: 'mint' }),
  make('handsome', 'Handsome', { race: 'reunion', eyes: 'wink', clothes: 'suit', ground: 'coral' }),
  make('boss', 'The boss', { race: 'coal', eyes: 'sleepy', hat: 'top', glasses: 'monocle', clothes: 'suit', ground: 'sand' }),
  make('queen', 'Royalty', { race: 'gum', beak: 'lemon', hat: 'crown', clothes: 'cape', ground: 'lilac' }),
  make('beach', 'On holiday', { race: 'gold', eyes: 'happy', hat: 'straw', clothes: 'beach', ground: 'beach' }),
  make('nerd', 'Nerd', { glasses: 'round', hat: 'grad', clothes: 'bowtie', ground: 'mint' }),
  make('gamer', 'Gamer', { race: 'lagoon', glasses: 'pixel', hat: 'phones', clothes: 'hoodie', ground: 'night' }),
  make('viking', 'Viking', { race: 'rodrigues', eyes: 'angry', hat: 'viking', clothes: 'scarf', ground: 'sky' }),
  make('spring', 'Springtime', { race: 'reunion', beak: 'pink', eyes: 'happy', hat: 'flowers', ground: 'forest' }),
  make('chef', 'Chef', { race: 'gold', eyes: 'star', hat: 'chef', clothes: 'scarf', ground: 'dots' }),
  make('unbothered', 'Unbothered', { eyes: 'sleepy', hat: 'beanie', clothes: 'hoodie', ground: 'lilac' }),
  make('kong', 'Dodo Kong', { race: 'rodrigues', eyes: 'angry', suit: 'kong', ground: 'sun' }),
  make('zilla', 'Dodozilla', { race: 'avocado', eyes: 'angry', suit: 'zilla', ground: 'night' }),
  make('fox', 'Dodo Mozila', { race: 'gold', beak: 'ink', suit: 'fox', ground: 'lilac' }),
  make('titan', 'Dodanos', { race: 'grape', beak: 'ash', eyes: 'angry', suit: 'titan', ground: 'space' }),
  make('doom', 'Doodom', { race: 'rodrigues', eyes: 'angry', suit: 'doom', ground: 'coral' }),
  make('lingo', 'Dodolingo', { race: 'avocado', suit: 'lingo', ground: 'sky' }),
  make('dolphin', 'Dodolphin', { eyes: 'happy', suit: 'dolphin', ground: 'sand' }),
  make('astro', 'Astrododo', { suit: 'astro', ground: 'space' }),
  make('ninja', 'Dodo Ninja', { eyes: 'angry', suit: 'ninja', ground: 'mint' }),
  make('vampire', 'Dodracula', { race: 'reunion', beak: 'red', eyes: 'sleepy', suit: 'vampire', ground: 'lilac' })
];
const part = (name, inside) => inside && `<g class="a-${name}">${inside}</g>`;
export const paint = a => {
  const c = RACES[a.race][1], b = BEAKS[a.beak][1], [, ground, scene] = GROUNDS[a.ground], suit = SUITS[a.suit][1], plain = a.suit === 'none', dark = shade(c, -.09), light = shade(c, .12);
  const feathers = p('M57 22C44 16 40 6 44-4c4 3 7 7 9 12 0-7 3-13 9-17 3 6 4 11 2 17 4-4 8-6 14-6-1 9-8 17-17 20z', dark, `stroke="${dark}" stroke-width="2" stroke-linejoin="round"`);
  const beak = p('M52 82c2 9 14 9 16 0z', shade(b, -.36)) + p('M60 52c7 0 10 4 11 9 2 6 11 6 11 14 0 7-7 9-13 8-2 5-5 8-9 8s-7-3-9-8c-6 1-13-1-13-8 0-8 9-8 11-14 1-5 4-9 11-9z', b)
    + p('M50.5 79c3 3 16 3 19 0l-.5 4c-2 5-5 8-9 8s-7-3-9-8z', shade(b, -.16)) + line('M56 57c1.5-1.5 4-2 6-1.5', shade(b, .16), 3) + oval(53.5, 70, 2, 2.6, shade(b, -.34)) + oval(66.5, 70, 2, 2.6, shade(b, -.34));
  const skull = p(HEAD, c) + p('M60 91c24 0 39-15 39-37 0-6-1-12-4-17 1 28-14 42-40 45-12 1-21-2-27-6 7 10 18 15 32 15z', dark) + oval(43, 53, 18, 19, light) + oval(77, 53, 18, 19, light) + p('M43 60h34v14H43z', light);
  const cheeks = oval(32, 68, 6.5, 4.2, '#ff6f7d', 'opacity=".42"') + oval(88, 68, 6.5, 4.2, '#ff6f7d', 'opacity=".42"');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -12 132 132"><mask id="dodo-round"><circle cx="60" cy="54" r="65.5" fill="#fff"/></mask><g mask="url(#dodo-round)">'
    + part('ground', p('M-6-12h132v132H-6z', ground) + (scene ? scene() : ''))
    + '<g class="a-all">' + (suit.back ? suit.back() : '')
    + part('body', plain && !['none', 'bowtie', 'scarf', 'chain'].includes(a.clothes) ? '' : suit.body ? suit.body() : p(BODY, c) + oval(60, 122, 24, 24, light) + mirror(p('M17 126c0-16 5-26 13-32 6 12 5 22 1 32z', dark)))
    + (plain ? part('clothes', CLOTHES[a.clothes][1]()) : '')
    + part('head', (suit.hood || !['none', 'phones', 'bow', 'flowers', 'crown'].includes(a.hat) && plain ? '' : part('tuft', feathers)) + skull + (suit.hood ? suit.hood() : '') + cheeks + part('eyes', EYES[a.eyes][1](c)) + part('beak', beak) + (suit.over ? suit.over(c) : '') + part('glasses', GLASSES[a.glasses][1]()) + (plain ? part('hat', HATS[a.hat][1]()) : ''))
    + (suit.front ? suit.front() : '') + '</g></g></svg>';
};
const POP = 'cubic-bezier(.3,1.5,.5,1)', out = 'cubic-bezier(.16,1,.3,1)';
const MOVES = {
  ready: ['all', [{ transform: 'translateY(90px)' }, { transform: 'translateY(-9px) scaleY(1.04)', offset: .6 }, { transform: 'none' }], 520, out],
  random: ['all', [{ transform: 'rotate(-14deg) scale(.86)' }, { transform: 'rotate(10deg) scale(1.05)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 480, out],
  ground: ['ground', [{ clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(75% at 50% 55%)' }], 520, out],
  race: ['all', [{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(.95,1.07)' }, { transform: 'none' }], 460, 'ease-out'],
  beak: ['beak', [{ transform: 'none' }, { transform: 'translateX(9px) scale(1.18)' }, { transform: 'translateX(-2px) rotate(8deg)' }, { transform: 'none' }], 380, 'ease-out'],
  eyes: ['eyes', [{ transform: 'scaleY(.05)' }, { transform: 'scaleY(1.2)' }, { transform: 'scaleY(.05)' }, { transform: 'none' }], 420, 'ease-out'],
  hat: ['hat', [{ transform: 'translateY(-70px) rotate(-14deg)' }, { transform: 'translateY(5px) rotate(3deg)', offset: .55 }, { transform: 'translateY(-4px)', offset: .78 }, { transform: 'none' }], 520, 'ease-in-out'],
  glasses: ['glasses', [{ transform: 'translateX(70px) rotate(18deg)' }, { transform: 'translateX(-5px)', offset: .7 }, { transform: 'none' }], 420, out],
  clothes: ['clothes', [{ transform: 'translateY(48px)' }, { transform: 'translateY(-4px)', offset: .7 }, { transform: 'none' }], 440, out],
  suit: ['all', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 560, POP]
};
export const move = (svg, kind) => {
  const [group, frames, duration, easing] = MOVES[kind];
  (svg.querySelector('.a-' + group) || svg.querySelector('.a-head')).animate(frames, { duration, easing });
};
