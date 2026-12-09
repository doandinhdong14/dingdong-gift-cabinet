import manifest from './manifest.json';
import {
  defaults,
  configCodec,
  resolveSynchronizedCards,
  THEME_PALETTES,
  type UnifiedCardConfig,
  type GreetingCardStageId,
  type CardThemeId,
  type AsciiCharsetMode,
} from './config';
import { controls } from './controls';
import { presets } from './presets';
import { defaultCardData, type GreetingCardData } from './cardData';
import { GreetingCard, STAGES, type GreetingCardProps, type GreetingCardStageInfo } from './GreetingCard';

export const stages = STAGES;

export const greetingCardDefinition = {
  manifest,
  defaults,
  configCodec,
  controls,
  presets,
  stages,
  Component: GreetingCard,
};

export const cardDefinition = greetingCardDefinition;

export {
  manifest,
  defaults,
  configCodec,
  resolveSynchronizedCards,
  THEME_PALETTES,
  controls,
  presets,
  defaultCardData,
  STAGES,
  GreetingCard,
};

export type {
  UnifiedCardConfig,
  GreetingCardStageId,
  CardThemeId,
  AsciiCharsetMode,
  GreetingCardData,
  GreetingCardProps,
  GreetingCardStageInfo,
};

export default GreetingCard;
