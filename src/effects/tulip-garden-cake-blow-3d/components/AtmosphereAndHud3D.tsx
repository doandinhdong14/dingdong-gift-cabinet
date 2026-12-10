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
  shadeHex,
} from '../utils/tulipTextures';

export type TulipPhase = 'lighting' | 'lit' | 'holding' | 'slicing' | 'sliced' | 'extinguished';

export interface SlashTrailPoint {
  pos: THREE.Vector3;
  birth: number;
}

export interface AtmosphereAndHud3DProps {
  runtime: EffectRuntime;
  showBunting: boolean;
  showSparkles: boolean;
  showFloatingPetals: boolean;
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
  tulipColor: string;
  cakePrimaryColor: string;
  phaseRef: React.MutableRefObject<TulipPhase>;
  holdProgressRef: React.MutableRefObject<number>;
  litAmountRef: React.MutableRefObject<number>;
  extinguishedAgeRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  slashTrailRef: React.MutableRefObject<SlashTrailPoint[]>;
  suppressHoldRef: React.MutableRefObject<boolean>;
  onToggleLanguage: () => void;
  onRelight: () => void;
}

const PENNANT_COLORS = ['#8ca68e', '#c68c97', '#c8a46c', '#e5dbd0', '#7e95a6', '#ac8093'];
const SLASH_MAX_POINTS = 26;

export const AtmosphereAndHud3D: React.FC<AtmosphereAndHud3DProps> = ({
  runtime,
  showBunting,
  showSparkles,
  showFloatingPetals,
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
  tulipColor,
  cakePrimaryColor,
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
  const [uiPhase, setUiPhase] = useState<TulipPhase>(phaseRef.current);
  const [showExtinguishedPanel, setShowExtinguishedPanel] = useState(false);

  const buntingGroupRef = useRef<THREE.Group>(null);
  const pennantRefs = useRef<Array<THREE.Mesh | null>>([]);
  const headerRef = useRef<THREE.Mesh>(null);
  const bottomBarRef = useRef<THREE.Group>(null);
  const sliceGuideRef = useRef<THREE.Group>(null);
  const sliceKnifeMarkerRef = useRef<THREE.Mesh>(null);
  const slashMeshRef = useRef<THREE.InstancedMesh>(null);
  const extinguishedGroupRef = useRef<THREE.Group>(null);
  const sparklePointsRef = useRef<THREE.Points>(null);
  const petalsMeshRef = useRef<THREE.InstancedMesh>(null);
  const burstMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (hoverLang || hoverRelight) {
      gl.domElement.style.cursor = 'pointer';
    }
  }, [hoverLang, hoverRelight, gl.domElement]);

  const sparkleCount = runtime.quality === 'low' ? 35 : 70;
  const petalCount = runtime.quality === 'low' ? 14 : 26;
  const burstCount = runtime.quality === 'low' ? 34 : 64;

  const {
    sparkleGeo,
    sparkleTex,
    sparkleSeeds,
    petalGeo,
    petalSeeds,
    burstGeo,
    burstSeeds,
    slashGeo,
    guideLineGeo,
    pennantGeo,
    buntingRopeGeo,
    pennantSpecs,
  } = useMemo(() => {
    const rand = createSeededRandom(6001);

    const sPos = new Float32Array(sparkleCount * 3);
    const sSeeds: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = [];
    for (let i = 0; i < sparkleCount; i++) {
      const x = (rand() - 0.5) * 6.4;
      const y = -0.8 + rand() * 3.4;
      const z = (rand() - 0.5) * 4.2;
      sPos[i * 3] = x;
      sPos[i * 3 + 1] = y;
      sPos[i * 3 + 2] = z;
      sSeeds.push({ x, y, z, phase: rand() * Math.PI * 2, speed: 0.6 + rand() * 0.9 });
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const sTex = createRadialGlowTexture('rgba(255, 238, 195, 0.95)');

    const pShape = new THREE.Shape();
    pShape.moveTo(0, 0);
    pShape.bezierCurveTo(0.032, 0.04, 0.03, 0.09, 0, 0.11);
    pShape.bezierCurveTo(-0.03, 0.09, -0.032, 0.04, 0, 0);
    const pGeo = new THREE.ShapeGeometry(pShape, 8);

    const pSeeds = Array.from({ length: petalCount }, () => ({
      radius: 1.35 + rand() * 1.45,
      angle: rand() * Math.PI * 2,
      yBase: -0.45 + rand() * 2.4,
      speed: 0.18 + rand() * 0.22,
      bobPhase: rand() * Math.PI * 2,
      scale: 0.75 + rand() * 0.75,
    }));

    const bGeo = new THREE.OctahedronGeometry(0.036, 0);
    const bSeeds = Array.from({ length: burstCount }, (_, i) => {
      const ang = rand() * Math.PI * 2;
      const spd = 0.85 + rand() * 1.85;
      const palette = [tulipColor, cakePrimaryColor, goldAccentColor, '#fff6f5'];
      return {
        vx: Math.cos(ang) * spd,
        vy: 1.45 + rand() * 1.9,
        vz: Math.sin(ang) * spd,
        rotSpd: (rand() - 0.5) * 9,
        color: palette[i % palette.length],
      };
    });

    const slGeo = new THREE.SphereGeometry(0.038, 10, 10);
    const gGeo = new THREE.PlaneGeometry(0.045, 1.88);
    gGeo.rotateX(-Math.PI / 2);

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
        color: PENNANT_COLORS[idx % PENNANT_COLORS.length],
        phase: idx * 0.55,
      };
    });

    return {
      sparkleGeo: sGeo,
      sparkleTex: sTex,
      sparkleSeeds: sSeeds,
      petalGeo: pGeo,
      petalSeeds: pSeeds,
      burstGeo: bGeo,
      burstSeeds: bSeeds,
      slashGeo: slGeo,
      guideLineGeo: gGeo,
      pennantGeo: penGeo,
      buntingRopeGeo: ropeGeo,
      pennantSpecs: penSpecs,
    };
  }, [sparkleCount, petalCount, burstCount, tulipColor, cakePrimaryColor, goldAccentColor]);

  useEffect(() => {
    if (!burstMeshRef.current) return;
    const col = new THREE.Color();
    burstSeeds.forEach((b, i) => {
      col.set(b.color);
      burstMeshRef.current!.setColorAt(i, col);
    });
    if (burstMeshRef.current.instanceColor) {
      burstMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [burstSeeds]);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
      sparkleTex.dispose();
      petalGeo.dispose();
      burstGeo.dispose();
      slashGeo.dispose();
      guideLineGeo.dispose();
      pennantGeo.dispose();
      buntingRopeGeo.dispose();
    };
  }, [
    sparkleGeo,
    sparkleTex,
    petalGeo,
    burstGeo,
    slashGeo,
    guideLineGeo,
    pennantGeo,
    buntingRopeGeo,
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
  const petalMatColor = useMemo(() => shadeHex(tulipColor, 0.25), [tulipColor]);

  // Responsive fixed screen-space HUD dimensions (1 unit = 1 CSS px inside <Hud>)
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

    if (buntingGroupRef.current) {
      buntingGroupRef.current.visible = showBunting && !isExtinguished;
      buntingGroupRef.current.rotation.y = yaw;
      pennantRefs.current.forEach((m, idx) => {
        if (!m) return;
        const spec = pennantSpecs[idx];
        const sway = runtime.reducedMotion
          ? 0
          : Math.sin(elapsedSeconds * 1.55 + spec.phase) * 0.08;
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

    if (petalsMeshRef.current) {
      petalsMeshRef.current.visible = showFloatingPetals && !isExtinguished;
      if (petalsMeshRef.current.visible) {
        petalSeeds.forEach((p, i) => {
          const ang = p.angle + (runtime.reducedMotion ? 0 : elapsedSeconds * p.speed);
          const y =
            p.yBase +
            (runtime.reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.9 + p.bobPhase) * 0.18);
          dummy.position.set(Math.cos(ang) * p.radius, y, Math.sin(ang) * p.radius);
          dummy.rotation.set(
            elapsedSeconds * 0.6 + p.bobPhase,
            ang,
            Math.sin(elapsedSeconds + i) * 0.5
          );
          dummy.scale.setScalar(p.scale);
          dummy.updateMatrix();
          petalsMeshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        petalsMeshRef.current.instanceMatrix.needsUpdate = true;
        (petalsMeshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.72 * dimFactor;
      }
    }

    if (sliceGuideRef.current) {
      const showGuide = phase === 'slicing';
      sliceGuideRef.current.visible = showGuide;
      if (showGuide && sliceKnifeMarkerRef.current) {
        const sweep = Math.sin(elapsedSeconds * 3.0) * 0.86;
        sliceKnifeMarkerRef.current.position.set(0, 0.04, sweep);
      }
    }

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
            0.42 + b.vy * t - 0.95 * t * t,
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
      <group ref={buntingGroupRef} visible={showBunting && uiPhase !== 'extinguished'}>
        <mesh geometry={buntingRopeGeo}>
          <meshBasicMaterial color="#e6d6c4" transparent opacity={0.45} />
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

      <points
        ref={sparklePointsRef}
        geometry={sparkleGeo}
        visible={showSparkles && uiPhase !== 'extinguished'}
      >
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
        ref={petalsMeshRef}
        args={[petalGeo, undefined, petalCount]}
        visible={showFloatingPetals && uiPhase !== 'extinguished'}
      >
        <meshBasicMaterial
          color={petalMatColor}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Animated Slice Guide across cake top */}
      <group ref={sliceGuideRef} position={[0, 0.42, 0]} visible={false}>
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

      {/* Stationary Screen-Space HUD (never tilts or rotates when orbiting 3D cake) */}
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
            <meshBasicMaterial color="#050204" transparent opacity={0} depthWrite={false} />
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
