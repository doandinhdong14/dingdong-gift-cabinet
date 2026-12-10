import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ArrowRight, RotateCcw, Calendar, TreePine, Clock, Sparkles } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { Card33Stage } from './stages/card-33/Card33Stage';
import { Card13Stage } from './stages/card-13/Card13Stage';
import { Card24Stage } from './stages/card-24/Card24Stage';
import { Card26Stage } from './stages/card-26/Card26Stage';
import './greetingCard.css';

export type { GreetingCardStageId };

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CARD_STAGES: GreetingCardStageMeta[] = [
  { id: 'card-33', sourceCard: '33', label: '1. Vòng quay ngày lễ', title: 'Vòng Quay Ngày Lễ Giáng Sinh (Card 33)' },
  { id: 'card-13', sourceCard: '13', label: '2. Cây thông ASCII', title: 'Cây Thông ASCII 3D (Card 13)' },
  { id: 'card-24', sourceCard: '24', label: '3. Thư đồng hồ cổ', title: 'Bưu Thiếp Đồng Hồ Cổ (Card 24)' },
  { id: 'card-26', sourceCard: '26', label: '4. Vũ trụ đỏ nhung', title: 'Vũ Trụ Đỏ Nhung & Quả Châu (Card 26)' },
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

  const defaultStage = initialStage ?? mergedConfig.initialStage ?? 'card-33';
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(defaultStage);
  const targetStage = controlledStage ?? internalStage;

  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(targetStage);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [openedMap, setOpenedMap] = useState<Record<string, boolean>>({});
  void openedMap;
  void setOpenedMap;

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
    setOpenedMap({});
  }, [effectiveRunId]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'christmas-quartet-12',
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
    goToStage('card-33');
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
    <div className={`cq12-shell ${className}`} style={style} data-stage={renderedStage}>
      <div className="cq12-stage-layer">
        {renderedStage === 'card-33' && (
          <Card33Stage config={synced.card33} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-13' && (
          <Card13Stage config={synced.card13} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-24' && (
          <Card24Stage
            config={synced.card24}
            runtime={runtime}
            emit={handleStageEvent}
            onOpenedChange={(opened) => setOpenedMap((prev) => ({ ...prev, ['card-24']: opened }))}
          />
        )}
        {renderedStage === 'card-26' && (
          <Card26Stage config={synced.card26} runtime={runtime} emit={handleStageEvent} />
        )}
      </div>

      <div
        className={`cq12-transition-curtain ${isTransitioning ? 'is-active' : ''}`}
        aria-hidden="true"
      />

      <div className="cq12-hud-overlay">
        <div className="cq12-bottom-dock">
          {renderedStage === 'card-33' && (
            <button
              type="button"
              className={`cq12-cta-pill ${Boolean(completedMap['card-33']) ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-13')}
            >
              <TreePine size={14} />
              <span>Ngắm Cây Thông ASCII 3D (Card 13)</span>
              <ArrowRight size={14} />
            </button>
          )}

          {renderedStage === 'card-13' && (
            <button
              type="button"
              className={`cq12-cta-pill ${Boolean(completedMap['card-13']) ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-24')}
            >
              <Clock size={14} />
              <span>Mở Thư Đồng Hồ Cổ (Card 24)</span>
              <ArrowRight size={14} />
            </button>
          )}

          {renderedStage === 'card-24' && (
            <button
              type="button"
              className={`cq12-cta-pill ${Boolean(openedMap['card-24']) ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-26')}
            >
              <Sparkles size={14} />
              <span>Vào Vũ Trụ Đỏ Nhung (Card 26)</span>
              <ArrowRight size={14} />
            </button>
          )}

          {renderedStage === 'card-26' && (
            <button
              type="button"
              className="cq12-cta-pill"
              onClick={handleReplayAll}
              title="Xem lại toàn bộ thiệp từ Màn 1"
            >
              <RotateCcw size={13} />
              <span>Xem lại từ Màn 1</span>
            </button>
          )}

          {mergedConfig.showStageNavigation && (
            <nav className="cq12-hud-bar" aria-label="Chuyển màn trong thiệp">
              {CARD_STAGES.map((stage) => {
                const isActive = targetStage === stage.id;
                const Icon =
                  stage.id === 'card-33' ? Calendar :
                  stage.id === 'card-13' ? TreePine :
                  stage.id === 'card-24' ? Clock :
                  stage.id === 'card-26' ? Sparkles :
                  RotateCcw;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`cq12-stage-tab ${isActive ? 'is-active' : ''}`}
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
