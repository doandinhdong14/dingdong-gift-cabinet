import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ArrowRight, RotateCcw, Flower2, Mail, Cake, Sparkles, Orbit, Heart } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { Card5Stage } from './stages/card-5/Card5Stage';
import { Card40Stage } from './stages/card-40/Card40Stage';
import { Card35Stage } from './stages/card-35/Card35Stage';
import { Card36Stage } from './stages/card-36/Card36Stage';
import { Card80Stage } from './stages/card-80/Card80Stage';
import { Card12Stage } from './stages/card-12/Card12Stage';
import './greetingCard.css';

export type { GreetingCardStageId };

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CARD_STAGES: GreetingCardStageMeta[] = [
  { id: 'card-5', sourceCard: '5', label: '1. Bó hoa ảnh', title: 'Bó Hoa Kỷ Niệm Bung Ảnh (Card 5)' },
  { id: 'card-40', sourceCard: '40', label: '2. Thiệp thư', title: 'Thiệp Thư Botanical Boho (Card 40)' },
  { id: 'card-35', sourceCard: '35', label: '3. Thổi nến 2D', title: 'Bánh Sinh Nhật Thổi Nến 2D (Card 35)' },
  { id: 'card-36', sourceCard: '36', label: '4. Điều ước', title: 'Điều Ước Sao Chổi & Pháo Hoa (Card 36)' },
  { id: 'card-80', sourceCard: '80', label: '5. Vũ trụ ảnh', title: 'Vũ Trụ Polaroid & Lời Chúc (Card 80)' },
  { id: 'card-12', sourceCard: '12', label: '6. Trái tim 3D', title: 'Trái Tim Chữ Bay Sinh Nhật (Card 12)' },
];

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  initialStage?: GreetingCardStageId;
  activeStage?: GreetingCardStageId;
  onStageChange?: (stageId: GreetingCardStageId) => void;
  onEvent?: (event: CardEvent) => void;
  runtimeOverrides?: {
    runId?: string;
    isPaused?: boolean;
    speed?: number;
    quality?: CardQuality;
  };
  className?: string;
  style?: React.CSSProperties;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config,
  initialStage,
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  runtimeOverrides,
  className = '',
  style,
}) => {
  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const raw = { ...defaults, ...config };
    const parsed = configCodec.parse(raw);
    return parsed.success ? parsed.data : defaults;
  }, [config]);

  const defaultStage = initialStage ?? mergedConfig.initialStage ?? 'card-5';
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(defaultStage);
  const targetStage = controlledStage ?? internalStage;

  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(targetStage);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  const [internalRunId, setInternalRunId] = useState<string>(
    () => `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const transitionTimerRef = useRef<number | null>(null);
  const fadeInTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onVis = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    let mq: MediaQueryList | null = null;
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onMotion);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener('change', onMotion);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (targetStage === renderedStage) return;

    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);

    setIsTransitioning(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedStage(targetStage);
      fadeInTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 36);
    }, 220);
  }, [targetStage, renderedStage]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);
  const effectiveRunId = runtimeOverrides?.runId || internalRunId;

  useEffect(() => {
    setCompletedMap({});
  }, [effectiveRunId]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'birthday-sextet-19',
      runId: effectiveRunId,
      quality: runtimeOverrides?.quality || 'high',
      reducedMotion,
      isPaused: Boolean(runtimeOverrides?.isPaused),
      isVisible,
      speed: runtimeOverrides?.speed ?? 1.0,
    }),
    [effectiveRunId, runtimeOverrides, reducedMotion, isVisible]
  );

  const goToStage = useCallback(
    (nextStage: GreetingCardStageId) => {
      if (controlledStage === undefined) {
        setInternalStage(nextStage);
      }
      onStageChange?.(nextStage);
    },
    [controlledStage, onStageChange]
  );

  const handleReplayAll = useCallback(() => {
    setInternalRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    goToStage('card-5');
  }, [goToStage]);

  const handleStageEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === 'complete' && ev.stageId) {
        setCompletedMap((prev) => ({ ...prev, [ev.stageId!]: true }));
      }
      onEvent?.(ev);
    },
    [onEvent]
  );

  return (
    <div className={`bs19-shell ${className}`} style={style} data-stage={renderedStage}>
      <div className="bs19-stage-layer">
        {renderedStage === 'card-5' && (
          <Card5Stage config={synced.card5} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-40' && (
          <Card40Stage config={synced.card40} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-35' && (
          <Card35Stage config={synced.card35} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-36' && (
          <Card36Stage config={synced.card36} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-80' && (
          <Card80Stage config={synced.card80} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-12' && (
          <Card12Stage config={synced.card12} runtime={runtime} emit={handleStageEvent} />
        )}
      </div>

      <div
        className={`bs19-transition-curtain ${isTransitioning ? 'is-active' : ''}`}
        aria-hidden="true"
      />

      <div className="bs19-hud-overlay">
        <div className="bs19-bottom-dock">
          {renderedStage === 'card-5' && (
            <button
              type="button"
              className={`bs19-cta-pill ${completedMap['card-5'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-40')}
            >
              <Mail size={14} />
              <span>Đọc Thiệp Chúc Mừng (Card 40)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-40' && (
            <button
              type="button"
              className={`bs19-cta-pill ${completedMap['card-40'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-35')}
            >
              <Cake size={14} />
              <span>Đến Bánh Sinh Nhật (Card 35)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-35' && (
            <button
              type="button"
              className={`bs19-cta-pill ${completedMap['card-35'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-36')}
            >
              <Sparkles size={14} />
              <span>Chọn Điều Ước Sao Chổi (Card 36)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-36' && (
            <button
              type="button"
              className={`bs19-cta-pill ${completedMap['card-36'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-80')}
            >
              <Orbit size={14} />
              <span>Vào Vũ Trụ Kỷ Niệm (Card 80)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-80' && (
            <button
              type="button"
              className={`bs19-cta-pill ${completedMap['card-80'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-12')}
            >
              <Heart size={14} />
              <span>Xem Trái Tim Kết Thúc (Card 12)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-12' && (
            <button
              type="button"
              className="bs19-cta-pill"
              onClick={handleReplayAll}
              title="Xem lại toàn bộ thiệp từ Màn 1"
            >
              <RotateCcw size={13} />
              <span>Xem lại từ Màn 1</span>
            </button>
          )}

          {mergedConfig.showStageNavigation && (
            <nav className="bs19-hud-bar" aria-label="Chuyển màn trong thiệp">
              {CARD_STAGES.map((stage) => {
                const isActive = targetStage === stage.id;
                const Icon =
                  stage.id === 'card-5' ? Flower2 :
                  stage.id === 'card-40' ? Mail :
                  stage.id === 'card-35' ? Cake :
                  stage.id === 'card-36' ? Sparkles :
                  stage.id === 'card-80' ? Orbit :
                  stage.id === 'card-12' ? Heart :
                  RotateCcw;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`bs19-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    title={stage.title}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <Icon size={12} />
                    <span>{stage.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

export default GreetingCard;
