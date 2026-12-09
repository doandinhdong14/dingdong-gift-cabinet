import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { calculateFloatOffset, calculateHeartbeatScale } from '../../shared-assets';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { BackdropAndSpotlight } from './components/BackdropAndSpotlight';
import { CalendarDrum3D } from './components/CalendarDrum3D';
import { BirthdayHeaderAndBalloons } from './components/BirthdayHeaderAndBalloons';
import { CelestialRingsAndParticles } from './components/CelestialRingsAndParticles';
import { WishPlaque3D } from './components/WishPlaque3D';
import { computeDrumSpinState, type DrumSpinState } from './utils/wheelMath';

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const stageScale = aspect < 0.85 ? Math.max(0.56, aspect * 0.88) : 1.0;

  const [isSpinning, setIsSpinning] = useState<boolean>(() => config.autoStart);
  const spinTimeRef = useRef(0);
  const burstElapsedRef = useRef(-1);
  const lockElapsedRef = useRef(0);
  const isLockedRef = useRef(false);
  const prevRunIdRef = useRef(runtime.runId);
  const completedRunRef = useRef<string | null>(null);

  const stageGroupRef = useRef<THREE.Group>(null);
  const spinStateRef = useRef<DrumSpinState>(
    computeDrumSpinState(0, config.spinDuration, config.targetDay, config.spinSteps, config.autoStart)
  );

  // Restart drum spin on Replay (runId increment)
  useEffect(() => {
    if (runtime.runId !== prevRunIdRef.current) {
      prevRunIdRef.current = runtime.runId;
      spinTimeRef.current = 0;
      burstElapsedRef.current = -1;
      lockElapsedRef.current = 0;
      isLockedRef.current = false;
      completedRunRef.current = null;
      setIsSpinning(true);
    }
  }, [runtime.runId]);

  // Honor autoStart toggle while idle
  useEffect(() => {
    if (config.autoStart && !isSpinning) {
      spinTimeRef.current = 0;
      lockElapsedRef.current = 0;
      isLockedRef.current = false;
      setIsSpinning(true);
    }
  }, [config.autoStart, isSpinning]);

  const handleRespin = useCallback(() => {
    spinTimeRef.current = 0;
    burstElapsedRef.current = -1;
    lockElapsedRef.current = 0;
    isLockedRef.current = false;
    completedRunRef.current = null;
    setIsSpinning(true);
    emit({ type: 'interaction', name: 'respin' });
  }, [emit]);

  const handleBurst = useCallback(() => {
    burstElapsedRef.current = 0;
    emit({ type: 'interaction', name: 'celebration-burst' });
  }, [emit]);

  const handleDrumClick = useCallback(() => {
    if (!isSpinning) {
      spinTimeRef.current = 0;
      lockElapsedRef.current = 0;
      isLockedRef.current = false;
      setIsSpinning(true);
      emit({ type: 'interaction', name: 'drum-start' });
      return;
    }

    if (spinStateRef.current.isLocked) {
      burstElapsedRef.current = 0;
      emit({ type: 'interaction', name: 'date-burst' });
    } else {
      burstElapsedRef.current = 0;
      emit({ type: 'interaction', name: 'drum-tap' });
    }
  }, [isSpinning, emit]);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (isSpinning) {
      spinTimeRef.current += deltaSeconds;
    }

    if (burstElapsedRef.current >= 0) {
      burstElapsedRef.current += deltaSeconds;
      if (burstElapsedRef.current > 4.2) {
        burstElapsedRef.current = -1;
      }
    }

    const nextSpin = computeDrumSpinState(
      spinTimeRef.current,
      config.spinDuration,
      config.targetDay,
      config.spinSteps,
      isSpinning
    );
    spinStateRef.current = nextSpin;
    isLockedRef.current = nextSpin.isLocked;
    lockElapsedRef.current = nextSpin.lockElapsed;

    if (nextSpin.isLocked && completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({
        type: 'reveal',
        runId: runtime.runId,
        payload: { day: config.targetDay, monthLabel: config.monthLabel },
      });
      emit({
        type: 'complete',
        runId: runtime.runId,
        payload: { day: config.targetDay, monthLabel: config.monthLabel },
      });
    }

    // Gentle cinematic stage float & breathing without fighting OrbitControls
    if (stageGroupRef.current) {
      const floatY = runtime.reducedMotion
        ? 0
        : calculateFloatOffset(elapsedSeconds, 0.72, 0.045 * config.motionIntensity);
      const swayY = runtime.reducedMotion
        ? 0
        : Math.sin(elapsedSeconds * 0.42) * 0.065 * config.motionIntensity;
      const pulse = nextSpin.isLocked && !runtime.reducedMotion
        ? calculateHeartbeatScale(elapsedSeconds, 0.55, 0.012 * config.motionIntensity)
        : 1.0;

      stageGroupRef.current.position.y = floatY;
      stageGroupRef.current.rotation.y = swayY;
      stageGroupRef.current.scale.setScalar(stageScale * pulse);
    }
  });

  return (
    <group>
      <BackdropAndSpotlight
        runtime={runtime}
        backdropColor={config.backdropColor}
        backdropHighlightColor={config.backdropHighlightColor}
        spotlightColor={config.spotlightColor}
        goldColor={config.goldColor}
        lockElapsedRef={lockElapsedRef}
        isLockedRef={isLockedRef}
        burstElapsedRef={burstElapsedRef}
        stageScale={stageScale}
      />

      <pointLight
        position={[0, -0.2, 2.6]}
        color={config.spotlightColor}
        intensity={1.65}
        distance={9}
      />
      <pointLight
        position={[2.4, 2.2, 3.2]}
        color={config.goldColor}
        intensity={1.15}
        distance={10}
      />
      <pointLight
        position={[-2.4, -1.6, 2.2]}
        color={config.accentColor}
        intensity={0.75}
        distance={9}
      />

      <group ref={stageGroupRef} scale={[stageScale, stageScale, stageScale]}>
        <CalendarDrum3D
          runtime={runtime}
          targetDay={config.targetDay}
          monthLabel={config.monthLabel}
          goldColor={config.goldColor}
          spotlightColor={config.spotlightColor}
          motionIntensity={config.motionIntensity}
          spinStateRef={spinStateRef}
          onDrumClick={handleDrumClick}
        />

        <BirthdayHeaderAndBalloons
          runtime={runtime}
          headlineText={config.headlineText}
          goldColor={config.goldColor}
          accentColor={config.accentColor}
          showBalloons={config.showBalloons}
          motionIntensity={config.motionIntensity}
          spinStateRef={spinStateRef}
        />

        <CelestialRingsAndParticles
          runtime={runtime}
          wishesText={config.wishesText}
          goldColor={config.goldColor}
          accentColor={config.accentColor}
          spotlightColor={config.spotlightColor}
          showAstrolabeRings={config.showAstrolabeRings}
          showOrbitingWishes={config.showOrbitingWishes}
          orbitSpeed={config.orbitSpeed}
          motionIntensity={config.motionIntensity}
          sparkleCount={config.sparkleCount}
          confettiCount={config.confettiCount}
          seed={config.seed}
          spinStateRef={spinStateRef}
          burstElapsedRef={burstElapsedRef}
        />

        <WishPlaque3D
          runtime={runtime}
          subWishText={config.subWishText}
          goldColor={config.goldColor}
          accentColor={config.accentColor}
          spotlightColor={config.spotlightColor}
          showWishBanner={config.showWishBanner}
          spinStateRef={spinStateRef}
          onRespin={handleRespin}
          onBurst={handleBurst}
        />
      </group>
    </group>
  );
};
