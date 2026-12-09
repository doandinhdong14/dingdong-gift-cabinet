import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  // 1. KÍCH THƯỚC & HÌNH DÁNG CÂY THÔNG 3D
  treeHeight: {
    type: 'number',
    label: 'Chiều cao cây thông',
    min: 1.8,
    max: 5.5,
    step: 0.1,
    unit: 'm',
    description: 'Kéo để điều chỉnh chiều cao cây thông Noel 3D theo thời gian thực',
  },
  treeRadius: {
    type: 'number',
    label: 'Độ rộng tán thông',
    min: 0.8,
    max: 2.4,
    step: 0.05,
    description: 'Bán kính tán lá phía dưới gốc cây',
  },
  tierCount: {
    type: 'number',
    label: 'Số tầng tán lá',
    min: 4,
    max: 12,
    step: 1,
    description: 'Số lớp tầng cành thông xếp chồng tạo khối 3D',
  },

  // 2. CHẤT LIỆU KÝ TỰ ASCII & ĐỘ NÉT
  asciiCharset: {
    type: 'select',
    label: 'Bộ ký tự ASCII',
    options: [
      { label: 'Cổ điển (* # + ~ . @)', value: 'classic' },
      { label: 'Mã lập trình (0 1 { } < >)', value: 'code' },
      { label: 'Lễ hội (✦ ❄ ★ ♥ *)', value: 'festive' },
    ],
    description: 'Kiểu ký tự tạo nên tán cây và ánh sáng',
  },
  glyphDensity: {
    type: 'number',
    label: 'Mật độ ký tự 3D',
    min: 1200,
    max: 8000,
    step: 200,
    description: 'Số lượng ký tự phát sáng cấu thành khối cây thông',
  },
  glyphSize: {
    type: 'number',
    label: 'Kích cỡ & độ nét chữ',
    min: 0.6,
    max: 2.0,
    step: 0.05,
    description: 'Điều chỉnh kích thước hiển thị từng ký tự ASCII',
  },
  foliageColor: {
    type: 'color',
    label: 'Màu lá thông chính',
    description: 'Tông màu xanh ngọc bích chủ đạo của cây thông',
  },
  foliageHighlightColor: {
    type: 'color',
    label: 'Màu ánh sáng ngọn lá',
    description: 'Sắc sáng chuyển màu ở rìa tán và đỉnh ngọn',
  },

  // 3. RUY-BĂNG & ĐÈN TRANG TRÍ
  garlandEnabled: {
    type: 'toggle',
    label: 'Dây ruy-băng xoắn 3D',
    description: 'Dải ruy-băng ký tự quấn 360° quanh tán thông',
  },
  garlandColor: {
    type: 'color',
    label: 'Màu dây ruy-băng',
  },
  garlandTurns: {
    type: 'number',
    label: 'Số vòng quấn ruy-băng',
    min: 2.0,
    max: 8.0,
    step: 0.5,
  },
  ornamentDensity: {
    type: 'number',
    label: 'Số đèn lấp lánh',
    min: 0,
    max: 320,
    step: 10,
    description: 'Các điểm đèn màu vàng, đỏ, xanh nhấp nháy trên tán cây',
  },

  // 4. NGÔI SAO & HỘP QUÀ 3D
  starEnabled: {
    type: 'toggle',
    label: 'Ngôi sao đỉnh cây 3D',
    description: 'Ngôi sao 5 cánh phát sáng xoay nhẹ trên đỉnh ngọn',
  },
  starColor: {
    type: 'color',
    label: 'Màu ngôi sao',
  },
  giftsEnabled: {
    type: 'toggle',
    label: 'Hộp quà ASCII 3D dưới gốc',
    description: 'Ba hộp quà 3D thắt nơ đặt quanh gốc thông',
  },

  // 5. BẦU TRỜI ĐÊM & TUYẾT RƠI
  backgroundColor: {
    type: 'color',
    label: 'Màu nền trời đêm',
  },
  snowEnabled: {
    type: 'toggle',
    label: 'Bầu trời sao & Tuyết rơi',
  },
  snowCount: {
    type: 'number',
    label: 'Mật độ sao & tuyết',
    min: 50,
    max: 1200,
    step: 50,
  },

  // 6. TƯƠNG TÁC & HOẠT CẢNH
  autoRotate: {
    type: 'toggle',
    label: 'Tự xoay nhẹ cây thông',
    description: 'Bạn luôn có thể dùng tay hoặc chuột kéo xoay 360° bất kỳ lúc nào',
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
    label: 'Hiệu ứng dựng cây từ gốc',
    description: 'Các tầng ký tự mọc dần từ thân lên đỉnh khi bắt đầu / Chạy lại',
  },
  buildDuration: {
    type: 'number',
    label: 'Thời lượng dựng cây (giây)',
    min: 1.5,
    max: 10.0,
    step: 0.5,
  },

  // 7. LỜI CHÚC
  showCaption: {
    type: 'toggle',
    label: 'Hiện lời chúc dưới gốc',
  },
  titleText: {
    type: 'text',
    label: 'Dòng chữ chính',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
  },
  subtitleText: {
    type: 'text',
    label: 'Dòng chữ phụ',
    maxLength: 90,
    placeholder: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  },
};
