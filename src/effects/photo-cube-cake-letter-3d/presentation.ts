import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 42,
    position: [0, 1.35, 6.2],
    target: [0, -0.08, 0],
  },
  lighting: {
    ambientIntensity: 0.92,
    mainLightColor: '#fff8f4',
    mainLightIntensity: 1.05,
    mainLightPosition: [3.2, 5.5, 4.8],
  },
  background: {
    color: '#fde8ea',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.1,
    color: '#ff9b54',
  },
};
