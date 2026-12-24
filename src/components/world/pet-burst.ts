import { clamp01, mix, smooth } from "./noise";

/** How long the page is full of stars, in seconds. */
export const BURST = 7.6;
const OUT = 1.25, HOME = 5.5, BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** A star the way Van Gogh painted one: a thick, bright heart, and rings of short strokes around it that thin out. */
function painted(heart: string[], rings: string[], rnd: () => number) {
  const N = 192, c = document.createElement("canvas"), g = c.getContext("2d") as CanvasRenderingContext2D;
  c.width = c.height = N;
  g.translate(N / 2, N / 2);
  g.lineCap = "round";
  const dab = (r: number, a: number, len: number, wide: number, color: string, alpha: number) => {
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = wide;
    g.beginPath(); g.ellipse(0, 0, r, r * 0.96, 0, a, a + len / Math.max(6, r)); g.stroke();
    // The light side of the paint.
    g.globalAlpha = alpha * 0.4; g.strokeStyle = "#ffffff"; g.lineWidth = wide * 0.28;
    g.beginPath(); g.ellipse(-wide * 0.16, -wide * 0.2, r, r * 0.96, 0, a + 0.05, a + (len * 0.8) / Math.max(6, r)); g.stroke();
  };
  const air = g.createRadialGradient(0, 0, 0, 0, 0, N / 2);
  air.addColorStop(0, `${rings[0]}aa`); air.addColorStop(0.45, `${rings[1]}40`); air.addColorStop(1, `${rings[1]}00`);
  g.fillStyle = air; g.fillRect(-N / 2, -N / 2, N, N);
  for (let r = 30; r < 90; r += 7.5) {
    const far = (r - 30) / 60;
    for (let a = rnd(); a < 6.9; a += (17 + rnd() * 12 + far * 16) / r) if (rnd() > far * 0.45) dab(r + (rnd() - 0.5) * 4, a, 10 + rnd() * 12, 5.4 - far * 2.4, rings[Math.floor(rnd() * rings.length)], (1 - far * 0.72) * 0.95);
  }
  for (let r = 24; r > 0; r -= 4.5) for (let a = rnd() * 2; a < 7.5; a += 13 / Math.max(5, r)) dab(r, a, 13, 7, heart[Math.floor(rnd() * heart.length)], 1);
  return c;
}

/** One gold star by the same hand, for when Nabat gives one away. */
export function paintedStar() {
  let seed = 5;
  return painted(["#fff6cf", "#ffe48d", "#f3cb58"], ["#f3cb58", "#dda92f", "#ffe48d"], () => (seed = (seed * 16807) % 2147483647) / 2147483647);
}

let stamps: HTMLCanvasElement[] | undefined, night: HTMLImageElement | undefined;
/**
 * What happens when you shake a star too hard: it bursts, and for a moment the whole page is The Starry Night. Painted
 * stars fly to every part of it, turn slowly, move out of the pointer's way, and then spiral back to where the star
 * will be whole again. The middle stays clear, for what the page has to say about it.
 */
export function petBurst(px: number, py: number, W: number, H: number) {
  let seed = 11, t = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const art = (stamps ??= [painted(["#fff6cf", "#ffe48d", "#f3cb58"], ["#f3cb58", "#dda92f", "#ffe48d"], rnd), painted(["#fffbe6", "#fff0b0"], ["#ffe48d", "#cfe2f7", "#a9cbf0"], rnd), painted(["#f3cb58", "#ffe48d"], ["#cfe2f7", "#7fb0ea", "#eef4ff"], rnd)]);
  if (!night) { night = new Image(); night.src = `${BASE}/world/swirl.webp`; }
  const sky = night;
  // One star per cell of a loose grid, so the whole page is covered and nothing clumps.
  const cell = Math.max(52, Math.sqrt((W * H) / 330)), list: { x: number; y: number; r: number; a: number; w: number; s: number; art: number; dx: number; dy: number }[] = [];
  for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) {
    const p = { x: x + rnd() * cell, y: y + rnd() * cell, r: 9 + rnd() ** 4 * 58, a: rnd() * 6.3, w: rnd(), s: rnd() < 0.5 ? -1 : 1, art: Math.floor(rnd() * 3), dx: 0, dy: 0 };
    if (Math.hypot((p.x - W / 2) / (Math.min(620, W * 0.88) / 2 + p.r), (p.y - H / 2) / (110 + p.r)) > 1) list.push(p);
  }
  const far = Math.hypot(W, H);
  return (g: CanvasRenderingContext2D, dt: number, mx: number, my: number, hx: number, hy: number) => {
    t += dt;
    g.clearRect(0, 0, W, H);
    // The painted sky behind them, for as long as they are out.
    const wash = smooth(0.05, 0.9, t) * (1 - smooth(HOME + 0.5, BURST - 0.1, t));
    if (sky.complete && sky.naturalWidth) {
      const k = Math.max(W / sky.naturalWidth, H / sky.naturalHeight) * 1.06, w = sky.naturalWidth * k, h = sky.naturalHeight * k;
      g.globalAlpha = wash; g.drawImage(sky, (W - w) / 2 + Math.sin(t * 0.4) * W * 0.02, (H - h) / 2, w, h);
    } else { g.globalAlpha = wash * 0.92; g.fillStyle = "#1b2f66"; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1;
    // A flash of warm light, and a ring that runs out from it.
    if (t < 0.8) {
      const u = t / 0.8, r = 60 + 420 * (1 - (1 - u) ** 3), f = g.createRadialGradient(px, py, r * 0.55, px, py, r);
      f.addColorStop(0, "#ffe89a00"); f.addColorStop(0.75, `rgba(255,232,154,${(0.5 * (1 - u)).toFixed(3)})`); f.addColorStop(1, "#ffe89a00");
      g.fillStyle = f;
      g.fillRect(px - r, py - r, r * 2, r * 2);
    }
    for (const p of list) {
      const d = Math.hypot(p.x - px, p.y - py) / far, out = clamp01((t - d * 0.35) / (OUT * (0.7 + p.w * 0.5)));
      if (out <= 0) continue;
      const u = 1 - (1 - out) ** 4, back = clamp01((t - HOME - p.w * 0.55) / 1.45), v = back * back * back;
      // Afloat: every star drifts on its own small loop, and leans away from the pointer.
      const live = smooth(0.6, 1, out) * (1 - back), qx = p.x + Math.sin(t * (0.6 + p.w) + p.a) * 12 * live, qy = p.y + Math.cos(t * (0.5 + p.w * 0.8) + p.a) * 12 * live;
      const ax = qx - mx, ay = qy - my, near = Math.max(0, 1 - Math.hypot(ax, ay) / 130) * live, l = Math.hypot(ax, ay) || 1, k = 1 - Math.exp(-7 * dt);
      p.dx += ((ax / l) * near * 70 - p.dx) * k; p.dy += ((ay / l) * near * 70 - p.dy) * k;
      let x = mix(px, qx, u) + p.dx, y = mix(py, qy, u) + p.dy;
      if (v > 0) { const bx = x - hx, by = y - hy, turn = v * 2.6, c = Math.cos(turn), s = Math.sin(turn); x = hx + (bx * c - by * s) * (1 - v); y = hy + (bx * s + by * c) * (1 - v); }
      const r = p.r * 2 * smooth(0, 0.25, out) * (1 - smooth(0.93, 1, back)) * (0.8 + 0.2 * Math.sin(t * (2.4 + p.w * 3) + p.a * 5));
      if (r < 0.5) continue;
      const turn = p.a + t * p.s * (0.16 + (1 - u) * 5 + v * 5), c = Math.cos(turn), s = Math.sin(turn), k2 = g.getTransform().a;
      g.save();
      g.setTransform(c * k2, s * k2, -s * k2, c * k2, x * k2, y * k2);
      g.drawImage(art[p.art], -r, -r, r * 2, r * 2);
      g.restore();
    }
    return t < BURST;
  };
}
