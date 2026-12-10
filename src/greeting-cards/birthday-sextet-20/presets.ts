import { defaults, THEME_PALETTES, type UnifiedCardConfig } from './config';

export interface GreetingCardPreset {
  id: string;
  name: string;
  description?: string;
  config: UnifiedCardConfig;
  isDefault?: boolean;
}

export const presets: GreetingCardPreset[] = [
  {
    id: 'birthday-original',
    name: 'Thiệp 20 — Nguyên Bản (Mặc định)',
    description: 'Giữ nguyên trọn vẹn 6 Card sinh nhật theo đúng thứ tự và biến thể yêu cầu.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'card12-birthday-light',
    name: 'Biến thể Card 12: Sinh Nhật Pastel Sáng Cute',
    description: 'Chuyển Card 12 kết thúc sang nền pastel sáng kẹo mút dễ thương.',
    config: {
      ...defaults,
      card12: { ...defaults.card12, occasionTheme: 'birthday', backgroundMode: 'light' },
    },
  },

  {
    id: 'birthday-rose-gold',
    name: 'Đồng Bộ: Vàng Hồng Sinh Nhật',
    description: 'Phối màu nhấn vàng hồng ấm áp đồng bộ các màn.',
    config: {
      ...defaults,
      theme: 'birthday-rose-gold',
      accentColor: THEME_PALETTES['birthday-rose-gold'].accentDefault,
      glowColor: THEME_PALETTES['birthday-rose-gold'].glowDefault,
    },
  },
  {
    id: 'birthday-champagne-night',
    name: 'Đồng Bộ: Đêm Tiệc Champagne',
    description: 'Ánh vàng champagne sang trọng và lấp lánh.',
    config: {
      ...defaults,
      theme: 'birthday-champagne-night',
      accentColor: THEME_PALETTES['birthday-champagne-night'].accentDefault,
      glowColor: THEME_PALETTES['birthday-champagne-night'].glowDefault,
    },
  },
];
