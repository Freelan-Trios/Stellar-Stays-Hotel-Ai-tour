import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { LazyCanvas } from './LazyCanvas';
import { Atmosphere } from './Atmosphere';
import { earthTexture } from './textures';
import { useMotionPref } from '../lib/motion';

const ORBIT_R = 1.75;

function Globe() {
  const earth = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Group>(null);
  const t = useRef(0.6);
  const { motionEnabled } = useMotionPref();
  const points = useMemo(() => Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * ORBIT_R, 0, Math.sin(a) * ORBIT_R);
  }), []);
  useFrame((_, dt) => {
    if (!motionEnabled) return;
    if (earth.current) earth.current.rotation.y += dt * 0.08;
    t.current += dt * 0.35;
    dot.current?.position.set(Math.cos(t.current) * ORBIT_R, 0, Math.sin(t.current) * ORBIT_R);
  });
  return (
    <group rotation={[0.42, 0, -0.32]} position={[0.5, -0.2, 0]}>
      <mesh ref={earth}>
        <sphereGeometry args={[1.25, 64, 64]} />
        <meshStandardMaterial map={earthTexture()} roughness={0.9} />
      </mesh>
      <Atmosphere radius={1.25} intensity={1.4} />
      <Line points={points} color="#a78bfa" lineWidth={1.2} dashed dashSize={0.08} gapSize={0.06} transparent opacity={0.85} />
      <group ref={dot} position={[Math.cos(0.6) * ORBIT_R, 0, Math.sin(0.6) * ORBIT_R]}>
        <mesh><sphereGeometry args={[0.06, 16, 16]} /><meshBasicMaterial color="#22d3ee" toneMapped={false} /></mesh>
        <mesh><sphereGeometry args={[0.14, 16, 16]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.25} /></mesh>
      </group>
    </group>
  );
}

export default function OrbitGlobe() {
  return (
    <LazyCanvas camera={{ position: [0, 0.4, 5.2], fov: 42 }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 2, 4]} intensity={2.2} />
      <Globe />
    </LazyCanvas>
  );
}
