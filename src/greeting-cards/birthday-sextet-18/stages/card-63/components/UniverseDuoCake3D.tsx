import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createStar3DGeometry } from '../../../shared/motionAndShaders';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import { createUniverseSideTexture, createUniverseTopTexture } from '../utils/universeTextures';

export interface UniverseDuoCake3DProps {
  runtime: EffectRuntime;
  skyBlueColor: string;
  creamBottomColor: string;
  sunCenterColor: string;
  planetColor: string;
  pipedTextColor: string;
  recipientName: string;
  age: number;
  universePhrase: string;
}

export const UNIVERSE_CAKE_TOP_Y = 0.382;

function createCakeSideWallGeo(radius: number, height: number): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(radius, radius, height, 64, 1, true);
}

function createCakeTopBevelGeo(radius: number): THREE.TorusGeometry {
  const geo = new THREE.TorusGeometry(radius - 0.028, 0.028, 12, 64);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function createSquareBoardGeometry(size: number): THREE.ExtrudeGeometry {
  const half = size / 2;
  const r = 0.14;
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

const TOP_SATURNS = [
  { pos: [-0.56, UNIVERSE_CAKE_TOP_Y + 0.042, -0.30] as [number, number, number], rot: [0.3, 0.2, 0.38] as [number, number, number], scale: 0.9 },
  { pos: [0.64, UNIVERSE_CAKE_TOP_Y + 0.042, -0.14] as [number, number, number], rot: [0.25, -0.4, -0.32] as [number, number, number], scale: 0.95 },
  { pos: [-0.58, UNIVERSE_CAKE_TOP_Y + 0.042, 0.34] as [number, number, number], rot: [-0.28, 0.3, 0.42] as [number, number, number], scale: 0.92 },
  { pos: [0.26, UNIVERSE_CAKE_TOP_Y + 0.042, 0.62] as [number, number, number], rot: [0.32, 0.5, -0.25] as [number, number, number], scale: 0.96 },
];

const TOP_PEARLS = [
  { pos: [-0.74, UNIVERSE_CAKE_TOP_Y + 0.016, -0.02] as [number, number, number], color: '#2b66c4' },
  { pos: [0.74, UNIVERSE_CAKE_TOP_Y + 0.016, 0.04] as [number, number, number], color: '#2b66c4' },
  { pos: [0.06, UNIVERSE_CAKE_TOP_Y + 0.016, 0.72] as [number, number, number], color: '#2b66c4' },
  { pos: [-0.36, UNIVERSE_CAKE_TOP_Y + 0.016, -0.52] as [number, number, number], color: '#d4dce6' },
  { pos: [0.54, UNIVERSE_CAKE_TOP_Y + 0.016, 0.42] as [number, number, number], color: '#d4dce6' },
  { pos: [-0.36, UNIVERSE_CAKE_TOP_Y + 0.016, 0.58] as [number, number, number], color: '#f29e4c' },
  { pos: [0.46, UNIVERSE_CAKE_TOP_Y + 0.016, -0.36] as [number, number, number], color: '#f29e4c' },
  { pos: [-0.70, UNIVERSE_CAKE_TOP_Y + 0.016, 0.16] as [number, number, number], color: '#f7d85c' },
  { pos: [0.68, UNIVERSE_CAKE_TOP_Y + 0.016, 0.24] as [number, number, number], color: '#f7d85c' },
];

export const UniverseDuoCake3D: React.FC<UniverseDuoCake3DProps> = ({
  runtime,
  skyBlueColor,
  creamBottomColor,
  sunCenterColor,
  planetColor,
  pipedTextColor,
  recipientName,
  age,
  universePhrase,
}) => {
  const duoRef = useRef<THREE.Group>(null);

  const {
    cakeBodyGeo,
    bevelRimGeo,
    topDiscGeo,
    boardGeo,
    saturnSphereGeo,
    saturnRingGeo,
    pearlGeo,
    starGeo,
    sideSaturns,
    sidePearls,
  } = useMemo(() => {
    const body = createCakeSideWallGeo(1.04, 0.69);
    const bevelRim = createCakeTopBevelGeo(1.04);
    const disc = new THREE.CircleGeometry(1.014, 64);
    disc.rotateX(-Math.PI / 2);
    const board = createSquareBoardGeometry(2.62);
    const sSphere = new THREE.SphereGeometry(0.052, 14, 14);
    const sRing = new THREE.TorusGeometry(0.088, 0.011, 8, 24);
    sRing.rotateX(Math.PI / 2);
    const pearl = new THREE.SphereGeometry(0.022, 10, 10);
    const star = createStar3DGeometry();
    star.scale(0.08, 0.08, 0.08);

    const sSaturns = [0.32, 1.38, 2.55, 3.72, 4.95].map((ang) => ({
      pos: [Math.cos(ang) * 1.048, -0.02 + Math.sin(ang * 3) * 0.04, Math.sin(ang) * 1.048] as [
        number,
        number,
        number,
      ],
      rotY: -ang + Math.PI / 2,
    }));

    const sPearls = Array.from({ length: 16 }, (_, i) => {
      const ang = (i / 16) * Math.PI * 2 + 0.14;
      const y = -0.06 + Math.sin(ang * 3) * 0.06 + (i % 2 === 0 ? 0.04 : -0.04);
      const colors = ['#2b66c4', '#d4dce6', '#f29e4c', '#f7d85c'];
      return {
        pos: [Math.cos(ang) * 1.042, y, Math.sin(ang) * 1.042] as [number, number, number],
        color: colors[i % colors.length],
      };
    });

    return {
      cakeBodyGeo: body,
      bevelRimGeo: bevelRim,
      topDiscGeo: disc,
      boardGeo: board,
      saturnSphereGeo: sSphere,
      saturnRingGeo: sRing,
      pearlGeo: pearl,
      starGeo: star,
      sideSaturns: sSaturns,
      sidePearls: sPearls,
    };
  }, []);

  const topTex = useMemo(
    () =>
      createUniverseTopTexture(
        skyBlueColor,
        sunCenterColor,
        pipedTextColor,
        recipientName,
        age,
        universePhrase
      ),
    [skyBlueColor, sunCenterColor, pipedTextColor, recipientName, age, universePhrase]
  );

  const sideTex = useMemo(
    () => createUniverseSideTexture(skyBlueColor, creamBottomColor),
    [skyBlueColor, creamBottomColor]
  );

  useEffect(() => {
    return () => {
      cakeBodyGeo.dispose();
      bevelRimGeo.dispose();
      topDiscGeo.dispose();
      boardGeo.dispose();
      saturnSphereGeo.dispose();
      saturnRingGeo.dispose();
      pearlGeo.dispose();
      starGeo.dispose();
    };
  }, [cakeBodyGeo, bevelRimGeo, topDiscGeo, boardGeo, saturnSphereGeo, saturnRingGeo, pearlGeo, starGeo]);

  useEffect(() => {
    return () => {
      topTex.dispose();
      sideTex.dispose();
    };
  }, [topTex, sideTex]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    if (duoRef.current && !runtime.reducedMotion) {
      duoRef.current.position.y = UNIVERSE_CAKE_TOP_Y + Math.sin(elapsedSeconds * 1.8) * 0.008;
    }
  });

  return (
    <group>
      {/* Square White Cake Board */}
      <mesh geometry={boardGeo} position={[0, -0.39, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial color="#f9f9fb" roughness={0.22} clearcoat={0.7} />
      </mesh>

      {/* Two-Tone Sky-Blue & Cream Cake Body + Smooth Sky-Blue Top Rim */}
      <mesh geometry={cakeBodyGeo} position={[0, 0.01, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={sideTex} roughness={0.5} />
      </mesh>
      <mesh geometry={bevelRimGeo} position={[0, 0.354, 0]} castShadow>
        <meshStandardMaterial color={skyBlueColor} roughness={0.48} />
      </mesh>

      {/* Top Surface with Sun Halo + Piped Name & Age */}
      <mesh geometry={topDiscGeo} position={[0, UNIVERSE_CAKE_TOP_Y, 0]} receiveShadow>
        <meshStandardMaterial map={topTex} roughness={0.48} />
      </mesh>

      {/* Top 3D Saturn Planets */}
      {TOP_SATURNS.map((s, idx) => (
        <group key={`tsat-${idx}`} position={s.pos} rotation={s.rot} scale={s.scale}>
          <mesh geometry={saturnSphereGeo} castShadow>
            <meshPhysicalMaterial color={planetColor} roughness={0.35} clearcoat={0.35} />
          </mesh>
          <mesh geometry={saturnRingGeo}>
            <meshStandardMaterial color="#f5f3fa" roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Side 3D Saturn Planets */}
      {sideSaturns.map((s, idx) => (
        <group key={`ssat-${idx}`} position={s.pos} rotation={[0.25, s.rotY, 0.35]} scale={0.78}>
          <mesh geometry={saturnSphereGeo}>
            <meshPhysicalMaterial color={planetColor} roughness={0.35} clearcoat={0.35} />
          </mesh>
          <mesh geometry={saturnRingGeo}>
            <meshStandardMaterial color="#f5f3fa" roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Top & Side Cosmic Pearls & Yellow Stars */}
      {TOP_PEARLS.map((p, idx) => (
        <mesh key={`tp-${idx}`} geometry={pearlGeo} position={p.pos}>
          <meshPhysicalMaterial color={p.color} roughness={0.2} metalness={0.35} clearcoat={0.8} />
        </mesh>
      ))}
      {sidePearls.map((p, idx) => (
        <mesh key={`sp-${idx}`} geometry={pearlGeo} position={p.pos} scale={0.85}>
          <meshPhysicalMaterial color={p.color} roughness={0.2} metalness={0.35} clearcoat={0.8} />
        </mesh>
      ))}

      <mesh geometry={starGeo} position={[-0.25, UNIVERSE_CAKE_TOP_Y + 0.015, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#f7d85c" roughness={0.35} />
      </mesh>
      <mesh geometry={starGeo} position={[0.52, UNIVERSE_CAKE_TOP_Y + 0.015, 0.25]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <meshStandardMaterial color="#f7d85c" roughness={0.35} />
      </mesh>

      {/* Cute 3D Brown Bear & White Kitty Figurines at Back Edge */}
      <group ref={duoRef} position={[0, UNIVERSE_CAKE_TOP_Y, -0.56]}>
        {/* Brown Bear (left) */}
        <group position={[-0.17, 0, 0]} rotation={[0, 0.14, 0]}>
          <mesh position={[0, 0.085, 0]} scale={[1.0, 1.05, 0.92]} castShadow>
            <sphereGeometry args={[0.088, 16, 16]} />
            <meshStandardMaterial color="#7d563f" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.205, 0.01]} scale={[1.05, 0.95, 0.98]} castShadow>
            <sphereGeometry args={[0.084, 18, 18]} />
            <meshStandardMaterial color="#7d563f" roughness={0.62} />
          </mesh>
          {/* Bear ears */}
          <mesh position={[-0.065, 0.275, 0]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#7d563f" roughness={0.62} />
          </mesh>
          <mesh position={[0.065, 0.275, 0]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#7d563f" roughness={0.62} />
          </mesh>
          {/* Snout, eyes, blush */}
          <mesh position={[0, 0.19, 0.075]} scale={[1.15, 0.85, 0.7]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#e8d4bc" roughness={0.55} />
          </mesh>
          <mesh position={[-0.028, 0.215, 0.078]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#1f1512" roughness={0.2} />
          </mesh>
          <mesh position={[0.028, 0.215, 0.078]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#1f1512" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.198, 0.095]}>
            <sphereGeometry args={[0.01, 8, 8]} />
            <meshStandardMaterial color="#2a1b16" roughness={0.3} />
          </mesh>
          <mesh position={[-0.052, 0.195, 0.068]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshStandardMaterial color="#e88a96" roughness={0.5} />
          </mesh>
          <mesh position={[0.052, 0.195, 0.068]}>
            <sphereGeometry args={[0.013, 8, 8]} />
            <meshStandardMaterial color="#e88a96" roughness={0.5} />
          </mesh>
        </group>

        {/* White Kitty Cat (right) */}
        <group position={[0.17, 0, 0.02]} rotation={[0, -0.14, 0]}>
          <mesh position={[0, 0.082, 0]} scale={[1.0, 1.04, 0.92]} castShadow>
            <sphereGeometry args={[0.084, 16, 16]} />
            <meshStandardMaterial color="#f7f4f0" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.20, 0.01]} scale={[1.06, 0.94, 0.98]} castShadow>
            <sphereGeometry args={[0.082, 18, 18]} />
            <meshStandardMaterial color="#f7f4f0" roughness={0.58} />
          </mesh>
          {/* Pointed kitty ears */}
          <mesh position={[-0.056, 0.275, 0]} rotation={[0, 0, 0.3]}>
            <coneGeometry args={[0.03, 0.058, 12]} />
            <meshStandardMaterial color="#f7f4f0" roughness={0.58} />
          </mesh>
          <mesh position={[0.056, 0.275, 0]} rotation={[0, 0, -0.3]}>
            <coneGeometry args={[0.03, 0.058, 12]} />
            <meshStandardMaterial color="#f7f4f0" roughness={0.58} />
          </mesh>
          {/* Kitty eyes, pink nose & blush cheeks */}
          <mesh position={[-0.028, 0.208, 0.078]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#1f1512" roughness={0.2} />
          </mesh>
          <mesh position={[0.028, 0.208, 0.078]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#1f1512" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.192, 0.088]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#f08a9a" roughness={0.35} />
          </mesh>
          <mesh position={[-0.052, 0.188, 0.068]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#f294a2" roughness={0.5} />
          </mesh>
          <mesh position={[0.052, 0.188, 0.068]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#f294a2" roughness={0.5} />
          </mesh>
        </group>

        {/* Little red heart between bear & kitty */}
        <mesh position={[0, 0.12, 0.08]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#d84f60" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};
