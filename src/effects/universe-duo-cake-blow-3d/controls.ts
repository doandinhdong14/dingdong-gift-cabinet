import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên trên bánh kem',
    maxLength: 26,
    placeholder: 'Thảo Nhi',
  },
  age: {
    type: 'number',
    label: 'Số tuổi trên bánh',
    min: 1,
    max: 120,
    step: 1,
    unit: 'tuổi',
  },
  universePhrase: {
    type: 'text',
    label: 'Dòng chữ phụ trên tâm bánh',
    maxLength: 28,
    placeholder: 'my universe',
  },
  visualStyle: {
    type: 'select',
    label: 'Phong cách vũ trụ 3D',
    options: [
      { label: 'Đêm Sao Vũ Trụ Indigo', value: 'cosmic-indigo' },
      { label: 'Studio Mây Sáng Dịu', value: 'cloud-daylight' },
      { label: 'Tinh Vân Tím Mơ Màng', value: 'nebula-violet' },
      { label: 'Cực Quang Xanh Bạc Hà', value: 'aurora-mint' },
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
    label: 'Dây cờ sao thiên hà phía trên',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Bầu trời sao lấp lánh 3D',
  },
  showCosmicOrbits: {
    type: 'toggle',
    label: 'Hành tinh & sao quay quanh bánh',
  },
  burstOnExtinguish: {
    type: 'toggle',
    label: 'Bung bụi sao khi tắt nến',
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
  skyBlueColor: {
    type: 'color',
    label: 'Màu kem xanh trời',
  },
  creamBottomColor: {
    type: 'color',
    label: 'Màu kem trắng phía dưới',
  },
  sunCenterColor: {
    type: 'color',
    label: 'Màu vòng sáng vàng giữa bánh',
  },
  planetColor: {
    type: 'color',
    label: 'Màu hành tinh sao Thổ',
  },
  pipedTextColor: {
    type: 'color',
    label: 'Màu chữ kem viết bánh',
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
