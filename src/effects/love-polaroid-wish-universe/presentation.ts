import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 56,
    position: [-5.9, -0.22, 7.6],
    target: [0.65, 0.0, -0.6],
  },
  lighting: {
    ambientIntensity: 0.75,
    mainLightColor: '#fff4f7',
    mainLightIntensity: 1.05,
    mainLightPosition: [4, 8, 9],
  },
  background: {
    color: '#020003',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 0.95,
    color: '#FF69B4',
  },
};
