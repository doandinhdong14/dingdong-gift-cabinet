import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import { defaults, type CardLanguage, type EffectConfig } from './config';
import { BENTO_CAKE_TOP_Y, BentoCake3D } from './components/BentoCake3D';
import { CandleAndMatch3D } from './components/CandleAndMatch3D';
import {
  AtmosphereAndHud3D,
  type BentoPhase,
  type SlashTrailPoint,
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
    mainTitle: 'Chiếc bánh nhỏ xinh dành tặng cậu...',
    subTitle: 'Nhấn giữ màn hình để ước và thổi nến nhé 🌼',
    extinguishedText: 'Điều ước tuổi mới đã bay lên rồi...',
  },
  en: {
    mainTitle: 'A tiny bento cake made just for you...',
    subTitle: 'Hold anywhere on screen to blow out the candle 🌼',
    extinguishedText: 'Your birthday wish is on its way...',
  },
} as const;

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();

  const [lang, setLang] = useState<CardLanguage>(config.language);
  const turntableRef = useRef<THREE.Group>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const phaseRef = useRef<BentoPhase>(config.autoLightMatch ? 'lighting' : 'lit');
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
  const slicePlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.32), []);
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

  // Configure OrbitControls + Hold-Anywhere + Fruit-Ninja Slice Swipe
  useEffect(() => {
    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.target.set(0, 0.2, 0);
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
        if (dir.lengthSq() < 0.01) dir.set(0, 0.44, 0.9).normalize();
        camera.position.copy(dir.multiplyScalar(targetDist));
        camera.updateProjectionMatrix();
      }
    }
  }, [viewport.width, viewport.height, camera]);

  // Keyboard Space/Enter: hold to blow out, then press Space/Enter to slice!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (phaseRef.current === 'lit') {
          e.preventDefault();
          startHolding();
        } else if (phaseRef.current === 'slicing') {
          e.preventDefault();
          slashTrailRef.current = [
            { pos: new THREE.Vector3(-0.9, 0.36, 0.4), birth: performance.now() / 1000 },
            { pos: new THREE.Vector3(0, 0.36, 0), birth: performance.now() / 1000 },
            { pos: new THREE.Vector3(0.9, 0.36, -0.4), birth: performance.now() / 1000 },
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
      case 'morning-bakery':
        return { ambient: 1.05, key: 1.15, rim: 0.7, keyColor: '#fff6eb', rimColor: '#ffd6dd' };
      case 'peach-sunset':
        return { ambient: 0.56, key: 1.0, rim: 0.85, keyColor: '#ffcf9e', rimColor: '#ffa399' };
      case 'berry-latte':
        return { ambient: 0.48, key: 0.85, rim: 0.75, keyColor: '#ffe7ee', rimColor: '#f598b3' };
      case 'cozy-bento-night':
      default:
        return { ambient: 0.46, key: 0.76, rim: 0.65, keyColor: '#fff0e0', rimColor: '#f5b8c2' };
    }
  }, [config.visualStyle]);

  const baseBgColor = useMemo(() => new THREE.Color(config.backgroundColor), [config.backgroundColor]);
  const darkBgColor = useMemo(() => new THREE.Color('#040202'), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useEffectFrame(runtime, ({ deltaSeconds }) => {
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
          emit({ type: 'complete', runId: runtime.runId });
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
    lang === 'en' && config.mainTitle === defaults.mainTitle
      ? COPY_I18N.en.mainTitle
      : lang === 'vi' && config.mainTitle === COPY_I18N.en.mainTitle
      ? COPY_I18N.vi.mainTitle
      : config.mainTitle;

  const displaySubtitle =
    lang === 'en' && config.subTitle === defaults.subTitle
      ? COPY_I18N.en.subTitle
      : lang === 'vi' && config.subTitle === COPY_I18N.en.subTitle
      ? COPY_I18N.vi.subTitle
      : config.subTitle;

  const displayExtinguished =
    lang === 'en' && config.extinguishedText === defaults.extinguishedText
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
        position={[3.2, 5.5, 4.2]}
        color={styleLighting.keyColor}
        intensity={styleLighting.key}
        castShadow
      />
      <directionalLight
        ref={rimLightRef}
        position={[-4.0, 3.0, -3.5]}
        color={styleLighting.rimColor}
        intensity={styleLighting.rim}
      />

      <group ref={turntableRef}>
        <BentoCake3D
          runtime={runtime}
          cakeBaseColor={config.cakeBaseColor}
          blushCenterColor={config.blushCenterColor}
          boxColor={config.boxColor}
          icingColor={config.icingColor}
          recipientName={config.recipientName}
          age={config.age}
          sliceAgeRef={sliceAgeRef}
          isSlicedRef={isSlicedRef}
        />

        <CandleAndMatch3D
          runtime={runtime}
          position={[0, BENTO_CAKE_TOP_Y, -0.52]}
          candleScale={0.86}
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
        showFloatingDaisies={config.showFloatingDaisies}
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
        blushCenterColor={config.blushCenterColor}
        cakeBaseColor={config.cakeBaseColor}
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
