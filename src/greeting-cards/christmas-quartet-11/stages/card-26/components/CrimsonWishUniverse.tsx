import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  flipUvVertexShader,
  wrapY,
} from '../../../shared/motionAndShaders';
import { createSeededRandom, useEffectFrame, type EffectRuntime } from '../../../runtime';
import type { Card26SyncedConfig as EffectConfig } from '../../../config';
import {
  createMiniGiftTexture,
  createMiniSnowflakeBadgeTexture,
  createMiniSnowmanBadgeTexture,
  createWishTextTexture,
} from '../utils/proceduralArt';
import {
  glowDotFragmentShader,
  glowDotVertexShader,
  wishCardFragmentShader,
} from '../utils/shaders';
import { generateOrnamentLayout, generateWishLayout } from '../utils/textDotMatrix';
import type { StoryPhase } from './IntroSequenceStage';

interface CrimsonWishUniverseProps {
  runtime: EffectRuntime;
  config: EffectConfig;
  phase: StoryPhase;
  storyTimeRef: React.MutableRefObject<number>;
}

const CLOUD_HEIGHT = 8.0;
const WRAP_BUFFER = 1.5;

export const CrimsonWishUniverse: React.FC<CrimsonWishUniverseProps> = ({
  runtime,
  config,
  phase,
  storyTimeRef,
}) => {
  const cloudGroupRef = useRef<THREE.Group>(null);
  const wishMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const wishGlowRefs = useRef<Array<THREE.Mesh | null>>([]);
  const ornamentMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const snowPointsRef = useRef<THREE.Points>(null);

  const phrases = useMemo(() => {
    const parts = config.wishesText
      .split(/[|\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    return parts.length > 0 ? parts : ['Giáng sinh an lành', 'Giáng sinh vui vẻ', 'Merry Christmas'];
  }, [config.wishesText]);

  const wishTextures = useMemo(() => {
    return phrases.map((phrase) =>
      createWishTextTexture(
        phrase,
        config.textColor,
        config.fontStyle,
        config.glowEnabled,
        config.glowColor,
        config.glowIntensity
      )
    );
  }, [
    phrases,
    config.textColor,
    config.fontStyle,
    config.glowEnabled,
    config.glowColor,
    config.glowIntensity,
  ]);

  useEffect(() => {
    return () => {
      wishTextures.forEach((wt) => {
        wt.coreTexture.dispose();
        wt.glowTexture?.dispose();
      });
    };
  }, [wishTextures]);

  const ornamentTextures = useMemo(() => {
    const gift = createMiniGiftTexture();
    const snowman = createMiniSnowmanBadgeTexture();
    const snowflake = createMiniSnowflakeBadgeTexture();
    return { gift, snowman, snowflake };
  }, []);

  useEffect(() => {
    return () => {
      ornamentTextures.gift.texture.dispose();
      ornamentTextures.snowman.texture.dispose();
      ornamentTextures.snowflake.texture.dispose();
    };
  }, [ornamentTextures]);

  const wishLayout = useMemo(
    () => generateWishLayout(config.textCount, phrases.length, config.seed),
    [config.textCount, phrases.length, config.seed]
  );

  const ornamentLayout = useMemo(
    () => generateOrnamentLayout(config.ornamentCount, config.seed),
    [config.ornamentCount, config.seed]
  );

  // Per-item shader material instances so uOpacity fades smoothly without shared mutation glitches
  const wishMaterials = useMemo(() => {
    return wishLayout.map((item) => {
      const texPair = wishTextures[item.phraseIndex % wishTextures.length];
      const coreMat = new THREE.ShaderMaterial({
        vertexShader: flipUvVertexShader,
        fragmentShader: wishCardFragmentShader,
        uniforms: {
          map: { value: texPair.coreTexture },
          uColor: { value: new THREE.Color('#ffffff') },
          uOpacity: { value: 0 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const glowMat = texPair.glowTexture
        ? new THREE.ShaderMaterial({
            vertexShader: flipUvVertexShader,
            fragmentShader: wishCardFragmentShader,
            uniforms: {
              map: { value: texPair.glowTexture },
              uColor: { value: new THREE.Color('#ffffff') },
              uOpacity: { value: 0 },
            },
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        : null;

      return { coreMat, glowMat, aspect: texPair.aspect };
    });
  }, [wishLayout, wishTextures]);

  useEffect(() => {
    return () => {
      wishMaterials.forEach((m) => {
        m.coreMat.dispose();
        m.glowMat?.dispose();
      });
    };
  }, [wishMaterials]);

  const ornamentMaterials = useMemo(() => {
    return ornamentLayout.map((item) => {
      const entry =
        item.kind === 'gift'
          ? ornamentTextures.gift
          : item.kind === 'snowman'
          ? ornamentTextures.snowman
          : ornamentTextures.snowflake;
      const mat = new THREE.MeshBasicMaterial({
        map: entry.texture,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0,
      });
      return { mat, aspect: entry.aspect };
    });
  }, [ornamentLayout, ornamentTextures]);

  useEffect(() => {
    return () => {
      ornamentMaterials.forEach((m) => m.mat.dispose());
    };
  }, [ornamentMaterials]);

  // Ambient softly falling snow particles
  const snowParticles = useMemo(() => {
    const count = config.snowCount;
    const rng = createSeededRandom(config.seed + 303);
    const positions = new Float32Array(count * 3);
    const baseCoords = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const twinkles = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = (rng() - 0.5) * 18.0;
      const y = (rng() - 0.5) * 12.0;
      const z = -9.5 + rng() * 13.5;
      baseCoords[i * 3] = x;
      baseCoords[i * 3 + 1] = y;
      baseCoords[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      speeds[i] = 0.55 + rng() * 0.95;
      sizes[i] = 2.8 + rng() * 4.5;
      alphas[i] = 0.42 + rng() * 0.52;
      twinkles[i] = rng() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkles, 1));

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uBaseSize: { value: 1.0 },
      uColor: { value: new THREE.Color('#ffffff') },
      uOpacity: { value: 0.45 },
      uSoftness: { value: 0.65 },
    };

    return { count, geo, positions, baseCoords, speeds, uniforms };
  }, [config.snowCount, config.seed]);

  useEffect(() => {
    return () => snowParticles.geo.dispose();
  }, [snowParticles]);

  const driftAccumRef = useRef(0);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    const t = storyTimeRef.current;
    const s4Start = 15.9 / config.introSpeed;

    // Cross-fade visibility cleanly after Stage 3 Christmas disperses
    let universeAlpha = 0;
    if (phase === 'universe') {
      universeAlpha = 1;
    } else if (phase === 'playing' && t >= s4Start) {
      universeAlpha = THREE.MathUtils.smoothstep(t, s4Start, s4Start + 1.2);
    }

    if (config.driftEnabled) {
      driftAccumRef.current += deltaSeconds * config.driftSpeed;
    }

    if (cloudGroupRef.current) {
      cloudGroupRef.current.visible = universeAlpha > 0.005;
      if (config.driftEnabled && universeAlpha > 0.005) {
        // Gentle scenic Y sway keeps wishes facing viewers cleanly while hovering in 3D space
        cloudGroupRef.current.rotation.y =
          Math.sin(elapsedSeconds * config.cloudSpinSpeed * 0.35) * 0.22;
      }
    }

    // Update floating 3D wish lines & soft glow halos
    const unitScale = 0.56 * config.textScale;
    for (let i = 0; i < wishLayout.length; i++) {
      const item = wishLayout[i];
      const mats = wishMaterials[i];
      const coreMesh = wishMeshRefs.current[i];
      if (!coreMesh || !mats) continue;

      const yPos = wrapY(item.y, driftAccumRef.current * item.speed, CLOUD_HEIGHT, WRAP_BUFFER);
      const xSway = Math.sin(elapsedSeconds * 0.65 + item.phase) * 0.14;
      const edgeFade = 1.0 - THREE.MathUtils.smoothstep(Math.abs(yPos), CLOUD_HEIGHT * 0.42, CLOUD_HEIGHT * 0.5 + WRAP_BUFFER);
      const finalAlpha = universeAlpha * item.opacity * edgeFade;

      mats.coreMat.uniforms.uOpacity.value = finalAlpha;
      const w = unitScale * item.scale * mats.aspect;
      const h = unitScale * item.scale;
      coreMesh.position.set(item.x + xSway, yPos, item.z);
      coreMesh.scale.set(w, h, 1);

      const glowMesh = wishGlowRefs.current[i];
      if (glowMesh && mats.glowMat) {
        mats.glowMat.uniforms.uOpacity.value = finalAlpha;
        glowMesh.position.set(item.x + xSway, yPos, item.z - 0.015);
        glowMesh.scale.set(w, h, 1);
      }
    }

    // Update drifting gift/snowman/snowflake mini accents
    for (let i = 0; i < ornamentLayout.length; i++) {
      const item = ornamentLayout[i];
      const mesh = ornamentMeshRefs.current[i];
      const matInfo = ornamentMaterials[i];
      if (!mesh || !matInfo) continue;

      const yPos = wrapY(item.y, driftAccumRef.current * item.speed * 1.12, CLOUD_HEIGHT, WRAP_BUFFER);
      const xSway = Math.sin(elapsedSeconds * 0.8 + item.phase) * 0.22;
      const edgeFade = 1.0 - THREE.MathUtils.smoothstep(Math.abs(yPos), CLOUD_HEIGHT * 0.42, CLOUD_HEIGHT * 0.5 + WRAP_BUFFER);

      matInfo.mat.opacity = universeAlpha * 0.92 * edgeFade;
      const h = item.scale;
      const w = h * matInfo.aspect;
      mesh.position.set(item.x + xSway, yPos, item.z);
      mesh.scale.set(w, h, 1);
      mesh.rotation.z = Math.sin(elapsedSeconds * 0.9 + item.phase) * 0.14;
      mesh.rotation.y = elapsedSeconds * item.spin;
    }

    // Update soft snowy snowfall dots across all stages (subtle during Stage 1–3, fuller during Stage 4)
    if (snowParticles.count > 0 && snowPointsRef.current) {
      snowParticles.uniforms.uTime.value = elapsedSeconds;
      snowParticles.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.32, 0.92, universeAlpha);
      const { baseCoords, positions, speeds, count } = snowParticles;
      const snowFallOffset = elapsedSeconds * Math.max(0.28, config.driftSpeed * 1.55);

      for (let i = 0; i < count; i++) {
        const bx = baseCoords[i * 3];
        const by = baseCoords[i * 3 + 1];
        const bz = baseCoords[i * 3 + 2];
        positions[i * 3] = bx + Math.sin(elapsedSeconds * 0.55 + i * 0.4) * 0.35;
        positions[i * 3 + 1] = wrapY(by, snowFallOffset * speeds[i], CLOUD_HEIGHT, WRAP_BUFFER);
        positions[i * 3 + 2] = bz;
      }
      snowParticles.geo.attributes.position.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={cloudGroupRef} visible={false}>
        {wishLayout.map((_, i) => {
          const mats = wishMaterials[i];
          if (!mats) return null;
          return (
            <React.Fragment key={`wish-${i}`}>
              {mats.glowMat && (
                <mesh
                  ref={(el) => {
                    wishGlowRefs.current[i] = el;
                  }}
                  material={mats.glowMat}
                  renderOrder={2}
                >
                  <planeGeometry args={[1, 1]} />
                </mesh>
              )}
              <mesh
                ref={(el) => {
                  wishMeshRefs.current[i] = el;
                }}
                material={mats.coreMat}
                renderOrder={3}
              >
                <planeGeometry args={[1, 1]} />
              </mesh>
            </React.Fragment>
          );
        })}

        {ornamentLayout.map((_, i) => {
          const matInfo = ornamentMaterials[i];
          if (!matInfo) return null;
          return (
            <mesh
              key={`orn-${i}`}
              ref={(el) => {
                ornamentMeshRefs.current[i] = el;
              }}
              material={matInfo.mat}
              renderOrder={4}
            >
              <planeGeometry args={[1, 1]} />
            </mesh>
          );
        })}
      </group>

      {snowParticles.count > 0 && (
        <points ref={snowPointsRef} geometry={snowParticles.geo} renderOrder={5}>
          <shaderMaterial
            vertexShader={glowDotVertexShader}
            fragmentShader={glowDotFragmentShader}
            uniforms={snowParticles.uniforms}
            transparent
            depthWrite={false}
          />
        </points>
      )}
    </>
  );
};
