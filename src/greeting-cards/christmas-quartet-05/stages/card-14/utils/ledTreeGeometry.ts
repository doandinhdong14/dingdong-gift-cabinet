import * as THREE from 'three';
import type { Card14SyncedConfig as EffectConfig } from '../../../config';

export interface LedTreePointCloudData {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  revealThresholds: Float32Array;
  twinklePhases: Float32Array;
  twinkleAmps: Float32Array;
  roles: Float32Array; // 0=trunk, 1=foliage, 2=ribbon, 3=ornament, 4=star, 5=gift, 6=floorGrid
  metrics: {
    baseY: number;
    trunkTopY: number;
    treeTipY: number;
    starY: number;
    captionY: number;
    treeHeight: number;
    treeRadius: number;
  };
}

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface RawLedPoint {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  size: number;
  reveal: number;
  phase: number;
  twinkle: number;
  role: number;
}

/** Evaluates tall sculpted multi-tiered 3D pine cone radius at hNorm in [0, 1] */
export function evaluateTallPineRadius(
  hNorm: number,
  theta: number,
  maxRadius: number,
  tierCount: number
): number {
  const clampedH = Math.min(1, Math.max(0, hNorm));
  // Sleek tall conical silhouette
  const baseCone = maxRadius * Math.pow(1 - clampedH * 0.96, 0.90);
  const tierFloat = clampedH * tierCount;
  const tierIdx = Math.floor(tierFloat);
  const tierLocal = tierFloat - tierIdx;
  const tierFlare = 0.72 + 0.32 * Math.pow(1 - tierLocal, 0.65);
  const flute = 0.92 + 0.09 * Math.cos(theta * 9 + tierIdx * 1.05);
  const tipTaper = clampedH > 0.93 ? 1 - ((clampedH - 0.93) / 0.07) * 0.75 : 1;
  return Math.max(0.025, baseCone * tierFlare * flute * tipTaper);
}

/** Appends a crisp 3D LED-voxel gift box that animates dropping from the sky */
function appendFallingLedGiftBox(
  points: RawLedPoint[],
  rng: () => number,
  center: [number, number, number],
  size: [number, number, number],
  yawRad: number,
  boxColorHex: string,
  ribbonColorHex: string,
  dropStart: number
) {
  const [cx, baseY, cz] = center;
  const [w, h, d] = size;
  const halfW = w * 0.5;
  const halfD = d * 0.5;

  const boxCol = new THREE.Color(boxColorHex);
  const boxDark = boxCol.clone().multiplyScalar(0.68);
  const ribbonCol = new THREE.Color(ribbonColorHex);
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);

  const pushBoxLed = (lx: number, ly: number, lz: number, isRibbon: boolean, sizeMult = 1.0) => {
    const wx = cx + lx * cosY - lz * sinY;
    const wz = cz + lx * sinY + lz * cosY;
    const wy = baseY + ly;
    const c = isRibbon
      ? ribbonCol
      : boxDark.clone().lerp(boxCol, 0.45 + 0.55 * (ly / Math.max(0.01, h)));
    points.push({
      x: wx,
      y: wy,
      z: wz,
      r: c.r,
      g: c.g,
      b: c.b,
      size: 0.72 * sizeMult,
      reveal: dropStart, // shared per-box dropStart so whole box drops cleanly together
      phase: rng() * Math.PI * 2,
      twinkle: isRibbon ? 0.35 : 0.14,
      role: 5,
    });
  };

  const step = 0.048;
  const nx = Math.max(5, Math.round(w / step));
  const ny = Math.max(4, Math.round(h / step));
  const nz = Math.max(5, Math.round(d / step));

  // Front & back faces
  for (let ix = 0; ix <= nx; ix++) {
    const u = ix / nx - 0.5;
    const lx = u * w;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const ly = v * h;
      const isRibbon = Math.abs(u) < 0.15 || Math.abs(v - 0.52) < 0.13;
      pushBoxLed(lx, ly, halfD, isRibbon);
      pushBoxLed(lx, ly, -halfD, isRibbon);
    }
  }

  // Left & right faces
  for (let iz = 1; iz < nz; iz++) {
    const u = iz / nz - 0.5;
    const lz = u * d;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const ly = v * h;
      const isRibbon = Math.abs(u) < 0.15 || Math.abs(v - 0.52) < 0.13;
      pushBoxLed(halfW, ly, lz, isRibbon);
      pushBoxLed(-halfW, ly, lz, isRibbon);
    }
  }

  // Top face
  for (let ix = 0; ix <= nx; ix++) {
    const ux = ix / nx - 0.5;
    const lx = ux * w;
    for (let iz = 0; iz <= nz; iz++) {
      const uz = iz / nz - 0.5;
      const lz = uz * d;
      const isRibbon = Math.abs(ux) < 0.16 || Math.abs(uz) < 0.16;
      pushBoxLed(lx, h, lz, isRibbon);
    }
  }

  // 3D ribbon bow on top
  const bowCount = 20;
  for (let i = 0; i < bowCount; i++) {
    const t = (i / bowCount) * Math.PI * 2;
    const loopR = 0.08 * Math.abs(Math.sin(t * 2));
    pushBoxLed(
      Math.cos(t) * loopR * 1.4,
      h + 0.025 + Math.abs(Math.sin(t * 2)) * 0.055,
      Math.sin(t) * loopR * 0.7,
      true,
      1.15
    );
  }
}

/** Appends a 3D multi-faceted golden LED star at (0, starY, 0) */
function appendLedStar3D(
  points: RawLedPoint[],
  rng: () => number,
  starY: number,
  starColorHex: string
) {
  const starCol = new THREE.Color(starColorHex);
  const brightCore = new THREE.Color('#ffffff');
  const outerR = 0.29;
  const innerR = 0.115;
  const depthZ = 0.11;

  const perimeter: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    perimeter.push([Math.cos(angle) * r, Math.sin(angle) * r]);
  }

  const pushStarLed = (x: number, y: number, z: number, mixWhite: number, size: number) => {
    const c = starCol.clone().lerp(brightCore, mixWhite);
    points.push({
      x,
      y: starY + y,
      z,
      r: c.r,
      g: c.g,
      b: c.b,
      size,
      reveal: 0.48 + rng() * 0.12,
      phase: rng() * Math.PI * 2,
      twinkle: 0.65,
      role: 4,
    });
  };

  for (let i = 0; i < 10; i++) {
    const [x1, y1] = perimeter[i];
    const [x2, y2] = perimeter[(i + 1) % 10];

    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      pushStarLed(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 0, 0.3, 1.05);
    }

    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      const px = x1 * (1 - t);
      const py = y1 * (1 - t);
      const pz = depthZ * t;
      pushStarLed(px, py, pz, 0.4 + t * 0.45, 1.0 + t * 0.2);
      pushStarLed(px, py, -pz, 0.4 + t * 0.45, 1.0 + t * 0.2);
      pushStarLed(pz * 0.72, py, px * 0.72, 0.35 + t * 0.4, 0.9);
      pushStarLed(-pz * 0.72, py, px * 0.72, 0.35 + t * 0.4, 0.9);
    }
  }

  pushStarLed(0, 0, 0, 0.92, 1.5);
  pushStarLed(0, 0, depthZ, 0.9, 1.25);
  pushStarLed(0, 0, -depthZ, 0.9, 1.25);
}

/** Builds complete deterministic 3D LED Matrix Christmas Tree geometry */
export function buildLedTreeGeometry(config: EffectConfig, qualityMultiplier = 1): LedTreePointCloudData {
  const rng = createSeededRng(20261225);

  const H = config.treeHeight;
  const R = config.treeRadius;
  const trunkH = Math.max(0.56, H * 0.14);
  const foliageH = H - trunkH;
  const baseY = -H * 0.44;
  const trunkTopY = baseY + trunkH;
  const treeTipY = baseY + H;
  const starY = treeTipY + 0.20;
  const captionY = baseY - 0.92;

  const points: RawLedPoint[] = [];

  // 1. LED TRUNK (Warm wood-brown 3D cylinder)
  const trunkRings = Math.max(7, Math.round(trunkH * 18));
  const trunkR = Math.max(0.11, R * 0.115);
  const trunkCols = 14;
  const colWoodDark = new THREE.Color('#6c3310');
  const colWoodWarm = new THREE.Color('#c8793b');

  for (let iy = 0; iy < trunkRings; iy++) {
    const v = iy / Math.max(1, trunkRings - 1);
    const y = baseY + v * (trunkH + 0.08);
    for (let ic = 0; ic < trunkCols; ic++) {
      const theta = (ic / trunkCols) * Math.PI * 2 + iy * 0.15;
      const r = trunkR * (0.88 + 0.12 * rng());
      const c = colWoodDark.clone().lerp(colWoodWarm, 0.35 + 0.55 * rng());
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        r: c.r,
        g: c.g,
        b: c.b,
        size: 0.84,
        reveal: v * 0.10,
        phase: rng() * Math.PI * 2,
        twinkle: 0.08,
        role: 0,
      });
    }
  }

  // 2. TALL LED MATRIX FOLIAGE (Crisp horizontal LED scanline rings + inner volumetric core)
  const targetFoliageCount = Math.max(600, Math.round(config.pixelDensity * qualityMultiplier));
  const ringCount = Math.max(28, Math.round(foliageH * 15));
  const colBase = new THREE.Color(config.foliageColor);
  const colDeep = colBase.clone().multiplyScalar(0.45);
  const colTip = new THREE.Color(config.foliageTipColor);

  const ringRadii: number[] = [];
  let totalWeight = 0;
  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const hNorm = rIdx / Math.max(1, ringCount - 1);
    const approxR = evaluateTallPineRadius(hNorm, 0, R, config.tierCount);
    ringRadii.push(approxR);
    totalWeight += approxR + 0.05;
  }

  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const hNorm = rIdx / Math.max(1, ringCount - 1);
    const ringBudget = Math.max(
      5,
      Math.round((targetFoliageCount * (ringRadii[rIdx] + 0.05)) / totalWeight)
    );
    const yRing = trunkTopY + hNorm * foliageH;
    const tierLocal = (hNorm * config.tierCount) % 1;

    for (let p = 0; p < ringBudget; p++) {
      const isShell = p < ringBudget * 0.74;
      const theta = isShell
        ? (p / Math.max(1, Math.floor(ringBudget * 0.74))) * Math.PI * 2 + rIdx * 0.25
        : rng() * Math.PI * 2;
      const surfaceR = evaluateTallPineRadius(hNorm, theta, R, config.tierCount);
      const radialFactor = isShell ? 0.94 + rng() * 0.06 : 0.34 + Math.sqrt(rng()) * 0.54;
      const r = surfaceR * radialFactor;

      // Bright lime-yellow highlight along lower skirt of each pine tier (matching the video!)
      const skirtGlow = isShell ? Math.pow(1 - tierLocal, 1.5) * 0.55 + hNorm * 0.25 : 0.1;
      const c = colDeep.clone().lerp(colBase, isShell ? 0.85 : 0.42).lerp(colTip, skirtGlow * 0.68);

      points.push({
        x: Math.cos(theta) * r,
        y: yRing,
        z: Math.sin(theta) * r,
        r: c.r,
        g: c.g,
        b: c.b,
        size: isShell ? 0.92 + rng() * 0.10 : 0.74,
        reveal: 0.06 + hNorm * 0.32 + (rng() - 0.5) * 0.015,
        phase: rng() * Math.PI * 2,
        twinkle: isShell ? 0.20 : 0.10,
        role: 1,
      });
    }
  }

  // 3. BRIGHT WHITE/ICE SPIRAL LIGHT RIBBON
  if (config.ribbonEnabled) {
    const ribbonSteps = Math.max(300, Math.round(config.ribbonTurns * 125 * qualityMultiplier));
    const colRibbon = new THREE.Color(config.ribbonColor);
    const colIceBlue = new THREE.Color('#7dd3fc').lerp(colRibbon, 0.65);

    for (let i = 0; i < ribbonSteps; i++) {
      const t = i / Math.max(1, ribbonSteps - 1);
      const hNorm = 0.04 + t * 0.91;
      const theta = t * config.ribbonTurns * Math.PI * 2;
      const surfaceR = evaluateTallPineRadius(hNorm, theta, R, config.tierCount) * 1.045;
      const yCenter = trunkTopY + hNorm * foliageH;

      for (let strand = 0; strand < 2; strand++) {
        const yOff = (strand - 0.5) * 0.022;
        const c = strand === 0 ? colRibbon : colIceBlue;
        points.push({
          x: Math.cos(theta) * surfaceR,
          y: yCenter + yOff,
          z: Math.sin(theta) * surfaceR,
          r: c.r,
          g: c.g,
          b: c.b,
          size: strand === 0 ? 0.90 : 0.74,
          reveal: 0.26 + t * 0.30,
          phase: rng() * Math.PI * 2,
          twinkle: 0.45,
          role: 2,
        });
      }
    }
  }

  // 4. SPARKLING LED FAIRY LIGHTS / ORNAMENTS
  const ornamentCount = Math.round(config.ornamentDensity * qualityMultiplier);
  const ornamentPalette = [
    new THREE.Color('#fde047'), // Gold
    new THREE.Color('#38bdf8'), // Sky Cyan
    new THREE.Color('#ff4d6d'), // Coral Red
    new THREE.Color('#ffffff'), // Pure White
    new THREE.Color('#c084fc'), // Soft Violet
  ];

  for (let i = 0; i < ornamentCount; i++) {
    const hNorm = 0.05 + Math.pow(rng(), 0.78) * 0.89;
    const theta = rng() * Math.PI * 2;
    const surfaceR = evaluateTallPineRadius(hNorm, theta, R, config.tierCount) * 1.055;
    const y = trunkTopY + hNorm * foliageH;
    const c = ornamentPalette[i % ornamentPalette.length];

    points.push({
      x: Math.cos(theta) * surfaceR,
      y,
      z: Math.sin(theta) * surfaceR,
      r: c.r,
      g: c.g,
      b: c.b,
      size: 1.05 + rng() * 0.25,
      reveal: 0.34 + hNorm * 0.22 + rng() * 0.04,
      phase: rng() * Math.PI * 2,
      twinkle: 0.90,
      role: 3,
    });
  }

  // 5. GOLDEN LED CROWN STAR
  if (config.starEnabled) {
    appendLedStar3D(points, rng, starY, config.starColor);
  }

  // 6. FOUR 3D GIFT BOXES THAT DROP FROM THE SKY & LAND AROUND THE BASE
  if (config.giftsEnabled) {
    // 1) Left outer Royal Purple box with gold ribbon
    appendFallingLedGiftBox(
      points,
      rng,
      [-R * 1.04, baseY, R * 0.24],
      [0.35, 0.28, 0.33],
      0.26,
      '#7c3aed',
      '#fde047',
      0.56
    );
    // 2) Left inner Crisp White box with crimson ribbon
    appendFallingLedGiftBox(
      points,
      rng,
      [-R * 0.62, baseY, R * 0.46],
      [0.28, 0.23, 0.27],
      -0.18,
      '#f1f5f9',
      '#ef4444',
      0.61
    );
    // 3) Right inner Golden-Amber box with crimson ribbon
    appendFallingLedGiftBox(
      points,
      rng,
      [R * 0.64, baseY, R * 0.44],
      [0.31, 0.25, 0.29],
      0.20,
      '#f59e0b',
      '#ef4444',
      0.65
    );
    // 4) Right outer Crimson Red box with gold ribbon
    appendFallingLedGiftBox(
      points,
      rng,
      [R * 1.04, baseY, R * 0.20],
      [0.34, 0.27, 0.32],
      -0.30,
      '#ef4444',
      '#fde047',
      0.69
    );
  }

  // 7. DOT-MATRIX HOLOGRAM FLOOR GRID
  if (config.floorGridEnabled) {
    const gridExtent = R * 1.55;
    const gridSteps = Math.round(18 * Math.max(0.65, qualityMultiplier));
    const colFloorOuter = new THREE.Color('#1e293b');
    const colFloorInner = new THREE.Color('#38bdf8');

    for (let ix = -gridSteps; ix <= gridSteps; ix++) {
      for (let iz = -gridSteps; iz <= gridSteps; iz++) {
        const fx = (ix / gridSteps) * gridExtent;
        const fz = (iz / gridSteps) * gridExtent;
        const dist = Math.hypot(fx, fz);
        if (dist > gridExtent) continue;

        const normD = dist / gridExtent;
        const c = colFloorInner.clone().lerp(colFloorOuter, Math.pow(normD, 0.7));
        points.push({
          x: fx,
          y: baseY - 0.02,
          z: fz,
          r: c.r * 0.55,
          g: c.g * 0.55,
          b: c.b * 0.55,
          size: 0.46,
          reveal: 0.02 + normD * 0.14,
          phase: dist * 2.5,
          twinkle: 0.15,
          role: 6,
        });
      }
    }
  }

  const count = points.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const revealThresholds = new Float32Array(count);
  const twinklePhases = new Float32Array(count);
  const twinkleAmps = new Float32Array(count);
  const roles = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = points[i];
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    colors[i * 3] = p.r;
    colors[i * 3 + 1] = p.g;
    colors[i * 3 + 2] = p.b;
    sizes[i] = p.size;
    revealThresholds[i] = p.reveal;
    twinklePhases[i] = p.phase;
    twinkleAmps[i] = p.twinkle;
    roles[i] = p.role;
  }

  return {
    count,
    positions,
    colors,
    sizes,
    revealThresholds,
    twinklePhases,
    twinkleAmps,
    roles,
    metrics: {
      baseY,
      trunkTopY,
      treeTipY,
      starY,
      captionY,
      treeHeight: H,
      treeRadius: R,
    },
  };
}
