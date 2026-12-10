import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  // 1. KÍCH THƯỚC & TÁN CÂY THÔNG 3D
  treeHeight: {
    type: 'number',
    label: 'Chiều cao cây thông',
    min: 2.2,
    max: 4.8,
    step: 0.05,
    unit: 'm',
    description: 'Điều chỉnh độ cao tổng thể của cây thông Noel 3D',
  },
  treeWidth: {
    type: 'number',
    label: 'Độ xòe tán lá',
    min: 0.85,
    max: 2.1,
    step: 0.05,
    description: 'Độ rộng các tầng cành thông ở chân cây',
  },
  tierCount: {
    type: 'number',
    label: 'Số tầng cành thông',
    min: 5,
    max: 12,
    step: 1,
    description: 'Số lớp tán lá xếp tầng mềm mại quanh cây',
  },

  // 2. BẢNG MÀU CÂY THÔNG PHONG CÁCH TRANH VẼ
  foliageColor: {
    type: 'color',
    label: 'Màu xanh lá thông',
    description: 'Tông xanh thông trầm ấm kiểu màu bột',
  },
  foliageHighlightColor: {
    type: 'color',
    label: 'Màu ánh sáng ngọn cành',
    description: 'Sắc xanh rêu dịu ở bề mặt trên và đầu nhánh lá',
  },
  trunkColor: {
    type: 'color',
    label: 'Màu thân gỗ',
  },

  // 3. DÂY ĐÈN ĐOM ĐÓM & NGÔI SAO ĐỈNH CÂY
  garlandEnabled: {
    type: 'toggle',
    label: 'Dây đèn đom đóm quấn cây',
    description: 'Dây đèn mảnh màu vàng ấm rủ cong mềm mại quanh tán thông',
  },
  garlandTurns: {
    type: 'number',
    label: 'Số vòng quấn dây đèn',
    min: 2.0,
    max: 7.0,
    step: 0.2,
  },
  bulbCount: {
    type: 'number',
    label: 'Số bóng đèn ấm',
    min: 16,
    max: 100,
    step: 2,
  },
  wireColor: {
    type: 'color',
    label: 'Màu dây sợi mảnh',
  },
  lightColor: {
    type: 'color',
    label: 'Màu ánh sáng bóng đèn',
  },
  starEnabled: {
    type: 'toggle',
    label: 'Ngôi sao phát sáng trên đỉnh',
  },
  starColor: {
    type: 'color',
    label: 'Màu ngôi sao',
  },
  lightGlow: {
    type: 'number',
    label: 'Độ rực ấm của đèn & sao',
    min: 0.2,
    max: 2.0,
    step: 0.05,
  },
  twinkleSpeed: {
    type: 'number',
    label: 'Tốc độ lấp lánh',
    min: 0.0,
    max: 2.5,
    step: 0.1,
  },

  // 4. NỀN BẦU TRỜI, ĐỒI TUYẾT & TUYẾT RƠI
  skyTopColor: {
    type: 'color',
    label: 'Màu bầu trời mùa đông',
    description: 'Tông xanh xám dịu như bức tranh minh họa mẫu',
  },
  skyHorizonColor: {
    type: 'color',
    label: 'Màu sương chân trời',
  },
  snowHillColor: {
    type: 'color',
    label: 'Màu đồi tuyết trắng kem',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Tuyết rơi êm đềm',
  },
  snowCount: {
    type: 'number',
    label: 'Mật độ bông tuyết',
    min: 40,
    max: 800,
    step: 20,
  },
  snowSpeed: {
    type: 'number',
    label: 'Tốc độ tuyết rơi',
    min: 0.1,
    max: 2.0,
    step: 0.05,
  },

  // 5. CHUYỂN ĐỘNG 3D & LỜI CHÚC TÙY CHỌN
  autoRotate: {
    type: 'toggle',
    label: 'Tự xoay nhẹ 360°',
    description: 'Bạn luôn có thể kéo tay/chuột xoay ngắm 360° bất kỳ lúc nào',
  },
  autoRotateSpeed: {
    type: 'number',
    label: 'Tốc độ tự xoay',
    min: 0.0,
    max: 1.5,
    step: 0.05,
  },
  breezeSway: {
    type: 'toggle',
    label: 'Gió đông khẽ lay cành',
  },
  showCaption: {
    type: 'toggle',
    label: 'Hiện lời chúc dưới gốc cây',
  },
  titleText: {
    type: 'text',
    label: 'Dòng chữ chính',
    maxLength: 48,
    placeholder: 'Merry Christmas',
  },
  subtitleText: {
    type: 'text',
    label: 'Dòng chữ phụ',
    maxLength: 72,
    placeholder: 'Warm Wishes & Winter Peace',
  },
  seed: {
    type: 'number',
    label: 'Mã dáng cành & tuyết',
    min: 1,
    max: 9999,
    step: 1,
  },
};
