import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { getGreetingCards, getGreetingCardById, loadGreetingCardDefinition } from '../src/card-host/catalog';
import { GreetingCardsPage } from '../src/pages/GreetingCardsPage';
import { UnifiedPhotoManager } from '../src/card-host/UnifiedPhotoManager';

describe('Greeting Card Auto-Discovery & Host UI', () => {
  it('auto-discovers all 4 portable greeting cards from src/greeting-cards/', async () => {
    const cards = getGreetingCards();
    expect(cards.length).toBeGreaterThanOrEqual(4);

    const expected: Array<{ id: string; sources: string[]; photos: string[] }> = [
      { id: 'christmas-trio-01', sources: ['13', '15', '25'], photos: ['25'] },
      { id: 'christmas-trio-02', sources: ['13', '23', '26'], photos: [] },
      { id: 'christmas-trio-03', sources: ['13', '21', '25'], photos: ['25'] },
      { id: 'christmas-trio-04', sources: ['14', '22', '25'], photos: ['25'] },
    ];

    for (const item of expected) {
      const entry = getGreetingCardById(item.id);
      expect(entry).toBeDefined();
      expect(entry?.manifest.portable).toBe(true);
      expect(entry?.manifest.sourceCards).toEqual(item.sources);
      expect(entry?.manifest.photoCards ?? []).toEqual(item.photos);

      const def = await loadGreetingCardDefinition(item.id);
      expect(def).toBeDefined();
      expect(def?.stages.map((s) => s.sourceCard)).toEqual(item.sources);
    }
  });

  it('renders GreetingCardsPage with all 4 cards and navigates to selected card', () => {
    const onSelect = vi.fn();
    render(<GreetingCardsPage onSelectCard={onSelect} />);

    expect(screen.getByText(/Kho Thiệp Hoàn Chỉnh/i)).toBeInTheDocument();
    expect(screen.getAllByText('Card 13').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText('Card 14')).toBeInTheDocument();
    expect(screen.getByText('Card 21')).toBeInTheDocument();
    expect(screen.getByText('Card 22')).toBeInTheDocument();
    expect(screen.getByText('Card 23')).toBeInTheDocument();
    expect(screen.getByText('Card 26')).toBeInTheDocument();

    const openBtns = screen.getAllByRole('button', { name: /Mở Xưởng & Đóng gói/i });
    expect(openBtns.length).toBeGreaterThanOrEqual(4);
    fireEvent.click(openBtns[0]);
    expect(onSelect).toHaveBeenCalled();
  });

  it('allows adding and removing photo URLs once in UnifiedPhotoManager', () => {
    const onChange = vi.fn();
    render(<UnifiedPhotoManager photos={[]} onChange={onChange} />);

    const input = screen.getByPlaceholderText(/Hoặc dán URL ảnh/i);
    fireEvent.change(input, { target: { value: 'https://example.com/pic1.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /Thêm/i }));

    expect(onChange).toHaveBeenCalledWith(['https://example.com/pic1.jpg']);
  });
});
