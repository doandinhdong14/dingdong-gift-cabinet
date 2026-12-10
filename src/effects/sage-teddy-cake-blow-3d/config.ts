import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';
export type SageVisualStyle = 'matcha-midnight' | 'ivory-studio' | 'pistachio-party' | 'moss-gold';

export interface EffectConfig {
  // Tên người & Số tuổi trên mặt bánh
  recipientName: string;
  age: number;
  plaqueText: string;

  // Ngôn ngữ & Nội dung thiệp (Card 35)
  language: CardLanguage;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;

  // Phong cách & Hiệu ứng 3D
  visualStyle: SageVisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingLeaves: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;

  // Bảng màu
  backgroundColor: string;
  creamColor: string;
  sageColor: string;
  bearColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  recipientName: 'Gia Hân',
  age: 20,
  plaqueText: 'have a nice day ♡',

  language: 'vi',
  mainTitle: 'Chú gấu nhỏ giữ một điều ước cho cậu...',
  subTitle: 'Nhấn giữ ngọn nến để thổi tắt và nhận lời chúc 🧸',
  extinguishedText: 'Ngọn nến đã tắt... Một tuổi mới thật an yên!',
  showLanguageToggle: true,

  visualStyle: 'matcha-midnight',
  matchDuration: 1.35,
  holdDuration: 2.3,
  autoLightMatch: true,
  showBunting: true,
  showSparkles: true,
  showFloatingLeaves: true,
  burstOnExtinguish: true,
  autoRotateSpeed: 0.22,
  glowIntensity: 1.25,

  backgroundColor: '#0e1610',
  creamColor: '#f5f2e9',
  sageColor: '#8d9d7d',
  bearColor: '#f7f3eb',
  goldAccentColor: '#dec078',
  flameColor: '#ffaa38',
  textColor: '#f3f7ee',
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

function parseVisualStyle(val: unknown): SageVisualStyle {
  if (
    val === 'matcha-midnight' ||
    val === 'ivory-studio' ||
    val === 'pistachio-party' ||
    val === 'moss-gold'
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
        plaqueText: sanitizeText(obj.plaqueText, 30, defaults.plaqueText),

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
        showFloatingLeaves:
          typeof obj.showFloatingLeaves === 'boolean'
            ? obj.showFloatingLeaves
            : defaults.showFloatingLeaves,
        burstOnExtinguish:
          typeof obj.burstOnExtinguish === 'boolean'
            ? obj.burstOnExtinguish
            : defaults.burstOnExtinguish,
        autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0, 1.2, defaults.autoRotateSpeed),
        glowIntensity: clampNumber(obj.glowIntensity, 0.3, 2.2, defaults.glowIntensity),

        backgroundColor: isValidHexColor(obj.backgroundColor)
          ? (obj.backgroundColor as string)
          : defaults.backgroundColor,
        creamColor: isValidHexColor(obj.creamColor)
          ? (obj.creamColor as string)
          : defaults.creamColor,
        sageColor: isValidHexColor(obj.sageColor) ? (obj.sageColor as string) : defaults.sageColor,
        bearColor: isValidHexColor(obj.bearColor) ? (obj.bearColor as string) : defaults.bearColor,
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
