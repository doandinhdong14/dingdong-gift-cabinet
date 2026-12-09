import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'clockwork-vintage-classic',
    name: 'Đồng Hồ Cổ & Cây Thông Air Mail (Mặc định)',
    description: 'Bưu thiếp cây thông cổ điển mở ra giấy thư đồng hồ bánh răng & đèn lồng ấm áp',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'midnight-new-year-eve',
    name: 'Khoảnh Khắc Giao Thừa',
    description: 'Lời chúc trang trọng, sâu lắng cho thời khắc chuyển giao năm mới',
    config: {
      ...defaults,
      recipientName: 'Người đồng hành',
      senderName: 'Năm cũ & Năm mới',
      greetingTitle: 'Trước thềm năm mới,',
      letterMessage:
        'Cảm ơn mọi kỷ niệm đã qua, dù rực rỡ hay lặng lẽ. Chúc bạn bước sang năm mới với thật nhiều sức khỏe, bình an trong tâm hồn và giữ mãi ngọn lửa ấm áp bên trong mình! 🕰️✨🥂',
      backdropColor: '#1b141a',
      accentColor: '#fbbf24',
      revealSpeed: 20,
    },
  },
  {
    id: 'emerald-pine-parchment',
    name: 'Giấy Cổ Rừng Thông Trầm',
    description: 'Tông nền xanh thông cổ kết hợp mực nâu sẫm và ánh vàng đồng cổ',
    config: {
      ...defaults,
      backdropColor: '#13241d',
      accentColor: '#f59e0b',
      revealSpeed: 24,
    },
  },
  {
    id: 'quick-opened-preview',
    name: 'Mở Sẵn Đọc Nhanh',
    description: 'Mở thẳng lá thư đồng hồ cổ để xem ngay chữ hiện ra từ từ',
    config: {
      ...defaults,
      autoStartOpened: true,
      revealSpeed: 28,
    },
  },
];
