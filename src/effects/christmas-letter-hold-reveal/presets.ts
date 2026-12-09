import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'classic-gingham-scrapbook',
    name: 'Thư Caro Đỏ Cổ Điển (Gốc)',
    description: 'Đúng chuẩn ảnh mẫu: nền caro đỏ ấm, viền ren kem, vòng nguyệt quế, 3 chiếc tất Giáng Sinh và nơ caro buộc góc dưới',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'pine-forest-warmth',
    name: 'Rừng Thông Ấm Áp',
    description: 'Phối nền kẻ caro xanh thông trầm cùng giấy thư kem ấm và lời chúc ngọt ngào',
    config: {
      ...defaults,
      plaidColor: '#2d5a42',
      waxSealColor: '#b91c1c',
      paperColor: '#f3ead8',
      revealSpeed: 20,
    },
  },
  {
    id: 'romantic-cocoa-letter',
    name: 'Thư Ca Cao Lãng Mạn',
    description: 'Tông nâu ca cao ấm áp cùng lời chúc dành cho người thương mùa đông',
    config: {
      ...defaults,
      greetingTitle: 'Merry Christmas, My Love',
      letterMessage:
        '🎄 ❤️ Giáng sinh này không cần điều gì quá lớn lao, chỉ mong mỗi ngày trôi qua của bạn đều ngập tràn tiếng cười, hơi ấm và sự bình yên. Cảm ơn bạn đã luôn dịu dàng với thế giới và với mình. Merry Christmas! 🎁 ✨',
      plaidColor: '#6d3b2e',
      waxSealColor: '#9f1239',
      revealSpeed: 24,
    },
  },
  {
    id: 'quick-preview-opened',
    name: 'Mở Sẵn Đọc Nhanh',
    description: 'Vào thẳng giao diện bức thư mở sẵn với chữ hiện ra mượt mà',
    config: {
      ...defaults,
      autoStartOpened: true,
      revealSpeed: 28,
    },
  },
];
