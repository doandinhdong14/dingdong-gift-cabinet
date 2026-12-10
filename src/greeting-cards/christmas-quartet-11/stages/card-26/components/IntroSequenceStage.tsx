import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { createStar3DGeometry } from '../../../shared/motionAndShaders';
import {
  easeInOutQuad,
  easeOutBack,
  easeOutCubic,
  useEffectFrame,
  type EffectRuntime,
} from '../../../runtime';
import { createStartButtonTexture } from '../utils/proceduralArt';
import {
  glowDotFragmentShader,
  glowDotVertexShader,
  starSparkleFragmentShader,
  starSparkleVertexShader,
} from '../utils/shaders';
import { buildTextDotMatrix, createSpiralTreeCurve } from '../utils/textDotMatrix';

export type StoryPhase = 'idle' | 'playing' | 'universe';

interface IntroSequenceStageProps {
  runtime: EffectRuntime;
  phase: StoryPhase;
  storyTimeRef: React.MutableRefObject<number>;
  startLabel: string;
  dotWordOne: string;
  dotWordTwo: string;
  treeGoldColor: string;
  introSpeed: number;
  onStartClick: () => void;
}

const SPARKLE_POOL = 72;
const DOT_PARTICLE_CAP = 1800;

export const IntroSequenceStage: React.FC<IntroSequenceStageProps> = ({
  runtime,
  phase,
  storyTimeRef,
  startLabel,
  dotWordOne,
  dotWordTwo,
  treeGoldColor,
  introSpeed,
  onStartClick,
}) => {
  const { gl, size, camera } = useThree();
  const [hovered, setHovered] = useState(false);

  const startBtnRef = useRef<THREE.Mesh>(null);
  const treeGroupRef = useRef<THREE.Group>(null);
  const treeRibbonMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const starMeshRef = useRef<THREE.Mesh>(null);
  const starGlowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const sparklerRef = useRef<THREE.Points>(null);
  const dotPointsRef = useRef<THREE.Points>(null);

  const aspect = size.width / Math.max(1, size.height);
  const stageResponsiveScale = aspect < 0.85 ? Math.max(0.54, aspect * 0.88) : 1.0;

  useEffect(() => {
    if (phase === 'idle' && hovered) {
      gl.domElement.style.cursor = 'pointer';
    } else {
      gl.domElement.style.cursor = 'grab';
    }
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [hovered, phase, gl.domElement]);

  // Crisp Start pill texture (normal + hover)
  const startArt = useMemo(() => {
    const idleTex = createStartButtonTexture(startLabel, false);
    const hoverTex = createStartButtonTexture(startLabel, true);
    return { idleTex, hoverTex };
  }, [startLabel]);

  useEffect(() => {
    return () => {
      startArt.idleTex.texture.dispose();
      startArt.hoverTex.texture.dispose();
    };
  }, [startArt]);

  // Progressive spiral golden Christmas tree ribbon + 3D top star
  const treeAssets = useMemo(() => {
    const curve = createSpiralTreeCurve();
    const tubularSegments = 180;
    const radialSegments = 10;
    const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, 0.042, radialSegments, false);
    const totalIndices = tubularSegments * radialSegments * 6;
    const starGeo = createStar3DGeometry();
    return { curve, tubularSegments, radialSegments, totalIndices, tubeGeo, starGeo };
  }, []);

  useEffect(() => {
    return () => {
      treeAssets.tubeGeo.dispose();
      treeAssets.starGeo.dispose();
    };
  }, [treeAssets]);

  // Sparkler star tip emitter state
  const sparklerState = useMemo(() => {
    const positions = new Float32Array(SPARKLE_POOL * 3);
    const sizes = new Float32Array(SPARKLE_POOL);
    const alphas = new Float32Array(SPARKLE_POOL);
    const colors = new Float32Array(SPARKLE_POOL * 3);
    const velocities = new Float32Array(SPARKLE_POOL * 3);
    const ages = new Float32Array(SPARKLE_POOL);
    const lifetimes = new Float32Array(SPARKLE_POOL);

    const palette = [
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#6ee7b7'),
      new THREE.Color('#93c5fd'),
    ];

    for (let i = 0; i < SPARKLE_POOL; i++) {
      ages[i] = Math.random();
      lifetimes[i] = 0.35 + Math.random() * 0.55;
      sizes[i] = 10 + Math.random() * 14;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uOpacity: { value: 1 },
    };

    return { geo, positions, alphas, velocities, ages, lifetimes, uniforms };
  }, []);

  useEffect(() => {
    return () => sparklerState.geo.dispose();
  }, [sparklerState]);

  // Dot-matrix targets for Merry & Christmas
  const dotData = useMemo(() => {
    const word1Width = 4.6 * stageResponsiveScale;
    const word2Width = 6.9 * stageResponsiveScale;
    const t1 = buildTextDotMatrix(dotWordOne, DOT_PARTICLE_CAP, word1Width);
    const t2 = buildTextDotMatrix(dotWordTwo, DOT_PARTICLE_CAP, word2Width);

    const positions = new Float32Array(DOT_PARTICLE_CAP * 3);
    const sizes = new Float32Array(DOT_PARTICLE_CAP);
    const alphas = new Float32Array(DOT_PARTICLE_CAP);
    const twinkles = new Float32Array(DOT_PARTICLE_CAP);
    const scatterDirs = new Float32Array(DOT_PARTICLE_CAP * 3);

    for (let i = 0; i < DOT_PARTICLE_CAP; i++) {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const rad = 0.65 + ((i * 73) % 100) / 80;
      scatterDirs[i * 3] = Math.cos(ang) * rad;
      scatterDirs[i * 3 + 1] = Math.sin(ang) * rad * 0.72 + (((i * 29) % 100) / 100 - 0.5) * 0.8;
      scatterDirs[i * 3 + 2] = (((i * 41) % 100) / 100 - 0.5) * 1.8;
      sizes[i] = stageResponsiveScale * (4.2 + (i % 5) * 0.28);
      twinkles[i] = i * 0.37;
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
      uOpacity: { value: 1.0 },
      uSoftness: { value: 0.2 },
    };

    return { t1, t2, geo, positions, alphas, scatterDirs, uniforms };
  }, [dotWordOne, dotWordTwo, stageResponsiveScale]);

  useEffect(() => {
    return () => dotData.geo.dispose();
  }, [dotData]);

  const spawnSparkleAt = (i: number, origin: THREE.Vector3) => {
    const a = sparklerState;
    a.positions[i * 3] = origin.x + (Math.random() - 0.5) * 0.08;
    a.positions[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.08;
    a.positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.08;
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.25 + Math.random() * 0.75;
    a.velocities[i * 3] = Math.cos(ang) * spd;
    a.velocities[i * 3 + 1] = Math.sin(ang) * spd - 0.15;
    a.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    a.ages[i] = 0;
  };

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    // Stage 1: gentle hover/breath on Start button
    if (startBtnRef.current) {
      if (phase === 'idle') {
        startBtnRef.current.visible = true;
        startBtnRef.current.quaternion.copy(camera.quaternion);
        const targetS = hovered ? 1.07 : 1.0 + Math.sin(elapsedSeconds * 2.5) * 0.015;
        const baseW = 2.05 * stageResponsiveScale;
        const baseH = baseW / startArt.idleTex.aspect;
        startBtnRef.current.scale.set(baseW * targetS, baseH * targetS, 1);
      } else {
        startBtnRef.current.visible = false;
      }
    }

    if (phase === 'idle') {
      if (treeGroupRef.current) treeGroupRef.current.visible = false;
      if (dotPointsRef.current) dotPointsRef.current.visible = false;
      return;
    }

    const t = storyTimeRef.current;

    // ---------------------------------------------------------
    // STAGE 2: Golden Sparkle Spiral Christmas Tree (0s .. 9.6s)
    // ---------------------------------------------------------
    const treeActive = t >= 0 && t < 9.8;
    if (treeGroupRef.current) {
      treeGroupRef.current.visible = treeActive;
    }

    if (treeActive && treeRibbonMatRef.current) {
      const drawProgress = THREE.MathUtils.clamp(t / (4.4 / introSpeed), 0, 1);
      const activeSegments = Math.max(
        1,
        Math.floor(easeInOutQuad(drawProgress) * treeAssets.tubularSegments)
      );
      treeAssets.tubeGeo.setDrawRange(0, activeSegments * treeAssets.radialSegments * 6);

      // Collapse smoothly to center seed between t=8.0 and t=9.4
      const collapseStart = 8.0 / introSpeed;
      const collapseEnd = 9.4 / introSpeed;
      const collapseT = THREE.MathUtils.clamp((t - collapseStart) / (collapseEnd - collapseStart), 0, 1);
      const collapseEased = easeInOutQuad(collapseT);
      const groupScale = stageResponsiveScale * (1.0 - collapseEased * 0.94);

      if (treeGroupRef.current) {
        treeGroupRef.current.scale.setScalar(groupScale);
        treeGroupRef.current.position.set(0, (1.0 - collapseEased) * 0.12, 0);
      }
      treeRibbonMatRef.current.opacity = 1.0 - Math.pow(collapseT, 2.2);

      // Apex golden 5-point star pop-in once curve reaches peak
      const starStart = 3.8 / introSpeed;
      const starAge = t - starStart;
      if (starMeshRef.current) {
        if (starAge > 0) {
          starMeshRef.current.visible = true;
          const pop = easeOutBack(THREE.MathUtils.clamp(starAge / 0.55, 0, 1));
          starMeshRef.current.scale.setScalar(0.54 * pop * (1.0 - collapseEased));
          starMeshRef.current.rotation.y = elapsedSeconds * 0.9;
        } else {
          starMeshRef.current.visible = false;
        }
      }
      if (starGlowMatRef.current) {
        starGlowMatRef.current.opacity =
          starAge > 0 ? (0.85 + 0.15 * Math.sin(elapsedSeconds * 4.0)) * (1.0 - collapseT) : 0;
      }

      // Tip sparkler fountain while curve draws + golden shimmer along tree
      if (sparklerRef.current) {
        const uTip = THREE.MathUtils.clamp(easeInOutQuad(drawProgress), 0, 0.998);
        const tipPoint = treeAssets.curve.getPointAt(uTip);
        const isDrawing = drawProgress < 0.995;
        sparklerState.uniforms.uOpacity.value = 1.0 - collapseEased;

        for (let i = 0; i < SPARKLE_POOL; i++) {
          sparklerState.ages[i] += deltaSeconds;
          if (sparklerState.ages[i] >= sparklerState.lifetimes[i]) {
            if (isDrawing) {
              spawnSparkleAt(i, tipPoint);
            } else {
              // Gentle sparkle twinkle anywhere along drawn tree
              const randPos = treeAssets.curve.getPointAt((i * 0.6180339 + elapsedSeconds * 0.05) % 1);
              spawnSparkleAt(i, randPos);
            }
          } else {
            sparklerState.positions[i * 3] += sparklerState.velocities[i * 3] * deltaSeconds;
            sparklerState.positions[i * 3 + 1] += sparklerState.velocities[i * 3 + 1] * deltaSeconds;
            sparklerState.positions[i * 3 + 2] += sparklerState.velocities[i * 3 + 2] * deltaSeconds;
          }
          const lifeRatio = THREE.MathUtils.clamp(
            sparklerState.ages[i] / sparklerState.lifetimes[i],
            0,
            1
          );
          sparklerState.alphas[i] = Math.sin(lifeRatio * Math.PI) * (isDrawing ? 1.0 : 0.65);
        }

        sparklerState.geo.attributes.position.needsUpdate = true;
        sparklerState.geo.attributes.aAlpha.needsUpdate = true;
      }
    }

    // ---------------------------------------------------------
    // STAGE 3: Dot-Matrix "Merry" -> "Christmas" (9.0s .. 16.4s)
    // ---------------------------------------------------------
    const s3Start = 9.0 / introSpeed;
    const s3End = 17.2 / introSpeed;
    const dotActive = t >= s3Start && t <= s3End;

    if (dotPointsRef.current) {
      dotPointsRef.current.visible = dotActive;
      dotPointsRef.current.quaternion.copy(camera.quaternion);
    }

    if (dotActive) {
      const localT = (t - s3Start) * introSpeed;
      dotData.uniforms.uTime.value = elapsedSeconds;

      const { t1, t2, positions, alphas, scatterDirs } = dotData;
      const n1 = t1.count;
      const n2 = t2.count;

      // Sub-phases in unscaled timeline seconds relative to s3Start:
      // 0.0..0.9: seed -> Merry
      // 0.9..2.8: Merry hold
      // 2.8..3.7: Merry scatter
      // 3.7..4.6: Scatter -> Christmas
      // 4.6..6.9: Christmas hold
      // 6.9..8.1: Disperse radially into universe snow
      for (let i = 0; i < DOT_PARTICLE_CAP; i++) {
        const sdx = scatterDirs[i * 3];
        const sdy = scatterDirs[i * 3 + 1];
        const sdz = scatterDirs[i * 3 + 2];

        const p1x = t1.points[(i % Math.max(1, n1)) * 3] || 0;
        const p1y = t1.points[(i % Math.max(1, n1)) * 3 + 1] || 0;
        const p2x = t2.points[(i % Math.max(1, n2)) * 3] || 0;
        const p2y = t2.points[(i % Math.max(1, n2)) * 3 + 1] || 0;

        let x = 0;
        let y = 0;
        let z = 0;
        let alpha = 0;

        if (localT < 0.9) {
          const u = easeOutCubic(THREE.MathUtils.clamp(localT / 0.9, 0, 1));
          const inWord1 = i < n1;
          x = THREE.MathUtils.lerp(0, p1x, u);
          y = THREE.MathUtils.lerp(0, p1y, u);
          z = 0;
          alpha = inWord1 ? THREE.MathUtils.smoothstep(u, 0.05, 0.45) : 0;
        } else if (localT < 2.8) {
          x = p1x;
          y = p1y;
          z = 0;
          alpha = i < n1 ? 1 : 0;
        } else if (localT < 3.7) {
          const u = easeInOutQuad((localT - 2.8) / 0.9);
          x = THREE.MathUtils.lerp(p1x, sdx * 2.8, u);
          y = THREE.MathUtils.lerp(p1y, sdy * 2.2, u);
          z = THREE.MathUtils.lerp(0, sdz * 1.4, u);
          alpha = i < Math.max(n1, n2) ? (1.0 - u * 0.25) : 0;
        } else if (localT < 4.6) {
          const u = easeOutCubic((localT - 3.7) / 0.9);
          x = THREE.MathUtils.lerp(sdx * 2.8, p2x, u);
          y = THREE.MathUtils.lerp(sdy * 2.2, p2y, u);
          z = THREE.MathUtils.lerp(sdz * 1.4, 0, u);
          alpha = i < n2 ? THREE.MathUtils.lerp(0.6, 1.0, u) : Math.max(0, 0.55 * (1 - u));
        } else if (localT < 6.9) {
          x = p2x;
          y = p2y;
          z = 0;
          alpha = i < n2 ? 1 : 0;
        } else {
          const u = easeOutCubic(THREE.MathUtils.clamp((localT - 6.9) / 1.2, 0, 1));
          x = THREE.MathUtils.lerp(p2x, p2x + sdx * 5.2, u);
          y = THREE.MathUtils.lerp(p2y, p2y + sdy * 3.8 - u * 1.2, u);
          z = THREE.MathUtils.lerp(0, sdz * 3.0, u);
          alpha = i < n2 ? Math.max(0, 1.0 - Math.pow(u, 1.2)) : 0;
        }

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        alphas[i] = alpha;
      }

      dotData.geo.attributes.position.needsUpdate = true;
      dotData.geo.attributes.aAlpha.needsUpdate = true;
    }
  });

  return (
    <>
      {/* Stage 1: Interactive 3D Start crimson button */}
      <mesh
        ref={startBtnRef}
        position={[0, 0.08, 0.6]}
        renderOrder={12}
        onClick={(e) => {
          e.stopPropagation();
          onStartClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={hovered ? startArt.hoverTex.texture : startArt.idleTex.texture}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      {/* Stage 2: Golden Sparkle Spiral Christmas Tree + Apex 5-Point Star */}
      <group ref={treeGroupRef} visible={false}>
        <mesh geometry={treeAssets.tubeGeo} renderOrder={8}>
          <meshBasicMaterial
            ref={treeRibbonMatRef}
            color={treeGoldColor}
            transparent
            opacity={1}
          />
        </mesh>
        <mesh
          ref={starMeshRef}
          geometry={treeAssets.starGeo}
          position={[0, 2.28, 0]}
          rotation={[0, 0, Math.PI]}
          visible={false}
          renderOrder={9}
        >
          <meshBasicMaterial
            ref={starGlowMatRef}
            color={treeGoldColor}
            transparent
            opacity={1}
          />
        </mesh>
        <points ref={sparklerRef} geometry={sparklerState.geo} renderOrder={10}>
          <shaderMaterial
            vertexShader={starSparkleVertexShader}
            fragmentShader={starSparkleFragmentShader}
            uniforms={sparklerState.uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* Stage 3: Crisp Circular Dot-Matrix "Merry" -> "Christmas" */}
      <points ref={dotPointsRef} geometry={dotData.geo} visible={false} renderOrder={11}>
        <shaderMaterial
          vertexShader={glowDotVertexShader}
          fragmentShader={glowDotFragmentShader}
          uniforms={dotData.uniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </>
  );
};
