import { cardData, type CardThemeId } from './cardData';


export type GreetingCardStageId = 'card-50' | 'card-21' | 'card-12' | 'card-13';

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

}

export interface Card21SyncedConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: 'glow-flow' | 'gold-spark' | 'ink-fade';
  fontSize: number;
  inkColor: string;
  accentColor: string;
  backdropColor: string;
  snowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export interface Card50SyncedConfig {
  treeHeight: number;
  treeWidth: number;
  tierCount: number;
  foliageColor: string;
  foliageHighlightColor: string;
  trunkColor: string;
  garlandEnabled: boolean;
  garlandTurns: number;
  bulbCount: number;
  wireColor: string;
  lightColor: string;
  starEnabled: boolean;
  starColor: string;
  lightGlow: number;
  twinkleSpeed: number;
  skyTopColor: string;
  skyHorizonColor: string;
  snowHillColor: string;
  snowEnabled: boolean;
  snowCount: number;
  snowSpeed: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  breezeSway: boolean;
  showCaption: boolean;
  titleText: string;
  subtitleText: string;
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

  };
  card21: {
    recipientName: string;
    senderName: string;
    greetingTitle: string;
    letterMessage: string;
    holdHintText: string;
    revealSpeed: number;
    autoStartOpened: boolean;
  };
  card50: {
    showCaption: boolean;
    titleText: string;
    subtitleText: string;
    treeHeight: number;
    breezeSway: boolean;
    autoRotate: boolean;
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
  
  

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,
  soundEnabled: cardData.soundEnabled,

  initialStage: 'card-50',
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

  },
  card21: {
    recipientName: '',
    senderName: '',
    greetingTitle: '',
    letterMessage: '',
    holdHintText: '',
    revealSpeed: 22,
    autoStartOpened: false,
  },
  card50: {
    showCaption: false,
    titleText: '',
    subtitleText: '',
    treeHeight: 3.48,
    breezeSway: true,
    autoRotate: true,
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
  const valid: GreetingCardStageId[] = ['card-50', 'card-21', 'card-12', 'card-13'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}

function parseAsciiCharset(val: unknown): AsciiCharsetMode {
  if (val === 'classic' || val === 'code' || val === 'festive') return val;
  return defaults.card13.asciiCharset;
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
    const c50Raw = (obj.card50 && typeof obj.card50 === 'object' ? obj.card50 : {}) as Record<string, unknown>;
    const c21Raw = (obj.card21 && typeof obj.card21 === 'object' ? obj.card21 : {}) as Record<string, unknown>;
    const c12Raw = (obj.card12 && typeof obj.card12 === 'object' ? obj.card12 : {}) as Record<string, unknown>;
    const c13Raw = (obj.card13 && typeof obj.card13 === 'object' ? obj.card13 : {}) as Record<string, unknown>;


    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 40),
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      
      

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

      },
      card21: {
        recipientName: typeof c21Raw.recipientName === 'string' ? c21Raw.recipientName.slice(0, 40) : defaults.card21.recipientName,
        senderName: typeof c21Raw.senderName === 'string' ? c21Raw.senderName.slice(0, 40) : defaults.card21.senderName,
        greetingTitle: typeof c21Raw.greetingTitle === 'string' ? c21Raw.greetingTitle.slice(0, 60) : defaults.card21.greetingTitle,
        letterMessage: typeof c21Raw.letterMessage === 'string' ? c21Raw.letterMessage.slice(0, 700) : defaults.card21.letterMessage,
        holdHintText: typeof c21Raw.holdHintText === 'string' ? c21Raw.holdHintText.slice(0, 70) : defaults.card21.holdHintText,
        revealSpeed: Math.round(clampNumber(c21Raw.revealSpeed, 8, 55, defaults.card21.revealSpeed)),
        autoStartOpened: typeof c21Raw.autoStartOpened === 'boolean' ? c21Raw.autoStartOpened : defaults.card21.autoStartOpened,
      },
      card50: {
        showCaption: typeof c50Raw.showCaption === 'boolean' ? c50Raw.showCaption : defaults.card50.showCaption,
        titleText: typeof c50Raw.titleText === 'string' ? c50Raw.titleText.slice(0, 48) : defaults.card50.titleText,
        subtitleText: typeof c50Raw.subtitleText === 'string' ? c50Raw.subtitleText.slice(0, 72) : defaults.card50.subtitleText,
        treeHeight: clampNumber(c50Raw.treeHeight, 2.4, 4.6, defaults.card50.treeHeight),
        breezeSway: typeof c50Raw.breezeSway === 'boolean' ? c50Raw.breezeSway : defaults.card50.breezeSway,
        autoRotate: typeof c50Raw.autoRotate === 'boolean' ? c50Raw.autoRotate : defaults.card50.autoRotate,
      },
    };

    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  
  card12: Card12SyncedConfig;
  card13: Card13SyncedConfig;
  card21: Card21SyncedConfig;
  card50: Card50SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['classic-holiday'];
  const effectiveAccent = config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentDefault;
  const _effectiveGlow = config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowDefault;
  const effectiveGlow = _effectiveGlow;
  void effectiveGlow;
  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));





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

  };

  const card21: Card21SyncedConfig = {
    recipientName: config.card21.recipientName.trim() || config.recipientName,
    senderName: config.card21.senderName.trim() || config.senderName,
    greetingTitle: config.card21.greetingTitle.trim() || config.greetingTitle,
    letterMessage: config.card21.letterMessage.trim() || config.letterMessage,
    holdHintText: config.card21.holdHintText.trim() || config.holdHintText,
    holdDuration: 1.0,
    revealSpeed: config.card21.revealSpeed,
    revealStyle: 'glow-flow',
    fontSize: 16,
    inkColor: palette.inkColor,
    accentColor: effectiveAccent,
    backdropColor: palette.c21Backdrop,
    snowEnabled: config.snowEnabled,
    soundEnabled: config.soundEnabled,
    autoStartOpened: config.card21.autoStartOpened,
  };

  const card50: Card50SyncedConfig = {
    treeHeight: config.card50.treeHeight,
    treeWidth: 1.42,
    tierCount: 9,
    foliageColor: palette.c50Foliage,
    foliageHighlightColor: palette.c50Highlight,
    trunkColor: '#463226',
    garlandEnabled: true,
    garlandTurns: 4.3,
    bulbCount: 52,
    wireColor: '#e2c468',
    lightColor: '#ffea85',
    starEnabled: true,
    starColor: '#ffe375',
    lightGlow: 1.0,
    twinkleSpeed: 1.0,
    skyTopColor: palette.c50SkyTop,
    skyHorizonColor: palette.c50SkyHorizon,
    snowHillColor: '#f5f3ec',
    snowEnabled: config.snowEnabled,
    snowCount: config.snowEnabled ? Math.round(320 * snowMult) : 0,
    snowSpeed: 0.55,
    autoRotate: config.card50.autoRotate,
    autoRotateSpeed: 0.15,
    breezeSway: config.card50.breezeSway,
    showCaption: config.card50.showCaption,
    titleText: config.card50.titleText.trim() || config.headline,
    subtitleText: config.card50.subtitleText.trim() || config.subtitle,
    seed: config.seed,
  };

  return {
    
    card50,
    card21,
    card12,
    card13,
  };
}
