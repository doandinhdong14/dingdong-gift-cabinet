import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 40,
    position: [0, 2.55, 5.75],
    target: [0, 0.2, 0],
  },
  lighting: {
    ambientIntensity: 0.5,
    mainLightColor: '#fff4e6',
    mainLightIntensity: 0.9,
    mainLightPosition: [3.2, 5.5, 4.2],
  },
  background: {
    color: '#1a110e',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.25,
    color: '#ffaa38',
  },
};
