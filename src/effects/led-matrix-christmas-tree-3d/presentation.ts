import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 46,
    position: [0, 0.15, 8.9],
    target: [0, -0.05, 0],
  },
  lighting: {
    ambientIntensity: 0.75,
    mainLightColor: '#ffffff',
    mainLightIntensity: 1.1,
    mainLightPosition: [3, 6, 5],
  },
  background: {
    color: '#04060c',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.0,
    color: '#4ade80',
  },
};
