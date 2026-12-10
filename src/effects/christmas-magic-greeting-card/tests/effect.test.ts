import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import manifest from '../manifest.json';
import { configCodec, defaults } from '../config';
import { presets } from '../presets';
import { Overlay } from '../Overlay';
import { tokenizeIntoWordGroups } from '../utils/textReveal';
import { validateManifest, type EffectRuntime } from '../../../effect-sdk';

const mockRuntime: EffectRuntime = {
  instanceId: 'test-instance',
  runId: 'run-1',
  quality: 'high',
  reducedMotion: false,
  isPaused: false,
  isVisible: true,
  viewport: { width: 1024, height: 768 },
  clock: { deltaSeconds: 0.016, elapsedSeconds: 0 },
  speed: 1,
};

describe('christmas-magic-greeting-card (Card 16) Package Tests', () => {
  it('validates manifest schema strictly', () => {
    const result = validateManifest(manifest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('christmas-magic-greeting-card');
      expect(result.data.name).toBe('Card 16');
      expect(result.data.kind).toBe('scene');
      expect(result.data.renderer).toBe('dom');
    }
  });

  it('validates defaults and clamps out-of-range inputs cleanly', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);
    if (parsedDefault.success) {
      expect(parsedDefault.data.headerText).toBe('Merry Christmas');
      expect(parsedDefault.data.treeDrawDuration).toBe(4.5);
      expect(parsedDefault.data.enableSantaSleigh).toBe(true);
      expect(parsedDefault.data.enableOrnaments).toBe(true);
    }

    const malformed = {
      treeDrawDuration: 99,
      backgroundColorTop: 'invalid',
      cardCoverColor: '12345',
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeDrawDuration).toBe(8.0);
      expect(parsed.data.backgroundColorTop).toBe(defaults.backgroundColorTop);
      expect(parsed.data.cardCoverColor).toBe(defaults.cardCoverColor);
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

  it('tokenizes Vietnamese text into word groups cleanly without splitting graphemes', () => {
    const { groups, totalGraphemes } = tokenizeIntoWordGroups('Giáng sinh\nấm áp');
    expect(totalGraphemes).toBe('Giáng sinh\nấm áp'.length);
    const words = groups.filter((g) => !g.isWhitespace).map((g) => g.chars.map((c) => c.text).join(''));
    expect(words).toEqual(['Giáng', 'sinh', 'ấm', 'áp']);
  });

  it('renders Overlay with new postcard/cover/letter images and gradual text reveal', () => {
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => null);
    try {
      const emit = vi.fn();
      const { container, rerender } = render(
        React.createElement(Overlay, {
          config: defaults,
          runtime: mockRuntime,
          media: {},
          emit,
        })
      );

      expect(screen.getByRole('heading', { name: defaults.headerText })).toBeInTheDocument();
      expect(screen.getByAltText('Bưu thiếp Giáng Sinh')).toBeInTheDocument();
      expect(container.querySelector('.cm16-santa-flight')).toBeInTheDocument();
      expect(container.querySelector('.cm16-root')?.classList.contains('is-paused')).toBe(false);

      // Click the postcard trigger to open the 3D greeting card
      const postcardBtn = screen.getByRole('button', { name: /Mở thiệp Giáng Sinh 3D/i });
      fireEvent.click(postcardBtn);

      expect(emit).toHaveBeenCalledWith({
        type: 'interaction',
        name: 'postcard-open-3d-book',
      });
      expect(screen.getByRole('dialog', { name: /Thiệp Giáng Sinh 3D/i })).toBeInTheDocument();
      expect(screen.getByAltText('Bìa thiệp Giáng Sinh')).toBeInTheDocument();
      expect(screen.getByAltText('Trang giấy thư Giáng Sinh')).toBeInTheDocument();

      // Open book immediately; letters start hidden and reveal gradually (not all shown at once)
      fireEvent.click(screen.getByRole('button', { name: /Mở trang trong/i }));
      expect(container.querySelectorAll('.cm16-char.is-hidden').length).toBeGreaterThan(0);

      // Reveal all button shows the entire letter cleanly
      fireEvent.click(screen.getByRole('button', { name: /Hiện hết chữ/i }));
      expect(container.querySelectorAll('.cm16-char.is-hidden').length).toBe(0);
      expect(screen.getByRole('button', { name: /Hiện chữ lại/i })).toBeInTheDocument();

      // Pause runtime propagates to root class
      rerender(
        React.createElement(Overlay, {
          config: defaults,
          runtime: { ...mockRuntime, isPaused: true },
          media: {},
          emit,
        })
      );
      expect(container.querySelector('.cm16-root')?.classList.contains('is-paused')).toBe(true);
    } finally {
      getContextSpy.mockRestore();
    }
  });
});
