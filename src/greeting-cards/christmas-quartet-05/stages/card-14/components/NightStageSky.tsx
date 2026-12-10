import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import type { Card14SyncedConfig as EffectConfig } from '../../../config';

interface NightStageSkyProps {
  config: EffectConfig;
  runtime: EffectRuntime;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  varying vec3 vWorldDir;

  void main() {
    float horizon = 1.0 - abs(vWorldDir.y);
    vec3 stageGlow = uBaseColor * 1.4 + vec3(0.012, 0.022, 0.048);
    vec3 col = mix(uBaseColor * 0.75, stageGlow, pow(horizon, 1.7));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vAlpha = 0.25 + 0.75 * (0.5 + 0.5 * sin(uTime * aSpeed + aPhase));
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (110.0 / max(1.0, -mvPosition.z)), 1.5, 16.0);
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, d), 2.2);
    gl_FragColor = vec4(0.85, 0.93, 1.0, glow * vAlpha);
  }
`;

export const NightStageSky: React.FC<NightStageSkyProps> = ({ config, runtime }) => {
  const { gl } = useThree();

  const effectiveCount = useMemo(() => {
    if (!config.starDustEnabled) return 60;
    const mult = runtime.quality === 'low' ? 0.5 : runtime.quality === 'medium' ? 0.75 : 1.0;
    return Math.max(50, Math.round(config.starDustCount * mult));
  }, [config.starDustEnabled, config.starDustCount, runtime.quality]);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBaseColor: { value: new THREE.Color(config.backgroundColor) },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    skyMaterial.uniforms.uBaseColor.value.set(config.backgroundColor);
  }, [config.backgroundColor, skyMaterial]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  const starGeometry = useMemo(() => {
    const positions = new Float32Array(effectiveCount * 3);
    const sizes = new Float32Array(effectiveCount);
    const phases = new Float32Array(effectiveCount);
    const speeds = new Float32Array(effectiveCount);

    for (let i = 0; i < effectiveCount; i++) {
      const r = 13.0 + Math.random() * 6.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      sizes[i] = 1.0 + Math.random() * 1.8;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.6 + Math.random() * 1.8;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    return geom;
  }, [effectiveCount]);

  useEffect(() => {
    return () => {
      starGeometry.dispose();
    };
  }, [starGeometry]);

  const starMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      starMaterial.dispose();
    };
  }, [starMaterial]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    starMaterial.uniforms.uTime.value = elapsedSeconds;
    starMaterial.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return (
    <group>
      <mesh material={skyMaterial}>
        <sphereGeometry args={[26, 32, 24]} />
      </mesh>
      <points geometry={starGeometry} material={starMaterial} frustumCulled={false} />
    </group>
  );
};
