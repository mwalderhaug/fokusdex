'use strict';
/* Fokusdex – Thundurus (642): bare KAMPARENAEN i 3D (arenaløftet, bolk B, bygget av Fable 15.12 etter work/raids3d/arena_fable_B.md og work/FABLE.md).
   Hentes av G3C.load(642) (kroken arn1) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:642a'  Uvær over åkrene på Route 7, midt på dagen. En gjørmete plass i det høye, våte graset, der Thundurus svever på skya si med skyggen i gjørma. Over oss
              ligger et lavt, blågrått skydekke, og under det står dagslyset som en blek stripe over åsene. Regnveggene henger fra dekket og driver over åkrene, og i
              gløtten mellom de to står le-taket av tre med vannet rennende av kanten. Det er dag, så stedet er lysere og kaldere enn Raikous slette om natta.
              Lynene slår ned ute på åkrene: de lyser skyene og det våte graset ett bilde og blir stående som en form.
              Stedet slår til: lynet slår ned ved din Pokémon, og graset legger seg i en ring. Fase 2: det negative blinket (fargene snus ett bilde når det første
              lynet slår), dekket synker og mørkner, regnveggene kommer tett og nær, regnet pisker på skrå, og lynene kommer dobbelt så ofte, hvert med sitt blink.
   1 enhet ≈ 0,4 m. Plassen (der han svever) er origo, bakken er y = 0. Kameraet ser mot −z og litt mot +x. Vinden kommer fra venstre.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_B_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd, hex } = K, CO = K.GLSL.COMMON;
  const ID = 642, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const pulse = (a, up, dn) => a < 0 ? 0 : a < up ? sm5(a / up) : Math.exp(-(a - up) / dn);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 4.5, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 220];   /* bakken under ham ligger 22 piksler under skya: han svever */
  const WIND = [0.93, 0.36], HC = 170;
  const fpx = 192 / Math.tan(CAM.fv * PI / 360), FW = (() => { const a = Math.atan2(-CAM.cp[0], CAM.cp[2]) - Math.atan((AIM[0] - 256) / fpx); return [sin(a), -cos(a)]; })(), AZ0 = Math.atan2(FW[0], -FW[1]);
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const HUT = at(232, 68), HUTA = Math.atan2(-HUT[0], -HUT[1]) + PI - 0.45;   /* le-taket: i gløtten mellom de to, vendt litt mot oss */
  const inPath = (x, z) => Math.hypot(x + 5, z - 9) - 23;                 /* plassen rundt de to */

  /* ---------- GLSL ---------- */
  /* Himmelen: et lavt dekke av blågrå buker med lysere sprekker, og dagslyset som en blek stripe under det. Regnveggene henger fra dekket og driver sidelengs
     (uSt.z). uSt.x = raseriet: dekket mørkner og synker, veggene tetner. uFl = lyn i skyene (retning, høyde, styrke, bredde). */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt, uFl[3]; uniform vec3 uFlC;
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, u = az * 1.7 + uSt.y, eh = max(e, 0.);
  float n1 = texture2D(uTex, vec2(u * .24, eh * 1.15 + uSt.y * .3), bias).r, n2 = texture2D(uTex, vec2(u * .7 + n1 * .15, eh * 3.3 - uSt.y), bias).g, n3 = texture2D(uTex, vec2(u * 2.2, eh * 9.), bias).b;
  vec3 dk = mix(vec3(.21, .25, .33), vec3(.10, .12, .19), rg), lt = mix(vec3(.60, .66, .74), vec3(.34, .38, .50), rg);
  vec3 col = mix(dk, lt, smoothstep(.3, .8, n2) * (.35 + .65 * n1)) * (1. - .34 * smoothstep(.04, .3, eh));
  col = mix(col, mix(vec3(.82, .86, .88), vec3(.46, .50, .58), rg) * (.86 + .2 * n3), exp(-eh * mix(15., 30., rg)) * .78);                /* den bleke stripa under dekket */
  float cur = texture2D(uTex, vec2(az * 1.9 - uSt.z, .37), bias).r, cur2 = texture2D(uTex, vec2(az * 4.3 - uSt.z * 1.7, .61), bias).g;
  float rain = smoothstep(mix(.5, .34, rg), .74, cur * .7 + cur2 * .42) * smoothstep(mix(.2, .36, rg), .015, eh);
  col = mix(col, mix(vec3(.33, .38, .46), vec3(.13, .16, .23), rg) * (.9 + .2 * n3), rain * .82);                                           /* regnveggene */
  vec3 gl = vec3(0.); for (int i = 0; i < 3; i++) { float da = mod(az - uFl[i].x + 3.14159265, 6.2831853) - 3.14159265, de = (e - uFl[i].y) / (uFl[i].w * .7); gl += uFlC * uFl[i].z * exp(-da * da / (uFl[i].w * uFl[i].w) - de * de); }
  col += gl * (.2 + 1.1 * n2 * n2 + .3 * n3);
  /* åsene i det fjerne, to rygger i regndis */
  float r1 = .016 + .026 * texture2D(uTex, vec2(az * .23 + .7, .13), bias).r, r2 = .007 + .02 * texture2D(uTex, vec2(az * .41 + .3, .61), bias).g;
  col = mix(col, mix(vec3(.42, .48, .55), vec3(.2, .24, .3), rg), (1. - smoothstep(r1 - .003, r1 + .002, e)) * (1. - .75 * rain)); col = mix(col, mix(vec3(.30, .38, .36), vec3(.14, .18, .2), rg), (1. - smoothstep(r2 - .003, r2 + .002, e)) * (1. - .6 * rain));
  if (e < 0.) col = mix(vec3(.24, .32, .24), vec3(.12, .16, .15), rg);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Bakken: gjørme med pytter på plassen (pyttene speiler himmelen, regnet slår ringer i dem), og våt jord under graset. uRing = ringer etter treff og nedslag. */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uRing[3], uBolt;
${CO}
${SKYFN}
float ringN(vec2 p, float sc, float sp){ vec2 g = p * sc, c = floor(g), f = fract(g) - .5; float h = h21(c), t = fract(uTime * sp * (.6 + .8 * h) + h * 7.), r = length(f - (h22(c) - .5) * .5);
  return sin((r - t * .42) * 60.) * exp(-pow((r - t * .42) * 14., 2.)) * (1. - t) * step(.25, h); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b, dp = length(p - vec2(-5., 9.)) - 23. + (n1 - .5) * 5.;
  float path = 1. - smoothstep(-.6, 1.6, dp);
  vec3 mud = mix(vec3(.20, .16, .12), vec3(.34, .28, .21), n2) * (.85 + .3 * n3), soil = mix(vec3(.13, .17, .09), vec3(.20, .26, .12), n2);
  vec3 alb = mix(soil, mud, path); float pk = smoothstep(.5, .58, n1 * .75 + n2 * .3) * path;
  vec3 V = normalize(cameraPosition - vW); float rp = ringN(p, .9, .9) + ringN(p + 11.3, 1.7, 1.3) * .7;
  vec3 N = normalize(vec3(rp * .14 * pk + (n3 - .5) * .1 * (1. - pk), 1., rp * .1 * pk + (n2 - .5) * .1 * (1. - pk)));
  for (int i = 0; i < 3; i++) { vec2 q = p - uRing[i].xy; float d = length(q) - uRing[i].z, k = uRing[i].w * exp(-d * d * 1.2); N.xz += normalize(q + 1e-4) * sin(d * 5.) * k * .5; }
  N = normalize(N); vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 2.6), F = mix(.06, .9, fr);
  vec3 sky = min(skyCol(R, 1.), vec3(.9)); vec2 rh = normalize(R.xz + 1e-5); float c = dot(rh, uBolt.xy), s = sqrt(max(1. - c * c, 0.)); vec3 bl = uFlC * uBolt.z * step(0., c) * exp(-pow(s / uBolt.w, 2.)) * (1. - smoothstep(0., .6, R.y));
  vec3 dif = alb * (uShC + uKeyC * max(dot(N, uKey), 0.));
  vec3 col = mix(dif + sky * F * .22, dif * .5 + (sky + bl * .8) * F, pk);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Graset: høye, våte strå med frøtopper, i rader. aP = (x, z, høyde, frø), aQ = bredden. Vinden legger det i bølger (uWd), og treff og lyn sender ringer gjennom det (uGu). */
  const VS_GRS = `attribute vec4 aP; attribute float aQ; varying vec3 vW; varying vec4 vI; uniform vec4 uWd, uGu[2]; uniform float uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ;
  vec2 b = aP.xy; float h = position.y, H = aP.z;
  float wv = sin(dot(b, uWd.xy) * .16 - uTime * 2.4 + sin(b.y * .07 + uTime * .3) * 2.) * .5 + .5, sw = sin(uTime * (1.9 + fract(sd * 3.)) + sd * 40.);
  vec2 bend = uWd.xy * uWd.z * (.35 + .85 * wv + .14 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-pow((r - uGu[i].z) / (3. + r * .06), 2.)); }
  vec3 w = vec3(b.x, 0., b.y) + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .32, bend.y) * h * h * H;
  vW = w; vI = vec4(h, sd, wv, aQ); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec4 vI; uniform vec4 uGf;
${CO}
void main(){ float h = vI.x, sd = vI.y; vec3 alb = mix(vec3(.07, .15, .07), mix(vec3(.26, .44, .16), vec3(.50, .58, .24), fract(sd * 5.3)), smoothstep(.05, .85, h)) * (.8 + .34 * fract(sd * 9.1));
  alb = mix(alb, vec3(.62, .64, .40), smoothstep(.72, .95, h) * .5);                                                   /* frøtoppene */
  vec3 col = alb * (uShC * .9 + uKeyC * (.5 + .3 * vI.z)) + vec3(.5, .56, .6) * uGf.x * h * h * (.3 + .7 * vI.z) * .25;    /* vått gras som blinker når det bøyer seg mot lyset */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Det som er bygget (le-taket): aK = stoffet. 0 tre, 1 takbord (mørke av regn), 2 stein. */
  const VS_OBJ = `attribute float aK; varying vec3 vW, vN; varying float vK; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_OBJ = `varying vec3 vW, vN; varying float vK; uniform sampler2D uTex;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float g = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 4.) * .12).b, n = texture2D(uTex, vW.xz * .23 + vW.y * .31).g;
  vec3 alb = vK < .5 ? mix(vec3(.24, .17, .11), vec3(.40, .29, .19), g) : vK < 1.5 ? mix(vec3(.13, .11, .10), vec3(.26, .22, .19), g) : mix(vec3(.34, .35, .36), vec3(.52, .53, .52), n);
  vec3 V = normalize(cameraPosition - vW); vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * max(dot(N, uKey), 0.)) + vec3(.5, .56, .62) * pow(1. - max(dot(N, V), 0.), 3.) * max(N.y, 0.) * .25;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  const solids = (T, L) => { const P = new Float32Array(L.length * 108), N = new Float32Array(L.length * 108), Kk = new Float32Array(L.length * 36), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), c = new T.Vector3(); let o = 0;
    for (const [ct, sz, rot, kind] of L) { e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0, 'YXZ'); q.setFromEuler(e); c.set(ct[0], ct[1], ct[2]); m.compose(c, q, one);
      const g = new T.BoxGeometry(sz[0], sz[1], sz[2]).applyMatrix4(m).toNonIndexed(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(kind || 0, o, o + 36); o += 36; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aK', new T.BufferAttribute(Kk, 1)); return g; };
  const tuft = T => { const P = [], blade = (a, lean) => { const c = cos(a), s = sin(a), q = [[-0.06, 0], [0.06, 0], [-0.05, 0.6], [0.05, 0.6], [-0.08, 0.8], [0.08, 0.8], [0, 1]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5], [4, 5, 6]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.12); blade(2.1, 0.2); blade(4.2, 0.16);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };
  const ringVis = (R, on) => { R.front.o3.visible = on; if (R.rusk) R.rusk.o3.visible = on; };
  const strikeAt = (k, P, seed) => k * P + 0.6 * P * rnd(k, seed);
  const lastStrike = (t, P, seed) => { const k0 = floor((t + 0.12) / P) + 1; for (let k = k0; k > k0 - 4; k--) { const t0 = strikeAt(k, P, seed); if (t0 <= t + 0.12) return [t0, k]; } return [-1e9, 0]; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, t = S.t, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#39445a'); gr.addColorStop(0.75, '#7a8698'); gr.addColorStop(1, '#c8d0d4'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
    for (let i = 0; i < 7; i++) C.blob(((rnd(i, 61) * 700 + t * (5 + 6 * rnd(i, 62))) % 760) - 120, 20 + 80 * rnd(i, 63), 120 + 80 * rnd(i, 64), '#2c3548', 0.5, 0, 0.34);
    const gf = g.createLinearGradient(0, 146, 0, 384); gf.addColorStop(0, '#4a6a3a'); gf.addColorStop(0.3, '#34502c'); gf.addColorStop(1, '#22301e'); g.fillStyle = gf; g.fillRect(0, 146, 512, 238);
    C.blob(300, 250, 260, '#3a3026', 0.8, 0, 0.3); C.lightSet({ amb: '#e2e8f0', sat: 0.98, lift: '#141a24', rim: [{ col: '#eef4ff', dx: 0, dy: 1, a: 0.4 }] });
    C.contact(S.foe[0], S.foe[1] + 20, 60 * S.fk, { a: 0.3, col: '#0c1410', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#0c1410', sy: 0.2 }); };
  const front2 = S => { const rg = S.p2 || 0; C.parts('rain', { n: 44 + floor(44 * rg), seed: 12, cols: ['#b8c4d0', '#e4ecf2'], a: 0.36 + 0.24 * rg, spd: 1.6 + 0.8 * rg, wind: 0.6 + 1.1 * rg, z: [0.55, 1] }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 146, use: [], pose: { cz: 1.1, k: 1.08, km: 1.9 }, scene: scene2, front: front2,
    ev: { enter: { len: 0.9, cues: [[0.12, 'sfx', 'Thunder'], [0.12, 'thud']] }, field: { len: 1.7, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Thunderbolt']] }, rage: { len: 1.9, cues: [[0, 'rumble'], [0.5, 'boom'], [0.5, 'sfx', 'Thunder'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#e4ecf4', glow: '#000000', fog: '#8894a0', glowH: 1, ink: '#10141c' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)), uFl: K.uv([0, 1, 2].map(() => V4(0, 0.2, 0, 0.2))), uFlC: K.uv(V3(0.8, 0.84, 1.0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.GU = Object.assign({ uRing: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))), uBolt: K.uv(V4(0, -1, 0, 0.05)) }, SU);
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_GND, S.GU)));
      /* Le-taket: fire stolper, et skrått tak av bord som heller bakover, en benk og en steinhelle. Bygget i sitt eget rom (åpningen mot +z) og dreid på plass. */
      { const L = []; for (const [x, z, h] of [[-3.6, 2.2, 5.6], [3.6, 2.2, 5.6], [-3.6, -2.2, 4.2], [3.6, -2.2, 4.2]]) L.push([[x, h / 2, z], [0.42, h, 0.42], null, 0]);
        for (let i = 0; i < 7; i++) L.push([[-3.9 + i * 1.3, 5.05, 0], [1.22, 0.14, 6.4], [-0.3, 0, 0.02 * (rnd(i, 7) - 0.5)], 1]);
        L.push([[0, 5.75, 2.3], [8.4, 0.3, 0.3], null, 0], [[0, 4.3, -2.3], [8.4, 0.3, 0.3], null, 0], [[0, 1.3, -1.3], [5.6, 0.22, 1.2], null, 0], [[-2.4, 0.65, -1.3], [0.3, 1.3, 1], null, 0], [[2.4, 0.65, -1.3], [0.3, 1.3, 1], null, 0], [[0, 0.08, 0.4], [9, 0.16, 6.6], null, 2]);
        for (let i = 0; i < 5; i++) L.push([[-3.75, 0.6 + i * 0.85, -0.1], [0.14, 0.7, 4.3], null, 1]);
        S.hut = add(new T.Mesh(solids(T, L), K.shader(VS_OBJ, FS_OBJ, { uTex: F.U.uTex }, { side: T.DoubleSide }))); S.hut.position.set(HUT[0], 0, HUT[1]); S.hut.rotation.y = HUTA; S.hut.scale.setScalar(1.2); }
      /* Graset: tuster i rader på tvers av blikket, tette nær oss og større og glisnere langt unna. Ikke på plassen og ikke under le-taket. */
      { const A = [], Q = []; let n = 0;
        for (let D = 9, r = 0; D < 420 && n < 7200; r++) { const sp = 0.95 * (1 + D / 46), wd = 0.85 * (1 + D / 52), x0 = -40 - D * 0.62, x1 = 40 + D * 0.62;
          for (let xs = x0 + rnd(r, 1) * wd; xs < x1 && n < 7200; xs += wd * (0.75 + 0.5 * rnd(n, 2))) { const p = [CAM.cp[0] + FW[0] * D - FW[1] * xs + (rnd(n, 3) - 0.5) * sp * 0.5 * FW[0], CAM.cp[2] + FW[1] * D + FW[0] * xs + (rnd(n, 3) - 0.5) * sp * 0.5 * FW[1]];
            if (inPath(p[0], p[1]) < 1.2 + 1.5 * rnd(n, 4) || Math.hypot(p[0] - HUT[0], p[1] - HUT[1]) < 6.5) continue;
            A.push(p[0], p[1], (1.7 + 0.9 * rnd(n, 5)) * (1 + D / 200), rnd(n, 6)); Q.push(0.9 + D / 30); n++; }
          D += sp; }
        const g = tuft(T); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 1)); g.instanceCount = n;
        S.GRU = { uWd: K.uv(V4(WIND[0], WIND[1], 0.3, 0)), uGu: K.uv([0, 1].map(() => V4(0, 0, 0, 0))), uGf: K.uv(V4(1, 0, 0, 0)) }; S.grass = add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, S.GRU, { side: T.DoubleSide }))); }
      /* Lynene ute på åkrene: formen tegnes én gang. [x i bildet, avstand]. */
      S.bolts = [[226, 620, 3], [470, 760, 9], [140, 900, 14], [318, 1100, 21], [498, 520, 27]].map(([xs, D, sd]) => { const p = at(xs, D), q = at(xs + (rnd(sd, 2) - 0.5) * 50, D * 0.95); return { L: F.lyn({ fra: [q[0], HC, q[1]], til: [p[0], 0, p[1]], seed: sd, grener: 6, bredde: D * 0.0042, ujevn: 0.075, farge: '#9aa8ff', kjerne: '#f6f8ff', px: 2.6 }), az: Math.atan2(p[0] - CAM.cp[0], -(p[1] - CAM.cp[2])), dir: [p[0] - CAM.cp[0], p[1] - CAM.cp[2]], p }; });
      /* Lufta: regnet (en boks rundt kameraet), regnbanker som driver lavt over åkeren, og dryppet fra takkanten. */
      S.rain = F.korn('regn', { n: 560, seed: 2, felt: [36, 20, 36], fart: { dir: [WIND[0] * 0.3, -1, WIND[1] * 0.3], v: [19, 25], spre: 0.03 }, str: [0.014, 0.024], a: 0.46, lys: 1.1, naer: [1.6, 5] });
      S.mist = F.slor('skodde', { n: 12, seed: 6, midt: [10, 4.5, -60], boks: [220, 8, 120], str: [12, 24], liv: [8, 14], vind: [WIND[0] * 9, 0, WIND[1] * 9], farge: '#a4b0bc', skygge: '#4a5664', a: 0.3, naer: [10, 30] });
      { const c = cos(HUTA), s = sin(HUTA), w = (x, y, z) => [HUT[0] + (c * x + s * z) * 1.2, y * 1.2, HUT[1] + (-s * x + c * z) * 1.2];
        S.drip = F.korn(null, { slag: 'draape', n: 46, seed: 17, loop: 1, liv: [0.45, 0.62], kilde: { p: w(-4, 4.05, -3.3), til: w(4, 4.05, -3.3), r: 0.06, form: 'linje' }, fart: { dir: [0, -1, 0], v: [0.5, 1.5], spre: 0.1 }, g: 34, str: [0.05, 0.1], strekk: 0.05, farger: ['#f0f6fc', '#c4d4e2', '#93a8bc', '#566a80'], a: 0.75, lys: 1.4, gulv: 0, t0: -10 }); }
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; const q = [m.x * 0.9, 0, m.z * 0.9]; S.fp = q;
      S.fld = { L: F.lyn({ fra: [q[0] - 16, HC, q[2] - 40], til: q, seed: 19, grener: 6, bredde: 0.2, ujevn: 0.06, farge: '#9aa8ff', kjerne: '#ffffff', px: 2.6 }), dir: [q[0] - CAM.cp[0], q[2] - CAM.cp[2]] };
      S.fgn = F.korn('gnister', { n: 80, seed: 31, kilde: { p: q, r: 0.3 }, fart: { v: [5, 15], spre: 1.25, opp: 4 }, glo: 1.1, farger: ['#ffffff', '#cfd8ff', '#8a9cff', '#28306a'], t0: -1e5 });
      S.puff = F.ring('vann', { p: q, R: 10, hoyde: 2.2, tf: 0.9, t0: 1e9, nr: 90 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.45 : -1;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      /* Lynene: hvert sjette sekund, dobbelt så ofte i fase 2, og det første i raseriet slår 0,5 s etter at det starter. Entréen får sitt eget. */
      const P1 = rg > 0.5 ? 2.7 : 6.1; let s0 = lastStrike(t, P1, 7), bi = (s0[1] * 2 + 1) % S.bolts.length; if (out >= 0.38 && out < 3.6) { s0 = [t - out + 0.5, 0]; bi = 0; } if (eT < 3.5) { s0 = [t - eT + 0.12, 0]; bi = 4; }
      let bl = 0, bd = [0, -1], neg = 0; S.bolts.forEach((B, i) => { if (i !== bi || t - s0[0] > 3.2) { B.L.o3.visible = false; return; } const b = B.L.slag(t, s0[0]), a = t - s0[0], dl = Math.hypot(B.dir[0], B.dir[1]); bl = b; bd = [B.dir[0] / dl, B.dir[1] / dl];
        SU.uFl.value[0].set(B.az, 0.12, a < 0 ? 0 : 0.34 * b + 0.2 * Math.exp(-a / 0.22), 0.24); S.GU.uBolt.value.set(bd[0], bd[1], a < 0 ? 0 : 1.1 * b + 0.12 * Math.exp(-a / 0.5), 0.03); });
      if (t - s0[0] > 3.2) { SU.uFl.value[0].z = 0; S.GU.uBolt.value.z = 0; }
      { const b = fa >= -0.12 && fa < 3 ? S.fld.L.slag(t, t - fa) : (S.fld.L.o3.visible = false, 0); if (b > 0) { bl = max(bl, 0.7 * b); const dl = Math.hypot(S.fld.dir[0], S.fld.dir[1]); bd = [S.fld.dir[0] / dl, S.fld.dir[1] / dl]; } S.fgn.t0(fa >= 0 ? t - fa : -1e5); S.puff.t0(fa >= 0 ? t - fa : 1e9); ringVis(S.puff, fa >= 0 && fa < 6); }
      if (rg > 0.02 || (out >= 0.38 && out < 1)) neg = bl >= 0.99 ? 1 : 0;   /* det negative blinket: bare første bilde av slaget, og bare i raseriet */
      for (let i = 0; i < 2; i++) { const P = [3.9, 5.7][i], k = floor(t / P + i * 0.37), a = t - (k - i * 0.37) * P; SU.uFl.value[1 + i].set(AZ0 + (rnd(k, 32 + i) - 0.5) * 0.85, 0.06 + 0.16 * rnd(k, 30 + i), (0.22 + 0.3 * rg) * (pulse(a - 0.4, 0.07, 0.3) + 0.7 * pulse(a - 0.75, 0.05, 0.4)), 0.14 + 0.1 * rnd(k, 34 + i)); }
      /* Stedets lys: jevnt dagslys gjennom dekket, kjølig; lynet er nøkkellys i ett bilde. I raseriet mørkner det, og disen (regnet) kommer nærmere. */
      const gust = 0.5 + 0.5 * sin(t * 0.47) * sin(t * 0.19 + 1), wk = 0.3 + 0.16 * gust + 0.55 * rg;
      U.uKey.value.set(bd[0] * 0.3 * bl - 0.2, 0.9, bd[1] * 0.3 * bl - 0.3).normalize(); U.uKeyC.value.setRGB(mix(0.5, 0.3, rg) + 0.42 * bl, mix(0.54, 0.33, rg) + 0.45 * bl, mix(0.6, 0.41, rg) + 0.54 * bl); U.uShC.value.setRGB(mix(0.5, 0.3, rg) + 0.12 * bl, mix(0.56, 0.35, rg) + 0.12 * bl, mix(0.66, 0.46, rg) + 0.16 * bl);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(mix(300, 110, rg), mix(2000, 700, rg), 0.9); U.uFogC.value.setRGB(mix(0.56, 0.25, rg) + 0.03 * bl, mix(0.62, 0.29, rg) + 0.03 * bl, mix(0.68, 0.37, rg) + 0.04 * bl);
      SU.uSt.value.set(rg, t * 0.005, t * 0.012 + (out < 0 ? 0 : 0.02 * (out < 3.2 ? out * out / 6.4 : out - 1.6)), 0);   /* regnveggene driver fortere i raseriet: farten øker jevnt, uten sprang */
      S.GRU.uWd.value.set(WIND[0], WIND[1], wk, 0); S.GRU.uGf.value.x = 1 - 0.5 * rg + 0.7 * bl;
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0;
      S.GRU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 2 + 26 * h[2] : 0, hk ? 0.9 * (1 - h[2] / 2) : 0); S.GRU.uGu.value[1].set(S.fp[0], S.fp[2], fa >= 0 ? 2 + 30 * fa : 0, fa >= 0 && fa < 2.4 ? 1.3 * (1 - fa / 2.4) : 0);
      S.GU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 14 * h[2] : 0, hk ? 1.4 * (1 - h[2] / 2) : 0); S.GU.uRing.value[1].set(S.fp[0], S.fp[2], fa >= 0 ? 1 + 20 * fa : 0, fa >= 0 && fa < 2.2 ? 2 * (1 - fa / 2.2) : 0);
      S.rain.sett({ a: 0.46 + 0.3 * rg }); S.rain.u.uWind.value.set(WIND[0] * 9 * rg, 0, WIND[1] * 9 * rg); S.mist.sett({ a: 0.3 + 0.25 * rg });
      F.lys(0, [c[0] + bd[0] * 200, 110, c[2] + bd[1] * 200], '#dfe6ff', 360, 3 * bl); F.lys(1, S.fp, '#cfd8ff', 12, fa >= 0 ? 1.4 * Math.exp(-fa / 0.4) : 0); F.lys(2, [c[0], 90, c[2] - 60], '#dfe8f0', 400, 1.2 * (1 - 0.5 * rg));
      S.bl = bl; S.bd = bd; S.rg = rg; S.fa = fa; S.neg = neg; },
    scene(As, S3, sn, q) { const P = q.P, bl = S3.bl || 0, rg = S3.rg || 0, fa = S3.fa == null ? -1 : S3.fa, zf = fa >= 0 ? Math.exp(-fa / 0.35) : 0, lx = S3.bd && S3.bd[0] > 0.25 ? 1 : -1;
      C.lightSet({ amb: C.blend(C.blend('#e6ecf4', '#b4bccc', rg), '#f8faff', min(1, bl) * 0.5), sat: 1, lift: C.blend('#141a26', '#0a0e18', rg),
        lights: [{ col: '#eef4ff', a: 0.14 * (1 - 0.5 * rg) + 0.26 * min(1, bl), h: 0.6, top: 1 }, { col: '#6aa8ff', a: 0.12 * rg, h: 0.5 }], rim: [{ col: C.blend('#f0f6ff', '#9ac0ff', rg), dx: -lx * (bl > 0.1 ? 1 : 0), dy: 1, a: 0.4 + 0.5 * min(1, bl) }],
        me: { amb: C.blend(C.blend('#d8e0ea', '#a8b0c0', rg), '#f8faff', min(1, bl * 0.5 + 0.4 * zf)), lights: [{ col: '#eef4ff', a: 0.12 + 0.22 * min(1, bl) + 0.3 * zf, h: 0.6, top: 1 }], rim: [{ col: '#f0f6ff', dx: 0, dy: 1, a: 0.4 + 0.4 * min(1, bl + zf) }] } });
      C.contact(As.foe[0] + 2, As.foe[1] + 23, 58 * As.fk, { a: 0.34, col: '#0a1010', sy: 0.14 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.4, col: '#0a1010', sy: 0.2 });
      P.bloom = 0.16 + 0.1 * min(1, bl); P.bloomT = 0.78; P.vig = 0.14 + 0.2 * rg; P.vigc = '#060a12'; P.grain = 0.025; P.grade = { sat: 1.02, con: 1.03 + 0.04 * rg, exp: 1 };
      if (S3.neg) P.inv = 1; else if (bl > 0.02) { P.fl = 0.07 * min(1, bl); P.fc = '#dfe6ff'; } if (zf > 0.5) P.sh = (P.sh || 0) + 1.2 * zf; } });
})();
