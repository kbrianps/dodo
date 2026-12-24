import { t } from './i18n.js';

const shade = (hex, by) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) + by * 255))).toString(16).padStart(2, '0')).join('');
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const word = (x, y, size, fill, text) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}">${text}</text>`;
const INK = '#1b2733';
const BODY = 'M4 126c0-20 6-30 14-38 6-6 8-12 8-20l42 4c2 4 5 6 8 8 14 9 22 24 22 46z', COAT = 'M1 126c0-23 8-36 17-45 4-4 6-8 6-13h46c1 4 3 7 6 9 15 10 25 26 25 49z';
const WING = 'M10 126c-2-20 8-33 22-34 14 5 19 19 15 34z';
const HEAD = 'M46 13c21 0 33 14 33 33S66 80 46 80 13 66 13 46s12-33 33-33z';
const HOOD = 'M45 5c20 0 34 7 39 20-10-4-20-4-29 0-13 5-20 14-20 26 0 14 8 24 24 33H26C11 78 4 65 4 47 4 22 20 5 45 5z';
const hood = c => p(HOOD, c);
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
  forest: ['Forest', '#cfeccb', () => many(6, i => p(`M${i * 26 - 16} 122l20-${i % 2 ? 88 : 68} 20 ${i % 2 ? 88 : 68}z`, i % 2 ? '#4f9d63' : '#7cc08a'))],
  globe: ['Globe', '#5b2fc9', () => dot(74, 38, 62, '#7a4df0') + dot(84, 26, 40, '#9a74ff')],
  fire: ['Fire', '#8f1d14', () => p('M-6 40c8 10 12-6 10-20 14 10 16 24 24 30 4-12-2-26 4-40 12 12 14 30 24 36 6-10 2-22 8-36 12 14 12 26 22 34 6-8 4-16 8-28 14 14 20 24 32 28v76H-6z', '#e2451c') + p('M-6 70c10 6 12-6 12-16 12 8 14 18 22 22 4-10 0-18 4-28 12 10 14 22 24 26 6-8 2-18 8-28 10 12 12 20 22 26 6-6 6-14 8-22 12 10 18 16 32 18v52H-6z', '#ff9a1f')],
  city: ['City at night', '#ff7a3d', () => dot(92, 24, 22, '#ffd98a') + [[-6, 40, 16], [10, 58, 14], [24, 30, 16], [40, 52, 18], [58, 36, 14], [72, 60, 16], [88, 46, 14], [102, 30, 14], [116, 54, 12]].map(([x, y, w]) => box(x, y, w, 90, 0, '#4a2347') + many(12, i => box(x + 3 + i % 2 * 6, y + 5 + Math.floor(i / 2) * 9, 3, 4, 0, i % 5 ? '#ffc56b' : '#6b3a63'))).join('')]
};
const X = 54, Y = 45;
const ball = () => dot(X, Y, 12, '#fff') + dot(X + 2.5, Y + 1, 8.2, INK) + dot(X + 5.4, Y - 2.6, 3, '#fff') + dot(X - .5, Y + 4.4, 1.5, '#fff');
const small = () => dot(X, Y, 12, '#fff') + dot(X + 4, Y + 2, 6.4, INK) + dot(X + 6, Y - .2, 2, '#fff');
const lid = c => `<g clip-path="url(#dodo-lids)"><rect class="a-lid" x="${X - 13}" y="${Y - 13}" width="26" height="26" fill="${shade(c, -.1)}" transform="translate(0 -26)"/><path class="a-lash" d="M${X - 8} ${Y + 2}q8 7 16 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" opacity="0"/></g>`;
const front = inside => `<g transform="translate(-5.6 -2.5) rotate(-4 60 30) scale(.86)">${inside}</g>`;
const petals = (x, y, far, r, fill) => [0, 72, 144, 216, 288].map(a => dot((x + Math.cos(a * Math.PI / 180) * far).toFixed(1), (y + Math.sin(a * Math.PI / 180) * far).toFixed(1), r, fill)).join('');
export const EYES = {
  open: ['Bright', c => ball() + lid(c)],
  sleepy: ['Unbothered', c => small() + p(`M${X - 12.6} ${Y + .5}a12.6 12.6 0 0 1 25.2 0z`, shade(c, -.1)) + lid(c)],
  happy: ['Happy', () => line(`M${X - 9} ${Y + 4}c2-11 16-11 18 0`, INK, 4.4)],
  wink: ['Winking', () => line(`M${X - 9} ${Y - 1}c3 8 15 8 18 0M${X - 7} ${Y + 3}l-4 3`, INK, 4)],
  angry: ['Fierce', c => small() + lid(c) + p('M37 27l32 11v6.5L36 34z', shade(c, -.32))],
  love: ['In love', () => heart(X, Y, 11, '#f0405e')],
  star: ['Starry', () => star(X, Y, 11, '#ffb800')],
  shy: ['Teary', c => dot(X, Y, 12.5, INK) + dot(X + 4, Y - 4, 4.4, '#fff') + dot(X - 4, Y + 4, 2.4, '#fff') + dot(X + 3, Y + 6.5, 1.6, '#fff') + lid(c)]
};
export const HATS = {
  none: ['None', () => ''],
  cap: ['Cap', () => p('M66 21c16-3 30 1 38 9 1 4-2 6-7 5-12-3-24-4-36-3z', '#cf4334') + p('M12 32C8 2 74-4 80 26c-20 0-48 1-68 6z', '#f2604c') + p('M46 5c14 1 26 9 28 20l-20 1c1-9-2-16-8-21z', '#ff8371') + dot(45, 5, 3.2, '#cf4334') + word(38, 25, 14, '#fff', 'd')],
  top: ['Top hat', () => front(p('M37-9h46l-3 34H40z', '#2b3542') + p('M39 13h42l-1 9H40z', '#f2604c') + oval(60, 25, 37, 6.5, '#2b3542') + p('M43-5h5l1 15h-4z', '#4c5a6b'))],
  beanie: ['Beanie', () => dot(38, 2, 7.5, '#fff') + p('M13 28C10-2 78-4 79 25z', '#4a93e0') + line('M34 8l-2 14M47 6v14M60 9l2 11', '#3a7cc4', 3) + `<g transform="rotate(-4 46 26)">${box(9, 20, 74, 12, 6, '#2f6cb0')}</g>`],
  crown: ['Crown', () => front(p('M33 31L27 3l18 12L60-6l15 21L93 3l-6 28z', '#ffc928', 'stroke="#ffc928" stroke-width="3" stroke-linejoin="round"') + box(32, 24, 56, 8, 3, '#eda900') + dot(60, 14, 4, '#f0405e') + dot(41, 18, 2.8, '#4a93e0') + dot(79, 18, 2.8, '#4a93e0'))],
  straw: ['Straw hat', () => front(oval(60, 28, 51, 8, '#f2cf7e') + p('M34 27C34-4 86-4 86 27c-14 5-38 5-52 0z', '#f8dc97') + p('M34 20c14 5 38 5 52 0v8c-14 5-38 5-52 0z', '#f2604c'))],
  chef: ['Chef', () => front(dot(41, 7, 13, '#fff') + dot(79, 7, 13, '#fff') + dot(60, 2, 15, '#fff') + box(38, 6, 44, 26, 4, '#fff') + line('M50 12v11M60 10v13M70 12v11', '#d5dde3', 2.5) + box(37, 25, 46, 8, 3, '#e9eef2'))],
  viking: ['Viking', () => p('M60 8c10 0 15-6 15-14 8 8 6 20-3 26z', '#e2cfa0') + p('M13 29C10-2 78-2 80 27z', '#a9b7c2') + box(9, 23, 75, 9, 4.5, '#7b8a97') + [17, 32, 61, 76].map(x => dot(x, 27.5, 2, '#dfe6eb')).join('') + p('M42 25C24 25 13 12 16-7c6 10 15 14 28 15z', '#fff3da') + dot(42, 16.5, 8.5, '#8897a4')],
  phones: ['Headphones', () => line('M27 48C22 30 26 16 38 8', '#2b3542', 7) + box(15, 36, 20, 28, 9, '#f2604c') + box(20, 42, 10, 16, 5, '#ff8371')],
  grad: ['Graduate', () => front(p('M34 16h50v15c-13 6-37 6-50 0z', '#2b3542') + p('M60-6l46 17-46 17-46-17z', '#3d4a5a', 'stroke="#3d4a5a" stroke-width="2" stroke-linejoin="round"') + line('M60 11l-31 6v16', '#ffc928', 2.8) + box(26, 31, 6, 10, 2.5, '#ffc928'))],
  bow: ['Bow', () => `<g transform="translate(-52 -8) rotate(-24 82 22)">${p('M82 22L64 11c-4 7-4 15 0 22zM82 22l18-11c4 7 4 15 0 22z', '#f0567f', 'stroke="#f0567f" stroke-width="4" stroke-linejoin="round"')}${dot(82, 22, 6, '#c93a62')}</g>`],
  party: ['Party', () => front(p('M36 29L60-10l24 39c-14 6-34 6-48 0z', '#a487ec') + p('M49 8l22 12 5 8-34-10z', '#ffcb4d') + dot(60, -8, 6, '#f0567f') + dot(52, 25, 2.8, '#41c3b4') + dot(62, 6, 2.5, '#fff'))],
  cowboy: ['Cowboy', () => front(p('M9 20c8 8 24 12 51 12s43-4 51-12c3 13-18 21-51 21S6 33 9 20z', '#a0693e') + p('M33 30c0-26 8-36 16-34 5 1 7 5 11 5s6-4 11-5c8-2 16 8 16 34-16 5-38 5-54 0z', '#b97e4e') + p('M33 24c16 5 38 5 54 0v7c-16 5-38 5-54 0z', '#6f4323'))],
  flowers: ['Flowers', () => [[17, 32, '#f0567f'], [27, 20, '#ffcb4d'], [41, 13, '#ff9cc0'], [56, 14, '#a487ec'], [70, 21, '#f2604c']].map(([x, y, c]) => petals(x, y, 4.6, 4, c) + dot(x, y, 3, '#fff6d6')).join('')]
};
export const GLASSES = {
  none: ['None', () => ''],
  round: ['Round', () => line('M39 43L18 40', INK, 3.2) + dot(X, Y, 15, 'rgb(255 255 255/.18)', `stroke="${INK}" stroke-width="3.4"`) + line('M69 42c2-2 4-2 6-1', INK, 3.2)],
  dark: ['Shades', () => line('M40 38L16 36', '#18212b', 4.5) + p('M37 33h36c3 0 4 2 4 5-1 15-8 23-19 23-13 0-21-9-22-24 0-2 0-4 1-4z', '#18212b') + line('M48 40l-3 10', '#5f7285', 3.4)],
  pixel: ['Deal with it', () => p('M12 34h66v6h-3v6h-5v6h-6v5H48v-5h-5v-6h-5v-6H12z', '#10161c') + p('M46 40h5v5h-5zM51 45h5v5h-5zM58 40h5v5h-5z', '#fff')],
  heart: ['Hearts', () => line('M42 40L17 37', '#c92a48', 3.4) + heart(X, Y, 15, '#f0405e') + line(`M${X - 9} ${Y - 3}c0-4 2-5 5-5`, '#ffb3c0', 2.8)],
  monocle: ['Monocle', () => dot(X, Y, 15, 'rgb(255 255 255/.2)', 'stroke="#eda900" stroke-width="3.6"') + line('M43 56c-8 12-6 24 2 32', '#eda900', 2)],
  three: ['3D', () => p('M40 34L14 33v6l26 4z', '#fff') + box(36, 31, 40, 29, 5, '#fff') + box(41, 36, 24, 19, 3, '#f0405e') + box(68, 36, 5, 19, 2, '#35b4ec') + line('M46 42l6-2', '#fff', 2.4)],
  patch: ['Eye patch', () => line('M13 40C28 26 52 24 74 32', INK, 3) + p('M41 33c8-4 20-4 28 0 1 15-4 26-14 26S40 49 41 33z', INK)]
};
export const CLOTHES = {
  none: ['None', () => ''],
  shirt: ['T-shirt', () => p(COAT, '#f2604c') + line('M24 82c12 10 34 8 46-4', '#fff', 4) + star(76, 108, 8, '#ffcb4d') + p(WING, '#d94c3a')],
  suit: ['Suit', () => p(COAT, '#34455a') + p('M50 82l20-7c10 6 18 13 23 21l-9 26z', '#fff') + p('M68 84l8-4 6 7-4 4 9 20-7 10-11-26z', '#f0405e') + p('M36 85l15-5 33 40-6 6-24-14 5-6z', '#46596f') + p(WING, '#2a394c')],
  hoodie: ['Hoodie', () => p(COAT, '#6d7fe0') + p('M12 76c14 14 44 12 58-3l8 9c-14 20-54 24-72 6z', '#5465c4') + line('M66 98l2 14M76 93l3 13', '#fff', 3) + p(WING, '#5f70d2')],
  bowtie: ['Bow tie', () => `<g transform="rotate(-16 68 88)">${p('M68 88L52 79c-3 6-3 12 0 18zM68 88l16-9c3 6 3 12 0 18z', '#f0405e', 'stroke="#f0405e" stroke-width="3" stroke-linejoin="round"')}${dot(68, 88, 5, '#c92a48')}</g>`],
  scarf: ['Scarf', () => p('M22 88l16 2-1 36H20z', '#26915a') + line('M22 106l14 1M21 115l15 1', '#bff0d4', 3) + p('M15 74c16 12 40 10 56-3l7 11c-16 17-50 20-68 6z', '#2fa866')],
  cape: ['Hero', () => p('M20 78C4 88-4 106-6 126h50z', '#e23b4c') + p(BODY, '#3478d8') + p('M62 94h26l3 6-13 17-20-15z', '#ffcb4d', 'stroke="#ffcb4d" stroke-width="2" stroke-linejoin="round"') + word(76, 109, 13, '#e23b4c', 'D') + p('M18 78c10 8 26 9 40 5C44 96 40 110 40 126H-6C-4 104 6 88 18 78z', '#e23b4c')],
  beach: ['Hawaiian', () => p(COAT, '#1fb3a0') + p('M52 82l19-6c6 4 11 8 15 13l-6 17z', '#fff4dc') + p('M38 84l14-4 30 28-4 6-18-6z', '#37cbb8') + p(WING, '#189a8a') + [[60, 118], [84, 118], [24, 112]].map(([x, y]) => petals(x, y, 3.4, 3, '#fff') + dot(x, y, 2.3, '#ffcb4d')).join('')],
  chain: ['Gold chain', () => line('M22 80c6 30 44 30 50-4', '#ffc928', 5) + dot(54, 104, 9, '#ffc928', 'stroke="#eda900" stroke-width="2"') + word(54, 108.5, 13, '#8a5c00', 'd')]
};
const plate = (x, y, turn, size) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${p('M-11 6L-15-9l6 1-3-13 7 4L0-32l5 20 7-4-3 13 6-1-4 15z', '#27a9e8')}${p('M-6 5L-8-5l4 1-2-9 4 3L0-22l3 14 4-3-2 9 4-1-3 9z', '#d3f6ff')}</g>`;
const gem = (x, y, r, fill) => dot(x, y, r, fill, 'stroke="#a86f00" stroke-width="1.4"') + dot(x - r * .3, y - r * .3, r * .32, '#fff', 'opacity=".8"');
export const SUITS = {
  none: ['None', {}],
  kong: ['Dodo Kong', { stern: 1, skin: '#7d5a45', beak: '#4b3a34', tip: '#2f2421', body: () => p(COAT, '#2b2220') + p('M50 84l26-4c14 8 20 20 22 40-14 8-34 4-42-10z', '#5f4636') + line('M62 100c10 4 20 4 30-1M77 86l3 30', '#46332a', 3) + p('M-2 126c-4-26 8-42 30-44 18 6 24 26 18 44z', '#1f1817') + line('M8 100l4 7M18 94l3 8M28 98l2 8', '#3b2f2b', 3), hood: () => p('M8 34C10 8 26-10 48-9c18 1 32 12 36 32-10-6-24-6-34-1-10 6-16 14-16 28 0 14 8 24 24 33H26C6 78 2 56 8 34z', '#2b2220') + line('M22 8l4 8M34-1l3 8M48-3l1 8M12 26l7 5', '#4a3b36', 3) + dot(20, 50, 9, '#5f4636') + dot(20, 50, 4.6, '#3d2d25'), over: () => p('M36 33C44 20 66 20 78 32l-2 8C64 33 48 33 38 40z', '#1f1817') + p('M46 73c6 4 14 4 20 0l2 6c-8 5-18 5-24 0z', '#5f4636'), front: () => p('M104 116V78h4V66h4V52l2-10 2 10v14h4v12h6v38z', '#c9b8c8') + line('M110 84v24M116 84v24', '#8d7a90', 2.4) + `<g transform="translate(100 2) rotate(-12)">${box(-12, -2, 22, 5, 2.5, '#d8412f')}${box(-5, -8, 13, 3, 1.5, '#ffcb4d')}${box(-5, 5, 13, 3, 1.5, '#ffcb4d')}${line('M-3-6V6M6-6V6', '#6b3a63', 1.4)}${p('M10-4h3V5h-3z', '#6b3a63')}${p('M-12-6l4 5h-6z', '#d8412f')}</g>` }],
  zilla: ['Dodozilla', { stern: 1, skin: '#56646c', beak: '#3f4a52', tip: '#2c353c', back: () => plate(4, 98, -72, .95) + plate(2, 72, -80, 1.05) + plate(8, 44, -70, 1.1) + plate(17, 22, -44, 1.05) + plate(36, 9, -14, .85) + plate(56, 7, 10, .6), body: () => p(COAT, '#46525a') + p('M52 84l22-6c14 9 22 22 24 42-12 6-26 4-34-4-8-8-12-20-12-32z', '#7b8a90') + line('M60 92c8 3 18 2 25-2M62 102c10 4 22 3 30-1M68 112c8 3 18 2 26-1', '#5f6e75', 3) + p(WING, '#37424a') + line('M10 104l5 4M20 98l4 5M30 100l3 5', '#56646c', 3), hood: () => p(HOOD, '#46525a') + line('M18 34l5 4M14 50l6 2M20 66l6-1M32 16l3 5', '#37424a', 3.4), mouth: () => p('M74 56L140 62v72H88z', '#1b8fd1') + p('M76 60l64 16v58h-34z', '#45c1f5') + p('M78 62l62 30v42h-16z', '#a5ecff'), over: () => p('M38 32C46 24 62 24 78 33l-2 7C64 34 50 34 39 40z', '#37424a') + p('M74 58l3 8 4-6zM81 60l3 8 4-6zM88 62l2 7 4-4z', '#fff') }],
  fox: ['Dodo Mozila', { skin: '#ffb45c', beak: '#ff8a1f', tip: '#2a1b3d', back: () => p('M50 12L60-12l18 32z', '#e0480f', 'stroke="#e0480f" stroke-width="4" stroke-linejoin="round"') + p('M58 8l4-11 9 17z', '#5b2fc9'), body: () => p(COAT, '#ff6a1a') + p('M46 82l26-6c14 10 22 22 24 36-8 0-10 4-14 10-4-6-8-4-12 0-2-6-6-8-10-6-2-10-12-20-14-34z', '#fff3e0'), hood: () => p('M8 30L10-10l36 18z', '#ff6a1a', 'stroke="#ff6a1a" stroke-width="5" stroke-linejoin="round"') + p('M15 16l2-17 17 9z', '#5b2fc9') + p('M46 4c20 0 34 7 38 20-10-3-18-2-26 2-14 6-22 14-22 26 0 14 8 24 24 34H30L22 98l-4-14-14 4 4-14L-6 70l10-8C2 24 20 4 46 4z', '#ff6a1a') + p('M4 62c10 2 22-2 32-8 2 14 12 24 26 32H30L22 98l-4-14-14 4 4-14L-6 70z', '#fff3e0'), front: () => p('M-12 58C-4 84 18 98 46 98c26 0 46-8 56-26 2 6 2 10 0 14 8-4 12-12 14-22 12 24 2 66-54 70C10 138-16 100-12 58z', '#ff3d1f') + p('M-10 84c12 18 32 24 54 24 24 0 44-6 56-22 0 6-2 10-4 13 8-3 12-9 16-15 2 24-14 46-52 48C20 134-4 112-10 84z', '#ff8a1f') + p('M6 106c14 10 28 12 42 12 20 0 36-5 48-17 0 5-2 8-4 11 6-2 10-6 13-10-4 20-20 30-45 30C36 132 16 122 6 106z', '#ffcf3d') }],
  titan: ['Dodanos', { stern: 1, skin: '#8d6cc4', beak: '#7c5bb3', tip: '#694a9e', body: () => p(COAT, '#26386e') + p('M50 82l22-7c14 10 22 24 24 45H70C60 110 52 98 50 82z', '#e3a712') + line('M62 90l24 24M74 82l18 22', '#a86f00', 3) + p('M-2 126c0-26 12-42 32-42 16 8 20 26 16 42z', '#ffc23d') + line('M8 118c0-14 8-24 20-26M20 120c0-10 4-16 12-18', '#c98a00', 3.4), hood: () => line('M26 24c6-6 14-8 22-7M24 32c4-3 8-5 12-5', '#7654ab', 3) + p('M15 44c-6 2-7 12 0 16 4-4 4-12 0-16z', '#7654ab'), over: () => p('M37 34C44 24 62 25 78 35l-1 7C64 35 50 34 39 41z', '#6a489e') + line('M42 68v9M48 71v9M54 72v9M60 72v8M66 70v7', '#5c3d8c', 3) + line('M78 60l2 7M84 62l2 8M90 65l1 7', '#4a2f75', 2.6), front: () => `<g transform="rotate(-8 60 100)">${box(38, 104, 40, 24, 6, '#e3a712')}${line('M42 111h32', '#a86f00', 3)}${box(36, 88, 42, 22, 8, '#ffc23d')}${[37, 47, 57, 67].map(x => box(x, 78, 10.5, 18, 5, '#ffc23d', 'stroke="#c98a00" stroke-width="1.6"')).join('')}${box(28, 90, 13, 18, 6, '#ffc23d', 'stroke="#c98a00" stroke-width="1.6"')}${gem(42.2, 92, 3.6, '#9b5cff')}${gem(52.2, 92, 3.6, '#2f8dff')}${gem(62.2, 92, 3.6, '#f0304a')}${gem(72.2, 92, 3.6, '#ff8a2b')}${gem(34.5, 99, 3.4, '#2fc76b')}${gem(58, 103, 5.4, '#ffee58')}</g>` }],
  doom: ['Doodom', { stern: 1, skin: '#d9a27a', beak: '#7d8790', tip: '#59626b', body: () => p(COAT, '#c98f68') + p('M22 82l48-8c16 10 26 26 28 52H26c-8-14-10-30-4-44z', '#4f7a35') + p('M58 90l24-7 11 21H64zM66 108h28l1 14H68z', '#6f9f4a') + p('M-2 122c-2-22 8-38 26-40 14 4 20 18 18 34-12 8-30 10-44 6z', '#4f7a35') + line('M8 100c4-6 10-10 18-10', '#8bbf60', 4), hood: () => p('M45 5c24 0 40 14 41 36 1 10-2 18-6 24-6 10-14 16-24 21H26C11 78 4 65 4 47 4 22 20 5 45 5z', '#4f7a35') + p('M30 6c20-6 44 2 54 24l-12-2C62 14 48 10 32 14z', '#6f9f4a') + box(34, 27, 48, 34, 10, '#2b3d22') + p('M44 31h30c5 0 8 3 8 8v8c0 6-4 10-10 10H46c-5 0-8-3-8-8V37c0-3 2-6 6-6z', '#d9a27a') + dot(18, 48, 9, '#3c5e28') + dot(18, 48, 4.4, '#8bbf60') + line('M20 66c8 8 20 10 34 9', '#3c5e28', 4), over: () => p('M44 31h26l-2 14 5 12H46c-5 0-8-3-8-8V37c0-3 2-6 6-6z', 'rgb(110 215 240/.38)') + line('M47 36l-4 12M56 35l-3 7', '#fff', 3) + line('M76 58l2 9M82 60l2 9M88 63l1 8', '#3b434b', 2.8), front: () => `<g transform="rotate(-24 60 100)">${box(52, 90, 78, 7, 3, '#59626b')}${box(52, 98, 78, 7, 3, '#3b434b')}${box(56, 91.5, 70, 2, 1, '#aeb8c0')}${box(74, 103, 26, 9, 4, '#8a4b20')}${line('M79 104v7M85 104v7M91 104v7', '#5e3012', 2)}${box(34, 88, 22, 19, 4, '#2c333a')}${p('M36 92L10 100v18l28-10z', '#8a4b20', 'stroke="#8a4b20" stroke-width="3" stroke-linejoin="round"')}${oval(86, 110, 9, 7, '#d9a27a')}</g>` }],
  lingo: ['Dodolingo', { skin: '#8ee000', beak: '#ffc800', tip: '#ff9600', body: () => p(COAT, '#58cc02') + p('M54 84l18-7c14 10 24 24 25 49H70C60 112 54 98 54 84z', '#8ee000') + line('M66 94l5 4 5-4M76 104l5 4 5-4M66 108l5 4 5-4', '#58cc02', 3) + p('M-2 126c-4-28 8-42 26-40 18 6 26 24 20 40z', '#46a302') + line('M8 108c4 4 10 4 14 0M22 100c4 4 10 4 14 0', '#58cc02', 3.4), hood: () => p('M6 42C0 22 0 4 6-10c10 13 22 18 40 18zM44 8c16 0 30-4 40-15 4 12 3 26-1 36z', '#58cc02') + p(HOOD, '#58cc02') + dot(54, 45, 21, '#8ee000') + dot(54, 45, 17, '#fff'), front: () => p('M88 118c-14 0-22-9-22-20 0-9 6-13 8-22 6 3 8 7 9 11 3-6 3-13 1-21 14 7 26 20 26 33 0 11-8 19-22 19z', '#ff9600') + p('M88 113c-7 0-12-5-12-11 0-6 5-8 7-15 8 5 17 9 17 16 0 6-5 10-12 10z', '#ffd900') }],
  dolphin: ['Dodolphin', { skin: '#d9f1ff', beak: '#58b4f2', tip: '#3c98db', back: () => p('M18 30C8 14-2 6-16 4c8 12 8 30 14 48z', '#1f7fc9'), body: () => p(COAT, '#3f9fe6') + p('M52 84l20-7c14 10 24 24 25 49H70C58 112 52 98 52 84z', '#e4f6ff') + p('M36 88C20 86 4 96-4 112c16-2 28 0 38 10 8-10 8-24 2-34z', '#1f7fc9'), hood: () => p('M28 12C30-4 24-12 8-16c22-4 46 4 56 28z', '#1f7fc9') + p('M45 5c20 0 34 8 39 24-12-3-22-2-32 4-10 6-14 12-24 14-8 2-14 6-22 12C2 26 16 5 45 5z', '#3f9fe6') + line('M16 32c4-9 10-14 18-17', '#a5dcff', 4), over: () => p('M69 48c4 10 14 14 26 17-10 5-22 2-28-6z', '#d9f1ff') + line('M70 50c4 8 13 12 24 15', '#1f7fc9', 2.6), front: () => p('M-8 100c12-9 22-9 34 0s22 9 34 0 22-9 34 0 22 9 34 0v30H-8z', '#1a93a8') + p('M-8 108c12-8 22-8 34 0s22 8 34 0 22-8 34 0 22 8 34 0v22H-8z', '#bfeaff') + dot(14, 88, 3.4, '#bfeaff') + dot(6, 78, 2.4, '#bfeaff') + dot(102, 92, 3.4, '#bfeaff') + dot(112, 82, 2.4, '#bfeaff') }],
  astro: ['Astrododo', { body: () => p(COAT, '#f3f6f9') + box(54, 104, 34, 18, 5, '#c9d5de') + dot(62, 113, 3.4, '#f0405e') + dot(71, 113, 3.4, '#ffcb4d') + dot(80, 113, 3.4, '#3cc278') + p(WING, '#dfe6ec') + line('M20 112c2-6 6-10 11-12', '#4a93e0', 4), over: () => dot(62, 46, 56, 'rgb(170 225 255/.07)', 'stroke="#f3f6f9" stroke-width="6"') + line('M18 34c4-12 12-21 24-26', '#fff', 5) + dot(14, 46, 2.8, '#fff') }],
  ninja: ['Dodo Ninja', { stern: 1, back: () => p('M10 28L-8 16l2 14-9 10 24-3z', '#d12b45', 'stroke="#d12b45" stroke-width="2" stroke-linejoin="round"'), body: () => p(COAT, '#2f3a49') + line('M36 86l46 36', '#f0405e', 5) + p(WING, '#253040'), hood: () => p('M45 8c24 0 38 16 38 38S68 86 45 86 7 70 7 46 21 8 45 8zM34 44c0 11 6 17 15 17h32V28H49c-9 0-15 6-15 16z', '#2f3a49', 'fill-rule="evenodd"') + p('M10 25C30 15 60 14 80 25l3 9C60 24 32 25 7 36z', '#f0405e') }],
  vampire: ['Dodracula', { back: () => p('M44 126H-6C-8 96-4 70 6 50c6 20 20 32 42 40z', '#232c39') + p('M40 104C22 94 12 82 7 66c-4 12-4 28 0 44z', '#f0405e') + p('M66 88l36-16c4 18 0 36-10 50z', '#f0405e'), body: () => p(BODY, '#2f3a49') + p('M54 82l16-6c10 7 18 15 22 24l-10 24z', '#fff') + dot(70, 88, 5, '#f0405e', 'stroke="#ffc928" stroke-width="2.5"') + p(WING, '#232c39'), hood: () => p('M14 58C2 26 22 9 46 9c20 0 32 9 34 26-8-6-14-7-24-6-14 1-22 8-24 20-6 2-12 4-18 9z', '#232c39') + line('M22 28c5-7 12-11 20-12', '#4c5a6b', 3), over: () => p('M79 61l2 10 5-7z', '#fff') }]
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
  make('kong', 'Dodo Kong', { race: 'rodrigues', eyes: 'angry', suit: 'kong', ground: 'city' }),
  make('zilla', 'Dodozilla', { race: 'avocado', eyes: 'angry', suit: 'zilla', ground: 'night' }),
  make('fox', 'Dodo Mozila', { race: 'gold', beak: 'ink', suit: 'fox', ground: 'globe' }),
  make('titan', 'Dodanos', { race: 'grape', beak: 'ash', eyes: 'angry', suit: 'titan', ground: 'space' }),
  make('doom', 'Doodom', { race: 'rodrigues', eyes: 'angry', suit: 'doom', ground: 'fire' }),
  make('lingo', 'Dodolingo', { race: 'avocado', suit: 'lingo', ground: 'sky' }),
  make('dolphin', 'Dodolphin', { eyes: 'happy', suit: 'dolphin', ground: 'sky' }),
  make('astro', 'Astrododo', { suit: 'astro', ground: 'space' }),
  make('ninja', 'Dodo Ninja', { eyes: 'angry', suit: 'ninja', ground: 'mint' }),
  make('vampire', 'Dodracula', { race: 'reunion', beak: 'red', eyes: 'sleepy', suit: 'vampire', ground: 'lilac' })
];
const part = (name, inside) => inside && `<g class="a-${name}">${inside}</g>`;
export const paint = a => {
  const suit = SUITS[a.suit][1], c = suit.skin || RACES[a.race][1], b = suit.beak || BEAKS[a.beak][1], [, ground, scene] = GROUNDS[a.ground], plain = a.suit === 'none', dark = shade(c, -.09), light = shade(c, .12);
  const feathers = p('M43 17C30 11 24 2 26-8c5 3 8 7 11 12 0-7 2-12 8-16 3 6 4 11 2 17 4-4 8-6 14-6-1 9-7 16-18 18z', dark, `stroke="${dark}" stroke-width="2" stroke-linejoin="round"`);
  const beak = `<g transform="translate(26 7)">${p('M42 40c3 12 11 17 24 19l3 9c-15 1-27-8-29-22Z', shade(b, -.32))}${p('M41 27c10-5 18 0 25 0 12-2 21 7 21 20 0 14-6 23-15 28 0-9-4-14-11-16-9-1-16-3-20-10-4-7-5-18 0-22Z', b)}${p('M68 27c11-1 19 8 19 20 0 14-6 23-15 28 0-9-4-14-11-16 9-7 12-20 7-32Z', suit.tip || shade(b, -.16))}${line('M47 31c4-2 8-1 12 0', shade(b, .16), 3)}${oval(55, 43, 3.4, 1.9, shade(b, -.34), 'transform="rotate(-24 55 43)"')}</g>`;
  const skull = p(HEAD, c) + p('M13 46c0 20 13 34 33 34 10 0 19-4 25-11-10 5-22 6-32 1C24 65 16 58 13 46z', dark) + oval(55, 47, 20, 21, light);
  const cheeks = oval(51, 69, 7, 4.4, '#ff6f7d', 'opacity=".42"');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -12 132 132"><mask id="dodo-round"><circle cx="60" cy="54" r="65.5" fill="#fff"/></mask><clipPath id="dodo-lids"><circle cx="54" cy="45" r="12.8"/></clipPath><g mask="url(#dodo-round)">'
    + part('ground', p('M-6-12h132v132H-6z', ground) + (scene ? scene() : ''))
    + '<g transform="translate(2 6)"><g class="a-all">' + (suit.back ? suit.back() : '')
    + part('body', plain && !['none', 'bowtie', 'scarf', 'chain'].includes(a.clothes) ? '' : suit.body ? suit.body() : p(BODY, c) + oval(74, 124, 20, 28, light) + p(WING, dark))
    + (plain ? part('clothes', CLOTHES[a.clothes][1]()) : '')
    + part('head', (suit.hood || !['none', 'phones', 'bow', 'flowers', 'crown'].includes(a.hat) && plain ? '' : part('tuft', feathers)) + skull + (suit.hood ? suit.hood() : '') + (suit.stern ? '' : cheeks) + part('eyes', EYES[a.eyes][1](c)) + (suit.mouth ? suit.mouth() : '') + part('beak', beak) + (suit.over ? suit.over() : '') + part('glasses', GLASSES[a.glasses][1]()) + (plain ? part('hat', HATS[a.hat][1]()) : ''))
    + (suit.front ? suit.front() : '') + '</g></g></g></svg>';
};
const POP = 'cubic-bezier(.3,1.5,.5,1)', out = 'cubic-bezier(.16,1,.3,1)';
const MOVES = {
  ready: ['all', [{ transform: 'translateY(90px)' }, { transform: 'translateY(-9px) scaleY(1.04)', offset: .6 }, { transform: 'none' }], 520, out],
  random: ['all', [{ transform: 'rotate(-14deg) scale(.86)' }, { transform: 'rotate(10deg) scale(1.05)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 480, out],
  ground: ['ground', [{ clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(75% at 50% 55%)' }], 520, out],
  race: ['all', [{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(.95,1.07)' }, { transform: 'none' }], 460, 'ease-out'],
  beak: ['beak', [{ transform: 'none' }, { transform: 'translateX(9px) scale(1.18)' }, { transform: 'translateX(-2px) rotate(8deg)' }, { transform: 'none' }], 380, 'ease-out'],
  eyes: ['eyes', [{ transform: 'scale(.6)' }, { transform: 'scale(1.18)' }, { transform: 'scale(.96)' }, { transform: 'none' }], 420, 'ease-out'],
  hat: ['hat', [{ transform: 'translateY(-70px) rotate(-14deg)' }, { transform: 'translateY(5px) rotate(3deg)', offset: .55 }, { transform: 'translateY(-4px)', offset: .78 }, { transform: 'none' }], 520, 'ease-in-out'],
  glasses: ['glasses', [{ transform: 'translateX(70px) rotate(18deg)' }, { transform: 'translateX(-5px)', offset: .7 }, { transform: 'none' }], 420, out],
  clothes: ['clothes', [{ transform: 'translateY(48px)' }, { transform: 'translateY(-4px)', offset: .7 }, { transform: 'none' }], 440, out],
  suit: ['all', [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 560, POP]
};
export const move = (svg, kind) => {
  const [group, frames, duration, easing] = MOVES[kind];
  (svg.querySelector('.a-' + group) || svg.querySelector('.a-head')).animate(frames, { duration, easing });
};
