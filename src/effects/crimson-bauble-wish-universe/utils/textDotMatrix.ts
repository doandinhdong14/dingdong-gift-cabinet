import * as THREE from 'three';
import { createSeededRandom } from '../../../effect-sdk';

export interface DotMatrixTarget {
  points: Float32Array;
  count: number;
  width: number;
  height: number;
}

/**
 * Samples crisp grid-aligned dot coordinates for a text string (LED dot-matrix look).
 */
export function buildTextDotMatrix(
  text: string,
  maxParticles: number,
  targetWorldWidth: number
): DotMatrixTarget {
  const safeText = text.trim() || 'Merry';
  const canvasWidth = 1040;
  const canvasHeight = 280;

  const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '');

  // Fallback for non-Canvas test environments (vitest node/jsdom)
  if (typeof document === 'undefined' || isJsdom) {
    const cols = Math.max(8, safeText.length * 7);
    const rows = 8;
    const fallbackCount = Math.min(maxParticles, cols * rows);
    const points = new Float32Array(fallbackCount * 3);
    for (let i = 0; i < fallbackCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      points[i * 3] = ((col / Math.max(1, cols - 1)) - 0.5) * targetWorldWidth;
      points[i * 3 + 1] = (0.5 - row / Math.max(1, rows - 1)) * (targetWorldWidth * 0.25);
      points[i * 3 + 2] = 0;
    }
    return { points, count: fallbackCount, width: targetWorldWidth, height: targetWorldWidth * 0.28 };
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { points: new Float32Array(0), count: 0, width: targetWorldWidth, height: 1 };
  }

  const fontSize = safeText.length > 7 ? 142 : 178;
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${fontSize}px "Be Vietnam Pro", "Quicksand", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(safeText, canvasWidth / 2, canvasHeight / 2 + 4, canvasWidth - 40);

  const img = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
  const data = img.data;

  // Find ink bounds to tighten grid spacing around actual glyphs
  let minX = canvasWidth;
  let maxX = 0;
  let minY = canvasHeight;
  let maxY = 0;
  for (let y = 0; y < canvasHeight; y += 2) {
    for (let x = 0; x < canvasWidth; x += 2) {
      if (data[(y * canvasWidth + x) * 4 + 3] > 110) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = 100;
    maxX = canvasWidth - 100;
    minY = 60;
    maxY = canvasHeight - 60;
  }

  const inkW = Math.max(40, maxX - minX);
  const inkH = Math.max(40, maxY - minY);
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  // Adaptive stride so regular grid fits inside maxParticles without dropping columns
  let stride = 7;
  const rawSamples: Array<[number, number]> = [];
  for (let pass = 0; pass < 5; pass++) {
    rawSamples.length = 0;
    for (let y = minY; y <= maxY; y += stride) {
      for (let x = minX; x <= maxX; x += stride) {
        const px = Math.min(canvasWidth - 1, Math.round(x));
        const py = Math.min(canvasHeight - 1, Math.round(y));
        if (data[(py * canvasWidth + px) * 4 + 3] > 115) {
          rawSamples.push([x - cx, cy - y]);
        }
      }
    }
    if (rawSamples.length <= maxParticles || stride >= 18) break;
    stride += 2;
  }

  const count = Math.min(maxParticles, rawSamples.length);
  const scale = targetWorldWidth / inkW;
  const worldHeight = inkH * scale;
  const points = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const [sx, sy] = rawSamples[i];
    points[i * 3] = sx * scale;
    points[i * 3 + 1] = sy * scale;
    points[i * 3 + 2] = 0;
  }

  return {
    points,
    count,
    width: targetWorldWidth,
    height: worldHeight,
  };
}

/**
 * Creates the continuous scalloped golden Christmas tree silhouette curve from bottom-left curl
 * ascending up three pine bough tiers to the apex, then sweeping smoothly down the right flank.
 */
export function createSpiralTreeCurve(): THREE.CatmullRomCurve3 {
  const pts: Array<[number, number, number]> = [
    // Graceful curl starting near center-bottom snowflake bauble
    [-0.95, -1.78, 0.0],
    [-1.12, -1.62, 0.02],
    [-0.92, -1.42, 0.05],
    // Broad sweeping lowest left bough
    [-0.58, -1.16, 0.1],
    [-1.24, -0.94, 0.14],
    [-1.18, -0.78, 0.16],
    [-0.48, -0.58, 0.18],
    // Graceful middle left bough
    [-0.96, -0.26, 0.2],
    [-0.92, -0.1, 0.2],
    [-0.36, 0.08, 0.18],
    // Upper left bough rising smoothly to tall apex
    [-0.66, 0.42, 0.14],
    [-0.58, 0.56, 0.12],
    [-0.2, 0.88, 0.06],
    [-0.06, 1.56, 0.0],
    // Crisp pointed apex
    [0.0, 1.82, 0.0],
    // Symmetric graceful right descent
    [0.06, 1.56, 0.0],
    [0.2, 0.88, 0.06],
    [0.58, 0.56, 0.12],
    [0.66, 0.42, 0.14],
    [0.36, 0.08, 0.18],
    [0.92, -0.1, 0.2],
    [0.96, -0.26, 0.2],
    [0.48, -0.58, 0.18],
    [1.18, -0.78, 0.16],
    [1.24, -0.94, 0.14],
    [0.72, -1.24, 0.08],
    [1.14, -1.64, 0.02],
  ];

  const vectors = pts.map(([x, y, z]) => new THREE.Vector3(x * 1.18, y * 1.08 + 0.04, z));
  return new THREE.CatmullRomCurve3(vectors, false, 'centripetal', 0.46);
}

export interface WishLayoutItem {
  phraseIndex: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  opacity: number;
}

export function generateWishLayout(
  count: number,
  phraseCount: number,
  seed: number
): WishLayoutItem[] {
  const rng = createSeededRandom(seed);
  const items: WishLayoutItem[] = [];
  const safePhrases = Math.max(1, phraseCount);

  // Build shuffled stratified Y and Z indices so depth and height NEVER correlate into a tilted band
  const yOrder = Array.from({ length: count }, (_, idx) => idx);
  const zOrder = Array.from({ length: count }, (_, idx) => idx);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [yOrder[i], yOrder[j]] = [yOrder[j], yOrder[i]];
    const k = Math.floor(rng() * (i + 1));
    [zOrder[i], zOrder[k]] = [zOrder[k], zOrder[i]];
  }

  for (let i = 0; i < count; i++) {
    const zFrac = (zOrder[i] + rng() * 0.8) / Math.max(1, count);
    const z = THREE.MathUtils.lerp(-5.2, 3.6, zFrac);
    const xSpread = THREE.MathUtils.lerp(4.0, 6.8, THREE.MathUtils.clamp((4.0 - z) / 9.5, 0, 1));
    // Alternate left/center/right horizontal lanes so lines spread gracefully without clumping in one column
    const lane = (i % 3) - 1;
    const laneOffset = lane * xSpread * 0.42;
    const x = THREE.MathUtils.clamp(
      laneOffset + (rng() - 0.5) * xSpread * 0.86,
      -xSpread,
      xSpread
    );

    const yFrac = (yOrder[i] + 0.15 + rng() * 0.7) / Math.max(1, count);
    const y = THREE.MathUtils.lerp(-3.1, 3.3, yFrac);

    const depthFactor = THREE.MathUtils.clamp((z + 5.6) / 9.5, 0, 1);
    const tierScale = 0.68 + depthFactor * 0.48 + rng() * 0.16;
    const opacity = THREE.MathUtils.clamp(0.58 + depthFactor * 0.42, 0.58, 1.0);

    items.push({
      phraseIndex: i % safePhrases,
      x,
      y,
      z,
      scale: tierScale,
      speed: 0.65 + rng() * 0.72,
      phase: rng() * Math.PI * 2,
      opacity,
    });
  }

  return items;
}

export interface FloatingOrnamentItem {
  kind: 'gift' | 'snowman' | 'snowflake';
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  spin: number;
}

export function generateOrnamentLayout(count: number, seed: number): FloatingOrnamentItem[] {
  const rng = createSeededRandom(seed + 777);
  const kinds: FloatingOrnamentItem['kind'][] = ['snowflake', 'snowflake', 'gift', 'snowman'];
  const items: FloatingOrnamentItem[] = [];

  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const z = -5.4 + rng() * 9.2;
    const x = (rng() - 0.5) * 11.8;
    const y = THREE.MathUtils.lerp(-4.0, 4.8, rng());
    const baseScale = kind === 'snowflake' ? 0.34 + rng() * 0.2 : 0.66 + rng() * 0.36;

    items.push({
      kind,
      x,
      y,
      z,
      scale: baseScale,
      speed: 0.55 + rng() * 0.65,
      phase: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.85,
    });
  }

  return items;
}
