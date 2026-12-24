export const drop = (x, y, n, colors, shape) => {
  const paint = colors || ['#5f8089', '#b9c8cb', '#efa22f'];
  for (let i = 0; i < n; i++) {
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    f.setAttribute('viewBox', shape ? '0 0 20 20' : '0 0 18 34');
    f.setAttribute('class', 'feather');
    f.style.color = paint[i % paint.length];
    f.innerHTML = shape || `<path d="M9 1c10 9 9 20 1 26L9 33 8 27C-1 20-1 10 9 1Z" fill="${paint[i % paint.length]}"/>`;
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    document.body.append(f);
    const dx = (Math.random() - .5) * 240, up = 50 + Math.random() * 90, r = Math.random() * 300 - 150;
    f.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${dx * .7}px,${-up}px) rotate(${r}deg)`, opacity: 1, offset: .35, easing: 'ease-in-out' }, { transform: `translate(${dx}px,${120 + up}px) rotate(${-r}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => f.remove();
  }
};
