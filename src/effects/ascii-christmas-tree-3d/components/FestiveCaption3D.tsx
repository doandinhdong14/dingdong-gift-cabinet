import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';

interface FestiveCaption3DProps {
  runtime: EffectRuntime;
  titleText: string;
  subtitleText: string;
  visible: boolean;
  yPosition: number;
  buildProgressRef: React.MutableRefObject<number>;
}

/**
 * Renders crisp glowing typography ("MERRY CHRISTMAS" / subtitle) in 3D space
 * beneath the tree, gently facing the camera around Y so it remains readable
 * from every 360° viewing angle without blocking OrbitControls pointer drag.
 */
export const FestiveCaption3D: React.FC<FestiveCaption3DProps> = ({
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
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spaced uppercase styling matching the video's cinematic winter title
      const cleanTitle = (titleText || 'MERRY CHRISTMAS').trim().toUpperCase();
      const spacedTitle = cleanTitle.split('').join(' ');

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Soft outer luminescence
      ctx.save();
      ctx.font = '600 70px "Georgia", "Times New Roman", serif';
      ctx.shadowColor = 'rgba(200, 235, 255, 0.75)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(245, 250, 255, 0.96)';
      ctx.fillText(spacedTitle, canvas.width / 2, 130);
      ctx.restore();

      // Subtle divider hairline
      ctx.strokeStyle = 'rgba(180, 225, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.34, 200);
      ctx.lineTo(canvas.width * 0.66, 200);
      ctx.stroke();

      // Subtitle
      if (subtitleText && subtitleText.trim().length > 0) {
        const cleanSub = subtitleText.trim().toUpperCase();
        const spacedSub = cleanSub.split('').join(' ');
        ctx.save();
        ctx.font = '500 26px "JetBrains Mono", "Consolas", monospace';
        ctx.shadowColor = 'rgba(147, 210, 255, 0.55)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(203, 226, 248, 0.85)';
        ctx.fillText(spacedSub, canvas.width / 2, 256);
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
    // Softly face camera horizontally so caption stays readable while spinning 360°
    const yaw = Math.atan2(camera.position.x, camera.position.z);
    meshRef.current.rotation.set(0, yaw, 0);

    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    const fade = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.82, 0.98);
    mat.opacity = visible ? fade : 0;
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={[0, yPosition, 0]}>
      <planeGeometry args={[4.1, 0.92]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
