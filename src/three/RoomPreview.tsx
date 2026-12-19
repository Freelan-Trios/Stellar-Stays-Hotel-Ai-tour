import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { LazyCanvas } from './LazyCanvas';
import { Atmosphere } from './Atmosphere';
import { earthTexture } from './textures';
import { useSceneControl } from './sceneControl';

function Room({ palette }: { palette: [string, string] }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const yaw = useSceneControl.getState().roomYaw;
    if (group.current) group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, yaw, 3, dt);
  });
  const [a, b] = palette;
  return (
    <group ref={group}>
      {/* floor + walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}><circleGeometry args={[4, 64]} /><meshStandardMaterial color="#1e1b4b" roughness={0.6} metalness={0.2} /></mesh>
      <mesh position={[0, -0.99, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.3, 2.36, 96]} /><meshBasicMaterial color={b} toneMapped={false} /></mesh>
      <mesh position={[0, 0.6, -2.4]}><cylinderGeometry args={[4, 4, 3.4, 64, 1, true, Math.PI * 0.72, Math.PI * 0.56]} /><meshStandardMaterial color="#e2e8f0" side={THREE.BackSide} roughness={0.5} /></mesh>
      {/* big round window with Earth outside */}
      <mesh position={[0, 0.65, -1.95]}><torusGeometry args={[1.05, 0.08, 16, 80]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0, 0.65, -3.2]}><circleGeometry args={[1.3, 64]} /><meshBasicMaterial color="#020617" /></mesh>
      {[[-0.5, 1.2], [0.7, 1.4], [-0.2, 0.2], [0.4, 0.9], [-0.8, 0.6]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -3.1]}><circleGeometry args={[0.012, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
      ))}
      <group position={[0.35, 0.05, -2.75]}>
        <mesh rotation={[0.3, 0.6, 0]}><sphereGeometry args={[0.72, 64, 64]} /><meshStandardMaterial map={earthTexture()} emissive="#1e3a8a" emissiveIntensity={0.25} /></mesh>
        <Atmosphere radius={0.72} intensity={1.6} />
      </group>
      {/* bed */}
      <RoundedBox args={[2.2, 0.35, 1.5]} radius={0.12} position={[0, -0.78, -0.6]}><meshStandardMaterial color="#f8fafc" roughness={0.8} /></RoundedBox>
      <RoundedBox args={[2.3, 0.18, 1.6]} radius={0.06} position={[0, -0.95, -0.6]}><meshStandardMaterial color={a} roughness={0.5} /></RoundedBox>
      {[-0.5, 0.5].map((x) => <RoundedBox key={x} args={[0.7, 0.18, 0.35]} radius={0.08} position={[x, -0.5, -1.15]}><meshStandardMaterial color="#e0e7ff" /></RoundedBox>)}
      <RoundedBox args={[2.2, 0.06, 0.7]} radius={0.03} position={[0, -0.58, -0.25]}><meshStandardMaterial color={b} roughness={0.6} /></RoundedBox>
      {/* side table + lamp */}
      <RoundedBox args={[0.45, 0.45, 0.45]} radius={0.08} position={[1.55, -0.78, -0.9]}><meshStandardMaterial color="#334155" /></RoundedBox>
      <mesh position={[1.55, -0.38, -0.9]}><sphereGeometry args={[0.13, 24, 24]} /><meshStandardMaterial color={b} emissive={b} emissiveIntensity={2} toneMapped={false} /></mesh>
      <pointLight position={[1.55, -0.2, -0.9]} intensity={3} color={b} distance={4} />
      {/* floating plant */}
      <mesh position={[-1.6, -0.3, -1.2]}><sphereGeometry args={[0.28, 24, 24]} /><meshStandardMaterial color="#16a34a" roughness={0.9} /></mesh>
      <mesh position={[-1.6, -0.7, -1.2]}><cylinderGeometry args={[0.16, 0.12, 0.35, 20]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
      {/* ceiling light strip */}
      <mesh position={[0, 2.1, -1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.4, 0.03, 8, 80]} /><meshBasicMaterial color={a} toneMapped={false} /></mesh>
    </group>
  );
}

export default function RoomPreview({ palette }: { palette: [string, string] }) {
  return (
    <LazyCanvas camera={{ position: [0, 0.4, 3.6], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 3, 2]} intensity={1.4} />
      <pointLight position={[0, 1.8, 0]} intensity={6} color={palette[0]} />
      <Room palette={palette} />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI * 0.32} maxPolarAngle={Math.PI * 0.55} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} target={[0, -0.1, -1]} />
    </LazyCanvas>
  );
}
