import { useMemo } from 'react';
import * as THREE from 'three';

/** Procedural orbital hotel: twin habitat rings, spokes, hub, solar wings and lit windows. */
export function Station({ accent = '#22d3ee' }: { accent?: string }) {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d7dce6', metalness: 0.85, roughness: 0.28 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.45 }), []);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 3.2, toneMapped: false }), [accent]);
  const violet = useMemo(() => new THREE.MeshStandardMaterial({ color: '#a78bfa', emissive: '#8b5cf6', emissiveIntensity: 2.4, toneMapped: false }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.6, roughness: 0.25, emissive: '#1d4ed8', emissiveIntensity: 0.35 }), []);
  const windows = useMemo(() => Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2), []);

  return (
    <group>
      {/* outer habitat ring */}
      <mesh material={metal}><torusGeometry args={[1.7, 0.17, 24, 120]} /></mesh>
      {windows.map((a, i) => (
        <mesh key={a} material={i % 5 === 0 ? violet : glow} position={[Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0.17]} rotation={[0, 0, a]}>
          <boxGeometry args={[0.07, 0.035, 0.02]} />
        </mesh>
      ))}
      {/* inner ring */}
      <mesh material={dark}><torusGeometry args={[1.05, 0.08, 16, 90]} /></mesh>
      {/* spokes */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={metal} rotation={[0, 0, (i * Math.PI) / 2]}><cylinderGeometry args={[0.035, 0.035, 3.4, 10]} /></mesh>
      ))}
      {/* hub */}
      <mesh material={metal} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.7, 32]} /></mesh>
      <mesh material={glow} position={[0, 0, 0.36]}><circleGeometry args={[0.16, 32]} /></mesh>
      <mesh material={dark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.65]}><cylinderGeometry args={[0.12, 0.2, 0.6, 20]} /></mesh>
      {/* solar wings */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 2.75, 0, -0.3]}>
          <mesh material={dark} position={[-s * 0.5, 0, 0]}><boxGeometry args={[0.9, 0.04, 0.04]} /></mesh>
          {[-0.42, 0, 0.42].map((y) => (
            <mesh key={y} material={panel} position={[s * 0.25, y, 0]}><boxGeometry args={[1.2, 0.36, 0.02]} /></mesh>
          ))}
          <mesh material={s > 0 ? glow : violet} position={[s * 0.9, 0.62, 0]}><sphereGeometry args={[0.035, 12, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
}
