// Bootstrap, animation loop, and mouse + keyboard controller for Pressure Lock: Nereid-4.

import { createAudioEngine } from './audio.js';
import { createStallHintMonitor, requestStallHint } from './hints.js';
import { checkUvPortholeSweep, getRoomHotspots, hitTestHotspot, interactWithHotspot } from './hotspots.js';
import { pressKeypadDigit, stepDialRing, tryReleaseEscapeHatch } from './puzzles.js';
import { renderActivePanel, renderDialCanvasWidget } from './render-panels.js';
import { renderCabinRoom } from './render-room.js';
import { createInitialState } from './state.js';
import { createSurfaceTextures } from './textures.js';
import { queryHudElements, renderInventoryTray, selectInventorySlot, syncHudReadouts } from './ui.js';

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
      selectInventorySlot(state, slotIdx, audio, hintMonitor, (changed) => refreshAllUI(changed));
    });
    if (rerenderPanel) renderActivePanel(hud, state, audio, hintMonitor, (dirty) => refreshAllUI(dirty));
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

  function canvasCoords(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * canvas.width, y: ((ev.clientY - r.top) / r.height) * canvas.height };
  }

  function updateHoverLabel(spot) {
    if (!spot || state.escaped || state.activePanel) {
      hud.hoverLabel.classList.add('hidden');
      canvas.style.cursor = spot && !state.escaped ? 'pointer' : 'default';
      return;
    }
    canvas.style.cursor = 'pointer';
    hud.hoverLabel.textContent = spot.label;
    hud.hoverLabel.classList.remove('hidden');
    const cx = Math.max(120, Math.min(1160, spot.cx));
    const cy = Math.max(48, spot.kind === 'circle' ? spot.cy - spot.r + 14 : spot.y);
    hud.hoverLabel.style.left = `${(cx / canvas.width) * 100}%`;
    hud.hoverLabel.style.top = `${(cy / canvas.height) * 100}%`;
  }

  function toggleJournal() {
    state.activePanel = state.activePanel === 'journal' ? null : 'journal';
    state.panelSide = 'right';
    audio.playPaperRustle();
    refreshAllUI(true);
  }

  canvas.addEventListener('mousemove', (ev) => {
    const { x, y } = canvasCoords(ev);
    state.pointer.x = x; state.pointer.y = y; state.pointer.inside = true;
    const hit = hitTestHotspot(getRoomHotspots(state), x, y);
    state.hoveredHotspotId = hit ? hit.id : null;
    updateHoverLabel(hit);
    if (checkUvPortholeSweep(state, hintMonitor, audio)) syncHudReadouts(hud, state, hintMonitor);
  });

  canvas.addEventListener('mouseleave', () => {
    state.pointer.inside = false; state.hoveredHotspotId = null; updateHoverLabel(null);
  });

  canvas.addEventListener('click', (ev) => {
    const { x, y } = canvasCoords(ev);
    state.pointer.x = x; state.pointer.y = y;
    const hit = hitTestHotspot(getRoomHotspots(state), x, y);
    if (!hit) {
      if (state.activePanel) { state.activePanel = null; refreshAllUI(true); }
      return;
    }
    const result = interactWithHotspot(state, hit.id, audio, hintMonitor);
    refreshAllUI(result.panelChanged);
  });

  hud.panelCloseBtn.addEventListener('click', () => { state.activePanel = null; audio.playKeypadClick(340); refreshAllUI(true); });
  hud.journalBtn.addEventListener('click', toggleJournal);
  hud.audioBtn.addEventListener('click', () => { state.audioMuted = !state.audioMuted; audio.setMuted(state.audioMuted); syncHudReadouts(hud, state, hintMonitor); });
  hud.hintBtn.addEventListener('click', () => {
    const res = requestStallHint(hintMonitor, state, state.elapsedSec);
    if (res.allowed) audio.playSonarPing();
    else if (res.text) { state.actionText = res.text; audio.playKeypadClick(320); }
    syncHudReadouts(hud, state, hintMonitor);
  });
  hud.resetBtn.addEventListener('click', resetGame);
  hud.playAgainBtn.addEventListener('click', resetGame);

  window.addEventListener('keydown', (ev) => {
    const low = ev.key.toLowerCase();
    if (ev.key === 'Escape') {
      if (state.activePanel) { state.activePanel = null; audio.playKeypadClick(340); refreshAllUI(true); }
      return;
    }
    if (low === 'j') { toggleJournal(); return; }
    if (low === 'm') { state.audioMuted = !state.audioMuted; audio.setMuted(state.audioMuted); syncHudReadouts(hud, state, hintMonitor); return; }
    if (low === 'h') {
      const res = requestStallHint(hintMonitor, state, state.elapsedSec);
      if (res.allowed) audio.playSonarPing(); else if (res.text) state.actionText = res.text;
      syncHudReadouts(hud, state, hintMonitor);
      return;
    }

    if (state.activePanel === 'keypad' && (/^[0-9]$/.test(ev.key) || ev.key === 'Backspace' || ev.key === 'Enter')) {
      ev.preventDefault(); pressKeypadDigit(state, ev.key, audio, hintMonitor); refreshAllUI(true); return;
    }
    if (state.activePanel === 'dial') {
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        state.selectedDialRing = (state.selectedDialRing + (ev.key === 'ArrowDown' ? 1 : -1) + 3) % 3;
        audio.playKeypadClick(520); refreshAllUI(true); return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepDialRing(state, state.selectedDialRing, ev.key === 'ArrowRight' ? 1 : -1, audio);
        refreshAllUI(true); return;
      }
      if (ev.key === 'Enter') { ev.preventDefault(); tryReleaseEscapeHatch(state, audio, hintMonitor); refreshAllUI(true); return; }
    }

    if (/^[1-6]$/.test(ev.key) && state.activePanel !== 'keypad') {
      selectInventorySlot(state, Number(ev.key) - 1, audio, hintMonitor, (changed) => refreshAllUI(changed));
      return;
    }

    if (ev.key === 'Tab') {
      ev.preventDefault();
      const spots = getRoomHotspots(state);
      state.focusedHotspotIndex = (state.focusedHotspotIndex + (ev.shiftKey ? -1 : 1) + spots.length) % spots.length;
      const focused = spots[state.focusedHotspotIndex];
      state.pointer.x = focused.cx; state.pointer.y = focused.cy;
      updateHoverLabel(focused);
      if (checkUvPortholeSweep(state, hintMonitor, audio)) syncHudReadouts(hud, state, hintMonitor);
      return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && state.focusedHotspotIndex >= 0 && !state.activePanel) {
      ev.preventDefault();
      const focused = getRoomHotspots(state)[state.focusedHotspotIndex];
      if (focused) refreshAllUI(interactWithHotspot(state, focused.id, audio, hintMonitor).panelChanged);
    }
  });

  function stepSimulation(dt) {
    state.ambientTime += dt;
    if (!state.escaped) state.elapsedSec += dt;

    const lerpTo = (cur, target, rate, eps) => (Math.abs(target - cur) > eps ? cur + (target - cur) * Math.min(1, dt * rate) : target);
    state.ballastBar = lerpTo(state.ballastBar, state.ballastTargetBar, 3.2, 0.01);
    state.waterLevel = lerpTo(state.waterLevel, state.waterTargetLevel, 2.1, 0.004);
    state.valveAngle = lerpTo(state.valveAngle, state.valveTargetAngle, 7.5, 0.005);

    if (state.ballastSurgeTimer > 0) state.ballastSurgeTimer = Math.max(0, state.ballastSurgeTimer - dt);
    if (state.lock3Open && state.hatchOpenProgress < 1) state.hatchOpenProgress = Math.min(1, state.hatchOpenProgress + dt * 0.85);
    if (state.drawerOpen && state.drawerSlide < 1) state.drawerSlide = Math.min(1, state.drawerSlide + dt * 3.8);
    if (state.lock1Open && state.lockerDoorAngle < 1) state.lockerDoorAngle = Math.min(1, state.lockerDoorAngle + dt * 2.4);
    if (state.helmetWobble > 0) state.helmetWobble = Math.max(0, state.helmetWobble - dt * 2.2);
    if (state.buoyBob > 0) state.buoyBob = Math.max(0, state.buoyBob - dt * 2.0);
    if (state.specimenPulse > 0) state.specimenPulse = Math.max(0, state.specimenPulse - dt * 1.4);

    for (let i = 0; i < 3; i++) {
      let diff = (state.dialRings[i] / 12) * Math.PI * 2 - state.dialVisualAngles[i];
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.dialVisualAngles[i] += diff * Math.min(1, dt * 11);
    }
    for (let i = state.steamParticles.length - 1; i >= 0; i--) {
      const sp = state.steamParticles[i]; sp.age += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vx *= 0.96;
      if (sp.age >= sp.maxAge) state.steamParticles.splice(i, 1);
    }
    for (let i = state.sparkEffects.length - 1; i >= 0; i--) {
      const sk = state.sparkEffects[i]; sk.age += dt; sk.x += sk.vx * dt; sk.y += sk.vy * dt; sk.vy += 290 * dt;
      if (sk.age >= sk.maxAge) state.sparkEffects.splice(i, 1);
    }
    for (let i = state.flyingPickups.length - 1; i >= 0; i--) {
      state.flyingPickups[i].progress += dt * 2.4;
      if (state.flyingPickups[i].progress >= 1) state.flyingPickups.splice(i, 1);
    }
    for (let i = state.pulseEffects.length - 1; i >= 0; i--) {
      state.pulseEffects[i].age += dt;
      if (state.pulseEffects[i].age >= state.pulseEffects[i].maxAge) state.pulseEffects.splice(i, 1);
    }
    hintMonitor.evaluate(state, state.elapsedSec);
  }

  function frame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    stepSimulation(dt);
    renderCabinRoom(ctx, state, getRoomHotspots(state), textures);
    if (state.activePanel === 'dial') renderDialCanvasWidget(document.getElementById('dial-widget-canvas'), state);
    syncHudReadouts(hud, state, hintMonitor);
    requestAnimationFrame(frame);
  }

  refreshAllUI(false);
  requestAnimationFrame(frame);
}

bootstrapEscapeRoom();
