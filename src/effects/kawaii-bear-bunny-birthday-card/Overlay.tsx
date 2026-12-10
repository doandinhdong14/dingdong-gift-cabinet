import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { BirthdayChimePlayer } from './utils/chimeAudio';
import cardImg from './assets/card.jpg';
import './card42.css';

interface StarSpark {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  kind: 'star' | 'heart';
  durationSec: number;
  delaySec: number;
}

interface BokehOrb {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  tone: 'honey' | 'peach' | 'cream';
  durationSec: number;
  delaySec: number;
}

export const Overlay: React.FC<EffectProps<EffectConfig>> = ({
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
    const count = runtime.quality === 'low' ? 7 : 13;
    const tones: Array<'honey' | 'peach' | 'cream'> = ['honey', 'peach', 'cream'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 29 + 7) % 92) + 4,
      topPct: ((i * 39 + 11) % 86) + 7,
      sizePx: 48 + (i % 4) * 30,
      tone: tones[i % tones.length],
      durationSec: 7.2 + (i % 5) * 1.5,
      delaySec: -((i * 1.4) % 7),
    }));
  }, [runtime.quality]);

  const starSparks = useMemo<StarSpark[]>(() => {
    const count = runtime.quality === 'low' ? 12 : 24;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 43 + 8) % 94) + 3,
      topPct: ((i * 27 + 6) % 90) + 5,
      sizePx: i % 4 === 0 ? 11 : 7 + (i % 3) * 2,
      kind: i % 4 === 0 ? 'heart' : 'star',
      durationSec: 3.4 + (i % 5) * 1.1,
      delaySec: -((i * 0.9) % 5),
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
          emit({ type: 'complete', runId: runtime.runId });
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
            emit({ type: 'complete', runId: runtime.runId });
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
    emit({ type: 'interaction', name: 'card-42-reveal-all' });
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleReplayText = useCallback(() => {
    if (textZoneRef.current) textZoneRef.current.scrollTop = 0;
    emit({ type: 'interaction', name: 'card-42-replay-text' });
    startRevealSequence(true);
  }, [startRevealSequence, emit]);

  const isWriting = revealedCount < totalGraphemes;

  return (
    <div
      className={`c42-root ${runtime.isPaused ? 'is-paused' : ''}`}
      style={
        {
          '--c42-bg': config.backdropColor,
          '--c42-ink': config.inkColor,
          '--c42-title': config.titleColor,
          '--c42-accent': config.accentColor,
        } as React.CSSProperties
      }
    >
      <div className="c42-backdrop-aurora" />
      <div className="c42-backdrop-vignette" />

      {config.particlesEnabled && (
        <>
          <div className="c42-bokeh-layer" aria-hidden="true">
            {bokehOrbs.map((orb) => (
              <span
                key={orb.id}
                className={`c42-bokeh-orb is-${orb.tone}`}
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

          <div className="c42-sparks-layer" aria-hidden="true">
            {starSparks.map((sp) =>
              sp.kind === 'heart' ? (
                <span
                  key={sp.id}
                  className="c42-mini-heart"
                  style={{
                    left: `${sp.leftPct}%`,
                    top: `${sp.topPct}%`,
                    fontSize: `${sp.sizePx}px`,
                    animationDuration: `${sp.durationSec + 1.5}s`,
                    animationDelay: `${sp.delaySec}s`,
                  }}
                >
                  ♡
                </span>
              ) : (
                <span
                  key={sp.id}
                  className="c42-star-spark"
                  style={{
                    left: `${sp.leftPct}%`,
                    top: `${sp.topPct}%`,
                    width: `${sp.sizePx}px`,
                    height: `${sp.sizePx}px`,
                    animationDuration: `${sp.durationSec}s`,
                    animationDelay: `${sp.delaySec}s`,
                  }}
                />
              )
            )}
          </div>
        </>
      )}

      <div className="c42-stage">
        <div
          className={`c42-card-shell ${cardEntered ? 'is-entered' : ''}`}
          onPointerMove={handleCardMove}
          onPointerLeave={handleCardLeave}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="c42-card-halo" aria-hidden="true" />

          <div className="c42-card-frame">
            <img
              className="c42-card-img"
              src={cardImg}
              alt="Phiếu chúc mừng sinh nhật gấu con & thỏ dễ thương (Card 42)"
            />
            <div className="c42-card-sheen" aria-hidden="true" />

            <div ref={textZoneRef} className="c42-text-zone">
              <h2 className={`c42-greeting-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="c42-letter-body"
                style={{ fontSize: `clamp(11px, 2.85cqw, ${config.fontSize}px)` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`c42-space ${
                          ch.index < revealedCount ? 'is-settled' : 'is-hidden'
                        }`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="c42-word-wrap">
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
                            className={`c42-char ${charClass}`}
                          >
                            {ch.text}
                            {isActiveTip && (
                              <span className="c42-writing-spark" aria-hidden="true" />
                            )}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>

              {config.signatureText.trim().length > 0 && (
                <div className={`c42-signature ${signatureVisible ? 'is-visible' : ''}`}>
                  {config.signatureText}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="c42-stage-actions">
          {config.soundEnabled && (
            <button
              type="button"
              className="c42-action-btn"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
          {isWriting ? (
            <button type="button" className="c42-action-btn" onClick={handleRevealAll}>
              <Sparkles size={13} />
              <span>Hiện hết</span>
            </button>
          ) : (
            <button type="button" className="c42-action-btn" onClick={handleReplayText}>
              <RotateCcw size={13} />
              <span>Chạy lại chữ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
