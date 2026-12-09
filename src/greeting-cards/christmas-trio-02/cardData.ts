/**
 * NGUỒN DỮ LIỆU DUY NHẤT (Single Source of Truth) cho Thiệp `christmas-trio-02`.
 * Chỉnh file này 1 lần duy nhất -> Tự động đồng bộ sang Card 13, Card 23 và Card 26.
 * Thiệp giữ nguyên bản gốc của Card 13, Card 23 và Card 26 (không tự ý thêm ảnh).
 */
export interface GreetingCardData {
  /** Tiêu đề chính: hiện ở chân cây thông 3D (Card 13) và chữ chấm intro (Card 26) */
  headline: string;
  /** Phụ đề dưới cây thông 3D (Card 13) */
  subtitle: string;
  /** Dòng chào đầu thư trên giấy bưu thiếp (Card 23) */
  greetingTitle: string;
  /** Tên người nhận trên bìa bưu thiếp (Card 23) */
  recipientName: string;
  /** Tên người gửi trên bìa bưu thiếp (Card 23) */
  senderName: string;
  /** Nội dung lá thư viết chạy từng nét ấm áp (Card 23) */
  letterMessage: string;
  /** Các câu chúc bay lơ lửng trong Vũ trụ Đỏ Nhung 3D (Card 26, cách nhau bởi |) */
  floatingWishes: string;
  /** Nhãn nhắc nhấn giữ con dấu North Pole (Card 23) */
  holdHintText: string;

  /** Chủ đề màu sắc đồng bộ giữa 3 Card */
  theme: 'classic-holiday' | 'aurora-emerald' | 'warm-cocoa-gold' | 'frost-moonlight';
  /** Màu nhấn đồng bộ (dải ruy-băng Card 13, con dấu & chữ nổi Card 23, điểm nhấn Card 26) */
  accentColor: string;
  /** Màu phát sáng đồng bộ */
  glowColor: string;
  /** Bật/tắt tuyết rơi xuyên suốt cả 3 Card */
  snowEnabled: boolean;
  /** Bật/tắt âm thanh chuông mở thư (Card 23) */
  soundEnabled: boolean;
}

export const defaultCardData: GreetingCardData = {
  headline: 'MERRY CHRISTMAS',
  subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  greetingTitle: 'Gửi đêm đông ấm áp,',
  recipientName: 'Bạn hiền',
  senderName: 'Hai chú lùn Noel',
  letterMessage:
    'Ngoài kia tuyết có rơi dày đến đâu thì trong căn nhà nhỏ vẫn luôn có ánh đèn lồng vàng ấm và những món quà gói bằng tất cả yêu thương. Chúc bạn một mùa Giáng Sinh an lành và thật nhiều niềm vui nhé! 🕯️🎄🎁',
  floatingWishes: 'Giáng sinh an lành | Giáng sinh vui vẻ | Merry Christmas',
  holdHintText: 'Giữ vào con dấu tròn North Pole để mở thư',
  theme: 'classic-holiday',
  accentColor: '#f59e0b',
  glowColor: '#ffd6dd',
  snowEnabled: true,
  soundEnabled: true,
};
