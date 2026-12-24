import * as THREE from "three";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * The night: the Milky Way as a long exposure shows it, and the same light pulled into the brush strokes of The Starry
 * Night. Both pictures are baked in the same place (scripts/bake-galaxy.mjs), so one melts into the other: in some parts by
 * itself, slowly, and wherever the pointer goes. Light bends around a heavy thing (`uLens`), the way it does in space.
 * Now and then a star falls. Needs a noise `s(vec2)` in the same shader.
 */
export function night() {
  const wait: Promise<void>[] = [], load = (name: string) => {
    let done = () => {};
    wait.push(new Promise((ok) => { done = ok; }));
    const t = new THREE.TextureLoader().load(`${BASE}/world/${name}.webp`, () => done(), undefined, () => done());
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  const real = load("galaxy"), paint = load("oil");
  return {
    /** Both pictures have arrived. */
    ready: Promise.all(wait),
    uniforms: { uReal: { value: real }, uPaint: { value: paint } },
    glsl: /* glsl */ `uniform sampler2D uReal,uPaint;
      vec2 onto(vec2 q){return q*vec2(.5/1.7778,.5)+.5;}
      // The winds the strokes were painted along: a river of air, and two eddies in it.
      vec2 wind(vec2 q){float w=.22*sin(q.x*2.4+q.y);vec2 v=vec2(.4388-.4794*w,.2397+.8776*w);
        vec2 d=q-vec2(-1.24,.3);v+=vec2(-d.y,d.x)*exp(-dot(d,d)/.1156)*12.9;
        d=q-vec2(1.36,-.02);v-=vec2(-d.y,d.x)*exp(-dot(d,d)/.0484)*20.;
        return v/max(length(v),.001);}
      // Paint that keeps running: two copies slide along the wind, and each fades out before it has gone too far.
      vec3 strokes(vec2 q){vec2 w=wind(q)*.075;float a=fract(uT*.055),b=fract(a+.5);
        return mix(texture2D(uPaint,onto(q-w*(a-.5))).rgb,texture2D(uPaint,onto(q-w*(b-.5))).rgb,smoothstep(.12,.88,abs(2.*a-1.)));}
      vec3 night(vec2 p){
        vec2 d=p-uLens.xy;float r2=max(dot(d,d),uLens.z*uLens.z*.8);
        vec2 at=p-d*.52*uLens.z*uLens.z/r2;
        vec2 q=(at-uHeart.xy+uMouse*.022)/uHeart.z+vec2(.03,.16);
        vec3 c=texture2D(uReal,onto(q),uHush*.8).rgb;
        float wet=smoothstep(.3,.95,s(q*1.55+vec2(uT*.012,3.7)))*exp(-pow((-q.x*.4794+q.y*.8776-.13)/.34,2.));
        vec2 h=p-uHand.xy;wet=max(wet,uHand.z*exp(-dot(h,h)*9.))*(1.-uHush);
        if(wet>.01){vec3 o=strokes(q);float l=dot(o,vec3(.3,.59,.11));
          // Bright strokes arrive first, so the edge of the painting is made of brush marks and not of a fade.
          c=mix(c,o*vec3(.86,.88,.94),smoothstep(.02,.5,wet*1.25-(1.-min(1.,l*1.5))*.62)*.95);}
        // Air around the heavy thing, and calm behind words.
        c+=vec3(.05,.10,.22)*exp(-max(0.,length(d)-uLens.z)*4.5)*step(.001,uLens.z)*.8;
        float words=abs(uSide)*smoothstep(.42,-.5,p.x*sign(uSide)/max(1.,uAspect*.6));
        c=mix(c,vec3(.028,.058,.160),words*.6);c=mix(c,vec3(.030,.064,.175),uHush*.8);
        // Deep enough for reading: however bright the Milky Way gets, behind words it stays under a ceiling, which keeps
        // the palest text at 7:1 or more. Away from words the ceiling is high, and only the glare is taken off.
        c*=.86;float l=dot(c,vec3(.25,.62,.13)),top_=mix(.62,.19,max(max(words,smoothstep(.66,.95,p.y)),smoothstep(0.,.5,uHush)));
        return c*(top_*(1.-exp(-l/top_))/max(l,.0001))*mix(vec3(1.),vec3(.84,.95,1.18),max(words,uHush));}`,
    star: /* glsl */ `// A shooting star, now and then. It is born high on the side without words, falls away from them, and is gone in a second:
      // a warm point of light, and a short tail that is thickest behind the head and thins out to nothing.
      float falling(vec2 p){float k=floor(uT/17.),h1=fract(sin(k*91.7)*4375.5),h2=fract(sin(k*47.3)*9631.2),f=(uT-k*17.-5.-h2*8.)*1.15;if(f<0.||f>1.)return 0.;
        vec2 d=normalize(vec2(.8,-.46-.22*h2)),q=p-vec2((.06+h1*.42)*uAspect,.98)-d*(f*(1.25-.45*f)*.62);float u=dot(q,-d),x=abs(dot(q,vec2(-d.y,d.x)));if(u<-.05||u>.5)return 0.;
        float len=.30*sin(3.14159*min(f*1.2,1.)),near=max(0.,1.-u/max(len,.001)),wide=.0030*near+.0004;
        float tail=step(0.,u)*near*near*exp(-x*x/(wide*wide)),head=exp(-dot(q,q)*70000.)*1.1+exp(-length(q)*70.)*.22;
        return (tail*.8+head)*smoothstep(0.,.14,f)*(1.-smoothstep(.62,1.,f));}`,
    dispose() { real.dispose(); paint.dispose(); },
  };
}

/** The nearest stars: few, and alive. They twinkle, and lean more with the pointer than the sky behind them. */
export function starfield(uniforms: Record<string, THREE.IUniform>) {
  let s = 7;
  const N = 260, rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, spot = new Float32Array(N * 3), kind = new Float32Array(N * 3), geo = new THREE.BufferGeometry();
  for (let i = 0; i < N; i++) {
    spot.set([(rnd() * 2 - 1) * 1.85, rnd() * 2 - 1, 0], i * 3);
    kind.set([rnd() ** 13, rnd(), rnd()], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(spot, 3));
  geo.setAttribute("aKind", new THREE.BufferAttribute(kind, 3));
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */ `attribute vec3 aKind;uniform vec2 uMouse;uniform float uT,uAspect,uPx;varying vec3 vK;varying float vTw;
      void main(){vec2 q=position.xy;float near=.3+aKind.y*.9+aKind.x*1.4;
        q.x=mod(q.x+uT*.0016*near+1.85,3.7)-1.85;q+=uMouse*.034*near;
        vec2 p=q*max(1.,uAspect/1.7778);vK=aKind;vTw=.55+.45*sin(uT*(.5+aKind.y*2.1)+aKind.z*60.);
        gl_Position=vec4(p.x/uAspect,p.y,1.,1.);gl_PointSize=(1.8+aKind.y*1.2+aKind.x*13.)*uPx;}`,
    fragmentShader: /* glsl */ `varying vec3 vK;varying float vTw;uniform float uHush;
      void main(){
        vec2 c=(gl_PointCoord-.5)*2.;float r=length(c),big=smoothstep(.06,.4,vK.x);
        float dot1=1.-smoothstep(.35,1.,r),hot=exp(-r*r*70.)*1.6+exp(-r*4.6)*.5*(1.-smoothstep(.7,1.,r));
        vec3 tint=mix(vec3(.70,.84,1.),vec3(1.,.86,.58),smoothstep(.55,.95,vK.z));
        float v=mix(dot1*(.4+.6*vK.y),hot,big)*vTw*(1.-uHush*.78);
        gl_FragColor=vec4(mix(tint,vec3(1.),min(1.,hot*big*.7))*v,1.);}`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = -9.5;
  return { points, dispose() { geo.dispose(); mat.dispose(); } };
}

/**
 * Stardust: thousands of fine lights that run along the Milky Way, part around the moon like water around a stone, and
 * close again behind it. When you fly in (`uRush`) they stream past you as long thin lines.
 */
export function stardust(uniforms: Record<string, THREE.IUniform>) {
  let s = 23;
  const N = 1200, SEG = 8, rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const geo = new THREE.InstancedBufferGeometry(), strip: number[] = [], index: number[] = [], seed = new Float32Array(N * 4);
  for (let i = 0; i <= SEG; i++) { strip.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i < SEG) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  for (let i = 0; i < N; i++) seed.set([rnd(), rnd() < 0.72 ? bell() * 0.3 : bell() * 1.1, rnd(), rnd()], i * 4);
  geo.instanceCount = N;
  geo.setIndex(index);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(strip, 3));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms,
    vertexShader: /* glsl */ `attribute vec4 aSeed;uniform vec3 uHeart,uLens;uniform vec2 uMouse,uRush;uniform float uT,uAspect,uUnit,uSide;varying vec4 vC;varying vec2 vU;
      const float LONG=6.4;
      vec2 where(float back,float zoom){
        float near=.35+aSeed.z,u=fract(aSeed.x+(uT-back)*.0055*near)*LONG-LONG*.5;
        // Each grain keeps its own lane. Where the moon is, the lanes swing out around it.
        float R=uLens.z*(1.05+.2*aSeed.w*aSeed.w),v=aSeed.y*(1.+.04*u*u)+.04*sin(u*2.2+aSeed.w*6.3)*(1.-exp(-u*u));
        vec2 c=mat2(.8776,-.4794,.4794,.8776)*(uLens.xy-uHeart.xy);v-=c.y;
        float x=(u-c.x)/max(R,.001);v=(v<0.?-1.:1.)*sqrt(v*v+R*R*exp(-x*x*.72));
        vec2 p=mat2(.8776,.4794,-.4794,.8776)*vec2(u,v+c.y)+uHeart.xy+uMouse*.05*near;
        return uLens.xy+(p-uLens.xy)*exp(zoom*(.25+.9*aSeed.z));}
      void main(){
        float t=position.x,close=exp(-max(0.,length(where(0.,0.)-uLens.xy)-uLens.z)*5.)*step(.001,uLens.z);
        float tail=(.9+3.*aSeed.w)*(1.+3.*close);
        vec2 a=where(tail*(1.-t),uRush.x-uRush.y*(1.-t)),b=where(tail*(1.-t)-.08,uRush.x-uRush.y*(1.-t)+.004*uRush.y);
        vec2 way=normalize(b-a+1e-6);float w=uUnit*(.55+.75*aSeed.z*aSeed.z);
        vec2 p=a+vec2(-way.y,way.x)*position.y*w;
        float u=fract(aSeed.x+uT*.0055*(.35+aSeed.z));
        vec3 tint=mix(vec3(.55,.76,1.),vec3(1.,.84,.52),smoothstep(.45,.95,aSeed.w+close*.3));
        vC=vec4(tint,(.16+.5*aSeed.z*aSeed.z+.2*close)*(1.-.75*abs(uSide)*smoothstep(.2,-.5,a.x*sign(uSide)/max(1.,uAspect*.6)))*smoothstep(0.,.08,u)*smoothstep(1.,.92,u)*(1.+uRush.y*2.));vU=vec2(t,position.y);
        gl_Position=vec4(p.x/uAspect,p.y,1.,1.);}`,
    fragmentShader: /* glsl */ `varying vec4 vC;varying vec2 vU;uniform float uHush;
      void main(){float a=vC.a*vU.x*vU.x*(1.-vU.y*vU.y)*smoothstep(1.,.93,vU.x)*max(0.,1.-uHush*1.35);gl_FragColor=vec4(vC.rgb*a,1.);}`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -9;
  return { mesh, dispose() { geo.dispose(); mat.dispose(); } };
}
