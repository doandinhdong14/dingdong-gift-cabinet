import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card24SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { FestiveChimePlayer } from './utils/chimeAudio';
import coverImg from './assets/cover.webp';
import letterImg from './assets/letter.webp';
import './card24.css';

type CardStage = 'sealed' | 'holding' | 'opening' | 'opened';

interface ParticleItem {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

export interface Card24StageProps {
  config: Card24SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
  onOpenedChange?: (opened: boolean) => void;
}

export const Card24Stage: React.FC<Card24StageProps> = ({
  config,
  runtime,
  emit,
  onOpenedChange,
}) => {
  const [stage, setStage] = useState<CardStage>(() =>
    config.autoStartOpened ? 'opened' : 'sealed'
  );
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [titleVisible, setTitleVisible] = useState<boolean>(config.autoStartOpened);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const stageRef = useRef<CardStage>(stage);
  stageRef.current = stage;

  const holdStartRef = useRef<number | null>(null);
  const drainStartRef = useRef<number | null>(null);
  const drainFromRef = useRef<number>(0);
  const revealStartRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<FestiveChimePlayer | null>(null);

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.letterMessage),
    [config.letterMessage]
  );

  const snowflakes = useMemo<ParticleItem[]>(() => {
    const count = runtime.quality === 'low' ? 12 : 24;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 33 + 9) % 96) + 2,
      topPct: ((i * 21 + 7) % 90) + 5,
      sizePx: 4 + (i % 4) * 2,
      durationSec: 5.8 + (i % 5) * 1.4,
      delaySec: -((i * 1.2) % 7),
    }));
  }, [runtime.quality]);

  const goldMotes = useMemo<ParticleItem[]>(() => {
    const count = runtime.quality === 'low' ? 8 : 16;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 41 + 13) % 92) + 4,
      topPct: ((i * 27 + 9) % 88) + 6,
      sizePx: 5 + (i % 3) * 4,
      durationSec: 2.5 + (i % 4) * 0.8,
      delaySec: -((i * 0.6) % 3),
    }));
  }, [runtime.quality]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';
    setTilt({ rx: 0, ry: 0 });

    if (config.autoStartOpened) {
      stageRef.current = 'opened';
      setStage('opened');
      setHoldProgress(1);
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now();
      onOpenedChange?.(true);
    } else {
      stageRef.current = 'sealed';
      setStage('sealed');
      setHoldProgress(0);
      setTitleVisible(false);
      setRevealedCount(0);
      onOpenedChange?.(false);
    }
  }, [runtime.runId, config.autoStartOpened, onOpenedChange]);

  const triggerOpen = useCallback(() => {
    if (stageRef.current === 'opening' || stageRef.current === 'opened') return;

    stageRef.current = 'opening';
    setStage('opening');
    setHoldProgress(1);
    holdStartRef.current = null;
    drainStartRef.current = null;

    if (config.soundEnabled && !muted) {
      audioRef.current ??= new FestiveChimePlayer();
      audioRef.current.playOpenChime();
    }

    emit({ type: 'interaction', name: 'card-24-letter-opened', stageId: 'card-24' });

    window.setTimeout(() => {
      stageRef.current = 'opened';
      setStage('opened');
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now() + 340;
      onOpenedChange?.(true);
    }, 520);
  }, [config.soundEnabled, muted, emit, onOpenedChange]);

  useEffect(() => {
    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (runtime.isPaused) return;
      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;

      if (stageRef.current === 'holding' && holdStartRef.current !== null) {
        const elapsed = ((now - holdStartRef.current) / 1000) * speedMult;
        const target = Math.max(0.4, config.holdDuration);
        const p = Math.min(1, elapsed / target);
        setHoldProgress(p);
        if (p >= 1) {
          triggerOpen();
        }
      }

      if (stageRef.current === 'sealed' && drainStartRef.current !== null) {
        const drainElapsed = (now - drainStartRef.current) / 1000;
        const f = Math.min(1, drainElapsed / 0.24);
        const nextP = drainFromRef.current * (1 - f);
        setHoldProgress(nextP);
        if (f >= 1) {
          drainStartRef.current = null;
          setHoldProgress(0);
        }
      }

      if (stageRef.current === 'opened' && revealStartRef.current !== null) {
        const elapsedSec = ((now - revealStartRef.current) / 1000) * speedMult;
        if (elapsedSec > 0) {
          const nextCount = Math.min(totalGraphemes, Math.floor(elapsedSec * config.revealSpeed));
          setRevealedCount((prev) => (nextCount !== prev ? nextCount : prev));

          if (nextCount >= totalGraphemes && completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-24' });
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

  const handleHoldStart = useCallback(
    (e?: React.PointerEvent<HTMLButtonElement>) => {
      if (stageRef.current !== 'sealed') return;
      e?.currentTarget.setPointerCapture?.(e.pointerId);
      drainStartRef.current = null;
      holdStartRef.current = performance.now() - holdProgress * config.holdDuration * 1000;
      stageRef.current = 'holding';
      setStage('holding');

      if (config.soundEnabled && !muted) {
        audioRef.current ??= new FestiveChimePlayer();
        audioRef.current.playHoldStart();
      }
    },
    [holdProgress, config.holdDuration, config.soundEnabled, muted]
  );

  const handleHoldEnd = useCallback(() => {
    if (stageRef.current !== 'holding') return;
    holdStartRef.current = null;
    drainFromRef.current = holdProgress;
    drainStartRef.current = performance.now();
    stageRef.current = 'sealed';
    setStage('sealed');
  }, [holdProgress]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((e.key === ' ' || e.key === 'Enter') && stageRef.current === 'sealed') {
        e.preventDefault();
        handleHoldStart();
      }
    },
    [handleHoldStart]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((e.key === ' ' || e.key === 'Enter') && stageRef.current === 'holding') {
        handleHoldEnd();
      }
    },
    [handleHoldEnd]
  );

  const handleCoverMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 8, ry: nx * 10 });
  }, []);

  const handleCoverLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handleRevealAll = useCallback(() => {
    revealStartRef.current = null;
    setRevealedCount(totalGraphemes);
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleReplay = useCallback(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';
    setHoldProgress(0);
    setTitleVisible(false);
    setRevealedCount(0);
    stageRef.current = 'sealed';
    setStage('sealed');
    onOpenedChange?.(false);
  }, [onOpenedChange]);

  const ringRadius = 35;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - holdProgress);
  const isWriting = stage === 'opened' && revealedCount < totalGraphemes;

  return (
    <div
      className="c24-root"
      style={
        {
          '--c24-bg': config.backdropColor,
          '--c24-ink': config.inkColor,
          '--c24-accent': config.accentColor,
        } as React.CSSProperties
      }
    >
      <div className="c24-backdrop-glow" />

      {config.snowEnabled && (
        <>
          <div className="c24-spark-layer">
            {goldMotes.map((mote) => (
              <span
                key={mote.id}
                className="c24-gold-mote"
                style={{
                  left: `${mote.leftPct}%`,
                  top: `${mote.topPct}%`,
                  width: `${mote.sizePx}px`,
                  height: `${mote.sizePx}px`,
                  animationDuration: `${mote.durationSec}s`,
                  animationDelay: `${mote.delaySec}s`,
                  animationPlayState: runtime.isPaused ? 'paused' : 'running',
                }}
              />
            ))}
          </div>
          <div className="c24-snow-layer">
            {snowflakes.map((flake) => (
              <span
                key={flake.id}
                className="c24-snow-dot"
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
        </>
      )}

      {stage !== 'opened' && (
        <div className={`c24-cover-stage ${stage === 'opening' ? 'is-opening' : ''}`}>
          <div
            className={`c24-postcard-frame ${stage === 'holding' ? 'is-holding' : ''}`}
            onPointerMove={handleCoverMove}
            onPointerLeave={handleCoverLeave}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
                stage === 'holding' ? 1.03 : 1
              })`,
            }}
          >
            <img className="c24-cover-img" src={coverImg} alt="Bưu thiếp cây thông Air Mail cổ điển" />
            <div className="c24-cover-sheen" />

            <div className="c24-addr-line-1" aria-hidden="true">
              Gửi: {config.recipientName}
            </div>
            <div className="c24-addr-line-2" aria-hidden="true">
              Từ: {config.senderName}
            </div>

            <button
              type="button"
              className="c24-hold-hotspot"
              aria-label={config.holdHintText}
              onPointerDown={handleHoldStart}
              onPointerUp={handleHoldEnd}
              onPointerCancel={handleHoldEnd}
              onLostPointerCapture={handleHoldEnd}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
            >
              {/* Spinning antique brass clockwork dashed gear ring */}
              <svg
                className="c24-gear-ring"
                viewBox="0 0 84 84"
                style={{ animationPlayState: runtime.isPaused ? 'paused' : 'running' }}
              >
                <circle
                  cx="42"
                  cy="42"
                  r="34"
                  fill="rgba(253, 224, 71, 0.1)"
                  stroke={config.accentColor}
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
              </svg>

              <svg className="c24-progress-svg" viewBox="0 0 86 86">
                <circle
                  cx="43"
                  cy="43"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(254, 240, 138, 0.28)"
                  strokeWidth="4"
                />
                <circle
                  cx="43"
                  cy="43"
                  r={ringRadius}
                  fill="none"
                  stroke={config.accentColor}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
            </button>
          </div>

          <div className="c24-hold-hint">
            <Sparkles size={14} color="#b45309" />
            <span>
              {stage === 'holding'
                ? `Đang xoay bánh răng mở thư... ${Math.round(holdProgress * 100)}%`
                : config.holdHintText}
            </span>
          </div>
        </div>
      )}

      {stage === 'opened' && (
        <div className="c24-letter-stage">
          <div className="c24-letter-card">
            <img className="c24-letter-img" src={letterImg} alt="Lá thư đồng hồ cổ và đèn lồng" />

            {config.clockworkGlowEnabled && (
              <>
                <span
                  className="c24-antique-halo"
                  style={{
                    left: '91%',
                    top: '10%',
                    width: '92px',
                    height: '92px',
                    animationDuration: '3.2s',
                    animationPlayState: runtime.isPaused ? 'paused' : 'running',
                  }}
                />
                <span
                  className="c24-antique-halo"
                  style={{
                    left: '89%',
                    top: '83%',
                    width: '98px',
                    height: '98px',
                    animationDuration: '2.0s',
                    animationDelay: '-0.8s',
                    animationPlayState: runtime.isPaused ? 'paused' : 'running',
                  }}
                />
              </>
            )}

            <div className="c24-letter-text-zone">
              <h2 className={`c24-letter-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="c24-letter-body"
                style={{ fontSize: `${config.fontSize}px` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`c24-space ${ch.index < revealedCount ? 'is-settled' : 'is-hidden'}`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="c24-word-wrap">
                      {group.chars.map((ch) => {
                        const isRevealed = ch.index < revealedCount;
                        const isFresh =
                          config.revealStyle !== 'ink-fade' &&
                          isRevealed &&
                          ch.index >= revealedCount - 5 &&
                          isWriting;
                        const isActiveTip = isWriting && ch.index === revealedCount - 1;

                        const charClass = !isRevealed
                          ? 'is-hidden'
                          : isFresh
                          ? config.revealStyle === 'clockwork-gold'
                            ? 'is-fresh-clockwork'
                            : 'is-fresh-glow'
                          : 'is-settled';

                        return (
                          <span key={ch.index} className={`c24-char ${charClass}`}>
                            {ch.text}
                            {isActiveTip && <span className="c24-writing-spark" aria-hidden="true" />}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>
            </div>

            <div className="c24-corner-actions">
              {config.soundEnabled && (
                <button
                  type="button"
                  className="c24-corner-btn"
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                >
                  {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                </button>
              )}
              {isWriting ? (
                <button type="button" className="c24-corner-btn" onClick={handleRevealAll}>
                  <Sparkles size={12} /> Hiện hết
                </button>
              ) : (
                <button type="button" className="c24-corner-btn" onClick={handleReplay}>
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
