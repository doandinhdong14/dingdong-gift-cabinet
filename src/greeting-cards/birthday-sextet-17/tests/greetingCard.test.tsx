import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import manifest from '../manifest.json';
import { configCodec, defaults, resolveSynchronizedCards } from '../config';
import { presets } from '../presets';
import { GreetingCard, CARD_STAGES } from '../GreetingCard';

describe('birthday-sextet-17 (Thiệp 17: 33 + 41 + 60 + 36 + 80 + 12) Portable Birthday Card Tests', () => {
  it('validates manifest metadata, exact 6-card order, and photoCards', () => {
    expect(manifest.id).toBe('birthday-sextet-17');
    expect(manifest.portable).toBe(true);
    expect(manifest.sourceCards).toEqual(["33","41","60","36","80","12"]);
    expect(manifest.photoCards).toEqual(["80"]);
    expect(CARD_STAGES.map((s) => s.sourceCard)).toEqual(["33","41","60","36","80","12"]);
  });

  it('validates defaults and all presets via configCodec', () => {
    expect(configCodec.parse(defaults).success).toBe(true);
    for (const preset of presets) {
      expect(configCodec.parse(preset.config).success).toBe(true);
    }
  });

  it('synchronizes shared photos, text, and per-card detailed edits', () => {
    const customPhotos = ['https://example.com/a.jpg', 'https://example.com/b.jpg'];
    const synced = resolveSynchronizedCards({
      ...defaults,
      headline: 'SINH NHẬT RỰC RỠ',
      recipientName: 'KHÁNH LINH',
      senderName: 'Đình Đông',
      age: 24,
      greetingTitle: 'Gửi Khánh Linh,',
      letterMessage: 'Chúc mừng sinh nhật tuổi mới thật rực rỡ!',
      floatingWishes: 'Sinh nhật vui vẻ | Tuổi mới bình an',
      photos: customPhotos,
    });

    expect(synced.card12.occasionTheme).toBe('birthday');
    expect(synced.card12.heartText).toBe('KHÁNH LINH');
    expect(synced.card41.greetingTitle).toBe('Gửi Khánh Linh,');
    expect(synced.card41.letterMessage).toBe('Chúc mừng sinh nhật tuổi mới thật rực rỡ!');
    expect(synced.card41.signatureText).toBe('Đình Đông');
    
    expect(synced.card80.photos).toEqual(customPhotos);
    expect(synced.card80.wishesText).toBe('Sinh nhật vui vẻ | Tuổi mới bình an');
    expect(synced.card33.theme).toBe('galaxy-dark');
    expect(synced.card33.occasion).toBe('birthday');
    expect(synced.card60.recipientName).toBe('KHÁNH LINH');
    expect(synced.card60.age).toBe(24);
  });

  it('renders 6-stage navigation and switches stages cleanly', () => {
    const onStageChange = vi.fn();
    render(
      <GreetingCard
        initialStage="card-33"
        config={{ headline: 'DEMO THIỆP 17' }}
        onStageChange={onStageChange}
      />
    );

    const lastTab = screen.getByRole('button', { name: /6\. Trái tim 3D/i });
    expect(lastTab).toBeInTheDocument();
    fireEvent.click(lastTab);
    expect(onStageChange).toHaveBeenCalledWith('card-12');
  });
});
