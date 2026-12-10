import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';
import photo1 from './assets/photo_1.jpg';
import photo2 from './assets/photo_2.jpg';
import photo3 from './assets/photo_3.jpg';
import photo4 from './assets/photo_4.jpg';
import photo5 from './assets/photo_5.jpg';

export interface PhotoMemoryItem {
  id: string;
  url: string;
}

export interface EffectConfig {
  // Nội dung chữ & Lời chúc
  introTitle: string;
  cakeHeadlineTop: string;
  cakeHeadlineBottom: string;
  blowButtonText: string;
  cutPromptText: string;
  letterTitle: string;
  letterMessage: string;
  typingSpeed: number;

  // Bảng màu
  backdropCenterColor: string;
  backdropEdgeColor: string;
  introTextColor: string;
  headlineColor: string;
  headlineOutlineColor: string;
  letterFrameColor: string;
  letterPaperColor: string;
  buntingColorA: string;
  buntingColorB: string;
  flameColor: string;
  cutSlashColor: string;
  spongeColor: string;

  // Ảnh kỷ niệm
  photos: PhotoMemoryItem[];

  // Hiệu ứng & Chuyển động
  cubeSpinSpeed: number;
  cakeSpinSpeed: number;
  cubeAutoPeek: boolean;
  cutsRequired: number;
  showDecorStickers: boolean;
  showPartyHat: boolean;
  confettiIntensity: number;
  polaroidTunnelSpeed: number;
  seed: number;
}

export const DEFAULT_PHOTO_SOURCES = [
  photo1,
  photo2,
  photo3,
  photo4,
  photo5,
  photo1,
  photo2,
  photo3,
  photo4,
];

export const defaultPhotos: PhotoMemoryItem[] = DEFAULT_PHOTO_SOURCES.map((url, idx) => ({
  id: `photo-${idx + 1}`,
  url,
}));

export const defaults: EffectConfig = {
  introTitle: 'Happy birthday bé iu',
  cakeHeadlineTop: 'Happy',
  cakeHeadlineBottom: 'Birthday',
  blowButtonText: 'Thổi nến',
  cutPromptText: 'Vuốt xuyên qua bánh 3 nhát để cắt',
  letterTitle: 'Happy birthday',
  letterMessage:
    'Em yêu của anh. Em là một cô gái rất đặc biệt. Anh luôn thầm cảm ơn vì em đã đến trong cuộc đời anh! Anh luôn muốn em có tất cả mọi điều tốt đẹp nhất trên thế giới này. Chúc em tuổi mới thật rạng rỡ, bình an và mãi hạnh phúc bên anh nhé!',
  typingSpeed: 24,

  backdropCenterColor: '#fff7f7',
  backdropEdgeColor: '#fad2d6',
  introTextColor: '#9d1c2c',
  headlineColor: '#b83c4c',
  headlineOutlineColor: '#fffaf5',
  letterFrameColor: '#591110',
  letterPaperColor: '#f6efd8',
  buntingColorA: '#f17a96',
  buntingColorB: '#f8a9bc',
  flameColor: '#ff9138',
  cutSlashColor: '#ffe496',
  spongeColor: '#f7e2aa',

  photos: defaultPhotos,

  cubeSpinSpeed: 0.55,
  cakeSpinSpeed: 0.34,
  cubeAutoPeek: false,
  cutsRequired: 3,
  showDecorStickers: true,
  showPartyHat: true,
  confettiIntensity: 1.0,
  polaroidTunnelSpeed: 1.0,
  seed: 70,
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

function sanitizePhotoItem(item: unknown, idx: number): PhotoMemoryItem {
  const fallback = defaultPhotos[idx % defaultPhotos.length];
  if (typeof item === 'string' && item.trim().length > 0) {
    return { id: `photo-${idx + 1}`, url: item.trim() };
  }
  if (!item || typeof item !== 'object') {
    return { ...fallback, id: `photo-${idx + 1}` };
  }
  const obj = item as Record<string, unknown>;
  const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `photo-${idx + 1}`;
  const url = typeof obj.url === 'string' && obj.url.trim() ? obj.url.trim() : fallback.url;
  return { id, url };
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (raw: unknown) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return {
        success: false,
        errors: [{ path: '', message: 'Config must be a plain object' }],
      };
    }

    const obj = raw as Record<string, unknown>;

    let photos = defaultPhotos;
    if (Array.isArray(obj.photos) && obj.photos.length > 0) {
      photos = obj.photos.slice(0, 12).map((item, idx) => sanitizePhotoItem(item, idx));
    }

    return {
      success: true,
      data: {
        introTitle: sanitizeText(obj.introTitle, 60, defaults.introTitle),
        cakeHeadlineTop: sanitizeText(obj.cakeHeadlineTop, 30, defaults.cakeHeadlineTop),
        cakeHeadlineBottom: sanitizeText(obj.cakeHeadlineBottom, 30, defaults.cakeHeadlineBottom),
        blowButtonText: sanitizeText(obj.blowButtonText, 30, defaults.blowButtonText),
        cutPromptText: sanitizeText(obj.cutPromptText, 80, defaults.cutPromptText),
        letterTitle: sanitizeText(obj.letterTitle, 50, defaults.letterTitle),
        letterMessage: sanitizeText(obj.letterMessage, 600, defaults.letterMessage),
        typingSpeed: Math.round(clampNumber(obj.typingSpeed, 8, 60, defaults.typingSpeed)),

        backdropCenterColor: isValidHexColor(obj.backdropCenterColor)
          ? (obj.backdropCenterColor as string)
          : defaults.backdropCenterColor,
        backdropEdgeColor: isValidHexColor(obj.backdropEdgeColor)
          ? (obj.backdropEdgeColor as string)
          : defaults.backdropEdgeColor,
        introTextColor: isValidHexColor(obj.introTextColor)
          ? (obj.introTextColor as string)
          : defaults.introTextColor,
        headlineColor: isValidHexColor(obj.headlineColor)
          ? (obj.headlineColor as string)
          : defaults.headlineColor,
        headlineOutlineColor: isValidHexColor(obj.headlineOutlineColor)
          ? (obj.headlineOutlineColor as string)
          : defaults.headlineOutlineColor,
        letterFrameColor: isValidHexColor(obj.letterFrameColor)
          ? (obj.letterFrameColor as string)
          : defaults.letterFrameColor,
        letterPaperColor: isValidHexColor(obj.letterPaperColor)
          ? (obj.letterPaperColor as string)
          : defaults.letterPaperColor,
        buntingColorA: isValidHexColor(obj.buntingColorA)
          ? (obj.buntingColorA as string)
          : defaults.buntingColorA,
        buntingColorB: isValidHexColor(obj.buntingColorB)
          ? (obj.buntingColorB as string)
          : defaults.buntingColorB,
        flameColor: isValidHexColor(obj.flameColor)
          ? (obj.flameColor as string)
          : defaults.flameColor,
        cutSlashColor: isValidHexColor(obj.cutSlashColor)
          ? (obj.cutSlashColor as string)
          : defaults.cutSlashColor,
        spongeColor: isValidHexColor(obj.spongeColor)
          ? (obj.spongeColor as string)
          : defaults.spongeColor,

        photos,

        cubeSpinSpeed: clampNumber(obj.cubeSpinSpeed, 0, 2.0, defaults.cubeSpinSpeed),
        cakeSpinSpeed: clampNumber(obj.cakeSpinSpeed, 0, 1.5, defaults.cakeSpinSpeed),
        cubeAutoPeek: typeof obj.cubeAutoPeek === 'boolean' ? obj.cubeAutoPeek : defaults.cubeAutoPeek,
        cutsRequired: Math.round(clampNumber(obj.cutsRequired, 1, 5, defaults.cutsRequired)),
        showDecorStickers:
          typeof obj.showDecorStickers === 'boolean' ? obj.showDecorStickers : defaults.showDecorStickers,
        showPartyHat: typeof obj.showPartyHat === 'boolean' ? obj.showPartyHat : defaults.showPartyHat,
        confettiIntensity: clampNumber(obj.confettiIntensity, 0.2, 2.0, defaults.confettiIntensity),
        polaroidTunnelSpeed: clampNumber(obj.polaroidTunnelSpeed, 0.2, 2.5, defaults.polaroidTunnelSpeed),
        seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
      },
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
