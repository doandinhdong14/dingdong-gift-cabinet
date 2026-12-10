import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import manifest from '../manifest.json';
import { configCodec, defaults, resolveSynchronizedCards } from '../config';
import { presets } from '../presets';
import { GreetingCard, CARD_STAGES } from '../GreetingCard';

describe('christmas-quartet-07 (Card 33 + 24 + 13 + 12) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, exact 4-card order, and photoCards', () => {
    expect(manifest.id).toBe('christmas-quartet-07');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(["33","24","13","12"]);
    expect(manifest.photoCards).toEqual(["13"]);
    expect(CARD_STAGES.map((s) => s.sourceCard)).toEqual(["33","24","13","12"]);
  });

  it('validates defaults and all presets via configCodec', () => {
    expect(configCodec.parse(defaults).success).toBe(true);
    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }
  });

  it('synchronizes shared fields and respects per-card detailed edits', () => {
    const customPhotos = ['https://example.com/1.jpg', 'https://example.com/2.jpg'];
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'GIÁNG SINH AN LÀNH',
      subtitle: 'WINTER LIGHT',
      recipientName: 'LAN ANH',
      letterMessage: 'Chúc bạn Giáng sinh ấm áp!',
      photos: customPhotos,
      useFallbackIllustrations: false,
      
      theme: 'warm-cocoa-gold',
    });

    expect(synced.card12.occasionTheme).toBe('christmas');
    expect(synced.card12.heartText).toBe('LAN ANH');
    expect(synced.card13.titleText).toBe('GIÁNG SINH AN LÀNH');
    expect(synced.card13.floatingPhotosEnabled).toBe(true);
    expect(synced.card13.photos).toEqual(customPhotos);
    expect(synced.card24.recipientName).toBe('LAN ANH');
    expect(synced.card24.letterMessage).toBe('Chúc bạn Giáng sinh ấm áp!');
    expect(synced.card33.occasion).toBe('christmas');
    expect(synced.card33.headlineText).toBe('GIÁNG SINH AN LÀNH');
  });

  it('renders 4-stage navigation and switches stages cleanly', () => {
    const onStageChange = vi.fn();
    render(
      <GreetingCard
        initialStage="card-33"
        config={{ headline: 'DEMO THIỆP 7' }}
        onStageChange={onStageChange}
      />
    );

    expect(screen.getByText('4. Trái tim 3D')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: new RegExp('4\. Trái tim 3D', 'i') }));
    expect(onStageChange).toHaveBeenCalledWith('card-12');
  });
});
