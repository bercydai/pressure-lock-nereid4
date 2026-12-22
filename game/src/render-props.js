// Environmental props, plain-sight clues, rim lighting & storytelling fixtures (Nereid-4).

import { CHART_STATIONS, UV_PHOSPHOR_SEQUENCE } from './puzzles.js';
import { dot, drawRivet, lgrad, poly, rbox, rgrad, seg } from './render-hull.js';
import { isUvBeamActive } from './state.js';

const MARINE_SNOW = Array.from({ length: 50 }, (_, i) => ({
  x: ((i * 97 + 19) % 290) - 145, y: ((i * 53 + 11) % 290) - 145,
  r: 0.8 + (i % 4) * 0.65, speed: 5 + (i % 5) * 4.4, phase: i * 0.71,
}));

function drawWallStorytellingProps(ctx, state) {
  ctx.fillStyle = '#4e667c'; ctx.fillRect(18, 178, 14, 18);
  ctx.strokeStyle = '#9db6c8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(26, 198, 6, 0, Math.PI); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = i % 2 === 0 ? '#9c7c4e' : '#735833'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.ellipse(26 + i * 1.4, 240 + i * 1.5, 13 + i * 1.5, 40 - i * 1.5, 0.08, 0, Math.PI * 2); ctx.stroke();
  }
  dot(ctx, 65, 134, 11, '#101d26', '#c89c4c', 2); seg(ctx, 65, 134, 71, 128, '#ef5b4a', 1.6);

  // Brass bulkhead barometer & salvage reagent shelf (with cyan dome rim light)
  dot(ctx, 406, 176, 19, 'rgba(0,0,0,0.6)'); dot(ctx, 406, 174, 17, '#111e28', '#c89b4b', 3.2);
  const bA = state.lock2Open ? -Math.PI * 0.72 : -Math.PI * 0.25;
  seg(ctx, 406, 174, 406 + Math.cos(bA) * 11, 174 + Math.sin(bA) * 11, state.lock2Open ? '#3de8cb' : '#f6a13a', 1.8);
  dot(ctx, 406, 174, 2.5, '#f0d080');

  const sx = 382, sy = 248;
  ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.fillRect(sx + 2, sy + 7, 50, 9);
  ctx.fillStyle = '#364b5c'; ctx.fillRect(sx, sy, 48, 6);
  ctx.fillStyle = 'rgba(130,240,248,0.34)'; ctx.fillRect(sx, sy, 48, 1.5);
  ctx.fillStyle = '#243544'; ctx.fillRect(sx + 6, sy + 6, 5, 10); ctx.fillRect(sx + 37, sy + 6, 5, 10);
  for (const [vx, vh, col] of [[sx + 6, 22, 'rgba(64,234,212,0.62)'], [sx + 19, 17, 'rgba(246,176,64,0.64)'], [sx + 32, 24, 'rgba(138,186,255,0.45)']]) {
    rbox(ctx, vx, sy - vh, 9, vh, 2, col, 'rgba(210,240,248,0.65)', 1);
    ctx.fillStyle = '#8b652d'; ctx.fillRect(vx + 1.5, sy - vh - 3, 6, 3);
  }

  // Hanging brass hydrophone headphones + coiled cable between Dome & Sonar
  ctx.save();
  rbox(ctx, 740, 200, 16, 14, 2, '#3a4e60', '#8fa8be', 1.2);
  ctx.strokeStyle = '#c49648'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(748, 232, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  rbox(ctx, 728, 230, 11, 22, 4, '#243544', '#dfb462', 1.4); rbox(ctx, 757, 230, 11, 22, 4, '#243544', '#dfb462', 1.4);
  if (state.fuseInstalled) dot(ctx, 748, 207, 3, '#3de8cb');
  ctx.beginPath(); ctx.moveTo(762, 252); ctx.bezierCurveTo(766, 286, 742, 290, 754, 266); ctx.bezierCurveTo(766, 248, 774, 244, 780, 244);
  ctx.strokeStyle = '#0a1118'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#4f687c'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();

  // Far-right draped ribbed oxygen hose
  ctx.save();
  ctx.beginPath(); ctx.moveTo(1236, 108); ctx.bezierCurveTo(1258, 220, 1212, 305, 1244, 420);
  ctx.strokeStyle = '#070e15'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = '#334d5c'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#6f8ea0'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]); ctx.stroke();
  ctx.restore();
}

function drawDivingHelmetAndCrate(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(20, 636, 98, 18);
  rbox(ctx, 18, 574, 96, 70, 4, lgrad(ctx, 18, 568, 114, 648, [[0, '#334452'], [1, '#121c25']]), '#50677c', 2);
  seg(ctx, 18, 608, 114, 608, 'rgba(10,18,26,0.72)', 1.5);

  ctx.translate(66, 566); ctx.rotate(Math.sin(state.ambientTime * 28) * state.helmetWobble * 0.08);
  ctx.fillStyle = lgrad(ctx, -42, -6, 42, 16, [[0, '#6e4e1e'], [0.45, '#dbaf5e'], [1, '#5a3f17']]);
  ctx.beginPath(); ctx.ellipse(0, 8, 42, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#2d1e09'; ctx.lineWidth = 1.6; ctx.stroke();

  dot(ctx, 0, -30, 38, rgrad(ctx, -14, -46, 6, 0, -32, 44, [[0, '#fce49c'], [0.45, '#be903f'], [0.85, '#6b4c1d'], [1, '#3b280e']]), '#2c1e0a', 1.8);
  if (state.helmetOpened) {
    dot(ctx, 10, -30, 17, '#121c24', '#c99c4a', 2.4);
    if (!state.cellTaken) {
      rbox(ctx, 3, -39, 14, 18, 2, '#d98738', '#ffe49e', 1.2);
      ctx.fillStyle = '#f8df94'; ctx.fillRect(5, -42, 4, 3); ctx.fillRect(11, -42, 4, 3);
    }
    ctx.fillStyle = 'rgba(116,222,236,0.22)'; ctx.beginPath(); ctx.ellipse(29, -30, 6, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e0b664'; ctx.lineWidth = 2.4; ctx.stroke();
  } else {
    dot(ctx, 10, -30, 17, '#0d2633'); dot(ctx, 5, -35, 9, 'rgba(130,232,245,0.24)'); dot(ctx, 10, -30, 17, null, '#e0b664', 3.2);
    seg(ctx, 10, -47, 10, -13, '#e0b664', 2); seg(ctx, -7, -30, 27, -30, '#e0b664', 2);
  }
  ctx.restore();
}

function drawTrenchChart(ctx, state, textures) {
  const x = 142, y = 102, w = 218, h = 144;
  ctx.save();
  poly(ctx, [[x + 7, y + 8], [x + w + 7, y + 6], [x + w + 4, y + h + 10], [x + 5, y + h + 7]], 'rgba(0,0,0,0.68)');
  ctx.fillStyle = lgrad(ctx, x, y, x + w, y + h, [[0, '#efe3c6'], [0.58, '#d7c59c'], [1, '#b9a174']]); ctx.fillRect(x, y, w, h);
  if (textures?.parchmentPattern) { ctx.fillStyle = textures.parchmentPattern; ctx.fillRect(x, y, w, h); }

  for (let gx = x + 28; gx < x + w; gx += 34) seg(ctx, gx, y + 26, gx, y + h - 4, 'rgba(46,72,86,0.14)', 0.8);
  for (let gy = y + 48; gy < y + h; gy += 32) seg(ctx, x + 4, gy, x + w - 4, gy, 'rgba(46,72,86,0.14)', 0.8);
  ctx.strokeStyle = 'rgba(20,74,98,0.28)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 6, y + 42 + i * 24);
    ctx.bezierCurveTo(x + 64, y + 22 + i * 19, x + 144, y + 68 + i * 14, x + w - 6, y + 36 + i * 20); ctx.stroke();
  }
  dot(ctx, x + w - 34, y + h - 22, 18, null, 'rgba(118,72,32,0.18)', 2.4);
  ctx.strokeStyle = '#634b2a'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(99,75,42,0.42)'; ctx.lineWidth = 1; ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

  ctx.save(); ctx.translate(x + w - 22, y + 17); dot(ctx, 0, 0, 7.5, null, 'rgba(28,56,74,0.72)', 1);
  for (const [a, b, c, d] of [[-10, 0, 10, 0], [0, -10, 0, 10], [-6, -6, 6, 6], [6, -6, -6, 6]]) seg(ctx, a, b, c, d, 'rgba(28,56,74,0.72)', 1);
  ctx.restore();

  ctx.fillStyle = '#182834'; ctx.font = '800 10.5px Georgia, serif'; ctx.textAlign = 'left'; ctx.fillText('HADAL TRENCH CHART', x + 11, y + 20);
  seg(ctx, x + 10, y + 25, x + w - 35, y + 25, '#6b5635', 1);

  const shortLoc = ['SPUR', 'TRENCH', 'VENT', 'SHELF'];
  CHART_STATIONS.forEach((st, i) => {
    const bx = x + 12 + (i % 2) * 98, by = y + 34 + Math.floor(i / 2) * 50;
    ctx.strokeStyle = 'rgba(42,66,84,0.42)'; ctx.lineWidth = 1; ctx.setLineDash([3, 2]); ctx.strokeRect(bx, by, 92, 43); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(30,52,68,0.62)'; ctx.font = '700 7.5px Consolas, monospace'; ctx.textAlign = 'left'; ctx.fillText(shortLoc[i], bx + 6, by + 10);
    ctx.fillStyle = '#0d3147'; ctx.font = '900 21px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.symbol, bx + 22, by + 32);
    ctx.fillStyle = '#922214'; ctx.font = '900 22px Georgia, serif'; ctx.fillText(`=${st.digit}`, bx + 64, by + 32);
    seg(ctx, bx + 46, by + 36, bx + 82, by + 35, 'rgba(146,34,20,0.48)', 1.4);
  });

  if (isUvBeamActive(state) && Math.hypot(state.pointer.x - (x + w / 2), state.pointer.y - (y + h / 2)) < 185) {
    ctx.fillStyle = 'rgba(130,56,235,0.94)'; ctx.font = '800 9.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText('365nm → SWEEP DOME GLASS', x + w / 2, y + h - 5);
  }
  for (const [tx, ty] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) { dot(ctx, tx + 1, ty + 1, 3.4, '#4a3210'); dot(ctx, tx, ty, 3, '#f0d486'); }
  ctx.restore();
}

function drawWallBrassGauges(ctx, state) {
  const drawG = (cx, cy, r, title, tag, value, maxVal, dangerFrom, accent, misted) => {
    ctx.save();
    dot(ctx, cx + 3, cy + 5, r + 8, 'rgba(0,0,0,0.66)');
    dot(ctx, cx, cy, r + 7, lgrad(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#f2cf7e'], [0.45, '#826028'], [1, '#c89b4b']]), '#241809', 1.6);
    dot(ctx, cx, cy, r, rgrad(ctx, cx, cy - 8, 4, cx, cy, r, [[0, '#20313f'], [1, '#0a1219']]));

    const sA = Math.PI * 0.75, sw = Math.PI * 1.5;
    ctx.strokeStyle = 'rgba(232,82,63,0.76)'; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(cx, cy, r - 6, sA + (dangerFrom / maxVal) * sw, sA + sw); ctx.stroke();
    for (let i = 0; i <= maxVal; i++) {
      const a = sA + (i / maxVal) * sw, inn = i % 3 === 0 ? r - 12 : r - 7;
      seg(ctx, cx + Math.cos(a) * inn, cy + Math.sin(a) * inn, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), i % 3 === 0 ? '#f0d89a' : '#6c859c', i % 3 === 0 ? 1.8 : 1);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = accent; ctx.font = '900 20px Consolas, monospace'; ctx.fillText(String(Math.round(value)), cx, cy + 22);
    ctx.fillStyle = '#9db7cd'; ctx.font = '700 8.5px Consolas, monospace'; ctx.fillText(tag, cx, cy - 12);
    const nA = sA + (Math.min(maxVal, Math.max(0, value)) / maxVal) * sw;
    seg(ctx, cx - Math.cos(nA) * 7, cy - Math.sin(nA) * 7, cx + Math.cos(nA) * (r - 10), cy + Math.sin(nA) * (r - 10), accent, 2.8);
    dot(ctx, cx, cy, 4.6, '#ecc878'); dot(ctx, cx - 8, cy - 10, r * 0.65, misted ? 'rgba(182,218,230,0.14)' : 'rgba(225,248,255,0.08)');
    rbox(ctx, cx - 48, cy + r + 8, 96, 16, 2, '#251a0d', '#b48a46', 1);
    ctx.fillStyle = '#f2da9e'; ctx.font = '800 8.5px Consolas, monospace'; ctx.fillText(title, cx, cy + r + 19);
    ctx.restore();
  };
  const m = !state.steamVented;
  drawG(196, 314, 38, 'OUTER ◎ AZIM', 'AZIM', 3, 12, 10, '#f6b84c', m);
  drawG(304, 314, 38, 'INNER ● BAR', 'BAR', state.ballastBar, 12, 8, state.lock2Open ? '#3de8cb' : '#ef5b4a', m);
}

function drawObservationDome(ctx, state) {
  const cx = 578, cy = 242, r = 128, t = state.ambientTime;
  const pxOff = ((state.pointer.x - 640) / 640) * -5, pyOff = ((state.pointer.y - 400) / 400) * -4;
  ctx.save();
  dot(ctx, cx, cy + 10, r + 26, 'rgba(0,0,0,0.84)');
  dot(ctx, cx, cy, r + 22, lgrad(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#edd386'], [0.28, '#926b2d'], [0.62, '#4a3415'], [1, '#c89b4b']]), '#241809', 2.2);
  dot(ctx, cx, cy, r + 7, '#0f1a23');

  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = rgrad(ctx, cx + pxOff, cy - 38 + pyOff, 14, cx, cy, r + 18, [[0, state.escaped ? '#34bacb' : '#166882'], [0.48, state.escaped ? '#157288' : '#083044'], [1, '#020a11']]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const sway = Math.sin(t * 0.45) * 14;
  poly(ctx, [[cx - 70, cy - r], [cx - 2, cy - r], [cx + 102 + sway, cy + r], [cx - 78 + sway, cy + r]], lgrad(ctx, cx - 60, cy - r, cx + 26 + sway, cy + r, [[0, 'rgba(136,250,255,0.30)'], [0.55, 'rgba(46,178,206,0.10)'], [1, 'rgba(3,18,28,0)']]));
  poly(ctx, [[cx - r, cy + r], [cx - r, cy + 16], [cx - 90 + pxOff * 0.6, cy - 12], [cx - 34 + pxOff * 0.6, cy + 24], [cx + 42 + pxOff * 0.6, cy + 4], [cx + 96 + pxOff * 0.6, cy - 18], [cx + r, cy + 14], [cx + r, cy + r]], 'rgba(4,24,36,0.76)');

  // Abyssal lure & giant translucent jellyfish
  const lx = cx - 44 + Math.sin(t * 0.4) * 10 + pxOff, ly = cy + 6 + Math.cos(t * 0.6) * 5 + pyOff;
  ctx.save(); ctx.shadowColor = '#4cf4dc'; ctx.shadowBlur = 10; dot(ctx, lx, ly, 2.6, 'rgba(102,245,224,0.42)'); dot(ctx, lx - 9, ly + 7, 1.5, 'rgba(255,194,112,0.48)'); ctx.restore();

  const jx = cx + 52 + pxOff + Math.sin(t * 0.58) * 9, jy = cy - 38 + pyOff + Math.cos(t * 0.82) * 7;
  ctx.save(); ctx.shadowColor = '#70f4ff'; ctx.shadowBlur = 18;
  ctx.fillStyle = rgrad(ctx, jx, jy - 4, 2, jx, jy, 24, [[0, 'rgba(216,255,255,0.68)'], [0.6, 'rgba(98,234,250,0.34)'], [1, 'rgba(48,165,210,0.08)']]);
  ctx.beginPath(); ctx.ellipse(jx, jy, 22, 13, -0.14, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(154,248,255,0.54)'; ctx.lineWidth = 1.4;
  for (let f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(jx + f * 6, jy); ctx.quadraticCurveTo(jx + f * 7 + Math.sin(t * 2.4 + f) * 6, jy + 20, jx + f * 6 + Math.cos(t * 2 + f) * 7, jy + 42); ctx.stroke(); }
  ctx.restore();

  for (let p = 0; p < 5; p++) {
    const age = (t * 0.44 + p * 0.2) % 1;
    dot(ctx, cx - 72 + pxOff + Math.sin(t + p) * 7 + age * 12, cy + 74 - age * 88, 8 + age * 18, `rgba(116,184,200,${(0.2 * (1 - age)).toFixed(3)})`);
  }
  dot(ctx, cx - 72 + pxOff, cy + 44, 24, rgrad(ctx, cx - 72 + pxOff, cy + 44, 2, cx - 72 + pxOff, cy + 44, 24, [[0, 'rgba(255,142,56,0.44)'], [0.55, 'rgba(220,76,26,0.16)'], [1, 'rgba(0,0,0,0)']]));
  poly(ctx, [[cx - r, cy + r], [cx - r, cy + 60], [cx - 84 + pxOff, cy + 48], [cx - 72 + pxOff, cy + 30], [cx - 58 + pxOff, cy + 52], [cx - 12 + pxOff, cy + 68], [cx + 38 + pxOff, cy + 48], [cx + 84 + pxOff, cy + 24], [cx + 110 + pxOff, cy + 54], [cx + r, cy + 38], [cx + r, cy + r]], '#03101a');

  const sm = state.ballastSurgeTimer > 0 || state.escaped ? 3.8 : 1.0;
  for (const p of MARINE_SNOW) {
    const py = ((p.y - t * p.speed * sm + 145) % 290 + 290) % 290 - 145;
    dot(ctx, cx + p.x + Math.sin(t * 1.3 + p.phase) * 6, cy + py, p.r * (sm > 1 ? 1.4 : 1), `rgba(130,248,244,${(0.28 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase))).toFixed(2)})`);
  }

  // Hidden UV Phosphor Glyphs (◆ ▲ ■ ●)
  const uvOn = isUvBeamActive(state);
  const uvI = uvOn ? Math.max(0.45, 1 - Math.max(0, Math.hypot(state.pointer.x - cx, state.pointer.y - cy) - 85) / 180) : state.uvCodeDiscovered ? 0.25 : 0.09;
  ctx.save();
  ctx.strokeStyle = uvOn ? `rgba(196,146,255,${(uvI * 0.85).toFixed(2)})` : `rgba(178,224,238,${uvI.toFixed(2)})`;
  ctx.lineWidth = uvOn ? 2.4 : 1.1; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(cx, cy, 96, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (uvOn || state.uvCodeDiscovered) { ctx.font = '800 11.5px Consolas, monospace'; ctx.fillStyle = uvOn ? `rgba(232,206,255,${(uvI * 0.96).toFixed(2)})` : 'rgba(155,212,230,0.34)'; ctx.fillText('BALLAST OVERRIDE ORDER', cx, cy - 36); }
  const gC = [[cx - 74, cy + 10], [cx - 25, cy + 32], [cx + 25, cy + 32], [cx + 74, cy + 10]];
  UV_PHOSPHOR_SEQUENCE.forEach((g, idx) => {
    const [gx, gy] = gC[idx]; ctx.save();
    if (uvOn) { ctx.shadowColor = '#b87cff'; ctx.shadowBlur = 24 * uvI; ctx.fillStyle = `rgba(242,224,255,${Math.min(1, uvI * 1.15).toFixed(2)})`; ctx.font = '900 36px "Segoe UI", sans-serif'; }
    else { ctx.fillStyle = `rgba(182,226,240,${uvI.toFixed(2)})`; ctx.font = '700 26px "Segoe UI", sans-serif'; }
    ctx.fillText(g, gx, gy);
    if (uvOn) { ctx.shadowBlur = 6; ctx.font = '800 11px Consolas, monospace'; ctx.fillStyle = `rgba(136,250,238,${uvI.toFixed(2)})`; ctx.fillText(`${idx + 1}`, gx, gy + 28); }
    ctx.restore();
  });
  ctx.restore();

  dot(ctx, cx - 30, cy - 32, r * 0.85, lgrad(ctx, cx - r, cy - r, cx + 36, cy + 10, [[0, 'rgba(228,252,255,0.28)'], [0.42, 'rgba(180,235,250,0.06)'], [1, 'rgba(255,255,255,0)']]));
  seg(ctx, cx - r + 14, cy, cx - r + 32, cy, 'rgba(164,238,248,0.14)', 1); seg(ctx, cx + r - 32, cy, cx + r - 14, cy, 'rgba(164,238,248,0.14)', 1);
  for (const [dx, dy, dr] of [[-64, 78, 2.4], [-24, 102, 1.9], [48, 92, 2.5], [84, 62, 1.8]]) dot(ctx, cx + dx, cy + dy, dr, 'rgba(196,244,255,0.44)');
  ctx.restore();

  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; drawRivet(ctx, cx + Math.cos(a) * (r + 14.5), cy + Math.sin(a) * (r + 14.5), 4); }
  rbox(ctx, cx - 84, cy + r + 3, 168, 20, 3, '#291d0c', '#dbb062', 1.4);
  ctx.fillStyle = '#f6e2ac'; ctx.font = '800 10px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('OBSERVATION DOME · -3,480m', cx, cy + r + 16);
  ctx.restore();
}

function drawEngineerWorkbench(ctx, state, textures) {
  const x = 392, y = 456, w = 372;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.70)'; ctx.beginPath(); ctx.ellipse(x + w / 2, 622, w * 0.54, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#182430'; ctx.strokeStyle = '#40586e'; ctx.lineWidth = 1.5;
  for (const lx of [x + 14, x + w - 30]) { ctx.fillRect(lx, y + 48, 16, 114); ctx.strokeRect(lx, y + 48, 16, 114); }
  ctx.fillStyle = '#111b24'; ctx.fillRect(x + 30, y + 126, w - 60, 8);

  // Under-desk brass-bound wooden salvage footlocker + coiled copper cable
  rbox(ctx, 478, 552, 112, 56, 3, lgrad(ctx, 478, 552, 478, 608, [[0, '#3e2916'], [1, '#1f1309']]), '#6c4d27', 1.6);
  ctx.fillStyle = '#8b6630'; ctx.fillRect(478, 568, 112, 4); ctx.fillRect(492, 552, 6, 56); ctx.fillRect(570, 552, 6, 56);
  rbox(ctx, 526, 564, 16, 12, 2, '#d6aa56', '#2a1c08', 1.1);
  for (let c = 0; c < 3; c++) { ctx.strokeStyle = c % 2 === 0 ? '#a8783a' : '#6c4b21'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.ellipse(638, 594 - c * 4, 24 - c * 2, 7, 0, 0, Math.PI * 2); ctx.stroke(); }

  ctx.fillStyle = lgrad(ctx, x, y + 16, x, y + 86, [[0, '#52371f'], [1, '#28180c']]); ctx.fillRect(x + 14, y + 16, w - 28, 70);
  if (textures?.woodPattern) { ctx.fillStyle = textures.woodPattern; ctx.fillRect(x + 14, y + 16, w - 28, 70); }
  ctx.strokeStyle = '#1d1208'; ctx.lineWidth = 2; ctx.strokeRect(x + 14, y + 16, w - 28, 70);

  for (const [dx, dw, isC] of [[x + 24, 96, false], [x + 130, 112, true], [x + 252, 96, false]]) {
    const pull = isC ? state.drawerSlide * 22 : 0;
    if (isC && pull > 1) {
      ctx.fillStyle = '#120a04'; ctx.fillRect(dx, y + 26, dw, 48); ctx.fillStyle = '#382311'; ctx.fillRect(dx + 3, y + 26 + pull * 0.35, dw - 6, 36);
      if (!state.wrenchTaken) seg(ctx, dx + 18, y + 48 + pull * 0.35, dx + 52, y + 36 + pull * 0.35, '#b8cad8', 4);
      if (!state.noteTaken) { ctx.fillStyle = '#ece0c2'; ctx.fillRect(dx + 68, y + 34 + pull * 0.35, 28, 18); }
    }
    ctx.save(); ctx.translate(0, pull);
    if (isC && pull > 1) { ctx.fillStyle = '#4a311b'; ctx.fillRect(dx, y + 26, dw, 48); }
    ctx.strokeStyle = '#6c4928'; ctx.lineWidth = 1.4; ctx.strokeRect(dx, y + 26, dw, 48);
    rbox(ctx, dx + dw / 2 - 12, y + 46, 24, 9, 4, '#d8aa54', '#2e1d0a', 1.2);
    ctx.restore();
  }

  poly(ctx, [[x + 12, y - 10], [x + w - 12, y - 10], [x + w + 4, y + 12], [x - 4, y + 12]], lgrad(ctx, x, y - 10, x, y + 12, [[0, state.deskLampLit ? '#7d542e' : '#533820'], [1, '#3d2714']]), '#8b6137', 1.5);
  if (textures?.woodPattern) { ctx.fillStyle = textures.woodPattern; ctx.fill(); }
  ctx.fillStyle = '#2e1d0f'; ctx.fillRect(x - 4, y + 12, w + 8, 10);
  ctx.fillStyle = '#485e73'; ctx.fillRect(x - 4, y + 11, 16, 12); ctx.fillRect(x + w - 12, y + 11, 16, 12);

  // Specimen Jar (or glowing ring after packing)
  const jx = 420, jy = 396, jG = 0.72 + 0.28 * Math.sin(state.ambientTime * 2.8) + state.specimenPulse * 0.4;
  ctx.save();
  if (!state.specimenTaken) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(jx + 18, y + 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    rbox(ctx, jx + 2, jy + 8, 32, 48, 6, rgrad(ctx, jx + 18, jy + 32, 3, jx + 18, jy + 32, 24, [[0, `rgba(116,252,232,${(0.55 * jG).toFixed(2)})`], [1, 'rgba(18,92,104,0.36)']]), 'rgba(176,238,244,0.72)', 1.5);
    rbox(ctx, jx + 6, jy + 1, 24, 9, 2, '#b4883e');
    ctx.fillStyle = '#c8fff7'; ctx.shadowColor = '#3de8cb'; ctx.shadowBlur = 12 * jG; ctx.beginPath(); ctx.arc(jx + 18, jy + 29, 6.5, Math.PI, 0); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(104,244,228,0.42)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(jx + 18, y + 1, 15, 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();

  // Open Dive Logbook
  const lx = 486, ly = 420;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(lx - 4, ly + 36, 152, 10); rbox(ctx, lx - 5, ly - 3, 152, 44, 3, '#3d2714');
  ctx.fillStyle = '#f2e8ce'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + 36, ly - 5, lx + 70, ly + 2); ctx.lineTo(lx + 70, ly + 38); ctx.lineTo(lx, ly + 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e5d8b8'; ctx.beginPath(); ctx.moveTo(lx + 72, ly + 2); ctx.quadraticCurveTo(lx + 106, ly - 5, lx + 142, ly); ctx.lineTo(lx + 142, ly + 36); ctx.lineTo(lx + 72, ly + 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#263038'; ctx.font = '800 8px Consolas, monospace'; ctx.textAlign = 'left'; ctx.fillText('DIVE LOG', lx + 7, ly + 12); ctx.fillText('OVERRIDE', lx + 80, ly + 12);
  for (let r = 0; r < 3; r++) { seg(ctx, lx + 7, ly + 19 + r * 6, lx + 62, ly + 19 + r * 6, '#5e6a74', 1.3); seg(ctx, lx + 80, ly + 19 + r * 6, lx + 134, ly + 19 + r * 6, '#5e6a74', 1.3); }
  seg(ctx, lx + 7, ly + 25, lx + 56, ly + 25, '#b43524', 2);

  // Mug, steam, dividers & articulated brass Banker's Lamp
  rbox(ctx, 642, 434, 20, 22, 3, '#1e3e4f', '#9ac0d4', 1.4); ctx.beginPath(); ctx.arc(662, 445, 5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  const stO = Math.sin(state.ambientTime * 2.2) * 3; ctx.strokeStyle = 'rgba(224,236,240,0.22)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(650, 430); ctx.quadraticCurveTo(647 + stO, 421, 653 - stO, 412); ctx.stroke();
  ctx.strokeStyle = '#dfb564'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(468, 452); ctx.lineTo(482, 440); ctx.lineTo(476, 456); ctx.stroke();

  ctx.save();
  ctx.fillStyle = '#75521e'; ctx.beginPath(); ctx.ellipse(716, 456, 18, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#dfb564'; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(716, 453); ctx.quadraticCurveTo(724, 384, 686, 392); ctx.stroke();
  ctx.fillStyle = state.deskLampLit ? '#c89b44' : '#634922';
  ctx.beginPath(); ctx.moveTo(662, 404); ctx.quadraticCurveTo(682, 380, 704, 398); ctx.lineTo(698, 412); ctx.lineTo(666, 412); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#f2d38a'; ctx.lineWidth = 1.3; ctx.stroke();
  if (state.deskLampLit) { ctx.fillStyle = '#fff5ca'; ctx.shadowColor = '#ffb43b'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.ellipse(682, 412, 13, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  if (state.deskLampLit) { ctx.fillStyle = 'rgba(255,218,128,0.28)'; ctx.fillRect(x + 120, y + 10, w - 126, 2.5); }
  ctx.restore();
}

export function renderCabinProps(ctx, state, textures) {
  drawWallStorytellingProps(ctx, state);
  drawDivingHelmetAndCrate(ctx, state);
  drawTrenchChart(ctx, state, textures);
  drawWallBrassGauges(ctx, state);
  drawObservationDome(ctx, state);
  drawEngineerWorkbench(ctx, state, textures);
}
