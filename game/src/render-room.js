// Scene compositor for Pressure Lock: Nereid-4 (1280x800).
// Orchestrates single-responsibility rendering passes: hull -> props -> locks -> water -> lighting.

import { renderHullShell } from './render-hull.js';
import { renderLightingAndEffects } from './render-lighting.js';
import { renderLocksAndAirlock } from './render-locks.js';
import { renderCabinProps } from './render-props.js';
import { renderBilgeWaterLayer } from './render-water.js';

export function renderCabinRoom(ctx, state, hotspots, textures) {
  ctx.clearRect(0, 0, 1280, 800);
  renderHullShell(ctx, state, textures);
  renderCabinProps(ctx, state, textures);
  renderLocksAndAirlock(ctx, state);
  renderBilgeWaterLayer(ctx, state);
  renderLightingAndEffects(ctx, state, hotspots);
}
