import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  wishesText: {
    type: 'text',
    label: 'Danh sách lời chúc (cách nhau bởi |)',
    maxLength: 1200,
    placeholder: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
    description: 'Nhập các câu chúc Giáng sinh, phân tách bằng dấu |',
  },
  textCount: {
    type: 'number',
    label: 'Số lượng câu chúc bay',
    min: 20,
    max: 180,
    step: 5,
  },
  textColor: {
    type: 'color',
    label: 'Màu chữ lõi',
  },
  glowEnabled: {
    type: 'toggle',
    label: 'Phát sáng hào quang chữ',
  },
  glowColor: {
    type: 'color',
    label: 'Màu hào quang chữ',
  },
  glowIntensity: {
    type: 'number',
    label: 'Cường độ phát sáng',
    min: 0.0,
    max: 2.5,
    step: 0.05,
  },
  glowSpread: {
    type: 'number',
    label: 'Độ lan hào quang',
    min: 0.1,
    max: 1.2,
    step: 0.05,
  },
  textScale: {
    type: 'number',
    label: 'Kích thước chữ',
    min: 0.5,
    max: 2.0,
    step: 0.05,
  },

  photoCount: {
    type: 'number',
    label: 'Số lượng ảnh kỷ niệm',
    min: 0,
    max: 32,
    step: 1,
  },
  photoScale: {
    type: 'number',
    label: 'Kích thước khung ảnh',
    min: 0.35,
    max: 1.8,
    step: 0.05,
  },
  photoCornerRadius: {
    type: 'number',
    label: 'Độ bo góc ảnh',
    min: 0.0,
    max: 0.22,
    step: 0.01,
  },
  customPhoto1: {
    type: 'media',
    label: 'Ảnh kỷ niệm 1 (tùy chọn)',
    mediaType: 'image',
  },
  customPhoto2: {
    type: 'media',
    label: 'Ảnh kỷ niệm 2 (tùy chọn)',
    mediaType: 'image',
  },
  customPhoto3: {
    type: 'media',
    label: 'Ảnh kỷ niệm 3 (tùy chọn)',
    mediaType: 'image',
  },
  customPhoto4: {
    type: 'media',
    label: 'Ảnh kỷ niệm 4 (tùy chọn)',
    mediaType: 'image',
  },

  showVillageProps: {
    type: 'toggle',
    label: 'Hiện nhà gỗ, người tuyết & phong bì',
    description: 'Nhấp vào phong bì đỏ giữa thung lũng để bắn tia sáng',
  },
  pineDensity: {
    type: 'number',
    label: 'Mật độ rừng thông tuyết',
    min: 30,
    max: 180,
    step: 4,
  },
  snowTerrainColor: {
    type: 'color',
    label: 'Sắc ánh trăng trên mặt tuyết',
  },
  cabinWindowGlow: {
    type: 'number',
    label: 'Độ ấm ánh đèn cửa sổ nhà gỗ',
    min: 0.2,
    max: 2.5,
    step: 0.05,
  },
  skyColor: {
    type: 'color',
    label: 'Màu bầu trời đêm',
  },

  snowflakeCount: {
    type: 'number',
    label: 'Số lượng hoa tuyết 6 cánh',
    min: 20,
    max: 320,
    step: 10,
  },
  snowOrbCount: {
    type: 'number',
    label: 'Số hạt tuyết bokeh lung linh',
    min: 20,
    max: 480,
    step: 10,
  },
  snowFallSpeed: {
    type: 'number',
    label: 'Tốc độ tuyết rơi',
    min: 0.1,
    max: 2.5,
    step: 0.05,
  },

  driftEnabled: {
    type: 'toggle',
    label: 'Trôi lời chúc & ảnh liên tục',
  },
  driftSpeed: {
    type: 'number',
    label: 'Tốc độ trôi lời chúc',
    min: 0.0,
    max: 1.5,
    step: 0.05,
  },
  cloudSpinSpeed: {
    type: 'number',
    label: 'Tốc độ xoay vòng không gian',
    min: -10,
    max: 10,
    step: 0.2,
    unit: '°/s',
  },
  seed: {
    type: 'number',
    label: 'Mã bố cục (Seed)',
    min: 1,
    max: 9999,
    step: 1,
  },
};
