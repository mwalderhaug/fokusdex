'use strict';
/* Fokusdex – Registeel (379): kamparenaen i 3D (arenaløftet, bolk A; bygget av Fable 15.12 etter work/raids3d/arena_fable_A.md og work/FABLE.md). Hentes av G3C.load(379)
   gjennom kroken arn1 (G3C.ARN_A i raid3c.js). Introen er sprite-filmen som før; her er bare stedet kampen står i: 'c3:379a'.
   ANCIENT TOMB: en gang av blankt, mørkt stål som går rett innover bak ham (Jazz' referanse: «blank som krom i en korridor av stål med et gulv som speiler»).
   Platene er naglet sammen og har eldgamle mønstre etset inn, og langs veggene går et bånd med punktskrift (ekte punktskrift, egne setninger). Kaldt lys faller
   gjennom en rist i taket rett over ham, så strålen står i striper i støvet, og lenger inne i gangen faller svakere lys mellom rammene. Gulvet speiler alt.
   Det eneste varme er det røde: prikkene i ansiktet hans, og en puls som nå og da løper gjennom mønstrene.
   STEDET LEVER: støvet daler i strålen, pulsen løper i veggen, og det spruter gnister fra en skjøt til venstre med jevne mellomrom.
   KAMPEN SYNES: et treff på ham slår gnister av ham og får mønstrene til å blaffe; et treff på din Pokémon sender en ring over stålgulvet; stedets hendelse
   (Ancient Chamber) er plater og bolter som raser fra taket over din Pokémon; og i raseriet (fase 2) dirrer veggene, mønstrene tennes rødt innover gangen, lysbuer
   knitrer mellom naglene, og det regner gnister.
   1 enhet ≈ 0,56 m: Registeel (1,9 m) er 3,4 enheter høy. Origo er punktet han står på, og gangen går mot −z.
   Verktøykassa c3/fx.js (F): sjakt (lyset gjennom rista), korn (støv og gnister), lyn (lysbuene) og brudd (raset).
   Alt er en ren funksjon av tiden og hendelsene fra kampen (G3C.state). */
(() => {
  if (typeof G3D === 'undefined' || typeof G3C === 'undefined' || typeof CINE === 'undefined' || !G3D.K || !G3C.arena) return;
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, rnd } = K, CO = K.GLSL.COMMON, VSD = K.GLSL.VS;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const ID = 379, HOME = [0, 0, 0], CAM = { fv: 34, cp: [-3.6, 3.9, 17.1], tg: [-3.4, 0.2, 0] };
  const SJ = [0.1, 0, 0.4], RIST = [0.7, 9.1, 0.8];                               /* lyset: der det lander, og rista i taket det kommer gjennom */
  const VX = [-5.4, 5.8], TAK = 9.2, RAMME = [1, -4, -9, -14, -19, -24, -29, -34]; /* gangens vegger (x), taket, og rammene innover (z) */
  const BUE = [[[-4.95, 5.4, 0.6], [-4.95, 2.2, -0.9]], [[-4.95, 6.2, -4.2], [-4.95, 3.1, -5.6]], [[5.35, 5.2, -3.8], [5.35, 2.4, -5.2]]];   /* lysbuene i fase 2: mellom nagler på rammene */

  /* ---------- Punktskriften ---------- (som i c3/378.js) */
  const BRL = { a: 1, b: 3, c: 9, d: 25, e: 17, f: 11, g: 27, h: 19, i: 10, j: 26, k: 5, l: 7, m: 13, n: 29, o: 21, p: 15, q: 31, r: 23, s: 14, t: 30, u: 37, v: 39, w: 58, x: 45, y: 61, z: 53 };
  const TXT = ['what was forged here was not meant to be found again ', 'seven dots for the sleepless one  it hums in the dark ', 'neither fire nor a thousand years could mark its skin ', 'we feared it  we sealed it away  we wrote its name '];
  const brlTex = T => { const N = 64, D = new Uint8Array(N * 4 * 4); for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) { const ch = TXT[r][i % TXT[r].length]; D[(r * N + i) * 4] = BRL[ch] || 0; D[(r * N + i) * 4 + 3] = 255; }
    const t = new T.DataTexture(D, N, 4, T.RGBAFormat); t.magFilter = t.minFilter = T.NearestFilter; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };
  const BRLG = `uniform sampler2D tBr; uniform vec4 uGl;
vec2 brl(vec2 q, float rad, vec2 sz, float r, float aa){ float ci = floor(q.x); vec2 a = vec2(q.x - ci, 1. - q.y);
  float pat = floor(texture2D(tBr, vec2((mod(ci, 64.) + .5) / 64., (rad + .5) / 4.)).r * 255. + .5), cx = step(.5, a.x), ry = clamp(floor(a.y * 3.), 0., 2.);
  float on = mod(floor(pat / exp2(cx * 3. + ry)), 2.); vec2 c = vec2(.27 + .46 * cx, (ry + .5) / 3.), d = (a - c) * sz;
  return vec2(on * (1. - smoothstep(r - aa, r + aa, length(d))), ci); }
/* hvor mye mønstrene lyser i dybden z: jevnt (uGl.x), pulsen som løper innover (uGl.y), og tenningen i fase 2 (uGl.z = hvor langt innover og utover fra ham den har nådd) */
float gloZ(float z, float sd){ float pu = exp(-pow((fract(-z * .045 - uGl.w * .16 + sd * .3) - .5) * 13., 2.)), ign = smoothstep(0., 2.5, uGl.z - abs(z));
  return uGl.x + uGl.y * pu + ign * (.82 + .18 * sin(uGl.w * 2.6 + z * .9 + sd * 5.)); }
`;
  const SJG = `uniform vec4 uSj; uniform vec3 uSjC, uBrC, uStA, uStB, uHl;
vec4 sjL(vec3 w){ vec2 dv = uSj.xy - w.xz; float dd = length(dv); return vec4(normalize(vec3(dv.x, 2.6 + .3 * dd, dv.y)), uSj.w / (1. + dd * dd / (uSj.z * uSj.z))); }
/* de svakere lysene lenger inne i gangen: ett mellom hver ramme */
float gangL(vec3 w){ float q = fract((w.z + 1.5) / 5.) - .5; return exp(-q * q * 20.) * smoothstep(-2., -7., w.z) * exp(w.z * .022) * 1.5; }
`;

  /* ---------- Stålet: vegger, tak, rammer ---------- Naglede plater (uMu: modus, platens bredde og høyde): 0 = en vegg langs gangen (bortover = z), 1 = endeveggen
     (bortover = x), 2 = taket (x, z), 3 = rammene (bokser: velges etter flaten). Børstet stål med mørke skjøter, nagler langs kantene, mønstre etset inn i annenhver
     plate, og et bånd med punktskrift (uBa: bunn, cellebredde, cellehøyde, rader · uBb: start, antall celler, tekstrad, styrke). */
  const FS_STAL = `varying vec3 vW, vN; uniform vec4 uMu, uBa, uBb;
${CO}
${BRLG}
${SJG}
float etch(vec2 p, float aa){ vec2 c = floor(p), f = fract(p) - .5; float h = step(.5, h21(c + 11.)), d = mix(abs(f.y), abs(f.x), h); return max(1. - smoothstep(.07, .07 + aa, d), 1. - smoothstep(.17, .17 + aa, max(abs(f.x), abs(f.y)))) * step(.22, h21(c + 3.)); }
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; vec3 an = abs(N); float u, v;
  if (uMu.x < .5) { u = vW.z; v = vW.y; } else if (uMu.x < 1.5) { u = vW.x; v = vW.y; } else if (uMu.x < 2.5) { u = vW.x; v = vW.z; } else { if (an.x > an.z && an.x > an.y) { u = vW.z; v = vW.y; } else if (an.z > an.y) { u = vW.x; v = vW.y; } else { u = vW.x; v = vW.z; } }
  float row = floor(v / uMu.z), bx = (u + mod(row, 2.) * .5 * uMu.y) / uMu.y, bi = floor(bx); vec2 bl = vec2(fract(bx), fract(v / uMu.z)), pw = bl * uMu.yz, cr = min(pw, uMu.yz - pw);
  float ed = min(cr.x, cr.y), jn = 1. - smoothstep(.012, .035, ed), bev = smoothstep(.035, .05, ed) * (1. - smoothstep(.05, .11, ed)), id = h21(vec2(bi, row) + 2.3), aa = max(length(dFdx(vW)), length(dFdy(vW)));
  float rv = min(length(vec2(mod(pw.x + .625, 1.25) - .625, cr.y - .17)), length(vec2(cr.x - .17, mod(pw.y + .46, .925) - .46))), nag = 1. - smoothstep(.05, .05 + aa * 1.5 + .01, rv), ring = smoothstep(.05, .07, rv) * (1. - smoothstep(.07, .11, rv));
  float br = fbm(vec2(u * .5 + id * 7., v * 14.)), sl = fbm(vec2(u, v) * .35 + id * 3.);
  vec3 st = mix(uStA, uStB, .25 + .45 * br + .3 * sl) * (.82 + .3 * id);
  /* de etsede mønstrene: i annenhver plate, innenfor en ramme, og de lyser */
  float inn = smoothstep(.3, .36, ed) * step(.42, id) * step(uMu.x, 1.5), et = etch(vec2(u, v) * 3.1, aa * 3.1 + .01) * inn, fram = (1. - smoothstep(0., aa + .012, abs(ed - .3))) * step(.42, id) * step(uMu.x, 1.5);
  float glo = max(et, fram * .8) * gloZ(vW.z, id);
  st *= 1. - .5 * max(et, fram);
  if (uBa.w > .5) { float yy = (v - uBa.x) / uBa.z, uu = (u - uBb.x) / uBa.y; if (yy > 0. && yy < uBa.w) { vec2 q = vec2(uu, fract(yy)); float rd = .16 * uBa.y; vec2 m = brl(q, uBb.z, uBa.yz, rd, aa * .9 + .004);
      st = mix(st, uStA * .7, .75); float kant = 1. - smoothstep(0., .03, min(yy, uBa.w - yy) * uBa.z); st *= 1. - .6 * kant; st *= 1. - .7 * m.x; glo = max(glo * .0, m.x * gloZ(vW.z, m.y * .13) * uBb.w); jn *= .2; nag = 0.; ring = 0.; bev *= .2; } }
  st *= (1. - .75 * jn) * (1. - .45 * ring); st += uHl * (bev * .05 + nag * .05);
  /* lyset: skyggen, strålen gjennom rista, lysene innover gangen, og blanke glimt i det børstede stålet */
  vec4 L = sjL(vW); float gl = gangL(vW); vec3 H = normalize(L.xyz + V); float sp = pow(max(dot(N, H), 0.), 26.) * L.w + pow(max(1. - abs(dot(N, V)), 0.), 2.5) * .18 * (L.w + gl);
  vec3 col = st * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)) * .4 + uSjC * (max(dot(N, L.xyz), 0.) * .8 + .2) * L.w + uSjC * gl * .55);
  col += uSjC * sp * (.35 + .65 * br) * (1. - .6 * jn) + uHl * nag * (.14 * L.w + .1 * gl) + uBrC * glo * uMu.w;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Gulvet: blankt stål ---------- Speilbildet av gangen (tMir), plater med nagler, børstede striper, ringene fra treff (uRing) og lyset fra strålen. */
  const FS_GULV = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uRing[4];
${CO}
${SJG}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); vec2 sz = vec2(2.6, 2.6); vec2 b = w / sz, bi = floor(b), pw = fract(b) * sz, cr = min(pw, sz - pw);
  float ed = min(cr.x, cr.y), jn = 1. - smoothstep(.012, .04, ed), id = h21(bi + 5.), rv = min(length(vec2(mod(pw.x, .65) - .325, cr.y - .18)), length(vec2(cr.x - .18, mod(pw.y, .65) - .325))), nag = 1. - smoothstep(.05, .075, rv);
  float br = fbm(vec2(w.x * 9., w.y * .5 + id * 5.)), sl = fbm(w * .4 + id * 3.);
  vec3 N = normalize(vec3((br - .5) * .05 + (h21(bi + 1.7) - .5) * .02, 1., (h21(bi + 4.1) - .5) * .02)); float fr = .3 + .7 * pow(1. - max(dot(N, V), 0.), 2.);
  vec4 L = sjL(vW); vec3 st = mix(uStA, uStB, .3 + .4 * br + .3 * sl) * (.8 + .3 * id), col = st * (uShC + uSjC * L.w * .9 + uSjC * gangL(vW) * .4);
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.25, .4));
  col = mix(col, mix(vec3(.004, .006, .008), m.rgb, m.a), fr * (1. - .5 * jn) * (.82 + .18 * sl));
  col *= 1. - .7 * jn; col += uHl * nag * (.06 + .3 * L.w);
  float rg = 0.; for (int i = 0; i < 4; i++) { vec4 g = uRing[i]; if (g.w > 0.) rg = max(rg, g.w * (1. - smoothstep(0., .2 + g.z * .05, abs(length(w - g.xy) - g.z)))); } col += uHl * rg * .3;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  const merge = (T, list) => { let n = 0; const L = list.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const q of L) { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; };

  /* ---------- Stedet ---------- */
  const place = (K, T) => {
    const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), uv = K.uv, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const addM = (g, m, mir) => { const q = new T.Mesh(g, m); q.frustumCulled = false; if (mir) q.layers.enable(3); S.scene.add(q); return q; };   /* lag 3 = det som speiler seg i gulvet */
    const GU = S.GU = { tBr: uv(brlTex(T)), uGl: uv(V4(0.02, 0.5, 0, 0)), uSj: uv(V4(SJ[0], SJ[2], 5.0, 1)), uSjC: uv(K.u3('#cfe2f4')), uBrC: uv(K.u3('#ff3c2a')), uStA: uv(K.u3('#10161c')), uStB: uv(K.u3('#36424c')), uHl: uv(K.u3('#b4c8d8')) };
    const stal = (mu, ba, bb) => K.shader(VSD, FS_STAL, Object.assign({ uMu: uv(V4(mu[0], mu[1], mu[2], mu[3] == null ? 1 : mu[3])), uBa: uv(V4(...(ba || [0, 1, 1, 0]))), uBb: uv(V4(...(bb || [0, 0, 0, 0]))) }, GU), { side: T.DoubleSide });
    /* gangen: to vegger med skriftbånd, endeveggen langt inne, og taket */
    addM(new T.PlaneGeometry(70, TAK).rotateY(PI / 2).translate(VX[0], TAK / 2, -12), stal([0, 2.5, 1.85], [2.55, 0.52, 0.8, 1], [0, 64, 0, 1]), 1);
    addM(new T.PlaneGeometry(70, TAK).rotateY(-PI / 2).translate(VX[1], TAK / 2, -12), stal([0, 2.5, 1.85, 0.4], [2.55, 0.52, 0.8, 1], [0, 64, 1, 1]), 1);
    addM(new T.PlaneGeometry(VX[1] - VX[0], TAK).translate((VX[0] + VX[1]) / 2, TAK / 2, -41), stal([1, 2.5, 1.85]), 1);
    addM(new T.PlaneGeometry(VX[1] - VX[0], 70).rotateX(PI / 2).translate((VX[0] + VX[1]) / 2, TAK, -12), stal([2, 2.5, 2.5]), 1);
    /* rammene: to stolper og en bjelke for hver femte enhet innover */
    { const L = []; for (const z of RAMME) { L.push(new T.BoxGeometry(0.95, TAK, 0.95).translate(VX[0] + 0.45, TAK / 2, z), new T.BoxGeometry(0.95, TAK, 0.95).translate(VX[1] - 0.45, TAK / 2, z), new T.BoxGeometry(VX[1] - VX[0], 0.9, 0.95).translate((VX[0] + VX[1]) / 2, TAK - 0.45, z)); }
      addM(merge(T, L), stal([3, 0.95, 1.3]), 1); }
    /* rista i taket over ham: stenger som kaster striper i strålen (de står over bildet, men synes i speilet og i lyset) */
    { const L = []; for (let i = -3; i <= 3; i++) L.push(new T.BoxGeometry(0.24, 0.3, 5).translate(SJ[0] + 0.45 + i * 0.74, 8.2, SJ[2] + 0.3)); addM(merge(T, L), stal([3, 0.6, 5]), 0); }
    /* gulvet */
    S.mir = K.rt(384, 288); S.mcam = new T.PerspectiveCamera(CAM.fv, 4 / 3, 0.3, 300);
    const FU = S.FU = { tMir: uv(S.mir.texture), uRing: uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))) };
    addM(new T.PlaneGeometry(90, 90).rotateX(-PI / 2).translate(0, 0, -10), K.shader(VSD, FS_GULV, Object.assign(FU, GU)));
    F.pre.push(cam => { const mc = S.mcam, p = cam.position, tg = S.tg || CAM.tg; mc.fov = cam.fov; mc.position.set(p.x, -p.y, p.z); mc.up.set(0, 1, 0); mc.lookAt(tg[0], -tg[1], tg[2]); mc.updateProjectionMatrix(); K.draw(S.mir, S.scene, mc, [3]); });
    /* lyset gjennom rista, støvet i det, gnistene (fra skjøten til venstre, fra ham når han blir truffet, og regnet i fase 2), lysbuene, og raset */
    S.sjakt = F.sjakt({ fra: RIST, mot: SJ, r: 2.5, farge: '#cfe2f4', a: 2.4, pol: 0.42, bakke: 0, stov: 0.6 });
    S.stov = F.korn('stov', { n: 80, seed: 3, kilde: { p: [SJ[0] + 0.4, 3.6, SJ[2] + 0.6], r: [1.9, 3.6, 1.9], form: 'boks' }, liv: [6, 11], str: [0.018, 0.045], fart: { dir: [0, -1, 0], v: [0.04, 0.2], spre: 0.9 }, g: 0.04, drag: 0.6, farger: ['#ffffff', '#dce8f2', '#a4b8c8', '#566878'], a: 0.75, lys: 2.6 });
    const GN = { farger: ['#fff6e0', '#ffc86a', '#ff6a2a', '#5a1208'], g: 13, gulv: 0.02, sprett: 0.4, skli: 0.6 };
    S.skjot = F.korn('gnister', Object.assign({ n: 46, seed: 5, kilde: { p: [VX[0] + 0.12, 3.5, 2.4], r: 0.08 }, fart: { dir: [1, 0.25, 0.25], v: [2, 7], spre: 0.9, opp: 1 }, liv: [0.6, 1.6], str: [0.015, 0.045], t0: -1e5 }, GN));
    S.chips = F.korn('gnister', Object.assign({ n: 70, seed: 9, kilde: { p: [HOME[0], 1.8, HOME[2] + 0.5], r: 0.8 }, fart: { dir: [-0.3, 0.55, 0.78], v: [3, 10], spre: 1.2, opp: 2 }, liv: [0.6, 1.7], str: [0.015, 0.05], t0: -1e5 }, GN));
    S.regn = F.korn('gnister', Object.assign({ n: 150, seed: 11, loop: 1, liv: [0.9, 1.9], str: [0.012, 0.04], fart: { dir: [0, -1, 0], v: [0.5, 3], spre: 0.5 }, a: 0, vri: 0,
      init: (i, r) => { const s = i % 2 ? 1 : -1, z = 3 - 26 * r() * r(); return { p: [s > 0 ? VX[1] - 0.2 - 0.5 * r() : VX[0] + 0.2 + 0.5 * r(), 5.5 + 3.4 * r(), z], v: [-s * (0.4 + 1.8 * r()), -0.5 - 2 * r(), (r() - 0.5) * 1.2] }; } }, GN));
    S.bue = BUE.map((q, i) => F.lyn({ fra: q[0], til: q[1], seed: 31 + i * 7, buer: 5, grener: 2, ujevn: 0.13, bredde: 0.05, farge: '#9fd0ff', kjerne: '#ffffff' }));
    const stoff = { a: '#12181e', b: '#3a4650', f: '#8a9aa8', gloss: 0.8, is: 0 };
    S.stein = F.brudd({ form: [5.2, 0.5, 3.2], at: [-4.2, 6.6, 5.2], n: 16, seed: 19, treff: [-4.2, 6.6, 5.2], tett: 0.2, kraft: 1.0, opp: 0, spinn: 4, g: 12, gulv: -4, stoff, stov: 0, grus: 0, land: 0 });
    S.smellk = F.korn('gnister', Object.assign({ n: 130, seed: 23, kilde: { p: [-4.2, 0.2, 5.2], r: [1.6, 0.2, 1.2], form: 'boks' }, fart: { dir: [0, 1, 0], v: [3, 11], spre: 1.3, opp: 2 }, liv: [0.6, 1.8], str: [0.015, 0.05], t0: -1e5 }, GN));
    return S; };

  /* ---------- Stedet for hvert bilde ---------- Fase 2 regnes fra rT: brølet på 0,5, og så løper det røde innover og utover fra ham. */
  const state = (S, t, o, st) => { const F = S.fx, U = K.U(), GU = S.GU, FU = S.FU; F.bilde(t); if (S.kald) { for (const m of S.kald) m.visible = false; S.kald = null; }   /* oppvarmingen fra første bilde skjules igjen */
    const ra = st.rT < 98 ? st.rT : -1, ga = st.fT < 98 ? st.fT : -1, ea = st.eT < 98 ? st.eT : 99, fh = o.fh == null ? 99 : o.fh, fk = fh < 5 ? Math.exp(-fh * 2.6) : 0;
    const p2 = ra < 0 ? 0 : sm5((ra - 0.4) / 2.6), ign = ra < 0.5 ? 0 : 44 * (1 - Math.exp(-(ra - 0.5) / 1.9)), tre = ra >= 0 && ra < 0.5 ? ra / 0.5 : 0, cry = ra >= 0.5 ? Math.exp(-(ra - 0.5) / 0.7) : 0;
    const smell = ga >= 1.0 ? Math.exp(-(ga - 1.0) / 0.9) : 0, rum = ga >= 0 && ga < 1.0 ? ga : 0, dirr = p2 * (0.5 + 0.5 * sin(t * 37) * sin(t * 5.3));
    const sj = (1 + 0.03 * sin(t * 0.8) + 0.3 * fk + 0.4 * cry) * (1 - 0.25 * p2 * (0.5 + 0.5 * sin(t * 13) * sin(t * 2.9))) - 0.2 * smell;
    /* lyset: mørkt, kaldt og blankt. Fase 2 gjør lufta rød av mønstrene, men ikke lysere. */
    U.uKey.value.set(0.2, 0.9, 0.38).normalize(); U.uKeyC.value.setRGB(0.42, 0.48, 0.56); U.uShC.value.setRGB(0.23 + 0.05 * p2, 0.265, 0.32 - 0.02 * p2);
    U.uRim.value.set(0.2, 0.5, -1).normalize(); U.uRimC.value.setRGB(0.75, 0.86, 1); U.uRimK.value = 0.9; U.uFogC.value.setRGB(0.02 + 0.07 * p2, 0.026 + 0.004 * p2, 0.034); U.uFog.value.set(84 - 20 * p2, 170, 0.9);
    GU.uSj.value.w = sj; GU.uGl.value.set(0.015 + 0.12 * tre + 0.5 * fk, 0.4 * (1 - 0.6 * p2) + 0.7 * sm5(1 - ea / 3.5), ign, t);
    const R = FU.uRing.value, h = o.hit; if (h && h[2] < 1.6) R[0].set(h[0], h[1], 0.4 + h[2] * 4.6, 1 - h[2] / 1.6); else R[0].w = 0;
    if (ra >= 0.5 && ra < 3) R[1].set(HOME[0], HOME[2], (ra - 0.5) * 8, 1 - (ra - 0.5) / 2.5); else R[1].w = 0;
    if (ga >= 1.0 && ga < 2.6) R[2].set(-4.2, 5.2, (ga - 1.0) * 5.5, 1 - (ga - 1.0) / 1.6); else R[2].w = 0; if (fh < 1.4) R[3].set(HOME[0], HOME[2], 0.3 + fh * 5, 0.8 * (1 - fh / 1.4)); else R[3].w = 0;
    /* lufta */
    S.sjakt.k(sj); S.stov.u.uA.value = 0.75;
    { const TS = 4.3, k = floor((t + 1.1) / TS); S.skjot.t0(k * TS - 1.1); S.skj = Math.exp(-((t + 1.1) - k * TS) * 5); }      /* skjøten til venstre spruter gnister hvert fjerde sekund */
    S.chips.t0(fh < 5 ? t - fh : -1e5); S.regn.u.uA.value = p2; S.regn.o3.visible = p2 > 0.01;
    let bk = 0; S.bue.forEach((L, i) => { const b = L.knitre(t + i * 0.13, { takt: 0.34 + 0.05 * i, styrke: p2 > 0.3 ? p2 : 0 }); bk = max(bk, b); });
    if (ga >= 0 && ga < 2.2) { S.stein.o3.visible = true; S.stein.t0(t - ga + 0.02); } else { S.stein.o3.visible = false; S.stein.t0(1e9); } S.smellk.t0(ga >= 1.0 ? t - (ga - 1.0) : -1e5);
    F.lys(0, [SJ[0] + 0.3, 3.1, SJ[2] + 0.4], '#cfe2f4', 5.5, 1.1 * sj); F.lys(1, [VX[0] + 0.6, 3.5, 2.4], '#ffb060', 3, 1.2 * S.skj); F.lys(2, [HOME[0], 2.4, HOME[2] - 2], '#ff3c2a', 7, 0.7 * p2);
    if (!S.varm) { S.varm = 1; S.kald = []; S.scene.traverse(m => { if (m.isMesh && !m.visible) { m.visible = true; S.kald.push(m); } }); }   /* første bilde (før kampen vises): alt det skjulte tegnes én gang, så skyggeleggerne er bygget før raseriet trenger dem */
    S.p2 = p2; S.sj = sj; S.fk = fk; S.cry = cry; S.tre = tre; S.smell = smell; S.rum = rum; S.ga = ga; S.dirr = dirr; S.ign = c01(ign / 6); };

  /* ---------- Reserven i 2D ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(ID, { yh: 150, use: [], pose: { cz: 1.075, k: 1.1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#07090c'); gr.addColorStop(1, '#1c242c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150);
      const gf = g.createLinearGradient(0, 150, 0, 384); gf.addColorStop(0, '#26313a'); gf.addColorStop(1, '#0a0e12'); g.fillStyle = gf; g.fillRect(0, 150, 512, 234);
      C.blob(380, 70, 110, '#cfe2f4', 0.2, 1); C.blob(377, 202, 90, '#cfe2f4', 0.18, 1, 0.3); },
    ev: { enter: { len: 0.6, cues: [[0, 'thud']] }, field: { len: 1.9, cues: [[0, 'rumble'], [1.0, 'hit'], [1.0, 'sfx', 'Rock Slide']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });

  /* ---------- Arenaen ---------- */
  X.arena(ID, { home: HOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#c0dcff', glow: '#ff3c2a', fog: '#06080a', glowH: 2, ink: '#06080a' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: 0.02, tg: CAM.tg.slice() }),
    place: (K, T) => place(K, T),
    dress(S, K, T, fig, m) { S.me = [m.x, 0.5, m.z]; },
    state,
    /* etter 3D-bildet: det kalde lyset ovenfra på de to (i fase 2 også rødt fra veggene), speilbildene i stålgulvet og skyggene */
    scene(As, S3, sn, q) { const P = q.P, p2 = S3.p2 || 0, sj = S3.sj || 1, fk = S3.fk || 0, cry = S3.cry || 0, smell = S3.smell || 0, ign = S3.ign || 0;
      C.lightSet({ amb: C.blend('#9aa6b2', '#b09a9a', p2), sat: 0.94, lift: '#07090c',
        lights: [{ col: '#e6f0fa', a: 0.22 * sj, h: 0.62, top: 1 }, { col: '#ff5a44', a: 0.12 * ign, h: 0.5 }], rim: [{ col: '#e6f0fa', dx: -0.2, dy: 1, a: 0.55 * min(sj, 1.4) }, { col: '#ff5a44', dx: 0.9, dy: 0, a: 0.34 * ign }, { col: '#ff5a44', dx: -0.9, dy: 0, a: 0.2 * ign }],
        me: { amb: C.blend('#7e8894', '#927e80', p2), sat: 0.93, lights: [{ col: '#dce8f2', a: 0.1, h: 0.5, top: 1 }], rim: [{ col: '#dce8f2', dx: -0.8, dy: 0.6, a: 0.4 }, { col: '#ff5a44', dx: 0.9, dy: 0, a: 0.25 * ign }] } });
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 1, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.4, len: 0.82, hq: 1 }); C.contact(As.foe[0], As.foe[1] + 2, 62 * As.fk, { a: 0.55, col: '#020304', sy: 0.16 });
      if (C.cur.sps.me) C.monRefl(As.me[0], As.me[1] - 2, 1.6 * As.mk, { id: 'me', ft: As.ftm, a: 0.24, len: 0.42, hq: 1 }); C.contact(As.me[0], As.me[1] - 3, 62 * As.mk, { a: 0.55, col: '#020304', sy: 0.2 });
      P.bloom = 0.3 + 0.08 * p2 + 0.12 * fk + 0.2 * cry; P.bloomT = 0.6; P.vig = 0.42; P.vigc = '#020304'; P.grain = 0.03; P.grade = { tint: C.blend('#eef4fa', '#fff0ec', p2), sat: 1.04, con: 1.07, lift: '#030405', exp: 1 };
      const tre = S3.tre || 0, rum = S3.rum || 0; P.sh = (P.sh || 0) + 0.32 * (S3.dirr || 0); if (tre > 0) P.sh += 0.8 * tre; if (cry > 0.2) P.sh += 1.5 * cry; if (rum > 0) P.sh += 0.6 * rum; if (smell > 0.3) P.sh += 1.5 * smell; } });
})();
