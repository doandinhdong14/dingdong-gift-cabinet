import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import { CARD60_DEFAULT_COPY, type Card60Language as CardLanguage, type Card60SyncedConfig } from '../../config';
import { CAKE_TOP_Y, TulipCake3D } from './components/TulipCake3D';
import { CandleAndMatch3D } from './components/CandleAndMatch3D';
import {
  AtmosphereAndHud3D,
  type SlashTrailPoint,
  type TulipPhase,
} from './components/AtmosphereAndHud3D';

interface OrbitControlsHandle {
  target: THREE.Vector3;
  enabled: boolean;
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

const COPY_I18N = {
  vi: {
    mainTitle: 'Có một món quà nhỏ dành cho cậu...',
    subTitle: 'Nhưng trước khi mở, giữ màn hình để thổi nến nhé 🌷',
    extinguishedText: 'Ngọn nến đã tắt... Chúc tuổi mới rực rỡ!',
  },
  en: {
    mainTitle: 'A little birthday wish is waiting for you...',
    subTitle: 'Hold anywhere on screen to blow out the candle 🌷',
    extinguishedText: 'The candle has gone out... Happy Birthday!',
  },
} as const;

const Card60InnerScene: React.FC<{ config: Card60SyncedConfig; runtime: CardRuntime; emit: (event: CardEvent) => void }> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();

  const [lang, setLang] = useState<CardLanguage>(config.language);
  const turntableRef = useRef<THREE.Group>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const phaseRef = useRef<TulipPhase>(config.autoLightMatch ? 'lighting' : 'lit');
  const matchProgressRef = useRef<number>(config.autoLightMatch ? 0 : 1);
  const litAmountRef = useRef<number>(config.autoLightMatch ? 0 : 1);
  const holdProgressRef = useRef<number>(0);
  const smokeAgeRef = useRef<number>(0);
  const sliceAgeRef = useRef<number>(0);
  const extinguishedAgeRef = useRef<number>(0);
  const burstAgeRef = useRef<number>(-1);
  const isSlicedRef = useRef<boolean>(false);
  const slashTrailRef = useRef<SlashTrailPoint[]>([]);

  const completedRunRef = useRef<string>('');
  const isPointerDraggingRef = useRef<boolean>(false);
  const suppressHoldRef = useRef<boolean>(false);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const slicePlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.42), []);
  const ndcVec = useMemo(() => new THREE.Vector2(), []);
  const hitVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  useEffect(() => {
    setLang(config.language);
  }, [config.language]);

  const resetSequence = useCallback(() => {
    completedRunRef.current = '';
    holdProgressRef.current = 0;
    smokeAgeRef.current = 0;
    sliceAgeRef.current = 0;
    extinguishedAgeRef.current = 0;
    burstAgeRef.current = -1;
    isSlicedRef.current = false;
    slashTrailRef.current = [];
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) oc.enabled = true;

    if (config.autoLightMatch) {
      phaseRef.current = 'lighting';
      matchProgressRef.current = 0;
      litAmountRef.current = 0;
    } else {
      phaseRef.current = 'lit';
      matchProgressRef.current = 1;
      litAmountRef.current = 1;
    }
  }, [config.autoLightMatch, controls]);

  useEffect(() => {
    resetSequence();
  }, [runtime.runId, config.autoLightMatch, resetSequence]);

  const startHolding = useCallback(() => {
    if (phaseRef.current !== 'lit') return;
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) oc.enabled = false;
    phaseRef.current = 'holding';
  }, [controls]);

  const stopHolding = useCallback(() => {
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc && phaseRef.current !== 'slicing') oc.enabled = true;
    if (phaseRef.current === 'holding') {
      phaseRef.current = 'lit';
    }
  }, [controls]);

  const triggerCakeSlice = useCallback(() => {
    if (phaseRef.current !== 'slicing') return;
    phaseRef.current = 'sliced';
    isSlicedRef.current = true;
    sliceAgeRef.current = 0;
    burstAgeRef.current = 0;
    emit({ type: 'interaction', name: 'cake-sliced' });
  }, [emit]);

  useEffect(() => {
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.target.set(0, 0.25, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.9;
      oc.enablePan = false;
      oc.minDistance = 3.2;
      oc.maxDistance = 9.5;
      oc.minPolarAngle = 0.2;
      oc.maxPolarAngle = Math.PI * 0.56;
      oc.update();
    }

    const dom = gl.domElement;
    if (!dom) return;
    dom.style.touchAction = 'none';

    let holdTimer: number | null = null;
    let holdCandidate = false;
    let slicingActive = false;
    let downX = 0;
    let downY = 0;
    let swipeDistance = 0;
    let prevX = 0;
    let prevY = 0;

    const pushSlashPoint = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      ndcVec.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndcVec, camera);
      if (raycaster.ray.intersectPlane(slicePlane, hitVec)) {
        slashTrailRef.current.push({
          pos: hitVec.clone(),
          birth: performance.now() / 1000,
        });
        if (slashTrailRef.current.length > 26) {
          slashTrailRef.current.shift();
        }
      }
    };

    const clearHoldTimer = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    const onDown = (e: PointerEvent) => {
      isPointerDraggingRef.current = true;
      downX = e.clientX;
      downY = e.clientY;
      prevX = e.clientX;
      prevY = e.clientY;

      if (suppressHoldRef.current) {
        suppressHoldRef.current = false;
        return;
      }

      if (phaseRef.current === 'lit') {
        holdCandidate = true;
        clearHoldTimer();
        holdTimer = window.setTimeout(() => {
          if (holdCandidate && phaseRef.current === 'lit') {
            startHolding();
          }
        }, 120);
      } else if (phaseRef.current === 'slicing') {
        slicingActive = true;
        swipeDistance = 0;
        if (oc) oc.enabled = false;
        pushSlashPoint(e.clientX, e.clientY);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (holdCandidate && phaseRef.current === 'lit') {
        const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (dist > 10) {
          holdCandidate = false;
          clearHoldTimer();
        }
      }
      if (slicingActive && phaseRef.current === 'slicing') {
        const step = Math.hypot(e.clientX - prevX, e.clientY - prevY);
        prevX = e.clientX;
        prevY = e.clientY;
        swipeDistance += step;
        pushSlashPoint(e.clientX, e.clientY);
        if (swipeDistance >= 80) {
          slicingActive = false;
          triggerCakeSlice();
        }
      }
    };

    const onUp = () => {
      isPointerDraggingRef.current = false;
      holdCandidate = false;
      slicingActive = false;
      suppressHoldRef.current = false;
      clearHoldTimer();
      stopHolding();
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      clearHoldTimer();
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [controls, gl, camera, raycaster, slicePlane, ndcVec, hitVec, startHolding, stopHolding, triggerCakeSlice]);

  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (!isPointerDraggingRef.current) {
      const targetDist = aspect < 0.78 ? 7.3 : aspect < 1.1 ? 6.4 : 5.95;
      const curDist = camera.position.length();
      if (Math.abs(curDist - targetDist) > 0.35) {
        const dir = camera.position.clone().normalize();
        if (dir.lengthSq() < 0.01) dir.set(0, 0.42, 0.91).normalize();
        camera.position.copy(dir.multiplyScalar(targetDist));
        camera.updateProjectionMatrix();
      }
    }
  }, [viewport.width, viewport.height, camera]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (phaseRef.current === 'lit') {
          e.preventDefault();
          startHolding();
        } else if (phaseRef.current === 'slicing') {
          e.preventDefault();
          slashTrailRef.current = [
            { pos: new THREE.Vector3(-1.0, 0.46, 0.45), birth: performance.now() / 1000 },
            { pos: new THREE.Vector3(0, 0.46, 0), birth: performance.now() / 1000 },
            { pos: new THREE.Vector3(1.0, 0.46, -0.45), birth: performance.now() / 1000 },
          ];
          triggerCakeSlice();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current === 'holding') {
        stopHolding();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startHolding, stopHolding, triggerCakeSlice]);

  const styleLighting = useMemo(() => {
    switch (config.visualStyle) {
      case 'pastel-studio':
        return { ambient: 1.05, key: 1.15, rim: 0.75, keyColor: '#fff5f0', rimColor: '#ffd4e0' };
      case 'golden-hour':
        return { ambient: 0.58, key: 1.05, rim: 0.85, keyColor: '#ffd699', rimColor: '#ff9eb5' };
      case 'cherry-velvet':
        return { ambient: 0.42, key: 0.85, rim: 0.9, keyColor: '#ffdfe8', rimColor: '#ff6b98' };
      case 'midnight-candle':
      default:
        return { ambient: 0.45, key: 0.75, rim: 0.65, keyColor: '#ffece4', rimColor: '#f7b8cc' };
    }
  }, [config.visualStyle]);

  const baseBgColor = useMemo(() => new THREE.Color(config.backgroundColor), [config.backgroundColor]);
  const darkBgColor = useMemo(() => new THREE.Color('#040203'), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    const phase = phaseRef.current;

    if (phase === 'lighting') {
      const dur = Math.max(0.4, config.matchDuration);
      const next = Math.min(1, matchProgressRef.current + deltaSeconds / dur);
      matchProgressRef.current = next;
      if (next >= 0.66) {
        litAmountRef.current = Math.min(1, (next - 0.66) / 0.22);
      }
      if (next >= 1) {
        phaseRef.current = 'lit';
        litAmountRef.current = 1;
        emit({ type: 'interaction', name: 'candle-lit' });
      }
    }

    if (phase === 'holding') {
      const holdDur = Math.max(0.5, config.holdDuration);
      const nextHold = Math.min(1, holdProgressRef.current + deltaSeconds / holdDur);
      holdProgressRef.current = nextHold;
      litAmountRef.current = Math.max(0.14, 1 - nextHold * 0.82);

      if (nextHold >= 1) {
        phaseRef.current = 'slicing';
        litAmountRef.current = 0;
        smokeAgeRef.current = 0;
        const oc = controls as unknown as OrbitControlsHandle | undefined;
        if (oc) oc.enabled = false;
        emit({ type: 'interaction', name: 'candle-extinguished' });
      }
    }

    if (phase === 'lit' && holdProgressRef.current > 0) {
      const nextHold = Math.max(0, holdProgressRef.current - deltaSeconds / 0.34);
      holdProgressRef.current = nextHold;
      litAmountRef.current = Math.max(0.14, 1 - nextHold * 0.82);
    }

    if (phase === 'slicing' || phase === 'sliced') {
      smokeAgeRef.current += deltaSeconds;
    }

    if (phase === 'sliced') {
      sliceAgeRef.current += deltaSeconds;
      if (burstAgeRef.current >= 0) {
        burstAgeRef.current += deltaSeconds;
      }
      if (sliceAgeRef.current >= 1.65) {
        phaseRef.current = 'extinguished';
        extinguishedAgeRef.current = 0;
        const oc = controls as unknown as OrbitControlsHandle | undefined;
        if (oc) oc.enabled = true;
        if (completedRunRef.current !== runtime.runId) {
          completedRunRef.current = runtime.runId;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-60' });
        }
      }
    }

    if (phase === 'extinguished') {
      extinguishedAgeRef.current += deltaSeconds;
      if (burstAgeRef.current >= 0) {
        burstAgeRef.current += deltaSeconds;
      }
    }

    const curPhase = phaseRef.current;
    const isExt = curPhase === 'extinguished';
    const isSlicingOrSliced = curPhase === 'slicing' || curPhase === 'sliced';
    const dimFactor = isExt
      ? Math.max(0.02, 0.09 - extinguishedAgeRef.current * 0.06)
      : isSlicingOrSliced
      ? 1.15
      : Math.max(0.04, (0.62 + litAmountRef.current * 0.38) * (1 - holdProgressRef.current * 0.92));

    if (bgColorRef.current) {
      const bgMix = isExt ? 0.92 : isSlicingOrSliced ? 0 : holdProgressRef.current * 0.88;
      scratchColor.copy(baseBgColor).lerp(darkBgColor, bgMix);
      bgColorRef.current.copy(scratchColor);
    }
    if (ambientRef.current) ambientRef.current.intensity = styleLighting.ambient * dimFactor;
    if (keyLightRef.current) keyLightRef.current.intensity = styleLighting.key * dimFactor;
    if (rimLightRef.current) rimLightRef.current.intensity = styleLighting.rim * dimFactor;

    if (
      turntableRef.current &&
      !runtime.reducedMotion &&
      config.autoRotateSpeed > 0 &&
      curPhase !== 'holding' &&
      !isSlicingOrSliced &&
      !isPointerDraggingRef.current
    ) {
      turntableRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed;
    }
  });

  const displayTitle =
    lang === 'en' && config.mainTitle === CARD60_DEFAULT_COPY.mainTitle
      ? COPY_I18N.en.mainTitle
      : lang === 'vi' && config.mainTitle === COPY_I18N.en.mainTitle
      ? COPY_I18N.vi.mainTitle
      : config.mainTitle;

  const displaySubtitle =
    lang === 'en' && config.subTitle === CARD60_DEFAULT_COPY.subTitle
      ? COPY_I18N.en.subTitle
      : lang === 'vi' && config.subTitle === COPY_I18N.en.subTitle
      ? COPY_I18N.vi.subTitle
      : config.subTitle;

  const displayExtinguished =
    lang === 'en' && config.extinguishedText === CARD60_DEFAULT_COPY.extinguishedText
      ? COPY_I18N.en.extinguishedText
      : lang === 'vi' && config.extinguishedText === COPY_I18N.en.extinguishedText
      ? COPY_I18N.vi.extinguishedText
      : config.extinguishedText;

  return (
    <group>
      <color ref={bgColorRef} attach="background" args={[config.backgroundColor]} />

      <ambientLight ref={ambientRef} intensity={styleLighting.ambient} />
      <directionalLight
        ref={keyLightRef}
        position={[3.6, 5.8, 4.4]}
        color={styleLighting.keyColor}
        intensity={styleLighting.key}
        castShadow
      />
      <directionalLight
        ref={rimLightRef}
        position={[-4.2, 3.2, -3.5]}
        color={styleLighting.rimColor}
        intensity={styleLighting.rim}
      />

      <group ref={turntableRef}>
        <TulipCake3D
          runtime={runtime}
          cakePrimaryColor={config.cakePrimaryColor}
          tulipColor={config.tulipColor}
          leafColor={config.leafColor}
          icingColor={config.icingColor}
          recipientName={config.recipientName}
          age={config.age}
          cakeInscription={config.cakeInscription}
          sliceAgeRef={sliceAgeRef}
          isSlicedRef={isSlicedRef}
        />

        <CandleAndMatch3D
          runtime={runtime}
          position={[0, CAKE_TOP_Y, -0.58]}
          candleScale={1}
          goldAccentColor={config.goldAccentColor}
          flameColor={config.flameColor}
          glowIntensity={config.glowIntensity}
          litAmountRef={litAmountRef}
          matchProgressRef={matchProgressRef}
          holdProgressRef={holdProgressRef}
          smokeAgeRef={smokeAgeRef}
          phaseRef={phaseRef}
          onCandlePointerDown={startHolding}
        />
      </group>

      <AtmosphereAndHud3D
        runtime={runtime}
        showBunting={config.showBunting}
        showSparkles={config.showSparkles}
        showFloatingPetals={config.showFloatingPetals}
        burstOnExtinguish={config.burstOnExtinguish}
        showLanguageToggle={config.showLanguageToggle}
        lang={lang}
        mainTitle={displayTitle}
        subTitle={displaySubtitle}
        extinguishedText={displayExtinguished}
        recipientName={config.recipientName}
        age={config.age}
        textColor={config.textColor}
        goldAccentColor={config.goldAccentColor}
        tulipColor={config.tulipColor}
        cakePrimaryColor={config.cakePrimaryColor}
        phaseRef={phaseRef}
        holdProgressRef={holdProgressRef}
        litAmountRef={litAmountRef}
        extinguishedAgeRef={extinguishedAgeRef}
        burstAgeRef={burstAgeRef}
        slashTrailRef={slashTrailRef}
        suppressHoldRef={suppressHoldRef}
        onToggleLanguage={() => setLang((p) => (p === 'vi' ? 'en' : 'vi'))}
        onRelight={resetSequence}
      />
    </group>
  );
};

export interface Card60StageProps {
  config: Card60SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card60Stage: React.FC<Card60StageProps> = ({ config, runtime, emit }) => {
  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: config.backgroundColor }}>
      <CardCanvasBoundary fallbackTitle="Card 60 — Bánh Kem Sinh Nhật 3D">
        <Canvas
          camera={{ position: [0, 2.55, 5.75], fov: 40 }}
          dpr={dpr}
          gl={{ antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <OrbitControls makeDefault />
            <Card60InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
        </Canvas>
      </CardCanvasBoundary>
    </div>
  );
};

export default Card60Stage;
