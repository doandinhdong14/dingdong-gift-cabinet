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
    label: 'Tiêu đề chính (đồng bộ Card 14 & Card 25)',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
  },
  subtitle: {
    type: 'text',
    label: 'Phụ đề dưới Cây LED 3D (Card 14)',
    maxLength: 90,
    placeholder: '2026',
  },
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư (Card 22)',
    maxLength: 60,
    placeholder: 'Chào mùa đông dịu dàng,',
  },
  recipientName: {
    type: 'text',
    label: 'Người nhận trên bìa bưu thiếp (Card 22)',
    maxLength: 40,
    placeholder: 'Người thương',
  },
  senderName: {
    type: 'text',
    label: 'Người gửi trên bìa bưu thiếp (Card 22)',
    maxLength: 40,
    placeholder: 'North Pole Express',
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung bức thư Bắc Cực (Card 22)',
    maxLength: 700,
  },
  floatingWishes: {
    type: 'text',
    label: 'Các câu chúc bay trong Vũ trụ (Card 25, ngăn cách bởi |)',
    maxLength: 1200,
    placeholder: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
  },
  holdHintText: {
    type: 'text',
    label: 'Chú thích trên con dấu North Pole (Card 22)',
    maxLength: 70,
    placeholder: 'Giữ vào con dấu tròn North Pole để mở thư',
  },
  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc đồng bộ',
    options: [
      { label: 'Giáng Sinh Cây LED & Sách Bắc Cực (Nguyên bản)', value: 'classic-holiday' },
      { label: 'Bắc Cực Quang (Ngọc Lục Bảo)', value: 'aurora-emerald' },
      { label: 'Lò Sưởi Ca Cao & Vàng Kim', value: 'warm-cocoa-gold' },
      { label: 'Băng Giá Ánh Trăng (Xanh Bạc)', value: 'frost-moonlight' },
    ],
  },
  accentColor: { type: 'color', label: 'Màu nhấn đồng bộ' },
  glowColor: { type: 'color', label: 'Màu phát sáng đồng bộ' },
  snowEnabled: { type: 'toggle', label: 'Tuyết rơi & ánh sao đồng bộ cả 3 Card' },
  soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở bưu thiếp (Card 22)' },
  useFallbackIllustrations: {
    type: 'toggle',
    label: 'Trộn thêm ảnh minh họa Giáng Sinh khi ít hơn 6 ảnh (Card 25)',
  },
  advanced: {
    type: 'group',
    label: 'Tùy chỉnh nâng cao & Chuyển động',
    collapsed: true,
    controls: {
      initialStage: {
        type: 'select',
        label: 'Chặng bắt đầu khi mở thiệp',
        options: [
          { label: 'Card 14 — Cây Thông LED Ma trận 3D', value: 'card-14' },
          { label: 'Card 22 — Bưu Thiếp Cây Thông Sách', value: 'card-22' },
          { label: 'Card 25 — Vũ trụ Kỷ niệm 3D', value: 'card-25' },
        ],
      },
      treeHeight: { type: 'number', label: 'Chiều cao cây LED (Card 14)', min: 3.0, max: 5.6, step: 0.1, unit: 'm' },
      ledShape: {
        type: 'select',
        label: 'Hình dáng điểm ảnh LED (Card 14)',
        options: [
          { label: 'Vuông (Matrix)', value: 'square' },
          { label: 'Bo tròn (Soft)', value: 'rounded' },
          { label: 'Kim cương (Diamond)', value: 'diamond' },
        ],
      },
      snowIntensity: { type: 'number', label: 'Mật độ tuyết rơi đồng bộ', min: 0.3, max: 1.6, step: 0.1, unit: 'x' },
      universePhotoScale: { type: 'number', label: 'Kích thước khung ảnh 3D (Card 25)', min: 0.65, max: 1.6, step: 0.05, unit: 'x' },
      universeDriftSpeed: { type: 'number', label: 'Tốc độ ảnh bay lên (Card 25)', min: 0.1, max: 1.0, step: 0.05, unit: 'x' },
      textRevealSpeed: { type: 'number', label: 'Tốc độ chạy chữ bức thư (Card 22)', min: 8, max: 55, step: 2, unit: 'chữ/s' },
      autoRotate: { type: 'toggle', label: 'Tự động xoay cảnh 3D' },
      autoStartCard22Opened: { type: 'toggle', label: 'Mở sẵn lá thư khi vào Card 22' },
      showStageNav: { type: 'toggle', label: 'Hiện thanh chuyển nhanh 3 Card' },
    },
  },
};
