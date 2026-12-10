import * as THREE from 'three';
import { createSeededRandom } from '../../../runtime';
import type { Card26SyncedConfig } from '../../../config'; type WishFontStyle = Card26SyncedConfig['fontStyle'];

export interface GeneratedTextureResult {
  texture: THREE.CanvasTexture;
  aspect: number;
}

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawVectorSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  lineWidth: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();

    // Two pairs of crystalline side V-branches
    for (const frac of [0.44, 0.72]) {
      const yPos = -radius * frac;
      const bLen = radius * (1.0 - frac) * 0.52;
      ctx.beginPath();
      ctx.moveTo(-bLen * 0.8, yPos - bLen * 0.55);
      ctx.lineTo(0, yPos);
      ctx.lineTo(bLen * 0.8, yPos - bLen * 0.55);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -radius, lineWidth * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, lineWidth * 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Generates glossy red Start pill texture matching Card 26 Stage 1.
 */
export function createStartButtonTexture(label: string, hovered: boolean): GeneratedTextureResult {
  const w = 640;
  const h = 210;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const padX = 36;
  const padY = 34;
  const bw = w - padX * 2;
  const bh = h - padY * 2;
  const br = 30;

  ctx.save();
  // Soft drop aura
  ctx.shadowColor = hovered ? 'rgba(255, 214, 170, 0.55)' : 'rgba(20, 0, 4, 0.65)';
  ctx.shadowBlur = hovered ? 26 : 18;
  ctx.shadowOffsetY = 5;

  const bgGrad = ctx.createLinearGradient(0, padY, 0, padY + bh);
  bgGrad.addColorStop(0, hovered ? '#cf1b2b' : '#b81423');
  bgGrad.addColorStop(0.5, hovered ? '#aa101d' : '#960a16');
  bgGrad.addColorStop(1, hovered ? '#7e0812' : '#6c050d');
  ctx.fillStyle = bgGrad;
  drawRoundedRectPath(ctx, padX, padY, bw, bh, br);
  ctx.fill();
  ctx.restore();

  // Subtle top glossy highlight rim & warm border
  ctx.save();
  drawRoundedRectPath(ctx, padX + 2, padY + 2, bw - 4, bh * 0.45, br - 2);
  const glass = ctx.createLinearGradient(0, padY, 0, padY + bh * 0.5);
  glass.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  glass.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = glass;
  ctx.fill();

  drawRoundedRectPath(ctx, padX + 1.5, padY + 1.5, bw - 3, bh - 3, br);
  ctx.lineWidth = hovered ? 3.5 : 2.5;
  ctx.strokeStyle = hovered ? 'rgba(255, 232, 185, 0.85)' : 'rgba(255, 210, 210, 0.35)';
  ctx.stroke();
  ctx.restore();

  // Crisp festive typography
  const safeLabel = label.trim() || 'Start';
  ctx.save();
  ctx.font = 'italic 700 72px "Quicksand", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255, 228, 200, 0.5)';
  ctx.shadowBlur = 10;
  ctx.strokeText(safeLabel, w / 2, h / 2 + 2, bw - 44);
  ctx.fillText(safeLabel, w / 2, h / 2 + 2, bw - 44);
  ctx.restore();

  return { texture: finalizeTexture(canvas), aspect: w / h };
}

export type BaubleVariant = 'snowflake-red' | 'glitter-gold' | 'filigree-red' | 'starburst-red';

/**
 * Generates high-resolution 3D-shaded metallic/glossy Christmas ornament sphere + gold crown cap.
 */
export function createBaubleTexture(
  variant: BaubleVariant,
  includeString = true
): GeneratedTextureResult {
  const w = 440;
  const h = includeString ? 540 : 460;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const cx = w * 0.5;
  const r = 178;
  const cy = h - r - 24;
  const isGold = variant === 'glitter-gold';

  // Thin metallic hanging cord
  if (includeString) {
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 228, 180, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - r - 28);
    ctx.stroke();
    ctx.restore();
  }

  // Gold wire loop ring & crown cap
  ctx.save();
  ctx.strokeStyle = '#e5c16c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy - r - 22, 13, 0, Math.PI * 2);
  ctx.stroke();

  const capGrad = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
  capGrad.addColorStop(0, '#8d6423');
  capGrad.addColorStop(0.35, '#f6db8f');
  capGrad.addColorStop(0.65, '#cfa045');
  capGrad.addColorStop(1, '#755117');
  ctx.fillStyle = capGrad;
  drawRoundedRectPath(ctx, cx - 25, cy - r - 18, 50, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 244, 200, 0.5)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Clip sphere interior for surface artwork & realistic 3D shading
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const sphereGrad = ctx.createRadialGradient(
    cx - r * 0.34,
    cy - r * 0.36,
    r * 0.08,
    cx,
    cy,
    r * 1.08
  );
  if (isGold) {
    sphereGrad.addColorStop(0, '#fff2c2');
    sphereGrad.addColorStop(0.38, '#ddb45c');
    sphereGrad.addColorStop(0.76, '#9c7129');
    sphereGrad.addColorStop(1, '#583b0e');
  } else {
    sphereGrad.addColorStop(0, '#ff6a74');
    sphereGrad.addColorStop(0.28, '#dd1c2c');
    sphereGrad.addColorStop(0.68, '#9b0916');
    sphereGrad.addColorStop(1, '#4b0209');
  }
  ctx.fillStyle = sphereGrad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Subtle glitter shimmer grain for gold & starburst baubles
  if (isGold || variant === 'starburst-red') {
    const rng = createSeededRandom(variant === 'glitter-gold' ? 911 : 405);
    for (let i = 0; i < (isGold ? 900 : 280); i++) {
      const gx = cx + (rng() - 0.5) * r * 1.95;
      const gy = cy + (rng() - 0.5) * r * 1.95;
      const dist = Math.hypot(gx - cx, gy - cy);
      if (dist > r) continue;
      const alpha = (0.12 + rng() * 0.42) * (1.0 - dist / (r * 1.15));
      ctx.fillStyle = isGold ? `rgba(255, 245, 205, ${alpha})` : `rgba(255, 190, 196, ${alpha * 0.55})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2 + rng() * 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Surface motif artwork
  if (variant === 'snowflake-red') {
    // Bold crisp central white snowflake wrapped subtly in perspective
    drawVectorSnowflake(ctx, cx - 10, cy + 12, r * 0.62, 'rgba(255, 255, 255, 0.94)', 8.5);
    drawVectorSnowflake(ctx, cx + r * 0.68, cy - r * 0.25, r * 0.26, 'rgba(255, 255, 255, 0.62)', 4.0);
    drawVectorSnowflake(ctx, cx - r * 0.72, cy - r * 0.4, r * 0.22, 'rgba(255, 255, 255, 0.52)', 3.6);
  } else if (variant === 'filigree-red') {
    // Golden ribbon swirl + miniature pine trees band
    ctx.strokeStyle = 'rgba(248, 212, 130, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - 12);
    ctx.bezierCurveTo(cx - r * 0.3, cy + 36, cx + r * 0.3, cy - 32, cx + r, cy + 16);
    ctx.stroke();

    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + 18);
    ctx.bezierCurveTo(cx - r * 0.3, cy - 18, cx + r * 0.3, cy + 44, cx + r, cy - 8);
    ctx.stroke();

    for (const tx of [-84, -18, 54, 114]) {
      const ty = cy - 6 + Math.sin(tx * 0.04) * 14;
      ctx.fillStyle = 'rgba(250, 222, 148, 0.9)';
      ctx.beginPath();
      ctx.moveTo(cx + tx, ty - 34);
      ctx.lineTo(cx + tx - 18, ty + 6);
      ctx.lineTo(cx + tx + 18, ty + 6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (variant === 'starburst-red') {
    for (const [sx, sy, sr] of [
      [-55, -24, 34],
      [42, 34, 42],
      [68, -48, 28],
    ]) {
      drawVectorSnowflake(ctx, cx + sx, cy + sy, sr, 'rgba(255, 232, 182, 0.78)', 3.8);
    }
  }

  // Glossy window highlight specular + lower crimson bounce rim
  const spec = ctx.createRadialGradient(
    cx - r * 0.38,
    cy - r * 0.42,
    4,
    cx - r * 0.38,
    cy - r * 0.42,
    r * 0.56
  );
  spec.addColorStop(0, 'rgba(255, 255, 255, 0.76)');
  spec.addColorStop(0.32, 'rgba(255, 255, 255, 0.22)');
  spec.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = spec;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Subtle rim light crescent bottom-right
  ctx.strokeStyle = isGold ? 'rgba(255, 240, 190, 0.26)' : 'rgba(255, 160, 175, 0.22)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0.15, Math.PI * 0.85);
  ctx.stroke();

  ctx.restore();
  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates snow-frosted corner evergreen pine garland with pine cones, holly berries, & gold stars.
 */
export function createPineGarlandTexture(side: 'left' | 'right'): GeneratedTextureResult {
  const w = 1024;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  if (side === 'right') {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  const rng = createSeededRandom(2026);
  const colors = ['#143416', '#1e4a20', '#2b612a', '#44793c', '#5e9252'];

  // Sweeping boughs extending from top-left toward center & down-left corner
  const stems: Array<{ x0: number; y0: number; x1: number; y1: number; spread: number }> = [
    { x0: -20, y0: 14, x1: 940, y1: 66, spread: 88 },
    { x0: -10, y0: 54, x1: 780, y1: 126, spread: 78 },
    { x0: 18, y0: 98, x1: 590, y1: 168, spread: 72 },
    { x0: 40, y0: 120, x1: 280, y1: 285, spread: 70 },
  ];

  // Draw lush dense pine needle tufts along each branch stem
  ctx.lineCap = 'round';
  for (const stem of stems) {
    const steps = 42;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = THREE.MathUtils.lerp(stem.x0, stem.x1, t);
      const sy = THREE.MathUtils.lerp(stem.y0, stem.y1, t) + Math.sin(t * Math.PI) * 18;
      const lenScale = (1.0 - t * 0.45) * stem.spread;

      for (let n = 0; n < 14; n++) {
        const ang = (rng() - 0.5) * 2.55 + (n % 2 === 0 ? 0.55 : -0.45);
        const nl = lenScale * (0.55 + rng() * 0.65);
        const col = colors[Math.floor(rng() * colors.length)];
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.2 - t * 0.9;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang) * nl, sy + Math.sin(ang) * nl);
        ctx.stroke();

        // Frosted ice needle highlights on random tips
        if (rng() > 0.72) {
          ctx.strokeStyle = 'rgba(224, 240, 228, 0.55)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(ang) * nl * 0.62, sy + Math.sin(ang) * nl * 0.62);
          ctx.lineTo(sx + Math.cos(ang) * nl, sy + Math.sin(ang) * nl);
          ctx.stroke();
        }
      }
    }
  }

  // Draw shaded pine cones
  for (const [px, py, rot, sc] of [
    [290, 92, 0.45, 1.0],
    [680, 62, -0.3, 0.84],
  ]) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    for (let row = 0; row < 6; row++) {
      const ry = -34 + row * 13;
      const rw = 22 + Math.sin((row / 5) * Math.PI) * 18;
      for (let c = -2; c <= 2; c++) {
        ctx.fillStyle = row % 2 === 0 ? '#6e3f1d' : '#8d562b';
        ctx.beginPath();
        ctx.ellipse((c * rw) / 3.4, ry, 12, 9, c * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d9a473';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Draw matte glitter baubles nestled inside the garland (matching top banner)
  for (const [bx, by, br, bg] of [
    [390, 128, 42, '#e4c47d'],
    [605, 108, 48, '#d4312a'],
    [495, 76, 30, '#d83832'],
  ] as const) {
    ctx.save();
    const bGrad = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 3, bx, by, br);
    bGrad.addColorStop(0, '#ffffff');
    bGrad.addColorStop(0.25, bg);
    bGrad.addColorStop(1, '#4c0d0d');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw glossy holly red berries
  const berryClusters = [
    [205, 118],
    [232, 134],
    [216, 152],
    [450, 106],
    [474, 122],
    [455, 138],
    [760, 74],
    [784, 88],
    [762, 102],
  ];
  for (const [hx, hy] of berryClusters) {
    const b = ctx.createRadialGradient(hx - 3, hy - 3, 1, hx, hy, 11);
    b.addColorStop(0, '#ff9aa2');
    b.addColorStop(0.32, '#e11d2a');
    b.addColorStop(1, '#68040b');
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.arc(hx, hy, 10.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw golden wooden stars & snowflakes tucked into garland
  drawVectorSnowflake(ctx, 818, 72, 34, '#f6dfb2', 4.5);
  ctx.save();
  ctx.translate(682, 92);
  ctx.fillStyle = '#e5bd73';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 32 : 13;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates fluffy bottom snowdrift mound layer with tucked poinsettias & mini gifts.
 */
export function createSnowBedTexture(layer: 'back' | 'front'): GeneratedTextureResult {
  const w = 1600;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const rng = createSeededRandom(layer === 'back' ? 111 : 222);

  // Build organic cloud-scalloped snow horizon contour
  ctx.save();
  ctx.beginPath();
  const baseTop = layer === 'back' ? 128 : 206;
  ctx.moveTo(0, h);
  ctx.lineTo(0, baseTop + 34);
  for (let x = 0; x <= w; x += 28) {
    const wave =
      Math.sin(x * 0.0085) * 18 +
      Math.sin(x * 0.023 + 1.3) * 11 +
      Math.cos(x * 0.045) * 6;
    ctx.lineTo(x, baseTop + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();

  const snowGrad = ctx.createLinearGradient(0, baseTop - 25, 0, h);
  if (layer === 'back') {
    snowGrad.addColorStop(0, '#f3f7fc');
    snowGrad.addColorStop(0.55, '#e2ebf6');
    snowGrad.addColorStop(1, '#ccd9eb');
  } else {
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.55, '#f6f9fd');
    snowGrad.addColorStop(1, '#dfe8f4');
  }
  ctx.fillStyle = snowGrad;
  ctx.fill();

  // Fluffy snow puffs along ridge
  for (let i = 0; i < 65; i++) {
    const px = rng() * w;
    const py = baseTop + (rng() - 0.15) * (layer === 'back' ? 75 : 58);
    const pr = 22 + rng() * 44;
    const puff = ctx.createRadialGradient(px, py - pr * 0.25, 2, px, py, pr);
    puff.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    puff.addColorStop(0.6, 'rgba(244, 248, 255, 0.45)');
    puff.addColorStop(1, 'rgba(244, 248, 255, 0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (layer === 'back') {
    // Velvet crimson poinsettia blossoms flanking central bauble
    for (const [fx, fy, sc] of [
      [500, 185, 0.95],
      [1045, 168, 1.05],
    ]) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(sc, sc);
      for (let p = 0; p < 8; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI) / 4 + 0.2);
        const pg = ctx.createLinearGradient(0, 0, 0, -68);
        pg.addColorStop(0, '#850611');
        pg.addColorStop(0.55, '#d9192a');
        pg.addColorStop(1, '#ff5260');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-24, -34, 0, -72);
        ctx.quadraticCurveTo(24, -34, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      for (let g = 0; g < 7; g++) {
        const ga = (g * Math.PI * 2) / 7;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(ga) * 8, Math.sin(ga) * 8, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Mini foil red & gold gift box beside poinsettia
    ctx.save();
    ctx.translate(625, 200);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#b91220';
    drawRoundedRectPath(ctx, -34, -34, 68, 68, 6);
    ctx.fill();
    ctx.fillStyle = '#f5d278';
    ctx.fillRect(-7, -34, 14, 68);
    ctx.fillRect(-34, -7, 68, 14);
    ctx.restore();
  }

  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates rich layered vector-style Santa Claus holding a golden bell & gift sack (bottom-left).
 */
export function createSantaTexture(): GeneratedTextureResult {
  const w = 680;
  const h = 840;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  // Large red gift sack slung behind right/back shoulder
  ctx.save();
  const sackGrad = ctx.createRadialGradient(135, 515, 30, 145, 535, 210);
  sackGrad.addColorStop(0, '#e31926');
  sackGrad.addColorStop(0.65, '#9d0814');
  sackGrad.addColorStop(1, '#580209');
  ctx.fillStyle = sackGrad;
  ctx.beginPath();
  ctx.moveTo(190, 290);
  ctx.bezierCurveTo(40, 340, 10, 580, 95, 765);
  ctx.lineTo(295, 765);
  ctx.lineTo(295, 335);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dark winter boots
  ctx.fillStyle = '#231312';
  drawRoundedRectPath(ctx, 185, 725, 118, 74, 24);
  ctx.fill();
  drawRoundedRectPath(ctx, 355, 720, 112, 72, 24);
  ctx.fill();

  // Main Crimson Velvet Suit Coat & Flared Hem
  const coatGrad = ctx.createRadialGradient(340, 460, 20, 340, 520, 240);
  coatGrad.addColorStop(0, '#ef2331');
  coatGrad.addColorStop(0.65, '#be0e1c');
  coatGrad.addColorStop(1, '#79040d');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(215, 340);
  ctx.bezierCurveTo(175, 490, 165, 650, 175, 718);
  ctx.quadraticCurveTo(335, 748, 498, 705);
  ctx.bezierCurveTo(505, 570, 488, 420, 445, 340);
  ctx.closePath();
  ctx.fill();

  // White fluffy coat fur hem
  ctx.fillStyle = '#f8fbff';
  ctx.strokeStyle = '#cfdbe8';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, 165, 682, 342, 46, 23);
  ctx.fill();
  ctx.stroke();

  // Black leather belt & gleaming gold buckle
  ctx.fillStyle = '#1b1111';
  ctx.beginPath();
  ctx.moveTo(188, 522);
  ctx.quadraticCurveTo(340, 558, 486, 514);
  ctx.lineTo(492, 558);
  ctx.quadraticCurveTo(340, 602, 184, 566);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f3cd67';
  ctx.lineWidth = 11;
  drawRoundedRectPath(ctx, 305, 515, 76, 62, 10);
  ctx.stroke();

  // Extended left arm holding golden bell
  ctx.save();
  ctx.fillStyle = '#c81220';
  ctx.beginPath();
  ctx.ellipse(498, 376, 58, 86, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.ellipse(508, 315, 38, 22, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Gloved hand
  ctx.fillStyle = '#f4c7b0';
  ctx.beginPath();
  ctx.arc(504, 290, 26, 0, Math.PI * 2);
  ctx.fill();

  // Shining golden Christmas bell!
  ctx.save();
  ctx.translate(495, 222);
  ctx.rotate(-0.24);
  const bellGrad = ctx.createLinearGradient(-42, 0, 42, 0);
  bellGrad.addColorStop(0, '#b58425');
  bellGrad.addColorStop(0.35, '#fff0a8');
  bellGrad.addColorStop(0.7, '#dfb04b');
  bellGrad.addColorStop(1, '#855a14');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.quadraticCurveTo(0, -54, 18, -42);
  ctx.bezierCurveTo(28, -8, 42, 18, 48, 30);
  ctx.quadraticCurveTo(0, 44, -48, 30);
  ctx.bezierCurveTo(-42, 18, -28, -8, -18, -42);
  ctx.fill();
  ctx.fillStyle = '#926214';
  ctx.beginPath();
  ctx.arc(0, 38, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Right arm holding gift sack cord
  ctx.fillStyle = '#d11422';
  ctx.beginPath();
  ctx.ellipse(215, 372, 54, 72, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.ellipse(238, 326, 36, 20, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Santa Velvet Hat drooping left with fluffy trim & pom-pom
  ctx.fillStyle = '#d91523';
  ctx.beginPath();
  ctx.moveTo(255, 210);
  ctx.bezierCurveTo(270, 96, 405, 92, 435, 198);
  ctx.quadraticCurveTo(335, 178, 255, 210);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(265, 168);
  ctx.quadraticCurveTo(188, 175, 155, 224);
  ctx.lineTo(240, 226);
  ctx.closePath();
  ctx.fill();

  // Fluffy hat pom-pom
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.arc(146, 224, 24, 0, Math.PI * 2);
  ctx.fill();

  // Warm rosy Santa face
  const faceGrad = ctx.createRadialGradient(345, 226, 10, 345, 232, 82);
  faceGrad.addColorStop(0, '#ffe4d4');
  faceGrad.addColorStop(1, '#f3b79d');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(344, 228, 72, 68, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks & button nose
  ctx.fillStyle = 'rgba(232, 72, 85, 0.36)';
  ctx.beginPath();
  ctx.arc(300, 238, 20, 0, Math.PI * 2);
  ctx.arc(390, 238, 20, 0, Math.PI * 2);
  ctx.fill();

  // Joyful eyes & gold-wire glasses
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(320, 216, 6.5, 0, Math.PI * 2);
  ctx.arc(368, 216, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(320, 217, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(368, 217, 15, 0, Math.PI * 2);
  ctx.stroke();

  // Big plush white fur hat band
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(342, 186, 86, 24, 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Luscious scalloped curly white beard
  const beardGrad = ctx.createLinearGradient(0, 250, 0, 505);
  beardGrad.addColorStop(0, '#ffffff');
  beardGrad.addColorStop(0.65, '#eef4fb');
  beardGrad.addColorStop(1, '#d3e0f2');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.moveTo(256, 255);
  ctx.bezierCurveTo(212, 345, 224, 448, 286, 488);
  ctx.quadraticCurveTo(342, 524, 404, 486);
  ctx.bezierCurveTo(466, 444, 474, 344, 434, 252);
  ctx.closePath();
  ctx.fill();

  // Fluffy mustache & nose
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(314, 260, 42, 18, -0.22, 0, Math.PI * 2);
  ctx.ellipse(374, 260, 42, 18, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e77a78';
  ctx.beginPath();
  ctx.arc(345, 240, 15, 0, Math.PI * 2);
  ctx.fill();

  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates cheerful plush Snowman in plaid red knit beanie & scarf (bottom-right).
 */
export function createSnowmanTexture(): GeneratedTextureResult {
  const w = 640;
  const h = 760;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const cx = 326;

  // Extended cozy striped red coat/body base
  const bodyGrad = ctx.createRadialGradient(cx - 32, 495, 25, cx, 535, 190);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.65, '#e6eef8');
  bodyGrad.addColorStop(1, '#bfd0e5');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(cx, 540, 148, 165, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cheerful cozy tartan vest / cardigan flaps over sides
  for (const [vx, dir] of [
    [cx - 108, -1],
    [cx + 108, 1],
  ] as const) {
    ctx.save();
    ctx.fillStyle = '#a8121f';
    ctx.beginPath();
    ctx.ellipse(vx, 520, 42, 118, dir * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 232, 0.55)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Cheerful waving arms & mittens
  ctx.fillStyle = '#a8121f';
  ctx.beginPath();
  ctx.ellipse(cx - 166, 480, 56, 26, -0.58, 0, Math.PI * 2);
  ctx.ellipse(cx + 168, 466, 56, 26, 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 142, 460, 22, 0, Math.PI * 2);
  ctx.arc(cx + 146, 448, 22, 0, Math.PI * 2);
  ctx.fill();

  // 3 colorful jacket buttons down tummy
  for (const [by, bCol] of [
    [475, '#f59e0b'],
    [526, '#22c55e'],
    [578, '#a855f7'],
  ] as const) {
    ctx.fillStyle = bCol;
    ctx.beginPath();
    ctx.arc(cx, by, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Head sphere
  const headGrad = ctx.createRadialGradient(cx - 26, 260, 18, cx, 290, 132);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(0.7, '#ebf2fa');
  headGrad.addColorStop(1, '#c3d3e7');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(cx, 286, 114, 108, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm knitted plaid scarf & fringed tail
  ctx.save();
  ctx.fillStyle = '#b41220';
  drawRoundedRectPath(ctx, cx - 108, 368, 216, 54, 24);
  ctx.fill();
  ctx.save();
  drawRoundedRectPath(ctx, cx - 108, 368, 216, 54, 24);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 224, 215, 0.32)';
  ctx.lineWidth = 4;
  for (let px = cx - 110; px <= cx + 110; px += 22) {
    ctx.beginPath();
    ctx.moveTo(px, 368);
    ctx.lineTo(px + 14, 422);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(92, 6, 14, 0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 108, 395);
  ctx.lineTo(cx + 108, 395);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#990e1b';
  drawRoundedRectPath(ctx, cx + 18, 396, 66, 152, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 218, 218, 0.45)';
  ctx.lineWidth = 4;
  for (let sy = 420; sy < 540; sy += 26) {
    ctx.beginPath();
    ctx.moveTo(cx + 22, sy);
    ctx.lineTo(cx + 80, sy);
    ctx.stroke();
  }
  ctx.restore();

  // Rosy cheeks & smiling expression
  ctx.fillStyle = 'rgba(244, 63, 94, 0.34)';
  ctx.beginPath();
  ctx.arc(cx - 64, 304, 22, 0, Math.PI * 2);
  ctx.arc(cx + 64, 304, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx - 40, 264, 11, 0, Math.PI * 2);
  ctx.arc(cx + 42, 264, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 43, 260, 4, 0, Math.PI * 2);
  ctx.arc(cx + 39, 260, 4, 0, Math.PI * 2);
  ctx.fill();

  // Cheerful open smile
  ctx.fillStyle = '#be185d';
  ctx.beginPath();
  ctx.arc(cx + 2, 316, 30, 0.12, Math.PI - 0.12);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Bright orange carrot nose pointing left
  const carrotGrad = ctx.createLinearGradient(cx - 86, 286, cx + 12, 306);
  carrotGrad.addColorStop(0, '#fb923c');
  carrotGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = carrotGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 4, 282);
  ctx.lineTo(cx - 78, 294);
  ctx.lineTo(cx + 4, 314);
  ctx.closePath();
  ctx.fill();

  // Red plaid knit beanie hat + white fur cuff + pom-pom
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 108, 210);
  ctx.bezierCurveTo(cx - 95, 76, cx + 82, 72, cx + 108, 210);
  ctx.closePath();
  ctx.fillStyle = '#b41220';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 226, 226, 0.28)';
  ctx.lineWidth = 4;
  for (let px = cx - 120; px <= cx + 120; px += 24) {
    ctx.beginPath();
    ctx.moveTo(px, 80);
    ctx.lineTo(px + 20, 220);
    ctx.stroke();
  }
  for (let py = 105; py <= 195; py += 26) {
    ctx.beginPath();
    ctx.moveTo(cx - 110, py);
    ctx.lineTo(cx + 110, py);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 226, 226, 0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  drawRoundedRectPath(ctx, cx - 116, 186, 232, 42, 21);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 96, 108, 28, 0, Math.PI * 2);
  ctx.fill();

  return { texture: finalizeTexture(canvas), aspect: w / h };
}

export interface WishTexturePair {
  coreTexture: THREE.CanvasTexture;
  glowTexture: THREE.CanvasTexture | null;
  aspect: number;
}

/**
 * Generates crisp high-DPI Card 26 wish line texture with strict separation between bright core text
 * and softer outer aura glow (never muddies letters).
 */
export function createWishTextTexture(
  text: string,
  textColor: string,
  fontStyle: WishFontStyle,
  glowEnabled: boolean,
  glowColor: string,
  glowIntensity: number
): WishTexturePair {
  const safeText = text.trim() || 'Giáng sinh an lành';
  const dpi = 3;
  const fontSize = fontStyle === 'script' ? 66 : 62;
  const fontString =
    fontStyle === 'script'
      ? `italic 700 ${fontSize}px "Quicksand", "Be Vietnam Pro", sans-serif`
      : `600 ${fontSize}px "Quicksand", "Be Vietnam Pro", sans-serif`;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (mCtx) {
    mCtx.font = fontString;
  }
  const metrics = mCtx ? mCtx.measureText(safeText) : { width: safeText.length * 36 };
  const padX = glowEnabled ? 46 : 24;
  const padY = glowEnabled ? 38 : 20;
  const logicalW = Math.ceil(metrics.width) + padX * 2;
  const logicalH = Math.ceil(fontSize * 1.45) + padY * 2;

  const coreCanvas = document.createElement('canvas');
  coreCanvas.width = logicalW * dpi;
  coreCanvas.height = logicalH * dpi;
  const cCtx = coreCanvas.getContext('2d');
  if (cCtx) {
    cCtx.scale(dpi, dpi);
    cCtx.font = fontString;
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.lineJoin = 'round';
    cCtx.lineCap = 'round';
    cCtx.miterLimit = 2;

    // Subtle Ctrl+B weight reinforcement stroke keeps glyphs razor crisp on retina & 3D angles
    cCtx.strokeStyle = textColor;
    cCtx.lineWidth = fontStyle === 'script' ? 2.1 : 2.5;
    cCtx.strokeText(safeText, logicalW / 2, logicalH / 2);

    cCtx.fillStyle = textColor;
    cCtx.fillText(safeText, logicalW / 2, logicalH / 2);
  }

  let glowTexture: THREE.CanvasTexture | null = null;
  if (glowEnabled && glowIntensity > 0.02) {
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = logicalW * dpi;
    glowCanvas.height = logicalH * dpi;
    const gCtx = glowCanvas.getContext('2d');
    if (gCtx) {
      gCtx.scale(dpi, dpi);
      gCtx.font = fontString;
      gCtx.textAlign = 'center';
      gCtx.textBaseline = 'middle';
      gCtx.lineJoin = 'round';
      gCtx.miterLimit = 2;
      gCtx.fillStyle = glowColor;

      const clampedInt = THREE.MathUtils.clamp(glowIntensity, 0, 2);
      gCtx.globalAlpha = 0.22 * clampedInt;
      gCtx.shadowColor = glowColor;
      gCtx.shadowBlur = 14 + clampedInt * 12;
      gCtx.fillText(safeText, logicalW / 2, logicalH / 2);

      gCtx.globalAlpha = 0.14 * clampedInt;
      gCtx.shadowBlur = 28 + clampedInt * 16;
      gCtx.fillText(safeText, logicalW / 2, logicalH / 2);
    }
    glowTexture = finalizeTexture(glowCanvas);
  }

  return {
    coreTexture: finalizeTexture(coreCanvas),
    glowTexture,
    aspect: logicalW / logicalH,
  };
}

/**
 * Generates crisp miniature floating sprite ornaments seen in Card 26 Stage 4.
 */
export function createMiniGiftTexture(): GeneratedTextureResult {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: 1 };

  const bx = 48;
  const by = 68;
  const bw = 160;
  const bh = 148;

  const boxGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  boxGrad.addColorStop(0, '#e11d2a');
  boxGrad.addColorStop(1, '#8b0912');
  ctx.fillStyle = boxGrad;
  drawRoundedRectPath(ctx, bx, by + 24, bw, bh - 24, 12);
  ctx.fill();

  // Lid
  ctx.fillStyle = '#ef2331';
  drawRoundedRectPath(ctx, bx - 8, by, bw + 16, 40, 10);
  ctx.fill();

  // Gold ribbon & top bow
  ctx.fillStyle = '#f3cc6c';
  ctx.fillRect(size / 2 - 11, by, 22, bh);
  ctx.fillRect(bx, by + 76, bw, 20);
  ctx.strokeStyle = '#f3cc6c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(size / 2 - 26, by - 10, 22, 14, -0.4, 0, Math.PI * 2);
  ctx.ellipse(size / 2 + 26, by - 10, 22, 14, 0.4, 0, Math.PI * 2);
  ctx.stroke();

  return { texture: finalizeTexture(canvas), aspect: 1 };
}

export function createMiniSnowflakeBadgeTexture(): GeneratedTextureResult {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: 1 };

  drawVectorSnowflake(ctx, size / 2, size / 2, 74, '#cfe6ff', 7.5);
  drawVectorSnowflake(ctx, size / 2, size / 2, 74, '#ffffff', 3.4);
  return { texture: finalizeTexture(canvas), aspect: 1 };
}

export function createMiniSnowmanBadgeTexture(): GeneratedTextureResult {
  const base = createSnowmanTexture();
  return base;
}
