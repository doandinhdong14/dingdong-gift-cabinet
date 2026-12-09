import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import {
  crimsonBackdropFragmentShader,
  crimsonBackdropVertexShader,
} from '../utils/shaders';
import {
  createBaubleTexture,
  createPineGarlandTexture,
  createSantaTexture,
  createSnowBedTexture,
  createSnowmanTexture,
  type BaubleVariant,
} from '../utils/proceduralArt';

interface FestiveFrameLayerProps {
  runtime: EffectRuntime;
  showFrame: boolean;
  backdropColor: string;
  backdropHighlightColor: string;
}

interface HangingBaubleSpec {
  id: string;
  side: 'left' | 'right';
  variant: BaubleVariant;
  xFrac: number; // horizontal offset inwards from edge
  yDrop: number; // downward drop fraction
  scale: number;
  phase: number;
  zOffset: number;
}

const HANGING_BAUBLES: HangingBaubleSpec[] = [
  { id: 'l1', side: 'left', variant: 'starburst-red', xFrac: 0.035, yDrop: 0.14, scale: 0.92, phase: 0.2, zOffset: 0.02 },
  { id: 'l2', side: 'left', variant: 'snowflake-red', xFrac: 0.105, yDrop: 0.16, scale: 1.05, phase: 1.5, zOffset: 0.05 },
  { id: 'l3', side: 'left', variant: 'filigree-red', xFrac: 0.042, yDrop: 0.30, scale: 0.86, phase: 2.7, zOffset: 0.01 },
  { id: 'l4', side: 'left', variant: 'starburst-red', xFrac: 0.095, yDrop: 0.32, scale: 0.9, phase: 4.1, zOffset: 0.03 },
  { id: 'r1', side: 'right', variant: 'starburst-red', xFrac: 0.035, yDrop: 0.14, scale: 0.92, phase: 0.8, zOffset: 0.02 },
  { id: 'r2', side: 'right', variant: 'snowflake-red', xFrac: 0.105, yDrop: 0.16, scale: 1.05, phase: 2.1, zOffset: 0.05 },
  { id: 'r3', side: 'right', variant: 'filigree-red', xFrac: 0.042, yDrop: 0.30, scale: 0.86, phase: 3.3, zOffset: 0.01 },
  { id: 'r4', side: 'right', variant: 'starburst-red', xFrac: 0.095, yDrop: 0.32, scale: 0.9, phase: 4.8, zOffset: 0.03 },
];

export const FestiveFrameLayer: React.FC<FestiveFrameLayerProps> = ({
  runtime,
  showFrame,
  backdropColor,
  backdropHighlightColor,
}) => {
  const { size, camera } = useThree();
  const elapsedRef = useRef(0);
  const hudGroupRef = useRef<THREE.Group>(null);
  const triggerMeshRef = useRef<THREE.Mesh>(null);
  const santaRef = useRef<THREE.Mesh>(null);
  const snowmanRef = useRef<THREE.Mesh>(null);
  const garlandLeftRef = useRef<THREE.Mesh>(null);
  const garlandRightRef = useRef<THREE.Mesh>(null);
  const snowBackRef = useRef<THREE.Mesh>(null);
  const snowFrontRef = useRef<THREE.Mesh>(null);
  const bottomLeftBaubleRef = useRef<THREE.Mesh>(null);
  const bottomCenterBaubleRef = useRef<THREE.Mesh>(null);
  const bottomRightBaubleRef = useRef<THREE.Mesh>(null);
  const hangingRefs = useRef<Record<string, THREE.Mesh | null>>({});

  const backdropUniforms = useMemo(
    () => ({
      uCenterColor: { value: new THREE.Color(backdropHighlightColor) },
      uEdgeColor: { value: new THREE.Color(backdropColor) },
      uAspect: { value: 1.6 },
    }),
    []
  );

  useEffect(() => {
    backdropUniforms.uCenterColor.value.set(backdropHighlightColor);
    backdropUniforms.uEdgeColor.value.set(backdropColor);
  }, [backdropColor, backdropHighlightColor, backdropUniforms]);

  useEffect(() => {
    backdropUniforms.uAspect.value = size.width / Math.max(1, size.height);
  }, [size.width, size.height, backdropUniforms]);

  const art = useMemo(() => {
    const garlandLeft = createPineGarlandTexture('left');
    const garlandRight = createPineGarlandTexture('right');
    const snowBack = createSnowBedTexture('back');
    const snowFront = createSnowBedTexture('front');
    const santa = createSantaTexture();
    const snowman = createSnowmanTexture();
    const baubleSnowflakeHang = createBaubleTexture('snowflake-red', true);
    const baubleFiligreeHang = createBaubleTexture('filigree-red', true);
    const baubleStarburstHang = createBaubleTexture('starburst-red', true);
    const baubleSnowflakeFloor = createBaubleTexture('snowflake-red', false);
    const baubleGoldFloor = createBaubleTexture('glitter-gold', false);
    const baubleFiligreeFloor = createBaubleTexture('filigree-red', false);

    return {
      garlandLeft,
      garlandRight,
      snowBack,
      snowFront,
      santa,
      snowman,
      baubleSnowflakeHang,
      baubleFiligreeHang,
      baubleStarburstHang,
      baubleSnowflakeFloor,
      baubleGoldFloor,
      baubleFiligreeFloor,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(art).forEach((entry) => entry.texture.dispose());
    };
  }, [art]);

  const syncHudTransform = (elapsedSeconds: number) => {
    const group = hudGroupRef.current;
    if (!group) return;

    const persp = camera as THREE.PerspectiveCamera;
    const fovDeg = typeof persp.fov === 'number' ? persp.fov : 50;
    const aspect = size.width / Math.max(1, size.height);
    const dFrame = 8.0;
    const halfH = Math.tan(THREE.MathUtils.degToRad(fovDeg) * 0.5) * dFrame;
    const halfW = halfH * aspect;
    const isPortrait = aspect < 0.92;

    group.position.copy(camera.position);
    group.quaternion.copy(camera.quaternion);

    // Responsive sizing bounds so narrow mobile (390x844) stays roomy and crisp
    const garlandW = isPortrait
      ? Math.min(halfW * 1.04, halfH * 0.95)
      : Math.min(halfW * 0.88, halfH * 1.48);
    const garlandH = garlandW / art.garlandLeft.aspect;

    if (garlandLeftRef.current) {
      garlandLeftRef.current.position.set(
        -halfW + garlandW * 0.46,
        halfH - garlandH * 0.46,
        -dFrame + 0.08
      );
      garlandLeftRef.current.scale.set(garlandW, garlandH, 1);
    }
    if (garlandRightRef.current) {
      garlandRightRef.current.position.set(
        halfW - garlandW * 0.46,
        halfH - garlandH * 0.46,
        -dFrame + 0.08
      );
      garlandRightRef.current.scale.set(garlandW, garlandH, 1);
    }

    const ornamentUnit = isPortrait ? Math.min(halfW * 0.34, halfH * 0.2) : Math.min(halfW * 0.145, halfH * 0.25);
    for (const spec of HANGING_BAUBLES) {
      const mesh = hangingRefs.current[spec.id];
      if (!mesh) continue;
      const bScale = ornamentUnit * spec.scale;
      const xDir = spec.side === 'left' ? -1 : 1;
      const xOffset = halfW * (isPortrait ? spec.xFrac * 1.65 : spec.xFrac);
      const yOffset = halfH * (isPortrait ? spec.yDrop * 0.55 : spec.yDrop);
      mesh.position.set(
        xDir * (halfW - xOffset - bScale * 0.3),
        halfH - yOffset - bScale * 0.45,
        -dFrame + spec.zOffset
      );
      mesh.scale.set(bScale, bScale / art.baubleSnowflakeHang.aspect, 1);
      mesh.rotation.z = Math.sin(elapsedSeconds * 1.25 + spec.phase) * 0.05;
    }

    // Bottom fluffy snowbank bands
    const snowW = halfW * 2.08;
    const snowBackH = isPortrait ? Math.min(halfH * 0.3, halfW * 0.48) : Math.min(halfH * 0.34, halfW * 0.32);
    const snowFrontH = snowBackH * 0.85;

    if (snowBackRef.current) {
      snowBackRef.current.position.set(0, -halfH + snowBackH * 0.42, -dFrame + 0.01);
      snowBackRef.current.scale.set(snowW, snowBackH, 1);
    }
    if (snowFrontRef.current) {
      snowFrontRef.current.position.set(0, -halfH + snowFrontH * 0.3, -dFrame + 0.12);
      snowFrontRef.current.scale.set(snowW, snowFrontH, 1);
    }

    // Crisp 1:1 circular floor baubles tucked inside the bottom snowbed
    const centerBaubleSize = isPortrait ? Math.min(halfW * 0.54, halfH * 0.28) : Math.min(halfW * 0.24, halfH * 0.48);
    if (bottomCenterBaubleRef.current) {
      bottomCenterBaubleRef.current.position.set(
        -halfW * 0.03,
        -halfH + centerBaubleSize * 0.44,
        -dFrame + 0.07
      );
      bottomCenterBaubleRef.current.scale.set(
        centerBaubleSize,
        centerBaubleSize / art.baubleSnowflakeFloor.aspect,
        1
      );
    }
    if (bottomLeftBaubleRef.current) {
      const s = centerBaubleSize * 0.72;
      bottomLeftBaubleRef.current.position.set(
        -halfW * (isPortrait ? 0.45 : 0.64),
        -halfH + s * 0.34,
        -dFrame + 0.08
      );
      bottomLeftBaubleRef.current.scale.set(s, s / art.baubleFiligreeFloor.aspect, 1);
    }
    if (bottomRightBaubleRef.current) {
      const s = centerBaubleSize * 0.74;
      bottomRightBaubleRef.current.position.set(
        halfW * (isPortrait ? 0.38 : 0.46),
        -halfH + s * 0.36,
        -dFrame + 0.08
      );
      bottomRightBaubleRef.current.scale.set(s, s / art.baubleGoldFloor.aspect, 1);
    }

    // Santa Claus bottom-left & Snowman bottom-right with gentle breathing sway
    const charH = isPortrait ? Math.min(halfH * 0.4, halfW * 0.78) : Math.min(halfH * 0.92, halfW * 0.52);
    if (santaRef.current) {
      const santaW = charH * art.santa.aspect;
      santaRef.current.position.set(
        -halfW + santaW * 0.46,
        -halfH + charH * 0.48 + Math.sin(elapsedSeconds * 1.4) * 0.025,
        -dFrame + 0.14
      );
      santaRef.current.scale.set(santaW, charH, 1);
      santaRef.current.rotation.z = Math.sin(elapsedSeconds * 0.9) * 0.018;
    }
    if (snowmanRef.current) {
      const snowmanH = charH * 0.84;
      const snowmanW = snowmanH * art.snowman.aspect;
      snowmanRef.current.position.set(
        halfW - snowmanW * 0.45,
        -halfH + snowmanH * 0.47 + Math.sin(elapsedSeconds * 1.6 + 1.2) * 0.022,
        -dFrame + 0.14
      );
      snowmanRef.current.scale.set(snowmanW, snowmanH, 1);
      snowmanRef.current.rotation.z = -Math.sin(elapsedSeconds * 1.05 + 0.7) * 0.022;
    }

    group.updateMatrixWorld(true);
  };

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    elapsedRef.current = elapsedSeconds;
    syncHudTransform(elapsedSeconds);
  });

  useEffect(() => {
    const trigger = triggerMeshRef.current;
    if (!trigger) return;
    trigger.onBeforeRender = () => {
      syncHudTransform(elapsedRef.current);
    };
    return () => {
      trigger.onBeforeRender = () => {};
    };
  });

  const getHangingTexture = (variant: BaubleVariant) => {
    if (variant === 'snowflake-red') return art.baubleSnowflakeHang.texture;
    if (variant === 'filigree-red') return art.baubleFiligreeHang.texture;
    return art.baubleStarburstHang.texture;
  };

  return (
    <>
      {/* 1. Always-full-screen clip-space radial crimson velvet backdrop */}
      <mesh renderOrder={-100} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          vertexShader={crimsonBackdropVertexShader}
          fragmentShader={crimsonBackdropFragmentShader}
          uniforms={backdropUniforms}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Pre-draw camera-sync trigger right after backdrop update */}
      <mesh ref={triggerMeshRef} renderOrder={-200} frustumCulled={false}>
        <planeGeometry args={[0.0001, 0.0001]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} depthTest={false} />
      </mesh>

      {/* 2. Camera-locked foreground festive pine, bauble, snowbed, Santa & Snowman border */}
      {showFrame && (
        <group ref={hudGroupRef}>
          {/* Top corner frosted pine garlands */}
          <mesh ref={garlandLeftRef} renderOrder={24} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.garlandLeft.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={garlandRightRef} renderOrder={24} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.garlandRight.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>

          {/* Hanging glossy baubles swaying from top corners */}
          {HANGING_BAUBLES.map((spec) => (
            <mesh
              key={spec.id}
              ref={(el) => {
                hangingRefs.current[spec.id] = el;
              }}
              renderOrder={23}
              frustumCulled={false}
            >
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial
                map={getHangingTexture(spec.variant)}
                transparent
                depthTest={false}
                depthWrite={false}
              />
            </mesh>
          ))}

          {/* Bottom snowbank back layer + round floor baubles + front snow overlap */}
          <mesh ref={snowBackRef} renderOrder={21} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.snowBack.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={bottomLeftBaubleRef} renderOrder={22} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.baubleFiligreeFloor.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={bottomRightBaubleRef} renderOrder={22} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.baubleGoldFloor.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={bottomCenterBaubleRef} renderOrder={22} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.baubleSnowflakeFloor.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={snowFrontRef} renderOrder={25} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.snowFront.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>

          {/* Bottom-left Santa Claus & Bottom-right Snowman */}
          <mesh ref={santaRef} renderOrder={26} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.santa.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={snowmanRef} renderOrder={26} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={art.snowman.texture}
              transparent
              depthTest={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </>
  );
};
