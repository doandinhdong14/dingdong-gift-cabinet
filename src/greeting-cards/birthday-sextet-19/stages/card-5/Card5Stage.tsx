import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { CardCanvasBoundary, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card5SyncedConfig } from '../../config';
import { Card5BgScene } from './Card5BgScene';
import { Card5Overlay } from './Card5Overlay';
import { CARD5_DEFAULT_SAMPLE_URLS } from './samplePhotos';

export interface Card5StageProps {
  config: Card5SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const DEFAULT_SLOT_META = [
  { cropX: 50, cropY: 45, customRotation: -8, customScale: 1.0 },
  { cropX: 50, cropY: 40, customRotation: 2, customScale: 1.05 },
  { cropX: 50, cropY: 45, customRotation: 8, customScale: 1.0 },
  { cropX: 50, cropY: 45, customRotation: -13, customScale: 0.98 },
  { cropX: 50, cropY: 40, customRotation: 0, customScale: 1.08 },
  { cropX: 50, cropY: 45, customRotation: 11, customScale: 0.98 },
];

export const Card5Stage: React.FC<Card5StageProps> = ({ config, runtime, emit }) => {
  const resolvedConfig = useMemo<Card5SyncedConfig>(() => {
    if (config.photos && config.photos.length > 0) {
      return config;
    }
    return {
      ...config,
      photos: CARD5_DEFAULT_SAMPLE_URLS.map((url, idx) => ({
        id: `photo-${idx + 1}`,
        url,
        ...DEFAULT_SLOT_META[idx],
      })),
    };
  }, [config]);

  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#020204' }}>
      <CardCanvasBoundary fallbackTitle="Card 5 — Bó Hoa Kỷ Niệm">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 45 }}
          dpr={dpr}
          gl={{ antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.8} color="#ffffff" />
            <directionalLight position={[0, 3, 4]} intensity={1.0} color="#ffffff" />
            <Card5BgScene config={resolvedConfig} runtime={runtime} />
          </Suspense>
        </Canvas>
      </CardCanvasBoundary>

      <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
        <Card5Overlay config={resolvedConfig} runtime={runtime} emit={emit} />
      </div>
    </div>
  );
};

export default Card5Stage;
