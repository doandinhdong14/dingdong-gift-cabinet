import { defaults, type UnifiedCardConfig } from './config';

export interface CardPreset {
  id: string;
  name: string;
  description?: string;
  config: UnifiedCardConfig;
  isDefault?: boolean;
}

export const presets: CardPreset[] = [
  {
    id: 'default',
    name: 'Mặc định (__SOURCE_CARDS_LABEL__)',
    description: 'Cấu hình đồng bộ chuẩn cho toàn bộ các Card trong thiệp',
    config: { ...defaults },
    isDefault: true,
  },
];
