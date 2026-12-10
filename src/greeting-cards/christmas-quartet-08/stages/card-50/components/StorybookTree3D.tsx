import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card50SyncedConfig } from '../../../config';
import { createGouacheMicroTexture, type StorybookTreeBuildResult } from '../utils/treeBuilder';

export interface StorybookTree3DProps {
  treeData: StorybookTreeBuildResult;
  config: Card50SyncedConfig;
  runtime: CardRuntime;
  pulseTimeRef: React.MutableRefObject<number>;
}

export const StorybookTree3D: React.FC<StorybookTree3DProps> = ({
  treeData,
  config,
  runtime,
  pulseTimeRef,
}) => {
  const gouacheTex = useMemo(() => createGouacheMicroTexture(config.seed), [config.seed]);

  const uniformsRef = useRef({
    uTime: { value: 0 },
    uSwayAmp: { value: config.breezeSway ? 0.008 : 0 },
    uPulseWave: { value: -10 },
    uPulseStrength: { value: 0 },
  });

  useEffect(() => {
    return () => {
      gouacheTex.dispose();
    };
  }, [gouacheTex]);

  useEffect(() => {
    return () => {
      treeData.foliageGeometry.dispose();
      treeData.trunkGeometry.dispose();
    };
  }, [treeData.foliageGeometry, treeData.trunkGeometry]);

  const foliageMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: gouacheTex,
      vertexColors: true,
      roughness: 0.91,
      metalness: 0.0,
    });

    mat.customProgramCacheKey = () => 'storybook-pine-foliage-v1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniformsRef.current.uTime;
      shader.uniforms.uSwayAmp = uniformsRef.current.uSwayAmp;
      shader.uniforms.uPulseWave = uniformsRef.current.uPulseWave;
      shader.uniforms.uPulseStrength = uniformsRef.current.uPulseStrength;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aSway;
uniform float uTime;
uniform float uSwayAmp;
varying float vWorldY;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float breeze = sin(uTime * 1.15 + position.y * 1.35 + position.x * 0.95) * uSwayAmp * aSway;
transformed.x += breeze;
transformed.z += cos(uTime * 0.92 + position.y * 1.2 + position.z * 0.8) * uSwayAmp * 0.72 * aSway;
transformed.y += sin(uTime * 1.5 + position.z * 2.2) * uSwayAmp * 0.35 * aSway;
vWorldY = position.y;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uPulseWave;
uniform float uPulseStrength;
varying float vWorldY;`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
float waveDist = abs(vWorldY - uPulseWave);
float warmHit = exp(-waveDist * waveDist * 4.5) * uPulseStrength;
totalEmissiveRadiance += vec3(0.45, 0.38, 0.14) * warmHit;`
        );
    };

    return mat;
  }, [gouacheTex]);

  useEffect(() => {
    return () => {
      foliageMaterial.dispose();
    };
  }, [foliageMaterial]);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    uniformsRef.current.uTime.value = elapsedSeconds;
    uniformsRef.current.uSwayAmp.value =
      config.breezeSway && !runtime.reducedMotion ? 0.0085 : 0.0;

    const pAge = pulseTimeRef.current;
    if (pAge > 0 && pAge < 1.7) {
      const progress = pAge / 1.65;
      const yMin = treeData.metrics.foliageBaseY - 0.3;
      const yMax = treeData.metrics.starY + 0.35;
      uniformsRef.current.uPulseWave.value = THREE.MathUtils.lerp(yMin, yMax, progress);
      uniformsRef.current.uPulseStrength.value = Math.sin(progress * Math.PI) * 0.45;
    } else {
      uniformsRef.current.uPulseWave.value = -10;
      uniformsRef.current.uPulseStrength.value = 0;
    }
  });

  return (
    <group>
      {/* Matte Storybook Sculpted Pine Foliage */}
      <mesh geometry={treeData.foliageGeometry} material={foliageMaterial} />

      {/* Warm Dark Espresso Tree Trunk */}
      <mesh geometry={treeData.trunkGeometry}>
        <meshStandardMaterial
          map={gouacheTex}
          vertexColors
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
};
