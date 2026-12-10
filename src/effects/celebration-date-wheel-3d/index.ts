import { defineEffect, type EffectManifest } from '../../effect-sdk';
import manifest from './manifest.json';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { presentation } from './presentation';
import { Overlay } from './Overlay';

export default defineEffect({
  manifest: manifest as unknown as EffectManifest,
  configCodec,
  defaults,
  controls,
  presets,
  presentation,
  Overlay,
});
