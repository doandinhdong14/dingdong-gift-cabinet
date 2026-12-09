import type { EffectControls } from '../../effect-sdk';
import type { EffectConfig } from './config';

export const controls: EffectControls<EffectConfig> = {
  headerText: {
    type: 'text',
    label: 'Chữ treo trên cùng',
    maxLength: 40,
    placeholder: 'Merry Christmas',
  },
  tapPromptText: {
    type: 'text',
    label: 'Lời mời chạm bưu thiếp',
    maxLength: 40,
    placeholder: 'Chạm vào đây!',
  },
  insideTitle: {
    type: 'text',
    label: 'Tiêu đề bên trong thiệp',
    maxLength: 50,
    placeholder: 'Merry Christmas',
  },
  insideMessage: {
    type: 'text',
    label: 'Lời chúc bên trong thiệp 3D',
    maxLength: 700,
    description: 'Xuống dòng hoặc viết lời nhắn tình cảm hiển thị khi lật mở bìa thiệp',
  },
  cardCoverTitle: {
    type: 'text',
    label: 'Tiêu đề bìa thiệp 3D',
    maxLength: 40,
  },
  cardCoverQuote: {
    type: 'text',
    label: 'Câu trích dẫn bìa thiệp',
    maxLength: 120,
  },

  treeDrawDuration: {
    type: 'number',
    label: 'Thời gian vẽ cây thông (giây)',
    min: 2.0,
    max: 8.0,
    step: 0.5,
    unit: 's',
  },
  backgroundColorTop: {
    type: 'color',
    label: 'Màu nền đỏ trên',
  },
  backgroundColorBottom: {
    type: 'color',
    label: 'Màu nền cam đỏ dưới',
  },
  treeGoldColor: {
    type: 'color',
    label: 'Màu ánh vàng vẽ cây thông',
  },
  cardCoverColor: {
    type: 'color',
    label: 'Màu bìa thiệp 3D',
  },
  insidePaperColor: {
    type: 'color',
    label: 'Màu trang giấy bên trong',
  },
  insideInkColor: {
    type: 'color',
    label: 'Màu chữ lời chúc',
  },

  enableOrnaments: {
    type: 'toggle',
    label: 'Đồ trang trí treo lắc lư',
  },
  enableSantaSleigh: {
    type: 'toggle',
    label: 'Ông già Noel cưỡi tuần lộc bay',
  },
  enableSnow: {
    type: 'toggle',
    label: 'Tuyết rơi lấp lánh',
  },
  enableMusicButton: {
    type: 'toggle',
    label: 'Nút nhạc chuông Giáng Sinh',
  },
  autoOpenCard: {
    type: 'toggle',
    label: 'Mở sẵn thiệp 3D (xem nhanh)',
    description: 'Mở thẳng trang thiệp 3D lật bìa để chỉnh lời chúc ngay',
  },
};
