import * as THREE from "three";
import type { SceneOptions, WorldApi } from "./api";
import { cosy } from "./cosy";
import { damp, mix, smooth } from "./noise";
import { person } from "./person";
import { aboard, FALL, PART, planet, RADIUS } from "./planet";
import { studio } from "./studio";

const TALL = 0.96;
/** Where the walk slows down for the fall, where it stops, and where it goes on. In parts of the year, as you scroll. */
const SLOW = 1.32, STOP = 1.68, RISE = 1.83, GO = 1.92, FREE = 2.45;
/** A curve from one place to another that leaves and arrives at a chosen speed. */
const ease = (u: number, a: number, b: number, va: number, vb: number, wide: number) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va * wide + (3 * u2 - 2 * u3) * b + (u3 - u2) * vb * wide; };
const path = (v: number) => (v < SLOW || v > FREE ? v : v < STOP ? ease((v - SLOW) / (STOP - SLOW), SLOW, FALL, 1, 0, STOP - SLOW) : v < GO ? FALL : ease((v - GO) / (FREE - GO), FALL, FREE, 0, 1, FREE - GO));

/**
 * About: a small planet of Sudabeh's own, and nothing else. First you see all of it. Then you come close and walk along:
 * every part of the planet is a year, with its own season. In the snow they fall, and stand up again.
 */
export async function createJourney(canvas: HTMLCanvasElement, opt: SceneOptions): Promise<WorldApi> {
  const st = studio(canvas, opt), { land, renderer, calm, mouse } = st, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const [me] = await Promise.all([person(calm, cam, TALL, { bag: false }), land.ready, st.warm()]), world = await planet(me.me, land.oil), sky = me.me.root;
  scene.add(world.root, sky);
  world.step(0, 0, 0, 1, 0, 1);
  await st.warm(scene, cam);
  // The music part comes later on the page, so it is made ready after the first picture.
  const sofa = cosy(calm);
  setTimeout(() => sofa.load(renderer).catch(() => {}), 900);
  let gone = 9, box = { x: 0, y: 0, w: 0, h: 0 }, text = 0, up = 0;

  let aim = 0, at = 0, first = 0, was = 0, low = 0, fast = 0, down = false, vw = 1, vh = 1, tall = false, talking = false, talk = 0, gap = 5, bye = false, begun = false, seat = 0, deck = 0;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), LA = new THREE.Vector3(), LB = new THREE.Vector3(), C = new THREE.Vector3(), LC = new THREE.Vector3();
  st.start((w, h, wide) => { vw = w; vh = h; tall = wide < 1.05; cam.aspect = wide; land.heart.set(wide * 0.36, 0.5, 1.34); land.side(tall ? 0 : -1); }, (dt, t) => {
    at = calm ? aim : damp(at, aim, 4.6, dt);
    if (Math.abs(at - aim) < 0.0004) at = aim;
    const near = smooth(0, 1, at), close = smooth(6.1, 7, at), free = (1 - smooth(0.02, 0.2, at)) * (calm || me.busy || talking ? 0 : 1);
    // While you read the first words they walk through the night, into the autumn.
    first = Math.min(0.88, first + dt * 0.085 * free * (1 - smooth(0.68, 0.88, first)));
    gap -= dt * free;
    if (gap < 0) { gap = 30; me.greet("Hi! I’m Nabat.", 4.6); }
    if (at > 6.7 && aim - at < 0.06 && !bye) { bye = true; me.greet("Come and visit us!", 6); } else if (at < 6.3) bye = false;
    talk = damp(talk, talking ? 1 : 0, 4, dt);
    // For the music they look up from the planet, into the sky.
    up = calm ? smooth(0.95, 0.3, Math.abs(gone)) : damp(up, smooth(0.95, 0.3, Math.abs(gone)), 6, dt);
    if (box.w > 0 || sofa.here) sofa.step(dt, t, smooth(0.62, 0.16, Math.abs(gone)) * smooth(0.62, 0.94, up), vw, vh, box, text);
    if (up > 0.995) { was = NaN; if (sofa.here) renderer.render(sofa.scene, sofa.cam); return; }

    const v = at - 1, now = mix(-0.98 + first, path(Math.max(0, Math.min(5, v))), smooth(0.04, 1, at));
    if (!begun || Number.isNaN(was)) { begun = true; was = now; }
    world.step(now, calm ? 20 : t, dt, renderer.getPixelRatio() * mix(0.6, 1, near), 1, tall ? 0 : near);

    // The fall is as quick as a real one, and getting up takes its time, however you scroll. The spring lets them sink a
    // little too deep and settle.
    const want = !calm && v > STOP - 0.07 && v < RISE ? 1 : 0;
    fast += ((want - low) * (want ? 70 : 13) - fast * (want ? 11 : 6.6)) * dt;
    low = Math.max(0, low + fast * dt);
    if (want && !down && low > 0.72) { down = true; world.land(); }
    if (!want && low < 0.3) down = false;
    const lie = Math.min(1.08, low);
    // They step into the boat, sit down, and move with it. Before the other shore they stand up again.
    const inside = aboard(now, 0.16), sail = aboard(now), on = aboard(now, -0.1) > 0.5 ? 1 : 0;
    seat = calm ? on : damp(seat, on, 3.4, dt); if (Math.abs(seat - on) < 0.002) seat = on;
    // Getting in and getting out is one big step over the side.
    const inBoat = aboard(now, 0.24) > 0.5 ? 1 : 0;
    deck = calm ? inBoat : deck + Math.sign(inBoat - deck) * Math.min(Math.abs(inBoat - deck), dt * 1.35);
    const over = Math.sin(Math.PI * smooth(0, 1, deck)), sit = smooth(0, 1, seat) * (1 - over);
    sky.position.set(-0.05 * lie, -0.012 - 0.1 * lie + 0.05 * smooth(0, 1, deck) + 0.02 * over + world.tilt.y, 0.16);
    sky.rotation.z = -0.5 * lie + world.tilt.x * inside;
    me.step(dt, t, (now - was) * PART * RADIUS * (1 - Math.max(sail, smooth(0, 1, seat))), { mouse, sit, climb: inBoat ? deck : 1 - deck, us: at > 6.6, low: lie < 0.004 ? 0 : Math.min(1, lie) });
    was = now;

    // At the end the camera comes a little closer, to wave goodbye.
    const k = near, off = mix(tall ? 0 : 0.2, tall ? 0 : 0.19, k);
    cam.position.lerpVectors(A.set(mouse.x * 0.5, 0.5 + mouse.y * 0.3, tall ? 19 : 15.2), B.set(mouse.x * 0.24, 1.05 + mouse.y * 0.12, tall ? 9.5 : 7.5), k).lerp(C.set(mouse.x * 0.16, 1.02 + mouse.y * 0.08, tall ? 5.4 : 3.7), close);
    cam.setViewOffset(vw, vh, -vw * off, -vh * (mix(tall ? 0.24 : 0.02, tall ? 0.2 : 0.02, k) + up * 0.95), vw, vh);
    cam.lookAt(LA.set(0, -1.4, 0).lerp(LB.set(0, 0.74, 0), k).lerp(LC.set(0, tall ? 0.5 : 0.62, 0), close));
    cam.updateMatrixWorld();
    renderer.render(scene, cam);
    if (sofa.here) renderer.render(sofa.scene, sofa.cam);
  });
  return {
    setScroll(v) { aim = v; },
    setTalk(v) { talking = v !== "off"; },
    greet() { me.greet(); },
    onSpot(fn) { me.onSpot(fn); },
    music(far, where, end) { gone = far; box = where; text = end; },
    play(bpm) { sofa.play(bpm); },
    hear(level) { sofa.hear(level); },
    cheer() { sofa.cheer(); },
    dispose() { sofa.dispose(); world.dispose(); me.me.dispose(); st.dispose(); },
  };
}
