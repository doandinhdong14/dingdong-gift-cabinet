import React from 'react';
import { defaults, type UnifiedCardConfig } from './config';

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  activeStage?: string;
  onStageChange?: (stageId: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config,
  className = '',
  style,
}) => {
  const merged = { ...defaults, ...config };
  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '420px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        color: '#f8fafc',
        padding: '24px',
        textAlign: 'center',
        ...style,
      }}
    >
      <h2 style={{ margin: '0 0 8px', color: merged.accentColor }}>{merged.headline}</h2>
      <p style={{ margin: '0 0 12px', opacity: 0.85 }}>{merged.subtitle}</p>
      <p style={{ maxWidth: '480px', lineHeight: 1.6 }}>{merged.letterMessage}</p>
    </div>
  );
};

export default GreetingCard;
