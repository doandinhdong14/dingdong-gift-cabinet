import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createSeededRandom,
  easeOutBack,
  easeOutCubic,
  useEffectFrame,
  type EffectRuntime,
} from '../../../effect-sdk';
import { createBeveledCakeTierGeometry, createIcingDripGeometry } from '../utils/cakeGeometries';
import { createSpongeTexture } from '../utils/cakeTextures';

interface BirthdayCake3DProps {
  runtime: EffectRuntime;
  spongeColor: string;
  fillingColor: string;
  icingColor: string;
  timelineRef: React.MutableRefObject<number>;
  burstTimeRef: React.MutableRefObject<number>;
  animationSpeed: number;
  platterTopY: number;
  seed: number;
}

interface SprinkleSpec {
  pos: [number, number, number];
  rot: [number, number, number];
  color: string;
  scale: number;
  delay: number;
}

const SPRINKLE_PALETTE = ['#F472B6', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#FB7185'];

export const BirthdayCake3D: React.FC<BirthdayCake3DProps> = ({
  runtime,
  spongeColor,
  fillingColor,
  icingColor,
  timelineRef,
  burstTimeRef,
  animationSpeed,
  platterTopY,
  seed,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bottomTierRef = useRef<THREE.Mesh>(null);
  const fillingTierRef = useRef<THREE.Group>(null);
  const topTierRef = useRef<THREE.Mesh>(null);
  const icingGroupRef = useRef<THREE.Group>(null);
  const sprinklesRef = useRef<THREE.InstancedMesh>(null);

  const {
    bottomGeo,
    fillingGeo,
    topGeo,
    icingGeo,
    pipingGeo,
    sprinkleGeo,
    pearlGeo,
    spongeTex,
    sprinkles,
    pipingAngles,
  } = useMemo(() => {
    const bottom = createBeveledCakeTierGeometry(0.88, 0.34, 0.032, 56);
    const filling = createBeveledCakeTierGeometry(0.895, 0.11, 0.028, 56);
    const top = createBeveledCakeTierGeometry(0.86, 0.30, 0.03, 56);
    const icing = createIcingDripGeometry(0.878, 0.105, 14, seed);
    const piping = new THREE.SphereGeometry(0.055, 16, 16);
    const sprinkle = new THREE.CapsuleGeometry(0.014, 0.048, 6, 10);
    const pearl = new THREE.SphereGeometry(0.034, 14, 14);
    const tex = createSpongeTexture(spongeColor);

    const rand = createSeededRandom(seed + 101);
    const sprinkleList: SprinkleSpec[] = [];
    for (let i = 0; i < 42; i++) {
      // Keep center clear for candle (r between 0.16 and 0.78)
      const r = 0.17 + Math.sqrt(rand()) * 0.61;
      const theta = rand() * Math.PI * 2;
      const edgeSlope = Math.pow(r / 0.878, 4.2) * 0.03;
      const y = 0.122 - edgeSlope;
      sprinkleList.push({
        pos: [Math.cos(theta) * r, y, Math.sin(theta) * r],
        rot: [
          Math.PI * 0.5 + (rand() - 0.5) * 0.3,
          rand() * Math.PI * 2,
          (rand() - 0.5) * 0.4,
        ],
        color: SPRINKLE_PALETTE[i % SPRINKLE_PALETTE.length],
        scale: 0.85 + rand() * 0.45,
        delay: (i / 42) * 0.38,
      });
    }

    const angles: number[] = [];
    const beadCount = 24;
    for (let i = 0; i < beadCount; i++) {
      angles.push((i / beadCount) * Math.PI * 2);
    }

    return {
      bottomGeo: bottom,
      fillingGeo: filling,
      topGeo: top,
      icingGeo: icing,
      pipingGeo: piping,
      sprinkleGeo: sprinkle,
      pearlGeo: pearl,
      spongeTex: tex,
      sprinkles: sprinkleList,
      pipingAngles: angles,
    };
  }, [seed, spongeColor]);

  useEffect(() => {
    return () => {
      bottomGeo.dispose();
      fillingGeo.dispose();
      topGeo.dispose();
      icingGeo.dispose();
      pipingGeo.dispose();
      sprinkleGeo.dispose();
      pearlGeo.dispose();
      spongeTex.dispose();
    };
  }, [bottomGeo, fillingGeo, topGeo, icingGeo, pipingGeo, sprinkleGeo, pearlGeo, spongeTex]);

  // Apply per-instance colors to rainbow sprinkles once
  useEffect(() => {
    if (!sprinklesRef.current) return;
    const color = new THREE.Color();
    sprinkles.forEach((sp, i) => {
      color.set(sp.color);
      sprinklesRef.current!.setColorAt(i, color);
    });
    if (sprinklesRef.current.instanceColor) {
      sprinklesRef.current.instanceColor.needsUpdate = true;
    }
  }, [sprinkles]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const t = timelineRef.current * animationSpeed;

    // 1. Bottom sponge tier drops in: 0.42s -> 0.92s
    const p1 = Math.min(1, Math.max(0, (t - 0.42) / 0.5));
    if (bottomTierRef.current) {
      const s = runtime.reducedMotion ? 1 : easeOutBack(p1);
      const drop = runtime.reducedMotion ? 0 : (1 - easeOutCubic(p1)) * 0.55;
      // Subtle squash on landing
      const squash = p1 > 0.65 && p1 < 1 && !runtime.reducedMotion ? Math.sin(((p1 - 0.65) / 0.35) * Math.PI) * 0.08 : 0;
      bottomTierRef.current.position.set(0, 0.17 + drop, 0);
      bottomTierRef.current.scale.set(
        Math.max(0.001, s + squash),
        Math.max(0.001, s - squash * 0.8),
        Math.max(0.001, s + squash)
      );
      bottomTierRef.current.visible = p1 > 0.01;
    }

    // 2. Strawberry cream filling + pearl border pops in: 0.75s -> 1.18s
    const p2 = Math.min(1, Math.max(0, (t - 0.75) / 0.43));
    if (fillingTierRef.current) {
      const s = runtime.reducedMotion ? 1 : easeOutBack(p2);
      fillingTierRef.current.position.set(0, 0.395, 0);
      fillingTierRef.current.scale.set(Math.max(0.001, s), Math.max(0.001, s), Math.max(0.001, s));
      fillingTierRef.current.visible = p2 > 0.01;
    }

    // 3. Top sponge tier lands: 1.0s -> 1.48s
    const p3 = Math.min(1, Math.max(0, (t - 1.0) / 0.48));
    if (topTierRef.current) {
      const s = runtime.reducedMotion ? 1 : easeOutBack(p3);
      const drop = runtime.reducedMotion ? 0 : (1 - easeOutCubic(p3)) * 0.65;
      topTierRef.current.position.set(0, 0.60 + drop, 0);
      topTierRef.current.scale.set(Math.max(0.001, s), Math.max(0.001, s), Math.max(0.001, s));
      topTierRef.current.visible = p3 > 0.01;
    }

    // 4. Whipped cream icing & drips pour down: 1.32s -> 1.82s
    const p4 = Math.min(1, Math.max(0, (t - 1.32) / 0.5));
    if (icingGroupRef.current) {
      const sXZ = runtime.reducedMotion ? 1 : easeOutCubic(p4);
      const sY = runtime.reducedMotion ? 1 : easeOutBack(p4);
      icingGroupRef.current.position.set(0, 0.735 + (1 - sXZ) * 0.18, 0);
      icingGroupRef.current.scale.set(Math.max(0.001, sXZ), Math.max(0.001, sY), Math.max(0.001, sXZ));
      icingGroupRef.current.visible = p4 > 0.01;
    }

    // 5. Rainbow sprinkles pop onto top surface: 1.62s -> 2.15s
    if (sprinklesRef.current) {
      sprinkles.forEach((sp, i) => {
        const spP = Math.min(1, Math.max(0, (t - (1.62 + sp.delay)) / 0.28));
        const s = runtime.reducedMotion ? (spP > 0 ? 1 : 0) : easeOutBack(spP);
        const drop = runtime.reducedMotion ? 0 : (1 - easeOutCubic(spP)) * 0.25;
        dummy.position.set(sp.pos[0], sp.pos[1] + drop, sp.pos[2]);
        dummy.rotation.set(sp.rot[0], sp.rot[1], sp.rot[2]);
        dummy.scale.setScalar(Math.max(0.0001, s * sp.scale));
        dummy.updateMatrix();
        sprinklesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      sprinklesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Joyful whole-cake bounce during celebration burst
    if (rootRef.current) {
      const burstAge = burstTimeRef.current >= 0 ? elapsedSeconds - burstTimeRef.current : -1;
      let bounceY = 0;
      let squash = 0;
      if (burstAge >= 0 && burstAge < 0.85 && !runtime.reducedMotion) {
        bounceY = Math.abs(Math.sin(burstAge * Math.PI * 3.0)) * Math.exp(-burstAge * 3.6) * 0.09;
        squash = Math.sin(burstAge * Math.PI * 3.0) * Math.exp(-burstAge * 4.0) * 0.035;
      }
      rootRef.current.position.set(0, platterTopY + 0.018 + bounceY, 0);
      rootRef.current.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5);
    }
  });

  return (
    <group ref={rootRef} position={[0, platterTopY + 0.018, 0]}>
      {/* Bottom golden sponge tier */}
      <mesh ref={bottomTierRef} geometry={bottomGeo} castShadow receiveShadow>
        <meshStandardMaterial map={spongeTex} roughness={0.62} metalness={0.02} />
      </mesh>

      {/* Strawberry cream filling + scalloped pearl piping */}
      <group ref={fillingTierRef}>
        <mesh geometry={fillingGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={fillingColor}
            roughness={0.32}
            metalness={0.02}
            clearcoat={0.35}
          />
        </mesh>
        {pipingAngles.map((angle, idx) => (
          <mesh
            key={idx}
            geometry={pipingGeo}
            position={[Math.cos(angle) * 0.885, 0.01, Math.sin(angle) * 0.885]}
            scale={[1, 0.8, 1]}
          >
            <meshPhysicalMaterial
              color={icingColor}
              roughness={0.22}
              clearcoat={0.65}
            />
          </mesh>
        ))}
      </group>

      {/* Top golden sponge tier */}
      <mesh ref={topTierRef} geometry={topGeo} castShadow receiveShadow>
        <meshStandardMaterial map={spongeTex} roughness={0.62} metalness={0.02} />
      </mesh>

      {/* Glossy whipped icing cap + 3D drips + sugar pearls */}
      <group ref={icingGroupRef}>
        <mesh geometry={icingGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={icingColor}
            roughness={0.18}
            metalness={0.02}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Delicate sugar pearl crown around top rim */}
        {pipingAngles.filter((_, idx) => idx % 2 === 0).map((angle, idx) => (
          <mesh
            key={idx}
            geometry={pearlGeo}
            position={[Math.cos(angle) * 0.78, 0.115, Math.sin(angle) * 0.78]}
          >
            <meshPhysicalMaterial
              color={fillingColor}
              roughness={0.18}
              metalness={0.12}
              clearcoat={0.9}
            />
          </mesh>
        ))}

        {/* 3D rainbow sprinkles */}
        <instancedMesh
          ref={sprinklesRef}
          args={[sprinkleGeo, undefined, sprinkles.length]}
          castShadow
        >
          <meshPhysicalMaterial roughness={0.22} clearcoat={0.75} />
        </instancedMesh>
      </group>
    </group>
  );
};
