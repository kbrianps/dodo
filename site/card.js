import { HOLIDAYS } from '../public/holidays.js';
import { scene, FACES } from './scene.js';

const SPOTS = [[905, 58, 1.5, -14], [975, 128, 1.1, 20], [1150, 160, 1.3, -20], [1120, 330, 1.2, 12], [610, 352, 1.1, 24], [850, 372, 1.5, -10], [30, 330, 1.2, 14], [340, 58, 1.3, -18], [470, 28, 1, 10], [1160, 590, 1.3, 16], [880, 580, 1.1, -22], [735, 45, 1.2, 8], [24, 40, 1.1, 20]];
const stars = [[960, 60], [1010, 150], [1165, 175], [905, 40], [300, 40], [450, 60], [1150, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 3 : 4.5}" fill="#fff" opacity=".8"/>`).join('');
const { night, party, line, task, light, cloud, hat, snack } = scene(HOLIDAYS), $ = id => document.getElementById(id);
const bits = party ? SPOTS.map(([x, y, size, turn], i) => `<g color="${party.colors[i % party.colors.length]}" transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${party.shape}</g>`).join('') : night ? stars : '';
$('air').innerHTML = `<g transform="translate(1085 92)">${light}${night ? '' : `<g transform="scale(.8)">${FACES}</g>`}${cloud}</g>${bits}`
  + '<path d="M862 146c-17-12-25-21-25-32 0-8 6-14 13-14 5 0 9 3 12 7 3-4 7-7 12-7 7 0 13 6 13 14 0 11-8 20-25 32Z" fill="#f39a94" transform="rotate(12 862 122)"/><g fill="#fff"><rect x="690" y="330" width="17" height="14" rx="5" transform="rotate(20 698 337)"/><rect x="738" y="346" width="12" height="11" rx="4" transform="rotate(-15 744 351)"/><rect x="655" y="352" width="10" height="9" rx="3"/></g>'
  + `<g transform="translate(1035 478) rotate(6)">${snack}</g>`;
$('hat').innerHTML = hat;
if (hat) $('tuft').remove();
if (night) $('lid').innerHTML = '<path d="M12 38a15 15 0 0 1 30 0q-15-7-30 0z" fill="#b4c8cc"/>';
$('line').textContent = line;
$('task').textContent = task;
await document.fonts.ready;
document.body.dataset.ready = '';
