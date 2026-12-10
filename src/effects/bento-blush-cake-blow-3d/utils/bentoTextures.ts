import * as THREE from 'three';

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const mix = (c: number) =>
    amount >= 0 ? Math.round(c + (255 - c) * amount) : Math.round(c * (1 + amount));

  const nr = Math.max(0, Math.min(255, mix(r)));
  const ng = Math.max(0, Math.min(255, mix(g)));
  const nb = Math.max(0, Math.min(255, mix(b)));
  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
}

function drawCreamyPipedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  icingColor: string
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft warm shadow on pink frosting
  ctx.fillStyle = 'rgba(130, 62, 72, 0.36)';
  ctx.fillText(text, x + 3, y + 4);

  // Thick buttercream pipe outline
  ctx.lineWidth = 6.5;
  ctx.strokeStyle = shadeHex(icingColor, -0.14);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);

  ctx.fillStyle = icingColor;
  ctx.fillText(text, x, y);

  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.5;
  ctx.fillText(text, x - 1.2, y - 1.5);
  ctx.restore();
}

/**
 * Korean bento cake top frosting: cream-vanilla base with soft airbrushed pink blush halo
 * and thick buttercream piped Name + Age ("Ngọc Huyền / 21!") in the center.
 */
export function createBentoTopTexture(
  cakeBaseColor: string,
  blushCenterColor: string,
  icingColor: string,
  recipientName: string,
  age: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    ctx.fillStyle = cakeBaseColor;
    ctx.fillRect(0, 0, size, size);

    // Soft airbrushed pink blush center
    const blushGrad = ctx.createRadialGradient(cx, cy + 16, 45, cx, cy + 16, size * 0.38);
    blushGrad.addColorStop(0, blushCenterColor);
    blushGrad.addColorStop(0.55, shadeHex(blushCenterColor, 0.25));
    blushGrad.addColorStop(1, cakeBaseColor);
    ctx.fillStyle = blushGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle fine buttercream sponge grain speckles
    for (let i = 0; i < 650; i++) {
      const gx = ((i * 197 + 31) % 980) + 22;
      const gy = ((i * 263 + 47) % 980) + 22;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(170, 125, 110, 0.06)';
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tilted playful Korean cake handwriting in the blush center
    ctx.save();
    ctx.translate(cx, cy + 20);
    ctx.rotate(-0.12);

    const words = recipientName.trim().split(/\s+/);
    if (words.length >= 2 && recipientName.trim().length > 8) {
      const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
      const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
      drawCreamyPipedText(
        ctx,
        line1,
        0,
        -68,
        'italic 700 68px "Times New Roman", serif',
        icingColor
      );
      drawCreamyPipedText(
        ctx,
        line2,
        0,
        4,
        'italic 700 68px "Times New Roman", serif',
        icingColor
      );
      drawCreamyPipedText(
        ctx,
        `${age}!`,
        0,
        80,
        'italic 700 76px "Times New Roman", serif',
        icingColor
      );
    } else {
      const nameSize = recipientName.trim().length > 10 ? 64 : 74;
      drawCreamyPipedText(
        ctx,
        recipientName.trim(),
        0,
        -34,
        `italic 700 ${nameSize}px "Times New Roman", serif`,
        icingColor
      );
      drawCreamyPipedText(
        ctx,
        `${age}!`,
        0,
        48,
        'italic 700 76px "Times New Roman", serif',
        icingColor
      );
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
 * Layered sponge + berry cream filling texture for the sliced cake interior cross-section.
 */
export function createCakeSliceInteriorTexture(
  spongeColor = '#f4cb8e',
  fillingColor = '#eb8d9c',
  icingColor = '#fffdf8'
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Outer frosting coat
    ctx.fillStyle = icingColor;
    ctx.fillRect(0, 0, w, h);

    // Inner sponge body inset
    const padX = 22;
    const padY = 20;
    const iw = w - padX * 2;
    const ih = h - padY * 2;

    ctx.fillStyle = spongeColor;
    ctx.fillRect(padX, padY, iw, ih);

    // Subtle porous cake crumb texture
    for (let i = 0; i < 650; i++) {
      const x = padX + ((i * 157 + 13) % iw);
      const y = padY + ((i * 211 + 29) % ih);
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(175, 110, 45, 0.16)' : 'rgba(255, 248, 225, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center strawberry cream + jam layer
    const midY = padY + ih * 0.42;
    ctx.fillStyle = fillingColor;
    ctx.fillRect(padX, midY, iw, ih * 0.18);

    // Whipped cream thin layer under jam
    ctx.fillStyle = icingColor;
    ctx.fillRect(padX, midY + ih * 0.18, iw, ih * 0.08);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createBentoBoxTexture(boxColor: string): THREE.CanvasTexture {
  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = boxColor;
    ctx.fillRect(0, 0, 512, 512);
    // Natural bagasse pulp flecks
    for (let i = 0; i < 900; i++) {
      const x = (i * 173 + 17) % 512;
      const y = (i * 229 + 53) % 512;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(130, 110, 82, 0.09)' : 'rgba(255, 252, 245, 0.14)';
      ctx.fillRect(x, y, 2, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSpiralCandleTexture(
  stripeColor: string,
  baseColor = '#faf4ea'
): THREE.CanvasTexture {
  const canvas = makeCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = stripeColor;
    const stripeCount = 4;
    const step = 512 / stripeCount;
    for (let offset = -512; offset <= 1024; offset += step) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + step * 0.36, 0);
      ctx.lineTo(offset + step * 0.36 + 512, 512);
      ctx.lineTo(offset + 512, 512);
      ctx.closePath();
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

export function createRadialGlowTexture(
  innerRgba: string,
  outerRgba = 'rgba(255, 170, 56, 0)'
): THREE.CanvasTexture {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.35, innerRgba.replace(/[\d.]+\)$/, '0.45)'));
    grad.addColorStop(1, outerRgba);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHeaderTextTexture(
  mainTitle: string,
  subTitle: string,
  textColor: string,
  accentColor: string
): THREE.CanvasTexture {
  const canvas = makeCanvas(1600, 380);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const bgGlow = ctx.createRadialGradient(800, 180, 40, 800, 180, 680);
    bgGlow.addColorStop(0, 'rgba(0, 0, 0, 0.24)');
    bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, 1600, 380);

    const titleSize = mainTitle.length > 42 ? 58 : 68;
    ctx.font = `italic 700 ${titleSize}px "Times New Roman", "Noto Serif", serif`;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = textColor;
    ctx.fillText(mainTitle, 800, 142);

    ctx.font = 'italic 500 42px "Times New Roman", "Noto Serif", serif';
    ctx.shadowBlur = 12;
    ctx.fillStyle = shadeHex(accentColor, 0.35);
    ctx.fillText(subTitle, 800, 240);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPillButtonTexture(
  label: string,
  accentColor: string,
  textColor: string,
  hovered = false,
  fillProgress = 0,
  canvasWidth = 720
): THREE.CanvasTexture {
  const w = canvasWidth;
  const h = 144;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const pad = 12;
    const bw = w - pad * 2;
    const bh = h - pad * 2;
    const r = bh / 2;

    const roundRect = () => {
      ctx.beginPath();
      ctx.moveTo(pad + r, pad);
      ctx.lineTo(pad + bw - r, pad);
      ctx.arc(pad + bw - r, pad + r, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(pad + r, pad + bh);
      ctx.arc(pad + r, pad + r, r, Math.PI / 2, (Math.PI * 3) / 2);
      ctx.closePath();
    };

    roundRect();
    ctx.fillStyle = hovered ? 'rgba(42, 26, 22, 0.92)' : 'rgba(22, 13, 10, 0.82)';
    ctx.fill();

    if (fillProgress > 0.005) {
      ctx.save();
      roundRect();
      ctx.clip();
      const grad = ctx.createLinearGradient(pad, 0, pad + bw, 0);
      grad.addColorStop(0, accentColor);
      grad.addColorStop(1, shadeHex(accentColor, 0.35));
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(pad, pad, bw * Math.min(1, fillProgress), bh);
      ctx.restore();
    }

    roundRect();
    ctx.lineWidth = hovered ? 4.5 : 3;
    ctx.strokeStyle = hovered ? shadeHex(accentColor, 0.35) : accentColor;
    ctx.stroke();

    ctx.font = '600 40px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.fillText(label, w / 2, h / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createExtinguishedCardTexture(
  extinguishedText: string,
  recipientName: string,
  age: number,
  accentColor: string,
  textColor: string
): THREE.CanvasTexture {
  const w = 1400;
  const h = 520;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 460);
    grad.addColorStop(0, 'rgba(28, 17, 13, 0.9)');
    grad.addColorStop(0.55, 'rgba(14, 8, 5, 0.56)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 36px "Times New Roman", serif';
    ctx.fillStyle = shadeHex(accentColor, 0.35);
    ctx.fillText(`🌼  ${recipientName} · ${age}  🌼`, w / 2, 165);

    const msgSize = extinguishedText.length > 34 ? 54 : 66;
    ctx.font = `italic 600 ${msgSize}px "Times New Roman", serif`;
    ctx.shadowColor = 'rgba(255, 220, 165, 0.38)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = textColor;
    ctx.fillText(extinguishedText, w / 2, 275);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
