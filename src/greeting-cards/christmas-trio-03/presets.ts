import type { UnifiedCardConfig } from './config';

export interface GreetingCardPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<UnifiedCardConfig>;
}

export const presets: GreetingCardPreset[] = [
  {
    id: 'santa-postcard-classic',
    name: 'Bưu Thiếp Santa Cổ Điển (Nguyên bản)',
    description: 'Giữ trọn vẻ đẹp nguyên bản của Cây thông ASCII 3D, Bưu thiếp Santa & Vũ trụ Tuyết Kỷ Niệm.',
    config: {
      theme: 'classic-holiday',
      headline: 'MERRY CHRISTMAS',
      subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
      greetingTitle: 'Gửi người đặc biệt,',
      recipientName: 'Bạn thân mến',
      senderName: 'Santa Claus 🎅',
      floatingWishes: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
      accentColor: '#d97706',
      glowColor: '#4cc9ff',
      snowEnabled: true,
    },
  },
  {
    id: 'aurora-memories',
    name: 'Kỷ Niệm Cực Quang Xanh',
    description: 'Ánh sáng cực quang xanh ngọc phủ lên cả bưu thiếp Ông Già Noel và bầu trời ảnh kỷ niệm.',
    config: {
      theme: 'aurora-emerald',
      headline: 'WINTER MEMORIES',
      subtitle: 'UNDER THE NORTHERN LIGHTS',
      greetingTitle: 'Gửi kỷ niệm mùa đông,',
      floatingWishes: 'An yên | Hạnh phúc | Winter Memories',
      accentColor: '#10b981',
      glowColor: '#34d399',
    },
  },
  {
    id: 'cocoa-golden-letter',
    name: 'Thư Ấm Vàng Kim',
    description: 'Gam ca cao ấm nồng bên bếp lửa với những khung ảnh tỏa sáng vàng rực.',
    config: {
      theme: 'warm-cocoa-gold',
      headline: 'GOLDEN HOLIDAY',
      subtitle: 'WARMTH & GRATITUDE',
      greetingTitle: 'Thân gửi yêu thương,',
      floatingWishes: 'Ấm áp | Trọn vẹn | Golden Holiday',
      accentColor: '#f59e0b',
      glowColor: '#fbbf24',
    },
  },
];
