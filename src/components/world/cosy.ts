import * as THREE from "three";
import { damp, smooth } from "./noise";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "", W = 1122, H = 1402;
/** Places on the drawing, in its own pixels: the middle of the headphones, the neck, the cup, the heel and the floor. */
const EAR = [392, 236], CUP = [628, 262], FLOOR = 1330;

/**
 * Sudabeh on a bean bag, listening. The sound leaves the headphones as rings of short, thick strokes, the way the sky turns around
 * the stars in The Starry Night. With music on, a wave runs out through the rings on every beat; without it they only drift.
 */
export function cosy(calm: boolean) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1), plane = new THREE.PlaneGeometry(2, 2);
  const share = { uT: { value: 0 }, uBeat: { value: 0 }, uLive: { value: 0 }, uJoy: { value: 0 }, uShow: { value: 0 } };
  const over = { transparent: true, depthTest: false, depthWrite: false } as const;
  const rings = new THREE.ShaderMaterial({
    ...over, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...share, uSize: { value: new THREE.Vector2(1, 1) }, uEar: { value: new THREE.Vector2() }, uFoot: { value: new THREE.Vector3() }, uUnit: { value: 300 }, uText: { value: new THREE.Vector2(0, 0) } },
    vertexShader: "varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: /* glsl */ `varying vec2 vP;uniform vec2 uSize,uEar,uText;uniform vec3 uFoot;uniform float uT,uBeat,uLive,uJoy,uShow,uUnit;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      // How hard the sound pushes at this distance: a wave that starts at the ear on the beat and runs outwards.
      float push(float r){float p=fract(uBeat-r*.62);return exp(-p*5.)*uLive;}
      // One layer of strokes on rings around a point. Every ring turns at its own pace.
      vec4 strokes(vec2 d,float gap,float seed,float first){
        float r=length(d),a=atan(d.y,d.x),w=v(vec2(cos(a),sin(a))*1.6+seed+uT*.03)-.5;
        r+=w*.10*smoothstep(.1,.9,r)+sin(a*7.+uT*.7+seed*9.)*.012*uLive*smoothstep(.2,.7,r);
        float hit=push(r),q=r/gap,i=floor(q),f=q-i-.5;if(i<first)return vec4(0.);
        float n=floor(6.2831853*(i+.5)*gap/(gap*3.4)),turn=(h(vec2(i,seed))*6.28+uT*(.035+.03*h(vec2(seed,i)))*(mod(i,2.)<1.?1.:.55)*(1.+uLive*.8)/(.4+r));
        float c=(a+3.1415927+turn)/6.2831853*n,k=floor(c),g=c-k-.5;k=mod(k,n);
        float id=h(vec2(k*1.7+seed,i*3.1)),len=.36+.17*id,fat=(.27+.19*h(vec2(i,k)))*(1.+hit*.55);
        // No two strokes of a hand are the same: each sits a little off its ring and leans its own way.
        f+=(h(vec2(k,i*1.9+seed))-.5)*.34+g*(h(vec2(i*2.3,k+seed))-.5)*.62;
        float along=max(0.,abs(g)-len+.12)/.12,across=f/fat+(g*g*4.-.3)*.22;
        float rough=v(vec2(g*n*.5+k*7.,f*13.+i*5.))*.55;
        float m=1.-smoothstep(.62,1.02,sqrt(along*along+across*across)+rough*.5);
        // Paint is thick: every stroke has the lines of the bristles and one side in the light.
        float hair=v(vec2(g*3.+k*11.,f*30.+i*7.)),edge=smoothstep(-.9,.9,across);
        vec3 blue=mix(vec3(.07,.18,.47),vec3(.22,.44,.80),id),sky=vec3(.58,.78,.95),gold=vec3(.96,.74,.30),cream=vec3(1.,.93,.72);
        float band=v(vec2(i*.83+seed,uT*.05));
        vec3 col=mix(blue,sky,smoothstep(.42,.86,band)*.85*step(.25,id));
        col=mix(col,mix(gold,cream,h(vec2(id,2.))*.6),smoothstep(.56,.78,v(vec2(i*1.27+4.+seed+cos(a)*.9,sin(a)*.9+uT*.04)))*step(.3,id));
        col=mix(col,cream,hit*.42*step(.35,id)+uJoy*exp(-pow((r-uJoy*0.-(1.-uJoy)*2.2)*3.,2.))*.8);
        col*=.70+.42*hair;col+=(edge-.5)*-.16*col;
        return vec4(col,1.)*m*(.62+.38*id+hit*.4);}
      void main(){vec2 p=(vP*vec2(.5,-.5)+.5)*uSize;
        vec2 d=(p-uEar)/uUnit;float r=length(d);
        vec4 a=strokes(d,.066,1.7,4.),b=strokes(d,.066*1.37,8.3,3.),b2=strokes(d,.066*.83,5.1,5.);
        vec4 c=a+b*(1.-a.a);c+=b2*(1.-c.a)*.8;
        // The rings are clear around them and thin out into the night, and they stay away from the words.
        float keep=smoothstep(1.62,.42,r)*(.8+.2*push(r));
        keep*=1.-.93*smoothstep(uText.x+90.,uText.x-60.,p.x);
        // The floor under the bean bag carries the sound too.
        vec2 fl=(p-uFoot.xy)/uFoot.z*vec2(1.,4.2);float fr=length(fl);
        vec4 e=vec4(0.);
        if(fr<1.9){e=strokes(fl,.17,4.1,2.)*smoothstep(1.75,.7,fr)*.62;e.rgb*=vec3(.72,.86,1.1);}
        float under=smoothstep(uFoot.y-uFoot.z*.42,uFoot.y-uFoot.z*.08,p.y);
        c=mix(c*keep,e,under);
        // A dark pool right under the bag, so it sits on something.
        float pool=exp(-dot(fl,fl)*1.1)*.72*under;c.rgb*=1.-pool;c.a=max(c.a,pool);
        gl_FragColor=c*uShow;}`,
  });
  const map = { value: null as THREE.Texture | null };
  const body = new THREE.ShaderMaterial({
    ...over, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...share, uMap: map, uAt: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector2(1, 1) }, uSway: { value: 0 }, uNod: { value: 0 }, uTap: { value: 0 }, uBreath: { value: 0 }, uLid: { value: 0 } },
    // They move as a whole, softly: the head follows the beat, the shoulders a little later, and the toes tap.
    vertexShader: /* glsl */ `uniform vec4 uAt;uniform vec2 uSize;uniform float uSway,uNod,uTap,uBreath;varying vec2 vQ;
      vec2 turn(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return vec2(k*p.x-s*p.y,s*p.x+k*p.y)+c;}
      void main(){vec2 q=vec2(uv.x,1.-uv.y)*vec2(${W}.,${H}.);vQ=q;vec2 p=q;
        float up=1.-smoothstep(360.,760.,q.y),head=1.-smoothstep(300.,500.,q.y);
        p=turn(p,vec2(500.,820.),uSway*up);p=turn(p,vec2(520.,430.),uNod*head);
        p.y-=uBreath*(1.-smoothstep(300.,740.,q.y))*3.;
        float toe=smoothstep(1130.,1230.,q.y)*smoothstep(700.,820.,q.x);p=mix(p,turn(p,vec2(735.,1325.),uTap),toe);
        vec2 s=uAt.xy+p*uAt.z;gl_Position=vec4(s/uSize*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`,
    fragmentShader: /* glsl */ `uniform sampler2D uMap;uniform float uT,uLid,uLive,uBeat,uShow;varying vec2 vQ;
      // An eye closes the way a lid does: the skin above it comes down over it, and the lashes lie along its edge.
      vec3 lid(vec2 p,vec2 c,vec2 r,float lean){vec2 d=p-c;d.y+=d.x*lean;float x=d.x/r.x,k=1.-x*x;if(k<=0.)return vec3(p,0.);
        float top=-r.y*k-1.5,low=r.y*.72*k,at=mix(top,low,uLid),far=top-11.;float dark=0.;
        if(d.y>far&&d.y<at)p.y+=mix(far,top-1.,(d.y-far)/(at-far))-d.y;
        dark=exp(-pow((d.y-at)/1.7,2.))*smoothstep(.0,.25,k)*smoothstep(.5,1.,uLid);
        return vec3(p,dark);}
      void main(){vec2 p=vQ,dx=dFdx(vQ)/vec2(${W}.,-${H}.),dy=dFdy(vQ)/vec2(${W}.,-${H}.);float lash=0.;
        if(uLid>.01){vec3 a=lid(p,vec2(509.,193.),vec2(23.,10.),.17);p=a.xy;lash=a.z;a=lid(p,vec2(580.,177.),vec2(18.,9.),.24);p=a.xy;lash+=a.z;}
        vec2 u=vec2(p.x/${W}.,1.-p.y/${H}.);
        vec4 c=textureGrad(uMap,u,dx*.66,dy*.66);if(c.a<.004)discard;vec3 col=c.rgb;
        if(c.a>.95){vec4 b=textureGrad(uMap,u,dx*2.6,dy*2.6);if(b.a>.95)col=clamp(col+(col-b.rgb)*.45,0.,1.);}
        col=mix(col,vec3(.13,.07,.06),lash*.85);
        // Night light on the whole of them, and the sound glows on their edge.
        float y=vQ.y/${H}.,navy=smoothstep(.03,.12,col.b-col.r)*step(col.r,.32);
        col*=mix(vec3(.98,.95,.95),vec3(.72,.78,.95),smoothstep(.25,1.,y));
        col+=navy*vec3(.012,.028,.085);
        vec2 t=1./vec2(${W}.,${H}.);
        float left=textureLod(uMap,u+vec2(-26.,16.)*t,3.).a,right=textureLod(uMap,u+vec2(26.,16.)*t,3.).a,hit=exp(-fract(uBeat-.3)*4.)*uLive;
        col+=(vec3(.95,.72,.34)*(1.-left)*.42+vec3(.36,.60,.98)*(1.-right)*.55)*(.35+.65*dot(col,vec3(.5)))*(1.+hit*.6);
        gl_FragColor=vec4(col,1.)*c.a*uShow;}`,
  });
  const steam = new THREE.ShaderMaterial({
    ...over, blending: THREE.AdditiveBlending, uniforms: { ...share, uAt: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector2(1, 1) } },
    vertexShader: "uniform vec4 uAt;uniform vec2 uSize;varying vec2 vQ;void main(){vQ=uv;vec2 s=uAt.xy+(vec2(uv.x,1.-uv.y)-vec2(.5,1.))*uAt.zw;gl_Position=vec4(s/uSize*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}",
    fragmentShader: /* glsl */ `varying vec2 vQ;uniform float uT,uShow;
      float line(float x,float y,float s){float c=.5+sin(y*5.2-uT*.9+s)*.13*y+sin(y*11.-uT*1.5+s*2.)*.05*y;float w=mix(.018,.085,y);return exp(-pow((x-c-(s-1.)*.035)/w,2.));}
      void main(){float y=vQ.y;float a=(line(vQ.x,y,.4)*.6+line(vQ.x,y,2.1)*.42)*smoothstep(0.,.12,y)*smoothstep(1.,.35,y);gl_FragColor=vec4(vec3(.86,.90,1.)*a*.8*uShow,1.);}`,
  });
  const quad = new THREE.PlaneGeometry(1, 1, 44, 56), meshes = [new THREE.Mesh(plane, rings), new THREE.Mesh(quad, body), new THREE.Mesh(plane, steam)];
  // The steam uses 0 to 1 across the plane as well, so it can share the big one.
  meshes.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = i; scene.add(m); });
  let tempo = 0, beat = 0, sway = 0, live = 0, lid = 0, joy = 0, seen = 0, blink = 3, heard = -1, loud = 0, calmer = 0;
  return {
    scene, cam,
    get here() { return seen > 0.003; },
    async load(renderer: THREE.WebGLRenderer) {
      const t = await new THREE.TextureLoader().loadAsync(`${BASE}/world/cosy.webp`);
      t.premultiplyAlpha = false; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter;
      await renderer.compileAsync(scene, cam);
      renderer.initTexture(t);
      map.value = t;
    },
    /** How fast the song is, in beats a minute. 0: it is quiet. */
    play(bpm: number) { tempo = bpm; },
    /** How loud it is right now, 0 to 1, or below 0 when that is not known. */
    hear(level: number) { heard = level; },
    cheer() { joy = 1; },
    /** `box` is where they sit on the page and `text` the right end of the words next to them, in pixels. */
    step(dt: number, t: number, show: number, vw: number, vh: number, box: { x: number; y: number; w: number; h: number }, text: number) {
      seen = map.value ? damp(seen, show, calm ? 60 : show < seen ? 9 : 5, dt) : 0;
      const on = tempo > 0 && !calm ? 1 : 0;
      live = damp(live, on, 1.8, dt);
      beat += (dt * Math.max(tempo, 30)) / 60 * (0.25 + 0.75 * live);
      joy = Math.max(0, joy - dt * 0.7);
      sway += dt * ((Math.max(tempo, 40) / 60) * Math.PI * 0.5) * (0.3 + 0.7 * live);
      // While a song plays they listen with their eyes closed. Now and then they blink when it is quiet.
      blink -= dt; if (blink < -0.16) blink = 3 + Math.random() * 3;
      lid = damp(lid, on || (blink < 0 && !calm) ? 1 : 0, on ? 3 : 26, dt);
      // They nod where the song really gets louder. If that is not known, on every beat.
      loud = damp(loud, Math.max(0, heard), 14, dt); calmer = damp(calmer, Math.max(0, heard), 1.6, dt);
      const p = beat % 1, dip = heard >= 0 ? Math.max(0, Math.min(1, (loud - calmer) * 3.2 + loud * 0.25)) : Math.exp(-p * 4.2) * (1 - Math.exp(-p * 26)), k = Math.min(box.w / W, box.h / H), x = box.x + (box.w - W * k) / 2, y = box.y + box.h - H * k + (1 - seen) * 40;
      share.uT.value = calm ? 12 : t; share.uBeat.value = beat; share.uLive.value = live; share.uJoy.value = joy; share.uShow.value = seen;
      const u = body.uniforms;
      u.uAt.value.set(x, y, k, 0); u.uSize.value.set(vw, vh); u.uLid.value = smooth(0.02, 0.98, lid);
      u.uSway.value = calm ? 0 : Math.sin(sway) * (0.006 + 0.013 * live); u.uNod.value = calm ? 0 : Math.sin(sway - 0.5) * 0.008 + dip * 0.03 * live;
      u.uTap.value = calm ? 0 : -(1 - Math.min(1, dip * 1.7)) * 0.05 * live; u.uBreath.value = calm ? 0 : Math.sin(t * 1.5);
      const r = rings.uniforms;
      r.uSize.value.set(vw, vh); r.uEar.value.set(x + EAR[0] * k, y + EAR[1] * k); r.uUnit.value = H * k * 0.52; r.uFoot.value.set(x + W * 0.5 * k, y + FLOOR * k, W * k * 0.62); r.uText.value.set(text, 0);
      steam.uniforms.uAt.value.set(x + CUP[0] * k + Math.sin(sway) * 3 * live, y + CUP[1] * k, 150 * k, 260 * k); steam.uniforms.uSize.value.set(vw, vh);
    },
    dispose() { map.value?.dispose(); plane.dispose(); quad.dispose(); rings.dispose(); body.dispose(); steam.dispose(); },
  };
}
