import React, { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import { flipUvVertexShader } from '../../../shared/motionAndShaders';

export interface FloatingTreePhotosProps {
  photos: string[];
  photoCount: number;
  photoScale: number;
  orbitSpeed: number;
  treeHeight: number;
  treeRadius: number;
  runtime: CardRuntime;
}

const roundedPhotoFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  uniform float uCornerRadius;
  uniform float uAspect;
  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec2 centered = (uv - 0.5) * vec2(uAspect, 1.0);
    vec2 halfSize = vec2(uAspect * 0.5, 0.5);
    float r = clamp(uCornerRadius, 0.0, 0.25);
    float dist = sdRoundedBox(centered, halfSize, r);
    float edgeAlpha = 1.0 - smoothstep(-0.01, 0.01, dist);
    if (edgeAlpha < 0.005) discard;
    vec4 tex = texture2D(map, uv);
    gl_FragColor = vec4(tex.rgb, tex.a * edgeAlpha * uOpacity);
  }
`;

interface OrbitPhotoItem {
  id: number;
  url: string;
  baseAngle: number;
  radius: number;
  baseY: number;
  bobAmp: number;
  bobSpeed: number;
  phase: number;
  tiltZ: number;
  scale: number;
}

const OrbitPhotoCard: React.FC<{
  item: OrbitPhotoItem;
  photoScale: number;
  orbitSpeed: number;
  runtime: CardRuntime;
}> = ({ item, photoScale, orbitSpeed, runtime }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!item.url) return;
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      item.url,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        loaded = tex;
        setTexture(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
      if (loaded) loaded.dispose();
    };
  }, [item.url]);

  const cardAspect = 0.82;
  const clamped = Math.max(0.35, Math.min(1.8, photoScale)) * item.scale;
  const w = 0.72 * clamped;
  const h = (0.72 / cardAspect) * clamped;

  const material = useMemo(() => {
    if (!texture) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        map: { value: texture },
        uOpacity: { value: 0.96 },
        uCornerRadius: { value: 0.09 },
        uAspect: { value: cardAspect },
      },
      vertexShader: flipUvVertexShader,
      fragmentShader: roundedPhotoFragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
  }, [texture]);

  useEffect(() => {
    return () => {
      material?.dispose();
    };
  }, [material]);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    if (!groupRef.current) return;
    const angle =
      item.baseAngle + (runtime.reducedMotion ? 0 : elapsedSeconds * orbitSpeed * 0.45);
    const bob = runtime.reducedMotion
      ? 0
      : Math.sin(elapsedSeconds * item.bobSpeed + item.phase) * item.bobAmp;
    const x = Math.cos(angle) * item.radius;
    const z = Math.sin(angle) * item.radius;
    const y = item.baseY + bob;

    groupRef.current.position.set(x, y, z);
    groupRef.current.lookAt(0, y * 0.65, 0);
    groupRef.current.rotateY(Math.PI);
    groupRef.current.rotateZ(
      item.tiltZ + (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.7 + item.phase) * 0.04)
    );
  });

  if (!material) return null;

  return (
    <group ref={groupRef}>
      <mesh material={material}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
};

export const FloatingTreePhotos: React.FC<FloatingTreePhotosProps> = ({
  photos,
  photoCount,
  photoScale,
  orbitSpeed,
  treeHeight,
  treeRadius,
  runtime,
}) => {
  const items = useMemo<OrbitPhotoItem[]>(() => {
    if (!photos.length || photoCount <= 0) return [];
    const safeCount = Math.max(1, Math.min(16, Math.round(photoCount)));
    const minRadius = Math.max(2.15, treeRadius + 0.78);

    return Array.from({ length: safeCount }, (_, i) => {
      const t = i / safeCount;
      const baseAngle = t * Math.PI * 2 + (i % 2) * 0.22;
      const layer = (i % 3) / 2;
      const baseY = -treeHeight * 0.26 + layer * treeHeight * 0.56 + ((i % 5) - 2) * 0.09;
      const radius = minRadius + (i % 3) * 0.36;
      return {
        id: i,
        url: photos[i % photos.length],
        baseAngle,
        radius,
        baseY,
        bobAmp: 0.1 + (i % 3) * 0.04,
        bobSpeed: 0.85 + (i % 4) * 0.18,
        phase: i * 1.37,
        tiltZ: ((i % 2 === 0 ? 1 : -1) * (0.04 + (i % 3) * 0.025)),
        scale: 0.88 + (i % 3) * 0.1,
      };
    });
  }, [photos, photoCount, treeHeight, treeRadius]);

  return (
    <group>
      {items.map((item) => (
        <OrbitPhotoCard
          key={item.id}
          item={item}
          photoScale={photoScale}
          orbitSpeed={orbitSpeed}
          runtime={runtime}
        />
      ))}
    </group>
  );
};
