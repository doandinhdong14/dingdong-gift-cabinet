/**
 * ============================================================================
 * FILE DỮ LIỆU TRUNG TÂM CỦA THIỆP 20 — CHỈNH 1 LẦN, ĐỒNG BỘ TOÀN BỘ 6 CARD!
 * ============================================================================
 */

export type CardThemeId =
  | 'birthday-original'
  | 'birthday-rose-gold'
  | 'birthday-champagne-night'
  | 'birthday-pastel-blush'
  | 'birthday-matcha-garden';

export interface CardDataInput {
  /** Tiêu đề chính đồng bộ toàn thiệp */
  headline: string;
  /** Phụ đề chung */
  subtitle: string;
  /** Tên người nhận (đồng bộ bánh kem, lời chúc & trái tim chữ bay) */
  recipientName: string;
  /** Tên người gửi / chữ ký cuối thư */
  senderName: string;
  /** Số tuổi hiển thị trên bánh kem 3D */
  age: number;
  /** Lời chào đầu thư */
  greetingTitle: string;
  /** Nội dung bức thư */
  letterMessage: string;
  /** Chuỗi các lời chúc bay (ngăn cách bằng dấu | ) */
  floatingWishes: string;
  /** Danh sách ảnh kỷ niệm đồng bộ (Card 5 & Card 80) */
  photos: string[];
  /** Chủ đề màu sắc (mặc định giữ nguyên màu gốc từng Card) */
  theme: CardThemeId;
  /** Màu nhấn chủ đạo */
  accentColor: string;
  /** Màu hào quang ánh sáng */
  glowColor: string;
  /** Bật/tắt âm thanh */
  soundEnabled: boolean;
}

export const cardData: CardDataInput = {
  headline: 'Happy Birthday',
  subtitle: 'WISH YOU ALL THE BEST TODAY & ALWAYS',
  recipientName: "Minh Anh",
  senderName: "— Gửi trọn yêu thương 💖",
  age: 22,
  greetingTitle: "Chúc mừng sinh nhật bình an,",
  letterMessage: "Gửi đến bạn tấm thiệp nhỏ gói trọn thương yêu trong ngày đặc biệt hôm nay. Nguyện chúc cho ngọn nến tuổi mới luôn thắp sáng những niềm vui giản dị, giữ trái tim bạn mãi dịu dàng, mạnh mẽ và tràn đầy hoa thơm nắng ấm. 🎂🌷🎀",
  floatingWishes: "Em là tất cả của anh 🐻 | Anh thương em ❤️ | Mãi mãi bên em 💍✨ | Em là cả thế giới của anh 🌍💗 | Có em là có hạnh phúc 🌸💗 | Cảm ơn em đã đến bên anh 🌷 | Anh yêu em nhiều lắm ❤️ | Em là định mệnh của anh 💗 | Yêu em ❤️ | Suốt đời này chỉ yêu mình em 💖 | Bên em là bình yên 🌷☁️ | Trái tim anh thuộc về em ❤️ | Em xinh nhất quả đất 🪞💗 | Em là điều tuyệt vời nhất 🦋💗 | Yêu em nhiều hơn hôm qua ❤️",
  photos: [],
  theme: 'birthday-original',
  accentColor: "#f4a261",
  glowColor: '#ff69b4',
  soundEnabled: true,
};
