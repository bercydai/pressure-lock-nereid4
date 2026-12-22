// Dynamic bilge floodwater with real pixel-level optical wave refraction, caustics,
// golden lamp reflections, tethered depth buoy, and rising bubbles for Pressure Lock: Nereid-4.

import { dot, lgrad, rbox, rgrad } from './render-hull.js';

const WATER_BUBBLES = Array.from({ length: 28 }, (_, i) => ({
  x: 70 + ((i * 113 + 37) % 1140),
  speed: 22 + (i % 5) * 11,
  r: 1.6 + (i % 4) * 1.05,
  phase: i * 0.87,
}));

let refractCanvas = null;
let refractCtx = null;

function ensureRefractBuffer(w, h) {
  if (!refractCanvas || refractCanvas.width !== w || refractCanvas.height !== h) {
    refractCanvas = document.createElement('canvas');
    refractCanvas.width = w; refractCanvas.height = h;
    refractCtx = refractCanvas.getContext('2d');
  }
  return refractCtx;
}

export function getWaterSurfaceY(state) {
  return 532 + (1 - state.waterLevel) * 268;
}

export function renderBilgeWaterLayer(ctx, state) {
  // Persistent waterlogged drift page: settles flat onto wet steel deck when bilge is drained!
  if (state.waterLevel <= 0.015) {
    ctx.save(); ctx.translate(842, 652); ctx.rotate(-0.14);
    rbox(ctx, -20, -13, 40, 26, 2, '#cfc09a', '#6d5834', 1.2);
    ctx.strokeStyle = '#7c2e1f'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(12, -4); ctx.stroke();
    ctx.strokeStyle = '#384854'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-13, 2); ctx.lineTo(14, 2); ctx.moveTo(-13, 7); ctx.lineTo(6, 7); ctx.stroke();
    ctx.restore();
    return;
  }
  const W = 1280, H = 800, t = state.ambientTime;
  const baseY = getWaterSurfaceY(state), alphaScale = Math.min(1, state.waterLevel * 1.45);
  const waveAt = (x, ph = 0) => Math.sin(x * 0.015 + t * 2.2 + ph) * 3.4 + Math.cos(x * 0.032 - t * 1.65) * 1.6;

  const buildWavePath = () => {
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, baseY);
    for (let x = 0; x <= W; x += 22) ctx.lineTo(x, baseY + waveAt(x));
    ctx.lineTo(W, H); ctx.closePath();
  };

  ctx.save();

  // 1. Real optical underwater wave refraction via 3px rippled horizontal strips
  const yStart = Math.max(0, Math.floor(baseY) - 8), hSpan = H - yStart;
  if (hSpan > 6) {
    const rCtx = ensureRefractBuffer(W, hSpan);
    rCtx.clearRect(0, 0, W, hSpan);
    rCtx.drawImage(ctx.canvas, 0, yStart, W, hSpan, 0, 0, W, hSpan);
    ctx.save(); buildWavePath(); ctx.clip();
    for (let sy = 0; sy < hSpan; sy += 3) {
      const df = Math.min(1, sy / 120);
      const sx = (Math.sin(sy * 0.095 + t * 2.7) * 3.4 + Math.cos(sy * 0.19 - t * 1.9) * 1.3) * alphaScale * (0.45 + 0.55 * df);
      ctx.drawImage(refractCanvas, 0, sy, W, 3, sx, yStart + sy, W, 3);
    }
    ctx.restore();
  }

  // 2. Semi-translucent emerald-abyssal volume, caustics & reflections
  buildWavePath();
  ctx.save(); ctx.clip();
  ctx.fillStyle = lgrad(ctx, 0, baseY, 0, H, [
    [0, `rgba(26,134,140,${(0.38 * alphaScale).toFixed(3)})`],
    [0.25, `rgba(12,76,88,${(0.48 * alphaScale).toFixed(3)})`],
    [0.7, `rgba(6,36,48,${(0.56 * alphaScale).toFixed(3)})`],
    [1, `rgba(3,15,23,${(0.68 * alphaScale).toFixed(3)})`],
  ]);
  ctx.fillRect(0, baseY - 10, W, H - baseY + 12);

  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let row = 0; row < 5; row++) {
    const cy = baseY + 24 + row * 46;
    ctx.strokeStyle = `rgba(116,250,238,${(0.14 * alphaScale * (1 - row * 0.14)).toFixed(3)})`;
    ctx.lineWidth = 2.2 - row * 0.24;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 34) {
      const dy = Math.sin(x * 0.023 + t * 1.9 + row * 1.4) * 9 + Math.cos(x * 0.048 - t * 1.4 + row) * 4;
      if (x === 0) ctx.moveTo(x, cy + dy); else ctx.lineTo(x, cy + dy);
    }
    ctx.stroke();
  }

  // Golden caustic spotlights on submerged Brass Key & peeled medallion
  if (!state.keyTaken) {
    dot(ctx, 212, 648, 86, rgrad(ctx, 212, 648, 6, 212, 648, 86, [[0, `rgba(255,224,120,${(0.32 * alphaScale).toFixed(3)})`], [0.5, `rgba(110,240,228,${(0.12 * alphaScale).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]));
  }
  if (state.rugPeeled) {
    dot(ctx, 362, 660, 56, rgrad(ctx, 362, 660, 4, 362, 660, 56, [[0, `rgba(255,226,132,${(0.24 * alphaScale).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]));
  }
  if (state.deskLampLit) {
    ctx.fillStyle = rgrad(ctx, 680, baseY + 18, 10, 668, baseY + 62, 225, [[0, `rgba(255,218,122,${(0.38 * alphaScale).toFixed(3)})`], [0.45, `rgba(246,168,62,${(0.16 * alphaScale).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(420, baseY - 6, 480, 220);
    // Crisp horizontal specular gold reflection ripples dancing across waves beneath Banker's Lamp!
    for (let i = 0; i < 7; i++) {
      const ry = baseY + 10 + i * 13, rw = 104 - i * 11 + Math.sin(t * 3.1 + i * 1.3) * 14;
      ctx.fillStyle = `rgba(255,226,144,${((0.30 - i * 0.036) * alphaScale).toFixed(3)})`;
      ctx.fillRect(674 - rw / 2 + Math.sin(t * 2.3 + i) * 7, ry, rw, 2.6);
    }
  }
  ctx.fillStyle = rgrad(ctx, 578, baseY + 12, 16, 578, baseY + 48, 250, [[0, `rgba(116,250,255,${(0.24 * alphaScale).toFixed(3)})`], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(310, baseY - 6, 540, 180);
  // Broken cyan dome specular glints + faint crimson emergency strobe shimmer on water surface
  for (let i = 0; i < 6; i++) {
    const ry = baseY + 12 + i * 14, rw = 118 - i * 13 + Math.cos(t * 2.5 + i) * 12;
    ctx.fillStyle = `rgba(146,252,250,${((0.20 - i * 0.026) * alphaScale).toFixed(3)})`;
    ctx.fillRect(558 - rw / 2 + Math.cos(t * 1.9 + i) * 8, ry, rw, 2.2);
  }
  if (!state.lock1Open || !state.lock2Open) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(244,92,72,${((0.18 - i * 0.035) * alphaScale).toFixed(3)})`;
      ctx.fillRect(350 + Math.sin(t * 2.6 + i) * 6, baseY + 14 + i * 14, 48 - i * 8, 2.2);
    }
  }
  ctx.restore();

  // Tether line from depth buoy down to bilge grate + rising micro-bubbles
  const buoyX = 360 + Math.sin(t * 1.1) * 5, buoyY = baseY + waveAt(buoyX);
  ctx.strokeStyle = `rgba(218,190,128,${(0.36 * alphaScale).toFixed(3)})`; ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(buoyX, buoyY + 10); ctx.quadraticCurveTo(320, baseY + 72, 268, 626); ctx.stroke();
  ctx.setLineDash([]);

  const span = Math.max(40, H - baseY);
  for (const b of WATER_BUBBLES) {
    const by = H - ((t * b.speed + b.phase * 42) % span);
    if (by < baseY + 6) continue;
    dot(ctx, b.x + Math.sin(t * 2.4 + b.phase) * 5, by, b.r, `rgba(154,245,240,${(0.18 * alphaScale).toFixed(3)})`, `rgba(198,252,248,${(0.46 * alphaScale).toFixed(3)})`, 1);
  }
  ctx.restore();

  // 3. Interactive tethered red-and-brass depth float buoy bobbing at surface
  ctx.save(); ctx.translate(buoyX, buoyY);
  ctx.rotate(Math.sin(t * 1.8) * 0.14 + Math.sin(t * 26) * (state.buoyBob || 0) * 0.18);
  ctx.fillStyle = '#cf4835'; ctx.beginPath(); ctx.arc(0, -1, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ecd07e'; ctx.beginPath(); ctx.arc(0, 1, 11, 0, Math.PI); ctx.fill();
  dot(ctx, 0, 0, 11, null, '#24180a', 1.5);
  ctx.fillStyle = '#fff3cf'; ctx.fillRect(-1.2, -17, 2.4, 7);
  dot(ctx, 0, -18, 2.8, '#f25742');
  ctx.restore();

  // 3b. Floating waterlogged torn survey page bobbing on right-side waves (settles onto deck once drained!)
  const pgX = 842 + Math.cos(t * 1.2) * 5, pgY = baseY + waveAt(pgX) + 1;
  ctx.save(); ctx.translate(pgX, pgY); ctx.rotate(-0.08 + Math.sin(t * 1.9) * 0.08);
  rbox(ctx, -20, -10, 40, 20, 2, '#dfd2ae', '#78623a', 1.2);
  ctx.strokeStyle = '#8e2d1e'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-13, -3); ctx.lineTo(12, -3); ctx.stroke();
  ctx.strokeStyle = '#364652'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(10, 3); ctx.stroke();
  ctx.restore();

  // 4. Crisp luminous waterline meniscus & secondary ripple + right-rib depth tag
  ctx.save();
  ctx.beginPath();
  for (let x = 0; x <= W; x += 18) { const y = baseY + waveAt(x); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.strokeStyle = `rgba(208,255,250,${(0.90 * alphaScale).toFixed(3)})`; ctx.lineWidth = 3.2;
  ctx.shadowColor = '#6cf6eb'; ctx.shadowBlur = 12; ctx.stroke();

  ctx.beginPath();
  for (let x = 0; x <= W; x += 22) { const y = baseY + 7 + waveAt(x, 0.7) * 0.85; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(116,234,230,${(0.44 * alphaScale).toFixed(3)})`; ctx.lineWidth = 1.4; ctx.stroke();

  rbox(ctx, 1170, baseY - 11, 98, 22, 4, 'rgba(7,17,24,0.88)', 'rgba(116,240,228,0.76)', 1.2);
  ctx.fillStyle = '#a0fcf2'; ctx.font = '800 10px Consolas, monospace'; ctx.textAlign = 'center';
  ctx.fillText(`BILGE ${(state.waterLevel * 3.2).toFixed(1)}m`, 1219, baseY + 4);
  ctx.restore();
  ctx.restore();
}
