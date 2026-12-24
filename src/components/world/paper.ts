import * as THREE from "three";
import { ENVELOPE, envelope } from "./envelope";
import type { Lang } from "./lang";
import { smooth } from "./noise";
import { wax } from "./wax";

const W = 1, H = 1.32, ROWS = 84, PX = 1024;

/** A sheet of cotton paper that shows what the visitor is writing. It folds in three, slides into an envelope, and a golden seal closes it. */
export function paperLetter(env: THREE.Texture) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d") as CanvasRenderingContext2D;
  cv.width = PX; cv.height = Math.round(PX * H);
  const css = getComputedStyle(document.querySelector(".world") ?? document.body), family = (v: string) => css.getPropertyValue(v).trim() || "serif", copper = `${family("--font-copper")}, cursive`, vazir = `${family("--font-vazir")}, sans-serif`, times = '"Times New Roman", Times, serif';

  // The sheet itself, drawn once: warm white, short cotton fibres, and faint threads.
  const blank = document.createElement("canvas"), b = blank.getContext("2d") as CanvasRenderingContext2D;
  blank.width = cv.width; blank.height = cv.height;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  b.fillStyle = "#fdfaf4"; b.fillRect(0, 0, blank.width, blank.height);
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * blank.width, y = rnd() * blank.height, t = rnd() * 6.3, l = 5 + rnd() * 20;
    b.strokeStyle = rnd() < 0.5 ? `rgba(120,92,48,${0.02 + rnd() * 0.05})` : `rgba(255,255,255,${0.1 + rnd() * 0.3})`;
    b.lineWidth = 0.7 + rnd();
    b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + Math.cos(t) * l, y + Math.sin(t) * l, x + Math.cos(t + 0.8) * l * 1.6, y + Math.sin(t + 0.8) * l * 1.6); b.stroke();
  }
  /** A small crescent moon in gold ink, at the corner where the writing does not start. */
  const moon = (x: number) => {
    c.save(); c.translate(x, 132); c.strokeStyle = c.fillStyle = "#b98a2e";
    for (let i = 0; i < 48; i++) { c.rotate(Math.PI / 24); c.lineWidth = i % 4 ? 1.6 : 3; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, -58); c.stroke(); }
    c.rotate(-0.4); c.beginPath(); c.arc(0, 0, 32, 0.9, Math.PI * 2 - 0.9); c.arc(17, 0, 25.8, Math.PI * 2 - 1.36, 1.36, true); c.fill();
    c.restore();
  };

  const face = new THREE.CanvasTexture(cv), back = new THREE.CanvasTexture(blank);
  for (const t of [face, back]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  let last = "", tongue: Lang = "en";
  /** The letter is always in the language chosen at the top, whatever is typed. */
  const draw = (text: string, lang: Lang) => {
    last = text; tongue = lang;
    c.drawImage(blank, 0, 0);
    const L = 96, wide = PX - L * 2, rtl = lang === "fa", persian = /[\u0590-\u08ff]/.test(text), line = rtl ? 78 : 66, top = rtl ? 344 : 334, room = Math.floor((cv.height - top - 60) / line);
    moon(rtl ? 132 : PX - 132);
    c.textBaseline = "alphabetic"; c.fillStyle = "#17305f";
    const side = (r: boolean) => { c.direction = r ? "rtl" : "ltr"; c.textAlign = r ? "right" : "left"; };
    side(rtl);
    c.font = `96px ${copper}`;
    if (rtl) { c.font = `600 54px ${vazir}`; c.fillText("سودابهٔ عزیز،", PX - L, 216); } else c.fillText("Dear Sudabeh,", L, 222);
    c.font = rtl ? `36px ${vazir}` : `43px ${times}, ${vazir}`;
    const rows: string[] = [];
    for (const part of text.split("\n")) {
      let row = "";
      for (const word of part.split(/\s+/)) {
        const next = row ? `${row} ${word}` : word;
        if (row && c.measureText(next).width > wide) { rows.push(row); row = word; } else row = next;
        while (c.measureText(row).width > wide && row.length > 1) { let n = row.length; while (n > 1 && c.measureText(row.slice(0, n)).width > wide) n--; rows.push(row.slice(0, n)); row = row.slice(n); }
      }
      rows.push(row);
    }
    // Ruled lines wait for words. A long letter keeps its latest lines in view.
    c.strokeStyle = "#17305f1f"; c.lineWidth = 2;
    for (let i = 0; i < room; i++) { const y = top + i * line + (rtl ? 22 : 17); c.beginPath(); c.moveTo(L, y); c.lineTo(PX - L, y); c.stroke(); }
    // Every sentence keeps its own order, so the full stop stays where it was typed.
    side(rtl); if (text.trim()) c.direction = persian ? "rtl" : "ltr";
    rows.slice(-room).forEach((row, i) => { const x = rtl ? PX - L : L, y = top + i * line; c.fillText(row, x, y); });
    face.needsUpdate = true;
    // The Persian font is only fetched for the people who write with it.
    want(copper, "Dear"); if (rtl || persian) want(vazir, "سودابه");
  };
  const asked = new Set<string>(), want = (font: string, sample: string) => {
    if (asked.has(font)) return;
    asked.add(font);
    document.fonts.load(`40px ${font}`, sample).then(() => { if (!alive) return; draw(last, tongue); if (font === copper) cover.write(); }).catch(() => {});
  };
  let alive = true;
  draw("", "en");

  const geo = new THREE.PlaneGeometry(W, H, 8, ROWS), p = geo.getAttribute("position") as THREE.BufferAttribute, n = geo.getAttribute("normal") as THREE.BufferAttribute;
  const skin = (map: THREE.Texture, side: THREE.Side) => new THREE.MeshStandardMaterial({ map, side, roughness: 0.92, metalness: 0, envMap: env, envMapIntensity: 0.34 });
  const front = skin(face, THREE.FrontSide), rear = skin(back, THREE.BackSide), root = new THREE.Group(), body = new THREE.Group();
  body.add(new THREE.Mesh(geo, front), new THREE.Mesh(geo, rear));
  for (const m of body.children) m.frustumCulled = false;

  const seal = wax(env);
  const cover = envelope(env, copper);
  root.add(body, cover.root, seal.root);

  /** Walk along the sheet from its middle, turning at each crease. */
  const bend = (top: number, low: number, curl: number) => {
    const half = ROWS / 2, ds = H / ROWS, third = H / 6;
    for (const dir of [1, -1]) {
      let y = 0, z = 0;
      for (let k = 0; k <= half; k++) {
        const s = k * ds, w = dir > 0 ? 0.035 : 0.06, turn = (dir > 0 ? top : low) * smooth(third, third + w, s), a = turn + curl * s;
        if (k) { y += Math.cos(a) * ds * dir; z += Math.sin(a) * ds; }
        const row = half - k * dir;
        for (let i = 0; i <= 8; i++) { const o = row * 9 + i; p.setY(o, y); p.setZ(o, z); n.setXYZ(o, 0, -Math.sin(a) * dir, Math.cos(a)); }
      }
    }
    p.needsUpdate = n.needsUpdate = true;
  };
  bend(0, 0, 0.12);

  return {
    root, draw, size: ENVELOPE,
    /** Everything from an open letter to a sealed envelope, each from 0 to 1: folded, envelope here, letter in it, flap shut, sealed. */
    step(fold: number, come: number, into: number, shut: number, press: number, curl: number) {
      bend(Math.PI * 0.985 * smooth(0, 0.62, fold), Math.PI * 0.965 * smooth(0.38, 1, fold), curl * (1 - fold));
      body.position.y = smooth(0.45, 1, fold) * 0.72 * (1 - into) - 0.085 * into;
      body.position.z = -0.012 * smooth(0, 0.25, into);
      // Inside the envelope there is only room for a flat letter.
      body.scale.set(1 - 0.03 * into, 1 - 0.03 * into, 1 - 0.88 * smooth(0, 0.25, into));
      body.visible = shut < 0.99;
      cover.root.visible = come > 0.001;
      cover.root.position.y = -2.1 * (1 - come);
      cover.close(shut);
      seal.root.position.set(0, cover.tip, 0.052);
      seal.step(press);
    },
    dispose() { alive = false; cover.dispose(); seal.dispose(); for (const x of [geo, front, rear, face, back]) x.dispose(); },
  };
}
