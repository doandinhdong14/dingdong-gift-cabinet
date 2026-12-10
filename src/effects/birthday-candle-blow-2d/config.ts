import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';

export interface EffectConfig {
  // Ngôn ngữ & Nội dung chữ
  language: CardLanguage;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;

  // Thời lượng & Hiệu ứng tương tác
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  glowIntensity: number;

  // Bảng màu 2D
  backgroundColor: string;
  cakePrimaryColor: string;
  icingColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  language: 'vi',
  mainTitle: 'Có một món quà nhỏ dành cho cậu...',
  subTitle: 'Nhưng trước khi mở, thổi nến trước nhé 🎂',
  extinguishedText: 'Ngọn nến đã tắt...',
  showLanguageToggle: true,

  matchDuration: 1.35,
  holdDuration: 2.4,
  autoLightMatch: true,
  showBunting: true,
  showSparkles: true,
  glowIntensity: 1.1,

  backgroundColor: '#13080d',
  cakePrimaryColor: '#dfb0b6',
  icingColor: '#f8efe8',
  goldAccentColor: '#d4ae64',
  flameColor: '#ffaa38',
  textColor: '#f7f0f3',
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseLanguage(val: unknown): CardLanguage {
  if (val === 'vi' || val === 'en') return val;
  return defaults.language;
}

function sanitizeText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { success: false, errors: [{ path: '', message: 'Config must be a plain object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      language: parseLanguage(obj.language),
      mainTitle: sanitizeText(obj.mainTitle, 90, defaults.mainTitle),
      subTitle: sanitizeText(obj.subTitle, 110, defaults.subTitle),
      extinguishedText: sanitizeText(obj.extinguishedText, 80, defaults.extinguishedText),
      showLanguageToggle:
        typeof obj.showLanguageToggle === 'boolean'
          ? obj.showLanguageToggle
          : defaults.showLanguageToggle,

      matchDuration: clampNumber(obj.matchDuration, 0.6, 3.0, defaults.matchDuration),
      holdDuration: clampNumber(obj.holdDuration, 0.8, 4.5, defaults.holdDuration),
      autoLightMatch:
        typeof obj.autoLightMatch === 'boolean' ? obj.autoLightMatch : defaults.autoLightMatch,
      showBunting: typeof obj.showBunting === 'boolean' ? obj.showBunting : defaults.showBunting,
      showSparkles: typeof obj.showSparkles === 'boolean' ? obj.showSparkles : defaults.showSparkles,
      glowIntensity: clampNumber(obj.glowIntensity, 0.3, 2.0, defaults.glowIntensity),

      backgroundColor: isValidHexColor(obj.backgroundColor)
        ? (obj.backgroundColor as string)
        : defaults.backgroundColor,
      cakePrimaryColor: isValidHexColor(obj.cakePrimaryColor)
        ? (obj.cakePrimaryColor as string)
        : defaults.cakePrimaryColor,
      icingColor: isValidHexColor(obj.icingColor)
        ? (obj.icingColor as string)
        : defaults.icingColor,
      goldAccentColor: isValidHexColor(obj.goldAccentColor)
        ? (obj.goldAccentColor as string)
        : defaults.goldAccentColor,
      flameColor: isValidHexColor(obj.flameColor)
        ? (obj.flameColor as string)
        : defaults.flameColor,
      textColor: isValidHexColor(obj.textColor)
        ? (obj.textColor as string)
        : defaults.textColor,
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
