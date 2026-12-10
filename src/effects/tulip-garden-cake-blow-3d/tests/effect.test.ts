import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';

describe('Tulip Garden Cake Blow 3D (Card 60) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('tulip-garden-cake-blow-3d');
      expect(result.data.name).toBe('Card 60');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults with name and age', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.recipientName).toBe('Minh Anh');
      expect(parsed.data.age).toBe(22);
      expect(parsed.data.autoLightMatch).toBe(true);
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
    }
  });

  it('sanitizes out-of-range inputs cleanly', () => {
    const parsed = configCodec.parse({
      recipientName: '   ',
      age: 999,
      visualStyle: 'invalid-style',
      backgroundColor: 'bad',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.recipientName).toBe(defaults.recipientName);
      expect(parsed.data.age).toBe(120);
      expect(parsed.data.visualStyle).toBe(defaults.visualStyle);
      expect(parsed.data.backgroundColor).toBe(defaults.backgroundColor);
    }
  });

  it('provides valid presentation config', () => {
    expect(presentation.camera?.fov).toBe(40);
    expect(presentation.glow?.enabled).toBe(true);
  });
});
