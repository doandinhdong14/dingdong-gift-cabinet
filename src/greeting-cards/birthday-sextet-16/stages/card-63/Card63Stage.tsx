import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import { CARD63_DEFAULT_COPY, type Card63Language as CardLanguage, type Card63SyncedConfig } from '../../config';
import { UNIVERSE_CAKE_TOP_Y, UniverseDuoCake3D } from './components/UniverseDuoCake3D';
import { CandleAndMatch3D } from './components/CandleAndMatch3D';
import { AtmosphereAndHud3D } from './components/AtmosphereAndHud3D';

type CandlePhase = 'lighting' | 'lit' | 'holding' | 'extinguished';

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
    mainTitle: 'Cả vũ trụ nhỏ đang chờ điều ước của cậu...',
    subTitle: 'Giữ màn hình để thổi tắt nến giữa bầu trời sao ✨',
    extinguishedText: 'Ngọn nến đã tắt... Tỏa sáng như cả vũ trụ nhé!',
  },
  en: {
    mainTitle: 'A whole little universe is wishing you...',
    subTitle: 'Hold anywhere on screen to blow out the candle ✨',
    extinguishedText: 'The candle is out... Shine bright, my universe!',
  },
} as const;

const Card63InnerScene: React.FC<{ config: Card63SyncedConfig; runtime: CardRuntime; emit: (event: CardEvent) => void }> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();

  const [lang, setLang] = useState<CardLanguage>(config.language);
  const turntableRef = useRef<THREE.Group>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const phaseRef = useRef<CandlePhase>(config.autoLightMatch ? 'lighting' : 'lit');
  const matchProgressRef = useRef<number>(config.autoLightMatch ? 0 : 1);
  const litAmountRef = useRef<number>(config.autoLightMatch ? 0 : 1);
  const holdProgressRef = useRef<number>(0);
  const smokeAgeRef = useRef<number>(0);
  const burstAgeRef = useRef<number>(-1);
  const completedRunRef = useRef<string>('');
  const isPointerDraggingRef = useRef<boolean>(false);
  const suppressHoldRef = useRef<boolean>(false);

  useEffect(() => {
    setLang(config.language);
  }, [config.language]);

  const resetSequence = useCallback(() => {
    completedRunRef.current = '';
    holdProgressRef.current = 0;
    smokeAgeRef.current = 0;
    burstAgeRef.current = -1;
    if (config.autoLightMatch) {
      phaseRef.current = 'lighting';
      matchProgressRef.current = 0;
      litAmountRef.current = 0;
    } else {
      phaseRef.current = 'lit';
      matchProgressRef.current = 1;
      litAmountRef.current = 1;
    }
  }, [config.autoLightMatch]);

  useEffect(() => {
    resetSequence();
  }, [runtime.runId, config.autoLightMatch, resetSequence]);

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
    let downX = 0;
    let downY = 0;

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
      if (suppressHoldRef.current) {
        suppressHoldRef.current = false;
        return;
      }
      if (phaseRef.current === 'lit') {
        holdCandidate = true;
        clearHoldTimer();
        holdTimer = window.setTimeout(() => {
          if (holdCandidate && phaseRef.current === 'lit') {
            if (oc) oc.enabled = false;
            phaseRef.current = 'holding';
          }
        }, 120);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (holdCandidate && phaseRef.current === 'lit') {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) {
          holdCandidate = false;
          clearHoldTimer();
        }
      }
    };

    const onUp = () => {
      isPointerDraggingRef.current = false;
      holdCandidate = false;
      suppressHoldRef.current = false;
      clearHoldTimer();
      if (oc) oc.enabled = true;
      if (phaseRef.current === 'holding') {
        phaseRef.current = 'lit';
      }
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
  }, [controls, gl]);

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

  const startHolding = useCallback(() => {
    if (phaseRef.current !== 'lit') return;
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) oc.enabled = false;
    phaseRef.current = 'holding';
  }, [controls]);

  const stopHolding = useCallback(() => {
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) oc.enabled = true;
    if (phaseRef.current === 'holding') {
      phaseRef.current = 'lit';
    }
  }, [controls]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current === 'lit') {
        e.preventDefault();
        startHolding();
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
  }, [startHolding, stopHolding]);

  const styleLighting = useMemo(() => {
    switch (config.visualStyle) {
      case 'cloud-daylight':
        return { ambient: 1.05, key: 1.15, rim: 0.72, keyColor: '#ffffff', rimColor: '#cbe6f5' };
      case 'nebula-violet':
        return { ambient: 0.48, key: 0.85, rim: 0.85, keyColor: '#f5ebff', rimColor: '#c7a4ff' };
      case 'aurora-mint':
        return { ambient: 0.48, key: 0.85, rim: 0.82, keyColor: '#e8fffb', rimColor: '#78e0d8' };
      case 'cosmic-indigo':
      default:
        return { ambient: 0.46, key: 0.82, rim: 0.72, keyColor: '#f4f7ff', rimColor: '#9bc8ff' };
    }
  }, [config.visualStyle]);

  const baseBgColor = useMemo(() => new THREE.Color(config.backgroundColor), [config.backgroundColor]);
  const darkBgColor = useMemo(() => new THREE.Color('#020308'), []);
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
        phaseRef.current = 'extinguished';
        litAmountRef.current = 0;
        smokeAgeRef.current = 0;
        burstAgeRef.current = 0;
        const oc = controls as unknown as OrbitControlsHandle | undefined;
        if (oc) oc.enabled = true;

        emit({ type: 'interaction', name: 'candle-extinguished' });
        if (completedRunRef.current !== runtime.runId) {
          completedRunRef.current = runtime.runId;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-63' });
        }
      }
    }

    if (phase === 'lit' && holdProgressRef.current > 0) {
      const nextHold = Math.max(0, holdProgressRef.current - deltaSeconds / 0.34);
      holdProgressRef.current = nextHold;
      litAmountRef.current = Math.max(0.14, 1 - nextHold * 0.82);
    }

    if (phase === 'extinguished') {
      smokeAgeRef.current += deltaSeconds;
      if (burstAgeRef.current >= 0) {
        burstAgeRef.current += deltaSeconds;
      }
    }

    const isExt = phaseRef.current === 'extinguished';
    const dimFactor = isExt
      ? Math.max(0.02, 0.09 - smokeAgeRef.current * 0.06)
      : Math.max(0.04, (0.62 + litAmountRef.current * 0.38) * (1 - holdProgressRef.current * 0.92));

    if (bgColorRef.current) {
      const bgMix = isExt ? 0.92 : holdProgressRef.current * 0.88;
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
      phaseRef.current !== 'holding' &&
      !isPointerDraggingRef.current
    ) {
      turntableRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed;
    }
  });

  const displayTitle =
    lang === 'en' && config.mainTitle === CARD63_DEFAULT_COPY.mainTitle
      ? COPY_I18N.en.mainTitle
      : lang === 'vi' && config.mainTitle === COPY_I18N.en.mainTitle
      ? COPY_I18N.vi.mainTitle
      : config.mainTitle;

  const displaySubtitle =
    lang === 'en' && config.subTitle === CARD63_DEFAULT_COPY.subTitle
      ? COPY_I18N.en.subTitle
      : lang === 'vi' && config.subTitle === COPY_I18N.en.subTitle
      ? COPY_I18N.vi.subTitle
      : config.subTitle;

  const displayExtinguished =
    lang === 'en' && config.extinguishedText === CARD63_DEFAULT_COPY.extinguishedText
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
        position={[3.4, 5.8, 4.4]}
        color={styleLighting.keyColor}
        intensity={styleLighting.key}
        castShadow
      />
      <directionalLight
        ref={rimLightRef}
        position={[-4.0, 3.2, -3.5]}
        color={styleLighting.rimColor}
        intensity={styleLighting.rim}
      />

      <group ref={turntableRef}>
        <UniverseDuoCake3D
          runtime={runtime}
          skyBlueColor={config.skyBlueColor}
          creamBottomColor={config.creamBottomColor}
          sunCenterColor={config.sunCenterColor}
          planetColor={config.planetColor}
          pipedTextColor={config.pipedTextColor}
          recipientName={config.recipientName}
          age={config.age}
          universePhrase={config.universePhrase}
        />

        <CandleAndMatch3D
          runtime={runtime}
          position={[0.52, UNIVERSE_CAKE_TOP_Y, -0.44]}
          candleScale={0.94}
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
        showCosmicOrbits={config.showCosmicOrbits}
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
        skyBlueColor={config.skyBlueColor}
        planetColor={config.planetColor}
        phaseRef={phaseRef}
        holdProgressRef={holdProgressRef}
        litAmountRef={litAmountRef}
        smokeAgeRef={smokeAgeRef}
        burstAgeRef={burstAgeRef}
        suppressHoldRef={suppressHoldRef}
        onToggleLanguage={() => setLang((p) => (p === 'vi' ? 'en' : 'vi'))}
        onRelight={resetSequence}
      />
    </group>
  );
};

export interface Card63StageProps {
  config: Card63SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card63Stage: React.FC<Card63StageProps> = ({ config, runtime, emit }) => {
  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: config.backgroundColor }}>
      <CardCanvasBoundary fallbackTitle="Card 63 — Bánh Kem Sinh Nhật 3D">
        <Canvas
          camera={{ position: [0, 2.55, 5.75], fov: 40 }}
          dpr={dpr}
          gl={{ antialias: runtime.quality !== 'low', powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <OrbitControls makeDefault />
            <Card63InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
        </Canvas>
      </CardCanvasBoundary>
    </div>
  );
};

export default Card63Stage;
