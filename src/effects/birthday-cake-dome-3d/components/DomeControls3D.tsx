import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutBack, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createMedallionIconTexture, type MedallionIconKind } from '../utils/cakeTextures';

interface DomeControls3DProps {
  runtime: EffectRuntime;
  visible: boolean;
  accentColor: string;
  timelineRef: React.MutableRefObject<number>;
  animationSpeed: number;
  yPosition: number;
  onReplay: () => void;
  onCelebrate: () => void;
  onToggleWishCard: () => void;
}

interface PillButtonProps {
  kind: MedallionIconKind;
  xOffset: number;
  accentColor: string;
  onClick: () => void;
}

const PillButton3D: React.FC<PillButtonProps> = ({ kind, xOffset, accentColor, onClick }) => {
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const idleTex = useMemo(() => createMedallionIconTexture(kind, accentColor, false), [kind, accentColor]);
  const hoverTex = useMemo(() => createMedallionIconTexture(kind, accentColor, true), [kind, accentColor]);

  useEffect(() => {
    return () => {
      idleTex.dispose();
      hoverTex.dispose();
    };
  }, [idleTex, hoverTex]);

  useEffect(() => {
    if (hovered) {
      gl.domElement.style.cursor = 'pointer';
    } else {
      gl.domElement.style.cursor = 'grab';
    }
  }, [hovered, gl.domElement]);

  return (
    <mesh
      ref={meshRef}
      position={[xOffset, 0, 0]}
      scale={hovered ? 1.15 : 1.0}
      renderOrder={18}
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
        onClick();
      }}
    >
      <planeGeometry args={[0.28, 0.28]} />
      <meshBasicMaterial
        map={hovered ? hoverTex : idleTex}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const DomeControls3D: React.FC<DomeControls3DProps> = ({
  runtime,
  visible,
  accentColor,
  timelineRef,
  animationSpeed,
  yPosition,
  onReplay,
  onCelebrate,
  onToggleWishCard,
}) => {
  const { camera } = useThree();
  const barRef = useRef<THREE.Group>(null);

  useEffectFrame(runtime, () => {
    if (!visible || !barRef.current) return;
    const t = timelineRef.current * animationSpeed;
    // Appear softly right as candle ignites (2.45s -> 3.0s)
    const enterP = Math.min(1, Math.max(0, (t - 2.45) / 0.55));
    const s = runtime.reducedMotion ? (enterP > 0 ? 1 : 0) : easeOutBack(enterP);

    const yaw = Math.atan2(camera.position.x, camera.position.z);
    barRef.current.position.set(0, yPosition, 0);
    barRef.current.rotation.set(0, yaw, 0);
    barRef.current.scale.setScalar(Math.max(0.0001, s));
    barRef.current.visible = enterP > 0.01;
  });

  if (!visible) return null;

  return (
    <group ref={barRef} position={[0, yPosition, 0]} visible={false}>
      <PillButton3D kind="replay" xOffset={-0.38} accentColor={accentColor} onClick={onReplay} />
      <PillButton3D kind="celebrate" xOffset={0} accentColor={accentColor} onClick={onCelebrate} />
      <PillButton3D kind="wish" xOffset={0.38} accentColor={accentColor} onClick={onToggleWishCard} />
    </group>
  );
};
