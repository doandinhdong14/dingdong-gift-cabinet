import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { EffectProps } from '../../effect-sdk';
import { resolveOccasion, type ArtisticFontStyle, type EffectConfig } from './config';
import { MotifSvg } from './components/MotifSvg';
import { useArtisticFontsRevision } from './utils/fontLoader';
import {
  computeWheelRollState,
  generateQuietSparkles,
  getVisibleWheelRows,
  splitHeadlineLines,
} from './utils/wheelMath';
import './card33.css';

function getFontFamily(style: ArtisticFontStyle): string {
  switch (style) {
    case 'script':
      return '"Pacifico", "Dancing Script", "Brush Script MT", cursive';
    case 'royal-serif':
      return '"Cormorant Garamond", "Playfair Display", Georgia, serif';
    case 'charm':
      return '"Charm", "Dancing Script", Georgia, cursive';
    case 'calligraphy':
    default:
      return '"Dancing Script", "Charm", "Brush Script MT", cursive';
  }
}

function getMonthFontFamily(style: ArtisticFontStyle): string {
  if (style === 'charm') {
    return '"Charm", "Cormorant Garamond", Georgia, cursive';
  }
  return '"Cormorant Garamond", "Playfair Display", Georgia, serif';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(242, 211, 136, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const Overlay: React.FC<EffectProps<EffectConfig>> = ({ config, runtime, emit }) => {
  // Ensure artistic Google Fonts are injected
  useArtisticFontsRevision();

  const resolvedOccasion = useMemo(
    () => resolveOccasion(config.occasion, config.headlineText, config.monthLabel),
    [config.occasion, config.headlineText, config.monthLabel]
  );

  const lines = useMemo(() => splitHeadlineLines(config.headlineText), [config.headlineText]);
  const sparkles = useMemo(
    () => generateQuietSparkles(config.sparkleCount, config.seed),
    [config.sparkleCount, config.seed]
  );

  const [isSpinning, setIsSpinning] = useState<boolean>(() => config.autoStart);
  const [spinNonce, setSpinNonce] = useState<number>(0);
  const [spinTime, setSpinTime] = useState<number>(0);

  const spinTimeRef = useRef<number>(0);
  const prevRunIdRef = useRef<string>(runtime.runId);
  const completedRunRef = useRef<string | null>(null);

  // Replay when runtime.runId changes
  useEffect(() => {
    if (runtime.runId !== prevRunIdRef.current) {
      prevRunIdRef.current = runtime.runId;
      spinTimeRef.current = 0;
      completedRunRef.current = null;
      setSpinTime(0);
      setIsSpinning(true);
      setSpinNonce((n) => n + 1);
    }
  }, [runtime.runId]);

  useEffect(() => {
    if (config.autoStart && !isSpinning) {
      spinTimeRef.current = 0;
      setSpinTime(0);
      setIsSpinning(true);
      setSpinNonce((n) => n + 1);
    }
  }, [config.autoStart, isSpinning]);

  // Smooth RAF wheel rolling loop synced with runtime pause/speed/reducedMotion
  useEffect(() => {
    if (!isSpinning) return;

    if (runtime.reducedMotion) {
      const doneT = config.spinDuration;
      spinTimeRef.current = doneT;
      setSpinTime(doneT);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (!runtime.isPaused && runtime.isVisible) {
        spinTimeRef.current += dt * runtime.speed;
        setSpinTime(spinTimeRef.current);
      }

      if (spinTimeRef.current < config.spinDuration + 0.15) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSpinning, spinNonce, config.spinDuration, runtime.isPaused, runtime.isVisible, runtime.speed, runtime.reducedMotion]);

  const rollState = useMemo(
    () =>
      computeWheelRollState(
        spinTime,
        config.spinDuration,
        config.targetDay,
        config.spinSteps,
        isSpinning
      ),
    [spinTime, config.spinDuration, config.targetDay, config.spinSteps, isSpinning]
  );

  useEffect(() => {
    if (rollState.isLocked && completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({
        type: 'reveal',
        runId: runtime.runId,
        payload: {
          day: config.targetDay,
          monthLabel: config.monthLabel,
          occasion: resolvedOccasion,
        },
      });
      emit({
        type: 'complete',
        runId: runtime.runId,
        payload: {
          day: config.targetDay,
          monthLabel: config.monthLabel,
          occasion: resolvedOccasion,
        },
      });
    }
  }, [rollState.isLocked, runtime.runId, config.targetDay, config.monthLabel, resolvedOccasion, emit]);

  const handleReplay = useCallback(() => {
    spinTimeRef.current = 0;
    completedRunRef.current = null;
    setSpinTime(0);
    setIsSpinning(true);
    setSpinNonce((n) => n + 1);
    emit({ type: 'interaction', name: 'respin' });
  }, [emit]);

  const rows = useMemo(
    () => getVisibleWheelRows(rollState.continuousDay, config.targetDay, rollState.isLocked, 64, 2),
    [rollState.continuousDay, config.targetDay, rollState.isLocked]
  );

  // Header glides in gently near the end of the roll
  const headerVisible = rollState.progress >= 0.55 || rollState.isLocked;
  const lockedReveal = rollState.isLocked;

  const longestLine = Math.max(...lines.map((l) => l.length));
  const headlineSizePx =
    lines.length === 1
      ? longestLine > 16
        ? 44
        : 54
      : longestLine > 13
      ? 42
      : 52;

  const fontWeight = config.fontStyle === 'script' ? 400 : 700;
  const fontStyleCss = config.fontStyle === 'royal-serif' ? 'italic' : 'normal';
  const headlineGradient = `linear-gradient(180deg, #fffdf7 0%, ${config.goldColor} 78%, ${hexToRgba(config.goldColor, 0.85)} 100%)`;
  const softTextGlow =
    config.glowStrength > 0
      ? `0 2px ${Math.round(14 * config.glowStrength)}px ${hexToRgba(config.spotlightColor, 0.35 * config.glowStrength)}`
      : 'none';

  return (
    <div
      className="card33-stage"
      style={{
        background: `radial-gradient(circle at 50% 48%, ${config.backdropHighlightColor} 0%, ${config.backdropColor} 88%)`,
      }}
    >
      {/* Gentle soft halo behind the locked date */}
      <div
        className="card33-soft-halo"
        style={{
          opacity: lockedReveal ? config.glowStrength : config.glowStrength * 0.25,
          background: `radial-gradient(circle, ${hexToRgba(config.spotlightColor, 0.38)} 0%, ${hexToRgba(config.spotlightColor, 0.1)} 48%, transparent 72%)`,
        }}
      />

      {/* Quiet minimal 4-point sparkles */}
      {config.showSparkles && sparkles.length > 0 && (
        <div className="card33-sparkles-layer">
          {sparkles.map((sp) => (
            <svg
              key={sp.id}
              className="card33-sparkle-star"
              viewBox="0 0 24 24"
              style={{
                left: `${sp.leftPct}%`,
                top: `${sp.topPct}%`,
                width: `${sp.sizePx}px`,
                height: `${sp.sizePx}px`,
                animationDelay: `${sp.delaySec}s`,
                animationDuration: `${sp.durationSec}s`,
                animationPlayState: runtime.isPaused || runtime.reducedMotion ? 'paused' : 'running',
              }}
            >
              <path
                d="M12 1 L14.1 9.9 L23 12 L14.1 14.1 L12 23 L9.9 14.1 L1 12 L9.9 9.9 Z"
                fill={sp.isAccent ? config.accentColor : config.goldColor}
              />
            </svg>
          ))}
        </div>
      )}

      <div className="card33-content">
        {/* Artistic Greeting + Minimalist Line-Art Motif */}
        <div
          className="card33-header-wrap"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? 'translateY(0)' : 'translateY(10px)',
          }}
        >
          <div className="card33-headline-block">
            <h1
              className="card33-headline-text"
              style={{
                fontFamily: getFontFamily(config.fontStyle),
                fontSize: `${headlineSizePx}px`,
                fontWeight,
                fontStyle: fontStyleCss,
                backgroundImage: headlineGradient,
                filter: softTextGlow !== 'none' ? `drop-shadow(${softTextGlow})` : undefined,
              }}
            >
              {lines[0]}
            </h1>
            {lines[1] && (
              <span
                className="card33-headline-text card33-headline-line2"
                style={{
                  fontFamily: getFontFamily(config.fontStyle),
                  fontSize: `${headlineSizePx}px`,
                  fontWeight,
                  fontStyle: fontStyleCss,
                  backgroundImage: headlineGradient,
                  filter: softTextGlow !== 'none' ? `drop-shadow(${softTextGlow})` : undefined,
                }}
              >
                {lines[1]}
              </span>
            )}
            <svg className="card33-swash" viewBox="0 0 180 16" fill="none" aria-hidden="true">
              <path
                d="M8 10 Q 90 2 172 9"
                stroke={config.goldColor}
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
            </svg>
          </div>

          {config.showMotifArt && (
            <div className="card33-motif-wrap">
              <MotifSvg
                occasion={resolvedOccasion}
                goldColor={config.goldColor}
                accentColor={config.accentColor}
              />
            </div>
          )}
        </div>

        {/* Clean 2D Vertical Date Wheel */}
        <div
          className="card33-wheel-section"
          onClick={handleReplay}
          title="Bấm để cuộn lại ngày"
        >
          <div
            className="card33-arrow-left"
            style={{
              opacity: lockedReveal ? 1 : 0,
              transform: lockedReveal
                ? 'translate(0, -50%)'
                : 'translate(-12px, -50%)',
            }}
          >
            <svg width="32" height="20" viewBox="0 0 32 20" fill="none" aria-hidden="true">
              <path
                d="M2 10 H28 M21 4 L28.5 10 L21 16"
                stroke={config.goldColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="card33-wheel-track">
            {rows.map((row) => {
              const color = row.isFocus ? config.goldColor : config.mutedNumeralColor;
              return (
                <div
                  key={row.slotIndex}
                  className={`card33-day-slot ${row.isFocus ? 'is-focus' : 'is-side'}`}
                  style={{
                    color,
                    opacity: row.opacity,
                    transform: `translate(-50%, calc(-50% + ${row.yPx}px)) scale(${row.scale})`,
                    textShadow:
                      row.isFocus && config.glowStrength > 0
                        ? `0 0 ${Math.round(18 * config.glowStrength)}px ${hexToRgba(config.spotlightColor, 0.45 * config.glowStrength)}`
                        : 'none',
                  }}
                >
                  {row.day}
                </div>
              );
            })}
          </div>

          <div
            className="card33-month-right"
            style={{
              color: config.goldColor,
              fontFamily: getMonthFontFamily(config.fontStyle),
              opacity: lockedReveal ? 1 : 0,
              transform: lockedReveal
                ? 'translate(0, -50%)'
                : 'translate(10px, -50%)',
            }}
          >
            {config.monthLabel}
          </div>
        </div>

        {/* Optional quiet subtitle wish */}
        {config.subWishText.trim() && (
          <p
            className="card33-subwish"
            style={{
              color: config.mutedNumeralColor,
              opacity: lockedReveal ? 0.88 : 0,
            }}
          >
            {config.subWishText.trim()}
          </p>
        )}
      </div>

      {/* Subtle corner replay button */}
      <button
        type="button"
        className="card33-replay-btn"
        onClick={handleReplay}
        style={{ color: config.goldColor }}
        title="Cuộn lại ngày"
      >
        <RotateCcw size={13} />
        <span>Cuộn lại</span>
      </button>
    </div>
  );
};
