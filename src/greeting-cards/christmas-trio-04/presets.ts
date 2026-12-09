import type { UnifiedCardConfig } from './config';

export interface GreetingCardPreset {
  id: string;
  name: string;
  description: string;
  config: Partial<UnifiedCardConfig>;
}

export const presets: GreetingCardPreset[] = [
  {
    id: 'led-north-pole-classic',
    name: 'Cây LED & Sách Bắc Cực (Nguyên bản)',
    description: 'Cây thông LED Ma trận 3D sắc nét, bưu thiếp Cây Thông Sách North Pole & Vũ trụ Ảnh 3D.',
    config: {
      theme: 'classic-holiday',
      headline: 'MERRY CHRISTMAS',
      subtitle: '2026',
      greetingTitle: 'Chào mùa đông dịu dàng,',
      recipientName: 'Người thương',
      senderName: 'North Pole Express',
      floatingWishes: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
      accentColor: '#dc2626',
      glowColor: '#4cc9ff',
      snowEnabled: true,
    },
  },
  {
    id: 'emerald-storybook',
    name: 'Trang Sách Cực Quang Xanh',
    description: 'Ánh sáng LED xanh ngọc cùng rừng thông Bắc Cực và album ảnh kỷ niệm rực rỡ.',
    config: {
      theme: 'aurora-emerald',
      headline: 'WINTER STORY',
      subtitle: 'NORTH POLE EDITION',
      greetingTitle: 'Gửi trang sách mùa đông,',
      floatingWishes: 'Bình an | Hạnh phúc | Winter Story',
      accentColor: '#10b981',
      glowColor: '#34d399',
    },
  },
  {
    id: 'frost-crystal-tree',
    name: 'Tháp LED Băng Giá Ánh Trăng',
    description: 'Cây thông LED xanh băng tuyết kết hợp bưu thiếp bạc và bầu trời tuyết lung linh.',
    config: {
      theme: 'frost-moonlight',
      headline: 'SILENT NIGHT',
      subtitle: 'FROST & STARLIGHT',
      greetingTitle: 'Đêm yên lành dưới trăng,',
      floatingWishes: 'An nhiên | Giấc mơ đẹp | Silent Night',
      accentColor: '#38bdf8',
      glowColor: '#bae6fd',
    },
  },
];
