import * as THREE from "three";
import type { SceneOptions, WorldApi } from "./api";
import { blackHole, EDGE } from "./hole";
import { damp, mix, smooth } from "./noise";
import { person } from "./person";
import { ALL, END, STOP } from "./scenes";
import { studio } from "./studio";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "", TALL = 1.14;
/** The real screens that stand beside the road, and their shape. */
const SCREENS = [["kudos", 1800 / 1266], ["tamdid", 1880 / 1320], ["advisor", 1440 / 900]] as const;
/** How far round the road one screen of scrolling goes, and where a project stands when you have reached it. */
const STEP = 0.62, SIDE = 0.385, FAR = EDGE - 0.1;
/** On a phone the screens are smaller and closer, so both of them fit: the person, and what they are showing you. */
const SMALL = 0.7, CLOSE = 0.945;
/** On a phone the hole is smaller and further away, so you see all of it: a dark disc, and somebody who walks around it. */
const HOLE = 0.4;

/**
 * Home: Sudabeh walks around a black hole. It is everything nobody knows yet about a product. Scrolling walks them on. When all
 * the projects are shown the hole goes dark and the page belongs to them; then come three of them, each with its real screen.
 */
export async function createRoad(canvas: HTMLCanvasElement, opt: SceneOptions): Promise<WorldApi> {
  const st = studio(canvas, opt), { land, renderer, calm, mouse } = st, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, 0.1, 60);
  const [hole, me] = await Promise.all([blackHole(land.oil), person(calm, cam, TALL), land.ready, st.warm()]);
  me.me.root.position.set(0, 0, EDGE + 0.2);
  scene.add(hole.root, me.me.root);
  const plane = new THREE.PlaneGeometry(1, 1, 24, 1), screens = SCREENS.map(([name, shape]) => {
    const u = { uMap: { value: null as THREE.Texture | null }, uA: { value: 0 }, uT: { value: 0 }, uUp: { value: 1 } }, make = (up: number) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...u, uUp: { value: up } },
      // A sheet of glass, very slightly bent towards you.
      vertexShader: "varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z+=p.x*p.x*.10;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
      fragmentShader: /* glsl */ `varying vec2 vUv;uniform sampler2D uMap;uniform float uA,uT,uUp;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        void main(){vec4 c=texture2D(uMap,vUv);
          // It is drawn from left to right, with stardust only on the edge: wherever the scrolling stops, the part you see is whole.
          float g=n(vUv*vec2(26.,17.))*.6+n(vUv*vec2(90.,60.))*.4,e=uA*1.42-vUv.x-g*.2,on=smoothstep(0.,.2,e),edge=on*(1.-smoothstep(.04,.24,e));
          vec3 col=c.rgb*mix(.90,1.,smoothstep(0.,.5,vUv.y));col+=vec3(1.,.84,.46)*edge*(.4+.9*step(.72,g));
          float a=c.a*on;
          if(uUp<.5){float d=vUv.y;a*=.12*pow(1.-min(1.,d*3.4),2.);}
          gl_FragColor=vec4(col*a,a);}`,
    });
    const group = new THREE.Group(), up = new THREE.Mesh(plane, make(1)), down = new THREE.Mesh(plane, make(0)), high = 1.95 / shape;
    up.scale.set(1.95, high, 1); up.position.y = high / 2 + 0.16;
    down.scale.set(1.95, -high, 1); down.position.y = -high / 2 - 0.12;
    up.renderOrder = 1.6; down.renderOrder = 1.5;
    group.add(up, down);
    group.visible = false;
    scene.add(group);
    return { name, group, u, up, down };
  });
  await st.warm(scene, cam);
  // They are not needed for the first picture, so they come after it.
  const bring = () => Promise.all(screens.map(async (s) => { const t = await new THREE.TextureLoader().loadAsync(`${BASE}/world/${s.name}.webp`); t.premultiplyAlpha = false; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter; renderer.initTexture(t); s.u.uMap.value = t; })).catch(() => {});

  let aim = 0, at = 0, glide = 0, drift = 0, shown = calm ? 1 : 0, pan = 0, talk = 0, talking = false, gap = 7, vw = 1, vh = 1, tall = false, wide = 1, k = 1, lazy = false, hello = false, spot: Parameters<NonNullable<WorldApi["onSpot"]>>[0] | null = null, busy = false;
  const look = new THREE.Vector3();
  st.start((w, h, shape) => {
    vw = w; vh = h; wide = shape; tall = wide < 1.05; k = tall ? HOLE : 1;
    hole.scale(k);
    me.me.root.position.z = (EDGE + 0.2) * k;
    cam.aspect = wide;
    land.heart.set(wide * 0.36, 0.5, 1.34);
    land.side(tall ? 0 : -1);
  }, (dt, t) => {
    if (!lazy) { lazy = true; setTimeout(bring, 300); }
    const before = at;
    // A soft spring, so each turn of the wheel flows into the next instead of a push and a stop.
    if (calm) at = aim; else { const q = 4.4, d = at - aim, e = Math.exp(-q * dt), j = (glide + q * d) * dt; at = aim + (d + j) * e; glide = (glide - q * j) * e; if (Math.abs(at - aim) < 0.0003 && Math.abs(glide) < 0.002) { at = aim; glide = 0; } }
    // Nobody scrolls yet: they walk by themselves, slowly, and now and then they notice you.
    const free = (1 - smooth(0.15, 0.5, at)) * (calm || me.busy || talking ? 0 : 1), stroll = 0.34 * free * dt;
    drift += stroll / EDGE;
    gap -= dt * free;
    if (gap < 0) { gap = 26; me.greet("Hi! I’m Nabat.", 4.6); }
    const last = smooth(END - 0.35, END - 0.05, at);
    if (last > 0.95 && !hello) { hello = true; me.greet("Write to us!", 6); } else if (last < 0.2) hello = false;
    const angle = (drift + at * STEP) / k;
    shown = damp(shown, 1, 2.2, dt);
    // While all the projects are out, only the night stays behind them.
    const away = smooth(0.22, 0.74, at) * (1 - smooth(ALL + 0.42, ALL + 0.95, at));
    hole.root.visible = me.me.root.visible = away < 0.995;
    hole.step(angle, calm ? 20 : t, calm ? 1 : 0.55 + 0.45 * shown, renderer.getPixelRatio());
    for (const u of [hole.road.uniforms.uShow, hole.shade.uniforms.uShow]) u.value *= 1 - away;
    me.me.light.uShow.value = 1 - smooth(0, 0.8, away);
    me.step(dt, t, (at - before) * STEP * EDGE + stroll, { mouse });
    // Nobody can be greeted while the cards are in front.
    if (spot && busy !== away > 0.2) { busy = !busy; if (busy) { me.onSpot(null); spot(0, 0, 0); } else me.onSpot(spot); }
    let near = 0;
    screens.forEach((s, i) => {
      const d = at - STOP[i], a = 1 - smooth(0.24, 0.56, Math.abs(d)), turn = tall ? -d * STEP * 0.8 : SIDE - d * STEP * 0.8;
      s.group.scale.setScalar(tall ? SMALL : 1);
      s.group.visible = a > 0.004 && Boolean(s.u.uMap.value);
      near = Math.max(near, a);
      s.up.material.uniforms.uA.value = s.down.material.uniforms.uA.value = a * (1 - talk * 0.9);
      s.up.material.uniforms.uMap.value = s.down.material.uniforms.uMap.value = s.u.uMap.value;
      const r = FAR + 0.12;
      const lift = calm ? 0 : Math.sin(t * 0.8 + i) * 0.012;
      if (tall) s.group.position.set(CLOSE - d * 2.1, lift, EDGE * k - 0.1); else s.group.position.set(Math.sin(turn) * r, lift, Math.cos(turn) * r);
      s.group.rotation.y = -0.17 + mouse.x * 0.05 - d * 0.5;
    });
    talk = damp(talk, talking ? 1 : 0, 4, dt);
    pan = damp(pan, near * (1 - talk), calm ? 60 : 4, dt);
    const right = tall ? mix(0, -0.31, pan) : mix(0.19, 0.0, pan), down = tall ? mix(0.23, 0.26, pan) : mix(0.1, 0.13, pan) + away * 0.12;
    cam.setViewOffset(vw, vh, -vw * right, -vh * down, vw, vh);
    const rim = EDGE * k, back = 2.25 / (0.296 * wide);
    if (tall) cam.position.set(mouse.x * 0.3 * (1 - pan), mix(back * 0.3, 1.07, pan), mix(back, rim + 7.4, pan));
    else cam.position.set(-0.7 + mouse.x * 0.3 + pan * 0.7, 1.62 + mouse.y * 0.14 - pan * 0.55, EDGE + 5.4);
    cam.up.set(tall ? 0 : 0.05 * (1 - pan), 1, 0);
    cam.lookAt(tall ? look.set(0.05 * pan, 0.64 * pan, (rim - 1.2) * pan) : look.set(0.05, 0.62 + pan * 0.02, EDGE - 1.2));
    cam.updateMatrixWorld();
    renderer.render(scene, cam);
  });
  return {
    setScroll(v) { aim = v; },
    setTalk(v) { talking = v !== "off"; },
    greet() { me.greet(); },
    onSpot(fn) { spot = fn; busy = false; me.onSpot(fn); },
    dispose() { for (const s of screens) { s.up.material.dispose(); s.down.material.dispose(); s.u.uMap.value?.dispose(); } plane.dispose(); hole.dispose(); me.me.dispose(); st.dispose(); },
  };
}
