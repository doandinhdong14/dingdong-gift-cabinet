import { cardData, type CardThemeId } from './cardData';

export type GreetingCardStageId = 'card-3' | 'card-41' | 'card-60' | 'card-36' | 'card-2' | 'card-12';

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
export interface Card3SyncedConfig {
  petalColor: string;
  petalInnerColor: string;
  petalEdgeColor: string;
  stemColor: string;
  backgroundColor: string;
  flowerScale: number;
  bloomDuration: number;
  flyingPetalsCount: number;
  burstSpeed: number;
  fallSpeed: number;
  spinSpeed: number;
  ambientLightIntensity: number;
  messageText: string;
  buttonText: string;
  destinationTitle: string;
  destinationBody: string;
}
export type LetterRevealStyle = 'glow-flow' | 'sparkle-pen' | 'ink-fade';
export interface Card41SyncedConfig {
  greetingTitle: string;
  letterMessage: string;
  signatureText: string;
  revealSpeed: number;
  revealStyle: LetterRevealStyle;
  fontSize: number;
  inkColor: string;
  titleColor: string;
  accentColor: string;
  backdropColor: string;
  particlesEnabled: boolean;
  tiltEnabled: boolean;
  soundEnabled: boolean;
}
export type Card60Language = 'vi' | 'en';
export type Card60VisualStyle = 'midnight-candle' | 'golden-hour' | 'cherry-velvet' | 'pastel-studio';
export const CARD60_DEFAULT_COPY = {
  mainTitle: 'Có một món quà nhỏ dành cho cậu...',
  subTitle: 'Nhưng trước khi mở, giữ nến để thổi nhé 🌷',
  extinguishedText: 'Ngọn nến đã tắt... Chúc tuổi mới rực rỡ!',
};
export interface Card60SyncedConfig {
  recipientName: string;
  age: number;
  cakeInscription: string;
  language: Card60Language;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;
  visualStyle: Card60VisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingPetals: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;
  backgroundColor: string;
  cakePrimaryColor: string;
  tulipColor: string;
  leafColor: string;
  icingColor: string;
  goldAccentColor: string;
  flameColor: string;
  textColor: string;
}
export type Card36Language = 'vi' | 'en';
export type Card36FireworkPalette = 'rose-gold' | 'champagne-gold' | 'sakura-aurora' | 'celestial-prism';
export const CARD36_DEFAULT_COPY = {
  eyebrowText: 'MỘT ĐIỀU ƯỚC',
  mainTitle: 'Bây giờ... chọn một điều ước cho ngày sinh nhật của cậu.',
  wish1: 'Hạnh phúc hơn',
  wish2: 'Trúng Vietlott',
  wish3: 'Khỏe mạnh hơn',
  wish4: 'Bình yên hơn',
  revealSubtitle: 'Điều ước đã hóa sao chổi bay lên trời đêm ✨',
};
export interface Card36SyncedConfig {
  language: Card36Language;
  eyebrowText: string;
  mainTitle: string;
  wish1: string;
  wish2: string;
  wish3: string;
  wish4: string;
  revealSubtitle: string;
  showLanguageToggle: boolean;
  cometDuration: number;
  fireworkIntensity: number;
  secondaryBursts: boolean;
  starDensity: number;
  fireworkPalette: Card36FireworkPalette;
  roomBgColor: string;
  nightSkyColor: string;
  tagPaperColor: string;
  ribbonColor: string;
  textColor: string;
}
export interface Card2SyncedConfig {
  wishes: string[];
  photos: string[];
  textCount: number;
  photoCount: number;
  heartCount: number;
  cloudWidth: number;
  cloudHeight: number;
  cloudDepth: number;
  rotationSpeed: number;
  textColor: string;
  glowIntensity: number;
  glowEnabled: boolean;
  glowSpread: number;
  glowColor: string;
  textScaleFactor: number;
  photoScaleFactor: number;
  heartColor: string;
  heartScaleFactor: number;
  heartRoughness: number;
  heartSpinSpeed: number;
  heartFloatAmp: number;
  driftEnabled: boolean;
  driftSpeed?: number;
  globalSpeedMultiplier: number;
  textDriftEnabled: boolean;
  textDriftSpeed: number;
  photoDriftEnabled: boolean;
  photoDriftSpeed: number;
  heartDriftEnabled: boolean;
  heartDriftSpeed: number;
  seed: number;
  showIntro: boolean;
}
export interface UnifiedCardConfig {
  headline: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  age: number;
  greetingTitle: string;
  letterMessage: string;
  floatingWishes: string;
  photos: string[];
  theme: CardThemeId;
  accentColor: string;
  glowColor: string;
  soundEnabled: boolean;
  initialStage: GreetingCardStageId;
  showStageNavigation: boolean;
  seed: number;
  card3: {
    messageText: string;
    buttonText: string;
    destinationTitle: string;
    destinationBody: string;
    petalColor: string;
    petalInnerColor: string;
    petalEdgeColor: string;
    backgroundColor: string;
    bloomDuration: number;
    flyingPetalsCount: number;
  };
  card41: {
    greetingTitle: string;
    letterMessage: string;
    signatureText: string;
    revealSpeed: number;
    revealStyle: LetterRevealStyle;
    fontSize: number;
    particlesEnabled: boolean;
    tiltEnabled: boolean;
    soundEnabled: boolean;
  };
  card60: {
    recipientName: string;
    age: number;
    cakeInscription: string;
    language: Card60Language;
    mainTitle: string;
    subTitle: string;
    extinguishedText: string;
    visualStyle: Card60VisualStyle;
    autoLightMatch: boolean;
    holdDuration: number;
    showBunting: boolean;
    showSparkles: boolean;
    showFloatingPetals: boolean;
    burstOnExtinguish: boolean;
  };
  card36: {
    language: Card36Language;
    eyebrowText: string;
    mainTitle: string;
    wish1: string;
    wish2: string;
    wish3: string;
    wish4: string;
    revealSubtitle: string;
    fireworkPalette: Card36FireworkPalette;
    cometDuration: number;
    fireworkIntensity: number;
    secondaryBursts: boolean;
  };
  card2: {
    wishesText: string;
    textCount: number;
    photoCount: number;
    heartCount: number;
    rotationSpeed: number;
    textColor: string;
    glowColor: string;
    heartColor: string;
    showIntro: boolean;
    driftSpeed: number;
  };
  card12: {
    occasionTheme: Card12OccasionTheme;
    backgroundMode: Card12BackgroundMode;
    heartText: string;
    headline: string;
    subheadline: string;
    speed: number;
    heartScale: number;
    autoRotate: boolean;
  };
}

export const THEME_PALETTES: Record<CardThemeId, {
  id: CardThemeId;
  name: string;
  accentDefault: string;
  glowDefault: string;
}> = {
  'birthday-original': { id: 'birthday-original', name: 'Nguyên Bản Từng Card', accentDefault: '#f3c68f', glowDefault: '#ff69b4' },
  'birthday-rose-gold': { id: 'birthday-rose-gold', name: 'Vàng Hồng Sinh Nhật', accentDefault: '#f4a261', glowDefault: '#ff85b3' },
  'birthday-champagne-night': { id: 'birthday-champagne-night', name: 'Đêm Tiệc Champagne', accentDefault: '#e2c992', glowDefault: '#fbbf24' },
  'birthday-pastel-blush': { id: 'birthday-pastel-blush', name: 'Hồng Phấn Ngọt Ngào', accentDefault: '#f472b6', glowDefault: '#fbcfe8' },
  'birthday-matcha-garden': { id: 'birthday-matcha-garden', name: 'Vườn Matcha Dịu Mát', accentDefault: '#8d9d7d', glowDefault: '#a7f3d0' },
};

export const defaults: UnifiedCardConfig = {
  headline: cardData.headline,
  subtitle: cardData.subtitle,
  recipientName: cardData.recipientName,
  senderName: cardData.senderName,
  age: cardData.age,
  greetingTitle: cardData.greetingTitle,
  letterMessage: cardData.letterMessage,
  floatingWishes: cardData.floatingWishes,
  photos: [...cardData.photos],
  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  soundEnabled: cardData.soundEnabled,
  initialStage: 'card-3',
  showStageNavigation: true,
  seed: 98,
  card3: {
    messageText: 'Có một điều nhỏ bé dành cho bạn',
    buttonText: 'Chạm để mở quà ♡',
    destinationTitle: 'Món quà dành cho bạn',
    destinationBody: 'Mong rằng mỗi ngày của bạn đều ngập tràn niềm vui, ngọt ngào và những điều dịu dàng nhất.',
    petalColor: '#F48FB1',
    petalInnerColor: '#C2185B',
    petalEdgeColor: '#FFE4E8',
    backgroundColor: '#190B17',
    bloomDuration: 1.8,
    flyingPetalsCount: 75,
  },
  card41: {
    greetingTitle: '',
    letterMessage: '',
    signatureText: '',
    revealSpeed: 16,
    revealStyle: 'sparkle-pen',
    fontSize: 14,
    particlesEnabled: true,
    tiltEnabled: true,
    soundEnabled: true,
  },
  card60: {
    recipientName: '',
    age: 0,
    cakeInscription: 'bloom where you are planted ♡',
    language: 'vi',
    mainTitle: CARD60_DEFAULT_COPY.mainTitle,
    subTitle: CARD60_DEFAULT_COPY.subTitle,
    extinguishedText: CARD60_DEFAULT_COPY.extinguishedText,
    visualStyle: 'midnight-candle',
    autoLightMatch: true,
    holdDuration: 2.3,
    showBunting: true,
    showSparkles: true,
    showFloatingPetals: true,
    burstOnExtinguish: true,
  },
  card36: {
    language: 'vi',
    eyebrowText: CARD36_DEFAULT_COPY.eyebrowText,
    mainTitle: CARD36_DEFAULT_COPY.mainTitle,
    wish1: CARD36_DEFAULT_COPY.wish1,
    wish2: CARD36_DEFAULT_COPY.wish2,
    wish3: CARD36_DEFAULT_COPY.wish3,
    wish4: CARD36_DEFAULT_COPY.wish4,
    revealSubtitle: CARD36_DEFAULT_COPY.revealSubtitle,
    fireworkPalette: 'rose-gold',
    cometDuration: 1.95,
    fireworkIntensity: 1.25,
    secondaryBursts: true,
  },
  card2: {
    wishesText: '',
    textCount: 110,
    photoCount: 10,
    heartCount: 20,
    rotationSpeed: 1.5,
    textColor: '#FFFDF0',
    glowColor: '#FFBE28',
    heartColor: '#FF3824',
    showIntro: true,
    driftSpeed: 0.35,
  },
  card12: {
    occasionTheme: 'birthday',
    backgroundMode: 'dark',
    heartText: '',
    headline: 'Thanks for watching',
    subheadline: '',
    speed: 1.0,
    heartScale: 0.78,
    autoRotate: false,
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
export function parseWishesList(wishesText: string): string[] {
  const parts = wishesText
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0 ? parts : cardData.floatingWishes.split(/[|\n]+/).map((s) => s.trim()).filter(Boolean);
}
function parseThemeId(val: unknown): CardThemeId {
  if (
    val === 'birthday-original' ||
    val === 'birthday-rose-gold' ||
    val === 'birthday-champagne-night' ||
    val === 'birthday-pastel-blush' ||
    val === 'birthday-matcha-garden'
  ) return val;
  return defaults.theme;
}
function parseStageId(val: unknown): GreetingCardStageId {
  const valid: GreetingCardStageId[] = ['card-3', 'card-41', 'card-60', 'card-36', 'card-2', 'card-12'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}
function parseRevealStyle(val: unknown): LetterRevealStyle {
  if (val === 'glow-flow' || val === 'sparkle-pen' || val === 'ink-fade') return val;
  return defaults.card41.revealStyle;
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
    const c3 = (obj.card3 && typeof obj.card3 === 'object' ? obj.card3 : {}) as Record<string, unknown>;
    const cLetter = (obj.card41 && typeof obj.card41 === 'object' ? obj.card41 : {}) as Record<string, unknown>;
    const c60 = (obj.card60 && typeof obj.card60 === 'object' ? obj.card60 : {}) as Record<string, unknown>;
    const c36 = (obj.card36 && typeof obj.card36 === 'object' ? obj.card36 : {}) as Record<string, unknown>;
    const c2 = (obj.card2 && typeof obj.card2 === 'object' ? obj.card2 : {}) as Record<string, unknown>;
    const c12 = (obj.card12 && typeof obj.card12 === 'object' ? obj.card12 : {}) as Record<string, unknown>;
    const rawPhotos = Array.isArray(obj.photos) ? obj.photos : defaults.photos;
    const sanitizedPhotos = rawPhotos
      .map((item) => sanitizeMediaUrl(item))
      .filter((u) => u.length > 0)
      .slice(0, 12);

    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 60),
      age: Math.round(clampNumber(obj.age, 1, 120, defaults.age)),
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      floatingWishes: cleanText(obj.floatingWishes, defaults.floatingWishes, 2400),
      photos: sanitizedPhotos,
      theme: parseThemeId(obj.theme),
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : defaults.soundEnabled,
      initialStage: parseStageId(obj.initialStage),
      showStageNavigation: typeof obj.showStageNavigation === 'boolean' ? obj.showStageNavigation : defaults.showStageNavigation,
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
      card3: {
        messageText: cleanText(c3.messageText, defaults.card3.messageText, 120),
        buttonText: cleanText(c3.buttonText, defaults.card3.buttonText, 60),
        destinationTitle: cleanText(c3.destinationTitle, defaults.card3.destinationTitle, 80),
        destinationBody: cleanText(c3.destinationBody, defaults.card3.destinationBody, 300),
        petalColor: isValidHexColor(c3.petalColor) ? (c3.petalColor as string) : defaults.card3.petalColor,
        petalInnerColor: isValidHexColor(c3.petalInnerColor) ? (c3.petalInnerColor as string) : defaults.card3.petalInnerColor,
        petalEdgeColor: isValidHexColor(c3.petalEdgeColor) ? (c3.petalEdgeColor as string) : defaults.card3.petalEdgeColor,
        backgroundColor: isValidHexColor(c3.backgroundColor) ? (c3.backgroundColor as string) : defaults.card3.backgroundColor,
        bloomDuration: clampNumber(c3.bloomDuration, 0.8, 4.0, defaults.card3.bloomDuration),
        flyingPetalsCount: Math.round(clampNumber(c3.flyingPetalsCount, 15, 140, defaults.card3.flyingPetalsCount)),
      },
      card41: {
        greetingTitle: typeof cLetter.greetingTitle === 'string' ? cLetter.greetingTitle.slice(0, 60) : defaults.card41.greetingTitle,
        letterMessage: typeof cLetter.letterMessage === 'string' ? cLetter.letterMessage.slice(0, 600) : defaults.card41.letterMessage,
        signatureText: typeof cLetter.signatureText === 'string' ? cLetter.signatureText.slice(0, 60) : defaults.card41.signatureText,
        revealSpeed: Math.round(clampNumber(cLetter.revealSpeed, 6, 50, defaults.card41.revealSpeed)),
        revealStyle: parseRevealStyle(cLetter.revealStyle),
        fontSize: Math.round(clampNumber(cLetter.fontSize, 12, 22, defaults.card41.fontSize)),
        particlesEnabled: typeof cLetter.particlesEnabled === 'boolean' ? cLetter.particlesEnabled : defaults.card41.particlesEnabled,
        tiltEnabled: typeof cLetter.tiltEnabled === 'boolean' ? cLetter.tiltEnabled : defaults.card41.tiltEnabled,
        soundEnabled: typeof cLetter.soundEnabled === 'boolean' ? cLetter.soundEnabled : defaults.card41.soundEnabled,
      },
      card60: {
        recipientName: typeof c60.recipientName === 'string' ? c60.recipientName.slice(0, 32) : defaults.card60.recipientName,
        age: typeof c60.age === 'number' && Number.isFinite(c60.age) ? Math.max(0, Math.min(120, Math.round(c60.age))) : defaults.card60.age,
        cakeInscription: cleanText(c60.cakeInscription, defaults.card60.cakeInscription, 40),
        language: c60.language === 'en' || c60.language === 'vi' ? c60.language : defaults.card60.language,
        mainTitle: cleanText(c60.mainTitle, defaults.card60.mainTitle, 90),
        subTitle: cleanText(c60.subTitle, defaults.card60.subTitle, 110),
        extinguishedText: cleanText(c60.extinguishedText, defaults.card60.extinguishedText, 90),
        visualStyle: c60.visualStyle === 'midnight-candle' || c60.visualStyle === 'golden-hour' || c60.visualStyle === 'cherry-velvet' || c60.visualStyle === 'pastel-studio' ? c60.visualStyle : defaults.card60.visualStyle,
        autoLightMatch: typeof c60.autoLightMatch === 'boolean' ? c60.autoLightMatch : defaults.card60.autoLightMatch,
        holdDuration: clampNumber(c60.holdDuration, 0.8, 5.0, defaults.card60.holdDuration),
        showBunting: typeof c60.showBunting === 'boolean' ? c60.showBunting : defaults.card60.showBunting,
        showSparkles: typeof c60.showSparkles === 'boolean' ? c60.showSparkles : defaults.card60.showSparkles,
        showFloatingPetals: typeof c60.showFloatingPetals === 'boolean' ? c60.showFloatingPetals : defaults.card60.showFloatingPetals,
        burstOnExtinguish: typeof c60.burstOnExtinguish === 'boolean' ? c60.burstOnExtinguish : defaults.card60.burstOnExtinguish,
      },
      card36: {
        language: c36.language === 'en' || c36.language === 'vi' ? c36.language : defaults.card36.language,
        eyebrowText: cleanText(c36.eyebrowText, defaults.card36.eyebrowText, 40),
        mainTitle: cleanText(c36.mainTitle, defaults.card36.mainTitle, 110),
        wish1: cleanText(c36.wish1, defaults.card36.wish1, 40),
        wish2: cleanText(c36.wish2, defaults.card36.wish2, 40),
        wish3: cleanText(c36.wish3, defaults.card36.wish3, 40),
        wish4: cleanText(c36.wish4, defaults.card36.wish4, 40),
        revealSubtitle: cleanText(c36.revealSubtitle, defaults.card36.revealSubtitle, 90),
        fireworkPalette: c36.fireworkPalette === 'rose-gold' || c36.fireworkPalette === 'champagne-gold' || c36.fireworkPalette === 'sakura-aurora' || c36.fireworkPalette === 'celestial-prism' ? c36.fireworkPalette : defaults.card36.fireworkPalette,
        cometDuration: clampNumber(c36.cometDuration, 1.0, 3.5, defaults.card36.cometDuration),
        fireworkIntensity: clampNumber(c36.fireworkIntensity, 0.5, 2.0, defaults.card36.fireworkIntensity),
        secondaryBursts: typeof c36.secondaryBursts === 'boolean' ? c36.secondaryBursts : defaults.card36.secondaryBursts,
      },
      card2: {
        wishesText: typeof c2.wishesText === 'string' ? c2.wishesText.slice(0, 2400) : defaults.card2.wishesText,
        textCount: Math.round(clampNumber(c2.textCount, 30, 200, defaults.card2.textCount)),
        photoCount: Math.round(clampNumber(c2.photoCount, 0, 30, defaults.card2.photoCount)),
        heartCount: Math.round(clampNumber(c2.heartCount, 0, 60, defaults.card2.heartCount)),
        rotationSpeed: clampNumber(c2.rotationSpeed, -10, 10, defaults.card2.rotationSpeed),
        textColor: isValidHexColor(c2.textColor) ? (c2.textColor as string) : defaults.card2.textColor,
        glowColor: isValidHexColor(c2.glowColor) ? (c2.glowColor as string) : defaults.card2.glowColor,
        heartColor: isValidHexColor(c2.heartColor) ? (c2.heartColor as string) : defaults.card2.heartColor,
        showIntro: typeof c2.showIntro === 'boolean' ? c2.showIntro : defaults.card2.showIntro,
        driftSpeed: clampNumber(c2.driftSpeed, 0, 3.0, defaults.card2.driftSpeed),
      },
      card12: {
        occasionTheme: c12.occasionTheme === 'christmas' || c12.occasionTheme === 'birthday' || c12.occasionTheme === 'valentine' || c12.occasionTheme === 'flirt' ? c12.occasionTheme : defaults.card12.occasionTheme,
        backgroundMode: c12.backgroundMode === 'light' || c12.backgroundMode === 'dark' ? c12.backgroundMode : defaults.card12.backgroundMode,
        heartText: typeof c12.heartText === 'string' ? c12.heartText.slice(0, 40) : defaults.card12.heartText,
        headline: cleanText(c12.headline, defaults.card12.headline, 60),
        subheadline: typeof c12.subheadline === 'string' ? c12.subheadline.slice(0, 90) : defaults.card12.subheadline,
        speed: clampNumber(c12.speed, 0.5, 2.0, defaults.card12.speed),
        heartScale: clampNumber(c12.heartScale, 0.5, 1.2, defaults.card12.heartScale),
        autoRotate: typeof c12.autoRotate === 'boolean' ? c12.autoRotate : defaults.card12.autoRotate,
      },
    };
    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  syncedPhotos: string[];
  card12: Card12SyncedConfig;
  card3: Card3SyncedConfig;
  card41: Card41SyncedConfig;
  card60: Card60SyncedConfig;
  card36: Card36SyncedConfig;
  card2: Card2SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['birthday-original'];
  const isOriginalTheme = config.theme === 'birthday-original';
  const effectiveAccent = isOriginalTheme ? config.accentColor : palette.accentDefault;
  const effectiveGlow = isOriginalTheme ? config.glowColor : palette.glowDefault;
  const syncedPhotos = config.photos.map((u) => sanitizeMediaUrl(u)).filter((u) => u.length > 0);

  const card3: Card3SyncedConfig = {
    petalColor: config.card3.petalColor,
    petalInnerColor: config.card3.petalInnerColor,
    petalEdgeColor: config.card3.petalEdgeColor,
    stemColor: '#4A7C59',
    backgroundColor: config.card3.backgroundColor,
    flowerScale: 1.0,
    bloomDuration: config.card3.bloomDuration,
    flyingPetalsCount: config.card3.flyingPetalsCount,
    burstSpeed: 1.8,
    fallSpeed: 0.85,
    spinSpeed: 1.8,
    ambientLightIntensity: 0.85,
    messageText: config.card3.messageText,
    buttonText: config.card3.buttonText,
    destinationTitle: config.card3.destinationTitle,
    destinationBody: config.card3.destinationBody,
  };
  const card41: Card41SyncedConfig = {
    greetingTitle: config.card41.greetingTitle.trim() || config.greetingTitle,
    letterMessage: config.card41.letterMessage.trim() || config.letterMessage,
    signatureText: config.card41.signatureText.trim() || config.senderName,
    revealSpeed: config.card41.revealSpeed,
    revealStyle: config.card41.revealStyle,
    fontSize: config.card41.fontSize,
    inkColor: '#4b2a34',
    titleColor: '#8c4a58',
    accentColor: isOriginalTheme ? '#f3c68f' : effectiveAccent,
    backdropColor: '#29131d',
    particlesEnabled: config.card41.particlesEnabled,
    tiltEnabled: config.card41.tiltEnabled,
    soundEnabled: config.soundEnabled && config.card41.soundEnabled,
  };
  const card60: Card60SyncedConfig = {
    recipientName: config.card60.recipientName.trim() || config.recipientName,
    age: config.card60.age > 0 ? config.card60.age : config.age,
    cakeInscription: config.card60.cakeInscription,
    language: config.card60.language,
    mainTitle: config.card60.mainTitle,
    subTitle: config.card60.subTitle,
    extinguishedText: config.card60.extinguishedText,
    showLanguageToggle: true,
    visualStyle: config.card60.visualStyle,
    matchDuration: 1.35,
    holdDuration: config.card60.holdDuration,
    autoLightMatch: config.card60.autoLightMatch,
    showBunting: config.card60.showBunting,
    showSparkles: config.card60.showSparkles,
    showFloatingPetals: config.card60.showFloatingPetals,
    burstOnExtinguish: config.card60.burstOnExtinguish,
    autoRotateSpeed: 0.22,
    glowIntensity: 1.25,
    backgroundColor: '#160910',
    cakePrimaryColor: '#e9a7b3',
    tulipColor: '#de7c92',
    leafColor: '#7b8f68',
    icingColor: '#fff6f5',
    goldAccentColor: '#dfb56b',
    flameColor: '#ffaa38',
    textColor: '#fdf2f5',
  };
  const card36: Card36SyncedConfig = {
    language: config.card36.language,
    eyebrowText: config.card36.eyebrowText,
    mainTitle: config.card36.mainTitle,
    wish1: config.card36.wish1,
    wish2: config.card36.wish2,
    wish3: config.card36.wish3,
    wish4: config.card36.wish4,
    revealSubtitle: config.card36.revealSubtitle,
    showLanguageToggle: true,
    cometDuration: config.card36.cometDuration,
    fireworkIntensity: config.card36.fireworkIntensity,
    secondaryBursts: config.card36.secondaryBursts,
    starDensity: 1.0,
    fireworkPalette: config.card36.fireworkPalette,
    roomBgColor: '#220d15',
    nightSkyColor: '#050817',
    tagPaperColor: '#f3ead7',
    ribbonColor: '#f1b5af',
    textColor: '#f7ecef',
  };
  const card2: Card2SyncedConfig = {
    wishes: parseWishesList(config.card2.wishesText.trim() || config.floatingWishes),
    photos: syncedPhotos,
    textCount: config.card2.textCount,
    photoCount: config.card2.photoCount,
    heartCount: config.card2.heartCount,
    cloudWidth: 6.8,
    cloudHeight: 7.2,
    cloudDepth: 5.6,
    rotationSpeed: config.card2.rotationSpeed,
    textColor: config.card2.textColor,
    glowIntensity: 1.0,
    glowEnabled: true,
    glowSpread: 0.5,
    glowColor: isOriginalTheme ? config.card2.glowColor : effectiveGlow,
    textScaleFactor: 1.15,
    photoScaleFactor: 0.72,
    heartColor: config.card2.heartColor,
    heartScaleFactor: 1.0,
    heartRoughness: 0.35,
    heartSpinSpeed: 1.0,
    heartFloatAmp: 0.14,
    driftEnabled: true,
    globalSpeedMultiplier: 1.0,
    textDriftEnabled: true,
    textDriftSpeed: config.card2.driftSpeed,
    photoDriftEnabled: true,
    photoDriftSpeed: config.card2.driftSpeed,
    heartDriftEnabled: true,
    heartDriftSpeed: config.card2.driftSpeed,
    seed: config.seed,
    showIntro: config.card2.showIntro,
  };
  const isC12Light = config.card12.backgroundMode === 'light';
  const card12: Card12SyncedConfig = {
    occasionTheme: config.card12.occasionTheme,
    backgroundMode: config.card12.backgroundMode,
    headline: config.card12.headline.trim() || 'Thanks for watching',
    subheadline: config.card12.subheadline.trim() || `${config.headline} — ${config.subtitle}`,
    showCenterpiece: true,
    heartText: config.card12.heartText.trim() || config.recipientName,
    itemCount: 100,
    speed: config.card12.speed,
    heartScale: config.card12.heartScale,
    depth3D: 0,
    textColor: isC12Light ? '#B84A7A' : '#E9C5D0',
    glowColor: isC12Light ? '#F3B8CF' : (isOriginalTheme ? '#D4A5B8' : effectiveGlow),
    glowIntensity: isC12Light ? 0.2 : 0.45,
    secondaryColor: isC12Light ? '#D68A4A' : '#E2C992',
    useAlternatingColors: false,
    backgroundAccentIntensity: 0.85,
    particleDensity: 0.9,
    autoRotate: config.card12.autoRotate,
    autoRotateSpeed: 0.8,
    tiltAngleDeg: -30,
    fontSize: 0.95,
  };

  return {
    syncedPhotos,
    card3,
    card41,
    card60,
    card36,
    card2,
    card12,
  };
}
