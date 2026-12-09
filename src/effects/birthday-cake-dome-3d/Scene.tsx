import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { CakeStand3D } from './components/CakeStand3D';
import { BirthdayCake3D } from './components/BirthdayCake3D';
import { BirthdayCandle3D } from './components/BirthdayCandle3D';
import { Balloons3D } from './components/Balloons3D';
import { GlassDome3D } from './components/GlassDome3D';
import { BirthdayTitle3D } from './components/BirthdayTitle3D';
import { CelebrationParticles3D } from './components/CelebrationParticles3D';
import { DomeControls3D } from './components/DomeControls3D';

interface OrbitControlsHandle {
  target: THREE.Vector3;
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  enablePan: boolean;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  update: () => void;
}

const FLOOR_Y = -1.32;
const PLATTER_TOP_Y = -0.76;
const CAKE_TOP_Y = 0.085;
const TITLE_Y = 2.04;
const CONTROLS_Y = -2.06;

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();

  const turntableRef = useRef<THREE.Group>(null);
  const timelineRef = useRef<number>(0);
  const burstTimeRef = useRef<number>(-10);
  const completedRunRef = useRef<string>('');
  const autoBurstFiredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const [burstActive, setBurstActive] = useState<boolean>(false);
  const [burstTriggerId, setBurstTriggerId] = useState<number>(0);
  const [candleLit, setCandleLit] = useState<boolean>(config.candleLitByDefault);
  const [showWishCard, setShowWishCard] = useState<boolean>(false);

  // Sync candle default when toggled in studio controls
  useEffect(() => {
    setCandleLit(config.candleLitByDefault);
  }, [config.candleLitByDefault]);

  // Reset full sequence when Replay (runId) triggers
  const restartSequence = useCallback(() => {
    timelineRef.current = 0;
    burstTimeRef.current = -10;
    autoBurstFiredRef.current = false;
    completedRunRef.current = '';
    setBurstActive(false);
    setCandleLit(config.candleLitByDefault);
  }, [config.candleLitByDefault]);

  useEffect(() => {
    restartSequence();
  }, [runtime.runId, restartSequence]);

  // Configure 360° unobstructed OrbitControls
  useEffect(() => {
    if (controls) {
      const oc = controls as unknown as OrbitControlsHandle;
      oc.target.set(0, 0.06, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.88;
      oc.zoomSpeed = 0.92;
      oc.enablePan = false;
      oc.minDistance = 4.2;
      oc.maxDistance = 13.5;
      oc.minPolarAngle = 0.22;
      oc.maxPolarAngle = Math.PI * 0.56;
      oc.update();
    }

    const domEl = gl.domElement;
    if (!domEl) return;

    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';

    const onDown = () => {
      isDraggingRef.current = true;
      domEl.style.cursor = 'grabbing';
    };
    const onUp = () => {
      isDraggingRef.current = false;
      domEl.style.cursor = 'grab';
    };

    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [controls, gl]);

  // Responsive camera framing for narrow/portrait viewports
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (!isDraggingRef.current) {
      const targetDist = aspect < 0.78 ? 10.4 : aspect < 1.1 ? 9.0 : 8.1;
      const curDist = camera.position.length();
      if (Math.abs(curDist - targetDist) > 0.35) {
        const dir = camera.position.clone().normalize();
        if (dir.lengthSq() < 0.01) dir.set(0, 0.14, 1).normalize();
        camera.position.copy(dir.multiplyScalar(targetDist));
        camera.updateProjectionMatrix();
      }
    }
  }, [viewport.width, viewport.height, camera]);

  const triggerBurst = useCallback(() => {
    burstTimeRef.current = runtime.clock.elapsedSeconds;
    setBurstActive(true);
    setBurstTriggerId((id) => id + 1);
    emit({ type: 'interaction', name: 'celebration-burst' });
  }, [runtime.clock.elapsedSeconds, emit]);

  const handleReplay = useCallback(() => {
    restartSequence();
    emit({ type: 'interaction', name: 'sequence-replay' });
  }, [restartSequence, emit]);

  const handleCelebrateButton = useCallback(() => {
    if (!candleLit) {
      setCandleLit(true);
    }
    triggerBurst();
  }, [candleLit, triggerBurst]);

  const handleToggleCandle = useCallback(() => {
    setCandleLit((prev) => {
      const next = !prev;
      emit({ type: 'interaction', name: next ? 'candle-relight' : 'candle-blowout' });
      if (next) {
        burstTimeRef.current = runtime.clock.elapsedSeconds;
        setBurstActive(true);
        setBurstTriggerId((id) => id + 1);
      }
      return next;
    });
  }, [emit, runtime.clock.elapsedSeconds]);

  const handleToggleWishCard = useCallback(() => {
    setShowWishCard((prev) => {
      const next = !prev;
      emit({ type: 'interaction', name: next ? 'wish-card-open' : 'wish-card-close' });
      return next;
    });
  }, [emit]);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    timelineRef.current += deltaSeconds;
    const scaledT = timelineRef.current * config.animationSpeed;

    // Trigger main confetti explosion right after candle ignites (t ~ 2.95s)
    if (!autoBurstFiredRef.current && scaledT >= 2.95) {
      autoBurstFiredRef.current = true;
      burstTimeRef.current = elapsedSeconds;
      setBurstActive(true);
      setBurstTriggerId((id) => id + 1);

      if (completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId });
      }
    }

    // Gentle 360° turntable showcase spin on the cake assembly
    if (turntableRef.current && !runtime.reducedMotion && config.autoRotateSpeed > 0) {
      turntableRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed;
    }
  });

  return (
    <group>
      {/* Reactive studio background color */}
      <color attach="background" args={[config.backgroundColor]} />

      {/* Balanced studio key, fill & pastel rim lighting */}
      <hemisphereLight args={['#FFFDF9', '#DDD6FE', 0.65]} />
      <directionalLight position={[-4.5, 4.0, -3.5]} color="#E0D4FC" intensity={0.75} />
      <directionalLight position={[3.5, 2.5, -4.0]} color="#FDE68A" intensity={0.55} />

      {/* Rotating cake showcase turntable */}
      <group ref={turntableRef}>
        <CakeStand3D
          runtime={runtime}
          standColor={config.standColor}
          accentColor={config.accentColor}
          timelineRef={timelineRef}
          animationSpeed={config.animationSpeed}
          floorY={FLOOR_Y}
          platterTopY={PLATTER_TOP_Y}
        />

        <BirthdayCake3D
          runtime={runtime}
          spongeColor={config.spongeColor}
          fillingColor={config.fillingColor}
          icingColor={config.icingColor}
          timelineRef={timelineRef}
          burstTimeRef={burstTimeRef}
          animationSpeed={config.animationSpeed}
          platterTopY={PLATTER_TOP_Y}
          seed={config.seed}
        />

        <BirthdayCandle3D
          runtime={runtime}
          candleLit={candleLit}
          accentColor={config.accentColor}
          glowIntensity={config.glowIntensity}
          timelineRef={timelineRef}
          animationSpeed={config.animationSpeed}
          cakeTopY={CAKE_TOP_Y}
          onToggleCandle={handleToggleCandle}
        />

        <Balloons3D
          runtime={runtime}
          balloonCount={config.balloonCount}
          timelineRef={timelineRef}
          burstTimeRef={burstTimeRef}
          animationSpeed={config.animationSpeed}
          seed={config.seed}
        />
      </group>

      {/* Glass cloche bell jar */}
      <GlassDome3D
        runtime={runtime}
        visible={config.showGlassDome}
        openOnBurst={config.openDomeOnBurst}
        domeTintColor={config.domeTintColor}
        standColor={config.standColor}
        glowIntensity={config.glowIntensity}
        timelineRef={timelineRef}
        burstTimeRef={burstTimeRef}
        animationSpeed={config.animationSpeed}
        floorY={FLOOR_Y}
        onDomeClick={triggerBurst}
      />

      {/* Editorial 3D Happy Birthday! typography + floating wish card */}
      <BirthdayTitle3D
        runtime={runtime}
        headlinePrefix={config.headlinePrefix}
        headlineAccent={config.headlineAccent}
        wishSubtitle={config.wishSubtitle}
        wishCardMessage={config.wishCardMessage}
        showWishCard={showWishCard}
        headlineColor={config.headlineColor}
        accentColor={config.accentColor}
        timelineRef={timelineRef}
        animationSpeed={config.animationSpeed}
        yPosition={TITLE_Y}
      />

      {/* Interactive 3D medallion buttons below stand */}
      <DomeControls3D
        runtime={runtime}
        visible={config.showInteractiveButtons}
        accentColor={config.accentColor}
        timelineRef={timelineRef}
        animationSpeed={config.animationSpeed}
        yPosition={CONTROLS_Y}
        onReplay={handleReplay}
        onCelebrate={handleCelebrateButton}
        onToggleWishCard={handleToggleWishCard}
      />

      {/* 3D confetti ribbons, 3D stars & ambient sparkles */}
      <CelebrationParticles3D
        runtime={runtime}
        confettiDensity={config.confettiDensity}
        continuousConfetti={config.continuousConfetti}
        accentColor={config.accentColor}
        glowIntensity={config.glowIntensity}
        burstTriggerId={burstTriggerId}
        burstActive={burstActive}
        seed={config.seed}
      />
    </group>
  );
};
