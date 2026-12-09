import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import {
  backdropFragmentShader,
  backdropVertexShader,
  shockwaveFragmentShader,
  shockwaveVertexShader,
  spotlightRaysFragmentShader,
  spotlightRaysVertexShader,
} from '../utils/shaders';

interface BackdropAndSpotlightProps {
  runtime: EffectRuntime;
  backdropColor: string;
  backdropHighlightColor: string;
  spotlightColor: string;
  goldColor: string;
  lockElapsedRef: React.MutableRefObject<number>;
  isLockedRef: React.MutableRefObject<boolean>;
  burstElapsedRef: React.MutableRefObject<number>;
  stageScale: number;
}

export const BackdropAndSpotlight: React.FC<BackdropAndSpotlightProps> = ({
  runtime,
  backdropColor,
  backdropHighlightColor,
  spotlightColor,
  goldColor,
  lockElapsedRef,
  isLockedRef,
  burstElapsedRef,
  stageScale,
}) => {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);

  const backdropMatRef = useRef<THREE.ShaderMaterial>(null);
  const raysMatRef = useRef<THREE.ShaderMaterial>(null);
  const shockMatRef = useRef<THREE.ShaderMaterial>(null);
  const burstShockMatRef = useRef<THREE.ShaderMaterial>(null);

  const backdropUniforms = useMemo(
    () => ({
      uEdgeColor: { value: new THREE.Color(backdropColor) },
      uCenterColor: { value: new THREE.Color(backdropHighlightColor) },
      uSpotlightColor: { value: new THREE.Color(spotlightColor) },
      uAspect: { value: aspect },
      uLockGlow: { value: 0.16 },
      uTime: { value: 0 },
    }),
    []
  );

  const raysUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(spotlightColor) },
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }),
    []
  );

  const shockUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(goldColor) },
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );

  const burstShockUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(goldColor) },
      uProgress: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    backdropUniforms.uEdgeColor.value.set(backdropColor);
    backdropUniforms.uCenterColor.value.set(backdropHighlightColor);
    backdropUniforms.uSpotlightColor.value.set(spotlightColor);
    raysUniforms.uColor.value.set(spotlightColor);
    shockUniforms.uColor.value.set(goldColor);
    burstShockUniforms.uColor.value.set(goldColor);
  }, [
    backdropColor,
    backdropHighlightColor,
    spotlightColor,
    goldColor,
    backdropUniforms,
    raysUniforms,
    shockUniforms,
    burstShockUniforms,
  ]);

  useEffect(() => {
    backdropUniforms.uAspect.value = aspect;
  }, [aspect, backdropUniforms]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const locked = isLockedRef.current;
    const lockT = lockElapsedRef.current;

    // Warm radial spotlight blooms smoothly when date locks
    const targetGlow = locked
      ? Math.min(1.0, 0.2 + (1 - Math.exp(-lockT * 2.8)) * 0.52)
      : 0.14;

    if (backdropMatRef.current) {
      backdropMatRef.current.uniforms.uTime.value = elapsedSeconds;
      backdropMatRef.current.uniforms.uLockGlow.value = targetGlow;
    }

    if (raysMatRef.current) {
      raysMatRef.current.uniforms.uTime.value = elapsedSeconds;
      const rayGain = locked ? Math.min(1, lockT / 0.55) : 0;
      raysMatRef.current.uniforms.uIntensity.value = rayGain * 0.42;
    }

    if (shockMatRef.current) {
      if (locked && lockT < 1.35) {
        const p = Math.min(1, lockT / 1.35);
        shockMatRef.current.uniforms.uProgress.value = p;
        shockMatRef.current.uniforms.uOpacity.value = 0.85 * (1 - p);
      } else {
        shockMatRef.current.uniforms.uOpacity.value = 0;
      }
    }

    if (burstShockMatRef.current) {
      const bT = burstElapsedRef.current;
      if (bT >= 0 && bT < 1.15) {
        const p = Math.min(1, bT / 1.15);
        burstShockMatRef.current.uniforms.uProgress.value = p;
        burstShockMatRef.current.uniforms.uOpacity.value = 0.9 * (1 - p);
      } else {
        burstShockMatRef.current.uniforms.uOpacity.value = 0;
      }
    }
  });

  return (
    <group>
      {/* Fullscreen velvet wine background */}
      <mesh frustumCulled={false} renderOrder={-20}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={backdropMatRef}
          vertexShader={backdropVertexShader}
          fragmentShader={backdropFragmentShader}
          uniforms={backdropUniforms}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Volumetric golden amber halo behind the locked date */}
      <mesh position={[0, -0.22 * stageScale, -0.55]} scale={[stageScale, stageScale, 1]} renderOrder={-5}>
        <planeGeometry args={[5.4, 5.4]} />
        <shaderMaterial
          ref={raysMatRef}
          vertexShader={spotlightRaysVertexShader}
          fragmentShader={spotlightRaysFragmentShader}
          uniforms={raysUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Shockwave ring on date lock */}
      <mesh position={[0, -0.22 * stageScale, -0.2]} scale={[stageScale, stageScale, 1]} renderOrder={2}>
        <planeGeometry args={[6.4, 6.4]} />
        <shaderMaterial
          ref={shockMatRef}
          vertexShader={shockwaveVertexShader}
          fragmentShader={shockwaveFragmentShader}
          uniforms={shockUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Interactive burst shockwave ring */}
      <mesh position={[0, -0.22 * stageScale, -0.18]} scale={[stageScale, stageScale, 1]} renderOrder={3}>
        <planeGeometry args={[6.8, 6.8]} />
        <shaderMaterial
          ref={burstShockMatRef}
          vertexShader={shockwaveVertexShader}
          fragmentShader={shockwaveFragmentShader}
          uniforms={burstShockUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
