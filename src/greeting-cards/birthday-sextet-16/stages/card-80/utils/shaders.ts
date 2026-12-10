import * as THREE from 'three';
import { flipUvVertexShader } from '../../../shared/motionAndShaders';

const neonTextCoreFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    float crispAlpha = smoothstep(0.06, 0.72, tex.a);
    if (crispAlpha < 0.01) discard;
    gl_FragColor = vec4(tex.rgb * uColor, crispAlpha * uOpacity);
  }
`;

const neonTextHaloFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uGlowIntensity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002 || uGlowIntensity <= 0.001) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.003) discard;

    float energy = clamp(uGlowIntensity, 0.0, 2.5) * 0.92;
    float haloAlpha = clamp(tex.a * 1.05, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(uColor * energy, haloAlpha);
  }
`;

const polaroidFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.01) discard;
    gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
  }
`;

export function createNeonTextCoreMaterial(
  texture: THREE.Texture,
  color = '#FFF6FA',
  opacity = 1.0
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: neonTextCoreFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

export function createNeonTextHaloMaterial(
  texture: THREE.Texture,
  glowColor = '#FF4DA6',
  opacity = 1.0,
  glowIntensity = 1.38
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uColor: { value: new THREE.Color(glowColor) },
      uOpacity: { value: opacity },
      uGlowIntensity: { value: glowIntensity },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: neonTextHaloFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createPolaroidCardMaterial(
  texture: THREE.Texture,
  opacity = 1.0
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uOpacity: { value: opacity },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: polaroidFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    blending: THREE.NormalBlending,
  });
}
