import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import {
  buildTextDotMatrix,
  createSpiralTreeCurve,
  generateOrnamentLayout,
  generateWishLayout,
} from '../utils/textDotMatrix';

describe('Card 26: crimson-bauble-wish-universe', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('crimson-bauble-wish-universe');
      expect(result.data.name).toBe('Card 26');
      expect(result.data.status).toBe('review');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults and boundary sanitization with configCodec', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.startLabel).toBe('Start');
      expect(parsed.data.dotWordOne).toBe('Merry');
      expect(parsed.data.dotWordTwo).toBe('Christmas');
      expect(parsed.data.introSpeed).toBe(1.0);
    }

    const clamped = configCodec.parse({
      introSpeed: 99,
      textCount: -10,
      textColor: 'invalid-color',
      fontStyle: 'bold',
      snowCount: 9999,
      startLabel: '   ',
    });
    expect(clamped.success).toBe(true);
    if (clamped.success) {
      expect(clamped.data.introSpeed).toBe(2.5);
      expect(clamped.data.textCount).toBe(12);
      expect(clamped.data.textColor).toBe(defaults.textColor);
      expect(clamped.data.fontStyle).toBe('bold');
      expect(clamped.data.snowCount).toBe(420);
      expect(clamped.data.startLabel).toBe('Start');
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(3);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name.length).toBeGreaterThan(0);
    }
  });

  it('constructs continuous spiral golden tree curve reaching centered apex', () => {
    const curve = createSpiralTreeCurve();
    const samples = curve.getPoints(120);
    expect(samples.length).toBe(121);
    const maxY = Math.max(...samples.map((p) => p.y));
    const minX = Math.min(...samples.map((p) => p.x));
    const maxX = Math.max(...samples.map((p) => p.x));
    expect(maxY).toBeGreaterThan(1.5);
    expect(minX).toBeLessThan(-0.8);
    expect(maxX).toBeGreaterThan(0.8);
  });

  it('builds deterministic dot-matrix particle targets cleanly', () => {
    const m1 = buildTextDotMatrix('Merry', 1200, 4.6);
    const m2 = buildTextDotMatrix('Christmas', 1200, 6.9);
    expect(m1.count).toBeGreaterThan(40);
    expect(m2.count).toBeGreaterThan(40);
    expect(m1.points.length).toBe(m1.count * 3);
    expect(m2.points.length).toBe(m2.count * 3);
  });

  it('generates deterministic, crisp-scaled wish and ornament layouts', () => {
    const a = generateWishLayout(48, 3, 26);
    const b = generateWishLayout(48, 3, 26);
    expect(a).toEqual(b);
    expect(a.length).toBe(48);
    expect(Math.min(...a.map((item) => item.scale))).toBeGreaterThanOrEqual(0.68);

    const orn = generateOrnamentLayout(18, 26);
    expect(orn.length).toBe(18);
    expect(orn.some((o) => o.kind === 'gift')).toBe(true);
    expect(orn.some((o) => o.kind === 'snowman')).toBe(true);
    expect(orn.some((o) => o.kind === 'snowflake')).toBe(true);
  });
});
