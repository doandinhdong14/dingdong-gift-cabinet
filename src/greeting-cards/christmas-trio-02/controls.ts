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
    label: 'Tiêu đề chính (đồng bộ Card 13 & Card 26)',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
    description: 'Hiện dưới cây thông 3D (Card 13), chữ chấm intro & bay trong Vũ trụ Đỏ Nhung (Card 26)',
  },
  subtitle: {
    type: 'text',
    label: 'Phụ đề dưới cây thông 3D (Card 13)',
    maxLength: 90,
    placeholder: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  },
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư (Card 23)',
    maxLength: 60,
    placeholder: 'Gửi đêm đông ấm áp,',
  },
  recipientName: {
    type: 'text',
    label: 'Người nhận trên bìa bưu thiếp (Card 23)',
    maxLength: 40,
    placeholder: 'Bạn hiền',
  },
  senderName: {
    type: 'text',
    label: 'Người gửi trên bìa bưu thiếp (Card 23)',
    maxLength: 40,
    placeholder: 'Hai chú lùn Noel',
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung lá thư chú lùn (Card 23)',
    maxLength: 700,
    description: 'Hiển thị từng nét chữ ấm áp sau khi giữ con dấu North Pole',
  },
  floatingWishes: {
    type: 'text',
    label: 'Các câu chúc bay trong Vũ trụ Đỏ Nhung (Card 26, ngăn cách bởi |)',
    maxLength: 1200,
    placeholder: 'Giáng sinh an lành | Giáng sinh vui vẻ | Merry Christmas',
  },
  holdHintText: {
    type: 'text',
    label: 'Chú thích nhấn giữ con dấu (Card 23)',
    maxLength: 70,
    placeholder: 'Giữ vào con dấu tròn North Pole để mở thư',
  },

  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc đồng bộ',
    options: [
      { label: 'Giáng Sinh Đỏ Nhung & Đèn Lồng (Nguyên bản)', value: 'classic-holiday' },
      { label: 'Bắc Cực Quang (Ngọc Lục Bảo)', value: 'aurora-emerald' },
      { label: 'Lò Sưởi Ca Cao & Vàng Kim', value: 'warm-cocoa-gold' },
      { label: 'Băng Giá Ánh Trăng (Xanh Bạc)', value: 'frost-moonlight' },
    ],
  },
  accentColor: {
    type: 'color',
    label: 'Màu nhấn đồng bộ',
  },
  glowColor: {
    type: 'color',
    label: 'Màu phát sáng đồng bộ',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi đồng bộ cả 3 Card',
  },
  soundEnabled: {
    type: 'toggle',
    label: 'Âm thanh chuông mở bưu thiếp (Card 23)',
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
          { label: 'Card 13 — Cây thông ASCII 3D', value: 'card-13' },
          { label: 'Card 23 — Bưu thiếp Quả Châu & Chú Lùn', value: 'card-23' },
          { label: 'Card 26 — Vũ trụ Đỏ Nhung & Lời chúc 3D', value: 'card-26' },
        ],
      },
      treeHeight: {
        type: 'number',
        label: 'Chiều cao cây thông 3D (Card 13)',
        min: 2.8,
        max: 5.0,
        step: 0.1,
        unit: 'm',
      },
      snowIntensity: {
        type: 'number',
        label: 'Mật độ tuyết rơi đồng bộ',
        min: 0.3,
        max: 1.6,
        step: 0.1,
        unit: 'x',
      },
      driftSpeed: {
        type: 'number',
        label: 'Tốc độ lời chúc bay lên (Card 26)',
        min: 0.08,
        max: 1.0,
        step: 0.04,
        unit: 'x',
      },
      textRevealSpeed: {
        type: 'number',
        label: 'Tốc độ viết chữ bức thư (Card 23)',
        min: 8,
        max: 55,
        step: 2,
        unit: 'chữ/s',
      },
      autoRotate: {
        type: 'toggle',
        label: 'Tự động xoay không gian 3D',
      },
      autoStartCard23Opened: {
        type: 'toggle',
        label: 'Mở sẵn lá thư khi vào Card 23',
      },
      autoStartCard26: {
        type: 'toggle',
        label: 'Tự động chạy intro khi vào Card 26 (bỏ qua nút Start)',
      },
      showStageNav: {
        type: 'toggle',
        label: 'Hiện thanh chuyển nhanh 3 Card',
      },
    },
  },
};
