import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';

describe('__CARD_ID__ Greeting Card Tests', () => {
  it('validates manifest metadata', () => {
    expect(manifest.id).toBe('__CARD_ID__');
    expect(manifest.portable).toBe(true);
    expect(Array.isArray(manifest.sourceCards)).toBe(true);
    expect(manifest.sourceCards.length).toBeGreaterThan(0);
  });

  it('parses defaults and built-in presets cleanly', () => {
    const res = configCodec.parse(defaults);
    expect(res.success).toBe(true);
    for (const preset of presets) {
      const pRes = configCodec.parse(preset.config);
      expect(pRes.success).toBe(true);
    }
  });
});
