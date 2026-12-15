'use strict';
/* Fokusdex – Deoxys i 3D (steg 4.3, bygget av Fable 2.12 fra skisse 1 «Frøet»). Hentes av G3C.load(386).
   'c3:386'  introen. Filmens t = 0 er 1:20,0 i OR/AS-klippet (lydsengen, def.mus.bed: dur som toner ut, stillhet, ti blipp, en fallende tone), og kamplåta
             «Battle! (Deoxys)» starter selv fra 0 på SONG = 25,38 (def.at = −SONG). Rekkefølgen (Jazz 23.11, work/raids3d/deoxys/til_fable.md):
             i bane (jorda, månen, galaksen): en stein glir mot jorda, skifter kurs 4,0 og går rett på månen · nedslaget 7,6 helt uten lyd · krateret ovenfra 9,0 ·
             den svarte trekanten følger de ti blippene (runde 2, «Kallene»: tonen slår den i bakken, kvitteret skyter den opp, i halen synker den til ro) og
             gløder rødere for hvert · den løfter seg mot kamera på den fallende tonen, og nordlyset på
             jorda roper · trådene (armene og beina hans) kryper ut på låtas tre stille slag · bristen og strømbruddet på låtas smell (3,97) · skallet og månestøvet
             suges inn igjen og bygger kroppen rundt krystallen · på 9,18 står han der (Normal) · D → N → A på aksentene · brølet i Attack på 16,21 · navnet 17,63.
   'c3:386a' arenaen i kampen: krateret på månen der filmen sluttet, jorda og galaksen bak, og arten som Gen 5-bildet lyst av stedet.
   1 enhet = 1 m (Deoxys er 2,3 m her, mot 1,7 m i Pokédex). Kraterbunnen er y = 0 i origo, sletta rundt y = 3,8, kraterkanten 5,1. Kameraet ser mot −z.
   Tyngden er månens, 1,62 m/s² (k = 1): et fall tar 1,11 · √h s, og støvet går i rene kast uten skyer (research/rommet_stjerner.md 29).
   I rommet: ingen dis (uFog.z = 0, uDisB = 0), én hard sol (SUN) og fyll bare fra jorda og bakken, få og tydelige stjerner uten blinking, svart løftet litt,
   ingen lysstråler, ingen risting i bane, og kameraet er et fartøy (riggen 'stativ' i bane, 'kran' på bakken).
   NØKLENE i G3D.alt[386] (det nye er standard; ordet gir skissens utgave av den delen):
     gdna    bokstavene D, N og A nederst i bildet ved formbyttene (skissens plakat); ny: formene bæres av cellene som stilles om og nordlyset som svarer
     gbane   ingen sporing i bane (ringen som låser seg på steinen og linja som viser kursen); steinen er bare et lyspunkt
     gkutt   strømbruddet dekker ikke bildet (bare blinket og ristingen i bristen)
     garm    runde 2 sine armer: de vokser ut bak trekanten og skjules av den (ny, runde 3: de ruller seg ut av kjernen foran flaten, glødende, med gnister på hvert slag)
     grev    runde 2 sin reveal: en hvit lyskule mens kroppen bygges, et hvitt blink på første bilde og armene slått ut (ny: kroppen synes som en mørk form i lyset,
             bildet mørkner før slaget, han står mørk med en smal kant og krystallen tent, og så kommer lyset og fargen og han åpner seg)
     glys    runde 2 sitt lys: månen i bane lyst rett forfra, trekanten som en rød flate, figuren lyst forfra (ny: månen sidelyst med relieff og en skyggeside, mørk
             stein med lyset i årene, figuren lyst fra siden med dypere skygge)
     gform   formbyttene som i runde 4: 38,23 / 39,08 / 40,68, det siste byttet på 0,26 s (ny, del 5: på låtas aksenter, hodet bytter på bildene 1147 / 1177 / 1222)
     glyd    lydene fra Epidemic slik Fable la dem inn i runde 3 (ny, del 5: mastret etter KORT §6, med overtoner for telefon; work/raids3d/deoxys/lyd/lyder.py)
     kamplys den lyse kampvinkelen og arenaen fra runde 4 (ny, del 5, standard etter Jazz 8.12: «Ønsker den mørke versjonen heller.»: fra klippet 40,7 og i arenaen
             har bakken månens egen albedo, så det lyse er figuren, jorda og kantene)
     laas    AV SOM STANDARD (ikke hørt): en lav radartone når sporingen låser seg på steinen (1,5) og kursen slår om (4,0)
     gkall   runde 2 sin trekant: tonen slår den i bakken og holder den der, og den letter først på kvitteret (ny, runde 4: ETT hopp per kall, som det første i
             runde 1: den letter der tonen kommer, snurrer i lufta mens tonen holdes, og lander der 5,2 kHz nås)
     ghopp   runde 1 sin trekant: fem hopp mellom annenhver tid i BLIP, landing på kvitteret (ny, runde 2: trekanten følger lyden, se «Kallene»)
   Live: &gammel=<ord>; verktøyene: PRE='G3D.alt={386:"<ord>"}'. Det som er bygget og det som er åpent: work/raids3d/deoxys/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const altv = () => String((G3D.alt && G3D.alt[386]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('gammel') || ord('g' + w);
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dirOf = (yaw, el) => [sin(yaw) * cos(el), sin(el), -cos(yaw) * cos(el)];   /* en retning på himmelen: yaw 0 = mot −z, el = høyden over horisonten */

  /* ---------- Tidene (målt 2.12 i sengen og låta: bildet ligger 1–2 bilder før lyden) ---------- */
  const SONG = 25.38, s2t = s => SONG + s;
  const BLIP = [10.68, 11.10, 12.12, 12.49, 13.07, 13.33, 14.70, 15.30, 16.14, 16.72], HOPT = [0, 2, 4, 6, 8].map(i => [BLIP[i] - 0.04, BLIP[i + 1] - 0.04]);
  const Q = { KURS: 4.0, CUT2: 6.2, IMPACT: 7.6, CRATER: 9.0, HOP: 10.25, LOW: 18.7, RISE: 19.5, CLOSE: 24.6, NAER: 25.15, TEN: [s2t(0.22), s2t(1.17), s2t(2.07)],
    BURST: s2t(3.93), BUILT: s2t(9.14), FORM: [1147 / 30 - 0.022, 1177 / 30 - 0.027, s2t(15.30)],   /* hodet bytter på bildene 1147 og 1177 (aksentene 38,229 og 39,224; før 38,23 og 39,08), og klippet til A står på 1221 (40,713) */ ROAR: s2t(16.19), NAME: s2t(17.60) };
  Q.LEN = Q.NAME + 1.4;
  const QG = Object.assign({}, Q, { FORM: [s2t(12.85), s2t(13.70), s2t(15.30)], P2: 0.2 }), QF = () => GM('form') ? QG.FORM : Q.FORM;   /* gform: formbyttene som i runde 4 */
  /* v2: bygget (29,31–34,52). Buret vokser ut fra krystallen (BYC), og fronten der cellene klikker på plass (BYF) går gjennom kroppen og til slutt hodet (avstanden i
     figurens mål, 4,2 = hele høyden). BYT: når fronten er d fra krystallen (skallbitene lander da). */
  const BY0 = 0.36, BY1 = 1.5, BY2 = 3.1, BYA = [Q.BURST + 1.25, Q.BUILT - 1.05, Q.BUILT - 0.4];
  const BYF = t => t < BYA[1] ? mix(BY0, BY1, Math.pow(seg(t, BYA[0], BYA[1]), 1.25)) : mix(BY1, BY2, io(seg(t, BYA[1], BYA[2])));
  const BYT = d => d <= BY1 ? mix(BYA[0], BYA[1], Math.pow(c01((d - BY0) / (BY1 - BY0)), 0.8)) : mix(BYA[1], BYA[2], c01((d - BY1) / (BY2 - BY1)));
  const BYC = t => mix(BY0, 3.3, io(seg(t, Q.BURST + 0.7, Q.BURST + 2.4)));

  /* ---------- Målene ---------- */
  const SUN = nrm([-0.84, 0.44, -0.16]), SUNO = nrm([-0.62, 0.5, 0.5]), SUNO2 = nrm([-0.78, 0.5, -0.05]);   /* retningen MOT sola: på månen, og i bildene i bane */
  const EYAW = 0.10, EEL = 0.2, ER = 0.13, EDIR = dirOf(EYAW, EEL), SKYR = 700;   /* jorda på månens himmel (radius i radianer: rundt åtte ganger for stor, med vilje) */
  const CR = 20, CD = 3.8, RIM = 1.3, FH = 2.3, SC = FH / 4.2, WY = 2.53 * SC;   /* krateret; figurens høyde og skala; WY = midjen over føttene */
  const FP = [0, 3.4, 4.5];   /* der trekanten brister og kroppen bygges (midjens plass) */
  const HOME = [1.15, 0, 4.2], HYAW = -0.8;   /* der han står når han brøler, vendt mot din Pokémon nede til venstre */
  const CRY = { deoxys: [0, 2.98, 0.26], deoxys_defense: [0, 3.105, 0.37], deoxys_attack: [0, 2.977, 0.2], deoxys_speed: [0, 2.98, 0.22] };   /* krystallen i hver modell (målt; Speed settes fra modellen i mkFig) */

  /* ---------- Bakken: krateret (samme profil i JS og GLSL), småkratre etter N(> D) ∝ D^−2 og slake åser langt ute ---------- */
  const rimK = a => 1 + 0.32 * sin(3 * a + 1) + 0.2 * sin(7 * a + 2) + 0.12 * sin(13 * a);   /* kanten er ujevn rundt (samme formel i GLSL, så skyggen stemmer) */
  const prof = (r, a) => { const q = r / CR, w = r < CR ? 3 : 8; return (q < 1 ? CD * Math.pow(q, 2.6) : CD) + RIM * (a == null ? 1 : rimK(a)) * Math.exp(-(((r - CR) / w) ** 2)); };
  const vnj = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s);
    return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const CRL = Array.from({ length: 46 }, (_, i) => { const a = rnd(i, 61) * TAU, rr = 31 + 380 * Math.pow(rnd(i, 62), 1.4), D = 5 * Math.pow(max(0.02, rnd(i, 63)), -0.5); return { x: cos(a) * rr, z: sin(a) * rr, R: min(D / 2, 30, (rr - 25) / 1.9) }; });
  const gh = (x, z) => { const r = Math.hypot(x, z); let h = prof(r, Math.atan2(z, x));
    for (const c of CRL) { const d = Math.hypot(x - c.x, z - c.z); if (d < c.R * 1.9) h += d < c.R ? 0.07 * c.R - 0.36 * c.R * (1 - (d / c.R) ** 2) : 0.07 * c.R * Math.exp(-(((d - c.R) / (0.35 * c.R)) ** 2)); }
    return h + 26 * (vnj(x * 0.0035 + 9, z * 0.0035 + 4, 5) - 0.45) * io(seg(r, 90, 420)) + 0.5 * (vnj(x * 0.05, z * 0.05, 7) - 0.5) * seg(r, CR * 1.2, 60); };
  /* Står punktet i skyggen fra kraterkanten? (samme marsj som i bakkens skygger) */
  const inSh = p => { let s = 0; for (let i = 1; i <= 48; i++) { const q = [p[0] + SUN[0] * i * 0.4, p[1] + SUN[1] * i * 0.4, p[2] + SUN[2] * i * 0.4]; s = max(s, c01((prof(Math.hypot(q[0], q[2]), Math.atan2(q[2], q[0])) - q[1]) / 0.2)); } return s; };
  const CRAT = `float crat(vec2 p){ float r = length(p), q = r / ${CR.toFixed(1)}, w = r < ${CR.toFixed(1)} ? 3. : 8., a = atan(p.y, p.x); return (q < 1. ? ${CD.toFixed(2)} * pow(q, 2.6) : ${CD.toFixed(2)}) + ${RIM.toFixed(2)} * (1. + .32 * sin(3. * a + 1.) + .2 * sin(7. * a + 2.) + .12 * sin(13. * a)) * exp(-(r - ${CR.toFixed(1)}) * (r - ${CR.toFixed(1)}) / (w * w)); }`;
  /* Regolitten: mørk som asfalt og lys bakover mot sola (Lommel–Seeliger blandet med Lambert, så skiva er flat uten mørk rand), harde skygger fra kraterkanten og fra
     alt i figurens piksler (tSh: omrisset sett fra sola), lyse stråler av utkast rundt krateret, og fyll bare fra jorda og bakken. uL1/uL2: lyspøler fra trekanten og krystallen. */
  const GRF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSun, uSunC, uFill; uniform sampler2D tSh; uniform mat4 uSM; uniform vec4 uL1, uL1c, uL2, uL2c, uRg, uRs; uniform float uShOn, uRay, uAlb, uFurK, uFurH; uniform vec4 uFur[5];
${CO}
${CRAT}
void main(){ vec2 w = vW.xz; float r = length(w), e = .4; float n0 = fbm(w * .21), nx = fbm((w + vec2(e, 0.)) * .21), nz = fbm((w + vec2(0., e)) * .21);
  vec3 N = normalize(normalize(vN) + vec3(n0 - nx, 0., n0 - nz) * 1.5), V = normalize(cameraPosition - vW);
  float ci = max(dot(N, uSun), 0.), ce = max(dot(N, V), .03), I = mix(ci, 2. * ci / (ci + ce), .6);
  /* skyggen fra kraterkanten: marsj mot sola over profilen, og så finere rundt det høyeste punktet (ellers blir skyggekanten trappetrinn) */
  float sh = -9., sb = 1.2; vec3 p = vW + vec3(0., .04, 0.); for (int i = 0; i < 24; i++) { float s = i < 8 ? .3 * float(i + 1) : 2.4 + 1.1 * float(i - 7); vec3 q = p + uSun * s; float f = crat(q.xz) - q.y; if (f > sh) { sh = f; sb = s; } }
  float hh = .6; for (int i = 0; i < 5; i++) { for (int j = -1; j <= 1; j += 2) { float s = max(sb + float(j) * hh, .05); vec3 q = p + uSun * s; float f = crat(q.xz) - q.y; if (f > sh) { sh = f; sb = s; } } hh *= .5; }
  sh = smoothstep(0., .1, sh);
  vec4 q4 = uSM * vec4(vW, 1.); vec2 s2 = q4.xy * .5 + .5; vec4 shq = (uShOn > .5 && s2.x > 0. && s2.x < 1. && s2.y > 0. && s2.y < 1.) ? texture2D(tSh, s2) : vec4(0.); float fs = step(.5, shq.a);
  float lit = I * (1. - sh) * (1. - fs) * (1. - .6 * (1. - fs) * smoothstep(.03, .45, shq.r));   /* shq.r (v2): skyggen av støvet som er kastet opp, myk */
  float alb = mix(.30, .47, fbm(w * .045 + 7.)) * (.9 + .2 * vn(w * 1.3)); vec3 v = voro(w * .35); alb *= 1. - .16 * smoothstep(.16, .05, v.x) * step(.55, v.z);
  /* småkratre som groper med egen skygge (bare i lyset: en grop per celle, ulik størrelse) */
  { vec2 gp = w * .42, gi = floor(gp), gf = fract(gp); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 gg = vec2(float(x), float(y)), o = h22(gi + gg + 5.3), rr = gg + .2 + .6 * o - gf; float sz = .05 + .2 * h21(gi + gg + 9.1) * h21(gi + gg + 1.7), d = length(rr) / sz;
      if (d < 1.5 && h21(gi + gg + 3.3) > .4) { float k = d < 1. ? d : -(1.5 - d) * 2.; lit *= 1. + .7 * k * dot(normalize(rr + 1e-4), uSun.xz) * step(.001, lit); } } }
  alb *= .95 + .1 * vn(w * 5.3) + .04 * vn(w * 17.);
  /* v2: sporet etter Speed, en fure i støvet: mørk bunn, lyse lepper av ferskt støv og stråler av utkast til sidene (som rundt et ferskt krater), og et øyeblikk varm */
  float fhot = 0.; if (uFurK > 0.) { float fd = 1e3; for (int i = 0; i < 5; i++) { float k = clamp(uFurK - float(i), 0., 1.); if (k <= 0.) break; vec2 a = uFur[i].xy, b = mix(a, uFur[i].zw, k), pa = w - a, ba = b - a; fd = min(fd, length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.))); }
    float core = smoothstep(.17, .06, fd), lip = smoothstep(.55, .2, fd) * (1. - core), spray = smoothstep(1.9, .3, fd) * smoothstep(.35, .7, vn(w * 2.7) * .6 + vn(w * 9.) * .4) * (1. - core);
    alb = alb * (1. - .6 * core) + .2 * lip + .1 * spray; fhot = uFurH * smoothstep(.3, 0., fd); }
  float ang = atan(w.y, w.x), ray = pow(vn(vec2(ang * 6.5, 1.3)), 3.) * smoothstep(${(CR * 0.95).toFixed(1)}, ${(CR * 1.25).toFixed(1)}, r) * exp(-(r - ${CR.toFixed(1)}) / 60.);
  alb += .2 * ray * uRay; alb *= mix(.7, 1., smoothstep(${(CR * 0.3).toFixed(1)}, ${(CR * 0.95).toFixed(1)}, r) * (.75 + .25 * uRay) + .25 * (1. - uRay));
  vec3 base = vec3(alb) * vec3(1.02, 1., .96), col = base * uAlb * (uSunC * lit + uFill * (.75 + .25 * N.y));
  float d1 = distance(vW, uL1.xyz), d2 = distance(vW, uL2.xyz);
  col += base * (uL1c.rgb * uL1c.a * exp(-d1 * d1 / (uL1.w * uL1.w)) + uL2c.rgb * uL2c.a * exp(-d2 * d2 / (uL2.w * uL2.w)));
  /* kraften som går ut langs bakken (brølet, og når kroppen står ferdig): en ring av lys i støvet, bredere jo lenger ut */
  if (uRg.w > 0.) { float rd = length(vW.xz - uRg.xy) - uRg.z, rw = .22 + .07 * uRg.z; col += base * vec3(.78, .5, 1.) * uRg.w * (exp(-rd * rd / (rw * rw)) + .25 * exp(-rd * rd / (rw * rw * 9.)) * step(rd, 0.)); }
  if (uRs.w > 0.) { float rd = length(vW.xz - uRs.xy) - uRs.z, rw = .22 + .07 * uRs.z; col += base * vec3(1., .3, .14) * uRs.w * (exp(-rd * rd / (rw * rw)) + .25 * exp(-rd * rd / (rw * rw * 9.)) * step(rd, 0.)); }   /* slaget (runde 2): rødt */
  col += vec3(1., .34, .12) * fhot;
  gl_FragColor = vec4(col, 1.); }`;

  /* ---------- Jorda (3D, mykt): dag og natt med skumringsbelte, skyer, byene som tynne nett på nattsiden, og en hårfin rand ---------- */
  const F3 = 'float f3(vec3 p){ return vn3(p) * .5 + vn3(p * 2.03 + 11.) * .27 + vn3(p * 4.1 + 23.) * .15 + vn3(p * 8.3 + 37.) * .08; }';
  const EAF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE; uniform float uCity, uExpE; uniform vec4 uOut;
${CO}
${F3}
void main(){ vec3 n = normalize(vO), N = normalize(vN), V = normalize(cameraPosition - vW);
  float d = dot(N, uSunE), day = smoothstep(-.1, .22, d), nv = max(dot(N, V), 0.), cont = f3(n * 1.9 + 4.) + .03 * (vn3(n * 37.) - .5) + .016 * (vn3(n * 90.) - .5), land = smoothstep(.55, .572, cont);
  vec3 sea = mix(vec3(.02, .10, .34), vec3(.04, .24, .52), smoothstep(.3, .5, cont)), ld = mix(vec3(.10, .27, .10), vec3(.42, .34, .18), smoothstep(.4, .7, f3(n * 3.7 + 9.)));
  vec3 col = mix(sea, ld, land); col = mix(col, vec3(.86, .9, .95), smoothstep(.78, .9, abs(n.y) + .08 * cont));
  float cl = smoothstep(.5, .7, f3(n * 2.6 + vec3(1.7, 3.1, .4)) + .1 * sin(n.y * 9. + cont * 6.) + .08 * (vn3(n * 23.) - .5) + .06 * (vn3(n * 61.) - .5) + .045 * (vn3(n * 150.) - .5)); col = mix(col, vec3(.96), cl * .9);
  vec3 lit = col * (.015 + 1.25 * max(d, 0.) * (.72 + .28 * nv));
  lit += vec3(1., .42, .18) * .2 * smoothstep(-.02, .1, d) * (1. - smoothstep(.1, .32, d)) * (.4 + .6 * cl) + vec3(.9, .55, .4) * cl * .1 * smoothstep(-.16, -.02, d) * (1. - day);
  float rg = 1. - abs(vn3(n * 41.) * 2. - 1.), net = smoothstep(.93, .985, rg) * smoothstep(.5, .66, vn3(n * 6. + 3.));
  lit += vec3(1., .72, .36) * net * smoothstep(.5, .545, cont) * (1. - cl) * (1. - day) * .6 * uCity * step(uOut.w, floor((dot(n, uOut.xyz) + .3 * (vn3(n * 6.) - .5)) * 6.) / 6.) + vec3(.016, .026, .055) * (1. - day);   /* uOut (v2): byene slukner område for område når brølet når fram */
  float fr = pow(1. - nv, 6.); lit += vec3(.3, .55, 1.) * fr * day * 1.3 + vec3(.9, .4, .2) * fr * .5 * smoothstep(-.15, 0., d) * (1. - smoothstep(0., .2, d));
  gl_FragColor = vec4(lit * uExpE, 1.); }`;
  /* Randen utenfor skiva (1–2,5 % av radien), bare på dagsiden og rødoransje i skumringen */
  const EHF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE; uniform float uExpE;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float nv = abs(dot(N, V)), a = smoothstep(.24, 0., nv), d = dot(N, uSunE); a *= a;
  vec3 c = vec3(.3, .55, 1.) * smoothstep(-.08, .25, d) + vec3(1., .45, .2) * .5 * smoothstep(-.2, -.02, d) * (1. - smoothstep(-.02, .2, d));
  gl_FragColor = vec4(c * a * .8 * uExpE, 0.); }`;
  /* Nordlyset (rommet_stjerner.md 31–36): et tynt bånd rundt polen på nattsiden. Hvert «rop» (uCall: når, hvor på ovalen, farten rundt, styrken) går som en bølge
     langs ovalen: den fiolette underkanten tennes med en gang og dør fort, grønt dør med 0,7 s, og rødt (uAur.y, et eget skall høyere oppe) bygger seg opp og blir liggende. */
  const AUF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE, uPole, uPu, uPv, uAur; uniform vec4 uCall[4]; uniform float uExpE, uRed;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float d = dot(N, uSunE), night = 1. - smoothstep(-.12, .12, d);
  float ang = acos(clamp(dot(N, uPole), -1., 1.)), az = atan(dot(N, uPv), dot(N, uPu));
  float rays = (.55 + .45 * vn(vec2(az * 28. + uTime * .05, ang * 6.))) * (.7 + .3 * vn(vec2(az * 9. - uTime * .11, 1.7))), limb = 1. + 2.2 * pow(1. - abs(dot(N, V)), 3.);
  if (uRed > .5) { gl_FragColor = vec4(vec3(1., .16, .22) * exp(-pow((ang - .40) / .07, 2.)) * uAur.y * .3 * (.6 + .4 * rays) * night * limb * uExpE, 0.); return; }
  float ring = exp(-pow((ang - .40) / .05, 2.)), low = exp(-pow((ang - .465) / .024, 2.)), g = uAur.x, v = 0.;
  for (int i = 0; i < 4; i++) { vec4 c = uCall[i]; if (c.w <= 0.) continue; float da = az - c.y; da = abs(atan(sin(da), cos(da))); float tau = uTime - c.x - da / c.z; if (tau > 0.) { g += c.w * exp(-tau / .7) * min(tau / .05, 1.); v += c.w * exp(-tau / .12); } }
  gl_FragColor = vec4((vec3(.25, 1., .55) * ring * g * 1.5 + vec3(.75, .35, 1.) * low * (v * 2.2 + g * .3)) * rays * night * limb * uExpE, 0.); }`;
  /* Månen sett fra bane: mørke hav, kratre, og arret etter nedslaget (uScar): lyse stråler rundt et mørkt punkt */
  const MOF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE, uSite; uniform float uScar, uExpE, uRel;
${CO}
float mh(vec3 p){ return vn3(p * 5.) * .55 + vn3(p * 12.) * .3 + vn3(p * 27.) * .15; }
void main(){ vec3 n = normalize(vO), N = normalize(vN), V = normalize(cameraPosition - vW);
  if (uRel > 0.) { float e = .01, h0 = mh(n); vec3 g = (vec3(mh(n + vec3(e, 0., 0.)), mh(n + vec3(0., e, 0.)), mh(n + vec3(0., 0., e))) - h0) / e; g -= N * dot(g, N); N = normalize(N - g * .045 * uRel); }
  float ci = max(dot(N, uSunE), 0.), ce = max(dot(N, V), .02), I = mix(ci, 2. * ci / (ci + ce), .7) * smoothstep(0., .05, ci);
  float mare = smoothstep(.45, .62, vn3(n * 2.1 + 5.) * .6 + vn3(n * 4.7) * .4), alb = mix(.6, .33, mare) * (.9 + .2 * vn3(n * 17.));
  vec3 cr = voro(n.xy * 9. + n.z * 4.); alb *= 1. - .22 * smoothstep(.16, .08, cr.x) * step(.5, cr.z);
  float sa = acos(clamp(dot(n, uSite), -1., 1.)); vec3 t1 = normalize(cross(uSite, vec3(.3, .9, .2))), t2 = cross(uSite, t1); float sang = atan(dot(n, t2), dot(n, t1));
  alb += uScar * (.5 * exp(-sa / .03) + .3 * pow(vn(vec2(sang * 6., 2.)), 3.) * exp(-sa / .11) * smoothstep(.008, .03, sa)); alb *= 1. - .6 * uScar * smoothstep(.014, .005, sa);
  gl_FragColor = vec4((vec3(alb) * vec3(1., .98, .94) * I * .86 + vec3(.012, .014, .02)) * uExpE, 1.); }`;
  /* Steinen som kommer (i bane): mørk, rødbrun stein i sollys, uten hale (uten luft lyser ingenting før treffet) */
  const RKF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE;
${CO}
void main(){ vec3 N = normalize(vN); float ci = max(dot(N, uSunE), 0.); vec3 b = mix(vec3(.30, .13, .10), vec3(.46, .24, .18), vn3(vO * 2.7)); gl_FragColor = vec4(b * (ci * 1.25 + .03), 1.); }`;
  /* Trekanten (figurens piksler, tre harde toner): matt svart stein. uHot: årene av rødt lys brer seg fra midten for hvert hopp, til hele steinen gløder. */
  const TRF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform float uId, uHot, uLitK; uniform vec3 uHotC;
${CO}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); float tn = tone3(dot(N, uKey), -.1, .45) * uLitK;
  vec3 col = vec3(.085, .078, .095) * (.8 + .5 * vn3(vO * 3.)) * mix(uShC * 2.4 + .03, uKeyC * 1.3, tn);
  vec3 v = voro(vO.xy * 1.55 + 3.); float e = v.y - v.x, dd = length(vO.xy * vec2(1., .9)), reach = 1. - smoothstep(uHot * 2.6 - .5, uHot * 2.6 + .1, dd);
  float ln = (1. - step(.035, e)) * reach * step(.02, uHot), hl = (1. - smoothstep(.03, .22, e)) * reach, core = exp(-dd * dd / .5);
  col += uHotC * (.1 + .3 * core) * uHot * uHot; col = mix(col, uHotC * (.25 + .6 * uHot), hl * .5 * uHot); col = mix(col, mix(uHotC, vec3(1., .8, .62), uHot * uHot * .55), ln);
  gl_FragColor = vec4(col, uId / 255.); }`;
  /* Runde 3 (glys): en egen skyggelegger, så runde 2 sin står urørt, tall for tall */
  const TRF2 = TRF.replace('col += uHotC * (.1 + .3 * core) * uHot * uHot; col = mix(col, uHotC * (.25 + .6 * uHot), hl * .5 * uHot);',
    'col *= 1. - .4 * smoothstep(.08, .5, e) * (1. - uHot * uHot); col += uHotC * (.02 + .1 * smoothstep(.55, 1., uHot) + .26 * core) * uHot * uHot + uHotC * exp(-e / .09) * reach * .55 * uHot;');
  /* v2 (gjennomgangen 10.12, punkt 4: sprekkene var røde celler som lava, og det er Groudons språk): HANS mønster. Flaten er et gitter av små trekanter (linjer langs
     de tre kantene), risset i steinen. Lyset tennes innenfra og ut for hvert kall (uHot), i rødoransje langs to retninger og blågrønt langs den tredje (de to båndene
     hans), knutepunktene lyser, og hvert kall sender en puls utover gitteret (uPul: hvor langt pulsen er kommet, og styrken). Kjernen er en liten trekant. Forrige: gtri. */
  const TRF3 = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform float uId, uHot, uLitK; uniform vec3 uHotC; uniform vec3 uPul;
${CO}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); float tn = tone3(dot(N, uKey), -.1, .45) * uLitK;
  vec3 col = vec3(.085, .078, .095) * (.8 + .5 * vn3(vO * 3.)) * mix(uShC * 2.4 + .03, uKeyC * 1.3, tn);
  vec2 p = vO.xy; float d0 = p.y, d1 = dot(p, vec2(-.866, -.5)), d2 = dot(p, vec2(.866, -.5)), td = max(-d0, max(-d1, -d2)) / .66, F = 1. / .33;
  float a0 = abs(fract(d0 * F) - .5) / F, a1 = abs(fract(d1 * F) - .5) / F, a2 = abs(fract(d2 * F) - .5) / F, face = step(.2, abs(vO.z));
  float l0 = 1. - step(.013, a0), l1 = 1. - step(.013, a1), l2 = 1. - step(.013, a2), g0 = 1. - smoothstep(.012, .06, a0), g12 = 1. - smoothstep(.012, .06, min(a1, a2)), node = (1. - smoothstep(.02, .045, a0)) * (1. - smoothstep(.02, .045, a1));
  float reach = (1. - smoothstep(uHot * 1.7 - .25, uHot * 1.7, td)) * step(.02, uHot), pul = max(exp(-pow((td - uPul.x * 1.25) / .13, 2.)) * uPul.y, uPul.z), core = 1. - smoothstep(.1, .16, td), h2 = uHot * uHot;
  col *= 1. - .4 * max(l0, max(l1, l2)) * face * (1. - reach);   /* risset i steinen før lyset kommer */
  vec3 cr = uHotC, ct = vec3(.1, .82, .74);
  col += (cr * g12 * .14 + ct * g0 * .12) * reach * uHot * face + cr * (.02 + .07 * smoothstep(.7, 1., uHot)) * h2 * (1. - .5 * td) + (cr * .7 + vec3(.5, .2, .9) * .3) * core * (.25 + .75 * uHot) * face;
  col = mix(col, mix(cr, vec3(1., .78, .56), h2 * .3 + pul * .45), max(l1, l2) * reach * face * (.7 + .3 * pul));
  col = mix(col, mix(ct, vec3(.75, 1., .95), h2 * .25 + pul * .45), l0 * reach * face * (.7 + .3 * pul));
  col = mix(col, vec3(1., .9, .8), node * reach * face * (.25 + .75 * pul)); col += (cr * .4 + ct * .2) * pul * reach * face * .22;
  gl_FragColor = vec4(col, uId / 255.); }`;
  /* Formbyttet (svevende.md 25–26: cellene som stilles om, glitchen bare inne i figuren og aldri over ansiktet): figurens egne materialer får et kutt i celler på
     skjermen. Den gamle formen mister cellene og den nye får dem (uCell.x 0 → 1), nedenfra og opp; over uCell.w (hodet) byttes alt på én gang, midt i. */
  /* v2 (Fable max 11.12): cellene ligger i rommet, ikke på skjermen (Pokédex: han stiller om cellene sine). dxCell gir midten og frøet til cella punktet ligger i.
     FORMBYTTET (uDxS: frontens radius i meter fra krystallen uDxO, 1 = den nye formen, cellestørrelsen, hodets høyde): en bølge av celler ut fra krystallen. Der fronten
     har gått, vises den nye formen, utenfor den gamle, og kanten av bølgen gløder i hans egen farge (uDxE). Over hodets høyde byttes alt på én gang (aldri glitch over ansiktet).
     BYGGET (bare Normal; uDxB: frontens radius i figurens mål fra krystallen uDxC, cellestørrelsen, burets styrke, hvor langt buret når): før cella er på plass, tegnes
     bare kantene dens som lyslinjer (buret: tegningen han bygges etter), og så klikker cella på plass, varm i kanten, og kjølner til stein. Hodet kommer sist (uDxH).
     vLimb: armene og beina (de er der fra trekanten) bygges ikke. */
  const FLK = 'col = mix(col, uFlC, uFlK);', DXV = 'attribute float aLimb; varying float vLimb; void main(){ vLimb = aLimb;';
  const STL = 'float st = step(vn3(vO * .42) * .8 + vn3(vO * 1.7) * .2, uStone * 1.3 - .15);';   /* motorens steinhud: byttes mot fargefronten når uDxG.y er på */
  const DXF = `uniform vec4 uDxS, uDxO, uDxB; uniform vec3 uDxC, uDxE, uDxH, uDxF; uniform vec2 uDxG; varying float vLimb;
vec4 dxCell(vec3 x){ vec3 n = floor(x), f = fract(x), mc = vec3(0.); float md = 8., id = 0.;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 g = vec3(float(i), float(j), float(k)), o = h33(n + g), r = g + o - f; float d = dot(r, r); if (d < md) { md = d; mc = n + g + o; id = o.z; } }
  return vec4(mc, id); }
void main(){ vec3 dxAdd = vec3(0.); float dxSt = -1.;
  /* fargefronten (uDxG: radien, på): kroppen er stein utenfor fronten og får fargen sin innenfor, celle for celle ut fra krystallen; armene og beina har fargen fra før */
  if (uDxG.y > .5) { if (vLimb >= .5) dxSt = 0.; else { vec4 c = dxCell((vO - uDxC) / uDxB.y); float dc = length(c.xyz) * uDxB.y + (c.w - .5) * uDxB.y * 1.4 + uDxH.z * smoothstep(uDxH.x, uDxH.y, vO.y); dxSt = step(uDxG.x, dc); dxAdd += uDxF * smoothstep(.3, 0., abs(dc - uDxG.x)) * step(.02, uDxG.x); } }
  if (uDxS.x > -.5) { vec4 c = dxCell((vW - uDxO.xyz) / uDxS.z); float dc = length(c.xyz) * uDxS.z + (c.w - .5) * uDxS.z * 1.6; if (vW.y > uDxS.w) dc = uDxO.w;
    bool on = dc < uDxS.x; if (uDxS.y < .5 ? on : !on) discard;
    dxAdd = uDxE * smoothstep(uDxS.z * 1.6, 0., abs(dc - uDxS.x)) * step(vW.y, uDxS.w); }
  if (uDxB.x > -.5 && vLimb < .5) { vec3 q = (vO - uDxC) / uDxB.y; vec4 c = dxCell(q); float hd = uDxH.z * smoothstep(uDxH.x, uDxH.y, vO.y), dc = length(c.xyz) * uDxB.y + (c.w - .5) * uDxB.y * 1.4 + hd, e = uDxB.x - dc;
    if (e < 0.) { float df = length(vO - uDxC) + hd; if (uDxB.z <= 0. || df > uDxB.w) discard; vec2 ve = vor3e(q); if (ve.x > .075) discard;
      gl_FragColor = vec4(mix(uDxE, vec3(1., .92, 1.), .2 + .6 * smoothstep(.7, 0., uDxB.w - df)) * uDxB.z, uId / 255.); return; }
    dxAdd += uDxE * exp(-e / .2) * 1.2; }
`;

  /* ---------- Trekanten: plassene, hoppene, gløden ---------- */
  const HOPP = [[0.5, -1.5], [-2.9, 1.1], [1.2, -6.5], [3.3, 1.4], [-3.2, -3.0], [0.3, 0.6]];   /* (x, z) på kraterbunnen: nede til venstre, oppe, nede til høyre, venstre, midten */
  const TRY = 0.7, hy = i => gh(HOPP[i][0], HOPP[i][1]) + TRY;
  /* [x, y, z, dreining om loddlinja, vipp, hopp i gang 0–1] */
  const triPosG = t => {
    if (t < HOPT[0][0]) return [HOPP[0][0], hy(0) - 0.16, HOPP[0][1], 0.5, 0.2, 0];   /* som den landet: litt nedgravd og skjev */
    for (let i = 0; i < 5; i++) { const [a, b] = HOPT[i];
      if (t < b) { const u = c01((t - a) / (b - a)), p = HOPP[i], q = HOPP[i + 1], s = 1 - Math.pow(1 - u, 1.7), y0 = i ? hy(i) : hy(0) - 0.16;
        return [mix(p[0], q[0], s), mix(y0, hy(i + 1), s) + (1.1 + 0.25 * i) * 4 * u * (1 - u), mix(p[1], q[1], s), 0.5 + (i + sm5(u)) * 2.2, 0.2 * (i ? 0 : 1 - u) + 0.5 * sin(u * PI), u]; }
      if (i < 4 && t < HOPT[i + 1][0]) return [HOPP[i + 1][0], hy(i + 1) + 0.05 * X.sq(t, b, 17, 7), HOPP[i + 1][1], 0.5 + (i + 1) * 2.2, 0.09 * X.sq(t, b, 13, 5), 0]; }
    const L = HOPP[5], b = HOPT[4][1], kv = sm5(seg(t, Q.RISE, Q.CLOSE - 0.7)), kh = sm5(seg(t, Q.RISE + 0.9, Q.CLOSE)), bob = 0.05 * sin(TAU * (t - Q.RISE) / 4.2) * kv;
    const ry = mix(0.5 + 5 * 2.2, TAU * 2, sm5(seg(t, Q.RISE + 0.3, Q.CLOSE - 0.3)));   /* dreier seg til den står med flaten mot kameraet (to hele omdreininger = 0) */
    const sh = t > Q.TEN[0] ? 0.03 * (X.sq(t, Q.TEN[0], 21, 6) + X.sq(t, Q.TEN[1], 21, 6) + 1.5 * X.sq(t, Q.TEN[2], 21, 5)) : 0;
    return [mix(L[0], FP[0], kh), mix(hy(5), FP[1], kv) + bob + 0.05 * X.sq(t, b, 17, 7) * (1 - kv), mix(L[1], FP[2], kh), ry, 0.09 * X.sq(t, b, 13, 5) * (1 - kv) + sh, 0]; };
  /* ---------- Kallene (runde 2, Fable 8.12). Jazz 7.12: «at trekanten treffer og beveger seg likt som lydene, det gjør den ikke nå». ----------
     De ti blippene er målt i sengen i 1 ms-steg (pack/sfx/natur/deoxys_intro.mp3; work/raids3d/deoxys/fable.md «Runde 2»). Hver har samme form:
       en tone på 2,64 kHz som slår inn på under 10 ms og holdes · et kvitter opp til 5,2 kHz, som holdes kort · et fall til en hale på 3,0 kHz, som klinger ut.
     De fire første er lange (holdt 0,27 s, kvitteret 0,06 s, toppen 0,10 s), de seks siste halvparten så lange, og de kommer tettere og tettere (1,39 s → 0,27 s).
     TONEHØYDEN ER TREKANTENS HØYDE (FABLE.md prinsipp 9, fromsoft.md 10): tonen slår den i bakken på lydens bilde og holder den der mens den lader (årene kryper
     utover, kornene rundt foten dirrer, den spenner seg mot retningen den skal), kvitteret skyter den opp, på toppen står den med flaten mot oss mens den høye
     tonen holdes, og i halen synker den til ro: den svever lavt, pendler ut og siger mens tonen dør. Neste tone slår den ned igjen. Når blippene kommer tett,
     rekker den ikke å sveve: hver bevegelse blir mindre og fortere, og til slutt hamrer den i bakken. Etter den tiende synker den til ro mens halen dør (17,2–17,9).
     Fra Q.RISE er alt som i runde 1 (triPosG). */
  const NY = () => !GM('hopp'), ARM = () => true, REV = () => true, LYS = () => !GM('lys');   /* v2: garm og grev finnes bare sammen med v1 */
  /* Filmen tegnes i 30 bilder i sekundet på et fast rutenett (G3D.frame), så hvert kall er lagt på bildene: FON er bildet der slaget står, det nærmeste tonens start
     (ON, målt), heller litt før enn etter (fra 22 ms før til 8 ms etter). Tonen holdes i 8 bilder (de lange) eller 4 (de korte): så lenge står den nede. Bildet etter
     er det første der den er oppe (59 % eller 78 % av veien, på kvitterets start), toppen er nådd når 5,2 kHz er nådd, og den står der så lenge den høye tonen holdes. */
  const ON = [10.739, 12.126, 13.092, 13.955, 14.622, 15.214, 15.688, 16.062, 16.371, 16.643], FON = [322, 364, 393, 418, 438, 456, 470, 482, 491, 499], F30 = 1 / 30, SETTLE = [17.2, 17.9];   /* tonens start i lyden (s) og bildet slaget står i; halen dør */
  const KL = FON.map((f, n) => { const A = f + (n < 4 ? 8 : 4); return { on: f / 30, ch: (A - 1) / 30, tp: (A + (n < 4 ? 2 : 1)) / 30, te: (A + (n < 4 ? 4 : 2)) / 30 }; });   /* slaget · siste bilde nede · toppen nådd · siste bilde på toppen */
  /* Plassene (x, z) den står på etter hvert kall: lange kast først, så mindre og mindre rundt stedet den løfter seg fra (HOPP[5]) */
  const SP = [HOPP[0], [-2.4, 0.2], [1.9, -1.9], [-0.9, -3.4], [1.5, 0.2], [0.9, 0.9], [-0.2, 0.3], [0.6, 0.7], [0.1, 0.45], [0.45, 0.65], HOPP[5]];
  const TH = [1.9, 1.6, 1.6, 1.45, 0.62, 0.56, 0.5, 0.45, 0.42, 1.3], HV = [0.8, 0.78, 0.75, 0.62, 0.4, 0.36, 0.3, 0.3, 0.3, 0.6], PR = 0.09;   /* toppen og svevehøyden over hvile (m); så dypt tonen trykker den ned i støvet */
  /* Dreiningen om loddlinja: i ro etter hvert kall (YR), og på toppen (YT: flaten mot oss; de korte rekker bare et rykk). Slutter på 11,5 − 6π, som er der runde 1 står. */
  const YR = [0.5, -0.35 - PI, 0.4 - TAU, -0.3 - TAU, -0.7 - TAU, -0.4 - TAU, -0.8 - TAU, -0.5 - TAU, -0.9 - TAU, -0.65 - TAU, 11.5 - 3 * TAU];
  const YT = [0, -PI, -TAU, -TAU, -0.32 - TAU, -0.92 - TAU, -0.37 - TAU, -1.02 - TAU, -0.47 - TAU, -TAU];
  const GAP = KL.map((k, n) => n ? k.on - KL[n - 1].te : 9), TIGHT = GAP.map(g => g < 0.21);   /* fra toppen forlates til neste slag: seks bilder eller mindre, og den faller rett i slaget */
  const SLAM = KL.map((k, n) => !n ? k.on : TIGHT[n] ? KL[n - 1].te : k.on - 3 * F30);   /* når fallet mot slaget starter: tre bilder før, akselererende */
  const GLI = KL.map((k, n) => min((n < 4 ? 5 : 3) * F30, (n < 9 ? GAP[n + 1] : 9) - 3 * F30));   /* hvor lenge den glir ned fra toppen til den svever */
  const kn = (t, key) => { let n = 9; while (n > 0 && t < KL[n][key]) n--; return n; };
  /* Høyden over hvile i kall n, fra slaget til neste fall starter */
  const hAt = (n, t) => { const k = KL[n], H = TH[n], p0 = n ? -PR : -0.16;
    if (t < k.ch) return (n ? p0 * (1 - Math.exp(-(t - k.on) / 0.012)) : p0) - 0.05 * eo(seg(t, k.on, k.ch));   /* tonen holdes: slaget trykker den ned i støvet, og den synker litt til mens den lader */
    if (t < k.tp) return mix(p0 - 0.05, H, 1 - Math.pow(1 - seg(t, k.ch, k.tp), 2.2));   /* kvitteret: skutt opp, fortest først */
    if (t < k.te) return H * (1 + 0.03 * sin(PI * seg(t, k.tp, k.te)));   /* den høye tonen holdes: den står på toppen */
    if (n < 9 && TIGHT[n + 1]) return H;
    const g = k.te + GLI[n], hv = HV[n]; if (t < g) return mix(H, hv, io(seg(t, k.te, g)));   /* tonen glir ned: den faller til ro */
    /* halen klinger: den svever, pendler ut og siger, og løfter seg litt rett før neste slag (oppspillet) */
    const a = t - g, nx = n < 9 ? SLAM[n + 1] : 1e9, w = nx - g, ant = w > 0.15 && n < 9 ? 0.22 * c01((w - 0.15) / 0.3) * io(seg(t, nx - min(0.3, 0.6 * w), nx)) : 0;
    const h = hv * (1 - 0.2 * (1 - Math.exp(-a / 0.5))) - 0.04 * sin(TAU * a / 0.9) * Math.exp(-a / 0.45) + ant;
    return n === 9 ? h * (1 - sm5(seg(t, SETTLE[0], SETTLE[1]))) : h; };
  const triH = t => { if (t < KL[0].on) return -0.16; const n = kn(t, 'on'); if (n < 9 && t >= SLAM[n + 1]) { const m = n + 1; return hAt(n, SLAM[m]) * (1 - Math.pow(seg(t, SLAM[m], KL[m].on), TIGHT[m] ? 1.7 : 2)); } return hAt(n, t); };   /* fallet mot slaget akselererer helt til bakken */
  /* Plassen: kastet ut på kvitteret, og så glir den videre mens den bremser (lange ramper ut), framme når neste fall starter */
  const triXZ = t => { if (t < KL[0].ch) return SP[0]; const n = kn(t, 'ch'), e = n < 9 ? (TIGHT[n + 1] ? KL[n + 1].on : SLAM[n + 1]) : KL[9].ch + 0.9, s = 1 - Math.pow(1 - seg(t, KL[n].ch, e), 3);
    return [mix(SP[n][0], SP[n + 1][0], s), mix(SP[n][1], SP[n + 1][1], s)]; };
  const triYaw = t => { if (t < KL[0].on) return YR[0]; const n = kn(t, 'on'), k = KL[n], c = YR[n] + 0.3 * Math.sign(YR[n] - YT[n] || 1) * (n < 4 || n === 9 ? 1 : 0.4);   /* c: spent mot dreiningen som kommer */
    if (t < k.ch) return mix(YR[n], c, io(seg(t, k.on, k.ch)));
    if (t < k.tp) return mix(c, YT[n], eo(seg(t, k.ch, k.tp)));
    if (t < k.te) return YT[n];
    return mix(YT[n], YR[n + 1], io(seg(t, k.te, n < 9 ? (TIGHT[n + 1] ? KL[n + 1].on : SLAM[n + 1]) : SETTLE[1]))); };
  /* Helningen [fram, i flaten]: den lener seg fra farten mens den lader, kaster seg inn i den på kvitteret, og pendler ut mens den svever. Dirret vokser for hvert kall. */
  const triLean = (t, yaw) => { if (t < KL[0].on) return [0.12, 0.2]; const n = kn(t, 'on'), k = KL[n], dx = SP[n + 1][0] - SP[n][0], dz = SP[n + 1][1] - SP[n][1], dl = Math.hypot(dx, dz) || 1, c = cos(yaw), s = sin(yaw), ax = (dx * c - dz * s) / dl, az = (dx * s + dz * c) / dl;
    const LC = n < 4 ? 0.08 : 0.05, LG = n < 4 ? 0.3 : 0.13 + 0.02 * (n - 4); let L, tr = 0;
    if (t < k.ch) { L = -LC * io(seg(t, k.on, k.ch)); tr = (0.012 + 0.003 * n) * sin(TAU * 19 * t) * (0.5 + 0.5 * seg(t, k.on, k.ch)); }
    else if (t < k.tp) L = mix(-LC, LG, eo(seg(t, k.ch, k.tp)));
    else { const a = t - k.tp; L = LG * Math.exp(-a / 0.3) * cos(TAU * a / 0.75); if (n < 9) L *= 1 - seg(t, KL[n + 1].on - 0.12, KL[n + 1].on - 0.01); }
    const b0 = n ? 0 : 1 - eo(seg(t, k.ch, k.tp));   /* den første river seg løs fra der den lå skjev */
    return [L * az + 0.12 * b0, -L * ax + 0.2 * b0 + tr]; };
  const triPosN = t => { const p = triXZ(t), yaw = triYaw(t), ln = triLean(t, yaw); return [p[0], gh(p[0], p[1]) + TRY + triH(t), p[1], yaw, 0, 0, ln[0], ln[1]]; };
  const triPos = t => !NY() || t >= Q.RISE ? triPosG(t) : M4() ? triPos4(t) : triPosN(t);
  /* Gløden følger lyden: tonen tenner årene på lydens bilde, de kryper utover mens den holdes, kvitteret slår dem helt ut, og i halen trekker de seg inn igjen.
     Hvert kall lar dem bli stående litt lenger ute. Når blippene kommer tett, rekker de ikke å trekke seg inn: gløden vokser jevnt (høyst tre blink i sekundet per felt). */
  const kallHot = t => { let b = 0, pu = 0; for (let n = 0; n < 10; n++) { const k = KL[n]; if (t < k.on) break; b += 0.065; const P = 0.4 - 0.022 * n, h = (t - k.on) / (k.ch - k.on);   /* P: utslaget blir mindre når årene alt står langt ute (en mørk stein med årer, aldri en rød flate) */
      const a = t - k.te, e = t < k.ch ? P * (0.56 + 0.2 * Math.exp(-(t - k.on) / 0.05) + 0.12 * h) : t < k.tp ? P * mix(0.68, 1, seg(t, k.ch, k.tp)) : a < 0 ? P : n < 9 ? P * Math.exp(-a / 0.32) : P * (0.4 + 0.6 * Math.exp(-a / 0.4)) * (1 - sm5(seg(t, SETTLE[0], SETTLE[1])));
      pu = max(pu, e); } return b + pu; };
  /* Steinene rundt svarer på hvert slag: de hopper i månens tyngde, og når slagene kommer tett, rekker de ikke ned igjen */
  const rockHop = (q, i, t) => { let h = 0; for (let n = 0; n < 10; n++) { const a = t - KL[n].on; if (a <= 0) break; const v = (n < 4 ? 1.5 : 1.0) * (n ? 1 : 0.6) * Math.exp(-Math.hypot(q.p[0] - SP[n][0], q.p[2] - SP[n][1]) / 3) * (0.5 + rnd(i, 86 + n)); if (v > 0.12 && a < v / 0.81) h = max(h, v * a - 0.81 * a * a); } return h; };
  /* ---------- Runde 4 (Fable 8.12). Jazz: «Syns trekanten kan snu mer/rotere og ha bedre bevegelser. Syns også at trekanen skal flytte i det tidspunktet lyden
     treffes, akkurat som den første lyden i gammel. Den nå føles litt for sen». ----------
     Hvert kall er ETT hopp, slik det første var i runde 1 (bildene 320–332): den letter to bilder før tonens bilde, så den er godt i lufta idet lyden kommer, den
     henger og snurrer mens tonen holdes, stuper på kvitteret og treffer bakken i bildet der 5,2 kHz nås (støvringen, den røde ringen, steinene, dunket). I halen står
     den og vipper til ro på kanten. De lange hoppene varer 12 bilder (0,40 s) og går 3–5 m; de korte 7 bilder (0,23 s) og er rykk på stedet, og mot slutten står den
     bare to bilder på bakken mellom dem. Hvert hopp snur den en halv eller en hel omdreining om loddlinja (runde 2: høyst en åttedel), og den lener seg inn i farten. */
  const M4 = () => !GM('hopp') && !GM('kall');
  const K4 = FON.map((f, n) => ({ f0: (f - 2) / 30, on: f / 30, ld: (f + (n < 4 ? 10 : 5)) / 30 }));   /* siste bilde på bakken · tonens bilde · landingen (5,2 kHz nådd) */
  const TH4 = [1.6, 1.5, 1.65, 1.8, 0.7, 0.66, 0.6, 0.55, 0.5, 0.85], YR4 = [0.5];   /* høyden i hvert hopp (m), og dreiningen i ro etter hvert (slutter på 11,5 + 8π, der runde 1 står) */
  [TAU - 0.2, PI - 0.65, PI + 0.75, TAU - 0.7, PI - 0.3, PI + 0.3, PI - 0.4, PI + 0.3, PI - 0.4].forEach(d => YR4.push(YR4[YR4.length - 1] + d)); YR4.push(11.5 + 4 * TAU);
  const k4 = t => { let n = 9; while (n > 0 && t < K4[n].f0) n--; return n; };
  /* Høyden i hoppet (0–1): opp på fire bilder, henger mens tonen holdes, og stuper de tre siste bildene (fallet akselererer helt til bakken) */
  const arc4 = (u, L) => { const N = L ? 12 : 7, ur = (L ? 4.5 : 3) / N, ud = (L ? 3 : 2.2) / N; return u < ur ? 1 - Math.pow(1 - u / ur, 1.6) : u > 1 - ud ? 1 - Math.pow((u - 1 + ud) / ud, 2.2) : 1 + 0.035 * sin(PI * (u - ur) / (1 - ud - ur)); };
  /* [x, høyden over hvile, z, dreining, helning fram, helning i flaten] */
  const tri4 = t => { if (t < K4[0].f0) return [SP[0][0], -0.16, SP[0][1], YR4[0], 0.12, 0.2];
    const n = k4(t), k = K4[n], L = n < 4, p = SP[n], q = SP[n + 1], dx = q[0] - p[0], dz = q[1] - p[1], dl = Math.hypot(dx, dz) || 1;
    if (t < k.ld) { const u = (t - k.f0) / (k.ld - k.f0), s = 1 - Math.pow(1 - u, 1.7), yaw = mix(YR4[n], YR4[n + 1], io(u)), c = cos(yaw), sn = sin(yaw), ax = (dx * c - dz * sn) / dl, az = (dx * sn + dz * c) / dl;
      const Lg = (L ? 0.38 : 0.2) * sin(PI * Math.pow(u, 0.7)), b0 = n ? 0 : 1 - io(seg(u, 0, 0.35));   /* lener seg inn i farten, og står rett når den treffer; den første river seg løs fra der den lå skjev */
      return [mix(p[0], q[0], s), (n ? -0.05 : -0.16) * Math.pow(1 - u, 3) + TH4[n] * arc4(u, L), mix(p[1], q[1], s), yaw, Lg * az + 0.12 * b0, -Lg * ax + 0.2 * b0]; }
    /* landet: trykket litt ned i støvet, og den vipper til ro på kanten (skjelvet etter slaget) */
    const a = t - k.ld, w = (L ? 0.1 : 0.06) * Math.exp(-a / (n === 9 ? 0.3 : 0.16)) * sin(TAU * a / 0.21), sg = dx >= 0 ? 1 : -1;
    return [q[0], -0.05 * (1 - Math.exp(-a / 0.02)), q[1], YR4[n + 1] + 0.5 * w * sg, 0.3 * w, w * sg]; };
  const triXZ4 = t => { const p = tri4(t); return [p[0], p[2]]; };
  const triPos4 = t => { const p = tri4(t); return [p[0], gh(p[0], p[2]) + TRY + p[1], p[2], p[3], 0, 0, p[4], p[5]]; };
  /* Gløden: tonen tenner årene i bildet der lyden kommer, de kryper utover mens den henger, landingen slår dem helt ut, og i halen trekker de seg inn */
  const hot4 = t => { let b = 0, pu = 0; for (let n = 0; n < 10; n++) { const k = K4[n]; if (t < k.on) break; b += 0.065; const P = 0.4 - 0.022 * n, c0 = k.ld - 2 * F30, a = t - k.ld - (n < 4 ? 3 : 1.5) * F30;
      const e = t < c0 ? P * (0.56 + 0.2 * Math.exp(-(t - k.on) / 0.05) + 0.12 * seg(t, k.on, c0)) : t < k.ld ? P * mix(0.68, 1, seg(t, c0, k.ld)) : a < 0 ? P : P * Math.exp(-a / (n < 9 ? 0.32 : 0.6)); pu = max(pu, e); } return b + pu; };
  const rockHop4 = (q, i, t) => { let h = 0; for (let n = 0; n < 10; n++) { const a = t - K4[n].ld; if (a <= 0) break; const v = (n < 4 ? 1.5 : 1.0) * Math.exp(-Math.hypot(q.p[0] - SP[n + 1][0], q.p[2] - SP[n + 1][1]) / 3) * (0.5 + rnd(i, 86 + n)); if (v > 0.12 && a < v / 0.81) h = max(h, v * a - 0.81 * a * a); } return h; };
  const hops = t => HOPT.filter(h => t >= h[1]).length;
  const triHot = t => min(1, (!NY() ? hops(t) * 0.13 : t < Q.RISE ? (M4() ? hot4(t) : kallHot(t)) : 0.65) + 0.17 * seg(t, Q.RISE, Q.CLOSE) + 0.06 * (seg(t, Q.TEN[0], Q.TEN[0] + 0.3) + seg(t, Q.TEN[1], Q.TEN[1] + 0.3) + seg(t, Q.TEN[2], Q.TEN[2] + 0.3)) + 0.2 * ei(seg(t, Q.TEN[2] + 0.4, Q.BURST)))
    + 0.1 * max(...(NY() ? [0] : HOPT.map(h => hit(t, h[1], 0.5))), ...Q.TEN.map(b => hit(t, b, 0.4)));
  const tablet = T => { const R = 1.32, hz = 0.24, bv = 0.1, P = k => [0, 1, 2].map(i => { const a = PI / 2 + i * TAU / 3; return [cos(a) * R * k, sin(a) * R * k]; });
    const A = P(1 - 0.13), B = P(1), v = [], p3 = (q, z) => [q[0], q[1], z], tri = (a, b, c) => v.push(...a, ...b, ...c), zf = hz - bv, zb = bv - hz;
    tri(p3(A[0], hz), p3(A[1], hz), p3(A[2], hz)); tri(p3(A[0], -hz), p3(A[2], -hz), p3(A[1], -hz));
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3;
      tri(p3(A[i], hz), p3(B[i], zf), p3(B[j], zf)); tri(p3(A[i], hz), p3(B[j], zf), p3(A[j], hz)); tri(p3(B[i], zf), p3(B[i], zb), p3(B[j], zb)); tri(p3(B[i], zf), p3(B[j], zb), p3(B[j], zf));
      tri(p3(B[i], zb), p3(A[i], -hz), p3(A[j], -hz)); tri(p3(B[i], zb), p3(A[j], -hz), p3(B[j], zb)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g; };

  /* ---------- Nordlysets rop: [når, hvor på ovalen, farten rundt (rad/s), styrken] ---------- */
  const mkCalls = (first, FQ = Q.FORM) => [].concat(first, [[20.0, 0.2, 4, 0.9], [20.85, 2.4, 5, 0.8], [21.9, -1.2, 4, 1.0], [22.55, 0.9, 6, 0.9], [23.6, -2.2, 5, 1.1], [24.3, 0.5, 6, 1.2]],
    Q.TEN.map((b, i) => [b, -0.6 + i * 1.5, 7, 1.3 + 0.2 * i]), [[Q.BUILT, 0.3, 9, 1.2], [Q.BUILT + 2.4, 2.0, 5, 2.8], [Q.BUILT + 2.8, -1.2, 6, 2.2], [FQ[0], -1.0, 8, 1.0], [FQ[1], 1.2, 8, 1.2], [FQ[2], 0, 9, 1.6], [Q.ROAR + 1.28, 0.6, 12, 3.6], [Q.ROAR + 1.55, -2.4, 12, 3.0], [Q.ROAR + 1.95, 2.2, 10, 2.6]]).sort((a, b) => a[0] - b[0]);
  const CALLSG = mkCalls(HOPT.map((h, i) => [h[1], 0.4 + i * 1.3, 5, 0.5 + 0.06 * i])), CALLSGG = mkCalls(HOPT.map((h, i) => [h[1], 0.4 + i * 1.3, 5, 0.5 + 0.06 * i]), QG.FORM), CALLSN = mkCalls(KL.map((k, n) => [k.tp, 0.4 + n * 1.3, 5, n < 4 ? 0.5 : n < 9 ? 0.14 : 0.4])), CALLS4 = mkCalls(K4.map((k, n) => [k.ld, 0.4 + n * 1.3, 5, n < 4 ? 0.5 : n < 9 ? 0.14 : 0.4]));
  const PULS = K4.slice(0, 6).map(k => k.ld).concat([20.0, 20.85, 21.9, 22.55, 23.6, 24.3], Q.TEN).sort((a, b) => a - b);   /* når trekantens gitter pulserer: landingene, ropene mot jorda og de tre slagene */
  const pwr = t => { const a = t - Q.BURST; return a > 0.06 && a < 0.62 ? 0 : 1; };   /* strømbruddet: byene og nordlyset på jorda er også borte et halvt sekund */

  /* ---------- Figuren: tre former i samme rot. Posene skrives i figurens egne akser (X.rig: X venstre, Y opp, Z fram), og fjærene lager bevegelsen ---------- */
  /* TLk: fra nøkkel til nøkkel med myk overgang ([tid, verdier, varighet]); selve bevegelsen (overskudd, etterslep) kommer av fjærene som følger dette */
  const TLk = (t, keys) => { const v = keys[0][1].slice(); for (let i = 1; i < keys.length; i++) { const tk = keys[i][0]; if (t <= tk) break; const sp = keys[i][1], w = sm5((t - tk) / (keys[i][2] || 0.6)); for (let j = 0; j < v.length; j++) v[j] += (sp[j] - v[j]) * w; } return v; };
  const memo = fn => { let mt = NaN, mv = null; return t => { if (t !== mt) { mt = t; mv = fn(t); } return mv; }; };
  const gy0 = gh(HOME[0], HOME[2]);
  /* ---------- v2 (Fable max 11.12): andre halvdel. Jazz 11.12: «hver ting har sin funksjon». Hver form GJØR det den er til: ----------
     Normal roper (nordlyset er hans eget, Pokédex), Defense tar bakken (armene som søyler ned i månen), Speed er reisen (han tegner sitt eget tegn, en trekant, rundt
     kampplassen), og Attack slår. Tidene er bildene der låtas aksenter ligger (målt 8.12: 38,229 / 39,224 / 40,713, brølet 41,586), og hvert bytte er en bølge av
     celler som er ferdig PÅ aksentens bilde, der kontakten også ligger (fallet treffer bakken, satsen forlater den, landingen). Forrige utgave: nøkkelen v1. */
  const TD = 1147 / 30, TN = 1177 / 30, TS0 = 1193 / 30, ZC = 1197 / 30, TZ = 1198 / 30, TA = 1221 / 30, TW = 0.2;   /* D lander · N letter · byttet til Speed · klippet til krana · reisen starter · A lander (klippet) */
  const ZF = [1198, 1201, 1206, 1211, 1216, 1220], RD = 8.5;   /* reisen: bildene der hvert strekk starter (og det siste slutter), og trekantens radius rundt plassen hans */
  let DLT_ = null; const DLT = () => DLT_ || (DLT_ = (() => { const c = [HOME[0], HOME[2]], a0 = Math.atan2(10.2 - HOME[2], -1.9 - HOME[0]), V = [0, 1, 2].map(k => [c[0] + RD * cos(a0 + k * TAU / 3), c[1] + RD * sin(a0 + k * TAU / 3)]);
    return { V, P: [[FP[0], FP[2]], V[2], V[1], V[0], V[2], c] }; })());   /* ett hjørne peker mot kampens kamera, så to sider går forbi det og den tredje ligger bak ham */
  const zipAt = t => { const f = t * 30 + 1e-4, Pp = DLT().P; let i = 0; while (i < 4 && f >= ZF[i + 1]) i++; const u = c01((f - ZF[i]) / (ZF[i + 1] - ZF[i])), a = Pp[i], b = Pp[i + 1]; return { x: mix(a[0], b[0], u), z: mix(a[1], b[1], u), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), i, u }; };
  /* Kroppen: [ryggen fram, ryggen dreid, ryggen krenget, hodet ned, hodet dreid, venstre lår (minus = fram), høyre lår, venstre kne, høyre kne, beina ut] */
  const BN = [[Q.TEN[0] - 1, [0.1, 0, 0, 0.2, 0, -1.5, -1.4, 2.2, 2.1, 0.1]], [Q.TEN[2], [0.1, 0, 0, 0.2, 0, -0.12, -0.06, 0.3, 0.2, 0.2], 1.1],
    [Q.BURST + 0.3, [0.24, 0, 0.03, 0.66, 0.1, -0.16, -0.06, 0.34, 0.2, -0.1], 0.5],   /* henger livløs mens han bygges: hodet faller fram, beina henger */
    [Q.BUILT + 0.3, [0.0, 0.03, 0, -0.06, 0.12, -0.12, -0.04, 0.24, 0.12, -0.16], 1.3],   /* våkner: hodet løftes */
    [Q.BUILT + 1.35, [-0.14, 0, 0, -0.16, 0, -0.05, 0.02, 0.12, 0.08, -0.2], 1.1],   /* ropet: brystet fram og armene ut (T-stillingen han har i rommet i OR/AS) */
    [Q.BUILT + 2.5, [-0.1, 0.3, 0.03, -0.04, 0.95, -0.05, 0.02, 0.12, 0.08, -0.2], 0.5],   /* jorda svarer: han lytter mot den (hodet og skuldrene dreies) */
    [TD - 0.6, [0.08, -0.12, 0, 0.1, -0.3, -0.1, -0.04, 0.2, 0.14, -0.16], 0.24],   /* han merker oss: hodet rett mot oss */
    [TN - 0.1, [-0.2, 0, 0, -0.2, -0.1, 0.1, 0.16, 0.1, 0.1, -0.22], 0.3],   /* Normal igjen: skyter opp og strekker seg */
    [TN + 0.3, [-0.02, 0, 0, 0.0, -0.1, -0.06, 0, 0.14, 0.1, -0.2], 0.5]];
  const BD = [[TD - 0.5, [0.1, 0, 0, 0.05, -0.2, -0.3, -0.2, 0.5, 0.4, 0.05]], [TD - 0.05, [0.32, 0, 0, 0.2, -0.2, -0.8, -0.62, 1.3, 1.08, 0.14], 0.14],   /* slår ned: knærne tar imot */
    [TD + 0.45, [0.2, 0, 0, 0.12, -0.2, -0.55, -0.45, 0.95, 0.8, 0.12], 0.6]];
  const BS = [[TS0 - 0.3, [0.42, 0, 0, -0.5, 0, 0.5, 0.55, 0.2, 0.2, -0.22]]];   /* lent fram i farten, hodet løftet, beina samlet bak */
  const BA = [[TA - 0.4, [0.1, 0, 0, 0.05, 0.1, -0.2, -0.1, 0.3, 0.2, 0.05]],
    [TA + 0.02, [0.42, 0.08, 0, 0.3, 0.1, -0.95, -0.7, 1.5, 1.2, 0.16], 0.12],   /* lander: knærne tar imot, ryggen krummes */
    [TA + 0.3, [0.3, -0.3, -0.05, 0.16, 0.3, -0.6, -0.42, 1.0, 0.8, 0.14], 0.4],   /* spenner seg: vrir seg bakover, hoften leder (holdet før brølet: rolig, uten rykk) */
    [Q.ROAR - 0.07, [-0.34, 0.2, 0.05, -0.3, 0.1, -0.2, 0.15, 0.42, 0.5, 0.24], 0.09],   /* slaget: brystet fram, hodet opp */
    [Q.ROAR + 1.1, [-0.05, 0, 0, -0.04, 0.12, -0.12, -0.04, 0.24, 0.12, -0.1], 1.8]];   /* til ro i formens egen stilling: beina samlet, båndene ned (kortet) */
  /* Båndene: [høyden på retningen, fram (pluss), krumning per ledd opp, krumning per ledd fram, spiralens utslag]. A og B er de to båndene i hver arm (ett oransje, ett
     blått): de tvinner seg rundt hverandre som en DNA-spiral, er aldri strake staver, og i ro henger de ned og ut i løse bølger (bevegelseskortet 10.12). */
  const NA = [[Q.TEN[0] - 1, [0.9, 0.9, 0.55, 0.25, 0]], [Q.TEN[0], [0.85, 0.2, 0.07, 0.03, 0.22], 1.0], [Q.TEN[2] + 0.5, [0.72, 0.12, 0.045, 0, 0.26], 1.0], [Q.BURST, [0.8, -0.36, 0.05, -0.05, 0], 0.22],
    [Q.BURST + 0.9, [-0.62, 0.3, -0.07, 0.03, 0.2], 1.7],   /* henger slapt mens kroppen bygges */
    [Q.BUILT + 0.6, [-0.8, 0.14, -0.02, 0.01, 0.34], 1.2],
    [Q.BUILT + 1.25, [0.1, -0.06, 0.02, 0, 0.42], 1.2],   /* ropet: båndene løftes ut til sidene */
    [Q.BUILT + 2.5, [0.16, 0.02, 0.03, 0.01, 0.42], 0.6],
    [TD - 0.55, [-0.35, 0.35, -0.02, 0.03, 0.3], 0.3],   /* trekkes inn foran ham: vakt */
    [TN - 0.1, [0.5, -0.1, -0.05, 0, 0.42], 0.22],   /* slynges ut når han skyter opp */
    [TN + 0.28, [0.05, -0.05, 0.015, 0, 0.44], 0.5]];
  const NB = [[Q.TEN[0] - 1, [-0.7, 0.9, -0.55, 0.25, 0]], [Q.TEN[1], [-0.5, 0.2, -0.07, 0.03, 0.22], 1.0], [Q.TEN[2] + 0.5, [-0.42, 0.12, -0.045, 0, 0.26], 1.0], [Q.BURST, [-0.5, -0.3, -0.05, -0.05, 0], 0.22],
    [Q.BURST + 0.9, [-0.95, 0.26, -0.05, 0.03, 0.2], 1.7],
    [Q.BUILT + 0.6, [-1.0, 0.12, -0.02, 0.01, 0.34], 1.2],
    [Q.BUILT + 1.25, [-0.06, -0.03, -0.012, 0, 0.42], 1.2],
    [Q.BUILT + 2.5, [0.0, 0.04, -0.01, 0.01, 0.42], 0.6],
    [TD - 0.55, [-0.6, 0.32, -0.02, 0.03, 0.3], 0.3],
    [TN - 0.1, [0.3, -0.1, -0.05, 0, 0.42], 0.22],
    [TN + 0.28, [-0.1, -0.03, -0.012, 0, 0.44], 0.5]];
  const DA = [[TD - 0.5, [-0.3, 0.1, 0, 0, 0]], [TD - 0.38, [-1.34, 0.16, -0.012, 0, 0], 0.22], [TD + 0.4, [-1.3, 0.14, -0.01, 0, 0], 0.5]];   /* armene som søyler ned i bakken */
  const SA = [[TS0 - 0.3, [-0.12, -1.35, 0.01, -0.01, 0]]];   /* båndene rett bakover */
  const AA = [[TA - 0.4, [0.9, -0.9, 0, 0, 0]],   /* båndene henger etter fallet: opp og bak ham */
    [TA + 0.05, [0.5, -0.5, 0.04, 0, 0], 0.3], [TA + 0.3, [0.95, -0.75, 0.1, -0.06, 0], 0.4],   /* løftes bakover som pisker (silhuetten blir størst, og holdes) */
    [Q.ROAR - 0.06, [-0.5, 0.75, -0.09, 0.05, 0], 0.08],   /* pisker fram og ned */
    [Q.ROAR + 0.9, [-0.9, 0.16, -0.035, 0.02, 0], 1.7]];   /* og synker til ro: de henger ned i tynne bånd, i løse bølger */
  const AB = [[TA - 0.4, [0.7, -0.9, 0, 0, 0]], [TA + 0.05, [0.2, -0.5, 0.03, 0, 0], 0.3], [TA + 0.3, [0.55, -0.85, 0.08, -0.06, 0], 0.4], [Q.ROAR - 0.06, [-0.8, 0.6, -0.07, 0.05, 0], 0.08], [Q.ROAR + 0.9, [-1.12, 0.1, -0.025, 0.02, 0], 1.7]];
  /* En tråd: retningen (høyde, fram) per ledd som en fjærkjede (roten leder, tuppen henger etter og slår forbi), sakte drift så ingenting står stille */
  const strand = (keys, t0, sd, o) => { const spec = memo(t => { const q = TLk(t, keys); q[0] += 0.05 * sin(TAU * t / (5.3 + sd) + sd * 2.1); q[1] += 0.045 * sin(TAU * t / (6.9 - 0.5 * sd) + sd); return q; });
    const ch = X.chain(Object.assign({ n: 10, t0, f: 1.5, fo: 0.9, z: 0.6, drive: t => { const q = spec(t); return [q[0], q[1], 0]; }, pose: (t, i) => { if (!i) return null; const q = spec(t); return [q[2], q[3], 0]; } }, o || {}));
    return t => { const d = ch.at(t), q = spec(t), out = []; let el = q[0], az = q[1]; for (let k = 0; k < 10; k++) { el += (k ? q[2] : 0) + d[k][0]; az += (k ? q[3] : 0) + d[k][1]; out.push([el, az]); } out.hx = q[4]; return out; }; };
  const body = (keys, t0, f) => X.follow(t => TLk(t, keys), { f: f || 1.4, z: 0.6, t0 });
  const WHIP = { f: 2.3, fo: 0.92, z: 0.5 };
  const ST = { nA: [strand(NA, Q.TEN[0] - 1, 0), strand(NA, Q.TEN[0] - 1, 1)], nB: [strand(NB, Q.TEN[0] - 1, 2), strand(NB, Q.TEN[0] - 1, 3)], d: [strand(DA, TD - 0.5, 4, { f: 5, fo: 0.98, z: 0.9 }), strand(DA, TD - 0.5, 5, { f: 5, fo: 0.98, z: 0.9 })],
    s: [strand(SA, TS0 - 0.3, 10, { f: 2.2, z: 0.7 }), strand(SA, TS0 - 0.3, 11, { f: 2.2, z: 0.7 })], aA: [strand(AA, TA - 0.4, 6, WHIP), strand(AA, TA - 0.4, 7, WHIP)], aB: [strand(AB, TA - 0.4, 8, WHIP), strand(AB, TA - 0.4, 9, WHIP)] };
  /* Jazz 14.12 om v2: han likte v2 bedre på alt «utenom det byggegreiene og partilene». Bygget av kroppen (29,31–34,52) er derfor som i forrige utgave: kroppen
     vokser fram som en mørk form i krystallens lys mens skallet og litt månestøv suges inn, sett på avstand. Veven (buret av lyslinjer og cellene som klikker på
     plass, tett på) ligger bak nøkkelen gvev, og v2 sitt støv bak gstov. BN0, NA0 og NB0 er posene fra forrige utgave fram til første bilde. */
  const VEV = () => ord('gvev'), STOV = () => ord('gstov');
  const BN0 = BN.slice(0, 2).concat([[Q.BURST + 0.5, [0.5, 0, 0, 0.5, 0, -1.05, -0.95, 1.5, 1.35, -0.05], 1.7], [Q.BUILT - 0.9, [0.22, 0, 0, 0.45, 0, -0.35, -0.3, 0.7, 0.6, -0.1], 0.6]], BN.slice(3));
  const NA0 = NA.slice(0, 4).concat([[Q.BURST + 0.9, [0.52, 0.1, 0.06, 0.03, 0.08], 1.6], [Q.BUILT - 1.7, [-0.7, 0.6, 0.12, 0.05, 0.1], 0.7], [Q.BUILT - 1.0, [-1.05, 0.3, 0.05, 0.03, 0.3], 0.6]], NA.slice(5));
  const NB0 = NB.slice(0, 4).concat([[Q.BURST + 0.9, [-0.3, 0.12, -0.06, 0.03, 0.08], 1.6], [Q.BUILT - 1.7, [-1.0, 0.55, 0.08, 0.05, 0.1], 0.7], [Q.BUILT - 1.0, [-1.25, 0.28, 0.03, 0.03, 0.3], 0.6]], NB.slice(5));
  const ST0 = { nA: [strand(NA0, Q.TEN[0] - 1, 0), strand(NA0, Q.TEN[0] - 1, 1)], nB: [strand(NB0, Q.TEN[0] - 1, 2), strand(NB0, Q.TEN[0] - 1, 3)] }, BODY0 = body(BN0, Q.TEN[0] - 1);
  const BODY = { n: body(BN, Q.TEN[0] - 1), d: body(BD, TD - 0.5, 2.4), s: body(BS, TS0 - 0.3, 2), a: body(BA, TA - 0.4, 2.4) };
  const ZARM = 0.3;   /* runde 3 sine armer er standard her (den eldre utgaven: nøkkelen v1 sammen med garm) */
  /* Roten (føttenes plass og dreiningen): [x, y, z, dreining, helning fram]. Han svever der han ble bygget, FALLER til bakken som Defense (akselererer helt til
     bakken, og treffer på aksentens bilde), skyter opp som Normal (første bilde i bevegelse er aksentens), reiser som Speed, og lander som Attack. */
  const HOV = FP[1] - WY, DGY = gh(FP[0], FP[2]), NHV = 1.15, YD = -0.3;
  const ROOT = X.follow(t => TLk(t, [[Q.BURST - 1, [FP[0], HOV, FP[2], 0]], [Q.BUILT + 0.6, [FP[0], HOV + 0.1, FP[2], 0.05], 2.0], [Q.BUILT + 1.3, [FP[0], HOV + 0.3, FP[2], 0], 1.3], [TD - 0.62, [FP[0], HOV + 0.3, FP[2], YD], 0.3]]), { f: 1.3, z: 0.85, t0: Q.BURST - 1 });
  const rootAt = t => { const za = ZARM * (1 - seg(t, Q.BURST, Q.BURST + 0.35)); if (t < Q.BURST) { const p = triPos(t); return [p[0], p[1] - WY, p[2] + za, 0, 0]; }
    const ph = TAU * t / 4.2, bob = h => [0.01 * cos(ph) * h, (0.016 * sin(ph) + 0.006 * sin(ph * 0.43 + 1)) * h, 0.02 * sin(ph * 0.5) * h];   /* de mektige gynger høyst 1 % av høyden (svevende.md 4; kontrollen 11.12): livet ligger i båndene */
    if (t < TD - TW) { const r = ROOT(t), b = bob(1); return [r[0] + b[0], r[1] + b[1], r[2] + za, r[3] + b[2], 0]; }
    if (t < TN) { const r = ROOT(TD - TW), b = bob(1), u = seg(t, TD - TW, TD); return [r[0] + b[0] * (1 - u), mix(r[1] + b[1], DGY, Math.pow(u, 2.2)), r[2], YD, 0]; }
    if (t < TZ) { const a = t - TN, b = bob(seg(a, 0.2, 0.5)); return [FP[0] + b[0], DGY + NHV * (1 - Math.exp(-a / 0.11) * cos(a * 6.5)) + b[1], FP[2], YD + b[2], 0]; }
    if (t < TA - F30 + 1e-4) { const z = zipAt(t); return [z.x, gh(z.x, z.z) + 0.5, z.z, z.yaw, 0.95]; }
    return [HOME[0], gy0, HOME[2], HYAW, 0]; };
  const hoverK = t => t < TD ? 1 : 0;
  /* Veksten (bare Normal): midjen (kroppen) er klemt sammen inne i trekanten, og trådene vokser ut av den, ett par per slag. Etter bristen står kroppen i full størrelse
     (bygget tegner den celle for celle, se BYF). */
  const grow = t => ({ w: VEV() ? (t < Q.BURST + 0.3 ? 0.02 : 1) : mix(0.02, 1, sm5(seg(t, Q.BURST + 0.9, Q.BUILT - 0.5))), a: eo(seg(t, Q.TEN[0], Q.TEN[0] + 1)), b: eo(seg(t, Q.TEN[1], Q.TEN[1] + 1)), l: eo(seg(t, Q.TEN[2], Q.TEN[2] + 1)) });
  /* Formene i tiden: [bølgen starter, den er ferdig, fra, til, fargen på bølgens kant]. Hodet bytter i bølgens siste bilde. */
  const SWAP = [[TD - TW, TD, 'n', 'd', [0.16, 0.8, 0.74]], [TN - TW, TN, 'd', 'n', [1, 0.5, 0.24]], [TS0, TS0 + 4 * F30, 'n', 's', [0.62, 0.36, 1]], [TA - 2 * F30, TA + 2 * F30, 's', 'a', [1, 0.32, 0.18]]];
  const formAt = t => { let on = 'n'; for (let i = 0; i < SWAP.length; i++) { const w = SWAP[i]; if (t < w[0] - 1e-4) break; if (t < w[1] - 1e-4) return { on: w[2], to: w[3], p: c01((t - w[0]) / (w[1] - w[0])), c: w[4], i }; on = w[3]; } return { on, p: -1 }; };

  const KF1 = nrm([-0.78, 0.44, 0.34]), KF2 = nrm([-0.9, 0.42, 0.06]);   /* figurens nøkkellys: runde 1 (sola dreid mot kameraet) og runde 3 (sola fra siden: halve kroppen i skygge, med jordas blå kant) */
  const feel = (side, s) => Array.from({ length: 10 }, (_, k) => side + 'Feeler' + s + (k + 1));
  const mkFig = (T, S, name, key, o) => { const gl = K.model(name); if (!gl) throw new Error(name + '.glb mangler i pakken');
    const f = K.figure(gl, o || {}); f.key = key; f.rg = X.rig(f); f.root.scale.setScalar(SC); f.root.visible = false; S.scene.add(f.root); S.figs.push(f);
    if (name === 'deoxys_speed') { let c = null; f.root.traverse(q => { if (q.isMesh && q.userData.mn === 'BodyC1') { q.geometry.computeBoundingBox(); c = q.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix3(q.material.uniforms.uOm.value).add(q.material.uniforms.uOo.value); } }); if (c) CRY[name] = [c.x, c.y, c.z]; }
    f.dx = { uDxS: K.uv(new T.Vector4(-1, 0, 0.17, 1e4)), uDxO: K.uv(new T.Vector4(0, 0, 0, 1.3)), uDxB: K.uv(new T.Vector4(-1, 0.19, 0, 0)), uDxC: K.uv(new T.Vector3(...CRY[name])), uDxE: K.uv(new T.Vector3(0.62, 0.36, 1)), uDxH: K.uv(new T.Vector3(3.22, 3.42, 1.25)), uDxF: K.uv(new T.Vector3(1, 0.55, 0.3)), uDxG: K.uv(new T.Vector2(0, 0)) };
    for (const m in f.mats) { const mt = f.mats[m]; if (mt.fragmentShader.indexOf('uDxS') < 0 && mt.fragmentShader.indexOf(FLK) >= 0 && mt.fragmentShader.indexOf(STL) >= 0) { mt.fragmentShader = mt.fragmentShader.replace('void main(){', DXF).replace(FLK, FLK + ' col += dxAdd;').replace(STL, STL.replace('float st = ', 'float st = dxSt > -.5 ? dxSt : ')); mt.vertexShader = mt.vertexShader.replace('void main(){', DXV); Object.assign(mt.uniforms, f.dx); mt.needsUpdate = true; } }
    /* aLimb: hvor mye av hvert hjørne som følger armene og beina. tors: punkter på kroppen og hodet i figurens mål, med avstanden fra krystallen (dit skallbitene skal). */
    f.tors = []; f.root.traverse(q => { if (!q.isMesh || !q.geometry.attributes.position) return; const g = q.geometry, ps = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = q.skeleton && q.skeleton.bones, L = new Float32Array(ps.count), u = q.material.uniforms, v = new T.Vector3();
      for (let i = 0; i < ps.count; i++) { let w = 0; if (si && bn) for (let c = 0; c < 4; c++) { const b = bn[[si.getX(i), si.getY(i), si.getZ(i), si.getW(i)][c]]; if (b && /Feeler|Thigh|Leg|Foot/.test(b.name)) w += [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)][c]; } L[i] = w;
        if (w < 0.3 && u && u.uOm && q.visible) { v.fromBufferAttribute(ps, i).applyMatrix3(u.uOm.value).add(u.uOo.value); f.tors.push([v.x, v.y, v.z]); } }
      g.setAttribute('aLimb', new T.BufferAttribute(L, 1)); });
    /* krystallen følger ryggen: plassen i ryggbenets egne mål */
    f.root.updateMatrixWorld(true); const sp = f.bones.Spine; f.cr0 = new T.Vector3(...CRY[name]).applyMatrix4(f.root.matrixWorld); sp.worldToLocal(f.cr0);
    f.cry = v => sp.localToWorld((v || new T.Vector3()).copy(f.cr0));
    f.feet = []; f.root.traverse(q => { if (/^End[LR]Foot/.test(q.name || '')) f.feet.push(q); }); f.root.rotation.order = 'YXZ';
    f.W = f.bones.Hips.parent; let a = f.bones.LThigh.parent; while (a && a !== f.W) a = a.parent; f.legW = !!a; f.dv = Array.from({ length: 10 }, () => new T.Vector3()); f.dw = Array.from({ length: 10 }, () => new T.Vector3());
    f.set('uStoneC', '#8c8a86'); f.set('uKf', KF1); return f; };   /* uKf: nøkkellyset på ham er sola dreid litt mot kameraet, så forsiden aldri blir kullsvart (skyggene på bakken følger sola) */
  /* Retningen til ett ledd: (høyde, fram) i kroppens ramme, pluss spiralen (to tråder som tvinner seg om hverandre: Normal Formes kjennetegn) */
  const aim = (v, sd, el, az, hx, ph) => { const ce = cos(el), se = sin(el), ca = cos(az), sa = sin(az), c = hx ? hx * cos(ph) : 0, s = hx ? hx * sin(ph) : 0;
    return v.set(sd * (ce * ca - se * ca * c - sa * s), se + ce * c, ce * sa - se * sa * c + ca * s).normalize(); };   /* høyre side er venstre speilet */
  const setStrand = (f, side, s, ang, t, off, dv, wv) => { const sd = side === 'L' ? 1 : -1, hx = ang.hx || 0, w = wv || 0, po = off * 1.7 + (sd > 0 ? 0 : 1.3);
    for (let k = 0; k < 10; k++) aim(dv[k], sd, ang[k][0] + w * (k / 9) * sin(TAU * t / 3.1 - k * 0.55 + po), ang[k][1] + 0.7 * w * (k / 9) * sin(TAU * t / 3.9 - k * 0.45 + po + 2.1), hx * min(1, k / 1.5), off + k * 1.3 - t * 0.45); f.rg.chain(feel(side, s), dv); };
  const AXX = [1, 0, 0], AXY = [0, 1, 0], AXZ = [0, 0, 1];
  const poseFig = (S, f, t) => { const T = S.T, rg = f.rg.reset(), vev = VEV(), b = (f.key === 'n' && !vev ? BODY0 : BODY[f.key])(t), sn = vev ? ST : ST0, V = a => new T.Vector3(a[0], a[1], a[2]), br = sin(TAU * t / 4.2), k = f.key;
    const lr = (n, ax, aL, aR) => { rg.rot('L' + n, V(ax), aL); rg.rot('R' + n, new T.Vector3(ax[0], -ax[1], -ax[2]), aR == null ? aL : aR); };
    rg.rot('Spine', V(AXY), b[1]).rot('Spine', V(AXX), b[0] + 0.03 * br).rot('Spine', V(AXZ), b[2] + 0.015 * sin(TAU * t / 9.7));
    rg.rot('Neck', V(AXY), b[4] * 0.4).rot('Neck', V(AXX), b[3] * 0.4 - 0.4 * (b[0] + 0.03 * br)); rg.rot('Head', V(AXY), b[4] * 0.6).rot('Head', V(AXX), b[3] * 0.6 - 0.25 * b[0]);
    lr('Thigh', AXZ, b[9]); rg.rot('LThigh', V(AXX), b[5] + 0.04 * sin(TAU * t / 5.9)); rg.rot('RThigh', V(AXX), b[6] + 0.04 * sin(TAU * t / 6.7 + 2)); rg.rot('LLeg', V(AXX), b[7] - 0.03 * br); rg.rot('RLeg', V(AXX), b[8] + 0.03 * br);
    const wn = 0.16 * seg(t, Q.BUILT + 0.2, Q.BUILT + 1.6), wa = 0.05 + 0.1 * seg(t, Q.ROAR + 0.3, Q.ROAR + 1.6);
    if (k === 'n') ['L', 'R'].forEach((sd, i) => { setStrand(f, sd, 'A', sn.nA[i](t), t, i * 1.3, f.dv, wn); setStrand(f, sd, 'B', sn.nB[i](t), t, i * 1.3 + PI, f.dw, wn); });
    else if (k === 'd') { lr('Shoulder', AXZ, 0.05 * br); ['L', 'R'].forEach((sd, i) => { const a = ST.d[i](t); setStrand(f, sd, 'A', a, t, 0, f.dv, 0.015); setStrand(f, sd, 'B', a, t, 0, f.dw, 0.015); }); }
    else if (k === 's') ['L', 'R'].forEach((sd, i) => setStrand(f, sd, '', ST.s[i](t), t, 0, f.dv, 0.03));
    else ['L', 'R'].forEach((sd, i) => { setStrand(f, sd, 'A', ST.aA[i](t), t, i * 1.9, f.dv, wa); setStrand(f, sd, 'B', ST.aB[i](t), t, i * 1.9 + 2.4, f.dw, wa); });
    /* veksten settes etter dreiningene (rg.post): midjen klemt sammen, og trådene i full størrelse ut av den */
    const g = k === 'n' && t < Q.BUILT ? grow(t) : null;
    rg.post = () => { const w = g ? g.w : 1, B = f.bones; f.W.scale.setScalar(w); if (k !== 'n') return;
      for (const sd of ['L', 'R']) { B[sd + 'FeelerA1'].scale.setScalar(g ? max(0.001, g.a) / w : 1); B[sd + 'FeelerB1'].scale.setScalar(g ? max(0.001, g.b) / w : 1); B[sd + 'Thigh'].scale.setScalar(g ? max(0.001, g.l) / (f.legW ? w : 1) : 1); } }; };
  /* Føttene på bakken (klagen «Føttene ... er ikke plantet på bakken»): når han står (Defense, Attack), senkes roten til den laveste foten står i støvet. Kalles fra
     kameraet, når benene er satt. */
  const plant = (S, t) => { const fm = formAt(t), k = fm.p >= 0 ? fm.to : fm.on; if (!((k === 'd' && t >= TD - 1e-3 && t < TN) || (k === 'a' && t >= TA - 1e-3))) return; const f = S.F[k]; if (!f.feet.length) return;
    let lo = 1e9; for (const o of f.feet) { const p = o.getWorldPosition(S.v3); lo = min(lo, p.y - gh(p.x, p.z)); } const dy = lo - 0.03; for (const q in S.F) if (S.F[q].root.visible) { S.F[q].root.position.y -= dy; S.F[q].root.updateMatrixWorld(true); } };

  /* ---------- v2: KORN. Støv og gnister med form: hvert korn er en liten strek langs sin egen fart (lang når det går fort), aldri en rund prikk eller en myk kule. ----------
     korn(T, n, init, o): init(i) gir { p: start, v: farten (mode 0: et rent kast i tyngden g) eller målet (mode 1: det suges dit, sakte først), b: fødsel (s etter t0),
     l: levetid, z: størrelse, s: frø }. o = { t0, g, mode, r: kornets radius i meter, len: lukkertiden (strekens lengde = fart × len), lift (mode 1: buen opp fra bakken),
     c: [ung, midt, gammel], a, fade, add, floor }. */
  const KORNV = `attribute vec3 aP, aV; attribute vec4 aS; varying vec2 vQ; varying float vK, vSd, vL; uniform float uTime, uT0, uG, uR, uLen, uMode, uFloor, uLift, uMin;
vec3 kpos(float tau){ if (uMode > .5) { float u = clamp(tau / aS.z, 0., 1.), w = u * u * (.3 + .7 * u); return mix(aP, aV, w) + vec3(0., uLift * sin(3.14159 * u) * (.4 + 1.2 * aS.x), 0.); }
  return aP + aV * tau + vec3(0., -.5 * uG * tau * tau, 0.); }
void main(){ float tau = uTime - uT0 - aS.y, k = tau / aS.z; vK = k; vSd = aS.x; vec3 p = kpos(tau), p0 = kpos(tau - uLen); mat4 PV = projectionMatrix * viewMatrix * modelMatrix;
  vec4 c1 = PV * vec4(p, 1.), c0 = PV * vec4(p0, 1.); vec2 s1 = c1.xy / c1.w, s0 = c0.xy / max(c0.w, .05), d = (s1 - s0) * vec2(1.3333, 1.);
  float L = length(d), w = min(max(aS.w * uR * projectionMatrix[1][1] / max(c1.w, .1), uMin), .014), hl = clamp(L * .5, w, .11);
  vec2 dir = L > 1e-5 ? d / L : vec2(1., 0.), off = dir * position.x * hl + vec2(-dir.y, dir.x) * position.y * w; vL = hl / w; vQ = position.xy;
  gl_Position = vec4(((s1 + s0) * .5 + off / vec2(1.3333, 1.)) * c1.w, c1.z, c1.w);
  if (k < 0. || k > 1. || p.y < uFloor || c1.w < .05) gl_Position = vec4(2., 2., 2., 1.); }`;
  const KORNF = `varying vec2 vQ; varying float vK, vSd, vL; uniform vec3 uC0, uC1, uC2; uniform float uA, uFade, uAdd;
void main(){ float dx = max(abs(vQ.x) * vL - (vL - 1.), 0.), r = length(vec2(dx, vQ.y)); if (r > 1.) discard; float a = (1. - r * r) * uA * (1. - smoothstep(uFade, 1., vK)) * smoothstep(0., .05, vK) * min(1., 2.2 / vL + .35);
  vec3 c = mix(mix(uC0, uC1, smoothstep(0., .5, vK)), uC2, smoothstep(.5, 1., vK)) * (.7 + .6 * vSd); gl_FragColor = uAdd > .5 ? vec4(c * a, 0.) : vec4(c * a, a); }`;
  const korn = (T, n, init, o) => { o = o || {}; const g = new T.InstancedBufferGeometry(), Pp = new Float32Array(n * 3), V = new Float32Array(n * 3), A = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { const q = init(i); Pp.set(q.p, i * 3); V.set(q.v, i * 3); A.set([q.s == null ? rnd(i, 77) : q.s, q.b || 0, q.l || 1, q.z || 1], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(Pp, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    const c = o.c || ['#ffffff', '#cccccc', '#888888'], m = new T.Mesh(g, K.shader(KORNV, KORNF, { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uG: K.uv(o.g == null ? 1.62 : o.g), uR: K.uv(o.r || 0.012), uLen: K.uv(o.len || 0.04), uMode: K.uv(o.mode || 0), uFloor: K.uv(o.floor == null ? -1e4 : o.floor), uLift: K.uv(o.lift || 0), uMin: K.uv((o.min || 1.1) / 192),
      uC0: K.uv(K.u3(c[0])), uC1: K.uv(K.u3(c[1])), uC2: K.uv(K.u3(c[2])), uA: K.uv(o.a == null ? 1 : o.a), uFade: K.uv(o.fade == null ? 0.7 : o.fade), uAdd: K.uv(o.add ? 1 : 0) }, Object.assign(o.add ? K.blend.add() : K.blend.soft(), { side: T.DoubleSide })));
    m.frustumCulled = false; return m; };
  /* ---------- v2: KAST. Støvet på månen går i rene kast uten skyer (rommet_stjerner.md 28–29): alt som slår i bakken, reiser en KRONE (en omvendt kjegle med skarp
     front) eller, langs en linje, en GARDIN. Flaten er alle kornene med samme utgangsvinkel; hvert korn sitter fast i sin egen plass (retning, fart) og tegnes som et
     hardt korn med dybde (ingen gjennomsiktig sky), så kronen står foran og bak figuren som den skal, lyses av sola fra den ene siden, og kaster skygge (lag 3: bare for sola).
     o = { t0, o: [x, y, z], b: [x, y, z] (da er det en linje fra o til b, og dur = tiden fronten bruker langs den), r0, a0, span, v0, v1 (farten innerst og ytterst),
     vg, rag (hvor ujevn fronten er), el0, el1 (grader), gu, gv (korn rundt og utover), den, ray (stråler rundt), fall, thin, lit, hot, hotc }. */
  const KASTV = `varying vec2 vUv; varying float vTau; varying vec3 vW; varying vec2 vD; uniform float uTime, uT0, uG, uR0, uDur, uMode, uA0, uSpan; uniform vec3 uO, uB; uniform vec4 uSp; uniform vec2 uEl;
float hsh(float x){ return fract(sin(x * 91.7) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hsh(i), hsh(i + 1.), f); }
void main(){ float u = position.x, v = position.y, tau = uTime - uT0 - (uMode > .5 ? u * uDur : 0.), tq = max(tau, 0.), vv = v; vec3 o; vec2 d; vUv = position.xy; vTau = tau;
  if (uMode > .5) { o = mix(uO, uB, u); vec2 al = normalize(uB.xz - uO.xz); d = vec2(-al.y, al.x) * (v < .5 ? -1. : 1.); vv = abs(v * 2. - 1.); }
  else { float a = uA0 + u * uSpan; d = vec2(cos(a), sin(a)); o = uO + vec3(d.x, 0., d.y) * uR0; }
  float sp = mix(uSp.x, uSp.y, pow(vv, uSp.z)) * (1. + uSp.w * (n1(u * 37. + 3.) * 2. - 1.)), el = mix(uEl.x, uEl.y, n1(u * 19. + vv * 2.3 + 7.));
  vec3 p = o + vec3(d.x, 0., d.y) * (cos(el) * sp * tq) + vec3(0., sin(el) * sp * tq - .5 * uG * tq * tq, 0.); vW = p; vD = d;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const KASTF = `varying vec2 vUv; varying float vTau; varying vec3 vW; varying vec2 vD; uniform vec2 uGr, uSunXZ; uniform vec3 uCl, uCd, uHotC; uniform vec4 uDn; uniform float uLit, uHot, uShd;
${CO}
${CRAT}
void main(){ if (vTau <= 0. || vW.y < crat(vW.xz) - .03) discard;
  vec2 gc = vUv * uGr, id = floor(gc), f = fract(gc), fw = fwidth(gc); float px = max(fw.x, fw.y);
  float den = uDn.x * smoothstep(.3, .62, vn(vec2(vUv.x * uDn.y, 1.7)) * .65 + vn(vec2(vUv.x * uDn.y * 3.3 + 5., vUv.y * 2.3)) * .45) * mix(1., uDn.z, vUv.y) / (1. + uDn.w * vTau);
  if (px > .9) { if (h21(floor(gl_FragCoord.xy) * .37 + id * .13) > den * .55) discard; }
  else { vec2 c = .5 + (h22(id + 3.7) - .5) * .5; float rr = clamp(1.15 * px, .03, .42); vec2 q = (f - c) / vec2(rr, rr * 1.7); if (dot(q, q) > 1. || h21(id + 1.3) > den * smoothstep(.8, 3.6, length(cameraPosition - vW))) discard; }
  if (uShd > .5) { gl_FragColor = vec4(1., 0., 0., 0.); return; }   /* for sola: tettheten i rødt (skyggen av støv er myk), alfa er figurenes harde skygge */
  float sun = .5 + .5 * dot(vD, uSunXZ), sd = h21(id + 9.1); vec3 col = mix(uCd, uCl, (.35 + .65 * sun) * uLit) * (.75 + .5 * sd) + uHotC * uHot * exp(-vTau / .35) * (.4 + .6 * sd);
  gl_FragColor = vec4(col, 1.); }`;
  const kast = (T, S, o) => { const NU = o.nu || 72, NV = o.nv || 8, g = new T.PlaneGeometry(1, 1, NU, NV).translate(0.5, 0.5, 0), dn = [o.den == null ? 0.6 : o.den, o.ray || 23, o.fall == null ? 0.45 : o.fall, o.thin == null ? 0.5 : o.thin];
    const un = { uT0: K.uv(o.t0), uG: K.uv(1.62), uR0: K.uv(o.r0 || 0), uDur: K.uv(o.dur || 0), uMode: K.uv(o.b ? 1 : 0), uA0: K.uv(o.a0 || 0), uSpan: K.uv(o.span || TAU), uO: K.uv(new T.Vector3(...o.o)), uB: K.uv(new T.Vector3(...(o.b || o.o))),
      uSp: K.uv(new T.Vector4(o.v0, o.v1, o.vg || 1, o.rag == null ? 0.22 : o.rag)), uEl: K.uv(new T.Vector2((o.el0 || 20) * RAD, (o.el1 || 45) * RAD)), uGr: K.uv(new T.Vector2(o.gu || 520, o.gv || 46)), uSunXZ: K.uv(new T.Vector2(SUN[0], SUN[2]).normalize()),
      uCl: K.uv(K.u3(o.cl || '#cfc9be')), uCd: K.uv(K.u3(o.cd || '#33312f')), uHotC: K.uv(K.u3(o.hotc || '#ff5a2a')), uHot: K.uv(o.hot || 0), uDn: K.uv(new T.Vector4(...dn)), uLit: K.uv(o.lit == null ? 1 : o.lit), uShd: K.uv(0) };
    const m = new T.Mesh(g, K.shader(KASTV, KASTF, un, { side: T.DoubleSide })); m.frustumCulled = false; m.visible = false; S.scene.add(m);
    const un2 = Object.assign({}, un, { uDn: K.uv(new T.Vector4(min(1, dn[0] * 1.6), dn[1], dn[2], dn[3])), uGr: K.uv(new T.Vector2((o.gu || 520) * 0.3, (o.gv || 46) * 0.3)), uShd: K.uv(1) });
    const s = new T.Mesh(g, K.shader(KASTV, KASTF, un2, { side: T.DoubleSide })); s.layers.set(3); s.frustumCulled = false; s.visible = false; S.scene.add(s);
    const life = o.life || (2 * o.v1 * (1 + (o.rag == null ? 0.22 : o.rag)) * sin((o.el1 || 45) * RAD) / 1.62 + (o.dur || 0) + 0.3);
    return { m, s, un, t0: o.t0, t1: o.t0 + life, at(t, on) { const v = on !== false && t >= this.t0 && t < this.t1; m.visible = v; s.visible = v; return v; } }; };
  /* ---------- v2: sporet etter Speed: lyset han drar etter seg, oransje i midten og blågrønt i kanten (de to båndene hans), som dør på et øyeblikk ---------- */
  const TRAILV = `attribute vec4 aA, aT; varying vec2 vQ; varying float vAge; uniform float uTime, uWd, uY;
void main(){ float u = position.x, t0 = aT.x, dur = aT.y, pr = clamp((uTime - t0) / dur, 0., 1.); vec3 a = vec3(aA.x, aT.z, aA.y), b = vec3(aA.z, aT.w, aA.w), p = mix(a, b, u * pr) + vec3(0., uY, 0.);
  vec3 sd = normalize(cross(b - a, cameraPosition - p)); p += sd * position.y * uWd; vQ = vec2(u * pr, position.y); vAge = uTime - (t0 + u * pr * dur);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); if (uTime < t0) gl_Position = vec4(2., 2., 2., 1.); }`;
  const TRAILF = `varying vec2 vQ; varying float vAge; uniform vec3 uC1, uC2; uniform float uA, uTau;
void main(){ float y = abs(vQ.y), k = exp(-max(vAge, 0.) / uTau) * uA; vec3 c = mix(uC1, uC2, smoothstep(.12, .7, y)) * (1. - y) * (1. - y); gl_FragColor = vec4(c * k, 0.); }`;
  const trail = (T, segs) => { const n = segs.length, Pp = new Float32Array(n * 12), A = new Float32Array(n * 16), Tt = new Float32Array(n * 16), ix = [];
    segs.forEach((q, i) => { [[0, -1], [1, -1], [0, 1], [1, 1]].forEach((c, j) => { Pp.set([c[0], c[1], 0], i * 12 + j * 3); A.set([q.a[0], q.a[2], q.b[0], q.b[2]], i * 16 + j * 4); Tt.set([q.t0, q.dur, q.a[1], q.b[1]], i * 16 + j * 4); }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Pp, 3)); g.setAttribute('aA', new T.BufferAttribute(A, 4)); g.setAttribute('aT', new T.BufferAttribute(Tt, 4)); g.setIndex(ix);
    const m = new T.Mesh(g, K.shader(TRAILV, TRAILF, { uWd: K.uv(0.34), uY: K.uv(0.75), uC1: K.uv(K.u3('#ffd9b0')), uC2: K.uv(K.u3('#1fd0c0')), uA: K.uv(1.5), uTau: K.uv(0.28) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.visible = false; return m; };
  /* ---------- v2: nordlyset HANS (Pokédex: «When it changes form, an aurora appears»; svevende.md 26, rommet_stjerner.md 31–36): et tynt forheng i en bue bak ham.
     Hvert rop (uAc: når, styrken, hvor i buen det starter, tiden utover buen) tenner den fiolette underkanten på et par bilder, grønt følger og dør med 0,7 s, og rødt
     bygger seg opp øverst og blir stående, så etter formene står et rødt slør bak ham inn i brølet. Det er hans, ikke månens. ---------- */
  const AURV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
  const AURF = `varying vec2 vUv; uniform vec4 uAc[5]; uniform float uRedK, uAk;
${CO}
void main(){ float a = vUv.x, h = vUv.y, rays = pow(vn(vec2(a * 52. + uTime * .25, 1.3)), 2.2) * 1.7 * (.35 + .65 * vn(vec2(a * 13. - uTime * .17, h * 1.6 + 2.)));
  float hh = h - (.06 * sin(a * 9. + uTime * .6) + .04 * sin(a * 23. - uTime * .9)) * (1. - h);
  float low = exp(-pow((hh - .07) / .03, 2.)), body = smoothstep(.04, .1, hh) * exp(-max(hh - .1, 0.) / .34), top = smoothstep(.3, .75, hh) * (1. - smoothstep(.8, 1., hh)), g = 0., v = 0., r = 0.;
  for (int i = 0; i < 5; i++) { vec4 c = uAc[i]; if (c.y <= 0.) continue; float tau = uTime - c.x - abs(a - c.z) * c.w; if (tau > 0.) { g += c.y * exp(-tau / .7) * min(tau / .06, 1.); v += c.y * exp(-tau / .14); r += c.y * (1. - exp(-tau / 1.2)); } }
  vec3 col = vec3(.72, .34, 1.) * low * (v * .7 + g * .16) + vec3(.2, .95, .62) * body * g * .5 + vec3(1., .15, .22) * top * min(r * uRedK, 1.) * .3;
  gl_FragColor = vec4(col * rays * smoothstep(0., .08, a) * smoothstep(1., .92, a) * uAk, 0.); }`;
  const aurora = T => { const NA = 72, NH = 8, AR = 1.3, pos = [], uvs = [], ix = [];
    for (let i = 0; i <= NA; i++) { const a = i / NA, th = (a - 0.5) * 2 * AR, R = 3.4 + 0.5 * sin(3 * th + 1) + 0.3 * sin(7 * th), H = 5.6 + 0.9 * sin(2 * th + 0.5); for (let j = 0; j <= NH; j++) { const h = j / NH; pos.push(cos(th) * R, 1.1 + h * H, sin(th) * R); uvs.push(a, h); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NH; j++) { const p = i * (NH + 1) + j, q = p + NH + 1; ix.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(ix);
    const m = new T.Mesh(g, K.shader(AURV, AURF, { uAc: K.uv([0, 1, 2, 3, 4].map(() => new T.Vector4(0, 0, 0.5, 0.4))), uRedK: K.uv(0.16), uAk: K.uv(1) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; return m; };
  const AUC = [[Q.BUILT + 1.75, 1.3, 0.5, 0.9], [TD, 1.0, 0.5, 0.35], [TN, 1.15, 0.5, 0.35], [TA, 1.5, 0.5, 0.3], [Q.ROAR, 1.9, 0.5, 0.22]], ECHO = Q.ROAR + 1.28;   /* ropene hans; og jorda svarer 1,28 s etter brølet: kraften hans når den (ikke lyset tilbake, som ville brukt 2,56 s; avgjort av koordinatoren 14.12) */

  /* ---------- Himmelen i 2D bak 3D-bildet: stjernene og galaksen er retninger i det uendelige, tegnet gjennom kameraet (ingen parallakse, ingen blinking) ---------- */
  const GD1 = dirOf(-0.9, 0.02), GD2 = dirOf(0.7, 0.44), GP = nrm(cross(GD1, GD2)), GC = nrm([GD1[0] + GD2[0], GD1[1] + GD2[1], GD1[2] + GD2[2]]), GT = cross(GP, GC);
  const gdir = (a, off) => nrm([GC[0] * cos(a) + GT[0] * sin(a) + GP[0] * off, GC[1] * cos(a) + GT[1] * sin(a) + GP[1] * off, GC[2] * cos(a) + GT[2] * sin(a) + GP[2] * off]);
  /* Galaksebåndet (Jazz: «galaksen i bakgrunnen»; fiolett og turkis som i OR/AS): lavt i lysstyrke, og støvstripene tegner det (aldri en jevn neontåke) */
  const GAL = Array.from({ length: 140 }, (_, i) => { const a = (rnd(i, 3) - 0.5) * 3.0 * (0.3 + 0.7 * rnd(i, 4)), w = 1 - 0.5 * abs(a) / 1.5; return { d: gdir(a, (rnd(i, 5) - 0.5) * 0.26 * w), r: (0.05 + 0.1 * rnd(i, 6)) * w, c: rnd(i, 7) < 0.5 ? '#5a34a0' : rnd(i, 7) < 0.8 ? '#1a7a88' : '#8c4078', a: (0.15 + 0.15 * rnd(i, 8)) * w }; });
  const LANE = Array.from({ length: 26 }, (_, i) => { const a = (i / 25 - 0.5) * 2.5 + (rnd(i, 13) - 0.5) * 0.08; return { d: gdir(a, 0.035 * sin(i * 1.1) + (rnd(i, 14) - 0.5) * 0.04), r: 0.022 + 0.035 * rnd(i, 15), a: 0.3 + 0.3 * rnd(i, 16) }; });
  /* Stjernene: lysstyrken etter potensloven (mange svake, få sterke), tettere langs galaksen, svake farger (aldri rosa eller grønne) */
  const STAR = (() => { const L = [], cols = ['#ffffff', '#ffffff', '#f8f7ff', '#cad7ff', '#fff4ea', '#ffd2a1']; let i = 0; while (L.length < 620 && i < 6000) { i++; const z = 1 - 2 * rnd(i, 21), a = rnd(i, 22) * TAU, s = Math.sqrt(max(0, 1 - z * z)), d = [s * cos(a), z, s * sin(a)];
      const band = abs(d[0] * GP[0] + d[1] * GP[1] + d[2] * GP[2]); if (rnd(i, 23) > 0.3 + 0.7 * Math.exp(-band * band / 0.06)) continue; L.push({ d, F: Math.pow(max(0.02, rnd(i, 24)), -1 / 1.2), c: cols[floor(rnd(i, 25) * cols.length)], s: i }); } return L; })();
  const sky = (S, t) => { const g = C.g, cp = K.camPos(), ppr = 192 / Math.tan((S.fov || 40) * RAD / 2), sk = S.starK == null ? 1 : S.starK;
    g.fillStyle = '#040407'; g.fillRect(0, 0, 512, 384);
    const ra = S.skyRot || 0, cr = cos(ra), sr = sin(ra);   /* i bane er himmelen dreid, så galaksebåndet ligger bak månen og steinen */
    const P = d => K.proj(cp.x + (d[0] * cr + d[2] * sr) * 2000, cp.y + d[1] * 2000, cp.z + (d[2] * cr - d[0] * sr) * 2000);   /* innenfor kameraets fjerne grense (K.far 4500) */
    for (const b of GAL) { const p = P(b.d); if (p.z >= 1) continue; const r = b.r * ppr; if (p.x < -r || p.x > 512 + r || p.y < -r || p.y > 384 + r) continue; C.blob(p.x, p.y, r, b.c, b.a * (0.6 + 0.4 * sk), 1); }
    for (const b of LANE) { const p = P(b.d); if (p.z >= 1) continue; const r = b.r * ppr; if (p.x < -r || p.x > 512 + r || p.y < -r || p.y > 384 + r) continue; C.blob(p.x, p.y, r, '#040407', b.a, 0); }
    /* stjernene følger eksponeringen (sk): bak solbelyste flater bare de klareste */
    const thr = mix(6, 1.6, sk);
    for (const q of STAR) { if (q.F < thr) continue; const p = P(q.d); if (p.z >= 1 || p.x < -2 || p.x > 514 || p.y < -2 || p.y > 386) continue; const a = min(1, 0.34 * Math.pow(q.F, 0.6) * (0.5 + 0.5 * sk));
      g.globalAlpha = a; g.fillStyle = q.c; if (q.F > 7) { g.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4); g.globalAlpha = a * 0.4; g.fillRect(p.x - 3, p.y - 0.6, 6, 1.2); g.fillRect(p.x - 0.6, p.y - 3, 1.2, 6); } else g.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); }
    g.globalAlpha = 1; return null; };

  /* ---------- Stedet: bakken, himmelens kuler (jorda, nordlyset), trekanten, steinene, støvet. Brukes av filmen og arenaen. ---------- */
  const ROCKS = Array.from({ length: 44 }, (_, i) => { const a = rnd(i, 71) * TAU, r = i < 30 ? 1.6 + 12 * Math.sqrt(rnd(i, 72)) : CR + (rnd(i, 72) - 0.4) * 5; let x = cos(a) * r + (i < 30 ? HOME[0] * 0.6 : 0), z = sin(a) * r + (i < 30 ? 2.5 : 0);
    if (i < 30 && x < -1.5) x = -1.5 + (-1.5 - x) * 0.7; if (i < 30 && z > 6.2) z = 6.2 - (z - 6.2) * 0.9; if (i < 30 && Math.hypot(x - HOME[0], z - HOME[2]) < 1.5) x += 2.2; if (i < 30 && z > -2 && abs(x - 0.4) < 2) x = 0.4 + (x < 0.4 ? -1 : 1) * (2 + abs(x - 0.4) * 0.5);   /* aldri mellom kameraet og ham, og ingenting rett under ham */ const s = 0.1 * Math.pow(max(0.03, rnd(i, 73)), -0.42) * (i < 30 ? 1 : 1.8);
    return { p: [x, gh(x, z) + min(0.55, s) * 0.25, z], s: min(0.55, s) * (i < 30 ? 1 : 1.6), r: [rnd(i, 74) * 6, rnd(i, 75) * 6, rnd(i, 76) * 6], sp: [rnd(i, 77) - 0.5, rnd(i, 78) - 0.5, rnd(i, 79) - 0.5], near: i < 30 }; });
  const place = (T, S) => {
    /* bakken: tett i midten, strukket ut til horisonten */
    const NG = 240, geo = new T.PlaneGeometry(2, 2, NG, NG).rotateX(-PI / 2), pa = geo.attributes.position, st = u => { const a = abs(u); return Math.sign(u) * (110 * a + 2300 * a * a * a * a); };
    for (let i = 0; i < pa.count; i++) { const x = st(pa.getX(i)), z = st(pa.getZ(i)); pa.setXYZ(i, x, gh(x, z), z); } geo.computeVertexNormals();
    S.sh = K.rt(512, 512); S.lcam = new T.OrthographicCamera(-9, 9, 9, -9, 0.5, 90);
    const V4 = (a, b, c, d) => new T.Vector4(a, b, c, d);
    S.GU = { uSun: K.uv(new T.Vector3(...SUN)), uSunC: K.uv(new T.Vector3(1.08, 1.04, 0.98)), uFill: K.uv(new T.Vector3(0.05, 0.056, 0.075)), tSh: K.uv(S.sh.texture), uSM: K.uv(new T.Matrix4()), uShOn: K.uv(1), uRay: K.uv(1),
      uL1: K.uv(V4(0, -99, 0, 1)), uL1c: K.uv(V4(1, 0.12, 0.06, 0)), uL2: K.uv(V4(0, -99, 0, 1)), uL2c: K.uv(V4(0.72, 0.4, 1, 0)), uRg: K.uv(V4(0, 0, 0, 0)), uRs: K.uv(V4(0, 0, 0, 0)), uAlb: K.uv(1), uFurK: K.uv(0), uFurH: K.uv(0), uFur: K.uv([0, 1, 2, 3, 4].map(i => { const Pp = DLT().P; return V4(Pp[i][0], Pp[i][1], Pp[i + 1][0], Pp[i + 1][1]); })) };
    S.ground = new T.Mesh(geo, K.shader(VSD, GRF, S.GU)); S.ground.frustumCulled = false; S.scene.add(S.ground);
    /* himmelen: jorda med randen og nordlyset, på en kule som følger kameraet (ingen parallakse); i bane flyttes den dit bildet trenger den */
    S.sky = new T.Group(); S.scene.add(S.sky);
    const sg = new T.SphereGeometry(1, 72, 44), pole = nrm([0.12 + 0.3 * -SUN[0], 0.86, 0.42]), pu = nrm(cross(pole, [0, 0, 1])), pv = cross(pole, pu);
    S.EU = { uSunE: K.uv(new T.Vector3(...SUN)), uCity: K.uv(1), uExpE: K.uv(1), uPole: K.uv(new T.Vector3(...pole)), uPu: K.uv(new T.Vector3(...pu)), uPv: K.uv(new T.Vector3(...pv)), uAur: K.uv(new T.Vector3(0.3, 0, 0)), uOut: K.uv(V4(0.35, 0.25, 0.9, -3)), uCall: K.uv([V4(0, 0, 1, 0), V4(0, 0, 1, 0), V4(0, 0, 1, 0), V4(0, 0, 1, 0)]) };
    S.earth = new T.Group(); const em = new T.Mesh(sg, K.shader(VSD, EAF, S.EU)); em.rotation.set(0.5, 2.3, 0.2); S.earth.add(em);
    const shell = (fs, sc, red) => { const m = new T.Mesh(sg, K.shader(VSD, fs, Object.assign({ uRed: K.uv(red) }, S.EU), K.blend.add())); m.scale.setScalar(sc); m.renderOrder = 3; S.earth.add(m); return m; };
    shell(EHF, 1.025, 0); shell(AUF, 1.03, 0); shell(AUF, 1.062, 1); S.earth.traverse(q => { q.frustumCulled = false; }); S.sky.add(S.earth);
    /* trekanten */
    S.triM = K.shader(VSD, TRF, { uId: K.uv(203), uHot: K.uv(0), uLitK: K.uv(1), uHotC: K.uv(K.u3('#ff2a12')) }, { side: T.DoubleSide }); S.triM2 = K.shader(VSD, TRF2, S.triM.uniforms, { side: T.DoubleSide }); S.triM.uniforms.uPul = K.uv(new T.Vector3(9, 0, 0)); S.triM3 = K.shader(VSD, TRF3, S.triM.uniforms, { side: T.DoubleSide }); S.tri = new T.Mesh(tablet(T), S.triM); S.tri.layers.set(1); S.tri.frustumCulled = false; S.tri.rotation.order = 'YXZ'; S.scene.add(S.tri);
    /* steinene (figurens piksler: de kaster skygge og løftes av kraften) */
    S.rocks = K.shards(ROCKS.length, i => ({ p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], s: rnd(i, 3), z: 1 }), { c: '#8f8b86', grey: 0.9, sy: 0.72, id: 202, seed: 4 }); S.scene.add(S.rocks); S.rockC = S.rocks.material.uniforms.uC.value.clone(); S.dm = new T.Object3D();
    return S; };
  /* Kampvinkelen (del 5, Opus 8.12): månens egen albedo på bakken og steinene (rundt 0,4 av det filmen ellers har), og jordas kant sterkere på ham. Standard (Jazz 8.12: «Ønsker den mørke versjonen heller.»); nøkkelen kamplys gir den lyse. */
  const MORK = () => !ord('kamplys') && !ord('gammel');
  const KAMPA = 0.42, kampLys = (S, on) => { S.GU.uAlb.value = on ? KAMPA : 1; S.rocks.material.uniforms.uC.value.copy(S.rockC).multiplyScalar(on ? KAMPA : 1); };
  const setRocks = (S, fn) => { const d = S.dm; ROCKS.forEach((q, i) => { const o = fn ? fn(q, i) : null, p = o ? o.p : q.p, a = o ? o.a : 0; d.position.set(p[0], p[1], p[2]); d.rotation.set(q.r[0] + q.sp[0] * a, q.r[1] + q.sp[1] * a, q.r[2] + q.sp[2] * a); d.scale.setScalar(q.s); d.updateMatrix(); S.rocks.setMatrixAt(i, d.matrix); }); S.rocks.instanceMatrix.needsUpdate = true; };
  /* Skyggene: omrisset av alt i figurens piksler sett fra sola (K.snap, som Darkrais skygge i dørlyset). Kalles fra kameraet, når benene er satt. */
  const shadow = (S, fo, hw) => { const L = S.lcam; hw = hw || 9; if (L.right !== hw) { L.left = -hw; L.right = hw; L.top = hw; L.bottom = -hw; L.updateProjectionMatrix(); } L.position.set(fo[0] + SUN[0] * 45, fo[1] + SUN[1] * 45, fo[2] + SUN[2] * 45); L.up.set(0, 1, 0); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true); K.draw(S.sh, S.scene, L, [1, 3]);
    S.GU.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };
  /* Nordlyset og jorda for tiden t */
  const earthAt = (S, t, o) => { const E = S.EU, on = []; for (const c of NY() && t < Q.RISE ? (M4() ? CALLS4 : CALLSN) : CALLSG) if (t >= c[0]) on.push(c);   /* fra Q.RISE er jorda som i runde 1, bilde for bilde */ const last = on.slice(-4), pw = o && o.pw != null ? o.pw : pwr(t);
    for (let i = 0; i < 4; i++) { const c = last[i]; if (c) E.uCall.value[i].set(c[0], c[1], c[2], c[3] * pw); else E.uCall.value[i].set(0, 0, 1, 0); }
    let red = 0; for (const c of on) red += 0.07 * c[3] * (1 - Math.exp(-(t - c[0]) / 1.5)); E.uAur.value.set(0.32 * pw, min(1.1, red) * pw, t); E.uCity.value = pw; };

  /* ---------- Bildene i bane: jorda, månen og steinen i sine egne mål (enhetene her er ikke meter) ---------- */
  const EC1 = [-155, -150, -330], ER1 = 230, MC1 = [150, 60, -900], MR1 = 26, P0 = [318, 112, -850], PK = [226, 150, -850];   /* innenfor det en smal skjerm viser (x 64–448) */
  const MC2 = [60, -140, -420], MR2 = 200, NS = nrm([0.1, 0.93, 0.36]), SITE = [MC2[0] + MR2 * NS[0], MC2[1] + MR2 * NS[1], MC2[2] + MR2 * NS[2]], EC2 = [-40, 285, -1500], ER2 = 150, DIN = nrm([0.5, 0.75, 0.1]);   /* nedslaget ved randen, så utkastet står i profil mot det svarte */
  /* Steinen: glir jevnt, bremser og dreier (4,0), og akselererer så mot månen: i vakuum dreier en kropp først og akselererer etterpå (rommet_stjerner.md 43) */
  const rockAt = t => { if (t >= Q.CUT2) { const d = 120 * max(0, Q.IMPACT - t); return [SITE[0] + DIN[0] * d, SITE[1] + DIN[1] * d, SITE[2] + DIN[2] * d]; }
    const u = t / Q.KURS, s = t < Q.KURS ? u - 0.12 * u * u * u * u : 0.88, v = Math.pow(c01((t - Q.KURS - 0.22) / 3.4), 1.7), T1 = [MC1[0] + 8, MC1[1] + 10, MC1[2] + MR1];
    const a = [mix(P0[0], PK[0], s / 0.88), mix(P0[1], PK[1], s / 0.88), mix(P0[2], PK[2], s / 0.88)]; return t < Q.KURS ? a : [mix(PK[0], T1[0], v), mix(PK[1], T1[1], v), mix(PK[2], T1[2], v)]; };

  /* ---------- Filmen ---------- */
  const camS = (S, c, fo, hw) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.sky.updateMatrixWorld(true); if (fo) shadow(S, fo, hw);
    /* nordlyset hans står i en bue BAK ham, sett fra kameraet */
    const A = S.aur; if (A && A.visible) { const cp = K.camPos(), dx = A.position.x - cp.x, dz = A.position.z - cp.z; A.rotation.y = Math.atan2(-dz, dx); A.updateMatrixWorld(true); } };
  const camO = (S, c) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; };
  const live = (src, t0, seed, rig, o) => X.camLiv(src, Object.assign({ t0, rig: rig || 'kran', seed }, o || {}));
  const C1 = live(t => [0.7 * t, 0.2 * t, 0, 0.7 * t + 6 + 0.25 * t, 0.2 * t - 2, -100, 40], 0, 3, 'stativ');
  const C2 = live(t => { const u = t - Q.CUT2; return [2.2 * u, 1.2 * u, -3.5 * u, 46 + 1.5 * u, -8, -300, 40]; }, Q.CUT2, 5, 'stativ');
  const C3 = live(t => { const u = sm5(seg(t, Q.CRATER, Q.HOP + 0.4)); return [mix(-10, -7.5, u), mix(13.5, 11.5, u), mix(29, 25.5, u), 0, mix(5.6, 5.0, u), -5, 54]; }, Q.CRATER, 7, 'kran');
  const TFXG = X.follow(tt => triPosG(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFXN = X.follow(tt => tt >= Q.RISE ? HOPP[5][0] : triXZ(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFX4 = X.follow(tt => tt >= Q.RISE ? HOPP[5][0] : triXZ4(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFX = t => !NY() ? TFXG(t) : M4() ? TFX4(t) : TFXN(t);
  const C4 = live(t => { const u = seg(t, Q.HOP, Q.LOW); return [mix(-1.6, -0.4, u), mix(2.75, 2.5, u), mix(13.4, 12.4, u), TFX(t) * 0.22, 3.25, -2.5, 38]; }, Q.HOP, 9, 'kran');
  const C5 = live(t => { const u = sm5(seg(t, Q.LOW, Q.NAER)), p = triPos(t); return [0.5, mix(1.45, 1.7, u), mix(12.6, 12, u), 0.3 * p[0], mix(2.5, 0.8 * p[1] + 1.05, sm5(seg(t, Q.RISE, Q.CLOSE))), 0, mix(28, 31, sm5(seg(t, Q.RISE + 2, Q.CLOSE)))]; }, Q.LOW, 11, 'kran');
  const C6 = live(t => { const u = seg(t, Q.NAER, Q.BURST); return [mix(0.9, 0.4, u), FP[1] - 0.25, FP[2] + mix(6.6, 5.7, eo(u)), FP[0], FP[1] + 0.05, FP[2], 42]; }, Q.NAER, 13, 'kran');
  const C7 = live(t => { const u = sm5(seg(t, Q.BURST + 0.6, Q.BUILT - 0.15)), k = 0.05 * hit(t, Q.BURST, 0.5); return [mix(-2.6, -1.5, u), mix(2.0, 2.95, u), FP[2] + mix(10.5, 5.0, u) + k * 4, FP[0] - 0.1 * u, FP[1] + mix(0.1, 0.26, u), FP[2], mix(46, 41, u)]; }, Q.BURST, 15, 'kran');
  const C7O = live(t => { const u = sm5(seg(t, Q.BURST + 0.6, Q.BUILT)), k = 0.05 * hit(t, Q.BURST, 0.5); return [mix(-2.6, -1.6, u), mix(2.0, 2.3, u), FP[2] + mix(10.5, 7.4, u) + k * 4, FP[0], FP[1] + 0.1, FP[2], 46]; }, Q.BURST, 15, 'kran');   /* forrige utgaves kamera i bygget (standard) */
  /* bygget i standard (forrige utgave): ett bilde på avstand fra bristen til første bilde, og mørkere rett før slaget */
  const shot7 = (S, t) => { camS(S, C7O(t), S.focus); S.starK = 0.5; S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.BURST, 0.9, 2.3, 'e', FP) + X.rk(S, 0.35 * sm5(seg(t, Q.BURST + 1.2, Q.BUILT - 0.9)) * (1 - seg(t, Q.BUILT - 0.7, Q.BUILT - 0.3)), 2.2);
    S.post.fl = 0.8 * hit(t, Q.BURST, 0.09); S.post.flc = '#fff0f4'; S.post.fade = 0.72 * sm5(seg(t, Q.BUILT - 0.6, Q.BUILT - 0.12)); };
  /* v2 (nøkkelen gvev): tett på krystallen mens kroppen blir til (fra ett taktslag etter smellet): cellene klikker på plass foran linsa */
  const TB2 = Q.BURST + 1.49, C7B = live(t => { const e = io(seg(t, TB2, Q.BUILT)); return [mix(-1.2, -0.62, e), FP[1] + mix(0.52, 0.44, e), FP[2] + mix(3.7, 2.85, e), FP[0] + 0.02, FP[1] + 0.33, FP[2] + 0.1, mix(40, 36, e)]; }, TB2, 16, 'kran');
  const C8 = live(t => { const u = sm5(seg(t, Q.BUILT, TD - 0.4)); return [mix(1.75, 1.3, u), mix(1.2, 1.6, u), FP[2] + mix(6.4, 5.8, u), FP[0], FP[1] - mix(0.3, 0.1, u), FP[2], 36]; }, Q.BUILT, 17, 'kran');
  /* v2: lavt foran ham (der vi står): han ser ned på oss, slår ned i bakken som Defense og skyter opp igjen som Normal, i ett bilde som står */
  const C9 = live(t => { const u = seg(t, TD - 0.4, ZC), r = rootAt(t), x = mix(-1.95, -1.65, u), z = FP[2] + mix(5.7, 5.3, u); return [x, gh(x, z) + 0.42, z, 0.12, mix(1.9, 1.8, u) + 0.1 * (r[1] - DGY), FP[2], 44]; }, TD - 0.4, 19, 'kran');
  /* v2: krana over krateret (som bilde 3, der trekanten lå alene): Speed tegner trekanten rundt kampplassen */
  const C9B = live(t => { const u = seg(t, ZC, TA); return [mix(-9.6, -8.7, u), mix(12.6, 12.0, u), 27.5 - 1.3 * u, 1.0, 0.8, 2.5, 50]; }, ZC, 23, 'kran');
  /* Kampens vinkel (den samme i filmens siste bilde og i arenaen): han står oppe til høyre med føttene i (377, 198), bakken er et gulv bak ham, og jorda stiger over
     kraterkanten bak og over ham. Siktet regnes som X.arena gjør det (home skal treffe plassen i bildet), og jorda flyttes dit på himmelen mellom klippene. */
  const projPt = (cp, tg, fv, p) => { const f = nrm([tg[0] - cp[0], tg[1] - cp[1], tg[2] - cp[2]]), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), d = [p[0] - cp[0], p[1] - cp[1], p[2] - cp[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2], th = Math.tan(fv * RAD / 2);
    return [256 + (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z / (th * 4 / 3) * 256, 192 - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z / th * 192]; };
  const rayDir = (cp, tg, fv, px, py) => { const f = nrm([tg[0] - cp[0], tg[1] - cp[1], tg[2] - cp[2]]), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), th = Math.tan(fv * RAD / 2), a = (px - 256) / 256 * th * 4 / 3, b = (192 - py) / 192 * th; return nrm([f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b]); };
  const CB = [-1.9, 1.35, 10.2], CBF = 50, AFOE = [377, 198], CBT = (() => { const tg = [-0.3, 1.0, 4.2]; for (let i = 0; i < 20; i++) { const q = projPt(CB, tg, CBF, [HOME[0], 0, HOME[2]]); tg[0] -= (AFOE[0] - q[0]) * 0.02; tg[1] += (AFOE[1] - q[1]) * 0.02; } return tg; })(), EDA = rayDir(CB, CBT, CBF, 232, 60);
  /* v2: kampens vinkel, men nærmere og lavere når han lander. I brølet trekker kameraet seg bakover og gir plass (kraften skyver oss ut), og står i kampens bilde når
     navnet kommer. Siktet regnes for hver avstand, så han står på samme plass i bildet hele veien. */
  const aimAt = (cp, fv, fx, fy) => { const tg = CBT.slice(); for (let i = 0; i < 80; i++) { const q = projPt(cp, tg, fv, [HOME[0], 0, HOME[2]]); tg[0] -= (fx - q[0]) * 0.006; tg[1] += (fy - q[1]) * 0.006; } return cp.concat(tg, [fv]); };
  const C10A0 = aimAt([CB[0], gh(CB[0], CB[2]) + 0.4, CB[2]], 34, 322, 318), C10A = live(t => C10A0, TA, 21, 'stativ');   /* fra kampens plass, lavt på bakken, med lang linse: kameraet STÅR mens brølet virker */
  const C10B0 = CB.concat(CBT, [CBF]), C10 = live(t => C10B0, Q.NAME, 22, 'kran');   /* kampens bilde (det samme som arenaen) når navnet kommer */

  const SKIN = { bg: '#0b0714', top: '#ff8a5a', bot: '#3a1a4a', cap: '#8ff0e6', grad: ['#fff4ee', '#ff9a6a', '#c8402a'], lv: '#ffe0d0', ink: [14, 8, 20] };
  G3D.def('c3:386', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: -SONG, mus: { bed: 'sfx/natur/deoxys_intro.mp3', seq: [] },   /* sengen (OR/AS-klippets lyd) følger filmens klokke; seq: [] = hoppes filmen over før låta er kommet, starter kampen låta selv */
    fig: 2, models: ['deoxys', 'deoxys_defense', 'deoxys_attack', 'deoxys_speed'], edge: null, env: { rim: '#86b4ff', glow: '#000000', fog: '#000000', glowH: 1, ink: '#0c0814' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S);
      S.F = { n: mkFig(T, S, 'deoxys', 'n', { hide: /Hands/ }), d: mkFig(T, S, 'deoxys_defense', 'd'), a: mkFig(T, S, 'deoxys_attack', 'a'), s: mkFig(T, S, 'deoxys_speed', 's') }; S.v3 = new T.Vector3();
      /* i bane */
      const sg = new T.SphereGeometry(1, 64, 40); S.MU = { uSunE: K.uv(new T.Vector3(...SUNO)), uSite: K.uv(new T.Vector3(...NS)), uScar: K.uv(0), uExpE: K.uv(1), uRel: K.uv(0) };
      S.moon = new T.Mesh(sg, K.shader(VSD, MOF, S.MU)); S.moon.frustumCulled = false; S.scene.add(S.moon);
      S.met = K.boulder(1, 5, { j: 0.28, d: 1, mat: K.shader(VSD, RKF, { uSunE: K.uv(new T.Vector3(...SUNO)) }) }); S.met.frustumCulled = false; S.scene.add(S.met);
      /* utkastet: et forheng som en omvendt kjegle på 45°, lyst på solsiden, i rene kast (ingen sky blir hengende) */
      S.ej = K.pts(1700, i => { const a = rnd(i, 1) * TAU, el = (45 + (rnd(i, 2) - 0.5) * 7) * RAD, v = 10 + 42 * Math.pow(rnd(i, 3), 1.4); return { p: [cos(a) * 1.5, 0, sin(a) * 1.5], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0.02 * rnd(i, 4), l: 9, z: 0.4 + 0.7 * rnd(i, 5) }; },
        { t0: Q.IMPACT, g: 9, px: 470, c: ['#fff6e6', '#f2ece0', '#d8d2c6'], fade: 0.9, a: 0.95, sz0: 1, sz1: 0.8, floor: -1 });
      /* v2-stor-a (Fable 15.12; Jazz: «Fiks også eksplosjoner mye tøffere og voldsommere»): nedslaget i månen. Før: to gråhvite blink over hele bildet og en liten vifte av prikker.
         I vakuum blir ingen sky hengende (rommet_stjerner.md 28–29, 40): et hardt lys i treffet, et forheng av utkast som en omvendt kjegle som bare vokser, glødende smelte som strekes ut
         over den, steinblokker som slynges ut i rommet, en ring av støv som løper over hele månen, og sprekker som gløder og kjøles rundt krateret. */
      if (X.fx && !/gnedslag/.test(String((G3D.alt && G3D.alt[386]) || ''))) { const F = S.fx = X.fx.kit(T, S), Y = new T.Vector3(0, 1, 0), qS = new T.Quaternion().setFromUnitVectors(Y, new T.Vector3(...NS)), v3 = new T.Vector3(), rot = q => { v3.set(q[0], q[1], q[2]).applyQuaternion(qS); return [v3.x, v3.y, v3.z]; };
        const kj = (el0, el1, v0, v1, pw) => (i, r) => { const a = r() * TAU, el = mix(el0, el1, r()) * RAD, v = v0 + (v1 - v0) * Math.pow(r(), pw); return { p: rot([cos(a) * 3 * r(), 0.5, sin(a) * 3 * r()]), v: rot([cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v]), b: 0.05 * r() }; };
        S.nf = [F.korn(null, { n: 1500, seed: 3, slag: 'skaar', t0: Q.IMPACT, kilde: { p: SITE }, liv: [2.5, 6], str: [0.35, 2.1], pot: 2.1, g: 9, strekk: 0.1, spinn: 5, px: 1.2, farger: ['#fffaf0', '#d8d0c2', '#a59c8e', '#2a2724'], lys: 1.3, init: kj(38, 56, 12, 120, 1.5) }),
          F.korn('gnister', { n: 420, seed: 5, t0: Q.IMPACT, kilde: { p: SITE }, liv: [0.7, 2.4], str: [0.3, 1.1], g: 9, drag: 0, gulv: null, strekk: 0.13, px: 1.4, farger: ['#fffdf4', '#ffd07a', '#ff7a2a', '#3a0d04'], glo: 2, init: kj(50, 84, 40, 200, 1.3) }),
          F.korn(null, { n: 46, seed: 7, slag: 'skaar', t0: Q.IMPACT, kilde: { p: SITE }, liv: [4, 8], str: [2.2, 7], pot: 1.7, g: 7, strekk: 0.03, spinn: 2.4, farger: ['#e8dfd0', '#6d665c', '#47423b', '#0d0c0b'], lys: 1.5, init: kj(40, 78, 18, 74, 1.2) })];
        S.nm = new T.Mesh(new T.SphereGeometry(1, 96, 64), K.shader(VSD, `varying vec3 vN, vW, vO; uniform vec3 uNS, uSunE; uniform vec4 uQ;
${CO}
void main(){ vec3 n = normalize(vO); float an = acos(clamp(dot(n, uNS), -1., 1.)), su = .12 + .88 * clamp(dot(n, normalize(uSunE)) * 1.6 + .2, 0., 1.); vec3 e1 = normalize(cross(uNS, vec3(.2, .3, 1.))), e2 = cross(uNS, e1); float az = atan(dot(n, e2), dot(n, e1));
  float lob = 1. + .02 * sin(az * 5. + 1.) + .015 * sin(az * 11.) + .05 * (fbm(vec2(sin(az) * 4., cos(az) * 4.)) - .5), r = uQ.x * lob, ring = exp(-pow((an - r) / (.012 + .05 * uQ.x), 2.)) * (.45 + .9 * fbm(vec2(az * 22., an * 30.))), inne = smoothstep(r, r * .35, an) * .28 * fbm(vec2(az * 16., an * 24.));
  float ck = pow(1. - abs(fract(az * 1.75 + .55 * fbm(vec2(an * 22., az * 2.))) - .5) * 2., 26.) * smoothstep(uQ.z, uQ.z * .25, an) * smoothstep(.008, .03, an), ck2 = pow(1. - abs(fract(az * 4.3 + .8 * fbm(vec2(an * 40. + 3., az * 3.))) - .5) * 2., 22.) * smoothstep(uQ.z * .6, uQ.z * .2, an) * smoothstep(.008, .03, an);
  vec3 c = vec3(1., .95, .86) * (ring + inne) * su * uQ.y + mix(vec3(.9, .16, .02), vec3(1., .74, .32), clamp(uQ.w, 0., 1.)) * (ck + .7 * ck2 + exp(-an * an / .0012) * 1.4) * uQ.w * 1.5; gl_FragColor = vec4(c, 0.); }`, { uNS: K.uv(new T.Vector3(...NS)), uSunE: S.MU.uSunE, uQ: K.uv(new T.Vector4(0, 0, 0, 0)) }, K.blend.add())); S.nm.frustumCulled = false; S.nm.renderOrder = 5; S.scene.add(S.nm); S.ej.userData.av = 1; }
      S.ej.position.set(...SITE); S.ej.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...NS)); S.scene.add(S.ej);
      /* støvet i krateret: det som ble kastet opp, daler sakte i månens tyngde */
      S.dust = K.pts(520, i => { const a = rnd(i, 11) * TAU, r = 17 * Math.sqrt(rnd(i, 12)), vo = 0.4 + 1.6 * rnd(i, 13); return { p: [cos(a) * r, prof(r) + 0.1, sin(a) * r], v: [cos(a) * vo, 2.2 + 2.4 * rnd(i, 14), sin(a) * vo], b: 0, l: 7, z: 0.5 + rnd(i, 15) }; },
        { t0: Q.IMPACT, g: 1.62, px: 30, c: ['#e6e2da', '#cfc9bf', '#b0aaa0'], fade: 0.85, a: 0.7, floor: -0.1 }); S.scene.add(S.dust);
      S.puff = HOPT.map((h, k) => { const p = HOPP[k + 1], y = gh(p[0], p[1]), m = K.pts(80, i => { const a = rnd(i, 21 + k) * TAU, v = 0.7 + 1.9 * rnd(i, 22 + k), el = (25 + 40 * rnd(i, 23)) * RAD; return { p: [p[0] + cos(a) * 0.5, y + 0.05, p[1] + sin(a) * 0.5], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0, l: 3.2, z: 0.5 + rnd(i, 24) }; },
        { t0: h[1], g: 1.62, px: 40, c: ['#f4f0e8', '#d6d0c6', '#b0aaa0'], fade: 0.8, a: 0.85, floor: y - 0.05 }); S.scene.add(m); return m; });
      /* kallene (runde 2): støvet i slaget er en lav, rask ring ut fra foten (de fleste kornene i samme fart, så den leses som en ring), kornene rundt foten hopper
         mens tonen holdes, og kvitteret river en søyle med opp. Alt i rene kast i månens tyngde: det henger lenge etter at trekanten har stoppet. */
      S.kall = KL.map((k, n) => { const p = SP[n], y = gh(p[0], p[1]), hold = k.ch - k.on, big = n < 4, NR = !n ? 50 : big ? 130 : 48, NT = big ? 18 : 10, NC = !n ? 100 : big ? 56 : 14, cy = cos(YR[n]), sy = sin(YR[n]);
        const W = (lx, lz) => [lx * cy + lz * sy, -lx * sy + lz * cy];   /* fra flatens egne akser (langs, ut av) til verden */
        const m = K.pts(NR + NT + NC, i => { const a = rnd(i, 21 + n) * TAU, r1 = rnd(i, 22 + n), r2 = rnd(i, 23 + n), r3 = rnd(i, 24 + n);
          if (i < NR) { const v = (big ? 3.4 : 2.5) * (n ? 1 : 0.5) * (r1 < 0.7 ? 0.9 + 0.2 * r2 : 0.3 + 0.5 * r2), el = (7 + 12 * r3) * RAD, o = W(cos(a) * 1.3, sin(a) * 0.45), d = W(cos(a) * 0.5, sin(a) * 1.15), dl = Math.hypot(d[0], d[1]);
            return { p: [p[0] + o[0], y + 0.04, p[1] + o[1]], v: [d[0] / dl * cos(el) * v, sin(el) * v, d[1] / dl * cos(el) * v], b: 0.012 * r2, l: 1.5, z: 0.5 + r1 }; }
          if (i < NR + NT) { const o = W((r1 * 2 - 1) * 1.2, (r2 < 0.5 ? -1 : 1) * 0.32), v = 0.4 + 0.7 * r3; return { p: [p[0] + o[0], y + 0.04, p[1] + o[1]], v: [cos(a) * 0.3 * v, v, sin(a) * 0.3 * v], b: 0.02 + (hold - 0.02) * r2, l: 1.6, z: 0.4 + 0.5 * r1 }; }
          const v = (big ? 0.7 : 0.5) + (!n ? 3.2 : big ? 2.6 : 1.5) * r1 * r1, el = (40 + 46 * Math.sqrt(r2)) * RAD, o = W((r3 * 2 - 1) * 1.2, (rnd(i, 25 + n) - 0.5) * 0.8);   /* de fleste lavt og sakte, noen få høyt: en vifte, ikke en vegg */
          return { p: [p[0] + o[0], y + 0.04, p[1] + o[1]], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: hold + 0.03 * r3, l: 1.2 + 2.2 * r1, z: 0.5 + rnd(i, 26 + n) }; },
          { t0: k.on, g: 1.62, px: 40, c: ['#f4f0e8', '#d6d0c6', '#b0aaa0'], fade: 0.7, a: big ? 0.7 : 0.5, sz0: big ? 1.2 : 1, sz1: 0.8, floor: y - 0.05 }); m.visible = false; S.scene.add(m); return m; });
      S.kall4 = K4.map((k, n) => { const p = SP[n], q = SP[n + 1], y = gh(p[0], p[1]), y2 = gh(q[0], q[1]), fl = k.ld - k.f0, big = n < 4, NR = big ? 130 : 48, NT = big ? 16 : 8, NC = !n ? 110 : big ? 50 : 16, cy = cos(YR4[n + 1]), sy = sin(YR4[n + 1]), dx = q[0] - p[0], dz = q[1] - p[1], dl = Math.hypot(dx, dz) || 1;
        const W = (lx, lz) => [lx * cy + lz * sy, -lx * sy + lz * cy];
        const m = K.pts(NR + NT + NC, i => { const a = rnd(i, 21 + n) * TAU, r1 = rnd(i, 22 + n), r2 = rnd(i, 23 + n), r3 = rnd(i, 24 + n);
          if (i < NR) { const v = (big ? 3.4 : 2.5) * (r1 < 0.7 ? 0.9 + 0.2 * r2 : 0.3 + 0.5 * r2), el = (7 + 12 * r3) * RAD, o = W(cos(a) * 1.3, sin(a) * 0.45), d = W(cos(a) * 0.5, sin(a) * 1.15), dn = Math.hypot(d[0], d[1]);
            return { p: [q[0] + o[0], y2 + 0.04, q[1] + o[1]], v: [d[0] / dn * cos(el) * v, sin(el) * v, d[1] / dn * cos(el) * v], b: fl + 0.012 * r2, l: 1.5, z: 0.5 + r1 }; }
          if (i < NR + NT) { const o = W((r1 * 2 - 1) * 1.2, (r2 < 0.5 ? -1 : 1) * 0.32), v = 0.4 + 0.7 * r3; return { p: [q[0] + o[0], y2 + 0.04, q[1] + o[1]], v: [cos(a) * 0.3 * v, v, sin(a) * 0.3 * v], b: fl + 0.03 + 0.15 * r2, l: 1.6, z: 0.4 + 0.5 * r1 }; }
          const v = (big ? 0.7 : 0.5) + (!n ? 3.2 : big ? 2.4 : 1.4) * r1 * r1, el = (35 + 45 * Math.sqrt(r2)) * RAD, bk = 0.5 * (1 - r3);
          return { p: [p[0] + cos(a) * 0.9 * r3, y + 0.04, p[1] + sin(a) * 0.5 * r3], v: [(cos(a) * (1 - bk) - dx / dl * bk * 1.6) * cos(el) * v, sin(el) * v, (sin(a) * (1 - bk) - dz / dl * bk * 1.6) * cos(el) * v], b: 0.03 + 0.03 * r3, l: 1.2 + 2.2 * r1, z: 0.5 + rnd(i, 26 + n) }; },
          { t0: k.f0, g: 1.62, px: 40, c: ['#f4f0e8', '#d6d0c6', '#b0aaa0'], fade: 0.7, a: big ? 0.7 : 0.5, sz0: big ? 1.2 : 1, sz1: 0.8, floor: min(y, y2) - 0.05 }); m.visible = false; S.scene.add(m); return m; });
      { const p = SP[10], y = gh(p[0], p[1]); S.sett = K.pts(40, i => { const a = rnd(i, 41) * TAU, v = 0.4 + 0.9 * rnd(i, 42), el = (8 + 20 * rnd(i, 43)) * RAD; return { p: [p[0] + cos(a) * 1.1, y + 0.04, p[1] + sin(a) * 0.35], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0.05 * rnd(i, 44), l: 1.4, z: 0.4 + 0.6 * rnd(i, 45) }; },
          { t0: SETTLE[1] - 0.06, g: 1.62, px: 40, c: ['#f4f0e8', '#d6d0c6', '#b0aaa0'], fade: 0.8, a: 0.7, floor: y - 0.05 }); S.sett.visible = false; S.scene.add(S.sett); }
      /* runde 3: gnistene der hvert par bryter ut av kjernen (glødende korn i rene kast: opp for de øvre armene, ut til sidene for de nedre, ned for beina) */
      S.spk = Q.TEN.map((b, k) => { const m = korn(T, 64, i => { const a = rnd(i, 111 + k) * TAU, r1 = rnd(i, 112 + k), r2 = rnd(i, 113 + k), v = 1.2 + 3.6 * r1 * r1, up = k === 2 ? -0.5 : k ? -0.2 : 0.45;
          return { p: [FP[0] + cos(a) * 0.12, FP[1] + sin(a) * 0.12, FP[2] + 0.34], v: [cos(a) * v, (sin(a) * 0.8 + up) * v, 0.6 + 2.2 * r2], b: 0.05 * r2, l: 0.45 + 0.7 * r1, z: 0.4 + 0.7 * r2 }; },
          { t0: b, g: 1.62, r: 0.013, len: 0.045, add: 1, c: ['#fff0d8', '#ff8a3a', '#d02a10'], fade: 0.45, a: 0.9 }); m.visible = false; S.scene.add(m); return m; });
      /* skallet: trekanten brister innenfra; bitene bremses, blir hengende, og suges inn igjen og blir kroppen */
      S.SH = Array.from({ length: 150 }, (_, i) => { const a = rnd(i, 31) * TAU, zz = (rnd(i, 32) - 0.5) * 1.1, s = Math.sqrt(1 - min(0.9, zz * zz)); return { d: [cos(a) * s, sin(a) * s * 0.85 + 0.1, zz], R: 2.0 + 3.4 * rnd(i, 33), b: 0.8 + 2.6 * rnd(i, 34), L: 0.8 + 0.5 * rnd(i, 35),
        z: 0.07 * Math.pow(max(0.04, rnd(i, 36)), -0.4), g: [(rnd(i, 37) - 0.5) * 0.5, (rnd(i, 38) - 0.5) * 1.2 + 0.25, (rnd(i, 39) - 0.5) * 0.3], r: [rnd(i, 40) * 6, rnd(i, 41) * 6, rnd(i, 42) * 6], sp: [3 * (rnd(i, 43) - 0.5), 3 * (rnd(i, 44) - 0.5), 3 * (rnd(i, 45) - 0.5)], sw: rnd(i, 46) < 0.5 ? 1 : -1 }; });
      S.shard = K.shards(150, i => ({ p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], s: rnd(i, 47), z: 1 }), { c: '#1c1a22', grey: 0.35, sy: 0.5, id: 204, seed: 6 }); S.scene.add(S.shard);
      /* v2: hver bit lander på kroppen der cella den blir til, klikker på plass, og er framme idet fronten når dit (BYT) */
      { const TS = S.F.n.tors, cr = CRY.deoxys; S.SH.forEach((q, i) => { const p = TS.length ? TS[floor(rnd(i, 131) * TS.length)] : [0, 3, 0], d = Math.hypot(p[0] - cr[0], p[1] - cr[1], p[2] - cr[2]) + 1.25 * io(seg(p[1], 3.22, 3.42));
          const L2 = 0.9 + 0.7 * rnd(i, 35); q.v2 = { L: L2, g: [p[0] * SC, p[1] * SC - WY + 0.06, p[2] * SC], b: max(0.7, BYT(d) - Q.BURST - L2) }; }); }
      /* krystallens lys har form: smale stråler ut fra fasettene, som dreier sakte og synes i støvet som suges inn (aldri en lyskule) */
      S.cb = K.beams(9, i => { const a = i / 9 * TAU + rnd(i, 141), el = (rnd(i, 142) - 0.5) * 1.5; return { p: [0, 0, 0], d: [cos(a) * cos(el), sin(el), sin(a) * cos(el)], l: 1.6 + 1.6 * rnd(i, 143), w: 0.025, w1: 0.16 + 0.12 * rnd(i, 144), b: 0, s: rnd(i, 145) }; }, { t0: -1e5, rise: 0.01, a: 0, core: 0.55, c: '#9a52ff' }); S.cb.visible = false; S.scene.add(S.cb);
      /* månestøvet som løftes og suges inn (sug før smell: kraften vises i verdens ting) */
      const gyF = gh(FP[0], FP[2]), WND = [0, 1.3, 0];
      S.suck = korn(T, 760, i => { const a = rnd(i, 51) * TAU, r = 1.0 + 8 * Math.sqrt(rnd(i, 52)), L = 1.3 + 1.1 * rnd(i, 53), x = FP[0] + cos(a) * r, z = FP[2] + sin(a) * r, TS = S.F.n.tors, q = TS.length ? TS[floor(rnd(i, 54) * TS.length)] : [0, 3, 0], cr = CRY.deoxys,
          d = Math.hypot(q[0] - cr[0], q[1] - cr[1], q[2] - cr[2]) + 1.25 * io(seg(q[1], 3.22, 3.42));
        return { p: [x, gh(x, z) + 0.04, z], v: [FP[0] + q[0] * SC, HOV + 0.06 + q[1] * SC, FP[2] + q[2] * SC], b: max(0, BYT(d) - L - (Q.BURST + 0.75) + (rnd(i, 55) - 0.5) * 0.5), l: L, z: 0.6 + 0.9 * rnd(i, 57) }; },
        { t0: Q.BURST + 0.75, mode: 1, lift: 0.9, r: 0.011, len: 0.05, c: ['#8a857c', '#efe9df', '#cdb0ff'], fade: 0.93, a: 0.95 }); S.scene.add(S.suck); S.gyF = gyF;
      /* Kastene. Jazz 14.12 om v2: «Litt for mye partikler som spres rundt». Standard er derfor lite og tungt støv: lave, korte puff ved føttene som faller på under
         et sekund, ingen kroner i hjørnene til Speed, og i brølet én lav bølge langs bakken. Nøkkelen gstov gir v2 slik det var (store kroner og gardiner). */
      { const gy = (x, z) => gh(x, z) + 0.03, lit = (x, z) => 1 - 0.85 * inSh([x, gh(x, z) + 0.4, z]), fp = [FP[0], gy(FP[0], FP[2]), FP[2]], hm = [HOME[0], gy0 + 0.03, HOME[2]], lf = lit(FP[0], FP[2]), lh = lit(HOME[0], HOME[2]), Pp = DLT().P;
        const mk = big => { const KS = [];
          K4.forEach((k, n) => { const q = SP[n + 1], L = n < 4; KS.push(kast(T, S, big ? { t0: k.ld, o: [q[0], gy(q[0], q[1]), q[1]], r0: 0.5, v0: 0.5, v1: L ? 3.4 : 2.3, vg: 0.8, el0: 12, el1: L ? 44 : 36, gu: L ? 1500 : 1000, gv: 130, den: L ? 0.6 : 0.5, ray: 17, lit: lit(q[0], q[1]), hot: 0.35, nu: 56, nv: 6 }
            : { t0: k.ld, o: [q[0], gy(q[0], q[1]), q[1]], r0: 0.5, v0: 0.3, v1: L ? 1.7 : 1.2, vg: 0.8, el0: 9, el1: 30, gu: L ? 1500 : 1000, gv: 130, den: L ? 0.34 : 0.26, ray: 17, lit: lit(q[0], q[1]), hot: 0.35, nu: 56, nv: 6 })); });
          if (big) { KS.push(kast(T, S, { t0: TD, o: fp, r0: 0.7, v0: 0.8, v1: 4.6, vg: 0.9, el0: 14, el1: 50, gu: 2400, gv: 220, den: 0.62, ray: 21, lit: lf }));
            KS.push(kast(T, S, { t0: TD, o: fp, r0: 0.4, v0: 0.6, v1: 2.6, el0: 50, el1: 74, gu: 1400, gv: 150, den: 0.4, ray: 13, lit: lf }));
            KS.push(kast(T, S, { t0: TN, o: fp, r0: 0.4, v0: 0.5, v1: 2.6, el0: 20, el1: 60, gu: 1500, gv: 140, den: 0.42, lit: lf })); }
          else { KS.push(kast(T, S, { t0: TD, o: fp, r0: 0.6, v0: 0.3, v1: 1.7, vg: 0.9, el0: 8, el1: 32, gu: 2400, gv: 220, den: 0.34, ray: 21, lit: lf }));
            KS.push(kast(T, S, { t0: TN, o: fp, r0: 0.4, v0: 0.3, v1: 1.0, el0: 15, el1: 40, gu: 1500, gv: 140, den: 0.2, lit: lf })); }
          for (let i = 0; i < 5; i++) { const a = Pp[i], b = Pp[i + 1]; KS.push(kast(T, S, big ? { t0: ZF[i] / 30, dur: (ZF[i + 1] - ZF[i]) / 30, o: [a[0], gy(a[0], a[1]), a[1]], b: [b[0], gy(b[0], b[1]), b[1]], v0: 0.4, v1: 2.5, vg: 0.9, el0: 30, el1: 56, gu: 3000, gv: 180, den: 0.3, ray: 60, fall: 0.5, hot: 0.5, nu: 96, nv: 10 }
              : { t0: ZF[i] / 30, dur: (ZF[i + 1] - ZF[i]) / 30, o: [a[0], gy(a[0], a[1]), a[1]], b: [b[0], gy(b[0], b[1]), b[1]], v0: 0.2, v1: 1.1, vg: 0.9, el0: 20, el1: 42, gu: 3000, gv: 180, den: 0.2, ray: 60, fall: 0.5, hot: 0.5, nu: 96, nv: 10 }));
            if (big && i > 0) KS.push(kast(T, S, { t0: ZF[i] / 30, o: [a[0], gy(a[0], a[1]), a[1]], r0: 0.3, v0: 0.8, v1: 3.4, el0: 20, el1: 52, gu: 1500, gv: 150, den: 0.4, hot: 0.5 })); }
          KS.push(kast(T, S, big ? { t0: TA, o: hm, r0: 0.45, v0: 0.6, v1: 2.8, el0: 15, el1: 46, gu: 1700, gv: 150, den: 0.4, lit: lh } : { t0: TA, o: hm, r0: 0.45, v0: 0.3, v1: 1.5, el0: 10, el1: 34, gu: 1700, gv: 150, den: 0.3, lit: lh }));
          if (big) { KS.push(kast(T, S, { t0: Q.ROAR + 0.02, o: hm, r0: 0.8, v0: 4.5, v1: 10, vg: 1.2, el0: 8, el1: 18, gu: 4200, gv: 260, den: 0.5, ray: 31, fall: 1.6, thin: 0.5, nu: 128, nv: 10, lit: lh }));
            KS.push(kast(T, S, { t0: Q.ROAR + 0.02, o: hm, r0: 0.6, v0: 1.2, v1: 5.6, el0: 24, el1: 44, gu: 3200, gv: 300, den: 0.42, ray: 27, fall: 0.8, thin: 0.6, nu: 128, nv: 12, lit: lh })); }
          else KS.push(kast(T, S, { t0: Q.ROAR + 0.02, o: hm, r0: 0.8, v0: 3, v1: 6.5, vg: 1.2, el0: 5, el1: 13, gu: 4200, gv: 260, den: 0.3, ray: 31, fall: 1.8, thin: 0.9, nu: 128, nv: 10, lit: lh }));   /* brølet: én lav bølge langs bakken */
          return KS; };
        S.KS = mk(false); S.KSV = mk(true); S.KS0 = K4.length;
        const sg = []; for (let i = 0; i < 5; i++) { const a = Pp[i], b = Pp[i + 1]; sg.push({ a: [a[0], gh(a[0], a[1]), a[1]], b: [b[0], gh(b[0], b[1]), b[1]], t0: ZF[i] / 30, dur: (ZF[i + 1] - ZF[i]) / 30 }); } S.zip = trail(T, sg); S.scene.add(S.zip); }
      S.aur = aurora(T); S.scene.add(S.aur);
      /* månestøvet som suges inn i standardbygget: få korn (Jazz 14.12: færre partikler), opp fra bakken og inn mot krystallen */
      S.suck0 = korn(T, 110, i => { const a = rnd(i, 51) * TAU, r = 1.2 + 6 * Math.sqrt(rnd(i, 52)), L = 1.2 + 0.8 * rnd(i, 53), x = FP[0] + cos(a) * r, z = FP[2] + sin(a) * r;
        return { p: [x, gh(x, z) + 0.04, z], v: [FP[0] + (rnd(i, 54) - 0.5) * 0.3, FP[1] + 0.25 + (rnd(i, 55) - 0.5) * 0.7, FP[2]], b: 2.9 * rnd(i, 56), l: L, z: 0.6 + 0.8 * rnd(i, 57) }; },
        { t0: Q.BURST + 0.75, mode: 1, lift: 0.5, r: 0.011, len: 0.04, c: ['#8a857c', '#d9d3c9', '#cdb0ff'], fade: 0.9, a: 0.8 }); S.suck0.visible = false; S.scene.add(S.suck0);
      return S; },
    act(S, t, o) { const U = K.U(), T = S.T, orb = t < Q.CRATER; K.far(4500);
      U.uFog.value.set(400, 900, 0); U.uDisB.value = 0; U.uGlow.value = 0; U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uKeyC.value.setRGB(1.08, 1.04, 0.98); U.uShC.value.setRGB(0.16, 0.17, 0.25); U.uRim.value.set(EDIR[0], EDIR[1], EDIR[2]); U.uRimK.value = 0.75;
      /* i bane: jorda, månen og steinen; på månen: bakken og himmelen */
      S.ground.visible = !orb; S.moon.visible = orb; S.met.visible = orb && t < Q.IMPACT; S.ej.visible = orb && t >= Q.IMPACT && !S.nf; if (S.fx) { S.fx.bilde(t); const a = t - Q.IMPACT, on = orb && a >= 0; for (const q of S.nf) q.o3.visible = on; S.nm.visible = on; if (on) { S.nm.position.set(...MC2); S.nm.scale.setScalar(MR2 * 1.003); S.nm.material.uniforms.uQ.value.set(1.5 * (1 - Math.exp(-a / 0.95)), 0.85 * Math.exp(-a / 1.1), 0.1 + 0.2 * (1 - Math.exp(-a / 0.25)), 1.5 * Math.exp(-a / 0.75)); S.fx.lys(0, SITE, '#ffd9a0', 60, 3 * Math.exp(-a / 0.35)); } } S.dust.visible = !orb && t < Q.IMPACT + 7; const ny = NY(), arm = ARM(), rev = REV(), lys = LYS(), m4 = M4(); S.spk.forEach((m, k) => { m.visible = arm && !orb && t >= Q.TEN[k] && t < Q.TEN[k] + 1.3; }); S.puff.forEach((m, k) => { m.visible = !ny && !orb && t >= HOPT[k][1] && t < HOPT[k][1] + 3.3; });
      S.kall.forEach((m, n) => { m.visible = ny && !m4 && !orb && t >= KL[n].on && t < KL[n].on + 3.9; }); S.sett.visible = ny && !m4 && !orb && t >= SETTLE[1] - 0.06 && t < SETTLE[1] + 1.6;
      S.kall4.forEach((m, n) => { m.visible = m4 && GM('prikk') && !orb && t >= K4[n].f0 && t < K4[n].ld + 3.9; });
      S.rocks.visible = !orb; S.EU.uSunE.value.set(...(orb ? SUNO : SUN)); earthAt(S, t);
      if (orb) { const two = t >= Q.CUT2, ec = two ? EC2 : EC1, er = two ? ER2 : ER1, mc = two ? MC2 : MC1, mr = two ? MR2 : MR1; S.sky.position.set(0, 0, 0); S.earth.position.set(ec[0], ec[1], ec[2]); S.earth.scale.setScalar(er); S.earth.rotation.set(0.25, -0.5, 0.35);
        S.moon.position.set(mc[0], mc[1], mc[2]); S.moon.scale.setScalar(mr); S.MU.uScar.value = two ? eo(seg(t, Q.IMPACT, Q.IMPACT + 1.2)) : 0;
        const r = rockAt(t); S.met.position.set(r[0], r[1], r[2]); S.met.scale.setScalar(two ? 6.5 : 2.2); S.met.rotation.set(t * 0.7, t * 0.45, t * 0.2);
        /* runde 3 (glys): nær månen står sola lavt fra venstre, så halve skiva ligger i skygge og kratrene får relieff; nedslaget ligger i lyset, 23° over horisonten */
        const so = lys && two ? SUNO2 : SUNO; S.MU.uSunE.value.set(so[0], so[1], so[2]); S.MU.uRel.value = lys ? 1 : 0; S.met.material.uniforms.uSunE.value.set(so[0], so[1], so[2]); if (lys && two) S.EU.uSunE.value.set(so[0], so[1], so[2]); }
      else { const ed = t >= TA - 1e-4 ? EDA : EDIR; S.earth.position.set(ed[0] * SKYR, ed[1] * SKYR, ed[2] * SKYR); S.earth.scale.setScalar(SKYR * Math.tan(ER)); S.earth.rotation.set(0, 0, 0); U.uRim.value.set(ed[0], ed[1], ed[2]); }
      /* trekanten */
      const tp = triPos(t), hot = triHot(t), triOn = !orb && t < Q.BURST; S.tri.visible = triOn; S.tri.position.set(tp[0], tp[1], tp[2]); S.tri.rotation.set(tp.length > 6 ? tp[6] : tp[4] * 0.6, tp[3], tp.length > 6 ? tp[7] : tp[4]); S.tri.scale.setScalar(1 + 0.05 * hot * seg(t, Q.TEN[0], Q.BURST));
      S.triM.uniforms.uHot.value = hot; S.tri.material = GM('tri') ? (lys ? S.triM2 : S.triM) : S.triM3;
      { let lp = -9; for (const q of PULS) { if (q > t) break; lp = q; } S.triM.uniforms.uPul.value.set((t - lp) / 0.45, max(0, 1 - (t - lp) / 0.6), 0.5 * seg(t, K4[6].ld, K4[9].ld) * (1 - sm5(seg(t, SETTLE[0], SETTLE[1])))); }   /* pulsen utover gitteret fra siste kall */ const tsh = triOn ? inSh(tp) : 0; S.triM.uniforms.uLitK.value = 1 - 0.9 * tsh; S.triSh = tsh;
      /* lyspølene på bakken: det røde under trekanten, og det fiolette fra krystallen */
      const G = S.GU; G.uShOn.value = orb ? 0 : 1; G.uRay.value = 1; const kamp = MORK() && t >= TA - 1e-4; kampLys(S, kamp);
      const gyT = gh(tp[0], tp[2]); G.uL1.value.set(tp[0], gyT, tp[2], 2.4 + 1.6 * hot); G.uL1c.value.w = triOn ? 1.5 * hot * Math.exp(-max(0, tp[1] - gyT - TRY) / 2.2) : 0;
      /* figurene */
      const F = S.F, fm = formAt(t), r = rootAt(t), figOn = !orb && t >= Q.TEN[0] - 0.02;
      for (const k in F) { const f = F[k], on = figOn && (fm.on === k || fm.to === k); f.root.visible = on; if (!on) { f.rg.reset(); f.rg.post = null; f.W.scale.setScalar(1); continue; }
        f.root.position.set(r[0], r[1], r[2]); f.root.rotation.set(k === 's' ? r[4] : 0, r[3], 0); poseFig(S, f, t); }
      /* formbyttet: en bølge av celler ut fra krystallen (RSW meter på bølgens tid), og hodet bytter i det siste bildet */
      if (fm.p >= 0) { F[fm.on].root.updateMatrixWorld(true); const oc = F[fm.on].cry(), RSW = 3.0; for (const k of [fm.on, fm.to]) { const d = F[k].dx; d.uDxS.value.set(RSW * fm.p, fm.to === k ? 1 : 0, 0.17, r[1] + (fm.on === 's' || fm.to === 's' ? 9 : 1.83)); d.uDxO.value.set(oc.x, oc.y, oc.z, RSW * 0.97); d.uDxE.value.set(fm.c[0], fm.c[1], fm.c[2]); } }
      else for (const k in F) F[k].dx.uDxS.value.x = -1;
      S.cur = F[fm.p > 0.5 && fm.to ? fm.to : fm.on]; if (kamp) U.uRimK.value = 0.95;
      /* stoffet: trådene er svarte til fargen kommer (rød og blå) før bristen; kroppen bygges i månestein, og på BUILT flommer fargen ut fra krystallen */
      const n = F.n, ink = t < Q.BURST ? mix(0.04, 1, sm5(seg(t, Q.BURST - 1.25, Q.BURST - 0.25))) : t < Q.BUILT ? (VEV() ? mix(0.62, 0.07, sm5(seg(t, Q.BUILT - 1.0, Q.BUILT - 0.3))) : mix(0.6, 0.07, sm5(seg(t, Q.BURST + 0.8, Q.BUILT - 0.4)))) : mix(0.07, 1, sm5(seg(t, Q.BUILT + 0.3, Q.BUILT + 1.5)));
      /* v2: bygget og fargefronten. Buret vokser ut fra krystallen, cellene klikker på plass (stein), og etter første bilde flommer fargen ut celle for celle. */
      { const vev = VEV(), bo = vev && !orb && t >= Q.BURST + 0.3 && t < Q.BUILT, go = t >= (vev ? Q.BURST + 0.3 : Q.BUILT) && t < Q.BUILT + 1.9, d = n.dx; d.uDxB.value.set(bo ? BYF(t) : -1, 0.19, bo ? 0.95 * (1 - sm5(seg(t, Q.BUILT - 0.75, Q.BUILT - 0.4))) : 0, bo ? BYC(t) : 0);
        d.uDxG.value.set(t < Q.BUILT + 0.3 ? 0 : 3.3 * Math.pow(seg(t, Q.BUILT + 0.3, Q.BUILT + 1.7), 1.3), go ? 1 : 0); if (fm.p < 0) d.uDxE.value.set(0.62, 0.36, 1);
        const ck = bo ? sm5(seg(t, Q.BURST + 0.6, Q.BURST + 1.6)) * (1 - sm5(seg(t, Q.BUILT - 0.7, Q.BUILT - 0.25))) : 0, cb = S.cb; cb.visible = ck > 0.01;
        if (cb.visible) { const c = n.cry(); cb.position.copy(c); cb.rotation.set(0.3 * sin(t * 0.5), t * 0.55, 0.2 * sin(t * 0.37 + 1)); cb.material.uniforms.uA.value = 0.5 * ck * (0.8 + 0.2 * sin(TAU * t * 1.3)); cb.material.uniforms.uLen.value = 0.5 + 0.5 * ck; } }
      n.set('uMul', [ink, ink, ink]); if (rev && t >= Q.BURST) { n.mats.BodyC1.uniforms.uMul.value.setScalar(1); if (n.mats.Eye1) n.mats.Eye1.uniforms.uMul.value.setScalar(max(ink, 0.8)); }   /* krystallen og øynene er hans eget lys */
      { const kf = lys ? KF2 : KF1; for (const k in F) F[k].set('uKf', kf); if (lys) U.uShC.value.setRGB(0.1, 0.11, 0.17); if (rev && t >= Q.BURST && t < Q.BUILT + 1.5) U.uRimK.value = mix(1.15, 0.75, ink); }
      const stone = rev ? (t < Q.BUILT + 1.6 ? 1 - sm5(seg(t, Q.BUILT + 0.25, Q.BUILT + 1.5)) : 0) : t < Q.BUILT + 0.6 ? 1 - sm5(seg(t, Q.BUILT - 0.02, Q.BUILT + 0.5)) : 0; n.mats.BodyA1.uniforms.uStone.value = t < Q.BURST ? 0 : stone; n.mats.BodyB1.uniforms.uStone.value = t >= (VEV() ? Q.BURST : Q.BUILT) && t < Q.BUILT + 1.9 ? 1 : 0;
      const hotA = arm && t < Q.BURST ? (0.05 + 0.6 * max(...Q.TEN.map(b => hit(t, b, 0.45)))) * (1 - sm5(seg(t, Q.BURST - 1.25, Q.BURST - 0.3))) : 0;   /* armene gløder der de bryter ut, og kjølner til fargen kommer */
      const fl = max(0.25 * hit(t, Q.ROAR, 0.16), hotA); for (const k in F) { F[k].set('uFlK', fl); F[k].set('uFlC', hotA > 0 ? '#ff4a22' : '#eadcff'); }   /* v2: formbyttet er cellene, ikke et hvitt blink */
      const cg = S.cryK = t < Q.TEN[0] ? 0 : t < Q.BURST ? 0.3 + 0.6 * seg(t, Q.TEN[0], Q.BURST) : t < Q.BUILT ? 1 : 0.55 + 0.1 * sin(TAU * t / 4.2) + 0.45 * hit(t, Q.BUILT, 0.8) + 0.5 * hit(t, Q.ROAR, 1.6) - 0.3 * seg(t, Q.ROAR - 0.34, Q.ROAR - 0.05) * (t < Q.ROAR ? 1 : 0);
      for (const k in F) { const m = F[k].mats; if (m.BodyC1) m.BodyC1.uniforms.uEmis.value = min(1, cg); if (m.BodyAEnv) m.BodyAEnv.uniforms.uEmis.value = min(1, cg * 0.8); }
      const eyeOpen = t >= Q.BUILT + (rev ? 0.35 : 0.12), bl = t > Q.BUILT + 1 && (t % 3.7) < 0.11; for (const k in F) F[k].eye(0, !eyeOpen || bl ? 0.5 : (k === 'a' && t >= Q.ROAR - 0.3 && t < Q.ROAR + 1.4) || k === 'd' ? 0.75 : 0, 0.3);
      /* fokuset for skyggene, og krystallens lys på bakken */
      S.focus = t < Q.BURST ? [tp[0], tp[1], tp[2]] : [r[0], r[1] + 1.2, r[2]];
      G.uL2.value.set(r[0], gh(r[0], r[2]), r[2], 1.7); G.uL2c.value.w = !orb && t >= Q.BURST ? (0.3 + 1.1 * (t < Q.BUILT ? 0.6 + 0.4 * sin(TAU * t * 1.3) * 0.3 : 0)) * Math.exp(-max(0, r[1]) / 2.5) * (0.4 + 0.6 * min(1, cg)) + 0.6 * hit(t, Q.ROAR, 1.2) : 0;
      { const ar = t - Q.ROAR, ab = t - Q.BUILT; if (ar >= 0 && ar < 3) G.uRg.value.set(HOME[0], HOME[2], 15 * (1 - Math.exp(-ar / 0.55)), 2.6 * Math.exp(-ar / 0.7)); else if (ab >= 0 && ab < 2.5) G.uRg.value.set(FP[0], FP[2], 10 * (1 - Math.exp(-ab / 0.6)), 1.3 * Math.exp(-ab / 0.6)); else G.uRg.value.w = 0;
        G.uRs.value.w = 0; if (ny && !orb && t < Q.RISE) for (let n = 9; n >= (m4 ? 0 : 1); n--) { const a = t - (m4 ? K4[n].ld : KL[n].on), q = SP[m4 ? n + 1 : n]; if (a >= 0) { if (a < 1.2) G.uRs.value.set(q[0], q[1], (n < 4 ? 7 : 4.5) * (1 - Math.exp(-a / 0.38)), (n < 4 ? 1.1 : 0.8) * (0.5 + hot) * Math.exp(-a / 0.3)); break; } } }
      /* skallet og støvet som suges inn */
      const a = t - Q.BURST, sh = S.shard, d = S.dm; sh.visible = !orb && a >= 0 && a < Q.BUILT - Q.BURST; S.suck.visible = VEV() && sh.visible && a > 0.7; S.suck0.visible = !VEV() && sh.visible && a > 0.7;
      if (sh.visible) { const vv = VEV(); S.SH.forEach((q, i) => { const Q2 = vv ? q.v2 : q, out = q.R * (1 - Math.exp(-a / 0.16)) + 0.1 * a, u = c01((a - Q2.b) / Q2.L), w = Math.pow(u, 2.2), th = q.sw * 1.7 * u * (1 - u) * 2, ct = cos(th), sn = sin(th);
          let x = q.d[0] * out, y = q.d[1] * out, z = q.d[2] * out; const xr = x * ct - z * sn, zr = x * sn + z * ct; x = mix(xr, Q2.g[0], w); y = mix(y, Q2.g[1], w); z = mix(zr, Q2.g[2], w);
          d.position.set(FP[0] + x, FP[1] + y, FP[2] + z); d.rotation.set(q.r[0] + q.sp[0] * a, q.r[1] + q.sp[1] * a, q.r[2] + q.sp[2] * a); d.scale.setScalar(max(1e-5, q.z * (1 - seg(u, 0.82, 1)))); d.updateMatrix(); sh.setMatrixAt(i, d.matrix); }); sh.instanceMatrix.needsUpdate = true; }
      /* steinene: de nærmeste løftes når kroppen bygges og faller igjen, og i brølet rives de løs og slynges ut i lave, lange kast */
      const lift = sm5(seg(t, Q.BURST + 1.2, Q.BUILT - 1.0)) * (1 - sm5(seg(t, Q.BUILT - 0.5, Q.BUILT - 0.15))), ra = t - Q.ROAR, pre = sm5(seg(t, TA + 0.1, Q.ROAR));
      setRocks(S, (q, i) => { if (!q.near) return null; const dx = q.p[0] - HOME[0], dz = q.p[2] - HOME[2], dd = Math.hypot(dx, dz) || 1, k1 = Math.exp(-Math.hypot(q.p[0] - FP[0], q.p[2] - FP[2]) / 6), up = lift * k1 * (0.5 + 0.9 * rnd(i, 81)) + pre * (0.25 + 0.6 * rnd(i, 82)) * Math.exp(-dd / 8);
        let hp = ny && t < Q.RISE + 1.5 ? (m4 ? rockHop4 : rockHop)(q, i, t) : 0;
        if (t >= TD && t < TD + 3) { const v = 1.8 * Math.exp(-Math.hypot(q.p[0] - FP[0], q.p[2] - FP[2]) / 3.5) * (0.5 + rnd(i, 97)), a2 = t - TD; if (v > 0.12 && a2 < v / 0.81) hp += v * a2 - 0.81 * a2 * a2; }   /* v2: Defense slår ned, og steinene hopper */
        if (ra < 0) return { p: [q.p[0], q.p[1] + up + 0.02 * up * sin(t * 9 + i) + hp, q.p[2]], a: up * 1.5 + hp * 2.2 };
        const v = (3 + 5 * rnd(i, 83)) * Math.exp(-dd / 14), vy = 1.4 + 1.6 * rnd(i, 84), y0 = q.p[1] + (0.25 + 0.6 * rnd(i, 82)) * Math.exp(-dd / 8), tl = (vy + Math.sqrt(vy * vy + 3.24 * (y0 - q.p[1]))) / 1.62, tt = min(ra, tl);
        return { p: [q.p[0] + dx / dd * v * tt, y0 + vy * tt - 0.81 * tt * tt, q.p[2] + dz / dd * v * tt], a: 1.2 + tt * 2 }; });
      /* v2: kastene, sporet og fura etter Speed, nordlyset hans, jorda som svarer (byene slukner, 1,28 s etter brølet), og streken i linsa */
      { const sv = STOV(); S.KS.forEach((k, n) => k.at(t, !orb && !sv && (n >= S.KS0 || (m4 && !GM('prikk'))))); S.KSV.forEach((k, n) => k.at(t, !orb && sv && (n >= S.KS0 || (m4 && !GM('prikk'))))); }   /* hoppenes kroner hører til runde 4 sine hopp (ikke med gprikk, gkall eller ghopp) */
      { const f = t * 30 + 1e-4; let fk = 0; for (let i = 0; i < 5; i++) fk += c01((f - ZF[i]) / (ZF[i + 1] - ZF[i])); G.uFurK.value = orb ? 0 : fk; G.uFurH.value = fk > 0 ? Math.exp(-max(0, t - ZF[5] / 30) / 0.45) * (0.55 + 0.45 * min(1, fk)) : 0; S.zip.visible = !orb && t >= TZ - 1e-4 && t < TA + 1.4; }
      { const A = S.aur, on = !orb && !GM('nord') && t >= Q.BUILT + 1.7 && !(t >= TZ - 0.04 && t < TA - 1e-4); A.visible = on; if (on) { const hm = t >= TA - 1e-4, x = hm ? HOME[0] : FP[0], z = hm ? HOME[2] : FP[2]; A.position.set(x, gh(x, z) - 0.2, z); const u = A.material.uniforms; AUC.forEach((c, i) => u.uAc.value[i].set(c[0], t >= c[0] ? c[1] : 0, c[2], c[3])); } }
      S.EU.uOut.value.w = t < ECHO || GM('jord') ? -3 : mix(-1.4, 1.4, seg(t, ECHO, ECHO + 0.9));
      S.strk = 1.25 * hit(t, Q.ROAR, 0.8) + 0.5 * hit(t, Q.BUILT + 0.02, 0.5);
      S.rw = 0; },   /* v2: ingen hvite streker og ingen lydbølger i vakuum: svaret er støvet, steinene og jorda */
    shots: [
      /* 1 I bane: jorda med nattsiden og nordlyset, galaksen, og månen langt borte. En stein glir mot jorda, bremser, og går rett på månen. */
      [0, (S, u, a, t) => { camO(S, C1(t)); S.starK = 0.55; S.skyRot = -0.4; S.post.fade = 1 - seg(t, 0.1, 1.5); S.post.vig = 0.3; }],
      /* 2 Nær månen: nedslaget, helt uten lyd og uten risting. Et varmhvitt blink, og utkastet som en kjegle. */
      [Q.CUT2, (S, u, a, t) => { camO(S, C2(t)); S.starK = 0.25; S.skyRot = 0; S.post.vig = 0.3; S.post.fl = (S.nf ? 0.12 : 0.55) * hit(t, Q.IMPACT, 0.1); S.post.flc = '#fff2dc'; if (S.nf) S.post.sh = X.hk(S, t, Q.IMPACT, 1.1, 2.2, 'e', SITE); }],
      /* 3 Krateret ovenfra: støvet daler, den svarte trekanten og den lange skyggen dens, jorda over kanten. Bakken skjelver lavt og lenge (månen ringer). */
      [Q.CRATER, (S, u, a, t) => { camS(S, C3(t), S.focus); S.starK = 0.3; S.post.vig = 0.35; S.post.sh = X.rk(S, 0.22 * seg(t, Q.CRATER, Q.CRATER + 1.2), 1.4); }],
      /* 4 Nede i krateret: trekanten hopper på blippene, og gløder rødere for hvert hopp */
      [Q.HOP, (S, u, a, t) => { camS(S, C4(t), S.focus); S.starK = 0.4; S.post.vig = 0.35; S.post.sh = X.rk(S, 0.22 * (1 - 0.6 * seg(t, Q.HOP, Q.LOW)), 1.4) + (NY() ? (M4() ? X.hks(S, t, K4.slice(0, 4).map(k => k.ld), 0.22, 0.42, 'f') + X.hks(S, t, K4.slice(4).map(k => k.ld), 0.16, 0.26, 'f') : X.hks(S, t, KL.slice(1, 4).map(k => k.on), 0.22, 0.42, 'f') + X.hks(S, t, KL.slice(4).map(k => k.on), 0.16, 0.26, 'f')) : X.hks(S, t, HOPT.map(h => h[1]), 0.22, 0.45, 'f')); }],
      /* 5 Lavt, med lang linse: den løfter seg mot kamera på den fallende tonen, jorda stor bak kraterkanten, nordlyset roper */
      [Q.LOW, (S, u, a, t) => { camS(S, C5(t), S.focus); S.starK = 0.45; S.post.vig = 0.4; }],
      /* 6 Nært: trådene kryper ut på låtas tre stille slag, krystallen tennes inni */
      [Q.NAER, (S, u, a, t) => { camS(S, C6(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.sh = X.hks(S, t, Q.TEN, 0.25, 0.5, 's') + X.rk(S, 0.5 * ei(seg(t, Q.TEN[2] + 0.5, Q.BURST)), 2.1); }],
      /* 7 Bristen: skallet sprenges innenfra og strømmen går. Bildet kommer tilbake: krystallen henger der med båndene sine, og bitene blir hengende rundt den */
      [Q.BURST, (S, u, a, t) => { if (!VEV()) return shot7(S, t); camS(S, C7(t), S.focus); S.starK = 0.5; S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.BURST, 0.9, 2.3, 'e', FP); S.post.fl = 0.8 * hit(t, Q.BURST, 0.09); S.post.flc = '#fff0f4'; }],
      /* 7b Veven (v2), tett på: buret av lys vokser ut fra krystallen, og bitene og månestøvet kommer inn og klikker på plass celle for celle, hodet til slutt.
         Rett før slaget går bildet mørkere, ikke lysere (FABLE.md prinsipp 8). */
      [TB2, (S, u, a, t) => { if (!VEV()) return shot7(S, t); camS(S, C7B(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.sh = X.rk(S, 0.3 * sm5(seg(t, TB2, Q.BUILT - 0.9)) * (1 - seg(t, Q.BUILT - 0.7, Q.BUILT - 0.3)), 2.2); S.post.fade = 0.72 * sm5(seg(t, Q.BUILT - 0.6, Q.BUILT - 0.12)); }],
      /* 8 Første bilde av ham: hele silhuetten, mørk og i ro, jorda bak. Han våkner, roper (armene ut, nordlyset hans), og jorda svarer. */
      [Q.BUILT, (S, u, a, t) => { camS(S, C8(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.fl = 0.07 * hit(t, Q.BUILT, 0.12); S.post.flc = '#f4e8ff'; S.post.sh = X.hk(S, t, Q.BUILT, 0.5, 0.9, 's'); }],
      /* 9 Lavt foran ham, der vi står: han ser oss, slår ned i bakken som Defense (aksenten), og skyter opp som Normal (aksenten). Kameraet står. */
      [TD - 0.4, (S, u, a, t) => { plant(S, t); camS(S, C9(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.sh = X.hk(S, t, TD, 0.5, 1.5, 'f') + X.hk(S, t, TN, 0.3, 0.7, 's'); }],
      /* 9b Krana over krateret: Speed er reisen. Han tegner trekanten rundt kampplassen, og støvet reiser seg langs sporet. */
      [ZC, (S, u, a, t) => { camS(S, C9B(t), [HOME[0], 0.5, HOME[2]], 17); S.starK = 0.35; S.post.vig = 0.4; }],
      /* 10 Kampens vinkel: Attack lander (aksenten), spenner seg og slår. I vakuum svarer månen: ikke et spark, men en lav skjelving som vokser og blir liggende. */
      [TA, (S, u, a, t) => { plant(S, t); camS(S, C10A(t), [HOME[0] - 1, 0.5, HOME[2] + 2.5], 13); S.starK = 0.5; S.post.vig = MORK() ? 0.52 : 0.45; const ar = t - Q.ROAR;
        S.post.sh = X.hk(S, t, TA, 0.3, 0.9, 'f') + X.rk(S, ar > 0 ? 1.1 * (1 - Math.exp(-ar / 0.35)) * Math.exp(-ar / 2.2) : 0, 1.6); S.post.spd = 0; }],
      /* 11 Navnet (låtas tunge slag): klippet ut til kampens bilde, det samme som arenaen. Kraften hans når jorda: byene slukner og nordlyset flammer. Støvet og steinene er i lufta ennå. */
      [Q.NAME, (S, u, a, t) => { plant(S, t); camS(S, C10(t), [HOME[0] - 1, 0.5, HOME[2] + 2.5], 13); S.starK = 0.5; S.post.vig = MORK() ? 0.52 : 0.45; const ar = t - Q.ROAR;
        S.post.sh = X.rk(S, 1.1 * (1 - Math.exp(-ar / 0.35)) * Math.exp(-ar / 2.2), 1.6); S.post.spd = 0; }]
    ] });

  /* ---------- Lydene: i vakuum høres ingenting utenfra, så alt her er kropp og kraft (lave toner), og musikken bærer resten. Nedslaget har ingen lyd og ingen rystelse. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function', DXS = n => GM('lyd') ? n + ' r3' : n;   /* glyd: lydene slik Fable la dem inn */
  X.snd.dxlock = () => { if (ord('laas') && !GM('bane')) pks('Deoxys Lock', 0.16); return [8]; };   /* sporingen låser seg: et lite trykk i mobilen, og med nøkkelen laas en lav radartone (del 5) */
  X.snd.dxhop = k => { if (NY()) return [1]; if (hasT()) tone(62 + 9 * (k || 0), 0, 0.22, 0.03, 'sine', 48); return [14]; };
  X.snd.dxland = k => { if (!M4()) return [1]; if (hasT()) tone(66, 0, k < 4 ? 0.2 : 0.13, 0.034, 'sine', 44); return [k < 4 ? 16 : 10]; };   /* runde 4: landingen kjennes gjennom bakken (på kvitterets topp) */
  X.snd.dxslam = k => { if (!NY() || M4()) return [1]; if (hasT()) tone(k ? 66 : 54, 0, k < 4 ? 0.2 : 0.13, k ? 0.034 : 0.022, 'sine', 44); return [k < 4 ? 16 : 10]; };   /* runde 2: slaget kjennes gjennom bakken på tonens start (stampet er bass) */   /* landingen kjennes gjennom bakken: en lav dump tone */
  X.snd.dxten = k => { if (hasT()) tone(52 + 6 * (k || 0), 0, 0.7, 0.05, 'sine', 40); return [24, 40, 24]; };   /* trådene: kroppen som åpner seg */
  X.snd.dxburst = () => { const s = pks(DXS('Deoxys Shatter'), 0.6); pks(DXS('Deoxys Power Cut'), 0.5, { at: 0.07 }); pks('Psycho Boost', s ? 0.2 : 0.4, { len: 2.2, fade: 1.2 }); if (hasT()) { if (!s) noise(0, 0.5, 0.12, 2400, 300); tone(70, 0, 0.8, 0.14, 'sine', 30); } return [120, 40, 60, 300, 40]; };   /* bristen og strømbruddet (lyden til strømbruddet mangler: fable.md) */
  X.snd.dxsuck = () => { pks('Psychic', 0.16, { rate: 0.6, len: 3.4, fade: 1.6 }); return [10, 60, 10, 60, 10, 60, 20]; };
  X.snd.dxform = k => { if ((k >= 10) !== GM('form')) return [1]; k = k % 10; pks('Cosmic Power', 0.2 + 0.06 * (k || 0), { rate: 1 + 0.12 * (k || 0), len: 1.0, fade: 0.5 }); return [40, 20, 60]; };
  X.snd.dxbuilt = () => { pks(DXS('Deoxys Reveal'), 0.5); pks('Recover', 0.26, { rate: 0.8, len: 1.8, fade: 0.9 }); return [60, 30, 120]; };
  X.snd.dxrise = () => { pks(DXS('Deoxys Riser'), 0.5); return [1]; };   /* suget mens kroppen bygges: stiger i 4,3 s og topper på første bilde */
  /* v2: det nye har lyd gjennom kroppen og bakken (i vakuum høres ingenting annet): slag som bass med overtoner (så de høres på en telefon), og kallet fra trekanten
     får et dunk i hvert hjørne når Speed tegner tegnet sitt (ingen lyse pling). Brølet skal kjennes: sub under skriket (Jazz 8.12). */
  /* Lydene fra Epidemic Sound (lista med id står i fable.md, «Runde 5»): når filene ligger i pakken, spilles de, og tonene under er reserven. */
  /* Målt 14.12 (fable.md): «Deoxys Dash» har toppen 2,7 s inn, så den spilles fra 1,9 s og
     raskere; «Deoxys Call» sveller i 2 s og tones ut før fallet (et lite hull før smellet); «Deoxys Sub» er 93 % under 120 Hz, så overtonene ligger igjen for telefon. */
  const DXL = { call: 0.5, slam: 0.3, dash: 0.6, sub: 0.7 };   /* nivåene, satt mot låta (lydspor.js) */
  X.snd.dxcall = () => { if (!pks('Deoxys Call', DXL.call, { len: 2.2, fade: 0.55 })) pks('Cosmic Power', 0.14, { rate: 0.7, len: 1.7, fade: 0.9 }); return [20, 60, 20]; };   /* ropet: sveller mens båndene løftes, og nordlyset tennes */
  /* Runde 7 (Jazz 14.12: «rar "kakkelyd" to ganger»): fallet var steinslaget rett fra fila, med et skarpt knakk. Nå er «Deoxys Slam» ETT mykt, dypt dunk (laget av det
     tunge slaget med lyd/fall.py: lavpass 140 Hz, ingenting over 400 Hz), og tonene rundt er rene sinuser med myk start. Ingen støy, klikk eller knakk. */
  X.snd.dxdrop = () => { pks('Deoxys Slam', DXL.slam, { off: 0.02 }); if (hasT()) { tone(50, 0, 0.5, 0.2, 'sine', 28); tone(150, 0, 0.2, 0.085, 'sine', 70); tone(230, 0, 0.16, 0.035, 'sine', 115); } return [60, 20, 30]; };   /* Defense slår ned i månen */
  X.snd.dxup = () => { if (hasT()) { tone(70, 0, 0.3, 0.1, 'sine', 140); tone(210, 0, 0.14, 0.03, 'triangle', 420); } return [24]; };   /* Normal skyter opp */
  X.snd.dxzip = k => { const s = !k && pks('Deoxys Dash', DXL.dash, { off: 1.9, rate: 1.6, len: 0.75, fade: 0.35 }); if (hasT()) { if (!k && !s) noise(0, 0.75, 0.04, 1400, 260); tone(120, 0, 0.12, 0.05, 'sine', 62); } return [8]; };   /* Speed: et lavt sus, og et dunk i hvert hjørne (ingen lyse pling) */
  X.snd.dxdown = () => { pks('Deoxys Slam', DXL.slam, { off: 0.02, rate: 1.06 }); if (hasT()) { tone(56, 0, 0.45, 0.2, 'sine', 30); tone(168, 0, 0.18, 0.085, 'sine', 80); tone(250, 0, 0.15, 0.035, 'sine', 125); } return [50, 20, 20]; };   /* Attack lander */
  X.snd.dxsub = () => { const s = pks('Deoxys Sub', DXL.sub, { len: 2.6, fade: 1.2 }); if (hasT()) { tone(41, 0, 1.9, s ? 0.1 : 0.24, 'sine', 31); tone(82, 0, 1.3, 0.09, 'sine', 62); tone(164, 0, 0.7, 0.04, 'triangle', 110); } return [140, 40, 200]; };   /* brølet kjennes: sub og bass under skriket */
  X.sfx.push('Psycho Boost', 'Psychic', 'Cosmic Power', 'Recover', 'Deoxys Shatter', 'Deoxys Power Cut', 'Deoxys Riser', 'Deoxys Reveal', 'Deoxys Lock', 'Deoxys Slam', 'Deoxys Sub', 'Deoxys Dash', 'Deoxys Call', 'Deoxys Shatter r3', 'Deoxys Power Cut r3', 'Deoxys Riser r3', 'Deoxys Reveal r3');
  const CUES = [[1.5, 'dxlock'], [Q.KURS, 'dxlock']].concat(HOPT.map((h, i) => [h[1], 'dxhop', i]), KL.map((k, n) => [k.on, 'dxslam', n]), K4.map((k, n) => [k.ld, 'dxland', n]), Q.TEN.map((b, i) => [b, 'dxten', i]), [[Q.BURST, 'dxburst'], [Q.BURST + 1.1, 'dxsuck'], [Q.BUILT - 4.3, 'dxrise'], [Q.BUILT, 'dxbuilt'], [Q.FORM[0], 'dxform', 0], [Q.FORM[1], 'dxform', 1], [Q.FORM[2], 'dxform', 2], [QG.FORM[0], 'dxform', 10], [QG.FORM[1], 'dxform', 11], [QG.FORM[2], 'dxform', 12], [Q.ROAR, 'cry'],
    [Q.BUILT + 0.9, 'dxcall'], [TD, 'dxdrop'], [TN, 'dxup'], [TA, 'dxdown'], [Q.ROAR, 'dxsub']], ZF.slice(0, 5).map((f, i) => [f / 30, 'dxzip', i]));

  /* ---------- Det som legges oppå i 2D: sporingen i bane, blinket i nedslaget, lyset fra trekanten og krystallen, strømbruddet ---------- */
  const track = (g, S, t) => { if (GM('bane') || t >= Q.CUT2 + 0.05) return; const r = rockAt(t), p = K.proj(r[0], r[1], r[2]); if (p.z >= 1) return; const hot = t >= Q.KURS, k = eo(seg(t, 0.9, 1.6)), al = seg(t, 0.8, 1.1) * (1 - seg(t, Q.CUT2 - 0.25, Q.CUT2)), fl = hit(t, Q.KURS, 0.5);
    const col = hot ? `rgba(255,${floor(mix(120, 235, fl))},${floor(mix(90, 220, fl))},` : 'rgba(170,230,255,', R = mix(46, 9, k) + 6 * fl;
    g.save(); g.lineWidth = 1.6; g.strokeStyle = col + (0.9 * al).toFixed(3) + ')'; g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4 + (1 - k) * 2; g.beginPath(); g.moveTo(p.x + cos(a) * (R + 2), p.y + sin(a) * (R + 2)); g.lineTo(p.x + cos(a) * (R + 7), p.y + sin(a) * (R + 7)); g.stroke(); }
    /* kursen: en stiplet linje dit steinen er på vei. Før 4,0 forbi månen mot jorda; etterpå rett på månen, med en ring der den vil treffe. */
    const m = K.proj(MC1[0] + 8, MC1[1] + 10, MC1[2] + MR1), q0 = K.proj(P0[0], P0[1], P0[2]), q1 = K.proj(PK[0], PK[1], PK[2]), dx = q1.x - q0.x, dy = q1.y - q0.y, dl = Math.hypot(dx, dy) || 1;
    const ex = hot ? m.x : p.x + dx / dl * 330, ey = hot ? m.y : p.y + dy / dl * 330, kk = t < Q.KURS ? k : 1; g.setLineDash([3, 4]); g.lineDashOffset = -t * 12; g.strokeStyle = col + (0.6 * al * kk).toFixed(3) + ')';
    const ax = p.x + (ex - p.x) * 0.08, ay = p.y + (ey - p.y) * 0.08; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]);
    if (hot) { const pu = 0.5 + 0.5 * sin(TAU * (t - Q.KURS) * 1.3), rr = 7 + 3 * pu; g.strokeStyle = `rgba(255,120,90,${(0.9 * al * seg(t, Q.KURS, Q.KURS + 0.3)).toFixed(3)})`; g.beginPath(); g.arc(m.x, m.y, rr, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(m.x - rr - 4, m.y); g.lineTo(m.x - rr + 2, m.y); g.moveTo(m.x + rr - 2, m.y); g.lineTo(m.x + rr + 4, m.y); g.stroke(); }
    /* steinen er langt borte: et lite, jevnt lyspunkt (solbelyst stein, ingen hale og ingen blinking), med et glimt idet den dreier */
    C.blob(p.x, p.y, 5 + 6 * fl, '#fff0dc', 1 - seg(t, Q.CUT2 - 0.2, Q.CUT2), 1); g.restore(); };
  const power = (g, t) => { const a = t - Q.BURST; if (GM('kutt') || a < 0.07 || a > 0.75) return;   /* strømbruddet: bildet klapper sammen til en strek og en prikk (som en skjerm som mister strømmen), er svart, og kommer tilbake */
    const k = eo(seg(a, 0.07, 0.17)), back = sm5(seg(a, 0.52, 0.72)), h = 192 * (1 - k) * (1 - back) + 192 * back; g.save(); g.fillStyle = '#020203';
    if (back <= 0) { g.fillRect(0, 0, 512, 192 - h); g.fillRect(0, 192 + h, 512, 192 - h); if (k >= 1) { g.fillRect(0, 0, 512, 384); const w = 256 * (1 - eo(seg(a, 0.17, 0.3))), al = 1 - seg(a, 0.24, 0.42); g.fillStyle = `rgba(214,226,255,${al.toFixed(3)})`; g.fillRect(256 - w, 191, w * 2, 2); C.blob(256, 192, 10 + w * 0.2, '#cfe0ff', 0.7 * al, 1); } }
    else { g.globalAlpha = 1 - back; g.fillRect(0, 0, 512, 384); }
    g.restore(); };
  /* Skip-knappen (appens egen del) mister strømmen sammen med bildet: «Ja, kort» (Jazz 23.11). Bare mens filmen spilles i appen; alltid satt tilbake. */
  let pwT = 0; const appPower = t => { if (typeof document === 'undefined' || GM('kutt')) return; const a = t - Q.BURST, off = a > 0.07 && a < 0.6, el = document.getElementById('lgiskip'); if (!el) return;
    if (off) { el.style.opacity = '0'; clearTimeout(pwT); pwT = setTimeout(() => { el.style.opacity = ''; }, 260); } else if (el.style.opacity === '0') el.style.opacity = ''; };
  const glyph = (g, x, y, s, k, ch, col) => { g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3;
    if (k < 1) { g.globalAlpha = 1 - k; g.beginPath(); for (let i = 0; i < 4; i++) { const a = rnd(i, ch.charCodeAt(0)) * TAU; g.moveTo(cos(a) * s * 0.5, sin(a) * s * 0.5); g.lineTo(cos(a + 2.3) * s * 0.45, sin(a + 2.3) * s * 0.45); } g.stroke(); }
    g.globalAlpha = c01(k); g.font = `700 ${s}px ui-monospace, Menlo, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, 0); g.restore(); };
  const REG = { spid: 386, skin: SKIN, cues: CUES, roar: () => Q.ROAR, back: sky,
    look(S, t, P, q, sn) { P.bloom = t < Q.CRATER ? 0.5 : 0.42; P.bloomT = 0.66; P.vig = q.vig == null ? 0.4 : q.vig; P.grain = 0; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Deoxys', skin: SKIN, cap: 'Mythical Pokémon' })),
    fx(S, t, P, q, sn) { const g = C.g; if (t < Q.CRATER) { track(g, S, t);
        const a = t - Q.IMPACT; if (a >= 0 && a < 1.2) { const p = K.proj(SITE[0], SITE[1], SITE[2]); if (p.z < 1) { const c = a < 0.1 ? '#fff4e0' : a < 0.25 ? '#ffb060' : '#e04a24'; C.blob(p.x, p.y, 70 * hit(a, 0, 0.13) + 26 * Math.exp(-a * 5), c, min(1, 1.6 * Math.exp(-a * 4.5)), 1); } } return; }
      /* trekantens glød (bak den i rommet: en svak ring rundt, ikke en ball oppå) */
      if (t < Q.BURST) { const tp = triPos(t), p = K.proj(tp[0], tp[1], tp[2]), hot = triHot(t); if (p.z < 1 && hot > 0.05) { const r = 520 / max(2, Math.hypot(K.camPos().x - tp[0], K.camPos().y - tp[1], K.camPos().z - tp[2])) * (40 / (S.fov || 40)); C.blob(p.x, p.y, r * (1.5 + 0.7 * hot), '#ff3018', 0.22 * hot * hot, 1); } }
      /* krystallen: det eneste som lyser i ham. Mens kroppen bygges, er det lyset han kommer ut av. */
      const f = S.cur, ck = S.cryK || 0; if (f && f.root.visible && ck > 0.02) { const c = f.cry(), p = K.proj(c.x, c.y, c.z); if (p.z < 1) { const dist = max(2, Math.hypot(K.camPos().x - c.x, K.camPos().y - c.y, K.camPos().z - c.z)), px = 384 / (2 * dist * Math.tan((S.fov || 40) * RAD / 2));
          const a = t - Q.BURST, build = a > 0 && t < Q.BUILT ? sm5(seg(a, 0.6, 1.6)) * (1 - sm5(seg(t, Q.BUILT - 0.55, Q.BUILT - 0.18))) : 0, pu = 1 + 0.12 * sin(TAU * t * 1.3) * build;
          /* v2: ingen lyskule. Krystallen har et lite skjær, og lyset har form: strålene (S.cb) og en smal strek gjennom den (linsa, som når kampen åpner i OR/AS) */
          const vev = VEV(), pb = min(px, 46);
          if (!vev && build > 0) { const veil = 1 - 0.85 * sm5(seg(t, Q.BURST + 1.5, Q.BUILT - 1.2)), r = px * (0.16 + 0.5 * build * pu * (0.3 + 0.7 * veil)); C.blob(p.x, p.y, r * 2.6, '#b060ff', min(1, 0.4 * ck + 0.5 * build) * (0.5 + 0.5 * veil), 1); C.blob(p.x, p.y, r * (0.4 + 0.7 * veil), '#f0dcff', min(1, 0.45 * ck + 0.55 * build * veil), 1); }
          else { const r = pb * (0.15 + 0.05 * build * pu + 0.12 * hit(t, Q.BUILT, 0.5) + 0.16 * hit(t, Q.ROAR, 0.9)); C.blob(p.x, p.y, r * 2.2, '#b060ff', min(1, 0.36 * ck + 0.2 * build), 1); C.blob(p.x, p.y, r * 0.8, '#f0dcff', min(1, 0.45 * ck + 0.3 * build), 1); }
          const sk = max(vev ? 0.5 * build * pu : 0, S.strk || 0), ps = min(px, 110); if (sk > 0.01) { C.blob(p.x, p.y, ps * 1.5 * sk, '#b06cff', 0.5 * min(1, sk), 1, 0.03); C.blob(p.x, p.y, ps * 0.7 * sk, '#f6e6ff', 0.6 * min(1, sk), 1, 0.028); } } }
      power(g, t); appPower(t);
      if (GM('dna')) { const FQ = QF(), n = t < FQ[0] ? 0 : t < FQ[1] ? 1 : t < FQ[2] ? 2 : 3; if (n > 0 && t < Q.ROAR + 0.6) for (let i = 1; i <= n; i++) { const k = seg(t, FQ[i - 1], FQ[i - 1] + 0.3); g.save(); g.globalAlpha = 1 - seg(t, Q.ROAR - 0.2, Q.ROAR + 0.6); glyph(g, 178 + (i - 1) * 78, 330, 46, k, 'DNA'[i - 1], i === n ? '#ffd0c0' : 'rgba(255,208,192,.55)'); g.restore(); } }
    } };
  /* ---------- Forrige utgave bak en nøkkel: G3D.alt[386] = 'v1' (live: &gammel=v1) spiller hele filmen slik den var før v2 (c3/386v1.js, hentes bare da;
     de gamle nøklene virker sammen med den: 'v1 ghopp'). Den finnes også alene som 'c3:v1_386' når fila er hentet (til verktøyene). Arenaen er alltid den nye. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f386 = X.f386 || {}; X.r386 = (ver, d) => { X.f386[ver] = grab('c3:' + ver + '_386', d); };
  let v1J = null; const V1 = () => ord('v1'), v1Load = () => v1J || (v1J = new Promise((res, rej) => { if (X.f386.v1) return res(true); const s = document.createElement('script'); s.src = X.base + '386v1.js'; s.onload = () => res(true); s.onerror = () => { v1J = null; rej(new Error('c3 386v1')); }; document.head.appendChild(s); }));
  { const F = grab('c3:386', REG), draw0 = F.draw, pre0 = F.pre, cues0 = F.cues, old = () => V1() && X.f386.v1 && G3D.isReady('c3:v1_386') ? X.f386.v1 : null;
    F.pre = () => V1() ? v1Load().then(() => G3D.ready('c3:v1_386')) : pre0();
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues : cues0; }, configurable: true }); }

  /* ---------- Arenaen i kampen ('c3:386a'): krateret der filmen sluttet (Jazz 23.11: kampen står «På månen»). Samme kamera som filmens siste bilde: han oppe til høyre,
     bakken et gulv bak ham, jorda som stiger over kraterkanten bak og over, galaksen og få stjerner. Stedet lever i hans puls (4,2 s): krystallens lys i støvet under ham,
     og nordlyset på jorda som svarer på alt som skjer (treff, stedets slag, raseriet). Når stedet slår til (Psycho Boost), rives steinene mellom dere løs, henger, og
     slippes; i raseriet blir de hengende i lufta og nordlyset rødt. Arten er Gen 5-bildet lyst av stedet (ingen 3D-figur). Uten 3D: en enkel måne i 2D. ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(386, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g; g.fillStyle = '#040407'; g.fillRect(0, 0, 512, 384); for (let i = 0; i < 26; i++) { g.globalAlpha = 0.3 + 0.6 * rnd(i, 3); g.fillStyle = '#fff'; g.fillRect(512 * rnd(i, 1), 120 * rnd(i, 2), 1.5, 1.5); } g.globalAlpha = 1;
      C.blob(232, 62, 64, '#2a6ad8', 0.95, 0); C.blob(214, 50, 40, '#9fd0ff', 0.5, 1); const gr = g.createLinearGradient(0, 70, 0, 384); gr.addColorStop(0, '#5a5852'); gr.addColorStop(1, '#8a8780'); g.fillStyle = gr; g.fillRect(0, 74, 512, 310); C.blob(377, 206, 70, '#000000', 0.4, 0, 0.2); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.2, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Psycho Boost']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(386, { home: [HOME[0], 0, HOME[2]], foe: AFOE, me: [190, 372], models: [], edge: null, env: { rim: '#86b4ff', glow: '#000000', fog: '#000000', glowH: 1, ink: '#0c0814' },
    cam: () => ({ fv: CBF, cp: CB.slice(), kq: 0.02, tg: CBT.slice() }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.tri.visible = false;
      /* støvet der et angrep treffer, og ringen når stedet slår til (rene kast i månens tyngde) */
      S.hp = K.pts(70, i => { const a = rnd(i, 91) * TAU, v = 0.8 + 2.2 * rnd(i, 92), el = (20 + 40 * rnd(i, 93)) * RAD; return { p: [cos(a) * 0.3, 0.05, sin(a) * 0.3], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0, l: 3.2, z: 0.5 + rnd(i, 94) }; },
        { t0: -1e5, g: 1.62, px: 22, near: 3.2, c: ['#e8e4dc', '#d2ccc2', '#aca69c'], fade: 0.8, a: 0.5, floor: -0.05 }); S.scene.add(S.hp);
      S.fp = K.pts(160, i => { const a = rnd(i, 95) * TAU, v = 0.9 + 2.2 * rnd(i, 96), el = (12 + 34 * rnd(i, 97)) * RAD, r0 = 0.3 + 0.9 * rnd(i, 98); return { p: [cos(a) * r0, 0.05, sin(a) * r0], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0, l: 3.4, z: 0.5 + rnd(i, 99) }; },
        { t0: -1e5, g: 1.62, px: 22, near: 3.2, c: ['#e8e2d8', '#cfc9be', '#aaa49a'], fade: 0.8, a: 0.55, floor: -0.05 }); S.scene.add(S.fp);   /* near: aldri lyskuler tett på kameraet (KORT §2) */
      return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, gh(m.x, m.z), m.z]; S.fov = CBF; S.starK = 0.5; },
    back: (S, t) => sky(S, t),
    state(S, t, o, st) { const U = K.U(), G = S.GU, E = S.EU, { p2, fT, rT } = st, cp = S.cp || CB, pu = 0.5 + 0.5 * sin(TAU * t / 4.2), fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.4) : 0;
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 3 ? Math.exp(-h[2] * 1.6) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.4) : 0;
      K.far(4500); U.uFog.value.set(400, 900, 0); U.uDisB.value = 0; U.uGlow.value = 0; U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uKeyC.value.setRGB(1.08, 1.04, 0.98); U.uShC.value.setRGB(0.12, 0.13, 0.19); kampLys(S, MORK());
      S.fov = CBF; S.starK = 0.5; S.sky.position.set(cp[0], cp[1], cp[2]); S.earth.position.set(EDA[0] * SKYR, EDA[1] * SKYR, EDA[2] * SKYR); S.earth.scale.setScalar(SKYR * Math.tan(ER));
      /* nordlyset svarer: et rop i hans puls, og sterkere når han blir truffet, når stedet slår til og når han blir rasende */
      const n = floor(t / 4.2), cs = [[n * 4.2, 0.4 + n * 2.1, 5, 0.7 + 0.5 * p2], [fa >= 0 ? t - fa + 0.45 : -1, -1.0, 9, 2.4], [fh < 98 ? t - fh : -1, 1.3, 8, 1.4], [rT < 98 ? t - rT : -1, 0.2, 12, 3]];
      cs.forEach((c, i) => { if (c[0] >= 0 && t >= c[0]) E.uCall.value[i].set(c[0], c[1], c[2], c[3]); else E.uCall.value[i].set(0, 0, 1, 0); }); E.uAur.value.set(0.34 + 0.2 * p2, 0.25 + 0.9 * p2, t); E.uCity.value = 1; E.uSunE.value.set(SUN[0], SUN[1], SUN[2]);
      /* krystallens lys i støvet under ham, og lyset der stedet slår til */
      const mg = S.meG || [-1, 0.3, 8], zt = [mix(mg[0], HOME[0], 0.4), mix(mg[2], HOME[2], 0.4)];
      G.uFurK.value = 5; G.uFurH.value = 0; G.uShOn.value = 1; G.uRay.value = 1; G.uL1c.value.w = 0; G.uRg.value.set(zt[0], zt[1], 9 * (1 - Math.exp(-max(0, fa - 0.45) / 0.5)), fa >= 0.45 ? 2.2 * zap : 0); G.uL2.value.set(HOME[0], gy0, HOME[2], 1.7 + 0.5 * p2); G.uL2c.value.w = 0.35 + 0.25 * pu + 0.5 * fk + 0.4 * p2;
      if (zap > 0.02 || chg > 0) { G.uL1.value.set(zt[0], gh(zt[0], zt[1]), zt[1], 2.6); G.uL1c.value.set(0.75, 0.42, 1, 1.4 * max(chg * 0.6, zap)); }
      /* steinene: løftes mens stedet lader, slippes i slaget; i raseriet henger de */
      setRocks(S, (q, i) => { if (!q.near) return null; const dz = Math.hypot(q.p[0] - zt[0], q.p[2] - zt[1]), kz = Math.exp(-dz / 3.2), up = (0.3 + 0.7 * rnd(i, 81)) * (0.9 * kz * (chg > 0 ? sm5(chg) : fa >= 0.45 ? max(0, 1 - (fa - 0.45) * (fa - 0.45) * 9) : 0) + p2 * (0.35 + 0.25 * sin(TAU * t / (3.1 + rnd(i, 85)) + i)));
        return up > 0.001 ? { p: [q.p[0], q.p[1] + up, q.p[2]], a: up * 1.6 } : null; });
      shadow(S, [HOME[0] - 1.5, 0.5, HOME[2] + 2]);
      S.hp.visible = hk > 0.02; if (h && S.hp.visible) { S.hp.position.set(h[0], gh(h[0], h[1]), h[1]); S.hp.material.uniforms.uT0.value = t - h[2]; }
      S.fp.visible = fa >= 0.45 && fa < 4.6; if (S.fp.visible) { S.fp.position.set(zt[0], gh(zt[0], zt[1]), zt[1]); S.fp.material.uniforms.uT0.value = t - (fa - 0.45); }
      S.zap = zap; S.fk = fk; S.chg = chg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, p2 = As.p2, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, pu = S3.pu || 0, vio = C.blend('#c9a8ff', '#ff8a9a', p2);
      /* Lyset på figurene: én hard sol fra venstre, fyll fra bakken, og en blå rand fra jorda bak; krystallens lys nedenfra når stedet slår til */
      C.lightSet({ amb: '#8a8c98', sat: 1, lift: '#06060c', lights: [{ col: '#fff4e4', a: 0.5, h: 0.55 }, { col: vio, a: 0.1 + 0.12 * pu + 0.35 * fk + 0.3 * zap, h: 0.35 }], rim: [{ col: '#fff2e0', dx: ASJ ? 1 : -1, dy: ASJ ? 0.35 : -0.35, a: 0.75 }, { col: '#86b4ff', dx: 0.4, dy: -1, a: 0.3 }],   /* asj (ar1): solranden fra venstre, der sola står (SUN); dx, dy er retningen lyset går (før dx -1, dy -0,35: randen lå på høyre side, i skyggen) */
        me: { amb: '#8a8c98', sat: 1, lights: [{ col: '#fff4e4', a: 0.45, h: 0.6, top: 1 }, { col: vio, a: 0.5 * zap + 0.2 * chg, h: 0.4 }], rim: [{ col: '#fff2e0', dx: ASJ ? 1 : -1, dy: ASJ ? 0.4 : -0.4, a: 0.7 }] } });   /* asj (ar1): også din egen får solranden fra venstre */
      C.contact(As.foe[0] + 16, As.foe[1] + 8, 54 * As.fk, { a: 0.6, col: '#000000', sy: 0.14 }); C.contact(As.me[0] + 22, As.me[1] - 3, 60 * As.mk, { a: 0.6, col: '#000000', sy: 0.18 });
      P.bloom = 0.42 + 0.15 * fk + 0.25 * zap; P.bloomT = 0.66; P.vig = MORK() ? 0.5 : 0.42; P.vigc = '#020206'; P.grain = 0; if (zap > 0.5) P.sh = (P.sh || 0) + 1.4 * zap; } });
})();
