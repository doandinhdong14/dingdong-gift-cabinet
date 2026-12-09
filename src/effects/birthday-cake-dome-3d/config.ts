import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export interface EffectConfig {
  // Nội dung chữ & Lời chúc
  headlinePrefix: string;
  headlineAccent: string;
  wishSubtitle: string;
  wishCardMessage: string;

  // Bảng màu studio & bánh kem
  backgroundColor: string;
  domeTintColor: string;
  standColor: string;
  spongeColor: string;
  fillingColor: string;
  icingColor: string;
  headlineColor: string;
  accentColor: string;

  // Hiệu ứng & Chuyển động
  showGlassDome: boolean;
  openDomeOnBurst: boolean;
  balloonCount: number;
  confettiDensity: number;
  continuousConfetti: boolean;
  candleLitByDefault: boolean;
  showInteractiveButtons: boolean;
  autoRotateSpeed: number;
  animationSpeed: number;
  glowIntensity: number;
  seed: number;
}

export const defaults: EffectConfig = {
  headlinePrefix: 'Happy',
  headlineAccent: 'Birthday!',
  wishSubtitle: 'Make a wish & celebrate ✨',
  wishCardMessage: 'Chúc bạn một tuổi mới thật rực rỡ, tràn đầy tiếng cười và những điều kỳ diệu ngọt ngào nhất!',

  backgroundColor: '#FCF8F2',
  domeTintColor: '#DFD4F8',
  standColor: '#DDD2F5',
  spongeColor: '#F2B880',
  fillingColor: '#F5C4C4',
  icingColor: '#FFFDF9',
  headlineColor: '#2D2436',
  accentColor: '#A8798B',

  showGlassDome: true,
  openDomeOnBurst: false,
  balloonCount: 6,
  confettiDensity: 340,
  continuousConfetti: true,
  candleLitByDefault: true,
  showInteractiveButtons: true,
  autoRotateSpeed: 0.28,
  animationSpeed: 1.0,
  glowIntensity: 1.15,
  seed: 30,
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function sanitizeText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return '';
  return trimmed.slice(0, maxLen);
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>((raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      success: false,
      errors: [{ path: '', message: 'Config must be a plain object' }],
    };
  }
  const input = raw as Partial<EffectConfig>;

  return {
    success: true,
    data: {
      headlinePrefix: sanitizeText(input.headlinePrefix, 40, defaults.headlinePrefix) || defaults.headlinePrefix,
      headlineAccent: sanitizeText(input.headlineAccent, 40, defaults.headlineAccent) || defaults.headlineAccent,
      wishSubtitle:
        typeof input.wishSubtitle === 'string'
          ? input.wishSubtitle.trim().slice(0, 90)
          : defaults.wishSubtitle,
      wishCardMessage:
        typeof input.wishCardMessage === 'string'
          ? input.wishCardMessage.trim().slice(0, 260) || defaults.wishCardMessage
          : defaults.wishCardMessage,

      backgroundColor: isValidHexColor(input.backgroundColor) ? input.backgroundColor! : defaults.backgroundColor,
      domeTintColor: isValidHexColor(input.domeTintColor) ? input.domeTintColor! : defaults.domeTintColor,
      standColor: isValidHexColor(input.standColor) ? input.standColor! : defaults.standColor,
      spongeColor: isValidHexColor(input.spongeColor) ? input.spongeColor! : defaults.spongeColor,
      fillingColor: isValidHexColor(input.fillingColor) ? input.fillingColor! : defaults.fillingColor,
      icingColor: isValidHexColor(input.icingColor) ? input.icingColor! : defaults.icingColor,
      headlineColor: isValidHexColor(input.headlineColor) ? input.headlineColor! : defaults.headlineColor,
      accentColor: isValidHexColor(input.accentColor) ? input.accentColor! : defaults.accentColor,

      showGlassDome: typeof input.showGlassDome === 'boolean' ? input.showGlassDome : defaults.showGlassDome,
      openDomeOnBurst: typeof input.openDomeOnBurst === 'boolean' ? input.openDomeOnBurst : defaults.openDomeOnBurst,
      balloonCount: Math.round(clampNumber(input.balloonCount, 0, 8, defaults.balloonCount)),
      confettiDensity: Math.round(clampNumber(input.confettiDensity, 60, 520, defaults.confettiDensity)),
      continuousConfetti:
        typeof input.continuousConfetti === 'boolean' ? input.continuousConfetti : defaults.continuousConfetti,
      candleLitByDefault:
        typeof input.candleLitByDefault === 'boolean' ? input.candleLitByDefault : defaults.candleLitByDefault,
      showInteractiveButtons:
        typeof input.showInteractiveButtons === 'boolean'
          ? input.showInteractiveButtons
          : defaults.showInteractiveButtons,
      autoRotateSpeed: clampNumber(input.autoRotateSpeed, 0, 2.0, defaults.autoRotateSpeed),
      animationSpeed: clampNumber(input.animationSpeed, 0.5, 2.0, defaults.animationSpeed),
      glowIntensity: clampNumber(input.glowIntensity, 0.2, 2.2, defaults.glowIntensity),
      seed: Math.round(clampNumber(input.seed, 1, 9999, defaults.seed)),
    },
  };
});
