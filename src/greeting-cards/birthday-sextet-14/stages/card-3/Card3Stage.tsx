import React, { useState, useRef, useEffect, useCallback, useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { CardCanvasBoundary, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card3SyncedConfig } from '../../config';
import { RoseRevealScene } from './RoseRevealScene';
import { RoseRevealUI } from './RoseRevealUI';
import type { RoseRevealConfig, RoseRevealState } from './types';
import './roseReveal.css';

export interface Card3StageProps {
  config: Card3SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card3Stage: React.FC<Card3StageProps> = ({ config, runtime, emit }) => {
  const roseConfig: RoseRevealConfig = useMemo(
    () => ({
      petalColor: config.petalColor,
      petalInnerColor: config.petalInnerColor,
      petalEdgeColor: config.petalEdgeColor,
      stemColor: config.stemColor,
      backgroundColor: config.backgroundColor,
      flowerScale: config.flowerScale,
      bloomDuration: config.bloomDuration,
      flyingPetalsCount: config.flyingPetalsCount,
      burstSpeed: config.burstSpeed,
      fallSpeed: config.fallSpeed,
      spinSpeed: config.spinSpeed,
      ambientLightIntensity: config.ambientLightIntensity,
      messageText: config.messageText,
      buttonText: config.buttonText,
      destinationTitle: config.destinationTitle,
      destinationBody: config.destinationBody,
      destinationTarget: 'demo-card',
      manualBloomProgress: -1,
      inspectionMode: false,
    }),
    [config]
  );

  const [state, setState] = useState<RoseRevealState>('idle');
  const [bloomProgress, setBloomProgress] = useState(0);
  const [flightProgress, setFlightProgress] = useState(0);

  const hasTriggeredRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);

  useEffect(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    hasTriggeredRef.current = false;
    hasCompletedRef.current = false;
    lastFrameTimeRef.current = null;
    elapsedRef.current = 0;
    setBloomProgress(0);
    setFlightProgress(0);
    setState('idle');
  }, [runtime.runId]);

  const handleTriggerBloom = useCallback(() => {
    if (hasTriggeredRef.current || state !== 'idle') return;
    hasTriggeredRef.current = true;
    setState('blooming');
    lastFrameTimeRef.current = performance.now();
    elapsedRef.current = 0;

    const duration = runtime.reducedMotion ? 800 : roseConfig.bloomDuration * 1000;
    const totalDuration = duration + (runtime.reducedMotion ? 500 : 1800);

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) lastFrameTimeRef.current = now;
      const dt = Math.min(50, Math.max(0, now - lastFrameTimeRef.current));
      lastFrameTimeRef.current = now;

      if (!runtime.isPaused && runtime.isVisible) {
        const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
        elapsedRef.current += dt * speedMult;
      }

      const elapsed = elapsedRef.current;
      const bNorm = Math.min(1, Math.max(0, elapsed / duration));
      const bEased = bNorm * bNorm * (3 - 2 * bNorm);
      setBloomProgress(bEased);

      if (!runtime.reducedMotion) {
        const flightStart = duration * 0.7;
        if (elapsed >= flightStart) {
          const fNorm = Math.min(1, Math.max(0, (elapsed - flightStart) / (totalDuration - flightStart)));
          setFlightProgress(fNorm);
        }
      }

      if (elapsed >= duration + 400 && elapsed < totalDuration) {
        setState('revealing');
      }

      if (elapsed < totalDuration) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setState('completed');
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-3' });
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
  }, [state, runtime.reducedMotion, runtime.isPaused, runtime.isVisible, runtime.speed, runtime.runId, roseConfig.bloomDuration, emit]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const handleReplay = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    hasTriggeredRef.current = false;
    hasCompletedRef.current = false;
    lastFrameTimeRef.current = null;
    elapsedRef.current = 0;
    setBloomProgress(0);
    setFlightProgress(0);
    setState('idle');
  }, []);

  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div
      className="rose-reveal-container"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: `radial-gradient(ellipse at 50% 35%, ${roseConfig.backgroundColor} 0%, #0d040c 100%)`,
      }}
    >
      <CardCanvasBoundary fallbackTitle="Card 3 — Bông Hồng Mở Quà 3D">
        <Canvas
          camera={{ position: [0, 1.85, 7.2], fov: 45 }}
          dpr={dpr}
          gl={{ alpha: true, antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <RoseRevealScene
              config={roseConfig}
              state={state}
              bloomProgress={bloomProgress}
              flightProgress={flightProgress}
              paused={runtime.isPaused}
              onTriggerBloom={handleTriggerBloom}
              reducedMotion={runtime.reducedMotion}
            />
          </Suspense>
        </Canvas>
      </CardCanvasBoundary>

      <RoseRevealUI
        state={state}
        messageText={roseConfig.messageText}
        buttonText={roseConfig.buttonText}
        destinationTitle={roseConfig.destinationTitle}
        destinationBody={roseConfig.destinationBody}
        destinationTarget="demo-card"
        onTriggerBloom={handleTriggerBloom}
        onReplay={handleReplay}
      />
    </div>
  );
};

export default Card3Stage;
