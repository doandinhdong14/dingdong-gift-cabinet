import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import type { Card14SyncedConfig as EffectConfig } from '../../../config';
import { buildLedTreeGeometry, type LedTreePointCloudData } from '../utils/ledTreeGeometry';

interface LedTreePointsProps {
  config: EffectConfig;
  runtime: EffectRuntime;
  buildProgressRef: React.MutableRefObject<number>;
  pulseTimeRef: React.MutableRefObject<number>;
  onMetricsChange?: (metrics: LedTreePointCloudData['metrics']) => void;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aReveal;
  attribute float aPhase;
  attribute float aTwinkle;
  attribute float aRole;

  uniform float uTime;
  uniform float uBuildProgress;
  uniform float uPixelRatio;
  uniform float uPixelScale;
  uniform float uPulseAge;
  uniform float uShimmerEnabled;
  uniform float uTreeMinY;
  uniform float uTreeMaxY;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBoost;
  varying float vRole;

  void main() {
    vColor = color;
    vRole = aRole;

    vec3 pos = position;
    float appear = 1.0;
    float frontier = 0.0;

    if (aRole > 4.5 && aRole < 5.5) {
      // Falling & bouncing 3D gift boxes from sky
      float dropT = clamp((uBuildProgress - aReveal) / 0.16, 0.0, 1.0);
      float gravityNorm = min(dropT / 0.78, 1.0);
      float fall = 1.0 - gravityNorm * gravityNorm;
      float bounce = dropT > 0.78 ? sin(((dropT - 0.78) / 0.22) * 3.14159265) * 0.14 : 0.0;
      pos.y += fall * 3.6 + bounce;
      appear = smoothstep(0.0, 0.06, dropT);
      frontier = (1.0 - smoothstep(0.75, 0.98, dropT)) * appear * 0.35;
    } else {
      float revealEdge = uBuildProgress * 1.04;
      appear = smoothstep(aReveal - 0.04, aReveal + 0.015, revealEdge);
      float distToFront = abs(revealEdge - aReveal);
      frontier = (1.0 - smoothstep(0.0, 0.055, distToFront)) * appear * step(uBuildProgress, 0.96);
    }

    // Gentle twinkle
    float twinkleWave = 0.5 + 0.5 * sin(uTime * (2.0 + aTwinkle * 3.5) + aPhase);
    float twinkleFactor = mix(1.0, 0.58 + 0.82 * twinkleWave, aTwinkle);

    // Periodic holographic white-cyan sweep across tree & gifts (matching video 00:08-00:10)
    float sweepCycle = mod(uTime * 0.38, 1.8);
    float sweepY = mix(uTreeMinY - 0.5, uTreeMaxY + 0.5, clamp(sweepCycle, 0.0, 1.0));
    float sweepBand = exp(-pow((pos.y - sweepY) * 2.8, 2.0)) * step(sweepCycle, 1.0) * uShimmerEnabled * step(0.85, uBuildProgress);

    // Interactive click sparkle wave
    float waveY = mix(uTreeMinY - 0.4, uTreeMaxY + 0.6, clamp(uPulseAge * 0.82, 0.0, 1.0));
    float waveHit = exp(-pow((pos.y - waveY) * 2.2, 2.0)) * step(0.001, uPulseAge) * (1.0 - smoothstep(0.9, 1.5, uPulseAge));

    vBoost = aTwinkle * 0.32 * twinkleWave + frontier * 0.65 + sweepBand * 0.85 + waveHit * 0.95;
    vAlpha = appear * mix(0.88, 1.0, twinkleFactor);

    // Subtle shimmer breathing
    if (aRole > 0.5 && aRole < 3.5) {
      pos.x += sin(uTime * 1.1 + pos.y * 1.4 + aPhase) * 0.005;
      pos.z += cos(uTime * 1.0 + pos.y * 1.3 + aPhase) * 0.005;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float scaleBoost = 1.0 + frontier * 0.25 + sweepBand * 0.16 + waveHit * 0.32;
    float basePt = aSize * uPixelScale * scaleBoost * (118.0 / max(1.4, -mvPosition.z));
    gl_PointSize = clamp(basePt * uPixelRatio, 2.5, 28.0) * appear;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uShapeMode; // 0 = square, 1 = rounded, 2 = diamond

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBoost;
  varying float vRole;

  void main() {
    if (vAlpha < 0.02) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float dist = 0.0;

    if (uShapeMode < 0.5) {
      // Crisp LED Square pixel cell
      dist = max(abs(uv.x), abs(uv.y));
    } else if (uShapeMode < 1.5) {
      // Rounded LED diode cell
      vec2 q = abs(uv) - vec2(0.22);
      dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) + 0.16;
    } else {
      // Sharp Diamond Crystal LED
      dist = (abs(uv.x) + abs(uv.y)) * 0.88;
    }

    if (dist > 0.36) discard;

    // Crisp LED chip without dark alpha-bleed border; bright luminous diode core
    float coreGlow = 1.0 - smoothstep(0.0, 0.30, dist);
    float bevel = 1.0 - smoothstep(0.24, 0.36, dist) * 0.22;

    vec3 flashTint = mix(vColor, vec3(0.92, 0.99, 1.0), clamp(vBoost * 0.48, 0.0, 0.72));
    vec3 finalCol = flashTint * bevel * (0.98 + coreGlow * 0.42 + vBoost * 0.65);

    // Floor grid points are subtly softer
    float roleAlpha = vRole > 5.5 ? 0.68 : 1.0;
    float outAlpha = clamp(vAlpha * roleAlpha, 0.0, 1.0);
    gl_FragColor = vec4(finalCol, outAlpha);
  }
`;

function createRadialGlowTexture(inner: string, mid: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.32, mid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const LedTreePoints: React.FC<LedTreePointsProps> = ({
  config,
  runtime,
  buildProgressRef,
  pulseTimeRef,
  onMetricsChange,
}) => {
  const { gl } = useThree();
  const starHaloRef = useRef<THREE.Sprite>(null);

  const qualityMultiplier = useMemo(() => {
    if (runtime.quality === 'low') return 0.55;
    if (runtime.quality === 'medium') return 0.80;
    return 1.0;
  }, [runtime.quality]);

  const treeData = useMemo(() => {
    return buildLedTreeGeometry(config, qualityMultiplier);
  }, [
    config.treeHeight,
    config.treeRadius,
    config.tierCount,
    config.pixelDensity,
    config.foliageColor,
    config.foliageTipColor,
    config.ribbonEnabled,
    config.ribbonColor,
    config.ribbonTurns,
    config.ornamentDensity,
    config.starEnabled,
    config.starColor,
    config.giftsEnabled,
    config.floorGridEnabled,
    qualityMultiplier,
  ]);

  useEffect(() => {
    onMetricsChange?.(treeData.metrics);
  }, [treeData.metrics, onMetricsChange]);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(treeData.positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(treeData.colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(treeData.sizes, 1));
    geom.setAttribute('aReveal', new THREE.BufferAttribute(treeData.revealThresholds, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(treeData.twinklePhases, 1));
    geom.setAttribute('aTwinkle', new THREE.BufferAttribute(treeData.twinkleAmps, 1));
    geom.setAttribute('aRole', new THREE.BufferAttribute(treeData.roles, 1));
    geom.computeBoundingSphere();
    return geom;
  }, [treeData]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const starHaloTex = useMemo(
    () => createRadialGlowTexture('rgba(255, 250, 210, 0.95)', 'rgba(253, 224, 71, 0.30)'),
    []
  );

  useEffect(() => {
    return () => {
      starHaloTex.dispose();
    };
  }, [starHaloTex]);

  const shapeModeValue = useMemo(() => {
    if (config.ledShape === 'rounded') return 1.0;
    if (config.ledShape === 'diamond') return 2.0;
    return 0.0;
  }, [config.ledShape]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBuildProgress: { value: 1 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uPixelScale: { value: config.pixelSize },
        uPulseAge: { value: 0 },
        uShapeMode: { value: shapeModeValue },
        uShimmerEnabled: { value: config.shimmerSweep ? 1.0 : 0.0 },
        uTreeMinY: { value: treeData.metrics.baseY },
        uTreeMaxY: { value: treeData.metrics.starY },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: true,
      depthTest: true,
      blending: THREE.NormalBlending,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    const mat = shaderMaterial;
    mat.uniforms.uTime.value = elapsedSeconds;
    mat.uniforms.uBuildProgress.value = buildProgressRef.current;
    mat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    mat.uniforms.uPixelScale.value = config.pixelSize;
    mat.uniforms.uShapeMode.value = shapeModeValue;
    mat.uniforms.uShimmerEnabled.value = config.shimmerSweep ? 1.0 : 0.0;
    mat.uniforms.uTreeMinY.value = treeData.metrics.baseY;
    mat.uniforms.uTreeMaxY.value = treeData.metrics.starY;

    if (pulseTimeRef.current > 0) {
      pulseTimeRef.current += deltaSeconds;
      if (pulseTimeRef.current > 1.6) {
        pulseTimeRef.current = 0;
      }
    }
    mat.uniforms.uPulseAge.value = pulseTimeRef.current;

    if (starHaloRef.current) {
      const starVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.48, 0.65);
      const pulse = 1 + Math.sin(elapsedSeconds * 2.6) * 0.08;
      starHaloRef.current.scale.setScalar(1.05 * pulse * starVis);
      starHaloRef.current.material.opacity = 0.8 * starVis;
    }
  });

  return (
    <group>
      <points geometry={geometry} material={shaderMaterial} frustumCulled={false} />

      {config.starEnabled && (
        <sprite ref={starHaloRef} position={[0, treeData.metrics.starY, 0]}>
          <spriteMaterial
            map={starHaloTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            color={config.starColor}
          />
        </sprite>
      )}
    </group>
  );
};
