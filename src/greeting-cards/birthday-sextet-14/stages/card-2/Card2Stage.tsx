import React, { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CardCanvasBoundary, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card2SyncedConfig } from '../../config';
import { LoveUniverse01 } from './LoveUniverse01';
import { LoveUniverseIntroButton } from './LoveUniverseIntroButton';
import './loveUniverse.css';

export interface Card2StageProps {
  config: Card2SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card2Stage: React.FC<Card2StageProps> = ({ config, runtime, emit }) => {
  const [isOpened, setIsOpened] = useState<boolean>(() => !config.showIntro);

  useEffect(() => {
    setIsOpened(!config.showIntro);
  }, [runtime.runId, config.showIntro]);

  const handleOpen = () => {
    setIsOpened(true);
    emit({ type: 'reveal', runId: runtime.runId, stageId: 'card-2' });
    emit({ type: 'complete', runId: runtime.runId, stageId: 'card-2' });
  };

  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div className="c2-stage-root">
      <CardCanvasBoundary fallbackTitle="Card 2 — Vũ Trụ Lời Chúc & Ảnh 3D">
        <Canvas
          camera={{ position: [0, 0, 9.2], fov: 45 }}
          dpr={dpr}
          gl={{ alpha: true, antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <LoveUniverse01
              config={{ universe: config }}
              wishes={config.wishes}
              photoUrls={config.photos.length > 0 ? config.photos : undefined}
              textCount={config.textCount}
              photoCount={config.photoCount}
              heartCount={config.heartCount}
              rotationSpeed={config.rotationSpeed}
              textColor={config.textColor}
              glowIntensity={config.glowIntensity}
              heartColor={config.heartColor}
              seed={config.seed}
              showIntro={config.showIntro}
              isOpened={isOpened}
              paused={runtime.isPaused || !runtime.isVisible}
              quality={runtime.quality === 'low' ? 'low' : 'high'}
            />
          </Suspense>

          <OrbitControls
            enablePan={false}
            enableDamping
            dampingFactor={0.05}
            minDistance={3.5}
            maxDistance={24.0}
            makeDefault
          />
        </Canvas>
      </CardCanvasBoundary>

      {config.showIntro && !isOpened && <LoveUniverseIntroButton onOpen={handleOpen} />}
    </div>
  );
};

export default Card2Stage;
