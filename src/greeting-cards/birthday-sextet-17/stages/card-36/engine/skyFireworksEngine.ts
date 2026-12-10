import { createSeededRandom } from '../../../runtime';
import type { Card36FireworkPalette as FireworkPalette } from '../../../config';

export interface PaletteSpec {
  cometCore: string;
  cometInner: string;
  cometOuter: string;
  fireworkColors: string[];
  nebulaA: string;
  nebulaB: string;
}

const PALETTES: Record<FireworkPalette, PaletteSpec> = {
  'rose-gold': {
    cometCore: '#fffdf7',
    cometInner: '#ffd796',
    cometOuter: '#ff89b0',
    fireworkColors: ['#fff6dc', '#ffd27d', '#ff94b8', '#ff6999', '#ffc3a0', '#ffffff'],
    nebulaA: 'rgba(130, 56, 98, 0.18)',
    nebulaB: 'rgba(62, 74, 148, 0.15)',
  },
  'champagne-gold': {
    cometCore: '#ffffff',
    cometInner: '#ffe89e',
    cometOuter: '#f2a43d',
    fireworkColors: ['#ffffff', '#fff2ba', '#ffd257', '#ffaa3b', '#f8d89c', '#ffe3b8'],
    nebulaA: 'rgba(148, 102, 46, 0.16)',
    nebulaB: 'rgba(46, 62, 128, 0.15)',
  },
  'sakura-aurora': {
    cometCore: '#fff9fd',
    cometInner: '#ffb6da',
    cometOuter: '#b487ff',
    fireworkColors: ['#fff4fa', '#ff9ec8', '#ff6ca8', '#c692ff', '#9be7ff', '#ffd6eb'],
    nebulaA: 'rgba(138, 62, 148, 0.2)',
    nebulaB: 'rgba(54, 114, 168, 0.16)',
  },
  'celestial-prism': {
    cometCore: '#ffffff',
    cometInner: '#b5f0ff',
    cometOuter: '#ff90d4',
    fireworkColors: ['#ffffff', '#ffd66b', '#ff85b3', '#7ce2ff', '#b599ff', '#98ffc8'],
    nebulaA: 'rgba(72, 92, 168, 0.2)',
    nebulaB: 'rgba(148, 66, 124, 0.16)',
  },
};

export function getPaletteSpec(palette: FireworkPalette): PaletteSpec {
  return PALETTES[palette] ?? PALETTES['rose-gold'];
}

interface StarItem {
  xFrac: number;
  yFrac: number;
  radius: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
  hasFlare: boolean;
}

interface AmbientMote {
  xFrac: number;
  yFrac: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  twinkle: boolean;
  isStarGlitter: boolean;
  canSubBurst: boolean;
  hasSubBursted: boolean;
  trail: Array<{ x: number; y: number }>;
  maxTrail: number;
}

interface ShockwaveHalo {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  thickness: number;
}

interface CoreBloom {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  innerColor: string;
  outerColor: string;
}

interface MiniRocket {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
  color: string;
  scale: number;
  exploded: boolean;
}

interface BackgroundMeteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface SkySimulationState {
  width: number;
  height: number;
  stars: StarItem[];
  ambientMotes: AmbientMote[];
  cometTrail: TrailPoint[];
  sparks: SparkParticle[];
  shockwaves: ShockwaveHalo[];
  coreBlooms: CoreBloom[];
  miniRockets: MiniRocket[];
  meteors: BackgroundMeteor[];
  flashAlpha: number;
  cometX: number;
  cometY: number;
  cometAngle: number;
  cometVisible: boolean;
  meteorCooldown: number;
  rng: () => number;
}

export function createSkySimulation(
  width: number,
  height: number,
  starDensity: number,
  quality: 'low' | 'medium' | 'high'
): SkySimulationState {
  const rng = createSeededRandom(36082026);
  const qualityMult = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1.0;
  const starCount = Math.round(145 * starDensity * qualityMult);
  const starColors = ['#ffffff', '#fff4df', '#dcecff', '#ffdce9', '#f6e7ff'];

  const stars: StarItem[] = Array.from({ length: starCount }, (_, i) => ({
    xFrac: rng(),
    yFrac: Math.pow(rng(), 1.15) * 0.92,
    radius: 0.55 + Math.pow(rng(), 2.2) * 1.9,
    twinkleSpeed: 1.2 + rng() * 3.0,
    phase: rng() * Math.PI * 2,
    color: starColors[i % starColors.length],
    hasFlare: i % 11 === 0,
  }));

  const moteCount = Math.round(28 * qualityMult);
  const ambientMotes: AmbientMote[] = Array.from({ length: moteCount }, () => ({
    xFrac: rng(),
    yFrac: rng(),
    vx: (rng() - 0.5) * 0.012,
    vy: -0.008 - rng() * 0.014,
    radius: 1.2 + rng() * 2.4,
    alpha: 0.16 + rng() * 0.35,
    phase: rng() * Math.PI * 2,
  }));

  return {
    width,
    height,
    stars,
    ambientMotes,
    cometTrail: [],
    sparks: [],
    shockwaves: [],
    coreBlooms: [],
    miniRockets: [],
    meteors: [],
    flashAlpha: 0,
    cometX: width * 0.5,
    cometY: height * 0.5,
    cometAngle: -Math.PI / 2,
    cometVisible: false,
    meteorCooldown: 2.0,
    rng,
  };
}

export function resetDynamicParticles(sim: SkySimulationState): void {
  sim.cometTrail = [];
  sim.sparks = [];
  sim.shockwaves = [];
  sim.coreBlooms = [];
  sim.miniRockets = [];
  sim.meteors = [];
  sim.flashAlpha = 0;
  sim.cometVisible = false;
  sim.meteorCooldown = 1.8;
}

export function spawnSelectionSparkle(
  sim: SkySimulationState,
  cx: number,
  cy: number,
  palette: PaletteSpec,
  inward: boolean,
  count = 4
): void {
  for (let i = 0; i < count; i++) {
    const angle = sim.rng() * Math.PI * 2;
    const dist = inward ? 44 + sim.rng() * 58 : 10 + sim.rng() * 24;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    const speed = inward ? 55 + sim.rng() * 65 : 24 + sim.rng() * 50;
    const dir = inward ? angle + Math.PI + (sim.rng() - 0.5) * 0.55 : angle;
    sim.sparks.push({
      x,
      y,
      vx: Math.cos(dir) * speed,
      vy: Math.sin(dir) * speed,
      drag: 0.96,
      gravity: inward ? 0 : 12,
      life: 0,
      maxLife: inward ? 0.42 + sim.rng() * 0.25 : 0.65 + sim.rng() * 0.4,
      size: 1.1 + sim.rng() * 1.4,
      color: palette.fireworkColors[Math.floor(sim.rng() * palette.fireworkColors.length)],
      twinkle: true,
      isStarGlitter: i % 2 === 0,
      canSubBurst: false,
      hasSubBursted: false,
      trail: [{ x, y }],
      maxTrail: 7,
    });
  }
}

export function evaluateCometPosition(
  startX: number,
  startY: number,
  apexX: number,
  apexY: number,
  width: number,
  t: number
): { x: number; y: number; angle: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const eased =
    clamped < 0.5
      ? 2 * clamped * clamped
      : 1 - Math.pow(-2 * clamped + 2, 2.2) / 2;

  const sideBias = startX < width * 0.5 ? -width * 0.16 : width * 0.16;
  const ctrl1X = startX + sideBias;
  const ctrl1Y = startY - (startY - apexY) * 0.28;
  const ctrl2X = apexX - sideBias * 0.55;
  const ctrl2Y = apexY + (startY - apexY) * 0.14;

  const evalCubic = (u: number) => {
    const inv = 1 - u;
    const x =
      inv * inv * inv * startX +
      3 * inv * inv * u * ctrl1X +
      3 * inv * u * u * ctrl2X +
      u * u * u * apexX;
    const y =
      inv * inv * inv * startY +
      3 * inv * inv * u * ctrl1Y +
      3 * inv * u * u * ctrl2Y +
      u * u * u * apexY;
    return { x, y };
  };

  const pos = evalCubic(eased);
  const ahead = evalCubic(Math.min(1, eased + 0.015));
  const angle = Math.atan2(ahead.y - pos.y, ahead.x - pos.x);
  return { x: pos.x, y: pos.y, angle };
}

export function spawnFireworkExplosion(
  sim: SkySimulationState,
  x: number,
  y: number,
  palette: PaletteSpec,
  intensity: number,
  quality: 'low' | 'medium' | 'high',
  scale = 1.0,
  isPrimary = true
): void {
  const qualityMult = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1.0;
  const baseCount = isPrimary ? 150 : 88;
  const count = Math.max(32, Math.round(baseCount * intensity * qualityMult * scale));
  const minDim = Math.min(sim.width, sim.height);
  const radiusScale = Math.max(0.75, Math.min(1.55, minDim / 480)) * scale;

  sim.flashAlpha = Math.max(sim.flashAlpha, isPrimary ? 0.45 : 0.22);

  // Soft glowing core nebula bloom at detonation center
  sim.coreBlooms.push({
    x,
    y,
    life: 0,
    maxLife: isPrimary ? 0.85 : 0.6,
    maxRadius: (isPrimary ? 155 : 105) * radiusScale,
    innerColor: palette.cometInner,
    outerColor: palette.cometOuter,
  });

  // Soft radial light wave halos (blurred atmospheric shockwave, no hard wireframe edge)
  sim.shockwaves.push({
    x,
    y,
    radius: 6,
    maxRadius: (isPrimary ? 200 : 125) * radiusScale,
    life: 0,
    maxLife: isPrimary ? 0.72 : 0.56,
    color: palette.cometInner,
    thickness: isPrimary ? 26 : 18,
  });

  if (isPrimary) {
    sim.shockwaves.push({
      x,
      y,
      radius: 4,
      maxRadius: 270 * radiusScale,
      life: 0,
      maxLife: 0.96,
      color: palette.cometOuter,
      thickness: 34,
    });
  }

  // Main 3D-projected spherical chrysanthemum & golden-willow streaks
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2 + (sim.rng() - 0.5) * 0.25;
    const zProj = sim.rng() * 2 - 1;
    const xyScale = Math.sqrt(Math.max(0.1, 1 - zProj * zProj));
    const speedBase = (180 + sim.rng() * 210) * radiusScale * (0.78 + 0.34 * intensity);
    const vx = Math.cos(theta) * xyScale * speedBase;
    const vy = Math.sin(theta) * xyScale * speedBase;
    const depthBoost = 0.78 + (zProj + 1) * 0.22;

    const color = palette.fireworkColors[Math.floor(sim.rng() * palette.fireworkColors.length)];
    const isWillow = i % 3 === 0;
    const canSubBurst = isPrimary && !isWillow && i % 5 === 0 && sim.rng() < 0.78;

    sim.sparks.push({
      x,
      y,
      vx,
      vy,
      drag: isWillow ? 0.956 : 0.964,
      gravity: isWillow ? 68 : 94,
      life: 0,
      maxLife: (isWillow ? 1.95 : 1.32) + sim.rng() * 0.75,
      size: (isWillow ? 1.8 : 1.45 + sim.rng() * 1.1) * depthBoost,
      color,
      twinkle: isWillow || sim.rng() < 0.65,
      isStarGlitter: i % 7 === 0,
      canSubBurst,
      hasSubBursted: false,
      trail: [{ x, y }],
      maxTrail: isWillow ? 18 : 14,
    });
  }

  // Inner bright floral crown ring
  const innerCount = Math.max(16, Math.round((isPrimary ? 38 : 20) * qualityMult));
  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 + sim.rng() * 0.1;
    const spd = (88 + sim.rng() * 48) * radiusScale;
    sim.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      drag: 0.946,
      gravity: 44,
      life: 0,
      maxLife: 0.92 + sim.rng() * 0.35,
      size: 1.7,
      color: i % 2 === 0 ? palette.cometCore : palette.cometInner,
      twinkle: true,
      isStarGlitter: true,
      canSubBurst: false,
      hasSubBursted: false,
      trail: [{ x, y }],
      maxTrail: 11,
    });
  }
}

export function launchSecondaryMiniRocket(
  sim: SkySimulationState,
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  color: string,
  scale = 0.78
): void {
  sim.miniRockets.push({
    startX,
    startY,
    targetX,
    targetY,
    progress: 0,
    duration: 0.42,
    color,
    scale,
    exploded: false,
  });
}

export function stepSkySimulation(
  sim: SkySimulationState,
  dt: number,
  params: {
    phase: 'choosing' | 'selecting' | 'morphing' | 'comet' | 'fireworks' | 'revealed';
    cometStartX: number;
    cometStartY: number;
    cometApexX: number;
    cometApexY: number;
    cometProgress: number;
    palette: PaletteSpec;
    fireworkIntensity: number;
    quality: 'low' | 'medium' | 'high';
    reducedMotion: boolean;
  }
): void {
  const {
    phase,
    cometStartX,
    cometStartY,
    cometApexX,
    cometApexY,
    cometProgress,
    palette,
    fireworkIntensity,
    quality,
    reducedMotion,
  } = params;

  for (const mote of sim.ambientMotes) {
    mote.xFrac = (mote.xFrac + mote.vx * dt + 1) % 1;
    mote.yFrac = (mote.yFrac + mote.vy * dt + 1) % 1;
  }

  if (sim.flashAlpha > 0) {
    sim.flashAlpha = Math.max(0, sim.flashAlpha - dt * 1.4);
  }

  for (let i = sim.coreBlooms.length - 1; i >= 0; i--) {
    const b = sim.coreBlooms[i];
    b.life += dt;
    if (b.life >= b.maxLife) sim.coreBlooms.splice(i, 1);
  }

  for (let i = sim.cometTrail.length - 1; i >= 0; i--) {
    sim.cometTrail[i].age += dt;
    if (sim.cometTrail[i].age > 0.65) {
      sim.cometTrail.splice(i, 1);
    }
  }

  if (phase === 'comet') {
    const pos = evaluateCometPosition(
      cometStartX,
      cometStartY,
      cometApexX,
      cometApexY,
      sim.width,
      cometProgress
    );
    sim.cometX = pos.x;
    sim.cometY = pos.y;
    sim.cometAngle = pos.angle;
    sim.cometVisible = true;
    sim.cometTrail.push({ x: pos.x, y: pos.y, age: 0 });

    if (!reducedMotion) {
      const emitCount = quality === 'low' ? 2 : quality === 'medium' ? 3 : 4;
      const backAngle = pos.angle + Math.PI;
      for (let i = 0; i < emitCount; i++) {
        const spread = (sim.rng() - 0.5) * 0.72;
        const spd = 34 + sim.rng() * 92;
        const perp = (sim.rng() - 0.5) * 5;
        const px = pos.x + Math.cos(pos.angle + Math.PI * 0.5) * perp;
        const py = pos.y + Math.sin(pos.angle + Math.PI * 0.5) * perp;
        sim.sparks.push({
          x: px,
          y: py,
          vx: Math.cos(backAngle + spread) * spd,
          vy: Math.sin(backAngle + spread) * spd,
          drag: 0.955,
          gravity: 22,
          life: 0,
          maxLife: 0.42 + sim.rng() * 0.48,
          size: 0.9 + sim.rng() * 1.4,
          color:
            sim.rng() < 0.35
              ? palette.cometCore
              : palette.fireworkColors[Math.floor(sim.rng() * palette.fireworkColors.length)],
          twinkle: true,
          isStarGlitter: i === 0 && sim.rng() < 0.4,
          canSubBurst: false,
          hasSubBursted: false,
          trail: [{ x: px, y: py }],
          maxTrail: 7,
        });
      }
    }
  } else {
    sim.cometVisible = false;
  }

  for (let i = sim.miniRockets.length - 1; i >= 0; i--) {
    const r = sim.miniRockets[i];
    r.progress += dt / r.duration;
    const u = Math.min(1, r.progress);
    const eased = 1 - Math.pow(1 - u, 2);
    const rx = r.startX + (r.targetX - r.startX) * eased;
    const ry = r.startY + (r.targetY - r.startY) * eased;

    if (!reducedMotion && u < 1) {
      sim.sparks.push({
        x: rx,
        y: ry,
        vx: (sim.rng() - 0.5) * 22,
        vy: 38 + sim.rng() * 44,
        drag: 0.95,
        gravity: 30,
        life: 0,
        maxLife: 0.32,
        size: 1.25,
        color: r.color,
        twinkle: false,
        isStarGlitter: false,
        canSubBurst: false,
        hasSubBursted: false,
        trail: [{ x: rx, y: ry }],
        maxTrail: 6,
      });
    }

    if (r.progress >= 1 && !r.exploded) {
      r.exploded = true;
      spawnFireworkExplosion(
        sim,
        r.targetX,
        r.targetY,
        palette,
        fireworkIntensity,
        quality,
        r.scale,
        false
      );
      sim.miniRockets.splice(i, 1);
    }
  }

  for (let i = sim.shockwaves.length - 1; i >= 0; i--) {
    const sw = sim.shockwaves[i];
    sw.life += dt;
    const t = Math.min(1, sw.life / sw.maxLife);
    const eased = 1 - Math.pow(1 - t, 3);
    sw.radius = sw.maxRadius * eased;
    if (sw.life >= sw.maxLife) {
      sim.shockwaves.splice(i, 1);
    }
  }

  const dragFactorScale = dt * 60;
  for (let i = sim.sparks.length - 1; i >= 0; i--) {
    const p = sim.sparks[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      sim.sparks.splice(i, 1);
      continue;
    }

    const dragPow = Math.pow(p.drag, dragFactorScale);
    p.vx *= dragPow;
    p.vy = p.vy * dragPow + p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > p.maxTrail) {
      p.trail.shift();
    }

    if (p.canSubBurst && !p.hasSubBursted && p.life / p.maxLife >= 0.68) {
      p.hasSubBursted = true;
      const subCount = quality === 'low' ? 5 : 8;
      for (let j = 0; j < subCount; j++) {
        const ang = (j / subCount) * Math.PI * 2 + sim.rng() * 0.35;
        const spd = 28 + sim.rng() * 38;
        sim.sparks.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          drag: 0.94,
          gravity: 48,
          life: 0,
          maxLife: 0.48 + sim.rng() * 0.25,
          size: 1.15,
          color: j % 2 === 0 ? '#ffffff' : p.color,
          twinkle: true,
          isStarGlitter: j % 3 === 0,
          canSubBurst: false,
          hasSubBursted: true,
          trail: [{ x: p.x, y: p.y }],
          maxTrail: 6,
        });
      }
    }
  }

  if (phase === 'revealed' && !reducedMotion) {
    sim.meteorCooldown -= dt;
    if (sim.meteorCooldown <= 0) {
      sim.meteorCooldown = 3.0 + sim.rng() * 3.2;
      const startX = sim.width * (0.15 + sim.rng() * 0.7);
      const startY = sim.height * (0.06 + sim.rng() * 0.22);
      const dir = startX < sim.width * 0.5 ? 1 : -1;
      sim.meteors.push({
        x: startX,
        y: startY,
        vx: dir * (260 + sim.rng() * 140),
        vy: 110 + sim.rng() * 75,
        life: 0,
        maxLife: 0.65,
      });
    }
  }

  for (let i = sim.meteors.length - 1; i >= 0; i--) {
    const m = sim.meteors[i];
    m.life += dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (m.life >= m.maxLife) {
      sim.meteors.splice(i, 1);
    }
  }

  const maxParticles = quality === 'low' ? 480 : 1100;
  if (sim.sparks.length > maxParticles) {
    sim.sparks.splice(0, sim.sparks.length - maxParticles);
  }
}

export function renderSkySimulation(
  ctx: CanvasRenderingContext2D,
  sim: SkySimulationState,
  params: {
    timeSec: number;
    nightMix: number;
    roomBgColor: string;
    nightSkyColor: string;
    palette: PaletteSpec;
    spotlightPos: { x: number; y: number } | null;
    spotlightAlpha: number;
    reducedMotion: boolean;
  }
): void {
  const { width, height } = sim;
  const {
    timeSec,
    nightMix,
    roomBgColor,
    nightSkyColor,
    palette,
    spotlightPos,
    spotlightAlpha,
    reducedMotion,
  } = params;

  ctx.clearRect(0, 0, width, height);

  // 1. Base backdrop
  ctx.fillStyle = roomBgColor;
  ctx.fillRect(0, 0, width, height);

  const roomGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    0,
    width * 0.5,
    height * 0.44,
    Math.max(width, height) * 0.72
  );
  roomGrad.addColorStop(0, 'rgba(96, 40, 58, 0.42)');
  roomGrad.addColorStop(0.58, 'rgba(42, 16, 26, 0.2)');
  roomGrad.addColorStop(1, 'rgba(8, 2, 5, 0.65)');
  ctx.fillStyle = roomGrad;
  ctx.fillRect(0, 0, width, height);

  if (nightMix > 0.005) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, nightMix);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, nightSkyColor);
    skyGrad.addColorStop(0.62, '#0b1026');
    skyGrad.addColorStop(1, '#18112b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'lighter';
    const neb1 = ctx.createRadialGradient(
      width * 0.34,
      height * 0.28,
      0,
      width * 0.34,
      height * 0.28,
      Math.max(width, height) * 0.48
    );
    neb1.addColorStop(0, palette.nebulaA);
    neb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, width, height);

    const neb2 = ctx.createRadialGradient(
      width * 0.72,
      height * 0.42,
      0,
      width * 0.72,
      height * 0.42,
      Math.max(width, height) * 0.45
    );
    neb2.addColorStop(0, palette.nebulaB);
    neb2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, width, height);

    for (const s of sim.stars) {
      const sx = s.xFrac * width;
      const sy = s.yFrac * height;
      const twinkle = reducedMotion
        ? 0.75
        : 0.45 + 0.55 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
      ctx.globalAlpha = nightMix * twinkle * 0.92;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();

      if (s.hasFlare && twinkle > 0.68) {
        const arm = s.radius * 4.2 * twinkle;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy);
        ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm);
        ctx.lineTo(sx, sy + arm);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 2. Ambient dust motes during choosing
  if (nightMix < 0.95) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of sim.ambientMotes) {
      const mx = m.xFrac * width;
      const my = m.yFrac * height;
      const pulse = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(timeSec * 1.4 + m.phase);
      ctx.globalAlpha = (1 - nightMix * 0.85) * m.alpha * pulse;
      const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.radius * 3.2);
      mg.addColorStop(0, 'rgba(255, 224, 186, 0.9)');
      mg.addColorStop(1, 'rgba(255, 180, 150, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, m.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Selection spotlight glow
  if (spotlightPos && spotlightAlpha > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = spotlightAlpha;
    const rad = Math.min(width, height) * 0.36;
    const sg = ctx.createRadialGradient(
      spotlightPos.x,
      spotlightPos.y,
      0,
      spotlightPos.x,
      spotlightPos.y,
      rad
    );
    sg.addColorStop(0, 'rgba(255, 248, 224, 0.82)');
    sg.addColorStop(0.28, 'rgba(255, 210, 150, 0.42)');
    sg.addColorStop(0.65, 'rgba(255, 145, 180, 0.14)');
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(spotlightPos.x, spotlightPos.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Background shooting stars
  if (sim.meteors.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of sim.meteors) {
      const progress = m.life / m.maxLife;
      const alpha = Math.sin(progress * Math.PI) * 0.75;
      const tailLen = 46;
      const mag = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / mag) * tailLen;
      const ty = m.y - (m.vy / mag) * tailLen;

      const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(1, 'rgba(180, 210, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Sleek tapered luminous Comet Wake (soft translucent ion + gold plasma ribbons)
  if (sim.cometTrail.length > 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 1; i < sim.cometTrail.length; i++) {
      const prev = sim.cometTrail[i - 1];
      const curr = sim.cometTrail[i];
      const freshness = Math.max(0, 1 - curr.age / 0.65);
      if (freshness <= 0.01) continue;
      const taper = Math.pow(freshness, 1.8);

      // Soft outer ion haze
      ctx.strokeStyle = palette.cometOuter;
      ctx.globalAlpha = taper * 0.22;
      ctx.lineWidth = 14 * taper;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();

      // Sleek gold inner ribbon
      ctx.strokeStyle = palette.cometInner;
      ctx.globalAlpha = taper * 0.46;
      ctx.lineWidth = 4.6 * taper;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();

      // Delicate bright core filament
      ctx.strokeStyle = palette.cometCore;
      ctx.globalAlpha = taper * 0.72;
      ctx.lineWidth = 1.6 * taper;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Blazing Comet Head + 8-point diffraction star flare
  if (sim.cometVisible) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cx = sim.cometX;
    const cy = sim.cometY;

    const corona = ctx.createRadialGradient(cx, cy, 0, cx, cy, 48);
    corona.addColorStop(0, '#ffffff');
    corona.addColorStop(0.14, palette.cometInner);
    corona.addColorStop(0.4, palette.cometOuter);
    corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.rotate(timeSec * 1.9);
    const spikeLen = 30 + Math.sin(timeSec * 14) * 3.5;

    const drawSpike = (len: number, widthPx: number, alpha: number) => {
      const grad = ctx.createLinearGradient(-len, 0, len, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = widthPx;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
    };

    drawSpike(spikeLen, 2.0, 0.95);
    ctx.rotate(Math.PI / 2);
    drawSpike(spikeLen, 2.0, 0.95);
    ctx.rotate(Math.PI / 4);
    drawSpike(spikeLen * 0.56, 1.1, 0.6);
    ctx.rotate(Math.PI / 2);
    drawSpike(spikeLen * 0.56, 1.1, 0.6);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Detonation Core Blooms
  if (sim.coreBlooms.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of sim.coreBlooms) {
      const u = b.life / b.maxLife;
      const alpha = Math.pow(Math.max(0, 1 - u), 1.7) * 0.72;
      const r = b.maxRadius * (0.28 + 0.72 * Math.pow(u, 0.45));
      const bg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.25, b.innerColor);
      bg.addColorStop(0.6, b.outerColor);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. Soft Radial Atmospheric Shockwave Halos (feathered ring glow, no hard wireframe line)
  if (sim.shockwaves.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sw of sim.shockwaves) {
      const t = sw.life / sw.maxLife;
      const alpha = Math.pow(Math.max(0, 1 - t), 1.6) * 0.34;
      const innerR = Math.max(0, sw.radius - sw.thickness);
      const outerR = sw.radius + sw.thickness * 0.6;
      const rg = ctx.createRadialGradient(sw.x, sw.y, innerR, sw.x, sw.y, outerR);
      rg.addColorStop(0, 'rgba(0,0,0,0)');
      rg.addColorStop(0.55, sw.color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, outerR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 9. Sleek Per-Segment Tapered Firework Rays & Twinkling Star Glitters
  if (sim.sparks.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const p of sim.sparks) {
      const lifeRatio = p.life / p.maxLife;
      let alpha = Math.max(0, 1 - Math.pow(lifeRatio, 1.6));
      if (p.twinkle && !reducedMotion) {
        const flicker = 0.52 + 0.48 * Math.sin(p.life * 28 + p.x * 0.13);
        alpha *= flicker;
      }
      if (alpha <= 0.015) continue;

      const tLen = p.trail.length;
      if (tLen >= 2) {
        ctx.strokeStyle = p.color;
        for (let k = 1; k < tLen; k++) {
          const segProgress = k / (tLen - 1);
          ctx.globalAlpha = alpha * segProgress * 0.85;
          ctx.lineWidth = Math.max(0.45, p.size * segProgress);
          ctx.beginPath();
          ctx.moveTo(p.trail[k - 1].x, p.trail[k - 1].y);
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
          ctx.stroke();
        }
      }

      // Crisp bright spark head
      ctx.fillStyle = lifeRatio < 0.25 ? '#ffffff' : p.color;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Occasional 4-point diamond glitter flash
      if (p.isStarGlitter && !reducedMotion && alpha > 0.35) {
        const arm = p.size * 3.2 * alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = alpha * 0.7;
        ctx.beginPath();
        ctx.moveTo(p.x - arm, p.y);
        ctx.lineTo(p.x + arm, p.y);
        ctx.moveTo(p.x, p.y - arm);
        ctx.lineTo(p.x, p.y + arm);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 10. Brief zenith flash wash
  if (sim.flashAlpha > 0.005) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = sim.flashAlpha;
    const fg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.27,
      0,
      width * 0.5,
      height * 0.27,
      Math.max(width, height) * 0.65
    );
    fg.addColorStop(0, 'rgba(255, 248, 228, 0.95)');
    fg.addColorStop(0.45, 'rgba(255, 195, 210, 0.35)');
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
