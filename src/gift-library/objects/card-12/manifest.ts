import { AssetManifest } from '../../types';

export const card12Manifest: AssetManifest = {
  schemaVersion: 1,
  id: 'card-12',
  name: 'Card 12',
  version: '1.0.0',
  category: 'Trang trí',
  kind: '3d',
  description:
    'Card 12: Thiệp Kết Thúc "Thanks for watching" — Trái tim chuẩn Card 11 chạy đều tên người nhận ở phía trên, bên dưới trang trí chữ "Thanks for watching" tinh tế cùng 4 nền lễ hội dịu mắt (Giáng Sinh, Sinh Nhật, Valentine, Tán Tỉnh).',
  tags: [
    'card 12',
    'thanks for watching',
    'kết thúc thiệp',
    'ending card',
    'christmas',
    'sinh nhật',
    'valentine',
    'tán tỉnh',
    '3d không gian',
  ],
  status: 'approved',
  thumbnail: '/assets/card-12/thumbnail.svg',
  fallback: '/assets/card-12/fallback.svg',
  source: 'procedural',
  license: 'MIT',
  author: 'DingDong Gift',
  dependencies: ['three', '@react-three/fiber', '@react-three/drei'],
  supportedMotions: ['float', 'heartbeat', 'spin'],
};
