import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, RotateCcw, Sparkles } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import { CARD36_DEFAULT_COPY, type Card36Language as CardLanguage, type Card36SyncedConfig } from '../../config';
import { WishTagCard } from './components/WishTagCard';
import {
  createSkySimulation,
  getPaletteSpec,
  launchSecondaryMiniRocket,
  renderSkySimulation,
  resetDynamicParticles,
  spawnFireworkExplosion,
  spawnSelectionSparkle,
  stepSkySimulation,
  type SkySimulationState,
} from './engine/skyFireworksEngine';
import './birthdayWishComet.css';

type WishPhase = 'choosing' | 'selecting' | 'morphing' | 'comet' | 'fireworks' | 'revealed';

const COPY_I18N = {
  vi: {
    eyebrowText: 'MỘT ĐIỀU ƯỚC',
    mainTitle: 'Bây giờ... chọn một điều ước cho ngày sinh nhật của cậu.',
    wishes: ['Hạnh phúc hơn', 'Trúng Vietlott', 'Khỏe mạnh hơn', 'Bình yên hơn'],
    revealEyebrow: '✦ ĐIỀU ƯỚC ĐÃ BAY LÊN TRỜI ĐÊM ✦',
    revealSubtitle: 'Điều ước đã hóa sao chổi bay lên trời đêm ✨',
    hintChoose: 'Chạm vào một thẻ điều ước để gửi lên trời đêm',
    replayLabel: 'Ước điều khác',
    fireworkTapHint: 'Chạm lên bầu trời để bắn thêm pháo hoa',
    langBadge: 'VN',
  },
  en: {
    eyebrowText: 'A BIRTHDAY WISH',
    mainTitle: 'Now... choose a wish for your birthday.',
    wishes: ['More Happiness', 'Win the Lottery', 'Better Health', 'More Peace'],
    revealEyebrow: '✦ WISH SENT TO THE NIGHT SKY ✦',
    revealSubtitle: 'Your wish soared into the night sky ✨',
    hintChoose: 'Tap a wish tag to launch it into the night sky',
    replayLabel: 'Make another wish',
    fireworkTapHint: 'Tap anywhere in the sky for more fireworks',
    langBadge: 'EN',
  },
} as const;

const SELECTING_DURATION = 0.64;
const MORPHING_DURATION = 0.42;
const REVEAL_DELAY_AFTER_BLAST = 0.85;

export interface Card36StageProps {
  config: Card36SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card36Stage: React.FC<Card36StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  const [lang, setLang] = useState<CardLanguage>(config.language);
  const [phase, setPhase] = useState<WishPhase>('choosing');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedWishText, setSelectedWishText] = useState<string>('');
  const [phaseAge, setPhaseAge] = useState<number>(0);
  const [timeSec, setTimeSec] = useState<number>(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null]);

  const simRef = useRef<SkySimulationState | null>(null);
  const phaseRef = useRef<WishPhase>('choosing');
  const phaseAgeRef = useRef<number>(0);
  const timeSecRef = useRef<number>(0);
  const cometStartRef = useRef<{ x: number; y: number }>({ x: 180, y: 260 });
  const secondaryFlagsRef = useRef<{ left: boolean; right: boolean; crown: boolean }>({
    left: false,
    right: false,
    crown: false,
  });
  const completedRunRef = useRef<string>('');
  const sparkleAccumulatorRef = useRef<number>(0);

  phaseRef.current = phase;
  phaseAgeRef.current = phaseAge;
  timeSecRef.current = timeSec;

  // Keep local language synced when preset/studio changes config.language
  useEffect(() => {
    setLang(config.language);
  }, [config.language]);

  const palette = useMemo(
    () => getPaletteSpec(config.fireworkPalette),
    [config.fireworkPalette]
  );

  // Resolve localized text while honoring user-customized fields
  const displayEyebrow =
    lang === 'en' && config.eyebrowText === CARD36_DEFAULT_COPY.eyebrowText
      ? COPY_I18N.en.eyebrowText
      : lang === 'vi' && config.eyebrowText === COPY_I18N.en.eyebrowText
      ? COPY_I18N.vi.eyebrowText
      : config.eyebrowText;

  const displayTitle =
    lang === 'en' && config.mainTitle === CARD36_DEFAULT_COPY.mainTitle
      ? COPY_I18N.en.mainTitle
      : lang === 'vi' && config.mainTitle === COPY_I18N.en.mainTitle
      ? COPY_I18N.vi.mainTitle
      : config.mainTitle;

  const displaySubtitle =
    lang === 'en' && config.revealSubtitle === CARD36_DEFAULT_COPY.revealSubtitle
      ? COPY_I18N.en.revealSubtitle
      : lang === 'vi' && config.revealSubtitle === COPY_I18N.en.revealSubtitle
      ? COPY_I18N.vi.revealSubtitle
      : config.revealSubtitle;

  const wishes = useMemo(() => {
    const raw = [config.wish1, config.wish2, config.wish3, config.wish4];
    const viDefaults = [CARD36_DEFAULT_COPY.wish1, CARD36_DEFAULT_COPY.wish2, CARD36_DEFAULT_COPY.wish3, CARD36_DEFAULT_COPY.wish4];
    const enDefaults = COPY_I18N.en.wishes;
    return raw.map((w, idx) => {
      if (lang === 'en' && w === viDefaults[idx]) return enDefaults[idx];
      if (lang === 'vi' && w === enDefaults[idx]) return COPY_I18N.vi.wishes[idx];
      return w;
    });
  }, [config.wish1, config.wish2, config.wish3, config.wish4, lang]);

  const ensureSimSize = useCallback(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return null;

    const rect = root.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));
    const maxDpr = runtime.quality === 'low' ? 1.25 : 2;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);

    if (
      canvas.width !== Math.round(width * dpr) ||
      canvas.height !== Math.round(height * dpr)
    ) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (
      !simRef.current ||
      Math.abs(simRef.current.width - width) > 2 ||
      Math.abs(simRef.current.height - height) > 2
    ) {
      simRef.current = createSkySimulation(width, height, config.starDensity, runtime.quality);
    }

    return { sim: simRef.current, ctx, width, height };
  }, [config.starDensity, runtime.quality]);

  // Rebuild starfield when starDensity or quality changes
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));
    simRef.current = createSkySimulation(width, height, config.starDensity, runtime.quality);
  }, [config.starDensity, runtime.quality]);

  const resetSequence = useCallback(() => {
    completedRunRef.current = '';
    sparkleAccumulatorRef.current = 0;
    secondaryFlagsRef.current = { left: false, right: false, crown: false };
    phaseRef.current = 'choosing';
    phaseAgeRef.current = 0;
    setPhase('choosing');
    setPhaseAge(0);
    setSelectedIndex(null);
    setSelectedWishText('');
    if (simRef.current) {
      resetDynamicParticles(simRef.current);
    }
  }, []);

  // Reset cleanly on host Replay (runId change)
  useEffect(() => {
    resetSequence();
  }, [runtime.runId, resetSequence]);

  // Resize observer to keep canvas sharp
  useEffect(() => {
    ensureSimSize();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      ensureSimSize();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [ensureSimSize]);

  // Main 60fps simulation & render loop (respects pause, visibility, speed, reducedMotion)
  useEffect(() => {
    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const env = ensureSimSize();
      if (!env || !env.ctx) return;
      const { sim, ctx, width, height } = env;

      if (!runtime.isPaused && runtime.isVisible) {
        const speedMult =
          typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
        const dt = rawDt * speedMult;

        const nextTime = timeSecRef.current + dt;
        timeSecRef.current = nextTime;
        setTimeSec(nextTime);

        let curPhase = phaseRef.current;
        let nextAge = phaseAgeRef.current + dt;

        const startX = cometStartRef.current.x;
        const startY = cometStartRef.current.y;
        const apexX = width * 0.5;
        const apexY = Math.max(66, height * 0.27);

        // Phase transitions driven strictly by delta time
        if (curPhase === 'selecting') {
          sparkleAccumulatorRef.current += dt;
          if (!runtime.reducedMotion && sparkleAccumulatorRef.current >= 0.045) {
            sparkleAccumulatorRef.current = 0;
            spawnSelectionSparkle(sim, startX, startY, palette, false, 3);
          }
          if (nextAge >= SELECTING_DURATION) {
            curPhase = 'morphing';
            nextAge -= SELECTING_DURATION;
            phaseRef.current = 'morphing';
            setPhase('morphing');
          }
        }

        if (curPhase === 'morphing') {
          sparkleAccumulatorRef.current += dt;
          if (!runtime.reducedMotion && sparkleAccumulatorRef.current >= 0.032) {
            sparkleAccumulatorRef.current = 0;
            spawnSelectionSparkle(sim, startX, startY, palette, true, 5);
          }
          if (nextAge >= MORPHING_DURATION) {
            curPhase = 'comet';
            nextAge -= MORPHING_DURATION;
            phaseRef.current = 'comet';
            setPhase('comet');
            spawnSelectionSparkle(sim, startX, startY, palette, false, 16);
          }
        }

        const cometDur = Math.max(0.8, config.cometDuration);
        if (curPhase === 'comet' && nextAge >= cometDur) {
          curPhase = 'fireworks';
          nextAge -= cometDur;
          phaseRef.current = 'fireworks';
          setPhase('fireworks');
          secondaryFlagsRef.current = { left: false, right: false, crown: false };

          spawnFireworkExplosion(
            sim,
            apexX,
            apexY,
            palette,
            config.fireworkIntensity,
            runtime.quality,
            1.05,
            true
          );

          emit({
            type: 'interaction',
            name: 'comet-exploded',
            payload: { wishText: selectedWishText },
          });
        }

        if (curPhase === 'fireworks' || curPhase === 'revealed') {
          // Harmonic secondary celebratory firework bursts
          if (config.secondaryBursts) {
            const totalAfterBlast =
              curPhase === 'fireworks' ? nextAge : nextAge + REVEAL_DELAY_AFTER_BLAST;

            if (!secondaryFlagsRef.current.left && totalAfterBlast >= 0.42) {
              secondaryFlagsRef.current.left = true;
              launchSecondaryMiniRocket(
                sim,
                width * 0.28,
                height * 0.72,
                width * 0.21,
                Math.max(58, height * 0.24),
                palette.fireworkColors[2] || palette.cometOuter,
                0.78
              );
            }
            if (!secondaryFlagsRef.current.right && totalAfterBlast >= 0.88) {
              secondaryFlagsRef.current.right = true;
              launchSecondaryMiniRocket(
                sim,
                width * 0.72,
                height * 0.72,
                width * 0.79,
                Math.max(64, height * 0.26),
                palette.fireworkColors[1] || palette.cometInner,
                0.82
              );
            }
            if (!secondaryFlagsRef.current.crown && totalAfterBlast >= 1.42) {
              secondaryFlagsRef.current.crown = true;
              launchSecondaryMiniRocket(
                sim,
                width * 0.5,
                height * 0.65,
                width * 0.5,
                Math.max(46, height * 0.17),
                palette.fireworkColors[0] || palette.cometCore,
                0.7
              );
            }
          }

          if (curPhase === 'fireworks' && nextAge >= REVEAL_DELAY_AFTER_BLAST) {
            curPhase = 'revealed';
            nextAge -= REVEAL_DELAY_AFTER_BLAST;
            phaseRef.current = 'revealed';
            setPhase('revealed');

            if (completedRunRef.current !== runtime.runId) {
              completedRunRef.current = runtime.runId;
              emit({
                type: 'complete',
                stageId: 'card-36',
                runId: runtime.runId,
                payload: { wishText: selectedWishText },
              });
            }
          }
        }

        phaseAgeRef.current = nextAge;
        setPhaseAge(nextAge);

        const cometProgress =
          curPhase === 'comet' ? Math.min(1, nextAge / cometDur) : 0;

        stepSkySimulation(sim, dt, {
          phase: curPhase,
          cometStartX: startX,
          cometStartY: startY,
          cometApexX: apexX,
          cometApexY: apexY,
          cometProgress,
          palette,
          fireworkIntensity: config.fireworkIntensity,
          quality: runtime.quality,
          reducedMotion: runtime.reducedMotion,
        });
      }

      // Compute nightMix & spotlight state for render
      const curPhase = phaseRef.current;
      const age = phaseAgeRef.current;
      let nightMix = 0;
      let spotlightAlpha = 0;
      let spotlightPos: { x: number; y: number } | null = null;

      if (curPhase === 'selecting') {
        const u = Math.min(1, age / SELECTING_DURATION);
        nightMix = u * 0.22;
        spotlightAlpha = u * 0.85;
        spotlightPos = cometStartRef.current;
      } else if (curPhase === 'morphing') {
        const u = Math.min(1, age / MORPHING_DURATION);
        nightMix = 0.22 + u * 0.48;
        spotlightAlpha = 0.85 + Math.sin(u * Math.PI) * 0.35;
        spotlightPos = cometStartRef.current;
      } else if (curPhase === 'comet') {
        const u = Math.min(1, age / Math.max(0.8, config.cometDuration));
        nightMix = 0.7 + Math.min(1, u * 2.2) * 0.3;
        spotlightAlpha = Math.max(0, 0.75 * (1 - u * 2.5));
        spotlightPos = cometStartRef.current;
      } else if (curPhase === 'fireworks' || curPhase === 'revealed') {
        nightMix = 1;
      }

      renderSkySimulation(ctx, sim, {
        timeSec: timeSecRef.current,
        nightMix,
        roomBgColor: config.roomBgColor,
        nightSkyColor: config.nightSkyColor,
        palette,
        spotlightPos,
        spotlightAlpha,
        reducedMotion: runtime.reducedMotion,
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [
    config.cometDuration,
    config.fireworkIntensity,
    config.nightSkyColor,
    config.roomBgColor,
    config.secondaryBursts,
    emit,
    ensureSimSize,
    palette,
    runtime.isPaused,
    runtime.isVisible,
    runtime.quality,
    runtime.reducedMotion,
    runtime.runId,
    runtime.speed,
    selectedWishText,
  ]);

  const handleSelectWish = useCallback(
    (index: number, wishText: string, buttonEl: HTMLButtonElement) => {
      if (phaseRef.current !== 'choosing') return;

      const root = rootRef.current;
      if (root) {
        const rootRect = root.getBoundingClientRect();
        const btnRect = buttonEl.getBoundingClientRect();
        cometStartRef.current = {
          x: btnRect.left - rootRect.left + btnRect.width * 0.5,
          y: btnRect.top - rootRect.top + btnRect.height * 0.5,
        };
      }

      setSelectedIndex(index);
      setSelectedWishText(wishText);
      phaseRef.current = 'selecting';
      phaseAgeRef.current = 0;
      setPhase('selecting');
      setPhaseAge(0);

      emit({
        type: 'interaction',
        name: 'wish-selected',
        payload: { wishIndex: index, wishText },
      });
    },
    [emit]
  );

  const handleSkyTap = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (phaseRef.current !== 'revealed') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button')) return;

      const root = rootRef.current;
      const sim = simRef.current;
      if (!root || !sim) return;

      const rect = root.getBoundingClientRect();
      const tx = e.clientX - rect.left;
      const ty = Math.min(rect.height * 0.55, Math.max(44, e.clientY - rect.top));

      launchSecondaryMiniRocket(
        sim,
        tx + (sim.rng() - 0.5) * 32,
        rect.height * 0.78,
        tx,
        ty,
        palette.fireworkColors[Math.floor(sim.rng() * palette.fireworkColors.length)],
        0.85
      );
    },
    [palette.fireworkColors]
  );

  const handleToggleLanguage = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));
  }, []);

  const t = COPY_I18N[lang];
  const isChoosing = phase === 'choosing';
  const showSelectionGrid =
    phase === 'choosing' || phase === 'selecting' || phase === 'morphing';

  const headerOpacity =
    phase === 'choosing'
      ? 1
      : phase === 'selecting'
      ? Math.max(0, 1 - phaseAge / 0.34)
      : 0;

  const selectionProgress =
    phase === 'selecting'
      ? Math.min(1, phaseAge / SELECTING_DURATION)
      : phase === 'morphing'
      ? 1
      : 0;

  const morphProgress =
    phase === 'morphing' ? Math.min(1, phaseAge / MORPHING_DURATION) : 0;

  const revealOpacity =
    phase === 'revealed' ? Math.min(1, phaseAge / 0.65) : 0;

  return (
    <div
      ref={rootRef}
      className="bc36-root"
      role="region"
      aria-label="Thiệp điều ước sinh nhật sao chổi pháo hoa 2D"
      onPointerDown={handleSkyTap}
      style={{
        backgroundColor: config.roomBgColor,
        color: config.textColor,
      }}
    >
      <canvas ref={canvasRef} className="bc36-sky-canvas" aria-hidden="true" />

      {showSelectionGrid && (
        <div className="bc36-stage">
          <div className="bc36-header" style={{ opacity: headerOpacity }}>
            <p className="bc36-eyebrow">{displayEyebrow}</p>
            <h2 className="bc36-title" style={{ color: config.textColor }}>
              {displayTitle}
            </h2>
          </div>

          <div className="bc36-grid" role="group" aria-label="Danh sách điều ước">
            {wishes.map((wish, idx) => {
              const isSelected = selectedIndex === idx;
              const isDimmed = selectedIndex !== null && !isSelected;
              const swayDeg =
                runtime.reducedMotion || !isChoosing
                  ? 0
                  : Math.sin(timeSec * 1.45 + idx * 1.35) * 1.25;

              return (
                <WishTagCard
                  key={idx}
                  wishText={wish}
                  paperColor={config.tagPaperColor}
                  ribbonColor={config.ribbonColor}
                  isSelected={isSelected}
                  isDimmed={isDimmed}
                  selectionProgress={isSelected ? selectionProgress : 0}
                  morphProgress={isSelected ? morphProgress : 0}
                  swayDeg={swayDeg}
                  disabled={!isChoosing}
                  buttonRef={(el) => {
                    tagRefs.current[idx] = el;
                  }}
                  onSelect={(el) => handleSelectWish(idx, wish, el)}
                />
              );
            })}
          </div>
        </div>
      )}

      {phase === 'revealed' && (
        <div
          className="bc36-reveal-layer"
          style={{
            opacity: revealOpacity,
            transform: `translateY(${((1 - revealOpacity) * 14).toFixed(1)}px)`,
          }}
        >
          <div className="bc36-reveal-card">
            <p className="bc36-reveal-eyebrow">{t.revealEyebrow}</p>
            <h2 className="bc36-reveal-wish">“{selectedWishText}”</h2>
            <p className="bc36-reveal-sub">{displaySubtitle}</p>

            <div className="bc36-reveal-actions">
              <button
                type="button"
                className="bc36-replay-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  resetSequence();
                }}
              >
                <RotateCcw size={14} />
                <span>{t.replayLabel}</span>
              </button>
            </div>
            <p className="bc36-sky-tap-hint">
              <Sparkles size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              {t.fireworkTapHint}
            </p>
          </div>
        </div>
      )}

      {isChoosing && (
        <div className="bc36-bottom-bar">
          {config.showLanguageToggle && (
            <button
              type="button"
              className="bc36-lang-btn"
              onClick={handleToggleLanguage}
              aria-label="Chuyển ngôn ngữ Việt / Anh"
            >
              <Globe size={14} color="#63aef8" />
              <span>{t.langBadge}</span>
            </button>
          )}
          <div className="bc36-hint-pill">{t.hintChoose}</div>
        </div>
      )}
    </div>
  );
};
