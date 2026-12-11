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

  /* ---------- Målene ---------- */
  const SUN = nrm([-0.84, 0.44, -0.16]), SUNO = nrm([-0.62, 0.5, 0.5]), SUNO2 = nrm([-0.78, 0.5, -0.05]);   /* retningen MOT sola: på månen, og i bildene i bane */
  const EYAW = 0.10, EEL = 0.2, ER = 0.13, EDIR = dirOf(EYAW, EEL), SKYR = 700;   /* jorda på månens himmel (radius i radianer: rundt åtte ganger for stor, med vilje) */
  const CR = 20, CD = 3.8, RIM = 1.3, FH = 2.3, SC = FH / 4.2, WY = 2.53 * SC;   /* krateret; figurens høyde og skala; WY = midjen over føttene */
  const FP = [0, 3.4, 4.5];   /* der trekanten brister og kroppen bygges (midjens plass) */
  const HOME = [1.15, 0, 4.2], HYAW = -0.8;   /* der han står når han brøler, vendt mot din Pokémon nede til venstre */
  const CRY = { deoxys: [0, 2.98, 0.26], deoxys_defense: [0, 3.105, 0.37], deoxys_attack: [0, 2.977, 0.2] };   /* krystallen i hver modell (målt) */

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
  const GRF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSun, uSunC, uFill; uniform sampler2D tSh; uniform mat4 uSM; uniform vec4 uL1, uL1c, uL2, uL2c, uRg, uRs; uniform float uShOn, uRay, uAlb;
${CO}
${CRAT}
void main(){ vec2 w = vW.xz; float r = length(w), e = .4; float n0 = fbm(w * .21), nx = fbm((w + vec2(e, 0.)) * .21), nz = fbm((w + vec2(0., e)) * .21);
  vec3 N = normalize(normalize(vN) + vec3(n0 - nx, 0., n0 - nz) * 1.5), V = normalize(cameraPosition - vW);
  float ci = max(dot(N, uSun), 0.), ce = max(dot(N, V), .03), I = mix(ci, 2. * ci / (ci + ce), .6);
  /* skyggen fra kraterkanten: marsj mot sola over profilen, og så finere rundt det høyeste punktet (ellers blir skyggekanten trappetrinn) */
  float sh = -9., sb = 1.2; vec3 p = vW + vec3(0., .04, 0.); for (int i = 0; i < 24; i++) { float s = i < 8 ? .3 * float(i + 1) : 2.4 + 1.1 * float(i - 7); vec3 q = p + uSun * s; float f = crat(q.xz) - q.y; if (f > sh) { sh = f; sb = s; } }
  float hh = .6; for (int i = 0; i < 5; i++) { for (int j = -1; j <= 1; j += 2) { float s = max(sb + float(j) * hh, .05); vec3 q = p + uSun * s; float f = crat(q.xz) - q.y; if (f > sh) { sh = f; sb = s; } } hh *= .5; }
  sh = smoothstep(0., .1, sh);
  vec4 q4 = uSM * vec4(vW, 1.); vec2 s2 = q4.xy * .5 + .5; float fs = (uShOn > .5 && s2.x > 0. && s2.x < 1. && s2.y > 0. && s2.y < 1.) ? step(.5, texture2D(tSh, s2).a) : 0.;
  float lit = I * (1. - sh) * (1. - fs);
  float alb = mix(.30, .47, fbm(w * .045 + 7.)) * (.9 + .2 * vn(w * 1.3)); vec3 v = voro(w * .35); alb *= 1. - .16 * smoothstep(.16, .05, v.x) * step(.55, v.z);
  /* småkratre som groper med egen skygge (bare i lyset: en grop per celle, ulik størrelse) */
  { vec2 gp = w * .42, gi = floor(gp), gf = fract(gp); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 gg = vec2(float(x), float(y)), o = h22(gi + gg + 5.3), rr = gg + .2 + .6 * o - gf; float sz = .05 + .2 * h21(gi + gg + 9.1) * h21(gi + gg + 1.7), d = length(rr) / sz;
      if (d < 1.5 && h21(gi + gg + 3.3) > .4) { float k = d < 1. ? d : -(1.5 - d) * 2.; lit *= 1. + .7 * k * dot(normalize(rr + 1e-4), uSun.xz) * step(.001, lit); } } }
  alb *= .95 + .1 * vn(w * 5.3) + .04 * vn(w * 17.);
  float ang = atan(w.y, w.x), ray = pow(vn(vec2(ang * 6.5, 1.3)), 3.) * smoothstep(${(CR * 0.95).toFixed(1)}, ${(CR * 1.25).toFixed(1)}, r) * exp(-(r - ${CR.toFixed(1)}) / 60.);
  alb += .2 * ray * uRay; alb *= mix(.7, 1., smoothstep(${(CR * 0.3).toFixed(1)}, ${(CR * 0.95).toFixed(1)}, r) * (.75 + .25 * uRay) + .25 * (1. - uRay));
  vec3 base = vec3(alb) * vec3(1.02, 1., .96), col = base * uAlb * (uSunC * lit + uFill * (.75 + .25 * N.y));
  float d1 = distance(vW, uL1.xyz), d2 = distance(vW, uL2.xyz);
  col += base * (uL1c.rgb * uL1c.a * exp(-d1 * d1 / (uL1.w * uL1.w)) + uL2c.rgb * uL2c.a * exp(-d2 * d2 / (uL2.w * uL2.w)));
  /* kraften som går ut langs bakken (brølet, og når kroppen står ferdig): en ring av lys i støvet, bredere jo lenger ut */
  if (uRg.w > 0.) { float rd = length(vW.xz - uRg.xy) - uRg.z, rw = .22 + .07 * uRg.z; col += base * vec3(.78, .5, 1.) * uRg.w * (exp(-rd * rd / (rw * rw)) + .25 * exp(-rd * rd / (rw * rw * 9.)) * step(rd, 0.)); }
  if (uRs.w > 0.) { float rd = length(vW.xz - uRs.xy) - uRs.z, rw = .22 + .07 * uRs.z; col += base * vec3(1., .3, .14) * uRs.w * (exp(-rd * rd / (rw * rw)) + .25 * exp(-rd * rd / (rw * rw * 9.)) * step(rd, 0.)); }   /* slaget (runde 2): rødt */
  gl_FragColor = vec4(col, 1.); }`;

  /* ---------- Jorda (3D, mykt): dag og natt med skumringsbelte, skyer, byene som tynne nett på nattsiden, og en hårfin rand ---------- */
  const F3 = 'float f3(vec3 p){ return vn3(p) * .5 + vn3(p * 2.03 + 11.) * .27 + vn3(p * 4.1 + 23.) * .15 + vn3(p * 8.3 + 37.) * .08; }';
  const EAF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSunE; uniform float uCity, uExpE;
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
  lit += vec3(1., .72, .36) * net * smoothstep(.5, .545, cont) * (1. - cl) * (1. - day) * .6 * uCity + vec3(.016, .026, .055) * (1. - day);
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
  /* Formbyttet (svevende.md 25–26: cellene som stilles om, glitchen bare inne i figuren og aldri over ansiktet): figurens egne materialer får et kutt i celler på
     skjermen. Den gamle formen mister cellene og den nye får dem (uCell.x 0 → 1), nedenfra og opp; over uCell.w (hodet) byttes alt på én gang, midt i. */
  const CELL = 'uniform vec4 uCell; uniform vec2 uCellB; void main(){ if (uCell.x > -.5) { float ch = voro(gl_FragCoord.xy / uCell.z).z; ch = mix(ch, clamp((vW.y - uCellB.x) / uCellB.y, 0., 1.), .45); if (vW.y > uCell.w) ch = .5; bool con = ch < uCell.x; if (uCell.y < .5 ? con : !con) discard; }';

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
  const NY = () => !GM('hopp'), ARM = () => !GM('arm'), REV = () => !GM('rev'), LYS = () => !GM('lys');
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
    Q.TEN.map((b, i) => [b, -0.6 + i * 1.5, 7, 1.3 + 0.2 * i]), [[Q.BUILT, 0.3, 9, 2.0], [FQ[0], -1.0, 8, 1.4], [FQ[1], 1.2, 8, 1.8], [FQ[2], 0, 9, 2.3], [Q.ROAR, 0.6, 14, 3.2], [Q.ROAR + 0.35, -2.4, 14, 2.4]]).sort((a, b) => a[0] - b[0]);
  const CALLSG = mkCalls(HOPT.map((h, i) => [h[1], 0.4 + i * 1.3, 5, 0.5 + 0.06 * i])), CALLSGG = mkCalls(HOPT.map((h, i) => [h[1], 0.4 + i * 1.3, 5, 0.5 + 0.06 * i]), QG.FORM), CALLSN = mkCalls(KL.map((k, n) => [k.tp, 0.4 + n * 1.3, 5, n < 4 ? 0.5 : n < 9 ? 0.14 : 0.4])), CALLS4 = mkCalls(K4.map((k, n) => [k.ld, 0.4 + n * 1.3, 5, n < 4 ? 0.5 : n < 9 ? 0.14 : 0.4]));
  const pwr = t => { const a = t - Q.BURST; return a > 0.06 && a < 0.62 ? 0 : 1; };   /* strømbruddet: byene og nordlyset på jorda er også borte et halvt sekund */

  /* ---------- Figuren: tre former i samme rot. Posene skrives i figurens egne akser (X.rig: X venstre, Y opp, Z fram), og fjærene lager bevegelsen ---------- */
  /* TLk: fra nøkkel til nøkkel med myk overgang ([tid, verdier, varighet]); selve bevegelsen (overskudd, etterslep) kommer av fjærene som følger dette */
  const TLk = (t, keys) => { const v = keys[0][1].slice(); for (let i = 1; i < keys.length; i++) { const tk = keys[i][0]; if (t <= tk) break; const sp = keys[i][1], w = sm5((t - tk) / (keys[i][2] || 0.6)); for (let j = 0; j < v.length; j++) v[j] += (sp[j] - v[j]) * w; } return v; };
  const memo = fn => { let mt = NaN, mv = null; return t => { if (t !== mt) { mt = t; mv = fn(t); } return mv; }; };
  const gy0 = gh(HOME[0], HOME[2]);
  /* Formsettet (del 5): alt som følger formbyttenes tider, bygget én gang per utgave (Q = filmens tider; QG = runde 4, nøkkelen gform), så nøkkelen virker mens filmen går. */
  const FSET = Q => {
  /* Kroppen: [ryggen fram, ryggen dreid, ryggen krenget, hodet ned, hodet dreid, venstre lår (minus = fram), høyre lår, venstre kne, høyre kne, beina ut] */
  const BN = [[Q.TEN[0] - 1, [0.1, 0, 0, 0.2, 0, 0.05, 0.05, 0, 0, 0.22]], [Q.BURST + 0.5, [0.5, 0, 0, 0.5, 0, -1.05, -0.95, 1.5, 1.35, -0.05], 1.7],
    [Q.BUILT - 0.13, [-0.16, 0, 0, -0.12, 0.1, -0.1, 0.05, 0.2, 0.1, -0.2], 0.3], [Q.BUILT + 0.7, [0.06, 0.05, 0, 0.02, 0.24, -0.34, -0.08, 0.62, 0.22, -0.3], 1.5],
    [Q.FORM[0] - 0.3, [0.24, 0, 0, 0.16, 0.1, -0.7, -0.5, 1.1, 0.9, -0.2], 0.26], [Q.FORM[1] - 0.05, [-0.1, 0, 0, -0.06, 0.1, -0.1, 0.02, 0.2, 0.1, -0.05], 0.24], [Q.FORM[1] + 0.5, [0.05, -0.08, 0, 0.04, 0.2, -0.22, -0.06, 0.4, 0.16, -0.22], 0.9]];
  const BD = [[Q.FORM[0] - 0.5, [0.1, 0, 0, 0.04, 0.1, -0.3, -0.2, 0.5, 0.4, 0.05]], [Q.FORM[0], [0.2, 0, 0, 0.14, 0.12, -0.62, -0.5, 1.0, 0.86, -0.12], 0.22], [Q.FORM[1] - 0.26, [0.02, 0, 0, 0, 0.1, -0.3, -0.2, 0.5, 0.4, 0.05], 0.24]];
  const BA = [[Q.FORM[2] - 0.5, [-0.05, 0, 0, 0, 0.12, -0.1, -0.05, 0.16, 0.1, 0.05]], [Q.FORM[2] + 0.22, [0.3, 0.1, 0, 0.06, 0.1, -0.74, -0.46, 1.14, 0.82, 0.12], 0.4],
    [Q.ROAR - 0.05, [-0.36, -0.12, 0.04, -0.2, 0.16, -0.16, 0.2, 0.42, 0.5, 0.26], 0.1], [Q.ROAR + 1.25, [-0.04, 0, 0, 0, 0.14, -0.3, -0.04, 0.56, 0.24, 0.12], 1.5]];
  /* Tentaklene: [høyden på retningen, fram (pluss), krumning per ledd opp, krumning per ledd fram, spiralens utslag]. A er den øvre tråden, B den nedre. */
  const NA = [[Q.TEN[0] - 1, [0.3, 0.3, 0.62, 0.1, 0]], [Q.TEN[0], [0.42, 0.22, 0.1, 0.05, 0], 0.9], [Q.TEN[2] + 0.5, [0.55, 0.05, 0.03, 0, 0], 1.0], [Q.BURST, [0.8, -0.36, 0.05, -0.05, 0], 0.22],
    [Q.BURST + 0.9, [0.52, 0.1, 0.06, 0.03, 0.08], 1.6], [Q.BUILT - 1.35, [-0.45, 0.72, 0.15, 0.05, 0], 1.0], [Q.BUILT - 0.11, [0.2, -0.12, 0.02, -0.02, 0], 0.3], [Q.BUILT + 0.75, [-0.9, 0.12, 0.03, 0, 0.42], 1.7],
    [Q.FORM[0] - 0.3, [-1.15, 0.5, -0.02, 0.03, 0.4], 0.26], [Q.FORM[1] - 0.05, [-0.3, -0.1, 0, 0, 0.42], 0.22], [Q.FORM[1] + 0.45, [-0.85, 0.12, 0.03, 0, 0.42], 0.9]];
  const NB = [[Q.TEN[0] - 1, [-0.2, 0.3, -0.62, 0.1, 0]], [Q.TEN[1], [-0.12, 0.2, -0.1, 0.04, 0], 0.9], [Q.TEN[2] + 0.5, [0.03, 0.05, -0.03, 0, 0], 1.0], [Q.BURST, [-0.5, -0.3, -0.05, -0.05, 0], 0.22],
    [Q.BURST + 0.9, [-0.3, 0.12, -0.06, 0.03, 0.08], 1.6], [Q.BUILT - 1.35, [-0.9, 0.68, 0.1, 0.05, 0], 1.0], [Q.BUILT - 0.11, [-0.14, -0.1, -0.02, -0.02, 0], 0.3], [Q.BUILT + 0.75, [-0.9, 0.12, 0.03, 0, 0.42], 1.7],
    [Q.FORM[0] - 0.3, [-1.15, 0.5, -0.02, 0.03, 0.4], 0.26], [Q.FORM[1] - 0.05, [-0.3, -0.1, 0, 0, 0.42], 0.22], [Q.FORM[1] + 0.45, [-0.85, 0.12, 0.03, 0, 0.42], 0.9]];
  const DA = [[Q.FORM[0] - 0.5, [-0.4, 0, 0, 0, 0]], [Q.FORM[0] + 0.02, [-1.2, 0.85, -0.02, 0.035, 0], 0.2], [Q.FORM[1] - 0.26, [-0.8, 0.4, 0, 0.01, 0], 0.24]];
  const AA = [[Q.FORM[2] - 0.5, [-0.3, 0.2, 0, 0, 0]], [Q.FORM[2] + 0.02, [0.5, -0.2, -0.04, -0.03, 0], 0.2], [Q.ROAR - 0.34, [0.2, 0.55, 0.2, 0.1, 0], 0.26], [Q.ROAR - 0.04, [0.72, -0.62, -0.05, -0.06, 0], 0.09], [Q.ROAR + 1.2, [0.26, -0.2, -0.03, 0.02, 0], 1.6]];
  const AB = [[Q.FORM[2] - 0.5, [-0.5, 0.2, 0, 0, 0]], [Q.FORM[2] + 0.02, [-0.25, -0.35, 0.03, -0.03, 0], 0.2], [Q.ROAR - 0.34, [-0.5, 0.5, -0.18, 0.1, 0], 0.26], [Q.ROAR - 0.04, [-0.06, -0.66, 0.04, -0.06, 0], 0.09], [Q.ROAR + 1.2, [-0.42, -0.15, 0.03, 0.02, 0], 1.6]];
  /* En tråd: retningen (høyde, fram) per ledd som en fjærkjede (roten leder, tuppen henger etter og slår forbi), sakte drift så ingenting står stille */
  const strand = (keys, t0, sd, o) => { const spec = memo(t => { const q = TLk(t, keys); q[0] += 0.05 * sin(TAU * t / (5.3 + sd) + sd * 2.1); q[1] += 0.045 * sin(TAU * t / (6.9 - 0.5 * sd) + sd); return q; });
    const ch = X.chain(Object.assign({ n: 10, t0, f: 1.5, fo: 0.9, z: 0.6, drive: t => { const q = spec(t); return [q[0], q[1], 0]; }, pose: (t, i) => { if (!i) return null; const q = spec(t); return [q[2], q[3], 0]; } }, o || {}));
    return t => { const d = ch.at(t), q = spec(t), out = []; let el = q[0], az = q[1]; for (let k = 0; k < 10; k++) { el += (k ? q[2] : 0) + d[k][0]; az += (k ? q[3] : 0) + d[k][1]; out.push([el, az]); } out.hx = q[4]; return out; }; };
  const body = (keys, t0, f) => X.follow(t => TLk(t, keys), { f: f || 1.4, z: 0.6, t0 });
  const ST = { nA: [strand(NA, Q.TEN[0] - 1, 0), strand(NA, Q.TEN[0] - 1, 1)], nB: [strand(NB, Q.TEN[0] - 1, 2), strand(NB, Q.TEN[0] - 1, 3)], d: [strand(DA, Q.FORM[0] - 0.5, 4, { f: 1.9, z: 0.7 }), strand(DA, Q.FORM[0] - 0.5, 5, { f: 1.9, z: 0.7 })],
    aA: [strand(AA, Q.FORM[2] - 0.5, 6, { f: 2.3, fo: 0.92, z: 0.5 }), strand(AA, Q.FORM[2] - 0.5, 7, { f: 2.3, fo: 0.92, z: 0.5 })], aB: [strand(AB, Q.FORM[2] - 0.5, 8, { f: 2.3, fo: 0.92, z: 0.5 }), strand(AB, Q.FORM[2] - 0.5, 9, { f: 2.3, fo: 0.92, z: 0.5 })] };
  const BODY = { n: body(BN, Q.TEN[0] - 1), d: body(BD, Q.FORM[0] - 0.5, 1.7), a: body(BA, Q.FORM[2] - 0.5, 2.4) };
  /* Runde 3. ARM (før bristen): armene og beina ligger sammenrullet i kjernen og ruller seg ut FORAN flaten, ett par per slag: de øvre opp og ut, de nedre ned og ut,
     og beina brettes ned. Roten ligger 0,3 m foran trekanten (rootAt), så hele armen synes mot den glødende flaten, ikke bare tuppen bak kanten.
     REV (rundt første bilde): han henger sammenfoldet med hodet bøyd når bildet kommer, hodet løftes, og så åpner armene seg ut og opp (silhuetten blir størst ETTER
     slaget og holdes, i stedet for at den er størst i klippet og siger sammen). */
  const mid = (L, i, n, rows) => L.slice(0, i).concat(rows, L.slice(i + n));
  const VAR = [0, 1, 2, 3].map(m => { if (!m) return { nA: ST.nA, nB: ST.nB, n: BODY.n }; let na = NA, nb = NB, bn = BN;
    if (m & 2) { na = mid(na, 5, 3, [[Q.BUILT - 1.7, [-0.7, 0.6, 0.12, 0.05, 0.1], 0.7], [Q.BUILT - 1.0, [-1.05, 0.3, 0.05, 0.03, 0.3], 0.6], [Q.BUILT + 0.75, [0.22, -0.05, 0.035, 0, 0.42], 1.7]]);
      nb = mid(nb, 5, 3, [[Q.BUILT - 1.7, [-1.0, 0.55, 0.08, 0.05, 0.1], 0.7], [Q.BUILT - 1.0, [-1.25, 0.28, 0.03, 0.03, 0.3], 0.6], [Q.BUILT + 0.75, [-0.4, -0.03, 0.03, 0, 0.42], 1.7]]);
      bn = mid(bn, 2, 2, [[Q.BUILT - 0.9, [0.22, 0, 0, 0.45, 0, -0.35, -0.3, 0.7, 0.6, -0.1], 0.6], [Q.BUILT + 0.3, [-0.1, 0.04, 0, -0.1, 0.2, -0.3, -0.08, 0.55, 0.2, -0.28], 1.6]]); }
    if (m & 1) { na = mid(na, 0, 3, [[Q.TEN[0] - 1, [0.9, 0.9, 0.55, 0.25, 0]], [Q.TEN[0], [0.85, 0.2, 0.07, 0.03, 0.22], 1.0], [Q.TEN[2] + 0.5, [0.72, 0.12, 0.045, 0, 0.26], 1.0]]);
      nb = mid(nb, 0, 3, [[Q.TEN[0] - 1, [-0.7, 0.9, -0.55, 0.25, 0]], [Q.TEN[1], [-0.5, 0.2, -0.07, 0.03, 0.22], 1.0], [Q.TEN[2] + 0.5, [-0.42, 0.12, -0.045, 0, 0.26], 1.0]]);
      bn = mid(bn, 0, 1, [[Q.TEN[0] - 1, [0.1, 0, 0, 0.2, 0, -1.5, -1.4, 2.2, 2.1, 0.1]], [Q.TEN[2], [0.1, 0, 0, 0.2, 0, -0.12, -0.06, 0.3, 0.2, 0.2], 1.1]]); }
    return { nA: [strand(na, Q.TEN[0] - 1, 0), strand(na, Q.TEN[0] - 1, 1)], nB: [strand(nb, Q.TEN[0] - 1, 2), strand(nb, Q.TEN[0] - 1, 3)], n: body(bn, Q.TEN[0] - 1) }; });
  const vr = () => VAR[(ARM() ? 1 : 0) | (REV() ? 2 : 0)], ZARM = 0.3;
  /* Roten (føttenes plass og dreiningen): [x, y, z, dreining]. Han svever til han lander ved brølet. */
  const ROOT = X.follow(t => TLk(t, [[Q.BURST - 1, [FP[0], FP[1] - WY, FP[2], 0]], [Q.BUILT + 0.6, [FP[0], FP[1] - WY + 0.12, FP[2], 0.08], 2.0], [Q.FORM[1] + 0.05, [0.8, 0.5, 4.3, -0.42], 1.5], [Q.FORM[2] + 0.02, [HOME[0], gy0, HOME[2], HYAW], 0.5]]), { f: 1.3, z: 0.85, t0: Q.BURST - 1 });
  const hoverK = t => 1 - sm5(seg(t, Q.FORM[2] - 0.1, Q.FORM[2] + 0.45));
  const rootAt = t => { const za = ARM() ? ZARM * (1 - seg(t, Q.BURST, Q.BURST + 0.35)) : 0; if (t < Q.BURST) { const p = triPos(t); return [p[0], p[1] - WY, p[2] + za, 0]; } const r = ROOT(t), h = hoverK(t), ph = TAU * t / 4.2;
    return [r[0] + 0.035 * cos(ph) * h, max(r[1], gy0 * (1 - h)) + (0.055 * sin(ph) + 0.02 * sin(ph * 0.43 + 1)) * h, r[2] + za, r[3] + 0.03 * sin(ph * 0.5) * h]; };
  /* Veksten (bare Normal): midjen (kroppen) er klemt sammen inne i trekanten, og trådene vokser ut av den, ett par per slag; så bygges kroppen fram til BUILT */
  const grow = t => ({ w: mix(0.02, 1, sm5(seg(t, Q.BURST + 0.9, Q.BUILT - 0.5))), a: eo(seg(t, Q.TEN[0], Q.TEN[0] + (ARM() ? 1 : 0.75))), b: eo(seg(t, Q.TEN[1], Q.TEN[1] + (ARM() ? 1 : 0.75))), l: eo(seg(t, Q.TEN[2], Q.TEN[2] + (ARM() ? 1 : 0.75))) });
  /* Formene i tiden: hvem som synes, og cellene som stilles om rundt hvert bytte */
  const SWAP = [[Q.FORM[0], 'n', 'd', 0.1, 0.14], [Q.FORM[1], 'd', 'n', 0.1, 0.15], [Q.FORM[2], 'n', 'a', 0.06, Q.P2 == null ? 0.12 : Q.P2]];   /* det siste: hodet bytter på bildet etter klippet (før: to bilder etter) */
  const formAt = t => { for (let i = 0; i < 3; i++) { const [tf, a, b, pre, post] = SWAP[i]; if (t < tf - pre) return { on: a, p: -1 }; if (t < tf + post) return { on: a, to: b, p: seg(t, tf - pre, tf + post), i }; } return { on: 'a', p: -1 }; };
    return { ST, BODY, vr, rootAt, grow, formAt }; };
  const FSN = FSET(Q); let FSG = null; const fs = () => GM('form') ? (FSG || (FSG = FSET(QG))) : FSN;
  const vr = () => fs().vr(), rootAt = t => fs().rootAt(t), grow = t => fs().grow(t), formAt = t => fs().formAt(t);

  const KF1 = nrm([-0.78, 0.44, 0.34]), KF2 = nrm([-0.9, 0.42, 0.06]);   /* figurens nøkkellys: runde 1 (sola dreid mot kameraet) og runde 3 (sola fra siden: halve kroppen i skygge, med jordas blå kant) */
  const feel = (side, s) => Array.from({ length: 10 }, (_, k) => side + 'Feeler' + s + (k + 1));
  const mkFig = (T, S, name, key, o) => { const gl = K.model(name); if (!gl) throw new Error(name + '.glb mangler i pakken');
    const f = K.figure(gl, o || {}); f.key = key; f.rg = X.rig(f); f.root.scale.setScalar(SC); f.root.visible = false; S.scene.add(f.root); S.figs.push(f);
    f.cell = { uCell: K.uv(new T.Vector4(-1, 0, 13, 1e4)), uCellB: K.uv(new T.Vector2(0, 2.3)) };
    for (const m in f.mats) { const mt = f.mats[m]; if (mt.fragmentShader.indexOf('uCell') < 0) { mt.fragmentShader = mt.fragmentShader.replace('void main(){', CELL); mt.uniforms.uCell = f.cell.uCell; mt.uniforms.uCellB = f.cell.uCellB; mt.needsUpdate = true; } }
    /* krystallen følger ryggen: plassen i ryggbenets egne mål */
    f.root.updateMatrixWorld(true); const sp = f.bones.Spine; f.cr0 = new T.Vector3(...CRY[name]).applyMatrix4(f.root.matrixWorld); sp.worldToLocal(f.cr0);
    f.cry = v => sp.localToWorld((v || new T.Vector3()).copy(f.cr0));
    f.W = f.bones.Hips.parent; let a = f.bones.LThigh.parent; while (a && a !== f.W) a = a.parent; f.legW = !!a; f.dv = Array.from({ length: 10 }, () => new T.Vector3()); f.dw = Array.from({ length: 10 }, () => new T.Vector3());
    f.set('uStoneC', '#8c8a86'); f.set('uKf', KF1); return f; };   /* uKf: nøkkellyset på ham er sola dreid litt mot kameraet, så forsiden aldri blir kullsvart (skyggene på bakken følger sola) */
  /* Retningen til ett ledd: (høyde, fram) i kroppens ramme, pluss spiralen (to tråder som tvinner seg om hverandre: Normal Formes kjennetegn) */
  const aim = (v, sd, el, az, hx, ph) => { const ce = cos(el), se = sin(el), ca = cos(az), sa = sin(az), c = hx ? hx * cos(ph) : 0, s = hx ? hx * sin(ph) : 0;
    return v.set(sd * (ce * ca - se * ca * c - sa * s), se + ce * c, ce * sa - se * sa * c + ca * s).normalize(); };   /* høyre side er venstre speilet */
  const setStrand = (f, side, s, ang, t, off, dv) => { const sd = side === 'L' ? 1 : -1, hx = ang.hx || 0; for (let k = 0; k < 10; k++) aim(dv[k], sd, ang[k][0], ang[k][1], hx * min(1, k / 1.5), off + k * 1.3 - t * 0.45); f.rg.chain(feel(side, s), dv); };
  const AXX = [1, 0, 0], AXY = [0, 1, 0], AXZ = [0, 0, 1];
  const poseFig = (S, f, t) => { const { ST, BODY } = fs(), T = S.T, rg = f.rg.reset(), b = (f.key === 'n' ? vr().n : BODY[f.key])(t), V = a => new T.Vector3(a[0], a[1], a[2]), br = sin(TAU * t / 4.2), k = f.key;
    const lr = (n, ax, aL, aR) => { rg.rot('L' + n, V(ax), aL); rg.rot('R' + n, new T.Vector3(ax[0], -ax[1], -ax[2]), aR == null ? aL : aR); };
    rg.rot('Spine', V(AXY), b[1]).rot('Spine', V(AXX), b[0] + 0.03 * br).rot('Spine', V(AXZ), b[2] + 0.015 * sin(TAU * t / 9.7));
    rg.rot('Neck', V(AXY), b[4] * 0.4).rot('Neck', V(AXX), b[3] * 0.4 - 0.4 * (b[0] + 0.03 * br)); rg.rot('Head', V(AXY), b[4] * 0.6).rot('Head', V(AXX), b[3] * 0.6 - 0.25 * b[0]);
    lr('Thigh', AXZ, b[9]); rg.rot('LThigh', V(AXX), b[5] + 0.04 * sin(TAU * t / 5.9)); rg.rot('RThigh', V(AXX), b[6] + 0.04 * sin(TAU * t / 6.7 + 2)); rg.rot('LLeg', V(AXX), b[7] - 0.03 * br); rg.rot('RLeg', V(AXX), b[8] + 0.03 * br);
    if (k === 'n') { const v = vr(); ['L', 'R'].forEach((sd, i) => { setStrand(f, sd, 'A', v.nA[i](t), t, i * 1.3, f.dv); setStrand(f, sd, 'B', v.nB[i](t), t, i * 1.3 + PI, f.dw); }); }
    else if (k === 'd') { lr('Shoulder', AXZ, 0.05 * br); ['L', 'R'].forEach((sd, i) => { const a = ST.d[i](t); setStrand(f, sd, 'A', a, t, 0, f.dv); setStrand(f, sd, 'B', a, t, 0, f.dw); }); }
    else { ['L', 'R'].forEach((sd, i) => { setStrand(f, sd, 'A', ST.aA[i](t), t, 0, f.dv); setStrand(f, sd, 'B', ST.aB[i](t), t, 0, f.dw); }); }
    /* veksten settes etter dreiningene (rg.post): midjen klemt sammen, og trådene i full størrelse ut av den */
    const g = k === 'n' && t < Q.BUILT ? grow(t) : null;
    rg.post = () => { const w = g ? g.w : 1, B = f.bones; f.W.scale.setScalar(w); if (k !== 'n') return;
      for (const sd of ['L', 'R']) { B[sd + 'FeelerA1'].scale.setScalar(g ? max(0.001, g.a) / w : 1); B[sd + 'FeelerB1'].scale.setScalar(g ? max(0.001, g.b) / w : 1); B[sd + 'Thigh'].scale.setScalar(g ? max(0.001, g.l) / (f.legW ? w : 1) : 1); } }; };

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
      uL1: K.uv(V4(0, -99, 0, 1)), uL1c: K.uv(V4(1, 0.12, 0.06, 0)), uL2: K.uv(V4(0, -99, 0, 1)), uL2c: K.uv(V4(0.72, 0.4, 1, 0)), uRg: K.uv(V4(0, 0, 0, 0)), uRs: K.uv(V4(0, 0, 0, 0)), uAlb: K.uv(1) };
    S.ground = new T.Mesh(geo, K.shader(VSD, GRF, S.GU)); S.ground.frustumCulled = false; S.scene.add(S.ground);
    /* himmelen: jorda med randen og nordlyset, på en kule som følger kameraet (ingen parallakse); i bane flyttes den dit bildet trenger den */
    S.sky = new T.Group(); S.scene.add(S.sky);
    const sg = new T.SphereGeometry(1, 72, 44), pole = nrm([0.12 + 0.3 * -SUN[0], 0.86, 0.42]), pu = nrm(cross(pole, [0, 0, 1])), pv = cross(pole, pu);
    S.EU = { uSunE: K.uv(new T.Vector3(...SUN)), uCity: K.uv(1), uExpE: K.uv(1), uPole: K.uv(new T.Vector3(...pole)), uPu: K.uv(new T.Vector3(...pu)), uPv: K.uv(new T.Vector3(...pv)), uAur: K.uv(new T.Vector3(0.3, 0, 0)), uCall: K.uv([V4(0, 0, 1, 0), V4(0, 0, 1, 0), V4(0, 0, 1, 0), V4(0, 0, 1, 0)]) };
    S.earth = new T.Group(); const em = new T.Mesh(sg, K.shader(VSD, EAF, S.EU)); em.rotation.set(0.5, 2.3, 0.2); S.earth.add(em);
    const shell = (fs, sc, red) => { const m = new T.Mesh(sg, K.shader(VSD, fs, Object.assign({ uRed: K.uv(red) }, S.EU), K.blend.add())); m.scale.setScalar(sc); m.renderOrder = 3; S.earth.add(m); return m; };
    shell(EHF, 1.025, 0); shell(AUF, 1.03, 0); shell(AUF, 1.062, 1); S.earth.traverse(q => { q.frustumCulled = false; }); S.sky.add(S.earth);
    /* trekanten */
    S.triM = K.shader(VSD, TRF, { uId: K.uv(203), uHot: K.uv(0), uLitK: K.uv(1), uHotC: K.uv(K.u3('#ff2a12')) }, { side: T.DoubleSide }); S.triM2 = K.shader(VSD, TRF2, S.triM.uniforms, { side: T.DoubleSide }); S.tri = new T.Mesh(tablet(T), S.triM); S.tri.layers.set(1); S.tri.frustumCulled = false; S.tri.rotation.order = 'YXZ'; S.scene.add(S.tri);
    /* steinene (figurens piksler: de kaster skygge og løftes av kraften) */
    S.rocks = K.shards(ROCKS.length, i => ({ p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], s: rnd(i, 3), z: 1 }), { c: '#8f8b86', grey: 0.9, sy: 0.72, id: 202, seed: 4 }); S.scene.add(S.rocks); S.rockC = S.rocks.material.uniforms.uC.value.clone(); S.dm = new T.Object3D();
    return S; };
  /* Kampvinkelen (del 5, Opus 8.12): månens egen albedo på bakken og steinene (rundt 0,4 av det filmen ellers har), og jordas kant sterkere på ham. Standard (Jazz 8.12: «Ønsker den mørke versjonen heller.»); nøkkelen kamplys gir den lyse. */
  const MORK = () => !ord('kamplys') && !ord('gammel');
  const KAMPA = 0.42, kampLys = (S, on) => { S.GU.uAlb.value = on ? KAMPA : 1; S.rocks.material.uniforms.uC.value.copy(S.rockC).multiplyScalar(on ? KAMPA : 1); };
  const setRocks = (S, fn) => { const d = S.dm; ROCKS.forEach((q, i) => { const o = fn ? fn(q, i) : null, p = o ? o.p : q.p, a = o ? o.a : 0; d.position.set(p[0], p[1], p[2]); d.rotation.set(q.r[0] + q.sp[0] * a, q.r[1] + q.sp[1] * a, q.r[2] + q.sp[2] * a); d.scale.setScalar(q.s); d.updateMatrix(); S.rocks.setMatrixAt(i, d.matrix); }); S.rocks.instanceMatrix.needsUpdate = true; };
  /* Skyggene: omrisset av alt i figurens piksler sett fra sola (K.snap, som Darkrais skygge i dørlyset). Kalles fra kameraet, når benene er satt. */
  const shadow = (S, fo) => { const L = S.lcam; L.position.set(fo[0] + SUN[0] * 45, fo[1] + SUN[1] * 45, fo[2] + SUN[2] * 45); L.up.set(0, 1, 0); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true); K.snap(S.sh, S.scene, L, 1);
    S.GU.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };
  /* Nordlyset og jorda for tiden t */
  const earthAt = (S, t, o) => { const E = S.EU, on = []; for (const c of NY() && t < Q.RISE ? (M4() ? CALLS4 : CALLSN) : GM('form') ? CALLSGG : CALLSG) if (t >= c[0]) on.push(c);   /* fra Q.RISE er jorda som i runde 1, bilde for bilde */ const last = on.slice(-4), pw = o && o.pw != null ? o.pw : pwr(t);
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
  const camS = (S, c, fo) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.sky.updateMatrixWorld(true); if (fo) shadow(S, fo); };
  const camO = (S, c) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; };
  const live = (src, t0, seed, rig, o) => X.camLiv(src, Object.assign({ t0, rig: rig || 'kran', seed }, o || {}));
  const C1 = live(t => [0.7 * t, 0.2 * t, 0, 0.7 * t + 6 + 0.25 * t, 0.2 * t - 2, -100, 40], 0, 3, 'stativ');
  const C2 = live(t => { const u = t - Q.CUT2; return [2.2 * u, 1.2 * u, -3.5 * u, 46 + 1.5 * u, -8, -300, 40]; }, Q.CUT2, 5, 'stativ');
  const C3 = live(t => { const u = sm5(seg(t, Q.CRATER, Q.HOP + 0.4)); return [mix(-10, -7.5, u), mix(13.5, 11.5, u), mix(29, 25.5, u), 0, mix(5.6, 5.0, u), -5, 54]; }, Q.CRATER, 7, 'kran');
  const TFXG = X.follow(tt => triPosG(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFXN = X.follow(tt => tt >= Q.RISE ? HOPP[5][0] : triXZ(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFX4 = X.follow(tt => tt >= Q.RISE ? HOPP[5][0] : triXZ4(tt)[0], { f: 0.45, z: 1, t0: Q.HOP }), TFX = t => !NY() ? TFXG(t) : M4() ? TFX4(t) : TFXN(t);
  const C4 = live(t => { const u = seg(t, Q.HOP, Q.LOW); return [mix(-1.6, -0.4, u), mix(2.75, 2.5, u), mix(13.4, 12.4, u), TFX(t) * 0.22, 3.25, -2.5, 38]; }, Q.HOP, 9, 'kran');
  const C5 = live(t => { const u = sm5(seg(t, Q.LOW, Q.NAER)), p = triPos(t); return [0.5, mix(1.45, 1.7, u), mix(12.6, 12, u), 0.3 * p[0], mix(2.5, 0.8 * p[1] + 1.05, sm5(seg(t, Q.RISE, Q.CLOSE))), 0, mix(28, 31, sm5(seg(t, Q.RISE + 2, Q.CLOSE)))]; }, Q.LOW, 11, 'kran');
  const C6 = live(t => { const u = seg(t, Q.NAER, Q.BURST); return [mix(0.9, 0.4, u), FP[1] - 0.25, FP[2] + mix(6.6, 5.7, eo(u)), FP[0], FP[1] + 0.05, FP[2], 42]; }, Q.NAER, 13, 'kran');
  const C7 = live(t => { const u = sm5(seg(t, Q.BURST + 0.6, Q.BUILT)), k = 0.05 * hit(t, Q.BURST, 0.5); return [mix(-2.6, -1.6, u), mix(2.0, 2.3, u), FP[2] + mix(10.5, 7.4, u) + k * 4, FP[0], FP[1] + 0.1, FP[2], 46]; }, Q.BURST, 15, 'kran');
  const mkC8 = FQ => live(t => { const u = sm5(seg(t, Q.BUILT, FQ[0] - 0.4)); return [mix(1.75, 1.3, u), mix(1.2, 1.6, u), FP[2] + mix(6.2, 5.5, u), FP[0], FP[1] - mix(0.3, 0.15, u), FP[2], 36]; }, Q.BUILT, 17, 'kran'), C8N = mkC8(Q.FORM), C8G = mkC8(QG.FORM), C8 = t => (GM('form') ? C8G : C8N)(t);
  const mkC9 = FQ => live(t => { const u = seg(t, FQ[0] - 0.4, Q.FORM[2]), r = rootAt(t), kk = 0.035 * (hit(t, FQ[0], 0.35) + 1.3 * hit(t, FQ[1], 0.35)); return [mix(-1.0, -0.6, u), mix(2.6, 2.0, u), FP[2] + mix(5.9, 5.5, u) * (1 - kk), mix(0, r[0] * 0.6, u), r[1] + WY + 0.05, r[2], 40]; }, FQ[0] - 0.4, 19, 'kran'), C9N = mkC9(Q.FORM), C9G = mkC9(QG.FORM), C9 = t => (GM('form') ? C9G : C9N)(t);
  /* Kampens vinkel (den samme i filmens siste bilde og i arenaen): han står oppe til høyre med føttene i (377, 198), bakken er et gulv bak ham, og jorda stiger over
     kraterkanten bak og over ham. Siktet regnes som X.arena gjør det (home skal treffe plassen i bildet), og jorda flyttes dit på himmelen mellom klippene. */
  const projPt = (cp, tg, fv, p) => { const f = nrm([tg[0] - cp[0], tg[1] - cp[1], tg[2] - cp[2]]), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), d = [p[0] - cp[0], p[1] - cp[1], p[2] - cp[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2], th = Math.tan(fv * RAD / 2);
    return [256 + (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z / (th * 4 / 3) * 256, 192 - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z / th * 192]; };
  const rayDir = (cp, tg, fv, px, py) => { const f = nrm([tg[0] - cp[0], tg[1] - cp[1], tg[2] - cp[2]]), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), th = Math.tan(fv * RAD / 2), a = (px - 256) / 256 * th * 4 / 3, b = (192 - py) / 192 * th; return nrm([f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b]); };
  const CB = [-1.9, 1.35, 10.2], CBF = 50, AFOE = [377, 198], CBT = (() => { const tg = [-0.3, 1.0, 4.2]; for (let i = 0; i < 20; i++) { const q = projPt(CB, tg, CBF, [HOME[0], 0, HOME[2]]); tg[0] -= (AFOE[0] - q[0]) * 0.02; tg[1] += (AFOE[1] - q[1]) * 0.02; } return tg; })(), EDA = rayDir(CB, CBT, CBF, 232, 60);
  const C10 = live(t => { const r = sm5(seg(t, Q.ROAR, Q.ROAR + 2.2)), kk = 0.05 * hit(t, Q.ROAR, 0.45) * (1 - hit(t, Q.ROAR, 0.45)) * 4, d = 1 - 0.07 * r - kk; return [CBT[0] + (CB[0] - CBT[0]) * d, CBT[1] + (CB[1] - CBT[1]) * d, CBT[2] + (CB[2] - CBT[2]) * d, CBT[0], CBT[1], CBT[2], CBF]; }, Q.FORM[2], 21, 'kran');

  const SKIN = { bg: '#0b0714', top: '#ff8a5a', bot: '#3a1a4a', cap: '#8ff0e6', grad: ['#fff4ee', '#ff9a6a', '#c8402a'], lv: '#ffe0d0', ink: [14, 8, 20] };
  G3D.def('c3:386', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: -SONG, mus: { bed: 'sfx/natur/deoxys_intro.mp3', seq: [] },   /* sengen (OR/AS-klippets lyd) følger filmens klokke; seq: [] = hoppes filmen over før låta er kommet, starter kampen låta selv */
    fig: 2, models: ['deoxys', 'deoxys_defense', 'deoxys_attack'], edge: null, env: { rim: '#86b4ff', glow: '#000000', fog: '#000000', glowH: 1, ink: '#0c0814' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S);
      S.F = { n: mkFig(T, S, 'deoxys', 'n', { hide: /Hands/ }), d: mkFig(T, S, 'deoxys_defense', 'd'), a: mkFig(T, S, 'deoxys_attack', 'a') };
      /* i bane */
      const sg = new T.SphereGeometry(1, 64, 40); S.MU = { uSunE: K.uv(new T.Vector3(...SUNO)), uSite: K.uv(new T.Vector3(...NS)), uScar: K.uv(0), uExpE: K.uv(1), uRel: K.uv(0) };
      S.moon = new T.Mesh(sg, K.shader(VSD, MOF, S.MU)); S.moon.frustumCulled = false; S.scene.add(S.moon);
      S.met = K.boulder(1, 5, { j: 0.28, d: 1, mat: K.shader(VSD, RKF, { uSunE: K.uv(new T.Vector3(...SUNO)) }) }); S.met.frustumCulled = false; S.scene.add(S.met);
      /* utkastet: et forheng som en omvendt kjegle på 45°, lyst på solsiden, i rene kast (ingen sky blir hengende) */
      S.ej = K.pts(1700, i => { const a = rnd(i, 1) * TAU, el = (45 + (rnd(i, 2) - 0.5) * 7) * RAD, v = 10 + 42 * Math.pow(rnd(i, 3), 1.4); return { p: [cos(a) * 1.5, 0, sin(a) * 1.5], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0.02 * rnd(i, 4), l: 9, z: 0.4 + 0.7 * rnd(i, 5) }; },
        { t0: Q.IMPACT, g: 9, px: 470, c: ['#fff6e6', '#f2ece0', '#d8d2c6'], fade: 0.9, a: 0.95, sz0: 1, sz1: 0.8, floor: -1 });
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
      S.spk = Q.TEN.map((b, k) => { const m = K.pts(64, i => { const a = rnd(i, 111 + k) * TAU, r1 = rnd(i, 112 + k), r2 = rnd(i, 113 + k), v = 1.2 + 3.6 * r1 * r1, up = k === 2 ? -0.5 : k ? -0.2 : 0.45;
          return { p: [FP[0] + cos(a) * 0.12, FP[1] + sin(a) * 0.12, FP[2] + 0.34], v: [cos(a) * v, (sin(a) * 0.8 + up) * v, 0.6 + 2.2 * r2], b: 0.05 * r2, l: 0.45 + 0.7 * r1, z: 0.4 + 0.7 * r2 }; },
          { t0: b, g: 1.62, px: 22, add: 1, c: ['#fff0d8', '#ff8a3a', '#d02a10'], fade: 0.45, a: 0.9, sz0: 1.2, sz1: 0.5 }); m.visible = false; S.scene.add(m); return m; });
      /* skallet: trekanten brister innenfra; bitene bremses, blir hengende, og suges inn igjen og blir kroppen */
      S.SH = Array.from({ length: 150 }, (_, i) => { const a = rnd(i, 31) * TAU, zz = (rnd(i, 32) - 0.5) * 1.1, s = Math.sqrt(1 - min(0.9, zz * zz)); return { d: [cos(a) * s, sin(a) * s * 0.85 + 0.1, zz], R: 2.0 + 3.4 * rnd(i, 33), b: 0.8 + 2.6 * rnd(i, 34), L: 0.8 + 0.5 * rnd(i, 35),
        z: 0.07 * Math.pow(max(0.04, rnd(i, 36)), -0.4), g: [(rnd(i, 37) - 0.5) * 0.5, (rnd(i, 38) - 0.5) * 1.2 + 0.25, (rnd(i, 39) - 0.5) * 0.3], r: [rnd(i, 40) * 6, rnd(i, 41) * 6, rnd(i, 42) * 6], sp: [3 * (rnd(i, 43) - 0.5), 3 * (rnd(i, 44) - 0.5), 3 * (rnd(i, 45) - 0.5)], sw: rnd(i, 46) < 0.5 ? 1 : -1 }; });
      S.shard = K.shards(150, i => ({ p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], s: rnd(i, 47), z: 1 }), { c: '#1c1a22', grey: 0.35, sy: 0.5, id: 204, seed: 6 }); S.scene.add(S.shard);
      /* månestøvet som løftes og suges inn (sug før smell: kraften vises i verdens ting) */
      const gyF = gh(FP[0], FP[2]), WND = [0, 1.3, 0];
      S.suck = K.pts(640, i => { const a = rnd(i, 51) * TAU, r = 1.2 + 7.5 * Math.sqrt(rnd(i, 52)), L = 1.0 + 0.6 * rnd(i, 53), p = [FP[0] + cos(a) * r, gh(FP[0] + cos(a) * r, FP[2] + sin(a) * r) + 0.05, FP[2] + sin(a) * r], tg = [FP[0] + (rnd(i, 54) - 0.5) * 0.3, FP[1] + 0.25 + (rnd(i, 55) - 0.5) * 0.7, FP[2]];
        return { p, v: [(tg[0] - p[0]) / L, (tg[1] - p[1] - WND[1] * L * L) / L, (tg[2] - p[2]) / L], b: 2.9 * rnd(i, 56), l: L, z: 0.5 + rnd(i, 57) }; },
        { t0: Q.BURST + 0.75, g: 0, wind: WND, px: 36, c: ['#d8d2c8', '#f0ece4', '#ffffff'], fade: 0.9, a: 0.8, sz0: 1.2, sz1: 0.6 }); S.scene.add(S.suck); S.gyF = gyF;
      /* brølet: støvet kastes lavt utover i en ring (rene kast) */
      S.ring = K.pts(300, i => { const a = rnd(i, 61) * TAU, v = 2.5 + 7 * rnd(i, 62), el = (10 + 26 * rnd(i, 63)) * RAD, r0 = 0.5 + 0.8 * rnd(i, 64); return { p: [HOME[0] + cos(a) * r0, gy0 + 0.05, HOME[2] + sin(a) * r0], v: [cos(a) * cos(el) * v, sin(el) * v, sin(a) * cos(el) * v], b: 0.05 * rnd(i, 65), l: 5, z: 0.5 + rnd(i, 66) }; },
        { t0: Q.ROAR + 0.02, g: 1.62, px: 26, c: ['#e8e2d8', '#cfc9be', '#aaa49a'], fade: 0.8, a: 0.5, floor: -0.1 }); S.scene.add(S.ring);
      return S; },
    act(S, t, o) { const U = K.U(), T = S.T, orb = t < Q.CRATER; K.far(4500);
      U.uFog.value.set(400, 900, 0); U.uDisB.value = 0; U.uGlow.value = 0; U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uKeyC.value.setRGB(1.08, 1.04, 0.98); U.uShC.value.setRGB(0.16, 0.17, 0.25); U.uRim.value.set(EDIR[0], EDIR[1], EDIR[2]); U.uRimK.value = 0.75;
      /* i bane: jorda, månen og steinen; på månen: bakken og himmelen */
      S.ground.visible = !orb; S.moon.visible = orb; S.met.visible = orb && t < Q.IMPACT; S.ej.visible = orb && t >= Q.IMPACT; S.dust.visible = !orb && t < Q.IMPACT + 7; const ny = NY(), arm = ARM(), rev = REV(), lys = LYS(), m4 = M4(); S.spk.forEach((m, k) => { m.visible = arm && !orb && t >= Q.TEN[k] && t < Q.TEN[k] + 1.3; }); S.puff.forEach((m, k) => { m.visible = !ny && !orb && t >= HOPT[k][1] && t < HOPT[k][1] + 3.3; });
      S.kall.forEach((m, n) => { m.visible = ny && !m4 && !orb && t >= KL[n].on && t < KL[n].on + 3.9; }); S.sett.visible = ny && !m4 && !orb && t >= SETTLE[1] - 0.06 && t < SETTLE[1] + 1.6;
      S.kall4.forEach((m, n) => { m.visible = m4 && !orb && t >= K4[n].f0 && t < K4[n].ld + 3.9; });
      S.rocks.visible = !orb; S.EU.uSunE.value.set(...(orb ? SUNO : SUN)); earthAt(S, t);
      if (orb) { const two = t >= Q.CUT2, ec = two ? EC2 : EC1, er = two ? ER2 : ER1, mc = two ? MC2 : MC1, mr = two ? MR2 : MR1; S.sky.position.set(0, 0, 0); S.earth.position.set(ec[0], ec[1], ec[2]); S.earth.scale.setScalar(er); S.earth.rotation.set(0.25, -0.5, 0.35);
        S.moon.position.set(mc[0], mc[1], mc[2]); S.moon.scale.setScalar(mr); S.MU.uScar.value = two ? eo(seg(t, Q.IMPACT, Q.IMPACT + 1.2)) : 0;
        const r = rockAt(t); S.met.position.set(r[0], r[1], r[2]); S.met.scale.setScalar(two ? 6.5 : 2.2); S.met.rotation.set(t * 0.7, t * 0.45, t * 0.2);
        /* runde 3 (glys): nær månen står sola lavt fra venstre, så halve skiva ligger i skygge og kratrene får relieff; nedslaget ligger i lyset, 23° over horisonten */
        const so = lys && two ? SUNO2 : SUNO; S.MU.uSunE.value.set(so[0], so[1], so[2]); S.MU.uRel.value = lys ? 1 : 0; S.met.material.uniforms.uSunE.value.set(so[0], so[1], so[2]); if (lys && two) S.EU.uSunE.value.set(so[0], so[1], so[2]); }
      else { const ed = t >= Q.FORM[2] ? EDA : EDIR; S.earth.position.set(ed[0] * SKYR, ed[1] * SKYR, ed[2] * SKYR); S.earth.scale.setScalar(SKYR * Math.tan(ER)); S.earth.rotation.set(0, 0, 0); U.uRim.value.set(ed[0], ed[1], ed[2]); }
      /* trekanten */
      const tp = triPos(t), hot = triHot(t), triOn = !orb && t < Q.BURST; S.tri.visible = triOn; S.tri.position.set(tp[0], tp[1], tp[2]); S.tri.rotation.set(tp.length > 6 ? tp[6] : tp[4] * 0.6, tp[3], tp.length > 6 ? tp[7] : tp[4]); S.tri.scale.setScalar(1 + 0.05 * hot * seg(t, Q.TEN[0], Q.BURST));
      S.triM.uniforms.uHot.value = hot; S.tri.material = lys ? S.triM2 : S.triM; const tsh = triOn ? inSh(tp) : 0; S.triM.uniforms.uLitK.value = 1 - 0.9 * tsh; S.triSh = tsh;
      /* lyspølene på bakken: det røde under trekanten, og det fiolette fra krystallen */
      const G = S.GU; G.uShOn.value = orb ? 0 : 1; G.uRay.value = 1; const kamp = MORK() && t >= Q.FORM[2]; kampLys(S, kamp);
      const gyT = gh(tp[0], tp[2]); G.uL1.value.set(tp[0], gyT, tp[2], 2.4 + 1.6 * hot); G.uL1c.value.w = triOn ? 1.5 * hot * Math.exp(-max(0, tp[1] - gyT - TRY) / 2.2) : 0;
      /* figurene */
      const F = S.F, fm = formAt(t), r = rootAt(t), figOn = !orb && t >= Q.TEN[0] - 0.02;
      for (const k in F) { const f = F[k], on = figOn && (fm.on === k || fm.to === k); f.root.visible = on; if (!on) { f.rg.reset(); f.rg.post = null; f.W.scale.setScalar(1); continue; }
        f.root.position.set(r[0], r[1], r[2]); f.root.rotation.set(0, r[3], 0); poseFig(S, f, t);
        const c = f.cell.uCell.value; if (fm.p >= 0) { c.set(fm.p, fm.to === k ? 1 : 0, 13, r[1] + 1.83); f.cell.uCellB.value.set(r[1], 1.9); } else c.x = -1;
      }
      S.cur = F[fm.p > 0.5 && fm.to ? fm.to : fm.on]; if (kamp) U.uRimK.value = 0.95;
      /* stoffet: trådene er svarte til fargen kommer (rød og blå) før bristen; kroppen bygges i månestein, og på BUILT flommer fargen ut fra krystallen */
      const n = F.n, ink = t < Q.BURST ? mix(0.04, 1, sm5(seg(t, Q.BURST - 1.25, Q.BURST - 0.25))) : !rev ? 1 : t < Q.BUILT ? mix(0.6, 0.07, sm5(seg(t, Q.BURST + 0.8, Q.BUILT - 0.4))) : mix(0.07, 1, sm5(seg(t, Q.BUILT + 0.3, Q.BUILT + 1.5)));
      n.set('uMul', [ink, ink, ink]); if (rev && t >= Q.BURST) { n.mats.BodyC1.uniforms.uMul.value.setScalar(1); if (n.mats.Eye1) n.mats.Eye1.uniforms.uMul.value.setScalar(max(ink, 0.8)); }   /* krystallen og øynene er hans eget lys */
      { const kf = lys ? KF2 : KF1; for (const k in F) F[k].set('uKf', kf); if (lys) U.uShC.value.setRGB(0.1, 0.11, 0.17); if (rev && t >= Q.BURST && t < Q.BUILT + 1.5) U.uRimK.value = mix(1.15, 0.75, ink); }
      const stone = rev ? (t < Q.BUILT + 1.6 ? 1 - sm5(seg(t, Q.BUILT + 0.25, Q.BUILT + 1.5)) : 0) : t < Q.BUILT + 0.6 ? 1 - sm5(seg(t, Q.BUILT - 0.02, Q.BUILT + 0.5)) : 0; n.mats.BodyA1.uniforms.uStone.value = t < Q.BURST ? 0 : stone;
      const hotA = arm && t < Q.BURST ? (0.05 + 0.6 * max(...Q.TEN.map(b => hit(t, b, 0.45)))) * (1 - sm5(seg(t, Q.BURST - 1.25, Q.BURST - 0.3))) : 0;   /* armene gløder der de bryter ut, og kjølner til fargen kommer */
      const fl = max((rev ? 0 : 0.9) * hit(t, Q.BUILT, 0.14), fm.p >= 0 ? (fm.i === 2 ? 0.8 : 0.6) * (1 - abs(fm.p - 0.5) * 2) : 0, 0.4 * hit(t, Q.ROAR, 0.16), hotA); for (const k in F) { F[k].set('uFlK', fl); F[k].set('uFlC', hotA > 0 ? '#ff4a22' : fm.p >= 0 ? '#eadcff' : '#ffffff'); }
      const cg = S.cryK = t < Q.TEN[0] ? 0 : t < Q.BURST ? 0.3 + 0.6 * seg(t, Q.TEN[0], Q.BURST) : t < Q.BUILT ? 1 : 0.55 + 0.1 * sin(TAU * t / 4.2) + 0.45 * hit(t, Q.BUILT, 0.8) + 0.5 * hit(t, Q.ROAR, 1.6) - 0.3 * seg(t, Q.ROAR - 0.34, Q.ROAR - 0.05) * (t < Q.ROAR ? 1 : 0);
      for (const k in F) { const m = F[k].mats; if (m.BodyC1) m.BodyC1.uniforms.uEmis.value = min(1, cg); if (m.BodyAEnv) m.BodyAEnv.uniforms.uEmis.value = min(1, cg * 0.8); }
      const eyeOpen = t >= Q.BUILT + (rev ? 0.35 : 0.12), bl = t > Q.BUILT + 1 && (t % 3.7) < 0.11; for (const k in F) F[k].eye(0, !eyeOpen || bl ? 0.5 : (k === 'a' && t >= Q.ROAR - 0.3 && t < Q.ROAR + 1.4) || k === 'd' ? 0.75 : 0, 0.3);
      /* fokuset for skyggene, og krystallens lys på bakken */
      S.focus = t < Q.BURST ? [tp[0], tp[1], tp[2]] : [r[0], r[1] + 1.2, r[2]];
      G.uL2.value.set(r[0], gh(r[0], r[2]), r[2], 1.7); G.uL2c.value.w = !orb && t >= Q.BURST ? (0.3 + 1.1 * (t < Q.BUILT ? 0.6 + 0.4 * sin(TAU * t * 1.3) * 0.3 : 0)) * Math.exp(-max(0, r[1]) / 2.5) * (0.4 + 0.6 * min(1, cg)) + 0.6 * hit(t, Q.ROAR, 1.2) : 0;
      { const ar = t - Q.ROAR, ab = t - Q.BUILT; if (ar >= 0 && ar < 3) G.uRg.value.set(HOME[0], HOME[2], 15 * (1 - Math.exp(-ar / 0.55)), 2.6 * Math.exp(-ar / 0.7)); else if (ab >= 0 && ab < 2.5) G.uRg.value.set(FP[0], FP[2], 10 * (1 - Math.exp(-ab / 0.6)), 1.3 * Math.exp(-ab / 0.6)); else G.uRg.value.w = 0;
        G.uRs.value.w = 0; if (ny && !orb && t < Q.RISE) for (let n = 9; n >= (m4 ? 0 : 1); n--) { const a = t - (m4 ? K4[n].ld : KL[n].on), q = SP[m4 ? n + 1 : n]; if (a >= 0) { if (a < 1.2) G.uRs.value.set(q[0], q[1], (n < 4 ? 7 : 4.5) * (1 - Math.exp(-a / 0.38)), (n < 4 ? 1.1 : 0.8) * (0.5 + hot) * Math.exp(-a / 0.3)); break; } } }
      /* skallet og støvet som suges inn */
      const a = t - Q.BURST, sh = S.shard, d = S.dm; sh.visible = !orb && a >= 0 && a < Q.BUILT - Q.BURST; S.suck.visible = sh.visible && a > 0.7; S.ring.visible = t >= Q.ROAR && t < Q.ROAR + 5.2;
      if (sh.visible) { S.SH.forEach((q, i) => { const out = q.R * (1 - Math.exp(-a / 0.16)) + 0.1 * a, u = c01((a - q.b) / q.L), w = Math.pow(u, 2.2), th = q.sw * 1.7 * u * (1 - u) * 2, ct = cos(th), sn = sin(th);
          let x = q.d[0] * out, y = q.d[1] * out, z = q.d[2] * out; const xr = x * ct - z * sn, zr = x * sn + z * ct; x = mix(xr, q.g[0], w); y = mix(y, q.g[1], w); z = mix(zr, q.g[2], w);
          d.position.set(FP[0] + x, FP[1] + y, FP[2] + z); d.rotation.set(q.r[0] + q.sp[0] * a, q.r[1] + q.sp[1] * a, q.r[2] + q.sp[2] * a); d.scale.setScalar(max(1e-5, q.z * (1 - seg(u, 0.82, 1)))); d.updateMatrix(); sh.setMatrixAt(i, d.matrix); }); sh.instanceMatrix.needsUpdate = true; }
      /* steinene: de nærmeste løftes når kroppen bygges og faller igjen, og i brølet rives de løs og slynges ut i lave, lange kast */
      const lift = sm5(seg(t, Q.BURST + 1.2, Q.BUILT - 1.0)) * (1 - sm5(seg(t, Q.BUILT - 0.5, Q.BUILT - 0.15))), ra = t - Q.ROAR, pre = sm5(seg(t, Q.FORM[2] + 0.1, Q.ROAR));
      setRocks(S, (q, i) => { if (!q.near) return null; const dx = q.p[0] - HOME[0], dz = q.p[2] - HOME[2], dd = Math.hypot(dx, dz) || 1, k1 = Math.exp(-Math.hypot(q.p[0] - FP[0], q.p[2] - FP[2]) / 6), up = lift * k1 * (0.5 + 0.9 * rnd(i, 81)) + pre * (0.25 + 0.6 * rnd(i, 82)) * Math.exp(-dd / 8);
        const hp = ny && t < Q.RISE + 1.5 ? (m4 ? rockHop4 : rockHop)(q, i, t) : 0;
        if (ra < 0) return { p: [q.p[0], q.p[1] + up + 0.02 * up * sin(t * 9 + i) + hp, q.p[2]], a: up * 1.5 + hp * 2.2 };
        const v = (3 + 5 * rnd(i, 83)) * Math.exp(-dd / 14), vy = 1.4 + 1.6 * rnd(i, 84), y0 = q.p[1] + (0.25 + 0.6 * rnd(i, 82)) * Math.exp(-dd / 8), tl = (vy + Math.sqrt(vy * vy + 3.24 * (y0 - q.p[1]))) / 1.62, tt = min(ra, tl);
        return { p: [q.p[0] + dx / dd * v * tt, y0 + vy * tt - 0.81 * tt * tt, q.p[2] + dz / dd * v * tt], a: 1.2 + tt * 2 }; });
      S.rw = t >= Q.ROAR ? 1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME) : 0; },
    shots: [
      /* 1 I bane: jorda med nattsiden og nordlyset, galaksen, og månen langt borte. En stein glir mot jorda, bremser, og går rett på månen. */
      [0, (S, u, a, t) => { camO(S, C1(t)); S.starK = 0.55; S.skyRot = -0.4; S.post.fade = 1 - seg(t, 0.1, 1.5); S.post.vig = 0.3; }],
      /* 2 Nær månen: nedslaget, helt uten lyd og uten risting. Et varmhvitt blink, og utkastet som en kjegle. */
      [Q.CUT2, (S, u, a, t) => { camO(S, C2(t)); S.starK = 0.25; S.skyRot = 0; S.post.vig = 0.3; S.post.fl = 0.55 * hit(t, Q.IMPACT, 0.1); S.post.flc = '#fff2dc'; }],
      /* 3 Krateret ovenfra: støvet daler, den svarte trekanten og den lange skyggen dens, jorda over kanten. Bakken skjelver lavt og lenge (månen ringer). */
      [Q.CRATER, (S, u, a, t) => { camS(S, C3(t), S.focus); S.starK = 0.3; S.post.vig = 0.35; S.post.sh = X.rk(S, 0.22 * seg(t, Q.CRATER, Q.CRATER + 1.2), 1.4); }],
      /* 4 Nede i krateret: trekanten hopper på blippene, og gløder rødere for hvert hopp */
      [Q.HOP, (S, u, a, t) => { camS(S, C4(t), S.focus); S.starK = 0.4; S.post.vig = 0.35; S.post.sh = X.rk(S, 0.22 * (1 - 0.6 * seg(t, Q.HOP, Q.LOW)), 1.4) + (NY() ? (M4() ? X.hks(S, t, K4.slice(0, 4).map(k => k.ld), 0.22, 0.42, 'f') + X.hks(S, t, K4.slice(4).map(k => k.ld), 0.16, 0.26, 'f') : X.hks(S, t, KL.slice(1, 4).map(k => k.on), 0.22, 0.42, 'f') + X.hks(S, t, KL.slice(4).map(k => k.on), 0.16, 0.26, 'f')) : X.hks(S, t, HOPT.map(h => h[1]), 0.22, 0.45, 'f')); }],
      /* 5 Lavt, med lang linse: den løfter seg mot kamera på den fallende tonen, jorda stor bak kraterkanten, nordlyset roper */
      [Q.LOW, (S, u, a, t) => { camS(S, C5(t), S.focus); S.starK = 0.45; S.post.vig = 0.4; }],
      /* 6 Nært: trådene kryper ut på låtas tre stille slag, krystallen tennes inni */
      [Q.NAER, (S, u, a, t) => { camS(S, C6(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.sh = X.hks(S, t, Q.TEN, 0.25, 0.5, 's') + X.rk(S, 0.5 * ei(seg(t, Q.TEN[2] + 0.5, Q.BURST)), 2.1); }],
      /* 7 Bristen: skallet sprenges innenfra, strømmen går, og bitene og støvet suges inn og bygger kroppen */
      [Q.BURST, (S, u, a, t) => { camS(S, C7(t), S.focus); S.starK = 0.5; S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.BURST, 0.9, 2.3, 'e', FP) + X.rk(S, 0.35 * sm5(seg(t, Q.BURST + 1.2, Q.BUILT - 0.9)) * (1 - seg(t, Q.BUILT - 0.7, Q.BUILT - 0.3)), 2.2);
        S.post.fl = max(0.8 * hit(t, Q.BURST, 0.09), (REV() ? 0 : 0.6) * seg(t, Q.BUILT - 0.07, Q.BUILT)); S.post.flc = t < Q.BURST + 1 ? '#fff0f4' : '#f4e8ff';
        if (REV()) S.post.fade = 0.72 * sm5(seg(t, Q.BUILT - 0.6, Q.BUILT - 0.12)); }],   /* runde 3: rett før slaget går bildet mørkere, ikke lysere (FABLE.md prinsipp 8) */
      /* 8 Første bilde av ham: hele silhuetten, stor og i ro, jorda bak. Kameraet går sakte inn og opp. */
      [Q.BUILT, (S, u, a, t) => { camS(S, C8(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.fl = (REV() ? 0.07 : 0.6) * hit(t, Q.BUILT, 0.12); S.post.flc = '#f4e8ff'; S.post.sh = X.hk(S, t, Q.BUILT, 0.5, 0.9, 's'); }],
      /* 9 Formene: Defense og Normal på aksentene; han synker mot bakken */
      [Q.FORM[0] - 0.4, (S, u, a, t) => { camS(S, C9(t), S.focus); S.starK = 0.5; S.post.vig = 0.45; S.post.sh = X.hk(S, t, QF()[0], 0.3, 0.6, 's') + X.hk(S, t, QF()[1], 0.3, 0.75, 's'); S.post.fl = 0.3 * seg(t, Q.FORM[2] - 0.06, Q.FORM[2]); S.post.flc = '#f0e4ff'; }],
      /* 10 Kampens vinkel: Attack lander og brøler, vendt mot din Pokémon; navnet */
      [Q.FORM[2], (S, u, a, t) => { camS(S, C10(t), S.focus); S.starK = 0.5; S.post.vig = MORK() ? 0.52 : 0.45; S.post.fl = 0.3 * hit(t, Q.FORM[2], 0.1); S.post.flc = '#f0e4ff';   /* brølet har ikke eget blink i bildet: lyset er krystallens, ringen i støvet og figurens (høyst tre blink i sekundet per felt) */
        S.post.sh = X.hk(S, t, Q.FORM[2], 0.3, 0.9, 's') + X.hk(S, t, Q.ROAR, 1.3, 2.0, 'b', HOME);
        const c = S.F.a.cry(), m = K.proj(c.x, c.y, c.z); S.mouth = m; S.post.spx = m.x / 2; S.post.spy = m.y / 2; S.post.spr = 0.1; S.post.spd = 0.85 * S.rw * hit(t, Q.ROAR, 2.2); S.post.spc = '#cfa8ff'; }]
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
  X.sfx.push('Psycho Boost', 'Psychic', 'Cosmic Power', 'Recover', 'Deoxys Shatter', 'Deoxys Power Cut', 'Deoxys Riser', 'Deoxys Reveal', 'Deoxys Lock', 'Deoxys Shatter r3', 'Deoxys Power Cut r3', 'Deoxys Riser r3', 'Deoxys Reveal r3');
  const CUES = [[1.5, 'dxlock'], [Q.KURS, 'dxlock']].concat(HOPT.map((h, i) => [h[1], 'dxhop', i]), KL.map((k, n) => [k.on, 'dxslam', n]), K4.map((k, n) => [k.ld, 'dxland', n]), Q.TEN.map((b, i) => [b, 'dxten', i]), [[Q.BURST, 'dxburst'], [Q.BURST + 1.1, 'dxsuck'], [Q.BUILT - 4.3, 'dxrise'], [Q.BUILT, 'dxbuilt'], [Q.FORM[0], 'dxform', 0], [Q.FORM[1], 'dxform', 1], [Q.FORM[2], 'dxform', 2], [QG.FORM[0], 'dxform', 10], [QG.FORM[1], 'dxform', 11], [QG.FORM[2], 'dxform', 12], [Q.ROAR, 'cry']]);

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
          const rv = REV(), veil = rv ? 1 - 0.85 * sm5(seg(t, Q.BURST + 1.5, Q.BUILT - 1.2)) : 1;   /* runde 3: kula skjuler bare det første; så tynnes den, og kroppen står som en mørk form rundt krystallen */
          const r = px * (0.16 + 0.5 * build * pu * (rv ? 0.3 + 0.7 * veil : 1) + (rv ? 0.16 : 0.35) * hit(t, Q.BUILT, 0.5) + 0.3 * hit(t, Q.ROAR, 0.9)); C.blob(p.x, p.y, r * 2.6, '#b060ff', min(1, 0.4 * ck + 0.5 * build) * (rv ? 0.5 + 0.5 * veil : 1), 1); C.blob(p.x, p.y, r * (rv ? 0.4 + 0.7 * veil : 1.1), '#f0dcff', min(1, 0.45 * ck + 0.55 * build * veil), 1); } }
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
      G.uShOn.value = 1; G.uRay.value = 1; G.uL1c.value.w = 0; G.uRg.value.set(zt[0], zt[1], 9 * (1 - Math.exp(-max(0, fa - 0.45) / 0.5)), fa >= 0.45 ? 2.2 * zap : 0); G.uL2.value.set(HOME[0], gy0, HOME[2], 1.7 + 0.5 * p2); G.uL2c.value.w = 0.35 + 0.25 * pu + 0.5 * fk + 0.4 * p2;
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
      C.lightSet({ amb: '#8a8c98', sat: 1, lift: '#06060c', lights: [{ col: '#fff4e4', a: 0.5, h: 0.55 }, { col: vio, a: 0.1 + 0.12 * pu + 0.35 * fk + 0.3 * zap, h: 0.35 }], rim: [{ col: '#fff2e0', dx: -1, dy: -0.35, a: 0.75 }, { col: '#86b4ff', dx: 0.4, dy: -1, a: 0.3 }],
        me: { amb: '#8a8c98', sat: 1, lights: [{ col: '#fff4e4', a: 0.45, h: 0.6, top: 1 }, { col: vio, a: 0.5 * zap + 0.2 * chg, h: 0.4 }], rim: [{ col: '#fff2e0', dx: -1, dy: -0.4, a: 0.7 }] } });
      C.contact(As.foe[0] + 16, As.foe[1] + 8, 54 * As.fk, { a: 0.6, col: '#000000', sy: 0.14 }); C.contact(As.me[0] + 22, As.me[1] - 3, 60 * As.mk, { a: 0.6, col: '#000000', sy: 0.18 });
      P.bloom = 0.42 + 0.15 * fk + 0.25 * zap; P.bloomT = 0.66; P.vig = MORK() ? 0.5 : 0.42; P.vigc = '#020206'; P.grain = 0; if (zap > 0.5) P.sh = (P.sh || 0) + 1.4 * zap; } });
})();
