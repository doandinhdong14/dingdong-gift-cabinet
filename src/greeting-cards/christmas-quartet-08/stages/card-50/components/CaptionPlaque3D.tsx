import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';

export interface CaptionPlaque3DProps {
  visible: boolean;
  titleText: string;
  subtitleText: string;
  yPosition: number;
}

function createCaptionTexture(titleText: string, subtitleText: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle soft dark-spruce text shadow for readability over cream snow
    ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#244234';
    ctx.font = '600 66px Georgia, "Times New Roman", serif';
    ctx.fillText(titleText, 512, subtitleText ? 98 : 128, 940);

    if (subtitleText) {
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#476558';
      ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
      ctx.fillText(subtitleText, 512, 168, 920);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const CaptionPlaque3D: React.FC<CaptionPlaque3DProps> = ({
  visible,
  titleText,
  subtitleText,
  yPosition,
}) => {
  const texture = useMemo(
    () => createCaptionTexture(titleText, subtitleText),
    [titleText, subtitleText]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  if (!visible) return null;

  return (
    <mesh position={[0, yPosition, 1.38]} rotation={[-0.18, 0, 0]}>
      <planeGeometry args={[2.8, 0.7]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
};
