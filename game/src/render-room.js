// Layered HTML5 Canvas2D renderer for Pressure Lock: Nereid-4.
// Paints the single-room abyssal bathysphere cabin: bioluminescent trench porthole, riveted steel hull,
// amber vs. abyssal-teal lighting, conduits connecting all 3 locks, live gauges, sonar, UV beam, and escape breach.

import { CHART_STATIONS, UV_PHOSPHOR_SEQUENCE } from './puzzles.js';
import { isUvBeamActive } from './state.js';

const W = 1280;
const H = 640;

// Deterministic marine snow & bubble field
const MARINE_PARTICLES = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 97 + 23) % 280) - 140,
  y: ((i * 53 + 11) % 280) - 140,
  r: 0.9 + (i % 4) * 0.65,
  speed: 6 + (i % 5) * 4.5,
  phase: i * 0.73,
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
  ctx.fillStyle = '#0c131a';
  ctx.beginPath();
  ctx.arc(x + 1, y + 1.2, radius, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - 1, y - 1, 0.4, x, y, radius);
  g.addColorStop(0, '#72899e');
  g.addColorStop(0.65, '#3b4e60');
  g.addColorStop(1, '#1c2733');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHullArchitecture(ctx, state) {
  const t = state.ambientTime;

  // Cylindrical iron bulkhead backdrop
  const bg = ctx.createRadialGradient(640, 260, 120, 640, 320, 760);
  bg.addColorStop(0, '#213140');
  bg.addColorStop(0.55, '#14202c');
  bg.addColorStop(1, '#091018');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle curved hull ribs & vertical panel seams
  ctx.strokeStyle = 'rgba(8, 13, 19, 0.75)';
  ctx.lineWidth = 3;
  for (const x of [342, 916]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + (x < 640 ? -18 : 18), H * 0.5, x, H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(130, 165, 195, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, 0);
    ctx.quadraticCurveTo(x + (x < 640 ? -16 : 20), H * 0.5, x + 2, H);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(8, 13, 19, 0.75)';
    ctx.lineWidth = 3;
  }

  // Overhead curved pressure arch
  ctx.save();
  ctx.strokeStyle = '#0d151e';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(-20, 56);
  ctx.quadraticCurveTo(640, -24, 1300, 56);
  ctx.stroke();

  ctx.strokeStyle = '#2d4053';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(-20, 54);
  ctx.quadraticCurveTo(640, -26, 1300, 54);
  ctx.stroke();
  ctx.restore();

  // Rivets along bulkhead arches and vertical seams
  for (let i = 0; i < 16; i++) {
    const rx = 44 + i * 79;
    const ry = 22 + Math.pow((rx - 640) / 640, 2) * 28;
    drawRivet(ctx, rx, ry, 3.2);
  }
  for (let y = 84; y < 560; y += 54) {
    drawRivet(ctx, 22, y, 3);
    drawRivet(ctx, 332, y, 2.8);
    drawRivet(ctx, 926, y, 2.8);
    drawRivet(ctx, 1258, y, 3);
  }

  // Steel catwalk deck floor (bottom strip)
  const deckY = 556;
  const floorGrad = ctx.createLinearGradient(0, deckY, 0, H);
  floorGrad.addColorStop(0, '#1f2c38');
  floorGrad.addColorStop(0.25, '#131d27');
  floorGrad.addColorStop(1, '#090f15');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, deckY, W, H - deckY);

  // Perspective deck tread lines
  ctx.strokeStyle = 'rgba(130, 165, 190, 0.12)';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 76, deckY);
    ctx.lineTo(640 + i * 110, H);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3c5166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, deckY);
  ctx.lineTo(W, deckY);
  ctx.stroke();

  // Vertical brass/copper steam pipe on far left
  const pipeGrad = ctx.createLinearGradient(28, 0, 52, 0);
  pipeGrad.addColorStop(0, '#46331a');
  pipeGrad.addColorStop(0.45, '#b68944');
  pipeGrad.addColorStop(0.75, '#7c5a29');
  pipeGrad.addColorStop(1, '#312210');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(30, 42, 18, 520);
  for (const fy of [140, 290, 445]) {
    ctx.fillStyle = '#8b6630';
    ctx.fillRect(25, fy, 28, 12);
    ctx.strokeStyle = '#24180a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(25, fy, 28, 12);
  }

  // Subtle amber emergency overhead sconce glow (swaying gently)
  const sway = Math.sin(t * 1.15) * 10;
  const lampCone = ctx.createRadialGradient(640 + sway, 24, 10, 640 + sway * 1.6, 280, 480);
  lampCone.addColorStop(0, state.escaped ? 'rgba(92, 245, 222, 0.22)' : 'rgba(248, 160, 64, 0.20)');
  lampCone.addColorStop(0.45, state.escaped ? 'rgba(42, 190, 178, 0.08)' : 'rgba(220, 124, 40, 0.07)');
  lampCone.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lampCone;
  ctx.fillRect(0, 0, W, H);
}

function drawCopperConduits(ctx, state) {
  // Visible conduits linking Lock I (Locker), Lock II (Keypad), and Sonar directly into Lock III (Escape Hatch)
  function pipePath(points, lit, color) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Outer dark shadow
    ctx.strokeStyle = '#090f15';
    ctx.lineWidth = 13;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // Copper body
    ctx.strokeStyle = lit ? '#408580' : '#6c4d26';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Highlight & status flow
    ctx.strokeStyle = lit ? color : '#aa7c3e';
    ctx.lineWidth = lit ? 3.2 : 2;
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
    }
    ctx.stroke();
    ctx.restore();
  }

  // Conduit 1: Specimen Locker (Lock I) -> Escape Hatch Left Dog
  pipePath(
    [
      [296, 424],
      [392, 424],
      [444, 444],
      [505, 444],
    ],
    state.lock1Open,
    '#33e3c6'
  );

  // Conduit 2: Ballast Keypad (Lock II) -> Escape Hatch Right Dog
  pipePath(
    [
      [968, 344],
      [884, 344],
      [836, 444],
      [775, 444],
    ],
    state.lock2Open,
    '#33e3c6'
  );

  // Conduit 3: Sonar Console -> Escape Hatch Upper Relay
  pipePath(
    [
      [946, 178],
      [874, 178],
      [828, 355],
      [756, 392],
    ],
    state.fuseInstalled,
    '#4de7c9'
  );

  // Conduit 4: Ballast Keypad -> Left Hull Ballast Gauge (visually ties Lock II to Gauge II!)
  pipePath(
    [
      [300, 294],
      [352, 294],
      [398, 326],
      [882, 326],
      [966, 304],
    ],
    state.lock2Open,
    '#33e3c6'
  );
}

function drawBowPorthole(ctx, state) {
  const cx = 640;
  const cy = 174;
  const r = 122;
  const t = state.ambientTime;

  ctx.save();
  // Deep recessed shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.beginPath();
  ctx.arc(cx, cy + 6, r + 24, 0, Math.PI * 2);
  ctx.fill();

  // Heavy outer brass bezel
  const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezelGrad.addColorStop(0, '#c89e54');
  bezelGrad.addColorStop(0.35, '#7e5d2a');
  bezelGrad.addColorStop(0.7, '#4c381b');
  bezelGrad.addColorStop(1, '#a77e3d');
  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 20, 0, Math.PI * 2);
  ctx.fill();

  // Inner dark iron flange
  ctx.fillStyle = '#182430';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Clip interior deep ocean viewport
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Abyssal trench depth gradient
  const seaGrad = ctx.createRadialGradient(cx, cy - 30, 12, cx, cy, r + 10);
  seaGrad.addColorStop(0, state.escaped ? '#228799' : '#0f495e');
  seaGrad.addColorStop(0.55, state.escaped ? '#125368' : '#072738');
  seaGrad.addColorStop(1, '#020c14');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Volumetric exterior floodlight shafts
  const beamShift = Math.sin(t * 0.45) * 14;
  const beam = ctx.createLinearGradient(cx - 50, cy - r, cx + 30 + beamShift, cy + r);
  beam.addColorStop(0, 'rgba(92, 232, 240, 0.22)');
  beam.addColorStop(0.6, 'rgba(42, 165, 195, 0.08)');
  beam.addColorStop(1, 'rgba(4, 24, 36, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 55, cy - r);
  ctx.lineTo(cx + 15, cy - r);
  ctx.lineTo(cx + 95 + beamShift, cy + r);
  ctx.lineTo(cx - 85 + beamShift, cy + r);
  ctx.closePath();
  ctx.fill();

  // Distant craggy abyssal ridge & hydrothermal silhouette
  ctx.fillStyle = '#04141f';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + 52);
  ctx.lineTo(cx - 72, cy + 28);
  ctx.lineTo(cx - 32, cy + 56);
  ctx.lineTo(cx + 26, cy + 36);
  ctx.lineTo(cx + 68, cy + 12);
  ctx.lineTo(cx + 96, cy + 44);
  ctx.lineTo(cx + r, cy + 30);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent marine snow & ballast vent surge bubbles
  const surgeMult = state.ballastSurgeTimer > 0 || state.escaped ? 3.8 : 1.0;
  for (const p of MARINE_PARTICLES) {
    const py = ((p.y - t * p.speed * surgeMult + 140) % 280 + 280) % 280 - 140;
    const px = p.x + Math.sin(t * 1.3 + p.phase) * 6;
    const alpha = 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase));
    ctx.fillStyle = `rgba(116, 245, 240, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, p.r * (surgeMult > 1 ? 1.35 : 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Faintly etched hairline glass marks in normal light; blazing violet-cyan under UV beam!
  const uvOn = isUvBeamActive(state);
  const dxPtr = state.pointer.x - cx;
  const dyPtr = state.pointer.y - cy;
  const ptrDist = Math.hypot(dxPtr, dyPtr);
  const uvIntensity = uvOn
    ? Math.max(0.35, 1 - Math.max(0, ptrDist - 70) / 170)
    : state.uvCodeDiscovered
      ? 0.24
      : 0.08;

  // Phosphor calibration arc & 4 hidden glyphs (◆ ▲ ■ ●)
  ctx.save();
  ctx.strokeStyle = uvOn
    ? `rgba(178, 130, 255, ${(uvIntensity * 0.72).toFixed(2)})`
    : `rgba(175, 220, 232, ${uvIntensity.toFixed(2)})`;
  ctx.lineWidth = uvOn ? 2.2 : 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 86, Math.PI * 0.14, Math.PI * 0.86);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphPositions = [
    [cx - 66, cy + 8],
    [cx - 22, cy + 28],
    [cx + 22, cy + 28],
    [cx + 66, cy + 8],
  ];

  if (uvOn || state.uvCodeDiscovered) {
    ctx.font = '700 11px Consolas, monospace';
    ctx.fillStyle = uvOn
      ? `rgba(216, 186, 255, ${(uvIntensity * 0.95).toFixed(2)})`
      : 'rgba(155, 210, 230, 0.32)';
    ctx.fillText('BALLAST OVERRIDE ORDER', cx, cy - 34);
  }

  UV_PHOSPHOR_SEQUENCE.forEach((glyph, idx) => {
    const [gx, gy] = glyphPositions[idx];
    ctx.save();
    if (uvOn) {
      ctx.shadowColor = '#b478ff';
      ctx.shadowBlur = 18 * uvIntensity;
      ctx.fillStyle = `rgba(225, 200, 255, ${Math.min(1, uvIntensity * 1.15).toFixed(2)})`;
      ctx.font = '900 32px "Segoe UI", sans-serif';
    } else {
      ctx.fillStyle = `rgba(182, 224, 238, ${uvIntensity.toFixed(2)})`;
      ctx.font = '700 24px "Segoe UI", sans-serif';
    }
    ctx.fillText(glyph, gx, gy);

    if (uvOn) {
      ctx.shadowBlur = 6;
      ctx.font = '700 10px Consolas, monospace';
      ctx.fillStyle = `rgba(130, 245, 235, ${uvIntensity.toFixed(2)})`;
      ctx.fillText(`${idx + 1}`, gx, gy + 26);
    }
    ctx.restore();
  });
  ctx.restore();

  // Curved thick glass specular reflection arc
  const spec = ctx.createLinearGradient(cx - r, cy - r, cx + 30, cy);
  spec.addColorStop(0, 'rgba(220, 248, 255, 0.24)');
  spec.addColorStop(0.45, 'rgba(180, 235, 250, 0.05)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(cx - 26, cy - 28, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore(); // end porthole clip

  // 16 brass bolts around bezel
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bx = cx + Math.cos(a) * (r + 13);
    const by = cy + Math.sin(a) * (r + 13);
    drawRivet(ctx, bx, by, 3.6);
  }

  // Brass engraved plaque at bottom of porthole
  drawRoundedRect(ctx, cx - 72, cy + r + 4, 144, 20, 3);
  ctx.fillStyle = '#3a2b14';
  ctx.fill();
  ctx.strokeStyle = '#c99f54';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f2d99f';
  ctx.font = '700 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BOW VIEWPORT · -3,480m', cx, cy + r + 17);
  ctx.restore();
}

function drawTrenchChart(ctx) {
  const x = 58;
  const y = 62;
  const w = 240;
  const h = 138;

  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x + 4, y + 6, w, h);

  // Weathered nautical chart paper
  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, '#dfd4b8');
  paper.addColorStop(1, '#c3b38d');
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = '#6c5838';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // Subtle bathymetry contour curves
  ctx.strokeStyle = 'rgba(28, 74, 96, 0.25)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 40 + i * 22);
    ctx.bezierCurveTo(x + 74, y + 24 + i * 18, x + 158, y + 64 + i * 14, x + w - 8, y + 36 + i * 20);
    ctx.stroke();
  }

  // Chart heading
  ctx.fillStyle = '#182936';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HADAL TRENCH CHART', x + 12, y + 20);

  ctx.strokeStyle = '#6b5635';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 26);
  ctx.lineTo(x + w - 10, y + 26);
  ctx.stroke();

  // Plain-sight readable 2x2 cipher tiles (crisp even at 768px contact sheet!)
  CHART_STATIONS.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = x + 12 + col * 110;
    const by = y + 36 + row * 46;

    drawRoundedRect(ctx, bx, by, 102, 38, 4);
    ctx.fillStyle = 'rgba(22, 42, 56, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 62, 82, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#113347';
    ctx.font = '900 20px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.symbol, bx + 22, by + 26);

    ctx.fillStyle = '#6f2918';
    ctx.font = '900 21px Consolas, monospace';
    ctx.fillText(`=${st.digit}`, bx + 68, by + 26);
  });

  // 4 brass corner tacks
  for (const [tx, ty] of [
    [x + 6, y + 6],
    [x + w - 6, y + 6],
    [x + 6, y + h - 6],
    [x + w - 6, y + h - 6],
  ]) {
    ctx.fillStyle = '#d4a652';
    ctx.beginPath();
    ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAnalogGauge(ctx, cx, cy, r, title, tag, value, maxVal, dangerFrom, accentColor) {
  ctx.save();
  // Brass casing
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#d8b062');
  rim.addColorStop(0.5, '#7c5c28');
  rim.addColorStop(1, '#ba8f44');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();

  // Dial face
  ctx.fillStyle = '#111b24';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Danger arc
  const startA = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const dangerStart = startA + (dangerFrom / maxVal) * sweep;
  ctx.strokeStyle = 'rgba(226, 76, 59, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, dangerStart, startA + sweep);
  ctx.stroke();

  // Tick marks
  for (let i = 0; i <= maxVal; i++) {
    const a = startA + (i / maxVal) * sweep;
    const inner = i % 3 === 0 ? r - 11 : r - 7;
    ctx.strokeStyle = i % 3 === 0 ? '#e3c78a' : '#6b8299';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.stroke();
  }

  // Big clear digital/engraved value pill inside gauge face
  ctx.fillStyle = accentColor;
  ctx.font = '900 18px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(value)), cx, cy + 20);

  ctx.fillStyle = '#9bb4c9';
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

  ctx.fillStyle = '#e5be70';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Label plate below gauge
  ctx.fillStyle = '#e6d6b4';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.fillText(title, cx, cy + r + 18);
  ctx.restore();
}

function drawGaugeCluster(ctx, state) {
  // Backplate
  drawRoundedRect(ctx, 60, 224, 240, 108, 6);
  ctx.fillStyle = '#141e28';
  ctx.fill();
  ctx.strokeStyle = '#3c5064';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawAnalogGauge(ctx, 122, 272, 34, 'OUTER ◎ AZIMUTH', 'AZIM', 3, 12, 10, '#f3b24c');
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
    state.lock2Open ? '#33e3c6' : '#ef5b4a'
  );
}

function drawSpecimenLocker(ctx, state) {
  const x = 74;
  const y = 350;
  const w = 222;
  const h = 170;

  ctx.save();
  // Heavy iron cabinet frame
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x + 5, y + 6, w, h);

  drawRoundedRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = '#182430';
  ctx.fill();
  ctx.strokeStyle = state.lock1Open ? '#33e3c6' : '#556c82';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Header strip & Lock I status LED
  ctx.fillStyle = '#0e1720';
  ctx.fillRect(x + 3, y + 3, w - 6, 26);
  ctx.fillStyle = state.lock1Open ? '#33e3c6' : '#e24c3b';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x + 18, y + 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#e5eef5';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock1Open ? 'LOCK I · UNLOCKED' : 'LOCK I · SPECIMEN LOCKER', x + 31, y + 20);

  if (!state.lock1Open) {
    // Closed riveted door with louvers & prominent brass padlock
    const door = ctx.createLinearGradient(x, y + 32, x + w, y + h);
    door.addColorStop(0, '#273849');
    door.addColorStop(1, '#15202b');
    ctx.fillStyle = door;
    ctx.fillRect(x + 10, y + 36, w - 20, h - 46);
    ctx.strokeStyle = '#40566b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 10, y + 36, w - 20, h - 46);

    // Louver vents
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#0d151e';
      ctx.fillRect(x + 26, y + 54 + i * 14, 92, 6);
    }

    // Prominent Brass Padlock + Keyhole (immediately readable!)
    const px = x + 162;
    const py = y + 98;
    // Shackle
    ctx.strokeStyle = '#c8d6e0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, py - 8, 13, Math.PI, 0);
    ctx.stroke();

    // Brass lock body
    const lockGrad = ctx.createLinearGradient(px - 18, py - 4, px + 18, py + 30);
    lockGrad.addColorStop(0, '#f0cc7c');
    lockGrad.addColorStop(0.5, '#ba8b3e');
    lockGrad.addColorStop(1, '#75521d');
    drawRoundedRect(ctx, px - 18, py - 4, 36, 34, 5);
    ctx.fillStyle = lockGrad;
    ctx.fill();
    ctx.strokeStyle = '#3f2a0e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Keyhole silhouette
    ctx.fillStyle = '#1a1207';
    ctx.beginPath();
    ctx.arc(px, py + 9, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - 2.6, py + 11);
    ctx.lineTo(px + 2.6, py + 11);
    ctx.lineTo(px + 4, py + 22);
    ctx.lineTo(px - 4, py + 22);
    ctx.closePath();
    ctx.fill();
  } else {
    // Open cabinet interior showing recessed shelf & items until collected
    ctx.fillStyle = '#0b141d';
    ctx.fillRect(x + 10, y + 36, w - 20, h - 46);
    ctx.fillStyle = '#253647';
    ctx.fillRect(x + 10, y + 118, w - 20, 7);

    // Subtle interior amber lamp glow
    const shelfGlow = ctx.createRadialGradient(x + w / 2, y + 76, 8, x + w / 2, y + 96, 100);
    shelfGlow.addColorStop(0, 'rgba(51, 227, 198, 0.22)');
    shelfGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shelfGlow;
    ctx.fillRect(x + 10, y + 36, w - 20, h - 46);

    if (!state.uvTorchTaken) {
      // UV Torch silhouette
      ctx.fillStyle = '#7356c2';
      ctx.fillRect(x + 26, y + 88, 42, 16);
      ctx.fillStyle = '#b993ff';
      ctx.fillRect(x + 64, y + 85, 10, 22);
    }
    if (!state.fuseTaken) {
      // Copper Fuse silhouette
      ctx.fillStyle = '#d98845';
      ctx.fillRect(x + 98, y + 88, 10, 20);
      ctx.fillRect(x + 126, y + 88, 10, 20);
      ctx.fillStyle = '#89d6e4';
      ctx.fillRect(x + 108, y + 91, 18, 14);
    }
    if (!state.cardTaken) {
      // Calibration Card silhouette
      ctx.fillStyle = '#15435e';
      ctx.fillRect(x + 156, y + 78, 36, 32);
      ctx.strokeStyle = '#53d5ec';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 156, y + 78, 36, 32);
    }

    if (state.uvTorchTaken && state.fuseTaken && state.cardTaken) {
      ctx.fillStyle = '#608199';
      ctx.font = '700 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TOOLS RECOVERED', x + w / 2, y + 96);
    } else {
      ctx.fillStyle = '#aef7eb';
      ctx.font = '700 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CLICK TO COLLECT GEAR', x + w / 2, y + 146);
    }
  }
  ctx.restore();
}

function drawDeckGrateAndKey(ctx, state) {
  const x = 84;
  const y = 558;
  const w = 212;
  const h = 56;

  ctx.save();
  // Dark bilge recess
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = '#060b10';
  ctx.fill();
  ctx.strokeStyle = '#2d4052';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Gleaming Brass Key inside recess (visible slightly through grate even before opening, full once pried open!)
  if (!state.keyTaken) {
    const pulse = 0.72 + 0.28 * Math.sin(state.ambientTime * 4.2);
    ctx.save();
    ctx.translate(x + 114, y + 32);
    ctx.rotate(-0.18);
    ctx.shadowColor = `rgba(246, 204, 104, ${pulse.toFixed(2)})`;
    ctx.shadowBlur = state.grateOpened ? 14 : 6;
    ctx.strokeStyle = '#f3cb74';
    ctx.fillStyle = '#d4a24a';
    ctx.lineWidth = 3.2;
    // Key bow
    ctx.beginPath();
    ctx.arc(-20, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    // Shaft & teeth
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

  // Iron grate cover (slightly askew when closed, slid aside when opened)
  ctx.save();
  if (state.grateOpened) {
    ctx.translate(x - 14, y + 12);
    ctx.rotate(-0.14);
    ctx.globalAlpha = 0.65;
  } else {
    ctx.translate(x + 6, y - 3);
    ctx.rotate(0.03);
  }
  ctx.strokeStyle = '#4e6378';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(0, 0, w - 12, h - 6);
  for (let gx = 16; gx < w - 18; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h - 6);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle floor stencil
  ctx.fillStyle = '#8aa5bb';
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

  ctx.save();
  // Heavy outer bulkhead collar shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.beginPath();
  ctx.arc(cx, cy + 8, r + 20, 0, Math.PI * 2);
  ctx.fill();

  // Outer bolted steel ring
  const collar = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  collar.addColorStop(0, '#44586c');
  collar.addColorStop(0.5, '#1e2c3a');
  collar.addColorStop(1, '#314457');
  ctx.fillStyle = collar;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 15, 0, Math.PI * 2);
  ctx.fill();

  // Hazard yellow-brass warning stripes on bottom collar rim
  ctx.strokeStyle = state.lock3Open ? '#33e3c6' : '#d69738';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.stroke();

  // Interior Emergency Ascent Pod glowing tunnel (revealed when hatch swings open!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.clip();

  const podGrad = ctx.createRadialGradient(cx, cy - 12, 12, cx, cy, r);
  podGrad.addColorStop(0, '#c8fff7');
  podGrad.addColorStop(0.32, '#39d8c4');
  podGrad.addColorStop(0.7, '#0f5c6e');
  podGrad.addColorStop(1, '#051f2b');
  ctx.fillStyle = podGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Docking tunnel rings + rising bright bubbles
  for (let dr = 28; dr < r; dr += 26) {
    ctx.strokeStyle = 'rgba(210, 255, 250, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, dr, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (state.hatchOpenProgress > 0.05) {
    for (let i = 0; i < 24; i++) {
      const bx = cx + Math.sin(i * 1.9 + state.ambientTime * 1.5) * (r * 0.72);
      const by = cy + r - ((state.ambientTime * (42 + (i % 5) * 14) + i * 27) % (r * 2));
      ctx.fillStyle = 'rgba(225, 255, 252, 0.72)';
      ctx.beginPath();
      ctx.arc(bx, by, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Heavy Circular Hatch Door (swings smoothly left on hydraulic hinge when breached!)
  const openAmt = state.hatchOpenProgress;
  ctx.save();
  // Hinge pivot at left rim (cx - r, cy)
  ctx.translate(cx - r, cy);
  ctx.scale(Math.max(0.14, 1 - openAmt * 0.86), 1);
  ctx.translate(r, 0);

  const doorGrad = ctx.createRadialGradient(-28, -28, 12, 0, 0, r);
  doorGrad.addColorStop(0, '#364a5d');
  doorGrad.addColorStop(0.6, '#1e2c3a');
  doorGrad.addColorStop(1, '#101922');
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#536b82';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 3 Hydraulic Locking Dogs (Lock I left, Lock II right, Lock III bottom)
  const dogs = [
    { angle: Math.PI * 1.12, unlocked: state.lock1Open, label: 'I' },
    { angle: -Math.PI * 0.12, unlocked: state.lock2Open, label: 'II' },
    { angle: Math.PI * 0.5, unlocked: state.lock3Open, label: 'III' },
  ];
  for (const dog of dogs) {
    ctx.save();
    ctx.rotate(dog.angle);
    const retract = dog.unlocked ? 14 : 0;
    drawRoundedRect(ctx, r - 30 - retract, -11, 28, 22, 4);
    ctx.fillStyle = dog.unlocked ? '#1a524d' : '#4a2926';
    ctx.fill();
    ctx.strokeStyle = dog.unlocked ? '#33e3c6' : '#e24c3b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = dog.unlocked ? '#33e3c6' : '#f3705e';
    ctx.beginPath();
    ctx.arc(r - 17 - retract, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Live 3-Ring Brass Concentric Rotary Dial mounted on Hatch Face!
  const ringSpecs = [
    { radius: 88, width: 20, angle: state.dialVisualAngles[0], color: '#c89b4d', marker: '#f3b24c' },
    { radius: 64, width: 19, angle: state.dialVisualAngles[1], color: '#a57c3a', marker: '#33e3c6' },
    { radius: 41, width: 17, angle: state.dialVisualAngles[2], color: '#d8b062', marker: '#ef5b4a' },
  ];

  // Top fixed alignment arrow at 12 o'clock
  ctx.fillStyle = '#f5cb75';
  ctx.beginPath();
  ctx.moveTo(0, -104);
  ctx.lineTo(-8, -118);
  ctx.lineTo(8, -118);
  ctx.closePath();
  ctx.fill();

  ringSpecs.forEach((ring, rIdx) => {
    ctx.save();
    ctx.rotate(-ring.angle);
    // Ring base
    ctx.strokeStyle = '#121b24';
    ctx.lineWidth = ring.width + 4;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    // 12 radial ticks around ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = i === state.dialRings[rIdx] ? '#ffffff' : 'rgba(18, 12, 4, 0.55)';
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ring.radius - ring.width * 0.42), Math.sin(a) * (ring.radius - ring.width * 0.42));
      ctx.lineTo(Math.cos(a) * (ring.radius + ring.width * 0.42), Math.sin(a) * (ring.radius + ring.width * 0.42));
      ctx.stroke();
    }

    // Active indicator dot at ring's current dial value (aligned to top when selected!)
    const valAngle = (state.dialRings[rIdx] / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = ring.marker;
    ctx.shadowColor = ring.marker;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(Math.cos(valAngle) * ring.radius, Math.sin(valAngle) * ring.radius, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Central brass hub wheel with live dial readout
  ctx.fillStyle = '#15202b';
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3be72';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = state.lock3Open ? '#33e3c6' : '#f4d99b';
  ctx.font = '800 13px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.lock3Open ? 'OPEN' : `${state.dialRings[0]}-${state.dialRings[1]}-${state.dialRings[2]}`,
    0,
    1
  );
  ctx.restore();

  // Hatch title plate
  drawRoundedRect(ctx, cx - 94, cy + r - 2, 188, 22, 4);
  ctx.fillStyle = '#111b24';
  ctx.fill();
  ctx.strokeStyle = state.lock3Open ? '#33e3c6' : '#c99f54';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = state.lock3Open ? '#8af7e5' : '#f2d99f';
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x + 5, y + 6, w, h);

  drawRoundedRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = '#172330';
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#33e3c6' : '#4a6076';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Header
  ctx.fillStyle = '#e5eef5';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HYDROPHONE SONAR CRT', x + 12, y + 21);

  // CRT Radar Screen
  const sx = x + 16;
  const sy = y + 32;
  const sw = 166;
  const sh = 108;
  drawRoundedRect(ctx, sx, sy, sw, sh, 6);
  ctx.fillStyle = state.fuseInstalled ? '#061c1d' : '#0a1117';
  ctx.fill();
  ctx.strokeStyle = '#364d61';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rcx = sx + sw * 0.44;
  const rcy = sy + sh * 0.5;
  const rr = 44;

  if (state.fuseInstalled) {
    // Active emerald sonar grid + rotating sweep + beacon lock on SECTOR 8!
    ctx.strokeStyle = 'rgba(51, 227, 198, 0.28)';
    ctx.lineWidth = 1;
    for (const cr of [16, 30, 44]) {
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

    const sweepA = (state.ambientTime * 1.9) % (Math.PI * 2);
    ctx.strokeStyle = '#33e3c6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(sweepA) * rr, rcy + Math.sin(sweepA) * rr);
    ctx.stroke();

    // Sector 8 bearing blip (8/12 = 240 deg from 12 o'clock)
    const bA = (8 / 12) * Math.PI * 2 - Math.PI / 2;
    const pulse = 0.65 + 0.35 * Math.sin(state.ambientTime * 5);
    ctx.fillStyle = `rgba(110, 255, 228, ${pulse.toFixed(2)})`;
    ctx.shadowColor = '#33e3c6';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(rcx + Math.cos(bA) * 30, rcy + Math.sin(bA) * 30, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Digital bearing readout inside CRT
    ctx.fillStyle = '#8ef9e7';
    ctx.font = '800 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MID ◉', sx + 136, sy + 42);
    ctx.font = '900 28px Consolas, monospace';
    ctx.fillStyle = '#33e3c6';
    ctx.fillText('8', sx + 136, sy + 74);
  } else {
    // Dead CRT static + warning
    ctx.fillStyle = '#793b36';
    ctx.font = '800 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', sx + sw / 2, sy + 50);
    ctx.fillStyle = '#c87e45';
    ctx.font = '700 10px Consolas, monospace';
    ctx.fillText('30A FUSE OPEN', sx + sw / 2, sy + 70);
  }

  // Right Fuse Socket Bay
  const fx = x + 196;
  const fy = y + 36;
  drawRoundedRect(ctx, fx, fy, 64, 102, 5);
  ctx.fillStyle = '#0d151e';
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#33e3c6' : '#c87e45';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#c9d7e4';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('30A BAY', fx + 32, fy + 16);

  // Brass clips
  ctx.fillStyle = '#a98140';
  ctx.fillRect(fx + 22, fy + 26, 20, 9);
  ctx.fillRect(fx + 22, fy + 76, 20, 9);

  if (state.fuseInstalled) {
    ctx.fillStyle = '#d98845';
    ctx.fillRect(fx + 24, fy + 33, 16, 12);
    ctx.fillRect(fx + 24, fy + 66, 16, 12);
    ctx.fillStyle = '#5ee8d4';
    ctx.fillRect(fx + 26, fy + 45, 12, 21);
  } else {
    ctx.strokeStyle = 'rgba(243, 154, 54, 0.55)';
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x + 5, y + 6, w, h);

  // Heavy steel wall chassis
  drawRoundedRect(ctx, x, y, w, h, 8);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#28384a');
  body.addColorStop(1, '#141f2b');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = state.lock2Open ? '#33e3c6' : '#5b7288';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Header + Lock II LED
  ctx.fillStyle = state.lock2Open ? '#33e3c6' : '#e24c3b';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x + 18, y + 18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#edf4fa';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock2Open ? 'LOCK II · CLEARED' : 'LOCK II · BALLAST KEYPAD', x + 30, y + 22);

  // Backlit Amber/Teal LCD Readout
  drawRoundedRect(ctx, x + 14, y + 32, w - 28, 30, 4);
  ctx.fillStyle = '#071116';
  ctx.fill();
  ctx.strokeStyle = '#3c5366';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const shown = state.lock2Open
    ? '4 7 9 2'
    : state.keypadInput.padEnd(4, '_').split('').join(' ');
  ctx.fillStyle = state.lock2Open ? '#33e3c6' : '#f39a36';
  ctx.font = '900 18px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(shown, x + w / 2, y + 53);

  // 3x4 Tactile Metallic Button Grid right on the cabin wall!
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
    drawRoundedRect(ctx, kx, ky, bw, bh, 3);
    ctx.fillStyle = k === 'OK' ? '#174d46' : k === 'C' ? '#4a2424' : '#314457';
    ctx.fill();
    ctx.strokeStyle = '#5a728a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#e7f0f8';
    ctx.font = '800 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(k, kx + bw / 2, ky + 14);
  });
  ctx.restore();
}

function drawEngineerDeskAndLogbook(ctx) {
  const x = 946;
  const y = 456;
  const w = 276;
  const h = 150;

  ctx.save();
  // Desk metal top & front skirt
  const deskTop = ctx.createLinearGradient(x, y + 36, x, y + h);
  deskTop.addColorStop(0, '#304152');
  deskTop.addColorStop(0.25, '#1d2936');
  deskTop.addColorStop(1, '#0e161f');
  drawRoundedRect(ctx, x, y + 40, w, h - 40, 5);
  ctx.fillStyle = deskTop;
  ctx.fill();
  ctx.strokeStyle = '#475e75';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warm gooseneck desk lamp pool
  const lampGlow = ctx.createRadialGradient(x + 132, y + 78, 8, x + 132, y + 84, 128);
  lampGlow.addColorStop(0, 'rgba(255, 198, 108, 0.34)');
  lampGlow.addColorStop(0.6, 'rgba(243, 154, 54, 0.10)');
  lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(x, y, w, h);

  // Brass gooseneck lamp (right corner of desk)
  ctx.strokeStyle = '#b48a46';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 240, y + 82);
  ctx.quadraticCurveTo(x + 248, y + 18, x + 206, y + 30);
  ctx.stroke();
  ctx.fillStyle = '#8b6428';
  ctx.beginPath();
  ctx.ellipse(x + 202, y + 34, 18, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe59c';
  ctx.beginPath();
  ctx.arc(x + 196, y + 39, 5, 0, Math.PI * 2);
  ctx.fill();

  // Open Waterproof Dive Logbook (left-center of desk)
  const bx = x + 26;
  const by = y + 54;
  ctx.fillStyle = '#3b2c1a';
  ctx.fillRect(bx - 5, by - 4, 162, 82);
  ctx.fillStyle = '#e7ddc3';
  ctx.fillRect(bx, by, 74, 74);
  ctx.fillStyle = '#ded2b4';
  ctx.fillRect(bx + 78, by, 74, 74);

  // Handwritten lines & red clue underline inside logbook
  ctx.fillStyle = '#2d3740';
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
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by + 41);
  ctx.lineTo(bx + 58, by + 41);
  ctx.stroke();

  // Label plate
  ctx.fillStyle = '#d4c5a3';
  ctx.font = '700 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText("ENGINEER'S DIVE LOGBOOK", x + 104, y + 144);
  ctx.restore();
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
    ctx.strokeStyle = isHover ? 'rgba(243, 198, 108, 0.9)' : 'rgba(51, 227, 198, 0.9)';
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
  // Subtle ambient ultraviolet wash + bright focused 365nm inspection cone
  const cone = ctx.createRadialGradient(px, py, 16, px, py, 195);
  cone.addColorStop(0, 'rgba(168, 114, 255, 0.34)');
  cone.addColorStop(0.55, 'rgba(116, 66, 225, 0.16)');
  cone.addColorStop(1, 'rgba(24, 14, 52, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(px, py, 195, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(196, 152, 255, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(px, py, 102, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawTransientEffects(ctx, state) {
  // Click / unlock ripple pulses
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

  // Flying pickup arcs into bottom inventory dock
  for (const f of state.flyingPickups) {
    const k = f.progress;
    const ease = 1 - Math.pow(1 - k, 3);
    const x = f.startX + (f.targetX - f.startX) * ease;
    const y = f.startY + (f.targetY - f.startY) * ease - Math.sin(k * Math.PI) * 90;
    ctx.save();
    ctx.fillStyle = '#f5cb75';
    ctx.shadowColor = '#f5cb75';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x, y, 10 * (1 - k * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderCabinRoom(ctx, state, hotspots) {
  ctx.clearRect(0, 0, W, H);
  drawHullArchitecture(ctx, state);
  drawCopperConduits(ctx, state);
  drawBowPorthole(ctx, state);
  drawTrenchChart(ctx);
  drawGaugeCluster(ctx, state);
  drawSpecimenLocker(ctx, state);
  drawDeckGrateAndKey(ctx, state);
  drawEscapeHatchAndDial(ctx, state);
  drawSonarConsole(ctx, state);
  drawWallKeypad(ctx, state);
  drawEngineerDeskAndLogbook(ctx);
  drawHotspotHighlights(ctx, state, hotspots);
  drawUvSpotlightOverlay(ctx, state);
  drawTransientEffects(ctx, state);

  // Subtle theatrical vignette framing the single-room bathysphere
  const vig = ctx.createRadialGradient(W / 2, H / 2, 340, W / 2, H / 2, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 6, 10, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
