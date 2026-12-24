/** Makes the running gold as a seamless tile (gold.webp). Run: node scripts/bake-paint.mjs */
import sharp from "sharp";

let s = 91;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.min(1, Math.max(0, v));
function tile(w, h, turns, fineness) {
  const field = (cell) => {
    const gw = Math.round(w / cell), gh = Math.round(h / cell), g = Float32Array.from({ length: gw * gh }, rnd);
    return (x, y) => {
      const X = (x / w) * gw, Y = (y / h) * gh, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, at = (a, b) => g[(((b % gh) + gh) % gh) * gw + (((a % gw) + gw) % gw)];
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
    };
  };
  const fine = field(fineness), broad = field(fineness * 5.5), F = new Float32Array(w * h), B = new Float32Array(w * h);
  // The wind repeats with the tile: a run to the right that rises and falls, with an eddy or two in it.
  const wind = (x, y) => { const a = (x / w) * TAU, b = (y / h) * TAU; return Math.sin(a + 0.6 * Math.sin(b)) * turns + Math.sin(2 * a - b) * turns * 0.45; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let f = 0, b = 0, n = 0;
    for (const dir of [1, -1]) { let X = x, Y = y; for (let i = 0; i < 26; i++) { const k = 1 - i / 30, a = wind(X, Y); f += fine(X, Y) * k; b += broad(X, Y) * k; n += k; X += Math.cos(a) * 1.7 * dir; Y += Math.sin(a) * 1.7 * dir; } }
    F[y * w + x] = clamp(0.5 + (f / n - 0.5) * 4.4); B[y * w + x] = clamp(0.5 + (b / n - 0.5) * 2.6);
  }
  return { w, h, F, B };
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function dye({ w, h, F, B }, stops, shine) {
  const c = stops.map(hex), out = Buffer.alloc(w * h * 3), at = (x, y) => F[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, t = clamp(B[o] * 0.72 + F[o] * 0.28) * (stops.length - 1.001), i = Math.floor(t), nx = at(x - 1, y) - at(x + 1, y), ny = at(x, y - 1) - at(x, y + 1), light = 1 + (nx * 0.5 + ny * 0.8) * shine;
    for (let k = 0; k < 3; k++) out[o * 3 + k] = Math.min(255, Math.max(0, mix(c[i][k], c[i + 1][k], t - i) * light));
  }
  return sharp(out, { raw: { width: w, height: h, channels: 3 } });
}
const small = tile(480, 240, 0.5, 2.6);
await dye(small, ["#b98620", "#dda92f", "#f3cb58", "#ffe48d", "#fff6cf"], 0.32).webp({ quality: 86 }).toFile("public/world/gold.webp");
