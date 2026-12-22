// Interactive close-up panels for Pressure Lock: Nereid-4 (V6).
// Wide centered riveted-brass dual-console views for Lock II (UV+Chart+Keypad) and Lock III (Giant 3-Ring Dial+Instruments+Log),
// plus Field Slip, Dive Logbook, Trench Chart, Dial Calibration Card, Sonar Readout, and live Clue Journal.

import { CHART_STATIONS, pressKeypadDigit, stepDialRing, tryReleaseEscapeHatch } from './puzzles.js';
import { dot, lgrad, poly, rgrad } from './render-hull.js';

const el = (tag, cls = '', text = '') => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

export function renderDialCanvasWidget(canvas, state) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d'), size = canvas.width, cx = size / 2, cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  dot(ctx, cx, cy, 138, rgrad(ctx, cx - 24, cy - 28, 18, cx, cy, 140, [[0, '#243647'], [0.7, '#111b25'], [1, '#070d13']]), '#536c82', 2.5);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(235,198,120,0.55)' : 'rgba(130,160,185,0.2)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128); ctx.lineTo(cx + Math.cos(a) * 135, cy + Math.sin(a) * 135); ctx.stroke();
  }
  ctx.save(); ctx.shadowColor = 'rgba(248,210,124,0.75)'; ctx.shadowBlur = 8;
  poly(ctx, [[cx, 17], [cx - 10, 2], [cx + 10, 2]], '#f8d27c');
  ctx.restore();

  const rings = [
    { r: 101, w: 26, light: '#d6ab5a', dark: '#7c5a22', active: state.selectedDialRing === 0, accent: '#f3b24c' },
    { r: 72, w: 23, light: '#b78d42', dark: '#64471a', active: state.selectedDialRing === 1, accent: '#3de8cb' },
    { r: 45, w: 21, light: '#ddb466', dark: '#805c25', active: state.selectedDialRing === 2, accent: '#ef5b4a' },
  ];
  rings.forEach((ring, idx) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-state.dialVisualAngles[idx]);
    dot(ctx, 0, 0, ring.r, null, '#090f15', ring.w + 5);
    dot(ctx, 0, 0, ring.r, null, lgrad(ctx, -ring.r, -ring.r, ring.r, ring.r, [[0, ring.light], [0.5, ring.dark], [1, ring.light]]), ring.w);
    if (ring.active) dot(ctx, 0, 0, ring.r + ring.w / 2 - 1, null, 'rgba(255,232,170,0.85)', 1.6);
    for (let n = 0; n < 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2, mA = a + Math.PI / 12;
      ctx.strokeStyle = 'rgba(22,14,5,0.42)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(Math.cos(mA) * (ring.r - ring.w * 0.44), Math.sin(mA) * (ring.r - ring.w * 0.44)); ctx.lineTo(Math.cos(mA) * (ring.r + ring.w * 0.44), Math.sin(mA) * (ring.r + ring.w * 0.44)); ctx.stroke();
      ctx.save(); ctx.translate(Math.cos(a) * ring.r, Math.sin(a) * ring.r); ctx.rotate(a + Math.PI / 2);
      const sel = n === state.dialRings[idx];
      if (sel) { ctx.shadowColor = ring.accent; ctx.shadowBlur = 8; dot(ctx, 0, 0, 10, ring.accent); ctx.shadowBlur = 0; ctx.fillStyle = '#081018'; }
      else ctx.fillStyle = '#1f1507';
      ctx.font = sel ? '900 13px Consolas, monospace' : '800 11px Consolas, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 0.5);
      ctx.restore();
    }
    ctx.restore();
  });
  dot(ctx, cx, cy, 31, rgrad(ctx, cx - 8, cy - 8, 4, cx, cy, 31, [[0, '#2a3c4e'], [1, '#0d161f']]), '#e5bf70', 2.4);
  ctx.fillStyle = state.lock3Open ? '#33e3c6' : '#f7df9f';
  ctx.font = '800 13px Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${state.dialRings[0]}·${state.dialRings[1]}·${state.dialRings[2]}`, cx, cy);
}

function attachDialDragInteraction(canvas, state, audio, onStateChange) {
  let draggingRing = -1, lastAngle = 0, movedEnough = false;
  const metrics = (ev) => {
    const r = canvas.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * canvas.width - canvas.width / 2;
    const y = ((ev.clientY - r.top) / r.height) * canvas.height - canvas.height / 2;
    return { x, dist: Math.hypot(x, y), angle: Math.atan2(y, x) };
  };
  canvas.addEventListener('pointerdown', (ev) => {
    const { dist, angle } = metrics(ev);
    if (dist < 32 || dist > 130) return;
    draggingRing = dist < 63 ? 2 : dist < 93 ? 1 : 0;
    state.selectedDialRing = draggingRing; lastAngle = angle; movedEnough = false;
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (draggingRing === -1) return;
    const { angle } = metrics(ev); let d = angle - lastAngle;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) >= (Math.PI / 6) * 0.8) {
      stepDialRing(state, draggingRing, d > 0 ? -1 : 1, audio);
      lastAngle = angle; movedEnough = true; onStateChange(true);
    }
  });
  canvas.addEventListener('pointerup', (ev) => {
    if (draggingRing === -1) return;
    const { x } = metrics(ev), ring = draggingRing; draggingRing = -1;
    if (!movedEnough) { stepDialRing(state, ring, x >= 0 ? 1 : -1, audio); onStateChange(true); }
  });
}

export function renderActivePanel(elements, state, audio, hintMonitor, onStateChange) {
  const { panelDrawer, panelKicker, panelTitle, panelBody } = elements;
  if (!state.activePanel) {
    panelDrawer.classList.add('hidden');
    panelDrawer.classList.remove('wide-center', 'dock-left');
    panelBody.innerHTML = '';
    return;
  }
  const isWide = state.activePanel === 'keypad' || state.activePanel === 'dial';
  panelDrawer.classList.remove('hidden');
  panelDrawer.classList.toggle('wide-center', isWide);
  panelDrawer.classList.toggle('dock-left', !isWide && state.panelSide === 'left');
  panelBody.innerHTML = '';

  if (state.activePanel === 'keypad') {
    panelKicker.textContent = 'LOCK II · BULKHEAD BALLAST OVERRIDE';
    panelTitle.textContent = 'UV Cipher & Ballast Keypad';

    const split = el('div', 'console-split');

    // Left column: UV Dome Phosphor Glass Close-Up + Trench Chart Translation Key
    const clueCol = el('div', 'console-col');
    clueCol.innerHTML = `
      <div class="uv-scope-card">
        <div class="uv-scope-kicker">365nm OBSERVATION DOME GLASS</div>
        <div class="uv-glyph-row ${state.uvCodeDiscovered ? 'lit' : ''}">
          <span>◆<em>1</em></span><span>▲<em>2</em></span><span>■<em>3</em></span><span>●<em>4</em></span>
        </div>
        <div class="uv-scope-sub">${state.uvCodeDiscovered ? 'Phosphor sequence locked — match Trench Chart digits' : 'Sweep powered 365nm UV Torch across dome to confirm'}</div>
      </div>
      <div class="paper-sheet compact-chart">
        <h3>HADAL TRENCH CIPHER TABLE</h3>
        <div class="mini-cipher-grid">
          ${CHART_STATIONS.map((s) => `<div class="mini-cipher-cell"><span>${s.symbol}</span><strong>=${s.digit}</strong></div>`).join('')}
        </div>
      </div>
      <div class="panel-note">⚠ Wrong ballast codes strain the pressure seam and seep +0.4m seawater onto the deck.</div>
    `;

    // Right column: Heavy Armored Ballast Keypad
    const padCol = el('div', 'console-col');
    const chassis = el('div', 'keypad-chassis' + (state.ambientTime < state.keypadShakeUntil ? ' shake' : ''));
    const lcdRow = el('div', 'keypad-lcd-row');
    const digits = el('div', 'keypad-digits' + (state.lock2Open ? ' ok' : state.keypadStatus === 'ERROR' ? ' err' : ''), state.lock2Open ? '4792' : state.keypadInput.padEnd(4, '_'));
    const badge = el('span', 'keypad-badge' + (state.lock2Open ? ' ok' : ''), state.lock2Open ? 'OPEN' : state.keypadStatus === 'ERROR' ? 'DENIED' : 'LOCKED');
    lcdRow.append(digits, badge); chassis.appendChild(lcdRow);

    const grid = el('div', 'keypad-grid');
    for (const label of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK']) {
      const btn = el('button', 'kp-key' + (label === 'C' ? ' kp-clr' : label === 'OK' ? ' kp-ok' : ''), label);
      btn.type = 'button'; btn.dataset.key = label;
      btn.addEventListener('click', () => { pressKeypadDigit(state, label, audio, hintMonitor); onStateChange(true); });
      grid.appendChild(btn);
    }
    chassis.appendChild(grid); padCol.appendChild(chassis);
    split.append(clueCol, padCol);
    panelBody.appendChild(split);
    return;
  }

  if (state.activePanel === 'dial') {
    panelKicker.textContent = 'LOCK III · HYDROSTATIC AIRLOCK WHEEL';
    panelTitle.textContent = '3-Ring Brass Dial & Cabin Instruments';

    const split = el('div', 'console-split dial-split');
    const leftCol = el('div', 'console-col');
    const wrap = el('div', 'dial-canvas-wrap');
    const canvas = el('canvas');
    canvas.id = 'dial-widget-canvas'; canvas.width = 286; canvas.height = 286;
    attachDialDragInteraction(canvas, state, audio, onStateChange);
    wrap.appendChild(canvas); leftCol.appendChild(wrap);
    renderDialCanvasWidget(canvas, state);

    const rightCol = el('div', 'console-col');
    const ctrlGrid = el('div', 'dial-controls-grid');
    for (const [idx, label] of [[0, 'OUTER ◎'], [1, 'MIDDLE ◉'], [2, 'INNER ●']]) {
      const box = el('div', 'dial-ring-ctrl' + (state.selectedDialRing === idx ? ' active-ring' : ''));
      const stepper = el('div', 'ring-stepper');
      const dec = el('button', 'ring-step-btn', '◀'), inc = el('button', 'ring-step-btn', '▶');
      dec.type = inc.type = 'button'; dec.dataset.ring = inc.dataset.ring = String(idx);
      dec.dataset.dir = '-1'; inc.dataset.dir = '1';
      dec.addEventListener('click', () => { stepDialRing(state, idx, -1, audio); onStateChange(true); });
      inc.addEventListener('click', () => { stepDialRing(state, idx, 1, audio); onStateChange(true); });
      stepper.append(dec, el('span', 'ring-val', String(state.dialRings[idx])), inc);
      box.append(el('span', 'ring-label', label), stepper);
      ctrlGrid.appendChild(box);
    }

    const instCard = el('div', 'blueprint-card');
    instCard.innerHTML = `
      <h3>LIVE CABIN CROSS-REFERENCE</h3>
      <div class="blueprint-row"><span>OUTER ◎ HULL AZIMUTH</span><strong style="color:#f6b84c;">3</strong></div>
      <div class="blueprint-row"><span>MIDDLE ◉ SONAR BEACON</span><strong style="color:${state.fuseInstalled ? '#3de8cb' : '#e8523f'};">${state.fuseInstalled ? 'SECTOR 8' : '30A FUSE OPEN'}</strong></div>
      <div class="blueprint-row"><span>INNER ● BALLAST GAUGE</span><strong style="color:${state.lock2Open ? '#3de8cb' : '#ef5b4a'};">${state.ballastBar.toFixed(1)} BAR</strong></div>
      <div class="blueprint-row"><span>SEEPAGE / BOLTS</span><strong style="color:#3de8cb;">${state.lock1Open && state.lock2Open ? 'BOLTS I & II CLEAR' : 'LOCKED'}</strong></div>
    `;

    const releaseBtn = el('button', 'hatch-release-btn' + (state.lock3Open ? ' unlocked' : ''), state.lock3Open ? 'HATCH BREACHED' : 'ENGAGE RELEASE WHEEL');
    releaseBtn.type = 'button'; releaseBtn.id = 'hatch-release-btn';
    releaseBtn.addEventListener('click', () => { tryReleaseEscapeHatch(state, audio, hintMonitor); onStateChange(true); });

    rightCol.append(instCard, ctrlGrid, releaseBtn);
    split.append(leftCol, rightCol);
    panelBody.appendChild(split);
    return;
  }

  if (state.activePanel === 'note') {
    panelKicker.textContent = 'INVENTORY SLIP · CHIEF ENGINEER';
    panelTitle.textContent = 'Water-Stained Field Slip';
    panelBody.innerHTML = `<div class="paper-sheet"><h3>BILGE OVERRIDE · QUICK MEMO</h3><p class="paper-highlight">1. Free the <strong>Red Bilge Valve</strong> with the wrench to reach the <strong>Brass Key</strong> beneath the grate.</p><p>2. Unlock Lock I, combine its <strong>Dead UV</strong> with the helmet's <strong>9V Cell</strong>, and sweep the Dome.</p></div>`;
    return;
  }

  if (state.activePanel === 'logbook') {
    panelKicker.textContent = 'CLUE · FIELD LOG';
    panelTitle.textContent = "Chief Engineer's Dive Logbook";
    panelBody.innerHTML = `<div class="paper-sheet"><h3>BATHYSPHERE NEREID-4 · DIVE #118</h3><p><strong>14:02 — LOCK I:</strong> Hid the <strong>Brass Key</strong> beneath the <strong>bilge grate</strong>. Free the red port valve with the drawer wrench first.</p><p class="paper-highlight">14:15 — LOCK II: Combine the <strong>9V Cell</strong> (Mark-V helmet visor) with Lock I's <strong>Dead UV Torch</strong>, sweep the dome glass, then translate glyphs via the Trench Chart. Wrong codes strain the hull seam!</p><p><strong>14:29 — LOCK III:</strong> Seat the <strong>30A Fuse</strong> in Sonar and equalize Ballast BAR to 5.0 before setting the 3-ring wheel. Pack the desk Specimen Jar for True Salvage Ending.</p></div>`;
    return;
  }

  if (state.activePanel === 'chart') {
    panelKicker.textContent = 'PLAIN-SIGHT CLUE · BATHYMETRY';
    panelTitle.textContent = 'Hadal Trench Depth Chart';
    const rows = CHART_STATIONS.map((s) => `<tr><td><span class="cipher-symbol">${s.symbol}</span></td><td>${s.station}</td><td>${s.depth}</td><td><strong>${s.digit}</strong></td></tr>`).join('');
    panelBody.innerHTML = `<div class="paper-sheet"><h3>SURVEY SECTOR CIPHER TABLE</h3><table class="chart-table"><thead><tr><th>Mark</th><th>Station</th><th>Depth</th><th>Digit</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    return;
  }

  if (state.activePanel === 'card') {
    panelKicker.textContent = 'INVENTORY SCHEMATIC';
    panelTitle.textContent = 'Dial Calibration Card';
    panelBody.innerHTML = `<div class="blueprint-card"><h3>LOCK III · CONCENTRIC RING MAPPING</h3><div class="blueprint-row"><span>OUTER RING ◎</span><strong>HULL AZIMUTH GAUGE I</strong></div><div class="blueprint-row"><span>MIDDLE RING ◉</span><strong>POWERED SONAR BEACON</strong></div><div class="blueprint-row"><span>INNER RING ●</span><strong>EQUALIZED BALLAST BAR</strong></div></div>`;
    return;
  }

  if (state.activePanel === 'sonar') {
    panelKicker.textContent = 'LIVE INSTRUMENT · POWERED';
    panelTitle.textContent = 'Hydrophone Sonar Readout';
    panelBody.innerHTML = `<div class="blueprint-card"><h3>30A RELAY ACTIVE · BEACON LOCKED</h3><div class="blueprint-row"><span>CARRIER</span><strong style="color:#33e3c6;">R/V PELAGIC</strong></div><div class="blueprint-row"><span>BEARING</span><strong style="color:#33e3c6;font-size:18px;">SECTOR 8</strong></div><div class="blueprint-row"><span>MIDDLE RING ◉</span><strong>8</strong></div></div>`;
    return;
  }

  if (state.activePanel === 'journal') {
    panelKicker.textContent = 'CLUE LEDGER · 2 ENDINGS';
    panelTitle.textContent = 'Cabin Clue Journal';
    const entries = [
      [state.bilgeDrained, 'BILGE FLOOD', state.bilgeDrained ? 'Drained · Grate Clear' : '3.2m · Free Valve w/ Wrench'],
      [state.cellTaken, 'HELMET VISOR', state.cellTaken ? '9V Cell Recovered' : 'Unlatch Mark-V Helmet'],
      [state.lock1Open, 'LOCK I · LOCKER', state.lock1Open ? 'Opened w/ Brass Key' : 'Sealed · Brass Padlock'],
      [state.uvPowered, '365nm UV LAMP', state.uvPowered ? '9V + UV Combined' : 'Combine 9V + Dead UV'],
      [state.uvCodeDiscovered, 'DOME UV ORDER', state.uvCodeDiscovered ? '◆ ▲ ■ ● → 4792' : 'Sweep UV on Dome'],
      [state.fuseInstalled, 'MIDDLE ◉ SONAR', state.fuseInstalled ? 'Sector 8 Locked' : 'Needs 30A Fuse'],
      [state.lock2Open, 'INNER ● BALLAST', state.lock2Open ? 'Equalized = 5.0 BAR' : '11.0 BAR'],
      [state.specimenTaken, 'TRUE SALVAGE', state.specimenTaken ? 'Specimen Packed (End II)' : 'Optional: Desk Jar'],
    ];
    panelBody.innerHTML = `<div class="blueprint-card"><h3>VERIFIED INSTRUMENT LOG</h3>${entries.map(([ok, l, v]) => `<div class="blueprint-row"><span>${l}</span><strong style="color:${ok ? '#3de8cb' : '#e8c476'};">${v}</strong></div>`).join('')}</div>`;
  }
}
