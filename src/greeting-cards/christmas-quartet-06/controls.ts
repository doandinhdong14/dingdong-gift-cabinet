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
  soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở thiệp' },
  
  showStageNavigation: { type: 'toggle', label: 'Hiện thanh chuyển nhanh 4 Card' },
  initialStage: {
    type: 'select',
    label: 'Màn mở đầu khi vào thiệp',
    options: [
      { label: '1. Trái Tim Chữ Bay Kết Thúc (Card 12)', value: 'card-12' },
      { label: '2. Cây Thông Vàng & Thiệp 3D (Card 16)', value: 'card-16' },
      { label: '3. Cây Thông Ghép Tên Riêng 3D (Card 34)', value: 'card-34' },
      { label: '4. Cây Thông LED Ma Trận 3D (Card 14)', value: 'card-14' },
    ],
  },
  card12: {
    type: 'group',
    label: 'Chi tiết Card 12 — Trái Tim Chữ Bay Kết Thúc',
    collapsed: true,
    controls: {
      backgroundMode: {
        type: 'select',
        label: 'Nền Giáng Sinh (Tối Ngân Hà / Trắng Tuyết)',
        options: [
          { label: 'Giáng Sinh Tuyết Trắng (Light)', value: 'light' },
          { label: 'Giáng Sinh Ngân Hà Đêm (Dark)', value: 'dark' },
        ],
      },
      heartText: {
        type: 'text',
        label: 'Tên bay vòng trái tim (để trống = theo Tên người nhận)',
        maxLength: 40,
        placeholder: 'Để trống để đồng bộ Tên người nhận',
      },
      headline: { type: 'text', label: 'Dòng kết thúc chính', maxLength: 60 },
      subheadline: {
        type: 'text',
        label: 'Dòng phụ đề kết thúc (để trống = đồng bộ chung)',
        maxLength: 90,
        placeholder: 'Để trống để đồng bộ chung',
      },
      speed: { type: 'number', label: 'Tốc độ quỹ đạo chữ', min: 0.5, max: 2.0, step: 0.1, unit: 'x' },
      heartScale: { type: 'number', label: 'Cỡ trái tim 3D', min: 0.5, max: 1.2, step: 0.04 },
      autoRotate: { type: 'toggle', label: 'Tự động xoay khối trái tim' },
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
  card16: {
    type: 'group',
    label: 'Chi tiết Card 16 — Thiệp Phép Thuật Lật Bìa 3D',
    collapsed: true,
    controls: {
      headerText: { type: 'text', label: 'Tiêu đề trên cao (để trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ chung' },
      tapPromptText: { type: 'text', label: 'Chữ mời chạm bưu thiếp', maxLength: 40 },
      insideTitle: { type: 'text', label: 'Tiêu đề trang trong (để trống = đồng bộ)', maxLength: 50, placeholder: 'Để trống để đồng bộ chung' },
      insideMessage: { type: 'text', label: 'Nội dung trang trong (để trống = đồng bộ)', maxLength: 700, placeholder: 'Để trống để đồng bộ chung' },
      treeDrawDuration: { type: 'number', label: 'Thời gian vẽ cây thông vàng', min: 2.0, max: 8.0, step: 0.2, unit: 's' },
      enableSantaSleigh: { type: 'toggle', label: 'Hiện ông già Noel bay qua' },
      enableOrnaments: { type: 'toggle', label: 'Hiện đồ trang trí treo lắc lư' },
      autoOpenCard: { type: 'toggle', label: 'Mở sẵn thiệp 3D' },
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
