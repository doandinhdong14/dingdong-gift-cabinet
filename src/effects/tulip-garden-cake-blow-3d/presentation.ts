import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 40,
    position: [0, 2.55, 5.75],
    target: [0, 0.25, 0],
  },
  lighting: {
    ambientIntensity: 0.45,
    mainLightColor: '#fff0ea',
    mainLightIntensity: 0.9,
    mainLightPosition: [3.6, 5.8, 4.4],
  },
  background: {
    color: '#160910',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.25,
    color: '#ffaa38',
  },
};
