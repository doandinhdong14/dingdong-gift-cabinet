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
  eyebrowText: {
    type: 'text',
    label: 'Nhãn nhỏ phía trên',
    maxLength: 40,
    placeholder: 'MỘT ĐIỀU ƯỚC',
  },
  mainTitle: {
    type: 'text',
    label: 'Câu hỏi chọn điều ước',
    maxLength: 110,
    placeholder: 'Bây giờ... chọn một điều ước cho ngày sinh nhật của cậu.',
  },
  wish1: {
    type: 'text',
    label: 'Điều ước thẻ 1',
    maxLength: 36,
    placeholder: 'Hạnh phúc hơn',
  },
  wish2: {
    type: 'text',
    label: 'Điều ước thẻ 2',
    maxLength: 36,
    placeholder: 'Trúng Vietlott',
  },
  wish3: {
    type: 'text',
    label: 'Điều ước thẻ 3',
    maxLength: 36,
    placeholder: 'Khỏe mạnh hơn',
  },
  wish4: {
    type: 'text',
    label: 'Điều ước thẻ 4',
    maxLength: 36,
    placeholder: 'Bình yên hơn',
  },
  revealSubtitle: {
    type: 'text',
    label: 'Lời nhắn sau khi pháo hoa nổ',
    maxLength: 100,
    placeholder: 'Điều ước đã hóa sao chổi bay lên trời đêm ✨',
  },
  showLanguageToggle: {
    type: 'toggle',
    label: 'Hiện nút chuyển VN / EN',
  },

  cometDuration: {
    type: 'number',
    label: 'Thời gian sao chổi bay lên',
    min: 1.1,
    max: 3.6,
    step: 0.05,
    unit: 's',
    description: 'Thời gian thẻ biến thành sao chổi vút lên đỉnh trời đêm',
  },
  fireworkIntensity: {
    type: 'number',
    label: 'Độ rực rỡ pháo hoa',
    min: 0.5,
    max: 2.0,
    step: 0.05,
    description: 'Số lượng tia pháo hoa, hào quang và nổ kép thứ cấp',
  },
  secondaryBursts: {
    type: 'toggle',
    label: 'Bắn thêm pháo hoa phụ hai bên',
    description: 'Nổ thêm các chùm pháo hoa đồng bộ sau chùm sao chổi chính',
  },
  starDensity: {
    type: 'number',
    label: 'Mật độ sao trời đêm',
    min: 0.3,
    max: 1.5,
    step: 0.05,
  },
  fireworkPalette: {
    type: 'select',
    label: 'Bảng màu sao chổi & pháo hoa',
    options: [
      { label: 'Vàng Hồng Sakura (Mặc định)', value: 'rose-gold' },
      { label: 'Vàng Champagne Hoàng Gia', value: 'champagne-gold' },
      { label: 'Tím Hồng Cực Quang', value: 'sakura-aurora' },
      { label: 'Ngân Hà Đa Sắc', value: 'celestial-prism' },
    ],
  },

  roomBgColor: {
    type: 'color',
    label: 'Màu nền lúc chọn thẻ',
  },
  nightSkyColor: {
    type: 'color',
    label: 'Màu bầu trời đêm',
  },
  tagPaperColor: {
    type: 'color',
    label: 'Màu giấy thẻ điều ước',
  },
  ribbonColor: {
    type: 'color',
    label: 'Màu ruy băng nơ',
  },
  textColor: {
    type: 'color',
    label: 'Màu chữ tiêu đề',
  },
};
