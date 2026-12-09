import * as THREE from 'three';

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

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = size * 0.22;
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(inner * 0.6, -inner * 0.6, size, 0);
  ctx.quadraticCurveTo(inner * 0.6, inner * 0.6, 0, size);
  ctx.quadraticCurveTo(-inner * 0.6, inner * 0.6, -size, 0);
  ctx.quadraticCurveTo(-inner * 0.6, -inner * 0.6, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Generates crisp serif numeral texture for a calendar drum slot (1..31).
 */
export function createCalendarDayTexture(
  day: number,
  goldColor: string,
  spotlightColor: string,
  isTargetHighlight: boolean
): GeneratedTextureResult {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const text = String(day);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isTargetHighlight
    ? '700 176px "Georgia", "Times New Roman", serif'
    : '700 138px "Georgia", "Times New Roman", serif';

  if (isTargetHighlight) {
    ctx.shadowColor = spotlightColor;
    ctx.shadowBlur = 32;
    const grad = ctx.createLinearGradient(0, 36, 0, h - 36);
    grad.addColorStop(0, '#fffaf0');
    grad.addColorStop(0.45, goldColor);
    grad.addColorStop(1, '#d9912b');
    ctx.fillStyle = grad;
    ctx.fillText(text, w / 2, h / 2 + 6);

    // Subtle crisp inner highlight pass
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(255, 245, 214, 0.7)';
    ctx.fillText(text, w / 2, h / 2 + 6);
  } else {
    ctx.shadowColor = 'rgba(247, 207, 120, 0.25)';
    ctx.shadowBlur = 10;
    const grad = ctx.createLinearGradient(0, 48, 0, h - 48);
    grad.addColorStop(0, '#f3e5d0');
    grad.addColorStop(0.6, '#d9c5a8');
    grad.addColorStop(1, '#a99376');
    ctx.fillStyle = grad;
    ctx.fillText(text, w / 2, h / 2 + 4);
  }

  ctx.restore();
  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates glowing italic serif month label ("Tháng 7") texture.
 */
export function createMonthLabelTexture(
  monthLabel: string,
  goldColor: string
): GeneratedTextureResult {
  const w = 640;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const safeText = monthLabel.trim() || 'Tháng 7';
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 84px "Georgia", "Times New Roman", serif';
  ctx.shadowColor = goldColor;
  ctx.shadowBlur = 22;

  const grad = ctx.createLinearGradient(0, 36, 0, h - 36);
  grad.addColorStop(0, '#fff9eb');
  grad.addColorStop(0.55, goldColor);
  grad.addColorStop(1, '#dba145');
  ctx.fillStyle = grad;
  ctx.fillText(safeText, 24, h / 2 + 4, w - 48);

  ctx.restore();
  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates glowing calligraphic "Happy Birthday" script texture matching the video.
 */
export function createHeadlineTexture(
  headlineText: string,
  goldColor: string
): GeneratedTextureResult {
  const w = 1024;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const raw = headlineText.trim() || 'Happy Birthday';
  const words = raw.split(/\s+/);
  const lines =
    words.length === 2
      ? [words[0], words[1]]
      : words.length > 2
      ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
      : [raw];

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font =
    'italic 700 132px "Brush Script MT", "Segoe Script", "Apple Chancery", "Georgia", cursive, serif';

  const drawTextPass = (shadowBlur: number, shadowColor: string, fill: string | CanvasGradient) => {
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = shadowBlur;
    ctx.fillStyle = fill;
    if (lines.length === 1) {
      ctx.fillText(lines[0], w / 2, h / 2, w - 96);
    } else {
      ctx.fillText(lines[0], w / 2, h * 0.34, w - 96);
      ctx.fillText(lines[1], w / 2, h * 0.69, w - 96);
    }
  };

  const grad = ctx.createLinearGradient(0, 40, 0, h - 40);
  grad.addColorStop(0, '#fff9ee');
  grad.addColorStop(0.5, '#f6dfb0');
  grad.addColorStop(1, goldColor);

  // Outer warm bloom + crisp fill
  drawTextPass(38, goldColor, grad);
  drawTextPass(14, 'rgba(255, 240, 200, 0.85)', grad);

  // Delicate 4-point diamond stars flanking the title like the reference video
  drawFourPointSparkle(ctx, 130, h * 0.66, 20, '#fff3cf');
  drawFourPointSparkle(ctx, w - 120, h * 0.28, 16, goldColor);

  ctx.restore();
  return { texture: finalizeTexture(canvas), aspect: w / h };
}

/**
 * Generates translucent burgundy-gold 3D orbiting wish card texture.
 */
export function createWishCardTexture(
  text: string,
  goldColor: string,
  accentColor: string
): GeneratedTextureResult {
  const w = 768;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { texture: finalizeTexture(canvas), aspect: w / h };

  const pad = 18;
  const bw = w - pad * 2;
  const bh = h - pad * 2;

  ctx.save();
  const bg = ctx.createLinearGradient(pad, pad, w - pad, h - pad);
  bg.addColorStop(0, 'rgba(42, 10, 22, 0.86)');
  bg.addColorStop(1, 'rgba(24, 6, 14, 0.9)');
  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, pad, pad, bw, bh, 34);
  ctx.fill();

  ctx.lineWidth = 3;
  const borderGrad = ctx.createLinearGradient(pad, pad, w - pad, h - pad);
  borderGrad.addColorStop(0, goldColor);
  borderGrad.addColorStop(0.5, '#fff4d4');
  borderGrad.addColorStop(1, accentColor);
  ctx.strokeStyle = borderGrad;
  ctx.stroke();

  drawFourPointSparkle(ctx, pad + 38, h / 2, 14, goldColor);
  drawFourPointSparkle(ctx, w - pad - 38, h / 2, 14, accentColor);

  ctx.font = '600 42px "Quicksand", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(247, 207, 120, 0.45)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff5e0';
  ctx.fillText(text, w / 2, h / 2 + 2, bw - 120);

  ctx.restore();
  return { texture: finalizeTexture(canvas), aspect: w / h };
}
