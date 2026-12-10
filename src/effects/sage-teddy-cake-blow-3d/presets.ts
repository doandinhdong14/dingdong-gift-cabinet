import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'matcha-midnight-teddy',
    name: 'Đêm Rừng Matcha & Gấu Bông (Mặc định)',
    description: 'Bánh kem xanh sage cùng gấu trắng 3D nổi bật dưới ánh nến ấm trên nền rừng đêm.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'ivory-studio-sage',
    name: 'Studio Ngà Thanh Lịch',
    description: 'Phông nền ngà sáng tối giản chuẩn ảnh bánh gấu matcha Hàn Quốc.',
    config: {
      ...defaults,
      visualStyle: 'ivory-studio',
      backgroundColor: '#efede7',
      creamColor: '#f6f3eb',
      sageColor: '#8d9d7d',
      bearColor: '#f9f6ef',
      goldAccentColor: '#c9a962',
      textColor: '#48543d',
      glowIntensity: 1.0,
    },
  },
  {
    id: 'pistachio-mint-party',
    name: 'Tiệc Bạc Hà Pistachio',
    description: 'Sắc xanh pistachio dịu mắt kết hợp ánh nến mật ong & đom đóm lung linh.',
    config: {
      ...defaults,
      visualStyle: 'pistachio-party',
      backgroundColor: '#12221c',
      creamColor: '#f4f8f2',
      sageColor: '#79a68b',
      bearColor: '#fafaf7',
      goldAccentColor: '#e5cb7c',
      textColor: '#ebf6ee',
      glowIntensity: 1.35,
    },
  },
  {
    id: 'english-teddy-party',
    name: 'Matcha Teddy Wish (English)',
    description: 'Phiên bản tiếng Anh với phong cách Rêu Xanh & Vàng Champagne.',
    config: {
      ...defaults,
      visualStyle: 'moss-gold',
      language: 'en',
      recipientName: 'Gia Hân',
      age: 20,
      mainTitle: 'Little teddy brought a wish for you...',
      subTitle: 'Press & hold the candle to blow it out 🧸',
      extinguishedText: 'The candle is out... Have a lovely year ahead!',
      backgroundColor: '#101812',
      sageColor: '#748763',
      goldAccentColor: '#edd082',
    },
  },
];
