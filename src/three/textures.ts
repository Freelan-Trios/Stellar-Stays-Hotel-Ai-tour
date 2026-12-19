import * as THREE from 'three';

let earth: THREE.CanvasTexture | null = null;

function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

/** Procedural Earth: ocean gradient, continents, ice caps and cloud wisps. */
export function earthTexture(): THREE.CanvasTexture {
  if (earth) return earth;
  const w = 1024, h = 512;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const ocean = g.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#1e3a8a'); ocean.addColorStop(0.5, '#1d4ed8'); ocean.addColorStop(1, '#1e3a8a');
  g.fillStyle = ocean; g.fillRect(0, 0, w, h);
  const r = rng(42);
  const blob = (x: number, y: number, s: number, color: string, n = 14) => {
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.ellipse(x + (r() - 0.5) * s * 1.6, y + (r() - 0.5) * s * 0.9, s * (0.3 + r() * 0.5), s * (0.2 + r() * 0.35), r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  };
  const lands: [number, number, number][] = [[180, 170, 70], [250, 330, 60], [520, 160, 80], [560, 300, 55], [760, 190, 95], [860, 360, 45], [420, 240, 30]];
  for (const [x, y, s] of lands) { blob(x, y, s, '#15803d'); blob(x + 10, y - 6, s * 0.35, '#65a30d', 5); blob(x + 4, y + 8, s * 0.25, '#a8a29e', 3); blob(x - 6, y + 4, s * 0.5, '#166534', 8); }
  g.fillStyle = '#e0f2fe'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 22, w, 22);
  for (let i = 0; i < 2600; i++) {
    g.globalAlpha = 0.06 + r() * 0.12;
    g.fillStyle = r() > 0.5 ? '#1e40af' : '#2563eb';
    g.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3);
  }
  for (let i = 0; i < 240; i++) {
    g.globalAlpha = 0.12 + r() * 0.3;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(r() * w, 30 + r() * (h - 60), 8 + r() * 34, 1.5 + r() * 4, (r() - 0.5) * 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  earth = new THREE.CanvasTexture(c);
  earth.colorSpace = THREE.SRGBColorSpace;
  earth.anisotropy = 4;
  return earth;
}
