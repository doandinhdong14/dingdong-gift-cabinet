export type Card70Phase =
  | 'cube'
  | 'focus'
  | 'cake'
  | 'blowing'
  | 'cutting'
  | 'splitting'
  | 'letter'
  | 'closing'
  | 'celebrate';

export interface SlashLine {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  angleRad: number;
}

export interface TornEdgePoints {
  polygonCss: string;
}

/**
 * Generates an organic deterministic torn-paper clip-path polygon so the
 * cream letter parchment sits jaggedly inside the dark burgundy modal border.
 */
export function buildTornPaperClipPath(seed = 70): string {
  const rand = (n: number) => {
    const s = Math.sin(seed * 91.7 + n * 17.3) * 43758.5453;
    return s - Math.floor(s);
  };

  const pts: string[] = [];
  const stepsH = 38;
  const stepsV = 22;

  // Top edge (left -> right)
  for (let i = 0; i <= stepsH; i++) {
    const x = (i / stepsH) * 100;
    const y = 0.25 + rand(i + 1) * 1.45;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= stepsV; i++) {
    const y = (i / stepsV) * 100;
    const x = 99.75 - rand(i + 101) * 1.35;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Bottom edge (right -> left)
  for (let i = stepsH - 1; i >= 0; i--) {
    const x = (i / stepsH) * 100;
    const y = 99.75 - rand(i + 201) * 1.45;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Left edge (bottom -> top)
  for (let i = stepsV - 1; i >= 1; i--) {
    const y = (i / stepsV) * 100;
    const x = 0.25 + rand(i + 301) * 1.35;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  return `polygon(${pts.join(', ')})`;
}

/**
 * Checks whether a screen-space swipe segment [x1,y1]->[x2,y2] has enough length
 * and intersects (or passes close to) the cake target rectangle.
 */
export function isValidCakeSlash(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cakeRect: { left: number; right: number; top: number; bottom: number }
): boolean {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 42) return false;

  // Sample 9 points along the swipe and check if any lands inside padded cake bounds
  const padX = Math.max(24, (cakeRect.right - cakeRect.left) * 0.14);
  const padY = Math.max(20, (cakeRect.bottom - cakeRect.top) * 0.14);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (
      px >= cakeRect.left - padX &&
      px <= cakeRect.right + padX &&
      py >= cakeRect.top - padY &&
      py <= cakeRect.bottom + padY
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Computes typewriter substrings for header + body message sequentially.
 */
export function computeSequentialTypewriter(
  title: string,
  body: string,
  elapsedSec: number,
  charsPerSec: number
): { titleVisible: string; bodyVisible: string; finished: boolean } {
  const safeSpeed = Math.max(4, charsPerSec);
  const titleChars = Array.from(title);
  const bodyChars = Array.from(body);

  // Title types slightly faster (about 1.15x) after 0.2s initial settle
  const t = Math.max(0, elapsedSec - 0.18);
  const totalTitleTime = titleChars.length / (safeSpeed * 1.15);
  const titleCount = Math.min(titleChars.length, Math.floor(t * safeSpeed * 1.15));
  const bodyElapsed = Math.max(0, t - totalTitleTime - 0.15);
  const bodyCount = Math.min(bodyChars.length, Math.floor(bodyElapsed * safeSpeed));

  return {
    titleVisible: titleChars.slice(0, titleCount).join(''),
    bodyVisible: bodyChars.slice(0, bodyCount).join(''),
    finished: titleCount >= titleChars.length && bodyCount >= bodyChars.length,
  };
}
