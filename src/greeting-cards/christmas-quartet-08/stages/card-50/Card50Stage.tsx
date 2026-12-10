import React, { useMemo, useRef, useEffect, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card50SyncedConfig } from '../../config';
import { buildStorybookTreeData } from './utils/treeBuilder';
import { WinterBackdrop } from './components/WinterBackdrop';
import { SnowHill3D } from './components/SnowHill3D';
import { SoftSnowfall } from './components/SoftSnowfall';
import { StorybookTree3D } from './components/StorybookTree3D';
import { FairyGarland3D } from './components/FairyGarland3D';
import { StarTopper3D } from './components/StarTopper3D';
import { CaptionPlaque3D } from './components/CaptionPlaque3D';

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

interface Card50InnerProps {
  config: Card50SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const Card50InnerScene: React.FC<Card50InnerProps> = ({ config, runtime, emit }) => {
  const treeGroupRef = useRef<THREE.Group>(null);
  const { viewport, controls, gl, camera } = useThree();

  const introProgressRef = useRef<number>(runtime.reducedMotion ? 1.0 : 0.2);
  const pulseTimeRef = useRef<number>(0);
  const completedRunRef = useRef<string>('');
  const isDraggingRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const qualityMultiplier = useMemo(() => {
    if (runtime.quality === 'low') return 0.6;
    if (runtime.quality === 'medium') return 0.85;
    return 1.0;
  }, [runtime.quality]);

  const treeData = useMemo(
    () =>
      buildStorybookTreeData(
        {
          treeHeight: config.treeHeight,
          treeWidth: config.treeWidth,
          tierCount: config.tierCount,
          foliageColor: config.foliageColor,
          foliageHighlightColor: config.foliageHighlightColor,
          trunkColor: config.trunkColor,
          garlandEnabled: config.garlandEnabled,
          garlandTurns: config.garlandTurns,
          bulbCount: config.bulbCount,
          seed: config.seed,
        },
        qualityMultiplier
      ),
    [
      config.treeHeight,
      config.treeWidth,
      config.tierCount,
      config.foliageColor,
      config.foliageHighlightColor,
      config.trunkColor,
      config.garlandEnabled,
      config.garlandTurns,
      config.bulbCount,
      config.seed,
      qualityMultiplier,
    ]
  );

  // Reset warm light-up shimmer when Replay triggers
  useEffect(() => {
    introProgressRef.current = runtime.reducedMotion ? 1.0 : 0.2;
    completedRunRef.current = '';
    if (treeGroupRef.current) {
      treeGroupRef.current.rotation.y = 0;
    }
  }, [runtime.runId, runtime.reducedMotion]);

  // Configure smooth 360° OrbitControls and tap-to-sparkle interaction
  useEffect(() => {
    if (controls) {
      const oc = controls as unknown as OrbitControlsHandle;
      oc.target.set(0, 0.14, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.92;
      oc.enablePan = false;
      oc.minDistance = 2.7;
      oc.maxDistance = 12.5;
      oc.minPolarAngle = 0.20;
      oc.maxPolarAngle = Math.PI * 0.545;
      oc.update();
    }

    const domEl = gl.domElement;
    if (!domEl) return;

    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';

    const handlePointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      domEl.style.cursor = 'grabbing';
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDraggingRef.current = false;
      domEl.style.cursor = 'grab';

      const dist = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (dist < 6) {
        pulseTimeRef.current = 0.001;
        emit({ type: 'interaction', name: 'tree-warm-glow', stageId: 'card-50' });
      }
    };

    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [controls, gl, emit]);

  // Adjust camera distance smoothly for narrow portrait viewports or tall trees
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const heightZoom = Math.max(1.0, config.treeHeight / 3.5);
    const aspectZoom = aspect < 0.78 ? 1.18 : 1.0;
    const targetDist = 7.15 * heightZoom * aspectZoom;
    const currentDist = camera.position.length();

    if (Math.abs(currentDist - targetDist) > 0.45 && !isDraggingRef.current) {
      const dir = camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.05, 1).normalize();
      camera.position.copy(dir.multiplyScalar(targetDist));
      camera.updateProjectionMatrix();
    }
  }, [viewport.width, viewport.height, config.treeHeight, camera]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (introProgressRef.current < 1.0) {
      introProgressRef.current = Math.min(1.0, introProgressRef.current + deltaSeconds / 0.95);
      if (introProgressRef.current >= 1.0 && completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId, stageId: 'card-50' });
      }
    } else if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-50' });
    }

    if (pulseTimeRef.current > 0) {
      pulseTimeRef.current += deltaSeconds;
      if (pulseTimeRef.current > 1.85) {
        pulseTimeRef.current = 0;
      }
    }

    if (treeGroupRef.current && !runtime.reducedMotion) {
      if (config.autoRotate && !isDraggingRef.current) {
        treeGroupRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed * 0.55;
      }

      if (config.breezeSway) {
        treeGroupRef.current.rotation.z = Math.sin(elapsedSeconds * 0.78) * 0.0065;
        treeGroupRef.current.rotation.x = Math.cos(elapsedSeconds * 0.62) * 0.0045;
      } else {
        treeGroupRef.current.rotation.z = 0;
        treeGroupRef.current.rotation.x = 0;
      }
    }
  });

  const responsiveScale = useMemo(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (aspect < 0.78) {
      return Math.min(1.0, aspect / 0.78) * 0.94;
    }
    return 1.0;
  }, [viewport.width, viewport.height]);

  return (
    <>
      <color attach="background" args={[config.skyTopColor]} />
      <fog attach="fog" args={[config.skyHorizonColor, 13.5, 25.0]} />

      {/* Soft Storybook Overcast Winter Sky + Warm Fairy Light Illumination */}
      <hemisphereLight args={['#e6f0f2', '#4c665a', 0.82]} />
      <directionalLight position={[-3.8, 3.6, -4.0]} intensity={0.48} color="#d6e7ec" />
      <pointLight
        position={[0, treeData.metrics.starY, 0.35]}
        intensity={1.0 * config.lightGlow}
        distance={4.4}
        decay={2}
        color={config.starColor}
      />
      <pointLight
        position={[0, 0.15, 1.65]}
        intensity={0.78 * config.lightGlow}
        distance={4.8}
        decay={2}
        color={config.lightColor}
      />

      {/* Full 360° Misty Slate-Blue Gouache Sky Dome */}
      <WinterBackdrop
        skyTopColor={config.skyTopColor}
        skyHorizonColor={config.skyHorizonColor}
      />

      {/* Rolling Creamy Snow Hill Ground */}
      <SnowHill3D snowHillColor={config.snowHillColor} seed={config.seed} />

      {/* Soft Painted White Falling Snowflakes */}
      <SoftSnowfall
        snowEnabled={config.snowEnabled}
        snowCount={config.snowCount}
        snowSpeed={config.snowSpeed}
        seed={config.seed}
        runtime={runtime}
      />

      {/* Centerpiece 3D Storybook Pine Tree, Fairy Lights & Star Topper */}
      <group scale={responsiveScale}>
        <group ref={treeGroupRef}>
          <StorybookTree3D
            treeData={treeData}
            config={config}
            runtime={runtime}
            pulseTimeRef={pulseTimeRef}
          />

          <FairyGarland3D
            treeData={treeData}
            config={config}
            runtime={runtime}
            introProgressRef={introProgressRef}
            pulseTimeRef={pulseTimeRef}
          />

          <StarTopper3D
            starY={treeData.metrics.starY}
            config={config}
            runtime={runtime}
            introProgressRef={introProgressRef}
            pulseTimeRef={pulseTimeRef}
          />
        </group>

        <CaptionPlaque3D
          visible={config.showCaption}
          titleText={config.titleText}
          subtitleText={config.subtitleText}
          yPosition={treeData.metrics.hillCrestY - 0.16}
        />
      </group>
    </>
  );
};


export interface Card50StageProps {
  config: Card50SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card50Stage: React.FC<Card50StageProps> = ({ config, runtime, emit }) => {
  return (
    <CardCanvasBoundary fallbackTitle="Không thể tải Cây thông Cổ tích 3D (Card 50)">
      <div style={{ width: '100%', height: '100%', backgroundColor: config.skyTopColor }}>
        <Canvas
          camera={{ fov: 44, position: [0, 0.35, 7.2] }}
          dpr={runtime.quality === 'low' ? [1, 1] : [1, 1.75]}
          gl={{
            antialias: runtime.quality !== 'low',
            powerPreference: runtime.quality === 'low' ? 'low-power' : 'high-performance',
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <OrbitControls makeDefault enableDamping dampingFactor={0.06} enablePan={false} minDistance={2.7} maxDistance={12.5} />
          <Suspense fallback={null}>
            <Card50InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
        </Canvas>
      </div>
    </CardCanvasBoundary>
  );
};
