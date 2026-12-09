import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createStar3DGeometry } from '../../../shared-assets';
import {
  createSeededRandom,
  easeOutCubic,
  useEffectFrame,
  type EffectRuntime,
} from '../../../effect-sdk';
import { createCurvedConfettiGeometry } from '../utils/cakeGeometries';
import { createRadialGlowTexture } from '../utils/cakeTextures';

interface CelebrationParticles3DProps {
  runtime: EffectRuntime;
  confettiDensity: number;
  continuousConfetti: boolean;
  accentColor: string;
  glowIntensity: number;
  burstTriggerId: number;
  burstActive: boolean;
  seed: number;
}

interface ConfettiParticle {
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  rot: THREE.Euler;
  rotSpeed: THREE.Vector3;
  scale: number;
  flutterFreq: number;
  flutterPhase: number;
  color: string;
}

interface StarParticle {
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  scale: number;
  color: string;
}

const CONFETTI_PALETTE = [
  '#3A3342', // Crisp charcoal accent speckles like the video
  '#A8798B', // Mauve rose
  '#FBBF24', // Warm gold
  '#93C5FD', // Pastel sky
  '#86EFAC', // Pastel mint
  '#F9A8D4', // Candy pink
  '#C4B5FD', // Soft lavender
  '#FDBA74', // Coral peach
];

const AMBIENT_DUST_COUNT = 120;
const STAR_BURST_COUNT = 44;

export const CelebrationParticles3D: React.FC<CelebrationParticles3DProps> = ({
  runtime,
  confettiDensity,
  continuousConfetti,
  accentColor,
  glowIntensity,
  burstTriggerId,
  burstActive,
  seed,
}) => {
  const confettiRef = useRef<THREE.InstancedMesh>(null);
  const drizzleRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.InstancedMesh>(null);
  const dustPointsRef = useRef<THREE.Points>(null);

  const burstAgeRef = useRef<number>(0);
  const lastTriggerRef = useRef<number>(burstTriggerId);

  useEffect(() => {
    if (burstTriggerId !== lastTriggerRef.current) {
      lastTriggerRef.current = burstTriggerId;
      burstAgeRef.current = 0;
    }
  }, [burstTriggerId]);

  const drizzleCount = continuousConfetti ? Math.min(110, Math.round(confettiDensity * 0.28)) : 0;

  const {
    confettiGeo,
    starGeo,
    dustGeo,
    dustTex,
    confettiParticles,
    drizzleParticles,
    starParticles,
  } = useMemo(() => {
    const cGeo = createCurvedConfettiGeometry(0.068, 0.135);
    const sGeo = createStar3DGeometry();
    const dTex = createRadialGlowTexture('rgba(255, 224, 150, 0.95)', 'rgba(255, 224, 150, 0)');

    const rand = createSeededRandom(seed + 777);

    // 1. Explosive celebration confetti ribbons
    const cList: ConfettiParticle[] = [];
    for (let i = 0; i < confettiDensity; i++) {
      // Fan radially outward in 360° around the dome with slight upward trajectory
      const angle = rand() * Math.PI * 2;
      const elev = (rand() - 0.18) * Math.PI * 0.65;
      const speed = 2.6 + rand() * 5.2;
      const startR = 0.55 + rand() * 0.85;
      const startY = -0.35 + rand() * 1.15;

      cList.push({
        origin: new THREE.Vector3(Math.cos(angle) * startR, startY, Math.sin(angle) * startR),
        velocity: new THREE.Vector3(
          Math.cos(angle) * Math.cos(elev) * speed,
          Math.sin(elev) * speed + 2.3 + rand() * 2.1,
          Math.sin(angle) * Math.cos(elev) * speed
        ),
        rot: new THREE.Euler(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2),
        rotSpeed: new THREE.Vector3(
          (rand() - 0.5) * 11,
          (rand() - 0.5) * 11,
          (rand() - 0.5) * 11
        ),
        scale: 0.55 + rand() * 0.95,
        flutterFreq: 2.5 + rand() * 3.5,
        flutterPhase: rand() * Math.PI * 2,
        color: i % 5 === 0 ? accentColor : CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
      });
    }

    // 2. Continuous gentle celebratory shimmer drizzle
    const drList: ConfettiParticle[] = [];
    for (let i = 0; i < drizzleCount; i++) {
      drList.push({
        origin: new THREE.Vector3(
          (rand() - 0.5) * 7.8,
          -2.4 + rand() * 5.6,
          (rand() - 0.5) * 4.8
        ),
        velocity: new THREE.Vector3(
          (rand() - 0.5) * 0.28,
          -(0.32 + rand() * 0.45),
          (rand() - 0.5) * 0.24
        ),
        rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
        rotSpeed: new THREE.Vector3((rand() - 0.5) * 4, (rand() - 0.5) * 4, (rand() - 0.5) * 4),
        scale: 0.42 + rand() * 0.58,
        flutterFreq: 1.5 + rand() * 2.0,
        flutterPhase: rand() * Math.PI * 2,
        color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
      });
    }

    // 3. 3D Star burst
    const stList: StarParticle[] = [];
    for (let i = 0; i < STAR_BURST_COUNT; i++) {
      const angle = (i / STAR_BURST_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.4;
      const elev = (rand() - 0.1) * 1.1;
      const speed = 2.2 + rand() * 3.4;
      stList.push({
        origin: new THREE.Vector3(Math.cos(angle) * 0.65, 0.25 + rand() * 0.6, Math.sin(angle) * 0.65),
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          Math.sin(elev) * speed + 1.8,
          Math.sin(angle) * speed
        ),
        rotSpeed: new THREE.Vector3((rand() - 0.5) * 6, (rand() - 0.5) * 6, (rand() - 0.5) * 6),
        scale: 0.045 + rand() * 0.055,
        color: i % 2 === 0 ? '#FBBF24' : accentColor,
      });
    }

    // 4. Ambient orbiting bokeh dust
    const dustPositions = new Float32Array(AMBIENT_DUST_COUNT * 3);
    for (let i = 0; i < AMBIENT_DUST_COUNT; i++) {
      const r = 1.65 + rand() * 2.3;
      const theta = rand() * Math.PI * 2;
      dustPositions[i * 3] = Math.cos(theta) * r;
      dustPositions[i * 3 + 1] = -1.3 + rand() * 3.5;
      dustPositions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));

    return {
      confettiGeo: cGeo,
      starGeo: sGeo,
      dustGeo: dGeo,
      dustTex: dTex,
      confettiParticles: cList,
      drizzleParticles: drList,
      starParticles: stList,
    };
  }, [confettiDensity, drizzleCount, accentColor, seed]);

  useEffect(() => {
    return () => {
      confettiGeo.dispose();
      starGeo.dispose();
      dustGeo.dispose();
      dustTex.dispose();
    };
  }, [confettiGeo, starGeo, dustGeo, dustTex]);

  // Apply instance colors
  useEffect(() => {
    const col = new THREE.Color();
    if (confettiRef.current) {
      confettiParticles.forEach((p, i) => {
        col.set(p.color);
        confettiRef.current!.setColorAt(i, col);
      });
      if (confettiRef.current.instanceColor) confettiRef.current.instanceColor.needsUpdate = true;
    }
    if (drizzleRef.current && drizzleParticles.length > 0) {
      drizzleParticles.forEach((p, i) => {
        col.set(p.color);
        drizzleRef.current!.setColorAt(i, col);
      });
      if (drizzleRef.current.instanceColor) drizzleRef.current.instanceColor.needsUpdate = true;
    }
    if (starsRef.current) {
      starParticles.forEach((p, i) => {
        col.set(p.color);
        starsRef.current!.setColorAt(i, col);
      });
      if (starsRef.current.instanceColor) starsRef.current.instanceColor.needsUpdate = true;
    }
  }, [confettiParticles, drizzleParticles, starParticles]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    // 1. Main Confetti Burst Physics
    if (confettiRef.current) {
      if (!burstActive) {
        confettiRef.current.visible = false;
      } else {
        burstAgeRef.current += deltaSeconds;
        const age = burstAgeRef.current;
        const duration = 6.2;
        confettiRef.current.visible = age < duration;

        if (age < duration) {
          const drag = 1.05;
          const gravity = 2.45;
          // Analytic damped ballistic motion: x(t) = x0 + v0 * (1 - exp(-k*t)) / k
          const expTerm = (1 - Math.exp(-drag * age)) / drag;
          const fadeOut = age > 4.2 ? Math.max(0, 1 - (age - 4.2) / 2.0) : 1;
          const popIn = easeOutCubic(Math.min(1, age / 0.14));

          confettiParticles.forEach((p, i) => {
            const flutterX = runtime.reducedMotion
              ? 0
              : Math.sin(age * p.flutterFreq + p.flutterPhase) * 0.24 * Math.min(1, age);
            const flutterZ = runtime.reducedMotion
              ? 0
              : Math.cos(age * p.flutterFreq * 0.8 + p.flutterPhase) * 0.22 * Math.min(1, age);

            const px = p.origin.x + p.velocity.x * expTerm + flutterX;
            const py = p.origin.y + p.velocity.y * expTerm - 0.5 * gravity * age * age * 0.42;
            const pz = p.origin.z + p.velocity.z * expTerm + flutterZ;

            dummy.position.set(px, py, pz);
            dummy.rotation.set(
              p.rot.x + p.rotSpeed.x * age,
              p.rot.y + p.rotSpeed.y * age,
              p.rot.z + p.rotSpeed.z * age
            );
            const s = p.scale * popIn * fadeOut;
            dummy.scale.setScalar(Math.max(0.0001, s));
            dummy.updateMatrix();
            confettiRef.current!.setMatrixAt(i, dummy.matrix);
          });
          confettiRef.current.instanceMatrix.needsUpdate = true;
        }
      }
    }

    // 2. 3D Star Burst
    if (starsRef.current) {
      if (!burstActive || burstAgeRef.current >= 4.2) {
        starsRef.current.visible = false;
      } else {
        const age = burstAgeRef.current;
        starsRef.current.visible = true;
        const expTerm = (1 - Math.exp(-1.35 * age)) / 1.35;
        const fade = age > 2.4 ? Math.max(0, 1 - (age - 2.4) / 1.8) : 1;

        starParticles.forEach((st, i) => {
          const px = st.origin.x + st.velocity.x * expTerm;
          const py = st.origin.y + st.velocity.y * expTerm - 0.72 * age * age;
          const pz = st.origin.z + st.velocity.z * expTerm;

          dummy.position.set(px, py, pz);
          dummy.rotation.set(
            st.rotSpeed.x * age,
            st.rotSpeed.y * age,
            st.rotSpeed.z * age
          );
          const twinkle = 0.8 + 0.25 * Math.sin(elapsedSeconds * 7 + i);
          dummy.scale.setScalar(Math.max(0.0001, st.scale * fade * twinkle));
          dummy.updateMatrix();
          starsRef.current!.setMatrixAt(i, dummy.matrix);
        });
        starsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 3. Continuous Gentle Celebratory Drizzle (after burst starts)
    if (drizzleRef.current && drizzleParticles.length > 0) {
      const showDrizzle = continuousConfetti && burstActive && !runtime.reducedMotion;
      drizzleRef.current.visible = showDrizzle;
      if (showDrizzle) {
        const minY = -2.4;
        const spanY = 5.6;
        drizzleParticles.forEach((p, i) => {
          const rawY = p.origin.y + p.velocity.y * elapsedSeconds;
          // Wrap cleanly within [-2.4, +3.2]
          const wrappedY = ((((rawY - minY) % spanY) + spanY) % spanY) + minY;
          const swayX = Math.sin(elapsedSeconds * p.flutterFreq + p.flutterPhase) * 0.25;
          const swayZ = Math.cos(elapsedSeconds * p.flutterFreq * 0.9 + p.flutterPhase) * 0.2;

          dummy.position.set(p.origin.x + swayX, wrappedY, p.origin.z + swayZ);
          dummy.rotation.set(
            p.rot.x + p.rotSpeed.x * elapsedSeconds,
            p.rot.y + p.rotSpeed.y * elapsedSeconds,
            p.rot.z + p.rotSpeed.z * elapsedSeconds
          );
          dummy.scale.setScalar(p.scale);
          dummy.updateMatrix();
          drizzleRef.current!.setMatrixAt(i, dummy.matrix);
        });
        drizzleRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // 4. Orbiting Ambient Magic Dust
    if (dustPointsRef.current) {
      if (!runtime.reducedMotion) {
        dustPointsRef.current.rotation.y = elapsedSeconds * 0.14;
        dustPointsRef.current.position.y = Math.sin(elapsedSeconds * 0.9) * 0.08;
      }
      const mat = dustPointsRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.35 + 0.25 * glowIntensity;
    }
  });

  return (
    <group>
      {/* Explosive 3D confetti ribbons */}
      <instancedMesh
        ref={confettiRef}
        args={[confettiGeo, undefined, confettiParticles.length]}
        frustumCulled={false}
        visible={false}
      >
        <meshStandardMaterial
          roughness={0.35}
          metalness={0.32}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      {/* Continuous celebratory shimmer drizzle */}
      {drizzleCount > 0 && (
        <instancedMesh
          ref={drizzleRef}
          args={[confettiGeo, undefined, drizzleCount]}
          frustumCulled={false}
          visible={false}
        >
          <meshStandardMaterial
            roughness={0.35}
            metalness={0.28}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      )}

      {/* 3D star burst */}
      <instancedMesh
        ref={starsRef}
        args={[starGeo, undefined, starParticles.length]}
        frustumCulled={false}
        visible={false}
      >
        <meshStandardMaterial
          roughness={0.22}
          metalness={0.55}
          emissive="#FDE68A"
          emissiveIntensity={0.35 * glowIntensity}
        />
      </instancedMesh>

      {/* Orbiting soft magic sparkles */}
      <points ref={dustPointsRef} geometry={dustGeo}>
        <pointsMaterial
          map={dustTex}
          size={0.14}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
