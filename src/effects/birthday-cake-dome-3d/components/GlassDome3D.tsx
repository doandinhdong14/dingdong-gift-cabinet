import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { easeOutBack, easeOutCubic, useEffectFrame, type EffectRuntime } from '../../../effect-sdk';
import { createGlassDomeGeometry } from '../utils/cakeGeometries';

interface GlassDome3DProps {
  runtime: EffectRuntime;
  visible: boolean;
  openOnBurst: boolean;
  domeTintColor: string;
  standColor: string;
  glowIntensity: number;
  timelineRef: React.MutableRefObject<number>;
  burstTimeRef: React.MutableRefObject<number>;
  animationSpeed: number;
  floorY: number;
  onDomeClick: () => void;
}

const FRESNEL_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRESNEL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    float ndotv = clamp(abs(dot(normalize(vNormalWorld), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.6);
    float highlight = smoothstep(0.55, 0.98, fresnel);
    float alpha = (fresnel * 0.44 + highlight * 0.28) * uOpacity;
    vec3 col = mix(uColor, vec3(1.0), highlight * 0.65);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const GlassDome3D: React.FC<GlassDome3DProps> = ({
  runtime,
  visible,
  openOnBurst,
  domeTintColor,
  standColor,
  glowIntensity,
  timelineRef,
  burstTimeRef,
  animationSpeed,
  floorY,
  onDomeClick,
}) => {
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const domeGroupRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const fresnelUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#DFD4F8') },
      uOpacity: { value: 1.0 },
    }),
    []
  );

  useEffect(() => {
    fresnelUniforms.uColor.value.set(domeTintColor);
  }, [domeTintColor, fresnelUniforms]);

  useEffect(() => {
    if (!visible) return;
    if (hovered) {
      gl.domElement.style.cursor = 'pointer';
    } else {
      gl.domElement.style.cursor = 'grab';
    }
  }, [hovered, visible, gl.domElement]);

  const { domeGeo, baseCollarGeo, crownFinialGeo, pulseRingGeo } = useMemo(() => {
    const dome = createGlassDomeGeometry(1.52, 1.18, 64);
    const collar = new THREE.TorusGeometry(1.54, 0.045, 16, 72);
    collar.rotateX(Math.PI * 0.5);
    const finial = new THREE.SphereGeometry(0.095, 24, 24);
    const ring = new THREE.TorusGeometry(1.56, 0.025, 12, 72);
    ring.rotateX(Math.PI * 0.5);
    return {
      domeGeo: dome,
      baseCollarGeo: collar,
      crownFinialGeo: finial,
      pulseRingGeo: ring,
    };
  }, []);

  useEffect(() => {
    return () => {
      domeGeo.dispose();
      baseCollarGeo.dispose();
      crownFinialGeo.dispose();
      pulseRingGeo.dispose();
    };
  }, [domeGeo, baseCollarGeo, crownFinialGeo, pulseRingGeo]);

  useEffectFrame(runtime, ({ elapsedSeconds }) => {
    if (!visible) return;
    const t = timelineRef.current * animationSpeed;

    // Dome materializes cleanly 0.05s -> 0.75s
    const enterP = Math.min(1, Math.max(0, (t - 0.05) / 0.7));
    const enterScale = runtime.reducedMotion ? 1 : easeOutBack(enterP);

    // Burst shockwave & elastic bounce
    const burstAge = burstTimeRef.current >= 0 ? elapsedSeconds - burstTimeRef.current : -1;
    let burstScaleBoost = 0;
    let liftOffset = 0;
    let tiltOffset = 0;

    if (burstAge >= 0 && !runtime.reducedMotion) {
      if (burstAge < 0.9) {
        burstScaleBoost = Math.sin(burstAge * Math.PI * 2.5) * Math.exp(-burstAge * 3.8) * 0.055;
      }
      if (openOnBurst) {
        const liftP = easeOutCubic(Math.min(1, burstAge / 1.1));
        liftOffset = liftP * (1.25 + Math.sin(elapsedSeconds * 1.4) * 0.08);
        tiltOffset = liftP * 0.08;
      }
    }

    if (domeGroupRef.current) {
      const hoverLift = hovered ? 0.035 : 0;
      domeGroupRef.current.position.set(0, floorY + 0.02 + liftOffset + hoverLift, 0);
      domeGroupRef.current.rotation.z = tiltOffset;
      const s = Math.max(0.001, enterScale + burstScaleBoost + (hovered ? 0.012 : 0));
      domeGroupRef.current.scale.set(s, s, s);
    }

    fresnelUniforms.uOpacity.value = enterP * (0.85 + 0.25 * glowIntensity);

    if (pulseRingRef.current) {
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      if (burstAge >= 0 && burstAge < 1.35) {
        const p = burstAge / 1.35;
        const ringScale = 1.0 + easeOutCubic(p) * 1.65;
        pulseRingRef.current.visible = true;
        pulseRingRef.current.scale.set(ringScale, 1, ringScale);
        mat.opacity = (1 - p) * 0.65;
      } else {
        pulseRingRef.current.visible = false;
      }
    }
  });

  if (!visible) return null;

  return (
    <group>
      {/* Expanding celebration shockwave ring at dome base */}
      <mesh ref={pulseRingRef} geometry={pulseRingGeo} position={[0, floorY + 0.04, 0]} visible={false}>
        <meshBasicMaterial color={domeTintColor} transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={domeGroupRef} position={[0, floorY + 0.02, 0]}>
        {/* Outer physical tinted glass bell jar */}
        <mesh
          geometry={domeGeo}
          renderOrder={8}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onDomeClick();
          }}
        >
          <meshPhysicalMaterial
            color={domeTintColor}
            transparent
            opacity={0.22}
            roughness={0.07}
            metalness={0.05}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
            ior={1.48}
            reflectivity={0.9}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Fresnel glass edge shimmer shell */}
        <mesh geometry={domeGeo} scale={[1.003, 1.003, 1.003]} renderOrder={9}>
          <shaderMaterial
            vertexShader={FRESNEL_VERTEX}
            fragmentShader={FRESNEL_FRAGMENT}
            uniforms={fresnelUniforms}
            transparent
            depthWrite={false}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Sculpted lavender base rim ring */}
        <mesh geometry={baseCollarGeo} position={[0, 0.015, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={standColor}
            roughness={0.22}
            metalness={0.06}
            clearcoat={0.8}
          />
        </mesh>

        {/* Glass cloche top knob finial */}
        <mesh geometry={crownFinialGeo} position={[0, 1.18 + 1.52 + 0.055, 0]} renderOrder={10}>
          <meshPhysicalMaterial
            color={domeTintColor}
            transparent
            opacity={0.62}
            roughness={0.08}
            clearcoat={1.0}
          />
        </mesh>
      </group>
    </group>
  );
};
