import { AssetConfig, Preset, Card12OccasionTheme, Card12BackgroundMode } from '../../types';
import { CARD12_THEMES } from './types';

function makeThemeConfig(
  themeId: Card12OccasionTheme,
  backgroundMode: Card12BackgroundMode = 'dark'
): AssetConfig {
  const theme = CARD12_THEMES[themeId];
  const palette = theme[backgroundMode];
  return {
    schemaVersion: 1,
    assetId: 'card-12',
    assetVersion: '1.0.0',
    appearance: {
      color: palette.textColor,
      roughness: 0.25,
      metalness: 0.1,
    },
    transform: {
      scale: 1.0,
      rotationDeg: [0, 0, 0],
    },
    motion: {
      float: { enabled: false, amplitude: 0.08, speed: 0.35 },
      heartbeat: { enabled: false, strength: 0.04, bpm: 72 },
      spin: { enabled: false, speedDegPerSecond: 12 },
    },
    card12: {
      occasionTheme: themeId,
      backgroundMode,
      headline: theme.defaultHeadline,
      subheadline: theme.defaultSubheadline,
      showCenterpiece: true,
      text: theme.defaultRecipientName,
      phrases: [theme.defaultRecipientName],
      itemCount: 100,
      speed: 1.0,
      heartScale: 0.78,
      depth3D: 0,
      textColor: palette.textColor,
      glowColor: palette.glowColor,
      glowIntensity: backgroundMode === 'dark' ? 0.45 : 0.2,
      secondaryColor: palette.secondaryColor,
      useAlternatingColors: false,
      backgroundAccentIntensity: 0.85,
      particleDensity: 0.9,
      autoRotate: false,
      autoRotateSpeed: 0.8,
      tiltAngleDeg: -30,
      fontSize: 0.95,
    },
  };
}

export const card12DefaultConfig: AssetConfig = makeThemeConfig('valentine', 'dark');

export const card12Presets: Preset[] = [
  {
    id: 'card-12-preset-valentine',
    name: 'Tối Ngân Hà — Valentine Nhung Đỏ',
    assetId: 'card-12',
    assetVersion: '1.0.0',
    isBuiltIn: true,
    createdAt: '2026-12-10T18:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
    config: makeThemeConfig('valentine', 'dark'),
  },
  {
    id: 'card-12-preset-christmas',
    name: 'Tối Ngân Hà — Giáng Sinh Tuyết Rơi',
    assetId: 'card-12',
    assetVersion: '1.0.0',
    isBuiltIn: true,
    createdAt: '2026-12-10T18:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
    config: makeThemeConfig('christmas', 'dark'),
  },
  {
    id: 'card-12-preset-birthday',
    name: 'Tối Ngân Hà — Sinh Nhật Champagne',
    assetId: 'card-12',
    assetVersion: '1.0.0',
    isBuiltIn: true,
    createdAt: '2026-12-10T18:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
    config: makeThemeConfig('birthday', 'dark'),
  },
  {
    id: 'card-12-preset-flirt',
    name: 'Tối Ngân Hà — Tán Tỉnh Tím Khói',
    assetId: 'card-12',
    assetVersion: '1.0.0',
    isBuiltIn: true,
    createdAt: '2026-12-10T18:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
    config: makeThemeConfig('flirt', 'dark'),
  },
  {
    id: 'card-12-preset-cute-light',
    name: 'Sáng Cute — Pastel Kẹo Mút Dễ Thương',
    assetId: 'card-12',
    assetVersion: '1.0.0',
    isBuiltIn: true,
    createdAt: '2026-12-10T18:35:00.000Z',
    updatedAt: '2026-12-10T18:35:00.000Z',
    config: makeThemeConfig('birthday', 'light'),
  },
];
