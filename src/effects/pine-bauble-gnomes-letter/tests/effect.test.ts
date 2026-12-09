import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { tokenizeIntoWordGroups } from '../utils/textReveal';

describe('pine-bauble-gnomes-letter (Card 23) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('pine-bauble-gnomes-letter');
      expect(result.data.name).toBe('Card 23');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.lanternGlowEnabled).toBe(true);
      expect(parsedDefault.data.revealStyle).toBe('lantern-warm');
    }

    const parsed = configCodec.parse({
      holdDuration: 10,
      revealSpeed: 2,
      fontSize: 30,
      revealStyle: 'invalid',
      inkColor: 'nope',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.holdDuration).toBe(2.5);
      expect(parsed.data.revealSpeed).toBe(8);
      expect(parsed.data.fontSize).toBe(20);
      expect(parsed.data.revealStyle).toBe('lantern-warm');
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
    const sample = 'Ánh đèn lồng ấm áp 🕯️🎄';
    const { groups } = tokenizeIntoWordGroups(sample);
    expect(groups.flatMap((g) => g.chars.map((c) => c.text)).join('')).toBe(sample);
  });
});
