import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { AssetConfig } from '../../types';
import { CARD12_THEMES, Card12OccasionTheme, Card12BackgroundMode } from './types';
import './Card12.css';

export interface Card12Props {
  config?: AssetConfig;
  color?: string;
  roughness?: number;
  metalness?: number;
  paused?: boolean;
  quality?: 'low' | 'high';
}

interface BackgroundParticle {
  id: number;
  leftPct: number;
  topPct: number;
  size: number;
  durSec: number;
  delaySec: number;
  swayPx: number;
  maxOpacity: number;
  variant: number;
  color?: string;
}

interface MiniCharmSlot {
  id: number;
  leftPct: number;
  topPct: number;
  size: number;
  rotateDeg: number;
  durSec: number;
  delaySec: number;
  kindIndex: number;
}

// Sparse, small perimeter slots (never overlap the heart or bottom title)
const MINI_CHARM_SLOTS: MiniCharmSlot[] = [
  { id: 0, leftPct: 8, topPct: 18, size: 19, rotateDeg: -12, durSec: 6.2, delaySec: -1.1, kindIndex: 0 },
  { id: 1, leftPct: 88, topPct: 20, size: 18, rotateDeg: 14, durSec: 7.0, delaySec: -2.4, kindIndex: 1 },
  { id: 2, leftPct: 12, topPct: 46, size: 16, rotateDeg: 8, durSec: 5.8, delaySec: -0.7, kindIndex: 2 },
  { id: 3, leftPct: 85, topPct: 48, size: 17, rotateDeg: -10, durSec: 6.6, delaySec: -3.2, kindIndex: 0 },
  { id: 4, leftPct: 9, topPct: 72, size: 18, rotateDeg: -6, durSec: 7.4, delaySec: -1.8, kindIndex: 1 },
  { id: 5, leftPct: 89, topPct: 70, size: 16, rotateDeg: 10, durSec: 6.1, delaySec: -2.9, kindIndex: 2 },
];

const CONFETTI_COLORS_DARK = ['#D8BC82', '#D8C7D8', '#D8A2B2', '#B5B8D4', '#E4D8C0'];
const CONFETTI_COLORS_LIGHT = ['#E89BB5', '#E6B87A', '#9CC4D8', '#C6A8DE', '#F0A899'];

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/** Delicate 6-arm vector snowflake */
const SnowflakeSvg: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="2" fill={color} />
  </svg>
);

/** Soft vector rose petal / mini heart silhouette for Valentine */
const ValentinePetalSvg: React.FC<{ size: number; color: string; isPetal: boolean }> = ({
  size,
  color,
  isPetal,
}) =>
  isPetal ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3C16.5 5.5 19 10 17.5 15C16.2 19.2 12 21 12 21C12 21 7.8 19.2 6.5 15C5 10 7.5 5.5 12 3Z"
        fill={color}
      />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 4 14.8 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.5C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 14.8 12 20.5 12 20.5Z"
        stroke={color}
        strokeWidth="1.5"
        fill={`${color}44`}
      />
    </svg>
  );

/** Subtle 4-point twilight sparkle / mini heart glint for Flirt */
const FlirtSparkSvg: React.FC<{ size: number; color: string; isStar: boolean }> = ({
  size,
  color,
  isStar,
}) =>
  isStar ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        fill={color}
      />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 4 14.8 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.5C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 14.8 12 20.5 12 20.5Z"
        fill={color}
      />
    </svg>
  );

/** Sparse, small themed decorative charm SVGs (snowflakes, candy canes, lollipops, etc.) */
const MiniCharmSvg: React.FC<{
  theme: Card12OccasionTheme;
  kindIndex: number;
  size: number;
  mode: Card12BackgroundMode;
}> = ({ theme, kindIndex, size, mode }) => {
  const isLight = mode === 'light';

  if (theme === 'christmas') {
    if (kindIndex === 0) {
      // Detailed mini snowflake
      const c = isLight ? '#5E9BA0' : '#CFE3E6';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2V22M2 12H22M5 5L19 19M19 5L5 19" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 9.5L7 12L4.5 14.5M19.5 9.5L17 12L19.5 14.5" stroke={c} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    }
    if (kindIndex === 1) {
      // Cute mini candy cane (kẹo gậy Giáng Sinh)
      const stripe = isLight ? '#C94B5C' : '#E0858E';
      const base = isLight ? '#FFF8F6' : '#E8DDD5';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 21V9.5C15 6.8 12.8 4.8 10.2 4.8C7.6 4.8 5.6 6.8 5.6 9.3"
            stroke={base}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M15 18L15 15.5M15 13L15 10.5M13.5 6.4L11.2 5.1M7.4 6.2L6.1 8.3"
            stroke={stripe}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    // Mini Christmas bauble
    const bauble = isLight ? '#D47B6A' : '#D9B98A';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3V6M9.5 6H14.5" stroke={bauble} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="12" cy="13.5" r="6" stroke={bauble} strokeWidth="1.5" fill={`${bauble}28`} />
        <path d="M8 13.5C9.5 12 14.5 15 16 13.5" stroke={bauble} strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'birthday') {
    if (kindIndex === 0) {
      // Swirl lollipop (kẹo mút xoắn)
      const candy = isLight ? '#DF6B97' : '#E8A5BC';
      const swirl = isLight ? '#FFF8FA' : '#F8E6EE';
      const stick = isLight ? '#B6957E' : '#C9B3A3';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <line x1="12" y1="14" x2="12" y2="22" stroke={stick} strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="12" cy="9" r="5.5" fill={candy} fillOpacity="0.88" />
          <path d="M12 9C12 7.8 13.3 7.5 13.8 8.6C14.3 9.9 12.8 11.4 11.2 11C9.4 10.6 8.8 8.4 9.8 6.8" stroke={swirl} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    }
    if (kindIndex === 1) {
      // Mini cupcake
      const frost = isLight ? '#E68CAE' : '#E3A4BD';
      const cup = isLight ? '#D9A773' : '#C9A878';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7 13H17L15.6 20H8.4L7 13Z" stroke={cup} strokeWidth="1.4" fill={`${cup}33`} strokeLinejoin="round" />
          <path d="M6.5 13C6.5 10.2 8.8 8.2 12 8.2C15.2 8.2 17.5 10.2 17.5 13" stroke={frost} strokeWidth="1.5" fill={`${frost}35`} strokeLinecap="round" />
          <circle cx="12" cy="6.2" r="1.4" fill={frost} />
        </svg>
      );
    }
    // Mini balloon
    const bal = isLight ? '#9A84D4' : '#D9BE8F';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="9.5" rx="4.8" ry="6" stroke={bal} strokeWidth="1.4" fill={`${bal}30`} />
        <path d="M12 15.8C11.2 17.8 13 19.2 12 21.5" stroke={bal} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'valentine') {
    if (kindIndex === 0) {
      // Heart lollipop (kẹo mút hình tim)
      const heart = isLight ? '#D45780' : '#E58BAE';
      const stick = isLight ? '#B6957E' : '#C9B3A3';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <line x1="12" y1="15" x2="12" y2="22" stroke={stick} strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M12 15.5C12 15.5 6.5 11.8 6.5 8C6.5 6.1 8 4.8 9.8 4.8C10.9 4.8 11.7 5.4 12 6.2C12.3 5.4 13.1 4.8 14.2 4.8C16 4.8 17.5 6.1 17.5 8C17.5 11.8 12 15.5 12 15.5Z"
            fill={heart}
            fillOpacity="0.82"
          />
        </svg>
      );
    }
    if (kindIndex === 1) {
      // Tiny love envelope
      const env = isLight ? '#C95E80' : '#DFA0B5';
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="6.5" width="16" height="11" rx="2" stroke={env} strokeWidth="1.4" fill={`${env}22`} />
          <path d="M4.5 7.5L12 13L19.5 7.5" stroke={env} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    }
    // Minimal double mini heart
    const h = isLight ? '#D96B8C' : '#E28EAC';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 18.5C12 18.5 5.5 14 5.5 9.5C5.5 7.3 7.2 5.6 9.3 5.6C10.5 5.6 11.5 6.3 12 7.3C12.5 6.3 13.5 5.6 14.7 5.6C16.8 5.6 18.5 7.3 18.5 9.5C18.5 14 12 18.5 12 18.5Z"
          stroke={h}
          strokeWidth="1.5"
          fill={`${h}28`}
        />
      </svg>
    );
  }

  // Flirt / Crush: Heart lollipop, cute cloud, tiny bow/star
  if (kindIndex === 0) {
    const candy = isLight ? '#B66AC8' : '#D9A7E6';
    const stick = isLight ? '#B6957E' : '#C9B3A3';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <line x1="12" y1="15" x2="12" y2="22" stroke={stick} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M12 15.5C12 15.5 6.5 11.8 6.5 8C6.5 6.1 8 4.8 9.8 4.8C10.9 4.8 11.7 5.4 12 6.2C12.3 5.4 13.1 4.8 14.2 4.8C16 4.8 17.5 6.1 17.5 8C17.5 11.8 12 15.5 12 15.5Z"
          fill={candy}
          fillOpacity="0.82"
        />
      </svg>
    );
  }
  if (kindIndex === 1) {
    // Cute mini cloud
    const cloud = isLight ? '#9D79C2' : '#D5BCEB';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7.5 16.5H17C18.9 16.5 20.5 15 20.5 13.1C20.5 11.3 19.1 9.8 17.3 9.7C16.7 7.4 14.6 5.8 12.1 5.8C9.2 5.8 6.8 8.1 6.7 11C5 11.3 3.8 12.7 3.8 14.3C3.8 15.5 5.4 16.5 7.5 16.5Z"
          stroke={cloud}
          strokeWidth="1.4"
          fill={`${cloud}26`}
        />
      </svg>
    );
  }
  const starC = isLight ? '#D4817B' : '#E8B4A6';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10L12 3Z" stroke={starC} strokeWidth="1.4" fill={`${starC}30`} />
    </svg>
  );
};

/** Minimalist decorative occasion emblem for the top filigree divider */
const OccasionEmblemSvg: React.FC<{ theme: Card12OccasionTheme; color: string }> = ({
  theme,
  color,
}) => {
  if (theme === 'christmas') {
    return <SnowflakeSvg size={14} color={color} />;
  }
  if (theme === 'valentine') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 20.5C12 20.5 4 14.8 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.5C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 14.8 12 20.5 12 20.5Z"
          stroke={color}
          strokeWidth="1.6"
          fill={`${color}33`}
        />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        stroke={color}
        strokeWidth="1.4"
        fill={`${color}33`}
      />
    </svg>
  );
};

/** Delicate curved flourish curl for flanking the emblem */
const FiligreeCurlSvg: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    width="26"
    height="10"
    viewBox="0 0 26 10"
    fill="none"
    aria-hidden="true"
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
  >
    <path
      d="M1 5C7 5 9 1.5 14 2.5C18 3.3 18.5 7.5 22 7.5C24 7.5 25 6 24.5 4.8"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Card12: "Card 12" (ID: card-12)
 *
 * - Exact Card 11 3D heart trajectory displaying 1 recipient name evenly
 * - Decorated, unboxed "Thanks for watching" ending typography placed cleanly below the heart
 * - Two background modes: "dark" (Tối - Dải Ngân Hà) and "light" (Sáng - Cute Pastel)
 * - Sparse, small floating decorative objects (snowflakes, lollipops, candy canes, etc.)
 */
export const Card12: React.FC<Card12Props> = ({
  config,
  paused = false,
  quality = 'high',
}) => {
  const c12 = config?.card12;
  const motion = config?.motion;

  const occasionTheme: Card12OccasionTheme = c12?.occasionTheme || 'valentine';
  const backgroundMode: Card12BackgroundMode = c12?.backgroundMode || 'dark';
  const themeConfig = CARD12_THEMES[occasionTheme] || CARD12_THEMES.valentine;
  const modeTokens = themeConfig[backgroundMode];

  const headline = c12?.headline?.trim() || themeConfig.defaultHeadline;
  const subheadline = c12?.subheadline?.trim() || themeConfig.defaultSubheadline;
  const showCenterpiece = c12?.showCenterpiece ?? true;

  // Enforce a single uniform recipient name around the entire heart (identical rhythm to Card 11)
  const recipientName =
    c12?.text?.trim() ||
    (c12?.phrases && c12.phrases.find((p) => p && p.trim().length > 0)?.trim()) ||
    themeConfig.defaultRecipientName;

  const rawItemCount = c12?.itemCount ?? 100;
  const totalItems = quality === 'low'
    ? Math.min(60, Math.max(10, rawItemCount))
    : Math.min(160, Math.max(10, rawItemCount));

  const speed = c12?.speed ?? 1.0;

  // Ensure readable text color if switching modes cleanly
  const textColor = c12?.textColor || config?.appearance?.color || modeTokens.textColor;
  const glowColor = c12?.glowColor || modeTokens.glowColor;
  const glowIntensity = c12?.glowIntensity ?? (backgroundMode === 'dark' ? 0.45 : 0.2);
  const secondaryColor = c12?.secondaryColor || modeTokens.secondaryColor;
  const useAlternatingColors = c12?.useAlternatingColors ?? false;
  const backgroundAccentIntensity = c12?.backgroundAccentIntensity ?? 0.85;
  const particleDensity = c12?.particleDensity ?? 0.9;
  const tiltAngleDeg = c12?.tiltAngleDeg ?? -30;
  const fontSize = c12?.fontSize ?? 0.95;
  const depth3D = c12?.depth3D ?? 0;
  const heartScale = c12?.heartScale ?? 0.78;
  const autoRotate = (c12?.autoRotate ?? false) || (motion?.spin?.enabled ?? false);
  const autoRotateSpeed =
    c12?.autoRotateSpeed ?? (motion?.spin?.speedDegPerSecond ? motion.spin.speedDegPerSecond / 15 : 0.8);

  // 3D Spatial hand/touch manipulation state
  const [rotX, setRotX] = useState<number>(0);
  const [rotY, setRotY] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1.0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragStartRef = useRef<{ x: number; y: number; startRotX: number; startRotY: number }>({
    x: 0,
    y: 0,
    startRotX: 0,
    startRotY: 0,
  });
  const pinchDistRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!autoRotate || isDragging || paused) return;

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setRotY((prev) => (prev + dt * autoRotateSpeed * 15) % 360);
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [autoRotate, autoRotateSpeed, isDragging, paused]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startRotX: rotX,
      startRotY: rotY,
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [rotX, rotY]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setRotY((dragStartRef.current.startRotY + dx * 0.45) % 360);
    setRotX(Math.max(-85, Math.min(85, dragStartRef.current.startRotX - dy * 0.45)));
  }, [isDragging]);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    setZoom((prev) => Math.max(0.4, Math.min(2.5, prev - e.deltaY * 0.0015)));
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      pinchDistRef.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchDistRef.current !== null) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const newDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const ratio = newDist / pinchDistRef.current;
      setZoom((prev) => Math.max(0.4, Math.min(2.5, prev * ratio)));
      pinchDistRef.current = newDist;
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    pinchDistRef.current = null;
  }, []);

  const handleResetView = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setRotX(0);
    setRotY(0);
    setZoom(1.0);
  }, []);

  // Quiet starfield (more prominent in dark galaxy mode, very soft sparkle dots in light cute mode)
  const stars = useMemo<BackgroundParticle[]>(() => {
    const base = backgroundMode === 'dark' ? 32 : 12;
    const count = quality === 'low' ? Math.round(base * 0.55) : base;
    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      leftPct: seededRandom(idx + 11) * 100,
      topPct: seededRandom(idx + 57) * 100,
      size: 1.2 + seededRandom(idx + 93) * 1.7,
      durSec: 3.0 + seededRandom(idx + 131) * 3.5,
      delaySec: -seededRandom(idx + 177) * 5,
      swayPx: 0,
      maxOpacity: 0.55,
      variant: idx % 2,
    }));
  }, [quality, backgroundMode]);

  // Subtle distant bokeh dots
  const bokehOrbs = useMemo<BackgroundParticle[]>(() => {
    const count = quality === 'low' ? 4 : 8;
    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      leftPct: seededRandom(idx + 211) * 92 + 4,
      topPct: seededRandom(idx + 257) * 85 + 8,
      size: 14 + seededRandom(idx + 301) * 24,
      durSec: 10 + seededRandom(idx + 349) * 8,
      delaySec: -seededRandom(idx + 397) * 8,
      swayPx: (seededRandom(idx + 421) - 0.5) * 24,
      maxOpacity: 0.35,
      variant: idx % 2,
      color: idx % 2 === 0 ? textColor : secondaryColor,
    }));
  }, [quality, textColor, secondaryColor]);

  // Occasion-specific subtle vector particles
  const occasionParticles = useMemo<BackgroundParticle[]>(() => {
    const baseCount = quality === 'low' ? 12 : 22;
    const count = Math.max(6, Math.round(baseCount * particleDensity));
    const isLight = backgroundMode === 'light';
    const confettiSet = isLight ? CONFETTI_COLORS_LIGHT : CONFETTI_COLORS_DARK;

    return Array.from({ length: count }, (_, idx) => {
      let color: string | undefined;
      if (occasionTheme === 'christmas') {
        color = isLight
          ? idx % 3 === 0 ? '#6EA8AC' : '#94C3C7'
          : idx % 3 === 0 ? '#DCE9EA' : '#B9CFD2';
      } else if (occasionTheme === 'birthday') {
        color = confettiSet[idx % confettiSet.length];
      } else if (occasionTheme === 'valentine') {
        color = isLight
          ? idx % 2 === 0 ? '#E37A9F' : '#F2A3BC'
          : idx % 2 === 0 ? '#D47695' : '#B85475';
      } else {
        color = isLight
          ? idx % 2 === 0 ? '#AD7AC9' : '#E5978B'
          : idx % 2 === 0 ? '#C9A4DF' : '#DFA89C';
      }
      return {
        id: idx,
        leftPct: seededRandom(idx + 501) * 96 + 2,
        topPct: seededRandom(idx + 547) * 96,
        size: occasionTheme === 'birthday' ? 4 + seededRandom(idx + 593) * 4 : 8 + seededRandom(idx + 593) * 8,
        durSec: 10 + seededRandom(idx + 631) * 8,
        delaySec: -seededRandom(idx + 683) * 14,
        swayPx: (seededRandom(idx + 727) - 0.5) * 44,
        maxOpacity: isLight ? 0.36 + seededRandom(idx + 773) * 0.25 : 0.28 + seededRandom(idx + 773) * 0.28,
        variant: idx % 3,
        color,
      };
    });
  }, [quality, particleDensity, occasionTheme, backgroundMode]);

  // Exact Card 11 heart trajectory items: 100 items, single uniform recipient name
  const items = useMemo(() => {
    const delayPerItem = 300 / speed;
    return Array.from({ length: totalItems }, (_, idx) => {
      const i = idx + 1;
      const isAlt = useAlternatingColors && idx % 2 === 1;
      const c = isAlt ? secondaryColor : textColor;
      const delayMs = -i * delayPerItem;
      const zOffset = depth3D > 0 ? Math.sin((idx / totalItems) * Math.PI * 2) * depth3D * 120 : 0;

      return { i, text: recipientName, color: c, delayMs, zOffset };
    });
  }, [totalItems, recipientName, useAlternatingColors, secondaryColor, textColor, depth3D, speed]);

  const hDuration = `${10 / speed}s`;
  const vDuration = `${20 / speed}s`;

  const floatY = motion?.float?.enabled
    ? Math.sin(Date.now() * 0.002 * (motion.float.speed || 1)) * (motion.float.amplitude * 40 || 5)
    : 0;
  const heartbeatScale = motion?.heartbeat?.enabled
    ? 1 + Math.sin(Date.now() * 0.007) * (motion.heartbeat.strength || 0.04)
    : 1;

  const visibleCharms = quality === 'low' ? MINI_CHARM_SLOTS.slice(0, 4) : MINI_CHARM_SLOTS;

  return (
    <div
      className={`card12-root card12-mode-${backgroundMode} card12-theme-${occasionTheme} ${paused ? 'card12-paused' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label={`Card 12: ${headline} (${themeConfig.label} - ${backgroundMode})`}
    >
      {/* Multi-layered Occasion Background */}
      <div className="card12-bg-layer" aria-hidden="true">
        <div className="card12-bg-base" />
        {backgroundMode === 'dark' && <div className="card12-galaxy-band" />}
        <div
          className="card12-ambient-mist"
          style={{ opacity: Math.min(1, 0.7 * backgroundAccentIntensity) }}
        />

        {/* Quiet Starfield */}
        {stars.map((star) => (
          <span
            key={`star-${star.id}`}
            className="card12-star"
            style={{
              left: `${star.leftPct}%`,
              top: `${star.topPct}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--dur': `${star.durSec}s`,
              '--delay': `${star.delaySec}s`,
            } as React.CSSProperties}
          />
        ))}

        {/* Soft Distant Bokeh */}
        {bokehOrbs.map((orb) => (
          <span
            key={`bokeh-${orb.id}`}
            className="card12-bokeh"
            style={{
              left: `${orb.leftPct}%`,
              top: `${orb.topPct}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              background: `radial-gradient(circle, ${orb.color}${backgroundMode === 'light' ? '26' : '2e'} 0%, transparent 72%)`,
              '--dur': `${orb.durSec}s`,
              '--delay': `${orb.delaySec}s`,
              '--dx': `${orb.swayPx}px`,
              '--dy': `${-Math.abs(orb.swayPx) - 10}px`,
            } as React.CSSProperties}
          />
        ))}

        {/* Subtle Pine / Snowy Horizon for Christmas */}
        {occasionTheme === 'christmas' && (
          <svg
            className="card12-pine-horizon"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,120 L0,96 L35,70 L58,86 L92,52 L118,82 L145,62 L175,92 L220,88 L260,60 L292,86 L340,76 L390,94 L450,82 L510,96 L580,88 L660,94 L735,72 L770,90 L820,64 L855,88 L910,74 L955,92 L1020,58 L1060,86 L1110,66 L1152,88 L1200,74 L1200,120 Z"
              fill={backgroundMode === 'light' ? '#D5E8E6' : '#03080a'}
            />
          </svg>
        )}

        {/* Occasion-specific subtle vector particles */}
        {occasionParticles.map((p) => {
          if (occasionTheme === 'christmas') {
            return (
              <span
                key={`p-${p.id}`}
                className="card12-particle card12-particle-snow"
                style={{
                  left: `${p.leftPct}%`,
                  '--dur': `${p.durSec}s`,
                  '--delay': `${p.delaySec}s`,
                  '--sway': `${p.swayPx}px`,
                  '--max-op': `${p.maxOpacity}`,
                } as React.CSSProperties}
              >
                {p.variant === 0 ? (
                  <SnowflakeSvg size={p.size} color={p.color || '#DCE9EA'} />
                ) : (
                  <span
                    style={{
                      display: 'block',
                      width: `${Math.max(2, p.size * 0.28)}px`,
                      height: `${Math.max(2, p.size * 0.28)}px`,
                      borderRadius: '50%',
                      backgroundColor: p.color || '#DCE9EA',
                    }}
                  />
                )}
              </span>
            );
          }

          if (occasionTheme === 'birthday') {
            return (
              <span
                key={`p-${p.id}`}
                className={
                  p.variant === 0
                    ? 'card12-particle card12-particle-rise'
                    : 'card12-particle card12-particle-confetti'
                }
                style={{
                  left: `${p.leftPct}%`,
                  width: p.variant === 0 ? `${Math.max(3, p.size * 0.6)}px` : `${p.size}px`,
                  height: p.variant === 0 ? `${Math.max(3, p.size * 0.6)}px` : `${p.size * 1.8}px`,
                  borderRadius: p.variant === 0 ? '50%' : '1px',
                  backgroundColor: p.color,
                  '--dur': `${p.durSec}s`,
                  '--delay': `${p.delaySec}s`,
                  '--sway': `${p.swayPx}px`,
                  '--max-op': `${p.maxOpacity}`,
                } as React.CSSProperties}
              />
            );
          }

          if (occasionTheme === 'valentine') {
            return (
              <span
                key={`p-${p.id}`}
                className="card12-particle card12-particle-rise"
                style={{
                  left: `${p.leftPct}%`,
                  '--dur': `${p.durSec}s`,
                  '--delay': `${p.delaySec}s`,
                  '--sway': `${p.swayPx}px`,
                  '--max-op': `${p.maxOpacity}`,
                } as React.CSSProperties}
              >
                <ValentinePetalSvg
                  size={p.size}
                  color={p.color || '#D47695'}
                  isPetal={p.variant !== 0}
                />
              </span>
            );
          }

          return (
            <span
              key={`p-${p.id}`}
              className="card12-particle card12-particle-rise"
              style={{
                left: `${p.leftPct}%`,
                '--dur': `${p.durSec}s`,
                '--delay': `${p.delaySec}s`,
                '--sway': `${p.swayPx}px`,
                '--max-op': `${p.maxOpacity}`,
              } as React.CSSProperties}
            >
              <FlirtSparkSvg
                size={p.size}
                color={p.color || '#C9A4DF'}
                isStar={p.variant !== 0}
              />
            </span>
          );
        })}

        {/* Sparse, small decorative objects (snowflakes, lollipops, candy canes...) */}
        {visibleCharms.map((slot) => (
          <span
            key={`charm-${slot.id}`}
            className="card12-charm"
            style={{
              left: `${slot.leftPct}%`,
              top: `${slot.topPct}%`,
              opacity: backgroundMode === 'light' ? 0.72 : 0.56,
              '--dur': `${slot.durSec}s`,
              '--delay': `${slot.delaySec}s`,
              '--rot': `${slot.rotateDeg}deg`,
            } as React.CSSProperties}
          >
            <MiniCharmSvg
              theme={occasionTheme}
              kindIndex={slot.kindIndex}
              size={slot.size}
              mode={backgroundMode}
            />
          </span>
        ))}

        <div className="card12-vignette" />
      </div>

      {/* 3D Perspective Stage */}
      <div className="card12-perspective-wrapper">
        <div
          className="card12-3d-stage"
          style={{
            transform: `translate3d(0, ${floatY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom * heartScale * heartbeatScale})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
        >
          <div id="ui">
            {items.map((item) => (
              <div
                key={item.i}
                className="love"
                style={{
                  '--i': item.i,
                  transform: item.zOffset !== 0 ? `translate3d(0, 0, ${item.zOffset}px)` : undefined,
                } as React.CSSProperties}
              >
                <div
                  className="love_horizontal"
                  style={{
                    animationDelay: `${item.delayMs}ms`,
                    animationDuration: hDuration,
                  }}
                >
                  <div
                    className="love_vertical"
                    style={{
                      animationDelay: `${item.delayMs}ms`,
                      animationDuration: vDuration,
                    }}
                  >
                    <div
                      className="love_word"
                      style={{
                        color: item.color,
                        fontSize: `${1.4 * fontSize}rem`,
                        textShadow:
                          glowIntensity > 0
                            ? `0 0 ${8 * glowIntensity}px ${glowColor}${backgroundMode === 'light' ? '66' : '99'}`
                            : 'none',
                        transform: `translateY(-100%) rotate(${tiltAngleDeg}deg)`,
                      }}
                    >
                      {item.text}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decorated, unboxed "Thanks for watching" positioned cleanly below the heart */}
      {showCenterpiece && (
        <div className="card12-ending-footer" style={{ color: modeTokens.ornamentColor }}>
          <div className="card12-ornament-top">
            <span className="card12-ornament-line card12-ornament-line-left" />
            <FiligreeCurlSvg />
            <OccasionEmblemSvg theme={occasionTheme} color={modeTokens.ornamentColor} />
            <FiligreeCurlSvg flip />
            <span className="card12-ornament-line card12-ornament-line-right" />
          </div>

          <div className="card12-title-row">
            <svg className="card12-title-spark" width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" fill={modeTokens.ornamentColor} />
            </svg>
            <h2
              className="card12-ending-title"
              style={{ color: modeTokens.headlineColor }}
            >
              {headline}
            </h2>
            <svg className="card12-title-spark" width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" fill={modeTokens.ornamentColor} />
            </svg>
          </div>

          <svg className="card12-swash-svg" width="190" height="10" viewBox="0 0 190 10" fill="none" aria-hidden="true">
            <path d="M4 5C42 2 72 8 95 5C118 2 148 8 186 5" stroke={modeTokens.ornamentColor} strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.6" />
            <circle cx="95" cy="5" r="1.8" fill={modeTokens.ornamentColor} fillOpacity="0.85" />
          </svg>

          {subheadline && (
            <p
              className="card12-ending-sub"
              style={{ color: modeTokens.subheadlineColor }}
            >
              {subheadline}
            </p>
          )}
        </div>
      )}

      {/* 3D Reset view button (top-right) */}
      {(rotX !== 0 || rotY !== 0 || zoom !== 1.0) && (
        <button
          type="button"
          onClick={handleResetView}
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: backgroundMode === 'light' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(10, 8, 16, 0.72)',
            border: `1px solid ${textColor}55`,
            color: textColor,
            borderRadius: '20px',
            padding: '6px 14px',
            fontSize: '12px',
            cursor: 'pointer',
            backdropFilter: 'blur(6px)',
            zIndex: 10,
          }}
          title="Đặt lại góc nhìn 3D"
        >
          ↺ Góc nhìn chuẩn
        </button>
      )}
    </div>
  );
};

export default Card12;
