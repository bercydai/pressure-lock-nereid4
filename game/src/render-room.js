// Cinematic 1-point perspective HTML5 Canvas2D renderer for Pressure Lock: Nereid-4 (V3, 1280x800).
// Paints a full-bleed vintage abyssal bathysphere interior with real architectural depth,
// grounded oak workbench & banker lamp, floor-standing padlocked gear locker, Mark-V diving helmet,
// giant abyssal observation dome, bolted brass gauges, sonar CRT, armored wall keypad,
// full-height arched airlock door with 3-ring brass wheel, and additive volumetric chiaroscuro lighting.

import { CHART_STATIONS, UV_PHOSPHOR_SEQUENCE } from './puzzles.js';
import { isUvBeamActive } from './state.js';

const W = 1280;
const H = 800;

const MARINE_SNOW = Array.from({ length: 54 }, (_, i) => ({
  x: ((i * 97 + 19) % 290) - 145,
  y: ((i * 53 + 11) % 290) - 145,
  r: 0.8 + (i % 4) * 0.65,
  speed: 5 + (i % 5) * 4.4,
  phase: i * 0.71,
}));

const CABIN_DUST = Array.from({ length: 34 }, (_, i) => ({
  x: 140 + ((i * 137) % 1000),
  y: 95 + ((i * 89) % 520),
  r: 0.9 + (i % 3) * 0.55,
  vx: (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 4) * 1.3),
  vy: -1.4 - (i % 3) * 1.0,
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
  ctx.fillStyle = 'rgba(3, 6, 10, 0.85)';
  ctx.beginPath();
  ctx.arc(x + 1, y + 1.3, radius, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.35, 0.3, x, y, radius);
  g.addColorStop(0, '#9db6c8');
  g.addColorStop(0.55, '#4b6174');
  g.addColorStop(1, '#18232e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoomPerspectiveShell(ctx, state, textures) {
  // Back wall coordinates: x 118..1162, y 86..596
  const bx0 = 118;
  const bx1 = 1162;
  const by0 = 86;
  const by1 = 596;

  // 1. Back bulkhead wall (deep vintage naval slate-teal steel paneling)
  const backGrad = ctx.createRadialGradient(578, 310, 90, 640, 350, 680);
  backGrad.addColorStop(0, '#223e4a');
  backGrad.addColorStop(0.48, '#142833');
  backGrad.addColorStop(0.85, '#0c1922');
  backGrad.addColorStop(1, '#071118');
  ctx.fillStyle = backGrad;
  ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);

  // Subtle vertical riveted hull plate seams & lower wainscot dado rail
  ctx.strokeStyle = 'rgba(4, 10, 15, 0.58)';
  ctx.lineWidth = 2;
  for (const sx of [374, 778, 948]) {
    ctx.beginPath();
    ctx.moveTo(sx, by0);
    ctx.lineTo(sx, by1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140, 186, 204, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + 2, by0);
    ctx.lineTo(sx + 2, by1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(4, 10, 15, 0.58)';
    ctx.lineWidth = 2;
  }

  // Lower dark-iron dado wainscot strip (y: 446..596) for authentic room architecture
  const dadoGrad = ctx.createLinearGradient(0, 446, 0, by1);
  dadoGrad.addColorStop(0, '#10202a');
  dadoGrad.addColorStop(1, '#081219');
  ctx.fillStyle = dadoGrad;
  ctx.fillRect(bx0, 446, bx1 - bx0, by1 - 446);
  ctx.fillStyle = '#2d4554';
  ctx.fillRect(bx0, 444, bx1 - bx0, 5);
  ctx.fillStyle = '#070f15';
  ctx.fillRect(bx0, 449, bx1 - bx0, 3);

  // 2. Vaulted dark-iron ceiling trapezoid (y: 0..86)
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, by0 + 10);
  ceilGrad.addColorStop(0, '#040a0f');
  ceilGrad.addColorStop(0.7, '#0f1e28');
  ceilGrad.addColorStop(1, '#1a2e3b');
  ctx.fillStyle = ceilGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(bx1, by0);
  ctx.lineTo(bx0, by0);
  ctx.closePath();
  ctx.fill();

  // Perspective ceiling rib beams receding into room
  ctx.strokeStyle = '#070f16';
  ctx.lineWidth = 8;
  for (const [tx, bx] of [[240, 310], [578, 578], [910, 840], [1120, 1020]]) {
    ctx.beginPath();
    ctx.moveTo(tx, 0);
    ctx.lineTo(bx, by0);
    ctx.stroke();
    ctx.strokeStyle = '#2a3f4e';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = '#070f16';
    ctx.lineWidth = 8;
  }

  // Heavy top cornice steel beam with rivets
  ctx.fillStyle = '#1b2c38';
  ctx.fillRect(bx0, by0 - 8, bx1 - bx0, 12);
  ctx.strokeStyle = '#060c11';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx0, by0 - 8, bx1 - bx0, 12);
  for (let rx = bx0 + 20; rx < bx1; rx += 56) {
    drawRivet(ctx, rx, by0 - 2, 2.5);
  }

  // 3. Left receding angled hull wall (0..118)
  const leftWall = ctx.createLinearGradient(0, 0, bx0, 0);
  leftWall.addColorStop(0, '#081219');
  leftWall.addColorStop(0.65, '#132430');
  leftWall.addColorStop(1, '#0b1821');
  ctx.fillStyle = leftWall;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(bx0, by0);
  ctx.lineTo(bx0, by1);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Left angled hull structural ribs
  for (const frac of [0.35, 0.72]) {
    const rx = bx0 * frac;
    const ry0 = by0 * frac;
    const ry1 = H - (H - by1) * frac;
    ctx.strokeStyle = '#050c12';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(rx, ry0);
    ctx.lineTo(rx, ry1);
    ctx.stroke();
    ctx.strokeStyle = '#2c4252';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // 4. Right receding angled hull wall (1162..1280)
  const rightWall = ctx.createLinearGradient(bx1, 0, W, 0);
  rightWall.addColorStop(0, '#0a1620');
  rightWall.addColorStop(0.4, '#152734');
  rightWall.addColorStop(1, '#071017');
  ctx.fillStyle = rightWall;
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(bx1, by0);
  ctx.lineTo(bx1, by1);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  for (const frac of [0.3, 0.68]) {
    const rx = W - (W - bx1) * frac;
    const ry0 = by0 * frac;
    const ry1 = H - (H - by1) * frac;
    ctx.strokeStyle = '#050c12';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(rx, ry0);
    ctx.lineTo(rx, ry1);
    ctx.stroke();
    ctx.strokeStyle = '#2c4252';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Draped armored ceiling cables
  ctx.save();
  ctx.strokeStyle = '#070d13';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(90, 62);
  ctx.quadraticCurveTo(280, 114, 440, 82);
  ctx.moveTo(720, 82);
  ctx.quadraticCurveTo(885, 118, 1190, 56);
  ctx.stroke();
  ctx.strokeStyle = '#3c5263';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // 5. Perspective Riveted Steel Deck Floor (y: 596..800)
  const floorGrad = ctx.createLinearGradient(0, by1, 0, H);
  floorGrad.addColorStop(0, '#1e2e3b');
  floorGrad.addColorStop(0.22, '#14202b');
  floorGrad.addColorStop(0.7, '#0c151d');
  floorGrad.addColorStop(1, '#060c11');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(bx0, by1);
  ctx.lineTo(bx1, by1);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Perspective radial steel deck plate seams
  ctx.strokeStyle = 'rgba(4, 9, 14, 0.72)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i <= 10; i++) {
    const topX = bx0 + ((bx1 - bx0) * i) / 10;
    const botX = (W * i) / 10;
    ctx.beginPath();
    ctx.moveTo(topX, by1);
    ctx.lineTo(botX, H);
    ctx.stroke();
  }
  for (const fy of [624, 662, 712, 768]) {
    ctx.strokeStyle = 'rgba(138, 175, 198, 0.12)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(W, fy);
    ctx.stroke();
  }

  // Apply brushed steel patina texture over walls & floor
  if (textures?.steelPattern) {
    ctx.save();
    ctx.fillStyle = textures.steelPattern;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Deep corner vertical ambient occlusion lines
  for (const cx of [bx0, bx1]) {
    const ao = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
    ao.addColorStop(0, 'rgba(0,0,0,0)');
    ao.addColorStop(0.5, 'rgba(2, 6, 10, 0.65)');
    ao.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ao;
    ctx.fillRect(cx - 22, by0, 44, by1 - by0);
  }

  // Floor baseboard shadow seam
  ctx.strokeStyle = '#050b10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx0, by1);
  ctx.lineTo(bx1, by1);
  ctx.stroke();

  // 6. Weathered Crimson-and-Brass Woven Nautical Runner Rug on floor under Workbench
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(358, 608);
  ctx.lineTo(798, 608);
  ctx.lineTo(836, 682);
  ctx.lineTo(320, 682);
  ctx.closePath();
  const rugGrad = ctx.createLinearGradient(0, 608, 0, 682);
  rugGrad.addColorStop(0, '#5a2024');
  rugGrad.addColorStop(0.55, '#421619');
  rugGrad.addColorStop(1, '#2a0d10');
  ctx.fillStyle = rugGrad;
  ctx.fill();
  ctx.strokeStyle = '#b48740';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner woven gold rug border
  ctx.beginPath();
  ctx.moveTo(372, 616);
  ctx.lineTo(784, 616);
  ctx.lineTo(816, 673);
  ctx.lineTo(340, 673);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(222, 180, 102, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawCopperConduits(ctx, state) {
  function drawPipe(points, lit, color) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(2, 6, 10, 0.82)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + 3) : ctx.lineTo(x, y + 3)));
    ctx.stroke();

    ctx.strokeStyle = lit ? '#256662' : '#654621';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    ctx.strokeStyle = lit ? color : '#c2934b';
    ctx.lineWidth = lit ? 3.2 : 2;
    if (lit) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let i = 1; i < points.length - 1; i++) {
      const [jx, jy] = points[i];
      ctx.fillStyle = '#8b6630';
      ctx.beginPath();
      ctx.arc(jx, jy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e1408';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Conduit 1: Lock I Gear Locker -> runs behind workbench into Airlock Door Lower Bolt
  drawPipe([[338, 434], [386, 434], [386, 412], [772, 412], [772, 474], [954, 474]], state.lock1Open, '#3de8cb');
  // Conduit 2: Ballast Gauge -> Lock II Keypad -> Airlock Door Middle Bolt
  drawPipe([[346, 314], [392, 314], [392, 386], [794, 386]], state.lock2Open, '#3de8cb');
  drawPipe([[936, 378], [956, 378]], state.lock2Open, '#3de8cb');
  // Conduit 3: Hydrophone Sonar -> Airlock Door Upper Relay
  drawPipe([[942, 188], [976, 188], [976, 170]], state.fuseInstalled, '#4df0d4');
}

function drawSteamPipeAndDivingHelmet(ctx, state) {
  // Left angled wall copper steam riser pipe
  const pipeGrad = ctx.createLinearGradient(54, 0, 76, 0);
  pipeGrad.addColorStop(0, '#362612');
  pipeGrad.addColorStop(0.38, '#c6974e');
  pipeGrad.addColorStop(0.66, '#8b642c');
  pipeGrad.addColorStop(1, '#261a0c');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(56, 48, 18, 560);

  for (const fy of [162, 260, 420]) {
    ctx.fillStyle = '#8b6630';
    drawRoundedRect(ctx, 50, fy, 30, 12, 2);
    ctx.fill();
    ctx.strokeStyle = '#24180a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Interactive Red Cast-Iron Steam Relief Handwheel at (65, 340)
  ctx.save();
  ctx.translate(65, 340);
  ctx.rotate(state.valveAngle);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(2, 3, 23, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#9c2f24';
  ctx.lineWidth = 4.6;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d14838';
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e4be70';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far-left Foreground Iron Crate + Vintage Mark-V Brass Deep-Sea Diving Helmet!
  ctx.save();
  // Grounded iron salvage crate
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(20, 636, 98, 18);
  const crateGrad = ctx.createLinearGradient(18, 568, 114, 648);
  crateGrad.addColorStop(0, '#32424f');
  crateGrad.addColorStop(1, '#141e27');
  drawRoundedRect(ctx, 18, 574, 96, 70, 4);
  ctx.fillStyle = crateGrad;
  ctx.fill();
  ctx.strokeStyle = '#4e6478';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(12, 20, 28, 0.7)';
  ctx.beginPath();
  ctx.moveTo(18, 608);
  ctx.lineTo(114, 608);
  ctx.stroke();

  // Sculpted Mark-V Brass Diving Helmet resting on crate
  const wobble = Math.sin(state.ambientTime * 28) * state.helmetWobble * 0.08;
  ctx.translate(66, 566);
  ctx.rotate(wobble);

  // Brass breastplate collar
  const collar = ctx.createLinearGradient(-42, -6, 42, 16);
  collar.addColorStop(0, '#6e4e1e');
  collar.addColorStop(0.45, '#d6ac5c');
  collar.addColorStop(1, '#5a3f17');
  ctx.fillStyle = collar;
  ctx.beginPath();
  ctx.ellipse(0, 8, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d1e09';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Domed antique brass helmet sphere
  const dome = ctx.createRadialGradient(-14, -46, 6, 0, -32, 44);
  dome.addColorStop(0, '#fae096');
  dome.addColorStop(0.45, '#bc8e3e');
  dome.addColorStop(0.85, '#6b4c1d');
  dome.addColorStop(1, '#3b280e');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(0, -30, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1e0a';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Front circular brass viewport & protective crossbars
  ctx.fillStyle = '#0d2633';
  ctx.beginPath();
  ctx.arc(10, -30, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 232, 245, 0.22)';
  ctx.beginPath();
  ctx.arc(5, -35, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ddb262';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(10, -30, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -47);
  ctx.lineTo(10, -13);
  ctx.moveTo(-7, -30);
  ctx.lineTo(27, -30);
  ctx.stroke();
  ctx.restore();
}

function drawTrenchChart(ctx, state, textures) {
  const x = 142;
  const y = 102;
  const w = 218;
  const h = 144;

  ctx.save();
  // Paper drop shadow on wall
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 7);
  ctx.lineTo(x + w + 6, y + 7);
  ctx.lineTo(x + w + 3, y + h + 9);
  ctx.lineTo(x + 5, y + h + 6);
  ctx.closePath();
  ctx.fill();

  const paper = ctx.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, '#ebe0c4');
  paper.addColorStop(0.65, '#d5c59d');
  paper.addColorStop(1, '#bfa97e');
  ctx.fillStyle = paper;
  ctx.fillRect(x, y, w, h);

  if (textures?.parchmentPattern) {
    ctx.fillStyle = textures.parchmentPattern;
    ctx.fillRect(x, y, w, h);
  }

  ctx.strokeStyle = '#6c5431';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // Delicate bathymetry curves + tiny compass rose
  ctx.strokeStyle = 'rgba(22, 72, 98, 0.25)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 40 + i * 24);
    ctx.bezierCurveTo(x + 68, y + 24 + i * 18, x + 144, y + 66 + i * 14, x + w - 8, y + 36 + i * 20);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x + w - 21, y + 17);
  ctx.strokeStyle = 'rgba(32, 62, 82, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.moveTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.moveTo(0, -9);
  ctx.lineTo(0, 9);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#182936';
  ctx.font = '800 11px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HADAL TRENCH CHART', x + 11, y + 20);
  ctx.strokeStyle = '#6b5635';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 26);
  ctx.lineTo(x + w - 34, y + 26);
  ctx.stroke();

  // Bold, unmistakable plain-sight cipher tiles (▲=7 ◆=4 ●=2 ■=9)
  CHART_STATIONS.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = x + 10 + col * 100;
    const by = y + 36 + row * 48;

    drawRoundedRect(ctx, bx, by, 94, 40, 4);
    ctx.fillStyle = 'rgba(18, 42, 58, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 62, 82, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#0e3247';
    ctx.font = '900 21px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.symbol, bx + 22, by + 27);

    ctx.fillStyle = '#852414';
    ctx.font = '900 22px Consolas, monospace';
    ctx.fillText(`=${st.digit}`, bx + 64, by + 27);
  });

  if (isUvBeamActive(state)) {
    const d = Math.hypot(state.pointer.x - (x + w / 2), state.pointer.y - (y + h / 2));
    if (d < 185) {
      ctx.fillStyle = 'rgba(130, 56, 235, 0.92)';
      ctx.font = '800 9.5px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('365nm → SWEEP DOME GLASS', x + w / 2, y + h - 5);
    }
  }

  for (const [tx, ty] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    ctx.fillStyle = '#4e3512';
    ctx.beginPath();
    ctx.arc(tx + 1, ty + 1, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#edd082';
    ctx.beginPath();
    ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWallBrassGauges(ctx, state) {
  function drawGauge(cx, cy, r, title, tag, value, maxVal, dangerFrom, accentColor, misted) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 5, r + 7, 0, Math.PI * 2);
    ctx.fill();

    // Heavy antique brass bezel directly bolted to the iron wall (no HUD box!)
    const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    rim.addColorStop(0, '#f0cc7a');
    rim.addColorStop(0.45, '#826028');
    rim.addColorStop(1, '#c89b4b');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241809';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cream-aged or dark instrument face
    const face = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, r);
    face.addColorStop(0, '#1e2e3b');
    face.addColorStop(1, '#0b131a');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const startA = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    ctx.strokeStyle = 'rgba(232, 82, 63, 0.74)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, startA + (dangerFrom / maxVal) * sweep, startA + sweep);
    ctx.stroke();

    for (let i = 0; i <= maxVal; i++) {
      const a = startA + (i / maxVal) * sweep;
      const inner = i % 3 === 0 ? r - 12 : r - 7;
      ctx.strokeStyle = i % 3 === 0 ? '#f0d89a' : '#6c859c';
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
      ctx.stroke();
    }

    ctx.fillStyle = accentColor;
    ctx.font = '900 20px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.round(value)), cx, cy + 22);

    ctx.fillStyle = '#9db7cd';
    ctx.font = '700 8.5px Consolas, monospace';
    ctx.fillText(tag, cx, cy - 12);

    const needleA = startA + (Math.min(maxVal, Math.max(0, value)) / maxVal) * sweep;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(needleA) * 7, cy - Math.sin(needleA) * 7);
    ctx.lineTo(cx + Math.cos(needleA) * (r - 10), cy + Math.sin(needleA) * (r - 10));
    ctx.stroke();

    ctx.fillStyle = '#ecc878';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = misted ? 'rgba(182, 218, 230, 0.14)' : 'rgba(225, 248, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 10, r * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Small engraved brass nameplate mounted directly beneath each gauge
    drawRoundedRect(ctx, cx - 48, cy + r + 8, 96, 16, 2);
    ctx.fillStyle = '#251a0d';
    ctx.fill();
    ctx.strokeStyle = '#b48a46';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f2da9e';
    ctx.font = '800 8.5px Consolas, monospace';
    ctx.fillText(title, cx, cy + r + 19);
    ctx.restore();
  }

  const misted = !state.steamVented;
  drawGauge(196, 314, 38, 'OUTER ◎ AZIM', 'AZIM', 3, 12, 10, '#f6b84c', misted);
  drawGauge(
    304,
    314,
    38,
    'INNER ● BAR',
    'BAR',
    state.ballastBar,
    12,
    8,
    state.lock2Open ? '#3de8cb' : '#ef5b4a',
    misted
  );
}

function drawSpecimenLocker(ctx, state) {
  const x = 148;
  const y = 388;
  const w = 192;
  const h = 210;

  ctx.save();
  // Grounded floor shadow beneath standing locker
  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 5, w * 0.56, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy standing steel cabinet body (feet rest on deck floor at y=598)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fillRect(x + 7, y + 6, w, h);

  const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  frameGrad.addColorStop(0, '#2a3c4c');
  frameGrad.addColorStop(1, '#121d27');
  drawRoundedRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = state.lock1Open ? '#3de8cb' : '#536c82';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Top bevel ledge + Lock I jewel beacon
  ctx.fillStyle = '#0e1720';
  ctx.fillRect(x + 3, y + 3, w - 6, 26);
  ctx.fillStyle = state.lock1Open ? '#3de8cb' : '#e8523f';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 11;
  ctx.beginPath();
  ctx.arc(x + 17, y + 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#f2e8cf';
  ctx.font = '800 10.5px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock1Open ? 'LOCK I · OPEN' : 'LOCK I · GEAR LOCKER', x + 29, y + 20);

  // Recessed interior bay
  ctx.fillStyle = '#081018';
  ctx.fillRect(x + 10, y + 34, w - 20, h - 46);

  if (state.lock1Open) {
    const cabGlow = ctx.createRadialGradient(x + w * 0.5, y + 66, 8, x + w * 0.5, y + 108, 118);
    cabGlow.addColorStop(0, 'rgba(255, 194, 92, 0.34)');
    cabGlow.addColorStop(0.55, 'rgba(61, 232, 203, 0.14)');
    cabGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cabGlow;
    ctx.fillRect(x + 10, y + 34, w - 20, h - 46);

    // Two steel interior shelves
    ctx.fillStyle = '#2d4154';
    ctx.fillRect(x + 10, y + 114, w - 20, 7);
    ctx.fillRect(x + 10, y + 168, w - 20, 6);

    // Preserved glowing benthic jar on upper shelf
    ctx.fillStyle = 'rgba(240, 174, 62, 0.32)';
    drawRoundedRect(ctx, x + 20, y + 62, 28, 50, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 214, 134, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#8b652d';
    ctx.fillRect(x + 23, y + 56, 22, 7);
    ctx.fillStyle = '#ffe088';
    ctx.beginPath();
    ctx.arc(x + 34, y + 90, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Collectible emergency tools on shelf until taken
    if (!state.uvTorchTaken) {
      ctx.fillStyle = '#53677d';
      drawRoundedRect(ctx, x + 58, y + 90, 42, 14, 3);
      ctx.fill();
      ctx.fillStyle = '#8866e0';
      ctx.fillRect(x + 96, y + 87, 11, 20);
    }
    if (!state.fuseTaken) {
      ctx.fillStyle = '#dc8b46';
      ctx.fillRect(x + 116, y + 90, 10, 18);
      ctx.fillRect(x + 140, y + 90, 10, 18);
      ctx.fillStyle = '#6fe2f2';
      ctx.fillRect(x + 126, y + 92, 14, 14);
    }
    if (!state.cardTaken) {
      ctx.fillStyle = '#14445f';
      ctx.fillRect(x + 62, y + 130, 56, 34);
      ctx.strokeStyle = '#54d8ee';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 62, y + 130, 56, 34);
    }

    ctx.fillStyle = state.uvTorchTaken && state.fuseTaken && state.cardTaken ? '#7596ad' : '#b2faf0';
    ctx.font = '700 9.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.uvTorchTaken && state.fuseTaken && state.cardTaken ? 'GEAR COLLECTED' : 'CLICK TO COLLECT',
      x + w / 2,
      y + 189
    );
  }

  // Physical hinged steel cabinet door
  const swing = state.lockerDoorAngle;
  ctx.save();
  ctx.translate(x + 10, y + 34);
  if (swing < 0.99) {
    ctx.scale(Math.max(0.08, 1 - swing * 1.15), 1);
    const door = ctx.createLinearGradient(0, 0, w - 20, h - 46);
    door.addColorStop(0, '#2d4154');
    door.addColorStop(0.55, '#1d2d3b');
    door.addColorStop(1, '#111c26');
    ctx.fillStyle = door;
    ctx.fillRect(0, 0, w - 20, h - 46);
    ctx.strokeStyle = '#4e677f';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(0, 0, w - 20, h - 46);

    ctx.fillStyle = 'rgba(232, 196, 118, 0.58)';
    ctx.font = '800 9px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BAY 04 · SALVAGE', 12, 19);

    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#0b131b';
      ctx.fillRect(14, 30 + i * 16, 86, 6);
      ctx.fillStyle = '#3c5266';
      ctx.fillRect(14, 36 + i * 16, 86, 1.4);
    }

    // Prominent 3D Antique Brass Padlock & Steel Chain Hasp
    const px = 132;
    const py = 86;
    ctx.fillStyle = '#4c647a';
    ctx.fillRect(px - 10, py - 24, 20, 14);
    ctx.strokeStyle = '#d5e4ef';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.arc(px, py - 7, 13.5, Math.PI, 0);
    ctx.stroke();

    const lockGrad = ctx.createLinearGradient(px - 20, py - 4, px + 20, py + 34);
    lockGrad.addColorStop(0, '#fbe398');
    lockGrad.addColorStop(0.45, '#c89642');
    lockGrad.addColorStop(1, '#6f4c18');
    drawRoundedRect(ctx, px - 20, py - 4, 40, 38, 5);
    ctx.fillStyle = lockGrad;
    ctx.fill();
    ctx.strokeStyle = '#3b260a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#181006';
    ctx.beginPath();
    ctx.arc(px, py + 10, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - 2.8, py + 12);
    ctx.lineTo(px + 2.8, py + 12);
    ctx.lineTo(px + 4.4, py + 25);
    ctx.lineTo(px - 4.4, py + 25);
    ctx.closePath();
    ctx.fill();
  } else {
    // Open steel door swung outward to the left in perspective
    ctx.fillStyle = '#25384a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-28, -10);
    ctx.lineTo(-28, h - 36);
    ctx.lineTo(0, h - 46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5b7690';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();

  // Brass barrel hinges
  ctx.fillStyle = '#c49648';
  ctx.fillRect(x + 7, y + 54, 6, 20);
  ctx.fillRect(x + 7, y + 144, 6, 20);
  ctx.restore();
}

function drawDeckGrateAndKey(ctx, state) {
  // Inset trapezoidal perspective bilge grate in left foreground deck
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(148, 620);
  ctx.lineTo(286, 620);
  ctx.lineTo(272, 678);
  ctx.lineTo(130, 678);
  ctx.closePath();
  ctx.fillStyle = '#04090e';
  ctx.fill();
  ctx.strokeStyle = '#395166';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (!state.keyTaken) {
    const pulse = 0.72 + 0.28 * Math.sin(state.ambientTime * 4.2);
    ctx.save();
    ctx.translate(212, 648);
    ctx.rotate(-0.16);
    ctx.shadowColor = `rgba(250, 212, 112, ${pulse.toFixed(2)})`;
    ctx.shadowBlur = state.grateOpened ? 16 : 8;
    ctx.strokeStyle = '#fae08a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-20, 0, 9.5, 0, Math.PI * 2);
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

  // Skewed iron grate cover
  ctx.save();
  if (state.grateOpened) {
    ctx.translate(124, 634);
    ctx.rotate(-0.18);
    ctx.globalAlpha = 0.65;
  } else {
    ctx.translate(144, 616);
    ctx.rotate(0.03);
  }
  ctx.strokeStyle = '#5a738a';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(0, 0, 140, 54);
  for (let gx = 16; gx < 134; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 54);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#92b0c8';
  ctx.font = '700 9.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.keyTaken ? 'BILGE GRATE' : state.grateOpened ? 'BRASS KEY' : 'LOOSE BILGE GRATE',
    206,
    694
  );
  ctx.restore();
}

function drawObservationDome(ctx, state) {
  const cx = 578;
  const cy = 242;
  const r = 128;
  const t = state.ambientTime;
  const pxOff = ((state.pointer.x - 640) / 640) * -5;
  const pyOff = ((state.pointer.y - 400) / 400) * -4;

  ctx.save();
  // Deep circular shadow cast onto wall
  ctx.fillStyle = 'rgba(0, 0, 0, 0.80)';
  ctx.beginPath();
  ctx.arc(cx, cy + 10, r + 25, 0, Math.PI * 2);
  ctx.fill();

  // Heavy machined antique-brass flange bezel
  const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezelGrad.addColorStop(0, '#ebd082');
  bezelGrad.addColorStop(0.28, '#926b2d');
  bezelGrad.addColorStop(0.62, '#4a3415');
  bezelGrad.addColorStop(1, '#c89b4b');
  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241809';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner dark recessed rubber gasket
  ctx.fillStyle = '#101b24';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.fill();

  // Clip abyssal Mariana trench vista
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const seaGrad = ctx.createRadialGradient(cx + pxOff, cy - 38 + pyOff, 14, cx, cy, r + 18);
  seaGrad.addColorStop(0, state.escaped ? '#32b6c8' : '#166680');
  seaGrad.addColorStop(0.48, state.escaped ? '#157086' : '#083145');
  seaGrad.addColorStop(1, '#020b12');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Twin exterior submarine searchlight shafts
  const sway = Math.sin(t * 0.45) * 14;
  const beam = ctx.createLinearGradient(cx - 60, cy - r, cx + 26 + sway, cy + r);
  beam.addColorStop(0, 'rgba(132, 248, 255, 0.28)');
  beam.addColorStop(0.55, 'rgba(46, 178, 206, 0.10)');
  beam.addColorStop(1, 'rgba(3, 18, 28, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 70, cy - r);
  ctx.lineTo(cx - 2, cy - r);
  ctx.lineTo(cx + 102 + sway, cy + r);
  ctx.lineTo(cx - 78 + sway, cy + r);
  ctx.closePath();
  ctx.fill();

  // Far jagged canyon silhouettes
  ctx.fillStyle = 'rgba(4, 24, 36, 0.74)';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + 16);
  ctx.lineTo(cx - 90 + pxOff * 0.6, cy - 12);
  ctx.lineTo(cx - 34 + pxOff * 0.6, cy + 24);
  ctx.lineTo(cx + 42 + pxOff * 0.6, cy + 4);
  ctx.lineTo(cx + 96 + pxOff * 0.6, cy - 18);
  ctx.lineTo(cx + r, cy + 14);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Haunting giant translucent bioluminescent deep-sea jellyfish!
  const jx = cx + 52 + pxOff + Math.sin(t * 0.58) * 9;
  const jy = cy - 38 + pyOff + Math.cos(t * 0.82) * 7;
  ctx.save();
  ctx.shadowColor = '#70f4ff';
  ctx.shadowBlur = 18;
  const bellGrad = ctx.createRadialGradient(jx, jy - 4, 2, jx, jy, 24);
  bellGrad.addColorStop(0, 'rgba(210, 255, 255, 0.65)');
  bellGrad.addColorStop(0.6, 'rgba(98, 234, 250, 0.34)');
  bellGrad.addColorStop(1, 'rgba(48, 165, 210, 0.08)');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.ellipse(jx, jy, 22, 13, -0.14, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(154, 248, 255, 0.52)';
  ctx.lineWidth = 1.4;
  for (let f = -2; f <= 2; f++) {
    ctx.beginPath();
    ctx.moveTo(jx + f * 6, jy);
    ctx.quadraticCurveTo(
      jx + f * 7 + Math.sin(t * 2.4 + f) * 6,
      jy + 20,
      jx + f * 6 + Math.cos(t * 2 + f) * 7,
      jy + 42
    );
    ctx.stroke();
  }
  ctx.restore();

  // Hydrothermal vent smoker plume
  for (let p = 0; p < 5; p++) {
    const age = (t * 0.44 + p * 0.2) % 1;
    const vx = cx - 72 + pxOff + Math.sin(t + p) * 7 + age * 12;
    const vy = cy + 74 - age * 88;
    ctx.fillStyle = `rgba(116, 184, 200, ${(0.20 * (1 - age)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(vx, vy, 8 + age * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Near craggy seabed silhouette
  ctx.fillStyle = '#03111b';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy + 60);
  ctx.lineTo(cx - 84 + pxOff, cy + 48);
  ctx.lineTo(cx - 72 + pxOff, cy + 30);
  ctx.lineTo(cx - 58 + pxOff, cy + 52);
  ctx.lineTo(cx - 12 + pxOff, cy + 68);
  ctx.lineTo(cx + 38 + pxOff, cy + 48);
  ctx.lineTo(cx + 84 + pxOff, cy + 24);
  ctx.lineTo(cx + 110 + pxOff, cy + 54);
  ctx.lineTo(cx + r, cy + 38);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent marine snow & ballast vent surge bubbles
  const surgeMult = state.ballastSurgeTimer > 0 || state.escaped ? 3.8 : 1.0;
  for (const p of MARINE_SNOW) {
    const py = ((p.y - t * p.speed * surgeMult + 145) % 290 + 290) % 290 - 145;
    const px = p.x + Math.sin(t * 1.3 + p.phase) * 6;
    const alpha = 0.28 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase));
    ctx.fillStyle = `rgba(130, 248, 244, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, p.r * (surgeMult > 1 ? 1.4 : 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Hidden Phosphor Ink Layer (◆ ▲ ■ ●) — faint etched hairline normally, electric violet-cyan under UV Torch!
  const uvOn = isUvBeamActive(state);
  const ptrDist = Math.hypot(state.pointer.x - cx, state.pointer.y - cy);
  const uvIntensity = uvOn
    ? Math.max(0.4, 1 - Math.max(0, ptrDist - 85) / 180)
    : state.uvCodeDiscovered
      ? 0.26
      : 0.09;

  ctx.save();
  ctx.strokeStyle = uvOn
    ? `rgba(194, 144, 255, ${(uvIntensity * 0.82).toFixed(2)})`
    : `rgba(178, 224, 238, ${uvIntensity.toFixed(2)})`;
  ctx.lineWidth = uvOn ? 2.4 : 1.1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 96, Math.PI * 0.14, Math.PI * 0.86);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glyphCoords = [
    [cx - 74, cy + 10],
    [cx - 25, cy + 32],
    [cx + 25, cy + 32],
    [cx + 74, cy + 10],
  ];

  if (uvOn || state.uvCodeDiscovered) {
    ctx.font = '800 11.5px Consolas, monospace';
    ctx.fillStyle = uvOn
      ? `rgba(228, 202, 255, ${(uvIntensity * 0.96).toFixed(2)})`
      : 'rgba(155, 212, 230, 0.34)';
    ctx.fillText('BALLAST OVERRIDE ORDER', cx, cy - 36);
  }

  UV_PHOSPHOR_SEQUENCE.forEach((glyph, idx) => {
    const [gx, gy] = glyphCoords[idx];
    ctx.save();
    if (uvOn) {
      ctx.shadowColor = '#b478ff';
      ctx.shadowBlur = 22 * uvIntensity;
      ctx.fillStyle = `rgba(238, 218, 255, ${Math.min(1, uvIntensity * 1.15).toFixed(2)})`;
      ctx.font = '900 36px "Segoe UI", sans-serif';
    } else {
      ctx.fillStyle = `rgba(182, 226, 240, ${uvIntensity.toFixed(2)})`;
      ctx.font = '700 26px "Segoe UI", sans-serif';
    }
    ctx.fillText(glyph, gx, gy);

    if (uvOn) {
      ctx.shadowBlur = 6;
      ctx.font = '800 11px Consolas, monospace';
      ctx.fillStyle = `rgba(136, 250, 238, ${uvIntensity.toFixed(2)})`;
      ctx.fillText(`${idx + 1}`, gx, gy + 28);
    }
    ctx.restore();
  });
  ctx.restore();

  // Thick curved glass specular arc + condensation droplets
  const spec = ctx.createLinearGradient(cx - r, cy - r, cx + 36, cy + 10);
  spec.addColorStop(0, 'rgba(228, 252, 255, 0.28)');
  spec.addColorStop(0.42, 'rgba(180, 235, 250, 0.06)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.beginPath();
  ctx.arc(cx - 30, cy - 32, r * 0.85, 0, Math.PI * 2);
  ctx.fill();

  for (const [dx, dy, dr] of [[-64, 78, 2.4], [-24, 102, 1.9], [48, 92, 2.5], [84, 62, 1.8]]) {
    ctx.fillStyle = 'rgba(196, 244, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore(); // end dome clip

  // 16 heavy hex bolts around brass bezel
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    drawRivet(ctx, cx + Math.cos(a) * (r + 14.5), cy + Math.sin(a) * (r + 14.5), 4);
  }

  // Engraved brass plaque at lower rim
  drawRoundedRect(ctx, cx - 84, cy + r + 3, 168, 20, 3);
  ctx.fillStyle = '#291d0c';
  ctx.fill();
  ctx.strokeStyle = '#dbb062';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f6e2ac';
  ctx.font = '800 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('OBSERVATION DOME · -3,480m', cx, cy + r + 16);
  ctx.restore();
}

function drawEngineerWorkbench(ctx, state, textures) {
  const x = 392;
  const y = 456;
  const w = 372;

  ctx.save();
  // Grounded deep floor shadow cast by workbench onto crimson rug
  ctx.fillStyle = 'rgba(0, 0, 0, 0.66)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 622, w * 0.54, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy riveted steel table legs (resting solidly at y = 616)
  ctx.fillStyle = '#182430';
  ctx.fillRect(x + 14, y + 48, 16, 114);
  ctx.fillRect(x + w - 30, y + 48, 16, 114);
  ctx.strokeStyle = '#3f566b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 14, y + 48, 16, 114);
  ctx.strokeRect(x + w - 30, y + 48, 16, 114);

  // Under-desk cross-bar shelf
  ctx.fillStyle = '#111b24';
  ctx.fillRect(x + 30, y + 126, w - 60, 8);

  // Dark oak cabinet apron & center drawer with brass cup pull
  const apron = ctx.createLinearGradient(x, y + 16, x, y + 86);
  apron.addColorStop(0, '#4f351e');
  apron.addColorStop(1, '#2a1a0d');
  ctx.fillStyle = apron;
  ctx.fillRect(x + 14, y + 16, w - 28, 70);
  if (textures?.woodPattern) {
    ctx.fillStyle = textures.woodPattern;
    ctx.fillRect(x + 14, y + 16, w - 28, 70);
  }
  ctx.strokeStyle = '#1d1208';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + 16, w - 28, 70);

  // Front drawers (left, center, right)
  for (const [dx, dw] of [[x + 24, 96], [x + 130, 112], [x + 252, 96]]) {
    ctx.strokeStyle = '#6c4928';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(dx, y + 26, dw, 48);
    // Antique brass cup pull
    ctx.fillStyle = '#d4a652';
    drawRoundedRect(ctx, dx + dw / 2 - 12, y + 46, 24, 9, 4);
    ctx.fill();
    ctx.strokeStyle = '#2e1d0a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Thick beveled dark-oak tabletop surface (trapezoid top plane for 3D depth!)
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 10);
  ctx.lineTo(x + w - 12, y - 10);
  ctx.lineTo(x + w + 4, y + 12);
  ctx.lineTo(x - 4, y + 12);
  ctx.closePath();
  const topGrad = ctx.createLinearGradient(x, y - 10, x, y + 12);
  topGrad.addColorStop(0, state.deskLampLit ? '#7a522d' : '#533820');
  topGrad.addColorStop(1, '#3d2714');
  ctx.fillStyle = topGrad;
  ctx.fill();
  if (textures?.woodPattern) {
    ctx.fillStyle = textures.woodPattern;
    ctx.fill();
  }
  ctx.strokeStyle = '#8b6137';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Front oak slab edge + iron corner brackets
  ctx.fillStyle = '#2e1d0f';
  ctx.fillRect(x - 4, y + 12, w + 8, 10);
  ctx.fillStyle = '#485e73';
  ctx.fillRect(x - 4, y + 11, 16, 12);
  ctx.fillRect(x + w - 12, y + 11, 16, 12);

  // --- PROPS ON THE WORKBENCH ---
  // 1. Glowing Bioluminescent Benthic Specimen Jar (left, x=420)
  const jx = 420;
  const jy = 396;
  const jarGlowAmt = 0.72 + 0.28 * Math.sin(state.ambientTime * 2.8) + state.specimenPulse * 0.4;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(jx + 18, y + 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const liquid = ctx.createRadialGradient(jx + 18, jy + 32, 3, jx + 18, jy + 32, 24);
  liquid.addColorStop(0, `rgba(116, 252, 232, ${(0.55 * jarGlowAmt).toFixed(2)})`);
  liquid.addColorStop(1, 'rgba(18, 92, 104, 0.36)');
  drawRoundedRect(ctx, jx + 2, jy + 8, 32, 48, 6);
  ctx.fillStyle = liquid;
  ctx.fill();
  ctx.strokeStyle = 'rgba(176, 238, 244, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Brass screw lid
  ctx.fillStyle = '#b4883e';
  drawRoundedRect(ctx, jx + 6, jy + 1, 24, 9, 2);
  ctx.fill();
  // Glowing benthic jellyfish inside jar
  ctx.fillStyle = '#c8fff7';
  ctx.shadowColor = '#3de8cb';
  ctx.shadowBlur = 12 * jarGlowAmt;
  ctx.beginPath();
  ctx.arc(jx + 18, jy + 29, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  // 2. Open Stitched Leather Dive Logbook (center of desk, catching golden lamplight!)
  const lx = 486;
  const ly = 420;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(lx - 4, ly + 36, 152, 10);
  // Leather cover
  ctx.fillStyle = '#3d2714';
  drawRoundedRect(ctx, lx - 5, ly - 3, 152, 44, 3);
  ctx.fill();
  // Left & right cream pages with slight open curvature
  ctx.fillStyle = '#f2e8ce';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.quadraticCurveTo(lx + 36, ly - 5, lx + 70, ly + 2);
  ctx.lineTo(lx + 70, ly + 38);
  ctx.lineTo(lx, ly + 36);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e5d8b8';
  ctx.beginPath();
  ctx.moveTo(lx + 72, ly + 2);
  ctx.quadraticCurveTo(lx + 106, ly - 5, lx + 142, ly);
  ctx.lineTo(lx + 142, ly + 36);
  ctx.lineTo(lx + 72, ly + 38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#263038';
  ctx.font = '800 8px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DIVE LOG', lx + 7, ly + 12);
  ctx.fillText('OVERRIDE', lx + 80, ly + 12);
  ctx.strokeStyle = '#5e6a74';
  ctx.lineWidth = 1.3;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.moveTo(lx + 7, ly + 19 + r * 6);
    ctx.lineTo(lx + 62, ly + 19 + r * 6);
    ctx.moveTo(lx + 80, ly + 19 + r * 6);
    ctx.lineTo(lx + 134, ly + 19 + r * 6);
    ctx.stroke();
  }
  ctx.strokeStyle = '#b43524';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx + 7, ly + 25);
  ctx.lineTo(lx + 56, ly + 25);
  ctx.stroke();
  ctx.restore();

  // 3. Enamel Coffee Mug & Brass Dividers
  ctx.save();
  ctx.fillStyle = '#1e3e4f';
  drawRoundedRect(ctx, 642, 434, 20, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#9ac0d4';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(662, 445, 5, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.restore();

  // 4. Articulated Brass Banker's Lamp (right side of desk, x=702)
  ctx.save();
  ctx.fillStyle = '#75521e';
  ctx.beginPath();
  ctx.ellipse(716, 456, 18, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dfb564';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(716, 453);
  ctx.quadraticCurveTo(724, 384, 686, 392);
  ctx.stroke();

  // Flared antique brass / emerald-glass banker shade
  ctx.fillStyle = state.deskLampLit ? '#c89b44' : '#634922';
  ctx.beginPath();
  ctx.moveTo(662, 404);
  ctx.quadraticCurveTo(682, 380, 704, 398);
  ctx.lineTo(698, 412);
  ctx.lineTo(666, 412);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2d38a';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  if (state.deskLampLit) {
    ctx.fillStyle = '#fff5ca';
    ctx.shadowColor = '#ffb43b';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.ellipse(682, 412, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function drawSonarConsole(ctx, state) {
  const x = 786;
  const y = 112;
  const w = 158;
  const h = 152;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(x + 6, y + 7, w, h);

  drawRoundedRect(ctx, x, y, w, h, 6);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#273848');
  body.addColorStop(1, '#121c26');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#3de8cb' : '#587188';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  drawRivet(ctx, x + 8, y + 8, 2.2);
  drawRivet(ctx, x + w - 8, y + 8, 2.2);

  ctx.fillStyle = '#f0e7cf';
  ctx.font = '800 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SONAR CRT', x + w / 2, y + 20);

  // Upper CRT Scope Screen
  const sx = x + 12;
  const sy = y + 27;
  const sw = w - 24;
  const sh = 78;
  drawRoundedRect(ctx, sx, sy, sw, sh, 6);
  ctx.fillStyle = state.fuseInstalled ? '#041d1e' : '#080f15';
  ctx.fill();
  ctx.strokeStyle = '#3d566b';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const rcx = sx + 44;
  const rcy = sy + 39;
  const rr = 30;

  if (state.fuseInstalled) {
    const sweepA = (state.ambientTime * 1.9) % (Math.PI * 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
    ctx.clip();
    for (let k = 0; k < 8; k++) {
      const a0 = sweepA - k * 0.085;
      const a1 = a0 - 0.095;
      ctx.fillStyle = `rgba(61, 232, 203, ${(0.24 * (1 - k / 8)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rcx, rcy);
      ctx.arc(rcx, rcy, rr, a1, a0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(61, 232, 203, 0.32)';
    ctx.lineWidth = 1;
    for (const cr of [11, 21, 30]) {
      ctx.beginPath();
      ctx.arc(rcx, rcy, cr, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#75fae6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(sweepA) * rr, rcy + Math.sin(sweepA) * rr);
    ctx.stroke();

    const bA = (8 / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = '#90ffec';
    ctx.shadowColor = '#3de8cb';
    ctx.shadowBlur = 11;
    ctx.beginPath();
    ctx.arc(rcx + Math.cos(bA) * 21, rcy + Math.sin(bA) * 21, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crisp Sector 8 readout on right half of CRT
    ctx.fillStyle = '#9efbf0';
    ctx.font = '800 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MID ◉', sx + 106, sy + 26);
    ctx.font = '900 28px Consolas, monospace';
    ctx.fillStyle = '#3de8cb';
    ctx.fillText('8', sx + 106, sy + 56);

    // Mini oscilloscope wave
    ctx.strokeStyle = 'rgba(72, 240, 214, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let wx = 0; wx <= 36; wx += 3) {
      const wy = sy + 69 + Math.sin(wx * 0.55 + state.ambientTime * 7) * 3.8;
      if (wx === 0) ctx.moveTo(sx + 88 + wx, wy);
      else ctx.lineTo(sx + 88 + wx, wy);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = '#8b413b';
    ctx.font = '800 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', sx + sw / 2, sy + 35);
    ctx.fillStyle = '#d4874b';
    ctx.font = '700 9.5px Consolas, monospace';
    ctx.fillText('30A FUSE OPEN', sx + sw / 2, sy + 52);
  }

  // Lower Horizontal 30A Cartridge Fuse Bay
  const fx = x + 14;
  const fy = y + 112;
  drawRoundedRect(ctx, fx, fy, w - 28, 28, 4);
  ctx.fillStyle = '#0a121a';
  ctx.fill();
  ctx.strokeStyle = state.fuseInstalled ? '#3de8cb' : '#cf8344';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#b48a46';
  ctx.fillRect(fx + 14, fy + 6, 10, 16);
  ctx.fillRect(fx + w - 52, fy + 6, 10, 16);

  if (state.fuseInstalled) {
    ctx.fillStyle = '#df8d47';
    ctx.fillRect(fx + 22, fy + 7, 14, 14);
    ctx.fillRect(fx + w - 64, fy + 7, 14, 14);
    ctx.fillStyle = '#5eead6';
    ctx.fillRect(fx + 36, fy + 9, w - 100, 10);
  } else {
    ctx.fillStyle = '#d4874b';
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY 30A BAY', fx + (w - 28) / 2, fy + 17);
  }
  ctx.restore();
}

function drawWallKeypad(ctx, state) {
  const x = 792;
  const y = 288;
  const w = 146;
  const h = 172;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(x + 6, y + 7, w, h);

  drawRoundedRect(ctx, x, y, w, h, 7);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#324558');
  body.addColorStop(1, '#14202c');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = state.lock2Open ? '#3de8cb' : '#657e96';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = state.lock2Open ? '#3de8cb' : '#e8523f';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x + 15, y + 17, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#f2e8cf';
  ctx.font = '800 10px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.lock2Open ? 'LOCK II · OPEN' : 'LOCK II · KEYPAD', x + 26, y + 21);

  drawRoundedRect(ctx, x + 10, y + 30, w - 20, 28, 4);
  ctx.fillStyle = '#061015';
  ctx.fill();
  ctx.strokeStyle = '#3f586c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const shown = state.lock2Open
    ? '4 7 9 2'
    : state.keypadInput.padEnd(4, '_').split('').join(' ');
  ctx.fillStyle = state.lock2Open ? '#3de8cb' : '#f6a13a';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 8;
  ctx.font = '900 16px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(shown, x + w / 2, y + 50);
  ctx.shadowBlur = 0;

  // Sculpted 3x4 metallic keycaps
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  const gx0 = x + 12;
  const gy0 = y + 66;
  const bw = 36;
  const bh = 21;
  keys.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const kx = gx0 + col * 43;
    const ky = gy0 + row * 25;
    drawRoundedRect(ctx, kx, ky + 2, bw, bh, 3);
    ctx.fillStyle = '#080e14';
    ctx.fill();

    drawRoundedRect(ctx, kx, ky, bw, bh, 3);
    ctx.fillStyle = k === 'OK' ? '#17544c' : k === 'C' ? '#562727' : '#384e64';
    ctx.fill();
    ctx.strokeStyle = '#6c859e';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#eef5fc';
    ctx.font = '800 10.5px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(k, kx + bw / 2, ky + 14.5);
  });
  ctx.restore();
}

function drawArmoredAirlockDoor(ctx, state) {
  const x = 954;
  const y = 148;
  const w = 198;
  const h = 458;
  const openAmt = state.hatchOpenProgress;

  ctx.save();
  // Grounded threshold floor shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fillRect(x - 10, y + h - 4, w + 20, 16);

  // Heavy riveted outer armored doorframe standing on floor (y=606)
  const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  frameGrad.addColorStop(0, '#3a4e60');
  frameGrad.addColorStop(0.5, '#1e2c39');
  frameGrad.addColorStop(1, '#111b24');
  drawRoundedRect(ctx, x - 10, y - 10, w + 20, h + 12, 16);
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = state.lock3Open ? '#3de8cb' : '#5e7890';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top Header Arch with 3 Luminous Hydraulic Lock Jewels (I, II, III)
  const lights = [
    { cx: x + 50, lit: state.lock1Open },
    { cx: x + 99, lit: state.lock2Open },
    { cx: x + 148, lit: state.lock3Open },
  ];
  for (const l of lights) {
    ctx.fillStyle = '#0e1720';
    ctx.beginPath();
    ctx.arc(l.cx, y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b48a46';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = l.lit ? '#3de8cb' : '#e8523f';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(l.cx, y + 10, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Interior Sunlit-Aquamarine Ascent Chamber & Vertical Escape Ladder (revealed as door swings open!)
  const ix = x + 8;
  const iy = y + 32;
  const iw = w - 16;
  const ih = h - 38;
  ctx.save();
  drawRoundedRect(ctx, ix, iy, iw, ih, 8);
  ctx.clip();

  const chamberGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
  chamberGrad.addColorStop(0, '#f4fffd');
  chamberGrad.addColorStop(0.28, '#72f4e2');
  chamberGrad.addColorStop(0.68, '#177c8f');
  chamberGrad.addColorStop(1, '#072a38');
  ctx.fillStyle = chamberGrad;
  ctx.fillRect(ix, iy, iw, ih);

  // Perspective vertical steel ascent ladder inside airlock chamber
  ctx.strokeStyle = 'rgba(18, 62, 74, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ix + iw * 0.34, iy);
  ctx.lineTo(ix + iw * 0.28, iy + ih);
  ctx.moveTo(ix + iw * 0.66, iy);
  ctx.lineTo(ix + iw * 0.72, iy + ih);
  ctx.stroke();
  for (let ry = iy + 26; ry < iy + ih; ry += 32) {
    const frac = (ry - iy) / ih;
    const lx = ix + iw * (0.34 - frac * 0.06);
    const rx = ix + iw * (0.66 + frac * 0.06);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx, ry);
    ctx.lineTo(rx, ry);
    ctx.stroke();
  }

  // Rising champagne bubbles inside bright ascent chamber
  if (openAmt > 0.05) {
    for (let i = 0; i < 24; i++) {
      const bx = ix + 18 + ((i * 31) % (iw - 36)) + Math.sin(state.ambientTime * 2 + i) * 6;
      const by = iy + ih - ((state.ambientTime * (55 + (i % 5) * 16) + i * 33) % ih);
      ctx.fillStyle = 'rgba(240, 255, 253, 0.85)';
      ctx.beginPath();
      ctx.arc(bx, by, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Heavy Armored Airlock Door Slab (hinged on RIGHT jamb at ix+iw, swings smoothly open in 3D!)
  ctx.save();
  ctx.translate(ix + iw, iy);
  if (openAmt > 0.08) {
    // Thick beveled machined steel door edge visible as door opens!
    ctx.fillStyle = '#3b5368';
    ctx.fillRect(-16 * openAmt, 4, 16 * openAmt, ih - 8);
  }
  ctx.scale(Math.max(0.14, 1 - openAmt * 0.86), 1);
  ctx.translate(-iw, 0);

  // Painted deep verdigris-iron armored door face (high contrast against dark hull!)
  const slab = ctx.createLinearGradient(0, 0, iw, ih);
  slab.addColorStop(0, '#2a4d54');
  slab.addColorStop(0.5, '#19353c');
  slab.addColorStop(1, '#0f2228');
  drawRoundedRect(ctx, 0, 0, iw, ih, 8);
  ctx.fillStyle = slab;
  ctx.fill();
  ctx.strokeStyle = '#53808a';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rivets around armored door perimeter
  for (let ry = 18; ry < ih - 12; ry += 46) {
    drawRivet(ctx, 12, ry, 2.8);
    drawRivet(ctx, iw - 12, ry, 2.8);
  }

  // Engraved brass plaque above wheel
  drawRoundedRect(ctx, 22, 22, iw - 44, 24, 3);
  ctx.fillStyle = '#281c0c';
  ctx.fill();
  ctx.strokeStyle = '#d8ae5c';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f6e1a8';
  ctx.font = '800 9.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LOCK III · AIRLOCK WHEEL', iw / 2, 37);

  // 3 Heavy Horizontal Sliding Steel Locking Bolts along left edge of door!
  const bolts = [
    { by: 108, open: state.lock1Open },
    { by: 202, open: state.lock2Open },
    { by: 300, open: state.lock3Open },
  ];
  for (const b of bolts) {
    const retract = b.open ? 22 : 0;
    ctx.fillStyle = b.open ? '#19544e' : '#63302b';
    drawRoundedRect(ctx, -12 + retract, b.by - 10, 34, 20, 4);
    ctx.fill();
    ctx.strokeStyle = b.open ? '#3de8cb' : '#e8523f';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // Colossal Built-In 3-Ring Brushed-Brass Concentric Rotary Pressure Wheel
  const wcx = iw / 2 + 4;
  const wcy = 208;
  ctx.save();
  ctx.translate(wcx, wcy);

  // Wheel cast shadow on verdigris door
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.arc(4, 6, 76, 0, Math.PI * 2);
  ctx.fill();

  // Top fixed gold alignment chevron
  ctx.fillStyle = '#fae094';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(-7, -91);
  ctx.lineTo(7, -91);
  ctx.closePath();
  ctx.fill();

  const rings = [
    { r: 66, w: 16, angle: state.dialVisualAngles[0], c1: '#e4bc68', c2: '#8a6425', marker: '#f6b84c' },
    { r: 47, w: 15, angle: state.dialVisualAngles[1], c1: '#c49648', c2: '#6b4c1c', marker: '#3de8cb' },
    { r: 29, w: 13, angle: state.dialVisualAngles[2], c1: '#ecc472', c2: '#916a2c', marker: '#ef5b4a' },
  ];
  rings.forEach((ring, rIdx) => {
    ctx.save();
    ctx.rotate(-ring.angle);
    ctx.strokeStyle = '#0c141c';
    ctx.lineWidth = ring.w + 4;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    const g = ctx.createLinearGradient(-ring.r, -ring.r, ring.r, ring.r);
    g.addColorStop(0, ring.c1);
    g.addColorStop(0.5, ring.c2);
    g.addColorStop(1, ring.c1);
    ctx.strokeStyle = g;
    ctx.lineWidth = ring.w;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = i === state.dialRings[rIdx] ? '#ffffff' : 'rgba(18, 12, 4, 0.5)';
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ring.r - ring.w * 0.42), Math.sin(a) * (ring.r - ring.w * 0.42));
      ctx.lineTo(Math.cos(a) * (ring.r + ring.w * 0.42), Math.sin(a) * (ring.r + ring.w * 0.42));
      ctx.stroke();
    }

    const valA = (state.dialRings[rIdx] / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = ring.marker;
    ctx.shadowColor = ring.marker;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(Math.cos(valA) * ring.r, Math.sin(valA) * ring.r, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Central hub readout
  ctx.fillStyle = '#0f1a23';
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ecc878';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = state.lock3Open ? '#3de8cb' : '#f8e2a6';
  ctx.font = '800 10.5px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.lock3Open ? 'OPEN' : `${state.dialRings[0]}-${state.dialRings[1]}-${state.dialRings[2]}`,
    0,
    1
  );
  ctx.restore();

  // Heavy brass release pull-lever below wheel
  ctx.fillStyle = '#18242e';
  drawRoundedRect(ctx, iw / 2 - 14, 314, 28, 66, 6);
  ctx.fill();
  ctx.strokeStyle = '#b48a46';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = state.lock3Open ? '#3de8cb' : '#d64838';
  ctx.beginPath();
  ctx.arc(iw / 2, state.lock3Open ? 362 : 332, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5d68c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore(); // end door transform

  // Twin heavy brass hinges along right outer jamb
  ctx.fillStyle = '#c49648';
  drawRoundedRect(ctx, x + w - 2, y + 86, 12, 34, 3);
  ctx.fill();
  drawRoundedRect(ctx, x + w - 2, y + 324, 12, 34, 3);
  ctx.fill();
  ctx.restore();
}

function drawVolumetricLightingPass(ctx, state) {
  const t = state.ambientTime;
  const sway = Math.sin(t * 1.15) * 0.03;

  // 1. Overhead hanging brass caged tungsten pendant lamp above Observation Dome
  ctx.save();
  ctx.translate(578, 72);
  ctx.rotate(sway);
  ctx.fillStyle = '#5e441e';
  ctx.fillRect(-3, 0, 6, 8);
  ctx.fillStyle = '#926b2d';
  ctx.beginPath();
  ctx.moveTo(-18, 8);
  ctx.lineTo(18, 8);
  ctx.lineTo(25, 16);
  ctx.lineTo(-25, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e4be70';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = state.escaped ? '#d8fff9' : '#fff0bd';
  ctx.shadowColor = state.escaped ? '#3de8cb' : '#ffa030';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(0, 18, 7.5, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // 2. Anxious Crimson Emergency Strobe Beacon on upper-left rib (shifts teal once Lock I & II clear!)
  const bx = 374;
  const by = 104;
  const safe = state.lock1Open && state.lock2Open;
  const pulse = safe ? 0.6 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4));
  ctx.save();
  ctx.fillStyle = '#253442';
  drawRoundedRect(ctx, bx - 13, by - 12, 26, 10, 3);
  ctx.fill();
  ctx.fillStyle = safe ? '#3de8cb' : '#f25742';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 16 * pulse;
  ctx.beginPath();
  ctx.arc(bx, by, 8.5, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // --- ADDITIVE CINEMATIC BLOOM & VOLUMETRIC LIGHT RAYS ---
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // A. Overhead warm tungsten volumetric cone
  const overhead = ctx.createRadialGradient(578, 110, 10, 578, 270, 440);
  overhead.addColorStop(0, state.escaped ? 'rgba(92, 245, 224, 0.22)' : 'rgba(255, 186, 82, 0.20)');
  overhead.addColorStop(0.5, state.escaped ? 'rgba(42, 185, 178, 0.06)' : 'rgba(225, 130, 38, 0.06)');
  overhead.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = overhead;
  ctx.fillRect(140, 82, 880, 540);

  // B. Intense painterly Golden Banker's Lamp bloom across Workbench, Logbook, & Rug!
  if (state.deskLampLit) {
    const deskBloom = ctx.createRadialGradient(682, 416, 12, 665, 455, 245);
    deskBloom.addColorStop(0, 'rgba(255, 214, 116, 0.44)');
    deskBloom.addColorStop(0.32, 'rgba(248, 158, 52, 0.20)');
    deskBloom.addColorStop(0.7, 'rgba(210, 108, 26, 0.06)');
    deskBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = deskBloom;
    ctx.beginPath();
    ctx.arc(665, 455, 245, 0, Math.PI * 2);
    ctx.fill();
  }

  // C. Cold Abyssal Cyan-Teal caustic spill from Observation Dome onto hull & floor
  const domeSpill = ctx.createRadialGradient(578, 256, 124, 578, 268, 290);
  domeSpill.addColorStop(0, 'rgba(72, 224, 240, 0.16)');
  domeSpill.addColorStop(0.55, 'rgba(32, 138, 170, 0.07)');
  domeSpill.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = domeSpill;
  ctx.beginPath();
  ctx.arc(578, 268, 290, 0, Math.PI * 2);
  ctx.fill();

  // D. Crimson emergency beacon halo
  const beaconHalo = ctx.createRadialGradient(bx, by, 4, bx, by, 118);
  beaconHalo.addColorStop(
    0,
    safe
      ? `rgba(61, 232, 203, ${(0.28 * pulse).toFixed(3)})`
      : `rgba(240, 68, 48, ${(0.34 * pulse).toFixed(3)})`
  );
  beaconHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = beaconHalo;
  ctx.beginPath();
  ctx.arc(bx, by, 118, 0, Math.PI * 2);
  ctx.fill();

  // E. Radiant Diagonal Sunlit-Aquamarine Volumetric Escape Light Flooding the Cabin Floor on Breach!!
  if (state.hatchOpenProgress > 0.05) {
    const a = state.hatchOpenProgress;
    const breachGrad = ctx.createLinearGradient(1050, 220, 480, 740);
    breachGrad.addColorStop(0, `rgba(176, 255, 246, ${(0.48 * a).toFixed(3)})`);
    breachGrad.addColorStop(0.45, `rgba(64, 232, 214, ${(0.22 * a).toFixed(3)})`);
    breachGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = breachGrad;
    ctx.beginPath();
    ctx.moveTo(962, 180);
    ctx.lineTo(1144, 180);
    ctx.lineTo(1144, 604);
    ctx.lineTo(420, 780);
    ctx.lineTo(610, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphereAndEffects(ctx, state, hotspots) {
  const t = state.ambientTime;
  // Floating golden dust motes
  for (const d of CABIN_DUST) {
    const x = ((d.x + t * d.vx) % W + W) % W;
    const y = ((d.y + t * d.vy) % 620 + 620) % 620;
    const distCenter = Math.abs(x - 600);
    const factor = Math.max(0.14, 1 - distCenter / 520);
    const alpha = factor * (0.14 + 0.14 * Math.sin(t * 1.9 + d.phase));
    ctx.fillStyle = `rgba(255, 228, 166, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pressurized steam puffs from valve
  for (const sp of state.steamParticles) {
    const k = sp.age / sp.maxAge;
    ctx.fillStyle = `rgba(220, 242, 250, ${(0.40 * (1 - k)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r * (1 + k * 2.1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle brass hover / keyboard focus ring (only when no modal panel is open)
  if (!state.activePanel && !state.escaped) {
    const activeId = state.hoveredHotspotId;
    const focusHotspot =
      state.focusedHotspotIndex >= 0 ? hotspots[state.focusedHotspotIndex] : null;
    for (const h of hotspots) {
      const isHover = h.id === activeId;
      const isFocus = focusHotspot && focusHotspot.id === h.id;
      if (!isHover && !isFocus) continue;
      ctx.save();
      ctx.strokeStyle = isHover ? 'rgba(248, 206, 116, 0.9)' : 'rgba(61, 232, 203, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 14;
      if (h.kind === 'circle') {
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, h.r + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        drawRoundedRect(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 8);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Live 365nm UV Torch violet spotlight cone
  if (isUvBeamActive(state)) {
    const px = state.pointer.x;
    const py = state.pointer.y;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cone = ctx.createRadialGradient(px, py, 16, px, py, 206);
    cone.addColorStop(0, 'rgba(176, 122, 255, 0.36)');
    cone.addColorStop(0.55, 'rgba(116, 66, 225, 0.16)');
    cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(px, py, 206, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(208, 166, 255, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(px, py, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Click ripple pulses & flying item pickup arcs
  for (const p of state.pulseEffects) {
    const k = p.age / p.maxAge;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.lineWidth = 3 * (1 - k * 0.5);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12 + k * 66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const f of state.flyingPickups) {
    const k = f.progress;
    const ease = 1 - Math.pow(1 - k, 3);
    const x = f.startX + (f.targetX - f.startX) * ease;
    const y = f.startY + (f.targetY - f.startY) * ease - Math.sin(k * Math.PI) * 95;
    ctx.save();
    ctx.fillStyle = '#fae08a';
    ctx.shadowColor = '#fae08a';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x, y, 10 * (1 - k * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderCabinRoom(ctx, state, hotspots, textures) {
  ctx.clearRect(0, 0, W, H);
  drawRoomPerspectiveShell(ctx, state, textures);
  drawCopperConduits(ctx, state);
  drawSteamPipeAndDivingHelmet(ctx, state);
  drawTrenchChart(ctx, state, textures);
  drawWallBrassGauges(ctx, state);
  drawSpecimenLocker(ctx, state);
  drawDeckGrateAndKey(ctx, state);
  drawObservationDome(ctx, state);
  drawEngineerWorkbench(ctx, state, textures);
  drawSonarConsole(ctx, state);
  drawWallKeypad(ctx, state);
  drawArmoredAirlockDoor(ctx, state);
  drawVolumetricLightingPass(ctx, state);
  drawAtmosphereAndEffects(ctx, state, hotspots);

  // Subtle moody filmic vignette framing the bathysphere interior
  const vig = ctx.createRadialGradient(W / 2, H / 2 - 20, 380, W / 2, H / 2, 820);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 5, 9, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
