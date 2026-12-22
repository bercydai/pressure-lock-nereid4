// Chained 3-lock puzzle definitions and verification for Pressure Lock: Nereid-4.
// Lock I (Brass Key) -> Lock II (UV Phosphor Order + Depth Chart -> 4-Digit Keypad)
// -> Lock III (Hull Azimuth Gauge + Powered Sonar + Equalized Ballast Bar -> 3-Ring Hatch Dial).

import { consumeItemFromInventory, hasItem, triggerPulse } from './state.js';

export const CHART_STATIONS = [
  { symbol: '▲', station: 'Nereid Spur', depth: '3,480m', digit: '7' },
  { symbol: '◆', station: 'Hadal Trench', depth: '4,120m', digit: '4' },
  { symbol: '●', station: 'Vema Vent', depth: '2,890m', digit: '2' },
  { symbol: '■', station: 'Kermadec Shelf', depth: '5,040m', digit: '9' },
];

export const UV_PHOSPHOR_SEQUENCE = ['◆', '▲', '■', '●'];
export const BALLAST_KEYPAD_CODE = '4792';

export const HATCH_DIAL_SOLUTION = {
  outer: 3,  // Static Hull Azimuth Gauge I
  middle: 8, // Powered Sonar Oscilloscope Beacon (requires 30A Copper Fuse)
  inner: 5,  // Equalized Ballast Gauge II (drops from 11.0 to 5.0 BAR after Lock II)
};

export function getUnlockedCount(state) {
  return Number(state.lock1Open) + Number(state.lock2Open) + Number(state.lock3Open);
}

export function tryUnlockSpecimenLocker(state, audio, hintMonitor) {
  if (state.lock1Open) {
    return { ok: true, message: 'Specimen Locker is already unlatched.' };
  }
  if (state.equippedItem !== 'brass_key' || !hasItem(state, 'brass_key')) {
    hintMonitor.recordFailure();
    audio.playLockedRattle();
    return {
      ok: false,
      message: 'Lock I is sealed by a heavy brass padlock. Equip the Brass Key to unlock it.',
    };
  }
  consumeItemFromInventory(state, 'brass_key');
  state.lock1Open = true;
  state.moves += 1;
  hintMonitor.recordProgress(state.elapsedSec);
  audio.playBrassUnlock();
  triggerPulse(state, 244, 493, '#3de8cb');
  return {
    ok: true,
    message: 'Lock I disengaged! Gear Locker swung open — inspect inside for emergency tools.',
  };
}

export function pressKeypadDigit(state, key, audio, hintMonitor) {
  if (state.lock2Open) return { changed: false, unlocked: false };

  if (key === 'C' || key === 'Backspace') {
    if (key === 'Backspace') {
      state.keypadInput = state.keypadInput.slice(0, -1);
    } else {
      state.keypadInput = '';
    }
    state.keypadStatus = 'SEALED';
    audio.playKeypadClick(420);
    return { changed: true, unlocked: false };
  }

  if (key === 'OK' || key === 'Enter') {
    return submitKeypadCode(state, audio, hintMonitor);
  }

  if (/^[0-9]$/.test(key) && state.keypadInput.length < 4) {
    state.keypadInput += key;
    state.keypadStatus = 'SEALED';
    audio.playKeypadClick(520 + Number(key) * 28);
    return { changed: true, unlocked: false };
  }
  return { changed: false, unlocked: false };
}

export function submitKeypadCode(state, audio, hintMonitor) {
  if (state.lock2Open) return { changed: false, unlocked: false };
  state.moves += 1;

  if (state.keypadInput === BALLAST_KEYPAD_CODE) {
    state.lock2Open = true;
    state.keypadStatus = 'OPEN';
    state.ballastTargetBar = 5.0;
    state.ballastSurgeTimer = 2.6;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playHydraulicEqualize();
    triggerPulse(state, 865, 374, '#3de8cb');
    triggerPulse(state, 304, 314, '#3de8cb');
    state.actionText =
      'Lock II cleared (4792)! Ballast tanks vented — Hull Gauge II equalized to 5.0 BAR.';
    return { changed: true, unlocked: true };
  }

  state.keypadStatus = 'ERROR';
  state.keypadShakeUntil = state.ambientTime + 0.38;
  state.keypadInput = '';
  hintMonitor.recordFailure();
  audio.playKeypadError();
  state.actionText =
    'Ballast keypad rejected code. Match the 4 UV phosphor glyphs on the porthole to the Trench Chart.';
  return { changed: true, unlocked: false };
}

export function tryInstallSonarFuse(state, audio, hintMonitor) {
  if (state.fuseInstalled) {
    return { ok: true, newlyInstalled: false };
  }
  if (state.equippedItem === 'copper_fuse' && hasItem(state, 'copper_fuse')) {
    consumeItemFromInventory(state, 'copper_fuse');
    state.fuseInstalled = true;
    state.sonarBootProgress = 0.05;
    state.moves += 1;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playFuseSnap();
    audio.playSonarPing();
    triggerPulse(state, 865, 188, '#3de8cb');
    state.actionText =
      '30A Copper Fuse seated! Sonar CRT powered up — hydrophone beacon locked on SECTOR 8.';
    return { ok: true, newlyInstalled: true };
  }
  audio.playLockedRattle();
  state.actionText =
    'Sonar Oscilloscope is dead — its 30A brass fuse bay is empty. Find a Copper Fuse.';
  return { ok: false, newlyInstalled: false };
}

export function stepDialRing(state, ringIndex, delta, audio) {
  if (state.lock3Open) return;
  const idx = Math.max(0, Math.min(2, ringIndex));
  state.selectedDialRing = idx;
  state.dialRings[idx] = (state.dialRings[idx] + delta + 12) % 12;
  state.moves += 1;
  audio.playDialRatchet(idx);
}

export function tryReleaseEscapeHatch(state, audio, hintMonitor) {
  if (state.lock3Open) {
    return { ok: true, message: 'Escape Hatch is already open!' };
  }
  state.moves += 1;

  if (!state.lock1Open || !state.lock2Open) {
    hintMonitor.recordFailure();
    audio.playLockedRattle();
    const missing = [];
    if (!state.lock1Open) missing.push('Lock I (Locker)');
    if (!state.lock2Open) missing.push('Lock II (Ballast Keypad)');
    const msg = `Hydraulic locking dogs still jammed by ${missing.join(' and ')}. Clear earlier locks first.`;
    state.actionText = msg;
    return { ok: false, message: msg };
  }

  const [outer, middle, inner] = state.dialRings;
  const matches =
    outer === HATCH_DIAL_SOLUTION.outer &&
    middle === HATCH_DIAL_SOLUTION.middle &&
    inner === HATCH_DIAL_SOLUTION.inner;

  if (!matches) {
    hintMonitor.recordFailure();
    audio.playKeypadError();
    const msg = `Dial alignment ${outer}–${middle}–${inner} failed to seat the pins. Check Hull Gauge I, Powered Sonar, and Equalized Ballast BAR.`;
    state.actionText = msg;
    return { ok: false, message: msg };
  }

  state.lock3Open = true;
  state.escaped = true;
  state.activePanel = null;
  hintMonitor.recordProgress(state.elapsedSec);
  audio.playHatchBreach();
  triggerPulse(state, 1053, 378, '#3de8cb');
  state.actionText =
    'LOCK III DISENGAGED (3–8–5)! Armored airlock breached — ascent ladder into surface light!';
  return { ok: true, message: state.actionText };
}
