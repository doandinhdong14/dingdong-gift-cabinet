import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { easeOutBack, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import {
  createBentoBoxTexture,
  createBentoTopTexture,
  createCakeSliceInteriorTexture,
  shadeHex,
} from '../utils/bentoTextures';

export interface BentoCake3DProps {
  runtime: EffectRuntime;
  cakeBaseColor: string;
  blushCenterColor: string;
  boxColor: string;
  icingColor: string;
  recipientName: string;
  age: number;
  sliceAgeRef: React.MutableRefObject<number>;
  isSlicedRef: React.MutableRefObject<boolean>;
}

export const BENTO_CAKE_TOP_Y = 0.275;

function createRoundedSquareTrayGeo(
  size: number,
  depth: number,
  radius: number
): THREE.ExtrudeGeometry {
  const half = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-half + radius, -half);
  s.lineTo(half - radius, -half);
  s.quadraticCurveTo(half, -half, half, -half + radius);
  s.lineTo(half, half - radius);
  s.quadraticCurveTo(half, half, half - radius, half);
  s.lineTo(-half + radius, half);
  s.quadraticCurveTo(-half, half, -half, half - radius);
  s.lineTo(-half, -half + radius);
  s.quadraticCurveTo(-half, -half, -half + radius, -half);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.038,
    bevelSize: 0.038,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth, gentle ruffled parchment cup hugging the cake inside the bento tray.
 */
function createSmoothParchmentCupGeo(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(1.02, 0.87, 0.42, 96, 6, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = Math.max(0, Math.min(1, (y + 0.21) / 0.42));
    const ang = Math.atan2(z, x);
    const cornerFlare = Math.pow(Math.abs(Math.sin(ang * 2)), 2.0) * v * 0.075;
    const softRuffle = Math.sin(ang * 16) * (0.004 + v * 0.014);
    const curR = Math.hypot(x, z);
    if (curR > 0.001) {
      const nextR = curR + cornerFlare + softRuffle;
      pos.setX(i, (x / curR) * nextR);
      pos.setZ(i, (z / curR) * nextR);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createBentoCakeBodyGeo(radius: number, height: number): THREE.LatheGeometry {
  const halfH = height * 0.5;
  const bevel = 0.05;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfH),
    new THREE.Vector2(radius - bevel, -halfH),
    new THREE.Vector2(radius - bevel * 0.35, -halfH + bevel * 0.25),
    new THREE.Vector2(radius, -halfH + bevel),
    new THREE.Vector2(radius, halfH - bevel),
    new THREE.Vector2(radius - bevel * 0.28, halfH - bevel * 0.22),
    new THREE.Vector2(radius - bevel, halfH),
    new THREE.Vector2(0, halfH),
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

const MINI_DAISIES = [
  { pos: [0.34, BENTO_CAKE_TOP_Y + 0.012, -0.58] as [number, number, number], petal: '#fffcf5', center: '#f2c94c', scale: 1.0 },
  { pos: [0.64, BENTO_CAKE_TOP_Y + 0.012, 0.18] as [number, number, number], petal: '#f7d86c', center: '#fffcf5', scale: 1.05 },
  { pos: [-0.22, BENTO_CAKE_TOP_Y + 0.012, 0.64] as [number, number, number], petal: '#fffcf5', center: '#f2c94c', scale: 1.05 },
  { pos: [-0.62, BENTO_CAKE_TOP_Y + 0.012, 0.08] as [number, number, number], petal: '#f7d86c', center: '#fffcf5', scale: 0.95 },
  { pos: [-0.14, BENTO_CAKE_TOP_Y + 0.012, -0.66] as [number, number, number], petal: '#fffcf5', center: '#a9b882', scale: 0.92 },
];

const MINI_TULIPS = [
  { pos: [-0.56, BENTO_CAKE_TOP_Y + 0.016, -0.26] as [number, number, number], rotY: 0.95, color: '#ea8d94', scale: 0.92 },
  { pos: [0.55, BENTO_CAKE_TOP_Y + 0.016, -0.21] as [number, number, number], rotY: -0.95, color: '#ea8d94', scale: 0.92 },
  { pos: [-0.49, BENTO_CAKE_TOP_Y + 0.016, 0.39] as [number, number, number], rotY: 2.35, color: '#e67d87', scale: 0.96 },
  { pos: [0.36, BENTO_CAKE_TOP_Y + 0.016, 0.50] as [number, number, number], rotY: -2.4, color: '#ed8e97', scale: 1.06 },
];

const SUGAR_DOTS = [
  { pos: [-0.43, BENTO_CAKE_TOP_Y + 0.012, -0.47] as [number, number, number], color: '#f2c94c' },
  { pos: [-0.37, BENTO_CAKE_TOP_Y + 0.012, -0.51] as [number, number, number], color: '#fffcf5' },
  { pos: [0.45, BENTO_CAKE_TOP_Y + 0.012, -0.46] as [number, number, number], color: '#f2c94c' },
  { pos: [0.60, BENTO_CAKE_TOP_Y + 0.012, 0.28] as [number, number, number], color: '#ea8d94' },
  { pos: [-0.60, BENTO_CAKE_TOP_Y + 0.012, 0.20] as [number, number, number], color: '#ea8d94' },
  { pos: [-0.04, BENTO_CAKE_TOP_Y + 0.012, 0.66] as [number, number, number], color: '#f2c94c' },
];

export const BentoCake3D: React.FC<BentoCake3DProps> = ({
  runtime,
  cakeBaseColor,
  blushCenterColor,
  boxColor,
  icingColor,
  recipientName,
  age,
  sliceAgeRef,
  isSlicedRef,
}) => {
  const parchmentRef = useRef<THREE.Mesh>(null);
  const leftHalfRef = useRef<THREE.Group>(null);
  const rightHalfRef = useRef<THREE.Group>(null);
  const leftCapRef = useRef<THREE.Mesh>(null);
  const rightCapRef = useRef<THREE.Mesh>(null);

  const localLeftPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const localRightPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), []);
  const worldLeftPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const worldRightPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), []);

  const {
    trayGeo,
    lidGeo,
    parchmentGeo,
    cakeBodyGeo,
    topDiscGeo,
    petalGeo,
    dotGeo,
    interiorGeo,
  } = useMemo(() => {
    const tray = createRoundedSquareTrayGeo(2.2, 0.22, 0.34);
    const lid = createRoundedSquareTrayGeo(2.16, 0.1, 0.34);
    const parch = createSmoothParchmentCupGeo();
    const body = createBentoCakeBodyGeo(0.84, 0.54);
    const disc = new THREE.CircleGeometry(0.794, 64);
    disc.rotateX(-Math.PI / 2);

    const petal = new THREE.SphereGeometry(0.024, 10, 10);
    petal.scale(1.15, 0.62, 0.92);

    const dot = new THREE.SphereGeometry(0.015, 8, 8);
    const inner = new THREE.PlaneGeometry(1.60, 0.50);

    return {
      trayGeo: tray,
      lidGeo: lid,
      parchmentGeo: parch,
      cakeBodyGeo: body,
      topDiscGeo: disc,
      petalGeo: petal,
      dotGeo: dot,
      interiorGeo: inner,
    };
  }, []);

  const topTex = useMemo(
    () => createBentoTopTexture(cakeBaseColor, blushCenterColor, icingColor, recipientName, age),
    [cakeBaseColor, blushCenterColor, icingColor, recipientName, age]
  );
  const boxTex = useMemo(() => createBentoBoxTexture(boxColor), [boxColor]);
  const interiorTex = useMemo(
    () => createCakeSliceInteriorTexture('#f3cb8c', blushCenterColor, icingColor),
    [blushCenterColor, icingColor]
  );

  useEffect(() => {
    return () => {
      trayGeo.dispose();
      lidGeo.dispose();
      parchmentGeo.dispose();
      cakeBodyGeo.dispose();
      topDiscGeo.dispose();
      petalGeo.dispose();
      dotGeo.dispose();
      interiorGeo.dispose();
    };
  }, [
    trayGeo,
    lidGeo,
    parchmentGeo,
    cakeBodyGeo,
    topDiscGeo,
    petalGeo,
    dotGeo,
    interiorGeo,
  ]);

  useEffect(() => {
    return () => {
      topTex.dispose();
      boxTex.dispose();
      interiorTex.dispose();
    };
  }, [topTex, boxTex, interiorTex]);

  useEffectFrame(runtime, () => {
    const sliced = isSlicedRef.current;
    const ageSec = sliceAgeRef.current;

    if (parchmentRef.current) {
      if (!sliced) {
        parchmentRef.current.scale.set(1, 1, 1);
      } else {
        const p = Math.min(1, ageSec / 0.55);
        const s = 1 + easeOutBack(p) * 0.42;
        parchmentRef.current.scale.set(s, 1, 1.04);
      }
    }

    if (leftHalfRef.current && rightHalfRef.current) {
      if (!sliced) {
        leftHalfRef.current.position.set(0, 0, 0);
        leftHalfRef.current.rotation.set(0, 0, 0);
        rightHalfRef.current.position.set(0, 0, 0);
        rightHalfRef.current.rotation.set(0, 0, 0);
      } else {
        const p = Math.min(1, ageSec / 0.55);
        const sep = easeOutBack(p) * 0.34;
        const hop = Math.sin(Math.min(1, ageSec / 0.45) * Math.PI) * 0.16;
        const lift = Math.min(1, p) * 0.08;
        leftHalfRef.current.position.set(-sep, hop + lift, 0);
        leftHalfRef.current.rotation.set(0, 0, sep * 0.32);

        rightHalfRef.current.position.set(sep, hop + lift, 0);
        rightHalfRef.current.rotation.set(0, 0, -sep * 0.32);
      }

      leftHalfRef.current.updateMatrixWorld(true);
      rightHalfRef.current.updateMatrixWorld(true);
      worldLeftPlane.copy(localLeftPlane).applyMatrix4(leftHalfRef.current.matrixWorld);
      worldRightPlane.copy(localRightPlane).applyMatrix4(rightHalfRef.current.matrixWorld);
    }

    if (leftCapRef.current) leftCapRef.current.visible = sliced;
    if (rightCapRef.current) rightCapRef.current.visible = sliced;
  });

  const stemGreen = '#5d6f44';

  const renderCakeDecorations = (side: 'left' | 'right', clipPlane: THREE.Plane) => (
    <>
      <mesh geometry={cakeBodyGeo} position={[0, 0.0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={cakeBaseColor}
          roughness={0.54}
          clippingPlanes={[clipPlane]}
          clipShadows
        />
      </mesh>

      <mesh geometry={topDiscGeo} position={[0, BENTO_CAKE_TOP_Y, 0]} receiveShadow>
        <meshStandardMaterial map={topTex} roughness={0.5} clippingPlanes={[clipPlane]} />
      </mesh>

      {MINI_DAISIES.filter((d) => (side === 'left' ? d.pos[0] <= 0 : d.pos[0] > 0)).map(
        (d, idx) => (
          <group key={`daisy-${side}-${idx}`} position={d.pos} scale={d.scale}>
            {[0, 1, 2, 3, 4].map((pIdx) => {
              const ang = (pIdx / 5) * Math.PI * 2;
              return (
                <mesh
                  key={pIdx}
                  geometry={petalGeo}
                  position={[Math.cos(ang) * 0.032, 0, Math.sin(ang) * 0.032]}
                >
                  <meshStandardMaterial color={d.petal} roughness={0.35} />
                </mesh>
              );
            })}
            <mesh geometry={dotGeo} position={[0, 0.009, 0]} scale={1.15}>
              <meshStandardMaterial color={d.center} roughness={0.35} />
            </mesh>
          </group>
        )
      )}

      {MINI_TULIPS.filter((t) => (side === 'left' ? t.pos[0] <= 0 : t.pos[0] > 0)).map(
        (t, idx) => (
          <group
            key={`mini-tulip-${side}-${idx}`}
            position={t.pos}
            rotation={[0, t.rotY, 0]}
            scale={t.scale}
          >
            <mesh position={[0, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.008, 0.01, 0.12, 8]} />
              <meshStandardMaterial color={stemGreen} roughness={0.55} />
            </mesh>
            <mesh position={[-0.02, 0, 0.055]} rotation={[Math.PI / 2, 0, 0.5]}>
              <cylinderGeometry args={[0.007, 0.009, 0.08, 6]} />
              <meshStandardMaterial color={stemGreen} roughness={0.55} />
            </mesh>
            <mesh position={[0.02, 0, 0.055]} rotation={[Math.PI / 2, 0, -0.5]}>
              <cylinderGeometry args={[0.007, 0.009, 0.08, 6]} />
              <meshStandardMaterial color={stemGreen} roughness={0.55} />
            </mesh>
            <mesh geometry={petalGeo} position={[-0.018, 0.008, -0.01]} scale={[1.1, 0.85, 1.35]}>
              <meshStandardMaterial color={t.color} roughness={0.34} />
            </mesh>
            <mesh geometry={petalGeo} position={[0.018, 0.008, -0.01]} scale={[1.1, 0.85, 1.35]}>
              <meshStandardMaterial color={t.color} roughness={0.34} />
            </mesh>
            <mesh geometry={petalGeo} position={[0, 0.012, -0.018]} scale={[0.95, 0.9, 1.4]}>
              <meshStandardMaterial color={shadeHex(t.color, 0.15)} roughness={0.34} />
            </mesh>
          </group>
        )
      )}

      {SUGAR_DOTS.filter((sd) => (side === 'left' ? sd.pos[0] <= 0 : sd.pos[0] > 0)).map(
        (sd, idx) => (
          <mesh key={`dot-${side}-${idx}`} geometry={dotGeo} position={sd.pos}>
            <meshStandardMaterial color={sd.color} roughness={0.3} />
          </mesh>
        )
      )}
    </>
  );

  return (
    <group>
      {/* Eco Bento Clamshell Lower Tray */}
      <mesh geometry={trayGeo} position={[0, -0.34, 0]} receiveShadow castShadow>
        <meshStandardMaterial map={boxTex} roughness={0.82} metalness={0.02} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.98, 1.98]} />
        <meshStandardMaterial color={shadeHex(boxColor, -0.08)} roughness={0.88} />
      </mesh>

      {/* Hinged Open Upper Bento Lid tilted back neatly behind cake */}
      <group position={[0, -0.05, -1.16]} rotation={[0.78, 0, 0]}>
        <mesh geometry={lidGeo} position={[0, 0, -1.08]} castShadow receiveShadow>
          <meshStandardMaterial map={boxTex} roughness={0.82} metalness={0.02} />
        </mesh>
      </group>

      {/* Smooth Ruffled White Parchment Liner Cup */}
      <mesh ref={parchmentRef} geometry={parchmentGeo} position={[0, -0.04, 0]} receiveShadow>
        <meshStandardMaterial color="#fbf9f4" roughness={0.72} side={THREE.DoubleSide} />
      </mesh>

      {/* Left Cake Half (x <= 0) */}
      <group ref={leftHalfRef}>
        {renderCakeDecorations('left', worldLeftPlane)}
        <mesh
          ref={leftCapRef}
          geometry={interiorGeo}
          position={[0.001, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          visible={false}
        >
          <meshStandardMaterial map={interiorTex} roughness={0.62} />
        </mesh>
      </group>

      {/* Right Cake Half (x >= 0) */}
      <group ref={rightHalfRef}>
        {renderCakeDecorations('right', worldRightPlane)}
        <mesh
          ref={rightCapRef}
          geometry={interiorGeo}
          position={[-0.001, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          visible={false}
        >
          <meshStandardMaterial map={interiorTex} roughness={0.62} />
        </mesh>
      </group>
    </group>
  );
};
