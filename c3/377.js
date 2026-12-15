'use strict';
/* Fokusdex – Regirock (377): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(377)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:377a'.
   DESERT RUINS: et kammer av sandstein som ørkenen er i ferd med å ta tilbake. Solnedgangen kommer inn gjennom én åpning høyt i veggen til høyre og legger en varm
   stråle ned på Regirock; resten av rommet står i kjølig, fiolett skygge. Sand renner i tynne strømmer fra sprekker i taket og legger seg i hauger, veggen til venstre
   bærer tre rader punktskrift (ekte punktskrift, egne setninger), og gulvet er heller som sanden har drevet over.
   STEDET LEVER: sanden renner, støvet står i strålen, og en svak glød «leser» skriften.
   KAMPEN SYNES: et treff på ham rister støv og grus ut av ham og får skriften til å blaffe; et treff på din Pokémon sender en støvring over gulvet; stedets hendelse
   (Ancient Chamber) er steiner som raser fra taket over din Pokémon og knuses i støv; og i raseriet (fase 2) stamper han: en støvfront går ut langs gulvet, gulvet
   sprekker, skriften tennes rad for rad i samme glød som prikkene i ansiktet hans, og et stykke av taket raser ned til venstre og blir liggende, med en ny
   lysstråle gjennom hullet og mer sand som renner.
   1 enhet ≈ 0,5 m: Regirock (1,7 m) er 3,4 enheter høy. Origo er punktet han står på, og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): sjakt (strålene), korn (sand, støv og grus), slor (støvet), brudd (raset) og ring (stampet).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state). */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 377, HOME = [0, 0, 0], CAM = { fv: 34, cp: [-3.6, 3.9, 17.1], tg: [-3.4, 0.2, 0] };
  const SJ = [0.3, 0, 0.6], VIN = [5.6, 4.5, -9.9];                              /* strålen: der den lander, og åpningen i veggen den kommer gjennom */
  const SJ2 = [-6.4, 0, 2.2], HUL = [-5.2, 13, 3.6];                             /* fase 2: strålen gjennom hullet der taket raste */
  const SAND = [[-7.6, 0.4, 0.9], [-2.9, -3.6, 0.7], [3.9, -5.4, 0.6]];          /* sandstrømmene fra taket: x, z, styrke */
  const PIL = [[-8.6, -3.2, 1.05, 14], [6.9, -6.4, 0.95, 14]];                   /* to søyler: x, z, radius, høyde */

  /* ---------- Punktskriften ---------- (som i c3/378.js: fire rader tekst som en datatekstur, prikkene tegnes av skyggeleggeren) */
  const BRL = { a: 1, b: 3, c: 9, d: 25, e: 17, f: 11, g: 27, h: 19, i: 10, j: 26, k: 5, l: 7, m: 13, n: 29, o: 21, p: 15, q: 31, r: 23, s: 14, t: 30, u: 37, v: 39, w: 58, x: 45, y: 61, z: 53 };
  const TXT = ['stone remembers the weight of every hand that shaped it ', 'seven dots for the patient one  wake it and the roof falls ', 'the sand was a sea once  the sea was a mountain once ', 'we feared it  we sealed it away  we wrote its name '];
  const brlTex = T => { const N = 64, D = new Uint8Array(N * 4 * 4); for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) { const ch = TXT[r][i % TXT[r].length]; D[(r * N + i) * 4] = BRL[ch] || 0; D[(r * N + i) * 4 + 3] = 255; }
    const t = new T.DataTexture(D, N, 4, T.RGBAFormat); t.magFilter = t.minFilter = T.NearestFilter; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };
  const BRLG = `uniform sampler2D tBr; uniform vec4 uGl;
vec2 brl(vec2 q, float rad, vec2 sz, float r, float aa){ float ci = floor(q.x); vec2 a = vec2(q.x - ci, 1. - q.y);
  float pat = floor(texture2D(tBr, vec2((mod(ci, 64.) + .5) / 64., (rad + .5) / 4.)).r * 255. + .5), cx = step(.5, a.x), ry = clamp(floor(a.y * 3.), 0., 2.);
  float on = mod(floor(pat / exp2(cx * 3. + ry)), 2.); vec2 c = vec2(.27 + .46 * cx, (ry + .5) / 3.), d = (a - c) * sz;
  return vec2(on * (1. - smoothstep(r - aa, r + aa, length(d))), ci); }
float brlG(float p01, float ci, float rr){ float wave = exp(-pow((fract(p01 * .6 - uGl.w * .05 + rr * .37) - .5) * 15., 2.)), ign = smoothstep(0., .1, uGl.z - p01 - .3 * rr);
  return uGl.x * (.7 + .3 * sin(uGl.w * .9 + ci * 2.3)) + uGl.y * wave + ign * (1. + .2 * sin(uGl.w * 2.1 + ci * 1.7)); }
`;
  /* Lyset fra de to strålene (uSj: der solstrålen lander · uSk: strålen gjennom hullet i fase 2): varmt, sterkest der de treffer, og de kaster lys utover gulvet og veggene. */
  const SJG = `uniform vec4 uSj, uSk; uniform vec3 uSjC, uBrC, uStA, uStB, uSaC;
vec4 sjL(vec3 w){ vec2 dv = uSj.xy - w.xz, dk = uSk.xy - w.xz; float dd = length(dv), d2 = length(dk), a = uSj.w / (1. + dd * dd / (uSj.z * uSj.z)), b = uSk.w / (1. + d2 * d2 / (uSk.z * uSk.z));
  vec3 L = normalize(vec3(dv.x, 1.6 + .3 * dd, dv.y)) * a + normalize(vec3(dk.x, 2.4 + .3 * d2, dk.y)) * b; return vec4(normalize(L + vec3(0., 1e-4, 0.)), a + b); }
`;

  /* ---------- Muren ---------- Sandstein i forskjøvne skift, slitt av vinden: avrundede kanter, lag i steinen og sand som ligger i fugene og langs foten.
     uMu: modus (0 = vegg mot +z, 1 = vegg mot +x, 2 = søyle om uMc), steinens bredde og høyde, radius. uBa/uBb: skriftbåndet (bunn, cellebredde, cellehøyde, rader ·
     start, antall celler, tekstrad, styrke). uNis: den mørke flaten bak ham. uVin: åpningen i veggen (x, y, halv bredde, halv høyde): der ser vi solnedgangen. */
  const FS_MUR = `varying vec3 vW, vN; uniform vec4 uMu, uMc, uBa, uBb, uNis, uVin;
${CO}
${BRLG}
${SJG}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float y = vW.y, u = uMu.x < .5 ? vW.x : uMu.x < 1.5 ? vW.z : atan(vW.x - uMc.x, vW.z - uMc.y) * uMu.w;
  if (uVin.z > 0.) { vec2 q = (vec2(u, y) - uVin.xy) / uVin.zw; float ar = max(abs(q.x), q.y > .4 ? length(vec2(q.x, (q.y - .4) / .6)) : abs(q.y));   /* åpningen: en buet luke med himmelen bak */
    if (ar < 1.) { vec3 sk = mix(vec3(1.25, .62, .2), vec3(.95, .34, .3), smoothstep(-.8, .9, q.y)) * (1. + .5 * (1. - smoothstep(0., .9, length(q - vec2(-.2, -.5))))); gl_FragColor = vec4(sk * (.75 + .25 * uSj.w), 1.); return; } }
  float row = floor(y / uMu.z), bx = (u + h21(vec2(row, 3.7)) * uMu.y) / uMu.y, bi = floor(bx); vec2 bl = vec2(fract(bx), fract(y / uMu.z));
  float ed = min(min(bl.x, 1. - bl.x) * uMu.y, min(bl.y, 1. - bl.y) * uMu.z), jn = 1. - smoothstep(.02, .09, ed), id = h21(vec2(bi, row) + 1.3);
  float lag = fbm(vec2(u * .25 + id * 4., y * 3.2)), fine = vn(vec2(u, y) * 7. + 3.), nz = fbm(vec2(u, y) * .5 + id * 9.);
  float nis = uNis.w * (1. - smoothstep(uNis.y - .7, uNis.y + .5, abs(u - uNis.x))) * (1. - smoothstep(uNis.z - .8, uNis.z + .6, y)) * step(uMu.x, .5);
  vec3 st = mix(uStA, uStB, smoothstep(.3, .7, nz * .6 + lag * .4)) * (.8 + .32 * id) * (.82 + .32 * fine) * (1. - .55 * jn) * (1. - .45 * nis);
  float sand = smoothstep(.55, .9, fbm(vec2(u * .7, y * .4) + 5.) + .3 * jn + .85 * (1. - smoothstep(0., 1.1 + .5 * fbm(vec2(u * .6, 2.)), y))); st = mix(st, uSaC * (.75 + .3 * fine), sand * .8);
  float glo = 0.;
  if (uBa.w > .5) { float yy = (y - uBa.x) / uBa.z, uu = (u - uBb.x) / uBa.y; if (yy > 0. && yy < uBa.w && uu > 0. && uu < uBb.y) { float rr = floor(yy); vec2 q = vec2(uu, fract(yy)), sz = uBa.yz;
      float aa = max(length(dFdx(vW)), length(dFdy(vW))) * .9 + .004, rd = .16 * uBa.y, tr = mod(uBb.z + uBa.w - 1. - rr, 4.); vec2 m = brl(q, tr, sz, rd, aa), m2 = brl(q - vec2(0., .5 * rd / uBa.z), tr, sz, rd, aa);
      st = mix(st, mix(uStB * 1.1, uSaC * .7, .3), .7 * (1. - jn * .4)); st *= 1. - .78 * m.x; st += uSaC * max(m.x - m2.x, 0.) * .32;
      glo = m.x * brlG((m.y + .5) / uBb.y, m.y, uBa.w - 1. - rr) * uBb.w; } }
  vec4 L = sjL(vW); vec3 col = st * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .5 + uSjC * (max(dot(N, L.xyz), 0.) * .85 + .15) * L.w);
  col += uRimC * uRimK * pow(1. - max(dot(N, V), 0.), 3.) * .1 + uBrC * glo;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Gulvet: heller som sanden har drevet over ---------- Sand med vindriller, hellene der sanden er tynn, hauger under sandstrømmene (uHa), sprekkene fra
     stampet i fase 2 (uSp: midten, hvor langt de har løpt, styrken) og ringene fra treff (uRing: x, z, radius, styrke). */
  const FS_GULV = `varying vec3 vW; uniform vec4 uRing[4], uSp, uHa[4];
${CO}
${SJG}
void main(){ vec2 w = vW.xz; vec2 sz = vec2(2.6, 1.8); float row = floor(w.y / sz.y); vec2 b = vec2((w.x + mod(row, 2.) * .5 * sz.x) / sz.x, w.y / sz.y), bi = floor(b), bl = fract(b);
  float jn = 1. - smoothstep(.03, .1, min(min(bl.x, 1. - bl.x) * sz.x, min(bl.y, 1. - bl.y) * sz.y)), id = h21(bi + 7.), dyp = fbm(w * .32 + 2.), rl = sin((w.x * .8 + w.y * 2.6 + fbm(w * .5) * 5.) * 2.4) * .5 + .5;
  float tynn = smoothstep(.5, .34, dyp); vec3 st = mix(uStA, uStB, smoothstep(.3, .7, fbm(w * .5 + id * 5.))) * (.75 + .4 * id) * (1. - .6 * jn), sa = uSaC * (.74 + .16 * rl + .16 * vn(w * 9.));
  float hp = 0.; for (int i = 0; i < 4; i++) hp = max(hp, uHa[i].w * (1. - smoothstep(0., uHa[i].z, length(w - uHa[i].xy)))); vec3 col = mix(sa, st, tynn * (1. - hp)); col *= 1. + .35 * hp;
  vec2 dv = w - uSp.xy; float dl = length(dv); vec3 c = voro(w * .55 + 1.7); float inn = uSp.w * (1. - smoothstep(uSp.z - 1., uSp.z, dl + (c.z - .5) * 1.5)), crk = (1. - smoothstep(0., .05, c.y - c.x)) * inn;
  col *= 1. - .82 * crk;
  vec4 L = sjL(vW); col *= uShC * 1.1 + uKeyC * .35 + uSjC * L.w * (.5 + .5 * max(L.y, 0.));
  float rg = 0.; for (int i = 0; i < 4; i++) { vec4 g = uRing[i]; if (g.w > 0.) rg = max(rg, g.w * (1. - smoothstep(0., .3 + g.z * .06, abs(length(w - g.xy) - g.z)))); } col += uSaC * rg * .22 * (uShC + uSjC * L.w);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Sandstrømmene ---------- En tynn, loddrett stripe per strøm: sandkorn som renner (støy som faller), tettest i midten, og den blafrer litt. */
  const FS_SAND = `varying vec3 vW; varying vec2 vUv; uniform vec4 uSa; uniform vec3 uSaC, uSjC; uniform vec4 uSj;
${CO}
void main(){ float x = vUv.x * 2. - 1., t = uTime, wob = (fbm(vec2(vW.y * .35 - t * 1.1, uSa.x)) - .5) * .5, xx = x + wob * (1. - vUv.y); float core = exp(-xx * xx * 9.), n = fbm(vec2(xx * 5. + uSa.x * 9., vW.y * 2.2 + t * 7.)), n2 = vn(vec2(xx * 22., vW.y * 9. + t * 19.));
  float a = core * (.35 + .65 * smoothstep(.3, .7, n)) * (.6 + .4 * n2) * uSa.y * smoothstep(0., .08, vUv.y); if (a < .01) discard;
  vec2 dv = uSj.xy - vW.xz; float sl = uSj.w / (1. + dot(dv, dv) / (uSj.z * uSj.z)); vec3 c = uSaC * (.5 + .5 * n2) * (uShC * 1.4 + uKeyC * .5 + uSjC * sl * 1.2);
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)) * a, a); }`;

  const merge = (T, list) => { let n = 0; const L = list.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const q of L) { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const addM = (g, m) => { const q = g.isMesh ? g : new T.Mesh(g, m); q.frustumCulled = false; S.scene.add(q); return q; };
    const GU = S.GU = { tBr: uv(brlTex(T)), uGl: uv(V4(0.03, 0.3, 0, 0)), uSj: uv(V4(SJ[0], SJ[2], 5.2, 1)), uSk: uv(V4(SJ2[0], SJ2[2], 4.2, 0)), uSjC: uv(K.u3('#ffb060')), uBrC: uv(K.u3('#ff8a3a')), uStA: uv(K.u3('#4a3528')), uStB: uv(K.u3('#8a6444')), uSaC: uv(K.u3('#c9a06a')) };
    const mur = (mu, mc, ba, bb, nis, vin) => K.shader(VSD, FS_MUR, Object.assign({ uMu: uv(V4(mu[0], mu[1], mu[2], mu[3] || 1)), uMc: uv(V4(mc[0], mc[1], 0, 0)), uBa: uv(V4(ba[0], ba[1], ba[2], ba[3])), uBb: uv(V4(bb[0], bb[1], bb[2], bb[3])), uNis: uv(V4(...(nis || [0, 0, 0, 0]))), uVin: uv(V4(...(vin || [0, 0, 0, 0]))) }, GU), { side: T.DoubleSide });
    /* veggene: bakveggen med åpningen mot solnedgangen, en mørk flate bak ham og tre rader skrift til venstre; og venstreveggen */
    addM(new T.PlaneGeometry(64, 28).translate(-4, 14, -10), mur([0, 2.8, 1.35], [0, 0], [1.35, 0.66, 1.0, 3], [-12.6, 13, 0, 1], [1.2, 4.6, 7, 1], [VIN[0], VIN[1], 0.85, 1.75]));
    addM(new T.PlaneGeometry(44, 28).rotateY(PI / 2).translate(-13.5, 14, 8), mur([1, 2.8, 1.35], [0, 0], [1.35, 0.66, 1.0, 2], [-4, 9, 1, 0.9]));
    /* to søyler: en nær bakveggen til venstre og en ved høyre kant */
    PIL.forEach((p, i) => { const [x, z, r, h] = p, nb = Math.round(TAU * r / 1.3), cyl = (rt, rb, hh, yy, open) => new T.CylinderGeometry(rt, rb, hh, 26, 1, !!open).translate(x, yy, z);
      addM(merge(T, [cyl(r, r * 1.06, h, h / 2, 1), cyl(r + 0.3, r + 0.4, 0.55, 0.275), cyl(r + 0.14, r + 0.3, 0.24, 0.67), cyl(r + 0.12, r + 0.12, 0.22, 3.2)]), mur([2, TAU * r / nb, 1.15, r], [x, z], [0, 1, 1, 0], [0, 0, 0, 0])); });
    /* gulvet, og haugene under sandstrømmene */
    const FU = S.FU = { uRing: uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uSp: uv(V4(HOME[0], HOME[2], 0, 0)), uHa: uv([SAND[0], SAND[1], SAND[2], [SJ2[0] + 0.6, SJ2[2] - 0.4, 0]].map(q => V4(q[0], q[1], 1.5, q[2] ? 0.9 : 0))) };
    addM(new T.PlaneGeometry(90, 90).rotateX(-PI / 2).translate(-3, 0, 2), K.shader(VSD, FS_GULV, Object.assign(FU, GU)));
    S.haug = SAND.map((q, i) => { const m = addM(new T.ConeGeometry(1.25, 0.6, 18, 1, true).translate(q[0], 0.3, q[1]), K.shader(VSD, FS_GULV, Object.assign({ uRing: FU.uRing, uSp: uv(V4(0, 0, 0, 0)), uHa: uv([0, 1, 2, 3].map(() => V4(q[0], q[1], 9, 1))) }, GU))); return m; });
    /* sandstrømmene (striper som alltid vender mot kameraet om loddlinja) */
    S.strom = SAND.map((q, i) => { const u = { uSa: uv(V4(i * 1.7 + 0.3, q[2], 0, 0)) }, m = addM(new T.PlaneGeometry(0.75, 14).translate(0, 7, 0), K.shader(VSD, FS_SAND, Object.assign(u, GU), Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.position.set(q[0], 0, q[1]); m.renderOrder = 5; m.U = u; return m; });
    S.strom2 = (() => { const u = { uSa: uv(V4(7.1, 0, 0, 0)) }, m = addM(new T.PlaneGeometry(1.5, 14).translate(0, 7, 0), K.shader(VSD, FS_SAND, Object.assign(u, GU), Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.position.set(SJ2[0] + 0.6, 0, SJ2[2] - 0.4); m.renderOrder = 5; m.U = u; return m; })();
    /* strålene, støvet i dem, sandkornene som spretter der strømmene lander, grusen når han blir truffet, og støvet som henger i fase 2 */
    S.sjakt = F.sjakt({ fra: VIN, mot: SJ, r: 1.55, farge: '#ffb060', a: 3.2, pol: 0.5, bakke: 0, stov: 0.6 });
    S.sjakt2 = F.sjakt({ fra: HUL, mot: SJ2, r: 1.7, farge: '#ffb878', a: 2.6, pol: 0.4, bakke: 0, stov: 0.6, kart: 128 }); S.sjakt2.k(0);
    S.stov = F.korn('stov', { n: 90, seed: 3, kilde: { p: [(VIN[0] + SJ[0]) / 2, 2.4, (VIN[2] + SJ[2]) / 2], r: [3.4, 2.2, 5], form: 'boks' }, liv: [6, 11], str: [0.02, 0.05], fart: { dir: [0, -1, 0], v: [0.03, 0.16], spre: 1.2 }, drag: 0.6, farger: ['#fff2d8', '#ffd9a0', '#c99a62', '#5a3c22'], a: 0.75, lys: 2.6 });
    S.korn = F.korn('grus', { n: 90, seed: 5, loop: 1, liv: [0.5, 1.1], str: [0.015, 0.04], pot: 1.5, fart: { dir: [0, 1, 0], v: [0.6, 2.2], spre: 1.1 }, g: 12, gulv: 0.02, sprett: 0.2, skli: 0.4, farger: ['#f0d8a8', '#c9a06a', '#9a7448', '#4a3420'], lys: 1.6,
      init: (i, r) => { const q = SAND[i % 3]; return { p: [q[0] + (r() - 0.5) * 0.3, 0.35 + 0.2 * r(), q[1] + (r() - 0.5) * 0.3] }; } });
    S.chips = F.korn('grus', { n: 60, seed: 9, kilde: { p: [HOME[0], 1.7, HOME[2] + 0.5], r: 0.9 }, fart: { dir: [-0.3, 0.5, 0.8], v: [3, 9], spre: 1.1, opp: 2 }, g: 13, gulv: 0.02, str: [0.04, 0.16], liv: [1.4, 3], farger: ['#e8c898', '#a87a4c', '#6a4a30', '#2a1c12'], t0: -1e5 });
    S.dis = F.slor('stov', { modus: 'drift', n: 16, seed: 7, liv: [9, 15], str: [2.2, 4.2], boks: [26, 3.2, 20], midt: [-3, 1.8, 2], vind: [0.25, 0, 0.1], rull: 0.05, farge: '#c9a274', skygge: '#4a3426', kjerne: 0.8, a: 0, myk: 0.9, kant: 0.8 });
    /* stampet (fase 2): støvfronten langs gulvet · raset fra taket til venstre (blir liggende) · steinene i stedets hendelse (knuses i støv) */
    S.rRage = F.ring('stov', { p: [HOME[0], 0, HOME[2] + 0.2], R: 12, tf: 1.3, hoyde: 1.7, seed: 13, nr: 110, liv: [5, 7.5], farge: '#c9a274', skygge: '#3c2a1e' });
    const stoff = { a: '#4a3528', b: '#8a6444', f: '#c9a06a', gloss: 0.04, is: 0 };
    S.ras = F.brudd({ form: [3.6, 1.5, 2.6], at: [HUL[0], 11.5, HUL[2] - 0.6], n: 22, seed: 15, treff: [HUL[0], 10.8, HUL[2] - 0.6], tett: 0.3, kraft: 1.6, opp: 0, spinn: 2.2, g: 15, gulv: 0, stoff, stov: { n: 16, str: [1, 2.2], farge: '#c9a274', skygge: '#3c2a1e' }, grus: { n: 90 } });
    S.stein = F.brudd({ form: [5.2, 1.2, 3.2], at: [-5.0, 6.6, 5.0], n: 18, seed: 19, treff: [-5.0, 6.6, 5.0], tett: 0.2, kraft: 1.0, opp: 0, spinn: 3, g: 12, gulv: -4, stoff, stov: 0, grus: 0, land: 0 });
    S.smellS = F.slor('stov', { modus: 'kast', n: 16, seed: 21, kilde: [-5.0, 0.4, 5.6], dir: [0, 1, 0], spre: 1.5, fart: [2, 7], drag: 1.6, opp: 0.3, liv: [3, 5.5], str: [1, 2.2], gulv: 0, farge: '#c9a274', skygge: '#3c2a1e', a: 0.8, t0: -1e5 });
    S.smellk = F.korn('grus', { n: 110, seed: 23, kilde: { p: [-5.0, 0.3, 5.6], r: [1.2, 0.3, 1] , form: 'boks' }, fart: { dir: [0, 1, 0], v: [3, 10], spre: 1.3, opp: 2 }, g: 14, gulv: 0.02, str: [0.04, 0.2], liv: [1.4, 3], farger: ['#e8c898', '#a87a4c', '#6a4a30', '#2a1c12'], t0: -1e5 });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- Fase 2 regnes fra rT: stampet og brølet på 0,5, raset slipper på 0,7 og lander rundt 1,9. */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), GU = S.GU, FU = S.FU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, ea = st.eT < 98 ? st.eT : 99, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.6) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.4) / 3), ign = ra < 0 ? 0 : 2.3 * sm5((ra - 0.5) / 3.4), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.7) : 0;
    const land = ra >= 1.9 ? Math.exp(-(ra - 1.9) / 0.8) : 0, hull = ra < 0 ? 0 : sm5((ra - 1.0) / 1.6), smell = ga >= 1.0 ? Math.exp(-(ga - 1.0) / 1.1) : 0, rum = ga >= 0 && ga < 1.0 ? ga : 0;
    const sj = 1 + 0.04 * sin(t * 0.6) + 0.03 * sin(t * 1.7 + 1) + 0.3 * fk + 0.4 * cry - 0.25 * smell - 0.2 * land;
    /* lyset: fiolett, kjølig skygge, og den ene varme strålen. Fase 2 fyller lufta med støv som lyser varmt. */
    U.uKey.value.set(0.5, 0.75, 0.4).normalize(); U.uKeyC.value.setRGB(0.42 + 0.1 * p2, 0.36 + 0.05 * p2, 0.44); U.uShC.value.setRGB(0.2 + 0.07 * p2, 0.17 + 0.04 * p2, 0.27);
    U.uRim.value.set(0.6, 0.4, -1).normalize(); U.uRimC.value.setRGB(1, 0.62, 0.3); U.uRimK.value = 0.9; U.uFogC.value.setRGB(0.07 + 0.11 * p2 + 0.08 * smell, 0.045 + 0.06 * p2 + 0.05 * smell, 0.06 + 0.03 * p2 + 0.03 * smell); U.uFog.value.set(80 - 34 * p2 - 20 * smell, 180, 0.86);
    GU.uSj.value.w = sj; GU.uSk.value.w = 0.85 * hull;
    GU.uGl.value.set(0.03 + 0.1 * tre, 0.3 * (1 - 0.5 * p2) + 0.8 * sm5(1 - ea / 3.5) + 1.2 * fk + 0.7 * tre * (0.5 + 0.5 * sin(t * 29)), ign, t);
    /* gulvet: sprekkene fra stampet, ringene, og haugen under den nye strømmen */
    FU.uSp.value.set(HOME[0], HOME[2] + 0.2, ra < 0.5 ? 0 : 10 * (1 - Math.exp(-(ra - 0.5) / 0.6)), ra >= 0.5 ? 1 : 0); FU.uHa.value[3].w = 0.9 * hull;
    const R = FU.uRing.value, h = o.hit; if (h && h[2] < 1.6) R[0].set(h[0], h[1], 0.4 + h[2] * 4.2, 1 - h[2] / 1.6); else R[0].w = 0;
    if (ra >= 0.5 && ra < 3) R[1].set(HOME[0], HOME[2], (ra - 0.5) * 7.5, 1 - (ra - 0.5) / 2.5); else R[1].w = 0;
    if (ga >= 1.0 && ga < 2.6) R[2].set(-5.0, 5.6, (ga - 1.0) * 5, 1 - (ga - 1.0) / 1.6); else R[2].w = 0; R[3].w = 0;
    /* sanden: strømmene blafrer, renner tykkere i fase 2, og rykker til når rommet rister */
    const cp = S.cp || CAM.cp; S.strom.forEach((m, i) => { m.rotation.y = Math.atan2(cp[0] - m.position.x, cp[2] - m.position.z); m.U.uSa.value.y = SAND[i][2] * (0.8 + 0.2 * sin(t * 0.9 + i * 2)) * (1 + 0.9 * p2 + 1.2 * fk + 1.5 * rum + smell); });
    S.strom2.rotation.y = Math.atan2(cp[0] - S.strom2.position.x, cp[2] - S.strom2.position.z); S.strom2.U.uSa.value.y = 1.1 * hull; S.strom2.visible = hull > 0.01;
    /* lufta */
    S.sjakt.k(sj * (1 - 0.15 * p2)); S.sjakt2.k(0.9 * hull); S.stov.u.uA.value = 0.75; S.dis.u.uA.value = 0.3 * p2 + 0.25 * smell; S.dis.o3.visible = p2 > 0.02 || smell > 0.02;
    S.chips.t0(fh < 5 ? t - fh : -1e5); S.rRage.t0(ra >= 0.5 ? t - (ra - 0.5) : -1e5);
    if (ra >= 0) { S.ras.o3.visible = true; S.ras.sprekk(t - ra + 0.45, 0.6); S.ras.t0(t - ra + 0.7); } else { S.ras.o3.visible = false; S.ras.t0(1e9); }
    if (ga >= 0 && ga < 2.2) { S.stein.o3.visible = true; S.stein.t0(t - ga + 0.02); } else { S.stein.o3.visible = false; S.stein.t0(1e9); }
    S.smellS.t0(ga >= 1.0 ? t - (ga - 1.0) : -1e5); S.smellk.t0(ga >= 1.0 ? t - (ga - 1.0) : -1e5);
    F.lys(0, [SJ[0] + 0.8, 2.6, SJ[2] - 1.2], '#ffb060', 5.5, 1.1 * sj); F.lys(1, [SJ2[0], 3, SJ2[2]], '#ffb878', 5, 1.0 * hull); F.lys(2, [-9.5, 2.6, -8.5], '#ff8a3a', 5, 0.5 * c01(ign * 0.6));
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.ign = c01(ign * 0.6); S.sj = sj; S.fk = fk; S.cry = cry; S.tre = tre; S.land = land; S.smell = smell; S.rum = rum; S.ga = ga; S.hull = hull; };

  /* ---------- Reserven i 2D ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.075, k: 1.09, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#120c10'); gr.addColorStop(1, '#3a2620'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
      const gf = g.createLinearGradient(0, 150, 0, 384); gf.addColorStop(0, '#6a4c34'); gf.addColorStop(1, '#2a1c14'); g.fillStyle = gf; g.fillRect(0, 150, 512, 234);
      g.fillStyle = '#ff9a4a'; g.fillRect(462, 24, 30, 54); C.blob(400, 120, 130, '#ffb060', 0.2, 1); C.blob(377, 204, 90, '#ffb060', 0.2, 1, 0.3); },
    front: S => { C.fogBand(350, { h: 44, n: 5, col: '#c9a274', a: 0.07 + 0.1 * S.p2, spd: 7, seed: 33 }); },
    ev: { enter: { len: 0.6, cues: [[0, 'thud']] }, field: { len: 1.9, cues: [[0, 'rumble'], [1.0, 'hit'], [1.0, 'sfx', 'Rock Slide']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffa050', glow: '#ff8a3a', fog: '#140c10', glowH: 2, ink: '#120a08' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.02, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: det varme lyset fra høyre på de to, og den lange skyggen hans over sanden */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, sj = S3.sj || 1, ign = S3.ign || 0, fk = S3.fk || 0, cry = S3.cry || 0, land = S3.land || 0, smell = S3.smell || 0;
      C.lightSet({ amb: C.blend('#a48e96', '#c0a28e', p2), sat: 0.97, lift: '#170e12',
        lights: [{ col: '#ffc27a', a: 0.2 * sj, h: 0.7, top: 1 }, { col: '#ff8a3a', a: 0.14 * ign, h: 0.4 }], rim: [{ col: '#ffc88a', dx: -0.9, dy: 0.7, a: 0.62 * min(sj, 1.4) }, { col: '#8a7ab8', dx: 0.9, dy: 0.2, a: 0.18 }],
        me: { amb: C.blend('#8c7c8c', '#a8907e', p2), sat: 0.95, lights: [{ col: '#ffc27a', a: 0.08 + 0.1 * (S3.hull || 0), h: 0.5, top: 1 }], rim: [{ col: '#ffc88a', dx: -0.9, dy: 0.5, a: 0.4 }] } });
      if (C.cur.sp) C.monShadow(As.foe[0], As.foe[1] + 1, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.44, skew: 0.9, len: 0.34, col: '#0c060a' }); C.contact(As.foe[0], As.foe[1] + 2, 66 * As.fk, { a: 0.6, col: '#0c060a', sy: 0.16 });
      C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.5, col: '#0c060a', sy: 0.2 });
      P.bloom = 0.26 + 0.04 * p2 + 0.1 * fk + 0.2 * cry; P.bloomT = 0.66; P.vig = 0.42 - 0.08 * p2; P.vigc = '#08040a'; P.grain = 0.03; P.grade = { tint: '#fff2e4', sat: 1.06, con: 1.06, lift: '#070408', exp: 1 };
      const tre = S3.tre || 0, rum = S3.rum || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.8 * tre; if (cry > 0.2) P.sh = (P.sh || 0) + 1.6 * cry; if (land > 0.2) P.sh = (P.sh || 0) + 1.8 * land; if (rum > 0) P.sh = (P.sh || 0) + 0.6 * rum; if (smell > 0.3) P.sh = (P.sh || 0) + 1.5 * smell; },
    mid(As) { const p2 = (G3D.S('c3:' + ID + 'a') || {}).p2 || 0; C.fogBand(As.foe[1] + 8, { h: 18, n: 5, col: '#c9a274', a: 0.07 + 0.12 * p2, spd: 5, seed: 9 }); } });
})();
