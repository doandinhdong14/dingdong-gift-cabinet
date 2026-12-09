import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';

interface MinimalFestiveCaption3DProps {
  runtime: EffectRuntime;
  titleText: string;
  subtitleText: string;
  visible: boolean;
  yPosition: number;
  buildProgressRef: React.MutableRefObject<number>;
}

/**
 * Crisp luminous minimal LED typography ("MERRY CHRISTMAS" + year/subtitle)
 * matching the video's bottom greeting, gently facing the camera horizontally.
 */
export const MinimalFestiveCaption3D: React.FC<MinimalFestiveCaption3DProps> = ({
  runtime,
  titleText,
  subtitleText,
  visible,
  yPosition,
  buildProgressRef,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cleanTitle = (titleText || 'MERRY CHRISTMAS').trim().toUpperCase();
      const spacedTitle = cleanTitle.split('').join(' ');

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.save();
      ctx.font = '700 52px "JetBrains Mono", "Consolas", monospace';
      ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.96)';
      ctx.fillText(spacedTitle, canvas.width / 2, 118);
      ctx.restore();

      if (subtitleText && subtitleText.trim().length > 0) {
        const cleanSub = subtitleText.trim().toUpperCase();
        const spacedSub = cleanSub.split('').join(' ');
        ctx.save();
        ctx.font = '600 34px "JetBrains Mono", "Consolas", monospace';
        ctx.shadowColor = 'rgba(125, 211, 252, 0.7)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = 'rgba(203, 213, 225, 0.90)';
        ctx.fillText(spacedSub, canvas.width / 2, 212);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }, [titleText, subtitleText]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffectFrame(runtime, () => {
    if (!meshRef.current) return;
    const yaw = Math.atan2(camera.position.x, camera.position.z);
    meshRef.current.rotation.set(0, yaw, 0);

    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    const fade = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.82, 0.97);
    mat.opacity = visible ? fade : 0;
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={[0, yPosition, 0]}>
      <planeGeometry args={[4.2, 0.84]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
