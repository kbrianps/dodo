export const name = 'Dodoet';
export const about = 'The dodo starts the conversation: it mentions late tasks, reviews and stuck work without being asked.';
export const off = true;
export const pt = {
  'Dodoet': 'Dodoeto',
  'The dodo starts the conversation: it mentions late tasks, reviews and stuck work without being asked.': 'O dodô puxa assunto sozinho: lembra atrasos, revisões e tarefas paradas, sem você perguntar.',
  '“{title}” is waiting for your review.': '“{title}” está esperando sua revisão.',
  'Review': 'Revisar',
  '{n} tasks are past their date. Shall we adjust them?': '{n} tarefas passaram da data. Vamos ajustar?',
  '“{title}” is past its date. Is it still worth doing?': '“{title}” passou da data. Ainda vale?',
  'See overdue': 'Ver atrasadas',
  'You have {n} tasks for today. Which one comes first?': 'Hoje tem {n} tarefas. Qual vem primeiro?',
  'Only “{title}” is left for today.': 'Hoje só falta “{title}”.',
  'See today': 'Ver hoje',
  'You have {n} tasks in progress. How about finishing one before pulling another?': 'Você tem {n} tarefas em andamento. Que tal terminar uma antes de puxar outra?',
  'Open one': 'Abrir uma',
  '“{title}” has not moved for {n} days. Want to break it into smaller steps?': '“{title}” está parada há {n} dias. Quer quebrar em passos menores?',
  'Open': 'Abrir',
  'All caught up here. What is the priority today?': 'Tudo em dia por aqui. Qual é a prioridade de hoje?',
  'Nothing pending. Shall we write down what is on your mind?': 'Nada pendente. Bora anotar o que está na cabeça?',
  'New task': 'Nova tarefa',
  '{n} tasks done in this session. You deserve a break!': '{n} tarefas feitas nesta sessão. Merece uma pausa!'
};

const EVERY = 20 * 6e4;

export default dodo => {
  const today = () => new Date().toLocaleDateString('sv');
  let streak = 0;
  const topics = () => {
    const open = dodo.tasks().filter(t => t.mine && !t.done && !t.parent), review = dodo.tasks().find(t => t.review);
    const late = open.filter(t => t.end && t.end < today()), due = open.filter(t => t.end === today()), doing = open.filter(t => t.column > 0);
    const still = open.map(t => [t, Math.floor((Date.now() - new Date(t.updatedAt)) / 864e5)]).sort((a, b) => b[1] - a[1])[0];
    return [
      review && ['review', dodo.t('“{title}” is waiting for your review.', { title: review.title }), [{ label: dodo.t('Review'), run: () => dodo.open(review.id) }]],
      late.length && ['late', late.length > 1 ? dodo.t('{n} tasks are past their date. Shall we adjust them?', { n: late.length }) : dodo.t('“{title}” is past its date. Is it still worth doing?', { title: late[0].title }), [{ label: dodo.t('See overdue'), run: () => dodo.go('late') }]],
      due.length && ['due', due.length > 1 ? dodo.t('You have {n} tasks for today. Which one comes first?', { n: due.length }) : dodo.t('Only “{title}” is left for today.', { title: due[0].title }), [{ label: dodo.t('See today'), run: () => dodo.go('today') }]],
      doing.length > 3 && ['doing', dodo.t('You have {n} tasks in progress. How about finishing one before pulling another?', { n: doing.length }), [{ label: dodo.t('Open one'), run: () => dodo.open(doing[0].id) }]],
      still?.[1] >= 7 && ['still', dodo.t('“{title}” has not moved for {n} days. Want to break it into smaller steps?', { title: still[0].title, n: still[1] }), [{ label: dodo.t('Open'), run: () => dodo.open(still[0].id) }]],
      ['hello', open.length ? dodo.t('All caught up here. What is the priority today?') : dodo.t('Nothing pending. Shall we write down what is on your mind?'), [{ label: dodo.t('New task'), run: () => dodo.create() }]]
    ].filter(Boolean);
  };
  const talk = () => {
    const now = Date.now(), said = dodo.local.get('said', {});
    if (document.hidden || now - (said.at || 0) < EVERY) return;
    const old = said.day === today() ? said.topics : [], next = topics().find(([id]) => !old.includes(id));
    if (next && dodo.say(next[1], next[2])) dodo.local.set('said', { at: now, day: today(), topics: [...old, next[0]] });
  };
  dodo.on('done', () => {
    streak += 1;
    if (streak % 3 === 0) dodo.say(dodo.t('{n} tasks done in this session. You deserve a break!', { n: streak }));
  });
  setTimeout(talk, 8000);
  setInterval(talk, 60000);
};
