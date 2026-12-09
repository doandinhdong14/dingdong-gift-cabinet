import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import manifest from '../manifest.json';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  THEME_PALETTES,
} from '../config';
import { presets } from '../presets';
import { SHARED_WINTER_PLACEHOLDERS } from '../shared/placeholders';
import { buildAsciiTreeGeometry } from '../stages/card-13/utils/treeGeometry';
import { tokenizeIntoWordGroups } from '../stages/card-21/utils/textReveal';
import { generateChristmasUniverseLayout } from '../stages/card-25/utils/terrainMath';
import { Card21Stage } from '../stages/card-21/Card21Stage';
import { GreetingCard } from '../GreetingCard';

describe('christmas-trio-03 (Card 13 + 21 + 25) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, sourceCards [13, 21, 25], and photoCards [25]', () => {
    expect(manifest.id).toBe('christmas-trio-03');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(['13', '21', '25']);
    expect(manifest.photoCards).toEqual(['25']);
  });

  it('validates defaults, presets, and sanitizes malicious photo URLs', () => {
    expect(configCodec.parse(defaults).success).toBe(true);
    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }

    const parsed = configCodec.parse({
      treeHeight: 99,
      photos: ['javascript:alert(1)', 'https://example.com/p1.jpg', 'data:image/webp;base64,ABC'],
      accentColor: 'bad-color',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(5.0);
      expect(parsed.data.photos).toEqual([
        'https://example.com/p1.jpg',
        'data:image/webp;base64,ABC',
      ]);
      expect(parsed.data.accentColor).toBe(defaults.accentColor);
    }
  });

  it('synchronizes content & colors across 3 cards while syncing photos strictly to Card 25', () => {
    const customPhotos = ['https://example.com/santa-1.jpg', 'https://example.com/santa-2.jpg'];
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'SANTA EXPRESS',
      subtitle: 'NORTH POLE POSTCARD',
      greetingTitle: 'Gửi người thương,',
      recipientName: 'Hùng',
      senderName: 'Ông Già Noel',
      letterMessage: 'Giáng sinh thật bình an nhé!',
      floatingWishes: 'An khang | Hạnh phúc',
      photos: customPhotos,
      useFallbackIllustrations: false,
      theme: 'warm-cocoa-gold',
      accentColor: '#f59e0b',
      glowColor: '#fbbf24',
    });

    expect('photos' in synced.card13).toBe(false);
    expect('photos' in synced.card21).toBe(false);
    expect(synced.card25.photos).toEqual(customPhotos);

    expect(synced.card13.titleText).toBe('SANTA EXPRESS');
    expect(synced.card21.recipientName).toBe('Hùng');
    expect(synced.card21.senderName).toBe('Ông Già Noel');
    expect(synced.card21.letterMessage).toBe('Giáng sinh thật bình an nhé!');
    expect(synced.card25.wishes).toContain('SANTA EXPRESS');
    expect(synced.card25.wishes).toContain('An khang');
    expect(synced.card21.backdropColor).toBe(THEME_PALETTES['warm-cocoa-gold'].card21.backdropColor);
  });

  it('uses shared winter placeholders in Card 25 when photos array is empty', () => {
    const synced = resolveSynchronizedCards({ ...defaults, photos: [] });
    expect(synced.card25.photos).toEqual(SHARED_WINTER_PLACEHOLDERS);
    const tree = buildAsciiTreeGeometry(synced.card13);
    expect(tree.count).toBeGreaterThan(0);
    expect(tokenizeIntoWordGroups(defaults.letterMessage).totalGraphemes).toBeGreaterThan(10);
    const universe = generateChristmasUniverseLayout({
      wishes: synced.card25.wishes,
      photoUrls: synced.card25.photos,
      textCount: 24,
      photoCount: 12,
      seed: 42,
    });
    expect(universe.photoItems.length).toBe(12);
    expect(universe.textItems.length).toBe(24);
  });

  it('renders Card 21 sealed/opened and switches stages cleanly', () => {
    vi.useFakeTimers();
    try {
      const emit = vi.fn();
      const synced = resolveSynchronizedCards(defaults);
      const runtime = {
        instanceId: 'test',
        runId: '1',
        quality: 'high' as const,
        reducedMotion: false,
        isPaused: false,
        isVisible: true,
        speed: 1,
      };

      const { rerender } = render(
        <Card21Stage config={{ ...synced.card21, autoStartOpened: false }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.holdHintText)).toBeTruthy();

      rerender(
        <Card21Stage config={{ ...synced.card21, autoStartOpened: true }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.greetingTitle)).toBeTruthy();

      render(<GreetingCard config={{ initialStage: 'card-21', showStageNav: true }} />);
      fireEvent.click(screen.getByText('Cây Thông 3D'));
      act(() => {
        vi.advanceTimersByTime(260);
      });
      expect(screen.getByText('Mở bưu thiếp Santa (Card 21)')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
