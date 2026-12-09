import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type AsciiCharsetMode = 'classic' | 'code' | 'festive';

export interface EffectConfig {
  // Kích thước & Hình dáng cây thông 3D
  treeHeight: number;
  treeRadius: number;
  tierCount: number;

  // Hệ thống ký tự ASCII & Độ nét
  asciiCharset: AsciiCharsetMode;
  glyphDensity: number;
  glyphSize: number;
  foliageColor: string;
  foliageHighlightColor: string;

  // Dây ruy-băng & Đèn trang trí
  garlandEnabled: boolean;
  garlandColor: string;
  garlandTurns: number;
  ornamentDensity: number;

  // Ngôi sao đỉnh & Hộp quà 3D
  starEnabled: boolean;
  starColor: string;
  giftsEnabled: boolean;

  // Bầu trời đêm & Tuyết rơi
  backgroundColor: string;
  snowEnabled: boolean;
  snowCount: number;

  // Chuyển động & Tương tác 3D
  autoRotate: boolean;
  autoRotateSpeed: number;
  buildAnimation: boolean;
  buildDuration: number;

  // Lời chúc dưới cây thông
  showCaption: boolean;
  titleText: string;
  subtitleText: string;
}

export const defaults: EffectConfig = {
  // Kích thước & Hình dáng cây thông 3D
  treeHeight: 3.4,
  treeRadius: 1.45,
  tierCount: 7,

  // Hệ thống ký tự ASCII & Độ nét
  asciiCharset: 'classic',
  glyphDensity: 4600,
  glyphSize: 0.95,
  foliageColor: '#10b981',
  foliageHighlightColor: '#6ee7b7',

  // Dây ruy-băng & Đèn trang trí
  garlandEnabled: true,
  garlandColor: '#ff2e4c',
  garlandTurns: 4.5,
  ornamentDensity: 130,

  // Ngôi sao đỉnh & Hộp quà 3D
  starEnabled: true,
  starColor: '#fde047',
  giftsEnabled: true,

  // Bầu trời đêm & Tuyết rơi
  backgroundColor: '#05162d',
  snowEnabled: true,
  snowCount: 450,

  // Chuyển động & Tương tác 3D
  autoRotate: true,
  autoRotateSpeed: 0.35,
  buildAnimation: true,
  buildDuration: 5.5,

  // Lời chúc dưới cây thông
  showCaption: true,
  titleText: 'MERRY CHRISTMAS',
  subtitleText: 'A WINTER NIGHT, WRITTEN IN LIGHT',
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseCharset(val: unknown): AsciiCharsetMode {
  if (val === 'classic' || val === 'code' || val === 'festive') return val;
  return defaults.asciiCharset;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      treeHeight: clampNumber(obj.treeHeight, 1.8, 5.5, defaults.treeHeight),
      treeRadius: clampNumber(obj.treeRadius, 0.8, 2.4, defaults.treeRadius),
      tierCount: Math.round(clampNumber(obj.tierCount, 4, 12, defaults.tierCount)),

      asciiCharset: parseCharset(obj.asciiCharset),
      glyphDensity: Math.round(clampNumber(obj.glyphDensity, 1200, 8000, defaults.glyphDensity)),
      glyphSize: clampNumber(obj.glyphSize, 0.6, 2.0, defaults.glyphSize),
      foliageColor: isValidHexColor(obj.foliageColor) ? (obj.foliageColor as string) : defaults.foliageColor,
      foliageHighlightColor: isValidHexColor(obj.foliageHighlightColor)
        ? (obj.foliageHighlightColor as string)
        : defaults.foliageHighlightColor,

      garlandEnabled: typeof obj.garlandEnabled === 'boolean' ? obj.garlandEnabled : defaults.garlandEnabled,
      garlandColor: isValidHexColor(obj.garlandColor) ? (obj.garlandColor as string) : defaults.garlandColor,
      garlandTurns: clampNumber(obj.garlandTurns, 2.0, 8.0, defaults.garlandTurns),
      ornamentDensity: Math.round(clampNumber(obj.ornamentDensity, 0, 320, defaults.ornamentDensity)),

      starEnabled: typeof obj.starEnabled === 'boolean' ? obj.starEnabled : defaults.starEnabled,
      starColor: isValidHexColor(obj.starColor) ? (obj.starColor as string) : defaults.starColor,
      giftsEnabled: typeof obj.giftsEnabled === 'boolean' ? obj.giftsEnabled : defaults.giftsEnabled,

      backgroundColor: isValidHexColor(obj.backgroundColor)
        ? (obj.backgroundColor as string)
        : defaults.backgroundColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowCount: Math.round(clampNumber(obj.snowCount, 50, 1200, defaults.snowCount)),

      autoRotate: typeof obj.autoRotate === 'boolean' ? obj.autoRotate : defaults.autoRotate,
      autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0.0, 2.5, defaults.autoRotateSpeed),
      buildAnimation: typeof obj.buildAnimation === 'boolean' ? obj.buildAnimation : defaults.buildAnimation,
      buildDuration: clampNumber(obj.buildDuration, 1.5, 10.0, defaults.buildDuration),

      showCaption: typeof obj.showCaption === 'boolean' ? obj.showCaption : defaults.showCaption,
      titleText:
        typeof obj.titleText === 'string' && obj.titleText.trim().length > 0
          ? obj.titleText.slice(0, 60)
          : defaults.titleText,
      subtitleText:
        typeof obj.subtitleText === 'string'
          ? obj.subtitleText.slice(0, 90)
          : defaults.subtitleText,
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
