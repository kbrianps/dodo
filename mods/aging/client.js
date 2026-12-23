export const name = 'Card aging';
export const about = 'Cards turn yellow when a task has not moved for 7, 14 and 30 days.';
export const off = true;
export const pt = {
  'Card aging': 'Envelhecimento dos cartões',
  'Cards turn yellow when a task has not moved for 7, 14 and 30 days.': 'O cartão vai amarelando quando a tarefa fica parada por 7, 14 e 30 dias.',
  'Idle for {n} days': 'Parada há {n} dias'
};

const DAYS = [7, 14, 30];

export default dodo => {
  dodo.css(DAYS.map((_, i) => `#board .card.aging-${i + 1}{background:color-mix(in srgb,#c8962e ${(i + 1) * 11}%,var(--card));border-color:color-mix(in srgb,#8a5a10 ${(i + 1) * 18}%,var(--line))}`).join('\n'));
  dodo.card(task => {
    if (task.done) return;
    const still = Math.floor((Date.now() - new Date(task.updatedAt)) / 864e5), stage = DAYS.filter(d => still >= d).length;
    return stage && { className: `aging-${stage}`, text: dodo.t('Idle for {n} days', { n: still }) };
  });
};
