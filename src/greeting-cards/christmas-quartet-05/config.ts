import { cardData, type CardThemeId } from './cardData';


export type GreetingCardStageId = 'card-9' | 'card-15' | 'card-34' | 'card-14';

export interface Card9SyncedConfig {
  year: number;
  startDate: string;
  targetDate: string;
  targetLabel: string;
  finalMessage: string;
  backgroundColor: string;
  calendarColor: string;
  paperColor: string;
  accentColor: string;
  animationSpeed: number;
  flipDuration: number;
  flipInterval: number;
  curlIntensity: number;
  paperStiffness: number;
  heartDrawDuration: number;
  heartParticleCount: number;
  particleIntensity: number;
  autoplay: boolean;
  showStartButton: boolean;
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

export type Card15RevealStyle = 'glow-flow' | 'ink-fade';

export interface Card15SyncedConfig {
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: Card15RevealStyle;
  fontSize: number;
  plaidColor: string;
  paperColor: string;
  inkColor: string;
  waxSealColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  autoStartOpened: boolean;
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
  holdHintText: string;
  
  

  theme: CardThemeId;
  accentColor: string;
  glowColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  

  initialStage: GreetingCardStageId;
  showStageNavigation: boolean;
  seed: number;

  card9: {
    year: number;
    startDate: string;
    targetDate: string;
    targetLabel: string;
    finalMessage: string;
    animationSpeed: number;
    autoplay: boolean;
  };
  card14: {
    titleText: string;
    subtitleText: string;
    treeHeight: number;
    ledShape: LedDiodeShape;
    autoRotate: boolean;
  };
  card15: {
    greetingTitle: string;
    letterMessage: string;
    holdHintText: string;
    holdDuration: number;
    revealSpeed: number;
    autoStartOpened: boolean;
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
  holdHintText: cardData.holdHintText,
  
  

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,
  

  initialStage: 'card-9',
  showStageNavigation: true,
  seed: 42,

  card9: {
    year: 2026,
    startDate: '2026-12-21',
    targetDate: '2026-12-25',
    targetLabel: 'Giáng Sinh An Lành',
    finalMessage: '',
    animationSpeed: 1.0,
    autoplay: false,
  },
  card14: {
    titleText: '',
    subtitleText: '',
    treeHeight: 4.6,
    ledShape: 'square',
    autoRotate: true,
  },
  card15: {
    greetingTitle: '',
    letterMessage: '',
    holdHintText: '',
    holdDuration: 1.0,
    revealSpeed: 22,
    autoStartOpened: false,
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

function isDateStr(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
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
  const valid: GreetingCardStageId[] = ['card-9', 'card-15', 'card-34', 'card-14'];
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
    const c9Raw = (obj.card9 && typeof obj.card9 === 'object' ? obj.card9 : {}) as Record<string, unknown>;
    const c15Raw = (obj.card15 && typeof obj.card15 === 'object' ? obj.card15 : {}) as Record<string, unknown>;
    const c34Raw = (obj.card34 && typeof obj.card34 === 'object' ? obj.card34 : {}) as Record<string, unknown>;
    const c14Raw = (obj.card14 && typeof obj.card14 === 'object' ? obj.card14 : {}) as Record<string, unknown>;


    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      
      

      theme: parseThemeId(obj.theme),
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowIntensity: clampNumber(obj.snowIntensity, 0.3, 1.6, defaults.snowIntensity),
      

      initialStage: parseStageId(obj.initialStage),
      showStageNavigation: typeof obj.showStageNavigation === 'boolean' ? obj.showStageNavigation : defaults.showStageNavigation,
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),

      card9: {
        year: Math.round(clampNumber(c9Raw.year, 2000, 2100, defaults.card9.year)),
        startDate: isDateStr(c9Raw.startDate) ? c9Raw.startDate : defaults.card9.startDate,
        targetDate: isDateStr(c9Raw.targetDate) ? c9Raw.targetDate : defaults.card9.targetDate,
        targetLabel: cleanText(c9Raw.targetLabel, defaults.card9.targetLabel, 60),
        finalMessage: typeof c9Raw.finalMessage === 'string' ? c9Raw.finalMessage.slice(0, 80) : defaults.card9.finalMessage,
        animationSpeed: clampNumber(c9Raw.animationSpeed, 0.5, 2.0, defaults.card9.animationSpeed),
        autoplay: typeof c9Raw.autoplay === 'boolean' ? c9Raw.autoplay : defaults.card9.autoplay,
      },
      card14: {
        titleText: typeof c14Raw.titleText === 'string' ? c14Raw.titleText.slice(0, 60) : defaults.card14.titleText,
        subtitleText: typeof c14Raw.subtitleText === 'string' ? c14Raw.subtitleText.slice(0, 60) : defaults.card14.subtitleText,
        treeHeight: clampNumber(c14Raw.treeHeight, 2.8, 5.6, defaults.card14.treeHeight),
        ledShape: parseLedShape(c14Raw.ledShape),
        autoRotate: typeof c14Raw.autoRotate === 'boolean' ? c14Raw.autoRotate : defaults.card14.autoRotate,
      },
      card15: {
        greetingTitle: typeof c15Raw.greetingTitle === 'string' ? c15Raw.greetingTitle.slice(0, 60) : defaults.card15.greetingTitle,
        letterMessage: typeof c15Raw.letterMessage === 'string' ? c15Raw.letterMessage.slice(0, 700) : defaults.card15.letterMessage,
        holdHintText: typeof c15Raw.holdHintText === 'string' ? c15Raw.holdHintText.slice(0, 60) : defaults.card15.holdHintText,
        holdDuration: clampNumber(c15Raw.holdDuration, 0.4, 2.5, defaults.card15.holdDuration),
        revealSpeed: Math.round(clampNumber(c15Raw.revealSpeed, 8, 55, defaults.card15.revealSpeed)),
        autoStartOpened: typeof c15Raw.autoStartOpened === 'boolean' ? c15Raw.autoStartOpened : defaults.card15.autoStartOpened,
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
  
  card9: Card9SyncedConfig;
  card14: Card14SyncedConfig;
  card15: Card15SyncedConfig;
  card34: Card34SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['classic-holiday'];
  const effectiveAccent = config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentDefault;
  const _effectiveGlow = config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowDefault;
  const effectiveGlow = _effectiveGlow;
  void effectiveGlow;
  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));





  const card9: Card9SyncedConfig = {
    year: config.card9.year,
    startDate: config.card9.startDate,
    targetDate: config.card9.targetDate,
    targetLabel: config.card9.targetLabel,
    finalMessage: config.card9.finalMessage.trim() || `${config.headline} ♥`,
    backgroundColor: palette.bgDeep,
    calendarColor: palette.calendarColor,
    paperColor: palette.paperColor,
    accentColor: effectiveAccent,
    animationSpeed: config.card9.animationSpeed,
    flipDuration: 0.42,
    flipInterval: 0.12,
    curlIntensity: 0.65,
    paperStiffness: 0.55,
    heartDrawDuration: 0.6,
    heartParticleCount: config.snowEnabled ? Math.round(16 * snowMult) : 10,
    particleIntensity: 0.6,
    autoplay: config.card9.autoplay,
    showStartButton: true,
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

  const card15: Card15SyncedConfig = {
    greetingTitle: config.card15.greetingTitle.trim() || config.greetingTitle || config.headline,
    letterMessage: config.card15.letterMessage.trim() || config.letterMessage,
    holdHintText: config.card15.holdHintText.trim() || config.holdHintText,
    holdDuration: config.card15.holdDuration,
    revealSpeed: config.card15.revealSpeed,
    revealStyle: 'glow-flow',
    fontSize: 18,
    plaidColor: palette.plaidColor,
    paperColor: palette.paperColor,
    inkColor: palette.inkColor,
    waxSealColor: effectiveAccent,
    snowEnabled: config.snowEnabled,
    snowIntensity: snowMult,
    autoStartOpened: config.card15.autoStartOpened,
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
    
    card9,
    card15,
    card34,
    card14,
  };
}
