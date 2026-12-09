/**
 * Self-contained math & shader primitives inside the portable greeting card folder.
 */

export function getWrapBounds(cloudHeight: number, buffer = 2.5): { yMin: number; span: number } {
  const safeHeight = Math.max(0.5, cloudHeight);
  const safeBuffer = Math.max(0, buffer);
  return {
    yMin: -safeHeight / 2 - safeBuffer,
    span: safeHeight + safeBuffer * 2,
  };
}

export function wrapY(
  baseY: number,
  driftOffset: number,
  cloudHeight: number,
  buffer = 2.5
): number {
  const { yMin, span } = getWrapBounds(cloudHeight, buffer);
  const shifted = baseY + driftOffset - yMin;
  return (((shifted % span) + span) % span) + yMin;
}

export const flipUvVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
