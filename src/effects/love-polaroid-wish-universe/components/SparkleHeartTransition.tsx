import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { createSeededRandom, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';

export type Card80Phase = 'idle' | 'holding' | 'ready' | 'bursting' | 'transitioned';

export interface SparkleHeartTransitionProps {
  runtime: EffectRuntime;
  phaseRef: React.MutableRefObject<Card80Phase>;
  holdProgressRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  readyPulseAgeRef: React.MutableRefObject<number>;
  center: [number, number, number];
  glowColor: string;
}

function createGlitterDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.16, 'rgba(255, 224, 242, 0.75)');
    grad.addColorStop(0.38, 'rgba(255, 120, 188, 0.22)');
    grad.addColorStop(0.7, 'rgba(255, 80, 160, 0.03)');
    grad.addColorStop(1, 'rgba(255, 80, 160, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  return tex;
}

function createBokehOrbTexture(): THREE.CanvasTexture {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
    grad.addColorStop(0.38, 'rgba(255, 186, 220, 0.45)');
    grad.addColorStop(0.75, 'rgba(255, 112, 174, 0.14)');
    grad.addColorStop(1, 'rgba(255, 90, 150, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  return tex;
}

const glitterVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSizeScale;
  uniform float uMaxPointSize;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float twinkle = 0.52 + 0.48 * sin(uTime * 5.2 + aPhase);
    vAlpha = twinkle * uOpacity;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float ptSize = aSize * (0.85 + 0.35 * twinkle) * (uSizeScale / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(ptSize, 1.0, uMaxPointSize);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const glitterFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec4 tex = texture2D(uTexture, gl_PointCoord);
    if (tex.a < 0.02) discard;
    gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
  }
`;

/**
 * Evaluates a crisp parametric heart point matching video2_frames (width ~3.6, height ~3.4).
 */
export function evaluateSparkleHeartPoint(t: number, radialScale = 1.0): [number, number] {
  const sinT = Math.sin(t);
  const hx = 16 * sinT * sinT * sinT;
  const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  const s = 0.105 * radialScale;
  return [hx * s, (hy + 2.2) * s];
}

interface GlitterSeed {
  tx: number;
  ty: number;
  tz: number;
  sx: number;
  sy: number;
  sz: number;
  vx: number;
  vy: number;
  vz: number;
  threshold: number;
}

interface BokehSeed {
  bx: number;
  by: number;
  bz: number;
  vx: number;
  vy: number;
  vz: number;
  driftPhase: number;
}

export const SparkleHeartTransition: React.FC<SparkleHeartTransitionProps> = ({
  runtime,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
  readyPulseAgeRef,
  center,
  glowColor,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const glitterPointsRef = useRef<THREE.Points>(null);
  const glitterMatRef = useRef<THREE.ShaderMaterial>(null);
  const bokehPointsRef = useRef<THREE.Points>(null);
  const bokehMatRef = useRef<THREE.ShaderMaterial>(null);
  const readyHaloRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const glitterTex = useMemo(() => createGlitterDotTexture(), []);
  const bokehTex = useMemo(() => createBokehOrbTexture(), []);

  const particleCount = runtime.quality === 'low' ? 1100 : 2500;
  const bokehCount = runtime.quality === 'low' ? 55 : 130;

  const { glitterGeo, glitterSeeds, bokehGeo, bokehSeeds } = useMemo(() => {
    const rand = createSeededRandom(8088);

    // 1. Glitter Heart Particles (60% crisp outer contour, 15% glowing cleft spine, 25% scattered fill)
    const gPos = new Float32Array(particleCount * 3);
    const gCol = new Float32Array(particleCount * 3);
    const gSize = new Float32Array(particleCount);
    const gPhase = new Float32Array(particleCount);
    const gSeeds: GlitterSeed[] = [];

    const colWhite = new THREE.Color('#FFFFFF');
    const colBlush = new THREE.Color('#FFE0F0');
    const colPink = new THREE.Color(glowColor || '#FF69B4');
    const colRose = new THREE.Color('#FF9ECA');

    for (let i = 0; i < particleCount; i++) {
      const role = rand();
      let tx = 0;
      let ty = 0;
      let tz = (rand() - 0.5) * 0.28;

      if (role < 0.56) {
        // Crisp outer heart perimeter outline
        const t = rand() * Math.PI * 2;
        const [hx, hy] = evaluateSparkleHeartPoint(t, 0.96 + rand() * 0.06);
        tx = hx + (rand() - 0.5) * 0.055;
        ty = hy + (rand() - 0.5) * 0.055;
      } else if (role < 0.70) {
        // Luminous vertical center cleft spine visible in f_007-f_010
        const u = rand();
        tx = (rand() - 0.5) * (0.045 + (1 - u) * 0.06);
        ty = -1.35 + u * 2.15;
        tz = (rand() - 0.5) * 0.12;
      } else {
        // Airy transparent interior stardust fill (background remains clearly visible through it)
        const t = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 0.48) * 0.91;
        const [hx, hy] = evaluateSparkleHeartPoint(t, r);
        tx = hx;
        ty = hy;
      }

      // Spawn point streaming up from the bottom circular button
      const sx = (rand() - 0.5) * 0.85;
      const sy = -2.3 - rand() * 1.1;
      const sz = (rand() - 0.5) * 0.6;

      // Radial outward explosion velocity for release burst
      const len = Math.max(0.15, Math.hypot(tx, ty));
      const speed = 4.2 + rand() * 7.8;
      const vx = (tx / len) * speed + (rand() - 0.5) * 3.0;
      const vy = (ty / len) * speed + (rand() - 0.5) * 3.0;
      const vz = 2.0 + rand() * 5.2;

      gSeeds.push({
        tx,
        ty,
        tz,
        sx,
        sy,
        sz,
        vx,
        vy,
        vz,
        threshold: rand() * 0.45,
      });

      gPos[i * 3] = sx;
      gPos[i * 3 + 1] = sy;
      gPos[i * 3 + 2] = sz;

      const cRand = rand();
      const c =
        cRand < 0.44
          ? colWhite
          : cRand < 0.74
          ? colBlush
          : cRand < 0.9
          ? colRose
          : colPink;
      gCol[i * 3] = c.r;
      gCol[i * 3 + 1] = c.g;
      gCol[i * 3 + 2] = c.b;

      const isSpark = rand() < 0.12;
      gSize[i] = isSpark ? 1.55 + rand() * 0.95 : 0.65 + rand() * 0.75;
      gPhase[i] = rand() * Math.PI * 2;
    }

    const geo1 = new THREE.BufferGeometry();
    geo1.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
    geo1.setAttribute('aColor', new THREE.BufferAttribute(gCol, 3));
    geo1.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1));
    geo1.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));

    // 2. Celebratory Bokeh Burst Orbs (t_009 - t_014)
    const bPos = new Float32Array(bokehCount * 3);
    const bCol = new Float32Array(bokehCount * 3);
    const bSize = new Float32Array(bokehCount);
    const bPhase = new Float32Array(bokehCount);
    const bSeeds: BokehSeed[] = [];

    const bokehPalette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#FFD1E6'),
      new THREE.Color('#FF8DC7'),
      new THREE.Color('#FFB8D9'),
    ];

    for (let i = 0; i < bokehCount; i++) {
      const ang = rand() * Math.PI * 2;
      const spd = 2.6 + rand() * 5.6;
      const bx = Math.cos(ang) * (0.2 + rand() * 1.3);
      const by = Math.sin(ang) * (0.2 + rand() * 1.2);
      const bz = (rand() - 0.5) * 1.2;

      bSeeds.push({
        bx,
        by,
        bz,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 1.5 + rand() * 5.2,
        driftPhase: rand() * Math.PI * 2,
      });

      bPos[i * 3] = bx;
      bPos[i * 3 + 1] = by;
      bPos[i * 3 + 2] = bz;

      const bc = bokehPalette[Math.floor(rand() * bokehPalette.length)];
      bCol[i * 3] = bc.r;
      bCol[i * 3 + 1] = bc.g;
      bCol[i * 3 + 2] = bc.b;

      bSize[i] = 3.2 + rand() * 5.8;
      bPhase[i] = rand() * Math.PI * 2;
    }

    const geo2 = new THREE.BufferGeometry();
    geo2.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    geo2.setAttribute('aColor', new THREE.BufferAttribute(bCol, 3));
    geo2.setAttribute('aSize', new THREE.BufferAttribute(bSize, 1));
    geo2.setAttribute('aPhase', new THREE.BufferAttribute(bPhase, 1));

    return {
      glitterGeo: geo1,
      glitterSeeds: gSeeds,
      bokehGeo: geo2,
      bokehSeeds: bSeeds,
    };
  }, [particleCount, bokehCount, glowColor]);

  const glitterMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSizeScale: { value: 64.0 },
        uMaxPointSize: { value: 9.0 },
        uTexture: { value: glitterTex },
      },
      vertexShader: glitterVertexShader,
      fragmentShader: glitterFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [glitterTex]);

  const bokehMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSizeScale: { value: 135.0 },
        uMaxPointSize: { value: 42.0 },
        uTexture: { value: bokehTex },
      },
      vertexShader: glitterVertexShader,
      fragmentShader: glitterFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [bokehTex]);

  useEffect(() => {
    return () => {
      glitterGeo.dispose();
      bokehGeo.dispose();
      glitterMaterial.dispose();
      bokehMaterial.dispose();
      glitterTex.dispose();
      bokehTex.dispose();
    };
  }, [glitterGeo, bokehGeo, glitterMaterial, bokehMaterial, glitterTex, bokehTex]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const phase = phaseRef.current;
    const hp = holdProgressRef.current;
    const burstAge = burstAgeRef.current;
    const t = runtime.reducedMotion ? 0 : elapsedSeconds;

    if (groupRef.current) {
      groupRef.current.position.set(center[0], center[1], center[2]);
      // Keep the particle heart cleanly facing the camera
      groupRef.current.lookAt(camera.position.x, camera.position.y, camera.position.z);
    }

    // 1. Glitter Heart simulation
    if (glitterPointsRef.current && glitterMatRef.current) {
      const showGlitter =
        (phase === 'holding' || phase === 'ready' || phase === 'idle') && hp > 0.01
          ? true
          : phase === 'bursting' && burstAge < 1.35;

      glitterPointsRef.current.visible = showGlitter;

      if (showGlitter) {
        const posAttr = glitterPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        if (phase === 'bursting') {
          const bt = burstAge;
          const op = Math.max(0, 0.72 * (1 - Math.pow(bt / 1.15, 1.2)));
          glitterMatRef.current.uniforms.uOpacity.value = op;
          for (let i = 0; i < glitterSeeds.length; i++) {
            const s = glitterSeeds[i];
            arr[i * 3] = s.tx + s.vx * bt;
            arr[i * 3 + 1] = s.ty + s.vy * bt;
            arr[i * 3 + 2] = s.tz + s.vz * bt;
          }
        } else {
          const beat = phase === 'ready' && !runtime.reducedMotion ? 1 + 0.04 * Math.sin(t * 4.5) : 1;
          glitterMatRef.current.uniforms.uOpacity.value = Math.min(0.76, hp * 0.95);

          for (let i = 0; i < glitterSeeds.length; i++) {
            const s = glitterSeeds[i];
            const localP = Math.max(0, Math.min(1, (hp - s.threshold) / (1 - s.threshold)));
            const ease = 1 - Math.pow(1 - localP, 2.4);
            const swirl = (1 - ease) * Math.sin(t * 4.0 + i) * 0.25;
            const shimmer = ease > 0.85 && !runtime.reducedMotion ? Math.sin(t * 2.4 + i) * 0.018 : 0;

            arr[i * 3] = THREE.MathUtils.lerp(s.sx, s.tx * beat, ease) + swirl + shimmer;
            arr[i * 3 + 1] = THREE.MathUtils.lerp(s.sy, s.ty * beat, ease) + shimmer;
            arr[i * 3 + 2] = THREE.MathUtils.lerp(s.sz, s.tz, ease);
          }
        }
        posAttr.needsUpdate = true;
        glitterMatRef.current.uniforms.uTime.value = t;
      }
    }

    // 2. Soft Ready Pulse Halo right when hold hits 100% (f_009)
    if (readyHaloRef.current) {
      const rAge = readyPulseAgeRef.current;
      const showHalo = (phase === 'ready' && rAge >= 0 && rAge < 0.9) || (phase === 'bursting' && burstAge < 0.7);
      readyHaloRef.current.visible = showHalo;
      if (showHalo) {
        const age = phase === 'bursting' ? burstAge : rAge;
        const dur = phase === 'bursting' ? 0.7 : 0.9;
        const p = Math.min(1, age / dur);
        const s = 0.6 + p * (phase === 'bursting' ? 7.5 : 4.2);
        readyHaloRef.current.scale.setScalar(s);
        const mat = readyHaloRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * (phase === 'bursting' ? 0.55 : 0.42);
      }
    }

    // 3. Celebratory Soft Bokeh Orbs bursting on release and drifting softly in transitioned scene
    if (bokehPointsRef.current && bokehMatRef.current) {
      const showBokeh = phase === 'bursting' || phase === 'transitioned';
      bokehPointsRef.current.visible = showBokeh;
      if (showBokeh) {
        const posAttr = bokehPointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const bt = phase === 'transitioned' ? 1.5 + (t % 12) * 0.15 : burstAge;
        const fade =
          phase === 'bursting'
            ? 0.56 * Math.min(1, burstAge / 0.18) * (1 - 0.55 * Math.min(1, burstAge / 1.35))
            : 0.28;

        for (let i = 0; i < bokehSeeds.length; i++) {
          const b = bokehSeeds[i];
          if (phase === 'bursting') {
            arr[i * 3] = b.bx + b.vx * burstAge * 0.95;
            arr[i * 3 + 1] = b.by + b.vy * burstAge * 0.95;
            arr[i * 3 + 2] = b.bz + b.vz * burstAge * 0.85;
          } else {
            // Gentle lingering bokeh sparkles after transition
            arr[i * 3] = b.bx * 4.5 + Math.sin(t * 0.35 + b.driftPhase) * 0.6;
            arr[i * 3 + 1] = ((b.by * 3.5 - t * 0.45 + 6) % 12) - 6;
            arr[i * 3 + 2] = b.bz * 3.5 + Math.cos(t * 0.25 + b.driftPhase) * 0.5;
          }
          void bt;
        }
        posAttr.needsUpdate = true;
        bokehMatRef.current.uniforms.uTime.value = t;
        bokehMatRef.current.uniforms.uOpacity.value = fade;
      }
    }
  });

  return (
    <group ref={groupRef} position={center}>
      <points
        ref={glitterPointsRef}
        geometry={glitterGeo}
        visible={false}
        frustumCulled={false}
        renderOrder={10}
      >
        <primitive object={glitterMaterial} ref={glitterMatRef} attach="material" />
      </points>

      <points
        ref={bokehPointsRef}
        geometry={bokehGeo}
        visible={false}
        frustumCulled={false}
        renderOrder={11}
      >
        <primitive object={bokehMaterial} ref={bokehMatRef} attach="material" />
      </points>

      <mesh ref={readyHaloRef} position={[0, -0.35, -0.2]} visible={false} renderOrder={9}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial
          map={bokehTex}
          color="#ffd9ea"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
