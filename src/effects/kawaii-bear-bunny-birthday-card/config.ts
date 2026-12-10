import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type TextRevealStyle = 'glow-flow' | 'sparkle-pen' | 'ink-fade';

export interface EffectConfig {
  greetingTitle: string;
  letterMessage: string;
  signatureText: string;

  revealSpeed: number;
  revealStyle: TextRevealStyle;
  fontSize: number;

  inkColor: string;
  titleColor: string;
  accentColor: string;
  backdropColor: string;

  particlesEnabled: boolean;
  tiltEnabled: boolean;
  soundEnabled: boolean;
}

export const defaults: EffectConfig = {
  greetingTitle: 'Gửi cậu nhỏ đáng yêu,',
  letterMessage:
    'Thêm một tuổi mới với thật nhiều nụ cười tươi, những giấc mơ ngọt ngào và muôn điều kỳ diệu đang chờ phía trước nhé! Chúc cậu luôn bình an, được yêu thương thật nhiều và mỗi ngày đều ấm áp như chiếc bánh sinh nhật nhỏ xinh này. 🧸🐰🧁',
  signatureText: '— Tuổi mới nhiều phép màu ✨',

  revealSpeed: 16,
  revealStyle: 'sparkle-pen',
  fontSize: 14,

  inkColor: '#452b1e',
  titleColor: '#7c462b',
  accentColor: '#fbbf24',
  backdropColor: '#2a1d17',

  particlesEnabled: true,
  tiltEnabled: true,
  soundEnabled: true,
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseRevealStyle(val: unknown): TextRevealStyle {
  if (val === 'glow-flow' || val === 'sparkle-pen' || val === 'ink-fade') return val;
  return defaults.revealStyle;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      greetingTitle:
        typeof obj.greetingTitle === 'string' && obj.greetingTitle.trim().length > 0
          ? obj.greetingTitle.slice(0, 60)
          : defaults.greetingTitle,
      letterMessage:
        typeof obj.letterMessage === 'string' && obj.letterMessage.trim().length > 0
          ? obj.letterMessage.slice(0, 600)
          : defaults.letterMessage,
      signatureText:
        typeof obj.signatureText === 'string'
          ? obj.signatureText.slice(0, 60)
          : defaults.signatureText,

      revealSpeed: Math.round(clampNumber(obj.revealSpeed, 6, 50, defaults.revealSpeed)),
      revealStyle: parseRevealStyle(obj.revealStyle),
      fontSize: Math.round(clampNumber(obj.fontSize, 12, 22, defaults.fontSize)),

      inkColor: isValidHexColor(obj.inkColor) ? (obj.inkColor as string) : defaults.inkColor,
      titleColor: isValidHexColor(obj.titleColor) ? (obj.titleColor as string) : defaults.titleColor,
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      backdropColor: isValidHexColor(obj.backdropColor) ? (obj.backdropColor as string) : defaults.backdropColor,

      particlesEnabled:
        typeof obj.particlesEnabled === 'boolean' ? obj.particlesEnabled : defaults.particlesEnabled,
      tiltEnabled: typeof obj.tiltEnabled === 'boolean' ? obj.tiltEnabled : defaults.tiltEnabled,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
    };

    return { success: true, data };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
