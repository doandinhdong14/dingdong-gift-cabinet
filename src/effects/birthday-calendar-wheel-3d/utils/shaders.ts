export const backdropVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const backdropFragmentShader = /* glsl */ `
  uniform vec3 uEdgeColor;
  uniform vec3 uCenterColor;
  uniform vec3 uSpotlightColor;
  uniform float uAspect;
  uniform float uLockGlow;
  uniform float uTime;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 centered = vUv - vec2(0.5, 0.5);
    centered.x *= max(1.0, uAspect * 0.72);
    float dist = length(centered) * 1.45;
    float radial = smoothstep(0.0, 1.12, dist);

    vec3 col = mix(uCenterColor, uEdgeColor, pow(radial, 1.18));

    // Soft warm amber spotlight bloom centered slightly below middle where the date locks
    vec2 spotCenter = vUv - vec2(0.5, 0.47);
    spotCenter.x *= max(0.85, uAspect * 0.85);
    float spotDist = length(spotCenter);
    float breathe = 0.94 + 0.06 * sin(uTime * 1.8);
    float halo = exp(-spotDist * spotDist * 13.5) * uLockGlow * breathe;
    float outerHalo = exp(-spotDist * spotDist * 4.2) * uLockGlow * 0.34;
    col += uSpotlightColor * (halo * 0.58 + outerHalo);

    // Subtle 8-bit dither to prevent gradient banding
    col += (hash12(gl_FragCoord.xy) - 0.5) * (1.0 / 255.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const spotlightRaysVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const spotlightRaysFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0 || uIntensity <= 0.005) discard;

    float angle = atan(p.y, p.x);
    float rays = 0.5 + 0.5 * sin(angle * 10.0 + uTime * 0.45) * cos(angle * 6.0 - uTime * 0.32);
    float core = exp(-r * r * 5.6);
    float softRay = exp(-r * 2.4) * pow(rays, 1.8) * 0.38;
    float edgeFade = 1.0 - smoothstep(0.55, 1.0, r);

    float alpha = (core * 0.72 + softRay) * edgeFade * uIntensity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const shockwaveVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const shockwaveFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uProgress;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.005) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ringRadius = mix(0.12, 0.92, uProgress);
    float ring = exp(-pow((r - ringRadius) * 16.0, 2.0));
    float innerRing = exp(-pow((r - ringRadius * 0.68) * 20.0, 2.0)) * 0.55;
    float alpha = (ring + innerRing) * (1.0 - uProgress) * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const starSparkleVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float twinkle = 0.38 + 0.62 * pow(0.5 + 0.5 * sin(uTime * aSpeed + aPhase), 2.2);
    vAlpha = aAlpha * twinkle;
    vColor = aColor;

    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase) * 0.14;
    pos.x += cos(uTime * 0.35 + aPhase * 1.3) * 0.1;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.0, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPixelRatio * (10.5 / dist) * (0.7 + 0.35 * twinkle), 2.0, 60.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const starSparkleFragmentShader = /* glsl */ `
  uniform float uOpacity;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 p = (gl_PointCoord - vec2(0.5)) * 2.0;
    float d = length(p);
    if (d > 1.0) discard;

    // Sharp 4-point diamond star rays + luminous core matching the reference video sparkles
    float rayH = exp(-abs(p.y) * 9.5) * exp(-abs(p.x) * 1.9);
    float rayV = exp(-abs(p.x) * 9.5) * exp(-abs(p.y) * 1.9);
    float core = exp(-d * d * 18.0);
    float halo = exp(-d * d * 4.5) * 0.32;

    float alpha = clamp((rayH + rayV + core + halo) * vAlpha * uOpacity, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const wishCardFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uTint;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.004) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.005) discard;
    gl_FragColor = vec4(tex.rgb * uTint, tex.a * uOpacity);
  }
`;
