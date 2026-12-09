import type { UnifiedCardConfig } from './config';

export interface GreetingCardPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<UnifiedCardConfig>;
}

export const presets: GreetingCardPreset[] = [
  {
    id: 'gnome-velvet-classic',
    name: 'Chú Lùn & Đỏ Nhung (Nguyên bản)',
    description: 'Giữ nguyên sắc màu nguyên bản của Card 13, Card 23 & Vũ trụ Đỏ Nhung Card 26.',
    config: {
      theme: 'classic-holiday',
      headline: 'MERRY CHRISTMAS',
      subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
      greetingTitle: 'Gửi đêm đông ấm áp,',
      recipientName: 'Bạn hiền',
      senderName: 'Hai chú lùn Noel',
      floatingWishes: 'Giáng sinh an lành | Giáng sinh vui vẻ | Merry Christmas',
      accentColor: '#f59e0b',
      glowColor: '#ffd6dd',
      snowEnabled: true,
      soundEnabled: true,
    },
  },
  {
    id: 'aurora-pine-lantern',
    name: 'Rừng Thông Cực Quang',
    description: 'Sắc ngọc lục bảo huyền ảo đồng bộ từ cây thông ASCII đến đèn lồng chú lùn và lời chúc 3D.',
    config: {
      theme: 'aurora-emerald',
      headline: 'NORTH POLE MAGIC',
      subtitle: 'AURORA LIGHTS & WARM WISHES',
      greetingTitle: 'Giữa đêm cực quang,',
      recipientName: 'Người bạn quý',
      senderName: 'Bắc Cực Quang',
      floatingWishes: 'An yên mỗi ngày | Giáng sinh diệu kỳ | North Pole Magic',
      accentColor: '#34d399',
      glowColor: '#6ee7b7',
      snowEnabled: true,
    },
  },
  {
    id: 'cocoa-golden-eve',
    name: 'Đêm Vàng Lò Sưởi',
    description: 'Tông ca cao & ánh vàng kim ấm áp cho những lời chúc Giáng Sinh ngọt ngào.',
    config: {
      theme: 'warm-cocoa-gold',
      headline: 'WARM CHRISTMAS',
      subtitle: 'GOLDEN LIGHT BY THE FIRESIDE',
      greetingTitle: 'Thân gửi đêm an lành,',
      recipientName: 'Gia đình thương mến',
      senderName: 'Trái tim ấm áp',
      floatingWishes: 'Ấm áp bên nhau | Giáng sinh hạnh phúc | Golden Christmas',
      accentColor: '#fbbf24',
      glowColor: '#fde68a',
      snowEnabled: true,
    },
  },
];
