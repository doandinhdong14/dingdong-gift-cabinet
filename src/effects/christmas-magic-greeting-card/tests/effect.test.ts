import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';

describe('christmas-magic-greeting-card (Card 16) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('christmas-magic-greeting-card');
      expect(result.data.name).toBe('Card 16');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.headerText).toBe('Merry Christmas');
      expect(parsedDefault.data.treeDrawDuration).toBe(4.5);
      expect(parsedDefault.data.enableSantaSleigh).toBe(true);
      expect(parsedDefault.data.enableOrnaments).toBe(true);
    }

    const malformed = {
      treeDrawDuration: 99,
      backgroundColorTop: 'invalid',
      cardCoverColor: '12345',
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeDrawDuration).toBe(8.0);
      expect(parsed.data.backgroundColorTop).toBe(defaults.backgroundColorTop);
      expect(parsed.data.cardCoverColor).toBe(defaults.cardCoverColor);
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
});
