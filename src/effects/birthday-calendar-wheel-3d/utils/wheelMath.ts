import * as THREE from 'three';
import { createSeededRandom } from '../../../effect-sdk';

export interface DrumSpinState {
  continuousDay: number;
  progress: number;
  velocity: number;
  isLocked: boolean;
  lockElapsed: number;
  lockBounce: number;
}

export interface DrumSlot {
  slotIndex: number;
  day: number;
  offset: number;
  angle: number;
  y: number;
  z: number;
  rotX: number;
  scale: number;
  opacity: number;
  isFocus: boolean;
}

export interface SparkleData {
  positions: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  phases: Float32Array;
  speeds: Float32Array;
  colors: Float32Array;
}

export interface ConfettiItem {
  basePos: [number, number, number];
  velocity: [number, number, number];
  rotSpeed: [number, number, number];
  phase: number;
  scale: number;
  colorIndex: number;
}

export interface OrbitWishItem {
  text: string;
  radiusX: number;
  radiusZ: number;
  baseAngle: number;
  yOffset: number;
  bobAmp: number;
  bobFreq: number;
  scale: number;
}

export function wrapDay(dayIndex: number): number {
  const mod = ((dayIndex - 1) % 31 + 31) % 31;
  return mod + 1;
}

/**
 * Computes deterministic drum spin progress, continuous day coordinate, and lock spring bounce.
 */
export function computeDrumSpinState(
  elapsedSeconds: number,
  spinDuration: number,
  targetDay: number,
  spinSteps: number,
  isSpinning: boolean
): DrumSpinState {
  const safeDuration = Math.max(0.6, spinDuration);
  const startDay = targetDay - spinSteps;

  if (!isSpinning) {
    return {
      continuousDay: startDay,
      progress: 0,
      velocity: 0,
      isLocked: false,
      lockElapsed: 0,
      lockBounce: 0,
    };
  }

  const clampedTime = Math.max(0, elapsedSeconds);
  const rawProgress = Math.min(1, clampedTime / safeDuration);

  // Fast initial roll with smooth cubic-quartic deceleration + subtle mechanical overshoot settle
  const inv = 1 - rawProgress;
  const baseEase = 1 - Math.pow(inv, 3.25);

  let settleOffset = 0;
  if (rawProgress > 0.82 && rawProgress < 1) {
    const settleT = (rawProgress - 0.82) / 0.18;
    settleOffset = Math.sin(settleT * Math.PI) * 0.09 * (1 - settleT * 0.35);
  }

  const continuousDay = startDay + (baseEase + settleOffset * 0.08) * spinSteps;
  const velocity = rawProgress < 1 ? (3.25 * Math.pow(inv, 2.25) * spinSteps) / safeDuration : 0;

  const isLocked = rawProgress >= 1;
  const lockElapsed = isLocked ? Math.max(0, clampedTime - safeDuration) : 0;

  // Crisp damped harmonic pop right as the target day locks
  const lockBounce = isLocked
    ? Math.exp(-lockElapsed * 5.2) * Math.sin(lockElapsed * 15.0) * 0.14
    : 0;

  return {
    continuousDay: isLocked ? targetDay : continuousDay,
    progress: rawProgress,
    velocity,
    isLocked,
    lockElapsed,
    lockBounce,
  };
}

/**
 * Computes curved 3D cylinder coordinates for visible calendar day tiles.
 */
export function getVisibleDrumSlots(
  continuousDay: number,
  targetDay: number,
  isLocked: boolean,
  radius = 1.92,
  stepAngle = 0.45,
  halfRange = 3
): DrumSlot[] {
  const centerIdx = Math.round(continuousDay);
  const slots: DrumSlot[] = [];

  for (let i = -halfRange; i <= halfRange; i++) {
    const slotIdx = centerIdx + i;
    const offset = slotIdx - continuousDay;
    const angle = -offset * stepAngle;

    // Only render front hemisphere of the drum
    if (Math.abs(angle) > Math.PI * 0.46) continue;

    const y = radius * Math.sin(angle);
    const z = radius * Math.cos(angle) - radius; // Front center sits at z = 0
    const rotX = -angle;

    const dist = Math.abs(offset);
    const frontFactor = Math.max(0, Math.cos(angle * 1.28));
    const opacity = Math.pow(frontFactor, 2.75) * (isLocked && dist > 0.45 ? 0.56 : 1.0);

    const isFocus = isLocked && Math.abs(offset) < 0.25 && wrapDay(slotIdx) === targetDay;
    const focusBoost = Math.max(0, 1 - dist * 1.25) * (isFocus ? 0.28 : 0.1);
    const scale = 0.72 + frontFactor * 0.28 + focusBoost;

    slots.push({
      slotIndex: slotIdx,
      day: wrapDay(slotIdx),
      offset,
      angle,
      y,
      z,
      rotX,
      scale,
      opacity,
      isFocus,
    });
  }

  return slots;
}

/**
 * Generates deterministic 4-point diamond star sparkle field in 3D space.
 */
export function generateSparkleField(
  count: number,
  seed: number,
  goldHex: string,
  accentHex: string
): SparkleData {
  const rng = createSeededRandom(seed + 101);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const cGold = new THREE.Color(goldHex);
  const cWhite = new THREE.Color('#fff7e2');
  const cAccent = new THREE.Color(accentHex);

  for (let i = 0; i < count; i++) {
    const theta = rng() * Math.PI * 2;
    const radial = 1.4 + Math.pow(rng(), 0.75) * 4.9;
    const y = (rng() - 0.5) * 6.8;
    const z = (rng() - 0.5) * 5.2 - 0.6;

    positions[i * 3] = Math.cos(theta) * radial * 1.15;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    sizes[i] = 10 + Math.pow(rng(), 1.6) * 26;
    alphas[i] = 0.35 + rng() * 0.65;
    phases[i] = rng() * Math.PI * 2;
    speeds[i] = 0.8 + rng() * 2.1;

    const pick = rng();
    const col = pick < 0.62 ? cGold : pick < 0.86 ? cWhite : cAccent;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  return { positions, sizes, alphas, phases, speeds, colors };
}

/**
 * Generates deterministic 3D confetti ribbon metadata.
 */
export function generateConfettiParticles(count: number, seed: number): ConfettiItem[] {
  const rng = createSeededRandom(seed + 307);
  const items: ConfettiItem[] = [];

  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 1.4 + rng() * 3.4;
    const up = 0.8 + rng() * 2.8;
    items.push({
      basePos: [(rng() - 0.5) * 8.5, (rng() - 0.5) * 6.5, (rng() - 0.5) * 4.5 - 0.5],
      velocity: [Math.cos(angle) * speed, up, Math.sin(angle) * speed * 0.8],
      rotSpeed: [(rng() - 0.5) * 5.0, (rng() - 0.5) * 5.0, (rng() - 0.5) * 5.0],
      phase: rng() * Math.PI * 2,
      scale: 0.55 + rng() * 0.75,
      colorIndex: i % 3,
    });
  }

  return items;
}

/**
 * Generates deterministic outer-orbit birthday wish card positions avoiding central date area.
 */
export function generateOrbitWishLayout(wishesText: string, seed: number): OrbitWishItem[] {
  const rawWishes = wishesText
    .split(/\||\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const list = rawWishes.length > 0 ? rawWishes.slice(0, 8) : ['Happy Birthday'];
  const rng = createSeededRandom(seed + 509);

  return list.map((text, idx) => {
    const frac = idx / list.length;
    return {
      text,
      radiusX: 3.75 + (idx % 2) * 0.55 + rng() * 0.25,
      radiusZ: 2.55 + (idx % 2) * 0.45,
      baseAngle: frac * Math.PI * 2 + 0.4,
      yOffset: (idx % 2 === 0 ? 1 : -1) * (0.75 + rng() * 0.95),
      bobAmp: 0.14 + rng() * 0.12,
      bobFreq: 0.75 + rng() * 0.45,
      scale: 0.8 + rng() * 0.18,
    };
  });
}

/**
 * Builds a sleek 3D curved teardrop balloon LatheGeometry centered near origin.
 */
export function createBalloonLatheGeometry(segments = 32): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * Math.PI;
    // Fuller upper dome, tapered lower neck
    const taper = 0.76 + 0.34 * Math.sin(t * Math.PI * 0.85) - (1 - t) * 0.18;
    const r = Math.max(0.001, Math.sin(theta) * taper * 0.52);
    const y = -Math.cos(theta) * 0.64 + (1 - t) * -0.06;
    points.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(points, segments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a 3D beveled arrow geometry pointing right (→) to highlight the locked day.
 */
export function createArrow3DGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Shaft + crisp arrowhead
  shape.moveTo(-0.34, -0.038);
  shape.lineTo(0.08, -0.038);
  shape.lineTo(0.04, -0.155);
  shape.lineTo(0.11, -0.175);
  shape.lineTo(0.34, 0.0);
  shape.lineTo(0.11, 0.175);
  shape.lineTo(0.04, 0.155);
  shape.lineTo(0.08, 0.038);
  shape.lineTo(-0.34, 0.038);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}
