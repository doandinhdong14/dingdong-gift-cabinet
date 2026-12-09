import { defineEffect } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Note: Overlay is intentionally omitted so EffectHost gives OrbitControls
 * unobstructed pointer/touch access for 360-degree 3D hand rotation.
 */
export default defineEffect({
  manifest: manifest as any,
  configCodec,
  defaults,
  controls,
  presets,
  presentation,
  Scene,
});
