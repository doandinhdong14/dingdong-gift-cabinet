import React from 'react';
import type { EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';

/**
 * Unused in R3F mode so EffectHost keeps OrbitControls completely unobstructed.
 */
export const Overlay: React.FC<EffectProps<EffectConfig>> = () => null;
