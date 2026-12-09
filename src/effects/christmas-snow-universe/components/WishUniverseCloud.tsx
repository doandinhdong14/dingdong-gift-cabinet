import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import type { EffectConfig } from '../config';
import { parseWishesList } from '../config';
import { DEFAULT_WINTER_PLACEHOLDERS } from '../utils/placeholders';
import { generateChristmasUniverseLayout } from '../utils/terrainMath';
import { WinterWishMesh } from './WinterWishMesh';
import { WinterPhotoMesh } from './WinterPhotoMesh';

export interface WishUniverseCloudProps {
  config: EffectConfig;
  runtime: EffectRuntime;
}

export const WishUniverseCloud: React.FC<WishUniverseCloudProps> = ({ config, runtime }) => {
  const spinGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = 0;
    }
  }, [runtime.runId]);

  const wishes = useMemo(() => parseWishesList(config.wishesText), [config.wishesText]);

  const photoUrls = useMemo(() => {
    const customs = [
      config.customPhoto1,
      config.customPhoto2,
      config.customPhoto3,
      config.customPhoto4,
    ].filter((u) => typeof u === 'string' && u.trim().length > 0);

    if (customs.length > 0) {
      // Blend user custom photos into placeholder deck or use custom photos primarily
      return [...customs, ...DEFAULT_WINTER_PLACEHOLDERS.slice(0, Math.max(0, 6 - customs.length))];
    }
    return DEFAULT_WINTER_PLACEHOLDERS;
  }, [config.customPhoto1, config.customPhoto2, config.customPhoto3, config.customPhoto4]);

  const layout = useMemo(() => {
    return generateChristmasUniverseLayout({
      wishes,
      photoUrls,
      textCount: config.textCount,
      photoCount: config.photoCount,
      seed: config.seed,
    });
  }, [wishes, photoUrls, config.textCount, config.photoCount, config.seed]);

  useEffectFrame(runtime, ({ deltaSeconds }) => {
    if (spinGroupRef.current && !runtime.reducedMotion) {
      const radPerSec = (config.cloudSpinSpeed * Math.PI) / 180;
      spinGroupRef.current.rotation.y += radPerSec * deltaSeconds;
    }
  });

  const effectiveDrift = config.driftEnabled && config.driftSpeed > 0;

  return (
    <group ref={spinGroupRef}>
      {layout.textItems.map((item) => (
        <WinterWishMesh
          key={item.id}
          item={item}
          runtime={runtime}
          textColor={config.textColor}
          glowEnabled={config.glowEnabled}
          glowIntensity={config.glowIntensity}
          glowSpread={config.glowSpread}
          glowColor={config.glowColor}
          textScale={config.textScale}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudCenterY={layout.cloudCenterY}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
        />
      ))}

      {layout.photoItems.map((item) => (
        <WinterPhotoMesh
          key={item.id}
          item={item}
          runtime={runtime}
          photoScale={config.photoScale}
          cornerRadius={config.photoCornerRadius}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudCenterY={layout.cloudCenterY}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
        />
      ))}
    </group>
  );
};
