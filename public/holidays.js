import { t as tr } from './i18n.js';

const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const HEART = 'M10 18C2 12 0 8 1 5c2-5 7-4 9 0 2-4 7-5 9 0 1 3-1 7-9 13z', SPARK = 'M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z';
const heart = (x, y, size) => `<g transform="translate(${x - 10 * size} ${y - 10 * size}) scale(${size})">${path(HEART, '#ff4f7b')}</g>`;
const solid = d => path(d, 'currentColor');

export const HOLIDAYS = {
  newyear: { name: tr('New Year'), swatch: 'linear-gradient(135deg,#1b1f4b 60%,#f2c14e 60%)', colors: ['#f2c14e', '#ffffff', '#8f9bff', '#ff8fb1'], shape: solid(SPARK),
    greet: tr('Happy New Year'), asleep: tr('Shhh. The dodo is saving energy for the countdown.'), click: tr('Three, two, one... coo!'),
    hat: path('M9 15L34-19 45 13C33 19 20 20 9 15z', '#5b67e8') + line('M17 5l23 7M25-6l14 7', '#f2c14e', 4) + dot(34, -19, 5.5, '#f2c14e') },
  lunar: { name: tr('Lunar New Year'), swatch: 'linear-gradient(135deg,#9e1b1b 60%,#f6c344 60%)', colors: ['#f6c344', '#ffe39a', '#ff7a59'], shape: `<path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM7 7v6h6V7z"/>`,
    greet: tr('Happy Lunar New Year'), asleep: tr('Shhh. The dodo is dreaming of red envelopes.'), click: tr('Good fortune to you, and to your tasks!'),
    hat: path('M4 15C4-9 50-9 50 15z', '#d42a2a') + path('M1 11c17 5 35 5 52 0v7c-17 5-35 5-52 0z', '#f6c344') + dot(27, -5, 4.5, '#f6c344') + dot(27, 14.5, 3, '#d42a2a') },
  carnaval: { name: tr('Carnival'), colors: ['#e5383b', '#f58a07', '#ffc928', '#2b9348', '#1a78c2', '#b06cff'], shape: solid('M4 4h12v12H4z'),
    greet: tr('Happy Carnival'), asleep: tr('Shhh. The dodo danced all night.'), click: tr('My feathers are ready for the parade!'),
    hat: [[-46, '#1a78c2'], [-22, '#e5383b'], [2, '#ffc928'], [26, '#2b9348'], [48, '#b06cff']].map(([turn, fill]) => `<g transform="rotate(${turn} 27 14)">${path('M27 14C17 4 18-14 27-22c9 8 10 26 0 36z', fill)}</g>`).join('') + path('M5 14c14-7 30-7 44 0l-2 7c-13-6-27-6-40 0z', '#f2c14e') + dot(27, 12.5, 3.4, '#e5383b') },
  valentine: { name: tr('Valentine\'s Day'), swatch: 'linear-gradient(135deg,#a32a55 60%,#ffd3df 60%)', colors: ['#ff6f91', '#ffd3df', '#ffffff'], shape: solid(HEART),
    greet: tr('Happy Valentine\'s Day'), asleep: tr('Shhh. The dodo is dreaming of a crush.'), click: tr('My heart went coo-coo.'),
    hat: line('M4 26C6 6 48 6 50 26M17 11L10-6M37 11l7-17', '#ffd3df', 3.4) + heart(9, -9, .85) + heart(45, -9, .85) },
  easter: { name: tr('Easter'), swatch: 'linear-gradient(135deg,#5b4a9c 60%,#ffd75e 60%)', colors: ['#ffd75e', '#ff9ec4', '#8fe0c0', '#ffffff'], shape: solid('M10 1c5 0 8 7 8 11a8 7.5 0 0 1-16 0C2 8 5 1 10 1z'),
    greet: tr('Happy Easter'), asleep: tr('Shhh. The dodo hid the eggs and got tired.'), click: tr('That egg is not mine. I think.'),
    hat: `<g transform="rotate(-16 16 14)">${path('M16 14C5 0 7-20 14-24c9 6 12 24 7 37z', '#fff')}${path('M15 8C10-2 11-14 14-18c4 5 6 16 4 25z', '#ff9ec4')}</g><g transform="rotate(12 37 14)">${path('M33 13c-5-13-2-31 7-37 7 4 9 24-2 38z', '#fff')}${path('M36 7c-2-9 0-20 4-25 3 4 4 16-1 26z', '#ff9ec4')}</g>` },
  junina: { name: tr('June Festival'), swatch: 'linear-gradient(135deg,#1f4e8c 60%,#ffb22e 60%)', colors: ['#ffb22e', '#ff5d4d', '#5fd08a', '#ffffff', '#6fc3ff'], shape: solid('M3 1h14v18l-7-6-7 6z'),
    greet: tr('Happy June Festival'), asleep: tr('Shhh. The dodo ate too much corn cake.'), click: tr('Look out for the bonfire! Just kidding.'),
    hat: path('M9 12C9-10 45-10 45 12z', '#f0c869') + path('M9 5c12 4 24 4 36 0v7H9z', '#e0432f') + path('M-10 14c10-6 64-6 74 0-4 3-8 1-11 5-4-3-8 1-12-1-4 3-9 0-14 1-5-1-10 2-14-1-4 2-8-2-12 1-3-4-7-2-11-5z', '#dcae48') },
  halloween: { name: tr('Halloween'), swatch: 'linear-gradient(135deg,#3b2257 60%,#ff8a1f 60%)', colors: ['#ff8a1f', '#c79bff', '#ffd08a'], shape: solid('M8 7l.6-3 1.4 1.5L11.4 4 12 7c1-2 2.5-3.5 4.5-4 2 2.5 3.3 6 3.5 10-1.5-1.5-3-1.700-4.5-.5-1-1-2.5-1-3.5.5L10 16l-2-3c-1-1.5-2.5-1.5-3.5-.5C3 11.3 1.5 11.5 0 13 .2 9 1.5 5.5 3.5 3c2 .5 3.5 2 4.5 4z'),
    greet: tr('Happy Halloween'), asleep: tr('Shhh. The dodo comes alive at midnight.'), click: tr('Boo! I am the ghost of an extinct bird.'),
    hat: path('M9 12L30-20c6-5 14-1 13 5-5-3-8 0-6 5l9 22z', '#1c1226', 'stroke="#8a5ad0" stroke-width="1.6"') + path('M10 6c11 4 23 4 34 0l2 7H7z', '#ff8a1f') + path('M-9 15c8-6 64-6 72 0-12 7-60 7-72 0z', '#1c1226', 'stroke="#8a5ad0" stroke-width="1.6"') },
  christmas: { name: tr('Christmas'), swatch: 'linear-gradient(135deg,#14563f 60%,#d0312a 60%)', colors: ['#ffffff', '#f2c14e', '#ff6b5e'], shape: line('M10 1v18M2 5.5l16 9M18 5.5l-16 9M7 3l3 3 3-3M7 17l3-3 3 3', 'currentColor', 1.8),
    greet: tr('Merry Christmas'), asleep: tr('Shhh. The dodo is waiting for Santa.'), click: tr('Ho ho... coo!'),
    hat: path('M50 14C46-13 18-24 0-7-6-1-8 4-8 9c5-4 9-5 13-3v9z', '#d8332b') + path('M50 14C46-13 18-24 0-7c18-8 34 1 38 21z', '#b8241e') + dot(-8, 11, 6, '#fff') + `<rect x="-1" y="8.5" width="56" height="11" rx="5.5" fill="#fff" transform="rotate(-2 27 14)"/>` }
};
