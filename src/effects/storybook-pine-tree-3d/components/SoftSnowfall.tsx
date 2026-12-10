import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createSeededRng } from '../utils/treeBuilder';

export interface SoftSnowfallProps {
  snowEnabled: boolean;
  snowCount: number;
  snowSpeed: number;
  seed: number;
  runtime: EffectRuntime;
}

const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aFallRate;
  attribute float aAlpha;
  attribute float aWobble;

  uniform float uTime;
  uniform float uFallOffset;
  uniform float uYMin;
  uniform float uYSpan;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vPhase;
  varying float vWobble;

  void main() {
    float rawY = position.y - uFallOffset * aFallRate;
    float wrappedY = mod(mod(rawY - uYMin, uYSpan) + uYSpan, uYSpan) + uYMin;

    float swayX = sin(uTime * 0.62 * aFallRate + aPhase) * 0.34;
    float swayZ = cos(uTime * 0.51 * aFallRate + aPhase * 1.2) * 0.24;

    vec3 worldPos = vec3(position.x + swayX, wrappedY, position.z + swayZ);

    float bottomFade = smoothstep(uYMin, uYMin + 0.7, wrappedY);
    float topFade = 1.0 - smoothstep(uYMin + uYSpan - 0.9, uYMin + uYSpan, wrappedY);
    vAlpha = aAlpha * bottomFade * topFade;
    vPhase = aPhase;
    vWobble = aWobble;

    vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
    float dist = max(1.0, -mvPos.z);
    gl_PointSize = clamp(aSize * uPixelRatio * (115.0 / dist), 2.0, 26.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SNOW_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vPhase;
  varying float vWobble;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float angle = atan(uv.y, uv.x);
    // Subtle hand-painted organic snow-dot edge instead of rigid circle
    float organicRadius = 0.46 + vWobble * 0.04 * sin(angle * 3.0 + vPhase) + vWobble * 0.025 * cos(angle * 2.0 - vPhase);
    float d = length(uv);
    if (d > organicRadius) discard;

    float edge = 1.0 - smoothstep(organicRadius * 0.55, organicRadius, d);
    vec3 snowCol = vec3(0.965, 0.978, 0.985);
    gl_FragColor = vec4(snowCol, edge * vAlpha);
    #include <colorspace_fragment>
  }
`;

export const SoftSnowfall: React.FC<SoftSnowfallProps> = ({
  snowEnabled,
  snowCount,
  snowSpeed,
  seed,
  runtime,
}) => {
  const { gl } = useThree();
  const fallOffsetRef = useRef<number>(0);

  const yMin = -2.35;
  const ySpan = 7.6;

  const effectiveCount = useMemo(() => {
    if (!snowEnabled) return 0;
    const mult = runtime.quality === 'low' ? 0.55 : runtime.quality === 'medium' ? 0.78 : 1.0;
    return Math.max(20, Math.round(snowCount * mult));
  }, [snowEnabled, snowCount, runtime.quality]);

  const snowGeo = useMemo(() => {
    const count = Math.max(1, effectiveCount);
    const rng = createSeededRng(seed + 313);

    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const fallRates = new Float32Array(count);
    const alphas = new Float32Array(count);
    const wobbles = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Three organic depth layers: distant sky flecks, mid-field snow, subtle soft foreground dots
      const layerRoll = rng();
      let radius: number;
      let size: number;
      let alpha: number;
      let fallRate: number;

      if (layerRoll < 0.45) {
        // Distant background sky snow flecks
        radius = 4.2 + rng() * 6.5;
        size = 0.24 + rng() * 0.26;
        alpha = 0.62 + rng() * 0.26;
        fallRate = 0.55 + rng() * 0.45;
      } else if (layerRoll < 0.86) {
        // Mid-field snow drifting all around the 360° tree
        radius = 1.65 + rng() * 3.8;
        size = 0.34 + rng() * 0.38;
        alpha = 0.78 + rng() * 0.18;
        fallRate = 0.75 + rng() * 0.55;
      } else {
        // Soft larger storybook flakes floating gracefully near the foreground edges
        radius = 2.6 + rng() * 2.4;
        size = 0.56 + rng() * 0.44;
        alpha = 0.66 + rng() * 0.22;
        fallRate = 0.85 + rng() * 0.5;
      }

      const angle = rng() * Math.PI * 2;
      positions[i * 3 + 0] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = yMin + rng() * ySpan;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      sizes[i] = size;
      phases[i] = rng() * Math.PI * 2;
      fallRates[i] = fallRate;
      alphas[i] = alpha;
      wobbles[i] = 0.4 + rng() * 0.6;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    g.setAttribute('aFallRate', new THREE.BufferAttribute(fallRates, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    g.setAttribute('aWobble', new THREE.BufferAttribute(wobbles, 1));
    return g;
  }, [effectiveCount, seed]);

  useEffect(() => {
    return () => {
      snowGeo.dispose();
    };
  }, [snowGeo]);

  const snowMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFallOffset: { value: 0 },
        uYMin: { value: yMin },
        uYSpan: { value: ySpan },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      toneMapped: false,
      fog: false,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      snowMat.dispose();
    };
  }, [snowMat]);

  useEffect(() => {
    fallOffsetRef.current = 0;
  }, [runtime.runId]);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!snowEnabled) return;
    if (!runtime.reducedMotion) {
      fallOffsetRef.current += snowSpeed * deltaSeconds;
    }
    snowMat.uniforms.uTime.value = elapsedSeconds;
    snowMat.uniforms.uFallOffset.value = fallOffsetRef.current;
    snowMat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  if (!snowEnabled) {
    return null;
  }

  return <points geometry={snowGeo} material={snowMat} frustumCulled={false} renderOrder={4} />;
};
