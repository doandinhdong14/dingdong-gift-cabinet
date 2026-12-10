import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { controls } from '../controls';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';
import {
  buildTornPaperClipPath,
  computeSequentialTypewriter,
  isValidCakeSlash,
} from '../utils/card70Math';

describe('Photo Cube Cake Letter 3D (Card 70) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('photo-cube-cake-letter-3d');
      expect(result.data.name).toBe('Card 70');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults and 9 default photos', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.introTitle).toBe('Happy birthday bé iu');
      expect(parsed.data.cutsRequired).toBe(3);
      expect(parsed.data.photos.length).toBe(9);
    }
  });

  it('sanitizes out-of-range config fields cleanly', () => {
    const parsed = configCodec.parse({
      introTitle: '   ',
      typingSpeed: 999,
      cutsRequired: 99,
      headlineColor: 'not-a-hex',
      photos: [{ id: 'custom-1', url: '/my-photo.jpg' }],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.introTitle).toBe(defaults.introTitle);
      expect(parsed.data.typingSpeed).toBe(60);
      expect(parsed.data.cutsRequired).toBe(5);
      expect(parsed.data.headlineColor).toBe(defaults.headlineColor);
      expect(parsed.data.photos).toHaveLength(1);
      expect(parsed.data.photos[0].url).toBe('/my-photo.jpg');
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
    }
  });

  it('exposes controls and presentation config', () => {
    expect(controls.introTitle?.type).toBe('text');
    expect(controls.photos?.type).toBe('repeater');
    expect(presentation.background?.color).toBe('#fde8ea');
  });

  it('computes torn paper polygon, slash detection, and sequential typewriter safely', () => {
    const clip = buildTornPaperClipPath(70);
    expect(clip.startsWith('polygon(')).toBe(true);

    const cakeRect = { left: 240, right: 760, top: 200, bottom: 700 };
    expect(isValidCakeSlash(300, 300, 600, 620, cakeRect)).toBe(true);
    expect(isValidCakeSlash(300, 300, 310, 308, cakeRect)).toBe(false);
    expect(isValidCakeSlash(10, 10, 80, 80, cakeRect)).toBe(false);

    const step1 = computeSequentialTypewriter('Happy birthday', 'Em yêu của anh.', 0.5, 24);
    expect(step1.titleVisible.length).toBeGreaterThan(0);
    expect(step1.bodyVisible).toBe('');
    expect(step1.finished).toBe(false);

    const stepDone = computeSequentialTypewriter('Happy birthday', 'Em yêu của anh.', 5.0, 24);
    expect(stepDone.titleVisible).toBe('Happy birthday');
    expect(stepDone.bodyVisible).toBe('Em yêu của anh.');
    expect(stepDone.finished).toBe(true);
  });
});
