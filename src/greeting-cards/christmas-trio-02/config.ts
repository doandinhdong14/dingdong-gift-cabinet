import { defaultCardData, type GreetingCardData } from './cardData';

export type GreetingCardStageId = 'card-13' | 'card-23' | 'card-26';
export type CardThemeId = GreetingCardData['theme'];
export type AsciiCharsetMode = 'classic' | 'code' | 'festive';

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

export interface Card23SyncedConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: 'glow-flow' | 'lantern-warm' | 'ink-fade';
  fontSize: number;
  inkColor: string;
  accentColor: string;
  backdropColor: string;
  snowEnabled: boolean;
  lanternGlowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export interface Card26SyncedConfig {
  autoStart: boolean;
  startLabel: string;
  dotWordOne: string;
  dotWordTwo: string;
  introSpeed: number;
  wishesText: string;
  textCount: number;
  textColor: string;
  fontStyle: 'script' | 'bold';
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  textScale: number;
  showFestiveFrame: boolean;
  backdropColor: string;
  backdropHighlightColor: string;
  treeGoldColor: string;
  snowCount: number;
  ornamentCount: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  seed: number;
}

export interface UnifiedCardConfig extends GreetingCardData {
  initialStage: GreetingCardStageId;
  treeHeight: number;
  snowIntensity: number;
  autoRotate: boolean;
  driftSpeed: number;
  textRevealSpeed: number;
  autoStartCard23Opened: boolean;
  autoStartCard26: boolean;
  showStageNav: boolean;
}

export interface ThemePalette {
  label: string;
  accentColor: string;
  glowColor: string;
  card13: {
    backgroundColor: string;
    foliageColor: string;
    foliageHighlightColor: string;
    starColor: string;
    garlandColor: string;
  };
  card23: {
    backdropColor: string;
    inkColor: string;
    accentColor: string;
  };
  card26: {
    backdropColor: string;
    backdropHighlightColor: string;
    treeGoldColor: string;
    textColor: string;
    glowColor: string;
  };
}

export const THEME_PALETTES: Record<CardThemeId, ThemePalette> = {
  'classic-holiday': {
    label: 'Giáng Sinh Đỏ Nhung & Đèn Lồng (Nguyên bản)',
    accentColor: '#f59e0b',
    glowColor: '#ffd6dd',
    card13: {
      backgroundColor: '#02040a',
      foliageColor: '#14b8a6',
      foliageHighlightColor: '#bef264',
      starColor: '#ffdf70',
      garlandColor: '#ff2e4c',
    },
    card23: {
      backdropColor: '#11231c',
      inkColor: '#332419',
      accentColor: '#f59e0b',
    },
    card26: {
      backdropColor: '#5c050d',
      backdropHighlightColor: '#ab101e',
      treeGoldColor: '#e7bf6d',
      textColor: '#ffffff',
      glowColor: '#ffd6dd',
    },
  },
  'aurora-emerald': {
    label: 'Bắc Cực Quang (Ngọc Lục Bảo)',
    accentColor: '#34d399',
    glowColor: '#6ee7b7',
    card13: {
      backgroundColor: '#020b0c',
      foliageColor: '#10b981',
      foliageHighlightColor: '#a7f3d0',
      starColor: '#fde68a',
      garlandColor: '#34d399',
    },
    card23: {
      backdropColor: '#0c231e',
      inkColor: '#292524',
      accentColor: '#10b981',
    },
    card26: {
      backdropColor: '#082c26',
      backdropHighlightColor: '#115e59',
      treeGoldColor: '#fde68a',
      textColor: '#ecfdf5',
      glowColor: '#6ee7b7',
    },
  },
  'warm-cocoa-gold': {
    label: 'Lò Sưởi Ca Cao & Vàng Kim',
    accentColor: '#fbbf24',
    glowColor: '#fde68a',
    card13: {
      backgroundColor: '#0b0604',
      foliageColor: '#22c55e',
      foliageHighlightColor: '#fde047',
      starColor: '#fef08a',
      garlandColor: '#f59e0b',
    },
    card23: {
      backdropColor: '#25140e',
      inkColor: '#3b2416',
      accentColor: '#f59e0b',
    },
    card26: {
      backdropColor: '#3f150a',
      backdropHighlightColor: '#7c2d12',
      treeGoldColor: '#fbbf24',
      textColor: '#fffbeb',
      glowColor: '#fde68a',
    },
  },
  'frost-moonlight': {
    label: 'Băng Giá Ánh Trăng (Xanh Bạc)',
    accentColor: '#38bdf8',
    glowColor: '#bae6fd',
    card13: {
      backgroundColor: '#020612',
      foliageColor: '#38bdf8',
      foliageHighlightColor: '#e0f2fe',
      starColor: '#f8fafc',
      garlandColor: '#818cf8',
    },
    card23: {
      backdropColor: '#0f172a',
      inkColor: '#1e293b',
      accentColor: '#0284c7',
    },
    card26: {
      backdropColor: '#0f1c3f',
      backdropHighlightColor: '#1e3a8a',
      treeGoldColor: '#bae6fd',
      textColor: '#f8fafc',
      glowColor: '#7dd3fc',
    },
  },
};

export const defaults: UnifiedCardConfig = {
  ...defaultCardData,
  initialStage: 'card-13',
  treeHeight: 4.1,
  snowIntensity: 1.0,
  autoRotate: true,
  driftSpeed: 0.36,
  textRevealSpeed: 22,
  autoStartCard23Opened: false,
  autoStartCard26: false,
  showStageNav: true,
};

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
  if (val === 'card-13' || val === 'card-23' || val === 'card-26') return val;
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

export function splitDotWords(headline: string): [string, string] {
  const cleaned = headline.trim();
  if (!cleaned) return ['Merry', 'Christmas'];
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return [words[0] ?? 'Merry', '2026'];
  }
  const mid = Math.ceil(words.length / 2);
  const w1 = words.slice(0, mid).join(' ');
  const w2 = words.slice(mid).join(' ');
  const toNiceCase = (s: string) =>
    s === s.toUpperCase() && s.length > 2
      ? s
          .toLowerCase()
          .replace(/(^|\s)\S/g, (c) => c.toUpperCase())
      : s;
  return [toNiceCase(w1).slice(0, 18), toNiceCase(w2).slice(0, 18)];
}

export const configCodec = {
  parse(
    input: unknown
  ): { success: true; data: UnifiedCardConfig } | { success: false; errors: Array<{ path: string; message: string }> } {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: cleanText(obj.subtitle, defaults.subtitle, 90),
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 40),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      floatingWishes:
        typeof obj.floatingWishes === 'string' && obj.floatingWishes.trim().length > 0
          ? obj.floatingWishes.slice(0, 1200)
          : defaults.floatingWishes,
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      theme: parseTheme(obj.theme),
      accentColor: isHexColor(obj.accentColor) ? obj.accentColor : defaults.accentColor,
      glowColor: isHexColor(obj.glowColor) ? obj.glowColor : defaults.glowColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
      initialStage: parseStageId(obj.initialStage),
      treeHeight: clampNumber(obj.treeHeight, defaults.treeHeight, 2.8, 5.0),
      snowIntensity: clampNumber(obj.snowIntensity, defaults.snowIntensity, 0.3, 1.6),
      autoRotate: typeof obj.autoRotate === 'boolean' ? obj.autoRotate : defaults.autoRotate,
      driftSpeed: clampNumber(obj.driftSpeed, defaults.driftSpeed, 0.08, 1.0),
      textRevealSpeed: Math.round(clampNumber(obj.textRevealSpeed, defaults.textRevealSpeed, 8, 55)),
      autoStartCard23Opened:
        typeof obj.autoStartCard23Opened === 'boolean'
          ? obj.autoStartCard23Opened
          : defaults.autoStartCard23Opened,
      autoStartCard26:
        typeof obj.autoStartCard26 === 'boolean' ? obj.autoStartCard26 : defaults.autoStartCard26,
      showStageNav: typeof obj.showStageNav === 'boolean' ? obj.showStageNav : defaults.showStageNav,
    };

    return { success: true, data };
  },
};

export interface ResolvedSynchronizedCards {
  card13: Card13SyncedConfig;
  card23: Card23SyncedConfig;
  card26: Card26SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): ResolvedSynchronizedCards {
  const palette = THEME_PALETTES[config.theme] ?? THEME_PALETTES['classic-holiday'];
  const effectiveAccent = config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentColor;
  const effectiveGlow = config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowColor;
  const isClassic = config.theme === 'classic-holiday';

  const parsedWishes = config.floatingWishes
    .split(/[|\n]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
  const wishesMerged =
    parsedWishes.length > 0
      ? parsedWishes
      : ['Giáng sinh an lành', 'Giáng sinh vui vẻ', 'Merry Christmas'];

  if (
    config.headline.trim().length > 0 &&
    !wishesMerged.some((w) => w.toLowerCase() === config.headline.trim().toLowerCase())
  ) {
    wishesMerged.unshift(config.headline.trim());
  }

  const [dotWordOne, dotWordTwo] = splitDotWords(config.headline);

  const card13: Card13SyncedConfig = {
    treeHeight: config.treeHeight,
    treeRadius: 1.45,
    tierCount: 7,
    asciiCharset: 'classic',
    glyphDensity: 4600,
    glyphSize: 0.95,
    foliageColor: palette.card13.foliageColor,
    foliageHighlightColor: palette.card13.foliageHighlightColor,
    garlandEnabled: true,
    garlandColor:
      isClassic && config.accentColor === defaults.accentColor
        ? palette.card13.garlandColor
        : effectiveAccent,
    garlandTurns: 4.5,
    ornamentDensity: 130,
    starEnabled: true,
    starColor: palette.card13.starColor,
    giftsEnabled: true,
    backgroundColor: palette.card13.backgroundColor,
    snowEnabled: config.snowEnabled,
    snowCount: config.snowEnabled ? Math.round(450 * config.snowIntensity) : 0,
    autoRotate: config.autoRotate,
    autoRotateSpeed: 0.35,
    buildAnimation: true,
    buildDuration: 5.5,
    showCaption: true,
    titleText: config.headline,
    subtitleText: config.subtitle,
  };

  const card23: Card23SyncedConfig = {
    recipientName: config.recipientName,
    senderName: config.senderName,
    greetingTitle: config.greetingTitle,
    letterMessage: config.letterMessage,
    holdHintText: config.holdHintText,
    holdDuration: 1.0,
    revealSpeed: config.textRevealSpeed,
    revealStyle: 'lantern-warm',
    fontSize: 14,
    inkColor: palette.card23.inkColor,
    accentColor: effectiveAccent,
    backdropColor: palette.card23.backdropColor,
    snowEnabled: config.snowEnabled,
    lanternGlowEnabled: true,
    soundEnabled: config.soundEnabled,
    autoStartOpened: config.autoStartCard23Opened,
  };

  const card26: Card26SyncedConfig = {
    autoStart: config.autoStartCard26,
    startLabel: 'Start',
    dotWordOne,
    dotWordTwo,
    introSpeed: 1.0,
    wishesText: wishesMerged.join(' | '),
    textCount: 68,
    textColor: palette.card26.textColor,
    fontStyle: 'script',
    glowEnabled: true,
    glowColor: effectiveGlow,
    glowIntensity: 0.82,
    textScale: 1.0,
    showFestiveFrame: true,
    backdropColor: palette.card26.backdropColor,
    backdropHighlightColor: palette.card26.backdropHighlightColor,
    treeGoldColor: palette.card26.treeGoldColor,
    snowCount: config.snowEnabled ? Math.round(165 * config.snowIntensity) : 0,
    ornamentCount: 28,
    driftEnabled: config.autoRotate,
    driftSpeed: config.driftSpeed,
    cloudSpinSpeed: config.autoRotate ? 0.45 : 0,
    seed: 26,
  };

  return { card13, card23, card26 };
}
