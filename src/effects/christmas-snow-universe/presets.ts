import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'christmas-snow-default',
    name: 'Đêm Đông Băng Tuyết (Chuẩn Video)',
    description: 'Bầu trời đêm sâu thẳm, thung lũng tuyết ánh trăng xanh bạc, chữ trắng phát sáng xanh băng.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'christmas-warm-gold',
    name: 'Giáng Sinh Ấm Áp (Vàng Kim & Tuyết Trắng)',
    description: 'Lời chúc sắc vàng kem ấm áp rực rỡ trên nền tuyết đêm và ánh đèn cabin nồng ấm.',
    config: {
      ...defaults,
      textColor: '#FFFDF0',
      glowColor: '#FBBF24',
      glowIntensity: 1.15,
      cabinWindowGlow: 1.85,
      snowTerrainColor: '#5c728d',
      seed: 88,
    },
  },
  {
    id: 'christmas-aurora-mint',
    name: 'Bắc Cực Quang (Xanh Ngọc Lung Linh)',
    description: 'Ánh hào quang xanh ngọc lục bảo huyền ảo hòa quyện cùng mưa hoa tuyết bạc.',
    config: {
      ...defaults,
      textColor: '#F0FDFA',
      glowColor: '#34D399',
      glowIntensity: 1.15,
      skyColor: '#020814',
      snowTerrainColor: '#486c82',
      cloudSpinSpeed: 1.8,
      seed: 125,
    },
  },
  {
    id: 'christmas-blizzard-dream',
    name: 'Bão Tuyết Mộng Mơ (Tuyết Dày & Bay Nhanh)',
    description: 'Mưa hoa tuyết dày đặc cùng các hạt bokeh lớn bồng bềnh và lời chúc trôi nhanh hơn.',
    config: {
      ...defaults,
      snowflakeCount: 250,
      snowOrbCount: 380,
      snowFallSpeed: 1.35,
      driftSpeed: 0.55,
      cloudSpinSpeed: 2.2,
      seed: 312,
    },
  },
];
