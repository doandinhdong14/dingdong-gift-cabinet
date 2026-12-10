import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'storybook-winter-classic',
    name: 'Tranh Mùa Đông Dịu Dàng (Như Ảnh)',
    description: 'Bầu trời xanh xám dịu, đồi tuyết trắng kem, cây thông mềm mại và dây đèn vàng ấm',
    isDefault: true,
    config: {
      ...defaults,
    },
  },
  {
    id: 'pastel-dawn-snow',
    name: 'Bình Minh Sương Tuyết Hồng Phấn',
    description: 'Nền trời sương sớm pha sắc hồng phấn nhẹ nhàng với ánh đèn ngọc trai ấm áp',
    config: {
      ...defaults,
      skyTopColor: '#9fb2c2',
      skyHorizonColor: '#decbd2',
      snowHillColor: '#f7f3ee',
      foliageColor: '#2d5243',
      foliageHighlightColor: '#4c7561',
      lightColor: '#fff2be',
      starColor: '#ffeba0',
      lightGlow: 1.05,
    },
  },
  {
    id: 'twilight-candlelight',
    name: 'Chiều Tà Ấm Áp Ánh Nến',
    description: 'Bầu trời hoàng hôn xanh lam đậm hơn làm nổi bật vệt sáng vàng rực rỡ của dây đèn',
    config: {
      ...defaults,
      skyTopColor: '#465d70',
      skyHorizonColor: '#768d9e',
      snowHillColor: '#eaecef',
      foliageColor: '#234435',
      foliageHighlightColor: '#39614c',
      lightColor: '#ffe682',
      starColor: '#ffe16e',
      lightGlow: 1.35,
      snowCount: 400,
    },
  },
  {
    id: 'sage-meadow-christmas',
    name: 'Rừng Thông Xanh Ngọc Cổ Tích',
    description: 'Không gian xanh ngọc xám êm ái với tán thông xòe rộng đầy tuyết nhẹ',
    config: {
      ...defaults,
      skyTopColor: '#8aa7a4',
      skyHorizonColor: '#bcd1cd',
      snowHillColor: '#f4f4ee',
      foliageColor: '#274b3d',
      foliageHighlightColor: '#4a7763',
      treeWidth: 1.48,
      tierCount: 9,
      bulbCount: 64,
    },
  },
];
