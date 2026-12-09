import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createWishCardTexture } from '../utils/proceduralArt';
import type { DrumSpinState } from '../utils/wheelMath';

interface WishPlaque3DProps {
  runtime: EffectRuntime;
  subWishText: string;
  goldColor: string;
  accentColor: string;
  spotlightColor: string;
  showWishBanner: boolean;
  spinStateRef: React.MutableRefObject<DrumSpinState>;
  onRespin: () => void;
  onBurst: () => void;
}

function createActionPillTexture(
  label: string,
  filled: boolean,
  goldColor: string,
  spotlightColor: string
): { texture: THREE.CanvasTexture; aspect: number } {
  const w = 360;
  const h = 104;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (!ctx) return { texture: tex, aspect: w / h };

  const pad = 10;
  const bw = w - pad * 2;
  const bh = h - pad * 2;
  const r = bh * 0.5;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + bw - r, pad);
  ctx.arcTo(pad + bw, pad, pad + bw, pad + r, r);
  ctx.arcTo(pad + bw, pad + bh, pad + bw - r, pad + bh, r);
  ctx.lineTo(pad + r, pad + bh);
  ctx.arcTo(pad, pad + bh, pad, pad + bh - r, r);
  ctx.arcTo(pad, pad, pad + r, pad, r);
  ctx.closePath();

  if (filled) {
    const grad = ctx.createLinearGradient(pad, pad, pad + bw, pad + bh);
    grad.addColorStop(0, goldColor);
    grad.addColorStop(1, spotlightColor);
    ctx.fillStyle = grad;
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(38, 10, 20, 0.88)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = goldColor;
    ctx.stroke();
  }

  ctx.font = '700 34px "Quicksand", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = filled ? '#260811' : '#fff2d2';
  ctx.fillText(label, w / 2, h / 2 + 2, bw - 36);

  tex.needsUpdate = true;
  return { texture: tex, aspect: w / h };
}

export const WishPlaque3D: React.FC<WishPlaque3DProps> = ({
  runtime,
  subWishText,
  goldColor,
  accentColor,
  spotlightColor,
  showWishBanner,
  spinStateRef,
  onRespin,
  onBurst,
}) => {
  const { gl } = useThree();
  const [hoverBtn, setHoverBtn] = useState<'none' | 'respin' | 'burst'>('none');

  const groupRef = useRef<THREE.Group>(null);
  const subMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const respinMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const burstMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    if (hoverBtn !== 'none') {
      gl.domElement.style.cursor = 'pointer';
    }
    return () => {
      if (hoverBtn !== 'none') {
        gl.domElement.style.cursor = 'auto';
      }
    };
  }, [hoverBtn, gl.domElement]);

  const subArt = useMemo(
    () => createWishCardTexture(subWishText || 'Happy Birthday', goldColor, accentColor),
    [subWishText, goldColor, accentColor]
  );
  const respinArt = useMemo(
    () => createActionPillTexture('↻ Quay lại ngày', false, goldColor, spotlightColor),
    [goldColor, spotlightColor]
  );
  const burstArt = useMemo(
    () => createActionPillTexture('✦ Pháo hoa', true, goldColor, spotlightColor),
    [goldColor, spotlightColor]
  );

  useEffect(() => {
    return () => {
      subArt.texture.dispose();
      respinArt.texture.dispose();
      burstArt.texture.dispose();
    };
  }, [subArt, respinArt, burstArt]);

  useEffectFrame(runtime, () => {
    if (!showWishBanner || !groupRef.current) return;
    const spin = spinStateRef.current;
    const revealT = spin.isLocked ? Math.min(1, Math.max(0, (spin.lockElapsed - 0.15) / 0.6)) : 0;
    const ease = easeOutCubic(revealT);

    groupRef.current.visible = revealT > 0.01;
    groupRef.current.position.set(0, -2.62 - (1 - ease) * 0.2, 0.52);
    groupRef.current.scale.setScalar(0.84);

    if (subMatRef.current) subMatRef.current.opacity = ease;
    if (respinMatRef.current) respinMatRef.current.opacity = ease;
    if (burstMatRef.current) burstMatRef.current.opacity = ease;
  });

  if (!showWishBanner) return null;

  return (
    <group ref={groupRef} position={[0, -2.35, 0.22]} visible={false}>
      {subWishText && (
        <mesh position={[0, 0.25, 0]}>
          <planeGeometry args={[2.75, 2.75 / subArt.aspect]} />
          <meshBasicMaterial
            ref={subMatRef}
            map={subArt.texture}
            transparent
            depthWrite={false}
            toneMapped={false}
            opacity={0}
          />
        </mesh>
      )}

      <group position={[0, subWishText ? -0.32 : 0, 0.04]}>
        <mesh
          position={[-0.72, 0, 0]}
          scale={hoverBtn === 'respin' ? 1.07 : 1}
          onClick={(e) => {
            e.stopPropagation();
            onRespin();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoverBtn('respin');
          }}
          onPointerOut={() => setHoverBtn('none')}
        >
          <planeGeometry args={[1.24, 1.24 / respinArt.aspect]} />
          <meshBasicMaterial
            ref={respinMatRef}
            map={respinArt.texture}
            transparent
            depthWrite={false}
            toneMapped={false}
            opacity={0}
          />
        </mesh>

        <mesh
          position={[0.72, 0, 0]}
          scale={hoverBtn === 'burst' ? 1.07 : 1}
          onClick={(e) => {
            e.stopPropagation();
            onBurst();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoverBtn('burst');
          }}
          onPointerOut={() => setHoverBtn('none')}
        >
          <planeGeometry args={[1.18, 1.18 / burstArt.aspect]} />
          <meshBasicMaterial
            ref={burstMatRef}
            map={burstArt.texture}
            transparent
            depthWrite={false}
            toneMapped={false}
            opacity={0}
          />
        </mesh>
      </group>
    </group>
  );
};
