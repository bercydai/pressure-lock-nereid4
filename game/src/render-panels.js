// Interactive close-up panels for Pressure Lock: Nereid-4.
// Renders docked keypad, 3-ring weighted brass rotary dial, Dive Logbook, Trench Chart, Dial Card, and Sonar view.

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

  // Recessed steel dial housing
  const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, 140);
  bg.addColorStop(0, '#1e2e3d');
  bg.addColorStop(1, '#091118');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 138, 0, Math.PI * 2);
  ctx.fill();

  // Top fixed gold alignment chevron at 12 o'clock
  ctx.fillStyle = '#f5cb75';
  ctx.beginPath();
  ctx.moveTo(cx, 16);
  ctx.lineTo(cx - 10, 2);
  ctx.lineTo(cx + 10, 2);
  ctx.closePath();
  ctx.fill();

  const rings = [
    { name: 'OUTER', r: 112, w: 28, fill: '#b88b41', active: state.selectedDialRing === 0, accent: '#f3b24c' },
    { name: 'MID', r: 80, w: 26, fill: '#967033', active: state.selectedDialRing === 1, accent: '#33e3c6' },
    { name: 'INNER', r: 50, w: 23, fill: '#c69a50', active: state.selectedDialRing === 2, accent: '#ef5b4a' },
  ];

  rings.forEach((ring, idx) => {
    ctx.save();
    ctx.translate(cx, cy);
    // Rotate ring smoothly so selected numeral lands at 12 o'clock
    ctx.rotate(-state.dialVisualAngles[idx]);

    // Ring track & highlight
    ctx.strokeStyle = ring.active ? '#f6d488' : '#2b1e0c';
    ctx.lineWidth = ring.w + 4;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.fill;
    ctx.lineWidth = ring.w;
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();

    // Engraved numerals 0..11 around the brass ring
    for (let n = 0; n < 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      const nx = Math.cos(a) * ring.r;
      const ny = Math.sin(a) * ring.r;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(a + Math.PI / 2);
      const isSelected = n === state.dialRings[idx];
      ctx.fillStyle = isSelected ? '#0b141c' : '#241808';
      if (isSelected) {
        ctx.fillStyle = ring.accent;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#091018';
      }
      ctx.font = isSelected ? '900 13px Consolas, monospace' : '700 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 0, 0.5);
      ctx.restore();
    }
    ctx.restore();
  });

  // Central hub showing current combination
  ctx.fillStyle = '#111b25';
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3be72';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#f5dc9f';
  ctx.font = '800 13px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.dialRings[0]}·${state.dialRings[1]}·${state.dialRings[2]}`, cx, cy);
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
    canvas.width = 286;
    canvas.height = 286;
    canvas.addEventListener('click', (ev) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * canvas.width - 143;
      const y = ((ev.clientY - rect.top) / rect.height) * canvas.height - 143;
      const dist = Math.hypot(x, y);
      let ringIdx = 0;
      if (dist < 64) ringIdx = 2;
      else if (dist < 95) ringIdx = 1;
      else ringIdx = 0;
      const delta = x >= 0 ? 1 : -1;
      stepDialRing(state, ringIdx, delta, audio);
      onStateChange(true);
    });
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

    const note = document.createElement('div');
    note.className = 'panel-note';
    note.textContent =
      'Click left/right side of each brass ring, use steppers, or press ↑/↓ and ←/→ arrows. All three rings align with the top brass pointer.';
    panelBody.appendChild(note);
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
