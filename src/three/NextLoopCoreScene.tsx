import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getHeroScrollProgress(): number {
  const vh = window.innerHeight || 900;
  return Math.min(1, Math.max(0, window.scrollY / (vh * 1.2)));
}

/**
 * Generates a lightweight procedural studio PMREM environment map directly on
 * the GPU — zero external HDR downloads, zero @react-three/drei dependency.
 * Gives metallic PBR materials crisp softbox reflections in both Dark & Light themes.
 */
function buildStudioEnvironment(gl: THREE.WebGLRenderer, isLight: boolean): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isLight ? '#dbeafe' : '#0b1120');

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    color: string;
    intensity: number;
  }> = [
    // Overhead cool-white studio softbox
    { pos: [0, 5.5, 1.5], rot: [Math.PI / 2, 0, 0], scale: [9, 5, 1], color: '#f8fafc', intensity: isLight ? 2.4 : 2.1 },
    // Left electric-blue key strip
    { pos: [-5.5, 1.2, 2.5], rot: [0, Math.PI / 2.4, 0], scale: [6.5, 4.5, 1], color: '#3b82f6', intensity: isLight ? 2.1 : 2.6 },
    // Right refined-violet rim strip
    { pos: [5.5, -0.8, 2.0], rot: [0, -Math.PI / 2.4, 0], scale: [6, 4, 1], color: '#8b5cf6', intensity: isLight ? 1.8 : 2.3 },
    // Front subtle fill strip
    { pos: [0, 0.5, 6.2], rot: [0, Math.PI, 0], scale: [8, 3, 1], color: '#e0f2fe', intensity: isLight ? 1.5 : 1.1 },
    // Subtle lower bounce
    { pos: [0, -5, 0], rot: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], color: isLight ? '#cbd5e1' : '#1e293b', intensity: 1.0 },
  ];

  const createdMaterials: THREE.Material[] = [];

  for (const p of panels) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(p.color).multiplyScalar(p.intensity),
      side: THREE.DoubleSide,
    });
    createdMaterials.push(mat);
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    mesh.scale.set(...p.scale);
    envScene.add(mesh);
  }

  const rt = pmrem.fromScene(envScene, 0.035);

  panelGeo.dispose();
  createdMaterials.forEach((m) => m.dispose());
  pmrem.dispose();

  return rt;
}

interface NextLoopCoreSceneProps {
  theme: 'dark' | 'light';
  reducedMotion?: boolean;
}

/**
 * Custom architectural 3D centerpiece inspired by NextLoop IT:
 * an interconnected brushed-metallic torus-knot loop with studio reflections,
 * dual counter-rotating orbital rings, subtle orbital nodes, and scroll-linked
 * camera & transformation choreography.
 */
export function NextLoopCoreScene({ theme, reducedMotion = false }: NextLoopCoreSceneProps) {
  const { gl, scene, camera } = useThree();
  const isLight = theme === 'light';

  const rootRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Points>(null);

  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const elapsedRef = useRef(0);

  // Build and attach procedural studio reflections
  useEffect(() => {
    const envTarget = buildStudioEnvironment(gl, isLight);
    scene.environment = envTarget.texture;
    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      envTarget.dispose();
    };
  }, [gl, scene, isLight]);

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
    const knot = new THREE.TorusKnotGeometry(0.96, 0.22, 180, 28, 2, 3);
    const ringA = new THREE.TorusGeometry(1.74, 0.016, 16, 140);
    const ringB = new THREE.TorusGeometry(2.14, 0.011, 16, 140);

    const count = 84;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.65 + (i % 4) * 0.24;
      const spreadY = Math.sin(i * 1.9) * 0.62;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = spreadY;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    return { knot, ringA, ringB, points };
  }, []);

  const materials = useMemo(() => {
    const knot = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isLight ? '#475569' : '#334155'),
      metalness: 0.86,
      roughness: 0.22,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      envMapIntensity: isLight ? 1.45 : 1.75,
    });
    const ringA = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#2563eb' : '#60a5fa'),
      metalness: 0.82,
      roughness: 0.2,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: isLight ? 0.78 : 0.82,
    });
    const ringB = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#6d28d9' : '#a78bfa'),
      metalness: 0.78,
      roughness: 0.24,
      envMapIntensity: 1.3,
      transparent: true,
      opacity: isLight ? 0.55 : 0.62,
    });
    const points = new THREE.PointsMaterial({
      size: 0.032,
      color: new THREE.Color(isLight ? '#2563eb' : '#93c5fd'),
      transparent: true,
      opacity: isLight ? 0.55 : 0.65,
      depthWrite: false,
    });
    return { knot, ringA, ringB, points };
  }, [isLight]);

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
    p.x = lerp(p.x, p.tx, 1 - Math.pow(0.0025, d));
    p.y = lerp(p.y, p.ty, 1 - Math.pow(0.0025, d));

    const scroll = getHeroScrollProgress();

    // Subtle scroll-linked camera dolly & tilt
    camera.position.z = lerp(camera.position.z, 5.25 + scroll * 0.75, 0.06);
    camera.position.x = lerp(camera.position.x, p.x * 0.18, 0.05);
    camera.position.y = lerp(camera.position.y, p.y * 0.14 - scroll * 0.2, 0.05);
    camera.lookAt(0, 0, 0);

    if (rootRef.current) {
      rootRef.current.rotation.x = lerp(rootRef.current.rotation.x, p.y * 0.24 + scroll * 0.34, 0.06);
      rootRef.current.rotation.y = lerp(rootRef.current.rotation.y, p.x * 0.34 + scroll * 0.65, 0.06);
      rootRef.current.position.y = Math.sin(elapsedRef.current * 0.8) * 0.07 - scroll * 0.28;
      const targetScale = 1 - scroll * 0.12;
      rootRef.current.scale.setScalar(lerp(rootRef.current.scale.x, targetScale, 0.07));
    }

    if (knotRef.current) {
      knotRef.current.rotation.y += d * 0.2;
      knotRef.current.rotation.z += d * 0.08;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z -= d * 0.15;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z += d * 0.1;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += d * 0.055;
    }
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.7 : 0.4} />
      <directionalLight position={[4, 6, 5]} intensity={isLight ? 1.8 : 1.5} color="#f1f5f9" />
      <pointLight position={[-4, 2, 3]} intensity={10} distance={14} color="#3b82f6" />
      <pointLight position={[4, -2.5, 2.5]} intensity={9} distance={14} color="#8b5cf6" />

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
