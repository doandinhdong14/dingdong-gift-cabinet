import React, { useCallback, useEffect, useRef, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card26SyncedConfig } from '../../config';
import { FestiveFrameLayer } from './components/FestiveFrameLayer';
import { IntroSequenceStage, type StoryPhase } from './components/IntroSequenceStage';
import { CrimsonWishUniverse } from './components/CrimsonWishUniverse';

interface Card26InnerProps {
  config: Card26SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const Card26InnerScene: React.FC<Card26InnerProps> = ({ config, runtime, emit }) => {
  const [phase, setPhase] = useState<StoryPhase>(() => (config.autoStart ? 'playing' : 'idle'));
  const storyTimeRef = useRef(0);
  const completedRunRef = useRef<string | null>(null);
  const prevRunIdRef = useRef(runtime.runId);

  useEffect(() => {
    if (runtime.runId !== prevRunIdRef.current) {
      prevRunIdRef.current = runtime.runId;
      storyTimeRef.current = 0;
      completedRunRef.current = null;
      setPhase('playing');
    }
  }, [runtime.runId]);

  useEffect(() => {
    if (config.autoStart && phase === 'idle') {
      storyTimeRef.current = 0;
      completedRunRef.current = null;
      setPhase('playing');
    }
  }, [config.autoStart, phase]);

  const handleStartClick = useCallback(() => {
    if (phase !== 'idle') return;
    storyTimeRef.current = 0;
    completedRunRef.current = null;
    setPhase('playing');
    emit({ type: 'interaction', name: 'start-click', stageId: 'card-26' });
  }, [phase, emit]);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (phase !== 'playing') return;

    storyTimeRef.current += deltaSeconds;
    const universeReadyAt = 17.2 / config.introSpeed;

    if (storyTimeRef.current >= universeReadyAt) {
      if (completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId, stageId: 'card-26' });
      }
      setPhase('universe');
    }
  });

  return (
    <group>
      <FestiveFrameLayer
        runtime={runtime}
        showFrame={config.showFestiveFrame}
        backdropColor={config.backdropColor}
        backdropHighlightColor={config.backdropHighlightColor}
      />

      <IntroSequenceStage
        runtime={runtime}
        phase={phase}
        storyTimeRef={storyTimeRef}
        startLabel={config.startLabel}
        dotWordOne={config.dotWordOne}
        dotWordTwo={config.dotWordTwo}
        treeGoldColor={config.treeGoldColor}
        introSpeed={config.introSpeed}
        onStartClick={handleStartClick}
      />

      <CrimsonWishUniverse
        runtime={runtime}
        config={config}
        phase={phase}
        storyTimeRef={storyTimeRef}
      />
    </group>
  );
};

export interface Card26StageProps {
  config: Card26SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card26Stage: React.FC<Card26StageProps> = ({ config, runtime, emit }) => {
  return (
    <CardCanvasBoundary fallbackTitle="Vũ trụ Đỏ Nhung 3D (Card 26) cần trình duyệt hỗ trợ WebGL">
      <div style={{ width: '100%', height: '100%', background: config.backdropColor }}>
        <Canvas
          camera={{ position: [0, 0.15, 11.4], fov: 50, near: 0.1, far: 100 }}
          dpr={runtime.quality === 'low' ? [1, 1.25] : [1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[config.backdropColor]} />
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 6, 8]} intensity={1.15} color="#fff5eb" />
          <Suspense fallback={null}>
            <Card26InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.05}
            enablePan={false}
            minDistance={5.5}
            maxDistance={22}
          />
        </Canvas>
      </div>
    </CardCanvasBoundary>
  );
};
