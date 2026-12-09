import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { buildAsciiTreeGeometry, evaluatePineRadius } from '../utils/treeGeometry';

describe('ascii-christmas-tree-3d (Card 13) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('ascii-christmas-tree-3d');
      expect(result.data.name).toBe('Card 13');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.manifestVersion).toBe(1);
    }
  });

  it('validates defaults and clamps out-of-range treeHeight and parameters cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.treeHeight).toBe(3.4);
      expect(parsedDefault.data.garlandEnabled).toBe(true);
      expect(parsedDefault.data.starEnabled).toBe(true);
      expect(parsedDefault.data.giftsEnabled).toBe(true);
    }

    const malformed = {
      treeHeight: 15.0, // clamp to 5.5
      treeRadius: 0.1,  // clamp to 0.8
      tierCount: 25,    // clamp to 12
      glyphDensity: 99999, // clamp to 8000
      foliageColor: 'bad-color',
      asciiCharset: 'unknown',
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(5.5);
      expect(parsed.data.treeRadius).toBe(0.8);
      expect(parsed.data.tierCount).toBe(12);
      expect(parsed.data.glyphDensity).toBe(8000);
      expect(parsed.data.foliageColor).toBe(defaults.foliageColor);
      expect(parsed.data.asciiCharset).toBe(defaults.asciiCharset);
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

  it('dynamically adjusts 3D tree geometry metrics when treeHeight changes', () => {
    const shortTree = buildAsciiTreeGeometry({ ...defaults, treeHeight: 2.0 });
    const tallTree = buildAsciiTreeGeometry({ ...defaults, treeHeight: 5.0 });

    expect(shortTree.count).toBeGreaterThan(1500);
    expect(tallTree.count).toBeGreaterThan(shortTree.count);
    expect(tallTree.metrics.starY - tallTree.metrics.baseY).toBeGreaterThan(
      shortTree.metrics.starY - shortTree.metrics.baseY
    );

    // Cone tapers toward tip
    const baseR = evaluatePineRadius(0.05, 0, defaults.treeRadius, defaults.tierCount);
    const tipR = evaluatePineRadius(0.95, 0, defaults.treeRadius, defaults.tierCount);
    expect(baseR).toBeGreaterThan(tipR * 4);

    // Includes all roles: 0=trunk, 1=foliage, 2=garland, 3=ornament, 4=star, 5=gift
    const uniqueRoles = new Set(Array.from(shortTree.roles));
    expect(uniqueRoles.has(0)).toBe(true);
    expect(uniqueRoles.has(1)).toBe(true);
    expect(uniqueRoles.has(2)).toBe(true);
    expect(uniqueRoles.has(3)).toBe(true);
    expect(uniqueRoles.has(4)).toBe(true);
    expect(uniqueRoles.has(5)).toBe(true);
  });
});
