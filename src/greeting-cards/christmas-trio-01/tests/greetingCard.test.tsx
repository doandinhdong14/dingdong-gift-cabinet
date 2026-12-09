import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
import { tokenizeIntoWordGroups } from '../stages/card-15/utils/textReveal';
import { generateChristmasUniverseLayout } from '../stages/card-25/utils/terrainMath';
import { Card15Stage } from '../stages/card-15/Card15Stage';
import { GreetingCard } from '../GreetingCard';

describe('christmas-trio-01 (Card 13 + 15 + 25) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, sourceCards [13, 15, 25], and photoCards [25]', () => {
    expect(manifest.id).toBe('christmas-trio-01');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(['13', '15', '25']);
    expect(manifest.photoCards).toEqual(['25']);
  });

  it('validates defaults, all presets, and clamps malformed config fields', () => {
    const parsedDefault = configCodec.parse(defaults);
    expect(parsedDefault.success).toBe(true);

    for (const preset of presets) {
      const res = configCodec.parse(preset.config);
      expect(res.success).toBe(true);
    }

    const malformed = {
      treeHeight: 99,
      snowIntensity: 10,
      accentColor: 'bad-color',
      photos: ['javascript:alert(1)', 'https://example.com/photo1.jpg', 'data:image/png;base64,AAA'],
    };
    const parsed = configCodec.parse(malformed);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(5.0);
      expect(parsed.data.snowIntensity).toBe(1.6);
      expect(parsed.data.accentColor).toBe(defaults.accentColor);
      expect(parsed.data.photos).toEqual([
        'https://example.com/photo1.jpg',
        'data:image/png;base64,AAA',
      ]);
    }
  });

  it('synchronizes content and theme across all 3 cards while syncing photos strictly to photo-capable Card 25', () => {
    const customPhotos = ['https://example.com/a.jpg', 'https://example.com/b.jpg'];
    const singleEditConfig = {
      ...defaults,
      headline: 'GIÁNG SINH NGỌT NGÀO',
      subtitle: 'KỶ NIỆM CỦA HAI ĐỨA',
      letterMessage: 'Chúc bạn mùa đông thật ấm áp!',
      floatingWishes: 'An lành | Hạnh phúc',
      photos: customPhotos,
      useFallbackIllustrations: false,
      theme: 'warm-cocoa-gold' as const,
      accentColor: '#be123c',
      glowColor: '#fbbf24',
      snowEnabled: true,
      snowIntensity: 1.4,
    };

    const synced = resolveSynchronizedCards(singleEditConfig);

    // Photos only injected into Card 25 (which originally has photos), never forced into Card 13 or 15
    expect(synced.syncedPhotos).toEqual(customPhotos);
    expect(synced.card25.photos).toEqual(customPhotos);
    expect('photos' in synced.card13).toBe(false);
    expect('photos' in synced.card15).toBe(false);

    // Content synchronized across Card 13, Card 15, and Card 25
    expect(synced.card13.titleText).toBe('GIÁNG SINH NGỌT NGÀO');
    expect(synced.card13.subtitleText).toBe('KỶ NIỆM CỦA HAI ĐỨA');
    expect(synced.card15.greetingTitle).toBe('GIÁNG SINH NGỌT NGÀO');
    expect(synced.card15.letterMessage).toBe('Chúc bạn mùa đông thật ấm áp!');
    expect(synced.card25.wishes).toContain('GIÁNG SINH NGỌT NGÀO');
    expect(synced.card25.wishes).toContain('An lành');

    // Theme & colors synchronized across all 3 cards
    expect(synced.card13.backgroundColor).toBe(THEME_PALETTES['warm-cocoa-gold'].card13.backgroundColor);
    expect(synced.card13.garlandColor).toBe('#be123c');
    expect(synced.card15.plaidColor).toBe(THEME_PALETTES['warm-cocoa-gold'].card15.plaidColor);
    expect(synced.card15.waxSealColor).toBe('#be123c');
    expect(synced.card25.glowColor).toBe('#fbbf24');
    expect(synced.card25.skyColor).toBe(THEME_PALETTES['warm-cocoa-gold'].card25.skyColor);
  });

  it('uses shared winter placeholders in Card 25 when no custom photos are set', () => {
    const synced = resolveSynchronizedCards({ ...defaults, photos: [] });
    expect(synced.syncedPhotos).toEqual(SHARED_WINTER_PLACEHOLDERS);
    expect(synced.card25.photos).toEqual(SHARED_WINTER_PLACEHOLDERS);
  });

  it('builds Card 13 geometry, Card 15 grapheme tokens, and Card 25 universe layout cleanly', () => {
    const synced = resolveSynchronizedCards(defaults);
    const tree = buildAsciiTreeGeometry(synced.card13);
    expect(tree.count).toBeGreaterThan(2000);

    const tokenized = tokenizeIntoWordGroups('🎄 Chúc bạn Giáng sinh vui vẻ!');
    expect(tokenized.totalGraphemes).toBeGreaterThan(10);

    const universe = generateChristmasUniverseLayout({
      wishes: synced.card25.wishes,
      photoUrls: synced.card25.photos,
      textCount: 40,
      photoCount: 8,
      seed: 42,
    });
    expect(universe.textItems.length).toBe(40);
    expect(universe.photoItems.length).toBe(8);
  });

  it('renders original Card 15 Stage faithfully without extra invented photo elements', () => {
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'MERRY XMAS 2026',
      letterMessage: 'Gửi ngàn lời chúc ấm áp nhất!',
      letterAutoOpened: true,
    });

    const emit = vi.fn();
    render(
      <Card15Stage
        config={synced.card15}
        runtime={{
          instanceId: 'test',
          runId: 'run1',
          quality: 'high',
          reducedMotion: false,
          isPaused: false,
          isVisible: true,
          speed: 1,
        }}
        emit={emit}
      />
    );

    expect(screen.getByText('MERRY XMAS 2026')).toBeInTheDocument();
    expect(screen.queryByAltText(/Kỷ niệm/i)).not.toBeInTheDocument();
  });

  it('renders GreetingCard stage navigation and switches cleanly across stages', () => {
    const onStageChange = vi.fn();
    render(
      <GreetingCard
        initialStage="card-15"
        config={{
          headline: 'DEMO THIỆP',
        }}
        onStageChange={onStageChange}
      />
    );

    expect(screen.getByText('1. Cây thông 3D')).toBeInTheDocument();
    expect(screen.getByText('2. Bức thư sáp đỏ')).toBeInTheDocument();
    expect(screen.getByText('3. Vũ trụ tuyết')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /3\. Vũ trụ tuyết/i }));
    expect(onStageChange).toHaveBeenCalledWith('card-25');
  });
});
