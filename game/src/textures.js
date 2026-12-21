// Procedural offscreen surface textures for Pressure Lock: Nereid-4.
// Generates cached brushed-steel, oxidized-brass, and fibrous-parchment patterns with zero image files.

function seededNoise(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createBrushedSteelCanvas() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  const rand = seededNoise(1947);

  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.fillRect(0, 0, 160, 160);

  // Subtle horizontal brushed-steel grain & micro-scratches
  for (let i = 0; i < 420; i++) {
    const x = rand() * 160;
    const y = rand() * 160;
    const len = 8 + rand() * 44;
    const bright = rand() > 0.45;
    ctx.strokeStyle = bright
      ? `rgba(175, 205, 228, ${(0.015 + rand() * 0.03).toFixed(3)})`
      : `rgba(4, 8, 12, ${(0.03 + rand() * 0.05).toFixed(3)})`;
    ctx.lineWidth = 0.8 + rand() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 1.4);
    ctx.stroke();
  }

  // Subtle vertical condensation drip marks & patina specks
  for (let i = 0; i < 28; i++) {
    const x = rand() * 160;
    const y = rand() * 110;
    const h = 14 + rand() * 45;
    ctx.strokeStyle = `rgba(8, 16, 22, ${(0.04 + rand() * 0.05).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + h);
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

  for (let i = 0; i < 360; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const r = 0.6 + rand() * 1.6;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(110, 82, 42, ${(0.03 + rand() * 0.05).toFixed(3)})`
        : `rgba(255, 246, 224, ${(0.03 + rand() * 0.05).toFixed(3)})`;
    ctx.fillRect(x, y, r, r);
  }
  // Subtle salt-water ring stain
  ctx.strokeStyle = 'rgba(120, 88, 45, 0.09)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(92, 86, 26, 0, Math.PI * 2);
  ctx.stroke();
  return c;
}

export function createSurfaceTextures(mainCtx) {
  const steelCanvas = createBrushedSteelCanvas();
  const parchmentCanvas = createParchmentCanvas();
  return {
    steelPattern: mainCtx.createPattern(steelCanvas, 'repeat'),
    parchmentPattern: mainCtx.createPattern(parchmentCanvas, 'repeat'),
  };
}
