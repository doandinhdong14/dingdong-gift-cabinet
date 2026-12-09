import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card22SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { FestiveChimePlayer } from './utils/chimeAudio';
import coverImg from './assets/cover.webp';
import letterImg from './assets/letter.webp';
import './card22.css';

type CardStage = 'sealed' | 'holding' | 'opening' | 'opened';

interface ParticleItem {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

export interface Card22StageProps {
  config: Card22SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
  onOpenedChange?: (opened: boolean) => void;
}

export const Card22Stage: React.FC<Card22StageProps> = ({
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
    const count = runtime.quality === 'low' ? 12 : 26;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 31 + 11) % 96) + 2,
      topPct: ((i * 19 + 5) % 90) + 5,
      sizePx: 4 + (i % 4) * 2,
      durationSec: 5.5 + (i % 5) * 1.4,
      delaySec: -((i * 1.1) % 7),
    }));
  }, [runtime.quality]);

  const bokehOrbs = useMemo<ParticleItem[]>(() => {
    const count = runtime.quality === 'low' ? 6 : 14;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 41 + 9) % 92) + 4,
      topPct: ((i * 29 + 13) % 88) + 6,
      sizePx: 14 + (i % 4) * 10,
      durationSec: 3.0 + (i % 4) * 0.9,
      delaySec: -((i * 0.8) % 3),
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

    emit({ type: 'interaction', name: 'card-22-letter-opened', stageId: 'card-22' });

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
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-22' });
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
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-22' });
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

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - holdProgress);
  const isWriting = stage === 'opened' && revealedCount < totalGraphemes;

  return (
    <div
      className="c22-root"
      style={
        {
          '--c22-bg': config.backdropColor,
          '--c22-ink': config.inkColor,
          '--c22-accent': config.accentColor,
        } as React.CSSProperties
      }
    >
      <div className="c22-backdrop-glow" />

      {config.snowEnabled && (
        <>
          <div className="c22-bokeh-layer">
            {bokehOrbs.map((orb) => (
              <span
                key={orb.id}
                className="c22-bokeh"
                style={{
                  left: `${orb.leftPct}%`,
                  top: `${orb.topPct}%`,
                  width: `${orb.sizePx}px`,
                  height: `${orb.sizePx}px`,
                  animationDuration: `${orb.durationSec}s`,
                  animationDelay: `${orb.delaySec}s`,
                  animationPlayState: runtime.isPaused ? 'paused' : 'running',
                }}
              />
            ))}
          </div>
          <div className="c22-snow-layer">
            {snowflakes.map((flake) => (
              <span
                key={flake.id}
                className="c22-snow-dot"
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
        <div className={`c22-cover-stage ${stage === 'opening' ? 'is-opening' : ''}`}>
          <div
            className={`c22-postcard-frame ${stage === 'holding' ? 'is-holding' : ''}`}
            onPointerMove={handleCoverMove}
            onPointerLeave={handleCoverLeave}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
                stage === 'holding' ? 1.03 : 1
              })`,
            }}
          >
            <img className="c22-cover-img" src={coverImg} alt="Bưu thiếp Bắc Cực cây thông sách" />
            <div className="c22-cover-sheen" />

            <div className="c22-from-label" aria-hidden="true">
              {config.senderName}
            </div>
            <div className="c22-to-label" aria-hidden="true">
              {config.recipientName}
            </div>

            <button
              type="button"
              className="c22-hold-hotspot"
              aria-label={config.holdHintText}
              onPointerDown={handleHoldStart}
              onPointerUp={handleHoldEnd}
              onPointerCancel={handleHoldEnd}
              onLostPointerCapture={handleHoldEnd}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
            >
              <span className="c22-hotspot-aura" />
              <span className="c22-orbit-dot" />
              <svg className="c22-progress-svg" viewBox="0 0 84 84">
                <circle
                  cx="42"
                  cy="42"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(254, 240, 138, 0.3)"
                  strokeWidth="4"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={ringRadius}
                  fill="none"
                  stroke="#fde047"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
            </button>
          </div>

          <div className="c22-hold-hint">
            <Sparkles size={14} color="#b45309" />
            <span>
              {stage === 'holding'
                ? `Đang mở con dấu tròn North Pole... ${Math.round(holdProgress * 100)}%`
                : config.holdHintText}
            </span>
          </div>
        </div>
      )}

      {stage === 'opened' && (
        <div className="c22-letter-stage">
          <div className="c22-letter-card">
            <img className="c22-letter-img" src={letterImg} alt="Lá thư lá nhựa ruồi và rừng thông tuyết" />

            <div className="c22-letter-text-zone">
              <div className="c22-holly-clearance" aria-hidden="true" />
              <h2 className={`c22-letter-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="c22-letter-body"
                style={{ fontSize: `${config.fontSize}px` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`c22-space ${ch.index < revealedCount ? 'is-settled' : 'is-hidden'}`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="c22-word-wrap">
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
                          ? config.revealStyle === 'emerald-shimmer'
                            ? 'is-fresh-emerald'
                            : 'is-fresh-glow'
                          : 'is-settled';

                        return (
                          <span key={ch.index} className={`c22-char ${charClass}`}>
                            {ch.text}
                            {isActiveTip && <span className="c22-writing-spark" aria-hidden="true" />}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>
            </div>

            <div className="c22-corner-actions">
              {config.soundEnabled && (
                <button
                  type="button"
                  className="c22-corner-btn"
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                >
                  {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                </button>
              )}
              {isWriting ? (
                <button type="button" className="c22-corner-btn" onClick={handleRevealAll}>
                  <Sparkles size={12} /> Hiện hết
                </button>
              ) : (
                <button type="button" className="c22-corner-btn" onClick={handleReplay}>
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
