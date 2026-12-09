import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 48,
    position: [0, 0.02, 9.8],
    target: [0, -0.05, 0],
  },
  lighting: {
    ambientIntensity: 0.78,
    mainLightColor: '#ffe7be',
    mainLightIntensity: 1.35,
    mainLightPosition: [3.5, 5.5, 7.5],
  },
  background: {
    color: '#1a050b',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 0.9,
    color: '#f7cf78',
  },
};
