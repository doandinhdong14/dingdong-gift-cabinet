import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'pine-bauble-gnomes-classic',
    name: 'Quả Châu & Đèn Lồng Chú Lùn (Mặc định)',
    description: 'Bưu thiếp quả châu cành thông mở ra bức thư giấy kẻ dòng với ánh đèn lồng ấm áp',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'cozy-cabin-fireplace',
    name: 'Đêm Lửa Trại Ấm Áp',
    description: 'Nền nâu gỗ trầm kết hợp ánh nến bập bùng và lời chúc gia đình ấm áp',
    config: {
      ...defaults,
      recipientName: 'Gia đình thương yêu',
      senderName: 'Con của bố mẹ',
      greetingTitle: 'Gửi tổ ấm yêu thương,',
      letterMessage:
        'Cảm ơn cả nhà đã luôn là bến đỗ bình yên nhất sau mỗi ngày dài. Chúc gia đình mình một mùa Giáng Sinh thật ấm áp, mạnh khỏe và tràn đầy tiếng cười bên nhau! 🕯️🏡❤️',
      backdropColor: '#261712',
      accentColor: '#fb923c',
      revealSpeed: 20,
    },
  },
  {
    id: 'nordic-frost-forest',
    name: 'Rừng Thông Tuyết Bắc Âu',
    description: 'Tông xanh rừng thông sâu thẳm và ánh sáng vàng dịu nhẹ trên từng nét chữ',
    config: {
      ...defaults,
      backdropColor: '#0e201a',
      accentColor: '#fde047',
      revealStyle: 'glow-flow',
      revealSpeed: 24,
    },
  },
  {
    id: 'quick-opened-preview',
    name: 'Mở Sẵn Đọc Nhanh',
    description: 'Vào thẳng trang thư hai chú lùn thắp đèn lồng để xem ngay chữ chạy',
    config: {
      ...defaults,
      autoStartOpened: true,
      revealSpeed: 28,
    },
  },
];
