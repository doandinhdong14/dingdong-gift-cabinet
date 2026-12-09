import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { tokenizeIntoWordGroups } from '../utils/textReveal';

describe('north-pole-book-tree-letter (Card 22) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('north-pole-book-tree-letter');
      expect(result.data.name).toBe('Card 22');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.holdDuration).toBe(1.0);
      expect(parsedDefault.data.revealSpeed).toBe(22);
    }

    const parsed = configCodec.parse({
      holdDuration: 0.1,
      revealSpeed: 120,
      fontSize: 50,
      revealStyle: 'invalid',
      accentColor: '12345',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.holdDuration).toBe(0.4);
      expect(parsed.data.revealSpeed).toBe(55);
      expect(parsed.data.fontSize).toBe(22);
      expect(parsed.data.revealStyle).toBe('glow-flow');
      expect(parsed.data.accentColor).toBe(defaults.accentColor);
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
    }
  });

  it('tokenizes Vietnamese text safely', () => {
    const sample = 'Tầm gửi mùa đông ❄️🌿';
    const { groups } = tokenizeIntoWordGroups(sample);
    expect(groups.flatMap((g) => g.chars.map((c) => c.text)).join('')).toBe(sample);
  });
});
