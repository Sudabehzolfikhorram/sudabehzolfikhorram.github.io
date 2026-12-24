/**
 * Paints what grows on Sudabeh's own planet, public/world/planet.webp, and the star trails of the road, public/world/trails.webp.
 * Trees, flowers, a hut and a moon, built the way Van Gogh built them: thousands of short thick strokes that follow the
 * shape, dark first and light last, each one with a ridge that catches the moon. `node scripts/bake-planet.mjs [check.png]`
 * The places in the picture are listed in src/components/world/planet.ts.
 */
import sharp from "sharp";
import { writeFileSync } from "node:fs";

let seed = 41;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd(), pick = (l) => l[(rnd() * l.length) | 0];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (stops) => { const c = stops.map(hex); return (t) => { const k = Math.min(0.9999, Math.max(0, t)) * (c.length - 1), i = k | 0, f = k - i; return c[i].map((v, j) => v + (c[i + 1][j] - v) * f); }; };
const css = (c, k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, v * k)) | 0).join()})`;
let ink = "";
/** One stroke of thick paint: its body, the shadow it throws, and the ridge where the bristles left it. */
function dab(x, y, turn, long, wide, c, bend = 0) {
  const u = Math.cos(turn), v = Math.sin(turn), at = (l, s) => `${(x + u * l - v * s).toFixed(1)} ${(y + v * l + u * s).toFixed(1)}`;
  const line = (o, k, w, q = 1) => `<path d="M${at(-long / 2 * q, o)}Q${at(0, o + bend)} ${at(long / 2 * q, o)}" stroke="${css(c, k)}" stroke-width="${w.toFixed(1)}"/>`;
  ink += line(wide * 0.16, 0.66, wide) + line(0, 1, wide * 0.86) + line(-wide * 0.2, 1.2, wide * 0.22, 0.8) + (wide > 5 ? line(wide * 0.14, 0.86, wide * 0.16, 0.7) : "");
}
/** A branch: strokes along a line that gets thinner. Returns its end. */
function limb(x, y, a, long, wide, col, wild = 0.12) {
  const n = Math.max(3, (long / 9) | 0);
  for (let i = 0; i < n; i++) { const w = wide * (1 - (i / n) * 0.55); for (let k = 0; k < Math.max(1, w / 5); k++) { const o = R(-0.42, 0.42) * w; dab(x - Math.sin(a) * o, y + Math.cos(a) * o, a + R(-0.1, 0.1), long / n * 2.1, Math.max(2, w * 0.36), col(0.62 - (o / w) * 0.9 * Math.sign(Math.sin(a) || 1) + R(-0.15, 0.15))); } x += Math.cos(a) * long / n; y += Math.sin(a) * long / n; a += R(-wild, wild); }
  return [x, y, a];
}
/** A mass of leaves: strokes wind round the middle of each clump, lit from the upper left. */
function crown(clumps, col, size, thick, much = 1) {
  const all = [];
  for (const [cx, cy, r, sy = 0.82] of clumps) for (let i = 0; i < r * r * 0.14 * much; i++) { const a = R(0, 6.283), q = Math.sqrt(rnd()) * r * (rnd() < 0.12 ? 1.2 : 1), x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * sy; all.push([x, y, a, q / r, cx, cy, r, i / (r * r * 0.14 * much)]); }
  all.sort((a, b) => a[7] - b[7] + (a[5] - b[5]) * 0.0004);
  for (const [x, y, a, q, cx, cy, r, z] of all) { const lit = 0.46 + (-(x - cx) * 0.42 - (y - cy) * 0.62) / r * 0.62 + z * 0.16 + R(-0.17, 0.17); dab(x, y, a + 1.57 + R(-0.6, 0.6), R(0.6, 1.3) * size, thick * R(0.75, 1.25), col(lit), R(-3, 3) * q); }
}
const bark = ramp(["#0b1430", "#1c2b52", "#3f4f78", "#8a93ad"]), green = ramp(["#06182c", "#0c3140", "#1d5a55", "#5f9a6a", "#c9d98a"]), gold = ramp(["#33240c", "#7c5510", "#c98d17", "#f4c034", "#ffe47e", "#fffbd6"]);

const cell = {
  autumn(w, h) {
    const x = w / 2, [a, b, c] = limb(x + 4, h - 4, -1.6, h * 0.42, 34, bark);
    for (const [t, l, o] of [[-0.75, 130, 14], [0.7, 120, 12], [-0.15, 150, 13], [0.35, 90, 9]]) limb(a, b + 20, c + t, l, o, bark);
    crown([[x - 120, h * 0.42, 74], [x + 118, h * 0.4, 78], [x - 66, h * 0.27, 92], [x + 62, h * 0.24, 94], [x, h * 0.16, 72], [x - 10, h * 0.38, 86], [x + 6, h * 0.5, 50], [x - 165, h * 0.33, 34], [x + 172, h * 0.31, 32]], gold, 15, 6.4);
  },
  birch(w, h) {
    const x = w / 2, pale = ramp(["#33456f", "#8ea3c8", "#dfe8f6", "#ffffff"]);
    for (const [o, l, t] of [[-10, 0.72, -1.52], [16, 0.6, -1.7]]) { limb(x + o, h - 3, t, h * l, 13, pale, 0.05); }
    for (let i = 0; i < 26; i++) dab(x + R(-20, 24), h - R(20, h * 0.55), R(-0.3, 0.3), R(5, 11), 2.6, hex("#182443"));
    crown([[x - 34, h * 0.36, 42, 1.3], [x + 32, h * 0.3, 46, 1.3], [x, h * 0.27, 44, 1.5], [x - 4, h * 0.15, 40, 1.4], [x + 8, h * 0.45, 40, 1.1]], gold, 11, 5, 1.1);
  },
  cypress(w, h) {
    const n = 1500;
    for (let i = 0; i < n; i++) { const u = R(0, 1), k = Math.sin(Math.min(1, u * 1.12 + 0.06) * Math.PI) ** 0.62 * (1 - u * 0.42) * w * 0.4, s = R(-1, 1), y = h - 6 - u * (h - 34), x = w / 2 + s * k + Math.sin(u * 9) * 9 * u; dab(x, y, -1.57 + s * 0.36 + Math.sin(u * 13 + s * 4) * 0.3, R(24, 46) * (1 - u * 0.3), R(5, 9), green(0.36 - s * 0.24 + (i / n) * 0.26 + R(-0.16, 0.16)), R(-7, 7)); }
  },
  pine(w, h) {
    const x = w / 2, snow = ramp(["#5f83bd", "#a9c6ee", "#e6f1ff", "#ffffff"]);
    limb(x, h - 3, -1.57, h * 0.3, 20, bark, 0.02);
    for (let r = 0; r < 8; r++) { const y = h * 0.86 - r * h * 0.099, wide = (w * 0.46) * (1 - r / 8.6);
      for (let i = 0; i < 74 - r * 6; i++) { const s = R(-1, 1), droop = Math.abs(s) ** 1.4 * 32; dab(x + s * wide, y + droop - R(0, 34) * (1 - Math.abs(s)), (s < 0 ? 2.72 : 0.42) + R(-0.25, 0.25), R(20, 36), R(5, 8.5), green(0.3 - s * 0.16 + R(-0.12, 0.12)), 3); }
      for (let i = 0; i < 40 - r * 3.4; i++) { const s = R(-1, 1), droop = Math.abs(s) ** 1.4 * 32; dab(x + s * wide * 0.95, y + droop - 17 - R(0, 20) * (1 - Math.abs(s)), (s < 0 ? 2.76 : 0.38) + R(-0.16, 0.16), R(16, 34), R(6, 10), snow(0.62 - s * 0.34 + R(-0.2, 0.2)), 3); } }
    for (let i = 0; i < 12; i++) dab(x + R(-4, 4), h * 0.075 + R(0, 26), 1.57 + R(-0.3, 0.3), 20, 6, snow(R(0.5, 1)));
  },
  almond(w, h) {
    seed = 11; const x = w * 0.455, tips = [], petal = ramp(["#8fb4dd", "#cfe2f6", "#fdfcf6", "#ffffff"]);
    const grow = (px, py, a, l, wd, d) => { const [ex, ey, ea] = limb(px, py, a, l, wd, (t) => { const c = bark(t), m = hex("#5b8a86"); return c.map((v, i) => v * 0.72 + m[i] * 0.28); }, 0.2); tips.push([ex, ey, d], [(px + ex) / 2, (py + ey) / 2, d]); if (d > 0) for (const t of d > 2 ? [-0.6, 0.56, -0.02] : [-0.5, 0.48]) grow(ex, ey, ea + t + R(-0.18, 0.18), l * R(0.62, 0.82), wd * 0.62, d - 1); };
    grow(x, h - 4, -1.62, h * 0.215, 25, 4);
    const all = tips.filter((t) => t[1] < h * 0.74).flatMap(([a, b, d]) => Array.from({ length: d < 2 ? 5 : 3 }, () => [a + R(-23, 23), b + R(-21, 21)]));
    for (const [a, b] of all) { const r = R(5.5, 9.5), t0 = R(0, 6), lit = R(0.35, 0.95); for (let k = 0; k < 5; k++) { const t = t0 + k * 1.257; dab(a + Math.cos(t) * r * 0.62, b + Math.sin(t) * r * 0.62, t, r * 0.95, r * 0.78, petal(lit + R(-0.2, 0.2) - Math.sin(t) * 0.12)); } dab(a, b, 0, 2, 3.4, hex(pick(["#f2c335", "#c9d98a"]))); }
  },
  iris(w, h) {
    const blade = ramp(["#0b2f3f", "#1b6158", "#4f9a72", "#b9d88f"]), blue = ramp(["#0d2a86", "#1f55cf", "#4d8df0", "#a9d0ff", "#f1f8ff"]);
    for (let i = 0; i < 62; i++) { let a = -1.57 + R(-0.62, 0.62), x = w / 2 + R(-0.34, 0.34) * w, y = h - 4; const l = R(0.35, 0.72) * h, t = R(0.1, 0.9), b = (a + 1.57) * R(0.03, 0.09); for (let k = 0; k < 9; k++) { dab(x, y, a, l / 6.4, 8.5 * (1 - k / 11), blade(t + k * 0.02), 1); x += Math.cos(a) * l / 9; y += Math.sin(a) * l / 9; a += b; } }
    for (const [fx, fy, r] of [[0.24, 0.34, 32], [0.5, 0.17, 37], [0.77, 0.31, 33], [0.38, 0.5, 26], [0.64, 0.53, 27]]) { const x = fx * w, y = fy * h; for (let k = 0; k < 6; k++) dab(x + R(-2, 2), y + r * 0.7 + k * 13, 1.6, 17, 5, blade(R(0.4, 0.7)));
      for (const [t, l, wd] of [[2.45, 1.05, 0.95], [0.7, 1.05, 0.95], [1.57, 1, 1.1], [-2.05, 1, 0.8], [-1.1, 1, 0.8], [-1.57, 1.08, 0.75]]) for (let q = 0; q < 26; q++) { const u = R(0.12, 1), s = R(-1, 1), wide = Math.sin(u * 2.8) * r * wd * 0.44, px = x + Math.cos(t) * u * r * l - Math.sin(t) * s * wide, py = y + Math.sin(t) * u * r * l + Math.cos(t) * s * wide; dab(px, py, t + s * 0.35, r * 0.36, r * 0.15, blue(0.42 - Math.sin(t) * 0.22 + (1 - Math.abs(s)) * 0.16 + R(-0.16, 0.16)), s * 2); }
      for (const t of [2.45, 0.7, 1.57]) for (let q = 0; q < 4; q++) dab(x + Math.cos(t) * r * (0.24 + q * 0.09), y + Math.sin(t) * r * (0.24 + q * 0.09), t, 9, 4.4, hex(pick(["#ffd23f", "#fff0a8", "#f4b92a"]))); }
  },
  sunflower(w, h) {
    const blade = ramp(["#0c2c34", "#235a48", "#6f9a55", "#cfdc88"]), seedy = ramp(["#231606", "#5a3a0c", "#946016", "#d9a02c"]);
    for (const [fx, fy, r, lean] of [[0.74, 0.44, 42, 0.2], [0.23, 0.38, 45, -0.24], [0.5, 0.17, 54, 0.02]]) { const x = fx * w, y = fy * h; let px = w / 2 + (fx - 0.5) * w * 0.34, py = h - 4; const n = 26; for (let k = 0; k <= n; k++) { const u = k / n, qx = px + (x - px) * u ** 1.6, qy = py + (y - py) * u; dab(qx, qy, Math.atan2(y - py, (x - px) * 1.6 * Math.max(0.2, u)), 26, 11 - u * 3, blade(0.45 + R(-0.18, 0.18))); if (k === 8 || k === 14 || k === 19) { const side = k === 14 ? 1 : -1; for (let q = 0; q < 46; q++) { const v = R(0, 1), s = R(-1, 1), t = side > 0 ? -0.35 : -2.8; dab(qx + Math.cos(t) * v * 62 - Math.sin(t) * s * Math.sin(v * 3) * 20, qy + Math.sin(t) * v * 62 + v * v * 26 + Math.cos(t) * s * Math.sin(v * 3) * 20, t + s * 0.5 * side + v * 0.4 * side, 18, 6.5, blade(0.5 - s * 0.25 + R(-0.15, 0.15))); } } }
      const sq = 0.93; for (const [ring, col0, l0] of [[0, 0.32, 1.02], [1, 0.6, 0.94], [2, 0.78, 0.8]]) for (let k = 0; k < 24; k++) { const t = (k + ring * 0.5) / 24 * 6.283 + R(-0.09, 0.09), l = l0 * r * R(0.9, 1.12); for (let q = 0; q < 3; q++) dab(x + Math.cos(t) * (r * 0.36 + l * 0.32) + R(-2, 2), y + (Math.sin(t) * (r * 0.36 + l * 0.32)) * sq + R(-2, 2), t + lean * 0.3, l * 0.62, r * 0.15, gold(col0 - Math.sin(t) * 0.12 + R(-0.09, 0.12)), R(-3, 3)); }
      for (let k = 0; k < 210; k++) { const t = k * 2.39996, q = Math.sqrt(k / 210) * r * 0.45; dab(x + Math.cos(t) * q, y + Math.sin(t) * q * sq, t + 1.2, 7.5, 4.4, seedy(q / r * 1.6 - Math.sin(t) * 0.14 + R(-0.15, 0.15))); } }
  },
  grass(w, h) { const c = ramp(["#0a2a3c", "#1d5a58", "#6fa678", "#d3e3a0"]); for (let i = 0; i < 90; i++) { let a = -1.57 + R(-0.75, 0.75), x = w / 2 + R(-0.4, 0.4) * w, y = h - 2; const l = R(0.4, 0.92) * h, t = R(0.15, 0.85), b = R(-0.08, 0.08); for (let k = 0; k < 6; k++) { dab(x, y, a, l / 4.4, 5.4 * (1 - k / 7.5), c(t + k * 0.05)); x += Math.cos(a) * l / 6; y += Math.sin(a) * l / 6; a += b; } } },
  wheat(w, h) { for (let i = 0; i < 78; i++) { let a = -1.57 + R(-0.5, 0.5), x = w / 2 + R(-0.4, 0.4) * w, y = h - 2; const l = R(0.5, 0.86) * h, t = R(0.25, 0.75), b = R(-0.07, 0.07); for (let k = 0; k < 6; k++) { dab(x, y, a, l / 4.6, 3.6, gold(t)); x += Math.cos(a) * l / 6; y += Math.sin(a) * l / 6; a += b; } for (let k = 0; k < 5; k++) for (const s of [-0.5, 0.5]) dab(x + Math.cos(a) * k * 5, y + Math.sin(a) * k * 5, a + s, 9, 4, gold(t + 0.24)); } },
  peak(w, h) {
    const rock = ramp(["#0a1a44", "#1c3a7a", "#4a71b4", "#9dbfea"]), snow = ramp(["#6f97d6", "#b9d5f8", "#f0f7ff", "#ffffff"]), top = [[0, 1], [0.13, 0.74], [0.25, 0.6], [0.36, 0.34], [0.46, 0.05], [0.53, 0.14], [0.6, 0.36], [0.68, 0.3], [0.78, 0.56], [0.9, 0.76], [1, 1]], ridge = (u) => { const i = Math.max(1, top.findIndex((p) => p[0] >= u)), [a, b] = [top[i - 1], top[i]]; return b[1] + (a[1] - b[1]) * ((b[0] - u) / (b[0] - a[0])); };
    for (let i = 0; i < 2500; i++) { const u = R(0.01, 0.99), g = ridge(u), v = g + (1 - g) * R(0, 1) ** 0.85, z = i / 2500, face = Math.sin(u * 23 + v * 6) * 0.5 + (u < 0.47 ? 0.35 : -0.3), depth = (v - g) / (1.02 - g); const white = depth < 0.5 + Math.sin(u * 41) * 0.16 + R(-0.14, 0.14); const t = (face > 0 ? 2.12 : 0.98) + R(-0.24, 0.24); dab(u * w, 6 + v * (h - 8), t, R(20, 40), R(7, 12), (white ? snow : rock)(0.5 + face * 0.42 + z * 0.12 + R(-0.12, 0.12)), R(-4, 4)); }
  },
  hut(w, h) {
    const wall = ramp(["#10204f", "#24407f", "#4f74b8", "#a9c4ea"]), roof = ramp(["#0a1236", "#1a2c66", "#3c5aa6", "#8fb0e6"]), x = w / 2, g = h * 0.56, b = h - 4, warm = ["#ffd75a", "#fff3b8", "#f4b92a", "#ffe48a"];
    for (let i = 0; i < 420; i++) { const px = R(-0.33, 0.33) * w, py = R(g - 30, b); dab(x + px, py, 1.57 + R(-0.12, 0.12), R(18, 30), R(7, 10), wall(0.42 - px / w * 0.9 + R(-0.14, 0.14))); }
    for (let i = 0; i < 150; i++) { const s = R(-1, 1) * 0.36 * w, t = R(0, 1); dab(x + s * t, g - 32 - (1 - t) * h * 0.24 + 0, 1.57, 24, 9, wall(0.4 + R(-0.12, 0.12))); }
    for (const s of [-1, 1]) for (let i = 0; i < 230; i++) { const u = R(0, 1), v = R(0, 1); dab(x + s * u * w * 0.44, g - h * 0.37 + u * h * 0.37 + v * 24 - 4, s * 0.86, R(24, 38), R(8, 11), roof(0.56 - s * 0.24 - v * 0.2 + R(-0.12, 0.12))); }
    for (let i = 0; i < 26; i++) dab(x + w * 0.2 + R(-9, 9), g - h * 0.37 + R(-8, 48), 1.57, 16, 8, wall(R(0.2, 0.6)));
    const lit = (cx, cy, ww, hh) => { for (let i = 0; i < ww * hh * 0.04; i++) dab(cx + R(-0.5, 0.5) * ww, cy + R(-0.5, 0.5) * hh, 1.57 + R(-0.2, 0.2), 14, 7, hex(pick(warm))); for (const [px, py, a, l] of [[-0.55, 0, 1.57, hh], [0.55, 0, 1.57, hh], [0, -0.55, 0, ww], [0, 0.55, 0, ww], [0, 0, 1.57, hh], [0, 0, 0, ww]]) dab(cx + px * ww, cy + py * hh, a, l * 1.14, 5, hex("#0d1a42")); };
    lit(x - w * 0.17, g + h * 0.17, 40, 44); lit(x, g - h * 0.13, 28, 28);
    for (let i = 0; i < 46; i++) dab(x + w * 0.15 + R(-19, 19), b - R(8, 76), 1.57, 24, 8, hex(pick(["#c98d17", "#a87213", "#e0a824"])));
    dab(x + w * 0.15 + 13, b - 38, 0, 3, 5, hex("#fff3b8"));
  },
  boat(w, h) {
    const hull = ramp(["#0d1f4d", "#2a55a8", "#7fb0f0"]), sail = ramp(["#9db9de", "#e9f1fb", "#fffdf2"]);
    for (let i = 0; i < 150; i++) { const u = R(-1, 1), v = R(0, 1); if (v > 1 - Math.abs(u) ** 3) continue; dab(w / 2 + u * w * 0.4 * (1 - v * 0.16), h * 0.76 + v * h * 0.16 - u * u * 8, 0.04, 24, 7, v < 0.22 ? hex("#ffd75a") : hull(0.7 - v * 0.6 + R(-0.12, 0.12))); }
    for (let i = 0; i < 24; i++) dab(w / 2, h * 0.76 - i * h * 0.03, 1.57, 12, 4, hex("#8a6a2c"));
    for (let i = 0; i < 330; i++) { const v = rnd(), u = R(0, 1) * v; dab(w / 2 + 8 + u * w * 0.34 + Math.sin(v * 3) * 5, h * 0.07 + v * h * 0.62, 1.3 + u * 0.3, 24, 7, sail(0.78 - u * 0.7 + R(-0.15, 0.15))); if (i < 170) dab(w / 2 - 8 - u * w * 0.26, h * 0.16 + v * h * 0.52, 1.8, 20, 6.5, sail(0.5 - u * 0.4 + R(-0.15, 0.15))); }
  },
  moon(w, h) {
    const x = w / 2, y = h / 2;
    for (let q = 0; q < 15; q++) { const r = w * (0.47 - q * 0.0165), n = Math.max(14, r * 0.62) | 0; for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + R(-0.05, 0.05), k = q / 15; ink += `<g opacity="${(0.1 + Math.sin(k * 2.7) * 0.36).toFixed(2)}">`; dab(x + Math.cos(t) * r, y + Math.sin(t) * r, t + 1.57, R(22, 40), R(6, 9), k < 0.5 ? hex(pick(["#4d8df0", "#9cc6ff", "#2f66cf", "#e6d58a"])) : gold(0.45 + k * 0.3 + R(-0.15, 0.15)), 5); ink += "</g>"; } }
    const r = w * 0.185; for (let i = 0; i < 1100; i++) { const t = R(0, 6.283), q = Math.sqrt(rnd()) * r, px = Math.cos(t) * q, py = Math.sin(t) * q; if (Math.hypot(px - r * 0.42, py + r * 0.16) < r * 0.78) continue; dab(x + px, y + py, t + 1.57 + R(-0.2, 0.2), R(12, 22), R(5, 8), gold(0.72 - px / r * 0.16 - py / r * 0.12 + R(-0.12, 0.16)), 3); }
  },
};
const PLACES = { autumn: [0, 0, 480, 560], pine: [480, 0, 340, 560], almond: [820, 0, 480, 560], cypress: [1300, 0, 240, 560], birch: [1540, 0, 230, 560], sunflower: [1770, 0, 278, 560], peak: [0, 560, 620, 440], hut: [620, 560, 300, 330], iris: [920, 560, 280, 330], moon: [1200, 560, 400, 400], boat: [1600, 560, 210, 260], grass: [1600, 820, 200, 150], wheat: [1810, 560, 200, 230] };
const parts = await Promise.all(Object.entries(PLACES).map(async ([name, [left, top, w, h]]) => { ink = ""; seed = 977 + left * 3 + top; cell[name](w, h); return { input: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="none" stroke-linecap="round">${ink}</g></svg>`), { unlimited: true }).png().toBuffer(), left, top }; }));
const sheet = await sharp({ create: { width: 2048, height: 1000, channels: 4, background: "#0000" } }).composite(parts).png().toBuffer();
await sharp(sheet).webp({ quality: 74, alphaQuality: 85, effort: 5 }).toFile("public/world/planet.webp");

// Star trails: thousands of short lines, laid along the road round the black hole.
const W = 2048, H = 512, sum = new Float32Array(W * H * 3);
for (let i = 0; i < 2900; i++) { const long = 30 + rnd() ** 3 * 620, x = rnd() * W, y = (rnd() * H) | 0, a = 25 + rnd() ** 4 * 230, g = rnd(), c = g > 0.86 ? [1, 0.84, 0.55] : g > 0.55 ? [0.92, 0.95, 1] : [0.5, 0.7, 1]; for (let k = 0; k < long; k++) { const u = k / long, v = a * (u < 0.8 ? u / 0.8 : (1 - u) / 0.2), p = (y * W + ((x + k) | 0) % W) * 3; for (let q = 0; q < 3; q++) sum[p + q] += v * c[q]; } }
await sharp(Buffer.from(Uint8Array.from(sum, (v) => Math.min(255, v))), { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 58, effort: 5 }).toFile("public/world/trails.webp");
if (process.argv[2]) writeFileSync(process.argv[2], await sharp(sheet).flatten({ background: "#14265c" }).png().toBuffer());
