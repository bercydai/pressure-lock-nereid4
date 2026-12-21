// Stall-aware progressive hint engine for Pressure Lock: Nereid-4.
// Remains silent while the player makes progress; offers surface radio guidance only once stalled.

import { hasItem } from './state.js';

export const STALL_IDLE_SECONDS = 32;
export const STALL_FAILED_ATTEMPTS = 3;

export function createStallHintMonitor() {
  return {
    lastProgressSec: 0,
    failedAttemptsSinceProgress: 0,
    isStalled: false,
    activeToastText: null,
    toastHideAtSec: 0,

    recordProgress(nowSec) {
      this.lastProgressSec = nowSec;
      this.failedAttemptsSinceProgress = 0;
      this.isStalled = false;
    },

    recordFailure() {
      this.failedAttemptsSinceProgress += 1;
    },

    evaluate(state, nowSec) {
      if (state.escaped) {
        this.isStalled = false;
        return false;
      }
      const idleDuration = nowSec - this.lastProgressSec;
      this.isStalled =
        idleDuration >= STALL_IDLE_SECONDS ||
        this.failedAttemptsSinceProgress >= STALL_FAILED_ATTEMPTS;
      if (this.activeToastText && nowSec >= this.toastHideAtSec) {
        this.activeToastText = null;
      }
      return this.isStalled;
    },
  };
}

export function getContextualRadioHint(state) {
  if (!state.keyTaken && !state.lock1Open) {
    return 'Read the open Dive Logbook on the starboard desk — Chief Engineer hid the brass locker key beneath the loose deck grate by the left steam pipe.';
  }
  if (hasItem(state, 'brass_key') && !state.lock1Open) {
    return 'Select the Brass Key in slot 1 (press 1) and click the padlocked Specimen Locker on the left bulkhead.';
  }
  if (state.lock1Open && (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken)) {
    return 'The Specimen Locker is open — click inside it again to collect the UV Torch, 30A Copper Fuse, and Dial Calibration Card.';
  }
  if (!state.uvCodeDiscovered && !state.lock2Open) {
    return 'Equip the UV Torch from your inventory and sweep its violet beam across the upper Bow Porthole glass to illuminate the hidden phosphor glyph order.';
  }
  if (!state.lock2Open) {
    return 'Translate the 4 glowing porthole symbols (◆ ▲ ■ ●) using the Trench Depth Chart pinned on the upper-left wall, then enter the 4 digits into Lock II Keypad.';
  }
  if (!state.fuseInstalled) {
    return 'Equip the 30A Copper Fuse and click the dark Sonar Oscilloscope on the upper-right bulkhead to restore its bearing readout.';
  }
  return 'Check the Dial Card in inventory: Outer Ring = Hull Azimuth Gauge (3), Middle Ring = Sonar Beacon (8), Inner Ring = Equalized Ballast Gauge (5), then press ENGAGE RELEASE.';
}

export function requestStallHint(monitor, state, nowSec) {
  if (state.escaped) return { allowed: false, text: null };
  if (!monitor.isStalled) {
    const remaining = Math.max(1, Math.ceil(STALL_IDLE_SECONDS - (nowSec - monitor.lastProgressSec)));
    return {
      allowed: false,
      text: `Hydrophone comms on standby — link opens automatically if stalled (${remaining}s).`,
    };
  }
  const text = getContextualRadioHint(state);
  monitor.activeToastText = text;
  monitor.toastHideAtSec = nowSec + 11;
  state.hintsUsed += 1;
  return { allowed: true, text };
}
