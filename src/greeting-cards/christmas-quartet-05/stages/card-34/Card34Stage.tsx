import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense } from 'react';
import { CardCanvasBoundary, useCardFrame, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card34SyncedConfig } from '../../config';
import { NameTreeMesh } from './components/NameTreeMesh';
import { StarrySnowSky } from './components/StarrySnowSky';
import { FestiveCaption3D } from './components/FestiveCaption3D';
import type { NameTreeGeometryData } from './utils/nameTreeGeometry';

interface Card34InnerProps {
  config: Card34SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const Card34InnerScene: React.FC<Card34InnerProps> = ({ config, runtime, emit }) => {
  const treeGroupRef = useRef<THREE.Group>(null);
  const { viewport, controls, gl, camera } = useThree();

  const buildProgressRef = useRef<number>(config.buildAnimation ? 0 : 1);
  const pulseTimeRef = useRef<number>(0);
  const completedRunRef = useRef<string>('');
  const isDraggingRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [metrics, setMetrics] = useState<NameTreeGeometryData['metrics']>(() => {
    const H = config.treeHeight;
    const trunkH = Math.max(0.36, H * 0.145);
    const baseY = -H * 0.45;
    return {
      baseY,
      trunkTopY: baseY + trunkH,
      treeTipY: baseY + H,
      starY: baseY + H + 0.19,
      captionY: baseY - 0.68,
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

  // Configure 360° touch & mouse OrbitControls + tap-to-sparkle pulse
  useEffect(() => {
    if (controls) {
      const oc = controls as any;
      oc.target.set(0, -0.25, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.9;
      oc.zoomSpeed = 0.95;
      oc.enablePan = false;
      oc.minDistance = 1.8;
      oc.maxDistance = 13.5;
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
        emit({ type: 'interaction', name: 'tree-sparkle-pulse', stageId: 'card-34' });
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

  // Adjust camera distance smoothly when treeHeight changes
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const heightZoomFactor = Math.max(1.0, config.treeHeight / 3.6);
    const aspectZoom = aspect < 0.78 ? 1.18 : 1.0;
    const targetDist = 6.2 * heightZoomFactor * aspectZoom;
    const currentDist = camera.position.length();
    if (Math.abs(currentDist - targetDist) > 0.4 && !isDraggingRef.current) {
      const dir = camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.04, 1).normalize();
      camera.position.copy(dir.multiplyScalar(targetDist));
      camera.updateProjectionMatrix();
    }
  }, [viewport.width, viewport.height, config.treeHeight, camera]);

  const handleMetricsChange = useCallback((next: NameTreeGeometryData['metrics']) => {
    setMetrics(next);
  }, []);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (config.buildAnimation && buildProgressRef.current < 1) {
      const duration = Math.max(1.0, config.buildDuration);
      buildProgressRef.current = Math.min(1, buildProgressRef.current + deltaSeconds / duration);

      if (buildProgressRef.current >= 1 && completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId, stageId: 'card-34' });
      }
    }

    if (treeGroupRef.current && config.autoRotate && !isDraggingRef.current) {
      treeGroupRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed * 0.55;
    }
  });

  const responsiveScale = React.useMemo(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (aspect < 0.78) {
      return Math.min(1.0, aspect / 0.78) * 0.94;
    }
    return 1.0;
  }, [viewport.width, viewport.height]);

  return (
    <>
      <StarrySnowSky config={config} runtime={runtime} />

      <group scale={responsiveScale}>
        <group ref={treeGroupRef}>
          <NameTreeMesh
            config={config}
            runtime={runtime}
            buildProgressRef={buildProgressRef}
            pulseTimeRef={pulseTimeRef}
            onMetricsChange={handleMetricsChange}
          />
        </group>

        <FestiveCaption3D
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


export interface Card34StageProps {
  config: Card34SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card34Stage: React.FC<Card34StageProps> = ({ config, runtime, emit }) => {
  return (
    <CardCanvasBoundary fallbackTitle="Không thể tải Cây thông Tên Riêng 3D (Card 34)">
      <div style={{ width: '100%', height: '100%', backgroundColor: config.backgroundColor }}>
        <Canvas
          camera={{ fov: 46, position: [0, 0.1, 6.6] }}
          dpr={runtime.quality === 'low' ? [1, 1] : [1, 1.75]}
          gl={{
            antialias: runtime.quality !== 'low',
            powerPreference: runtime.quality === 'low' ? 'low-power' : 'high-performance',
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[3, 6, 5]} intensity={1.15} color="#ffffff" />
          <OrbitControls makeDefault enableDamping dampingFactor={0.06} enablePan={false} minDistance={1.8} maxDistance={13.5} />
          <Suspense fallback={null}>
            <Card34InnerScene config={config} runtime={runtime} emit={emit} />
          </Suspense>
        </Canvas>
      </div>
    </CardCanvasBoundary>
  );
};
