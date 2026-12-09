import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type TextRevealStyle = 'glow-flow' | 'emerald-shimmer' | 'ink-fade';

export interface EffectConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;

  holdDuration: number;
  revealSpeed: number;
  revealStyle: TextRevealStyle;
  fontSize: number;

  inkColor: string;
  accentColor: string;
  backdropColor: string;

  snowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export const defaults: EffectConfig = {
  recipientName: 'Người thương',
  senderName: 'North Pole Express',
  greetingTitle: 'Chào mùa đông dịu dàng,',
  letterMessage:
    'Giữa những trang sách mùa đông và cành tầm gửi xanh biếc, mong rằng lá thư nhỏ này sẽ mang đến cho bạn thật nhiều hơi ấm, sự bình yên và những giấc mơ ngọt ngào trong đêm Giáng Sinh. Merry Christmas! ❄️🎄✨',
  holdHintText: 'Giữ vào con dấu tròn North Pole để mở thư',

  holdDuration: 1.0,
  revealSpeed: 22,
  revealStyle: 'glow-flow',
  fontSize: 16,

  inkColor: '#2f271e',
  accentColor: '#dc2626',
  backdropColor: '#1a2820',

  snowEnabled: true,
  soundEnabled: true,
  autoStartOpened: false,
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function parseRevealStyle(val: unknown): TextRevealStyle {
  if (val === 'glow-flow' || val === 'emerald-shimmer' || val === 'ink-fade') return val;
  return defaults.revealStyle;
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      recipientName:
        typeof obj.recipientName === 'string' && obj.recipientName.trim().length > 0
          ? obj.recipientName.slice(0, 40)
          : defaults.recipientName,
      senderName:
        typeof obj.senderName === 'string' && obj.senderName.trim().length > 0
          ? obj.senderName.slice(0, 40)
          : defaults.senderName,
      greetingTitle:
        typeof obj.greetingTitle === 'string' && obj.greetingTitle.trim().length > 0
          ? obj.greetingTitle.slice(0, 60)
          : defaults.greetingTitle,
      letterMessage:
        typeof obj.letterMessage === 'string' && obj.letterMessage.trim().length > 0
          ? obj.letterMessage.slice(0, 600)
          : defaults.letterMessage,
      holdHintText:
        typeof obj.holdHintText === 'string' && obj.holdHintText.trim().length > 0
          ? obj.holdHintText.slice(0, 70)
          : defaults.holdHintText,

      holdDuration: clampNumber(obj.holdDuration, 0.4, 2.5, defaults.holdDuration),
      revealSpeed: Math.round(clampNumber(obj.revealSpeed, 8, 55, defaults.revealSpeed)),
      revealStyle: parseRevealStyle(obj.revealStyle),
      fontSize: Math.round(clampNumber(obj.fontSize, 13, 22, defaults.fontSize)),

      inkColor: isValidHexColor(obj.inkColor) ? (obj.inkColor as string) : defaults.inkColor,
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      backdropColor: isValidHexColor(obj.backdropColor) ? (obj.backdropColor as string) : defaults.backdropColor,

      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
      autoStartOpened:
        typeof obj.autoStartOpened === 'boolean' ? obj.autoStartOpened : defaults.autoStartOpened,
    };

    return { success: true, data };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
