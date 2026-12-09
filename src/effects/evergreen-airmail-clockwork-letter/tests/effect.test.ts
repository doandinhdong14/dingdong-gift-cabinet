import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { tokenizeIntoWordGroups } from '../utils/textReveal';

describe('evergreen-airmail-clockwork-letter (Card 24) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('evergreen-airmail-clockwork-letter');
      expect(result.data.name).toBe('Card 24');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.clockworkGlowEnabled).toBe(true);
      expect(parsedDefault.data.revealStyle).toBe('clockwork-gold');
    }

    const parsed = configCodec.parse({
      holdDuration: -1,
      revealSpeed: 500,
      fontSize: 3,
      revealStyle: 'bad',
      accentColor: 'xyz',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.holdDuration).toBe(0.4);
      expect(parsed.data.revealSpeed).toBe(55);
      expect(parsed.data.fontSize).toBe(13);
      expect(parsed.data.revealStyle).toBe('clockwork-gold');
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
    const sample = 'Đồng hồ cổ & đèn lồng 🕰️✨';
    const { groups } = tokenizeIntoWordGroups(sample);
    expect(groups.flatMap((g) => g.chars.map((c) => c.text)).join('')).toBe(sample);
  });
});
