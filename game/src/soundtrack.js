// Generative ambient soundtrack for HELIOFALL. No audio files: a slow
// pad of detuned oscillators drifts through a minor scale while a soft
// pulse marks the mission clock. The pad brightens near the Exodus
// Gate and darkens inside the flare front.
export function newSoundtrack() {
  return {
    ctx: null,
    started: false,
    muted: false,
    padGain: null,
    padOscs: [],
    nextNoteAt: 0,
    noteIndex: 0,
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  };
}

export function initSoundtrack(music, audioCtx) {
  if (music.started || !audioCtx) return;
  try {
    music.ctx = audioCtx;
    music.padGain = audioCtx.createGain();
    music.padGain.gain.value = 0.0;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    music.padGain.connect(filter);
    filter.connect(audioCtx.destination);
    // Three detuned triangle oscillators, a slow chord.
    for (const detune of [-6, 0, 7]) {
      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 110;
      osc.detune.value = detune;
      const g = audioCtx.createGain();
      g.gain.value = 0.33;
      osc.connect(g);
      g.connect(music.padGain);
      osc.start();
      music.padOscs.push({ osc, gain: g });
    }
    music.started = true;
    music.nextNoteAt = audioCtx.currentTime + 1;
  } catch (err) {
    music.started = false;
  }
}

// Advance the music: fade the pad in, drift the chord, play a soft
// bell every few seconds. mood: 0 = calm, 1 = danger (flare close).
export function stepSoundtrack(music, dt, mood, muted) {
  if (!music.started || !music.ctx) return;
  const t = music.ctx.currentTime;
  const target = muted ? 0 : 0.05 + mood * 0.02;
  music.padGain.gain.setTargetAtTime(target, t, 1.5);
  if (t >= music.nextNoteAt) {
    // Drift the chord root through the scale, one step at a time.
    music.noteIndex = (music.noteIndex + 1) % music.scale.length;
    const root = music.scale[music.noteIndex];
    const freqs = [root / 2, root, root * 1.5];
    music.padOscs.forEach((o, i) => {
      o.osc.frequency.setTargetAtTime(freqs[i], t, 2.5);
    });
    // Soft bell on the root.
    if (!muted) {
      const bell = music.ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = root * 2;
      const bg = music.ctx.createGain();
      bg.gain.setValueAtTime(0, t);
      bg.gain.linearRampToValueAtTime(0.05, t + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.0005, t + 3.5);
      bell.connect(bg);
      bg.connect(music.ctx.destination);
      bell.start(t);
      bell.stop(t + 3.6);
    }
    music.nextNoteAt = t + 7 + Math.random() * 4;
  }
}

export function stopSoundtrack(music) {
  if (!music.started) return;
  try {
    for (const o of music.padOscs) o.osc.stop();
  } catch (err) {
    // Already stopped.
  }
  music.started = false;
}
