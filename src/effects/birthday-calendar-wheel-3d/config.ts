import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export interface EffectConfig {
  // Nội dung sinh nhật & Ngày khóa
  targetDay: number;
  monthLabel: string;
  headlineText: string;
  subWishText: string;
  wishesText: string;

  // Chuyển động vòng quay lịch 3D
  autoStart: boolean;
  spinDuration: number;
  spinSteps: number;
  motionIntensity: number;
  orbitSpeed: number;

  // Bảng màu rượu vang & vàng champagne
  backdropColor: string;
  backdropHighlightColor: string;
  goldColor: string;
  spotlightColor: string;
  accentColor: string;

  // Lớp hiệu ứng 3D sáng tạo
  showAstrolabeRings: boolean;
  showBalloons: boolean;
  showOrbitingWishes: boolean;
  showWishBanner: boolean;
  sparkleCount: number;
  confettiCount: number;
  seed: number;
}

export const DEFAULT_WISHES = [
  'Chúc mừng sinh nhật rực rỡ',
  'Tuổi mới thật nhiều niềm vui',
  'Mãi hạnh phúc & tỏa sáng',
  'Mọi điều ước đều thành hiện thực',
];

export const defaults: EffectConfig = {
  targetDay: 17,
  monthLabel: 'Tháng 7',
  headlineText: 'Happy Birthday',
  subWishText: 'Chúc bạn một tuổi mới thật rực rỡ & hạnh phúc',
  wishesText: DEFAULT_WISHES.join(' | '),

  autoStart: true,
  spinDuration: 2.5,
  spinSteps: 18,
  motionIntensity: 1.0,
  orbitSpeed: 0.36,

  backdropColor: '#19050b',
  backdropHighlightColor: '#3a0e1d',
  goldColor: '#f7cf78',
  spotlightColor: '#f5a642',
  accentColor: '#ff9ebb',

  showAstrolabeRings: true,
  showBalloons: true,
  showOrbitingWishes: true,
  showWishBanner: true,
  sparkleCount: 160,
  confettiCount: 120,
  seed: 31,
};

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function finiteNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    return {
      success: true,
      data: {
        targetDay: Math.round(finiteNumber(obj.targetDay, defaults.targetDay, 1, 31)),
        monthLabel: cleanText(obj.monthLabel, defaults.monthLabel, 24),
        headlineText: cleanText(obj.headlineText, defaults.headlineText, 36),
        subWishText:
          typeof obj.subWishText === 'string'
            ? obj.subWishText.trim().slice(0, 140)
            : defaults.subWishText,
        wishesText:
          typeof obj.wishesText === 'string' && obj.wishesText.trim().length > 0
            ? obj.wishesText.slice(0, 500)
            : defaults.wishesText,

        autoStart: typeof obj.autoStart === 'boolean' ? obj.autoStart : defaults.autoStart,
        spinDuration: finiteNumber(obj.spinDuration, defaults.spinDuration, 1.0, 6.0),
        spinSteps: Math.round(finiteNumber(obj.spinSteps, defaults.spinSteps, 6, 48)),
        motionIntensity: finiteNumber(obj.motionIntensity, defaults.motionIntensity, 0.2, 2.0),
        orbitSpeed: finiteNumber(obj.orbitSpeed, defaults.orbitSpeed, 0, 2.0),

        backdropColor: isHexColor(obj.backdropColor) ? obj.backdropColor : defaults.backdropColor,
        backdropHighlightColor: isHexColor(obj.backdropHighlightColor)
          ? obj.backdropHighlightColor
          : defaults.backdropHighlightColor,
        goldColor: isHexColor(obj.goldColor) ? obj.goldColor : defaults.goldColor,
        spotlightColor: isHexColor(obj.spotlightColor)
          ? obj.spotlightColor
          : defaults.spotlightColor,
        accentColor: isHexColor(obj.accentColor) ? obj.accentColor : defaults.accentColor,

        showAstrolabeRings:
          typeof obj.showAstrolabeRings === 'boolean'
            ? obj.showAstrolabeRings
            : defaults.showAstrolabeRings,
        showBalloons:
          typeof obj.showBalloons === 'boolean' ? obj.showBalloons : defaults.showBalloons,
        showOrbitingWishes:
          typeof obj.showOrbitingWishes === 'boolean'
            ? obj.showOrbitingWishes
            : defaults.showOrbitingWishes,
        showWishBanner:
          typeof obj.showWishBanner === 'boolean' ? obj.showWishBanner : defaults.showWishBanner,
        sparkleCount: Math.round(finiteNumber(obj.sparkleCount, defaults.sparkleCount, 20, 320)),
        confettiCount: Math.round(finiteNumber(obj.confettiCount, defaults.confettiCount, 0, 280)),
        seed: Math.round(finiteNumber(obj.seed, defaults.seed, 1, 999999)),
      },
    };
  },
  (_fromVersion: number, value: unknown) => {
    const parsed = configCodec.parse(value);
    return parsed.success ? parsed.data : { ...defaults };
  }
);
