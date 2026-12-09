import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';
import {
  createBalloonGeometry,
  createBeveledCakeTierGeometry,
  createCakeStandGeometry,
  createCurvedConfettiGeometry,
  createGlassDomeGeometry,
  createIcingDripGeometry,
} from '../utils/cakeGeometries';

describe('Birthday Cake Dome 3D (Card 30) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('birthday-cake-dome-3d');
      expect(result.data.name).toBe('Card 30');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
      expect(result.data.capabilities.glow).toBe(true);
    }
  });

  it('validates defaults with configCodec', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.headlinePrefix).toBe('Happy');
      expect(parsed.data.headlineAccent).toBe('Birthday!');
      expect(parsed.data.confettiDensity).toBe(340);
      expect(parsed.data.balloonCount).toBe(6);
      expect(parsed.data.showGlassDome).toBe(true);
    }
  });

  it('validates all presets with configCodec', () => {
    expect(presets.length).toBeGreaterThanOrEqual(3);
    for (const preset of presets) {
      const parsed = configCodec.parse(preset.config);
      expect(parsed.success).toBe(true);
      expect(preset.name).toBeTruthy();
    }
  });

  it('sanitizes out-of-bounds config parameters gracefully', () => {
    const parsed = configCodec.parse({
      confettiDensity: 9999,
      balloonCount: -4,
      animationSpeed: 10,
      autoRotateSpeed: -1,
      backgroundColor: 'not-a-color',
      headlinePrefix: '   ',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.confettiDensity).toBe(520);
      expect(parsed.data.balloonCount).toBe(0);
      expect(parsed.data.animationSpeed).toBe(2.0);
      expect(parsed.data.autoRotateSpeed).toBe(0);
      expect(parsed.data.backgroundColor).toBe(defaults.backgroundColor);
      expect(parsed.data.headlinePrefix).toBe(defaults.headlinePrefix);
    }
  });

  it('builds valid 3D procedural geometries without NaN vertices', () => {
    const geos = [
      createCakeStandGeometry(),
      createGlassDomeGeometry(),
      createBeveledCakeTierGeometry(0.88, 0.34),
      createIcingDripGeometry(0.878, 0.105, 14, 30),
      createBalloonGeometry(),
      createCurvedConfettiGeometry(),
    ];

    for (const geo of geos) {
      const pos = geo.getAttribute('position');
      expect(pos.count).toBeGreaterThan(0);
      for (let i = 0; i < pos.count; i++) {
        expect(Number.isFinite(pos.getX(i))).toBe(true);
        expect(Number.isFinite(pos.getY(i))).toBe(true);
        expect(Number.isFinite(pos.getZ(i))).toBe(true);
      }
      geo.dispose();
    }
  });

  it('has valid presentation config', () => {
    expect(presentation.camera?.fov).toBe(40);
    expect(presentation.background?.color).toBe('#FCF8F2');
  });
});
