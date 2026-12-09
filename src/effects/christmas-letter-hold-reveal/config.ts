import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export type TextRevealStyle = 'glow-flow' | 'ink-fade';

export interface EffectConfig {
  // Nội dung bức thư
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;

  // Tốc độ & Kiểu chạy chữ
  holdDuration: number;
  revealSpeed: number;
  revealStyle: TextRevealStyle;
  fontSize: number;

  // Bảng màu Scrapbook cổ điển
  plaidColor: string;
  paperColor: string;
  inkColor: string;
  waxSealColor: string;

  // Không khí lễ hội
  snowEnabled: boolean;
  autoStartOpened: boolean;
}

export const defaults: EffectConfig = {
  greetingTitle: 'Merry christmas',
  letterMessage:
    '🎄 ❤️ Chúc bạn một mùa Giáng sinh an lành, luôn vui vẻ, hạnh phúc và được yêu thương thật nhiều. Mong mọi điều dịu dàng nhất sẽ đến với bạn, hôm nay và cả những ngày sau nữa. Merry Christmas! 🎁 ✨',
  holdHintText: 'Giữ vào con dấu để mở thư',

  holdDuration: 1.0,
  revealSpeed: 22,
  revealStyle: 'glow-flow',
  fontSize: 18,

  plaidColor: '#8d332f',
  paperColor: '#efe2cb',
  inkColor: '#2a201a',
  waxSealColor: '#9e1c24',

  snowEnabled: true,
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
  if (val === 'glow-flow' || val === 'ink-fade') return val;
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
      holdHintText:
        typeof obj.holdHintText === 'string' && obj.holdHintText.trim().length > 0
          ? obj.holdHintText.slice(0, 60)
          : defaults.holdHintText,

      holdDuration: clampNumber(obj.holdDuration, 0.4, 2.5, defaults.holdDuration),
      revealSpeed: Math.round(clampNumber(obj.revealSpeed, 8, 55, defaults.revealSpeed)),
      revealStyle: parseRevealStyle(obj.revealStyle),
      fontSize: Math.round(clampNumber(obj.fontSize, 14, 24, defaults.fontSize)),

      plaidColor: isValidHexColor(obj.plaidColor) ? (obj.plaidColor as string) : defaults.plaidColor,
      paperColor: isValidHexColor(obj.paperColor) ? (obj.paperColor as string) : defaults.paperColor,
      inkColor: isValidHexColor(obj.inkColor) ? (obj.inkColor as string) : defaults.inkColor,
      waxSealColor: isValidHexColor(obj.waxSealColor) ? (obj.waxSealColor as string) : defaults.waxSealColor,

      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      autoStartOpened:
        typeof obj.autoStartOpened === 'boolean' ? obj.autoStartOpened : defaults.autoStartOpened,
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
