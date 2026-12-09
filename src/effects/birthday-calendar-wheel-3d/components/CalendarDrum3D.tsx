import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createCalendarDayTexture, createMonthLabelTexture } from '../utils/proceduralArt';
import {
  createArrow3DGeometry,
  getVisibleDrumSlots,
  type DrumSpinState,
} from '../utils/wheelMath';

interface CalendarDrum3DProps {
  runtime: EffectRuntime;
  targetDay: number;
  monthLabel: string;
  goldColor: string;
  spotlightColor: string;
  motionIntensity: number;
  spinStateRef: React.MutableRefObject<DrumSpinState>;
  onDrumClick: () => void;
}

const SLOT_COUNT = 7;
const DRUM_RADIUS = 1.92;
const STEP_ANGLE = 0.45;

export const CalendarDrum3D: React.FC<CalendarDrum3DProps> = ({
  runtime,
  targetDay,
  monthLabel,
  goldColor,
  spotlightColor,
  motionIntensity,
  spinStateRef,
  onDrumClick,
}) => {
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const drumRootRef = useRef<THREE.Group>(null);
  const leftGearRef = useRef<THREE.Group>(null);
  const rightGearRef = useRef<THREE.Group>(null);
  const arrowGroupRef = useRef<THREE.Group>(null);
  const monthMeshRef = useRef<THREE.Mesh>(null);
  const monthMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const focusArcRef = useRef<THREE.Group>(null);

  const slotGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const slotMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const slotMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useEffect(() => {
    gl.domElement.style.cursor = hovered ? 'pointer' : 'grab';
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [hovered, gl.domElement]);

  // Pre-generate textures for days 1..31 (standard) + highlighted target day
  const dayTextures = useMemo(() => {
    const standard: THREE.CanvasTexture[] = [];
    for (let d = 1; d <= 31; d++) {
      standard.push(createCalendarDayTexture(d, goldColor, spotlightColor, false).texture);
    }
    const targetTex = createCalendarDayTexture(targetDay, goldColor, spotlightColor, true).texture;
    return { standard, targetTex };
  }, [targetDay, goldColor, spotlightColor]);

  useEffect(() => {
    return () => {
      dayTextures.standard.forEach((t) => t.dispose());
      dayTextures.targetTex.dispose();
    };
  }, [dayTextures]);

  const monthArt = useMemo(
    () => createMonthLabelTexture(monthLabel, goldColor),
    [monthLabel, goldColor]
  );

  useEffect(() => {
    return () => {
      monthArt.texture.dispose();
    };
  }, [monthArt]);

  const arrowGeo = useMemo(() => createArrow3DGeometry(), []);

  useEffect(() => {
    return () => {
      arrowGeo.dispose();
    };
  }, [arrowGeo]);

  // Mechanical tick peg angles around the cylinder wheel
  const gearTicks = useMemo(() => {
    const arr: number[] = [];
    const total = 16;
    for (let i = 0; i < total; i++) {
      arr.push((i / total) * Math.PI * 2);
    }
    return arr;
  }, []);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const spin = spinStateRef.current;
    const slots = getVisibleDrumSlots(
      spin.continuousDay,
      targetDay,
      spin.isLocked,
      DRUM_RADIUS,
      STEP_ANGLE,
      3
    );

    // Subtle 3D lock pop + gentle breathing on the entire drum
    if (drumRootRef.current) {
      const popScale = 1 + spin.lockBounce * 0.45 * motionIntensity;
      drumRootRef.current.scale.setScalar(popScale);
    }

    // Rotate mechanical flanking rings in sync with calendar scroll
    const wheelAngle = spin.continuousDay * STEP_ANGLE;
    if (leftGearRef.current) {
      leftGearRef.current.rotation.x = wheelAngle;
    }
    if (rightGearRef.current) {
      rightGearRef.current.rotation.x = wheelAngle;
    }

    // Update each of the 9 curved slot meshes dynamically without React re-renders
    for (let i = 0; i < SLOT_COUNT; i++) {
      const grp = slotGroupRefs.current[i];
      const mesh = slotMeshRefs.current[i];
      const mat = slotMatRefs.current[i];
      const slot = slots[i];

      if (!grp || !mesh || !mat) continue;

      if (!slot) {
        grp.visible = false;
        continue;
      }

      grp.visible = true;
      grp.position.set(0, slot.y, slot.z);
      grp.rotation.x = slot.rotX;

      const focusScale = slot.isFocus ? slot.scale * (1 + spin.lockBounce * 0.5) : slot.scale;
      mesh.scale.setScalar(focusScale);

      const useTarget = slot.isFocus || (spin.isLocked && slot.day === targetDay && Math.abs(slot.offset) < 0.35);
      const nextMap = useTarget ? dayTextures.targetTex : dayTextures.standard[slot.day - 1];
      if (mat.map !== nextMap) {
        mat.map = nextMap;
        mat.needsUpdate = true;
      }
      mat.opacity = slot.opacity;
    }

    // Animate 3D glowing pointer arrow (→) and Month label ("Tháng 7") on lock
    const revealT = spin.isLocked ? Math.min(1, spin.lockElapsed / 0.55) : 0;
    const arrowEase = easeOutBack(revealT);
    const monthEase = easeOutCubic(revealT);

    if (arrowGroupRef.current) {
      arrowGroupRef.current.visible = revealT > 0.01;
      const pulse = spin.isLocked && !runtime.reducedMotion
        ? Math.sin(elapsedSeconds * 3.1) * 0.045 * motionIntensity
        : 0;
      arrowGroupRef.current.position.set(-0.98 + (1 - arrowEase) * -0.45 + pulse, -0.02, 0.14);
      arrowGroupRef.current.scale.setScalar(Math.max(0.001, arrowEase * 0.92));
      arrowGroupRef.current.rotation.y = Math.sin(elapsedSeconds * 1.6) * 0.12 * motionIntensity;
    }

    if (monthMeshRef.current && monthMatRef.current) {
      monthMeshRef.current.visible = revealT > 0.01;
      monthMeshRef.current.position.set(1.24 + (1 - monthEase) * 0.36, -0.1, 0.12);
      monthMeshRef.current.scale.setScalar(0.88 + monthEase * 0.12);
      monthMatRef.current.opacity = monthEase;
    }

    if (focusArcRef.current) {
      focusArcRef.current.visible = revealT > 0.02;
      const ringScale = 0.85 + arrowEase * 0.15;
      focusArcRef.current.scale.setScalar(ringScale);
      focusArcRef.current.rotation.z = elapsedSeconds * 0.18 * motionIntensity;
    }
  });

  return (
    <group
      ref={drumRootRef}
      position={[0, -0.22, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onDrumClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Invisible hit target sphere/cylinder for comfortable clicking */}
      <mesh visible={false}>
        <boxGeometry args={[2.9, 3.0, 1.4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* 9 cylindrical day slots */}
      {Array.from({ length: SLOT_COUNT }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            slotGroupRefs.current[i] = el;
          }}
        >
          <mesh
            ref={(el) => {
              slotMeshRefs.current[i] = el;
            }}
          >
            <planeGeometry args={[1.5, 0.76]} />
            <meshBasicMaterial
              ref={(el) => {
                slotMatRefs.current[i] = el;
              }}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Left & right subtle 3D mechanical gold wheel rims (gives true cylindrical depth when orbiting) */}
      <group position={[0, 0, -DRUM_RADIUS]}>
        <group ref={leftGearRef} position={[-1.08, 0, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[DRUM_RADIUS, 0.014, 10, 64]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={0.28}
              metalness={0.85}
              roughness={0.22}
              transparent
              opacity={0.42}
            />
          </mesh>
          {gearTicks.map((ang, idx) => (
            <mesh
              key={idx}
              position={[0, Math.sin(ang) * DRUM_RADIUS, Math.cos(ang) * DRUM_RADIUS]}
              rotation={[ang, 0, 0]}
            >
              <boxGeometry args={[0.07, 0.018, 0.018]} />
              <meshStandardMaterial
                color={goldColor}
                emissive={goldColor}
                emissiveIntensity={0.35}
                metalness={0.85}
                roughness={0.25}
                transparent
                opacity={0.5}
              />
            </mesh>
          ))}
        </group>

        <group ref={rightGearRef} position={[1.08, 0, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[DRUM_RADIUS, 0.014, 10, 64]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={0.28}
              metalness={0.85}
              roughness={0.22}
              transparent
              opacity={0.42}
            />
          </mesh>
          {gearTicks.map((ang, idx) => (
            <mesh
              key={idx}
              position={[0, Math.sin(ang) * DRUM_RADIUS, Math.cos(ang) * DRUM_RADIUS]}
              rotation={[ang, 0, 0]}
            >
              <boxGeometry args={[0.07, 0.018, 0.018]} />
              <meshStandardMaterial
                color={goldColor}
                emissive={goldColor}
                emissiveIntensity={0.35}
                metalness={0.85}
                roughness={0.25}
                transparent
                opacity={0.5}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Subtle golden halo ring framing the locked center date */}
      <group ref={focusArcRef} position={[0, -0.02, -0.08]} visible={false}>
        <mesh>
          <torusGeometry args={[0.88, 0.012, 10, 64]} />
          <meshStandardMaterial
            color={goldColor}
            emissive={spotlightColor}
            emissiveIntensity={0.8}
            metalness={0.85}
            roughness={0.2}
            transparent
            opacity={0.34}
          />
        </mesh>
      </group>

      {/* 3D Beveled Golden Arrow (→) */}
      <group ref={arrowGroupRef} position={[-0.98, -0.02, 0.14]} visible={false}>
        <mesh geometry={arrowGeo}>
          <meshStandardMaterial
            color="#fff2cf"
            emissive={goldColor}
            emissiveIntensity={0.92}
            metalness={0.82}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Month Label ("Tháng 7") */}
      <mesh ref={monthMeshRef} position={[1.24, -0.1, 0.12]} visible={false}>
        <planeGeometry args={[1.65, 1.65 / monthArt.aspect]} />
        <meshBasicMaterial
          ref={monthMatRef}
          map={monthArt.texture}
          transparent
          depthWrite={false}
          toneMapped={false}
          opacity={0}
        />
      </mesh>
    </group>
  );
};
