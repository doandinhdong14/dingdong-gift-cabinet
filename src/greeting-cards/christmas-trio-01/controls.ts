import type { UnifiedCardConfig } from './config';

export interface NumberControl {
  type: 'number';
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  description?: string;
}

export interface ToggleControl {
  type: 'toggle';
  label: string;
  description?: string;
}

export interface ColorControl {
  type: 'color';
  label: string;
  description?: string;
}

export interface TextControl {
  type: 'text';
  label: string;
  maxLength?: number;
  placeholder?: string;
  description?: string;
}

export interface SelectControl {
  type: 'select';
  label: string;
  options: Array<{ label: string; value: string | number }>;
  description?: string;
}

export interface GroupControl {
  type: 'group';
  label: string;
  description?: string;
  collapsed?: boolean;
  controls: Record<string, CardControlDefinition>;
}

export type CardControlDefinition =
  | NumberControl
  | ToggleControl
  | ColorControl
  | TextControl
  | SelectControl
  | GroupControl;

export type CardControlsSchema = Partial<Record<keyof UnifiedCardConfig, CardControlDefinition>> &
  Record<string, CardControlDefinition>;

export const controls: CardControlsSchema = {
  headline: {
    type: 'text',
    label: 'Tiêu đề chính (đồng bộ cả 3 Card)',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
    description: 'Hiện dưới cây thông 3D (Card 13), đầu bức thư (Card 15) & trong bầu trời chúc (Card 25)',
  },
  subtitle: {
    type: 'text',
    label: 'Dòng phụ đề dưới cây thông (Card 13)',
    maxLength: 90,
    placeholder: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  },
  letterMessage: {
    type: 'text',
    label: 'Lời chúc trong bức thư (Card 15)',
    maxLength: 700,
    description: 'Nội dung bức thư chạy hiện từng chữ dịu dàng sau khi giữ mở con dấu sáp',
  },
  floatingWishes: {
    type: 'text',
    label: 'Các câu chúc bay trong vũ trụ (Card 25, ngăn cách bởi |)',
    maxLength: 1200,
    placeholder: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
    description: 'Tự động gộp cùng Tiêu đề chính để bay trong Vũ trụ Giáng Sinh',
  },
  holdHintText: {
    type: 'text',
    label: 'Chú thích trên con dấu sáp (Card 15)',
    maxLength: 60,
    placeholder: 'Giữ vào con dấu để mở thư',
  },

  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc đồng bộ',
    options: [
      { label: 'Giáng Sinh Cổ Điển (Đỏ & Xanh Ngọc)', value: 'classic-holiday' },
      { label: 'Bắc Cực Quang (Ngọc Lục Bảo)', value: 'aurora-emerald' },
      { label: 'Lò Sưởi Ca Cao & Vàng Kim', value: 'warm-cocoa-gold' },
      { label: 'Băng Giá Ánh Trăng (Xanh Bạc)', value: 'frost-moonlight' },
    ],
    description: 'Đổi đồng thời bảng màu cho Cây thông (13), Vải caro & Thư (15), và Thung lũng Tuyết (25)',
  },
  accentColor: {
    type: 'color',
    label: 'Màu nhấn chủ đạo (Ruy-băng & Con dấu)',
    description: 'Đồng bộ dây ruy-băng cây thông (13) & sáp niêm phong (15)',
  },
  glowColor: {
    type: 'color',
    label: 'Màu hào quang ánh sáng (Card 25)',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi toàn thiệp (Card 13 • 15 • 25)',
  },
  snowIntensity: {
    type: 'number',
    label: 'Mật độ tuyết rơi chung',
    min: 0.3,
    max: 1.6,
    step: 0.1,
    unit: 'x',
  },
  useFallbackIllustrations: {
    type: 'toggle',
    label: 'Pha thêm tranh mùa đông mặc định khi ít ảnh (Card 25)',
    description: 'Tắt để chỉ hiển thị đúng những ảnh bạn đã chèn',
  },
  showStageNavigation: {
    type: 'toggle',
    label: 'Hiện thanh chuyển màn (Card 13 • 15 • 25)',
  },

  treeHeight: {
    type: 'number',
    label: 'Chiều cao cây thông 3D (Card 13)',
    min: 2.2,
    max: 5.0,
    step: 0.1,
    unit: 'm',
  },
  asciiCharset: {
    type: 'select',
    label: 'Bộ ký tự cây thông ASCII (Card 13)',
    options: [
      { label: 'Cổ điển (* # + ~ . @)', value: 'classic' },
      { label: 'Mã lập trình (0 1 { } < >)', value: 'code' },
      { label: 'Lễ hội (✦ ❄ ★ ♥ *)', value: 'festive' },
    ],
  },
  letterHoldDuration: {
    type: 'number',
    label: 'Thời gian giữ con dấu mở thư (Card 15)',
    min: 0.4,
    max: 2.5,
    step: 0.1,
    unit: 's',
  },
  letterRevealSpeed: {
    type: 'number',
    label: 'Tốc độ chạy chữ thư (Card 15)',
    min: 8,
    max: 55,
    step: 1,
    unit: 'ch/s',
  },
  letterAutoOpened: {
    type: 'toggle',
    label: 'Mở sẵn bức thư để xem nhanh (Card 15)',
  },
  universePhotoScale: {
    type: 'number',
    label: 'Cỡ khung ảnh bay trong vũ trụ (Card 25)',
    min: 0.4,
    max: 1.6,
    step: 0.05,
  },
  universeDriftSpeed: {
    type: 'number',
    label: 'Tốc độ trôi lời chúc & ảnh (Card 25)',
    min: 0.0,
    max: 1.5,
    step: 0.05,
  },
  seed: {
    type: 'number',
    label: 'Mã bố cục ngẫu nhiên (Seed)',
    min: 1,
    max: 9999,
    step: 1,
  },
};
