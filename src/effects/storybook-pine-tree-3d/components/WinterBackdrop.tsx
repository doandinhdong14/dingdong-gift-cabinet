import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';

export interface WinterBackdropProps {
  skyTopColor: string;
  skyHorizonColor: string;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;

  varying vec3 vWorldDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float valueNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  void main() {
    float h = clamp(vWorldDir.y, -0.35, 1.0);

    // Smooth vertical winter mist gradient: dusty slate-blue above -> misty pale horizon
    float horizonMix = smoothstep(0.62, -0.06, h);
    vec3 skyCol = mix(uTopColor, uHorizonColor, pow(horizonMix, 1.15));

    // Soft painterly gouache clouds & fine canvas paper grain
    float softCloud = valueNoise(vWorldDir * 4.2 + vec3(1.7, 0.4, 2.3));
    float fineGrain = valueNoise(vWorldDir * 42.0);
    skyCol *= 0.97 + 0.045 * softCloud + 0.025 * fineGrain;

    // Gentle misty glow subtly brighter behind the tree center horizon
    float belowHorizon = smoothstep(-0.04, -0.34, h);
    skyCol = mix(skyCol, uTopColor * 0.92, belowHorizon * 0.55);

    gl_FragColor = vec4(skyCol, 1.0);
    #include <colorspace_fragment>
  }
`;

export const WinterBackdrop: React.FC<WinterBackdropProps> = ({
  skyTopColor,
  skyHorizonColor,
}) => {
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTopColor: { value: new THREE.Color(skyTopColor) },
        uHorizonColor: { value: new THREE.Color(skyHorizonColor) },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    });
  }, []);

  useEffect(() => {
    skyMaterial.uniforms.uTopColor.value.set(skyTopColor);
    skyMaterial.uniforms.uHorizonColor.value.set(skyHorizonColor);
  }, [skyMaterial, skyTopColor, skyHorizonColor]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  return (
    <mesh material={skyMaterial} renderOrder={-10}>
      <sphereGeometry args={[48, 36, 24]} />
    </mesh>
  );
};
