import * as THREE from 'three';

type WishToken =
  | { kind: 'text'; value: string }
  | { kind: 'icon'; value: string };

const ICON_TOKENS = new Set([
  '❤️',
  '❤',
  '♥',
  '💗',
  '💖',
  '💕',
  '💞',
  '💓',
  '💘',
  '🐻',
  '💍',
  '✨',
  '🌸',
  '🌷',
  '☁️',
  '☁',
  '🦋',
  '🌍',
  '🌎',
  '🌏',
  '🪞',
]);

function isEmojiCluster(segment: string): boolean {
  if (ICON_TOKENS.has(segment)) return true;
  return /\p{Extended_Pictographic}/u.test(segment);
}

/**
 * Splits a wish string into text runs and trailing/inline icon clusters so
 * icons render as crisp glowing white-pink silhouettes matching the video.
 */
export function tokenizeWishText(text: string): WishToken[] {
  const tokens: WishToken[] = [];
  let currentText = '';

  const flushText = () => {
    if (currentText.length > 0) {
      tokens.push({ kind: 'text', value: currentText });
      currentText = '';
    }
  };

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
    for (const seg of segmenter.segment(text)) {
      const ch = seg.segment;
      if (isEmojiCluster(ch)) {
        flushText();
        tokens.push({ kind: 'icon', value: ch });
      } else {
        currentText += ch;
      }
    }
  } else {
    for (const ch of Array.from(text)) {
      if (isEmojiCluster(ch)) {
        flushText();
        tokens.push({ kind: 'icon', value: ch });
      } else {
        currentText += ch;
      }
    }
  }

  flushText();
  return tokens;
}

function drawHeartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size * 0.46;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.88);
  ctx.bezierCurveTo(cx - s * 1.18, cy + s * 0.14, cx - s * 1.15, cy - s * 0.82, cx - s * 0.46, cy - s * 0.82);
  ctx.bezierCurveTo(cx - s * 0.14, cy - s * 0.82, cx, cy - s * 0.52, cx, cy - s * 0.36);
  ctx.bezierCurveTo(cx, cy - s * 0.52, cx + s * 0.14, cy - s * 0.82, cx + s * 0.46, cy - s * 0.82);
  ctx.bezierCurveTo(cx + s * 1.15, cy - s * 0.82, cx + s * 1.18, cy + s * 0.14, cx, cy + s * 0.88);
  ctx.closePath();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.28;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Draws crisp vector icon silhouettes (or source-in tinted fallback emojis)
 * in solid fill color so both core and neon halo passes look identical to video.
 */
function drawGlowingVectorIcon(
  ctx: CanvasRenderingContext2D,
  icon: string,
  cx: number,
  cy: number,
  size: number,
  fillStyle: string
) {
  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = fillStyle;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (icon === '❤️' || icon === '❤' || icon === '♥' || icon === '💘' || icon === '💓') {
    drawHeartPath(ctx, cx, cy + size * 0.04, size * 0.96);
    ctx.fill();
  } else if (icon === '💗' || icon === '💖' || icon === '💕' || icon === '💞') {
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    drawHeartPath(ctx, 0, size * 0.04, size * 0.9);
    ctx.fill();
  } else if (icon === '🐻') {
    const r = size * 0.36;
    // Left & right ears
    ctx.beginPath();
    ctx.arc(cx - r * 0.72, cy - r * 0.68, r * 0.34, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.72, cy - r * 0.68, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    // Rounded plump bear head
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.08, r * 1.08, r * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === '💍') {
    // Hollow engagement ring band + top diamond
    const r = size * 0.29;
    ctx.lineWidth = Math.max(3, size * 0.13);
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.14, r, 0, Math.PI * 2);
    ctx.stroke();
    // Faceted diamond crown
    const dy = cy - size * 0.25;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.17, dy);
    ctx.lineTo(cx - size * 0.1, dy - size * 0.14);
    ctx.lineTo(cx + size * 0.1, dy - size * 0.14);
    ctx.lineTo(cx + size * 0.17, dy);
    ctx.lineTo(cx, dy + size * 0.13);
    ctx.closePath();
    ctx.fill();
  } else if (icon === '✨') {
    drawFourPointStar(ctx, cx - size * 0.08, cy + size * 0.04, size * 0.38);
    ctx.fill();
    drawFourPointStar(ctx, cx + size * 0.28, cy - size * 0.24, size * 0.18);
    ctx.fill();
  } else if (icon === '🌸') {
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = cx + Math.cos(ang) * size * 0.22;
      const py = cy + Math.sin(ang) * size * 0.22;
      ctx.beginPath();
      ctx.ellipse(px, py, size * 0.2, size * 0.14, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === '🌷') {
    // Tulip blossom silhouette + short stem
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.25, cy - size * 0.26);
    ctx.lineTo(cx - size * 0.12, cy - size * 0.08);
    ctx.lineTo(cx, cy - size * 0.32);
    ctx.lineTo(cx + size * 0.12, cy - size * 0.08);
    ctx.lineTo(cx + size * 0.25, cy - size * 0.26);
    ctx.bezierCurveTo(cx + size * 0.3, cy + size * 0.22, cx - size * 0.3, cy + size * 0.22, cx - size * 0.25, cy - size * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = Math.max(2.5, size * 0.11);
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.14);
    ctx.lineTo(cx, cy + size * 0.42);
    ctx.stroke();
  } else if (icon === '☁️' || icon === '☁') {
    ctx.beginPath();
    ctx.arc(cx - size * 0.18, cy + size * 0.12, size * 0.19, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.18, cy + size * 0.12, size * 0.18, 0, Math.PI * 2);
    ctx.arc(cx, cy - size * 0.02, size * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - size * 0.2, cy + size * 0.08, size * 0.4, size * 0.22);
  } else if (icon === '🦋') {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * size * 0.21, cy - size * 0.08, size * 0.21, size * 0.17, dir * 0.35, 0, Math.PI * 2);
      ctx.ellipse(cx + dir * size * 0.16, cy + size * 0.16, size * 0.15, size * 0.13, -dir * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.03, size * 0.06, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === '🌍' || icon === '🌎' || icon === '🌏') {
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.02, size * 0.38, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === '🪞') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.28, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Fallback for any custom user emoji: render onto scratch canvas and tint silhouette white
    const scratch = document.createElement('canvas');
    const sSize = Math.ceil(size * 1.4);
    scratch.width = sSize;
    scratch.height = sSize;
    const sCtx = scratch.getContext('2d');
    if (sCtx) {
      sCtx.font = `${Math.round(size * 0.88)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText(icon, sSize / 2, sSize / 2);
      sCtx.globalCompositeOperation = 'source-in';
      sCtx.fillStyle = '#FFFFFF';
      sCtx.fillRect(0, 0, sSize, sSize);
      ctx.drawImage(scratch, cx - sSize / 2, cy - sSize / 2);
    }
  }

  ctx.restore();
}

export interface NeonTextTextures {
  coreTexture: THREE.CanvasTexture;
  haloTexture: THREE.CanvasTexture;
  aspect: number;
  textFillRatio: number;
}

/**
 * Generates ultra-sharp crisp core lettering + multi-pass pink neon halo texture
 * with glowing monochrome vector icons matching Card 80 video frames.
 */
export function createNeonTextDualTextures(
  text: string,
  textColor: string,
  glowSpread: number
): NeonTextTextures {
  const fontSize = 60;
  const fontSpec = `400 ${fontSize}px "Be Vietnam Pro", "Quicksand", "Comfortaa", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const tokens = tokenizeWishText(text);

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (measureCtx) {
    measureCtx.font = fontSpec;
  }

  const iconSize = fontSize * 0.80;
  const iconAdvance = iconSize * 0.94;

  let totalWidth = 0;
  const layoutParts: Array<{ token: WishToken; width: number }> = [];
  for (const tok of tokens) {
    if (tok.kind === 'text') {
      const w = measureCtx ? measureCtx.measureText(tok.value).width : tok.value.length * fontSize * 0.52;
      layoutParts.push({ token: tok, width: w });
      totalWidth += w;
    } else {
      layoutParts.push({ token: tok, width: iconAdvance });
      totalWidth += iconAdvance;
    }
  }

  const paddingX = 96;
  const paddingY = 66;
  const baseWidth = Math.max(220, Math.ceil(totalWidth) + paddingX * 2);
  const baseHeight = fontSize + paddingY * 2;
  const dpi = 2.5;

  const startX = (baseWidth - totalWidth) * 0.5;
  const centerY = baseHeight * 0.5;

  const renderSequence = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.font = fontSpec;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    let cursorX = startX;
    for (const part of layoutParts) {
      if (part.token.kind === 'text') {
        ctx.fillText(part.token.value, cursorX, centerY);
      } else {
        drawGlowingVectorIcon(
          ctx,
          part.token.value,
          cursorX + part.width * 0.52,
          centerY,
          iconSize,
          color
        );
      }
      cursorX += part.width;
    }
  };

  // 1. Razor-sharp slender core lettering (0 blur)
  const coreCanvas = document.createElement('canvas');
  coreCanvas.width = Math.round(baseWidth * dpi);
  coreCanvas.height = Math.round(baseHeight * dpi);
  const coreCtx = coreCanvas.getContext('2d');
  if (coreCtx) {
    coreCtx.scale(dpi, dpi);
    coreCtx.clearRect(0, 0, baseWidth, baseHeight);
    coreCtx.shadowBlur = 0;
    renderSequence(coreCtx, textColor || '#FFF7FB');
  }

  const coreTexture = new THREE.CanvasTexture(coreCanvas);
  coreTexture.colorSpace = THREE.SRGBColorSpace;
  coreTexture.generateMipmaps = true;
  coreTexture.minFilter = THREE.LinearMipmapLinearFilter;
  coreTexture.magFilter = THREE.LinearFilter;
  coreTexture.anisotropy = 8;

  // 2. Soft feathery rose-pink outer bloom halo (never blurs letters into blobs)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = Math.round(baseWidth * 1.6);
  haloCanvas.height = Math.round(baseHeight * 1.6);
  const haloCtx = haloCanvas.getContext('2d');
  if (haloCtx) {
    haloCtx.scale(1.6, 1.6);
    haloCtx.clearRect(0, 0, baseWidth, baseHeight);

    const spread = Math.max(0.15, Math.min(1.2, glowSpread));
    const drawPass = (blur: number, alpha: number) => {
      haloCtx.save();
      haloCtx.shadowColor = '#FFFFFF';
      haloCtx.shadowBlur = blur;
      haloCtx.shadowOffsetX = 0;
      haloCtx.shadowOffsetY = 0;
      renderSequence(haloCtx, `rgba(255, 255, 255, ${alpha})`);
      haloCtx.restore();
    };

    drawPass(Math.round(18 + 18 * spread), 0.34);
    drawPass(Math.round(8 + 9 * spread), 0.54);
    drawPass(Math.round(3 + 3 * spread), 0.78);
  }

  const haloTexture = new THREE.CanvasTexture(haloCanvas);
  haloTexture.generateMipmaps = true;
  haloTexture.minFilter = THREE.LinearMipmapLinearFilter;
  haloTexture.magFilter = THREE.LinearFilter;
  haloTexture.anisotropy = 8;

  return {
    coreTexture,
    haloTexture,
    aspect: baseWidth / baseHeight,
    textFillRatio: fontSize / baseHeight,
  };
}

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
    sy = (sh - sHeight) * 0.44;
  }
  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

/**
 * Generates an authentic Polaroid print texture matching crop_polaroid.png:
 * - Warm cream-white paper frame (4:5 portrait ratio)
 * - Thin uniform side/top margins & classic thick bottom Polaroid chin
 * - Centered small solid pink heart in the bottom Polaroid margin
 */
export async function createPolaroidPrintTexture(
  photoUrl: string,
  frameColor = '#FAF6F2',
  heartColor = '#E0638D'
): Promise<THREE.CanvasTexture> {
  const width = 440;
  const height = 540;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const pad = 6;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;

    // Cream Polaroid paper base with subtle crisp edge
    ctx.fillStyle = frameColor || '#FAF6F2';
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 6);
    ctx.fill();

    const sideBorder = 26;
    const topBorder = 26;
    const bottomChin = 104;
    const photoX = pad + sideBorder;
    const photoY = pad + topBorder;
    const photoW = cardW - sideBorder * 2;
    const photoH = cardH - topBorder - bottomChin;

    // Photo interior
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();

    if (photoUrl) {
      try {
        const img = await loadImageElement(photoUrl);
        drawCoverImage(ctx, img, photoX, photoY, photoW, photoH);
      } catch {
        const fallbackGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoW, photoY + photoH);
        fallbackGrad.addColorStop(0, '#f7d6e0');
        fallbackGrad.addColorStop(1, '#e7a9be');
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(photoX, photoY, photoW, photoH);
      }
    } else {
      ctx.fillStyle = '#f3d8e2';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
    ctx.restore();

    // Subtle inner hairline shadow around photo print recess
    ctx.strokeStyle = 'rgba(40, 20, 24, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(photoX, photoY, photoW, photoH);

    // Centered cute pink heart inside bottom Polaroid margin
    const heartCx = width * 0.5;
    const heartCy = pad + cardH - bottomChin * 0.5;
    ctx.fillStyle = heartColor || '#E0638D';
    drawHeartPath(ctx, heartCx, heartCy, 22);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tiny crisp pinpoint star sprite texture (pure starlight without bloated glow).
 */
export function createPinpointStarTexture(): THREE.CanvasTexture {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 240, 248, 0.85)');
    grad.addColorStop(0.55, 'rgba(255, 210, 232, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  return tex;
}
