import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  recipientName: {
    type: 'text',
    label: 'Tên trên bánh kem',
    maxLength: 26,
    placeholder: 'Minh Anh',
  },
  age: {
    type: 'number',
    label: 'Số tuổi trên bánh',
    min: 1,
    max: 120,
    step: 1,
    unit: 'tuổi',
  },
  cakeInscription: {
    type: 'text',
    label: 'Câu chữ trang trí mặt bánh',
    maxLength: 42,
    placeholder: 'bloom where you are planted ♡',
  },
  visualStyle: {
    type: 'select',
    label: 'Phong cách không gian 3D',
    options: [
      { label: 'Đêm Ánh Nến Mận Hồng', value: 'midnight-candle' },
      { label: 'Studio Pastel Sáng Dịu', value: 'pastel-studio' },
      { label: 'Hoàng Hôn Vàng Mật', value: 'golden-hour' },
      { label: 'Nhung Đỏ Anh Đào', value: 'cherry-velvet' },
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
    label: 'Dây cờ tam giác 3D phía trên',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Hạt sáng lung linh 3D',
  },
  showFloatingPetals: {
    type: 'toggle',
    label: 'Cánh hoa tulip bay nhẹ',
  },
  burstOnExtinguish: {
    type: 'toggle',
    label: 'Bung hoa & kim tuyến khi tắt nến',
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
  cakePrimaryColor: {
    type: 'color',
    label: 'Màu kem thân bánh',
  },
  tulipColor: {
    type: 'color',
    label: 'Màu hoa tulip 3D',
  },
  leafColor: {
    type: 'color',
    label: 'Màu lá xô thơm',
  },
  icingColor: {
    type: 'color',
    label: 'Màu chữ kem & ngọc trai',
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
