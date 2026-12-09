import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Note: Overlay is omitted intentionally so EffectHost gives OrbitControls
 * unobstructed pointer/touch access for full 360-degree scene exploration.
 */
export default defineEffect({
  manifest: manifest as EffectManifest,
  configCodec,
  defaults,
  controls,
  presets,
  presentation,
  Scene,
});
