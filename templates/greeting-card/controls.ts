export const controls = {
  headline: { type: 'text', label: 'Tiêu đề chính (đồng bộ)', maxLength: 80 },
  subtitle: { type: 'text', label: 'Phụ đề (đồng bộ)', maxLength: 120 },
  recipientName: { type: 'text', label: 'Tên người nhận', maxLength: 60 },
  senderName: { type: 'text', label: 'Tên người gửi', maxLength: 60 },
  letterMessage: { type: 'text', label: 'Lời chúc bức thư', maxLength: 800 },
  floatingWishes: { type: 'text', label: 'Các câu chúc bay (phân tách bởi |)', maxLength: 1200 },
  accentColor: { type: 'color', label: 'Màu nhấn chủ đạo' },
  snowEnabled: { type: 'toggle', label: 'Hiệu ứng tuyết rơi toàn thiệp' },
} as const;
