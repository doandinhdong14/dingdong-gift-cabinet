import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { buildLedTreeGeometry, evaluateTallPineRadius } from '../utils/ledTreeGeometry';

describe('led-matrix-christmas-tree-3d (Card 14) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('led-matrix-christmas-tree-3d');
      expect(result.data.name).toBe('Card 14');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
    }
  });

  it('validates defaults with tall treeHeight (4.6m) and clamps out-of-range inputs', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.treeHeight).toBe(4.6);
      expect(parsedDefault.data.ledShape).toBe('square');
      expect(parsedDefault.data.ribbonEnabled).toBe(true);
      expect(parsedDefault.data.giftsEnabled).toBe(true);
    }

    const malformed = {
      treeHeight: 20.0,
      treeRadius: 0.2,
      tierCount: 30,
      pixelDensity: 99999,
      ledShape: 'hexagon',
      foliageColor: 'invalid',
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(6.2);
      expect(parsed.data.treeRadius).toBe(0.9);
      expect(parsed.data.tierCount).toBe(14);
      expect(parsed.data.pixelDensity).toBe(9000);
      expect(parsed.data.ledShape).toBe('square');
      expect(parsed.data.foliageColor).toBe(defaults.foliageColor);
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

  it('builds tall 3D LED tree geometry with all 7 roles including falling gifts & floor grid', () => {
    const shortTree = buildLedTreeGeometry({ ...defaults, treeHeight: 2.5 });
    const tallTree = buildLedTreeGeometry({ ...defaults, treeHeight: 5.8 });

    expect(tallTree.metrics.starY - tallTree.metrics.baseY).toBeGreaterThan(
      shortTree.metrics.starY - shortTree.metrics.baseY
    );

    const baseR = evaluateTallPineRadius(0.05, 0, defaults.treeRadius, defaults.tierCount);
    const tipR = evaluateTallPineRadius(0.95, 0, defaults.treeRadius, defaults.tierCount);
    expect(baseR).toBeGreaterThan(tipR * 4);

    const uniqueRoles = new Set(Array.from(tallTree.roles));
    for (let role = 0; role <= 6; role++) {
      expect(uniqueRoles.has(role)).toBe(true);
    }
  });
});
