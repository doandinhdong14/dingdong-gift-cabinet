import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'honey-caramel-starlight',
    name: 'Đêm Sao Caramel Ngọt Ngào (Mặc định)',
    description: 'Phiếu gấu thỏ dễ thương trên nền nâu caramel lấp lánh sao & tim pastel',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'strawberry-milk-pastel',
    name: 'Sữa Dâu Pastel Dịu Êm',
    description: 'Nền hồng dâu trầm ngọt ngào làm nổi bật chú gấu & thỏ bánh kem',
    config: {
      ...defaults,
      backdropColor: '#331c24',
      accentColor: '#f9a8d4',
      revealStyle: 'glow-flow',
      revealSpeed: 17,
    },
  },
  {
    id: 'matcha-cream-cozy',
    name: 'Kem Matcha Ấm Áp',
    description: 'Tông xanh trà sữa dịu mắt kết hợp ánh sao vàng mật ong nhẹ nhàng',
    config: {
      ...defaults,
      backdropColor: '#1b2920',
      accentColor: '#fde047',
      revealSpeed: 15,
    },
  },
  {
    id: 'playful-fast-story',
    name: 'Chữ Chạy Rộn Ràng',
    description: 'Nhịp chữ xuất hiện nhanh hơn với tia sáng lấp lánh ở đầu chữ',
    config: {
      ...defaults,
      revealStyle: 'sparkle-pen',
      revealSpeed: 26,
    },
  },
];
