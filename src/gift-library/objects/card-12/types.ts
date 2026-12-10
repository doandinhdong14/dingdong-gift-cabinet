import { Card12Config, Card12OccasionTheme, Card12BackgroundMode } from '../../types';

export type { Card12Config, Card12OccasionTheme, Card12BackgroundMode };

export interface Card12ModeTokens {
  textColor: string;
  secondaryColor: string;
  glowColor: string;
  headlineColor: string;
  subheadlineColor: string;
  ornamentColor: string;
  accentGradient: string;
}

export interface Card12ThemePalette {
  id: Card12OccasionTheme;
  label: string;
  emoji: string;
  description: string;
  defaultHeadline: string;
  defaultSubheadline: string;
  defaultRecipientName: string;
  dark: Card12ModeTokens;
  light: Card12ModeTokens;
}

export const CARD12_THEMES: Record<Card12OccasionTheme, Card12ThemePalette> = {
  christmas: {
    id: 'christmas',
    label: 'Giáng Sinh (Christmas)',
    emoji: '🎄',
    description: 'Đêm tuyết rơi dịu mắt & bông tuyết, kẹo gậy Giáng Sinh nhỏ xinh',
    defaultHeadline: 'Thanks for watching',
    defaultSubheadline: 'Warm Wishes & Merry Christmas',
    defaultRecipientName: 'Minh Anh',
    dark: {
      textColor: '#E5CFA8',
      secondaryColor: '#B9D3CD',
      glowColor: '#C8A97E',
      headlineColor: '#F7EFE2',
      subheadlineColor: 'rgba(229, 207, 168, 0.78)',
      ornamentColor: '#E5CFA8',
      accentGradient: 'linear-gradient(135deg, #0D1E1F 0%, #152D2C 55%, #272016 100%)',
    },
    light: {
      textColor: '#235D5B',
      secondaryColor: '#B84A5E',
      glowColor: '#A7D7D5',
      headlineColor: '#2A3F42',
      subheadlineColor: 'rgba(54, 84, 86, 0.78)',
      ornamentColor: '#B84A5E',
      accentGradient: 'linear-gradient(135deg, #EAF5F4 0%, #F7EFEA 55%, #FCEAE8 100%)',
    },
  },
  birthday: {
    id: 'birthday',
    label: 'Sinh Nhật (Birthday)',
    emoji: '🎂',
    description: 'Đêm tiệc champagne thanh lịch hoặc nền pastel kẹo mút dễ thương',
    defaultHeadline: 'Thanks for watching',
    defaultSubheadline: 'Happy Birthday — Make a Beautiful Wish',
    defaultRecipientName: 'Minh Anh',
    dark: {
      textColor: '#E9C5D0',
      secondaryColor: '#E2C992',
      glowColor: '#D4A5B8',
      headlineColor: '#FAF4F7',
      subheadlineColor: 'rgba(233, 197, 208, 0.78)',
      ornamentColor: '#E9C5D0',
      accentGradient: 'linear-gradient(135deg, #130F21 0%, #211833 55%, #2B1A26 100%)',
    },
    light: {
      textColor: '#B84A7A',
      secondaryColor: '#D68A4A',
      glowColor: '#F3B8CF',
      headlineColor: '#41233D',
      subheadlineColor: 'rgba(92, 48, 84, 0.78)',
      ornamentColor: '#C45C88',
      accentGradient: 'linear-gradient(135deg, #FFF3F8 0%, #F7ECFA 55%, #FFF2E4 100%)',
    },
  },
  valentine: {
    id: 'valentine',
    label: 'Valentine (Lễ Tình Nhân)',
    emoji: '💝',
    description: 'Nền nhung rượu vang lãng mạn hoặc hồng sữa dâu ngọt ngào',
    defaultHeadline: 'Thanks for watching',
    defaultSubheadline: 'Happy Valentine’s Day — Forever Yours',
    defaultRecipientName: 'Minh Anh',
    dark: {
      textColor: '#EA80B0',
      secondaryColor: '#E2A4BA',
      glowColor: '#EA80B0',
      headlineColor: '#FFF5F8',
      subheadlineColor: 'rgba(234, 160, 190, 0.8)',
      ornamentColor: '#EA80B0',
      accentGradient: 'linear-gradient(135deg, #19070F 0%, #2D0C1B 55%, #1D0914 100%)',
    },
    light: {
      textColor: '#C43B6E',
      secondaryColor: '#E07A9A',
      glowColor: '#F6B6CC',
      headlineColor: '#4A182B',
      subheadlineColor: 'rgba(110, 42, 68, 0.78)',
      ornamentColor: '#C43B6E',
      accentGradient: 'linear-gradient(135deg, #FFF3F6 0%, #FCE5EC 55%, #FFF0F3 100%)',
    },
  },
  flirt: {
    id: 'flirt',
    label: 'Tán Tỉnh (Crush / Flirt)',
    emoji: '💘',
    description: 'Dải ngân hà tím khói hoặc mây tím pastel kẹo ngọt đáng yêu',
    defaultHeadline: 'Thanks for watching',
    defaultSubheadline: 'Gửi chút rung động nhỏ đến cậu',
    defaultRecipientName: 'Minh Anh',
    dark: {
      textColor: '#D9A7E6',
      secondaryColor: '#E8B4A6',
      glowColor: '#C58AD4',
      headlineColor: '#FAF3FC',
      subheadlineColor: 'rgba(217, 167, 230, 0.78)',
      ornamentColor: '#D9A7E6',
      accentGradient: 'linear-gradient(135deg, #120D21 0%, #221638 55%, #2B1729 100%)',
    },
    light: {
      textColor: '#8B4DA6',
      secondaryColor: '#D67B7B',
      glowColor: '#DFC2F2',
      headlineColor: '#361E4D',
      subheadlineColor: 'rgba(84, 52, 112, 0.78)',
      ornamentColor: '#9C5CB8',
      accentGradient: 'linear-gradient(135deg, #F8F3FF 0%, #F1E8FC 55%, #FFF0EB 100%)',
    },
  },
};
