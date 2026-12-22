// Diegetic HUD, 6-slot vector satchel with item combination, live 5-stage puzzle chain strip,
// 2 ending readouts, and stall-only hint lamp for Pressure Lock: Nereid-4 (V5).

import { tryCombineInventoryItems } from './puzzles.js';
import { INVENTORY_CAPACITY, ITEM_CATALOG, hasItem } from './state.js';

const ITEM_SVGS = {
  pry_wrench: `<svg viewBox="0 0 48 48"><defs><linearGradient id="wG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9d7e2"/><stop offset="55%" stop-color="#6e8599"/><stop offset="100%" stop-color="#354656"/></linearGradient></defs><path d="M12 36 L29 19" stroke="url(#wG)" stroke-width="6.5" stroke-linecap="round"/><path d="M27 11 A9 9 0 1 0 37 21 L32 19 L31 15 L34 12 Z" fill="url(#wG)" stroke="#1e2a35" stroke-width="1.4"/><circle cx="12" cy="36" r="4.8" fill="none" stroke="url(#wG)" stroke-width="3.2"/></svg>`,
  dive_note: `<svg viewBox="0 0 48 48"><path d="M11 8 H33 L38 14 V40 H11 Z" fill="#e9dec0" stroke="#7d6237" stroke-width="1.8"/><line x1="16" y1="17" x2="32" y2="17" stroke="#36424d" stroke-width="2"/><line x1="16" y1="23" x2="33" y2="23" stroke="#9e3625" stroke-width="2.2"/><line x1="16" y1="29" x2="29" y2="29" stroke="#36424d" stroke-width="2"/><circle cx="31" cy="34" r="3" fill="#a83226"/></svg>`,
  battery_cell: `<svg viewBox="0 0 48 48"><rect x="14" y="13" width="20" height="28" rx="3" fill="#2a3c4a" stroke="#e4be70" stroke-width="1.8"/><rect x="17" y="8" width="5" height="5" rx="1" fill="#e4be70"/><rect x="26" y="8" width="5" height="5" rx="1" fill="#c8d8e4"/><rect x="16" y="21" width="16" height="12" rx="1.5" fill="#d98738"/><path d="M25 22 L21 27 H25 L23 32 L28 26 H24 Z" fill="#fff4cf"/></svg>`,
  brass_key: `<svg viewBox="0 0 48 48"><defs><linearGradient id="kG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbe094"/><stop offset="55%" stop-color="#c9953f"/><stop offset="100%" stop-color="#76521b"/></linearGradient></defs><circle cx="15" cy="24" r="9.5" fill="none" stroke="url(#kG)" stroke-width="4.2"/><circle cx="15" cy="24" r="3.2" fill="#23180a"/><rect x="23" y="21.5" width="21" height="5" rx="2" fill="url(#kG)"/><rect x="33" y="25.5" width="4" height="7.5" rx="1" fill="url(#kG)"/><rect x="39" y="25.5" width="4" height="9.5" rx="1" fill="url(#kG)"/></svg>`,
  uv_torch_dead: `<svg viewBox="0 0 48 48"><rect x="8" y="18" width="21" height="12" rx="3" fill="#3a4a59" stroke="#7c91a6" stroke-width="1.4"/><polygon points="29,16 37,13 37,35 29,32" fill="#333c4d" stroke="#7c91a6" stroke-width="1.5"/><path d="M16 21 L22 27 M22 21 L16 27" stroke="#e8523f" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  uv_torch: `<svg viewBox="0 0 48 48"><polygon points="34,14 47,7 47,41 34,34" fill="rgba(168,114,255,0.42)"/><rect x="6" y="18" width="21" height="12" rx="3" fill="#46586b" stroke="#8fa6bc" stroke-width="1.4"/><polygon points="27,16 35,13 35,35 27,32" fill="#4f3b85" stroke="#b993ff" stroke-width="1.5"/><rect x="13" y="21" width="6" height="6" rx="1.5" fill="#b482ff"/></svg>`,
  copper_fuse: `<svg viewBox="0 0 48 48"><rect x="6" y="15" width="10" height="18" rx="2.5" fill="#d98744" stroke="#6f3b15" stroke-width="1.5"/><rect x="32" y="15" width="10" height="18" rx="2.5" fill="#d98744" stroke="#6f3b15" stroke-width="1.5"/><rect x="16" y="17" width="16" height="14" fill="#183f4f" stroke="#53d2e4" stroke-width="1.5"/><path d="M16 24 L21 20 L27 28 L32 24" fill="none" stroke="#ffcf6b" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  calib_card: `<svg viewBox="0 0 48 48"><rect x="8" y="9" width="32" height="30" rx="3" fill="#103247" stroke="#50d4e8" stroke-width="2"/><circle cx="24" cy="22" r="8" fill="none" stroke="#f0c76f" stroke-width="2"/><circle cx="24" cy="22" r="4" fill="none" stroke="#3de8cb" stroke-width="1.8"/><line x1="13" y1="34" x2="35" y2="34" stroke="#9adcf0" stroke-width="2"/></svg>`,
  specimen_jar: `<svg viewBox="0 0 48 48"><rect x="16" y="7" width="16" height="6" rx="1.5" fill="#c49648"/><rect x="13" y="13" width="22" height="27" rx="5" fill="rgba(46,210,196,0.34)" stroke="#8ef7ec" stroke-width="1.8"/><path d="M18 25 A6 6 0 0 1 30 25 Z" fill="#c8fff8"/><line x1="21" y1="25" x2="20" y2="34" stroke="#7ef6ea" stroke-width="1.4"/><line x1="27" y1="25" x2="28" y2="34" stroke="#7ef6ea" stroke-width="1.4"/></svg>`,
};

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function queryHudElements() {
  const ids = [
    ['telemetryReadout', 'telemetry-readout'], ['narrativeHeadline', 'narrative-headline'], ['chainStrip', 'chain-strip'],
    ['lockPill1', 'lock-pill-1'], ['lockPill2', 'lock-pill-2'], ['lockPill3', 'lock-pill-3'],
    ['hintBtn', 'hint-btn'], ['hintBtnLabel', 'hint-btn-label'], ['hintBtnSub', 'hint-btn-sub'],
    ['journalBtn', 'journal-btn'], ['audioBtn', 'audio-btn'], ['resetBtn', 'reset-btn'], ['hoverLabel', 'hover-label'],
    ['panelDrawer', 'panel-drawer'], ['panelKicker', 'panel-kicker'], ['panelTitle', 'panel-title'],
    ['panelBody', 'panel-body'], ['panelCloseBtn', 'panel-close-btn'], ['hintToast', 'hint-toast'],
    ['hintToastText', 'hint-toast-text'], ['escapeOverlay', 'escape-overlay'], ['escapeKicker', 'escape-kicker'],
    ['escapeHeading', 'escape-heading'], ['escapeCopy', 'escape-copy'], ['escapeStats', 'escape-stats'],
    ['playAgainBtn', 'play-again-btn'], ['invCount', 'inv-count'], ['inventorySlots', 'inventory-slots'],
    ['captionPill', 'caption-pill'], ['actionFeed', 'action-feed'], ['timerReadout', 'timer-readout'],
  ];
  return Object.fromEntries(ids.map(([k, id]) => [k, document.getElementById(id)]));
}

export function renderInventoryTray(elements, state, onSlotSelect) {
  elements.invCount.textContent = `${state.inventory.length} / ${INVENTORY_CAPACITY}`;
  elements.inventorySlots.innerHTML = '';

  for (let i = 0; i < INVENTORY_CAPACITY; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button'; slot.setAttribute('role', 'listitem'); slot.dataset.slot = String(i + 1);

    if (itemId && ITEM_CATALOG[itemId]) {
      const item = ITEM_CATALOG[itemId], eq = state.equippedItem === itemId;
      slot.className = 'inv-slot filled' + (eq ? ' equipped' : '') + (eq && itemId === 'uv_torch' ? ' uv-equipped' : '');
      slot.title = item.description;
      slot.innerHTML = `<span class="slot-num">${i + 1}</span><span class="slot-tag">${eq ? 'ACTIVE' : item.shortTag}</span><div class="slot-icon">${ITEM_SVGS[itemId]}</div><span class="slot-name">${item.name}</span>`;
      slot.addEventListener('click', () => onSlotSelect(i));
    } else {
      slot.className = 'inv-slot empty'; slot.disabled = true;
      slot.innerHTML = `<span class="slot-num">${i + 1}</span><span class="slot-pocket" aria-hidden="true"></span>`;
    }
    elements.inventorySlots.appendChild(slot);
  }
}

function getHeadline(state) {
  if (state.escaped) return state.specimenTaken ? 'Surface light — benthic specimen saved.' : 'Surface light.';
  if (state.lock1Open && state.lock2Open) return state.fuseInstalled ? 'Two bolts clear. Turn the brass wheel.' : 'Ballast steady at 5.0 BAR. Power the sonar.';
  if (state.lock1Open) return state.uvCodeDiscovered ? 'The dome glass keeps the code.' : state.uvPowered ? 'Sweep ultraviolet across the dome.' : 'Combine 9V Cell with the dead UV torch.';
  if (state.bilgeDrained) return 'The bilge is dry. Claim the brass key.';
  return 'Drain the bilge. Three brass locks hold the airlock.';
}

function renderChainStrip(container, state) {
  const steps = [
    { lbl: '1 VALVE', done: state.bilgeDrained },
    { lbl: '2 KEY→LOCK I', done: state.lock1Open },
    { lbl: '3 9V+UV', done: state.uvCodeDiscovered || state.lock2Open },
    { lbl: '4 4792→5 BAR', done: state.lock2Open },
    { lbl: '5 SONAR·3-8-5', done: state.lock3Open },
  ];
  const firstOpen = steps.findIndex((s) => !s.done);
  const key = steps.map((s) => (s.done ? '1' : '0')).join('');
  if (container.dataset.key === key) return;
  container.dataset.key = key;
  container.innerHTML = steps
    .map((s, idx) => `<span class="chain-step ${s.done ? 'done' : idx === firstOpen ? 'active' : ''}">${s.done ? '✓ ' : ''}${s.lbl}</span>`)
    .join('<span class="chain-arrow">→</span>');
}

export function syncHudReadouts(elements, state, hintMonitor) {
  elements.telemetryReadout.textContent = state.escaped
    ? 'NEREID-4 · AIRLOCK BREACHED · 5.0 BAR'
    : `NEREID-4 · -3,480m · ${state.ballastBar.toFixed(1)} BAR`;
  elements.narrativeHeadline.textContent = getHeadline(state);
  renderChainStrip(elements.chainStrip, state);

  elements.lockPill1.className = 'lock-pill ' + (state.lock1Open ? 'unlocked' : 'locked');
  elements.lockPill2.className = 'lock-pill ' + (state.lock2Open ? 'unlocked' : 'locked');
  elements.lockPill3.className = 'lock-pill ' + (state.lock3Open ? 'unlocked' : 'locked');

  elements.actionFeed.textContent = state.actionText;
  elements.timerReadout.textContent = formatClock(state.elapsedSec);

  if (hintMonitor.isStalled && !state.escaped) {
    elements.hintBtn.className = 'hint-lantern hint-ready';
    elements.hintBtnLabel.textContent = 'HINT READY [H]';
    elements.hintBtnSub.textContent = 'room stalled · click';
  } else {
    elements.hintBtn.className = 'hint-lantern hint-dormant';
    elements.hintBtnLabel.textContent = 'HINT LAMP';
    elements.hintBtnSub.textContent = state.escaped ? 'standby' : `asleep · wakes in ${hintMonitor.secondsRemaining(state.elapsedSec)}s`;
  }

  elements.hintToast.classList.toggle('hidden', !hintMonitor.activeToastText);
  if (hintMonitor.activeToastText) elements.hintToastText.textContent = hintMonitor.activeToastText;
  elements.audioBtn.textContent = state.audioMuted ? 'MUTE' : 'SFX';
  elements.audioBtn.setAttribute('aria-pressed', String(!state.audioMuted));

  if (state.escaped && state.hatchOpenProgress > 0.72) {
    elements.escapeOverlay.classList.remove('hidden');
    elements.captionPill.classList.add('hidden');
    const trueEnd = state.specimenTaken;
    elements.escapeKicker.textContent = trueEnd ? '◆ ENDING II OF II · TRUE SALVAGE' : '◆ ENDING I OF II · EMERGENCY ASCENT';
    elements.escapeHeading.textContent = trueEnd ? 'Surface Light' : 'Emergency Ascent';
    elements.escapeCopy.textContent = trueEnd
      ? 'Bilge pumped dry, ballast balanced at 5.0 BAR, all three bolts retracted — and the glowing benthic specimen secured for R/V Pelagic.'
      : 'Bilge pumped dry, ballast steady at 5.0 BAR, and all three airlock bolts retracted. The ascent ladder rises into sunlit turquoise water.';
    elements.escapeStats.innerHTML = `<div class="escape-stat-box"><span class="escape-stat-val">3 / 3</span><span class="escape-stat-lbl">LOCKS</span></div><div class="escape-stat-box"><span class="escape-stat-val">${trueEnd ? 'II / II' : 'I / II'}</span><span class="escape-stat-lbl">ENDING</span></div><div class="escape-stat-box"><span class="escape-stat-val">${state.hintsUsed}</span><span class="escape-stat-lbl">HINTS</span></div>`;
  } else {
    elements.escapeOverlay.classList.add('hidden');
    elements.captionPill.classList.remove('hidden');
  }
}

export function selectInventorySlot(state, slotIdx, audio, hintMonitor, onPanelRefresh) {
  const itemId = state.inventory[slotIdx];
  if (!itemId || !hasItem(state, itemId)) return false;

  // True inventory combination: clicking 9V Cell & Dead UV Torch together powers up 365nm UV Torch!
  if (state.equippedItem && state.equippedItem !== itemId) {
    if (tryCombineInventoryItems(state, state.equippedItem, itemId, audio, hintMonitor)) {
      onPanelRefresh(false);
      return true;
    }
  }

  const item = ITEM_CATALOG[itemId];
  if (item.inspectable) {
    const target = item.panelKey || 'card';
    state.activePanel = state.activePanel === target ? null : target;
    state.panelSide = 'right';
    audio.playPaperRustle();
    state.actionText = `Inspecting ${item.name}.`;
    onPanelRefresh(true);
    return true;
  }
  if (state.equippedItem === itemId) {
    state.equippedItem = null; audio.playKeypadClick(360);
    state.actionText = `Stowed ${item.name}.`;
  } else {
    state.equippedItem = itemId; audio.playKeypadClick(680);
    state.actionText = `Equipped ${item.name}: ${item.description}`;
  }
  onPanelRefresh(false);
  return true;
}
