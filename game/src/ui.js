// Diegetic HUD, custom vector inventory tray, lock telemetry, and stall-hint UI controller.

import { INVENTORY_CAPACITY, ITEM_CATALOG, hasItem } from './state.js';

const ITEM_SVGS = {
  brass_key: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="kG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fbe094"/>
          <stop offset="55%" stop-color="#c9953f"/>
          <stop offset="100%" stop-color="#76521b"/>
        </linearGradient>
      </defs>
      <circle cx="15" cy="24" r="9.5" fill="none" stroke="url(#kG)" stroke-width="4.2"/>
      <circle cx="15" cy="24" r="3.2" fill="#23180a"/>
      <rect x="23" y="21.5" width="21" height="5" rx="2" fill="url(#kG)"/>
      <rect x="33" y="25.5" width="4" height="7.5" rx="1" fill="url(#kG)"/>
      <rect x="39" y="25.5" width="4" height="9.5" rx="1" fill="url(#kG)"/>
    </svg>`,
  uv_torch: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="uvBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#60738a"/>
          <stop offset="100%" stop-color="#222e3c"/>
        </linearGradient>
      </defs>
      <polygon points="34,14 47,7 47,41 34,34" fill="rgba(168,114,255,0.34)"/>
      <rect x="6" y="18" width="21" height="12" rx="3" fill="url(#uvBody)" stroke="#8fa6bc" stroke-width="1.4"/>
      <polygon points="27,16 35,13 35,35 27,32" fill="#4f3b85" stroke="#b993ff" stroke-width="1.5"/>
      <rect x="13" y="21" width="6" height="6" rx="1.5" fill="#b482ff"/>
    </svg>`,
  copper_fuse: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="15" width="10" height="18" rx="2.5" fill="#d98744" stroke="#6f3b15" stroke-width="1.5"/>
      <rect x="32" y="15" width="10" height="18" rx="2.5" fill="#d98744" stroke="#6f3b15" stroke-width="1.5"/>
      <rect x="16" y="17" width="16" height="14" fill="#183f4f" stroke="#53d2e4" stroke-width="1.5"/>
      <path d="M16 24 L21 20 L27 28 L32 24" fill="none" stroke="#ffcf6b" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  calib_card: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="8" y="9" width="32" height="30" rx="3" fill="#103247" stroke="#50d4e8" stroke-width="2"/>
      <circle cx="24" cy="22" r="8" fill="none" stroke="#f0c76f" stroke-width="2"/>
      <circle cx="24" cy="22" r="4" fill="none" stroke="#33e3c6" stroke-width="1.8"/>
      <line x1="13" y1="34" x2="35" y2="34" stroke="#9adcf0" stroke-width="2"/>
    </svg>`,
};

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function queryHudElements() {
  return {
    telemetryReadout: document.getElementById('telemetry-readout'),
    narrativeHeadline: document.getElementById('narrative-headline'),
    narrativeSub: document.getElementById('narrative-sub'),
    lockPill1: document.getElementById('lock-pill-1'),
    lockPill2: document.getElementById('lock-pill-2'),
    lockPill3: document.getElementById('lock-pill-3'),
    hintBtn: document.getElementById('hint-btn'),
    hintBtnLabel: document.getElementById('hint-btn-label'),
    audioBtn: document.getElementById('audio-btn'),
    resetBtn: document.getElementById('reset-btn'),
    hoverLabel: document.getElementById('hover-label'),
    panelDrawer: document.getElementById('panel-drawer'),
    panelKicker: document.getElementById('panel-kicker'),
    panelTitle: document.getElementById('panel-title'),
    panelBody: document.getElementById('panel-body'),
    panelCloseBtn: document.getElementById('panel-close-btn'),
    hintToast: document.getElementById('hint-toast'),
    hintToastText: document.getElementById('hint-toast-text'),
    escapeOverlay: document.getElementById('escape-overlay'),
    escapeStats: document.getElementById('escape-stats'),
    playAgainBtn: document.getElementById('play-again-btn'),
    invCount: document.getElementById('inv-count'),
    inventorySlots: document.getElementById('inventory-slots'),
    captionPill: document.getElementById('caption-pill'),
    actionFeed: document.getElementById('action-feed'),
    timerReadout: document.getElementById('timer-readout'),
  };
}

export function renderInventoryTray(elements, state, onSlotSelect) {
  elements.invCount.textContent = `${state.inventory.length} / ${INVENTORY_CAPACITY}`;
  elements.inventorySlots.innerHTML = '';

  for (let i = 0; i < INVENTORY_CAPACITY; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.setAttribute('role', 'listitem');
    slot.dataset.slot = String(i + 1);

    if (itemId && ITEM_CATALOG[itemId]) {
      const item = ITEM_CATALOG[itemId];
      const isEquipped = state.equippedItem === itemId;
      slot.className =
        'inv-slot filled' +
        (isEquipped ? ' equipped' : '') +
        (isEquipped && itemId === 'uv_torch' ? ' uv-equipped' : '');
      slot.title = item.description;
      slot.innerHTML = `
        <span class="slot-num">${i + 1}</span>
        <span class="slot-tag">${isEquipped ? 'ACTIVE' : item.shortTag}</span>
        <div class="slot-icon">${ITEM_SVGS[itemId]}</div>
        <span class="slot-name">${item.name}</span>
      `;
      slot.addEventListener('click', () => onSlotSelect(i));
    } else {
      slot.className = 'inv-slot empty';
      slot.disabled = true;
      slot.innerHTML = `
        <span class="slot-num">${i + 1}</span>
        <span class="slot-name">EMPTY SLOT</span>
      `;
    }
    elements.inventorySlots.appendChild(slot);
  }
}

function getDynamicNarrative(state) {
  if (state.escaped) {
    return {
      head: 'Surface light.',
      sub: 'All three bolts retracted — ascent ladder cleared at 5.0 BAR.',
    };
  }
  if (state.lock1Open && state.lock2Open) {
    return {
      head: state.fuseInstalled
        ? 'Two bolts clear. Turn the brass wheel.'
        : 'Ballast equalized at 5.0 BAR. Restore the sonar.',
      sub: state.fuseInstalled
        ? 'Azimuth 3, Sonar Sector 8, Ballast 5 — align all three rings on the airlock.'
        : 'Seat the 30A copper fuse into the dark sonar console to lock the middle ring.',
    };
  }
  if (state.lock1Open) {
    return {
      head: state.uvCodeDiscovered
        ? 'The dome glass keeps the code.'
        : 'Ultraviolet reveals what the glass hides.',
      sub: state.uvCodeDiscovered
        ? 'Translate ◆ ▲ ■ ● from the Trench Chart and enter it on the Ballast Keypad.'
        : 'Sweep the 365nm UV torch across the observation dome to read the phosphor glyphs.',
    };
  }
  return {
    head: 'Three brass locks hold the airlock.',
    sub: state.keyTaken
      ? 'Brass key in hand — unlatch the padlocked gear locker on the left bulkhead.'
      : 'Search beneath the loose bilge grate, read the logbook, and balance the hull.',
  };
}

export function syncHudReadouts(elements, state, hintMonitor) {
  const bar = state.ballastBar.toFixed(1);
  elements.telemetryReadout.textContent = state.escaped
    ? 'NEREID-4 · AIRLOCK BREACHED · 5.0 BAR'
    : `NEREID-4 · -3,480m · ${bar} BAR`;

  const narr = getDynamicNarrative(state);
  if (elements.narrativeHeadline) elements.narrativeHeadline.textContent = narr.head;
  if (elements.narrativeSub) elements.narrativeSub.textContent = narr.sub;

  elements.lockPill1.className = 'lock-pill ' + (state.lock1Open ? 'unlocked' : 'locked');
  elements.lockPill2.className = 'lock-pill ' + (state.lock2Open ? 'unlocked' : 'locked');
  elements.lockPill3.className = 'lock-pill ' + (state.lock3Open ? 'unlocked' : 'locked');

  elements.actionFeed.textContent = state.actionText;
  elements.timerReadout.textContent = formatClock(state.elapsedSec);

  // Stall-gated radio hint button
  if (hintMonitor.isStalled && !state.escaped) {
    elements.hintBtn.className = 'ctrl-btn hint-ready';
    elements.hintBtnLabel.textContent = 'HINT [H]';
  } else {
    elements.hintBtn.className = 'ctrl-btn hint-dormant';
    elements.hintBtnLabel.textContent = 'RADIO';
  }

  if (hintMonitor.activeToastText) {
    elements.hintToast.classList.remove('hidden');
    elements.hintToastText.textContent = hintMonitor.activeToastText;
  } else {
    elements.hintToast.classList.add('hidden');
  }

  elements.audioBtn.textContent = state.audioMuted ? 'MUTE' : 'SFX';
  elements.audioBtn.setAttribute('aria-pressed', String(!state.audioMuted));

  // Escape completion overlay (hide caption pill so victory screen is ultra-clean)
  if (state.escaped && state.hatchOpenProgress > 0.72) {
    elements.escapeOverlay.classList.remove('hidden');
    if (elements.captionPill) elements.captionPill.classList.add('hidden');
    elements.escapeStats.innerHTML = `
      <div class="escape-stat-box"><span class="escape-stat-val">${formatClock(state.elapsedSec)}</span><span class="escape-stat-lbl">TIME</span></div>
      <div class="escape-stat-box"><span class="escape-stat-val">${state.moves}</span><span class="escape-stat-lbl">ACTIONS</span></div>
      <div class="escape-stat-box"><span class="escape-stat-val">${state.hintsUsed}</span><span class="escape-stat-lbl">HINTS</span></div>
    `;
  } else {
    elements.escapeOverlay.classList.add('hidden');
    if (elements.captionPill) elements.captionPill.classList.remove('hidden');
  }
}

export function selectInventorySlot(state, slotIdx, audio, onPanelRefresh) {
  const itemId = state.inventory[slotIdx];
  if (!itemId || !hasItem(state, itemId)) return false;

  const item = ITEM_CATALOG[itemId];
  if (item.inspectable) {
    state.activePanel = state.activePanel === 'card' ? null : 'card';
    state.panelSide = 'right';
    audio.playPaperRustle();
    state.actionText = 'Inspecting Dial Calibration Card — maps all 3 rings to cabin instruments.';
    onPanelRefresh(true);
    return true;
  }

  if (state.equippedItem === itemId) {
    state.equippedItem = null;
    audio.playKeypadClick(360);
    state.actionText = `Stowed ${item.name}.`;
  } else {
    state.equippedItem = itemId;
    audio.playKeypadClick(680);
    state.actionText = `Equipped ${item.name}: ${item.description}`;
  }
  onPanelRefresh(false);
  return true;
}
