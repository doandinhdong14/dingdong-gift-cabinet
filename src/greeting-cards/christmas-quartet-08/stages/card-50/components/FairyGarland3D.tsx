import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card50SyncedConfig } from '../../../config';
import type { StorybookTreeBuildResult } from '../utils/treeBuilder';

export interface FairyGarland3DProps {
  treeData: StorybookTreeBuildResult;
  config: Card50SyncedConfig;
  runtime: CardRuntime;
  introProgressRef: React.MutableRefObject<number>;
  pulseTimeRef: React.MutableRefObject<number>;
}

const BULB_CORE_VERTEX_SHADER = /* glsl */ `
  attribute float aPhase;
  attribute float aWarmth;
  attribute float aYNorm;

  uniform float uTime;
  uniform float uTwinkleSpeed;
  uniform float uIntroProgress;
  uniform float uPulseWave;
  uniform float uPulseStrength;

  varying float vBrightness;
  varying float vWarmth;

  void main() {
    vec4 worldCenter = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float lightOn = smoothstep(aYNorm - 0.14, aYNorm + 0.04, uIntroProgress * 1.15);

    float twinkle = 0.5 + 0.5 * sin(uTime * (1.7 * uTwinkleSpeed + 0.3) + aPhase);
    float waveDist = abs(worldCenter.y - uPulseWave);
    float pulseHit = exp(-waveDist * waveDist * 4.0) * uPulseStrength;

    vBrightness = lightOn * (0.78 + 0.22 * twinkle + pulseHit * 0.55);
    vWarmth = aWarmth;

    float scaleBoost = 0.88 + 0.18 * twinkle + pulseHit * 0.35;
    vec3 scaled = position * scaleBoost * max(0.001, lightOn);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(scaled, 1.0);
  }
`;

const BULB_CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLightColor;
  uniform float uGlow;

  varying float vBrightness;
  varying float vWarmth;

  void main() {
    if (vBrightness < 0.02) discard;
    vec3 butterWhite = vec3(1.0, 0.96, 0.72);
    vec3 col = mix(uLightColor, butterWhite, 0.48 * vWarmth) * (0.94 + 0.16 * uGlow * vBrightness);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const HALO_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aScale;
  attribute float aPhase;
  attribute float aWarmth;
  attribute float aYNorm;

  uniform float uTime;
  uniform float uTwinkleSpeed;
  uniform float uIntroProgress;
  uniform float uGlow;
  uniform float uPulseWave;
  uniform float uPulseStrength;

  varying vec2 vQuadUv;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vQuadUv = uv;
    vWarmth = aWarmth;

    float lightOn = smoothstep(aYNorm - 0.14, aYNorm + 0.04, uIntroProgress * 1.15);
    float twinkle = 0.5 + 0.5 * sin(uTime * (1.7 * uTwinkleSpeed + 0.3) + aPhase);
    float waveDist = abs(aOffset.y - uPulseWave);
    float pulseHit = exp(-waveDist * waveDist * 4.0) * uPulseStrength;

    // Delicate cozy fairy-light halo (soft golden bloom without blinding flares)
    float radius = 0.088 * aScale * (0.90 + 0.18 * twinkle + pulseHit * 0.42) * (0.72 + 0.28 * uGlow);
    vAlpha = lightOn * (0.44 + 0.26 * twinkle + pulseHit * 0.42) * clamp(uGlow, 0.2, 1.7);

    vec4 mvCenter = modelViewMatrix * vec4(aOffset, 1.0);
    mvCenter.xy += position.xy * radius;
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLightColor;

  varying vec2 vQuadUv;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    if (vAlpha < 0.01) discard;
    vec2 centered = (vQuadUv - 0.5) * 2.0;
    float d = length(centered);
    if (d > 1.0) discard;

    float innerCore = exp(-d * d * 10.0) * 0.85;
    float softAura = exp(-d * d * 3.5) * 0.52;
    float intensity = (innerCore + softAura) * (1.0 - smoothstep(0.75, 1.0, d));

    vec3 warmAmber = mix(uLightColor, vec3(1.0, 0.88, 0.42), 0.38 * vWarmth);
    gl_FragColor = vec4(warmAmber * intensity * vAlpha, intensity * vAlpha);
    #include <colorspace_fragment>
  }
`;

export const FairyGarland3D: React.FC<FairyGarland3DProps> = ({
  treeData,
  config,
  runtime,
  introProgressRef,
  pulseTimeRef,
}) => {
  const bulbMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    return () => {
      treeData.garlandWireGeometry?.dispose();
    };
  }, [treeData.garlandWireGeometry]);

  const bulbs = treeData.bulbs;
  const bulbCount = bulbs.length;

  const bulbGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.023, 10, 8);
    const phases = new Float32Array(bulbCount);
    const warmths = new Float32Array(bulbCount);
    const yNorms = new Float32Array(bulbCount);

    const minY = treeData.metrics.foliageBaseY;
    const spanY = Math.max(0.5, treeData.metrics.foliageHeight);

    for (let i = 0; i < bulbCount; i++) {
      phases[i] = bulbs[i].phase;
      warmths[i] = bulbs[i].warmth;
      yNorms[i] = THREE.MathUtils.clamp((bulbs[i].position[1] - minY) / spanY, 0, 1);
    }

    g.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    g.setAttribute('aWarmth', new THREE.InstancedBufferAttribute(warmths, 1));
    g.setAttribute('aYNorm', new THREE.InstancedBufferAttribute(yNorms, 1));
    return g;
  }, [bulbs, bulbCount, treeData.metrics.foliageBaseY, treeData.metrics.foliageHeight]);

  useEffect(() => {
    return () => {
      bulbGeo.dispose();
    };
  }, [bulbGeo]);

  useEffect(() => {
    if (!bulbMeshRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bulbCount; i++) {
      const b = bulbs[i];
      dummy.position.set(b.position[0], b.position[1], b.position[2]);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      bulbMeshRef.current.setMatrixAt(i, dummy.matrix);
    }
    bulbMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [bulbs, bulbCount]);

  const bulbMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTwinkleSpeed: { value: config.twinkleSpeed },
        uIntroProgress: { value: 1 },
        uGlow: { value: config.lightGlow },
        uLightColor: { value: new THREE.Color(config.lightColor) },
        uPulseWave: { value: -10 },
        uPulseStrength: { value: 0 },
      },
      vertexShader: BULB_CORE_VERTEX_SHADER,
      fragmentShader: BULB_CORE_FRAGMENT_SHADER,
      toneMapped: false,
    });
  }, []);

  useEffect(() => {
    bulbMat.uniforms.uLightColor.value.set(config.lightColor);
    bulbMat.uniforms.uTwinkleSpeed.value = config.twinkleSpeed;
    bulbMat.uniforms.uGlow.value = config.lightGlow;
  }, [bulbMat, config.lightColor, config.twinkleSpeed, config.lightGlow]);

  useEffect(() => {
    return () => {
      bulbMat.dispose();
    };
  }, [bulbMat]);

  const haloGeo = useMemo(() => {
    const baseQuad = new THREE.PlaneGeometry(2, 2);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = baseQuad.index;
    instGeo.attributes.position = baseQuad.attributes.position;
    instGeo.attributes.uv = baseQuad.attributes.uv;

    const offsets = new Float32Array(bulbCount * 3);
    const scales = new Float32Array(bulbCount);
    const phases = new Float32Array(bulbCount);
    const warmths = new Float32Array(bulbCount);
    const yNorms = new Float32Array(bulbCount);

    const minY = treeData.metrics.foliageBaseY;
    const spanY = Math.max(0.5, treeData.metrics.foliageHeight);

    for (let i = 0; i < bulbCount; i++) {
      const b = bulbs[i];
      offsets[i * 3 + 0] = b.position[0];
      offsets[i * 3 + 1] = b.position[1];
      offsets[i * 3 + 2] = b.position[2];
      scales[i] = b.scale;
      phases[i] = b.phase;
      warmths[i] = b.warmth;
      yNorms[i] = THREE.MathUtils.clamp((b.position[1] - minY) / spanY, 0, 1);
    }

    instGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    instGeo.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1));
    instGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    instGeo.setAttribute('aWarmth', new THREE.InstancedBufferAttribute(warmths, 1));
    instGeo.setAttribute('aYNorm', new THREE.InstancedBufferAttribute(yNorms, 1));
    instGeo.instanceCount = bulbCount;

    return instGeo;
  }, [bulbs, bulbCount, treeData.metrics.foliageBaseY, treeData.metrics.foliageHeight]);

  useEffect(() => {
    return () => {
      haloGeo.dispose();
    };
  }, [haloGeo]);

  const haloMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTwinkleSpeed: { value: config.twinkleSpeed },
        uIntroProgress: { value: 1 },
        uGlow: { value: config.lightGlow },
        uLightColor: { value: new THREE.Color(config.lightColor) },
        uPulseWave: { value: -10 },
        uPulseStrength: { value: 0 },
      },
      vertexShader: HALO_VERTEX_SHADER,
      fragmentShader: HALO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }, []);

  useEffect(() => {
    haloMat.uniforms.uLightColor.value.set(config.lightColor);
    haloMat.uniforms.uTwinkleSpeed.value = config.twinkleSpeed;
    haloMat.uniforms.uGlow.value = config.lightGlow;
  }, [haloMat, config.lightColor, config.twinkleSpeed, config.lightGlow]);

  useEffect(() => {
    return () => {
      haloMat.dispose();
    };
  }, [haloMat]);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    const pAge = pulseTimeRef.current;
    let waveY = -10;
    let pulseStr = 0;

    if (pAge > 0 && pAge < 1.7) {
      const progress = pAge / 1.65;
      waveY = THREE.MathUtils.lerp(
        treeData.metrics.foliageBaseY - 0.3,
        treeData.metrics.starY + 0.35,
        progress
      );
      pulseStr = Math.sin(progress * Math.PI);
    }

    bulbMat.uniforms.uTime.value = elapsedSeconds;
    bulbMat.uniforms.uIntroProgress.value = introProgressRef.current;
    bulbMat.uniforms.uPulseWave.value = waveY;
    bulbMat.uniforms.uPulseStrength.value = pulseStr;

    haloMat.uniforms.uTime.value = elapsedSeconds;
    haloMat.uniforms.uIntroProgress.value = introProgressRef.current;
    haloMat.uniforms.uPulseWave.value = waveY;
    haloMat.uniforms.uPulseStrength.value = pulseStr;
  });

  if (!config.garlandEnabled || !treeData.garlandWireGeometry) {
    return null;
  }

  return (
    <group>
      {/* Delicate Golden Filament String Wire */}
      <mesh geometry={treeData.garlandWireGeometry}>
        <meshBasicMaterial color={config.wireColor} toneMapped={false} />
      </mesh>

      {/* Warm Glowing Fairy Bulb Cores & Soft Halos */}
      {bulbCount > 0 && (
        <>
          <instancedMesh
            ref={bulbMeshRef}
            args={[bulbGeo, bulbMat, bulbCount]}
            frustumCulled={false}
          />
          <mesh geometry={haloGeo} material={haloMat} frustumCulled={false} />
        </>
      )}
    </group>
  );
};
