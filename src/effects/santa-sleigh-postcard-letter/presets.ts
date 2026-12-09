import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'santa-classic-express',
    name: 'Thư Từ Bàn Làm Việc Santa (Mặc định)',
    description: 'Bưu thiếp xe trượt tuyết Ông Già Noel mở ra bức thư chính thức từ Bắc Cực với ánh vàng dịu dàng',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'santa-romantic-eve',
    name: 'Đêm Giáng Sinh Ngọt Ngào',
    description: 'Lời chúc ấm áp dành tặng người thương trong đêm Noel tuyết rơi',
    config: {
      ...defaults,
      recipientName: 'Em yêu ❤️',
      senderName: 'Anh',
      greetingTitle: 'Gửi cô gái của anh,',
      letterMessage:
        'Giáng sinh năm nay trời có lạnh hơn một chút, nhưng chỉ cần nghĩ đến nụ cười của em là mọi thứ lại ấm áp lạ thường. Cảm ơn em đã luôn bên cạnh anh. Chúc em một mùa Noel thật bình yên và hạnh phúc! 🎄✨❤️',
      revealStyle: 'gold-spark',
      backdropColor: '#451218',
      accentColor: '#f59e0b',
      revealSpeed: 20,
    },
  },
  {
    id: 'santa-best-friend',
    name: 'Gửi Bạn Thân Mùa Lễ Hội',
    description: 'Nhịp chữ vui tươi, thân thương gửi bạn bè dịp Giáng Sinh & Năm Mới',
    config: {
      ...defaults,
      recipientName: 'Cậu bạn thân',
      senderName: 'Biệt đội Noel 🦌',
      greetingTitle: 'Này cậu ơi,',
      letterMessage:
        'Ông già Noel bảo năm nay cậu đã rất cố gắng rồi đấy! Chúc cậu một mùa Giáng Sinh thật nhiều niềm vui, quà ngập tràn và năm mới vạn sự như ý nhé. Giữ ấm và luôn rạng rỡ nha! 🎁⛄✨',
      revealSpeed: 26,
      backdropColor: '#2c1810',
    },
  },
  {
    id: 'santa-quick-opened',
    name: 'Mở Sẵn Đọc Thư Ngay',
    description: 'Vào thẳng giao diện lá thư Santa Claus để xem chữ chạy và chỉnh lời chúc',
    config: {
      ...defaults,
      autoStartOpened: true,
      revealSpeed: 28,
    },
  },
];
