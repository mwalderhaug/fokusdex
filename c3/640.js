'use strict';
/* Fokusdex – Virizion (640): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(640) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:640a'  PINWHEEL FOREST. En lysning i gammel skog, om dagen. Høye stammer står i grønn dis bak hverandre, og mellom dem faller sollyset i stråler. Virizion står på
              en mosegrodd helle ved bekken, mot det lyse i skogen bak (den grønne skikkelsen mot lys dis). Bekken renner over steiner foran henne og videre mot
              oss: klart, grunt vann med glitter og små stryk. Bregner og mose dekker skogbunnen, og blader og pollen svever i lyset.
              Stedet slår til (Life Spring): lyset stiger fra skogbunnen og bekken rundt henne og trekker inn i henne (skogen gir henne krefter).
              Fase 2: vinden kommer i en ring ut fra henne, bladene virvler opp fra skogbunnen i en spiral og samler seg til et bladsverd som står over henne,
              stammene mørkner, lyset blir skarpere og grønnere, og resten av kampen går bladene i en virvel rundt sverdet.
   1 enhet ≈ 0,4 m. Plassen (der hun står) er origo, skogbunnen er y = 0. Kameraet står i brysthøyde og ser mot −z og litt mot +x. Sola står høyt bak til venstre.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 640, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]], azOf = xs => VIEW.a + Math.atan((xs - 256) / fpx), DH = VIEW.prj(0, 0, 0)[2];
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const ROCK = [[1.4, -0.6, 6.2, 3.2, -0.25]], SUNX = 250, SUNY = 20;
  /* Bekken: en stripe langs en knekklinje [x i bildet, y i bildet, halv bredde], fra skogen bak til venstre, foran henne og ut til høyre mot oss. */
  const BEKK = [[70, 150, 3.4], [214, 178, 2.6], [300, 214, 2.2], [400, 228, 2.4], [520, 236, 2.8], [700, 262, 3.4]].map(([xs, ys, w]) => { const p = gnd(xs, ys); return [p[0], p[1], w]; });
  const bekkD = (x, z) => { let best = -1e9; for (let i = 0; i < BEKK.length - 1; i++) { const a = BEKK[i], b = BEKK[i + 1], bx = b[0] - a[0], bz = b[1] - a[1], k = c01(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz)), d = Math.hypot(x - a[0] - bx * k, z - a[1] - bz * k); best = max(best, mix(a[2], b[2], k) - d); } return best; };
  const BEKKFN = 'vec3 bekkD(vec2 p){ float m = -1e9; vec2 fl = vec2(1., 0.); ' + BEKK.slice(0, -1).map((a, i) => { const b = BEKK[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return `{ vec2 a = vec2(${f2(a[0])}, ${f2(a[1])}), ba = vec2(${f2(b[0] - a[0])}, ${f2(b[1] - a[1])}); float k = clamp(dot(p - a, ba) / dot(ba, ba), 0., 1.), d = mix(${f2(a[2])}, ${f2(b[2])}, k) - length(p - a - ba * k); if (d > m) { m = d; fl = vec2(${f2((b[0] - a[0]) / l)}, ${f2((b[1] - a[1]) / l)}); } }`; }).join(' ') + ' return vec3(m, fl); }';
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';
  const inShape = (L, x, z, grow) => { for (const [cx, cz, rx, rz, a] of L) { const dx = x - cx, dz = z - cz, qx = (cos(a) * dx + sin(a) * dz) / (rx + grow), qz = (-sin(a) * dx + cos(a) * dz) / (rz + grow); if (qx * qx + qz * qz < 1) return true; } return false; };
  const GAP = gnd(312, 240);

  /* ---------- GLSL ---------- */
  /* Skogen bak: lys, grønn dis (lysest bak henne og der sola står), tre lag stammer (de fjerneste bleke og tynne, de nærmeste mørke), og løvtaket øverst med lyse
     gløtt. uSt = (raseriet, tiden, 0, 0): i raseriet mørkner stammene og løvet, og lyset blir skarpere. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt;
float sq(float x){ return x * x; }
float stamme(float az, float fq, float sd, float wd){ float x = az * fq + sd, c = floor(x), f = fract(x) - .5, o = (hs(c * 13.7 + sd) - .5) * .5, w = wd * (.5 + hs(c * 7.1 + sd * 3.)); return (1. - smoothstep(w * .8, w, abs(f - o))) * step(.3, hs(c * 3.3 + sd)); }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.), dl = az - (${f2(azOf(400))}), ds = az - (${f2(azOf(SUNX))});
  vec3 col = mix(vec3(.66, .86, .50), vec3(.30, .54, .30), smoothstep(-.02, .36, e)) * (1. - .2 * rg) + vec3(.34, .30, .10) * exp(-dl * dl * 9.) * exp(-eh * 3.) + vec3(.5, .48, .22) * exp(-ds * ds * 14. - sq(e - .2) * 30.);
  float n = texture2D(uTex, vec2(az * .8, e * 1.6), bias).r; col *= .82 + .36 * n;
  col = mix(col, mix(vec3(.38, .58, .36), vec3(.20, .36, .24), rg), stamme(az, 46., 1., .12) * .55);                                                    /* fjerne stammer i disen */
  col = mix(col, mix(vec3(.20, .34, .22), vec3(.09, .17, .13), rg), stamme(az, 23., 5., .14) * .8);
  col = mix(col, mix(vec3(.085, .14, .10), vec3(.035, .06, .05), rg), stamme(az + .01 * sin(e * 9.), 9.5, 9., .17) * (1. - .9 * exp(-dl * dl * 30.)));          /* nære stammer, aldri rett bak henne */
  float lv = texture2D(uTex, vec2(az * 1.9 + uSt.y * .004, e * 2.6), bias).g * .6 + texture2D(uTex, vec2(az * 5.3, e * 7. + uSt.y * .006), bias).b * .4, tak = smoothstep(.10, .30, e + (lv - .5) * .22);
  col = mix(col, mix(vec3(.10, .24, .09), vec3(.30, .52, .16), smoothstep(.5, .85, lv)) * (1. - .45 * rg), tak * .93);                                   /* løvtaket */
  col += vec3(1., .98, .78) * smoothstep(.70, .88, lv) * tak * (.5 + .5 * exp(-ds * ds * 6.)) * .55;                                                   /* gløtt av himmel i løvet */
  if (e < 0.) col = mix(vec3(.16, .26, .12), col, .3);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Skogbunnen: mose og løv med solflekker som flytter seg, hella hun står på, og bekken: klart, grunt vann over småstein som renner langs løpet, med glitter,
     stryk rundt steinene og lyse bredder. uRing = ringer i bekken. uLf = (lyset som stiger fra bunnen 0–1, radien) når skogen gir henne krefter. */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uRing[2], uLf;
${CO}
${SKYFN}
${BEKKFN}
${shapeFn('rockM', ROCK, 0.86)}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b; vec3 bk = bekkD(p); float bd = bk.x + (n2 - .5) * .9, rk = rockM(p, (n1 - .5) * .34 + (n2 - .5) * .12);
  float sol = smoothstep(.52, .74, texture2D(uTex, p * .035 + vec2(uTime * .003, uTime * .002)).g * .7 + n1 * .3) * (1. - .5 * uSt.x);                 /* solflekker gjennom løvet */
  vec3 mose = mix(vec3(.060, .135, .050), vec3(.165, .290, .090), n2) * (.75 + .5 * n3), lov = mix(vec3(.20, .15, .07), vec3(.36, .27, .11), n3), alb = mix(mose, lov, smoothstep(.55, .75, n1 * .6 + n3 * .4) * .6);
  float st = texture2D(uTex, vec2(dot(p, vec2(.31, .12)) * .42 + n1 * .5, dot(p, vec2(-.12, .31)) * .07)).b; vec3 stone = mix(vec3(.17, .19, .17), vec3(.36, .38, .33), st) * (.8 + .4 * n3); stone = mix(stone, mose * 1.2, smoothstep(.45, .7, n2) * .7);
  alb = mix(alb, stone, rk); vec3 col = alb * (uShC + uKeyC * (.25 + .9 * sol));
  if (bd > -.5) { vec2 fl = bk.yz, q = vec2(dot(p, fl), dot(p, vec2(-fl.y, fl.x))); vec3 v = voro(p * 1.5); float peb = smoothstep(.02, .14, v.y - v.x);
    vec3 bunn = mix(vec3(.16, .17, .13), vec3(.42, .42, .34), v.z) * (.5 + .5 * peb) * (uShC + uKeyC * (.4 + .6 * sol));
    float fw = texture2D(uTex, vec2(q.x * .16 - uTime * .22, q.y * .5)).g, fw2 = texture2D(uTex, vec2(q.x * .4 - uTime * .5, q.y * 1.3 + .3)).b; vec2 g = vec2(0.);
    for (int i = 0; i < 2; i++) { vec2 dd = p - uRing[i].xy; float l = length(dd), x = (l - uRing[i].z) / (.12 + uRing[i].z * .06), e = exp(-x * x) * uRing[i].w; g += dd / max(l, 1e-3) * e * sin(x * 2.6); }
    vec3 N = normalize(vec3((fw - .5) * .34 + g.x * .5, 1., (fw2 - .5) * .34 + g.y * .5)), V = normalize(cameraPosition - vW), R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 3.);
    vec3 vann = mix(bunn * vec3(.72, .95, .86), min(skyCol(R, 1.5), vec3(1.3)), mix(.16, .9, fr));
    float skum = smoothstep(.62, .82, fw2 * .6 + (1. - peb) * step(.82, v.z) * .7) * smoothstep(.3, 1.2, bd) + step(.955, h21(floor(vec2(q.x * 3. - uTime * 3., q.y * 9.)))) * (.4 + .6 * sol);
    vann += vec3(.95, 1., .92) * skum * (uShC * .8 + uKeyC * .7); col = mix(col, vann, smoothstep(-.5, .25, bd)); col *= 1. - .4 * smoothstep(-1.3, -.5, bd) * (1. - smoothstep(-.5, -.3, bd)); }
  float dh = length(p - vec2(0., .6)); col += vec3(.62, 1., .46) * uLf.x * (exp(-sq((dh - uLf.y) / 1.6)) * .5 + exp(-dh * dh / 60.) * .12) * (.6 + .8 * n3);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Bregnene: lave, brede tuster (aP = x, z, høyde, frø; aQ = bredden). Vinden og ringene bøyer dem. */
  const VS_GRS = `attribute vec4 aP; attribute float aQ; varying vec3 vW; varying vec3 vI; uniform vec4 uWd, uGu[2]; uniform float uTime;
float sq(float x){ return x * x; }
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ; vec2 b = aP.xy; float h = position.y, H = aP.z;
  float wv = sin(dot(b, uWd.xy) * .2 - uTime * 1.6 + sin(b.y * .09 + uTime * .3) * 2.) * .5 + .5, sw = sin(uTime * (1.5 + fract(sd * 3.)) + sd * 40.); vec2 bend = uWd.xy * uWd.z * (.3 + .8 * wv + .2 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-sq((r - uGu[i].z) / (3. + r * .06))); }
  vec3 w = vec3(b.x, 0., b.y) + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .32, bend.y) * h * h * H; vW = w; vI = vec3(h, sd, wv); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec3 vI; uniform sampler2D uTex; uniform vec4 uSt2;
${CO}
void main(){ float h = vI.x, sd = vI.y, sol = smoothstep(.52, .74, texture2D(uTex, vW.xz * .035 + vec2(uTime * .003, uTime * .002)).g * .7 + texture2D(uTex, vW.xz * .05).r * .3) * (1. - .5 * uSt2.x);
  vec3 alb = mix(vec3(.030, .085, .030), mix(vec3(.16, .40, .10), vec3(.30, .52, .14), fract(sd * 5.3)), smoothstep(.05, .9, h)) * (.8 + .34 * fract(sd * 9.1));
  vec3 col = alb * (uShC * .9 + uKeyC * (.25 + .9 * sol) * (.6 + .5 * h)) + vec3(.6, .9, .3) * sol * smoothstep(.5, 1., h) * .16;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Stammene nær oss og steinene i bekken */
  const FS_TRE = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec4 uSt2;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float an = atan(N.z, N.x), bark = texture2D(uTex, vec2(an * .6, vW.y * .05)).b, n = texture2D(uTex, vec2(an * 1.7 + 3., vW.y * .16)).g;
  vec3 alb = mix(vec3(.060, .050, .040), vec3(.20, .16, .11), bark) * (.7 + .5 * n); alb = mix(alb, vec3(.10, .24, .07), smoothstep(7., 0., vW.y) * smoothstep(.35, .7, n + .15));
  vec3 col = alb * (uShC * 1.1 + uKeyC * (max(dot(N, uKey), 0.) * .9 + .1)) * (1. - .45 * uSt2.x) + uKeyC * vec3(.8, 1., .5) * pow(1. - max(dot(N, V), 0.), 2.5) * .22;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const FS_STEIN = `varying vec3 vW, vN; uniform sampler2D uTex;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .4)); float n = texture2D(uTex, vW.xz * .4 + vW.y * .3).g;
  vec3 alb = mix(vec3(.17, .19, .17), vec3(.38, .40, .35), n); alb = mix(alb, vec3(.12, .28, .08), smoothstep(.2, .8, N.y) * smoothstep(.35, .6, n)); gl_FragColor = vec4(mix(alb * (uShC + uKeyC * (max(dot(N, uKey), 0.) + .15)), uFogC, fogK(vW)), 1.); }`;
  /* Bladsverdet (fase 2): en klinge av blader og lys som står på skrå over henne. aS = (langs klingen 0–1, kanten −1..1). uSv = (hvor langt den er vokst 0–1, styrken, tiden). */
  const VS_SV = `attribute vec2 aS; varying vec2 vS; varying float vZ; uniform vec4 uSv; uniform vec3 uHome;
void main(){ float s = aS.x * uSv.x, wd = (1.05 * sin(min(aS.x * 2.4, 1.) * 1.5708) * (1. - smoothstep(.6, 1., aS.x))) * (.6 + .4 * uSv.x);
  vec3 ax = normalize(vec3(${f2(RT[0] * 0.75)}, 1., ${f2(RT[1] * 0.75)})), sd = normalize(vec3(${f2(RT[0])}, -.75, ${f2(RT[1])})); vec3 p = uHome + ax * s * 7.6 + sd * aS.y * wd; vS = aS; vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_SV = `varying vec2 vS; varying float vZ; uniform sampler2D uTex; uniform vec4 uSv;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float ed = 1. - abs(vS.y), n = texture2D(uTex, vec2(vS.x * 2.6 - uSv.z * .5, vS.y * .5 + .3)).g, n2 = texture2D(uTex, vec2(vS.x * 7. - uSv.z * 1.1, vS.y * 1.3)).b, rib = 1. - smoothstep(.0, .06, abs(vS.y));
  float a = smoothstep(0., .25, ed) * (.55 + .45 * smoothstep(.3, .6, n * .6 + n2 * .4)) * uSv.y * fxSoft(vZ, .4); if (a < .004) discard;
  vec3 c = mix(vec3(.16, .52, .12), vec3(.56, .92, .30), smoothstep(.3, .9, ed + (n2 - .5) * .5)) + vec3(.9, 1., .6) * rib * .7; gl_FragColor = vec4(c * a * (uShC * .6 + uKeyC * .6 + .35), a * .85); }`;

  const tuft = T => { const P = [], blade = (a, lean) => { const c = cos(a), s = sin(a), q = [[-0.16, 0], [0.16, 0], [-0.22, 0.5], [0.22, 0.5], [-0.14, 0.8], [0.14, 0.8], [0, 1]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5], [4, 5, 6]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.5); blade(2.1, 0.6); blade(4.2, 0.55); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#2c5226'); gr.addColorStop(0.32, '#a8d27a'); gr.addColorStop(0.36, '#3a5a26'); gr.addColorStop(1, '#16260e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    C.blob(400, 100, 150, '#e8f0a0', 0.4, 1, 0.9); C.lightSet({ amb: '#e8f0d8', sat: 1.03, lift: '#101a0c', rim: [{ col: '#f4ffc0', dx: -0.6, dy: 1, a: 0.45 }] });
    C.contact(S.foe[0], S.foe[1] + 1, 60 * S.fk, { a: 0.42, col: '#061006', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#061006', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.13, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'wind'], [0.5, 'sfx', 'Synthesis']] }, rage: { len: 2.4, cues: [[0, 'rumble'], [0.5, 'wind'], [0.5, 'sfx', 'Leaf Storm'], [0.8, 'cry'], [1.7, 'sfx', 'Leaf Blade']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#f0ffc0', glow: '#000000', fog: '#7fae6a', glowH: 1, ink: '#0a140a' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)) }; S.RU = { uTex: F.U.uTex, uSt2: SU.uSt };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.GU = Object.assign({ uRing: K.uv([0, 1].map(() => V4(0, 0, 0, 0))), uLf: K.uv(V4(0, 0, 0, 0)) }, SU); add(new T.Mesh(new T.PlaneGeometry(1600, 1600).rotateX(-PI / 2), K.shader(VS_W, FS_GND, S.GU)));
      /* Stammene nær oss: [x i bildet, avstand, radius]. Aldri bak henne. Og steinene i og ved bekken. */
      { const mat = K.shader(VS_W, FS_TRE, S.RU); for (const [xs, D, r] of [[26, 44, 2.6], [150, 80, 2.2], [246, 120, 2.4], [506, 60, 2.4], [90, 130, 2], [300, 170, 2.2], [470, 150, 2.1], [-30, 70, 2.6], [200, 210, 2.2]]) { const p = at(xs, D), m = add(new T.Mesh(new T.CylinderGeometry(r * 0.82, r * 1.15, 90, 12, 1, true).translate(0, 44, 0), mat)); m.position.set(p[0], 0, p[1]); m.rotation.y = xs; } }
      { const mat = K.shader(VS_W, FS_STEIN, { uTex: F.U.uTex }, { side: T.DoubleSide });
        for (const [xs, ys, r, sd] of [[300, 215, 0.6, 3], [330, 222, 0.42, 5], [402, 230, 0.7, 8], [452, 226, 0.45, 11], [500, 238, 0.8, 14], [244, 190, 0.7, 17], [190, 176, 0.9, 21], [30, 240, 1.6, 24], [110, 196, 1.2, 27], [476, 200, 1.1, 31]]) { const p = gnd(xs, ys), m = K.boulder(r, sd, { d: 2, j: 0.2, sy: 0.7, flat: 1, mat }); m.position.set(p[0], -0.08, p[1]); m.rotation.y = sd * 1.7; add(m); } }
      { const A = [], Q = []; let n = 0;
        for (let D = 8.5, r = 0; D < 150 && n < 4200; r++) { const sp = 1.0 * (1 + D / 46), wd = 0.95 * (1 + D / 52), x0 = -40 - D * 0.62, x1 = 40 + D * 0.62;
          for (let xs = x0 + rnd(r, 1) * wd; xs < x1 && n < 4200; xs += wd * (0.75 + 0.5 * rnd(n + r * 977, 2))) { const j = (rnd(n, 3) - 0.5) * sp * 0.5, p = [CAM.cp[0] + FW[0] * (D + j) - FW[1] * xs, CAM.cp[2] + FW[1] * (D + j) + FW[0] * xs];
            if (bekkD(p[0], p[1]) > -0.9 || inShape(ROCK, p[0], p[1], 0.1 + 0.5 * rnd(n, 4)) || rnd(n, 8) < 0.25) continue;
            let H = (0.55 + 0.75 * rnd(n, 5)) * (1 + D / 200); const sx = 256 + fpx * xs / (D + j); if (sx > 286 && sx < 500 && D + j < DH) H = min(H, CAM.cp[1] * (1 - (D + j) / DH) * 0.82 + 0.12); if (H < 0.25) continue;
            A.push(p[0], p[1], H, rnd(n, 6)); Q.push(0.9 + D / 30); n++; }
          D += sp; }
        const g = tuft(T); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 1)); g.instanceCount = n;
        S.GRU = Object.assign({ uWd: K.uv(V4(-RT[0], -RT[1], 0.12, 0)), uGu: K.uv([0, 1].map(() => V4(0, 0, 0, 0))) }, S.RU); add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, S.GRU, { side: T.DoubleSide }))); }
      /* Bladsverdet */
      { const n = 60, P3 = [], S2 = [], I = []; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { P3.push(0, 0, 0); S2.push(i / n, e); } for (let i = 0; i < n; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P3), 3)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(S2), 2)); g.setIndex(I);
        S.VU = { uSv: K.uv(V4(0, 0, 0, 0)), uHome: K.uv(new T.Vector3(RT[0] * 0.6, 2.7, RT[1] * 0.6 - 1.4)) }; S.sverd = new T.Mesh(g, F.mat(VS_SV, FS_SV, S.VU, { lag: 2 })); F.inn(S.sverd, 2, 26); }
      /* Lufta: blader som svever, pollen i lyset, damp over bekken, og (i fase 2) bladene som virvler opp og går rundt sverdet. */
      S.blad = F.korn('blader', { n: 34, seed: 5, kilde: { p: [14, 9, -2], r: [26, 5, 16], form: 'boks' }, fart: { dir: [-RT[0], -0.5, -RT[1]], v: [0.6, 1.8], spre: 0.7 }, liv: [6, 11], g: 0.5, drag: 0.9, vind: [-RT[0] * 0.8, 0, -RT[1] * 0.8], turb: [1.3, 0.3, 0.35, 0.5], str: [0.08, 0.17], farger: ['#e6f09a', '#7fb43a', '#3c7a22', '#12300c'], lys: 1.5, gulv: 0, skli: 0.5, naer: [3, 8] });
      S.pollen = F.korn('stov', { n: 110, seed: 21, kilde: { p: [2, 4, -2], r: [22, 4, 14], form: 'boks' }, fart: { v: [0.03, 0.25], spre: 3.2 }, liv: [5, 10], str: [0.025, 0.06], farger: ['#ffffe8', '#f0f4a8', '#b8d060', '#3a5a1c'], glo: 0.75, kjol: 0.4, a: 0.8 });
      S.damp = F.slor('damp', { modus: 'drift', n: 8, seed: 6, midt: [BEKK[2][0], 0.9, BEKK[2][1]], boks: [44, 1, 18], str: [1.6, 3.2], liv: [6, 10], vind: [RT[0] * 0.5, 0, RT[1] * 0.5], farge: '#eef8e0', skygge: '#8fb08a', a: 0.16, naer: [6, 16] });
      S.virvel = F.korn('blader', { n: 130, seed: 9, loop: 1, liv: [2.2, 3.6], kilde: { p: [0, 0.2, 0.4], r: [7.5, 0.2, 5.5], form: 'skive' }, fart: { dir: [0, 1, 0], v: [2.4, 5.2], spre: 0.5 }, g: -0.6, drag: 0.5, vind: [-RT[0] * 0.4, 0, -RT[1] * 0.4], turb: [1.8, 0.35, 0.9, 0.5], sug: { til: [RT[0] * 3.4, 6.4, RT[1] * 3.4 - 1.4], k: 1.6 }, str: [0.08, 0.2], spinn: 7, farger: ['#f0ffa0', '#8fd040', '#3c8a22', '#12300c'], lys: 1.7, a: 0, t0: 1e9, naer: [3, 8] });
      S.lys = F.korn('stov', { n: 90, seed: 31, kilde: { p: [0, 0.2, 0.6], r: [9, 0.2, 6.5], form: 'skive' }, fart: { dir: [0, 1, 0], v: [1.2, 3], spre: 0.3 }, liv: [1.2, 2.2], str: [0.04, 0.09], sug: { til: [0, 2.6, 0.2], k: 1.8 }, farger: ['#f8ffd8', '#c8f070', '#7fd040', '#1c4a12'], glo: 1.1, kjol: 0.5, a: 0.9, t0: -1e5 });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z];
      S.kast = F.ring('dis', { p: [0, 0, 0.4], R: 22, hoyde: 1.4, tf: 0.9, t0: 1e9, n: 12, liv: [2.2, 3.6], farge: '#e8f4d0', skygge: '#8fb08a' }); S.kast.front.u.uA.value = 0.3; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      const wr = out < 0 ? 0 : sm5((out - 0.5) / 1.4), gust = 0.5 + 0.5 * sin(t * 0.57) * sin(t * 0.21 + 1), hz = fh < 2 ? Math.exp(-fh / 0.5) : 0, lf = fa >= 0 && fa < 3.2 ? sm5(fa / 0.5) * (1 - sm5((fa - 2.2) / 1)) : 0;
      /* Bladene virvler opp fra brølet (0,5 s) og suges mot sverdet, som vokser fram fra 1,5 s og blir stående. Det puster med vinden og blusser når hun blir truffet. */
      const sv = out < 1.5 ? 0 : sm5((out - 1.5) / 1.3); S.VU.uSv.value.set(sv, sv * (0.85 + 0.1 * sin(t * 2.3) + 0.3 * hz), t, 0); S.sverd.visible = sv > 0.004;
      S.virvel.sett({ a: out >= 0.5 ? 1 : 0 }); S.virvel.o3.visible = out >= 0.5; S.virvel.t0(out >= 0.5 ? t - (out - 0.5) : 1e9);
      S.kast.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.kast.front.o3.visible = out >= 0.5 && out < 5; if (S.kast.rusk) S.kast.rusk.o3.visible = out >= 0.5 && out < 5;
      /* Skogen gir henne krefter: lyset stiger fra bunnen i en ring som trekker seg inn mot henne. */
      S.GU.uLf.value.set(lf + 0.25 * hz, fa >= 0 ? mix(11, 1.5, sm5(fa / 2.2)) : 3, 0, 0); S.lys.t0(fa >= 0.3 && fa < 3 ? t - (fa - 0.3) : -1e5);
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0, wk = 0.12 + 0.08 * gust + 0.6 * wr + (out >= 0.5 && out < 2.4 ? 0.6 * Math.exp(-(out - 0.5) / 0.6) : 0);
      S.GRU.uWd.value.z = wk; S.GRU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 2 + 22 * h[2] : 0, hk ? 0.8 * (1 - h[2] / 2) : 0); S.GRU.uGu.value[1].set(0, 0.6, fh < 2 ? 1 + 14 * fh : out >= 0.5 && out < 2.5 ? 1 + 22 * (out - 0.5) : 0, fh < 2 ? 1.0 * (1 - fh / 2) : out >= 0.5 && out < 2.5 ? 1.4 * (1 - (out - 0.5) / 2) : 0);
      S.GU.uRing.value[0].set(BEKK[2][0], BEKK[2][1], fh < 2 ? 0.4 + 6 * fh : 0, fh < 2 ? 1.2 * (1 - fh / 2) : 0); S.GU.uRing.value[1].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 0.4 + 6 * h[2] : 0, hk ? 1 - h[2] / 2 : 0);
      S.blad.sett({ a: 1 }); S.pollen.sett({ a: 0.8 * (1 - 0.4 * rg) }); S.damp.sett({ a: 0.16 * (1 - 0.6 * wr) });
      /* Lyset: dagslys gjennom løvet, varmt og grønt. I raseriet mørkner skogen litt og lyset blir skarpere (mer kontrast), så sverdet og solflekkene står fram. */
      SU.uSt.value.set(rg, t, 0, 0);
      U.uKey.value.set(-0.4, 0.8, -0.35).normalize(); U.uKeyC.value.setRGB(mix(0.95, 0.86, rg), mix(0.92, 0.98, rg), mix(0.62, 0.5, rg)); U.uShC.value.setRGB(mix(0.30, 0.15, rg), mix(0.40, 0.25, rg), mix(0.26, 0.17, rg));
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(40, 260, 0.82); U.uFogC.value.setRGB(mix(0.50, 0.26, rg), mix(0.68, 0.44, rg), mix(0.42, 0.26, rg));
      F.lys(0, [0, 2.4, 0.6], '#c8ff80', 8, 0.9 * lf + 0.5 * hz + 0.5 * sv); F.lys(1, [RT[0] * 3.4, 6.4, RT[1] * 3.4 - 1.4], '#d8ff90', 9, 1.1 * sv);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.wr = wr; S.hz = hz; S.lf = lf; S.sv = sv; S.out = out; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, wr = S3.wr || 0, hz = S3.hz || 0, lf = S3.lf || 0, sv = S3.sv || 0, out = S3.out == null ? -1 : S3.out;
      C.lightSet({ amb: C.blend('#eef4e0', '#d4e6c8', rg), sat: 1.05, lift: C.blend('#141e10', '#0a140c', rg),
        lights: [{ col: '#fff8c0', a: 0.12, h: 0.6, top: 1 }, { col: '#c8ff80', a: 0.22 * lf + 0.12 * hz + 0.12 * sv, h: 0.4 }], rim: [{ col: '#f8ffc8', dx: ASJ ? 0.6 : -0.6, dy: 1, a: 0.5 }, { col: '#bfff80', dx: 0, dy: -1, a: 0.4 * lf + 0.14 * sv }],   /* asj: solkanten fra venstre, der sola og strålene står (SUNX, SUNY; før dx −0,6) */
        me: { amb: C.blend('#e4ecd6', '#c8dcbe', rg), lights: [{ col: '#fff8c0', a: 0.1, h: 0.6, top: 1 }], rim: [{ col: '#f8ffc8', dx: -0.6, dy: 1, a: 0.45 }] } });
      C.contact(As.foe[0] + 1, As.foe[1] + 1, 58 * As.fk, { a: 0.45, col: '#061006', sy: 0.13 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.42, col: '#061006', sy: 0.2 });
      P.bloom = 0.14 + 0.05 * sv; P.bloomT = 0.84; P.vig = 0.12 + 0.2 * rg; P.vigc = '#061006'; P.grain = 0.02; P.grade = { sat: 1.08 + 0.06 * rg, con: 1.03 + 0.1 * rg, exp: 1 - 0.06 * rg }; P.rays = { x: SUNX, y: SUNY, a: 0.34 + 0.14 * rg, len: 0.8 };
      if (out >= 0.5 && out < 1.6) P.sh = (P.sh || 0) + 0.9 * Math.exp(-(out - 0.5) / 0.4); } });
})();
