import manifest from './manifest.json';
import { cardData } from './cardData';
import { configCodec, defaults, resolveSynchronizedCards, THEME_PALETTES } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { CHRISTMAS_TRIO_STAGES, GreetingCard } from './GreetingCard';

export const stages = CHRISTMAS_TRIO_STAGES;

export const greetingCardDefinition = {
  manifest,
  defaults,
  configCodec,
  controls,
  presets,
  stages,
  Component: GreetingCard,
};

export {
  GreetingCard,
  GreetingCard as ChristmasTrioCard,
  manifest,
  cardData,
  defaults,
  configCodec,
  controls,
  presets,
  resolveSynchronizedCards,
  THEME_PALETTES,
};
export type {
  UnifiedCardConfig,
  Card13SyncedConfig,
  Card15SyncedConfig,
  Card25SyncedConfig,
  SynchronizedCardsBundle,
} from './config';
export type { CardDataInput, CardThemeId } from './cardData';
export type { GreetingCardProps, GreetingCardStageId, GreetingCardStageMeta } from './GreetingCard';
export type { CardEvent, CardRuntime, CardQuality } from './runtime';
export default GreetingCard;
