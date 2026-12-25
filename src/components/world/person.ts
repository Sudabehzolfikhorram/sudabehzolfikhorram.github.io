import * as THREE from "three";
import { VISIT, type Visit } from "./api";
import { girl } from "./girl";
import { damp, smooth } from "./noise";
import { onPage } from "./studio";

/** Nobody takes more than about two and a half steps in a second, however fast the road goes by. */
const TOP = 1.05;

/** Sudabeh in a scene: they walk as far as the ground moves, slow down and stand when it stops, and wave when you say hi. */
export async function person(calm: boolean, cam: THREE.PerspectiveCamera, tall: number, wears: Parameters<typeof girl>[0] = {}) {
  const me = await girl(wears), v = new THREE.Vector3(), w = new THREE.Vector3(), look = new THREE.Vector2();
  let phase = 0.12, pace = 0, face = 0, spin = 0, way = 1, back = 0, wave = 0, hold = 0, began = false, met = -1, flow = 0, push = 0, told = "", tell: ((x: number, y: number, high: number) => void) | null = null;
  me.root.scale.setScalar(tall);
  const head = () => { v.set(0.62, 0.95, 0).multiplyScalar(tall); return onPage(v.add(me.root.position), cam); };
  const self = {
    me,
    /** They are saying hello, so the walk waits. */
    get busy() { return met > 0; },
    greet(say = "Hi, Sudabeh!", seconds = 5.2) {
      met = seconds;
      const hello: Visit = { say, seconds, at: () => (met < 0 ? null : head()) };
      dispatchEvent(new CustomEvent(VISIT, { detail: hello }));
    },
    onSpot(fn: typeof tell) { tell = fn; told = ""; },
    /** `went` is how far the ground moved under them since the last frame. `more` is the letter in their hand, and where they look. */
    step(dt: number, t: number, went: number, more: { letter?: boolean; /** They look at us, not down the road. */ us?: boolean; float?: boolean; low?: number; sit?: number; climb?: number; mouse?: THREE.Vector2 } = {}) {
      // Their own speed. It follows the ground through two soft springs, so one turn of the wheel becomes a few calm steps
      // and never a jump, a stop and a jump.
      const now = dt ? went / dt : 0;
      push = damp(push, now, 5, dt); flow = damp(flow, push, 5, dt);
      const speed = Math.abs(flow), float = Boolean(more.float);
      if (speed > 0.9 && met > 0 && met < 4.4) met = 0;
      met -= dt;
      // They only turn round when the way back is meant.
      back = flow < -0.16 ? back + dt : flow > 0.05 ? 0 : back;
      way = back > 0.18 ? -1 : 1;
      pace = damp(pace, float ? 0.5 : smooth(0.015, 0.2, speed) * Math.min(1, 0.45 + speed * 0.6), 5, dt);
      const steps = speed / (me.stride(pace) * tall);
      phase += dt * (TOP * Math.tanh(steps / TOP) * (float ? 0.4 : 1) + (float ? 0.3 : 0));
      // They look where they are going. They turn to us to say hello, to take the letter, and before the first step.
      began ||= speed > 0.03;
      const to = (met > 0.1 && !more.sit) || more.letter || more.us || (more.low ?? 0) > 0.02 || !began ? 1 : 0;
      // A body has weight: it starts to turn slowly, comes round, and settles. Going back means turning past us.
      const goal = to ? 0 : way;
      if (calm) { face = goal; spin = 0; } else for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { spin += ((goal - face) * 26 - spin * 9.6) * (dt / n); face += spin * (dt / n); }
      if (Math.abs(goal - face) < 0.002 && Math.abs(spin) < 0.01) { face = goal; spin = 0; }
      const us = 1 - Math.min(1, Math.abs(face)), raised = met > 0.5 && us > 0.72;
      wave = calm ? Number(raised) : damp(wave, raised ? 1 : 0, us < 0.72 ? 12 : 4.6, dt);
      hold = damp(hold, more.letter ? 1 : 0, 9, dt);
      if (more.mouse) look.lerp(more.mouse, 1 - Math.exp(-3 * dt));
      me.step({ phase, pace: calm ? 0 : pace, face: Math.max(-1, Math.min(1, face)), spin, wave: Math.max(wave < 0.02 ? 0 : wave, more.low ? smooth(0, 0.5, more.low) * 0.62 : 0), hold, low: more.low, sit: (more.sit ?? 0) * (1 - smooth(0, 0.3, us)), climb: more.climb, nod: met > 0 && !calm ? Math.sin(t * 4.4) * 0.35 : 0, look, t, dt, calm });
      if (tell) {
        const a = onPage(v.set(0, tall, 0).add(me.root.position), cam), b = onPage(w.copy(me.root.position), cam), at = [a.x, a.y, b.y - a.y].map(Math.round).join();
        if (at !== told) { told = at; tell(a.x, a.y, b.y - a.y); }
      }
    },
  };
  return self;
}
