import * as THREE from 'three';

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Creates a crisp diagonal candy-stripe texture for the birthday candle.
 */
export function createSpiralCandleTexture(
  stripeColor = '#9A8CF5',
  baseColor = '#FFFFFF'
): THREE.CanvasTexture {
  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = stripeColor;
    // Draw seamless diagonal stripes wrapping cleanly around UV X
    const stripeCount = 4;
    const step = 512 / stripeCount;
    for (let offset = -512; offset <= 1024; offset += step) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + step * 0.42, 0);
      ctx.lineTo(offset + step * 0.42 + 512, 512);
      ctx.lineTo(offset + 512, 512);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle soft vertical wax highlight gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, 'rgba(255, 252, 240, 0.35)');
    grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.0)');
    grad.addColorStop(1, 'rgba(120, 100, 160, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a warm baked sponge crumb texture so the cake tiers look delicious up close.
 */
export function createSpongeTexture(spongeColor: string): THREE.CanvasTexture {
  const canvas = createCanvas(512, 256);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = spongeColor;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle toasted top/bottom bake gradient
    const bakeGrad = ctx.createLinearGradient(0, 0, 0, 256);
    bakeGrad.addColorStop(0, 'rgba(180, 105, 45, 0.16)');
    bakeGrad.addColorStop(0.2, 'rgba(255, 240, 210, 0.06)');
    bakeGrad.addColorStop(0.8, 'rgba(255, 240, 210, 0.04)');
    bakeGrad.addColorStop(1, 'rgba(165, 90, 35, 0.18)');
    ctx.fillStyle = bakeGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Deterministic fine crumb pores
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < 1400; i++) {
      const x = rand() * 512;
      const y = rand() * 256;
      const r = 0.6 + rand() * 1.6;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(145, 78, 25, 0.11)' : 'rgba(255, 246, 224, 0.12)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders crisp editorial serif+italic "Happy Birthday!" typography matching the video.
 */
export function createHeadlineTexture(
  prefix: string,
  accent: string,
  subtitle: string,
  headlineColor: string,
  accentColor: string
): THREE.CanvasTexture {
  const canvas = createCanvas(2048, 560);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cleanPrefix = (prefix || 'Happy').trim();
    const cleanAccent = (accent || 'Birthday!').trim();

    const prefixFont = '700 176px "Georgia", "Times New Roman", serif';
    const accentFont = 'italic 600 176px "Georgia", "Times New Roman", serif';

    ctx.textBaseline = 'middle';
    ctx.font = prefixFont;
    const prefixW = ctx.measureText(cleanPrefix).width;
    ctx.font = accentFont;
    const accentW = ctx.measureText(cleanAccent).width;
    const gap = cleanPrefix && cleanAccent ? 38 : 0;
    const totalW = prefixW + gap + accentW;
    const startX = (canvas.width - totalW) * 0.5;
    const lineY = subtitle.trim() ? 225 : 275;

    // Soft ambient shadow for legibility over light or dark studio backgrounds
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.10)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;

    if (cleanPrefix) {
      ctx.font = prefixFont;
      ctx.fillStyle = headlineColor;
      ctx.textAlign = 'left';
      ctx.fillText(cleanPrefix, startX, lineY);
    }

    if (cleanAccent) {
      ctx.font = accentFont;
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'left';
      ctx.fillText(cleanAccent, startX + prefixW + gap, lineY);
    }
    ctx.restore();

    if (subtitle && subtitle.trim().length > 0) {
      ctx.save();
      ctx.font = '500 44px "Georgia", "Segoe UI", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.85;
      ctx.fillText(subtitle.trim(), canvas.width * 0.5, 392);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders a celebratory 3D wish card panel texture.
 */
export function createWishCardTexture(
  message: string,
  headlineColor: string,
  accentColor: string
): THREE.CanvasTexture {
  const canvas = createCanvas(1280, 520);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Frosted card body
    const pad = 24;
    const w = canvas.width - pad * 2;
    const h = canvas.height - pad * 2;
    const r = 42;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, w, h, r);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.94)';
    ctx.shadowColor = 'rgba(45, 36, 54, 0.16)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.restore();

    // Inner delicate border
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad + 14, pad + 14, w - 28, h - 28, r - 10);
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Top small badge
    ctx.save();
    ctx.font = 'italic 600 34px "Georgia", serif';
    ctx.fillStyle = accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦  Birthday Wish  ✦', canvas.width / 2, 92);
    ctx.restore();

    // Word-wrapped message body
    ctx.save();
    ctx.font = '500 44px "Georgia", "Segoe UI", serif';
    ctx.fillStyle = headlineColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const words = (message || '').trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    const maxLineWidth = w - 140;

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxLineWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const trimmedLines = lines.slice(0, 4);
    const lineHeight = 62;
    const startY = 278 - ((trimmedLines.length - 1) * lineHeight) * 0.5;
    trimmedLines.forEach((line, i) => {
      ctx.fillText(line, canvas.width / 2, startY + i * lineHeight);
    });
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a soft radial glow / shadow sprite texture.
 */
export function createRadialGlowTexture(innerRgba: string, outerRgba = 'rgba(255,255,255,0)'): THREE.CanvasTexture {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.45, innerRgba.replace(/[\d.]+\)$/, '0.35)'));
    grad.addColorStop(1, outerRgba);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export type MedallionIconKind = 'replay' | 'celebrate' | 'wish';

/**
 * Renders crisp minimal circular pill button icons matching the video's bottom medallions.
 */
export function createMedallionIconTexture(
  kind: MedallionIconKind,
  accentColor: string,
  hovered: boolean
): THREE.CanvasTexture {
  const canvas = createCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Circle fill + crisp subtle ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.fillStyle = hovered ? '#FFFFFF' : 'rgba(255, 253, 249, 0.92)';
    ctx.shadowColor = hovered ? 'rgba(168, 121, 139, 0.36)' : 'rgba(45, 36, 54, 0.14)';
    ctx.shadowBlur = hovered ? 22 : 12;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.strokeStyle = hovered ? accentColor : 'rgba(168, 121, 139, 0.35)';
    ctx.lineWidth = hovered ? 7 : 4.5;
    ctx.stroke();

    ctx.strokeStyle = hovered ? accentColor : '#574B60';
    ctx.fillStyle = hovered ? accentColor : '#574B60';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (kind === 'replay') {
      // Circular replay arrow
      ctx.beginPath();
      ctx.arc(128, 128, 42, -Math.PI * 0.65, Math.PI * 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(96, 74);
      ctx.lineTo(124, 84);
      ctx.lineTo(106, 106);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'celebrate') {
      // Sparkle / Flame burst icon
      ctx.beginPath();
      ctx.moveTo(128, 70);
      ctx.quadraticCurveTo(140, 114, 184, 128);
      ctx.quadraticCurveTo(140, 142, 128, 186);
      ctx.quadraticCurveTo(116, 142, 72, 128);
      ctx.quadraticCurveTo(116, 114, 128, 70);
      ctx.closePath();
      ctx.fill();
    } else {
      // Wish envelope / heart-note icon
      ctx.beginPath();
      ctx.roundRect(78, 92, 100, 72, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(82, 98);
      ctx.lineTo(128, 134);
      ctx.lineTo(174, 98);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
