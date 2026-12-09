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
import { Card21Stage } from './stages/card-21/Card21Stage';
import { Card25Stage } from './stages/card-25/Card25Stage';
import './greetingCard.css';

export interface GreetingCardStageInfo {
  id: GreetingCardStageId;
  sourceCard: '13' | '21' | '25';
  label: string;
  title: string;
}

export const STAGES: GreetingCardStageInfo[] = [
  { id: 'card-13', sourceCard: '13', label: 'Cây Thông 3D', title: 'Cây Thông ASCII 3D (Card 13)' },
  { id: 'card-21', sourceCard: '21', label: 'Bưu Thiếp Santa', title: 'Bưu Thiếp Ông Già Noel (Card 21)' },
  { id: 'card-25', sourceCard: '25', label: 'Vũ Trụ Kỷ Niệm', title: 'Vũ Trụ Giáng Sinh & Ảnh 3D (Card 25)' },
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
  const [card21Opened, setCard21Opened] = useState<boolean>(mergedConfig.autoStartCard21Opened);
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
      instanceId: runtimeOverride?.instanceId ?? 'christmas-trio-03',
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
    <div className={`ct03-shell ${className ?? ''}`.trim()} data-active-stage={renderedStage}>
      <div className="ct03-stage-layer">
        {renderedStage === 'card-13' && (
          <Card13Stage config={synced.card13} runtime={runtime} emit={emitEvent} />
        )}
        {renderedStage === 'card-21' && (
          <Card21Stage
            config={synced.card21}
            runtime={runtime}
            emit={emitEvent}
            onOpenedChange={setCard21Opened}
          />
        )}
        {renderedStage === 'card-25' && (
          <Card25Stage config={synced.card25} runtime={runtime} emit={emitEvent} />
        )}
      </div>

      <div className={`ct03-transition-curtain ${isTransitioning ? 'is-active' : ''}`} />

      <div className="ct03-hud-overlay">
        <div className="ct03-bottom-dock">
          {renderedStage === 'card-13' && (
            <button
              type="button"
              className="ct03-cta-pill"
              onClick={() => goToStage('card-21')}
            >
              <Mail size={14} /> Mở bưu thiếp Santa (Card 21)
            </button>
          )}

          {renderedStage === 'card-21' && card21Opened && (
            <button
              type="button"
              className="ct03-cta-pill is-highlighted"
              onClick={() => goToStage('card-25')}
            >
              <Sparkles size={14} /> Bay vào Vũ trụ Kỷ niệm 3D (Card 25)
            </button>
          )}

          {renderedStage === 'card-21' && !card21Opened && (
            <button
              type="button"
              className="ct03-cta-pill"
              onClick={() => goToStage('card-25')}
            >
              <Sparkles size={14} /> Khám phá Vũ trụ Kỷ niệm (Card 25)
            </button>
          )}

          {renderedStage === 'card-25' && (
            <button
              type="button"
              className="ct03-cta-pill"
              onClick={() => goToStage('card-13')}
            >
              <TreePine size={14} /> Xem lại từ Cây Thông 3D (Card 13)
            </button>
          )}

          {mergedConfig.showStageNav && (
            <nav className="ct03-hud-bar" aria-label="Chuyển giữa các Card trong thiệp">
              {STAGES.map((stage) => {
                const isActive = stage.id === currentStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`ct03-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    title={stage.title}
                  >
                    {stage.id === 'card-13' && <TreePine size={13} />}
                    {stage.id === 'card-21' && <Mail size={13} />}
                    {stage.id === 'card-25' && <Sparkles size={13} />}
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
