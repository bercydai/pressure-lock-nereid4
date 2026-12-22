// Procedural surface textures (weathered hull iron, dark oak woodgrain, aged parchment).

function seededNoise(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
}

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  return c;
}

export function createSurfaceTextures(mainCtx) {
  const steel = makeCanvas(180, 180, (ctx) => {
    const r = seededNoise(1947);
    for (let i = 0; i < 480; i++) {
      const x = r() * 180, y = r() * 180, len = 10 + r() * 48;
      ctx.strokeStyle = r() > 0.46 ? `rgba(182,212,232,${(0.014 + r() * 0.028).toFixed(3)})` : `rgba(3,7,11,${(0.035 + r() * 0.055).toFixed(3)})`;
      ctx.lineWidth = 0.8 + r() * 0.8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (r() - 0.5) * 1.5); ctx.stroke();
    }
    for (let i = 0; i < 54; i++) {
      const x = r() * 180, y = r() * 130, h = 16 + r() * 58, p = r();
      ctx.strokeStyle = p > 0.66 ? `rgba(132,66,28,${(0.045 + r() * 0.065).toFixed(3)})` : p > 0.36 ? `rgba(42,108,106,${(0.03 + r() * 0.045).toFixed(3)})` : `rgba(4,10,16,${(0.045 + r() * 0.06).toFixed(3)})`;
      ctx.lineWidth = 1.4 + r() * 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 2, y + h); ctx.stroke();
    }
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = r() > 0.5 ? `rgba(140,74,34,${(0.028 + r() * 0.042).toFixed(3)})` : `rgba(6,14,22,${(0.04 + r() * 0.05).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(r() * 180, r() * 180, 3 + r() * 11, 0, Math.PI * 2); ctx.fill();
    }
  });
  const wood = makeCanvas(160, 96, (ctx) => {
    const r = seededNoise(4021);
    for (let y = 0; y < 96; y += 2) {
      ctx.strokeStyle = y % 4 === 0 ? `rgba(26,14,6,${(0.12 + r() * 0.14).toFixed(3)})` : `rgba(138,92,46,${(0.06 + r() * 0.09).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(50, y + (r() - 0.5) * 3, 110, y + (r() - 0.5) * 3, 160, y); ctx.stroke();
    }
  });
  const parchment = makeCanvas(128, 128, (ctx) => {
    const r = seededNoise(8813);
    for (let i = 0; i < 380; i++) {
      const sz = 0.6 + r() * 1.7;
      ctx.fillStyle = r() > 0.5 ? `rgba(110,82,42,${(0.035 + r() * 0.055).toFixed(3)})` : `rgba(255,246,224,${(0.03 + r() * 0.05).toFixed(3)})`;
      ctx.fillRect(r() * 128, r() * 128, sz, sz);
    }
    ctx.strokeStyle = 'rgba(120,88,45,0.10)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(92, 86, 26, 0, Math.PI * 2); ctx.stroke();
  });
  return {
    steelPattern: mainCtx.createPattern(steel, 'repeat'),
    woodPattern: mainCtx.createPattern(wood, 'repeat'),
    parchmentPattern: mainCtx.createPattern(parchment, 'repeat'),
  };
}
