import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getHeroScrollProgress(): number {
  const vh = window.innerHeight || 900;
  return Math.min(1, Math.max(0, window.scrollY / (vh * 1.15)));
}

/**
 * Procedural industrial studio PMREM environment map:
 * cool-white overhead softbox + crisp steel key + NextLoop Signal Blue accent strip.
 * Zero purple gradients, zero external HDR requests, zero @react-three/drei dependency.
 */
function buildStudioEnvironment(gl: THREE.WebGLRenderer, isLight: boolean): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isLight ? '#e5e2db' : '#0a0a0b');

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const panels: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
    color: string;
    intensity: number;
  }> = [
    // Overhead architectural softbox
    { pos: [0, 5.5, 1.5], rot: [Math.PI / 2, 0, 0], scale: [9.5, 5, 1], color: '#ffffff', intensity: isLight ? 2.5 : 2.3 },
    // Left NextLoop Signal Blue rim strip
    { pos: [-5.4, 1.2, 2.2], rot: [0, Math.PI / 2.4, 0], scale: [6.5, 4.2, 1], color: '#2563eb', intensity: isLight ? 2.4 : 2.9 },
    // Right brushed-steel cool fill strip
    { pos: [5.4, -0.6, 2.2], rot: [0, -Math.PI / 2.4, 0], scale: [6.5, 4, 1], color: '#cbd5e1', intensity: isLight ? 2.0 : 1.9 },
    // Front subtle crisp highlight
    { pos: [0, 0.8, 6.2], rot: [0, Math.PI, 0], scale: [8, 2.6, 1], color: '#f8fafc', intensity: isLight ? 1.6 : 1.25 },
    // Lower neutral bounce
    { pos: [0, -5, 0], rot: [-Math.PI / 2, 0, 0], scale: [10, 10, 1], color: isLight ? '#d6d3cb' : '#18191d', intensity: 1.0 },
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

  const rt = pmrem.fromScene(envScene, 0.03);
  panelGeo.dispose();
  createdMaterials.forEach((m) => m.dispose());
  pmrem.dispose();

  return rt;
}

interface NextLoopCoreSceneProps {
  theme: 'dark' | 'light';
  reducedMotion?: boolean;
  dragDeltaRef: React.MutableRefObject<{ vx: number; vy: number; rotX: number; rotY: number }>;
}

/**
 * Original draggable NextLoop industrial 3D centerpiece:
 * Precision machined brushed-titanium interconnected loop framed by dual
 * counter-rotating cobalt & steel orbital rings and scroll-linked camera motion.
 */
export function NextLoopCoreScene({
  theme,
  reducedMotion = false,
  dragDeltaRef,
}: NextLoopCoreSceneProps) {
  const { gl, scene, camera } = useThree();
  const isLight = theme === 'light';

  const rootRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Points>(null);

  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const elapsedRef = useRef(0);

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
    const knot = new THREE.TorusKnotGeometry(0.98, 0.23, 180, 28, 2, 3);
    const ringA = new THREE.TorusGeometry(1.76, 0.017, 16, 140);
    const ringB = new THREE.TorusGeometry(2.14, 0.011, 16, 140);

    const count = 72;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.65 + (i % 4) * 0.24;
      const spreadY = Math.sin(i * 1.9) * 0.58;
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
      color: new THREE.Color(isLight ? '#3f444d' : '#2b2f38'),
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      envMapIntensity: isLight ? 1.55 : 1.85,
    });
    const ringA = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2563eb'),
      metalness: 0.8,
      roughness: 0.18,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.88,
    });
    const ringB = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isLight ? '#52525b' : '#a1a1aa'),
      metalness: 0.85,
      roughness: 0.25,
      envMapIntensity: 1.3,
      transparent: true,
      opacity: 0.55,
    });
    const points = new THREE.PointsMaterial({
      size: 0.03,
      color: new THREE.Color(isLight ? '#2563eb' : '#93c5fd'),
      transparent: true,
      opacity: 0.6,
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

    // Apply inertial drag velocity damping
    const drag = dragDeltaRef.current;
    drag.rotY += drag.vx;
    drag.rotX += drag.vy;
    drag.vx *= 0.92;
    drag.vy *= 0.92;

    const scroll = getHeroScrollProgress();

    camera.position.z = lerp(camera.position.z, 5.15 + scroll * 0.85, 0.06);
    camera.position.x = lerp(camera.position.x, p.x * 0.18, 0.05);
    camera.position.y = lerp(camera.position.y, p.y * 0.14 - scroll * 0.18, 0.05);
    camera.lookAt(0, 0, 0);

    if (rootRef.current) {
      rootRef.current.rotation.x = lerp(
        rootRef.current.rotation.x,
        p.y * 0.22 + scroll * 0.34 + drag.rotX,
        0.08
      );
      rootRef.current.rotation.y = lerp(
        rootRef.current.rotation.y,
        p.x * 0.32 + scroll * 0.65 + drag.rotY,
        0.08
      );
      rootRef.current.position.y = Math.sin(elapsedRef.current * 0.8) * 0.06 - scroll * 0.25;
      const targetScale = 1 - scroll * 0.12;
      rootRef.current.scale.setScalar(lerp(rootRef.current.scale.x, targetScale, 0.07));
    }

    if (knotRef.current) {
      knotRef.current.rotation.y += d * 0.18;
      knotRef.current.rotation.z += d * 0.07;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z -= d * 0.14;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z += d * 0.09;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += d * 0.05;
    }
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.75 : 0.4} />
      <directionalLight position={[4, 6, 5]} intensity={isLight ? 1.9 : 1.6} color="#ffffff" />
      <pointLight position={[-4, 2, 3]} intensity={12} distance={14} color="#2563eb" />
      <pointLight position={[4, -2.5, 2.5]} intensity={8} distance={14} color="#cbd5e1" />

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
