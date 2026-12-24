/**
 * Makes the figure seen from the side (public/world/side-*.webp) from the drawings in scripts/art: me-side is the figure itself,
 * me-walk lends the backpack and me-swing the arm that hangs free. Run: node scripts/bake-side.mjs [folder for the results]
 */
import sharp from "sharp";

const OUT = process.argv[2] ?? "public/world", W = 330, H = 1402;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const svg = (body, w = W, h = H) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="s"><feGaussianBlur stdDeviation=".8"/></filter></defs>${body}</svg>`);
const raw = async (input) => { const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, w: info.width, h: info.height }; };
/** How much of every pixel is inside a shape, 0 to 1. Points are joined by a soft curve. */
const curve = (p) => { let s = `M${p[0]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; s += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c}`; } return s; };
const shape = async (path) => { const { d } = await raw(svg(`<path d="${path}" fill="#fff" filter="url(#s)"/>`)); return Float32Array.from({ length: W * H }, (_, i) => d[i * 4 + 3] / 255); };

/** The front of the body and of the one leg we keep, from the collar down to the toes, and the back from the neck to the waist. */
const FRONT = [[330, -10], [330, 300], [312, 330], [309, 390], [306, 440], [298, 500], [293, 530], [288, 545], [291, 600], [293, 640], [287, 680], [281, 745], [272, 810], [259, 880], [246, 935], [236, 972], [228, 1006], [211, 1045], [199, 1072], [200, 1098], [205, 1135], [207, 1190], [213, 1226], [218, 1246], [214, 1264], [210, 1276], [219, 1294], [252, 1311], [270, 1323], [288, 1337], [297, 1354], [293, 1368], [280, 1378]];
const BACK = [[128, 258], [113, 284], [103, 326], [99, 380], [102, 440], [110, 500], [116, 545], [119, 572]];
/** The arm in the pocket, and its sleeve: that arm is replaced by one that swings. */
const ARM = [[100, 285], [112, 264], [143, 270], [176, 281], [203, 305], [207, 342], [197, 384], [190, 414], [185, 446], [184, 500], [184, 530], [201, 553], [228, 572], [250, 577], [262, 600], [261, 630], [236, 643], [198, 643], [186, 617], [150, 591], [118, 569], [78, 536], [48, 492], [40, 470], [56, 380], [78, 326]];
/** The painting on the shirt. A very small one goes in its place. */
const PRINT = [[196, 330], [208, 312], [232, 310], [262, 318], [300, 322], [330, 330], [330, 488], [300, 497], [262, 500], [222, 496], [196, 478], [194, 420]];
/** Where the shirt ends and the jeans begin, from the back to the side. */
const hem = (x) => 566 - smooth(108, 184, x) * 34;

const me = await raw("scripts/art/me-side.webp"), px = me.d;
const [front, body, arm, print] = await Promise.all([shape(`${curve(FRONT)}L-20 1378L-20 -20Z`), shape(`${curve(BACK)}L119 700L340 700L340 200L128 200Z`), shape(`M${ARM.join("L")}Z`), shape(`M${PRINT.join("L")}Z`)]);
const at = (x, y, c) => px[(Math.round(clamp(y, 0, H - 1)) * W + Math.round(clamp(x, 0, W - 1))) * 4 + c];
const lum = (o) => px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11;
/** Hair that falls over the shoulder stays as it was drawn. */
const hair = (x, y, o) => (y > 326 || x > 200 ? 0 : 1 - smooth(120, 158, lum(o)));
const noise = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v) - 0.5; };
const fold = (x, y, x0, y0, lean, wide, long) => { const d = (x - x0 - (y - y0) * lean) / wide; return Math.exp(-d * d) * Math.exp(-(((y - y0) / long) ** 2)); };
/**
 * Cloth that nobody has seen: the colours around the gap flow into it from every side until it is even, so there is no edge where
 * the drawing ends. `gap` is what is missing and `real` tells which pixels belong to this cloth.
 */
function flow(gap, real) {
  const n = W * H, kind = new Uint8Array(n), v = [0, 1, 2].map(() => new Float32Array(n));
  let sum = [0, 0, 0], many = 0;
  for (let i = 0; i < n; i++) {
    const x = i % W, y = (i / W) | 0;
    if (gap(i, x, y)) kind[i] = 1;
    else if (px[i * 4 + 3] > 250 && real(i, x, y)) { kind[i] = 2; }
  }
  for (let i = 0; i < n; i++) if (kind[i] === 2) for (let c = 0; c < 3; c++) {
    // A little soft, so one thread on the edge does not become a stripe.
    let s = 0, m = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const j = i + b * W + a; if (kind[j] === 2) { s += px[j * 4 + c]; m++; } }
    v[c][i] = s / m; sum[c] += s / m; if (!c) many++;
  }
  sum = sum.map((q) => q / many);
  const inner = []; for (let i = 0; i < n; i++) if (kind[i] !== 2) { if (kind[i]) inner.push(i); for (let c = 0; c < 3; c++) v[c][i] = sum[c]; }
  for (let k = 0; k < 900; k++) for (const i of inner) { const near = [i - 1, i + 1, i - W, i + W].filter((j) => kind[j]); if (near.length) for (const q of v) { let s = 0; for (const j of near) s += q[j]; q[i] += 1.86 * (s / near.length - q[i]); } }
  // Light and shade flow in, but the cloth keeps one colour.
  const l = (q) => q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11;
  for (const i of inner) { const k = l([v[0][i], v[1][i], v[2][i]]) / l(sum); for (let c = 0; c < 3; c++) v[c][i] = v[c][i] * 0.3 + sum[c] * k * 0.7; }
  return v;
}
const shirt = flow((i, x, y) => y < hem(x) + 2 && y > 255 && (arm[i] > 0.02 || print[i] > 0.02) && body[i] > 0.02 && !hair(x, y, i * 4), (i, x, y) => y < 545 && y > 262 && lum(i * 4) > 168 && px[i * 4] - px[i * 4 + 2] < 44 && px[i * 4] > px[i * 4 + 2]);
const denim = flow((i, x, y) => y >= hem(x) - 2 && arm[i] > 0.02 && body[i] > 0.02, (i, x, y) => y > 536 && px[i * 4 + 2] > px[i * 4] + 18 && lum(i * 4) < 130);
/** The weave of the same jeans, lower down, without its light and shade. */
const weave = (x, y, c) => { const yy = y + 236, xx = x < 190 ? x - 6 : x - 14; let s = 0; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) s += at(xx + a, yy + b, c); return at(xx, yy, c) - s / 25; };
const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, o = i * 4, inside = body[i];
  let c = [px[o], px[o + 1], px[o + 2]], a = px[o + 3] / 255;
  if (print[i] > 0) {
    const u = clamp((x - 196) / 112), lit = 1 + 0.018 * Math.sin(u * 3.1) - 0.05 * smooth(0.8, 1, u) - 0.035 * fold(x, y, 236, 462, -0.5, 7, 30) - 0.03 * fold(x, y, 268, 452, -0.7, 8, 34) + 0.02 * fold(x, y, 250, 458, -0.6, 7, 30);
    c = c.map((v, n) => v + (shirt[n][i] * lit + noise(i) * 2 - v) * print[i]);
  }
  const hidden = arm[i] * (1 - hair(x, y, o));
  if (hidden > 0) {
    const edge = clamp((x - BACK.reduce((m, p) => (Math.abs(p[1] - y) < Math.abs(m[1] - y) ? p : m))[0]) / 60), under = hem(x) - y, cloth = smooth(-1, 1, under);
    const lit = 0.9 + 0.1 * Math.pow(edge, 0.6) - 0.05 * fold(x, y, 150, 492, -0.55, 8, 40) - 0.045 * fold(x, y, 128, 462, -0.35, 7, 54) + 0.03 * fold(x, y, 139, 480, -0.45, 7, 46) - 0.1 * smooth(12, 0, under);
    const band = -under, seam = Math.abs(band - 27) < 0.9 ? 0.86 : 1, shade = (1 - 0.3 * smooth(8, 0, band)) * (0.84 + 0.16 * smooth(0, 0.35, edge)) * seam;
    const q = [0, 1, 2].map((n) => (shirt[n][i] * lit + noise(i) * 2) * cloth + (denim[n][i] * shade + weave(x, y, n) * 0.9) * (1 - cloth));
    c = c.map((v, n) => v + (q[n] - v) * hidden); a = a * (1 - hidden) + inside * hidden;
  }
  a *= front[i];
  // Bits of the old paper beside the hair, the chin and the trousers.
  const pale = Math.min(c[0], c[1], c[2]);
  if ((y > 1240 && y < 1289 && (x < 98 || x > 203) && pale > 170) || (y > 194 && y < 240 && x > 222 && pale > 196) || (x < 96 && y > 395 && y < 565)) a = 0;
  out[o] = clamp(c[0], 0, 255); out[o + 1] = clamp(c[1], 0, 255); out[o + 2] = clamp(c[2], 0, 255); out[o + 3] = a * 255;
}
// The small embroidery from the front of the shirt, seen from the side: only what is darker than the cloth.
{
  const { d, w, h } = await raw(await sharp("public/world/me-light.webp").extract({ left: 232, top: 346, width: 116, height: 64 }).resize(62, 58, { fit: "fill" }).png().toBuffer());
  let cloth = [0, 0, 0], n = 0;
  for (let i = 0; i < w * h; i++) if (Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 200) { n++; for (let c = 0; c < 3; c++) cloth[c] += d[i * 4 + c]; }
  cloth = cloth.map((v) => v / n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y + 356) * W + x + 240) * 4, i = (y * w + x) * 4, k = smooth(0, 5, Math.min(x, y, h - 1 - y)); for (let c = 0; c < 3; c++) out[o + c] *= 1 - (1 - Math.min(1, d[i + c] / cloth[c] + 0.03)) * k; }
}
const light = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();

// The backpack, with its straps. It hangs on the same shoulder in the other drawing. What shone through its loops goes.
const bag = await (async () => {
  const cut = await sharp("scripts/art/me-walk.webp").composite([{ input: svg(`<path filter="url(#s)" d="M98 370L101 327L125 278L158 256L191 258L214 270L231 305L243 349L243 378L228 381L225 349L214 305L191 279L163 279L136 305L117 349L113 376L126 398C136 430 158 470 166 520C170 560 166 600 157 640L131 670L82 681L22 670L11 545L22 468L49 381Z" fill="#fff"/>`, 303, 1416), blend: "dest-in" }]).png().toBuffer(), { d, w, h } = await raw(cut);
  for (let i = 0; i < d.length; i += 4) { const x = (i / 4) % w, y = (i / 4 / w) | 0; if (y > 262 && y < 500 && x > 96 && x < 222) d[i + 3] *= 1 - smooth(78, 112, d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); }
  return sharp(d, { raw: { width: w, height: h, channels: 4 } }).extract({ left: 0, top: 0, width: 303, height: 720 }).png().toBuffer();
})();
const strap = svg(`<path d="M229 366Q224 430 204 478T164 560" fill="none" stroke="#1d1b20" stroke-width="14"/><path d="M225 372Q219 430 199 476T160 556" fill="none" stroke="#4a464d" stroke-width="1.4" stroke-dasharray="3 2" opacity=".8"/>`);
const head = await sharp(light).composite([{ input: svg(`<path filter="url(#s)" d="M-9 -9H330V262H176Q150 262 128 268L112 292L-9 330Z" fill="#fff"/>`), blend: "dest-in" }]).png().toBuffer();
const packed = await sharp(light).composite([{ input: strap, left: -4, top: -4 }, { input: bag, left: -4, top: -4 }, { input: head }].map((l) => ({ left: 0, top: 0, ...l }))).png().toBuffer();
for (const [name, img] of [["side-light", light], ["side-bag", packed]]) await sharp(img).webp({ quality: 92, alphaQuality: 96 }).toFile(`${OUT}/${name}.webp`);

// The arm: the dark leftovers of the old outline go, and its rim becomes soft.
const { d, w, h } = await raw("scripts/art/me-swing.webp");
for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, x = (i / 4) % w, y = (i / 4 / w) | 0; if (l < (y > 128 && y < 178 && x > 32 && x < 92 ? 52 : 112) && !(y > 250 && y < 290 && x > 75 && x < 118)) d[i + 3] = 0; }
const rim = await sharp(d, { raw: { width: w, height: h, channels: 4 } }).extractChannel(3).blur(1.6).linear(2.2, -300).raw().toBuffer();
for (let i = 0; i < rim.length; i++) d[i * 4 + 3] = Math.min(d[i * 4 + 3], rim[i]);
for (let y = 0; y < 150; y++) for (let x = 0; x < w; x++) d[(y * w + x) * 4 + 3] *= 1 - clamp((Math.hypot(x - 76, (y - 120) * 0.86) - 62) / 26) * (y < 112 ? 1 : Math.max(0, 1 - (y - 112) / 38));
await sharp(d, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 92, alphaQuality: 96 }).toFile(`${OUT}/side-arm.webp`);
