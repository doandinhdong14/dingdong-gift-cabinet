import { defaults, THEME_PALETTES, type UnifiedCardConfig } from './config';

export interface CardPreset {
  id: string;
  name: string;
  description?: string;
  config: UnifiedCardConfig;
  isDefault?: boolean;
}

export const presets: CardPreset[] = [
  {
    id: 'classic-holiday',
    name: 'Giáng Sinh Cổ Điển (Mặc định)',
    description:
      'Giữ nguyên chuẩn gốc từng Card: cây thông ASCII xanh ngọc, thư caro đỏ sáp niêm phong và thung lũng tuyết ánh trăng xanh băng',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'aurora-emerald',
    name: 'Bắc Cực Quang Ngọc Lục Bảo',
    description:
      'Đồng bộ sắc xanh ngọc lục bảo huyền ảo từ tán thông, nền thư rừng thông đến hào quang bầu trời tuyết',
    config: {
      ...defaults,
      theme: 'aurora-emerald',
      accentColor: THEME_PALETTES['aurora-emerald'].accentDefault,
      glowColor: THEME_PALETTES['aurora-emerald'].glowDefault,
      asciiCharset: 'festive',
    },
  },
  {
    id: 'warm-cocoa-gold',
    name: 'Đêm Ấm Áp & Vàng Kim',
    description:
      'Tông nâu ca cao cổ điển kết hợp ánh vàng ấm áp từ ngôi sao đỉnh thông, ánh đèn cabin đến hào quang chữ',
    config: {
      ...defaults,
      theme: 'warm-cocoa-gold',
      accentColor: THEME_PALETTES['warm-cocoa-gold'].accentDefault,
      glowColor: THEME_PALETTES['warm-cocoa-gold'].glowDefault,
      subtitle: 'WARM CANDLELIGHT & GOLDEN WISHES',
    },
  },
  {
    id: 'frost-moonlight',
    name: 'Băng Giá Ánh Trăng',
    description:
      'Tuyết rơi dày hơn cùng sắc xanh băng tinh khiết đồng bộ xuyên suốt cả 3 màn',
    config: {
      ...defaults,
      theme: 'frost-moonlight',
      accentColor: THEME_PALETTES['frost-moonlight'].accentDefault,
      glowColor: THEME_PALETTES['frost-moonlight'].glowDefault,
      asciiCharset: 'festive',
      snowIntensity: 1.35,
    },
  },
];
