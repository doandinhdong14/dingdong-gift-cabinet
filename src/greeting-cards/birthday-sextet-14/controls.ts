import type { UnifiedCardConfig } from './config';

export interface NumberControl {
  type: 'number';
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  description?: string;
}
export interface ToggleControl {
  type: 'toggle';
  label: string;
  description?: string;
}
export interface ColorControl {
  type: 'color';
  label: string;
  description?: string;
}
export interface TextControl {
  type: 'text';
  label: string;
  maxLength?: number;
  placeholder?: string;
  description?: string;
}
export interface SelectControl {
  type: 'select';
  label: string;
  options: Array<{ label: string; value: string | number }>;
  description?: string;
}
export interface GroupControl {
  type: 'group';
  label: string;
  description?: string;
  collapsed?: boolean;
  controls: Record<string, CardControlDefinition>;
}
export type CardControlDefinition =
  | NumberControl
  | ToggleControl
  | ColorControl
  | TextControl
  | SelectControl
  | GroupControl;

export type CardControlsSchema = Partial<Record<keyof UnifiedCardConfig, CardControlDefinition>> &
  Record<string, CardControlDefinition>;

export const controls: CardControlsSchema = {
  headline: { type: 'text', label: 'Tiêu đề chính (đồng bộ)', maxLength: 60, placeholder: 'Happy Birthday' },
  subtitle: { type: 'text', label: 'Phụ đề chung', maxLength: 90 },
  recipientName: { type: 'text', label: 'Tên người nhận (đồng bộ bánh & trái tim)', maxLength: 40 },
  senderName: { type: 'text', label: 'Tên người gửi / chữ ký cuối thư', maxLength: 60 },
  age: { type: 'number', label: 'Tuổi (đồng bộ bánh kem 3D)', min: 1, max: 120, step: 1 },
  greetingTitle: { type: 'text', label: 'Lời chào đầu thư', maxLength: 60 },
  letterMessage: { type: 'text', label: 'Nội dung bức thư sinh nhật', maxLength: 700 },
  floatingWishes: { type: 'text', label: 'Lời chúc bay vũ trụ (ngăn cách bằng dấu | )', maxLength: 2400 },
  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc tổng thể',
    options: [
      { label: 'Nguyên bản từng Card (Mặc định)', value: 'birthday-original' },
      { label: 'Vàng Hồng Sinh Nhật', value: 'birthday-rose-gold' },
      { label: 'Đêm Tiệc Champagne', value: 'birthday-champagne-night' },
      { label: 'Hồng Phấn Ngọt Ngào', value: 'birthday-pastel-blush' },
      { label: 'Vườn Matcha Dịu Mát', value: 'birthday-matcha-garden' },
    ],
  },
  accentColor: { type: 'color', label: 'Màu nhấn chủ đạo' },
  glowColor: { type: 'color', label: 'Màu hào quang ánh sáng' },
  soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở thiệp' },
  showStageNavigation: { type: 'toggle', label: 'Hiện thanh chuyển nhanh 6 Card' },
  initialStage: {
    type: 'select',
    label: 'Màn mở đầu khi vào thiệp',
    options: [
      { label: '1. Bông Hồng 3D Mở Quà (Card 3)', value: 'card-3' },
      { label: '2. Thiệp Thư Hồng Phấn Vàng Kim (Card 41)', value: 'card-41' },
      { label: '3. Bánh Kem Hoa Tulip 3D (Card 60)', value: 'card-60' },
      { label: '4. Điều Ước Sao Chổi & Pháo Hoa (Card 36)', value: 'card-36' },
      { label: '5. Vũ Trụ Lời Chúc & Ảnh 3D (Card 2)', value: 'card-2' },
      { label: '6. Trái Tim Chữ Bay Sinh Nhật (Card 12)', value: 'card-12' },
    ],
  },
  card3: {
    type: 'group',
    label: 'Chi tiết Card 3 — Bông Hồng 3D Mở Quà',
    collapsed: true,
    controls: {
      messageText: { type: 'text', label: 'Lời nhắn trước khi mở hoa', maxLength: 120 },
      buttonText: { type: 'text', label: 'Chữ trên nút mở quà', maxLength: 60 },
      destinationTitle: { type: 'text', label: 'Tiêu đề thẻ quà sau khi nở', maxLength: 80 },
      destinationBody: { type: 'text', label: 'Lời chúc thẻ quà sau khi nở', maxLength: 300 },
      petalColor: { type: 'color', label: 'Màu cánh hoa hồng' },
      petalInnerColor: { type: 'color', label: 'Màu tâm hoa' },
      petalEdgeColor: { type: 'color', label: 'Màu viền cánh' },
      backgroundColor: { type: 'color', label: 'Màu nền' },
      bloomDuration: { type: 'number', label: 'Thời gian nở hoa', min: 0.8, max: 4.0, step: 0.1, unit: 's' },
      flyingPetalsCount: { type: 'number', label: 'Số cánh hoa bay', min: 15, max: 140, step: 5 },
    },
  },
  card41: {
    type: 'group',
    label: 'Chi tiết Card 41 — Thiệp Thư Chúc Mừng',
    collapsed: true,
    controls: {
      greetingTitle: { type: 'text', label: 'Lời chào riêng (trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      letterMessage: { type: 'text', label: 'Nội dung thư riêng (trống = đồng bộ)', maxLength: 600, placeholder: 'Để trống để đồng bộ chung' },
      signatureText: { type: 'text', label: 'Chữ ký riêng (trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      revealSpeed: { type: 'number', label: 'Tốc độ viết chữ', min: 6, max: 50, step: 1, unit: 'ch/s' },
      revealStyle: {
        type: 'select',
        label: 'Hiệu ứng chữ xuất hiện',
        options: [
          { label: 'Glow Flow (Ánh sáng)', value: 'glow-flow' },
          { label: 'Sparkle Pen (Bút lấp lánh)', value: 'sparkle-pen' },
          { label: 'Ink Fade (Mực êm dịu)', value: 'ink-fade' },
        ],
      },
      fontSize: { type: 'number', label: 'Cỡ chữ thư', min: 12, max: 22, step: 1, unit: 'px' },
      particlesEnabled: { type: 'toggle', label: 'Hạt sáng bay quanh thư' },
      tiltEnabled: { type: 'toggle', label: 'Hiệu ứng nghiêng 3D theo chuột' },
      soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở thiệp' },
    },
  },
  card60: {
    type: 'group',
    label: 'Chi tiết Card 60 — Bánh Kem Tulip 3D',
    collapsed: true,
    controls: {
      recipientName: { type: 'text', label: 'Tên trên thẻ bánh (trống = đồng bộ)', maxLength: 32, placeholder: 'Để trống để đồng bộ chung' },
      age: { type: 'number', label: 'Tuổi riêng trên bánh (0 = đồng bộ)', min: 0, max: 120, step: 1 },
      cakeInscription: { type: 'text', label: 'Dòng chữ trên mặt bánh', maxLength: 40 },
      language: { type: 'select', label: 'Ngôn ngữ', options: [{ label: 'Tiếng Việt', value: 'vi' }, { label: 'English', value: 'en' }] },
      mainTitle: { type: 'text', label: 'Tiêu đề trên màn hình', maxLength: 90 },
      subTitle: { type: 'text', label: 'Phụ đề hướng dẫn', maxLength: 110 },
      extinguishedText: { type: 'text', label: 'Lời chúc sau khi thổi & cắt bánh', maxLength: 90 },
      visualStyle: {
        type: 'select',
        label: 'Phong cách ánh sáng bánh Tulip',
        options: [
          { label: 'Midnight Candle (Đêm nến)', value: 'midnight-candle' },
          { label: 'Golden Hour (Hoàng hôn vàng)', value: 'golden-hour' },
          { label: 'Cherry Velvet (Nhung anh đào)', value: 'cherry-velvet' },
          { label: 'Pastel Studio (Sáng dịu)', value: 'pastel-studio' },
        ],
      },
      autoLightMatch: { type: 'toggle', label: 'Tự thắp nến mở màn' },
      holdDuration: { type: 'number', label: 'Thời gian giữ thổi nến', min: 0.8, max: 5.0, step: 0.1, unit: 's' },
      showBunting: { type: 'toggle', label: 'Hiện dây cờ' },
      showFloatingPetals: { type: 'toggle', label: 'Hiện cánh hoa bay' },
      burstOnExtinguish: { type: 'toggle', label: 'Pháo hoa khi cắt bánh' },
    },
  },
  card36: {
    type: 'group',
    label: 'Chi tiết Card 36 — Điều Ước Sao Chổi & Pháo Hoa',
    collapsed: true,
    controls: {
      language: { type: 'select', label: 'Ngôn ngữ', options: [{ label: 'Tiếng Việt', value: 'vi' }, { label: 'English', value: 'en' }] },
      eyebrowText: { type: 'text', label: 'Nhãn nhỏ phía trên', maxLength: 40 },
      mainTitle: { type: 'text', label: 'Câu hỏi chọn điều ước', maxLength: 110 },
      wish1: { type: 'text', label: 'Điều ước thẻ 1', maxLength: 40 },
      wish2: { type: 'text', label: 'Điều ước thẻ 2', maxLength: 40 },
      wish3: { type: 'text', label: 'Điều ước thẻ 3', maxLength: 40 },
      wish4: { type: 'text', label: 'Điều ước thẻ 4', maxLength: 40 },
      revealSubtitle: { type: 'text', label: 'Lời nhắn khi sao chổi nổ', maxLength: 90 },
      fireworkPalette: {
        type: 'select',
        label: 'Bảng màu pháo hoa',
        options: [
          { label: 'Rose Gold (Hồng vàng)', value: 'rose-gold' },
          { label: 'Champagne Gold (Vàng sâm panh)', value: 'champagne-gold' },
          { label: 'Sakura Aurora (Anh đào cực quang)', value: 'sakura-aurora' },
          { label: 'Celestial Prism (Ngân hà lăng kính)', value: 'celestial-prism' },
        ],
      },
      cometDuration: { type: 'number', label: 'Thời gian sao chổi bay', min: 1.0, max: 3.5, step: 0.1, unit: 's' },
      fireworkIntensity: { type: 'number', label: 'Độ rực pháo hoa', min: 0.5, max: 2.0, step: 0.1, unit: 'x' },
      secondaryBursts: { type: 'toggle', label: 'Pháo hoa phụ liên hoàn' },
    },
  },
  card2: {
    type: 'group',
    label: 'Chi tiết Card 2 — Vũ Trụ Lời Chúc & Ảnh 3D',
    collapsed: true,
    controls: {
      wishesText: { type: 'text', label: 'Câu chúc bay riêng (trống = đồng bộ)', maxLength: 2400, placeholder: 'Để trống để đồng bộ chung' },
      textCount: { type: 'number', label: 'Số lượng câu chúc bay', min: 30, max: 200, step: 10 },
      photoCount: { type: 'number', label: 'Số khung ảnh bay', min: 0, max: 30, step: 1 },
      heartCount: { type: 'number', label: 'Số trái tim 3D', min: 0, max: 60, step: 2 },
      rotationSpeed: { type: 'number', label: 'Tốc độ tự xoay vũ trụ', min: -10, max: 10, step: 0.5 },
      textColor: { type: 'color', label: 'Màu chữ' },
      glowColor: { type: 'color', label: 'Màu hào quang' },
      heartColor: { type: 'color', label: 'Màu trái tim 3D' },
      showIntro: { type: 'toggle', label: 'Hiện nút Chạm mở vũ trụ' },
      driftSpeed: { type: 'number', label: 'Tốc độ rơi lơ lửng', min: 0, max: 3.0, step: 0.05 },
    },
  },
  card12: {
    type: 'group',
    label: 'Chi tiết Card 12 — Trái Tim Chữ Bay Sinh Nhật',
    collapsed: true,
    controls: {
      occasionTheme: {
        type: 'select',
        label: 'Chủ đề Card 12',
        options: [
          { label: 'Sinh Nhật (Mặc định)', value: 'birthday' },
          { label: 'Valentine', value: 'valentine' },
          { label: 'Tán tỉnh / Crush', value: 'flirt' },
          { label: 'Giáng Sinh', value: 'christmas' },
        ],
      },
      backgroundMode: {
        type: 'select',
        label: 'Nền Sinh Nhật (Tối Ngân Hà / Sáng Cute)',
        options: [
          { label: 'Đêm Tiệc Champagne (Dark)', value: 'dark' },
          { label: 'Pastel Kẹo Mút Dễ Thương (Light)', value: 'light' },
        ],
      },
      heartText: { type: 'text', label: 'Tên bay vòng trái tim (trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ Tên người nhận' },
      headline: { type: 'text', label: 'Dòng kết thúc chính', maxLength: 60 },
      subheadline: { type: 'text', label: 'Phụ đề kết thúc (trống = đồng bộ)', maxLength: 90, placeholder: 'Để trống để đồng bộ chung' },
      speed: { type: 'number', label: 'Tốc độ quỹ đạo chữ', min: 0.5, max: 2.0, step: 0.1, unit: 'x' },
      heartScale: { type: 'number', label: 'Cỡ trái tim 3D', min: 0.5, max: 1.2, step: 0.04 },
      autoRotate: { type: 'toggle', label: 'Tự động xoay khối trái tim' },
    },
  },
};
