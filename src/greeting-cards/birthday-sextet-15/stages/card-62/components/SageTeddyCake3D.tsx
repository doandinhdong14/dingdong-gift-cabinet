import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createHeartGeometry } from '../../../shared/motionAndShaders';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import {
  createPlaqueTexture,
  createSageSideTexture,
  createSageTopTexture,
  shadeHex,
} from '../utils/sageTextures';

export interface SageTeddyCake3DProps {
  runtime: EffectRuntime;
  creamColor: string;
  sageColor: string;
  bearColor: string;
  recipientName: string;
  age: number;
  plaqueText: string;
}

export const SAGE_CAKE_TOP_Y = 0.382;

function createBeveledCakeBody(radius: number, height: number): THREE.LatheGeometry {
  const halfH = height * 0.5;
  const bevel = 0.032;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfH),
    new THREE.Vector2(radius - bevel, -halfH),
    new THREE.Vector2(radius, -halfH + bevel),
    new THREE.Vector2(radius, halfH - bevel),
    new THREE.Vector2(radius - bevel * 0.25, halfH - bevel * 0.25),
    new THREE.Vector2(radius - bevel, halfH),
    new THREE.Vector2(0, halfH),
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

function createCakeBoardGeometry(radius: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -0.055),
    new THREE.Vector2(radius * 0.94, -0.055),
    new THREE.Vector2(radius, -0.02),
    new THREE.Vector2(radius, 0.015),
    new THREE.Vector2(radius - 0.03, 0.032),
    new THREE.Vector2(0, 0.028),
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

const TOP_DAISIES = [
  { pos: [-0.62, SAGE_CAKE_TOP_Y + 0.012, 0.12] as [number, number, number], scale: 1.05 },
  { pos: [0.62, SAGE_CAKE_TOP_Y + 0.012, 0.06] as [number, number, number], scale: 0.98 },
  { pos: [-0.08, SAGE_CAKE_TOP_Y + 0.012, -0.66] as [number, number, number], scale: 0.92 },
];

export const SageTeddyCake3D: React.FC<SageTeddyCake3DProps> = ({
  runtime,
  creamColor,
  sageColor,
  bearColor,
  recipientName,
  age,
  plaqueText,
}) => {
  const teddyHeadRef = useRef<THREE.Group>(null);
  const balloonRef = useRef<THREE.Group>(null);

  const {
    cakeBodyGeo,
    topDiscGeo,
    plateGeo,
    scallopBeadGeo,
    plaqueGeo,
    plaqueCapGeo,
    petalGeo,
    centerDotGeo,
    heartBalloonGeo,
    miniHeartGeo,
    topScallops,
    plaquePearls,
    sideDaisies,
    sideHearts,
  } = useMemo(() => {
    const body = createBeveledCakeBody(1.02, 0.72);
    const disc = new THREE.CircleGeometry(0.99, 64);
    disc.rotateX(-Math.PI / 2);
    const plate = createCakeBoardGeometry(1.36);

    const bead = new THREE.SphereGeometry(0.028, 10, 10);
    const plq = new THREE.CylinderGeometry(0.24, 0.25, 0.024, 32);
    plq.scale(1.18, 1, 0.85);
    const plqCap = new THREE.CircleGeometry(0.238, 32);
    plqCap.rotateX(-Math.PI / 2);
    plqCap.scale(1.18, 1, 0.85);

    const petal = new THREE.SphereGeometry(0.028, 10, 10);
    petal.scale(1.15, 0.55, 0.9);
    const cDot = new THREE.SphereGeometry(0.018, 10, 10);

    const hBalloon = createHeartGeometry(36, 22);
    hBalloon.scale(0.09, 0.09, 0.09);
    const mHeart = createHeartGeometry(24, 16);
    mHeart.scale(0.025, 0.025, 0.025);

    const scallops = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return [Math.cos(a) * 0.985, SAGE_CAKE_TOP_Y + 0.014, Math.sin(a) * 0.985] as [
        number,
        number,
        number,
      ];
    });

    const pPearls = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return [Math.cos(a) * 0.24 * 1.18, 0.016, Math.sin(a) * 0.24 * 0.85] as [
        number,
        number,
        number,
      ];
    });

    const sDaisies = [
      { ang: 0.45, y: -0.18 },
      { ang: 1.35, y: -0.06 },
      { ang: 2.35, y: -0.20 },
      { ang: 3.45, y: -0.10 },
      { ang: 4.55, y: -0.18 },
      { ang: 5.55, y: -0.08 },
    ].map((item) => ({
      pos: [Math.cos(item.ang) * 1.022, item.y, Math.sin(item.ang) * 1.022] as [
        number,
        number,
        number,
      ],
      rotY: -item.ang + Math.PI / 2,
    }));

    const sHearts = [0.15, 0.95, 1.85, 2.8, 3.9, 5.05].map((ang, i) => ({
      pos: [Math.cos(ang) * 1.024, i % 2 === 0 ? -0.05 : -0.22, Math.sin(ang) * 1.024] as [
        number,
        number,
        number,
      ],
      rotY: Math.PI / 2 - ang,
    }));

    return {
      cakeBodyGeo: body,
      topDiscGeo: disc,
      plateGeo: plate,
      scallopBeadGeo: bead,
      plaqueGeo: plq,
      plaqueCapGeo: plqCap,
      petalGeo: petal,
      centerDotGeo: cDot,
      heartBalloonGeo: hBalloon,
      miniHeartGeo: mHeart,
      topScallops: scallops,
      plaquePearls: pPearls,
      sideDaisies: sDaisies,
      sideHearts: sHearts,
    };
  }, []);

  const topTex = useMemo(
    () => createSageTopTexture(creamColor, sageColor, recipientName, age),
    [creamColor, sageColor, recipientName, age]
  );
  const sideTex = useMemo(
    () => createSageSideTexture(creamColor, sageColor),
    [creamColor, sageColor]
  );
  const plaqueTex = useMemo(
    () => createPlaqueTexture(sageColor, plaqueText),
    [sageColor, plaqueText]
  );

  useEffect(() => {
    return () => {
      cakeBodyGeo.dispose();
      topDiscGeo.dispose();
      plateGeo.dispose();
      scallopBeadGeo.dispose();
      plaqueGeo.dispose();
      plaqueCapGeo.dispose();
      petalGeo.dispose();
      centerDotGeo.dispose();
      heartBalloonGeo.dispose();
      miniHeartGeo.dispose();
    };
  }, [
    cakeBodyGeo,
    topDiscGeo,
    plateGeo,
    scallopBeadGeo,
    plaqueGeo,
    plaqueCapGeo,
    petalGeo,
    centerDotGeo,
    heartBalloonGeo,
    miniHeartGeo,
  ]);

  useEffect(() => {
    return () => {
      topTex.dispose();
      sideTex.dispose();
      plaqueTex.dispose();
    };
  }, [topTex, sideTex, plaqueTex]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    if (teddyHeadRef.current && !runtime.reducedMotion) {
      teddyHeadRef.current.rotation.z = Math.sin(elapsedSeconds * 1.4) * 0.05;
      teddyHeadRef.current.rotation.x = Math.cos(elapsedSeconds * 1.1) * 0.03;
    }
    if (balloonRef.current && !runtime.reducedMotion) {
      balloonRef.current.rotation.z = Math.sin(elapsedSeconds * 1.7 + 0.8) * 0.06;
    }
  });

  const sageDark = useMemo(() => shadeHex(sageColor, -0.18), [sageColor]);
  const bearSnout = useMemo(() => shadeHex(bearColor, -0.05), [bearColor]);

  return (
    <group>
      {/* Porcelain White Plate */}
      <mesh geometry={plateGeo} position={[0, -0.36, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial color="#faf9f6" roughness={0.2} clearcoat={0.75} />
      </mesh>

      {/* Main Cake Body with Wavy Sage-Green Frosting */}
      <mesh geometry={cakeBodyGeo} position={[0, 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={sideTex} roughness={0.52} />
      </mesh>

      {/* Cake Top with Piped "happy birthday" + Name & Age */}
      <mesh geometry={topDiscGeo} position={[0, SAGE_CAKE_TOP_Y, 0]} receiveShadow>
        <meshStandardMaterial map={topTex} roughness={0.5} />
      </mesh>

      {/* Top Scalloped Sage-Pearl Piping Border */}
      {topScallops.map((pos, idx) => (
        <mesh key={`sc-${idx}`} geometry={scallopBeadGeo} position={pos}>
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? sageColor : creamColor}
            roughness={0.3}
            clearcoat={0.35}
          />
        </mesh>
      ))}

      {/* Front Sage Fondant Plaque ("have a nice day ♡") */}
      <group position={[-0.06, SAGE_CAKE_TOP_Y + 0.012, 0.56]}>
        <mesh geometry={plaqueGeo} castShadow>
          <meshStandardMaterial color={sageColor} roughness={0.45} />
        </mesh>
        <mesh geometry={plaqueCapGeo} position={[0, 0.013, 0]}>
          <meshStandardMaterial map={plaqueTex} roughness={0.45} />
        </mesh>
        {plaquePearls.map((p, idx) => (
          <mesh key={`pp-${idx}`} position={p}>
            <sphereGeometry args={[0.016, 8, 8]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.85} />
          </mesh>
        ))}
      </group>

      {/* Top 3D White Daisies */}
      {TOP_DAISIES.map((d, idx) => (
        <group key={`td-${idx}`} position={d.pos} scale={d.scale}>
          {[0, 1, 2, 3, 4, 5].map((pIdx) => {
            const ang = (pIdx / 6) * Math.PI * 2;
            return (
              <mesh
                key={pIdx}
                geometry={petalGeo}
                position={[Math.cos(ang) * 0.036, 0, Math.sin(ang) * 0.036]}
              >
                <meshStandardMaterial color="#ffffff" roughness={0.32} />
              </mesh>
            );
          })}
          <mesh geometry={centerDotGeo} position={[0, 0.008, 0]}>
            <meshStandardMaterial color="#f2cf5b" roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Side 3D Daisies & Sage Hearts */}
      {sideDaisies.map((sd, idx) => (
        <group
          key={`sd-${idx}`}
          position={sd.pos}
          rotation={[Math.PI / 2, 0, -sd.rotY]}
          scale={0.85}
        >
          {[0, 1, 2, 3, 4].map((pIdx) => {
            const ang = (pIdx / 5) * Math.PI * 2;
            return (
              <mesh
                key={pIdx}
                geometry={petalGeo}
                position={[Math.cos(ang) * 0.03, 0, Math.sin(ang) * 0.03]}
              >
                <meshStandardMaterial color="#ffffff" roughness={0.35} />
              </mesh>
            );
          })}
          <mesh geometry={centerDotGeo} position={[0, 0.008, 0]}>
            <meshStandardMaterial color="#f2cf5b" roughness={0.35} />
          </mesh>
        </group>
      ))}

      {sideHearts.map((sh, idx) => (
        <mesh
          key={`sh-${idx}`}
          geometry={miniHeartGeo}
          position={sh.pos}
          rotation={[0, sh.rotY, 0]}
        >
          <meshStandardMaterial color={sageDark} roughness={0.42} />
        </mesh>
      ))}

      {/* 3D Cute White Teddy Bear Wearing Party Hat & Sage Bow */}
      <group position={[0.38, SAGE_CAKE_TOP_Y, -0.34]} rotation={[0, -0.32, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.13, 0]} scale={[1, 1.08, 0.92]} castShadow>
          <sphereGeometry args={[0.135, 20, 20]} />
          <meshStandardMaterial color={bearColor} roughness={0.62} />
        </mesh>
        {/* Chubby legs */}
        <mesh position={[-0.08, 0.045, 0.105]} rotation={[0.35, 0.35, 0]} scale={[0.9, 0.85, 1.25]} castShadow>
          <sphereGeometry args={[0.056, 14, 14]} />
          <meshStandardMaterial color={bearColor} roughness={0.62} />
        </mesh>
        <mesh position={[0.08, 0.045, 0.105]} rotation={[0.35, -0.35, 0]} scale={[0.9, 0.85, 1.25]} castShadow>
          <sphereGeometry args={[0.056, 14, 14]} />
          <meshStandardMaterial color={bearColor} roughness={0.62} />
        </mesh>
        {/* Chubby arms */}
        <mesh position={[-0.125, 0.155, 0.04]} rotation={[0.25, 0, 0.45]} scale={[0.75, 1.15, 0.75]} castShadow>
          <sphereGeometry args={[0.05, 14, 14]} />
          <meshStandardMaterial color={bearColor} roughness={0.62} />
        </mesh>
        <mesh position={[0.125, 0.155, 0.04]} rotation={[0.25, 0, -0.45]} scale={[0.75, 1.15, 0.75]} castShadow>
          <sphereGeometry args={[0.05, 14, 14]} />
          <meshStandardMaterial color={bearColor} roughness={0.62} />
        </mesh>
        {/* Sage Ribbon Bow */}
        <group position={[0, 0.22, 0.11]}>
          <mesh position={[-0.036, 0, 0]} rotation={[0, 0, 0.35]} scale={[1.35, 0.75, 0.55]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color={sageDark} roughness={0.45} />
          </mesh>
          <mesh position={[0.036, 0, 0]} rotation={[0, 0, -0.35]} scale={[1.35, 0.75, 0.55]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color={sageDark} roughness={0.45} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color={sageColor} roughness={0.45} />
          </mesh>
        </group>

        {/* Teddy Head + Party Hat */}
        <group ref={teddyHeadRef} position={[0, 0.325, 0.01]}>
          <mesh scale={[1.06, 0.96, 0.98]} castShadow>
            <sphereGeometry args={[0.135, 22, 22]} />
            <meshStandardMaterial color={bearColor} roughness={0.62} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.105, 0.105, -0.01]}>
            <sphereGeometry args={[0.046, 14, 14]} />
            <meshStandardMaterial color={bearColor} roughness={0.62} />
          </mesh>
          <mesh position={[0.105, 0.105, -0.01]}>
            <sphereGeometry args={[0.046, 14, 14]} />
            <meshStandardMaterial color={bearColor} roughness={0.62} />
          </mesh>
          {/* Snout muzzle */}
          <mesh position={[0, -0.025, 0.115]} scale={[1.18, 0.86, 0.75]}>
            <sphereGeometry args={[0.048, 14, 14]} />
            <meshStandardMaterial color={bearSnout} roughness={0.55} />
          </mesh>
          {/* Eyes & Nose */}
          <mesh position={[-0.046, 0.018, 0.12]}>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshStandardMaterial color="#231a15" roughness={0.2} />
          </mesh>
          <mesh position={[0.046, 0.018, 0.12]}>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshStandardMaterial color="#231a15" roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.012, 0.155]} scale={[1.25, 0.9, 0.9]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#382820" roughness={0.35} />
          </mesh>
          {/* Pointed Sage Party Hat + Pom-Pom */}
          <group position={[0, 0.16, 0]} rotation={[0.08, 0, -0.1]}>
            <mesh castShadow>
              <coneGeometry args={[0.072, 0.16, 20]} />
              <meshStandardMaterial color={sageDark} roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.088, 0]}>
              <sphereGeometry args={[0.024, 12, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.55} />
            </mesh>
          </group>
        </group>
      </group>

      {/* 3D Sage Heart Balloon Topper beside Teddy */}
      <group ref={balloonRef} position={[0.68, SAGE_CAKE_TOP_Y, -0.28]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.48, 8]} />
          <meshStandardMaterial color="#f5f3ee" roughness={0.35} />
        </mesh>
        <mesh geometry={heartBalloonGeo} position={[0, 0.52, 0]} castShadow>
          <meshPhysicalMaterial
            color={sageColor}
            roughness={0.24}
            clearcoat={0.65}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* Little ribbon bow on stick */}
        <mesh position={[-0.028, 0.34, 0]} rotation={[0, 0, 0.4]} scale={[1.2, 0.65, 0.5]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial color={sageDark} roughness={0.45} />
        </mesh>
        <mesh position={[0.028, 0.34, 0]} rotation={[0, 0, -0.4]} scale={[1.2, 0.65, 0.5]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial color={sageDark} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
};
