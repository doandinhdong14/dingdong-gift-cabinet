import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { AsciiTreePoints } from './components/AsciiTreePoints';
import { StarrySnowSky } from './components/StarrySnowSky';
import { FestiveCaption3D } from './components/FestiveCaption3D';
import type { TreePointCloudData } from './utils/treeGeometry';

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const treeGroupRef = useRef<THREE.Group>(null);
  const { viewport, controls, gl, camera } = useThree();

  const buildProgressRef = useRef<number>(config.buildAnimation ? 0 : 1);
  const pulseTimeRef = useRef<number>(0);
  const completedRunRef = useRef<string>('');
  const isDraggingRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [metrics, setMetrics] = useState<TreePointCloudData['metrics']>(() => {
    const H = config.treeHeight;
    const trunkH = Math.max(0.36, H * 0.145);
    const baseY = -H * 0.45;
    return {
      baseY,
      trunkTopY: baseY + trunkH,
      treeTipY: baseY + H,
      starY: baseY + H + 0.18,
      captionY: baseY - 0.68,
      treeHeight: H,
      treeRadius: config.treeRadius,
    };
  });

  // Reset build-up animation when Replay (runId) triggers or buildAnimation is toggled on
  useEffect(() => {
    if (config.buildAnimation) {
      buildProgressRef.current = 0;
      completedRunRef.current = '';
    } else {
      buildProgressRef.current = 1;
    }
  }, [runtime.runId, config.buildAnimation]);

  // Configure 360° touch & mouse OrbitControls + click-to-sparkle without blocking drag
  useEffect(() => {
    if (controls) {
      const oc = controls as any;
      oc.target.set(0, 0.02, 0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.9;
      oc.zoomSpeed = 0.95;
      oc.enablePan = false;
      oc.minDistance = 2.1;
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
        // Short tap/click sends a shimmering light pulse up the 3D tree
        pulseTimeRef.current = 0.001;
        emit({ type: 'interaction', name: 'tree-sparkle-pulse' });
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

  // Adjust camera distance gently on initial mount or when treeHeight exceeds default framing
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const heightZoomFactor = Math.max(1.0, config.treeHeight / 3.85);
    const aspectZoom = aspect < 0.78 ? 1.18 : 1.0;
    const targetDist = 7.6 * heightZoomFactor * aspectZoom;
    const currentDist = camera.position.length();
    if (Math.abs(currentDist - targetDist) > 0.4 && !isDraggingRef.current) {
      const dir = camera.position.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(0, 0.04, 1).normalize();
      camera.position.copy(dir.multiplyScalar(targetDist));
      camera.updateProjectionMatrix();
    }
  }, [viewport.width, viewport.height, config.treeHeight, camera]);

  const handleMetricsChange = useCallback((next: TreePointCloudData['metrics']) => {
    setMetrics(next);
  }, []);

  useEffectFrame(runtime, ({ deltaSeconds }) => {
    // Advance build animation smoothly
    if (config.buildAnimation && buildProgressRef.current < 1) {
      const duration = Math.max(1.0, config.buildDuration);
      buildProgressRef.current = Math.min(1, buildProgressRef.current + deltaSeconds / duration);

      if (buildProgressRef.current >= 1 && completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId });
      }
    }

    // Gentle turntable auto-rotation (pauses immediately when user grabs the tree)
    if (treeGroupRef.current && config.autoRotate && !isDraggingRef.current) {
      treeGroupRef.current.rotation.y += deltaSeconds * config.autoRotateSpeed * 0.55;
    }
  });

  // Responsive fit only for narrow portrait viewports so treeHeight slider changes remain dramatic & visible
  const responsiveScale = React.useMemo(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (aspect < 0.78) {
      return Math.min(1.0, aspect / 0.78) * 0.94;
    }
    return 1.0;
  }, [viewport.width, viewport.height]);

  return (
    <>
      {/* 360° Midnight Starry Sky & Snowflakes */}
      <StarrySnowSky config={config} runtime={runtime} />

      {/* Main 3D Christmas Tree Assembly (Rotatable 360° by hand/mouse) */}
      <group scale={responsiveScale}>
        <group ref={treeGroupRef}>
          <AsciiTreePoints
            config={config}
            runtime={runtime}
            buildProgressRef={buildProgressRef}
            pulseTimeRef={pulseTimeRef}
            onMetricsChange={handleMetricsChange}
          />
        </group>

        {/* Crisp Glowing Typography beneath the Tree */}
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
