import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 40,
    position: [0, 2.55, 5.75],
    target: [0, 0.25, 0],
  },
  lighting: {
    ambientIntensity: 0.46,
    mainLightColor: '#f4f7ff',
    mainLightIntensity: 0.88,
    mainLightPosition: [3.4, 5.8, 4.4],
  },
  background: {
    color: '#0b1024',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.3,
    color: '#ffaa38',
  },
};
