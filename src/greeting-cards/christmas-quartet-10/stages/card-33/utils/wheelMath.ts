import { createSeededRandom } from '../../../shared/motionAndShaders';

export interface WheelRollState {
  continuousDay: number;
  progress: number;
  isLocked: boolean;
  lockElapsed: number;
}

export interface WheelRow {
  slotIndex: number;
  day: number;
  offset: number;
  yPx: number;
  scale: number;
  opacity: number;
  isFocus: boolean;
}

export interface QuietSparkle {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
  isAccent: boolean;
}

export function wrapDay(dayIndex: number): number {
  const mod = (((dayIndex - 1) % 31) + 31) % 31;
  return mod + 1;
}

/**
 * Splits a greeting phrase into 1 or 2 visually balanced lines.
 */
export function splitHeadlineLines(rawText: string): string[] {
  const clean = rawText.trim() || 'Happy Birthday';
  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];
  if (words.length === 2) return [words[0], words[1]];

  let bestIdx = Math.ceil(words.length / 2);
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    const b = words.slice(i).join(' ').length;
    const diff = Math.abs(a - b);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
}

/**
 * Computes smooth 2D vertical wheel deceleration and lock state.
 */
export function computeWheelRollState(
  elapsedSeconds: number,
  spinDuration: number,
  targetDay: number,
  spinSteps: number,
  isSpinning: boolean
): WheelRollState {
  const safeDuration = Math.max(0.6, spinDuration);
  const startDay = targetDay - spinSteps;

  if (!isSpinning) {
    return {
      continuousDay: startDay,
      progress: 0,
      isLocked: false,
      lockElapsed: 0,
    };
  }

  const clampedTime = Math.max(0, elapsedSeconds);
  const rawProgress = Math.min(1, clampedTime / safeDuration);
  const inv = 1 - rawProgress;
  const eased = 1 - Math.pow(inv, 3.2);

  const isLocked = rawProgress >= 1;
  const lockElapsed = isLocked ? Math.max(0, clampedTime - safeDuration) : 0;

  return {
    continuousDay: isLocked ? targetDay : startDay + eased * spinSteps,
    progress: rawProgress,
    isLocked,
    lockElapsed,
  };
}

/**
 * Computes clean 2D vertical slot positions (-2..+2 around center) matching the video layout.
 */
export function getVisibleWheelRows(
  continuousDay: number,
  targetDay: number,
  isLocked: boolean,
  rowSpacingPx = 68,
  halfRange = 2
): WheelRow[] {
  const centerIdx = Math.round(continuousDay);
  const rows: WheelRow[] = [];

  for (let i = -halfRange; i <= halfRange; i++) {
    const slotIdx = centerIdx + i;
    const offset = slotIdx - continuousDay;
    const dist = Math.abs(offset);

    if (dist > halfRange + 0.65) continue;

    // Positive offset sits below center (+y), negative offset sits above center (-y)
    const yPx = offset * rowSpacingPx;
    const isFocus = isLocked && dist < 0.2 && wrapDay(slotIdx) === targetDay;

    const falloff = Math.max(0, 1 - dist / (halfRange + 0.6));
    const baseOpacity = Math.pow(falloff, 1.55);
    const opacity = isFocus ? 1 : baseOpacity * (isLocked ? 0.52 : 0.88);
    const scale = isFocus ? 1.0 : 0.72 + falloff * 0.22;

    rows.push({
      slotIndex: slotIdx,
      day: wrapDay(slotIdx),
      offset,
      yPx,
      scale,
      opacity,
      isFocus,
    });
  }

  return rows;
}

/**
 * Generates deterministic positions for a few quiet, small 4-point sparkles.
 */
export function generateQuietSparkles(count: number, seed: number): QuietSparkle[] {
  const safeCount = Math.max(0, Math.min(20, Math.round(count)));
  const rng = createSeededRandom(seed + 41);
  const items: QuietSparkle[] = [];

  for (let i = 0; i < safeCount; i++) {
    // Place gently around the outer safe margin away from center text
    const sideLeft = i % 2 === 0;
    const leftPct = sideLeft ? 10 + rng() * 24 : 66 + rng() * 24;
    const topPct = 14 + rng() * 72;

    items.push({
      id: i,
      leftPct,
      topPct,
      sizePx: 8 + Math.round(rng() * 7),
      delaySec: -(rng() * 4.5),
      durationSec: 2.8 + rng() * 2.2,
      isAccent: i % 3 === 1,
    });
  }

  return items;
}
