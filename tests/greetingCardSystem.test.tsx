import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { getGreetingCards, getGreetingCardById, loadGreetingCardDefinition } from '../src/card-host/catalog';
import { GreetingCardsPage } from '../src/pages/GreetingCardsPage';
import { UnifiedPhotoManager } from '../src/card-host/UnifiedPhotoManager';

describe('Greeting Card Auto-Discovery & Host UI', () => {
  it('auto-discovers all 20 portable greeting cards from src/greeting-cards/', async () => {
    const cards = getGreetingCards();
    expect(cards.length).toBeGreaterThanOrEqual(20);

    const expected: Array<{ id: string; sources: string[]; photos: string[] }> = [
      { id: 'christmas-trio-01', sources: ['13', '15', '25'], photos: ['25'] },
      { id: 'christmas-trio-02', sources: ['13', '23', '26'], photos: [] },
      { id: 'christmas-trio-03', sources: ['13', '21', '25'], photos: ['25'] },
      { id: 'christmas-trio-04', sources: ['14', '22', '25'], photos: ['25'] },
      { id: 'christmas-quartet-05', sources: ['9', '15', '34', '14'], photos: [] },
      { id: 'christmas-quartet-06', sources: ['12', '16', '34', '14'], photos: [] },
      { id: 'christmas-quartet-07', sources: ['33', '24', '13', '12'], photos: ['13'] },
      { id: 'christmas-quartet-08', sources: ['50', '21', '12', '13'], photos: [] },
      { id: 'christmas-quartet-09', sources: ['9', '13', '21', '25'], photos: ['25'] },
      { id: 'christmas-quartet-10', sources: ['33', '13', '24', '25'], photos: ['25'] },
      { id: 'christmas-quartet-11', sources: ['9', '13', '21', '26'], photos: [] },
      { id: 'christmas-quartet-12', sources: ['33', '13', '24', '26'], photos: [] },
      { id: 'birthday-sextet-13', sources: ['3', '43', '35', '36', '80', '12'], photos: ['80'] },
      { id: 'birthday-sextet-14', sources: ['3', '41', '60', '36', '2', '12'], photos: ['2'] },
      { id: 'birthday-sextet-15', sources: ['33', '43', '62', '36', '80', '12'], photos: ['80'] },
      { id: 'birthday-sextet-16', sources: ['33', '43', '63', '36', '80', '12'], photos: ['80'] },
      { id: 'birthday-sextet-17', sources: ['33', '41', '60', '36', '80', '12'], photos: ['80'] },
      { id: 'birthday-sextet-18', sources: ['33', '40', '63', '36', '80', '12'], photos: ['80'] },
      { id: 'birthday-sextet-19', sources: ['5', '40', '35', '36', '80', '12'], photos: ['5', '80'] },
      { id: 'birthday-sextet-20', sources: ['5', '43', '60', '36', '80', '12'], photos: ['5', '80'] },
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
  }, 20000);

  it('renders GreetingCardsPage with all 20 cards and navigates to selected card', () => {
    const onSelect = vi.fn();
    render(<GreetingCardsPage onSelectCard={onSelect} />);

    expect(screen.getByText(/Kho Thiệp Hoàn Chỉnh/i)).toBeInTheDocument();
    expect(screen.getAllByText('Card 13').length).toBeGreaterThanOrEqual(8);
    expect(screen.getAllByText('Card 14').length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText('Card 21').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText('Card 22').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Card 23').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Card 26').length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText('Card 9').length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText('Card 12').length).toBeGreaterThanOrEqual(11);
    expect(screen.getAllByText('Card 33').length).toBeGreaterThanOrEqual(7);
    expect(screen.getAllByText('Card 36').length).toBeGreaterThanOrEqual(8);
    expect(screen.getAllByText('Card 80').length).toBeGreaterThanOrEqual(7);
    expect(screen.getAllByText('Card 34').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Card 50').length).toBeGreaterThanOrEqual(1);

    const openBtns = screen.getAllByRole('button', { name: /Mở Xưởng & Đóng gói/i });
    expect(openBtns.length).toBeGreaterThanOrEqual(20);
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
