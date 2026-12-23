export const name = 'Pomodoro';
export const about = 'A page with focus blocks and breaks, linked to your tasks.';
export const off = true;
export const pt = {
  'A page with focus blocks and breaks, linked to your tasks.': 'Uma página com blocos de foco e pausas, ligados às suas tarefas.',
  'Focus': 'Foco',
  'Short break': 'Pausa curta',
  'Long break': 'Pausa longa',
  'Focus finished': 'Foco concluído',
  'Break over': 'Pausa encerrada',
  'Time for a {n} minute break': 'Hora de uma pausa de {n} minutos',
  'Ready for another round?': 'Pronto para mais um foco?',
  'Pause': 'Pausar',
  'Resume': 'Continuar',
  'Start': 'Começar',
  'Skip': 'Pular',
  'Task': 'Tarefa',
  'No task': 'Sem tarefa',
  'Focus length': 'Duração do foco',
  '{n} minutes': '{n} minutos',
  'Sound at the end': 'Som ao terminar',
  'On': 'Ligado',
  'Off': 'Desligado',
  '{n} focus blocks today': '{n} focos concluídos hoje',
  '1 focus block today': '1 foco concluído hoje',
  'No focus blocks today': 'Nenhum foco concluído hoje',
  '{n} focus blocks': '{n} focos',
  '1 focus block': '1 foco'
};

const ICON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/></svg>';
const MODES = { focus: 'Focus', short: 'Short break', long: 'Long break' };
const css = `
.pomo{max-width:27rem;margin:1rem auto;padding:1.75rem;display:grid;justify-items:center;gap:1.35rem;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:calc(var(--r) + 6px)}
.pomo .ring{position:relative;width:min(15rem,60vw);aspect-ratio:1;display:grid;place-items:center}
.pomo .ring svg{position:absolute;inset:0;transform:rotate(-90deg);fill:none;stroke:var(--line);stroke-width:6}
.pomo .ring circle+circle{stroke:var(--brand);stroke-linecap:round}
.pomo .time{font-size:3.4rem;font-weight:var(--w);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.pomo .go{display:flex;gap:.6rem}
.pomo label{display:grid;gap:.35rem;width:100%;color:var(--soft);font-size:max(12px,.9rem)}
.pomo .two{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;width:100%}
.pomo select{width:100%;color:var(--ink)}
`;

export default dodo => {
  dodo.css(css);
  const today = () => new Date().toLocaleDateString('sv');
  const read = () => ({ mode: 'focus', minutes: 25, left: 0, ends: 0, task: '', round: 0, sound: true, day: '', count: 0, ...dodo.local.get('state', {}) });
  let state = read(), box = null;
  const save = () => dodo.local.set('state', state);
  const length = () => ({ focus: state.minutes, short: 5, long: 15 })[state.mode] * 6e4;
  const left = () => state.ends ? Math.max(0, state.ends - Date.now()) : state.left || length();
  const clock = ms => { const s = Math.ceil(ms / 1e3); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const beep = () => {
    try {
      const audio = new AudioContext();
      for (const [at, pitch] of [[0, 660], [.22, 880]]) {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
        o.frequency.value = pitch;
        g.gain.setValueAtTime(.15, t);
        g.gain.exponentialRampToValueAtTime(.001, t + .5);
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + .5);
      }
      setTimeout(() => audio.close(), 1200);
    } catch {}
  };
  const mode = to => Object.assign(state, { mode: to, ends: 0, left: 0 });
  const next = done => {
    const focus = state.mode === 'focus';
    if (focus && done) {
      if (state.day !== today()) Object.assign(state, { day: today(), count: 0 });
      state.count += 1;
      state.round += 1;
      if (state.task) dodo.local.set('tasks', { ...dodo.local.get('tasks', {}), [state.task]: (dodo.local.get('tasks', {})[state.task] || 0) + 1 });
    }
    mode(focus ? state.round && state.round % 4 === 0 ? 'long' : 'short' : 'focus');
    save();
  };
  const finish = () => {
    const saved = read();
    if (saved.ends !== state.ends) { state = saved; return show(); }
    const focus = state.mode === 'focus';
    next(true);
    if (state.sound) beep();
    dodo.notify(dodo.t(focus ? 'Focus finished' : 'Break over'), focus ? dodo.t('Time for a {n} minute break', { n: length() / 6e4 }) : dodo.t('Ready for another round?'));
    show();
    dodo.refresh();
  };
  const tick = () => {
    if (state.ends && left() <= 0) return finish();
    entry.badge(state.ends ? clock(left()) : '');
    if (!box) return;
    box.querySelector('.time').textContent = clock(left());
    box.querySelector('circle+circle').setAttribute('stroke-dashoffset', 1 - left() / length());
  };
  const show = () => {
    if (!box) return tick();
    const mine = dodo.tasks().filter(t => t.mine && !t.done), names = Object.fromEntries(dodo.boards().map(b => [b.id, b.name]));
    if (state.task && !mine.some(t => t.id === state.task)) state.task = '';
    const count = state.day === today() ? state.count : 0;
    box.innerHTML = `<div class="pomo"><div class="seg">${Object.entries(MODES).map(([id, n]) => `<button data-mode="${id}" aria-pressed="${state.mode === id}">${dodo.t(n)}</button>`).join('')}</div>
<div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" pathLength="1" stroke-dasharray="1"/></svg><div class="time" role="timer"></div></div>
<div class="go"><button class="btn" data-go>${dodo.t(state.ends ? 'Pause' : state.left ? 'Resume' : 'Start')}</button><button class="btn alt" data-skip>${dodo.t('Skip')}</button></div>
<label>${dodo.t('Task')}<select class="field" name="task"><option value="">${dodo.t('No task')}</option></select></label>
<div class="two"><label>${dodo.t('Focus length')}<select class="field" name="minutes">${[15, 25, 50].map(m => `<option value="${m}"${m === state.minutes ? ' selected' : ''}>${dodo.t('{n} minutes', { n: m })}</option>`).join('')}</select></label><label>${dodo.t('Sound at the end')}<select class="field" name="sound"><option value="1">${dodo.t('On')}</option><option value=""${state.sound ? '' : ' selected'}>${dodo.t('Off')}</option></select></label></div>
<p>${dodo.t(count > 1 ? '{n} focus blocks today' : count ? '1 focus block today' : 'No focus blocks today', { n: count })}</p></div>`;
    const pick = box.querySelector('[name=task]');
    for (const t of mine) pick.append(new Option(`${t.title} (${names[t.board]})`, t.id, false, t.id === state.task));
    tick();
  };
  const entry = dodo.page({
    name: 'Pomodoro', icon: ICON,
    render: el => {
      box = el;
      el.onclick = ev => {
        const b = ev.target.closest('button');
        if (!b) return;
        if (b.dataset.mode) mode(b.dataset.mode);
        else if ('skip' in b.dataset) next(false);
        else if (state.ends) Object.assign(state, { left: left(), ends: 0 });
        else Object.assign(state, { ends: Date.now() + left(), left: 0 });
        save();
        show();
      };
      el.onchange = ev => {
        const { name: key, value } = ev.target;
        state[key] = key === 'minutes' ? +value : key === 'sound' ? !!value : value;
        if (key === 'minutes' && state.mode === 'focus') Object.assign(state, { ends: 0, left: 0 });
        save();
        show();
      };
      show();
      return () => { box = el.onclick = el.onchange = null; };
    }
  });
  dodo.card(task => { const n = dodo.local.get('tasks', {})[task.id]; return n && { text: dodo.t(n > 1 ? '{n} focus blocks' : '1 focus block', { n }) }; });
  addEventListener('storage', () => { state = read(); show(); });
  setInterval(tick, 500);
};
