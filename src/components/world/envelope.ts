import * as THREE from "three";
import { smooth } from "./noise";

/** How wide the envelope is, next to a letter that is 1 wide. It is a long one, made for a sheet folded in three. */
export const ENVELOPE = 1.1;
const W = ENVELOPE / 2, H = 0.345, TIP = -0.045, PX = 1024, PY = Math.round((PX * H) / W), BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** An envelope seen from the back: a painted lining, a pocket the letter slides into, and a flap that closes over it. */
export function envelope(env: THREE.Texture, script: string) {
  const paper = (draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const cv = document.createElement("canvas"), c = cv.getContext("2d") as CanvasRenderingContext2D;
    cv.width = PX; cv.height = PY;
    const g = c.createLinearGradient(0, 0, PX * 0.6, PY); g.addColorStop(0, "#fffcf5"); g.addColorStop(1, "#f3e9d6");
    c.fillStyle = g; c.fillRect(0, 0, PX, PY);
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { c.strokeStyle = `rgba(120,92,48,${0.02 + rnd() * 0.05})`; const x = rnd() * PX, y = rnd() * PY, t = rnd() * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * 9, y + Math.sin(t) * 9); c.stroke(); }
    draw(c, PX, PY);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
  // The pocket is two side flaps with one folded up over them. The soft shadow and the bright cut edge are what make it read as
  // paper on paper.
  const fold = (c: CanvasRenderingContext2D, path: () => void) => {
    c.save(); c.shadowColor = "#4d38126b"; c.shadowBlur = 26; c.shadowOffsetY = -5; c.fillStyle = "#fcf6e9"; c.beginPath(); path(); c.fill(); c.restore();
    c.strokeStyle = "#fffdf7"; c.lineWidth = 3; c.beginPath(); path(); c.stroke();
  };
  const pocketMap = paper((c, w, h) => fold(c, () => { c.moveTo(-40, h + 14); c.lineTo(w * 0.455, h * 0.6); c.quadraticCurveTo(w / 2, h * 0.548, w * 0.545, h * 0.6); c.lineTo(w + 40, h + 14); }));
  // The flap: a fine gold line follows its edge.
  const flapMap = paper((c, w, h) => {
    const y = (v: number) => (0.5 - v / (2 * H)) * h, tip = y(TIP - H);
    c.strokeStyle = "#c79a3e"; c.lineWidth = 3.4; c.lineJoin = "round"; c.beginPath(); c.moveTo(w * 0.045, y(0) + 0); c.lineTo(w * 0.452, tip - h * 0.1); c.quadraticCurveTo(w / 2, tip - h * 0.045, w * 0.548, tip - h * 0.1); c.lineTo(w * 0.955, y(0)); c.stroke();
  });
  const stamp = (c: CanvasRenderingContext2D, w: number) => {
    const x = w - 190, y = 54;
    c.fillStyle = "#fff"; c.fillRect(x, y, 130, 160); c.fillStyle = "#1f4a9c"; c.fillRect(x + 9, y + 9, 112, 142);
    c.fillStyle = "#f3cf6a"; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 38, a = (i / 10) * Math.PI * 2; c.lineTo(x + 65 + Math.sin(a) * r, y + 80 - Math.cos(a) * r); } c.fill();
  };
  const frontMap = paper(stamp), address = frontMap.image.getContext("2d") as CanvasRenderingContext2D;
  const lining = new THREE.TextureLoader().load(`${BASE}/world/brush.webp`);
  lining.colorSpace = THREE.SRGBColorSpace;
  const skin = (map: THREE.Texture, side: THREE.Side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ map, side, roughness: 0.9, metalness: 0, envMap: env, envMapIntensity: 0.34 });
  const flat = (geo: THREE.BufferGeometry) => { const p = geo.getAttribute("position"), uv = geo.getAttribute("uv"); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * W) + 0.5, p.getY(i) / (2 * H) + 0.5); return geo; };
  const back = new THREE.PlaneGeometry(2 * W, 2 * H), open = new THREE.Shape(), lid = new THREE.Shape();
  open.moveTo(-W, H).lineTo(-0.06, TIP + 0.075).quadraticCurveTo(0, TIP + 0.04, 0.06, TIP + 0.075).lineTo(W, H).lineTo(W, -H).lineTo(-W, -H).closePath();
  lid.moveTo(-W, 0).lineTo(W, 0).lineTo(0.075, TIP - H + 0.052).quadraticCurveTo(0, TIP - H - 0.008, -0.075, TIP - H + 0.052).closePath();
  const front = flat(new THREE.ShapeGeometry(open, 10)), flap = flat(new THREE.ShapeGeometry(lid, 10));
  const inside = skin(lining), outside = skin(frontMap), pocket = skin(pocketMap, THREE.DoubleSide), outer = skin(flapMap), under = skin(lining, THREE.BackSide);
  const root = new THREE.Group(), hinge = new THREE.Group(), face = new THREE.Mesh(back, outside), shade = new THREE.Mesh(flap, new THREE.MeshBasicMaterial({ color: "#3b2a0c", transparent: true, opacity: 0, depthWrite: false }));
  face.rotation.y = Math.PI; face.position.z = -0.034;
  const rear = new THREE.Mesh(back, inside), body = new THREE.Mesh(front, pocket);
  rear.position.z = -0.03; body.position.z = 0.045; shade.position.set(0, H - 0.014, 0.047); shade.scale.set(1.01, 1.01, 1);
  hinge.add(new THREE.Mesh(flap, outer), new THREE.Mesh(flap, under));
  hinge.position.y = H;
  root.add(face, rear, body, shade, hinge);
  return {
    root,
    /** 0: the flap stands open. 1: it lies closed. */
    close(k: number) { hinge.rotation.x = -Math.PI * 1.03 * (1 - k); hinge.position.z = -0.026 + 0.078 * smooth(0.25, 0.75, k); shade.material.opacity = 0.2 * smooth(0.6, 1, k); },
    /** The name goes on once its font is here. */
    write() { address.fillStyle = "#17305f"; address.textAlign = "center"; address.font = `150px ${script}`; address.fillText("Sudabeh", PX * 0.46, PY * 0.62); frontMap.needsUpdate = true; },
    /** Where the seal goes. */
    tip: TIP + 0.035,
    dispose() { for (const x of [pocketMap, flapMap, frontMap, lining, back, front, flap, inside, outside, pocket, outer, under, shade.material]) x.dispose(); },
  };
}
