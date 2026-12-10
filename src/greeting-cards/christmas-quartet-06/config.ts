import { cardData, type CardThemeId } from './cardData';


export type GreetingCardStageId = 'card-12' | 'card-16' | 'card-34' | 'card-14';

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

export interface Card16SyncedConfig {
  headerText: string;
  tapPromptText: string;
  cardCoverTitle: string;
  cardCoverQuote: string;
  insideTitle: string;
  insideMessage: string;
  backgroundColorTop: string;
  backgroundColorBottom: string;
  treeGoldColor: string;
  cardCoverColor: string;
  insidePaperColor: string;
  insideInkColor: string;
  treeDrawDuration: number;
  enableSantaSleigh: boolean;
  enableOrnaments: boolean;
  enableSnow: boolean;
  enableMusicButton: boolean;
  autoOpenCard: boolean;
}

export interface Card34SyncedConfig {
  personName: string;
  treeHeight: number;
  treeRadius: number;
  tierCount: number;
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

export interface UnifiedCardConfig {
  headline: string;
  subtitle: string;
  recipientName: string;
  
  greetingTitle: string;
  letterMessage: string;
  
  
  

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
  card14: {
    titleText: string;
    subtitleText: string;
    treeHeight: number;
    ledShape: LedDiodeShape;
    autoRotate: boolean;
  };
  card16: {
    headerText: string;
    tapPromptText: string;
    insideTitle: string;
    insideMessage: string;
    treeDrawDuration: number;
    enableSantaSleigh: boolean;
    enableOrnaments: boolean;
    autoOpenCard: boolean;
  };
  card34: {
    personName: string;
    titleText: string;
    subtitleText: string;
    treeHeight: number;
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
  
  greetingTitle: cardData.greetingTitle,
  letterMessage: cardData.letterMessage,
  
  
  

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,
  soundEnabled: cardData.soundEnabled,

  initialStage: 'card-12',
  showStageNavigation: true,
  seed: 42,

  card12: {
    backgroundMode: 'light',
    heartText: '',
    headline: 'Thanks for watching',
    subheadline: '',
    speed: 1.0,
    heartScale: 0.78,
    autoRotate: false,
  },
  card14: {
    titleText: '',
    subtitleText: '',
    treeHeight: 4.6,
    ledShape: 'square',
    autoRotate: true,
  },
  card16: {
    headerText: '',
    tapPromptText: 'Chạm vào đây!',
    insideTitle: '',
    insideMessage: '',
    treeDrawDuration: 4.5,
    enableSantaSleigh: true,
    enableOrnaments: true,
    autoOpenCard: false,
  },
  card34: {
    personName: '',
    titleText: '',
    subtitleText: '',
    treeHeight: 3.4,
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
  const valid: GreetingCardStageId[] = ['card-12', 'card-16', 'card-34', 'card-14'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}



function parseLedShape(val: unknown): LedDiodeShape {
  if (val === 'square' || val === 'rounded' || val === 'diamond') return val;
  return defaults.card14.ledShape;
}



export function normalizePersonName(val: unknown): string {
  if (typeof val !== 'string') return 'MINH ANH';
  const collapsed = val.trim().replace(/\s+/g, ' ');
  if (!collapsed) return 'MINH ANH';
  return Array.from(collapsed).slice(0, 40).join('');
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
    const c12Raw = (obj.card12 && typeof obj.card12 === 'object' ? obj.card12 : {}) as Record<string, unknown>;
    const c16Raw = (obj.card16 && typeof obj.card16 === 'object' ? obj.card16 : {}) as Record<string, unknown>;
    const c34Raw = (obj.card34 && typeof obj.card34 === 'object' ? obj.card34 : {}) as Record<string, unknown>;
    const c14Raw = (obj.card14 && typeof obj.card14 === 'object' ? obj.card14 : {}) as Record<string, unknown>;


    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      
      
      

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
      card14: {
        titleText: typeof c14Raw.titleText === 'string' ? c14Raw.titleText.slice(0, 60) : defaults.card14.titleText,
        subtitleText: typeof c14Raw.subtitleText === 'string' ? c14Raw.subtitleText.slice(0, 60) : defaults.card14.subtitleText,
        treeHeight: clampNumber(c14Raw.treeHeight, 2.8, 5.6, defaults.card14.treeHeight),
        ledShape: parseLedShape(c14Raw.ledShape),
        autoRotate: typeof c14Raw.autoRotate === 'boolean' ? c14Raw.autoRotate : defaults.card14.autoRotate,
      },
      card16: {
        headerText: typeof c16Raw.headerText === 'string' ? c16Raw.headerText.slice(0, 40) : defaults.card16.headerText,
        tapPromptText: cleanText(c16Raw.tapPromptText, defaults.card16.tapPromptText, 40),
        insideTitle: typeof c16Raw.insideTitle === 'string' ? c16Raw.insideTitle.slice(0, 50) : defaults.card16.insideTitle,
        insideMessage: typeof c16Raw.insideMessage === 'string' ? c16Raw.insideMessage.slice(0, 700) : defaults.card16.insideMessage,
        treeDrawDuration: clampNumber(c16Raw.treeDrawDuration, 2.0, 8.0, defaults.card16.treeDrawDuration),
        enableSantaSleigh: typeof c16Raw.enableSantaSleigh === 'boolean' ? c16Raw.enableSantaSleigh : defaults.card16.enableSantaSleigh,
        enableOrnaments: typeof c16Raw.enableOrnaments === 'boolean' ? c16Raw.enableOrnaments : defaults.card16.enableOrnaments,
        autoOpenCard: typeof c16Raw.autoOpenCard === 'boolean' ? c16Raw.autoOpenCard : defaults.card16.autoOpenCard,
      },
      card34: {
        personName: typeof c34Raw.personName === 'string' ? c34Raw.personName.slice(0, 40) : defaults.card34.personName,
        titleText: typeof c34Raw.titleText === 'string' ? c34Raw.titleText.slice(0, 60) : defaults.card34.titleText,
        subtitleText: typeof c34Raw.subtitleText === 'string' ? c34Raw.subtitleText.slice(0, 90) : defaults.card34.subtitleText,
        treeHeight: clampNumber(c34Raw.treeHeight, 2.2, 5.0, defaults.card34.treeHeight),
        autoRotate: typeof c34Raw.autoRotate === 'boolean' ? c34Raw.autoRotate : defaults.card34.autoRotate,
      },
    };

    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  
  card12: Card12SyncedConfig;
  card14: Card14SyncedConfig;
  card16: Card16SyncedConfig;
  card34: Card34SyncedConfig;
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

  const card14: Card14SyncedConfig = {
    treeHeight: config.card14.treeHeight,
    treeRadius: 1.48,
    tierCount: 9,
    ledShape: config.card14.ledShape,
    pixelDensity: 5400,
    pixelSize: 1.0,
    foliageColor: palette.treeFoliage,
    foliageTipColor: palette.treeHighlight,
    ribbonEnabled: true,
    ribbonColor: palette.ledRibbon,
    ribbonTurns: 4.5,
    ornamentDensity: 150,
    starEnabled: true,
    starColor: palette.starColor,
    giftsEnabled: true,
    floorGridEnabled: true,
    backgroundColor: palette.ledBg,
    starDustEnabled: config.snowEnabled,
    starDustCount: config.snowEnabled ? Math.round(380 * snowMult) : 0,
    autoRotate: config.card14.autoRotate,
    autoRotateSpeed: 0.3,
    buildAnimation: true,
    buildDuration: 6.0,
    shimmerSweep: true,
    showCaption: true,
    titleText: config.card14.titleText.trim() || config.headline,
    subtitleText: config.card14.subtitleText.trim() || config.subtitle,
  };

  const card16: Card16SyncedConfig = {
    headerText: config.card16.headerText.trim() || config.headline,
    tapPromptText: config.card16.tapPromptText,
    cardCoverTitle: config.headline,
    cardCoverQuote: config.subtitle,
    insideTitle: config.card16.insideTitle.trim() || config.greetingTitle || config.headline,
    insideMessage: config.card16.insideMessage.trim() || config.letterMessage,
    backgroundColorTop: palette.c16Top,
    backgroundColorBottom: palette.c16Bottom,
    treeGoldColor: '#fbbf24',
    cardCoverColor: effectiveAccent,
    insidePaperColor: palette.paperColor,
    insideInkColor: palette.inkColor,
    treeDrawDuration: config.card16.treeDrawDuration,
    enableSantaSleigh: config.card16.enableSantaSleigh,
    enableOrnaments: config.card16.enableOrnaments,
    enableSnow: config.snowEnabled,
    enableMusicButton: config.soundEnabled,
    autoOpenCard: config.card16.autoOpenCard,
  };

  const card34: Card34SyncedConfig = {
    personName: config.card34.personName.trim() || config.recipientName || 'MINH ANH',
    treeHeight: config.card34.treeHeight,
    treeRadius: 1.45,
    tierCount: 7,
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
    autoRotate: config.card34.autoRotate,
    autoRotateSpeed: 0.35,
    buildAnimation: true,
    buildDuration: 5.5,
    showCaption: true,
    titleText: config.card34.titleText.trim() || config.headline,
    subtitleText: config.card34.subtitleText.trim() || config.subtitle,
  };

  return {
    
    card12,
    card16,
    card34,
    card14,
  };
}
