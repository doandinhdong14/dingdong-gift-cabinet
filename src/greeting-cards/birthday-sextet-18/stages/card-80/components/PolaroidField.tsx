import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import { wrapY } from '../../../shared/motionAndShaders';
import { createPolaroidPrintTexture } from '../utils/textures';
import { createPolaroidCardMaterial } from '../utils/shaders';
import type { UniverseItemLayout } from '../utils/universeLayout';
import type { Card80Phase } from './SparkleHeartTransition';

export interface PolaroidFieldProps {
  items: UniverseItemLayout[];
  runtime: EffectRuntime;
  photoScale: number;
  frameColor: string;
  heartColor: string;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudHeight: number;
  wrapBuffer: number;
  phaseRef: React.MutableRefObject<Card80Phase>;
  holdProgressRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface PolaroidCardItemProps {
  item: UniverseItemLayout;
  texture: THREE.Texture | null;
  runtime: EffectRuntime;
  photoScale: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudHeight: number;
  wrapBuffer: number;
  phaseRef: React.MutableRefObject<Card80Phase>;
  holdProgressRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
}

const PolaroidCardItem: React.FC<PolaroidCardItemProps> = ({
  item,
  texture,
  runtime,
  photoScale,
  driftEnabled,
  driftSpeed,
  cloudHeight,
  wrapBuffer,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const driftOffsetRef = useRef<number>(0);

  useEffect(() => {
    driftOffsetRef.current = 0;
  }, [runtime.runId]);

  const material = useMemo(() => {
    if (!texture) return null;
    return createPolaroidCardMaterial(texture, 1.0);
  }, [texture]);

  useEffect(() => {
    return () => {
      material?.dispose();
    };
  }, [material]);

  const clampedScale = Math.max(0.35, Math.min(2.0, photoScale));
  const cardWidth = 0.88 * clampedScale;
  const cardHeight = 1.08 * clampedScale;

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!groupRef.current) return;

    const phase = phaseRef.current;
    const hp = holdProgressRef.current;
    const burstAge = burstAgeRef.current;
    const isTransitioned = phase === 'transitioned' || (phase === 'bursting' && burstAge > 0.35);

    const speedBoost = isTransitioned ? 1.15 : 1.0;
    if (driftEnabled && !runtime.reducedMotion) {
      driftOffsetRef.current += driftSpeed * speedBoost * deltaSeconds;
    }

    const wrappedY = wrapY(item.position[1], driftOffsetRef.current, cloudHeight, wrapBuffer);

    const amp = runtime.reducedMotion ? 0 : 0.09;
    const dy = Math.sin(elapsedSeconds * item.floatSpeed + item.phase) * amp;
    const dx = Math.cos(elapsedSeconds * item.floatSpeed * 0.68 + item.phase) * (amp * 0.3);
    const dRotZ =
      Math.sin(elapsedSeconds * item.floatSpeed * 0.45 + item.phase) *
      (runtime.reducedMotion ? 0 : 0.018);

    const driftX = item.position[0] + dx;
    const driftY = wrappedY + dy;
    const driftZ = item.position[2];

    const halfSpan = cloudHeight * 0.5 + wrapBuffer;
    const bottomFade = smoothstep(-halfSpan, -halfSpan + 1.4, driftY);
    const topFade = 1.0 - smoothstep(halfSpan - 1.4, halfSpan, driftY);
    const driftOpacity = Math.max(0, Math.min(1, bottomFade * topFade));

    let phaseFade = 1.0;
    let scaleBoost = 1.0;
    if (phase === 'holding' || phase === 'ready' || (phase === 'idle' && hp > 0.01)) {
      phaseFade = 1.0 - 0.55 * hp;
    } else if (phase === 'bursting') {
      const p = Math.min(1, burstAge / 1.1);
      phaseFade = 0.55 + 0.45 * p;
      scaleBoost = 1.0 + 0.14 * p;
    } else if (phase === 'transitioned') {
      scaleBoost = 1.14;
    }

    groupRef.current.position.set(driftX, driftY, driftZ);
    groupRef.current.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2] + dRotZ);
    groupRef.current.scale.setScalar(item.scale * scaleBoost);

    const finalOpacity = driftOpacity * phaseFade;
    if (material) {
      material.uniforms.uOpacity.value = finalOpacity;
    }
    groupRef.current.visible = Boolean(material) && finalOpacity > 0.01;
  });

  return (
    <group ref={groupRef} position={item.position} rotation={item.rotation} scale={item.scale}>
      {material && (
        <mesh material={material} renderOrder={3}>
          <planeGeometry args={[cardWidth, cardHeight]} />
        </mesh>
      )}
    </group>
  );
};

export const PolaroidField: React.FC<PolaroidFieldProps> = ({
  items,
  runtime,
  photoScale,
  frameColor,
  heartColor,
  driftEnabled,
  driftSpeed,
  cloudHeight,
  wrapBuffer,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
}) => {
  const [textureMap, setTextureMap] = useState<Map<string, THREE.Texture>>(() => new Map());

  const uniqueUrlsKey = useMemo(() => {
    const urls = Array.from(new Set(items.map((it) => it.content)));
    return `${urls.join('|')}::${frameColor}::${heartColor}`;
  }, [items, frameColor, heartColor]);

  useEffect(() => {
    let active = true;
    const urls = Array.from(new Set(items.map((it) => it.content)));
    const created: THREE.Texture[] = [];

    Promise.all(
      urls.map(async (url) => {
        const tex = await createPolaroidPrintTexture(url, frameColor, heartColor);
        created.push(tex);
        return [url, tex] as const;
      })
    ).then((entries) => {
      if (!active) {
        created.forEach((t) => t.dispose());
        return;
      }
      const nextMap = new Map<string, THREE.Texture>();
      for (const [u, tex] of entries) {
        nextMap.set(u, tex);
      }
      setTextureMap(nextMap);
    });

    return () => {
      active = false;
      created.forEach((t) => t.dispose());
    };
  }, [uniqueUrlsKey]);

  return (
    <group>
      {items.map((item) => (
        <PolaroidCardItem
          key={item.id}
          item={item}
          texture={textureMap.get(item.content) ?? null}
          runtime={runtime}
          photoScale={photoScale}
          driftEnabled={driftEnabled}
          driftSpeed={driftSpeed}
          cloudHeight={cloudHeight}
          wrapBuffer={wrapBuffer}
          phaseRef={phaseRef}
          holdProgressRef={holdProgressRef}
          burstAgeRef={burstAgeRef}
        />
      ))}
    </group>
  );
};
