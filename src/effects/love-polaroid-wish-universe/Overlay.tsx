import React from 'react';
import type { EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';

/**
 * Unused in R3F mode so EffectHost keeps OrbitControls unobstructed;
 * the bottom heart-gather trigger portals into the canvas host with pointer-events: none.
 */
export const Overlay: React.FC<EffectProps<EffectConfig>> = () => null;
