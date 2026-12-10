export const wishCardFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.004) discard;
    gl_FragColor = vec4(tex.rgb * uColor, tex.a * uOpacity);
  }
`;

export const crimsonBackdropVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const crimsonBackdropFragmentShader = `
  uniform vec3 uCenterColor;
  uniform vec3 uEdgeColor;
  uniform float uAspect;
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 centered = vUv - vec2(0.5, 0.56);
    centered.x *= max(1.0, uAspect * 0.72);
    float dist = length(centered) * 1.42;
    float radial = smoothstep(0.0, 1.08, dist);
    vec3 col = mix(uCenterColor, uEdgeColor, pow(radial, 1.15));
    // Subtle 8-bit dither eliminates gradient banding
    col += (hash12(gl_FragCoord.xy) - 0.5) * (1.0 / 255.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const glowDotVertexShader = `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aTwinkle;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBaseSize;

  varying float vAlpha;

  void main() {
    float shimmer = 0.86 + 0.14 * sin(uTime * 3.4 + aTwinkle);
    vAlpha = aAlpha * shimmer;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPosition.z);
    gl_PointSize = clamp(aSize * uBaseSize * uPixelRatio * (10.5 / dist), 1.5, 58.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const glowDotFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSoftness;

  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float r = length(p);
    if (r > 0.5) discard;
    float core = 1.0 - smoothstep(0.18, 0.48, r);
    float halo = exp(-r * r * mix(16.0, 7.5, uSoftness)) * 0.55;
    float alpha = clamp((core + halo) * vAlpha * uOpacity, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const starSparkleVertexShader = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPixelRatio * (11.0 / dist), 2.0, 64.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const starSparkleFragmentShader = `
  uniform float uOpacity;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 p = (gl_PointCoord - vec2(0.5)) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;
    // Four-point star rays + bright core
    float crossRay = exp(-abs(p.x) * 8.5) * exp(-abs(p.y) * 2.2)
                   + exp(-abs(p.y) * 8.5) * exp(-abs(p.x) * 2.2);
    float core = exp(-d * d * 12.0);
    float alpha = clamp((core * 1.1 + crossRay * 0.85) * vAlpha * uOpacity, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.65), alpha);
  }
`;
