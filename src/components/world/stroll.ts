import * as THREE from "three";
import { damp, mix, smooth } from "./noise";
import { TURNED } from "./turn";

/** Everything here is measured on the side view in its own pixels, from the middle of the hips and up from the soles. */
const W = 330, H = 1402, MID = 180, SOLE = 1378, HIGH = 1364;
const HIP = [-2, 723], KNEE = [-12, 389], ANKLE = [-42, 58], HEEL = [-83, 2], BALL = [62, 1], TOE = [102, 12], SHOULDER = [-30, 1063], ELBOW = [-28, 871], NECK = [25, 1143];
const THIGH = Math.hypot(HIP[0] - KNEE[0], HIP[1] - KNEE[1]), SHIN = Math.hypot(KNEE[0] - ANKLE[0], KNEE[1] - ANKLE[1]);
/** A leg gives a little before it is straight, so a knee never locks. */
const GIVE = 4, REACH = THIGH + SHIN - GIVE;
/** How far in front of the hips a foot lands, how far behind them it leaves, and the part of a stride it stays on the ground. */
const FRONT = 190, BACK = 330, DOWN = 0.62;
/** The arm hangs in a picture of its own: 180 by 538, from 78, 259 on the drawing. */
const ARM = [180, 538, 78, 259];

const VERTEX = /* glsl */ `attribute vec4 aBone;attribute vec2 aSoft;uniform vec4 uThigh,uShin,uFoot,uHead;uniform vec3 uBody;uniform float uSway,uBreath,uBag;varying vec2 vUv;varying float vY;
  ${TURNED}
  vec2 go(vec4 b,vec2 p){return vec2(b.x*p.x-b.y*p.y,b.y*p.x+b.x*p.y)+b.zw;}
  void main(){vUv=uv;vec2 p=position.xy,q=p;vY=p.y/${HIGH.toFixed(1)};
    vec2 n=vec2(${NECK[0]}.,${NECK[1]}.),h=p-n;h=vec2(uHead.x*h.x-uHead.y*h.y,uHead.y*h.x+uHead.x*h.y)+n;q=mix(q,h,aSoft.x);
    q.x+=uSway*aSoft.y*24.;q.y+=uHead.z*aSoft.x+uHead.w*aSoft.y+uBreath*smoothstep(700.,1080.,p.y)*4.;
    // The bag hangs from the shoulders and lands a moment after every step.
    q.y+=uBag*smoothstep(0.,-90.,p.x)*smoothstep(1090.,900.,p.y)*smoothstep(620.,700.,p.y);
    float up=max(0.,p.y-723.);q.x+=uBody.z*up;q+=uBody.xy;
    vec2 r=aBone.x*q+aBone.y*go(uThigh,p)+aBone.z*go(uShin,p)+aBone.w*go(uFoot,p);
    r=turned(r,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(r/${HIGH.toFixed(1)},0.,1.);}`;

/** Turns a joint and puts it where it belongs: cosine, sine, and the way it has moved. */
const bone = (out: THREE.Vector4, turn: number, from: number[], x: number, y: number) => { const c = Math.cos(turn), s = Math.sin(turn); return out.set(c, s, x - (c * from[0] - s * from[1]), y - (s * from[0] + c * from[1])); };
const wrap = (f: number) => ((f % 1) + 1) % 1;

const RAD = Math.PI / 180;
/** How far the thigh reaches forward and how much the knee bends all through a stride, as measured on people who walk at their ease. */
const REACHES = [[7.35, 0], [15.69, -3.94], [-2.42, -1.38], [-0.05, 0.85], [-0.29, -0.08]], BENDS = [[24.5, 0], [-2.55, -21.62], [-15.28, 5.27], [-1.74, 3.79], [-0.65, 0.4], [-0.3, 0.5]];
const wave = (c: number[][], f: number) => c.reduce((s, [p, q], n) => s + p * Math.cos(2 * Math.PI * n * f) + q * Math.sin(2 * Math.PI * n * f), 0) * RAD;
/** The angle of the foot: the heel lands, the sole is flat, the heel lifts, the toes push, and the foot comes level again in the air. */
const PITCH = [[0, -17], [0.03, -14], [0.1, 0], [0.36, 0], [0.46, 9], [0.54, 28], [0.62, 52], [0.7, 58], [0.78, 38], [0.86, 10], [0.93, -10], [1, -17]], SLOPE = PITCH.map((p, i) => {
  const n = PITCH.length - 1, a = i ? PITCH[i - 1] : [PITCH[n - 1][0] - 1, PITCH[n - 1][1]], b = i < n ? PITCH[i + 1] : [PITCH[1][0] + 1, PITCH[1][1]], u = (p[1] - a[1]) / (p[0] - a[0]), v = (b[1] - p[1]) / (b[0] - p[0]);
  return u * v <= 0 ? 0 : (2 * u * v) / (u + v);
});
const through = (u: number, p: number, v: number, q: number, w: number) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * q + (u3 - u2) * w; };
const pitch = (f: number) => { let i = 0; while (i < PITCH.length - 2 && f > PITCH[i + 1][0]) i++; const w = PITCH[i + 1][0] - PITCH[i][0]; return through((f - PITCH[i][0]) / w, PITCH[i][1], SLOPE[i] * w, PITCH[i + 1][1], SLOPE[i + 1] * w); };
/** The hips: lowest when both feet are down, highest over the standing leg, and each side goes forward with its own leg. */
const hipY = (f: number) => 712.5 - 7 * Math.cos(4 * Math.PI * (f - 0.04)), hipX = (f: number) => HIP[0] + 14 * Math.cos(2 * Math.PI * (f - 0.02));
/** The foot on the ground. It rolls from the heel over the ball to the toes, and never slides. */
const stand = (f: number) => {
  const deg = pitch(f), p = -deg * RAD, w = smooth(12, 48, deg), on = deg < 0 ? HEEL : [mix(BALL[0], TOE[0], w), mix(BALL[1], TOE[1], w)], c = Math.cos(p), s = Math.sin(p), dx = ANKLE[0] - on[0], dy = ANKLE[1] - on[1];
  return [FRONT - ((FRONT + BACK) * f) / DOWN + on[0] - ANKLE[0] + c * dx - s * dy, (deg < 0 ? 0 : on[1] * (1 - w)) + s * dx + c * dy];
};
/** The foot in the air goes where the thigh and the knee of a real walk take it. */
const fly = (f: number) => { const t = wave(REACHES, f), k = t - wave(BENDS, f); return [hipX(f) + THIGH * Math.sin(t) + SHIN * Math.sin(k), hipY(f) - THIGH * Math.cos(t) - SHIN * Math.cos(k)]; };
/** What is left between the two ways where they meet, in place and in speed, so the foot leaves and lands without a jerk. */
const JOIN = (() => { const e = 0.004, L = 1 - DOWN, a = stand(DOWN), a0 = stand(DOWN - e), b = stand(0), b1 = stand(e), p = fly(DOWN), p1 = fly(DOWN + e), q0 = fly(1 - e), q = fly(1); return [0, 1].map((i) => [a[i] - p[i], ((a[i] - a0[i] - p1[i] + p[i]) / e) * L, b[i] - q[i], ((b1[i] - b[i] - q[i] + q0[i]) / e) * L]); })();
/** Where the ankle is during a stride (`f`, 0 to 1), and how the foot is tipped. */
function stride(f: number) {
  if (f < DOWN) { const [x, y] = stand(f); return { x, y, pitch: pitch(f) * RAD }; }
  const u = (f - DOWN) / (1 - DOWN), [x, y] = fly(f), [a, b] = JOIN;
  return { x: x + through(u, a[0], a[1], a[2], a[3]), y: y + 30 * Math.sin(Math.PI * smooth(0, 1, u)) ** 2 + through(u, b[0], b[1], b[2], b[3]), pitch: pitch(f) * RAD };
}
/** Sitting down: how far the hips sink, how far in front of them the feet stand, and how deep in the boat. */
const SEAT = [505, 290, 74];
/** The bigger the pace, the bigger the step. */
const gait = (pace: number) => smooth(0.02, 0.5, pace) * (0.78 + 0.22 * Math.min(1, pace));

type Shared = Record<string, THREE.IUniform>;
/**
 * Sudabeh from the side, walking to where they look. One drawing with joints: the feet hold the ground they step on, the hips
 * ride over the standing leg, the arms swing against the legs, and the head stays level the way a real one does.
 */
export function stroll(body: THREE.Texture, hand: THREE.Texture, fragment: string, light: Shared) {
  const group = new THREE.Group(), trash: { dispose(): void }[] = [], one = () => new THREE.Vector4(1, 0, 0, 0);
  const shape = (left: number, top: number, w: number, h: number, cols: number, rows: number, weigh: (x: number, y: number, ix: number, iy: number) => { bone: number[]; soft?: number[] }) => {
    const geo = new THREE.PlaneGeometry(1, 1, cols, rows), p = geo.getAttribute("position"), uv = geo.getAttribute("uv"), n = p.count, b = new Float32Array(n * 4), soft = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const ix = left + uv.getX(i) * w, iy = top + (1 - uv.getY(i)) * h, at = weigh(ix - MID, SOLE - iy, ix, iy);
      p.setXYZ(i, ix - MID, SOLE - iy, 0); b.set(at.bone, i * 4); soft.set(at.soft ?? [0, 0], i * 2);
    }
    geo.setAttribute("aBone", new THREE.BufferAttribute(b, 4)); geo.setAttribute("aSoft", new THREE.BufferAttribute(soft, 2)); trash.push(geo);
    return geo;
  };
  const lower = (x: number, y: number, all: boolean) => {
    const hem = x < -45 ? 37 : 37 + Math.min(46, (x + 45) * 0.62), foot = 1 - smooth(hem - 12, hem + 10, y), shin = (1 - smooth(300, 486, y)) * (1 - foot), thigh = (all ? 1 : 1 - smooth(610, 820, y)) * (1 - shin - foot);
    return [1 - thigh - shin - foot, thigh, shin, foot];
  };
  const whole = shape(0, 0, W, H, 20, 130, (x, y, ix, iy) => {
    const head = smooth(1106, 1174, y), curl = smooth(95, 235, Math.hypot(ix - 152, iy - 80)) * smooth(1064, 1108, y) * (1 - smooth(168, 206, ix)) * (1 - smooth(100, 128, ix) * smooth(246, 266, iy));
    return { bone: lower(x, y, false), soft: [Math.max(head, curl * 0.9), curl] };
  });
  // The leg behind is the lower half of the same drawing.
  const behind = shape(0, 600, W, H - 600, 14, 84, (x, y) => ({ bone: lower(x, y, true) }));
  { const uv = behind.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * ((H - 600) / H)); }
  const limb = shape(ARM[2], ARM[3], ARM[0], ARM[1], 8, 48, (_, y) => { const low = 1 - smooth(ELBOW[1] - 56, ELBOW[1] + 56, y), up = (1 - smooth(990, 1098, y)) * (1 - low); return { bone: [1 - up - low, up, low, 0] }; });
  const shared = { uHead: { value: one() }, uBody: { value: new THREE.Vector3() }, uSway: { value: 0 }, uBreath: { value: 0 }, uBag: { value: 0 }, uSide: { value: 1 }, uFull: { value: 0 } };
  const add = (geo: THREE.BufferGeometry, map: THREE.Texture, w: number, h: number, dim: number, order: number) => {
    const bones = { uThigh: { value: one() }, uShin: { value: one() }, uFoot: { value: one() } };
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: VERTEX, fragmentShader: fragment, uniforms: { ...light, ...shared, ...bones, uMap: { value: map }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) }, uDim: { value: dim } } });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order; group.add(mesh); trash.push(mat);
    return bones;
  };
  const farArm = add(limb, hand, ARM[0], ARM[1], 0.62, 2.31), farLeg = add(behind, body, W, H, 0.66, 2.32), near = add(whole, body, W, H, 1, 2.33), nearArm = add(limb, hand, ARM[0], ARM[1], 1, 2.34);

  const leg = (u: typeof near, at: number, k: number, hx: number, hy: number, rest: number, sit: number, lift: number, over: number) => {
    const f = wrap(at), s = stride(f), ax = mix(mix(ANKLE[0] + rest, s.x, k), SEAT[1] + rest * 2.4, sit) + over * 190, ay = mix(ANKLE[1], s.y, k) - SEAT[2] * sit + 60 * Math.sin(Math.PI * sit) + lift * 15 + over * 230, x = mix(HIP[0], hipX(f), k) + hx, y = HIP[1] + hy, dx = ax - x, dy = ay - y;
    const far = Math.hypot(dx, dy), d = far > REACH ? REACH + (GIVE - 0.5) * (1 - Math.exp((REACH - far) / GIVE)) : far, to = Math.atan2(dy, dx), bend = Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d)))), t = to + bend;
    const kx = x + Math.cos(t) * THIGH, ky = y + Math.sin(t) * THIGH, low = Math.atan2(ay - ky, ax - kx);
    bone(u.uThigh.value, t - Math.atan2(KNEE[1] - HIP[1], KNEE[0] - HIP[0]), HIP, x, y);
    bone(u.uShin.value, low - Math.atan2(ANKLE[1] - KNEE[1], ANKLE[0] - KNEE[0]), KNEE, kx, ky);
    bone(u.uFoot.value, -s.pitch * k * (1 - sit), ANKLE, kx + Math.cos(low) * SHIN, ky + Math.sin(low) * SHIN);
  };
  let bag = 0, curl = 0;
  return {
    group,
    step(s: { phase: number; pace: number; /** 1 when they sit. */ sit: number; /** A big step over the side of a boat, 0 to 1: one leg, then the other. */ climb: number; /** 1 when the hand is in the pocket, as it is when they stand. */ tuck: number; /** A foot that is lifted to turn. */ near: number; far: number; look: number; nod: number; t: number; dt: number; calm: boolean }) {
      const sit = s.sit, k = gait(s.pace) * (1 - sit), turn = 2 * Math.PI * s.phase, air = s.calm ? 0 : 1, dt = s.dt || 0.016;
      const hy = k * (hipY(s.phase) - HIP[1]) - SEAT[0] * sit, hx = k * 4 * Math.sin(turn * 2 - 0.6) - 30 * Math.sin(Math.PI * sit), lift = -Math.cos(2 * turn - 0.5);
      const step = (from: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, (s.climb - from) / 0.56))) ** 2;
      leg(near, s.phase, k, hx, hy, 0, sit, s.near, step(0.02));
      leg(farLeg, s.phase + 0.5, k, hx, hy, 16, sit, s.far, step(0.42));
      const lean = 0.022 * k + 0.006 * k * Math.sin(turn * 2 + 0.6) + air * Math.sin(s.t * 0.55) * 0.003 + 0.07 * sit + 0.22 * Math.sin(Math.PI * sit);
      shared.uBody.value.set(hx, hy, lean);
      const idle = air * Math.sin(s.t * 0.9) * 0.01;
      for (const [arm, side] of [[nearArm, 1], [farArm, -1]] as const) {
        // An arm goes with the leg on the other side, as far back as forward. It hangs loose: the forearm comes a moment after the
        // upper arm, opens on the way back and bends a little on the way forward.
        const ahead = -side * Math.cos(turn - 0.18), later = -side * Math.cos(turn - 0.75), rest = s.tuck * (1 - sit), a = (k * (0.34 * ahead - 0.03) + idle) * (1 - rest) - 0.6 * rest + sit * (side > 0 ? 0.46 : 0.58), e = (k * (0.05 + 0.15 * later) + 0.02 + idle * 0.6) * (1 - rest) + 0.95 * rest + sit * 0.5;
        const sx = SHOULDER[0] + hx + lean * (SHOULDER[1] - 723) + (side < 0 ? 16 : 0) + k * 11 * ahead, sy = SHOULDER[1] + hy + k * 2.5 * lift, ux = ELBOW[0] - SHOULDER[0], uy = ELBOW[1] - SHOULDER[1], c = Math.cos(a), q = Math.sin(a);
        bone(arm.uThigh.value, a, SHOULDER, sx, sy);
        bone(arm.uShin.value, a + e, ELBOW, sx + c * ux - q * uy, sy + q * ux + c * uy);
      }
      // The neck takes a part of every step, so the eyes stay level; the hair and the bag come after.
      bag = damp(bag, k * lift * 6, 9, dt); curl = damp(curl, k * Math.sin(turn * 2 - 1.2), 9, dt);
      const tip = -lean * 0.7 + Math.sin(turn * 2 + 0.7) * 0.006 * k + air * Math.sin(s.t * 0.6) * 0.012 - s.nod * 0.05 + s.look * 0.03 * air;
      shared.uHead.value.set(Math.cos(tip), Math.sin(tip), k * lift * -2, -curl * 1.5);
      shared.uBag.value = bag;
      shared.uSway.value = air * (curl * 0.26 - k * 0.42 + Math.sin(s.t * 1.1) * 0.2 + Math.sin(s.t * 0.63 + 1) * 0.16);
      shared.uBreath.value = air * (0.5 + 0.5 * Math.sin(s.t * 1.7));
    },
    dispose() { for (const x of trash) x.dispose(); },
  };
}
/** How far one stride (two steps) goes at this pace, as a part of the figure's height. */
export const strideOf = (pace: number) => ((FRONT + BACK) / DOWN / HIGH) * Math.max(0.4, gait(pace));
