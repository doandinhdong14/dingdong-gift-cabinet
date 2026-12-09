import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export interface EffectConfig {
  // Lời chúc Giáng sinh (tương tự Card 2)
  wishesText: string;
  textCount: number;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;

  // Ảnh kỷ niệm bay trong không gian
  photoCount: number;
  photoScale: number;
  photoCornerRadius: number;
  customPhoto1: string;
  customPhoto2: string;
  customPhoto3: string;
  customPhoto4: string;

  // Khung cảnh Thung lũng Tuyết & Rừng thông
  showVillageProps: boolean;
  pineDensity: number;
  snowTerrainColor: string;
  cabinWindowGlow: number;
  skyColor: string;

  // Tuyết rơi & Hạt sáng
  snowflakeCount: number;
  snowOrbCount: number;
  snowFallSpeed: number;

  // Chuyển động & Bố cục (Seed)
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  seed: number;
}

export const DEFAULT_CHRISTMAS_WISHES = [
  'Giáng sinh vui vẻ',
  'Giáng sinh an lành',
  'Yêu thương mùa Giáng sinh',
  'Mong bạn luôn hạnh phúc',
  'Merry Christmas',
];

export const defaults: EffectConfig = {
  // Lời chúc
  wishesText: DEFAULT_CHRISTMAS_WISHES.join(' | '),
  textCount: 68,
  textColor: '#FFFFFF',
  glowEnabled: true,
  glowColor: '#4CC9FF',
  glowIntensity: 1.25,
  glowSpread: 0.65,
  textScale: 1.0,

  // Ảnh kỷ niệm
  photoCount: 10,
  photoScale: 0.78,
  photoCornerRadius: 0.08,
  customPhoto1: '',
  customPhoto2: '',
  customPhoto3: '',
  customPhoto4: '',

  // Thung lũng & Ngôi làng mùa đông
  showVillageProps: true,
  pineDensity: 156,
  snowTerrainColor: '#5b7694',
  cabinWindowGlow: 1.45,
  skyColor: '#02040a',

  // Tuyết rơi
  snowflakeCount: 185,
  snowOrbCount: 200,
  snowFallSpeed: 0.82,

  // Chuyển động
  driftEnabled: true,
  driftSpeed: 0.36,
  cloudSpinSpeed: 1.1,
  seed: 42,
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function sanitizeMediaUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed.slice(0, 200000);
  }
  return '';
}

export function parseWishesList(wishesText: string): string[] {
  const parts = wishesText
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0 ? parts : [...DEFAULT_CHRISTMAS_WISHES];
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      wishesText:
        typeof obj.wishesText === 'string' && obj.wishesText.trim().length > 0
          ? obj.wishesText.slice(0, 1200)
          : defaults.wishesText,
      textCount: Math.round(clampNumber(obj.textCount, 20, 180, defaults.textCount)),
      textColor: isValidHexColor(obj.textColor) ? (obj.textColor as string) : defaults.textColor,
      glowEnabled: typeof obj.glowEnabled === 'boolean' ? obj.glowEnabled : defaults.glowEnabled,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      glowIntensity: clampNumber(obj.glowIntensity, 0, 2.5, defaults.glowIntensity),
      glowSpread: clampNumber(obj.glowSpread, 0.1, 1.2, defaults.glowSpread),
      textScale: clampNumber(obj.textScale, 0.5, 2.0, defaults.textScale),

      photoCount: Math.round(clampNumber(obj.photoCount, 0, 32, defaults.photoCount)),
      photoScale: clampNumber(obj.photoScale, 0.35, 1.8, defaults.photoScale),
      photoCornerRadius: clampNumber(obj.photoCornerRadius, 0, 0.22, defaults.photoCornerRadius),
      customPhoto1: sanitizeMediaUrl(obj.customPhoto1),
      customPhoto2: sanitizeMediaUrl(obj.customPhoto2),
      customPhoto3: sanitizeMediaUrl(obj.customPhoto3),
      customPhoto4: sanitizeMediaUrl(obj.customPhoto4),

      showVillageProps: typeof obj.showVillageProps === 'boolean' ? obj.showVillageProps : defaults.showVillageProps,
      pineDensity: Math.round(clampNumber(obj.pineDensity, 30, 180, defaults.pineDensity)),
      snowTerrainColor: isValidHexColor(obj.snowTerrainColor)
        ? (obj.snowTerrainColor as string)
        : defaults.snowTerrainColor,
      cabinWindowGlow: clampNumber(obj.cabinWindowGlow, 0.2, 2.5, defaults.cabinWindowGlow),
      skyColor: isValidHexColor(obj.skyColor) ? (obj.skyColor as string) : defaults.skyColor,

      snowflakeCount: Math.round(clampNumber(obj.snowflakeCount, 20, 320, defaults.snowflakeCount)),
      snowOrbCount: Math.round(clampNumber(obj.snowOrbCount, 20, 480, defaults.snowOrbCount)),
      snowFallSpeed: clampNumber(obj.snowFallSpeed, 0.1, 2.5, defaults.snowFallSpeed),

      driftEnabled: typeof obj.driftEnabled === 'boolean' ? obj.driftEnabled : defaults.driftEnabled,
      driftSpeed: clampNumber(obj.driftSpeed, 0, 1.5, defaults.driftSpeed),
      cloudSpinSpeed: clampNumber(obj.cloudSpinSpeed, -10, 10, defaults.cloudSpinSpeed),
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
