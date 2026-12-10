import * as THREE from 'three';
import type { Card34SyncedConfig } from '../../../config';
import { estimateNameTileAspect } from './nameGlyphAtlas';

export interface OrnamentPointData {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  revealThresholds: Float32Array;
  twinklePhases: Float32Array;
}

export interface GiftBoxSpec {
  center: [number, number, number];
  size: [number, number, number];
  yaw: number;
  boxColor: string;
  ribbonColor: string;
  revealThreshold: number;
}

export interface NameBandMeshData {
  vertexCount: number;
  positions: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  revealThresholds: Float32Array;
  phases: Float32Array;
  roles: Float32Array; // 0=trunk, 1=outer foliage, 2=inner depth, 3=red spiral ribbon
  alphaScales: Float32Array;
  indices: Uint32Array;
}

export interface NameTreeGeometryData {
  bands: NameBandMeshData;
  garlandRibbon: NameBandMeshData;
  garlandCurvePoints: THREE.Vector3[];
  ornaments: OrnamentPointData;
  giftBoxes: GiftBoxSpec[];
  metrics: {
    baseY: number;
    trunkTopY: number;
    treeTipY: number;
    starY: number;
    captionY: number;
    treeHeight: number;
    treeRadius: number;
  };
  ringCount: number;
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

/** Evaluates sculpted multi-tiered 3D pine radius at height fraction hNorm in [0, 1] and angle theta */
export function evaluatePineRadius(
  hNorm: number,
  theta: number,
  maxRadius: number,
  tierCount: number
): number {
  const clampedH = Math.min(1, Math.max(0, hNorm));
  const baseCone = maxRadius * Math.pow(1 - clampedH * 0.95, 0.88);
  const tierFloat = clampedH * tierCount;
  const tierIdx = Math.floor(tierFloat);
  const tierLocal = tierFloat - tierIdx;
  const tierFlare = 0.72 + 0.32 * Math.pow(1 - tierLocal, 0.65);
  const flute = 0.975 + 0.025 * Math.cos(theta * 8 + tierIdx * 0.95);
  const tipTaper = clampedH > 0.92 ? 1 - ((clampedH - 0.92) / 0.08) * 0.68 : 1;
  return Math.max(0.05, baseCone * tierFlare * flute * tipTaper);
}

interface BandBuilder {
  positions: number[];
  uvs: number[];
  colors: number[];
  reveals: number[];
  phases: number[];
  roles: number[];
  alphas: number[];
  indices: number[];
}

function createBandBuilder(): BandBuilder {
  return {
    positions: [],
    uvs: [],
    colors: [],
    reveals: [],
    phases: [],
    roles: [],
    alphas: [],
    indices: [],
  };
}

function finalizeBandBuilder(b: BandBuilder): NameBandMeshData {
  return {
    vertexCount: b.positions.length / 3,
    positions: new Float32Array(b.positions),
    uvs: new Float32Array(b.uvs),
    colors: new Float32Array(b.colors),
    revealThresholds: new Float32Array(b.reveals),
    phases: new Float32Array(b.phases),
    roles: new Float32Array(b.roles),
    alphaScales: new Float32Array(b.alphas),
    indices: new Uint32Array(b.indices),
  };
}

function appendConicalTextRing(
  b: BandBuilder,
  params: {
    yBottom: number;
    yTop: number;
    hNormBottom: number;
    hNormTop: number;
    radiusMultiplier: number;
    fixedRadius?: number;
    maxRadius: number;
    tierCount: number;
    segments: number;
    startTheta: number;
    tileAspect: number;
    colorBottom: THREE.Color;
    colorTop: THREE.Color;
    reveal: number;
    phase: number;
    role: number;
    alphaScale: number;
  }
) {
  const {
    yBottom,
    yTop,
    hNormBottom,
    hNormTop,
    radiusMultiplier,
    fixedRadius,
    maxRadius,
    tierCount,
    segments,
    startTheta,
    tileAspect,
    colorBottom,
    colorTop,
    reveal,
    phase,
    role,
    alphaScale,
  } = params;

  const bandH = Math.max(0.02, yTop - yBottom);
  const midH = (hNormBottom + hNormTop) * 0.5;
  const avgR =
    fixedRadius !== undefined
      ? fixedRadius
      : evaluatePineRadius(midH, 0, maxRadius, tierCount) * radiusMultiplier;
  const circumference = 2 * Math.PI * avgR;
  const unitWorldWidth = bandH * tileAspect;
  // Exact integer number of full name repetitions around 360° so no name is ever cut mid-word
  const reps = Math.max(1, Math.round(circumference / Math.max(0.08, unitWorldWidth)));

  const baseVertex = b.positions.length / 3;

  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const theta = startTheta + frac * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const rBot =
      fixedRadius !== undefined
        ? fixedRadius
        : evaluatePineRadius(hNormBottom, theta, maxRadius, tierCount) * radiusMultiplier;
    const rTop =
      fixedRadius !== undefined
        ? fixedRadius
        : evaluatePineRadius(hNormTop, theta, maxRadius, tierCount) * radiusMultiplier;

    const u = frac * reps;

    // Bottom vertex
    b.positions.push(sinT * rBot, yBottom, cosT * rBot);
    b.uvs.push(u, 0);
    b.colors.push(colorBottom.r, colorBottom.g, colorBottom.b);
    b.reveals.push(reveal);
    b.phases.push(phase);
    b.roles.push(role);
    b.alphas.push(alphaScale);

    // Top vertex
    b.positions.push(sinT * rTop, yTop, cosT * rTop);
    b.uvs.push(u, 1);
    b.colors.push(colorTop.r, colorTop.g, colorTop.b);
    b.reveals.push(reveal);
    b.phases.push(phase);
    b.roles.push(role);
    b.alphas.push(alphaScale);
  }

  // CCW triangles facing outward (+normal)
  for (let i = 0; i < segments; i++) {
    const bl = baseVertex + i * 2;
    const tl = bl + 1;
    const br = bl + 2;
    const tr = bl + 3;
    b.indices.push(bl, br, tr, bl, tr, tl);
  }
}

/** Builds 3D curved text rings for the Christmas tree + 3D helical name ribbon */
export function buildNameTreeGeometry(
  config: Card34SyncedConfig,
  qualityMultiplier = 1,
  tileAspectInput?: number
): NameTreeGeometryData {
  const rng = createSeededRng(20251225);
  const tileAspect = tileAspectInput ?? estimateNameTileAspect(config.personName);

  const H = config.treeHeight;
  const R = config.treeRadius;
  const trunkH = Math.max(0.36, H * 0.145);
  const foliageH = H - trunkH;
  const baseY = -H * 0.45;
  const trunkTopY = baseY + trunkH;
  const treeTipY = baseY + H;
  const starY = treeTipY + 0.19;
  const captionY = baseY - 0.68;

  const treeBuilder = createBandBuilder();
  const ribbonBuilder = createBandBuilder();

  // 1. TRUNK (4 stacked warm wood-toned 3D cylindrical name bands)
  const trunkBands = 4;
  const trunkR = Math.max(0.14, R * 0.12);
  const colWoodDark = new THREE.Color('#8a4618');
  const colWoodWarm = new THREE.Color('#de9354');
  const trunkBandStep = trunkH / trunkBands;
  const trunkBandH = trunkBandStep * 0.88;

  for (let i = 0; i < trunkBands; i++) {
    const v = i / Math.max(1, trunkBands - 1);
    const yCenter = baseY + (i + 0.5) * trunkBandStep;
    const cBot = colWoodDark.clone().lerp(colWoodWarm, 0.35 + v * 0.35);
    const cTop = colWoodDark.clone().lerp(colWoodWarm, 0.55 + v * 0.35);
    appendConicalTextRing(treeBuilder, {
      yBottom: yCenter - trunkBandH * 0.5,
      yTop: yCenter + trunkBandH * 0.5,
      hNormBottom: 0,
      hNormTop: 0,
      radiusMultiplier: 1,
      fixedRadius: trunkR,
      maxRadius: R,
      tierCount: config.tierCount,
      segments: 32,
      startTheta: i * 0.9,
      tileAspect,
      colorBottom: cBot,
      colorTop: cTop,
      reveal: v * 0.12,
      phase: rng() * Math.PI * 2,
      role: 0,
      alphaScale: 0.95,
    });
  }

  // 2. OUTER FOLIAGE (Crisp, readable 3D conical name bands following pine tiers)
  const densityNorm = Math.min(1, Math.max(0, (config.glyphDensity - 1200) / (8000 - 1200)));
  const ringCount = Math.max(
    11,
    Math.round((12 + densityNorm * 14) * (foliageH / 2.91) * Math.pow(qualityMultiplier, 0.35))
  );

  const colBase = new THREE.Color(config.foliageColor);
  const colDeep = colBase.clone().multiplyScalar(0.45);
  const colHighlight = new THREE.Color(config.foliageHighlightColor);

  const ringStep = foliageH / ringCount;
  const maxBandH = Math.min(ringStep * 0.94, 0.145 * config.glyphSize);
  const bandH = Math.max(ringStep * 0.62, maxBandH);

  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const hCenter = (rIdx + 0.5) / ringCount;
    const hBot = Math.max(0, hCenter - (bandH * 0.5) / foliageH);
    const hTop = Math.min(1, hCenter + (bandH * 0.5) / foliageH);

    const yCenter = trunkTopY + hCenter * foliageH;
    const yBot = yCenter - bandH * 0.5;
    const yTop = yCenter + bandH * 0.5;

    const tierFloat = hCenter * config.tierCount;
    const tierLocal = tierFloat - Math.floor(tierFloat);
    const isSkirtRim = tierLocal < 0.28;
    const isTucked = tierLocal > 0.72;

    const rimMix = isSkirtRim ? 0.52 : 0.0;
    const crownMix = hCenter * 0.45;
    const cMain = colDeep
      .clone()
      .lerp(colBase, isTucked ? 0.55 : 0.92)
      .lerp(colHighlight, Math.min(0.88, rimMix + crownMix * 0.65));
    const cUpper = cMain.clone().lerp(colHighlight, 0.16);

    appendConicalTextRing(treeBuilder, {
      yBottom: yBot,
      yTop: yTop,
      hNormBottom: hBot,
      hNormTop: hTop,
      radiusMultiplier: 1.0,
      maxRadius: R,
      tierCount: config.tierCount,
      segments: 72,
      startTheta: rIdx * 0.65,
      tileAspect,
      colorBottom: cMain,
      colorTop: cUpper,
      reveal: 0.08 + hCenter * 0.58,
      phase: rng() * Math.PI * 2,
      role: 1,
      alphaScale: 1.0,
    });
  }

  // 2B. INNER 3D DEPTH LAYER (Subtle darker emerald inner bands for rich pine silhouette)
  const innerCount = Math.max(8, Math.round(ringCount * 0.75));
  const innerStep = foliageH / innerCount;
  const innerBandH = Math.min(innerStep * 0.85, bandH * 0.92);

  for (let rIdx = 0; rIdx < innerCount; rIdx++) {
    const hCenter = Math.min(0.95, Math.max(0.04, (rIdx + 0.25) / innerCount));
    const hBot = Math.max(0, hCenter - (innerBandH * 0.5) / foliageH);
    const hTop = Math.min(1, hCenter + (innerBandH * 0.5) / foliageH);
    const yCenter = trunkTopY + hCenter * foliageH;

    const cInner = colDeep.clone().lerp(colBase, 0.35 + hCenter * 0.25);

    appendConicalTextRing(treeBuilder, {
      yBottom: yCenter - innerBandH * 0.5,
      yTop: yCenter + innerBandH * 0.5,
      hNormBottom: hBot,
      hNormTop: hTop,
      radiusMultiplier: 0.73,
      maxRadius: R,
      tierCount: config.tierCount,
      segments: 40,
      startTheta: rIdx * 1.15 + 0.4,
      tileAspect,
      colorBottom: cInner,
      colorTop: cInner,
      reveal: 0.10 + hCenter * 0.58,
      phase: rng() * Math.PI * 2,
      role: 2,
      alphaScale: 0.52,
    });
  }

  // 3. RED SPIRAL NAME RIBBON (True 3D arc-length helical strip around the outer tree)
  const garlandCurvePoints: THREE.Vector3[] = [];
  if (config.garlandEnabled) {
    const sampleCount = Math.max(320, Math.round(config.garlandTurns * 90));
    const samplePts: THREE.Vector3[] = [];
    const arcLengths = new Float32Array(sampleCount);

    for (let i = 0; i < sampleCount; i++) {
      const t = i / (sampleCount - 1);
      const hNorm = 0.08 + t * 0.84;
      const theta = t * config.garlandTurns * Math.PI * 2;
      const surfaceR = evaluatePineRadius(hNorm, theta, R, config.tierCount) * 1.075;
      const y = trunkTopY + hNorm * foliageH;
      const pt = new THREE.Vector3(Math.sin(theta) * surfaceR, y, Math.cos(theta) * surfaceR);
      samplePts.push(pt);
      if (i === 0) {
        arcLengths[i] = 0;
      } else {
        arcLengths[i] = arcLengths[i - 1] + pt.distanceTo(samplePts[i - 1]);
      }
      if (i % 2 === 0 || i === sampleCount - 1) {
        garlandCurvePoints.push(pt);
      }
    }

    const totalArcLen = arcLengths[sampleCount - 1];
    const ribbonHeight = 0.215 * Math.min(1.45, Math.max(0.7, config.glyphSize));
    const unitWorldWidth = ribbonHeight * tileAspect;
    const totalReps = Math.max(2, Math.round(totalArcLen / Math.max(0.15, unitWorldWidth)));

    const colGarland = new THREE.Color(config.garlandColor);
    const colGarlandTop = colGarland.clone().lerp(new THREE.Color('#ffdbe0'), 0.22);

    const pCurr = new THREE.Vector3();
    const pPrev = new THREE.Vector3();
    const pNext = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const radialOut = new THREE.Vector3();
    const upVec = new THREE.Vector3();

    for (let i = 0; i < sampleCount; i++) {
      pCurr.copy(samplePts[i]);
      pPrev.copy(samplePts[Math.max(0, i - 1)]);
      pNext.copy(samplePts[Math.min(sampleCount - 1, i + 1)]);

      tangent.subVectors(pNext, pPrev).normalize();
      radialOut.set(pCurr.x, 0, pCurr.z).normalize();
      upVec.crossVectors(radialOut, tangent).normalize();

      const tNorm = i / (sampleCount - 1);
      const tipScale = tNorm > 0.86 ? 1 - ((tNorm - 0.86) / 0.14) * 0.28 : 1.0;
      const halfW = ribbonHeight * 0.5 * tipScale;

      const u = (arcLengths[i] / Math.max(0.01, totalArcLen)) * totalReps;
      const reveal = 0.34 + tNorm * 0.44;
      const phase = tNorm * Math.PI * 6;

      // Bottom vertex of ribbon
      ribbonBuilder.positions.push(
        pCurr.x - upVec.x * halfW,
        pCurr.y - upVec.y * halfW,
        pCurr.z - upVec.z * halfW
      );
      ribbonBuilder.uvs.push(u, 0);
      ribbonBuilder.colors.push(colGarland.r, colGarland.g, colGarland.b);
      ribbonBuilder.reveals.push(reveal);
      ribbonBuilder.phases.push(phase);
      ribbonBuilder.roles.push(3);
      ribbonBuilder.alphas.push(1.0);

      // Top vertex of ribbon
      ribbonBuilder.positions.push(
        pCurr.x + upVec.x * halfW,
        pCurr.y + upVec.y * halfW,
        pCurr.z + upVec.z * halfW
      );
      ribbonBuilder.uvs.push(u, 1);
      ribbonBuilder.colors.push(colGarlandTop.r, colGarlandTop.g, colGarlandTop.b);
      ribbonBuilder.reveals.push(reveal);
      ribbonBuilder.phases.push(phase);
      ribbonBuilder.roles.push(3);
      ribbonBuilder.alphas.push(1.0);
    }

    for (let i = 0; i < sampleCount - 1; i++) {
      const bl = i * 2;
      const tl = bl + 1;
      const br = bl + 2;
      const tr = bl + 3;
      ribbonBuilder.indices.push(bl, br, tr, bl, tr, tl);
    }
  }

  // 4. TWINKLING 3D ORNAMENTS (Delicate jewel fairy lights on outer boughs)
  const ornamentCount = Math.round(config.ornamentDensity * qualityMultiplier);
  const ornPositions = new Float32Array(ornamentCount * 3);
  const ornColors = new Float32Array(ornamentCount * 3);
  const ornSizes = new Float32Array(ornamentCount);
  const ornReveals = new Float32Array(ornamentCount);
  const ornPhases = new Float32Array(ornamentCount);

  const ornamentPalette = [
    new THREE.Color('#ffd166'),
    new THREE.Color('#ff4d6d'),
    new THREE.Color('#38bdf8'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#a7f3d0'),
  ];

  for (let i = 0; i < ornamentCount; i++) {
    const hNorm = 0.06 + Math.pow(rng(), 0.78) * 0.86;
    const theta = rng() * Math.PI * 2;
    const surfaceR = evaluatePineRadius(hNorm, theta, R, config.tierCount) * 1.055;
    const y = trunkTopY + hNorm * foliageH;
    const c = ornamentPalette[i % ornamentPalette.length];

    ornPositions[i * 3] = Math.sin(theta) * surfaceR;
    ornPositions[i * 3 + 1] = y;
    ornPositions[i * 3 + 2] = Math.cos(theta) * surfaceR;
    ornColors[i * 3] = c.r;
    ornColors[i * 3 + 1] = c.g;
    ornColors[i * 3 + 2] = c.b;
    ornSizes[i] = 0.75 + rng() * 0.30;
    ornReveals[i] = 0.54 + hNorm * 0.28 + rng() * 0.04;
    ornPhases[i] = rng() * Math.PI * 2;
  }

  // 5. 3D GIFT BOXES AROUND THE BASE
  const giftBoxes: GiftBoxSpec[] = config.giftsEnabled
    ? [
        {
          center: [-R * 0.94, baseY, R * 0.26],
          size: [0.36, 0.28, 0.34],
          yaw: 0.28,
          boxColor: '#ef4444',
          ribbonColor: '#fde047',
          revealThreshold: 0.74,
        },
        {
          center: [-R * 0.54, baseY, R * 0.44],
          size: [0.27, 0.21, 0.26],
          yaw: -0.22,
          boxColor: '#cbd5e1',
          ribbonColor: '#ff2e4c',
          revealThreshold: 0.78,
        },
        {
          center: [R * 0.86, baseY, R * 0.24],
          size: [0.35, 0.27, 0.34],
          yaw: -0.34,
          boxColor: '#f59e0b',
          ribbonColor: '#ff2e4c',
          revealThreshold: 0.76,
        },
      ]
    : [];

  return {
    bands: finalizeBandBuilder(treeBuilder),
    garlandRibbon: finalizeBandBuilder(ribbonBuilder),
    garlandCurvePoints,
    ornaments: {
      count: ornamentCount,
      positions: ornPositions,
      colors: ornColors,
      sizes: ornSizes,
      revealThresholds: ornReveals,
      twinklePhases: ornPhases,
    },
    giftBoxes,
    metrics: {
      baseY,
      trunkTopY,
      treeTipY,
      starY,
      captionY,
      treeHeight: H,
      treeRadius: R,
    },
    ringCount,
  };
}
