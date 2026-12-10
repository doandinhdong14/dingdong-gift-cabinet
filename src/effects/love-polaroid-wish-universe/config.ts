import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';
import photo1 from './assets/photo_1.jpg';
import photo2 from './assets/photo_2.jpg';
import photo3 from './assets/photo_3.jpg';
import photo4 from './assets/photo_4.jpg';

export interface PolaroidPhotoItem {
  id: string;
  url: string;
}

export interface EffectConfig {
  // Lời chúc tình yêu & hiệu ứng chữ neon
  wishesText: string;
  textCount: number;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;

  // Khung ảnh Polaroid có trái tim hồng
  photos: PolaroidPhotoItem[];
  photoCount: number;
  photoScale: number;
  polaroidFrameColor: string;
  polaroidHeartColor: string;

  // Trái tim 3D đỏ cam & bầu trời sao
  heartCount: number;
  heartColor: string;
  heartScale: number;
  heartSpinSpeed: number;
  starCount: number;
  skyColor: string;

  // Chuyển động trôi & tương tác chạm giữ gom yêu thương
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  showHoldPrompt: boolean;
  holdPromptText: string;
  gatheredText: string;
  holdDuration: number;
  seed: number;
}

export const DEFAULT_LOVE_WISHES: string[] = [
  'Em là tất cả của anh 🐻',
  'Anh thương em ❤️',
  'Mãi mãi bên em 💍✨',
  'Em là cả thế giới của anh 🌍💗',
  'Có em là có hạnh phúc 🌸💗',
  'Cảm ơn em đã đến bên anh 🌷',
  'Anh yêu em nhiều lắm ❤️',
  'Em là định mệnh của anh 💗',
  'Yêu em ❤️',
  'Suốt đời này chỉ yêu mình em 💖',
  'Bên em là bình yên 🌷☁️',
  'Trái tim anh thuộc về em ❤️',
  'Em xinh nhất quả đất 🪞💗',
  'Em là điều tuyệt vời nhất 🦋💗',
  'Yêu em nhiều hơn hôm qua ❤️',
];

export const DEFAULT_POLAROID_SOURCES: string[] = [photo1, photo2, photo3, photo4];

export const defaultPhotos: PolaroidPhotoItem[] = DEFAULT_POLAROID_SOURCES.map((url, idx) => ({
  id: `polaroid-${idx + 1}`,
  url,
}));

export const defaults: EffectConfig = {
  wishesText: DEFAULT_LOVE_WISHES.join(' | '),
  textCount: 110,
  textColor: '#FFF7FB',
  glowEnabled: true,
  glowColor: '#FF69B4',
  glowIntensity: 0.95,
  glowSpread: 0.52,
  textScale: 0.92,

  photos: defaultPhotos,
  photoCount: 12,
  photoScale: 0.92,
  polaroidFrameColor: '#FAF6F2',
  polaroidHeartColor: '#E0638D',

  heartCount: 32,
  heartColor: '#FF2E08',
  heartScale: 1.0,
  heartSpinSpeed: 1.15,
  starCount: 2400,
  skyColor: '#020003',

  driftEnabled: true,
  driftSpeed: 1.85,
  cloudSpinSpeed: 0,
  showHoldPrompt: true,
  holdPromptText: 'chạm & giữ để gom yêu thương',
  gatheredText: 'đã gom trọn yêu thương • chạm để bung tỏa',
  holdDuration: 1.8,
  seed: 80,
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
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function isSafeImageUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('assets/')
  ) {
    return true;
  }
  return false;
}

function sanitizePhotoItem(item: unknown, idx: number): PolaroidPhotoItem {
  const fallback = defaultPhotos[idx % defaultPhotos.length];
  if (typeof item === 'string' && isSafeImageUrl(item)) {
    return { id: `polaroid-${idx + 1}`, url: item.trim().slice(0, 300000) };
  }
  if (!item || typeof item !== 'object') {
    return { ...fallback, id: `polaroid-${idx + 1}` };
  }
  const obj = item as Record<string, unknown>;
  const id =
    typeof obj.id === 'string' && obj.id.trim().length > 0
      ? obj.id.trim().slice(0, 64)
      : `polaroid-${idx + 1}`;
  const rawUrl = typeof obj.url === 'string' ? obj.url.trim() : '';
  const url = isSafeImageUrl(rawUrl) ? rawUrl.slice(0, 300000) : fallback.url;
  return { id, url };
}

export function parseLoveWishesList(wishesText: string): string[] {
  const parts = wishesText
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0 ? parts : [...DEFAULT_LOVE_WISHES];
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return {
        success: false,
        errors: [{ path: '', message: 'Config must be a plain object' }],
      };
    }

    const obj = input as Record<string, unknown>;

    let photos = defaultPhotos;
    if (Array.isArray(obj.photos) && obj.photos.length > 0) {
      photos = obj.photos.slice(0, 12).map((item, idx) => sanitizePhotoItem(item, idx));
    }

    const data: EffectConfig = {
      wishesText:
        typeof obj.wishesText === 'string' && obj.wishesText.trim().length > 0
          ? obj.wishesText.slice(0, 2400)
          : defaults.wishesText,
      textCount: Math.round(clampNumber(obj.textCount, 30, 200, defaults.textCount)),
      textColor: isValidHexColor(obj.textColor) ? (obj.textColor as string) : defaults.textColor,
      glowEnabled: typeof obj.glowEnabled === 'boolean' ? obj.glowEnabled : defaults.glowEnabled,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      glowIntensity: clampNumber(obj.glowIntensity, 0, 2.5, defaults.glowIntensity),
      glowSpread: clampNumber(obj.glowSpread, 0.15, 1.2, defaults.glowSpread),
      textScale: clampNumber(obj.textScale, 0.5, 2.0, defaults.textScale),

      photos,
      photoCount: Math.round(clampNumber(obj.photoCount, 0, 32, defaults.photoCount)),
      photoScale: clampNumber(obj.photoScale, 0.4, 1.8, defaults.photoScale),
      polaroidFrameColor: isValidHexColor(obj.polaroidFrameColor)
        ? (obj.polaroidFrameColor as string)
        : defaults.polaroidFrameColor,
      polaroidHeartColor: isValidHexColor(obj.polaroidHeartColor)
        ? (obj.polaroidHeartColor as string)
        : defaults.polaroidHeartColor,

      heartCount: Math.round(clampNumber(obj.heartCount, 0, 80, defaults.heartCount)),
      heartColor: isValidHexColor(obj.heartColor) ? (obj.heartColor as string) : defaults.heartColor,
      heartScale: clampNumber(obj.heartScale, 0.4, 2.0, defaults.heartScale),
      heartSpinSpeed: clampNumber(obj.heartSpinSpeed, 0, 3.0, defaults.heartSpinSpeed),
      starCount: Math.round(clampNumber(obj.starCount, 300, 4000, defaults.starCount)),
      skyColor: isValidHexColor(obj.skyColor) ? (obj.skyColor as string) : defaults.skyColor,

      driftEnabled: typeof obj.driftEnabled === 'boolean' ? obj.driftEnabled : defaults.driftEnabled,
      driftSpeed: clampNumber(obj.driftSpeed, 0, 4.0, defaults.driftSpeed),
      cloudSpinSpeed: clampNumber(obj.cloudSpinSpeed, -10, 10, defaults.cloudSpinSpeed),
      showHoldPrompt:
        typeof obj.showHoldPrompt === 'boolean' ? obj.showHoldPrompt : defaults.showHoldPrompt,
      holdPromptText: sanitizeText(obj.holdPromptText, 80, defaults.holdPromptText),
      gatheredText: sanitizeText(obj.gatheredText, 90, defaults.gatheredText),
      holdDuration: clampNumber(obj.holdDuration, 0.6, 4.0, defaults.holdDuration),
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
