import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type CardLanguage = 'vi' | 'en';
export type FireworkPalette = 'rose-gold' | 'champagne-gold' | 'sakura-aurora' | 'celestial-prism';

export interface EffectConfig {
  // Ngôn ngữ & Nội dung chữ
  language: CardLanguage;
  eyebrowText: string;
  mainTitle: string;
  wish1: string;
  wish2: string;
  wish3: string;
  wish4: string;
  revealSubtitle: string;
  showLanguageToggle: boolean;

  // Hiệu ứng sao chổi & pháo hoa trời đêm
  cometDuration: number;
  fireworkIntensity: number;
  secondaryBursts: boolean;
  starDensity: number;
  fireworkPalette: FireworkPalette;

  // Bảng màu
  roomBgColor: string;
  nightSkyColor: string;
  tagPaperColor: string;
  ribbonColor: string;
  textColor: string;
}

export const defaults: EffectConfig = {
  language: 'vi',
  eyebrowText: 'MỘT ĐIỀU ƯỚC',
  mainTitle: 'Bây giờ... chọn một điều ước cho ngày sinh nhật của cậu.',
  wish1: 'Hạnh phúc hơn',
  wish2: 'Trúng Vietlott',
  wish3: 'Khỏe mạnh hơn',
  wish4: 'Bình yên hơn',
  revealSubtitle: 'Điều ước đã hóa sao chổi bay lên trời đêm ✨',
  showLanguageToggle: true,

  cometDuration: 1.95,
  fireworkIntensity: 1.25,
  secondaryBursts: true,
  starDensity: 1.0,
  fireworkPalette: 'rose-gold',

  roomBgColor: '#220d15',
  nightSkyColor: '#050817',
  tagPaperColor: '#f3ead7',
  ribbonColor: '#f1b5af',
  textColor: '#f7ecef',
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

function parsePalette(val: unknown): FireworkPalette {
  if (
    val === 'rose-gold' ||
    val === 'champagne-gold' ||
    val === 'sakura-aurora' ||
    val === 'celestial-prism'
  ) {
    return val;
  }
  return defaults.fireworkPalette;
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
      eyebrowText: sanitizeText(obj.eyebrowText, 40, defaults.eyebrowText),
      mainTitle: sanitizeText(obj.mainTitle, 110, defaults.mainTitle),
      wish1: sanitizeText(obj.wish1, 36, defaults.wish1),
      wish2: sanitizeText(obj.wish2, 36, defaults.wish2),
      wish3: sanitizeText(obj.wish3, 36, defaults.wish3),
      wish4: sanitizeText(obj.wish4, 36, defaults.wish4),
      revealSubtitle: sanitizeText(obj.revealSubtitle, 100, defaults.revealSubtitle),
      showLanguageToggle:
        typeof obj.showLanguageToggle === 'boolean'
          ? obj.showLanguageToggle
          : defaults.showLanguageToggle,

      cometDuration: clampNumber(obj.cometDuration, 1.1, 3.6, defaults.cometDuration),
      fireworkIntensity: clampNumber(obj.fireworkIntensity, 0.5, 2.0, defaults.fireworkIntensity),
      secondaryBursts:
        typeof obj.secondaryBursts === 'boolean'
          ? obj.secondaryBursts
          : defaults.secondaryBursts,
      starDensity: clampNumber(obj.starDensity, 0.3, 1.5, defaults.starDensity),
      fireworkPalette: parsePalette(obj.fireworkPalette),

      roomBgColor: isValidHexColor(obj.roomBgColor)
        ? (obj.roomBgColor as string)
        : defaults.roomBgColor,
      nightSkyColor: isValidHexColor(obj.nightSkyColor)
        ? (obj.nightSkyColor as string)
        : defaults.nightSkyColor,
      tagPaperColor: isValidHexColor(obj.tagPaperColor)
        ? (obj.tagPaperColor as string)
        : defaults.tagPaperColor,
      ribbonColor: isValidHexColor(obj.ribbonColor)
        ? (obj.ribbonColor as string)
        : defaults.ribbonColor,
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
