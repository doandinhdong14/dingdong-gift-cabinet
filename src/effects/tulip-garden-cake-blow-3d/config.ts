import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';
export type CakeVisualStyle = 'midnight-candle' | 'pastel-studio' | 'golden-hour' | 'cherry-velvet';

export interface EffectConfig {
  // Người nhận & Số tuổi trên mặt bánh
  recipientName: string;
  age: number;
  cakeInscription: string;

  // Ngôn ngữ & Nội dung thiệp (kế thừa Card 35)
  language: CardLanguage;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;

  // Phong cách & Hiệu ứng 3D
  visualStyle: CakeVisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingPetals: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;

  // Bảng màu tùy chỉnh
  backgroundColor: string;
  cakePrimaryColor: string;
  tulipColor: string;
  leafColor: string;
  icingColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  recipientName: 'Minh Anh',
  age: 22,
  cakeInscription: 'bloom where you are planted ♡',

  language: 'vi',
  mainTitle: 'Có một món quà nhỏ dành cho cậu...',
  subTitle: 'Nhưng trước khi mở, giữ nến để thổi nhé 🌷',
  extinguishedText: 'Ngọn nến đã tắt... Chúc tuổi mới rực rỡ!',
  showLanguageToggle: true,

  visualStyle: 'midnight-candle',
  matchDuration: 1.35,
  holdDuration: 2.3,
  autoLightMatch: true,
  showBunting: true,
  showSparkles: true,
  showFloatingPetals: true,
  burstOnExtinguish: true,
  autoRotateSpeed: 0.22,
  glowIntensity: 1.25,

  backgroundColor: '#160910',
  cakePrimaryColor: '#e9a7b3',
  tulipColor: '#de7c92',
  leafColor: '#7b8f68',
  icingColor: '#fff6f5',
  goldAccentColor: '#dfb56b',
  flameColor: '#ffaa38',
  textColor: '#fdf2f5',
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseLanguage(val: unknown): CardLanguage {
  return val === 'en' ? 'en' : 'vi';
}

function parseVisualStyle(val: unknown): CakeVisualStyle {
  if (
    val === 'midnight-candle' ||
    val === 'pastel-studio' ||
    val === 'golden-hour' ||
    val === 'cherry-velvet'
  ) {
    return val;
  }
  return defaults.visualStyle;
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
      recipientName: sanitizeText(obj.recipientName, 26, defaults.recipientName),
      age: Math.round(clampNumber(obj.age, 1, 120, defaults.age)),
      cakeInscription: sanitizeText(obj.cakeInscription, 42, defaults.cakeInscription),

      language: parseLanguage(obj.language),
      mainTitle: sanitizeText(obj.mainTitle, 90, defaults.mainTitle),
      subTitle: sanitizeText(obj.subTitle, 110, defaults.subTitle),
      extinguishedText: sanitizeText(obj.extinguishedText, 90, defaults.extinguishedText),
      showLanguageToggle:
        typeof obj.showLanguageToggle === 'boolean'
          ? obj.showLanguageToggle
          : defaults.showLanguageToggle,

      visualStyle: parseVisualStyle(obj.visualStyle),
      matchDuration: clampNumber(obj.matchDuration, 0.6, 3.0, defaults.matchDuration),
      holdDuration: clampNumber(obj.holdDuration, 0.8, 4.5, defaults.holdDuration),
      autoLightMatch:
        typeof obj.autoLightMatch === 'boolean' ? obj.autoLightMatch : defaults.autoLightMatch,
      showBunting: typeof obj.showBunting === 'boolean' ? obj.showBunting : defaults.showBunting,
      showSparkles: typeof obj.showSparkles === 'boolean' ? obj.showSparkles : defaults.showSparkles,
      showFloatingPetals:
        typeof obj.showFloatingPetals === 'boolean'
          ? obj.showFloatingPetals
          : defaults.showFloatingPetals,
      burstOnExtinguish:
        typeof obj.burstOnExtinguish === 'boolean'
          ? obj.burstOnExtinguish
          : defaults.burstOnExtinguish,
      autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0, 1.2, defaults.autoRotateSpeed),
      glowIntensity: clampNumber(obj.glowIntensity, 0.3, 2.2, defaults.glowIntensity),

      backgroundColor: isValidHexColor(obj.backgroundColor)
        ? (obj.backgroundColor as string)
        : defaults.backgroundColor,
      cakePrimaryColor: isValidHexColor(obj.cakePrimaryColor)
        ? (obj.cakePrimaryColor as string)
        : defaults.cakePrimaryColor,
      tulipColor: isValidHexColor(obj.tulipColor)
        ? (obj.tulipColor as string)
        : defaults.tulipColor,
      leafColor: isValidHexColor(obj.leafColor)
        ? (obj.leafColor as string)
        : defaults.leafColor,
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

    return { success: true, data };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
