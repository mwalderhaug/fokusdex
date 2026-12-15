'use strict';
/* Fokusdex – Mesprit (481): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(481)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:481a'.
   VERITY CAVERN: en varm hule over mørkt, blått vann (Jazz' referanse: brunt berg, mørkt vann og Mesprit over det). Lyset i hula er Mesprits eget: rosa, og vannet
   kaster det opp på veggene som kaustikk formet som hjerter, som driver, dirrer og slår i takt med et rolig hjerte. Den svever over vannet med speilbildet sitt,
   og små lys flyter på flaten. Jazz 11.12: «søte små pokemons kan ha det mye mer lyst og koselig», så hula er varm og lys, ikke mørk.
   KAMPEN SYNES: et treff på Mesprit sender ringer ut og får hjertene til å blaffe; et treff på din Pokémon gir en ring; stedets hendelse (Raging Tide) er en bølge
   som reiser seg fra vannet og slår over din Pokémon; og i raseriet (fase 2) SKIFTER FARGENE MED FØLELSENE: hele hula går fra sorg (blått, langsomt) til glede
   (rosa) til sinne (rødt, raskt) og rundt igjen, hjertene blir større og slår fortere, og vannet slår ringer i takt med pulsen.
   Origo er punktet Mesprit svever over (vannet ligger 0,18 under), 1 enhet ≈ 0,3 m, og kameraet ser mot −z.
   Verktøykassa c3/fx.js (F): korn (lysfnuggene), teppe (disen over vannet), glod (skjæret bak den), ring og vann (bølgen).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state). */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 481, HOME = [0, 0, 0], WY = -0.18, CAM = { fv: 34, cp: [-1.95, 2.3, 9.1], tg: [-1.8, 0.1, 0] };
  const MS = [0, 0.75, 0.1];                                                    /* Mesprits eget lys */
  const HOLM = [[-5.0, 0.8, 1.6], [-2.9, -5.0, 1.3], [3.6, -3.9, 1.5], [-7.4, -3.2, 1.7]];   /* berg som stikker opp av vannet: x, z, radius */
  const LYS = [[-3.4, 1.9], [-1.1, -3.6], [2.4, -1.7], [-5.6, -1.9], [1.3, 2.6], [-2.2, 3.4], [3.3, 0.9]];   /* de små lysene som flyter på vannet: x, z */
  /* følelsene i fase 2: sorg, glede, sinne. Farge, og hvor fort hjertet slår (sekunder per slag). */
  const EMO = [[[0.36, 0.62, 1.25], 1.7], [[1.3, 0.5, 0.86], 1.05], [[1.4, 0.26, 0.2], 0.62]], ET = 3.6;

  /* ---------- Berget ---------- Varmt, lagdelt berg, våtere og mørkere nær vannet. Lyset er Mesprits (uLy, uLyC), og vannet kaster det opp som KAUSTIKK FORMET SOM
     HJERTER (uKa: tiden hjertene driver med, størrelsen, styrken, slaget 0–1 · uKaC: fargen): et rutenett av hjerter over veggen, hvert med sin plass og sin takt,
     tegnet som lyse omriss med et svakt skjær inni, slik lys fra vann ser ut. */
  const FS_BERG = `varying vec3 vW, vN; uniform vec4 uLy[2], uKa; uniform vec3 uLyC[2], uBa, uBb, uKaC; uniform float uVy;
${CO}
float hgt(vec3 p){ return fbm(p.xz * 1.1 + p.y * .9) * .62 + vn3(p * 2.9 + 4.) * .38; }
float sdH(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float hjerter(vec2 q){ float s = 0.; for (int k = 0; k < 2; k++) { vec2 g = q * (k == 0 ? 1. : .58) + float(k) * 7.3, c = floor(g), f = fract(g) - .5; float id = h21(c + 3.1), on = step(.46, id);
    vec2 o = (h22(c + 1.7) - .5) * .42 + vec2(sin(uKa.x * (.7 + id) + id * 40.), cos(uKa.x * (.5 + id) + id * 23.)) * .06; float sz = (.2 + .16 * id) * uKa.y * (1. + .16 * uKa.w * (.5 + .5 * sin(id * 31.)));
    float d = sdH((f - o) / sz + vec2(0., .55)) * sz; s += on * (smoothstep(.035, 0., abs(d)) * .9 + smoothstep(0., -.12, d) * .22) * (.55 + .45 * sin(uKa.x * 1.3 + id * 17.)) * (k == 0 ? 1. : .7); } return s; }
void main(){ vec3 V = normalize(cameraPosition - vW), Nf = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(Nf, V) < 0.) Nf = -Nf; vec3 Ns = normalize(vN); if (dot(Ns, V) < 0.) Ns = -Ns; vec3 N = normalize(mix(Nf, Ns, .45));
  float h0 = hgt(vW); vec3 gd = vec3(hgt(vW + vec3(.07, 0., 0.)) - h0, hgt(vW + vec3(0., .07, 0.)) - h0, hgt(vW + vec3(0., 0., .07)) - h0) / .07; N = normalize(N - (gd - N * dot(N, gd)) * .4);
  float st = fbm(vec2(vW.y * 1.9 + fbm(vW.xz * .3) * 2.6, dot(vW.xz, vec2(.31, .17)))), gr = vn3(vW * 4.5), wet = 1. - smoothstep(0., 1.1, vW.y - uVy);
  vec3 base = mix(uBa, uBb, smoothstep(.3, .7, st)) * (.62 + .5 * gr + .36 * h0) * (1. - .45 * wet), col = base * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .5);
  for (int i = 0; i < 2; i++) { vec3 d = uLy[i].xyz - vW; float at = 1. / (1. + dot(d, d) / (uLy[i].w * uLy[i].w)); d = normalize(d); col += base * uLyC[i] * at * (max(dot(N, d), 0.) * .9 + .1) + uLyC[i] * pow(max(dot(reflect(-V, N), d), 0.), 16.) * at * (.03 + .2 * wet); }
  /* kaustikken: sterkest lavt på veggen, nær vannet, og svakere oppover */
  vec2 q = vec2(atan(vW.x + 1.2, vW.z + .3) * 6.5, vW.y * .78 - uKa.x * .05); float kh = (1. - smoothstep(.5, 6.5, vW.y - uVy)) * smoothstep(-.1, .5, vW.y - uVy);
  col += uKaC * hjerter(q) * kh * uKa.z * (.55 + .7 * base.r / max(uBb.r, .05));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Vannet ---------- Mørkt og stille: speilbildet av hula (tMir), ringene (uRing: x, z, radius, styrke), lyset under Mesprit (uMs: x, z, styrke) og de små
     lysene som flyter (uFl: x, z, styrke). uEm = følelsens farge (rosa i ro). */
  const FS_VANN = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[8], uMs, uFl[7]; uniform vec3 uVa, uVb, uEm;
${CO}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); vec2 g = vec2(0.); float rg = 0.;
  for (int i = 0; i < 8; i++) { vec4 r = uRing[i]; if (r.w > 0.) { vec2 d = w - r.xy; float l = length(d), x = (l - r.z) / (.09 + r.z * .05), e = exp(-x * x) * r.w; g += d / max(l, 1e-3) * e * sin(x * 2.6); rg += e; } }
  vec3 N = normalize(vec3(g.x * .55 + (fbm(w * .7 + uTime * .06) - .5) * .035, 1., g.y * .55 + (fbm(w * .7 + 7. - uTime * .05) - .5) * .035)); float fr = .2 + .8 * pow(1. - max(dot(N, V), 0.), 2.2);
  vec3 col = mix(uVa, uVb, smoothstep(.25, .8, fbm(w * .22 + 1.7))) * (uShC * 1.5 + .06);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.5, .8)); col = mix(col, mix(uVa * .3, m.rgb, m.a), fr * .6);
  vec2 tc = normalize(cameraPosition.xz - uMs.xy), rel = w - uMs.xy; float al = dot(rel, tc), ac = dot(rel, vec2(-tc.y, tc.x)), rl = length(rel);
  float path = exp(-ac * ac / (.12 + .06 * max(al, 0.))) * smoothstep(-.4, .5, al) * exp(-max(al, 0.) * .3), gli = step(.9, h21(floor(vec2(ac * 26., al * 11.)) + floor(uTime * 2.4) * .61));
  col += uEm * uMs.z * (path * (.12 + .6 * gli) + exp(-rl * rl / 2.6) * .1);
  for (int i = 0; i < 7; i++) { vec2 d = w - uFl[i].xy; float l2 = dot(d, d); col += uEm * uFl[i].z * (exp(-l2 / .05) * .9 + exp(-l2 / .7) * .12); }      /* de små lysene på flaten */
  col += mix(vec3(.9, .92, 1.), uEm, .6) * rg * .22;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  const n3 = (x, y, z, s) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), q = (a, b, c) => rnd(a + b * 57 + c * 113, s);
    return mix(mix(mix(q(i, j, k), q(i + 1, j, k), u), mix(q(i, j + 1, k), q(i + 1, j + 1, k), u), v), mix(mix(q(i, j, k + 1), q(i + 1, j, k + 1), u), mix(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), u), v), w); };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const addM = (g, m, mir) => { const q = g.isMesh ? g : new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg */
    const LU = S.LU = { uLy: uv([[MS[0], MS[1], MS[2], 4.6], [-4.6, 1.2, 1.4, 3.6]].map(q => V4(...q))), uLyC: uv([0, 1].map(() => V3(0, 0, 0))), uBa: uv(K.u3('#4c3128')), uBb: uv(K.u3('#b47e64')), uKa: uv(V4(0, 1, 1, 0)), uKaC: uv(V3(1.3, 0.5, 0.86)), uVy: uv(WY) };
    const berg = K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.DoubleSide });
    /* hula: en hvelving av berg rundt vannet (bare innsiden tegnes), holmer av berg, og en hylle langs bredden bak */
    { const g = new T.SphereGeometry(1, 44, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - 0.2 * n3(x * 2.3 + 5, y * 2.3, z * 2.3, 13) - 0.1 * n3(x * 5.1, y * 5.1 + 3, z * 5.1, 17) - 0.14 * max(0, y) * n3(x * 3.3, 1, z * 3.3, 19); p.setXYZ(i, x * k * 12.5 - 1.2, y * k * 6.3 - 0.5, z * k * 11 - 0.3); }
      g.computeVertexNormals(); addM(g, K.shader(VSD, FS_BERG, Object.assign({}, LU), { side: T.BackSide }), 1); }
    HOLM.forEach((h, i) => { const r = K.boulder(h[2], 121 + i * 7, { d: 3, j: 0.22, sy: 0.55, flat: 1, mat: berg }); r.position.set(h[0], WY - 0.1, h[1]); addM(r, null, 1); });
    { const r = K.boulder(3.2, 177, { d: 3, j: 0.22, sy: 0.3, sx: 2.2, flat: 1, mat: berg }); r.position.set(-1.5, WY - 0.15, -9.3); addM(r, null, 1); }
    /* vannet */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 300);
    const VU = S.VU = { tMir: uv(S.mir.texture), uRing: uv(Array.from({ length: 8 }, () => V4(0, 0, 0, 0))), uMs: uv(V4(HOME[0], HOME[2], 1, 0)), uFl: uv(LYS.map(q => V4(q[0], q[1], 1, 0))), uVa: uv(K.u3('#081638')), uVb: uv(K.u3('#1c3c86')), uEm: uv(V3(1.3, 0.5, 0.86)) };
    addM(new T.PlaneGeometry(60, 60).rotateX(-PI / 2).translate(-1, WY, 0), K.shader(VSD, FS_VANN, VU));
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, 2 * WY - p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], 2 * WY - tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* lysfnuggene som stiger fra vannet, de små lysene på flaten (et skjær over hvert), disen, og skjæret bak Mesprit */
    S.fnugg = F.korn('stov', { n: 70, seed: 5, kilde: { p: [HOME[0] - 0.8, 0.9, HOME[2] + 0.2], r: [4.2, 1.1, 3], form: 'boks' }, liv: [5, 9], str: [0.018, 0.045], fart: { dir: [0, 1, 0], v: [0.04, 0.16], spre: 1.2 }, drag: 0.5, turb: [0.35, 0.5, 0.25, 0.5], farger: ['#fff0f6', '#ff9ac4', '#d9508a', '#3a1024'], glo: 1.2, kjol: 0.7, dekk: 0.2, a: 0.9 });
    S.blus = LYS.map((q, i) => F.glod({ form: 'fasett', p: [q[0], WY + 0.1, q[1]], r: 0.3, farge: '#ff9ac4', n: 5, a: 1, seed: 3 + i }));
    S.teppe = F.teppe({ y: WY, hoyde: 0.55, farge: '#f2c8d6', skygge: '#5a3a56', a: 0.08, vind: [0.16, 0.05], frekv: 0.1, hull: 0.45, topp: 0.3, langt: 22 });
    S.skjaer = F.glod({ form: 'fasett', p: [MS[0], MS[1], MS[2] - 0.4], r: 1.9, farge: '#ff9ac4', n: 6, a: 1, seed: 7 });
    /* bølgen (stedets hendelse) og plasket der den slår ned */
    const an = Math.atan2(5.04, -2.36);
    S.boelge = F.ring('vann', { p: [HOME[0], WY, HOME[2] + 0.3], R: 9, tf: 0.62, hoyde: 1.5, bue: [an - 0.7, an + 0.7], seed: 11, n: 14, nr: 80, liv: [3.5, 5.5] });
    S.plask = F.vann.plask({ p: [-2.2, WY, 4.4], R: 0.8, hoyde: 1.5, soyle: 2.2, g: 10, seed: 13, skum: '#fff0f6', kropp: '#7f8ad8' });
    return S; };

  /* ---------- Stedet for hvert bilde ---------- I fase 2 går følelsene i ring (ET sekunder hver, myk overgang): fargen og hjertets takt følger dem. */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), VU = S.VU, LU = S.LU; F.bilde(t);
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.4) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.5) / 1.8), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.8) : 0, wv = ga >= 0.6 ? Math.exp(-(ga - 0.6) / 1.2) : ga >= 0 ? 0.3 * ga / 0.6 : 0;
    /* følelsen nå: i ro rosa og et rolig hjerte; i fase 2 sorg → glede → sinne, fra brølet (som starter i sinne) */
    let em = EMO[1][0].slice(), bt = 1.25;
    if (ra >= 0.5) { const q = (ra - 0.5) / ET + 2.999, i0 = floor(q) % 3, i1 = (i0 + 1) % 3, k = sm5((q - floor(q) - 0.68) / 0.32); em = [0, 1, 2].map(j => mix(mix(EMO[1][0][j], EMO[i0][0][j], p2), EMO[i1][0][j], k * p2)); bt = mix(1.25, mix(EMO[i0][1], EMO[i1][1], k), p2); }
    /* hjertet: to slag (lub-dub) per takt. Fasen regnes fra en jevn klokke, så takten kan skifte uten hopp i styrken. */
    const ph = (t / bt) % 1, slag = Math.exp(-ph * 9) + 0.6 * Math.exp(-max(ph - 0.28, 0) * 11) * (ph > 0.28 ? 1 : 0), pu = 0.5 + 0.5 * sin(TAU * t / 6.4);
    const lys = 1 + 0.1 * slag + 0.12 * pu + 0.5 * p2 + 0.7 * fk + 0.9 * cry;
    /* lyset: varmt berg og Mesprits farge. Hula er lys og koselig i ro; i fase 2 farger følelsen alt. */
    U.uKey.value.set(-0.3, 0.85, 0.4).normalize(); U.uKeyC.value.setRGB(mix(0.86, 0.5 * em[0] + 0.2, p2), mix(0.68, 0.5 * em[1] + 0.2, p2), mix(0.6, 0.5 * em[2] + 0.2, p2)); U.uShC.value.setRGB(mix(0.5, 0.16 + 0.14 * em[0], p2), mix(0.4, 0.14 + 0.12 * em[1], p2), mix(0.42, 0.16 + 0.14 * em[2], p2));
    U.uRim.value.set(-0.4, 0.4, -1).normalize(); U.uRimC.value.setRGB(em[0], em[1], em[2]); U.uRimK.value = 0.8; U.uFogC.value.setRGB(mix(0.3, 0.1 + 0.06 * em[0], p2), mix(0.2, 0.06 + 0.05 * em[1], p2), mix(0.2, 0.09 + 0.05 * em[2], p2)); U.uFog.value.set(70, 150, 0.8);
    LU.uLyC.value[0].set(em[0], em[1], em[2]).multiplyScalar((0.45 + 0.45 * p2) * lys); LU.uLyC.value[1].set(em[0], em[1], em[2]).multiplyScalar((0.2 + 0.2 * p2) * lys);
    LU.uKa.value.set(t * (1 + 0.8 * p2 * (1.25 / bt)), 1 + 0.35 * p2, (0.42 + 0.14 * pu + 0.3 * slag) * (1 + 1.1 * p2) + 0.9 * fk + 0.6 * cry, slag); LU.uKaC.value.set(em[0], em[1], em[2]);
    VU.uEm.value.set(em[0], em[1], em[2]); VU.uMs.value.z = lys;
    /* ringene: 0–1 hjerteslagene under Mesprit, 2 treffet på den, 3 treffet på din Pokémon, 4 bølgen, 5–6 lysene som dupper, 7 skjelvet før raseriet */
    const R = VU.uRing.value; { const a = ph * bt, b = (ph - 0.28) * bt; R[0].set(HOME[0], HOME[2], 0.1 + a * 1.5, (0.5 + 0.5 * p2) * (1 - ph)); if (b > 0) R[1].set(HOME[0], HOME[2], 0.1 + b * 1.5, (0.3 + 0.4 * p2) * (1 - ph)); else R[1].w = 0; }
    if (fh < 2.2) R[2].set(HOME[0], HOME[2], 0.15 + fh * 2.6, 1.3 * (1 - fh / 2.2)); else R[2].w = 0;
    const h = o.hit; if (h && h[2] < 1.8) R[3].set(h[0], h[1], 0.2 + h[2] * 2.6, 1.2 * (1 - h[2] / 1.8)); else R[3].w = 0;
    if (ga >= 0 && ga < 2.4) R[4].set(HOME[0], HOME[2] + 0.3, 0.3 + 9 * (1 - Math.exp(-ga / 0.62)), 1.6 * (1 - ga / 2.4)); else R[4].w = 0;
    for (let j = 0; j < 2; j++) { const TD = 5.1 + j * 1.3, q = t / TD + j * 0.4, k = floor(q), a = (q - k) * TD, L = LYS[(k * 3 + j * 2) % LYS.length]; if (a < 2.6) R[5 + j].set(L[0], L[1], 0.05 + a * 0.6, 0.5 * (1 - a / 2.6)); else R[5 + j].w = 0; }
    if (tre > 0) R[7].set(HOME[0], HOME[2], 0.2 + ((t * 3.3) % 1) * 0.9, 0.8 * tre); else R[7].w = 0;
    /* de små lysene: de puster hver for seg, og slår med hjertet */
    LYS.forEach((q, i) => { const k = (0.55 + 0.35 * sin(t * (0.5 + 0.13 * i) + i * 2.1)) * (1 + 0.5 * slag * p2) + 0.6 * fk; VU.uFl.value[i].z = k; S.blus[i].k(0.5 * k); S.blus[i].u.uC.value.set(em[0], em[1], em[2]); });
    S.skjaer.k(0.03 + 0.03 * slag + 0.06 * p2 + 0.14 * fk + 0.25 * cry); S.skjaer.u.uC.value.set(em[0], em[1], em[2]); S.teppe.u.uA.value = 0.08 + 0.1 * wv;
    S.boelge.t0(ga >= 0 ? t - ga : -1e5); S.plask.t0(ga >= 0.6 ? t - (ga - 0.6) : -1e5);
    F.lys(0, MS, [em[0] * 0.8, em[1] * 0.8, em[2] * 0.8], 3.6, 0.9 * lys); F.lys(1, [-4.6, 1.2, 1.4], [em[0] * 0.8, em[1] * 0.8, em[2] * 0.8], 3.2, 0.4 * lys);
    S.p2 = p2; S.lys = lys; S.fk = fk; S.cry = cry; S.tre = tre; S.wv = wv; S.ga = ga; S.em = em; S.slag = slag; };

  /* ---------- Reserven i 2D ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 140, use: [], pose: { cz: 1.075, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, '#24140f'); gr.addColorStop(1, '#6a3f36'); g.fillStyle = gr; g.fillRect(0, 0, 512, 140);
      const gf = g.createLinearGradient(0, 140, 0, 384); gf.addColorStop(0, '#16306e'); gf.addColorStop(1, '#06102e'); g.fillStyle = gf; g.fillRect(0, 140, 512, 244);
      C.blob(377, 150, 110, '#ff9ac4', 0.26, 1); C.blob(120, 120, 90, '#ff9ac4', 0.14, 1); C.blob(377, 214, 70, '#ff9ac4', 0.18, 1, 0.25); },
    ev: { enter: { len: 0.6, cues: [] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  const hx = c => '#' + c.map(v => Math.round(255 * c01(v)).toString(16).padStart(2, '0')).join('');
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffb0d0', glow: '#ff9ac4', fog: '#1c1018', glowH: 2, ink: '#1a0c14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.011, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: det varme lyset på de to, følelsens farge i fase 2, speilbildet og skyggen i vannet under den */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, lys = S3.lys || 1, fk = S3.fk || 0, cry = S3.cry || 0, wv = S3.wv || 0, em = S3.em || [1.3, 0.5, 0.86], ec = hx([em[0] * 0.75, em[1] * 0.75 + 0.1, em[2] * 0.75 + 0.1]), gap = 12 * As.fk / 0.84;
      C.lightSet({ amb: C.blend('#eed8d4', C.blend('#b8a8b0', ec, 0.35), p2), sat: 1.03, lift: '#22121c',
        lights: [{ col: '#ffe0e8', a: 0.1 + 0.08 * fk, h: 0.6, top: 1 }, { col: ec, a: 0.1 + 0.16 * p2, h: 0.45 }], rim: [{ col: ec, dx: 0.8, dy: 0.4, a: 0.35 + 0.3 * p2 }, { col: '#ffd8c0', dx: -0.6, dy: 0.8, a: 0.3 * (1 - p2) }],
        me: { amb: C.blend('#e2ccc8', C.blend('#a898a2', ec, 0.3), p2), sat: 1.0, lights: [{ col: ec, a: 0.08 + 0.1 * p2, h: 0.5, top: 1 }], rim: [{ col: ec, dx: 0.9, dy: 0.3, a: 0.3 + 0.25 * p2 }] } });
      C.blob(As.foe[0], As.foe[1] + gap, 34 * As.fk, '#04081e', 0.4, 0, 0.26); C.blob(As.foe[0], As.foe[1] + gap, 15 * As.fk, ec, 0.2 * min(lys, 1.6), 1, 0.3);
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 2 * gap, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.36, len: 0.85, hq: 1 });
      if (C.cur.sps.me) C.monRefl(As.me[0], As.me[1] - 2, 1.6 * As.mk, { id: 'me', ft: As.ftm, a: 0.2, len: 0.42, hq: 1 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#04081e', sy: 0.2 });
      P.bloom = 0.3 + 0.08 * p2 + 0.12 * fk + 0.22 * cry; P.bloomT = 0.62; P.vig = 0.16 + 0.16 * p2; P.vigc = '#12060c'; P.grain = 0.025; P.grade = { tint: '#fff4f2', sat: 1.08 + 0.08 * p2, con: 1.03, lift: '#0c0508', exp: 1.03 };
      const tre = S3.tre || 0; if (tre > 0) P.sh = (P.sh || 0) + 0.5 * tre; if (cry > 0.25) P.sh = (P.sh || 0) + 1.1 * cry; if (S3.ga >= 0.6 && wv > 0.3) P.sh = (P.sh || 0) + 1.3 * wv; } });
})();
