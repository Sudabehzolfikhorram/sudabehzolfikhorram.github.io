import { clamp01, damp, smooth } from "./noise";
import { paintedStar, petBurst } from "./pet-burst";

type Dust = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number; turn: number; star: boolean };
const LONG = 150, LIFE = 0.5;

/** A soft point of light, and a four-pointed twinkle with a glow around it, drawn once and stamped. */
function stamp(star: boolean) {
  const c = document.createElement("canvas"), g = c.getContext("2d") as CanvasRenderingContext2D;
  c.width = c.height = 64;
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  glow.addColorStop(0, star ? "#ffd65ccc" : "#fffbe6"); glow.addColorStop(star ? 0.25 : 0.3, star ? "#ffd04a55" : "#ffd348cc"); glow.addColorStop(1, "#ffc93f00");
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64);
  if (star) for (const [r, color] of [[29, "#ffcb3d"], [19, "#fffdf0"]] as const) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(32 + r, 32);
    for (let i = 0; i < 4; i++) { const b = (i + 1) * (Math.PI / 2); g.quadraticCurveTo(32 + Math.cos(b - Math.PI / 4) * r * 0.12, 32 + Math.sin(b - Math.PI / 4) * r * 0.12, 32 + Math.cos(b) * r, 32 + Math.sin(b) * r); }
    g.fill();
  }
  return c;
}

/**
 * The tail of the star: one unbroken ribbon of light that follows the path it flew, sways, and thins to a point.
 * Finer strands wind around each other inside it, and a little dust shakes loose. Scrolling counts as flying,
 * because then the page moves past the star.
 */
export function petTail(canvas: HTMLCanvasElement) {
  const x = canvas.getContext("2d") as CanvasRenderingContext2D, way: { x: number; y: number; age: number }[] = [], dust: Dust[] = [], twinkle = stamp(true), mote = stamp(false);
  let W = 0, H = 0, clean = true, t = 0, force = 0, left = 0, n = 0;
  const resize = () => { const k = Math.min(1.5, devicePixelRatio), w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; if (w === W && h === H) return; W = w; H = h; canvas.width = W * k; canvas.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); };
  resize();
  window.addEventListener("resize", resize);

  /** The flown path as evenly spaced points, newest first, no longer than the tail may be. */
  const trace = (long: number) => {
    const out: { x: number; y: number; s: number }[] = [];
    let s = 0;
    for (let i = way.length - 1; i > 0; i--) {
      const a = way[Math.min(way.length - 1, i + 1)], b = way[i], c = way[i - 1], d = way[Math.max(0, i - 2)], gap = Math.hypot(b.x - c.x, b.y - c.y), m = Math.max(1, Math.ceil(gap / 5));
      for (let j = 0; j < m; j++) {
        const u = j / m, v = u * u, w = v * u, mix = (p: number, q: number, r: number, z: number) => 0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - z) * v + (3 * q - p - 3 * r + z) * w);
        out.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y), s: s + gap * u });
        if (s + gap * u > long) return out;
      }
      s += gap;
    }
    return out;
  };
  /** One tapering band along the path: `off` puts it beside the middle, `wide` is its half width; both take 0–1. */
  const band = (line: { x: number; y: number; u: number; nx: number; ny: number }[], off: (u: number) => number, wide: (u: number) => number, fill: CanvasGradient) => {
    x.fillStyle = fill;
    x.beginPath();
    line.forEach((p, i) => { const o = off(p.u) + wide(p.u); if (i) x.lineTo(p.x + p.nx * o, p.y + p.ny * o); else x.moveTo(p.x + p.nx * o, p.y + p.ny * o); });
    for (let i = line.length - 1; i >= 0; i--) { const p = line[i], o = off(p.u) - wide(p.u); x.lineTo(p.x + p.nx * o, p.y + p.ny * o); }
    x.closePath();
    x.fill();
  };

  let burst: ReturnType<typeof petBurst> | null = null;
  let given: HTMLCanvasElement | null = null;
  const tossed: { x: number; y: number; vx: number; vy: number; age: number; spin: number; next: number }[] = [];
  return {
    /** A thank-you: a small painted star, thrown up in an arc from (px, py). */
    toss(px: number, py: number) {
      given ??= paintedStar();
      const side = px > W * 0.55 ? -1 : 1;
      tossed.push({ x: px, y: py - 20, vx: side * (150 + 110 * ((tossed.length * 0.618 + t) % 1)), vy: -430, age: 0, spin: side * 2.2, next: 0 });
    },
    /** The star comes apart at (px, py). From here on `scatter` draws the canvas, until it says it is done. */
    burst(px: number, py: number) { way.length = dust.length = tossed.length = 0; force = 0; burst = petBurst(px, py, W, H); },
    scatter(dt: number, mx: number, my: number, hx: number, hy: number) {
      const going = burst?.(x, dt, mx, my, hx, hy) ?? false;
      if (!going) { x.clearRect(0, 0, W, H); burst = null; clean = true; }
      return going;
    },
    /** The star is at (px, py), went (dx, dy) over the page, the page slid by `slide`, and `k` is the star's scale. */
    step(px: number, py: number, dx: number, dy: number, slide: number, dt: number, k: number) {
      t += dt;
      const far = Math.hypot(dx, dy);
      force = damp(force, clamp01(far / Math.max(dt, 0.004) / 420), far > 1 ? 9 : 5, dt);
      for (const p of way) { p.age += dt; p.y -= slide; }
      way.push({ x: px, y: py, age: 0 });
      while (way.length > 2 && way[0].age > LIFE) way.shift();

      left += far;
      if (left > 26 && dust.length < 26) {
        left = 0;
        const r = (q: number) => ((n * q) % 1) - 0.5, a = Math.atan2(dy, dx);
        n++;
        dust.push({ x: px - dx * 0.5 - Math.cos(a) * 24 * k + r(0.618) * 34 * k, y: py - dy * 0.5 - Math.sin(a) * 24 * k + r(0.377) * 34 * k, vx: r(0.53) * 34 + dx * 1.2, vy: r(0.29) * 26, age: 0, life: 0.6 + (r(0.71) + 0.5) * 0.7, r: 5 + (r(0.83) + 0.5) * 8, turn: r(0.41) * 2, star: n % 3 === 0 });
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.age += dt;
        if (d.age > d.life) { dust.splice(i, 1); continue; }
        d.vx *= 1 - 2 * dt; d.vy += 38 * dt;
        d.x += (d.vx + Math.sin(d.age * 7 + d.turn * 9) * 14) * dt;
        d.y += d.vy * dt - slide;
      }

      for (let i = tossed.length - 1; i >= 0; i--) {
        const s = tossed[i];
        s.age += dt; s.vy += 520 * dt; s.vx *= 1 - 0.35 * dt; s.x += s.vx * dt; s.y += s.vy * dt - slide;
        if (s.age > 2.3) { tossed.splice(i, 1); continue; }
        if (s.age > s.next && s.age < 1.9) { s.next = s.age + 0.045; n++; const r = (q: number) => ((n * q) % 1) - 0.5; dust.push({ x: s.x + r(0.618) * 26, y: s.y + r(0.377) * 26, vx: r(0.53) * 30, vy: r(0.29) * 20, age: 0, life: 0.7 + r(0.71) * 0.5, r: 6 + r(0.83) * 6, turn: r(0.41) * 2, star: n % 3 === 0 }); }
      }

      const path = force > 0.02 ? trace(LONG * k * (0.35 + 0.65 * force)) : [], total = path.at(-1)?.s ?? 0;
      if (total < 8 && !dust.length && !tossed.length) { if (!clean) { x.clearRect(0, 0, W, H); clean = true; } return; }
      clean = false;
      x.clearRect(0, 0, W, H);
      if (total >= 8) {
        const line = path.map((p, i) => {
          const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = p.s / total, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
          const sway = Math.sin(p.s * 0.042 - t * 7) * 9 * k * smooth(0.12, 1, u);
          return { x: p.x + nx * sway, y: p.y + ny * sway, u, nx, ny };
        });
        const head = line[0], end = line[line.length - 1], on = smooth(0.02, 0.3, force);
        const ink = (stops: [number, string][]) => { const g = x.createLinearGradient(head.x, head.y, end.x + 0.01, end.y); for (const [o, c] of stops) g.addColorStop(o, c); return g; };
        const thin = (u: number) => (1 - u) ** 0.85 * (0.82 + 0.18 * smooth(0, 0.12, u));
        x.globalAlpha = on;
        // The glow, laid in soft layers.
        const air = ink([[0, "#ffd85a24"], [0.55, "#bcd6f524"], [1, "#7fb0ec00"]]);
        for (const w of [27, 22, 17.5]) band(line, () => 0, (u) => w * k * (1 - u) ** 0.6, air);
        // The ribbon itself.
        band(line, () => 0, (u) => 12.5 * k * thin(u), ink([[0, "#ffc83a"], [0.42, "#ffdd72e6"], [0.75, "#a9cbf0c0"], [1, "#6ea0e600"]]));
        // Strands that wind around each other, light over dark, the way the paint runs in the header.
        const twist = (phase: number, wide: number) => (u: number) => Math.sin(u * 7.5 - t * 5 + phase) * wide * k * (1 - u * 0.55);
        band(line, twist(0, 9), (u) => 2.6 * k * thin(u), ink([[0, "#e9a524"], [0.5, "#5d92dccc"], [1, "#3f78d600"]]));
        band(line, twist(2.1, 10), (u) => 2.3 * k * thin(u), ink([[0, "#fff1ad"], [0.6, "#e2eefbdd"], [1, "#a9cbf000"]]));
        band(line, twist(4.2, 8), (u) => 2 * k * thin(u), ink([[0, "#ffe27a"], [0.5, "#86b3eae0"], [1, "#5d92dc00"]]));
        band(line, twist(1.1, 2.5), (u) => 3.4 * k * thin(u), ink([[0, "#fffdf2"], [0.45, "#fff6cfd0"], [1, "#ffffff00"]]));
      }
      for (const d of dust) {
        const u = d.age / d.life, r = d.r * k * smooth(0, 0.18, u) * (1 - smooth(0.45, 1, u)) * (0.85 + 0.15 * Math.sin(d.age * 22 + d.turn * 7));
        if (r < 0.4) continue;
        const z = r * (d.star ? 2.2 : 1);
        x.globalAlpha = 1;
        if (!d.star) { x.drawImage(mote, d.x - z / 2, d.y - z / 2, z, z); continue; }
        x.save();
        x.translate(d.x, d.y);
        x.rotate(d.turn * 0.4 + d.age * d.turn);
        x.drawImage(twinkle, -z / 2, -z / 2, z, z);
        x.restore();
      }
      for (const s of tossed) {
        // It pops out, turns as it flies, and burns out before it falls.
        const z = 92 * k * smooth(0, 0.22, s.age) * (1 + 0.25 * Math.sin(Math.min(1, s.age / 0.4) * Math.PI)) * (1 - 0.5 * smooth(1.5, 2.3, s.age));
        x.save();
        x.globalAlpha = 1 - smooth(1.5, 2.3, s.age);
        x.translate(s.x, s.y);
        x.rotate(s.age * s.spin);
        if (given) x.drawImage(given, -z / 2, -z / 2, z, z);
        x.restore();
      }
      x.globalAlpha = 1;
    },
    dispose() { window.removeEventListener("resize", resize); },
  };
}
