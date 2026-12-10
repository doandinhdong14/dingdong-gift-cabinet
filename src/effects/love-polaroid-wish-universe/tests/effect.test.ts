import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults, parseLoveWishesList } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { wrapY } from '../../../shared-assets';
import { generateLoveUniverseLayout } from '../utils/universeLayout';
import { tokenizeWishText } from '../utils/textures';
import { evaluateSparkleHeartPoint } from '../components/SparkleHeartTransition';

describe('love-polaroid-wish-universe (Card 80) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('love-polaroid-wish-universe');
      expect(result.data.name).toBe('Card 80');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.manifestVersion).toBe(1);
    }
  });

  it('validates defaults and clamps malformed config safely', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.textCount).toBe(defaults.textCount);
      expect(parsedDefault.data.photoCount).toBe(defaults.photoCount);
      expect(parsedDefault.data.heartCount).toBe(defaults.heartCount);
      expect(parsedDefault.data.photos.length).toBe(4);
      expect(parsedDefault.data.holdPromptText).toBe('chạm & giữ để gom yêu thương');
    }

    const malformed = {
      textCount: 9999,
      photoCount: -4,
      heartCount: 500,
      glowIntensity: 12,
      textColor: 'invalid-color',
      glowColor: 'nope',
      driftSpeed: 99,
      holdDuration: 0.05,
      photos: [{ id: 'bad', url: 'javascript:alert(1)' }, { id: 'good', url: 'data:image/png;base64,AAA' }],
      seed: 0,
    };

    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.textCount).toBe(200);
      expect(parsed.data.photoCount).toBe(0);
      expect(parsed.data.heartCount).toBe(80);
      expect(parsed.data.glowIntensity).toBe(2.5);
      expect(parsed.data.textColor).toBe(defaults.textColor);
      expect(parsed.data.glowColor).toBe(defaults.glowColor);
      expect(parsed.data.driftSpeed).toBe(4.0);
      expect(parsed.data.holdDuration).toBe(0.6);
      expect(parsed.data.photos[0].url).toBe(defaults.photos[0].url);
      expect(parsed.data.photos[1].url).toBe('data:image/png;base64,AAA');
      expect(parsed.data.seed).toBe(1);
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

  it('tokenizes wishes into text and glowing icon clusters cleanly', () => {
    const wishes = parseLoveWishesList(defaults.wishesText);
    expect(wishes.length).toBe(15);

    const tokens = tokenizeWishText('Mãi mãi bên em 💍✨');
    expect(tokens.some((t) => t.kind === 'text' && t.value.includes('Mãi mãi bên em'))).toBe(true);
    expect(tokens.filter((t) => t.kind === 'icon').map((t) => t.value)).toEqual(['💍', '✨']);
  });

  it('produces deterministic layout with gather heart targets and bounded wrapY', () => {
    const wishes = parseLoveWishesList(defaults.wishesText);
    const layoutA = generateLoveUniverseLayout({
      wishes,
      photoUrls: ['p1', 'p2', 'p3', 'p4'],
      textCount: 135,
      photoCount: 12,
      heartCount: 34,
      seed: 80,
    });
    const layoutB = generateLoveUniverseLayout({
      wishes,
      photoUrls: ['p1', 'p2', 'p3', 'p4'],
      textCount: 135,
      photoCount: 12,
      heartCount: 34,
      seed: 80,
    });

    expect(layoutA.textItems.length).toBe(135);
    expect(layoutA.photoItems.length).toBe(12);
    expect(layoutA.heartItems.length).toBe(34);
    expect(layoutA.textItems[0].position).toEqual(layoutB.textItems[0].position);
    expect(layoutA.photoItems[0].position).toEqual(layoutB.photoItems[0].position);
    expect(layoutA.heartItems[0].gatherPosition.length).toBe(3);

    const wrapped = wrapY(layoutA.textItems[0].position[1], 4.5, layoutA.cloudHeight, layoutA.wrapBuffer);
    const halfSpan = layoutA.cloudHeight * 0.5 + layoutA.wrapBuffer;
    expect(wrapped).toBeGreaterThanOrEqual(-halfSpan);
    expect(wrapped).toBeLessThan(halfSpan);

    const [hx, hy] = evaluateSparkleHeartPoint(Math.PI / 2, 1.0);
    expect(Number.isFinite(hx)).toBe(true);
    expect(Number.isFinite(hy)).toBe(true);
    expect(hx).toBeGreaterThan(1.2);
  });
});
