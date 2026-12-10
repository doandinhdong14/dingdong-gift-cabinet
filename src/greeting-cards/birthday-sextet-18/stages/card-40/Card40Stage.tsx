import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card40SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { BirthdayChimePlayer } from './utils/chimeAudio';
import cardImg from './assets/card.jpg';
import './card40.css';

interface FloatingParticle {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

interface BokehOrb {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  hue: 'amber' | 'terracotta' | 'cream';
  durationSec: number;
  delaySec: number;
}

export interface Card40StageProps {
  config: Card40SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card40Stage: React.FC<Card40StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  const [cardEntered, setCardEntered] = useState<boolean>(false);
  const [titleVisible, setTitleVisible] = useState<boolean>(false);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [signatureVisible, setSignatureVisible] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const revealStartRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<BirthdayChimePlayer | null>(null);
  const textZoneRef = useRef<HTMLDivElement | null>(null);
  const activeTipRef = useRef<HTMLSpanElement | null>(null);

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.letterMessage),
    [config.letterMessage]
  );

  const bokehOrbs = useMemo<BokehOrb[]>(() => {
    const count = runtime.quality === 'low' ? 6 : 12;
    const hues: Array<'amber' | 'terracotta' | 'cream'> = ['amber', 'terracotta', 'cream'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 29 + 8) % 92) + 4,
      topPct: ((i * 37 + 12) % 86) + 7,
      sizePx: 54 + (i % 4) * 34,
      hue: hues[i % hues.length],
      durationSec: 7.5 + (i % 5) * 1.8,
      delaySec: -((i * 1.7) % 8),
    }));
  }, [runtime.quality]);

  const motes = useMemo<FloatingParticle[]>(() => {
    const count = runtime.quality === 'low' ? 12 : 28;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 41 + 9) % 96) + 2,
      topPct: ((i * 23 + 7) % 92) + 4,
      sizePx: 3 + (i % 4) * 1.8,
      durationSec: 5.5 + (i % 5) * 1.3,
      delaySec: -((i * 1.2) % 7),
    }));
  }, [runtime.quality]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const startRevealSequence = useCallback(
    (playAudio: boolean) => {
      completedRunRef.current = '';
      pausedAtRef.current = null;
      setTilt({ rx: 0, ry: 0 });
      setRevealedCount(0);
      setSignatureVisible(false);

      if (runtime.reducedMotion) {
        setCardEntered(true);
        setTitleVisible(true);
        setRevealedCount(totalGraphemes);
        setSignatureVisible(true);
        revealStartRef.current = null;
        if (completedRunRef.current !== runtime.runId) {
          completedRunRef.current = runtime.runId;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-40' });
        }
        return;
      }

      setCardEntered(false);
      setTitleVisible(false);
      revealStartRef.current = performance.now() + 720;

      if (playAudio && config.soundEnabled && !muted) {
        audioRef.current ??= new BirthdayChimePlayer();
        audioRef.current.playSparkleChime();
      }

      const t1 = window.setTimeout(() => setCardEntered(true), 40);
      const t2 = window.setTimeout(() => setTitleVisible(true), 360);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    },
    [runtime.reducedMotion, runtime.runId, totalGraphemes, config.soundEnabled, muted, emit]
  );

  useEffect(() => {
    return startRevealSequence(false);
  }, [runtime.runId, config.letterMessage, startRevealSequence]);

  useEffect(() => {
    if (runtime.isPaused) {
      if (pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      return;
    }

    if (pausedAtRef.current !== null && revealStartRef.current !== null) {
      revealStartRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
  }, [runtime.isPaused]);

  useEffect(() => {
    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (runtime.isPaused || revealStartRef.current === null) return;

      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
      const elapsedSec = ((now - revealStartRef.current) / 1000) * speedMult;

      if (elapsedSec > 0) {
        const nextCount = Math.min(totalGraphemes, Math.floor(elapsedSec * config.revealSpeed));
        setRevealedCount((prev) => (nextCount !== prev ? nextCount : prev));

        if (nextCount >= totalGraphemes) {
          setSignatureVisible(true);
          revealStartRef.current = null;
          if (completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-40' });
          }
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [config.revealSpeed, totalGraphemes, runtime.isPaused, runtime.speed, runtime.runId, emit]);

  useEffect(() => {
    const zone = textZoneRef.current;
    const tip = activeTipRef.current;
    if (!zone || !tip) return;
    const zoneRect = zone.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    if (tipRect.bottom > zoneRect.bottom - 10) {
      zone.scrollTo({ top: zone.scrollTop + (tipRect.bottom - zoneRect.bottom) + 18, behavior: 'smooth' });
    }
  }, [revealedCount]);

  const handleCardMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!config.tiltEnabled || runtime.reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({ rx: -ny * 7, ry: nx * 9 });
    },
    [config.tiltEnabled, runtime.reducedMotion]
  );

  const handleCardLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handleRevealAll = useCallback(() => {
    revealStartRef.current = null;
    setCardEntered(true);
    setTitleVisible(true);
    setRevealedCount(totalGraphemes);
    setSignatureVisible(true);
    emit({ type: 'interaction', name: 'card-40-reveal-all' });
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-40' });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleReplayText = useCallback(() => {
    if (textZoneRef.current) textZoneRef.current.scrollTop = 0;
    emit({ type: 'interaction', name: 'card-40-replay-text' });
    startRevealSequence(true);
  }, [startRevealSequence, emit]);

  const isWriting = revealedCount < totalGraphemes;

  return (
    <div
      className={`c40-root ${runtime.isPaused ? 'is-paused' : ''}`}
      style={
        {
          '--c40-bg': config.backdropColor,
          '--c40-ink': config.inkColor,
          '--c40-title': config.titleColor,
          '--c40-accent': config.accentColor,
        } as React.CSSProperties
      }
    >
      {/* Rich Boho Sunset Layered Backdrop */}
      <div className="c40-backdrop-aurora" />
      <div className="c40-backdrop-vignette" />

      {/* Subtle Boho Botanical Silhouettes in Backdrop */}
      <svg className="c40-bg-leaf c40-bg-leaf-tl" viewBox="0 0 200 200" aria-hidden="true">
        <path
          d="M15,10 C65,12 128,44 166,112 C125,106 94,95 69,76 C94,104 114,132 132,168 C88,154 55,126 32,88 C42,126 52,155 68,186 C26,154 8,92 15,10 Z"
          fill="currentColor"
        />
      </svg>
      <svg className="c40-bg-leaf c40-bg-leaf-br" viewBox="0 0 200 200" aria-hidden="true">
        <path
          d="M185,190 C135,188 72,156 34,88 C75,94 106,105 131,124 C106,96 86,68 68,32 C112,46 145,74 168,112 C158,74 148,45 132,14 C174,46 192,108 185,190 Z"
          fill="currentColor"
        />
      </svg>

      {config.particlesEnabled && (
        <>
          <div className="c40-bokeh-layer" aria-hidden="true">
            {bokehOrbs.map((orb) => (
              <span
                key={orb.id}
                className={`c40-bokeh-orb is-${orb.hue}`}
                style={{
                  left: `${orb.leftPct}%`,
                  top: `${orb.topPct}%`,
                  width: `${orb.sizePx}px`,
                  height: `${orb.sizePx}px`,
                  animationDuration: `${orb.durationSec}s`,
                  animationDelay: `${orb.delaySec}s`,
                }}
              />
            ))}
          </div>

          <div className="c40-motes-layer" aria-hidden="true">
            {motes.map((m) => (
              <span
                key={m.id}
                className="c40-mote"
                style={{
                  left: `${m.leftPct}%`,
                  top: `${m.topPct}%`,
                  width: `${m.sizePx}px`,
                  height: `${m.sizePx}px`,
                  animationDuration: `${m.durationSec}s`,
                  animationDelay: `${m.delaySec}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Main Card Stage */}
      <div className="c40-stage">
        <div
          className={`c40-card-shell ${cardEntered ? 'is-entered' : ''}`}
          onPointerMove={handleCardMove}
          onPointerLeave={handleCardLeave}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="c40-card-halo" aria-hidden="true" />

          <div className="c40-card-frame">
            <img
              className="c40-card-img"
              src={cardImg}
              alt="Phiếu chúc mừng sinh nhật Boho lá nhiệt đới (Card 40)"
            />
            <div className="c40-card-sheen" aria-hidden="true" />

            {/* Progressive Text Reveal Zone */}
            <div ref={textZoneRef} className="c40-text-zone">
              <h2 className={`c40-greeting-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="c40-letter-body"
                style={{ fontSize: `clamp(11.5px, 2.9cqw, ${config.fontSize}px)` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`c40-space ${
                          ch.index < revealedCount ? 'is-settled' : 'is-hidden'
                        }`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="c40-word-wrap">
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
                          ? config.revealStyle === 'sparkle-pen'
                            ? 'is-fresh-spark'
                            : 'is-fresh-glow'
                          : 'is-settled';

                        return (
                          <span
                            key={ch.index}
                            ref={isActiveTip ? activeTipRef : undefined}
                            className={`c40-char ${charClass}`}
                          >
                            {ch.text}
                            {isActiveTip && (
                              <span className="c40-writing-spark" aria-hidden="true" />
                            )}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>

              {config.signatureText.trim().length > 0 && (
                <div className={`c40-signature ${signatureVisible ? 'is-visible' : ''}`}>
                  {config.signatureText}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Unobtrusive Stage Action Bar Outside Card */}
        <div className="c40-stage-actions">
          {config.soundEnabled && (
            <button
              type="button"
              className="c40-action-btn"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
          {isWriting ? (
            <button type="button" className="c40-action-btn" onClick={handleRevealAll}>
              <Sparkles size={13} />
              <span>Hiện hết</span>
            </button>
          ) : (
            <button type="button" className="c40-action-btn" onClick={handleReplayText}>
              <RotateCcw size={13} />
              <span>Chạy lại chữ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
