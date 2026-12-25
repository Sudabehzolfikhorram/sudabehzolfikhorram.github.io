import * as THREE from "three";
import type { SceneOptions } from "./api";
import { landscape } from "./land";

/**
 * What every live scene needs: a renderer, the night sky, the pointer, and one loop that stops when nobody is looking. If a
 * computer cannot keep up, the sky is drawn smaller first: it is soft anyway. The person and the projects always stay sharp,
 * at least one real pixel for every pixel of the page.
 */
export function studio(canvas: HTMLCanvasElement, opt: SceneOptions, antialias = false) {
  const calm = opt.reduced, renderer = new THREE.WebGLRenderer({ canvas, antialias, powerPreference: "high-performance" }), land = landscape(calm);
  renderer.autoClear = false;
  renderer.setClearColor("#0d1c48");
  // Drawn larger than the screen where there is room for it, and made smaller by the browser: that keeps fine lines and edges clean.
  const real = () => Math.min(2, devicePixelRatio), best = (area: number) => Math.max(Math.min(real(), Math.sqrt(8.3e6 / area)), Math.min(2, Math.sqrt(4.4e6 / area)));
  let level = 0, eased = false, fast = 0, last = 0, clock = 0, raf = 0, slow = 0, seen = 0, started = false, lay: (vw: number, vh: number, wide: number) => void = () => {}, frame: (dt: number, t: number) => void = () => {};
  const aim = new THREE.Vector2(), mouse = new THREE.Vector2();
  let same = "";
  const size = () => {
    // The canvas is as high as the window without its address bar, so nothing is made again when that bar comes or goes.
    const vw = canvas.clientWidth || innerWidth, vh = canvas.clientHeight || innerHeight, top = best(vw * vh);
    const sharp = level < 1 ? top : Math.min(top, level < 3 ? real() : Math.max(1, real() * 0.8)), now = [vw, vh, sharp, level].join();
    if (now === same) return;
    same = now;
    renderer.setPixelRatio(sharp);
    renderer.setSize(vw, vh, false);
    land.size(vw, vh, sharp, [0.72, 0.5, 0.4, 0.3][level]);
    lay(vw, vh, vw / vh);
  };
  const onMove = (e: PointerEvent) => aim.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  const tick = (ms: number) => {
    raf = requestAnimationFrame(tick);
    const took = last ? ms - last : 16, dt = Math.min(0.04, took / 1000);
    last = ms;
    clock += dt;
    // Loading makes every page stumble, so the first two seconds do not count.
    if (took < 160 && ++seen > 120) {
      slow = took > 25 ? slow + 1 : Math.max(0, slow - 0.6);
      fast = took < 18 ? fast + 1 : 0;
      if (slow > 30 && level < 3) { level++; slow = seen = fast = 0; size(); }
      // If it was only busy for a moment, the picture gets its best quality back, once.
      else if (level && !eased && fast > 600) { eased = true; level = 0; slow = seen = fast = 0; size(); }
    }
    mouse.lerp(aim, 1 - Math.exp(-2.4 * dt));
    renderer.clear();
    land.draw(renderer, clock);
    frame(dt, clock);
    if (!started) { started = true; opt.onReady(); }
  };
  const see = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(tick); };
  return {
    renderer, land, calm, mouse,
    /** Prepares the sky, or a scene, without holding up the page. If that takes too long, it starts anyway. */
    warm: (scene?: THREE.Scene, cam?: THREE.Camera) => Promise.race([scene && cam ? renderer.compileAsync(scene, cam) : land.warm(renderer), new Promise((r) => setTimeout(r, 4000))]).catch(() => {}),
    start(onSize: typeof lay, onFrame: typeof frame) {
      lay = onSize; frame = onFrame;
      size();
      addEventListener("resize", size);
      if (!calm) addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", see);
      see();
    },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", see);
      land.dispose(); renderer.dispose();
    },
  };
}
/** A point of a scene, in pixels on the page. */
export const onPage = (v: THREE.Vector3, cam: THREE.PerspectiveCamera) => { const w = cam.view?.fullWidth ?? innerWidth, h = cam.view?.fullHeight ?? innerHeight; v.project(cam); return { x: (v.x + 1) * 0.5 * w, y: (1 - v.y) * 0.5 * h }; };
