/**
 * NGUỒN DỮ LIỆU DUY NHẤT (Single Source of Truth) cho Thiệp `christmas-trio-04`.
 * Chỉnh file này 1 lần duy nhất -> Tự động đồng bộ sang Card 14, Card 22 và Card 25.
 * Lưu ý: Chỉ Card 25 vốn có khung ảnh kỷ niệm mới đồng bộ mảng `photos`;
 * Card 14 và Card 22 giữ nguyên 100% thiết kế gốc.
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
  subtitle: '2026',
  greetingTitle: 'Chào mùa đông dịu dàng,',
  recipientName: 'Người thương',
  senderName: 'North Pole Express',
  letterMessage:
    'Giữa những trang sách mùa đông và cành tầm gửi xanh biếc, mong rằng lá thư nhỏ này sẽ mang đến cho bạn thật nhiều hơi ấm, sự bình yên và những giấc mơ ngọt ngào trong đêm Giáng Sinh. Merry Christmas! ❄️🎄✨',
  floatingWishes: 'Giáng sinh vui vẻ | Giáng sinh an lành | Merry Christmas',
  holdHintText: 'Giữ vào con dấu tròn North Pole để mở thư',
  photos: [],
  useFallbackIllustrations: true,
  theme: 'classic-holiday',
  accentColor: '#dc2626',
  glowColor: '#4cc9ff',
  snowEnabled: true,
  soundEnabled: true,
};
