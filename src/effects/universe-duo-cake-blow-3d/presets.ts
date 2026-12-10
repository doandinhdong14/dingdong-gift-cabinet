import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'cosmic-indigo-universe',
    name: 'Đêm Sao Vũ Trụ Indigo (Mặc định)',
    description: 'Bánh kem xanh trời gấu & mèo cùng sao Thổ 3D lơ lửng giữa bầu trời đêm đầy sao.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'cloud-pastel-daylight',
    name: 'Studio Mây Trời Ban Mai',
    description: 'Ánh sáng studio sạch sáng như ảnh gốc với bánh xanh pastel & gấu mèo dễ thương.',
    config: {
      ...defaults,
      visualStyle: 'cloud-daylight',
      backgroundColor: '#eaeff5',
      skyBlueColor: '#a8d0e2',
      creamBottomColor: '#f3f1eb',
      sunCenterColor: '#f5ecc1',
      pipedTextColor: '#3588ae',
      goldAccentColor: '#d9b15c',
      textColor: '#284561',
      glowIntensity: 1.0,
    },
  },
  {
    id: 'nebula-violet-dream',
    name: 'Tinh Vân Tím Mơ Màng',
    description: 'Bầu trời tinh vân tím huyền ảo, hành tinh oải hương và ánh nến vàng rực.',
    config: {
      ...defaults,
      visualStyle: 'nebula-violet',
      backgroundColor: '#170f2e',
      skyBlueColor: '#b7c7eb',
      planetColor: '#8d6eb5',
      pipedTextColor: '#566fb8',
      goldAccentColor: '#f5cf78',
      textColor: '#f5efff',
      glowIntensity: 1.4,
    },
  },
  {
    id: 'english-universe-wish',
    name: 'My Universe Wish (English)',
    description: 'Phiên bản tiếng Anh phong cách Cực Quang Xanh Bạc Hà.',
    config: {
      ...defaults,
      visualStyle: 'aurora-mint',
      language: 'en',
      recipientName: 'Thảo Nhi',
      age: 19,
      mainTitle: 'A whole little universe is wishing you...',
      subTitle: 'Hold the candle to blow it out under the stars ✨',
      extinguishedText: 'The candle is out... Shine bright, my universe!',
      backgroundColor: '#091b24',
      skyBlueColor: '#9ed8df',
      pipedTextColor: '#2b869e',
    },
  },
];
