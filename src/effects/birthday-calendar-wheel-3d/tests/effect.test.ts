import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import {
  computeDrumSpinState,
  createArrow3DGeometry,
  createBalloonLatheGeometry,
  generateConfettiParticles,
  generateOrbitWishLayout,
  generateSparkleField,
  getVisibleDrumSlots,
  wrapDay,
} from '../utils/wheelMath';

describe('Card 31: birthday-calendar-wheel-3d', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('birthday-calendar-wheel-3d');
      expect(result.data.name).toBe('Card 31');
      expect(result.data.status).toBe('review');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
    }
  });

  it('validates defaults and clamps invalid config fields', () => {
    const ok = configCodec.parse(defaults);
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.targetDay).toBe(17);
      expect(ok.data.monthLabel).toBe('Tháng 7');
      expect(ok.data.headlineText).toBe('Happy Birthday');
    }

    const clamped = configCodec.parse({
      targetDay: 99,
      spinDuration: 0.1,
      spinSteps: 200,
      backdropColor: 'not-hex',
      monthLabel: '   ',
      sparkleCount: 999,
      confettiCount: -5,
    });
    expect(clamped.success).toBe(true);
    if (clamped.success) {
      expect(clamped.data.targetDay).toBe(31);
      expect(clamped.data.spinDuration).toBe(1.0);
      expect(clamped.data.spinSteps).toBe(48);
      expect(clamped.data.backdropColor).toBe(defaults.backdropColor);
      expect(clamped.data.monthLabel).toBe(defaults.monthLabel);
      expect(clamped.data.sparkleCount).toBe(320);
      expect(clamped.data.confettiCount).toBe(0);
    }
  });

  it('validates all presets against configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(4);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name.trim().length).toBeGreaterThan(0);
    }
  });

  it('wraps calendar days cleanly between 1 and 31', () => {
    expect(wrapDay(1)).toBe(1);
    expect(wrapDay(31)).toBe(31);
    expect(wrapDay(32)).toBe(1);
    expect(wrapDay(0)).toBe(31);
    expect(wrapDay(-1)).toBe(30);
  });

  it('computes drum spin deceleration and locks cleanly onto targetDay', () => {
    const idle = computeDrumSpinState(0, 2.5, 17, 18, false);
    expect(idle.isLocked).toBe(false);
    expect(idle.continuousDay).toBe(-1);

    const mid = computeDrumSpinState(1.2, 2.5, 17, 18, true);
    expect(mid.isLocked).toBe(false);
    expect(mid.progress).toBeGreaterThan(0.4);
    expect(mid.progress).toBeLessThan(1);

    const locked = computeDrumSpinState(2.9, 2.5, 17, 18, true);
    expect(locked.isLocked).toBe(true);
    expect(locked.continuousDay).toBe(17);
    expect(locked.lockElapsed).toBeCloseTo(0.4, 5);
  });

  it('positions visible drum slots with previous day above and next day below', () => {
    const slots = getVisibleDrumSlots(17, 17, true);
    const day16 = slots.find((s) => s.day === 16);
    const day17 = slots.find((s) => s.day === 17);
    const day18 = slots.find((s) => s.day === 18);

    expect(day16).toBeDefined();
    expect(day17).toBeDefined();
    expect(day18).toBeDefined();
    expect(day17?.isFocus).toBe(true);
    expect(day17?.y).toBeCloseTo(0, 5);
    expect((day16?.y ?? 0) > 0).toBe(true);
    expect((day18?.y ?? 0) < 0).toBe(true);
  });

  it('builds deterministic particle fields, wish layout, and 3D geometries', () => {
    const s1 = generateSparkleField(80, 31, '#f7cf78', '#ff9ebb');
    const s2 = generateSparkleField(80, 31, '#f7cf78', '#ff9ebb');
    expect(s1.positions).toEqual(s2.positions);
    expect(s1.positions.length).toBe(80 * 3);

    const confetti = generateConfettiParticles(60, 31);
    expect(confetti.length).toBe(60);

    const wishes = generateOrbitWishLayout('Wish A | Wish B | Wish C', 31);
    expect(wishes.length).toBe(3);

    const balloonGeo = createBalloonLatheGeometry(24);
    expect(balloonGeo.attributes.position.count).toBeGreaterThan(100);
    balloonGeo.dispose();

    const arrowGeo = createArrow3DGeometry();
    expect(arrowGeo.attributes.position.count).toBeGreaterThan(30);
    arrowGeo.dispose();
  });
});
