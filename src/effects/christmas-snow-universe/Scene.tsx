import React, { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { type EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { SnowTerrain } from './components/SnowTerrain';
import { PineForest } from './components/PineForest';
import { VillageProps } from './components/VillageProps';
import { WishUniverseCloud } from './components/WishUniverseCloud';
import { SnowfallSystem } from './components/SnowfallSystem';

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

export const Scene: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  const { controls, camera, viewport, gl } = useThree();
  const isDraggingRef = useRef<boolean>(false);

  // Configure responsive camera target & 360-degree unobstructed OrbitControls
  useEffect(() => {
    if (controls) {
      const oc = controls as unknown as OrbitControlsHandle;
      oc.target.set(0, 1.38, -1.0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.055;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.95;
      oc.enablePan = true;
      oc.panSpeed = 0.65;
      oc.minDistance = 4.0;
      oc.maxDistance = 24.0;
      oc.minPolarAngle = 0.14;
      oc.maxPolarAngle = Math.PI * 0.51;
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

  // Adjust framing gently for narrower studio/portrait viewports so the vast snowy plain stays balanced
  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (aspect < 1.15 && !isDraggingRef.current) {
      const targetDist = aspect < 0.72 ? 16.0 : 13.4;
      const curDist = camera.position.length();
      if (curDist < targetDist - 0.5) {
        const dir = camera.position.clone().normalize();
        if (dir.lengthSq() < 0.01) dir.set(0, 0.08, 0.99).normalize();
        camera.position.copy(dir.multiplyScalar(targetDist));
        camera.updateProjectionMatrix();
      }
    }
  }, [viewport.width, viewport.height, camera]);

  return (
    <group>
      {/* Cool Moonlight & Winter Valley Lighting */}
      <ambientLight intensity={0.46} color="#b7d2f2" />
      <directionalLight position={[5, 11, 8]} intensity={1.05} color="#dbeafe" />
      <directionalLight position={[-6, 6, -9]} intensity={0.62} color="#7ea8d8" />
      <hemisphereLight args={['#a5c7ec', '#162338', 0.48]} />

      {/* Deep Night Sky, Twinkling Stars, Crystalline Snowflakes & Glowing Bokeh Orbs */}
      <SnowfallSystem
        skyColor={config.skyColor}
        snowflakeCount={config.snowflakeCount}
        snowOrbCount={config.snowOrbCount}
        snowFallSpeed={config.snowFallSpeed}
        seed={config.seed}
        runtime={runtime}
      />

      {/* Wind-Sculpted Snowy Valley Ground */}
      <SnowTerrain snowTerrainColor={config.snowTerrainColor} />

      {/* Ring of Snow-Dusted Pine Trees */}
      <PineForest pineDensity={config.pineDensity} seed={config.seed} />

      {/* Twin Cozy Cottages, Fluffy Snowman & Centerpiece Red Wax-Sealed Envelope */}
      <VillageProps
        visible={config.showVillageProps}
        cabinWindowGlow={config.cabinWindowGlow}
        runtime={runtime}
        emit={emit}
      />

      {/* Card 2 Heritage: Layered 3D Drifting Wishes & Rounded Winter Memory Photos */}
      <WishUniverseCloud config={config} runtime={runtime} />
    </group>
  );
};
