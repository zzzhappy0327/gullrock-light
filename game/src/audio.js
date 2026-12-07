// audio.js — every sound in the game is synthesized here with
// WebAudio: no audio files, nothing fetched. A tiny shared context
// is woken on the first user gesture, and each effect is a few
// oscillators and noise buffers shaped by hand.

let ctx = null;

export function wakeAudio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(at, dur, gain, freq, q) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 1234567;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    data[i] = (seed / 1073741824 - 1) * (1 - i / len * 0.4);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

// The sea, breathing in and out under everything.
export function waves() {
  if (!wakeAudio()) return;
  noise(0, 2.6, 0.05, 420, 0.6);
  noise(1.4, 2.2, 0.035, 300, 0.6);
}

// A gull's opinion, delivered loudly.
export function gullCry() {
  if (!wakeAudio()) return;
  tone(1180, 0, 0.28, 'sawtooth', 0.045, 620);
  tone(1240, 0.32, 0.22, 'sawtooth', 0.035, 700);
}

// A small bright blip when something joins the satchel.
export function pickup() {
  if (!wakeAudio()) return;
  tone(660, 0, 0.09, 'sine', 0.09);
  tone(990, 0.08, 0.14, 'sine', 0.09);
}

// A key turning in a well-kept lock.
export function unlock() {
  if (!wakeAudio()) return;
  tone(220, 0, 0.07, 'square', 0.05);
  tone(330, 0.09, 0.1, 'square', 0.05);
  tone(520, 0.18, 0.16, 'sine', 0.07);
}

// The scratch and bloom of a struck match.
export function matchStrike() {
  if (!wakeAudio()) return;
  noise(0, 0.16, 0.16, 2600, 0.8);
  noise(0.14, 0.5, 0.05, 900, 0.7);
  tone(180, 0.15, 0.4, 'sine', 0.03, 240);
}

// A warm chord when the lamp catches.
export function successChord() {
  if (!wakeAudio()) return;
  tone(262, 0, 1.4, 'sine', 0.07);
  tone(330, 0.06, 1.4, 'sine', 0.06);
  tone(392, 0.12, 1.5, 'sine', 0.06);
  tone(523, 0.18, 1.6, 'sine', 0.05);
}

// The mail boat answering the light: two low, pleased notes.
export function boatHorn() {
  if (!wakeAudio()) return;
  tone(147, 0, 0.7, 'triangle', 0.14);
  tone(147, 0.85, 1.1, 'triangle', 0.12);
}
