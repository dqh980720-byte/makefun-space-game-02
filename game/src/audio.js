// Synthesised sound for HELIOFALL: no audio files, no network.
// WebAudio oscillators and noise, all generated at runtime.
export function newAudio() {
  return {
    ctx: null,
    muted: false,
    engineOsc: null,
    engineGain: null,
    master: null,
    started: false,
  };
}

export function initAudio(audio) {
  if (audio.started) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    // Engine hum: two detuned saws through a lowpass, gain by thrust.
    audio.engineOsc = audio.ctx.createOscillator();
    audio.engineOsc.type = 'sawtooth';
    audio.engineOsc.frequency.value = 52;
    const osc2 = audio.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.value = 55;
    audio.engineGain = audio.ctx.createGain();
    audio.engineGain.gain.value = 0;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    audio.engineOsc.connect(filter);
    osc2.connect(filter);
    filter.connect(audio.engineGain);
    audio.engineGain.connect(audio.master);
    audio.engineOsc.start();
    osc2.start();
    audio.engineOsc2 = osc2;
    audio.started = true;
  } catch (err) {
    audio.started = false;
  }
}

export function setEngine(audio, thrusting, boosting) {
  if (!audio.started || !audio.engineGain) return;
  const target = audio.muted ? 0 : thrusting ? (boosting ? 0.16 : 0.09) : 0.02;
  audio.engineGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.08);
  const freq = boosting ? 88 : thrusting ? 66 : 48;
  audio.engineOsc.frequency.setTargetAtTime(freq, audio.ctx.currentTime, 0.1);
  audio.engineOsc2.frequency.setTargetAtTime(freq + 3, audio.ctx.currentTime, 0.1);
}

function beep(audio, freq, dur, type, vol, when) {
  if (!audio.started || audio.muted) return;
  const t = audio.ctx.currentTime + (when || 0);
  const osc = audio.ctx.createOscillator();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  const gain = audio.ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol || 0.18, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(audio, dur, vol, filterFreq) {
  if (!audio.started || audio.muted) return;
  const len = Math.floor(audio.ctx.sampleRate * dur);
  const buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.ctx.createBufferSource();
  src.buffer = buf;
  const filter = audio.ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = audio.ctx.createGain();
  gain.gain.value = vol || 0.2;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start();
}

// Named sound effects, one function each so call sites read clearly.
export function sfxScanComplete(audio) {
  beep(audio, 880, 0.12, 'sine', 0.2);
  beep(audio, 1320, 0.18, 'sine', 0.16, 0.1);
}
export function sfxDiscovery(audio) {
  beep(audio, 660, 0.14, 'triangle', 0.2);
  beep(audio, 990, 0.14, 'triangle', 0.2, 0.12);
  beep(audio, 1320, 0.24, 'triangle', 0.18, 0.24);
}
export function sfxSlingshot(audio) {
  noiseBurst(audio, 0.5, 0.22, 900);
  beep(audio, 440, 0.3, 'sine', 0.1, 0.05);
}
export function sfxBanked(audio) {
  beep(audio, 523, 0.1, 'sine', 0.18);
  beep(audio, 784, 0.16, 'sine', 0.18, 0.09);
}
export function sfxTrade(audio) {
  beep(audio, 1046, 0.1, 'triangle', 0.18);
  beep(audio, 1568, 0.14, 'triangle', 0.14, 0.08);
}
export function sfxAlarm(audio) {
  beep(audio, 220, 0.22, 'square', 0.12);
  beep(audio, 220, 0.22, 'square', 0.12, 0.3);
}
export function sfxStorm(audio) {
  noiseBurst(audio, 0.9, 0.16, 500);
}
export function sfxDock(audio) {
  beep(audio, 392, 0.16, 'sine', 0.18);
  beep(audio, 523, 0.22, 'sine', 0.16, 0.14);
}
export function sfxMine(audio) {
  beep(audio, 180, 0.08, 'square', 0.08);
}
export function sfxFeat(audio) {
  beep(audio, 784, 0.12, 'triangle', 0.2);
  beep(audio, 1046, 0.12, 'triangle', 0.2, 0.1);
  beep(audio, 1568, 0.26, 'triangle', 0.18, 0.2);
}
export function sfxClick(audio) {
  beep(audio, 1200, 0.05, 'sine', 0.1);
}
export function sfxScanPing(audio) {
  beep(audio, 1568, 0.35, 'sine', 0.07);
  beep(audio, 2093, 0.3, 'sine', 0.05, 0.18);
}
export function sfxStormRumble(audio) {
  noiseBurst(audio, 1.4, 0.1, 220);
}
export function sfxDockClunk(audio) {
  beep(audio, 98, 0.18, 'sine', 0.22);
  noiseBurst(audio, 0.12, 0.14, 300);
}
export function sfxMineClink(audio) {
  beep(audio, 2400, 0.06, 'square', 0.05);
  beep(audio, 1800, 0.06, 'square', 0.04, 0.07);
}
export function sfxGameOver(audio) {
  beep(audio, 330, 0.4, 'sawtooth', 0.14);
  beep(audio, 220, 0.6, 'sawtooth', 0.14, 0.3);
}
export function sfxExodus(audio) {
  [523, 659, 784, 1046, 1318].forEach((f, i) => beep(audio, f, 0.3, 'triangle', 0.18, i * 0.13));
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}
