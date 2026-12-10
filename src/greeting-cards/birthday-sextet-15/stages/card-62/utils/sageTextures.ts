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

function drawPipedSageText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  sageColor: string
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = 'rgba(65, 78, 55, 0.28)';
  ctx.fillText(text, x + 2.5, y + 3.5);

  ctx.lineWidth = 4.5;
  ctx.strokeStyle = shadeHex(sageColor, -0.18);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);

  ctx.fillStyle = sageColor;
  ctx.fillText(text, x, y);

  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.25;
  ctx.fillText(text, x - 1, y - 1);
  ctx.restore();
}

/**
 * Top cream surface with cursive piped "happy birthday" + Name & Age.
 */
export function createSageTopTexture(
  creamColor: string,
  sageColor: string,
  recipientName: string,
  age: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(460, 460, 60, 512, 512, 520);
    grad.addColorStop(0, shadeHex(creamColor, 0.14));
    grad.addColorStop(1, shadeHex(creamColor, -0.06));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(465, 455);
    ctx.rotate(-0.07);

    drawPipedSageText(
      ctx,
      'happy birthday',
      0,
      -52,
      'italic 700 66px "Times New Roman", serif',
      shadeHex(sageColor, -0.18)
    );

    const nameAge = `${recipientName.trim()} · ${age}`;
    const sz = nameAge.length > 18 ? 50 : 62;
    drawPipedSageText(
      ctx,
      nameAge,
      0,
      28,
      `italic 700 ${sz}px "Times New Roman", serif`,
      shadeHex(sageColor, -0.28)
    );
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Cylindrical side wall with cream top and organic wavy sage-green frosting waves on lower half.
 */
export function createSageSideTexture(creamColor: string, sageColor: string): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = creamColor;
    ctx.fillRect(0, 0, w, h);

    // Lower sage wave layer
    const drawWave = (baseY: number, amp: number, freq: number, phase: number, color: string) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const t = (x / w) * Math.PI * 2;
        const y = baseY + Math.sin(t * freq + phase) * amp + Math.cos(t * freq * 2 - phase) * (amp * 0.35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    // Thin decorative sage line wave above main wave
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const t = (x / w) * Math.PI * 2;
      const y = 178 + Math.sin(t * 4 + 0.5) * 26 + Math.cos(t * 7) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = sageColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    drawWave(215, 28, 4, 0.2, sageColor);
    drawWave(278, 22, 5, 1.4, shadeHex(sageColor, -0.14));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sage-green round/oval fondant plaque ("have a nice day ♡").
 */
export function createPlaqueTexture(sageColor: string, text: string): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 160, 20, 256, 160, 260);
    grad.addColorStop(0, shadeHex(sageColor, 0.08));
    grad.addColorStop(1, shadeHex(sageColor, -0.14));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#faf8f2';
    const words = (text || 'have a nice day ♡').trim();
    if (words.length > 14) {
      const mid = Math.ceil(words.length / 2);
      const splitIdx = words.lastIndexOf(' ', mid) > 2 ? words.lastIndexOf(' ', mid) : mid;
      ctx.font = '600 44px "Georgia", serif';
      ctx.fillText(words.slice(0, splitIdx).trim(), w / 2, 128);
      ctx.fillText(words.slice(splitIdx).trim(), w / 2, 186);
    } else {
      ctx.font = '600 48px "Georgia", serif';
      ctx.fillText(words, w / 2, 160);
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
    ctx.fillStyle = hovered ? 'rgba(24, 38, 28, 0.92)' : 'rgba(12, 20, 15, 0.82)';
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
    grad.addColorStop(0, 'rgba(14, 24, 17, 0.9)');
    grad.addColorStop(0.55, 'rgba(6, 10, 7, 0.56)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 36px "Times New Roman", serif';
    ctx.fillStyle = shadeHex(accentColor, 0.35);
    ctx.fillText(`🧸  ${recipientName} · ${age}  🧸`, w / 2, 165);

    const msgSize = extinguishedText.length > 34 ? 54 : 66;
    ctx.font = `italic 600 ${msgSize}px "Times New Roman", serif`;
    ctx.shadowColor = 'rgba(255, 225, 170, 0.38)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = textColor;
    ctx.fillText(extinguishedText, w / 2, 275);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
