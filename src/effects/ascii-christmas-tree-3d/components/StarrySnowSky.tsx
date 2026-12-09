import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import type { EffectConfig } from '../config';

interface StarrySnowSkyProps {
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
    // Rich midnight sapphire gradient matching the winter night sky
    float horizonGlow = 1.0 - abs(vWorldDir.y);
    vec3 skyCore = uBaseColor * 1.55 + vec3(0.015, 0.055, 0.13);
    vec3 zenithCol = uBaseColor * 0.65;
    vec3 col = mix(zenithCol, skyCore, pow(horizonGlow, 1.35));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aFallSpeed;
  attribute float aKind; // 0 = distant star, 1 = falling snow

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vKind;

  void main() {
    vKind = aKind;
    vec3 pos = position;

    if (aKind > 0.5) {
      // Falling snow looping seamlessly inside [-4.5, 5.5]
      float span = 10.0;
      pos.y = mod(position.y - uTime * aFallSpeed + 4.5, span) - 4.5;
      pos.x += sin(uTime * 0.65 + aPhase) * 0.28;
      pos.z += cos(uTime * 0.55 + aPhase * 1.3) * 0.28;
      vAlpha = 0.55 + 0.35 * sin(uTime * 1.8 + aPhase);
    } else {
      // Distant twinkling night sky stars on 360° sphere
      vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (1.2 + aFallSpeed) + aPhase));
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (120.0 / max(1.0, -mvPosition.z)), 1.5, 22.0);
  }
`;

const SNOW_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.0, d);
    float sparkle = pow(core, vKind > 0.5 ? 1.8 : 2.4);

    vec3 starTint = mix(vec3(0.78, 0.90, 1.0), vec3(1.0, 0.97, 0.88), vKind * 0.4);
    gl_FragColor = vec4(starTint, sparkle * vAlpha);
  }
`;

export const StarrySnowSky: React.FC<StarrySnowSkyProps> = ({ config, runtime }) => {
  const { gl } = useThree();
  const elapsedRef = useRef(0);

  const effectiveCount = useMemo(() => {
    if (!config.snowEnabled) return 120; // keep subtle stars even if snow toggled off
    const mult = runtime.quality === 'low' ? 0.5 : runtime.quality === 'medium' ? 0.75 : 1.0;
    return Math.max(80, Math.round(config.snowCount * mult));
  }, [config.snowEnabled, config.snowCount, runtime.quality]);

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

  const snowGeometry = useMemo(() => {
    const positions = new Float32Array(effectiveCount * 3);
    const sizes = new Float32Array(effectiveCount);
    const phases = new Float32Array(effectiveCount);
    const speeds = new Float32Array(effectiveCount);
    const kinds = new Float32Array(effectiveCount);

    for (let i = 0; i < effectiveCount; i++) {
      const isSnow = config.snowEnabled && i % 2 === 0;
      kinds[i] = isSnow ? 1.0 : 0.0;

      if (isSnow) {
        const radius = 1.6 + Math.random() * 6.5;
        const angle = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10.0;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
        sizes[i] = 0.55 + Math.random() * 0.9;
        speeds[i] = 0.25 + Math.random() * 0.45;
      } else {
        // Spherical 360° background starfield
        const r = 13.0 + Math.random() * 5.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        sizes[i] = 1.1 + Math.random() * 1.9;
        speeds[i] = 0.4 + Math.random() * 1.6;
      }

      phases[i] = Math.random() * Math.PI * 2;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aFallSpeed', new THREE.BufferAttribute(speeds, 1));
    geom.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
    return geom;
  }, [effectiveCount, config.snowEnabled]);

  useEffect(() => {
    return () => {
      snowGeometry.dispose();
    };
  }, [snowGeometry]);

  const snowMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      snowMaterial.dispose();
    };
  }, [snowMaterial]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    elapsedRef.current = elapsedSeconds;
    snowMaterial.uniforms.uTime.value = elapsedSeconds;
    snowMaterial.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return (
    <group>
      {/* 360° Midnight Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[24, 32, 24]} />
      </mesh>

      {/* 360° Twinkling Stars & Drifting Snowflakes */}
      <points geometry={snowGeometry} material={snowMaterial} frustumCulled={false} />
    </group>
  );
};
