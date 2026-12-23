let ctx;

const syllable = (audio, out, at, len, pitch, rise) => {
  const throat = audio.createOscillator(), shake = audio.createOscillator(), depth = audio.createGain();
  const mouth = audio.createBiquadFilter(), nose = audio.createBiquadFilter(), low = audio.createGain(), high = audio.createGain(), loud = audio.createGain();
  throat.type = 'sawtooth';
  throat.frequency.setValueAtTime(pitch * .88, at);
  throat.frequency.linearRampToValueAtTime(pitch * 1.06, at + len * .3);
  throat.frequency.linearRampToValueAtTime(pitch * rise, at + len);
  shake.frequency.value = 6;
  depth.gain.value = pitch * .02;
  mouth.type = 'lowpass';
  mouth.Q.value = 3;
  mouth.frequency.setValueAtTime(320, at);
  mouth.frequency.linearRampToValueAtTime(620, at + len * .4);
  mouth.frequency.linearRampToValueAtTime(300, at + len);
  nose.type = 'bandpass';
  nose.frequency.value = 1150;
  nose.Q.value = 6;
  low.gain.value = 1;
  high.gain.value = .5;
  loud.gain.setValueAtTime(0, at);
  loud.gain.linearRampToValueAtTime(.2, at + .03);
  loud.gain.setValueAtTime(.2, at + len * .6);
  loud.gain.linearRampToValueAtTime(0, at + len);
  shake.connect(depth).connect(throat.frequency);
  throat.connect(mouth).connect(low).connect(loud);
  throat.connect(nose).connect(high).connect(loud);
  loud.connect(out);
  for (const o of [throat, shake]) { o.start(at); o.stop(at + len + .02); }
};

export const plan = text => {
  const count = Math.max(2, Math.min(7, Math.round(text.split(/\s+/).length / 2.2)));
  let at = 0;
  return Array.from({ length: count }, (_, i) => {
    const last = i === count - 1, len = (last ? .26 : .13) + Math.random() * .07, note = { at, len, pitch: 150 + Math.random() * 65, rise: last ? /\?\s*$/.test(text) ? 1.4 : .72 : .92 };
    at += len + .045 + (Math.random() < .2 ? .09 : 0);
    return note;
  });
};

export const sing = (audio, notes, start = 0) => {
  for (const n of notes) syllable(audio, audio.destination, start + n.at, n.len, n.pitch, n.rise);
};

export const whimper = (audio, start = 0) => {
  for (const [at, len, from, top, to] of [[0, .3, 540, 700, 500], [.4, .26, 520, 640, 450], [.78, .95, 560, 640, 250]]) {
    const t = start + at, cry = audio.createOscillator(), shake = audio.createOscillator(), depth = audio.createGain(), nose = audio.createBiquadFilter(), loud = audio.createGain();
    cry.type = 'triangle';
    cry.frequency.setValueAtTime(from, t);
    cry.frequency.linearRampToValueAtTime(top, t + len * .25);
    cry.frequency.exponentialRampToValueAtTime(to, t + len);
    shake.frequency.value = 7.5;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(22, t + len);
    nose.type = 'lowpass';
    nose.frequency.value = 1500;
    nose.Q.value = 4;
    loud.gain.setValueAtTime(0, t);
    loud.gain.linearRampToValueAtTime(.16, t + len * .2);
    loud.gain.setValueAtTime(.16, t + len * .5);
    loud.gain.linearRampToValueAtTime(0, t + len);
    shake.connect(depth).connect(cry.frequency);
    cry.connect(nose).connect(loud).connect(audio.destination);
    for (const o of [cry, shake]) { o.start(t); o.stop(t + len + .02); }
  }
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
export const mourn = () => play(whimper);
