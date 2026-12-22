// Stall-aware progressive hint engine — stays asleep until 32s idle or 3 failed attempts.

import { hasItem } from './state.js';

export const STALL_IDLE_SECONDS = 32;
export const STALL_FAILED_ATTEMPTS = 3;

export function createStallHintMonitor() {
  return {
    lastProgressSec: 0, failedAttemptsSinceProgress: 0, isStalled: false, activeToastText: null, toastHideAtSec: 0,
    recordProgress(nowSec) { this.lastProgressSec = nowSec; this.failedAttemptsSinceProgress = 0; this.isStalled = false; this.activeToastText = null; },
    recordFailure() { this.failedAttemptsSinceProgress += 1; },
    secondsRemaining(nowSec) { return Math.max(0, Math.ceil(STALL_IDLE_SECONDS - (nowSec - this.lastProgressSec))); },
    evaluate(state, nowSec) {
      if (state.escaped) { this.isStalled = false; return false; }
      this.isStalled = nowSec - this.lastProgressSec >= STALL_IDLE_SECONDS || this.failedAttemptsSinceProgress >= STALL_FAILED_ATTEMPTS;
      if (this.activeToastText && nowSec >= this.toastHideAtSec) this.activeToastText = null;
      return this.isStalled;
    },
  };
}

export function getContextualRadioHint(state) {
  if (!state.wrenchTaken && !state.bilgeDrained) return 'Open the center drawer of the oak workbench to retrieve the Iron Valve Wrench and Field Slip.';
  if (!state.bilgeDrained) return 'Equip the Valve Wrench and click the seized Red Bilge Drain Valve on the left pipe to drain the floodwater.';
  if (!state.keyTaken && !state.lock1Open) return 'Pry open the drained floor grate beneath the left locker to claim the Brass Key.';
  if (hasItem(state, 'brass_key') && !state.lock1Open) return 'Equip the Brass Key and click the padlocked Gear Locker (Lock I).';
  if (state.lock1Open && (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken)) return 'Click inside the open Gear Locker to collect the unpowered UV Torch, 30A Fuse, and Dial Card.';
  if (!state.uvPowered && !state.cellTaken) return 'Click the Mark-V Brass Diving Helmet on the far-left crate to unlatch its visor and take the 9V Cell.';
  if (!state.uvPowered) return 'Select the 9V Cell in your satchel, then click the Dead UV Torch to combine them into a powered 365nm UV lamp.';
  if (!state.uvCodeDiscovered && !state.lock2Open) return 'Equip the UV Torch and sweep its beam across the Observation Dome to ignite the phosphor glyphs.';
  if (!state.lock2Open) return 'Translate ◆ ▲ ■ ● using the Trench Chart and enter 4792 into Lock II Keypad.';
  if (!state.fuseInstalled) return 'Equip the 30A Copper Fuse and click the dark Sonar CRT to restore Sector 8.';
  return 'Align Lock III Wheel to Outer=3 (Azimuth), Middle=8 (Sonar), Inner=5 (Ballast BAR), then release.';
}

export function requestStallHint(monitor, state, nowSec) {
  if (state.escaped) return { allowed: false, text: null };
  if (!monitor.isStalled) return { allowed: false, text: `Hint lamp asleep while trail is warm — wakes automatically if stalled (${monitor.secondsRemaining(nowSec)}s).` };
  const text = getContextualRadioHint(state);
  monitor.activeToastText = text; monitor.toastHideAtSec = nowSec + 11; state.hintsUsed += 1;
  return { allowed: true, text };
}
