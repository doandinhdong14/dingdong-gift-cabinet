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
import { buildLedTreeGeometry } from '../stages/card-14/utils/ledTreeGeometry';
import { tokenizeIntoWordGroups } from '../stages/card-22/utils/textReveal';
import { generateChristmasUniverseLayout } from '../stages/card-25/utils/terrainMath';
import { Card22Stage } from '../stages/card-22/Card22Stage';
import { GreetingCard } from '../GreetingCard';

describe('christmas-trio-04 (Card 14 + 22 + 25) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, sourceCards [14, 22, 25], and photoCards [25]', () => {
    expect(manifest.id).toBe('christmas-trio-04');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(['14', '22', '25']);
    expect(manifest.photoCards).toEqual(['25']);
  });

  it('validates defaults, presets, and clamps invalid config fields', () => {
    expect(configCodec.parse(defaults).success).toBe(true);
    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }

    const parsed = configCodec.parse({
      treeHeight: 12,
      photos: ['javascript:alert(1)', 'https://example.com/led-1.jpg'],
      accentColor: 'not-a-hex',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(5.6);
      expect(parsed.data.photos).toEqual(['https://example.com/led-1.jpg']);
      expect(parsed.data.accentColor).toBe(defaults.accentColor);
    }
  });

  it('synchronizes content & theme across Card 14, 22, and 25 while syncing photos strictly to Card 25', () => {
    const customPhotos = ['https://example.com/a.jpg', 'https://example.com/b.jpg'];
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'WINTER STORY',
      subtitle: 'LED EDITION',
      greetingTitle: 'Chào mùa đông,',
      recipientName: 'Mai',
      senderName: 'Bắc Cực',
      letterMessage: 'Chúc bạn Giáng Sinh ấm áp!',
      floatingWishes: 'Bình an | Rực rỡ',
      photos: customPhotos,
      useFallbackIllustrations: false,
      theme: 'frost-moonlight',
      accentColor: '#38bdf8',
      glowColor: '#bae6fd',
    });

    expect('photos' in synced.card14).toBe(false);
    expect('photos' in synced.card22).toBe(false);
    expect(synced.card25.photos).toEqual(customPhotos);

    expect(synced.card14.titleText).toBe('WINTER STORY');
    expect(synced.card14.subtitleText).toBe('LED EDITION');
    expect(synced.card22.recipientName).toBe('Mai');
    expect(synced.card22.senderName).toBe('Bắc Cực');
    expect(synced.card22.letterMessage).toBe('Chúc bạn Giáng Sinh ấm áp!');
    expect(synced.card25.wishes).toContain('WINTER STORY');
    expect(synced.card25.wishes).toContain('Bình an');
    expect(synced.card14.backgroundColor).toBe(THEME_PALETTES['frost-moonlight'].card14.backgroundColor);
    expect(synced.card22.backdropColor).toBe(THEME_PALETTES['frost-moonlight'].card22.backdropColor);
  });

  it('builds valid internal geometries for Card 14, Card 22 tokenizer, and Card 25 universe', () => {
    const synced = resolveSynchronizedCards({ ...defaults, photos: [] });
    expect(synced.card25.photos).toEqual(SHARED_WINTER_PLACEHOLDERS);

    const tree = buildLedTreeGeometry(synced.card14);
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

  it('renders Card 22 sealed/opened and switches stages cleanly', () => {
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
        <Card22Stage config={{ ...synced.card22, autoStartOpened: false }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.holdHintText)).toBeTruthy();

      rerender(
        <Card22Stage config={{ ...synced.card22, autoStartOpened: true }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.greetingTitle)).toBeTruthy();

      render(<GreetingCard config={{ initialStage: 'card-22', showStageNav: true }} />);
      fireEvent.click(screen.getByText('Cây LED 3D'));
      act(() => {
        vi.advanceTimersByTime(260);
      });
      expect(screen.getByText('Mở bưu thiếp cây thông sách (Card 22)')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
