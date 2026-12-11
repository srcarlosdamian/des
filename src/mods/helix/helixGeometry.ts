import * as THREE from "three";
import type { HelixConfig } from "./helixConfig";

/*
 * Custom ribbon geometry that follows a parametric 3D path.
 * - u (uv.x) runs along the path (t = 0 at the top/start, 1 at the end)
 * - v (uv.y) runs across the ribbon width
 * - Winding is CCW when viewed from outside, so the outer face is the front face.
 */

type PathSample = { p: THREE.Vector3; out: THREE.Vector3 };

const TAU = Math.PI * 2;

function samplePath(cfg: HelixConfig, t: number): PathSample {
  const { height, radius, turns } = cfg;
  switch (cfg.shape) {
    case "cone": {
      const a = -t * turns * TAU;
      const r = radius * (0.18 + 0.82 * (1 - t));
      const y = (0.5 - t) * height;
      const p = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
      return { p, out: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) };
    }
    case "torus": {
      const a = -t * TAU;
      const b = t * turns * TAU;
      const minor = radius * 0.32;
      const ring = new THREE.Vector3(radius * Math.cos(a), 0, radius * Math.sin(a));
      const radial = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const out = radial.clone().multiplyScalar(Math.cos(b)).add(new THREE.Vector3(0, Math.sin(b), 0));
      return { p: ring.add(out.clone().multiplyScalar(minor)), out: out.normalize() };
    }
    case "wave": {
      const x = (t - 0.5) * height * 1.4;
      const y = Math.sin(t * turns * TAU) * radius * 0.45;
      const z = Math.cos(t * turns * TAU) * radius * 0.35;
      return { p: new THREE.Vector3(x, y, z), out: new THREE.Vector3(0, 0, 1) };
    }
    case "sphere": {
      const phi = 0.12 + t * (Math.PI - 0.24);
      const theta = -t * turns * TAU;
      const p = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );
      return { p, out: p.clone().normalize() };
    }
    case "helix":
    default: {
      const a = -t * turns * TAU;
      const y = (0.5 - t) * height;
      const p = new THREE.Vector3(radius * Math.cos(a), y, radius * Math.sin(a));
      return { p, out: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) };
    }
  }
}

export interface RibbonResult {
  geometry: THREE.BufferGeometry;
  length: number; // world length along the path
}

export function buildRibbonGeometry(cfg: HelixConfig): RibbonResult {
  const segments = Math.max(240, Math.round(cfg.turns * 260));
  const width = cfg.fontSize;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const samples: PathSample[] = [];
  for (let i = 0; i <= segments; i++) samples.push(samplePath(cfg, i / segments));

  // cumulative length so texture density is uniform
  const cum: number[] = [0];
  for (let i = 1; i <= segments; i++) {
    cum.push(cum[i - 1] + samples[i].p.distanceTo(samples[i - 1].p));
  }
  const length = cum[segments] || 1;

  const tangent = new THREE.Vector3();
  const up = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const prev = samples[Math.max(0, i - 1)].p;
    const next = samples[Math.min(segments, i + 1)].p;
    tangent.subVectors(next, prev).normalize();
    // readable orientation from outside: right = tangent, up = out × tangent
    up.crossVectors(samples[i].out, tangent).normalize();
    const p = samples[i].p;
    const half = width / 2;
    positions.push(p.x - up.x * half, p.y - up.y * half, p.z - up.z * half); // bottom
    positions.push(p.x + up.x * half, p.y + up.y * half, p.z + up.z * half); // top
    const u = cum[i] / length;
    uvs.push(u, 0, u, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2; // bottom i
    const b = a + 1; // top i
    const c = a + 2; // bottom i+1
    const d = a + 3; // top i+1
    indices.push(a, c, b, b, c, d);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return { geometry, length };
}

export const ribbonVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ribbonFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uRepeats;
  uniform float uOffset;
  uniform float uReveal;   // 0..1 — portion of the path revealed (from the top)
  uniform float uHide;     // 0..1 — portion hidden from the top (exit)
  uniform float uDepthFade;
  uniform vec3 uBackTint;
  varying vec2 vUv;

  void main() {
    if (vUv.x > uReveal || vUv.x < uHide) discard;
    vec2 tuv = vec2(vUv.x * uRepeats + uOffset, vUv.y);
    vec4 tex = texture2D(uMap, tuv);
    if (tex.a < 0.04) discard;
    vec3 col = tex.rgb;
    float a = tex.a;
    if (!gl_FrontFacing) {
      col = mix(col, uBackTint, uDepthFade);
      a *= 1.0 - uDepthFade * 0.35;
    }
    // soft head/tail fade on the reveal edges (only while animating)
    float headFade = uReveal >= 1.0 ? 1.0 : clamp((uReveal - vUv.x) / 0.012, 0.0, 1.0);
    float tailFade = uHide <= 0.0 ? 1.0 : clamp((vUv.x - uHide) / 0.012, 0.0, 1.0);
    gl_FragColor = vec4(col, a * headFade * tailFade);
    #include <colorspace_fragment>
  }
`;
