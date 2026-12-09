import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Người nhận (trên bưu thiếp)',
    maxLength: 40,
    placeholder: 'Bạn thân mến',
  },
  senderName: {
    type: 'text',
    label: 'Người gửi (trên bưu thiếp)',
    maxLength: 40,
    placeholder: 'Santa Claus',
  },
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư',
    maxLength: 60,
    placeholder: 'Gửi người đặc biệt,',
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung bức thư',
    maxLength: 600,
    description: 'Chữ sẽ hiện ra từ từ từng nét sau khi giữ mở bưu thiếp',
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
      { label: 'Ánh vàng lung linh dịu dàng', value: 'glow-flow' },
      { label: 'Bụi sao phép thuật lấp lánh', value: 'gold-spark' },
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
    label: 'Màu ánh sáng vòng giữ',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu nền không gian',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi & sao lấp lánh',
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
