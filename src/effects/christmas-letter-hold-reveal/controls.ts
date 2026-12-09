import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  greetingTitle: {
    type: 'text',
    label: 'Tiêu đề bức thư',
    maxLength: 60,
    placeholder: 'Merry christmas',
  },
  letterMessage: {
    type: 'text',
    label: 'Lời chúc trong thư',
    maxLength: 600,
    description: 'Nội dung sẽ chạy hiện ra từng chữ dịu dàng sau khi giữ mở phong bì',
  },
  holdHintText: {
    type: 'text',
    label: 'Chú thích trên con dấu',
    maxLength: 60,
    placeholder: 'Giữ vào con dấu để mở thư',
  },

  holdDuration: {
    type: 'number',
    label: 'Thời gian nhấn giữ (giây)',
    min: 0.4,
    max: 2.5,
    step: 0.1,
    unit: 's',
    description: 'Giữ tay hoặc chuột đủ lâu để niêm phong sáp tách ra và mở bức thư',
  },
  revealSpeed: {
    type: 'number',
    label: 'Tốc độ hiện chữ (ký tự/s)',
    min: 8,
    max: 55,
    step: 1,
    description: 'Chậm để đọc từng chữ thật tình cảm, hoặc nhanh hơn',
  },
  revealStyle: {
    type: 'select',
    label: 'Hiệu ứng chạy chữ',
    options: [
      { label: 'Mực vàng lấp lánh dịu dàng', value: 'glow-flow' },
      { label: 'Thấm mực cổ điển êm ái', value: 'ink-fade' },
    ],
  },
  fontSize: {
    type: 'number',
    label: 'Cỡ chữ bức thư (px)',
    min: 14,
    max: 24,
    step: 1,
  },

  plaidColor: {
    type: 'color',
    label: 'Màu vải kẻ caro nền',
  },
  paperColor: {
    type: 'color',
    label: 'Màu giấy thư cổ điển',
  },
  inkColor: {
    type: 'color',
    label: 'Màu chữ mực',
  },
  waxSealColor: {
    type: 'color',
    label: 'Màu sáp niêm phong',
  },

  snowEnabled: {
    type: 'toggle',
    label: 'Bụi tuyết & ánh nến bay nhẹ',
  },
  autoStartOpened: {
    type: 'toggle',
    label: 'Mở sẵn bức thư (xem nhanh)',
    description: 'Bỏ qua bước giữ phong bì để chỉnh trực tiếp giao diện bức thư',
  },
};
