import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { useCard70FontsReady } from './utils/fontLoader';
import { isValidCakeSlash, type Card70Phase, type SlashLine } from './utils/card70Math';
import {
  createCakeTopTexture,
  createCandleTexture,
  createPhotoFaceTexture,
  createPolaroidCardTexture,
} from './utils/textures3D';
import { PhotoDoubleCube3D } from './components/PhotoDoubleCube3D';
import { BirthdayPhotoCake3D } from './components/BirthdayPhotoCake3D';
import { CelebrationBurstAndTunnel3D } from './components/CelebrationBurstAndTunnel3D';
import { DecorStickersLayer } from './components/DecorStickersLayer';
import { TornLetterModal } from './components/TornLetterModal';
import './card70.css';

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

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  useCard70FontsReady();

  const { controls, camera, gl, viewport } = useThree();
  const bgRootRef = useRef<Root | null>(null);
  const fgRootRef = useRef<Root | null>(null);

  const [phase, setPhase] = useState<Card70Phase>('cube');
  const [headlineKey, setHeadlineKey] = useState(1);
  const [cutsDone, setCutsDone] = useState(0);
  const [completedSlashes, setCompletedSlashes] = useState<SlashLine[]>([]);
  const [liveTrail, setLiveTrail] = useState<Array<{ x: number; y: number }>>([]);

  const [photoTextures, setPhotoTextures] = useState<THREE.Texture[]>([]);
  const [cakeSideTextures, setCakeSideTextures] = useState<THREE.Texture[]>([]);
  const [focusTexture, setFocusTexture] = useState<THREE.Texture | null>(null);
  const [polaroidTextures, setPolaroidTextures] = useState<THREE.Texture[]>([]);
  const [topCapTexture, setTopCapTexture] = useState<THREE.Texture | null>(null);
  const [bottomCapTexture, setBottomCapTexture] = useState<THREE.Texture | null>(null);
  const [candleTexture, setCandleTexture] = useState<THREE.Texture | null>(null);

  const phaseRef = useRef<Card70Phase>(phase);
  phaseRef.current = phase;

  const cutsDoneRef = useRef(cutsDone);
  cutsDoneRef.current = cutsDone;

  const blowProgressRef = useRef(0);
  const splitProgressRef = useRef(0);
  const cakeOpacityRef = useRef(1);
  const completedRunRef = useRef('');
  const isUserOrbitingRef = useRef(false);
  const camTargetPosRef = useRef(new THREE.Vector3(0, 0.35, 5.4));
  const camLookAtRef = useRef(new THREE.Vector3(0, -0.08, 0));
  const camTransitioningRef = useRef(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipePointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const timeoutIdsRef = useRef<number[]>([]);

  const clearScheduledTimeouts = useCallback(() => {
    timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutIdsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutIdsRef.current.push(id);
    return id;
  }, []);

  // Configure transparent canvas and dedicated DOM roots behind (z=1) & in front of (z=10) WebGL canvas
  useEffect(() => {
    gl.setClearColor(0x000000, 0);
    const canvasEl = gl.domElement;
    canvasEl.style.position = 'relative';
    canvasEl.style.zIndex = '2';
    canvasEl.style.touchAction = 'none';

    const parent = canvasEl.parentElement;
    if (!parent) return;

    const bgHost = document.createElement('div');
    bgHost.className = 'c70-dom-bg-host';
    bgHost.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;';

    const fgHost = document.createElement('div');
    fgHost.className = 'c70-dom-fg-host';
    fgHost.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:10;overflow:hidden;';

    parent.appendChild(bgHost);
    parent.appendChild(fgHost);

    const bgRoot = createRoot(bgHost);
    const fgRoot = createRoot(fgHost);
    bgRootRef.current = bgRoot;
    fgRootRef.current = fgRoot;

    return () => {
      bgRootRef.current = null;
      fgRootRef.current = null;
      window.setTimeout(() => {
        bgRoot.unmount();
        fgRoot.unmount();
        bgHost.remove();
        fgHost.remove();
      }, 0);
    };
  }, [gl]);

  // Load photo textures cleanly whenever config.photos changes
  const photoUrlsKey = useMemo(
    () => config.photos.map((p) => p.url).join('|'),
    [config.photos]
  );

  useEffect(() => {
    let cancelled = false;
    const createdTextures: THREE.Texture[] = [];

    const loadAll = async () => {
      const urls = config.photos.map((p) => p.url);
      const faceList = await Promise.all(urls.map((u) => createPhotoFaceTexture(u, 512, 3)));
      const cakeSideList = await Promise.all(urls.map((u) => createPhotoFaceTexture(u, 512, 0)));
      const focusTex = await createPhotoFaceTexture(urls[1] ?? urls[0] ?? '', 512, 16);
      const polaroidList = await Promise.all(
        urls.map((u) => createPolaroidCardTexture(u, 384, 460))
      );
      const topCap = await createCakeTopTexture(urls[0] ?? '', 512);
      const candleTex = await createCandleTexture(urls[2] ?? urls[0] ?? '');

      createdTextures.push(...faceList, ...cakeSideList, focusTex, ...polaroidList, topCap, candleTex);

      if (cancelled) {
        createdTextures.forEach((t) => t.dispose());
        return;
      }

      setPhotoTextures(faceList);
      setCakeSideTextures(cakeSideList);
      setFocusTexture(focusTex);
      setPolaroidTextures(polaroidList);
      setTopCapTexture(topCap);
      setBottomCapTexture(topCap);
      setCandleTexture(candleTex);
    };

    loadAll();

    return () => {
      cancelled = true;
      createdTextures.forEach((t) => t.dispose());
    };
  }, [photoUrlsKey, config.photos]);

  // Reset full sequence on Replay (runtime.runId)
  useEffect(() => {
    clearScheduledTimeouts();
    completedRunRef.current = '';
    blowProgressRef.current = 0;
    splitProgressRef.current = 0;
    cakeOpacityRef.current = 1;
    setPhase('cube');
    setCutsDone(0);
    setCompletedSlashes([]);
    setLiveTrail([]);
    setHeadlineKey((k) => k + 1);
  }, [runtime.runId, clearScheduledTimeouts]);

  useEffect(() => {
    return () => clearScheduledTimeouts();
  }, [clearScheduledTimeouts]);

  // Smooth camera target presets per phase + OrbitControls configuration
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const portraitDistBoost = aspect < 0.8 ? 1.32 : aspect < 1.05 ? 1.12 : 1.0;

    if (phase === 'cube' || phase === 'focus') {
      camTargetPosRef.current.set(0, 0.25, 5.75 * portraitDistBoost);
      camLookAtRef.current.set(0, -0.18, 0);
    } else if (phase === 'cake' || phase === 'blowing' || phase === 'cutting') {
      camTargetPosRef.current.set(0, 1.55, 6.45 * portraitDistBoost);
      camLookAtRef.current.set(0, -0.15, 0);
    } else if (phase === 'splitting' || phase === 'letter' || phase === 'closing') {
      camTargetPosRef.current.set(0, 2.75, 5.55 * portraitDistBoost);
      camLookAtRef.current.set(0, -0.18, 0);
    } else if (phase === 'celebrate') {
      camTargetPosRef.current.set(0, 0.08, 6.25 * portraitDistBoost);
      camLookAtRef.current.set(0, 0, 0);
    }
    camTransitioningRef.current = true;

    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.85;
      oc.enablePan = false;
      oc.minDistance = 3.2;
      oc.maxDistance = 11.0;
      oc.minPolarAngle = 0.22;
      oc.maxPolarAngle = Math.PI * 0.62;
      oc.enabled = phase === 'cube' || phase === 'cake';
      oc.update();
    }
  }, [phase, controls, viewport.width, viewport.height]);

  // Track orbit drag & slash swipe gestures on canvas
  useEffect(() => {
    const domEl = gl.domElement;
    if (!domEl) return;

    const getLocalCoords = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (phaseRef.current === 'cutting') {
        if (cutsDoneRef.current >= config.cutsRequired) return;
        const pt = getLocalCoords(e);
        swipeStartRef.current = { x: pt.x, y: pt.y };
        swipePointsRef.current = [{ x: pt.x, y: pt.y }];
        setLiveTrail([{ x: pt.x, y: pt.y }]);
        domEl.style.cursor = 'crosshair';
        return;
      }

      if (phaseRef.current === 'cube' || phaseRef.current === 'cake') {
        isUserOrbitingRef.current = true;
        camTransitioningRef.current = false;
        domEl.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (phaseRef.current !== 'cutting' || !swipeStartRef.current) return;
      const pt = getLocalCoords(e);
      const pts = swipePointsRef.current;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
        pts.push({ x: pt.x, y: pt.y });
        if (pts.length > 28) pts.shift();
        setLiveTrail([...pts]);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (phaseRef.current === 'cutting' && swipeStartRef.current) {
        const pt = getLocalCoords(e);
        const start = swipeStartRef.current;
        swipeStartRef.current = null;
        swipePointsRef.current = [];
        setLiveTrail([]);

        // Cake active region centered in canvas
        const cakeRect = {
          left: pt.width * 0.24,
          right: pt.width * 0.76,
          top: pt.height * 0.28,
          bottom: pt.height * 0.84,
        };

        if (isValidCakeSlash(start.x, start.y, pt.x, pt.y, cakeRect)) {
          if (cutsDoneRef.current >= config.cutsRequired) return;
          const nextCount = Math.min(config.cutsRequired, cutsDoneRef.current + 1);
          const angleRad = Math.atan2(pt.y - start.y, pt.x - start.x);
          setCompletedSlashes((prev) => [
            ...prev,
            {
              id: Date.now() + nextCount,
              x1: start.x,
              y1: start.y,
              x2: pt.x,
              y2: pt.y,
              angleRad,
            },
          ]);
          setCutsDone(nextCount);
          emit({
            type: 'interaction',
            name: 'cake-slash',
            payload: { count: nextCount, required: config.cutsRequired },
          });

          if (nextCount >= config.cutsRequired) {
            scheduleTimeout(() => {
              setCompletedSlashes([]);
              setPhase('splitting');
            }, 260);
          }
        }
        return;
      }

      isUserOrbitingRef.current = false;
      if (phaseRef.current === 'cube' || phaseRef.current === 'cake') {
        domEl.style.cursor = 'grab';
      }
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, config.cutsRequired, emit, scheduleTimeout]);

  // Smooth camera glide when phase transitions
  useEffectFrame(runtime, ({ deltaSeconds }) => {
    if (camTransitioningRef.current && !isUserOrbitingRef.current) {
      const alpha = runtime.reducedMotion ? 1 : 1 - Math.exp(-5.5 * deltaSeconds);
      camera.position.lerp(camTargetPosRef.current, alpha);
      const oc = controls as unknown as OrbitControlsHandle | undefined;
      if (oc) {
        oc.target.lerp(camLookAtRef.current, alpha);
        oc.update();
      } else {
        camera.lookAt(camLookAtRef.current);
      }
      if (camera.position.distanceTo(camTargetPosRef.current) < 0.025) {
        camTransitioningRef.current = false;
      }
    }
  });

  const handleSelectCube = useCallback(() => {
    if (phaseRef.current !== 'cube') return;
    emit({ type: 'interaction', name: 'cube-clicked' });
    setPhase('focus');
  }, [emit]);

  const handleFocusComplete = useCallback(() => {
    setHeadlineKey((k) => k + 1);
    setPhase('cake');
  }, []);

  const handleBlowCandle = useCallback(() => {
    if (phaseRef.current !== 'cake') return;
    emit({ type: 'interaction', name: 'candle-blow' });
    setPhase('blowing');
  }, [emit]);

  const handleBlowComplete = useCallback(() => {
    setCutsDone(0);
    setCompletedSlashes([]);
    setPhase('cutting');
    if (gl.domElement) {
      gl.domElement.style.cursor = 'crosshair';
    }
  }, [gl.domElement]);

  const handleSplitComplete = useCallback(() => {
    scheduleTimeout(() => {
      setPhase('letter');
      emit({ type: 'reveal', runId: runtime.runId });
    }, 620);
  }, [scheduleTimeout, emit, runtime.runId]);

  const handleCloseLetter = useCallback(() => {
    if (phaseRef.current !== 'letter') return;
    emit({ type: 'interaction', name: 'letter-closed' });
    setPhase('closing');
    scheduleTimeout(() => {
      setPhase('celebrate');
      if (completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId });
      }
    }, 360);
  }, [emit, runtime.runId, scheduleTimeout]);

  const liveTrailString = useMemo(
    () => liveTrail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    [liveTrail]
  );

  // Sync DOM layers outside R3F reconciler
  useEffect(() => {
    if (bgRootRef.current) {
      bgRootRef.current.render(
        <div className="c70-overlay-root" style={{ pointerEvents: 'none' }}>
          <DecorStickersLayer
            config={config}
            phase={phase}
            isPaused={runtime.isPaused}
            reducedMotion={runtime.reducedMotion}
            headlineKey={headlineKey}
          />
        </div>
      );
    }

    if (fgRootRef.current) {
      fgRootRef.current.render(
        <div className="c70-overlay-root" style={{ pointerEvents: 'none' }}>
          {(completedSlashes.length > 0 || liveTrail.length > 1) && (
            <svg className="c70-slash-svg" aria-hidden="true">
              <defs>
                <filter id="c70SlashGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {completedSlashes.map((sl) => (
                <g key={sl.id} filter="url(#c70SlashGlow)">
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke={config.cutSlashColor}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    opacity="0.95"
                  />
                </g>
              ))}
              {liveTrail.length > 1 && (
                <g filter="url(#c70SlashGlow)">
                  <polyline
                    points={liveTrailString}
                    fill="none"
                    stroke={config.cutSlashColor}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.82"
                  />
                  <polyline
                    points={liveTrailString}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </svg>
          )}

          {(phase === 'cake' || phase === 'cutting') && (
            <div className="c70-bottom-pill-wrap">
              {phase === 'cake' ? (
                <button
                  type="button"
                  className="c70-blow-btn"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleBlowCandle}
                >
                  <span role="img" aria-hidden="true">
                    🔥
                  </span>
                  <span>{config.blowButtonText}</span>
                </button>
              ) : (
                <div className="c70-cut-pill">
                  <span>{config.cutPromptText} —</span>
                  <span className="c70-cut-badge">
                    {cutsDone}/{config.cutsRequired}
                  </span>
                </div>
              )}
            </div>
          )}

          <TornLetterModal
            config={config}
            phase={phase}
            isPaused={runtime.isPaused}
            reducedMotion={runtime.reducedMotion}
            speed={runtime.speed}
            onClose={handleCloseLetter}
          />
        </div>
      );
    }
  }, [
    config,
    phase,
    runtime.isPaused,
    runtime.reducedMotion,
    runtime.speed,
    headlineKey,
    completedSlashes,
    liveTrail.length,
    liveTrailString,
    cutsDone,
    handleBlowCandle,
    handleCloseLetter,
  ]);

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[3.2, 5.4, 4.6]} intensity={0.95} color="#fff7f2" />
      <directionalLight position={[-3.5, 2.0, -3.0]} intensity={0.35} color="#ffdbe6" />

      <PhotoDoubleCube3D
        runtime={runtime}
        phase={phase}
        photoTextures={photoTextures}
        focusTexture={focusTexture}
        spinSpeed={config.cubeSpinSpeed}
        autoPeek={config.cubeAutoPeek}
        onSelectCube={handleSelectCube}
        onFocusComplete={handleFocusComplete}
      />

      <BirthdayPhotoCake3D
        runtime={runtime}
        phase={phase}
        photoTextures={cakeSideTextures.length > 0 ? cakeSideTextures : photoTextures}
        topCapTexture={topCapTexture}
        bottomCapTexture={bottomCapTexture}
        candleTexture={candleTexture}
        spinSpeed={config.cakeSpinSpeed}
        flameColor={config.flameColor}
        spongeColor={config.spongeColor}
        cutsDone={cutsDone}
        cutsRequired={config.cutsRequired}
        blowProgressRef={blowProgressRef}
        splitProgressRef={splitProgressRef}
        cakeOpacityRef={cakeOpacityRef}
        onBlowComplete={handleBlowComplete}
        onSplitComplete={handleSplitComplete}
      />

      <CelebrationBurstAndTunnel3D
        runtime={runtime}
        active={phase === 'celebrate'}
        polaroidTextures={polaroidTextures}
        confettiIntensity={config.confettiIntensity}
        tunnelSpeed={config.polaroidTunnelSpeed}
        seed={config.seed}
      />
    </>
  );
};
