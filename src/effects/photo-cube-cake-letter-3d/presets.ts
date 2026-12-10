import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'blush-ruby-classic',
    name: 'Hồng Phấn Đỏ Ruby (Chuẩn video)',
    description: 'Bảng màu hồng phấn kem, chữ Happy Birthday đỏ ruby mũ kim tuyến và thư giấy xé đỏ đô.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'sweet-strawberry-milk',
    name: 'Sữa Dâu Ngọt Ngào',
    description: 'Tông hồng dâu sữa tươi sáng, dịu dàng và ngọt ngào.',
    config: {
      ...defaults,
      backdropCenterColor: '#fff9fb',
      backdropEdgeColor: '#ffd4e3',
      introTextColor: '#b52b55',
      headlineColor: '#d94c76',
      letterFrameColor: '#7a1938',
      letterPaperColor: '#fff8ef',
      buntingColorA: '#ff6f99',
      buntingColorB: '#ffb3ca',
    },
  },
  {
    id: 'peach-champagne-warm',
    name: 'Đào Mật & Vàng Champagne',
    description: 'Tông đào ấm cổ điển kết hợp sắc vàng champagne ấm áp.',
    config: {
      ...defaults,
      backdropCenterColor: '#fff8f2',
      backdropEdgeColor: '#fad7be',
      introTextColor: '#8d2f24',
      headlineColor: '#c24d3a',
      letterFrameColor: '#5d2118',
      letterPaperColor: '#fbf1df',
      buntingColorA: '#eb7b62',
      buntingColorB: '#f7b39d',
      cutSlashColor: '#ffe07d',
    },
  },
  {
    id: 'lavender-rose-dream',
    name: 'Oải Hương Hồng Mơ Mộng',
    description: 'Biến thể pastel tím hồng mơ mộng cho không khí sinh nhật lãng mạn.',
    config: {
      ...defaults,
      backdropCenterColor: '#fcf8ff',
      backdropEdgeColor: '#ecd2f8',
      introTextColor: '#722668',
      headlineColor: '#9b3c8b',
      letterFrameColor: '#481645',
      letterPaperColor: '#faf2fa',
      buntingColorA: '#c46eb5',
      buntingColorB: '#e3a6d8',
    },
  },
];
