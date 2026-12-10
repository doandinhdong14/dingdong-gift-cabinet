import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Overlay is omitted from defineEffect intentionally so EffectHost leaves
 * OrbitControls & canvas pointer events unobstructed; the 2D HUD & letter
 * modal portal cleanly into the canvas host container with pointer-events: none
 * except on explicit interactive buttons/modals.
 */
export default defineEffect({
  manifest: manifest as unknown as EffectManifest,
  configCodec,
  defaults,
  controls,
  presets,
  presentation,
  Scene,
});
