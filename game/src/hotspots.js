// Single-room interactive hotspot geometry and dispatch for Pressure Lock: Nereid-4 (V3, 1280x800).

import {
  addItemToInventory,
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
        : 'Red Cast-Iron Steam Valve',
      kind: 'circle',
      cx: 65,
      cy: 340,
      r: 28,
      panelSide: 'right',
    },
    {
      id: 'diving_helmet',
      label: 'Mark-V Brass Diving Helmet',
      kind: 'circle',
      cx: 66,
      cy: 534,
      r: 44,
      panelSide: 'right',
    },
    {
      id: 'trench_chart',
      label: 'Hadal Trench Depth Chart (Clue)',
      kind: 'rect',
      x: 142,
      y: 102,
      w: 218,
      h: 144,
      cx: 251,
      cy: 174,
      panelSide: 'right',
    },
    {
      id: 'gauge_cluster',
      label: state.lock2Open
        ? 'Hull Brass Gauges (Azimuth 3 · Ballast 5 BAR)'
        : 'Hull Brass Gauges (Azimuth 3 · Ballast 11 BAR)',
      kind: 'rect',
      x: 146,
      y: 266,
      w: 208,
      h: 108,
      cx: 250,
      cy: 320,
      panelSide: 'right',
    },
    {
      id: 'specimen_locker',
      label: state.lock1Open
        ? (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken
            ? 'Gear Locker — Collect Emergency Tools'
            : 'Gear Locker (Unlocked)')
        : 'LOCK I · Brass-Padlocked Gear Locker',
      kind: 'rect',
      x: 148,
      y: 388,
      w: 192,
      h: 210,
      cx: 244,
      cy: 493,
      panelSide: 'right',
    },
    {
      id: 'deck_grate',
      label: state.keyTaken
        ? 'Bilge Floor Grate (Empty)'
        : state.grateOpened
          ? 'Gleaming Brass Key — Pick Up'
          : 'Loose Bilge Grate',
      kind: 'rect',
      x: 132,
      y: 616,
      w: 156,
      h: 68,
      cx: 210,
      cy: 650,
      panelSide: 'right',
    },
    {
      id: 'bow_porthole',
      label: isUvBeamActive(state)
        ? 'Observation Dome — Phosphor Glyphs Lit'
        : 'Abyssal Observation Dome (-3,480m)',
      kind: 'circle',
      cx: 578,
      cy: 242,
      r: 134,
      panelSide: 'right',
    },
    {
      id: 'specimen_jar',
      label: 'Bioluminescent Benthic Specimen Jar',
      kind: 'rect',
      x: 412,
      y: 392,
      w: 50,
      h: 64,
      cx: 437,
      cy: 424,
      panelSide: 'right',
    },
    {
      id: 'dive_logbook',
      label: "Chief Engineer's Dive Logbook",
      kind: 'rect',
      x: 476,
      y: 414,
      w: 168,
      h: 64,
      cx: 560,
      cy: 446,
      panelSide: 'right',
    },
    {
      id: 'desk_lamp',
      label: state.deskLampLit ? 'Brass Banker Lamp (On)' : 'Brass Banker Lamp (Off)',
      kind: 'rect',
      x: 658,
      y: 374,
      w: 84,
      h: 88,
      cx: 700,
      cy: 418,
      panelSide: 'left',
    },
    {
      id: 'sonar_console',
      label: state.fuseInstalled
        ? 'Hydrophone Sonar CRT (Sector 8)'
        : 'Hydrophone Sonar CRT (30A Fuse Missing)',
      kind: 'rect',
      x: 786,
      y: 112,
      w: 158,
      h: 152,
      cx: 865,
      cy: 188,
      panelSide: 'left',
    },
    {
      id: 'ballast_keypad',
      label: state.lock2Open
        ? 'LOCK II · Ballast Keypad (Cleared 4792)'
        : 'LOCK II · Armored Ballast Keypad',
      kind: 'rect',
      x: 792,
      y: 288,
      w: 146,
      h: 172,
      cx: 865,
      cy: 374,
      panelSide: 'right',
    },
    {
      id: 'escape_hatch',
      label: state.lock3Open
        ? 'Airlock Escape Door (Breached)'
        : 'LOCK III · Armored Airlock & 3-Ring Brass Wheel',
      kind: 'rect',
      x: 952,
      y: 146,
      w: 202,
      h: 464,
      cx: 1053,
      cy: 378,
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
  const dx = state.pointer.x - 578;
  const dy = state.pointer.y - 242;
  if (dx * dx + dy * dy <= 160 * 160) {
    state.uvCodeDiscovered = true;
    hintMonitor.recordProgress(state.elapsedSec);
    audio.playPickupChime();
    triggerPulse(state, 578, 242, '#a978ff');
    state.actionText =
      'Ultraviolet beam lights up phosphor glyphs on the dome glass: ◆ ▲ ■ ● — decode them on the Trench Chart!';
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
      for (let i = 0; i < 20; i++) {
        state.steamParticles.push({
          x: 74,
          y: 340 + (Math.random() - 0.5) * 16,
          vx: 50 + Math.random() * 90,
          vy: -30 + (Math.random() - 0.5) * 44,
          r: 7 + Math.random() * 11,
          age: 0,
          maxAge: 0.95 + Math.random() * 0.55,
        });
      }
      audio.playSteamHiss();
      triggerPulse(state, 65, 340, '#f3b24c');
      state.actionText =
        'Cranked the red steam relief valve — hot vapor hissed off the brass hull gauges.';
      break;
    }

    case 'diving_helmet': {
      state.helmetWobble = 1.0;
      audio.playHelmetClang();
      triggerPulse(state, 66, 534, '#e8c476');
      state.actionText =
        'Heavy brass Mark-V helmet rings hollow. Stenciled inside the collar: "NEREID-4 · DEEP SALVAGE".';
      break;
    }

    case 'specimen_jar': {
      state.specimenPulse = 1.0;
      audio.playPickupChime();
      triggerPulse(state, 437, 424, '#3de8cb');
      state.actionText =
        'The trench jellyfish sample flares blue-violet — phosphor ink reacts to that same 365nm wavelength.';
      break;
    }

    case 'desk_lamp': {
      state.deskLampLit = !state.deskLampLit;
      audio.playLampClick();
      state.actionText = state.deskLampLit
        ? 'Pulled the brass chain — warm tungsten light floods the workbench and Dive Logbook.'
        : 'Clicked off the desk lamp — cold abyssal light from the observation dome takes over the cabin.';
      break;
    }

    case 'deck_grate': {
      state.moves += 1;
      if (!state.grateOpened) {
        state.grateOpened = true;
        audio.playGrateSlide();
        triggerPulse(state, 210, 650, '#e8c476');
        state.actionText =
          'Pried back the loose bilge grate — a heavy notched Brass Key glints in the iron trench!';
      } else if (!state.keyTaken) {
        state.keyTaken = true;
        addItemToInventory(state, 'brass_key', 210, 646);
        state.equippedItem = 'brass_key';
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 210, 646, '#e8c476');
        state.actionText =
          'Recovered Brass Key! Equipped automatically — unlock the Brass-Padlocked Gear Locker (Lock I).';
        inventoryChanged = true;
      } else {
        audio.playPaperRustle();
        state.actionText = 'Only dark bilge water and iron ribs beneath the grate now.';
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
          addItemToInventory(state, 'uv_torch', 196, 488);
        }
        if (!state.fuseTaken) {
          state.fuseTaken = true;
          addItemToInventory(state, 'copper_fuse', 244, 488);
        }
        if (!state.cardTaken) {
          state.cardTaken = true;
          addItemToInventory(state, 'calib_card', 292, 488);
        }
        state.equippedItem = 'uv_torch';
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 244, 493, '#a978ff');
        state.actionText =
          'Collected UV Torch, 30A Copper Fuse, and Dial Card! Sweep the UV Torch across the Observation Dome.';
        inventoryChanged = true;
      } else {
        state.actionText = 'Gear Locker shelves are empty apart from the glowing benthic jar.';
      }
      break;
    }

    case 'trench_chart': {
      state.activePanel = state.activePanel === 'chart' ? null : 'chart';
      state.panelSide = 'right';
      panelChanged = true;
      audio.playPaperRustle();
      state.actionText =
        'Inspecting Hadal Trench Depth Chart — each survey marker translates into a ballast keypad digit.';
      break;
    }

    case 'gauge_cluster': {
      audio.playDialRatchet(1);
      triggerPulse(state, 250, 320, state.lock2Open ? '#3de8cb' : '#f6a13a');
      state.actionText = state.lock2Open
        ? 'Hull Gauges: Outer Azimuth ◎ = 3 · Inner Ballast ● equalized at 5.0 BAR.'
        : 'Hull Gauges: Outer Azimuth ◎ = 3 · Inner Ballast ● critical at 11.0 BAR (clear Lock II to equalize).';
      break;
    }

    case 'bow_porthole': {
      if (isUvBeamActive(state)) {
        state.uvCodeDiscovered = true;
        hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime();
        triggerPulse(state, 578, 256, '#a978ff');
        state.actionText =
          'UV beam illuminates hidden phosphor glyphs on the dome glass: ◆ ▲ ■ ● — match them on the Trench Chart!';
      } else {
        audio.playPaperRustle();
        state.actionText =
          'Thick curved dome glass creaks at -3,480m. Faint etched scratches circle the glass — invisible in warm light.';
      }
      break;
    }

    case 'dive_logbook': {
      state.activePanel = state.activePanel === 'logbook' ? null : 'logbook';
      state.panelSide = 'right';
      panelChanged = true;
      audio.playPaperRustle();
      state.actionText =
        "Opened Chief Engineer's Dive Logbook — emergency lock override instructions inside.";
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
        'Inspecting Lock III — drag or step the 3 concentric brass rings to match Azimuth, Sonar, and Ballast BAR.';
      break;
    }

    default:
      break;
  }

  return { panelChanged, inventoryChanged };
}
