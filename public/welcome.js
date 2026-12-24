import { t as tr, lang, LANGS } from './i18n.js';
import { HOLIDAYS } from './holidays.js';
import { gossip } from './gossip.js';

const PLACES = { work: tr('At work'), study: tr('In my studies'), home: tr('At home'), all: tr('A bit of everything') };
const WORK = { tech: tr('Technology'), design: tr('Design and creative'), content: tr('Marketing and content'), sales: tr('Sales and support'), lead: tr('Management'), other: tr('Something else') };
const STUDY = { school: tr('School'), college: tr('University'), exam: tr('A big exam'), course: tr('A course') };
const CROWD = { alone: tr('Just me'), team: tr('With a team') };
const AFTER_PLACE = { work: tr('Work! I love a well-crossed list.'), study: tr('Studies! I am still learning to fly.'), home: tr('At home! Best place for a nest.'), all: tr('Everything! I cannot sit still either.') };
const AFTER_WORK = { tech: tr('Technology! I promise not to peck the cables.'), design: tr('Design! Not to brag, but I am well drawn.'), content: tr('Content! I make a great character.'), sales: tr('Sales! I would buy from you.'), lead: tr('Management! Someone has to look after the flock.'), other: tr('Mysterious! I like it.'), school: tr('Nice! One subject at a time.'), college: tr('University! I will help you chase the group project.'), exam: tr('A big exam! Steady is my middle name.'), course: tr('Learning just because! Lovely.') };
const BOARD = { tech: 'software', design: 'criacao', content: 'conteudo', sales: 'vendas' };

const CLICKS = [
  ['squawk', tr('Coo! That was a hello.')], ['hop', tr('Hey, that tickles!')], ['roll', tr('Wheee!')], ['dizzy', tr('Who is spinning the room?')], ['sneeze', tr('A... a... achoo! Sorry, feathers.')],
  ['gulp', tr('Was that a task? Delicious.')], ['flip', tr('This is my good side. So is this one.')], ['grow', tr('I am huge. Well, medium.')], ['shiver', tr('Do not poke extinct animals!')], ['grow', tr('You know there are questions down there, right?')]
];
const FIRST = {
  name: ['squawk', tr('Mine is dodo. Easy to spell.')], place: ['hop', tr('I fit anywhere.')], work: ['gulp', tr('I eat tasks for a living.')], crowd: ['grow', tr('I already count as company.')],
  agents: ['dizzy', tr('My intelligence is natural.')], look: ['flip', tr('I look good in all of them.')], end: ['shiver', tr('Go on, the orange button!')]
};
const WAITS = [25000, 45000, 60000];
const CHEERS = ['hop', 'squawk', 'flip', 'roll', 'grow'];

export const createWelcome = ({ box, perform, holiday, face, esc, looks, agents, agentFace, exampleName, quiet, say, still, look, setLook, voice, setVoice, name, finish }) => {
  let steps = [], at = 0, me, typing, awake = false, clicks = 0, cheers = 0, poked = false, quieten, idle, waited = 0, dozing = false, known, whisper;
  const met = new Set(), fall = document.createElement('div');
  fall.className = 'fall';
  fall.setAttribute('aria-hidden', 'true');

  const plan = () => ['name', 'place', ...me.place === 'home' ? [] : ['work', 'crowd'], ...agents ? ['agents'] : [], 'look', 'end'];
  const board = () => me.place === 'study' ? 'estudos' : me.place === 'home' ? 'casa' : BOARD[me.work] || 'semana';
  const after = () => me.place === 'home' ? AFTER_PLACE.home : me.crowd === 'team' ? tr('A flock! The more wings, the better.') : tr('Just the two of us, then!');
  const line = id => quiet() ? {
    name: tr('What should we call you?'),
    place: `${tr('Hello')}${me.name ? ', ' + me.name : ''}. ${tr('Where will you use dodo?')}`,
    work: me.place === 'study' ? tr('What are you studying?') : tr('What do you do?'),
    crowd: tr('Will you use it alone or with other people?'),
    agents: tr('Do you use any AI agents?'),
    look: tr('Choose the style of the interface.'),
    end: `${tr('All set')}${me.name ? ', ' + me.name : ''}. ${tr('Would you like to start with an example board?')}`
  }[id] : ({
    name: HOLIDAYS[holiday()] ? `${HOLIDAYS[holiday()].greet}! ${tr('I am the dodo. What should I call you?')}` : tr('Hm? Oh, hi! I am the dodo. What should I call you?'),
    place: `${tr('Nice to meet you')}, ${me.name || tr('mysterious person')}! ${tr('Where will I help you?')}`,
    work: `${AFTER_PLACE[me.place] || ''} ${me.place === 'study' ? tr('What are you studying?') : tr('And what do you do?')}`,
    crowd: `${AFTER_WORK[me.work] || ''} ${tr('Will you use it alone or with other people?')}`,
    agents: `${after()} ${tr('Do you use any AI agents?')}`,
    look: `${!agents ? after() : me.agents.length ? tr('Nice! They can take tasks here.') : tr('That is fine, you can connect one later.')} ${tr('Now choose what I am like.')}`,
    end: `${tr('All done')}${me.name ? ', ' + me.name : ''}! ${tr('Shall I set up a board to get you started?')}`
  })[id];
  const pick = (key, all) => `<div class="w-opts">${Object.entries(all).map(([id, n]) => `<button data-w="${key}" data-v="${id}" aria-pressed="${me[key] === id}">${n}</button>`).join('')}</div>`;
  const body = id => ({
    name: `<form class="w-name"><input id="w-name" value="${esc(me.name)}" maxlength="40" autocomplete="given-name" placeholder="${tr('Your name')}" aria-label="${tr('Your name')}"><button class="w-go">${tr('Continue')}</button></form>`,
    place: pick('place', PLACES),
    work: pick('work', me.place === 'study' ? STUDY : WORK),
    crowd: pick('crowd', CROWD),
    agents: `<div class="w-opts">${Object.entries(agents || {}).filter(([k]) => k !== 'bot').map(([k, a]) => `<button data-w="agents" data-v="${k}" aria-pressed="${me.agents.includes(k)}">${agentFace(k)}${a[0]}</button>`).join('')}</div><button class="w-go" data-w="next">${me.agents.length ? tr('Continue') : tr('None for now')}</button>`,
    look: `<div class="w-opts">${Object.entries(looks).map(([k, l]) => `<button data-w="look" data-v="${k}" aria-pressed="${me.look === k}">${l.name}</button>`).join('')}</div><p class="w-about">${looks[look()].about}</p><button class="w-go" data-w="next">${tr('This looks good')}</button>`,
    end: `<p class="w-about">${tr('Suggested board:')} <b>${esc(exampleName(board()))}</b>, ${tr('with a few example tasks.')}</p><div class="w-end"><button class="w-go" data-w="make">${tr('Create this board')}</button><button class="w-link" data-w="leave">${tr('Not now')}</button></div>`
  })[id];
  const SOUND = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5v5h3l4 3.5V6L8 9.5z"/>${on ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;

  const type = text => {
    clearInterval(typing);
    const out = box.querySelector('.w-line'), all = [...text];
    out.setAttribute('aria-label', text);
    if (still() || quiet()) { out.textContent = text; return; }
    let i = 0;
    out.innerHTML = `<span></span><span class="w-rest">${esc(text)}</span>`;
    typing = setInterval(() => {
      i += 1;
      out.firstChild.textContent = all.slice(0, i).join('');
      out.lastChild.textContent = all.slice(i).join('');
      if (i >= all.length) clearInterval(typing);
    }, 22);
  };
  const talk = text => { type(text); say(text, box); };
  const festoon = () => {
    const h = HOLIDAYS[holiday()];
    if (!h || still()) return fall.remove();
    if (fall.dataset.of !== holiday()) {
      fall.dataset.of = holiday();
      fall.innerHTML = Array.from({ length: 26 }, (_, i) => `<svg viewBox="0 0 20 20" style="left:${(i * 37 + Math.random() * 20) % 100}%;width:${12 + Math.random() * 14}px;color:${h.colors[i % h.colors.length]}">${h.shape}</svg>`).join('');
      for (const x of fall.children) {
        const long = 11000 + Math.random() * 9000, sway = 20 + Math.random() * 50, turn = Math.random() < .5 ? -1 : 1;
        x.animate([{ transform: 'translate(0,-8vh) rotate(0)' }, { transform: `translate(${sway}px,45vh) rotate(${turn * 120}deg)` }, { transform: `translate(${-sway / 2}px,108vh) rotate(${turn * 250}deg)` }], { duration: long, delay: -Math.random() * long, iterations: Infinity });
      }
    }
    box.prepend(fall);
  };
  const bubble = (text, aloud = true) => {
    clearTimeout(quieten);
    box.querySelector('.w-say')?.remove();
    const bird = box.querySelector('.w-bird'), out = document.createElement('p');
    out.className = 'w-say';
    out.setAttribute('role', 'status');
    bird.after(out);
    out.style.left = `${bird.offsetLeft + bird.offsetWidth * .74}px`;
    out.style.top = `${bird.offsetTop + bird.offsetHeight * .1}px`;
    out.textContent = text;
    if (aloud) say(text, box);
    quieten = setTimeout(() => out.remove(), aloud ? 3200 : 6000);
  };
  const ZZ = '<span class="zz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>';
  const wait = () => { clearTimeout(idle); if (box.open && !quiet() && waited < WAITS.length) idle = setTimeout(nudge, WAITS[waited]); };
  const nudge = () => {
    if (document.hidden) return wait();
    const bird = box.querySelector('.w-bird');
    waited += 1;
    if (!awake) { perform(bird, 'shiver'); bubble(tr('Psst. The button wakes me up.'), false); waited = WAITS.length; }
    else if (waited === 1) { perform(bird, 'squawk'); bubble(tr('Hey, are you still there?')); }
    else if (waited === 2) { perform(bird, 'flip'); bubble(tr('No rush. I have been extinct for over 300 years.'), false); }
    else { dozing = true; box.querySelector('.w-say')?.remove(); bird.classList.add('asleep'); bird.insertAdjacentHTML('beforeend', ZZ); }
    wait();
  };
  const back = () => {
    if (dozing) {
      const bird = box.querySelector('.w-bird');
      bird.classList.remove('asleep');
      bird.querySelector('.zz')?.remove();
      perform(bird, 'hop');
      bubble(tr('Huh? I was not sleeping!'));
    }
    dozing = false;
    waited = 0;
    wait();
  };
  const poke = () => {
    const bird = box.querySelector('.w-bird');
    if (!awake) {
      if (poked) return wake();
      poked = true;
      perform(bird, 'shiver');
      return bubble(tr('Five more minutes...'));
    }
    const id = steps[at], h = HOLIDAYS[holiday()], tricks = ['flip', 'squawk', 'grow', 'hop'];
    const chatter = Array.from({ length: Math.max(CLICKS.length, known.lines.length) }, (_, i) => [known.lines[i] && [tricks[i % tricks.length], known.lines[i]], CLICKS[i]]).flat().filter(Boolean);
    clearTimeout(whisper);
    const [trick, text] = !met.has(id) ? FIRST[id] : h && !met.has('holiday') ? ['roll', h.click] : chatter[clicks++ % chatter.length];
    met.add(met.has(id) ? 'holiday' : id);
    perform(bird, trick);
    bubble(text);
  };
  const cheer = () => { if (!quiet()) perform(box.querySelector('.w-bird'), CHEERS[cheers++ % CHEERS.length]); };
  const draw = quietly => {
    const id = awake ? steps[at] : 'sleep';
    box.innerHTML = `<div class="w-top">${awake && at ? `<button data-w="back">${tr('Back')}</button>` : '<span></span>'}<div class="w-bar" role="progressbar" aria-label="${tr('Progress')}" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${awake ? at + 1 : 0}"><i style="width:${awake ? (at + 1) / steps.length * 100 : 0}%"></i></div><div class="w-side">${quiet() ? '' : `<button class="w-sound" data-w="sound" aria-pressed="${voice()}" aria-label="${tr('The dodo\'s voice')}" title="${tr('The dodo\'s voice')}">${SOUND(voice())}</button>`}<button data-w="skip">${tr('Skip')}</button></div></div>
<div class="w-main">${quiet() ? `<div class="w-bird">${face()}</div>` : `<button class="w-bird${awake ? '' : ' asleep'}" data-w="bird" aria-label="${awake ? tr('Tickle the dodo') : tr('Wake the dodo')}">${face()}${awake ? '' : ZZ}</button>`}<p class="w-line" tabindex="-1">${awake ? '' : HOLIDAYS[holiday()]?.asleep || tr('Shhh. The dodo is asleep.')}</p><div class="w-body">${awake ? body(id) : '<button class="w-go" data-w="wake">' + tr('Wake the dodo') + '</button><div class="w-langs">' + Object.entries(LANGS).map(([id, n]) => `<button data-lang="${id}" lang="${id}" aria-pressed="${lang === id}">${n}</button>`).join('') + '</div>'}</div></div>`;
    festoon();
    if (!awake) return box.querySelector('.w-go').focus();
    if (quietly) { box.querySelector('.w-line').textContent = line(id); return; }
    talk(line(id));
    clearTimeout(whisper);
    if (id === 'place' && known.hello && !met.has('hello')) whisper = setTimeout(() => { met.add('hello'); perform(box.querySelector('.w-bird'), 'flip'); bubble(known.hello, false); }, 1800);
    if (!still()) box.querySelector('.w-body').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 160, fill: 'backwards', easing: 'ease-out' });
    (box.querySelector('#w-name') || box.querySelector('.w-line')).focus({ preventScroll: true });
  };
  const go = n => { steps = plan(); at = Math.max(0, Math.min(steps.length - 1, at + n)); draw(); };
  const hop = () => { if (!still() && !quiet()) box.querySelector('.w-bird svg').animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-26px) scale(.94,1.08)' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); };
  const wake = () => { awake = true; draw(); hop(); };
  const close = made => { clearInterval(typing); clearTimeout(quieten); clearTimeout(idle); clearTimeout(whisper); dozing = false; fall.replaceChildren(); delete fall.dataset.of; box.close(); finish(me, made); };

  box.addEventListener('click', ev => {
    const b = ev.target.closest('[data-w]');
    if (!b) return;
    const { w, v } = b.dataset;
    if (w === 'wake') return wake();
    if (w === 'bird') return poke();
    if (w === 'back') return go(-1);
    if (w === 'next') return go(1);
    if (w === 'skip') return close();
    if (w === 'leave') return close();
    if (w === 'make') return close(board());
    if (w === 'sound') { setVoice(!voice()); draw(true); if (voice()) say('Hum hum!', box); return box.querySelector('.w-sound').focus(); }
    if (w === 'look') { me.look = v; setLook(v); draw(true); cheer(); return box.querySelector(`[data-v=${v}]`).focus(); }
    if (w === 'agents') { me.agents = me.agents.includes(v) ? me.agents.filter(x => x !== v) : [...me.agents, v]; draw(true); return box.querySelector(`[data-v=${v}]`).focus(); }
    if (w === 'place' && me.place !== v) me.work = '';
    me[w] = v;
    go(1);
    cheer();
  });
  box.addEventListener('submit', ev => { ev.preventDefault(); ev.stopPropagation(); me.name = box.querySelector('#w-name').value.trim(); go(1); cheer(); });
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'input']) box.addEventListener(e, back, true);
  box.addEventListener('cancel', ev => { ev.preventDefault(); close(); });
  for (const e of ['keydown', 'contextmenu']) box.addEventListener(e, ev => { ev.stopPropagation(); if (e === 'contextmenu') ev.preventDefault(); });
  box.addEventListener('pointermove', ev => {
    const eye = box.querySelector('.w-bird:not(.asleep) .eye');
    if (!eye || still()) return;
    const r = eye.ownerSVGElement.getBoundingClientRect(), dx = ev.clientX - r.left - r.width * .34, dy = ev.clientY - r.top - r.height * .44, far = Math.hypot(dx, dy) || 1, by = Math.min(5, far / 40);
    eye.style.transform = `translate(${dx / far * by - 2}px,${Math.max(-1, dy / far * by)}px)`;
  });

  return about => {
    me = { place: '', work: '', crowd: '', agents: [], ...about, name: name() };
    awake = quiet();
    known = gossip();
    poked = false;
    at = 0;
    steps = plan();
    draw();
    box.showModal();
    back();
    box.querySelector(awake ? '#w-name' : '.w-go').focus();
  };
};
