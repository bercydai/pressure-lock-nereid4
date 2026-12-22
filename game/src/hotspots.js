// 18 single-room interactive hotspots & chained interaction dispatch (1280x800).

import { tryInstallSonarFuse, tryUnlockSpecimenLocker } from './puzzles.js';
import { addItemToInventory, consumeItemFromInventory, hasItem, isUvBeamActive, triggerPulse, triggerSparks } from './state.js';

const rect = (id, label, x, y, w, h, panelSide = 'right') => ({ id, label, kind: 'rect', x, y, w, h, cx: Math.round(x + w / 2), cy: Math.round(y + h / 2), panelSide });
const circ = (id, label, cx, cy, r, panelSide = 'right') => ({ id, label, kind: 'circle', cx, cy, r, panelSide });

export function getRoomHotspots(state) {
  const spots = [
    circ('steam_valve', state.bilgeDrained ? (state.waterTargetLevel > 0.02 ? 'Bilge Drain Valve (Pump Seepage)' : 'Bilge Drain Valve (Open · Drained)') : 'Seized Red Bilge Valve (Needs Wrench)', 65, 340, 28),
    circ('diving_helmet', !state.helmetOpened ? 'Mark-V Diving Helmet (Unlatch Visor)' : !state.cellTaken ? 'Open Helmet Visor — Collect 9V Cell' : 'Mark-V Diving Helmet (Empty)', 66, 534, 44),
    rect('trench_chart', 'Hadal Trench Depth Chart (Clue)', 142, 102, 218, 144),
    rect('gauge_cluster', state.lock2Open ? 'Hull Gauges (Azimuth 3 · Ballast 5 BAR)' : 'Hull Gauges (Azimuth 3 · Ballast 11 BAR)', 146, 266, 208, 108),
    rect('specimen_locker', state.lock1Open ? (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken ? 'Gear Locker — Collect Emergency Tools' : 'Gear Locker (Unlocked)') : 'LOCK I · Padlocked Gear Locker', 148, 388, 192, 210),
    rect('deck_grate', !state.bilgeDrained ? 'Submerged Bilge Grate (Drain First)' : state.keyTaken ? 'Drained Bilge Grate (Empty)' : state.grateOpened ? 'Gleaming Brass Key — Pick Up' : 'Loose Bilge Grate', 132, 616, 156, 68),
    rect('rug_corner', state.rugPeeled ? 'Hull Medallion (VALVE → KEY)' : 'Loose Woven Rug Corner', 322, 604, 146, 78),
    rect('under_chest', 'Under-Desk Salvage Footlocker', 476, 546, 114, 62),
    circ('bow_porthole', isUvBeamActive(state) ? 'Observation Dome — Phosphor Glyphs Lit' : 'Abyssal Observation Dome (-3,480m)', 578, 242, 134),
    rect('dive_logbook', "Chief Engineer's Dive Logbook", 476, 414, 168, 56),
    rect('desk_drawer', !state.drawerOpen ? 'Workbench Center Drawer' : !state.wrenchTaken || !state.noteTaken ? 'Open Drawer — Collect Wrench & Slip' : 'Workbench Drawer (Empty)', 514, 476, 128, 66),
    rect('desk_lamp', state.deskLampLit ? 'Brass Banker Lamp (On)' : 'Brass Banker Lamp (Off)', 658, 374, 84, 88, 'left'),
    rect('hydrophone_headset', state.fuseInstalled ? 'Hydrophone Headset (Live Signal)' : 'Hydrophone Headset (Static · Fuse Dead)', 724, 198, 48, 92, 'left'),
    circ('drift_page', state.waterLevel > 0.25 ? 'Floating Waterlogged Chart Page' : 'Damp Chart Page on Drained Deck', 842, state.waterLevel > 0.25 ? 534 : 652, 24, 'left'),
    rect('sonar_console', state.fuseInstalled ? 'Hydrophone Sonar CRT (Sector 8)' : 'Hydrophone Sonar CRT (30A Fuse Missing)', 780, 112, 154, 152, 'left'),
    rect('ballast_keypad', state.lock2Open ? 'LOCK II · Ballast Keypad (4792)' : 'LOCK II · Armored Ballast Keypad', 784, 288, 146, 172, 'right'),
    rect('escape_hatch', state.lock3Open ? 'Airlock Escape Door (Breached)' : 'LOCK III · Airlock & 3-Ring Brass Wheel', 954, 146, 200, 464, 'left'),
  ];
  if (!state.specimenTaken) spots.splice(9, 0, rect('specimen_jar', state.specimenInspected ? 'Benthic Specimen Jar — Pack for Salvage' : 'Bioluminescent Specimen Jar', 412, 392, 50, 64));
  if (state.waterLevel > 0.25) spots.splice(7, 0, circ('bilge_buoy', 'Tethered Bilge Depth Buoy (3.2m Clue)', 360, 532, 22));
  return spots;
}

export function hitTestHotspot(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (h.kind === 'circle') { if ((x - h.cx) ** 2 + (y - h.cy) ** 2 <= h.r ** 2) return h; }
    else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function checkUvPortholeSweep(state, hintMonitor, audio) {
  if (!isUvBeamActive(state) || state.uvCodeDiscovered) return false;
  if ((state.pointer.x - 578) ** 2 + (state.pointer.y - 242) ** 2 <= 160 ** 2) {
    state.uvCodeDiscovered = true; hintMonitor.recordProgress(state.elapsedSec);
    audio.playPickupChime(); triggerPulse(state, 578, 242, '#a978ff');
    state.actionText = 'UV beam ignites phosphor glyphs on the dome glass: ◆ ▲ ■ ● — match them on the Trench Chart!';
    return true;
  }
  return false;
}

export function interactWithHotspot(state, hotspotId, audio, hintMonitor) {
  if (state.escaped) return { panelChanged: false, inventoryChanged: false };
  let panelChanged = false, inventoryChanged = false;

  switch (hotspotId) {
    case 'desk_drawer':
      state.moves += 1;
      if (!state.drawerOpen) {
        state.drawerOpen = true; audio.playGrateSlide(); triggerPulse(state, 578, 509, '#e8c476');
        state.actionText = 'Slid open the workbench drawer — an Iron Valve Wrench and Field Slip lie inside!';
      } else if (!state.wrenchTaken || !state.noteTaken) {
        state.wrenchTaken = state.noteTaken = true;
        addItemToInventory(state, 'pry_wrench', 555, 505); addItemToInventory(state, 'dive_note', 602, 505);
        state.equippedItem = 'pry_wrench'; hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime(); triggerPulse(state, 578, 505, '#e8c476');
        state.actionText = 'Collected Valve Wrench & Field Slip! Wrench equipped — free the seized Red Bilge Valve.';
        inventoryChanged = true;
      } else { audio.playPaperRustle(); state.actionText = 'Only wood shavings remain inside the drawer.'; }
      break;

    case 'rug_corner':
      state.moves += 1;
      if (!state.rugPeeled) {
        state.rugPeeled = true; audio.playPaperRustle(); triggerPulse(state, 378, 646, '#e8c476');
        state.actionText = 'Peeled back the woven rug corner — a bolted brass medallion reads: "FREE RED VALVE → DRAIN BILGE → KEY".';
      } else { audio.playHelmetClang(); state.actionText = 'Bolted hull medallion: "FREE RED VALVE → DRAIN BILGE → KEY".'; }
      break;

    case 'bilge_buoy':
      state.buoyInspected = true; state.buoyBob = 1.0; audio.playPickupChime(); triggerPulse(state, 360, 532, '#3de8cb');
      state.actionText = 'Brass float tethered to the bilge grate! Tag: "FLOOD 3.2m — FREE PORT RED VALVE WITH WRENCH".';
      break;

    case 'drift_page':
      state.driftPageRead = true; audio.playPaperRustle();
      triggerPulse(state, 842, state.waterLevel > 0.25 ? 534 : 652, '#e8c476');
      state.actionText = 'Soggy survey scrap: "365nm UV NEEDS HELMET 9V CELL · WRONG KEYPAD CODES SEEP SEAWATER".';
      break;

    case 'hydrophone_headset':
      state.headsetListened = true;
      if (state.fuseInstalled) {
        audio.playSonarPing(); triggerPulse(state, 748, 242, '#3de8cb');
        state.actionText = 'Hydrophone crackles clear: "R/V PELAGIC ON SECTOR 8 — HOLD 5.0 BAR & ALIGN 3–8–5!"';
      } else {
        audio.playLockedRattle(); triggerPulse(state, 748, 242, '#f6a13a');
        state.actionText = 'Only muffled deep-trench static in the brass headset — Sonar 30A fuse bay is open.';
      }
      break;

    case 'under_chest':
      state.chestOpened = true; audio.playHelmetClang(); triggerPulse(state, 533, 576, '#e8c476');
      state.actionText = 'Heavy brass-bound ballast footlocker stenciled "NEREID-4 · DIVE #118 · MAX 4000M".';
      break;

    case 'steam_valve':
      state.moves += 1;
      if (!state.bilgeDrained) {
        if (state.equippedItem === 'pry_wrench' && hasItem(state, 'pry_wrench')) {
          consumeItemFromInventory(state, 'pry_wrench');
          state.bilgeDrained = state.steamVented = true; state.waterTargetLevel = 0.0; state.valveTargetAngle += Math.PI * 2.25;
          hintMonitor.recordProgress(state.elapsedSec); audio.playHydraulicEqualize(); audio.playSteamHiss(); triggerPulse(state, 65, 340, '#3de8cb');
          for (let i = 0; i < 20; i++) state.steamParticles.push({ x: 74, y: 340 + (Math.random() - 0.5) * 16, vx: 52 + Math.random() * 92, vy: -28 + (Math.random() - 0.5) * 44, r: 7 + Math.random() * 11, age: 0, maxAge: 0.95 + Math.random() * 0.55 });
          state.actionText = 'Wrench broke the rusted seal! Bilge pumps roar — floodwater drains away, exposing the Bilge Grate!';
          inventoryChanged = true;
        } else {
          hintMonitor.recordFailure(); audio.playLockedRattle(); triggerSparks(state, 65, 340, 8);
          state.actionText = 'The red bilge drain valve is corroded shut. Equip the Iron Valve Wrench from the drawer.';
        }
      } else if (state.waterTargetLevel > 0.02) {
        state.waterTargetLevel = 0.0; state.valveTargetAngle += Math.PI * 1.5; audio.playHydraulicEqualize();
        state.actionText = 'Bilge valve purged the seeped seawater — steel deck is dry again.';
      } else { state.valveTargetAngle += Math.PI * 0.75; audio.playSteamHiss(); state.actionText = 'Bilge drain valve is open and deck is dry.'; }
      break;

    case 'diving_helmet':
      state.moves += 1; state.helmetWobble = 1.0;
      if (!state.helmetOpened) {
        state.helmetOpened = true; audio.playHelmetClang(); triggerPulse(state, 66, 534, '#e8c476');
        state.actionText = 'Unlatched the Mark-V brass faceplate — a sealed 9V Cell sits clipped inside!';
      } else if (!state.cellTaken) {
        state.cellTaken = true; addItemToInventory(state, 'battery_cell', 66, 534);
        hintMonitor.recordProgress(state.elapsedSec); audio.playPickupChime(); triggerPulse(state, 66, 534, '#e8c476');
        state.actionText = 'Collected sealed 9V Cell from the diving helmet! Combine it with unpowered gear.';
        inventoryChanged = true;
      } else { audio.playHelmetClang(); state.actionText = 'Visor scratch: "SAFE ASCENT AT 5.0 BAR · CHECK AZIMUTH & SONAR".'; }
      break;

    case 'specimen_jar':
      state.moves += 1; state.specimenPulse = 1.0;
      if (!state.specimenInspected) {
        state.specimenInspected = true; audio.playPickupChime(); triggerPulse(state, 437, 424, '#3de8cb');
        state.actionText = 'Benthic specimen glows at 365nm — click again to pack it for True Salvage Ending II!';
      } else if (!state.specimenTaken) {
        state.specimenTaken = true; addItemToInventory(state, 'specimen_jar', 437, 424);
        audio.playPickupChime(); triggerPulse(state, 437, 424, '#3de8cb');
        state.actionText = 'Secured the glowing Benthic Specimen Jar for True Salvage Ending II!';
        inventoryChanged = true;
      }
      break;

    case 'desk_lamp':
      state.deskLampLit = !state.deskLampLit; audio.playLampClick();
      state.actionText = state.deskLampLit ? 'Pulled the brass chain — warm tungsten spills across desk and water.' : 'Banker lamp switched off — cold abyssal glow fills the hull.';
      break;

    case 'deck_grate':
      state.moves += 1;
      if (!state.bilgeDrained) {
        hintMonitor.recordFailure(); audio.playLockedRattle(); triggerSparks(state, 210, 646, 6);
        state.actionText = 'Cold bilge water floods the grate! Free the red drain valve on the left pipe first.';
      } else if (!state.grateOpened) {
        state.grateOpened = true; audio.playGrateSlide(); triggerPulse(state, 210, 650, '#e8c476');
        state.actionText = 'Pried back the wet bilge grate — a tarnished Brass Key glints in the trench!';
      } else if (!state.keyTaken) {
        state.keyTaken = true; addItemToInventory(state, 'brass_key', 210, 646); state.equippedItem = 'brass_key';
        hintMonitor.recordProgress(state.elapsedSec); audio.playPickupChime(); triggerPulse(state, 210, 646, '#e8c476');
        state.actionText = 'Recovered Brass Key! Equipped automatically — unlatch Lock I Gear Locker.';
        inventoryChanged = true;
      } else { audio.playPaperRustle(); state.actionText = 'Only damp iron ribs remain inside the drained grate.'; }
      break;

    case 'specimen_locker':
      if (!state.lock1Open) {
        const res = tryUnlockSpecimenLocker(state, audio, hintMonitor);
        state.actionText = res.message; if (res.ok) inventoryChanged = true;
      } else if (!state.uvTorchTaken || !state.fuseTaken || !state.cardTaken) {
        state.moves += 1; state.uvTorchTaken = state.fuseTaken = state.cardTaken = true;
        addItemToInventory(state, 'uv_torch_dead', 196, 488); addItemToInventory(state, 'copper_fuse', 244, 488); addItemToInventory(state, 'calib_card', 292, 488);
        state.equippedItem = hasItem(state, 'battery_cell') ? 'battery_cell' : 'uv_torch_dead';
        hintMonitor.recordProgress(state.elapsedSec); audio.playPickupChime(); triggerPulse(state, 244, 493, '#a978ff');
        state.actionText = hasItem(state, 'battery_cell')
          ? 'Collected Dead UV, 30A Fuse & Dial Card! Click DEAD UV while 9V CELL is active to combine.'
          : 'Collected Dead UV (no cell!), 30A Fuse & Dial Card. Check the Mark-V Helmet visor for a 9V Cell!';
        inventoryChanged = true;
      } else { state.actionText = 'Gear Locker shelves hold only reserve vials and tether.'; }
      break;

    case 'trench_chart':
      state.activePanel = state.activePanel === 'chart' ? null : 'chart'; state.panelSide = 'right';
      panelChanged = true; audio.playPaperRustle();
      state.actionText = 'Inspecting Hadal Trench Depth Chart — each survey symbol maps to a ballast keypad digit.';
      break;

    case 'gauge_cluster':
      audio.playDialRatchet(1); triggerPulse(state, 250, 320, state.lock2Open ? '#3de8cb' : '#f6a13a');
      state.actionText = state.lock2Open ? 'Hull Gauges: Azimuth ◎ = 3 · Ballast ● equalized at 5.0 BAR.' : 'Hull Gauges: Azimuth ◎ = 3 · Ballast ● critical at 11.0 BAR.';
      break;

    case 'bow_porthole':
      if (isUvBeamActive(state)) {
        state.uvCodeDiscovered = true; hintMonitor.recordProgress(state.elapsedSec);
        audio.playPickupChime(); triggerPulse(state, 578, 242, '#a978ff');
        state.actionText = 'UV beam ignites phosphor glyphs on the dome glass: ◆ ▲ ■ ● — match them on the Chart!';
      } else { audio.playPaperRustle(); state.actionText = 'Dome glass creaks at -3,480m. Faint scratches circle the rim — needs powered 365nm UV.'; }
      break;

    case 'dive_logbook':
      state.activePanel = state.activePanel === 'logbook' ? null : 'logbook'; state.panelSide = 'right';
      panelChanged = true; audio.playPaperRustle();
      state.actionText = "Opened Chief Engineer's Dive Logbook — emergency override sequence inside.";
      break;

    case 'sonar_console': {
      const res = tryInstallSonarFuse(state, audio, hintMonitor);
      if (res.newlyInstalled) inventoryChanged = true;
      if (state.fuseInstalled) { state.activePanel = state.activePanel === 'sonar' ? null : 'sonar'; state.panelSide = 'left'; panelChanged = true; audio.playSonarPing(); }
      break;
    }

    case 'ballast_keypad':
      state.activePanel = state.activePanel === 'keypad' ? null : 'keypad'; state.panelSide = 'right';
      panelChanged = true; audio.playKeypadClick(580);
      state.actionText = state.lock2Open ? 'Lock II Ballast Keypad cleared (4792).' : 'Ballast Keypad open — enter 4 digits (wrong codes strain the hull seam!).';
      break;

    case 'escape_hatch':
      state.activePanel = state.activePanel === 'dial' ? null : 'dial'; state.panelSide = 'left';
      panelChanged = true; audio.playDialRatchet(0);
      state.actionText = 'Inspecting Lock III — drag or step the 3 brass rings to match Azimuth, Sonar, and Ballast BAR.';
      break;
  }
  return { panelChanged, inventoryChanged };
}
