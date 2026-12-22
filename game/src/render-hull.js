// Bathysphere pressure hull architecture, Canvas2D primitives, perspective deck, depth scale,
// copper conduits, bilge drain valve, crimson runner rug, and recessed bilge grate.

const W = 1280, H = 800;

export function lgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [s, c] of stops) g.addColorStop(s, c);
  return g;
}

export function rgrad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [s, c] of stops) g.addColorStop(s, c);
  return g;
}

export function dot(ctx, x, y, r, fill, stroke, lw = 1.5) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function rbox(ctx, x, y, w, h, r, fill, stroke, lw = 1.5) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function poly(ctx, pts, fill, stroke, lw = 1.5) {
  ctx.beginPath(); pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function seg(ctx, x1, y1, x2, y2, stroke, lw = 1.5) {
  if (stroke) ctx.strokeStyle = stroke;
  ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function drawRivet(ctx, x, y, r = 3.2) {
  dot(ctx, x + 1, y + 1.3, r, 'rgba(2,5,9,0.88)');
  dot(ctx, x, y, r, rgrad(ctx, x - r * 0.35, y - r * 0.35, 0.3, x, y, r, [[0, '#a6c0d2'], [0.55, '#4c6377'], [1, '#16212b']]));
}

function drawHullArchitecture(ctx, state, textures) {
  const bx0 = 118, bx1 = 1162, by0 = 86, by1 = 596;
  ctx.fillStyle = rgrad(ctx, 578, 300, 80, 640, 355, 690, [[0, '#24424e'], [0.46, '#152b36'], [0.84, '#0c1922'], [1, '#060f16']]);
  ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);

  for (const sx of [374, 772, 946]) {
    seg(ctx, sx, by0, sx, by1, 'rgba(3,9,14,0.68)', 2.2);
    seg(ctx, sx + 2, by0, sx + 2, by1, 'rgba(146,192,210,0.11)', 1);
    for (let ry = by0 + 28; ry < by1 - 24; ry += 68) { drawRivet(ctx, sx - 6, ry, 2); drawRivet(ctx, sx + 7, ry, 2); }
  }
  for (const [rx, ry, rr] of [[156, 434, 48], [408, 126, 42], [752, 424, 52], [948, 124, 38]]) dot(ctx, rx, ry, rr, rgrad(ctx, rx, ry, 4, rx, ry, rr, [[0, 'rgba(118,56,22,0.16)'], [1, 'rgba(0,0,0,0)']]));

  // Lower dark-iron dado wainscot & damp 3.2m high-water tide stain after draining
  ctx.fillStyle = lgrad(ctx, 0, 446, 0, by1, [[0, '#10212b'], [1, '#071118']]); ctx.fillRect(bx0, 446, bx1 - bx0, by1 - 446);
  ctx.fillStyle = '#2f4959'; ctx.fillRect(bx0, 444, bx1 - bx0, 5); ctx.fillStyle = '#060d13'; ctx.fillRect(bx0, 449, bx1 - bx0, 3);
  if (state.waterLevel < 0.85) {
    ctx.fillStyle = lgrad(ctx, 0, 528, 0, by1, [[0, 'rgba(62,158,150,0.14)'], [0.16, 'rgba(7,22,28,0.34)'], [1, 'rgba(4,12,18,0.44)']]);
    ctx.fillRect(bx0, 528, bx1 - bx0, by1 - 528); seg(ctx, bx0, 532, bx1, 532, 'rgba(130,214,206,0.22)', 1.2);
  }

  ctx.fillStyle = 'rgba(218,192,134,0.34)'; ctx.font = '800 9px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText('NEREID-4 · AIRLOCK B-07 · 4000M', 1053, 127);

  poly(ctx, [[0, 0], [W, 0], [bx1, by0], [bx0, by0]], lgrad(ctx, 0, 0, 0, by0 + 12, [[0, '#03080d'], [0.68, '#0e1d27'], [1, '#1b303e']]));
  for (const [tx, bx] of [[235, 308], [578, 578], [915, 842], [1125, 1022]]) { seg(ctx, tx, 0, bx, by0, '#060d14', 9); seg(ctx, tx, 0, bx, by0, '#2d4454', 2.6); }

  ctx.fillStyle = '#1b2d3a'; ctx.fillRect(bx0, by0 - 8, bx1 - bx0, 12);
  ctx.strokeStyle = '#050b10'; ctx.lineWidth = 2; ctx.strokeRect(bx0, by0 - 8, bx1 - bx0, 12);
  for (let rx = bx0 + 20; rx < bx1; rx += 54) drawRivet(ctx, rx, by0 - 2, 2.4);

  ctx.fillStyle = '#152531'; ctx.strokeStyle = '#334c5e'; ctx.lineWidth = 1.6;
  for (const [cx, dir] of [[bx0, 1], [bx1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx, by0 + 4); ctx.lineTo(cx + dir * 42, by0 + 4); ctx.quadraticCurveTo(cx + dir * 10, by0 + 12, cx, by0 + 46); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  const drawSide = (xO, xI, stops, fracs) => {
    poly(ctx, [[xO, 0], [xI, by0], [xI, by1], [xO, H]], lgrad(ctx, xO, 0, xI, 0, stops));
    for (const f of fracs) { const rx = xO + (xI - xO) * f; seg(ctx, rx, by0 * f, rx, H - (H - by1) * f, '#040a10', 11); seg(ctx, rx, by0 * f, rx, H - (H - by1) * f, '#2e4556', 4); }
  };
  drawSide(0, bx0, [[0, '#071118'], [0.64, '#142632'], [1, '#0a1720']], [0.34, 0.72]);
  drawSide(W, bx1, [[0, '#060f16'], [0.6, '#152835'], [1, '#0a1620']], [0.3, 0.68]);

  seg(ctx, 1182, 466, 1182, 650, 'rgba(222,238,242,0.34)', 1.6);
  ctx.font = '800 9px Consolas, monospace'; ctx.textAlign = 'left';
  for (const [my, lbl] of [[482, '4m'], [534, '3m'], [586, '2m'], [638, '1m']]) {
    seg(ctx, 1176, my, 1194, my, lbl === '3m' ? 'rgba(126,244,232,0.72)' : 'rgba(218,232,238,0.42)', 1.6);
    ctx.fillStyle = lbl === '3m' ? 'rgba(148,250,240,0.85)' : 'rgba(186,212,224,0.56)'; ctx.fillText(lbl, 1198, my + 3);
  }

  ctx.beginPath(); ctx.moveTo(86, 62); ctx.quadraticCurveTo(280, 110, 442, 82); ctx.moveTo(718, 82); ctx.quadraticCurveTo(885, 112, 1194, 56);
  ctx.strokeStyle = '#060c12'; ctx.lineWidth = 5.5; ctx.stroke(); ctx.strokeStyle = '#3f5668'; ctx.lineWidth = 1.4; ctx.stroke();
  for (const [dx, topY, ph] of [[126, 94, 0.1], [946, 92, 2.3], [1166, 108, 4.1]]) {
    const cy = (state.ambientTime * 0.52 + ph) % 1;
    if (cy < 0.78) { const k = cy / 0.78; ctx.fillStyle = `rgba(142,238,244,${(0.55 * (1 - k * 0.55)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(dx, topY + k * k * 145, 1.5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); }
  }

  poly(ctx, [[bx0, by1], [bx1, by1], [W, H], [0, H]], lgrad(ctx, 0, by1, 0, H, [[0, '#1f303e'], [0.24, '#14212c'], [0.7, '#0b141c'], [1, '#050b10']]));
  for (let i = 0; i <= 10; i++) seg(ctx, bx0 + ((bx1 - bx0) * i) / 10, by1, (W * i) / 10, H, 'rgba(4,9,14,0.74)', 1.8);
  for (const fy of [624, 662, 712, 768]) seg(ctx, 0, fy, W, fy, 'rgba(138,178,200,0.13)', 1.2);
  if (textures?.steelPattern) { ctx.fillStyle = textures.steelPattern; ctx.fillRect(0, 0, W, H); }

  for (const cx of [bx0, bx1]) { ctx.fillStyle = lgrad(ctx, cx - 24, 0, cx + 24, 0, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(2,5,9,0.72)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - 24, by0, 48, by1 - by0); }
  ctx.fillStyle = lgrad(ctx, 0, by1 - 14, 0, by1 + 14, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(2,6,10,0.76)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(bx0, by1 - 14, bx1 - bx0, 28);
}

function drawRunnerRugAndMedallion(ctx, state) {
  const pts = state.rugPeeled ? [[358, 608], [798, 608], [836, 682], [440, 682], [350, 622]] : [[358, 608], [798, 608], [836, 682], [320, 682]];
  poly(ctx, pts, lgrad(ctx, 0, 608, 0, 682, [[0, '#682328'], [0.55, '#47171b'], [1, '#290c0f']]), '#c49648', 2.2);
  ctx.beginPath(); ctx.moveTo(374, 616); ctx.lineTo(784, 616); ctx.lineTo(816, 673); ctx.lineTo(state.rugPeeled ? 446 : 340, 673);
  ctx.strokeStyle = 'rgba(232,192,114,0.48)'; ctx.lineWidth = 1.4; ctx.stroke();

  if (state.rugPeeled) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.beginPath(); ctx.ellipse(362, 663, 35, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgrad(ctx, 356, 656, 4, 362, 660, 33, [[0, '#fff0b2'], [0.55, '#ca9840'], [1, '#684817']]);
    ctx.beginPath(); ctx.ellipse(362, 660, 33, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#2d1e09'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#180f04'; ctx.font = '900 9px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('VALVE→KEY', 362, 663);
    poly(ctx, [[352, 624], [446, 682], [454, 634]], 'rgba(0,0,0,0.5)');
    poly(ctx, [[350, 622], [440, 682], [444, 632]], lgrad(ctx, 350, 622, 444, 682, [[0, '#d4c096'], [1, '#988159']]), '#6c5634', 1.4);
  }
}

function drawCopperConduitsAndValve(ctx, state) {
  const drawPipe = (pts, lit, col) => {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const trace = (dy = 0) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + dy) : ctx.lineTo(x, y + dy))); ctx.stroke(); };
    ctx.strokeStyle = 'rgba(2,6,10,0.85)'; ctx.lineWidth = 14; trace(3);
    ctx.strokeStyle = lit ? '#256662' : '#654621'; ctx.lineWidth = 8.5; trace(0);
    ctx.strokeStyle = lit ? col : '#c6974e'; ctx.lineWidth = lit ? 3.2 : 2;
    if (lit) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
    trace(0); ctx.shadowBlur = 0;
    for (let i = 1; i < pts.length - 1; i++) dot(ctx, pts[i][0], pts[i][1], 5.5, '#8d6830', '#1e1408', 1.4);
    ctx.restore();
  };
  drawPipe([[338, 434], [386, 434], [386, 412], [768, 412], [768, 474], [954, 474]], state.lock1Open, '#3de8cb');
  drawPipe([[346, 314], [392, 314], [392, 386], [786, 386]], state.lock2Open, '#3de8cb');
  drawPipe([[928, 378], [956, 378]], state.lock2Open, '#3de8cb');
  drawPipe([[932, 188], [974, 188], [974, 170]], state.fuseInstalled, '#4df0d4');

  ctx.fillStyle = lgrad(ctx, 54, 0, 76, 0, [[0, '#362612'], [0.38, '#cc9c52'], [0.66, '#8b642c'], [1, '#261a0c']]); ctx.fillRect(56, 48, 18, 560);
  for (const fy of [162, 260, 420]) rbox(ctx, 50, fy, 30, 12, 2, '#8b6630', '#24180a', 1.4);

  ctx.save(); ctx.translate(65, 340); ctx.rotate(state.valveAngle);
  dot(ctx, 2, 3, 23, 'rgba(0,0,0,0.58)');
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; seg(ctx, 0, 0, Math.cos(a) * 20, Math.sin(a) * 20, '#9c2f24', 4.6); }
  dot(ctx, 0, 0, 21, null, '#dc4c3a', 5.5); dot(ctx, 0, 0, 6.5, '#e8c476');
  ctx.restore();
}

function drawDeckGrateAndKey(ctx, state) {
  poly(ctx, [[148, 620], [286, 620], [272, 678], [130, 678]], '#04090e', '#3f5970', 2.2);
  if (!state.keyTaken) {
    ctx.save(); ctx.translate(212, 648); ctx.rotate(-0.16);
    ctx.shadowColor = `rgba(255,224,126,${(0.76 + 0.24 * Math.sin(state.ambientTime * 4.2)).toFixed(2)})`;
    ctx.shadowBlur = state.grateOpened ? 18 : 12;
    dot(ctx, -20, 0, 9.5, null, '#ffea9c', 3.8);
    seg(ctx, -11, 0, 24, 0, '#ffea9c', 3.8); seg(ctx, 14, 0, 14, 8, '#ffea9c', 3.8); seg(ctx, 21, 0, 21, 10, '#ffea9c', 3.8);
    ctx.restore();
  }
  ctx.save();
  if (state.grateOpened) { ctx.translate(124, 634); ctx.rotate(-0.18); ctx.globalAlpha = 0.65; } else { ctx.translate(144, 616); ctx.rotate(0.03); }
  ctx.strokeStyle = '#648098'; ctx.lineWidth = 2.6; ctx.strokeRect(0, 0, 140, 54);
  for (let gx = 16; gx < 134; gx += 18) seg(ctx, gx, 0, gx, 54, '#648098', 2.6);
  ctx.restore();
  ctx.fillStyle = '#a2c2da'; ctx.font = '700 9.5px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText(state.keyTaken ? 'BILGE GRATE' : state.grateOpened ? 'BRASS KEY' : 'LOOSE BILGE GRATE', 206, 694);
}

export function renderHullShell(ctx, state, textures) {
  drawHullArchitecture(ctx, state, textures);
  drawRunnerRugAndMedallion(ctx, state);
  drawCopperConduitsAndValve(ctx, state);
  drawDeckGrateAndKey(ctx, state);
}
