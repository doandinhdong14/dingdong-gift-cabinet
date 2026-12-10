import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'neon-pink-original',
    name: 'Neon Hồng Nguyên Bản (Card 80)',
    description: 'Giống hệt video mẫu: nền đen sâu, chữ trắng phát quang hồng neon rực rỡ, Polaroid viền kem có tim hồng & tim 3D đỏ cam.',
    config: { ...defaults },
  },
  {
    id: 'crimson-passion-glow',
    name: 'Đỏ Nhiệt Huyết',
    description: 'Ánh sáng neon đỏ san hô nồng ấm cùng trái tim đỏ rực và dòng kỷ niệm trôi nhẹ.',
    config: {
      ...defaults,
      textColor: '#FFF7F5',
      glowColor: '#FF3B5C',
      glowIntensity: 1.48,
      heartColor: '#FF1F0A',
      polaroidHeartColor: '#E11D48',
    },
  },
  {
    id: 'lavender-dream-galaxy',
    name: 'Tím Mộng Mơ',
    description: 'Tông tím hồng ngân hà dịu dàng, lãng mạn với bầu trời sao lấp lánh.',
    config: {
      ...defaults,
      textColor: '#FBF7FF',
      glowColor: '#C084FC',
      glowIntensity: 1.35,
      heartColor: '#FB568C',
      polaroidHeartColor: '#C084FC',
      skyColor: '#04010a',
    },
  },
  {
    id: 'champagne-starlight',
    name: 'Ánh Sao Vàng Ấm',
    description: 'Chữ phát quang ánh vàng champagne ấm áp xen lẫn sắc hồng dịu trên Polaroid.',
    config: {
      ...defaults,
      textColor: '#FFFDF4',
      glowColor: '#FFB84D',
      glowIntensity: 1.28,
      heartColor: '#FF3D2E',
      polaroidHeartColor: '#F472B6',
    },
  },
];
