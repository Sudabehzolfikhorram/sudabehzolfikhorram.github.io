// The cover of every project: its logo as a real, solid thing, floating in a galaxy of the project's own colour.
// node scripts/bake-covers.mjs [slug …]
// Every cover follows the same rule, so they belong together, and every one has its own colour and its own piece of sky. The sky
// is a photograph-like galaxy with a little Van Gogh in it: brush strokes that only show near the corners. No screens: a cover
// should not promise a product it does not show.
import { mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), OUT = join(root, "public/world/covers");
const spot = (n) => join(root, `public/world/spots/${n}.webp`);

/**
 * paint: the dark of the sky, its light, and the light on the logo. tall: the logo, as a part of the cover. deep: how thick it is.
 * smooth: how much of a rough edge to iron out; ring: draws the outer ring as a true circle (where it begins to be alone, its
 * inner edge); file: a sharper original; sky: which piece of the galaxy (across, down, turned, mirrored); ground: also make it
 * without the logo, for the back of the card on the work page.
 */
const COVERS = {
  iaps: { logo: "iaps", paint: ["#061233", "#2f7dff", "#bfe0ff"], tall: 0.38, deep: 1, file: "iaps.svg", sky: [0.5, 0.42, 0, 0], ground: true },
  atlas: { logo: "atlas", paint: ["#071033", "#3a78e8", "#c3dcff"], tall: 0.46, deep: 0.35, globe: true, sky: [0.3, 0.6, 1, 0], ground: true },
  kudos: { logo: "kudos", paint: ["#230614", "#c93a56", "#ffd0d6"], tall: 0.38, deep: 1, smooth: 2.2, sky: [0.55, 0.4, 0, 1], ground: true },
  tamdid: { logo: "tamdid", paint: ["#0a1645", "#4a90f2", "#d5e8ff"], tall: 0.27, deep: 0.8, sky: [0.7, 0.3, 0, 0], ground: true },
  "investment-advisor": { logo: "investment-advisor", paint: ["#032028", "#14b8a8", "#c4fff4"], tall: 0.38, deep: 1, sky: [0.45, 0.5, 1, 1], ground: true },
  remeet: { logo: "remeet", paint: ["#04202f", "#17a8dc", "#c9f0ff"], tall: 0.36, deep: 1, file: "remeet.svg", sky: [0.6, 0.55, 1, 0] },
  novinhost: { logo: "novinhost", paint: ["#081339", "#2f6bd0", "#ccdfff"], tall: 0.44, deep: 0.5, smooth: 4.6, ring: [0.87, 0.925], sky: [0.25, 0.7, 0, 1] },
  azman: { logo: "azman", paint: ["#0a1c46", "#4d9bf5", "#d6eaff"], tall: 0.36, deep: 1, smooth: 2.6, sky: [0.62, 0.35, 1, 1] },
  hamgam: { logo: "hamgam", paint: ["#04231f", "#2fbf8c", "#cdfbe6"], tall: 0.34, deep: 1, smooth: 3, sky: [0.4, 0.45, 0, 0] },
  "azman-erp": { logo: "azman-erp", paint: ["#0b1530", "#6f8fc4", "#e0eaff"], tall: 0.36, deep: 1, smooth: 2.6, sky: [0.5, 0.6, 1, 0] },
  kaaryar: { logo: "kaaryar", paint: ["#04200f", "#2b9a5c", "#d2ffdf"], tall: 0.38, deep: 1, sky: [0.35, 0.4, 0, 1] },
  nanvanamak: { logo: "nanvanamak", paint: ["#241703", "#c8983c", "#fff1c9"], tall: 0.44, deep: 0.7, smooth: 1.6, sky: [0.58, 0.45, 1, 1] },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Always the same "random" numbers, so a cover never changes by itself. */
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Three passes of a running average, each way: as soft as a real blur, and fine enough to take slopes from. */
const blur = (map, W, H, r) => {
  let a = Float32Array.from(map), b = new Float32Array(W * H);
  const k = Math.max(1, Math.round(r));
  const pass = (n, m, step, next) => { for (let j = 0; j < m; j++) { const o = j * next; let sum = 0; for (let q = -k; q <= k; q++) sum += a[o + clamp(q, 0, n - 1) * step]; for (let q = 0; q < n; q++) { b[o + q * step] = sum / (2 * k + 1); sum += a[o + Math.min(n - 1, q + k + 1) * step] - a[o + Math.max(0, q - k) * step]; } } [a, b] = [b, a]; };
  for (let t = 0; t < 3; t++) { pass(W, H, 1, W); pass(H, W, W, 1); }
  return a;
};

/** A globe drawn exactly, for the large piece: the small one is too fine to enlarge. */
const globe = (n) => {
  const r = n / 2 - 12, c = n / 2, line = (d) => `<ellipse cx="${c}" cy="${c}" ${d}/>`, turns = [0.26, 0.6, 0.86].map((k) => line(`rx="${r * k}" ry="${r}"`)).join("");
  const rows = [-0.78, -0.46, -0.12, 0.22, 0.54, 0.82].map((k) => { const w = r * Math.sqrt(1 - k * k), y = c + r * k; return `<path d="M${c - w} ${y}A${w} ${w * 0.16} 0 0 0 ${c + w} ${y}"/>`; }).join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><g fill="none" stroke="#fff" stroke-width="${n * 0.0085}">${line(`rx="${r}" ry="${r}"`)}${turns}${rows}</g></svg>`);
};

/** The shape of the logo in a picture of W by H, `tall` high, around (cx, cy), with a clean edge however large it gets. */
async function shape(c, W, H, tall, cx, cy) {
  const large = tall > H, soft = large ? (c.smooth ?? 1) : Math.min(2.4, c.smooth ?? 1), from = large && c.globe ? sharp(globe(tall)) : c.file ? sharp(join(root, "public/logos", c.file), { density: 1200 }) : sharp(spot(c.logo));
  const own = await from.trim().toBuffer({ resolveWithObject: true }), wide = Math.round((tall * own.info.width) / own.info.height), left = Math.round(cx - wide / 2), top = Math.round(cy - tall / 2);
  const cut = await sharp(own.data).ensureAlpha().extractChannel("alpha").resize(wide, tall, { kernel: "cubic" }).raw().toBuffer({ resolveWithObject: true }), step = cut.info.channels;
  // Room around the picture, so the soft edge is right where the logo leaves it.
  const P = 60, w = W + 2 * P, h = H + 2 * P;
  let m = new Float32Array(w * h);
  for (let y = Math.max(0, top + P); y < Math.min(h, top + P + tall); y++) for (let x = Math.max(0, left + P); x < Math.min(w, left + P + wide); x++) m[y * w + x] = cut.data[((y - top - P) * wide + x - left - P) * step] / 255;
  m = blur(m, w, h, c.file || (large && c.globe) ? 1 : (tall / 260) * soft).map((v) => smooth(0.42, 0.58, v));
  const crowd = c.ring || c.logo === "hamgam" ? blur(m, w, h, tall / 50) : null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (crowd && crowd[i] < 0.075) m[i] = 0;
    if (c.ring) { const r = Math.hypot(x - P - cx, y - P - cy) / (tall / 2); if (r > c.ring[0]) m[i] = clamp((r - c.ring[1]) * tall * 0.5 + 0.5) * clamp((0.998 - r) * tall * 0.5 + 0.5); }
  }
  const trim = (map) => { const o = new Float32Array(W * H); for (let y = 0; y < H; y++) o.set(map.subarray((y + P) * w + P, (y + P) * w + P + W), y * W); return o; };
  return { of: (r) => trim(r ? blur(m, w, h, r) : m) };
}

/** A piece of a picture, cut to W by H: which part of it, turned round, mirrored. Smooth values from 0 to 1. */
async function piece(file, W, H, [u, v, turn, flip], zoom) {
  const img = sharp(join(root, "public/world", file)).rotate(turn ? 180 : 0).flop(Boolean(flip)), m = await sharp(join(root, "public/world", file)).metadata();
  const w = Math.min(m.width, Math.round(m.height / zoom * (W / H))), h = Math.round((w * H) / W);
  const cut = await img.extract({ left: Math.round((m.width - w) * u), top: Math.round((m.height - h) * v), width: w, height: h }).resize(W, H, { kernel: "cubic" }).removeAlpha().raw().toBuffer();
  return (i, n) => cut[i * 3 + n] / 255;
}

/** The same cover, taken apart for the page of the project: `wide` is only its sky, and the logo stands alone on nothing. */
async function bake(name, wide = false) {
  const c = COVERS[name], [w, h] = wide ? [1920, 1080] : [960, 720], S = wide ? 1 : 2, W = w * S, H = h * S, [deep, lit, pearl] = c.paint.map(hex), GOLD = hex("#ffcf6b"), NIGHT = hex("#0a1740");
  const tall = Math.round(H * c.tall), [cx, cy] = wide ? [W * 0.7, H * 0.42] : [W / 2, H * 0.44], small = await shape(c, W, H, tall, cx, cy);
  const [stars, strokes] = await Promise.all([piece("galaxy.webp", W, H, c.sky, 1.25), piece("oil.webp", W, H, c.sky, 1.5)]);
  const mark = small.of(0), rim = small.of(4), curve = small.of(Math.round(tall * 0.026)), air = small.of(70), near = small.of(24), D = Math.round(tall * 0.11 * c.deep);
  // The thickness of the logo: each side is the face, moved down and to the right, a little darker with every step.
  const side = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (mark[i] > 0.5) continue; for (let t = 1; t <= D; t++) { const px = x - Math.round(t * 0.42), py = y - t; if (py < 0 || px < 0) break; if (mark[py * W + px] > 0.5) { side[i] = t; break; } } }
  const paint = async (bare, alone) => {
    const N = alone ? 4 : 3, out = Buffer.alloc(W * H * N), a = W / H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, u = x / W, v = y / H, far = Math.hypot((x - cx) / H, (y - cy) / H);
      // The galaxy, in the light of this project: its own dark, its own bright, and white only in the stars and the heart.
      const s = [0, 1, 2].map((n) => stars(i, n)), l = s[0] * 0.3 + s[1] * 0.5 + s[2] * 0.2, o = [0, 1, 2].map((n) => strokes(i, n)), ol = o[0] * 0.3 + o[1] * 0.5 + o[2] * 0.2;
      const glow = Math.exp(-far * far * 7), k = smooth(0.04, 0.62, l);
      let p = mix(deep, lit, clamp(k * 0.95 + glow * 0.42));
      p = mix(p, pearl, smooth(0.5, 0.95, l) * 0.85);
      // A little warmth from the heart of the galaxy, and a little paint: strokes that only show away from the logo.
      p = mix(p, mix(p, GOLD, 0.55), smooth(0.02, 0.22, s[0] - s[2] * 0.72) * 0.5);
      const brush = smooth(0.26, 0.7, far) * 0.62;
      p = p.map((q, n) => q * (1 + (ol - 0.36) * 2.4 * brush) + Math.max(0, o[n] - ol) * brush * 0.55);
      // It ends in the same night as the page.
      p = mix(p, NIGHT, 0.62 * smooth(0.42, 1.0, Math.hypot((u - 0.5) * a, v - 0.46)));
      let there = 0;
      if (alone) p = deep.slice();
      if (!bare) {
        // The logo keeps the light off what is behind it, and shines a little itself.
        const sh = near[Math.max(0, y - Math.round(D * 1.5) - 18) * W + Math.max(0, x - Math.round(D * 0.6) - 8)];
        p = p.map((q, n) => (q + lit[n] * air[i] * 0.5) * (1 - 0.62 * sh));
        if (alone) there = Math.max(side[i] ? 1 : 0, mark[i], sh * 0.55);
        if (side[i]) { const t = side[i] / D, px = x - Math.round(side[i] * 0.42), py = y - side[i], j = py * W + px, ex = (rim[j + 1] - rim[j - 1]) * 6, wall = clamp(0.5 + ex * 1.6); p = mix(mix(lit, pearl, 0.22 * (1 - wall)), deep, clamp(0.26 + t * 0.42 + wall * 0.18)); p = mix(p, GOLD, (1 - smooth(0, 0.16, 1 - t)) * 0.5 * wall); }
        const m = mark[i];
        if (m > 0) {
          const L = x ? i - 1 : i, R = x < W - 1 ? i + 1 : i, T = y ? i - W : i, B = y < H - 1 ? i + W : i;
          const nx = -(curve[R] - curve[L]) * 26 - (rim[R] - rim[L]) * 3, ny = -(curve[B] - curve[T]) * 26 - (rim[B] - rim[T]) * 3, q = 1 / Math.hypot(nx, ny, 1);
          const face = clamp((nx * -0.42 + ny * -0.66 + 0.62) * q), shine = clamp((nx * -0.5 + ny * -0.72 + 0.48) * q) ** 26, warm = clamp((nx * 0.6 + ny * 0.7) * q) ** 1.6;
          // What it mirrors: the same sky, bent by its rounded edge.
          const e = clamp(Math.round(y + ny * 150), 0, H - 1) * W + clamp(Math.round(x + nx * 150), 0, W - 1), sky = [0, 1, 2].map((n) => stars(e, n));
          let f = mix(mix(lit, deep, 0.15), mix(pearl, [1, 1, 1], 0.62), smooth(0.05, 0.72, face)).map((z, n) => z * 0.93 + sky[n] * 0.12);
          f = mix(f, GOLD, warm * 0.5).map((z) => z + shine * 0.5);
          // Clearer above, a touch of its own colour below.
          f = mix(f, lit, 0.2 * smooth(-0.5, 0.5, (y - cy) / tall));
          p = mix(p, f, m);
        }
      }
      const grain = (hash(x, y) - 0.5) * 0.014;
      for (let n = 0; n < 3; n++) out[i * N + n] = Math.round(clamp(p[n] + grain) * 255);
      if (alone) out[i * 4 + 3] = Math.round(there * 255);
    }
    const made = sharp(out, { raw: { width: W, height: H, channels: N } });
    if (alone) await sharp(await made.png().toBuffer()).trim({ threshold: 0 }).resize({ height: 640, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 90 }).toFile(join(OUT, `${name}-mark.webp`));
    else await made.resize(w, h).webp({ quality: wide ? 74 : 86 }).toFile(join(OUT, `${name}${wide ? "-sky" : bare ? "-ground" : ""}.webp`));
  };
  if (wide) return paint(true);
  await paint(false);
  await paint(false, true);
  if (c.ground) await paint(true);
}

await mkdir(OUT, { recursive: true });
const only = process.argv.slice(2);
for (const n of Object.keys(COVERS)) if (!only.length || only.includes(n)) { await bake(n); await bake(n, true); }
