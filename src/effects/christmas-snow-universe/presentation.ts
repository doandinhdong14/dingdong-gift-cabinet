import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 55,
    position: [0, 0.92, 11.6],
    target: [0, 1.38, -1.0],
  },
  lighting: {
    ambientIntensity: 0.45,
    mainLightColor: '#dbeafe',
    mainLightIntensity: 1.0,
    mainLightPosition: [5, 11, 8],
  },
  background: {
    color: '#02040a',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.05,
    color: '#7DD3FC',
  },
};
