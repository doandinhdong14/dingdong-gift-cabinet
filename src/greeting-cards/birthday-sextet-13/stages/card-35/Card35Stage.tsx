import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Globe, RotateCcw } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import { CARD35_DEFAULT_COPY, type Card35Language as CardLanguage, type Card35SyncedConfig } from '../../config';
import { BuntingGarlandSvg, BirthdayStageArtwork } from './components/BirthdayArtworks';
import './birthdayCandle.css';

type CandlePhase = 'lighting' | 'lit' | 'holding' | 'extinguished';

interface SparkleItem {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

const COPY_I18N = {
  vi: {
    mainTitle: 'Có một món quà nhỏ dành cho cậu...',
    subTitle: 'Nhưng trước khi mở, thổi nến trước nhé 🎂',
    extinguishedText: 'Ngọn nến đã tắt...',
    hintLighting: 'Đang thắp nến cho cậu...',
    hintLit: 'Nhấn giữ ngọn nến cho đến khi tắt',
    hintHolding: 'Chút nữa... giữ tiếp...',
    replayLabel: 'Thắp lại nến',
    langBadge: 'VN',
  },
  en: {
    mainTitle: 'A little gift is waiting for you...',
    subTitle: 'Before opening it, blow out the candle first 🎂',
    extinguishedText: 'The candle has gone out...',
    hintLighting: 'Lighting the candle for you...',
    hintLit: 'Press & hold the candle until it goes out',
    hintHolding: 'Almost there... keep holding...',
    replayLabel: 'Relight candle',
    langBadge: 'EN',
  },
} as const;

export interface Card35StageProps {
  config: Card35SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card35Stage: React.FC<Card35StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  const [lang, setLang] = useState<CardLanguage>(config.language);
  const [phase, setPhase] = useState<CandlePhase>(() =>
    config.autoLightMatch ? 'lighting' : 'lit'
  );
  const [matchProgress, setMatchProgress] = useState<number>(() =>
    config.autoLightMatch ? 0 : 1
  );
  const [litAmount, setLitAmount] = useState<number>(() =>
    config.autoLightMatch ? 0 : 1
  );
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [smokeAge, setSmokeAge] = useState<number>(0);
  const [showExtinguishedText, setShowExtinguishedText] = useState<boolean>(false);
  const [timeSec, setTimeSec] = useState<number>(0);

  const phaseRef = useRef<CandlePhase>(phase);
  phaseRef.current = phase;

  const matchProgressRef = useRef<number>(matchProgress);
  matchProgressRef.current = matchProgress;

  const holdProgressRef = useRef<number>(holdProgress);
  holdProgressRef.current = holdProgress;

  const smokeAgeRef = useRef<number>(smokeAge);
  smokeAgeRef.current = smokeAge;

  const completedRunRef = useRef<string>('');
  const extinguishedTextTriggeredRef = useRef<boolean>(false);

  // Sync language when preset/studio changes config.language
  useEffect(() => {
    setLang(config.language);
  }, [config.language]);

  const sparkles = useMemo<SparkleItem[]>(() => {
    const count = runtime.quality === 'low' ? 10 : 22;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 41 + 13) % 94) + 3,
      topPct: ((i * 29 + 17) % 86) + 6,
      sizePx: 3 + (i % 3) * 2,
      durationSec: 4.2 + (i % 5) * 1.1,
      delaySec: -((i * 0.9) % 5),
    }));
  }, [runtime.quality]);

  const resetSequence = useCallback(() => {
    completedRunRef.current = '';
    extinguishedTextTriggeredRef.current = false;
    setHoldProgress(0);
    holdProgressRef.current = 0;
    setSmokeAge(0);
    smokeAgeRef.current = 0;
    setShowExtinguishedText(false);

    if (config.autoLightMatch) {
      phaseRef.current = 'lighting';
      setPhase('lighting');
      matchProgressRef.current = 0;
      setMatchProgress(0);
      setLitAmount(0);
    } else {
      phaseRef.current = 'lit';
      setPhase('lit');
      matchProgressRef.current = 1;
      setMatchProgress(1);
      setLitAmount(1);
    }
  }, [config.autoLightMatch]);

  // Reset cleanly on Replay (runId change) or autoLightMatch toggle
  useEffect(() => {
    resetSequence();
  }, [runtime.runId, config.autoLightMatch, resetSequence]);

  // Main 60fps animation loop for matchstick, flicker, hold progress, drain, and smoke
  useEffect(() => {
    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (runtime.isPaused) return;
      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
      const dt = rawDt * speedMult;

      setTimeSec((prev) => prev + dt);

      // 1. Lighting phase: matchstick flies in & ignites candle
      if (phaseRef.current === 'lighting') {
        const dur = Math.max(0.4, config.matchDuration);
        const nextMatch = Math.min(1, matchProgressRef.current + dt / dur);
        matchProgressRef.current = nextMatch;
        setMatchProgress(nextMatch);

        // Ignite candle smoothly once match tip reaches wick (~0.66 -> 0.88)
        if (nextMatch >= 0.66) {
          const igniteT = Math.min(1, (nextMatch - 0.66) / 0.22);
          setLitAmount(igniteT);
        }

        if (nextMatch >= 1) {
          phaseRef.current = 'lit';
          setPhase('lit');
          setLitAmount(1);
          emit({ type: 'interaction', name: 'candle-lit', stageId: 'card-35' });
        }
      }

      // 2. Holding phase: progress ring sweeps 0 -> 1, flame shrinks, scene dims
      if (phaseRef.current === 'holding') {
        const holdDur = Math.max(0.5, config.holdDuration);
        const nextHold = Math.min(1, holdProgressRef.current + dt / holdDur);
        holdProgressRef.current = nextHold;
        setHoldProgress(nextHold);
        setLitAmount(Math.max(0.14, 1 - nextHold * 0.82));

        if (nextHold >= 1) {
          phaseRef.current = 'extinguished';
          setPhase('extinguished');
          setLitAmount(0);
          smokeAgeRef.current = 0;
          setSmokeAge(0);

          emit({ type: 'interaction', name: 'candle-extinguished', stageId: 'card-35' });
          if (completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-35' });
          }
        }
      }

      // 3. Lit phase: drain residual hold progress if released early
      if (phaseRef.current === 'lit' && holdProgressRef.current > 0) {
        const nextHold = Math.max(0, holdProgressRef.current - dt / 0.34);
        holdProgressRef.current = nextHold;
        setHoldProgress(nextHold);
        setLitAmount(Math.max(0.14, 1 - nextHold * 0.82));
      }

      // 4. Extinguished phase: animate rising smoke wisp then reveal final message
      if (phaseRef.current === 'extinguished') {
        const nextSmoke = smokeAgeRef.current + dt;
        smokeAgeRef.current = nextSmoke;
        setSmokeAge(nextSmoke);

        if (nextSmoke >= 0.48 && !extinguishedTextTriggeredRef.current) {
          extinguishedTextTriggeredRef.current = true;
          setShowExtinguishedText(true);
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [
    config.matchDuration,
    config.holdDuration,
    runtime.isPaused,
    runtime.speed,
    runtime.runId,
    emit,
  ]);

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (phaseRef.current !== 'lit') return;
      // Ignore clicks on interactive buttons
      const target = e.target as HTMLElement | null;
      if (target?.closest('button')) return;

      e.currentTarget.setPointerCapture?.(e.pointerId);
      phaseRef.current = 'holding';
      setPhase('holding');
    },
    []
  );

  const handleStagePointerUp = useCallback(() => {
    if (phaseRef.current !== 'holding') return;
    phaseRef.current = 'lit';
    setPhase('lit');
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current === 'lit') {
      e.preventDefault();
      phaseRef.current = 'holding';
      setPhase('holding');
    }
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current === 'holding') {
      phaseRef.current = 'lit';
      setPhase('lit');
    }
  }, []);

  const handleToggleLanguage = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));
  }, []);

  const t = COPY_I18N[lang];

  // Respect user-edited texts while still seamlessly switching default Vietnamese/English copy
  const displayTitle =
    lang === 'en' && config.mainTitle === CARD35_DEFAULT_COPY.mainTitle
      ? COPY_I18N.en.mainTitle
      : lang === 'vi' && config.mainTitle === COPY_I18N.en.mainTitle
      ? COPY_I18N.vi.mainTitle
      : config.mainTitle;

  const displaySubtitle =
    lang === 'en' && config.subTitle === CARD35_DEFAULT_COPY.subTitle
      ? COPY_I18N.en.subTitle
      : lang === 'vi' && config.subTitle === COPY_I18N.en.subTitle
      ? COPY_I18N.vi.subTitle
      : config.subTitle;

  const displayExtinguished =
    lang === 'en' && config.extinguishedText === CARD35_DEFAULT_COPY.extinguishedText
      ? COPY_I18N.en.extinguishedText
      : lang === 'vi' && config.extinguishedText === COPY_I18N.en.extinguishedText
      ? COPY_I18N.vi.extinguishedText
      : config.extinguishedText;

  const hintText =
    phase === 'lighting'
      ? t.hintLighting
      : phase === 'holding'
      ? t.hintHolding
      : t.hintLit;

  const isExtinguished = phase === 'extinguished';
  const sceneTextDim = isExtinguished
    ? 0
    : Math.max(0.05, (0.72 + litAmount * 0.28) * (1 - holdProgress * 0.92));

  const buntingSway = runtime.reducedMotion ? 0 : Math.sin(timeSec * 1.45) * 1.6;
  const blackoutOpacity = isExtinguished
    ? Math.min(1, 0.72 + smokeAge * 0.65)
    : Math.max(0, holdProgress * 0.72);

  return (
    <div
      className="bc35-root"
      role="region"
      aria-label="Thiệp sinh nhật thổi nến 2D"
      tabIndex={0}
      onPointerDown={handleStagePointerDown}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onPointerLeave={handleStagePointerUp}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      style={{
        backgroundColor: config.backgroundColor,
      }}
    >
      {/* Ambient dark plum radial stage backdrop */}
      <div
        className="bc35-backdrop"
        style={{
          background: `radial-gradient(circle at 50% 38%, rgba(74, 34, 48, ${
            0.35 * (0.4 + litAmount * 0.6) * (1 - holdProgress * 0.9)
          }) 0%, ${config.backgroundColor} 68%, #070305 100%)`,
        }}
      />

      {/* Gentle floating warm dust sparkles */}
      {config.showSparkles && !isExtinguished && (
        <div className="bc35-sparkles" style={{ opacity: sceneTextDim }} aria-hidden="true">
          {sparkles.map((s) => (
            <span
              key={s.id}
              className="bc35-sparkle-dot"
              style={
                {
                  left: `${s.leftPct}%`,
                  top: `${s.topPct}%`,
                  width: `${s.sizePx}px`,
                  height: `${s.sizePx}px`,
                  '--dur': `${s.durationSec}s`,
                  '--delay': `${s.delaySec}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Top pastel triangle bunting garland */}
      {config.showBunting && !isExtinguished && (
        <div className="bc35-bunting-wrap">
          <BuntingGarlandSvg dimFactor={sceneTextDim} swayDeg={buntingSway} />
        </div>
      )}

      {/* Darkening curtain during blow-out hold */}
      <div
        className="bc35-blackout"
        style={{ opacity: blackoutOpacity }}
        aria-hidden="true"
      />

      {/* Centered cake & birthday copy */}
      <div className="bc35-stage-center" style={{ zIndex: 7 }}>
        <div className="bc35-cake-wrap">
          <BirthdayStageArtwork
            palette={{
              cakePrimaryColor: config.cakePrimaryColor,
              icingColor: config.icingColor,
              goldAccentColor: config.goldAccentColor,
              flameColor: config.flameColor,
            }}
            litAmount={litAmount}
            matchProgress={matchProgress}
            showMatch={phase === 'lighting'}
            holdProgress={holdProgress}
            isHolding={phase === 'holding'}
            isExtinguished={isExtinguished}
            smokeAge={smokeAge}
            timeSec={timeSec}
            glowIntensity={config.glowIntensity}
            reducedMotion={runtime.reducedMotion}
          />
        </div>

        <div
          className="bc35-copy"
          style={{
            opacity: sceneTextDim,
            color: config.textColor,
          }}
        >
          <h2 className="bc35-title">{displayTitle}</h2>
          <p className="bc35-subtitle">{displaySubtitle}</p>
        </div>
      </div>

      {/* Bottom controls & live interaction hint */}
      {!isExtinguished && (
        <div className="bc35-bottom-bar">
          {config.showLanguageToggle && (
            <button
              type="button"
              className="bc35-lang-btn"
              onClick={handleToggleLanguage}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Chuyển ngôn ngữ Việt / Anh"
            >
              <Globe size={14} />
              <span>{t.langBadge}</span>
            </button>
          )}

          <div
            className="bc35-hint-pill"
            style={{
              opacity: Math.max(0.25, 1 - holdProgress * 0.45),
            }}
          >
            {hintText}
          </div>
        </div>
      )}

      {/* Extinguished dark screen ("Ngọn nến đã tắt...") */}
      {isExtinguished && showExtinguishedText && (
        <div className="bc35-extinguished-screen">
          <p className="bc35-extinguished-msg">{displayExtinguished}</p>
          <button
            type="button"
            className="bc35-replay-btn"
            onClick={(e) => {
              e.stopPropagation();
              resetSequence();
            }}
          >
            <RotateCcw size={14} />
            <span>{t.replayLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
