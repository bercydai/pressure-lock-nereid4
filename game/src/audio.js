// Procedural Web Audio API foley & ambient hull engine (zero audio files/network calls).

export function createAudioEngine() {
  let ctx = null, muted = false, ambientStarted = false, masterGain = null;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.34;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!ambientStarted) {
      ambientStarted = true;
      const osc = ctx.createOscillator(), sub = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      osc.type = 'sawtooth'; osc.frequency.value = 46;
      sub.type = 'sine'; sub.frequency.value = 31;
      f.type = 'lowpass'; f.frequency.value = 95; g.gain.value = 0.08;
      osc.connect(f); sub.connect(f); f.connect(g); g.connect(masterGain);
      osc.start(); sub.start();
    }
    return ctx;
  }

  function tone(f0, f1, dur, type = 'triangle', vol = 0.25, delay = 0) {
    const a = ensureContext(); if (!a || !masterGain) return;
    const now = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), now + dur);
    g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(vol, now + 0.012); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + dur + 0.02);
  }

  function noise(dur, hz, vol = 0.22, delay = 0) {
    const a = ensureContext(); if (!a || !masterGain) return;
    const now = a.currentTime + delay, len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 2.2;
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    s.connect(f); f.connect(g); g.connect(masterGain); s.start(now);
  }

  return {
    setMuted(v) { muted = Boolean(v); if (masterGain && ctx) masterGain.gain.setValueAtTime(muted ? 0 : 0.34, ctx.currentTime); },
    isMuted: () => muted,
    playGrateSlide: () => { noise(0.24, 520, 0.32); tone(170, 92, 0.22, 'sawtooth', 0.16); },
    playPickupChime: () => { tone(620, 930, 0.11, 'triangle', 0.22); tone(930, 1240, 0.14, 'sine', 0.18, 0.07); },
    playPaperRustle: () => noise(0.14, 1800, 0.14),
    playLockedRattle: () => { tone(150, 98, 0.09, 'square', 0.16); tone(135, 86, 0.09, 'square', 0.14, 0.09); },
    playBrassUnlock: () => { noise(0.09, 1200, 0.28); tone(260, 140, 0.14, 'triangle', 0.28, 0.02); tone(440, 660, 0.18, 'sine', 0.22, 0.14); },
    playKeypadClick: (p = 640) => { tone(p, p * 0.65, 0.055, 'square', 0.14); noise(0.03, 2400, 0.12); },
    playKeypadError: () => { tone(210, 165, 0.14, 'sawtooth', 0.24); tone(175, 130, 0.18, 'sawtooth', 0.24, 0.15); },
    playHydraulicEqualize: () => { tone(540, 810, 0.14, 'sine', 0.22); tone(810, 1080, 0.18, 'sine', 0.2, 0.1); noise(0.75, 900, 0.26, 0.14); tone(120, 68, 0.55, 'triangle', 0.22, 0.18); },
    playFuseSnap: () => { noise(0.06, 2000, 0.26); tone(220, 480, 0.12, 'sawtooth', 0.16, 0.04); },
    playSonarPing: () => { tone(1320, 1295, 0.65, 'sine', 0.24); tone(2640, 2610, 0.32, 'sine', 0.08, 0.02); },
    playDialRatchet: (i = 0) => { const b = 240 + i * 75; noise(0.045, 950 + i * 320, 0.25); tone(b, b * 0.52, 0.065, 'triangle', 0.24); },
    playSteamHiss: () => { noise(0.55, 1950, 0.24); tone(340, 140, 0.2, 'triangle', 0.16); },
    playHelmetClang: () => { tone(410, 392, 0.42, 'sine', 0.22); tone(845, 810, 0.24, 'triangle', 0.12, 0.01); },
    playLampClick: () => { noise(0.035, 2900, 0.16); tone(760, 480, 0.04, 'square', 0.1); },
    playHatchBreach: () => { noise(0.45, 620, 0.34); tone(180, 88, 0.38, 'sawtooth', 0.24); tone(392, 523, 0.26, 'triangle', 0.24, 0.28); tone(523, 659, 0.3, 'triangle', 0.24, 0.48); tone(659, 784, 0.45, 'sine', 0.26, 0.68); },
  };
}
