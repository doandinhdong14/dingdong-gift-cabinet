import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card50SyncedConfig } from '../../../config';
import { createSoftGlowTexture, createStorybookStarGeometry } from '../utils/treeBuilder';

export interface StarTopper3DProps {
  starY: number;
  config: Card50SyncedConfig;
  runtime: CardRuntime;
  introProgressRef: React.MutableRefObject<number>;
  pulseTimeRef: React.MutableRefObject<number>;
}

export const StarTopper3D: React.FC<StarTopper3DProps> = ({
  starY,
  config,
  runtime,
  introProgressRef,
  pulseTimeRef,
}) => {
  const starGroupRef = useRef<THREE.Group>(null);
  const innerHaloRef = useRef<THREE.Sprite>(null);
  const outerHaloRef = useRef<THREE.Sprite>(null);
  const starMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const starGeo = useMemo(() => createStorybookStarGeometry(), []);
  const innerHaloTex = useMemo(
    () =>
      createSoftGlowTexture(
        'rgba(255, 240, 152, 0.78)',
        'rgba(255, 224, 108, 0.36)',
        'rgba(255, 214, 96, 0.05)'
      ),
    []
  );
  const outerHaloTex = useMemo(
    () =>
      createSoftGlowTexture(
        'rgba(255, 232, 140, 0.42)',
        'rgba(255, 216, 100, 0.16)',
        'rgba(255, 206, 88, 0.02)'
      ),
    []
  );

  useEffect(() => {
    return () => {
      starGeo.dispose();
      innerHaloTex.dispose();
      outerHaloTex.dispose();
    };
  }, [starGeo, innerHaloTex, outerHaloTex]);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    const intro = THREE.MathUtils.smoothstep(introProgressRef.current, 0.55, 1.0);
    const pAge = pulseTimeRef.current;
    const pulseHit =
      pAge > 0.7 && pAge < 1.8 ? Math.sin(((pAge - 0.7) / 1.1) * Math.PI) * 0.42 : 0;

    const breathe = 1.0 + Math.sin(elapsedSeconds * 1.9) * 0.032;
    const starScale = Math.max(0.001, (0.94 + 0.06 * intro + pulseHit * 0.16) * breathe);

    if (starGroupRef.current) {
      starGroupRef.current.scale.setScalar(starScale);
      starGroupRef.current.position.y = starY + Math.sin(elapsedSeconds * 1.45) * 0.007;
      starGroupRef.current.rotation.z = Math.sin(elapsedSeconds * 0.95) * 0.03;
    }

    if (starMatRef.current) {
      // Keep warm butter-yellow color saturated without blowing out to stark white
      starMatRef.current.emissiveIntensity =
        (0.46 + 0.18 * intro + pulseHit * 0.35) * Math.min(1.4, config.lightGlow);
    }

    if (innerHaloRef.current) {
      const hScale = (0.72 + pulseHit * 0.32) * (0.75 + 0.25 * config.lightGlow) * breathe;
      innerHaloRef.current.scale.setScalar(hScale);
      innerHaloRef.current.material.opacity = THREE.MathUtils.clamp(
        (0.55 + 0.2 * intro + pulseHit * 0.28) * config.lightGlow,
        0.15,
        0.92
      );
    }

    if (outerHaloRef.current) {
      const oScale = (1.28 + pulseHit * 0.48) * (0.7 + 0.3 * config.lightGlow) * breathe;
      outerHaloRef.current.scale.setScalar(oScale);
      outerHaloRef.current.material.opacity = THREE.MathUtils.clamp(
        (0.34 + 0.14 * intro + pulseHit * 0.25) * config.lightGlow,
        0.1,
        0.8
      );
    }
  });

  if (!config.starEnabled) {
    return null;
  }

  return (
    <group>
      {/* Plump Warm Butter-Yellow 3D Storybook Star */}
      <group ref={starGroupRef} position={[0, starY, 0]}>
        <mesh geometry={starGeo}>
          <meshStandardMaterial
            ref={starMatRef}
            color={config.starColor}
            emissive={config.starColor}
            emissiveIntensity={0.58 * config.lightGlow}
            roughness={0.42}
            metalness={0.04}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Soft Warm Golden Glow Auras */}
      <sprite ref={innerHaloRef} position={[0, starY, -0.02]}>
        <spriteMaterial
          map={innerHaloTex}
          color={config.starColor}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite ref={outerHaloRef} position={[0, starY, -0.04]}>
        <spriteMaterial
          map={outerHaloTex}
          color={config.starColor}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
};
