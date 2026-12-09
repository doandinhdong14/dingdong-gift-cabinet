import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type WishFontStyle = 'script' | 'bold';

export interface EffectConfig {
  // Mở đầu & Trình tự
  autoStart: boolean;
  startLabel: string;
  dotWordOne: string;
  dotWordTwo: string;
  introSpeed: number;

  // Lời chúc Giáng Sinh bay trong vũ trụ 3D
  wishesText: string;
  textCount: number;
  textColor: string;
  fontStyle: WishFontStyle;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  textScale: number;

  // Khung lễ hội & Chủ đề đỏ nhung
  showFestiveFrame: boolean;
  backdropColor: string;
  backdropHighlightColor: string;
  treeGoldColor: string;

  // Tuyết rơi & Vật trang trí 3D
  snowCount: number;
  ornamentCount: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  seed: number;
}

export const DEFAULT_WISHES = [
  'Giáng sinh an lành',
  'Giáng sinh vui vẻ',
  'Merry Christmas',
];

export const defaults: EffectConfig = {
  autoStart: false,
  startLabel: 'Start',
  dotWordOne: 'Merry',
  dotWordTwo: 'Christmas',
  introSpeed: 1.0,

  wishesText: DEFAULT_WISHES.join(' | '),
  textCount: 68,
  textColor: '#ffffff',
  fontStyle: 'script',
  glowEnabled: true,
  glowColor: '#ffd6dd',
  glowIntensity: 0.82,
  textScale: 1.0,

  showFestiveFrame: true,
  backdropColor: '#5c050d',
  backdropHighlightColor: '#ab101e',
  treeGoldColor: '#e7bf6d',

  snowCount: 165,
  ornamentCount: 28,
  driftEnabled: true,
  driftSpeed: 0.36,
  cloudSpinSpeed: 0.45,
  seed: 26,
};

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function finiteNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    return {
      success: true,
      data: {
        autoStart: typeof obj.autoStart === 'boolean' ? obj.autoStart : defaults.autoStart,
        startLabel: cleanText(obj.startLabel, defaults.startLabel, 24),
        dotWordOne: cleanText(obj.dotWordOne, defaults.dotWordOne, 20),
        dotWordTwo: cleanText(obj.dotWordTwo, defaults.dotWordTwo, 24),
        introSpeed: finiteNumber(obj.introSpeed, defaults.introSpeed, 0.4, 2.5),

        wishesText:
          typeof obj.wishesText === 'string' && obj.wishesText.trim().length > 0
            ? obj.wishesText.slice(0, 600)
            : defaults.wishesText,
        textCount: Math.round(finiteNumber(obj.textCount, defaults.textCount, 12, 110)),
        textColor: isHexColor(obj.textColor) ? obj.textColor : defaults.textColor,
        fontStyle: obj.fontStyle === 'bold' ? 'bold' : 'script',
        glowEnabled: typeof obj.glowEnabled === 'boolean' ? obj.glowEnabled : defaults.glowEnabled,
        glowColor: isHexColor(obj.glowColor) ? obj.glowColor : defaults.glowColor,
        glowIntensity: finiteNumber(obj.glowIntensity, defaults.glowIntensity, 0, 2.0),
        textScale: finiteNumber(obj.textScale, defaults.textScale, 0.6, 1.8),

        showFestiveFrame:
          typeof obj.showFestiveFrame === 'boolean' ? obj.showFestiveFrame : defaults.showFestiveFrame,
        backdropColor: isHexColor(obj.backdropColor) ? obj.backdropColor : defaults.backdropColor,
        backdropHighlightColor: isHexColor(obj.backdropHighlightColor)
          ? obj.backdropHighlightColor
          : defaults.backdropHighlightColor,
        treeGoldColor: isHexColor(obj.treeGoldColor) ? obj.treeGoldColor : defaults.treeGoldColor,

        snowCount: Math.round(finiteNumber(obj.snowCount, defaults.snowCount, 0, 420)),
        ornamentCount: Math.round(finiteNumber(obj.ornamentCount, defaults.ornamentCount, 0, 48)),
        driftEnabled: typeof obj.driftEnabled === 'boolean' ? obj.driftEnabled : defaults.driftEnabled,
        driftSpeed: finiteNumber(obj.driftSpeed, defaults.driftSpeed, 0, 2.0),
        cloudSpinSpeed: finiteNumber(obj.cloudSpinSpeed, defaults.cloudSpinSpeed, 0, 2.5),
        seed: Math.round(finiteNumber(obj.seed, defaults.seed, 1, 999999)),
      },
    };
  },
  (_fromVersion: number, value: unknown) => {
    const parsed = configCodec.parse(value);
    return parsed.success ? parsed.data : { ...defaults };
  }
);
