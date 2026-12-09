import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { FestiveFrameLayer } from './components/FestiveFrameLayer';
import { IntroSequenceStage, type StoryPhase } from './components/IntroSequenceStage';
import { CrimsonWishUniverse } from './components/CrimsonWishUniverse';

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const [phase, setPhase] = useState<StoryPhase>(() => (config.autoStart ? 'playing' : 'idle'));
  const storyTimeRef = useRef(0);
  const completedRunRef = useRef<string | null>(null);
  const prevRunIdRef = useRef(runtime.runId);

  // Restart animated sequence on Replay (runId increment)
  useEffect(() => {
    if (runtime.runId !== prevRunIdRef.current) {
      prevRunIdRef.current = runtime.runId;
      storyTimeRef.current = 0;
      completedRunRef.current = null;
      setPhase('playing');
    }
  }, [runtime.runId]);

  // Honor autoStart toggle while sitting at Start screen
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
    emit({ type: 'interaction', name: 'start-click' });
  }, [phase, emit]);

  useEffectFrame(runtime, ({ deltaSeconds }) => {
    if (phase !== 'playing') return;

    storyTimeRef.current += deltaSeconds;
    const universeReadyAt = 17.2 / config.introSpeed;

    if (storyTimeRef.current >= universeReadyAt) {
      if (completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId });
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
