import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createHeartGeometry } from '../../../shared/motionAndShaders';
import { createSeededRandom, easeOutBack, useEffectFrame, type EffectRuntime } from '../../../runtime';
import {
  createButtercreamSideTexture,
  createCakeSliceInteriorTexture,
  createTulipCakeTopTexture,
  shadeHex,
} from '../utils/tulipTextures';

export interface TulipCake3DProps {
  runtime: EffectRuntime;
  cakePrimaryColor: string;
  tulipColor: string;
  leafColor: string;
  icingColor: string;
  recipientName: string;
  age: number;
  cakeInscription: string;
  sliceAgeRef: React.MutableRefObject<number>;
  isSlicedRef: React.MutableRefObject<boolean>;
}

interface TulipSpec {
  id: number;
  headPos: [number, number, number];
  stemStart: [number, number, number];
  stemMid: [number, number, number];
  scale: number;
  yaw: number;
  pitch: number;
  color: string;
}

interface LeafSpec {
  id: number;
  pos: [number, number, number];
  rotY: number;
  rotZ: number;
  scaleX: number;
  scaleZ: number;
  color: string;
}

interface PearlSpec {
  id: number;
  pos: [number, number, number];
  scale: number;
}

interface SideHeartSpec {
  id: number;
  pos: [number, number, number];
  rotY: number;
  scale: number;
}

function createBeveledCakeBody(radius: number, height: number, bevel = 0.035): THREE.LatheGeometry {
  const halfH = height * 0.5;
  const rInner = radius - bevel;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfH),
    new THREE.Vector2(rInner, -halfH),
    new THREE.Vector2(radius - bevel * 0.25, -halfH + bevel * 0.25),
    new THREE.Vector2(radius, -halfH + bevel),
    new THREE.Vector2(radius, halfH - bevel),
    new THREE.Vector2(radius - bevel * 0.25, halfH - bevel * 0.25),
    new THREE.Vector2(rInner, halfH),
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

function createCuppedPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.068, 14, 12, 0, Math.PI * 0.85, 0, Math.PI * 0.92);
  geo.scale(0.92, 1.38, 0.58);
  geo.computeVertexNormals();
  return geo;
}

function createLeafBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.045, 0.14, 0.036, 0.34, 0, 0.48);
  shape.bezierCurveTo(-0.036, 0.34, -0.045, 0.14, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export const CAKE_TOP_Y = 0.382;
export const CAKE_PLATE_Y = -0.36;

export const TulipCake3D: React.FC<TulipCake3DProps> = ({
  runtime,
  cakePrimaryColor,
  tulipColor,
  leafColor,
  icingColor,
  recipientName,
  age,
  cakeInscription,
  sliceAgeRef,
  isSlicedRef,
}) => {
  const leftHalfRef = useRef<THREE.Group>(null);
  const rightHalfRef = useRef<THREE.Group>(null);
  const leftCapRef = useRef<THREE.Mesh>(null);
  const rightCapRef = useRef<THREE.Mesh>(null);

  const localLeftPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const localRightPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), []);
  const worldLeftPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const worldRightPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), []);

  const {
    cakeBodyGeo,
    topDiscGeo,
    plateGeo,
    petalGeo,
    leafGeo,
    pearlGeo,
    heartGeo,
    interiorGeo,
    tulips,
    stemGeometries,
    leaves,
    pearls,
    sideHearts,
  } = useMemo(() => {
    const body = createBeveledCakeBody(1.04, 0.72, 0.032);
    const disc = new THREE.CircleGeometry(1.008, 64);
    disc.rotateX(-Math.PI / 2);

    const plate = createCakeBoardGeometry(1.36);
    const petal = createCuppedPetalGeometry();
    const leaf = createLeafBladeGeometry();
    const pearl = new THREE.SphereGeometry(0.02, 10, 10);
    const heart = createHeartGeometry(24, 16);
    heart.scale(0.024, 0.024, 0.024);
    const inner = new THREE.PlaneGeometry(1.98, 0.67);

    const tulipShades = [
      shadeHex(tulipColor, 0.16),
      tulipColor,
      shadeHex(tulipColor, -0.1),
      shadeHex(tulipColor, 0.24),
    ];

    const tulipSpecs: TulipSpec[] = [
      { id: 0, headPos: [-0.74, 0.425, 0.02], stemStart: [-0.52, 0.39, 0.68], stemMid: [-0.66, 0.40, 0.36], scale: 0.92, yaw: 0.32, pitch: 0.18, color: tulipShades[1] },
      { id: 1, headPos: [-0.54, 0.432, -0.14], stemStart: [-0.38, 0.39, 0.72], stemMid: [-0.49, 0.40, 0.28], scale: 0.96, yaw: 0.22, pitch: 0.16, color: tulipShades[3] },
      { id: 2, headPos: [-0.33, 0.425, 0.10], stemStart: [-0.22, 0.39, 0.76], stemMid: [-0.29, 0.40, 0.44], scale: 0.88, yaw: 0.15, pitch: 0.2, color: tulipShades[0] },
      { id: 3, headPos: [-0.58, 0.428, 0.25], stemStart: [-0.46, 0.39, 0.70], stemMid: [-0.54, 0.40, 0.48], scale: 0.95, yaw: 0.28, pitch: 0.22, color: tulipShades[2] },
      { id: 4, headPos: [-0.14, 0.43, 0.28], stemStart: [-0.08, 0.39, 0.78], stemMid: [-0.12, 0.40, 0.54], scale: 0.9, yaw: 0.08, pitch: 0.18, color: tulipShades[3] },
      { id: 5, headPos: [0.06, 0.434, 0.08], stemStart: [0.02, 0.39, 0.80], stemMid: [0.05, 0.40, 0.42], scale: 0.95, yaw: -0.04, pitch: 0.16, color: tulipShades[1] },
      { id: 6, headPos: [0.30, 0.428, 0.16], stemStart: [0.18, 0.39, 0.76], stemMid: [0.25, 0.40, 0.46], scale: 0.9, yaw: -0.18, pitch: 0.18, color: tulipShades[2] },
      { id: 7, headPos: [0.54, 0.434, 0.0], stemStart: [0.34, 0.39, 0.72], stemMid: [0.46, 0.40, 0.35], scale: 0.98, yaw: -0.25, pitch: 0.16, color: tulipShades[0] },
      { id: 8, headPos: [0.76, 0.426, 0.20], stemStart: [0.48, 0.39, 0.64], stemMid: [0.64, 0.40, 0.42], scale: 0.92, yaw: -0.36, pitch: 0.2, color: tulipShades[1] },
    ];

    const stems = tulipSpecs.map((t) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...t.stemStart),
        new THREE.Vector3(...t.stemMid),
        new THREE.Vector3(t.headPos[0], t.headPos[1] - 0.03, t.headPos[2] + 0.04),
      ]);
      return new THREE.TubeGeometry(curve, 16, 0.012, 8, false);
    });

    const leafShades = [leafColor, shadeHex(leafColor, -0.15), shadeHex(leafColor, 0.14)];
    const leafSpecs: LeafSpec[] = [
      { id: 0, pos: [-0.66, 0.39, 0.44], rotY: 2.52, rotZ: 0.04, scaleX: 0.9, scaleZ: 0.78, color: leafShades[1] },
      { id: 1, pos: [-0.52, 0.394, 0.58], rotY: 2.75, rotZ: -0.02, scaleX: 0.98, scaleZ: 0.85, color: leafShades[0] },
      { id: 2, pos: [-0.36, 0.392, 0.66], rotY: 2.9, rotZ: 0.03, scaleX: 0.9, scaleZ: 0.8, color: leafShades[2] },
      { id: 3, pos: [-0.20, 0.396, 0.72], rotY: 3.04, rotZ: 0, scaleX: 0.95, scaleZ: 0.85, color: leafShades[0] },
      { id: 4, pos: [-0.05, 0.392, 0.74], rotY: 3.18, rotZ: 0.02, scaleX: 0.92, scaleZ: 0.8, color: leafShades[1] },
      { id: 5, pos: [0.10, 0.396, 0.73], rotY: -2.95, rotZ: -0.02, scaleX: 0.96, scaleZ: 0.85, color: leafShades[2] },
      { id: 6, pos: [0.25, 0.394, 0.68], rotY: -2.75, rotZ: 0.02, scaleX: 0.92, scaleZ: 0.82, color: leafShades[0] },
      { id: 7, pos: [0.40, 0.395, 0.60], rotY: -2.56, rotZ: -0.03, scaleX: 0.98, scaleZ: 0.82, color: leafShades[1] },
      { id: 8, pos: [0.54, 0.392, 0.48], rotY: -2.38, rotZ: 0.02, scaleX: 0.88, scaleZ: 0.74, color: leafShades[0] },
      { id: 9, pos: [0.64, 0.39, 0.34], rotY: -2.18, rotZ: 0, scaleX: 0.85, scaleZ: 0.68, color: leafShades[2] },
      { id: 10, pos: [-0.14, 0.402, 0.58], rotY: 2.86, rotZ: 0, scaleX: 0.82, scaleZ: 0.75, color: leafShades[2] },
      { id: 11, pos: [0.16, 0.402, 0.58], rotY: -2.8, rotZ: 0, scaleX: 0.82, scaleZ: 0.75, color: leafShades[1] },
    ];

    const rand = createSeededRandom(6060);
    const pearlSpecs: PearlSpec[] = [];
    for (let i = 0; i < 18; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 0.25 + rand() * 0.68;
      const px = Math.cos(ang) * rad;
      const pz = Math.sin(ang) * rad;
      if (pz < -0.1 && Math.abs(px) < 0.55) continue;
      pearlSpecs.push({
        id: pearlSpecs.length,
        pos: [px, CAKE_TOP_Y + 0.012, pz],
        scale: 0.65 + rand() * 0.5,
      });
    }
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.2;
      const py = -0.25 + rand() * 0.52;
      pearlSpecs.push({
        id: pearlSpecs.length,
        pos: [Math.cos(ang) * 1.042, py, Math.sin(ang) * 1.042],
        scale: 0.6 + rand() * 0.45,
      });
    }

    const heartSpecs: SideHeartSpec[] = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + 0.18;
      const py = i % 2 === 0 ? -0.14 : 0.1;
      heartSpecs.push({
        id: i,
        pos: [Math.cos(ang) * 1.044, py, Math.sin(ang) * 1.044],
        rotY: Math.PI / 2 - ang,
        scale: 0.9 + (i % 3) * 0.12,
      });
    }

    return {
      cakeBodyGeo: body,
      topDiscGeo: disc,
      plateGeo: plate,
      petalGeo: petal,
      leafGeo: leaf,
      pearlGeo: pearl,
      heartGeo: heart,
      interiorGeo: inner,
      tulips: tulipSpecs,
      stemGeometries: stems,
      leaves: leafSpecs,
      pearls: pearlSpecs,
      sideHearts: heartSpecs,
    };
  }, [tulipColor, leafColor]);

  const topTex = useMemo(
    () =>
      createTulipCakeTopTexture(
        cakePrimaryColor,
        icingColor,
        recipientName,
        age,
        cakeInscription
      ),
    [cakePrimaryColor, icingColor, recipientName, age, cakeInscription]
  );

  const sideTex = useMemo(
    () => createButtercreamSideTexture(cakePrimaryColor),
    [cakePrimaryColor]
  );

  const interiorTex = useMemo(
    () => createCakeSliceInteriorTexture('#f5ce93', tulipColor, icingColor),
    [tulipColor, icingColor]
  );

  useEffect(() => {
    return () => {
      cakeBodyGeo.dispose();
      topDiscGeo.dispose();
      plateGeo.dispose();
      petalGeo.dispose();
      leafGeo.dispose();
      pearlGeo.dispose();
      heartGeo.dispose();
      interiorGeo.dispose();
      stemGeometries.forEach((g) => g.dispose());
    };
  }, [
    cakeBodyGeo,
    topDiscGeo,
    plateGeo,
    petalGeo,
    leafGeo,
    pearlGeo,
    heartGeo,
    interiorGeo,
    stemGeometries,
  ]);

  useEffect(() => {
    return () => {
      topTex.dispose();
      sideTex.dispose();
      interiorTex.dispose();
    };
  }, [topTex, sideTex, interiorTex]);

  useEffectFrame(runtime, () => {
    const sliced = isSlicedRef.current;
    const ageSec = sliceAgeRef.current;

    if (leftHalfRef.current && rightHalfRef.current) {
      if (!sliced) {
        leftHalfRef.current.position.set(0, 0, 0);
        leftHalfRef.current.rotation.set(0, 0, 0);
        rightHalfRef.current.position.set(0, 0, 0);
        rightHalfRef.current.rotation.set(0, 0, 0);
      } else {
        const p = Math.min(1, ageSec / 0.55);
        const sep = easeOutBack(p) * 0.42;
        const hop = Math.sin(Math.min(1, ageSec / 0.45) * Math.PI) * 0.16;
        const lift = Math.min(1, p) * 0.08;

        leftHalfRef.current.position.set(-sep, hop + lift, 0);
        leftHalfRef.current.rotation.set(0, 0, sep * 0.28);

        rightHalfRef.current.position.set(sep, hop + lift, 0);
        rightHalfRef.current.rotation.set(0, 0, -sep * 0.28);
      }

      leftHalfRef.current.updateMatrixWorld(true);
      rightHalfRef.current.updateMatrixWorld(true);
      worldLeftPlane.copy(localLeftPlane).applyMatrix4(leftHalfRef.current.matrixWorld);
      worldRightPlane.copy(localRightPlane).applyMatrix4(rightHalfRef.current.matrixWorld);
    }

    if (leftCapRef.current) leftCapRef.current.visible = sliced;
    if (rightCapRef.current) rightCapRef.current.visible = sliced;
  });

  const heartColor = useMemo(() => shadeHex(tulipColor, -0.05), [tulipColor]);

  const renderHalfContents = (side: 'left' | 'right', clipPlane: THREE.Plane) => (
    <>
      <mesh geometry={cakeBodyGeo} position={[0, 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={sideTex}
          roughness={0.56}
          metalness={0.02}
          clippingPlanes={[clipPlane]}
          clipShadows
        />
      </mesh>

      <mesh geometry={topDiscGeo} position={[0, CAKE_TOP_Y, 0]} receiveShadow>
        <meshStandardMaterial
          map={topTex}
          roughness={0.52}
          metalness={0.02}
          clippingPlanes={[clipPlane]}
        />
      </mesh>

      {leaves
        .filter((lf) => (side === 'left' ? lf.pos[0] <= 0 : lf.pos[0] > 0))
        .map((lf) => (
          <mesh
            key={`leaf-${side}-${lf.id}`}
            geometry={leafGeo}
            position={lf.pos}
            rotation={[0, lf.rotY, lf.rotZ]}
            scale={[lf.scaleX, 1, lf.scaleZ]}
            castShadow
          >
            <meshStandardMaterial color={lf.color} roughness={0.48} metalness={0.02} />
          </mesh>
        ))}

      {tulips.map((t, idx) => {
        const belongsHere = side === 'left' ? t.headPos[0] <= 0 : t.headPos[0] > 0;
        if (!belongsHere) return null;
        return (
          <group key={`tulip-${side}-${t.id}`}>
            <mesh geometry={stemGeometries[idx]} castShadow>
              <meshStandardMaterial color={leafColor} roughness={0.52} clippingPlanes={[clipPlane]} />
            </mesh>
            <group
              position={t.headPos}
              rotation={[t.pitch, t.yaw, 0]}
              scale={[t.scale, t.scale, t.scale]}
            >
              {[-0.48, 0, 0.48].map((ang, pIdx) => (
                <mesh
                  key={`po-${pIdx}`}
                  geometry={petalGeo}
                  position={[Math.sin(ang) * 0.035, 0.015, Math.cos(ang) * 0.022]}
                  rotation={[-0.25, ang, -ang * 0.25]}
                  castShadow
                >
                  <meshPhysicalMaterial
                    color={pIdx === 1 ? shadeHex(t.color, 0.14) : t.color}
                    roughness={0.38}
                    clearcoat={0.22}
                  />
                </mesh>
              ))}
              {[-0.2, 0.2].map((ang, pIdx) => (
                <mesh
                  key={`pi-${pIdx}`}
                  geometry={petalGeo}
                  position={[Math.sin(ang) * 0.016, 0.028, -0.008]}
                  rotation={[-0.12, ang + 0.15, 0]}
                  scale={[0.84, 0.92, 0.84]}
                >
                  <meshPhysicalMaterial
                    color={shadeHex(t.color, 0.2)}
                    roughness={0.36}
                    clearcoat={0.25}
                  />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}

      {pearls
        .filter((p) => (side === 'left' ? p.pos[0] <= 0 : p.pos[0] > 0))
        .map((p) => (
          <mesh key={`pearl-${side}-${p.id}`} geometry={pearlGeo} position={p.pos} scale={p.scale}>
            <meshPhysicalMaterial
              color={icingColor}
              roughness={0.14}
              metalness={0.08}
              clearcoat={0.95}
            />
          </mesh>
        ))}

      {sideHearts
        .filter((h) => (side === 'left' ? h.pos[0] <= 0 : h.pos[0] > 0))
        .map((h) => (
          <mesh
            key={`heart-${side}-${h.id}`}
            geometry={heartGeo}
            position={h.pos}
            rotation={[0, h.rotY, 0]}
            scale={h.scale}
          >
            <meshPhysicalMaterial color={heartColor} roughness={0.35} clearcoat={0.3} />
          </mesh>
        ))}
    </>
  );

  return (
    <group>
      {/* Porcelain plate */}
      <mesh geometry={plateGeo} position={[0, CAKE_PLATE_Y, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial
          color="#faf8f6"
          roughness={0.22}
          metalness={0.04}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Left Cake Half (x <= 0) */}
      <group ref={leftHalfRef}>
        {renderHalfContents('left', worldLeftPlane)}
        <mesh
          ref={leftCapRef}
          geometry={interiorGeo}
          position={[0.001, 0.02, 0]}
          rotation={[0, Math.PI / 2, 0]}
          visible={false}
        >
          <meshStandardMaterial map={interiorTex} roughness={0.62} />
        </mesh>
      </group>

      {/* Right Cake Half (x >= 0) */}
      <group ref={rightHalfRef}>
        {renderHalfContents('right', worldRightPlane)}
        <mesh
          ref={rightCapRef}
          geometry={interiorGeo}
          position={[-0.001, 0.02, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          visible={false}
        >
          <meshStandardMaterial map={interiorTex} roughness={0.62} />
        </mesh>
      </group>
    </group>
  );
};
