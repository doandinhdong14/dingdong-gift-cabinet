import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type LedDiodeShape = 'square' | 'rounded' | 'diamond';

export interface EffectConfig {
  // Kích thước & Dáng cây thông 3D (mặc định dáng cao thanh thoát)
  treeHeight: number;
  treeRadius: number;
  tierCount: number;

  // Điểm ảnh LED Ma trận & Độ nét
  ledShape: LedDiodeShape;
  pixelDensity: number;
  pixelSize: number;
  foliageColor: string;
  foliageTipColor: string;

  // Dải ánh sáng xoắn ốc & Đèn trang trí
  ribbonEnabled: boolean;
  ribbonColor: string;
  ribbonTurns: number;
  ornamentDensity: number;

  // Ngôi sao đỉnh & Hộp quà rơi 3D
  starEnabled: boolean;
  starColor: string;
  giftsEnabled: boolean;
  floorGridEnabled: boolean;

  // Nền không gian đêm & Hạt sao
  backgroundColor: string;
  starDustEnabled: boolean;
  starDustCount: number;

  // Hoạt cảnh & Xoay ngắm 3D
  autoRotate: boolean;
  autoRotateSpeed: number;
  buildAnimation: boolean;
  buildDuration: number;
  shimmerSweep: boolean;

  // Lời chúc
  showCaption: boolean;
  titleText: string;
  subtitleText: string;
}

export const defaults: EffectConfig = {
  treeHeight: 4.6,
  treeRadius: 1.48,
  tierCount: 9,

  ledShape: 'square',
  pixelDensity: 5400,
  pixelSize: 1.0,
  foliageColor: '#22c55e',
  foliageTipColor: '#bef264',

  ribbonEnabled: true,
  ribbonColor: '#f0f9ff',
  ribbonTurns: 4.5,
  ornamentDensity: 150,

  starEnabled: true,
  starColor: '#fde047',
  giftsEnabled: true,
  floorGridEnabled: true,

  backgroundColor: '#04060c',
  starDustEnabled: true,
  starDustCount: 380,

  autoRotate: true,
  autoRotateSpeed: 0.3,
  buildAnimation: true,
  buildDuration: 6.0,
  shimmerSweep: true,

  showCaption: true,
  titleText: 'MERRY CHRISTMAS',
  subtitleText: '2026',
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseLedShape(val: unknown): LedDiodeShape {
  if (val === 'square' || val === 'rounded' || val === 'diamond') return val;
  return defaults.ledShape;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      treeHeight: clampNumber(obj.treeHeight, 2.2, 6.2, defaults.treeHeight),
      treeRadius: clampNumber(obj.treeRadius, 0.9, 2.4, defaults.treeRadius),
      tierCount: Math.round(clampNumber(obj.tierCount, 5, 14, defaults.tierCount)),

      ledShape: parseLedShape(obj.ledShape),
      pixelDensity: Math.round(clampNumber(obj.pixelDensity, 1800, 9000, defaults.pixelDensity)),
      pixelSize: clampNumber(obj.pixelSize, 0.6, 1.8, defaults.pixelSize),
      foliageColor: isValidHexColor(obj.foliageColor) ? (obj.foliageColor as string) : defaults.foliageColor,
      foliageTipColor: isValidHexColor(obj.foliageTipColor) ? (obj.foliageTipColor as string) : defaults.foliageTipColor,

      ribbonEnabled: typeof obj.ribbonEnabled === 'boolean' ? obj.ribbonEnabled : defaults.ribbonEnabled,
      ribbonColor: isValidHexColor(obj.ribbonColor) ? (obj.ribbonColor as string) : defaults.ribbonColor,
      ribbonTurns: clampNumber(obj.ribbonTurns, 2.0, 8.0, defaults.ribbonTurns),
      ornamentDensity: Math.round(clampNumber(obj.ornamentDensity, 0, 320, defaults.ornamentDensity)),

      starEnabled: typeof obj.starEnabled === 'boolean' ? obj.starEnabled : defaults.starEnabled,
      starColor: isValidHexColor(obj.starColor) ? (obj.starColor as string) : defaults.starColor,
      giftsEnabled: typeof obj.giftsEnabled === 'boolean' ? obj.giftsEnabled : defaults.giftsEnabled,
      floorGridEnabled: typeof obj.floorGridEnabled === 'boolean' ? obj.floorGridEnabled : defaults.floorGridEnabled,

      backgroundColor: isValidHexColor(obj.backgroundColor) ? (obj.backgroundColor as string) : defaults.backgroundColor,
      starDustEnabled: typeof obj.starDustEnabled === 'boolean' ? obj.starDustEnabled : defaults.starDustEnabled,
      starDustCount: Math.round(clampNumber(obj.starDustCount, 50, 1000, defaults.starDustCount)),

      autoRotate: typeof obj.autoRotate === 'boolean' ? obj.autoRotate : defaults.autoRotate,
      autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0.0, 2.5, defaults.autoRotateSpeed),
      buildAnimation: typeof obj.buildAnimation === 'boolean' ? obj.buildAnimation : defaults.buildAnimation,
      buildDuration: clampNumber(obj.buildDuration, 2.0, 10.0, defaults.buildDuration),
      shimmerSweep: typeof obj.shimmerSweep === 'boolean' ? obj.shimmerSweep : defaults.shimmerSweep,

      showCaption: typeof obj.showCaption === 'boolean' ? obj.showCaption : defaults.showCaption,
      titleText:
        typeof obj.titleText === 'string' && obj.titleText.trim().length > 0
          ? obj.titleText.slice(0, 60)
          : defaults.titleText,
      subtitleText:
        typeof obj.subtitleText === 'string'
          ? obj.subtitleText.slice(0, 60)
          : defaults.subtitleText,
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
