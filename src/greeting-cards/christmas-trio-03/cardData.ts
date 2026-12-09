/**
 * NGUỒN DỮ LIỆU DUY NHẤT (Single Source of Truth) cho Thiệp `christmas-trio-03`.
 * Chỉnh file này 1 lần duy nhất -> Tự động đồng bộ sang Card 13, Card 21 và Card 25.
 * Lưu ý: Chỉ Card 25 vốn có khung ảnh kỷ niệm mới đồng bộ mảng `photos`;
 * Card 13 và Card 21 giữ nguyên 100% thiết kế gốc.
 */
export interface GreetingCardData {
  headline: string;
  subtitle: string;
  greetingTitle: string;
  recipientName: string;
  senderName: string;
  letterMessage: string;
  floatingWishes: string;
  holdHintText: string;

  photos: string[];
  useFallbackIllustrations: boolean;

  theme: 'classic-holiday' | 'aurora-emerald' | 'warm-cocoa-gold' | 'frost-moonlight';
  accentColor: string;
  glowColor: string;
  snowEnabled: boolean;
  soundEnabled: boolean;
}

export const defaultCardData: GreetingCardData = {
  headline: 'MERRY CHRISTMAS',
  subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  greetingTitle: 'Gửi người đặc biệt,',
  recipientName: 'Bạn thân mến',
  senderName: 'Santa Claus 🎅',
  letterMessage:
    'Chúc bạn một mùa Giáng Sinh thật ấm áp, an yên và rực rỡ tiếng cười! Mong những điều kỳ diệu dịu dàng nhất sẽ ghé thăm bạn trong đêm Noel và theo suốt năm mới sắp tới. Merry Christmas & Happy New Year! ✨🎄🎁',
  floatingWishes: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
  holdHintText: 'Giữ vào con dấu tròn nơ đỏ để mở thư',
  photos: [],
  useFallbackIllustrations: true,
  theme: 'classic-holiday',
  accentColor: '#d97706',
  glowColor: '#4cc9ff',
  snowEnabled: true,
  soundEnabled: true,
};
