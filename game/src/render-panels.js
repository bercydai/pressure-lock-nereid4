// Interactive close-up panels for Pressure Lock: Nereid-4.
// Renders tactile docked Keypad, draggable 3-Ring Brass Hatch Dial with live cabin cross-reference,
// Dive Logbook, Trench Chart, Dial Calibration Card, and Sonar Readout.

import {
  CHART_STATIONS,
  pressKeypadDigit,
  stepDialRing,
  tryReleaseEscapeHatch,
} from './puzzles.js';

export function renderDialCanvasWidget(canvas, state) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Heavy recessed cast-iron dial housing with specular rim
  const housing = ctx.createRadialGradient(cx - 24, cy - 28, 18, cx, cy, 140);
  housing.addColorStop(0, '#243647');
  housing.addColorStop(0.7, '#111b25');
  housing.addColorStop(1, '#070d13');
  ctx.fillStyle = housing;
  ctx.beginPath();
  ctx.arc(cx, cy, 138, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#536c82';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Outer fixed bezel ticks (36 fine notches)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(235, 198, 120, 0.55)' : 'rgba(130, 160, 185, 0.2)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128);
    ctx.lineTo(cx + Math.cos(a) * 135, cy + Math.sin(a) * 135);
    ctx.stroke();
  }

  // Top fixed luminous brass index arrow at 12 o'clock
  ctx.save();
  ctx.fillStyle = '#f8d27c';
  ctx.shadowColor = 'rgba(248, 210, 124, 0.75)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(cx, 17);
  ctx.lineTo(cx - 10, 2);
  ctx.lineTo(cx + 10, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const rings = [
    { r: 109, w: 28, light: '#d6ab5a', dark: '#7c5a22', active: state.selectedDialRing === 0, accent: '#f3b24c' },
    { r: 78, w: 25, light: '#b78d42', dark: '#64471a', active: state.selectedDialRing === 1, accent: '#33e3c6' },
    { r: 49, w: 22, light: '#ddb466', dark: '#805c25', active: state.selectedDialRing === 2, accent: '#ef5b4a' },
  ];

  rings.forEach((ring, idx) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-state.dialVisualAngles[idx]);

    // Recessed cast shadow groove separating rings
    ctx.strokeStyle = '#090f15';
    ctx.lineWidth = ring.w + 5;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    // Brushed metallic brass gradient stroke
    const grad = ctx.createLinearGradient(-ring.r, -ring.r, ring.r, ring.r);
    grad.addColorStop(0, ring.light);
    grad.addColorStop(0.5, ring.dark);
    grad.addColorStop(1, ring.light);
    ctx.strokeStyle = grad;
    ctx.lineWidth = ring.w;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp rim highlight on active selected ring
    if (ring.active) {
      ctx.strokeStyle = 'rgba(255, 232, 170, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, ring.r + ring.w / 2 - 1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Knurled separator ticks + engraved numerals 0..11
    for (let n = 0; n < 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      const midA = a + Math.PI / 12;
      ctx.strokeStyle = 'rgba(22, 14, 5, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(midA) * (ring.r - ring.w * 0.44), Math.sin(midA) * (ring.r - ring.w * 0.44));
      ctx.lineTo(Math.cos(midA) * (ring.r + ring.w * 0.44), Math.sin(midA) * (ring.r + ring.w * 0.44));
      ctx.stroke();

      const nx = Math.cos(a) * ring.r;
      const ny = Math.sin(a) * ring.r;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(a + Math.PI / 2);
      const isSelected = n === state.dialRings[idx];
      if (isSelected) {
        ctx.fillStyle = ring.accent;
        ctx.shadowColor = ring.accent;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#081018';
      } else {
        ctx.fillStyle = '#1f1507';
      }
      ctx.font = isSelected ? '900 13px Consolas, monospace' : '800 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 0, 0.5);
      ctx.restore();
    }
    ctx.restore();
  });

  // Central machined hub with recessed bolts & combination readout
  const hubGrad = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 31);
  hubGrad.addColorStop(0, '#2a3c4e');
  hubGrad.addColorStop(1, '#0d161f');
  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5bf70';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = state.lock3Open ? '#33e3c6' : '#f7df9f';
  ctx.font = '800 13px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.dialRings[0]}·${state.dialRings[1]}·${state.dialRings[2]}`, cx, cy);
}

function attachDialDragInteraction(canvas, state, audio, onStateChange) {
  let draggingRing = -1;
  let lastAngle = 0;
  let movedEnough = false;

  function pointerMetrics(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width - canvas.width / 2;
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height - canvas.height / 2;
    return { x, y, dist: Math.hypot(x, y), angle: Math.atan2(y, x) };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    const { dist, angle } = pointerMetrics(ev);
    if (dist < 32 || dist > 130) return;
    draggingRing = dist < 63 ? 2 : dist < 93 ? 1 : 0;
    state.selectedDialRing = draggingRing;
    lastAngle = angle;
    movedEnough = false;
    canvas.setPointerCapture(ev.pointerId);
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (draggingRing === -1) return;
    const { angle } = pointerMetrics(ev);
    let delta = angle - lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    const notchRad = Math.PI / 6; // 30 degrees per notch
    if (Math.abs(delta) >= notchRad * 0.8) {
      const steps = delta > 0 ? -1 : 1;
      stepDialRing(state, draggingRing, steps, audio);
      lastAngle = angle;
      movedEnough = true;
      onStateChange(true);
    }
  });

  canvas.addEventListener('pointerup', (ev) => {
    if (draggingRing === -1) return;
    const { x } = pointerMetrics(ev);
    const ring = draggingRing;
    draggingRing = -1;
    if (!movedEnough) {
      stepDialRing(state, ring, x >= 0 ? 1 : -1, audio);
      onStateChange(true);
    }
  });
}

export function renderActivePanel(elements, state, audio, hintMonitor, onStateChange) {
  const { panelDrawer, panelKicker, panelTitle, panelBody } = elements;
  if (!state.activePanel) {
    panelDrawer.classList.add('hidden');
    panelBody.innerHTML = '';
    return;
  }

  panelDrawer.classList.remove('hidden');
  panelDrawer.classList.toggle('dock-left', state.panelSide === 'left');
  panelBody.innerHTML = '';

  if (state.activePanel === 'keypad') {
    panelKicker.textContent = 'LOCK II · BULKHEAD OVERRIDE';
    panelTitle.textContent = 'Ballast Keypad';

    const chassis = document.createElement('div');
    chassis.className = 'keypad-chassis';
    if (state.ambientTime < state.keypadShakeUntil) {
      chassis.classList.add('shake');
    }

    const lcdRow = document.createElement('div');
    lcdRow.className = 'keypad-lcd-row';

    const digits = document.createElement('div');
    digits.className =
      'keypad-digits' +
      (state.lock2Open ? ' ok' : state.keypadStatus === 'ERROR' ? ' err' : '');
    digits.textContent = state.lock2Open
      ? '4792'
      : state.keypadInput.padEnd(4, '_');

    const badge = document.createElement('span');
    badge.className = 'keypad-badge' + (state.lock2Open ? ' ok' : '');
    badge.textContent = state.lock2Open
      ? 'OPEN'
      : state.keypadStatus === 'ERROR'
        ? 'DENIED'
        : 'LOCKED';

    lcdRow.append(digits, badge);
    chassis.appendChild(lcdRow);

    const grid = document.createElement('div');
    grid.className = 'keypad-grid';
    const layout = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    for (const label of layout) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'kp-key' + (label === 'C' ? ' kp-clr' : label === 'OK' ? ' kp-ok' : '');
      btn.textContent = label;
      btn.dataset.key = label;
      btn.addEventListener('click', () => {
        pressKeypadDigit(state, label, audio, hintMonitor);
        onStateChange(true);
      });
      grid.appendChild(btn);
    }
    chassis.appendChild(grid);
    panelBody.appendChild(chassis);

    const note = document.createElement('div');
    note.className = 'panel-note';
    note.textContent = state.lock2Open
      ? 'Ballast solenoid equalized at 5.0 BAR. Check the left Hull Pressure Gauge for Lock III.'
      : 'Enter the 4-digit ballast override code (mouse click or keyboard 0–9 + Enter). UV phosphor glyphs on the Bow Porthole give the Trench Chart symbol order.';
    panelBody.appendChild(note);
    return;
  }

  if (state.activePanel === 'dial') {
    panelKicker.textContent = 'LOCK III · HYDROSTATIC HATCH';
    panelTitle.textContent = '3-Ring Brass Hatch Dial';

    const wrap = document.createElement('div');
    wrap.className = 'dial-canvas-wrap';
    const canvas = document.createElement('canvas');
    canvas.id = 'dial-widget-canvas';
    canvas.width = 274;
    canvas.height = 274;
    attachDialDragInteraction(canvas, state, audio, onStateChange);
    wrap.appendChild(canvas);
    panelBody.appendChild(wrap);
    renderDialCanvasWidget(canvas, state);

    const ctrlGrid = document.createElement('div');
    ctrlGrid.className = 'dial-controls-grid';
    const meta = [
      { idx: 0, label: 'OUTER ◎' },
      { idx: 1, label: 'MIDDLE ◉' },
      { idx: 2, label: 'INNER ●' },
    ];
    for (const m of meta) {
      const box = document.createElement('div');
      box.className =
        'dial-ring-ctrl' + (state.selectedDialRing === m.idx ? ' active-ring' : '');

      const lbl = document.createElement('span');
      lbl.className = 'ring-label';
      lbl.textContent = m.label;

      const stepper = document.createElement('div');
      stepper.className = 'ring-stepper';

      const dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'ring-step-btn';
      dec.textContent = '◀';
      dec.dataset.ring = String(m.idx);
      dec.dataset.dir = '-1';
      dec.addEventListener('click', () => {
        stepDialRing(state, m.idx, -1, audio);
        onStateChange(true);
      });

      const val = document.createElement('span');
      val.className = 'ring-val';
      val.textContent = String(state.dialRings[m.idx]);

      const inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'ring-step-btn';
      inc.textContent = '▶';
      inc.dataset.ring = String(m.idx);
      inc.dataset.dir = '1';
      inc.addEventListener('click', () => {
        stepDialRing(state, m.idx, 1, audio);
        onStateChange(true);
      });

      stepper.append(dec, val, inc);
      box.append(lbl, stepper);
      ctrlGrid.appendChild(box);
    }
    panelBody.appendChild(ctrlGrid);

    // Live cabin cross-reference strip showing how room instruments answer the final lock
    const refStrip = document.createElement('div');
    refStrip.className = 'dial-ref-strip';
    refStrip.innerHTML = `
      <span>AZIM ◎ <strong>3</strong></span>
      <span>SONAR ◉ <strong>${state.fuseInstalled ? '8' : '--'}</strong></span>
      <span>BAR ● <strong>${Math.round(state.ballastBar)}</strong></span>
    `;
    panelBody.appendChild(refStrip);

    const releaseBtn = document.createElement('button');
    releaseBtn.type = 'button';
    releaseBtn.id = 'hatch-release-btn';
    releaseBtn.className = 'hatch-release-btn' + (state.lock3Open ? ' unlocked' : '');
    releaseBtn.textContent = state.lock3Open
      ? 'HATCH BREACHED'
      : 'ENGAGE RELEASE WHEEL';
    releaseBtn.addEventListener('click', () => {
      tryReleaseEscapeHatch(state, audio, hintMonitor);
      onStateChange(true);
    });
    panelBody.appendChild(releaseBtn);
    return;
  }

  if (state.activePanel === 'logbook') {
    panelKicker.textContent = 'CLUE · FIELD LOG';
    panelTitle.textContent = "Chief Engineer's Dive Logbook";
    panelBody.innerHTML = `
      <div class="paper-sheet">
        <h3>BATHYSPHERE NEREID-4 · DIVE #118</h3>
        <p><strong>14:02 — LOCK I (SPECIMEN LOCKER):</strong> Hull shuddered at 3,480m. Before sealing the locker I hid its <strong>Brass Key</strong> beneath the <strong>loose steel deck grate</strong> beside the left steam pipe.</p>
        <p class="paper-highlight">14:15 — LOCK II (BALLAST KEYPAD): I marked the 4-symbol override order on the Bow Porthole glass in <strong>365nm phosphor ink</strong>. Sweep the locker's <strong>UV Torch</strong> over the viewport, then read each symbol's digit off the Trench Depth Chart.</p>
        <p><strong>14:29 — LOCK III (HATCH DIAL):</strong> Never brute-force the 3-ring hydrostatic dial. Seat the spare <strong>30A Copper Fuse</strong> in the Sonar Console and wait for Lock II to equalize Ballast BAR — the Dial Calibration Card inside the locker maps all three instruments.</p>
      </div>
    `;
    return;
  }

  if (state.activePanel === 'chart') {
    panelKicker.textContent = 'PLAIN-SIGHT CLUE · BATHYMETRY';
    panelTitle.textContent = 'Hadal Trench Depth Chart';
    const rows = CHART_STATIONS.map(
      (s) =>
        `<tr><td><span class="cipher-symbol">${s.symbol}</span></td><td>${s.station}</td><td>${s.depth}</td><td><strong>${s.digit}</strong></td></tr>`
    ).join('');
    panelBody.innerHTML = `
      <div class="paper-sheet">
        <h3>SURVEY SECTOR CIPHER TABLE</h3>
        <p>Ballast override digits correspond to each survey marker below. Determine the 4-symbol sequence using UV inspection on the Bow Porthole.</p>
        <table class="chart-table">
          <thead><tr><th>Mark</th><th>Station</th><th>Depth</th><th>Digit</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    return;
  }

  if (state.activePanel === 'card') {
    panelKicker.textContent = 'INVENTORY SCHEMATIC';
    panelTitle.textContent = 'Dial Calibration Card';
    panelBody.innerHTML = `
      <div class="blueprint-card">
        <h3>LOCK III · CONCENTRIC RING MAPPING</h3>
        <div class="blueprint-row"><span>OUTER RING ◎</span><strong>HULL AZIMUTH GAUGE I</strong></div>
        <div class="blueprint-row"><span>MIDDLE RING ◉</span><strong>POWERED SONAR BEACON</strong></div>
        <div class="blueprint-row"><span>INNER RING ●</span><strong>EQUALIZED BALLAST BAR</strong></div>
        <p style="margin-top:10px;font-size:11.5px;line-height:1.5;color:#9ed4e6;">
          Prerequisite: Clear Lock I &amp; Lock II first so hydraulic bolts I &amp; II retract and Ballast Gauge II settles from critical 11 BAR down to safe pressure.
        </p>
      </div>
    `;
    return;
  }

  if (state.activePanel === 'sonar') {
    panelKicker.textContent = 'LIVE INSTRUMENT · POWERED';
    panelTitle.textContent = 'Hydrophone Sonar Readout';
    panelBody.innerHTML = `
      <div class="blueprint-card">
        <h3>30A RELAY ACTIVE · BEACON LOCKED</h3>
        <div class="blueprint-row"><span>CARRIER SIGNAL</span><strong style="color:#33e3c6;">R/V PELAGIC TRANSPONDER</strong></div>
        <div class="blueprint-row"><span>BEARING SECTOR</span><strong style="color:#33e3c6;font-size:18px;">SECTOR 8 (240°)</strong></div>
        <div class="blueprint-row"><span>DIAL ASSIGNMENT</span><strong>MIDDLE RING ◉ = 8</strong></div>
      </div>
      <div class="panel-note">
        Combine Sector 8 (Middle Ring) with Hull Azimuth Gauge I (Outer Ring) and the Equalized Ballast Bar (Inner Ring) on Lock III.
      </div>
    `;
  }
}
