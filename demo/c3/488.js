'use strict';
/* Fokusdex – Cresselia (488): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(488) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:488a'  FULLMOON ISLAND. En stille sølvsjø i en lysning på øya, om natta. Bak Cresselia står en enorm månesigd lavt over trærne på den andre bredden: den lyse
              randen rundt ryggen hennes, den mørke siden bak hodet. Hele månen ligger en gang til i sjøen under henne, og hun svever over speilbildet.
              Langs bredden lyser blomstene (små, bleke klokker som puster i takt med henne), og lysfnugg stiger fra dem. Himmelen er fiolett og full av stjerner.
              Stedet slår til (Spatial Rift): rommet bøyer seg i gløtten mellom de to (en ring som bryter bildet), og vannet slår ringer.
              Fase 2: Darkrais marerittåke kryper inn nedenfra og fra kantene. Blomstene slukner, månen sløres, og sjøen blir svart. Så kommer måne­dansen:
              tre bånd av lys (rosa, blått og gull) svinger ut fra henne og feier tåka bort, og rundt månen står en ring i regnbuens farger. Resten av kampen
              holder båndene en klar sirkel av sølv rundt henne, mens marerittet ligger i kantene og prøver seg inn igjen mellom hver runde av båndene.
   1 enhet ≈ 0,4 m. Vannet under henne er origo (y = 0); hun svever 28 piksler over. Kameraet står lavt (2,1 enheter) og ser litt opp, så månen står bak kroppen.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 488, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 2.1, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 226], GAPY = 28;
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]];
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  /* Månen: midten bak kroppen hennes, radien 62 piksler. Lyset kommer bakfra til høyre, så den lyse randen ligger til høyre og oppe. */
  const MOON = dirOf(394, 126), MR = 62 / fpx, MX = (() => { const r = [RT[0], 0, RT[1]], u = [MOON[1] * r[2] - MOON[2] * r[1], MOON[2] * r[0] - MOON[0] * r[2], MOON[0] * r[1] - MOON[1] * r[0]], l = Math.hypot(u[0], u[1], u[2]); return { r, u: [u[0] / l, u[1] / l, u[2] / l] }; })();
  const GAP = gnd(312, 250);
  /* Bredden din Pokémon står på (nede til venstre) og en odde til høyre: [x i bildet, y i bildet, halvakser, dreining]. */
  const SHORE = [[140, 380, 19, 6.5, 0.2], [30, 300, 11, 5, -0.25], [540, 262, 7, 2.6, 0.1]].map(([xs, ys, rx, rz, a]) => { const p = gnd(xs, ys); return [p[0], p[1], rx, rz, a]; });
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';
  const inShape = (L, x, z, grow) => { for (const [cx, cz, rx, rz, a] of L) { const dx = x - cx, dz = z - cz, qx = (cos(a) * dx + sin(a) * dz) / (rx + grow), qz = (-sin(a) * dx + cos(a) * dz) / (rz + grow); if (qx * qx + qz * qz < 1) return true; } return false; };

  /* ---------- GLSL ---------- */
  /* Himmelen: dyp fiolett natt med stjerner, lysere og rosa rundt månen. Månen er en kule lyst bakfra til høyre: en bred sigd, med den mørke siden i svakt jordskinn.
     uSt = (raseriet, tiden, marerittet 0–1 over himmelen, måne­dansen 0–1: ringen i regnbuens farger rundt månen). Den andre bredden: trær i silhuett og små lys fra blomstene. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt;
float sq(float x){ return x * x; }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), eh = max(e, 0.); vec3 M = vec3(${f2(MOON[0])}, ${f2(MOON[1])}, ${f2(MOON[2])}), rel = d - M * dot(d, M);
  vec2 mq = vec2(dot(rel, vec3(${f2(MX.r[0])}, 0., ${f2(MX.r[2])})), dot(rel, vec3(${f2(MX.u[0])}, ${f2(MX.u[1])}, ${f2(MX.u[2])}))) / ${f2(MR)}; float mr = length(mq), md = mr * ${f2(MR)};
  vec3 col = mix(vec3(.105, .075, .200), vec3(.030, .028, .095), smoothstep(0., .42, eh)) + vec3(.34, .20, .40) * exp(-md * md * 9.) * .55 + vec3(.5, .42, .6) * exp(-md * md * 46.) * .2;
  { vec2 g = vec2(az * 75., e * 75.), c = floor(g), f = fract(g) - .5; float h = h21(c); col += vec3(.86, .88, 1.) * step(.925, h) * exp(-dot(f - (h22(c) - .5) * .6, f - (h22(c) - .5) * .6) * (40. + 80. * fract(h * 31.))) * smoothstep(.0, .12, eh) * smoothstep(.9, 1.5, mr) * (.5 + .5 * fract(h * 17.)); }
  float mw = texture2D(uTex, vec2(az * .35 + e * .9, e * 1.6 - az * .2), bias).r; col += vec3(.20, .16, .30) * smoothstep(.5, .85, mw) * smoothstep(.02, .3, eh) * .25;                 /* et bånd av stjernetåke */
  if (mr < 1.02) { float z = sqrt(max(1. - mr * mr, 0.)), lit = smoothstep(-.04, .22, mq.x * .80 + mq.y * .22 - z * .56), mar = texture2D(uTex, mq * .23 + .41, bias).r, ed = 1. - smoothstep(.97, 1.02, mr);
    vec3 mc = mix(vec3(.085, .075, .150) * (.7 + .6 * mar), vec3(1.0, .96, .90) * (.82 + .22 * mar), lit); col = mix(col, mc, ed); }
  col += vec3(1., .93, .88) * exp(-sq(max(mr - 1., 0.) * 5.)) * smoothstep(-.2, .9, mq.x * .8 + mq.y * .2) * .32;                                                                         /* gløden utenfor den lyse randen */
  { float hr = (mr - 1.72) / .16, hk = exp(-hr * hr) * uSt.w; col += (hr < 0. ? mix(vec3(1., .45, .55), vec3(1., .85, .5), smoothstep(-1.4, 0., hr)) : mix(vec3(1., .85, .5), vec3(.45, .7, 1.), smoothstep(0., 1.4, hr))) * hk * .34; }
  { float nm = texture2D(uTex, vec2(az * .9 + uSt.y * .011, e * 2.2 - uSt.y * .017), bias).g * .65 + texture2D(uTex, vec2(az * 2.7 - uSt.y * .02, e * 5.), bias).b * .35, k = uSt.z * smoothstep(.62 - .5 * uSt.z, .9 - .3 * uSt.z, nm + .35 * smoothstep(.0, 1.6, mr - .8) * uSt.z);
    col = mix(col, vec3(.030, .010, .045) + vec3(.22, .03, .10) * smoothstep(.5, .9, nm) * .25, k * .92); }                                                                                 /* marerittet: mørke slør som kryper over himmelen */
  float t1 = .020 + .022 * texture2D(uTex, vec2(az * .33, .13), bias).r + .014 * texture2D(uTex, vec2(az * 2.1, .57), bias).g + .010 * texture2D(uTex, vec2(az * 9., .31), bias).b;
  float sk = 1. - smoothstep(t1 - .002, t1 + .0012, e); vec3 tc = vec3(.016, .018, .040) + vec3(.10, .08, .14) * exp(-md * md * 14.) * .25;
  tc += vec3(.62, .85, 1.) * step(.80, hs(floor(az * 520.) * 1.7)) * (1. - smoothstep(.0, .006, abs(e - .0035))) * (.6 + .4 * sin(uSt.y * 1.1 + floor(az * 520.))) * (1. - .85 * uSt.z) * .8;   /* blomstene på den andre bredden */
  col = mix(col, tc, sk); col = mix(col, vec3(.20, .16, .30) * (1. - .7 * uSt.z), exp(-eh * 55.) * .5);
  if (e < 0.) col = vec3(.03, .03, .07);
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Sølvsjøen: et speil av himmelen og månen. uRing = ringene (0–1 under henne, 2 treffet på henne, 3 treffet på din Pokémon, 4 stedets hendelse, 5 båndene som feier).
     uNm = (marerittets tåke på vannet 0–1, den klare sirkelens radius, tiden, 0): utenfor sirkelen ligger tåka som mørke tunger; innenfor er vannet sølv. */
  const FS_SJO = `varying vec3 vW; uniform vec4 uRing[6], uNm, uAz;
${CO}
${SKYFN}
${shapeFn('shoreM', SHORE, 0.78)}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9 + vec2(uTime * .01, 0.)).b; vec3 V = normalize(cameraPosition - vW);
  float sh = shoreM(p, (n1 - .5) * .3 + (n2 - .5) * .12); vec2 g = vec2(0.); float rs = 0.;
  for (int i = 0; i < 6; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = p - r.xy; float l = length(d), x = (l - r.z) / (.1 + r.z * .06), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rs += e; } }
  vec3 N = normalize(vec3(g.x * .5 + (n3 - .5) * .022, 1., g.y * .5 + (n2 - .5) * .022)), R = reflect(-V, N); R.y = abs(R.y); float fr = pow(1. - max(dot(N, V), 0.), 3.), F = mix(.5, .98, fr);
  vec3 col = mix(vec3(.010, .012, .035), min(skyCol(R, .6), vec3(1.4)), F);
  vec2 rel = p - uAz.xy; float rl = length(rel); col += vec3(.80, .78, 1.) * (uAz.z * exp(-rl * rl / 40.) * .07 + rs * .18);
  /* marerittet på vannet */
  float nm = texture2D(uTex, p * .035 + vec2(uNm.z * .012, -uNm.z * .008)).g * .6 + texture2D(uTex, p * .11 - vec2(uNm.z * .02, uNm.z * .013)).r * .4;
  float edge = smoothstep(uNm.y * .72, uNm.y * 1.15, rl + (nm - .5) * uNm.y * .9), k = uNm.x * edge * smoothstep(.2, .55, nm + .35 * edge);
  col = mix(col, vec3(.022, .008, .034) + vec3(.30, .04, .14) * smoothstep(.62, .9, nm) * .22, k * .94) + vec3(.95, .80, 1.) * uNm.x * exp(-sq((rl - uNm.y * .86) / 1.1)) * .10;
  if (sh > 0.) { float gr = texture2D(uTex, p * .6).b; vec3 lnd = mix(vec3(.018, .034, .040), vec3(.050, .085, .080), gr) * (uShC * 2.2 + uKeyC * 1.2) * (1. - .6 * k); col = mix(col, lnd, smoothstep(0., .22, sh)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Blomstene: små klokker av lys på tynne stilker (aS = x, z, høyde, frø). De puster i takt (uBl.x), slukner i marerittet (utenfor den klare sirkelen) og blusser når båndene går forbi. */
  const VS_BL = `attribute vec4 aS; varying vec2 vQ; varying vec3 vI; uniform vec4 uBl, uNm; uniform float uTime;
void main(){ float sw = sin(uTime * 1.1 + aS.w * 40.) * .06; vec3 b = vec3(aS.x + sw * aS.z, aS.z, aS.y); vec4 mv = viewMatrix * vec4(b, 1.); float sz = (.11 + .08 * fract(aS.w * 7.3)) * (1. + .2 * uBl.x);
  mv.xy += position.xy * sz; vQ = position.xy; float rl = length(b.xz), dark = uNm.x * smoothstep(uNm.y * .8, uNm.y * 1.2, rl), sweep = exp(-((rl - uBl.y) / 2.2) * ((rl - uBl.y) / 2.2)) * uBl.z;
  vI = vec3(aS.w, (.55 + .45 * sin(uTime * (.8 + fract(aS.w * 3.1)) + aS.w * 50.) * .5 + .3 * uBl.x) * (1. - .88 * dark) + 1.2 * sweep, -mv.z); gl_Position = projectionMatrix * mv; }`;
  const FS_BL = `varying vec2 vQ; varying vec3 vI;
${CO}
void main(){ float r = length(vQ), an = atan(vQ.y, vQ.x), pet = smoothstep(.56, .30, r / (.80 + .20 * cos(an * 5. + vI.x * 30.))), core = exp(-r * r * 30.), halo = exp(-r * r * 3.6) * .42;
  vec3 c = mix(vec3(.50, .78, 1.), vec3(.90, .66, 1.), fract(vI.x * 5.7)) * (pet * .55 + halo) + vec3(1., .98, .9) * core * .8; float a = (pet * .85 + halo + core) * vI.y; if (a < .01) discard; gl_FragColor = vec4(c * vI.y, 0.); }`;
  const VS_STK = `attribute vec4 aS; varying float vY; uniform float uTime; void main(){ float sw = sin(uTime * 1.1 + aS.w * 40.) * .06; vec3 p = vec3(aS.x + position.x + sw * position.y * aS.z, position.y * aS.z, aS.y); vY = position.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FS_STK = `varying float vY;
${CO}
void main(){ gl_FragColor = vec4(mix(vec3(.02, .05, .05), vec3(.07, .15, .13), vY) * (uShC * 2. + uKeyC), 1.); }`;
  /* Måne­dansens bånd: tre ringer av lys som svinger rundt henne. aS = (rundt ringen 0–1, kanten −1..1, hvilken ring). uDn = (radien som feier ut, styrken, tiden). */
  const VS_DN = `attribute vec3 aS; varying vec3 vS; varying float vZ; uniform vec4 uDn; uniform vec3 uHome;
void main(){ float i = aS.z, an = aS.x * 6.2832, tl = .42 + .3 * i, sp = uDn.z * (.5 + .22 * i) + i * 2.1, R = uDn.x * (1. - .16 * i), wd = .2 + .05 * i;
  vec3 ex = vec3(cos(sp), 0., sin(sp)), ey = vec3(-sin(sp) * sin(tl), cos(tl), cos(sp) * sin(tl)), ez = normalize(cross(ex, ey));
  vec3 p = uHome + (ex * cos(an) + ey * sin(an)) * R + ez * aS.y * wd; p.y = max(p.y, .06); vS = aS; vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_DN = `varying vec3 vS; varying float vZ; uniform sampler2D uTex; uniform vec4 uDn;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float ed = 1. - abs(vS.y), n = texture2D(uTex, vec2(vS.x * 5. - uDn.z * .25, vS.z * .3 + .2)).g, a = smoothstep(0., .7, ed) * (.45 + .55 * smoothstep(.3, .7, n)) * uDn.y * fxSoft(vZ, .4); if (a < .004) discard;
  vec3 c = vS.z < .5 ? vec3(1., .62, .85) : vS.z < 1.5 ? vec3(.58, .78, 1.) : vec3(1., .88, .58); c = mix(c, vec3(1.), smoothstep(.5, 1., ed) * .6); gl_FragColor = vec4(c * a * 1.1, 0.); }`;

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 176); gr.addColorStop(0, '#0a0a22'); gr.addColorStop(1, '#2a1c48'); g.fillStyle = gr; g.fillRect(0, 0, 512, 176);
    C.blob(394, 126, 62, '#f4ecde', 0.9, 0, 1); C.blob(372, 122, 58, '#1c1836', 0.96, 0, 1); C.blob(394, 126, 150, '#8a6ab0', 0.25, 1, 1);
    const gf = g.createLinearGradient(0, 176, 0, 384); gf.addColorStop(0, '#2a2248'); gf.addColorStop(1, '#06061a'); g.fillStyle = gf; g.fillRect(0, 176, 512, 208);
    C.lightSet({ amb: '#dcd8f0', sat: 1.02, lift: '#0c0a1e', rim: [{ col: '#fff0e0', dx: 0.8, dy: 0.6, a: 0.45 }] });
    C.blob(S.foe[0], S.foe[1] + GAPY, 40 * S.fk, '#05041a', 0.34, 0, 0.2); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#04040c', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 176, use: [], pose: { cz: 1.075, k: 1.1, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Psychic']] }, rage: { len: 3.2, cues: [[0, 'rumble'], [0.6, 'sfx', 'Dark Void'], [2.2, 'cry'], [2.3, 'sfx', 'Lunar Dance']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#f0e0ff', glow: '#000000', fog: '#1a1634', glowH: 1, ink: '#08061a' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.NU = { uNm: K.uv(V4(0, 60, 0, 0)) };
      S.WU = Object.assign({ uRing: K.uv(Array.from({ length: 6 }, () => V4(0, 0, 0, 0))), uAz: K.uv(V4(0, 0.4, 1, 0)) }, SU, S.NU);
      S.sjo = add(new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), K.shader(VS_W, FS_SJO, S.WU)));
      /* Blomstene på bredden: klynger [x i bildet, y i bildet, radius, antall, høyde]. Stilkene i lag 0, klokkene i laget oppå (de lyser). */
      { const A = []; let sd = 1; for (const [xs, ys, r, n, h] of [[40, 236, 3.2, 26, 1.5], [96, 262, 2.6, 20, 1.2], [14, 280, 3, 22, 1.7], [150, 300, 2.4, 14, 1.0], [8, 214, 2.2, 14, 1.3], [498, 250, 2.6, 18, 1.2], [470, 270, 2, 12, 1.0], [250, 330, 3, 14, 1.1]]) { const c = gnd(xs, ys);
          for (let i = 0; i < n; i++) { const a = rnd(sd, 1) * TAU, d = r * Math.sqrt(rnd(sd, 2)), x = c[0] + cos(a) * d, z = c[1] + sin(a) * d * 0.7; sd++; if (!inShape(SHORE, x, z, 0.3)) continue; A.push(x, z, h * (0.6 + 0.6 * rnd(sd, 3)), rnd(sd, 4)); } }
        const n = A.length / 4, mk = pos => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = n; return g; };
        add(new T.Mesh(mk([-0.02, 0, 0, 0.02, 0, 0, 0, 1, 0]), K.shader(VS_STK, FS_STK, {}, { side: T.DoubleSide })));
        S.BLU = Object.assign({ uBl: K.uv(V4(0, 0, 0, 0)) }, S.NU); const g2 = mk([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]); g2.setIndex([0, 1, 2, 2, 1, 3]);
        S.bl = new T.Mesh(g2, F.mat(VS_BL, FS_BL, S.BLU, { lag: 2, bl: 'add' })); F.inn(S.bl, 2, 20); }
      /* Lysfnuggene som stiger fra blomstene, tåka over vannet, og båndene */
      { const c = gnd(60, 258); S.fnugg = F.korn('stov', { n: 90, seed: 21, kilde: { p: [c[0], 1.4, c[1]], r: [9, 1.2, 6], form: 'boks' }, fart: { dir: [0, 1, 0], v: [0.1, 0.45], spre: 0.9 }, liv: [4, 8], str: [0.03, 0.07], farger: ['#ffffff', '#cfe6ff', '#b08af0', '#2a1c5a'], glo: 0.9, kjol: 0.5, a: 0.85 }); }
      S.fn2 = F.korn('stov', { n: 60, seed: 23, kilde: { p: [0, 1.6, 0.4], r: [7, 1.6, 5], form: 'boks' }, fart: { dir: [0, 1, 0], v: [0.05, 0.3], spre: 1.2 }, liv: [4, 8], str: [0.025, 0.06], farger: ['#ffffff', '#ffe0f4', '#c8a0ff', '#2a1c5a'], glo: 0.9, kjol: 0.5, a: 0.7 });
      S.teppe = F.teppe({ y: 0, hoyde: 1.3, farge: '#8a7cc0', skygge: '#2a2452', a: 0.022, vind: [0.25, 0.1], frekv: 0.035, hull: 0.5, topp: 0.7, langt: 110 });
      { const n = 110, P3 = [], S3 = [], I = []; for (let b = 0; b < 3; b++) for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { P3.push(0, 0, 0); S3.push(i / n, e, b); }
        for (let b = 0; b < 3; b++) for (let i = 0; i < n; i++) { const o = b * (n + 1) * 2 + i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P3), 3)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(S3), 3)); g.setIndex(I);
        S.DU = { uDn: K.uv(V4(0, 0, 0, 0)), uHome: K.uv(new T.Vector3(0, 2.4, 0.4)) }; S.dn = new T.Mesh(g, F.mat(VS_DN, FS_DN, S.DU, { lag: 2, bl: 'add' })); F.inn(S.dn, 2, 26); }
      return S; },
    dress(S, K_, T, fig, m) { S.mp = [m.x, m.z]; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT - 0.45 : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      /* Raseriet: marerittet kryper inn (0–2,2 s), så feier båndene det ut (2,2–3,6 s). Etterpå holder båndene en klar sirkel, og tåka prøver seg inn mellom hver runde (7 s). */
      const hz = fh < 2 ? Math.exp(-fh / 0.5) : 0, fz = fa >= 0 ? Math.exp(-fa / 0.6) : 0, DT = 2.2, PR = 7;
      const nmIn = out < 0 ? 0 : sm5(out / DT), dans = out < DT ? 0 : sm5((out - DT) / 1.4), cyc = out < DT + 1.4 ? 0 : ((out - DT - 1.4) % PR) / PR, creep = out < DT + 1.4 ? 0 : sm5((cyc - 0.25) / 0.6) * (1 - sm5((cyc - 0.9) / 0.1));
      const Rclear = out < 0 ? 60 : out < DT ? mix(60, 3.5, sm5(out / DT)) : mix(3.5, 12.5, dans) - 4.5 * creep, nmK = nmIn;
      S.NU.uNm.value.set(nmK, Rclear, t, 0);
      /* Båndene: tre ringer som vokser ut på brølet og blir stående rundt henne; hver runde (7 s) puster de ut og feier tåka tilbake. */
      const sweep = out >= DT + 1.4 ? Math.exp(-sq((cyc - 0.95 < -0.5 ? cyc + 0.05 : cyc - 0.95) / 0.06)) : 0, Rd = out < DT ? 0 : mix(0.5, 6.2, dans) + 0.5 * sin(t * 0.8) + 1.6 * (1 - creep) * (out >= DT + 1.4 ? 0.3 : 0);
      S.DU.uDn.value.set(Rd, out < DT ? 0 : 0.4 * dans + 0.3 * sweep + 0.3 * (dans < 1 ? sin(dans * PI) : 0), t, 0); S.dn.visible = out >= DT;
      /* Ringene i vannet: nedvinden under henne (to i hver sin takt), treff, stedets hendelse, og ringen som går ut når båndene feier. */
      const R = S.WU.uRing.value, TD = 2.4;
      for (let i = 0; i < 2; i++) { const q = t / TD - i * 0.5, a = (q - floor(q)) * TD; R[i].set(0, 0.4, 0.3 + a * 2.1, 0.55 * (1 - a / TD)); }
      if (fh < 2.4) R[2].set(0, 0.4, 0.4 + fh * 6, 1.5 * (1 - fh / 2.4)); else R[2].w = 0;
      const h = o.hit; if (h && h[2] >= 0 && h[2] < 2) R[3].set(h[0], h[1], 0.3 + h[2] * 4, 1.2 * (1 - h[2] / 2)); else R[3].w = 0;
      if (fa >= 0 && fa < 2.6) R[4].set(GAP[0], GAP[1], 0.4 + 9 * (1 - Math.exp(-fa / 0.6)), 1.8 * (1 - fa / 2.6)); else R[4].w = 0;
      { const a = out >= DT && out < DT + 2.4 ? out - DT : -1; if (a >= 0) R[5].set(0, 0.4, 0.5 + 20 * (1 - Math.exp(-a / 0.8)), 1.6 * (1 - a / 2.4)); else if (eT < 2.5) R[5].set(0, 0.4, 0.3 + eT * 5, 1.4 * (1 - eT / 2.5)); else R[5].w = 0; }
      const az = 1 + 0.25 * sin(t * 1.3) + 0.9 * hz + 0.8 * dans; S.WU.uAz.value.z = az;
      /* Blomstene puster i takt med henne; lysfnuggene blir borte i marerittet og kommer tilbake med dansen. */
      S.BLU.uBl.value.set(0.5 + 0.5 * sin(t * 1.3), Rclear, dans * (0.4 + 0.6 * sweep) + (out >= DT && out < DT + 2 ? 1 - (out - DT) / 2 : 0), 0);
      S.fnugg.sett({ a: 0.85 * (1 - 0.85 * nmIn * (1 - 0.5 * dans)) }); S.fn2.sett({ a: 0.7 * (1 - nmIn * (1 - dans)) + 0.3 * dans }); S.teppe.u.uA.value = 0.022 + 0.05 * nmIn * (1 - 0.6 * dans);
      { const tc = nmIn * (1 - 0.6 * dans); S.teppe.u.uLiC.value.set(mix(0.54, 0.23, tc), mix(0.49, 0.14, tc), mix(0.75, 0.34, tc)); S.teppe.u.uSkC.value.set(mix(0.16, 0.04, tc), mix(0.14, 0.016, tc), mix(0.32, 0.08, tc)); }
      /* Himmelen: marerittet slører månen, og med dansen kommer ringen i regnbuens farger. */
      SU.uSt.value.set(rg, t, nmIn * (1 - 0.88 * dans) + 0.08 * creep, dans * (0.7 + 0.3 * sin(t * 0.9)) + 0.3 * sweep);
      /* Stedets lys: månen bakfra til høyre (kjølig sølv med litt rosa). I marerittet mørkner det; i dansen kommer lyset tilbake, sterkere. */
      const lk = 1 - 0.55 * nmIn * (1 - dans) + 0.25 * dans;
      U.uKey.value.set(MOON[0], MOON[1] + 0.3, MOON[2]).normalize(); U.uKeyC.value.setRGB(0.46 * lk, 0.44 * lk, 0.62 * lk); U.uShC.value.setRGB(0.15 * lk, 0.13 * lk, 0.27 * lk);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(60, 700, 0.85); U.uFogC.value.setRGB(mix(0.13, 0.04, nmIn * (1 - 0.6 * dans)), mix(0.11, 0.02, nmIn * (1 - 0.6 * dans)), mix(0.24, 0.07, nmIn * (1 - 0.6 * dans)));
      F.lys(0, [0, 1.6, 0.6], '#e8d0ff', 9, 0.5 + 0.6 * dans + 0.5 * hz); F.lys(1, [GAP[0], 1.4, GAP[1]], '#c8b0ff', 8, 1.2 * fz);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.fz = fz; S.hz = hz; S.out = out; S.nm = nmIn; S.dans = dans; S.sweep = sweep; S.creep = creep; S.fa = fa; S.lk = lk; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, hz = S3.hz || 0, fz = S3.fz || 0, out = S3.out == null ? -1 : S3.out, nm = S3.nm || 0, dans = S3.dans || 0, sweep = S3.sweep || 0, creep = S3.creep || 0, fa = S3.fa == null ? -1 : S3.fa, gap = GAPY * As.fk / 1.1, dk = nm * (1 - dans), t = As.t;
      C.lightSet({ amb: C.blend(C.blend('#dedaf2', '#8a82a8', dk), '#f0e6fa', dans * 0.6), sat: 1.03, lift: C.blend('#0e0c22', '#060410', dk),
        lights: [{ col: '#fff0e8', a: 0.14 * (1 - dk) + 0.12 * dans, h: 0.6, top: 1 }, { col: '#ffb8e0', a: 0.1 * dans + 0.14 * sweep + 0.1 * hz, h: 0.5 }], rim: [{ col: '#fff4e8', dx: ASJ ? -0.9 : 0.9, dy: 0.6, a: 0.6 * (1 - 0.6 * dk) + 0.15 * dans }, { col: '#b8c8ff', dx: 0, dy: -1, a: 0.22 * (1 - dk) + 0.2 * dans }, { col: '#ff6aa0', dx: -1, dy: -0.4, a: 0.3 * dk }],   /* asj: månekanten fra høyre, der den lyse randen av sigden står (MOON = dirOf(394, 126); før dx 0,9) */
        me: { amb: C.blend(C.blend('#d2cee6', '#7a7296', dk), '#e6dcf4', dans * 0.5), lights: [{ col: '#fff0e8', a: 0.1 * (1 - dk), h: 0.6, top: 1 }], rim: [{ col: '#fff4e8', dx: ASJ ? -0.9 : 0.9, dy: 0.7, a: 0.5 * (1 - 0.6 * dk) }, { col: '#ff6aa0', dx: -1, dy: 0.2, a: 0.3 * dk }] } });   /* asj: også din egen får månekanten fra høyre */
      /* Hun svever over sjøen: skyggen på vannet og speilbildet under */
      C.blob(As.foe[0], As.foe[1] + gap, 42 * As.fk, '#04031a', 0.3, 0, 0.2);
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.34 * (1 - 0.6 * dk), len: 0.85, hq: 1 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.4, col: '#04040c', sy: 0.2 });
      /* marerittet i kantene av bildet: mørke tunger som puster (i 2D, oppå alt) */
      const eg = nm * (0.95 - 0.32 * dans + 0.3 * creep); if (eg > 0.01) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, bx = 256 + cos(a) * 330, by = 170 + sin(a) * 215, r = 150 + 40 * sin(t * 0.7 + i * 1.9) + 60 * creep; C.blob(bx, by, r, i % 3 ? '#0a0414' : '#1a0620', 0.8 * eg, 0, 0.8); }
      P.bloom = 0.16 + 0.08 * dans + 0.08 * sweep; P.bloomT = 0.78; P.vig = 0.2 + 0.2 * dk; P.vigc = '#05030e'; P.grain = 0.022; P.grade = { sat: 1.06 - 0.2 * dk, con: 1.03, exp: 1 };
      if (fa >= 0 && fa < 1.4) (P.shock || (P.shock = [])).push({ x: 300, y: 236, r: 20 + 150 * fa, w: 12 + 18 * fa, a: 12 * (1 - fa / 1.4) * (1 - fa / 1.4), sy: 0.34 });   /* rommet bøyer seg */
      if (out >= 2.2 && out < 3.4) P.sh = (P.sh || 0) + 0.9 * Math.exp(-(out - 2.2) / 0.4); if (fz > 0.5) P.sh = (P.sh || 0) + 0.8 * fz; } });
  function sq(x) { return x * x; }
})();
