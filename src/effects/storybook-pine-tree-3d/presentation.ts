import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 42,
    position: [0, -0.42, 7.25],
    target: [0, 0.14, 0],
  },
  lighting: {
    ambientIntensity: 0.78,
    mainLightColor: '#fffbf2',
    mainLightIntensity: 0.92,
    mainLightPosition: [2.8, 5.8, 5.2],
  },
  background: {
    color: '#8fa9b1',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.0,
    color: '#ffe985',
  },
};
