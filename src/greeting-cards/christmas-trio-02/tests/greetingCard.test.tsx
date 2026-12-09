import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import manifest from '../manifest.json';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  THEME_PALETTES,
  splitDotWords,
} from '../config';
import { presets } from '../presets';
import { buildAsciiTreeGeometry } from '../stages/card-13/utils/treeGeometry';
import { tokenizeIntoWordGroups } from '../stages/card-23/utils/textReveal';
import { buildTextDotMatrix, generateWishLayout } from '../stages/card-26/utils/textDotMatrix';
import { Card23Stage } from '../stages/card-23/Card23Stage';
import { GreetingCard } from '../GreetingCard';

describe('christmas-trio-02 (Card 13 + 23 + 26) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, sourceCards [13, 23, 26], and empty photoCards', () => {
    expect(manifest.id).toBe('christmas-trio-02');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(['13', '23', '26']);
    expect(manifest.photoCards).toEqual([]);
  });

  it('validates defaults, all presets, and clamps malformed config fields', () => {
    expect(configCodec.parse(defaults).success).toBe(true);

    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }

    const parsed = configCodec.parse({
      treeHeight: 99,
      snowIntensity: 10,
      textRevealSpeed: 500,
      accentColor: 'bad-color',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.treeHeight).toBe(5.0);
      expect(parsed.data.snowIntensity).toBe(1.6);
      expect(parsed.data.textRevealSpeed).toBe(55);
      expect(parsed.data.accentColor).toBe(defaults.accentColor);
    }
  });

  it('synchronizes content and colors across Card 13, 23, and 26 without inventing photos', () => {
    const singleEditConfig = {
      ...defaults,
      headline: 'GIANG SINH AN LANH',
      subtitle: 'DEM DONG AM AP',
      greetingTitle: 'Gửi người thương,',
      recipientName: 'Minh',
      senderName: 'Lan',
      letterMessage: 'Chúc bạn Giáng Sinh an yên!',
      floatingWishes: 'An lành | Hạnh phúc',
      theme: 'aurora-emerald' as const,
      accentColor: '#10b981',
      glowColor: '#6ee7b7',
      snowEnabled: true,
      snowIntensity: 1.3,
    };

    const synced = resolveSynchronizedCards(singleEditConfig);

    expect('photos' in synced.card13).toBe(false);
    expect('photos' in synced.card23).toBe(false);
    expect('photos' in synced.card26).toBe(false);

    expect(synced.card13.titleText).toBe('GIANG SINH AN LANH');
    expect(synced.card13.subtitleText).toBe('DEM DONG AM AP');
    expect(synced.card23.greetingTitle).toBe('Gửi người thương,');
    expect(synced.card23.recipientName).toBe('Minh');
    expect(synced.card23.senderName).toBe('Lan');
    expect(synced.card23.letterMessage).toBe('Chúc bạn Giáng Sinh an yên!');
    expect(synced.card26.wishesText).toContain('GIANG SINH AN LANH');
    expect(synced.card26.wishesText).toContain('An lành');
    expect(splitDotWords('GIANG SINH AN LANH')).toEqual(['Giang Sinh', 'An Lanh']);

    expect(synced.card13.backgroundColor).toBe(THEME_PALETTES['aurora-emerald'].card13.backgroundColor);
    expect(synced.card23.backdropColor).toBe(THEME_PALETTES['aurora-emerald'].card23.backdropColor);
    expect(synced.card26.backdropColor).toBe(THEME_PALETTES['aurora-emerald'].card26.backdropColor);
  });

  it('builds valid internal geometries for Card 13, Card 23 tokenizer, and Card 26 dot matrix', () => {
    const synced = resolveSynchronizedCards(defaults);
    const tree = buildAsciiTreeGeometry(synced.card13);
    expect(tree.positions.length).toBeGreaterThan(0);

    const tokenized = tokenizeIntoWordGroups('Chúc Giáng Sinh\nan lành!');
    expect(tokenized.totalGraphemes).toBeGreaterThan(0);

    const dots = buildTextDotMatrix('Merry', 600, 6.2);
    expect(dots.count).toBeGreaterThan(20);
    const wishLayout = generateWishLayout(36, 3, 26);
    expect(wishLayout.length).toBe(36);
  });

  it('renders Card 23 original gnome postcard sealed & opened and switches stages in GreetingCard', () => {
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
        <Card23Stage config={{ ...synced.card23, autoStartOpened: false }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.holdHintText)).toBeTruthy();

      rerender(
        <Card23Stage config={{ ...synced.card23, autoStartOpened: true }} runtime={runtime} emit={emit} />
      );
      expect(screen.getByText(defaults.greetingTitle)).toBeTruthy();

      render(<GreetingCard config={{ initialStage: 'card-23', showStageNav: true }} />);
      expect(screen.getByRole('navigation')).toBeTruthy();
      fireEvent.click(screen.getByText('Cây Thông 3D'));
      act(() => {
        vi.advanceTimersByTime(260);
      });
      expect(screen.getByText('Mở bưu thiếp hai chú lùn (Card 23)')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
