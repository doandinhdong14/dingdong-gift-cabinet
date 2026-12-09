import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'default',
    name: 'Đỏ Nhung Noel (Chuẩn Video)',
    description: 'Nút Start đỏ nhung, vẽ cây thông xoắn ốc vàng, chữ hạt Merry Christmas và vũ trụ lời chúc 3D.',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'direct-universe',
    name: 'Mở Thẳng Vũ Trụ Lời Chúc',
    description: 'Chạy tự động và mở nhanh vào không gian lời chúc 3D với mật độ dày rực rỡ.',
    config: {
      ...defaults,
      autoStart: true,
      introSpeed: 1.35,
      textCount: 72,
      ornamentCount: 28,
      glowIntensity: 0.9,
    },
  },
  {
    id: 'crisp-bold-ruby',
    name: 'Chữ Đậm Nét Rõ & Ấm Áp',
    description: 'Kiểu chữ đậm nét giống Card 25 trên nền đỏ rượu vang cùng tuyết vàng rơi nhẹ.',
    config: {
      ...defaults,
      fontStyle: 'bold',
      textScale: 1.12,
      glowColor: '#fde68a',
      glowIntensity: 0.85,
      backdropHighlightColor: '#9f1239',
      backdropColor: '#4c0519',
      snowCount: 210,
    },
  },
  {
    id: 'royal-burgundy-fast',
    name: 'Đêm Giáng Sinh Tốc Độ Nhanh',
    description: 'Hoạt cảnh vẽ cây thông và biến chữ nhanh, xoay mượt và nhiều vật trang trí 3D.',
    config: {
      ...defaults,
      introSpeed: 1.8,
      driftSpeed: 0.55,
      cloudSpinSpeed: 0.95,
      ornamentCount: 34,
      snowCount: 240,
    },
  },
];
