import { defaultCardData, type GreetingCardData } from './cardData';
import { SHARED_WINTER_PLACEHOLDERS } from './shared/placeholders';

export type GreetingCardStageId = 'card-14' | 'card-22' | 'card-25';
export type CardThemeId = GreetingCardData['theme'];
export type LedDiodeShape = 'square' | 'rounded' | 'diamond';

export interface Card14SyncedConfig {
  treeHeight: number;
  treeRadius: number;
  tierCount: number;
  ledShape: LedDiodeShape;
  pixelDensity: number;
  pixelSize: number;
  foliageColor: string;
  foliageTipColor: string;
  ribbonEnabled: boolean;
  ribbonColor: string;
  ribbonTurns: number;
  ornamentDensity: number;
  starEnabled: boolean;
  starColor: string;
  giftsEnabled: boolean;
  floorGridEnabled: boolean;
  backgroundColor: string;
  starDustEnabled: boolean;
  starDustCount: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  buildAnimation: boolean;
  buildDuration: number;
  shimmerSweep: boolean;
  showCaption: boolean;
  titleText: string;
  subtitleText: string;
}

export interface Card22SyncedConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: 'glow-flow' | 'emerald-shimmer' | 'ink-fade';
  fontSize: number;
  inkColor: string;
  accentColor: string;
  backdropColor: string;
  snowEnabled: boolean;
  soundEnabled: boolean;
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

export interface UnifiedCardConfig extends GreetingCardData {
  initialStage: GreetingCardStageId;
  treeHeight: number;
  ledShape: LedDiodeShape;
  snowIntensity: number;
  textRevealSpeed: number;
  autoStartCard22Opened: boolean;
  universePhotoScale: number;
  universeDriftSpeed: number;
  autoRotate: boolean;
  showStageNav: boolean;
  seed: number;
}

export interface ThemePalette {
  label: string;
  accentColor: string;
  glowColor: string;
  card14: {
    backgroundColor: string;
    foliageColor: string;
    foliageTipColor: string;
    ribbonColor: string;
    starColor: string;
  };
  card22: {
    backdropColor: string;
    inkColor: string;
    accentColor: string;
  };
  card25: {
    skyColor: string;
    snowTerrainColor: string;
    textColor: string;
    glowColor: string;
    cabinWindowGlow: number;
  };
}

export const THEME_PALETTES: Record<CardThemeId, ThemePalette> = {
  'classic-holiday': {
    label: 'Giáng Sinh Cây LED & Sách Bắc Cực (Nguyên bản)',
    accentColor: '#dc2626',
    glowColor: '#4cc9ff',
    card14: {
      backgroundColor: '#04060c',
      foliageColor: '#22c55e',
      foliageTipColor: '#bef264',
      ribbonColor: '#f0f9ff',
      starColor: '#fde047',
    },
    card22: {
      backdropColor: '#1a2820',
      inkColor: '#2f271e',
      accentColor: '#dc2626',
    },
    card25: {
      skyColor: '#040814',
      snowTerrainColor: '#e2ecf8',
      textColor: '#ffffff',
      glowColor: '#4cc9ff',
      cabinWindowGlow: 1.4,
    },
  },
  'aurora-emerald': {
    label: 'Bắc Cực Quang (Ngọc Lục Bảo)',
    accentColor: '#10b981',
    glowColor: '#34d399',
    card14: {
      backgroundColor: '#020b0c',
      foliageColor: '#10b981',
      foliageTipColor: '#a7f3d0',
      ribbonColor: '#ecfdf5',
      starColor: '#fde68a',
    },
    card22: {
      backdropColor: '#0d261f',
      inkColor: '#242925',
      accentColor: '#10b981',
    },
    card25: {
      skyColor: '#031318',
      snowTerrainColor: '#d9f2ee',
      textColor: '#ecfdf5',
      glowColor: '#34d399',
      cabinWindowGlow: 1.5,
    },
  },
  'warm-cocoa-gold': {
    label: 'Lò Sưởi Ca Cao & Vàng Kim',
    accentColor: '#f59e0b',
    glowColor: '#fbbf24',
    card14: {
      backgroundColor: '#0b0604',
      foliageColor: '#22c55e',
      foliageTipColor: '#fde047',
      ribbonColor: '#fef3c7',
      starColor: '#fef08a',
    },
    card22: {
      backdropColor: '#26140d',
      inkColor: '#332219',
      accentColor: '#f59e0b',
    },
    card25: {
      skyColor: '#120806',
      snowTerrainColor: '#f5ebdc',
      textColor: '#fffbeb',
      glowColor: '#fbbf24',
      cabinWindowGlow: 1.75,
    },
  },
  'frost-moonlight': {
    label: 'Băng Giá Ánh Trăng (Xanh Bạc)',
    accentColor: '#38bdf8',
    glowColor: '#bae6fd',
    card14: {
      backgroundColor: '#020612',
      foliageColor: '#38bdf8',
      foliageTipColor: '#e0f2fe',
      ribbonColor: '#f8fafc',
      starColor: '#fde047',
    },
    card22: {
      backdropColor: '#0f172a',
      inkColor: '#1e293b',
      accentColor: '#38bdf8',
    },
    card25: {
      skyColor: '#050b1c',
      snowTerrainColor: '#e6effc',
      textColor: '#f8fafc',
      glowColor: '#bae6fd',
      cabinWindowGlow: 1.35,
    },
  },
};

export const defaults: UnifiedCardConfig = {
  ...defaultCardData,
  initialStage: 'card-14',
  treeHeight: 4.6,
  ledShape: 'square',
  snowIntensity: 1.0,
  textRevealSpeed: 22,
  autoStartCard22Opened: false,
  universePhotoScale: 1.0,
  universeDriftSpeed: 0.35,
  autoRotate: true,
  showStageNav: true,
  seed: 42,
};

function sanitizeMediaUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return '';
}

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

function parseStageId(val: unknown): GreetingCardStageId {
  if (val === 'card-14' || val === 'card-22' || val === 'card-25') return val;
  return defaults.initialStage;
}

function parseTheme(val: unknown): CardThemeId {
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

function parseLedShape(val: unknown): LedDiodeShape {
  if (val === 'square' || val === 'rounded' || val === 'diamond') return val;
  return defaults.ledShape;
}

export const configCodec = {
  parse(
    input: unknown
  ): { success: true; data: UnifiedCardConfig } | { success: false; errors: Array<{ path: string; message: string }> } {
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
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 40),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      floatingWishes:
        typeof obj.floatingWishes === 'string' && obj.floatingWishes.trim().length > 0
          ? obj.floatingWishes.slice(0, 1200)
          : defaults.floatingWishes,
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      photos: sanitizedPhotos,
      useFallbackIllustrations:
        typeof obj.useFallbackIllustrations === 'boolean'
          ? obj.useFallbackIllustrations
          : defaults.useFallbackIllustrations,
      theme: parseTheme(obj.theme),
      accentColor: isHexColor(obj.accentColor) ? obj.accentColor : defaults.accentColor,
      glowColor: isHexColor(obj.glowColor) ? obj.glowColor : defaults.glowColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
      initialStage: parseStageId(obj.initialStage),
      treeHeight: clampNumber(obj.treeHeight, defaults.treeHeight, 3.0, 5.6),
      ledShape: parseLedShape(obj.ledShape),
      snowIntensity: clampNumber(obj.snowIntensity, defaults.snowIntensity, 0.3, 1.6),
      textRevealSpeed: Math.round(clampNumber(obj.textRevealSpeed, defaults.textRevealSpeed, 8, 55)),
      autoStartCard22Opened:
        typeof obj.autoStartCard22Opened === 'boolean'
          ? obj.autoStartCard22Opened
          : defaults.autoStartCard22Opened,
      universePhotoScale: clampNumber(obj.universePhotoScale, defaults.universePhotoScale, 0.65, 1.6),
      universeDriftSpeed: clampNumber(obj.universeDriftSpeed, defaults.universeDriftSpeed, 0.1, 1.0),
      autoRotate: typeof obj.autoRotate === 'boolean' ? obj.autoRotate : defaults.autoRotate,
      showStageNav: typeof obj.showStageNav === 'boolean' ? obj.showStageNav : defaults.showStageNav,
      seed: Math.round(clampNumber(obj.seed, defaults.seed, 1, 9999)),
    };

    return { success: true, data };
  },
};

export interface ResolvedSynchronizedCards {
  syncedPhotos: string[];
  card14: Card14SyncedConfig;
  card22: Card22SyncedConfig;
  card25: Card25SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): ResolvedSynchronizedCards {
  const palette = THEME_PALETTES[config.theme] ?? THEME_PALETTES['classic-holiday'];
  const effectiveAccent =
    config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentColor;
  const effectiveGlow =
    config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowColor;

  const customPhotos = config.photos
    .map((u) => sanitizeMediaUrl(u))
    .filter((u) => u.length > 0);

  let syncedPhotos: string[];
  if (customPhotos.length > 0) {
    syncedPhotos = config.useFallbackIllustrations
      ? [
          ...customPhotos,
          ...SHARED_WINTER_PLACEHOLDERS.slice(0, Math.max(0, 6 - customPhotos.length)),
        ]
      : customPhotos;
  } else {
    syncedPhotos = [...SHARED_WINTER_PLACEHOLDERS];
  }

  const baseWishes = config.floatingWishes
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const enrichedWishes: string[] = [];
  const seen = new Set<string>();
  const pushWish = (w: string) => {
    const trimmed = w.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      enrichedWishes.push(trimmed);
    }
  };
  pushWish(config.headline);
  for (const w of baseWishes) pushWish(w);

  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));

  const card14: Card14SyncedConfig = {
    treeHeight: config.treeHeight,
    treeRadius: 1.48,
    tierCount: 9,
    ledShape: config.ledShape,
    pixelDensity: 5400,
    pixelSize: 1.0,
    foliageColor: palette.card14.foliageColor,
    foliageTipColor: palette.card14.foliageTipColor,
    ribbonEnabled: true,
    ribbonColor: palette.card14.ribbonColor,
    ribbonTurns: 4.5,
    ornamentDensity: 150,
    starEnabled: true,
    starColor: palette.card14.starColor,
    giftsEnabled: true,
    floorGridEnabled: true,
    backgroundColor: palette.card14.backgroundColor,
    starDustEnabled: config.snowEnabled,
    starDustCount: config.snowEnabled ? Math.round(380 * snowMult) : 0,
    autoRotate: config.autoRotate,
    autoRotateSpeed: 0.3,
    buildAnimation: true,
    buildDuration: 6.0,
    shimmerSweep: true,
    showCaption: true,
    titleText: config.headline,
    subtitleText: config.subtitle,
  };

  const card22: Card22SyncedConfig = {
    recipientName: config.recipientName,
    senderName: config.senderName,
    greetingTitle: config.greetingTitle,
    letterMessage: config.letterMessage,
    holdHintText: config.holdHintText,
    holdDuration: 1.0,
    revealSpeed: config.textRevealSpeed,
    revealStyle: 'glow-flow',
    fontSize: 16,
    inkColor: palette.card22.inkColor,
    accentColor: effectiveAccent,
    backdropColor: palette.card22.backdropColor,
    snowEnabled: config.snowEnabled,
    soundEnabled: config.soundEnabled,
    autoStartOpened: config.autoStartCard22Opened,
  };

  const card25: Card25SyncedConfig = {
    wishes: enrichedWishes.length > 0 ? enrichedWishes : ['Merry Christmas'],
    textCount: 70,
    textColor: palette.card25.textColor,
    glowEnabled: true,
    glowColor: effectiveGlow,
    glowIntensity: 0.95,
    glowSpread: 1.0,
    textScale: 1.0,
    photoCount: Math.max(12, Math.min(20, syncedPhotos.length * 3)),
    photoScale: config.universePhotoScale,
    photoCornerRadius: 0.14,
    photos: syncedPhotos,
    showVillageProps: true,
    pineDensity: 40,
    snowTerrainColor: palette.card25.snowTerrainColor,
    cabinWindowGlow: palette.card25.cabinWindowGlow,
    skyColor: palette.card25.skyColor,
    snowflakeCount: config.snowEnabled ? Math.round(1400 * snowMult) : 0,
    snowOrbCount: config.snowEnabled ? Math.round(65 * snowMult) : 0,
    snowFallSpeed: 1.0,
    driftEnabled: config.autoRotate,
    driftSpeed: config.universeDriftSpeed,
    cloudSpinSpeed: config.autoRotate ? 0.4 : 0,
    seed: config.seed,
  };

  return { syncedPhotos, card14, card22, card25 };
}
