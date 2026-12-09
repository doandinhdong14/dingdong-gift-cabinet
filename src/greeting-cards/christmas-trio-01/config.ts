import { cardData, type CardThemeId } from './cardData';
import { SHARED_WINTER_PLACEHOLDERS } from './shared/placeholders';

export type AsciiCharsetMode = 'classic' | 'code' | 'festive';
export type TextRevealStyle = 'glow-flow' | 'ink-fade';

export interface UnifiedCardConfig {
  // 1. NỘI DUNG ĐỒNG BỘ (CHỈNH 1 LẦN -> ĐỒNG BỘ SANG CÁC CARD TƯƠNG ỨNG)
  headline: string;
  subtitle: string;
  letterMessage: string;
  floatingWishes: string;
  holdHintText: string;

  // 2. HÌNH ẢNH CHO CARD GỐC CÓ HỖ TRỢ ẢNH (CARD 25)
  photos: string[];
  useFallbackIllustrations: boolean;

  // 3. PHONG CÁCH & KHÔNG KHÍ CHUNG (ĐỒNG BỘ CẢ 3 CARD)
  theme: CardThemeId;
  accentColor: string;
  glowColor: string;
  snowEnabled: boolean;
  snowIntensity: number;

  // 4. LUỒNG TRẢI NGHIỆM & TINH CHỈNH TỪNG CARD
  showStageNavigation: boolean;
  treeHeight: number;
  asciiCharset: AsciiCharsetMode;
  letterHoldDuration: number;
  letterRevealSpeed: number;
  letterRevealStyle: TextRevealStyle;
  letterAutoOpened: boolean;
  universePhotoScale: number;
  universeDriftSpeed: number;
  seed: number;
}

export interface ThemePalette {
  id: CardThemeId;
  name: string;
  accentDefault: string;
  glowDefault: string;
  card13: {
    backgroundColor: string;
    foliageColor: string;
    foliageHighlightColor: string;
    starColor: string;
  };
  card15: {
    plaidColor: string;
    paperColor: string;
    inkColor: string;
  };
  card25: {
    skyColor: string;
    snowTerrainColor: string;
    textColor: string;
    cabinWindowGlow: number;
  };
}

export const THEME_PALETTES: Record<CardThemeId, ThemePalette> = {
  'classic-holiday': {
    id: 'classic-holiday',
    name: 'Giáng Sinh Cổ Điển',
    accentDefault: '#ff2e4c',
    glowDefault: '#4cc9ff',
    card13: {
      backgroundColor: '#05162d',
      foliageColor: '#10b981',
      foliageHighlightColor: '#6ee7b7',
      starColor: '#fde047',
    },
    card15: {
      plaidColor: '#8d332f',
      paperColor: '#efe2cb',
      inkColor: '#2a201a',
    },
    card25: {
      skyColor: '#02040a',
      snowTerrainColor: '#5b7694',
      textColor: '#ffffff',
      cabinWindowGlow: 1.45,
    },
  },
  'aurora-emerald': {
    id: 'aurora-emerald',
    name: 'Bắc Cực Quang Ngọc Lục Bảo',
    accentDefault: '#f43f5e',
    glowDefault: '#34d399',
    card13: {
      backgroundColor: '#020b14',
      foliageColor: '#10b981',
      foliageHighlightColor: '#a7f3d0',
      starColor: '#fef08a',
    },
    card15: {
      plaidColor: '#245343',
      paperColor: '#f3ead8',
      inkColor: '#1f2b24',
    },
    card25: {
      skyColor: '#020814',
      snowTerrainColor: '#486c82',
      textColor: '#f0fdfa',
      cabinWindowGlow: 1.5,
    },
  },
  'warm-cocoa-gold': {
    id: 'warm-cocoa-gold',
    name: 'Lò Sưởi Ca Cao & Vàng Kim',
    accentDefault: '#dc2626',
    glowDefault: '#fbbf24',
    card13: {
      backgroundColor: '#120a0d',
      foliageColor: '#15803d',
      foliageHighlightColor: '#fde047',
      starColor: '#fef08a',
    },
    card15: {
      plaidColor: '#6d3b2e',
      paperColor: '#f5ead7',
      inkColor: '#2b1c15',
    },
    card25: {
      skyColor: '#09050c',
      snowTerrainColor: '#5c728d',
      textColor: '#fffdf0',
      cabinWindowGlow: 1.85,
    },
  },
  'frost-moonlight': {
    id: 'frost-moonlight',
    name: 'Băng Giá Ánh Trăng',
    accentDefault: '#e11d48',
    glowDefault: '#7dd3fc',
    card13: {
      backgroundColor: '#020817',
      foliageColor: '#0ea5e9',
      foliageHighlightColor: '#bae6fd',
      starColor: '#fef08a',
    },
    card15: {
      plaidColor: '#2c4364',
      paperColor: '#f1f5f9',
      inkColor: '#1e293b',
    },
    card25: {
      skyColor: '#01040f',
      snowTerrainColor: '#6485ab',
      textColor: '#f8fafc',
      cabinWindowGlow: 1.35,
    },
  },
};

export const defaults: UnifiedCardConfig = {
  headline: cardData.headline,
  subtitle: cardData.subtitle,
  letterMessage: cardData.letterMessage,
  floatingWishes: cardData.floatingWishes,
  holdHintText: cardData.holdHintText,

  photos: [...cardData.photos],
  useFallbackIllustrations: false,

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,

  showStageNavigation: true,
  treeHeight: 3.4,
  asciiCharset: 'classic',
  letterHoldDuration: 1.0,
  letterRevealSpeed: 22,
  letterRevealStyle: 'glow-flow',
  letterAutoOpened: false,
  universePhotoScale: 0.78,
  universeDriftSpeed: 0.36,
  seed: 42,
};

export function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

export function sanitizeMediaUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./')
  ) {
    return trimmed.slice(0, 600000);
  }
  return '';
}

function parseThemeId(val: unknown): CardThemeId {
  if (
    val === 'classic-holiday' ||
    val === 'aurora-emerald' ||
    val === 'warm-cocoa-gold' ||
    val === 'frost-moonlight'
  ) {
    return val;
  }
  return defaults.theme;
}

function parseCharset(val: unknown): AsciiCharsetMode {
  if (val === 'classic' || val === 'code' || val === 'festive') return val;
  return defaults.asciiCharset;
}

function parseRevealStyle(val: unknown): TextRevealStyle {
  if (val === 'glow-flow' || val === 'ink-fade') return val;
  return defaults.letterRevealStyle;
}

export function parseWishesList(wishesText: string): string[] {
  const parts = wishesText
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0
    ? parts
    : ['Giáng sinh vui vẻ', 'Giáng sinh an lành', 'Merry Christmas'];
}

export type ConfigValidationResult<C> =
  | { success: true; data: C }
  | { success: false; errors: Array<{ path: string; message: string }> };

export const configCodec = {
  parse(input: unknown): ConfigValidationResult<UnifiedCardConfig> {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }
    const obj = input as Record<string, unknown>;

    const rawPhotos = Array.isArray(obj.photos) ? obj.photos : defaults.photos;
    const sanitizedPhotos = rawPhotos
      .map((item) => sanitizeMediaUrl(item))
      .filter((u) => u.length > 0)
      .slice(0, 12);

    const data: UnifiedCardConfig = {
      headline:
        typeof obj.headline === 'string' && obj.headline.trim().length > 0
          ? obj.headline.trim().slice(0, 60)
          : defaults.headline,
      subtitle:
        typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      letterMessage:
        typeof obj.letterMessage === 'string' && obj.letterMessage.trim().length > 0
          ? obj.letterMessage.slice(0, 700)
          : defaults.letterMessage,
      floatingWishes:
        typeof obj.floatingWishes === 'string' && obj.floatingWishes.trim().length > 0
          ? obj.floatingWishes.slice(0, 1200)
          : defaults.floatingWishes,
      holdHintText:
        typeof obj.holdHintText === 'string' && obj.holdHintText.trim().length > 0
          ? obj.holdHintText.slice(0, 60)
          : defaults.holdHintText,

      photos: sanitizedPhotos,
      useFallbackIllustrations:
        typeof obj.useFallbackIllustrations === 'boolean'
          ? obj.useFallbackIllustrations
          : defaults.useFallbackIllustrations,

      theme: parseThemeId(obj.theme),
      accentColor: isValidHexColor(obj.accentColor)
        ? (obj.accentColor as string)
        : defaults.accentColor,
      glowColor: isValidHexColor(obj.glowColor)
        ? (obj.glowColor as string)
        : defaults.glowColor,
      snowEnabled:
        typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowIntensity: clampNumber(obj.snowIntensity, 0.3, 1.6, defaults.snowIntensity),

      showStageNavigation:
        typeof obj.showStageNavigation === 'boolean'
          ? obj.showStageNavigation
          : defaults.showStageNavigation,
      treeHeight: clampNumber(obj.treeHeight, 2.2, 5.0, defaults.treeHeight),
      asciiCharset: parseCharset(obj.asciiCharset),
      letterHoldDuration: clampNumber(
        obj.letterHoldDuration,
        0.4,
        2.5,
        defaults.letterHoldDuration
      ),
      letterRevealSpeed: Math.round(
        clampNumber(obj.letterRevealSpeed, 8, 55, defaults.letterRevealSpeed)
      ),
      letterRevealStyle: parseRevealStyle(obj.letterRevealStyle),
      letterAutoOpened:
        typeof obj.letterAutoOpened === 'boolean'
          ? obj.letterAutoOpened
          : defaults.letterAutoOpened,
      universePhotoScale: clampNumber(
        obj.universePhotoScale,
        0.4,
        1.6,
        defaults.universePhotoScale
      ),
      universeDriftSpeed: clampNumber(
        obj.universeDriftSpeed,
        0.0,
        1.5,
        defaults.universeDriftSpeed
      ),
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
    };

    return { success: true, data };
  },
};

export interface Card13SyncedConfig {
  treeHeight: number;
  treeRadius: number;
  tierCount: number;
  asciiCharset: AsciiCharsetMode;
  glyphDensity: number;
  glyphSize: number;
  foliageColor: string;
  foliageHighlightColor: string;
  garlandEnabled: boolean;
  garlandColor: string;
  garlandTurns: number;
  ornamentDensity: number;
  starEnabled: boolean;
  starColor: string;
  giftsEnabled: boolean;
  backgroundColor: string;
  snowEnabled: boolean;
  snowCount: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  buildAnimation: boolean;
  buildDuration: number;
  showCaption: boolean;
  titleText: string;
  subtitleText: string;
}

export interface Card15SyncedConfig {
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: TextRevealStyle;
  fontSize: number;
  plaidColor: string;
  paperColor: string;
  inkColor: string;
  waxSealColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  autoStartOpened: boolean;
}

export interface Card25SyncedConfig {
  wishes: string[];
  textCount: number;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;
  photoCount: number;
  photoScale: number;
  photoCornerRadius: number;
  photos: string[];
  showVillageProps: boolean;
  pineDensity: number;
  snowTerrainColor: string;
  cabinWindowGlow: number;
  skyColor: string;
  snowflakeCount: number;
  snowOrbCount: number;
  snowFallSpeed: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  seed: number;
}

export interface SynchronizedCardsBundle {
  syncedPhotos: string[];
  card13: Card13SyncedConfig;
  card15: Card15SyncedConfig;
  card25: Card25SyncedConfig;
}

/**
 * Maps the single UnifiedCardConfig onto Card 13, Card 15, and Card 25 while preserving
 * each card's original structure (only Card 25 has photos, so photos sync strictly to photo-capable cards).
 */
export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['classic-holiday'];

  const customPhotos = config.photos
    .map((u) => sanitizeMediaUrl(u))
    .filter((u) => u.length > 0);

  let syncedPhotos: string[];
  if (customPhotos.length > 0) {
    syncedPhotos = config.useFallbackIllustrations
      ? [
          ...customPhotos,
          ...SHARED_WINTER_PLACEHOLDERS.slice(
            0,
            Math.max(0, 6 - customPhotos.length)
          ),
        ]
      : customPhotos;
  } else {
    syncedPhotos = [...SHARED_WINTER_PLACEHOLDERS];
  }

  const baseWishes = parseWishesList(config.floatingWishes);
  const enrichedWishes: string[] = [];
  const seen = new Set<string>();
  const pushUniqueWish = (w: string) => {
    const trimmed = w.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      enrichedWishes.push(trimmed);
    }
  };

  pushUniqueWish(config.headline);
  for (const w of baseWishes) {
    pushUniqueWish(w);
  }

  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));

  const card13: Card13SyncedConfig = {
    treeHeight: config.treeHeight,
    treeRadius: 1.45,
    tierCount: 7,
    asciiCharset: config.asciiCharset,
    glyphDensity: 4600,
    glyphSize: 0.95,
    foliageColor: palette.card13.foliageColor,
    foliageHighlightColor: palette.card13.foliageHighlightColor,
    garlandEnabled: true,
    garlandColor: config.accentColor,
    garlandTurns: 4.5,
    ornamentDensity: 130,
    starEnabled: true,
    starColor: palette.card13.starColor,
    giftsEnabled: true,
    backgroundColor: palette.card13.backgroundColor,
    snowEnabled: config.snowEnabled,
    snowCount: config.snowEnabled ? Math.round(450 * snowMult) : 0,
    autoRotate: true,
    autoRotateSpeed: 0.35,
    buildAnimation: true,
    buildDuration: 5.5,
    showCaption: true,
    titleText: config.headline,
    subtitleText: config.subtitle,
  };

  const card15: Card15SyncedConfig = {
    greetingTitle: config.headline,
    letterMessage: config.letterMessage,
    holdHintText: config.holdHintText,
    holdDuration: config.letterHoldDuration,
    revealSpeed: config.letterRevealSpeed,
    revealStyle: config.letterRevealStyle,
    fontSize: 18,
    plaidColor: palette.card15.plaidColor,
    paperColor: palette.card15.paperColor,
    inkColor: palette.card15.inkColor,
    waxSealColor: config.accentColor,
    snowEnabled: config.snowEnabled,
    snowIntensity: snowMult,
    autoStartOpened: config.letterAutoOpened,
  };

  const card25: Card25SyncedConfig = {
    wishes: enrichedWishes,
    textCount: 68,
    textColor: palette.card25.textColor,
    glowEnabled: true,
    glowColor: config.glowColor,
    glowIntensity: 1.25,
    glowSpread: 0.65,
    textScale: 1.0,
    photoCount: 10,
    photoScale: config.universePhotoScale,
    photoCornerRadius: 0.08,
    photos: syncedPhotos,
    showVillageProps: true,
    pineDensity: 156,
    snowTerrainColor: palette.card25.snowTerrainColor,
    cabinWindowGlow: palette.card25.cabinWindowGlow,
    skyColor: palette.card25.skyColor,
    snowflakeCount: config.snowEnabled ? Math.round(185 * snowMult) : 20,
    snowOrbCount: config.snowEnabled ? Math.round(200 * snowMult) : 20,
    snowFallSpeed: 0.82 * Math.max(0.45, Math.min(1.4, snowMult)),
    driftEnabled: true,
    driftSpeed: config.universeDriftSpeed,
    cloudSpinSpeed: 1.1,
    seed: config.seed,
  };

  return {
    syncedPhotos,
    card13,
    card15,
    card25,
  };
}
