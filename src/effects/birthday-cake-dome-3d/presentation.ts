import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 40,
    position: [0, 1.05, 8.1],
    target: [0, 0.06, 0],
  },
  lighting: {
    ambientIntensity: 0.85,
    mainLightColor: '#FFF8EF',
    mainLightIntensity: 1.35,
    mainLightPosition: [4.2, 6.5, 5.2],
  },
  background: {
    color: '#FCF8F2',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.15,
    color: '#FDE68A',
  },
};
