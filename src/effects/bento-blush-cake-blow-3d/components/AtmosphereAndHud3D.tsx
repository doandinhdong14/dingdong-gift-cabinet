import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Hud, OrthographicCamera } from '@react-three/drei';
import {
  createSeededRandom,
  easeOutBack,
  easeOutCubic,
  useEffectFrame,
  type EffectRuntime,
} from '../../../effect-sdk';
import {
  createExtinguishedCardTexture,
  createHeaderTextTexture,
  createPillButtonTexture,
  createRadialGlowTexture,
} from '../utils/bentoTextures';

export type BentoPhase = 'lighting' | 'lit' | 'holding' | 'slicing' | 'sliced' | 'extinguished';

export interface SlashTrailPoint {
  pos: THREE.Vector3;
  birth: number;
}

export interface AtmosphereAndHud3DProps {
  runtime: EffectRuntime;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingDaisies: boolean;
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
  blushCenterColor: string;
  cakeBaseColor: string;
  phaseRef: React.MutableRefObject<BentoPhase>;
  holdProgressRef: React.MutableRefObject<number>;
  litAmountRef: React.MutableRefObject<number>;
  extinguishedAgeRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  slashTrailRef: React.MutableRefObject<SlashTrailPoint[]>;
  suppressHoldRef: React.MutableRefObject<boolean>;
  onToggleLanguage: () => void;
  onRelight: () => void;
}

const BULB_COLORS = ['#ffe39c', '#f7b2bc', '#fff4d6', '#ffd285', '#f3c6a5', '#fff0e0'];
const SLASH_MAX_POINTS = 26;

export const AtmosphereAndHud3D: React.FC<AtmosphereAndHud3DProps> = ({
  runtime,
  showBunting,
  showSparkles,
  showFloatingDaisies,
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
  blushCenterColor,
  cakeBaseColor,
  phaseRef,
  holdProgressRef,
  litAmountRef,
  extinguishedAgeRef,
  burstAgeRef,
  slashTrailRef,
  suppressHoldRef,
  onToggleLanguage,
  onRelight,
}) => {
  const { camera, gl, size } = useThree();
  const [hoverLang, setHoverLang] = useState(false);
  const [hoverRelight, setHoverRelight] = useState(false);
  const [uiPhase, setUiPhase] = useState<BentoPhase>(phaseRef.current);
  const [showExtinguishedPanel, setShowExtinguishedPanel] = useState(false);

  const garlandRef = useRef<THREE.Group>(null);
  const bulbRefs = useRef<Array<THREE.Mesh | null>>([]);
  const headerRef = useRef<THREE.Mesh>(null);
  const bottomBarRef = useRef<THREE.Group>(null);
  const sliceGuideRef = useRef<THREE.Group>(null);
  const sliceKnifeMarkerRef = useRef<THREE.Mesh>(null);
  const slashMeshRef = useRef<THREE.InstancedMesh>(null);
  const extinguishedGroupRef = useRef<THREE.Group>(null);
  const sparklePointsRef = useRef<THREE.Points>(null);
  const daisiesMeshRef = useRef<THREE.InstancedMesh>(null);
  const burstMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (hoverLang || hoverRelight) {
      gl.domElement.style.cursor = 'pointer';
    }
  }, [hoverLang, hoverRelight, gl.domElement]);

  const sparkleCount = runtime.quality === 'low' ? 35 : 70;
  const daisyCount = runtime.quality === 'low' ? 12 : 22;
  const burstCount = runtime.quality === 'low' ? 34 : 64;

  const {
    sparkleGeo,
    sparkleTex,
    sparkleSeeds,
    daisyPetalGeo,
    daisySeeds,
    burstGeo,
    burstSeeds,
    slashGeo,
    guideLineGeo,
    bulbGeo,
    garlandRopeGeo,
    bulbSpecs,
  } = useMemo(() => {
    const rand = createSeededRandom(6102);

    const sPos = new Float32Array(sparkleCount * 3);
    const sSeeds: Array<{ y: number; phase: number; speed: number }> = [];
    for (let i = 0; i < sparkleCount; i++) {
      const x = (rand() - 0.5) * 6.2;
      const y = -0.8 + rand() * 3.3;
      const z = (rand() - 0.5) * 4.2;
      sPos[i * 3] = x;
      sPos[i * 3 + 1] = y;
      sPos[i * 3 + 2] = z;
      sSeeds.push({ y, phase: rand() * Math.PI * 2, speed: 0.65 + rand() * 0.85 });
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sTex = createRadialGlowTexture('rgba(255, 240, 200, 0.95)');

    const blossom = new THREE.Shape();
    for (let i = 0; i < 5; i++) {
      const a0 = (i / 5) * Math.PI * 2;
      const aMid = ((i + 0.5) / 5) * Math.PI * 2;
      const a1 = ((i + 1) / 5) * Math.PI * 2;
      if (i === 0) blossom.moveTo(Math.cos(a0) * 0.018, Math.sin(a0) * 0.018);
      blossom.quadraticCurveTo(
        Math.cos(aMid) * 0.068,
        Math.sin(aMid) * 0.068,
        Math.cos(a1) * 0.018,
        Math.sin(a1) * 0.018
      );
    }
    const dGeo = new THREE.ShapeGeometry(blossom, 6);
    const dSeeds = Array.from({ length: daisyCount }, (_, i) => ({
      radius: 1.45 + rand() * 1.45,
      angle: rand() * Math.PI * 2,
      yBase: -0.4 + rand() * 2.3,
      speed: 0.16 + rand() * 0.2,
      bobPhase: rand() * Math.PI * 2,
      scale: 0.75 + rand() * 0.65,
      color: i % 3 === 0 ? '#f7d86c' : i % 3 === 1 ? '#fffdf8' : blushCenterColor,
    }));

    const bGeo = new THREE.OctahedronGeometry(0.036, 0);
    const bSeeds = Array.from({ length: burstCount }, (_, i) => {
      const ang = rand() * Math.PI * 2;
      const spd = 0.85 + rand() * 1.85;
      const palette = [blushCenterColor, cakeBaseColor, '#f7d86c', goldAccentColor];
      return {
        vx: Math.cos(ang) * spd,
        vy: 1.45 + rand() * 1.9,
        vz: Math.sin(ang) * spd,
        rotSpd: (rand() - 0.5) * 9,
        color: palette[i % palette.length],
      };
    });

    const slGeo = new THREE.SphereGeometry(0.038, 10, 10);
    const gGeo = new THREE.PlaneGeometry(0.04, 1.55);
    gGeo.rotateX(-Math.PI / 2);

    const bSphere = new THREE.SphereGeometry(0.055, 12, 12);
    const ropePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = -2.4 + t * 4.8;
      const sag = Math.sin(t * Math.PI) * -0.36;
      ropePts.push(new THREE.Vector3(x, 2.15 + sag, -1.5));
    }
    const ropeCurve = new THREE.CatmullRomCurve3(ropePts);
    const ropeGeo = new THREE.TubeGeometry(ropeCurve, 32, 0.008, 6, false);

    const bulbs = Array.from({ length: 11 }, (_, idx) => {
      const t = (idx + 0.5) / 11;
      const pt = ropeCurve.getPoint(t);
      return {
        pos: [pt.x, pt.y - 0.06, pt.z] as [number, number, number],
        color: BULB_COLORS[idx % BULB_COLORS.length],
        phase: idx * 0.6,
      };
    });

    return {
      sparkleGeo: sGeo,
      sparkleTex: sTex,
      sparkleSeeds: sSeeds,
      daisyPetalGeo: dGeo,
      daisySeeds: dSeeds,
      burstGeo: bGeo,
      burstSeeds: bSeeds,
      slashGeo: slGeo,
      guideLineGeo: gGeo,
      bulbGeo: bSphere,
      garlandRopeGeo: ropeGeo,
      bulbSpecs: bulbs,
    };
  }, [sparkleCount, daisyCount, burstCount, blushCenterColor, cakeBaseColor, goldAccentColor]);

  useEffect(() => {
    if (daisiesMeshRef.current) {
      const c = new THREE.Color();
      daisySeeds.forEach((d, i) => {
        c.set(d.color);
        daisiesMeshRef.current!.setColorAt(i, c);
      });
      if (daisiesMeshRef.current.instanceColor) {
        daisiesMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (burstMeshRef.current) {
      const c = new THREE.Color();
      burstSeeds.forEach((b, i) => {
        c.set(b.color);
        burstMeshRef.current!.setColorAt(i, c);
      });
      if (burstMeshRef.current.instanceColor) {
        burstMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [daisySeeds, burstSeeds]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
      sparkleTex.dispose();
      daisyPetalGeo.dispose();
      burstGeo.dispose();
      slashGeo.dispose();
      guideLineGeo.dispose();
      bulbGeo.dispose();
      garlandRopeGeo.dispose();
    };
  }, [
    sparkleGeo,
    sparkleTex,
    daisyPetalGeo,
    burstGeo,
    slashGeo,
    guideLineGeo,
    bulbGeo,
    garlandRopeGeo,
  ]);

  const activeTitle =
    uiPhase === 'slicing'
      ? lang === 'vi'
        ? 'Ngọn nến đã tắt! Cắt bánh nào 🔪'
        : 'Candle blown out! Slice the cake 🔪'
      : uiPhase === 'sliced'
      ? lang === 'vi'
        ? `Chúc mừng sinh nhật ${recipientName}! 🎉`
        : `Happy Birthday ${recipientName}! 🎉`
      : mainTitle;

  const activeSubtitle =
    uiPhase === 'slicing'
      ? lang === 'vi'
        ? 'Vuốt ngang qua chiếc bánh để cắt đôi ✨'
        : 'Swipe across the cake to cut it in half ✨'
      : uiPhase === 'sliced'
      ? lang === 'vi'
        ? 'Bánh đã cắt rồi — điều ước sắp hiện ra...'
        : 'Cake sliced — your birthday wish awaits...'
      : subTitle;

  const headerTex = useMemo(
    () => createHeaderTextTexture(activeTitle, activeSubtitle, textColor, goldAccentColor),
    [activeTitle, activeSubtitle, textColor, goldAccentColor]
  );

  const hintLabel =
    uiPhase === 'holding'
      ? lang === 'vi'
        ? 'Giữ tiếp... sắp tắt rồi ✨'
        : 'Keep holding... almost out ✨'
      : uiPhase === 'slicing'
      ? lang === 'vi'
        ? 'Vuốt qua bánh để cắt đôi 🔪'
        : 'Swipe across cake to slice 🔪'
      : uiPhase === 'sliced'
      ? lang === 'vi'
        ? 'Tuyệt vời! 🎉'
        : 'Awesome! 🎉'
      : lang === 'vi'
      ? 'Giữ màn hình để thổi nến 🕯️'
      : 'Hold anywhere to blow out 🕯️';

  const hintPillTex = useMemo(
    () => createPillButtonTexture(hintLabel, goldAccentColor, textColor, false, 0, 720),
    [hintLabel, goldAccentColor, textColor]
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
        0,
        720
      ),
    [lang, goldAccentColor, textColor, hoverRelight]
  );

  useEffect(() => {
    return () => {
      headerTex.dispose();
      hintPillTex.dispose();
      langBtnTex.dispose();
      extinguishedCardTex.dispose();
      relightBtnTex.dispose();
    };
  }, [headerTex, hintPillTex, langBtnTex, extinguishedCardTex, relightBtnTex]);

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
    const extAge = extinguishedAgeRef.current;
    const burstAge = burstAgeRef.current;
    const isExtinguished = phase === 'extinguished';

    if (phase !== uiPhase) setUiPhase(phase);

    const revealNow = isExtinguished && extAge >= 0.25;
    if (revealNow !== showExtinguishedPanel) setShowExtinguishedPanel(revealNow);

    const dimFactor = isExtinguished
      ? 0
      : phase === 'slicing' || phase === 'sliced'
      ? 0.92
      : Math.max(0.05, (0.72 + lit * 0.28) * (1 - holdP * 0.9));

    const yaw = Math.atan2(camera.position.x, camera.position.z);

    if (garlandRef.current) {
      garlandRef.current.visible = showBunting && !isExtinguished;
      garlandRef.current.rotation.y = yaw;
      bulbRefs.current.forEach((m, idx) => {
        if (!m) return;
        const twinkle = runtime.reducedMotion
          ? 0.85
          : 0.72 + 0.28 * Math.sin(elapsedSeconds * 2.2 + bulbSpecs[idx].phase);
        (m.material as THREE.MeshBasicMaterial).opacity = twinkle * dimFactor;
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
      (sparklePointsRef.current.material as THREE.PointsMaterial).opacity = 0.76 * dimFactor;
    }

    if (daisiesMeshRef.current) {
      daisiesMeshRef.current.visible = showFloatingDaisies && !isExtinguished;
      if (daisiesMeshRef.current.visible) {
        daisySeeds.forEach((d, i) => {
          const ang = d.angle + (runtime.reducedMotion ? 0 : elapsedSeconds * d.speed);
          const y =
            d.yBase +
            (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.9 + d.bobPhase) * 0.18);
          dummy.position.set(Math.cos(ang) * d.radius, y, Math.sin(ang) * d.radius);
          dummy.rotation.set(
            elapsedSeconds * 0.5 + d.bobPhase,
            ang,
            Math.cos(elapsedSeconds + i) * 0.4
          );
          dummy.scale.setScalar(d.scale);
          dummy.updateMatrix();
          daisiesMeshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        daisiesMeshRef.current.instanceMatrix.needsUpdate = true;
        (daisiesMeshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.78 * dimFactor;
      }
    }

    // Animated slice guide line over cake during 'slicing'
    if (sliceGuideRef.current) {
      const showGuide = phase === 'slicing';
      sliceGuideRef.current.visible = showGuide;
      if (showGuide && sliceKnifeMarkerRef.current) {
        const sweep = Math.sin(elapsedSeconds * 3.0) * 0.72;
        sliceKnifeMarkerRef.current.position.set(0, 0.04, sweep);
      }
    }

    // Fruit-Ninja glowing blade slash trail
    if (slashMeshRef.current) {
      const now = performance.now() / 1000;
      const pts = slashTrailRef.current.filter((p) => now - p.birth < 0.35);
      slashTrailRef.current = pts;
      slashMeshRef.current.visible = pts.length > 0;
      if (pts.length > 0) {
        for (let i = 0; i < SLASH_MAX_POINTS; i++) {
          if (i < pts.length) {
            const p = pts[i];
            const ageFade = Math.max(0, 1 - (now - p.birth) / 0.35);
            const headTaper = 0.45 + 0.55 * (i / pts.length);
            dummy.position.copy(p.pos);
            dummy.scale.setScalar(ageFade * headTaper * 1.4);
          } else {
            dummy.scale.setScalar(0.0001);
          }
          dummy.updateMatrix();
          slashMeshRef.current.setMatrixAt(i, dummy.matrix);
        }
        slashMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Slice crumb & celebration burst
    if (burstMeshRef.current) {
      const showBurst =
        burstOnExtinguish &&
        (phase === 'sliced' || phase === 'extinguished') &&
        burstAge >= 0 &&
        burstAge < 2.6;
      burstMeshRef.current.visible = showBurst;
      if (showBurst) {
        burstSeeds.forEach((b, i) => {
          const t = burstAge;
          dummy.position.set(
            b.vx * t * 0.85,
            0.35 + b.vy * t - 0.95 * t * t,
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
        const ageSince = Math.max(0, extAge - 0.25);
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
      <group ref={garlandRef} visible={showBunting && uiPhase !== 'extinguished'}>
        <mesh geometry={garlandRopeGeo}>
          <meshBasicMaterial color="#d9c6b0" transparent opacity={0.42} />
        </mesh>
        {bulbSpecs.map((spec, idx) => (
          <mesh
            key={`bulb-${idx}`}
            ref={(el) => {
              bulbRefs.current[idx] = el;
            }}
            geometry={bulbGeo}
            position={spec.pos}
          >
            <meshBasicMaterial color={spec.color} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>

      <points
        ref={sparklePointsRef}
        geometry={sparkleGeo}
        visible={showSparkles && uiPhase !== 'extinguished'}
      >
        <pointsMaterial
          map={sparkleTex}
          size={0.14}
          transparent
          opacity={0.76}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      <instancedMesh
        ref={daisiesMeshRef}
        args={[daisyPetalGeo, undefined, daisyCount]}
        visible={showFloatingDaisies && uiPhase !== 'extinguished'}
      >
        <meshBasicMaterial transparent opacity={0.78} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>

      {/* Animated Golden Slice Guide across cake top */}
      <group ref={sliceGuideRef} position={[0, 0.31, 0]} visible={false}>
        <mesh geometry={guideLineGeo}>
          <meshBasicMaterial color={goldAccentColor} transparent opacity={0.55} />
        </mesh>
        <mesh ref={sliceKnifeMarkerRef} position={[0, 0.04, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshBasicMaterial color="#fff8d6" />
        </mesh>
      </group>

      {/* Fruit-Ninja Glowing Slash Trail */}
      <instancedMesh ref={slashMeshRef} args={[slashGeo, undefined, SLASH_MAX_POINTS]} visible={false}>
        <meshBasicMaterial color="#fff6cc" transparent opacity={0.92} />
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

        <group ref={bottomBarRef} position={[0, bottomY, 0]} visible={uiPhase !== 'extinguished'}>
          <mesh position={[showLanguageToggle ? langW * 0.58 : 0, 0, 0]}>
            <planeGeometry args={[pillW, pillH]} />
            <meshBasicMaterial map={hintPillTex} transparent depthWrite={false} />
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
            <meshBasicMaterial color="#050302" transparent opacity={0} depthWrite={false} />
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
