import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createHeadlineTexture, createWishCardTexture } from '../utils/cakeTextures';

interface BirthdayTitle3DProps {
  runtime: EffectRuntime;
  headlinePrefix: string;
  headlineAccent: string;
  wishSubtitle: string;
  wishCardMessage: string;
  showWishCard: boolean;
  headlineColor: string;
  accentColor: string;
  timelineRef: React.MutableRefObject<number>;
  animationSpeed: number;
  yPosition: number;
}

export const BirthdayTitle3D: React.FC<BirthdayTitle3DProps> = ({
  runtime,
  headlinePrefix,
  headlineAccent,
  wishSubtitle,
  wishCardMessage,
  showWishCard,
  headlineColor,
  accentColor,
  timelineRef,
  animationSpeed,
  yPosition,
}) => {
  const { camera } = useThree();
  const titleMeshRef = useRef<THREE.Mesh>(null);
  const wishCardRef = useRef<THREE.Mesh>(null);
  const wishCardOpenRef = useRef(0);

  const headlineTex = useMemo(
    () =>
      createHeadlineTexture(
        headlinePrefix,
        headlineAccent,
        wishSubtitle,
        headlineColor,
        accentColor
      ),
    [headlinePrefix, headlineAccent, wishSubtitle, headlineColor, accentColor]
  );

  const wishCardTex = useMemo(
    () => createWishCardTexture(wishCardMessage, headlineColor, accentColor),
    [wishCardMessage, headlineColor, accentColor]
  );

  useEffect(() => {
    return () => {
      headlineTex.dispose();
      wishCardTex.dispose();
    };
  }, [headlineTex, wishCardTex]);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    const t = timelineRef.current * animationSpeed;

    // Title fades & glides in cleanly during cake assembly (0.78s -> 1.45s)
    const enterP = Math.min(1, Math.max(0, (t - 0.78) / 0.67));
    const yaw = Math.atan2(camera.position.x, camera.position.z);

    if (titleMeshRef.current) {
      const floatY = runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 1.4) * 0.032;
      const slideY = runtime.reducedMotion ? 0 : (1 - easeOutCubic(enterP)) * -0.22;
      const s = runtime.reducedMotion ? 1 : 0.92 + 0.08 * easeOutBack(enterP);

      titleMeshRef.current.position.set(0, yPosition + floatY + slideY, 0);
      titleMeshRef.current.rotation.set(0, yaw, 0);
      titleMeshRef.current.scale.setScalar(s);

      const mat = titleMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = easeOutCubic(enterP);
      titleMeshRef.current.visible = enterP > 0.01;
    }

    // Smoothly animate optional floating 3D Wish Card
    const targetWish = showWishCard ? 1 : 0;
    wishCardOpenRef.current += (targetWish - wishCardOpenRef.current) * Math.min(1, deltaSeconds * 8.5);

    if (wishCardRef.current) {
      const p = wishCardOpenRef.current;
      const visible = p > 0.015;
      wishCardRef.current.visible = visible;
      if (visible) {
        const floatY = runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 1.8) * 0.025;
        // Place cleanly in front-lower arc so it never hides the cake top or flame
        const radiusOut = 1.92;
        const cardX = Math.sin(yaw) * radiusOut;
        const cardZ = Math.cos(yaw) * radiusOut;
        wishCardRef.current.position.set(cardX, -0.35 + floatY + (1 - p) * -0.25, cardZ);
        wishCardRef.current.rotation.set(-0.08, yaw, 0);
        const s = 0.72 + 0.28 * p;
        wishCardRef.current.scale.set(s, s, s);
        (wishCardRef.current.material as THREE.MeshBasicMaterial).opacity = p;
      }
    }
  });

  return (
    <group>
      <mesh ref={titleMeshRef} position={[0, yPosition, 0]} renderOrder={15}>
        <planeGeometry args={[3.95, 1.08]} />
        <meshBasicMaterial
          map={headlineTex}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={wishCardRef} visible={false} renderOrder={20}>
        <planeGeometry args={[2.55, 1.04]} />
        <meshBasicMaterial
          map={wishCardTex}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
