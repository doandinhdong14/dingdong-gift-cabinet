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
  senderName: {
    type: 'text',
    label: 'Tên người gửi trên bưu thiếp',
    maxLength: 40,
    placeholder: 'Santa Claus 🎅',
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
  soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở thiệp' },
  useFallbackIllustrations: { type: 'toggle', label: 'Trộn thêm tranh mùa đông khi ít ảnh' },
  showStageNavigation: { type: 'toggle', label: 'Hiện thanh chuyển nhanh 4 Card' },
  initialStage: {
    type: 'select',
    label: 'Màn mở đầu khi vào thiệp',
    options: [
      { label: '1. Vòng Quay Ngày Lễ Giáng Sinh (Card 33)', value: 'card-33' },
      { label: '2. Bưu Thiếp Đồng Hồ Cổ (Card 24)', value: 'card-24' },
      { label: '3. Cây Thông ASCII 3D (Card 13)', value: 'card-13' },
      { label: '4. Trái Tim Chữ Bay Kết Thúc (Card 12)', value: 'card-12' },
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
  card13: {
    type: 'group',
    label: 'Chi tiết Card 13 — Cây Thông ASCII 3D (Có Ảnh Bay)',
    collapsed: true,
    controls: {
      titleText: {
        type: 'text',
        label: 'Tiêu đề dưới cây thông (để trống = theo Tiêu đề chính)',
        maxLength: 60,
        placeholder: 'Để trống để đồng bộ Tiêu đề chính',
      },
      subtitleText: {
        type: 'text',
        label: 'Phụ đề cây thông (để trống = theo Phụ đề chung)',
        maxLength: 90,
        placeholder: 'Để trống để đồng bộ Phụ đề chung',
      },
      treeHeight: { type: 'number', label: 'Chiều cao cây thông', min: 2.2, max: 5.0, step: 0.1, unit: 'm' },
      asciiCharset: {
        type: 'select',
        label: 'Bộ ký tự ASCII',
        options: [
          { label: 'Cổ điển (* # + ~ . @)', value: 'classic' },
          { label: 'Mã lập trình (0 1 { } < >)', value: 'code' },
          { label: 'Lễ hội (✦ ❄ ★ ♥ *)', value: 'festive' },
        ],
      },
      autoRotate: { type: 'toggle', label: 'Tự động xoay cây thông' },
      floatingPhotosEnabled: { type: 'toggle', label: 'Bật ảnh bay xoay quanh cây thông' },
      photoCount: { type: 'number', label: 'Số lượng khung ảnh bay', min: 2, max: 16, step: 1 },
      photoScale: { type: 'number', label: 'Cỡ khung ảnh bay', min: 0.4, max: 1.4, step: 0.05 },
      photoOrbitSpeed: { type: 'number', label: 'Tốc độ bay vòng quanh', min: 0.0, max: 1.0, step: 0.05 },
    },
  },
  card24: {
    type: 'group',
    label: 'Chi tiết Card 24 — Bưu Thiếp Đồng Hồ Cổ',
    collapsed: true,
    controls: {
      recipientName: { type: 'text', label: 'Người nhận riêng (để trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ chung' },
      senderName: { type: 'text', label: 'Người gửi riêng (để trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ chung' },
      greetingTitle: { type: 'text', label: 'Lời chào đầu thư (để trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      letterMessage: { type: 'text', label: 'Nội dung thư riêng (để trống = đồng bộ)', maxLength: 700, placeholder: 'Để trống để đồng bộ chung' },
      holdHintText: { type: 'text', label: 'Gợi ý mở bánh răng đồng hồ (để trống = đồng bộ)', maxLength: 70, placeholder: 'Để trống để đồng bộ chung' },
      revealSpeed: { type: 'number', label: 'Tốc độ chạy chữ', min: 8, max: 55, step: 1, unit: 'ch/s' },
      clockworkGlowEnabled: { type: 'toggle', label: 'Hào quang đồng hồ cổ' },
      autoStartOpened: { type: 'toggle', label: 'Mở sẵn thư đồng hồ' },
    },
  },
  card33: {
    type: 'group',
    label: 'Chi tiết Card 33 — Vòng Quay Ngày Lễ Giáng Sinh',
    collapsed: true,
    controls: {
      theme: {
        type: 'select',
        label: 'Phong cách nền Card 33',
        options: [
          { label: 'Đen Ngân Hà (Giáng Sinh)', value: 'galaxy-dark' },
          { label: 'Trắng Dễ Thương (Giáng Sinh)', value: 'cute-white' },
          { label: 'Hồng Lãng Mạn', value: 'romantic-pink' },
          { label: 'Tím Mộng Mơ', value: 'dreamy-purple' },
        ],
      },
      chapterLabel: { type: 'text', label: 'Nhãn mở đầu', maxLength: 28 },
      targetDay: { type: 'number', label: 'Ngày khóa trên vòng quay', min: 1, max: 31, step: 1 },
      monthLabel: { type: 'text', label: 'Nhãn tháng', maxLength: 28 },
      headlineText: { type: 'text', label: 'Tiêu đề riêng (để trống = đồng bộ)', maxLength: 48, placeholder: 'Để trống để đồng bộ chung' },
      subWishText: { type: 'text', label: 'Câu chúc nhỏ bên dưới (để trống = đồng bộ)', maxLength: 140, placeholder: 'Để trống để đồng bộ chung' },
      fontStyle: {
        type: 'select',
        label: 'Kiểu chữ nghệ thuật',
        options: [
          { label: 'Script viết tay', value: 'script' },
          { label: 'Thư pháp Calligraphy', value: 'calligraphy' },
          { label: 'Cổ điển Royal Serif', value: 'royal-serif' },
          { label: 'Mềm mại Charm', value: 'charm' },
        ],
      },
    },
  },
};
