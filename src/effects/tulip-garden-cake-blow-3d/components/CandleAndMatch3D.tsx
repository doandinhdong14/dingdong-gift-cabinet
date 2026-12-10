import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import {
  createRadialGlowTexture,
  createSpiralCandleTexture,
  shadeHex,
} from '../utils/tulipTextures';

export interface CandleAndMatch3DProps {
  runtime: EffectRuntime;
  position: [number, number, number];
  candleScale?: number;
  goldAccentColor: string;
  flameColor: string;
  glowIntensity: number;
  litAmountRef: React.MutableRefObject<number>;
  matchProgressRef: React.MutableRefObject<number>;
  holdProgressRef: React.MutableRefObject<number>;
  smokeAgeRef: React.MutableRefObject<number>;
  phaseRef: React.MutableRefObject<
    'lighting' | 'lit' | 'holding' | 'slicing' | 'sliced' | 'extinguished'
  >;
  onCandlePointerDown: () => void;
}

const SMOKE_COUNT = 16;

export const CandleAndMatch3D: React.FC<CandleAndMatch3DProps> = ({
  runtime,
  position,
  candleScale = 1,
  goldAccentColor,
  flameColor,
  glowIntensity,
  litAmountRef,
  matchProgressRef,
  holdProgressRef,
  smokeAgeRef,
  phaseRef,
  onCandlePointerDown,
}) => {
  const { camera, gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const candleGroupRef = useRef<THREE.Group>(null);
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const innerFlameRef = useRef<THREE.Mesh>(null);
  const haloSpriteRef = useRef<THREE.Sprite>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);
  const emberRef = useRef<THREE.Mesh>(null);

  const matchGroupRef = useRef<THREE.Group>(null);
  const matchFlameRef = useRef<THREE.Mesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);

  const ringGroupRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    gl.domElement.style.cursor = hovered ? 'pointer' : 'grab';
  }, [hovered, gl.domElement]);

  const { candleTex, haloTex, flameGeo, smokeGeo, trackGeo, fillSegments } = useMemo(() => {
    const tex = createSpiralCandleTexture(goldAccentColor, '#faf4ea');
    const halo = createRadialGlowTexture('rgba(255, 205, 110, 0.92)');

    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = Math.sin(t * Math.PI) * (1 - t * 0.56) * 0.056;
      pts.push(new THREE.Vector2(Math.max(0.0001, r), t * 0.21));
    }
    const fGeo = new THREE.LatheGeometry(pts, 20);
    fGeo.computeVertexNormals();

    const sGeo = new THREE.SphereGeometry(0.028, 10, 10);
    const tGeo = new THREE.RingGeometry(0.24, 0.265, 48);

    // Prebuild 48 arc steps or dynamically update ring? Using a RingGeometry updated via thetaLength is fast enough or small set!
    // Actually we can build 1 unit RingGeometry per 1/48 or simply scale a segmented ring!
    // Even cleaner: use 40 small arc segments or update geometry attribute. 40 arc meshes in a group is super clean & zero GC!
    const segCount = 40;
    const segArc = (Math.PI * 2) / segCount;
    const segs = Array.from({ length: segCount }, (_, idx) => {
      const startAngle = Math.PI / 2 - (idx + 1) * segArc;
      return new THREE.RingGeometry(0.235, 0.272, 2, 1, startAngle, segArc * 0.92);
    });

    return {
      candleTex: tex,
      haloTex: halo,
      flameGeo: fGeo,
      smokeGeo: sGeo,
      trackGeo: tGeo,
      fillSegments: segs,
    };
  }, [goldAccentColor]);

  const fillSegRefs = useRef<Array<THREE.Mesh | null>>([]);

  useEffect(() => {
    return () => {
      candleTex.dispose();
      haloTex.dispose();
      flameGeo.dispose();
      smokeGeo.dispose();
      trackGeo.dispose();
      fillSegments.forEach((g) => g.dispose());
    };
  }, [candleTex, haloTex, flameGeo, smokeGeo, trackGeo, fillSegments]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const flameOuterColor = useMemo(() => flameColor, [flameColor]);
  const flameInnerColor = useMemo(() => shadeHex(flameColor, 0.72), [flameColor]);
  const goldLight = useMemo(() => shadeHex(goldAccentColor, 0.35), [goldAccentColor]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const phase = phaseRef.current;
    const litAmount = litAmountRef.current;
    const holdProgress = holdProgressRef.current;
    const matchT = matchProgressRef.current;
    const smokeAge = smokeAgeRef.current;
    const isExtinguished =
      phase === 'slicing' || phase === 'sliced' || phase === 'extinguished';
    const isHolding = phase === 'holding';

    // 1. Candle visibility gently fades out after blow-out so cake top is clear for slicing
    if (candleGroupRef.current) {
      const vis =
        phase === 'slicing' || phase === 'sliced'
          ? Math.max(0, 1 - smokeAge * 1.6)
          : isExtinguished
          ? 0
          : 1;
      candleGroupRef.current.visible = vis > 0.04;
    }

    // 2. Flame flicker & wind bend physics
    const flickerSpeed = isHolding ? 24 : 10.5;
    const f1 = runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * flickerSpeed);
    const f2 = runtime.reducedMotion ? 0 : Math.cos(elapsedSeconds * (flickerSpeed * 1.43));
    const tiltZ = isHolding ? 0.22 * holdProgress + f1 * 0.14 : f1 * 0.045;
    const tiltX = isHolding ? f2 * 0.1 : f2 * 0.03;

    const showFlame = litAmount > 0.01 && !isExtinguished;
    const scaleX = Math.max(0.12, litAmount * (1 + f2 * 0.05));
    const scaleY = Math.max(0.14, litAmount * (1 + f1 * 0.065) * (1 - holdProgress * 0.35));

    if (outerFlameRef.current) {
      outerFlameRef.current.visible = showFlame;
      outerFlameRef.current.scale.set(scaleX, scaleY, scaleX);
      outerFlameRef.current.rotation.set(tiltX, 0, tiltZ);
    }

    if (innerFlameRef.current) {
      innerFlameRef.current.visible = showFlame;
      innerFlameRef.current.scale.set(scaleX * 0.62, scaleY * 0.72, scaleX * 0.62);
      innerFlameRef.current.rotation.set(tiltX * 0.7, 0, tiltZ * 0.7);
    }

    if (haloSpriteRef.current) {
      haloSpriteRef.current.visible = showFlame;
      const haloSize =
        (0.65 + f1 * 0.05) * litAmount * (0.75 + 0.35 * glowIntensity) * (1 - holdProgress * 0.55);
      haloSpriteRef.current.scale.set(haloSize, haloSize, 1);
      (haloSpriteRef.current.material as THREE.SpriteMaterial).opacity = Math.min(
        0.92,
        0.66 * litAmount * glowIntensity * (1 - holdProgress * 0.65)
      );
    }

    if (flameLightRef.current) {
      flameLightRef.current.intensity = showFlame
        ? litAmount * (2.6 + f1 * 0.35) * glowIntensity * (1 - holdProgress * 0.85)
        : 0;
    }

    // 3. Glowing wick ember after blow-out
    if (emberRef.current) {
      const showEmber = isExtinguished && smokeAge < 0.9;
      emberRef.current.visible = showEmber;
      if (showEmber) {
        (emberRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          1 - smokeAge / 0.9
        );
      }
    }

    // 4. Matchstick fly-in animation from top-right -> candle wick (0, 0.56, 0)
    if (matchGroupRef.current) {
      const showMatch = phase === 'lighting' && matchT < 1;
      matchGroupRef.current.visible = showMatch;
      if (showMatch) {
        const flyT = Math.min(1, matchT / 0.68);
        const eased = 1 - Math.pow(1 - flyT, 2.35);
        const mx = 1.45 + (0.04 - 1.45) * eased;
        const my = 1.25 + (0.56 - 1.25) * eased + Math.sin(eased * Math.PI) * 0.16;
        const mz = 0.48 + (0.04 - 0.48) * eased;
        matchGroupRef.current.position.set(mx, my, mz);
        matchGroupRef.current.rotation.set(0.18, -0.35, -0.62);
        const fade = matchT > 0.78 ? Math.max(0, 1 - (matchT - 0.78) / 0.22) : 1;
        matchGroupRef.current.scale.setScalar(Math.max(0.01, fade));
      }
    }

    if (matchFlameRef.current) {
      matchFlameRef.current.scale.set(
        0.65 + f2 * 0.05,
        0.72 + f1 * 0.08,
        0.65 + f2 * 0.05
      );
    }

    if (sparkRef.current) {
      const sparkAmt =
        phase === 'lighting' && matchT >= 0.62 && matchT <= 0.9
          ? Math.sin(((matchT - 0.62) / 0.28) * Math.PI)
          : 0;
      sparkRef.current.visible = sparkAmt > 0.03;
      if (sparkAmt > 0.03) {
        sparkRef.current.scale.setScalar(0.35 + sparkAmt * 1.15);
        (sparkRef.current.material as THREE.MeshBasicMaterial).opacity = sparkAmt * 0.9;
      }
    }

    // 5. Golden Blow-Out Progress Ring (billboarded toward camera)
    if (ringGroupRef.current) {
      const showRing = holdProgress > 0.008 && !isExtinguished;
      ringGroupRef.current.visible = showRing;
      if (showRing) {
        ringGroupRef.current.quaternion.copy(camera.quaternion);
        const activeCount = Math.round(holdProgress * fillSegments.length);
        for (let i = 0; i < fillSegRefs.current.length; i++) {
          const m = fillSegRefs.current[i];
          if (m) m.visible = i < activeCount;
        }
      }
    }

    // 6. Curling rising smoke particles when extinguished
    if (smokeRef.current) {
      const showSmoke = isExtinguished && smokeAge < 2.6;
      smokeRef.current.visible = showSmoke;
      if (showSmoke) {
        for (let i = 0; i < SMOKE_COUNT; i++) {
          const delay = i * 0.075;
          const p = Math.max(0, Math.min(1, (smokeAge - delay) / 1.7));
          if (p <= 0 || p >= 1) {
            dummy.scale.setScalar(0.0001);
          } else {
            const rise = p * 0.92;
            const curlX = Math.sin(p * 6.0 + i * 0.85) * (0.03 + p * 0.14);
            const curlZ = Math.cos(p * 5.0 + i * 1.15) * (0.03 + p * 0.12);
            const sz = Math.sin(p * Math.PI) * (0.55 + p * 1.35);
            dummy.position.set(curlX, 0.56 + rise, curlZ);
            dummy.scale.setScalar(Math.max(0.0001, sz));
          }
          dummy.updateMatrix();
          smokeRef.current.setMatrixAt(i, dummy.matrix);
        }
        smokeRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={candleGroupRef} position={position} scale={candleScale}>
      {/* Generous invisible hit cylinder so holding anywhere near the candle/flame blows it out */}
      <mesh
        position={[0, 0.38, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          onCandlePointerDown();
        }}
      >
        <cylinderGeometry args={[0.32, 0.32, 0.92, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Gold candle collar */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.082, 0.04, 24]} />
        <meshPhysicalMaterial
          color={goldAccentColor}
          roughness={0.22}
          metalness={0.65}
          clearcoat={0.7}
        />
      </mesh>

      {/* Spiral striped wax cylinder */}
      <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.048, 0.052, 0.48, 28]} />
        <meshPhysicalMaterial
          map={candleTex}
          roughness={0.3}
          metalness={0.02}
          clearcoat={0.5}
        />
      </mesh>

      {/* Top wax rim */}
      <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.038, 0.011, 10, 24]} />
        <meshStandardMaterial color="#fffaf2" roughness={0.28} />
      </mesh>

      {/* Dark wick */}
      <mesh position={[0, 0.535, 0]}>
        <cylinderGeometry args={[0.006, 0.008, 0.055, 8]} />
        <meshStandardMaterial color="#2a1d17" roughness={0.9} />
      </mesh>

      {/* Ember glow when extinguished */}
      <mesh ref={emberRef} position={[0, 0.562, 0]} visible={false}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshBasicMaterial color="#ff6e30" transparent opacity={1} />
      </mesh>

      {/* 3D Outer Amber Flame */}
      <mesh ref={outerFlameRef} geometry={flameGeo} position={[0, 0.555, 0]}>
        <meshBasicMaterial color={flameOuterColor} transparent opacity={0.93} />
      </mesh>

      {/* 3D Inner White-Gold Core */}
      <mesh ref={innerFlameRef} geometry={flameGeo} position={[0, 0.565, 0]}>
        <meshBasicMaterial color={flameInnerColor} />
      </mesh>

      {/* Warm Additive Flame Halo */}
      <sprite ref={haloSpriteRef} position={[0, 0.65, 0]}>
        <spriteMaterial
          map={haloTex}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Real Warm Point Light illuminating cake frosting & flowers */}
      <pointLight
        ref={flameLightRef}
        position={[0, 0.72, 0]}
        color="#ffbe68"
        intensity={2.6}
        distance={5.5}
        decay={1.8}
      />

      {/* Ignition Spark */}
      <mesh ref={sparkRef} position={[0, 0.56, 0]} visible={false}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color="#fff7cc" transparent opacity={0.9} />
      </mesh>

      {/* Flying 3D Matchstick */}
      <group ref={matchGroupRef} visible={false}>
        <mesh position={[0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.54, 10]} />
          <meshStandardMaterial color="#c89152" roughness={0.75} />
        </mesh>
        <mesh position={[0.0, 0, 0]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color="#7b2416" roughness={0.6} />
        </mesh>
        <mesh ref={matchFlameRef} geometry={flameGeo} position={[0, 0.015, 0]} rotation={[0, 0, 0.58]}>
          <meshBasicMaterial color={flameOuterColor} transparent opacity={0.95} />
        </mesh>
      </group>

      {/* 3D Golden Hold-to-Blow Progress Ring */}
      <group ref={ringGroupRef} position={[0, 0.65, 0]} visible={false}>
        <mesh geometry={trackGeo}>
          <meshBasicMaterial
            color={goldAccentColor}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {fillSegments.map((segGeo, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              fillSegRefs.current[idx] = el;
            }}
            geometry={segGeo}
            visible={false}
          >
            <meshBasicMaterial
              color={goldLight}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* 3D Rising Smoke Puffs */}
      <instancedMesh ref={smokeRef} args={[smokeGeo, undefined, SMOKE_COUNT]} visible={false}>
        <meshStandardMaterial color="#e6dce2" transparent opacity={0.44} depthWrite={false} />
      </instancedMesh>
    </group>
  );
};
