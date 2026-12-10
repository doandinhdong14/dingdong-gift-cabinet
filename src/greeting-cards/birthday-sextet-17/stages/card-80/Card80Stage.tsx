import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { createRoot, type Root } from 'react-dom/client';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import { parseWishesList, type Card80SyncedConfig } from '../../config';
import { CARD80_DEFAULT_PHOTOS } from './defaultPhotos';
import { generateLoveUniverseLayout } from './utils/universeLayout';
import { StarfieldSky } from './components/StarfieldSky';
import { WishTextCloud } from './components/WishTextCloud';
import { PolaroidField } from './components/PolaroidField';
import { Hearts3DField } from './components/Hearts3DField';
import { SparkleHeartTransition, type Card80Phase } from './components/SparkleHeartTransition';
import './card80.css';

interface OrbitControlsHandle {
  target: THREE.Vector3;
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  enablePan: boolean;
  panSpeed: number;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  update: () => void;
}

const INITIAL_CAM_POS = new THREE.Vector3(-5.9, -0.22, 7.6);
const INITIAL_CAM_TARGET = new THREE.Vector3(0.65, 0.0, -0.6);

const TRANSITION_CAM_POS = new THREE.Vector3(0.0, 0.14, 7.15);
const TRANSITION_CAM_TARGET = new THREE.Vector3(0.0, 0.0, 0.0);

const HEART_CENTER: [number, number, number] = [0.65, -0.05, -0.6];

const Card80InnerScene: React.FC<{ config: Card80SyncedConfig; runtime: CardRuntime; emit: (event: CardEvent) => void }> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();
  const spinGroupRef = useRef<THREE.Group>(null);
  const hudRootRef = useRef<Root | null>(null);
  const isUserDraggingRef = useRef<boolean>(false);

  const [phase, setPhase] = useState<Card80Phase>('idle');
  const [holdProgressUi, setHoldProgressUi] = useState(0);
  const [flashOpacityUi, setFlashOpacityUi] = useState(0);

  const phaseRef = useRef<Card80Phase>('idle');
  phaseRef.current = phase;

  const isHoldingRef = useRef(false);
  const holdProgressRef = useRef(0);
  const burstAgeRef = useRef(0);
  const readyPulseAgeRef = useRef(-1);
  const camTransitioningRef = useRef(false);
  const completedRunRef = useRef('');

  // Reset full sequence on Replay (runId change)
  useEffect(() => {
    isHoldingRef.current = false;
    holdProgressRef.current = 0;
    burstAgeRef.current = 0;
    readyPulseAgeRef.current = -1;
    camTransitioningRef.current = false;
    completedRunRef.current = '';
    phaseRef.current = 'idle';
    setPhase('idle');
    setHoldProgressUi(0);
    setFlashOpacityUi(0);

    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const mult = aspect < 0.7 ? 1.38 : aspect < 1.0 ? 1.18 : 1.0;
    const offset = INITIAL_CAM_POS.clone().sub(INITIAL_CAM_TARGET);
    camera.position.copy(INITIAL_CAM_TARGET.clone().addScaledVector(offset, mult));
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.target.copy(INITIAL_CAM_TARGET);
      oc.update();
    }
    camera.updateProjectionMatrix();

    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = 0;
    }
  }, [runtime.runId]);

  // Configure OrbitControls for exact initial oblique depth perspective + full 360° navigation
  useEffect(() => {
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.target.copy(INITIAL_CAM_TARGET);
      oc.enableDamping = true;
      oc.dampingFactor = 0.055;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.95;
      oc.enablePan = true;
      oc.panSpeed = 0.65;
      oc.minDistance = 2.6;
      oc.maxDistance = 22.0;
      oc.minPolarAngle = 0.12;
      oc.maxPolarAngle = Math.PI - 0.12;
      oc.update();
    }

    const domEl = gl.domElement;
    if (!domEl) return;
    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';

    const onDown = () => {
      isUserDraggingRef.current = true;
      camTransitioningRef.current = false;
      domEl.style.cursor = 'grabbing';
    };
    const onUp = () => {
      isUserDraggingRef.current = false;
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

  // Responsive distance boost for narrow portrait mobile screens when idle
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (aspect < 1.0 && !isUserDraggingRef.current && phaseRef.current === 'idle') {
      const targetOffset = INITIAL_CAM_POS.clone().sub(INITIAL_CAM_TARGET);
      const mult = aspect < 0.7 ? 1.38 : 1.18;
      camera.position.copy(INITIAL_CAM_TARGET.clone().addScaledVector(targetOffset, mult));
      camera.updateProjectionMatrix();
    }
  }, [viewport.width, viewport.height, camera]);

  // Mount unobstructed HTML HUD overlay directly in canvas host container
  useEffect(() => {
    const canvasEl = gl.domElement;
    const parent = canvasEl.parentElement;
    if (!parent) return;

    const hudHost = document.createElement('div');
    hudHost.className = 'c80-hud-root';
    parent.appendChild(hudHost);

    const root = createRoot(hudHost);
    hudRootRef.current = root;

    return () => {
      hudRootRef.current = null;
      window.setTimeout(() => {
        root.unmount();
        hudHost.remove();
      }, 0);
    };
  }, [gl]);

  const startHold = useCallback(() => {
    const cur = phaseRef.current;
    if (cur !== 'idle' && cur !== 'holding') return;
    isHoldingRef.current = true;
    phaseRef.current = 'holding';
    setPhase('holding');
  }, []);

  const releaseHold = useCallback(() => {
    if (!isHoldingRef.current && phaseRef.current !== 'holding' && phaseRef.current !== 'ready') {
      return;
    }
    isHoldingRef.current = false;

    if (phaseRef.current === 'ready' || holdProgressRef.current >= 0.98) {
      // Trigger release burst + camera scene transition matching video2_frames (t_007-t_014)
      burstAgeRef.current = 0;
      camTransitioningRef.current = true;
      phaseRef.current = 'bursting';
      setPhase('bursting');
      emit({ type: 'interaction', name: 'love-burst-transition' });
    } else if (phaseRef.current === 'holding') {
      phaseRef.current = 'idle';
      setPhase('idle');
    }
  }, [emit]);

  // Keyboard accessibility (hold Space / Enter to gather, release to burst & transition)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
        e.preventDefault();
        startHold();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        releaseHold();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startHold, releaseHold]);

  useEffect(() => {
    const onWindowUp = () => releaseHold();
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
    return () => {
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, [releaseHold]);

  const wishes = useMemo(() => parseWishesList(config.wishesText), [config.wishesText]);
  const photoUrls = useMemo(
    () => (config.photos && config.photos.length > 0 ? config.photos : CARD80_DEFAULT_PHOTOS),
    [config.photos]
  );

  const layout = useMemo(() => {
    return generateLoveUniverseLayout({
      wishes,
      photoUrls,
      textCount: config.textCount,
      photoCount: config.photoCount,
      heartCount: config.heartCount,
      seed: config.seed,
    });
  }, [wishes, photoUrls, config.textCount, config.photoCount, config.heartCount, config.seed]);

  // Main simulation tick for cloud spin, hold progression, burst transition & camera glide
  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (spinGroupRef.current && !runtime.reducedMotion && Math.abs(config.cloudSpinSpeed) > 0.001) {
      const radPerSec = (config.cloudSpinSpeed * Math.PI) / 180;
      spinGroupRef.current.rotation.y += radPerSec * deltaSeconds;
    }

    const curPhase = phaseRef.current;
    const holdDur = Math.max(0.5, config.holdDuration);

    if (curPhase === 'holding') {
      const next = Math.min(1, holdProgressRef.current + deltaSeconds / holdDur);
      holdProgressRef.current = next;
      if (next >= 1) {
        readyPulseAgeRef.current = 0;
        phaseRef.current = 'ready';
        setPhase('ready');
      }
    } else if (curPhase === 'idle' && holdProgressRef.current > 0) {
      holdProgressRef.current = Math.max(0, holdProgressRef.current - deltaSeconds / 0.45);
    } else if (curPhase === 'ready') {
      holdProgressRef.current = 1;
      if (readyPulseAgeRef.current >= 0) {
        readyPulseAgeRef.current += deltaSeconds;
      }
    } else if (curPhase === 'bursting') {
      burstAgeRef.current += deltaSeconds;
      const bAge = burstAgeRef.current;

      // Radial pink-white bloom flash peaking around 0.25s-0.5s after release (t_009-t_011)
      const flash =
        bAge < 0.22
          ? (bAge / 0.22) * 0.65
          : Math.max(0, 0.65 * (1 - (bAge - 0.22) / 0.95));
      setFlashOpacityUi((prev) => (Math.abs(prev - flash) >= 0.02 || flash === 0 ? flash : prev));

      if (bAge >= 1.35) {
        phaseRef.current = 'transitioned';
        setPhase('transitioned');
        setFlashOpacityUi(0);
        if (completedRunRef.current !== runtime.runId) {
          completedRunRef.current = runtime.runId;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-80' });
        }
      }
    }

    // Smooth camera glide to joyful front-facing view on scene transition
    if (camTransitioningRef.current && !isUserDraggingRef.current) {
      const aspect = viewport.width / Math.max(0.1, viewport.height);
      const portraitBoost = aspect < 0.7 ? 1.32 : aspect < 1.0 ? 1.16 : 1.0;
      const destPos = TRANSITION_CAM_POS.clone().multiplyScalar(portraitBoost);
      const alpha = runtime.reducedMotion ? 1 : 1 - Math.exp(-3.4 * deltaSeconds);
      camera.position.lerp(destPos, alpha);

      const oc = controls as unknown as OrbitControlsHandle | undefined;
      if (oc) {
        oc.target.lerp(TRANSITION_CAM_TARGET, alpha);
        oc.update();
      } else {
        camera.lookAt(TRANSITION_CAM_TARGET);
      }

      if (camera.position.distanceTo(destPos) < 0.04) {
        camTransitioningRef.current = false;
      }
    }

    const roundedUi = Math.round(holdProgressRef.current * 50) / 50;
    setHoldProgressUi((prev) => (Math.abs(prev - roundedUi) >= 0.02 ? roundedUi : prev));
  });

  // Render bottom hold prompt button & release bloom flash into portal host
  useEffect(() => {
    if (!hudRootRef.current) return;

    const showBtn = config.showHoldPrompt && phase !== 'bursting' && phase !== 'transitioned';
    const isExpanded = phase === 'holding' || phase === 'ready';
    const radius = isExpanded ? 35 : 17.5;
    const viewBox = isExpanded ? '0 0 78 78' : '0 0 42 42';
    const cx = isExpanded ? 39 : 21;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - holdProgressUi);

    const labelText =
      phase === 'ready'
        ? 'Thả tay ra nhé ♥'
        : phase === 'holding'
        ? 'Giữ nguyên nhé...'
        : config.holdPromptText;

    hudRootRef.current.render(
      <>
        <div
          className="c80-flash-bloom"
          style={{ opacity: flashOpacityUi }}
          aria-hidden="true"
        />

        {config.showHoldPrompt && (
          <div className={`c80-hold-container ${!showBtn ? 'is-hidden' : ''}`}>
            <button
              type="button"
              className={`c80-heart-btn ${phase === 'holding' ? 'is-holding' : ''} ${
                phase === 'ready' ? 'is-ready' : ''
              }`}
              aria-label={labelText}
              aria-pressed={isExpanded}
              onPointerDown={(e) => {
                e.stopPropagation();
                startHold();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                releaseHold();
              }}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  releaseHold();
                }
              }}
            >
              <svg className="c80-ring-svg" viewBox={viewBox} aria-hidden="true">
                <circle
                  cx={cx}
                  cy={cx}
                  r={radius}
                  fill="none"
                  stroke="rgba(255, 200, 224, 0.36)"
                  strokeWidth={isExpanded ? '2.2' : '1.25'}
                />
                <circle
                  cx={cx}
                  cy={cx}
                  r={radius}
                  fill="none"
                  stroke={phase === 'ready' ? '#ffe8f4' : '#ff7ab8'}
                  strokeWidth={isExpanded ? '3.4' : '2.1'}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <svg className="c80-heart-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill={phase === 'ready' ? '#ff69b4' : '#ff87bd'}
                />
              </svg>
            </button>
            <div
              className={`c80-prompt-label ${phase === 'holding' ? 'is-holding' : ''} ${
                phase === 'ready' ? 'is-ready' : ''
              }`}
            >
              {labelText}
            </div>
          </div>
        )}
      </>
    );
  }, [
    config.showHoldPrompt,
    config.holdPromptText,
    holdProgressUi,
    flashOpacityUi,
    phase,
    startHold,
    releaseHold,
  ]);

  const effectiveDrift = config.driftEnabled && config.driftSpeed > 0;

  return (
    <group>
      <StarfieldSky
        skyColor={config.skyColor}
        starCount={config.starCount}
        glowColor={config.glowColor}
        runtime={runtime}
        gatherProgressRef={holdProgressRef}
      />

      <ambientLight intensity={0.75} color="#fff2f6" />
      <directionalLight position={[4, 8, 9]} intensity={1.08} color="#fff6fa" />
      <directionalLight position={[-6, -4, -6]} intensity={0.48} color="#ff9dc6" />

      <group ref={spinGroupRef}>
        <WishTextCloud
          items={layout.textItems}
          runtime={runtime}
          textColor={config.textColor}
          glowEnabled={config.glowEnabled}
          glowColor={config.glowColor}
          glowIntensity={config.glowIntensity}
          glowSpread={config.glowSpread}
          textScale={config.textScale}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
          phaseRef={phaseRef}
          holdProgressRef={holdProgressRef}
          burstAgeRef={burstAgeRef}
        />

        <PolaroidField
          items={layout.photoItems}
          runtime={runtime}
          photoScale={config.photoScale}
          frameColor={config.polaroidFrameColor}
          heartColor={config.polaroidHeartColor}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
          phaseRef={phaseRef}
          holdProgressRef={holdProgressRef}
          burstAgeRef={burstAgeRef}
        />

        <Hearts3DField
          items={layout.heartItems}
          runtime={runtime}
          heartColor={config.heartColor}
          heartScale={config.heartScale}
          heartSpinSpeed={config.heartSpinSpeed}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
          phaseRef={phaseRef}
          holdProgressRef={holdProgressRef}
          burstAgeRef={burstAgeRef}
          gatherCenter={HEART_CENTER}
        />
      </group>

      <SparkleHeartTransition
        runtime={runtime}
        phaseRef={phaseRef}
        holdProgressRef={holdProgressRef}
        burstAgeRef={burstAgeRef}
        readyPulseAgeRef={readyPulseAgeRef}
        center={HEART_CENTER}
        glowColor={config.glowColor}
      />
    </group>
  );
};

export interface Card80StageProps {
  config: Card80SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card80Stage: React.FC<Card80StageProps> = ({ config, runtime, emit }) => {
  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: config.skyColor }}>
      <CardCanvasBoundary fallbackTitle="Card 80 — Vũ Trụ Polaroid & Lời Chúc">
        <Canvas
          camera={{ position: [-5.9, -0.22, 7.6], fov: 56 }}
          dpr={dpr}
          gl={{ antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <OrbitControls makeDefault />
            <Card80InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
        </Canvas>
      </CardCanvasBoundary>
    </div>
  );
};

export default Card80Stage;
