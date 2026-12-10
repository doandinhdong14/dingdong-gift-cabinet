import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu phiếu',
    maxLength: 60,
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung lời chúc',
    maxLength: 600,
    description: 'Chữ chạy ra từ từ trên trang giấy vintage ruy băng hồng & bánh kem',
  },
  signatureText: {
    type: 'text',
    label: 'Dòng ký tên cuối phiếu',
    maxLength: 60,
  },
  revealSpeed: {
    type: 'number',
    label: 'Tốc độ chữ chạy (ký tự/s)',
    min: 6,
    max: 50,
    step: 1,
  },
  revealStyle: {
    type: 'select',
    label: 'Hiệu ứng nét chữ chạy',
    options: [
      { label: 'Ánh nến ấm dịu dàng', value: 'glow-flow' },
      { label: 'Ngòi bút hoa hồng lấp lánh', value: 'sparkle-pen' },
      { label: 'Mực cổ điển thấm êm ái', value: 'ink-fade' },
    ],
  },
  fontSize: {
    type: 'number',
    label: 'Cỡ chữ lời chúc (px)',
    min: 12,
    max: 22,
    step: 1,
  },
  inkColor: {
    type: 'color',
    label: 'Màu chữ nội dung',
  },
  titleColor: {
    type: 'color',
    label: 'Màu chữ tiêu đề chào',
  },
  accentColor: {
    type: 'color',
    label: 'Màu ánh sáng điểm nhấn',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu nền không gian',
  },
  particlesEnabled: {
    type: 'toggle',
    label: 'Cánh hoa hồng bay & ánh nến',
  },
  tiltEnabled: {
    type: 'toggle',
    label: 'Nghiêng 3D nhẹ khi di chuột',
  },
  soundEnabled: {
    type: 'toggle',
    label: 'Âm thanh chuông nhẹ khi chạy lại',
  },
};
