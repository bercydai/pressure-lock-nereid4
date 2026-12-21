// Layered HTML5 Canvas2D atmospheric renderer for Pressure Lock: Nereid-4 (v2).
// Paints a 3D cylindrical abyssal bathysphere interior with curved hull ribs, brushed-steel patina,
// swaying caged amber tungsten lamp, crimson emergency beacon, bioluminescent deep-sea porthole,
// 3D hinged specimen locker, interactive steam valve, conduits, sonar CRT, wall keypad, and 3-ring hatch.

import { CHART_STATIONS, UV_PHOSPHOR_SEQUENCE } from './puzzles.js';
import { isUvBeamActive } from './state.js';

const W = 1280;
const H = 640;

const MARINE_SNOW = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 97 + 19) % 270) - 135,
  y: ((i * 53 + 11) % 270) - 135,
  r: 0.8 + (i % 4) * 0.62,
  speed: 5 + (i % 5) * 4.2,
  phase: i * 0.71,
}));

const CABIN_DUST = Array.from({ length: 28 }, (_, i) => ({
  x: 160 + ((i * 137) % 960),
  y: 70 + ((i * 89) % 470),
  r: 0.9 + (i % 3) * 0.55,
  vx: ((i % 2 === 0 ? 1 : -1) * (2.5 + (i % 4) * 1.4)),
  vy: -1.5 - (i % 3) * 1.1,
  phase: i * 1.13,
}));

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRivet(ctx, x, y, radius = 3.2) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 12, 0.85)';
  ctx.beginPath();
  ctx.arc(x + 1, y + 1.3, radius, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.35, 0.3, x, y, radius);
  g.addColorStop(0, '#96aebf');
  g.addColorStop(0.55, '#475c70');
  g.addColorStop(1, '#18232e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHullArchitecture(ctx, state, textures) {
  const t = state.ambientTime;

  // Deep cylindrical pressurized hull backdrop (uneasy abyssal slate -> warm center falloff)
  const bg = ctx.createRadialGradient(640, 210, 80, 640, 320, 780);
  bg.addColorStop(0, '#273847');
  bg.addColorStop(0.42, '#182532');
  bg.addColorStop(0.78, '#0e1721');
  bg.addColorStop(1, '#060c12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle brushed steel grain overlay across hull
  if (textures?.steelPattern) {
    ctx.save();
    ctx.fillStyle = textures.steelPattern;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Perspective curved side hull wall ribs (gives genuine 3D submarine tube depth!)
  const ribs = [
    { x: 326, curve: -26, width: 14 },
    { x: 954, curve: 26, width: 14 },
    { x: 18, curve: -12, width: 20 },
    { x: 1262, curve: 12, width: 20 },
  ];
  for (const rib of ribs) {
    ctx.save();
    // Cast bay shadow beside rib
    ctx.strokeStyle = 'rgba(3, 7, 11, 0.72)';
    ctx.lineWidth = rib.width + 12;
    ctx.beginPath();
    ctx.moveTo(rib.x, 0);
    ctx.quadraticCurveTo(rib.x + rib.curve, H * 0.5, rib.x, H);
    ctx.stroke();

    // Rib steel spine
    const ribGrad = ctx.createLinearGradient(rib.x - 10, 0, rib.x + 10, 0);
    ribGrad.addColorStop(0, '#121c26');
    ribGrad.addColorStop(0.45, '#3b5064');
    ribGrad.addColorStop(1, '#101820');
    ctx.strokeStyle = ribGrad;
    ctx.lineWidth = rib.width;
    ctx.beginPath();
    ctx.moveTo(rib.x, 0);
    ctx.quadraticCurveTo(rib.x + rib.curve, H * 0.5, rib.x, H);
    ctx.stroke();

    // Specular edge highlight
    ctx.strokeStyle = 'rgba(170, 204, 228, 0.2)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rib.x + (rib.x < 640 ? 5 : -5), 0);
    ctx.quadraticCurveTo(rib.x + rib.curve + (rib.x < 640 ? 5 : -5), H * 0.5, rib.x + (rib.x < 640 ? 5 : -5), H);
    ctx.stroke();
    ctx.restore();
  }

  // Overhead curved pressure bulkhead arch & bolted flange ribs
  ctx.save();
  ctx.strokeStyle = 'rgba(3, 6, 10, 0.85)';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(-20, 68);
  ctx.quadraticCurveTo(640, -18, 1300, 68);
  ctx.stroke();

  const archGrad = ctx.createLinearGradient(0, 0, 0, 74);
  archGrad.addColorStop(0, '#131d27');
  archGrad.addColorStop(0.5, '#364a5d');
  archGrad.addColorStop(1, '#1b2835');
  ctx.strokeStyle = archGrad;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-20, 62);
  ctx.quadraticCurveTo(640, -22, 1300, 62);
  ctx.stroke();

  // Secondary draped armored ceiling cables (left & right arcs)
  ctx.strokeStyle = '#0a1017';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(140, 34);
  ctx.quadraticCurveTo(310, 72, 465, 22);
  ctx.moveTo(815, 22);
  ctx.quadraticCurveTo(965, 72, 1135, 34);
  ctx.stroke();
  ctx.strokeStyle = '#3f4e5c';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Rivet lines along overhead arch & vertical ribs
  for (let i = 0; i < 18; i++) {
    const rx = 38 + i * 71;
    const ry = 24 + Math.pow((rx - 640) / 640, 2) * 34;
    drawRivet(ctx, rx, ry, 3.3);
  }
  for (let y = 78; y < 550; y += 48) {
    drawRivet(ctx, 18, y, 3.1);
    drawRivet(ctx, 326 - Math.sin((y / H) * Math.PI) * 13, y, 2.7);
    drawRivet(ctx, 954 + Math.sin((y / H) * Math.PI) * 13, y, 2.7);
    drawRivet(ctx, 1262, y, 3.1);
  }

  // Subtle horizontal hull plate weld seams
  ctx.strokeStyle = 'rgba(6, 11, 16, 0.55)';
  ctx.lineWidth = 1.5;
  for (const sy of [212, 340, 468]) {
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(W, sy);
    ctx.stroke();
  }

  // Perspective Steel Catwalk Deck Floor with damp specular reflection
  const deckY = 554;
  const floorGrad = ctx.createLinearGradient(0, deckY, 0, H);
  floorGrad.addColorStop(0, '#273746');
  floorGrad.addColorStop(0.18, '#16222d');
  floorGrad.addColorStop(1, '#080e14');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, deckY, W, H - deckY);

  // Subtle floor puddle sheen reflecting porthole teal / amber sconce
  const sheen = ctx.createRadialGradient(640, 588, 12, 640, 594, 340);
  sheen.addColorStop(0, state.escaped ? 'rgba(64, 240, 220, 0.28)' : 'rgba(60, 175, 195, 0.14)');
  sheen.addColorStop(0.55, 'rgba(235, 152, 54, 0.08)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, deckY, W, H - deckY);

  // Perspective diamond-tread catwalk floor ribs
  ctx.strokeStyle = 'rgba(148, 182, 208, 0.14)';
  ctx.lineWidth = 1.2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, deckY);
    ctx.lineTo(640 + i * 116, H);
    ctx.stroke();
  }
  for (const fy of [574, 598, 622]) {
    ctx.strokeStyle = 'rgba(8, 14, 20, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(W, fy);
    ctx.stroke();
  }
  // Raised deck lip trim
  ctx.strokeStyle = '#4c647a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, deckY);
  ctx.lineTo(W, deckY);
  ctx.stroke();

  // Animated cold abyssal caustic spill around Bow Porthole onto iron hull
  const causticAlpha = 0.08 + 0.03 * Math.sin(t * 2.2);
  const portholeSpill = ctx.createRadialGradient(640, 174, 118, 640, 174, 265);
  portholeSpill.addColorStop(0, `rgba(62, 214, 224, ${(causticAlpha * 1.9).toFixed(3)})`);
  portholeSpill.addColorStop(0.55, `rgba(28, 128, 158, ${causticAlpha.toFixed(3)})`);
  portholeSpill.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = portholeSpill;
  ctx.fillRect(360, 0, 560, 440);
}

function drawCeilingLampAndBeacon(ctx, state) {
  const t = state.ambientTime;
  const swayAngle = Math.sin(t * 1.25) * 0.035;

  // 1. Center-top swaying caged amber tungsten bulkhead lamp (cleanly above porthole bezel)
  ctx.save();
  ctx.translate(640, 2);
  ctx.rotate(swayAngle);

  // Volumetric warm amber light cone washing over center cabin
  const coneGrad = ctx.createRadialGradient(0, 18, 8, 0, 210, 460);
  coneGrad.addColorStop(0, state.escaped ? 'rgba(130, 252, 232, 0.34)' : 'rgba(255, 186, 86, 0.30)');
  coneGrad.addColorStop(0.35, state.escaped ? 'rgba(55, 215, 200, 0.12)' : 'rgba(240, 146, 48, 0.10)');
  coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 14);
  ctx.lineTo(24, 14);
  ctx.lineTo(390, 560);
  ctx.lineTo(-390, 560);
  ctx.closePath();
  ctx.fill();

  // Compact brass mounting stem & flared steel shade
  ctx.fillStyle = '#5e4520';
  ctx.fillRect(-10, 0, 20, 6);
  ctx.fillStyle = '#8b6830';
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(22, 6);
  ctx.lineTo(30, 15);
  ctx.lineTo(-30, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d6ac60';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Glowing glass bulb & protective brass cage (clears porthole top at y=31)
  ctx.fillStyle = state.escaped ? '#ccfff7' : '#ffebb3';
  ctx.shadowColor = state.escaped ? '#33e3c6' : '#ff9d2e';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, 17, 8.5, 0, Math.PI);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = '#3b2b14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 17, 10, 0, Math.PI);
  ctx.moveTo(-4, 15);
  ctx.lineTo(-4, 26);
  ctx.moveTo(4, 15);
  ctx.lineTo(4, 26);
  ctx.stroke();
  ctx.restore();

  // 2. Anxious Crimson Emergency Strobe Beacon (upper-left hull rib — shifts calm teal when all locks clear!)
  const bx = 368;
  const by = 48;
  const allSafe = state.lock1Open && state.lock2Open;
  const pulse = allSafe ? 0.55 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4));
  ctx.save();
  const halo = ctx.createRadialGradient(bx, by, 4, bx, by, 108);
  halo.addColorStop(
    0,
    allSafe
      ? `rgba(51, 227, 198, ${(0.36 * pulse).toFixed(3)})`
      : `rgba(235, 68, 48, ${(0.42 * pulse).toFixed(3)})`
  );
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bx, by, 108, 0, Math.PI * 2);
  ctx.fill();

  // Cast iron base & glass beacon dome
  ctx.fillStyle = '#253240';
  drawRoundedRect(ctx, bx - 14, by - 14, 28, 12, 3);
  ctx.fill();
  ctx.fillStyle = allSafe ? '#33e3c6' : '#f25742';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 14 * pulse;
  ctx.beginPath();
  ctx.arc(bx, by, 9, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}

function drawSteamPipeAndValve(ctx, state) {
  // Heavy copper-brass vertical steam riser pipe on far left
  const pipeGrad = ctx.createLinearGradient(28, 0, 52, 0);
  pipeGrad.addColorStop(0, '#362612');
  pipeGrad.addColorStop(0.35, '#c2934b');
  pipeGrad.addColorStop(0.62, '#8b652e');
  pipeGrad.addColorStop(1, '#261a0c');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(30, 38, 19, 524);

  // Pipe flange collars with bolts
  for (const fy of [136, 214, 344, 466]) {
    ctx.fillStyle = '#8b6630';
    drawRoundedRect(ctx, 24, fy, 31, 12, 2);
    ctx.fill();
    ctx.strokeStyle = '#261a0b';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Interactive Cast-Iron Red Steam Relief Handwheel at (41, 274)
  const vx = 41;
  const vy = 274;
  ctx.save();
  ctx.translate(vx, vy);
  ctx.rotate(state.valveAngle);

  // Cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.arc(2, 3, 21, 0, Math.PI * 2);
  ctx.fill();

  // 4 Valve spokes
  ctx.strokeStyle = '#9c2f24';
  ctx.lineWidth = 4.2;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
    ctx.stroke();
  }
  // Outer red wheel rim with specular gleam
  ctx.strokeStyle = '#c84232';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 196, 175, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 19, -Math.PI * 0.85, -Math.PI * 0.25);
  ctx.stroke();

  // Center brass nut
  ctx.fillStyle = '#d8b062';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2810';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawCopperConduits(ctx, state) {
  function drawPipe(points, lit, color) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Wall drop shadow
    ctx.strokeStyle = 'rgba(3, 7, 11, 0.82)';
    ctx.lineWidth = 15;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + 3) : ctx.lineTo(x, y + 3)));
    ctx.stroke();

    // Copper outer casing
    ctx.strokeStyle = lit ? '#2b6a68' : '#654621';
    ctx.lineWidth = 9;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // Inner specular / illuminated fluid sight-line
    ctx.strokeStyle = lit ? color : '#be8e48';
    ctx.lineWidth = lit ? 3.2 : 2.1;
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Brass mounting clamps at joints
    for (let i = 1; i < points.length - 1; i++) {
      const [jx, jy] = points[i];
      ctx.fillStyle = '#8b6630';
      ctx.beginPath();
      ctx.arc(jx, jy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e1408';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Conduit 1: Specimen Locker (Lock I) -> Escape Hatch Left Dog
  drawPipe([[296, 424], [386, 424], [442, 444], [502, 444]], state.lock1Open, '#33e3c6');
  // Conduit 2: Ballast Keypad (Lock II) -> Escape Hatch Right Dog
  drawPipe([[968, 344], [888, 344], [836, 444], [778, 444]], state.lock2Open, '#33e3c6');
  // Conduit 3: Sonar Console -> Escape Hatch Upper Relay
  drawPipe([[946, 178], [876, 178], [826, 354], [756, 392]], state.fuseInstalled, '#4de7c9');
  // Conduit 4: Ballast Keypad -> Left Hull Ballast Gauge
  drawPipe([[300, 294], [352, 294], [398, 326], [882, 326], [966, 304]], state.lock2Open, '#33e3c6');
}

function drawBowPorthole(ctx, state) {
  const cx = 640;
  const cy = 174;
  const r = 122;
  const t = state.ambientTime;
  const pxOff = ((state.pointer.x - 640) / 640) * -4.5;
  const pyOff = ((state.pointer.y - 320) / 320) * -3.5;

  ctx.save();
  // Deep circular shadow cast onto iron bulkhead
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.beginPath();
  ctx.arc(cx, cy + 8, r + 24, 0, Math.PI * 2);
  ctx.fill();

  // Heavy machined antique brass flange bezel
  const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezelGrad.addColorStop(0, '#dcb264');
  bezelGrad.addColorStop(0.28, '#87632c');
  bezelGrad.addColorStop(0.65, '#473316');
  bezelGrad.addColorStop(1, '#ba8e45');
  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241809';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner dark recessed steel gasket
  ctx.fillStyle = '#131e28';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.fill();

  // Clip deep-ocean Mariana trench viewport
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Abyssal depth water gradient
  const seaGrad = ctx.createRadialGradient(cx + pxOff, cy - 34 + pyOff, 14, cx, cy, r + 14);
  seaGrad.addColorStop(0, state.escaped ? '#28a2b4' : '#12566e');
  seaGrad.addColorStop(0.5, state.escaped ? '#126378' : '#082c3f');
  seaGrad.addColorStop(1, '#020b12');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Twin exterior submarine floodlight beams slicing through murky depths
  const sway = Math.sin(t * 0.45) * 12;
  const beam1 = ctx.createLinearGradient(cx - 56, cy - r, cx + 22 + sway, cy + r);
  beam1.addColorStop(0, 'rgba(116, 242, 248, 0.24)');
  beam1.addColorStop(0.55, 'rgba(42, 165, 195, 0.08)');
  beam1.addColorStop(1, 'rgba(3, 18, 28, 0)');
  ctx.fillStyle = beam1;
  ctx.beginPath();
  ctx.moveTo(cx - 64, cy - r);
  ctx.lineTo(cx - 4, cy - r);
  ctx.lineTo(cx + 92 + sway, cy + r);
  ctx.lineTo(cx - 72 + sway, cy + r);
  ctx.closePath();
  ctx.fill();

  // Far trench canyon wall silhouette (depth layer 1)
  ctx.fillStyle = 'rgba(4, 24, 36, 0.72)';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + 16);
  ctx.lineTo(cx - 84 + pxOff * 0.6, cy - 10);
  ctx.lineTo(cx - 34 + pxOff * 0.6, cy + 22);
  ctx.lineTo(cx + 38 + pxOff * 0.6, cy + 4);
  ctx.lineTo(cx + 88 + pxOff * 0.6, cy - 16);
  ctx.lineTo(cx + r, cy + 12);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Haunting bioluminescent deep-sea jellyfish drifting slowly in the trench!
  const jx = cx + 48 + pxOff + Math.sin(t * 0.6) * 8;
  const jy = cy - 36 + pyOff + Math.cos(t * 0.85) * 6;
  ctx.save();
  ctx.shadowColor = '#66f0ff';
  ctx.shadowBlur = 14;
  ctx.fillStyle = 'rgba(128, 245, 255, 0.34)';
  ctx.beginPath();
  ctx.ellipse(jx, jy, 16, 10, -0.15, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(145, 248, 255, 0.42)';
  ctx.lineWidth = 1.2;
  for (let f = -2; f <= 2; f++) {
    ctx.beginPath();
    ctx.moveTo(jx + f * 4.5, jy);
    ctx.quadraticCurveTo(
      jx + f * 6 + Math.sin(t * 2.4 + f) * 5,
      jy + 16,
      jx + f * 5 + Math.cos(t * 2 + f) * 6,
      jy + 32
    );
    ctx.stroke();
  }
  ctx.restore();

  // Hydrothermal vent chimney plume (lower-left trench floor)
  for (let p = 0; p < 5; p++) {
    const age = (t * 0.45 + p * 0.2) % 1;
    const vx = cx - 64 + pxOff + Math.sin(t + p) * 6 + age * 10;
    const vy = cy + 68 - age * 78;
    ctx.fillStyle = `rgba(110, 175, 190, ${(0.18 * (1 - age)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(vx, vy, 7 + age * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near craggy volcanic seabed & vent chimney (depth layer 2)
  ctx.fillStyle = '#03111b';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + 56);
  ctx.lineTo(cx - 76 + pxOff, cy + 44);
  ctx.lineTo(cx - 64 + pxOff, cy + 28);
  ctx.lineTo(cx - 52 + pxOff, cy + 48);
  ctx.lineTo(cx - 12 + pxOff, cy + 62);
  ctx.lineTo(cx + 34 + pxOff, cy + 44);
  ctx.lineTo(cx + 76 + pxOff, cy + 22);
  ctx.lineTo(cx + 102 + pxOff, cy + 50);
  ctx.lineTo(cx + r, cy + 36);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent marine snow & ballast vent bubble rush
  const surgeMult = state.ballastSurgeTimer > 0 || state.escaped ? 3.8 : 1.0;
  for (const p of MARINE_SNOW) {
    const py = ((p.y - t * p.speed * surgeMult + 135) % 270 + 270) % 270 - 135;
    const px = p.x + Math.sin(t * 1.3 + p.phase) * 6;
    const alpha = 0.26 + 0.46 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase));
    ctx.fillStyle = `rgba(122, 246, 242, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, p.r * (surgeMult > 1 ? 1.38 : 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Hidden Phosphor Ink Layer (barely visible etched hairline in amber light -> dazzling violet-cyan under UV Torch!)
  const uvOn = isUvBeamActive(state);
  const ptrDist = Math.hypot(state.pointer.x - cx, state.pointer.y - cy);
  const uvIntensity = uvOn
    ? Math.max(0.38, 1 - Math.max(0, ptrDist - 76) / 170)
    : state.uvCodeDiscovered
      ? 0.24
      : 0.09;

  ctx.save();
  ctx.strokeStyle = uvOn
    ? `rgba(186, 138, 255, ${(uvIntensity * 0.78).toFixed(2)})`
    : `rgba(175, 222, 236, ${uvIntensity.toFixed(2)})`;
  ctx.lineWidth = uvOn ? 2.2 : 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 86, Math.PI * 0.14, Math.PI * 0.86);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphCoords = [
    [cx - 66, cy + 8],
    [cx - 22, cy + 28],
    [cx + 22, cy + 28],
    [cx + 66, cy + 8],
  ];

  if (uvOn || state.uvCodeDiscovered) {
    ctx.font = '700 11px Consolas, monospace';
    ctx.fillStyle = uvOn
      ? `rgba(222, 196, 255, ${(uvIntensity * 0.96).toFixed(2)})`
      : 'rgba(155, 212, 230, 0.34)';
    ctx.fillText('BALLAST OVERRIDE ORDER', cx, cy - 34);
  }

  UV_PHOSPHOR_SEQUENCE.forEach((glyph, idx) => {
    const [gx, gy] = glyphCoords[idx];
    ctx.save();
    if (uvOn) {
      ctx.shadowColor = '#b478ff';
      ctx.shadowBlur = 20 * uvIntensity;
      ctx.fillStyle = `rgba(232, 210, 255, ${Math.min(1, uvIntensity * 1.15).toFixed(2)})`;
      ctx.font = '900 33px "Segoe UI", sans-serif';
    } else {
      ctx.fillStyle = `rgba(182, 226, 240, ${uvIntensity.toFixed(2)})`;
      ctx.font = '700 24px "Segoe UI", sans-serif';
    }
    ctx.fillText(glyph, gx, gy);

    if (uvOn) {
      ctx.shadowBlur = 6;
      ctx.font = '800 10.5px Consolas, monospace';
      ctx.fillStyle = `rgba(130, 248, 238, ${uvIntensity.toFixed(2)})`;
      ctx.fillText(`${idx + 1}`, gx, gy + 26);
    }
    ctx.restore();
  });
  ctx.restore();

  // Thick curved glass glare + tiny condensation beads along lower arc
  const spec = ctx.createLinearGradient(cx - r, cy - r, cx + 32, cy + 10);
  spec.addColorStop(0, 'rgba(225, 250, 255, 0.25)');
  spec.addColorStop(0.42, 'rgba(180, 235, 250, 0.06)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(cx - 28, cy - 30, r * 0.84, 0, Math.PI * 2);
  ctx.fill();

  for (const [dx, dy, dr] of [[-58, 72, 2.2], [-22, 92, 1.8], [44, 84, 2.4], [76, 56, 1.7]]) {
    ctx.fillStyle = 'rgba(190, 240, 250, 0.38)';
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore(); // end porthole clip

  // 16 heavy hex flange bolts around brass bezel
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    drawRivet(ctx, cx + Math.cos(a) * (r + 14), cy + Math.sin(a) * (r + 14), 3.8);
  }

  // Engraved brass bulkhead nameplate
  drawRoundedRect(ctx, cx - 78, cy + r + 3, 156, 21, 3);
  ctx.fillStyle = '#2d200e';
  ctx.fill();
  ctx.strokeStyle = '#d4a95a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f5dea6';
  ctx.font = '800 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BOW VIEWPORT · -3,480m', cx, cy + r + 16);
  ctx.restore();
}

function drawTrenchChart(ctx, state, textures) {
  const x = 58;
  const y = 62;
  const w = 240;
  const h = 138;

  ctx.save();
  // Soft curled corner cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 6);
  ctx.lineTo(x + w + 5, y + 6);
  ctx.lineTo(x + w + 2, y + h + 8);
  ctx.lineTo(x + 5, y + h + 6);
  ctx.closePath();
  ctx.fill();

  // Aged parchment sheet
  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, '#e5dabf');
  paper.addColorStop(0.65, '#d1c29d');
  paper.addColorStop(1, '#bda980');
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);

  if (textures?.parchmentPattern) {
    ctx.fillStyle = textures.parchmentPattern;
    ctx.fillRect(x, y, w, h);
  }

  ctx.strokeStyle = '#685231';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // Delicate bathymetry contours + miniature compass rose
  ctx.strokeStyle = 'rgba(24, 72, 96, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 38 + i * 24);
    ctx.bezierCurveTo(x + 76, y + 22 + i * 18, x + 158, y + 64 + i * 14, x + w - 8, y + 34 + i * 20);
    ctx.stroke();
  }
  // Tiny nautical compass rose at top-right of chart
  ctx.save();
  ctx.translate(x + w - 22, y + 16);
  ctx.strokeStyle = 'rgba(32, 62, 82, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.moveTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.moveTo(0, -9);
  ctx.lineTo(0, 9);
  ctx.stroke();
  ctx.restore();

  // Chart heading
  ctx.fillStyle = '#182936';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HADAL TRENCH CHART', x + 12, y + 20);

  ctx.strokeStyle = '#6b5635';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 26);
  ctx.lineTo(x + w - 34, y + 26);
  ctx.stroke();

  // High-contrast plain-sight cipher tiles
  CHART_STATIONS.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = x + 12 + col * 110;
    const by = y + 36 + row * 46;

    drawRoundedRect(ctx, bx, by, 102, 38, 4);
    ctx.fillStyle = 'rgba(20, 42, 58, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 62, 82, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#0e3247';
    ctx.font = '900 20px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.symbol, bx + 22, by + 26);

    ctx.fillStyle = '#7b2615';
    ctx.font = '900 21px Consolas, monospace';
    ctx.fillText(`=${st.digit}`, bx + 68, by + 26);
  });

  // Subtle UV secret margin note when UV Torch sweeps near the chart!
  if (isUvBeamActive(state)) {
    const d = Math.hypot(state.pointer.x - (x + w / 2), state.pointer.y - (y + h / 2));
    if (d < 175) {
      ctx.save();
      ctx.fillStyle = 'rgba(130, 62, 235, 0.9)';
      ctx.font = '800 9.5px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('365nm → SWEEP BOW GLASS', x + w / 2, y + h - 5);
      ctx.restore();
    }
  }

  // 4 gleaming brass thumbtacks
  for (const [tx, ty] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    ctx.fillStyle = '#5a3e16';
    ctx.beginPath();
    ctx.arc(tx + 1, ty + 1, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c16f';
    ctx.beginPath();
    ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAnalogGauge(ctx, cx, cy, r, title, tag, value, maxVal, dangerFrom, accentColor, misted) {
  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 3, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Machined brass bezel
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#e5bf70');
  rim.addColorStop(0.45, '#7c5c28');
  rim.addColorStop(1, '#c39749');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Recessed cream-dark gauge face
  const face = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, r);
  face.addColorStop(0, '#1a2733');
  face.addColorStop(1, '#0b1218');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Danger arc
  const startA = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  ctx.strokeStyle = 'rgba(226, 76, 59, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, startA + (dangerFrom / maxVal) * sweep, startA + sweep);
  ctx.stroke();

  // Crisp tick marks
  for (let i = 0; i <= maxVal; i++) {
    const a = startA + (i / maxVal) * sweep;
    const inner = i % 3 === 0 ? r - 11 : r - 7;
    ctx.strokeStyle = i % 3 === 0 ? '#ead092' : '#6c859c';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.stroke();
  }

  // Digital/engraved numeral & tag
  ctx.fillStyle = accentColor;
  ctx.font = '900 18px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(value)), cx, cy + 20);

  ctx.fillStyle = '#9db7cd';
  ctx.font = '700 8.5px Consolas, monospace';
  ctx.fillText(tag, cx, cy - 11);

  // Needle
  const needleA = startA + (Math.min(maxVal, Math.max(0, value)) / maxVal) * sweep;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(needleA) * 7, cy - Math.sin(needleA) * 7);
  ctx.lineTo(cx + Math.cos(needleA) * (r - 10), cy + Math.sin(needleA) * (r - 10));
  ctx.stroke();

  ctx.fillStyle = '#e8c474';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
  ctx.fill();

  // Curved glass glint (plus light condensation mist until steam valve vented!)
  ctx.fillStyle = misted ? 'rgba(180, 216, 228, 0.14)' : 'rgba(220, 246, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 10, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Label below gauge
  ctx.fillStyle = '#ead8b4';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.fillText(title, cx, cy + r + 18);
  ctx.restore();
}

function drawGaugeCluster(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  drawRoundedRect(ctx, 64, 228, 240, 108, 6);
  ctx.fill();

  drawRoundedRect(ctx, 60, 224, 240, 108, 6);
  const plate = ctx.createLinearGradient(60, 224, 300, 332);
  plate.addColorStop(0, '#1f2d3b');
  plate.addColorStop(1, '#101922');
  ctx.fillStyle = plate;
  ctx.fill();
  ctx.strokeStyle = '#485f76';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawRivet(ctx, 68, 232, 2.3);
  drawRivet(ctx, 292, 232, 2.3);
  drawRivet(ctx, 68, 324, 2.3);
  drawRivet(ctx, 292, 324, 2.3);

  const misted = !state.steamVented;
  drawAnalogGauge(ctx, 122, 272, 34, 'OUTER ◎ AZIMUTH', 'AZIM', 3, 12, 10, '#f3b24c', misted);
  drawAnalogGauge(
    ctx,
    238,
    272,
    34,
    'INNER ● BALLAST',
    'BAR',
    state.ballastBar,
    12,
    8,
    state.lock2Open ? '#33e3c6' : '#ef5b4a',
    misted
  );
  ctx.restore();
}

function drawSpecimenLocker(ctx, state) {
  const x = 74;
  const y = 350;
  const w = 222;
  const h = 170;

  ctx.save();
  // Cast wall shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(x + 6, y + 8, w, h);

  // Heavy outer steel housing
  drawRoundedRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = '#182430';
  ctx.fill();
  ctx.strokeStyle = state.lock1Open ? '#33e3c6' : '#587086';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Header strip & Lock I jewel LED
  ctx.fillStyle = '#0d151e';
  ctx.fillRect(x + 3, y + 3, w - 6, 26);
  ctx.fillStyle = state.lock1Open ? '#33e3c6' : '#e24c3b';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 11;
  ctx.beginPath();
  ctx.arc(x + 18, y + 16, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#edf5fb';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock1Open ? 'LOCK I · UNLOCKED' : 'LOCK I · SPECIMEN LOCKER', x + 31, y + 20);

  // Always draw recessed cabinet interior behind door
  ctx.fillStyle = '#091119';
  ctx.fillRect(x + 10, y + 34, w - 20, h - 44);

  if (state.lock1Open) {
    // Warm interior cabinet bulb glow + shelf + preserved glowing specimen jar + physical collectible gear!
    const cabGlow = ctx.createRadialGradient(x + w * 0.5, y + 54, 6, x + w * 0.5, y + 96, 118);
    cabGlow.addColorStop(0, 'rgba(248, 188, 92, 0.28)');
    cabGlow.addColorStop(0.55, 'rgba(51, 227, 198, 0.14)');
    cabGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cabGlow;
    ctx.fillRect(x + 10, y + 34, w - 20, h - 44);

    // Metal interior shelves
    ctx.fillStyle = '#2c3f52';
    ctx.fillRect(x + 10, y + 118, w - 20, 7);
    ctx.fillStyle = '#182430';
    ctx.fillRect(x + 10, y + 125, w - 20, 3);

    // Glowing preserved deep-sea specimen jar (left corner — authentic thematic detail!)
    ctx.fillStyle = 'rgba(235, 168, 56, 0.28)';
    drawRoundedRect(ctx, x + 18, y + 66, 26, 48, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 206, 128, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#8b652d';
    ctx.fillRect(x + 21, y + 60, 20, 7);
    // Tiny glowing benthic specimen inside jar
    ctx.fillStyle = '#ffd87a';
    ctx.beginPath();
    ctx.arc(x + 31, y + 92, 5, 0, Math.PI * 2);
    ctx.fill();

    // Collectible tools sitting on the shelf until taken
    if (!state.uvTorchTaken) {
      ctx.fillStyle = '#53677d';
      drawRoundedRect(ctx, x + 56, y + 94, 44, 15, 3);
      ctx.fill();
      ctx.fillStyle = '#7e5cd6';
      ctx.fillRect(x + 96, y + 91, 12, 21);
    }
    if (!state.fuseTaken) {
      ctx.fillStyle = '#d98845';
      ctx.fillRect(x + 118, y + 94, 10, 18);
      ctx.fillRect(x + 144, y + 94, 10, 18);
      ctx.fillStyle = '#6fe2f2';
      ctx.fillRect(x + 128, y + 96, 16, 14);
    }
    if (!state.cardTaken) {
      ctx.fillStyle = '#14445f';
      ctx.fillRect(x + 164, y + 78, 36, 34);
      ctx.strokeStyle = '#54d8ee';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 164, y + 78, 36, 34);
    }

    ctx.fillStyle = state.uvTorchTaken && state.fuseTaken && state.cardTaken ? '#7596ad' : '#b2faf0';
    ctx.font = '700 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.uvTorchTaken && state.fuseTaken && state.cardTaken
        ? 'SPECIMEN BAY · GEAR COLLECTED'
        : 'CLICK TO COLLECT GEAR',
      x + w / 2,
      y + 146
    );
  }

  // Physical hinged steel cabinet door (swings outward to left when Lock I unlocked!)
  const swing = state.lockerDoorAngle; // 0 = closed, 1 = wide open left
  ctx.save();
  ctx.translate(x + 10, y + 34);
  if (swing < 0.99) {
    // Closing/closed door face
    const scaleX = Math.max(0.08, 1 - swing * 1.15);
    ctx.scale(scaleX, 1);
    const door = ctx.createLinearGradient(0, 0, w - 20, h - 44);
    door.addColorStop(0, '#2c3f52');
    door.addColorStop(0.55, '#1d2b38');
    door.addColorStop(1, '#121c26');
    ctx.fillStyle = door;
    ctx.fillRect(0, 0, w - 20, h - 44);
    ctx.strokeStyle = '#4c657c';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(0, 0, w - 20, h - 44);

    // Stamped bay stencil & shadow louvers
    ctx.fillStyle = 'rgba(227, 190, 114, 0.55)';
    ctx.font = '800 9px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BAY 04 · BIO-SPECIMEN', 14, 18);

    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#0c131b';
      ctx.fillRect(14, 28 + i * 14, 96, 6);
      ctx.fillStyle = '#3c5266';
      ctx.fillRect(14, 34 + i * 14, 96, 1.5);
    }

    // Prominent 3D Antique Brass Padlock & Steel Hasp (instantly visible at 768px!)
    const px = 152;
    const py = 64;
    ctx.fillStyle = '#465c72';
    ctx.fillRect(px - 10, py - 24, 20, 14);
    // Steel shackle
    ctx.strokeStyle = '#d3e1ec';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.arc(px, py - 7, 13, Math.PI, 0);
    ctx.stroke();

    // Sculpted brass lock body
    const lockGrad = ctx.createLinearGradient(px - 19, py - 4, px + 19, py + 32);
    lockGrad.addColorStop(0, '#fae094');
    lockGrad.addColorStop(0.45, '#c49341');
    lockGrad.addColorStop(1, '#6f4d1a');
    drawRoundedRect(ctx, px - 19, py - 4, 38, 35, 5);
    ctx.fillStyle = lockGrad;
    ctx.fill();
    ctx.strokeStyle = '#3b270b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Keyhole cutout
    ctx.fillStyle = '#181006';
    ctx.beginPath();
    ctx.arc(px, py + 9, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - 2.6, py + 11);
    ctx.lineTo(px + 2.6, py + 11);
    ctx.lineTo(px + 4.2, py + 23);
    ctx.lineTo(px - 4.2, py + 23);
    ctx.closePath();
    ctx.fill();
  } else {
    // Wide-open door edge swung out to the left in perspective!
    ctx.fillStyle = '#253647';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-24, -8);
    ctx.lineTo(-24, h - 36);
    ctx.lineTo(0, h - 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#566f87';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  // Twin brass hinges on left cabinet edge
  ctx.fillStyle = '#b48a46';
  ctx.fillRect(x + 7, y + 50, 6, 18);
  ctx.fillRect(x + 7, y + 126, 6, 18);
  ctx.restore();
}

function drawDeckGrateAndKey(ctx, state) {
  const x = 84;
  const y = 558;
  const w = 212;
  const h = 56;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = '#050a0f';
  ctx.fill();
  ctx.strokeStyle = '#32475c';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (!state.keyTaken) {
    const pulse = 0.72 + 0.28 * Math.sin(state.ambientTime * 4.2);
    ctx.save();
    ctx.translate(x + 114, y + 31);
    ctx.rotate(-0.18);
    ctx.shadowColor = `rgba(248, 208, 108, ${pulse.toFixed(2)})`;
    ctx.shadowBlur = state.grateOpened ? 16 : 7;
    ctx.strokeStyle = '#f8d682';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(-20, 0, 9.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(21, 0);
    ctx.lineTo(21, 10);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (state.grateOpened) {
    ctx.translate(x - 16, y + 12);
    ctx.rotate(-0.15);
    ctx.globalAlpha = 0.68;
  } else {
    ctx.translate(x + 6, y - 3);
    ctx.rotate(0.03);
  }
  ctx.strokeStyle = '#566d82';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(0, 0, w - 12, h - 6);
  for (let gx = 16; gx < w - 18; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h - 6);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#92adc4';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.keyTaken ? 'BILGE GRATE' : state.grateOpened ? 'BRASS KEY FOUND' : 'LOOSE DECK GRATE',
    x + w / 2,
    y + h + 15
  );
  ctx.restore();
}

function drawEscapeHatchAndDial(ctx, state) {
  const cx = 640;
  const cy = 468;
  const r = 136;
  const openAmt = state.hatchOpenProgress;

  ctx.save();
  // When hatch opens, cast radiant sunlit-turquoise escape glow out across surrounding steel cabin!
  if (openAmt > 0.05) {
    const spill = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r + 155);
    spill.addColorStop(0, `rgba(92, 248, 228, ${(0.42 * openAmt).toFixed(3)})`);
    spill.addColorStop(0.55, `rgba(34, 185, 178, ${(0.18 * openAmt).toFixed(3)})`);
    spill.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 155, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep bolted collar shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
  ctx.beginPath();
  ctx.arc(cx, cy + 9, r + 22, 0, Math.PI * 2);
  ctx.fill();

  // Heavy machined cast-iron bulkhead collar
  const collar = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  collar.addColorStop(0, '#4f657b');
  collar.addColorStop(0.45, '#1f2d3b');
  collar.addColorStop(1, '#364a5e');
  ctx.fillStyle = collar;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 17, 0, Math.PI * 2);
  ctx.fill();

  // 12 Flange bolts around outer collar
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    drawRivet(ctx, cx + Math.cos(a) * (r + 11), cy + Math.sin(a) * (r + 11), 3.4);
  }

  // Status accent ring (amber warning -> calm teal on breach)
  ctx.strokeStyle = state.lock3Open ? '#33e3c6' : '#dfa140';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.stroke();

  // Interior Emergency Ascent Pod glowing docking airlock
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.clip();

  const podGrad = ctx.createRadialGradient(cx, cy - 10, 12, cx, cy, r);
  podGrad.addColorStop(0, '#e2fffb');
  podGrad.addColorStop(0.28, '#4be6d2');
  podGrad.addColorStop(0.68, '#106478');
  podGrad.addColorStop(1, '#041d28');
  ctx.fillStyle = podGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Perspective glowing docking rings + rising sparkling bubbles
  for (let dr = 26; dr < r; dr += 24) {
    ctx.strokeStyle = 'rgba(220, 255, 252, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (openAmt > 0.05) {
    for (let i = 0; i < 28; i++) {
      const bx = cx + Math.sin(i * 1.9 + state.ambientTime * 1.5) * (r * 0.76);
      const by = cy + r - ((state.ambientTime * (45 + (i % 5) * 14) + i * 25) % (r * 2));
      ctx.fillStyle = 'rgba(232, 255, 252, 0.78)';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Heavy left-side cylindrical hydraulic hinges
  ctx.fillStyle = '#3c4f63';
  drawRoundedRect(ctx, cx - r - 14, cy - 56, 18, 32, 4);
  ctx.fill();
  drawRoundedRect(ctx, cx - r - 14, cy + 24, 18, 32, 4);
  ctx.fill();
  ctx.strokeStyle = '#6f879e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx - r - 14, cy - 56, 18, 32);
  ctx.strokeRect(cx - r - 14, cy + 24, 18, 32);

  // Heavy Circular Hatch Door (swings left in 3D perspective on hydraulic hinges!)
  ctx.save();
  ctx.translate(cx - r, cy);
  if (openAmt > 0.08) {
    // Visible machined steel door edge thickness as it swings open
    ctx.fillStyle = '#4a6075';
    ctx.beginPath();
    ctx.ellipse(openAmt * 10, 0, 12 * openAmt, r - 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.scale(Math.max(0.14, 1 - openAmt * 0.86), 1);
  ctx.translate(r, 0);

  const doorGrad = ctx.createRadialGradient(-30, -32, 12, 0, 0, r);
  doorGrad.addColorStop(0, '#3e5469');
  doorGrad.addColorStop(0.58, '#202f3e');
  doorGrad.addColorStop(1, '#0f1821');
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c758d';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 3 Sculpted Hydraulic Locking Dogs (Lock I, Lock II, Lock III)
  const dogs = [
    { angle: Math.PI * 1.12, unlocked: state.lock1Open },
    { angle: -Math.PI * 0.12, unlocked: state.lock2Open },
    { angle: Math.PI * 0.5, unlocked: state.lock3Open },
  ];
  for (const dog of dogs) {
    ctx.save();
    ctx.rotate(dog.angle);
    const retract = dog.unlocked ? 14 : 0;
    drawRoundedRect(ctx, r - 32 - retract, -12, 30, 24, 4);
    ctx.fillStyle = dog.unlocked ? '#164c48' : '#4a2623';
    ctx.fill();
    ctx.strokeStyle = dog.unlocked ? '#33e3c6' : '#e24c3b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = dog.unlocked ? '#33e3c6' : '#ff6b57';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(r - 17 - retract, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Top fixed brass alignment triangle
  ctx.fillStyle = '#fae094';
  ctx.shadowColor = 'rgba(250, 224, 148, 0.65)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(-8, -119);
  ctx.lineTo(8, -119);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Live 3-Ring Brushed-Brass Concentric Rotary Dial on Hatch Face
  const ringSpecs = [
    { radius: 88, width: 20, angle: state.dialVisualAngles[0], c1: '#ddb262', c2: '#8a6427', marker: '#f3b24c' },
    { radius: 64, width: 19, angle: state.dialVisualAngles[1], c1: '#bd9247', c2: '#6b4c1d', marker: '#33e3c6' },
    { radius: 41, width: 17, angle: state.dialVisualAngles[2], c1: '#e4bc6e', c2: '#916a2c', marker: '#ef5b4a' },
  ];
  ringSpecs.forEach((ring, rIdx) => {
    ctx.save();
    ctx.rotate(-ring.angle);
    ctx.strokeStyle = '#0c131a';
    ctx.lineWidth = ring.width + 5;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    const rGrad = ctx.createLinearGradient(-ring.radius, -ring.radius, ring.radius, ring.radius);
    rGrad.addColorStop(0, ring.c1);
    rGrad.addColorStop(0.5, ring.c2);
    rGrad.addColorStop(1, ring.c1);
    ctx.strokeStyle = rGrad;
    ctx.lineWidth = ring.width;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = i === state.dialRings[rIdx] ? '#ffffff' : 'rgba(18, 12, 4, 0.52)';
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ring.radius - ring.width * 0.42), Math.sin(a) * (ring.radius - ring.width * 0.42));
      ctx.lineTo(Math.cos(a) * (ring.radius + ring.width * 0.42), Math.sin(a) * (ring.radius + ring.width * 0.42));
      ctx.stroke();

      if (rIdx === 0 && i % 3 === 0 && i !== state.dialRings[0]) {
        ctx.save();
        ctx.translate(Math.cos(a) * ring.radius, Math.sin(a) * ring.radius);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#241808';
        ctx.font = '900 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i), 0, 0.5);
        ctx.restore();
      }
    }

    const valA = (state.dialRings[rIdx] / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = ring.marker;
    ctx.shadowColor = ring.marker;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(Math.cos(valA) * ring.radius, Math.sin(valA) * ring.radius, 4.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Central machined hub
  const hub = ctx.createRadialGradient(-8, -8, 3, 0, 0, 30);
  hub.addColorStop(0, '#2a3c4e');
  hub.addColorStop(1, '#0e1720');
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c474';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = state.lock3Open ? '#33e3c6' : '#f7dfa2';
  ctx.font = '800 13px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.lock3Open ? 'OPEN' : `${state.dialRings[0]}-${state.dialRings[1]}-${state.dialRings[2]}`,
    0,
    1
  );
  ctx.restore();

  // Hatch brass title plaque
  drawRoundedRect(ctx, cx - 96, cy + r - 2, 192, 22, 4);
  ctx.fillStyle = '#0f1922';
  ctx.fill();
  ctx.strokeStyle = state.lock3Open ? '#33e3c6' : '#d4a95a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.lock3Open ? '#95f9e9' : '#f5dea6';
  ctx.font = '800 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.lock3Open ? 'ESCAPE HATCH BREACHED' : 'LOCK III · 3-RING HATCH DIAL',
    cx,
    cy + r + 13
  );
  ctx.restore();
}

function drawSonarConsole(ctx, state) {
  const x = 946;
  const y = 68;
  const w = 274;
  const h = 154;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.fillRect(x + 6, y + 7, w, h);

  drawRoundedRect(ctx, x, y, w, h, 7);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#223140');
  body.addColorStop(1, '#111a24');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#33e3c6' : '#536b82';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  drawRivet(ctx, x + 9, y + 9, 2.2);
  drawRivet(ctx, x + w - 9, y + 9, 2.2);

  ctx.fillStyle = '#ebf3fa';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HYDROPHONE SONAR CRT', x + 20, y + 21);

  // Recessed CRT Glass Monitor
  const sx = x + 15;
  const sy = y + 31;
  const sw = 168;
  const sh = 110;
  drawRoundedRect(ctx, sx, sy, sw, sh, 7);
  ctx.fillStyle = state.fuseInstalled ? '#051d1e' : '#091016';
  ctx.fill();
  ctx.strokeStyle = '#3b5469';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rcx = sx + 60;
  const rcy = sy + 52;
  const rr = 41;

  if (state.fuseInstalled) {
    // CRT phosphor radar wedge behind sweep arm
    const sweepA = (state.ambientTime * 1.9) % (Math.PI * 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
    ctx.clip();
    for (let k = 0; k < 8; k++) {
      const a0 = sweepA - k * 0.085;
      const a1 = a0 - 0.095;
      ctx.fillStyle = `rgba(51, 227, 198, ${(0.22 * (1 - k / 8)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rcx, rcy);
      ctx.arc(rcx, rcy, rr, a1, a0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Concentric range rings & crosshair
    ctx.strokeStyle = 'rgba(51, 227, 198, 0.3)';
    ctx.lineWidth = 1;
    for (const cr of [15, 28, 41]) {
      ctx.beginPath();
      ctx.arc(rcx, rcy, cr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(rcx - rr, rcy);
    ctx.lineTo(rcx + rr, rcy);
    ctx.moveTo(rcx, rcy - rr);
    ctx.lineTo(rcx, rcy + rr);
    ctx.stroke();

    // Bright sweep ray
    ctx.strokeStyle = '#6cf7e2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(sweepA) * rr, rcy + Math.sin(sweepA) * rr);
    ctx.stroke();

    // Sector 8 bearing blip (240 deg)
    const bA = (8 / 12) * Math.PI * 2 - Math.PI / 2;
    const pulse = 0.65 + 0.35 * Math.sin(state.ambientTime * 5);
    ctx.fillStyle = `rgba(128, 255, 234, ${pulse.toFixed(2)})`;
    ctx.shadowColor = '#33e3c6';
    ctx.shadowBlur = 13;
    ctx.beginPath();
    ctx.arc(rcx + Math.cos(bA) * 29, rcy + Math.sin(bA) * 29, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Live oscilloscope carrier wave strip at bottom-right of CRT
    ctx.strokeStyle = 'rgba(72, 240, 214, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let wx = 0; wx <= 48; wx += 3) {
      const wy = sy + 94 + Math.sin(wx * 0.45 + state.ambientTime * 7) * 5;
      if (wx === 0) ctx.moveTo(sx + 112 + wx, wy);
      else ctx.lineTo(sx + 112 + wx, wy);
    }
    ctx.stroke();

    // Crisp Sector 8 readout
    ctx.fillStyle = '#97faf0';
    ctx.font = '800 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MID ◉', sx + 136, sy + 36);
    ctx.font = '900 30px Consolas, monospace';
    ctx.fillStyle = '#33e3c6';
    ctx.fillText('8', sx + 136, sy + 70);
  } else {
    ctx.fillStyle = '#8b413b';
    ctx.font = '800 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', sx + sw / 2, sy + 49);
    ctx.fillStyle = '#d4874b';
    ctx.font = '700 10px Consolas, monospace';
    ctx.fillText('30A FUSE OPEN', sx + sw / 2, sy + 69);
  }

  // Subtle CRT glass scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let ly = sy + 3; ly < sy + sh - 2; ly += 4) {
    ctx.fillRect(sx + 2, ly, sw - 4, 1);
  }

  // Right Fuse Socket Bay
  const fx = x + 196;
  const fy = y + 35;
  drawRoundedRect(ctx, fx, fy, 64, 102, 5);
  ctx.fillStyle = '#0b131b';
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#33e3c6' : '#cf8344';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#d3e1ee';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('30A BAY', fx + 32, fy + 16);

  ctx.fillStyle = '#b48a46';
  ctx.fillRect(fx + 22, fy + 26, 20, 9);
  ctx.fillRect(fx + 22, fy + 76, 20, 9);

  if (state.fuseInstalled) {
    ctx.fillStyle = '#de8c47';
    ctx.fillRect(fx + 24, fy + 33, 16, 12);
    ctx.fillRect(fx + 24, fy + 66, 16, 12);
    ctx.fillStyle = '#60ecd8';
    ctx.fillRect(fx + 26, fy + 45, 12, 21);
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx + 32, fy + 45);
    ctx.lineTo(fx + 32, fy + 66);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(243, 154, 54, 0.58)';
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(fx + 25, fy + 38, 14, 34);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawWallKeypad(ctx, state) {
  const x = 968;
  const y = 252;
  const w = 234;
  const h = 172;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.fillRect(x + 6, y + 7, w, h);

  // Heavy bolted brushed aluminum wall housing
  drawRoundedRect(ctx, x, y, w, h, 8);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#2e4054');
  body.addColorStop(1, '#141f2b');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = state.lock2Open ? '#33e3c6' : '#637c94';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Lock II LED jewel + heading
  ctx.fillStyle = state.lock2Open ? '#33e3c6' : '#e24c3b';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 11;
  ctx.beginPath();
  ctx.arc(x + 18, y + 18, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#eff6fc';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock2Open ? 'LOCK II · CLEARED' : 'LOCK II · BALLAST KEYPAD', x + 30, y + 22);

  // Recessed glass-fronted amber/teal LCD
  drawRoundedRect(ctx, x + 14, y + 32, w - 28, 30, 4);
  ctx.fillStyle = '#061015';
  ctx.fill();
  ctx.strokeStyle = '#3f586c';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const shown = state.lock2Open
    ? '4 7 9 2'
    : state.keypadInput.padEnd(4, '_').split('').join(' ');
  ctx.fillStyle = state.lock2Open ? '#33e3c6' : '#f5a13d';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 8;
  ctx.font = '900 18px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(shown, x + w / 2, y + 53);
  ctx.shadowBlur = 0;

  // Sculpted 3x4 tactile beveled metallic keycaps
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  const gx0 = x + 18;
  const gy0 = y + 70;
  const bw = 60;
  const bh = 20;
  keys.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const kx = gx0 + col * 69;
    const ky = gy0 + row * 24;
    // Keycap bottom shadow ledge
    drawRoundedRect(ctx, kx, ky + 2, bw, bh, 3);
    ctx.fillStyle = '#0a1017';
    ctx.fill();

    drawRoundedRect(ctx, kx, ky, bw, bh, 3);
    ctx.fillStyle = k === 'OK' ? '#17524a' : k === 'C' ? '#522626' : '#354a5f';
    ctx.fill();
    ctx.strokeStyle = '#637c95';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#eef5fc';
    ctx.font = '800 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(k, kx + bw / 2, ky + 14);
  });
  ctx.restore();
}

function drawEngineerDeskAndLogbook(ctx, textures) {
  const x = 946;
  const y = 456;
  const w = 276;
  const h = 150;

  ctx.save();
  // Cast floor shadow under desk
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x + 8, y + 48, w, h - 42);

  // Heavy riveted iron desk top & angled front panel
  const deskTop = ctx.createLinearGradient(x, y + 36, x, y + h);
  deskTop.addColorStop(0, '#36495c');
  deskTop.addColorStop(0.24, '#1f2d3b');
  deskTop.addColorStop(1, '#0d151e');
  drawRoundedRect(ctx, x, y + 40, w, h - 40, 5);
  ctx.fillStyle = deskTop;
  ctx.fill();
  ctx.strokeStyle = '#526a82';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warm tungsten pool from articulated brass gooseneck lamp
  const lampGlow = ctx.createRadialGradient(x + 128, y + 84, 8, x + 128, y + 84, 136);
  lampGlow.addColorStop(0, 'rgba(255, 202, 108, 0.42)');
  lampGlow.addColorStop(0.55, 'rgba(243, 154, 54, 0.14)');
  lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(x - 10, y - 10, w + 20, h + 18);

  // Articulated Brass Banker's Lamp
  ctx.fillStyle = '#6c4d22';
  ctx.beginPath();
  ctx.ellipse(x + 244, y + 86, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c89b4d';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(x + 244, y + 84);
  ctx.quadraticCurveTo(x + 252, y + 18, x + 206, y + 30);
  ctx.stroke();
  ctx.fillStyle = '#926b2d';
  ctx.beginPath();
  ctx.ellipse(x + 202, y + 34, 19, 9.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0b3';
  ctx.shadowColor = '#ffb84d';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x + 196, y + 39, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Enamel coffee mug on right side of desk
  ctx.fillStyle = '#254252';
  drawRoundedRect(ctx, x + 198, y + 96, 22, 24, 3);
  ctx.fill();
  ctx.strokeStyle = '#91b4c8';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 221, y + 108, 6, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Brass divider calipers resting beside mug
  ctx.strokeStyle = '#d4a652';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 232, y + 106);
  ctx.lineTo(x + 250, y + 126);
  ctx.moveTo(x + 232, y + 106);
  ctx.lineTo(x + 260, y + 116);
  ctx.stroke();

  // Open Stitched Leather Dive Logbook (left-center of desk)
  const bx = x + 24;
  const by = y + 52;
  ctx.fillStyle = '#382716';
  drawRoundedRect(ctx, bx - 6, by - 5, 164, 84, 3);
  ctx.fill();
  ctx.fillStyle = '#ece2c8';
  ctx.fillRect(bx, by, 74, 74);
  ctx.fillStyle = '#dfd3b5';
  ctx.fillRect(bx + 78, by, 74, 74);
  if (textures?.parchmentPattern) {
    ctx.fillStyle = textures.parchmentPattern;
    ctx.fillRect(bx, by, 152, 74);
  }
  // Center binding crease shadow
  ctx.fillStyle = 'rgba(40, 26, 12, 0.35)';
  ctx.fillRect(bx + 73, by, 6, 74);

  ctx.fillStyle = '#222d36';
  ctx.font = '800 9px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DIVE LOG', bx + 8, by + 16);
  ctx.fillText('OVERRIDE', bx + 86, by + 16);

  ctx.strokeStyle = '#53606b';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    ctx.moveTo(bx + 8, by + 28 + row * 11);
    ctx.lineTo(bx + 66, by + 28 + row * 11);
    ctx.moveTo(bx + 86, by + 28 + row * 11);
    ctx.lineTo(bx + 144, by + 28 + row * 11);
    ctx.stroke();
  }
  ctx.strokeStyle = '#b43d2c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by + 40);
  ctx.lineTo(bx + 60, by + 40);
  ctx.stroke();

  ctx.fillStyle = '#dfd0af';
  ctx.font = '700 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText("ENGINEER'S DIVE LOGBOOK", x + 104, y + 144);
  ctx.restore();
}

function drawAtmosphereAndParticles(ctx, state) {
  const t = state.ambientTime;
  // Floating golden dust motes drifting through the overhead tungsten light cone
  for (const d of CABIN_DUST) {
    const x = ((d.x + t * d.vx) % W + W) % W;
    const y = ((d.y + t * d.vy) % 540 + 540) % 540;
    const distCenter = Math.abs(x - 640);
    const beamFactor = Math.max(0.15, 1 - distCenter / 460);
    const alpha = beamFactor * (0.14 + 0.14 * Math.sin(t * 1.9 + d.phase));
    ctx.fillStyle = `rgba(255, 224, 158, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated pressurized steam puffs from the left relief valve
  for (const sp of state.steamParticles) {
    const k = sp.age / sp.maxAge;
    ctx.save();
    ctx.fillStyle = `rgba(218, 240, 248, ${(0.38 * (1 - k)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r * (1 + k * 2.1), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHotspotHighlights(ctx, state, hotspots) {
  const activeId = state.hoveredHotspotId;
  const focusHotspot =
    state.focusedHotspotIndex >= 0 ? hotspots[state.focusedHotspotIndex] : null;

  for (const h of hotspots) {
    const isHover = h.id === activeId;
    const isFocus = focusHotspot && focusHotspot.id === h.id;
    if (!isHover && !isFocus) continue;

    ctx.save();
    ctx.strokeStyle = isHover ? 'rgba(246, 202, 112, 0.92)' : 'rgba(51, 227, 198, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 14;
    if (h.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(h.cx, h.cy, h.r + 5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      drawRoundedRect(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 8);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawUvSpotlightOverlay(ctx, state) {
  if (!isUvBeamActive(state)) return;
  const px = state.pointer.x;
  const py = state.pointer.y;

  ctx.save();
  const cone = ctx.createRadialGradient(px, py, 16, px, py, 198);
  cone.addColorStop(0, 'rgba(174, 120, 255, 0.36)');
  cone.addColorStop(0.55, 'rgba(116, 66, 225, 0.17)');
  cone.addColorStop(1, 'rgba(24, 14, 52, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(px, py, 198, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(202, 160, 255, 0.68)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(px, py, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTransientEffects(ctx, state) {
  for (const p of state.pulseEffects) {
    const k = p.age / p.maxAge;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.lineWidth = 3 * (1 - k * 0.5);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12 + k * 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const f of state.flyingPickups) {
    const k = f.progress;
    const ease = 1 - Math.pow(1 - k, 3);
    const x = f.startX + (f.targetX - f.startX) * ease;
    const y = f.startY + (f.targetY - f.startY) * ease - Math.sin(k * Math.PI) * 90;
    ctx.save();
    ctx.fillStyle = '#f8d27c';
    ctx.shadowColor = '#f8d27c';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x, y, 10 * (1 - k * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderCabinRoom(ctx, state, hotspots, textures) {
  ctx.clearRect(0, 0, W, H);
  drawHullArchitecture(ctx, state, textures);
  drawCopperConduits(ctx, state);
  drawSteamPipeAndValve(ctx, state);
  drawBowPorthole(ctx, state);
  drawTrenchChart(ctx, state, textures);
  drawGaugeCluster(ctx, state);
  drawSpecimenLocker(ctx, state);
  drawDeckGrateAndKey(ctx, state);
  drawEscapeHatchAndDial(ctx, state);
  drawSonarConsole(ctx, state);
  drawWallKeypad(ctx, state);
  drawEngineerDeskAndLogbook(ctx, textures);
  drawCeilingLampAndBeacon(ctx, state);
  drawAtmosphereAndParticles(ctx, state);
  drawHotspotHighlights(ctx, state, hotspots);
  drawUvSpotlightOverlay(ctx, state);
  drawTransientEffects(ctx, state);

  // Subtle moody vignette framing the cylindrical bathysphere chamber
  const vig = ctx.createRadialGradient(W / 2, H / 2, 330, W / 2, H / 2, 770);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 5, 9, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
