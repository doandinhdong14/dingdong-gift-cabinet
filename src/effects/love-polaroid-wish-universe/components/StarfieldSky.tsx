import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createSeededRandom, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createPinpointStarTexture } from '../utils/textures';

export interface StarfieldSkyProps {
  skyColor: string;
  starCount: number;
  glowColor: string;
  runtime: EffectRuntime;
  gatherProgressRef: React.MutableRefObject<number>;
}

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float twinkle = 0.68 + 0.32 * sin(uTime * 1.15 + aPhase);
    vTwinkle = twinkle;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float pointSize = aSize * twinkle * (140.0 / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(pointSize, 1.0, 5.2);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const starFragmentShader = /* glsl */ `
  uniform sampler2D uStarTexture;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 tex = texture2D(uStarTexture, gl_PointCoord);
    if (tex.a < 0.03) discard;
    gl_FragColor = vec4(vColor, tex.a * vTwinkle);
  }
`;

export const StarfieldSky: React.FC<StarfieldSkyProps> = ({
  skyColor,
  starCount,
  glowColor,
  runtime,
  gatherProgressRef,
}) => {
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const dustPointsRef = useRef<THREE.Points>(null);
  const starTexture = useMemo(() => createPinpointStarTexture(), []);

  const effectiveStarCount = useMemo(() => {
    const mult = runtime.quality === 'low' ? 0.45 : runtime.quality === 'medium' ? 0.72 : 1.0;
    return Math.max(250, Math.round(starCount * mult));
  }, [starCount, runtime.quality]);

  const starGeometry = useMemo(() => {
    const rand = createSeededRandom(8001);
    const positions = new Float32Array(effectiveStarCount * 3);
    const colors = new Float32Array(effectiveStarCount * 3);
    const sizes = new Float32Array(effectiveStarCount);
    const phases = new Float32Array(effectiveStarCount);

    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#FFF4FA'),
      new THREE.Color('#FFE4F2'),
      new THREE.Color('#FFD2E8'),
      new THREE.Color('#F8ECFF'),
    ];

    for (let i = 0; i < effectiveStarCount; i++) {
      const radius = 20 + rand() * 36;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(rand() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const col = palette[Math.floor(rand() * palette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      const isBright = rand() < 0.09;
      sizes[i] = isBright ? 1.65 + rand() * 0.9 : 0.75 + rand() * 0.65;
      phases[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [effectiveStarCount]);

  // Swirling luminous love dust that illuminates during "gom yêu thương"
  const dustCount = runtime.quality === 'low' ? 80 : 180;
  const { dustGeo, dustSeeds } = useMemo(() => {
    const rand = createSeededRandom(8080);
    const pos = new Float32Array(dustCount * 3);
    const seeds: Array<{ angle: number; radius: number; y: number; speed: number; phase: number }> = [];
    for (let i = 0; i < dustCount; i++) {
      const t = rand() * Math.PI * 2;
      const r = 1.4 + rand() * 2.5;
      const y = (rand() - 0.5) * 3.4;
      pos[i * 3] = Math.cos(t) * r + 0.55;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(t) * r - 0.55;
      seeds.push({ angle: t, radius: r, y, speed: 0.45 + rand() * 0.7, phase: rand() * Math.PI * 2 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { dustGeo: geo, dustSeeds: seeds };
  }, [dustCount]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uStarTexture: { value: starTexture },
      },
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [starTexture]);

  useEffect(() => {
    return () => {
      starGeometry.dispose();
      dustGeo.dispose();
      shaderMaterial.dispose();
      starTexture.dispose();
    };
  }, [starGeometry, dustGeo, shaderMaterial, starTexture]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = runtime.reducedMotion ? 0 : elapsedSeconds;
    }

    const gp = gatherProgressRef.current;
    if (dustPointsRef.current) {
      dustPointsRef.current.visible = gp > 0.02;
      if (gp > 0.02) {
        const posAttr = dustPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const t = runtime.reducedMotion ? 0 : elapsedSeconds;
        for (let i = 0; i < dustSeeds.length; i++) {
          const d = dustSeeds[i];
          const ang = d.angle + t * d.speed;
          const r = d.radius * (1.25 - 0.38 * gp) + Math.sin(t * 1.4 + d.phase) * 0.16;
          arr[i * 3] = 0.55 + Math.cos(ang) * r;
          arr[i * 3 + 1] = d.y * (1 - 0.25 * gp) + Math.sin(t * 0.9 + d.phase) * 0.2;
          arr[i * 3 + 2] = -0.55 + Math.sin(ang) * r;
        }
        posAttr.needsUpdate = true;
        const mat = dustPointsRef.current.material as THREE.PointsMaterial;
        mat.opacity = gp * 0.72;
      }
    }
  });

  return (
    <group>
      <color attach="background" args={[skyColor || '#020003']} />

      <points geometry={starGeometry} frustumCulled={false}>
        <primitive object={shaderMaterial} ref={starMatRef} attach="material" />
      </points>

      <points ref={dustPointsRef} geometry={dustGeo} visible={false} frustumCulled={false}>
        <pointsMaterial
          map={starTexture}
          color={glowColor || '#FF4DA6'}
          size={0.14}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};
