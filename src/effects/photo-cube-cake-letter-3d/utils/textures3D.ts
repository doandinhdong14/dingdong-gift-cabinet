import * as THREE from 'three';

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const sw = img.naturalWidth || img.width || 1;
  const sh = img.naturalHeight || img.height || 1;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcRatio > dstRatio) {
    sWidth = sh * dstRatio;
    sx = (sw - sWidth) * 0.5;
  } else if (srcRatio < dstRatio) {
    sHeight = sw / dstRatio;
    sy = (sh - sHeight) * 0.45;
  }
  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

/**
 * Creates a crisp 1:1 center-cropped photo texture with optional thin white border
 * (matching the cube face seams in the reference video).
 */
export async function createPhotoFaceTexture(
  url: string,
  size = 512,
  borderPx = 10
): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, borderPx, borderPx, size - borderPx * 2, size - borderPx * 2);
    } catch {
      ctx.fillStyle = '#f8d7dc';
      ctx.fillRect(borderPx, borderPx, size - borderPx * 2, size - borderPx * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a circular Polaroid-style rounded white-framed texture with soft drop shadow
 * for the flying 3D photo tunnel finale.
 */
export async function createPolaroidCardTexture(
  url: string,
  width = 384,
  height = 460
): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const pad = 20;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    const radius = 22;

    // Soft drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(72, 20, 32, 0.24)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, radius);
    ctx.fill();
    ctx.restore();

    // Inner photo window (clean white frame around photo, matching video polaroids)
    const border = 16;
    const innerX = pad + border;
    const innerY = pad + border;
    const innerW = cardW - border * 2;
    const innerH = cardH - border * 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(innerX, innerY, innerW, innerH, 10);
    ctx.clip();
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, innerX, innerY, innerW, innerH);
    } catch {
      ctx.fillStyle = '#f5cfd6';
      ctx.fillRect(innerX, innerY, innerW, innerH);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a soft warm rosy circular top-cap photo texture for a cake tier.
 */
export async function createCakeTopTexture(url: string, size = 512): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f3d0ce';
    ctx.fillRect(0, 0, size, size);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, 0, 0, size, size);
      // Warm blush glaze tint so top disc matches the soft pastel cake sheen in video
      ctx.fillStyle = 'rgba(244, 182, 178, 0.22)';
      ctx.fillRect(0, 0, size, size);
    } catch {
      ctx.fillStyle = '#eab7b4';
      ctx.fillRect(0, 0, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural vanilla-gold layered sponge & cream cross-section texture
 * revealed between cake wedges when sliced open.
 */
export function createSpongeCrossSectionTexture(spongeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = spongeHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle cream filling band across middle
    ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.fillRect(0, 108, 256, 36);

    // Soft strawberry/rose jam accent thin stripe
    ctx.fillStyle = 'rgba(244, 148, 166, 0.35)';
    ctx.fillRect(0, 122, 256, 8);

    // Gentle sponge crumb speckles
    for (let i = 0; i < 320; i++) {
      const x = ((i * 73 + 19) % 256);
      const y = ((i * 137 + 41) % 256);
      const r = 1 + (i % 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(195, 140, 62, 0.20)' : 'rgba(255, 245, 215, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle top frosting rim
    ctx.fillStyle = 'rgba(255, 244, 240, 0.72)';
    ctx.fillRect(0, 0, 256, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a slender photo-wrapped candle texture (dark glossy wrapper look from video).
 */
export async function createCandleTexture(url: string): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#23181a';
    ctx.fillRect(0, 0, 128, 256);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, 0, 0, 128, 256);
    } catch {
      ctx.fillStyle = '#332226';
      ctx.fillRect(0, 0, 128, 256);
    }
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.35)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export type BurstStickerKind = 'heart' | 'star' | 'bow' | 'spark';

/**
 * Draws crisp sticker-style confetti shapes (outlined red/pink hearts, yellow stars,
 * cute bows, pastel sparkles) matching the letter-close explosion in the video.
 */
export function createBurstStickerTexture(kind: BurstStickerKind): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);

    if (kind === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-40, 2, -46, -34, -18, -38);
      ctx.bezierCurveTo(-4, -40, 0, -24, 0, -18);
      ctx.bezierCurveTo(0, -24, 4, -40, 18, -38);
      ctx.bezierCurveTo(46, -34, 40, 2, 0, 26);
      ctx.closePath();

      const grad = ctx.createLinearGradient(-30, -35, 30, 30);
      grad.addColorStop(0, '#ff6b8b');
      grad.addColorStop(0.5, '#ef2b4d');
      grad.addColorStop(1, '#c81636');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1f1620';
      ctx.stroke();

      // Glossy highlight
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-15, -20, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 38 : 17;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffdf3b';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1f1620';
      ctx.stroke();
    } else if (kind === 'bow') {
      ctx.fillStyle = '#ff85b3';
      ctx.strokeStyle = '#1f1620';
      ctx.lineWidth = 5;

      // Left loop
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-36, -28, -42, 24, 0, 6);
      ctx.fill();
      ctx.stroke();

      // Right loop
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(36, -28, 42, 24, 0, 6);
      ctx.fill();
      ctx.stroke();

      // Center knot
      ctx.beginPath();
      ctx.arc(0, 2, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4d88';
      ctx.fill();
      ctx.stroke();
    } else {
      // 4-point sparkle
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 36 : 11;
        const a = (i / 8) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffe57f';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#2d2438';
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial glow sprite texture for candle aura & golden sparkles.
 */
export function createGlowSpriteTexture(innerColor = 'rgba(255, 220, 140, 1)'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, 'rgba(255, 165, 65, 0.52)');
    grad.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
