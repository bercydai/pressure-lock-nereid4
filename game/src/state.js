// Central state store for Pressure Lock: Nereid-4.
// Holds lock progression, inventory, instrument readouts, animations, and interaction telemetry.

export const ITEM_CATALOG = {
  brass_key: {
    id: 'brass_key',
    name: 'BRASS KEY',
    shortTag: 'USE',
    description: 'Heavy notched locker key recovered beneath the loose deck grate.',
    inspectable: false,
  },
  uv_torch: {
    id: 'uv_torch',
    name: 'UV TORCH',
    shortTag: 'BEAM',
    description: '365nm ultraviolet lamp. Sweep across the porthole bezel to reveal phosphor markings.',
    inspectable: false,
  },
  copper_fuse: {
    id: 'copper_fuse',
    name: '30A FUSE',
    shortTag: 'USE',
    description: 'Heavy copper-capped relay fuse rated for the dead sonar oscilloscope.',
    inspectable: false,
  },
  calib_card: {
    id: 'calib_card',
    name: 'DIAL CARD',
    shortTag: 'READ',
    description: 'Waterproof schematic mapping the three concentric hatch dial rings to cabin instruments.',
    inspectable: true,
  },
};

export const INVENTORY_CAPACITY = 4;

export function createInitialState() {
  return {
    // Stage 0 -> Lock 1 (Keyed Specimen Locker)
    grateOpened: false,
    keyTaken: false,
    lock1Open: false,
    lockerDoorAngle: 0,
    uvTorchTaken: false,
    fuseTaken: false,
    cardTaken: false,

    // Environmental physical valve, desk lamp, helmet & steam feedback
    valveAngle: 0,
    valveTargetAngle: 0,
    steamVented: false,
    steamParticles: [],
    deskLampLit: true,
    helmetWobble: 0,
    specimenPulse: 0,

    // Stage 1 -> Lock 2 (UV Plain-Sight Phosphor Clue + Ballast Keypad)
    uvCodeDiscovered: false,
    lock2Open: false,
    keypadInput: '',
    keypadStatus: 'SEALED', // 'SEALED' | 'ERROR' | 'OPEN'
    keypadShakeUntil: 0,
    ballastBar: 11.0,
    ballastTargetBar: 11.0,
    ballastSurgeTimer: 0,

    // Cross-room power relay -> Sonar Oscilloscope
    fuseInstalled: false,
    sonarBootProgress: 0,

    // Stage 2 -> Lock 3 (3-Ring Hydrostatic Hatch Dial)
    dialRings: [0, 0, 0], // [outer, middle, inner] each 0..11
    dialVisualAngles: [0, 0, 0],
    selectedDialRing: 0,
    lock3Open: false,
    hatchOpenProgress: 0,
    escaped: false,

    // Inventory & Panel UI
    inventory: [],
    equippedItem: null,
    activePanel: null, // null | 'keypad' | 'dial' | 'logbook' | 'chart' | 'card' | 'sonar'
    panelSide: 'right',

    // Interactive cursor, keyboard focus, & feedback
    pointer: { x: 576, y: 360, inside: false },
    hoveredHotspotId: null,
    focusedHotspotIndex: -1,
    actionText:
      'Hull sealed at -3,480m. Read the Dive Logbook on the desk or pry the loose bilge grate.',
    flyingPickups: [],
    pulseEffects: [],
    ambientTime: 0,

    // Telemetry
    moves: 0,
    hintsUsed: 0,
    elapsedSec: 0,
    audioMuted: false,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItemToInventory(state, itemId, originX, originY) {
  if (hasItem(state, itemId)) return false;
  state.inventory.push(itemId);
  const slotIndex = state.inventory.length - 1;
  state.flyingPickups.push({
    itemId,
    startX: originX,
    startY: originY,
    targetX: 465 + slotIndex * 126,
    targetY: 748,
    progress: 0,
  });
  return true;
}

export function consumeItemFromInventory(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx === -1) return false;
  state.inventory.splice(idx, 1);
  if (state.equippedItem === itemId) {
    state.equippedItem = null;
  }
  return true;
}

export function isUvBeamActive(state) {
  return state.equippedItem === 'uv_torch' && hasItem(state, 'uv_torch');
}

export function triggerPulse(state, x, y, color = '#f39a36') {
  state.pulseEffects.push({ x, y, color, age: 0, maxAge: 0.65 });
}
