import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';
export type UniverseVisualStyle = 'cosmic-indigo' | 'cloud-daylight' | 'nebula-violet' | 'aurora-mint';

export interface EffectConfig {
  // Tên người & Số tuổi trên mặt bánh vũ trụ
  recipientName: string;
  age: number;
  universePhrase: string;

  // Ngôn ngữ & Nội dung thiệp (Card 35)
  language: CardLanguage;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;

  // Phong cách & Hiệu ứng 3D
  visualStyle: UniverseVisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showCosmicOrbits: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;

  // Bảng màu
  backgroundColor: string;
  skyBlueColor: string;
  creamBottomColor: string;
  sunCenterColor: string;
  planetColor: string;
  pipedTextColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  recipientName: 'Thảo Nhi',
  age: 19,
  universePhrase: 'my universe',

  language: 'vi',
  mainTitle: 'Cả vũ trụ nhỏ đang chờ điều ước của cậu...',
  subTitle: 'Nhấn giữ ngọn nến để thổi tắt giữa bầu trời sao ✨',
  extinguishedText: 'Ngọn nến đã tắt... Tỏa sáng như cả vũ trụ nhé!',
  showLanguageToggle: true,

  visualStyle: 'cosmic-indigo',
  matchDuration: 1.35,
  holdDuration: 2.3,
  autoLightMatch: true,
  showBunting: true,
  showSparkles: true,
  showCosmicOrbits: true,
  burstOnExtinguish: true,
  autoRotateSpeed: 0.24,
  glowIntensity: 1.3,

  backgroundColor: '#0b1024',
  skyBlueColor: '#a8d0e2',
  creamBottomColor: '#f1efe9',
  sunCenterColor: '#f5ecc1',
  planetColor: '#7a6894',
  pipedTextColor: '#368ab0',
  goldAccentColor: '#f0cc75',
  flameColor: '#ffaa38',
  textColor: '#f2f6ff',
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

function parseVisualStyle(val: unknown): UniverseVisualStyle {
  if (
    val === 'cosmic-indigo' ||
    val === 'cloud-daylight' ||
    val === 'nebula-violet' ||
    val === 'aurora-mint'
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

    return {
      success: true,
      data: {
        recipientName: sanitizeText(obj.recipientName, 26, defaults.recipientName),
        age: Math.round(clampNumber(obj.age, 1, 120, defaults.age)),
        universePhrase: sanitizeText(obj.universePhrase, 28, defaults.universePhrase),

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
        showCosmicOrbits:
          typeof obj.showCosmicOrbits === 'boolean'
            ? obj.showCosmicOrbits
            : defaults.showCosmicOrbits,
        burstOnExtinguish:
          typeof obj.burstOnExtinguish === 'boolean'
            ? obj.burstOnExtinguish
            : defaults.burstOnExtinguish,
        autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0, 1.2, defaults.autoRotateSpeed),
        glowIntensity: clampNumber(obj.glowIntensity, 0.3, 2.2, defaults.glowIntensity),

        backgroundColor: isValidHexColor(obj.backgroundColor)
          ? (obj.backgroundColor as string)
          : defaults.backgroundColor,
        skyBlueColor: isValidHexColor(obj.skyBlueColor)
          ? (obj.skyBlueColor as string)
          : defaults.skyBlueColor,
        creamBottomColor: isValidHexColor(obj.creamBottomColor)
          ? (obj.creamBottomColor as string)
          : defaults.creamBottomColor,
        sunCenterColor: isValidHexColor(obj.sunCenterColor)
          ? (obj.sunCenterColor as string)
          : defaults.sunCenterColor,
        planetColor: isValidHexColor(obj.planetColor)
          ? (obj.planetColor as string)
          : defaults.planetColor,
        pipedTextColor: isValidHexColor(obj.pipedTextColor)
          ? (obj.pipedTextColor as string)
          : defaults.pipedTextColor,
        goldAccentColor: isValidHexColor(obj.goldAccentColor)
          ? (obj.goldAccentColor as string)
          : defaults.goldAccentColor,
        flameColor: isValidHexColor(obj.flameColor)
          ? (obj.flameColor as string)
          : defaults.flameColor,
        textColor: isValidHexColor(obj.textColor) ? (obj.textColor as string) : defaults.textColor,
      },
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
