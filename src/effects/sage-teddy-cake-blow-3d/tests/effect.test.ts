import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';

describe('Sage Teddy Cake Blow 3D (Card 62) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('sage-teddy-cake-blow-3d');
      expect(result.data.name).toBe('Card 62');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults with name and age', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.recipientName).toBe('Gia Hân');
      expect(parsed.data.age).toBe(20);
      expect(parsed.data.plaqueText).toBe('have a nice day ♡');
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
    }
  });

  it('sanitizes invalid inputs cleanly', () => {
    const parsed = configCodec.parse({
      recipientName: '',
      age: 300,
      visualStyle: 'bad',
      sageColor: 'not-hex',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.recipientName).toBe(defaults.recipientName);
      expect(parsed.data.age).toBe(120);
      expect(parsed.data.visualStyle).toBe(defaults.visualStyle);
      expect(parsed.data.sageColor).toBe(defaults.sageColor);
    }
  });

  it('provides valid presentation config', () => {
    expect(presentation.glow?.enabled).toBe(true);
  });
});
