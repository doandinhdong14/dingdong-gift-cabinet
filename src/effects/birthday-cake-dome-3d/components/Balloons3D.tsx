import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createSeededRandom,
  easeOutBack,
  useEffectFrame,
  type EffectRuntime,
} from '../../../effect-sdk';
import { createBalloonGeometry } from '../utils/cakeGeometries';

interface Balloons3DProps {
  runtime: EffectRuntime;
  balloonCount: number;
  timelineRef: React.MutableRefObject<number>;
  burstTimeRef: React.MutableRefObject<number>;
  animationSpeed: number;
  seed: number;
}

interface BalloonSpec {
  basePos: [number, number, number];
  scale: number;
  color: string;
  phase: number;
  bobAmp: number;
  bobFreq: number;
  swayAmp: number;
  delay: number;
}

const BALLOON_SLOTS: Array<{ pos: [number, number, number]; color: string; scale: number }> = [
  { pos: [-1.05, 0.25, -0.35], color: '#86EFAC', scale: 0.92 }, // Mint green left
  { pos: [1.06, 0.16, -0.25], color: '#FDBA74', scale: 0.96 },  // Peach coral right
  { pos: [0.95, -0.45, 0.42], color: '#FDE047', scale: 0.78 },  // Butter yellow front-right
  { pos: [-0.94, -0.42, 0.46], color: '#F9A8D4', scale: 0.76 }, // Rose pink front-left
  { pos: [-0.62, 0.78, -0.68], color: '#93C5FD', scale: 0.85 }, // Sky blue upper-back-left
  { pos: [0.64, 0.74, -0.64], color: '#C4B5FD', scale: 0.84 },  // Lavender upper-back-right
  { pos: [0.02, 0.86, -0.92], color: '#FCA5A5', scale: 0.78 },  // Coral back-center
  { pos: [-1.14, -0.08, -0.58], color: '#A5F3FC', scale: 0.74 }, // Ice cyan side
];

export const Balloons3D: React.FC<Balloons3DProps> = ({
  runtime,
  balloonCount,
  timelineRef,
  burstTimeRef,
  animationSpeed,
  seed,
}) => {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  const { balloonGeo, stringGeo, specs } = useMemo(() => {
    const bGeo = createBalloonGeometry(0.21, 0.44, 28);
    // Subtle curved dangling string below the balloon knot
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.24, 0),
      new THREE.Vector3(0.02, -0.42, 0.01),
      new THREE.Vector3(-0.02, -0.62, -0.01),
      new THREE.Vector3(0.01, -0.82, 0.01),
    ]);
    const sGeo = new THREE.TubeGeometry(curve, 14, 0.0045, 6, false);

    const rand = createSeededRandom(seed + 55);
    const list: BalloonSpec[] = BALLOON_SLOTS.slice(0, balloonCount).map((slot, idx) => ({
      basePos: slot.pos,
      scale: slot.scale,
      color: slot.color,
      phase: rand() * Math.PI * 2,
      bobAmp: 0.065 + rand() * 0.04,
      bobFreq: 1.15 + rand() * 0.55,
      swayAmp: 0.08 + rand() * 0.05,
      delay: 0.12 + idx * 0.09,
    }));

    return { balloonGeo: bGeo, stringGeo: sGeo, specs: list };
  }, [balloonCount, seed]);

  useEffect(() => {
    return () => {
      balloonGeo.dispose();
      stringGeo.dispose();
    };
  }, [balloonGeo, stringGeo]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const t = timelineRef.current * animationSpeed;
    const burstAge = burstTimeRef.current >= 0 ? elapsedSeconds - burstTimeRef.current : -1;

    specs.forEach((spec, idx) => {
      const grp = groupRefs.current[idx];
      if (!grp) return;

      const enterP = Math.min(1, Math.max(0, (t - spec.delay) / 0.55));
      const popScale = runtime.reducedMotion ? (enterP > 0 ? 1 : 0) : easeOutBack(enterP);

      const floatY = runtime.reducedMotion
        ? 0
        : Math.sin(elapsedSeconds * spec.bobFreq + spec.phase) * spec.bobAmp;
      const swayZ = runtime.reducedMotion
        ? 0
        : Math.sin(elapsedSeconds * spec.bobFreq * 0.75 + spec.phase) * spec.swayAmp;
      const swayX = runtime.reducedMotion
        ? 0
        : Math.cos(elapsedSeconds * spec.bobFreq * 0.65 + spec.phase) * (spec.swayAmp * 0.65);

      let burstLift = 0;
      if (burstAge >= 0 && burstAge < 1.3 && !runtime.reducedMotion) {
        burstLift = Math.sin(burstAge * Math.PI * 1.8) * Math.exp(-burstAge * 2.2) * 0.16;
      }

      grp.position.set(
        spec.basePos[0] + swayX * 0.35,
        spec.basePos[1] + floatY + burstLift,
        spec.basePos[2]
      );
      grp.rotation.set(swayX, 0, swayZ);
      grp.scale.setScalar(Math.max(0.0001, popScale * spec.scale));
      grp.visible = enterP > 0.01;
    });
  });

  if (specs.length === 0) return null;

  return (
    <group>
      {specs.map((spec, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={spec.basePos}
        >
          <mesh geometry={balloonGeo} castShadow>
            <meshPhysicalMaterial
              color={spec.color}
              roughness={0.14}
              metalness={0.04}
              clearcoat={1.0}
              clearcoatRoughness={0.08}
              transparent
              opacity={0.94}
            />
          </mesh>
          <mesh geometry={stringGeo}>
            <meshStandardMaterial color="#B8AEC8" roughness={0.5} transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
