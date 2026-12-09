import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Note: Overlay is intentionally omitted so EffectHost gives OrbitControls
 * and 3D drum/button interactions full unobstructed pointer access.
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
