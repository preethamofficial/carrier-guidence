import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Kinetiq hero scene: a slowly turning intelligence graph — a glowing core,
 * orbiting agent nodes and signal lines. No textures, no external assets, all
 * geometry generated in memory so the lazy chunk stays small.
 */

const NODES = [
  [-2.5, 0.9, 0.4], [-1.7, -1.2, 1.1], [0.2, 1.7, -0.6], [1.3, -1.4, 0.7],
  [2.6, 0.5, -0.4], [0.6, 0.4, 1.6], [-0.7, -0.9, -1.4], [2.1, 1.5, 0.9],
  [-2.9, -0.6, -0.8], [0.9, -2.1, -0.9], [-1.2, 1.9, 0.8], [3.1, -0.2, 1.2],
];

function Graph({ reduced }) {
  const group = useRef();
  const core = useRef();
  const dots = useRef();
  const { pointer } = useThree();

  const positions = useMemo(() => {
    const pts = NODES.map((p) => new THREE.Vector3(...p));
    return pts;
  }, []);

  const lineGeometry = useMemo(() => {
    const verts = [];
    positions.forEach((p, i) => {
      verts.push(0, 0, 0, p.x, p.y, p.z);
      const q = positions[(i + 1) % positions.length];
      const r = positions[(i + 4) % positions.length];
      verts.push(p.x, p.y, p.z, q.x, q.y, q.z);
      verts.push(p.x, p.y, p.z, r.x, r.y, r.z);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }, [positions]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!reduced) {
      group.current.rotation.y += delta * 0.12;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.y * 0.12, 0.05);
      group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -pointer.x * 0.06, 0.05);
    }
    if (core.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.06;
      core.current.scale.setScalar(pulse);
    }
    if (dots.current) dots.current.rotation.y += delta * 0.06;
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.82, 3]} />
        <meshBasicMaterial color="#c9b8ff" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshBasicMaterial color="#7c5cff" transparent opacity={0.18} />
      </mesh>

      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#7f8dff" transparent opacity={0.28} />
      </lineSegments>

      <group ref={dots}>
        {positions.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[i % 3 === 0 ? 0.115 : 0.075, 16, 16]} />
            <meshBasicMaterial color={i % 4 === 0 ? '#1fd8e6' : i % 3 === 0 ? '#ffb457' : '#a99bff'} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[Math.PI / 2.6, 0.4, 0]}>
        <torusGeometry args={[2.05, 0.012, 8, 120]} />
        <meshBasicMaterial color="#8f7bff" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, -0.7, 0.6]}>
        <torusGeometry args={[2.55, 0.008, 8, 120]} />
        <meshBasicMaterial color="#1fd8e6" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

export default function Scene3D({ reduced = false, onFail, onReady }) {
  return (
    <Canvas
      dpr={[1, 1.7]}
      camera={{ position: [0, 0, 6.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
      aria-label="Animated three-dimensional AI agent network"
      onCreated={({ gl }) => {
        if (onReady) onReady();
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          if (onFail) onFail();
        });
      }}
    >
      <fog attach="fog" args={['#07090f', 7, 12]} />
      <Graph reduced={reduced} />
    </Canvas>
  );
}
