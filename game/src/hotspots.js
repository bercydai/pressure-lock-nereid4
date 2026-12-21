// Single-room hotspot definitions, hit-testing, and item/object interaction routing.

import {
  addItemToInventory,
  hasItem,
  isUvBeamActive,
  triggerPulse,
} from './state.js';
import {
  tryInstallSonarFuse,
  tryUnlockSpecimenLocker,
} from './puzzles.js';

export function getRoomHotspots(state) {
  return [
    {
      id: 'steam_valve',
      label: state.steamVented
        ? 'Steam Relief Valve (Vented)'
        : 'Brass Steam Relief Valve',
      kind: 'circle',
      cx: 41,
      cy: 274,
      r: 26,
      panelSide: 'right',
    },
    {
      id: 'trench_chart',
      label: 'Trench Depth Chart (Clue)',
      kind: 'rect',
      x: 56,
      y: 60,
      w: 244,
      h: 142,
      cx: 178,
      cy: 131,
      panelSide: 'right',
    },
    {
      id: 'gauge_cluster',
      label: state.lock2Open
        ? 'Hull Gauges (Azimuth 3 · Ballast 5 BAR)'
        : 'Hull Gauges (Azimuth 3 · Ballast 11 BAR)',
      kind: 'rect',
      x: 60,
      y: 224,
      w: 240,
      h: 106,
      cx: 180,
      cy: 277,
      panelSide: 'right',
    },
    {
      id: 'specimen_locker',
      label: state.lock1Open
        ? (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken
            ? 'Specimen Locker — Collect Gear'
            : 'Specimen Locker (Unlocked)')
        : 'LOCK I · Brass Specimen Locker',
      kind: 'rect',
      x: 72,
      y: 348,
      w: 226,
      h: 174,
      cx: 185,
      cy: 435,
      panelSide: 'right',
    },
    {
      id: 'deck_grate',
      label: state.keyTaken
        ? 'Deck Steam Grate (Empty)'
        : state.grateOpened
          ? 'Gleaming Brass Key — Pick Up'
          : 'Loose Deck Grate',
      kind: 'rect',
      x: 68,
      y: 534,
      w: 244,
      h: 84,
      cx: 190,
      cy: 576,
      panelSide: 'right',
    },
    {
      id: 'bow_porthole',
      label: isUvBeamActive(state)
        ? 'Bow Porthole — Phosphor Glyphs Lit'
        : 'Bow Porthole (-3,480m Trench)',
      kind: 'circle',
      cx: 640,
      cy: 174,
      r: 132,
      panelSide: 'right',
    },
    {
      id: 'escape_hatch',
      label: state.lock3Open
        ? 'Escape Hatch (Breached)'
        : 'LOCK III · 3-Ring Brass Hatch Dial',
      kind: 'circle',
      cx: 640,
      cy: 468,
      r: 146,
      panelSide: 'left',
    },
    {
      id: 'sonar_console',
      label: state.fuseInstalled
        ? 'Sonar Oscilloscope (Locked Sector 8)'
        : 'Sonar Console (30A Fuse Missing)',
      kind: 'rect',
      x: 944,
      y: 66,
      w: 278,
      h: 158,
      cx: 1083,
      cy: 145,
      panelSide: 'left',
    },
    {
      id: 'ballast_keypad',
      label: state.lock2Open
        ? 'LOCK II · Ballast Keypad (Cleared 4792)'
        : 'LOCK II · Ballast Override Keypad',
      kind: 'rect',
      x: 966,
      y: 250,
      w: 238,
      h: 176,
      cx: 1085,
      cy: 338,
      panelSide: 'left',
    },
    {
      id: 'dive_logbook',
      label: "Chief Engineer's Dive Logbook",
      kind: 'rect',
      x: 944,
      y: 454,
      w: 280,
      h: 156,
      cx: 1084,
      cy: 532,
      panelSide: 'left',
    },
  ];
}

export function hitTestHotspot(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (h.kind === 'circle') {
      const dx = x - h.cx;
      const dy = y - h.cy;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

export function checkUvPortholeSweep(state, hintMonitor, audio) {
  if (!isUvBeamActive(state) || state.uvCodeDiscovered) return false;
  const dx = state.pointer.x - 640;
  const dy = state.pointer.y - 174;
  if (dx * dx + dy * dy <= 156 * 156) {
    state.uvCodeDiscovered = true;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playPickupChime();
    triggerPulse(state, 640, 174, '#9e6bff');
    state.actionText =
      'UV lamp revealed hidden phosphor glyphs on the porthole glass: ◆  ▲  ■  ● ! Match them on the Trench Chart.';
    return true;
  }
  return false;
}

export function interactWithHotspot(state, hotspotId, audio, hintMonitor) {
  if (state.escaped) return { panelChanged: false, inventoryChanged: false };

  let panelChanged = false;
  let inventoryChanged = false;

  switch (hotspotId) {
    case 'steam_valve': {
      state.valveTargetAngle += Math.PI * 1.25;
      state.steamVented = true;
      state.moves += 1;
      for (let i = 0; i < 18; i++) {
        state.steamParticles.push({
          x: 48,
          y: 274 + (Math.random() - 0.5) * 14,
          vx: 45 + Math.random() * 85,
          vy: -25 + (Math.random() - 0.5) * 40,
          r: 6 + Math.random() * 10,
          age: 0,
          maxAge: 0.9 + Math.random() * 0.55,
        });
      }
      audio.playSteamHiss();
      triggerPulse(state, 41, 274, '#f3b24c');
      state.actionText =
        'Cranked the steam relief valve — condensation hissed off the hull pressure gauges.';
      break;
    }

    case 'deck_grate': {
      state.moves += 1;
      if (!state.grateOpened) {
        state.grateOpened = true;
        audio.playGrateSlide();
        triggerPulse(state, 190, 576, '#e3be72');
        state.actionText =
          'Pried back the loose steel deck grate — a tarnished Brass Key glints beneath the pipe!';
      } else if (!state.keyTaken) {
        state.keyTaken = true;
        addItemToInventory(state, 'brass_key', 190, 570);
        state.equippedItem = 'brass_key';
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 190, 570, '#e3be72');
        state.actionText =
          'Recovered Brass Key! Equipped automatically — try it on Lock I (Specimen Locker).';
        inventoryChanged = true;
      } else {
        audio.playPaperRustle();
        state.actionText = 'Only damp bilge iron beneath the grate now.';
      }
      break;
    }

    case 'specimen_locker': {
      if (!state.lock1Open) {
        const res = tryUnlockSpecimenLocker(state, audio, hintMonitor);
        state.actionText = res.message;
        if (res.ok) inventoryChanged = true;
      } else if (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken) {
        state.moves += 1;
        if (!state.uvTorchTaken) {
          state.uvTorchTaken = true;
          addItemToInventory(state, 'uv_torch', 135, 425);
        }
        if (!state.fuseTaken) {
          state.fuseTaken = true;
          addItemToInventory(state, 'copper_fuse', 188, 425);
        }
        if (!state.cardTaken) {
          state.cardTaken = true;
          addItemToInventory(state, 'calib_card', 240, 425);
        }
        state.equippedItem = 'uv_torch';
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 185, 435, '#9e6bff');
        state.actionText =
          'Collected UV Torch, 30A Copper Fuse, and Dial Card! UV Torch equipped — sweep the Bow Porthole.';
        inventoryChanged = true;
      } else {
        state.actionText = 'Specimen Locker shelves are cleared. Check your inventory tools.';
      }
      break;
    }

    case 'trench_chart': {
      state.activePanel = state.activePanel === 'chart' ? null : 'chart';
      state.panelSide = 'right';
      panelChanged = true;
      audio.playPaperRustle();
      state.actionText =
        'Inspecting Hadal Trench Depth Chart — each survey station pairs a symbol with a ballast digit.';
      break;
    }

    case 'gauge_cluster': {
      audio.playDialRatchet(1);
      triggerPulse(state, 180, 277, state.lock2Open ? '#33e3c6' : '#f39a36');
      state.actionText = state.lock2Open
        ? 'Hull Gauges: Azimuth ◎ locked at 3 · Ballast Pressure ● equalized at 5.0 BAR.'
        : 'Hull Gauges: Azimuth ◎ locked at 3 · Ballast Pressure ● critical at 11.0 BAR (clear Lock II to vent).';
      break;
    }

    case 'bow_porthole': {
      if (isUvBeamActive(state)) {
        state.uvCodeDiscovered = true;
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 640, 174, '#9e6bff');
        state.actionText =
          'UV beam illuminates phosphor ink on the glass: ◆  ▲  ■  ● — cross-reference with the Trench Chart for Lock II!';
      } else {
        audio.playPaperRustle();
        state.actionText =
          'Pressure glass creaks at -3,480m. Faint etched scratches circle the bezel — barely unreadable in amber light.';
      }
      break;
    }

    case 'dive_logbook': {
      state.activePanel = state.activePanel === 'logbook' ? null : 'logbook';
      state.panelSide = 'left';
      panelChanged = true;
      audio.playPaperRustle();
      state.actionText =
        "Opened Chief Engineer's Dive Logbook — emergency override procedures recorded inside.";
      break;
    }

    case 'sonar_console': {
      const res = tryInstallSonarFuse(state, audio, hintMonitor);
      if (res.newlyInstalled) {
        inventoryChanged = true;
      }
      if (state.fuseInstalled) {
        state.activePanel = state.activePanel === 'sonar' ? null : 'sonar';
        state.panelSide = 'left';
        panelChanged = true;
        audio.playSonarPing();
      }
      break;
    }

    case 'ballast_keypad': {
      state.activePanel = state.activePanel === 'keypad' ? null : 'keypad';
      state.panelSide = 'right';
      panelChanged = true;
      audio.playKeypadClick(580);
      state.actionText = state.lock2Open
        ? 'Lock II Ballast Keypad cleared with code 4792.'
        : 'Ballast Override Keypad open. Enter the 4-digit code (click keys or type 0–9 + Enter).';
      break;
    }

    case 'escape_hatch': {
      state.activePanel = state.activePanel === 'dial' ? null : 'dial';
      state.panelSide = 'left';
      panelChanged = true;
      audio.playDialRatchet(0);
      state.actionText =
        'Inspecting Lock III — align Outer, Middle, and Inner brass rings using cabin instruments, then engage release.';
      break;
    }

    default:
      break;
  }

  return { panelChanged, inventoryChanged };
}
