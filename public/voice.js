let ctx;

const coo = (audio, out, { at, len, pitch, rise, trill, level }) => {
  const chest = audio.createGain(), flutter = audio.createOscillator(), depth = audio.createGain(), loud = audio.createGain(), throat = audio.createBiquadFilter();
  const parts = [[1, 1], [2, .34], [3, .13], [4, .04]].map(([times, force]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.setValueAtTime(pitch * times * .86, at);
    o.frequency.exponentialRampToValueAtTime(pitch * times * 1.05, at + len * .35);
    o.frequency.exponentialRampToValueAtTime(pitch * times * rise, at + len);
    g.gain.value = force;
    o.connect(g).connect(chest);
    return o;
  });
  flutter.frequency.setValueAtTime(24, at);
  flutter.frequency.linearRampToValueAtTime(17, at + len);
  depth.gain.setValueAtTime(trill, at);
  depth.gain.linearRampToValueAtTime(trill * .25, at + len);
  chest.gain.value = 1 - trill;
  throat.type = 'lowpass';
  throat.frequency.setValueAtTime(420, at);
  throat.frequency.linearRampToValueAtTime(900, at + len * .4);
  throat.frequency.linearRampToValueAtTime(380, at + len);
  loud.gain.setValueAtTime(0, at);
  loud.gain.linearRampToValueAtTime(level, at + Math.min(.09, len * .35));
  loud.gain.setValueAtTime(level, at + len * .55);
  loud.gain.linearRampToValueAtTime(0, at + len);
  flutter.connect(depth).connect(chest.gain);
  chest.connect(throat).connect(loud).connect(out);
  for (const o of [...parts, flutter]) { o.start(at); o.stop(at + len + .02); }
};

export const plan = text => {
  const count = Math.max(2, Math.min(5, Math.round(text.split(/\s+/).length / 3))), base = 185 + Math.random() * 25;
  let at = 0;
  return Array.from({ length: count }, (_, i) => {
    const last = i === count - 1, swell = i === count - 2, len = (last ? .3 : swell ? .46 : .2) + Math.random() * .05;
    const note = { at, len, pitch: base * (swell ? 1.16 : last ? .96 : 1), rise: last && /\?\s*$/.test(text) ? 1.22 : .86, trill: swell ? .12 : .42, level: swell ? .27 : .21 };
    at += len + (swell ? .1 : .05);
    return note;
  });
};

export const sing = (audio, notes, start = 0) => {
  for (const n of notes) coo(audio, audio.destination, { ...n, at: start + n.at });
};

export const lament = (audio, start = 0) => {
  for (const [at, len, pitch, rise, trill, level] of [[0, .34, 225, .88, .4, .18], [.44, .4, 212, .84, .3, .2], [.96, 1.15, 200, .6, .2, .24]]) coo(audio, audio.destination, { at: start + at, len, pitch, rise, trill, level });
};

const play = make => {
  if (!navigator.userActivation?.hasBeenActive) return;
  try {
    ctx ||= new AudioContext();
    ctx.resume();
    make(ctx, ctx.currentTime + .03);
  } catch {}
};
export const speak = notes => play((audio, at) => sing(audio, notes, at));
export const mourn = () => play(lament);
