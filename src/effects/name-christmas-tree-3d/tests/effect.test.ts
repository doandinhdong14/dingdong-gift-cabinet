import { describe, it, expect } from 'vitest';
import manifest from '../manifest.json';
import { configCodec, defaults, normalizePersonName } from '../config';
import { presets } from '../presets';
import { validateManifest } from '../../../effect-sdk';
import { createNameStripTexture, estimateNameTileAspect } from '../utils/nameGlyphAtlas';
import { buildNameTreeGeometry, evaluatePineRadius } from '../utils/nameTreeGeometry';

describe('name-christmas-tree-3d (Card 34) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('name-christmas-tree-3d');
      expect(result.data.name).toBe('Card 34');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('r3f');
      expect(result.data.manifestVersion).toBe(1);
    }
  });

  it('validates defaults, normalizes personName, and clamps numeric parameters cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.personName).toBe('MINH ANH');
      expect(parsedDefault.data.treeHeight).toBe(3.4);
      expect(parsedDefault.data.garlandEnabled).toBe(true);
      expect(parsedDefault.data.starEnabled).toBe(true);
      expect(parsedDefault.data.giftsEnabled).toBe(true);
    }

    expect(normalizePersonName('   ')).toBe('MINH ANH');
    expect(normalizePersonName('  Thảo   Vy  ')).toBe('Thảo Vy');

    const malformed = {
      personName: '   ',
      treeHeight: 15.0,
      treeRadius: 0.1,
      tierCount: 25,
      glyphDensity: 99999,
      foliageColor: 'bad-color',
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.personName).toBe('MINH ANH');
      expect(parsed.data.treeHeight).toBe(5.5);
      expect(parsed.data.treeRadius).toBe(0.8);
      expect(parsed.data.tierCount).toBe(12);
      expect(parsed.data.glyphDensity).toBe(8000);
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

  it('creates proportional strip texture info strictly from typed personName', () => {
    const info = createNameStripTexture('Thảo Vy');
    expect(info.normalizedName).toBe('Thảo Vy');
    expect(info.tileAspect).toBeGreaterThanOrEqual(4.0);
    expect(estimateNameTileAspect('NGUYỄN THỊ MINH ANH')).toBe(8.0);
    info.texture.dispose();
  });

  it('generates 3D curved conical bands and red helical name ribbon dynamically with treeHeight', () => {
    const shortTree = buildNameTreeGeometry({ ...defaults, personName: 'LAN', treeHeight: 2.0 });
    const tallTree = buildNameTreeGeometry({ ...defaults, personName: 'LAN ANH', treeHeight: 5.0 });

    expect(shortTree.bands.vertexCount).toBeGreaterThan(1000);
    expect(tallTree.bands.vertexCount).toBeGreaterThan(shortTree.bands.vertexCount);
    expect(shortTree.garlandRibbon.vertexCount).toBeGreaterThan(200);
    expect(tallTree.metrics.starY - tallTree.metrics.baseY).toBeGreaterThan(
      shortTree.metrics.starY - shortTree.metrics.baseY
    );

    const baseR = evaluatePineRadius(0.05, 0, defaults.treeRadius, defaults.tierCount);
    const tipR = evaluatePineRadius(0.95, 0, defaults.treeRadius, defaults.tierCount);
    expect(baseR).toBeGreaterThan(tipR * 4);

    // Roles: 0=trunk, 1=outer foliage, 2=inner depth, 3=red spiral ribbon
    const bandRoles = new Set(Array.from(shortTree.bands.roles));
    expect(bandRoles.has(0)).toBe(true);
    expect(bandRoles.has(1)).toBe(true);
    expect(bandRoles.has(2)).toBe(true);
    const ribbonRoles = new Set(Array.from(shortTree.garlandRibbon.roles));
    expect(ribbonRoles.has(3)).toBe(true);

    expect(shortTree.ornaments.count).toBe(defaults.ornamentDensity);
    expect(shortTree.giftBoxes.length).toBe(3);
  });
});
