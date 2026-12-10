import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'midnight-plum-classic',
    name: 'Đêm Sinh Nhật Hoa Hồng (Mặc định)',
    description: 'Giống hệt bản mẫu: nền tối mận chín, dây cờ pastel, bánh 2 tầng hoa hồng kem chảy, que diêm châm nến và giữ thổi nến tắt dần.',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'strawberry-velvet-glow',
    name: 'Nhung Dâu Ấm Áp',
    description: 'Thân bánh hồng dâu ngọt ngào hơn với ánh nến cam mật ong rực rỡ',
    config: {
      ...defaults,
      backgroundColor: '#180910',
      cakePrimaryColor: '#e49aa6',
      icingColor: '#fff5f3',
      goldAccentColor: '#e0b96d',
      flameColor: '#ff9d2e',
      glowIntensity: 1.3,
    },
  },
  {
    id: 'starlight-lavender-night',
    name: 'Đêm Tím Lavender Mơ Màng',
    description: 'Không gian tím sẫm huyền ảo kết hợp bánh kem hồng phấn và dải vàng champagne',
    config: {
      ...defaults,
      backgroundColor: '#0e0b1a',
      cakePrimaryColor: '#d7b4c8',
      icingColor: '#f6eff8',
      goldAccentColor: '#dec282',
      flameColor: '#ffba52',
    },
  },
  {
    id: 'english-birthday-wish',
    name: 'English Midnight Wish',
    description: 'Phiên bản tiếng Anh với đầy đủ hiệu ứng que diêm châm lửa và vòng giữ thổi nến',
    config: {
      ...defaults,
      language: 'en',
      mainTitle: 'A little gift is waiting for you...',
      subTitle: 'Before opening it, blow out the candle first 🎂',
      extinguishedText: 'The candle has gone out...',
    },
  },
];
