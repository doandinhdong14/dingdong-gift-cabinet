import * as THREE from 'three';

/**
 * Generates a softly beveled cylinder via LatheGeometry for plush, appetizing cake tiers.
 */
export function createBeveledCakeTierGeometry(
  radius: number,
  height: number,
  bevel = 0.035,
  radialSegments = 48
): THREE.LatheGeometry {
  const halfH = height * 0.5;
  const rInner = Math.max(0.05, radius - bevel);
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfH),
    new THREE.Vector2(rInner, -halfH),
    new THREE.Vector2(radius - bevel * 0.25, -halfH + bevel * 0.25),
    new THREE.Vector2(radius, -halfH + bevel),
    new THREE.Vector2(radius, halfH - bevel),
    new THREE.Vector2(radius - bevel * 0.25, halfH - bevel * 0.25),
    new THREE.Vector2(rInner, halfH),
    new THREE.Vector2(0, halfH),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted porcelain pedestal cake stand (wide flared base, turned stem, beveled platter).
 * Origin y=0 sits at the top surface of the platter where the cake rests.
 */
export function createCakeStandGeometry(
  platterRadius = 1.24,
  standHeight = 0.56,
  radialSegments = 56
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    // Bottom center of foot
    new THREE.Vector2(0, -standHeight),
    new THREE.Vector2(0.56, -standHeight),
    new THREE.Vector2(0.60, -standHeight + 0.025),
    new THREE.Vector2(0.57, -standHeight + 0.065),
    new THREE.Vector2(0.38, -standHeight + 0.11),
    // Slim elegant stem with decorative collar
    new THREE.Vector2(0.16, -standHeight + 0.19),
    new THREE.Vector2(0.13, -standHeight + 0.29),
    new THREE.Vector2(0.20, -standHeight + 0.34),
    new THREE.Vector2(0.14, -standHeight + 0.39),
    new THREE.Vector2(0.24, -0.095),
    // Underside flare to platter rim
    new THREE.Vector2(platterRadius * 0.72, -0.065),
    new THREE.Vector2(platterRadius - 0.03, -0.055),
    new THREE.Vector2(platterRadius, -0.025),
    new THREE.Vector2(platterRadius, 0.018),
    new THREE.Vector2(platterRadius - 0.025, 0.038),
    // Subtle recessed platter dish top
    new THREE.Vector2(platterRadius - 0.09, 0.012),
    new THREE.Vector2(0, 0.008),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an arch-shaped bell-jar glass dome (vertical lower wall + rounded hemispherical crown).
 * Base sits at y = 0, total height = wallHeight + domeRadius.
 */
export function createGlassDomeGeometry(
  radius = 1.52,
  wallHeight = 1.18,
  radialSegments = 64
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  // Subtle rounded bottom lip
  pts.push(new THREE.Vector2(radius + 0.045, 0.0));
  pts.push(new THREE.Vector2(radius + 0.05, 0.035));
  pts.push(new THREE.Vector2(radius, 0.075));

  // Vertical glass wall up to arch shoulder
  const wallSteps = 6;
  for (let i = 1; i <= wallSteps; i++) {
    const t = i / wallSteps;
    pts.push(new THREE.Vector2(radius, 0.075 + t * (wallHeight - 0.075)));
  }

  // Smooth hemispherical crown
  const arcSteps = 22;
  for (let i = 1; i <= arcSteps; i++) {
    const theta = (i / arcSteps) * (Math.PI * 0.5);
    const r = Math.cos(theta) * radius;
    const y = wallHeight + Math.sin(theta) * radius;
    pts.push(new THREE.Vector2(Math.max(0.0001, r), y));
  }

  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a glossy whipped-cream icing cap with organic 3D scalloped drips around the cake edge.
 * Top cap sits at y = 0, drips hang downward (y < 0).
 */
export function createIcingDripGeometry(
  radius = 0.895,
  capThickness = 0.11,
  dripCount = 14,
  seed = 30
): THREE.BufferGeometry {
  const radialSegments = 96;
  const verticalSegments = 10;

  // Deterministic wavy drip profile per angle
  const dripLengthAtAngle = (angle: number): number => {
    const s1 = Math.sin(angle * dripCount + seed * 0.37);
    const s2 = Math.cos(angle * (dripCount * 0.5) + seed * 1.13);
    const s3 = Math.sin(angle * (dripCount * 1.5) - seed * 0.71);
    const wave = 0.5 + 0.32 * s1 + 0.14 * s2 + 0.08 * s3;
    return 0.11 + Math.max(0, wave) * 0.27;
  };

  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  // 1. Top dome cap (center vertex + ring vertices)
  const topCenterIdx = 0;
  positions.push(0, capThickness + 0.018, 0);
  normals.push(0, 1, 0);

  const topRings = 5;
  for (let r = 1; r <= topRings; r++) {
    const frac = r / topRings;
    const ringR = radius * frac;
    // Slight pillow dome curve near outer edge
    const edgeDrop = Math.pow(frac, 4.2) * 0.032;
    const y = capThickness + 0.018 - edgeDrop;
    for (let s = 0; s <= radialSegments; s++) {
      const angle = (s / radialSegments) * Math.PI * 2;
      const x = Math.cos(angle) * ringR;
      const z = Math.sin(angle) * ringR;
      positions.push(x, y, z);
      normals.push(Math.cos(angle) * 0.15 * frac, 1, Math.sin(angle) * 0.15 * frac);
    }
  }

  const ringStride = radialSegments + 1;
  // Connect top center to first ring
  for (let s = 0; s < radialSegments; s++) {
    indices.push(topCenterIdx, 1 + s + 1, 1 + s);
  }
  // Connect top rings
  for (let r = 1; r < topRings; r++) {
    const rowA = 1 + (r - 1) * ringStride;
    const rowB = 1 + r * ringStride;
    for (let s = 0; s < radialSegments; s++) {
      const a = rowA + s;
      const b = rowA + s + 1;
      const c = rowB + s;
      const d = rowB + s + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // 2. Hanging scalloped drip skirt starting from outer edge of top cap
  const skirtStartIdx = positions.length / 3;
  const topEdgeY = capThickness - 0.014;

  for (let v = 0; v <= verticalSegments; v++) {
    const t = v / verticalSegments;
    // Bulge slightly near bottom tip of each drip for glossy droplet look
    const bulge = Math.sin(t * Math.PI) * 0.022 + (t > 0.72 ? Math.sin((t - 0.72) / 0.28 * Math.PI) * 0.014 : 0);
    // Taper inward tightly at the very bottom so drips tuck cleanly into the cake wall
    const inward = t > 0.85 ? ((t - 0.85) / 0.15) * 0.025 : 0;
    const currentR = radius + bulge - inward;

    for (let s = 0; s <= radialSegments; s++) {
      const angle = (s / radialSegments) * Math.PI * 2;
      const maxDrip = dripLengthAtAngle(angle);
      const y = topEdgeY - t * maxDrip;
      const x = Math.cos(angle) * currentR;
      const z = Math.sin(angle) * currentR;
      positions.push(x, y, z);
      normals.push(Math.cos(angle), -0.05 * t, Math.sin(angle));
    }
  }

  // Connect outer top ring to first skirt row
  const lastTopRow = 1 + (topRings - 1) * ringStride;
  for (let s = 0; s < radialSegments; s++) {
    const a = lastTopRow + s;
    const b = lastTopRow + s + 1;
    const c = skirtStartIdx + s;
    const d = skirtStartIdx + s + 1;
    indices.push(a, b, c);
    indices.push(b, d, c);
  }

  // Connect skirt rows
  for (let v = 0; v < verticalSegments; v++) {
    const rowA = skirtStartIdx + v * ringStride;
    const rowB = skirtStartIdx + (v + 1) * ringStride;
    for (let s = 0; s < radialSegments; s++) {
      const a = rowA + s;
      const b = rowA + s + 1;
      const c = rowB + s;
      const d = rowB + s + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted 3D teardrop party balloon with a small bottom tie knot.
 */
export function createBalloonGeometry(
  widthRadius = 0.22,
  height = 0.44,
  radialSegments = 28
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    // Knot at bottom
    new THREE.Vector2(0.0, -height * 0.56),
    new THREE.Vector2(0.028, -height * 0.54),
    new THREE.Vector2(0.012, -height * 0.49),
    // Tapered lower neck
    new THREE.Vector2(widthRadius * 0.36, -height * 0.38),
    new THREE.Vector2(widthRadius * 0.68, -height * 0.20),
    // Plump belly & crown
    new THREE.Vector2(widthRadius * 0.94, -height * 0.02),
    new THREE.Vector2(widthRadius * 1.0, height * 0.14),
    new THREE.Vector2(widthRadius * 0.88, height * 0.30),
    new THREE.Vector2(widthRadius * 0.56, height * 0.42),
    new THREE.Vector2(0.0001, height * 0.46),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a curved ribbon-like 3D confetti piece so it catches highlights when fluttering.
 */
export function createCurvedConfettiGeometry(width = 0.075, length = 0.14): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, length, 1, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const normY = y / (length * 0.5);
    // Gentle S-curve camber
    pos.setZ(i, Math.sin(normY * Math.PI * 0.85) * 0.016);
  }
  geo.computeVertexNormals();
  return geo;
}
