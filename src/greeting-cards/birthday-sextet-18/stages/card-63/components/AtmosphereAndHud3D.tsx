import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Hud, OrthographicCamera } from '@react-three/drei';
import { createStar3DGeometry } from '../../../shared/motionAndShaders';
import { createSeededRandom, easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../runtime';
import {
  createExtinguishedCardTexture,
  createHeaderTextTexture,
  createPillButtonTexture,
  createRadialGlowTexture,
} from '../utils/universeTextures';

export interface AtmosphereAndHud3DProps {
  runtime: EffectRuntime;
  showBunting: boolean;
  showSparkles: boolean;
  showCosmicOrbits: boolean;
  burstOnExtinguish: boolean;
  showLanguageToggle: boolean;
  lang: 'vi' | 'en';
  mainTitle: string;
  subTitle: string;
  extinguishedText: string;
  recipientName: string;
  age: number;
  textColor: string;
  goldAccentColor: string;
  skyBlueColor: string;
  planetColor: string;
  phaseRef: React.MutableRefObject<'lighting' | 'lit' | 'holding' | 'extinguished'>;
  holdProgressRef: React.MutableRefObject<number>;
  litAmountRef: React.MutableRefObject<number>;
  smokeAgeRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  suppressHoldRef: React.MutableRefObject<boolean>;
  onToggleLanguage: () => void;
  onRelight: () => void;
}

const COSMIC_PENNANTS = ['#a8d0e2', '#f0cc75', '#8f7eb5', '#f1efe9', '#70a9cc', '#d4b4f0'];

export const AtmosphereAndHud3D: React.FC<AtmosphereAndHud3DProps> = ({
  runtime,
  showBunting,
  showSparkles,
  showCosmicOrbits,
  burstOnExtinguish,
  showLanguageToggle,
  lang,
  mainTitle,
  subTitle,
  extinguishedText,
  recipientName,
  age,
  textColor,
  goldAccentColor,
  skyBlueColor,
  planetColor,
  phaseRef,
  holdProgressRef,
  litAmountRef,
  smokeAgeRef,
  burstAgeRef,
  suppressHoldRef,
  onToggleLanguage,
  onRelight,
}) => {
  const { camera, gl, size } = useThree();
  const [hoverLang, setHoverLang] = useState(false);
  const [hoverRelight, setHoverRelight] = useState(false);
  const [isHoldingUi, setIsHoldingUi] = useState(false);
  const [isExtinguishedUi, setIsExtinguishedUi] = useState(false);
  const [showExtinguishedPanel, setShowExtinguishedPanel] = useState(false);
  const [holdBucket, setHoldBucket] = useState(0);

  const buntingGroupRef = useRef<THREE.Group>(null);
  const pennantRefs = useRef<Array<THREE.Mesh | null>>([]);
  const headerRef = useRef<THREE.Mesh>(null);
  const bottomBarRef = useRef<THREE.Group>(null);
  const extinguishedGroupRef = useRef<THREE.Group>(null);
  const sparklePointsRef = useRef<THREE.Points>(null);
  const orbitsGroupRef = useRef<THREE.Group>(null);
  const burstMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (hoverLang || hoverRelight) {
      gl.domElement.style.cursor = 'pointer';
    }
  }, [hoverLang, hoverRelight, gl.domElement]);

  const starCount = runtime.quality === 'low' ? 45 : 95;
  const burstCount = runtime.quality === 'low' ? 30 : 60;

  const {
    sparkleGeo,
    sparkleTex,
    sparkleSeeds,
    orbitSaturnGeo,
    orbitRingGeo,
    orbitStarGeo,
    orbitPlanets,
    burstGeo,
    burstSeeds,
    pennantGeo,
    buntingRopeGeo,
    pennantSpecs,
  } = useMemo(() => {
    const rand = createSeededRandom(6304);

    const sPos = new Float32Array(starCount * 3);
    const sSeeds: Array<{ y: number; phase: number; speed: number }> = [];
    for (let i = 0; i < starCount; i++) {
      const x = (rand() - 0.5) * 7.2;
      const y = -0.9 + rand() * 3.8;
      const z = (rand() - 0.5) * 5.0;
      sPos[i * 3] = x;
      sPos[i * 3 + 1] = y;
      sPos[i * 3 + 2] = z;
      sSeeds.push({ y, phase: rand() * Math.PI * 2, speed: 0.7 + rand() * 1.1 });
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sTex = createRadialGlowTexture('rgba(220, 240, 255, 0.95)');

    const oSat = new THREE.SphereGeometry(0.085, 16, 16);
    const oRing = new THREE.TorusGeometry(0.145, 0.015, 8, 28);
    oRing.rotateX(Math.PI / 2);
    const oStar = createStar3DGeometry();
    oStar.scale(0.12, 0.12, 0.12);

    const oSpecs = [
      { radius: 1.95, angle: 0.4, y: 0.55, kind: 'saturn' as const },
      { radius: 2.15, angle: 2.3, y: 0.95, kind: 'saturn' as const },
      { radius: 1.88, angle: 4.4, y: 0.35, kind: 'saturn' as const },
      { radius: 1.78, angle: 1.3, y: 0.78, kind: 'star' as const },
      { radius: 2.05, angle: 3.3, y: 0.25, kind: 'star' as const },
      { radius: 1.92, angle: 5.5, y: 0.88, kind: 'star' as const },
    ];

    const bGeo = createStar3DGeometry();
    bGeo.scale(0.085, 0.085, 0.085);
    const bSeeds = Array.from({ length: burstCount }, (_, i) => {
      const ang = rand() * Math.PI * 2;
      const spd = 0.9 + rand() * 1.75;
      return {
        vx: Math.cos(ang) * spd,
        vy: 1.3 + rand() * 1.9,
        vz: Math.sin(ang) * spd,
        rotSpd: (rand() - 0.5) * 9,
        color: i % 3 === 0 ? goldAccentColor : i % 3 === 1 ? skyBlueColor : '#e5d4ff',
      };
    });

    const tShape = new THREE.Shape();
    tShape.moveTo(-0.1, 0);
    tShape.lineTo(0.1, 0);
    tShape.lineTo(0, -0.22);
    tShape.closePath();
    const penGeo = new THREE.ShapeGeometry(tShape);

    const ropePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = -2.4 + t * 4.8;
      const sag = Math.sin(t * Math.PI) * -0.36;
      ropePts.push(new THREE.Vector3(x, 2.15 + sag, -1.5));
    }
    const ropeCurve = new THREE.CatmullRomCurve3(ropePts);
    const ropeGeo = new THREE.TubeGeometry(ropeCurve, 32, 0.008, 6, false);

    const penSpecs = Array.from({ length: 13 }, (_, idx) => {
      const t = (idx + 0.5) / 13;
      const pt = ropeCurve.getPoint(t);
      const tangent = ropeCurve.getTangent(t);
      const slopeZ = Math.atan2(tangent.y, tangent.x);
      return {
        pos: [pt.x, pt.y, pt.z] as [number, number, number],
        slopeZ,
        color: COSMIC_PENNANTS[idx % COSMIC_PENNANTS.length],
        phase: idx * 0.55,
      };
    });

    return {
      sparkleGeo: sGeo,
      sparkleTex: sTex,
      sparkleSeeds: sSeeds,
      orbitSaturnGeo: oSat,
      orbitRingGeo: oRing,
      orbitStarGeo: oStar,
      orbitPlanets: oSpecs,
      burstGeo: bGeo,
      burstSeeds: bSeeds,
      pennantGeo: penGeo,
      buntingRopeGeo: ropeGeo,
      pennantSpecs: penSpecs,
    };
  }, [starCount, burstCount, goldAccentColor, skyBlueColor]);

  useEffect(() => {
    if (burstMeshRef.current) {
      const col = new THREE.Color();
      burstSeeds.forEach((b, i) => {
        col.set(b.color);
        burstMeshRef.current!.setColorAt(i, col);
      });
      if (burstMeshRef.current.instanceColor) {
        burstMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [burstSeeds]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
      sparkleTex.dispose();
      orbitSaturnGeo.dispose();
      orbitRingGeo.dispose();
      orbitStarGeo.dispose();
      burstGeo.dispose();
      pennantGeo.dispose();
      buntingRopeGeo.dispose();
    };
  }, [
    sparkleGeo,
    sparkleTex,
    orbitSaturnGeo,
    orbitRingGeo,
    orbitStarGeo,
    burstGeo,
    pennantGeo,
    buntingRopeGeo,
  ]);

  const headerTex = useMemo(
    () => createHeaderTextTexture(mainTitle, subTitle, textColor, goldAccentColor),
    [mainTitle, subTitle, textColor, goldAccentColor]
  );

  const holdLabel =
    lang === 'vi'
      ? isHoldingUi
        ? 'Giữ tiếp... sắp tắt rồi ✨'
        : 'Giữ màn hình để thổi nến 🕯️'
      : isHoldingUi
      ? 'Keep holding... almost out ✨'
      : 'Hold anywhere to blow out 🕯️';

  const holdBtnTex = useMemo(
    () =>
      createPillButtonTexture(
        holdLabel,
        goldAccentColor,
        textColor,
        isHoldingUi,
        holdBucket / 20
      ),
    [holdLabel, goldAccentColor, textColor, isHoldingUi, holdBucket]
  );

  const langBtnTex = useMemo(
    () =>
      createPillButtonTexture(
        lang === 'vi' ? '🌐 VN' : '🌐 EN',
        goldAccentColor,
        textColor,
        hoverLang,
        0,
        288
      ),
    [lang, goldAccentColor, textColor, hoverLang]
  );

  const extinguishedCardTex = useMemo(
    () =>
      createExtinguishedCardTexture(
        extinguishedText,
        recipientName,
        age,
        goldAccentColor,
        textColor
      ),
    [extinguishedText, recipientName, age, goldAccentColor, textColor]
  );

  const relightBtnTex = useMemo(
    () =>
      createPillButtonTexture(
        lang === 'vi' ? '↻ Thắp lại nến' : '↻ Relight candle',
        goldAccentColor,
        textColor,
        hoverRelight,
        0
      ),
    [lang, goldAccentColor, textColor, hoverRelight]
  );

  useEffect(() => {
    return () => {
      headerTex.dispose();
      holdBtnTex.dispose();
      langBtnTex.dispose();
      extinguishedCardTex.dispose();
      relightBtnTex.dispose();
    };
  }, [headerTex, holdBtnTex, langBtnTex, extinguishedCardTex, relightBtnTex]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const W = size.width;
  const H = size.height;
  const headerW = Math.min(W * 0.92, 700);
  const headerH = headerW * (380 / 1600);
  const headerY = H / 2 - headerH / 2 - Math.max(26, H * 0.065);

  const pillW = Math.min(340, W * 0.56);
  const pillH = pillW * 0.2;
  const langW = Math.min(112, W * 0.22);
  const langH = langW * 0.5;
  const bottomY = -H / 2 + Math.max(96, H * 0.135);

  const extCardW = Math.min(W * 0.92, 660);
  const extCardH = extCardW * (520 / 1400);
  const relightW = Math.min(310, W * 0.56);
  const relightH = relightW * 0.2;
  const extBgRef = useRef<THREE.Mesh>(null);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    const phase = phaseRef.current;
    const holdP = holdProgressRef.current;
    const lit = litAmountRef.current;
    const smokeAge = smokeAgeRef.current;
    const burstAge = burstAgeRef.current;
    const isExtinguished = phase === 'extinguished';

    const holdingNow = phase === 'holding';
    if (holdingNow !== isHoldingUi) setIsHoldingUi(holdingNow);
    if (isExtinguished !== isExtinguishedUi) setIsExtinguishedUi(isExtinguished);

    const nextBucket = Math.round(holdP * 20);
    if (nextBucket !== holdBucket) setHoldBucket(nextBucket);

    const revealNow = isExtinguished && smokeAge >= 0.52;
    if (revealNow !== showExtinguishedPanel) setShowExtinguishedPanel(revealNow);

    const dimFactor = isExtinguished
      ? 0
      : Math.max(0.05, (0.72 + lit * 0.28) * (1 - holdP * 0.9));

    const yaw = Math.atan2(camera.position.x, camera.position.z);

    if (buntingGroupRef.current) {
      buntingGroupRef.current.visible = showBunting && !isExtinguished;
      buntingGroupRef.current.rotation.y = yaw;
      pennantRefs.current.forEach((m, idx) => {
        if (!m) return;
        const spec = pennantSpecs[idx];
        const sway = runtime.reducedMotion
          ? 0
          : Math.sin(elapsedSeconds * 1.5 + spec.phase) * 0.08;
        m.rotation.set(sway, 0, spec.slopeZ);
        (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * dimFactor;
      });
    }

    if (sparklePointsRef.current) {
      sparklePointsRef.current.visible = showSparkles && !isExtinguished;
      const posAttr = sparklePointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < sparkleSeeds.length; i++) {
        const s = sparkleSeeds[i];
        arr[i * 3 + 1] =
          s.y + (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * s.speed + s.phase) * 0.16);
      }
      posAttr.needsUpdate = true;
      (sparklePointsRef.current.material as THREE.PointsMaterial).opacity = 0.85 * dimFactor;
    }

    if (orbitsGroupRef.current) {
      orbitsGroupRef.current.visible = showCosmicOrbits && !isExtinguished;
      if (!runtime.reducedMotion) {
        orbitsGroupRef.current.rotation.y = elapsedSeconds * 0.22;
      }
    }

    if (burstMeshRef.current) {
      const showBurst = burstOnExtinguish && isExtinguished && burstAge >= 0 && burstAge < 2.6;
      burstMeshRef.current.visible = showBurst;
      if (showBurst) {
        burstSeeds.forEach((b, i) => {
          const t = burstAge;
          dummy.position.set(
            b.vx * t * 0.85,
            0.55 + b.vy * t - 0.95 * t * t,
            b.vz * t * 0.85
          );
          dummy.rotation.set(t * b.rotSpd, t * b.rotSpd * 0.7, 0);
          dummy.scale.setScalar(Math.max(0.001, 1 - t / 2.6) * 1.2);
          dummy.updateMatrix();
          burstMeshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        burstMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (headerRef.current) {
      headerRef.current.visible = !isExtinguished;
      const floatY = runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 1.2) * 3;
      headerRef.current.position.set(0, headerY + floatY, 0);
      (headerRef.current.material as THREE.MeshBasicMaterial).opacity = dimFactor;
    }

    if (bottomBarRef.current) {
      bottomBarRef.current.visible = !isExtinguished;
      bottomBarRef.current.position.set(0, bottomY, 0);
    }

    if (extinguishedGroupRef.current) {
      extinguishedGroupRef.current.visible = revealNow;
      if (revealNow) {
        const ageSince = Math.max(0, smokeAge - 0.52);
        const pop = Math.min(1, ageSince / 0.55);
        const s = runtime.reducedMotion ? 1 : 0.9 + 0.1 * easeOutBack(pop);
        extinguishedGroupRef.current.position.set(0, 0, 2);
        extinguishedGroupRef.current.scale.setScalar(s);
        const op = easeOutCubic(pop);
        if (extBgRef.current) {
          (extBgRef.current.material as THREE.MeshBasicMaterial).opacity = op * 0.65;
        }
        extinguishedGroupRef.current.children.forEach((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh !== extBgRef.current && mesh.material && 'opacity' in mesh.material) {
            (mesh.material as THREE.MeshBasicMaterial).opacity = op;
          }
        });
      }
    }
  });

  return (
    <group>
      <group ref={buntingGroupRef} visible={showBunting && !isExtinguishedUi}>
        <mesh geometry={buntingRopeGeo}>
          <meshBasicMaterial color="#c8dcf0" transparent opacity={0.45} />
        </mesh>
        {pennantSpecs.map((spec, idx) => (
          <mesh
            key={`pennant-${idx}`}
            ref={(el) => {
              pennantRefs.current[idx] = el;
            }}
            geometry={pennantGeo}
            position={spec.pos}
            rotation={[0, 0, spec.slopeZ]}
          >
            <meshBasicMaterial color={spec.color} transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      <points ref={sparklePointsRef} geometry={sparkleGeo} visible={showSparkles && !isExtinguishedUi}>
        <pointsMaterial
          map={sparkleTex}
          size={0.14}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Orbiting Mini 3D Saturns & Golden Stars in Space */}
      <group ref={orbitsGroupRef} visible={showCosmicOrbits && !isExtinguishedUi}>
        {orbitPlanets.map((op, idx) => {
          const pos: [number, number, number] = [
            Math.cos(op.angle) * op.radius,
            op.y,
            Math.sin(op.angle) * op.radius,
          ];
          if (op.kind === 'saturn') {
            return (
              <group key={`op-${idx}`} position={pos} rotation={[0.3, op.angle, 0.35]}>
                <mesh geometry={orbitSaturnGeo}>
                  <meshPhysicalMaterial color={planetColor} roughness={0.35} clearcoat={0.4} />
                </mesh>
                <mesh geometry={orbitRingGeo}>
                  <meshStandardMaterial color="#f5f3fa" roughness={0.3} />
                </mesh>
              </group>
            );
          }
          return (
            <mesh key={`op-${idx}`} geometry={orbitStarGeo} position={pos}>
              <meshStandardMaterial color={goldAccentColor} emissive={goldAccentColor} emissiveIntensity={0.45} />
            </mesh>
          );
        })}
      </group>

      <instancedMesh ref={burstMeshRef} args={[burstGeo, undefined, burstCount]} visible={false}>
        <meshStandardMaterial roughness={0.3} metalness={0.4} />
      </instancedMesh>

      <Hud renderPriority={1}>
        <OrthographicCamera makeDefault position={[0, 0, 10]} />

        <mesh ref={headerRef} position={[0, headerY, 0]}>
          <planeGeometry args={[headerW, headerH]} />
          <meshBasicMaterial map={headerTex} transparent opacity={1} depthWrite={false} />
        </mesh>

        <group ref={bottomBarRef} position={[0, bottomY, 0]} visible={!isExtinguishedUi}>
          <mesh position={[showLanguageToggle ? langW * 0.58 : 0, 0, 0]}>
            <planeGeometry args={[pillW, pillH]} />
            <meshBasicMaterial map={holdBtnTex} transparent depthWrite={false} />
          </mesh>

          {showLanguageToggle && (
            <mesh
              position={[-(pillW * 0.5 + 14), 0, 0]}
              scale={hoverLang ? 1.07 : 1}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoverLang(true);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoverLang(false);
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                suppressHoldRef.current = true;
              }}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLanguage();
              }}
            >
              <planeGeometry args={[langW, langH]} />
              <meshBasicMaterial map={langBtnTex} transparent depthWrite={false} />
            </mesh>
          )}
        </group>

        <group ref={extinguishedGroupRef} visible={showExtinguishedPanel}>
          <mesh ref={extBgRef} position={[0, 0, -1]}>
            <planeGeometry args={[W + 40, H + 40]} />
            <meshBasicMaterial color="#020308" transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 28, 0]}>
            <planeGeometry args={[extCardW, extCardH]} />
            <meshBasicMaterial map={extinguishedCardTex} transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh
            position={[0, -extCardH * 0.44, 1]}
            scale={hoverRelight ? 1.07 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoverRelight(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoverRelight(false);
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              suppressHoldRef.current = true;
            }}
            onClick={(e) => {
              e.stopPropagation();
              onRelight();
            }}
          >
            <planeGeometry args={[relightW, relightH]} />
            <meshBasicMaterial map={relightBtnTex} transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </Hud>
    </group>
  );
};
