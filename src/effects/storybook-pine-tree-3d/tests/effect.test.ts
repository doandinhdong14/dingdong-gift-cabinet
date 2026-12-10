import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { validateManifest } from '../../../effect-sdk';
import {
  buildStorybookTreeData,
  createStorybookStarGeometry,
  evaluateSpruceEnvelope,
  getSnowHillHeight,
  HILL_CREST_Y,
} from '../utils/treeBuilder';

describe('Storybook Pine Tree 3D (Card 50) Package Tests', () => {
  it('validates manifest schema strictly as Card 50', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('storybook-pine-tree-3d');
      expect(result.data.name).toBe('Card 50');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.glow).toBe(true);
    }
  });

  it('validates defaults and clamps invalid config parameters cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.skyTopColor).toBe('#8fa9b1');
      expect(parsedDefault.data.snowHillColor).toBe('#f5f3ec');
      expect(parsedDefault.data.showCaption).toBe(false);
    }

    const malformed = {
      treeHeight: 20,
      treeWidth: 0.1,
      tierCount: 30,
      bulbCount: 999,
      foliageColor: 'invalid-color',
      skyTopColor: 'nope',
      snowCount: 5,
    };

    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(4.8);
      expect(parsed.data.treeWidth).toBe(0.85);
      expect(parsed.data.tierCount).toBe(12);
      expect(parsed.data.bulbCount).toBe(100);
      expect(parsed.data.foliageColor).toBe(defaults.foliageColor);
      expect(parsed.data.skyTopColor).toBe(defaults.skyTopColor);
      expect(parsed.data.snowCount).toBe(40);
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

  it('generates valid sculpted 3D pine tree, trunk, garland, bulbs, and star without NaN vertices', () => {
    const data = buildStorybookTreeData(defaults, 1.0);
    expect(data.metrics.starY).toBeGreaterThan(data.metrics.treeTipY);
    expect(data.metrics.trunkBottomY).toBeLessThan(HILL_CREST_Y);
    expect(data.bulbs.length).toBe(defaults.bulbCount);
    expect(data.garlandWireGeometry).not.toBeNull();

    const starGeo = createStorybookStarGeometry();
    const geosToVerify = [data.foliageGeometry, data.trunkGeometry, starGeo];
    if (data.garlandWireGeometry) geosToVerify.push(data.garlandWireGeometry);

    for (const geo of geosToVerify) {
      const pos = geo.getAttribute('position');
      expect(pos.count).toBeGreaterThan(10);
      for (let i = 0; i < pos.count; i++) {
        expect(Number.isFinite(pos.getX(i))).toBe(true);
        expect(Number.isFinite(pos.getY(i))).toBe(true);
        expect(Number.isFinite(pos.getZ(i))).toBe(true);
      }
      geo.dispose();
    }

    // Envelope tapers properly from bottom to top
    expect(evaluateSpruceEnvelope(0.05, defaults.treeWidth)).toBeGreaterThan(
      evaluateSpruceEnvelope(0.85, defaults.treeWidth) * 3
    );

    // Snow hill slopes gently downward away from center crest
    expect(getSnowHillHeight(0, 0)).toBeGreaterThan(getSnowHillHeight(4, 0));
  });

  it('uses soft winter background presentation settings', () => {
    expect(presentation.background?.color).toBe('#8fa9b1');
    expect(presentation.camera?.fov).toBe(42);
  });
});
