// Procedural Web Audio API foley & ambient engine for Pressure Lock: Nereid-4.
// Zero audio asset files or network requests — all metallic clicks, dial detents, and sonar pings synthesized live.

export function createAudioEngine() {
  let ctx = null;
  let muted = false;
  let ambientStarted = false;
  let masterGain = null;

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
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!ambientStarted) {
      startHullDrone();
    }
    return ctx;
  }

  function startHullDrone() {
    if (!ctx || !masterGain || ambientStarted) return;
    ambientStarted = true;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;
    sub.type = 'sine';
    sub.frequency.value = 31;
    filter.type = 'lowpass';
    filter.frequency.value = 95;
    gain.gain.value = 0.08;
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start();
    sub.start();
  }

  function playTone(freqStart, freqEnd, duration, type = 'triangle', volume = 0.25, delay = 0) {
    const audio = ensureContext();
    if (!audio || !masterGain) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration, cutoffHz, volume = 0.22, delay = 0) {
    const audio = ensureContext();
    if (!audio || !masterGain) return;
    const now = audio.currentTime + delay;
    const length = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.45));
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoffHz;
    filter.Q.value = 2.2;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start(now);
  }

  return {
    setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      if (masterGain && ctx) {
        masterGain.gain.setValueAtTime(muted ? 0 : 0.34, ctx.currentTime);
      }
    },
    isMuted() {
      return muted;
    },
    playGrateSlide() {
      playNoiseBurst(0.24, 520, 0.32);
      playTone(170, 92, 0.22, 'sawtooth', 0.16);
    },
    playPickupChime() {
      playTone(620, 930, 0.11, 'triangle', 0.22);
      playTone(930, 1240, 0.14, 'sine', 0.18, 0.07);
    },
    playPaperRustle() {
      playNoiseBurst(0.14, 1800, 0.14);
    },
    playLockedRattle() {
      playTone(150, 98, 0.09, 'square', 0.16);
      playTone(135, 86, 0.09, 'square', 0.14, 0.09);
    },
    playBrassUnlock() {
      playNoiseBurst(0.09, 1200, 0.28);
      playTone(260, 140, 0.14, 'triangle', 0.28, 0.02);
      playTone(440, 660, 0.18, 'sine', 0.22, 0.14);
    },
    playKeypadClick(pitch = 640) {
      playTone(pitch, pitch * 0.65, 0.055, 'square', 0.14);
      playNoiseBurst(0.03, 2400, 0.12);
    },
    playKeypadError() {
      playTone(210, 165, 0.14, 'sawtooth', 0.24);
      playTone(175, 130, 0.18, 'sawtooth', 0.24, 0.15);
    },
    playHydraulicEqualize() {
      playTone(540, 810, 0.14, 'sine', 0.22);
      playTone(810, 1080, 0.18, 'sine', 0.2, 0.1);
      playNoiseBurst(0.75, 900, 0.26, 0.14);
      playTone(120, 68, 0.55, 'triangle', 0.22, 0.18);
    },
    playFuseSnap() {
      playNoiseBurst(0.06, 2000, 0.26);
      playTone(220, 480, 0.12, 'sawtooth', 0.16, 0.04);
    },
    playSonarPing() {
      playTone(1320, 1295, 0.65, 'sine', 0.24);
      playTone(2640, 2610, 0.32, 'sine', 0.08, 0.02);
    },
    playDialRatchet(ringIdx = 0) {
      const base = 240 + ringIdx * 75;
      playNoiseBurst(0.045, 950 + ringIdx * 320, 0.25);
      playTone(base, base * 0.52, 0.065, 'triangle', 0.24);
    },
    playSteamHiss() {
      playNoiseBurst(0.55, 1950, 0.24);
      playTone(340, 140, 0.2, 'triangle', 0.16);
    },
    playHelmetClang() {
      playTone(410, 392, 0.42, 'sine', 0.22);
      playTone(845, 810, 0.24, 'triangle', 0.12, 0.01);
    },
    playLampClick() {
      playNoiseBurst(0.035, 2900, 0.16);
      playTone(760, 480, 0.04, 'square', 0.1);
    },
    playHatchBreach() {
      playNoiseBurst(0.45, 620, 0.34);
      playTone(180, 88, 0.38, 'sawtooth', 0.24);
      playTone(392, 523, 0.26, 'triangle', 0.24, 0.28);
      playTone(523, 659, 0.3, 'triangle', 0.24, 0.48);
      playTone(659, 784, 0.45, 'sine', 0.26, 0.68);
    },
  };
}
