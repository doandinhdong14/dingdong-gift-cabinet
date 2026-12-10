import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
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
    placeholder: 'Có một món quà nhỏ dành cho cậu...',
  },
  subTitle: {
    type: 'text',
    label: 'Dòng gợi ý phía dưới',
    maxLength: 110,
    placeholder: 'Nhưng trước khi mở, thổi nến trước nhé 🎂',
  },
  extinguishedText: {
    type: 'text',
    label: 'Lời nhắn sau khi tắt nến',
    maxLength: 80,
    placeholder: 'Ngọn nến đã tắt...',
  },
  showLanguageToggle: {
    type: 'toggle',
    label: 'Hiện nút chuyển VN / EN',
  },

  matchDuration: {
    type: 'number',
    label: 'Thời gian que diêm thắp nến',
    min: 0.6,
    max: 3.0,
    step: 0.05,
    unit: 's',
    description: 'Que diêm bay từ góc phải trên vào châm bấc nến',
  },
  holdDuration: {
    type: 'number',
    label: 'Thời gian nhấn giữ thổi nến',
    min: 0.8,
    max: 4.5,
    step: 0.1,
    unit: 's',
    description: 'Giữ ngọn nến đến khi vòng tròn vàng chạy đủ 100% và lửa tắt',
  },
  autoLightMatch: {
    type: 'toggle',
    label: 'Hiệu ứng que diêm châm nến',
    description: 'Bật để chạy hoạt ảnh que diêm bay vào châm lửa khi bắt đầu',
  },
  showBunting: {
    type: 'toggle',
    label: 'Dây cờ tam giác phía trên',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Hạt sáng lung linh nhẹ',
  },
  glowIntensity: {
    type: 'number',
    label: 'Độ sáng hào quang nến',
    min: 0.3,
    max: 2.0,
    step: 0.05,
  },

  backgroundColor: {
    type: 'color',
    label: 'Màu nền đêm',
  },
  cakePrimaryColor: {
    type: 'color',
    label: 'Màu thân bánh kem',
  },
  icingColor: {
    type: 'color',
    label: 'Màu kem chảy & hoa hồng',
  },
  goldAccentColor: {
    type: 'color',
    label: 'Màu viền vàng & vòng tiến độ',
  },
  flameColor: {
    type: 'color',
    label: 'Màu ngọn lửa nến',
  },
  textColor: {
    type: 'color',
    label: 'Màu chữ chính',
  },
};
