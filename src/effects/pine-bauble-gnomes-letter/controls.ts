import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên người nhận (trên bưu thiếp)',
    maxLength: 40,
  },
  senderName: {
    type: 'text',
    label: 'Tên người gửi (trên bưu thiếp)',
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
    description: 'Chữ sẽ hiện ra từ từ trên trang giấy kẻ dòng bên cạnh hai chú lùn đèn lồng',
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
      { label: 'Ánh đèn lồng ấm áp', value: 'lantern-warm' },
      { label: 'Ánh vàng dịu dàng', value: 'glow-flow' },
      { label: 'Mực cổ điển thấm êm ái', value: 'ink-fade' },
    ],
  },
  fontSize: {
    type: 'number',
    label: 'Cỡ chữ bức thư (px)',
    min: 12,
    max: 20,
    step: 1,
  },
  inkColor: {
    type: 'color',
    label: 'Màu mực viết thư',
  },
  accentColor: {
    type: 'color',
    label: 'Màu vòng sáng quả châu',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu nền không gian',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi nhẹ ban đêm',
  },
  lanternGlowEnabled: {
    type: 'toggle',
    label: 'Ánh nến đèn lồng bập bùng',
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
