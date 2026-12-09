import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { TreePine, Mail, Sparkles } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardRuntime } from './runtime';
import { Card13Stage } from './stages/card-13/Card13Stage';
import { Card23Stage } from './stages/card-23/Card23Stage';
import { Card26Stage } from './stages/card-26/Card26Stage';
import './greetingCard.css';

export interface GreetingCardStageInfo {
  id: GreetingCardStageId;
  sourceCard: '13' | '23' | '26';
  label: string;
  title: string;
}

export const STAGES: GreetingCardStageInfo[] = [
  { id: 'card-13', sourceCard: '13', label: 'Cây Thông 3D', title: 'Cây Thông ASCII 3D (Card 13)' },
  { id: 'card-23', sourceCard: '23', label: 'Bưu Thiếp Chú Lùn', title: 'Bưu Thiếp Quả Châu & Chú Lùn (Card 23)' },
  { id: 'card-26', sourceCard: '26', label: 'Vũ Trụ Đỏ Nhung', title: 'Vũ Trụ Lời Chúc Đỏ Nhung 3D (Card 26)' },
];

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  runtime?: Partial<CardRuntime>;
  activeStage?: GreetingCardStageId;
  onStageChange?: (stageId: GreetingCardStageId) => void;
  onEvent?: (event: CardEvent) => void;
  className?: string;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config: configOverride,
  runtime: runtimeOverride,
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  className,
}) => {
  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const candidate = { ...defaults, ...(configOverride ?? {}) };
    const parsed = configCodec.parse(candidate);
    return parsed.success ? parsed.data : defaults;
  }, [configOverride]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);

  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(mergedConfig.initialStage);
  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(
    controlledStage ?? mergedConfig.initialStage
  );
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [card23Opened, setCard23Opened] = useState<boolean>(mergedConfig.autoStartCard23Opened);
  const transitionTimerRef = useRef<number | null>(null);

  const currentStage = controlledStage ?? internalStage;

  useEffect(() => {
    setInternalStage(mergedConfig.initialStage);
  }, [mergedConfig.initialStage]);

  useEffect(() => {
    if (currentStage === renderedStage) return;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedStage(currentStage);
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, 220);

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [currentStage, renderedStage]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: runtimeOverride?.instanceId ?? 'christmas-trio-02',
      runId: runtimeOverride?.runId ?? '1',
      quality: runtimeOverride?.quality ?? 'high',
      reducedMotion: runtimeOverride?.reducedMotion ?? false,
      isPaused: runtimeOverride?.isPaused ?? false,
      isVisible: runtimeOverride?.isVisible ?? true,
      speed: runtimeOverride?.speed ?? 1,
    }),
    [runtimeOverride]
  );

  const emitEvent = useCallback(
    (event: CardEvent) => {
      onEvent?.(event);
    },
    [onEvent]
  );

  const goToStage = useCallback(
    (next: GreetingCardStageId) => {
      if (next === currentStage) return;
      if (controlledStage === undefined) {
        setInternalStage(next);
      }
      onStageChange?.(next);
      emitEvent({ type: 'interaction', name: `switch-stage-${next}`, stageId: next });
    },
    [currentStage, controlledStage, onStageChange, emitEvent]
  );

  return (
    <div className={`ct02-shell ${className ?? ''}`.trim()} data-active-stage={renderedStage}>
      <div className="ct02-stage-layer">
        {renderedStage === 'card-13' && (
          <Card13Stage config={synced.card13} runtime={runtime} emit={emitEvent} />
        )}
        {renderedStage === 'card-23' && (
          <Card23Stage
            config={synced.card23}
            runtime={runtime}
            emit={emitEvent}
            onOpenedChange={setCard23Opened}
          />
        )}
        {renderedStage === 'card-26' && (
          <Card26Stage config={synced.card26} runtime={runtime} emit={emitEvent} />
        )}
      </div>

      <div className={`ct02-transition-curtain ${isTransitioning ? 'is-active' : ''}`} />

      <div className="ct02-hud-overlay">
        <div className="ct02-bottom-dock">
          {renderedStage === 'card-13' && (
            <button
              type="button"
              className="ct02-cta-pill"
              onClick={() => goToStage('card-23')}
            >
              <Mail size={14} /> Mở bưu thiếp hai chú lùn (Card 23)
            </button>
          )}

          {renderedStage === 'card-23' && card23Opened && (
            <button
              type="button"
              className="ct02-cta-pill is-highlighted"
              onClick={() => goToStage('card-26')}
            >
              <Sparkles size={14} /> Khám phá Vũ trụ Đỏ Nhung 3D (Card 26)
            </button>
          )}

          {renderedStage === 'card-23' && !card23Opened && (
            <button
              type="button"
              className="ct02-cta-pill"
              onClick={() => goToStage('card-26')}
            >
              <Sparkles size={14} /> Chuyển sang Vũ trụ Đỏ Nhung (Card 26)
            </button>
          )}

          {renderedStage === 'card-26' && (
            <button
              type="button"
              className="ct02-cta-pill"
              onClick={() => goToStage('card-13')}
            >
              <TreePine size={14} /> Xem lại từ Cây Thông 3D (Card 13)
            </button>
          )}

          {mergedConfig.showStageNav && (
            <nav className="ct02-hud-bar" aria-label="Chuyển giữa các Card trong thiệp">
              {STAGES.map((stage) => {
                const isActive = stage.id === currentStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`ct02-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    title={stage.title}
                  >
                    {stage.id === 'card-13' && <TreePine size={13} />}
                    {stage.id === 'card-23' && <Mail size={13} />}
                    {stage.id === 'card-26' && <Sparkles size={13} />}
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
