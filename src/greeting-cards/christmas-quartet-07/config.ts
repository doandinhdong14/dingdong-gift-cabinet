import { cardData, type CardThemeId } from './cardData';
import { SHARED_WINTER_PLACEHOLDERS } from './shared/placeholders';

export type GreetingCardStageId = 'card-33' | 'card-24' | 'card-13' | 'card-12';

export type Card12OccasionTheme = 'christmas' | 'birthday' | 'valentine' | 'flirt';
export type Card12BackgroundMode = 'dark' | 'light';

export interface Card12SyncedConfig {
  occasionTheme: Card12OccasionTheme;
  backgroundMode: Card12BackgroundMode;
  headline: string;
  subheadline: string;
  showCenterpiece: boolean;
  heartText: string;
  itemCount: number;
  speed: number;
  heartScale: number;
  depth3D: number;
  textColor: string;
  glowColor: string;
  glowIntensity: number;
  secondaryColor: string;
  useAlternatingColors: boolean;
  backgroundAccentIntensity: number;
  particleDensity: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  tiltAngleDeg: number;
  fontSize: number;
}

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
  floatingPhotosEnabled: boolean;
  photos: string[];
  photoCount: number;
  photoScale: number;
  photoOrbitSpeed: number;
}

export interface Card24SyncedConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: 'clockwork-gold' | 'glow-flow' | 'ink-fade';
  fontSize: number;
  inkColor: string;
  accentColor: string;
  backdropColor: string;
  snowEnabled: boolean;
  clockworkGlowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export type Card33ThemeId = 'cute-white' | 'galaxy-dark' | 'romantic-pink' | 'dreamy-purple';
export type Card33OccasionMode = 'auto' | 'birthday' | 'christmas' | 'new-year' | 'valentine' | 'celebration';
export type Card33ResolvedOccasion = Exclude<Card33OccasionMode, 'auto'>;
export type Card33FontStyle = 'calligraphy' | 'script' | 'royal-serif' | 'charm';

export function resolveCard33Occasion(
  occasion: Card33OccasionMode,
  headlineText: string,
  monthLabel: string
): Card33ResolvedOccasion {
  if (occasion !== 'auto') return occasion;
  const combined = `${headlineText} ${monthLabel}`.toLowerCase();
  if (/christmas|xmas|noel|giáng sinh|giang sinh|santa|mùa đông|winter/.test(combined)) return 'christmas';
  if (/new year|năm mới|nam moi|tết|tet|202\d/.test(combined)) return 'new-year';
  if (/valentine|love|yêu|yeu|tình nhân|anniversary|kỷ niệm|ky niem/.test(combined)) return 'valentine';
  if (/birthday|sinh nhật|sinh nhat|tuổi mới|tuoi moi|bday/.test(combined)) return 'birthday';
  return 'christmas';
}

export interface Card33SyncedConfig {
  theme: Card33ThemeId;
  chapterLabel: string;
  targetDay: number;
  monthLabel: string;
  occasion: Card33OccasionMode;
  headlineText: string;
  subWishText: string;
  fontStyle: Card33FontStyle;
  useCustomColors: boolean;
  backdropHighlightColor: string;
  backdropColor: string;
  spotlightColor: string;
  goldColor: string;
  accentColor: string;
  mutedNumeralColor: string;
  autoStart: boolean;
  spinDuration: number;
  spinSteps: number;
  glowStrength: number;
  showMotifArt: boolean;
  showSparkles: boolean;
  sparkleCount: number;
  seed: number;
}

export interface UnifiedCardConfig {
  headline: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  
  photos: string[];
  useFallbackIllustrations: boolean;

  theme: CardThemeId;
  accentColor: string;
  glowColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  soundEnabled: boolean;

  initialStage: GreetingCardStageId;
  showStageNavigation: boolean;
  seed: number;

  card12: {
    backgroundMode: Card12BackgroundMode;
    heartText: string;
    headline: string;
    subheadline: string;
    speed: number;
    heartScale: number;
    autoRotate: boolean;
  };
  card13: {
    titleText: string;
    subtitleText: string;
    treeHeight: number;
    asciiCharset: AsciiCharsetMode;
    autoRotate: boolean;
    floatingPhotosEnabled: boolean;
    photoCount: number;
    photoScale: number;
    photoOrbitSpeed: number;
  };
  card24: {
    recipientName: string;
    senderName: string;
    greetingTitle: string;
    letterMessage: string;
    holdHintText: string;
    revealSpeed: number;
    clockworkGlowEnabled: boolean;
    autoStartOpened: boolean;
  };
  card33: {
    theme: Card33ThemeId;
    chapterLabel: string;
    targetDay: number;
    monthLabel: string;
    headlineText: string;
    subWishText: string;
    fontStyle: Card33FontStyle;
  };
}

export interface ThemePalette {
  id: CardThemeId;
  name: string;
  accentDefault: string;
  glowDefault: string;
  bgDeep: string;
  calendarColor: string;
  paperColor: string;
  inkColor: string;
  plaidColor: string;
  treeBg: string;
  treeFoliage: string;
  treeHighlight: string;
  starColor: string;
  ledBg: string;
  ledRibbon: string;
  c12TextColor: string;
  c12SecondaryColor: string;
  c16Top: string;
  c16Bottom: string;
  c21Backdrop: string;
  c24Backdrop: string;
  c25Sky: string;
  c25Terrain: string;
  c25Text: string;
  c26Backdrop: string;
  c26Highlight: string;
  c26Text: string;
  c50Foliage: string;
  c50Highlight: string;
  c50SkyTop: string;
  c50SkyHorizon: string;
}

export const THEME_PALETTES: Record<CardThemeId, ThemePalette> = {
  'classic-holiday': {
    id: 'classic-holiday',
    name: 'Giáng Sinh Cổ Điển',
    accentDefault: '#ff2e4c',
    glowDefault: '#4cc9ff',
    bgDeep: '#120308',
    calendarColor: '#8f182b',
    paperColor: '#fbf7ee',
    inkColor: '#2d1c12',
    plaidColor: '#8d332f',
    treeBg: '#05162d',
    treeFoliage: '#10b981',
    treeHighlight: '#6ee7b7',
    starColor: '#fde047',
    ledBg: '#04060c',
    ledRibbon: '#f0f9ff',
    c12TextColor: '#E5CFA8',
    c12SecondaryColor: '#B9D3CD',
    c16Top: '#962b22',
    c16Bottom: '#c9543e',
    c21Backdrop: '#3a120f',
    c24Backdrop: '#24160e',
    c25Sky: '#02040a',
    c25Terrain: '#5b7694',
    c25Text: '#ffffff',
    c26Backdrop: '#5c050d',
    c26Highlight: '#ab101e',
    c26Text: '#ffffff',
    c50Foliage: '#315944',
    c50Highlight: '#4c7b5f',
    c50SkyTop: '#8fa9b1',
    c50SkyHorizon: '#b5c8cd',
  },
  'aurora-emerald': {
    id: 'aurora-emerald',
    name: 'Bắc Cực Quang Ngọc Lục Bảo',
    accentDefault: '#10b981',
    glowDefault: '#34d399',
    bgDeep: '#04120e',
    calendarColor: '#16533e',
    paperColor: '#f3ead8',
    inkColor: '#1f2b24',
    plaidColor: '#245343',
    treeBg: '#020b14',
    treeFoliage: '#10b981',
    treeHighlight: '#a7f3d0',
    starColor: '#fef08a',
    ledBg: '#020b0c',
    ledRibbon: '#ecfdf5',
    c12TextColor: '#A7F3D0',
    c12SecondaryColor: '#E5CFA8',
    c16Top: '#0f3d2e',
    c16Bottom: '#1c5d45',
    c21Backdrop: '#0f2922',
    c24Backdrop: '#13241d',
    c25Sky: '#020814',
    c25Terrain: '#486c82',
    c25Text: '#f0fdfa',
    c26Backdrop: '#082c26',
    c26Highlight: '#115e59',
    c26Text: '#ecfdf5',
    c50Foliage: '#1d5e4a',
    c50Highlight: '#3d8f72',
    c50SkyTop: '#6b949e',
    c50SkyHorizon: '#9dc0c4',
  },
  'warm-cocoa-gold': {
    id: 'warm-cocoa-gold',
    name: 'Lò Sưởi Ca Cao & Vàng Kim',
    accentDefault: '#f59e0b',
    glowDefault: '#fbbf24',
    bgDeep: '#160b07',
    calendarColor: '#7a3320',
    paperColor: '#f5ead7',
    inkColor: '#2b1c15',
    plaidColor: '#6d3b2e',
    treeBg: '#120a0d',
    treeFoliage: '#15803d',
    treeHighlight: '#fde047',
    starColor: '#fef08a',
    ledBg: '#0b0604',
    ledRibbon: '#fef3c7',
    c12TextColor: '#FDE68A',
    c12SecondaryColor: '#E5CFA8',
    c16Top: '#58121f',
    c16Bottom: '#8f2536',
    c21Backdrop: '#2b130c',
    c24Backdrop: '#24160e',
    c25Sky: '#09050c',
    c25Terrain: '#5c728d',
    c25Text: '#fffdf0',
    c26Backdrop: '#45120d',
    c26Highlight: '#7c2d12',
    c26Text: '#fffbeb',
    c50Foliage: '#2f5233',
    c50Highlight: '#507d4f',
    c50SkyTop: '#9c9288',
    c50SkyHorizon: '#c9bfb5',
  },
  'frost-moonlight': {
    id: 'frost-moonlight',
    name: 'Băng Giá Ánh Trăng',
    accentDefault: '#38bdf8',
    glowDefault: '#7dd3fc',
    bgDeep: '#040a18',
    calendarColor: '#233b5c',
    paperColor: '#f1f5f9',
    inkColor: '#1e293b',
    plaidColor: '#2c4364',
    treeBg: '#020817',
    treeFoliage: '#0ea5e9',
    treeHighlight: '#bae6fd',
    starColor: '#fef08a',
    ledBg: '#020612',
    ledRibbon: '#f8fafc',
    c12TextColor: '#BAE6FD',
    c12SecondaryColor: '#E2E8F0',
    c16Top: '#162c49',
    c16Bottom: '#2d4d75',
    c21Backdrop: '#111b33',
    c24Backdrop: '#121b2e',
    c25Sky: '#01040f',
    c25Terrain: '#6485ab',
    c25Text: '#f8fafc',
    c26Backdrop: '#1e1b4b',
    c26Highlight: '#312e81',
    c26Text: '#f8fafc',
    c50Foliage: '#2c5364',
    c50Highlight: '#4d7c8f',
    c50SkyTop: '#7f9cb5',
    c50SkyHorizon: '#b7cde0',
  },
};

export const defaults: UnifiedCardConfig = {
  headline: cardData.headline,
  subtitle: cardData.subtitle,
  recipientName: cardData.recipientName,
  senderName: cardData.senderName,
  greetingTitle: cardData.greetingTitle,
  letterMessage: cardData.letterMessage,
  holdHintText: cardData.holdHintText,
  
  photos: [...cardData.photos],
  useFallbackIllustrations: false,

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,
  soundEnabled: cardData.soundEnabled,

  initialStage: 'card-33',
  showStageNavigation: true,
  seed: 42,

  card12: {
    backgroundMode: 'dark',
    heartText: '',
    headline: 'Thanks for watching',
    subheadline: '',
    speed: 1.0,
    heartScale: 0.78,
    autoRotate: false,
  },
  card13: {
    titleText: '',
    subtitleText: '',
    treeHeight: 3.4,
    asciiCharset: 'classic',
    autoRotate: true,
    floatingPhotosEnabled: true,
    photoCount: 8,
    photoScale: 0.78,
    photoOrbitSpeed: 0.25,
  },
  card24: {
    recipientName: '',
    senderName: '',
    greetingTitle: '',
    letterMessage: '',
    holdHintText: '',
    revealSpeed: 22,
    clockworkGlowEnabled: true,
    autoStartOpened: false,
  },
  card33: {
    theme: 'galaxy-dark',
    chapterLabel: 'MỞ ĐẦU',
    targetDay: 25,
    monthLabel: 'Tháng 12',
    headlineText: '',
    subWishText: '',
    fontStyle: 'script',
  },
};

export function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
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

function parseStageId(val: unknown): GreetingCardStageId {
  const valid: GreetingCardStageId[] = ['card-33', 'card-24', 'card-13', 'card-12'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}

function parseAsciiCharset(val: unknown): AsciiCharsetMode {
  if (val === 'classic' || val === 'code' || val === 'festive') return val;
  return defaults.card13.asciiCharset;
}



function parseCard33Theme(val: unknown): Card33ThemeId {
  if (val === 'cute-white' || val === 'galaxy-dark' || val === 'romantic-pink' || val === 'dreamy-purple') return val;
  return defaults.card33.theme;
}

function parseCard33Font(val: unknown): Card33FontStyle {
  if (val === 'calligraphy' || val === 'script' || val === 'royal-serif' || val === 'charm') return val;
  return defaults.card33.fontStyle;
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
    const c33Raw = (obj.card33 && typeof obj.card33 === 'object' ? obj.card33 : {}) as Record<string, unknown>;
    const c24Raw = (obj.card24 && typeof obj.card24 === 'object' ? obj.card24 : {}) as Record<string, unknown>;
    const c13Raw = (obj.card13 && typeof obj.card13 === 'object' ? obj.card13 : {}) as Record<string, unknown>;
    const c12Raw = (obj.card12 && typeof obj.card12 === 'object' ? obj.card12 : {}) as Record<string, unknown>;
    const rawPhotos = Array.isArray(obj.photos) ? obj.photos : defaults.photos;
    const sanitizedPhotos = rawPhotos
      .map((item) => sanitizeMediaUrl(item))
      .filter((u) => u.length > 0)
      .slice(0, 12);

    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 40),
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      
      photos: sanitizedPhotos,
      useFallbackIllustrations: typeof obj.useFallbackIllustrations === "boolean" ? obj.useFallbackIllustrations : defaults.useFallbackIllustrations,

      theme: parseThemeId(obj.theme),
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowIntensity: clampNumber(obj.snowIntensity, 0.3, 1.6, defaults.snowIntensity),
      soundEnabled: typeof obj.soundEnabled === "boolean" ? obj.soundEnabled : defaults.soundEnabled,

      initialStage: parseStageId(obj.initialStage),
      showStageNavigation: typeof obj.showStageNavigation === 'boolean' ? obj.showStageNavigation : defaults.showStageNavigation,
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),

      card12: {
        backgroundMode: c12Raw.backgroundMode === 'light' || c12Raw.backgroundMode === 'dark' ? c12Raw.backgroundMode : defaults.card12.backgroundMode,
        heartText: typeof c12Raw.heartText === 'string' ? c12Raw.heartText.slice(0, 40) : defaults.card12.heartText,
        headline: cleanText(c12Raw.headline, defaults.card12.headline, 60),
        subheadline: typeof c12Raw.subheadline === 'string' ? c12Raw.subheadline.slice(0, 90) : defaults.card12.subheadline,
        speed: clampNumber(c12Raw.speed, 0.5, 2.0, defaults.card12.speed),
        heartScale: clampNumber(c12Raw.heartScale, 0.5, 1.2, defaults.card12.heartScale),
        autoRotate: typeof c12Raw.autoRotate === 'boolean' ? c12Raw.autoRotate : defaults.card12.autoRotate,
      },
      card13: {
        titleText: typeof c13Raw.titleText === 'string' ? c13Raw.titleText.slice(0, 60) : defaults.card13.titleText,
        subtitleText: typeof c13Raw.subtitleText === 'string' ? c13Raw.subtitleText.slice(0, 90) : defaults.card13.subtitleText,
        treeHeight: clampNumber(c13Raw.treeHeight, 2.2, 5.0, defaults.card13.treeHeight),
        asciiCharset: parseAsciiCharset(c13Raw.asciiCharset),
        autoRotate: typeof c13Raw.autoRotate === 'boolean' ? c13Raw.autoRotate : defaults.card13.autoRotate,
        floatingPhotosEnabled: typeof c13Raw.floatingPhotosEnabled === 'boolean' ? c13Raw.floatingPhotosEnabled : defaults.card13.floatingPhotosEnabled,
        photoCount: Math.round(clampNumber(c13Raw.photoCount, 2, 16, defaults.card13.photoCount)),
        photoScale: clampNumber(c13Raw.photoScale, 0.4, 1.4, defaults.card13.photoScale),
        photoOrbitSpeed: clampNumber(c13Raw.photoOrbitSpeed, 0.0, 1.0, defaults.card13.photoOrbitSpeed),
      },
      card24: {
        recipientName: typeof c24Raw.recipientName === 'string' ? c24Raw.recipientName.slice(0, 40) : defaults.card24.recipientName,
        senderName: typeof c24Raw.senderName === 'string' ? c24Raw.senderName.slice(0, 40) : defaults.card24.senderName,
        greetingTitle: typeof c24Raw.greetingTitle === 'string' ? c24Raw.greetingTitle.slice(0, 60) : defaults.card24.greetingTitle,
        letterMessage: typeof c24Raw.letterMessage === 'string' ? c24Raw.letterMessage.slice(0, 700) : defaults.card24.letterMessage,
        holdHintText: typeof c24Raw.holdHintText === 'string' ? c24Raw.holdHintText.slice(0, 70) : defaults.card24.holdHintText,
        revealSpeed: Math.round(clampNumber(c24Raw.revealSpeed, 8, 55, defaults.card24.revealSpeed)),
        clockworkGlowEnabled: typeof c24Raw.clockworkGlowEnabled === 'boolean' ? c24Raw.clockworkGlowEnabled : defaults.card24.clockworkGlowEnabled,
        autoStartOpened: typeof c24Raw.autoStartOpened === 'boolean' ? c24Raw.autoStartOpened : defaults.card24.autoStartOpened,
      },
      card33: {
        theme: parseCard33Theme(c33Raw.theme),
        chapterLabel: typeof c33Raw.chapterLabel === 'string' ? c33Raw.chapterLabel.trim().slice(0, 28) : defaults.card33.chapterLabel,
        targetDay: Math.round(clampNumber(c33Raw.targetDay, 1, 31, defaults.card33.targetDay)),
        monthLabel: cleanText(c33Raw.monthLabel, defaults.card33.monthLabel, 28),
        headlineText: typeof c33Raw.headlineText === 'string' ? c33Raw.headlineText.slice(0, 48) : defaults.card33.headlineText,
        subWishText: typeof c33Raw.subWishText === 'string' ? c33Raw.subWishText.slice(0, 140) : defaults.card33.subWishText,
        fontStyle: parseCard33Font(c33Raw.fontStyle),
      },
    };

    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  syncedPhotos: string[];
  card12: Card12SyncedConfig;
  card13: Card13SyncedConfig;
  card24: Card24SyncedConfig;
  card33: Card33SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['classic-holiday'];
  const effectiveAccent = config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentDefault;
  const _effectiveGlow = config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowDefault;
  const effectiveGlow = _effectiveGlow;
  void effectiveGlow;
  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));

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



  const isC12Light = config.card12.backgroundMode === 'light';
  const card12: Card12SyncedConfig = {
    occasionTheme: 'christmas',
    backgroundMode: config.card12.backgroundMode,
    headline: config.card12.headline.trim() || 'Thanks for watching',
    subheadline: config.card12.subheadline.trim() || `${config.headline} • ${config.subtitle}`,
    showCenterpiece: true,
    heartText: config.card12.heartText.trim() || config.recipientName,
    itemCount: 100,
    speed: config.card12.speed,
    heartScale: config.card12.heartScale,
    depth3D: 0,
    textColor: isC12Light ? '#235D5B' : palette.c12TextColor,
    glowColor: isC12Light ? '#A7D7D5' : effectiveGlow,
    glowIntensity: isC12Light ? 0.2 : 0.45,
    secondaryColor: isC12Light ? '#B84A5E' : palette.c12SecondaryColor,
    useAlternatingColors: false,
    backgroundAccentIntensity: 0.85,
    particleDensity: config.snowEnabled ? 0.9 * snowMult : 0.25,
    autoRotate: config.card12.autoRotate,
    autoRotateSpeed: 0.8,
    tiltAngleDeg: -30,
    fontSize: 0.95,
  };

  const card13: Card13SyncedConfig = {
    treeHeight: config.card13.treeHeight,
    treeRadius: 1.45,
    tierCount: 7,
    asciiCharset: config.card13.asciiCharset,
    glyphDensity: 4600,
    glyphSize: 0.95,
    foliageColor: palette.treeFoliage,
    foliageHighlightColor: palette.treeHighlight,
    garlandEnabled: true,
    garlandColor: effectiveAccent,
    garlandTurns: 4.5,
    ornamentDensity: 130,
    starEnabled: true,
    starColor: palette.starColor,
    giftsEnabled: true,
    backgroundColor: palette.treeBg,
    snowEnabled: config.snowEnabled,
    snowCount: config.snowEnabled ? Math.round(450 * snowMult) : 0,
    autoRotate: config.card13.autoRotate,
    autoRotateSpeed: 0.35,
    buildAnimation: true,
    buildDuration: 5.5,
    showCaption: true,
    titleText: config.card13.titleText.trim() || config.headline,
    subtitleText: config.card13.subtitleText.trim() || config.subtitle,
    floatingPhotosEnabled: config.card13.floatingPhotosEnabled,
    photos: syncedPhotos,
    photoCount: config.card13.photoCount,
    photoScale: config.card13.photoScale,
    photoOrbitSpeed: config.card13.photoOrbitSpeed,
  };

  const card24: Card24SyncedConfig = {
    recipientName: config.card24.recipientName.trim() || config.recipientName,
    senderName: config.card24.senderName.trim() || config.senderName,
    greetingTitle: config.card24.greetingTitle.trim() || config.greetingTitle,
    letterMessage: config.card24.letterMessage.trim() || config.letterMessage,
    holdHintText: config.card24.holdHintText.trim() || config.holdHintText,
    holdDuration: 1.0,
    revealSpeed: config.card24.revealSpeed,
    revealStyle: 'clockwork-gold',
    fontSize: 15,
    inkColor: palette.inkColor,
    accentColor: effectiveAccent,
    backdropColor: palette.c24Backdrop,
    snowEnabled: config.snowEnabled,
    clockworkGlowEnabled: config.card24.clockworkGlowEnabled,
    soundEnabled: config.soundEnabled,
    autoStartOpened: config.card24.autoStartOpened,
  };

  const card33: Card33SyncedConfig = {
    theme: config.card33.theme,
    chapterLabel: config.card33.chapterLabel,
    targetDay: config.card33.targetDay,
    monthLabel: config.card33.monthLabel,
    occasion: 'christmas',
    headlineText: config.card33.headlineText.trim() || config.headline,
    subWishText: config.card33.subWishText.trim() || config.subtitle,
    fontStyle: config.card33.fontStyle,
    useCustomColors: false,
    backdropHighlightColor: '#1b1e4d',
    backdropColor: '#050612',
    spotlightColor: '#d9a44e',
    goldColor: '#f6dc96',
    accentColor: effectiveAccent,
    mutedNumeralColor: '#a8b3d6',
    autoStart: true,
    spinDuration: 2.2,
    spinSteps: 16,
    glowStrength: 0.5,
    showMotifArt: true,
    showSparkles: true,
    sparkleCount: 10,
    seed: config.seed,
  };

  return {
    syncedPhotos,
    card33,
    card24,
    card13,
    card12,
  };
}
