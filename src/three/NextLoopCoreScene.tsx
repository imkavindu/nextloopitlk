import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getHeroScrollProgress(): number {
  const vh = window.innerHeight || 900;
  return Math.min(1, Math.max(0, window.scrollY / (vh * 1.15)));
}

interface NextLoopCoreSceneProps {
  theme: 'dark' | 'light';
  reducedMotion?: boolean;
}

/**
 * Custom architectural 3D centerpiece inspired by NextLoop IT:
 * an interconnected metallic torus-knot loop framed by dual counter-rotating
 * orbital rings and precision constellation points.
 *
 * Pure Three.js + R3F (no @react-three/drei dependency) to keep the lazy 3D
 * chunk lean and avoid pulling heavy transitive modules.
 */
export function NextLoopCoreScene({ theme, reducedMotion = false }: NextLoopCoreSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Points>(null);

  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  const geometries = useMemo(() => {
    const knot = new THREE.TorusKnotGeometry(0.95, 0.21, 148, 24, 2, 3);
    const ringA = new THREE.TorusGeometry(1.72, 0.014, 16, 120);
    const ringB = new THREE.TorusGeometry(2.12, 0.01, 16, 120);

    const count = 96;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.65 + (i % 5) * 0.22;
      const spreadY = Math.sin(i * 1.7) * 0.65;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = spreadY;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    return { knot, ringA, ringB, points };
  }, []);

  const materials = useMemo(() => {
    const isLight = theme === 'light';
    const knot = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#1e293b' : '#0f172a'),
      metalness: 0.88,
      roughness: 0.22,
    });
    const ringA = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#2563eb' : '#60a5fa'),
      metalness: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: isLight ? 0.65 : 0.75,
    });
    const ringB = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#6d28d9' : '#a78bfa'),
      metalness: 0.7,
      roughness: 0.3,
      transparent: true,
      opacity: isLight ? 0.45 : 0.55,
    });
    const points = new THREE.PointsMaterial({
      size: 0.032,
      color: new THREE.Color(isLight ? '#2563eb' : '#93c5fd'),
      transparent: true,
      opacity: isLight ? 0.6 : 0.7,
      depthWrite: false,
    });
    return { knot, ringA, ringB, points };
  }, [theme]);

  useEffect(() => {
    return () => {
      geometries.knot.dispose();
      geometries.ringA.dispose();
      geometries.ringB.dispose();
      geometries.points.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materials.knot.dispose();
      materials.ringA.dispose();
      materials.ringB.dispose();
      materials.points.dispose();
    };
  }, [materials]);

  useFrame((_state, delta) => {
    if (reducedMotion) return;
    const d = Math.min(delta, 1 / 30);
    elapsedRef.current += d;

    const p = pointer.current;
    p.x = lerp(p.x, p.tx, 1 - Math.pow(0.002, d));
    p.y = lerp(p.y, p.ty, 1 - Math.pow(0.002, d));

    const scroll = getHeroScrollProgress();

    if (rootRef.current) {
      rootRef.current.rotation.x = lerp(rootRef.current.rotation.x, p.y * 0.22 + scroll * 0.28, 0.06);
      rootRef.current.rotation.y = lerp(rootRef.current.rotation.y, p.x * 0.32 + scroll * 0.55, 0.06);
      rootRef.current.position.y = Math.sin(elapsedRef.current * 0.85) * 0.08 - scroll * 0.35;
      const targetScale = 1 - scroll * 0.14;
      rootRef.current.scale.setScalar(lerp(rootRef.current.scale.x, targetScale, 0.08));
    }

    if (knotRef.current) {
      knotRef.current.rotation.y += d * 0.22;
      knotRef.current.rotation.z += d * 0.09;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z -= d * 0.16;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z += d * 0.11;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += d * 0.06;
    }
  });

  const isLight = theme === 'light';

  return (
    <>
      <ambientLight intensity={isLight ? 1.15 : 0.55} />
      <directionalLight position={[4, 5, 6]} intensity={isLight ? 2.4 : 2.1} color="#e0f2fe" />
      <pointLight position={[-4, 2, 3]} intensity={14} distance={14} color="#3b82f6" />
      <pointLight position={[4, -2.5, 2]} intensity={12} distance={14} color="#8b5cf6" />
      <pointLight position={[0, 3.5, -3]} intensity={8} distance={12} color="#38bdf8" />

      <group ref={rootRef}>
        <mesh ref={knotRef} geometry={geometries.knot} material={materials.knot} />
        <mesh
          ref={ringARef}
          geometry={geometries.ringA}
          material={materials.ringA}
          rotation={[Math.PI * 0.34, Math.PI * 0.16, 0]}
        />
        <mesh
          ref={ringBRef}
          geometry={geometries.ringB}
          material={materials.ringB}
          rotation={[-Math.PI * 0.28, -Math.PI * 0.22, 0]}
        />
        <points ref={nodesRef} geometry={geometries.points} material={materials.points} />
      </group>
    </>
  );
}
