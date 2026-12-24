const FACE = '<circle cx="-20" cy="0" r="6" fill="#10262b"/><circle cx="20" cy="0" r="6" fill="#10262b"/><circle cx="-18" cy="-2" r="2" fill="#fff"/><circle cx="22" cy="-2" r="2" fill="#fff"/><path d="M-8 6q8 9 16 0" fill="none" stroke="#10262b" stroke-width="4" stroke-linecap="round"/><ellipse cx="-33" cy="10" rx="7" ry="4.5" fill="#f39a94"/><ellipse cx="33" cy="10" rx="7" ry="4.5" fill="#f39a94"/>';
const SNACKS = {
  toast: '<path d="M-62-8c-22-14-14-58 20-58h84c34 0 42 44 20 58v66q0 12-12 12H-50q-12 0-12-12z" fill="#c98035"/><path d="M-50-14c-18-12-12-40 12-40h76c24 0 30 28 12 40v60q0 10-10 10h-80q-10 0-10-10z" fill="#ffe2ad"/><rect x="-24" y="-46" width="48" height="26" rx="8" fill="#ffd04d"/>',
  mug: '<path d="M-24-72c-12-14 12-22 0-38M12-72c-12-14 12-22 0-38" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="8" stroke-linecap="round"/><path d="M58-22h20c30 0 30 58 0 58H58" fill="none" stroke="#efa22f" stroke-width="15"/><path d="M-64-52H64V34q0 32-32 32h-64q-32 0-32-32z" fill="#efa22f"/><ellipse cx="0" cy="-52" rx="64" ry="13" fill="#6b3f1d"/>',
  cookie: '<circle r="68" fill="#d99a4e"/><g fill="#6b3f1d"><circle cx="-34" cy="-34" r="9"/><circle cx="10" cy="-46" r="8"/><circle cx="44" cy="-22" r="7"/><circle cx="-10" cy="42" r="8"/><circle cx="30" cy="40" r="9"/><circle cx="-46" cy="26" r="6"/></g>',
  popcorn: '<g fill="#fff3cf"><circle cx="-38" cy="-48" r="24"/><circle cx="0" cy="-64" r="28"/><circle cx="38" cy="-48" r="24"/><circle cx="-14" cy="-40" r="22"/><circle cx="18" cy="-38" r="22"/></g><path d="M-62-34H62L46 68h-92z" fill="#fff"/><path d="M-62-34h25l7 102h-16zM62-34H37l-7 102h16z" fill="#e5484d"/>',
  cone: '<path d="M-40 6h80L4 92q-4 8-8 0z" fill="#d99a4e"/><path d="M-22 6L8 74M22 6L-8 74" stroke="#b3752f" stroke-width="5"/><path d="M-62 2c-4-90 128-90 124 0 0 20-22 18-25 5-5 17-26 17-31 2-6 18-28 16-33-1-6 12-35 12-35-6z" fill="#ffc2cf"/><circle cx="10" cy="-76" r="14" fill="#e5484d"/>',
  milk: '<path d="M-46-70h92l-9 126q-1 12-13 12h-48q-12 0-13-12z" fill="#fff" fill-opacity=".35"/><path d="M-43-38h86l-6 92q-1 11-12 11h-50q-11 0-12-11z" fill="#fff"/>',
  gift: '<rect x="-60" y="-34" width="120" height="100" rx="12" fill="var(--box)"/><path d="M-9-34H9v100H-9z" fill="var(--bow)" opacity=".55"/><rect x="-70" y="-52" width="140" height="28" rx="10" fill="var(--bow)"/><path d="M0-52c-14-34-54-34-46-8 4 10 30 10 46 8 16 2 42 2 46-8 8-26-32-26-46 8z" fill="none" stroke="var(--bow)" stroke-width="11" stroke-linejoin="round"/>'
};
const LINES = {
  morning: ['Good morning!\nTasks for breakfast.', 'Make the bed', 'Bom dia!\nTarefas no café da manhã.', 'Arrumar a cama', 'toast'],
  afternoon: ['A little dodo\nthat eats your tasks.', 'Close 43 tabs', 'Um dodozinho que\ncome as suas tarefas.', 'Fechar 43 abas', 'cookie'],
  night: ['One last bite,\nthen off to bed.', 'Dim the lights', 'Só mais uma mordida\ne cama.', 'Apagar a luz', 'milk'],
  monday: ['Hello, Monday!\nThe dodo is hungry.', 'Open 43 tabs', 'Oi, segunda!\nO dodô está com fome.', 'Abrir 43 abas', 'mug'],
  friday: ['It is Friday!\nLast bites of the week.', 'Close 43 tabs', 'Sextou!\nÚltimas mordidas.', 'Fechar 43 abas', 'popcorn'],
  weekend: ['Happy weekend!\nOnly tiny tasks today.', 'Take a nap', 'Bom fim de semana!\nHoje, só tarefinhas.', 'Tirar um cochilo', 'cone'],
  newyear: ['New year, new tasks.\nYum.', 'Count to ten', 'Ano novo,\ntarefas novinhas. Nham.', 'Contar até dez'],
  lunar: ['A lucky dodo\nfor your tasks.', 'Light a lantern', 'Um dodô da sorte\npara as suas tarefas.', 'Acender a lanterna'],
  carnaval: ['Eat a task,\nthen dance.', 'Find the glitter', 'Coma uma tarefa\ne caia na folia.', 'Achar o glitter'],
  valentine: ['This dodo loves you.\nAnd your tasks.', 'Send a kiss', 'Este dodô ama você.\nE as suas tarefas.', 'Mandar um beijo'],
  easter: ['Tasks today,\nchocolate too.', 'Hide the eggs', 'Hoje tem tarefa\ne chocolate.', 'Esconder os ovos'],
  junina: ['Corn cake first,\ntasks after.', 'Hang the flags', 'Primeiro a pamonha,\ndepois as tarefas.', 'Pendurar as bandeirinhas'],
  halloween: ['Trick or task?', 'Pet a bat', 'Doces ou tarefas?', 'Fazer carinho no morcego'],
  christmas: ['All it wants for\nChristmas is tasks.', 'Wrap the gifts', 'De Natal, ele só\nquer tarefas.', 'Embrulhar os presentes']
};
const SUN = '<g stroke="#ffd04d" stroke-width="9" stroke-linecap="round">' + Array.from({ length: 10 }, (_, i) => `<path d="M0-62v-15" transform="rotate(${i * 36})"/>`).join('') + '</g><circle r="48" fill="#ffd04d"/>';
const CLOUD = '<g fill="#fff"><circle cx="5" cy="48" r="26"/><circle cx="37" cy="34" r="32"/><circle cx="71" cy="50" r="24"/><rect x="-19" y="46" width="114" height="28" rx="14"/></g>';
const MOON = '<path d="M27-56a56 56 0 1 0 28 84 46 46 0 0 1-28-84z" fill="#ffe7a3"/>';

export const FACES = FACE;
export const scene = (holidays, pt = false) => {
  const { today: feast, time, kind } = document.documentElement.dataset, night = time === 'night', party = holidays[feast] || kind === 'friday' && holidays.carnaval;
  const words = LINES[feast] || LINES[kind], food = words[4] || 'gift', cap = holidays.christmas.hat.replace('#d8332b', '#8d9bf5').replace('#b8241e', '#6d7be0');
  if (party) { document.body.style.setProperty('--box', party.colors[0]); document.body.style.setProperty('--bow', party.colors[2]); }
  return {
    night, party, line: words[pt ? 2 : 0], task: words[pt ? 3 : 1], light: night ? MOON : SUN, cloud: time === 'afternoon' ? CLOUD : '',
    hat: holidays[feast]?.hat || (kind === 'friday' ? holidays.newyear.hat : night ? cap : ''),
    snack: `${SNACKS[food]}<g transform="translate(0 ${{ gift: 20, toast: 14, cone: -20, popcorn: 14, milk: 8 }[food] || 4})">${FACE}</g>`
  };
};
