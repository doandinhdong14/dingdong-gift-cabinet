import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'classic-crimson-magic',
    name: 'Noel Đỏ Phép Thuật (Gốc)',
    description: 'Đúng chuẩn video: nền đỏ ấm, đồ trang trí treo lắc lư, đũa thần vẽ cây thông vàng, ông già Noel bay qua & thiệp 3D lật trang',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'royal-emerald-night',
    name: 'Đêm Thông Ngọc Bích',
    description: 'Tông xanh lục bảo sang trọng phối ánh vàng kim và bìa thiệp đỏ rực',
    config: {
      ...defaults,
      backgroundColorTop: '#0f3d2e',
      backgroundColorBottom: '#1c5d45',
      treeGoldColor: '#fde047',
      cardCoverColor: '#b91c1c',
    },
  },
  {
    id: 'velvet-wine-romance',
    name: 'Rượu Vang Lãng Mạn',
    description: 'Sắc đỏ rượu vang trầm ấm với lời chúc Giáng Sinh ngọt ngào cho người thương',
    config: {
      ...defaults,
      backgroundColorTop: '#58121f',
      backgroundColorBottom: '#8f2536',
      insideTitle: 'Merry Christmas, Em Yêu',
      insideMessage:
        'Chúc em một mùa Giáng sinh thật ấm áp và bình yên.\nCảm ơn em đã đến bên anh như món quà tuyệt vời nhất. Mong chúng ta sẽ cùng nhau đón thật nhiều mùa Noel rực rỡ nữa nhé!',
    },
  },
  {
    id: 'quick-3d-book-open',
    name: 'Mở Sẵn Thiệp 3D Lật Bìa',
    description: 'Vào thẳng màn hình thiệp 3D quả cầu tuyết và trang lời chúc để xem & xoay nghiêng',
    config: {
      ...defaults,
      autoOpenCard: true,
    },
  },
];
