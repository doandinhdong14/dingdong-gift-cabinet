import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import { resolveCard33Occasion, type Card33FontStyle, type Card33SyncedConfig } from '../../config';
import { CARD_THEMES } from './themes';
import { MotifSvg } from './components/MotifSvg';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { useArtisticFontsRevision } from './utils/fontLoader';
import {
  computeWheelRollState,
  generateQuietSparkles,
  getVisibleWheelRows,
  splitHeadlineLines,
} from './utils/wheelMath';
import './card33.css';

function getFontFamily(style: Card33FontStyle): string {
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

function getMonthFontFamily(style: Card33FontStyle): string {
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

export interface Card33StageProps {
  config: Card33SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card33Stage: React.FC<Card33StageProps> = ({ config, runtime, emit }) => {
  useArtisticFontsRevision();

  const themePalette = CARD_THEMES[config.theme] ?? CARD_THEMES['galaxy-dark'];
  const colors = useMemo(() => {
    if (!config.useCustomColors) {
      return {
        backdropHighlightColor: themePalette.backdropHighlightColor,
        backdropColor: themePalette.backdropColor,
        spotlightColor: themePalette.spotlightColor,
        goldColor: themePalette.goldColor,
        headlineTopColor: themePalette.headlineTopColor,
        accentColor: themePalette.accentColor,
        mutedNumeralColor: themePalette.mutedNumeralColor,
      };
    }
    return {
      backdropHighlightColor: config.backdropHighlightColor,
      backdropColor: config.backdropColor,
      spotlightColor: config.spotlightColor,
      goldColor: config.goldColor,
      headlineTopColor: themePalette.isLight ? config.goldColor : '#fffdf7',
      accentColor: config.accentColor,
      mutedNumeralColor: config.mutedNumeralColor,
    };
  }, [config, themePalette]);

  const resolvedOccasion = useMemo(
    () => resolveCard33Occasion(config.occasion, config.headlineText, config.monthLabel),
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
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const spinTimeRef = useRef<number>(0);
  const prevRunIdRef = useRef<string>(runtime.runId);
  const completedRunRef = useRef<string | null>(null);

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
  }, [
    isSpinning,
    spinNonce,
    config.spinDuration,
    runtime.isPaused,
    runtime.isVisible,
    runtime.speed,
    runtime.reducedMotion,
  ]);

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
        stageId: 'card-33',
        payload: {
          day: config.targetDay,
          monthLabel: config.monthLabel,
          occasion: resolvedOccasion,
          theme: config.theme,
        },
      });
      emit({
        type: 'complete',
        runId: runtime.runId,
        stageId: 'card-33',
        payload: {
          day: config.targetDay,
          monthLabel: config.monthLabel,
          occasion: resolvedOccasion,
          theme: config.theme,
        },
      });
    }
  }, [
    rollState.isLocked,
    runtime.runId,
    config.targetDay,
    config.monthLabel,
    resolvedOccasion,
    config.theme,
    emit,
  ]);

  const handleReplay = useCallback(() => {
    spinTimeRef.current = 0;
    completedRunRef.current = null;
    setSpinTime(0);
    setIsSpinning(true);
    setSpinNonce((n) => n + 1);
    emit({ type: 'interaction', name: 'respin', stageId: 'card-33' });
  }, [emit]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (runtime.reducedMotion || runtime.isPaused) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      setTilt({
        rx: Number((-ny * 4.5).toFixed(2)),
        ry: Number((nx * 5.5).toFixed(2)),
      });
    },
    [runtime.reducedMotion, runtime.isPaused]
  );

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const rows = useMemo(
    () => getVisibleWheelRows(rollState.continuousDay, config.targetDay, rollState.isLocked, 58, 2),
    [rollState.continuousDay, config.targetDay, rollState.isLocked]
  );

  const headerVisible = rollState.progress >= 0.45 || rollState.isLocked;
  const lockedReveal = rollState.isLocked;

  const longestLine = Math.max(...lines.map((l) => l.length));
  const headlineSizePx =
    lines.length === 1
      ? longestLine > 16
        ? 38
        : 46
      : longestLine > 13
      ? 36
      : 44;

  const fontWeight = config.fontStyle === 'script' ? 400 : 700;
  const fontStyleCss = config.fontStyle === 'royal-serif' ? 'italic' : 'normal';
  const headlineGradient = `linear-gradient(180deg, ${colors.headlineTopColor} 0%, ${colors.goldColor} 82%, ${hexToRgba(colors.goldColor, 0.9)} 100%)`;
  const softTextGlow =
    config.glowStrength > 0
      ? `0 2px ${Math.round(12 * config.glowStrength)}px ${hexToRgba(colors.spotlightColor, themePalette.isLight ? 0.25 * config.glowStrength : 0.42 * config.glowStrength)}`
      : 'none';

  const paused = runtime.isPaused || runtime.reducedMotion;
  const chapterTrimmed = config.chapterLabel.trim();

  return (
    <div
      className={`card33-stage theme-${themePalette.id}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        background: `radial-gradient(circle at 50% 44%, ${colors.backdropHighlightColor} 0%, ${colors.backdropColor} 86%)`,
      }}
    >
      {/* Rich Theme-Specific Ambient Layer */}
      <ThemeBackdrop
        theme={themePalette.id}
        seed={config.seed}
        goldColor={colors.goldColor}
        accentColor={colors.accentColor}
        spotlightColor={colors.spotlightColor}
        paused={paused}
        lowQuality={runtime.quality === 'low'}
      />

      {/* Ambient Halo Behind Card */}
      <div
        className="card33-soft-halo"
        style={{
          opacity: lockedReveal ? config.glowStrength : config.glowStrength * 0.35,
          background: `radial-gradient(circle, ${hexToRgba(colors.spotlightColor, themePalette.isLight ? 0.28 : 0.42)} 0%, ${hexToRgba(colors.spotlightColor, 0.09)} 50%, transparent 74%)`,
        }}
      />

      {/* Twinkling 4-Point Sparkles */}
      {config.showSparkles && sparkles.length > 0 && (
        <div className="card33-sparkles-layer" aria-hidden="true">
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
                animationPlayState: paused ? 'paused' : 'running',
              }}
            >
              <path
                d="M12 1 L14.1 9.9 L23 12 L14.1 14.1 L12 23 L9.9 14.1 L1 12 L9.9 9.9 Z"
                fill={sp.isAccent ? colors.accentColor : colors.goldColor}
              />
            </svg>
          ))}
        </div>
      )}

      {/* Centerpiece Keepsake Card */}
      <div
        className={`card33-keepsake-card theme-${themePalette.id}`}
        style={{
          background: themePalette.cardBg,
          borderColor: themePalette.cardBorder,
          boxShadow: themePalette.cardShadow,
          transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Inner decorative hairline frame */}
        <div
          className="card33-card-inner-frame"
          style={{ borderColor: themePalette.cardInnerBorder }}
          aria-hidden="true"
        />

        {/* Theme corner accent decorations */}
        {themePalette.id === 'cute-white' && (
          <div className="card33-washi-tape" aria-hidden="true" />
        )}
        <span className="card33-corner tl" style={{ color: colors.accentColor }} aria-hidden="true">
          ✦
        </span>
        <span className="card33-corner tr" style={{ color: colors.accentColor }} aria-hidden="true">
          ✦
        </span>
        <span className="card33-corner bl" style={{ color: colors.accentColor }} aria-hidden="true">
          ✦
        </span>
        <span className="card33-corner br" style={{ color: colors.accentColor }} aria-hidden="true">
          ✦
        </span>

        {/* Opening Chapter Badge ("MỞ ĐẦU") */}
        {chapterTrimmed && (
          <div
            className="card33-chapter-badge"
            style={{
              background: themePalette.badgeBg,
              color: themePalette.badgeText,
              borderColor: themePalette.badgeBorder,
            }}
          >
            <span className="card33-badge-dot" style={{ backgroundColor: colors.accentColor }} />
            <span>{chapterTrimmed}</span>
            <span className="card33-badge-dot" style={{ backgroundColor: colors.accentColor }} />
          </div>
        )}

        {/* Artistic Headline + Motif Emblem */}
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
                d="M10 10 Q 90 2 170 9"
                stroke={colors.goldColor}
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
              <circle cx="90" cy="6" r="2.2" fill={colors.accentColor} fillOpacity="0.85" />
            </svg>
          </div>

          {config.showMotifArt && (
            <div
              className="card33-motif-medallion"
              style={{
                borderColor: themePalette.cardInnerBorder,
                background: hexToRgba(colors.spotlightColor, themePalette.isLight ? 0.08 : 0.12),
              }}
            >
              <MotifSvg
                occasion={resolvedOccasion}
                goldColor={colors.goldColor}
                accentColor={colors.accentColor}
              />
            </div>
          )}
        </div>

        {/* Redesigned Glass/Porcelain Date-Wheel Capsule */}
        <div
          className="card33-wheel-capsule"
          onClick={handleReplay}
          title="Bấm để cuộn lại ngày"
          style={{
            background: themePalette.wheelBg,
            borderColor: themePalette.wheelBorder,
          }}
        >
          {/* Focus Highlight Band */}
          <div
            className="card33-focus-band"
            style={{
              background: themePalette.focusBarBg,
              borderTopColor: lockedReveal ? themePalette.focusBarBorder : 'transparent',
              borderBottomColor: lockedReveal ? themePalette.focusBarBorder : 'transparent',
            }}
          />

          <div
            className="card33-arrow-left"
            style={{
              opacity: lockedReveal ? 1 : 0,
              transform: lockedReveal
                ? 'translate(0, -50%)'
                : 'translate(-12px, -50%)',
            }}
          >
            <svg width="28" height="18" viewBox="0 0 32 20" fill="none" aria-hidden="true">
              <path
                d="M2 10 H27 M20 4 L28 10 L20 16"
                stroke={colors.goldColor}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="card33-wheel-track">
            {rows.map((row) => {
              const color = row.isFocus ? colors.goldColor : colors.mutedNumeralColor;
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
                        ? `0 0 ${Math.round(16 * config.glowStrength)}px ${hexToRgba(colors.spotlightColor, themePalette.isLight ? 0.35 * config.glowStrength : 0.55 * config.glowStrength)}`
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
              color: colors.goldColor,
              fontFamily: getMonthFontFamily(config.fontStyle),
              background: themePalette.monthPillBg,
              borderColor: themePalette.monthPillBorder,
              opacity: lockedReveal ? 1 : 0,
              transform: lockedReveal
                ? 'translate(0, -50%)'
                : 'translate(10px, -50%)',
            }}
          >
            {config.monthLabel}
          </div>
        </div>

        {/* Optional Footer Wish or Subtle Keepsake Divider */}
        {config.subWishText.trim() ? (
          <p
            className="card33-subwish"
            style={{
              color: colors.mutedNumeralColor,
              opacity: lockedReveal ? 0.94 : 0,
            }}
          >
            “{config.subWishText.trim()}”
          </p>
        ) : (
          <div className="card33-footer-flourish" aria-hidden="true">
            <span className="card33-flourish-line" style={{ backgroundColor: colors.goldColor }} />
            <span className="card33-flourish-gem" style={{ color: colors.accentColor }}>
              ✧
            </span>
            <span className="card33-flourish-line" style={{ backgroundColor: colors.goldColor }} />
          </div>
        )}
      </div>

      {/* Corner Replay Button */}
      <button
        type="button"
        className="card33-replay-btn"
        onClick={handleReplay}
        style={{
          color: colors.goldColor,
          background: themePalette.replayBg,
          borderColor: themePalette.replayBorder,
        }}
        title="Cuộn lại ngày"
      >
        <RotateCcw size={13} />
        <span>Cuộn lại</span>
      </button>
    </div>
  );
};
