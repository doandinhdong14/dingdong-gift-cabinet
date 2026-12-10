import { createSeededRandom } from '../../../effect-sdk';

export type UniverseLayer = 'near' | 'mid' | 'far';

export interface UniverseItemLayout {
  id: string;
  type: 'text' | 'photo' | 'heart';
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  layer: UniverseLayer;
  phase: number;
  floatSpeed: number;
  spinOffset: number;
  content: string;
  gatherPosition: [number, number, number];
  gatherScale: number;
  gatherOrbitPhase: number;
}

export interface LoveUniverseLayout {
  textItems: UniverseItemLayout[];
  photoItems: UniverseItemLayout[];
  heartItems: UniverseItemLayout[];
  cloudWidth: number;
  cloudHeight: number;
  cloudDepth: number;
  wrapBuffer: number;
}

/**
 * Generates heights uniformly across the FULL wrap cycle [-cloudHeight/2 - wrapBuffer, +cloudHeight/2 + wrapBuffer)
 * so continuous downward wrapping never creates empty vertical gaps.
 */
function generateStratifiedHeights(
  count: number,
  cloudHeight: number,
  wrapBuffer: number,
  rand: () => number,
  jitter = 0.68
): number[] {
  if (count <= 0) return [];
  const yMin = -cloudHeight * 0.5 - wrapBuffer;
  const span = cloudHeight + wrapBuffer * 2;
  const step = span / count;
  const heights: number[] = [];
  for (let i = 0; i < count; i++) {
    const base = yMin + (i + 0.5) * step;
    const offset = (rand() - 0.5) * step * jitter;
    heights.push(base + offset);
  }
  for (let i = heights.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = heights[i];
    heights[i] = heights[j];
    heights[j] = tmp;
  }
  return heights;
}

/**
 * Evaluates a smooth parametric heart contour point matching SparkleHeartTransition
 * so 3D red-orange hearts align cleanly along the glittering heart border during hold.
 */
function sampleParametricHeart(t: number, shellBias: number, zOffset: number): [number, number, number] {
  const sinT = Math.sin(t);
  const hx = 16 * sinT * sinT * sinT;
  const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  const scale = 0.106 * shellBias;
  return [hx * scale, (hy + 2.2) * scale, zOffset];
}

export interface GenerateLayoutParams {
  wishes: string[];
  photoUrls: string[];
  textCount: number;
  photoCount: number;
  heartCount: number;
  seed: number;
}

export function generateLoveUniverseLayout({
  wishes,
  photoUrls,
  textCount,
  photoCount,
  heartCount,
  seed,
}: GenerateLayoutParams): LoveUniverseLayout {
  const rand = createSeededRandom(seed);
  const randRange = (min: number, max: number) => min + rand() * (max - min);

  const safeWishes = wishes.length > 0 ? wishes : ['Anh thương em ❤️'];
  const safePhotos = photoUrls.length > 0 ? photoUrls : [];

  const cloudWidth = 12.6;
  const cloudHeight = 11.4;
  const cloudDepth = 9.8;
  const wrapBuffer = 1.1;
  const halfW = cloudWidth * 0.5;
  const halfD = cloudDepth * 0.5;

  const placedAnchors: Array<{ x: number; y: number; z: number; r: number }> = [];

  const isTooClose = (
    x: number,
    y: number,
    z: number,
    minDist: number
  ): boolean => {
    for (let i = 0; i < placedAnchors.length; i++) {
      const p = placedAnchors[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const dz = (z - p.z) * 0.72;
      const combined = minDist + p.r;
      if (dx * dx + dy * dy + dz * dz < combined * combined) return true;
    }
    return false;
  };

  // 1. Polaroid Photo Cards
  const photoItems: UniverseItemLayout[] = [];
  const actualPhotoCount = Math.max(0, Math.min(photoCount, 32));
  const photoHeights = generateStratifiedHeights(actualPhotoCount, cloudHeight, wrapBuffer, rand, 0.58);

  for (let i = 0; i < actualPhotoCount; i++) {
    const isHeroRight = i === 0;
    const layerRand = rand();
    const layer: UniverseLayer = isHeroRight
      ? 'near'
      : layerRand < 0.24
      ? 'near'
      : layerRand < 0.72
      ? 'mid'
      : 'far';

    let bestX = 0;
    let bestY = photoHeights[i];
    let bestZ = 0;

    if (isHeroRight) {
      bestX = 1.6;
      bestY = 2.15;
      bestZ = 2.2;
    } else {
      for (let attempt = 0; attempt < 18; attempt++) {
        let x = 0;
        let z = 0;
        if (layer === 'near') {
          x = randRange(-halfW * 0.58, halfW * 0.58);
          z = randRange(halfD * 0.3, halfD * 0.78);
        } else if (layer === 'mid') {
          x = randRange(-halfW * 0.82, halfW * 0.82);
          z = randRange(-halfD * 0.25, halfD * 0.3);
        } else {
          x = randRange(-halfW * 0.9, halfW * 0.9);
          z = randRange(-halfD * 0.85, -halfD * 0.25);
        }
        bestX = x;
        bestZ = z;
        if (!isTooClose(x, bestY, z, 1.1)) break;
      }
    }

    placedAnchors.push({ x: bestX, y: bestY, z: bestZ, r: 0.75 });

    const rotZ = isHeroRight ? 0.14 : randRange(-0.22, 0.22);
    const rotY = randRange(-0.08, 0.08);
    const rotX = randRange(-0.05, 0.05);

    const scale = isHeroRight
      ? 1.42
      : layer === 'near'
      ? randRange(1.06, 1.34)
      : layer === 'mid'
      ? randRange(0.74, 0.98)
      : randRange(0.46, 0.66);

    // Gather target: wide circular Polaroid memory garland framing the gathered 3D heart
    const ringAngle = (i / Math.max(1, actualPhotoCount)) * Math.PI * 2;
    const ringRadius = 3.25 + (i % 2) * 0.55;
    const gatherX = Math.cos(ringAngle) * ringRadius;
    const gatherY = Math.sin(ringAngle) * 1.9 + 0.08;
    const gatherZ = Math.sin(ringAngle * 2) * 0.85;

    photoItems.push({
      id: `polaroid_${i}`,
      type: 'photo',
      position: [bestX, bestY, bestZ],
      rotation: [rotX, rotY, rotZ],
      scale,
      layer,
      phase: randRange(0, Math.PI * 2),
      floatSpeed: randRange(0.42, 0.76),
      spinOffset: randRange(0, Math.PI * 2),
      content: safePhotos.length > 0 ? safePhotos[i % safePhotos.length] : '',
      gatherPosition: [gatherX, gatherY, gatherZ],
      gatherScale: 0.74,
      gatherOrbitPhase: ringAngle,
    });
  }

  // 2. Neon Pink Glowing Vietnamese Text Phrases
  const textItems: UniverseItemLayout[] = [];
  const actualTextCount = Math.max(1, Math.min(textCount, 200));
  const textHeights = generateStratifiedHeights(actualTextCount, cloudHeight, wrapBuffer, rand, 0.65);

  for (let i = 0; i < actualTextCount; i++) {
    const isHero = i < 3;
    const layerRand = rand();
    const layer: UniverseLayer = isHero
      ? 'near'
      : layerRand < 0.14
      ? 'near'
      : layerRand < 0.64
      ? 'mid'
      : 'far';

    let bestX = 0;
    let bestY = textHeights[i];
    let bestZ = 0;

    if (i === 0) {
      bestX = -1.65;
      bestY = 1.85;
      bestZ = 2.05;
    } else if (i === 1) {
      bestX = -1.85;
      bestY = -0.95;
      bestZ = 2.15;
    } else if (i === 2) {
      bestX = 0.25;
      bestY = -1.85;
      bestZ = 1.65;
    } else {
      for (let attempt = 0; attempt < 22; attempt++) {
        let x = 0;
        let z = 0;
        if (layer === 'near') {
          x = randRange(-halfW * 0.68, halfW * 0.62);
          z = randRange(halfD * 0.25, halfD * 0.76);
        } else if (layer === 'mid') {
          x = randRange(-halfW * 0.90, halfW * 0.88);
          z = randRange(-halfD * 0.28, halfD * 0.28);
        } else {
          x = randRange(-halfW * 0.98, halfW * 0.98);
          z = randRange(-halfD * 0.92, -halfD * 0.28);
        }
        bestX = x;
        bestZ = z;
        if (!isTooClose(x, bestY, z, 0.72)) break;
      }
    }

    placedAnchors.push({ x: bestX, y: bestY, z: bestZ, r: 0.48 });

    const rotZ = randRange(-0.02, 0.02);
    const rotY = randRange(-0.035, 0.035);
    const rotX = randRange(-0.025, 0.025);

    const scale = isHero
      ? randRange(1.32, 1.56)
      : layer === 'near'
      ? randRange(1.18, 1.52)
      : layer === 'mid'
      ? randRange(0.62, 0.92)
      : randRange(0.32, 0.52);

    // Gather target: wide outer elliptical spiral halo around the heart + Polaroids
    const orbitAngle = (i / actualTextCount) * Math.PI * 6;
    const yBand = ((i / actualTextCount) - 0.5) * 6.8;
    const ringR = 4.2 + (i % 4) * 0.52;
    const gatherX = Math.cos(orbitAngle) * ringR;
    const gatherY = yBand;
    const gatherZ = Math.sin(orbitAngle) * ringR * 0.78;

    textItems.push({
      id: `wish_${i}`,
      type: 'text',
      position: [bestX, bestY, bestZ],
      rotation: [rotX, rotY, rotZ],
      scale,
      layer,
      phase: randRange(0, Math.PI * 2),
      floatSpeed: randRange(0.36, 0.78),
      spinOffset: randRange(0, Math.PI * 2),
      content: safeWishes[i % safeWishes.length],
      gatherPosition: [gatherX, gatherY, gatherZ],
      gatherScale: 0.46 + (i % 3) * 0.08,
      gatherOrbitPhase: orbitAngle,
    });
  }

  // 3. Red-Orange 3D Spinning Hearts
  const heartItems: UniverseItemLayout[] = [];
  const actualHeartCount = Math.max(0, Math.min(heartCount, 80));
  const heartHeights = generateStratifiedHeights(actualHeartCount, cloudHeight, wrapBuffer, rand, 0.65);

  for (let i = 0; i < actualHeartCount; i++) {
    const isHeroCorner = i === 0;
    const layerRand = rand();
    const layer: UniverseLayer = isHeroCorner
      ? 'near'
      : layerRand < 0.24
      ? 'near'
      : layerRand < 0.72
      ? 'mid'
      : 'far';

    const y = isHeroCorner ? 2.8 : heartHeights[i];
    let x = 0;
    let z = 0;

    if (isHeroCorner) {
      x = 3.1;
      z = 3.1;
    } else if (layer === 'near') {
      x = randRange(-halfW * 0.78, halfW * 0.78);
      z = randRange(halfD * 0.25, halfD * 0.85);
    } else if (layer === 'mid') {
      x = randRange(-halfW * 0.85, halfW * 0.85);
      z = randRange(-halfD * 0.25, halfD * 0.25);
    } else {
      x = randRange(-halfW * 0.92, halfW * 0.92);
      z = randRange(-halfD * 0.9, -halfD * 0.25);
    }

    const scale = isHeroCorner
      ? 1.12
      : layer === 'near'
      ? randRange(0.66, 1.02)
      : layer === 'mid'
      ? randRange(0.42, 0.64)
      : randRange(0.24, 0.36);

    // Perimeter heart contour target for holding phase (traces the glittering heart edge)
    const ht = (i / Math.max(1, actualHeartCount)) * Math.PI * 2;
    const shell = 1.0 + ((i % 2) - 0.5) * 0.06;
    const gatherPt = sampleParametricHeart(ht, shell, ((i % 3) - 1) * 0.08);

    heartItems.push({
      id: `heart_${i}`,
      type: 'heart',
      position: [x, y, z],
      rotation: [randRange(-0.2, 0.2), randRange(-0.35, 0.35), randRange(-0.2, 0.2)],
      scale,
      layer,
      phase: randRange(0, Math.PI * 2),
      floatSpeed: randRange(0.45, 0.92),
      spinOffset: randRange(0, Math.PI * 2),
      content: '',
      gatherPosition: gatherPt,
      gatherScale: 0.62 + (i % 3) * 0.08,
      gatherOrbitPhase: ht,
    });
  }

  return {
    textItems,
    photoItems,
    heartItems,
    cloudWidth,
    cloudHeight,
    cloudDepth,
    wrapBuffer,
  };
}
