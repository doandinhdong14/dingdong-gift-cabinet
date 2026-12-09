import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { calculateFloatOffset } from '../../../shared-assets';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createHeadlineTexture } from '../utils/proceduralArt';
import { createBalloonLatheGeometry, type DrumSpinState } from '../utils/wheelMath';

interface BirthdayHeaderAndBalloonsProps {
  runtime: EffectRuntime;
  headlineText: string;
  goldColor: string;
  accentColor: string;
  showBalloons: boolean;
  motionIntensity: number;
  spinStateRef: React.MutableRefObject<DrumSpinState>;
}

interface BalloonSpec {
  id: string;
  basePos: [number, number, number];
  scale: number;
  baseTiltZ: number;
  phase: number;
  freq: number;
  isHero: boolean;
  tint: string;
}

function createCurvedRibbonGeometry(length: number, swaySeed: number): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.sin(t * Math.PI * 2.4 + swaySeed) * 0.08 * t;
    const y = -0.66 - t * length;
    const z = Math.cos(t * Math.PI * 1.9 + swaySeed) * 0.06 * t;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 24, 0.011, 6, false);
}

export const BirthdayHeaderAndBalloons: React.FC<BirthdayHeaderAndBalloonsProps> = ({
  runtime,
  headlineText,
  goldColor,
  accentColor,
  showBalloons,
  motionIntensity,
  spinStateRef,
}) => {
  const headerGroupRef = useRef<THREE.Group>(null);
  const headlineMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const balloonGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const balloonBodyMatRefs = useRef<Array<THREE.MeshPhysicalMaterial | null>>([]);

  const headlineArt = useMemo(
    () => createHeadlineTexture(headlineText, goldColor),
    [headlineText, goldColor]
  );

  useEffect(() => {
    return () => {
      headlineArt.texture.dispose();
    };
  }, [headlineArt]);

  const balloonGeo = useMemo(() => createBalloonLatheGeometry(32), []);
  const ribbonGeoA = useMemo(() => createCurvedRibbonGeometry(0.95, 0.4), []);
  const ribbonGeoB = useMemo(() => createCurvedRibbonGeometry(1.05, 1.9), []);

  useEffect(() => {
    return () => {
      balloonGeo.dispose();
      ribbonGeoA.dispose();
      ribbonGeoB.dispose();
    };
  }, [balloonGeo, ribbonGeoA, ribbonGeoB]);

  const balloons = useMemo<BalloonSpec[]>(
    () => [
      // Two hero balloons upper-right of "Happy Birthday" matching the reference video
      {
        id: 'hero-left',
        basePos: [1.46, 1.72, 0.25],
        scale: 0.43,
        baseTiltZ: -0.14,
        phase: 0.2,
        freq: 1.15,
        isHero: true,
        tint: goldColor,
      },
      {
        id: 'hero-right',
        basePos: [1.92, 1.48, 0.04],
        scale: 0.4,
        baseTiltZ: 0.24,
        phase: 1.8,
        freq: 1.02,
        isHero: true,
        tint: goldColor,
      },
      // Depth-layer accent 3D balloons in background space
      {
        id: 'bg-left-1',
        basePos: [-2.45, 1.28, -1.65],
        scale: 0.42,
        baseTiltZ: -0.18,
        phase: 2.6,
        freq: 0.85,
        isHero: false,
        tint: accentColor,
      },
      {
        id: 'bg-left-2',
        basePos: [-2.95, -0.55, -2.1],
        scale: 0.36,
        baseTiltZ: 0.14,
        phase: 4.1,
        freq: 0.92,
        isHero: false,
        tint: goldColor,
      },
      {
        id: 'bg-right-1',
        basePos: [2.85, -0.75, -1.9],
        scale: 0.38,
        baseTiltZ: -0.16,
        phase: 3.3,
        freq: 0.78,
        isHero: false,
        tint: accentColor,
      },
    ],
    [goldColor, accentColor]
  );

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const spin = spinStateRef.current;

    // Header glides in smoothly as the wheel nears the target day (progress >= 0.45)
    const appearProgress =
      spin.progress <= 0.45
        ? 0
        : spin.isLocked
        ? 1
        : (spin.progress - 0.45) / 0.55;
    const revealEase = easeOutCubic(appearProgress);
    const popEase = spin.isLocked ? easeOutBack(Math.min(1, spin.lockElapsed / 0.6)) : revealEase;

    if (headerGroupRef.current && headlineMatRef.current) {
      headerGroupRef.current.visible = appearProgress > 0.01;
      const floatY = runtime.reducedMotion
        ? 0
        : calculateFloatOffset(elapsedSeconds, 1.1, 0.05 * motionIntensity);
      const tiltY = runtime.reducedMotion
        ? 0
        : Math.sin(elapsedSeconds * 0.75) * 0.055 * motionIntensity;
      headerGroupRef.current.position.set(
        0,
        1.54 - (1 - revealEase) * 0.22 + floatY,
        0.18
      );
      headerGroupRef.current.rotation.y = tiltY;
      headerGroupRef.current.scale.setScalar(0.84 + popEase * 0.12);
      headlineMatRef.current.opacity = revealEase;
    }

    if (showBalloons) {
      for (let i = 0; i < balloons.length; i++) {
        const grp = balloonGroupRefs.current[i];
        const mat = balloonBodyMatRefs.current[i];
        const spec = balloons[i];
        if (!grp || !mat) continue;

        const delayT = spec.isHero ? appearProgress : Math.max(0, appearProgress * 1.1 - 0.15);
        const bEase = easeOutBack(Math.min(1, delayT));
        grp.visible = delayT > 0.01;
        if (!grp.visible) continue;

        const bob = runtime.reducedMotion
          ? 0
          : calculateFloatOffset(elapsedSeconds + spec.phase, spec.freq, 0.11 * motionIntensity);
        const swayZ = runtime.reducedMotion
          ? 0
          : Math.sin(elapsedSeconds * spec.freq * 0.8 + spec.phase) * 0.09 * motionIntensity;
        const swayY = runtime.reducedMotion
          ? 0
          : Math.cos(elapsedSeconds * spec.freq * 0.65 + spec.phase) * 0.22 * motionIntensity;

        grp.position.set(
          spec.basePos[0],
          spec.basePos[1] - (1 - bEase) * 0.55 + bob,
          spec.basePos[2]
        );
        grp.rotation.z = spec.baseTiltZ + swayZ;
        grp.rotation.y = swayY;
        grp.scale.setScalar(spec.scale * Math.max(0.001, bEase));
        mat.opacity = (spec.isHero ? 0.56 : 0.42) * Math.min(1, delayT * 1.3);
      }
    }
  });

  return (
    <group>
      {/* Floating 3D "Happy Birthday" Script Header */}
      <group ref={headerGroupRef} position={[0, 1.54, 0.18]} visible={false}>
        <mesh>
          <planeGeometry args={[3.1, 3.1 / headlineArt.aspect]} />
          <meshBasicMaterial
            ref={headlineMatRef}
            map={headlineArt.texture}
            transparent
            depthWrite={false}
            toneMapped={false}
            opacity={0}
          />
        </mesh>
      </group>

      {/* 3D Balloons with Curved Swaying Ribbons */}
      {showBalloons &&
        balloons.map((spec, idx) => (
          <group
            key={spec.id}
            ref={(el) => {
              balloonGroupRefs.current[idx] = el;
            }}
            visible={false}
          >
            {/* Luminous glossy champagne balloon shell */}
            <mesh geometry={balloonGeo}>
              <meshPhysicalMaterial
                ref={(el) => {
                  balloonBodyMatRefs.current[idx] = el;
                }}
                color="#fff2d6"
                emissive={spec.tint}
                emissiveIntensity={spec.isHero ? 0.72 : 0.48}
                roughness={0.16}
                metalness={0.28}
                clearcoat={1.0}
                clearcoatRoughness={0.08}
                transparent
                opacity={0.72}
              />
            </mesh>

            {/* Balloon knot */}
            <mesh position={[0, -0.68, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.065, 0.09, 12]} />
              <meshStandardMaterial
                color={spec.tint}
                emissive={spec.tint}
                emissiveIntensity={0.45}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>

            {/* Curved 3D ribbon string */}
            <mesh geometry={idx % 2 === 0 ? ribbonGeoA : ribbonGeoB}>
              <meshStandardMaterial
                color={goldColor}
                emissive={goldColor}
                emissiveIntensity={0.35}
                metalness={0.75}
                roughness={0.28}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
};
