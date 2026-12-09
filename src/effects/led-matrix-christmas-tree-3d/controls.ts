import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  treeHeight: {
    type: 'number',
    label: 'Chiều cao cây thông',
    min: 2.2,
    max: 6.2,
    step: 0.1,
    unit: 'm',
    description: 'Điều chỉnh chiều cao cây thông LED 3D theo thời gian thực',
  },
  treeRadius: {
    type: 'number',
    label: 'Độ rộng tán thông',
    min: 0.9,
    max: 2.4,
    step: 0.05,
    description: 'Bán kính phần chân tán thông',
  },
  tierCount: {
    type: 'number',
    label: 'Số tầng lá LED',
    min: 5,
    max: 14,
    step: 1,
    description: 'Số tầng tán xếp lớp tạo khối thông 3D cao ráo',
  },

  ledShape: {
    type: 'select',
    label: 'Kiểu mắt LED 3D',
    options: [
      { label: 'Pixel Vuông Sắc Nét', value: 'square' },
      { label: 'LED Bo Góc Mịn', value: 'rounded' },
      { label: 'Pha Lê Kim Cương', value: 'diamond' },
    ],
    description: 'Hình dạng từng điểm ảnh LED phát sáng sắc nét ở mọi mức zoom',
  },
  pixelDensity: {
    type: 'number',
    label: 'Mật độ điểm ảnh 3D',
    min: 1800,
    max: 9000,
    step: 200,
    description: 'Số điểm LED cấu thành tán cây thông',
  },
  pixelSize: {
    type: 'number',
    label: 'Kích cỡ & độ nét điểm LED',
    min: 0.6,
    max: 1.8,
    step: 0.05,
  },
  foliageColor: {
    type: 'color',
    label: 'Màu lá thông chính',
  },
  foliageTipColor: {
    type: 'color',
    label: 'Màu ánh vàng xanh ngọn lá',
  },

  ribbonEnabled: {
    type: 'toggle',
    label: 'Dải sáng trắng xoắn 3D',
    description: 'Dải đèn ánh sáng trắng quấn vòng quanh cây như video gốc',
  },
  ribbonColor: {
    type: 'color',
    label: 'Màu dải sáng xoắn',
  },
  ribbonTurns: {
    type: 'number',
    label: 'Số vòng quấn xoắn ốc',
    min: 2.0,
    max: 8.0,
    step: 0.5,
  },
  ornamentDensity: {
    type: 'number',
    label: 'Số đèn trang trí lấp lánh',
    min: 0,
    max: 320,
    step: 10,
  },

  starEnabled: {
    type: 'toggle',
    label: 'Ngôi sao vàng đỉnh cây',
  },
  starColor: {
    type: 'color',
    label: 'Màu ngôi sao',
  },
  giftsEnabled: {
    type: 'toggle',
    label: 'Hộp quà 3D rơi xuống gốc',
    description: '4 hộp quà nhiều màu rơi từ trên cao xuống quanh gốc cây',
  },
  floorGridEnabled: {
    type: 'toggle',
    label: 'Mặt lưới LED dưới sàn',
  },

  backgroundColor: {
    type: 'color',
    label: 'Màu nền sân khấu đêm',
  },
  starDustEnabled: {
    type: 'toggle',
    label: 'Bụi sao & tuyết nhẹ',
  },
  starDustCount: {
    type: 'number',
    label: 'Số lượng sao nền',
    min: 50,
    max: 1000,
    step: 50,
  },

  autoRotate: {
    type: 'toggle',
    label: 'Tự xoay nhẹ cây thông',
    description: 'Luôn có thể dùng tay hoặc chuột kéo xoay tự do 360°',
  },
  autoRotateSpeed: {
    type: 'number',
    label: 'Tốc độ tự xoay',
    min: 0.0,
    max: 2.5,
    step: 0.05,
  },
  buildAnimation: {
    type: 'toggle',
    label: 'Hoạt cảnh dựng cây & rơi quà',
  },
  buildDuration: {
    type: 'number',
    label: 'Thời lượng dựng cây (giây)',
    min: 2.0,
    max: 10.0,
    step: 0.5,
  },
  shimmerSweep: {
    type: 'toggle',
    label: 'Sóng ánh sáng quét ngang',
    description: 'Hiệu ứng ánh sáng trắng quét lấp lánh trên cây như trình diễn LED',
  },

  showCaption: {
    type: 'toggle',
    label: 'Hiện chữ dưới sàn',
  },
  titleText: {
    type: 'text',
    label: 'Dòng chữ chính',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
  },
  subtitleText: {
    type: 'text',
    label: 'Năm / Chú thích',
    maxLength: 60,
    placeholder: '2026',
  },
};
