import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  introTitle: {
    type: 'text',
    label: 'Tiêu đề màn khối ảnh 3D',
    maxLength: 60,
    placeholder: 'Happy birthday bé iu',
  },
  cakeHeadlineTop: {
    type: 'text',
    label: 'Chữ nổi dòng 1 (bánh kem)',
    maxLength: 30,
    placeholder: 'Happy',
  },
  cakeHeadlineBottom: {
    type: 'text',
    label: 'Chữ nổi dòng 2 (bánh kem)',
    maxLength: 30,
    placeholder: 'Birthday',
  },
  blowButtonText: {
    type: 'text',
    label: 'Nhãn nút thổi nến',
    maxLength: 30,
  },
  cutPromptText: {
    type: 'text',
    label: 'Hướng dẫn vuốt cắt bánh',
    maxLength: 80,
  },
  letterTitle: {
    type: 'text',
    label: 'Tiêu đề trong lá thư',
    maxLength: 50,
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung lời chúc gõ chữ',
    maxLength: 600,
  },
  typingSpeed: {
    type: 'number',
    label: 'Tốc độ gõ chữ thư (ký tự/s)',
    min: 8,
    max: 60,
    step: 1,
  },
  photos: {
    type: 'repeater',
    label: 'Bộ ảnh kỷ niệm (Cube, Bánh & Polaroid)',
    description: 'Thay thế hoặc thêm ảnh riêng để hiển thị trên khối 3D, bánh kem, lá thư và Polaroid',
    min: 1,
    max: 12,
    itemSchema: {
      url: {
        type: 'media',
        label: 'Chọn ảnh',
        mediaType: 'image',
      },
    },
  },
  cubeSpinSpeed: {
    type: 'number',
    label: 'Tốc độ xoay khối ảnh 3D',
    min: 0,
    max: 2.0,
    step: 0.05,
  },
  cakeSpinSpeed: {
    type: 'number',
    label: 'Tốc độ xoay bánh kem 3D',
    min: 0,
    max: 1.5,
    step: 0.05,
  },
  cubeAutoPeek: {
    type: 'toggle',
    label: 'Tự động hé mở khối ảnh theo nhịp',
    description: 'Ngoài việc rê chuột để bung 6 mặt khối ảnh, có thể bật tự động hé mở nhẹ',
  },
  cutsRequired: {
    type: 'number',
    label: 'Số nhát vuốt cắt bánh',
    min: 1,
    max: 5,
    step: 1,
    unit: 'nhát',
  },
  showDecorStickers: {
    type: 'toggle',
    label: 'Dây cờ tam giác & sticker góc',
  },
  showPartyHat: {
    type: 'toggle',
    label: 'Mũ tiệc kim tuyến trên chữ Happy',
  },
  confettiIntensity: {
    type: 'number',
    label: 'Mật độ pháo tim & sao bung nổ',
    min: 0.2,
    max: 2.0,
    step: 0.1,
  },
  polaroidTunnelSpeed: {
    type: 'number',
    label: 'Tốc độ dòng ảnh Polaroid 3D',
    min: 0.2,
    max: 2.5,
    step: 0.1,
  },
  backdropCenterColor: {
    type: 'color',
    label: 'Màu tâm nền hồng phấn',
  },
  backdropEdgeColor: {
    type: 'color',
    label: 'Màu viền nền hồng phấn',
  },
  introTextColor: {
    type: 'color',
    label: 'Màu chữ viết tay mở đầu',
  },
  headlineColor: {
    type: 'color',
    label: 'Màu chữ Happy Birthday',
  },
  headlineOutlineColor: {
    type: 'color',
    label: 'Màu viền chữ Happy Birthday',
  },
  letterFrameColor: {
    type: 'color',
    label: 'Màu khung viền lá thư',
  },
  letterPaperColor: {
    type: 'color',
    label: 'Màu giấy kem lá thư',
  },
  buntingColorA: {
    type: 'color',
    label: 'Màu cờ dây tam giác 1',
  },
  buntingColorB: {
    type: 'color',
    label: 'Màu cờ dây tam giác 2',
  },
  flameColor: {
    type: 'color',
    label: 'Màu ngọn lửa nến',
  },
  cutSlashColor: {
    type: 'color',
    label: 'Màu vệt dao cắt ánh vàng',
  },
  spongeColor: {
    type: 'color',
    label: 'Màu cốt bánh kem bên trong',
  },
};
