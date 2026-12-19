import * as THREE from 'three';
import { useMemo } from 'react';

/** Fresnel glow shell around a planet. */
export function Atmosphere({ radius, color = '#38bdf8', intensity = 1.2 }: { radius: number; color?: string; intensity?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { glow: { value: new THREE.Color(color) }, k: { value: intensity } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 glow; uniform float k; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0) * k; gl_FragColor = vec4(glow, f); }`,
    transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  }), [color, intensity]);
  return (
    <mesh material={mat} scale={1.12}>
      <sphereGeometry args={[radius, 64, 64]} />
    </mesh>
  );
}
