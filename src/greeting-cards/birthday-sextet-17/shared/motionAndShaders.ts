import * as THREE from 'three';

let cachedHeartGeometry: THREE.BufferGeometry | null = null;

export function createHeartGeometry(numTheta = 80, numPhi = 50): THREE.BufferGeometry {
  function F(x: number, y: number, z: number): number {
    const t = x * x + y * y + (9 / 4) * z * z - 1;
    return t * t * t - x * x * y * y * y - (9 / 80) * z * z * y * y * y;
  }

  const y0 = 0.2;
  const rawVertices: number[] = [];
  const uvs: number[] = [];

  for (let j = 0; j <= numPhi; j++) {
    const v = j / numPhi;
    const phi = v * Math.PI - Math.PI / 2;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);

    for (let i = 0; i <= numTheta; i++) {
      const u = i / numTheta;
      const theta = u * Math.PI * 2 - Math.PI;

      const dx = cosPhi * Math.sin(theta);
      const dy = sinPhi;
      const dz = cosPhi * Math.cos(theta);

      let rMin = 0.1;
      let rMax = 2.5;
      for (let step = 0.2; step <= 2.5; step += 0.05) {
        if (F(step * dx, y0 + step * dy, step * dz) > 0) {
          rMax = step;
          rMin = step - 0.05;
          break;
        }
      }

      for (let it = 0; it < 18; it++) {
        const mid = (rMin + rMax) / 2;
        if (F(mid * dx, y0 + mid * dy, mid * dz) > 0) {
          rMax = mid;
        } else {
          rMin = mid;
        }
      }
      const r = (rMin + rMax) / 2;

      const rawCenterY = 0.118068;
      const scaleY = 2.0 / 2.236136;
      const px = r * dx * scaleY * 1.02;
      const py = (y0 + r * dy - rawCenterY) * scaleY;
      const pz = r * dz * 0.58;

      rawVertices.push(px, py, pz);
      uvs.push(u, v);
    }
  }

  const indices: number[] = [];
  for (let j = 0; j < numPhi; j++) {
    for (let i = 0; i < numTheta; i++) {
      const a = j * (numTheta + 1) + i;
      const b = (j + 1) * (numTheta + 1) + i;
      const c = (j + 1) * (numTheta + 1) + (i + 1);
      const d = j * (numTheta + 1) + (i + 1);

      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rawVertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const normals = geometry.getAttribute('normal') as THREE.BufferAttribute;

  const northPoleNormal = new THREE.Vector3();
  for (let i = 0; i <= numTheta; i++) {
    const idx = numPhi * (numTheta + 1) + i;
    northPoleNormal.add(new THREE.Vector3(normals.getX(idx), normals.getY(idx), normals.getZ(idx)));
  }
  northPoleNormal.normalize();
  for (let i = 0; i <= numTheta; i++) {
    const idx = numPhi * (numTheta + 1) + i;
    normals.setXYZ(idx, northPoleNormal.x, northPoleNormal.y, northPoleNormal.z);
  }

  const southPoleNormal = new THREE.Vector3();
  for (let i = 0; i <= numTheta; i++) {
    southPoleNormal.add(new THREE.Vector3(normals.getX(i), normals.getY(i), normals.getZ(i)));
  }
  southPoleNormal.normalize();
  for (let i = 0; i <= numTheta; i++) {
    normals.setXYZ(i, southPoleNormal.x, southPoleNormal.y, southPoleNormal.z);
  }

  normals.needsUpdate = true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function getHeartGeometry(): THREE.BufferGeometry {
  if (!cachedHeartGeometry) {
    cachedHeartGeometry = createHeartGeometry();
  }
  return cachedHeartGeometry;
}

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

export function createSeededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next(): number {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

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

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export const flipUvVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const flipUvFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.001) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.002) discard;
    gl_FragColor = vec4(tex.rgb * uColor * uOpacity, tex.a * uOpacity);
  }
`;
