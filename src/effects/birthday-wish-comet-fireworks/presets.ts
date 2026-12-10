import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'sakura-rose-gold',
    name: 'Thẻ Hoa Đào & Pháo Hoa Vàng Hồng (Mặc định)',
    description:
      'Bố cục như video mẫu: nền mận chín, 4 thẻ giấy kem hoa đào thắt nơ hồng; chọn thẻ sẽ hóa sao chổi bay lên trời đêm và nổ pháo hoa vàng hồng.',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'champagne-starlight',
    name: 'Đêm Sao Chổi Vàng Champagne',
    description:
      'Bầu trời đêm sâu thẳm kết hợp sao chổi ánh kim và chùm pháo hoa vàng rực lấp lánh.',
    config: {
      ...defaults,
      fireworkPalette: 'champagne-gold',
      fireworkIntensity: 1.45,
      nightSkyColor: '#040714',
      ribbonColor: '#e9b89e',
    },
  },
  {
    id: 'sakura-aurora-dream',
    name: 'Cực Quang Hồng Tím Mơ Màng',
    description:
      'Bầu trời tím đêm huyền ảo với dải pháo hoa hồng đào, tím oải hương và bụi sao lung linh.',
    config: {
      ...defaults,
      roomBgColor: '#1d0d22',
      nightSkyColor: '#09061b',
      fireworkPalette: 'sakura-aurora',
      starDensity: 1.3,
      fireworkIntensity: 1.35,
    },
  },
  {
    id: 'english-birthday-wishes',
    name: 'English Birthday Wish Comet',
    description:
      'Phiên bản tiếng Anh với 4 điều ước sinh nhật, sao chổi bay lên trời đêm và pháo hoa đa sắc.',
    config: {
      ...defaults,
      language: 'en',
      eyebrowText: 'A BIRTHDAY WISH',
      mainTitle: 'Now... choose a wish for your birthday.',
      wish1: 'More Happiness',
      wish2: 'Win the Lottery',
      wish3: 'Better Health',
      wish4: 'More Peace',
      revealSubtitle: 'Your wish soared into the night sky ✨',
      fireworkPalette: 'celestial-prism',
    },
  },
];
