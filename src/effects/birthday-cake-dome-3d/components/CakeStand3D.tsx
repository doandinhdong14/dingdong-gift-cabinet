import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createCakeStandGeometry } from '../utils/cakeGeometries';
import { createRadialGlowTexture } from '../utils/cakeTextures';

interface CakeStand3DProps {
  runtime: EffectRuntime;
  standColor: string;
  accentColor: string;
  timelineRef: React.MutableRefObject<number>;
  animationSpeed: number;
  floorY: number;
  platterTopY: number;
}

export const CakeStand3D: React.FC<CakeStand3DProps> = ({
  runtime,
  standColor,
  accentColor,
  timelineRef,
  animationSpeed,
  floorY,
  platterTopY,
}) => {
  const standGroupRef = useRef<THREE.Group>(null);
  const shadowMeshRef = useRef<THREE.Mesh>(null);

  const standHeight = platterTopY - floorY;

  const { standGeo, rimRingGeo, shadowTex } = useMemo(() => {
    const stand = createCakeStandGeometry(1.24, standHeight, 64);
    const rim = new THREE.TorusGeometry(1.225, 0.018, 14, 72);
    rim.rotateX(Math.PI * 0.5);
    const shadow = createRadialGlowTexture('rgba(95, 75, 125, 0.24)', 'rgba(95, 75, 125, 0)');
    return { standGeo: stand, rimRingGeo: rim, shadowTex: shadow };
  }, [standHeight]);

  useEffect(() => {
    return () => {
      standGeo.dispose();
      rimRingGeo.dispose();
      shadowTex.dispose();
    };
  }, [standGeo, rimRingGeo, shadowTex]);

  useEffectFrame(runtime, () => {
    const t = timelineRef.current * animationSpeed;

    // Choreographed entrance: 0.0s -> 0.65s
    const enterP = Math.min(1, Math.max(0, t / 0.65));
    const scaleY = runtime.reducedMotion ? 1 : easeOutBack(enterP);
    const slideY = runtime.reducedMotion ? 0 : (1 - easeOutCubic(enterP)) * -0.45;

    if (standGroupRef.current) {
      standGroupRef.current.position.set(0, platterTopY + slideY, 0);
      standGroupRef.current.scale.set(
        0.5 + 0.5 * easeOutCubic(enterP),
        Math.max(0.001, scaleY),
        0.5 + 0.5 * easeOutCubic(enterP)
      );
    }

    if (shadowMeshRef.current) {
      const mat = shadowMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.65 * easeOutCubic(enterP);
      const s = 0.7 + 0.3 * easeOutCubic(enterP);
      shadowMeshRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Ground studio contact shadow */}
      <mesh
        ref={shadowMeshRef}
        position={[0, floorY - 0.01, 0]}
        rotation={[-Math.PI * 0.5, 0, 0]}
      >
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      {/* Porcelain cake stand */}
      <group ref={standGroupRef} position={[0, platterTopY, 0]}>
        <mesh geometry={standGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={standColor}
            roughness={0.22}
            metalness={0.04}
            clearcoat={0.75}
            clearcoatRoughness={0.14}
          />
        </mesh>

        {/* Subtle metallic/pastel rim highlight around platter edge */}
        <mesh geometry={rimRingGeo} position={[0, 0.02, 0]}>
          <meshStandardMaterial
            color={accentColor}
            roughness={0.28}
            metalness={0.35}
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>
    </group>
  );
};
