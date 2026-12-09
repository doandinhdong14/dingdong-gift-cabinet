/**
 * NƠI DUY NHẤT BẠN CẦN CHỈNH KHI MANG FOLDER THIỆP SANG PROJECT KHÁC.
 * Sửa nội dung và danh sách ảnh tại đây -> tự động đồng bộ qua toàn bộ các Card trong thiệp.
 */
export interface CardDataInput {
  headline: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  letterMessage: string;
  floatingWishes: string;
  photos: string[];
}

export const cardData: CardDataInput = {
  headline: 'MERRY CHRISTMAS',
  subtitle: 'Mùa đông ấm áp & yêu thương',
  recipientName: 'Bạn thương mến',
  senderName: 'DingDong Gift',
  letterMessage:
    'Chúc bạn một mùa lễ hội bình yên, ngập tràn tiếng cười và những kỷ niệm rực rỡ bên những người thân yêu.',
  floatingWishes: 'An lành | Hạnh phúc | Yêu thương | Merry Christmas',
  photos: [],
};
