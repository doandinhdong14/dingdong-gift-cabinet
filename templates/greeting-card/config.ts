import { cardData } from './cardData';

export interface UnifiedCardConfig {
  headline: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  letterMessage: string;
  floatingWishes: string;
  photos: string[];
  accentColor: string;
  snowEnabled: boolean;
}

export const defaults: UnifiedCardConfig = {
  ...cardData,
  accentColor: '#e11d48',
  snowEnabled: true,
};

export type ConfigValidationResult<C> =
  | { success: true; data: C }
  | { success: false; errors: Array<{ path: string; message: string }> };

export const configCodec = {
  parse(input: unknown): ConfigValidationResult<UnifiedCardConfig> {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }
    const obj = input as Record<string, unknown>;
    const photos = Array.isArray(obj.photos)
      ? obj.photos.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
      : defaults.photos;

    return {
      success: true,
      data: {
        headline: typeof obj.headline === 'string' && obj.headline.trim() ? obj.headline.slice(0, 80) : defaults.headline,
        subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 120) : defaults.subtitle,
        recipientName: typeof obj.recipientName === 'string' ? obj.recipientName.slice(0, 60) : defaults.recipientName,
        senderName: typeof obj.senderName === 'string' ? obj.senderName.slice(0, 60) : defaults.senderName,
        letterMessage:
          typeof obj.letterMessage === 'string' && obj.letterMessage.trim()
            ? obj.letterMessage.slice(0, 800)
            : defaults.letterMessage,
        floatingWishes:
          typeof obj.floatingWishes === 'string' && obj.floatingWishes.trim()
            ? obj.floatingWishes.slice(0, 1200)
            : defaults.floatingWishes,
        photos,
        accentColor:
          typeof obj.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(obj.accentColor)
            ? obj.accentColor
            : defaults.accentColor,
        snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      },
    };
  },
};
