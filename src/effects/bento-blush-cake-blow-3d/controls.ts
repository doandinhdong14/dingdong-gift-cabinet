import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên trên bánh bento',
    maxLength: 26,
    placeholder: 'Ngọc Huyền',
  },
  age: {
    type: 'number',
    label: 'Số tuổi trên bánh',
    min: 1,
    max: 120,
    step: 1,
    unit: 'tuổi',
  },
  visualStyle: {
    type: 'select',
    label: 'Phong cách không gian 3D',
    options: [
      { label: 'Đêm Tiệm Bánh Ấm Áp', value: 'cozy-bento-night' },
      { label: 'Sáng Tiệm Kem Hàn Quốc', value: 'morning-bakery' },
      { label: 'Hoàng Hôn Đào Mật', value: 'peach-sunset' },
      { label: 'Latte Dâu Ngọt Ngào', value: 'berry-latte' },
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
    label: 'Dây đèn / cờ lễ hội phía trên',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Hạt sáng lung linh 3D',
  },
  showFloatingDaisies: {
    type: 'toggle',
    label: 'Hoa cúc & cánh hoa bay nhẹ',
  },
  burstOnExtinguish: {
    type: 'toggle',
    label: 'Bung sao & cánh hoa khi tắt nến',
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
  cakeBaseColor: {
    type: 'color',
    label: 'Màu kem vani bánh bento',
  },
  blushCenterColor: {
    type: 'color',
    label: 'Màu má hồng tâm bánh',
  },
  boxColor: {
    type: 'color',
    label: 'Màu hộp bento giấy bã mía',
  },
  icingColor: {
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
