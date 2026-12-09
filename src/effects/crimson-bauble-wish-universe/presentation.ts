import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 50,
    position: [0, 0.15, 11.4],
    target: [0, 0, 0],
  },
  lighting: {
    ambientIntensity: 0.9,
    mainLightColor: '#fff5eb',
    mainLightIntensity: 1.15,
    mainLightPosition: [3, 6, 8],
  },
  background: {
    color: '#6e050e',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 0.85,
    color: '#ffd6dd',
  },
};
