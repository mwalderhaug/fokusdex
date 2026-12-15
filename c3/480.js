'use strict';
/* Fokusdex – Uxie (480): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(480)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:480a'.
   ACUITY CAVERN: en liten grotte under innsjøen, bygget i Uxies egen målestokk (1 enhet = Uxie = 0,3 m), så den lille ruver i sitt eget rom. Vannet står helt stille og
   er et speil; Uxie svever lavt over det med lukkede øyne. Krystaller i blått og fiolett lyser rolig fra holmene og taket, det drypper fra dem, og hver dråpe sender en
   ring utover speilet. Uxie er det eneste varme lyset: gull mot blått (Jazz' referanser), som en stripe av glimt i vannet under den og lysfnugg som svever rundt.
   Jazz 11.12: «søte små pokemons kan ha det mye mer lyst og koselig», så grotta er lys og stille, ikke mørk.
   KAMPEN SYNES: et treff på Uxie slår ringer ut fra den og får krystallene til å blaffe; et treff på din Pokémon sender en ring fra den; stedets hendelse (Raging Tide)
   er en bølge som reiser seg fra speilet og slår over din Pokémon; og i raseriet (fase 2) SPREKKER SPEILET: sprekkene løper ut fra Uxie, bildet i vannet går i
   stykker og viskes ut flak for flak, sju store skår av speilet løftes og blir hengende rundt den og dreier sakte, krystallene blekner, og gullet fra Uxie står igjen som stråler.
   Origo er punktet Uxie svever over (vannet ligger 0,18 under), og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): krystall (materialet), korn (dråpene og lysfnuggene), teppe (disen over vannet), glod (strålene), ring og vann
   (bølgen). Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state). */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 480, HOME = [0, 0, 0], WY = -0.18, CAM = { fv: 34, cp: [-1.95, 2.3, 9.1], tg: [-1.8, 0.1, 0] };
  const UX = [0, 0.62, 0.1];                                                    /* Uxies eget lys: midt i kroppen */
  /* holmene med krystallklynger: x, z, radius, og klyngas farge (0 = blå, 1 = fiolett) · tappene i taket: x, y (festet), z, lengde */
  const HOLM = [[-4.4, 0.4, 1.5, 0], [-2.7, -4.7, 1.25, 1], [3.1, -3.5, 1.35, 1], [-7.2, -3.4, 1.6, 0], [-1.4, -7.6, 1.2, 0]];
  const TAPP = [[1.05, 4.6, -1.3, 2.3], [-2.3, 4.9, -2.9, 2.2], [-0.5, 4.8, -4.4, 1.7], [-4.4, 4.5, -0.8, 2.6], [3.4, 4.3, -2.2, 1.6], [-6.0, 4.4, -3.6, 1.9]];
  const DRYPP = TAPP.slice(0, 5).map((q, i) => ({ p: [q[0], q[1] - q[3], q[2]], T: 4.3 + 1.7 * rnd(i, 61), b: 5 * rnd(i, 62) }));   /* hver tapp drypper i sin egen takt */
  const GF = 5.2, fall = d => Math.sqrt(2 * (d.p[1] - WY) / GF);                 /* dråpenes tyngde (enheter/s²) og falltiden ned til speilet */

  /* ---------- Berget: grotta og holmene ---------- Lagdelt, kantet stein i blått og fiolett, våt og mørk nær vannet, lyst av klyngene og av Uxie (uLy: plass og
     rekkevidde, uLyC: farge ganger styrke). */
  const FS_BERG = `varying vec3 vW, vN; uniform vec4 uLy[4]; uniform vec3 uLyC[4], uBa, uBb; uniform float uVy;
${CO}
float hgt(vec3 p){ return fbm(p.xz * 1.1 + p.y * .9) * .62 + vn3(p * 2.9 + 4.) * .38; }
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 Ns = normalize(vN); if (dot(Ns, V) < 0.) Ns = -Ns; vec3 N = normalize(mix(Nf, Ns, .45));
  float h0 = hgt(vW); vec3 gd = vec3(hgt(vW + vec3(.07, 0., 0.)) - h0, hgt(vW + vec3(0., .07, 0.)) - h0, hgt(vW + vec3(0., 0., .07)) - h0) / .07; N = normalize(N - (gd - N * dot(N, gd)) * .55);
  float st = fbm(vec2(vW.y * 1.5 + fbm(vW.xz * .35) * 2.4, dot(vW.xz, vec2(.31, .17)))), gr = vn3(vW * 4.5), wet = 1. - smoothstep(0., 1., vW.y - uVy);
  vec3 cv = voro(vec2(dot(vW.xz, vec2(.8, .6)), vW.y * 1.3) * .7 + st * 1.5); float crk = 1. - smoothstep(.0, .05, cv.y - cv.x);
  vec3 base = mix(uBa, uBb, smoothstep(.3, .7, st)) * (.6 + .5 * gr + .4 * h0) * (1. - .4 * wet) * (1. - .2 * crk), col = base * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .5);
  for (int i = 0; i < 4; i++) { vec3 d = uLy[i].xyz - vW; float at = 1. / (1. + dot(d, d) / (uLy[i].w * uLy[i].w)); d = normalize(d);
    col += base * uLyC[i] * at * (max(dot(N, d), 0.) * .9 + .1) + uLyC[i] * pow(max(dot(reflect(-V, N), d), 0.), 16.) * at * (.1 + .5 * wet); }
  col += uRimC * uRimK * pow(1. - max(dot(N, V), 0.), 3.) * .1;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Speilet: det stille vannet ---------- Speilbildet av grotta (tMir), ringene fra dryppene og treffene (uRing: x, z, radius, styrke), gullstripen under
     Uxie (uUx: x, z, styrke) med glimt, og SPREKKENE I FASE 2 (uSp: midten, hvor langt de har løpt, styrken · uSk: hvor skjeve flakene ligger, hvor mye som er visket ut):
     flaten deles i flak, hvert flak speiler sin egen vei, sprekkene lyser i gull mens de løper, og noen flak blir svarte: der er bildet glemt. */
  const FS_VANN = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[8], uUx, uSp, uSk; uniform vec3 uVa, uVb, uGull, uLysC;
${CO}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); vec2 g = vec2(0.); float rg = 0.;
  for (int i = 0; i < 8; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = w - r.xy; float l = length(d), x = (l - r.z) / (.09 + r.z * .05), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rg += e; } }
  vec2 dv = w - uSp.xy; float dl = length(dv); vec3 c = voro(w * .5 + 3.1); float inn = uSp.w * (1. - smoothstep(uSp.z - .8, uSp.z, dl + (c.z - .5) * 1.2));   /* flakene sprekkene har nådd */
  vec2 tilt = (h22(vec2(c.z * 91., c.z * 37.)) - .5) * uSk.x * inn; float crk = (1. - smoothstep(.0, .022, c.y - c.x)) * inn, glemt = step(1. - uSk.y, fract(c.z * 7.31)) * inn;
  vec3 N = normalize(vec3(g.x * .55 + (fbm(w * .7 + uTime * .05) - .5) * .025 + tilt.x, 1., g.y * .55 + (fbm(w * .7 + 7. - uTime * .04) - .5) * .025 + tilt.y));
  float fr = .22 + .78 * pow(1. - max(dot(N, V), 0.), 2.2), dp = fbm(w * .22 + 1.7);
  vec3 col = mix(uVa, uVb, smoothstep(.25, .8, dp)) * (uShC * 1.6 + .08);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.5, .8));
  col = mix(col, mix(uVa * .35, m.rgb, m.a), fr * (1. - .92 * glemt)); col *= 1. - .82 * glemt;
  /* gullet fra Uxie: en stripe av glimt i vannet, fra der den svever og mot oss, og et skjær rundt */
  vec2 tc = normalize(cameraPosition.xz - uUx.xy), rel = w - uUx.xy; float al = dot(rel, tc), ac = dot(rel, vec2(-tc.y, tc.x)), rl = length(rel);
  float path = exp(-ac * ac / (.1 + .05 * max(al, 0.))) * smoothstep(-.4, .5, al) * exp(-max(al, 0.) * .32), gli = step(.9, h21(floor(vec2(ac * 26., al * 11.)) + floor(uTime * 2.4) * .61)) * (.5 + .5 * sin(ac * 40. + al * 9.));
  col += uGull * uUx.z * (path * (.13 + .75 * gli) + exp(-rl * rl / 2.2) * .08) * (1. - glemt);
  col += mix(uLysC, uGull, exp(-rl * rl / 5.)) * rg * .22;                                               /* ringene fanger lyset */
  col += (uGull * 1.3 + vec3(.3)) * crk * (.25 + .75 * uSp.x) + uGull * crk * .12;                        /* sprekkene: gull mens de løper (uSp.x går mot 0), en tynn rand etterpå */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Skårene av speilet (fase 2) ---------- Få, store og rene flak (v2 15.12, hubens notat: v1 hadde 44 små biter som rotet). Hvert flak er en tynn,
     kantet plate som speiler grotta (tMir) fra sin egen vinkel, med en smal kant av gull og et glimt når det vender mot Uxie. uSa: frø, ., antall kanter. */
  const FS_SKAAR = `varying vec3 vW, vN, vO; uniform sampler2D tMir; uniform float uPs; uniform vec4 uSa; uniform vec3 uGull, uUxP;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float fr = pow(1. - max(dot(N, V), 0.), 2.), n = uSa.z;
  float a = atan(vO.z, vO.x), k = cos(3.14159 / n) / cos(mod(a + 3.14159 / n, 6.28318 / n) - 3.14159 / n), ed = 1. - length(vO.xz) / k;
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec3 Rf = reflect(-V, N); vec4 m = texture2D(tMir, clamp(vec2(suv.x, 1. - suv.y) + Rf.xy * .2 + vec2(uSa.x * .11 - .2, .08), 0., 1.));
  vec3 col = mix(vec3(.04, .06, .2), m.rgb * 1.25, .9 * m.a) * (.72 + .28 * abs(N.y)) + vec3(.05, .07, .16) + vec3(.5, .56, .8) * fr * .22;
  col += uGull * (pow(max(dot(Rf, normalize(uUxP - vW)), 0.), 40.) * 1.2 + fr * .12);
  col = mix(col, uGull * .62 + .05, (1. - smoothstep(0., .03, ed)) * .85);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* x, z, radius, antall kanter, hvor høyt det løftes, og helningen (om x og z) når det henger */
  const SKAAR = [[-1.7, 0.7, 0.95, 5, 1.05, 0.9, 0.3], [1.7, 1.0, 0.8, 6, 0.7, 0.7, -0.5], [-0.5, 2.1, 1.05, 5, 0.45, 0.5, 0.2], [2.5, -0.8, 0.7, 5, 1.35, 1.0, -0.3], [-2.9, -0.7, 0.85, 6, 1.5, 1.1, 0.5], [0.9, -1.8, 0.75, 5, 1.7, 1.2, -0.2], [-1.3, -2.1, 0.6, 6, 1.2, 1.0, 0.4]];

  /* Jevn støy i 3D (til berget), og former satt sammen til én */
  const n3 = (x, y, z, s) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), q = (a, b, c) => rnd(a + b * 57 + c * 113, s);
    return mix(mix(mix(q(i, j, k), q(i + 1, j, k), u), mix(q(i, j + 1, k), q(i + 1, j + 1, k), u), v), mix(mix(q(i, j, k + 1), q(i + 1, j, k + 1), u), mix(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), u), v), w); };
  const merge = (T, list) => { let n = 0; const L = list.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3); let o = 0;
    for (const q of L) { P.set(q.attributes.position.array, o * 3); o += q.attributes.position.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); g.computeVertexNormals(); return g; };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const addM = (g, m, mir) => { const q = g.isMesh ? g : new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg */
    /* lysene i grotta: de tre nærmeste klyngene og Uxie (settes for hvert bilde) */
    const LU = S.LU = { uLy: uv([[HOLM[0][0], 1.6, HOLM[0][1], 4.2], [HOLM[1][0], 1.2, HOLM[1][1], 4], [HOLM[2][0], 1.3, HOLM[2][1], 4], [UX[0], UX[1], UX[2], 3.2]].map(q => V4(...q))), uLyC: uv([0, 1, 2, 3].map(() => V3(0, 0, 0))), uBa: uv(K.u3('#1a1a44')), uBb: uv(K.u3('#3c3a80')), uVy: uv(WY) };
    const berg = K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.DoubleSide });
    /* grotta: en hvelving av kantet stein rundt innsjøen (vi står inni den) */
    { const g = new T.SphereGeometry(1, 44, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - 0.2 * n3(x * 2.3 + 5, y * 2.3, z * 2.3, 3) - 0.1 * n3(x * 5.1, y * 5.1 + 3, z * 5.1, 7) - 0.14 * max(0, y) * n3(x * 3.3, 1, z * 3.3, 9); p.setXYZ(i, x * k * 12.5 - 1.2, y * k * 6.3 - 0.5, z * k * 11 - 0.3); }
      g.computeVertexNormals(); addM(g, K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.BackSide }), 1); }   /* bare innsiden: kameraet kan stå utenfor hvelvingen */
    /* holmene, og en hylle langs bredden bak */
    HOLM.forEach((h, i) => { const r = K.boulder(h[2], 21 + i * 7, { d: 3, j: 0.2, sy: 0.42, flat: 1, mat: berg }); r.position.set(h[0], WY - 0.1, h[1]); addM(r, null, 1); });
    { const r = K.boulder(3.2, 77, { d: 3, j: 0.22, sy: 0.3, sx: 2.2, flat: 1, mat: berg }); r.position.set(-1.5, WY - 0.15, -9.3); addM(r, null, 1); }
    /* krystallene: sekskantede staver i klynger på holmene (de høyeste i midten, de ytre heller ut), og tappene i taket */
    const kry = [F.krystall({ a: '#1a2292', b: '#6a8cff', inni: '#7fa8ff', lys: 0.4, glimt: 0.8 }), F.krystall({ a: '#42208e', b: '#a47cff', inni: '#d09cff', lys: 0.4, glimt: 0.8 })], KG = [[], []], M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion();
    const stav = (x, y, z, h, r, rx, rz, sd, k) => { const g = F.krystallform(h, r, sd); M.compose(V3(x, y, z), Q.setFromEuler(E.set(rx, rnd(sd, 3) * TAU, rz)), V3(1, 1, 1)); g.applyMatrix4(M); KG[k].push(g); };
    HOLM.forEach((h, i) => { const n = i === 0 ? 8 : i < 3 ? 6 : 4, big = i === 0 ? 1.25 : i < 3 ? 0.85 : 0.7; for (let j = 0; j < n; j++) { const a = rnd(j, 30 + i) * TAU, d = h[2] * 0.55 * Math.sqrt(rnd(j, 40 + i)) * (j ? 1 : 0), hh = big * (j ? 0.7 + 1.5 * rnd(j, 50 + i) * (1 - d / h[2]) : 2.3), le = 0.14 + 0.5 * d / h[2];
        stav(h[0] + cos(a) * d, WY + 0.1, h[1] + sin(a) * d, hh, 0.11 + 0.085 * hh, sin(a) * le, -cos(a) * le, 100 + i * 20 + j, (h[3] + (j % 3 === 2 ? 1 : 0)) % 2); } });
    TAPP.forEach((q, i) => { stav(q[0], q[1], q[2], q[3], 0.13 + 0.05 * q[3], PI + (rnd(i, 71) - 0.5) * 0.12, (rnd(i, 72) - 0.5) * 0.12, 300 + i, i % 2); for (let j = 0; j < 3; j++) { const a = rnd(j, 80 + i) * TAU; stav(q[0] + cos(a) * 0.35, q[1] + 0.1, q[2] + sin(a) * 0.35, q[3] * (0.3 + 0.3 * rnd(j, 90 + i)), 0.1, PI + cos(a) * 0.2, sin(a) * 0.2, 330 + i * 5 + j, (i + j) % 2); } });
    for (let i = 0; i < 9; i++) { const x = i < 6 ? -8.5 + 6.5 * rnd(i, 111) : 4.2 + 2.6 * rnd(i, 111), z = -6.6 - 2.2 * rnd(i, 112); stav(x, WY, z, 0.5 + 0.9 * rnd(i, 113), 0.12, (rnd(i, 114) - 0.5) * 0.5, (rnd(i, 115) - 0.5) * 0.5, 400 + i, i % 2); }   /* små langs bredden bak */
    S.kry = kry; kry.forEach((m, k) => addM(merge(T, KG[k]), m, 1));
    /* speilet */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 300);
    const VU = S.VU = { tMir: uv(S.mir.texture), uRing: uv(Array.from({ length: 8 }, () => V4(0, 0, 0, 0))), uUx: uv(V4(HOME[0], HOME[2], 1, 0)), uSp: uv(V4(HOME[0], HOME[2], 0, 0)), uSk: uv(V4(0, 0, 0, 0)), uVa: uv(K.u3('#080d34')), uVb: uv(K.u3('#1b2c7c')), uGull: uv(K.u3('#ffd872')), uLysC: uv(K.u3('#9fb4ff')) };
    addM(new T.PlaneGeometry(60, 60).rotateX(-PI / 2).translate(-1, WY, 0), K.shader(VSD, FS_VANN, VU));
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, 2 * WY - p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], 2 * WY - tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* dråpene fra tappene (én per tapp, i hver sin takt), lysfnuggene rundt Uxie og over vannet, disen, strålene fra Uxie (fase 2) og et skjær bak den */
    S.draape = F.korn(null, { slag: 'draape', n: DRYPP.length, seed: 3, loop: 1, liv: [4, 4], str: [0.045, 0.045], g: GF, strekk: 0.05, lang: 1.6, farger: ['#ffffff', '#e6ecff', '#9fb4ff', '#3a4a9a'], glo: 1.15, kjol: 0.25, dekk: 0.4, px: 1.6,
      init: i => ({ p: DRYPP[i].p, v: [0, 0, 0], b: DRYPP[i].b, l: DRYPP[i].T, s: rnd(i, 5) }) });
    S.fnugg = F.korn('stov', { n: 64, seed: 5, kilde: { p: [HOME[0] - 0.6, 1.1, HOME[2] + 0.4], r: [3.6, 1.2, 2.6], form: 'boks' }, liv: [5, 9], str: [0.018, 0.045], fart: { dir: [0, 1, 0], v: [0.03, 0.14], spre: 1.4 }, drag: 0.5, turb: [0.35, 0.5, 0.25, 0.5], farger: ['#fff8d6', '#ffdc7a', '#e0a030', '#402808'], glo: 1.25, kjol: 0.7, dekk: 0.2, a: 0.9 });
    S.teppe = F.teppe({ y: WY, hoyde: 0.55, farge: '#b9c2f4', skygge: '#3c3f86', a: 0.1, vind: [0.16, 0.05], frekv: 0.1, hull: 0.45, topp: 0.3, langt: 22 });
    S.glod = F.glod({ form: 'sommer', p: [UX[0], UX[1] + 0.12, UX[2] - 0.3], r: 2.6, farge: '#ffd872', n: 8, a: 1, seed: 4 }); S.skjaer = F.glod({ form: 'fasett', p: [UX[0], UX[1], UX[2] - 0.4], r: 1.5, farge: '#ffd872', n: 6, a: 1, seed: 7 });
    /* skårene av speilet (fase 2): sju flak som løftes av vannet, blir hengende rundt Uxie og dreier sakte */
    S.skaar = SKAAR.map((q, i) => { const u = { tMir: VU.tMir, uSa: uv(V4(i, 0, q[3], 0)), uGull: VU.uGull, uUxP: uv(V3(UX[0], UX[1], UX[2])) }, m = addM(new T.CylinderGeometry(1, 1, 0.035, q[3], 1), K.shader(VSD, FS_SKAAR, u, { side: T.DoubleSide }));
      m.scale.set(q[2] * (0.7 + 0.32 * rnd(i, 91)), 1, q[2] * (0.7 + 0.32 * rnd(i, 92))); m.visible = false; return m; });
    /* bølgen (stedets hendelse): en vegg av vann fra Uxie mot din Pokémon, og plasket der den slår ned */
    const an = Math.atan2(5.04, -2.36);
    S.boelge = F.ring('vann', { p: [HOME[0], WY, HOME[2] + 0.3], R: 9, tf: 0.62, hoyde: 1.5, bue: [an - 0.7, an + 0.7], seed: 11, n: 14, nr: 80, liv: [3.5, 5.5] });
    S.plask = F.vann.plask({ p: [-2.2, WY, 4.4], R: 0.8, hoyde: 1.5, soyle: 2.2, g: GF * 2, seed: 13, skum: '#eef2ff', kropp: '#6f7fd8' });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), VU = S.VU, LU = S.LU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.4) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.5) / 2.6), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.8) : 0, wv = ga >= 0.6 ? Math.exp(-(ga - 0.6) / 1.2) : ga >= 0 ? 0.3 * ga / 0.6 : 0;
    const pu = 0.5 + 0.5 * sin(TAU * t / 6.4), fli = ra >= 0 ? 0.5 + 0.5 * sin(t * 23) * sin(t * 7.3) : 1;                     /* grottas rolige puls, og flimmeret når minnet viskes ut */
    const kl = (0.78 + 0.22 * pu) * (1 - 0.5 * p2) * (ra >= 0 && ra < 3.2 ? 0.55 + 0.45 * fli : 1) + 0.6 * fk + 0.25 * tre, gull = 1 + 0.12 * pu + 0.9 * p2 + 0.8 * fk + 1.2 * cry;
    /* lyset: lyst og stille i blått og fiolett, og Uxie er det varme. I fase 2 slukner krystallene nesten, og gullet står igjen. */
    U.uKey.value.set(-0.3, 0.85, 0.4).normalize(); U.uKeyC.value.setRGB(0.42 - 0.2 * p2, 0.44 - 0.22 * p2, 0.8 - 0.3 * p2); U.uShC.value.setRGB(0.2 - 0.08 * p2, 0.21 - 0.09 * p2, 0.42 - 0.16 * p2);
    U.uRim.value.set(-0.4, 0.4, -1).normalize(); U.uRimC.value.setRGB(0.66, 0.7, 1); U.uRimK.value = 0.9; U.uFogC.value.setRGB(0.07 - 0.03 * p2, 0.075 - 0.035 * p2, 0.22 - 0.1 * p2); U.uFog.value.set(70, 150, 0.8);
    const LC = LU.uLyC.value; LC[0].set(0.6, 0.8, 1.7).multiplyScalar(kl); LC[1].set(1.0, 0.7, 1.7).multiplyScalar(kl); LC[2].set(1.0, 0.7, 1.7).multiplyScalar(kl); LC[3].set(1.25, 0.95, 0.42).multiplyScalar(0.55 * gull);
    for (const m of S.kry) { m.uniforms.uLs.value = 0.42 * kl; m.uniforms.uGl.value = 0.5 + 0.4 * kl; }
    /* speilet: gullet, ringene (0–4 dryppene, 5 treffet på din Pokémon, 6 Uxie selv, 7 bølgen) og sprekkene */
    VU.uUx.value.z = gull; const R = VU.uRing.value;
    DRYPP.forEach((d, i) => { const a = ((t + d.b) % d.T) - fall(d); if (a > 0 && a < 3.4) R[i].set(d.p[0], d.p[2], 0.04 + a * 0.85, 0.85 * (1 - a / 3.4) * (1 - 0.6 * p2)); else R[i].w = 0; });
    const h = o.hit; if (h && h[2] < 1.8) R[5].set(h[0], h[1], 0.2 + h[2] * 2.6, 1.2 * (1 - h[2] / 1.8)); else R[5].w = 0;
    { const a = fh < 2.2 ? fh : tre > 0 ? (t * 3.1) % 1 * 0.7 : (t % 3.7) / 3.7 * 2.6, k = fh < 2.2 ? 1.3 * (1 - fh / 2.2) : tre > 0 ? 0.8 * tre : 0.3 * (1 - a / 2.6); R[6].set(HOME[0], HOME[2], 0.1 + a * (fh < 2.2 ? 2.4 : 0.8), k * (1 - 0.7 * p2)); }   /* Uxie svever: en svak ring under den, sterkere når den blir truffet */
    if (ga >= 0 && ga < 2.4) R[7].set(HOME[0], HOME[2] + 0.3, 0.3 + 9 * (1 - Math.exp(-ga / 0.62)), 1.6 * (1 - ga / 2.4)); else R[7].w = 0;
    const sp = ra < 0.5 ? 0 : 11 * (1 - Math.exp(-(ra - 0.5) / 0.75)); VU.uSp.value.set(HOME[0], HOME[2], sp, ra >= 0.5 ? 1 : 0); VU.uSp.value.x = HOME[0]; VU.uSk.value.set(0.1 * sm5((ra - 0.6) / 2.2), 0.16 * sm5((ra - 1.4) / 3.4), 0, 0);
    VU.uSp.value.set(HOME[0], HOME[2], sp, ra >= 0.5 ? 1 : 0); S.spx = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 1.1) : 0;
    /* skårene: sprekker på brølet, løftes like etter og blir hengende */
    S.skaar.forEach((m, i) => { const q = SKAAR[i], a = ra - 0.9 - 0.24 * i, k = sm5(a / 1.8); m.visible = a > 0; if (a <= 0) return;
      m.position.set(HOME[0] + q[0], WY + 0.03 + q[4] * k + 0.06 * k * sin(t * 0.6 + i * 1.7), HOME[2] + q[1]); m.rotation.set(q[5] * k + 0.1 * k * sin(t * 0.31 + i), 0.7 * i + (0.1 + 0.035 * i) * a, q[6] * k + 0.08 * k * sin(t * 0.27 + 2 * i)); });
    /* lufta */
    S.teppe.u.uA.value = 0.1 * (1 - 0.4 * p2) + 0.1 * wv; S.fnugg.u.uA.value = 0.9; S.draape.o3.visible = p2 < 0.9;
    S.glod.k(0.13 + 0.03 * pu + 0.55 * p2 * (0.85 + 0.15 * sin(t * 2.1)) + 0.5 * cry + 0.25 * fk); S.glod.u.uRot.value = 0.05 * t; S.skjaer.k(0.1 + 0.03 * pu + 0.12 * p2 + 0.2 * fk);
    S.boelge.t0(ga >= 0 ? t - ga : -1e5); S.plask.t0(ga >= 0.6 ? t - (ga - 0.6) : -1e5);
    F.lys(0, [HOLM[0][0], 1.8, HOLM[0][1] + 0.6], '#8fa6ff', 4.5, 0.9 * kl); F.lys(1, UX, '#ffd872', 3.4, 0.9 * gull); F.lys(2, [HOLM[2][0], 1.4, HOLM[2][1]], '#b592ff', 4, 0.8 * kl);
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.kl = kl; S.gull = gull; S.fk = fk; S.cry = cry; S.tre = tre; S.wv = wv; S.ga = ga; S.pu = pu; };

  /* ---------- Reserven i 2D og det som ligger foran figurene ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 140, use: [], pose: { cz: 1.075, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, '#0c0c2a'); gr.addColorStop(1, '#2a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 140);
      const gf = g.createLinearGradient(0, 140, 0, 384); gf.addColorStop(0, '#1a2470'); gf.addColorStop(1, '#0a0e34'); g.fillStyle = gf; g.fillRect(0, 140, 512, 244);
      C.blob(70, 150, 90, '#8fa6ff', 0.3, 1); C.blob(470, 130, 70, '#b592ff', 0.26, 1); C.blob(377, 170, 60, '#ffd872', 0.2, 1); C.blob(377, 214, 70, '#ffd872', 0.16, 1, 0.25); },
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#a8b4ff', glow: '#ffd872', fog: '#1a1c4c', glowH: 2, ink: '#0a0a24' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.011, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: lyset på de to (lyst og fiolett fra grotta, gull fra Uxie selv), speilbildet og skyggen i vannet under den */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, kl = S3.kl == null ? 1 : S3.kl, gull = S3.gull || 1, fk = S3.fk || 0, cry = S3.cry || 0, wv = S3.wv || 0, gap = 12 * As.fk / 0.84;
      C.lightSet({ amb: C.blend('#c2c0ee', '#b6b0de', p2), sat: 1.02, lift: '#141238',
        lights: [{ col: '#ffe9a8', a: 0.1 + 0.16 * p2 + 0.15 * fk, h: 0.7, top: 1 }, { col: '#9fb4ff', a: 0.12 * kl, h: 0.4 }], rim: [{ col: '#b9c6ff', dx: 0.8, dy: 0.4, a: 0.5 * min(kl, 1.2) }, { col: '#ffe08a', dx: -0.5, dy: -0.8, a: 0.2 + 0.4 * p2 }],
        me: { amb: C.blend('#b0aee0', '#9c96c8', p2), sat: 1, lights: [{ col: '#9fb4ff', a: 0.12 * kl, h: 0.5, top: 1 }], rim: [{ col: '#b9c6ff', dx: 0.9, dy: 0.4, a: 0.45 * min(kl, 1.2) }, { col: '#ffe08a', dx: -0.8, dy: 0.5, a: 0.15 + 0.3 * p2 }] } });
      C.blob(As.foe[0], As.foe[1] + gap, 34 * As.fk, '#04061c', 0.42, 0, 0.26); C.blob(As.foe[0], As.foe[1] + gap, 15 * As.fk, '#ffd872', 0.2 * min(gull, 1.6), 1, 0.3);   /* skyggen på vannet under den, og gullet i den */
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.36 * (1 - 0.8 * p2), len: 0.85, hq: 1 });
      if (C.cur.sps.me) C.monRefl(As.me[0], As.me[1] - 2, 1.6 * As.mk, { id: 'me', ft: As.ftm, a: 0.22 * (1 - 0.6 * p2), len: 0.42, hq: 1 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#04061c', sy: 0.2 });
      P.bloom = 0.34 + 0.08 * p2 + 0.14 * fk + 0.25 * cry; P.bloomT = 0.6; P.vig = 0.22 + 0.2 * p2; P.vigc = '#06061c'; P.grain = 0.025; P.grade = { tint: '#f4f2ff', sat: 1.1 - 0.12 * p2, con: 1.03, lift: '#06061a', exp: 1.03 };
      const tre = S3.tre || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.5 * tre; if (cry > 0.25) P.sh = (P.sh || 0) + 1.1 * cry; if (S3.ga >= 0.6 && wv > 0.3) P.sh = (P.sh || 0) + 1.3 * wv; } });
})();
