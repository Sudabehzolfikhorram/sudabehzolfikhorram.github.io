import * as THREE from "three";
import { night, stardust, starfield } from "./sky";

/**
 * The sky every page stands in: the real Milky Way, painted in parts, with stardust running along it and nearer stars in
 * front. The pointer leans the whole of it a little, and leaves wet paint where it goes, so it is a place and not wallpaper.
 */
export function landscape(calm: boolean) {
  const root = new THREE.Scene(), far = new THREE.Scene(), cam = new THREE.Camera(), uAspect = { value: 1 }, uHush = { value: 0 }, uT = { value: 0 }, uMouse = { value: new THREE.Vector2() }, uPx = { value: 1 }, uUnit = { value: 0.002 };
  const uHeart = { value: new THREE.Vector3(0, 0, 1.3) }, uLens = { value: new THREE.Vector3() }, uHand = { value: new THREE.Vector3() }, uRush = { value: new THREE.Vector2() }, uSide = { value: 0 };
  const sky = night(), shared = { uT, uMouse, uAspect, uHush, uPx }, quad = new THREE.PlaneGeometry(2, 2), still = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false });
  const wall = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uHeart, uLens, uHand, uSide, ...shared, ...sky.uniforms },
    vertexShader: "varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: /* glsl */ `varying vec2 vP;uniform vec3 uHeart,uLens,uHand;uniform float uAspect,uHush,uT,uSide;uniform vec2 uMouse;
      float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+1.),f.x),f.y);}
      ${sky.glsl}
      void main(){vec2 p=vP*vec2(uAspect,1.);gl_FragColor=vec4(night(p)+(n(gl_FragCoord.xy)-.5)/255.,1.);}`,
  }), front = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { uSky: { value: still.texture }, ...shared },
    vertexShader: "varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
    fragmentShader: /* glsl */ `varying vec2 vP;uniform sampler2D uSky;uniform float uAspect,uHush,uT;
      ${sky.star}
      void main(){vec3 c=texture2D(uSky,vP*.5+.5).rgb+vec3(1.,.95,.84)*falling(vP*vec2(uAspect,1.))*(1.-.3*uHush);
        gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.,1.);}`,
  }), back = new THREE.Mesh(quad, wall), pane = new THREE.Mesh(quad, front);
  back.frustumCulled = pane.frustumCulled = false;
  pane.renderOrder = -10;
  far.add(back);
  const stars = starfield(shared), dust = stardust({ ...shared, uHeart, uLens, uRush, uUnit, uSide });
  root.add(pane, stars.points, dust.mesh);
  const lean = new THREE.Vector2(), hand = new THREE.Vector2(9, 9);
  let then = 0, wet = 0, turn = 0;
  const onMove = (e: PointerEvent) => {
    lean.set(-(e.clientX / innerWidth) * 2 + 1, (e.clientY / innerHeight) * 2 - 1);
    if (hand.x === 9) uHand.value.set(-lean.x * uAspect.value, -lean.y, 0);
    hand.set(-lean.x * uAspect.value, -lean.y);
    wet = Math.min(1, wet + Math.hypot(e.movementX, e.movementY) / 260);
  };
  if (!calm) window.addEventListener("pointermove", onMove, { passive: true });

  return {
    ready: sky.ready,
    /** The painted sky, for other things made of the same paint. */
    oil: sky.uniforms.uPaint.value,
    uniforms: wall.uniforms,
    /** Where the brightest part of the Milky Way is (half a page high is 1), and how large the sky is drawn. */
    heart: uHeart.value,
    /** Flying: how far the stardust has come towards you, and how long its lines are. */
    rush: uRush.value,
    /** Which side words are on (-1 left, 1 right), so the sky is calm there. */
    side(v: number) { uSide.value = -v; },
    /** The sky is drawn `small` and stretched: it is soft, so nobody can tell. The stars in front of it are drawn at full size. */
    size(aspect: number, dpr: number, small = 0.72) { uAspect.value = aspect; uPx.value = dpr; uUnit.value = 1.9 / innerHeight; still.setSize(Math.round(innerHeight * aspect * small), Math.round(innerHeight * small)); turn = 0; },
    /** Lets the graphics card prepare everything in the background, so the first picture does not freeze the page. */
    warm(renderer: THREE.WebGLRenderer) {
      renderer.setRenderTarget(still);
      const one = renderer.compileAsync(far, cam);
      renderer.setRenderTarget(null);
      return Promise.all([one, renderer.compileAsync(root, cam)]);
    },
    draw(renderer: THREE.WebGLRenderer, clock: number) {
      const dt = Math.min(0.05, Math.max(0, clock - then));
      uT.value = calm ? 20 : clock;
      uMouse.value.lerp(lean, 1 - Math.exp(-2.4 * dt));
      const h = uHand.value, k = 1 - Math.exp(-4.5 * dt);
      h.x += (hand.x - h.x) * k; h.y += (hand.y - h.y) * k;
      wet *= Math.exp(-0.55 * dt);
      h.z += (wet * 0.95 - h.z) * k;
      then = clock;
      // The far sky moves so slowly that every second frame is enough.
      if (turn++ % 2 === 0) { renderer.setRenderTarget(still); renderer.render(far, cam); renderer.setRenderTarget(null); }
      renderer.render(root, cam);
    },
    dispose() { window.removeEventListener("pointermove", onMove); sky.dispose(); stars.dispose(); dust.dispose(); quad.dispose(); wall.dispose(); front.dispose(); still.dispose(); },
  };
}
