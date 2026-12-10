import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'boho-amber-sunset',
    name: 'Hoàng Hôn Hổ Phách Boho (Mặc định)',
    description: 'Phiếu sinh nhật lá monstera đặt trên nền nâu hổ phách ấm áp & bokeh vàng nắng',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'sage-botanical-morning',
    name: 'Rừng Nhiệt Đới Sương Mai',
    description: 'Nền xanh lục bảo trầm sang trọng làm nổi bật sắc giấy kem Boho',
    config: {
      ...defaults,
      backdropColor: '#13241d',
      accentColor: '#86efac',
      titleColor: '#2d4f3e',
      revealSpeed: 18,
    },
  },
  {
    id: 'terracotta-warm-glow',
    name: 'Đất Nung Nắng Chiều',
    description: 'Ánh hoàng hôn đất nung rực rỡ với ngòi bút lấp lánh nhẹ nhàng',
    config: {
      ...defaults,
      backdropColor: '#2e1611',
      accentColor: '#fbbf24',
      revealStyle: 'sparkle-pen',
      revealSpeed: 16,
    },
  },
  {
    id: 'gentle-poetry-slow',
    name: 'Thơ Chậm Dịu Dàng',
    description: 'Chữ chạy chậm rãi từng nét mực cổ điển đầy cảm xúc',
    config: {
      ...defaults,
      revealStyle: 'ink-fade',
      revealSpeed: 11,
      fontSize: 16,
    },
  },
];
