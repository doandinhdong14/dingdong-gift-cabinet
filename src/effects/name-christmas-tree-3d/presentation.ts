import type { PresentationConfig } from '../../effect-sdk';

export const presentation: PresentationConfig = {
  camera: {
    fov: 46,
    position: [0, 0.08, 6.2],
    target: [0, -0.05, 0],
  },
  lighting: {
    ambientIntensity: 0.85,
    mainLightColor: '#ffffff',
    mainLightIntensity: 1.2,
    mainLightPosition: [3, 6, 5],
  },
  background: {
    color: '#05162d',
    transparent: false,
  },
  quality: 'high',
  glow: {
    enabled: true,
    intensity: 1.0,
    color: '#34d399',
  },
};
