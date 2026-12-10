import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Hud, OrthographicCamera } from '@react-three/drei';
import { createSeededRandom, easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import {
  createExtinguishedCardTexture,
  createHeaderTextTexture,
  createPillButtonTexture,
  createRadialGlowTexture,
  shadeHex,
} from '../utils/sageTextures';

export interface AtmosphereAndHud3DProps {
  runtime: EffectRuntime;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingLeaves: boolean;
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
  sageColor: string;
  phaseRef: React.MutableRefObject<'lighting' | 'lit' | 'holding' | 'extinguished'>;
  holdProgressRef: React.MutableRefObject<number>;
  litAmountRef: React.MutableRefObject<number>;
  smokeAgeRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  suppressHoldRef: React.MutableRefObject<boolean>;
  onToggleLanguage: () => void;
  onRelight: () => void;
}

const SAGE_PENNANTS = ['#8d9d7d', '#ebe6da', '#dec078', '#738562', '#f7f3eb', '#9eb28c'];

export const AtmosphereAndHud3D: React.FC<AtmosphereAndHud3DProps> = ({
  runtime,
  showBunting,
  showSparkles,
  showFloatingLeaves,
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
  sageColor,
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
  const leavesMeshRef = useRef<THREE.InstancedMesh>(null);
  const burstMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (hoverLang || hoverRelight) {
      gl.domElement.style.cursor = 'pointer';
    }
  }, [hoverLang, hoverRelight, gl.domElement]);

  const sparkleCount = runtime.quality === 'low' ? 35 : 70;
  const leafCount = runtime.quality === 'low' ? 14 : 24;
  const burstCount = runtime.quality === 'low' ? 28 : 54;

  const {
    sparkleGeo,
    sparkleTex,
    sparkleSeeds,
    leafGeo,
    leafSeeds,
    burstGeo,
    burstSeeds,
    pennantGeo,
    buntingRopeGeo,
    pennantSpecs,
  } = useMemo(() => {
    const rand = createSeededRandom(6203);

    const sPos = new Float32Array(sparkleCount * 3);
    const sSeeds: Array<{ y: number; phase: number; speed: number }> = [];
    for (let i = 0; i < sparkleCount; i++) {
      const x = (rand() - 0.5) * 6.4;
      const y = -0.8 + rand() * 3.4;
      const z = (rand() - 0.5) * 4.2;
      sPos[i * 3] = x;
      sPos[i * 3 + 1] = y;
      sPos[i * 3 + 2] = z;
      sSeeds.push({ y, phase: rand() * Math.PI * 2, speed: 0.6 + rand() * 0.9 });
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sTex = createRadialGlowTexture('rgba(235, 250, 200, 0.95)');

    const lShape = new THREE.Shape();
    lShape.moveTo(0, 0);
    lShape.bezierCurveTo(0.036, 0.04, 0.034, 0.1, 0, 0.13);
    lShape.bezierCurveTo(-0.034, 0.1, -0.036, 0.04, 0, 0);
    const lGeo = new THREE.ShapeGeometry(lShape, 8);
    const lSeeds = Array.from({ length: leafCount }, (_, i) => ({
      radius: 1.45 + rand() * 1.5,
      angle: rand() * Math.PI * 2,
      yBase: -0.4 + rand() * 2.35,
      speed: 0.15 + rand() * 0.22,
      bobPhase: rand() * Math.PI * 2,
      scale: 0.8 + rand() * 0.65,
      color: i % 3 === 0 ? '#ffffff' : shadeHex(sageColor, i % 2 === 0 ? 0.12 : -0.1),
    }));

    const bGeo = new THREE.OctahedronGeometry(0.032, 0);
    const bSeeds = Array.from({ length: burstCount }, () => {
      const ang = rand() * Math.PI * 2;
      const spd = 0.9 + rand() * 1.65;
      return {
        vx: Math.cos(ang) * spd,
        vy: 1.25 + rand() * 1.8,
        vz: Math.sin(ang) * spd,
        rotSpd: (rand() - 0.5) * 8,
        color: rand() > 0.45 ? sageColor : goldAccentColor,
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
        color: SAGE_PENNANTS[idx % SAGE_PENNANTS.length],
        phase: idx * 0.55,
      };
    });

    return {
      sparkleGeo: sGeo,
      sparkleTex: sTex,
      sparkleSeeds: sSeeds,
      leafGeo: lGeo,
      leafSeeds: lSeeds,
      burstGeo: bGeo,
      burstSeeds: bSeeds,
      pennantGeo: penGeo,
      buntingRopeGeo: ropeGeo,
      pennantSpecs: penSpecs,
    };
  }, [sparkleCount, leafCount, burstCount, sageColor, goldAccentColor]);

  useEffect(() => {
    if (leavesMeshRef.current) {
      const col = new THREE.Color();
      leafSeeds.forEach((l, i) => {
        col.set(l.color);
        leavesMeshRef.current!.setColorAt(i, col);
      });
      if (leavesMeshRef.current.instanceColor) {
        leavesMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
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
  }, [leafSeeds, burstSeeds]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
      sparkleTex.dispose();
      leafGeo.dispose();
      burstGeo.dispose();
      pennantGeo.dispose();
      buntingRopeGeo.dispose();
    };
  }, [sparkleGeo, sparkleTex, leafGeo, burstGeo, pennantGeo, buntingRopeGeo]);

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
  const bottomY = -H / 2 + Math.max(36, H * 0.065);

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
          s.y + (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * s.speed + s.phase) * 0.18);
      }
      posAttr.needsUpdate = true;
      (sparklePointsRef.current.material as THREE.PointsMaterial).opacity = 0.78 * dimFactor;
    }

    if (leavesMeshRef.current) {
      leavesMeshRef.current.visible = showFloatingLeaves && !isExtinguished;
      if (leavesMeshRef.current.visible) {
        leafSeeds.forEach((l, i) => {
          const ang = l.angle + (runtime.reducedMotion ? 0 : elapsedSeconds * l.speed);
          const y =
            l.yBase +
            (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.85 + l.bobPhase) * 0.18);
          dummy.position.set(Math.cos(ang) * l.radius, y, Math.sin(ang) * l.radius);
          dummy.rotation.set(
            elapsedSeconds * 0.55 + l.bobPhase,
            ang,
            Math.sin(elapsedSeconds + i) * 0.5
          );
          dummy.scale.setScalar(l.scale);
          dummy.updateMatrix();
          leavesMeshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        leavesMeshRef.current.instanceMatrix.needsUpdate = true;
        (leavesMeshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.76 * dimFactor;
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
          dummy.scale.setScalar(Math.max(0.001, 1 - t / 2.6) * 1.15);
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
          <meshBasicMaterial color="#dfe6d5" transparent opacity={0.45} />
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
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      <instancedMesh
        ref={leavesMeshRef}
        args={[leafGeo, undefined, leafCount]}
        visible={showFloatingLeaves && !isExtinguishedUi}
      >
        <meshBasicMaterial transparent opacity={0.76} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={burstMeshRef} args={[burstGeo, undefined, burstCount]} visible={false}>
        <meshStandardMaterial roughness={0.35} metalness={0.35} />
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
            <meshBasicMaterial color="#030503" transparent opacity={0} depthWrite={false} />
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
