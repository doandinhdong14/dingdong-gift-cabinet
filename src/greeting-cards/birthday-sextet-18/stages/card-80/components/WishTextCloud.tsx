import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import { wrapY } from '../../../shared/motionAndShaders';
import { createNeonTextDualTextures, type NeonTextTextures } from '../utils/textures';
import { createNeonTextCoreMaterial, createNeonTextHaloMaterial } from '../utils/shaders';
import type { UniverseItemLayout } from '../utils/universeLayout';
import type { Card80Phase } from './SparkleHeartTransition';

export interface WishTextCloudProps {
  items: UniverseItemLayout[];
  runtime: EffectRuntime;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;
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

interface WishItemMeshProps {
  item: UniverseItemLayout;
  textures: NeonTextTextures;
  runtime: EffectRuntime;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  textScale: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudHeight: number;
  wrapBuffer: number;
  phaseRef: React.MutableRefObject<Card80Phase>;
  holdProgressRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
}

const WishItemMesh: React.FC<WishItemMeshProps> = ({
  item,
  textures,
  runtime,
  textColor,
  glowEnabled,
  glowColor,
  glowIntensity,
  textScale,
  driftEnabled,
  driftSpeed,
  cloudHeight,
  wrapBuffer,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const driftOffsetRef = useRef<number>(0);

  useEffect(() => {
    driftOffsetRef.current = 0;
  }, [runtime.runId]);

  const coreMaterial = useMemo(
    () => createNeonTextCoreMaterial(textures.coreTexture, textColor || '#FFF7FB', 1.0),
    [textures.coreTexture, textColor]
  );

  const haloMaterial = useMemo(
    () =>
      createNeonTextHaloMaterial(
        textures.haloTexture,
        glowColor || '#FF69B4',
        1.0,
        glowIntensity
      ),
    [textures.haloTexture, glowColor, glowIntensity]
  );

  useEffect(() => {
    return () => {
      coreMaterial.dispose();
      haloMaterial.dispose();
    };
  }, [coreMaterial, haloMaterial]);

  const targetGlyphHeight = 0.205 * Math.max(0.45, Math.min(2.2, textScale));
  const baseHeight = targetGlyphHeight / Math.max(0.18, textures.textFillRatio);
  const planeWidth = baseHeight * textures.aspect;

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!groupRef.current) return;

    if (driftEnabled && !runtime.reducedMotion) {
      driftOffsetRef.current += driftSpeed * deltaSeconds;
    }

    const wrappedY = wrapY(item.position[1], driftOffsetRef.current, cloudHeight, wrapBuffer);

    const amp = runtime.reducedMotion ? 0 : 0.085;
    const dy = Math.sin(elapsedSeconds * item.floatSpeed + item.phase) * amp;
    const dx = Math.cos(elapsedSeconds * item.floatSpeed * 0.72 + item.phase) * (amp * 0.34);
    const dRotZ =
      Math.sin(elapsedSeconds * item.floatSpeed * 0.5 + item.phase) *
      (runtime.reducedMotion ? 0 : 0.014);

    const driftX = item.position[0] + dx;
    const driftY = wrappedY + dy;
    const driftZ = item.position[2];

    const halfSpan = cloudHeight * 0.5 + wrapBuffer;
    const bottomFade = smoothstep(-halfSpan, -halfSpan + 1.35, driftY);
    const topFade = 1.0 - smoothstep(halfSpan - 1.35, halfSpan, driftY);
    const driftOpacity = Math.max(0, Math.min(1, bottomFade * topFade));

    groupRef.current.position.set(driftX, driftY, driftZ);
    groupRef.current.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2] + dRotZ);
    groupRef.current.scale.setScalar(item.scale);

    const phase = phaseRef.current;
    const hp = holdProgressRef.current;
    const burstAge = burstAgeRef.current;

    // Dim slightly while holding so the central sparkling heart stands out clearly (f_007-f_010)
    let phaseFade = 1.0;
    let glowBoost = 1.0;
    if (phase === 'holding' || phase === 'ready' || (phase === 'idle' && hp > 0.01)) {
      phaseFade = 1.0 - 0.52 * hp;
    } else if (phase === 'bursting') {
      const flash = Math.sin(Math.min(1, burstAge / 0.75) * Math.PI);
      glowBoost = 1.0 + 0.55 * flash;
      phaseFade = 0.75 + 0.25 * Math.min(1, burstAge / 0.6);
    }

    const finalOpacity = driftOpacity * phaseFade;
    coreMaterial.uniforms.uOpacity.value = finalOpacity;
    const effectiveGlow = glowEnabled && glowIntensity > 0 ? glowIntensity * glowBoost : 0.0;
    haloMaterial.uniforms.uGlowIntensity.value = effectiveGlow;
    haloMaterial.uniforms.uOpacity.value = finalOpacity;
    haloMaterial.uniforms.uColor.value.set(glowColor || '#FF69B4');

    if (haloMeshRef.current) {
      haloMeshRef.current.visible = effectiveGlow > 0 && finalOpacity > 0.01;
    }
    groupRef.current.visible = finalOpacity > 0.01;
  });

  return (
    <group ref={groupRef} position={item.position} rotation={item.rotation} scale={item.scale}>
      <mesh
        ref={haloMeshRef}
        material={haloMaterial}
        position={[0, 0, -0.004]}
        renderOrder={1}
        visible={glowEnabled && glowIntensity > 0}
      >
        <planeGeometry args={[planeWidth, baseHeight]} />
      </mesh>
      <mesh material={coreMaterial} position={[0, 0, 0.004]} renderOrder={2}>
        <planeGeometry args={[planeWidth, baseHeight]} />
      </mesh>
    </group>
  );
};

export const WishTextCloud: React.FC<WishTextCloudProps> = ({
  items,
  runtime,
  textColor,
  glowEnabled,
  glowColor,
  glowIntensity,
  glowSpread,
  textScale,
  driftEnabled,
  driftSpeed,
  cloudHeight,
  wrapBuffer,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
}) => {
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.all([
        document.fonts.load('400 60px "Be Vietnam Pro"').catch(() => []),
        document.fonts.ready,
      ]).then(() => {
        if (active) setFontReady(true);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const textureMap = useMemo(() => {
    const map = new Map<string, NeonTextTextures>();
    for (const item of items) {
      if (!map.has(item.content)) {
        map.set(item.content, createNeonTextDualTextures(item.content, textColor, glowSpread));
      }
    }
    return map;
  }, [items, textColor, glowSpread, fontReady]);

  useEffect(() => {
    return () => {
      for (const tex of textureMap.values()) {
        tex.coreTexture.dispose();
        tex.haloTexture.dispose();
      }
    };
  }, [textureMap]);

  return (
    <group>
      {items.map((item) => {
        const textures = textureMap.get(item.content);
        if (!textures) return null;
        return (
          <WishItemMesh
            key={item.id}
            item={item}
            textures={textures}
            runtime={runtime}
            textColor={textColor}
            glowEnabled={glowEnabled}
            glowColor={glowColor}
            glowIntensity={glowIntensity}
            textScale={textScale}
            driftEnabled={driftEnabled}
            driftSpeed={driftSpeed}
            cloudHeight={cloudHeight}
            wrapBuffer={wrapBuffer}
            phaseRef={phaseRef}
            holdProgressRef={holdProgressRef}
            burstAgeRef={burstAgeRef}
          />
        );
      })}
    </group>
  );
};
