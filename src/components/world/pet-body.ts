import * as THREE from "three";
import { grain } from "./grain";
import { damp } from "./noise";
import type { Look } from "./pet";

/** A soft five-pointed cushion: rings shrink towards the middle while the surface rises. */
function starGeometry() {
  const s = new THREE.Shape(), P = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.33 : 0.66; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
  P.forEach((p, i) => {
    const k = i % 2 ? 0.4 : 0.47, a = P[(i + 9) % 10].clone().lerp(p, 1 - k), b = p.clone().lerp(P[(i + 1) % 10], k);
    if (i) s.lineTo(a.x, a.y); else s.moveTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  s.closePath();
  const edge = s.getSpacedPoints(200).slice(0, -1), n = edge.length, R = 30, high = 0.27, pos: number[] = [0, 0, high, 0, 0, -high], uv: number[] = [0.5, 0.5, 0.5, 0.5], idx: number[] = [];
  const row = (k: number) => 2 + (k - 1) * n;
  for (let k = 1; k < R * 2; k++) {
    const a = (k / (R * 2)) * Math.PI, r = Math.sin(a), z = Math.sign(Math.cos(a)) * high * Math.max(0, 1 - r ** 2.1) ** 0.5;
    for (const p of edge) { pos.push(p.x * r, p.y * r, k === R ? 0 : z); uv.push(0.5 + (p.x * r) / 1.4, 0.5 + (p.y * r) / 1.4); }
  }
  for (let q = 0; q < n; q++) {
    const w = (q + 1) % n;
    idx.push(0, row(1) + q, row(1) + w, 1, row(R * 2 - 1) + w, row(R * 2 - 1) + q);
    for (let k = 1; k < R * 2 - 1; k++) idx.push(row(k) + q, row(k + 1) + q, row(k + 1) + w, row(k) + q, row(k + 1) + w, row(k) + w);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * The paint on the star: grain smeared along a spiral that runs out into the arms, the same bristle marks as the
 * header. One picture holds the colour, the other the height of the paint. It is made in small pieces, so the page never stops for it.
 */
export async function coat() {
  const N = 320, g = grain(1), rgb = new Uint8Array(N * N * 4), up = new Uint8Array(N * N * 4), at = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, q = (a: number, b: number) => g[((b & 255) << 8) | (a & 255)];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
  };
  const stops = ["#fffbe4", "#fff0b0", "#ffdc62", "#ffc63a", "#f3a81e"].map((c) => { const k = parseInt(c.slice(1), 16); return [k >> 16, (k >> 8) & 255, k & 255]; });
  let since = performance.now();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (!i && performance.now() - since > 7) { await new Promise((go) => setTimeout(go, 9)); since = performance.now(); }
    let fine = 0, broad = 0;
    for (const dir of [1, -1]) {
      let x = i, y = j;
      for (let s = 0; s < 13; s++) {
        fine += at(x / 2.6, y / 2.6);
        broad += at(x / 13 + 40, y / 13 + 90);
        const dx = x - N / 2, dy = y - N / 2, r = Math.hypot(dx, dy) + 0.01, a = Math.atan2(dy, dx) + 1.25 - (r / N) * 1.6;
        x += Math.cos(a) * 1.9 * dir; y += Math.sin(a) * 1.9 * dir;
      }
    }
    const h = Math.max(0, Math.min(1, 0.5 + (fine / 26 / 255 - 0.5) * 4.2)), r = Math.hypot(i - N / 2, j - N / 2) / N / 0.47;
    const k = Math.max(0, Math.min(3.999, (r * 0.78 + (broad / 26 / 255 - 0.5) * 1.1 - (h - 0.5) * 0.34) * 4)), c = Math.floor(k), o = (j * N + i) * 4;
    for (let q = 0; q < 3; q++) { rgb[o + q] = stops[c][q] + (stops[c + 1][q] - stops[c][q]) * (k - c); up[o + q] = h * 255; }
    rgb[o + 3] = up[o + 3] = 255;
  }
  return [rgb, up].map((d, i) => {
    const t = new THREE.DataTexture(d, N, N);
    if (!i) t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  });
}

/**
 * The star: soft and round like a character from an animated film, painted like Van Gogh's sky.
 * It stretches when it flies, squashes when it lands, settles with a wobble, gets
 * dizzy when it is shaken, and wears a plaster once it has been put back together.
 */
export function petBody(canvas: HTMLCanvasElement, size: number, env: THREE.Texture, [skin, height]: THREE.Texture[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setSize(size, size, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  cam.position.z = 5.9;
  scene.environment = env;
  scene.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight("#fff4da", 2.3), back = new THREE.DirectionalLight("#9cc4ff", 2.6);
  key.position.set(-2.2, 3, 3);
  back.position.set(2.6, -2, -1.2);
  scene.add(key, back);

  const pull = new THREE.Group(), turn = new THREE.Group(), body = new THREE.Group();
  scene.add(pull);
  pull.add(turn);
  turn.add(body);
  const mat = new THREE.MeshPhysicalMaterial({ map: skin, bumpMap: height, bumpScale: 2.6, roughness: 0.48, clearcoat: 0.45, clearcoatRoughness: 0.35, emissive: "#ffb21f", emissiveMap: skin, emissiveIntensity: 0.2 });
  // Light seems to come through the edges, as if it glowed from inside.
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.,.74,.26)*pow(1.-saturate(dot(normalize(vNormal),normalize(vViewPosition))),2.4)*.75;"); };
  const star = new THREE.Mesh(starGeometry(), mat);
  body.add(star);

  // A face, because it is alive: big bright eyes, a small smile, warm cheeks.
  const face = new THREE.Group(), dark = new THREE.MeshPhysicalMaterial({ color: "#10214a", roughness: 0.08, clearcoat: 1, envMapIntensity: 1.3 }), white = new THREE.MeshBasicMaterial({ color: "#fff" });
  const iris = new THREE.MeshBasicMaterial({ color: "#3f78d6", transparent: true, opacity: 0.75 }), ball = new THREE.SphereGeometry(1, 32, 24);
  const blob = (m: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => { const o = new THREE.Mesh(ball, m); o.position.set(x, y, z); o.scale.set(w, h, d); return o; };
  const eyes = [-1, 1].map((side) => {
    const e = new THREE.Group();
    e.add(blob(dark, 0, 0, 0, 0.066, 0.092, 0.04), blob(iris, 0, -0.034, 0.02, 0.043, 0.042, 0.022), blob(white, -0.02, 0.036, 0.036, 0.0215, 0.025, 0.01), blob(white, 0.022, -0.03, 0.041, 0.01, 0.011, 0.006));
    e.position.set(side * 0.118, 0.05, 0.262);
    e.rotation.y = side * 0.16;
    face.add(e);
    return e;
  });
  const swirl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = i * 0.36, r = 0.008 + i * 0.0018; return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0); })), 110, 0.0085, 8);
  const dizzy = [-1, 1].map((side) => { const d = new THREE.Mesh(swirl, dark); d.position.set(side * 0.13, 0.055, 0.292); d.visible = false; face.add(d); return d; });
  const lip = new THREE.MeshStandardMaterial({ color: "#8a4f12", roughness: 0.5 }), smile = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0125, 10, 28, Math.PI * 0.74), lip), mouth = blob(lip, 0, -0.082, 0.262, 0.036, 0.001, 0.012);
  smile.rotation.z = Math.PI * 1.13;
  smile.position.set(0, -0.04, 0.268);
  const blush = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: "#ff9fb4", alphaMap: (() => { const c = document.createElement("canvas"); c.width = c.height = 48; const x = c.getContext("2d") as CanvasRenderingContext2D, q = x.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, "#bbb"); q.addColorStop(1, "#000"); x.fillStyle = q; x.fillRect(0, 0, 48, 48); return new THREE.CanvasTexture(c); })() });
  for (const side of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), blush); c.position.set(side * 0.215, -0.045, 0.262); c.rotation.y = side * 0.3; face.add(c); }
  face.add(smile, mouth);
  body.add(face);

  // The plaster it gets after it has burst: soft fabric that follows the forehead, a pad, and tiny air holes.
  const strip = new THREE.Shape(), pw = 0.15, ph = 0.05, plaster = new THREE.Group();
  strip.absarc(pw - ph, 0, ph, -Math.PI / 2, Math.PI / 2, false);
  strip.absarc(-pw + ph, 0, ph, Math.PI / 2, Math.PI * 1.5, false);
  const bend = (g: THREE.BufferGeometry, lift: number) => { const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + lift - p.getX(i) ** 2 * 1.1 - p.getY(i) ** 2 * 0.8); g.computeVertexNormals(); return g; };
  const tape = new THREE.MeshPhysicalMaterial({ color: "#f08cab", roughness: 0.75, sheen: 0.5, sheenColor: "#fff" }), pad = new THREE.MeshStandardMaterial({ color: "#fff3f5", roughness: 0.9 }), hole = new THREE.MeshBasicMaterial({ color: "#b9506f" });
  const fabric = new THREE.ExtrudeGeometry(strip, { depth: 0.01, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3, curveSegments: 18 });
  plaster.add(new THREE.Mesh(bend(fabric, 0), tape), new THREE.Mesh(bend(new THREE.BoxGeometry(0.1, 0.078, 0.008, 8, 6, 1), 0.017), pad));
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const q = i === 4 ? [0.088, 0] : [0.074 + (i & 1) * 0.028, (i >> 1) * 0.036 - 0.018], d = new THREE.Mesh(new THREE.CircleGeometry(0.0048, 10), hole); d.position.set(side * q[0], q[1], 0.0165 - q[0] ** 2 * 1.1 - q[1] ** 2 * 0.8); plaster.add(d); }
  // It lies on the skin, wherever that is: over the right eye, across the root of the top point.
  const [skinAt] = new THREE.Raycaster(new THREE.Vector3(0.12, 0.225, 2), new THREE.Vector3(0, 0, -1)).intersectObject(star);
  const out = skinAt?.face?.normal ?? new THREE.Vector3(0, 0, 1);
  plaster.position.copy(skinAt?.point ?? new THREE.Vector3(0.12, 0.225, 0.26)).addScaledVector(out, 0.022);
  plaster.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
  plaster.rotateZ(-0.7);
  plaster.scale.setScalar(1.3);
  plaster.visible = false;
  body.add(plaster);

  let lx = 0, ly = 0, tilt = 0, wheel = 0, stretch = 0, give = 0, way = 0;
  return {
    ready: renderer.compileAsync(scene, cam).catch(() => {}),
    draw(s: Look) {
      lx = damp(lx, s.lookX, 6, s.dt); ly = damp(ly, s.lookY, 6, s.dt);
      const speed = Math.hypot(s.vx, s.vy), pace = Math.min(1, speed / 1100);
      tilt = damp(tilt, THREE.MathUtils.clamp(-s.vx / 1300, -0.5, 0.5), 7, s.dt);
      wheel += s.calm ? 0 : s.dt * (4 + s.dizzy * 9);
      // Squash and stretch: a spring that follows the speed, so it overshoots a little when the star stops.
      give += ((pace * 0.3 - stretch) * 190 - give * 13) * s.dt;
      stretch = s.calm ? 0 : THREE.MathUtils.clamp(stretch + give * s.dt, -0.16, 0.32);
      if (speed > 60) way = Math.atan2(-s.vy, s.vx);
      const breath = s.calm ? 0 : Math.sin(s.t * 2.1) * 0.014, L = 1 + stretch, S = 1 / Math.sqrt(L);
      pull.rotation.z = way; pull.scale.set(L, S, 1); turn.rotation.z = -way;
      body.rotation.set(-ly * 0.3 + 0.03, lx * 0.38 + s.spin + (s.calm ? 0 : Math.sin(s.t * 0.8) * 0.12), tilt + (s.calm ? 0 : Math.sin(s.t * 1.1) * 0.07));
      const beat = Math.abs(Math.sin(s.t * 9)) * s.talk, big = 1 + s.near * 0.07;
      body.scale.set(big * (1 - breath - beat * 0.04), big * (1 + breath + beat * 0.05), big);
      // Too much shaking: the eyes turn into spirals and the head goes round.
      const woozy = s.dizzy > 0.42;
      dizzy.forEach((d, i) => { d.visible = woozy; d.rotation.z = wheel * (i ? -1 : 1); });
      eyes.forEach((e) => { e.visible = !woozy; });
      if (!s.calm) { const q = Math.min(1, s.dizzy * 1.3); body.rotation.z += Math.sin(s.t * 11) * 0.2 * q; body.rotation.x += Math.cos(s.t * 11) * 0.12 * q; }
      const swell = s.dizzy > 0.7 ? (s.dizzy - 0.7) * (0.45 + 0.35 * Math.sin(s.t * 40)) : 0;
      body.scale.multiplyScalar((1 + swell) * Math.max(0.001, s.size));
      plaster.visible = s.patched;
      eyes.forEach((e, i) => { e.scale.set(1 + s.near * 0.06, (1 + s.near * 0.08) * (1 - s.blink * 0.93), 1); e.position.x = (i ? 1 : -1) * 0.118 + lx * 0.022; e.position.y = 0.05 + ly * 0.024; });
      const open = Math.max(beat, s.near * 0.55);
      mouth.scale.y = 0.001 + open * 0.03; mouth.position.y = -0.09 - open * 0.006; mouth.visible = open > 0.05;
      renderer.render(scene, cam);
    },
    dispose() {
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      for (const q of [skin, height, env, blush.alphaMap]) q?.dispose();
      renderer.dispose();
    },
  };
}
