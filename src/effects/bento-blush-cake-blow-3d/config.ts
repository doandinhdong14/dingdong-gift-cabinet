import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';
export type BentoVisualStyle = 'cozy-bento-night' | 'morning-bakery' | 'peach-sunset' | 'berry-latte';

export interface EffectConfig {
  // Tên người & Số tuổi trên mặt bánh bento
  recipientName: string;
  age: number;

  // Ngôn ngữ & Nội dung thiệp (Card 35)
  language: CardLanguage;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;

  // Phong cách & Hiệu ứng 3D
  visualStyle: BentoVisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingDaisies: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;

  // Bảng màu
  backgroundColor: string;
  cakeBaseColor: string;
  blushCenterColor: string;
  boxColor: string;
  icingColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  recipientName: 'Ngọc Huyền',
  age: 21,

  language: 'vi',
  mainTitle: 'Chiếc bánh nhỏ xinh dành tặng cậu...',
  subTitle: 'Nhấn giữ ngọn nến để ước và thổi tắt nhé 🌼',
  extinguishedText: 'Điều ước tuổi mới đã bay lên rồi...',
  showLanguageToggle: true,

  visualStyle: 'cozy-bento-night',
  matchDuration: 1.35,
  holdDuration: 2.3,
  autoLightMatch: true,
  showBunting: true,
  showSparkles: true,
  showFloatingDaisies: true,
  burstOnExtinguish: true,
  autoRotateSpeed: 0.22,
  glowIntensity: 1.25,

  backgroundColor: '#1a110e',
  cakeBaseColor: '#f3ead8',
  blushCenterColor: '#eb9ea8',
  boxColor: '#dfd3be',
  icingColor: '#fffdf8',
  goldAccentColor: '#e4be73',
  flameColor: '#ffaa38',
  textColor: '#fdf4ea',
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

function parseVisualStyle(val: unknown): BentoVisualStyle {
  if (
    val === 'cozy-bento-night' ||
    val === 'morning-bakery' ||
    val === 'peach-sunset' ||
    val === 'berry-latte'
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
        showFloatingDaisies:
          typeof obj.showFloatingDaisies === 'boolean'
            ? obj.showFloatingDaisies
            : defaults.showFloatingDaisies,
        burstOnExtinguish:
          typeof obj.burstOnExtinguish === 'boolean'
            ? obj.burstOnExtinguish
            : defaults.burstOnExtinguish,
        autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0, 1.2, defaults.autoRotateSpeed),
        glowIntensity: clampNumber(obj.glowIntensity, 0.3, 2.2, defaults.glowIntensity),

        backgroundColor: isValidHexColor(obj.backgroundColor)
          ? (obj.backgroundColor as string)
          : defaults.backgroundColor,
        cakeBaseColor: isValidHexColor(obj.cakeBaseColor)
          ? (obj.cakeBaseColor as string)
          : defaults.cakeBaseColor,
        blushCenterColor: isValidHexColor(obj.blushCenterColor)
          ? (obj.blushCenterColor as string)
          : defaults.blushCenterColor,
        boxColor: isValidHexColor(obj.boxColor) ? (obj.boxColor as string) : defaults.boxColor,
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
      },
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
