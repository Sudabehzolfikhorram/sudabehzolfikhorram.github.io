/**
 * Cuts Sudabeh on the bean bag out of the room they were drawn in (scripts/art/me-cosy.webp) and saves them with nothing behind them
 * (public/world/cosy.webp). Hair is separated by how dark it is, everything else along an outline that was traced by hand.
 * Run: node scripts/bake-cosy.mjs
 */
import sharp from "sharp";

const SRC = "scripts/art/me-cosy.webp", OUT = "public/world/cosy.webp";
const { data: d, info: { width: W, height: H } } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true }), N = W * H;
const soft = await sharp(SRC).removeAlpha().blur(1.4).raw().toBuffer();
const inside = (P, x, y) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [x1, y1] = P[a], [x2, y2] = P[b]; if ((y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) c = !c; } return c; };
/** A closed outline as a soft-edged shape, 0 to 1 for every pixel. */
const curve = (p) => { const n = p.length; let o = `M${p[0]}`; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n], k = 1 / 9; o += `C${[b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, ...c].map((v) => v.toFixed(1)).join(" ")}`; } return `${o}Z`; };
const shape = async (...P) => { const r = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="f"><feGaussianBlur stdDeviation=".7"/></filter></defs>${P.map((p) => `<path d="${curve(p)}" fill="#fff" filter="url(#f)"/>`).join("")}</svg>`)).ensureAlpha().raw().toBuffer(); return Float32Array.from({ length: N }, (_, i) => r[i * 4 + 3] / 255); };

const FACE = [[352, 150], [362, 110], [392, 66], [430, 44], [480, 38], [530, 48], [590, 90], [612, 150], [626, 160], [627, 175], [630, 235], [600, 262], [575, 275], [575, 330], [640, 375], [640, 420], [420, 420], [340, 330], [343, 200]];
/** The steam is drawn live, so the painted one goes. */
const STEAM = [[632, 40], [760, 40], [760, 262], [684, 262], [676, 254], [648, 256], [640, 250], [650, 235], [645, 190], [632, 120]];
const SHOULDER = [[340, 370], [323, 370], [310, 377], [290, 391.5], [280, 403], [267, 423], [260, 443], [253, 470], [247, 510], [242, 537], [232, 570], [225, 603], [225, 612], [237, 627], [260, 635], [287, 640], [420, 640], [420, 424], [380, 400]];
const ARM = [[573, 272], [580, 265], [600, 259], [627, 257], [657, 257], [673, 259], [679, 265], [685, 272], [687, 263], [693, 260], [703, 262], [717, 269], [723, 274.5], [740, 282], [752, 292], [760, 307], [773, 337], [783, 360], [789, 379], [798, 377.5], [807, 383], [812, 397], [816, 413], [812, 423], [807, 428], [813, 447], [827, 477], [843, 513], [857, 543], [864, 570], [865, 590], [860, 625], [700, 650], [560, 640], [560, 430], [590, 420]];
const KNEE = [[800, 625], [830, 607], [866, 601], [895, 608], [918, 625], [935, 652], [945, 684], [949, 720], [948, 745], [850, 760]];
/** Between the cup, the shoulder and the wrist you see the room. */
const HOLE = [[676, 362], [681, 353], [685, 360], [693, 367], [707, 371], [712, 377], [723, 390], [732, 398], [734, 405], [730, 412], [733, 423], [738, 434], [741, 437], [742, 452], [737, 447], [727, 430], [713, 418], [703, 408], [690, 398], [673, 393], [660, 389], [650, 390], [664, 376]];
const SHOE = [[721, 1203], [722, 1227], [721, 1277], [717, 1283], [716, 1320], [718, 1328.5], [727, 1333], [760, 1342], [780, 1352.5], [800, 1363.5], [820, 1368.5], [850, 1369], [880, 1366], [913, 1360], [947, 1354.5], [965, 1349.5], [969, 1343], [967, 1320], [962, 1308], [952, 1297], [940, 1285], [927, 1275], [850, 1190], [760, 1170]];
/** The lower edge of the bean bag. */
const BAG = [[33.5, 1140], [41.5, 1165], [53.5, 1200], [66.5, 1230], [86, 1251.5], [111, 1274], [155, 1294.5], [200, 1305], [250, 1315], [300, 1320.5], [360, 1324.5], [425, 1326], [490, 1324.5], [569, 1320], [574, 1326], [580, 1331.5], [592, 1335.5], [602, 1336.5], [643, 1333], [700, 1330], [720, 1327], [760, 1300], [930, 1280], [961, 1298], [1001, 1285.5], [1031, 1269.5], [1055, 1249], [1075, 1224], [1089.5, 1190], [1099.5, 1140], [1040, 1100], [90, 1100]];

const steam = new Uint8Array(N);
for (let y = 40; y < 264; y++) for (let x = 630; x < 762; x++) if (inside(STEAM, x, y)) steam[y * W + x] = 1;
const steps = (p) => [p - 1, p + 1, p - W, p + W].filter((n) => n >= 0 && n < N && Math.abs((n % W) - (p % W)) <= 1);
const busy = (p) => { const x = p % W, y = (p / W) | 0; if (x < 2 || y < 2 || x > W - 3 || y > H - 3) return 0; let m = 0; for (const o of [2, 2 * W]) for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(soft[(p + o) * 3 + c] - soft[(p - o) * 3 + c])); return m; };
const wall = (p) => { const r = soft[p * 3], g = soft[p * 3 + 1], b = soft[p * 3 + 2]; return steam[p] ? r > 215 && b > 165 : r > 222 && g > 180 && b > 150 && busy(p) <= 3.6; };

// The plain wall, filled in from the edges of the picture.
const flat = new Uint8Array(N), queue = [], add = (p) => { if (!flat[p]) { flat[p] = 1; queue.push(p); } };
for (let x = 0; x < W; x++) { add(x); add(W + x); }
for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) add(y * W + x);
while (queue.length) { const p = queue.pop(); for (const n of steps(p)) if (!flat[n] && wall(n)) add(n); }

// How far every pixel is from the wall, and the colour of the wall there.
const far = new Float32Array(N).fill(1e9), back = new Float32Array(N * 3);
let ring = [];
for (let p = 0; p < N; p++) if (flat[p]) { far[p] = 0; for (let c = 0; c < 3; c++) back[p * 3 + c] = soft[p * 3 + c]; }
for (let p = 0; p < N; p++) if (flat[p] && steps(p).some((n) => !flat[n])) ring.push(p);
for (let k = 1; k <= 60 && ring.length; k++) {
  const next = new Set();
  for (const p of ring) for (const n of [...steps(p), p - W - 1, p - W + 1, p + W - 1, p + W + 1]) if (n >= 0 && n < N && far[n] > 1e8) next.add(n);
  for (const n of next) { let w = 0; const s = [0, 0, 0]; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const m = n + y * W + x; if (m >= 0 && m < N && far[m] < k) { w++; for (let c = 0; c < 3; c++) s[c] += back[m * 3 + c]; } } for (let c = 0; c < 3; c++) back[n * 3 + c] = s[c] / w; }
  for (const n of next) far[n] = k;
  ring = [...next];
}

const clamp = (v) => Math.min(1, Math.max(0, v)), light = (a, p) => a[p * 3] * 0.3 + a[p * 3 + 1] * 0.59 + a[p * 3 + 2] * 0.11;
const [bag, skin, hole, shoe] = await Promise.all([shape(BAG), shape(SHOULDER, ARM, KNEE), shape(HOLE), shape(SHOE)]), out = Buffer.alloc(N * 4);
for (let p = 0; p < N; p++) {
  const x = p % W, y = (p / W) | 0, dark = light(back, p) - light(d, p);
  let a = 1, hair = false;
  if (y > 1160) a = bag[p];
  else if (flat[p]) a = 0;
  else if (far[p] < 1e8) {
    if (y < 424 && x < 660) { hair = true; a = far[p] > 58 ? 1 : clamp((dark - 14) / 92); }
    else if (y > 424 && (x < 262 || x > 868 || y > 600)) { if (far[p] <= 16) a = clamp((dark - 45) / 70); }
    else if (x > 640 && x < 680 && y > 340 && y < 396) { a = clamp((dark - 20) / 80); hair = true; }
    else a = 0;
  }
  a = Math.max(a, skin[p], shoe[p]);
  if (hole[p] > 0 && !hair) a = Math.min(a, 1 - hole[p]);
  if (inside(FACE, x, y)) a = 1;
  for (let c = 0; c < 3; c++) { const v = d[p * 3 + c]; out[p * 4 + c] = a > 0.02 && a < 1 ? Math.min(255, Math.max(0, (v - (1 - a) * back[p * 3 + c]) / a)) : v; }
  // The peach light of the room on the thinnest hairs becomes chestnut.
  if (hair && a < 0.9) { const l = (out[p * 4] + out[p * 4 + 1] + out[p * 4 + 2]) / 3; if (l > 120) for (let c = 0; c < 3; c++) out[p * 4 + c] *= 120 / l; }
  out[p * 4 + 3] = a * 255;
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, alphaQuality: 95, smartSubsample: true }).toFile(OUT);
