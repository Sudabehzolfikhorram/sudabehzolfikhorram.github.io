/**
 * Makes swirl.webp, the painted sky that fills the page when Nabat bursts: the light of the Milky Way pulled into brush
 * strokes along the winds of The Starry Night. The approved picture is frozen, so run this into another folder only.
 * The photographed galaxy and the oil paint behind the pages come from bake-galaxy.mjs.
 * Run: node scripts/bake-sky.mjs (add a folder to get a quick small proof there instead)
 */
import sharp from "sharp";

const small = process.argv[2], W = small ? 640 : 1920, H = W * 9 / 16, A = 16 / 9, OUT = small ?? "public/world";
// The winds are written once, in sky.ts, and read from there so both always agree. x, y, radius, turn.
/** The winds in the painted sky that fills the page when Nabat bursts: x, y, radius, and which way they turn. */
const EDDIES = [[-1.24, 0.3, 0.34, 1], [1.36, -0.02, 0.22, -1]];
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1); return (p + (q - p) * a) * (1 - b) + (r + (s - r) * a) * b; };
const fbm = (x, y, o = 6) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; const t = x * 1.62 - y * 1.21 + 11.3; y = x * 1.21 + y * 1.62 - 7.7; x = t; a *= 0.53; } return s / n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const TILT = 0.5, ct = Math.cos(TILT), st = Math.sin(TILT);

const real = new Float32Array(W * H * 3);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = ((i + 0.5) / W * 2 - 1) * A, y = 1 - (j + 0.5) / H * 2;
  // Along the band and across it, with the band itself a little ragged.
  const wx = fbm(x * 1.5 + 3, y * 1.5, 5) - 0.5, wy = fbm(x * 1.5 - 9, y * 1.5 + 5, 5) - 0.5;
  const u = x * ct + y * st - 0.1, v = -x * st + y * ct - 0.13 + wy * 0.42 + 0.05 * Math.sin(u * 2.2);
  const cloud = fbm(x * 3.1 + wx * 2.2 + 20, y * 3.1 + wy * 2.2, 7), fine = fbm(x * 11 + wx * 4, y * 11 + wy * 4, 5);
  const wide = Math.exp(-((v / 0.62) ** 2)), band = Math.exp(-((v / (0.25 + 0.1 * Math.exp(-u * u * 1.6))) ** 2)), core = Math.exp(-((u / 0.62) ** 2) - (v / 0.23) ** 2);
  // Dust: dark rivers down the middle, branching out of it.
  const river = 1 - Math.abs(2 * fbm(u * 2.3 + 40 + wx, v * 5.2 + wy * 2, 6) - 1), dust = step(0.72, 0.97, river * (0.72 + 0.36 * Math.exp(-((v / 0.15) ** 2)))) * band;
  const glow = (wide * 0.2 + band * 0.62 * (0.35 + 1.25 * step(0.32, 0.72, cloud)) + core * 0.62 * (0.5 + cloud)) * (1 - 0.6 * dust) * (0.78 + 0.44 * fine);
  // A sky full of stars too faint to tell apart.
  const h1 = hash(i, j), h2 = hash(i + 7919, j + 104729), faint = h1 > 0.975 - 0.16 * band ? (h2 ** 3.2) * (0.3 + 0.85 * band * (0.4 + cloud)) * (1 - 0.7 * dust) : 0;
  const warm = clamp(core * 1.2 + 0.55 * band * step(0.42, 0.7, cloud) + 0.5 * dust), g = glow, o = (j * W + i) * 3, far = fbm(x * 0.9 + 60, y * 0.9, 4);
  const base = [0.020 + 0.020 * far, 0.050 + 0.048 * far, 0.140 + 0.115 * far], cool = [0.32, 0.55, 1.0], gold = [1.06, 0.80, 0.48];
  for (let k = 0; k < 3; k++) real[o + k] = base[k] * (1 - 0.35 * dust) + g * mix(cool[k], gold[k], warm) * 0.8 + (g ** 2.6) * 0.24 + faint * [0.92, 0.96, 1][k] * 0.85;
}
const tone = (v) => 255 * clamp(1 - Math.exp(-1.25 * v)) ** 0.9;

// The winds: a slow river of air along the galaxy, and eddies in it.
const wind = (x, y) => {
  let a = ct * 0.5 - st * 0.22 * Math.sin(x * 2.4 + y), b = st * 0.5 + ct * 0.22 * Math.sin(x * 2.4 + y);
  for (const [cx, cy, r, s] of EDDIES) { const dx = x - cx, dy = y - cy, k = Math.exp(-(dx * dx + dy * dy) / (r * r)) * s * 4.4 / r; a += -dy * k - dx * k * 0.1 * Math.sign(s); b += dx * k - dy * k * 0.1 * Math.sign(s); }
  const l = Math.hypot(a, b) || 1;
  return [a / l, b / l];
};
// Dabs of paint: each cell of a coarse grain has its own colour, lighter or darker than the sky it covers.
const grain = new Float32Array(W * H), hue = new Float32Array(W * H), at = (f, x, y) => f[clamp(Math.round(y), 0, H - 1) * W + clamp(Math.round(x), 0, W - 1)];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { grain[j * W + i] = vn(i / 3.4, j / 3.4); hue[j * W + i] = vn(i / 7.5 + 90, j / 7.5); }
const ink = new Float32Array(W * H * 3), deep = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  let g = 0, q = 0, n = 0; const c = [0, 0, 0];
  for (const dir of [1, -1]) { let X = i, Y = j; for (let s = 0; s < 22; s++) {
    const k = 1 - s / 25; g += at(grain, X, Y) * k; q += at(hue, X, Y) * k; n += k;
    const o = (clamp(Math.round(Y), 0, H - 1) * W + clamp(Math.round(X), 0, W - 1)) * 3; for (let e = 0; e < 3; e++) c[e] += real[o + e] * k;
    const [a, b] = wind((X / W * 2 - 1) * A, 1 - Y / H * 2); X += a * 2 * dir; Y -= b * 2 * dir;
  } }
  g = clamp(0.5 + (g / n - 0.5) * 4.2); q = clamp(0.5 + (q / n - 0.5) * 3.6);
  const x = ((i + 0.5) / W * 2 - 1) * A, y = 1 - (j + 0.5) / H * 2, o = (j * W + i) * 3; let rings = 0, heart = 0;
  for (const [cx, cy, r] of EDDIES) { const d = Math.hypot(x - cx, y - cy) / r; rings += Math.exp(-((d / 1.05) ** 2)) * (0.5 + 0.5 * Math.cos(d * 13 + (g - 0.5) * 2.6)); heart += Math.exp(-((d / 0.3) ** 2)); }
  const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / n, lift = clamp(rings, 0, 1), sun = clamp(heart);
  for (let e = 0; e < 3; e++) {
    let v = c[e] / n * (0.55 + 0.95 * g) + [0.05, 0.12, 0.26][e] * (0.35 + q);
    v = mix(v, [0.42, 0.70, 1.12][e] * (0.45 + 0.75 * g), lift * 0.55 * (0.4 + 0.6 * q));
    // A little gold runs through the brightest strokes, and burns in the heart of every eddy.
    v = mix(v, [1.7, 1.22, 0.46][e] * (0.55 + 0.6 * g), clamp(step(0.62, 0.95, q) * step(0.2, 0.6, lum + lift * 0.45) * 0.5 + sun * 0.6));
    ink[o + e] = v;
  }
  deep[j * W + i] = g;
}
// Paint has thickness: light from the upper left catches the edge of every stroke.
for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const o = j * W + i, l = 1 + (deep[o + 1] - deep[o - 1]) * 0.55 + (deep[o + W] - deep[o - W]) * 0.75; for (let e = 0; e < 3; e++) ink[o * 3 + e] *= clamp(l, 0.55, 1.6); }
await save(ink, "swirl", 74);

async function save(f, name, quality) {
  const out = Buffer.alloc(W * H * 3);
  for (let o = 0; o < out.length; o++) out[o] = tone(f[o]) + (Math.random() - 0.5) * 1.5;
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality }).toFile(`${OUT}/${name}.webp`);
}
