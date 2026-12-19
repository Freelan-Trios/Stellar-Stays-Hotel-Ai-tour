import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LazyCanvas } from './LazyCanvas';
import { Station } from './Station';
import { Atmosphere } from './Atmosphere';
import { earthTexture } from './textures';
import { useTheme } from '../lib/theme';
import { useMotionPref } from '../lib/motion';

function Rig({ progress }: { progress: React.MutableRefObject<number> }) {
  const station = useRef<THREE.Group>(null);
  const earth = useRef<THREE.Mesh>(null);
  const { camera, invalidate, size } = useThree();
  const side = size.width > 1000 ? 2.5 : size.width > 700 ? 1.4 : 0;
  const { motionEnabled } = useMotionPref();
  const tex = earthTexture();
  useFrame((_, dt) => {
    const p = progress.current;
    // Camera dollies toward the station as the hero scrolls away.
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 9 - p * 3.6, 4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.6 - p * 0.8, 4, dt);
    camera.lookAt(0, -0.2 - p * 0.4, 0);
    if (station.current) station.current.position.x = THREE.MathUtils.damp(station.current.position.x, side, 4, dt);
    if (station.current) {
      if (motionEnabled) station.current.rotation.z += dt * 0.08;
      station.current.rotation.x = THREE.MathUtils.damp(station.current.rotation.x, 0.95 - p * 0.55, 4, dt);
      station.current.rotation.y = THREE.MathUtils.damp(station.current.rotation.y, -0.35 + p * 0.9, 4, dt);
      station.current.position.y = 0.4 + (motionEnabled ? Math.sin(performance.now() / 1600) * 0.06 : 0);
    }
    if (earth.current && motionEnabled) earth.current.rotation.y += dt * 0.02;
  });
  useEffect(() => { invalidate(); }, [invalidate]);
  return (
    <>
      <group ref={station} position={[0, 0.4, 0]} scale={0.95}>
        <Station />
      </group>
      <group position={[side + 1.6, -4.6, -3]}>
        <mesh ref={earth} rotation={[-0.25, 0, 0.12]}>
          <sphereGeometry args={[3.6, 96, 96]} />
          <meshStandardMaterial map={tex} roughness={0.85} metalness={0.05} />
        </mesh>
        <Atmosphere radius={3.6} />
      </group>
    </>
  );
}

export default function StationScene() {
  const progress = useRef(0);
  const { theme } = useTheme();
  useEffect(() => {
    const hero = document.querySelector('.home-hero');
    if (!hero) return;
    const st = ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => { progress.current = s.progress; } });
    return () => st.kill();
  }, []);
  return (
    <LazyCanvas camera={{ position: [0, 0.6, 9], fov: 40 }}>
      <ambientLight intensity={theme === 'dark' ? 0.25 : 0.6} />
      <directionalLight position={[-6, 4, 5]} intensity={2.4} color="#fff7ed" />
      <pointLight position={[3, 2, 3]} intensity={18} color="#8b5cf6" />
      <pointLight position={[-3, -2, 2]} intensity={8} color="#22d3ee" />
      {theme === 'dark' && <Stars radius={60} depth={40} count={2200} factor={3} saturation={0} fade speed={0.4} />}
      <Rig progress={progress} />
    </LazyCanvas>
  );
}
