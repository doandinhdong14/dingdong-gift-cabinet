import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useEffectFrame, type EffectRuntime } from '../../../runtime';
import { getHeartGeometry, wrapY } from '../../../shared/motionAndShaders';
import type { UniverseItemLayout } from '../utils/universeLayout';
import type { Card80Phase } from './SparkleHeartTransition';

export interface Hearts3DFieldProps {
  items: UniverseItemLayout[];
  runtime: EffectRuntime;
  heartColor: string;
  heartScale: number;
  heartSpinSpeed: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudHeight: number;
  wrapBuffer: number;
  phaseRef: React.MutableRefObject<Card80Phase>;
  holdProgressRef: React.MutableRefObject<number>;
  burstAgeRef: React.MutableRefObject<number>;
  gatherCenter: [number, number, number];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const Hearts3DField: React.FC<Hearts3DFieldProps> = ({
  items,
  runtime,
  heartColor,
  heartScale,
  heartSpinSpeed,
  driftEnabled,
  driftSpeed,
  cloudHeight,
  wrapBuffer,
  phaseRef,
  holdProgressRef,
  burstAgeRef,
  gatherCenter,
}) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const driftOffsetRef = useRef<number>(0);
  const { camera } = useThree();

  useEffect(() => {
    driftOffsetRef.current = 0;
  }, [runtime.runId]);

  const geometry = useMemo(() => getHeartGeometry(), []);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: heartColor || '#FF2E08',
      emissive: heartColor || '#FF2E08',
      emissiveIntensity: 0.46,
      roughness: 0.34,
      metalness: 0.06,
      side: THREE.FrontSide,
    });
  }, [heartColor]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  const tempMat = useMemo(() => new THREE.Matrix4(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempEuler = useMemo(() => new THREE.Euler(), []);
  const tempScale = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);
  const camUp = useMemo(() => new THREE.Vector3(), []);
  const camFwd = useMemo(() => new THREE.Vector3(), []);
  const centerVec = useMemo(() => new THREE.Vector3(), []);

  useEffectFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!instancedRef.current || items.length === 0) return;

    const phase = phaseRef.current;
    const hp = holdProgressRef.current;
    const burstAge = burstAgeRef.current;

    if (driftEnabled && !runtime.reducedMotion) {
      driftOffsetRef.current += driftSpeed * deltaSeconds;
    }

    const halfSpan = cloudHeight * 0.5 + wrapBuffer;
    const t = runtime.reducedMotion ? 0 : elapsedSeconds;

    // Camera-aligned basis at gatherCenter so border hearts trace the flat-to-viewer sparkle heart
    centerVec.set(gatherCenter[0], gatherCenter[1], gatherCenter[2]);
    camFwd.subVectors(camera.position, centerVec).normalize();
    camRight.crossVectors(camera.up, camFwd).normalize();
    camUp.crossVectors(camFwd, camRight).normalize();
    const camYaw = Math.atan2(camFwd.x, camFwd.z);

    // Smooth blend factor: 1 on contour during hold/ready, explodes during burst, settles to 0 in transitioned
    const contourBlend =
      phase === 'bursting'
        ? Math.max(0, 1 - Math.min(1, burstAge / 1.15))
        : phase === 'transitioned'
        ? 0
        : hp;

    const burstExpand =
      phase === 'bursting' ? Math.sin(Math.min(1, burstAge / 1.1) * Math.PI) * 3.8 : 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const wrappedY = wrapY(item.position[1], driftOffsetRef.current, cloudHeight, wrapBuffer);

      const amp = runtime.reducedMotion ? 0 : 0.11;
      const dy = Math.sin(t * item.floatSpeed + item.phase) * amp;
      const dx = Math.cos(t * item.floatSpeed * 0.78 + item.phase) * (amp * 0.35);

      const driftX = item.position[0] + dx;
      const driftY = wrappedY + dy;
      const driftZ = item.position[2];

      const bottomFade = smoothstep(-halfSpan, -halfSpan + 1.2, driftY);
      const topFade = 1.0 - smoothstep(halfSpan - 1.2, halfSpan, driftY);
      const edgeFade = Math.max(0, Math.min(1, bottomFade * topFade));

      // Contour position aligned cleanly to the camera view plane around SparkleHeartTransition
      const beat = phase === 'ready' && !runtime.reducedMotion ? 1 + 0.04 * Math.sin(t * 4.5) : 1;
      const gxLocal = item.gatherPosition[0] * beat;
      const gyLocal = item.gatherPosition[1] * beat;
      const gzLocal = item.gatherPosition[2];

      const radialLen = Math.max(0.2, Math.hypot(gxLocal, gyLocal));
      const bx = (gxLocal / radialLen) * burstExpand;
      const by = (gyLocal / radialLen) * burstExpand;
      const bz = burstExpand * 0.9;

      const cx =
        centerVec.x +
        camRight.x * (gxLocal + bx) +
        camUp.x * (gyLocal + by) +
        camFwd.x * (gzLocal + bz);
      const cy =
        centerVec.y +
        camRight.y * (gxLocal + bx) +
        camUp.y * (gyLocal + by) +
        camFwd.y * (gzLocal + bz);
      const cz =
        centerVec.z +
        camRight.z * (gxLocal + bx) +
        camUp.z * (gyLocal + by) +
        camFwd.z * (gzLocal + bz);

      const ease = contourBlend * contourBlend * (3 - 2 * contourBlend);
      tempPos.set(
        THREE.MathUtils.lerp(driftX, cx, ease),
        THREE.MathUtils.lerp(driftY, cy, ease),
        THREE.MathUtils.lerp(driftZ, cz, ease)
      );

      const spinY = item.rotation[1] + t * heartSpinSpeed + item.spinOffset;
      tempEuler.set(
        THREE.MathUtils.lerp(item.rotation[0], 0.05, ease),
        THREE.MathUtils.lerp(spinY, camYaw + Math.sin(t * 1.8 + i) * 0.14, ease),
        THREE.MathUtils.lerp(item.rotation[2], 0, ease)
      );
      tempQuat.setFromEuler(tempEuler);

      const burstScalePop = phase === 'bursting' ? 1 + 0.55 * Math.sin(Math.min(1, burstAge / 0.8) * Math.PI) : 1;
      const contourScale = 0.54;
      const rawScale =
        THREE.MathUtils.lerp(item.scale * edgeFade, contourScale * burstScalePop, ease) *
        0.24 *
        heartScale;
      const safeScale = Math.max(0.0001, rawScale);
      tempScale.set(safeScale, safeScale, safeScale);

      tempMat.compose(tempPos, tempQuat, tempScale);
      instancedRef.current.setMatrixAt(i, tempMat);
    }

    instancedRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {items.length > 0 && (
        <instancedMesh
          key={`c80_hearts_${items.length}_${heartColor}`}
          ref={instancedRef}
          args={[geometry, material, items.length]}
          frustumCulled={false}
        />
      )}
    </group>
  );
};
