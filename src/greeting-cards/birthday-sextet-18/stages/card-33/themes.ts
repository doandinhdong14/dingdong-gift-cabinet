export type CardThemeId =
  | 'cute-white'
  | 'galaxy-dark'
  | 'romantic-pink'
  | 'dreamy-purple';

export interface CardThemePalette {
  id: CardThemeId;
  label: string;
  isLight: boolean;
  backdropHighlightColor: string;
  backdropColor: string;
  spotlightColor: string;
  goldColor: string;
  headlineTopColor: string;
  accentColor: string;
  mutedNumeralColor: string;
  cardBg: string;
  cardBorder: string;
  cardInnerBorder: string;
  cardShadow: string;
  wheelBg: string;
  wheelBorder: string;
  focusBarBg: string;
  focusBarBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  monthPillBg: string;
  monthPillBorder: string;
  replayBg: string;
  replayBorder: string;
}

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  'cute-white': {
    id: 'cute-white',
    label: 'Trắng dễ thương',
    isLight: true,
    backdropHighlightColor: '#ffffff',
    backdropColor: '#f3f7ff',
    spotlightColor: '#a8d5ff',
    goldColor: '#e05688',
    headlineTopColor: '#ff7aa8',
    accentColor: '#f5a642',
    mutedNumeralColor: '#8d96ad',
    cardBg: 'linear-gradient(160deg, rgba(255, 255, 255, 0.98) 0%, rgba(252, 253, 255, 0.96) 100%)',
    cardBorder: 'rgba(173, 204, 248, 0.65)',
    cardInnerBorder: 'rgba(248, 187, 208, 0.68)',
    cardShadow:
      '0 22px 54px rgba(124, 152, 204, 0.16), 0 6px 20px rgba(255, 198, 219, 0.2)',
    wheelBg:
      'linear-gradient(180deg, rgba(246, 250, 255, 0.94) 0%, rgba(255, 255, 255, 0.99) 50%, rgba(246, 250, 255, 0.94) 100%)',
    wheelBorder: 'rgba(186, 210, 245, 0.58)',
    focusBarBg:
      'linear-gradient(90deg, rgba(255, 230, 240, 0.25) 0%, rgba(255, 216, 232, 0.55) 50%, rgba(255, 230, 240, 0.25) 100%)',
    focusBarBorder: 'rgba(244, 155, 184, 0.45)',
    badgeBg: 'linear-gradient(90deg, rgba(255, 242, 247, 0.96), rgba(240, 247, 255, 0.96))',
    badgeText: '#e05688',
    badgeBorder: 'rgba(244, 168, 195, 0.6)',
    monthPillBg: 'rgba(255, 240, 246, 0.92)',
    monthPillBorder: 'rgba(244, 155, 184, 0.48)',
    replayBg: 'rgba(255, 255, 255, 0.92)',
    replayBorder: 'rgba(173, 204, 248, 0.55)',
  },
  'galaxy-dark': {
    id: 'galaxy-dark',
    label: 'Đen ngân hà',
    isLight: false,
    backdropHighlightColor: '#1b1e4d',
    backdropColor: '#050612',
    spotlightColor: '#d9a44e',
    goldColor: '#f6dc96',
    headlineTopColor: '#fffdf4',
    accentColor: '#b7c7ff',
    mutedNumeralColor: '#a8b3d6',
    cardBg: 'linear-gradient(155deg, rgba(16, 19, 46, 0.78) 0%, rgba(7, 9, 24, 0.88) 100%)',
    cardBorder: 'rgba(246, 220, 150, 0.3)',
    cardInnerBorder: 'rgba(183, 199, 255, 0.16)',
    cardShadow:
      '0 24px 70px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    wheelBg:
      'linear-gradient(180deg, rgba(6, 8, 22, 0.82) 0%, rgba(20, 24, 58, 0.64) 50%, rgba(6, 8, 22, 0.82) 100%)',
    wheelBorder: 'rgba(246, 220, 150, 0.26)',
    focusBarBg:
      'linear-gradient(90deg, transparent 0%, rgba(246, 220, 150, 0.14) 20%, rgba(246, 220, 150, 0.14) 80%, transparent 100%)',
    focusBarBorder: 'rgba(246, 220, 150, 0.3)',
    badgeBg: 'rgba(246, 220, 150, 0.11)',
    badgeText: '#f6dc96',
    badgeBorder: 'rgba(246, 220, 150, 0.34)',
    monthPillBg: 'rgba(246, 220, 150, 0.1)',
    monthPillBorder: 'rgba(246, 220, 150, 0.28)',
    replayBg: 'rgba(10, 12, 30, 0.68)',
    replayBorder: 'rgba(246, 220, 150, 0.26)',
  },
  'romantic-pink': {
    id: 'romantic-pink',
    label: 'Hồng lãng mạn',
    isLight: true,
    backdropHighlightColor: '#ffe3ed',
    backdropColor: '#f5b4cc',
    spotlightColor: '#e86f9a',
    goldColor: '#8f1d47',
    headlineTopColor: '#c9386b',
    accentColor: '#c98a3c',
    mutedNumeralColor: '#995770',
    cardBg: 'linear-gradient(155deg, rgba(255, 246, 249, 0.92) 0%, rgba(255, 226, 237, 0.86) 100%)',
    cardBorder: 'rgba(201, 56, 107, 0.28)',
    cardInnerBorder: 'rgba(201, 138, 60, 0.24)',
    cardShadow:
      '0 24px 62px rgba(143, 29, 71, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.92)',
    wheelBg:
      'linear-gradient(180deg, rgba(252, 219, 232, 0.74) 0%, rgba(255, 245, 249, 0.9) 50%, rgba(252, 219, 232, 0.74) 100%)',
    wheelBorder: 'rgba(201, 56, 107, 0.25)',
    focusBarBg:
      'linear-gradient(90deg, transparent 0%, rgba(201, 56, 107, 0.13) 20%, rgba(201, 56, 107, 0.13) 80%, transparent 100%)',
    focusBarBorder: 'rgba(201, 56, 107, 0.26)',
    badgeBg: 'rgba(201, 56, 107, 0.09)',
    badgeText: '#8f1d47',
    badgeBorder: 'rgba(201, 56, 107, 0.28)',
    monthPillBg: 'rgba(201, 56, 107, 0.08)',
    monthPillBorder: 'rgba(201, 56, 107, 0.24)',
    replayBg: 'rgba(255, 244, 248, 0.82)',
    replayBorder: 'rgba(143, 29, 71, 0.25)',
  },
  'dreamy-purple': {
    id: 'dreamy-purple',
    label: 'Tím mộng mơ',
    isLight: false,
    backdropHighlightColor: '#4c2b85',
    backdropColor: '#190c33',
    spotlightColor: '#c084fc',
    goldColor: '#f5e1ff',
    headlineTopColor: '#ffffff',
    accentColor: '#f3b8ff',
    mutedNumeralColor: '#bfa9e0',
    cardBg: 'linear-gradient(155deg, rgba(52, 29, 94, 0.78) 0%, rgba(26, 13, 54, 0.88) 100%)',
    cardBorder: 'rgba(216, 180, 254, 0.36)',
    cardInnerBorder: 'rgba(243, 184, 255, 0.2)',
    cardShadow:
      '0 24px 68px rgba(17, 6, 38, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
    wheelBg:
      'linear-gradient(180deg, rgba(28, 14, 56, 0.78) 0%, rgba(62, 34, 110, 0.56) 50%, rgba(28, 14, 56, 0.78) 100%)',
    wheelBorder: 'rgba(216, 180, 254, 0.32)',
    focusBarBg:
      'linear-gradient(90deg, transparent 0%, rgba(216, 180, 254, 0.18) 20%, rgba(243, 184, 255, 0.18) 80%, transparent 100%)',
    focusBarBorder: 'rgba(216, 180, 254, 0.32)',
    badgeBg: 'rgba(216, 180, 254, 0.14)',
    badgeText: '#f5e1ff',
    badgeBorder: 'rgba(216, 180, 254, 0.38)',
    monthPillBg: 'rgba(216, 180, 254, 0.14)',
    monthPillBorder: 'rgba(216, 180, 254, 0.34)',
    replayBg: 'rgba(34, 17, 66, 0.74)',
    replayBorder: 'rgba(216, 180, 254, 0.3)',
  },
};

export const VALID_CARD_THEMES: CardThemeId[] = [
  'cute-white',
  'galaxy-dark',
  'romantic-pink',
  'dreamy-purple',
];
