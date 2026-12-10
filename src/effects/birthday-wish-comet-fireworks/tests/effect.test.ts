import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { presentation } from '../presentation';
import { Overlay } from '../Overlay';
import { validateManifest, type EffectRuntime } from '../../../effect-sdk';
import {
  createSkySimulation,
  evaluateCometPosition,
  getPaletteSpec,
  spawnFireworkExplosion,
  stepSkySimulation,
} from '../engine/skyFireworksEngine';

function createMockRuntime(overrides: Partial<EffectRuntime> = {}): EffectRuntime {
  return {
    instanceId: 'test-inst-36',
    runId: 'run-1',
    quality: 'high',
    reducedMotion: false,
    isPaused: false,
    isVisible: true,
    viewport: { width: 420, height: 740 },
    clock: { deltaSeconds: 0.016, elapsedSeconds: 0 },
    speed: 1,
    ...overrides,
  };
}

describe('Birthday Wish Comet Fireworks (Card 36) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('birthday-wish-comet-fireworks');
      expect(result.data.name).toBe('Card 36');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
      expect(result.data.capabilities.interactive).toBe(true);
      expect(result.data.capabilities.completionEvent).toBe(true);
      expect(result.data.capabilities.glow).toBe(true);
    }
  });

  it('validates defaults with configCodec', () => {
    const parsed = configCodec.parse(defaults);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.language).toBe('vi');
      expect(parsed.data.eyebrowText).toBe('MỘT ĐIỀU ƯỚC');
      expect(parsed.data.wish1).toBe('Hạnh phúc hơn');
      expect(parsed.data.wish2).toBe('Trúng Vietlott');
      expect(parsed.data.wish3).toBe('Khỏe mạnh hơn');
      expect(parsed.data.wish4).toBe('Bình yên hơn');
      expect(parsed.data.cometDuration).toBeCloseTo(1.95, 2);
      expect(parsed.data.fireworkPalette).toBe('rose-gold');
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

  it('sanitizes malformed or out-of-range inputs cleanly', () => {
    const parsed = configCodec.parse({
      language: 'jp',
      mainTitle: '   ',
      wish1: '',
      cometDuration: 99,
      fireworkIntensity: 0.01,
      starDensity: 8,
      fireworkPalette: 'unknown-palette',
      roomBgColor: 'bad',
      nightSkyColor: '#123',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.language).toBe('vi');
      expect(parsed.data.mainTitle).toBe(defaults.mainTitle);
      expect(parsed.data.wish1).toBe(defaults.wish1);
      expect(parsed.data.cometDuration).toBe(3.6);
      expect(parsed.data.fireworkIntensity).toBe(0.5);
      expect(parsed.data.starDensity).toBe(1.5);
      expect(parsed.data.fireworkPalette).toBe('rose-gold');
      expect(parsed.data.roomBgColor).toBe(defaults.roomBgColor);
      expect(parsed.data.nightSkyColor).toBe(defaults.nightSkyColor);
    }
  });

  it('computes smooth comet curve from wish tag start to night sky apex', () => {
    const start = evaluateCometPosition(120, 480, 210, 160, 420, 0);
    const mid = evaluateCometPosition(120, 480, 210, 160, 420, 0.5);
    const end = evaluateCometPosition(120, 480, 210, 160, 420, 1);

    expect(start.x).toBeCloseTo(120, 1);
    expect(start.y).toBeCloseTo(480, 1);
    expect(mid.y).toBeLessThan(start.y);
    expect(mid.y).toBeGreaterThan(end.y);
    expect(end.x).toBeCloseTo(210, 1);
    expect(end.y).toBeCloseTo(160, 1);
  });

  it('spawns fireworks & steps simulation cleanly without NaN values', () => {
    const sim = createSkySimulation(420, 740, 1.0, 'high');
    const palette = getPaletteSpec('rose-gold');
    expect(sim.stars.length).toBeGreaterThan(50);

    spawnFireworkExplosion(sim, 210, 180, palette, 1.25, 'high', 1, true);
    expect(sim.sparks.length).toBeGreaterThan(60);
    expect(sim.shockwaves.length).toBe(2);

    for (let i = 0; i < 30; i++) {
      stepSkySimulation(sim, 0.03, {
        phase: 'fireworks',
        cometStartX: 120,
        cometStartY: 480,
        cometApexX: 210,
        cometApexY: 180,
        cometProgress: 1,
        palette,
        fireworkIntensity: 1.25,
        quality: 'high',
        reducedMotion: false,
      });
    }

    for (const p of sim.sparks) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    }
  });

  it('renders 4 wish tags, switches VN/EN language, and emits wish-selected on click', () => {
    const getCtxSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(null);

    try {
      const emit = vi.fn();
      render(
        React.createElement(Overlay, {
          config: defaults,
          runtime: createMockRuntime(),
          media: {},
          emit,
        })
      );

      expect(screen.getByText('MỘT ĐIỀU ƯỚC')).toBeInTheDocument();
      expect(screen.getByText('Hạnh phúc hơn')).toBeInTheDocument();
      expect(screen.getByText('Trúng Vietlott')).toBeInTheDocument();
      expect(screen.getByText('Khỏe mạnh hơn')).toBeInTheDocument();
      expect(screen.getByText('Bình yên hơn')).toBeInTheDocument();

      // Switch language VN -> EN
      const langBtn = screen.getByRole('button', { name: /Chuyển ngôn ngữ Việt \/ Anh/i });
      fireEvent.click(langBtn);
      expect(screen.getByText('A BIRTHDAY WISH')).toBeInTheDocument();
      expect(screen.getByText('More Happiness')).toBeInTheDocument();

      // Select a wish tag
      const wishBtn = screen.getByRole('button', { name: /Chọn điều ước: More Happiness/i });
      fireEvent.click(wishBtn);

      expect(emit).toHaveBeenCalledWith({
        type: 'interaction',
        name: 'wish-selected',
        payload: { wishIndex: 0, wishText: 'More Happiness' },
      });
    } finally {
      getCtxSpy.mockRestore();
    }
  });

  it('provides valid presentation config', () => {
    expect(presentation.background?.color).toBe('#1b0a10');
    expect(presentation.glow?.enabled).toBe(true);
  });
});
