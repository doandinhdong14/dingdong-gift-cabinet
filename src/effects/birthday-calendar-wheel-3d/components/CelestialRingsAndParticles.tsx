import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { createStar3DGeometry } from '../../../shared-assets';
import { easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createWishCardTexture } from '../utils/proceduralArt';
import {
  starSparkleFragmentShader,
  starSparkleVertexShader,
  wishCardFragmentShader,
} from '../utils/shaders';
import {
  generateConfettiParticles,
  generateOrbitWishLayout,
  generateSparkleField,
  type DrumSpinState,
} from '../utils/wheelMath';

interface CelestialRingsAndParticlesProps {
  runtime: EffectRuntime;
  wishesText: string;
  goldColor: string;
  accentColor: string;
  spotlightColor: string;
  showAstrolabeRings: boolean;
  showOrbitingWishes: boolean;
  orbitSpeed: number;
  motionIntensity: number;
  sparkleCount: number;
  confettiCount: number;
  seed: number;
  spinStateRef: React.MutableRefObject<DrumSpinState>;
  burstElapsedRef: React.MutableRefObject<number>;
}

const TEMP_DUMMY = new THREE.Object3D();

export const CelestialRingsAndParticles: React.FC<CelestialRingsAndParticlesProps> = ({
  runtime,
  wishesText,
  goldColor,
  accentColor,
  spotlightColor,
  showAstrolabeRings,
  showOrbitingWishes,
  orbitSpeed,
  motionIntensity,
  sparkleCount,
  confettiCount,
  seed,
  spinStateRef,
  burstElapsedRef,
}) => {
  const { gl } = useThree();

  const ringsGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  const sparkleMatRef = useRef<THREE.ShaderMaterial>(null);
  const confettiMeshRef = useRef<THREE.InstancedMesh>(null);
  const wishGroupRef = useRef<THREE.Group>(null);
  const wishCardRefs = useRef<Array<THREE.Group | null>>([]);
  const wishMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);

  // Shared 3D star geometry from shared-assets
  const starGeo = useMemo(() => createStar3DGeometry(), []);
  const confettiGeo = useMemo(() => new THREE.PlaneGeometry(0.095, 0.055), []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      confettiGeo.dispose();
    };
  }, [starGeo, confettiGeo]);

  // 4-point diamond star sparkles
  const sparkleData = useMemo(
    () => generateSparkleField(sparkleCount, seed, goldColor, accentColor),
    [sparkleCount, seed, goldColor, accentColor]
  );

  const sparkleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(sparkleData.positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sparkleData.sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(sparkleData.alphas, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(sparkleData.phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(sparkleData.speeds, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(sparkleData.colors, 3));
    return geo;
  }, [sparkleData]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
    };
  }, [sparkleGeo]);

  const sparkleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(2, gl.getPixelRatio()) },
      uOpacity: { value: 0.95 },
    }),
    [gl]
  );

  // Confetti instanced particles
  const confettiItems = useMemo(
    () => generateConfettiParticles(confettiCount, seed),
    [confettiCount, seed]
  );

  useEffect(() => {
    const mesh = confettiMeshRef.current;
    if (!mesh || confettiItems.length === 0) return;

    const palette = [
      new THREE.Color(goldColor),
      new THREE.Color('#fff5dc'),
      new THREE.Color(accentColor),
    ];
    for (let i = 0; i < confettiItems.length; i++) {
      mesh.setColorAt(i, palette[confettiItems[i].colorIndex]);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [confettiItems, goldColor, accentColor]);

  // Orbiting 3D wish cards
  const wishLayout = useMemo(
    () => generateOrbitWishLayout(wishesText, seed),
    [wishesText, seed]
  );

  const wishTextures = useMemo(
    () => wishLayout.map((item) => createWishCardTexture(item.text, goldColor, accentColor)),
    [wishLayout, goldColor, accentColor]
  );

  useEffect(() => {
    return () => {
      wishTextures.forEach((t) => t.texture.dispose());
    };
  }, [wishTextures]);

  const wishUniformsList = useMemo(
    () =>
      wishTextures.map((tex) => ({
        map: { value: tex.texture },
        uTint: { value: new THREE.Color('#ffffff') },
        uOpacity: { value: 0 },
      })),
    [wishTextures]
  );

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const spin = spinStateRef.current;
    const speedFactor = runtime.reducedMotion ? 0.12 : orbitSpeed;

    if (sparkleMatRef.current) {
      sparkleMatRef.current.uniforms.uTime.value = elapsedSeconds;
      sparkleMatRef.current.uniforms.uOpacity.value = spin.isLocked ? 1.0 : 0.65;
    }

    // Rotate 3D astrolabe celestial rings smoothly
    if (showAstrolabeRings && ringsGroupRef.current) {
      const spinBoost = 1 + spin.velocity * 0.25;
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z = elapsedSeconds * 0.22 * speedFactor * spinBoost;
        ring1Ref.current.rotation.x = 0.58 + Math.sin(elapsedSeconds * 0.4) * 0.08 * motionIntensity;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.z = -elapsedSeconds * 0.3 * speedFactor * spinBoost;
        ring2Ref.current.rotation.y = -0.45 + Math.cos(elapsedSeconds * 0.35) * 0.1 * motionIntensity;
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.z = elapsedSeconds * 0.15 * speedFactor;
        ring3Ref.current.rotation.x = -0.72;
      }
    }

    // Animate 3D metallic confetti (bursts radially on lock OR click burst, then drifts softly)
    if (confettiMeshRef.current && confettiItems.length > 0) {
      const activeBurstTime =
        burstElapsedRef.current >= 0 && burstElapsedRef.current < 3.6
          ? burstElapsedRef.current
          : spin.isLocked
          ? spin.lockElapsed
          : -1;

      const showConfetti = activeBurstTime >= 0;
      confettiMeshRef.current.visible = showConfetti;

      if (showConfetti) {
        const t = activeBurstTime;
        const burstFactor = Math.min(1.6, t);
        const driftTime = Math.max(0, t - 0.8);

        for (let i = 0; i < confettiItems.length; i++) {
          const item = confettiItems[i];
          const easeBurst = 1 - Math.exp(-burstFactor * 2.4);

          const x =
            item.velocity[0] * easeBurst * 1.15 +
            Math.sin(elapsedSeconds * 0.9 + item.phase) * 0.45 * motionIntensity +
            item.basePos[0] * 0.25;
          const y =
            -0.22 +
            item.velocity[1] * easeBurst * 0.95 -
            driftTime * 0.28 +
            Math.cos(elapsedSeconds * 0.8 + item.phase) * 0.25;
          const wrappedY = ((((y + 3.8) % 7.6) + 7.6) % 7.6) - 3.8;
          const z =
            item.velocity[2] * easeBurst * 1.05 +
            item.basePos[2] * 0.35;

          TEMP_DUMMY.position.set(x, wrappedY, z);
          TEMP_DUMMY.rotation.set(
            elapsedSeconds * item.rotSpeed[0] + item.phase,
            elapsedSeconds * item.rotSpeed[1],
            elapsedSeconds * item.rotSpeed[2]
          );
          const fadeIn = Math.min(1, t / 0.25);
          TEMP_DUMMY.scale.setScalar(item.scale * fadeIn);
          TEMP_DUMMY.updateMatrix();
          confettiMeshRef.current.setMatrixAt(i, TEMP_DUMMY.matrix);
        }
        confettiMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Orbiting 3D birthday wish plaques around the outer periphery after date lock
    if (showOrbitingWishes && wishGroupRef.current) {
      const revealT = spin.isLocked ? Math.min(1, Math.max(0, (spin.lockElapsed - 0.2) / 0.9)) : 0;
      const wishAlpha = easeOutCubic(revealT);
      wishGroupRef.current.visible = wishAlpha > 0.01;

      if (wishGroupRef.current.visible) {
        for (let i = 0; i < wishLayout.length; i++) {
          const item = wishLayout[i];
          const grp = wishCardRefs.current[i];
          const mat = wishMatRefs.current[i];
          if (!grp || !mat) continue;

          const ang = item.baseAngle + elapsedSeconds * 0.24 * speedFactor;
          const x = Math.cos(ang) * item.radiusX;
          const z = Math.sin(ang) * item.radiusZ - 0.8;
          const y =
            item.yOffset +
            Math.sin(elapsedSeconds * item.bobFreq + item.baseAngle) * item.bobAmp * motionIntensity;

          grp.position.set(x, y, z);
          // Gently face viewer while maintaining subtle 3D parallax
          grp.rotation.y = Math.sin(ang) * 0.28;
          grp.scale.setScalar(item.scale * (0.8 + wishAlpha * 0.2));

          // Fade slightly when passing behind the deep center
          const depthFade = THREE.MathUtils.clamp((z + 3.2) / 2.2, 0.35, 1.0);
          mat.uniforms.uOpacity.value = wishAlpha * depthFade * 0.92;
        }
      }
    }
  });

  const starBeadAngles = useMemo(() => [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5], []);

  return (
    <group>
      {/* 3D 4-Point Diamond Sparkle Field */}
      <points geometry={sparkleGeo} frustumCulled={false}>
        <shaderMaterial
          ref={sparkleMatRef}
          vertexShader={starSparkleVertexShader}
          fragmentShader={starSparkleFragmentShader}
          uniforms={sparkleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 3D Astrolabe Celestial Rings & Star Beads */}
      {showAstrolabeRings && (
        <group ref={ringsGroupRef} position={[0, -0.22, -0.35]}>
          <group ref={ring1Ref} rotation={[0.58, 0.22, 0]}>
            <mesh>
              <torusGeometry args={[2.35, 0.012, 10, 96]} />
              <meshStandardMaterial
                color={goldColor}
                emissive={spotlightColor}
                emissiveIntensity={0.45}
                metalness={0.88}
                roughness={0.2}
                transparent
                opacity={0.45}
              />
            </mesh>
            {starBeadAngles.map((ang, idx) => (
              <mesh
                key={idx}
                geometry={starGeo}
                position={[Math.cos(ang) * 2.35, Math.sin(ang) * 2.35, 0]}
                scale={0.14}
              >
                <meshStandardMaterial
                  color="#fff5d6"
                  emissive={goldColor}
                  emissiveIntensity={0.85}
                  metalness={0.85}
                  roughness={0.18}
                />
              </mesh>
            ))}
          </group>

          <group ref={ring2Ref} rotation={[-0.35, -0.45, 0]}>
            <mesh>
              <torusGeometry args={[2.78, 0.01, 10, 100]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={0.32}
                metalness={0.85}
                roughness={0.25}
                transparent
                opacity={0.32}
              />
            </mesh>
            {starBeadAngles.map((ang, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(ang + 0.4) * 2.78, Math.sin(ang + 0.4) * 2.78, 0]}
              >
                <octahedronGeometry args={[0.055, 0]} />
                <meshStandardMaterial
                  color="#fff6e0"
                  emissive={goldColor}
                  emissiveIntensity={0.75}
                  metalness={0.9}
                  roughness={0.15}
                />
              </mesh>
            ))}
          </group>

          <group ref={ring3Ref} rotation={[-0.72, 0.15, 0]}>
            <mesh>
              <torusGeometry args={[3.22, 0.008, 8, 108]} />
              <meshStandardMaterial
                color={goldColor}
                emissive={goldColor}
                emissiveIntensity={0.28}
                metalness={0.85}
                roughness={0.25}
                transparent
                opacity={0.24}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* 3D Celebration Metallic Confetti */}
      {confettiItems.length > 0 && (
        <instancedMesh
          ref={confettiMeshRef}
          args={[confettiGeo, undefined, confettiItems.length]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            color="#ffffff"
            emissive={goldColor}
            emissiveIntensity={0.28}
            metalness={0.82}
            roughness={0.24}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      )}

      {/* Orbiting 3D Birthday Wish Cards */}
      {showOrbitingWishes && (
        <group ref={wishGroupRef} visible={false}>
          {wishLayout.map((_, idx) => {
            const tex = wishTextures[idx];
            const uniforms = wishUniformsList[idx];
            return (
              <group
                key={idx}
                ref={(el) => {
                  wishCardRefs.current[idx] = el;
                }}
              >
                <mesh>
                  <planeGeometry args={[2.15, 2.15 / tex.aspect]} />
                  <shaderMaterial
                    ref={(el) => {
                      wishMatRefs.current[idx] = el;
                    }}
                    vertexShader={`
                      varying vec2 vUv;
                      void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                      }
                    `}
                    fragmentShader={wishCardFragmentShader}
                    uniforms={uniforms}
                    transparent
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
