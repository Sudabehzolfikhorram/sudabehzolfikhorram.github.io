import * as THREE from "three";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** The road is a ring of starlight around the dark: its inner edge and its outer edge. */
export const EDGE = 4.2;
const END = 13;
const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

/** The black hole, and the road of star trails around it. The road is gold where somebody has walked. `oil` is the painted sky. */
export async function blackHole(oil: THREE.Texture) {
  const lines = await new THREE.TextureLoader().loadAsync(`${BASE}/world/trails.webp`);
  lines.wrapS = THREE.RepeatWrapping; lines.wrapT = THREE.MirroredRepeatWrapping; lines.anisotropy = 6;
  const root = new THREE.Group(), ring = new THREE.Group(), road = new THREE.ShaderMaterial({
    ...OVER,
    uniforms: { uLines: { value: lines }, uPaint: { value: oil }, uT: { value: 0 }, uGone: { value: 0 }, uShow: { value: 0 }, uReading: { value: 1 } },
    vertexShader: "varying vec3 vP;varying vec4 vS;void main(){vP=position;vS=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vS;}",
    fragmentShader: /* glsl */ `uniform sampler2D uLines,uPaint;uniform float uT,uGone,uShow,uReading;varying vec3 vP;varying vec4 vS;
      // Along the road and across it. The derivatives are worked out by hand, so there is no seam where the ring closes.
      vec4 along(sampler2D map,float n,float wide,float slide,vec2 p,float r){
        float t=atan(p.x,p.y);vec2 dx=dFdx(p),dy=dFdy(p);float k=n/6.28319;
        vec2 gx=vec2((p.y*dx.x-p.x*dx.y)/(r*r)*k,dot(p,dx)/r/wide),gy=vec2((p.y*dy.x-p.x*dy.y)/(r*r)*k,dot(p,dy)/r/wide);
        return textureGrad(map,vec2(t*k+slide,(r-${EDGE})/wide),gx,gy);}
      void main(){vec2 p=vP.xz;float r=length(p),out_=r-${EDGE},t=atan(p.x,p.y);
        float light=exp(-max(0.,out_)*1.15)*1.9+exp(-max(0.,out_)*.33)*.55;
        vec3 fine=along(uLines,5.,1.4,uT*.0022,p,r).rgb*1.15+along(uLines,3.,2.2,uT*.0035+.37,p,r).rgb*.9;
        vec3 oil=along(uPaint,4.,7.,uT*.0016,p,r).rgb;
        float wet=smoothstep(.1,1.1,out_)*(1.-smoothstep(3.2,6.5,out_))*(.55+.45*sin(t*3.+r*.8+uT*.05));
        float been=smoothstep(-.05,.1,t)*(1.-smoothstep(uGone-.03,uGone+.02,t))*exp(-max(0.,out_)*.62);
        vec3 col=fine*light+oil*oil*wet*.5*vec3(.75,.85,1.15);
        col=mix(col,(dot(col,vec3(.4))*1.25+.10*light)*vec3(1.,.77,.36),been*.86);
        float rim=exp(-abs(out_)*16.)+.42*exp(-abs(out_-.05)*4.6);
        col+=rim*mix(vec3(.60,.80,1.),vec3(1.,.82,.45),been)*1.05;
        float inside=1.-smoothstep(-.06,.02,out_),fade=1.-smoothstep(${(END - 6).toFixed(1)},${END.toFixed(1)},r);
        col*=(1.-inside)*fade+inside*exp(out_*5.5)*.55;
        // Quiet under the words.
        float x=vS.x/vS.w,calm_=mix(1.,.13+.87*smoothstep(-.17,.32,x),uReading);
        gl_FragColor=vec4(col*calm_*uShow*.92,max(inside*.9,fade*.72*exp(-max(0.,out_)*.18))*uShow);}`,
  }), ground = new THREE.PlaneGeometry(END * 2.2, END * 2.2).rotateX(-Math.PI / 2), floor = new THREE.Mesh(ground, road);
  floor.renderOrder = 0.4;
  ring.add(floor);

  // Dust that has lifted off the road and falls slowly inwards.
  const N = 420, spot = new Float32Array(N * 3), kind = new Float32Array(N), motes = new THREE.BufferGeometry();
  let seed = 31;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const a = rnd() * 6.283, r = EDGE + 0.1 + rnd() ** 1.7 * 5; spot.set([Math.sin(a) * r, rnd() ** 2 * 1.5, Math.cos(a) * r], i * 3); kind[i] = rnd(); }
  motes.setAttribute("position", new THREE.BufferAttribute(spot, 3));
  motes.setAttribute("aKind", new THREE.BufferAttribute(kind, 1));
  const dust = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uShow: { value: 0 } },
    vertexShader: "attribute float aKind;uniform float uT,uPx;varying float vA;void main(){vec3 p=position;float fall_=fract(aKind*13.+uT*.012*(.5+aKind)),r0=length(p.xz),r1=mix(r0,1.4,fall_*fall_),turn_=(fall_*fall_)*2.2;p.xz=mat2(cos(turn_),sin(turn_),-sin(turn_),cos(turn_))*p.xz*(r1/r0);p.y=mix(p.y,.45,fall_*fall_);p.y+=sin(uT*(.2+aKind*.5)+aKind*40.)*.09;vec4 c=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;gl_PointSize=clamp((3.+aKind*9.)/-c.z*3.,1.2,7.)*uPx;vA=smoothstep(0.,.08,fall_)*smoothstep(1.,.86,fall_)*(.25+.55*fract(aKind*7.)*(.6+.4*sin(uT*(1.+aKind)+aKind*50.)));}",
    fragmentShader: "varying float vA;uniform float uShow;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,.87,1.)*exp(-r*r*4.)*vA*uShow*(1.-smoothstep(.8,1.,r)),1.);}",
  }), specks = new THREE.Points(motes, dust);
  specks.renderOrder = 0.6;
  ring.add(specks);

  // The shadow of whoever walks there, pointing away from the light.
  const cast = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), shadow = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uShow: { value: 0 } },
    vertexShader: "varying vec2 vP;void main(){vP=vec2(position.x*2.,position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 vP;uniform float uShow;void main(){float w=mix(.30,.95,vP.y),a=(1.-smoothstep(w*(.35-.3*vP.y),w,abs(vP.x)))*pow(1.-vP.y,1.4)*smoothstep(0.,.02,vP.y);gl_FragColor=vec4(.01,.03,.1,a*.62*uShow);}",
  }), shade = new THREE.Mesh(cast, shadow);
  shade.position.set(-0.03, 0.004, EDGE + 0.17);
  shade.scale.set(0.46, 1, 2.6);
  shade.rotation.y = -0.2;
  shade.renderOrder = 0.7;
  root.add(ring, shade);
  return {
    root, ring, shade: shadow, road,
    /** A smaller hole for a narrow window, so all of it can be seen. The shadow keeps its size. */
    scale(k: number) { root.scale.setScalar(k); shade.scale.set(0.46 / k, 1, 1.9 / k); road.uniforms.uReading.value = k < 1 ? 0 : 1; if (k === 1) shade.scale.z = 2.6; },
    /** `angle` is how far round the road we are. */
    step(angle: number, t: number, show: number, px: number) {
      ring.rotation.y = -angle;
      road.uniforms.uGone.value = Math.min(3, angle);
      road.uniforms.uT.value = dust.uniforms.uT.value = t;
      road.uniforms.uShow.value = dust.uniforms.uShow.value = shadow.uniforms.uShow.value = show;
      dust.uniforms.uPx.value = px;
    },
    dispose() { for (const x of [lines, road, ground, motes, dust, cast, shadow]) x.dispose(); },
  };
}
