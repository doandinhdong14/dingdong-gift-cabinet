import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên người nhận (mục to:)',
    maxLength: 40,
  },
  senderName: {
    type: 'text',
    label: 'Tên người gửi (mục from:)',
    maxLength: 40,
  },
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư',
    maxLength: 60,
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung bức thư',
    maxLength: 600,
    description: 'Chữ sẽ hiện ra từ từ trên trang giấy màu nước tầm gửi tuyết rơi',
  },
  holdHintText: {
    type: 'text',
    label: 'Gợi ý nhấn giữ trên bìa',
    maxLength: 70,
  },
  holdDuration: {
    type: 'number',
    label: 'Thời gian giữ mở (giây)',
    min: 0.4,
    max: 2.5,
    step: 0.1,
    unit: 's',
  },
  revealSpeed: {
    type: 'number',
    label: 'Tốc độ hiện chữ (ký tự/s)',
    min: 8,
    max: 55,
    step: 1,
  },
  revealStyle: {
    type: 'select',
    label: 'Hiệu ứng hiện chữ',
    options: [
      { label: 'Ánh vàng ấm áp dịu dàng', value: 'glow-flow' },
      { label: 'Lấp lánh sương tuyết xanh', value: 'emerald-shimmer' },
      { label: 'Mực cổ điển thấm êm ái', value: 'ink-fade' },
    ],
  },
  fontSize: {
    type: 'number',
    label: 'Cỡ chữ bức thư (px)',
    min: 13,
    max: 22,
    step: 1,
  },
  inkColor: {
    type: 'color',
    label: 'Màu mực viết thư',
  },
  accentColor: {
    type: 'color',
    label: 'Màu vòng sáng giữ mở',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu nền không gian',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi & ánh sáng bokeh',
  },
  soundEnabled: {
    type: 'toggle',
    label: 'Âm thanh chuông mở thư',
  },
  autoStartOpened: {
    type: 'toggle',
    label: 'Mở sẵn lá thư (xem nhanh)',
  },
};
