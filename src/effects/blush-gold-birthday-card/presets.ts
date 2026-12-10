import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'blush-champagne-glam',
    name: 'Hồng Phấn & Vàng Champagne (Mặc định)',
    description: 'Phiếu bóng bay hồng phấn đặt trên nền nhung hồng & kim tuyến champagne lấp lánh',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'rose-velvet-evening',
    name: 'Nhung Hồng Đêm Tiệc',
    description: 'Sắc tím mận sâu lắng hòa quyện cùng bokeh hồng đào dịu ngọt',
    config: {
      ...defaults,
      backdropColor: '#200c18',
      accentColor: '#fda4af',
      revealStyle: 'glow-flow',
      revealSpeed: 18,
    },
  },
  {
    id: 'ivory-pearl-dream',
    name: 'Ngọc Trai & Hoa Hồng',
    description: 'Tông nâu hồng cổ điển ấm áp kết hợp ánh vàng ngọc trai nhẹ nhàng',
    config: {
      ...defaults,
      backdropColor: '#2e1f27',
      accentColor: '#fde68a',
      revealSpeed: 15,
    },
  },
  {
    id: 'sparkle-celebration',
    name: 'Lời Chúc Lấp Lánh Nhanh',
    description: 'Nhịp chữ chạy rộn ràng hơn với ánh sao champagne ở đầu nét viết',
    config: {
      ...defaults,
      revealStyle: 'sparkle-pen',
      revealSpeed: 28,
    },
  },
];
