// Bootstrap, animation loop, mouse + keyboard input controller for Pressure Lock: Nereid-4.

import { createAudioEngine } from './audio.js';
import { createStallHintMonitor, requestStallHint } from './hints.js';
import {
  checkUvPortholeSweep,
  getRoomHotspots,
  hitTestHotspot,
  interactWithHotspot,
} from './hotspots.js';
import { pressKeypadDigit, stepDialRing, tryReleaseEscapeHatch } from './puzzles.js';
import { renderActivePanel, renderDialCanvasWidget } from './render-panels.js';
import { renderCabinRoom } from './render-room.js';
import { createInitialState } from './state.js';
import { createSurfaceTextures } from './textures.js';
import {
  queryHudElements,
  renderInventoryTray,
  selectInventorySlot,
  syncHudReadouts,
} from './ui.js';

function bootstrapEscapeRoom() {
  const canvas = document.getElementById('room-canvas');
  const ctx = canvas.getContext('2d');
  const textures = createSurfaceTextures(ctx);
  const hud = queryHudElements();
  const audio = createAudioEngine();

  let state = createInitialState();
  let hintMonitor = createStallHintMonitor();
  let lastFrameMs = performance.now();

  function refreshAllUI(rerenderPanel = false) {
    renderInventoryTray(hud, state, (slotIdx) => {
      selectInventorySlot(state, slotIdx, audio, (panelChanged) => {
        refreshAllUI(panelChanged);
      });
    });
    if (rerenderPanel) {
      renderActivePanel(hud, state, audio, hintMonitor, (panelDirty) => {
        refreshAllUI(panelDirty);
      });
    }
    syncHudReadouts(hud, state, hintMonitor);
  }

  function resetGame() {
    const muted = state.audioMuted;
    state = createInitialState();
    state.audioMuted = muted;
    hintMonitor = createStallHintMonitor();
    audio.playPaperRustle();
    refreshAllUI(true);
  }

  function canvasCoordsFromEvent(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function updateHoverLabel(hotspot) {
    if (!hotspot || state.escaped || state.activePanel) {
      hud.hoverLabel.classList.add('hidden');
      canvas.style.cursor = hotspot && !state.escaped ? 'pointer' : 'default';
      return;
    }
    canvas.style.cursor = 'pointer';
    hud.hoverLabel.textContent = hotspot.label;
    hud.hoverLabel.classList.remove('hidden');
    const clampedX = Math.max(120, Math.min(1160, hotspot.cx));
    const clampedY = Math.max(48, hotspot.kind === 'circle' ? hotspot.cy - hotspot.r + 14 : hotspot.y);
    hud.hoverLabel.style.left = `${(clampedX / canvas.width) * 100}%`;
    hud.hoverLabel.style.top = `${(clampedY / canvas.height) * 100}%`;
  }

  canvas.addEventListener('mousemove', (ev) => {
    const { x, y } = canvasCoordsFromEvent(ev);
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.inside = true;
    const hotspots = getRoomHotspots(state);
    const hit = hitTestHotspot(hotspots, x, y);
    state.hoveredHotspotId = hit ? hit.id : null;
    updateHoverLabel(hit);

    if (checkUvPortholeSweep(state, hintMonitor, audio)) {
      syncHudReadouts(hud, state, hintMonitor);
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.pointer.inside = false;
    state.hoveredHotspotId = null;
    updateHoverLabel(null);
  });

  canvas.addEventListener('click', (ev) => {
    const { x, y } = canvasCoordsFromEvent(ev);
    state.pointer.x = x;
    state.pointer.y = y;
    const hotspots = getRoomHotspots(state);
    const hit = hitTestHotspot(hotspots, x, y);
    if (!hit) {
      if (state.activePanel) {
        state.activePanel = null;
        refreshAllUI(true);
      }
      return;
    }
    const result = interactWithHotspot(state, hit.id, audio, hintMonitor);
    refreshAllUI(result.panelChanged);
  });

  hud.panelCloseBtn.addEventListener('click', () => {
    state.activePanel = null;
    audio.playKeypadClick(340);
    refreshAllUI(true);
  });

  hud.hintBtn.addEventListener('click', () => {
    const res = requestStallHint(hintMonitor, state, state.elapsedSec);
    if (res.allowed) {
      audio.playSonarPing();
    } else if (res.text) {
      state.actionText = res.text;
      audio.playKeypadClick(320);
    }
    syncHudReadouts(hud, state, hintMonitor);
  });

  hud.audioBtn.addEventListener('click', () => {
    state.audioMuted = !state.audioMuted;
    audio.setMuted(state.audioMuted);
    syncHudReadouts(hud, state, hintMonitor);
  });

  hud.resetBtn.addEventListener('click', resetGame);
  hud.playAgainBtn.addEventListener('click', resetGame);

  // Full keyboard navigation & tactile puzzle controls
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (state.activePanel) {
        state.activePanel = null;
        audio.playKeypadClick(340);
        refreshAllUI(true);
      }
      return;
    }

    if (ev.key.toLowerCase() === 'm') {
      state.audioMuted = !state.audioMuted;
      audio.setMuted(state.audioMuted);
      syncHudReadouts(hud, state, hintMonitor);
      return;
    }

    if (ev.key.toLowerCase() === 'h') {
      const res = requestStallHint(hintMonitor, state, state.elapsedSec);
      if (res.allowed) audio.playSonarPing();
      else if (res.text) state.actionText = res.text;
      syncHudReadouts(hud, state, hintMonitor);
      return;
    }

    // Active Keypad accepts direct typing 0-9, Backspace, Enter
    if (state.activePanel === 'keypad') {
      if (/^[0-9]$/.test(ev.key) || ev.key === 'Backspace' || ev.key === 'Enter') {
        ev.preventDefault();
        pressKeypadDigit(state, ev.key, audio, hintMonitor);
        refreshAllUI(true);
        return;
      }
    }

    // Active 3-Ring Hatch Dial accepts Arrow keys & Enter
    if (state.activePanel === 'dial') {
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        const dir = ev.key === 'ArrowDown' ? 1 : -1;
        state.selectedDialRing = (state.selectedDialRing + dir + 3) % 3;
        audio.playKeypadClick(520);
        refreshAllUI(true);
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepDialRing(state, state.selectedDialRing, ev.key === 'ArrowRight' ? 1 : -1, audio);
        refreshAllUI(true);
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        tryReleaseEscapeHatch(state, audio, hintMonitor);
        refreshAllUI(true);
        return;
      }
    }

    // Inventory quick-select keys 1-4 (when not typing into keypad)
    if (/^[1-4]$/.test(ev.key) && state.activePanel !== 'keypad') {
      selectInventorySlot(state, Number(ev.key) - 1, audio, (panelChanged) => {
        refreshAllUI(panelChanged);
      });
      return;
    }

    // Tab cycles cabin hotspots; Enter/Space interacts with focused hotspot
    if (ev.key === 'Tab') {
      ev.preventDefault();
      const hotspots = getRoomHotspots(state);
      const step = ev.shiftKey ? -1 : 1;
      state.focusedHotspotIndex =
        (state.focusedHotspotIndex + step + hotspots.length) % hotspots.length;
      const focused = hotspots[state.focusedHotspotIndex];
      state.pointer.x = focused.cx;
      state.pointer.y = focused.cy;
      updateHoverLabel(focused);
      if (checkUvPortholeSweep(state, hintMonitor, audio)) {
        syncHudReadouts(hud, state, hintMonitor);
      }
      return;
    }

    if ((ev.key === 'Enter' || ev.key === ' ') && state.focusedHotspotIndex >= 0 && !state.activePanel) {
      ev.preventDefault();
      const hotspots = getRoomHotspots(state);
      const focused = hotspots[state.focusedHotspotIndex];
      if (focused) {
        const res = interactWithHotspot(state, focused.id, audio, hintMonitor);
        refreshAllUI(res.panelChanged);
      }
    }
  });

  function stepSimulation(dt) {
    state.ambientTime += dt;
    if (!state.escaped) {
      state.elapsedSec += dt;
    }

    // Smooth hydraulic Ballast BAR sweep (11.0 -> 5.0 after Lock II)
    const barDiff = state.ballastTargetBar - state.ballastBar;
    if (Math.abs(barDiff) > 0.01) {
      state.ballastBar += barDiff * Math.min(1, dt * 3.2);
    } else {
      state.ballastBar = state.ballastTargetBar;
    }

    if (state.ballastSurgeTimer > 0) {
      state.ballastSurgeTimer = Math.max(0, state.ballastSurgeTimer - dt);
    }

    // Weighted spring-damped angular rotation for the 3 concentric brass dial rings
    for (let i = 0; i < 3; i++) {
      const targetAngle = (state.dialRings[i] / 12) * Math.PI * 2;
      let diff = targetAngle - state.dialVisualAngles[i];
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.dialVisualAngles[i] += diff * Math.min(1, dt * 11);
    }

    // Heavy Escape Hatch hydraulic swing on Lock III breach
    if (state.lock3Open && state.hatchOpenProgress < 1) {
      state.hatchOpenProgress = Math.min(1, state.hatchOpenProgress + dt * 0.85);
    }

    // 3D Specimen Locker hinged door swing
    if (state.lock1Open && state.lockerDoorAngle < 1) {
      state.lockerDoorAngle = Math.min(1, state.lockerDoorAngle + dt * 2.4);
    }

    // Steam relief valve wheel inertia, helmet wobble, specimen pulse & steam particles
    const vDiff = state.valveTargetAngle - state.valveAngle;
    if (Math.abs(vDiff) > 0.005) {
      state.valveAngle += vDiff * Math.min(1, dt * 7.5);
    }
    if (state.helmetWobble > 0) {
      state.helmetWobble = Math.max(0, state.helmetWobble - dt * 2.2);
    }
    if (state.specimenPulse > 0) {
      state.specimenPulse = Math.max(0, state.specimenPulse - dt * 1.4);
    }
    for (let i = state.steamParticles.length - 1; i >= 0; i--) {
      const sp = state.steamParticles[i];
      sp.age += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      if (sp.age >= sp.maxAge) state.steamParticles.splice(i, 1);
    }

    // Update flying pickups & click pulses
    for (let i = state.flyingPickups.length - 1; i >= 0; i--) {
      state.flyingPickups[i].progress += dt * 2.4;
      if (state.flyingPickups[i].progress >= 1) {
        state.flyingPickups.splice(i, 1);
      }
    }
    for (let i = state.pulseEffects.length - 1; i >= 0; i--) {
      state.pulseEffects[i].age += dt;
      if (state.pulseEffects[i].age >= state.pulseEffects[i].maxAge) {
        state.pulseEffects.splice(i, 1);
      }
    }

    hintMonitor.evaluate(state, state.elapsedSec);
  }

  function frame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    stepSimulation(dt);
    const hotspots = getRoomHotspots(state);
    renderCabinRoom(ctx, state, hotspots, textures);

    if (state.activePanel === 'dial') {
      const dialCanvas = document.getElementById('dial-widget-canvas');
      renderDialCanvasWidget(dialCanvas, state);
    }

    syncHudReadouts(hud, state, hintMonitor);
    requestAnimationFrame(frame);
  }

  refreshAllUI(false);
  requestAnimationFrame(frame);
}

bootstrapEscapeRoom();
