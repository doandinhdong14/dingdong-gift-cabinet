import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults, resolveOccasion } from '../config';
import { CARD_THEMES, VALID_CARD_THEMES } from '../themes';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import {
  computeWheelRollState,
  generateQuietSparkles,
  getVisibleWheelRows,
  splitHeadlineLines,
  wrapDay,
} from '../utils/wheelMath';

describe('Card 33 - Mở đầu: celebration-date-wheel-3d', () => {
  it('validates manifest schema strictly with dom renderer and opening label', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('celebration-date-wheel-3d');
      expect(result.data.name).toBe('Card 33 - Mở đầu');
      expect(result.data.status).toBe('review');
      expect(result.data.renderer).toBe('dom');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults and clamps invalid config fields', () => {
    const ok = configCodec.parse(defaults);
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.theme).toBe('galaxy-dark');
      expect(ok.data.chapterLabel).toBe('MỞ ĐẦU');
      expect(ok.data.targetDay).toBe(17);
      expect(ok.data.monthLabel).toBe('Tháng 7');
      expect(ok.data.headlineText).toBe('Happy Birthday');
      expect(ok.data.fontStyle).toBe('calligraphy');
      expect(ok.data.occasion).toBe('auto');
      expect(ok.data.useCustomColors).toBe(false);
      expect(ok.data.sparkleCount).toBe(10);
    }

    const clamped = configCodec.parse({
      theme: 'non-existent-theme',
      chapterLabel: '  Chương 1  ',
      targetDay: 99,
      spinDuration: 0.1,
      spinSteps: 200,
      backdropColor: 'invalid-hex',
      goldColor: '#12',
      monthLabel: '   ',
      fontStyle: 'unknown-font',
      occasion: 'unknown-occasion',
      glowStrength: 4.5,
      sparkleCount: 999,
    });
    expect(clamped.success).toBe(true);
    if (clamped.success) {
      expect(clamped.data.theme).toBe(defaults.theme);
      expect(clamped.data.chapterLabel).toBe('Chương 1');
      expect(clamped.data.targetDay).toBe(31);
      expect(clamped.data.spinDuration).toBe(0.8);
      expect(clamped.data.spinSteps).toBe(40);
      expect(clamped.data.backdropColor).toBe(defaults.backdropColor);
      expect(clamped.data.goldColor).toBe(defaults.goldColor);
      expect(clamped.data.monthLabel).toBe(defaults.monthLabel);
      expect(clamped.data.fontStyle).toBe(defaults.fontStyle);
      expect(clamped.data.occasion).toBe(defaults.occasion);
      expect(clamped.data.glowStrength).toBe(1.0);
      expect(clamped.data.sparkleCount).toBe(20);
    }
  });

  it('defines all four themed palettes (cute-white, galaxy-dark, romantic-pink, dreamy-purple)', () => {
    expect(VALID_CARD_THEMES).toEqual([
      'cute-white',
      'galaxy-dark',
      'romantic-pink',
      'dreamy-purple',
    ]);
    for (const themeId of VALID_CARD_THEMES) {
      const palette = CARD_THEMES[themeId];
      expect(palette).toBeDefined();
      expect(palette.backdropColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(palette.goldColor).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('validates all multi-theme and multi-occasion presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(8);
    const themesCovered = new Set<string>();
    const occasionsCovered = new Set<string>();

    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name.trim().length).toBeGreaterThan(0);
      if (parsed.success) {
        themesCovered.add(parsed.data.theme);
        occasionsCovered.add(
          resolveOccasion(parsed.data.occasion, parsed.data.headlineText, parsed.data.monthLabel)
        );
      }
    }

    expect(themesCovered).toEqual(
      new Set(['cute-white', 'galaxy-dark', 'romantic-pink', 'dreamy-purple'])
    );
    expect(occasionsCovered.has('birthday')).toBe(true);
    expect(occasionsCovered.has('christmas')).toBe(true);
    expect(occasionsCovered.has('valentine')).toBe(true);
    expect(occasionsCovered.has('new-year')).toBe(true);
  });

  it('resolves occasions automatically from greeting text or explicit selection', () => {
    expect(resolveOccasion('auto', 'Happy Birthday', 'Tháng 7')).toBe('birthday');
    expect(resolveOccasion('auto', 'Merry Christmas', 'Tháng 12')).toBe('christmas');
    expect(resolveOccasion('auto', 'Giáng Sinh An Lành', 'Dec')).toBe('christmas');
    expect(resolveOccasion('auto', 'Happy New Year', 'Tháng 1')).toBe('new-year');
    expect(resolveOccasion('auto', 'Happy Valentine', 'Tháng 2')).toBe('valentine');
    expect(resolveOccasion('auto', 'Chúc Mừng Ngày Đặc Biệt', 'Tháng 5')).toBe('celebration');
    expect(resolveOccasion('christmas', 'Happy Birthday', 'Tháng 7')).toBe('christmas');
  });

  it('splits multi-word headlines into visually balanced lines', () => {
    expect(splitHeadlineLines('Happy Birthday')).toEqual(['Happy', 'Birthday']);
    expect(splitHeadlineLines('Merry Christmas')).toEqual(['Merry', 'Christmas']);
    expect(splitHeadlineLines('Chúc Mừng Sinh Nhật')).toEqual(['Chúc Mừng', 'Sinh Nhật']);
    expect(splitHeadlineLines('Celebration')).toEqual(['Celebration']);
  });

  it('wraps calendar days cleanly between 1 and 31', () => {
    expect(wrapDay(1)).toBe(1);
    expect(wrapDay(31)).toBe(31);
    expect(wrapDay(32)).toBe(1);
    expect(wrapDay(0)).toBe(31);
  });

  it('computes smooth 2D wheel roll and locks cleanly onto targetDay', () => {
    const idle = computeWheelRollState(0, 2.2, 25, 16, false);
    expect(idle.isLocked).toBe(false);
    expect(idle.continuousDay).toBe(9);

    const mid = computeWheelRollState(1.1, 2.2, 25, 16, true);
    expect(mid.isLocked).toBe(false);
    expect(mid.progress).toBeCloseTo(0.5, 5);

    const locked = computeWheelRollState(2.6, 2.2, 25, 16, true);
    expect(locked.isLocked).toBe(true);
    expect(locked.continuousDay).toBe(25);
    expect(locked.lockElapsed).toBeCloseTo(0.4, 5);
  });

  it('positions visible rows vertically with previous day above and next day below', () => {
    const rows = getVisibleWheelRows(17, 17, true);
    const day16 = rows.find((r) => r.day === 16);
    const day17 = rows.find((r) => r.day === 17);
    const day18 = rows.find((r) => r.day === 18);

    expect(day16).toBeDefined();
    expect(day17).toBeDefined();
    expect(day18).toBeDefined();
    expect(day17?.isFocus).toBe(true);
    expect(day17?.yPx).toBeCloseTo(0, 5);
    expect((day16?.yPx ?? 0) < 0).toBe(true);
    expect((day18?.yPx ?? 0) > 0).toBe(true);
  });

  it('generates quiet deterministic sparkles within capped range', () => {
    const s1 = generateQuietSparkles(8, 33);
    const s2 = generateQuietSparkles(8, 33);
    expect(s1).toEqual(s2);
    expect(s1.length).toBe(8);
  });
});
