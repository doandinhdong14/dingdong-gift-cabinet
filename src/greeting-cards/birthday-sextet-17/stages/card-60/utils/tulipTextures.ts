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

function drawPipedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  fillColor: string,
  shadowColor: string,
  highlightColor: string
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft cast shadow on frosting
  ctx.fillStyle = shadowColor;
  ctx.fillText(text, x + 2.5, y + 3.5);

  // Outer piped body
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = shadeHex(fillColor, -0.12);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);

  ctx.fillStyle = fillColor;
  ctx.fillText(text, x, y);

  // Glossy piping highlight
  ctx.fillStyle = highlightColor;
  ctx.globalAlpha = 0.45;
  ctx.fillText(text, x - 1.0, y - 1.2);
  ctx.restore();
}

/**
 * Top buttercream surface with palette-knife swirl texture and piped Name + Age + motto.
 */
export function createTulipCakeTopTexture(
  cakeColor: string,
  icingColor: string,
  recipientName: string,
  age: number,
  inscription: string
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx - 80, cy - 110, 40, cx, cy, size * 0.52);
    grad.addColorStop(0, shadeHex(cakeColor, 0.16));
    grad.addColorStop(0.55, cakeColor);
    grad.addColorStop(1, shadeHex(cakeColor, -0.12));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric buttercream spatula arcs
    ctx.save();
    for (let i = 0; i < 36; i++) {
      const r = 70 + i * 12;
      ctx.beginPath();
      ctx.arc(cx, cy, r, (i * 0.6) % (Math.PI * 2), (i * 0.6) % (Math.PI * 2) + 2.4);
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(255, 250, 252, 0.09)' : 'rgba(130, 50, 70, 0.06)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
    ctx.restore();

    // Piped buttercream Name + Age in upper-center zone (above tulip bouquet)
    const nameLine = `${recipientName.trim()} · ${age}`;
    const pipeFill = shadeHex(icingColor, 0.04);
    const pipeShadow = 'rgba(105, 28, 46, 0.58)';
    const pipeHighlight = '#ffffff';

    const nameSize = nameLine.length > 18 ? 56 : nameLine.length > 13 ? 66 : 76;
    drawPipedText(
      ctx,
      nameLine,
      cx,
      size * 0.29,
      `italic 700 ${nameSize}px "Times New Roman", serif`,
      pipeFill,
      pipeShadow,
      pipeHighlight
    );

    const motto = (inscription || '').trim();
    if (motto) {
      drawPipedText(
        ctx,
        motto,
        cx,
        size * 0.375,
        'italic 600 34px "Times New Roman", serif',
        shadeHex(cakeColor, -0.42),
        'rgba(255, 240, 244, 0.4)',
        'rgba(255, 255, 255, 0.5)'
      );
    }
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
  spongeColor = '#f5ce93',
  fillingColor = '#e37e93',
  icingColor = '#fff6f5'
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = icingColor;
    ctx.fillRect(0, 0, w, h);

    const padX = 20;
    const padY = 18;
    const iw = w - padX * 2;
    const ih = h - padY * 2;

    ctx.fillStyle = spongeColor;
    ctx.fillRect(padX, padY, iw, ih);

    for (let i = 0; i < 700; i++) {
      const x = padX + ((i * 157 + 13) % iw);
      const y = padY + ((i * 211 + 29) % ih);
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(175, 110, 45, 0.16)' : 'rgba(255, 248, 225, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two layers of strawberry cream & whipped buttercream
    ctx.fillStyle = fillingColor;
    ctx.fillRect(padX, padY + ih * 0.34, iw, ih * 0.14);
    ctx.fillStyle = icingColor;
    ctx.fillRect(padX, padY + ih * 0.48, iw, ih * 0.08);
    ctx.fillStyle = fillingColor;
    ctx.fillRect(padX, padY + ih * 0.64, iw, ih * 0.12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Horizontal buttercream spatula texture for the cylindrical side wall.
 */
export function createButtercreamSideTexture(cakeColor: string): THREE.CanvasTexture {
  const canvas = makeCanvas(1024, 256);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, shadeHex(cakeColor, 0.14));
    grad.addColorStop(0.5, cakeColor);
    grad.addColorStop(1, shadeHex(cakeColor, -0.14));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    for (let y = 8; y < 252; y += 9) {
      ctx.fillStyle =
        y % 18 === 8 ? 'rgba(255, 250, 252, 0.08)' : 'rgba(120, 46, 65, 0.055)';
      ctx.fillRect(0, y, 1024, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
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

    // Subtle soft backdrop glow behind text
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
    ctx.fillStyle = hovered ? 'rgba(38, 18, 28, 0.94)' : 'rgba(20, 10, 16, 0.84)';
    ctx.fill();

    if (fillProgress > 0.005) {
      ctx.save();
      roundRect();
      ctx.clip();
      const grad = ctx.createLinearGradient(pad, 0, pad + bw, 0);
      grad.addColorStop(0, accentColor);
      grad.addColorStop(1, shadeHex(accentColor, 0.35));
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.45;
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

    // Fully feathered radial glow that reaches 0 alpha well before canvas edges
    const grad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 460);
    grad.addColorStop(0, 'rgba(18, 8, 14, 0.88)');
    grad.addColorStop(0.55, 'rgba(12, 5, 9, 0.55)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 36px "Times New Roman", serif';
    ctx.fillStyle = shadeHex(accentColor, 0.35);
    ctx.fillText(`✦  ${recipientName} · ${age}  ✦`, w / 2, 165);

    const msgSize = extinguishedText.length > 34 ? 54 : 66;
    ctx.font = `italic 600 ${msgSize}px "Times New Roman", serif`;
    ctx.shadowColor = 'rgba(255, 210, 150, 0.38)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = textColor;
    ctx.fillText(extinguishedText, w / 2, 275);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
