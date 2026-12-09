import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  headlinePrefix: {
    type: 'text',
    label: 'Tiêu đề chính (nét đứng)',
    maxLength: 40,
    placeholder: 'Happy',
  },
  headlineAccent: {
    type: 'text',
    label: 'Tiêu đề nhấn (nét nghiêng)',
    maxLength: 40,
    placeholder: 'Birthday!',
  },
  wishSubtitle: {
    type: 'text',
    label: 'Dòng phụ đề chúc mừng',
    maxLength: 90,
    placeholder: 'Make a wish & celebrate ✨',
  },
  wishCardMessage: {
    type: 'text',
    label: 'Nội dung thiệp lời chúc (khi bật thẻ)',
    maxLength: 260,
  },

  backgroundColor: {
    type: 'color',
    label: 'Màu nền studio',
  },
  domeTintColor: {
    type: 'color',
    label: 'Màu sắc lồng kính',
  },
  standColor: {
    type: 'color',
    label: 'Màu chân đế bánh',
  },
  spongeColor: {
    type: 'color',
    label: 'Màu cốt bánh bông lan',
  },
  fillingColor: {
    type: 'color',
    label: 'Màu lớp nhân kem giữa',
  },
  icingColor: {
    type: 'color',
    label: 'Màu kem phủ chảy',
  },
  headlineColor: {
    type: 'color',
    label: 'Màu chữ tiêu đề chính',
  },
  accentColor: {
    type: 'color',
    label: 'Màu chữ nhấn & điểm xuyết',
  },

  showGlassDome: {
    type: 'toggle',
    label: 'Hiển thị lồng kính 3D',
  },
  openDomeOnBurst: {
    type: 'toggle',
    label: 'Nhấc lồng kính khi nổ pháo',
    description: 'Lồng kính bay bồng lên nhẹ khi pháo giấy bung nở',
  },
  balloonCount: {
    type: 'number',
    label: 'Số lượng bóng bay pastel',
    min: 0,
    max: 8,
    step: 1,
  },
  confettiDensity: {
    type: 'number',
    label: 'Mật độ pháo giấy 3D',
    min: 60,
    max: 520,
    step: 20,
  },
  continuousConfetti: {
    type: 'toggle',
    label: 'Mưa kim tuyến rơi liên tục',
  },
  candleLitByDefault: {
    type: 'toggle',
    label: 'Tự động thắp nến',
  },
  showInteractiveButtons: {
    type: 'toggle',
    label: 'Hiện nút điều khiển 3D dưới chân đế',
  },
  autoRotateSpeed: {
    type: 'number',
    label: 'Tốc độ tự xoay bàn bánh',
    min: 0,
    max: 2.0,
    step: 0.05,
  },
  animationSpeed: {
    type: 'number',
    label: 'Tốc độ hoạt cảnh mở đầu',
    min: 0.5,
    max: 2.0,
    step: 0.1,
  },
  glowIntensity: {
    type: 'number',
    label: 'Cường độ ánh sáng & hào quang',
    min: 0.2,
    max: 2.2,
    step: 0.05,
  },
  seed: {
    type: 'number',
    label: 'Mã ngẫu nhiên (Seed)',
    min: 1,
    max: 9999,
    step: 1,
  },
};
