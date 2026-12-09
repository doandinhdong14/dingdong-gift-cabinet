import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  autoStart: {
    type: 'toggle',
    label: 'Tự động phát',
    description: 'Bỏ qua nút Start và chạy thẳng mạch hoạt cảnh',
  },
  introSpeed: {
    type: 'number',
    label: 'Tốc độ intro',
    min: 0.4,
    max: 2.5,
    step: 0.1,
    unit: 'x',
    description: 'Tốc độ vẽ cây thông ánh sáng và chữ hạt chấm',
  },
  startLabel: {
    type: 'text',
    label: 'Nhãn nút Start',
    maxLength: 24,
    placeholder: 'Start',
    description: 'Chữ hiển thị trên nút mở đầu',
  },
  dotWordOne: {
    type: 'text',
    label: 'Chữ hạt chấm 1',
    maxLength: 20,
    placeholder: 'Merry',
    description: 'Từ đầu tiên hiện lên bằng lưới hạt sáng',
  },
  dotWordTwo: {
    type: 'text',
    label: 'Chữ hạt chấm 2',
    maxLength: 24,
    placeholder: 'Christmas',
    description: 'Từ thứ hai biến hình trước khi mở vũ trụ lời chúc',
  },
  wishesText: {
    type: 'text',
    label: 'Các lời chúc (cách bởi |)',
    maxLength: 600,
    placeholder: 'Giáng sinh an lành | Giáng sinh vui vẻ | Merry Christmas',
    description: 'Mỗi lời chúc cách nhau bởi dấu | hoặc xuống dòng',
  },
  textCount: {
    type: 'number',
    label: 'Mật độ lời chúc',
    min: 12,
    max: 110,
    step: 4,
    description: 'Số dòng lời chúc 3D bay trong không gian',
  },
  fontStyle: {
    type: 'select',
    label: 'Kiểu chữ lời chúc',
    options: [
      { value: 'script', label: 'Nét nghiêng lễ hội (chuẩn video)' },
      { value: 'bold', label: 'Nét thẳng đậm rõ (giống Card 25)' },
    ],
  },
  textColor: {
    type: 'color',
    label: 'Màu chữ',
  },
  glowEnabled: {
    type: 'toggle',
    label: 'Phát sáng viền chữ',
  },
  glowColor: {
    type: 'color',
    label: 'Màu hào quang chữ',
  },
  glowIntensity: {
    type: 'number',
    label: 'Cường độ phát sáng',
    min: 0,
    max: 2.0,
    step: 0.05,
  },
  textScale: {
    type: 'number',
    label: 'Cỡ chữ 3D',
    min: 0.6,
    max: 1.8,
    step: 0.05,
    unit: 'x',
  },
  showFestiveFrame: {
    type: 'toggle',
    label: 'Khung viền Noel',
    description: 'Hiển thị tán thông, ông già Noel, người tuyết và quả châu',
  },
  backdropHighlightColor: {
    type: 'color',
    label: 'Màu đỏ tâm nền',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu viền nền',
  },
  treeGoldColor: {
    type: 'color',
    label: 'Màu vàng cây thông',
  },
  snowCount: {
    type: 'number',
    label: 'Số hạt tuyết rơi',
    min: 0,
    max: 420,
    step: 15,
  },
  ornamentCount: {
    type: 'number',
    label: 'Vật trang trí bay 3D',
    min: 0,
    max: 48,
    step: 2,
    description: 'Hộp quà, người tuyết nhỏ và bông tuyết bay trong vũ trụ',
  },
  driftEnabled: {
    type: 'toggle',
    label: 'Tự động trôi & xoay',
  },
  driftSpeed: {
    type: 'number',
    label: 'Tốc độ lời chúc trôi',
    min: 0,
    max: 2.0,
    step: 0.05,
  },
  cloudSpinSpeed: {
    type: 'number',
    label: 'Xoay vũ trụ 3D',
    min: 0,
    max: 2.5,
    step: 0.05,
  },
  seed: {
    type: 'number',
    label: 'Hạt giống bố cục',
    min: 1,
    max: 99999,
    step: 1,
  },
};
