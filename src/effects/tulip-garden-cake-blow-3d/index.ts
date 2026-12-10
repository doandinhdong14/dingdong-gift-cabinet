import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Scene } from './Scene';

/**
 * Overlay is omitted intentionally so EffectHost keeps OrbitControls unobstructed
 * for full 360-degree 3D inspection while holding the candle/button triggers blow-out.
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
