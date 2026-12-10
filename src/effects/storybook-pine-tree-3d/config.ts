import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export interface EffectConfig {
  // Kích thước & Hình dáng cây thông 3D
  treeHeight: number;
  treeWidth: number;
  tierCount: number;

  // Bảng màu tán lá & thân cây (phong cách minh họa)
  foliageColor: string;
  foliageHighlightColor: string;
  trunkColor: string;

  // Dây đèn đom đóm & Ngôi sao đỉnh cây
  garlandEnabled: boolean;
  garlandTurns: number;
  bulbCount: number;
  wireColor: string;
  lightColor: string;
  starEnabled: boolean;
  starColor: string;
  lightGlow: number;
  twinkleSpeed: number;

  // Nền trời, đồi tuyết & tuyết rơi
  skyTopColor: string;
  skyHorizonColor: string;
  snowHillColor: string;
  snowEnabled: boolean;
  snowCount: number;
  snowSpeed: number;

  // Chuyển động & Tương tác 3D
  autoRotate: boolean;
  autoRotateSpeed: number;
  breezeSway: boolean;

  // Lời chúc tùy chọn (mặc định tắt để giữ nguyên nét tranh như ảnh)
  showCaption: boolean;
  titleText: string;
  subtitleText: string;

  // Hạt giống tạo dáng cành ngẫu nhiên ổn định
  seed: number;
}

export const defaults: EffectConfig = {
  treeHeight: 3.48,
  treeWidth: 1.42,
  tierCount: 9,

  foliageColor: '#315944',
  foliageHighlightColor: '#4c7b5f',
  trunkColor: '#463226',

  garlandEnabled: true,
  garlandTurns: 4.3,
  bulbCount: 52,
  wireColor: '#e2c468',
  lightColor: '#ffea85',
  starEnabled: true,
  starColor: '#ffe375',
  lightGlow: 1.0,
  twinkleSpeed: 1.0,

  skyTopColor: '#8fa9b1',
  skyHorizonColor: '#b5c8cd',
  snowHillColor: '#f5f3ec',
  snowEnabled: true,
  snowCount: 320,
  snowSpeed: 0.55,

  autoRotate: true,
  autoRotateSpeed: 0.15,
  breezeSway: true,

  showCaption: false,
  titleText: 'Merry Christmas',
  subtitleText: 'Warm Wishes & Winter Peace',

  seed: 50,
};

function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      treeHeight: clampNumber(obj.treeHeight, 2.2, 4.8, defaults.treeHeight),
      treeWidth: clampNumber(obj.treeWidth, 0.85, 2.1, defaults.treeWidth),
      tierCount: Math.round(clampNumber(obj.tierCount, 5, 12, defaults.tierCount)),

      foliageColor: isValidHexColor(obj.foliageColor) ? obj.foliageColor : defaults.foliageColor,
      foliageHighlightColor: isValidHexColor(obj.foliageHighlightColor)
        ? obj.foliageHighlightColor
        : defaults.foliageHighlightColor,
      trunkColor: isValidHexColor(obj.trunkColor) ? obj.trunkColor : defaults.trunkColor,

      garlandEnabled:
        typeof obj.garlandEnabled === 'boolean' ? obj.garlandEnabled : defaults.garlandEnabled,
      garlandTurns: clampNumber(obj.garlandTurns, 2.0, 7.0, defaults.garlandTurns),
      bulbCount: Math.round(clampNumber(obj.bulbCount, 16, 100, defaults.bulbCount)),
      wireColor: isValidHexColor(obj.wireColor) ? obj.wireColor : defaults.wireColor,
      lightColor: isValidHexColor(obj.lightColor) ? obj.lightColor : defaults.lightColor,
      starEnabled: typeof obj.starEnabled === 'boolean' ? obj.starEnabled : defaults.starEnabled,
      starColor: isValidHexColor(obj.starColor) ? obj.starColor : defaults.starColor,
      lightGlow: clampNumber(obj.lightGlow, 0.2, 2.0, defaults.lightGlow),
      twinkleSpeed: clampNumber(obj.twinkleSpeed, 0.0, 2.5, defaults.twinkleSpeed),

      skyTopColor: isValidHexColor(obj.skyTopColor) ? obj.skyTopColor : defaults.skyTopColor,
      skyHorizonColor: isValidHexColor(obj.skyHorizonColor)
        ? obj.skyHorizonColor
        : defaults.skyHorizonColor,
      snowHillColor: isValidHexColor(obj.snowHillColor) ? obj.snowHillColor : defaults.snowHillColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowCount: Math.round(clampNumber(obj.snowCount, 40, 800, defaults.snowCount)),
      snowSpeed: clampNumber(obj.snowSpeed, 0.1, 2.0, defaults.snowSpeed),

      autoRotate: typeof obj.autoRotate === 'boolean' ? obj.autoRotate : defaults.autoRotate,
      autoRotateSpeed: clampNumber(obj.autoRotateSpeed, 0.0, 1.5, defaults.autoRotateSpeed),
      breezeSway: typeof obj.breezeSway === 'boolean' ? obj.breezeSway : defaults.breezeSway,

      showCaption: typeof obj.showCaption === 'boolean' ? obj.showCaption : defaults.showCaption,
      titleText:
        typeof obj.titleText === 'string' && obj.titleText.trim().length > 0
          ? obj.titleText.trim().slice(0, 48)
          : defaults.titleText,
      subtitleText:
        typeof obj.subtitleText === 'string'
          ? obj.subtitleText.trim().slice(0, 72)
          : defaults.subtitleText,

      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
