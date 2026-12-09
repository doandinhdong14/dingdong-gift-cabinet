import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'classic-led-tall',
    name: 'LED Cao Ráo Kinh Điển (Gốc)',
    description: 'Đúng tinh thần video: nền đêm sâu, thông LED xanh cao 4.6m, dải sáng trắng xoắn ốc, sao vàng & 4 hộp quà rơi xuống gốc',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'cathedral-mega-tree',
    name: 'Đại Thụ Giáng Sinh (Siêu Cao 5.8m)',
    description: 'Dáng cây thông cao vút 5.8m với 12 tầng lá LED dày đặc 7500 điểm ảnh sắc nét',
    config: {
      ...defaults,
      treeHeight: 5.8,
      treeRadius: 1.72,
      tierCount: 12,
      pixelDensity: 7500,
      ribbonTurns: 6.0,
      ornamentDensity: 220,
    },
  },
  {
    id: 'ice-diamond-hologram',
    name: 'Hologram Băng Kim Cương',
    description: 'Mắt LED hình kim cương xanh ngọc băng pha dải sáng trắng bạc cực nét',
    config: {
      ...defaults,
      ledShape: 'diamond',
      foliageColor: '#06b6d4',
      foliageTipColor: '#e0f2fe',
      ribbonColor: '#ffffff',
      starColor: '#fef08a',
      backgroundColor: '#020814',
    },
  },
  {
    id: 'warm-golden-festival',
    name: 'Lễ Hội Vàng Ấm Áp',
    description: 'Sắc xanh lục bảo phối ngọn vàng chanh rực rỡ và LED bo góc mịn màng',
    config: {
      ...defaults,
      ledShape: 'rounded',
      foliageColor: '#16a34a',
      foliageTipColor: '#fde047',
      ribbonColor: '#fef3c7',
      ornamentDensity: 240,
      backgroundColor: '#07050a',
    },
  },
];
