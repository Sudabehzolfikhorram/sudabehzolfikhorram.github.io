/**
 * How a person turns round. There are two drawings: one from the front and one from the side. Between them the body is treated as
 * round: at every height the outline goes from the one drawing to the other, and what is drawn on it moves across the way a face
 * or a shirt really does when somebody turns. So both drawings have the same outline all the way, and the change between them is
 * not seen. The numbers are the left and right edge of both drawings, from the soles up, measured on the drawings themselves.
 */
const EDGES = {
  light: { front: [-21, 111, -29, 104, -38, 96, -39, 91, -33, 88, -26, 89, -25, 92, -29, 94, -32, 97, -37, 102, -51, 109, -70, 117, -87, 126, -104, 136, -120, 145, -133, 152, -138, 157, -133, 157, -138, 172, -168, 208, -200, 232, -212, 232, -209, 226, -197, 224, -179, 227, -163, 227, -163, 203, -170, 154, -166, 129, -149, 122, -127, 103, -103, 79, -83, 62], side: [-90, 111, -93, 98, -96, 66, -97, 40, -97, 30, -98, 26, -99, 23, -98, 26, -94, 38, -86, 53, -77, 64, -71, 73, -67, 81, -67, 87, -72, 94, -83, 100, -94, 105, -95, 110, -84, 111, -72, 111, -69, 114, -74, 118, -78, 123, -80, 124, -90, 111, -118, 88, -148, 76, -160, 80, -156, 94, -142, 104, -119, 98, -93, 84, -71, 76] },
  bag: { front: [-21, 111, -29, 104, -38, 96, -39, 91, -33, 88, -26, 89, -25, 92, -29, 94, -32, 97, -37, 102, -51, 109, -70, 117, -87, 126, -104, 136, -120, 145, -152, 152, -203, 157, -236, 157, -243, 172, -241, 208, -232, 232, -219, 232, -209, 226, -197, 224, -179, 227, -163, 227, -163, 203, -170, 154, -166, 129, -149, 122, -127, 103, -103, 79, -83, 62], side: [-90, 111, -93, 98, -96, 66, -97, 40, -97, 30, -98, 26, -99, 23, -98, 26, -94, 38, -86, 53, -77, 64, -71, 73, -67, 81, -67, 87, -72, 94, -83, 100, -107, 105, -139, 110, -157, 111, -159, 111, -156, 114, -150, 118, -142, 123, -127, 124, -113, 111, -123, 88, -148, 76, -160, 80, -156, 94, -142, 104, -119, 98, -93, 84, -72, 76] },
};
const N = 33;
export const edges = (kind: keyof typeof EDGES) => ({ uFront: { value: EDGES[kind].front }, uFlank: { value: EDGES[kind].side } });

/** `uTurned`: how far they are turned (0 to us, 1 to the side), which side (1 or -1), and how much the head goes before the feet. */
export const TURNED = /* glsl */ `uniform vec3 uTurned;uniform vec2 uFront[${N}],uFlank[${N}];varying float vP;
  vec2 turned(vec2 r,float side){
    float at=clamp(r.y/1364.,0.,1.)*${(N - 1).toFixed(1)},part=fract(min(at,${(N - 1).toFixed(1)}-.001));int i=int(min(at,${(N - 1).toFixed(1)}-.001));
    vec2 f=mix(uFront[i],uFront[i+1],part),s=mix(uFlank[i],uFlank[i+1],part);
    float p=clamp(uTurned.x+uTurned.z*(r.y/1364.-.45),0.,1.),a=p*1.5707963,way=uTurned.y;vP=p;
    if(way<0.)s=vec2(-s.y,-s.x);
    float cf=(f.x+f.y)*.5,hf=(f.y-f.x)*.5,cs=(s.x+s.y)*.5,hs=(s.y-s.x)*.5,h=length(vec2(hf*cos(a),hs*sin(a))),c=mix(cf,cs,sin(a)*sin(a));
    float n=side>.5?(r.x*way-cs)/hs:(r.x-cf)/hf,go=side>.5?-way*.42*cos(a):way*.5*sin(a);
    n+=go*max(0.,1.-n*n);
    return vec2(c+h*n,r.y);}`;
