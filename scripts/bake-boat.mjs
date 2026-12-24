/**
 * Paints the small rowing boat that carries Sudabeh over the sea on the About planet, public/world/boat.webp (1000 by 880).
 * The upper half is its inside and far rim, which go behind them; the lower half is the near side, which goes in front.
 * Same thick strokes as scripts/bake-planet.mjs. `node scripts/bake-boat.mjs [check.png]`
 */
import sharp from "sharp";

let seed = 733, ink = "", end = [0, 0];
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd();
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (stops) => { const c = stops.map(hex); return (t) => { const k = Math.min(0.9999, Math.max(0, t)) * (c.length - 1), i = k | 0, f = k - i; return c[i].map((v, j) => v + (c[i + 1][j] - v) * f); }; };
const css = (c, k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, v * k)) | 0).join()})`;
function dab(x, y, turn, long, wide, c, bend = 0) {
  const u = Math.cos(turn), v = Math.sin(turn), at = (l, s) => `${(x + u * l - v * s).toFixed(1)} ${(y + v * l + u * s).toFixed(1)}`;
  const line = (o, k, w, q = 1) => `<path d="M${at(-long / 2 * q, o)}Q${at(0, o + bend)} ${at(long / 2 * q, o)}" stroke="${css(c, k)}" stroke-width="${w.toFixed(1)}"/>`;
  ink += line(wide * 0.16, 0.66, wide) + line(0, 1, wide * 0.86) + line(-wide * 0.2, 1.2, wide * 0.22, 0.8) + (wide > 5 ? line(wide * 0.14, 0.86, wide * 0.16, 0.7) : "");
}
const W = 1000, H = 440, X = 480, L = 400;
/** The near rim: low in the middle, and higher at the bow, on the right. */
const rim = (u) => 238 - 26 * u * u - (u > 0 ? 58 * u ** 3 : 14 * -(u ** 3)), far = (u) => rim(u) - 40 * Math.sqrt(Math.max(0, 1 - u * u)), keel = (u) => rim(u) + 124 * (1 - Math.abs(u) ** 3.2);
const slope = (f, u) => Math.atan2(f(u + 0.02) - f(u - 0.02), 0.04 * L);
const blue = ramp(["#0c2258", "#1f4fa6", "#4b86d8", "#a8cdf4"]), pale = ramp(["#7d95be", "#c9d8ee", "#fbfbf4"]), deep = ramp(["#071a3c", "#0f3a5e", "#23708a", "#6bb3b8"]), wood = ramp(["#2b1c10", "#6a4a26", "#a77c40", "#dcb878"]), gold = ramp(["#a87213", "#e0a824", "#ffd75a", "#fff0a8"]);

// Inside: planks, two benches, the far rim, and the lantern on its bent pole at the bow.
for (let i = 0; i < 620; i++) { const u = R(-0.97, 0.97), v = R(0, 1); dab(X + u * L, far(u) + (rim(u) - far(u)) * v + 6, slope(rim, u), R(34, 60), R(6, 9), wood(0.2 + v * 0.42 + R(-0.12, 0.12))); }
for (const b of [-0.56, 0.5]) for (let i = 0; i < 22; i++) { const v = R(0, 1); dab(X + b * L + v * 16 + R(-9, 9), far(b) + (rim(b) - far(b)) * v + 2, 1.28, 22, 8, wood(R(0.6, 0.95))); }
for (let i = 0; i < 150; i++) { const u = -1 + (2 * i) / 149; dab(X + u * L, far(u) + R(-2, 2), slope(far, u), 30, 9, gold(0.42 + R(-0.12, 0.2))); }
{ let x = X + 0.86 * L, y = rim(0.86) + 4, a = -1.5; for (let i = 0; i < 19; i++) { dab(x, y, a, 17, 7 - i * 0.12, wood(R(0.4, 0.8))); x += Math.cos(a) * 8; y += Math.sin(a) * 8; a += i > 9 ? 0.27 : 0.02; } end = [x, y]; }
const inside = ink; ink = "";

// The near side, in bands: a gold rim, white, blue, and a dark keel in the water.
for (let i = 0; i < 1500; i++) {
  const u = R(-0.995, 0.995), v = R(0, 1), top = rim(u), y = top + (keel(u) - top) * v; if (keel(u) - top < 10) continue;
  const lit = 0.62 - u * 0.12 - v * 0.24 + R(-0.18, 0.18), t = slope((q) => rim(q) + (keel(q) - rim(q)) * v, u);
  dab(X + u * L * (1 - v * 0.07), y, t, R(30, 58), R(8, 12), v < 0.24 ? pale(lit + 0.12) : v < 0.68 ? blue(lit) : deep(lit));
}
for (let i = 0; i < 170; i++) { const u = -1 + (2 * i) / 169; dab(X + u * L, rim(u) + R(-2, 2), slope(rim, u), 34, 13, gold(0.5 + R(-0.12, 0.22))); }
for (let i = 0; i < 60; i++) { const u = R(-0.93, 0.93); dab(X + u * L * 0.98, rim(u) + (keel(u) - rim(u)) * 0.25, slope(rim, u), 34, 5, gold(R(0.2, 0.6))); }
for (let i = 0; i < 12; i++) dab(X + L + R(-5, 5), rim(1) + 4 + i * 3, 1.5, 22, 9, wood(R(0.3, 0.8)));
const side = ink;

// The lantern: glass with a warm flame, a cap and a ring. It hangs from the end of the pole.
const [lx, ly] = [end[0], end[1] + 16], lamp = `<g transform="translate(${lx} ${ly})"><path d="M0 -18V-6" stroke="#caa04a" stroke-width="3"/><path d="M-13 0Q0 -14 13 0Z" fill="#b9872c"/><path d="M-12 1H12L9 36H-9Z" fill="url(#f)"/><path d="M-12 1L-9 36M12 1L9 36M0 1V36" stroke="#7a5518" stroke-width="2"/><rect x="-12" y="35" width="24" height="5" rx="2" fill="#c9983a"/></g>`;
const svg = (body, defs = "") => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}<g fill="none" stroke-linecap="round">${body}</g></svg>`), { unlimited: true }).png().toBuffer();
const sheet = await sharp({ create: { width: W, height: H * 2, channels: 4, background: "#0000" } }).composite([
  { input: await svg(`${inside}${lamp}`, '<defs><radialGradient id="f" cy=".6"><stop stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffdf7a"/><stop offset="1" stop-color="#e8a92c"/></radialGradient></defs>'), left: 0, top: 0 },
  { input: await svg(side), left: 0, top: H },
]).png().toBuffer();
await sharp(sheet).webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile("public/world/boat.webp");
if (process.argv[2]) await sharp(sheet).flatten({ background: "#14357c" }).png().toFile(process.argv[2]);
