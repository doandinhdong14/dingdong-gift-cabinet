import { cardData, type CardThemeId } from './cardData';

export type GreetingCardStageId = 'card-33' | 'card-40' | 'card-63' | 'card-36' | 'card-80' | 'card-12';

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
  return 'birthday';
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
export type LetterRevealStyle = 'glow-flow' | 'sparkle-pen' | 'ink-fade';
export interface Card40SyncedConfig {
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
export type Card63Language = 'vi' | 'en';
export type Card63VisualStyle = 'cosmic-indigo' | 'cloud-daylight' | 'nebula-violet' | 'aurora-mint';
export const CARD63_DEFAULT_COPY = {
  mainTitle: 'Cả vũ trụ nhỏ đang chờ điều ước của cậu...',
  subTitle: 'Nhấn giữ ngọn nến để thổi tắt giữa bầu trời sao ✨',
  extinguishedText: 'Ngọn nến đã tắt... Tỏa sáng như cả vũ trụ nhé!',
};
export interface Card63SyncedConfig {
  recipientName: string;
  age: number;
  universePhrase: string;
  language: Card63Language;
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  showLanguageToggle: boolean;
  visualStyle: Card63VisualStyle;
  matchDuration: number;
  holdDuration: number;
  autoLightMatch: boolean;
  showBunting: boolean;
  showSparkles: boolean;
  showCosmicOrbits: boolean;
  burstOnExtinguish: boolean;
  autoRotateSpeed: number;
  glowIntensity: number;
  backgroundColor: string;
  skyBlueColor: string;
  creamBottomColor: string;
  sunCenterColor: string;
  planetColor: string;
  pipedTextColor: string;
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
export interface Card80SyncedConfig {
  wishesText: string;
  textCount: number;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;
  photos: string[];
  photoCount: number;
  photoScale: number;
  polaroidFrameColor: string;
  polaroidHeartColor: string;
  heartCount: number;
  heartColor: string;
  heartScale: number;
  heartSpinSpeed: number;
  starCount: number;
  skyColor: string;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  showHoldPrompt: boolean;
  holdPromptText: string;
  gatheredText: string;
  holdDuration: number;
  seed: number;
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
  card33: {
    theme: Card33ThemeId;
    occasion: Card33OccasionMode;
    chapterLabel: string;
    targetDay: number;
    monthLabel: string;
    headlineText: string;
    subWishText: string;
    fontStyle: Card33FontStyle;
    spinDuration: number;
    showMotifArt: boolean;
    showSparkles: boolean;
  };
  card40: {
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
  card63: {
    recipientName: string;
    age: number;
    universePhrase: string;
    language: Card63Language;
    mainTitle: string;
    subTitle: string;
    extinguishedText: string;
    visualStyle: Card63VisualStyle;
    autoLightMatch: boolean;
    holdDuration: number;
    showBunting: boolean;
    showSparkles: boolean;
    showCosmicOrbits: boolean;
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
  card80: {
    wishesText: string;
    textCount: number;
    photoCount: number;
    photoScale: number;
    heartCount: number;
    textColor: string;
    glowColor: string;
    polaroidFrameColor: string;
    polaroidHeartColor: string;
    heartColor: string;
    skyColor: string;
    driftSpeed: number;
    cloudSpinSpeed: number;
    holdPromptText: string;
    holdDuration: number;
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
  'birthday-original': { id: 'birthday-original', name: 'Nguyên Bản Từng Card', accentDefault: '#e29d62', glowDefault: '#ff69b4' },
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
  initialStage: 'card-33',
  showStageNavigation: true,
  seed: 126,
  card33: {
    theme: 'romantic-pink',
    occasion: 'birthday',
    chapterLabel: 'MỞ ĐẦU',
    targetDay: 17,
    monthLabel: 'Tháng 7',
    headlineText: '',
    subWishText: '',
    fontStyle: 'calligraphy',
    spinDuration: 2.2,
    showMotifArt: true,
    showSparkles: true,
  },
  card40: {
    greetingTitle: '',
    letterMessage: '',
    signatureText: '',
    revealSpeed: 16,
    revealStyle: 'glow-flow',
    fontSize: 15,
    particlesEnabled: true,
    tiltEnabled: true,
    soundEnabled: true,
  },
  card63: {
    recipientName: '',
    age: 0,
    universePhrase: 'my universe',
    language: 'vi',
    mainTitle: CARD63_DEFAULT_COPY.mainTitle,
    subTitle: CARD63_DEFAULT_COPY.subTitle,
    extinguishedText: CARD63_DEFAULT_COPY.extinguishedText,
    visualStyle: 'cosmic-indigo',
    autoLightMatch: true,
    holdDuration: 2.3,
    showBunting: true,
    showSparkles: true,
    showCosmicOrbits: true,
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
  card80: {
    wishesText: '',
    textCount: 110,
    photoCount: 12,
    photoScale: 0.92,
    heartCount: 32,
    textColor: '#FFF7FB',
    glowColor: '#FF69B4',
    polaroidFrameColor: '#FAF6F2',
    polaroidHeartColor: '#E0638D',
    heartColor: '#FF2E08',
    skyColor: '#020003',
    driftSpeed: 1.85,
    cloudSpinSpeed: 0,
    holdPromptText: 'chạm & giữ để gom yêu thương',
    holdDuration: 1.8,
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
  const valid: GreetingCardStageId[] = ['card-33', 'card-40', 'card-63', 'card-36', 'card-80', 'card-12'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}
function parseRevealStyle(val: unknown): LetterRevealStyle {
  if (val === 'glow-flow' || val === 'sparkle-pen' || val === 'ink-fade') return val;
  return defaults.card40.revealStyle;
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
    const c33 = (obj.card33 && typeof obj.card33 === 'object' ? obj.card33 : {}) as Record<string, unknown>;
    const cLetter = (obj.card40 && typeof obj.card40 === 'object' ? obj.card40 : {}) as Record<string, unknown>;
    const c63 = (obj.card63 && typeof obj.card63 === 'object' ? obj.card63 : {}) as Record<string, unknown>;
    const c36 = (obj.card36 && typeof obj.card36 === 'object' ? obj.card36 : {}) as Record<string, unknown>;
    const c80 = (obj.card80 && typeof obj.card80 === 'object' ? obj.card80 : {}) as Record<string, unknown>;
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
      card33: {
        theme: c33.theme === 'cute-white' || c33.theme === 'galaxy-dark' || c33.theme === 'romantic-pink' || c33.theme === 'dreamy-purple' ? c33.theme : defaults.card33.theme,
        occasion: c33.occasion === 'auto' || c33.occasion === 'birthday' || c33.occasion === 'christmas' || c33.occasion === 'new-year' || c33.occasion === 'valentine' || c33.occasion === 'celebration' ? c33.occasion : defaults.card33.occasion,
        chapterLabel: typeof c33.chapterLabel === 'string' ? c33.chapterLabel.trim().slice(0, 28) : defaults.card33.chapterLabel,
        targetDay: Math.round(clampNumber(c33.targetDay, 1, 31, defaults.card33.targetDay)),
        monthLabel: cleanText(c33.monthLabel, defaults.card33.monthLabel, 28),
        headlineText: typeof c33.headlineText === 'string' ? c33.headlineText.slice(0, 48) : defaults.card33.headlineText,
        subWishText: typeof c33.subWishText === 'string' ? c33.subWishText.slice(0, 140) : defaults.card33.subWishText,
        fontStyle: c33.fontStyle === 'calligraphy' || c33.fontStyle === 'script' || c33.fontStyle === 'royal-serif' || c33.fontStyle === 'charm' ? c33.fontStyle : defaults.card33.fontStyle,
        spinDuration: clampNumber(c33.spinDuration, 1.0, 4.5, defaults.card33.spinDuration),
        showMotifArt: typeof c33.showMotifArt === 'boolean' ? c33.showMotifArt : defaults.card33.showMotifArt,
        showSparkles: typeof c33.showSparkles === 'boolean' ? c33.showSparkles : defaults.card33.showSparkles,
      },
      card40: {
        greetingTitle: typeof cLetter.greetingTitle === 'string' ? cLetter.greetingTitle.slice(0, 60) : defaults.card40.greetingTitle,
        letterMessage: typeof cLetter.letterMessage === 'string' ? cLetter.letterMessage.slice(0, 600) : defaults.card40.letterMessage,
        signatureText: typeof cLetter.signatureText === 'string' ? cLetter.signatureText.slice(0, 60) : defaults.card40.signatureText,
        revealSpeed: Math.round(clampNumber(cLetter.revealSpeed, 6, 50, defaults.card40.revealSpeed)),
        revealStyle: parseRevealStyle(cLetter.revealStyle),
        fontSize: Math.round(clampNumber(cLetter.fontSize, 12, 22, defaults.card40.fontSize)),
        particlesEnabled: typeof cLetter.particlesEnabled === 'boolean' ? cLetter.particlesEnabled : defaults.card40.particlesEnabled,
        tiltEnabled: typeof cLetter.tiltEnabled === 'boolean' ? cLetter.tiltEnabled : defaults.card40.tiltEnabled,
        soundEnabled: typeof cLetter.soundEnabled === 'boolean' ? cLetter.soundEnabled : defaults.card40.soundEnabled,
      },
      card63: {
        recipientName: typeof c63.recipientName === 'string' ? c63.recipientName.slice(0, 32) : defaults.card63.recipientName,
        age: typeof c63.age === 'number' && Number.isFinite(c63.age) ? Math.max(0, Math.min(120, Math.round(c63.age))) : defaults.card63.age,
        universePhrase: cleanText(c63.universePhrase, defaults.card63.universePhrase, 40),
        language: c63.language === 'en' || c63.language === 'vi' ? c63.language : defaults.card63.language,
        mainTitle: cleanText(c63.mainTitle, defaults.card63.mainTitle, 90),
        subTitle: cleanText(c63.subTitle, defaults.card63.subTitle, 110),
        extinguishedText: cleanText(c63.extinguishedText, defaults.card63.extinguishedText, 90),
        visualStyle: c63.visualStyle === 'cosmic-indigo' || c63.visualStyle === 'cloud-daylight' || c63.visualStyle === 'nebula-violet' || c63.visualStyle === 'aurora-mint' ? c63.visualStyle : defaults.card63.visualStyle,
        autoLightMatch: typeof c63.autoLightMatch === 'boolean' ? c63.autoLightMatch : defaults.card63.autoLightMatch,
        holdDuration: clampNumber(c63.holdDuration, 0.8, 5.0, defaults.card63.holdDuration),
        showBunting: typeof c63.showBunting === 'boolean' ? c63.showBunting : defaults.card63.showBunting,
        showSparkles: typeof c63.showSparkles === 'boolean' ? c63.showSparkles : defaults.card63.showSparkles,
        showCosmicOrbits: typeof c63.showCosmicOrbits === 'boolean' ? c63.showCosmicOrbits : defaults.card63.showCosmicOrbits,
        burstOnExtinguish: typeof c63.burstOnExtinguish === 'boolean' ? c63.burstOnExtinguish : defaults.card63.burstOnExtinguish,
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
      card80: {
        wishesText: typeof c80.wishesText === 'string' ? c80.wishesText.slice(0, 2400) : defaults.card80.wishesText,
        textCount: Math.round(clampNumber(c80.textCount, 30, 200, defaults.card80.textCount)),
        photoCount: Math.round(clampNumber(c80.photoCount, 0, 32, defaults.card80.photoCount)),
        photoScale: clampNumber(c80.photoScale, 0.4, 1.8, defaults.card80.photoScale),
        heartCount: Math.round(clampNumber(c80.heartCount, 0, 80, defaults.card80.heartCount)),
        textColor: isValidHexColor(c80.textColor) ? (c80.textColor as string) : defaults.card80.textColor,
        glowColor: isValidHexColor(c80.glowColor) ? (c80.glowColor as string) : defaults.card80.glowColor,
        polaroidFrameColor: isValidHexColor(c80.polaroidFrameColor) ? (c80.polaroidFrameColor as string) : defaults.card80.polaroidFrameColor,
        polaroidHeartColor: isValidHexColor(c80.polaroidHeartColor) ? (c80.polaroidHeartColor as string) : defaults.card80.polaroidHeartColor,
        heartColor: isValidHexColor(c80.heartColor) ? (c80.heartColor as string) : defaults.card80.heartColor,
        skyColor: isValidHexColor(c80.skyColor) ? (c80.skyColor as string) : defaults.card80.skyColor,
        driftSpeed: clampNumber(c80.driftSpeed, 0, 4.0, defaults.card80.driftSpeed),
        cloudSpinSpeed: clampNumber(c80.cloudSpinSpeed, -10, 10, defaults.card80.cloudSpinSpeed),
        holdPromptText: cleanText(c80.holdPromptText, defaults.card80.holdPromptText, 80),
        holdDuration: clampNumber(c80.holdDuration, 0.5, 4.0, defaults.card80.holdDuration),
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
  card33: Card33SyncedConfig;
  card40: Card40SyncedConfig;
  card63: Card63SyncedConfig;
  card36: Card36SyncedConfig;
  card80: Card80SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['birthday-original'];
  const isOriginalTheme = config.theme === 'birthday-original';
  const effectiveAccent = isOriginalTheme ? config.accentColor : palette.accentDefault;
  const effectiveGlow = isOriginalTheme ? config.glowColor : palette.glowDefault;
  const syncedPhotos = config.photos.map((u) => sanitizeMediaUrl(u)).filter((u) => u.length > 0);

  const card33: Card33SyncedConfig = {
    theme: config.card33.theme,
    chapterLabel: config.card33.chapterLabel,
    targetDay: config.card33.targetDay,
    monthLabel: config.card33.monthLabel,
    occasion: config.card33.occasion,
    headlineText: config.card33.headlineText.trim() || config.headline,
    subWishText: config.card33.subWishText.trim(),
    fontStyle: config.card33.fontStyle,
    useCustomColors: false,
    backdropHighlightColor: '#1b1e4d',
    backdropColor: '#050612',
    spotlightColor: '#d9a44e',
    goldColor: '#f6dc96',
    accentColor: effectiveAccent,
    mutedNumeralColor: '#a8b3d6',
    autoStart: true,
    spinDuration: config.card33.spinDuration,
    spinSteps: 16,
    glowStrength: 0.5,
    showMotifArt: config.card33.showMotifArt,
    showSparkles: config.card33.showSparkles,
    sparkleCount: 10,
    seed: config.seed,
  };
  const card40: Card40SyncedConfig = {
    greetingTitle: config.card40.greetingTitle.trim() || config.greetingTitle,
    letterMessage: config.card40.letterMessage.trim() || config.letterMessage,
    signatureText: config.card40.signatureText.trim() || config.senderName,
    revealSpeed: config.card40.revealSpeed,
    revealStyle: config.card40.revealStyle,
    fontSize: config.card40.fontSize,
    inkColor: '#3a271b',
    titleColor: '#5c3d28',
    accentColor: isOriginalTheme ? '#e29d62' : effectiveAccent,
    backdropColor: '#251812',
    particlesEnabled: config.card40.particlesEnabled,
    tiltEnabled: config.card40.tiltEnabled,
    soundEnabled: config.soundEnabled && config.card40.soundEnabled,
  };
  const card63: Card63SyncedConfig = {
    recipientName: config.card63.recipientName.trim() || config.recipientName,
    age: config.card63.age > 0 ? config.card63.age : config.age,
    universePhrase: config.card63.universePhrase,
    language: config.card63.language,
    mainTitle: config.card63.mainTitle,
    subTitle: config.card63.subTitle,
    extinguishedText: config.card63.extinguishedText,
    showLanguageToggle: true,
    visualStyle: config.card63.visualStyle,
    matchDuration: 1.35,
    holdDuration: config.card63.holdDuration,
    autoLightMatch: config.card63.autoLightMatch,
    showBunting: config.card63.showBunting,
    showSparkles: config.card63.showSparkles,
    showCosmicOrbits: config.card63.showCosmicOrbits,
    burstOnExtinguish: config.card63.burstOnExtinguish,
    autoRotateSpeed: 0.24,
    glowIntensity: 1.3,
    backgroundColor: '#0b1024',
    skyBlueColor: '#a8d0e2',
    creamBottomColor: '#f1efe9',
    sunCenterColor: '#f5ecc1',
    planetColor: '#7a6894',
    pipedTextColor: '#368ab0',
    goldAccentColor: '#f0cc75',
    flameColor: '#ffaa38',
    textColor: '#f2f6ff',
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
  const card80: Card80SyncedConfig = {
    wishesText: config.card80.wishesText.trim() || config.floatingWishes,
    textCount: config.card80.textCount,
    textColor: config.card80.textColor,
    glowEnabled: true,
    glowColor: isOriginalTheme ? config.card80.glowColor : effectiveGlow,
    glowIntensity: 0.95,
    glowSpread: 0.52,
    textScale: 0.92,
    photos: syncedPhotos,
    photoCount: config.card80.photoCount,
    photoScale: config.card80.photoScale,
    polaroidFrameColor: config.card80.polaroidFrameColor,
    polaroidHeartColor: config.card80.polaroidHeartColor,
    heartCount: config.card80.heartCount,
    heartColor: config.card80.heartColor,
    heartScale: 1.0,
    heartSpinSpeed: 1.15,
    starCount: 2400,
    skyColor: config.card80.skyColor,
    driftEnabled: true,
    driftSpeed: config.card80.driftSpeed,
    cloudSpinSpeed: config.card80.cloudSpinSpeed,
    showHoldPrompt: true,
    holdPromptText: config.card80.holdPromptText,
    gatheredText: 'đã gom trọn yêu thương • chạm để bung tỏa',
    holdDuration: config.card80.holdDuration,
    seed: config.seed,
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
    card33,
    card40,
    card63,
    card36,
    card80,
    card12,
  };
}
