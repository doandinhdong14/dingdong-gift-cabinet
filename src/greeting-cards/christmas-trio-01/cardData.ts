/**
 * ============================================================================
 * ĐÂY LÀ FILE DUY NHẤT BẠN CẦN CHỈNH KHI MANG FOLDER THIỆP SANG PROJECT KHÁC!
 * ============================================================================
 * Chỉnh nội dung chữ, lời chúc, màu sắc và chèn ảnh 1 lần duy nhất tại đây.
 * Các thành phần dùng chung sẽ tự đồng bộ sang từng Card giữ đúng thiết kế gốc:
 * - Card 13 (Cây thông ASCII 3D): đồng bộ headline, subtitle, chủ đề màu & tuyết.
 * - Card 15 (Bức thư sáp đỏ): đồng bộ headline, letterMessage, holdHintText, chủ đề màu & tuyết.
 * - Card 25 (Vũ trụ tuyết 3D): đồng bộ headline + floatingWishes, danh sách ảnh photos, chủ đề màu & tuyết.
 */

export type CardThemeId =
  | 'classic-holiday'
  | 'aurora-emerald'
  | 'warm-cocoa-gold'
  | 'frost-moonlight';

export interface CardDataInput {
  /** Tiêu đề chính (đồng bộ cho cây thông 3D Card 13, tiêu đề thư Card 15 & lời chúc bay Card 25) */
  headline: string;
  /** Phụ đề dưới cây thông ASCII 3D (Card 13) */
  subtitle: string;
  /** Nội dung bức thư dài chạy từng chữ dịu dàng trong Card 15 */
  letterMessage: string;
  /** Các câu chúc ngắn bay trong Vũ trụ Giáng Sinh Card 25 (ngăn cách bằng dấu | hoặc xuống dòng) */
  floatingWishes: string;
  /** Nhãn gợi ý nhấn giữ con dấu sáp để mở phong bì ở Card 15 */
  holdHintText: string;

  /**
   * Danh sách ảnh kỷ niệm cho những Card gốc có hiển thị ảnh (Card 25).
   * - Để mảng rỗng [] để dùng bộ ảnh mùa đông mặc định của Card 25.
   * - Chèn ảnh 1 lần tại đây -> tự đồng bộ cho mọi Card có hỗ trợ ảnh trong thiệp.
   */
  photos: string[];

  /** Bảng màu chủ đề chung cho cả 3 Card */
  theme: CardThemeId;
  /** Màu nhấn chủ đạo (ruy-băng cây thông Card 13 & sáp niêm phong Card 15) */
  accentColor: string;
  /** Màu hào quang ánh sáng chữ (Card 25) */
  glowColor: string;
  /** Bật/tắt tuyết rơi đồng bộ cả 3 Card */
  snowEnabled: boolean;
}

export const cardData: CardDataInput = {
  headline: 'MERRY CHRISTMAS',
  subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  letterMessage:
    '🎄 ❤️ Chúc bạn một mùa Giáng sinh an lành, luôn vui vẻ, hạnh phúc và được yêu thương thật nhiều. Mong mọi điều dịu dàng nhất sẽ đến với bạn, hôm nay và cả những ngày sau nữa. Merry Christmas! 🎁 ✨',
  floatingWishes:
    'Giáng sinh vui vẻ | Giáng sinh an lành | Yêu thương mùa Giáng sinh | Mong bạn luôn hạnh phúc | Merry Christmas',
  holdHintText: 'Giữ vào con dấu để mở thư',
  photos: [],
  theme: 'classic-holiday',
  accentColor: '#ff2e4c',
  glowColor: '#4cc9ff',
  snowEnabled: true,
};
