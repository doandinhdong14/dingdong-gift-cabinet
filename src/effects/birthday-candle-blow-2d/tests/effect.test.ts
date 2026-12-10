import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';

describe('Birthday Candle Blow 2D (Card 35) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('birthday-candle-blow-2d');
      expect(result.data.name).toBe('Card 35');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
      expect(result.data.capabilities.glow).toBe(true);
    }
  });

  it('validates defaults with configCodec', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.language).toBe('vi');
      expect(parsed.data.mainTitle).toBe('Có một món quà nhỏ dành cho cậu...');
      expect(parsed.data.extinguishedText).toBe('Ngọn nến đã tắt...');
      expect(parsed.data.autoLightMatch).toBe(true);
      expect(parsed.data.showBunting).toBe(true);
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

  it('sanitizes malformed or out-of-range inputs cleanly', () => {
    const parsed = configCodec.parse({
      language: 'fr',
      mainTitle: '   ',
      matchDuration: 99,
      holdDuration: 0.1,
      glowIntensity: -3,
      backgroundColor: 'invalid-color',
      cakePrimaryColor: '#123',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.language).toBe('vi');
      expect(parsed.data.mainTitle).toBe(defaults.mainTitle);
      expect(parsed.data.matchDuration).toBe(3.0);
      expect(parsed.data.holdDuration).toBe(0.8);
      expect(parsed.data.glowIntensity).toBe(0.3);
      expect(parsed.data.backgroundColor).toBe(defaults.backgroundColor);
      expect(parsed.data.cakePrimaryColor).toBe(defaults.cakePrimaryColor);
    }
  });

  it('provides valid presentation config', () => {
    expect(presentation.background?.color).toBe('#12080d');
    expect(presentation.glow?.enabled).toBe(true);
  });
});
