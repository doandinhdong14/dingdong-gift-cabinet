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
    name: 'Thiệp 17 — Nguyên Bản (Mặc định)',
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
    id: 'card33-galaxy-dark',
    name: 'Biến thể Card 33: Sinh Nhật — Ngân Hà Đen',
    description: 'Vòng quay sinh nhật trên nền đêm ngân hà tinh vân huyền ảo.',
    config: {
      ...defaults,
      card33: { ...defaults.card33, theme: 'galaxy-dark', occasion: 'birthday' },
    },
  },
  {
    id: 'card33-romantic-pink',
    name: 'Biến thể Card 33: Hồng Lãng Mạn',
    description: 'Vòng quay sinh nhật trên nền hồng phấn bay cánh hoa.',
    config: {
      ...defaults,
      card33: { ...defaults.card33, theme: 'romantic-pink', occasion: 'birthday' },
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
