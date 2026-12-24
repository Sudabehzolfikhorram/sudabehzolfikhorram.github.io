/**
 * Makes the logos inside the moons of the skill map (public/world/spots), each cut out and at the
 * same visual size, plus the paint inside the buttons. Kudos and Investment Advisor only exist as tiny marks inside their
 * own interfaces, so they are redrawn here as vectors from those. Atlas has no logo and uses the symbol from its cover.
 * The others are the real logos in public/logos. Run: node scripts/bake-spots.mjs
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const N = 320, PEARL = "#f4f7fd", OUT = "public/world/spots";
await mkdir(OUT, { recursive: true });
const svg = (body, box = "0 0 100 100") => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="640" height="640">${body}</svg>`)).png().toBuffer();
/** `size` is how much of the moon the logo takes. White paper around a logo disappears into the pearl. */
const spot = async (name, art, size, blend = "over", ground = PEARL) => {
  const input = await sharp(art).resize(Math.round(N * size), Math.round(N * size), { fit: "inside", kernel: "lanczos3" }).png().toBuffer();
  await sharp({ create: { width: N, height: N, channels: 3, background: ground } }).composite([{ input, blend }]).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`);
};
const cover = async (name) => await readFile(`public/work/${name}/thumb.svg`, "utf8");
const cut = (file, left, top, width, height) => sharp(file).extract({ left, top, width, height }).png().toBuffer();

const petal = `<path d="M13 11h25q3 0 4 3l7 33q0 3-3 2L14 41q-3-1-3-4V13z" fill="#e8284d"/><path d="M11.5 11.5L49 48.6q-1 1-3 .4L14 41q-3-1-3-4V13z" fill="url(#k)"/>`;
await spot("kudos", await svg(`<defs><linearGradient id="k" x1=".25" y1=".75" x2=".6" y2=".45"><stop offset="0" stop-color="#d32a50"/><stop offset="1" stop-color="#a3274a"/></linearGradient></defs><g>${petal}</g><g transform="rotate(90 50 50)">${petal}</g><g transform="rotate(180 50 50)">${petal}</g><g transform="rotate(270 50 50)">${petal}</g>`), 0.62);
await spot("investment-advisor", await svg(`<circle cx="50" cy="50" r="45" fill="#00adad"/><path d="M25 50q3 0 6 4.500Q38 66 45 58L59 38v24q1-12 6-12h6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`), 0.66);
await spot("azman", "public/logos/azman-mark.webp", 0.64);
await spot("azman-erp", "public/logos/azman-mark.webp", 0.64);
await spot("algonet", await sharp("public/logos/algonet.svg", { density: 144 }).png().toBuffer(), 0.7);
await spot("nanvanamak", "public/logos/nanvanamak.webp", 0.66);
await spot("remeet", await sharp("public/logos/remeet.svg", { density: 144 }).png().toBuffer(), 0.52, "over", "#0099c6");
await spot("kaaryar", "public/logos/kaaryar.webp", 0.58);
await spot("tamdid", await cut("public/work/tamdid/thumb.webp", 280, 250, 1050, 460), 0.76, "multiply");
await spot("novinhost", "public/logos/novinhost.webp", 0.66);
await sharp("public/logos/hamgam.webp").resize(222).extend({ top: 60, bottom: 60, left: 49, right: 49, background: "#e5f4f1" }).resize(N, N).webp({ quality: 88 }).toFile(`${OUT}/hamgam.webp`);

const globe = (await cover("atlas")).match(/<(ellipse|line|circle|path)\b[^>]*\/>/g).filter((t) => /cx="|x1="|d="/.test(t)).filter((t) => !/x1="110"/.test(t)).join("");
await spot("atlas", await svg(globe.replace(/#8f7cff/g, "#1d4fb8").replace(/stroke-opacity="\.\d+"/g, 'stroke-opacity=".6"').replace(/stroke-width="2"/g, 'stroke-width="5"').replace(/#(b9b0ff|b8bde0|ffffff|fff)\b/g, "#1d4fb8"), "800 170 660 660"), 0.72);
// The same treatment for all of them: only the mark is left, on nothing, and every mark takes up the same amount of moon.
const M = 640, KEEP = {
  remeet: (r) => (r - 20) / 200,
  "investment-advisor": (r) => (235 - r) / 190,
  hamgam: (r, g, b) => Math.max((225 - r) / 60, (Math.min(r, g, b) - 243) / 4),
};
for (const name of ["algonet", "atlas", "azman", "azman-erp", "hamgam", "investment-advisor", "kaaryar", "kudos", "nanvanamak", "novinhost", "remeet", "tamdid"]) {
  const { data } = await sharp(await readFile(`${OUT}/${name}.webp`)).resize(M, M, { kernel: "lanczos3" }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), out = Buffer.alloc(M * M * 4);
  let x0 = M, x1 = 0, y0 = M, y1 = 0;
  for (let i = 0; i < M * M; i++) {
    const [r, g, b] = data.subarray(i * 3, i * 3 + 3), a = Math.max(0, Math.min(1, KEEP[name] ? KEEP[name](r, g, b) : (Math.hypot(r - 244, g - 247, b - 253) - 14) / 90)), un = (v, p) => Math.max(0, Math.min(255, a > 0.05 ? (v - p * (1 - a)) / a : v));
    out.set(name === "remeet" ? [0, 140, 186, a * 255] : [un(r, 244), un(g, 247), un(b, 253), a * 255], i * 4);
    if (a > 0.4) { const x = i % M, y = (i / M) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min((N * 0.72) / Math.sqrt(w * h), (N * 0.98) / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), input = await sharp(out, { raw: { width: M, height: M, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).resize(W, H, { fit: "fill" }).png().toBuffer();
  await writeFile(`${OUT}/${name}.webp`, await sharp({ create: { width: N, height: N, channels: 4, background: "#0000" } }).composite([{ input }]).webp({ quality: 90 }).toBuffer());
}
// The paint inside the buttons: a calm stretch of the same night, deeper, so white words stay clear on it.
await sharp("public/world/swirl.webp").extract({ left: 60, top: 120, width: 760, height: 420 }).resize(720).modulate({ brightness: 0.86, saturation: 1.45 }).webp({ quality: 72 }).toFile("public/world/brush.webp");
