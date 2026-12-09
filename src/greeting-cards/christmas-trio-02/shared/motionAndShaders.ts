import * as THREE from 'three';

/**
 * Self-contained math, geometry & shader primitives inside christmas-trio-02.
 */

export function getWrapBounds(cloudHeight: number, buffer = 2.5): { yMin: number; span: number } {
  const safeHeight = Math.max(0.5, cloudHeight);
  const safeBuffer = Math.max(0, buffer);
  return {
    yMin: -safeHeight / 2 - safeBuffer,
    span: safeHeight + safeBuffer * 2,
  };
}

export function wrapY(
  baseY: number,
  driftOffset: number,
  cloudHeight: number,
  buffer = 2.5
): number {
  const { yMin, span } = getWrapBounds(cloudHeight, buffer);
  const shifted = baseY + driftOffset - yMin;
  return (((shifted % span) + span) % span) + yMin;
}

export const flipUvVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function createStar3DGeometry(): THREE.BufferGeometry {
  const numPoints = 5;
  const rOuter = 0.55;
  const rInner = 0.24;
  const depth = 0.22;

  const positions: number[] = [];
  const indices: number[] = [];

  positions.push(0, 0, depth);
  positions.push(0, 0, -depth);

  for (let i = 0; i < numPoints * 2; i++) {
    const angle = (i * Math.PI) / numPoints - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    positions.push(Math.cos(angle) * r, Math.sin(angle) * r, 0);
  }

  for (let i = 0; i < 10; i++) {
    const curr = 2 + i;
    const next = 2 + ((i + 1) % 10);
    indices.push(0, curr, next);
  }

  for (let i = 0; i < 10; i++) {
    const curr = 2 + i;
    const next = 2 + ((i + 1) % 10);
    indices.push(1, next, curr);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}
