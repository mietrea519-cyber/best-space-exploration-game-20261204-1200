// Synthesized sound: no audio files, no network — every beep is an
// oscillator built at run time. Silent until the pilot first touches a key.
let audioCtx = null;
let muted = false;
let thrustTimer = 0;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function clickSound() {
  tone(660, 0.06, 'square', 0.03);
}

export function scanPing(progress) {
  tone(880 + progress * 440, 0.09, 'sine', 0.05);
}

export function discoverySound() {
  tone(523, 0.14, 'sine', 0.09);
  tone(659, 0.14, 'sine', 0.09, 0.12);
  tone(784, 0.22, 'sine', 0.10, 0.24);
}

export function artifactSound() {
  tone(392, 0.16, 'triangle', 0.10);
  tone(523, 0.16, 'triangle', 0.10, 0.14);
  tone(659, 0.16, 'triangle', 0.10, 0.28);
  tone(1046, 0.34, 'triangle', 0.11, 0.42);
}

export function dockSound() {
  tone(330, 0.12, 'sine', 0.07);
  tone(494, 0.2, 'sine', 0.07, 0.1);
}

export function failSound() {
  tone(220, 0.3, 'sawtooth', 0.05);
  tone(165, 0.5, 'sawtooth', 0.05, 0.22);
}

export function thrustSound(time) {
  if (muted) return;
  if (time - thrustTimer < 0.09) return;
  thrustTimer = time;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime;
  const bufferSize = ac.sampleRate * 0.08;
  const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const noise = ac.createBufferSource();
  noise.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.05, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
  noise.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  noise.start(t0);
}
