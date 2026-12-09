import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { tokenizeIntoWordGroups } from '../utils/textReveal';

describe('santa-sleigh-postcard-letter (Card 21) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('santa-sleigh-postcard-letter');
      expect(result.data.name).toBe('Card 21');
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
      expect(parsedDefault.data.revealStyle).toBe('glow-flow');
    }

    const parsed = configCodec.parse({
      holdDuration: 99,
      revealSpeed: 200,
      fontSize: 4,
      revealStyle: 'bad',
      inkColor: 'invalid',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.holdDuration).toBe(2.5);
      expect(parsed.data.revealSpeed).toBe(55);
      expect(parsed.data.fontSize).toBe(13);
      expect(parsed.data.revealStyle).toBe('glow-flow');
      expect(parsed.data.inkColor).toBe(defaults.inkColor);
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name).toBeTruthy();
    }
  });

  it('tokenizes Vietnamese diacritics and emojis safely', () => {
    const sample = 'Chúc mừng Giáng Sinh! ✨🎄';
    const { groups, totalGraphemes } = tokenizeIntoWordGroups(sample);
    const joined = groups.flatMap((g) => g.chars.map((c) => c.text)).join('');
    expect(joined).toBe(sample);
    expect(totalGraphemes).toBeGreaterThan(15);
  });
});
