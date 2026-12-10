import React, { useRef, useEffect, useState, useCallback, Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card14SyncedConfig } from '../../config';
import { LedTreePoints } from './components/LedTreePoints';
import { NightStageSky } from './components/NightStageSky';
import { MinimalFestiveCaption3D } from './components/MinimalFestiveCaption3D';
import type { LedTreePointCloudData } from './utils/ledTreeGeometry';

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

interface Card14InnerProps {
  config: Card14SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const Card14InnerScene: React.FC<Card14InnerProps> = ({ config, runtime, emit }) => {
  const treeGroupRef = useRef<THREE.Group>(null);
  const { viewport, controls, gl, camera } = useThree();

  const buildProgressRef = useRef<number>(config.buildAnimation ? 0 : 1);
  const pulseTimeRef = useRef<number>(0);
  const completedRunRef = useRef<string>('');
  const isDraggingRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [metrics, setMetrics] = useState<LedTreePointCloudData['metrics']>(() => {
    const H = config.treeHeight;
    const trunkH = Math.max(0.56, H * 0.14);
    const baseY = -H * 0.44;
    return {
      baseY,
      trunkTopY: baseY + trunkH,
      treeTipY: baseY + H,
      starY: baseY + H + 0.2,
      captionY: baseY - 0.92,
      treeHeight: H,
      treeRadius: config.treeRadius,
    };
  });

  useEffect(() => {
    if (config.buildAnimation) {
      buildProgressRef.current = 0;
      completedRunRef.current = '';
    } else {
      buildProgressRef.current = 1;
    }
  }, [runtime.runId, config.buildAnimation]);

  useEffect(() => {
    if (controls) {
      const oc = controls as unknown as OrbitControlsHandle;
      oc.target.set(0, -0.05, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.9;
      oc.zoomSpeed = 0.95;
      oc.enablePan = false;
      oc.minDistance = 2.4;
      oc.maxDistance = 15.0;
      oc.minPolarAngle = 0.12;
      oc.maxPolarAngle = Math.PI - 0.12;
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
        emit({ type: 'interaction', name: 'led-tree-pulse', stageId: 'card-14' });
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

  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const extraHeight = Math.max(0, config.treeHeight - 4.6);
    const heightZoomFactor = 1.0 + extraHeight * 0.14;
    const aspectZoom = aspect < 0.78 ? 1.18 : 1.0;
    const targetDist = 8.9 * heightZoomFactor * aspectZoom;
    const currentDist = camera.position.length();
    if (Math.abs(currentDist - targetDist) > 0.45 && !isDraggingRef.current) {
      const dir = camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.02, 1).normalize();
      camera.position.copy(dir.multiplyScalar(targetDist));
      camera.updateProjectionMatrix();
    }
  }, [viewport.width, viewport.height, config.treeHeight, camera]);

  const handleMetricsChange = useCallback((next: LedTreePointCloudData['metrics']) => {
    setMetrics(next);
  }, []);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (config.buildAnimation && buildProgressRef.current < 1) {
      const duration = Math.max(1.5, config.buildDuration);
      buildProgressRef.current = Math.min(1, buildProgressRef.current + deltaSeconds / duration);

      if (buildProgressRef.current >= 1 && completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId, stageId: 'card-14' });
      }
    }

    if (treeGroupRef.current && config.autoRotate && !isDraggingRef.current) {
      treeGroupRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed * 0.55;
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
      <NightStageSky config={config} runtime={runtime} />

      <group scale={responsiveScale}>
        <group ref={treeGroupRef}>
          <LedTreePoints
            config={config}
            runtime={runtime}
            buildProgressRef={buildProgressRef}
            pulseTimeRef={pulseTimeRef}
            onMetricsChange={handleMetricsChange}
          />
        </group>

        <MinimalFestiveCaption3D
          runtime={runtime}
          titleText={config.titleText}
          subtitleText={config.subtitleText}
          visible={config.showCaption}
          yPosition={metrics.captionY}
          buildProgressRef={buildProgressRef}
        />
      </group>
    </>
  );
};

export interface Card14StageProps {
  config: Card14SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card14Stage: React.FC<Card14StageProps> = ({ config, runtime, emit }) => {
  return (
    <CardCanvasBoundary fallbackTitle="Cây thông LED Ma trận 3D (Card 14) cần trình duyệt hỗ trợ WebGL">
      <div style={{ width: '100%', height: '100%', background: config.backgroundColor }}>
        <Canvas
          camera={{ position: [0, 0.15, 8.9], fov: 46, near: 0.1, far: 100 }}
          dpr={runtime.quality === 'low' ? [1, 1.25] : [1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[config.backgroundColor]} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[3, 6, 5]} intensity={1.1} color="#ffffff" />
          <Suspense fallback={null}>
            <Card14InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.06}
            enablePan={false}
            minDistance={2.4}
            maxDistance={15}
          />
        </Canvas>
      </div>
    </CardCanvasBoundary>
  );
};
