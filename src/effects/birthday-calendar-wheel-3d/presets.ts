import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'default',
    name: 'Rượu Vang & Vàng Champagne (Chuẩn Video)',
    description:
      'Nền rượu vang trầm ấm, trống lịch 3D cuộn mượt khóa vào ngày 17 Tháng 7 cùng tiêu đề Happy Birthday và đôi bóng bay ánh kim.',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'midnight-champagne',
    name: 'Đêm Sao Vàng Champagne',
    description:
      'Không gian đêm xanh thẫm sang trọng với hào quang vàng kim rực rỡ và vòng thiên văn xoay tốc độ cao.',
    config: {
      ...defaults,
      backdropColor: '#090d1f',
      backdropHighlightColor: '#1b264f',
      goldColor: '#fde68a',
      spotlightColor: '#fbbf24',
      accentColor: '#93c5fd',
      orbitSpeed: 0.58,
      sparkleCount: 220,
    },
  },
  {
    id: 'rose-velvet-party',
    name: 'Hồng Nhung Tiệc Sinh Nhật',
    description:
      'Sắc hồng nhung lãng mạn, nhiều pháo giấy ánh kim và chuyển động bồng bềnh sinh động.',
    config: {
      ...defaults,
      backdropColor: '#260613',
      backdropHighlightColor: '#57122f',
      goldColor: '#ffe0a3',
      spotlightColor: '#f472b6',
      accentColor: '#fda4af',
      motionIntensity: 1.25,
      confettiCount: 200,
      sparkleCount: 210,
    },
  },
  {
    id: 'fast-celestial-lock',
    name: 'Khóa Ngày Nhanh & Năng Lượng Cao',
    description:
      'Quay dồn dập qua nhiều ngày lịch và khóa tức thì kèm sóng xung kích hào quang mạnh mẽ.',
    config: {
      ...defaults,
      spinDuration: 1.5,
      spinSteps: 24,
      motionIntensity: 1.45,
      orbitSpeed: 0.72,
      confettiCount: 180,
    },
  },
];
