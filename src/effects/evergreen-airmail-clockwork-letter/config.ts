import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type TextRevealStyle = 'clockwork-gold' | 'glow-flow' | 'ink-fade';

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
  clockworkGlowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export const defaults: EffectConfig = {
  recipientName: 'Người bạn quý mến',
  senderName: 'North Pole Clockwork',
  greetingTitle: 'Gửi khoảnh khắc đêm Giáng Sinh,',
  letterMessage:
    'Khi kim đồng hồ chạm khắc thời khắc giao mùa, chúc mọi dự định ấp ủ của bạn đều hóa thành niềm vui trọn vẹn. Cảm ơn vì đã đi qua một năm thật đẹp cùng nhau. Chúc Giáng Sinh an lành và năm mới rực rỡ! 🕰️🎄✨',
  holdHintText: 'Giữ vào con dấu tròn North Pole để mở thư',

  holdDuration: 1.0,
  revealSpeed: 22,
  revealStyle: 'clockwork-gold',
  fontSize: 15,

  inkColor: '#2d1c12',
  accentColor: '#eab308',
  backdropColor: '#24160e',

  snowEnabled: true,
  clockworkGlowEnabled: true,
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
  if (val === 'clockwork-gold' || val === 'glow-flow' || val === 'ink-fade') return val;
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
      clockworkGlowEnabled:
        typeof obj.clockworkGlowEnabled === 'boolean'
          ? obj.clockworkGlowEnabled
          : defaults.clockworkGlowEnabled,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
      autoStartOpened:
        typeof obj.autoStartOpened === 'boolean' ? obj.autoStartOpened : defaults.autoStartOpened,
    };

    return { success: true, data };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
