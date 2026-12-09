import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createRadialGlowTexture, createSpiralCandleTexture } from '../utils/cakeTextures';

interface BirthdayCandle3DProps {
  runtime: EffectRuntime;
  candleLit: boolean;
  accentColor: string;
  glowIntensity: number;
  timelineRef: React.MutableRefObject<number>;
  animationSpeed: number;
  cakeTopY: number;
  onToggleCandle: () => void;
}

const SMOKE_COUNT = 16;

export const BirthdayCandle3D: React.FC<BirthdayCandle3DProps> = ({
  runtime,
  candleLit,
  accentColor,
  glowIntensity,
  timelineRef,
  animationSpeed,
  cakeTopY,
  onToggleCandle,
}) => {
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const candleGroupRef = useRef<THREE.Group>(null);
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const innerFlameRef = useRef<THREE.Mesh>(null);
  const haloSpriteRef = useRef<THREE.Sprite>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const lastLitRef = useRef<boolean>(candleLit);
  const blowOutStartRef = useRef<number>(-10);

  useEffect(() => {
    if (hovered) {
      gl.domElement.style.cursor = 'pointer';
    } else {
      gl.domElement.style.cursor = 'grab';
    }
  }, [hovered, gl.domElement]);

  // Detect blow-out transition to spawn smoke puff
  useEffect(() => {
    if (lastLitRef.current && !candleLit) {
      blowOutStartRef.current = runtime.clock.elapsedSeconds;
    }
    lastLitRef.current = candleLit;
  }, [candleLit, runtime.clock.elapsedSeconds]);

  const { candleTex, haloTex, flameGeo, smokeGeo } = useMemo(() => {
    const tex = createSpiralCandleTexture('#9A8CF5', '#FFFFFF');
    const halo = createRadialGlowTexture('rgba(255, 200, 90, 0.92)', 'rgba(255, 160, 40, 0)');
    // Sculpted teardrop flame
    const fPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = Math.sin(t * Math.PI) * (1 - t * 0.55) * 0.058;
      fPts.push(new THREE.Vector2(Math.max(0.0001, r), t * 0.21));
    }
    const fGeo = new THREE.LatheGeometry(fPts, 20);
    fGeo.computeVertexNormals();
    const sGeo = new THREE.SphereGeometry(0.032, 10, 10);
    return { candleTex: tex, haloTex: halo, flameGeo: fGeo, smokeGeo: sGeo };
  }, []);

  useEffect(() => {
    return () => {
      candleTex.dispose();
      haloTex.dispose();
      flameGeo.dispose();
      smokeGeo.dispose();
    };
  }, [candleTex, haloTex, flameGeo, smokeGeo]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const t = timelineRef.current * animationSpeed;

    // Candle drops onto cake: 1.95s -> 2.42s
    const candleP = Math.min(1, Math.max(0, (t - 1.95) / 0.47));
    if (candleGroupRef.current) {
      const s = runtime.reducedMotion ? (candleP > 0 ? 1 : 0) : easeOutBack(candleP);
      const drop = runtime.reducedMotion ? 0 : (1 - easeOutCubic(candleP)) * 0.72;
      candleGroupRef.current.position.set(0, cakeTopY + drop, 0);
      candleGroupRef.current.scale.setScalar(Math.max(0.0001, s));
      candleGroupRef.current.visible = candleP > 0.01;
    }

    // Flame ignites: 2.40s -> 2.78s
    const igniteP = Math.min(1, Math.max(0, (t - 2.40) / 0.38));
    const flameTarget = candleLit ? easeOutBack(igniteP) : 0;

    const flicker1 = Math.sin(elapsedSeconds * 11.5);
    const flicker2 = Math.cos(elapsedSeconds * 17.3);
    const flicker3 = Math.sin(elapsedSeconds * 5.7);
    const swayX = runtime.reducedMotion ? 0 : (flicker1 * 0.08 + flicker2 * 0.04);
    const swayZ = runtime.reducedMotion ? 0 : (flicker2 * 0.06 + flicker3 * 0.03);
    const pulseScale = runtime.reducedMotion ? 1 : (1 + flicker1 * 0.055 + flicker3 * 0.045);

    if (outerFlameRef.current) {
      const fs = Math.max(0.0001, flameTarget * pulseScale);
      outerFlameRef.current.visible = flameTarget > 0.02;
      outerFlameRef.current.scale.set(fs, fs * (1 + flicker2 * 0.06), fs);
      outerFlameRef.current.rotation.set(swayZ, 0, swayX);
    }

    if (innerFlameRef.current) {
      const fs = Math.max(0.0001, flameTarget * 0.62 * pulseScale);
      innerFlameRef.current.visible = flameTarget > 0.02;
      innerFlameRef.current.scale.set(fs, fs * 1.12, fs);
      innerFlameRef.current.rotation.set(swayZ * 0.7, 0, swayX * 0.7);
    }

    if (haloSpriteRef.current) {
      haloSpriteRef.current.visible = flameTarget > 0.02;
      const hs = (0.68 + flicker1 * 0.05) * flameTarget * (0.75 + 0.35 * glowIntensity);
      haloSpriteRef.current.scale.set(hs, hs, 1);
      (haloSpriteRef.current.material as THREE.SpriteMaterial).opacity =
        Math.min(0.9, 0.62 * flameTarget * glowIntensity);
    }

    if (flameLightRef.current) {
      flameLightRef.current.intensity =
        flameTarget * (1.85 + flicker1 * 0.25) * glowIntensity;
    }

    // Smoke puff particles after blowing out candle
    if (smokeRef.current) {
      const smokeAge = elapsedSeconds - blowOutStartRef.current;
      const showSmoke = !candleLit && smokeAge >= 0 && smokeAge < 2.2;
      smokeRef.current.visible = showSmoke;
      if (showSmoke) {
        for (let i = 0; i < SMOKE_COUNT; i++) {
          const delay = i * 0.07;
          const p = Math.max(0, Math.min(1, (smokeAge - delay) / 1.5));
          if (p <= 0 || p >= 1) {
            dummy.scale.setScalar(0.0001);
          } else {
            const rise = p * 0.95;
            const curlX = Math.sin(p * 6.5 + i * 0.9) * (0.04 + p * 0.14);
            const curlZ = Math.cos(p * 5.2 + i * 1.2) * (0.04 + p * 0.12);
            const sz = Math.sin(p * Math.PI) * (0.6 + p * 1.4);
            dummy.position.set(curlX, 0.64 + rise, curlZ);
            dummy.scale.setScalar(Math.max(0.0001, sz));
          }
          dummy.updateMatrix();
          smokeRef.current.setMatrixAt(i, dummy.matrix);
        }
        smokeRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group
      ref={candleGroupRef}
      position={[0, cakeTopY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onToggleCandle();
      }}
    >
      {/* Decorative candle holder collar */}
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.078, 0.092, 0.05, 24]} />
        <meshPhysicalMaterial color={accentColor} roughness={0.25} clearcoat={0.7} />
      </mesh>

      {/* Striped spiral candle body */}
      <mesh position={[0, 0.30, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.052, 0.056, 0.54, 28]} />
        <meshPhysicalMaterial
          map={candleTex}
          roughness={0.28}
          metalness={0.02}
          clearcoat={0.55}
        />
      </mesh>

      {/* Melted wax rim top */}
      <mesh position={[0, 0.57, 0]}>
        <torusGeometry args={[0.042, 0.012, 10, 24]} />
        <meshStandardMaterial color="#FFFDF8" roughness={0.25} />
      </mesh>

      {/* Dark wick */}
      <mesh position={[0, 0.595, 0]} rotation={[0.08, 0, -0.05]}>
        <cylinderGeometry args={[0.006, 0.008, 0.065, 8]} />
        <meshStandardMaterial color="#2C2434" roughness={0.9} />
      </mesh>

      {/* 3D Outer Amber Flame */}
      <mesh ref={outerFlameRef} geometry={flameGeo} position={[0, 0.615, 0]}>
        <meshBasicMaterial color="#FF9F2E" transparent opacity={0.92} />
      </mesh>

      {/* 3D Inner White-Gold Core */}
      <mesh ref={innerFlameRef} geometry={flameGeo} position={[0, 0.625, 0]}>
        <meshBasicMaterial color="#FFFBE0" />
      </mesh>

      {/* Warm Additive Flame Halo */}
      <sprite ref={haloSpriteRef} position={[0, 0.72, 0]}>
        <spriteMaterial
          map={haloTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Real 3D Warm Point Light casting on frosting & dome */}
      <pointLight
        ref={flameLightRef}
        position={[0, 0.76, 0]}
        color="#FFBE66"
        intensity={1.85}
        distance={4.2}
        decay={2}
      />

      {/* Blow-out curling smoke puffs */}
      <instancedMesh ref={smokeRef} args={[smokeGeo, undefined, SMOKE_COUNT]} visible={false}>
        <meshStandardMaterial color="#DCD6E4" transparent opacity={0.45} depthWrite={false} />
      </instancedMesh>
    </group>
  );
};
