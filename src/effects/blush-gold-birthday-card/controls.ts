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
    description: 'Chữ chạy ra từ từ trong khung giấy cọ hồng phấn & vàng champagne',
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
      { label: 'Ngòi bút vàng champagne', value: 'sparkle-pen' },
      { label: 'Ánh hồng dịu dàng', value: 'glow-flow' },
      { label: 'Mực thấm êm ái', value: 'ink-fade' },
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
    label: 'Kim tuyến champagne & bokeh hồng',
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
