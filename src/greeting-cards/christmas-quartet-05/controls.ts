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
    label: 'Tiêu đề chính (đồng bộ cả 4 Card)',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
  },
  subtitle: {
    type: 'text',
    label: 'Phụ đề chung',
    maxLength: 90,
    placeholder: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  },
  recipientName: {
    type: 'text',
    label: 'Tên người nhận (đồng bộ)',
    maxLength: 40,
    placeholder: 'MINH ANH',
  },
  
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư',
    maxLength: 60,
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung bức thư chung',
    maxLength: 700,
  },
  holdHintText: {
    type: 'text',
    label: 'Gợi ý mở con dấu thư',
    maxLength: 70,
  },
  
  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc đồng bộ',
    options: [
      { label: 'Giáng Sinh Cổ Điển', value: 'classic-holiday' },
      { label: 'Bắc Cực Quang (Ngọc Lục Bảo)', value: 'aurora-emerald' },
      { label: 'Lò Sưởi Ca Cao & Vàng Kim', value: 'warm-cocoa-gold' },
      { label: 'Băng Giá Ánh Trăng', value: 'frost-moonlight' },
    ],
  },
  accentColor: { type: 'color', label: 'Màu nhấn chủ đạo' },
  glowColor: { type: 'color', label: 'Màu hào quang ánh sáng' },
  snowEnabled: { type: 'toggle', label: 'Tuyết rơi đồng bộ cả 4 Card' },
  snowIntensity: { type: 'number', label: 'Mật độ tuyết rơi chung', min: 0.3, max: 1.6, step: 0.1, unit: 'x' },
  
  
  showStageNavigation: { type: 'toggle', label: 'Hiện thanh chuyển nhanh 4 Card' },
  initialStage: {
    type: 'select',
    label: 'Màn mở đầu khi vào thiệp',
    options: [
      { label: '1. Lịch Đếm Ngược Trái Tim (Card 9)', value: 'card-9' },
      { label: '2. Bức Thư Sáp Đỏ Scrapbook (Card 15)', value: 'card-15' },
      { label: '3. Cây Thông Ghép Tên Riêng 3D (Card 34)', value: 'card-34' },
      { label: '4. Cây Thông LED Ma Trận 3D (Card 14)', value: 'card-14' },
    ],
  },
  card9: {
    type: 'group',
    label: 'Chi tiết Card 9 — Lịch Xé Trái Tim',
    collapsed: true,
    controls: {
      startDate: { type: 'text', label: 'Ngày bắt đầu (YYYY-MM-DD)', maxLength: 10 },
      targetDate: { type: 'text', label: 'Ngày đích (YYYY-MM-DD)', maxLength: 10 },
      targetLabel: { type: 'text', label: 'Nhãn ngày đặc biệt', maxLength: 60 },
      finalMessage: {
        type: 'text',
        label: 'Lời chúc cuối lịch (để trống = theo Tiêu đề chính)',
        maxLength: 80,
        placeholder: 'Để trống để đồng bộ Tiêu đề chính',
      },
      animationSpeed: { type: 'number', label: 'Tốc độ lật lịch', min: 0.5, max: 2.0, step: 0.1, unit: 'x' },
      autoplay: { type: 'toggle', label: 'Tự động lật ngay khi mở' },
    },
  },
  card14: {
    type: 'group',
    label: 'Chi tiết Card 14 — Cây Thông LED Ma Trận 3D',
    collapsed: true,
    controls: {
      titleText: {
        type: 'text',
        label: 'Tiêu đề dưới cây LED (để trống = đồng bộ chung)',
        maxLength: 60,
        placeholder: 'Để trống để đồng bộ Tiêu đề chính',
      },
      subtitleText: {
        type: 'text',
        label: 'Phụ đề cây LED (để trống = đồng bộ chung)',
        maxLength: 60,
        placeholder: 'Để trống để đồng bộ Phụ đề chung',
      },
      treeHeight: { type: 'number', label: 'Chiều cao cây LED', min: 2.8, max: 5.6, step: 0.1, unit: 'm' },
      ledShape: {
        type: 'select',
        label: 'Hình dáng bóng LED',
        options: [
          { label: 'Vuông (Matrix)', value: 'square' },
          { label: 'Bo tròn (Soft)', value: 'rounded' },
          { label: 'Kim cương (Diamond)', value: 'diamond' },
        ],
      },
      autoRotate: { type: 'toggle', label: 'Tự động xoay cây LED' },
    },
  },
  card15: {
    type: 'group',
    label: 'Chi tiết Card 15 — Bức Thư Sáp Đỏ Scrapbook',
    collapsed: true,
    controls: {
      greetingTitle: { type: 'text', label: 'Tiêu đề thư riêng (để trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      letterMessage: { type: 'text', label: 'Nội dung thư riêng (để trống = đồng bộ)', maxLength: 700, placeholder: 'Để trống để đồng bộ chung' },
      holdHintText: { type: 'text', label: 'Gợi ý mở dấu sáp (để trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      holdDuration: { type: 'number', label: 'Thời gian giữ mở', min: 0.4, max: 2.5, step: 0.1, unit: 's' },
      revealSpeed: { type: 'number', label: 'Tốc độ chạy chữ', min: 8, max: 55, step: 1, unit: 'ch/s' },
      autoStartOpened: { type: 'toggle', label: 'Mở sẵn thư để xem nhanh' },
    },
  },
  card34: {
    type: 'group',
    label: 'Chi tiết Card 34 — Cây Thông Ghép Tên Người 3D',
    collapsed: true,
    controls: {
      personName: { type: 'text', label: 'Tên ghép thân cây thông (để trống = theo Tên người nhận)', maxLength: 40, placeholder: 'Để trống để đồng bộ Tên người nhận' },
      titleText: { type: 'text', label: 'Tiêu đề dưới cây (để trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      subtitleText: { type: 'text', label: 'Phụ đề dưới cây (để trống = đồng bộ)', maxLength: 90, placeholder: 'Để trống để đồng bộ chung' },
      treeHeight: { type: 'number', label: 'Chiều cao cây thông', min: 2.2, max: 5.0, step: 0.1, unit: 'm' },
      autoRotate: { type: 'toggle', label: 'Tự động xoay cây thông' },
    },
  },
};
