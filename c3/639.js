'use strict';
/* Fokusdex – Terrakion (639): bare KAMPARENAEN i 3D (arenaløftet, bolk D, bygget av Fable 15.12 etter work/raids3d/arena_fable_D.md og work/FABLE.md).
   Hentes av G3C.load(639) (kroken arn1, linja X.ARN_D) med c3/fx.js foran. Introen er fortsatt sprite-filmen; dette er stedet en 3D-intro senere bygges i.
   'c3:639a'  TRIAL CHAMBER, DYPT I VICTORY ROAD. En hule i mørkt berg. Lyset er krystallene: oransje staver som står ut av berget til venstre og lyser ham fra siden,
              mindre klynger i bakveggen, og årer som gløder i selve steinen. Terrakion står på en steinhylle midt i rommet. Fra taket henger dryppstein, det står
              støv i lyset, og nå og da slipper småstein fra taket.
              Stedet slår til (Ancient Chamber): en blokk raser fra taket ned i gløtten mellom de to og knuses i grus og støv.
              Fase 2: hula rister, og et stykke av veggen til venstre raser ut (store blokker som blir liggende, en front av støv langs gulvet). Krystallene blusser
              opp, årene i berget tennes utover veggen og gulvet rundt ham, støvet står tett og oransje i lufta, og det regner stein resten av kampen.
   1 enhet ≈ 0,4 m. Plassen (der han står) er origo, gulvet er y = 0. Kameraet står i brysthøyde og ser mot −z og litt mot +x.
   Uten pakken hentes aldri denne fila, så det enkle stedet står som før. Det som er bygget og valgene: work/raids3d/arena_fable_D_status.md. */
(() => {
  if (typeof G3D === 'undefined' || typeof CINE === 'undefined' || typeof G3C === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON;
  const ID = 639, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const f2 = v => (Math.round(v * 1000) / 1000).toFixed(3);

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-9.6, 3.4, 23.2], tg: [-3.6, 1.0, 0], fv: 36, kq: 0.02 }, AIM = [377, 198];
  const fpx = 192 / Math.tan(CAM.fv * PI / 360);
  const VIEW = (() => { let a = Math.atan2(-CAM.cp[0], CAM.cp[2]), th = 0.1;
    const prj = (x, y, z) => { const dx = x - CAM.cp[0], dy = y - CAM.cp[1], dz = z - CAM.cp[2], fx = sin(a), fz = -cos(a), fw = dx * fx + dz * fz, D = fw * cos(th) - dy * sin(th); return [256 + fpx * (-dx * fz + dz * fx) / D, 192 - fpx * (fw * sin(th) + dy * cos(th)) / D, D]; };
    for (let i = 0; i < 40; i++) { const q = prj(0, 0, 0); a += (q[0] - AIM[0]) / fpx * 0.9; th += (q[1] - AIM[1]) / fpx * 0.9; }
    return { a, th, prj }; })();
  const FW = [sin(VIEW.a), -cos(VIEW.a)], RT = [-FW[1], FW[0]];
  const at = (xs, D) => { const r = (xs - 256) / fpx * D; return [CAM.cp[0] + FW[0] * D - FW[1] * r, CAM.cp[2] + FW[1] * D + FW[0] * r]; };
  const dirOf = (xs, ys) => { const ct = cos(VIEW.th), st = sin(VIEW.th), u = (xs - 256) / fpx, v = (192 - ys) / fpx, d = [FW[0] * ct - FW[1] * u + FW[0] * st * v, -st + ct * v, FW[1] * ct + FW[0] * u + FW[1] * st * v], l = Math.hypot(d[0], d[1], d[2]); return [d[0] / l, d[1] / l, d[2] / l]; };
  const gnd = (xs, ys) => { const d = dirOf(xs, ys), k = -CAM.cp[1] / d[1]; return [CAM.cp[0] + d[0] * k, CAM.cp[2] + d[2] * k]; };
  const GAP = gnd(312, 240), ROCK = [[1.4, -0.4, 7.4, 3.8, -0.25], [-3, 1.4, 4, 2.4, 0.4]];
  /* Krystallklyngene: [x i bildet, avstand, største høyde, antall, frø]. Den første er den store til venstre (lyset hans); de andre står i bakveggen og langs gulvet. */
  const KLY = [[238, 50, 10.5, 9, 3], [486, 60, 6.5, 6, 7], [70, 44, 5, 6, 11], [338, 66, 4.5, 5, 15]].map(([xs, D, h, n, sd]) => { const p = at(xs, D); return { p: [p[0], 0, p[1]], h, n, sd }; });
  const RAS = at(150, 54);   /* der veggen raser ut i fase 2 */
  const shapeFn = (name, L, e0) => `float ${name}(vec2 p, float nz){ float m = 0.; ` + L.map(([x, z, rx, rz, a]) => `{ vec2 q = p - vec2(${f2(x)}, ${f2(z)}); q = vec2(${f2(cos(a))} * q.x + ${f2(sin(a))} * q.y, ${f2(-sin(a))} * q.x + ${f2(cos(a))} * q.y) / vec2(${f2(rx)}, ${f2(rz)}); m = max(m, 1. - smoothstep(${f2(e0)}, 1., length(q) + nz)); }`).join(' ') + ' return m; }';

  /* ---------- GLSL ---------- */
  /* Krystallenes lys: fire kilder (plass og styrke; rekkevidden følger høyden). Alt i hula tar imot. uVn = (hvor mye årene i berget lyser, hvor langt ut fra ham de er tent). */
  const KRYFN = `uniform vec4 uCr[4]; uniform vec3 uCrC; uniform vec4 uVn; uniform sampler2D uTex;
float sq(float x){ return x * x; }
vec3 kryLys(vec3 w, vec3 N){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = uCr[i].xyz - w; float d2 = dot(q, q), r = 14. + uCr[i].y * 3.2; s += uCrC * uCr[i].w * (max(dot(N, normalize(q)), 0.) * .8 + .2) / (1. + d2 / (r * r)); } return s; }
float aare(vec3 w){ float n = texture2D(uTex, vec2(w.x + w.z * .7, w.y * 1.4 + w.z * .3) * .045).g, n2 = texture2D(uTex, vec2(w.x * .7 - w.z, w.y + w.x * .2) * .13).b; return (1. - smoothstep(.0, .035, abs(n - .5))) * smoothstep(.35, .7, n2); }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Berget (vegger, dryppstein, blokker): lagdelt, mørkt, med flate fasetter. Årene gløder der de er tent. */
  const FS_BERG = `varying vec3 vW, vN;
${CO}
${KRYFN}
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 N = normalize(mix(Nf, normalize(vN) * sign(dot(normalize(vN), V) + .001), .3));
  float st = texture2D(uTex, vec2(vW.y * .55 + vW.x * .06, dot(vW.xz, vec2(.11, .09)))).b, n = texture2D(uTex, vW.xz * .2 + vW.y * .17).g;
  vec3 alb = mix(vec3(.060, .050, .048), vec3(.175, .145, .125), st) * (.75 + .5 * n);
  float dv = length(vW.xz), on = uVn.x * (1. - smoothstep(uVn.y * .7, uVn.y, dv + (n - .5) * 14.)), ar = aare(vW);
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + kryLys(vW, N) * 2.4) + uCrC * ar * on * (.75 + .35 * sin(uTime * 1.7 + st * 20.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gulvet: bergflate med grus, og hylla han står på (lysere, glattere stein). Sprekkene rundt ham gløder i raseriet. */
  const FS_GULV = `varying vec3 vW, vN; uniform vec4 uRing[2];
${CO}
${KRYFN}
${shapeFn('rockM', ROCK, 0.86)}
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .05).r, n2 = texture2D(uTex, p * .21).g, n3 = texture2D(uTex, p * .9).b, rk = rockM(p, (n1 - .5) * .34 + (n2 - .5) * .12); vec3 v = voro(p * .8 + n1);
  vec3 grus = mix(vec3(.050, .042, .040), vec3(.135, .110, .095), v.z) * (.55 + .45 * smoothstep(.02, .14, v.y - v.x)) * (.8 + .4 * n3);
  float st = texture2D(uTex, vec2(dot(p, vec2(.31, .12)) * .42 + n1 * .5, dot(p, vec2(-.12, .31)) * .07)).b, ck = 1. - smoothstep(.0, .035, abs(n2 - .5));
  vec3 stone = mix(vec3(.105, .090, .085), vec3(.250, .215, .190), st) * (.8 + .4 * n3) * (1. - .5 * ck), alb = mix(grus, stone, rk) * (1. - .45 * smoothstep(.02, .5, rk) * (1. - smoothstep(.5, .98, rk)));
  vec3 N = normalize(vec3((n3 - .5) * .2 * (1. - rk), 1., (n2 - .5) * .2 * (1. - rk)));
  for (int i = 0; i < 2; i++) { vec2 q = p - uRing[i].xy; float d = length(q) - uRing[i].z; alb *= 1. + uRing[i].w * exp(-d * d * .8) * .5; }
  float dv = length(p), on = uVn.x * (1. - smoothstep(uVn.y * .5, uVn.y * .8, dv + (n1 - .5) * 8.)); vec3 c2 = voro(p * .2 + 3.1 + n1 * .5); float cr = (1. - smoothstep(.0, .04, c2.y - c2.x)) * on;
  vec3 col = alb * (uShC + kryLys(vW, N) * 2.2) * (1. - .7 * cr) + uCrC * cr * (.9 + .3 * sin(uTime * 2.1 + c2.z * 20.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const FS_MORK = `varying vec3 vW;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); gl_FragColor = vec4(uFogC * (.55 + .45 * smoothstep(.5, -.1, d.y)), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  const n2d = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (i, j) => rnd(i * 57 + j * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  /* Hulveggen: en halv sylinder rundt rommet, bulket og lenende innover mot taket. I fase 2 mangler stykket som raste (hullet blir stående som en mørk nisje). */
  const wallGeo = T => { const NI = 54, NJ = 14, P = [], I = [], cx = CAM.cp[0] + FW[0] * 6, cz = CAM.cp[2] + FW[1] * 6;
    for (let j = 0; j <= NJ; j++) for (let i = 0; i <= NI; i++) { const th = (i / NI - 0.5) * 2.9, y = -1 + j / NJ * 40, a = VIEW.a + th, R = 66 - 9 * n2d(i * 0.21, j * 0.33, 3) - 5 * n2d(i * 0.6, j * 0.8, 5) - 2 * n2d(i * 1.7, j * 1.9, 7) - 24 * Math.pow(max(y, 0) / 39, 2.2) - 10 * Math.pow(abs(th) / 1.45, 2);
      P.push(cx + sin(a) * R, y, cz - cos(a) * R); }
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) { const o = j * (NI + 1) + i; I.push(o, o + 1, o + NI + 1, o + NI + 1, o + 1, o + NI + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g; };

  /* ---------- Reserven i 2D ---------- */
  const scene2 = S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0a0808'); gr.addColorStop(0.4, '#1c1410'); gr.addColorStop(1, '#0c0a08'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    C.blob(236, 130, 120, '#ff8a2a', 0.3, 1, 1); C.blob(236, 140, 40, '#ffc070', 0.5, 1, 1.6);
    C.lightSet({ amb: '#d8cec4', sat: 1, lift: '#0c0a08', rim: [{ col: '#ff9a40', dx: -1, dy: 0.3, a: 0.5 }] });
    C.contact(S.foe[0], S.foe[1] + 1, 66 * S.fk, { a: 0.5, col: '#040302', sy: 0.14 }); C.contact(S.me[0], S.me[1] - 3, 60 * S.mk, { a: 0.4, col: '#040302', sy: 0.2 }); };
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 120, use: [], pose: { cz: 1.075, k: 1.14, km: 1.9 }, scene: scene2,
    ev: { enter: { len: 0.7, cues: [[0, 'thud']] }, field: { len: 1.9, cues: [[0, 'rumble'], [1.0, 'hit'], [1.0, 'sfx', 'Rock Slide']] }, rage: { len: 2.8, cues: [[0, 'rumble'], [0.5, 'cry'], [0.9, 'sfx', 'Rock Slide'], [1.7, 'boom']] } } });

  /* ---------- Stedet i 3D ---------- */
  X.arena(ID, { home: [0, 0, 0], foe: AIM, me: [190, 372], models: [], edge: null, env: { rim: '#ffb060', glow: '#000000', fog: '#0c0806', glowH: 1, ink: '#060403' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      const KU = S.KU = { uTex: F.U.uTex, uCr: K.uv(KLY.map(k => V4(k.p[0], k.h * 0.45, k.p[2], 1))), uCrC: K.uv(V3(1.0, 0.52, 0.16)), uVn: K.uv(V4(0.3, 26, 0, 0)) };
      S.sky = add(new T.Mesh(new T.SphereGeometry(500, 16, 10), K.shader(VS_W, FS_MORK, {}, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      const berg = K.shader(VS_W, FS_BERG, Object.assign({}, KU), { side: T.DoubleSide });
      add(new T.Mesh(wallGeo(T), berg));
      S.GU = Object.assign({ uRing: K.uv([0, 1].map(() => V4(0, 0, 0, 0))) }, KU); add(new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), K.shader(VS_W, FS_GULV, S.GU)));
      /* Dryppstein i taket (øverst i bildet), blokker og steiner på gulvet. [x i bildet, avstand, lengde, radius] */
      for (const [xs, D, L, r, i] of [[300, 30, 9, 1.5, 1], [352, 42, 12, 1.9, 2], [430, 34, 8, 1.3, 3], [490, 50, 13, 2.1, 4], [250, 60, 11, 1.8, 5], [150, 44, 12, 2, 6], [60, 38, 9, 1.4, 7], [400, 62, 10, 1.6, 8], [520, 30, 8, 1.4, 9], [206, 34, 7, 1.1, 10]]) { const p = at(xs, D), top = 3.4 + 0.1675 * D + 1.6 + L * 0.42, m = add(new T.Mesh(new T.ConeGeometry(r, L, 7, 3).rotateX(PI).translate(0, -L / 2, 0), berg)); m.position.set(p[0], top + L * 0.55, p[1]); m.rotation.y = i * 1.3; m.scale.set(1, 1 + 0.2 * rnd(i, 5), 1 + 0.3 * rnd(i, 6)); }
      for (const [xs, ys, r, sd] of [[316, 209, 1.0, 3], [300, 200, 0.6, 5], [476, 204, 1.4, 8], [504, 195, 0.9, 11], [450, 186, 1.0, 17], [30, 238, 2.0, 21], [110, 193, 1.6, 24], [262, 172, 2.2, 27], [420, 160, 2.6, 31], [200, 158, 3, 35], [330, 152, 2.2, 39]]) { const p = gnd(xs, ys), m = K.boulder(r, sd, { d: 2, j: 0.28, sy: 0.75, flat: 1, mat: berg }); m.position.set(p[0], -0.05, p[1]); m.rotation.y = sd * 1.7; add(m); }
      /* Krystallene: staver med lys inni, i klynger som står ut av berget. */
      S.kmat = F.krystall({ a: '#7a2c06', b: '#ff9a3a', inni: '#ffd080', lys: 1.1, glimt: 0.8 });
      KLY.forEach(k => { for (let i = 0; i < k.n; i++) { const u = rnd(i, k.sd), h = k.h * (i ? 0.3 + 0.6 * rnd(i, k.sd + 1) : 1), r = h * (0.085 + 0.05 * rnd(i, k.sd + 2)), a = i ? rnd(i, k.sd + 3) * TAU : 0, d = i ? 0.6 + 2.6 * Math.sqrt(u) : 0, m = add(new T.Mesh(F.krystallform(h, r, k.sd * 10 + i), S.kmat));
          m.position.set(k.p[0] + cos(a) * d, -0.3, k.p[2] + sin(a) * d * 0.7); m.rotation.set((rnd(i, k.sd + 4) - 0.5) * (i ? 0.9 : 0.24), rnd(i, k.sd + 5) * TAU, (rnd(i, k.sd + 6) - 0.5) * (i ? 0.9 : 0.24)); } });
      /* Lufta: støv i lyset, småstein som slipper fra taket, og disen langs gulvet. */
      S.stov = F.korn('stov', { n: 120, seed: 21, kilde: { p: [KLY[0].p[0] * 0.5, 4, KLY[0].p[2] * 0.5], r: [24, 4, 18], form: 'boks' }, fart: { v: [0.03, 0.2], spre: 3.2 }, liv: [5, 10], str: [0.03, 0.07], farger: ['#fff2d8', '#ffc880', '#c8803a', '#3a2412'], glo: 0.5, kjol: 0.4, a: 0.7 });
      S.drys = F.korn('grus', { n: 36, seed: 8, loop: 1, liv: [1.6, 2.6], kilde: { p: [2, 22, -6], r: [22, 0.5, 14], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0.5, 2], spre: 0.3 }, g: 24, drag: 0.1, str: [0.06, 0.2], gulv: 0, sprett: 0.3, skli: 0.8, farger: ['#c8b8a8', '#6a5a50', '#3a302a', '#140f0c'], lys: 1.6, a: 0 });
      S.dis = F.teppe({ y: 0, hoyde: 2.4, farge: '#8a5a34', skygge: '#1c120c', a: 0.014, vind: [0.15, 0.06], frekv: 0.04, hull: 0.5, topp: 1, langt: 70 });
      /* Raset i fase 2: et stykke av veggen til venstre (blokker som blir liggende), fronten av støv langs gulvet, og grus. */
      S.ras = F.brudd({ form: [11, 9, 6], at: [RAS[0], 13, RAS[1]], rot: [0.1, VIEW.a + 0.5, 0.05], n: 26, seed: 15, treff: [RAS[0] + 2, 9, RAS[1] + 3], tett: 0.25, kraft: 3.4, opp: 0, spinn: 1.8, g: 24, gulv: 0, stoff: { a: '#1c1614', b: '#3c302a', f: '#8a6a50', gloss: 0.05, is: 0 }, stov: { n: 18, str: [2.2, 4.6], farge: '#b08a60', skygge: '#3a2a1c' }, grus: { n: 120 } });
      S.front = F.ring('stov', { p: [RAS[0] + 2, 0, RAS[1] + 4], R: 30, hoyde: 3.4, tf: 1.3, bue: [Math.atan2(-(RAS[1] + 4), -(RAS[0] + 2)) - 1.1, Math.atan2(-(RAS[1] + 4), -(RAS[0] + 2)) + 1.1], t0: 1e9, n: 16, nr: 90, liv: [3.5, 6], farge: '#b08a60', skygge: '#3a2a1c' }); S.front.front.u.uA.value = 0.55;
      return S; },
    dress(S, K_, T, fig, m) { const F = S.fx; S.mp = [m.x, m.z]; S.fp = [GAP[0], 0, GAP[1]];
      S.blk = F.brudd({ form: [2.6, 2.2, 2.4], at: [GAP[0] + 0.6, 13, GAP[1] - 0.4], rot: [0.3, 0.6, 0.2], n: 16, seed: 25, treff: [GAP[0] + 0.6, 11.9, GAP[1] - 0.4], tett: 0.3, kraft: 2.4, opp: 0, spinn: 2.6, g: 24, gulv: 0, stoff: { a: '#1c1614', b: '#3c302a', f: '#8a6a50', gloss: 0.05, is: 0 }, stov: { n: 12, str: [1, 2.2], farge: '#b08a60', skygge: '#3a2a1c' }, grus: { n: 80 } });
      S.puff = F.ring('stov', { p: S.fp, R: 8, hoyde: 1.8, tf: 0.8, t0: 1e9, nr: 70, n: 12, liv: [2.4, 4], farge: '#b08a60', skygge: '#3a2a1c' }); S.puff.front.u.uA.value = 0.5;
      S.hgr = F.korn('grus', { n: 40, seed: 37, kilde: { p: [0, 0.1, 0.9], r: [2, 0.1, 0.8], form: 'skive' }, fart: { v: [3, 8], spre: 1.2, opp: 4 }, g: 24, str: [0.04, 0.12], farger: ['#c8b8a8', '#6a5a50', '#3a302a', '#140f0c'], t0: -1e5 }); },
    state(S, t, o, st) { const F = S.fx, U = K.U(), c = CAM.cp, { p2, eT, fT, rT } = st, rg = sm5(p2), out = rT < 1e8 ? rT : -1, fa = fT < 98 ? fT : -1, fh = o.fh == null ? 99 : o.fh;
      F.bilde(t); K.far(1600); S.sky.position.set(c[0], c[1], c[2]);
      if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
      const hz = fh < 2 ? Math.exp(-fh / 0.4) : 0, land = fa >= 0 ? fa - 1.0 : -1, lz = land >= 0 ? Math.exp(-land / 0.5) : 0, fl = out < 0 ? 0 : sm5((out - 0.5) / 1.6), rs = out >= 0 ? out - 0.9 : -1, rl = rs >= 0 ? rs - 0.85 : -1;
      /* Krystallene: puster rolig (hver i sin takt), blusser når han blir truffet, og flammer opp i raseriet. Årene i berget tennes utover fra ham. */
      const Cr = S.KU.uCr.value; KLY.forEach((k, i) => { Cr[i].w = (i ? 0.95 : 1.6) * (0.85 + 0.15 * sin(t * (0.7 + 0.13 * i) + i * 2.1) + 0.5 * hz + 0.55 * fl * (0.8 + 0.2 * sin(t * 3.1 + i))); });
      S.KU.uVn.value.set(0.3 + 0.9 * fl + 0.6 * hz, mix(26, 130, fl) + 8 * hz, 0, 0); S.kmat.uniforms.uLs.value = 1.7 + 1.0 * fl + 0.6 * hz;
      /* Raset: veggen sprekker 0,5 s etter raseriet, slipper 0,9 s, treffer gulvet rundt 1,75 s; støvfronten går derfra. Steinregnet varer resten av kampen. */
      S.ras.sprekk(out >= 0 ? t - out + 0.5 : 1e9, 0.4); S.ras.t0(out >= 0 ? t - out + 0.9 : 1e9); S.ras.o3.visible = true;
      S.front.t0(rl >= 0 ? t - rl : 1e9); S.front.front.o3.visible = rl >= 0 && rl < 7; if (S.front.rusk) S.front.rusk.o3.visible = rl >= 0 && rl < 7;
      S.drys.sett({ a: 0.5 + 0.5 * fl }); S.drys.o3.visible = true; S.drys.u.uT0.value = 0; S.drys.o3.geometry.instanceCount = floor(mix(8, 36, fl));
      /* Stedet slår til: blokka i gløtten */
      S.blk.t0(fa >= 0 ? t - fa + 0.02 : 1e9); S.blk.o3.visible = fa >= 0 && fa < 9; S.puff.t0(land >= 0 ? t - land : 1e9); S.puff.front.o3.visible = land >= 0 && land < 5; if (S.puff.rusk) S.puff.rusk.o3.visible = land >= 0 && land < 5;
      S.hgr.t0(fh < 1.6 ? t - fh : -1e5);
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? 1 : 0; S.GU.uRing.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 12 * h[2] : 0, hk ? 1 - h[2] / 2 : 0); S.GU.uRing.value[1].set(0, 0.6, fh < 2 ? 0.6 + 9 * fh : 0, fh < 2 ? 1 - fh / 2 : 0);
      S.stov.sett({ a: 0.7 + 0.3 * fl }); S.dis.u.uA.value = 0.014 + 0.03 * fl + 0.03 * (rl >= 0 ? Math.exp(-rl / 4) : 0);
      /* Stedets lys: bare krystallene. Litt kaldt gjenskinn i skyggene, så berget ikke blir helt svart. */
      U.uKey.value.set(-0.5, 0.6, 0.4).normalize(); U.uKeyC.value.setRGB(0.5, 0.3, 0.14); U.uShC.value.setRGB(0.16 + 0.04 * fl, 0.135 + 0.015 * fl, 0.15);
      U.uRim.value.set(0, 0.6, -0.8).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(26, 150, 0.9); U.uFogC.value.setRGB(0.06 + 0.075 * fl, 0.04 + 0.03 * fl, 0.034 + 0.006 * fl);
      const k0 = KLY[0]; F.lys(0, [k0.p[0], 4.5, k0.p[2]], '#ff9a3a', 16, 1.6 * Cr[0].w); F.lys(1, land >= 0 && land < 3 ? [S.fp[0], 1.2, S.fp[2]] : [0, 0.6, 0.8], '#ffb060', 8, land >= 0 && land < 3 ? 0.9 * lz : 0.6 * hz + 0.5 * fl); F.lys(2, [KLY[1].p[0], 3, KLY[1].p[2]], '#ff9a3a', 12, 1.1 * Cr[1].w);
      if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde: alt det skjulte tegnes én gang */
      S.rg = rg; S.fl = fl; S.hz = hz; S.lz = lz; S.out = out; S.rl = rl; S.k0 = Cr[0].w; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, fl = S3.fl || 0, hz = S3.hz || 0, lz = S3.lz || 0, out = S3.out == null ? -1 : S3.out, rl = S3.rl == null ? -1 : S3.rl, k0 = S3.k0 || 1;
      C.lightSet({ amb: C.blend('#cfc6c0', '#e0c8b0', fl), sat: 1.02, lift: '#0a0706',
        lights: [{ col: '#ff9a40', a: 0.16 * k0, h: 0.5 }, { col: '#ffb060', a: 0.14 * fl + 0.14 * hz, h: 0.3 }], rim: [{ col: '#ffa048', dx: ASJ ? 1 : -1, dy: 0.25, a: 0.5 * min(k0, 2) }, { col: '#ff8a30', dx: 0, dy: -1, a: 0.3 * fl + 0.2 * hz }, { col: '#8a8ab0', dx: ASJ ? -0.9 : 0.9, dy: 0.5, a: 0.14 }],   /* asj: krystallkanten fra venstre, der krystallene står (notatet og nøkkellyset i 3D; før dx −1: høyre kant), den kalde fyllkanten fra høyre */
        me: { amb: C.blend('#c2bab4', '#d4bea8', fl), lights: [{ col: '#ff9a40', a: 0.12 * k0 + 0.25 * lz, h: 0.5 }], rim: [{ col: '#ffa048', dx: -0.3, dy: 1, a: 0.4 * min(k0, 2) }] } });
      C.contact(As.foe[0] + 2, As.foe[1] + 1, 68 * As.fk, { a: 0.55, col: '#030201', sy: 0.13 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.45, col: '#030201', sy: 0.2 });
      P.bloom = 0.2 + 0.08 * fl; P.bloomT = 0.72; P.vig = 0.3; P.vigc = '#030201'; P.grain = 0.03; P.grade = { sat: 1.04, con: 1.06, exp: 1 };
      if (out >= 0 && out < 3.4) P.sh = (P.sh || 0) + (out < 0.9 ? 0.45 * out / 0.9 : 0.45 * Math.exp(-(out - 0.9) / 1.2)) + (rl >= 0 ? 1.5 * Math.exp(-rl / 0.4) : 0); if (lz > 0.5) P.sh = (P.sh || 0) + 1.2 * lz; } });
})();
