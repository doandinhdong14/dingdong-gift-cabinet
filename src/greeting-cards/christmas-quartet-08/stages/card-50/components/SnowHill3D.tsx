import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import {
  createGouacheMicroTexture,
  getSnowHillHeight,
  SNOW_HILL_RADIUS,
} from '../utils/treeBuilder';

export interface SnowHill3DProps {
  snowHillColor: string;
  seed: number;
}

/**
 * Creates a smooth rolling snow hill mesh peaking beneath the tree trunk,
 * with soft painted contact AO right under the tree and creamy snow highlights.
 */
function createSnowHillGeometry(): THREE.BufferGeometry {
  const radialSegs = 96;
  const ringSegs = 48;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const shadeAt = (x: number, z: number): [number, number, number] => {
    const r = Math.hypot(x, z);
    // Soft sage-slate ambient shadow right around the trunk & lowest skirt
    const trunkAO = Math.exp(-r * r * 1.9) * 0.14;
    // Gentle cool edge along far snow slope
    const slopeCool = Math.min(1, r / 7.5) * 0.055;

    const cr = THREE.MathUtils.clamp(1.0 - trunkAO - slopeCool, 0.82, 1.0);
    const cg = THREE.MathUtils.clamp(1.0 - trunkAO * 0.88 - slopeCool * 0.55, 0.84, 1.0);
    const cb = THREE.MathUtils.clamp(1.0 - trunkAO * 0.72 - slopeCool * 0.25, 0.86, 1.0);
    return [cr, cg, cb];
  };

  positions.push(0, getSnowHillHeight(0, 0), 0);
  uvs.push(0.5, 0.5);
  colors.push(...shadeAt(0, 0));

  for (let ring = 1; ring <= ringSegs; ring++) {
    const t = ring / ringSegs;
    const r = SNOW_HILL_RADIUS * Math.pow(t, 1.32);

    for (let seg = 0; seg < radialSegs; seg++) {
      const theta = (seg / radialSegs) * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = getSnowHillHeight(x, z);

      positions.push(x, y, z);
      uvs.push(x / 10 + 0.5, z / 10 + 0.5);
      colors.push(...shadeAt(x, z));
    }
  }

  for (let seg = 0; seg < radialSegs; seg++) {
    const nextSeg = (seg + 1) % radialSegs;
    indices.push(0, 1 + nextSeg, 1 + seg);
  }

  for (let ring = 1; ring < ringSegs; ring++) {
    const rowA = 1 + (ring - 1) * radialSegs;
    const rowB = 1 + ring * radialSegs;
    for (let seg = 0; seg < radialSegs; seg++) {
      const nextSeg = (seg + 1) % radialSegs;
      const a0 = rowA + seg;
      const a1 = rowA + nextSeg;
      const b0 = rowB + seg;
      const b1 = rowB + nextSeg;
      indices.push(a0, a1, b1);
      indices.push(a0, b1, b0);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export const SnowHill3D: React.FC<SnowHill3DProps> = ({ snowHillColor, seed }) => {
  const geometry = useMemo(() => createSnowHillGeometry(), []);
  const gouacheTex = useMemo(() => {
    const tex = createGouacheMicroTexture(seed + 19);
    tex.repeat.set(4, 4);
    return tex;
  }, [seed]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      gouacheTex.dispose();
    };
  }, [geometry, gouacheTex]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={gouacheTex}
        color={snowHillColor}
        emissive={snowHillColor}
        emissiveIntensity={0.32}
        vertexColors
        roughness={0.95}
        metalness={0.0}
      />
    </mesh>
  );
};
