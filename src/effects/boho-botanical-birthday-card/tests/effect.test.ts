import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { tokenizeIntoWordGroups } from '../utils/textReveal';

describe('boho-botanical-birthday-card (Card 40) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('boho-botanical-birthday-card');
      expect(result.data.name).toBe('Card 40');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.revealSpeed).toBe(16);
      expect(parsedDefault.data.revealStyle).toBe('glow-flow');
    }

    const parsed = configCodec.parse({
      revealSpeed: 2,
      fontSize: 40,
      revealStyle: 'invalid',
      inkColor: 'nope',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.revealSpeed).toBe(6);
      expect(parsed.data.fontSize).toBe(22);
      expect(parsed.data.revealStyle).toBe('glow-flow');
      expect(parsed.data.inkColor).toBe(defaults.inkColor);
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
    const sample = 'Chúc mừng sinh nhật rực rỡ 🌿✨';
    const { groups } = tokenizeIntoWordGroups(sample);
    expect(groups.flatMap((g) => g.chars.map((c) => c.text)).join('')).toBe(sample);
  });
});
