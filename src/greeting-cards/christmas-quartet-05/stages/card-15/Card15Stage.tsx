import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card15SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import {
  ChristmasWreathSvg,
  ChristmasStockingsSvg,
  TopLeftDoodlesSvg,
  BottomLeftCollageSvg,
  WaxSealSvg,
} from './components/ScrapbookArtworks';
import './card15.css';

type EnvelopeState = 'sealed' | 'holding' | 'opening' | 'opened';

interface SnowFlakeItem {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

export interface Card15StageProps {
  config: Card15SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
  onOpenedChange?: (opened: boolean) => void;
}

export const Card15Stage: React.FC<Card15StageProps> = ({
  config,
  runtime,
  emit,
  onOpenedChange,
}) => {
  const [envState, setEnvState] = useState<EnvelopeState>(() =>
    config.autoStartOpened ? 'opened' : 'sealed'
  );
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [titleVisible, setTitleVisible] = useState<boolean>(config.autoStartOpened);
  const [revealedCount, setRevealedCount] = useState<number>(0);

  const stateRef = useRef<EnvelopeState>(envState);
  stateRef.current = envState;

  const holdStartRef = useRef<number | null>(null);
  const drainStartRef = useRef<number | null>(null);
  const drainFromRef = useRef<number>(0);
  const revealStartRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const rafRef = useRef<number | null>(null);

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.letterMessage),
    [config.letterMessage]
  );

  const snowflakes = useMemo<SnowFlakeItem[]>(() => {
    const base = runtime.quality === 'low' ? 12 : 26;
    const count = Math.max(8, Math.round(base * config.snowIntensity));
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 37 + 11) % 98) + 1,
      sizePx: 4 + (i % 4) * 2,
      durationSec: 5.5 + (i % 5) * 1.4,
      delaySec: -((i * 1.3) % 7),
    }));
  }, [runtime.quality, config.snowIntensity]);

  useEffect(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';

    if (config.autoStartOpened) {
      setEnvState('opened');
      stateRef.current = 'opened';
      setHoldProgress(1);
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now();
      onOpenedChange?.(true);
    } else {
      setEnvState('sealed');
      stateRef.current = 'sealed';
      setHoldProgress(0);
      setTitleVisible(false);
      setRevealedCount(0);
      onOpenedChange?.(false);
    }
  }, [runtime.runId, config.autoStartOpened, onOpenedChange]);

  const triggerOpen = useCallback(() => {
    if (stateRef.current === 'opening' || stateRef.current === 'opened') return;

    stateRef.current = 'opening';
    setEnvState('opening');
    setHoldProgress(1);
    holdStartRef.current = null;
    drainStartRef.current = null;

    emit({ type: 'interaction', name: 'christmas-letter-opened', stageId: 'card-15' });

    window.setTimeout(() => {
      stateRef.current = 'opened';
      setEnvState('opened');
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now() + 360;
      onOpenedChange?.(true);
    }, 520);
  }, [emit, onOpenedChange]);

  useEffect(() => {
    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (runtime.isPaused) return;
      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;

      if (stateRef.current === 'holding' && holdStartRef.current !== null) {
        const elapsed = ((now - holdStartRef.current) / 1000) * speedMult;
        const target = Math.max(0.4, config.holdDuration);
        const p = Math.min(1, elapsed / target);
        setHoldProgress(p);
        if (p >= 1) {
          triggerOpen();
        }
      }

      if (stateRef.current === 'sealed' && drainStartRef.current !== null) {
        const drainElapsed = (now - drainStartRef.current) / 1000;
        const f = Math.min(1, drainElapsed / 0.22);
        const nextP = drainFromRef.current * (1 - f);
        setHoldProgress(nextP);
        if (f >= 1) {
          drainStartRef.current = null;
          setHoldProgress(0);
        }
      }

      if (stateRef.current === 'opened' && revealStartRef.current !== null) {
        const elapsedSec = ((now - revealStartRef.current) / 1000) * speedMult;
        if (elapsedSec > 0) {
          const nextCount = Math.min(totalGraphemes, Math.floor(elapsedSec * config.revealSpeed));
          setRevealedCount((prev) => (nextCount !== prev ? nextCount : prev));

          if (nextCount >= totalGraphemes && completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-15' });
          }
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [
    config.holdDuration,
    config.revealSpeed,
    totalGraphemes,
    runtime.isPaused,
    runtime.speed,
    runtime.runId,
    triggerOpen,
    emit,
  ]);

  const handleSealPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (stateRef.current !== 'sealed') return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      drainStartRef.current = null;
      holdStartRef.current = performance.now() - holdProgress * config.holdDuration * 1000;
      stateRef.current = 'holding';
      setEnvState('holding');
    },
    [holdProgress, config.holdDuration]
  );

  const handleSealPointerUp = useCallback(() => {
    if (stateRef.current !== 'holding') return;
    holdStartRef.current = null;
    drainFromRef.current = holdProgress;
    drainStartRef.current = performance.now();
    stateRef.current = 'sealed';
    setEnvState('sealed');
  }, [holdProgress]);

  const handleSealKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && stateRef.current === 'sealed') {
      e.preventDefault();
      drainStartRef.current = null;
      holdStartRef.current = performance.now();
      stateRef.current = 'holding';
      setEnvState('holding');
    }
  }, []);

  const handleSealKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((e.key === ' ' || e.key === 'Enter') && stateRef.current === 'holding') {
        handleSealPointerUp();
      }
    },
    [handleSealPointerUp]
  );

  const handleRevealAll = useCallback(() => {
    revealStartRef.current = null;
    setRevealedCount(totalGraphemes);
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-15' });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleCloseAndReplay = useCallback(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';
    setHoldProgress(0);
    setTitleVisible(false);
    setRevealedCount(0);
    stateRef.current = 'sealed';
    setEnvState('sealed');
    onOpenedChange?.(false);
  }, [onOpenedChange]);

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - holdProgress);

  const isWriting = envState === 'opened' && revealedCount < totalGraphemes;

  return (
    <div
      className="ct01-c15-root"
      style={
        {
          '--ct01-c15-plaid': config.plaidColor,
          '--ct01-c15-paper': config.paperColor,
          '--ct01-c15-ink': config.inkColor,
        } as React.CSSProperties
      }
    >
      <div className="ct01-c15-plaid-bg" />
      <div className="ct01-c15-vignette" />

      {config.snowEnabled && (
        <div className="ct01-c15-snow-layer">
          {snowflakes.map((flake) => (
            <span
              key={flake.id}
              className="ct01-c15-snow-dot"
              style={{
                left: `${flake.leftPct}%`,
                width: `${flake.sizePx}px`,
                height: `${flake.sizePx}px`,
                animationDuration: `${flake.durationSec}s`,
                animationDelay: `${flake.delaySec}s`,
                animationPlayState: runtime.isPaused ? 'paused' : 'running',
              }}
            />
          ))}
        </div>
      )}

      {envState !== 'opened' && (
        <div className={`ct01-c15-envelope-stage ${envState === 'opening' ? 'is-opening' : ''}`}>
          <div
            className={`ct01-c15-envelope-card ${
              envState === 'holding' ? 'is-holding' : envState === 'opening' ? 'is-opening' : ''
            }`}
          >
            <div className="ct01-c15-envelope-peek" />
            <div className="ct01-c15-envelope-ribbon" />
            <div className="ct01-c15-envelope-pocket" />

            <div
              className="ct01-c15-envelope-flap"
              style={{
                transform:
                  envState === 'opening'
                    ? 'rotateX(175deg)'
                    : `rotateX(${holdProgress * 22}deg)`,
              }}
            >
              <div className="ct01-c15-envelope-flap-shape" />
            </div>

            <div className="ct01-c15-postage-stamp">
              <span>🎄</span>
              <span>DEC 25</span>
            </div>

            <button
              type="button"
              className="ct01-c15-seal-trigger"
              aria-label={config.holdHintText}
              onPointerDown={handleSealPointerDown}
              onPointerUp={handleSealPointerUp}
              onPointerCancel={handleSealPointerUp}
              onLostPointerCapture={handleSealPointerUp}
              onKeyDown={handleSealKeyDown}
              onKeyUp={handleSealKeyUp}
            >
              <svg className="ct01-c15-seal-ring" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(254, 240, 138, 0.28)"
                  strokeWidth="4"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <WaxSealSvg color={config.waxSealColor} className="ct01-c15-wax-seal-svg" />
            </button>
          </div>

          <div className="ct01-c15-hold-hint">
            <Sparkles size={14} color="#b45309" />
            <span>
              {envState === 'holding'
                ? `Đang mở thư... ${Math.round(holdProgress * 100)}%`
                : config.holdHintText}
            </span>
          </div>
        </div>
      )}

      {envState === 'opened' && (
        <div className="ct01-c15-letter-wrapper">
          <div className="ct01-c15-scrapbook-card">
            <div className="ct01-c15-plaid-bg" />

            <TopLeftDoodlesSvg className="ct01-c15-top-left-doodles" />
            <ChristmasWreathSvg className="ct01-c15-top-wreath" />
            <ChristmasStockingsSvg className="ct01-c15-top-stockings" />

            <div className="ct01-c15-lace-paper">
              <h2 className={`ct01-c15-letter-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="ct01-c15-letter-body"
                style={{ fontSize: `${config.fontSize}px` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`ct01-c15-space ${
                          ch.index < revealedCount ? 'is-settled' : 'is-hidden'
                        }`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="ct01-c15-word-wrap">
                      {group.chars.map((ch) => {
                        const isRevealed = ch.index < revealedCount;
                        const isFresh =
                          config.revealStyle === 'glow-flow' &&
                          isRevealed &&
                          ch.index >= revealedCount - 5 &&
                          isWriting;
                        const isActiveTip = isWriting && ch.index === revealedCount - 1;

                        return (
                          <span
                            key={ch.index}
                            className={`ct01-c15-char ${
                              !isRevealed
                                ? 'is-hidden'
                                : isFresh
                                ? 'is-fresh-glow'
                                : 'is-settled'
                            }`}
                          >
                            {ch.text}
                            {isActiveTip && (
                              <span className="ct01-c15-writing-spark" aria-hidden="true" />
                            )}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>
            </div>

            <BottomLeftCollageSvg className="ct01-c15-bottom-collage" />

            <div className="ct01-c15-corner-actions">
              {isWriting ? (
                <button
                  type="button"
                  className="ct01-c15-corner-btn"
                  onClick={handleRevealAll}
                  title="Hiện toàn bộ lời chúc ngay"
                >
                  <Sparkles size={12} /> Hiện hết
                </button>
              ) : (
                <button
                  type="button"
                  className="ct01-c15-corner-btn"
                  onClick={handleCloseAndReplay}
                  title="Đóng phong bì lại để mở từ đầu"
                >
                  <RotateCcw size={12} /> Đóng thư
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
