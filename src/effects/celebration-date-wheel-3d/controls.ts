import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  targetDay: {
    type: 'number',
    label: 'Ngày hiển thị',
    min: 1,
    max: 31,
    step: 1,
    description: 'Chọn ngày từ 1 đến 31 (VD: 17, 25, 14, 1)',
  },
  monthLabel: {
    type: 'text',
    label: 'Nhãn tháng / năm',
    maxLength: 28,
    placeholder: 'Tháng 7',
    description: 'Hiển thị bên phải ngày (VD: Tháng 7, Tháng 12, Dec)',
  },
  headlineText: {
    type: 'text',
    label: 'Câu chúc nghệ thuật',
    maxLength: 48,
    placeholder: 'Happy Birthday',
    description: 'VD: Happy Birthday, Merry Christmas, Happy New Year, Chúc Mừng Sinh Nhật...',
  },
  fontStyle: {
    type: 'select',
    label: 'Kiểu chữ nghệ thuật',
    options: [
      { label: 'Thư pháp mềm mại (Dancing Script)', value: 'calligraphy' },
      { label: 'Chữ viết tay nét nối (Pacifico)', value: 'script' },
      { label: 'Cổ điển thanh lịch (Cormorant)', value: 'royal-serif' },
      { label: 'Nét bút nghệ thuật (Charm)', value: 'charm' },
    ],
  },
  occasion: {
    type: 'select',
    label: 'Họa tiết nét vẽ đi kèm',
    description: 'Tự động đổi theo câu chúc hoặc chọn thủ công',
    options: [
      { label: 'Tự động theo câu chúc', value: 'auto' },
      { label: 'Sinh nhật (Bóng bay nét mảnh)', value: 'birthday' },
      { label: 'Giáng Sinh (Cây thông & Bông tuyết)', value: 'christmas' },
      { label: 'Năm mới (Sao & Tia pháo nhỏ)', value: 'new-year' },
      { label: 'Valentine (Trái tim đôi)', value: 'valentine' },
      { label: 'Tối giản (Sao 4 cánh)', value: 'celebration' },
    ],
  },
  subWishText: {
    type: 'text',
    label: 'Lời nhắn nhỏ bên dưới (tùy chọn)',
    maxLength: 140,
    placeholder: 'Để trống nếu muốn giữ thiệp tinh gọn như mẫu',
  },

  backdropHighlightColor: {
    type: 'color',
    label: 'Màu nền giữa',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu nền viền ngoài',
  },
  spotlightColor: {
    type: 'color',
    label: 'Màu quầng sáng nhẹ sau ngày',
  },
  goldColor: {
    type: 'color',
    label: 'Màu chữ & số chính',
  },
  accentColor: {
    type: 'color',
    label: 'Màu nét họa tiết phụ',
  },
  mutedNumeralColor: {
    type: 'color',
    label: 'Màu các ngày phụ',
  },

  autoStart: {
    type: 'toggle',
    label: 'Tự động cuộn ngày khi mở',
  },
  spinDuration: {
    type: 'number',
    label: 'Thời gian cuộn ngày',
    min: 0.8,
    max: 5.0,
    step: 0.1,
    unit: 's',
  },
  spinSteps: {
    type: 'number',
    label: 'Số ngày lướt qua',
    min: 5,
    max: 40,
    step: 1,
  },
  glowStrength: {
    type: 'number',
    label: 'Độ dịu quầng sáng',
    min: 0,
    max: 1.0,
    step: 0.05,
    description: 'Giảm xuống thấp để nền thật êm mắt',
  },
  showMotifArt: {
    type: 'toggle',
    label: 'Họa tiết nét mảnh cạnh câu chúc',
  },
  showSparkles: {
    type: 'toggle',
    label: 'Sao nhỏ lấp lánh nhẹ',
  },
  sparkleCount: {
    type: 'number',
    label: 'Số ngôi sao nhỏ',
    min: 0,
    max: 20,
    step: 1,
  },
  seed: {
    type: 'number',
    label: 'Mã vị trí sao (Seed)',
    min: 1,
    max: 999999,
    step: 1,
  },
};
