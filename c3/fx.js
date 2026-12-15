'use strict';
/* Fokusdex – den felles verktøykassa for effekter i 3D (runde 0, Fable 11.12): G3C.fx. Hentes av G3C.load foran artens egen fil når arten står i G3C.DEPS med 'fx'
   (som c3/sp.js og c3/br.js). Ingen art står der i runde 0, så de 19 filmene er like bilde for bilde. Planen og funnene bak: work/raids3d/gjennomgang_10_12.md
   («Runde 0»), og oppskriften for en art: work/raids3d/verktoy/fx.md. Demoscenene ligger i det private repoet (work/g3d/www/fxdemo.js: filmene 'fx:<verktøy>' og 'fx:vis').

   REGLENE FOR ALT I KASSA
   · En ren funksjon av filmens tid, med fast frø: samme bilde hver gang, og riktig på filmens rutenett på 30 bilder/s. Ingenting husker forrige bilde.
   · Form, mørk kjerne og forløp (FABLE.md, prinsipp 8), blandet i lag (premultiplisert alfa) og ikke lagt sammen til hvitt. Fargene kommer fra arten.
   · Et tak på hvor mye gjennomsiktig flate som tegnes (få store flak i stedet for mange små), og en kvalitetsknapp (F.q: 1 = full, 0,6 = lettere).
   · Alt som blinker (lyn, stråler, smell), lyser bildet én gang og blir så stående som form.

   LAGENE. Motoren tegner omgivelsene (lag 0) og figuren (lag 1) hver for seg og setter dem sammen etter dybden, og før runde 0 kunne ingenting gjennomsiktig dekke
   figuren. Kassa tegner derfor det gjennomsiktige i LAGET OPPÅ (lag 2, raid3d.js «Laget oppå»): rett på lerretet etter sammensettingen, med dybden til omgivelsene og
   figuren lest i skyggeleggeren, så røyk og korn ligger riktig foran og bak figuren og tones mykt ut der de møter bakken. Tette ting (biter, krystaller) står i lag 0.

   BRUK (i artens fil):
     make(K, T) { const S = { scene, figs }, F = S.fx = G3C.fx.kit(T, S); S.glor = F.korn('glor', { kilde: { p: [0, 0, 0], r: 0.4 } }); S.royk = F.slor('royk', { … }); … }
     act(S, t)  { const F = S.fx; F.bilde(t); F.lys(0, [0, 1, 0], '#ff8a30', 6, 1.2); … }      (bilde(t) først i act: setter tiden og slukker lysene)
   Hvert verktøy gir et objekt med .u (uniformene), .sett({ … }) og .o3 (det som står i scenen; .o3.visible slår det av).
   Verktøyene (i den rekkefølgen de bygger på hverandre): korn · slor (og teppe) · ring · brudd · lyn · straale · vann · ild · lys · hold. Hvert står forklart der det er laget.
   Lagt til 15.12 (Opus, «Før Fable 2.0»): 11. skalaen, føttene, stegene og hoppet (FX.skala, FX.fot, FX.gang, FX.hopp), for kroppen som hold, og 12. havet (F.hav med ringer og
   dønningen som brekker, FX.sprang for en kropp som bryter flaten), med farten fra fysikken. Senere samme natt (til Manaphy v3): hvalbruddet som et legeme som vrir seg, ikke
   en pil (FX.sprang slag 'hval'), hvitt vann med form (FX.GLSL.SKUM) og brekket som eldes bak fronten (dyning: treff, oppsprut, alder). */
(() => {
  if (typeof G3C === 'undefined' || typeof G3D === 'undefined' || !G3D.K || G3C.fx) return;
  const X = G3C, K = G3D.K, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hex } = K, CO = K.GLSL.COMMON, uv = K.uv;
  const FX = X.fx = { Q: 1 };
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, v3len = a => Math.hypot(a[0], a[1], a[2]), v3n = a => { const l = v3len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* Tilfeldige tall med fast frø (mulberry32): rng(frø) → r() i [0, 1). Alt i kassa trekker herfra, aldri Math.random. */
  const rng = FX.rng = seed => { let a = (Math.imul((seed | 0) + 0x9E3779B9, 0x85EBCA6B) ^ 0x1B873593) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const blandHex = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round(255 * c01(A[i] + (B[i] - A[i]) * k)).toString(16).padStart(2, '0')).join(''); };
  const col3 = (T, c) => { const h = typeof c === 'string' ? hex(c) : c; return new T.Vector3(h[0], h[1], h[2]); }, setC = (u, c, k) => { const h = typeof c === 'string' ? hex(c) : c; k = k == null ? 1 : k; u.value.set(h[0] * k, h[1] * k, h[2] * k); };
  /* Tiden som henger (psykisk kraft, tidsstopp): FX.heng(t, a, b, r) er effektens egen tid. Den går som filmens til a, bremser mykt over r sekunder, står til b − r og
     slipper mykt igjen (ett integral av farten, så ingenting hopper). Gi den til et verktøy med .sett({ tid: FX.heng(t, …) }). */
  FX.heng = (t, a, b, r) => { r = min(r || 0.4, (b - a) / 2); const I = u => { u = c01(u); return u * u * u - u * u * u * u / 2; }; return t - r * I((t - a) / r) - max(0, min(t, b - r) - a - r) + (t > b - r ? -r * (c01((t - b + r) / r) - I((t - b + r) / r)) : 0); };

  /* ---------- Støyteksturen ---------- 256 × 256, sømløs, regnet én gang med fast frø (lik på alle maskiner): r = skyer (fbm), g = blomkål (fbm minus celler: røykens
     buler), b = fine tråder, a = en annen fbm (til å vri de andre). Røyk, ild, stråler og vann leser den i stedet for å regne støy per bildepunkt. */
  let skyT = null;
  const skyTex = T => { if (skyT) return skyT; const N = 256, D = new Uint8Array(N * N * 4), lat = (P, sd) => { const r = rng(sd), a = new Float32Array(P * P); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
    const vn = (L, P, x, y) => { x *= P; y *= P; const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), i0 = xi % P, j0 = yi % P, i1 = (i0 + 1) % P, j1 = (j0 + 1) % P; return mix(mix(L[j0 * P + i0], L[j0 * P + i1], u), mix(L[j1 * P + i0], L[j1 * P + i1], u), v); };
    const fb = (P0, oct, sd) => { const Ls = []; for (let o = 0; o < oct; o++) Ls.push(lat(P0 << o, sd + o * 17)); return (x, y) => { let a = 0.5, s = 0, n = 0; for (let o = 0; o < oct; o++) { s += a * vn(Ls[o], P0 << o, x, y); n += a; a *= 0.5; } return s / n; }; };
    const wor = (P, sd) => { const r = rng(sd), px = new Float32Array(P * P), py = new Float32Array(P * P); for (let i = 0; i < P * P; i++) { px[i] = r(); py[i] = r(); }
      return (x, y) => { x *= P; y *= P; const xi = floor(x), yi = floor(y); let d = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ((xi + i) % P + P) % P, cy = ((yi + j) % P + P) % P, dx = xi + i + px[cy * P + cx] - x, dy = yi + j + py[cy * P + cx] - y, q = dx * dx + dy * dy; if (q < d) d = q; } return min(1, Math.sqrt(d)); }; };
    const fr = fb(4, 5, 11), fg = fb(5, 4, 23), fbl = fb(16, 4, 37), fa = fb(3, 5, 53), w1 = wor(6, 71), w2 = wor(13, 83), w3 = wor(27, 97);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = (y * N + x) * 4, cell = 1 - (0.6 * w1(u, v) + 0.28 * w2(u, v) + 0.12 * w3(u, v)) * 1.25;
      D[i] = 255 * c01((fr(u, v) - 0.5) * 1.9 + 0.5); D[i + 1] = 255 * c01(0.25 + 0.95 * cell * (0.55 + 0.65 * fg(u, v))); D[i + 2] = 255 * c01((fbl(u, v) - 0.5) * 2.2 + 0.5); D[i + 3] = 255 * c01((fa(u, v) - 0.5) * 1.9 + 0.5); }
    const t = new T.DataTexture(D, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return (skyT = t); };

  /* ---------- GLSL som alle verktøyene deler ----------
     DEP: dybden i laget oppå. fxScene() er avstanden langs siktet til det tette i bildepunktet (omgivelsene, og figuren der den er nærmere); fxSoft(z, w) er 0 bak det
       tette og 1 foran, med en myk overgang på w enheter. I lag 0 (uOver = 0) gjør dybdetesten jobben, og fxSoft er 1.
     LYS: kassas egne lys (F.lys: tre punktlys som røyk, korn og biter tar imot: lynet lyser skyen innenfra, ilden røyken nedenfra). uFxL = (plass, rekkevidde der lyset er
       halvert), uFxLC = fargen ganget med styrken.
     FLO: et strømfelt uten kilder og sluk (en ABC-strøm i to størrelser): naboer driver likt, så virvlene synes (ild_royk.md 19, is_sno_vind_lyn.md 11). */
  const DEP = `uniform sampler2D tED, tFD; uniform vec2 uNF, uRes; uniform float uFig, uOver;
float fxLin(float z){ return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - (z * 2. - 1.) * (uNF.y - uNF.x)); }
float fxScene(){ if (uOver < .5) return 1e9; vec2 s = gl_FragCoord.xy / uRes; float d = fxLin(texture2D(tED, s).x); if (uFig > .5) d = min(d, fxLin(texture2D(tFD, s).x)); return d; }
float fxSoft(float z, float w){ return uOver < .5 ? 1. : clamp((fxScene() - z) / max(w, 1e-4), 0., 1.); }
`;
  const LYS = `uniform vec4 uFxL[3]; uniform vec3 uFxLC[3];
vec3 fxLys(vec3 w){ vec3 s = vec3(0.); for (int i = 0; i < 3; i++) { if (uFxL[i].w > 0.) { vec3 d = uFxL[i].xyz - w; s += uFxLC[i] / (1. + dot(d, d) / (uFxL[i].w * uFxL[i].w)); } } return s; }
`;
  const FLO = `vec3 fxFlow(vec3 p, float t, vec4 q){ vec3 a = p * q.y + vec3(0., t * q.z, t * q.z * .7), b = p.yzx * q.y * 2.3 + vec3(t * q.z * 1.6, 3.1, 1.7);
  return vec3(sin(a.z) + cos(a.y), sin(a.x) + cos(a.z), sin(a.y) + cos(a.x)) + q.w * vec3(sin(b.z) + cos(b.y), sin(b.x) + cos(b.z), sin(b.y) + cos(b.x)); }
`;
  FX.GLSL = { DEP, LYS, FLO };

  /* ---------- Settet til en scene ---------- F = G3C.fx.kit(T, S, { q }) i make. F.bilde(t) først i act. F.lys(i, [x, y, z], farge, rekkevidde, styrke) setter lys i (0–2). */
  FX.kit = (T, S, o) => { o = o || {};
    const pu = K.postU(), F = { T, S, q: (o.q == null ? 1 : o.q) * FX.Q, t: 0, pre: [], list: [] };
    const U = F.U = { uFxT: uv(0), uFxL: uv([0, 1, 2].map(() => new T.Vector4(0, 0, 0, 0))), uFxLC: uv([0, 1, 2].map(() => new T.Vector3())), uTex: uv(skyTex(T)), tED: pu.tED, tFD: pu.tFD, uNF: pu.uNF, uRes: pu.uRes, uFig: pu.uFig };
    F.bilde = t => { F.t = t; U.uFxT.value = t; for (const l of U.uFxL.value) l.w = 0; return F; };
    F.lys = (i, p, c, r, k) => { U.uFxL.value[i].set(p[0], p[1], p[2], (k == null ? 1 : k) > 0 ? r || 8 : 0); setC({ value: U.uFxLC.value[i] }, c, k == null ? 1 : k); return F; };
    /* Materialet: vs og fs med settets uniformer. o.lag: 2 = laget oppå (standard), 0 = omgivelsene (billigere, aldri foran figuren), 1 = figurens piksler. o.bl: 'soft'
       (premultiplisert alfa, standard), 'add' eller 'tett'. */
    F.mat = (vs, fs, un, o) => { o = o || {}; const lag = o.lag == null ? 2 : o.lag, bl = o.bl || 'soft';
      const m = K.shader(vs, fs, Object.assign({ uOver: uv(lag === 2 ? 1 : 0) }, un, U), Object.assign(bl === 'tett' ? {} : bl === 'add' ? K.blend.add() : K.blend.soft(), { side: T.DoubleSide, depthTest: lag !== 2 }, o.def ? { defines: o.def } : {}, o.mo || {}));
      m.userData.lag = lag; return m; };
    /* Inn i scenen: lag og rekkefølge (orden: høyere tegnes senere, altså oppå). Scenen får laget oppå og kassas egen runde før hvert bilde (S.over). */
    F.inn = (m, lag, orden) => { m.frustumCulled = false; m.layers.set(lag == null ? 2 : lag); if (orden != null) m.renderOrder = orden; S.scene.add(m); F.list.push(m); if (!S.over) S.over = (S_, cam) => F.foer(cam); return m; };
    /* Runden før bildet tegnes (kameraet er satt): det som må regnes på maskinen med dette bildets kamera (flakene sorteres bakfra, lyskartene tegnes). */
    F.foer = cam => { F.cam = cam; for (const f of F.pre) f(cam); };
    for (const k in TOOLS) F[k] = TOOLS[k](F, T, S);
    return F; };
  const TOOLS = {};
  const QUAD = T => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };
  const OBJ = (m, u) => ({ o3: m, u, sett(q) { for (const k in q) { const x = u[k] || u['u' + k[0].toUpperCase() + k.slice(1)]; if (!x) continue; const v = q[k]; if (x.value && x.value.set && Array.isArray(v)) x.value.set(...v); else if (x.value && x.value.isVector3 && typeof v === 'string') setC(x, v); else x.value = v; } return this; } });

  /* =====================================================================================================================================================================
     1. KORN (F.korn): partikler som streker og skår i stedet for prikker.
     Hvert korn er en liten flate som strekkes langs sin egen fart på skjermen (lengden er farten ganger lukkertiden `strekk`), så glør, gnister, grus og regn blir
     streker i fart og avlange biter i ro. Banen regnes i skyggeleggeren fra frø og tid: kast med luftmotstand mot vinden (den eksakte løsningen, så tunge korn faller
     og lette driver), et felles strømfelt (virvler som naboene deler), et gulv de lander på (ett lite sprett, så blir de liggende flatt), og et sug mot et punkt.
     Få store og mange små (potenslov i størrelsen), de nærmeste store, mørke og uskarpe mot linsa. Fargen går gjennom et forløp (glør: gul, oransje, rød, borte:
     fargen og lyset faller sammen, aldri alfa ut mens den er gul; ild_royk.md 14, 22).
       F.korn(navn | null, o) → { o3, u, sett, t0(t) }.  navn = en ferdig sort i FX.KORN ('glor', 'gnister', 'aske', 'grus', 'stov', 'regn', 'sno', 'blader', 'skaar', 'nupper').
       o = { n, seed, slag: 'gnist' | 'skaar' | 'flak' | 'draape' | 'blad' | 'stov' | 'naal' | 'sno',
             kilde: { p: [x, y, z], r: tall eller [x, y, z], form: 'kule' | 'boks' | 'skive' | 'ring' | 'linje' (til: [x, y, z]) },
             fart: { dir: [x, y, z], v: [fra, til], spre: kjegle i radianer, ut: fart ut fra kildens midte, opp },
             liv: [fra, til] s · str: [fra, til] enheter, pot: potensloven (0 = jevnt; 2,5 = mange små) · loop: 1 = en strøm, ellers et kast som starter i t0 (b: [fra, til] forsinkelse)
             felt: [x, y, z] = vær: en boks rundt kameraet som kornene faller gjennom (regn, snø, aske over hele bildet; følger aldri arten)
             g (tyngden, enheter/s²: ned er pluss), drag (luftmotstand 1/s), vind: [x, y, z], turb: [utslag, romlig takt, takt i tid, andel fint], gulv (y), sprett, skli,
             strekk (lukkertid i s), lang (hvor avlangt kornet er i ro), spinn, voks: [fra, til] (størrelsen gjennom livet),
             farger: [varmest, …, kaldest] (fire), glo (eget lys; 0 = lyst av stedet), kjol (hvor fort det kjøles: 1 = jevnt), aske (1 = blir liggende som mørkt flak),
             a, dekk (hvor mye et lysende korn dekker det bak: 0 = bare lys), lys (hvor mye kassas lys virker), naer: [borte ved, helt framme ved] avstand fra linsa,
             sug: { til: [x, y, z], k }, vri (radianer: hvert kast i en strøm dreies tilfeldig om kildens loddlinje), lag, orden, px (minste bredde i piksler) } */
  const KIND = { gnist: 0, skaar: 1, flak: 2, draape: 3, blad: 4, stov: 5, naal: 6, sno: 7 };
  const VS_KORN = `attribute vec3 aP, aV; attribute vec4 aS, aK;
varying vec2 vQ; varying vec4 vI, vF; varying vec3 vW; varying float vZ, vSw;
uniform float uFxT, uT0, uLoop, uFelt, uDrag, uStretch, uFloor, uBounce, uSlide, uPxMin, uSpin, uElong, uVary, uCool; uniform vec3 uGv, uWind, uBox, uOrg, uOrgV; uniform vec4 uTurb, uSuck; uniform vec2 uSz, uRes;
${FLO}
float h1(float x){ return fract(sin(x * 91.7 + 3.1) * 43758.5453); }
vec3 kPath(vec3 p0, vec3 v0, float tau){ vec3 p;
  if (uDrag > 1e-3) { vec3 vt = uWind + uGv / uDrag; p = p0 + vt * tau + (v0 - vt) * (1. - exp(-uDrag * tau)) / uDrag; } else p = p0 + (v0 + uWind) * tau + .5 * uGv * tau * tau;
  return p; }
/* Kornets plass etter tau sekunder. land = 1 når det ligger på gulvet. */
vec3 kPos(vec3 p0, vec3 v0, float tau, float life, out float land){ land = 0.; float tL = aK.w; vec3 p;
  if (tau <= tL) { p = kPath(p0, v0, tau); p += uTurb.x * fxFlow(p0 * .4 + p * .6 + aS.x * 7., uFxT, uTurb) * (1. - exp(-tau * 2.5)) * (1. - smoothstep(tL - .35, tL, tau)); if (tL < 1e8) p.y = max(p.y, uFloor); }
  else { vec3 pl = kPath(p0, v0, tL), vl = (pl - kPath(p0, v0, tL - .02)) / .02; pl.y = uFloor; float s = tau - tL, vb = -vl.y * uBounce, tb = uGv.y < -1e-3 ? 2. * vb / -uGv.y : 0.; vec3 vh = vec3(vl.x, 0., vl.z) * .55;
    if (s < tb) { p = pl + vh * s; p.y = uFloor + vb * s + .5 * uGv.y * s * s; } else { p = pl + vh * tb + vh * uSlide * (1. - exp(-6. * (s - tb))) / 6.; land = 1.; } }
  if (uSuck.w > 0.) p = mix(p, uSuck.xyz - uOrg, pow(clamp(tau / life, 0., 1.), uSuck.w));   /* suget: mot et punkt i verden (kornenes plass er regnet fra kilden) */
  return p; }
void main(){ float life = aS.z, tau, cyc = 0.;
  if (uFelt > .5) tau = uFxT - uT0; else if (uLoop > .5) { float q = (uFxT - uT0 + aS.y) / life; cyc = floor(q); tau = (q - cyc) * life; } else tau = uFxT - uT0 - aS.y;
  float k = uFelt > .5 ? .5 : tau / life; gl_Position = vec4(2., 2., 2., 1.); vQ = vec2(0.); vI = vec4(0.); vF = vec4(0.); vW = vec3(0.); vZ = 0.; vSw = .1;
  if (k < 0. || k > 1. || (uLoop > .5 && uFxT - uT0 - tau < 0.)) return;
  vec3 p0 = aP, v0 = aV; float sd = aS.x;
  if (uVary > 0.) { float a = (h1(sd * 13. + cyc * .731) - .5) * uVary, c = cos(a), s = sin(a); p0 = vec3(c * p0.x - s * p0.z, p0.y, s * p0.x + c * p0.z); v0 = vec3(c * v0.x - s * v0.z, v0.y, s * v0.x + c * v0.z); }
  float e = uStretch, land, l0; vec3 org = uOrg - uOrgV * tau, pw, pt;
  if (uFelt > .5) { vec3 q = aP + aV * tau + uWind * tau; q += uTurb.x * fxFlow(q, uFxT, uTurb); vec3 cb = cameraPosition + uOrg, r = mod(q - cb + .5 * uBox, uBox) - .5 * uBox; pw = cb + r; pt = pw - (aV + uWind) * e; land = 0.;
    vec3 ed = abs(r) / (.5 * uBox); vF.x = (1. - smoothstep(.82, 1., max(ed.x, max(ed.y, ed.z)))); if (pw.y < uFloor) return; }
  else { pw = org + kPos(p0, v0, tau, life, land); pt = org + kPos(p0, v0, max(tau - e, 0.), life, l0); vF.x = 1.; }
  vec4 hv = viewMatrix * vec4(pw, 1.), tv = viewMatrix * vec4(pt, 1.); if (hv.z > -.06 || tv.z > -.06) return;
  float r = aS.w * mix(uSz.x, uSz.y, k), upx = projectionMatrix[1][1] * uRes.y * .5, rpx = r * upx / -hv.z, wpx = max(rpx, uPxMin);
  float th = sd * 40. + uSpin * tau * (h1(sd * 7.) - .5) * 2., flip = 1.;
  vec4 hc = projectionMatrix * hv, tc = projectionMatrix * tv; vec2 hs = hc.xy / hc.w, ts = tc.xy / tc.w, cs, off;
  if (land > .5) { /* ligger flatt på gulvet: en flate i bakkens plan */
    vec3 ex = vec3(cos(th), 0., sin(th)), ez = vec3(-ex.z, 0., ex.x); float rr = r * wpx / max(rpx, 1e-4); vec3 q = pw + ex * position.x * rr * uElong + ez * position.y * rr; q.y += .012 + .02 * r; vec4 c = projectionMatrix * viewMatrix * vec4(q, 1.);
    gl_Position = c; vI = vec4(k, sd, wpx, uElong); vZ = -(viewMatrix * vec4(q, 1.)).z - .05 - r; }
  else { vec2 d = (hs - ts) * uRes * .5; float dl = length(d), al = smoothstep(.3 * wpx, 1.5 * wpx, dl); vec2 dir = normalize(mix(vec2(cos(th), sin(th)), d / max(dl, 1e-4), al));
    float hl = wpx * mix(uElong, 1., al) + .5 * dl * al; cs = mix(hs, .5 * (hs + ts), al);
#if KIND == 2 || KIND == 4
    flip = mix(cos(th * 1.7 + uSpin * tau * .9 + sd * 9.), 1., al); vF.w = flip;
#endif
    off = dir * position.x * hl + vec2(-dir.y, dir.x) * position.y * wpx * max(abs(flip), .12);
    gl_Position = vec4(cs + off * 2. / uRes, hc.z / hc.w, 1.); vI = vec4(k, sd, wpx, hl / wpx); vZ = -hv.z; }
  vQ = position.xy; vW = pw; vF.x *= min(1., rpx / uPxMin); vF.y = pow(max(1. - k, 0.), uCool) * (.75 + .5 * h1(sd * 3.3)); vF.z = land; vSw = land > .5 ? .05 : .08 + .6 * r; }`;
  const FS_KORN = `varying vec2 vQ; varying vec4 vI, vF; varying vec3 vW; varying float vZ, vSw;
uniform vec3 uC0, uC1, uC2, uC3; uniform float uGlo, uOcc, uLit, uAsh, uA; uniform vec2 uNear;
${CO}
${DEP}
${LYS}
vec3 ramp4(float h){ h = clamp(h, 0., 1.); return h < .3333 ? mix(uC3, uC2, h * 3.) : h < .6667 ? mix(uC2, uC1, h * 3. - 1.) : mix(uC1, uC0, h * 3. - 2.); }
float kPoly(vec2 p, float sd){ float d = -1e3; for (int i = 0; i < 5; i++) { float fi = float(i), a = (fi + hs(sd * 91.7 + fi * 7.31) * .85) * 1.2566, k = .5 + .42 * hs(sd * 37.1 + fi * 3.7); d = max(d, dot(p, vec2(cos(a), sin(a))) - k); } return d; }
void main(){ float k = vI.x, sd = vI.y, rpx = max(vI.z, 1.), asp = max(vI.w, 1.), aa = 1.4 / rpx, blur = clamp((rpx - 14.) / 40., 0., 1.), ed = aa + .5 * blur;
  vec2 p = vec2(vQ.x * asp, vQ.y), u = vQ; float e = asp - 1., dc = length(vec2(max(abs(p.x) - e, 0.), p.y)), a = 0., tone = .7, rim = 0., heat = vF.y;
#if KIND == 0
  float tail = e > .3 ? smoothstep(-asp, asp * .5, p.x) : 1.; a = (1. - smoothstep(max(.72 - ed, .1), 1., dc)) * mix(.4, 1., tail); tone = exp(-dc * dc * 4.); heat *= mix(.62, 1., tail);
#elif KIND == 1
  float d = kPoly(u * 1.02, sd); a = 1. - smoothstep(-ed, ed, d); float fc = step(0., dot(u, vec2(cos(sd * 40.), sin(sd * 40.)))); tone = fc * .6 + .22; rim = smoothstep(-.22, -.03, d) * step(d, 0.) * smoothstep(.1, .7, dot(normalize(u + 1e-4), vec2(-.5, .8))) * .55;
#elif KIND == 2
  float an = atan(u.y, u.x), rr = .7 + .28 * sin(an * 3. + sd * 50.) * sin(an * 5. + sd * 20.), d = length(u) / rr; a = 1. - smoothstep(max(.62 - ed, .05), 1., d); tone = .5 + .45 * u.y * sign(vF.w + 1e-3);
#elif KIND == 3
  a = (1. - smoothstep(max(.4 - ed, .05), 1., dc)) * (.55 + .45 * smoothstep(-asp, asp, p.x)); tone = .8; rim = (1. - smoothstep(.0, .5, abs(p.y + .35))) * .6;
#elif KIND == 4
  float d = max(length(u - vec2(0., .9)), length(u - vec2(0., -.9))) - 1.345; a = 1. - smoothstep(-ed, ed, d); float side = step(0., vF.w); tone = mix(.42, .9, side) * (1. - .3 * (1. - smoothstep(.0, .07 + ed, abs(u.y)))) * (.8 + .2 * hs(sd * 5.)); rim = smoothstep(-.16, -.02, d) * step(d, 0.) * .5;
#elif KIND == 5
  a = exp(-dot(u, u) * 3.2); tone = .6;
#elif KIND == 6
  float d = abs(u.y) - .42 * (1. - abs(u.x)); a = 1. - smoothstep(-ed, ed, d); tone = u.y > 0. ? .95 : .45; rim = smoothstep(-.14, -.02, d) * step(d, 0.);
#else
  a = (1. - smoothstep(max(.25 - ed, 0.), 1., dc)) * .95; tone = .75 + .25 * u.y;
#endif
  float A = a * uA * vF.x * (1. - .45 * blur) * smoothstep(uNear.x, uNear.y, vZ) * fxSoft(vZ, vSw);
  if (A < .004) discard;
  float fg = fogK(vW); vec3 col; float occ = 1.;
  if (uGlo > 0.) { /* eget lys: fargen og lyset faller sammen langs forløpet, og gloa er borte når den er mørkerød (aldri alfa ut mens den er gul) */
    vec3 hot = ramp4(heat) * uGlo * (.55 + .75 * tone); float live = smoothstep(.02, .22, heat); col = hot * live * (1. - fg); occ = mix(uOcc, 1., uAsh * (1. - live));
    col += uC3 * .22 * uAsh * (1. - live) * (uShC + uKeyC * .5); A *= max(live, uAsh * .85); }
  else { vec3 base = mix(uC1, uC2, hs(sd * 17.3)) , li = uShC * .85 + uKeyC * (.2 + .8 * tone) + fxLys(vW) * uLit; col = base * li + uC0 * rim * (uKeyC * .6 + fxLys(vW) * uLit + .15); col = mix(col, uC3 * (uShC + .1), .25 * (1. - tone)); col = mix(col, uFogC, fg); }
  gl_FragColor = vec4(col * A, A * occ); }`;
  /* Sortene. Tallene er i meter og sekunder ved 1 enhet = 1 m; arten ganger tyngden og størrelsene med sin egen målestokk (g = k² · 9,81 / meter per enhet, KORT §4). */
  FX.KORN = {
    glor: { slag: 'gnist', n: 90, loop: 1, liv: [2.2, 5], str: [0.02, 0.06], pot: 2.2, fart: { dir: [0, 1, 0], v: [1.2, 3.4], spre: 0.5 }, g: -0.9, drag: 0.9, turb: [0.5, 0.55, 0.5, 0.5], strekk: 0.045, lang: 2.1, farger: ['#fff0b8', '#ffb23a', '#f0521a', '#5a1006'], glo: 1.5, kjol: 1.25, dekk: 0.35, vri: 6.28 },
    gnister: { slag: 'gnist', n: 140, liv: [0.5, 1.5], str: [0.012, 0.04], pot: 2.4, fart: { v: [5, 16], spre: 1.2, opp: 2 }, g: 9.8, drag: 0.7, gulv: 0, sprett: 0.35, skli: 0.5, strekk: 0.05, lang: 1.6, farger: ['#fff6d8', '#ffc24a', '#ff6a1a', '#7a1606'], glo: 1.9, kjol: 0.9, dekk: 0.3 },
    aske: { slag: 'flak', n: 120, loop: 1, liv: [6, 11], str: [0.03, 0.09], pot: 2, fart: { dir: [0, -1, 0], v: [0.2, 0.7], spre: 0.9 }, g: 0.5, drag: 1.1, turb: [0.9, 0.3, 0.3, 0.6], strekk: 0.02, spinn: 2.2, farger: ['#8a8684', '#4a4848', '#2c2a2c', '#0c0c0e'], a: 0.9, lys: 1, vri: 6.28 },
    grus: { slag: 'skaar', n: 160, liv: [1.6, 3.6], str: [0.03, 0.16], pot: 2.6, fart: { v: [3, 12], spre: 0.9, opp: 3 }, g: 9.8, drag: 0.25, gulv: 0, sprett: 0.3, skli: 1.6, strekk: 0.035, spinn: 9, farger: ['#b8ac9c', '#5c5450', '#3a3432', '#14100e'], a: 1, lys: 1 },
    skaar: { slag: 'skaar', n: 70, liv: [1.5, 3.5], str: [0.05, 0.3], pot: 2.2, fart: { v: [4, 13], spre: 1.1, opp: 2 }, g: 9.8, drag: 0.2, gulv: 0, sprett: 0.25, skli: 1, strekk: 0.03, spinn: 11, farger: ['#fff2d0', '#3a2c22', '#1a1412', '#050404'], a: 1, lys: 1.2 },
    nupper: { slag: 'naal', n: 90, liv: [1.2, 3], str: [0.05, 0.22], pot: 2.2, fart: { v: [5, 15], spre: 0.8, opp: 2 }, g: 9.8, drag: 0.3, gulv: 0, sprett: 0.2, skli: 0.8, strekk: 0.03, spinn: 13, lang: 3.2, farger: ['#f4fbff', '#a8c8e4', '#5c84b0', '#1c2c48'], a: 0.95, lys: 1.3 },
    stov: { slag: 'stov', n: 110, loop: 1, liv: [5, 10], str: [0.015, 0.04], fart: { v: [0.02, 0.12], spre: 3.2 }, drag: 0.6, turb: [0.5, 0.4, 0.2, 0.5], strekk: 0.02, farger: ['#ffffff', '#b8b0a4', '#8a8278', '#3a3632'], a: 0.5, lys: 2.4, vri: 6.28 },
    regn: { slag: 'draape', n: 420, felt: [26, 18, 26], str: [0.012, 0.02], fart: { dir: [0, -1, 0], v: [13, 17], spre: 0.03 }, strekk: 0.034, farger: ['#dfeaf4', '#9fb4c8', '#7890a8', '#3a4a5c'], a: 0.5, lys: 1.6, naer: [0.5, 2.2] },
    sno: { slag: 'sno', n: 360, felt: [24, 16, 24], str: [0.02, 0.05], fart: { dir: [0, -1, 0], v: [0.9, 1.4], spre: 0.25 }, turb: [0.5, 0.35, 0.25, 0.5], strekk: 0.03, farger: ['#ffffff', '#eef4fc', '#c4d2e6', '#8a9ab4'], a: 0.9, lys: 1.2, naer: [0.4, 1.6] },
    blader: { slag: 'blad', n: 70, loop: 1, liv: [4, 8], str: [0.07, 0.13], fart: { dir: [1, 0.15, 0], v: [1.5, 4], spre: 0.5 }, g: 1.1, drag: 0.8, turb: [0.9, 0.4, 0.5, 0.5], gulv: 0, skli: 0.6, strekk: 0.012, spinn: 4, farger: ['#ffe9a0', '#c8862a', '#8a4a1c', '#2c1608'], a: 1, lys: 1, vri: 1.2 },
  };
  TOOLS.korn = (F, T, S) => (navn, o) => { if (navn && typeof navn !== 'string') { o = navn; navn = null; } o = Object.assign({}, navn ? FX.KORN[navn] : null, o || {});
    const n = max(1, o.n || 60), r = rng((o.seed || 1) * 7919 + 13), kd = o.kilde || {}, c0 = kd.p || [0, 0, 0], rr = kd.r == null ? 0 : kd.r, R3 = Array.isArray(rr) ? rr : [rr, rr, rr], form = kd.form || 'kule', felt = o.felt || null, fa = o.fart || {}, dir = v3n(fa.dir || [0, 1, 0]);
    const vv = fa.v || [0, 0], liv = o.liv || [1, 2], str = o.str || [0.05, 0.1], pot = o.pot || 0, bb = o.b || [0, 0], g = o.g == null ? 0 : o.g, drag = o.drag || 0, wind = o.vind || [0, 0, 0], gulv = o.gulv == null ? null : o.gulv;
    /* en retning innenfor en kjegle rundt dir */
    const ta = abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = v3n([dir[1] * ta[2] - dir[2] * ta[1], dir[2] * ta[0] - dir[0] * ta[2], dir[0] * ta[1] - dir[1] * ta[0]]), e2 = [dir[1] * e1[2] - dir[2] * e1[1], dir[2] * e1[0] - dir[0] * e1[2], dir[0] * e1[1] - dir[1] * e1[0]];
    const cone = sp => { const ct = 1 - r() * (1 - cos(min(sp, PI))), st = Math.sqrt(max(0, 1 - ct * ct)), a = r() * TAU; return [0, 1, 2].map(i => dir[i] * ct + (e1[i] * cos(a) + e2[i] * sin(a)) * st); };
    const P = new Float32Array(n * 3), V = new Float32Array(n * 3), Sa = new Float32Array(n * 4), Ka = new Float32Array(n * 4), G = [0, -g, 0], vt = drag > 1e-3 ? [wind[0], wind[1] - g / drag, wind[2]] : null;
    const py = (p, v, tau) => vt ? p + vt[1] * tau + (v - vt[1]) * (1 - Math.exp(-drag * tau)) / drag : p + (v + wind[1]) * tau - 0.5 * g * tau * tau;
    for (let i = 0; i < n; i++) { let p, v, q = null; const life = mix(liv[0], liv[1], r()), sz = pot > 0 ? min(str[1], str[0] * Math.pow(max(r(), 1e-4), -1 / pot)) : mix(str[0], str[1], r()), sd = r(), b = felt ? 0 : o.loop ? r() * life : mix(bb[0], bb[1], r());
      if (o.init) q = o.init(i, r, { life, sz });
      if (q && q.p) p = q.p; else if (felt) p = [(r() - 0.5) * felt[0], (r() - 0.5) * felt[1], (r() - 0.5) * felt[2]];
      else if (form === 'boks') p = [(r() * 2 - 1) * R3[0], (r() * 2 - 1) * R3[1], (r() * 2 - 1) * R3[2]];
      else if (form === 'skive' || form === 'ring') { const a = r() * TAU, k = form === 'ring' ? 1 - 0.12 * r() : Math.sqrt(r()); p = [cos(a) * k * R3[0], (r() * 2 - 1) * R3[1], sin(a) * k * R3[2]]; }
      else if (form === 'linje') { const k = r(), b2 = kd.til || c0; p = [(b2[0] - c0[0]) * k + (r() * 2 - 1) * R3[0], (b2[1] - c0[1]) * k + (r() * 2 - 1) * R3[1], (b2[2] - c0[2]) * k + (r() * 2 - 1) * R3[2]]; }
      else { const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), k = Math.cbrt(r()); p = [s * cos(a) * k * R3[0], u * k * R3[1], s * sin(a) * k * R3[2]]; }
      if (q && q.v) v = q.v; else { const d = cone(fa.spre || 0), sp = mix(vv[0], vv[1], r()) * (pot > 0 ? min(1.6, Math.pow(str[0] / sz, 0.25) * 1.25) : 1), pl = Math.hypot(p[0], p[2]) || 1, ut = (fa.ut || 0) * (0.6 + 0.8 * r()); v = [d[0] * sp + p[0] / pl * ut, d[1] * sp + (fa.opp || 0) * r(), d[2] * sp + p[2] / pl * ut]; }
      /* når kornet lander (regnet her, med samme bane som i skyggeleggeren uten strømfeltet): første gang banen krysser gulvet */
      let tL = 1e9; if (gulv != null && !felt) { const y0 = c0[1] + p[1]; let a = 0, f0 = py(y0, v[1], 0) - gulv; const N2 = 48; for (let j = 1; j <= N2 && tL > 1e8; j++) { const b2 = life * j / N2, f1 = py(y0, v[1], b2) - gulv; if (f0 > 0 && f1 <= 0) { let lo = a, hi = b2; for (let m = 0; m < 22; m++) { const mid = (lo + hi) / 2; if (py(y0, v[1], mid) - gulv > 0) lo = mid; else hi = mid; } tL = hi; } a = b2; f0 = f1; } if (f0 <= 0 && tL > 1e8 && py(y0, v[1], 0) <= gulv) tL = 0; }
      P.set(p, i * 3); V.set(v, i * 3); Sa.set([(q && q.s != null) ? q.s : sd, (q && q.b != null) ? q.b : b, (q && q.l) || life, (q && q.z) || sz], i * 4); Ka.set([r(), r(), r(), tL], i * 4); }
    const geo = QUAD(T); geo.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); geo.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); geo.setAttribute('aS', new T.InstancedBufferAttribute(Sa, 4)); geo.setAttribute('aK', new T.InstancedBufferAttribute(Ka, 4));
    geo.instanceCount = max(1, Math.ceil(n * min(1, F.q)));
    const fc = o.farger || ['#ffffff', '#cccccc', '#888888', '#222222'], tb = o.turb || [0, 0.5, 0.4, 0.5], sg = o.sug, nr = o.naer || [0.25, 1.1], vk = o.voks || [1, 1];
    const u = { uT0: uv(o.t0 == null ? (o.loop || felt ? 0 : -1e5) : o.t0), uLoop: uv(o.loop ? 1 : 0), uFelt: uv(felt ? 1 : 0), uOrg: uv(new T.Vector3(c0[0], c0[1], c0[2])), uOrgV: uv(new T.Vector3()), uVary: uv(o.vri || 0), uGv: uv(new T.Vector3(G[0], G[1], G[2])), uDrag: uv(drag), uWind: uv(new T.Vector3(wind[0], wind[1], wind[2])),
      uTurb: uv(new T.Vector4(tb[0], tb[1], tb[2], tb[3] == null ? 0.5 : tb[3])), uFloor: uv(gulv == null ? -1e5 : gulv), uBounce: uv(o.sprett || 0), uSlide: uv(o.skli || 0), uStretch: uv(o.strekk == null ? 0.03 : o.strekk), uSz: uv(new T.Vector2(vk[0], vk[1])), uPxMin: uv(o.px || 1.15), uSpin: uv(o.spinn || 0), uElong: uv(o.lang || 1),
      uBox: uv(new T.Vector3(...(felt || [1, 1, 1]))), uSuck: uv(new T.Vector4(sg ? sg.til[0] : 0, sg ? sg.til[1] : 0, sg ? sg.til[2] : 0, sg ? sg.k || 2.2 : 0)), uCool: uv(o.kjol || 1), uC0: uv(col3(T, fc[0])), uC1: uv(col3(T, fc[1])), uC2: uv(col3(T, fc[2])), uC3: uv(col3(T, fc[3])),
      uGlo: uv(o.glo || 0), uOcc: uv(o.dekk == null ? 0.3 : o.dekk), uLit: uv(o.lys == null ? 1 : o.lys), uAsh: uv(o.aske || 0), uA: uv(o.a == null ? 1 : o.a), uNear: uv(new T.Vector2(nr[0], nr[1])) };
    const lag = o.lag == null ? 2 : o.lag, m = new T.Mesh(geo, F.mat(VS_KORN, FS_KORN, u, { lag, def: { KIND: KIND[o.slag || 'gnist'] || 0 } })); F.inn(m, lag, o.orden == null ? 30 : o.orden);
    const R = OBJ(m, u); R.t0 = t => { u.uT0.value = t; return R; }; R.n = n; return R; };

  /* =====================================================================================================================================================================
     2. SLØR (F.slor): røyk, damp, støv, skodde og snøføyke som få, store flak med form.
     Hvert flak er en flate mot kameraet som tegnes som et volum: en kule av røyk med blomkålkant (støyteksturen tærer på kanten), lyst av stedets lys fra siden det
     kommer fra, med mørk kjerne der røyken er tykk og en lys rand der den er tynn. Kassas lys (F.lys) lyser flaket forfra og nedenfra, og et lys BAK flaket slipper
     gjennom de tynne kantene (motlys gjennom røyk: silhuetten, fromsoft_effekter.md 2). Flakene ruller (dreiningen bremser som farten), vokser som √t og bremser
     oppover (ild_royk.md 10–11), driver med vinden, og tones mykt ut mot alt tett, så de står I bakken og rundt figuren i stedet for å kuttes.
     Plassen regnes på maskinen for hvert bilde som en ren funksjon av tiden (få flak, så det koster ingenting), og flakene sorteres bakfra med bildets kamera.
       F.slor(navn | null, o) → { o3, u, sett, t0(t), stopp(t) }.  navn = en sort i FX.SLOR ('royk', 'damp', 'stov', 'skodde', 'fokk', 'blekk', 'aske').
       o = { n, seed, modus:
               'soyle' en søyle som mates (kilde, opp: startfart, brems: s, spre: radius per høyde 0,1–0,27, vind, tv: s før vinden har tatt den)
               'kast'  én sky fra et smell i t0 (kilde, dir, spre: kjegle, fart: [fra, til], drag, opp: oppdrift etterpå, vind)
               'bakke' en front langs bakken fra t0 (kilde, R: hvor langt, tf: s, bue: [fra, til] radianer, reis: hvor høy vegg, tr, synk) som ruller som valker og blir stående
               'drift' banker som driver med vinden i en boks (midt, boks: [x, y, z]; foelg: 1 = boksen følger kameraet)
               'egen'  sted(i, tau, t, frø) → { p, r, rot, a, k }
             kilde: [x, y, z] eller t → [x, y, z] (en kilde som flytter seg: flaket blir der det ble sluppet) · r0: kildens radius · liv: [fra, til] · str: [fra, til] radius ved fødselen
             tg: s til radien er √2 ganger · rull: dreining (rad/s i starten) · farge (lyssiden), skygge, kjerne (0 = svart kjerne, 1 = ingen), alb (hvor mye kassas lys tar),
             hot: fargen ung røyk gløder i (over ild), hotk · a · tett (fyller flaket), taer (hvor mye kanten tæres), kant (hvor hard), frekv, vri, bule (relieffet i lyset),
             strekk (langs farten), myk (overgangen mot det tette, i radier), naer: [borte ved, helt framme ved], tak (skjermer med flate, standard 2,5), lag, orden } */
  const VS_SLOR = `attribute vec4 aA, aB, aC; varying vec2 vQ; varying vec4 vB; varying vec3 vV, vWc, vL0, vL1, vL2; varying vec2 vR;
uniform vec4 uFxL[3];
void main(){ vec4 cv = viewMatrix * vec4(aA.xyz, 1.); float r = aA.w, ca = cos(aC.y), sa = sin(aC.y); vec2 o = vec2(position.x * r * aC.x, position.y * r); o = vec2(ca * o.x - sa * o.y, sa * o.x + ca * o.y);
  vec3 pv = cv.xyz + vec3(o, 0.); vV = pv; vWc = aA.xyz; vQ = position.xy; vB = aB; vR = vec2(r, aC.z);
  vL0 = (viewMatrix * vec4(uFxL[0].xyz, 1.)).xyz; vL1 = (viewMatrix * vec4(uFxL[1].xyz, 1.)).xyz; vL2 = (viewMatrix * vec4(uFxL[2].xyz, 1.)).xyz;
  gl_Position = r > 0. ? projectionMatrix * vec4(pv, 1.) : vec4(2., 2., 2., 1.); }`;
  const FS_SLOR = `varying vec2 vQ; varying vec4 vB; varying vec3 vV, vWc, vL0, vL1, vL2; varying vec2 vR;
uniform sampler2D uTex; uniform vec3 uLiC, uSkC, uHotC, uRndC; uniform float uCoreK, uAlb, uGain, uErode, uEdge, uFreq, uWarp, uBump, uSoftK, uA, uHotK, uRnd, uLobe, uGjen; uniform vec2 uNear; uniform vec4 uFxL[3]; uniform vec3 uFxLC[3];
${CO}
${DEP}
vec3 slLys(vec3 N, vec3 lv, vec4 L, vec3 C, vec3 pv, float thick){ if (L.w <= 0.) return vec3(0.); vec3 d = lv - pv; float dist = length(d); d /= max(dist, 1e-3); float at = 1. / (1. + dist * dist / (L.w * L.w));
  /* lyset bak flaket slipper gjennom der røyken er tynn, men bare på den siden lyset står (en lys kant mot lyset, ikke et omriss rundt hvert flak) */
  float dif = max(dot(N, d), 0.) * .75 + .1, back = pow(max(-d.z, 0.), 1.5) * exp(-thick * 4.2) * smoothstep(-.15, .85, dot(normalize(N.xy + 1e-4), normalize(d.xy + 1e-4)));
  return C * at * (dif * uAlb + back * 1.15 * uAlb); }
void main(){ vec2 q = vQ; float r2 = dot(q, q); if (r2 >= 1.) discard; float rot = vB.x, k = vB.z, sd = vB.w, cr = cos(rot), sr = sin(rot); vec2 rq = vec2(cr * q.x - sr * q.y, sr * q.x + cr * q.y), so = vec2(sd * 13.7, sd * 7.3);
  /* formen: fire buler som ruller med flaket (ikke én rund ball), og støyen tærer på kanten og i sprekkene mellom dem */
  float f = 0.; vec2 g = vec2(0.); for (int i = 0; i < 4; i++) { float fi = float(i); vec2 c = (h22(vec2(sd * 91.3 + fi * 7.7, fi * 3.1 + sd * 17.)) - .5) * uLobe, dq = rq - c; float rr = .3 + .24 * hs(sd * 57. + fi * 13.), e = exp(-dot(dq, dq) / (rr * rr)); f += e; g -= 2. * dq / (rr * rr) * e; }
  g = vec2(cr * g.x + sr * g.y, -sr * g.x + cr * g.y);
  vec4 w = texture2D(uTex, rq * .21 + so + vec2(0., -k * .13)); vec2 qq = rq + (w.xw - .5) * uWarp;
  vec4 n = texture2D(uTex, qq * uFreq + so * 1.7 + vec2(k * .09, -k * .2)); float bil = n.g * .7 + n.r * .3, win = 1. - r2 * r2 * r2, sph = clamp(f * .62, 0., 1.) * win;
  float d = clamp(sph * uGain - (1. - bil) * uErode * (1.5 - sph) * (1. + .9 * (1. - smoothstep(0., .14, k))), 0., 1.), a = smoothstep(0., uEdge, d), thick = d * (.3 + .7 * sph);   /* et ungt flak er mer tæret: det kommer ikke inn som en ball */
  float bul = sqrt(clamp(sph, 0., 1.)), zf = -vV.z - vR.x * .5 * bul, A = a * vB.y * uA * fxSoft(zf, uSoftK * vR.x) * smoothstep(uNear.x, uNear.y, zf); if (A < .004) discard;
  vec3 N = normalize(vec3(-g * .34 * uBump + (n.ra - .5) * uBump * .9 + q * .35, 1.)), Lk = normalize((viewMatrix * vec4(uKey, 0.)).xyz), Rv = normalize((viewMatrix * vec4(uRim, 0.)).xyz); float dk = dot(N, Lk) * .5 + .5;
  vec3 col = mix(uSkC, uLiC, smoothstep(.3, .82, dk)) * (uShC * .6 + uKeyC * (.2 + .8 * dk) + .05);
  col *= mix(1., uCoreK, thick * thick * (1.2 - .75 * dk));                                    /* mørk kjerne der røyken er tykk og vender bort fra lyset */
  col *= 1. - .45 * (1. - smoothstep(.75, 1.5, f)) * a;                                        /* mørke søkk mellom bulene */
  col += uRimC * uRimK * uLiC * pow(max(dot(N, Rv), 0.), 2.) * (1.2 - thick) * .55;            /* stedets kantlys bakfra: en kald rand der røyken er tynn */
  col += uKeyC * uLiC * uGjen * max(-Lk.z, 0.) * (1. - .8 * thick) * (.55 + .45 * bil);          /* lyset bak går gjennom tynt støv og damp: hele sløret lyser svakt mot lyset */
  col += uRndC * uRnd * (1. - smoothstep(.0, .5, thick)) * a;                                   /* en smal, lys rand (mørk kraft: kjernen leses fordi randen lyser) */
  vec3 pv = vec3(vV.xy, vV.z + vR.x * .5 * bul);
  col += slLys(N, vL0, uFxL[0], uFxLC[0], pv, thick) + slLys(N, vL1, uFxL[1], uFxLC[1], pv, thick) + slLys(N, vL2, uFxL[2], uFxLC[2], pv, thick);
  col += uHotC * pow(max(1. - k * uHotK, 0.), 2.) * (.35 + .65 * clamp(.5 - q.y * .6, 0., 1.)) * (.4 + .6 * thick) * vR.y;   /* ung røyk over ild gløder nedenfra */
  col = mix(col, uFogC, fogK(vWc));
  gl_FragColor = vec4(col * A, A); }`;
  FX.SLOR = {
    royk: { modus: 'soyle', n: 26, liv: [5, 9], str: [0.6, 1.2], opp: 2.6, brems: 1.6, spre: 0.2, tg: 1.3, rull: 0.9, farge: '#77706c', skygge: '#1e1c1e', kjerne: 0.22, alb: 0.75, a: 0.92, tett: 1.55, taer: 1.9, kant: 0.4, frekv: 0.27, vri: 0.75, bule: 1.5 },
    damp: { gjen: 0.5, modus: 'soyle', n: 20, liv: [2.5, 5], str: [0.5, 0.95], opp: 2.2, brems: 1.2, spre: 0.26, tg: 0.9, rull: 0.7, farge: '#e2e8f0', skygge: '#7c8794', kjerne: 0.8, alb: 1, a: 0.5, tett: 1.3, taer: 2, kant: 0.6, frekv: 0.25, vri: 0.8, bule: 1 },
    stov: { gjen: 0.4, modus: 'kast', n: 18, liv: [4, 8], str: [0.7, 1.5], fart: [2, 7], drag: 1.6, opp: 0.25, tg: 1.6, rull: 0.6, farge: '#a69a8a', skygge: '#3a342e', kjerne: 0.45, alb: 0.6, a: 0.72, tett: 1.45, taer: 1.9, kant: 0.48, frekv: 0.27, vri: 0.75, bule: 1.2 },
    skodde: { gjen: 0.5, modus: 'drift', n: 24, liv: [9, 16], str: [3, 6], boks: [40, 3, 40], rull: 0.05, farge: '#9aa6b4', skygge: '#3c4654', kjerne: 0.85, alb: 0.9, a: 0.3, tett: 1.2, taer: 1.5, kant: 0.8, frekv: 0.2, vri: 0.8, bule: 0.6, myk: 0.9 },
    fokk: { gjen: 0.5, modus: 'drift', n: 26, liv: [3, 6], str: [1.2, 2.6], boks: [36, 2.4, 30], rull: 0.1, strekk: 2.2, farge: '#f2f6fc', skygge: '#8a9ab8', kjerne: 0.9, alb: 1, a: 0.42, tett: 1.2, taer: 2, kant: 0.7, frekv: 0.24, vri: 0.8, bule: 0.7, myk: 0.8 },
    blekk: { modus: 'bakke', n: 26, liv: [7, 12], str: [0.8, 1.6], R: 9, tf: 2.2, reis: 0.6, farge: '#0c0a12', skygge: '#020204', kjerne: 0.2, alb: 0.2, rand: 0.5, randf: '#8a6cff', a: 0.96, tett: 1.8, taer: 1.5, kant: 0.26, frekv: 0.26, vri: 0.7, bule: 1.2 },
    aske: { modus: 'soyle', n: 30, liv: [7, 12], str: [0.9, 1.7], opp: 4.5, brems: 2.2, spre: 0.16, tg: 1.5, rull: 0.8, farge: '#4c4644', skygge: '#0e0c0e', kjerne: 0.15, alb: 0.7, a: 0.96, tett: 1.7, taer: 1.8, kant: 0.36, frekv: 0.28, vri: 0.75, bule: 1.7 },
  };
  TOOLS.slor = (F, T, S) => (navn, o) => { if (navn && typeof navn !== 'string') { o = navn; navn = null; } o = Object.assign({}, navn ? FX.SLOR[navn] : null, o || {});
    const n = max(1, o.n || 20), m0 = max(1, Math.ceil(n * min(1, F.q))), r = rng((o.seed || 1) * 104729 + 7), modus = o.modus || 'soyle', liv = o.liv || [4, 8], str = o.str || [0.5, 1];
    const Rn = []; for (let i = 0; i < n; i++) Rn.push({ ph: (i + r()) / n, life: mix(liv[0], liv[1], r()), sz: mix(str[0], str[1], r() * r()), a: r() * TAU, u: r(), u2: r(), u3: r(), s: r(), sgn: r() < 0.5 ? -1 : 1, d: null });
    const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4), geo = QUAD(T), bA = new T.InstancedBufferAttribute(A, 4), bB = new T.InstancedBufferAttribute(B, 4), bC = new T.InstancedBufferAttribute(C, 4);
    for (const b of [bA, bB, bC]) b.setUsage(T.DynamicDrawUsage); geo.setAttribute('aA', bA); geo.setAttribute('aB', bB); geo.setAttribute('aC', bC); geo.instanceCount = 0;
    const nr = o.naer || [0.6, 2.4], u = { uLiC: uv(col3(T, o.farge || '#888888')), uSkC: uv(col3(T, o.skygge || '#222222')), uHotC: uv(col3(T, o.hot || '#000000')), uHotK: uv(o.hotk || 3), uRndC: uv(col3(T, o.randf || '#ffffff')), uRnd: uv(o.rand || 0), uCoreK: uv(o.kjerne == null ? 0.4 : o.kjerne), uAlb: uv(o.alb == null ? 1 : o.alb),
      uGain: uv(o.tett || 1.6), uErode: uv(o.taer == null ? 1.2 : o.taer), uEdge: uv(o.kant || 0.3), uFreq: uv(o.frekv || 0.34), uWarp: uv(o.vri == null ? 0.34 : o.vri), uBump: uv(o.bule == null ? 1.3 : o.bule), uSoftK: uv(o.myk || 0.55), uA: uv(o.a == null ? 0.8 : o.a), uNear: uv(new T.Vector2(nr[0], nr[1])), uLobe: uv(o.buler == null ? 0.8 : o.buler), uGjen: uv(o.gjen == null ? 0.12 : o.gjen) };
    const lag = o.lag == null ? 2 : o.lag, mesh = new T.Mesh(geo, F.mat(VS_SLOR, FS_SLOR, u, { lag })); F.inn(mesh, lag, o.orden == null ? 20 : o.orden);
    const R = OBJ(mesh, u), st = { t0: o.t0 == null ? (modus === 'kast' || modus === 'bakke' ? -1e5 : -1e3) : o.t0, t1: 1e9, kilde: o.kilde || [0, 0, 0], vind: o.vind || [0, 0, 0], k: 1 };
    R.t0 = t => { st.t0 = t; return R; }; R.stopp = t => { st.t1 = t; return R; }; R.st = st; R.fyll = 0;
    const src = t => typeof st.kilde === 'function' ? st.kilde(t) : st.kilde, dir = v3n(o.dir || [0, 1, 0]), ta = abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = v3n([dir[1] * ta[2] - dir[2] * ta[1], dir[2] * ta[0] - dir[0] * ta[2], dir[0] * ta[1] - dir[1] * ta[0]]), e2 = [dir[1] * e1[2] - dir[2] * e1[1], dir[2] * e1[0] - dir[0] * e1[2], dir[0] * e1[1] - dir[1] * e1[0]];
    const env = (k, ki, ko) => sm5(k / ki) * (1 - sm5((k - ko) / (1 - ko))), tg = o.tg || 1.4, tv = o.tv || 1.5, rull = o.rull == null ? 0.8 : o.rull, bue = o.bue || [0, TAU], boks = o.boks || [30, 3, 30], midt = o.midt || [0, 1.5, 0], L = [];
    F.pre.push(cam => { const t = F.t, W = st.vind, e = cam.matrixWorldInverse.elements, pe = cam.projectionMatrix.elements, cp = cam.position, sx = pe[0], sy = pe[5]; L.length = 0; let area = 0;
      if (!mesh.visible) return;
      for (let i = 0; i < m0; i++) { const q = Rn[i]; let tau, k, p, rad, rot, al = 1, hot = 0, vx = 0, vy = 0, vz = 0;
        if (modus === 'soyle') { const cy = (t - st.t0) / q.life + q.ph, k0 = cy - floor(cy); tau = k0 * q.life; const tb = t - tau; if (tb < st.t0 || tb > st.t1) continue; k = k0;
          const s0 = src(tb), br = o.brems || 1.5, z = (o.opp || 2) * br * (Math.sqrt(1 + 2 * tau / br) - 1), wk = tau - tv * (1 - Math.exp(-tau / tv)), sp = (o.spre == null ? 0.2 : o.spre) * z * Math.sqrt(q.u), r0 = (o.r0 || 0) * Math.sqrt(q.u2);
          p = [s0[0] + cos(q.a) * (sp + r0) + W[0] * wk + dir[0] * z * (dir[1] < 0.99 ? 1 : 0), s0[1] + (dir[1] >= 0.99 ? z : dir[1] * z) + W[1] * wk, s0[2] + sin(q.a) * (sp + r0) + W[2] * wk + dir[2] * z * (dir[1] < 0.99 ? 1 : 0)];
          rad = q.sz * Math.sqrt(1 + tau / tg); rot = q.a * 3 + q.sgn * rull * br * Math.log(1 + tau / br); al = env(k, 0.07, 0.35); hot = 1; vx = W[0]; vy = (o.opp || 2) / Math.sqrt(1 + 2 * tau / br); vz = W[2]; }
        else if (modus === 'kast') { tau = t - st.t0 - q.u3 * 0.18; if (tau < 0 || tau > q.life) continue; k = tau / q.life; const s0 = src(st.t0), sp = o.spre == null ? PI : o.spre, ct = 1 - q.u * (1 - cos(min(sp, PI))), sn = Math.sqrt(max(0, 1 - ct * ct));
          const d = [0, 1, 2].map(j => dir[j] * ct + (e1[j] * cos(q.a) + e2[j] * sin(q.a)) * sn), fv = o.fart || [2, 6], v0 = mix(fv[0], fv[1], q.u2), dg = o.drag || 1.5, s = v0 * (1 - Math.exp(-dg * tau)) / dg, lift = (o.opp || 0) * (tau - (1 - Math.exp(-tau))), wk = tau - tv * (1 - Math.exp(-tau / tv));
          p = [s0[0] + d[0] * s + W[0] * wk, max(s0[1] + d[1] * s + lift + W[1] * wk, (o.gulv == null ? -1e5 : o.gulv) + q.sz * 0.4), s0[2] + d[2] * s + W[2] * wk]; rad = q.sz * (0.45 + 0.55 * (1 - Math.exp(-tau * 6))) * Math.sqrt(1 + tau / tg);
          rot = q.a * 3 + q.sgn * rull * Math.log(1 + tau * 2); al = env(k, 0.03, 0.3); hot = 1; const ve = v0 * Math.exp(-dg * tau); vx = d[0] * ve + W[0]; vy = d[1] * ve; vz = d[2] * ve + W[2]; }
        else if (modus === 'bakke') { tau = t - st.t0 - q.u3 * 0.25; if (tau < 0 || tau > q.life) continue; k = tau / q.life; const s0 = src(st.t0), an = mix(bue[0], bue[1], q.ph) + (q.u - 0.5) * 0.25, lobe = 1 + 0.16 * sin(3 * an + q.s * 6) + 0.09 * sin(7 * an + 2), tf = o.tf || 1.6, uf = q.u2 < 0.72 ? 0.84 + 0.16 * q.u2 / 0.72 : 0.3 + 0.54 * (q.u2 - 0.72) / 0.28;   /* de fleste flakene er fronten, resten henger igjen bak den */
          const Rr = (o.R || 8) * lobe * uf * (1 - Math.exp(-tau / tf)), rs = (o.reis || 0) * (0.15 + 0.85 * q.u3 * q.u3) * (1 - Math.exp(-tau / (o.tr || 1.2))) - (o.synk || 0) * max(0, tau - 2.5), wk = max(0, tau - tf); rad = q.sz * (0.5 + (1 - Math.exp(-tau / tg)));
          p = [s0[0] + cos(an) * Rr + W[0] * wk, s0[1] + rad * 0.5 + max(rs, 0) + W[1] * wk, s0[2] + sin(an) * Rr + W[2] * wk]; rot = q.a * 3 - (sin(an) * (cp[0] - s0[0]) - cos(an) * (cp[2] - s0[2]) > 0 ? 1 : -1) * Rr / max(q.sz, 0.3) * 0.5;   /* ruller som et hjul den veien fronten går */
          al = env(k, 0.04, 0.4); if (o.tang) { vx = -sin(an) * 4; vz = cos(an) * 4; } else { const ve = (o.R || 8) * lobe * uf * Math.exp(-tau / tf) / tf; vx = cos(an) * ve; vz = sin(an) * ve; } }   /* tang: flakene er valker langs fronten */
        else if (modus === 'drift') { const cy = (t - st.t0) / q.life + q.ph, k0 = cy - floor(cy), gen = floor(cy); k = k0; tau = k0 * q.life; const h = (a, b) => { const x = sin((i * 127.1 + gen * 311.7 + a * 74.7) + b) * 43758.5453; return x - floor(x); };
          const cx = o.foelg ? cp.x + midt[0] : midt[0], cz = o.foelg ? cp.z + midt[2] : midt[2], wrap = (v, c, s) => ((v - c + s / 2) % s + s) % s - s / 2 + c;
          p = [wrap(h(1, 0) * boks[0] + W[0] * t, cx, boks[0]), midt[1] + (h(2, 1) - 0.5) * boks[1] + W[1] * tau, wrap(h(3, 2) * boks[2] + W[2] * t, cz, boks[2])]; rad = q.sz * (0.8 + 0.4 * k); rot = q.a * 3 + q.sgn * rull * tau;
          const ex = abs(p[0] - cx) / (boks[0] / 2), ez = abs(p[2] - cz) / (boks[2] / 2); al = env(k, 0.25, 0.6) * (1 - seg(max(ex, ez), 0.8, 1)); vx = W[0]; vy = W[1]; vz = W[2]; }
        else { tau = t - st.t0; const g = o.sted(i, tau, t, q); if (!g) continue; p = g.p; rad = g.r; rot = g.rot || 0; al = g.a == null ? 1 : g.a; k = g.k || 0; }
        if (!(al > 0.003) || !(rad > 0)) continue;
        const zv = -(e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]); if (zv < nr[0] - rad) continue;
        let sxk = 1, ang = 0; const sk = o.strekk || o.tang; if (sk) { const ux = e[0] * vx + e[4] * vy + e[8] * vz, uy = e[1] * vx + e[5] * vy + e[9] * vz, sp = Math.hypot(ux, uy); sxk = 1 + sk * min(1, sp / 4); ang = Math.atan2(uy, ux); }
        const zz = max(zv, 0.3), ar = min(1, rad * sx / zz * sxk) * min(1, rad * sy / zz); area += ar; L.push([zv, p[0], p[1], p[2], rad, rot, al, k, q.s, sxk, ang, hot]); }
      L.sort((a, b) => b[0] - a[0]); const tak = (o.tak || 2.5) * F.q, ks = area > tak ? Math.sqrt(tak / area) : 1; R.fyll = area;   /* taket: over det krymper flakene mykt */
      for (let j = 0; j < L.length; j++) { const g = L[j]; A.set([g[1], g[2], g[3], g[4] * mix(1, ks, 0.6)], j * 4); B.set([g[5], g[6] * st.k * mix(1, ks, 0.5), g[7], g[8]], j * 4); C.set([g[9], g[10], g[11], 0], j * 4); }
      geo.instanceCount = L.length; bA.needsUpdate = bB.needsUpdate = bC.needsUpdate = true; });
    return R; };

  /* TEPPET (F.teppe): skodde og dis som ligger som et lag over bakken, regnet per bildepunkt langs siktet (ikke flater): hvor langt strålen går gjennom laget mellom
     y og y + hoyde før den treffer noe tett, ganget med støy som driver med vinden. Laget er tettest nederst, det blir tettere jo flatere vi ser langs det, kameraet kan
     stå inne i det, og alt som står i det (figuren, søyler), forsvinner gradvis nedover: føttene blir borte, og det fjerne får luft foran seg. Kassas lys gløder i disen.
     o = { y, hoyde, farge, skygge, a (tetthet per enhet), vind: [x, z], frekv, hull (0–1: hvor mye som er åpent), topp (hvor ujevn overkanten er, enheter), langt
     (avstanden der disen er på sitt tetteste), orden }. Én flate over hele bildet: det dyreste i kassa per bildepunkt, så bruk ett teppe per scene. */
  const VS_TEPPE = `varying vec3 vDir; void main(){ vec3 v = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.); vDir = (transpose(mat3(viewMatrix)) * v); gl_Position = vec4(position.xy, 0., 1.); }`;
  const FS_TEPPE = `varying vec3 vDir; uniform sampler2D uTex; uniform vec3 uLiC, uSkC; uniform float uA, uFreq, uHull, uY0, uH, uTopp, uLangt, uFxT; uniform vec2 uVind;
${CO}
${DEP}
${LYS}
float tpDen(vec3 p, vec2 d){ vec2 w = p.xz; float n1 = texture2D(uTex, w * uFreq + d).r, n2 = texture2D(uTex, w * uFreq * 2.9 - d * 1.7 + .37).g; float top = uY0 + uH - uTopp * (1. - n1), hk = clamp((top - p.y) / max(uH, 1e-3), 0., 1.);
  return smoothstep(uHull - .25, uHull + .3, n1 * .62 + n2 * .38) * hk * (.4 + .6 * hk); }
void main(){ float zs = min(fxScene(), uNF.y * .6); vec3 o = cameraPosition, d = vDir; float sa = 0., sb = zs;
  if (abs(d.y) > 1e-5) { float s0 = (uY0 - o.y) / d.y, s1 = (uY0 + uH - o.y) / d.y; sa = max(min(s0, s1), 0.); sb = min(max(s0, s1), zs); } else if (o.y < uY0 || o.y > uY0 + uH) discard;
  if (sb <= sa) discard; float len = (sb - sa) * length(d); vec2 dr = uVind * uFxT * uFreq;
  vec3 p1 = o + d * mix(sa, sb, .28), p2 = o + d * mix(sa, sb, .72); float den = .5 * (tpDen(p1, dr) + tpDen(p2, dr));
  float A = (1. - exp(-den * uA * len)) * smoothstep(.2, 1.6, sb) ; A *= mix(1., .0, smoothstep(uLangt, uLangt * 2.6, sa * length(d))); if (A < .004) discard;
  vec3 pm = o + d * mix(sa, sb, .5), col = mix(uSkC, uLiC, .3 + .7 * den) * (uShC * .9 + uKeyC * .55) + (fxLys(p1) + fxLys(p2)) * .5 * uLiC * 1.3;
  col = mix(col, uFogC, fogK(pm) * .7);
  gl_FragColor = vec4(col * A, A); }`;
  TOOLS.teppe = (F, T, S) => o => { o = o || {}; const vi = o.vind || [0.4, 0.15];
    const u = { uLiC: uv(col3(T, o.farge || '#aab4c4')), uSkC: uv(col3(T, o.skygge || '#39424f')), uA: uv(o.a == null ? 0.12 : o.a), uFreq: uv(o.frekv || 0.03), uHull: uv(o.hull == null ? 0.42 : o.hull), uY0: uv(o.y || 0), uH: uv(o.hoyde || 1.4), uTopp: uv(o.topp == null ? 0.6 : o.topp), uLangt: uv(o.langt || 60), uVind: uv(new T.Vector2(vi[0], vi[1])) };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = new T.Mesh(g, F.mat(VS_TEPPE, FS_TEPPE, u, { lag: 2 })); F.inn(m, 2, o.orden == null ? 10 : o.orden); return OBJ(m, u); };

  /* VEGGEN (F.vegg): en sammenhengende vegg av støv, snø, sprøyt eller dis langs en bue (en front som går ut, en skyvegg, en frostfront). Tre lag bak hverandre gir
     tykkelse, toppen er tæret og ujevn, foten er tett og mørk, og lyset bak går gjennom toppen. Veggen tones mykt ut mot alt tett, så den står foran beina på
     figuren på nærsida og bak den på bortsida. Arten gir radien og høyden for hvert bilde (rene funksjoner av tiden): V.sett2(R, H, a, alder).
     o = { p: [x, y, z], bue: [fra, til], R0 (målestokken for mønsteret), farge, skygge, a, frekv, taer, gjen, len (hvor mye toppen heller utover), seed, orden } */
  const VS_VEGG = `attribute vec3 aQ; varying vec3 vU, vW; varying float vZ; uniform vec3 uP; uniform vec2 uBue; uniform float uR, uH, uR0, uLean, uSeed;
void main(){ float an = mix(uBue.x, uBue.y, aQ.x), lay = aQ.z, lobe = 1. + .13 * sin(3. * an + uSeed) + .08 * sin(7. * an + 2. * uSeed) + .05 * sin(13. * an + 3. * uSeed);
  float H = uH * (1. - .2 * lay) * (.62 + .38 * (.5 + .5 * sin(5. * an + uSeed * 1.7 + lay * 2.)) + .16 * sin(11. * an + lay)), R = uR * lobe * (1. - .075 * lay) + uLean * aQ.y * aQ.y * H;
  vec3 p = uP + vec3(cos(an) * R, aQ.y * H, sin(an) * R); vW = p; vU = vec3(an * uR0 * .5, aQ.y, lay); vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_VEGG = `varying vec3 vU, vW; varying float vZ; uniform sampler2D uTex; uniform vec3 uLiC, uSkC; uniform float uA, uAge, uFreq, uErode, uGjen, uH, uSoftW; uniform vec2 uNear;
${CO}
${DEP}
${LYS}
void main(){ float h = vU.y, lay = vU.z, top = 1. - h; vec2 nu = vec2(vU.x * uFreq + lay * .37, h * uH * uFreq * 1.4 - uAge * .11 - lay * .23);
  vec4 n = texture2D(uTex, nu), n2 = texture2D(uTex, nu * 2.6 + vec2(.31 + uAge * .05, -uAge * .16)); float bil = n.g * .6 + n2.r * .4;
  float d = clamp(top * 1.7 * (1. - .25 * lay) - (1. - bil) * uErode * (1.35 - top) * (1. + .35 * uAge / (2. + uAge)) - h * h * h * .5, 0., 1.), a = smoothstep(0., .42, d);   /* veggen tæres mer med alderen */
  float A = a * uA * fxSoft(vZ, uSoftW) * smoothstep(uNear.x, uNear.y, vZ) * smoothstep(0., .04, h + .02); if (A < .004) discard;
  vec3 Lk = normalize((viewMatrix * vec4(uKey, 0.)).xyz); float thick = d * (.4 + .6 * top);
  float rel = smoothstep(.25, .75, n2.g) * .6 + .4 * bil;                                        /* relieffet: buler og søkk i veggen */
  vec3 col = mix(uSkC, uLiC, .15 + .6 * rel) * (uShC * .7 + uKeyC * (.12 + .4 * h * rel + .2 * rel) + .03);
  col *= mix(1., .32, thick * thick);                                                            /* mørk fot der veggen er tykk */
  col += uKeyC * uLiC * uGjen * max(-Lk.z, 0.) * (1. - .9 * thick) * (.15 + .85 * rel * rel) * (.35 + .65 * h);   /* lyset bak går gjennom den tynne toppen */
  col += fxLys(vW) * mix(uSkC, uLiC, .6) * (1. - .5 * thick);
  col = mix(col, uFogC, fogK(vW));
  gl_FragColor = vec4(col * A, A); }`;
  TOOLS.vegg = (F, T, S) => o => { o = o || {}; const N = Math.round((o.seg || 72) * (F.q < 0.8 ? 0.7 : 1)), M = 5, LAY = 3, pos = [], aq = [], idx = [], p = o.p || [0, 0, 0], bue = o.bue || [0, TAU];
    for (let l = 0; l < LAY; l++) { const b = pos.length / 3; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { pos.push(0, 0, 0); aq.push(i / N, j / M, l); }
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = b + j * (N + 1) + i, c = a + N + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aQ', new T.BufferAttribute(new Float32Array(aq), 3)); g.setIndex(idx);
    const nr = o.naer || [0.5, 2.5], u = { uP: uv(new T.Vector3(p[0], p[1], p[2])), uBue: uv(new T.Vector2(bue[0], bue[1])), uR: uv(0), uH: uv(0), uR0: uv(o.R0 || 10), uLean: uv(o.len == null ? 0.25 : o.len), uSeed: uv((o.seed || 1) * 1.37), uLiC: uv(col3(T, o.farge || '#a89c8c')), uSkC: uv(col3(T, o.skygge || '#3a342e')),
      uA: uv(0), uAge: uv(0), uFreq: uv(o.frekv || 0.07), uErode: uv(o.taer == null ? 1.25 : o.taer), uGjen: uv(o.gjen == null ? 0.45 : o.gjen), uSoftW: uv(o.myk || 0.7), uNear: uv(new T.Vector2(nr[0], nr[1])) };
    const m = new T.Mesh(g, F.mat(VS_VEGG, FS_VEGG, u, { lag: 2 })); F.inn(m, 2, o.orden == null ? 18 : o.orden); const R = OBJ(m, u), a0 = o.a == null ? 0.8 : o.a;
    R.sett2 = (rad, h, a, age) => { u.uR.value = rad; u.uH.value = h; u.uA.value = a0 * a; u.uAge.value = age || 0; m.visible = a > 0.004 && h > 0.01; return R; }; m.visible = false; return R; };

  /* =====================================================================================================================================================================
     3. RINGEN (F.ring): svaret på et brøl eller et stamp. En front som går ut i det arten står i, reiser en vegg og blir stående etterpå (FABLE.md, prinsipp 5: svaret
     er større enn slaget og varer lenger). Bygget av sløret ('bakke': flak som ruller utover langs bakken som valker, i lober, og bremser), korn som fronten sparker
     opp og kaster lavt utover, og en trykkbølge i lufta (R.sjokk(P) i filmens look: en ring som bryter bildet, lagt i bakkens perspektiv). Erstatter de hvite strekene.
       F.ring(i | null, o) → { front, rusk, t0(t), sjokk(P, styrke), o3 }.  i = det arten står i: 'stov', 'vann', 'sno', 'dis', 'glod'.
       o = { p: [x, y, z], R: hvor langt fronten når, hoyde: veggen, tf: s til fronten har gått 63 % (større = tyngre og større), bue: [fra, til] radianer (en vifte i
             stedet for en hel ring), vind, t0, n, nr (antall korn), farge, skygge, liv } */
  FX.RING = {
    stov: { sl: { farge: '#9a8e80', skygge: '#2e2924', kjerne: 0.6, alb: 0.6, a: 0.78, gjen: 0.42 }, ko: 'grus' },
    vann: { sl: { farge: '#dbe8f2', skygge: '#6f8496', kjerne: 0.8, alb: 1, a: 0.6, taer: 2.1, kant: 0.6 }, ko: { slag: 'draape', farger: ['#f4fbff', '#cfe2f0', '#9db8cc', '#56708a'], lys: 1.6, str: [0.03, 0.09], a: 0.8, g: 9.8, drag: 0.5, strekk: 0.04, liv: [1, 2.4] } },
    sno: { sl: { farge: '#f4f8ff', skygge: '#92a4c4', kjerne: 0.9, alb: 1, a: 0.6, taer: 2, kant: 0.6, strekk: 1.2 }, ko: { slag: 'sno', farger: ['#ffffff', '#eef4fc', '#c4d2e6', '#8a9ab4'], lys: 1.2, str: [0.03, 0.08], a: 0.9, g: 2.5, drag: 1.4, strekk: 0.04, liv: [1.6, 3.6], turb: [0.4, 0.4, 0.4, 0.5] } },
    dis: { sl: { farge: '#a8b4c4', skygge: '#465264', kjerne: 0.85, alb: 0.9, a: 0.45, taer: 2, kant: 0.8 }, ko: null },
    glod: { sl: { farge: '#5a4a44', skygge: '#140e0c', kjerne: 0.2, alb: 0.8, a: 0.9, hot: '#ff5a14', hotk: 2.2 }, ko: 'gnister' },
  };
  TOOLS.ring = (F, T, S) => (navn, o) => { if (navn && typeof navn !== 'string') { o = navn; navn = null; } o = o || {}; const M = FX.RING[navn || 'stov'] || FX.RING.stov, p = o.p || [0, 0, 0], RR = o.R || 12, tf = o.tf || 1.5, h = o.hoyde == null ? RR * 0.16 : o.hoyde, bue = o.bue || [0, TAU];
    const liv = o.liv || [7, 11], vegg = F.vegg(Object.assign({ p, bue, R0: RR, seed: o.seed || 3 }, M.sl, o.farge ? { farge: o.farge } : null, o.skygge ? { skygge: o.skygge } : null, { a: (M.sl.a || 0.8) * 1.05 }));
    const front = F.slor('stov', Object.assign({ tett: 1.1, taer: 2.2, kant: 0.6, modus: 'bakke', n: o.n || 22, seed: o.seed || 3, kilde: p, R: RR * 0.98, tf, reis: h * 0.55, tr: tf * 0.9, synk: h * 0.03, bue, liv, str: [RR * 0.045, RR * 0.08], tg: tf * 1.4, vind: o.vind || [0, 0, 0], t0: o.t0, rull: 0.5, tak: 3 }, M.sl, o.farge ? { farge: o.farge } : null, o.skygge ? { skygge: o.skygge } : null));
    let rusk = null; if (M.ko && o.rusk !== 0) { const k = typeof M.ko === 'string' ? Object.assign({}, FX.KORN[M.ko]) : M.ko, vf = RR / tf;
      rusk = F.korn(null, Object.assign({}, k, { n: o.nr || 130, seed: (o.seed || 3) + 5, str: [RR * 0.004, RR * 0.016], pot: 2.2, kilde: { p, r: [RR * 0.1, 0.1, RR * 0.1], form: 'ring' }, fart: { dir: [0, 1, 0], v: [vf * 0.1, vf * 0.5], spre: 0.5, ut: vf * 0.75 }, gulv: p[1], sprett: 0.25, skli: 1.2, t0: o.t0, b: [0, 0.12] })); }
    const G = { front, rusk, vegg, p, R: RR, tf, t0v: o.t0 == null ? -1e5 : o.t0 };
    G.t0 = t => { G.t0v = t; front.t0(t); if (rusk) rusk.t0(t); return G; };
    /* veggen for dette bildet: fronten går ut og bremser, veggen reiser seg litt etter, og så synker og tynnes den sakte mens den blir stående */
    F.pre.push(() => { const a = F.t - G.t0v, L = liv[1]; if (a < 0 || a > L || !front.o3.visible) { vegg.o3.visible = false; return; } const W = o.vind || [0, 0, 0], wk = max(0, a - tf);
      vegg.u.uP.value.set(p[0] + W[0] * wk, p[1], p[2] + W[2] * wk); vegg.sett2(RR * (1 - Math.exp(-a / tf)), h * (1 - Math.exp(-a / (tf * 0.55))) * (1 - 0.45 * sm5((a - 2.2) / (L - 2.2))), sm5(a / 0.12) * (1 - sm5((a - L * 0.22) / (L * 0.6))), a); });
    /* Trykkbølga: en ring som bryter bildet (fxgl P.shock), flatt som bakken sett fra kameraet. Kalles i filmens look (kameraet for bildet er satt). k = styrken i piksler. */
    G.sjokk = (P, k) => { const a = F.t - G.t0v, d = 0.9 * tf; if (a < 0 || a > d) return; const u = a / d, r = RR * 1.25 * (1 - Math.exp(-a / (tf * 0.45))), c = K.proj(p[0], p[1], p[2]), cp = K.camPos(), dx = cp.x - p[0], dz = cp.z - p[2], dl = Math.hypot(dx, dz) || 1;
      const s1 = K.proj(p[0] - dz / dl * r, p[1], p[2] + dx / dl * r), s2 = K.proj(p[0] + dx / dl * min(r, dl * 0.8), p[1], p[2] + dz / dl * min(r, dl * 0.8)); if (!(c.z < 1) || !(s1.z < 1)) return;
      const rx = Math.hypot(s1.x - c.x, s1.y - c.y), ry = s2.z < 1 ? abs(s2.y - c.y) * r / min(r, dl * 0.8) : rx * 0.3; (P.shock || (P.shock = [])).push({ x: c.x, y: c.y, r: rx, w: 10 + 26 * u, a: (k == null ? 14 : k) * (1 - u) * (1 - u), sy: c01(ry / max(rx, 1)) || 0.3 }); };
    return G; };

  /* =====================================================================================================================================================================
     4. BRUDD (F.brudd): stein, is og glass som brytes i ujevne biter med bruddflater.
     Kilden (en blokk, en søyle, en helle, en rute) deles på forhånd i celler (Voronoi: hver bit er alt som ligger nærmest sitt frø, skåret ut av kilden med plan), så
     bitene passer nøyaktig sammen: før bruddet ER de kilden, uten sømmer. Flere frø nær treffpunktet gir små biter der og store lenger unna (potensloven kommer av
     seg selv, lava_stein.md 16), og de minste er korn (grus) og støv (slør) som følger med. Bruddflatene (de nye flatene inni) har sin egen, friskere farge.
     Forløpet: sprekkene kommer i sprang fra treffet (hvert sprang på ett bilde, lava_stein.md 15) og kan lyse i artens farge, så slipper bitene: kast, to små sprett
     (Rn 0,3–0,4) og rulling til ro, alt regnet fra tiden i skyggeleggeren. Biter kan henge (løftes og sveve, psykisk kraft) før de slippes eller kastes.
       F.brudd(o) → { o3, u, sett, t0(t): slippet, sprekk(t): når sprekkene starter, heng(løft, uro, slipp etter s), biter: [{ c, r, v, land: [t, x, z] }] }
       o = { form: [b, h, d] (en blokk) eller { r, h, kanter } (en søyle), at: [x, y, z] (midten), rot: [x, y, z], n (antall biter), seed, treff: [x, y, z] (i verden),
             tett (0–1: hvor mye av frøene som samles ved treffet), kraft (fart ut fra treffet), opp, spinn, g, gulv, fest: y (biter med midten under står igjen),
             stoff: 'stein' | 'is' | 'glass' | 'krystall' | 'lava' eller { a, b, f (bruddflaten), gloss, is, hot, hotf }, sprekkf (fargen sprekkene lyser i), pix: 1 = i
             figurens piksler (lag 1), stov: 0 = uten støvsky, grus: 0 = uten korn, land: 0 = uten støv der de store lander } */
  FX.STOFF = { stein: { a: '#26262d', b: '#44444d', f: '#807e84', gloss: 0.06, is: 0 }, is: { a: '#6a9cc6', b: '#a4c8e6', f: '#eef7ff', gloss: 0.9, is: 0.7 }, glass: { a: '#08080c', b: '#14141c', f: '#343446', gloss: 1.3, is: 0.3 },
    krystall: { a: '#4c2470', b: '#a456cc', f: '#f2ccff', gloss: 1.1, is: 0.6 }, lava: { a: '#1a1210', b: '#30221c', f: '#3c2820', gloss: 0.05, is: 0, hot: 1, hotf: '#ff8a2a' } };
  /* Skjærer en konveks kropp (flater med hjørner) med planet n · x = d og beholder siden n · x ≤ d. Snittet blir en ny flate (cut: 1 = bruddflate). */
  const clipBody = (faces, n, d) => { let all = true, none = true; for (const f of faces) for (const q of f.v) { const s = n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - d; if (s > 1e-7) all = false; if (s < -1e-7) none = false; } if (all) return faces; if (none) return [];
    const out = [], cap = [];
    for (const f of faces) { const P = f.v, m = P.length, np = []; for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m], da = n[0] * a[0] + n[1] * a[1] + n[2] * a[2] - d, db = n[0] * b[0] + n[1] * b[1] + n[2] * b[2] - d;
        if (da <= 0) np.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const k = da / (da - db), x = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; np.push(x); cap.push(x); } }
      if (np.length >= 3) out.push({ v: np, n: f.n, cut: f.cut }); }
    if (cap.length >= 3) { const c = [0, 0, 0]; for (const q of cap) { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; } c[0] /= cap.length; c[1] /= cap.length; c[2] /= cap.length;
      const ta = abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = v3n([n[1] * ta[2] - n[2] * ta[1], n[2] * ta[0] - n[0] * ta[2], n[0] * ta[1] - n[1] * ta[0]]), w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      const L = cap.map(q => [Math.atan2((q[0] - c[0]) * w[0] + (q[1] - c[1]) * w[1] + (q[2] - c[2]) * w[2], (q[0] - c[0]) * u[0] + (q[1] - c[1]) * u[1] + (q[2] - c[2]) * u[2]), q]).sort((a, b) => a[0] - b[0]), V = [];
      for (const [, q] of L) { const l = V[V.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1], q[2] - l[2]) > 1e-5) V.push(q); } if (V.length >= 3) out.push({ v: V, n: n.slice(), cut: 1 }); }
    return out; };
  const boxBody = (w, h, d) => { const x = w / 2, y = h / 2, z = d / 2; return [{ v: [[x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]], n: [1, 0, 0] }, { v: [[-x, -y, z], [-x, y, z], [-x, y, -z], [-x, -y, -z]], n: [-1, 0, 0] }, { v: [[-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]], n: [0, 1, 0] },
    { v: [[-x, -y, z], [-x, -y, -z], [x, -y, -z], [x, -y, z]], n: [0, -1, 0] }, { v: [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], n: [0, 0, 1] }, { v: [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]], n: [0, 0, -1] }].map(f => (f.cut = 0, f)); };
  const prismBody = (r, h, nk) => { const F2 = [], y = h / 2, top = [], bot = []; for (let i = 0; i < nk; i++) { const a0 = i / nk * TAU, a1 = (i + 1) / nk * TAU, am = (a0 + a1) / 2; F2.push({ v: [[cos(a0) * r, -y, sin(a0) * r], [cos(a0) * r, y, sin(a0) * r], [cos(a1) * r, y, sin(a1) * r], [cos(a1) * r, -y, sin(a1) * r]], n: [cos(am), 0, sin(am)], cut: 0 }); top.push([cos(a0) * r, y, sin(a0) * r]); bot.unshift([cos(a0) * r, -y, sin(a0) * r]); }
    F2.push({ v: top, n: [0, 1, 0], cut: 0 }, { v: bot, n: [0, -1, 0], cut: 0 }); return F2; };
  FX.celler = (body, seeds) => seeds.map((s, i) => { let f = body; for (let j = 0; j < seeds.length && f.length; j++) { if (j === i) continue; const o = seeds[j], n = v3n([o[0] - s[0], o[1] - s[1], o[2] - s[2]]), m = [(o[0] + s[0]) / 2, (o[1] + s[1]) / 2, (o[2] + s[2]) / 2]; f = clipBody(f, n, n[0] * m[0] + n[1] * m[1] + n[2] * m[2]); } return f; }).filter(f => f.length >= 4);
  const VS_BRUDD = `attribute vec4 aC, aV, aW, aI; attribute vec2 aE; varying vec3 vW, vN, vO; varying vec4 vI; varying vec3 vE;
uniform float uFxT, uT0, uTc, uSpread, uG, uFloor, uRn, uRt; uniform vec4 uHang;
vec3 rotAx(vec3 v, vec3 ax, float a){ float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); }
void main(){ float tau = uFxT - uT0 - aV.w, sd = aI.x, ang = 0.; vec3 c = aC.xyz, loc = position - c, p = c, v = aV.xyz;
  if (uHang.x > 0. && aV.w < 1e8) { float ta = clamp(uFxT - uT0 + uHang.w - aV.w * 4., 0., uHang.w), e = 1. - exp(-ta * 1.3);   /* henger: løftes fra uHang.w sekunder før slippet og svever urolig */
    c += vec3(0., uHang.x * e * (.3 + .7 * sd), 0.) + vec3(sin(ta * .7 + sd * 20.), sin(ta * .9 + sd * 31.), cos(ta * .6 + sd * 11.)) * uHang.y * e; ang = aW.w * .1 * ta; p = c; }
  if (tau > 0. && aV.w < 1e8) { float g = uG, fl = uFloor + aC.w * .42, h0 = max(c.y - fl, 0.), t1 = (v.y + sqrt(v.y * v.y + 2. * g * h0)) / g;
    if (tau < t1) { p = c + v * tau; p.y -= .5 * g * tau * tau; ang += aW.w * tau; }
    else { vec3 p1 = c + v * t1; p1.y = fl; float vy1 = max(-(v.y - g * t1), 0.) * uRn, t2 = 2. * vy1 / g, s = tau - t1; vec2 vh1 = v.xz * uRt;
      if (s < t2) { p = p1 + vec3(vh1.x, 0., vh1.y) * s; p.y = fl + vy1 * s - .5 * g * s * s; ang += aW.w * (t1 + .55 * s); }
      else { vec3 p2 = p1 + vec3(vh1.x, 0., vh1.y) * t2; float vy2 = vy1 * uRn, t3 = 2. * vy2 / g, s2 = s - t2; vec2 vh2 = vh1 * uRt;
        if (s2 < t3) { p = p2 + vec3(vh2.x, 0., vh2.y) * s2; p.y = fl + vy2 * s2 - .5 * g * s2 * s2; ang += aW.w * (t1 + .55 * t2 + .3 * s2); }
        else { float s3 = s2 - t3, kd = 2.4, ds = (1. - exp(-kd * s3)) / kd; vec2 vh3 = vh2 * uRt; p = p2 + vec3(vh2.x, 0., vh2.y) * t3 + vec3(vh3.x, 0., vh3.y) * ds; p.y = fl; ang += aW.w * (t1 + .55 * t2 + .3 * t3) + sign(aW.w) * length(vh3) * ds / max(aC.w, .06); } } } }
  vec3 q = p + rotAx(loc, aW.xyz, ang); vN = rotAx(normal, aW.xyz, ang); vO = position; vW = q; vI = vec4(sd, aI.y, max(tau, 0.), step(aI.w * uSpread, uFxT - uTc)); vE = vec3(aE, aV.w < 1e8 ? 1. : 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`;
  const FS_BRUDD = `varying vec3 vW, vN, vO; varying vec4 vI; varying vec3 vE; uniform vec3 uA, uB, uF, uCrkC, uHotC; uniform float uGloss, uIce, uCrk, uHot, uHotT, uId, uCw;
${CO}
${LYS}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float sd = vI.x, cut = vI.y, n1 = vn3(vO * 1.7 + sd * 3.), n2 = vn3(vO * 7.3), n3 = vn3(vO * 19.);
  vec3 base = mix(mix(uA, uB, smoothstep(.3, .7, n1 * .7 + n2 * .3)) * (.8 + .3 * n3), uF * (.78 + .3 * n2 + .12 * n3), cut);
  float dk = dot(N, uKey), tone = smoothstep(-.25, .9, dk), fr = pow(1. - max(dot(N, V), 0.), 4.);
#ifdef PIX
  tone = tone3(dk, -.1, .45);
#endif
  vec3 lsum = vec3(0.), spec = vec3(0.); for (int i = 0; i < 3; i++) { if (uFxL[i].w > 0.) { vec3 d = uFxL[i].xyz - vW; float dl = length(d), at = 1. / (1. + dl * dl / (uFxL[i].w * uFxL[i].w)); d /= max(dl, 1e-3); lsum += uFxLC[i] * at * max(dot(N, d), 0.); spec += uFxLC[i] * at * pow(max(dot(reflect(-V, N), d), 0.), 26.); } }
  vec3 col = base * (mix(uShC, uKeyC, tone) + lsum);
  col += uRimC * fr * (dot(N, uRim) * .5 + .5) * uRimK * .55 * (.4 + .6 * base);
  col += (uKeyC * pow(max(dot(reflect(-V, N), normalize(uKey + vec3(0., .3, 0.))), 0.), 34.) + spec) * uGloss * (.6 + .6 * cut);
  col = mix(col, uF * (uShC * 1.6 + uKeyC * (.35 + .65 * fr) + lsum * .7) + base * .25, uIce * (.35 + .45 * fr + .2 * cut));       /* is og glass: lyset går gjennom, mest i kantene */
  /* sprekkene før bruddet: langs bitenes kanter på kildens overflate, i sprang fra treffet */
  float ck = (1. - cut) * vE.y * vI.w * vE.z * (1. - smoothstep(uCw * .4, uCw, vE.x)) * (1. - step(.001, vI.z) * smoothstep(0., .12, vI.z));
  col = mix(col, mix(vec3(.01), uCrkC, min(uCrk, 1.)), ck); col += uCrkC * ck * max(uCrk - 1., 0.) + uCrkC * uCrk * .16 * (1. - cut) * vE.y * vI.w * vE.z * (1. - smoothstep(uCw, uCw * 6., vE.x)) * step(vI.z, .001);
  /* varme bruddflater (lava, stein som er slått løs fra noe glødende): gløder og kjøles gul → oransje → rød → borte */
  if (uHot > 0.) { float h = exp(-vI.z / uHotT) * (.55 + .6 * n2) * cut * uHot; col += mix(vec3(.5, .04, 0.), uHotC, smoothstep(.15, .8, h)) * smoothstep(.04, .3, h) * (1. + .6 * smoothstep(.7, 1., h)); }
  col = mix(col, uFogC, fogK(vW));
#ifdef PIX
  gl_FragColor = vec4(col, uId / 255.);
#else
  gl_FragColor = vec4(col, 1.);
#endif
}`;
  TOOLS.brudd = (F, T, S) => o => { o = o || {}; const r = rng((o.seed || 1) * 31337 + 3), at = o.at || [0, 0, 0], n = max(2, o.n || 24), fm = o.form || [2, 2, 2], isBox = Array.isArray(fm), body = isBox ? boxBody(fm[0], fm[1], fm[2]) : prismBody(fm.r || 1, fm.h || 4, fm.kanter || 10);
    const ext = isBox ? [fm[0] / 2, fm[1] / 2, fm[2] / 2] : [fm.r, fm.h / 2, fm.r], E = new T.Euler(...(o.rot || [0, 0, 0])), M = new T.Matrix4().makeRotationFromEuler(E), Mi = M.clone().invert(), v = new T.Vector3();
    const toW = q => { v.set(q[0], q[1], q[2]).applyMatrix4(M); return [v.x + at[0], v.y + at[1], v.z + at[2]]; }, toWn = q => { v.set(q[0], q[1], q[2]).applyMatrix4(M); return [v.x, v.y, v.z]; };
    const tw = o.treff || [at[0], at[1], at[2]]; v.set(tw[0] - at[0], tw[1] - at[1], tw[2] - at[2]).applyMatrix4(Mi); const tl = [v.x, v.y, v.z], tett = o.tett == null ? 0.55 : o.tett, big = Math.max(ext[0], ext[1], ext[2]);
    const seeds = []; for (let i = 0; i < n; i++) { let q; if (r() < tett) { const k = 0.12 + 0.5 * r() * r(); q = [0, 1, 2].map(j => max(-ext[j], min(ext[j], tl[j] + (r() + r() + r() - 1.5) * big * k))); } else q = [0, 1, 2].map(j => (r() * 2 - 1) * ext[j]); seeds.push(q); }
    const cells = FX.celler(body, seeds), pos = [], nor = [], aC = [], aV = [], aW = [], aI = [], aE = [], biter = [], g = o.g == null ? 9.8 : o.g, gulv = o.gulv == null ? 0 : o.gulv, kraft = o.kraft == null ? 6 : o.kraft, opp = o.opp == null ? 2.5 : o.opp, spinn = o.spinn == null ? 5 : o.spinn, Rn = o.sprett == null ? 0.34 : o.sprett, Rt = 0.8;
    let dmax = 1e-3; const cw = cells.map(fs => { const c = [0, 0, 0]; let m = 0; for (const f of fs) for (const q of f.v) { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; m++; } c[0] /= m; c[1] /= m; c[2] /= m; let rad = 0; for (const f of fs) for (const q of f.v) rad = max(rad, Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])); const d = Math.hypot(c[0] - tl[0], c[1] - tl[1], c[2] - tl[2]); dmax = max(dmax, d); return { c, rad, d }; });
    cells.forEach((fs, ci) => { const q = cw[ci], cW = toW(q.c), sd = r(), fest = o.fest != null && cW[1] < o.fest, dn = q.d / dmax, dir = v3n([q.c[0] - tl[0] + (r() - 0.5) * 0.3 * q.rad, q.c[1] - tl[1] + (r() - 0.5) * 0.3 * q.rad, q.c[2] - tl[2] + (r() - 0.5) * 0.3 * q.rad]), dW = toWn(dir);
      const sp = kraft * (0.45 + 0.8 * r()) * min(1.8, Math.pow(0.35 * big / max(q.rad, 0.05), 0.4)) / (1 + 1.2 * dn), v0 = [dW[0] * sp, dW[1] * sp * 0.6 + opp * (0.3 + r()), dW[2] * sp], hl = Math.hypot(v0[0], v0[2]) || 1, ax = v3n([v0[2] / hl + (r() - 0.5) * 0.5, (r() - 0.5) * 0.4, -v0[0] / hl + (r() - 0.5) * 0.5]);
      const delay = fest ? 1e9 : 0.02 + 0.1 * dn * r(), w = spinn * (0.4 + r()) / max(0.35, q.rad), jump = floor(dn * 3.99) / 3;
      /* når og hvor biten lander første gang (til støvet der de store lander) */
      const fl = gulv + q.rad * 0.42, h0 = max(cW[1] - fl, 0), t1 = (v0[1] + Math.sqrt(v0[1] * v0[1] + 2 * g * h0)) / g; biter.push({ c: cW, r: q.rad, v: v0, fest, land: fest ? null : [delay + t1, cW[0] + v0[0] * t1, cW[2] + v0[2] * t1] });
      const isCut = (a, b) => { for (const f of fs) { if (!f.cut) continue; const da = f.n[0] * a[0] + f.n[1] * a[1] + f.n[2] * a[2], db = f.n[0] * b[0] + f.n[1] * b[1] + f.n[2] * b[2], dd = f.n[0] * f.v[0][0] + f.n[1] * f.v[0][1] + f.n[2] * f.v[0][2]; if (abs(da - dd) < 1e-4 && abs(db - dd) < 1e-4) return 1; } return 0; };
      for (const f of fs) { const P = f.v, m = P.length, fc = [0, 0, 0]; for (const p of P) { fc[0] += p[0]; fc[1] += p[1]; fc[2] += p[2]; } fc[0] /= m; fc[1] /= m; fc[2] /= m; const nW = toWn(f.n); let inr = 1e9;
        for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], el = v3len(e) || 1, t = [fc[0] - a[0], fc[1] - a[1], fc[2] - a[2]], cr = [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]]; inr = min(inr, v3len(cr) / el); }
        for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m], ce = f.cut ? 0 : isCut(a, b); for (const [pt, e] of [[fc, inr], [a, 0], [b, 0]]) { const w3 = toW(pt); pos.push(w3[0], w3[1], w3[2]); nor.push(nW[0], nW[1], nW[2]); aC.push(cW[0], cW[1], cW[2], q.rad); aV.push(v0[0], v0[1], v0[2], delay); aW.push(ax[0], ax[1], ax[2], w); aI.push(sd, f.cut, 0, jump); aE.push(e, ce); } } } });
    const geo = new T.BufferGeometry(), fa = (a, k) => new T.BufferAttribute(new Float32Array(a), k); geo.setAttribute('position', fa(pos, 3)); geo.setAttribute('normal', fa(nor, 3)); geo.setAttribute('aC', fa(aC, 4)); geo.setAttribute('aV', fa(aV, 4)); geo.setAttribute('aW', fa(aW, 4)); geo.setAttribute('aI', fa(aI, 4)); geo.setAttribute('aE', fa(aE, 2));
    const st = typeof o.stoff === 'object' ? o.stoff : FX.STOFF[o.stoff || 'stein'] || FX.STOFF.stein, t0 = o.t0 == null ? 1e9 : o.t0;
    const u = { uT0: uv(t0), uTc: uv(o.tc == null ? 1e9 : o.tc), uSpread: uv(o.spre == null ? 0.5 : o.spre), uG: uv(g), uFloor: uv(gulv), uRn: uv(Rn), uRt: uv(Rt), uHang: uv(new T.Vector4(0, 0, 0, 0)), uA: uv(col3(T, st.a)), uB: uv(col3(T, st.b)), uF: uv(col3(T, st.f)), uCrkC: uv(col3(T, o.sprekkf || '#000000')), uCrk: uv(o.sprekkf ? (o.sprekkk || 1.25) : 0.9),
      uHotC: uv(col3(T, st.hotf || '#ff8a2a')), uHot: uv(st.hot || 0), uHotT: uv(o.kjol || 1.6), uGloss: uv(st.gloss || 0), uIce: uv(st.is || 0), uId: uv(o.id || 201), uCw: uv(o.sprekkb || 0.009 * big) };
    const pix = o.pix ? 1 : 0, mesh = new T.Mesh(geo, F.mat(VS_BRUDD, FS_BRUDD, u, { lag: pix, bl: 'tett', def: pix ? { PIX: 1 } : null })); F.inn(mesh, pix, 0);
    const R = OBJ(mesh, u); R.biter = biter; R.treff = tw; let stov = null, grus = null, land = null;
    if (o.stov !== 0) stov = F.slor('stov', Object.assign({ n: 14, seed: (o.seed || 1) + 2, kilde: tw, spre: 1.7, fart: [kraft * 0.3, kraft * 0.9], gulv, str: [big * 0.2, big * 0.42], t0 }, typeof o.stov === 'object' ? o.stov : null));
    if (o.grus !== 0) grus = F.korn('grus', Object.assign({ n: 120, seed: (o.seed || 1) + 4, kilde: { p: tw, r: big * 0.3 }, fart: { dir: [0, 1, 0], v: [kraft * 0.5, kraft * 1.7], spre: 1.5, opp }, g, gulv, t0, farger: [st.f, st.b, st.a, '#0a0a0c'] }, typeof o.grus === 'object' ? o.grus : null));
    if (o.land !== 0) { const Lb = biter.filter(b => b.land).sort((a, b) => b.r - a.r).slice(0, 9); if (Lb.length) land = F.slor('stov', { modus: 'egen', n: Lb.length * 2, seed: (o.seed || 1) + 6, liv: [2.4, 4], str: [0.5, 1], a: 0.55,
        sted(i, tau, t, q) { const b = Lb[i % Lb.length], a = tau - b.land[0] - 0.05 * (i >= Lb.length ? 1 : 0); if (a < 0 || a > q.life) return null; const k = a / q.life, rr = b.r * (0.9 + 1.5 * (1 - Math.exp(-a * 2.2))) * (i >= Lb.length ? 0.8 : 1), sx = (i >= Lb.length ? 1 : -1) * b.r * 0.8 * (1 - Math.exp(-a * 3));
          return { p: [b.land[1] + sx * cos(q.a), gulv + rr * 0.45 + 0.25 * a, b.land[2] + sx * sin(q.a)], r: rr, rot: q.a * 3 + q.sgn * 0.6 * Math.log(1 + a * 2), a: sm5(k / 0.06) * (1 - sm5((k - 0.25) / 0.75)), k }; } }); if (land) land.t0(t0); }
    R.stov = stov; R.grus = grus; R.land = land;
    R.t0 = t => { u.uT0.value = t; if (u.uTc.value > t) u.uTc.value = t; if (stov) stov.t0(t); if (grus) grus.t0(t); if (land) land.t0(t); return R; };
    R.sprekk = (t, sp) => { u.uTc.value = t; if (sp != null) u.uSpread.value = sp; return R; };
    R.heng = (loft, uro, foer) => { u.uHang.value.set(loft || 0, uro == null ? 0.12 : uro, 0, foer || 2); return R; };
    return R; };

  /* =====================================================================================================================================================================
     5. LYN OG BUER (F.lyn): lyn som greinede former tegnet én gang.
     Formen lages med fast frø når lynet bygges: en hovedkanal i skarpe knekker (midtpunktene forskyves i flere størrelser, is_sno_vind_lyn.md 26) og greiner som
     smalner mot tuppen og peker videre nedover. Den tegnes som et bånd mot kameraet med en tynn, nesten hvit kjerne og en kappe i artens farge. Lynet er aldri et
     jevntykt rør, og det tegnes aldri om: bare lysstyrken endres. L.slag(t, t0) spiller lynet på filmens rutenett (is_sno_vind_lyn.md 24–25): lederen kryper ned i
     trinn, det første returslaget lyser hele treet i ett bilde og dør ut på to, de neste to flimrer bare i hovedkanalen uten greiner, og så blir kanalen stående
     som et svakt spor som kjøles. Den gir blinket (1 bare i første slag): lys bildet og stedet med det, én gang.
       F.lyn(o) → { o3, u, sett, ender(A, B), slag(t, t0) → blink, kryp(t, t0, s) }
       o = { fra, til (endepunktene; ender(A, B) flytter dem senere), seed, grener (5), ujevn (0,085: sideutslaget som andel av lengden), ned: [x, y, z] (dit greinene
             trekker; standard mot målet), bredde (kappens halve bredde i enheter), farge, kjerne (kjernens farge), mork: 1 = mørk kraft: svart kjerne som dekker det
             bak, med en smal lys rand (mork_energi.md 2), buer: n = n utgaver mellom de samme punktene som skifter (energi som knitrer mellom to punkter: L.knitre(t)),
             flate: { p, n: [x, y, z], r } = et tre som kryper utover en flate fra p (Lichtenberg), orden } */
  const VS_LYN = `attribute vec3 aPr, aNx; attribute vec4 aS; varying vec4 vS; varying float vZ, vVar; uniform vec3 uO, uX, uY, uZ; uniform float uW, uPxMin; uniform vec2 uRes;
void main(){ vec3 pw = uO + uX * position.x + uY * position.y + uZ * position.z, pa = uO + uX * aPr.x + uY * aPr.y + uZ * aPr.z, pb = uO + uX * aNx.x + uY * aNx.y + uZ * aNx.z;
  vec4 mv = viewMatrix * vec4(pw, 1.), c = projectionMatrix * mv, ca = projectionMatrix * viewMatrix * vec4(pa, 1.), cb = projectionMatrix * viewMatrix * vec4(pb, 1.);
  vec2 sa = ca.xy / max(ca.w, 1e-3) * uRes, sb = cb.xy / max(cb.w, 1e-3) * uRes, d = sb - sa; float dl = length(d); d = dl > 1e-4 ? d / dl : vec2(1., 0.);
  float side = aS.x > 0. ? 1. : -1., var = abs(aS.x) - 1., wpx = max(uW * aS.y * projectionMatrix[1][1] * uRes.y * .5 / max(-mv.z, .1), uPxMin * (.35 + .65 * aS.y));
  c.xy += vec2(-d.y, d.x) * side * wpx * 2. / uRes * c.w; gl_Position = mv.z > -.05 ? vec4(2., 2., 2., 1.) : c; vS = vec4(side, aS.y, aS.z, aS.w); vZ = -mv.z; vVar = var; }`;
  const FS_LYN = `varying vec4 vS; varying float vZ, vVar; uniform vec3 uC, uCc; uniform float uCore, uGlo2, uBr, uFront, uLead, uTrace, uPulse, uPw, uPk, uDark, uCoreW, uVar, uA;
${CO}
${DEP}
void main(){ if (uVar >= 0. && abs(vVar - uVar) > .5) discard; float y = abs(vS.x), lvl = vS.w, dn = vS.z, on = step(dn, uFront), lk = lvl < .5 ? 1. : uBr * (lvl < 1.5 ? 1. : .7);
  float cw = uCoreW / max(vS.y, .25), core = 1. - smoothstep(cw * .55, cw, y), glow = pow(max(1. - y, 0.), 2.6), tip = exp(-pow((uFront - dn) / .07, 2.)) * on, pul = uPk > 0. ? exp(-pow((dn - uPulse) / uPw, 2.)) : 0.;
  float I = on * lk * (uCore * core + uGlo2 * glow * .5) + on * uTrace * (core * .55 + glow * .22) * (lvl < .5 ? 1. : .35) + tip * uLead * (core + glow * .35) + on * pul * uPk * (core + glow * .45);
  float sf = fxSoft(vZ, .35) * uA; if (I * sf < .003 && uDark < .5) discard;
  vec3 col = mix(uC, uCc, clamp(core * 1.1, 0., 1.)) * min(I, 1.35);
  if (uDark > .5) { /* mørk kraft: en svart kjerne som dekker det bak, og randen lyser */
    float body = (1. - smoothstep(cw * 2.2, cw * 2.8, y)) * on * lk * clamp(uCore + uTrace * 1.5, 0., 1.), rim = (smoothstep(cw * 1.9, cw * 2.5, y) * (1. - smoothstep(cw * 2.9, cw * 4.2, y)) + .22 * glow) * on * lk * (uCore + uTrace + tip * uLead + pul * uPk);
    gl_FragColor = vec4(uC * rim * sf + uCc * .0, body * .94 * sf); if (gl_FragColor.a + rim < .004) discard; return; }
  gl_FragColor = vec4(col * sf, 0.); }`;
  /* En knekket linje fra a til b i enhetsrammen (x langs, y og z til sidene): midtpunktene forskyves, grovt først og finere etterpå. */
  const jag = (r, a, b, lv, amp) => { let P = [a, b]; let k = amp; for (let l = 0; l < lv; l++) { const Q = []; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); Q.push(p, [(p[0] + q[0]) / 2 + (r() - 0.5) * k * len * 0.5, (p[1] + q[1]) / 2 + (r() - 0.5) * 2 * k * len, (p[2] + q[2]) / 2 + (r() - 0.5) * 2 * k * len]); } Q.push(P[P.length - 1]); P = Q; k *= 0.82; } return P; };
  TOOLS.lyn = (F, T, S) => o => { o = o || {}; const r = rng((o.seed || 1) * 2741 + 11), NV = max(1, o.buer || 1), amp = o.ujevn == null ? 0.085 : o.ujevn, lines = [], fl = o.flate || null;
    const add = (P, w0, w1, lvl, d0, d1, vr) => lines.push({ P, w0, w1, lvl, d0, d1, vr });
    for (let vr = 0; vr < NV; vr++) { if (fl) { /* et tre som kryper utover en flate: stammer ut fra midten som deler seg */
        const grow = (p, an, len, w, lvl, d0) => { const q = [p[0] + cos(an) * len, 0, p[2] + sin(an) * len], P = jag(r, [p[0], 0, p[2]], q, 3, 0.16).map(v => [v[0], 0, v[2] + (v[1] || 0) * 0]), d1 = d0 + len; add(P, w, w * 0.55, lvl, d0, d1, vr);
          if (lvl < 3 && len > 0.07) { const nb = lvl === 0 ? 2 : r() < 0.75 ? 2 : 1; for (let i = 0; i < nb; i++) grow(q, an + (i === 0 ? 1 : -1) * (0.3 + 0.5 * r()), len * (0.5 + 0.3 * r()), w * 0.6, lvl + 1, d1); } };
        const ns = o.grener || 5; for (let i = 0; i < ns; i++) grow([0, 0, 0], (i + r() * 0.7) / ns * TAU, 0.3 + 0.16 * r(), 1, 0, 0); }
      else { const main = jag(r, [0, 0, 0], [1, 0, 0], NV > 1 ? 4 : 5, NV > 1 ? amp * 1.7 : amp); add(main, 1, NV > 1 ? 1 : 0.8, 0, 0, 1, vr); const nb = NV > 1 ? floor(r() * 2.2) : (o.grener == null ? 5 : o.grener), dn = o.ned ? o.ned : [1, 0, 0];
        for (let i = 0; i < nb; i++) { const k = 0.1 + 0.68 * r(), j = max(1, min(main.length - 2, Math.round(k * (main.length - 1)))), p = main[j], len = (0.14 + 0.3 * r()) * (1 - k * 0.6), a2 = r() * TAU, sp = 0.3 + 0.45 * r();
          const q = [p[0] + (dn[0] * cos(sp) + 0) * len, p[1] + (dn[1] * cos(sp) + cos(a2) * sin(sp)) * len, p[2] + (dn[2] * cos(sp) + sin(a2) * sin(sp)) * len], B1 = jag(r, p, q, 4, 0.11); add(B1, 0.5, 0.08, 1, k, k + len, vr);
          if (r() < 0.6 && NV === 1) { const j2 = 2 + floor(r() * (B1.length - 4)), p2 = B1[j2], l2 = len * (0.3 + 0.3 * r()), a3 = r() * TAU, q2 = [p2[0] + dn[0] * l2 * 0.8, p2[1] + (dn[1] * 0.8 + cos(a3) * 0.5) * l2, p2[2] + (dn[2] * 0.8 + sin(a3) * 0.5) * l2]; add(jag(r, p2, q2, 3, 0.11), 0.28, 0.05, 2, k + len * j2 / B1.length, k + len * j2 / B1.length + l2, vr); } } } }
    let dmx = 1e-3; for (const l of lines) dmx = max(dmx, l.d1); const pos = [], pr = [], nx = [], aS = [], idx = [];
    for (const l of lines) { const P = l.P, n = P.length, b = pos.length / 3; for (let i = 0; i < n; i++) { const p = P[i], a = P[max(0, i - 1)], c = P[min(n - 1, i + 1)], u = i / (n - 1), w = mix(l.w0, l.w1, u) * (l.lvl > 0 ? 1 - 0.75 * u * u : 1), d = mix(l.d0, l.d1, u) / dmx;
        for (const sd of [1, -1]) { pos.push(p[0], p[1], p[2]); pr.push(a[0], a[1], a[2]); nx.push(c[0], c[1], c[2]); aS.push(sd * (1 + l.vr), w, d, l.lvl); } }
      for (let i = 0; i < n - 1; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new T.BufferGeometry(), fa = (a, k) => new T.BufferAttribute(new Float32Array(a), k); g.setAttribute('position', fa(pos, 3)); g.setAttribute('aPr', fa(pr, 3)); g.setAttribute('aNx', fa(nx, 3)); g.setAttribute('aS', fa(aS, 4)); g.setIndex(idx);
    const u = { uO: uv(new T.Vector3()), uX: uv(new T.Vector3(1, 0, 0)), uY: uv(new T.Vector3(0, 1, 0)), uZ: uv(new T.Vector3(0, 0, 1)), uW: uv(o.bredde || 0.3), uPxMin: uv(o.px || 3.2), uC: uv(col3(T, o.farge || '#8fb4ff')), uCc: uv(col3(T, o.kjerne || '#f2f6ff')), uCore: uv(0), uGlo2: uv(0), uBr: uv(0), uFront: uv(1), uLead: uv(0), uTrace: uv(0),
      uPulse: uv(0), uPw: uv(0.08), uPk: uv(0), uDark: uv(o.mork ? 1 : 0), uCoreW: uv(o.kjernew || 0.17), uVar: uv(NV > 1 ? 0 : -1), uA: uv(1) };
    const m = new T.Mesh(g, F.mat(VS_LYN, FS_LYN, u, { lag: o.lag == null ? 2 : o.lag })); F.inn(m, o.lag == null ? 2 : o.lag, o.orden == null ? 26 : o.orden); const R = OBJ(m, u);
    R.ender = (A, B) => { if (fl) return R; const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = v3len(d) || 1, n = [d[0] / L, d[1] / L, d[2] / L], ta = abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = v3n([n[1] * ta[2] - n[2] * ta[1], n[2] * ta[0] - n[0] * ta[2], n[0] * ta[1] - n[1] * ta[0]]), e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      u.uO.value.set(A[0], A[1], A[2]); u.uX.value.set(d[0], d[1], d[2]); u.uY.value.set(e1[0] * L, e1[1] * L, e1[2] * L); u.uZ.value.set(e2[0] * L, e2[1] * L, e2[2] * L); R.A = A; R.B = B; return R; };
    if (fl) { const n = v3n(fl.n || [0, 1, 0]), ta = abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], e1 = v3n([n[1] * ta[2] - n[2] * ta[1], n[2] * ta[0] - n[0] * ta[2], n[0] * ta[1] - n[1] * ta[0]]), e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]], rr = fl.r || 4, p = fl.p || [0, 0, 0];
      u.uO.value.set(p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] + n[2] * 0.03); u.uX.value.set(e1[0] * rr, e1[1] * rr, e1[2] * rr); u.uY.value.set(n[0], n[1], n[2]); u.uZ.value.set(e2[0] * rr, e2[1] * rr, e2[2] * rr); } else R.ender(o.fra || [0, 10, 0], o.til || [0, 0, 0]);
    /* Slaget på filmens rutenett (30 bilder/s). Gir blinket: 1 i første returslag, 0,35 bildet etter, ellers 0. */
    R.slag = (t, t0, q) => { q = q || {}; const a = t - t0, n = floor(a * 30 + 1e-6), lead = q.leder == null ? 0.1 : q.leder, spor = q.spor == null ? 0.7 : q.spor; let core = 0, glow = 0, br = 0, tr = 0, ld = 0, fr = 1, bl = 0;
      if (a < -lead || a > 0.3 + spor * 4) { m.visible = false; return 0; } m.visible = true;
      if (a < 0) { fr = floor((1 + a / lead) * 7 + 1) / 7; ld = 0.5; } else if (n === 0) { core = 1.25; glow = 1; br = 1; bl = 1; } else if (n === 1) { core = 0.6; glow = 0.42; br = 0.4; bl = 0.35; } else if (n === 2) { tr = 0.5; br = 0.15; }
      else if (n === 3) { core = 0.95; glow = 0.22; } else if (n === 4) { core = 0.35; glow = 0.1; tr = 0.4; } else if (n === 5) tr = 0.45; else if (n === 6) { core = 0.75; glow = 0.15; } else if (n === 7) { core = 0.25; tr = 0.4; } else tr = 0.42 * Math.exp(-(a - 0.27) / spor);
      u.uCore.value = core; u.uGlo2.value = glow; u.uBr.value = br; u.uTrace.value = tr; u.uLead.value = ld; u.uFront.value = fr; return bl; };
    /* Energi som kryper (mørk kraft, årer over en flate): fronten vokser i sprang over s sekunder, blir stående med en puls som vandrer utover, og trekker seg ut etter `til`. */
    R.kryp = (t, t0, s, q) => { q = q || {}; const a = t - t0, til = q.til == null ? 1e9 : q.til, ut = q.ut || 0.6; if (a < 0 || t > til + ut) { m.visible = false; return 0; } m.visible = true; const k = c01(a / (s || 0.6)), e = 1 - c01((t - til) / ut);
      u.uFront.value = floor(Math.sqrt(k) * 9 + 1) / 9 * (k >= 1 ? 1 : 1) * 1.0; if (k >= 1) u.uFront.value = 1; u.uCore.value = (q.styrke == null ? 1 : q.styrke) * e; u.uGlo2.value = 0.6 * e; u.uBr.value = 1; u.uTrace.value = 0; u.uLead.value = k < 1 ? 0.9 : 0; u.uPk.value = k >= 1 ? 0.7 * e : 0; u.uPulse.value = ((t * (q.puls || 0.45)) % 1.25) - 0.1; u.uPw.value = 0.09; return e * k; };
    /* Buer som knitrer mellom to punkter (buer: n): en ny utgave hvert `takt` sekund, lys i to bilder og svakere til neste. */
    R.knitre = (t, q) => { q = q || {}; const takt = q.takt || 0.2, i = floor(t / takt), ph = (t / takt - i) * takt, h = sin(i * 127.1 + (o.seed || 1) * 311.7) * 43758.5453, hv = h - floor(h), k = q.styrke == null ? 1 : q.styrke; m.visible = k > 0.01; u.uVar.value = floor(hv * NV) % NV; const fr = floor(ph * 30 + 1e-6);
      u.uFront.value = 1; u.uBr.value = 1; u.uLead.value = 0; u.uCore.value = k * (fr < 2 ? 1.1 : 0.5); u.uGlo2.value = k * (fr < 1 ? 0.7 : 0.3); u.uTrace.value = 0; return fr < 1 ? k : 0; };
    m.visible = false; return R; };

  /* =====================================================================================================================================================================
     6. STRÅLEN (F.straale): kjerne og kappe, hel fra første bilde, med nedslag og en død der lyset renner ut.
     Strålen er et bånd mot kameraet fra munnen til målet. Den har tre lag: en bred, urolig kappe i artens farge, et mettet rør og en tynn kjerne, med mørke tråder som
     renner langs den (en mørk stripe i lyset gjør at den leses, fromsoft_effekter.md 5). Den står i hele lengden fra første bilde (FABLE.md, prinsipp 8), og bare en
     liten del av bildet er lyst. Den dør ved at lyset renner ut: kjernen slukner først, strålen slipper munnen og løper ut mot målet, og kappa blir hengende igjen som slør.
     Nedslaget: lyset blomstrer utover flaten det treffer (en skive med tunger langs flaten), gnister sprutes ut av treffet, og røyken stiger fra det. Ringen og bruddet
     legger arten til selv (F.ring og F.brudd med samme t0), og lyset setter den med det fyr() gir.
       F.straale(o) → { o3, u, sett, ender(A, B), fyr(t, t0, t1, { dod }) → { k, blink, paa } }
       o = { fra, til, r: [radius ved munnen, ved målet], farger: [kappe, rør, kjerne], fart (hvor fort mønsteret renner), flate: [x, y, z] (normalen der den treffer),
             blomst (radius på lyset i nedslaget), gnister: 0 = uten, royk: 0 = uten, seed } */
  const VS_STR = `varying vec2 vQ; varying vec3 vW; varying float vZ; uniform vec3 uA2, uB2; uniform vec2 uRad; uniform float uOpen;
void main(){ vec3 p = mix(uA2, uB2, position.x), ax = normalize(uB2 - uA2), sd = normalize(cross(ax, cameraPosition - p)); float r = mix(uRad.x, uRad.y, position.x) * uOpen; vec3 w = p + sd * position.y * r; vW = w; vQ = position.xy; vec4 mv = viewMatrix * vec4(w, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_STR = `varying vec2 vQ; varying vec3 vW; varying float vZ; uniform sampler2D uTex; uniform vec3 uA2, uB2, uCm, uCs, uCc; uniform float uFxT, uSpeed, uOn, uDie, uFlash, uSeed, uA;
${CO}
${DEP}
void main(){ float L = length(uB2 - uA2), s = vQ.x * L, y = vQ.y, ed = 1. - abs(y), fl = uFxT * uSpeed;
  vec4 n1 = texture2D(uTex, vec2(s * .05 - fl, y * .21 + uSeed)), n2 = texture2D(uTex, vec2(s * .13 - fl * 1.8, y * .5 + .37 + uSeed)), n3 = texture2D(uTex, vec2(s * .022 - fl * .7, y * .9 + .11));
  float mant = smoothstep(.02, .6, ed + (n1.g - .58) * .75), sh = smoothstep(.42, .72, ed + (n2.r - .5) * .3), core = smoothstep(.76, .9, ed + (n1.b - .5) * .1);
  float fil = smoothstep(.52, .74, n3.b) * smoothstep(.3, .75, ed) * (1. - .6 * core);                       /* mørke tråder som renner langs strålen */
  float xd = uDie * uDie * 1.15 - .1, cut = smoothstep(xd - .09, xd + .03, vQ.x + (n1.r - .5) * .16) , cap = smoothstep(0., .025, vQ.x) * (1. - smoothstep(.985, 1., vQ.x));
  float kc = 1. - smoothstep(0., .45, uDie), km = 1. - uDie * uDie * uDie, thin = 1. - .55 * uDie;
  sh *= smoothstep(1. - thin, 1. - thin + .3, ed + .3 * (1. - uDie)); 
  vec3 col = uCm * mant * .42 * km + uCs * sh * .95 * mix(kc, 1., .35) + uCc * core * kc * (.82 + uFlash);
  col *= 1. - .78 * fil; float a = (mant * .22 * km + sh * .5 + core * .9 * kc) * (1. - .5 * fil);
  float K = uOn * cut * cap * fxSoft(vZ, .5) * uA * (1. - fogK(vW) * .6); if (K * (a + mant) < .004) discard;
  gl_FragColor = vec4(col * K * (1. + .5 * uFlash), a * K * .55); }`;
  const FS_BLOM = `varying vec2 vUv; varying vec3 vW; varying float vZ; uniform sampler2D uTex; uniform vec3 uCm, uCs, uCc; uniform float uFxT, uK, uSeed, uFlash;
${CO}
${DEP}
void main(){ vec2 q = vUv * 2. - 1.; float r = length(q), an = atan(q.y, q.x); if (r > 1.) discard; float t = uFxT;
  float n1 = texture2D(uTex, vec2(an * .32 + uSeed, r * .35 - t * .9)).g, n2 = texture2D(uTex, vec2(an * .8 + .3, r * .8 - t * 1.7)).r, pet = pow(abs(sin(an * 3.5 + n1 * 4. + uSeed * 9.)), 1.6);
  float reach = .35 + .65 * n1 * (.55 + .45 * pet), I = smoothstep(reach, reach * .25, r), core = smoothstep(.3, .0, r) , fil = smoothstep(.55, .8, n2) * smoothstep(.1, .5, r);
  vec3 col = (uCm * I * .5 + uCs * I * I * .9 + uCc * core * (1. + uFlash)) * (1. - .7 * fil); float K = uK * fxSoft(vZ - .15, .3); if (K * I < .004) discard;
  gl_FragColor = vec4(col * K, (I * .35 + core * .5) * K * .5); }`;
  TOOLS.straale = (F, T, S) => o => { o = o || {}; const N = 24, pos = [], idx = []; for (let i = 0; i <= N; i++) { pos.push(i / N, -1, 0, i / N, 1, 0); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const fc = o.farger || ['#2a54ff', '#5aa8ff', '#eaf6ff'], rr = o.r || [0.6, 1.1], sd = ((o.seed || 1) * 0.173) % 1;
    const cu = { uCm: uv(col3(T, fc[0])), uCs: uv(col3(T, fc[1])), uCc: uv(col3(T, fc[2])) }, u = Object.assign({ uA2: uv(new T.Vector3()), uB2: uv(new T.Vector3(0, 0, -10)), uRad: uv(new T.Vector2(rr[0], rr[1])), uOpen: uv(1), uSpeed: uv(o.fart || 1.4), uOn: uv(0), uDie: uv(0), uFlash: uv(0), uSeed: uv(sd), uA: uv(o.a == null ? 1 : o.a) }, cu);
    const m = new T.Mesh(g, F.mat(VS_STR, FS_STR, u, { lag: 2 })); F.inn(m, 2, o.orden == null ? 24 : o.orden); const R = OBJ(m, u), G = new T.Group(); m.visible = false;
    /* nedslaget: lyset som blomstrer utover flaten */
    const bu = Object.assign({ uK: uv(0), uSeed: uv(sd), uFlash: u.uFlash }, cu), bm = new T.Mesh(new T.PlaneGeometry(2, 2), F.mat(`varying vec2 vUv; varying vec3 vW; varying float vZ; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`, FS_BLOM, bu, { lag: 2 })); F.inn(bm, 2, (o.orden == null ? 24 : o.orden) + 1); bm.visible = false;
    const nrm = v3n(o.flate || [0, 1, 0]), br = o.blomst || rr[1] * 4.5; bm.scale.setScalar(br); bm.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(nrm[0], nrm[1], nrm[2]));
    let gn = null, rk = null; R.A = o.fra || [0, 2, 0]; R.B = o.til || [0, 2, -10];
    if (o.gnister !== 0) gn = F.korn('gnister', Object.assign({ n: 150, seed: (o.seed || 1) + 3, loop: 1, liv: [0.5, 1.3], kilde: { p: R.B, r: rr[1] * 0.5 }, fart: { dir: nrm, v: [4, 15], spre: 1.25, opp: 1 }, farger: [fc[2], fc[1], fc[0], '#05060c'], gulv: o.gulv == null ? -1e5 : o.gulv, t0: 1e9, vri: 6.28 }, typeof o.gnister === 'object' ? o.gnister : null));
    if (o.royk !== 0) rk = F.slor('royk', Object.assign({ n: 22, seed: (o.seed || 1) + 5, kilde: () => R.B, r0: rr[1] * 0.6, opp: 3.2, str: [rr[1] * 0.7, rr[1] * 1.3], hot: fc[1], hotk: 4, t0: 1e9 }, typeof o.royk === 'object' ? o.royk : null));
    R.gnister = gn; R.royk = rk; R.blomst = bm;
    R.ender = (A, B) => { R.A = A; R.B = B; u.uA2.value.set(A[0], A[1], A[2]); u.uB2.value.set(B[0], B[1], B[2]); bm.position.set(B[0] + nrm[0] * 0.06, B[1] + nrm[1] * 0.06, B[2] + nrm[2] * 0.06); if (gn) gn.u.uOrg.value.set(B[0], B[1], B[2]); return R; }; R.ender(R.A, R.B);
    /* Forløpet: på i t0 (hel fra første bilde, med ett lyst bilde), står til t1, og dør over `dod` sekunder ved at lyset renner ut. Gir { k: styrken til lysene, blink, paa }. */
    R.fyr = (t, t0, t1, q) => { q = q || {}; const dod = q.dod || 1.1, a = t - t0, on = a >= 0 && t < t1 + dod, n = floor(a * 30 + 1e-6); m.visible = bm.visible = on; if (gn && gn.u.uT0.value !== t0) { gn.u.uT0.value = t0; } if (rk) { rk.t0(t0 + 0.15); rk.stopp(t1 + dod * 0.5); }
      if (gn) gn.o3.visible = on && t < t1 + 0.9; if (!on) { u.uOn.value = 0; bu.uK.value = 0; return { k: 0, blink: 0, paa: 0 }; }
      const die = c01((t - t1) / dod), open = a < 1 / 30 ? 1.25 : 1 + 0.07 * sin(t * 9.1) * sin(t * 5.3), k = (1 - die * die) * (1 + 0.08 * sin(t * 11.3) * sin(t * 6.7));
      u.uOn.value = 1; u.uDie.value = die; u.uOpen.value = open; u.uFlash.value = n === 0 ? 0.9 : n === 1 ? 0.35 : 0; bu.uK.value = (1 - sm5((die - 0.55) / 0.45)) * (0.85 + 0.15 * sin(t * 13.7) * sin(t * 7.9)); return { k, blink: n === 0 ? 1 : n === 1 ? 0.35 : 0, paa: 1 }; };
    return R; };

  /* =====================================================================================================================================================================
     7. VANN (F.vann): plask som krone, søyle og slør som faller, og vann som renner av en kropp.
     PLASKET (F.vann.plask) følger rekkefølgen i et stort nedslag (vann.md 5–6): kronen er en hinne av hvitt vann som kastes skrått ut fra kanten med en gang, søylen
     skyter opp fra midten etterpå (2 · √(R / g)), og vannet faller i tre bestander: hinnene som kast (her: flater som rives opp i blonder mens de faller), dråpene som
     regner ut etter (korn), og disen som blir hengende og driver med vinden (slør). Vannet er hvitt med en gang i stor skala, mørkere og tettere ved foten.
       F.vann.plask(o) → { t0(t), krone, soyle, draaper, dis }.  o = { p, R (nedslagets radius), hoyde (kronen), soyle (søylens høyde), g, vind, skum, kropp (fargene), seed,
         dis (0 = uten dis, eller F.slor-valg som endrer den), krone: 0 (uten kronen), soyle: 0 (uten søylen), retning: [x, z] (kastet framover: leppa som treffer) }
       Store plask (R over 1; Opus 15.12): hinnene rives opp i finere blonder og er hvitere, flere dråper, og disen er flere og mindre flak som strekkes langs farten.
     RENNINGEN (F.vann.renn): vann som renner av en kropp i flere sekunder etter at den har brutt flaten. Inntil tolv strømmer henger fra punkter arten gir for hvert
     bilde (ben i verden), faller som kast, smalner, rives opp i dråper nederst og tynnes ut med k (1 = fosser, 0 = tørt).
       F.vann.renn(o) → { feste(i, [x, y, z]), k(v), o3 }.  o = { n, fall (sekunder med fall som vises), bredde, g, vind, skum }
     VEGGEN av vann er F.vegg eller F.ring('vann') med vannets farger. */
  const VS_KRONE = `attribute vec3 aQ; varying vec3 vU, vW; varying float vZ, vAge; uniform vec3 uP; uniform float uFxT, uT0, uR0, uV0, uEl, uGr, uTe, uSeed, uLag; uniform vec3 uBias;
void main(){ float an = aQ.x * 6.2832, sq = aQ.y, tt = uFxT - uT0 - sq * uTe - uLag, tau = max(tt, 0.), nz = .5 + .5 * sin(3. * an + uSeed) * sin(5. * an + uSeed * 2.3), v = uV0 * (.6 + .55 * nz) * (1. - .3 * sq);
  float rr = uR0 * (1. + .1 * sin(7. * an + uSeed)) + v * cos(uEl) * tau, y = v * sin(uEl) * tau - .5 * uGr * tau * tau; vec3 p = uP + vec3(cos(an) * rr, max(y, 0.), sin(an) * rr) + uBias * tau;
  vW = p; vU = vec3(an, sq, (tt < 0. || y < 0.) ? 0. : 1.); vAge = tau; vec4 mv = viewMatrix * vec4(p, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_KRONE = `varying vec3 vU, vW; varying float vZ, vAge; uniform sampler2D uTex; uniform vec3 uFoamC, uBodyC; uniform float uSeed, uLace, uA, uNs, uLys;
${CO}
${DEP}
${LYS}
void main(){ vec2 nu = vec2(vU.x * uNs + uSeed, vU.y * 1.2 - vAge * .22); vec4 n = texture2D(uTex, nu), n2 = texture2D(uTex, nu * 2.8 + .41); float ag = min(vAge * uLace, 1.), m = n.g * .6 + n2.r * .4 + vU.y * .22;
  float lace = smoothstep(.24 + .5 * ag, .62 + .5 * ag, m), A = lace * vU.z * uA * fxSoft(vZ, .4) * smoothstep(.3, 1.5, vZ); if (A < .004) discard;
  vec3 Lk = normalize((viewMatrix * vec4(uKey, 0.)).xyz); float tk = smoothstep(.3, .9, m) * vU.y;
  vec3 col = mix(uFoamC, uBodyC, tk * .7) * (uShC * .8 + uKeyC * (.3 + .35 * (1. - vU.y) + .2 * n2.b)) + uKeyC * uFoamC * .4 * max(-Lk.z, 0.) * (1. - .8 * tk) + fxLys(vW) * uFoamC * .7;
  gl_FragColor = vec4(mix(col * uLys, uFogC, fogK(vW)) * A, A); }`;
  const VS_RENN = `attribute vec2 aN; varying vec3 vQ; varying float vZ; uniform vec3 uAnk[12]; uniform vec3 uWind; uniform float uTm, uGr, uW, uKr;
void main(){ int i = int(aN.x + .5); vec3 a = uAnk[i]; float tau = position.y * uTm * (.6 + .8 * aN.y); vec3 p = a + uWind * tau * tau * .5 + vec3(0., -.5 * uGr * tau * tau, 0.), fd = normalize(uWind * tau + vec3(0., -uGr * tau - .3, 0.));
  vec3 sd = normalize(cross(fd, cameraPosition - p)); float w = uW * (1. - .45 * position.y) * (.5 + .5 * aN.y) * sqrt(max(uKr, 0.)); vec3 q = p + sd * position.x * w; vQ = vec3(position.xy, aN.y); vec4 mv = viewMatrix * vec4(q, 1.); vZ = -mv.z; gl_Position = a.y < -1e4 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; }`;
  const FS_RENN = `varying vec3 vQ; varying float vZ; uniform sampler2D uTex; uniform vec3 uFoamC; uniform float uFxT, uKr, uA;
${CO}
${DEP}
void main(){ float x = vQ.x, y = vQ.y, sd = vQ.z; vec4 n = texture2D(uTex, vec2(x * .13 + sd * 5., y * .9 - uFxT * (1.1 + 1.4 * y) + sd)); float brk = n.g * .7 + n.b * .3 + (1. - y) * .45 * uKr - .25 * (1. - uKr);
  float A = smoothstep(.42, .7, brk) * (1. - x * x) * smoothstep(0., .04, y) * (1. - smoothstep(.85, 1., y)) * uA * min(uKr * 3., 1.) * fxSoft(vZ, .3); if (A < .004) discard;
  vec3 col = uFoamC * (uShC + uKeyC * (.3 + .3 * n.r)); gl_FragColor = vec4(col * A, A * .8); }`;
  TOOLS.vann = (F, T, S) => ({
    plask(o) { o = o || {}; const p = o.p || [0, 0, 0], R0 = o.R || 2, g = o.g == null ? 9.8 : o.g, h = o.hoyde || R0 * 2.2, hs = o.soyle == null ? h * 1.8 : o.soyle, sd = ((o.seed || 1) * 0.37) % 6, skum = o.skum || '#eef6fc', kropp = o.kropp || '#5c86a4', tp = 2 * Math.sqrt(R0 / g);
      const strip = (N, M) => { const pos = [], aq = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { pos.push(0, 0, 0); aq.push(i / N, j / M, 0); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); ge.setAttribute('aQ', new T.BufferAttribute(new Float32Array(aq), 3)); ge.setIndex(idx); return ge; };
      /* store plask (R over 1): hinnene rives opp i finere blonder, er hvitere og tynnere, og flere dråper; retning: [x, z] kaster plasket framover (leppa som treffer) */
      const big = c01((R0 - 1) / 3.5), rt = o.retning || null, vB = Math.sqrt(2 * g * h), dirB = rt ? v3n([rt[0] * 0.8, 1, rt[1] * 0.8]) : [0, 1, 0];
      const mk = (r0, hh, el, lag, te, lace, a, ord) => { const kb = col3(T, kropp); kb.lerp(col3(T, skum), 0.85 * big); const u = { uP: uv(new T.Vector3(p[0], p[1], p[2])), uT0: uv(o.t0 == null ? 1e9 : o.t0), uR0: uv(r0), uV0: uv(Math.sqrt(2 * g * hh) / sin(el)), uEl: uv(el), uGr: uv(g), uTe: uv(te), uSeed: uv(sd + lag), uLag: uv(lag),
          uLace: uv(lace * mix(1, 1.6, big)), uA: uv(a * mix(1, 0.5, big)), uLys: uv(mix(0.6, 0.85, big)), uFoamC: uv(col3(T, skum)), uBodyC: uv(kb), uNs: uv(1.1 * mix(1, 3.2, big)), uBias: uv(new T.Vector3(rt ? rt[0] * 0.45 * vB : 0, 0, rt ? rt[1] * 0.45 * vB : 0)) };
        const m = new T.Mesh(strip(64, 10), F.mat(VS_KRONE, FS_KRONE, u, { lag: 2 })); F.inn(m, 2, ord); return OBJ(m, u); };
      const tf = 2 * Math.sqrt(2 * h / g), krone = o.krone === 0 ? null : mk(R0, h, 1.12, 0, tf * 0.3, 0.75 / tf, 0.95, 21), soyle = hs > 0 ? mk(R0 * 0.22, hs, 1.5, tp, 0.5, 0.55 / Math.sqrt(2 * hs / g), 0.95, 22) : null, W = o.vind || [0, 0, 0];
      const dk = { slag: 'draape', farger: ['#ffffff', skum, kropp, '#1c2c3c'], lys: 1.5, a: 0.85, g, drag: 0.45, strekk: 0.04, gulv: p[1], vind: W };
      const d1 = F.korn(null, Object.assign({ n: Math.round(150 * (1 + big)), seed: 5, str: [R0 * 0.012, R0 * 0.05], pot: 2.2, liv: [tf * 0.9, tf * 1.8], kilde: { p, r: [R0, 0.1, R0], form: 'ring' }, fart: { dir: dirB, v: [vB * 0.5, vB * 1.15], spre: 0.5, ut: vB * 0.5 } }, dk));
      const d2 = hs > 0 ? F.korn(null, Object.assign({ n: 110, seed: 9, str: [R0 * 0.012, R0 * 0.045], pot: 2.2, liv: [2, 4.5], b: [tp, tp + 0.5], kilde: { p, r: R0 * 0.2 }, fart: { dir: [0, 1, 0], v: [Math.sqrt(2 * g * hs) * 0.6, Math.sqrt(2 * g * hs) * 1.05], spre: 0.16 } }, dk)) : null;
      /* disen: i store plask (hvalen som lander, leppa som treffer) flere og mindre flak som strekkes langs farten, så den ikke står som baller; små plask som før. dis: 0 = uten */
      const dis = o.dis === 0 ? null : F.slor('damp', Object.assign({ modus: 'kast', n: Math.round(16 + 24 * big), seed: 3, kilde: p, dir: dirB, spre: 1.2, fart: [R0 * 1.2, R0 * 3.4], drag: 1.3, opp: 0.2, liv: [3.5, 6.5],
        str: [R0 * mix(0.5, 0.22, big), R0 * mix(1.1, 0.5, big)], strekk: 1.2 * big, a: 0.4 * mix(1, 0.8, big), vind: W, gulv: p[1], farge: skum, skygge: big > 0 ? blandHex(kropp, skum, 0.65 * big) : kropp,
        gjen: mix(0.5, 1, big), kjerne: mix(0.8, 0.92, big) }, o.dis || {}));
      const G = { krone, soyle, draaper: [d1, d2].filter(Boolean), dis, tp }; G.t0 = t => { if (krone) krone.u.uT0.value = t; if (soyle) soyle.u.uT0.value = t; d1.t0(t); if (d2) d2.t0(t); if (dis) dis.t0(t + 0.1); return G; }; if (o.t0 != null) G.t0(o.t0); return G; },
    renn(o) { o = o || {}; const n = min(12, o.n || 8), M = 10, pos = [], idx = []; for (let j = 0; j <= M; j++) pos.push(-1, j / M, 0, 1, j / M, 0); for (let j = 0; j < M; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const r = rng((o.seed || 1) * 77 + 5), aN = []; for (let i = 0; i < n; i++) aN.push(i, r()); g.setAttribute('aN', new T.InstancedBufferAttribute(new Float32Array(aN), 2)); g.instanceCount = n;
      const W = o.vind || [0, 0, 0], u = { uAnk: uv(Array.from({ length: 12 }, () => new T.Vector3(0, -1e5, 0))), uWind: uv(new T.Vector3(W[0], W[1], W[2])), uTm: uv(o.fall || 1.1), uGr: uv(o.g == null ? 9.8 : o.g), uW: uv(o.bredde || 0.35), uKr: uv(1), uA: uv(o.a == null ? 0.9 : o.a), uFoamC: uv(col3(T, o.skum || '#eef6fc')) };
      const m = new T.Mesh(g, F.mat(VS_RENN, FS_RENN, u, { lag: 2 })); F.inn(m, 2, 23); const R = OBJ(m, u); R.feste = (i, q) => { u.uAnk.value[i].set(q[0], q[1], q[2]); return R; }; R.k = v => { u.uKr.value = c01(v); m.visible = v > 0.01; return R; }; return R; } });

  /* =====================================================================================================================================================================
     8. ILD (F.ild): flammer som tunger med form og mørke mellomrom, i en takt som følger størrelsen.
     Et bål er mange tunger side om side (store bål er lave og brede, ild_royk.md 8), hver en flate som står langs flammens akse og vender seg mot kameraet. Tungen har
     skarp silhuett, en fot som står og en tupp som svaier, snøres inn og river seg løs i klumper som brenner ut over (pulsen er en virvelring, ild_royk.md 4), og
     mellom tungene er det mørkt: sot og tomrom, ikke glød. Takten er f0 = 1,5 / √bredde Hz (ild_royk.md 1) med lag opp til 3 · f0: en tunge på 6 m pulserer 0,6
     ganger i sekundet, en på 0,5 m to ganger. Fargen følger varmen (gul ved foten, oransje, rød i tuppene, sot over) og blandes som lag, ikke lagt sammen til hvitt.
     Glørne (korn), røyken (slør: mørk over en lys fot) og lyset (I.lys(t): 1700–1850 K, flakker i flammens takt) følger med.
       F.ild(o) → { o3, u, sett, lys(t) → styrke, glor, royk }
       o = { p: [x, y, z], r: bålets radius eller linje: [a, b], n (tunger), bredde (én tunge, i meter slik den skal føles), hoyde, dir: [x, y, z] (flammens akse; standard opp),
             vind: [x, y, z] (legger flammen), farger: [kjerne, gul, oransje, rød], mpu (meter per enhet), glor: 0 = uten, royk: 0 = uten, seed } */
  const VS_ILD = `attribute vec4 aB, aD; varying vec3 vQ, vW; varying float vZ; uniform vec3 uAx; uniform float uH;
void main(){ vec3 b = aB.xyz, ax = normalize(uAx + vec3(aD.z, 0., aD.w) * .25), sd = normalize(cross(ax, cameraPosition - b)); float w = aD.x, h = aD.y * uH; vec3 q = b + sd * position.x * w * .5 + ax * position.y * h;
  vW = q; vQ = vec3(position.x, position.y, aB.w); vec4 mv = viewMatrix * vec4(q, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_ILD = `varying vec3 vQ, vW; varying float vZ; uniform sampler2D uTex; uniform vec3 uC0, uC1, uC2, uC3; uniform float uFxT, uF0, uA, uK;
${CO}
${DEP}
void main(){ float x = vQ.x, y = vQ.y, sd = vQ.z, t = uFxT * uF0 + sd * 3.7, neck = 1. + .24 * sin(6.2832 * (t - y * 1.25)) * y;
  float sway = (texture2D(uTex, vec2(y * .22 - t * .31, sd * .7)).a - .5) * .7 * y * y; vec2 nu = vec2((x - sway) * .16 + sd * 7.3, y * .26 - t * .5);
  float n = texture2D(uTex, nu).g, n2 = texture2D(uTex, nu * 2.4 + vec2(.3, -t * .45)).r, wd = (1. - pow(y, 1.35)) * neck * uK;
  float d = wd * (.5 + .8 * n) - abs(x - sway) - smoothstep(.5, 1., y) * (1. - n2) * .42 - (1. - smoothstep(0., .05, y)) * .3;      /* > 0 inne i tungen; tuppen rives i klumper */
  float a = smoothstep(0., .07, d), soot = smoothstep(-.16, 0., d) * (1. - a) * smoothstep(.25, .8, y), heat = clamp(d * 2.1 + (1. - y) * .55 - y * .4 + (n2 - .5) * .25, 0., 1.);
  vec3 col = heat < .33 ? mix(uC3 * .55, uC3, heat * 3.) : heat < .7 ? mix(uC3, uC2, (heat - .33) / .37) : heat < .93 ? mix(uC2, uC1, (heat - .7) / .23) : mix(uC1, uC0, (heat - .93) / .07);
  float sf = fxSoft(vZ, .35) * uA * (1. - fogK(vW) * .5), A = a * sf; if (A + soot * sf < .004) discard;
  gl_FragColor = vec4(col * A * (.6 + .22 * heat), (A * .72 + soot * .5 * sf)); }`;
  TOOLS.ild = (F, T, S) => o => { o = o || {}; const n = max(1, Math.round((o.n || 10) * (F.q < 0.8 ? 0.75 : 1))), r = rng((o.seed || 1) * 613 + 9), p = o.p || [0, 0, 0], rad = o.r == null ? 1 : o.r, D = o.bredde || 1.2, H = o.hoyde || D * 3.2, mpu = o.mpu || 1, aB = [], aD = [];
    for (let i = 0; i < n; i++) { let q; if (o.linje) { const k = (i + r()) / n; q = [mix(o.linje[0][0], o.linje[1][0], k), mix(o.linje[0][1], o.linje[1][1], k), mix(o.linje[0][2], o.linje[1][2], k)]; } else { const a = r() * TAU, k = Math.sqrt(r()) * rad; q = [p[0] + cos(a) * k, p[1], p[2] + sin(a) * k]; }
      const sc = 0.55 + 0.75 * r(); aB.push(q[0], q[1], q[2], r()); aD.push(D * sc * 1.9, sc * (0.7 + 0.5 * r()), r() - 0.5, r() - 0.5); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(aB), 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(aD), 4)); g.instanceCount = n;
    const fc = o.farger || ['#fff4c8', '#ffc83a', '#ff6a14', '#8a1606'], dr = o.dir || [0, 1, 0], W = o.vind || [0, 0, 0], f0 = 1.5 / Math.sqrt(D * mpu);
    const u = { uAx: uv(new T.Vector3(dr[0] + W[0] * 0.12, dr[1], dr[2] + W[2] * 0.12)), uH: uv(H), uF0: uv(f0), uA: uv(o.a == null ? 1 : o.a), uK: uv(1), uC0: uv(col3(T, fc[0])), uC1: uv(col3(T, fc[1])), uC2: uv(col3(T, fc[2])), uC3: uv(col3(T, fc[3])) };
    const m = new T.Mesh(g, F.mat(VS_ILD, FS_ILD, u, { lag: 2 })); F.inn(m, 2, o.orden == null ? 22 : o.orden); const R = OBJ(m, u), mid = o.linje ? [(o.linje[0][0] + o.linje[1][0]) / 2, (o.linje[0][1] + o.linje[1][1]) / 2, (o.linje[0][2] + o.linje[1][2]) / 2] : p;
    R.f0 = f0; R.mid = mid; R.glor = o.glor === 0 ? null : F.korn('glor', Object.assign({ n: 70, seed: (o.seed || 1) + 1, kilde: o.linje ? { p: o.linje[0], til: o.linje[1], r: 0.1, form: 'linje' } : { p, r: [rad, 0.1, rad], form: 'skive' }, fart: { dir: dr, v: [H * 0.5, H * 1.3], spre: 0.45 }, vind: W, t0: -30 }, typeof o.glor === 'object' ? o.glor : null));
    R.royk = o.royk === 0 ? null : F.slor('royk', Object.assign({ n: 20, seed: (o.seed || 1) + 2, kilde: [mid[0], mid[1] + H * 0.75, mid[2]], r0: o.linje ? D : rad * 0.8, opp: H * 0.7, str: [D * 0.7, D * 1.4], vind: W, hot: fc[3], hotk: 5, alb: 0.45, t0: -30 }, typeof o.royk === 'object' ? o.royk : null));
    /* lyset fra ilden: en fast del fra foten og en som flakker i flammens takt (lag på f0, 2 · f0 og 3 · f0; ild_royk.md 17) */
    R.lys = t => 1 + 0.16 * sin(TAU * f0 * t + 1.3) + 0.09 * sin(TAU * 2 * f0 * t + 4.1) + 0.05 * sin(TAU * 3 * f0 * t + 2.2);
    return R; };

  /* =====================================================================================================================================================================
     9. LYS MED FORM (F.sjakt, F.glod, F.krystall): lys som har kildens form og lander på verden.
     SJAKTA (F.sjakt): en lyssjakt gjennom lufta som er skyggen av det som står foran lyset (gudestråler er skygger, hellig_lys.md 17). Scenen tegnes én gang i lav
     oppløsning sett fra lyset (dybden), og for hvert bildepunkt går skyggeleggeren ti steg langs siktet gjennom sjakta og spør om lyset når fram: figuren, søyler og
     biter kaster mørke striper gjennom støvet i lufta. Der sjakta lander, ligger en LYSPØL på bakken med de samme skyggene i. Støvet i sjakta driver (støyteksturen).
       F.sjakt(o) → { o3, u, sett, sikt(fra, mot), k(styrke) }.  o = { fra: [x, y, z] (lysets plass), mot: [x, y, z] (der midten lander), r (sjaktas radius), farge,
             a (styrke), pol (lyspølens styrke; 0 = uten), bakke (y), kart (lyskartets oppløsning, 256), stov (hvor mye støvet varierer) }
     GLØDEN (F.glod): en glød med kildens form i stedet for en rund kule: 'stripe' (en spalte, en klinge), 'sommer' (stråler ut gjennom sømmer, o.n stråler), 'fasett'
     (kantet som en krystall, med harde glimt i fire eller seks retninger). Mørk kjerne med o.kjerne. Den står i dybden (bak figuren når kilden er bak den).
       F.glod(o) → { o3, u, sett, plass([x, y, z]), k(styrke) }.  o = { form, p, r, farge, kjerne: 0–1 (mørk kjerne), n, vri, a }
     KRYSTALLEN (F.krystall): et materiale for krystall og glass med fasetter (hver flate sin tone), harde glimt som følger vinkelen (ikke en klokke, is_sno_vind_lyn.md
     10) og lys inni (to lag med årer som ligger dypere enn flaten og flytter seg med blikket). F.krystall(o) → materialet. o = { a, b (fargene), inni (lysets farge),
     lys (0–2), glimt, mork: 1 = svart glass som bare leses i kantene }. F.krystallform(h, r, seed) gir en sekskantet stav med spiss. */
  const FS_SJAKT = `varying vec3 vDir; uniform sampler2D uTex, tLD; uniform mat4 uLM; uniform vec3 uLP, uLD, uLC; uniform float uLR, uLL, uA, uFxT, uStov, uKart;
${CO}
${DEP}
float sjLit(vec3 p){ vec4 q = uLM * vec4(p, 1.); vec3 s = q.xyz / q.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 0.; return step(s.z - .004, texture2D(tLD, s.xy).x); }
void main(){ float zs = min(fxScene(), uNF.y * .5); vec3 o = cameraPosition, d = vDir; float dl = length(d); vec3 dn = d / dl;
  /* strålen mot en sylinder rundt lysets akse */
  vec3 oc = o - uLP, a1 = dn - uLD * dot(dn, uLD), b1 = oc - uLD * dot(oc, uLD); float qa = dot(a1, a1), qb = 2. * dot(a1, b1), qc = dot(b1, b1) - uLR * uLR, disc = qb * qb - 4. * qa * qc; if (disc <= 0. || qa < 1e-6) discard;
  float sq = sqrt(disc), t0 = max((-qb - sq) / (2. * qa), 0.), t1 = min((-qb + sq) / (2. * qa), zs * dl); if (t1 <= t0) discard;
  float jit = bayer(gl_FragCoord.xy), acc = 0.; const int N = 10; for (int i = 0; i < N; i++) { float tt = mix(t0, t1, (float(i) + jit) / float(N)); vec3 p = o + dn * tt; float al = dot(p - uLP, uLD); if (al < 0. || al > uLL) continue;
    float rr = length(p - uLP - uLD * al) / uLR, fall = (1. - smoothstep(.55, 1., rr)), dust = 1. - uStov + uStov * 2. * texture2D(uTex, p.xz * .035 + vec2(uFxT * .012, p.y * .05 - uFxT * .02)).r; acc += sjLit(p) * fall * dust; }
  float I = 1. - exp(-acc / float(N) * (t1 - t0) * uA * .11); if (I < .003) discard; gl_FragColor = vec4(uLC * I * .8, 0.); }`;   /* lyset mettes mykt: sjakta blir aldri en hvit flate */
  const FS_POL = `varying vec3 vW; varying float vZ; uniform sampler2D tLD; uniform mat4 uLM; uniform vec3 uLP, uLD, uLC; uniform float uLR, uPk;
${CO}
${DEP}
void main(){ vec4 q = uLM * vec4(vW + vec3(0., .05, 0.), 1.); vec3 s = q.xyz / q.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) discard; float al = dot(vW - uLP, uLD), rr = length(vW - uLP - uLD * al) / uLR;
  float lit = step(s.z - .006, texture2D(tLD, s.xy).x) * (1. - smoothstep(.6, 1., rr)), I = lit * uPk * max(-uLD.y, .15) * fxSoft(vZ - .2, .2); if (I < .003) discard; gl_FragColor = vec4(uLC * I * (1. - fogK(vW)), 0.); }`;
  TOOLS.sjakt = (F, T, S) => o => { o = o || {}; const N = o.kart || 256, dt = new T.DepthTexture(N, N); dt.minFilter = dt.magFilter = T.NearestFilter; const rt = K.rt(N, N, { depthTexture: dt, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), rad = o.r || 4;
    const lc = new T.OrthographicCamera(-rad * 1.15, rad * 1.15, rad * 1.15, -rad * 1.15, 0.5, 200), u = { tLD: uv(dt), uLM: uv(new T.Matrix4()), uLP: uv(new T.Vector3()), uLD: uv(new T.Vector3(0, -1, 0)), uLC: uv(col3(T, o.farge || '#a8c0ee')), uLR: uv(rad), uLL: uv(100), uA: uv(o.a == null ? 1 : o.a), uStov: uv(o.stov == null ? 0.45 : o.stov), uPk: uv(o.pol == null ? 0.5 : o.pol) };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new T.Mesh(g, F.mat(VS_TEPPE, FS_SJAKT, u, { lag: 2, bl: 'add' })); F.inn(m, 2, o.orden == null ? 12 : o.orden);
    const pm = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), F.mat(`varying vec3 vW; varying float vZ; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`, FS_POL, u, { lag: 2, bl: 'add' })); F.inn(pm, 2, (o.orden == null ? 12 : o.orden) - 1); pm.visible = (o.pol == null ? 0.5 : o.pol) > 0;
    const R = OBJ(m, u), a0 = o.a == null ? 1 : o.a; R.pol = pm; R.kam = lc;
    R.sikt = (fra, mot) => { const d = v3n([mot[0] - fra[0], mot[1] - fra[1], mot[2] - fra[2]]), L = v3len([mot[0] - fra[0], mot[1] - fra[1], mot[2] - fra[2]]); lc.position.set(fra[0], fra[1], fra[2]); lc.up.set(0, abs(d[1]) > 0.95 ? 0 : 1, abs(d[1]) > 0.95 ? 1 : 0); lc.lookAt(mot[0], mot[1], mot[2]); lc.far = L + 30; lc.updateProjectionMatrix(); lc.updateMatrixWorld(true);
      u.uLP.value.set(fra[0], fra[1], fra[2]); u.uLD.value.set(d[0], d[1], d[2]); u.uLL.value = L + 6; u.uLM.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse); const by = o.bakke || 0, k = (by - fra[1]) / (d[1] || -1e-3); pm.position.set(fra[0] + d[0] * k, by + 0.02, fra[2] + d[2] * k); pm.scale.set(rad * 3.4 / max(abs(d[1]), 0.3), 1, rad * 3.4 / max(abs(d[1]), 0.3)); return R; };
    R.k = v => { u.uA.value = a0 * v; m.visible = v > 0.004; pm.visible = v > 0.004 && u.uPk.value > 0; return R; }; R.sikt(o.fra || [0, 40, 0], o.mot || [0, 0, 0]);
    /* lyskartet: scenen sett fra lyset (omgivelsene og figurene), tegnet før bildet */
    F.pre.push(() => { if (!m.visible) return; const v0 = m.visible, v1 = pm.visible; K.draw(rt, S.scene, lc, [0, 1]); m.visible = v0; pm.visible = v1; }); return R; };
  const FS_GLOD = `varying vec2 vUv; varying float vZ; uniform vec3 uC; uniform float uForm, uCore, uN, uRot, uK, uSeed;
${CO}
${DEP}
void main(){ vec2 q = vUv * 2. - 1.; float cr = cos(uRot), sr = sin(uRot); q = vec2(cr * q.x - sr * q.y, sr * q.x + cr * q.y); float r = length(q), an = atan(q.y, q.x), I = 0., core = 0.;
  if (uForm < .5) { float ax = abs(q.x), ay = abs(q.y); I = exp(-ay * ay * 190.) * pow(max(1. - ax, 0.), 1.6) + exp(-ay * ay * 14.) * pow(max(1. - ax, 0.), 3.) * .32; core = exp(-ay * ay * 2400.) * step(ax, .82); }
  else if (uForm < 1.5) { float sp = 0.; for (int i = 0; i < 9; i++) { float fi = float(i); if (fi >= uN) break; float a0 = hs(uSeed * 31. + fi * 7.3) * 6.2832, ln = .45 + .55 * hs(uSeed * 13. + fi * 3.1), da = abs(mod(an - a0 + 3.1416, 6.2832) - 3.1416); sp = max(sp, exp(-da * da * 260.) * (1. - smoothstep(0., ln, r)) * smoothstep(.02, .1, r)); } I = sp + exp(-r * r * 30.) * .5; core = exp(-r * r * 500.); }
  else { float k6 = cos(3.1416 / uN) / cos(mod(an + 3.1416 / uN, 6.2832 / uN) - 3.1416 / uN), rp = r / max(k6, .2); I = (1. - smoothstep(.34, .44, rp)) * (.55 + .45 * hs(floor((an + 3.1416) / (6.2832 / uN)) + uSeed)) + pow(max(1. - rp, 0.), 3.) * .5;
    float st = 0.; for (int i = 0; i < 3; i++) { float a0 = float(i) * 3.1416 / 3. + .3, dd = abs(sin(an - a0)); st += exp(-dd * dd * 900.) * pow(max(1. - r, 0.), 2.); } I += st * .7; core = (1. - smoothstep(.12, .2, rp)); }
  float sf = fxSoft(vZ - .1, .25) * uK; if (I * sf < .003 && core * uCore < .01) discard; gl_FragColor = vec4(uC * I * sf * (1. - uCore * core), uCore * core * sf * .9); }`;
  TOOLS.glod = (F, T, S) => o => { o = o || {}; const form = { stripe: 0, sommer: 1, fasett: 2 }[o.form || 'stripe'] || 0, u = { uC: uv(col3(T, o.farge || '#ffd9a0')), uForm: uv(form), uCore: uv(o.kjerne || 0), uN: uv(o.n || 6), uRot: uv(o.vri || 0), uK: uv(o.a == null ? 1 : o.a), uSeed: uv(((o.seed || 1) * 0.618) % 1) };
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), F.mat(`varying vec2 vUv; varying float vZ; void main(){ vUv = uv; vec4 mv = viewMatrix * modelMatrix * vec4(0., 0., 0., 1.); mv.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`, FS_GLOD, u, { lag: 2 })); F.inn(m, 2, o.orden == null ? 28 : o.orden);
    const R = OBJ(m, u), a0 = o.a == null ? 1 : o.a, p = o.p || [0, 0, 0]; m.position.set(p[0], p[1], p[2]); m.scale.setScalar(o.r || 2); R.plass = q => { m.position.set(q[0], q[1], q[2]); return R; }; R.k = v => { u.uK.value = a0 * v; m.visible = v > 0.004; return R; }; return R; };
  const FS_KRY = `varying vec3 vW, vO; uniform vec3 uA, uB, uIn; uniform float uLs, uGl, uDk, uFxT;
${CO}
${LYS}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float fr = pow(1. - max(dot(N, V), 0.), 3.), fc = h21(floor(N.xy * 7. + .5) + floor(N.z * 7. + .5) * 5.3), dk = dot(N, uKey) * .5 + .5;
  vec3 col = mix(uA, uB, clamp(floor((dk * .7 + fc * .55) * 4.) / 3., 0., 1.)) * (uShC * 1.2 + uKeyC * (.25 + .75 * dk));
  vec3 Rf = reflect(-V, N); float sp = pow(max(dot(Rf, normalize(uKey + vec3(0., .2, 0.))), 0.), 60.) + pow(max(dot(Rf, normalize(uRim)), 0.), 40.) * .7; col += (uKeyC + uRimC * uRimK) * step(.5, sp) * uGl * (.6 + .6 * fc);   /* harde glimt: på eller av per fasett */
  vec3 pi1 = vO - V * .35, pi2 = vO - V * .8; float v1 = abs(vn3(pi1 * 2.3) - .5), v2 = abs(vn3(pi2 * 1.4 + 3.) - .5), inn = (1. - smoothstep(.0, .06, v1)) * .7 + (1. - smoothstep(.0, .09, v2)) * .5 + (1. - fr) * .25;
  col += uIn * inn * uLs * (.75 + .25 * sin(uFxT * .9 + vO.y * 2.)) + fxLys(vW) * mix(uA, uB, .6) * .6;                 /* lys inni: årer som ligger dypere enn flaten */
  col = mix(col, uB * (uKeyC + uRimC * uRimK * .6) * 1.2, fr * .6); col = mix(col, vec3(.004, .004, .008) + (uKeyC + uRimC) * fr * fr * .5 + uIn * inn * uLs * .6, uDk);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  TOOLS.krystall = (F, T, S) => o => { o = o || {}; return F.mat(null, FS_KRY, { uA: uv(col3(T, o.a || '#2a4a8a')), uB: uv(col3(T, o.b || '#9ad0ff')), uIn: uv(col3(T, o.inni || '#cfeaff')), uLs: uv(o.lys == null ? 0.8 : o.lys), uGl: uv(o.glimt == null ? 1 : o.glimt), uDk: uv(o.mork ? 1 : 0) }, { lag: 0, bl: 'tett' }); };
  TOOLS.krystallform = (F, T, S) => (h, r, seed) => { const g = new T.CylinderGeometry(r * 0.82, r, h * 0.78, 6, 1).translate(0, h * 0.39, 0).toNonIndexed(), c = new T.ConeGeometry(r * 0.82, h * 0.22, 6, 1).translate(0, h * 0.89, 0).toNonIndexed(), pa = g.attributes.position.array, pb = c.attributes.position.array, P = new Float32Array(pa.length + pb.length); P.set(pa); P.set(pb, pa.length);
    const q = rng((seed || 1) * 97); const sx = 0.85 + 0.3 * q(), sz = 0.85 + 0.3 * q(); for (let i = 0; i < P.length; i += 3) { P[i] *= sx; P[i + 2] *= sz; } const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.computeVertexNormals(); return o; };

  /* =====================================================================================================================================================================
     10. HOLD MED LIV (FX.hold): for kroppen. Rene funksjoner av tiden som gir vinkler og vekter; arten legger dem på sine egne ben og akser (KORT §4: mål aksene i
     hver modell). FX.hold.pose(kjede, vinkler, akse) lager en pose for f.add, der akse er hvilken Euler-akse som nikker i den modellen (0, 1 eller 2).
       pust(t, o) → [vinkel per ledd]   pusten går oppover ryggen: innpust raskere enn utpust, takten etter størrelsen ((3,3–5 s) · √(H / 1,75 m)), o = { n, T, a, lag }
       skjelv(t, o) → [vinkel per ledd] et skjelv under 3 Hz som ikke er en ren sinus (to takter), o = { n, hz (2,2), a, seed }; aldri i roten
       hale(t, o) → [vinkel per ledd]   halen lever i holdet: to langsomme pendler (0,13 og 0,23 Hz ved 5 m) som en bølge ut mot tuppen, o = { n, a, L, seed }
       oppspill(t, t0, o) → { opp, slag, hofte, bryst, hode, armer }   vektene for et slag i t0: et oppspill motsatt vei som bygges sakte og HOLDES (o.hold s), bruddet på
           et øyeblikk, og gruppene etter tur (hoftene først, så brystet, hodet og armene, ett til to bilder hver: KORT «Lederen kommer av nøklene»), o = { inn, hold, ut, steg }
       vandre(t, t0, o) → [vinkel per ledd]  et skjelv som vandrer gjennom en kjede etter et tungt stopp i t0 (i stedet for frosne bilder), o = { n, hz, a, lag, demp } */
  FX.hold = { pose: (kjede, v, akse, k) => { const P = {}; kjede.forEach((b, i) => { const a = [0, 0, 0]; a[akse == null ? 1 : akse] = (v[i] || 0) * (k == null ? 1 : k); P[b] = a; }); return P; },
    pust(t, o) { o = o || {}; const n = o.n || 3, Tp = o.T || 6, a = o.a == null ? 0.02 : o.a, lag = o.lag == null ? 0.22 : o.lag, out = []; for (let i = 0; i < n; i++) { const ph = ((t - i * lag) / Tp % 1 + 1) % 1, s = ph < 0.4 ? sm5(ph / 0.4) : 1 - sm5((ph - 0.4) / 0.6); out.push(a * (s - 0.45) * (0.7 + 0.3 * i / max(1, n - 1))); } return out; },
    skjelv(t, o) { o = o || {}; const n = o.n || 3, hz = min(o.hz || 2.2, 2.9), a = o.a == null ? 0.01 : o.a, sd = o.seed || 1, out = []; for (let i = 0; i < n; i++) out.push(a * (0.62 * sin(TAU * hz * t + sd * 3 + i * 1.7) + 0.38 * sin(TAU * hz * 0.63 * t + sd * 5 + i * 2.9)) * (0.6 + 0.4 * sin(TAU * 0.31 * t + i))); return out; },
    hale(t, o) { o = o || {}; const n = o.n || 4, a = o.a == null ? 0.05 : o.a, L = o.L || 5, f1 = 0.13 * Math.sqrt(5 / L), f2 = 0.23 * Math.sqrt(5 / L), sd = o.seed || 1, out = []; for (let i = 0; i < n; i++) { const u = (i + 1) / n; out.push(a * u * (0.6 * sin(TAU * f1 * t - u * 1.6 + sd) + 0.4 * sin(TAU * f2 * t - u * 2.4 + sd * 2.3))); } return out; },
    oppspill(t, t0, o) { o = o || {}; const inn = o.inn == null ? 0.9 : o.inn, hold = o.hold == null ? 0.5 : o.hold, ut = o.ut == null ? 2.4 : o.ut, st = o.steg == null ? 1 / 30 : o.steg, a = t - t0, opp = a < 0 ? sm5((a + inn + hold) / inn) : 0;
      const sl = d => { const b = a - d; return b < 0 ? 0 : K.back(c01(b / 0.2), 2.1) * (1 - sm5((b - ut + 0.9) / 0.9)); }; return { opp, slag: sl(0), hofte: sl(0), bryst: sl(st), hode: sl(2 * st), armer: sl(3 * st) }; },
    vandre(t, t0, o) { o = o || {}; const n = o.n || 4, hz = min(o.hz || 2.6, 2.9), a = o.a == null ? 0.05 : o.a, lag = o.lag == null ? 0.07 : o.lag, dm = o.demp == null ? 3.2 : o.demp, out = []; for (let i = 0; i < n; i++) { const b = t - t0 - i * lag; out.push(b < 0 ? 0 : a * (0.6 + 0.4 * i / max(1, n - 1)) * Math.exp(-dm * b) * sin(TAU * hz * b)); } return out; } };

  /* =====================================================================================================================================================================
     11. SKALAEN, FØTTENE, STEGENE OG HOPPET (Opus 15.12, «Før Fable 2.0»; Jazz 14.12: «forsikre at fable har nok verktøy»). For det som har sviktet mest i bevegelsen: føtter
     som sklir og svever (Dialga, Palkia, Kyurem), knær som vipper over (Kyurem), bølger og hopp i feil fart for størrelsen (Manaphy), og små arter som hopper stivt (Victini).
     Rene funksjoner av tiden. Ingenting her tegner noe: arten legger tallene på sine egne ben, og FX.fot retter beina til slutt.
     SKALAEN: FX.skala(mpu) med mpu = meter per enhet i filmen. Tyngden i filmens enheter, og tidene som følger av den. Det øyet kjenner igjen, er fallet: en ting som faller
       h meter, bruker √(2h / 9,81) s uansett hvem som slipper den (kjemper.md: tid ∝ √størrelse).
       FX.skala(mpu) → { g, fall(h), lufttid(h), v0(h), takt(H, Hs), bolge(λ, dyp) }   h, λ og dyp i filmens enheter. lufttid(h) = et hopp med toppen h over der det lettet.
         takt(H, Hs) = hvor mye langsommere en kropp på H meter beveger seg enn en på Hs (√(H / Hs)): spillets Regigigas er 3,7 m; er filmens 25 m, går brølet 2,6 ganger så sakte.
         bolge(λ, dyp) → { c (fart, enheter/s), T (periode, s) } for en bølge med lengden λ: ω² = g·k·tanh(k·dyp) (dypt vann uten dyp). En dønning på 100 m går 12,5 m/s med 8 s.
     FOTEN: FX.fot(fig, o) løser lår, legg og fot etter at posene og riggen er skrevet: ankelen står der filmen sier, kneet peker mot polen, og foten ligger flatt langs bakken
       med figurens retning. Lengdene og fotens hvile måles én gang (figuren i hvile). Lårets vridning fra posen beholdes, så kneet bøyer seg i polens plan uten å vri flaten.
       const ik = FX.fot(fig, { bein: [['LThigh', 'LLeg', 'LFoot'], ['RThigh', 'RLeg', 'RFoot']], pol: [[0.5, 0, 1], [-0.5, 0, 1]], rig })
         pol: kneets retning i figurens ramme (X venstre, Y opp, Z fram); Regigigas peker knærne ut og fram. rig: X.rig-en hvis arten har en (løses i rig.post), ellers fig.late.
       ik.sett(i, [x, y, z], { vekt, flat, rull, normal })   ankelen i verden (vekt 0–1 mot posen), flat 0–1 (foten langs bakken), rull (rad: hælen opp, foten dreies om tåa),
                                                           normal (bakkens normal, standard [0, 1, 0]). Gjelder bare dette bildet: uten sett() står benet som posen.
       ik.saale(i) → ankelens høyde over sålen i hvile (i verden), så en fot på bakken y har ankelen i y + saale.  ik.lengde(i) → [lår, legg] i verden.
     STEGENE: FX.gang(o) gir føttenes baner fra en liste med avtrykk. Foten står til den løftes (hælen opp, rull), svinger i en bue og settes ned på tiden. Tung (Regigigas):
       løftes raskt, bæres høyt og settes ned langsomt og flatt; lett: en jevn bue og hælen først. kropp(t) gir dyppet etter hvert nedslag (kroppen synker og fjærer opp) og
       hvilken fot som bærer (vekten flyttes over støttefoten før den andre løftes), så hofta kan følge.
       const G = FX.gang({ start: [[xL, yL, zL], [xR, yR, zR]], steg: [{ t, fot: 0 | 1, p: [x, y, z], sving, loft, rull }], sving: 0.8, loft: 0.35, tung: 1, dypp: 0.06, dyppT: 0.15, rull: 0.35 })
         dyppT: sekunder fra nedslaget til kroppen er lavest (Regigigas i GO: 0,3–0,5 s med 0,8 s per steg; ganget med FX.skala().takt for filmens størrelse). rull: hælen opp før
         svingen (0 = foten løftes flatt, som Regigigas i GO).
       G.fot(i, t) → { p, luft (0–1 i svingen, 0 når den står), rull }   G.kropp(t) → { dypp (enheter, negativ ned), side (0 = venstre bærer, 1 = høyre) }   G.nedslag = [t, …]
     HOPPET: FX.hopp(t, o) gir et hopp med sats, en bane med ekte tyngde og en landing som fjærer. Satsen er kort og dyp, kroppen strekkes i lufta etter farten, og landingen
       klemmer sammen og fjærer ut med et lite overskudd. Armene, ørene og halen legges på fra fasene (u), med X.follow og X.chain.
       FX.hopp(t, { t0 (når føttene slipper), fra, til, h (toppen over det høyeste av fra og til), g, sats: 0.14, land: 0.26, dypp: 0.1, klem: 0.16, strekk: 0.1, daleg: 1, dal: [h, s] }) →
         daleg: tyngden på vei ned som del av g (1 = et vanlig kast; Victini daler: opp 0,45 s og ned 0,65 s i leiren gir daleg ≈ 0,48). dal: den siste høyden h tas mykt over s
         sekunder (GO: Victini daler den siste 0,1 · høyden over 0,6 s). Victini lander uten klem: klem 0, dypp 0, sats 0–0,3 (satsen er hodet og hendene, ikke knærne).
         { p (figurens rot), fase ('ro' | 'sats' | 'luft' | 'land' | 'etter'), u (0–1 i fasen), sq (1 = som i hvile, < 1 klemt, > 1 strukket), dypp (roten ned i sats og landing),
           fot (1 = føttene i bakken), tuck (0–1 beina trukket opp, størst på toppen), fart: [vx, vy, vz], lufttid, t1 (landingen) }
       FX.hopp.rekke(t, hopp, o) → det samme for en rekke hopp fra o.fra: hopp = [{ t0, til, h, … }], hvert fra der det forrige landet. */
  FX.skala = mpu => { mpu = mpu || 1; const g = 9.81 / mpu;
    return { mpu, g, fall: h => Math.sqrt(2 * max(h, 0) / g), lufttid: h => 2 * Math.sqrt(2 * max(h, 0) / g), v0: h => Math.sqrt(2 * g * max(h, 0)), takt: (H, Hs) => Math.sqrt(H / (Hs || 1)),
      bolge: (lam, dyp) => { const k = TAU / lam, w = Math.sqrt(g * k * (dyp ? Math.tanh(k * dyp) : 1)); return { c: w / k, T: TAU / w }; } }; };
  FX.fot = (f, o) => { o = o || {}; const T = G3D.T(), B = f.bones, bein = o.bein || [['LThigh', 'LLeg', 'LFoot'], ['RThigh', 'RLeg', 'RFoot']], n = bein.length;
    const L = bein.map(l => l.map(k => B[k])); for (const l of L) if (l.some(b => !b)) throw new Error('FX.fot: ben mangler (' + bein.map(x => x.join('/')).join(', ') + ')');
    const pol = bein.map((_, i) => new T.Vector3(...((o.pol && o.pol[i]) || [0, 0, 1])).normalize()), Y = new T.Vector3(0, 1, 0);
    const A = new T.Vector3(), Bk = new T.Vector3(), C = new T.Vector3(), Kn = new T.Vector3(), Tg = new T.Vector3(), D = new T.Vector3(), P = new T.Vector3(), u0 = new T.Vector3(), u1 = new T.Vector3(), v0 = new T.Vector3(), v1 = new T.Vector3(), w0 = new T.Vector3(), w1 = new T.Vector3(), sc = new T.Vector3();
    const q = new T.Quaternion(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), qr = new T.Quaternion(), qp = new T.Quaternion(), qw = new T.Quaternion(), qy = new T.Quaternion(), qt = new T.Quaternion(), M = new T.Matrix4(), inv = new T.Matrix4();
    /* hvilen: figuren uten poser og uten rigg, målt i figurens ramme (rotens), så filmen kan flytte og skalere figuren etterpå */
    const late0 = f.late; f.late = null; if (f.clear) f.clear(); if (f.apply) f.apply(); f.late = late0; f.root.updateWorldMatrix(true, true); inv.copy(f.root.matrixWorld).invert();
    const loc = (b, v) => b.getWorldPosition(v).applyMatrix4(inv), box = new T.Box3().setFromObject(f.root), y0 = box.min.clone().applyMatrix4(inv).y;
    f.root.getWorldQuaternion(qr); const qri = qr.clone().invert();
    const R = L.map(([t, l, fo]) => { const a = loc(t, new T.Vector3()), b = loc(l, new T.Vector3()), c = loc(fo, new T.Vector3()); const ch = fo.children.find(x => x.isBone), fl = ch ? loc(ch, new T.Vector3()).setY(c.y).distanceTo(c) : 0.35 * b.distanceTo(c);
      return { l1: a.distanceTo(b), l2: b.distanceTo(c), saale: c.y - y0, fl, fq: qri.clone().multiply(fo.getWorldQuaternion(new T.Quaternion())) }; });
    const goal = bein.map(() => ({ on: false, p: new T.Vector3(), vekt: 1, flat: 1, rull: 0, normal: new T.Vector3(0, 1, 0) }));
    const setW = (b, qn) => { b.parent.getWorldQuaternion(qp); b.quaternion.copy(qp.invert().multiply(qn)); b.updateWorldMatrix(false, true); };   /* benets dreining i verden */
    const solve = () => { if (!goal.some(g => g.on)) return; f.root.updateWorldMatrix(true, true); f.root.matrixWorld.decompose(D, qw, sc); const s = sc.x;
      const fw = new T.Vector3(0, 0, 1).applyQuaternion(qw); qy.setFromAxisAngle(Y, Math.atan2(fw.x, fw.z));   /* bare figurens retning rundt loddlinja: foten følger ikke en lent kropp */
      for (let i = 0; i < n; i++) { const g = goal[i]; if (!g.on) continue; g.on = false; const [bt, bl, bf] = L[i], l1 = R[i].l1 * s, l2 = R[i].l2 * s;
        bt.getWorldPosition(A); bl.getWorldPosition(Bk); bf.getWorldPosition(C); Tg.copy(C).lerp(g.p, c01(g.vekt));
        if (g.rull) { const ax = new T.Vector3(1, 0, 0).applyQuaternion(qy), fwd = new T.Vector3(0, 0, 1).applyQuaternion(qy), pv = Tg.clone().addScaledVector(fwd, R[i].fl * s).addScaledVector(Y, -R[i].saale * s);   /* tåa står: ankelen dreies om den */
          Tg.sub(pv).applyQuaternion(qt.setFromAxisAngle(ax, g.rull)).add(pv); }
        D.subVectors(Tg, A); let d = D.length(); if (d < 1e-6) continue; D.multiplyScalar(1 / d); d = min(max(d, abs(l1 - l2) + 1e-4 * s), (l1 + l2) * 0.9995);
        P.copy(pol[i]).applyQuaternion(qw); P.addScaledVector(D, -P.dot(D)); if (P.lengthSq() < 1e-8) P.set(0, 0, 1).applyQuaternion(qw).addScaledVector(D, -D.z); P.normalize();
        const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(max(0, l1 * l1 - a * a)); Kn.copy(A).addScaledVector(D, a).addScaledVector(P, hh); Tg.copy(A).addScaledVector(D, d);
        /* låret: fra (retningen, polen) nå til (retningen, polen) i løsningen, så vridningen fra posen står */
        u0.subVectors(Bk, A).normalize(); v0.copy(P).addScaledVector(u0, -P.dot(u0)); if (v0.lengthSq() < 1e-8) v0.set(0, 1, 0).addScaledVector(u0, -u0.y); v0.normalize(); w0.crossVectors(u0, v0);
        u1.subVectors(Kn, A).normalize(); v1.copy(P).addScaledVector(u1, -P.dot(u1)).normalize(); w1.crossVectors(u1, v1);
        q0.setFromRotationMatrix(M.makeBasis(u0, v0, w0)); q1.setFromRotationMatrix(M.makeBasis(u1, v1, w1)); q.copy(q1).multiply(q0.invert());
        bt.getWorldQuaternion(qt); setW(bt, q.multiply(qt));
        /* leggen: rett mot ankelens mål */
        bl.getWorldPosition(Bk); bf.getWorldPosition(C); u0.subVectors(C, Bk).normalize(); u1.subVectors(Tg, Bk).normalize(); q.setFromUnitVectors(u0, u1); bl.getWorldQuaternion(qt); setW(bl, q.multiply(qt));
        /* foten: flat langs bakken i figurens retning (hvilen), dreid om tåa med rull, og blandet med posen etter flat */
        if (g.flat > 0) { bf.getWorldQuaternion(qt); q.copy(qy).multiply(R[i].fq); if (g.normal.y < 0.9999) q.premultiply(q0.setFromUnitVectors(Y, g.normal)); if (g.rull) q.premultiply(q1.setFromAxisAngle(new T.Vector3(1, 0, 0).applyQuaternion(qy), g.rull)); setW(bf, qt.slerp(q, c01(g.flat))); } } };
    if (o.rig) { const p0 = o.rig.post; o.rig.post = () => { if (p0) p0(); solve(); }; } else { const l0 = f.late; f.late = F_ => { if (l0) l0(F_); solve(); }; }
    return { sett(i, p, q_) { const g = goal[i]; q_ = q_ || {}; g.on = true; g.p.set(p[0], p[1], p[2]); g.vekt = q_.vekt == null ? 1 : q_.vekt; g.flat = q_.flat == null ? 1 : q_.flat; g.rull = q_.rull || 0; if (q_.normal) g.normal.set(...q_.normal).normalize(); else g.normal.set(0, 1, 0); return this; },
      saale: i => { f.root.updateWorldMatrix(true, false); f.root.matrixWorld.decompose(D, qw, sc); return R[i].saale * sc.y; }, lengde: i => { f.root.matrixWorld.decompose(D, qw, sc); return [R[i].l1 * sc.x, R[i].l2 * sc.x]; }, solve }; };
  FX.gang = o => { o = o || {}; const steg = (o.steg || []).slice().sort((a, b) => a.t - b.t), sw0 = o.sving || 0.8, lf0 = o.loft == null ? 0.35 : o.loft, tung = o.tung == null ? 1 : o.tung, dp0 = o.dypp == null ? 0.06 : o.dypp, dT = o.dyppT || 0.15, rl0 = o.rull == null ? 0.35 : o.rull;
    const per = [0, 1].map(i => { const l = [{ t: -1e9, p: (o.start || [[0, 0, 0], [0, 0, 0]])[i] }]; for (const s of steg) if (s.fot === i) l.push({ t: s.t, p: s.p, sw: s.sving || sw0, lf: s.loft == null ? lf0 : s.loft, rl: s.rull == null ? rl0 : s.rull, dp: s.dypp == null ? dp0 : s.dypp }); return l; });
    const G = { nedslag: steg.map(s => s.t) };
    G.fot = (i, t) => { const l = per[i]; let k = 0; while (k + 1 < l.length && l[k + 1].t <= t) k++; const nx = l[k + 1];
      if (!nx || t < nx.t - nx.sw) { const r = nx ? sm5((t - (nx.t - nx.sw * 1.35)) / (nx.sw * 0.35)) * nx.rl : 0; return { p: l[k].p.slice(), luft: 0, rull: r }; }   /* står; hælen løftes rett før svingen */
      const u = c01((t - (nx.t - nx.sw)) / nx.sw), a = l[k].p, b = nx.p, e = tung ? sm5(Math.pow(u, 0.9)) : sm5(u), up = tung ? Math.sin(PI * Math.pow(u, 0.7)) : Math.sin(PI * u);
      const rull = nx.rl * (1 - sm5(u / 0.45)) - (tung ? 0 : 0.18 * sm5((u - 0.6) / 0.4) * (1 - sm5((u - 0.95) / 0.05)));
      return { p: [mix(a[0], b[0], e), mix(a[1], b[1], e) + nx.lf * up, mix(a[2], b[2], e)], luft: u, rull }; };
    G.kropp = t => { let dy = 0; for (let i = 0; i < 2; i++) for (const s of per[i]) { const a = t - s.t; if (s.t < -1e8 || a < 0 || a > 10 * dT) continue; const x = a / dT; dy -= (s.dp || 0) * x * Math.exp(1 - x) * (1 + 0.12 * Math.sin(TAU * a * 2.2) * Math.exp(-3 * a)); }
      const st = [0, 1].map(i => G.fot(i, t).luft > 0 ? 0 : 1); let side = 0.5; if (st[0] && !st[1]) side = 0; else if (st[1] && !st[0]) side = 1;
      else { const nl = [0, 1].map(i => { for (const s of per[i]) if (s.t > t) return s.t - s.sw; return 1e9; }), nx = nl[0] <= nl[1] ? 0 : 1, k = sm5(1 - (nl[nx] - t) / 0.5);
        side = nl[nx] > 1e8 ? 0.5 : 0.5 + (nx === 0 ? 0.5 : -0.5) * k; }   /* begge står: vekten går over på foten som blir stående før den andre løftes */
      return { dypp: dy, side }; };
    return G; };
  FX.hopp = (t, o) => { const g = o.g || 9.81, gn = g * (o.daleg == null ? 1 : o.daleg), fra = o.fra || [0, 0, 0], til = o.til || fra, h = max(o.h == null ? 0.3 : o.h, 1e-4), t0 = o.t0 || 0, sats = o.sats == null ? 0.14 : o.sats, land = o.land == null ? 0.26 : o.land;
    const dp = o.dypp == null ? 0.1 : o.dypp, kl = o.klem == null ? 0.16 : o.klem, str = o.strekk == null ? 0.1 : o.strekk, dal = o.dal || [0, 0], dH = min(max(dal[0], 0), h * 0.9), dT = max(dal[1], 0), top = max(fra[1], til[1]) + h;
    const tu = Math.sqrt(2 * (top - fra[1]) / g), td = Math.sqrt(2 * max(top - til[1] - dH, 0) / gn), TT = tu + td + (dH > 0 ? dT : 0), t1 = t0 + TT, vy0 = g * tu, vd = gn * td;   /* opp med g, ned med gn, så den siste biten (dal) mykt */
    const vx = (til[0] - fra[0]) / TT, vz = (til[2] - fra[2]) / TT, R = { lufttid: TT, t1, fart: [0, 0, 0] };
    if (t < t0 - sats) return Object.assign(R, { p: fra.slice(), fase: 'ro', u: 0, sq: 1, dypp: 0, fot: 1, tuck: 0 });
    if (t < t0) { const u = (t - (t0 - sats)) / sats, c = sm5(u / 0.62) * (1 - sm5((u - 0.62) / 0.38)), push = sm5((u - 0.62) / 0.38);   /* ned i knærne, så strekket i avsparket */
      return Object.assign(R, { p: [fra[0], fra[1] - dp * c, fra[2]], fase: 'sats', u, sq: 1 - kl * c + str * push, dypp: dp * c, fot: 1, tuck: 0 }); }
    if (t < t1) { const a = t - t0, u = a / TT; let y, vy;
      if (a < tu) { y = fra[1] + vy0 * a - 0.5 * g * a * a; vy = vy0 - g * a; }
      else if (a < tu + td) { const b = a - tu; y = top - 0.5 * gn * b * b; vy = -gn * b; }
      else { const c = c01((a - tu - td) / dT), m0 = max(-vd * dT, -3 * dH), y0 = til[1] + dH, c2 = c * c, c3 = c2 * c;   /* Hermite fra farten i fallet til ro på bakken */
        y = (2 * c3 - 3 * c2 + 1) * y0 + (c3 - 2 * c2 + c) * m0 + (-2 * c3 + 3 * c2) * til[1]; vy = ((6 * c2 - 6 * c) * y0 + (3 * c2 - 4 * c + 1) * m0 + (-6 * c2 + 6 * c) * til[1]) / max(dT, 1e-3); }
      return Object.assign(R, { p: [fra[0] + vx * a, y, fra[2] + vz * a], fase: 'luft', u, sq: 1 + str * min(1, abs(vy) / vy0), dypp: 0, fot: 0, tuck: Math.sin(PI * min(1, a / (tu + td))), fart: [vx, vy, vz] }); }
    if (t < t1 + land) { const u = (t - t1) / land, imp = dH > 0 ? 0.3 : min(1.4, Math.sqrt(2 * gn * (top - til[1])) / max(vy0, 1e-3)), c = (u < 0.22 ? sm5(u / 0.22) : Math.cos(PI * 1.25 * (u - 0.22) / 0.78) * Math.exp(-3.2 * (u - 0.22))) * imp;   /* klemmet, et lite overskudd og ro */
      return Object.assign(R, { p: [til[0], til[1] - dp * max(c, 0), til[2]], fase: 'land', u, sq: 1 - kl * c, dypp: dp * max(c, 0), fot: 1, tuck: 0 }); }
    return Object.assign(R, { p: til.slice(), fase: 'etter', u: 1, sq: 1, dypp: 0, fot: 1, tuck: 0 }); };
  FX.hopp.rekke = (t, hopp, o) => { o = o || {}; let fra = o.fra || [0, 0, 0], r = null;
    for (let i = 0; i < hopp.length; i++) { const hp = Object.assign({}, o, hopp[i], { fra }), nx = hopp[i + 1]; r = FX.hopp(t, hp); r.i = i; if (!nx || t < nx.t0 - (nx.sats == null ? (o.sats == null ? 0.14 : o.sats) : nx.sats)) return r; fra = hp.til || fra; }
    return r || FX.hopp(t, Object.assign({}, o, { fra })); };

  /* =====================================================================================================================================================================
     12. HAVET (F.hav og FX.sprang; Opus 15.12, «Før Fable 2.0»): bølger i riktig fart for størrelsen. Manaphy v1 hadde en bølge i 400 m/s, og v2 og v3 ble rettet for hånd
     uten kilder (Jazz 14.12: «bølgene beveger seg ikke slik bølger gjør spesielt ikke på størrelsen der» og «HValen på slutten hopper rart»). Her er farten ikke et tall du
     velger: den følger av lengden, dypet og skalaen (ω² = g·k·tanh(k·dyp), g = 9,81 / mpu). En dønning på 100 m går 12,5 m/s med 8 s mellom toppene; en krusning på 1 m
     går 1,25 m/s. Kildene og tallene: work/raids3d/verktoy/vann.md.
     FLATEN er en sum av Gerstner-bølger (toppene spisse, dalene runde, vannet går i ringer og ikke bortover) rundt en hovedretning, med et spekter rundt den dominerende
     lengden (Pierson–Moskowitz-formen) og den signifikante høyden Hs. Skummet kommer der flaten folder seg (Jacobi-determinanten under 1: toppene som brekker) og rives opp av
     støyen; lyset slipper gjennom tynne topper i motlys (grønnblått), himmelen speiles etter vinkelen (Fresnel), og sola glitrer. Nettet er en skive med tette ringer i midten
     (senter), og bølgene tones ut før kanten. Tett flate i omgivelsenes lag (lag 0).
       S.hav = F.hav({ mpu: 1, lambda: 40, Hs: 2, retning: [1, 0], spre: 0.6, n: 10, dyp: 0 (dypt), skarp: 0.75, senter: [x, z], r: 600, y: 0, skum: 0.7, glitter: 1,
                       farger: { dyp: '#0b2a3a', lys: '#2fa39a', himmel: '#9cc4dc', horisont: '#d8e6ee', skum: '#eef6fa', sol: '#fff2d6' }, sol: [x, y, z] (retning), seed })
       hav.hoyde(x, z, t) → y        hav.punkt(x, z, t) → [x, y, z] der vannet i (x, z) er nå        hav.normal(x, z, t) → [nx, ny, nz]
       hav.fart(x, z, t) → [vx, vy, vz] vannets fart i flaten (til sprut, skum og det som flyter)   hav.tabell() → [{ lambda, c, T, A, retning }]
     REGNET: F.hav({ regn: 0–1 }) eller hav.regn(v): ringer fra dråpene på flaten (Kyogre-familien), med F.korn('regn') for dråpene i lufta.
     KROPPER I VANNET: hav.inni(i, { a, b, r, farge, demp, synlig }) (i 0–3): en kapsel inne i vannet som synes gjennom flaten, mørkere og blåere jo dypere den ligger, og bare der
       refleksen ikke tar over: hvalen i bølgen (Manaphy), Kyogre under flaten. Flere kapsler gir en form. Den tegnes ikke selv: den er bare det vi ser gjennom vannet.
       hav.inniHval({ p, retning: [x, z], L, finne, hale, farge, demp }) bruker alle fire til en hval (kroppen, brystfinnene og haleflikene).
     RINGENE: hav.ring(i, { p: [x, z], t0, A, lambda }) (i 0–7): ringer etter et plask. Fronten går med gruppefarten, toppene med fasefarten (en ring trekker nye ringer etter
       seg innenfra), og høyden faller med avstanden og tiden. A = 0 slår ringen av.
     DØNNINGEN: hav.dyning({ t0, s0 (avstand fra land når den starter), H0, T (perioden, s), retning: [x, z] (mot land), land: [x, z] (et punkt på strandlinja), bredde (m langs
       kammen med myke ender; uten = uendelig), midt (kammens midte langs strandlinja), dyp: s → dypet
       s ut fra land (standard: en strand med helling 0,03), gamma: 0,78 }) gir én lang bølge som kommer inn mot land. Farten er √(g·(dyp + H)) der det er grunt (og bølgens
       egen fart der det er dypt), høyden følger Greens lov (H ∝ dyp^−¼) mens den grunnes opp, og den brekker når H > gamma · dyp (McCowan): fronten blir bratt, leppa kastes
       fram og faller på 0,76 · √(2H / g) (den kastes ut og ned; Nazaré målt), og det som går videre, er en lavere front av hvitt vann. tilstand(t) → { s, H, c, dyp, brekk (0–1), leppe (0–1) }. kam(t, n, halv) → n punkter langs toppen.
     SPRANGET (FX.sprang(t, o)): en kropp som bryter flaten. Tyngdepunktet går en rett linje under vann og en ballistisk bane over (g fra skalaen); holdningen er målt
       (research/hav_hval_maalt.md). slag 'hval', stil 'hode' (standard, det hele spranget i sanntid, Capehart): ut i 45° med 10 m/s, tyngdepunktet 2–3 m oppe, og
       stigningen i en S-kurve: fort mens bakkroppen er i vannet (fronten flater ut før halen er ute, kroppen bøyd), roligere i lufta, vannrett på toppen og inn med hodet
       først, 16–20° ned. Lite rull (under 30–45°), luffene langs siden. Halestammen bøyer opp i innslaget, og sporen er under 1,1 s etter hodet. Kroppen følger ikke
       banen som en pil: banen vender rundt 90°, kroppen rundt 60°. stil 'rygg' (ryggfallet, Tonga, sett i sakte film): brattere ut, ruller over på ryggen med luffen rett ut
       og opp, svingende, og faller flatt. slag 'bue' (delfin, fisk, Manaphy): nesen følger banen litt etter. Knølhvaler (Segre m.fl. 2020): 1,1–8,9 m/s i 14–82°, rull 2–178°.
       o = { t0 (tyngdepunktet i flaten), p: [x, y, z], v, a (rad over vannrett), retning (rad om loddlinja), L (lengden, standard 13), r (halve tykkelsen), g, slag, stil,
       rull (rad), land (stigningen i innslaget, − = nesen ned), slagHz (halens slag før den bryter), etter (bue: sekunder med etterslep) }
       → { p, yaw, pitch, rull, fase ('under' | 'ut' | 'luft' | 'treff' | 'etter'), ute (0–1 av kroppen over vann), finne (0 langs kroppen, 1 rett ut), finneOpp (0–1),
         hale (rad, + opp), bue (rad, + = ryggen svaier, − = bøyd som en bue), renn (0–1: skjørtet av vann), tHode, tHale (halen fri), tTopp, tTreff (= tNed: første
         kontakt), tBorte, topp, lufttid, stil, plask: [{ navn: 'ut' | 'treff', t, p, R, hoyde, soyle, retning }] }
       Plaskene er forslag til F.vann.plask: en vegg langs innslaget som vokser bakover langs kroppen (målt: 0,13 L etter 0,45 s, 0,34 L etter 0,95 s, 0,4 L og 1,3 L lang
       etter 1,2 s). FX.sprang.tall(o) gir tallene til selvsjekken i sekunder fra snuten bryter flaten, som målingene.
     SKUMMET (FX.GLSL.SKUM, i F.hav og til egne skyggeleggere; trenger motorens felles GLSL): vec4 skum(tex, p (meter), t, tett (0–1; over 1 koker det), alder (s), fw
       (meter per bildepunkt: length(fwidth(p)))) → (dekningen, normalens skråning i x og z, mørket i foldene). Ferskt skum er klumper med lyse buler og mørke folder, så sola
       tegner formen; det eldes til blonder rundt boblene som sprekker, tynnes og er borte etter rundt 12 s. tex er settets støy (F.U.uTex).
     BREKKET SOM ELDES: dyning gir også treff (når leppa treffer flaten), Hb (høyden da), alder(x, z, t) (sekunder siden fronten av hvitt vann gikk over punktet, eller null)
       og oppsprut(n, halv) (forslag til F.vann.plask langs kammen der leppa treffer). Flaten tegner skummet bak fronten selv: ferskt og kokende der leppa slo ned, blonder bak. */
  /* SKUM: hvitt vann med form (se SKUMMET over). Cellene (F2 − F1, rundt 1,8 m) gir blondene, støyen gir klumpene og foldene; langt unna blir blondene snittet, ikke støy. */
  const SKUM = `vec2 skCel(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), r = o + .15 + .7 * vec2(h21(i + o), h21(i + o + 19.7)) - f; float d = dot(r, r); d2 = d < d1 ? d1 : min(d2, d); d1 = min(d1, d); }
  return sqrt(vec2(d1, d2)); }
float skH(sampler2D tx, vec2 z){ return texture2D(tx, z).b * .62 + texture2D(tx, z * 3.3 + .37).r * .38; }
vec4 skum(sampler2D tx, vec2 p, float t, float tett, float alder, float fw){ if (tett < .003) return vec4(0., 0., 0., 1.);
  float ag = clamp(alder / 12., 0., 1.), kok = clamp(tett - 1., 0., 1.), tt = min(tett, 1.); vec2 q = p * .021 + vec2(t, -t * .7) * .0012; float e = .006, h = skH(tx, q), hx = skH(tx, q + vec2(e, 0.)), hz = skH(tx, q + vec2(0., e));
  vec2 nb = vec2(h - hx, h - hz) * (5. + 7. * kok) * (1. - .75 * ag), c = skCel(p * .55 + (h - .5) * 3.); float ed = c.y - c.x, w = mix(.55, .06, sqrt(ag)), aa = fw * .55 + 1e-3;
  float lace = 1. - smoothstep(w - aa, w + aa, ed); lace = mix(lace, min(w * 1.6, 1.), smoothstep(.12, .5, aa));
  float hf = texture2D(tx, q * 4.1 + .19).g, body = smoothstep(.38, .62, (h * .45 + hf * .55) * .8 + tt * .5 - ag * 1.1), cov = max(body, lace * (.3 + .7 * tt) * (1. - ag * ag)) * smoothstep(0., .2, tt) * (1. - smoothstep(.8, 1., ag));
  return vec4(cov, nb, mix(.5, 1., smoothstep(.3, .62, h)) * (1. - .25 * kok)); }
`;
  FX.GLSL.SKUM = SKUM;
  const HAV = `uniform vec4 uW[12], uWp[12]; uniform float uNw, uY0, uHs; uniform vec2 uC, uFade; uniform vec4 uRg[8], uRgK[8]; uniform vec4 uDy, uDy2; uniform vec2 uDyL, uDyW;
float havCh(float x){ float e = exp(clamp(x, -20., 20.)); return .5 * (e + 1. / e); } float havTh(float x){ float e = exp(clamp(2. * x, -40., 40.)); return (e - 1.) / (e + 1.); }
void hav(vec2 p, float t, out vec3 d, out vec3 nn, out float J, out float fb, out float sw, out float kt){
  float r0 = length(p - uC), fa = 1. - smoothstep(uFade.x, uFade.y, r0); d = vec3(0.); nn = vec3(0., 1., 0.); fb = 0.; sw = 0.; kt = 0.; float jxx = 1., jzz = 1., jxz = 0.;
  for (int i = 0; i < 12; i++) { if (float(i) >= uNw) break; vec4 w = uW[i], q = uWp[i]; float th = w.z * dot(w.xy, p) - q.x * t + q.y, S = sin(th), C = cos(th), A = w.w * fa, QA = q.z * A, WA = w.z * A;
    d.x += QA * w.x * C; d.z += QA * w.y * C; d.y += A * S; nn.x -= w.x * WA * C; nn.z -= w.y * WA * C; nn.y -= q.z * WA * S;
    jxx -= q.z * WA * w.x * w.x * S; jzz -= q.z * WA * w.y * w.y * S; jxz -= q.z * WA * w.x * w.y * S; }
  J = jxx * jzz - jxz * jxz;
  for (int i = 0; i < 8; i++) { vec4 r = uRg[i]; if (r.w == 0.) continue; vec4 k = uRgK[i]; float a = t - r.z; if (a <= 0.) continue;
    vec2 dv = p - r.xy; float rr = length(dv) + 1e-3, fr = k.z * a, wd = 3.1416 / k.x + .12 * fr, env = exp(-(rr - fr) * (rr - fr) / (wd * wd)) + .45 * (1. - smoothstep(0., fr + 1e-3, rr)) * smoothstep(0., wd, rr);
    float amp = r.w * env * inversesqrt(1. + rr * k.x * .25) * exp(-a / k.w), ph = k.x * (rr - k.y * a), dA = -amp * k.x * sin(ph); d.y += amp * cos(ph); nn.xz -= dv / rr * dA; }
  if (uDy.w > 0.) { vec2 dd = uDy.xy; float u = dot(p - uDyL, dd), x = (u - uDy.z) / uDy2.x, st = uDy2.y, sx = x > 0. ? 1. + 3. * st : 1., xf = x * sx, sh = 1. / havCh(xf), pr = sh * sh;
    float dn = -.22 * exp(-(x - 1.5) * (x - 1.5) / .5) * (.4 + .6 * st), H = uDy.w * fa * (uDyW.y > 0. ? 1. - smoothstep(uDyW.y * .6, uDyW.y, abs(dot(p - uDyL, vec2(-dd.y, dd.x)) - uDyW.x)) : 1.), yy = H * (pr + dn), lp = uDy2.z * H * exp(-(x - .15) * (x - .15) / .12) * smoothstep(.35, 1., pr);
    d.y += yy; d.xz += dd * lp; sw = yy; kt = smoothstep(.8, .97, pr) + smoothstep(.2, .8, lp / max(H, 1e-3)); nn.xz -= dd * H * (-2. * pr * havTh(xf) * sx / uDy2.x + dn * -2. * (x - 1.5) / .5 / uDy2.x); fb += uDy2.w * smoothstep(.3, .8, pr) * smoothstep(-.35, .3, x); }   /* hvitt på forsiden og krøllen; ryggen er glatt (skummet bak kommer fra havBore) */
}
`;
  const VS_HAV = `varying vec3 vW; varying vec2 vP0; varying float vZ, vH; uniform float uFxT;
${HAV}
void main(){ vec4 w0 = modelMatrix * vec4(position, 1.); vec2 p = w0.xz; vec3 d, nn; float J, fb, sw, kt; hav(p, uFxT, d, nn, J, fb, sw, kt); vec3 w = vec3(p.x + d.x, uY0 + d.y, p.y + d.z);
  vW = w; vP0 = p; vH = d.y; vec4 mv = viewMatrix * vec4(w, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_HAV = `varying vec3 vW; varying vec2 vP0; varying float vZ, vH; uniform float uFxT; uniform sampler2D uTex; uniform vec3 uDeep, uScat, uSky, uHor, uFoamC, uSunC, uSun; uniform float uSkum, uGlit;
uniform vec4 uInA[4], uInB[4], uInC[4]; uniform float uDyS[24], uDyH[24], uMpu, uRegn; uniform vec4 uDyB;
${CO}
${HAV}
${SKUM}
/* regn på flaten (Kyogre-familien): ringer som tennes og brer seg ut fra dråper i to lag celler (0,6 og 0,4 m), tettheten uRegn 0–1; gir skråningen til normalen */
vec2 havRegn(vec2 p, float t){ vec2 n = vec2(0.); for (int l = 0; l < 2; l++) { float s = l == 0 ? 1.6 : 2.7; vec2 q = p * s + float(l) * 7.31, i = floor(q), f = fract(q);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), c = i + o; float h = h21(c + float(l) * 31.7); if (h > uRegn) continue;
    float ph = fract(t * (.9 + .5 * h21(c + 9.1)) + h * 13.); vec2 d = o + .2 + .6 * vec2(h21(c + 3.1), h21(c + 5.7)) - f; float r = length(d), x_ = r - ph * .85;
    n += d / max(r, 1e-3) * sin(x_ * 42.) * exp(-x_ * x_ * 90.) * (1. - ph) * (1. - ph) * s; } }
  return n * .06; }
/* brekket som eldes: når fronten av hvitt vann gikk over punktet (dønningens tabell, 24 steg fra brekket) og hvor høy den var da → (tett, alder i s); 0 der den ikke har vært */
vec2 havBore(vec2 p, float t){ if (uDyB.z < .5 || t < uDyB.x) return vec2(0.); float s = -dot(p - uDyL, uDy.xy), tp = -1., hh = 0.;
  for (int i = 0; i < 23; i++) { float a = uDyS[i], b = uDyS[i + 1]; if (s <= a && s > b) { float f = (a - s) / max(a - b, 1e-4); tp = uDyB.x + (float(i) + f) * uDyB.y; hh = mix(uDyH[i], uDyH[i + 1], f); } }
  if (tp < 0. || tp > t) return vec2(0.); return vec2(hh + .8 * (1. - smoothstep(0., 1.6, abs(tp - uDyB.w - .5))), t - tp); }
/* en kapsel inne i vannet (hvalen i bølgen, Kyogre under flaten): avstanden langs siktet fra flaten til kroppen, eller -1 (iq, kapsel-skjæring) */
float havCap(vec3 ro, vec3 rd, vec3 pa, vec3 pb, float r){ vec3 ba = pb - pa, oa = ro - pa; float baba = dot(ba, ba), bard = dot(ba, rd), baoa = dot(ba, oa), rdoa = dot(rd, oa), oaoa = dot(oa, oa);
  float a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - r * r * baba, h = b * b - a * c;
  if (h >= 0.) { float t = (-b - sqrt(h)) / a, y = baoa + t * bard; if (y > 0. && y < baba) return t; vec3 oc = y <= 0. ? oa : ro - pb; b = dot(rd, oc); c = dot(oc, oc) - r * r; h = b * b - c; if (h > 0.) return -b - sqrt(h); } return -1.; }
void main(){ vec3 d, nn; float J, fb, sw, kt; hav(vP0, uFxT, d, nn, J, fb, sw, kt); if (uRegn > 0.) nn.xz -= havRegn(vP0 * uMpu, uFxT); vec3 N = normalize(nn), V = normalize(cameraPosition - vW), L = normalize(uSun); float nv = dot(N, V); if (nv < .02) { N = normalize(N + V * (.02 - nv)); nv = .02; }
  float fr = .02 + .98 * pow(1. - nv, 5.); vec3 R = reflect(-V, N), sky = mix(uHor, uSky, pow(clamp(R.y, 0., 1.), .45));
  float th = clamp((d.y - sw) / max(uHs, 1e-3) + .35, 0., 1.6) + 1.4 * min(kt, 1.), sss = pow(clamp(dot(V, -L) * .5 + .5, 0., 1.), 5.) * th * (1. - fr);
  vec3 water = uDeep * (uShC * 1.6 + uKeyC * (.25 + .55 * max(dot(N, L), 0.))) + uScat * sss * (uKeyC * .9 + .1);
  float sp = smoothstep(.62, .8, texture2D(uTex, vP0 * .9 + vec2(uFxT * .07, -uFxT * .05)).b * .6 + texture2D(uTex, vP0 * 2.3 - uFxT * .11).g * .4);   /* glitter i punkter, ikke en flate */
  vec3 col = mix(water, sky * (.55 + .45 * uKeyC), fr) + uSunC * min(pow(max(dot(R, L), 0.), 220.) * 3.5 * uGlit * sp, 1.4);
  float tc = clamp((1. - J) * 2.4 - .22, 0., 1.); vec2 bo = havBore(vP0, uFxT); float tet = max(tc * .85, bo.x) + fb * 1.1, ald = fb > .35 ? 0. : bo.x > tc * .85 ? bo.y : 2.5 * (1. - tc);
  /* kroppene inne i vannet: mørkere og blåere jo dypere de ligger, og bare der refleksen ikke tar over (1 - fr) */
  vec3 rd = normalize(refract(-V, N, .75)); for (int i = 0; i < 4; i++) { vec4 A = uInA[i], B = uInB[i], Cc = uInC[i]; if (B.w <= 0.) continue; float tt = havCap(vW, rd, A.xyz, B.xyz, A.w); if (tt < 0.) continue;
    float k = exp(-tt * B.w) * (1. - fr * .8); col = mix(col, mix(uDeep * (uShC * 2. + uKeyC * .4), Cc.rgb * (uShC + uKeyC * (.35 + .45 * max(L.y, 0.))), exp(-tt * B.w * .6)), k * Cc.w); }
  /* skummet med form: klumper som sola tegner, mørke folder, blonder når det eldes (SKUM) */
  vec2 pm = vP0 * uMpu; vec4 sk = skum(uTex, pm, uFxT, tet, ald, length(fwidth(pm))); vec3 Nf = normalize(N + vec3(sk.y, 0., sk.z));
  vec3 fc = uFoamC * (uShC * (.55 + .5 * sk.w) + uKeyC * (.3 + .7 * max(dot(Nf, L), 0.)) * sk.w) + uScat * sss * .5; col = mix(col, fc, clamp(sk.x * uSkum, 0., 1.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const LEPPE = 0.76;   /* leppa kastes ut og ned, så den faller fortere enn fra ro: Nazaré målt 1,3–1,5 s for en forside på 15–19 m, mot √(2H / g) = 1,75–1,95 s */
  TOOLS.hav = (F, T, S) => o => { o = o || {}; const mpu = o.mpu || 1, g = 9.81 / mpu, lp = o.lambda || 40, Hs = o.Hs == null ? 2 : o.Hs, dyp = o.dyp || 0, n = min(12, o.n || 10), sk = o.skarp == null ? 0.75 : o.skarp;
    const r = rng((o.seed || 7) * 131 + 3), ret = o.retning || [1, 0], a0 = Math.atan2(ret[1], ret[0]), spre = o.spre == null ? 0.6 : o.spre, wp = Math.sqrt(g * TAU / lp), W = [];
    for (let i = 0; i < n; i++) { const lam = lp * Math.pow(0.32, (i + 0.5) / n - 0.18) * (0.92 + 0.16 * r()), k = TAU / lam, om = Math.sqrt(g * k * (dyp ? Math.tanh(k * dyp) : 1)), wo = Math.sqrt(g * k);
      const Sw = Math.pow(wo, -5) * Math.exp(-1.25 * Math.pow(wp / wo, 4)), an = a0 + spre * (r() - 0.5) * 2 * (0.5 + 0.5 * i / n); W.push({ lam, k, om, Sw: Sw * wo, d: [cos(an), sin(an)], ph: r() * TAU }); }
    const sw = W.reduce((s, w) => s + w.Sw, 0) || 1; for (const w of W) { w.A = min(Math.sqrt(w.Sw / sw * Hs * Hs / 8), 0.13 / w.k); w.Q = min(1, sk / (w.k * w.A * n + 1e-6)); }
    const u = { uW: uv(Array.from({ length: 12 }, (_, i) => W[i] ? new T.Vector4(W[i].d[0], W[i].d[1], W[i].k, W[i].A) : new T.Vector4())), uWp: uv(Array.from({ length: 12 }, (_, i) => W[i] ? new T.Vector4(W[i].om, W[i].ph, W[i].Q, 0) : new T.Vector4())),
      uNw: uv(n), uY0: uv(o.y || 0), uHs: uv(max(Hs, 1e-3)), uC: uv(new T.Vector2(...(o.senter || [0, 0]))), uFade: uv(new T.Vector2((o.r || 600) * 0.55, (o.r || 600) * 0.92)),
      uRg: uv(Array.from({ length: 8 }, () => new T.Vector4())), uRgK: uv(Array.from({ length: 8 }, () => new T.Vector4(1, 1, 1, 1))), uDy: uv(new T.Vector4()), uDy2: uv(new T.Vector4(1, 0, 0, 0)), uDyL: uv(new T.Vector2()),
      uInA: uv(Array.from({ length: 4 }, () => new T.Vector4())), uInB: uv(Array.from({ length: 4 }, () => new T.Vector4())), uInC: uv(Array.from({ length: 4 }, () => new T.Vector4())),
      uDyS: uv(new Array(24).fill(0)), uDyH: uv(new Array(24).fill(0)), uDyB: uv(new T.Vector4()), uMpu: uv(mpu), uDyW: uv(new T.Vector2()), uRegn: uv(o.regn || 0), uSkum: uv(o.skum == null ? 0.7 : o.skum), uGlit: uv(o.glitter == null ? 1 : o.glitter), uSun: uv(new T.Vector3(...(o.sol || [0.3, 0.25, -1]))) };
    const fg = Object.assign({ dyp: '#0b2a3a', lys: '#2fa39a', himmel: '#9cc4dc', horisont: '#d8e6ee', skum: '#eef6fa', sol: '#fff2d6' }, o.farger || {});
    Object.assign(u, { uDeep: uv(col3(T, fg.dyp)), uScat: uv(col3(T, fg.lys)), uSky: uv(col3(T, fg.himmel)), uHor: uv(col3(T, fg.horisont)), uFoamC: uv(col3(T, fg.skum)), uSunC: uv(col3(T, fg.sol)) });
    /* skiva: ringer med lik faktor mellom (tette i midten) og na sektorer */
    const R1 = o.r || 600, r0 = max(0.25, o.r0 || lp / 40), nr = o.ringer || 150, na = o.sektorer || 160, f = Math.pow(R1 / r0, 1 / (nr - 1)), pos = [0, 0, 0], idx = [];
    for (let j = 0; j < nr; j++) { const rr = r0 * Math.pow(f, j); for (let i = 0; i < na; i++) { const an = TAU * i / na; pos.push(cos(an) * rr, 0, sin(an) * rr); } }
    for (let i = 0; i < na; i++) idx.push(0, 1 + (i + 1) % na, 1 + i);
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na; i++) { const a = 1 + j * na + i, b = 1 + j * na + (i + 1) % na, c = a + na, e = b + na; idx.push(a, b, c, c, b, e); }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); ge.setIndex(idx);
    const m = new T.Mesh(ge, F.mat(VS_HAV, FS_HAV, u, { lag: 0, bl: 'tett' })); m.position.set((o.senter || [0, 0])[0], 0, (o.senter || [0, 0])[1]); F.inn(m, 0, o.orden == null ? 1 : o.orden);
    /* det samme i JavaScript (samme tall som skyggeleggeren): forflytningen i punktet p der vannet var i ro */
    const Dy = { on: 0, d: [1, 0], uc: 0, H: 0, Lw: 1, st: 0, lip: 0, fb: 0, L: [0, 0] }, RG = Array.from({ length: 8 }, () => null);
    const D = (px, pz, t) => { const c = u.uC.value, r0_ = Math.hypot(px - c.x, pz - c.y), fa = 1 - sm5((r0_ - u.uFade.value.x) / (u.uFade.value.y - u.uFade.value.x)); let dx = 0, dy = 0, dz = 0;
      for (const w of W) { const th = w.k * (w.d[0] * px + w.d[1] * pz) - w.om * t + w.ph, A = w.A * fa, QA = w.Q * A; dx += QA * w.d[0] * cos(th); dz += QA * w.d[1] * cos(th); dy += A * sin(th); }
      for (const q of RG) { if (!q) continue; const a = t - q.t0; if (a <= 0) continue; const vx = px - q.p[0], vz = pz - q.p[1], rr = Math.hypot(vx, vz) + 1e-3, fr = q.cg * a, wd = PI / q.k + 0.12 * fr;
        const env = Math.exp(-(rr - fr) * (rr - fr) / (wd * wd)) + 0.45 * (1 - sm5(rr / (fr + 1e-3))) * sm5(rr / wd); dy += q.A * env / Math.sqrt(1 + rr * q.k * 0.25) * Math.exp(-a / q.tau) * cos(q.k * (rr - q.cp * a)); }
      if (Dy.on) { const uu = (px - Dy.L[0]) * Dy.d[0] + (pz - Dy.L[1]) * Dy.d[1], x = (uu - Dy.uc) / Dy.Lw, sx = x > 0 ? 1 + 3 * Dy.st : 1, sh = 1 / Math.cosh(x * sx), pr = sh * sh, dn = -0.22 * Math.exp(-(x - 1.5) * (x - 1.5) / 0.5) * (0.4 + 0.6 * Dy.st), W_ = u.uDyW.value,
          H = Dy.H * fa * (W_.y > 0 ? 1 - sm5((abs((px - Dy.L[0]) * -Dy.d[1] + (pz - Dy.L[1]) * Dy.d[0] - W_.x) - W_.y * 0.6) / (W_.y * 0.4)) : 1);
        dy += H * (pr + dn); const lp_ = Dy.lip * H * Math.exp(-(x - 0.15) * (x - 0.15) / 0.12) * sm5((pr - 0.35) / 0.65); dx += Dy.d[0] * lp_; dz += Dy.d[1] * lp_; }
      return [dx, dy, dz]; };
    const p0 = (x, z, t) => { let px = x, pz = z; for (let i = 0; i < 5; i++) { const d = D(px, pz, t); px = x - d[0]; pz = z - d[2]; } return [px, pz]; };
    const H = { o3: m, u, W, g, mpu };
    H.punkt = (x, z, t) => { const q = p0(x, z, t), d = D(q[0], q[1], t); return [q[0] + d[0], u.uY0.value + d[1], q[1] + d[2]]; };
    H.hoyde = (x, z, t) => H.punkt(x, z, t)[1];
    H.regn = v => { u.uRegn.value = c01(v); return H; };   /* regnet på flaten 0–1 (med F.korn('regn') for dråpene i lufta) */
    H.normal = (x, z, t) => { const e = 0.05 * (o.mpu ? 1 / o.mpu : 1), a = H.hoyde(x + e, z, t) - H.hoyde(x - e, z, t), b = H.hoyde(x, z + e, t) - H.hoyde(x, z - e, t); return v3n([-a, 2 * e, -b]); };
    H.fart = (x, z, t) => { const q = p0(x, z, t), h = 1 / 240, a = D(q[0], q[1], t - h), b = D(q[0], q[1], t + h); return [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h), (b[2] - a[2]) / (2 * h)]; };
    H.tabell = () => W.map(w => ({ lambda: +(w.lam * mpu).toFixed(2), c: +(w.om / w.k * mpu).toFixed(2), T: +(TAU / w.om).toFixed(2), A: +(w.A * mpu).toFixed(3), retning: [+w.d[0].toFixed(2), +w.d[1].toFixed(2)] }));
    /* En kropp inne i vannet som synes gjennom flaten (i 0–3): en kapsel fra a til b med radius r, fargen (kroppens), og hvor fort den forsvinner med dypet (demp: per enhet
       siktlinje i vann; 0,15 for klart vann, 0,4 for grumsete). Flere kapsler gir en form (kropp, hale, finner). Uten a (eller synlig 0) er den borte. */
    H.inni = (i, q) => { q = q || {}; const A = u.uInA.value[i], B = u.uInB.value[i], Cc = u.uInC.value[i]; if (!q.a || q.synlig === 0) { B.w = 0; return H; }
      A.set(q.a[0], q.a[1], q.a[2], q.r || 1); B.set(q.b[0], q.b[1], q.b[2], q.demp || 0.18); const c = hex(q.farge || '#1c2430'); Cc.set(c[0], c[1], c[2], q.synlig == null ? 1 : q.synlig); return H; };
    /* En hval inne i vannet av alle fire kapslene: kroppen, de to lange brystfinnene (fram på kroppen, feid bakover) og haleflikene på tvers. q = { p: [x, y, z] (midten),
       retning: [x, z] (dit hodet peker), L (lengden), finne (0 langs kroppen, 1 rett ut), hale (rad, + opp), farge, demp, synlig }. Uten p er den borte. */
    H.inniHval = q => { q = q || {}; if (!q.p || q.synlig === 0) { for (let i = 0; i < 4; i++) H.inni(i, {}); return H; } const L = q.L || 14, p = q.p, d0 = q.retning || [1, 0], dl = Math.hypot(d0[0], d0[1]) || 1, dx = d0[0] / dl, dz = d0[1] / dl, sx = -dz, sz = dx;
      const at = (f, s_, y) => [p[0] + dx * f * L + sx * s_ * L, p[1] + (y || 0) * L, p[2] + dz * f * L + sz * s_ * L], fi = c01(q.finne == null ? 0.6 : q.finne), sw = mix(1.2, 0.15, fi), hv = q.hale || 0, c = { farge: q.farge || '#1a2430', demp: q.demp || 0.12, synlig: q.synlig };
      H.inni(0, Object.assign({ a: at(0.34, 0), b: at(-0.32, 0, -0.01), r: 0.11 * L }, c));
      for (const [i, sd] of [[1, 1], [2, -1]]) { const r0 = at(0.15, 0.1 * sd, -0.04), ln = 0.3 * L; H.inni(i, Object.assign({ a: r0, b: [r0[0] + (sx * sd * cos(sw) - dx * sin(sw)) * ln, r0[1] - 0.06 * L, r0[2] + (sz * sd * cos(sw) - dz * sin(sw)) * ln], r: 0.025 * L }, c)); }
      const tp = at(-0.5, 0, Math.sin(hv) * 0.05); H.inni(3, Object.assign({ a: [tp[0] - sx * 0.17 * L, tp[1], tp[2] - sz * 0.17 * L], b: [tp[0] + sx * 0.17 * L, tp[1], tp[2] + sz * 0.17 * L], r: 0.03 * L }, c)); return H; };
    H.ring = (i, q) => { q = q || {}; if (!q.A) { RG[i] = null; u.uRg.value[i].set(0, 0, 0, 0); return H; } const lam = q.lambda || lp / 8, k = TAU / lam, cp = Math.sqrt(g / k), cg = 0.5 * cp, tau = q.tau || 3 * Math.sqrt(lam / g) * 4;
      RG[i] = { p: q.p || [0, 0], t0: q.t0 || 0, A: q.A, k, cp, cg, tau }; u.uRg.value[i].set(RG[i].p[0], RG[i].p[1], RG[i].t0, q.A); u.uRgK.value[i].set(k, cp, cg, tau); return H; };
    /* dønningen: toppens plass og høyde regnes fram i faste steg fra t0 (en ren funksjon av tiden), og skyggeleggeren får tilstanden før hvert bilde */
    H.dyning = q => { q = q || {}; const dir = v3n([(q.retning || [-1, 0])[0], 0, (q.retning || [-1, 0])[1]]), Ld = q.land || [0, 0], gam = q.gamma || 0.78, Tp = q.T || 8, dypAv = q.dyp || (s => 0.4 + 0.03 * max(s, 0)), t0 = q.t0 || 0;
      const kd = s => { const k0 = TAU * TAU / (g * Tp * Tp), d = max(dypAv(s), 0.05); return k0 / Math.pow(Math.tanh(Math.pow(k0 * d, 0.75)), 2 / 3); };   /* bølgetallet for perioden Tp i dypet (Fenton og McKee 1990, innen 1,7 %) */
      const dt = 1 / 60, tab = []; let s = q.s0 == null ? 400 : q.s0; const d0 = max(dypAv(s), 0.05), H0 = q.H0 || 1; let brk = -1, Hb = 0;
      for (let i = 0; i < 60 * 120 && s > -20; i++) { const d = max(dypAv(s), 0.05), k = kd(s), cLin = Math.sqrt(g / k * Math.tanh(k * d)); let Hh = H0 * Math.pow(d0 / d, 0.25), b = 0;
        if (brk < 0 && Hh > gam * d) { brk = i * dt; Hb = Hh; } if (brk >= 0) { const tf = LEPPE * Math.sqrt(2 * Hb / g), a = i * dt - brk; b = c01(a / tf); Hh = mix(Hb, max(0.5 * d, 0.06 * Hb), sm5(c01((a - tf * 0.6) / (tf * 3)))); }
        const c = d < 0.2 * TAU / k ? Math.sqrt(g * (d + Hh)) : cLin; tab.push([s, Hh, c, d, b, TAU / k]); s -= c * dt; }
      /* brekket som eldes: fronten av hvitt vann i 24 steg fra brekket (til skummet bak den), og når leppa treffer flaten (√(2H / g) etter brekket) */
      const tb = brk < 0 ? null : t0 + brk, tfl = brk < 0 ? 0 : LEPPE * Math.sqrt(2 * Hb / g), ib = brk < 0 ? 0 : Math.round(brk / dt), nE = tab.length - 1, stp = brk < 0 ? 1 : max((nE - ib) * dt / 23, dt);
      if (tb != null) { for (let k = 0; k < 24; k++) { const j = min(nE, Math.round(ib + k * stp / dt)); u.uDyS.value[k] = tab[j][0]; u.uDyH.value[k] = tab[j][1] / Hb; } u.uDyB.value.set(tb, stp, 1, tb + tfl); } else u.uDyB.value.set(0, 1, 0, 0);
      const st = t => { const i = (t - t0) / dt; if (i <= 0) return tab[0]; const j = min(floor(i), tab.length - 2), f_ = i - j, A = tab[j], B = tab[j + 1]; return A.map((v, k_) => mix(v, B[k_], f_)); };
      const Y = { tab, tBrekk: tb, Hb, treff: tb == null ? null : tb + tfl,
        /* n punkter langs toppen av bølgen (verden), halv bredde på hver side av linja gjennom land, til sprut (F.korn) og en kropp som svømmer i den */
        kam(t, n, halv) { const z = Y.tilstand(t), px = -dir[2], pz = dir[0], out = []; for (let i = 0; i < (n || 9); i++) { const s_ = ((i + 0.5) / (n || 9) - 0.5) * 2 * (halv || 40), x = Ld[0] - dir[0] * z.s + px * s_, zz = Ld[1] - dir[2] * z.s + pz * s_; out.push([x, H.hoyde(x, zz, t), zz]); } return out; },
        tilstand(t) { const z = st(t), brekk = brk < 0 ? 0 : z[4]; return { s: z[0], H: z[1], c: z[2], dyp: z[3], lambda: z[5], brekk, leppe: brekk * (1 - sm5((t - (t0 + brk) - LEPPE * Math.sqrt(2 * Hb / g) * 1.4) / 0.8)) }; } };
      /* sekunder siden fronten av hvitt vann gikk over (x, z), eller null (samme tabell som flaten) */
      Y.alder = (x, z, t) => { if (tb == null || t < tb) return null; const s_ = -((x - Ld[0]) * dir[0] + (z - Ld[1]) * dir[2]), S_ = u.uDyS.value;
        for (let k = 0; k < 23; k++) if (s_ <= S_[k] && s_ > S_[k + 1]) { const tp = tb + (k + (S_[k] - s_) / max(S_[k] - S_[k + 1], 1e-4)) * stp; return tp > t ? null : t - tp; } return null; };
      /* oppspruten der leppa treffer: n forslag til F.vann.plask langs kammen, litt foran toppen; størrelsen følger brekkhøyden (vann.md) */
      Y.oppsprut = (n, halv) => Y.treff == null ? [] : Y.kam(Y.treff, n || 7, halv || 30).map((p, i) => { const j = (i * 7 + 3) % 5 / 4, x = p[0] + dir[0] * (0.5 + 0.4 * j) * Hb, z = p[2] + dir[2] * (0.5 + 0.4 * j) * Hb;
        return { t0: Y.treff + 0.12 * j, p: [x, H.hoyde(x, z, Y.treff), z], R: (0.2 + 0.15 * j) * Hb, hoyde: (0.5 + 0.35 * ((i * 3) % 4) / 3) * Hb, soyle: 0, retning: [dir[0], dir[2]], seed: 31 + i }; });
      if (q.bredde) u.uDyW.value.set(q.midt || 0, q.bredde / 2);   /* en endelig kam: bredde (m langs kammen) med myke ender, midt = forskyvning langs kammen fra land */
      F.pre.push(() => { const t = F.t, on = t >= t0 - 0.01, z = Y.tilstand(t); Dy.on = on ? 1 : 0; if (!on) { u.uDy.value.w = 0; return; }
        Dy.d = [dir[0], dir[2]]; Dy.L = Ld; Dy.uc = -z.s; Dy.H = z.H; Dy.Lw = max(z.lambda / 5.5, 0.4); Dy.st = c01(z.H / (gam * z.dyp)) ** 2; Dy.lip = z.leppe * 1.4; Dy.fb = z.brekk;
        u.uDy.value.set(Dy.d[0], Dy.d[1], Dy.uc, Dy.H); u.uDy2.value.set(Dy.Lw, Dy.st, Dy.lip, Dy.fb); u.uDyL.value.set(Ld[0], Ld[1]); });
      return Y; };
    return H; };
  FX.sprang = (t, o) => { o = o || {}; const hval = (o.slag || 'hval') !== 'bue', rygg = hval && o.stil === 'rygg', g = o.g || 9.81, L = o.L || 13, yaw = o.retning || 0, t0 = o.t0 || 0, P = o.p || [0, 0, 0], Fr = Math.sqrt(L / 13);
    /* standardene: 'hode' er det hele spranget målt i sanntid (Capehart: 45°, 10 m/s, hodet først 16–20° ned, rull under 30–45°); 'rygg' er ryggfallet (Tonga: stort rull, flatt fall) */
    const v = o.v == null ? (rygg ? 8.2 : hval ? 10 : 4) : o.v, a = o.a == null ? (rygg ? 1.2 : hval ? 0.79 : 0.8) : o.a, aL = o.land == null ? (rygg ? 0.12 : -0.2) : o.land, ru = o.rull == null ? (rygg ? 2.4 : hval ? 0.4 : 0) : o.rull;
    const r = o.r == null ? 0.11 * L : o.r, ch = cos(a), sh = sin(a), dx = Math.sin(yaw) * ch, dz = Math.cos(yaw) * ch, hx = Math.sin(yaw), hz = Math.cos(yaw), vy = v * sh, tH = t0 - 0.5 * L / max(v, 0.1), tT = vy / g, tN = 2 * tT, topp = vy * vy / (2 * g);
    const tHale = t0 + 0.5 * L / max(v, 0.1), sm3 = k => { k = c01(k); return k * k * (3 - 2 * k); }, S_ = x => sm3((c01((x - tH) / max(t0 + tN - tH, 0.01)) - 0.15) / 0.7);
    /* stigningen ('hval'): en S-kurve fra snuten bryter flaten til tyngdepunktet er tilbake i flaten. Den går fort mens bakkroppen er i vannet, roligere i lufta, og ender
       med nesen ned (land) i innslaget; målt: 28° opp ved +0,65 s, vannrett på toppen, 9–12° ned, 16–20° ned i innslaget. 'bue' følger banen litt etter. */
    const et = o.etter == null ? 0.25 : o.etter, lag = x => { const q = x - t0; return q < 0 ? vy : q < tN ? vy - g * q : -vy; };
    const pitchAt = x => hval ? a - (a - aL) * S_(x) : Math.atan2((lag(x) + lag(x - et) + lag(x - 2 * et)) / 3, v * ch);
    /* innslaget: første gang det laveste punktet (snuten når nesen peker ned, ellers buken eller enden) når flaten etter toppen */
    let tI = t0 + tN; if (hval) for (let x = t0 + tT; x < t0 + tN + 1.5; x += 1 / 120) { const q = x - t0, y = vy * q - 0.5 * g * q * q, pq = pitchAt(x); if (y - max(0.5 * L * abs(sin(pq)) + 0.015 * L * abs(cos(pq)), r * abs(cos(pq))) <= 0) { tI = x; break; } }
    const bI = tI - t0, pI = [P[0] + v * dx * bI, P[1] + vy * bI - 0.5 * g * bI * bI, P[2] + v * dz * bI], vyI = vy - g * bI, b = t - t0, tB = tI + (rygg ? 0.6 : 1.1) * Fr;
    let p, fase; if (b < 0) { p = [P[0] + v * dx * b, P[1] + vy * b, P[2] + v * dz * b]; fase = t < tH ? 'under' : 'ut'; }
    else if (t < tI) { p = [P[0] + v * dx * b, P[1] + vy * b - 0.5 * g * b * b, P[2] + v * dz * b]; fase = 'luft'; }
    else { const c = t - tI, k = (1 - Math.exp(-1.2 * c)) / 1.2; p = [pI[0] + v * dx * k, pI[1] + vyI * k - 0.12 * L * (1 - Math.exp(-c / 0.7)), pI[2] + v * dz * k]; fase = t < tB ? 'treff' : 'etter'; }
    let pitch = pitchAt(t), rull; if (hval && t > tI) pitch = mix(pitchAt(tI), rygg ? -0.05 : aL - 0.3, sm5((t - tI) / 0.9));   /* hode: nesen dykker videre til rundt 20–30° ned mens kroppen glir inn */
    if (rygg) rull = ru * sm3((t - t0 + 0.2) / (bI + 0.2)) + (t > tI ? 0.08 * ru * sm5((t - tI) / 0.6) : 0); else rull = hval ? ru * S_(t) : ru * sm5(c01(b / max(tN, 0.01)));
    const half = 0.5 * L * abs(sin(pitch)), th = r * abs(cos(pitch)), ute = t < tH ? 0 : c01((p[1] - P[1] + half + th) / max(2 * (half + th), 1e-3));
    /* kroppen til riggen. finne: 0 langs kroppen, 1 rett ut (hode: luffene langs siden uten å vifte, målt; rygg: rett ut og opp og svinger sakte, Tonga); finneOpp 0–1.
       hale (rad, + opp): kraftslagene før den bryter flaten, og halestammen som bøyer opp i innslaget. bue (rad, + = ryggen svaier, − = rygg som en bue): fronten flater
       ut før halen er ute (målt), og ryggfallet svaier. renn: det hvite skjørtet av bakkroppen til halen er fri, og drypp etter. */
    const ai = t > tH && t < tB ? 1 : 0, finne = rygg ? 0.15 + 0.85 * sm5((t - tH + 0.2) / 0.6) * (1 - 0.7 * c01((t - tI) / 0.8)) + (t > t0 && t < tI ? 0.15 * sin(TAU * 0.5 * (t - t0)) : 0) : hval ? 0.2 : 0.2;
    const finneOpp = rygg ? sm5((t - t0) / 0.5) * (1 - c01((t - tI) / 0.6)) : 0;
    const hale = t < tH ? 0.42 * sin(TAU * (o.slagHz || 0.9) * (t - tH)) * sm5(c01((t - tH + 2.4) / 1)) : t < tI ? 0.08 * sin(TAU * 0.6 * max(b, 0)) * (1 - c01(b / bI)) : (hval && !rygg ? 0.5 * sm5((t - tI) / 0.4) * (1 - sm5((t - tB + 0.2) / 0.5)) : 0);
    const bue = !hval ? 0 : rygg ? (0.15 * sm5((t - t0) / 0.5)) * (t > tI ? Math.exp(-(t - tI) / 0.5) : 1) : -0.35 * sin(PI * c01((t - tH - 0.15) / max(tHale + 0.3 - tH - 0.15, 0.05)));
    const renn = t <= tH || t >= tI ? 0 : t < tHale ? 1 : Math.exp(-(t - tHale) / 0.35);
    /* plaskene: ut (lite, snuten) og en vegg langs innslaget som vokser bakover langs kroppen (målt: 0,13 L etter 0,45 s, 0,34 L etter 0,95 s, rundt 0,4 L og 1,3 L langt etter 1,2 s) */
    const head = [pI[0] + hx * 0.5 * L * cos(pitchAt(tI)), P[1], pI[2] + hz * 0.5 * L * cos(pitchAt(tI))], PL = [{ navn: 'ut', t: tH + 0.1, p: [P[0], P[1], P[2]], R: 0.1 * L, hoyde: 0.1 * L, soyle: 0 }];
    for (let k = 0; k < 4; k++) { const f = rygg ? k / 3 - 0.5 : -k * 0.36, at = rygg ? [pI[0] + hx * f * L, P[1], pI[2] + hz * f * L] : [head[0] + hx * f * L, P[1], head[2] + hz * f * L];
      PL.push({ navn: 'treff', t: tI + (rygg ? 0.05 * k : 0.28 * k * Fr), p: at, R: 0.2 * L, hoyde: (rygg ? 0.55 : 0.48) * L, soyle: rygg ? 0.3 * L : 0, retning: [hx * 0.4, hz * 0.4] }); }
    return { p, yaw, pitch, rull, fase, ute, finne, finneOpp, hale, bue, renn, tHode: tH, tHale, tTopp: t0 + tT, tTreff: tI, tNed: tI, tBorte: tB, topp, lufttid: bI, stil: !hval ? 'bue' : rygg ? 'rygg' : 'hode', plask: PL }; };
  /* tallene til selvsjekken, i sekunder fra snuten bryter flaten (som målingene i research/hav_hval_maalt.md): halen fri, toppen, innslaget, borte; tyngdepunktets topp,
     hele kroppen i lufta, stigningen i innslaget (grader), hvor mye som kom ut, og den største farten i stigning og rull (grader per sekund) */
  FX.sprang.tall = o => { const w = FX.sprang(o.t0 || 0, o), z = w.tHode, D = 180 / PI, r = { haleFri: w.tHale - z, topp: w.topp, tTopp: w.tTopp - z, innslag: w.tTreff - z, borte: w.tBorte - z, helIlufta: max(0, w.tTreff - w.tHale), stigningInn: FX.sprang(w.tTreff, o).pitch * D, uteMaks: 0, stigning: 0, rull: 0 }; let pp = null;
    for (let t = w.tHode; t <= w.tTreff; t += 1 / 60) { const q = FX.sprang(t, o); r.uteMaks = max(r.uteMaks, q.ute); if (pp) { r.stigning = max(r.stigning, abs(q.pitch - pp.pitch) * 60 * D); r.rull = max(r.rull, abs(q.rull - pp.rull) * 60 * D); } pp = q; }
    for (const k in r) r[k] = +r[k].toFixed(2); return r; };
})();
