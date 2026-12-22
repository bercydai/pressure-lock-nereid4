// Central state store for Pressure Lock: Nereid-4 (V5).
// Tracks bilge water & seepage, 6-slot satchel with item combination, 3-lock chain, and 2 endings.

export const ITEM_CATALOG = {
  pry_wrench: { id: 'pry_wrench', name: 'WRENCH', shortTag: 'USE', description: 'Heavy iron pipe wrench — frees the seized red bilge drain valve.', inspectable: false },
  dive_note: { id: 'dive_note', name: 'FIELD SLIP', shortTag: 'READ', description: 'Water-stained chief engineer slip with bilge drain and UV notes.', inspectable: true, panelKey: 'note' },
  battery_cell: { id: 'battery_cell', name: '9V CELL', shortTag: 'COMBINE', description: 'Sealed lithium cell from the Mark-V helmet visor — combine with the unpowered UV torch.', inspectable: false },
  brass_key: { id: 'brass_key', name: 'BRASS KEY', shortTag: 'USE', description: 'Notched brass locker key recovered from the drained bilge grate.', inspectable: false },
  uv_torch_dead: { id: 'uv_torch_dead', name: 'DEAD UV', shortTag: 'COMBINE', description: '365nm UV torch housing with dead cell — combine with the 9V Cell in your satchel.', inspectable: false },
  uv_torch: { id: 'uv_torch', name: 'UV TORCH', shortTag: 'BEAM', description: 'Powered 365nm UV lamp. Sweep across the observation dome to ignite phosphor ink.', inspectable: false },
  copper_fuse: { id: 'copper_fuse', name: '30A FUSE', shortTag: 'USE', description: 'Copper-capped relay fuse rated for the dead hydrophone sonar console.', inspectable: false },
  calib_card: { id: 'calib_card', name: 'DIAL CARD', shortTag: 'READ', description: 'Waterproof blueprint mapping all three airlock rings to cabin instruments.', inspectable: true, panelKey: 'card' },
  specimen_jar: { id: 'specimen_jar', name: 'SPECIMEN', shortTag: 'RELIC', description: 'Bioluminescent benthic specimen secured for surface salvage (unlocks True Ending II).', inspectable: false },
};

export const INVENTORY_CAPACITY = 6;

export function createInitialState() {
  return {
    // Stage 0: Workbench Drawer, Rug Medallion, Helmet Visor Cell, Bilge Floodwater
    drawerOpen: false, drawerSlide: 0, wrenchTaken: false, noteTaken: false, rugPeeled: false,
    helmetOpened: false, cellTaken: false, specimenInspected: false, specimenTaken: false,
    bilgeDrained: false, waterLevel: 1.0, waterTargetLevel: 1.0, seepageCount: 0,
    buoyInspected: false, buoyBob: 0, valveAngle: 0, valveTargetAngle: 0, steamVented: false, steamParticles: [],

    // Stage 1: Bilge Grate -> Brass Key -> Lock I Gear Locker -> Combine 9V Cell + Dead UV
    grateOpened: false, keyTaken: false, lock1Open: false, lockerDoorAngle: 0,
    uvTorchTaken: false, uvPowered: false, fuseTaken: false, cardTaken: false,

    // Stage 2: UV Dome Phosphor Reveal -> Lock II Ballast Override Keypad
    uvCodeDiscovered: false, lock2Open: false, keypadInput: '', keypadStatus: 'SEALED',
    keypadShakeUntil: 0, ballastBar: 11.0, ballastTargetBar: 11.0, ballastSurgeTimer: 0,

    // Cross-room relay -> Sonar CRT & Stage 3: Lock III 3-Ring Brass Airlock Wheel
    fuseInstalled: false, sonarBootProgress: 0,
    dialRings: [0, 0, 0], dialVisualAngles: [0, 0, 0], selectedDialRing: 0,
    lock3Open: false, hatchOpenProgress: 0, escaped: false,

    // Ambient props & UI
    deskLampLit: true, helmetWobble: 0, specimenPulse: 0,
    driftPageRead: false, headsetListened: false, chestOpened: false,
    inventory: [], usedItems: [], equippedItem: null, activePanel: null, panelSide: 'right',
    pointer: { x: 578, y: 340, inside: false }, hoveredHotspotId: null, focusedHotspotIndex: -1,
    actionText: 'Bilge flooded to 3.2m. Search the desk drawer, inspect the Mark-V helmet visor, or peel the rug corner.',
    flyingPickups: [], pulseEffects: [], sparkEffects: [], ambientTime: 0,
    moves: 0, hintsUsed: 0, elapsedSec: 0, audioMuted: false,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItemToInventory(state, itemId, originX, originY) {
  if (hasItem(state, itemId)) return false;
  state.inventory.push(itemId);
  const slotIndex = state.inventory.length - 1;
  state.flyingPickups.push({ itemId, startX: originX, startY: originY, targetX: 318 + slotIndex * 94, targetY: 748, progress: 0 });
  return true;
}

export function consumeItemFromInventory(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx === -1) return false;
  state.inventory.splice(idx, 1);
  if (!state.usedItems.includes(itemId)) state.usedItems.push(itemId);
  if (state.equippedItem === itemId) state.equippedItem = null;
  return true;
}

export function isUvBeamActive(state) {
  return state.equippedItem === 'uv_torch' && hasItem(state, 'uv_torch');
}

export function triggerPulse(state, x, y, color = '#f6a13a') {
  state.pulseEffects.push({ x, y, color, age: 0, maxAge: 0.65 });
}

export function triggerSparks(state, x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const spd = 75 + Math.random() * 115;
    state.sparkEffects.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, age: 0, maxAge: 0.34 + Math.random() * 0.2 });
  }
}
