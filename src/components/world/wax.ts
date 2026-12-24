import * as THREE from "three";
import { smooth } from "./noise";

const RING = 70, ROUND = 180, R = 0.1;
/** The edge of the wax: never quite a circle, because it ran a little before it set. */
const edge = (a: number) => R * (1 + 0.06 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2.2) + 0.02 * Math.sin(a * 9) + 0.17 * Math.exp(-(((a - 3.9) / 0.3) ** 2)));
/** A crescent moon with a star in it, 0 to 1: the same mark as on the letter. */
function moon(x: number, y: number) {
  const c = Math.min(0.041 - Math.hypot(x, y), Math.hypot(x - 0.016, y - 0.007) - 0.032), px = x - 0.02, py = y - 0.008, a = Math.atan2(px, py), k = Math.abs(((a / (Math.PI * 2)) * 5 + 10) % 1 - 0.5) * 2;
  return Math.max(smooth(-0.001, 0.0035, c), smooth(-0.001, 0.0035, 0.0075 + 0.0085 * k - Math.hypot(px, py)));
}

/** Sealing wax. A warm drop spreads on the flap, a brass stamp comes down on it, and when it lifts there is a moon in the wax. */
export function wax(env: THREE.Texture) {
  const count = (RING + 1) * (ROUND + 1), drop = new Float32Array(count * 3), set = new Float32Array(count * 3), index: number[] = [];
  for (let i = 0, o = 0; i <= RING; i++) for (let j = 0; j <= ROUND; j++, o += 3) {
    const a = (j / ROUND) * Math.PI * 2, u = i / RING, full = edge(a), r1 = u * full * 0.84, r2 = u * full, s = Math.sin(a), c = Math.cos(a);
    drop.set([c * r1, s * r1, 0.034 * Math.sqrt(Math.max(0, 1 - u ** 2.4))], o);
    // Pressed: a flat, cool middle with the mark in it, and the wax that had to go somewhere standing round it.
    const IN = 0.066, lip = r2 < IN ? 0 : (r2 - IN) / (full - IN), wall = 0.011 + 0.02 * Math.sqrt(Math.max(0, 1 - (lip * 2 - 0.86) ** 2 / 1.3)) * (0.9 + 0.1 * Math.sin(a * 4)), floor = 0.011 + 0.0075 * moon(c * r2, s * r2) + 0.0022 * Math.exp(-(((r2 - 0.057) / 0.0022) ** 2));
    const z = r2 < IN ? floor + (wall - 0.011) * smooth(IN - 0.004, IN, r2) * 0.5 : Math.min(1, (1 - lip) * 5) * wall;
    set.set([c * r2, s * r2, z], o);
    if (i < RING && j < ROUND) { const p = i * (ROUND + 1) + j, q = p + ROUND + 1; index.push(p, q, p + 1, q, q + 1, p + 1); }
  }
  const make = (at: Float32Array) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals(); return g; };
  const geo = make(drop), pressed = make(set);
  geo.morphAttributes.position = [pressed.getAttribute("position") as THREE.BufferAttribute]; geo.morphAttributes.normal = [pressed.getAttribute("normal") as THREE.BufferAttribute];
  const skin = new THREE.MeshPhysicalMaterial({ color: "#c98d1f", metalness: 0.42, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.24, envMap: env, envMapIntensity: 1.05, emissive: "#ffb52e", emissiveIntensity: 0 });
  const blob = new THREE.Mesh(geo, skin), root = new THREE.Group();
  // A soft shadow, so it lies on the paper.
  const dark = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 0 } }, vertexShader: "varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 q;uniform float uA;void main(){float r=length(q);gl_FragColor=vec4(.22,.13,.02,uA*.55*(1.-smoothstep(.55,1.,r)));}" }), sheet = new THREE.PlaneGeometry(0.32, 0.32), under = new THREE.Mesh(sheet, dark);
  under.position.set(0.008, -0.014, 0.001);
  // The stamp: brass, with a dark blue handle.
  const line = (pts: number[][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56).rotateX(Math.PI / 2);
  const head = line([[0, 0], [0.064, 0], [0.067, 0.004], [0.067, 0.03], [0.06, 0.038], [0.03, 0.05], [0.024, 0.07], [0.03, 0.082], [0.022, 0.09]]), grip = line([[0.02, 0.088], [0.03, 0.1], [0.026, 0.14], [0.034, 0.2], [0.046, 0.25], [0.044, 0.285], [0.026, 0.306], [0, 0.31]]);
  const brass = new THREE.MeshStandardMaterial({ color: "#e0b04e", metalness: 1, roughness: 0.24, envMap: env, side: THREE.DoubleSide }), wood = new THREE.MeshPhysicalMaterial({ color: "#17306a", roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12, envMap: env, side: THREE.DoubleSide }), stamp = new THREE.Group();
  stamp.add(new THREE.Mesh(head, brass), new THREE.Mesh(grip, wood));
  root.add(under, blob, stamp);
  return {
    root,
    /** From nothing (0) to a finished seal (1). */
    step(k: number) {
      root.visible = k > 0.001;
      const pour = smooth(0, 0.34, k), down = smooth(0.2, 0.5, k), push = smooth(0.46, 0.56, k), lift = smooth(0.66, 1, k), off = 1 - down + lift;
      blob.scale.set(0.2 + 0.8 * pour, 0.2 + 0.8 * pour, 0.35 + 0.65 * pour);
      blob.morphTargetInfluences = [push];
      skin.emissiveIntensity = 0.32 * (1 - smooth(0.5, 1, k));
      dark.uniforms.uA.value = pour * (0.6 + 0.4 * push);
      stamp.visible = k > 0.2 && k < 0.995;
      // It comes in over the shoulder, stands up straight, leans into the wax, and goes the way it came.
      stamp.position.set(off * 0.42, off * 0.5, 0.034 - 0.02 * push + 0.02 * smooth(0, 0.1, lift) + off * 0.75);
      stamp.rotation.set(-0.36 - off * 0.7, 0.3 + off * 0.5, 0);
      if (push > 0) stamp.rotation.set((-0.36 - off * 0.7) * (1 - push * (1 - lift) * 0.35), (0.3 + off * 0.5) * (1 - push * (1 - lift) * 0.35), 0);
      stamp.scale.setScalar(Math.max(0.001, smooth(0, 0.35, down) * (1 - smooth(0.55, 1, lift))));
    },
    dispose() { for (const x of [geo, pressed, skin, dark, sheet, head, grip, brass, wood]) x.dispose(); },
  };
}
