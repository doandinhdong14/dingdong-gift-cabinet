import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'classic-name-midnight',
    name: 'Đêm Giáng Sinh Tên Ngọc Bích (Gốc)',
    description:
      'Bầu trời đêm sao tuyết rơi, cây thông 3D ghép từ tên xanh ngọc bích, dải tên xoắn đỏ quanh thân, sao vàng và 3 hộp quà 3D',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'tall-grand-name-pine',
    name: 'Cây Thông Khổng Lồ (Cao Nét)',
    description:
      'Dáng thông cao vút 4.8m với 10 tầng lá dày dặn, mật độ 6000 chữ sắc nét và 6 vòng tên xoắn đỏ',
    config: {
      ...defaults,
      personName: 'THẢO VY',
      treeHeight: 4.8,
      treeRadius: 1.75,
      tierCount: 10,
      glyphDensity: 6000,
      glyphSize: 1.0,
      garlandTurns: 6.0,
      ornamentDensity: 210,
    },
  },
  {
    id: 'frost-aurora-name',
    name: 'Băng Giá Bắc Cực (Xanh Tuyết)',
    description: 'Sắc xanh băng giá pha ánh bạc lấp lánh cùng dải tên đỏ hồng giữa cơn mưa tuyết mùa đông',
    config: {
      ...defaults,
      personName: 'LAN ANH',
      foliageColor: '#0ea5e9',
      foliageHighlightColor: '#bae6fd',
      garlandColor: '#f43f5e',
      starColor: '#fef08a',
      backgroundColor: '#020817',
      snowCount: 750,
    },
  },
  {
    id: 'emerald-ruby-warm',
    name: 'Thông Giáng Sinh Ấm Áp (Đỏ Ruby)',
    description: 'Tán thông xanh lá cổ điển kết hợp tên uốn lượn nổi bật với sắc đỏ ruby rực rỡ',
    config: {
      ...defaults,
      personName: 'HOÀNG NAM',
      foliageColor: '#16a34a',
      foliageHighlightColor: '#a7f3d0',
      garlandColor: '#ef4444',
      starColor: '#facc15',
      backgroundColor: '#041224',
      subtitleText: 'A SPECIAL NAME, SHINING IN 3D LIGHT',
    },
  },
];
