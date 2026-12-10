import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'vintage-rosewood-candle',
    name: 'Ánh Nến & Ruy Băng Hồng (Mặc định)',
    description: 'Phiếu vintage giấy xé & bánh kem đặt trên nền gỗ hồng ánh nến cánh hoa bay',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'antique-parchment-night',
    name: 'Giấy Cổ & Lửa Ấm',
    description: 'Nền nâu cổ điển ấm áp kết hợp ánh lửa nến vàng mật ong dịu nhẹ',
    config: {
      ...defaults,
      backdropColor: '#211712',
      accentColor: '#fbbf24',
      revealStyle: 'sparkle-pen',
      revealSpeed: 17,
    },
  },
  {
    id: 'sakura-dusk-romance',
    name: 'Hoàng Hôn Hoa Anh Đào',
    description: 'Sắc tím hồng lãng mạn làm nổi bật ruy băng hồng & hoa cúc trên thiệp',
    config: {
      ...defaults,
      backdropColor: '#2c1624',
      accentColor: '#f9a8d4',
      revealSpeed: 16,
    },
  },
  {
    id: 'gentle-ink-poem',
    name: 'Mực Cổ Điển Dịu Dàng',
    description: 'Chữ chạy chậm rãi từng nét mực trầm ấm đầy sâu lắng',
    config: {
      ...defaults,
      revealStyle: 'ink-fade',
      revealSpeed: 12,
      fontSize: 16,
    },
  },
];
