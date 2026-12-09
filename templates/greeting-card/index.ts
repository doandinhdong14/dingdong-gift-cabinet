import manifest from './manifest.json';
import { cardData } from './cardData';
import { configCodec, defaults } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { GreetingCard } from './GreetingCard';

export const stages = [
  {
    id: 'stage-1',
    sourceCard: '__SOURCE_CARDS_LABEL__',
    label: '__CARD_NAME__',
    title: '__CARD_NAME__',
  },
];

export const greetingCardDefinition = {
  manifest,
  defaults,
  configCodec,
  controls,
  presets,
  stages,
  Component: GreetingCard,
};

export { GreetingCard, manifest, cardData, defaults, configCodec, controls, presets };
export type { UnifiedCardConfig } from './config';
export type { GreetingCardProps } from './GreetingCard';
export default GreetingCard;
