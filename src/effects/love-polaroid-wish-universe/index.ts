import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Overlay is omitted from defineEffect intentionally so EffectHost leaves
 * OrbitControls & canvas pointer events unobstructed; the bottom hold-to-gather
 * HUD mounts cleanly inside the canvas host with pointer-events: none except
 * on the circular heart button itself.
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
