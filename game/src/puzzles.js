// Chained 3-lock puzzle verification, item combination, and hull seepage tension.

import { addItemToInventory, consumeItemFromInventory, hasItem, triggerPulse, triggerSparks } from './state.js';

export const CHART_STATIONS = [
  { symbol: '▲', station: 'Nereid Spur', depth: '3,480m', digit: '7' },
  { symbol: '◆', station: 'Hadal Trench', depth: '4,120m', digit: '4' },
  { symbol: '●', station: 'Vema Vent', depth: '2,890m', digit: '2' },
  { symbol: '■', station: 'Kermadec Shelf', depth: '5,040m', digit: '9' },
];

export const UV_PHOSPHOR_SEQUENCE = ['◆', '▲', '■', '●'];
export const BALLAST_KEYPAD_CODE = '4792';
export const HATCH_DIAL_SOLUTION = { outer: 3, middle: 8, inner: 5 };

export function getUnlockedCount(state) {
  return Number(state.lock1Open) + Number(state.lock2Open) + Number(state.lock3Open);
}

export function tryCombineInventoryItems(state, idA, idB, audio, hintMonitor) {
  const pair = [idA, idB].sort().join('+');
  if (pair !== 'battery_cell+uv_torch_dead') return false;
  if (!hasItem(state, 'battery_cell') || !hasItem(state, 'uv_torch_dead')) return false;
  consumeItemFromInventory(state, 'battery_cell');
  consumeItemFromInventory(state, 'uv_torch_dead');
  addItemToInventory(state, 'uv_torch', 540, 740);
  state.uvPowered = true;
  state.equippedItem = 'uv_torch';
  state.moves += 1;
  hintMonitor.recordProgress(state.elapsedSec);
  audio.playFuseSnap();
  audio.playPickupChime();
  triggerPulse(state, 578, 242, '#a978ff');
  state.actionText = 'Combined 9V Cell + Dead UV housing → Powered 365nm UV Torch! Sweep it across the Observation Dome.';
  return true;
}

export function tryUnlockSpecimenLocker(state, audio, hintMonitor) {
  if (state.lock1Open) return { ok: true, message: 'Gear Locker is already unlatched.' };
  if (state.equippedItem !== 'brass_key' || !hasItem(state, 'brass_key')) {
    hintMonitor.recordFailure(); audio.playLockedRattle(); triggerSparks(state, 286, 510, 7);
    return { ok: false, message: 'Lock I is sealed by a heavy brass padlock. Equip the Brass Key to unlock it.' };
  }
  consumeItemFromInventory(state, 'brass_key');
  state.lock1Open = true; state.moves += 1;
  hintMonitor.recordProgress(state.elapsedSec);
  audio.playBrassUnlock(); triggerPulse(state, 244, 493, '#3de8cb');
  return { ok: true, message: 'Lock I disengaged! Gear Locker swung open — inspect inside for emergency tools.' };
}

export function pressKeypadDigit(state, key, audio, hintMonitor) {
  if (state.lock2Open) return { changed: false, unlocked: false };
  if (key === 'C' || key === 'Backspace') {
    state.keypadInput = key === 'Backspace' ? state.keypadInput.slice(0, -1) : '';
    state.keypadStatus = 'SEALED'; audio.playKeypadClick(420);
    return { changed: true, unlocked: false };
  }
  if (key === 'OK' || key === 'Enter') return submitKeypadCode(state, audio, hintMonitor);
  if (/^[0-9]$/.test(key) && state.keypadInput.length < 4) {
    state.keypadInput += key; state.keypadStatus = 'SEALED';
    audio.playKeypadClick(520 + Number(key) * 28);
    return { changed: true, unlocked: false };
  }
  return { changed: false, unlocked: false };
}

export function submitKeypadCode(state, audio, hintMonitor) {
  if (state.lock2Open) return { changed: false, unlocked: false };
  state.moves += 1;
  if (state.keypadInput === BALLAST_KEYPAD_CODE) {
    state.lock2Open = true; state.keypadStatus = 'OPEN';
    state.ballastTargetBar = 5.0; state.ballastSurgeTimer = 2.6;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playHydraulicEqualize();
    triggerPulse(state, 857, 374, '#3de8cb'); triggerPulse(state, 304, 314, '#3de8cb');
    state.actionText = 'Lock II cleared (4792)! Ballast tanks vented — Hull Gauge II equalized to 5.0 BAR.';
    return { changed: true, unlocked: true };
  }
  state.keypadStatus = 'ERROR'; state.keypadShakeUntil = state.ambientTime + 0.38; state.keypadInput = '';
  if (state.bilgeDrained) {
    state.seepageCount += 1;
    state.waterTargetLevel = Math.min(0.45, state.waterTargetLevel + 0.16);
  }
  hintMonitor.recordFailure(); audio.playKeypadError(); triggerSparks(state, 857, 374, 8);
  state.actionText = 'Ballast keypad rejected code — hull seam shuddered and seawater seeped across the deck! Match UV glyphs to the Chart.';
  return { changed: true, unlocked: false };
}

export function tryInstallSonarFuse(state, audio, hintMonitor) {
  if (state.fuseInstalled) return { ok: true, newlyInstalled: false };
  if (state.equippedItem === 'copper_fuse' && hasItem(state, 'copper_fuse')) {
    consumeItemFromInventory(state, 'copper_fuse');
    state.fuseInstalled = true; state.sonarBootProgress = 0.05; state.moves += 1;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playFuseSnap(); audio.playSonarPing(); triggerPulse(state, 857, 188, '#3de8cb');
    state.actionText = '30A Copper Fuse seated! Sonar CRT powered up — hydrophone beacon locked on SECTOR 8.';
    return { ok: true, newlyInstalled: true };
  }
  audio.playLockedRattle(); triggerSparks(state, 857, 238, 7);
  state.actionText = 'Sonar Oscilloscope is dead — its 30A brass fuse bay is empty. Find a Copper Fuse.';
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
  if (state.lock3Open) return { ok: true, message: 'Escape Hatch is already open!' };
  state.moves += 1;
  if (!state.lock1Open || !state.lock2Open) {
    hintMonitor.recordFailure(); audio.playLockedRattle(); triggerSparks(state, 966, 350, 9);
    const missing = [!state.lock1Open && 'Lock I (Locker)', !state.lock2Open && 'Lock II (Keypad)'].filter(Boolean);
    const msg = `Hydraulic locking dogs still jammed by ${missing.join(' and ')}. Clear earlier locks first.`;
    state.actionText = msg; return { ok: false, message: msg };
  }
  const [outer, middle, inner] = state.dialRings;
  const ok = outer === HATCH_DIAL_SOLUTION.outer && middle === HATCH_DIAL_SOLUTION.middle && inner === HATCH_DIAL_SOLUTION.inner;
  if (!ok) {
    hintMonitor.recordFailure(); audio.playKeypadError(); triggerSparks(state, 1053, 378, 9);
    if (state.bilgeDrained) { state.seepageCount += 1; state.waterTargetLevel = Math.min(0.45, state.waterTargetLevel + 0.14); }
    const msg = `Dial ${outer}–${middle}–${inner} failed to seat — seawater seeped in! Check Azimuth (3), Sonar (8), and Ballast BAR (5).`;
    state.actionText = msg; return { ok: false, message: msg };
  }
  state.lock3Open = true; state.escaped = true; state.activePanel = null;
  hintMonitor.recordProgress(state.elapsedSec);
  audio.playHatchBreach(); triggerPulse(state, 1053, 378, '#3de8cb');
  state.actionText = state.specimenTaken
    ? 'LOCK III DISENGAGED (3–8–5) WITH SPECIMEN SECURED! True Salvage Ending — ascending into sunlit water!'
    : 'LOCK III DISENGAGED (3–8–5)! Armored airlock breached — ascent ladder into surface light!';
  return { ok: true, message: state.actionText };
}
