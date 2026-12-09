import { createConfigCodec, type ConfigCodec } from '../../effect-sdk';

export interface EffectConfig {
  // Nội dung chính
  headerText: string;
  tapPromptText: string;
  cardCoverTitle: string;
  cardCoverQuote: string;
  insideTitle: string;
  insideMessage: string;

  // Màu sắc & Bầu không khí
  backgroundColorTop: string;
  backgroundColorBottom: string;
  treeGoldColor: string;
  cardCoverColor: string;
  insidePaperColor: string;
  insideInkColor: string;

  // Hiệu ứng & Nhịp độ
  treeDrawDuration: number;
  enableSantaSleigh: boolean;
  enableOrnaments: boolean;
  enableSnow: boolean;
  enableMusicButton: boolean;
  autoOpenCard: boolean;
}

export const defaults: EffectConfig = {
  headerText: 'Merry Christmas',
  tapPromptText: 'Chạm vào đây!',
  cardCoverTitle: 'MERRY CHRISTMAS',
  cardCoverQuote: 'Time to share happiness, love, and joy with everyone',
  insideTitle: 'Merry Christmas',
  insideMessage:
    'Trong đêm Noel này, có một điều anh muốn nói với em...\nEm là món quà đẹp nhất mà cuộc đời trao cho anh. Cảm ơn em đã luôn ở bên anh, khiến mỗi ngày đều đặc biệt. Anh yêu em hơn cả những vì sao lấp lánh trên bầu trời đêm Noel.',

  backgroundColorTop: '#962b22',
  backgroundColorBottom: '#c9543e',
  treeGoldColor: '#fbbf24',
  cardCoverColor: '#dc2626',
  insidePaperColor: '#ede8e0',
  insideInkColor: '#29221e',

  treeDrawDuration: 4.5,
  enableSantaSleigh: true,
  enableOrnaments: true,
  enableSnow: true,
  enableMusicButton: true,
  autoOpenCard: false,
};

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

export const configCodec: ConfigCodec<EffectConfig> = createConfigCodec<EffectConfig>(
  (input: unknown) => {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }

    const obj = input as Record<string, unknown>;

    const data: EffectConfig = {
      headerText:
        typeof obj.headerText === 'string' && obj.headerText.trim().length > 0
          ? obj.headerText.slice(0, 40)
          : defaults.headerText,
      tapPromptText:
        typeof obj.tapPromptText === 'string' && obj.tapPromptText.trim().length > 0
          ? obj.tapPromptText.slice(0, 40)
          : defaults.tapPromptText,
      cardCoverTitle:
        typeof obj.cardCoverTitle === 'string' && obj.cardCoverTitle.trim().length > 0
          ? obj.cardCoverTitle.slice(0, 40)
          : defaults.cardCoverTitle,
      cardCoverQuote:
        typeof obj.cardCoverQuote === 'string'
          ? obj.cardCoverQuote.slice(0, 120)
          : defaults.cardCoverQuote,
      insideTitle:
        typeof obj.insideTitle === 'string' && obj.insideTitle.trim().length > 0
          ? obj.insideTitle.slice(0, 50)
          : defaults.insideTitle,
      insideMessage:
        typeof obj.insideMessage === 'string' && obj.insideMessage.trim().length > 0
          ? obj.insideMessage.slice(0, 700)
          : defaults.insideMessage,

      backgroundColorTop: isValidHexColor(obj.backgroundColorTop)
        ? (obj.backgroundColorTop as string)
        : defaults.backgroundColorTop,
      backgroundColorBottom: isValidHexColor(obj.backgroundColorBottom)
        ? (obj.backgroundColorBottom as string)
        : defaults.backgroundColorBottom,
      treeGoldColor: isValidHexColor(obj.treeGoldColor)
        ? (obj.treeGoldColor as string)
        : defaults.treeGoldColor,
      cardCoverColor: isValidHexColor(obj.cardCoverColor)
        ? (obj.cardCoverColor as string)
        : defaults.cardCoverColor,
      insidePaperColor: isValidHexColor(obj.insidePaperColor)
        ? (obj.insidePaperColor as string)
        : defaults.insidePaperColor,
      insideInkColor: isValidHexColor(obj.insideInkColor)
        ? (obj.insideInkColor as string)
        : defaults.insideInkColor,

      treeDrawDuration: clampNumber(obj.treeDrawDuration, 2.0, 8.0, defaults.treeDrawDuration),
      enableSantaSleigh:
        typeof obj.enableSantaSleigh === 'boolean'
          ? obj.enableSantaSleigh
          : defaults.enableSantaSleigh,
      enableOrnaments:
        typeof obj.enableOrnaments === 'boolean' ? obj.enableOrnaments : defaults.enableOrnaments,
      enableSnow: typeof obj.enableSnow === 'boolean' ? obj.enableSnow : defaults.enableSnow,
      enableMusicButton:
        typeof obj.enableMusicButton === 'boolean'
          ? obj.enableMusicButton
          : defaults.enableMusicButton,
      autoOpenCard:
        typeof obj.autoOpenCard === 'boolean' ? obj.autoOpenCard : defaults.autoOpenCard,
    };

    return {
      success: true,
      data,
    };
  },
  (_fromVersion: number, value: unknown) => value as EffectConfig
);
