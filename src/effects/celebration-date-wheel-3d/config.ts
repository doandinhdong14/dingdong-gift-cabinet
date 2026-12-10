import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';
import { CARD_THEMES, VALID_CARD_THEMES, type CardThemeId } from './themes';

export type { CardThemeId } from './themes';

export type OccasionMode =
  | 'auto'
  | 'birthday'
  | 'christmas'
  | 'new-year'
  | 'valentine'
  | 'celebration';

export type ResolvedOccasion = Exclude<OccasionMode, 'auto'>;

export type ArtisticFontStyle =
  | 'calligraphy'
  | 'script'
  | 'royal-serif'
  | 'charm';

export interface EffectConfig {
  // Phong cách nền & Nhãn mở đầu
  theme: CardThemeId;
  chapterLabel: string;

  // Ngày & Nhãn tháng
  targetDay: number;
  monthLabel: string;

  // Câu chúc & Kiểu chữ nghệ thuật
  occasion: OccasionMode;
  headlineText: string;
  subWishText: string;
  fontStyle: ArtisticFontStyle;

  // Bảng màu tùy chỉnh (tùy chọn ghi đè bảng màu theo nền)
  useCustomColors: boolean;
  backdropHighlightColor: string;
  backdropColor: string;
  spotlightColor: string;
  goldColor: string;
  accentColor: string;
  mutedNumeralColor: string;

  // Chuyển động & Chi tiết trang trí
  autoStart: boolean;
  spinDuration: number;
  spinSteps: number;
  glowStrength: number;
  showMotifArt: boolean;
  showSparkles: boolean;
  sparkleCount: number;
  seed: number;
}

const defaultTheme = CARD_THEMES['galaxy-dark'];

export const defaults: EffectConfig = {
  theme: 'galaxy-dark',
  chapterLabel: 'MỞ ĐẦU',

  targetDay: 17,
  monthLabel: 'Tháng 7',

  occasion: 'auto',
  headlineText: 'Happy Birthday',
  subWishText: '',
  fontStyle: 'calligraphy',

  useCustomColors: false,
  backdropHighlightColor: defaultTheme.backdropHighlightColor,
  backdropColor: defaultTheme.backdropColor,
  spotlightColor: defaultTheme.spotlightColor,
  goldColor: defaultTheme.goldColor,
  accentColor: defaultTheme.accentColor,
  mutedNumeralColor: defaultTheme.mutedNumeralColor,

  autoStart: true,
  spinDuration: 2.2,
  spinSteps: 16,
  glowStrength: 0.5,
  showMotifArt: true,
  showSparkles: true,
  sparkleCount: 10,
  seed: 33,
};

const VALID_OCCASIONS: OccasionMode[] = [
  'auto',
  'birthday',
  'christmas',
  'new-year',
  'valentine',
  'celebration',
];

const VALID_FONT_STYLES: ArtisticFontStyle[] = [
  'calligraphy',
  'script',
  'royal-serif',
  'charm',
];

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

export function resolveOccasion(
  occasion: OccasionMode,
  headlineText: string,
  monthLabel: string
): ResolvedOccasion {
  if (occasion !== 'auto') return occasion;
  const combined = `${headlineText} ${monthLabel}`.toLowerCase();

  if (
    /christmas|xmas|noel|giáng sinh|giang sinh|santa|mùa đông|winter/.test(combined)
  ) {
    return 'christmas';
  }
  if (/new year|năm mới|nam moi|tết|tet|202\d/.test(combined)) {
    return 'new-year';
  }
  if (/valentine|love|yêu|yeu|tình nhân|anniversary|kỷ niệm|ky niem/.test(combined)) {
    return 'valentine';
  }
  if (/birthday|sinh nhật|sinh nhat|tuổi mới|tuoi moi|bday/.test(combined)) {
    return 'birthday';
  }
  return 'celebration';
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;
    const rawTheme = obj.theme as CardThemeId;
    const rawOccasion = obj.occasion as OccasionMode;
    const rawFontStyle = obj.fontStyle as ArtisticFontStyle;

    return {
      success: true,
      data: {
        theme: VALID_CARD_THEMES.includes(rawTheme) ? rawTheme : defaults.theme,
        chapterLabel:
          typeof obj.chapterLabel === 'string'
            ? obj.chapterLabel.trim().slice(0, 28)
            : defaults.chapterLabel,

        targetDay: Math.round(finiteNumber(obj.targetDay, defaults.targetDay, 1, 31)),
        monthLabel: cleanText(obj.monthLabel, defaults.monthLabel, 28),

        occasion: VALID_OCCASIONS.includes(rawOccasion) ? rawOccasion : defaults.occasion,
        headlineText: cleanText(obj.headlineText, defaults.headlineText, 48),
        subWishText:
          typeof obj.subWishText === 'string'
            ? obj.subWishText.trim().slice(0, 140)
            : defaults.subWishText,
        fontStyle: VALID_FONT_STYLES.includes(rawFontStyle) ? rawFontStyle : defaults.fontStyle,

        useCustomColors:
          typeof obj.useCustomColors === 'boolean'
            ? obj.useCustomColors
            : defaults.useCustomColors,
        backdropHighlightColor: isHexColor(obj.backdropHighlightColor)
          ? obj.backdropHighlightColor
          : defaults.backdropHighlightColor,
        backdropColor: isHexColor(obj.backdropColor) ? obj.backdropColor : defaults.backdropColor,
        spotlightColor: isHexColor(obj.spotlightColor)
          ? obj.spotlightColor
          : defaults.spotlightColor,
        goldColor: isHexColor(obj.goldColor) ? obj.goldColor : defaults.goldColor,
        accentColor: isHexColor(obj.accentColor) ? obj.accentColor : defaults.accentColor,
        mutedNumeralColor: isHexColor(obj.mutedNumeralColor)
          ? obj.mutedNumeralColor
          : defaults.mutedNumeralColor,

        autoStart: typeof obj.autoStart === 'boolean' ? obj.autoStart : defaults.autoStart,
        spinDuration: finiteNumber(obj.spinDuration, defaults.spinDuration, 0.8, 5.0),
        spinSteps: Math.round(finiteNumber(obj.spinSteps, defaults.spinSteps, 5, 40)),
        glowStrength: finiteNumber(obj.glowStrength, defaults.glowStrength, 0, 1.0),
        showMotifArt:
          typeof obj.showMotifArt === 'boolean' ? obj.showMotifArt : defaults.showMotifArt,
        showSparkles:
          typeof obj.showSparkles === 'boolean' ? obj.showSparkles : defaults.showSparkles,
        sparkleCount: Math.round(finiteNumber(obj.sparkleCount, defaults.sparkleCount, 0, 20)),
        seed: Math.round(finiteNumber(obj.seed, defaults.seed, 1, 999999)),
      },
    };
  },
  (_fromVersion: number, value: unknown) => {
    const parsed = configCodec.parse(value);
    return parsed.success ? parsed.data : { ...defaults };
  }
);
