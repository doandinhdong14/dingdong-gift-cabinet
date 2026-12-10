import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên trên bánh kem',
    maxLength: 26,
    placeholder: 'Gia Hân',
  },
  age: {
    type: 'number',
    label: 'Số tuổi trên bánh',
    min: 1,
    max: 120,
    step: 1,
    unit: 'tuổi',
  },
  plaqueText: {
    type: 'text',
    label: 'Chữ trên thẻ tròn xanh sage',
    maxLength: 30,
    placeholder: 'have a nice day ♡',
  },
  visualStyle: {
    type: 'select',
    label: 'Phong cách không gian 3D',
    options: [
      { label: 'Đêm Rừng Matcha Ấm Áp', value: 'matcha-midnight' },
      { label: 'Studio Ngà Sáng Thanh Lịch', value: 'ivory-studio' },
      { label: 'Tiệc Bạc Hà Pistachio', value: 'pistachio-party' },
      { label: 'Rêu Xanh & Vàng Champagne', value: 'moss-gold' },
    ],
  },
  language: {
    type: 'select',
    label: 'Ngôn ngữ hiển thị',
    options: [
      { label: 'Tiếng Việt (VN)', value: 'vi' },
      { label: 'English (EN)', value: 'en' },
    ],
  },
  mainTitle: {
    type: 'text',
    label: 'Dòng tiêu đề chính',
    maxLength: 90,
  },
  subTitle: {
    type: 'text',
    label: 'Dòng gợi ý phía dưới',
    maxLength: 110,
  },
  extinguishedText: {
    type: 'text',
    label: 'Lời nhắn sau khi tắt nến',
    maxLength: 90,
  },
  showLanguageToggle: {
    type: 'toggle',
    label: 'Hiện nút chuyển VN / EN',
  },
  matchDuration: {
    type: 'number',
    label: 'Thời gian que diêm châm nến',
    min: 0.6,
    max: 3.0,
    step: 0.05,
    unit: 's',
  },
  holdDuration: {
    type: 'number',
    label: 'Thời gian giữ thổi nến',
    min: 0.8,
    max: 4.5,
    step: 0.1,
    unit: 's',
  },
  autoLightMatch: {
    type: 'toggle',
    label: 'Hiệu ứng que diêm 3D châm nến',
  },
  showBunting: {
    type: 'toggle',
    label: 'Dây cờ botanical 3D phía trên',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Hạt sáng đom đóm 3D',
  },
  showFloatingLeaves: {
    type: 'toggle',
    label: 'Lá sage & cánh cúc bay nhẹ',
  },
  burstOnExtinguish: {
    type: 'toggle',
    label: 'Bung lá & kim tuyến khi tắt nến',
  },
  autoRotateSpeed: {
    type: 'number',
    label: 'Tốc độ xoay bánh 3D',
    min: 0,
    max: 1.2,
    step: 0.04,
  },
  glowIntensity: {
    type: 'number',
    label: 'Độ sáng hào quang nến',
    min: 0.3,
    max: 2.2,
    step: 0.05,
  },
  backgroundColor: {
    type: 'color',
    label: 'Màu nền không gian',
  },
  creamColor: {
    type: 'color',
    label: 'Màu kem ngà thân bánh',
  },
  sageColor: {
    type: 'color',
    label: 'Màu xanh sage matcha',
  },
  bearColor: {
    type: 'color',
    label: 'Màu gấu bông 3D',
  },
  goldAccentColor: {
    type: 'color',
    label: 'Màu vàng nến & vòng tiến độ',
  },
  flameColor: {
    type: 'color',
    label: 'Màu ngọn lửa',
  },
  textColor: {
    type: 'color',
    label: 'Màu chữ tiêu đề',
  },
};
