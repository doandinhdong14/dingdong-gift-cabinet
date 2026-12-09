import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults, parseWishesList } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { wrapY } from '../../../shared-assets';
import {
  getTerrainHeight,
  generateChristmasUniverseLayout,
  SNOW_GROUND_BASE_Y,
} from '../utils/terrainMath';

describe('christmas-snow-universe (Card 25) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('christmas-snow-universe');
      expect(result.data.name).toBe('Card 25');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.manifestVersion).toBe(1);
    }
  });

  it('validates defaults and clamps malformed config fields safely', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.textCount).toBe(defaults.textCount);
      expect(parsedDefault.data.photoCount).toBe(defaults.photoCount);
      expect(parsedDefault.data.showVillageProps).toBe(true);
    }

    const malformed = {
      textCount: 9999,
      photoCount: -10,
      glowIntensity: 10.0,
      textColor: 'not-a-hex',
      glowColor: 'bad',
      customPhoto1: 'javascript:alert(1)',
      customPhoto2: 'data:image/png;base64,AAAA',
      seed: 0,
    };

    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.textCount).toBe(180);
      expect(parsed.data.photoCount).toBe(0);
      expect(parsed.data.glowIntensity).toBe(2.5);
      expect(parsed.data.textColor).toBe(defaults.textColor);
      expect(parsed.data.glowColor).toBe(defaults.glowColor);
      expect(parsed.data.customPhoto1).toBe('');
      expect(parsed.data.customPhoto2).toBe('data:image/png;base64,AAAA');
      expect(parsed.data.seed).toBe(1);
    }
  });

  it('validates all built-in presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name).toBeTruthy();
    }
  });

  it('produces deterministic stratified layout and continuous terrain heights', () => {
    const hCenter = getTerrainHeight(0, 0);
    const hSlope = getTerrainHeight(-4.5, -0.5);
    expect(Number.isFinite(hCenter)).toBe(true);
    expect(Number.isFinite(hSlope)).toBe(true);
    expect(hCenter).toBeCloseTo(SNOW_GROUND_BASE_Y, 0);

    const wishes = parseWishesList(defaults.wishesText);
    expect(wishes.length).toBe(5);

    const layoutA = generateChristmasUniverseLayout({
      wishes,
      photoUrls: ['a', 'b', 'c'],
      textCount: 95,
      photoCount: 12,
      seed: 42,
    });
    const layoutB = generateChristmasUniverseLayout({
      wishes,
      photoUrls: ['a', 'b', 'c'],
      textCount: 95,
      photoCount: 12,
      seed: 42,
    });

    expect(layoutA.textItems.length).toBe(95);
    expect(layoutA.photoItems.length).toBe(12);
    expect(layoutA.textItems[0].position).toEqual(layoutB.textItems[0].position);
    expect(layoutA.photoItems[0].position).toEqual(layoutB.photoItems[0].position);

    // Verify shared wrapY keeps wrapped values within bounded cycle
    const y0 = wrapY(layoutA.textItems[0].position[1] - layoutA.cloudCenterY, 5.0, layoutA.cloudHeight, layoutA.wrapBuffer);
    const halfSpan = layoutA.cloudHeight * 0.5 + layoutA.wrapBuffer;
    expect(y0).toBeGreaterThanOrEqual(-halfSpan);
    expect(y0).toBeLessThan(halfSpan);
  });
});
