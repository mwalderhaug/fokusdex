'use strict';
/* Fokusdex – Cobalion (638): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(638) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:638a'  FJELLRYGGEN OVER MISTRALTON I SOLNEDGANG. En smal rygg av gras og skifer høyt over dalene. Cobalion står på en steinhelle på kammen, stålblå mot en åpen,
              gyllen himmel. Bak ham faller landet av: fjellrygger i dis, lag bak lag, og langt nede til venstre lysene fra Mistralton. Sola står lavt bak de
              fjerneste ryggene og lyser graset bakfra, så stråene har en kant av gull. Vinden går over kammen: graset bølger, strå og støv flyr forbi.
              Hugget (signaturen): når han går til angrep, går et smalt skjær av lys tvers over himmelen bak ham.
              Stedet slår til (Ancient Chamber): en blokk raser ned i gløtten mellom de to og knuses i grus og støv.
              Fase 2: hugget deler bildet (en klinge av lys fra kant til kant på brølet, og skyene deler seg langs den), himmelen mørkner til dyp blå med en siste
              rød stripe, stjernene kommer fram, og lysbuen (Sacred Sword) reiser seg over hodet hans og blir stående som det ene lyset på kammen.
   1 enhet ≈ 0,4 m. Plassen (der han står) er origo, kammen er y = 0. Kameraet står i brysthøyde og ser mot −z og litt mot +x. Vinden går mot venstre i bildet.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 638, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]], azOf = xs => VIEW.a + Math.atan((xs - 256) / fpx), DH = VIEW.prj(0, 0, 0)[2];
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const WIND = (() => { const x = -RT[0] - 0.2 * FW[0], z = -RT[1] - 0.2 * FW[1], l = Math.hypot(x, z); return [x / l, z / l]; })();
  const SUN = dirOf(214, 104), GAP = gnd(312, 240);
  /* Kammen: en stripe langs en knekklinje (x, z, halv bredde), fra bak oss, forbi ham og innover til den faller av. Hella han står på: to lober. */
  const RIDGE = [[-16, 44, 15], [-7, 16, 14], [1, 0, 12.5], [9, -26, 10], [5, -62, 8], [-10, -104, 5.5]];
  const ROCK = [[1.2, -0.3, 6.4, 3.4, -0.25], [-2.6, 1.3, 3.4, 2.1, 0.4]];
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';
  const inShape = (L, x, z, grow) => { for (const [cx, cz, rx, rz, a] of L) { const dx = x - cx, dz = z - cz, qx = (cos(a) * dx + sin(a) * dz) / (rx + grow), qz = (-sin(a) * dx + cos(a) * dz) / (rz + grow); if (qx * qx + qz * qz < 1) return true; } return false; };
  /* Avstanden inn fra kanten av kammen (pluss = inne på den), i JS og i GLSL */
  const ridgeD = (x, z) => { let best = -1e9; for (let i = 0; i < RIDGE.length - 1; i++) { const a = RIDGE[i], b = RIDGE[i + 1], bx = b[0] - a[0], bz = b[1] - a[1], k = c01(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz)), d = Math.hypot(x - a[0] - bx * k, z - a[1] - bz * k); best = max(best, mix(a[2], b[2], k) - d); } return best; };
  const RIDGEFN = 'float ridgeD(vec2 p){ float m = -1e9; ' + RIDGE.slice(0, -1).map((a, i) => { const b = RIDGE[i + 1]; return `{ vec2 a = vec2(${f2(a[0])}, ${f2(a[1])}), ba = vec2(${f2(b[0] - a[0])}, ${f2(b[1] - a[1])}); float k = clamp(dot(p - a, ba) / dot(ba, ba), 0., 1.); m = max(m, mix(${f2(a[2])}, ${f2(b[2])}, k) - length(p - a - ba * k)); }`; }).join(' ') + ' return m; }';

  /* ---------- GLSL ---------- */
  /* Himmelen og landet under: en gyllen solnedgang (gull ved horisonten, fersken, så blågrønt øverst) med lange, tynne skyer, sola lavt bak de fjerneste ryggene, og
     fem lag fjellrygger i dis som fortsetter NED under øyehøyde (vi står høyt). uSt = (raseriet, skyenes drift, hugget i himmelen 0–1, 0). uCut = hugget: (a, b, c) for
     linja a·az + b·e + c = 0 i himmelen, og styrken. I raseriet mørkner alt til dyp blå med en rød stripe, og stjernene kommer. */
  const SKYFN = `uniform sampler2D uTex; uniform vec4 uSt, uCut;
float sq(float x){ return x * x; }
vec3 skyCol(vec3 d, float bias){ float e = d.y, az = atan(d.x, -d.z), rg = uSt.x, eh = max(e, 0.); vec3 S = vec3(${f2(SUN[0])}, ${f2(SUN[1])}, ${f2(SUN[2])}); float md = length(d - S);
  vec3 c2 = mix(vec3(.98, .68, .32), vec3(.62, .16, .10), rg), c1 = mix(vec3(.92, .50, .40), vec3(.16, .10, .26), rg), c0 = mix(vec3(.15, .32, .52), vec3(.020, .030, .090), rg);
  vec3 col = mix(c2, c1, smoothstep(0., mix(.13, .05, rg), eh)); col = mix(col, c0, smoothstep(mix(.08, .03, rg), .45, eh));
  col += mix(vec3(1., .78, .42), vec3(.9, .3, .12), rg) * (exp(-md * md * 5.) * .22 + exp(-md * md * 60.) * .4) * (1. - .55 * rg);
  { vec2 g = vec2(az * 80., e * 80.), c = floor(g), f = fract(g) - .5; float h = h21(c); col += vec3(.85, .9, 1.) * step(.93, h) * exp(-dot(f - (h22(c) - .5) * .6, f - (h22(c) - .5) * .6) * 70.) * smoothstep(.04, .2, eh) * rg * .8; }
  float cu = (uCut.x * az + uCut.y * e + uCut.z), ck = exp(-cu * cu * 9000.) * uCut.w, cw = exp(-cu * cu * 260.) * uCut.w;                                    /* hugget: en klinge av lys, og skyene som viker */
  float ci = texture2D(uTex, vec2(az * .42 + uSt.y, e * 6. + .2), bias).r * .6 + texture2D(uTex, vec2(az * 1.1 + uSt.y * 1.7, e * 14.), bias).g * .4;
  float cl = smoothstep(.5, .74, ci) * smoothstep(.015, .09, eh) * (1. - smoothstep(.3, .5, eh)) * (1. - .85 * cw);
  col = mix(col, mix(mix(vec3(1., .70, .46), vec3(.56, .40, .58), smoothstep(.0, .28, eh)), vec3(.20, .10, .20), rg) + vec3(1., .8, .5) * exp(-md * md * 8.) * .3 * (1. - rg), cl * .8);
  col = mix(col, vec3(1.5, 1.2, .8), (1. - smoothstep(.026, .030, md)) * (1. - .7 * rg));                                                              /* sola */
  col += vec3(1., .92, .72) * (ck * 1.6 + cw * .16);
  /* fjellryggene: fem lag, fra de fjerneste (bleke, i dis) til de nærmeste (mørke, under oss) */
  for (int i = 0; i < 5; i++) { float fi = float(i), n = texture2D(uTex, vec2(az * (.22 + .11 * fi) + fi * .37, .13 + .19 * fi), bias).r, n2 = texture2D(uTex, vec2(az * (1.3 + .6 * fi) + fi, .51), bias).g;
    float h = .034 - .030 * fi + (.055 - .004 * fi) * n + .012 * n2 + (i == 0 ? .05 * exp(-sq((az - (${f2(azOf(120))})) / .07)) : 0.), k = fi / 4.;
    vec3 rc = mix(mix(vec3(.86, .56, .40), vec3(.30, .14, .16), rg), mix(vec3(.16, .17, .28), vec3(.030, .034, .075), rg), k * k * .6 + k * .4) + mix(vec3(1., .7, .4), vec3(.6, .2, .1), rg) * exp(-md * md * 10.) * .16 * (1. - k);
    rc = mix(rc, mix(vec3(.98, .70, .46), vec3(.20, .10, .14), rg), smoothstep(.0, .09, h - e) * (.55 - .35 * k));                                      /* disen i dalene */
    col = mix(col, rc, 1. - smoothstep(h - .0018, h + .0012, e)); }
  { vec2 tq = vec2((az - (${f2(azOf(64))})) * 620., (e + .052) * 900.), tc = floor(tq); float on = step(.5, hs(tc.x * 3.7 + tc.y * 9.1)) * step(abs(tq.x), 16.) * step(abs(tq.y), 3.5);
    col += vec3(1., .74, .40) * on * (1. - smoothstep(.1, .34, length(fract(tq) - .5))) * (.5 + .5 * rg) * (.7 + .3 * sin(uTime * 2. + tc.x)); }                 /* Mistralton langt der nede */
  return col; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SKY = `varying vec3 vW;
${CO}
${SKYFN}
void main(){ gl_FragColor = vec4(skyCol(normalize(vW - cameraPosition), 0.), 1.); }`;
  /* Kammen: torv og skifer. Utenfor kammen er det luft (bakken tegnes ikke), og langs kanten ligger berget bart. uRing = ringer i graset bruker grasets egne. uArc = lysbuens lys på bakken. */
  const FS_GND = `varying vec3 vW, vN; uniform vec4 uArc;
${CO}
${SKYFN}
${RIDGEFN}
${shapeFn('rockM', ROCK, 0.86)}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b, rd = ridgeD(p) + (n1 - .5) * 3. + (n2 - .5) * .8; if (rd < 0.) discard;
  float rk = max(rockM(p, (n1 - .5) * .34 + (n2 - .5) * .12), 1. - smoothstep(.2, 1.6, rd)), st = texture2D(uTex, vec2(dot(p, vec2(.31, .12)) * .42 + n1 * .5, dot(p, vec2(-.12, .31)) * .07)).b, ck = 1. - smoothstep(.0, .035, abs(n2 - .5));
  vec3 turf = mix(vec3(.085, .095, .045), vec3(.21, .19, .085), n2) * (.8 + .4 * n3), stone = mix(vec3(.15, .16, .20), vec3(.34, .34, .38), st) * (.8 + .4 * n3) * (1. - .5 * ck), alb = mix(turf, stone, rk);
  alb *= 1. - .45 * (1. - smoothstep(.0, .5, rd)); vec3 N = normalize(vec3((n3 - .5) * .14, 1., (n2 - .5) * .14)), V = normalize(cameraPosition - vW);
  float d2 = length(p - uArc.xy); vec3 arc = vec3(1., .9, .66) * uArc.w / (1. + d2 * d2 / (uArc.z * uArc.z));
  vec3 col = alb * (uShC + uKeyC * (max(dot(N, uKey), 0.) + .18) + arc) + skyCol(reflect(-V, N) * vec3(1., -1., 1.) * vec3(1., -1., 1.), 2.) * pow(1. - max(dot(N, V), 0.), 3.) * .10 * rk;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Graset: kort, gyllent fjellgras i tuster (aP = x, z, høyde, frø; aQ = bredden), lyst bakfra av sola så toppene har en kant av gull. Vinden legger det i bølger. */
  const VS_GRS = `attribute vec4 aP; attribute float aQ; varying vec3 vW; varying vec3 vI; uniform vec4 uWd, uGu[2]; uniform float uTime;
float sq(float x){ return x * x; }
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ; vec2 b = aP.xy; float h = position.y, H = aP.z;
  float wv = sin(dot(b, uWd.xy) * .2 - uTime * 2.6 + sin(b.y * .09 + uTime * .3) * 2.) * .5 + .5, sw = sin(uTime * (2.1 + fract(sd * 3.)) + sd * 40.); vec2 bend = uWd.xy * uWd.z * (.35 + .85 * wv + .14 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-sq((r - uGu[i].z) / (3. + r * .06))); }
  vec3 w = vec3(b.x, 0., b.y) + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .32, bend.y) * h * h * H; vW = w; vI = vec3(h, sd, wv); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec3 vI; uniform vec4 uArc;
${CO}
void main(){ float h = vI.x, sd = vI.y; vec3 alb = mix(vec3(.060, .070, .030), mix(vec3(.40, .34, .13), vec3(.56, .44, .18), fract(sd * 5.3)), smoothstep(.05, .85, h)) * (.8 + .34 * fract(sd * 9.1));
  float d2 = length(vW.xz - uArc.xy); vec3 arc = vec3(1., .9, .66) * uArc.w / (1. + d2 * d2 / (uArc.z * uArc.z));
  vec3 col = alb * (uShC * .9 + uKeyC * (.35 + .5 * vI.z * h) + arc * (.4 + .9 * h)) + uKeyC * vec3(1., .82, .5) * smoothstep(.55, 1., h) * (.25 + .5 * vI.z) * .55;      /* motlyset i toppene */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const FS_STEIN = `varying vec3 vW, vN;
${CO}
${SKYFN}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN), .35));
  float st = texture2D(uTex, vec2(vW.y * .9 + vW.x * .13, dot(vW.xz, vec2(.21, .17)))).b, n = texture2D(uTex, vW.xz * .4 + vW.y * .3).g; vec3 alb = mix(vec3(.13, .14, .18), vec3(.32, .32, .36), st) * (.8 + .4 * n);
  vec3 col = alb * (uShC * (.75 + .35 * N.y) + uKeyC * (max(dot(N, uKey), 0.) + .1)) + uKeyC * pow(1. - max(dot(N, V), 0.), 3.) * .35;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Lysbuen (Sacred Sword) over hodet hans: en bue av lys som reiser seg bak ham. aS = (langs buen 0–1, kanten −1..1). uBu = (hvor langt den er trukket 0–1, styrken, tiden). */
  const VS_BU = `attribute vec2 aS; varying vec2 vS; varying float vZ; uniform vec4 uBu; uniform vec3 uHome;
void main(){ float s = aS.x * uBu.x, an = mix(-.3, 3.44, s), R = 5.6, wd = .10 + .5 * sin(aS.x * 3.14159) * (.6 + .4 * uBu.x);
  vec3 p = uHome + vec3(-cos(an) * R * ${f2(RT[0])}, sin(an) * R * .92, -cos(an) * R * ${f2(RT[1])}) + vec3(0., 1., 0.) * aS.y * wd * sin(an) + vec3(${f2(RT[0])}, 0., ${f2(RT[1])}) * (-aS.y * wd * cos(an));
  vS = aS; vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_BU = `varying vec2 vS; varying float vZ; uniform sampler2D uTex; uniform vec4 uBu;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float ed = 1. - abs(vS.y), n = texture2D(uTex, vec2(vS.x * 3. - uBu.z * .35, .4)).g, core = smoothstep(.55, 1., ed), a = (smoothstep(0., .8, ed) * (.5 + .5 * n) * .55 + core) * uBu.y * smoothstep(0., .06, vS.x) * fxSoft(vZ, .4); if (a < .004) discard;
  gl_FragColor = vec4(mix(vec3(1., .74, .34), vec3(1., .98, .9), core) * a * 1.15, 0.); }`;

  const tuft = T => { const P = [], blade = (a, lean) => { const c = cos(a), s = sin(a), q = [[-0.06, 0], [0.06, 0], [-0.05, 0.6], [0.05, 0.6], [-0.08, 0.8], [0.08, 0.8], [0, 1]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4], [4, 3, 5], [4, 5, 6]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.14); blade(2.1, 0.22); blade(4.2, 0.18); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#33668e'); gr.addColorStop(0.6, '#f0946a'); gr.addColorStop(1, '#ffbe5c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
    g.fillStyle = '#6a5068'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 126 - 26 * rnd(x, 3)); g.lineTo(512, 150); g.fill();
    const gf = g.createLinearGradient(0, 146, 0, 384); gf.addColorStop(0, '#4a4424'); gf.addColorStop(1, '#1c1c10'); g.fillStyle = gf; g.fillRect(0, 146, 512, 238);
    C.lightSet({ amb: '#f0e6d6', sat: 1.02, lift: '#1c1a26', rim: [{ col: '#ffd08a', dx: -0.8, dy: 0.7, a: 0.5 }] });
    C.contact(S.foe[0], S.foe[1] + 1, 62 * S.fk, { a: 0.45, col: '#0a0a10', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#0a0a10', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.14, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.6, cues: [[0.1, 'wind']] }, field: { len: 1.9, cues: [[0, 'rumble'], [1.0, 'hit'], [1.0, 'sfx', 'Rock Slide']] }, rage: { len: 2.4, cues: [[0, 'rumble'], [0.5, 'sfx', 'Sacred Sword'], [0.8, 'cry']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ffd9a0', glow: '#000000', fog: '#d09a78', glowH: 1, ink: '#0c0c16' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const SU = S.SU = { uTex: F.U.uTex, uSt: K.uv(V4(0, 0, 0, 0)), uCut: K.uv(V4(0, 1, 0, 0)) }, AU = S.AU = { uArc: K.uv(V4(0, 0.5, 7, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(600, 40, 24), K.shader(VS_W, FS_SKY, Object.assign({}, SU), { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      S.gnd = add(new T.Mesh(new T.PlaneGeometry(600, 600).rotateX(-PI / 2), K.shader(VS_W, FS_GND, Object.assign({}, SU, AU))));
      { const mat = K.shader(VS_W, FS_STEIN, Object.assign({}, SU), { side: T.DoubleSide });
        for (const [xs, ys, r, sd] of [[316, 208, 0.9, 3], [300, 200, 0.5, 5], [474, 204, 1.2, 8], [500, 196, 0.8, 11], [452, 188, 0.9, 17], [30, 236, 1.7, 21], [112, 192, 1.3, 24], [250, 176, 1.5, 27], [330, 160, 1.4, 31], [210, 152, 2.2, 35]]) { const p = gnd(xs, ys); if (ridgeD(p[0], p[1]) < 0.5) continue; const m = K.boulder(r, sd, { d: 2, j: 0.26, sy: 0.7, flat: 1, mat }); m.position.set(p[0], -0.05, p[1]); m.rotation.y = sd * 1.7; add(m); } }
      { const A = [], Q = []; let n = 0;
        for (let D = 8.5, r = 0; D < 190 && n < 6400; r++) { const sp = 0.8 * (1 + D / 46), wd = 0.72 * (1 + D / 52), x0 = -40 - D * 0.62, x1 = 40 + D * 0.62;
          for (let xs = x0 + rnd(r, 1) * wd; xs < x1 && n < 6400; xs += wd * (0.75 + 0.5 * rnd(n + r * 977, 2))) { const j = (rnd(n, 3) - 0.5) * sp * 0.5, p = [CAM.cp[0] + FW[0] * (D + j) - FW[1] * xs, CAM.cp[2] + FW[1] * (D + j) + FW[0] * xs];
            if (ridgeD(p[0], p[1]) < 1.6 + 2 * rnd(n, 7) || inShape(ROCK, p[0], p[1], 0.1 + 0.5 * rnd(n, 4))) continue;
            let H = (0.8 + 0.7 * rnd(n, 5)) * (1 + D / 200); const sx = 256 + fpx * xs / (D + j); if (sx > 286 && sx < 500 && D + j < DH) H = min(H, CAM.cp[1] * (1 - (D + j) / DH) * 0.82 + 0.12); if (H < 0.25) continue;
            A.push(p[0], p[1], H, rnd(n, 6)); Q.push(0.62 + D / 30); n++; }
          D += sp; }
        const g = tuft(T); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 1)); g.instanceCount = n;
        S.GRU = Object.assign({ uWd: K.uv(V4(WIND[0], WIND[1], 0.4, 0)), uGu: K.uv([0, 1].map(() => V4(0, 0, 0, 0))) }, AU); add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, S.GRU, { side: T.DoubleSide }))); }
      /* Lysbuen */
      { const n = 80, P3 = [], S2 = [], I = []; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { P3.push(0, 0, 0); S2.push(i / n, e); } for (let i = 0; i < n; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P3), 3)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(S2), 2)); g.setIndex(I);
        S.BU = { uBu: K.uv(V4(0, 0, 0, 0)), uHome: K.uv(new T.Vector3(0.6, 0.6, -1.4)) }; S.bue = new T.Mesh(g, F.mat(VS_BU, FS_BU, S.BU, { lag: 2, bl: 'add' })); F.inn(S.bue, 2, 26); }
      /* Lufta: strå og støv i vinden, og gyllent støv i motlyset. */
      S.straa = F.korn('blader', { n: 40, seed: 5, kilde: { p: [24, 1.2, 4], r: [3, 1.1, 17], form: 'boks' }, fart: { dir: [WIND[0], 0.1, WIND[1]], v: [7, 14], spre: 0.2 }, liv: [3, 6], g: 0.6, drag: 0.3, vind: [WIND[0] * 6, 0, WIND[1] * 6], turb: [1.2, 0.3, 0.5, 0.5], str: [0.05, 0.11], farger: ['#ffe9a8', '#b89a48', '#6a5a2a', '#1c180c'], lys: 1.6, gulv: 0, skli: 2, naer: [3, 8] });
      S.stov = F.korn('stov', { n: 90, seed: 21, kilde: { p: [2, 2.6, -2], r: [22, 2.6, 14], form: 'boks' }, fart: { dir: [WIND[0], 0.05, WIND[1]], v: [0.6, 2.2], spre: 0.8 }, liv: [4, 8], str: [0.025, 0.06], farger: ['#fff6d8', '#ffd890', '#e0a050', '#5a3a1a'], glo: 0.75, kjol: 0.5, a: 0.75 });
      S.slor = F.slor('skodde', { n: 8, seed: 6, midt: [4, 1.4, -30], boks: [90, 2, 50], str: [5, 9], liv: [9, 14], vind: [WIND[0] * 3, 0, WIND[1] * 3], farge: '#ffd0a0', skygge: '#8a6a6a', a: 0.14, naer: [10, 28] });
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; S.fp = [GAP[0], 0, GAP[1]];
      /* Stedet slår til: en blokk raser ned i gløtten mellom de to. */
      S.blk = F.brudd({ form: [2.6, 2.2, 2.4], at: [GAP[0] + 0.6, 13, GAP[1] - 0.4], rot: [0.3, 0.6, 0.2], n: 16, seed: 15, treff: [GAP[0] + 0.6, 11.9, GAP[1] - 0.4], tett: 0.3, kraft: 2.4, opp: 0, spinn: 2.6, g: 24, gulv: 0, stoff: 'stein', stov: { n: 12, str: [1, 2.2], farge: '#cfae88', skygge: '#4a3a30' }, grus: { n: 80 } });
      S.puff = F.ring('stov', { p: S.fp, R: 8, hoyde: 1.8, tf: 0.8, t0: 1e9, nr: 70, n: 12, liv: [2.4, 4], farge: '#d8b890', skygge: '#5a4638' }); S.puff.front.u.uA.value = 0.5;
      /* Hugget: klingen av lys bak ham (fra kant til kant i raseriet, kortere når han går til angrep). */
      const a = gnd(-140, 150), b = gnd(700, 128); S.hugg = F.straale({ fra: [a[0], 9, a[1]], til: [b[0], 5, b[1]], r: [0.5, 0.36], farger: ['#ffb040', '#ffe6a0', '#ffffff'], fart: 3, gnister: 0, royk: 0, blomst: 0.1, seed: 9 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT : -1, fh = o.fh == null ? 99 : o.fh, aT = o.aT == null ? 99 : o.aT;
      F.bilde(t); K.far(3200); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      const wr = out < 0 ? 0 : sm5((out - 0.5) / 1.5), gust = 0.5 + 0.5 * sin(t * 0.57) * sin(t * 0.21 + 1), hz = fh < 2 ? Math.exp(-fh / 0.5) : 0, land = fa >= 0 ? fa - 1.0 : -1, lz = land >= 0 ? Math.exp(-land / 0.5) : 0;
      /* Hugget: på brølet (0,5 s etter raseriet) går klingen fra kant til kant, og sporet blir stående i himmelen og blekner. Et angrep gir et kort skjær. */
      const tR = t - out, hk = out >= 0 ? S.hugg.fyr(t, tR + 0.5, tR + 0.95, { dod: 0.8 }) : aT < 3 ? S.hugg.fyr(t, t - aT + 0.26, t - aT + 0.42, { dod: 0.5 }) : S.hugg.fyr(t, 1e9, 1e9 + 1);
      const cutK = out >= 0.5 ? Math.exp(-(out - 0.5) / 2.6) + 0.1 : aT < 2 && aT > 0.26 ? 0.5 * Math.exp(-(aT - 0.26) / 0.5) : 0;
      { const a0 = azOf(-140), e0 = Math.atan2(9 - c[1], 260), a1 = azOf(700), e1 = Math.atan2(5 - c[1], 200), nx = e1 - e0, ny = -(a1 - a0), nl = Math.hypot(nx, ny); SU.uCut.value.set(nx / nl, ny / nl, -(nx * a0 + ny * e0) / nl, cutK); }
      /* Lysbuen over hodet hans reiser seg etter hugget (fra 1,1 s) og blir stående; den puster og blusser når han blir truffet. */
      const bu = out < 1.1 ? 0 : sm5((out - 1.1) / 1.2); S.BU.uBu.value.set(bu, bu * (0.8 + 0.12 * sin(t * 2.1) + 0.4 * hz), t, 0); S.bue.visible = bu > 0.004; S.AU.uArc.value.set(0.6, -0.6, 8, 0.75 * bu * (0.9 + 0.1 * sin(t * 2.1)));
      /* Blokka som raser: sprekker i fallet, knuses i bakken etter 1,0 s */
      S.blk.t0(fa >= 0 ? t - fa + 0.02 : 1e9); S.blk.o3.visible = fa >= 0 && fa < 9; S.puff.t0(land >= 0 ? t - land : 1e9); S.puff.front.o3.visible = land >= 0 && land < 5; if (S.puff.rusk) S.puff.rusk.o3.visible = land >= 0 && land < 5;
      /* Vinden og graset */
      const wk = 0.4 + 0.2 * gust + 0.6 * wr + (out >= 0.5 && out < 2.4 ? 0.5 * Math.exp(-(out - 0.5) / 0.6) : 0), h = o.hit, hkk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0;
      S.GRU.uWd.value.set(WIND[0], WIND[1], wk, 0); S.GRU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hkk ? 2 + 26 * h[2] : 0, hkk ? 0.9 * (1 - h[2] / 2) : 0);
      S.GRU.uGu.value[1].set(fh < 2 ? 0 : S.fp[0], fh < 2 ? 0.6 : S.fp[2], fh < 2 ? 1 + 16 * fh : land >= 0 ? 2 + 26 * land : 0, fh < 2 ? 1.1 * (1 - fh / 2) : land >= 0 && land < 2.4 ? 1.3 * (1 - land / 2.4) : 0);
      S.stov.sett({ a: 0.75 * (1 - 0.5 * rg) }); S.slor.sett({ a: 0.14 * (1 - 0.6 * rg) });
      /* Himmelen og lyset: sola bakfra til venstre; i raseriet mørkner det, og lysbuen tar over. */
      SU.uSt.value.set(rg, t * 0.003 + (out < 0 ? 0 : 0.012 * (out < 2 ? out * out / 4 : out - 1)), 0, 0);
      U.uKey.value.set(SUN[0], SUN[1] + 0.3, SUN[2]).normalize(); U.uKeyC.value.setRGB(mix(1.0, 0.34, rg), mix(0.72, 0.2, rg), mix(0.42, 0.24, rg)); U.uShC.value.setRGB(mix(0.34, 0.085, rg), mix(0.30, 0.09, rg), mix(0.36, 0.2, rg));
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(90, 420, 0.6); U.uFogC.value.setRGB(mix(0.86, 0.16, rg), mix(0.60, 0.08, rg), mix(0.44, 0.14, rg));
      F.lys(0, [0.6, 6, -1.4], '#ffe0a0', 10, 1.3 * bu); F.lys(1, [S.fp[0], 1.2, S.fp[2]], '#ffd8a0', 8, 0.8 * lz);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.bu = bu; S.hz = hz; S.lz = lz; S.out = out; S.hk = hk ? hk.blink || 0 : 0; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, bu = S3.bu || 0, hz = S3.hz || 0, lz = S3.lz || 0, out = S3.out == null ? -1 : S3.out, hk = S3.hk || 0;
      C.lightSet({ amb: C.blend('#f2e8da', '#b4b6d2', rg), sat: 1.03, lift: C.blend('#1e1c2a', '#080a18', rg),
        lights: [{ col: '#ffd890', a: 0.12 * (1 - rg), h: 0.5 }, { col: '#fff0c8', a: 0.2 * bu + 0.14 * hz, h: 0.6, top: 1 }], rim: [{ col: C.blend('#ffd08a', '#ff7a50', rg), dx: ASJ ? 0.9 : -0.9, dy: 0.5, a: 0.55 * (1 - 0.45 * rg) }, { col: '#fff0c8', dx: 0.2, dy: 1, a: 0.5 * bu }],   /* asj: solkanten fra venstre, der sola står (SUN = dirOf(214, 104); før dx −0,9) */
        me: { amb: C.blend('#eadfd0', '#a8aac6', rg), lights: [{ col: '#ffd890', a: 0.1 * (1 - rg), h: 0.5 }, { col: '#fff0c8', a: 0.12 * bu + 0.25 * lz, h: 0.6, top: 1 }], rim: [{ col: '#ffd08a', dx: -0.9, dy: 0.6, a: 0.5 * (1 - 0.45 * rg) }, { col: '#fff0c8', dx: ASJ ? -0.8 : 0.8, dy: 0.6, a: 0.3 * bu }] } });   /* asj: kanten fra lysbuen fra høyre, der buen står for din egen (før dx 0,8); solkanten på din egen står */
      C.contact(As.foe[0] + 1, As.foe[1] + 1, 62 * As.fk, { a: 0.5, col: '#07070e', sy: 0.13 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.42, col: '#07070e', sy: 0.2 });
      P.bloom = 0.14 + 0.08 * bu; P.bloomT = 0.82; P.vig = 0.12 + 0.2 * rg; P.vigc = '#05050f'; P.grain = 0.022; P.grade = { sat: 1.06, con: 1.03, exp: 1 };
      if (hk > 0.02) { P.fl = 0.06 * min(1, hk); P.fc = '#ffe6b0'; } if (out >= 0.5 && out < 1.6) P.sh = (P.sh || 0) + 1.0 * Math.exp(-(out - 0.5) / 0.4); if (lz > 0.5) P.sh = (P.sh || 0) + 1.2 * lz; } });
})();
