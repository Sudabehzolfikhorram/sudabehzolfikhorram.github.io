import * as THREE from "three";
import type { SceneOptions, WorldApi } from "./api";
import { room } from "./gold";
import type { Lang } from "./lang";
import { clamp01, damp, mix, smooth } from "./noise";
import { paperLetter } from "./paper";
import { person } from "./person";
import { PART, planet, RADIUS } from "./planet";
import { onPage, studio } from "./studio";

const FOV = 26, TALL = 0.96;
/** When the letter leaves, when it lands, and when the planet has come close enough to see a face. */
const LEAVE = 2.35, LAND = 3.6, CLOSE = 3.9;
/** Where the envelope is in their hands, and how wide, measured on the drawing (me-post.webp). */
const HAND = [151 / 1366, 959 / 1366, 150 / 1366].map((v) => v * TALL);

/**
 * The contact page: the same night, with a real letter floating in it, and far away a small planet with Sudabeh walking on it.
 * The letter hangs straight in front of you and shows what you write as you write it. When it is sent it folds, slides into an
 * envelope and gets its seal while the message is on its way, and flies there as soon as it has arrived. The planet comes closer, and when Sudabeh turns round the envelope is in their hands.
 */
export async function createNightLetter(canvas: HTMLCanvasElement, opt: SceneOptions): Promise<WorldApi> {
  const st = studio(canvas, opt, true), { renderer, land, calm, mouse } = st;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const space = new THREE.Scene(), eye = new THREE.PerspectiveCamera(30, 1, 0.1, 80), desk = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30);
  const [me] = await Promise.all([person(calm, eye, TALL, { bag: false, post: true }), land.ready, document.fonts?.ready, st.warm()]);
  const [world, light] = await Promise.all([planet(me.me, land.oil), room("gold")]), letter = paperLetter(light);
  space.add(world.root, me.me.root);
  me.me.root.position.set(0, -0.012, 0.16);
  // Light from behind the visitor's shoulder, and a little warmth from below.
  const key = new THREE.DirectionalLight("#fffaf0", 2.7), fill = new THREE.DirectionalLight("#9dbcff", 0.7);
  key.position.set(-2.2, 2.6, 4); fill.position.set(3, -1, 2);
  desk.add(letter.root, key, fill);
  await Promise.all([st.warm(space, eye), st.warm(desk, cam)]);
  cam.position.z = 1 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  // One unit is half the height of the page.
  const at = new THREE.Vector2(), home = new THREE.Vector2(), aim = new THREE.Vector3(), hands = new THREE.Vector3();
  let wide = 1, vw = 1, vh = 1, tall = false, size = 0.9, sent = -1, away = 0, talk = "off", clock = 0, text = "", stale = false, lang: Lang = "en", now = 0, goal = 5, near = 0, met = false, waiting = false, failed = false, low = 0, tight = 1;
  st.start((w, h, k) => {
    vw = w; vh = h; wide = k; tall = wide < 1.05;
    cam.aspect = eye.aspect = wide; cam.updateProjectionMatrix();
    size = Math.min(0.92, wide * 0.55);
    home.set(wide * 0.2, -0.08);
    if (tall) {
      // On a phone you write at the top. The letter hangs in what is left between the form and the icons.
      const top = document.querySelector(".letter form")?.getBoundingClientRect().bottom ?? h * 0.5, end = document.querySelector(".letter .elsewhere")?.getBoundingClientRect().top ?? h * 0.94, room_ = Math.max(120, end - top);
      size = Math.min(0.36, (room_ / h) * 0.86);
      home.set(wide * -0.3, 1 - ((top + room_ / 2 - 6) / h) * 2);
      low = (top + room_ / 2) / h - 0.5;
      // With little room left, the planet stays further away, so it never touches the button.
      tight = Math.max(1, Math.min(1.5, (0.39 * h) / room_));
    }
    land.heart.set(wide * 0.6, 0.24, 1.25);
    land.side(tall ? 0 : -1);
  }, (dt) => {
    clock += dt;
    // Folding starts at once. Leaving waits until the message has really arrived; if it has not, the letter opens again.
    if (sent >= 0) sent = waiting ? Math.min(LEAVE, sent + dt) : failed ? sent - dt * 2.4 : sent + dt;
    if (failed && sent < 0) { failed = false; sent = -1; stale = true; }
    if (stale) { stale = false; letter.draw(text, lang); }
    away = calm ? Number(talk !== "off") : damp(away, talk === "off" ? 0 : 1, 4, dt);
    const gone = sent < 0 ? 0 : calm ? 1 : 0, part = (a: number, b: number) => gone || (sent < 0 ? 0 : smooth(a, b, sent)), fold = part(0, 0.7), come = part(0.4, 0.85), into = part(0.85, 1.25), shut = part(1.2, 1.55), press = gone || (sent < 0 ? 0 : clamp01((sent - 1.45) / 0.9)), fly = gone || (sent < 0 ? 0 : smooth(LEAVE, LAND, sent)), arrive = calm ? 1 : smooth(0, 1.5, clock);

    // The planet: far away while you write, and then you follow the letter there.
    near = gone || (sent < 0 ? damp(near, 0, 2.4, dt) : smooth(LEAVE - 0.3, CLOSE, sent));
    const was = now;
    if (sent < LEAVE - 0.3) now += calm ? 0 : dt * 0.09; else now = calm ? goal : damp(now, goal, 1.5, dt);
    world.step(now, calm ? 20 : clock, dt, renderer.getPixelRatio(), 1, tall ? 0 : near);
    me.step(dt, clock, (now - was) * PART * RADIUS, { letter: sent > LAND - 0.12, us: sent > LEAVE + 0.15 });
    if (sent > LAND + 0.7 && !met) { met = true; me.greet(lang === "fa" ? "نامه‌تان رسید!" : "Your letter is here!", 6.5); }
    const d = Math.exp(mix(Math.log(tall ? 40 * tight : 31), Math.log(7.5), near));
    eye.setViewOffset(vw, vh, -vw * mix(tall ? 0.28 : 0.35, tall ? 0 : 0.19, near), -vh * mix(tall ? low - 0.02 : -0.2, tall ? 0.1 : 0.02, near), vw, vh);
    eye.position.set(mouse.x * 0.02 * d, mix(0, 1.05, near) + mouse.y * 0.012 * d, d);
    eye.lookAt(aim.set(0, mix(-1.9, 0.74, near), 0));
    eye.updateMatrixWorld();
    const p = onPage(hands.set(HAND[0], HAND[1] - 0.012, 0.16), eye);
    at.set((p.x / vw * 2 - 1) * wide, 1 - (p.y / vh) * 2);

    const held = HAND[2] / (letter.size * eye.position.distanceTo(hands) * Math.tan(THREE.MathUtils.degToRad(15))), t = calm ? 0 : clock, g = letter.root, arc = Math.sin(fly * Math.PI);
    letter.step(fold, come, into, shut, press, 0.1 + (calm ? 0 : Math.sin(t * 0.8) * 0.05));
    g.visible = (sent < LAND + 0.32 && !gone) && away < 0.98;
    g.position.set(mix(home.x, at.x, fly) - arc * 0.3 + (1 - arrive) * 0.5, mix(home.y, at.y, fly) + arc * 0.34 + (calm ? 0 : Math.sin(t * 0.7) * 0.016) - (1 - arrive) * 0.4 - away * 2.4, 0.25 - fly * 0.25);
    // Straight from the front. It only leans a very little, so it is still a real sheet and not a picture.
    const still = 1 - fly;
    g.rotation.set((-mouse.y * 0.05 + Math.sin(t * 0.6) * 0.01) * still, (mouse.x * 0.07) * still + fly * Math.PI * 2, (Math.sin(t * 0.5) * 0.008 - (1 - arrive) * 0.3) * still - 0.21 * fly + arc * 0.3, "YXZ");
    g.scale.setScalar(Math.exp(mix(Math.log(size * mix(1, 0.8, come)), Math.log(held), fly)) * (0.7 + 0.3 * arrive) * (1 - smooth(LAND + 0.1, LAND + 0.32, sent)));
    renderer.render(space, eye);
    renderer.clearDepth();
    renderer.render(desk, cam);
  });
  return {
    setTalk(v) { talk = v; },
    greet() { me.greet(); },
    onSpot(fn) { me.onSpot(fn); },
    write(v, l) { if (sent >= 0 && !failed) return; text = v; lang = l; stale = true; },
    pack(on) { if (on) { waiting = !calm; failed = false; if (!calm && sent < 0) sent = 0; } else if (sent >= 0) { waiting = false; failed = true; } },
    fly() { waiting = failed = false; sent = calm ? LAND : Math.max(0, sent); met = false; goal = Math.ceil((now + 1.2 - 5) / 6) * 6 + 5; if (goal - now > 3) goal -= 6; },
    clear() { sent = -1; waiting = failed = false; text = ""; stale = true; clock = 0; },
    dispose() { letter.dispose(); light.dispose(); world.dispose(); me.me.dispose(); st.dispose(); },
  };
}
