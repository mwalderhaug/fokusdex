'use strict';
/* Fokusdex – Mesprit (481): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(481)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:481a'.
   VERITY CAVERN: en varm, lys hule over mørkt, blått vann (Jazz' referanse: brunt berg, mørkt vann og Mesprit over det). Lyset i hula er Mesprits eget: vannet kaster
   det opp på veggene som kaustikk, et nett av lyse buer som bølger sakte i rosa og fiolett. Av og til danner lyset et hjerte, som så løser seg opp igjen: et hint,
   ikke et ikon (v2 15.12, hubens notat: v1 hadde store hjerter over alt og et rødt teppe i fase 2, og så billig ut). Mesprit svever over vannet med speilbildet
   sitt, og små lys flyter på flaten. Jazz 11.12: «søte små pokemons kan ha det mye mer lyst og koselig».
   KAMPEN SYNES: et treff på Mesprit sender ringer ut og får lyset til å blaffe; et treff på din Pokémon gir en ring; stedets hendelse (Raging Tide) er en bølge som
   reiser seg fra vannet og slår over din Pokémon; og i raseriet (fase 2) SKIFTER FARGENE MED FØLELSENE: sorg (blått), glede (rosa) og sinne (rødt) glir som en bølge
   gjennom lyset, rundt hele hula og over vannet. Berget og lufta beholder sin egen farge, så det er lyset som skifter, ikke et filter over bildet. Hjertet slår fortere.
   Origo er punktet Mesprit svever over (vannet ligger 0,18 under), 1 enhet ≈ 0,3 m, og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): korn (lysfnuggene), teppe (disen over vannet), glod (lysene på vannet), ring og vann (bølgen).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state). */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 481, HOME = [0, 0, 0], WY = -0.18, CAM = { fv: 34, cp: [-1.95, 2.3, 9.1], tg: [-1.8, 0.1, 0] };
  const MS = [0, 0.75, 0.1], MIDT = [-1.2, -0.3];                               /* Mesprits eget lys, og hulas midte (bølgen i lyset går rundt den) */
  const HOLM = [[-5.0, 0.8, 1.6], [-2.9, -5.0, 1.3], [3.6, -3.9, 1.5], [-7.4, -3.2, 1.7]];   /* berg som stikker opp av vannet: x, z, radius */
  const LYS = [[-3.4, 1.9], [-1.1, -3.6], [2.4, -1.7], [-5.6, -1.9], [1.3, 2.6], [-2.2, 3.4], [3.3, 0.9]];   /* de små lysene som flyter på vannet: x, z */
  /* fargene i lyset: i ro rosa, fiolett og lys rose; i fase 2 følelsene: sorg (blått), glede (rosa), sinne (rødt). De ligger etter hverandre rundt hula og glir. */
  const RO = [[1.25, 0.5, 0.84], [0.82, 0.52, 1.28], [1.2, 0.74, 0.92]], EMO = [[0.34, 0.6, 1.3], [1.3, 0.5, 0.86], [1.36, 0.3, 0.22]];
  const emo = (P, x) => { x = ((x % 1) + 1) % 1 * 3; const i = floor(x) % 3, k = x - floor(x), s = k * k * (3 - 2 * k), a = P[i], b = P[(i + 1) % 3]; return [mix(a[0], b[0], s), mix(a[1], b[1], s), mix(a[2], b[2], s)]; };
  const hvor = (x, z) => Math.atan2(x - MIDT[0], z - MIDT[1]) / TAU;              /* plassen rundt hula (0–1): samme regning som i skyggeleggerne */

  /* Fargen i lyset (uE0–2: de tre fargene nå · uBo: hvor bølgen er, hvor mange ganger fargene går rundt hula, og hvor mye de skifter med høyden). */
  const EMOG = `uniform vec3 uE0, uE1, uE2; uniform vec4 uBo;
vec3 emo(float x){ x = fract(x) * 3.; return x < 1. ? mix(uE0, uE1, smoothstep(0., 1., x)) : x < 2. ? mix(uE1, uE2, smoothstep(0., 1., x - 1.)) : mix(uE2, uE0, smoothstep(0., 1., x - 2.)); }
float hvor(vec2 xz){ return atan(xz.x - (${MIDT[0].toFixed(2)}), xz.y - (${MIDT[1].toFixed(2)})) / 6.2832; }
`;
  /* ---------- Berget ---------- Varmt, lagdelt berg, våtere og mørkere nær vannet. Vannet kaster lyset opp på veggene som KAUSTIKK (uKa: tiden den bølger med,
     styrken, hjerteslaget 0–1, hvor ofte et hjerte dannes): to lag av lyse buer som bølger, og av og til, i én rute om gangen, trekker buene seg sammen til et hjerte
     som står noen sekunder og løser seg opp igjen. */
  const FS_BERG = `varying vec3 vW, vN; uniform vec4 uLy[2], uKa; uniform vec3 uLyC[2], uBa, uBb; uniform float uVy;
${CO}
${EMOG}
float hgt(vec3 p){ return fbm(p.xz * 1.1 + p.y * .9) * .62 + vn3(p * 2.9 + 4.) * .38; }
float sdH(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float nett(vec2 p, float t){ vec3 c = voro(p + vec2(sin(p.y * 1.7 + t * .9), cos(p.x * 1.5 - t * .7)) * .24); return pow(1. - smoothstep(0., .3, c.y - c.x), 1.7); }
/* hjertet: (omrisset, fyllet). Ett per rute på 2,4 × 2,4, med sin egen klokke: det tones inn, står, og tones ut. */
vec2 hjerte(vec2 q, float t){ vec2 g = q / 2.4, c = floor(g), f = fract(g) - .5; float id = h21(c + 3.1), life = fract(t * .085 + id * 7.), a = smoothstep(0., .22, life) * (1. - smoothstep(.5, .95, life)) * step(1. - uKa.w, id);
  vec2 o = (h22(c + 1.7) - .5) * .36; float sz = .2 + .08 * id, d = sdH((f - o) / sz + vec2(0., .55)) * sz; return a * vec2(smoothstep(.05, 0., abs(d)), smoothstep(.06, -.06, d)); }
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 Ns = normalize(vN); if (dot(Ns, V) < 0.) Ns = -Ns; vec3 N = normalize(mix(Nf, Ns, .45));
  float h0 = hgt(vW); vec3 gd = vec3(hgt(vW + vec3(.07, 0., 0.)) - h0, hgt(vW + vec3(0., .07, 0.)) - h0, hgt(vW + vec3(0., 0., .07)) - h0) / .07; N = normalize(N - (gd - N * dot(N, gd)) * .4);
  float st = fbm(vec2(vW.y * 1.9 + fbm(vW.xz * .3) * 2.6, dot(vW.xz, vec2(.31, .17)))), gr = vn3(vW * 4.5), wet = 1. - smoothstep(0., 1.1, vW.y - uVy);
  vec3 base = mix(uBa, uBb, smoothstep(.3, .7, st)) * (.62 + .5 * gr + .36 * h0) * (1. - .45 * wet), col = base * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .5);
  for (int i = 0; i < 2; i++) { vec3 d = uLy[i].xyz - vW; float at = 1. / (1. + dot(d, d) / (uLy[i].w * uLy[i].w)); d = normalize(d); col += base * uLyC[i] * at * (max(dot(N, d), 0.) * .9 + .1) + uLyC[i] * pow(max(dot(reflect(-V, N), d), 0.), 16.) * at * (.03 + .2 * wet); }
  /* kaustikken: sterkest lavt på veggen, nær vannet, og svakere oppover */
  float an = hvor(vW.xz); vec2 q = vec2(an * 40.8, vW.y * .78 - uKa.x * .04); float kh = (1. - smoothstep(.3, 5.4, vW.y - uVy)) * smoothstep(-.1, .5, vW.y - uVy);
  vec2 hj = hjerte(q, uKa.x); float lys = (nett(q * 1.05, uKa.x) * .46 + nett(q * 1.9 + 5., uKa.x * 1.3) * .2) * (1. - .8 * hj.y) + hj.x * .85 + hj.y * .08;
  col += emo(an * uBo.y + vW.y * uBo.z + uBo.x) * lys * kh * uKa.y * (.5 + .7 * base.r / max(uBb.r, .05));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Vannet ---------- Mørkt, blått og stille: speilbildet av hula (tMir), ringene (uRing: x, z, radius, styrke), lyset under Mesprit (uMs: x, z, styrke)
     og de små lysene som flyter (uFl: x, z, styrke). Fargen i lyset følger den samme bølgen som på veggene. */
  const FS_VANN = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[8], uMs, uFl[7]; uniform vec3 uVa, uVb;
${CO}
${EMOG}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); vec2 g = vec2(0.); float rg = 0.;
  for (int i = 0; i < 8; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = w - r.xy; float l = length(d), x = (l - r.z) / (.09 + r.z * .05), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rg += e; } }
  vec3 N = normalize(vec3(g.x * .55 + (fbm(w * .7 + uTime * .06) - .5) * .035, 1., g.y * .55 + (fbm(w * .7 + 7. - uTime * .05) - .5) * .035)); float fr = .2 + .8 * pow(1. - max(dot(N, V), 0.), 2.2);
  vec3 col = mix(uVa, uVb, smoothstep(.25, .8, fbm(w * .22 + 1.7))) * (uShC * 1.5 + .06), em = emo(hvor(w) * uBo.y + uBo.x);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.5, .8)); col = mix(col, mix(uVa * .3, m.rgb, m.a), fr * .55);
  vec2 tc = normalize(cameraPosition.xz - uMs.xy), rel = w - uMs.xy; float al = dot(rel, tc), ac = dot(rel, vec2(-tc.y, tc.x)), rl = length(rel);
  float path = exp(-ac * ac / (.12 + .06 * max(al, 0.))) * smoothstep(-.4, .5, al) * exp(-max(al, 0.) * .3), gli = step(.9, h21(floor(vec2(ac * 26., al * 11.)) + floor(uTime * 2.4) * .61));
  col += em * uMs.z * (path * (.12 + .6 * gli) + exp(-rl * rl / 2.6) * .1);
  for (int i = 0; i < 7; i++) { vec2 d = w - uFl[i].xy; float l2 = dot(d, d); col += emo(hvor(uFl[i].xy) * uBo.y + uBo.x) * uFl[i].z * (exp(-l2 / .05) * .9 + exp(-l2 / .7) * .12); }      /* de små lysene på flaten */
  col += mix(vec3(.9, .92, 1.), em, .6) * rg * .22;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  const n3 = (x, y, z, s) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), q = (a, b, c) => rnd(a + b * 57 + c * 113, s);
    return mix(mix(mix(q(i, j, k), q(i + 1, j, k), u), mix(q(i, j + 1, k), q(i + 1, j + 1, k), u), v), mix(mix(q(i, j, k + 1), q(i + 1, j, k + 1), u), mix(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), u), v), w); };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const addM = (g, m, mir) => { const q = g.isMesh ? g : new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg */
    const EU = S.EU = { uE0: uv(V3(...RO[0])), uE1: uv(V3(...RO[1])), uE2: uv(V3(...RO[2])), uBo: uv(V4(0, 1, 0.02, 0)) };
    const LU = S.LU = Object.assign({ uLy: uv([[MS[0], MS[1], MS[2], 4.6], [-4.6, 1.2, 1.4, 3.6]].map(q => V4(...q))), uLyC: uv([0, 1].map(() => V3(0, 0, 0))), uBa: uv(K.u3('#5e4036')), uBb: uv(K.u3('#c89878')), uKa: uv(V4(0, 1, 0, 0.3)), uVy: uv(WY) }, EU);
    const berg = K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.DoubleSide });
    /* hula: en hvelving av berg rundt vannet (bare innsiden tegnes), holmer av berg, og en hylle langs bredden bak */
    { const g = new T.SphereGeometry(1, 44, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - 0.2 * n3(x * 2.3 + 5, y * 2.3, z * 2.3, 13) - 0.1 * n3(x * 5.1, y * 5.1 + 3, z * 5.1, 17) - 0.14 * max(0, y) * n3(x * 3.3, 1, z * 3.3, 19); p.setXYZ(i, x * k * 12.5 - 1.2, y * k * 6.3 - 0.5, z * k * 11 - 0.3); }
      g.computeVertexNormals(); addM(g, K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.BackSide }), 1); }
    HOLM.forEach((h, i) => { const r = K.boulder(h[2], 121 + i * 7, { d: 3, j: 0.22, sy: 0.55, flat: 1, mat: berg }); r.position.set(h[0], WY - 0.1, h[1]); addM(r, null, 1); });
    { const r = K.boulder(3.2, 177, { d: 3, j: 0.22, sy: 0.3, sx: 2.2, flat: 1, mat: berg }); r.position.set(-1.5, WY - 0.15, -9.3); addM(r, null, 1); }
    /* vannet */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 300);
    const VU = S.VU = Object.assign({ tMir: uv(S.mir.texture), uRing: uv(Array.from({ length: 8 }, () => V4(0, 0, 0, 0))), uMs: uv(V4(HOME[0], HOME[2], 1, 0)), uFl: uv(LYS.map(q => V4(q[0], q[1], 1, 0))), uVa: uv(K.u3('#071634')), uVb: uv(K.u3('#17357c')) }, EU);
    addM(new T.PlaneGeometry(60, 60).rotateX(-PI / 2).translate(-1, WY, 0), K.shader(VSD, FS_VANN, VU));
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, 2 * WY - p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], 2 * WY - tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* lysfnuggene som stiger fra vannet, de små lysene på flaten (et skjær over hvert), og disen */
    S.fnugg = F.korn('stov', { n: 70, seed: 5, kilde: { p: [HOME[0] - 0.8, 0.9, HOME[2] + 0.2], r: [4.2, 1.1, 3], form: 'boks' }, liv: [5, 9], str: [0.018, 0.045], fart: { dir: [0, 1, 0], v: [0.04, 0.16], spre: 1.2 }, drag: 0.5, turb: [0.35, 0.5, 0.25, 0.5], farger: ['#fff4f8', '#ffb4d6', '#c88ae6', '#3a1a44'], glo: 1.15, kjol: 0.7, dekk: 0.2, a: 0.9 });
    S.blus = LYS.map((q, i) => F.glod({ form: 'fasett', p: [q[0], WY + 0.1, q[1]], r: 0.3, farge: '#ff9ac4', n: 5, a: 1, seed: 3 + i }));
    S.teppe = F.teppe({ y: WY, hoyde: 0.55, farge: '#f6d4e0', skygge: '#6a4a66', a: 0.08, vind: [0.16, 0.05], frekv: 0.1, hull: 0.45, topp: 0.3, langt: 22 });
    /* bølgen (stedets hendelse) og plasket der den slår ned */
    const an = Math.atan2(5.04, -2.36);
    S.boelge = F.ring('vann', { p: [HOME[0], WY, HOME[2] + 0.3], R: 9, tf: 0.62, hoyde: 1.5, bue: [an - 0.7, an + 0.7], seed: 11, n: 14, nr: 80, liv: [3.5, 5.5] });
    S.plask = F.vann.plask({ p: [-2.2, WY, 4.4], R: 0.8, hoyde: 1.5, soyle: 2.2, g: 10, seed: 13, skum: '#fff0f6', kropp: '#7f8ad8' });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- I fase 2 byttes fargene i lyset til følelsenes, og bølgen går fortere rundt hula. */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), VU = S.VU, LU = S.LU, EU = S.EU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.4) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.5) / 2.2), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.8) : 0, wv = ga >= 0.6 ? Math.exp(-(ga - 0.6) / 1.2) : ga >= 0 ? 0.3 * ga / 0.6 : 0;
    /* fargene nå, og bølgen: i ro driver den sakte; i fase 2 går den rundt hula på rundt ni sekunder (regnet fra raseriet, så den ikke hopper) */
    const P = [0, 1, 2].map(i => [0, 1, 2].map(j => mix(RO[i][j], EMO[i][j], p2))), bo = 0.012 * t + (ra > 0.5 ? 0.11 * (ra - 0.5) - 0.2 * p2 : 0), rundt = 1 + 0.5 * p2;
    EU.uE0.value.set(...P[0]); EU.uE1.value.set(...P[1]); EU.uE2.value.set(...P[2]); EU.uBo.value.set(bo, rundt, 0.02, 0);
    const em = emo(P, hvor(HOME[0], HOME[2] + 2.5) * rundt + bo), bt = mix(1.25, 0.8, p2);                         /* fargen der Mesprit er, og hjertets takt */
    const ph = (t / bt) % 1, slag = Math.exp(-ph * 9) + 0.6 * Math.exp(-max(ph - 0.28, 0) * 11) * (ph > 0.28 ? 1 : 0), pu = 0.5 + 0.5 * sin(TAU * t / 6.4), lys = 1 + 0.08 * slag + 0.1 * pu + 0.35 * p2 + 0.6 * fk + 0.8 * cry;
    /* lyset: varmt, lyst berg i ro. I fase 2 dempes rommet litt, så fargene i lyset bærer bildet; berget og lufta farges ikke. */
    U.uKey.value.set(-0.3, 0.85, 0.4).normalize(); U.uKeyC.value.setRGB(0.96 - 0.28 * p2, 0.78 - 0.24 * p2, 0.7 - 0.16 * p2); U.uShC.value.setRGB(0.62 - 0.26 * p2, 0.5 - 0.2 * p2, 0.5 - 0.15 * p2);
    U.uRim.value.set(-0.4, 0.4, -1).normalize(); U.uRimC.value.setRGB(em[0], em[1], em[2]); U.uRimK.value = 0.8; U.uFogC.value.setRGB(0.32 - 0.16 * p2, 0.22 - 0.11 * p2, 0.24 - 0.09 * p2); U.uFog.value.set(70, 150, 0.8);
    LU.uLyC.value[0].set(em[0], em[1], em[2]).multiplyScalar((0.4 + 0.3 * p2) * lys); LU.uLyC.value[1].set(em[0], em[1], em[2]).multiplyScalar(0.18 * lys);
    LU.uKa.value.set(t * (1 + 0.5 * p2), (0.52 + 0.14 * pu + 0.18 * slag) * (1 + 1.2 * p2) + 0.8 * fk + 0.5 * cry, slag, 0.3 + 0.12 * p2); VU.uMs.value.z = lys;
    /* ringene: 0–1 hjerteslagene under Mesprit, 2 treffet på den, 3 treffet på din Pokémon, 4 bølgen, 5–6 lysene som dupper, 7 skjelvet før raseriet */
    const R = VU.uRing.value; { const a = ph * bt, b = (ph - 0.28) * bt; R[0].set(HOME[0], HOME[2], 0.1 + a * 1.5, (0.5 + 0.5 * p2) * (1 - ph)); if (b > 0) R[1].set(HOME[0], HOME[2], 0.1 + b * 1.5, (0.3 + 0.4 * p2) * (1 - ph)); else R[1].w = 0; }
    if (fh < 2.2) R[2].set(HOME[0], HOME[2], 0.15 + fh * 2.6, 1.3 * (1 - fh / 2.2)); else R[2].w = 0;
    const h = o.hit; if (h && h[2] < 1.8) R[3].set(h[0], h[1], 0.2 + h[2] * 2.6, 1.2 * (1 - h[2] / 1.8)); else R[3].w = 0;
    if (ga >= 0 && ga < 2.4) R[4].set(HOME[0], HOME[2] + 0.3, 0.3 + 9 * (1 - Math.exp(-ga / 0.62)), 1.6 * (1 - ga / 2.4)); else R[4].w = 0;
    for (let j = 0; j < 2; j++) { const TD = 5.1 + j * 1.3, q = t / TD + j * 0.4, k = floor(q), a = (q - k) * TD, L = LYS[(k * 3 + j * 2) % LYS.length]; if (a < 2.6) R[5 + j].set(L[0], L[1], 0.05 + a * 0.6, 0.5 * (1 - a / 2.6)); else R[5 + j].w = 0; }
    if (tre > 0) R[7].set(HOME[0], HOME[2], 0.2 + ((t * 3.3) % 1) * 0.9, 0.8 * tre); else R[7].w = 0;
    /* de små lysene: de puster hver for seg, og får fargen bølgen har der de ligger */
    LYS.forEach((q, i) => { const k = (0.55 + 0.35 * sin(t * (0.5 + 0.13 * i) + i * 2.1)) * (1 + 0.4 * slag * p2) + 0.6 * fk, c = emo(P, hvor(q[0], q[1]) * rundt + bo); VU.uFl.value[i].z = k; S.blus[i].k(0.5 * k); S.blus[i].u.uC.value.set(c[0], c[1], c[2]); });
    S.teppe.u.uA.value = 0.08 + 0.1 * wv; S.boelge.t0(ga >= 0 ? t - ga : -1e5); S.plask.t0(ga >= 0.6 ? t - (ga - 0.6) : -1e5);
    F.lys(0, MS, [em[0] * 0.8, em[1] * 0.8, em[2] * 0.8], 3.6, 0.9 * lys); F.lys(1, [-4.6, 1.2, 1.4], [em[0] * 0.8, em[1] * 0.8, em[2] * 0.8], 3.2, 0.4 * lys);
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.lys = lys; S.fk = fk; S.cry = cry; S.tre = tre; S.wv = wv; S.ga = ga; S.em = em; S.slag = slag; };

  /* ---------- Reserven i 2D ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 140, use: [], pose: { cz: 1.075, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, '#3a241e'); gr.addColorStop(1, '#8a5e50'); g.fillStyle = gr; g.fillRect(0, 0, 512, 140);
      const gf = g.createLinearGradient(0, 140, 0, 384); gf.addColorStop(0, '#17357c'); gf.addColorStop(1, '#071634'); g.fillStyle = gf; g.fillRect(0, 140, 512, 244);
      C.blob(120, 110, 100, '#ff9ac4', 0.16, 1); C.blob(420, 90, 90, '#c88ae6', 0.16, 1); C.blob(377, 214, 70, '#ff9ac4', 0.18, 1, 0.25); },
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  const hx = c => '#' + c.map(v => Math.round(255 * c01(v)).toString(16).padStart(2, '0')).join('');
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffb0d0', glow: '#ff9ac4', fog: '#2a1820', glowH: 2, ink: '#1a0c14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.011, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: det varme lyset på de to (det er kantlyset som får følelsens farge, ikke hele figuren), speilbildet og skyggen i vannet under den */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, lys = S3.lys || 1, fk = S3.fk || 0, cry = S3.cry || 0, wv = S3.wv || 0, em = S3.em || RO[0], ec = hx([em[0] * 0.72 + 0.08, em[1] * 0.72 + 0.12, em[2] * 0.72 + 0.1]), gap = 12 * As.fk / 0.84;
      C.lightSet({ amb: C.blend('#f2dcd8', '#d6c6d0', p2), sat: 1.03, lift: '#22121c',
        lights: [{ col: '#ffe6ea', a: 0.1 + 0.08 * fk, h: 0.6, top: 1 }, { col: ec, a: 0.1 + 0.08 * p2, h: 0.4 }], rim: [{ col: ec, dx: 0.8, dy: 0.4, a: 0.4 + 0.25 * p2 }, { col: '#ffdcc8', dx: -0.6, dy: 0.8, a: 0.3 }],
        me: { amb: C.blend('#e8d2ce', '#cebec8', p2), sat: 1.0, lights: [{ col: '#ffe6ea', a: 0.08, h: 0.5, top: 1 }], rim: [{ col: ec, dx: 0.9, dy: 0.3, a: 0.32 + 0.2 * p2 }] } });
      C.blob(As.foe[0], As.foe[1] + gap, 34 * As.fk, '#04081e', 0.4, 0, 0.26); C.blob(As.foe[0], As.foe[1] + gap, 15 * As.fk, ec, 0.2 * min(lys, 1.6), 1, 0.3);
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.36, len: 0.85, hq: 1 });
      if (C.cur.sps.me) C.monRefl(As.me[0], As.me[1] - 2, 1.6 * As.mk, { id: 'me', ft: As.ftm, a: 0.2, len: 0.42, hq: 1 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#04081e', sy: 0.2 });
      P.bloom = 0.26 + 0.08 * p2 + 0.12 * fk + 0.2 * cry; P.bloomT = 0.66; P.vig = 0.14 + 0.14 * p2; P.vigc = '#12060c'; P.grain = 0.025; P.grade = { tint: '#fff6f4', sat: 1.08, con: 1.03, lift: '#0c0508', exp: 1.03 };
      const tre = S3.tre || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.5 * tre; if (cry > 0.25) P.sh = (P.sh || 0) + 1.1 * cry; if (S3.ga >= 0.6 && wv > 0.3) P.sh = (P.sh || 0) + 1.3 * wv; } });
})();
