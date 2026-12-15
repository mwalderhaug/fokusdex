'use strict';
/* Fokusdex – Suicune (245): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(245) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:245a'  INNSJØEN VED TIN TOWER VED DAGGRY. Vannet er et speil. Suicune står på det, med speilbildet under seg, og for hvert steg går en ring utover. Der den står,
              er vannet klart og lyser svakt (den renser vannet). Over sjøen henger nordlyset i grønne og fiolette forheng som folder seg sakte, og hele himmelen
              ligger en gang til i vannet. Langt borte står den andre bredden med skog og Tin Tower som en smal silhuett mot det første lyset, og tåka ligger lavt
              over vannet og driver med nordavinden. Din Pokémon står på bredden nede til venstre.
              Stedet slår til (Raging Tide): en vegg av vann går fra Suicune mot bredden og slår opp i gløtten mellom de to.
              Fase 2: nordavinden kommer. Et vindkast går ut fra Suicune som en ring av sprut, speilet rives opp i bølger og skumstriper som jager mot deg,
              nordlyset flammer opp og speiler seg i biter, tåka rives i flak, det begynner å regne, og regnet blir til is: nåler og snø som står vannrett i
              vinden, og rim som kryper over steinene på bredden.
   1 enhet ≈ 0,4 m. Plassen (der den står) er origo, vannflaten er y = 0. Kameraet står i brysthøyde og ser mot −z og litt mot +x. Nordavinden går mot venstre og mot oss.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 245, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  /* Kameraet som tall (samme sikting som X.arena gjør): retningen a (0 = mot −z) og stupet th, så plassen treffer AIM. gnd(xs, ys) = punktet på vannet bak en piksel. */
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]], AZ0 = VIEW.a;
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const azOf = xs => AZ0 + Math.atan((xs - 256) / fpx);
  const WIND = (() => { const x = -RT[0] - 0.45 * FW[0], z = -RT[1] - 0.45 * FW[1], l = Math.hypot(x, z); return [x / l, z / l]; })();   /* nordavinden: mot venstre i bildet og mot oss */
  const FEET = [[344, 199], [364, 196], [408, 199], [428, 196]].map(([xs, ys]) => gnd(xs, ys)), GAP = gnd(310, 238);
  /* Bredden din Pokémon står på (nede til venstre): to lober [x i bildet, y i bildet, halvakser, dreining]. */
  const SHORE = [[150, 372, 17, 7.5, 0.25], [40, 296, 10, 5.5, -0.3]].map(([xs, ys, rx, rz, a]) => { const p = gnd(xs, ys); return [p[0], p[1], rx, rz, a]; });
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';

  /* ---------- GLSL ---------- */
  /* Himmelen før soloppgang: dyp blå øverst, blågrønn ned mot horisonten, og det første lyset som en fersken- og rosa glød bak tårnet. Nordlyset er tre forheng: en fot
     som bukter seg (e0), et skarpt nedre bånd i grønt som toner ut oppover i fiolett, og stråler som står loddrett og vandrer. Stjerner der det er mørkt.
     Den andre bredden: åser i dis, en skogkant og Tin Tower som en smal silhuett i ni etasjer. uSt = (raseriet, tiden, nordlysets styrke, 0). */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt;
float sq(float x){ return x * x; }
vec3 aurora(float az, float e, float bias){ vec3 s = vec3(0.); float t = uSt.y;
  for (int i = 0; i < 3; i++) { float fi = float(i), a2 = az * (1.3 + .5 * fi) + fi * 2.1, e0 = .095 + .075 * fi + .045 * sin(a2 * 1.7 + t * (.11 + .03 * fi)) + .028 * sin(a2 * 4.3 - t * .17 + fi), h = (e - e0) / (.15 + .05 * fi);
    float ray = texture2D(uTex, vec2(az * (2.3 + fi) + t * .013 * (fi + 1.), .27 + .21 * fi), bias).b, fold = texture2D(uTex, vec2(az * .55 + t * .007 + fi * .31, .63 + .11 * fi), bias).r;
    float I = smoothstep(-.03, .05, h) * exp(-max(h, 0.) * 2.3) * (.12 + 1.15 * ray * ray) * smoothstep(.34, .68, fold) * .78;
    s += mix(mix(vec3(.12, .92, .50), vec3(.10, .72, .78), fi * .5), mix(vec3(.50, .22, .88), vec3(.85, .22, .62), uSt.x), smoothstep(.05, .9, h)) * I * (1. - .2 * fi); }
  return s; }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.);
  float dd = mod(az - (${f2(azOf(232))}) + 3.14159265, 6.2831853) - 3.14159265, dawn = exp(-dd * dd * 1.5);
  vec3 col = mix(mix(vec3(.105, .185, .285), vec3(.060, .110, .210), rg), vec3(.018, .040, .105), smoothstep(0., .5, eh));
  col += (vec3(1.00, .60, .40) * dawn * exp(-eh * 8.) * .62 + vec3(.40, .26, .40) * exp(-eh * 15.) * .5) * (1. - .45 * rg);
  { vec2 g = vec2(az * 70., e * 70.), c = floor(g), f = fract(g) - .5; float h = h21(c); col += vec3(.8, .9, 1.) * step(.94, h) * exp(-dot(f - (h22(c) - .5) * .6, f - (h22(c) - .5) * .6) * 60.) * smoothstep(.06, .3, eh) * (1. - dawn * .8) * .55; }
  float ci = texture2D(uTex, vec2(az * .5 + uSt.y * .002, e * 5.5 + .2), bias).r; col += vec3(1., .62, .52) * smoothstep(.56, .8, ci) * exp(-eh * 7.) * (.10 + .32 * dawn) * (1. - .5 * rg);   /* tynne skyer i det første lyset */
  col += aurora(az, e, bias) * uSt.z;
  /* den andre bredden */
  float h1 = .012 + .030 * texture2D(uTex, vec2(az * .27 + .4, .17), bias).r, h2 = .006 + .009 * texture2D(uTex, vec2(az * 1.3, .41), bias).g + .004 * texture2D(uTex, vec2(az * 5.1, .77), bias).b;
  col = mix(col, mix(vec3(.105, .150, .235), vec3(.33, .30, .40), dawn * .7) * (1. - .3 * rg), (1. - smoothstep(h1 - .0016, h1 + .0012, e)) * .9);
  float ta = abs(mod(az - (${f2(azOf(262))}) + 3.14159265, 6.2831853) - 3.14159265), ty = (e - h2 * .6) / .0086, tk = fract(ty), tn = floor(ty);
  float tw = ty < 0. || tn > 9.5 ? 0. : tn > 8.5 ? .0011 * (1. - tk) + .0004 : (.0064 - .00042 * tn) * (1. + 1.15 * smoothstep(.6, .97, tk));
  float twr = step(ta, tw);
  col = mix(col, vec3(.040, .055, .095), max((1. - smoothstep(h2 - .0014, h2 + .0010, e)), twr));
  col = mix(col, mix(vec3(.30, .38, .50), vec3(.60, .50, .56), dawn * .8) * (1. - .4 * rg), exp(-eh * 75.) * .55);                                   /* disen over vannet langt borte */
  if (e < 0.) col = vec3(.03, .06, .09);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Sjøen: et speil av himmelen (regnet rett fra himmelens formel, så nordlyset, tårnet og det første lyset ligger i vannet). uRing = ringene (x, z, radius, styrke):
     0–3 stegene, 4 treffet på Suicune, 5 treffet på din Pokémon, 6 bølgen, 7 skjelvet før raseriet. uAz = (x, z, lyset i vannet der den står). uWv = (vinden 0–1, vindens
     tid, rimet på bredden, isregnet). Vinden river speilet opp: bølger på tvers av vinden, skumstriper langs den, og speilbildet blir uskarpt og brutt. */
  const FS_SJO = `varying vec3 vW; uniform vec4 uRing[8], uAz, uWv;
${CO}
${SKYFN}
${shapeFn('shoreM', SHORE, 0.8)}
float ringN(vec2 p, float sc, float sp){ vec2 g = p * sc, c = floor(g), f = fract(g) - .5; float h = h21(c), t = fract(uTime * sp * (.6 + .8 * h) + h * 7.), r = length(f - (h22(c) - .5) * .5);
  return sin((r - t * .42) * 60.) * exp(-sq((r - t * .42) * 14.)) * (1. - t) * step(.3, h); }
void main(){ vec2 p = vW.xz, wd = vec2(${f2(WIND[0])}, ${f2(WIND[1])}); float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9 + vec2(uWv.y * .05, 0.)).b, w = uWv.x, tw = uWv.y;
  vec3 V = normalize(cameraPosition - vW); float sh = shoreM(p, (n1 - .5) * .3 + (n2 - .5) * .12);
  vec2 g = vec2(0.); float rs = 0.;
  for (int i = 0; i < 8; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = p - r.xy; float l = length(d), x = (l - r.z) / (.1 + r.z * .06), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rs += e; } }
  float a1 = dot(p, wd) * 1.15 - tw * 3.3 + n1 * 5., a3 = dot(p, wd) * 3.1 - tw * 5.9 + n2 * 7., rp = (ringN(p, 1.1, 1.1) + ringN(p + 7.7, 2.1, 1.5) * .7) * uWv.w;
  vec2 wv = wd * (cos(a1) * .55 + cos(a3) * .3) * w + (vec2(n3, n2) - .5) * (.014 + .13 * w);
  vec3 N = normalize(vec3(g.x * .55 + wv.x * .30 + rp * .12, 1., g.y * .55 + wv.y * .30 + rp * .1)), R = reflect(-V, N); R.y = abs(R.y);
  float fr = pow(1. - max(dot(N, V), 0.), 3.), F = mix(.46, .98, fr);
  vec3 deep = mix(vec3(.008, .030, .052), vec3(.014, .052, .076), n1), sky = min(skyCol(R, .4 + 2.6 * w), vec3(1.5)), col = mix(deep * (uShC * 2.2 + .25), sky, F);
  float fo = smoothstep(.52, .88, sin(a1) * .5 + .5 + (n3 - .5) * .7) * w * w * smoothstep(.2, .6, n2 + .25 * sin(dot(p, vec2(-wd.y, wd.x)) * .4 + tw));
  col = mix(col, vec3(.74, .87, .94) * (uShC * 1.9 + uKeyC), fo * .78);
  vec2 rel = p - uAz.xy; float rl = length(rel), ca = pow(abs(sin(texture2D(uTex, p * .13 + vec2(tw * .011, -tw * .007)).g * 9.)), 3.);
  col += vec3(.30, .85, .95) * uAz.z * (exp(-rl * rl / 60.) * (.10 + .16 * ca) + exp(-rl * rl / 9.) * .14) + vec3(.80, .95, 1.) * rs * .2;
  if (sh > 0.) { vec3 vr = voro(p * 1.7); float st = smoothstep(.02, .12, vr.y - vr.x), fz = uWv.z * smoothstep(.45, .85, n2 * .6 + vr.z * .6) * st;
    vec3 peb = mix(vec3(.060, .070, .085), vec3(.155, .170, .195), vr.z) * (.45 + .55 * st), lnd = peb * (uShC * 1.5 + uKeyC * (max(dot(vec3(0., 1., 0.), uKey), 0.) + .3)) + sky * .10 * st;
    lnd = mix(lnd, vec3(.72, .86, .96) * (uShC * 1.5 + uKeyC * .8), fz * .62); col = mix(col, lnd, smoothstep(0., .25, sh)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Steinene på bredden */
  const FS_STEIN = `varying vec3 vW, vN; uniform vec4 uWv;
${CO}
${SKYFN}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .4));
  float st = texture2D(uTex, vec2(vW.y * .9 + vW.x * .13, dot(vW.xz, vec2(.21, .17)))).b, n = texture2D(uTex, vW.xz * .4 + vW.y * .3).g;
  vec3 alb = mix(vec3(.060, .070, .088), vec3(.165, .180, .205), st) * (.8 + .4 * n); alb = mix(alb, vec3(.74, .87, .96), uWv.z * smoothstep(.2, .8, N.y) * smoothstep(.3, .7, n + .2));
  vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 col = alb * (uShC * (.75 + .5 * N.y) + uKeyC * (max(dot(N, uKey), 0.) + .15)) + min(skyCol(R, 2.), vec3(1.2)) * fr * .45 * max(N.y * .5 + .5, 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Sivet ved bredden: tynne strå som svaier (aS = x, z, høyde, fase). uWd = (vinden x, z, styrke). */
  const VS_SIV = `attribute vec4 aS; varying float vY, vF; uniform vec4 uWd; uniform float uTime;
void main(){ float y = position.y, sw = sin(uTime * 1.3 + aS.w * 6.2832) * .06 + sin(uTime * 2.9 + aS.w * 17.) * .022 + .1 + uWd.z; vec3 p = vec3(aS.x + position.x * (1. + aS.z * .3) + (uWd.x * sw + (aS.w - .5) * .12) * y * y * aS.z, y * aS.z, aS.y + position.z + uWd.y * sw * y * y * aS.z);
  vY = y; vF = aS.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FS_SIV = `varying float vY, vF; uniform vec4 uWv;
${CO}
void main(){ vec3 c = mix(vec3(.035, .060, .060), mix(vec3(.16, .22, .17), vec3(.30, .27, .17), vF), vY); c = mix(c, vec3(.70, .84, .94), uWv.z * vY * .7); gl_FragColor = vec4(c * (uShC * 1.7 + uKeyC * .9), 1.); }`;

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, '#060c20'); gr.addColorStop(0.75, '#16304c'); gr.addColorStop(1, '#c08a7a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 120);
    C.blob(380, 40, 170, '#2ee08a', 0.22, 1, 0.4); C.blob(300, 30, 120, '#7a3ae0', 0.16, 1, 0.5);
    const gf = g.createLinearGradient(0, 120, 0, 384); gf.addColorStop(0, '#8a6a70'); gf.addColorStop(0.12, '#1c3a52'); gf.addColorStop(1, '#061420'); g.fillStyle = gf; g.fillRect(0, 120, 512, 264);
    C.lightSet({ amb: '#dfeaf4', sat: 1.02, lift: '#0a1424', rim: [{ col: '#7ff0c0', dx: 0.3, dy: 1, a: 0.4 }] });
    C.blob(S.foe[0], S.foe[1] + 3, 44 * S.fk, '#04101c', 0.4, 0, 0.2); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#040a10', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.13, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 2.2, cues: [[0, 'rumble'], [0.5, 'wind'], [0.75, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#9ff0d0', glow: '#000000', fog: '#40546c', glowH: 1, ink: '#06101c' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 1, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.WU = Object.assign({ uRing: K.uv(Array.from({ length: 8 }, () => V4(0, 0, 0, 0))), uAz: K.uv(V4(0.3, 0.4, 1, 0)), uWv: K.uv(V4(0, 0, 0, 0)) }, SU);
      S.sjo = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_SJO, S.WU)));
      /* Bredden: steiner i vannkanten og siv, nede til venstre der din Pokémon står. [x i bildet, y i bildet, radius, frø] */
      { const mat = K.shader(VS_W, FS_STEIN, Object.assign({ uWv: S.WU.uWv }, SU), { side: T.DoubleSide });
        for (const [xs, ys, r, sd] of [[36, 246, 1.5, 3], [84, 262, 0.9, 5], [16, 222, 0.8, 8], [262, 296, 1.1, 11], [318, 318, 0.9, 14], [120, 300, 0.7, 17]]) { const p = gnd(xs, ys), m = K.boulder(r, sd, { d: 2, j: 0.22, sy: 0.6, flat: 1, mat }); m.position.set(p[0], -0.06, p[1]); m.rotation.y = sd * 1.7; add(m); } }
      { const A = [], put = (xs, ys, r, n, h, sd) => { const c = gnd(xs, ys); for (let i = 0; i < n; i++) { const a = rnd(i, sd) * TAU, d = r * Math.sqrt(rnd(i, sd + 1)); A.push(c[0] + cos(a) * d, c[1] + sin(a) * d * 0.7, h * (0.55 + 0.6 * rnd(i, sd + 2)), rnd(i, sd + 3)); } };
        put(26, 236, 1.5, 60, 3.0, 51); put(64, 254, 1.2, 46, 2.5, 61); put(8, 262, 1.6, 50, 3.3, 71); put(104, 278, 1.0, 30, 2.0, 81);
        const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.03, 0, 0, 0.03, 0, 0, 0, 1, 0]), 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = A.length / 4;
        S.WD = { uWd: K.uv(V4(WIND[0], WIND[1], 0, 0)), uWv: S.WU.uWv }; add(new T.Mesh(g, K.shader(VS_SIV, FS_SIV, S.WD, { side: T.DoubleSide }))); }
      /* Tåka: et lavt teppe over vannet langt ute, og banker som driver med nordavinden. I raseriet rives den i flak som jager lavt over vannet. */
      S.teppe = F.teppe({ y: 0, hoyde: 1.5, farge: '#b8c8dc', skygge: '#5a6e8c', a: 0.03, vind: [WIND[0] * 0.5, WIND[1] * 0.5], frekv: 0.03, hull: 0.5, topp: 0.8, langt: 120 });
      S.bank = F.slor('skodde', { n: 12, seed: 6, midt: [6, 1.2, -34], boks: [130, 1.6, 70], str: [5, 10], liv: [10, 16], vind: [WIND[0] * 1.2, 0, WIND[1] * 1.2], farge: '#b4c4d8', skygge: '#55687f', a: 0.26, naer: [8, 26] });
      S.fokk = F.slor('fokk', { n: 12, seed: 9, midt: [0, 1.0, -6], boks: [80, 1.2, 56], str: [3.2, 6.5], liv: [2, 3.6], vind: [WIND[0] * 15, 0, WIND[1] * 15], strekk: 3.4, taer: 2.6, kant: 0.9, farge: '#cfe0f0', skygge: '#6a84a4', a: 0, naer: [8, 20] });
      /* Været i raseriet: regnet først, så is (nåler som glimter, og snø som står vannrett). */
      S.rain = F.korn('regn', { n: 420, seed: 2, felt: [34, 20, 34], fart: { dir: [WIND[0] * 0.5, -1, WIND[1] * 0.5], v: [18, 24], spre: 0.03 }, str: [0.014, 0.024], farger: ['#eaf4ff', '#a8c0d8', '#7890ac', '#344a60'], a: 0, lys: 1.6, naer: [1.6, 5] });
      S.naal = F.korn(null, { slag: 'naal', n: 340, seed: 12, felt: [34, 18, 34], fart: { dir: [WIND[0], -0.42, WIND[1]], v: [12, 19], spre: 0.1 }, str: [0.045, 0.13], lang: 3.2, spinn: 7, strekk: 0.014, turb: [0.5, 0.3, 0.5, 0.5], farger: ['#ffffff', '#cfe8ff', '#8ab8e0', '#3a5c8a'], a: 0, lys: 1.7, naer: [1.6, 5] });
      S.sno = F.korn('sno', { n: 300, seed: 14, felt: [34, 18, 34], fart: { dir: [WIND[0], -0.2, WIND[1]], v: [9, 14], spre: 0.2 }, strekk: 0.03, a: 0, naer: [1.4, 4.5] });
      /* Lysfnugg over det klare vannet der den står (rensingen). */
      S.fnugg = F.korn('stov', { n: 60, seed: 21, kilde: { p: [0.3, 1.3, 0.4], r: [7, 1.2, 5], form: 'boks' }, fart: { dir: [0, 1, 0], v: [0.05, 0.3], spre: 1.2 }, liv: [4, 8], str: [0.025, 0.06], farger: ['#f4fffc', '#9ff0e0', '#5ac8d8', '#1c4a6a'], glo: 0.9, kjol: 0.5, a: 0.8 });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z];
      /* Vindkastet i raseriet (en ring av sprut ut fra den), og bølgen når stedet slår til (en vifte mot bredden, med plask i gløtten). */
      S.kast = F.ring('vann', { p: [0, 0, 0.4], R: 24, hoyde: 1.5, tf: 0.85, t0: 1e9, n: 16, nr: 110, liv: [2.4, 4] }); if (S.kast.rusk) S.kast.rusk.u.uSz.value.set(0.42, 0.42);   /* dråpene i kastet: små */
      const an = Math.atan2(GAP[1] - 0.4, GAP[0]);
      S.boelge = F.ring('vann', { p: [0, 0, 0.4], R: 13, hoyde: 2.4, tf: 0.62, bue: [an - 0.75, an + 0.75], t0: 1e9, seed: 11, n: 14, nr: 90, liv: [3, 4.6] });
      S.plask = F.vann.plask({ p: [GAP[0], 0, GAP[1]], R: 1.7, hoyde: 2.2, soyle: 2.6, g: 16, seed: 5, skum: '#f2f9ff', kropp: '#7fc4e0' });
      S.hplask = F.vann.plask({ p: [0.3, 0, 0.5], R: 2.6, hoyde: 0.9, soyle: 0.02, g: 12, seed: 7, skum: '#f2f9ff', kropp: '#8fd8e8' }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      /* Vinden: stille i fase 1. I raseriet kommer nordavinden fra brølet (0,5 s) og blir stående, med kast. tw = vindens egen tid (går bare når det blåser, uten sprang). */
      const wr = out < 0 ? 0 : sm5((out - 0.5) / 1.5), gust = 0.5 + 0.5 * sin(t * 0.53) * sin(t * 0.21 + 1), w = wr * (0.74 + 0.26 * gust), tw = out < 0.5 ? 0 : out < 2 ? (out - 0.5) * (out - 0.5) / 3 : out - 1.25;
      const hz = fh < 2 ? Math.exp(-fh / 0.5) : 0, pre = out >= 0 && out < 0.5 ? out / 0.5 : 0, is = out < 0 ? 0 : sm5((out - 1.8) / 2), rn = out < 0 ? 0 : sm5((out - 0.5) / 0.8) * (1 - 0.86 * is), frost = out < 0 ? 0 : sm5((out - 2.2) / 5);
      S.WU.uWv.value.set(w, tw, frost, rn); S.WD.uWd.value.z = 0.9 * w;
      /* Ringene: stegene (fire labber i tur, hvert 2,6 s; de drukner i vinden), treffet på den, treffet på din Pokémon, bølgen, og skjelvet før raseriet. */
      const R = S.WU.uRing.value, TD = 2.6, stille = 1 - 0.8 * wr;
      for (let i = 0; i < 4; i++) { const q = t / TD - i * 0.25 - (i > 1 ? 0.12 : 0), k = floor(q), a = (q - k) * TD, f = FEET[[0, 3, 1, 2][i]]; R[i].set(f[0], f[1] + 0.35, 0.1 + a * 1.7, 0.95 * (1 - a / TD) * (1 - a / TD) * stille); }
      if (fh < 2.4) R[4].set(0.3, 0.5, 0.3 + fh * 5.5, 1.7 * (1 - fh / 2.4)); else R[4].w = 0;
      const h = o.hit; if (h && h[2] >= 0 && h[2] < 2) R[5].set(h[0], h[1], 0.3 + h[2] * 4, 1.3 * (1 - h[2] / 2)); else R[5].w = 0;
      if (fa >= 0 && fa < 2.6) R[6].set(0, 0.4, 0.4 + 13 * (1 - Math.exp(-fa / 0.62)), 1.9 * (1 - fa / 2.6)); else R[6].w = 0;
      if (pre > 0) R[7].set(0.3, 0.5, 0.3 + ((t * 3.1) % 1) * 2.2, 0.9 * pre); else if (eT < 2.5) R[7].set(0.3, 0.5, 0.3 + eT * 5, 1.5 * (1 - eT / 2.5)); else R[7].w = 0;
      /* Lyset i vannet der den står: puster rolig, blusser når den blir truffet, og er sterkere i raseriet. */
      const az = 1 + 0.22 * sin(t * 1.4) + 0.9 * hz + 0.5 * wr + 0.6 * pre; S.WU.uAz.value.z = az; S.fnugg.sett({ a: 0.8 * (1 - 0.7 * wr) });
      /* Kastet, bølgen og plaskene */
      S.kast.t0(out >= 0.5 ? t - (out - 0.5) : 1e9); S.kast.front.o3.visible = out >= 0.5 && out < 5; if (S.kast.rusk) S.kast.rusk.o3.visible = out >= 0.5 && out < 5;
      S.boelge.t0(fa >= 0 ? t - fa : 1e9); S.boelge.front.o3.visible = fa >= 0 && fa < 5.5; if (S.boelge.rusk) S.boelge.rusk.o3.visible = fa >= 0 && fa < 5.5; S.plask.t0(fa >= 0.6 && fa < 6 ? t - (fa - 0.6) : -1e5); S.hplask.t0(fh < 4 ? t - fh : -1e5);
      /* Tåka og været */
      S.teppe.u.uA.value = 0.03 * (1 - 0.6 * wr) + 0.02 * pre; S.bank.sett({ a: 0.26 * (1 - 0.75 * wr) }); S.fokk.sett({ a: 0.2 * w }); S.fokk.o3.visible = w > 0.01;
      S.rain.sett({ a: 0.55 * rn }); S.rain.o3.visible = rn > 0.01; S.naal.sett({ a: 0.95 * is }); S.naal.o3.visible = is > 0.01; S.sno.sett({ a: 0.9 * is }); S.sno.o3.visible = is > 0.01;
      S.rain.u.uWind.value.set(WIND[0] * 7 * wr, 0, WIND[1] * 7 * wr);
      /* Himmelen: nordlyset folder seg sakte (tiden går fortere i raseriet, uten sprang) og flammer opp. */
      const ta = t + (out < 0 ? 0 : 2.2 * (out < 2 ? out * out / 4 : out - 1)); SU.uSt.value.set(rg, ta, 1 + 0.12 * sin(t * 0.31) + 0.85 * wr + 0.5 * hz + 0.5 * pre, 0);
      /* Stedets lys: det første lyset lavt fra venstre (varmt og svakt), himmelen og nordlyset ovenfra (kjølig, grønt). */
      const A0 = azOf(232); U.uKey.value.set(sin(A0) * 0.8, 0.42, -cos(A0) * 0.8).normalize(); U.uKeyC.value.setRGB(0.50 - 0.2 * rg, 0.40 - 0.1 * rg, 0.36); U.uShC.value.setRGB(0.20 - 0.04 * rg, 0.31 - 0.03 * rg, 0.40 - 0.02 * rg);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(mix(70, 40, rg), mix(900, 420, rg), mix(0.8, 0.9, rg)); U.uFogC.value.setRGB(mix(0.32, 0.20, rg), mix(0.36, 0.28, rg), mix(0.46, 0.38, rg));
      F.lys(0, [0.3, 0.6, 0.6], '#6fe8f0', 6, 0.5 * az); F.lys(1, [GAP[0], 1.5, GAP[1]], '#bfe8ff', 8, fa >= 0.6 && fa < 3 ? 1.2 * Math.exp(-(fa - 0.6) / 0.6) : 0); F.lys(2, [c[0] + FW[0] * 30, 40, c[2] + FW[1] * 30], '#7ff0b8', 70, 0.9 + 0.8 * wr);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.wr = wr; S.w = w; S.fa = fa; S.hz = hz; S.az = az; S.out = out; S.pre = pre; S.is = is; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, wr = S3.wr || 0, w = S3.w || 0, hz = S3.hz || 0, az = S3.az || 1, fa = S3.fa == null ? -1 : S3.fa, out = S3.out == null ? -1 : S3.out, pre = S3.pre || 0, zf = fa >= 0.6 ? Math.exp(-(fa - 0.6) / 0.5) : 0, t = As.t, au = 0.5 + 0.5 * sin(t * 0.9) * sin(t * 0.37);
      C.lightSet({ amb: C.blend('#e6eef6', '#d4e2f2', rg), sat: 1.04, lift: C.blend('#0c1828', '#0a1626', rg),
        lights: [{ col: '#7ff0c8', a: 0.1 + 0.08 * wr + 0.05 * au, h: 0.6, top: 1 }, { col: '#6fe0f0', a: 0.1 + 0.08 * min(az, 2.4), h: 0.4 }], rim: [{ col: '#ffc8a8', dx: ASJ ? 1 : -1, dy: 0.5, a: 0.4 * (1 - 0.5 * rg) }, { col: C.blend('#8ff0cc', '#c8a0ff', 0.5 * au * (0.4 + 0.6 * rg)), dx: 0.4, dy: 1, a: 0.34 + 0.22 * wr }, { col: '#7fe8f4', dx: 0, dy: -1, a: 0.2 + 0.12 * min(az, 2) }],   /* asj: den varme kanten fra det første lyset til venstre (azOf(232) og nøkkellyset i 3D; før dx −1) */
        me: { amb: C.blend('#d8e2ee', '#c8d6e8', rg), lights: [{ col: '#7ff0c8', a: 0.08 + 0.06 * wr, h: 0.6, top: 1 }], rim: [{ col: '#ffc8a8', dx: -1, dy: 0.6, a: 0.36 * (1 - 0.5 * rg) }, { col: '#8ff0cc', dx: 0.5, dy: 1, a: 0.26 + 0.2 * zf }] } });
      /* Den står PÅ vannet: skyggen og speilbildet (speilet brytes når vinden kommer) */
      C.blob(As.foe[0] + 1, As.foe[1] + 2, 46 * As.fk, '#031220', 0.34, 0, 0.16);
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 3, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.36 * (1 - 0.72 * w), len: 0.9 - 0.25 * w, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.4, col: '#040a12', sy: 0.2 });
      P.bloom = 0.14 + 0.06 * wr + 0.08 * hz; P.bloomT = 0.8; P.vig = 0.16 + 0.12 * rg; P.vigc = '#040a18'; P.grain = 0.022; P.grade = { sat: 1.08, con: 1.03, exp: 1 };
      if (pre > 0) P.sh = (P.sh || 0) + 0.5 * pre; if (out >= 0.5 && out < 1.8) P.sh = (P.sh || 0) + 1.1 * Math.exp(-(out - 0.5) / 0.45); if (zf > 0.4) P.sh = (P.sh || 0) + 1.1 * zf; } });
})();
