(() => {
  const root = document.documentElement, now = new Date(), hour = now.getHours(), day = now.getDay(), feast = root.dataset.today;
  const time = hour < 5 || hour >= 18 ? 'night' : hour < 12 ? 'morning' : 'afternoon';
  const color = { newyear: '#23286a', lunar: '#9e1b1b', carnaval: '#5a2a91', valentine: '#a32a55', easter: '#5b4a9c', junina: '#1f4e8c', halloween: '#3b2257', christmas: '#14563f' }[feast];
  root.dataset.time = time;
  root.dataset.kind = day === 0 || day === 6 ? 'weekend' : day === 5 ? 'friday' : day === 1 && time !== 'night' ? 'monday' : time;
  root.style.setProperty('--sky', color ? time === 'night' ? `color-mix(in srgb,${color} 72%,#04081c)` : color : { morning: '#12828a', afternoon: '#0b7480', night: '#123455' }[time]);
})();
