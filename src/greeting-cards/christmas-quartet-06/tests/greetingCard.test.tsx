import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import manifest from '../manifest.json';
import { configCodec, defaults, resolveSynchronizedCards } from '../config';
import { presets } from '../presets';
import { GreetingCard, CARD_STAGES } from '../GreetingCard';

describe('christmas-quartet-06 (Card 12 + 16 + 34 + 14) Portable Greeting Card Tests', () => {
  it('validates manifest metadata, exact 4-card order, and photoCards', () => {
    expect(manifest.id).toBe('christmas-quartet-06');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(["12","16","34","14"]);
    expect(manifest.photoCards).toEqual([]);
    expect(CARD_STAGES.map((s) => s.sourceCard)).toEqual(["12","16","34","14"]);
  });

  it('validates defaults and all presets via configCodec', () => {
    expect(configCodec.parse(defaults).success).toBe(true);
    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }
  });

  it('synchronizes shared fields and respects per-card detailed edits', () => {
    
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'GIÁNG SINH AN LÀNH',
      subtitle: 'WINTER LIGHT',
      recipientName: 'LAN ANH',
      letterMessage: 'Chúc bạn Giáng sinh ấm áp!',
      
      
      theme: 'warm-cocoa-gold',
    });

    expect(synced.card12.occasionTheme).toBe('christmas');
    expect(synced.card12.heartText).toBe('LAN ANH');
    expect(synced.card14.titleText).toBe('GIÁNG SINH AN LÀNH');
    expect(synced.card16.headerText).toBe('GIÁNG SINH AN LÀNH');
    expect(synced.card16.insideMessage).toBe('Chúc bạn Giáng sinh ấm áp!');
    expect(synced.card34.personName).toBe('LAN ANH');
    expect(synced.card34.titleText).toBe('GIÁNG SINH AN LÀNH');
  });

  it('renders 4-stage navigation and switches stages cleanly', () => {
    const onStageChange = vi.fn();
    render(
      <GreetingCard
        initialStage="card-12"
        config={{ headline: 'DEMO THIỆP 6' }}
        onStageChange={onStageChange}
      />
    );

    expect(screen.getByText('4. Cây thông LED')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: new RegExp('4\. Cây thông LED', 'i') }));
    expect(onStageChange).toHaveBeenCalledWith('card-14');
  });
});
