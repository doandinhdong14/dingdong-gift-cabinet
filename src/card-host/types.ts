import type { ComponentType, CSSProperties } from 'react';
import type { EffectControlDefinition } from '../effect-sdk/types';

export interface GreetingCardManifest {
  manifestVersion: number;
  id: string;
  name: string;
  version: string;
  configVersion: number;
  sourceCards: string[];
  photoCards?: string[];
  description: string;
  tags: string[];
  status: 'draft' | 'review' | 'approved' | 'needs-fix';
  thumbnail: string;
  fallback: string;
  portable: boolean;
  peerDependencies?: string[];
  licenses?: string[];
}

export interface GreetingCardStageInfo {
  id: string;
  sourceCard: string;
  label: string;
  title: string;
}

export interface GreetingCardPreset<C = Record<string, unknown>> {
  id: string;
  name: string;
  description?: string;
  config: C;
  isDefault?: boolean;
}

export interface GreetingCardComponentProps<C = Record<string, unknown>> {
  config?: Partial<C>;
  initialStage?: string;
  activeStage?: string;
  onStageChange?: (stageId: string) => void;
  runtimeOverrides?: {
    runId?: string;
    isPaused?: boolean;
    speed?: number;
    quality?: 'low' | 'medium' | 'high';
  };
  className?: string;
  style?: CSSProperties;
}

export interface GreetingCardDefinition<C = Record<string, unknown>> {
  manifest: GreetingCardManifest;
  defaults: C;
  configCodec: {
    parse: (
      input: unknown
    ) => { success: true; data: C } | { success: false; errors: Array<{ path: string; message: string }> };
  };
  controls: Record<string, EffectControlDefinition | undefined>;
  presets: GreetingCardPreset<C>[];
  stages: GreetingCardStageInfo[];
  Component: ComponentType<GreetingCardComponentProps<C>>;
}
