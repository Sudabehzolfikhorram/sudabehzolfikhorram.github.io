import * as THREE from "three";
import { mix, smooth } from "./noise";
import { stroll, strideOf } from "./stroll";
import { edges, TURNED } from "./turn";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** The drawing is 520 by 1402. Everything here is measured on it in its own pixels, from the middle of the hips and up from the soles. */
const W = 520, H = 1402, MID = 262, SOLE = 1380, HIGH = 1366;
type Joints = { hip: number[]; knee: number[]; ankle: number[]; rest: number; back: number };
const on = (x: number, y: number) => [x - MID, SOLE - y];
/** The leg on our side, and the one behind it: where they bend and where they stand. */
const NEAR: Joints = { hip: on(215, 690), knee: on(286, 975), ankle: on(304, 1306), rest: 304 - MID, back: 0 };
const FAR: Joints = { hip: on(342, 686), knee: on(309, 981), ankle: on(279, 1290), rest: 186 - MID, back: 12 };
/** A knee never locks. */
const GIVE = 9;
/** The arm on our side bends here, and its waving forearm is this picture (125 by 360, elbow at 42, 318). */
const ELBOW = on(80, 494), ARM = [125, 360, 42, 318];

const VERTEX = /* glsl */ `attribute vec4 aBone;attribute vec4 aSoft;uniform vec4 uThigh,uShin,uFoot,uOther,uHead;uniform vec3 uBody;uniform vec2 uLook;uniform float uSway,uBreath;varying vec2 vUv;varying float vY;
  ${TURNED}
  vec2 go(vec4 b,vec2 p){return vec2(b.x*p.x-b.y*p.y,b.y*p.x+b.x*p.y)+b.zw;}
  void main(){vUv=uv;vec2 p=position.xy,q=p;vY=p.y/${HIGH.toFixed(1)};
    // The body has depth: when they turn a little, what is nearer to us moves further than what is behind it.
    q.x+=uLook.x*aSoft.z;q.y+=uLook.y*aSoft.w;
    // The head tilts on the neck, the hair follows a moment later, the chest breathes.
    vec2 n=vec2(${(285 - MID).toFixed(1)},${(SOLE - 240).toFixed(1)}),h=q-n;h=vec2(uHead.x*h.x-uHead.y*h.y,uHead.y*h.x+uHead.x*h.y)+n;q=mix(q,h,aSoft.x);
    q.x+=uSway*aSoft.y*20.;q.y+=abs(uSway)*aSoft.y*3.+uBreath*smoothstep(760.,1080.,p.y)*4.;
    // The upper body leans from the hips.
    float up=max(0.,p.y-690.);q.x+=uBody.z*up;q+=uBody.xy;
    vec2 r=aBone.x*q+aBone.y*go(uThigh,p)+aBone.z*go(uShin,p)+aBone.w*go(uFoot,p);
    float s=1.-aBone.x-aBone.y-aBone.z-aBone.w;r+=s*go(uOther,p);
    r=turned(r,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(r/${HIGH.toFixed(1)},0.,1.);}`;
const FRAGMENT = /* glsl */ `uniform sampler2D uMap,uBare,uPost;uniform vec2 uTexel;uniform vec3 uKey,uRim,uFloor;uniform vec2 uFrom;uniform float uSide,uDim,uShow,uBlink,uUp,uHold,uFull;varying vec2 vUv;varying float vY,vP;
  // An eye closes the way a lid does: the skin above it comes down over it.
  vec2 lid(vec2 p,vec2 c,vec2 r){vec2 d=p-c;d.y+=d.x*.20;float x=d.x/r.x,k=1.-x*x;if(k<=0.)return p;float top=-r.y*k-1.,low=r.y*.75*k,at=mix(top,low,uBlink),far=top-9.;
    if(d.y>far&&d.y<at)p.y+=mix(far,top,(d.y-far)/(at-far))-d.y;return p;}
  vec4 part(sampler2D m,vec2 p,vec2 at,vec2 size,vec2 dx,vec2 dy){vec2 u=(p-at)/size,k=vec2(520.,1402.)/size*.66;return textureGrad(m,vec2(u.x,1.-u.y),dx*k,dy*k);}
  void main(){vec2 uv=vUv,dx=dFdx(uv),dy=dFdy(uv);vec4 c;
    // The side view is whole before the front view on top of it lets go, so nothing behind them ever shines through.
    float seen=uSide>.5?smoothstep(.40,.46,vP):1.-smoothstep(.44,.56,vP);if(seen<.004)discard;
    if(uFull>.5){vec2 p=vec2(uv.x*520.,(1.-uv.y)*1402.);
      if(uBlink>.01){p=lid(p,vec2(267.5,126.),vec2(14.,6.5));p=lid(p,vec2(319.,115.),vec2(11.5,6.));}
      c=textureGrad(uMap,vec2(p.x/520.,1.-p.y/1402.),dx*.62,dy*.62);
      if(uUp>.003&&p.x>31.&&p.x<261.&&p.y>441.&&p.y<663.){float e=smoothstep(0.,5.,min(min(p.x-31.,261.-p.x),min(p.y-441.,663.-p.y)));c=mix(c,part(uBare,p,vec2(30.,440.),vec2(232.,224.),dx,dy),uUp*e);}
      if(uHold>.003&&p.x>301.&&p.y>263.&&p.y<573.)c=mix(c,part(uPost,p,vec2(300.,262.),vec2(222.,312.),dx,dy),uHold);
    }else c=textureGrad(uMap,uv,dx*.62,dy*.62);
    if(c.a<.004)discard;vec3 col=c.rgb/max(c.a,.001);
    // Every line of the drawing stays crisp, however small it stands on the page.
    if(c.a>.9){vec4 b=textureGrad(uMap,uFull>.5?uv:vUv,dx*2.6,dy*2.6);if(b.a>.9&&uUp<.003&&uBlink<.01)col=clamp(col+(col-b.rgb/b.a)*.55,0.,1.);}
    // The drawing is lit again for the night, gently: the face always stays clear.
    float far=textureLod(uMap,vUv+uFrom*uTexel*46.,5.).a,thin=textureLod(uMap,vUv+uFrom*uTexel*7.,2.).a,back=textureLod(uMap,vUv-uFrom*uTexel*46.,5.).a;
    float lit=smoothstep(.2,1.,back)-smoothstep(.35,1.,far)*.4;
    vec3 dusk=mix(vec3(.62,.70,.92),vec3(.86,.88,.98),smoothstep(.45,.80,vY));
    col*=mix(dusk,uKey,clamp(.5+lit*.75,0.,1.));
    col+=uRim*pow(clamp(1.-thin,0.,1.),1.5)*(.30+.6*dot(col,vec3(.4)))*.9;
    col+=uFloor*exp(-vY*5.5)*(.12+col)*.34;
    gl_FragColor=vec4(col*uDim,1.)*c.a*seen*uShow;}`;

/** Turns a joint and puts it where it belongs: cosine, sine, and the way it has moved. */
const bone = (out: THREE.Vector4, turn: number, from: number[], x: number, y: number) => { const c = Math.cos(turn), s = Math.sin(turn); return out.set(c, s, x - (c * from[0] - s * from[1]), y - (s * from[0] + c * from[1])); };

/**
 * Sudabeh, from their own pictures. They walk in profile, looking where they are going (stroll.ts). When they stop for you they
 * turn towards you, the way a body turns (turn.ts): this drawing breathes, blinks, and takes one hand out of the pocket to wave.
 * `bag` is the backpack, `post` lets them hold a letter.
 */
export async function girl({ bag = true, post = false } = {}) {
  const loader = new THREE.TextureLoader(), load = async (file: string) => { const t = await loader.loadAsync(`${BASE}/world/${file}.webp`); t.premultiplyAlpha = true; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
  const kind = bag ? "bag" : "light", [map, bare, legMap, armMap, sideMap, sideArm, postMap] = await Promise.all([load(`me-${kind}`), load(`bare-${kind}`), load("me-leg"), load("me-arm"), load(`side-${kind}`), load("side-arm"), post ? load("me-post") : null]);
  const root = new THREE.Group(), trash: { dispose(): void }[] = [map, bare, legMap, armMap, sideMap, sideArm, ...(postMap ? [postMap] : [])];
  const light = { uKey: { value: new THREE.Color(1.05, 1.03, 1.03) }, uRim: { value: new THREE.Color(0.75, 0.9, 1.25) }, uFloor: { value: new THREE.Color(0.35, 0.55, 1) }, uFrom: { value: new THREE.Vector2(-0.7, 0.5) }, uShow: { value: 1 } };
  const bones = { uThigh: { value: new THREE.Vector4(1) }, uShin: { value: new THREE.Vector4(1) }, uFoot: { value: new THREE.Vector4(1) } }, other = { uThigh: { value: new THREE.Vector4(1) }, uShin: { value: new THREE.Vector4(1) }, uFoot: { value: new THREE.Vector4(1) } };
  const body = { uOther: { value: other.uThigh.value }, uHead: { value: new THREE.Vector4(1) }, uBody: { value: new THREE.Vector3() }, uLook: { value: new THREE.Vector2() }, uSway: { value: 0 }, uBreath: { value: 0 }, uBlink: { value: 0 }, uUp: { value: 0 }, uHold: { value: 0 }, uBare: { value: bare }, uPost: { value: postMap ?? bare } };
  const arm = { uArm: { value: new THREE.Vector4() }, uLong: { value: 1 } };
  const PAINT = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

  // The figure, up to the waist one body, and below it one leg. A smaller sheet is the leg behind.
  const sheet = (left: number, top: number, w: number, h: number, far: boolean) => {
    const geo = new THREE.PlaneGeometry(1, 1, far ? 10 : 30, far ? 70 : 130), p = geo.getAttribute("position"), uv = geo.getAttribute("uv"), n = p.count, b = new Float32Array(n * 4), soft = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const ix = left + uv.getX(i) * w, iy = top + (1 - uv.getY(i)) * h, x = ix - MID, y = SOLE - iy;
      p.setXYZ(i, x, y, 0);
      const hem = far ? 82 : 52 + (ix - 237) * 0.27, foot = 1 - smooth(hem - 12, hem + 6, y), shin = (1 - smooth(296, 512, y)) * (1 - foot);
      let thigh = (far ? 1 : 1 - smooth(590, 770, y)) * (1 - shin - foot);
      // The hip on the far side goes with the other leg.
      const side = far ? 0 : smooth(-14, 26, ix - (303 + (iy - 712) * 0.24)) * (1 - smooth(560, 730, y)) * smooth(505, 550, y);
      if (side) thigh *= 1 - side;
      b.set([side ? (1 - thigh) * (1 - side) : 1 - thigh - shin - foot, thigh, side ? 0 : shin, side ? 0 : foot], i * 4);
      if (side) b[i * 4] = Math.max(0, 1 - thigh - side);
      const hy = SOLE - 240, head = far ? 0 : smooth(hy - 34, hy + 30, y) * (1 - smooth(120, 150, x)), away = Math.hypot(ix - 262, iy - 76);
      const curl = far ? 0 : smooth(100, 215, away) * smooth(SOLE - 300, SOLE - 262, y) * smooth(50, 105, Math.abs(ix - 288)) * (1 - smooth(392, 404, ix));
      // How far each point stands out towards us: a round head, a round chest.
      const round = (cx: number, r: number) => Math.sqrt(Math.max(0, 1 - ((ix - cx) / r) ** 2)), face = head * (round(282, 150) * 1.5 - 0.6), chest = (1 - head) * smooth(560, 800, y) * (round(262, 250) - 0.45);
      soft.set([Math.max(head, curl * 0.9), curl, face + chest * 0.7, head * round(282, 150)], i * 4);
    }
    geo.setAttribute("aBone", new THREE.BufferAttribute(b, 4)); geo.setAttribute("aSoft", new THREE.BufferAttribute(soft, 4));
    trash.push(geo);
    return geo;
  };
  const whole = sheet(0, 0, W, H, false), behind = sheet(213, 636, 214, 746, true), hand = new THREE.PlaneGeometry(ARM[0], ARM[1]).translate(ARM[0] / 2 - ARM[2], ARM[3] - ARM[1] / 2, 0);
  trash.push(hand);
  const own = { uTurned: { value: new THREE.Vector3(0, 1, 0) }, ...edges(kind), uSide: { value: 0 } }, mat = (map: THREE.Texture, w: number, h: number, more: object, vertexShader = VERTEX) => { const m = new THREE.ShaderMaterial({ ...PAINT, vertexShader, fragmentShader: FRAGMENT, uniforms: { ...light, ...body, ...own, uMap: { value: map }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) }, uDim: { value: 1 }, uFull: { value: 0 }, ...more } }); trash.push(m); return m; };
  const front = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, order: number) => { const x = new THREE.Mesh(geo, m); x.frustumCulled = false; x.renderOrder = order; front.add(x); return x; };
  add(behind, mat(legMap, 214, 746, { ...other, uDim: { value: 0.7 } }), 2.4);
  add(whole, mat(map, W, H, { ...bones, uFull: { value: 1 } }), 2.41);
  const wave = add(hand, mat(armMap, ARM[0], ARM[1], arm, `uniform vec4 uArm;uniform vec3 uBody;uniform float uLong;varying vec2 vUv;varying float vY,vP;void main(){vUv=uv;vY=.75;vP=0.;vec2 p=position.xy*vec2(1.,uLong)*.94;p=vec2(uArm.x*p.x-uArm.y*p.y,uArm.y*p.x+uArm.x*p.y)+uArm.zw;p.x+=uBody.z*max(0.,p.y-690.);p+=uBody.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(p/${HIGH.toFixed(1)},0.,1.);}`), 2.42);
  const walks = stroll(sideMap, sideArm, FRAGMENT, { ...light, uTurned: own.uTurned, uFront: own.uFront, uFlank: own.uFlank });
  trash.push(walks); root.add(front, walks.group);

  let next = 2.4, shut = -1;
  const leg = (u: typeof bones, j: Joints, lift: number, hx: number, hy: number) => {
    const T = Math.hypot(j.hip[0] - j.knee[0], j.hip[1] - j.knee[1]), S = Math.hypot(j.knee[0] - j.ankle[0], j.knee[1] - j.ankle[1]), REACH = T + S - GIVE;
    const x = j.hip[0] + hx, y = j.hip[1] + hy, dx = j.rest - x, dy = j.ankle[1] + j.back + lift * 34 - y, far = Math.hypot(dx, dy), d = far > REACH ? REACH + (GIVE - 0.5) * (1 - Math.exp((REACH - far) / GIVE)) : far, to = Math.atan2(dy, dx), bend = Math.acos(Math.max(-1, Math.min(1, (T * T + d * d - S * S) / (2 * T * d)))), t = to + bend;
    const kx = x + Math.cos(t) * T, ky = y + Math.sin(t) * T, low = Math.atan2(j.ankle[1] + j.back + lift * 34 - ky, j.rest - kx);
    bone(u.uThigh.value, t - Math.atan2(j.knee[1] - j.hip[1], j.knee[0] - j.hip[0]), j.hip, x, y);
    bone(u.uShin.value, low - Math.atan2(j.ankle[1] - j.knee[1], j.ankle[0] - j.knee[0]), j.knee, kx, ky);
    bone(u.uFoot.value, -lift * 0.16, j.ankle, kx + Math.cos(low) * S, ky + Math.sin(low) * S);
  };
  return {
    root, light,
    /** How far one stride (two steps) goes at this pace, as a part of the figure's height. */
    stride: strideOf,
    /**
     * `phase` counts strides. `face` is where they are turned: 1 to the right, 0 to us, -1 to the left, and everything between.
     * `spin` is how fast they are turning. `wave` raises the hand, `hold` gives them the letter, and `look` is where their
     * attention goes, -1 to 1.
     */
    step(s: { phase: number; pace: number; face: number; spin: number; wave: number; hold: number; /** How far down they are, 0 to 1. */ low?: number; /** 1 when they sit, seen from the side. */ sit?: number; /** A big step over something, 0 to 1. */ climb?: number; nod: number; look: THREE.Vector2; t: number; dt: number; calm: boolean }) {
      const air = s.calm ? 0 : 1, low = s.low ?? 0, p = Math.min(1, Math.abs(s.face)), way = s.face < 0 ? -1 : 1, going = Math.min(1, Math.abs(s.spin) / 1.2);
      // The eyes go first, then the shoulders, and the feet come after them, one small step each.
      // While they walk, the shoulders turn a little against the hips.
      const k = s.calm ? 0 : s.pace * smooth(0.9, 1, p) * (1 - (s.sit ?? 0)), swing = Math.sin(2 * Math.PI * s.phase);
      own.uTurned.value.set(p - k * (0.05 + 0.03 * swing), way, Math.max(-0.5, Math.min(0.5, s.spin * way * 0.2)) - k * 0.1 * swing);
      const foot = (from: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, (p - from) / 0.55))) ** 2 * going, one = foot(0.02), two = foot(0.45);
      if (p < 0.7) {
        const hy = -low * 215 - (one + two) * 7, hx = air * Math.sin(s.t * 0.7) * 2 + (one - two) * 9 * way;
        leg(bones, NEAR, way > 0 ? one : two, hx, hy);
        leg(other, FAR, way > 0 ? two : one, hx, hy);
        body.uBody.value.set(hx, hy, air * Math.sin(s.t * 0.55) * 0.004 + low * 0.16);
        body.uLook.value.set(s.look.x * 9 * air, s.look.y * 5 * air);
        const tip = low * 0.16 + air * Math.sin(s.t * 0.6) * 0.012 + s.nod * 0.055 - s.wave * 0.035;
        body.uHead.value.set(Math.cos(tip), Math.sin(tip), 0, 0);
        // The hair swings out when they turn, and settles.
        body.uSway.value = air * (Math.sin(s.t * 1.1) * 0.18 + Math.sin(s.t * 0.63 + 1) * 0.14 - Math.max(-1.4, Math.min(1.4, s.spin * 0.7))); body.uBreath.value = air * (0.5 + 0.5 * Math.sin(s.t * 1.7));
        // Blinking, now and then, and sometimes twice.
        if (air && s.t > next) { shut = s.t; next = s.t + (Math.random() < 0.18 ? 0.34 : 2.4 + Math.random() * 3.4); }
        const b = (s.t - shut) / 0.19;
        body.uBlink.value = shut < 0 || b > 1 ? 0 : b < 0.4 ? smooth(0, 0.4, b) : 1 - smooth(0.5, 1, b);
        body.uHold.value = postMap ? s.hold : 0;
        body.uUp.value = smooth(0.02, 0.14, s.wave);
        // Out of the pocket, across, and up; then it waves from the elbow.
        const up = smooth(0.06, 1, s.wave), a = mix(-2.35, s.calm ? 0.06 : 0.06 + Math.sin(s.t * 7) * 0.17 * smooth(0.75, 1, s.wave), up);
        arm.uArm.value.set(Math.cos(a), Math.sin(a), ELBOW[0], ELBOW[1]);
        arm.uLong.value = 1 - 0.3 * Math.sin(Math.PI * up);
      }
      front.visible = p < 0.95; wave.visible = s.wave > 0.05; walks.group.visible = p > 0.08;
      if (walks.group.visible) walks.step({ phase: s.phase, pace: s.pace * smooth(0.5, 0.95, p), sit: s.sit ?? 0, climb: s.climb ?? 0, tuck: 1 - smooth(0.55, 1, p), near: way > 0 ? one : two, far: way > 0 ? two : one, look: s.look.y, nod: s.nod, t: s.t, dt: s.dt, calm: s.calm });
    },
    dispose() { for (const x of trash) x.dispose(); },
  };
}
