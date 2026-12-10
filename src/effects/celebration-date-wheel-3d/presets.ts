import type { Preset } from '../../effect-sdk';
import { defaults, type EffectConfig } from './config';
import { CARD_THEMES, type CardThemeId } from './themes';

function themeColors(themeId: CardThemeId) {
  const t = CARD_THEMES[themeId];
  return {
    theme: themeId,
    useCustomColors: false,
    backdropHighlightColor: t.backdropHighlightColor,
    backdropColor: t.backdropColor,
    spotlightColor: t.spotlightColor,
    goldColor: t.goldColor,
    accentColor: t.accentColor,
    mutedNumeralColor: t.mutedNumeralColor,
  };
}

export const presets: Preset<EffectConfig>[] = [
  {
    id: 'default',
    name: 'Mở Đầu Đen Ngân Hà — Sinh Nhật',
    description:
      'Phong cách Đen Ngân Hà huyền ảo với tinh vân, sao băng, khung kính thiên văn và vòng quay ngày 17 Tháng 7.',
    config: { ...defaults },
    isDefault: true,
  },
  {
    id: 'cute-white-birthday',
    name: 'Trắng Dễ Thương — Happy Birthday',
    description:
      'Nền trắng sữa pastel bồng bềnh mây nhỏ, sticker dễ thương và chữ viết tay rạng rỡ cho ngày 17 Tháng 7.',
    config: {
      ...defaults,
      ...themeColors('cute-white'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 17,
      monthLabel: 'Tháng 7',
      occasion: 'birthday',
      headlineText: 'Happy Birthday',
      subWishText: 'Mở đầu tuổi mới thật nhiều niềm vui và điều ngọt ngào',
      fontStyle: 'script',
    },
  },
  {
    id: 'romantic-pink-valentine',
    name: 'Hồng Lãng Mạn — Happy Valentine',
    description:
      'Nền hồng lụa phấn kết hợp cánh hoa bay, khung thiệp hồng vàng và đôi trái tim ngày 14 Tháng 2.',
    config: {
      ...defaults,
      ...themeColors('romantic-pink'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 14,
      monthLabel: 'Tháng 2',
      occasion: 'valentine',
      headlineText: 'Happy Valentine',
      subWishText: 'Khoảnh khắc mở đầu cho câu chuyện yêu thương của chúng mình',
      fontStyle: 'charm',
    },
  },
  {
    id: 'dreamy-purple-birthday',
    name: 'Tím Mộng Mơ — Chúc Mừng Sinh Nhật',
    description:
      'Nền tím cực quang mộng mơ, đom đóm ánh trăng và chữ thư pháp tiếng Việt mềm mại cho ngày 20 Tháng 10.',
    config: {
      ...defaults,
      ...themeColors('dreamy-purple'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 20,
      monthLabel: 'Tháng 10',
      occasion: 'birthday',
      headlineText: 'Chúc Mừng Sinh Nhật',
      subWishText: 'Chúc bạn một năm mới rực rỡ tựa bầu trời đầy sao',
      fontStyle: 'calligraphy',
    },
  },
  {
    id: 'cute-white-christmas',
    name: 'Trắng Dễ Thương — Merry Christmas',
    description:
      'Thiệp Giáng Sinh nền trắng tuyết đáng yêu, cây thông nét mảnh và ngày 25 Tháng 12 ấm áp.',
    config: {
      ...defaults,
      ...themeColors('cute-white'),
      chapterLabel: 'MỞ ĐẦU MÙA LỄ',
      targetDay: 25,
      monthLabel: 'Tháng 12',
      occasion: 'christmas',
      headlineText: 'Merry Christmas',
      subWishText: 'Giáng sinh an lành và tràn ngập tiếng cười',
      fontStyle: 'calligraphy',
    },
  },
  {
    id: 'galaxy-dark-christmas',
    name: 'Đen Ngân Hà — Giáng Sinh An Lành',
    description:
      'Đêm Giáng Sinh giữa ngân hà lấp lánh, khung vàng kim sang trọng khóa ngày 25 December.',
    config: {
      ...defaults,
      ...themeColors('galaxy-dark'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 25,
      monthLabel: 'December',
      occasion: 'christmas',
      headlineText: 'Giáng Sinh An Lành',
      subWishText: '',
      fontStyle: 'script',
    },
  },
  {
    id: 'galaxy-dark-new-year',
    name: 'Đen Ngân Hà — Happy New Year',
    description:
      'Nền đêm ngân hà tĩnh lặng đón giao thừa, chữ cổ điển thanh lịch Happy New Year và ngày 1 Tháng 1.',
    config: {
      ...defaults,
      ...themeColors('galaxy-dark'),
      chapterLabel: 'MỞ ĐẦU NĂM MỚI',
      targetDay: 1,
      monthLabel: 'Tháng 1',
      occasion: 'new-year',
      headlineText: 'Happy New Year',
      subWishText: 'Khởi đầu một năm mới bình an và rực sáng',
      fontStyle: 'royal-serif',
    },
  },
  {
    id: 'dreamy-purple-new-year',
    name: 'Tím Mộng Mơ — Chúc Mừng Năm Mới',
    description:
      'Ánh tím cực quang huyền diệu cùng pháo sao lấp lánh mở màn ngày 1 Tháng 1.',
    config: {
      ...defaults,
      ...themeColors('dreamy-purple'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 1,
      monthLabel: 'Tháng 1',
      occasion: 'new-year',
      headlineText: 'Chúc Mừng Năm Mới',
      subWishText: '',
      fontStyle: 'calligraphy',
    },
  },
  {
    id: 'romantic-pink-birthday',
    name: 'Hồng Lãng Mạn — Sinh Nhật Ngọt Ngào',
    description:
      'Khung thiệp hồng phấn lãng mạn dành cho sinh nhật hoặc ngày kỷ niệm đặc biệt.',
    config: {
      ...defaults,
      ...themeColors('romantic-pink'),
      chapterLabel: 'MỞ ĐẦU',
      targetDay: 17,
      monthLabel: 'Tháng 7',
      occasion: 'birthday',
      headlineText: 'Happy Birthday',
      subWishText: '',
      fontStyle: 'calligraphy',
    },
  },
];
