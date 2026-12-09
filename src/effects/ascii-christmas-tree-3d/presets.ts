import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'classic-midnight',
    name: 'Đêm Giáng Sinh Cổ Điển (Gốc)',
    description: 'Chuẩn không khí video gốc: bầu trời đêm xanh thẫm, cây thông ASCII xanh ngọc, ruy-băng đỏ quấn vòng, sao vàng và 3 hộp quà 3D',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'tall-grand-pine',
    name: 'Cây Thông Khổng Lồ (Cao Nét)',
    description: 'Dáng thông cao vút 4.8m với 10 tầng lá dày dặn, mật độ 6000 ký tự sắc nét và 6 vòng ruy-băng',
    config: {
      ...defaults,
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
    id: 'frost-aurora-blue',
    name: 'Băng Giá Bắc Cực (Xanh Tuyết)',
    description: 'Sắc xanh băng giá pha ánh bạc lấp lánh giữa cơn mưa tuyết mùa đông',
    config: {
      ...defaults,
      asciiCharset: 'festive',
      foliageColor: '#0ea5e9',
      foliageHighlightColor: '#bae6fd',
      garlandColor: '#f43f5e',
      starColor: '#fef08a',
      backgroundColor: '#020817',
      snowCount: 750,
    },
  },
  {
    id: 'matrix-cyber-tree',
    name: 'Cây Thông Mã Code (0 / 1)',
    description: 'Dựng từ bộ ký tự lập trình 0, 1, {}, <> phát sáng neon xanh lá trên nền đêm sâu',
    config: {
      ...defaults,
      asciiCharset: 'code',
      foliageColor: '#22c55e',
      foliageHighlightColor: '#bbf7d0',
      garlandColor: '#ef4444',
      starColor: '#facc15',
      backgroundColor: '#020b12',
      subtitleText: 'COMPILED WITH WARMTH & STARLIGHT',
    },
  },
];
