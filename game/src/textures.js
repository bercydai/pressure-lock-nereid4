// Procedural offscreen surface textures for Pressure Lock: Nereid-4 (V3).
// Builds cached brushed-iron hull patina, dark oak woodgrain, and aged nautical parchment with zero external files.

function seededNoise(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createBrushedSteelCanvas() {
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 180;
  const ctx = c.getContext('2d');
  const rand = seededNoise(1947);

  for (let i = 0; i < 480; i++) {
    const x = rand() * 180;
    const y = rand() * 180;
    const len = 10 + rand() * 48;
    const bright = rand() > 0.46;
    ctx.strokeStyle = bright
      ? `rgba(182, 212, 232, ${(0.014 + rand() * 0.028).toFixed(3)})`
      : `rgba(3, 7, 11, ${(0.035 + rand() * 0.055).toFixed(3)})`;
    ctx.lineWidth = 0.8 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 1.5);
    ctx.stroke();
  }

  // Vertical salt-condensation drip trails & faint iron oxide flecks
  for (let i = 0; i < 36; i++) {
    const x = rand() * 180;
    const y = rand() * 120;
    const h = 16 + rand() * 54;
    ctx.strokeStyle =
      rand() > 0.72
        ? `rgba(116, 62, 28, ${(0.03 + rand() * 0.045).toFixed(3)})`
        : `rgba(5, 12, 18, ${(0.04 + rand() * 0.055).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();
  }
  return c;
}

function createDarkOakWoodCanvas() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 96;
  const ctx = c.getContext('2d');
  const rand = seededNoise(4021);

  for (let y = 0; y < 96; y += 2) {
    ctx.strokeStyle =
      y % 4 === 0
        ? `rgba(26, 14, 6, ${(0.12 + rand() * 0.14).toFixed(3)})`
        : `rgba(138, 92, 46, ${(0.06 + rand() * 0.09).toFixed(3)})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(50, y + (rand() - 0.5) * 3, 110, y + (rand() - 0.5) * 3, 160, y);
    ctx.stroke();
  }
  return c;
}

function createParchmentCanvas() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const rand = seededNoise(8813);

  for (let i = 0; i < 380; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const r = 0.6 + rand() * 1.7;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(110, 82, 42, ${(0.035 + rand() * 0.055).toFixed(3)})`
        : `rgba(255, 246, 224, ${(0.03 + rand() * 0.05).toFixed(3)})`;
    ctx.fillRect(x, y, r, r);
  }
  ctx.strokeStyle = 'rgba(120, 88, 45, 0.10)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(92, 86, 26, 0, Math.PI * 2);
  ctx.stroke();
  return c;
}

export function createSurfaceTextures(mainCtx) {
  return {
    steelPattern: mainCtx.createPattern(createBrushedSteelCanvas(), 'repeat'),
    woodPattern: mainCtx.createPattern(createDarkOakWoodCanvas(), 'repeat'),
    parchmentPattern: mainCtx.createPattern(createParchmentCanvas(), 'repeat'),
  };
}
