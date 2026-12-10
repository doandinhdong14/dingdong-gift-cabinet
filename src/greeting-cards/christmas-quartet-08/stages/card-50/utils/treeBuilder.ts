import * as THREE from 'three';
import type { Card50SyncedConfig } from '../../../config';

export const HILL_CREST_Y = -1.62;
export const SNOW_HILL_RADIUS = 25.0;

/**
 * Deterministic Mulberry32 PRNG for reproducible branch placement and snowfall.
 */
export function createSeededRng(seed: number): () => number {
  let a = (Math.floor(seed) || 1) >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Evaluates the gentle rolling snow hill surface height at world (x, z).
 * Peaks smoothly right beneath the tree trunk at (0, 0) and slopes prettily outward.
 */
export function getSnowHillHeight(x: number, z: number): number {
  const r2 = x * x + z * z;
  const r = Math.sqrt(r2);
  const moundSlope = (-0.072 * r2) / (1.0 + 0.036 * r2);
  const driftBlend = Math.min(1, r / 3.5);
  const gentleDrift =
    (Math.sin(x * 0.42 + 0.4) * Math.cos(z * 0.36 - 0.25) * 0.032 +
      Math.cos((x + z) * 0.24) * 0.02) *
    driftBlend;
  return HILL_CREST_Y + moundSlope + gentleDrift;
}

export interface TreeMetrics {
  hillCrestY: number;
  trunkBottomY: number;
  trunkTopY: number;
  foliageBaseY: number;
  foliageHeight: number;
  treeTipY: number;
  starY: number;
  treeHeight: number;
  treeWidth: number;
}

export function computeTreeMetrics(config: Pick<Card50SyncedConfig, 'treeHeight' | 'treeWidth'>): TreeMetrics {
  const treeHeight = config.treeHeight;
  // Leave clear, adorable trunk height visible above the snow hill crest
  const trunkVisible = Math.max(0.40, treeHeight * 0.128);
  const trunkBottomY = HILL_CREST_Y - 0.14;
  const foliageBaseY = HILL_CREST_Y + trunkVisible;
  const foliageHeight = treeHeight * 0.88;
  const treeTipY = foliageBaseY + foliageHeight;
  const trunkTopY = foliageBaseY + foliageHeight * 0.44;
  const starY = treeTipY + 0.145;

  return {
    hillCrestY: HILL_CREST_Y,
    trunkBottomY,
    trunkTopY,
    foliageBaseY,
    foliageHeight,
    treeTipY,
    starY,
    treeHeight,
    treeWidth: config.treeWidth,
  };
}

/**
 * Lush storybook spruce silhouette envelope radius at normalized height t in [0, 1].
 * Fuller in the upper-mid tiers so the pine looks soft, plush, and proportional like the photo.
 */
export function evaluateSpruceEnvelope(t: number, treeWidth: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const baseTaper = Math.pow(1.0 - clamped * 0.94, 0.88);
  const crownNarrow = clamped > 0.86 ? 1.0 - ((clamped - 0.86) / 0.14) * 0.55 : 1.0;
  return Math.max(0.024, treeWidth * baseTaper * crownNarrow);
}

interface MeshAccumulator {
  positions: number[];
  normals: number[];
  colors: number[];
  uvs: number[];
  swayWeights: number[];
  indices: number[];
}

function createAccumulator(): MeshAccumulator {
  return {
    positions: [],
    normals: [],
    colors: [],
    uvs: [],
    swayWeights: [],
    indices: [],
  };
}

interface TierCanopyParams {
  yBottom: number;
  yApex: number;
  outerRadius: number;
  lobeCount: number;
  lobePhase: number;
  lobeDepth: number;
  skirtDroop: number;
  lobePitchJitter: number[];
  lobeReachJitter: number[];
  hSegs: number;
  rSegs: number;
  colorUnder: THREE.Color;
  colorMid: THREE.Color;
  colorTip: THREE.Color;
}

/**
 * Appends a plush, multi-lobed scalloped 3D pine canopy tier skirt.
 * Each tier has 7-13 organic scalloped radiating bough lobes with soft feathered edge notches
 * and velvety thickness underneath so every tier overlaps cleanly in 360° with zero bald spots.
 */
function appendPineTierCanopy(acc: MeshAccumulator, p: TierCanopyParams): void {
  const baseIdx = acc.positions.length / 3;
  const { hSegs, rSegs, lobeCount } = p;
  const tierH = p.yApex - p.yBottom;
  const cTmp = new THREE.Color();

  // Parametric vertical profile: u = 0 at apex (tucked inside upper tier), u = 1 at outer flared skirt edge,
  // then wraps gently under (u = 1..1.22) so each tier has a thick, solid underside!
  const totalRings = hSegs + 2;

  for (let ir = 0; ir <= totalRings; ir++) {
    const isUnderside = ir > hSegs;
    const u = isUnderside ? 1.0 - (ir - hSegs) * 0.28 : ir / hSegs; // 0 apex -> 1 rim -> 0.44 tucked underside

    // Smooth concave outward flare like an illustrated fir bough tier
    const radialFrac = Math.pow(u, 0.88);
    const baseY = isUnderside
      ? p.yBottom - 0.045 * (1 - (ir - hSegs) * 0.45)
      : THREE.MathUtils.lerp(p.yApex, p.yBottom, Math.pow(u, 0.78));

    for (let iseg = 0; iseg <= rSegs; iseg++) {
      const vFrac = iseg / rSegs;
      const theta = vFrac * Math.PI * 2;

      // Determine primary lobe index & smooth lobe wave
      const lobeAngle = ((theta - p.lobePhase) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const lobeFloat = (lobeAngle / (Math.PI * 2)) * lobeCount;
      const idxA = Math.floor(lobeFloat) % lobeCount;
      const idxB = (idxA + 1) % lobeCount;
      const fracAB = lobeFloat - Math.floor(lobeFloat);
      const smoothAB = fracAB * fracAB * (3 - 2 * fracAB);

      const reachVar = THREE.MathUtils.lerp(
        p.lobeReachJitter[idxA] ?? 1.0,
        p.lobeReachJitter[idxB] ?? 1.0,
        smoothAB
      );
      const pitchVar = THREE.MathUtils.lerp(
        p.lobePitchJitter[idxA] ?? 0.0,
        p.lobePitchJitter[idxB] ?? 0.0,
        smoothAB
      );

      // Major branch lobes + subtle secondary feather notches along outer skirt
      const mainLobe = Math.cos((theta - p.lobePhase) * lobeCount);
      const subNotch = Math.cos((theta - p.lobePhase) * lobeCount * 2.0 + 0.5) * 0.24;
      const lobeFactor =
        1.0 +
        (mainLobe * p.lobeDepth + subNotch * p.lobeDepth) *
          Math.pow(u, 1.15);

      const r = Math.max(0.012, p.outerRadius * radialFrac * lobeFactor * reachVar);

      // Graceful gentle downward sweep toward lobe tips (no harsh upward claw hooks!)
      const tipDroop =
        -p.skirtDroop * Math.max(0, mainLobe * 0.5 + 0.5) * Math.pow(u, 1.55) +
        pitchVar * Math.pow(u, 1.3);

      const y = baseY + tipDroop - (isUnderside ? 0.03 : 0);
      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r;

      acc.positions.push(x, y, z);
      acc.normals.push(Math.sin(theta), isUnderside ? -0.75 : 0.45, Math.cos(theta));
      acc.uvs.push(vFrac * 3.0, u * 1.4);
      acc.swayWeights.push(Math.pow(u, 1.6) * (0.35 + 0.65 * Math.min(1, tierH / 0.55)));

      // Rich matte shading: dark tucked under-layers -> velvety pine mid -> soft sage tips
      if (isUnderside || u < 0.25) {
        const innerMix = isUnderside ? 0.92 : 1.0 - u / 0.25;
        cTmp.copy(p.colorMid).lerp(p.colorUnder, innerMix * 0.78);
      } else {
        const tipGlow = Math.pow(u, 1.3) * (0.55 + 0.45 * (mainLobe * 0.5 + 0.5));
        cTmp.copy(p.colorMid).lerp(p.colorTip, Math.min(1, tipGlow * 0.85));
        // Slight warm shadow tuck inside the valleys between lobes
        if (mainLobe < -0.15) {
          cTmp.lerp(p.colorUnder, Math.min(0.42, (-mainLobe - 0.15) * 0.35));
        }
      }

      acc.colors.push(cTmp.r, cTmp.g, cTmp.b);
    }
  }

  const stride = rSegs + 1;
  for (let ir = 0; ir < totalRings; ir++) {
    for (let iseg = 0; iseg < rSegs; iseg++) {
      const a = baseIdx + ir * stride + iseg;
      const b = baseIdx + (ir + 1) * stride + iseg;
      const c = baseIdx + (ir + 1) * stride + (iseg + 1);
      const d = baseIdx + ir * stride + (iseg + 1);
      acc.indices.push(a, b, d);
      acc.indices.push(b, c, d);
    }
  }
}

interface SoftBoughParams {
  length: number;
  width: number;
  thickness: number;
  droop: number;
  yaw: number;
  pitch: number;
  origin: THREE.Vector3;
  uSteps: number;
  rSegs: number;
  colorMid: THREE.Color;
  colorTip: THREE.Color;
  colorUnder: THREE.Color;
}

/**
 * Appends a plump, feathery 3D outer pine sprig nested gently on top of a tier skirt
 * to give unmistakable 3D sculpted branch depth when viewed from any 360° angle.
 */
function appendSoftPineSprig(acc: MeshAccumulator, p: SoftBoughParams): void {
  const baseIdx = acc.positions.length / 3;
  const { uSteps, rSegs } = p;

  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.pitch, p.yaw, 0, 'YXZ'));
  const localVec = new THREE.Vector3();
  const normVec = new THREE.Vector3();
  const cTmp = new THREE.Color();

  for (let iu = 0; iu <= uSteps; iu++) {
    const u = iu / uSteps;
    const scallop = 1.0 + 0.14 * Math.sin(u * Math.PI * 4.0) * Math.sin(u * Math.PI);
    const widthEnv =
      u < 0.25
        ? THREE.MathUtils.lerp(0.68, 1.0, Math.sin((u / 0.25) * (Math.PI * 0.5)))
        : Math.pow(Math.max(0.005, 1.0 - (u - 0.25) / 0.75), 0.78);
    const halfW = p.width * 0.5 * widthEnv * scallop;

    const thickEnv = Math.pow(Math.max(0.004, 1.0 - u), 0.72);
    const halfH = Math.max(0.005, p.thickness * 0.5 * thickEnv);

    // Gentle outward-and-downward graceful fir curve (tiny soft flare at end, no harsh upward curl)
    const spineY = -p.droop * Math.pow(u, 1.35);
    const spineZ = u * p.length;
    const sway = u * u;

    for (let ir = 0; ir <= rSegs; ir++) {
      const vFrac = ir / rSegs;
      const phi = vFrac * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const archY = sinP > 0 ? Math.pow(sinP, 0.85) * 1.1 : sinP * 0.65;
      localVec.set(cosP * halfW, spineY + archY * halfH, spineZ);
      localVec.applyQuaternion(q).add(p.origin);

      normVec.set(cosP * 0.65, archY, 0.2 * u).normalize().applyQuaternion(q);

      acc.positions.push(localVec.x, localVec.y, localVec.z);
      acc.normals.push(normVec.x, normVec.y, normVec.z);
      acc.uvs.push(vFrac, u);
      acc.swayWeights.push(sway);

      if (sinP < -0.1) {
        cTmp.copy(p.colorMid).lerp(p.colorUnder, Math.min(1, (-sinP - 0.1) * 0.75));
      } else {
        const tipMix = Math.max(0, sinP) * 0.45 + u * 0.55;
        cTmp.copy(p.colorMid).lerp(p.colorTip, Math.min(1, tipMix * 0.88));
      }
      acc.colors.push(cTmp.r, cTmp.g, cTmp.b);
    }
  }

  const stride = rSegs + 1;
  for (let iu = 0; iu < uSteps; iu++) {
    for (let ir = 0; ir < rSegs; ir++) {
      const a = baseIdx + iu * stride + ir;
      const b = baseIdx + (iu + 1) * stride + ir;
      const c = baseIdx + (iu + 1) * stride + (ir + 1);
      const d = baseIdx + iu * stride + (ir + 1);
      acc.indices.push(a, b, d);
      acc.indices.push(b, c, d);
    }
  }
}

export interface FairyBulbTransform {
  position: [number, number, number];
  scale: number;
  phase: number;
  warmth: number;
}

export interface StorybookTreeBuildResult {
  metrics: TreeMetrics;
  foliageGeometry: THREE.BufferGeometry;
  trunkGeometry: THREE.BufferGeometry;
  garlandWireGeometry: THREE.BufferGeometry | null;
  bulbs: FairyBulbTransform[];
}

function finalizeAccumulator(acc: MeshAccumulator): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(acc.colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uvs, 2));
  geo.setAttribute('aSway', new THREE.Float32BufferAttribute(acc.swayWeights, 1));
  geo.setIndex(acc.indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the cute dark espresso trunk anchored cleanly into the snow hill.
 */
function buildTrunkGeometry(metrics: TreeMetrics, trunkColorHex: string): THREE.BufferGeometry {
  const hSegs = 12;
  const rSegs = 14;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const baseColor = new THREE.Color(trunkColorHex);
  const darkRoot = baseColor.clone().multiplyScalar(0.74);
  const tmpColor = new THREE.Color();

  const totalH = metrics.trunkTopY - metrics.trunkBottomY;

  for (let ih = 0; ih <= hSegs; ih++) {
    const t = ih / hSegs;
    const y = metrics.trunkBottomY + t * totalH;
    const flare = t < 0.25 ? 1.0 + Math.pow(1 - t / 0.25, 2) * 0.22 : 1.0;
    const radius = THREE.MathUtils.lerp(0.118, 0.068, t) * flare;

    for (let ir = 0; ir <= rSegs; ir++) {
      const v = ir / rSegs;
      const theta = v * Math.PI * 2;
      const barkRib = 1.0 + 0.04 * Math.cos(theta * 5 + t * 2.0);
      const r = radius * barkRib;
      positions.push(Math.sin(theta) * r, y, Math.cos(theta) * r);
      uvs.push(v * 2.0, t * 2.0);

      const shade = t < 0.16 ? THREE.MathUtils.lerp(0.78, 1.0, t / 0.16) : t > 0.4 ? 0.78 : 1.0;
      tmpColor.copy(baseColor).lerp(darkRoot, 1 - shade);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = rSegs + 1;
  for (let ih = 0; ih < hSegs; ih++) {
    for (let ir = 0; ir < rSegs; ir++) {
      const a = ih * stride + ir;
      const b = (ih + 1) * stride + ir;
      const c = (ih + 1) * stride + (ir + 1);
      const d = ih * stride + (ir + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the 3D plush layered pine tree, trunk, delicate draped fairy garland, and bulb coordinates.
 */
export function buildStorybookTreeData(
  config: Pick<
    Card50SyncedConfig,
    | 'treeHeight'
    | 'treeWidth'
    | 'tierCount'
    | 'foliageColor'
    | 'foliageHighlightColor'
    | 'trunkColor'
    | 'garlandEnabled'
    | 'garlandTurns'
    | 'bulbCount'
    | 'seed'
  >,
  qualityMultiplier = 1.0
): StorybookTreeBuildResult {
  const rng = createSeededRng(config.seed);
  const metrics = computeTreeMetrics(config);

  const colMid = new THREE.Color(config.foliageColor);
  const colTip = new THREE.Color(config.foliageHighlightColor);
  const colUnder = colMid.clone().multiplyScalar(0.72);

  const acc = createAccumulator();
  const totalTiers = config.tierCount;
  const hSegs = qualityMultiplier < 0.7 ? 6 : 8;
  const rSegs = qualityMultiplier < 0.7 ? 32 : 48;

  // Build cascading overlapping plush scalloped pine tiers from bottom up to the slender crown spire
  for (let tierIdx = 0; tierIdx < totalTiers; tierIdx++) {
    const tierFrac = tierIdx / Math.max(1, totalTiers - 1); // 0 bottom -> 1 top
    const tBottom = THREE.MathUtils.lerp(0.0, 0.82, Math.pow(tierFrac, 0.94));
    const tApex = Math.min(1.0, tBottom + THREE.MathUtils.lerp(0.32, 0.20, tierFrac));

    const yBottom = metrics.foliageBaseY + tBottom * metrics.foliageHeight;
    const yApex = metrics.foliageBaseY + tApex * metrics.foliageHeight;
    const envR = evaluateSpruceEnvelope(tBottom, metrics.treeWidth);

    const lobeCount = Math.max(6, Math.round(THREE.MathUtils.lerp(11, 6, tierFrac)));
    const lobePhase = tierIdx * 2.39996 + rng() * 0.5;
    const lobeReachJitter: number[] = [];
    const lobePitchJitter: number[] = [];
    for (let l = 0; l < lobeCount; l++) {
      lobeReachJitter.push(0.91 + rng() * 0.18);
      lobePitchJitter.push((rng() - 0.5) * 0.055);
    }

    appendPineTierCanopy(acc, {
      yBottom,
      yApex,
      outerRadius: envR * 0.94,
      lobeCount,
      lobePhase,
      lobeDepth: THREE.MathUtils.lerp(0.24, 0.18, tierFrac),
      skirtDroop: envR * (tierIdx === 0 ? 0.042 : 0.062),
      lobeReachJitter,
      lobePitchJitter,
      hSegs,
      rSegs,
      colorUnder: colUnder,
      colorMid: colMid.clone().multiplyScalar(0.95 + rng() * 0.09),
      colorTip: colTip,
    });

    // Add soft feathered sculpted sprigs radiating cleanly between canopy lobes for rich 3D depth
    const sprigCount = Math.max(5, Math.round(THREE.MathUtils.lerp(10, 5, tierFrac)));
    for (let si = 0; si < sprigCount; si++) {
      const az = lobePhase + (si / sprigCount) * Math.PI * 2 + (rng() - 0.5) * 0.14;
      const sprigLen = envR * (0.52 + rng() * 0.14);
      const startR = envR * 0.42;
      appendSoftPineSprig(acc, {
        length: sprigLen,
        width: Math.max(0.14, sprigLen * 0.72),
        thickness: Math.max(0.06, sprigLen * 0.24),
        droop: sprigLen * 0.09,
        yaw: az,
        pitch: 0.24 + (rng() - 0.5) * 0.06,
        origin: new THREE.Vector3(
          Math.sin(az) * startR,
          THREE.MathUtils.lerp(yBottom, yApex, 0.36) + (rng() - 0.5) * 0.03,
          Math.cos(az) * startR
        ),
        uSteps: qualityMultiplier < 0.7 ? 5 : 7,
        rSegs: qualityMultiplier < 0.7 ? 6 : 8,
        colorMid: colMid.clone().multiplyScalar(0.96 + rng() * 0.08),
        colorTip: colTip,
        colorUnder: colUnder,
      });
    }
  }

  // Slender pointed top spire directly under the star
  appendPineTierCanopy(acc, {
    yBottom: metrics.foliageBaseY + 0.83 * metrics.foliageHeight,
    yApex: metrics.treeTipY + 0.02,
    outerRadius: metrics.treeWidth * 0.17,
    lobeCount: 5,
    lobePhase: 0.4,
    lobeDepth: 0.18,
    skirtDroop: 0.02,
    lobeReachJitter: [0.95, 1.05, 0.92, 1.04, 0.98],
    lobePitchJitter: [0, 0.01, -0.01, 0.01, 0],
    hSegs: 6,
    rSegs: 24,
    colorUnder: colUnder,
    colorMid: colMid,
    colorTip: colTip,
  });

  const foliageGeometry = finalizeAccumulator(acc);
  const trunkGeometry = buildTrunkGeometry(metrics, config.trunkColor);

  // Delicate 3D catenary-draped fairy string garland nestled snugly across the pine boughs
  let garlandWireGeometry: THREE.BufferGeometry | null = null;
  const bulbs: FairyBulbTransform[] = [];

  if (config.garlandEnabled) {
    const turns = config.garlandTurns;
    const swagNodesTotal = Math.max(6, Math.round(turns * 2.2));
    const sampleCount = 190;
    const points: THREE.Vector3[] = [];

    const tStart = 0.79;
    const tEnd = 0.12;
    const startAngle = -Math.PI * 0.68;

    for (let i = 0; i <= sampleCount; i++) {
      const s = i / sampleCount;
      const baseT = THREE.MathUtils.lerp(tStart, tEnd, s);
      const theta = startAngle + s * turns * Math.PI * 2;

      const swagPhase = (s * swagNodesTotal) % 1;
      const catenary = 4.0 * swagPhase * (1.0 - swagPhase);
      const sagAmp = THREE.MathUtils.lerp(0.018, 0.044, s);
      const tCurved = Math.max(0.06, baseT - catenary * sagAmp);

      const y = metrics.foliageBaseY + tCurved * metrics.foliageHeight;

      // Hug snugly across the outer bough surface without clipping inside canopy ridges
      const envR = evaluateSpruceEnvelope(tCurved, metrics.treeWidth);
      const r = envR * 0.96 + 0.044 + catenary * 0.022;

      points.push(new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r));
    }

    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.45);
    const tubeSegs = qualityMultiplier < 0.7 ? 130 : 210;
    garlandWireGeometry = new THREE.TubeGeometry(curve, tubeSegs, 0.0068, 5, false);

    const totalBulbs = Math.max(12, config.bulbCount);
    for (let bi = 0; bi < totalBulbs; bi++) {
      const u = (bi + 0.38) / totalBulbs;
      const pt = curve.getPointAt(Math.min(0.992, Math.max(0.008, u)));
      const radialLen = Math.hypot(pt.x, pt.z) || 1;
      const bx = pt.x + (pt.x / radialLen) * 0.012;
      const by = pt.y - 0.010;
      const bz = pt.z + (pt.z / radialLen) * 0.012;

      bulbs.push({
        position: [bx, by, bz],
        scale: 0.82 + rng() * 0.36,
        phase: rng() * Math.PI * 2,
        warmth: 0.8 + rng() * 0.35,
      });
    }
  }

  return {
    metrics,
    foliageGeometry,
    trunkGeometry,
    garlandWireGeometry,
    bulbs,
  };
}

/**
 * Creates a plump, softly beveled 3D 5-pointed storybook star pointing straight up (+Y).
 */
export function createStorybookStarGeometry(): THREE.BufferGeometry {
  const numTips = 5;
  const rOuter = 0.225;
  const rInner = 0.106;
  const centerDepth = 0.115;
  const rimDepth = 0.024;
  const subStepsPerEdge = 6;

  const rawPts: THREE.Vector2[] = [];
  for (let i = 0; i < numTips * 2; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / numTips;
    const r = i % 2 === 0 ? rOuter : rInner;
    rawPts.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }

  const contour: THREE.Vector2[] = [];
  const totalRaw = rawPts.length;
  for (let i = 0; i < totalRaw; i++) {
    const prev = rawPts[(i - 1 + totalRaw) % totalRaw];
    const curr = rawPts[i];
    const next = rawPts[(i + 1) % totalRaw];

    const pIn = curr.clone().lerp(prev, 0.16);
    const pOut = curr.clone().lerp(next, 0.16);

    for (let s = 0; s < subStepsPerEdge; s++) {
      const t = s / subStepsPerEdge;
      const omt = 1 - t;
      const x = omt * omt * pIn.x + 2 * omt * t * curr.x + t * t * pOut.x;
      const y = omt * omt * pIn.y + 2 * omt * t * curr.y + t * t * pOut.y;
      contour.push(new THREE.Vector2(x, y));
    }
  }

  const N = contour.length;
  const rings = 4;
  const positions: number[] = [];
  const indices: number[] = [];

  const frontCenterIdx = 0;
  positions.push(0, 0, centerDepth);

  for (let rIdx = 1; rIdx <= rings; rIdx++) {
    const frac = rIdx / rings;
    const z = THREE.MathUtils.lerp(centerDepth, rimDepth, Math.pow(frac, 1.45));
    for (let i = 0; i < N; i++) {
      positions.push(contour[i].x * frac, contour[i].y * frac, z);
    }
  }

  const backCenterIdx = positions.length / 3;
  positions.push(0, 0, -centerDepth);

  for (let rIdx = 1; rIdx <= rings; rIdx++) {
    const frac = rIdx / rings;
    const z = -THREE.MathUtils.lerp(centerDepth, rimDepth, Math.pow(frac, 1.45));
    for (let i = 0; i < N; i++) {
      positions.push(contour[i].x * frac, contour[i].y * frac, z);
    }
  }

  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    indices.push(frontCenterIdx, 1 + i, 1 + next);
  }
  for (let rIdx = 1; rIdx < rings; rIdx++) {
    const rowA = 1 + (rIdx - 1) * N;
    const rowB = 1 + rIdx * N;
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      indices.push(rowA + i, rowB + i, rowB + next);
      indices.push(rowA + i, rowB + next, rowA + next);
    }
  }

  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    indices.push(backCenterIdx, backCenterIdx + 1 + next, backCenterIdx + 1 + i);
  }
  for (let rIdx = 1; rIdx < rings; rIdx++) {
    const rowA = backCenterIdx + 1 + (rIdx - 1) * N;
    const rowB = backCenterIdx + 1 + rIdx * N;
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      indices.push(rowA + i, rowB + next, rowB + i);
      indices.push(rowA + i, rowA + next, rowB + next);
    }
  }

  const frontOuterStart = 1 + (rings - 1) * N;
  const backOuterStart = backCenterIdx + 1 + (rings - 1) * N;
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const f0 = frontOuterStart + i;
    const f1 = frontOuterStart + next;
    const b0 = backOuterStart + i;
    const b1 = backOuterStart + next;
    indices.push(f0, b0, b1);
    indices.push(f0, b1, f1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a subtle matte gouache/watercolor canvas micro-texture for foliage & snow.
 */
export function createGouacheMicroTexture(seed = 50): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const rng = createSeededRng(seed + 77);
    ctx.fillStyle = '#f6f6f6';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = 4 + rng() * 14;
      const h = 3 + rng() * 10;
      const shade = Math.round(228 + rng() * 27);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.05 + rng() * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.5, h * 0.5, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a soft radial glow texture for the topper star aura.
 */
export function createSoftGlowTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba = 'rgba(255, 240, 170, 0)'
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0.0, innerRgba);
    grad.addColorStop(0.32, midRgba);
    grad.addColorStop(0.68, outerRgba);
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
