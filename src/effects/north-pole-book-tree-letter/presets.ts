import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'mistletoe-book-tree-classic',
    name: 'Thư Tầm Gửi & Cây Thông Sách (Mặc định)',
    description: 'Bưu thiếp Bắc Cực mở ra giấy thư màu nước lá nhựa ruồi và rừng thông tuyết trắng',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'winter-poetry-edition',
    name: 'Thi Ca Mùa Đông',
    description: 'Lời chúc nhẹ nhàng như trang thơ mùa đông với ánh sương tuyết lấp lánh',
    config: {
      ...defaults,
      recipientName: 'Tri kỷ mùa đông',
      senderName: 'Kẻ mộng mơ',
      greetingTitle: 'Gửi những ngày tuyết nhẹ,',
      letterMessage:
        'Mong rằng mùa đông này của bạn luôn có một tách trà nóng trên tay, một cuốn sách hay bên gối, và một người luôn dịu dàng lắng nghe mọi câu chuyện nhỏ bé của bạn. Chúc Giáng Sinh thật an lành! 📖❄️🌿',
      revealStyle: 'emerald-shimmer',
      accentColor: '#16a34a',
      backdropColor: '#13241d',
      revealSpeed: 20,
    },
  },
  {
    id: 'warm-hearth-crimson',
    name: 'Sắc Đỏ Tầm Gửi Ấm Áp',
    description: 'Tông nền đỏ trầm ấm áp hòa quyện cùng nơ đỏ trên bưu thiếp cổ điển',
    config: {
      ...defaults,
      backdropColor: '#331517',
      accentColor: '#f59e0b',
      revealSpeed: 24,
    },
  },
  {
    id: 'quick-opened-preview',
    name: 'Mở Sẵn Đọc Nhanh',
    description: 'Mở sẵn lá thư màu nước để xem ngay hiệu ứng chạy chữ',
    config: {
      ...defaults,
      autoStartOpened: true,
      revealSpeed: 28,
    },
  },
];
