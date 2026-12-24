/**
 * Makes the sky behind every page, twice, in the same place. galaxy.webp is the Milky Way as a long exposure shows it: its
 * light is made of tens of thousands of separate stars, and the dust in front of it dims and reddens what is behind.
 * oil.webp is the same light laid down as thick, separate dabs of paint along the winds of The Starry Night (the winds are
 * the ones in sky.ts). Run: node scripts/bake-galaxy.mjs (add a folder to get small proofs there instead)
 */
import sharp from "sharp";

const small = process.argv[2], W = small ? 1280 : 2560, H = W * 9 / 16, A = 16 / 9, OUT = small ?? "public/world", S = W / 2560;
const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10), p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1); return (p + (q - p) * a) * (1 - b) + (r + (s - r) * a) * b; };
const fbm = (x, y, o = 6) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; const t = x * 1.62 - y * 1.21 + 11.3; y = x * 1.21 + y * 1.62 - 7.7; x = t; a *= 0.52; } return s / n; };
/** Thin branching threads: what dust looks like against light. */
const ridge = (x, y, o = 7) => { let s = 0, a = 0.5, n = 0, w = 1; for (let i = 0; i < o; i++) { const r = (1 - Math.abs(2 * vn(x, y) - 1)) ** 2; s += a * r * w; n += a; w = Math.min(1, r * 1.7); const t = x * 1.62 - y * 1.21 + 5.1; y = x * 1.21 + y * 1.62 - 3.3; x = t; a *= 0.6; } return s / n; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const TILT = 0.5, ct = Math.cos(TILT), st = Math.sin(TILT);
const real = new Float32Array(W * H * 3), clear = new Float32Array(W * H), rich = new Float32Array(W * H);

for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = ((i + 0.5) / W * 2 - 1) * A, y = 1 - (j + 0.5) / H * 2, o = j * W + i;
  const u = x * ct + y * st - 0.1, v = -x * st + y * ct - 0.13 + 0.05 * Math.sin(u * 2.2);
  const wx = fbm(u * 2.1 + 3, v * 2.1, 5) - 0.5, wy = fbm(u * 2.1 - 9, v * 2.1 + 5, 5) - 0.5;
  // The light: a smooth disc, a bulge at its centre, and brighter clouds of stars in it.
  const disc = Math.exp(-Math.abs(v) / 0.19) * 0.62 + Math.exp(-((v / 0.4) ** 2)) * 0.2, bulge = Math.exp(-((u / 0.52) ** 2) - (v / 0.25) ** 2);
  const crowd = step(0.38, 0.72, fbm(u * 3.4 + wx, v * 5 + wy, 6)), light = disc * (0.42 + 0.75 * crowd) * (0.7 + 0.3 * Math.exp(-((u / 1.5) ** 2))) + bulge * 0.72;
  // The dust: a dark lane down the middle that splits and frays into threads.
  const lane = v + 0.02 + wy * 0.16 + wx * 0.05, body = Math.exp(-((lane / (0.05 + 0.035 * Math.abs(u))) ** 2)), reach = Math.exp(-((v / 0.2) ** 2));
  const thread = ridge(u * 2.6 + wx * 1.1 + 7, v * 4.6 + wy * 1.1, 8), tau = body * (0.8 + 2.4 * thread) + reach * 4.4 * step(0.3, 0.72, thread) * (0.35 + fbm(u * 5 + 30, v * 7, 5));
  const through = [Math.exp(-tau * 0.72), Math.exp(-tau * 0.98), Math.exp(-tau * 1.26)], far = Math.exp(-((v / 0.75) ** 2)), warm = clamp(bulge * 1.1 + 0.25 * crowd * disc);
  const cool = [0.62, 0.78, 1.06], pale = [1.06, 0.88, 0.64], night = [0.010, 0.024, 0.066];
  const grit = 0.62 + 0.76 * hash(i, j) * hash(i + 31, j + 77) * 2;
  for (let k = 0; k < 3; k++) real[o * 3 + k] = night[k] * (1 + 0.9 * far) + light * mix(cool[k], pale[k], warm) * through[k] * 0.62 * grit + far * [0.006, 0.014, 0.034][k];
  clear[o] = through[1]; rich[o] = clamp(disc * (0.5 + crowd) + bulge);
}
// The stars, one by one. Most are faint; every step brighter is rarer.
const soft = Float32Array.from(real);
const N = Math.round(150000 * S * S);
for (let n = 0, seed = 0; n < N && seed < N * 6; seed++) {
  const px = hash(seed, 11) * W, py = hash(seed, 12) * H, o = (py | 0) * W + (px | 0), mag = hash(seed, 13) ** -0.56 - 1;
  if (hash(seed, 14) > (0.13 + 0.87 * rich[o]) * (0.12 + 0.88 * clear[o])) continue;
  n++;
  const lum = Math.min(5, 0.10 + mag * 0.062), r = (0.62 + Math.min(1.5, lum * 0.42)) * Math.max(0.8, S), t = hash(seed, 15), tint = t > 0.82 ? [1.1, 0.84, 0.56] : t > 0.5 ? [1, 0.97, 0.92] : [0.74, 0.88, 1.14], R = Math.ceil(r * 3 + (lum > 1.4 ? lum * 4 : 0));
  for (let j = Math.floor(py) - R; j <= py + R; j++) for (let i = Math.floor(px) - R; i <= px + R; i++) {
    if (i < 0 || j < 0 || i >= W || j >= H) continue;
    const d = Math.hypot(i + 0.5 - px, j + 0.5 - py), a = lum * (Math.exp(-((d / r) ** 2)) + (lum > 1.4 ? 0.035 * Math.exp(-d / (lum * 1.6)) : 0));
    for (let k = 0; k < 3; k++) real[(j * W + i) * 3 + k] += a * tint[k];
  }
}
await save(real, W, H, "galaxy", 82);

// Paint. Colour comes from the light above, pushed towards cobalt and gold; the shape comes from the winds.
const w = small ? 1280 : 2048, h = w * 9 / 16, K = w / 2048, ink = new Float32Array(w * h * 3), deep = new Float32Array(w * h);
const wind = (x, y) => {
  const f = 0.22 * Math.sin(x * 2.4 + y); let a = 0.4388 - 0.4794 * f, b = 0.2397 + 0.8776 * f;
  for (const [cx, cy, r, s] of [[-1.24, 0.3, 0.34, 1], [1.36, -0.02, 0.22, -1]]) { const dx = x - cx, dy = y - cy, k = Math.exp(-(dx * dx + dy * dy) / (r * r)) * s * 4.4 / r; a -= dy * k; b += dx * k; }
  const l = Math.hypot(a, b) || 1;
  return [a / l, b / l];
};
const blurred = await sharp(Buffer.from(Float32Array.from(soft, (v) => Math.min(255, v * 200))), { raw: { width: W, height: H, channels: 3 } }).resize(320, 180).blur(1.6).raw().toBuffer();
const under = (x, y) => { const o = (clamp(Math.round((1 - y) * 90), 0, 179) * 320 + clamp(Math.round((x / A + 1) * 160), 0, 319)) * 3; return [blurred[o] / 200, blurred[o + 1] / 200, blurred[o + 2] / 200]; };
let id = 1;
for (const [gap, long, wide, share] of [[11, 40, 8, 1], [10, 34, 5.6, 0.9], [12, 26, 4, 0.5]]) {
  const g = gap * K, spots = [];
  for (let j = 0; j < h / g; j++) for (let i = 0; i < w / g; i++) spots.push([(i + hash(id, 1)) * g, (j + hash(id++, 2)) * g]);
  spots.sort((a, b) => hash(a[0] * 99 | 0, a[1] * 99 | 0) - hash(b[0] * 99 | 0, b[1] * 99 | 0));
  for (const [cx, cy] of spots) {
    const q = id++, pick = hash(q, 3);
    if (pick > share) continue;
    const X = (cx / w * 2 - 1) * A, Y = 1 - cy / h * 2, base = under(X, Y), lum = base[0] * 0.3 + base[1] * 0.59 + base[2] * 0.11, L = long * K * (0.6 + 0.8 * hash(q, 4)), B = wide * K * (0.65 + 0.6 * hash(q, 5));
    const v = 0.55 + 0.95 * hash(q, 6), kind = hash(q, 7), gold = kind > 0.93 - 0.32 * step(0.12, 0.5, lum), sky = kind < 0.24;
    const own = gold ? [0.92, 0.62, 0.20] : sky ? [0.20, 0.46, 0.78] : [0.07, 0.17, 0.44], col = own.map((c, k) => (mix(c * (0.38 + 1.5 * lum), base[k] * [1.0, 1.08, 1.25][k] * 1.25, gold || sky ? 0.3 : 0.52) + [0.004, 0.014, 0.05][k]) * v);
    // Follow the wind while the brush is down, so long dabs curve.
    const [wa, wb] = wind(X, Y), turn = (hash(q, 8) - 0.5) * 0.24, ca = wa * Math.cos(turn) - wb * Math.sin(turn), sa = wa * Math.sin(turn) + wb * Math.cos(turn), [ea, eb] = wind(X + ca * L / h, Y + sa * L / h), curve = clamp((ca * eb - sa * ea) / L, -0.03, 0.03), R = Math.ceil(L / 2 + B);
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(h - 1, cy + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(w - 1, cx + R); i++) {
      const dx = i + 0.5 - cx, dy = -(j + 0.5 - cy), s = (dx * ca + dy * sa) / (L / 2); if (s < -1 || s > 1) continue;
      const t = (-dx * sa + dy * ca - curve * (s * L / 2) ** 2) / (B * (0.72 + 0.28 * Math.sqrt(1 - s * s)) * Math.min(1, (1 - Math.abs(s)) * 5 + 0.25)); if (t < -1 || t > 1) continue;
      const hair = vn(t * 5 + q * 7.3, s * 1.6 + q), edge = (1 - Math.abs(t)) * (0.8 + 0.8 * hair), a = clamp(edge * 4) * clamp((1 - s) * 3 * (0.4 + hair)), o = j * w + i;
      if (a < 0.02) continue;
      for (let k = 0; k < 3; k++) ink[o * 3 + k] = mix(ink[o * 3 + k], col[k] * (0.82 + 0.36 * hair), a);
      // A brush leaves a ridge of paint on both sides and where it lifts.
      deep[o] = mix(deep[o], 0.35 + 0.65 * Math.abs(t) ** 2 * (0.4 + hair) + 0.25 * hair + 0.35 * clamp((s - 0.7) * 3), a);
    }
  }
}
const lit = new Float32Array(w * h * 3);
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const o = j * w + i, l = ((deep[o + 1] ?? 0) - (deep[o - 1] ?? 0)) * 0.6 + ((deep[o + w] ?? deep[o]) - (deep[o - w] ?? deep[o])) * 0.9;
  for (let k = 0; k < 3; k++) lit[o * 3 + k] = Math.max(0, ink[o * 3 + k] * clamp(1 + l * 0.9, 0.5, 1.7) + Math.max(0, l - 0.3) * 0.07);
}
await save(lit, w, h, "oil", 66);

async function save(f, w, h, name, quality) {
  const out = Buffer.alloc(w * h * 3);
  for (let o = 0; o < out.length; o++) out[o] = 255 * clamp(1 - Math.exp(-1.6 * f[o])) ** 0.8 + (hash(o, 5) - 0.5) * 1.4;
  await sharp(out, { raw: { width: w, height: h, channels: 3 } }).resize(1792).webp({ quality, effort: 6 }).toFile(`${OUT}/${name}.webp`);
}
