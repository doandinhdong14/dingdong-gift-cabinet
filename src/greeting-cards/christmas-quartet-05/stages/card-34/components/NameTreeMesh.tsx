import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import { createStar3DGeometry } from '../../../shared/motionAndShaders';
import type { Card34SyncedConfig } from '../../../config';
import { createNameStripTexture } from '../utils/nameGlyphAtlas';
import {
  buildNameTreeGeometry,
  type GiftBoxSpec,
  type NameBandMeshData,
  type NameTreeGeometryData,
} from '../utils/nameTreeGeometry';

interface NameTreeMeshProps {
  config: Card34SyncedConfig;
  runtime: CardRuntime;
  buildProgressRef: React.MutableRefObject<number>;
  pulseTimeRef: React.MutableRefObject<number>;
  onMetricsChange?: (metrics: NameTreeGeometryData['metrics']) => void;
}

const BAND_VERTEX_SHADER = /* glsl */ `
  attribute float aReveal;
  attribute float aPhase;
  attribute float aRole;
  attribute float aAlphaScale;

  uniform float uTime;
  uniform float uBuildProgress;
  uniform float uPulseAge;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAppear;
  varying float vFrontier;
  varying float vBoost;
  varying float vAlphaScale;
  varying float vRole;

  void main() {
    vUv = uv;
    vColor = color;
    vAlphaScale = aAlphaScale;
    vRole = aRole;

    float revealEdge = uBuildProgress * 1.06;
    float appear = smoothstep(aReveal - 0.06, aReveal + 0.02, revealEdge);
    vAppear = appear;

    float distToFront = abs(revealEdge - aReveal);
    float frontier = (1.0 - smoothstep(0.0, 0.065, distToFront)) * appear * step(uBuildProgress, 0.985);
    vFrontier = frontier;

    float waveY = mix(-2.8, 3.4, clamp(uPulseAge * 0.85, 0.0, 1.0));
    float waveHit = exp(-pow((position.y - waveY) * 2.2, 2.0)) * step(0.001, uPulseAge) * (1.0 - smoothstep(0.9, 1.5, uPulseAge));

    float shimmer = 0.5 + 0.5 * sin(uTime * 1.8 + aPhase + uv.x * 2.0);
    vBoost = shimmer * 0.14 + frontier * 0.65 + waveHit * 0.80;

    vec3 pos = position;
    if (aRole >= 1.0) {
      float sway = sin(uTime * 1.1 + position.y * 1.5 + aPhase) * 0.006;
      pos.x += sway;
      pos.z += cos(uTime * 1.0 + position.y * 1.3 + aPhase) * 0.006;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const BAND_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uStripTex;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAppear;
  varying float vFrontier;
  varying float vBoost;
  varying float vAlphaScale;
  varying float vRole;

  void main() {
    if (vAppear < 0.04) discard;

    vec4 tex = texture2D(uStripTex, vUv);
    if (tex.a < 0.22) discard;

    float crisp = smoothstep(0.20, 0.54, tex.a);
    if (crisp < 0.08) discard;

    vec3 frontierCol = vec3(0.88, 1.0, 0.96);
    vec3 baseCol = mix(vColor, frontierCol, clamp(vFrontier * 0.85, 0.0, 1.0));
    // Dim inner depth layer cleanly without sorting issues
    float depthShade = vRole > 1.5 && vRole < 2.5 ? vAlphaScale : 1.0;
    vec3 finalCol = baseCol * depthShade * (1.14 + vBoost);

    gl_FragColor = vec4(finalCol, crisp * vAppear);
  }
`;

const GARLAND_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uStripTex;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAppear;
  varying float vFrontier;
  varying float vBoost;

  void main() {
    if (vAppear < 0.03) discard;

    vec4 tex = texture2D(uStripTex, vUv);
    float textMask = smoothstep(0.20, 0.56, tex.a);

    // Soft glowing crimson ribbon backdrop + vivid glowing red name text
    float ribbonBand = smoothstep(0.0, 0.15, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
    float backdropAlpha = 0.22 * ribbonBand;
    float outAlpha = max(backdropAlpha, textMask) * vAppear;
    if (outAlpha < 0.02) discard;

    vec3 ribbonCol = vColor * 1.15;
    vec3 textCol = mix(vColor, vec3(1.0, 0.85, 0.88), 0.16) * (1.45 + vBoost);
    vec3 frontierCol = vec3(1.0, 0.90, 0.92);

    vec3 col = mix(ribbonCol, textCol, textMask);
    col = mix(col, frontierCol, clamp(vFrontier * 0.75, 0.0, 1.0));

    gl_FragColor = vec4(col, outAlpha);
  }
`;

const ORNAMENT_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aReveal;
  attribute float aPhase;

  uniform float uTime;
  uniform float uBuildProgress;
  uniform float uPixelRatio;
  uniform float uPulseAge;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    vColor = color;
    float revealEdge = uBuildProgress * 1.05;
    float appear = smoothstep(aReveal - 0.055, aReveal + 0.015, revealEdge);

    float twinkle = 0.5 + 0.5 * sin(uTime * 3.6 + aPhase);
    vTwinkle = twinkle;
    vAlpha = appear * (0.55 + 0.45 * twinkle);

    float waveY = mix(-2.8, 3.4, clamp(uPulseAge * 0.85, 0.0, 1.0));
    float waveHit = exp(-pow((position.y - waveY) * 2.2, 2.0)) * step(0.001, uPulseAge) * (1.0 - smoothstep(0.9, 1.5, uPulseAge));

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float basePt = aSize * (1.0 + waveHit * 0.45) * (68.0 / max(1.2, -mvPosition.z));
    gl_PointSize = clamp(basePt * uPixelRatio, 2.5, 14.0) * appear;
  }
`;

const ORNAMENT_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    if (vAlpha < 0.02) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 1.9);
    vec3 col = mix(vColor, vec3(1.0), pow(core, 4.0) * 0.65) * (1.1 + vTwinkle * 0.4);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

function createBufferGeometryFromBands(data: NameBandMeshData): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
  geom.setAttribute('color', new THREE.BufferAttribute(data.colors, 3));
  geom.setAttribute('aReveal', new THREE.BufferAttribute(data.revealThresholds, 1));
  geom.setAttribute('aPhase', new THREE.BufferAttribute(data.phases, 1));
  geom.setAttribute('aRole', new THREE.BufferAttribute(data.roles, 1));
  geom.setAttribute('aAlphaScale', new THREE.BufferAttribute(data.alphaScales, 1));
  geom.setIndex(new THREE.BufferAttribute(data.indices, 1));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function createSoftGlowSpriteTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.32, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const GiftBox3D: React.FC<{
  spec: GiftBoxSpec;
  runtime: CardRuntime;
  buildProgressRef: React.MutableRefObject<number>;
}> = ({ spec, runtime, buildProgressRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [w, h, d] = spec.size;
  const [cx, baseY, cz] = spec.center;

  useCardFrame(runtime, () => {
    if (!groupRef.current) return;
    const vis = THREE.MathUtils.smoothstep(
      buildProgressRef.current,
      spec.revealThreshold - 0.06,
      spec.revealThreshold + 0.10
    );
    const s = Math.max(0.0001, vis);
    groupRef.current.scale.setScalar(s);
    groupRef.current.visible = vis > 0.01;
  });

  return (
    <group
      ref={groupRef}
      position={[cx, baseY + h * 0.5, cz]}
      rotation={[0, spec.yaw, 0]}
    >
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={spec.boxColor} roughness={0.38} metalness={0.12} />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 0.18, h * 1.02, d * 1.03]} />
        <meshStandardMaterial
          color={spec.ribbonColor}
          emissive={spec.ribbonColor}
          emissiveIntensity={0.22}
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[w * 1.03, h * 1.02, d * 0.18]} />
        <meshStandardMaterial
          color={spec.ribbonColor}
          emissive={spec.ribbonColor}
          emissiveIntensity={0.22}
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[-w * 0.14, h * 0.5 + 0.032, 0]} rotation={[0.2, 0.3, 0.35]}>
        <torusGeometry args={[0.042, 0.014, 10, 20]} />
        <meshStandardMaterial
          color={spec.ribbonColor}
          emissive={spec.ribbonColor}
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh position={[w * 0.14, h * 0.5 + 0.032, 0]} rotation={[0.2, -0.3, -0.35]}>
        <torusGeometry args={[0.042, 0.014, 10, 20]} />
        <meshStandardMaterial
          color={spec.ribbonColor}
          emissive={spec.ribbonColor}
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  );
};

export const NameTreeMesh: React.FC<NameTreeMeshProps> = ({
  config,
  runtime,
  buildProgressRef,
  pulseTimeRef,
  onMetricsChange,
}) => {
  const { gl } = useThree();
  const starGroupRef = useRef<THREE.Group>(null);
  const starHaloRef = useRef<THREE.Sprite>(null);
  const floorGlowRef = useRef<THREE.Mesh>(null);

  const qualityMultiplier = useMemo(() => {
    if (runtime.quality === 'low') return 0.55;
    if (runtime.quality === 'medium') return 0.80;
    return 1.0;
  }, [runtime.quality]);

  // High-DPI proportional strip texture from typed personName
  const stripInfo = useMemo(() => {
    const info = createNameStripTexture(config.personName);
    info.texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return info;
  }, [config.personName, gl]);

  useEffect(() => {
    return () => {
      stripInfo.texture.dispose();
    };
  }, [stripInfo]);

  // Build deterministic 3D curved text rings + helical red name ribbon
  const treeData = useMemo(() => {
    return buildNameTreeGeometry(config, qualityMultiplier, stripInfo.tileAspect);
  }, [
    config.personName,
    config.treeHeight,
    config.treeRadius,
    config.tierCount,
    config.glyphDensity,
    config.glyphSize,
    config.foliageColor,
    config.foliageHighlightColor,
    config.garlandEnabled,
    config.garlandColor,
    config.garlandTurns,
    config.ornamentDensity,
    config.giftsEnabled,
    qualityMultiplier,
    stripInfo.tileAspect,
  ]);

  useEffect(() => {
    onMetricsChange?.(treeData.metrics);
  }, [treeData.metrics, onMetricsChange]);

  const treeBandGeometry = useMemo(
    () => createBufferGeometryFromBands(treeData.bands),
    [treeData.bands]
  );

  const garlandRibbonGeometry = useMemo(() => {
    if (treeData.garlandRibbon.vertexCount === 0) return null;
    return createBufferGeometryFromBands(treeData.garlandRibbon);
  }, [treeData.garlandRibbon]);

  useEffect(() => {
    return () => {
      treeBandGeometry.dispose();
    };
  }, [treeBandGeometry]);

  useEffect(() => {
    return () => {
      garlandRibbonGeometry?.dispose();
    };
  }, [garlandRibbonGeometry]);

  const bandMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBuildProgress: { value: 1 },
        uPulseAge: { value: 0 },
        uStripTex: { value: stripInfo.texture },
      },
      vertexShader: BAND_VERTEX_SHADER,
      fragmentShader: BAND_FRAGMENT_SHADER,
      vertexColors: true,
      transparent: false,
      depthWrite: true,
      depthTest: true,
      side: THREE.FrontSide,
    });
  }, [stripInfo.texture]);

  useEffect(() => {
    return () => {
      bandMaterial.dispose();
    };
  }, [bandMaterial]);

  const garlandMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBuildProgress: { value: 1 },
        uPulseAge: { value: 0 },
        uStripTex: { value: stripInfo.texture },
      },
      vertexShader: BAND_VERTEX_SHADER,
      fragmentShader: GARLAND_FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
    });
  }, [stripInfo.texture]);

  useEffect(() => {
    return () => {
      garlandMaterial.dispose();
    };
  }, [garlandMaterial]);

  // Ornaments geometry & material
  const ornamentGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(treeData.ornaments.positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(treeData.ornaments.colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(treeData.ornaments.sizes, 1));
    geom.setAttribute('aReveal', new THREE.BufferAttribute(treeData.ornaments.revealThresholds, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(treeData.ornaments.twinklePhases, 1));
    return geom;
  }, [treeData.ornaments]);

  useEffect(() => {
    return () => {
      ornamentGeometry.dispose();
    };
  }, [ornamentGeometry]);

  const ornamentMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBuildProgress: { value: 1 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uPulseAge: { value: 0 },
      },
      vertexShader: ORNAMENT_VERTEX_SHADER,
      fragmentShader: ORNAMENT_FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      ornamentMaterial.dispose();
    };
  }, [ornamentMaterial]);

  const star3DGeometry = useMemo(() => createStar3DGeometry(), []);
  useEffect(() => {
    return () => {
      star3DGeometry.dispose();
    };
  }, [star3DGeometry]);

  const starHaloTex = useMemo(
    () => createSoftGlowSpriteTexture('rgba(255, 250, 200, 0.92)', 'rgba(253, 224, 71, 0.28)'),
    []
  );
  const floorGlowTex = useMemo(
    () => createSoftGlowSpriteTexture('rgba(52, 211, 153, 0.28)', 'rgba(16, 185, 129, 0.08)'),
    []
  );

  useEffect(() => {
    return () => {
      starHaloTex.dispose();
      floorGlowTex.dispose();
    };
  }, [starHaloTex, floorGlowTex]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (pulseTimeRef.current > 0) {
      pulseTimeRef.current += deltaSeconds;
      if (pulseTimeRef.current > 1.6) {
        pulseTimeRef.current = 0;
      }
    }

    bandMaterial.uniforms.uTime.value = elapsedSeconds;
    bandMaterial.uniforms.uBuildProgress.value = buildProgressRef.current;
    bandMaterial.uniforms.uPulseAge.value = pulseTimeRef.current;

    garlandMaterial.uniforms.uTime.value = elapsedSeconds;
    garlandMaterial.uniforms.uBuildProgress.value = buildProgressRef.current;
    garlandMaterial.uniforms.uPulseAge.value = pulseTimeRef.current;

    ornamentMaterial.uniforms.uTime.value = elapsedSeconds;
    ornamentMaterial.uniforms.uBuildProgress.value = buildProgressRef.current;
    ornamentMaterial.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    ornamentMaterial.uniforms.uPulseAge.value = pulseTimeRef.current;

    if (starGroupRef.current) {
      const starVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.78, 0.94);
      const pulse = 1 + Math.sin(elapsedSeconds * 2.5) * 0.06;
      starGroupRef.current.scale.setScalar(Math.max(0.0001, starVis * pulse));
      starGroupRef.current.rotation.y = elapsedSeconds * 0.65;
      starGroupRef.current.position.y =
        treeData.metrics.starY + Math.sin(elapsedSeconds * 2.0) * 0.015;
    }

    if (starHaloRef.current) {
      const starVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.78, 0.94);
      const pulse = 1 + Math.sin(elapsedSeconds * 2.5) * 0.08;
      starHaloRef.current.scale.setScalar(0.98 * pulse * starVis);
      starHaloRef.current.material.opacity = 0.75 * starVis;
    }

    if (floorGlowRef.current) {
      const floorVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.05, 0.45);
      const matFloor = floorGlowRef.current.material as THREE.MeshBasicMaterial;
      matFloor.opacity = 0.65 * floorVis;
    }
  });

  const { metrics } = treeData;

  return (
    <group>
      {/* 3D Conical Name Bands (Trunk + Outer & Inner Pine Foliage) */}
      <mesh geometry={treeBandGeometry} material={bandMaterial} frustumCulled={false} />

      {/* 3D Helical Red Name Ribbon Wrapping Around the Tree */}
      {config.garlandEnabled && garlandRibbonGeometry && (
        <mesh geometry={garlandRibbonGeometry} material={garlandMaterial} frustumCulled={false} />
      )}

      {/* Twinkling Jewel Fairy Lights */}
      {treeData.ornaments.count > 0 && (
        <points geometry={ornamentGeometry} material={ornamentMaterial} frustumCulled={false} />
      )}

      {/* Faceted 3D Crown Star + Halo */}
      {config.starEnabled && (
        <>
          <group ref={starGroupRef} position={[0, metrics.starY, 0]}>
            <mesh geometry={star3DGeometry} scale={[0.45, 0.45, 0.65]} rotation={[0, 0, Math.PI]}>
              <meshStandardMaterial
                color={config.starColor}
                emissive={config.starColor}
                emissiveIntensity={1.15}
                roughness={0.22}
                metalness={0.38}
              />
            </mesh>
          </group>
          <sprite ref={starHaloRef} position={[0, metrics.starY, 0]}>
            <spriteMaterial
              map={starHaloTex}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              color={config.starColor}
            />
          </sprite>
        </>
      )}

      {/* 3D Gift Boxes Around Tree Base */}
      {treeData.giftBoxes.map((box, idx) => (
        <GiftBox3D
          key={idx}
          spec={box}
          runtime={runtime}
          buildProgressRef={buildProgressRef}
        />
      ))}

      {/* Ground Light Disc */}
      <mesh
        ref={floorGlowRef}
        position={[0, metrics.baseY - 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[metrics.treeRadius * 2.8, metrics.treeRadius * 2.8]} />
        <meshBasicMaterial
          map={floorGlowTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color={config.foliageHighlightColor}
        />
      </mesh>
    </group>
  );
};
