import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  targetDay: {
    type: 'number',
    label: 'Ngày sinh nhật',
    min: 1,
    max: 31,
    step: 1,
    description: 'Ngày mục tiêu mà vòng quay lịch 3D sẽ dừng và khóa lại',
  },
  monthLabel: {
    type: 'text',
    label: 'Tháng hiển thị',
    maxLength: 24,
    placeholder: 'Tháng 7',
    description: 'Nhãn tháng xuất hiện bên cạnh ngày được khóa',
  },
  headlineText: {
    type: 'text',
    label: 'Tiêu đề chính',
    maxLength: 36,
    placeholder: 'Happy Birthday',
    description: 'Dòng chữ nghệ thuật phát sáng phía trên',
  },
  subWishText: {
    type: 'text',
    label: 'Lời chúc chân trang',
    maxLength: 140,
    placeholder: 'Chúc bạn một tuổi mới thật rực rỡ & hạnh phúc',
  },
  wishesText: {
    type: 'text',
    label: 'Lời chúc bay 3D (cách bởi |)',
    maxLength: 500,
    placeholder: 'Chúc mừng sinh nhật | Tuổi mới rực rỡ | Mãi hạnh phúc',
    description: 'Các thẻ lời chúc 3D bay quanh vòng quay sau khi khóa ngày',
  },
  autoStart: {
    type: 'toggle',
    label: 'Tự động quay khi mở',
    description: 'Tắt để chờ bấm vào trống lịch 3D mới bắt đầu quay',
  },
  spinDuration: {
    type: 'number',
    label: 'Thời gian quay',
    min: 1.0,
    max: 6.0,
    step: 0.1,
    unit: 's',
  },
  spinSteps: {
    type: 'number',
    label: 'Số bước lăn lịch',
    min: 6,
    max: 48,
    step: 1,
    description: 'Quãng đường số ngày chạy qua trước khi dừng',
  },
  motionIntensity: {
    type: 'number',
    label: 'Biên độ chuyển động',
    min: 0.2,
    max: 2.0,
    step: 0.05,
    unit: 'x',
  },
  orbitSpeed: {
    type: 'number',
    label: 'Tốc độ xoay vòng thiên văn',
    min: 0,
    max: 2.0,
    step: 0.05,
    unit: 'x',
  },
  backdropHighlightColor: {
    type: 'color',
    label: 'Màu tâm nền rượu vang',
  },
  backdropColor: {
    type: 'color',
    label: 'Màu viền nền tối',
  },
  goldColor: {
    type: 'color',
    label: 'Màu vàng ánh kim',
  },
  spotlightColor: {
    type: 'color',
    label: 'Màu hào quang khóa ngày',
  },
  accentColor: {
    type: 'color',
    label: 'Màu điểm nhấn bóng bay & thẻ',
  },
  showAstrolabeRings: {
    type: 'toggle',
    label: 'Vòng thiên văn 3D',
  },
  showBalloons: {
    type: 'toggle',
    label: 'Bóng bay 3D & dây uốn',
  },
  showOrbitingWishes: {
    type: 'toggle',
    label: 'Thẻ lời chúc bay 360°',
  },
  showWishBanner: {
    type: 'toggle',
    label: 'Thanh tương tác phía dưới',
  },
  sparkleCount: {
    type: 'number',
    label: 'Mật độ sao 4 cánh',
    min: 20,
    max: 320,
    step: 10,
  },
  confettiCount: {
    type: 'number',
    label: 'Số mảnh pháo giấy 3D',
    min: 0,
    max: 280,
    step: 10,
  },
  seed: {
    type: 'number',
    label: 'Mã ngẫu nhiên (Seed)',
    min: 1,
    max: 999999,
    step: 1,
  },
};
