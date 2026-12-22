// Volumetric lighting, seamless UV torch beam cone, escape light shaft, steam,
// wrong-tool sparks, dust motes, hover feedback, and filmic vignette for Pressure Lock: Nereid-4.

import { dot, lgrad, poly, rbox, rgrad } from './render-hull.js';
import { isUvBeamActive } from './state.js';

const W = 1280;
const H = 800;

const CABIN_DUST = Array.from({ length: 36 }, (_, i) => ({
  x: 140 + ((i * 137) % 1000),
  y: 95 + ((i * 89) % 520),
  r: 0.9 + (i % 3) * 0.55,
  vx: (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 4) * 1.3),
  vy: -1.4 - (i % 3) * 1.0,
  phase: i * 1.13,
}));

export function renderLightingAndEffects(ctx, state, hotspots) {
  const t = state.ambientTime;

  // 1. Overhead caged brass pendant lamp above Observation Dome
  ctx.save();
  ctx.translate(578, 72); ctx.rotate(Math.sin(t * 1.15) * 0.03);
  ctx.fillStyle = '#5e441e'; ctx.fillRect(-3, 0, 6, 8);
  poly(ctx, [[-18, 8], [18, 8], [25, 16], [-25, 16]], '#926b2d', '#e4be70', 1.2);
  ctx.fillStyle = state.escaped ? '#d8fff9' : '#fff0bd';
  ctx.shadowColor = state.escaped ? '#3de8cb' : '#ffa030'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(0, 18, 7.5, 0, Math.PI); ctx.fill();
  ctx.restore();

  // 2. Anxious Crimson Emergency Strobe Beacon
  const bx = 374, by = 104, safe = state.lock1Open && state.lock2Open;
  const pulse = safe ? 0.6 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4));
  ctx.save();
  rbox(ctx, bx - 13, by - 12, 26, 10, 3, '#253442');
  ctx.fillStyle = safe ? '#3de8cb' : '#f25742';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16 * pulse;
  ctx.beginPath(); ctx.arc(bx, by, 8.5, 0, Math.PI); ctx.fill();
  ctx.restore();

  // 3. Additive volumetric blooms & escape breach light shaft
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  ctx.fillStyle = rgrad(ctx, 578, 110, 10, 578, 270, 440, [
    [0, state.escaped ? 'rgba(92,245,224,0.22)' : 'rgba(255,186,82,0.20)'],
    [0.5, state.escaped ? 'rgba(42,185,178,0.06)' : 'rgba(225,130,38,0.06)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.fillRect(140, 82, 880, 540);

  if (state.deskLampLit) {
    dot(ctx, 665, 455, 248, rgrad(ctx, 682, 416, 12, 665, 455, 248, [
      [0, 'rgba(255,214,116,0.46)'], [0.32, 'rgba(248,158,52,0.20)'], [0.7, 'rgba(210,108,26,0.06)'], [1, 'rgba(0,0,0,0)'],
    ]));
  }
  dot(ctx, 578, 268, 290, rgrad(ctx, 578, 256, 124, 578, 268, 290, [[0, 'rgba(72,224,240,0.16)'], [0.55, 'rgba(32,138,170,0.07)'], [1, 'rgba(0,0,0,0)']]));
  dot(ctx, bx, by, 118, rgrad(ctx, bx, by, 4, bx, by, 118, [
    [0, safe ? `rgba(61,232,203,${(0.28 * pulse).toFixed(3)})` : `rgba(240,68,48,${(0.34 * pulse).toFixed(3)})`],
    [1, 'rgba(0,0,0,0)'],
  ]));

  if (state.hatchOpenProgress > 0.05) {
    const a = state.hatchOpenProgress;
    poly(
      ctx,
      [[962, 180], [1144, 180], [1144, 604], [420, 780], [610, 560]],
      lgrad(ctx, 1050, 220, 460, 750, [[0, `rgba(182,255,248,${(0.50 * a).toFixed(3)})`], [0.45, `rgba(64,234,216,${(0.24 * a).toFixed(3)})`], [1, 'rgba(0,0,0,0)']])
    );
    for (let i = 0; i < 16; i++) {
      const k = (t * 0.25 + i * 0.17) % 1;
      dot(ctx, 1020 - k * 420 + Math.sin(t * 2 + i) * 14, 240 + k * 430 + Math.cos(t * 1.7 + i) * 10, 1.5 + (i % 3) * 0.7, `rgba(218,255,250,${(0.52 * a * (1 - Math.abs(k - 0.5) * 1.6)).toFixed(2)})`);
    }
  }
  ctx.restore();

  // 4. Floating dust motes, steam puffs & wrong-tool sparks
  for (const d of CABIN_DUST) {
    const x = ((d.x + t * d.vx) % W + W) % W, y = ((d.y + t * d.vy) % 620 + 620) % 620;
    const alpha = Math.max(0.14, 1 - Math.abs(x - 600) / 520) * (0.14 + 0.14 * Math.sin(t * 1.9 + d.phase));
    dot(ctx, x, y, d.r, `rgba(255,228,166,${alpha.toFixed(3)})`);
  }
  for (const sp of state.steamParticles) {
    const k = sp.age / sp.maxAge;
    dot(ctx, sp.x, sp.y, sp.r * (1 + k * 2.1), `rgba(220,242,250,${(0.40 * (1 - k)).toFixed(3)})`);
  }
  for (const sk of state.sparkEffects || []) {
    const k = sk.age / sk.maxAge;
    ctx.strokeStyle = `rgba(255,206,98,${(1 - k).toFixed(2)})`; ctx.lineWidth = 2.2 * (1 - k * 0.5);
    ctx.beginPath(); ctx.moveTo(sk.x, sk.y); ctx.lineTo(sk.x - sk.vx * 0.035, sk.y - sk.vy * 0.035); ctx.stroke();
  }

  // 5. Hover / keyboard focus brass ring + diegetic tool-target glint when Wrench is armed!
  if (!state.activePanel && !state.escaped) {
    if (state.equippedItem === 'pry_wrench' && !state.bilgeDrained) {
      const gp = 0.55 + 0.45 * Math.sin(t * 4.2);
      ctx.save(); ctx.shadowColor = '#f6b84c'; ctx.shadowBlur = 14 * gp;
      dot(ctx, 65, 340, 27 + gp * 3, null, `rgba(248,210,120,${(0.75 * gp).toFixed(2)})`, 2.2);
      ctx.restore();
    }
    const focusH = state.focusedHotspotIndex >= 0 ? hotspots[state.focusedHotspotIndex] : null;
    for (const h of hotspots) {
      const isH = h.id === state.hoveredHotspotId, isF = focusH && focusH.id === h.id;
      if (!isH && !isF) continue;
      ctx.save();
      const col = isH ? 'rgba(248,206,116,0.9)' : 'rgba(61,232,203,0.9)';
      ctx.shadowColor = col; ctx.shadowBlur = 14;
      if (h.kind === 'circle') dot(ctx, h.cx, h.cy, h.r + 4, null, col, 2.4);
      else rbox(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 8, null, col, 2.4);
      ctx.restore();
    }
  }

  // 6. Seamless 365nm UV Torch volumetric cone (fades softly through target with zero hard chord!)
  if (isUvBeamActive(state)) {
    const px = state.pointer.x, py = state.pointer.y, ox = 730, oy = 688;
    const dx = px - ox, dy = py - oy, dist = Math.max(40, Math.hypot(dx, dy));
    const ux = dx / dist, uy = dy / dist, perpX = -uy, perpY = ux;
    const farX = px + ux * 92, farY = py + uy * 92;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    poly(
      ctx,
      [[ox + perpX * 14, oy + perpY * 14], [ox - perpX * 14, oy - perpY * 14], [farX - perpX * 138, farY - perpY * 138], [farX + perpX * 138, farY + perpY * 138]],
      lgrad(ctx, ox, oy, farX, farY, [[0, 'rgba(136,72,245,0.01)'], [0.55, 'rgba(154,96,255,0.11)'], [0.80, 'rgba(182,130,255,0.14)'], [1, 'rgba(182,130,255,0)']])
    );
    dot(ctx, px, py, 206, rgrad(ctx, px, py, 16, px, py, 206, [[0, 'rgba(182,126,255,0.36)'], [0.55, 'rgba(116,66,225,0.16)'], [1, 'rgba(0,0,0,0)']]));
    ctx.restore();

    ctx.save();
    ctx.setLineDash([4, 4]); dot(ctx, px, py, 108, null, 'rgba(208,166,255,0.65)', 1.6);
    ctx.restore();
  }

  // 7. Click ripples & flying item pickup arcs
  for (const p of state.pulseEffects) {
    const k = p.age / p.maxAge;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k);
    dot(ctx, p.x, p.y, 12 + k * 66, null, p.color, 3 * (1 - k * 0.5));
    ctx.restore();
  }
  for (const f of state.flyingPickups) {
    const k = f.progress, ease = 1 - Math.pow(1 - k, 3);
    ctx.save(); ctx.shadowColor = '#fae08a'; ctx.shadowBlur = 16;
    dot(ctx, f.startX + (f.targetX - f.startX) * ease, f.startY + (f.targetY - f.startY) * ease - Math.sin(k * Math.PI) * 95, 10 * (1 - k * 0.35), '#fae08a');
    ctx.restore();
  }

  // 8. Moody filmic vignette
  ctx.fillStyle = rgrad(ctx, W / 2, H / 2 - 20, 380, W / 2, H / 2, 820, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(2,5,9,0.64)']]);
  ctx.fillRect(0, 0, W, H);
}
