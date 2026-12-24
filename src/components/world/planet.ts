import * as THREE from "three";
import type { girl } from "./girl";
import { damp, mix, smooth } from "./noise";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** The planet's radius, when one person is about 1 tall. Six parts of the year go round it, one after the other. */
export const RADIUS = 2.6, PART = Math.PI / 3;
/** The part of the year where the snow is too deep, and they fall. */
export const FALL = 1.8;
/** The sea starts and ends here. Between the two they stand in the boat (this long), and the boat does the walking. */
const SEA = [3.5, 4.5], BOAT = 1.75;
const place = (now: number) => ((now % 6) + 6) % 6;
/** 1 while they are in the boat. `wide` is how early they step in. */
export const aboard = (now: number, wide = 0) => { const m = place(now); return smooth(SEA[0] - 0.1 - wide, SEA[0] - wide * 0.3, m) * (1 - smooth(SEA[1] + wide * 0.3, SEA[1] + 0.1 + wide, m)); };
/** Where each painted thing is in planet.webp (2048 by 1000): left, top, width, height. See scripts/bake-planet.mjs. */
const ART = { autumn: [0, 0, 480, 560], pine: [480, 0, 340, 560], almond: [820, 0, 480, 560], cypress: [1300, 0, 240, 560], birch: [1540, 0, 230, 560], sunflower: [1770, 0, 278, 560], peak: [0, 560, 620, 440], hut: [620, 560, 300, 330], iris: [920, 560, 280, 330], moon: [1200, 560, 400, 400], boat: [1600, 560, 210, 260], grass: [1600, 820, 200, 150], wheat: [1810, 560, 200, 230] } as const;
type Thing = keyof typeof ART;
/** What stands where: the part of the year, degrees from its middle, how far towards us, and how tall. */
const GROWS: [number, Thing, number, number, number][] = [
  [0, "autumn", -13, -0.55, 1.72], [0, "birch", 13, -0.5, 1.5], [0, "birch", 19, -0.8, 1.25], [0, "autumn", -27, -0.95, 1.2], [0, "wheat", -9, 0.62, 0.42], [0, "wheat", -14, 0.9, 0.36], [0, "wheat", 11, 0.7, 0.42], [0, "wheat", 5, -0.4, 0.36],
  [1, "cypress", -17, -0.55, 1.66], [1, "cypress", -10, -0.85, 1.3], [1, "cypress", 15, -0.7, 1.5], [1, "grass", -6, 0.7, 0.26], [1, "grass", 19, 0.8, 0.3], [1, "grass", 12, 0.6, 0.26], [1, "grass", -14, 0.75, 0.3], [1, "grass", 8, -0.4, 0.24],
  [2, "peak", 5, -1.25, 1.85], [2, "pine", -16, -0.5, 1.55], [2, "pine", -24, -0.8, 1.15], [2, "pine", 18, -0.5, 1.3], [2, "pine", 25, -0.85, 1.05], [2, "pine", 12, 0.95, 0.42],
  [3, "almond", -14, -0.55, 1.6], [3, "almond", 17, -0.8, 1.35], [3, "iris", -7, 0.62, 0.48], [3, "iris", 15, 0.62, 0.48], [3, "iris", -15, 0.95, 0.4], [3, "grass", -13, 0.8, 0.26], [3, "iris", 7, -0.45, 0.4], [3, "grass", 18, 0.5, 0.24],
  [4, "boat", 19, -1.05, 0.8], [4, "boat", -15, -1.3, 0.55], [4, "boat", -21, -1.45, 0.38],
  [5, "hut", 18, -0.6, 1.12], [5, "sunflower", -14, -0.4, 1.22], [5, "sunflower", -20, -0.7, 1.0], [5, "sunflower", -10, 0.75, 0.6], [5, "sunflower", 11, 0.92, 0.5], [5, "cypress", 27, -0.85, 1.35], [5, "grass", 1, 0.7, 0.24], [5, "grass", 15, 0.62, 0.26],
];
const OVER = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
/** The night around the planet changes a little with the season: the light on it, and the air at its edge. */
const LIGHT = ["#fff0d2", "#b9cdf0", "#e6f1ff", "#eef7ee", "#d6e9ff", "#cfdcff"].map((c) => new THREE.Color(c)), AIR = ["#d9b862", "#5f8fd0", "#a9cdf8", "#86bfc0", "#4d9bf5", "#6f92ec"].map((c) => new THREE.Color(c));

/**
 * A small planet of Sudabeh's own. Everything they love grows on it, in the order of the last five years: golden leaves,
 * rain, snow and a mountain, a spring forest with irises, the sea, and a night with sunflowers and a warm window. They walk,
 * and the planet turns under their feet.
 */
export async function planet(me: Awaited<ReturnType<typeof girl>>, oil: THREE.Texture) {
  const [art, boatArt] = await Promise.all(["planet", "boat"].map((name) => new THREE.TextureLoader().loadAsync(`${BASE}/world/${name}.webp`)));
  for (const a of [art, boatArt]) { a.premultiplyAlpha = true; a.anisotropy = 4; a.minFilter = THREE.LinearMipmapLinearFilter; a.needsUpdate = true; }
  const root = new THREE.Group(), trash: { dispose(): void }[] = [art, boatArt];
  const share = { uT: { value: 0 }, uA: { value: 1 }, uLight: { value: new THREE.Color() }, uAir: { value: new THREE.Color() }, uWords: { value: 0 }, uTurn: { value: 0 }, uWet: { value: 0 } };
  /** The planet dissolves into the night where the words are. `x` is the place on the page, -1 to 1. */
  const quiet = "float quiet(vec4 s,float w){return mix(1.,.04+.96*smoothstep(-.30,.12,s.x/s.w),w);}";

  // The ground: one coat of paint, in the colours of six seasons.
  const ground = new THREE.ShaderMaterial({
    ...OVER, uniforms: { ...share, uOil: { value: oil } },
    vertexShader: "varying vec3 vP,vN;varying vec4 vS;void main(){vP=position;vN=normalize(normalMatrix*normal);vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}",
    fragmentShader: /* glsl */ `varying vec3 vP,vN;varying vec4 vS;uniform sampler2D uOil;uniform float uT,uA,uWords,uTurn,uWet;uniform vec3 uLight,uAir;${quiet}
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 three(vec3 a,vec3 b,vec3 c,float t){return mix(mix(a,b,smoothstep(0.,.5,t)),c,smoothstep(.45,1.,t));}
      vec3 kind(float i,float t){
        if(i<.5)return three(vec3(.13,.12,.07),vec3(.44,.36,.13),vec3(.90,.78,.40),t);
        if(i<1.5)return three(vec3(.03,.10,.16),vec3(.10,.27,.33),vec3(.38,.58,.62),t);
        if(i<2.5)return three(vec3(.24,.37,.64),vec3(.58,.72,.90),vec3(.95,.98,1.),t);
        if(i<3.5)return three(vec3(.03,.14,.17),vec3(.10,.31,.29),vec3(.50,.68,.50),t);
        if(i<4.5)return three(vec3(.02,.12,.36),vec3(.07,.31,.62),vec3(.56,.80,.96),t);
        if(i<5.5)return three(vec3(.03,.10,.10),vec3(.09,.25,.20),vec3(.42,.58,.40),t);
        return three(vec3(.03,.08,.24),vec3(.08,.19,.42),vec3(.36,.52,.78),t);}
      void main(){float r=length(vP.xy),a=atan(vP.x,vP.y);float along=a/6.28319*6.;
        // The picture goes round exactly twice, slanted, so it closes without a seam and never shows its mirror line.
        vec2 uv=vec2(along/3.+vP.z*.11+.37,vP.z*.23);
        // atan jumps once round; the derivative of a smooth copy hides it.
        vec2 dx=vec2(length(dFdx(vP.xy))*.13,dFdx(vP.z)*.23),dy=vec2(length(dFdy(vP.xy))*.13,dFdy(vP.z)*.23);
        float l1=dot(textureGrad(uOil,uv+vec2(0.,.31),dx,dy).rgb,vec3(.4,.5,.1)),l2=dot(textureGrad(uOil,uv*vec2(2.,2.1)+vec2(0.,.11),dx*2.,dy*2.).rgb,vec3(.4,.5,.1));
        float t=clamp(l1*1.5+l2*.9-.12,0.,1.);
        // Seasons run into each other in brush marks, not along a line.
        // The two shores of the sea are clearer, so nobody ever walks on water.
        float round=mod(along+6.,6.),shore=1.-smoothstep(.25,.6,min(abs(round-3.5),abs(round-4.5)));
        float at=mod(along+6.+.5+((l2-.3)*.55+(n(vec2(along*3.+20.,vP.z*3.))-.5)*.4)*mix(1.,.34,shore),6.),i=floor(at),f=fract(at);
        float path=1.,sea=1.-step(.5,abs(i-4.));
        float wave=sin(vP.z*17.+sin(along*17.+uT*.7)*1.3+uT*1.2)*.5+.5;
        float tt=mix(t,clamp(t*.42+wave*(.22+.3*l2),0.,.9),sea);
        vec3 col=mix(kind(i,tt),kind(mod(i+1.,6.),t),smoothstep(.94,1.,f));
        // Dry sand on both shores.
        float sand=(smoothstep(3.24,3.38,round)*(1.-smoothstep(3.46,3.52,round)))+(smoothstep(4.48,4.54,round)*(1.-smoothstep(4.68,4.84,round)));
        col=mix(col,three(vec3(.30,.25,.17),vec3(.58,.49,.32),vec3(.90,.82,.60),t),sand*.86);
        // From far away you see its side too: there it is all one quiet sea.
        float deep=1.-smoothstep(1.0,1.75,r);if(deep>0.){float q=dot(texture2D(uOil,vP.xy*.21+.3).rgb,vec3(.4,.5,.1));col=mix(col,kind(6.,clamp(q*1.9-.05,0.,1.)),deep);path*=1.-deep;}
        // The path: paler, and worn by walking. Over the sea it is the light of the moon on the water.
        path*=exp(-pow((vP.z-.16+.05*sin(along*5.))/.17,2.));
        col=mix(col,col*.72+mix(vec3(.30,.29,.25),vec3(.62,.60,.44),sea)*(.45+.7*t),path*mix(.45,.26*(.4+wave),sea));
        // Rain lands: small rings that open and fade, and a wet shine.
        if(uWet>.01){for(int k=0;k<2;k++){vec2 g=vec2(along*(11.+float(k)*5.),vP.z*(5.+float(k)*2.3))+float(k)*7.3,c=floor(g);float s=h(c),age=fract(uT*(.8+.5*s)+s*9.);vec2 q=fract(g)-.5-(vec2(h(c+3.),h(c+5.))-.5)*.4;float d=length(q*vec2(1.,1.));col+=vec3(.55,.72,.92)*uWet*(1.-smoothstep(.0,.05,abs(d-age*.42)))*(1.-age)*.5*step(.35,h(c+1.));}}
        float glint=pow(wave,10.)*smoothstep(.42,.85,n(vec2(along*34.+uT*.5,vP.z*9.)))*sea;
        vec3 L=normalize(vec3(-.35,.85,.55));float d=max(0.,dot(vN,L));
        col*=uLight*(.10+1.02*smoothstep(-.05,.95,d));col+=glint*vec3(1.,.93,.72)*.8*d;
        // Air at the edge, and night underneath.
        float rim=pow(1.-max(0.,vN.z),3.);col+=uAir*rim*.6*smoothstep(-.2,.9,vN.y+.2);
        col=mix(vec3(.016,.042,.125)*(.5+1.3*t)+uAir*rim*.3,col,smoothstep(-.75,.4,vN.y));
        float al=uA*quiet(vS,uWords);gl_FragColor=vec4(col*al,al);}`,
  }), ball = new THREE.SphereGeometry(RADIUS, 96, 64), globe = new THREE.Mesh(ball, ground), spin = new THREE.Group();
  globe.renderOrder = 1.5;
  spin.add(globe);
  trash.push(ball, ground);
  // The glow of its air.
  const haze = new THREE.ShaderMaterial({ ...OVER, uniforms: share, vertexShader: "varying vec2 vP;varying vec4 vS;void main(){vP=position.xy;vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}", fragmentShader: `varying vec2 vP;varying vec4 vS;uniform vec3 uAir;uniform float uA,uWords;${quiet}void main(){float r=length(vP)/${RADIUS.toFixed(2)},o=max(0.,r-1.);float g=(exp(-o*9.)*.42+exp(-o*2.6)*.20)*(.35+.65*smoothstep(-.6,.8,vP.y/${RADIUS.toFixed(2)}))*(1.-smoothstep(.7,1.1,o));gl_FragColor=vec4(uAir*g*uA*quiet(vS,uWords),g*.25*uA);}` }), flat = new THREE.PlaneGeometry(RADIUS * 4.4, RADIUS * 4.4), air = new THREE.Mesh(flat, haze);
  air.renderOrder = 0.8;
  root.add(air);
  trash.push(haze, flat);

  // Everything that grows, in two draws: what is behind the path, and what is in front of it.
  const plant = (list: typeof GROWS, order: number) => {
    const geo = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0), n = list.length, spot = new Float32Array(n * 4), size = new Float32Array(n * 4), box = new Float32Array(n * 4);
    geo.index = base.index; geo.setAttribute("position", base.getAttribute("position")); geo.setAttribute("uv", base.getAttribute("uv"));
    [...list].sort((a, b) => a[3] - b[3]).forEach(([part, thing, deg, z, tall], i) => {
      const [x, y, w, h] = ART[thing];
      spot.set([part * PART + (deg * Math.PI) / 180, Math.sqrt(RADIUS * RADIUS - z * z) - tall * 0.035, z, (i * 0.618) % 1], i * 4);
      size.set([(tall * w) / h * (i % 2 && thing !== "hut" && thing !== "boat" ? -1 : 1), tall, thing === "peak" || thing === "hut" ? 0 : thing === "grass" || thing === "wheat" || thing === "iris" ? 0.09 : 0.035, thing === "boat" ? 1 : thing === "hut" ? 2 : 0], i * 4);
      box.set([(x + 1.5) / 2048, 1 - (y + h - 1) / 1000, (w - 3) / 2048, (h - 2.5) / 1000], i * 4);
    });
    geo.setAttribute("aSpot", new THREE.InstancedBufferAttribute(spot, 4)); geo.setAttribute("aSize", new THREE.InstancedBufferAttribute(size, 4)); geo.setAttribute("aBox", new THREE.InstancedBufferAttribute(box, 4));
    geo.instanceCount = n;
    const mat = new THREE.ShaderMaterial({
      ...OVER, side: THREE.DoubleSide, uniforms: { ...share, uMap: { value: art } },
      vertexShader: /* glsl */ `attribute vec4 aSpot,aSize,aBox;uniform float uT,uTurn;varying vec2 vUv,vQ;varying vec4 vS;varying vec3 vI;
        void main(){vQ=uv;vUv=aBox.xy+uv*aBox.zw;vec2 p=position.xy*aSize.xy;float ph=aSpot.w*6.3;
          p.x+=(sin(uT*1.1+ph)+.5*sin(uT*2.3+ph*2.))*aSize.z*uv.y*uv.y*aSize.y;
          if(aSize.w>.5&&aSize.w<1.5){float k=sin(uT*.9+ph)*.07;p=mat2(cos(k),sin(k),-sin(k),cos(k))*p;p.y+=sin(uT*1.2+ph)*.02;}
          p.y+=aSpot.y;float c=cos(aSpot.x),s=sin(aSpot.x);p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);
          // Upright is lit, tipped over the edge is not.
          float a=aSpot.x-uTurn;vI=vec3(cos(a),aSpot.z,aSize.w);
          vS=projectionMatrix*modelViewMatrix*vec4(p,aSpot.z,1.);gl_Position=vS;}`,
      fragmentShader: /* glsl */ `varying vec2 vUv,vQ;varying vec4 vS;varying vec3 vI;uniform sampler2D uMap;uniform vec3 uLight,uAir;uniform float uT,uA,uWords;${quiet}
        void main(){vec4 c=texture2D(uMap,vUv);if(c.a<.004)discard;vec3 col=c.rgb/max(c.a,.001);
          float lamp=vI.z>1.5?smoothstep(.45,.8,col.r-col.b*.55)*step(vQ.y,.95):0.;
          // Night on it: cooler and darker low down and far back.
          col*=mix(vec3(.56,.66,.92),uLight,smoothstep(-.1,.75,vQ.y+.25))*(.90+.10*smoothstep(-1.2,.6,vI.y));
          col=mix(col,uAir*.34,smoothstep(-.35,-1.5,vI.y)*.24);
          col+=lamp*vec3(1.,.72,.30)*(.5+.08*sin(uT*3.));
          float al=c.a*uA*quiet(vS,uWords)*smoothstep(-.35,.35,vI.x)*smoothstep(0.,.05,vQ.y);gl_FragColor=vec4(col*al,al);}`,
    }), mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = order;
    spin.add(mesh);
    trash.push(geo, base, mat);
  };
  plant(GROWS.filter((g) => g[3] < 0.1), 1); plant(GROWS.filter((g) => g[3] >= 0.1), 3);

  // The moon he painted, for the last part.
  const lune = new THREE.ShaderMaterial({ ...OVER, uniforms: { uMap: { value: art }, uOn: { value: 0 }, uT: share.uT }, vertexShader: `varying vec2 vQ;void main(){vQ=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 vQ;uniform sampler2D uMap;uniform float uOn,uT;void main(){vec2 p=vQ-.5;float r=length(p);if(r>.495)discard;float k=(1.-step(.21,r))*0.+uT*.05*smoothstep(.2,.24,r);p=mat2(cos(k),-sin(k),sin(k),cos(k))*p;vec4 c=texture2D(uMap,vec2(${(1200 / 2048).toFixed(5)},${(1 - 960 / 1000).toFixed(5)})+(p+.5)*vec2(${(400 / 2048).toFixed(5)},.4));c+=vec4(1.,.82,.42,0.)*exp(-r*7.)*.32*(1.-smoothstep(.4,.5,r));gl_FragColor=c*uOn;}` }), disc = new THREE.PlaneGeometry(1, 1), moon = new THREE.Mesh(disc, lune);
  moon.position.set(1.35, 1.95, -2); moon.scale.setScalar(1.5); moon.renderOrder = 0.9;
  root.add(moon);
  trash.push(lune, disc);

  // The cloud that brings the rain, and then the snow.
  const cloudMat = new THREE.ShaderMaterial({ ...OVER, uniforms: { ...share, uStorm: { value: new THREE.Vector2() } }, vertexShader: "varying vec2 vQ;varying vec4 vS;void main(){vQ=uv;vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}", fragmentShader: /* glsl */ `varying vec2 vQ;varying vec4 vS;uniform float uT,uA,uWords;uniform vec2 uStorm;${quiet}
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fbm(vec2 p){return n(p)*.52+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*8.7)*.07;}
    void main(){vec2 p=vec2(vQ.x*5.,vQ.y*2.2)+vec2(uT*.045,0.);float f=fbm(p+fbm(p*.8-uT*.02)*.9),up=fbm(p+vec2(.10,.22)+fbm(p*.8-uT*.02)*.9);
      float body=smoothstep(.0,.42,vQ.y)*smoothstep(0.,.2,vQ.x)*smoothstep(1.,.8,vQ.x)*(1.-smoothstep(.72,1.,vQ.y)),a=smoothstep(.40,.60,f+body*.34-.14)*body;
      float lit=clamp(.42+(f-up)*4.6,0.,1.);vec3 wet=mix(vec3(.03,.06,.15),vec3(.36,.47,.66),lit),cold=mix(vec3(.24,.33,.52),vec3(.80,.88,.98),lit);
      float k=uStorm.x+uStorm.y;a*=k*(uStorm.x*.94+uStorm.y*.72)/max(k,.001);vec3 c=(wet*uStorm.x+cold*uStorm.y)/max(k,.001);a*=uA*quiet(vS,uWords);gl_FragColor=vec4(c*a,a);}` }), cloudBox = new THREE.PlaneGeometry(6.4, 1.9), cloud = new THREE.Mesh(cloudBox, cloudMat);
  cloud.position.set(0.5, 1.95, -1.4); cloud.renderOrder = 0.95;
  root.add(cloud);
  trash.push(cloudMat, cloudBox);

  // Weather: leaves and petals that turn as they fall, rain, and snow that becomes fireflies.
  const N = 130, sheet = new THREE.InstancedBufferGeometry(), leafBase = new THREE.PlaneGeometry(1, 1), seeds = new Float32Array(N * 4);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N * 4; i++) seeds[i] = rnd();
  sheet.index = leafBase.index; sheet.setAttribute("position", leafBase.getAttribute("position")); sheet.setAttribute("uv", leafBase.getAttribute("uv")); sheet.setAttribute("aS", new THREE.InstancedBufferAttribute(seeds, 4)); sheet.instanceCount = N;
  const falls = (vertex: string, fragment: string, more = {}) => new THREE.ShaderMaterial({ ...OVER, side: THREE.DoubleSide, uniforms: { uT: share.uT, uA: share.uA, uWords: share.uWords, uKind: { value: new THREE.Vector4() }, ...more }, vertexShader: vertex, fragmentShader: fragment + "" });
  const LEAF = [/* glsl */ `attribute vec4 aS;uniform float uT;uniform vec4 uKind;varying vec2 vQ;varying vec4 vC,vS;
    void main(){vQ=uv*2.-1.;float rain=step(.5,uKind.w),v=mix(.10+.07*aS.w,1.5+aS.w*.7,rain),u=fract(aS.y+uT*v);
      vec3 at=vec3((aS.x-.42)*7.,3.-u*4.6,(aS.z-.45)*2.6);
      float ph=aS.w*40.,tumble=uT*(1.2+aS.x*1.4)+ph;at.x+=mix(sin(tumble*.8)*.22-u*.9,u*1.15-.5,rain);
      float size=mix(.055+.05*aS.w,.0035+.003*aS.z,rain),c=cos(tumble),s=sin(tumble);vec3 p=vec3(position.x*size*mix(.62,1.,rain),position.y*size,0.);
      if(rain>.5){p.y*=60.+80.*aS.z;p.x-=p.y*.24;}else{float k=sin(tumble*.7)*1.3;p=vec3(p.x*cos(k),p.y,p.x*sin(k));p.xy=mat2(c,s,-s,c)*p.xy;p.z+=p.y*.4;}
      float lit=.55+.45*abs(c);vec3 gold=mix(vec3(.72,.46,.07),vec3(1.,.86,.40),fract(aS.w*7.))*lit,petal=vec3(.90,.95,1.)*lit;
      float on=smoothstep(0.,.08,u)*smoothstep(1.,.86,u);
      vC=rain>.5?vec4(vec3(.62,.76,.98)*(.25+.6*aS.z*aS.z),.0)*uKind.x*on:vec4(mix(gold,petal,uKind.z),1.)*uKind.x*on*step(aS.x*.0+fract(aS.z*9.),.62);
      vS=projectionMatrix*modelViewMatrix*vec4(at+p,1.);gl_Position=vS;}`,
  `varying vec2 vQ;varying vec4 vC,vS;uniform float uA,uWords;uniform vec4 uKind;${quiet}void main(){float a=uKind.w>.5?(1.-abs(vQ.x))*(1.-vQ.y*vQ.y):1.-smoothstep(.75,1.,abs(vQ.x)/(max(.02,1.-pow(abs(vQ.y),1.6))));float vein=uKind.w>.5?1.:1.-.3*(1.-smoothstep(0.,.14,abs(vQ.x)));gl_FragColor=vec4(vC.rgb*vein,vC.a)*a*uA*quiet(vS,uWords);}`] as const, leafMat = falls(...LEAF), leaves = new THREE.Mesh(sheet, leafMat);
  // The rain is the same sheet with many more drops.
  const DROPS = 560, drops = new THREE.InstancedBufferGeometry(), dropSeeds = new Float32Array(DROPS * 4).map(rnd), rainMat = falls(...LEAF), rain = new THREE.Mesh(drops, rainMat);
  drops.index = leafBase.index; drops.setAttribute("position", leafBase.getAttribute("position")); drops.setAttribute("uv", leafBase.getAttribute("uv")); drops.setAttribute("aS", new THREE.InstancedBufferAttribute(dropSeeds, 4)); drops.instanceCount = DROPS;
  trash.push(drops, rainMat);
  const flakes = new THREE.BufferGeometry(), F = 1100, fs = new Float32Array(F * 3), fk = new Float32Array(F);
  for (let i = 0; i < F; i++) { fs.set([rnd(), rnd(), rnd()], i * 3); fk[i] = rnd(); }
  flakes.setAttribute("position", new THREE.BufferAttribute(fs, 3)); flakes.setAttribute("aK", new THREE.BufferAttribute(fk, 1));
  const flakeMat = falls(/* glsl */ `attribute float aK;uniform float uT,uPx;uniform vec4 uKind;varying vec4 vC,vS;
    void main(){float fly=uKind.y;vec3 s=position;float u=fract(s.y+uT*(.11+.12*aK)),gust=.7+.3*sin(uT*.5);
      vec3 snow=vec3((s.x-.42)*7.+sin(uT*.9+aK*40.)*.2+1.4-fract(u+s.x)*.0-u*2.6*gust,3.-u*4.6,(s.z-.45)*3.);
      vec3 lamp=vec3((s.x-.42)*5.+sin(uT*.31+aK*50.)*.3,-.35+s.y*1.7+sin(uT*.47+aK*30.)*.16,(s.z-.3)*1.8);
      vec4 c=modelViewMatrix*vec4(mix(snow,lamp,fly),1.);vS=projectionMatrix*c;gl_Position=vS;
      float beat=pow(.5+.5*sin(uT*(.8+aK)+aK*60.),3.);
      gl_PointSize=mix(1.6+pow(aK,6.)*22.+aK*aK*4.,7.+aK*7.,fly)*uPx*6.9/-c.z;
      vC=mix(vec4(vec3(.95,.98,1.)*(.55+.4*aK)*(1.-.62*smoothstep(.86,1.,aK)),.0),vec4(vec3(1.,.82,.38)*beat,0.)*step(aK,.038),fly)*uKind.x*mix(smoothstep(0.,.06,u)*smoothstep(1.,.9,u),1.,fly);}`,
  `varying vec4 vC,vS;uniform float uA,uWords;${quiet}void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vC*(exp(-r*r*3.5))*(1.-smoothstep(.8,1.,r))*uA*quiet(vS,uWords);}`, { uPx: { value: 1 } }), snow = new THREE.Points(flakes, flakeMat);
  for (const m of [leaves, rain, snow]) { m.frustumCulled = false; m.renderOrder = 4; root.add(m); }
  trash.push(sheet, leafBase, leafMat, flakes, flakeMat);

  // A drift of soft snow, just where they lose their step. It hides their legs, and it flies up when they land in it.
  const pile = new THREE.ShaderMaterial({ ...OVER, uniforms: { ...share, uHit: { value: 9 }, uOn: { value: 1 } }, vertexShader: "varying vec2 vQ;varying vec4 vS;void main(){vQ=uv;vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}", fragmentShader: /* glsl */ `varying vec2 vQ;varying vec4 vS;uniform float uA,uWords,uHit,uOn;uniform vec3 uLight;${quiet}
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float x=vQ.x*2.-1.,dip=exp(-pow((x-.12)/.30,2.))*smoothstep(0.,.25,uHit)*.12;
      float top=(.50*exp(-pow((x+.22)/.46,2.))+.40*exp(-pow((x-.40)/.36,2.))+.16-dip)*(1.-smoothstep(.75,1.,abs(x)))+(n(vec2(x*7.,2.))-.5)*.05,d=top-vQ.y;
      float a=smoothstep(-.012,.03,d)*smoothstep(.0,.2,vQ.y-.02+.05*n(vec2(x*9.,1.)))*(1.-smoothstep(.7,.96,abs(x)));
      float g=n(vec2(x*5.,vQ.y*9.))*.5+n(vec2(x*17.,vQ.y*24.))*.3;vec3 c=mix(vec3(.40,.55,.82),vec3(.96,.98,1.),clamp(1.05-d*1.5+(g-.4)*.35,0.,1.));
      a*=uA*uOn*quiet(vS,uWords);gl_FragColor=vec4(c*uLight*a,a);}` }), pileBox = new THREE.PlaneGeometry(1.8, 0.8).translate(0, 0.21, 0), bank = new THREE.Mesh(pileBox, pile), hold = new THREE.Group();
  bank.position.set(0.12, Math.sqrt(RADIUS * RADIUS - 0.09) - 0.02, 0.3); bank.renderOrder = 3.1;
  hold.rotation.z = -FALL * PART; hold.add(bank); spin.add(hold);
  const P = 150, puffGeo = new THREE.BufferGeometry(), ps = new Float32Array(P * 3).map(rnd), puffMat = new THREE.ShaderMaterial({ ...OVER, uniforms: { uHit: pile.uniforms.uHit, uPx: flakeMat.uniforms.uPx, uA: share.uA }, vertexShader: `uniform float uHit,uPx;varying float vA;void main(){float a=position.x*3.14159,v=.5+1.7*position.y*position.y,t=uHit*(.7+.5*position.z);vec3 p=vec3(cos(a)*v*(1.-exp(-t*1.8))*.75+.2,sin(a)*v*t*.9-1.5*t*t+.16,.34);vec4 c=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;vA=(1.-smoothstep(.5,1.3,t))*smoothstep(0.,.05,t)*step(0.,p.y+.05);gl_PointSize=(2.5+position.z*position.z*13.)*uPx*6.9/-c.z;}`, fragmentShader: "varying float vA;uniform float uA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*3.)*(1.-smoothstep(.8,1.,r))*vA*uA*.85;gl_FragColor=vec4(vec3(.92,.96,1.)*a,a*.6);}" }), puff = new THREE.Points(puffGeo, puffMat);
  puffGeo.setAttribute("position", new THREE.BufferAttribute(ps, 3)); puff.frustumCulled = false; puff.renderOrder = 4.1;
  root.add(puff);
  trash.push(pile, pileBox, puffGeo, puffMat);

  // Over the sea, a small boat carries them. Its far side is behind them, its near side hides their feet, and a lantern hangs
  // at the bow.
  const hull = { uMap: { value: boatArt }, uDip: { value: 0 } }, boatBox = new THREE.PlaneGeometry(BOAT, BOAT * 0.44), raft = new THREE.Group();
  [0.5, 0].forEach((from, i) => {
    const mat = new THREE.ShaderMaterial({ ...OVER, uniforms: { ...share, ...hull, uFrom: { value: from } }, vertexShader: "varying vec2 vQ;varying vec4 vS;void main(){vQ=uv;vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}", fragmentShader: /* glsl */ `varying vec2 vQ;varying vec4 vS;uniform sampler2D uMap;uniform vec3 uLight;uniform float uFrom,uT,uA,uWords;${quiet}
      void main(){vec4 c=texture2D(uMap,vec2(vQ.x,vQ.y*.5+uFrom));vec3 col=c.rgb/max(c.a,.001);float lamp=smoothstep(.75,.95,col.r)*step(vQ.y,1.)*step(.8,vQ.x)*step(.25,uFrom);
        vec2 g=(vQ-vec2(.90,.80))*vec2(1.,.44);float warm=exp(-dot(g,g)*70.);
        col*=mix(vec3(.60,.70,.94),uLight,.7)+vec3(.75,.45,.12)*warm;col+=lamp*vec3(1.,.8,.4)*.3;
        // The water laps at it: the edge rises and falls, with a thin line of light.
        float water=.205+.014*sin(vQ.x*19.+uT*1.7)+.009*sin(vQ.x*41.-uT*2.3),sunk=smoothstep(water-.05,water+.012,vQ.y);
        col+=vec3(.45,.68,.95)*(1.-smoothstep(0.,.02,abs(vQ.y-water-.004)))*.55*(1.-uFrom*2.);
        float glow=uFrom>.25?exp(-dot(g,g)*150.)*(.42+.05*sin(uT*3.1))*smoothstep(1.,.93,vQ.x)*smoothstep(1.,.88,vQ.y):0.,al=uA*quiet(vS,uWords);
        gl_FragColor=vec4(col*c.a*sunk+vec3(1.,.74,.30)*glow,c.a*sunk)*al;}` });
    const m = new THREE.Mesh(boatBox, mat); m.position.set(0.03, 0.105, i ? 0.26 : 0.06); m.renderOrder = i ? 2.6 : 1.95; raft.add(m); trash.push(mat);
  });
  const sea = new THREE.Group(); sea.add(raft); spin.add(sea); trash.push(boatBox);

  // A soft shadow under their feet.
  const dim = new THREE.ShaderMaterial({ ...OVER, uniforms: { uA: share.uA }, vertexShader: "varying vec2 vQ;void main(){vQ=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 vQ;uniform float uA;void main(){gl_FragColor=vec4(0.,.01,.05,1.)*exp(-dot(vQ,vQ)*3.2)*.62*uA*(1.-smoothstep(.8,1.,length(vQ)));}" }), spot = new THREE.PlaneGeometry(0.56, 0.1), under = new THREE.Mesh(spot, dim);
  under.position.set(-0.02, -0.012, 0.16); under.renderOrder = 1.9;
  root.add(under);
  trash.push(dim, spot);
  spin.position.y = air.position.y = -RADIUS;
  root.add(spin);
  let turned = 0;
  const tilt = new THREE.Vector2();
  const near = (now: number, i: number) => { const d = Math.abs(((now - i + 3 + 600) % 6) - 3); return 1 - smooth(0.2, 0.85, d); };
  return {
    root, moon,
    /** How the boat leans and lifts, for whoever stands in it. */
    tilt,
    /** They land in the snow, and it flies up. */
    land() { pile.uniforms.uHit.value = 0; },
    /** `now` is the part of the year on top (0 to 5, and the steps between). `words` keeps the left side quiet. */
    step(now: number, t: number, dt: number, px: number, alpha: number, words: number) {
      turned = now * PART;
      spin.rotation.z = turned;
      share.uTurn.value = turned; share.uT.value = t; share.uA.value = alpha; share.uWords.value = words; flakeMat.uniforms.uPx.value = px;
      const i = Math.floor(now + 600) % 6, f = smooth(0.2, 0.8, now + 600 - Math.floor(now + 600)), j = (i + 1) % 6, k = dt ? 1 - Math.exp(-4 * dt) : 1;
      share.uLight.value.lerp(new THREE.Color().lerpColors(LIGHT[i], LIGHT[j], f), k);
      share.uAir.value.lerp(new THREE.Color().lerpColors(AIR[i], AIR[j], f), k);
      me.light.uRim.value.copy(share.uAir.value).multiplyScalar(0.8).addScalar(0.22); me.light.uFloor.value.copy(share.uAir.value).multiplyScalar(0.5); me.light.uFrom.value.set(-0.55, 0.7);
      const w = [0, 1, 2, 3, 4, 5].map((q) => near(now, q)), L = leafMat.uniforms.uKind.value as THREE.Vector4, S = flakeMat.uniforms.uKind.value as THREE.Vector4;
      const best = w[3] > w[0] ? 3 : 0, wet = rainMat.uniforms.uKind.value as THREE.Vector4, storm = cloudMat.uniforms.uStorm.value as THREE.Vector2;
      wet.set(damp(wet.x, w[1], 5, dt || 1), 0, 0, 1); share.uWet.value = wet.x; rain.visible = wet.x > 0.01;
      storm.set(damp(storm.x, w[1], 3, dt || 1), damp(storm.y, w[2], 3, dt || 1)); cloud.visible = storm.x + storm.y > 0.01;
      pile.uniforms.uHit.value += dt;
      me.light.uKey.value.setRGB(1.05 - 0.2 * storm.x, 1.03 - 0.13 * storm.x, 1.03 - 0.03 * storm.x);
      L.set(damp(L.x, w[best], 5, dt || 1), 0, best === 3 ? 1 : 0, 0);
      S.set(damp(S.x, Math.max(w[2], w[5]), 5, dt || 1), w[5] > w[2] ? 1 : 0, 0, 0);
      lune.uniforms.uOn.value = damp(lune.uniforms.uOn.value, w[5] * alpha, 3, dt || 1);
      moon.position.set(mix(2.1, 1.35, words), mix(1.05, 1.95, words) + mix(-0.5, 0, lune.uniforms.uOn.value), -2);
      // The boat waits on one shore, crosses with them, and stays on the other.
      const sail = aboard(now), rock = Math.sin(t * 0.9) * 0.022 * (0.3 + 0.7 * sail);
      sea.rotation.z = -Math.max(SEA[0], Math.min(SEA[1], place(now))) * PART; raft.visible = place(now) > 2 || place(now) < 0.2;
      raft.position.y = RADIUS - 0.012 + Math.sin(t * 1.25) * 0.012 * sail; raft.rotation.z = rock;
      under.visible = sail < 0.5; tilt.set(rock, Math.sin(t * 1.25) * 0.012 * sail);
      pile.uniforms.uOn.value = smooth(0.2, 0.6, Math.cos((now - FALL) * PART)); bank.visible = pile.uniforms.uOn.value > 0;
    },
    dispose() { for (const x of trash) x.dispose(); },
  };
}
