import * as THREE from "three";
import { damp, smooth } from "./noise";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** One place on the road, in pixels from the top left of the whole section, and how big the star there is. */
export type Place = { x: number; y: number; r: number };
/** How grown up each star is, 0 dust to 4 shining. After today comes a whole galaxy. */
const AGES = [0, 1, 2, 3, 4, 1.62];
/** The road after today: across and down its own window, and how big the star there is (0 for only a bend). It goes straight on to the galaxy. */
const AHEAD = [[0.2, 0.1, 0], [0.3, 0.52, 0.46]] as const;

/**
 * The birth of a star, told down a winding road of dust: loose dust, a cloud that starts to turn, a first light, a burning
 * ball, and a star that shines. After that the road goes straight on, to a whole galaxy
 * of them. Scrolling carries you along the road and lights it as you go. The picture is only as big as
 * the window and moves over the section, so a long road costs no more than a short one.
 */
export function createBirth(canvas: HTMLCanvasElement, calm: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  renderer.setClearColor(0, 0);
  const paint = new THREE.TextureLoader().load(`${BASE}/world/swirl.webp`);
  paint.wrapS = paint.wrapT = THREE.MirroredRepeatWrapping;
  const over = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
  const quad = new THREE.PlaneGeometry(2, 2);
  const stars = AGES.map((age, i) => {
    const mat = new THREE.ShaderMaterial({
      ...over,
      uniforms: { uMap: { value: paint }, uT: { value: 0 }, uAge: { value: age }, uCool: { value: i > 4 ? 1 : 0 }, uOn: { value: 0 }, uMark: { value: 0 } },
      vertexShader: "varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: /* glsl */ `varying vec2 vP;uniform sampler2D uMap;uniform float uT,uAge,uOn,uMark,uCool;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
        vec3 gold(float x){return mix(mix(vec3(.55,.33,.07),vec3(1.,.76,.30),smoothstep(0.,.55,x)),vec3(1.,.97,.84),smoothstep(.5,1.,x));}
        void main(){float s=uAge,r=length(vP),a=atan(vP.y,vP.x),edge=1.-smoothstep(.55,.98,r);
          vec3 col=vec3(0.);float solid=0.;
          // The cloud: at first it only drifts, then it turns, winds itself up and gets smaller.
          float turn=smoothstep(.2,1.4,s),tight=mix(2.2,6.5,smoothstep(.4,3.4,s)),cloud=1.-smoothstep(2.6,3.9,s);
          float w=a+turn*(3.2*log(r+.06)-uT*.22);vec2 q=mix(vP,vec2(cos(w),sin(w))*r,turn);
          float f=fbm(q*3.4+vec2(uT*.03,0.)),g=fbm(q*7.+f*2.2+9.);
          float arms=mix(1.,.45+.55*cos(w*2.),turn*.8);
          float d=smoothstep(.36,.86,f*.7+g*.5)*exp(-r*r*tight)*arms*cloud;
          col+=d*mix(vec3(.22,.42,.95),vec3(.72,.86,1.),g)*mix(.9,1.9,turn);
          // The heart of it: a spark, then a light.
          float lit=smoothstep(.7,2.7,s);
          col+=mix(vec3(.62,.80,1.),vec3(1.,.84,.48),smoothstep(1.2,2.2,s))*(exp(-r*mix(26.,9.,lit))*lit*1.7+exp(-r*mix(14.,3.8,lit))*lit*.42);
          // What is left of the cloud lies round it as a flat ring.
          float disc=smoothstep(1.2,2.,s)*(1.-smoothstep(2.9,3.8,s));vec2 e=mat2(.94,.34,-.34,.94)*vP;e.y*=4.6;float er=length(e);
          col+=disc*exp(-abs(er-.44)*7.)*(.35+.9*fbm(vec2(atan(e.y,e.x)*2.4-uT*.25,er*13.)))*mix(vec3(1.,.72,.32),vec3(.45,.66,1.),smoothstep(.25,.75,er));
          // The ball itself, covered in brush strokes of light that keep moving.
          float R=.30*smoothstep(1.9,4.,s);
          if(R>.02){float k=r/R,in_=1.-smoothstep(.97,1.03,k);vec3 N=vec3(vP/R,sqrt(max(0.,1.-k*k)));
            vec2 uv=vP/R/(.6+.5*N.z)*.21+vec2(.5+uT*.006,.42);uv+=.012*vec2(sin(uv.y*26.+uT*.5),cos(uv.x*24.-uT*.4));
            vec3 m=texture2D(uMap,uv).rgb;float l=smoothstep(.12,.82,dot(m,vec3(.35,.45,.2)));
            vec3 ball=gold(l*.78+.24*N.z)*(.62+.5*N.z)+vec3(1.,.82,.45)*pow(1.-N.z,3.)*.5;
            col=mix(col,ball,in_);solid=in_;
            float o=max(0.,k-1.),shine=smoothstep(3.1,4.,s);
            float ray=.55+.9*pow(fbm(vec2(a*3.2+sin(uT*.1),uT*.07+k*.25)),1.6);
            vec3 air=vec3(1.,.80,.42)*(exp(-o*3.2)*.85+exp(-o*1.15)*.42*ray*mix(.5,1.25,shine));
            // Four long needles of light, only once it really shines.
            vec2 c=abs(vP);air+=shine*vec3(1.,.93,.74)*(exp(-c.y*95.)*exp(-c.x*3.1)+exp(-c.x*95.)*exp(-c.y*3.1))*.95*(.9+.1*sin(uT*1.7));
            col+=air*(1.-in_);}
          // The ones that are still to come burn whiter and stronger.
          col=mix(col,vec3(dot(col,vec3(.4,.4,.2)))*vec3(.92,1.02,1.22)*1.25,uCool*.8);
          col*=uOn*(.92+.3*uMark);
          float al=max(solid*uOn,clamp(max(col.r,max(col.g,col.b)),0.,1.)*.75);
          gl_FragColor=vec4(col*mix(edge,1.,solid),al*mix(edge,1.,solid));}`,
    }), mesh = new THREE.Mesh(quad, mat);
    mesh.renderOrder = 1;
    scene.add(mesh);
    return { mesh, mat, on: 0, mark: 0 };
  });

  const LEGS = 7, far = Array.from({ length: LEGS + 3 }, () => 1), COUNT = 6400, along = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i++) { along[i * 3] = Math.random(); along[i * 3 + 1] = (Math.random() + Math.random() + Math.random()) / 1.5 - 1; along[i * 3 + 2] = Math.random(); rnd[i * 2] = Math.random(); rnd[i * 2 + 1] = Math.random(); }
  const grains = new THREE.BufferGeometry(), way = Array.from({ length: LEGS + 3 }, () => new THREE.Vector2());
  grains.setAttribute("position", new THREE.BufferAttribute(along, 3));
  grains.setAttribute("aR", new THREE.BufferAttribute(rnd, 2));
  const flow = new THREE.ShaderMaterial({
    ...over,
    uniforms: { uT: { value: 0 }, uReach: { value: 0 }, uWay: { value: way }, uPx: { value: 1 }, uWide: { value: 60 }, uFar: { value: far } },
    vertexShader: /* glsl */ `attribute vec2 aR;uniform float uT,uReach,uPx,uWide;uniform vec2 uWay[${LEGS + 3}];uniform float uFar[${LEGS + 3}];varying vec3 vC;varying float vA;
      vec2 bend(vec2 a,vec2 b,vec2 c,vec2 d,float u){return .5*(2.*b+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);}
      vec2 road(float t){float k=clamp(t,0.,.9999)*${LEGS}.;int i=int(k);return bend(uWay[i],uWay[i+1],uWay[i+2],uWay[i+3],k-float(i));}
      void main(){float t=fract(position.x+uT*(.002+.004*aR.x));vec2 p=road(t),q=normalize(road(min(.9998,t+.002))-road(t-.002));
        // Loose at the start, a thin stream of gold at the end.
        float leg=t*${LEGS}.;int g=int(min(leg,${LEGS - 1}.));float big=mix(uFar[g+1],uFar[g+2],leg-float(g)),after=smoothstep(5.,6.4,leg);
        float wide=big*uWide;p+=vec2(-q.y,q.x)*(position.y*wide+sin(t*88.+aR.y*6.3+uT*.3)*wide*.14);
        vC=mix(mix(vec3(.46,.66,1.),vec3(.86,.93,1.),aR.y),vec3(1.,.84,.46),smoothstep(1.9,4.3,leg+aR.x));vC=mix(vC,mix(vec3(1.,.93,.72),vec3(.80,.92,1.),step(.6,aR.y)),after);
        // Ahead of you the road is only a hint.
        float been=smoothstep(uReach+60.,uReach-140.,p.y)*1.35;
        vA=smoothstep(0.,.022,t)*smoothstep(1.,.985,t)*mix(.16,1.+after*1.1,been)*(.25+.75*aR.y)*(.7+.3*sin(uT*(1.+aR.x*2.)+aR.y*40.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,-p.y,0.,1.);gl_PointSize=uPx*mix(1.7,5.4,aR.x*aR.x*aR.x)*mix(1.,.62+.6*min(1.,big*3.),after);}`,
    fragmentShader: "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.,k=smoothstep(1.,.1,d)*vA;gl_FragColor=vec4(vC*k,k*.8);}",
  }), dust = new THREE.Points(grains, flow);
  dust.frustumCulled = false;
  scene.add(dust);

  let raf = 0, last = 0, clock = 3, top = 0, w = 1, h = 1, reach = calm ? 1e5 : -400, seen = false, last_ = 1e9, places: Place[] = [];
  const size = (seen_: Place[], start: { x: number; y: number }, box: { x: number; y: number; w: number; h: number }, wide: number, high: number) => {
    const px = Math.min(1.25, devicePixelRatio);
    // The rest of the road, straight on to the galaxy.
    const ahead = AHEAD.map(([x, y, r]) => ({ x: box.x + x * box.w, y: box.y + y * box.h, r: r * Math.min(box.h, box.w * 0.62) }));
    last_ = box.y; places = [...seen_, ...ahead.filter((_, i) => AHEAD[i][2] > 0)]; w = wide; h = high;
    renderer.setPixelRatio(px); renderer.setSize(w, h, false);
    flow.uniforms.uPx.value = px; flow.uniforms.uWide.value = Math.min(90, w * 0.06);
    const pts = [start, ...seen_, ...ahead], end = pts[pts.length - 1];
    way[0].set(start.x, start.y - 200); pts.forEach((p, i) => way[i + 1].set(p.x, p.y)); way[LEGS + 2].set(end.x + 6, end.y - 6);
    [1, 1, 0.82, 0.56, 0.3, 0.13, 0.2, 0.42, 0.5, 0.3].forEach((v, i) => { far[i] = v; });
    stars.forEach((s, i) => { s.mesh.position.set(places[i].x, -places[i].y, 0); s.mesh.scale.setScalar(places[i].r); });
    if (calm) draw(0);
  };
  const draw = (dt: number) => {
    clock += dt;
    // The road is lit down to a little below the middle of the window.
    if (!calm) reach = damp(reach, top + h * (0.62 + 0.4 * smooth(last_ - h * 0.45, last_, top)), 5, dt);
    cam.left = 0; cam.right = w; cam.top = -top; cam.bottom = -top - h; cam.updateProjectionMatrix();
    flow.uniforms.uT.value = clock; flow.uniforms.uReach.value = reach;
    stars.forEach((s, i) => {
      const p = places[i];
      if (!p) return;
      s.on = calm ? 1 : smooth(p.y - h * 0.24, p.y + h * 0.06, reach);
      s.mesh.visible = s.on > 0.002 && p.y + p.r > top && p.y - p.r < top + h;
      s.mark = 1 - smooth(h * 0.2, h * 0.6, Math.abs(p.y - top - h / 2));
      // Each one grows out of the one before it.
      s.mat.uniforms.uT.value = clock; s.mat.uniforms.uOn.value = s.on; s.mat.uniforms.uMark.value = s.mark; s.mat.uniforms.uAge.value = Math.max(0, AGES[i] - (1 - s.on) * 0.9);
    });
    renderer.render(scene, cam);
  };
  const tick = (ms: number) => { raf = requestAnimationFrame(tick); draw(Math.min(0.04, last ? (ms - last) / 1000 : 0.016)); last = ms; };
  const run = () => { cancelAnimationFrame(raf); last = 0; if (seen && !document.hidden && !calm) raf = requestAnimationFrame(tick); };
  document.addEventListener("visibilitychange", run);
  if (calm) paint.onUpdate = () => { paint.onUpdate = null; requestAnimationFrame(() => draw(0)); };
  return {
    /** The graphics card prepares it in the background, so scrolling never stops for it. */
    warm: () => renderer.compileAsync(scene, cam).catch(() => {}),
    size,
    /** Draws only while it can be seen. */
    see(on: boolean) { if (on === seen) return; seen = on; run(); if (calm && on) draw(0); },
    /** How far the window has moved down the section. */
    at(v: number) { top = v; if (calm) draw(0); },
    dispose() { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", run); for (const x of [quad, grains, flow, paint, renderer, ...stars.map((s) => s.mat)]) x.dispose(); },
  };
}
