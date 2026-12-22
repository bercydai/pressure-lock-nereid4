// Three-lock mechanisms & hydrophone sonar instruments for Pressure Lock: Nereid-4.

import { dot, drawRivet, lgrad, poly, rbox, rgrad, seg } from './render-hull.js';

function drawSpecimenLocker(ctx, state) {
  const x = 148, y = 388, w = 192, h = 210;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.70)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 5, w * 0.56, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.fillRect(x + 7, y + 6, w, h);
  rbox(ctx, x, y, w, h, 3, lgrad(ctx, x, y, x + w, y + h, [[0, '#243440'], [1, '#0e1720']]), state.lock1Open ? 'rgba(61,232,203,0.62)' : '#1e2c38', 2);
  seg(ctx, x + 3, y + 1, x + w - 3, y + 1, 'rgba(210,174,108,0.22)', 1.2);

  ctx.fillStyle = '#0e1720'; ctx.fillRect(x + 3, y + 3, w - 6, 26);
  ctx.save(); const jc = state.lock1Open ? '#3de8cb' : '#e8523f'; ctx.shadowColor = jc; ctx.shadowBlur = 11; dot(ctx, x + 17, y + 16, 5, jc); ctx.restore();
  ctx.fillStyle = '#f2e8cf'; ctx.font = '800 10.5px Consolas, monospace'; ctx.textAlign = 'left';
  ctx.fillText(state.lock1Open ? 'LOCK I · OPEN' : 'LOCK I · GEAR LOCKER', x + 29, y + 20);
  ctx.fillStyle = '#070f16'; ctx.fillRect(x + 10, y + 34, w - 20, h - 46);

  if (state.lock1Open) {
    ctx.fillStyle = rgrad(ctx, x + w * 0.5, y + 54, 6, x + w * 0.5, y + 108, 122, [[0, 'rgba(255,204,104,0.36)'], [0.55, 'rgba(61,232,203,0.14)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(x + 10, y + 34, w - 20, h - 46);
    ctx.fillStyle = '#ffeab0'; ctx.fillRect(x + w / 2 - 14, y + 35, 28, 4);
    ctx.fillStyle = 'rgba(220,198,150,0.25)'; ctx.fillRect(x + 62, y + 48, 84, 14);
    ctx.fillStyle = '#d4bc84'; ctx.font = '700 7.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('SALVAGE BAY 04', x + 104, y + 58);

    ctx.fillStyle = '#30465a'; ctx.fillRect(x + 10, y + 114, w - 20, 7); ctx.fillRect(x + 10, y + 168, w - 20, 6);
    rbox(ctx, x + 20, y + 62, 28, 50, 5, 'rgba(240,174,62,0.34)', 'rgba(248,214,134,0.72)', 1.4);
    ctx.fillStyle = '#8b652d'; ctx.fillRect(x + 23, y + 56, 22, 7); dot(ctx, x + 34, y + 90, 5.5, '#ffe088');
    rbox(ctx, x + 22, y + 132, 16, 34, 3, 'rgba(61,232,203,0.34)', 'rgba(148,242,232,0.65)', 1.2);
    dot(ctx, x + 148, y + 150, 14, null, '#735a34', 2.6);

    if (!state.uvTorchTaken) { rbox(ctx, x + 58, y + 90, 42, 14, 3, '#53677d'); ctx.fillStyle = '#8866e0'; ctx.fillRect(x + 96, y + 87, 11, 20); }
    if (!state.fuseTaken) { ctx.fillStyle = '#dc8b46'; ctx.fillRect(x + 116, y + 90, 10, 18); ctx.fillRect(x + 140, y + 90, 10, 18); ctx.fillStyle = '#6fe2f2'; ctx.fillRect(x + 126, y + 92, 14, 14); }
    if (!state.cardTaken) { ctx.fillStyle = '#14445f'; ctx.fillRect(x + 62, y + 130, 56, 34); ctx.strokeStyle = '#54d8ee'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 62, y + 130, 56, 34); }
    const done = state.uvTorchTaken && state.fuseTaken && state.cardTaken;
    ctx.fillStyle = done ? '#7ea2ba' : '#b2faf0'; ctx.font = '700 9.5px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(done ? 'EMERGENCY KIT DEPLOYED' : 'CLICK TO COLLECT', x + w / 2, y + 189);
  }

  ctx.save(); ctx.translate(x + 10, y + 34);
  if (state.lockerDoorAngle < 0.99) {
    ctx.scale(Math.max(0.08, 1 - state.lockerDoorAngle * 1.15), 1);
    ctx.fillStyle = lgrad(ctx, 0, 0, w - 20, h - 46, [[0, '#2d4154'], [0.55, '#1d2d3b'], [1, '#111c26']]);
    ctx.fillRect(0, 0, w - 20, h - 46); ctx.strokeStyle = '#4e677f'; ctx.lineWidth = 1.6; ctx.strokeRect(0, 0, w - 20, h - 46);
    ctx.fillStyle = 'rgba(232,196,118,0.58)'; ctx.font = '800 9px Consolas, monospace'; ctx.textAlign = 'left'; ctx.fillText('BAY 04 · SALVAGE', 12, 19);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#0b131b'; ctx.fillRect(14, 30 + i * 16, 86, 6); ctx.fillStyle = '#3c5266'; ctx.fillRect(14, 36 + i * 16, 86, 1.4); }
    const px = 132, py = 86;
    ctx.fillStyle = '#4c647a'; ctx.fillRect(px - 10, py - 24, 20, 14);
    ctx.strokeStyle = '#d5e4ef'; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.arc(px, py - 7, 13.5, Math.PI, 0); ctx.stroke();
    rbox(ctx, px - 20, py - 4, 40, 38, 5, lgrad(ctx, px - 20, py - 4, px + 20, py + 34, [[0, '#fbe398'], [0.45, '#c89642'], [1, '#6f4c18']]), '#3b260a', 1.6);
    dot(ctx, px, py + 10, 4.6, '#181006'); poly(ctx, [[px - 2.8, py + 12], [px + 2.8, py + 12], [px + 4.4, py + 25], [px - 4.4, py + 25]], '#181006');
  } else {
    poly(ctx, [[0, 0], [-28, -10], [-28, h - 36], [0, h - 46]], '#25384a', '#5b7690', 1.6);
  }
  ctx.restore();
  ctx.fillStyle = '#c49648'; ctx.fillRect(x + 7, y + 54, 6, 20); ctx.fillRect(x + 7, y + 144, 6, 20);
  ctx.restore();
}

function drawSonarConsole(ctx, state) {
  const x = 780, y = 112, w = 154, h = 152;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.66)'; ctx.fillRect(x + 6, y + 7, w, h);
  rbox(ctx, x, y, w, h, 4, lgrad(ctx, x, y, x + w, y + h, [[0, '#22313e'], [1, '#0e1720']]), state.fuseInstalled ? 'rgba(61,232,203,0.72)' : '#1c2a36', 2);
  for (const [rx, ry] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) drawRivet(ctx, rx, ry, 2.2);
  ctx.fillStyle = '#f0e7cf'; ctx.font = '800 10px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('SONAR CRT', x + w / 2, y + 20);

  const sx = x + 11, sy = y + 27, sw = w - 22, sh = 78;
  rbox(ctx, sx, sy, sw, sh, 6, state.fuseInstalled ? '#041d1e' : '#080f15', '#3d566b', 1.8);
  const rcx = sx + 42, rcy = sy + 39, rr = 29;
  if (state.fuseInstalled) {
    const swA = (state.ambientTime * 1.9) % (Math.PI * 2);
    ctx.save(); ctx.beginPath(); ctx.arc(rcx, rcy, rr, 0, Math.PI * 2); ctx.clip();
    for (let k = 0; k < 8; k++) {
      const a0 = swA - k * 0.085;
      ctx.fillStyle = `rgba(61,232,203,${(0.24 * (1 - k / 8)).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.arc(rcx, rcy, rr, a0 - 0.095, a0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (const cr of [11, 20, 29]) dot(ctx, rcx, rcy, cr, null, 'rgba(61,232,203,0.32)', 1);
    seg(ctx, rcx, rcy, rcx + Math.cos(swA) * rr, rcy + Math.sin(swA) * rr, '#75fae6', 1.8);
    const bA = (8 / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save(); ctx.shadowColor = '#3de8cb'; ctx.shadowBlur = 11; dot(ctx, rcx + Math.cos(bA) * 20, rcy + Math.sin(bA) * 20, 4.3, '#90ffec'); ctx.restore();
    ctx.fillStyle = '#9efbf0'; ctx.font = '800 9px Consolas, monospace'; ctx.fillText('MID ◉', sx + 104, sy + 26);
    ctx.font = '900 28px Consolas, monospace'; ctx.fillStyle = '#3de8cb'; ctx.fillText('8', sx + 104, sy + 56);
    ctx.strokeStyle = 'rgba(72,240,214,0.65)'; ctx.lineWidth = 1.3; ctx.beginPath();
    for (let wx = 0; wx <= 34; wx += 3) { const wy = sy + 69 + Math.sin(wx * 0.55 + state.ambientTime * 7) * 3.8; if (wx === 0) ctx.moveTo(sx + 87 + wx, wy); else ctx.lineTo(sx + 87 + wx, wy); }
    ctx.stroke();
  } else {
    ctx.fillStyle = '#8b413b'; ctx.font = '800 11px Consolas, monospace'; ctx.fillText('NO SIGNAL', sx + sw / 2, sy + 35);
    ctx.fillStyle = '#d4874b'; ctx.font = '700 9.5px Consolas, monospace'; ctx.fillText('30A FUSE OPEN', sx + sw / 2, sy + 52);
  }

  const fx = x + 13, fy = y + 112;
  rbox(ctx, fx, fy, w - 26, 28, 4, '#0a121a', state.fuseInstalled ? '#3de8cb' : '#cf8344', 1.5);
  ctx.fillStyle = '#b48a46'; ctx.fillRect(fx + 14, fy + 6, 10, 16); ctx.fillRect(fx + w - 50, fy + 6, 10, 16);
  if (state.fuseInstalled) { ctx.fillStyle = '#df8d47'; ctx.fillRect(fx + 22, fy + 7, 14, 14); ctx.fillRect(fx + w - 62, fy + 7, 14, 14); ctx.fillStyle = '#5eead6'; ctx.fillRect(fx + 36, fy + 9, w - 98, 10); }
  else { ctx.fillStyle = '#d4874b'; ctx.font = '700 9px Consolas, monospace'; ctx.fillText('EMPTY 30A BAY', fx + (w - 26) / 2, fy + 17); }
  ctx.restore();
}

function drawWallKeypad(ctx, state) {
  const x = 784, y = 288, w = 146, h = 172;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.66)'; ctx.fillRect(x + 6, y + 7, w, h);
  rbox(ctx, x, y, w, h, 5, lgrad(ctx, x, y, x + w, y + h, [[0, '#2b3c4b'], [1, '#111c26']]), state.lock2Open ? 'rgba(61,232,203,0.72)' : '#1d2b38', 2);
  if (state.deskLampLit) { ctx.fillStyle = 'rgba(255,212,120,0.34)'; ctx.fillRect(x, y + 6, 2, h - 12); }
  for (const [rx, ry] of [[x + w - 9, y + 10], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) drawRivet(ctx, rx, ry, 2.2);
  ctx.save(); const led = state.lock2Open ? '#3de8cb' : '#e8523f'; ctx.shadowColor = led; ctx.shadowBlur = 10; dot(ctx, x + 15, y + 17, 4.8, led); ctx.restore();
  ctx.fillStyle = '#f2e8cf'; ctx.font = '800 10px Consolas, monospace'; ctx.textAlign = 'left'; ctx.fillText(state.lock2Open ? 'LOCK II · OPEN' : 'LOCK II · KEYPAD', x + 26, y + 21);
  rbox(ctx, x + 10, y + 30, w - 20, 28, 4, '#061015', '#3f586c', 1.5);
  const shown = state.lock2Open ? '4 7 9 2' : state.keypadInput.padEnd(4, '_').split('').join(' ');
  ctx.save(); ctx.fillStyle = state.lock2Open ? '#3de8cb' : '#f6a13a'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.font = '900 16px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText(shown, x + w / 2, y + 50); ctx.restore();
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].forEach((k, idx) => {
    const kx = x + 12 + (idx % 3) * 43, ky = y + 66 + Math.floor(idx / 3) * 25;
    rbox(ctx, kx, ky + 2, 36, 21, 3, '#080e14');
    rbox(ctx, kx, ky, 36, 21, 3, k === 'OK' ? '#17544c' : k === 'C' ? '#562727' : '#384e64', '#6c859e', 1);
    ctx.fillStyle = '#eef5fc'; ctx.font = '800 10.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText(k, kx + 18, ky + 14.5);
  });
  ctx.restore();
}

function drawArmoredAirlockDoor(ctx, state) {
  const x = 954, y = 148, w = 198, h = 458, openAmt = state.hatchOpenProgress;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.74)'; ctx.fillRect(x - 10, y + h - 4, w + 20, 16);
  rbox(ctx, x - 10, y - 10, w + 20, h + 12, 14, lgrad(ctx, x, y, x + w, y + h, [[0, '#3c5164'], [0.5, '#1e2c39'], [1, '#101a23']]), state.lock3Open ? 'rgba(61,232,203,0.78)' : '#223240', 2.4);

  // Industrial amber-and-black hazard chevrons along top lintel
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - 2, y - 8, w + 4, 8, 3); ctx.clip();
  ctx.fillStyle = '#181e24'; ctx.fillRect(x - 2, y - 8, w + 4, 8);
  for (let hx = x - 10; hx < x + w + 16; hx += 18) poly(ctx, [[hx, y], [hx + 9, y], [hx + 15, y - 8], [hx + 6, y - 8]], 'rgba(218,162,56,0.72)');
  ctx.restore();

  for (const [cx, lit] of [[x + 50, state.lock1Open], [x + 99, state.lock2Open], [x + 148, state.lock3Open]]) {
    dot(ctx, cx, y + 10, 10, '#0e1720', '#b48a46', 1.5);
    ctx.save(); const lc = lit ? '#3de8cb' : '#e8523f'; ctx.shadowColor = lc; ctx.shadowBlur = 12; dot(ctx, cx, y + 10, 6.2, lc); ctx.restore();
  }

  const ix = x + 8, iy = y + 32, iw = w - 16, ih = h - 38;
  ctx.save(); ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 8); ctx.clip();
  ctx.fillStyle = lgrad(ctx, ix, iy, ix, iy + ih, [[0, '#f4fffd'], [0.28, '#72f4e2'], [0.68, '#177c8f'], [1, '#072a38']]); ctx.fillRect(ix, iy, iw, ih);
  if (openAmt > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) poly(ctx, [[ix + 16 + s * 46, iy], [ix + 46 + s * 46, iy], [ix + 20 + s * 38, iy + ih], [ix - 10 + s * 38, iy + ih]], lgrad(ctx, ix + 20 + s * 44, iy, ix + s * 36, iy + ih * 0.85, [[0, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]));
    ctx.restore();
  }
  seg(ctx, ix + iw * 0.38, iy, ix + iw * 0.32, iy + ih, 'rgba(7,34,44,0.34)', 6); seg(ctx, ix + iw * 0.70, iy, ix + iw * 0.76, iy + ih, 'rgba(7,34,44,0.34)', 6);
  seg(ctx, ix + iw * 0.34, iy, ix + iw * 0.28, iy + ih, 'rgba(18,62,74,0.82)', 5); seg(ctx, ix + iw * 0.66, iy, ix + iw * 0.72, iy + ih, 'rgba(18,62,74,0.82)', 5);
  for (let ry = iy + 26; ry < iy + ih; ry += 32) { const f = (ry - iy) / ih; seg(ctx, ix + iw * (0.34 - f * 0.06), ry, ix + iw * (0.66 + f * 0.06), ry, 'rgba(18,62,74,0.82)', 3.6); }
  if (openAmt > 0.05) {
    for (let i = 0; i < 28; i++) dot(ctx, ix + 16 + ((i * 31) % (iw - 32)) + Math.sin(state.ambientTime * 2 + i) * 6, iy + ih - ((state.ambientTime * (55 + (i % 5) * 16) + i * 33) % ih), 1.8 + (i % 4), 'rgba(242,255,253,0.86)');
  }
  ctx.restore();

  ctx.save(); ctx.translate(ix + iw, iy);
  if (openAmt > 0.08) { ctx.fillStyle = '#3b5368'; ctx.fillRect(-16 * openAmt, 4, 16 * openAmt, ih - 8); }
  ctx.scale(Math.max(0.14, 1 - openAmt * 0.86), 1); ctx.translate(-iw, 0);
  rbox(ctx, 0, 0, iw, ih, 8, lgrad(ctx, 0, 0, iw, ih, [[0, '#2c5058'], [0.5, '#19353c'], [1, '#0e2026']]), '#568590', 2.2);
  for (let ry = 18; ry < ih - 12; ry += 46) { drawRivet(ctx, 12, ry, 2.7); drawRivet(ctx, iw - 12, ry, 2.7); }
  rbox(ctx, 22, 22, iw - 44, 24, 3, '#281c0c', '#d8ae5c', 1.4);
  ctx.fillStyle = '#f6e1a8'; ctx.font = '800 9.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('LOCK III · AIRLOCK WHEEL', iw / 2, 37);
  ctx.fillStyle = 'rgba(218,236,240,0.16)'; ctx.font = '900 32px Georgia, serif'; ctx.fillText('04', iw / 2 + 4, 82);

  for (const [by, open] of [[108, state.lock1Open], [202, state.lock2Open], [300, state.lock3Open]]) {
    const ret = open ? 20 : 0;
    rbox(ctx, 2, by - 13, 24, 26, 3, '#735422', '#241808', 1.4);
    rbox(ctx, -14 + ret, by - 8, 34, 16, 3, lgrad(ctx, 0, by - 9, 0, by + 9, [[0, '#b5cad9'], [0.5, '#597084'], [1, '#263644']]), '#0e1720', 1.3);
    ctx.fillStyle = open ? '#3de8cb' : '#e8523f'; ctx.fillRect(-10 + ret, by - 6, 5, 12);
    drawRivet(ctx, 16, by - 9, 1.8); drawRivet(ctx, 16, by + 9, 1.8);
  }

  ctx.save(); ctx.translate(iw / 2 + 4, 208); dot(ctx, 4, 6, 76, 'rgba(0,0,0,0.60)'); poly(ctx, [[0, -78], [-7, -91], [7, -91]], '#fae094');
  [
    { r: 66, w: 16, a: state.dialVisualAngles[0], c1: '#e4bc68', c2: '#8a6425', m: '#f6b84c' },
    { r: 47, w: 15, a: state.dialVisualAngles[1], c1: '#c49648', c2: '#6b4c1c', m: '#3de8cb' },
    { r: 29, w: 13, a: state.dialVisualAngles[2], c1: '#ecc472', c2: '#916a2c', m: '#ef5b4a' },
  ].forEach((ring, rIdx) => {
    ctx.save(); ctx.rotate(-ring.a);
    dot(ctx, 0, 0, ring.r, null, '#0c141c', ring.w + 4);
    dot(ctx, 0, 0, ring.r, null, lgrad(ctx, -ring.r, -ring.r, ring.r, ring.r, [[0, ring.c1], [0.5, ring.c2], [1, ring.c1]]), ring.w);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      seg(ctx, Math.cos(a) * (ring.r - ring.w * 0.42), Math.sin(a) * (ring.r - ring.w * 0.42), Math.cos(a) * (ring.r + ring.w * 0.42), Math.sin(a) * (ring.r + ring.w * 0.42), i === state.dialRings[rIdx] ? '#ffffff' : 'rgba(18,12,4,0.5)', i % 3 === 0 ? 2 : 1);
    }
    const vA = (state.dialRings[rIdx] / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.shadowColor = ring.m; ctx.shadowBlur = 8; dot(ctx, Math.cos(vA) * ring.r, Math.sin(vA) * ring.r, 4.2, ring.m);
    ctx.restore();
  });
  dot(ctx, 0, 0, 21, '#0f1a23', '#ecc878', 2.2);
  ctx.fillStyle = state.lock3Open ? '#3de8cb' : '#f8e2a6'; ctx.font = '800 10.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.lock3Open ? 'OPEN' : `${state.dialRings[0]}-${state.dialRings[1]}-${state.dialRings[2]}`, 0, 1);
  ctx.restore();

  rbox(ctx, iw / 2 - 14, 314, 28, 66, 6, '#18242e', '#b48a46', 1.6);
  dot(ctx, iw / 2, state.lock3Open ? 362 : 332, 10, state.lock3Open ? '#3de8cb' : '#d64838', '#f5d68c', 1.5);
  ctx.restore();
  rbox(ctx, x + w - 2, y + 86, 12, 34, 3, '#c49648'); rbox(ctx, x + w - 2, y + 324, 12, 34, 3, '#c49648');
  ctx.restore();
}

export function renderLocksAndAirlock(ctx, state) {
  drawSpecimenLocker(ctx, state);
  drawSonarConsole(ctx, state);
  drawWallKeypad(ctx, state);
  drawArmoredAirlockDoor(ctx, state);
}
