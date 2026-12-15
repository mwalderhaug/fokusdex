'use strict';
/* Fokusdex – Shaymin i 3D (steg 5.1, bygget av Fable 10.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(492).
   'c3:492'  introen «Åndedraget». Natt over en død eng ved en død dam, under et lokk av giftig dis. En bitteliten skapning kommer gående: der den trår, springer det ut
             blomster som lyser, og giften tar dem igjen med en gang. Den ser opp, hopper opp på en stein og puster inn hele himmelen. Blomstene på kroppen blir svarte.
             Så Seed Flare: en blomst av lys på flere meter, vann og tusen frø. Landet blomstrer i en bølge ut til fjellene, disbanken innerst i dalen rives opp, og månen står der.
   'c3:492a' arenaen i kampen: enga slik filmen sluttet, i måneskinn, med Shaymin på steinen.
   1 enhet = 0,1 m (10 cm). Steinen står i origo, bakken er y = 0. Kameraet i kampen ser mot −z. Vinden kommer fra −x. Shaymin er rundt 3 enheter høy (30 cm; 20 cm i Pokédex).
   KROPPEN: modellen (3DS) har ingen animasjoner og ingen kjeve. Munnen og øynene er ruter i hver sin tekstur (seks munner, sju øyne). Hvert kronblad i de sju blomstene har
   sitt eget ben, og grastustene på ryggen likeså. Beina er korte stubber som står med IK. Alt som beveger seg, skrives her.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/shaymin/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[492]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const bk = (k, s) => { s = s == null ? 1.7 : s; k = c01(k) - 1; return k * k * ((s + 1) * k + s) + 1; };   /* forbi målet og tilbake */
  const pulse = (t, t0, up, dn) => t < t0 ? 0 : t < t0 + up ? sm5((t - t0) / up) : Math.exp(-(t - t0 - up) / dn);   /* opp på up sekunder, og så ut */

  /* ---------- TIDENE: én tabell. SONG er tidene i introlåta «Lostlorn Forest» (målt i 5 ms-steg, work/raids3d/shaymin/verktoy/slag.py og laat.py). Filmens klokke starter
     PRE sekunder før låta, og låta kommer inn SKIP sekunder inne i seg selv, rett før klokkespillet (def.at = −PRE, def.mus.skip = SKIP). Velges en annen start, flyttes
     tallene her, og resten følger. ---------- */
  const PRE = 8.40, SKIP = 27.40, s2t = s => PRE + (s - SKIP);
  const SONG = { CH: [27.57, 27.66, 27.76, 27.84, 27.91, 28.00, 28.25, 28.49, 28.74, 29.04, 29.42, 29.90],   /* klokkespillet: seks raske, så seks som bremser */
    LOW: 30.0, SWELL: 31.6, PAD: 34.0, FADE: 40.7, G: [43.45, 46.18, 48.95], STAR: 47.58,                    /* den dype tonen · suset · de lange tonene · låta toner ut · de tre akkordene · en klokke */
    HUSH: 51.0, RUM: 51.70, PU: [52.03, 52.38, 52.72, 53.07], FLARE: 53.46, ACC: 54.48,                      /* låtas dypeste pause · bassen nedenfra · fire klokkeslag · det største bass-slaget */
    SP: [57.91, 58.24, 58.58], BOOM: 58.96, SWL: 61.2, B: [62.79, 64.20, 65.42, 66.95] };                    /* tre små slag · det andre bass-slaget · bassen vokser · rytmen tilbake: fire taktslag */
  const Q = { CH: SONG.CH.map(s2t), LOW: s2t(SONG.LOW), SWELL: s2t(SONG.SWELL), PAD: s2t(SONG.PAD), FADE: s2t(SONG.FADE), G: SONG.G.map(s2t), STAR: s2t(SONG.STAR), HUSH: s2t(SONG.HUSH),
    RUM: s2t(SONG.RUM), PU: SONG.PU.map(s2t), FLARE: s2t(SONG.FLARE), ACC: s2t(SONG.ACC), SP: SONG.SP.map(s2t), BOOM: s2t(SONG.BOOM), SWL: s2t(SONG.SWL),
    SHAKE: s2t(SONG.B[0]), BLOOM: s2t(SONG.B[1]), CRY: s2t(SONG.B[2]), NAME: s2t(SONG.B[3]) };
  Q.LEN = Q.NAME + 1.6;

  /* ---------- MÅLENE ---------- */
  const T_BR = 19.7;                                /* her reiser den graset på ryggen, og vinden snur */
  const SC = 6.0;                                   /* figurens skala: modellen er 0,5 høy til toppen av blomstene, og blir 3 enheter (30 cm) */
  const ROCKH = 1.75, ROCK = [0, 0];                /* steinen: toppen står 17,5 cm over bakken */
  const LAKE = { c: [-175, -235], r: [165, 108] };  /* dammen: midten og halvaksene */
  const HC = 260;                                   /* disens høyde over bakken (26 m) */
  const MOON = nrm([-0.42, 0.158, -0.9]);           /* retningen mot månen: lavt over fjellene, til venstre for der kameraet i kampen ser */
  const WIND = nrm([1, 0, 0.18]);                   /* vinden kommer fra −x */
  const PINK = [1.0, 0.56, 0.72], LEAF = [0.78, 1.0, 0.6];   /* blomstenes lys · kraftens lys (blekt grønt, aldri hvitt) */

  /* ---------- Skyggeleggerne (omgivelsene tegnes mykt) ---------- */
  /* Himmelen. Tre lag: natta bak (stjerner, melkeveien, månen), fjellene som en mørk rygg, og disen: et lokk i høyden uCtr.y rundt aksen uCtr.xz, regnet som en flate,
     så det har parallakse. uSm = (hvor mye, radien som er igjen, vridningen, hvor langt det er dratt innover) · uSm2 = (gløden inni, disbanken innerst i dalen, riften i
     den, lys fra Seed Flare) · uMn = (månen fri 0–1, stjernene 0–1, lyset bak banken, _). Disen tømmes utenfra og inn, så det står stjerner langs horisonten først. */
  const SKYF = `varying vec3 vW; uniform vec4 uSm, uSm2, uMn, uDy; uniform vec3 uMoon, uCtr;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, az = atan(d.x, -d.z);
  vec3 c = mix(vec3(.011, .015, .028), vec3(.003, .005, .012), smoothstep(-.02, .7, h));
  c += vec3(.004, .011, .008) * exp(-pow((h - .06) / .08, 2.)) * uMn.y;
  c += (vec3(.012, .02, .04) + vec3(.03, .045, .075) * exp(-max(h, 0.) * 3.5)) * uMn.x * (.45 + .55 * exp(-pow(acos(clamp(dot(d, uMoon), -1., 1.)), 2.) / 1.6));
  { vec3 q = d * 95., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.)));
    float st = step(.984, r) * smoothstep(.3, .03, length(f)) * (.2 + .8 * hs(r * 91.)) * (.82 + .18 * sin(uTime * (1. + 3. * hs(r * 7.)) + r * 40.));
    vec3 mwn = normalize(vec3(.42, .3, .86)); float bd = dot(d, mwn), band = exp(-bd * bd / .035), cl = fbm(vec2(az * 3., h * 5.) + 4.);
    vec3 q2 = d * 210., i2 = floor(q2), f2 = fract(q2) - .5; float r2 = hs(dot(i2, vec3(1., 57., 113.)));
    st += step(.975, r2) * smoothstep(.3, .05, length(f2)) * .3 * band * (.4 + cl);
    c += vec3(.014, .017, .028) * band * (.25 + cl) * uMn.y;
    c += vec3(.78, .86, 1.) * st * uMn.y * smoothstep(.02, .16, h); }
  float md = acos(clamp(dot(d, uMoon), -1., 1.));
  { float disc = 1. - smoothstep(.030, .033, md), mar = .82 + .18 * vn(d.xy * 60. + 3.) - .12 * smoothstep(.5, .7, vn(d.xy * 24. + 9.));
    c += (vec3(.86, .92, 1.) * disc * mar + vec3(.2, .26, .34) * exp(-md / .07) + vec3(.05, .07, .1) * exp(-md / .3)) * uMn.x * (1. - step(.001, uDy.x)); }
  /* morgenen (Jazz 11.12: «lysere etter blomster»): varm horisont, rosa midt på og blått øverst, og sola der disbanken rives opp */
  if (uDy.x > 0.) { vec3 dc = mix(vec3(.94, .68, .48), vec3(.76, .62, .72), smoothstep(0., .2, h)); dc = mix(dc, vec3(.36, .54, .86), smoothstep(.1, .7, h));
    dc += vec3(.9, .66, .4) * (exp(-md / .1) * .3 + exp(-md / .45) * .12); c = mix(c, dc, uDy.x); c += vec3(1., .95, .8) * (1. - smoothstep(.042, .048, md)) * uDy.y * .5; }
  /* fjellene: en mørk rygg hele veien rundt, høyest bak dammen. Månelyset gir en tynn kant på den siden som vender mot månen */
  float amo = atan(uMoon.x, -uMoon.z), da = az - amo; da = atan(sin(da), cos(da));
  float rim = .05 + .06 * fbm(vec2(az * 2.3, 1.)) + .022 * fbm(vec2(az * 9., 5.)) + .045 * exp(-pow((az + 1.25) / .5, 2.)) + .03 * exp(-pow((az - .9) / .4, 2.));
  float mk = smoothstep(rim + .003, rim - .003, h);
  vec3 mc = vec3(.005, .007, .011) + vec3(.02, .028, .04) * uMn.x * smoothstep(.012, 0., rim - h) * exp(-da * da / 1.2);
  mc = mix(mc, vec3(.36, .4, .56) + vec3(.34, .2, .1) * exp(-da * da / .9), uDy.x); mc = mix(mc, uFogC, .35 + .4 * smoothstep(.05, 0., h));
  /* disen */
  float cov = 0.; vec3 sc = vec3(0.);
  if (h > .004 && uSm.x > .002) { float tt = (uCtr.y - cameraPosition.y) / h; vec2 w = cameraPosition.xz + d.xz * tt - uCtr.xz; float r = length(w), th = atan(w.y, w.x);
    float th2 = th + uSm.z / (1. + r / 240.), r2 = r + uSm.w; vec2 q = vec2(cos(th2), sin(th2)) * r2;
    float n = fbm(q * .0042 + vec2(uTime * .005, 0.)), n2 = fbm(q * .016 + 7.3 - vec2(0., uTime * .009)), dens = smoothstep(.3, .66, n * .7 + n2 * .4);
    float edge = uSm.y * (1. + .4 * (fbm(vec2(th * 2.2 + uSm.z * .3, 3.)) - .5)), ins = 1. - smoothstep(edge * .78, edge, r);
    float far = 1. - exp(-tt / 1100.); cov = ins * max(mix(.8, 1., dens), far) * uSm.x;
    float lit = exp(-md * md / .5) * 1.25 + exp(-md * md / 3.) * .35 + .1; sc = mix(vec3(.034, .04, .024), vec3(.16, .17, .095), dens);
    sc += vec3(.3, .3, .15) * lit * (.25 + .75 * dens) * (.6 + .4 * n2); sc += vec3(.05, .085, .02) * uSm2.x * smoothstep(.5, .78, n2);
    sc *= mix(.35, 1., smoothstep(0., edge * .45 + 70., r)); sc = mix(sc, uFogC * (1.1 + 1.6 * exp(-da * da / .9)), far * .8); }
  /* disbanken innerst i dalen: en vegg lavt på himmelen rundt månens retning. Månen lyser i kanten av den før den rives opp (uSm2.z) */
  float bh = (.2 + .07 * fbm(vec2(az * 2.6, 8.)) + .03 * fbm(vec2(az * 11., uTime * .01))) * exp(-da * da / 2.4), bank = smoothstep(bh, bh - .06, h) * uSm2.y;
  { float tear = uSm2.z * 2.2, hole = 1. - smoothstep(tear - .25, tear, abs(da) * (1. + .5 * (fbm(vec2(h * 20., az * 3.)) - .5)) + max(0., h - .1) * .8); bank *= 1. - hole * step(.001, uSm2.z); }
  vec3 bc = vec3(.02, .024, .018) + vec3(.2, .24, .22) * uMn.z * smoothstep(.09, 0., bh - h) * exp(-da * da / .5) + vec3(.03, .04, .045) * uMn.z * exp(-da * da / 1.2);
  c += vec3(.03, .042, .06) * uMn.z * exp(-da * da / .7) * exp(-max(h - bh, 0.) * 9.) * (1. - uMn.x);
  bc = mix(bc, vec3(1., .74, .62) * (.7 + .3 * fbm(vec2(az * 6., h * 30.))) + vec3(.3, .2, .1) * exp(-da * da / .3), uDy.x);
  c = mix(c, mc, mk); c = mix(c, bc, bank * mix(1., .75, uDy.x)); c = mix(c, sc, cov);
  c += vec3(.5, .62, .36) * uSm2.w * (.25 + .75 * exp(-max(h, 0.) * 2.2));
  c = mix(c, uFogC, smoothstep(.05, -.012, h) * .92);
  gl_FragColor = vec4(c, 1.); }`;

  /* Bakken. Død: tørr, sprukken jord under et lag aske. Dammen er en flate i den samme bakken (uLk: klar 0–1, måneglitter, _, _). Lys: sporblomstene som punktlys (uPL: x, z,
     styrke), lyset i sprekkene før Seed Flare (uCk: radius, styrke, fronten), ringen fra Seed Flare (uFl: radius, styrke, bredde, lyset fra blomsten), og blomstringen
     (uBl: radius, på, tiden siden den startet, frontens styrke): bakken blir grønn innenfor ringen, og blomstene er prikker som tennes og falmer til glør. uSh = skyggen
     under Shaymin (x, z, radius, styrke). uWet = hvor våt jorda er. */
  const GRF = `varying vec3 vW; uniform vec4 uPL[12]; uniform vec4 uCk, uFl, uBl, uSh, uLk, uSm, uSm2, uMn, uDy; uniform vec3 uMoon; uniform float uWet;
${CO}
const vec2 LC = vec2(${LAKE.c[0].toFixed(1)}, ${LAKE.c[1].toFixed(1)}), LR = vec2(${LAKE.r[0].toFixed(1)}, ${LAKE.r[1].toFixed(1)});
float tauB(float r){ return (-90. + sqrt(8100. + 2080. * r)) / 1040.; }
void main(){ vec2 w = vW.xz; float r = length(w), fw = max(length(dFdx(w)), length(dFdy(w)));
  vec3 V = normalize(cameraPosition - vW);
  float l1 = 1. - smoothstep(.12, .45, fw), l0 = 1. - smoothstep(.02, .09, fw);
  vec3 v1 = voro(w * .42 + (vec2(vn(w * .9), vn(w * .9 + 7.)) - .5) * .5); float e1 = v1.y - v1.x;
  float crack = (1. - smoothstep(.018, .018 + max(.05, fw * .9), e1)) * l1;
  vec3 v2 = voro(w * .058 + 3.); float e2 = v2.y - v2.x, crack2 = (1. - smoothstep(.005, .005 + max(.012, fw * .13), e2)) * (1. - smoothstep(1.2, 4., fw));
  float n1 = fbm(w * .05 + 2.), n2 = fbm(w * .6 + 9.), n3 = vn(w * 4.3);
  vec3 alb = mix(vec3(.1, .094, .086), vec3(.165, .155, .135), n1) * (.78 + .3 * v1.z * l1 + .2 * (n2 - .5));
  float ash = smoothstep(.5, .8, fbm(w * .11 + 20.)) * .55; alb = mix(alb, vec3(.23, .225, .21), ash);
  alb *= 1. - .22 * l0 * smoothstep(.55, .8, vn(w * 9.));                                      /* små stein og rusk tett på */
  alb *= mix(1., .62 + .38 * smoothstep(0., .2, e1), l1); alb *= 1. - .7 * max(crack, crack2 * .8);
  /* Seed Flare har blåst asken av innenfor ringen, og regnet har gjort jorda mørk og blank */
  float cl = step(.001, uFl.x) * smoothstep(uFl.x, uFl.x - 14., r); alb = mix(alb, alb * vec3(.5, .47, .44), max(cl * .7, uWet * .6));
  /* blomstringen */
  float age = uBl.z - tauB(r), life = uBl.y * smoothstep(0., .12, age);
  vec3 green = mix(vec3(.022, .06, .03), vec3(.05, .115, .045), n2) * (.8 + .4 * n3) * (1. + 2.4 * uDy.x);
  alb = mix(alb, green, life * .92 * (1. - .35 * crack * l0));
  vec3 N = normalize(vec3((n2 - .5) * .35 * l1 + (n3 - .5) * .2 * l0, 1., (vn(w * 4.3 + 5.) - .5) * .3 * l1));
  float dl = max(dot(N, uKey), 0.);
  vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * dl);
  for (int i = 0; i < 12; i++) { vec4 p = uPL[i]; if (p.z <= 0.) continue; vec2 dv = w - p.xy; col += alb * vec3(${PINK.map(v => v.toFixed(2)).join(', ')}) * p.z * 2.2 / (1. + dot(dv, dv) * .55); }
  col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * uFl.w * 2.2 / (1. + r * r * .0012);
  { float sp = pow(max(dot(reflect(-V, N), uMoon), 0.), 60.) * uWet * uMn.x; col += vec3(.5, .6, .75) * sp * .5; }
  /* lyset i sprekkene: tynne linjer som fylles utover fra steinen, med en lysere front */
  if (uCk.y > 0. || uCk.z > 0.) { float ins = smoothstep(uCk.x, uCk.x - 5., r), fr = exp(-pow((r - uCk.x) / 3., 2.)), fall = 1. / (1. + r * .018);
    float gl = (1. - smoothstep(0., .13, e1)) * l1 * .3 + (1. - smoothstep(0., .028, e2)) * .45;
    col += vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * ((max(crack, crack2) + gl * .5) * (ins * uCk.y + fr * uCk.z) * fall); }
  col += vec3(.8, 1., .62) * exp(-pow((r - uFl.x) / max(uFl.z, .1), 2.)) * uFl.y * (.55 + .45 * n2);
  /* blomstene som prikker: tre størrelser, så feltet lyser som småbyer sett ovenfra også langt unna */
  if (life > 0.) { float em = exp(-max(age, 0.) / 1.5), fa = 0., dcm = smoothstep(110., 190., length(cameraPosition - vW)); vec3 fc = vec3(0.);
    for (int k = 0; k < 3; k++) { float sc = k == 0 ? .5 : k == 1 ? .11 : .026, lo = k == 0 ? .07 : k == 1 ? .3 : 1.4, hi = k == 0 ? .7 : k == 1 ? 3.4 : 40.;
      float vis = smoothstep(lo * .6, lo, fw) * (1. - smoothstep(hi * .6, hi, fw)); if (vis <= 0.) continue;
      vec3 fv = voro(w * sc + 11. + float(k) * 7.); float dt = (1. - smoothstep(.1, .17 + fw * sc * .7, fv.x)) * step(.3, fv.z);
      vec3 cc = fv.z > .82 ? vec3(1., .95, .88) : fv.z > .5 ? vec3(1., .5, .72) : vec3(.92, .36, .6); fa += dt * vis; fc += cc * dt * vis; }
    fa *= dcm; fc *= dcm; col = mix(col, fc * (uShC * 1.6 + uKeyC * 1.3), min(fa, 1.) * life * .7);
    col += fc * life * (.03 + em) * (.75 + .25 * sin(uTime * 2. + v1.z * 40.)) + green * (3.2 * em + 2.2 * exp(-max(age, 0.) / 3.6)) * life * (1. - uMn.x * .7); }
  { float rb = 90. * uBl.z + 520. * uBl.z * uBl.z, rn = r + (fbm(w * .03) - .5) * (6. + r * .04); col += (vec3(.82, 1., .66) * exp(-pow((rn - rb) / (2.5 + r * .014), 2.)) + alb * vec3(.5, .8, .4) * 6. * exp(-pow((rn - rb) / (14. + r * .06), 2.))) * uBl.w * step(.001, uBl.z); }
  /* dammen */
  { vec2 lp = (w - LC) / LR; float lk = length(lp) + (fbm(w * .012) - .5) * .32, lake = 1. - smoothstep(.97, 1.02, lk), shore = smoothstep(1.18, 1.02, lk) * (1. - lake);
    col *= 1. - .35 * shore; col += vec3(.05, .05, .042) * shore * smoothstep(1.02, 1.1, lk) * (1. - life);
    if (lake > 0.) { vec3 Nw = normalize(vec3((vn(w * .3 + uTime * .12) - .5) * .1, 1., (vn(w * .3 + 5. - uTime * .1) - .5) * .1)), R = reflect(-V, Nw);
      float fr = .05 + .95 * pow(1. - max(dot(V, Nw), 0.), 4.);
      vec3 sm = vec3(.06, .066, .04) * (.6 + .5 * fbm(w * .02 + uTime * .01)) * uSm.x, cs = vec3(.006, .009, .018);
      vec3 q = R * 95., i = floor(q), f = fract(q) - .5; float rr = hs(dot(i, vec3(1., 57., 113.))); cs += vec3(.7, .8, 1.) * step(.984, rr) * smoothstep(.34, .05, length(f)) * .6 * uMn.y;
      cs = mix(cs, mix(vec3(1., .78, .56), vec3(.5, .62, .88), smoothstep(0., .5, R.y)), uDy.x);
      float gl = pow(max(dot(R, uMoon), 0.), 420.) * 2.5 + pow(max(dot(R, uMoon), 0.), 40.) * .12;
      vec3 wc = vec3(.008, .012, .014) + mix(cs, sm, uSm.x) * fr + vec3(.8, .88, 1.) * gl * uLk.y;
      wc = mix(wc * vec3(.8, .7, .45) + vec3(.012, .011, .006), wc, uLk.x); wc += vec3(.06, .08, .1) * uMn.z * fr * (1. - uMn.x) * uLk.x;
      wc += vec3(.82, 1., .66) * exp(-pow((r - (90. * uBl.z + 520. * uBl.z * uBl.z)) / 9., 2.)) * uBl.w * .7 * step(.001, uBl.z);
      col = mix(col, wc, lake); } }
  { vec2 dv = w - uSh.xy; col *= 1. - uSh.w * exp(-dot(dv, dv) / (uSh.z * uSh.z)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Stein og andre ting (mykt): én farge med korn, lys fra sporblomstene, sprekkene og Seed Flare, og mose når enga lever (uLife). */
  const OBF = `varying vec3 vW, vN, vO; uniform vec3 uC; uniform vec4 uCk, uFl; uniform float uLife, uWet;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * 2.3 + vW.y * 1.9), n2 = vn(vW.xy * 7. + vW.z * 5.);
  vec3 alb = uC * (.7 + .5 * nz) * (.85 + .3 * n2); alb = mix(alb, alb * .55, uWet * .6);
  alb = mix(alb, vec3(.04, .1, .04) * (.7 + .6 * n2), uLife * smoothstep(.2, .75, N.y * .7 + nz * .5));
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.));
  float rim = pow(1. - max(dot(N, V), 0.), 3.) * max(dot(N, uRim) * .5 + .5, 0.); col += uRimC * rim * .12 * uRimK;
  col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * (uCk.y * 1.2 * max(-N.y * .6 + .5, 0.) * smoothstep(3., 0., vW.y) + uFl.w * 1.3 * max(N.y * .5 + .6, 0.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* De døde stilkene: tørre blomster med hengende hoder. Hver har sin plass, høyde og dreining (aP: x, z, høyde, frø). Vinden bøyer dem (uWd: retning og styrke), de
     rykker til når noe går forbi nede ved rota (uTw: x, z, radius, styrke), de dras innover mot steinen når Shaymin puster inn (uIn: styrke, rykk), og Seed Flare
     legger dem flate utover og blåser dem til støv (uBs: ringens radius, tiden siden slaget). */
  const STV = `attribute vec4 aP; attribute float aK; varying vec3 vW, vN; varying float vK, vY, vSd, vGo; uniform float uTime; uniform vec4 uWd, uTw, uIn, uBs;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya), hh = aP.z; vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  vec3 b = vec3(aP.x, 0., aP.y); float y = position.y, y2 = y * y, rr = length(b.xz), sw = sin(uTime * (1.3 + fract(sd * 3.)) + sd * 40.);
  vec2 rd = b.xz / max(rr, .01);
  vec2 bend = uWd.xy * uWd.z * (.7 + .3 * sw) + vec2(sw, cos(uTime * .9 + sd * 9.)) * .012;
  float dt = length(b.xz - uTw.xy), tw = uTw.w * (1. - smoothstep(uTw.z * .4, uTw.z, dt)); bend += vec2(sin(uTime * 31. + sd * 50.), cos(uTime * 27. + sd * 31.)) * tw * .1;
  bend -= rd * (uIn.x * (.75 + .25 * sw) + uIn.y * .5) * (.4 + .6 / (1. + rr * .012));
  float go = uBs.y < 0. ? 0. : clamp((uBs.x - rr) / 26., 0., 1.); bend += rd * go * 1.6; vGo = uBs.y < 0. ? 0. : clamp((uBs.x - rr) / 60. + (fract(sd * 7.7) - .5) * .3, 0., 1.);
  float bl = length(bend); vec3 w = b + vec3(p.x, p.y * (1. - min(bl * bl * .32, .8) * y), p.z) * hh + vec3(bend.x, 0., bend.y) * y2 * hh;
  vW = w; vN = normalize(n); vK = aK; vY = y; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const STF = `varying vec3 vW, vN; varying float vK, vY, vSd, vGo; uniform vec4 uCk, uFl; uniform float uLit;
${CO}
void main(){ float nz = vn(vW.xz * 3.1 + vW.y * 2.3 + vSd * 9.); if (vGo > 0. && nz * .8 + vY * .2 < vGo * 1.15) discard;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 alb = (vK < .5 ? vec3(.085, .07, .052) : vK < 1.5 ? vec3(.06, .048, .036) : vec3(.1, .085, .06)) * (.7 + .6 * nz);
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.));
  float rim = pow(1. - max(dot(N, V), 0.), 2.) * max(dot(N, uRim) * .5 + .5, 0.); col += uRimC * rim * .1 * uRimK;
  float rr = length(vW.xz); col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * (uCk.y * 2.5 * smoothstep(uCk.x + 4., uCk.x - 6., rr) * (1. - vY * .7) / (1. + rr * .02) + uFl.w * 3. / (1. + rr * rr * .0015));
  col += vec3(.7, .9, .45) * smoothstep(.0, .12, vGo) * (1. - smoothstep(.12, .3, vGo)) * .22;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Blomstene (mykt): sporblomstene under potene, spirene og enga. Hver har plass, størrelse og frø (aP), og når den springer ut og når den visner (aT). Den spretter opp
     med et lite overskudd, lyser sterkt et øyeblikk og falmer til en glo (uEm = det som står igjen). Vinden bøyer dem (uWd), og skriket går gjennom dem som en ring (uGu). */
  const FWV = `attribute vec4 aP, aT; attribute float aK; varying vec3 vW, vN; varying float vK, vSd, vAge, vWl, vU; uniform float uTime; uniform vec4 uWd, uGu;
float bk(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.7 * q + 1.7) + 1.; }
void main(){ float sd = aP.w, age = uTime - aT.x, g = age <= 0. ? 0. : bk(age / .24), wl = clamp((uTime - aT.y) / .55, 0., 1.); wl = wl * wl * (3. - 2. * wl);
  float ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position;
  if (aK > .5) { p.xz *= mix(.3, 1., clamp((age - .04) / .3, 0., 1.)) * (1. - .3 * wl); p.y -= length(position.xz) * 1.1 * wl; }
  p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  float sc = aP.z * g * (1. - .25 * wl), h = position.y; vec3 b = vec3(aP.x, 0., aP.y); float rr = length(b.xz); vec2 rd = b.xz / max(rr, .01);
  float sw = sin(uTime * (1.7 + fract(sd * 3.)) + sd * 40.);
  vec2 bend = uWd.xy * uWd.z * (.6 + .4 * sw) + rd * uGu.y * exp(-pow((rr - uGu.x) / (6. + rr * .05), 2.)) + vec2(fract(sd * 5.) - .5, fract(sd * 9.) - .5) * .6 * wl;
  vec3 w = b + p * sc + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * sc * 1.6;
  vW = w; vN = normalize(n); vK = aK; vSd = sd; vAge = age; vWl = wl; vU = h; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FWF = `varying vec3 vW, vN; varying float vK, vSd, vAge, vWl, vU; uniform vec4 uFl; uniform float uEm;
${CO}
void main(){ if (vAge <= 0.) discard; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float hue = fract(vSd * 7.31);
  vec3 pc = hue < .62 ? vec3(1., .5, .68) : hue < .8 ? vec3(.96, .93, .9) : hue < .92 ? vec3(.9, .24, .22) : vec3(.62, .44, .92);
  vec3 alb = vK < .5 ? vec3(.08, .2, .08) : vK < 1.5 ? pc * (.7 + .3 * vn(vW.xz * 9. + vW.y * 7.)) : vec3(1., .86, .4); alb = mix(alb, vec3(.06, .045, .035), vWl);
  vec3 col = alb * (uShC * 1.2 + uKeyC * (max(dot(N, uKey), 0.) * .65 + .3));
  float glow = (1.5 * exp(-vAge / .45) + uEm * (.5 + .5 * exp(-vAge / 2.5))) * (1. - vWl) * step(.5, vK);
  col += alb * uKeyC * pow(max(dot(normalize(vW - cameraPosition), uKey), 0.), 2.) * .45 * step(.5, vK) + alb * glow + alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * uFl.w * 3.;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Graset i enga: tuster av blader som skyter opp når blomstringen når dem */
  const GSV = `attribute vec4 aP, aT; varying vec3 vW, vN; varying float vY, vSd, vAge; uniform float uTime; uniform vec4 uWd, uGu;
float bk(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.2 * q + 1.2) + 1.; }
void main(){ float sd = aP.w, age = uTime - aT.x, g = age <= 0. ? 0. : bk(age / .4), ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  vec3 b = vec3(aP.x, 0., aP.y); float h = position.y, rr = length(b.xz); vec2 rd = b.xz / max(rr, .01); float sw = sin(uTime * (1.5 + fract(sd * 3.)) + sd * 40. + b.x * .2);
  vec2 bend = uWd.xy * uWd.z * (.7 + .5 * sw) + rd * uGu.y * exp(-pow((rr - uGu.x) / (6. + rr * .05), 2.));
  vec3 w = b + p * vec3(1., aP.z * g, 1.) + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * aP.z * 1.5;
  vW = w; vN = normalize(n); vY = h; vSd = sd; vAge = age; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const GSF = `varying vec3 vW, vN; varying float vY, vSd, vAge; uniform vec4 uFl, uDy;
${CO}
void main(){ if (vAge <= 0.) discard; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 alb = mix(vec3(.02, .06, .028), vec3(.07, .17, .06), vY) * (.75 + .5 * fract(vSd * 9.7)) * (1. + 2. * uDy.x);
  vec3 col = alb * (uShC * 1.3 + uKeyC * (max(dot(N, uKey), 0.) * .5 + .45));
  col += uRimC * pow(1. - abs(dot(N, V)), 2.) * vY * .05 * uRimK + alb * vec3(.8, 1., .6) * 1.2 * exp(-vAge / .5);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Trakta: disen som dras ned fra himmelen og inn i ryggen. Et rør fra lokket (s = 0) ned til tuppen (s = 1), tegnet som mørk dis i lag (ikke lys), tettest i kanten.
     uFn = (hvor langt ned den har nådd, radien oppe, dreiningen, klumpens plass langs røret) · uFn2 = (klumpens størrelse, tuppens høyde, styrke, slingring) */
  const FNV = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uFn, uFn2; uniform float uTime;
void main(){ float s = 1. - position.y, ext = uFn.x, yy = ${HC}. - s * ext * (${HC}. - uFn2.y);
  float rr = mix(uFn.y, .7, pow(s, .3)) * (1. + uFn2.x * exp(-pow((s - uFn.w) / .06, 2.))) * mix(1., .3 + .7 * ext, s);
  float th = atan(position.z, position.x) + uFn.z * (.4 + 2.2 * s);
  vec2 cx = vec2(sin(s * 5. + uTime * .7), cos(s * 4.1 + uTime * .55)) * uFn2.w * s * (1. - s) * 4.;
  vec3 w = vec3(cos(th) * rr + cx.x, yy, sin(th) * rr + cx.y); vW = w; vN = normalize(vec3(cos(th), .12, sin(th))); vQ = vec2(th, s); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FNF = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uFn, uFn2;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW); float f = abs(dot(normalize(vN), V)), rimA = 1. - smoothstep(0., .8, f);
  float n = fbm(vec2(vQ.x * 2.2 + vQ.y * 6., vQ.y * 16. - uTime * 2.8)), st = smoothstep(.28, .72, n);
  float a = min(1., (rimA * .6 + .55) * (.55 + .6 * st)) * uFn2.z * smoothstep(0., .1, vQ.y) * (.62 + .38 * vQ.y);
  vec3 c = mix(vec3(.012, .015, .01), vec3(.09, .1, .055), st * .5 + rimA * .3);
  gl_FragColor = vec4(c * a, a); }`;
  /* Det som dras inn langs bakken: dotter av dis og aske i en spiral mot steinen (aS: radius, vinkel, høyde, frø). uIf = (fasen, styrke, høyden den ender i, vridningen) */
  const INV = `attribute vec4 aS; varying float vA, vSd; uniform vec4 uIf; uniform float uPs;
void main(){ float s = fract(uIf.x * (.6 + .8 * aS.w) + aS.w * 13.7), k = 1. - s, r = aS.x * pow(k, 1.6) + .3, th = aS.y + uIf.w * (1. - k) * (2. + 3. * aS.w), y = aS.z * k + uIf.z * pow(1. - k, 3.);
  vec4 mv = viewMatrix * vec4(cos(th) * r, y, sin(th) * r, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(520. * (.5 + aS.w) * (.35 + .65 * k) / max(-mv.z, .3), 2., 110.) * uPs;
  vA = uIf.y * smoothstep(0., .14, s) * smoothstep(1., .86, s); vSd = aS.w; }`;
  const INF = `varying float vA, vSd;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float a = (1. - r) * (1. - r) * vA * .55; vec3 c = mix(vec3(.03, .034, .022), vec3(.085, .09, .055), vSd) * mix(1.15, .7, q.y * .5 + .5); gl_FragColor = vec4(c * a, a); }`;
  /* Seed Flare: blomsten av lys. Tolv kronblader i to kranser som står som en knopp og slår ut (aI: retningen og kransen). uFp = (hvor åpen, lengden, tiden, hvor mye den
     er gått i oppløsning) · uFp2 = (styrke, bølgen som går fra rota og ut, _, _). Tegnet i lag med mørkt hjerte ved rota: Shaymin er den mørke kjernen. */
  const PTV = `attribute vec2 aI; varying vec2 vQ; varying float vWh; varying vec3 vW; uniform vec4 uFp; uniform vec3 uFc;
void main(){ float u = position.y, v = position.x, wh = aI.y, az = aI.x, aop = mix(.1, mix(1.02, 1.4, wh), uFp.x);
  vec2 p = vec2(0.); float du = u / 6.; for (int i = 0; i < 6; i++) { float uu = (float(i) + .5) * du, a = aop * (.22 + .78 * pow(uu, .8)); p += vec2(sin(a), cos(a)) * du; }
  float L = uFp.y * mix(.7, 1., wh), w = L * mix(.3, .36, wh) * pow(sin(3.14159 * pow(u, .7)), .85), a = aop * (.22 + .78 * pow(u, .8));
  vec3 rad = vec3(sin(az), 0., cos(az)), tn = vec3(cos(az), 0., -sin(az)), nr = rad * cos(a) - vec3(0., 1., 0.) * sin(a);
  float cup = v * v * .2 * w + sin(v * 3. + u * 9. + uFp.z * 5.) * .02 * L * uFp.w;
  vec3 q = uFc + rad * p.x * L + vec3(0., 1., 0.) * p.y * L + tn * v * w + nr * cup; vW = q; vQ = vec2(u, v); vWh = wh; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`;
  const PTF = `varying vec2 vQ; varying float vWh; varying vec3 vW; uniform vec4 uFp, uFp2;
${CO}
void main(){ float u = vQ.x, v = vQ.y, edge = 1. - pow(abs(v), 2.6), vein = smoothstep(.32, .5, abs(fract(v * 3.5 + .5) - .5));
  float n = fbm(vec2(u * 7. - uFp.z * .5, v * 2.5 + vWh * 9.)), er = smoothstep(uFp.w - .25, uFp.w + .1, n + (1. - u) * .4);
  vec3 col = mix(vec3(.62, .95, .42), vec3(1., .45, .68), smoothstep(.1, .8, u)) * (.55 + .45 * vein) * (.8 + .4 * smoothstep(.55, 1., abs(v)));
  float wv = 1. + 1.3 * exp(-pow((u - uFp2.y) / .12, 2.)), a = edge * er * smoothstep(.02, .16, u) * smoothstep(1., .93, u) * uFp2.x;
  gl_FragColor = vec4(col * a * .4 * wv * (.75 + .5 * n), a * .62); }`;

  /* ---------- Byggeklosser ---------- */
  const merge = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0]; n += g.attributes.position.count; return [g, p[1] || 0]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Kk = new Float32Array(n); let o = 0;
    for (const [g, k] of gs) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(k, o, o + c); o += c; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('aK', new T.BufferAttribute(Kk, 1)); return out; };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  const inLake = (x, z, m) => Math.hypot((x - LAKE.c[0]) / LAKE.r[0], (z - LAKE.c[1]) / LAKE.r[1]) < (m || 1.08);

  /* Stilkene: tette rundt scenen, tynnere utover. Åpent der Shaymin går, rundt steinen og der kameraene står. */
  const PATHZ = 5.2;   /* veien inn i bildet ligger langs z = PATHZ */
  const STALKS = (() => { const L = []; for (let i = 0; L.length < 1500 && i < 9000; i++) { const a = rnd(i, 1) * TAU, r = 5 + 330 * Math.pow(rnd(i, 2), 1.25), x = cos(a) * r, z = sin(a) * r;
      if (Math.hypot(x, z) < 9 || (Math.hypot(x, z) < 22 && rnd(i, 7) < 0.55)) continue; if (z > 0 && abs(x - z * 0.46) < 4.5 + z * 0.05 && z < 34) continue; if (z > 7.6 && z < 24 && x > -14 && x < 5) continue; if (z > 0 && z < 30 && abs(x - 0.8) < 4.5) continue; if (x > -34 && x < -4 && abs(z - PATHZ) < 2.6) continue; if (x >= -5 && x < 1 && z > 0 && z < 7.5 && abs(z - PATHZ) < 3.2) continue;
      if (inLake(x, z, 1.02)) continue; L.push([x, z, (2.6 + 5.2 * rnd(i, 3) * rnd(i, 5)) * (0.8 + 0.4 * rnd(i, 6)), rnd(i, 4)]); }
    return L; })();

  const tauB = r => (-90 + Math.sqrt(8100 + 2080 * r)) / 1040;   /* når blomstringen når avstanden r fra steinen (s etter det andre bass-slaget): starter rolig og løper fra oss */
  /* enga: blomster og gras rundt steinen, tettest innerst. De fleste springer ut når ringen når dem, noen kommer etter */
  const MEADOW = (() => { const L = []; for (let i = 0; L.length < 2500 && i < 9000; i++) { const a = rnd(i, 71) * TAU, r = 3.6 + 175 * Math.pow(rnd(i, 72), 0.8), x = cos(a) * r, z = sin(a) * r; if (inLake(x, z, 1.04)) continue;
      L.push([x, z, 0.85 + 0.75 * rnd(i, 73), rnd(i, 74), Q.BOOM + tauB(r) + 0.2 * rnd(i, 75) + (rnd(i, 76) > 0.72 ? 0.6 + 4.5 * rnd(i, 77) : 0)]); } return L; })();
  const GRASS = (() => { const L = []; for (let i = 0; L.length < 5600 && i < 12000; i++) { const a = rnd(i, 81) * TAU, r = 3.3 + 150 * Math.pow(rnd(i, 82), 0.85), x = cos(a) * r, z = sin(a) * r; if (inLake(x, z, 1.03)) continue;
      L.push([x, z, 0.9 + 1.7 * rnd(i, 83) * rnd(i, 86), rnd(i, 84), Q.BOOM + tauB(r) - 0.04 + 0.16 * rnd(i, 85)]); } return L; })();
  /* spirene: tre frø lander foran kameraet på de tre små slagene, og noen flere rundt */
  const SPROUT = [[-13.9, 17.4, 0.8, 0.13, Q.SP[0]], [-10.2, 16.3, 0.95, 0.52, Q.SP[1]], [-9.85, 12.9, 1.0, 0.31, Q.SP[2]]];
  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uSm: K.uv(V4(1, 1e5, 0, 0)), uSm2: K.uv(V4(0.4, 1, 0, 0)), uMn: K.uv(V4(0, 0, 0.3, 0)), uMoon: K.uv(V3(...MOON)), uCtr: K.uv(V3(0, HC, 0)),
      uCk: K.uv(V4(0, 0, 0, 0)), uFl: K.uv(V4(0, 0, 3, 0)), uWet: K.uv(0), uDy: K.uv(V4(0, 0, 0, 0)) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen */
    S.sky = addM(new T.SphereGeometry(400, 48, 28), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* bakken */
    S.GU = { uPL: K.uv(Array.from({ length: 12 }, () => V4(0, 0, 0, 0))), uBl: K.uv(V4(0, 0, 0, 0)), uSh: K.uv(V4(0, 0, 1, 0)), uLk: K.uv(V4(0, 0, 0, 0)) };
    S.gnd = addM(new T.PlaneGeometry(14000, 14000).rotateX(-PI / 2), sh(VSD, GRF, S.GU));
    /* steinen: en lav, flat kampestein */
    S.RK = { uC: K.uv(K.u3('#77767c')), uLife: K.uv(0) }; S.rockM = sh(VSD, OBF, S.RK, { side: T.DoubleSide });
    { const m = K.boulder(2.9, 31, { d: 3, j: 0.16, sy: 0.74, cap: ROCKH, mat: S.rockM }); m.position.set(ROCK[0], 0, ROCK[1]); m.scale.set(1.05, 1, 0.92); m.frustumCulled = false; S.scene.add(m); S.rock = m; }
    for (let i = 0; i < 26; i++) { const a = rnd(i, 41) * TAU, r = 3.4 + 60 * rnd(i, 42) * rnd(i, 46), x = cos(a) * r, z = sin(a) * r; if (x > -30 && x < 0 && abs(z - PATHZ) < 1.6) continue;
      const m = K.boulder(0.25 + 0.9 * rnd(i, 43) * rnd(i, 47), 60 + i, { d: 1, j: 0.24, sy: 0.6, flat: 1, mat: S.rockM }); m.position.set(x, 0.05, z); m.frustumCulled = false; S.scene.add(m); }
    /* stilkene: stengel, to tørre blader og et hode som henger */
    { const parts = [[new T.CylinderGeometry(0.006, 0.014, 1, 5, 4).translate(0, 0.5, 0), 0]];
      for (let i = 0; i < 2; i++) { const g = new T.PlaneGeometry(0.05, 0.3, 1, 3); g.translate(0, 0.15, 0); g.rotateX(0.9 + 0.5 * i); g.rotateY(i * 2.4 + 0.5); g.translate(0, 0.28 + 0.24 * i, 0); parts.push([g, 1]); }
      { const g = new T.SphereGeometry(0.075, 7, 5); g.scale(1, 0.5, 1); g.rotateX(0.9); g.translate(0, 0.99, 0.05); parts.push([g, 2]);
        const g2 = new T.ConeGeometry(0.1, 0.07, 7, 1, true); g2.rotateX(0.9 + PI); g2.translate(0, 0.965, 0.02); parts.push([g2, 1]); }
      const g0 = merge(T, parts), n = STALKS.length, A = new Float32Array(n * 4); STALKS.forEach((q, i) => A.set(q, i * 4));
      S.SU = { uWd: K.uv(V4(WIND[0], WIND[2], 0.05, 0)), uTw: K.uv(V4(0, 0, 1, 0)), uIn: K.uv(V4(0, 0, 0, 0)), uBs: K.uv(V4(0, -1, 0, 0)), uLit: K.uv(0) };
      S.stalks = addM(inst(T, g0, n, { aP: [A, 4] }), sh(STV, STF, S.SU, { side: T.DoubleSide })); }
    /* blomstene: en stilk, seks kronblader og et øye. Tre flokker: sporet under potene, spirene etter Seed Flare, og enga */
    const flowerG = (() => { const parts = [[new T.CylinderGeometry(0.018, 0.026, 0.5, 5, 1).translate(0, 0.25, 0), 0]];
      for (let k = 0; k < 6; k++) { const g = new T.PlaneGeometry(0.3, 0.46, 2, 3); g.translate(0, 0.23, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.46; P.setX(i, P.getX(i) * (0.3 + 0.7 * Math.pow(sin(PI * min(1, y * 0.85 + 0.08)), 0.7))); P.setZ(i, 0.05 * sin(PI * y)); }
        g.computeVertexNormals(); g.rotateX(1.02); g.rotateY(k * PI / 3); g.translate(0, 0.5, 0); parts.push([g, 1]); }
      parts.push([new T.SphereGeometry(0.075, 6, 4).translate(0, 0.53, 0), 2]); return merge(T, parts); })();
    const mkFl = (L, em) => { const n = L.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set([q[4], q[5] == null ? 1e9 : q[5], 0, 0], i * 4); });
      const U2 = { uWd: K.uv(V4(WIND[0], WIND[2], 0.05, 0)), uGu: K.uv(V4(0, 0, 0, 0)), uEm: K.uv(em) }, m = addM(inst(T, flowerG, n, { aP: [A, 4], aT: [B, 4] }), sh(FWV, FWF, U2, { side: T.DoubleSide })); m.U2 = U2; return m; };
    S.trail = mkFl(TRAIL, 0.4); S.sprouts = mkFl(SPROUT, 0.35); S.meadow = mkFl(MEADOW, 0.1);
    { const parts = []; for (let k = 0; k < 5; k++) { const g = new T.PlaneGeometry(0.11, 1, 1, 3); g.translate(0, 0.5, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (1 - Math.pow(y, 1.6))); }
        g.rotateX(0.18 + 0.4 * rnd(k, 3)); g.rotateY(k * 1.3 + 0.4); g.translate(0.12 * cos(k * 1.3), 0, 0.12 * sin(k * 1.3)); g.computeVertexNormals(); parts.push([g, 0]); }
      const g0 = merge(T, parts), n = GRASS.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4); GRASS.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set([q[4], 0, 0, 0], i * 4); });
      S.GS = { uWd: K.uv(V4(WIND[0], WIND[2], 0.05, 0)), uGu: K.uv(V4(0, 0, 0, 0)) }; S.grass = addM(inst(T, g0, n, { aP: [A, 4], aT: [B, 4] }), sh(GSV, GSF, S.GS, { side: T.DoubleSide })); }
    /* trakta og det som dras inn langs bakken */
    S.FN = { uFn: K.uv(V4(0, 60, 0, 0)), uFn2: K.uv(V4(0, ROCKH + 2.5, 0, 1)) }; S.funnel = addM(new T.CylinderGeometry(1, 1, 1, 36, 48, true).translate(0, 0.5, 0), sh(FNV, FNF, S.FN, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.funnel.renderOrder = 5;
    { const n = 320, A = new Float32Array(n * 4), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) A.set([16 + 190 * rnd(i, 501), rnd(i, 502) * TAU, 0.4 + 5.5 * rnd(i, 503) * rnd(i, 504), rnd(i, 505)], i * 4);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new T.BufferAttribute(A, 4));
      S.IF = { uIf: K.uv(V4(0, 0, ROCKH + 2.4, 1.2)) }; S.inflow = new T.Points(g, sh(INV, INF, S.IF, K.blend.soft())); S.inflow.frustumCulled = false; S.inflow.renderOrder = 4; S.scene.add(S.inflow); }
    /* Seed Flare: tolv kronblader av lys */
    { const g0 = new T.PlaneGeometry(2, 1, 6, 18).translate(0, 0.5, 0), A = new Float32Array(24); for (let i = 0; i < 12; i++) A.set([(i % 6) * PI / 3 + (i < 6 ? 0.2 : 0.2 + PI / 6), i < 6 ? 0 : 1], i * 2);
      S.PT = { uFp: K.uv(V4(0, 0, 0, 0)), uFp2: K.uv(V4(0, 0, 0, 0)), uFc: K.uv(V3(LND[0], ROCKH + 1.6, LND[2])) }; S.petals = addM(inst(T, g0, 12, { aI: [A, 2] }), sh(PTV, PTF, S.PT, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.petals.renderOrder = 6; }
    /* frøene, regnet, støvet og pollenet (partikler) */
    const pt = (n, init, o, ro) => { const m = K.pts(n, init, o); m.renderOrder = ro || 7; m.frustumCulled = false; S.scene.add(m); return m; };
    S.seeds = pt(900, i => { const a = rnd(i, 601) * TAU, sp = 40 + 230 * rnd(i, 602) * rnd(i, 606), up = 25 + 110 * rnd(i, 603); return { p: [LND[0] + cos(a) * 1.5, ROCKH + 1.5, LND[2] + sin(a) * 1.5], v: [cos(a) * sp, up, sin(a) * sp], s: rnd(i, 604), b: 0.03 * rnd(i, 605), l: 1.6 + 1.6 * rnd(i, 607), z: 0.5 + 0.8 * rnd(i, 608) }; },
      { t0: Q.FLARE, g: 62, drag: 0.5, add: 1, px: 36, c: ['#f6ffd8', '#b6ee7c', '#27521b'], fade: 0.55, floor: 0.05 });
    S.rain = pt(520, i => { const a = rnd(i, 611) * TAU, r = 75 * Math.sqrt(rnd(i, 612)); return { p: [cos(a) * r, 26 + 60 * rnd(i, 613), sin(a) * r], v: [3, -72 - 20 * rnd(i, 614), 1], s: rnd(i, 615), b: 1.5 * rnd(i, 616), l: 1.3, z: 0.4 + 0.5 * rnd(i, 617) }; },
      { t0: Q.ACC - 0.1, add: 1, px: 22, c: ['#cfe6ff', '#9fc0e6', '#6f8fb6'], fade: 0.9, floor: 0.02, a: 0.75 });
    S.dust = pt(110, i => { const a = rnd(i, 621) * TAU, sp = 60 + 110 * rnd(i, 622), r = 3 + 5 * rnd(i, 623); return { p: [cos(a) * r, 0.6 + 3 * rnd(i, 624) * rnd(i, 625), sin(a) * r], v: [cos(a) * sp, 2 + 10 * rnd(i, 626) * rnd(i, 627), sin(a) * sp], s: rnd(i, 628), b: 0.12 * rnd(i, 629), l: 2.6 + 2.4 * rnd(i, 630), z: 6 + 9 * rnd(i, 631) }; },
      { t0: Q.FLARE, drag: 1.7, a: 0.3, c: ['#5c6a48', '#3a4230', '#1c2018'], sz0: 0.4, sz1: 2.4, fade: 0.3, shade: 1 }, 4);
    S.motes = pt(700, i => { const a = rnd(i, 641) * TAU, r = 6 + 480 * Math.pow(rnd(i, 642), 1.4); return { p: [cos(a) * r, 0.4 + 0.8 * rnd(i, 643), sin(a) * r], v: [1.2 + rnd(i, 644), 1.1 + 2.6 * rnd(i, 645), 0.5 * (rnd(i, 646) - 0.5)], s: rnd(i, 647), b: tauB(r) + 0.5 * rnd(i, 648), l: 2.4 + 2.5 * rnd(i, 649), z: 0.5 + 0.9 * rnd(i, 650) }; },
      { t0: Q.BOOM, add: 1, px: 30, c: ['#f4ffd0', '#ffc2dc', '#5a8a3a'], fade: 0.4, sway: 0.25, a: 0.8 });
    S.pollen = pt(150, i => { const a = rnd(i, 661) * TAU, r = 4 + 60 * Math.sqrt(rnd(i, 662)); return { p: [cos(a) * r - 4, 0.6 + 4.5 * rnd(i, 663), sin(a) * r], v: [0.9 + 0.8 * rnd(i, 664), 0.12 * (rnd(i, 665) - 0.3), 0.25 * (rnd(i, 666) - 0.5)], s: rnd(i, 667), b: 9 * rnd(i, 668), l: 9, z: 0.4 + 0.7 * rnd(i, 669) }; },
      { loop: 1, add: 1, px: 26, c: ['#eaffd0', '#ffd0e4', '#eaffd0'], fade: 0.75, sway: 0.5, a: 0.55 });
  };

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram), med plass og dreining regnet for hvert ben, så beina kan stå med IK.
     Forbeinet er Arm → ForeArm → Hand (to korte ledd under kroppen), og Shoulder er skulderbladet inne i pelsen. Bakbeinet er Thigh → Foot → Toe. ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, bn = s => String(s || '').replace(/_\d+$/, ''), par = {}, V3 = (x, y, z) => new T.Vector3(x, y, z);
    for (const n in B) { const p = B[n].b.parent, pn = p && p.isBone ? bn(p.name) : null; par[n] = pn && B[pn] ? pn : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = new T.Quaternion(), m4 = new T.Matrix4();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return new T.Quaternion().setFromRotationMatrix(m4); };
    const POLE = V3(0, 0.25, -1).normalize();
    /* et bein: øvre ledd (hofta), nedre ledd og enden. Hvilestillingen gir lengdene og retningene; planet bøyen ligger i, regnes fra en fast pol (albuen og hasen peker bakover) */
    const mkLeg = (up, lo, en) => { const pu = B[up].p, pl = B[lo].p, pe = B[en].p, a0 = pl.clone().sub(pu), b0 = pe.clone().sub(pl), L1 = a0.length(), L2 = b0.length(), v0 = pe.clone().sub(pu).normalize();
      a0.normalize(); b0.normalize(); const u0 = POLE.clone().addScaledVector(v0, -POLE.dot(v0)).normalize(), n0 = v0.clone().cross(u0).normalize(); return { up, lo, en, L1, L2, a0, b0, n0, h: pe.y, rest: pe.clone() }; };
    const LEGS = [mkLeg('L-Arm', 'L-ForeArm', 'L-Hand'), mkLeg('R-Arm', 'R-ForeArm', 'R-Hand'), mkLeg('L-Thigh', 'L-Foot', 'L-Toe'), mkLeg('R-Thigh', 'R-Foot', 'R-Toe')];   /* FL, FR, HL, HR */
    const G = { R, B, AX, Dabs, Pabs, LEGS, par,
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg && B[n]) R.rot(n, AX[ax], deg * RAD); return G; },
      rotV(n, v, deg) { if (deg && B[n]) R.rot(n, v, deg * RAD); return G; },
      /* beinet i: enden (håndleddet eller tåleddet) settes i punktet A i figurens ramme. Gir hvor strakt beinet er (1 = helt) */
      leg(i, A, pitch) { const L = LEGS[i], H = Pabs(L.up), v = A.clone().sub(H); let d = v.length(); const dm = L.L1 + L.L2 - 0.0005, dn = abs(L.L1 - L.L2) + 0.004, d0 = d; d = max(dn, min(dm, d)); v.normalize();
        const ca = max(-1, min(1, (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d))), sa = Math.sqrt(1 - ca * ca), u = POLE.clone().addScaledVector(v, -POLE.dot(v)).normalize(), n1 = v.clone().cross(u).normalize();
        const kn = H.clone().addScaledVector(v, L.L1 * ca).addScaledVector(u, L.L1 * sa), E = H.clone().addScaledVector(v, d), a1 = kn.clone().sub(H).normalize(), b1 = E.clone().sub(kn).normalize();
        setAbs(L.up, basis(a1, n1).multiply(basis(L.a0, L.n0).invert())); setAbs(L.lo, basis(b1, n1).multiply(basis(L.b0, L.n0).invert()));
        setAbs(L.en, pitch ? new T.Quaternion().setFromAxisAngle(AX.x, pitch * RAD) : ID); return d0 / dm; },
      /* roten: figurens origo (mellom potene, på bakken) settes i verden, med kursen psi (0 = mot +z, 90° = mot +x) */
      place(p, psi) { f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(SC); f.root.position.set(p[0], p[1], p[2]); G.psi = psi; G.rp = p; return G; },
      toFig(w) { const c = cos(G.psi), s = sin(G.psi), x = (w[0] - G.rp[0]) / SC, y = (w[1] - G.rp[1]) / SC, z = (w[2] - G.rp[2]) / SC; return V3(x * c - z * s, y, x * s + z * c); },
      toW(p) { const c = cos(G.psi), s = sin(G.psi); return [G.rp[0] + SC * (p.x * c + p.z * s), G.rp[1] + SC * p.y, G.rp[2] + SC * (-p.x * s + p.z * c)]; },
      at(n) { return G.toW(Pabs(n)); } };
    return G; };

  /* Kronbladene: hver blomst er et midtben og seks kronblader rundt. open = hvor åpen (0 = knopp, 1 = som modellen står, over 1 = slått helt ut). Bladet dreies om aksen
     som står vinkelrett på midtaksen og bladets retning, så det foldes inn mot midten. */
  const FLOW = [['L-FeelerA01', 'L-FeelerA0', 2], ['R-FeelerA01', 'R-FeelerA0', 2], ['FeelerB1', 'FeelerB', 2], ['FeelerC1', 'FeelerC', 2], ['FeelerD1', 'FeelerD', 2], ['FeelerE1', 'FeelerE', 2], ['FeelerF1', 'FeelerF', 2]];
  const mkFlowers = (T, G) => FLOW.map(([c, pre, i0]) => { const B = G.B, pc = B[c].p, pet = []; let ax = new T.Vector3();
    for (let i = i0; i < i0 + 6; i++) { const n = pre + i; if (B[n]) pet.push(n); }
    const dirs = pet.map(n => B[n].p.clone().sub(pc)); for (let i = 0; i < dirs.length; i++) ax.add(dirs[i].clone().cross(dirs[(i + 1) % dirs.length]));
    ax.normalize(); if (ax.dot(pc.clone().sub(new T.Vector3(0, 0.25, 0))) < 0) ax.negate();   /* midtaksen peker ut fra kroppen */
    return { c, pet, ax, hinge: dirs.map(d => ax.clone().cross(d).normalize()) }; });
  const setFlowers = (S, open) => { const G = S.G; S.flSc = S.FLW.map((F, k) => { const o = typeof open === 'number' ? open : open[k], a = (1 - o) * 78; if (abs(a) > 0.01) F.pet.forEach((n, i) => G.rotV(n, F.hinge[i], a)); return o <= 0.02 ? 0.001 : mix(0.3, 1, c01(o)) * (o > 1 ? 1 + 0.25 * (o - 1) : 1); });
    if (!G.R.post) G.R.post = () => { if (S.flSc) S.FLW.forEach((F, k) => { G.B[F.c].b.scale.setScalar(S.flSc[k]); }); }; };   /* skalaen settes etter dreiningene (riggens post), for posene setter bare dreining og plass */

  /* ---------- Bevegelsen: veien, potene og holdningene, alt som rene funksjoner av tiden ----------
     Veien er kroppens midtpunkt på bakken (center) og kursen (psiAt). Potene står der de landet (EV: hendelser per pote) og flyttes i et sving til neste nedslag; i lufta
     henger de under kroppen (fri). Innløpet er et trav som bremser: hvert par av poter lander på et klokkeslag i låta (Q.CH), og under forpoten springer det ut en blomst. */
  const OFF = [[0.095, 0.136], [-0.095, 0.136], [0.107, -0.097], [-0.107, -0.097]];   /* potenes plass under kroppen i hvile (modellens mål; x til venstre, z fram): FL, FR, HL, HR */
  const HOFF = [0.018, 0.018, 0.030, 0.030];                                             /* håndleddets og tåleddets høyde over sålen */
  const footW = (c, psi, i, lead, wide) => { const o = OFF[i], cs = cos(psi), sn = sin(psi), x = o[0] * SC * (wide || 1), z = o[1] * SC + (lead || 0); return [c[0] + x * cs + z * sn, c[1], c[2] - x * sn + z * cs]; };
  const linK = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } return k[k.length - 1][1]; };
  const smK = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return mix(a[1], b[1], sm5((t - a[0]) / (b[0] - a[0]))); } return k[k.length - 1][1]; };
  const stepK = (t, k) => { let v = k[0][1]; for (const q of k) if (t >= q[0]) v = q[1]; return v; };
  const tab = (f, a, b) => { const dt = 1 / 240, n = Math.ceil((b - a) / dt), A = [0]; for (let i = 1; i <= n; i++) A.push(A[i - 1] + f(a + (i - 0.5) * dt) * dt); const g = t => { const x = max(0, min(n - 1e-6, (t - a) / dt)), i = floor(x); return mix(A[i], A[i + 1], x - i); }; g.tot = A[n]; return g; };
  /* A: innløpet langs +x. Farten: løper, bremser hardt på det sjette klokkeslaget, og går ned i et rolig trav som stopper */
  const A0 = [-10.5, 0, PATHZ], TA0 = Q.CH[0] - 1.4, TA1 = Q.CH[11] + 0.22;
  const vA = t => t <= Q.CH[5] ? 8 : t < Q.CH[6] ? 4.3 + 3.7 * Math.exp(-(t - Q.CH[5]) / 0.07) : linK(t, [[Q.CH[6], 4.3], [Q.CH[7], 4.1], [Q.CH[8], 3.6], [Q.CH[9], 2.8], [Q.CH[10], 1.9], [Q.CH[11], 0.7], [TA1, 0]]);
  const dA = tab(vA, TA0, TA1), xA = t => A0[0] - (dA.tot - dA(max(TA0, min(TA1, t))));
  /* B: den snur seg mot sporet med et lite hopp. C: travet bort til steinen, satsen, hoppet opp og to små hopp som snur den mot dalen */
  const TB = [Q.LOW + 0.04, Q.LOW + 0.2], TC0 = 16.4, TTO = 17.84, TLD = 18.22, TKO = [-3.55, 0, 1.75], LND = [-0.12, ROCKH, 0.06];
  const PSIC = Math.atan2(TKO[0] - A0[0], TKO[2] - A0[2]), PSIS = -30 * RAD, HT = [[18.66, 18.82, PSIC, 46 * RAD], [18.98, 19.14, 46 * RAD, PSIS]];
  const vC = t => linK(t, [[TC0, 0], [TC0 + 0.34, 6.8], [TTO - 0.26, 6.8], [TTO, 3.6]]), dC = tab(vC, TC0, TTO), LC = Math.hypot(TKO[0] - A0[0], TKO[2] - A0[2]);
  const hopY = t => { for (const h of [TB].concat(HT)) if (t > h[0] && t < h[1]) { const u = (t - h[0]) / (h[1] - h[0]); return 1.15 * u * (1 - u); } return 0; };
  const center = t => { if (t < TA1) return [xA(t), 0, PATHZ]; if (t < TC0) return [A0[0], hopY(t), A0[2]];
    if (t < TTO) { const k = dC(t) / dC.tot; return [mix(A0[0], TKO[0], k), 0, mix(A0[2], TKO[2], k)]; }
    if (t < TLD) { const u = (t - TTO) / (TLD - TTO), k = u * (1.12 - 0.12 * u); return [mix(TKO[0], LND[0], k), ROCKH * u + 4 * 1.45 * u * (1 - u), mix(TKO[2], LND[2], k)]; }
    return [LND[0], ROCKH + hopY(t), LND[2]]; };
  const psiAt = t => t < TB[0] ? 90 * RAD : t < TB[1] ? mix(90, 0, sm5((t - TB[0]) / (TB[1] - TB[0]))) * RAD : t < TC0 ? 0 : t < TC0 + 0.4 ? mix(0, PSIC, sm5((t - TC0) / 0.4)) : t < HT[0][0] ? PSIC
    : t < HT[0][1] ? mix(HT[0][2], HT[0][3], sm5((t - HT[0][0]) / (HT[0][1] - HT[0][0]))) : t < HT[1][0] ? HT[0][3] : t < HT[1][1] ? mix(HT[1][2], HT[1][3], sm5((t - HT[1][0]) / (HT[1][1] - HT[1][0]))) : PSIS;
  /* potenes hendelser: { t: nedslaget, p: plassen, t0: når svinget starter, h: løftet, air: [fra, til] fri i lufta } */
  const PAIR = [[1, 2], [0, 3]];   /* FR + HL, og FL + HR */
  const EV = [[], [], [], []], LANDS = [];   /* LANDS: parenes nedslag i innløpet og travet (til støv, blomster og lyd) */
  { const LA = []; for (let k = 16; k >= 1; k--) LA.push(Q.CH[0] - 0.085 * k); for (const c of Q.CH) LA.push(c); LA.push(Q.CH[11] + 0.3, Q.CH[11] + 0.52);
    LA.forEach((tl, j) => { const pr = PAIR[j % 2], tp = j ? LA[j - 1] : tl - 0.085, tn = j + 1 < LA.length ? LA[j + 1] : tl + 0.3, c = center(tl), last = j >= LA.length - 2, lead = last ? 0 : 0.5 * (xA(tn) - xA(tl));
      for (const i of pr) EV[i].push({ t: tl, p: footW(c, 90 * RAD, i, lead), t0: tp + 0.1 * (tl - tp), h: min(0.5, 0.16 + 0.35 * (xA(tl) - xA(tp))) }); LANDS.push({ t: tl, f: pr[0], p: footW(c, 90 * RAD, pr[0], lead, 1.25), ch: j - 16 }); });
    /* B: hoppet som snur den mot sporet */
    for (let i = 0; i < 4; i++) EV[i].push({ t: TB[1] + (i > 1 ? 0.03 : 0), p: footW(A0, 0, i), t0: TB[0] - (i > 1 ? 0 : 0.02), h: 0.7, air: [TB[0], TB[1]] });
    /* C: travet mot steinen: et par lander hver gang kroppen har flyttet seg et lite steg */
    { let tl = TC0 + 0.1, j = 0, dl = 0; const LCt = []; for (let t = TC0; t < TTO - 0.17; t += 1 / 240) { const d = dC(t) / dC.tot * LC; if (t >= tl && d - dl >= 0.62) { LCt.push(t); dl = d; } } LCt.push(TTO - 0.15, TTO - 0.08);
      LCt.forEach((t1, k) => { const pr = PAIR[k % 2], tp = k ? LCt[k - 1] : TC0 + 0.04, tn = k + 1 < LCt.length ? LCt[k + 1] : TTO, c = center(t1), ps = psiAt(t1), last = k >= LCt.length - 2, d1 = dC(t1) / dC.tot * LC, dn = dC(min(tn, TTO)) / dC.tot * LC;
        for (const i of pr) EV[i].push({ t: t1, p: footW(last ? TKO : c, last ? PSIC : ps, i, last ? (i > 1 ? 0.25 : -0.1) : 0.5 * (dn - d1)), t0: tp + 0.1 * (t1 - tp), h: 0.3 }); if (!last) LANDS.push({ t: t1, f: pr[0], p: footW(c, ps, pr[0], 0.5 * (dn - d1), 1.2), ch: -1 }); }); }
    /* hoppet opp på steinen: forpotene først, og de to små hoppene som snur den */
    for (let i = 0; i < 4; i++) EV[i].push({ t: TLD + (i > 1 ? 0.07 : 0), p: footW(LND, PSIC, i, i > 1 ? 0.12 : 0.06), t0: TTO + (i > 1 ? 0.03 : -0.04), h: 0, air: [TTO + (i > 1 ? 0.03 : -0.04), TLD + (i > 1 ? 0.07 : 0)] });
    for (const h of HT) for (let i = 0; i < 4; i++) EV[i].push({ t: h[1] + (i > 1 ? 0.025 : 0), p: footW(LND, h[3], i), t0: h[0] - (i > 1 ? 0 : 0.015), h: 0.55, air: [h[0], h[1]] }); }
  /* sporblomstene: én under forpoten for hvert klokkeslag. De visner én etter én fra den første, innover mot den, mens den dype tonen ligger */
  const TRAIL = LANDS.filter(q => q.ch >= 0 && q.ch < 12).map((q, k) => [q.p[0], q.p[2], 1.0 + 0.3 * rnd(k, 91), rnd(k, 92), q.t, Q.LOW + 0.3 + 1.12 * Math.pow(k / 11, 0.9)]);
  const footAt = (i, t) => { const L = EV[i]; let k = 0; while (k + 1 < L.length && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1];
    if (!b || t <= b.t0 || t < a.t) return { p: a.p, fr: 0, u: 0, sw: 0, la: t - a.t };
    const u = c01((t - b.t0) / (b.t - b.t0)), s = sm5(u), fr = b.air ? sm5((t - b.air[0]) / 0.05) * (1 - sm5((t - b.air[1] + 0.06) / 0.06)) : 0;
    return { p: [mix(a.p[0], b.p[0], s), mix(a.p[1], b.p[1], s) + b.h * Math.pow(sin(PI * u), 0.8), mix(a.p[2], b.p[2], s)], fr, u, sw: sin(PI * u), la: 9 }; };
  /* fri pote (i lufta): under kroppen, forpotene strukket fram mot landingen og bakpotene hengende etter */
  const freeFoot = (i, u) => i < 2 ? [OFF[i][0] * 0.92, 0.04 + 0.035 * sin(PI * u), OFF[i][1] + 0.03 + 0.03 * u] : [OFF[i][0] * 0.95, 0.045 + 0.05 * sin(PI * min(1, u * 1.25)), OFF[i][1] - 0.075 * (1 - u) + 0.03 * u];

  /* Holdningen: nivåer i tiden, og fjærer som gir bevegelsen mellom dem (hodet leder, kroppen følger). Alt i figurens ramme. */
  const SPENT0 = Q.FLARE + 1.5;
  const TR = {   /* trinnene: [tid, verdi] */
    /* kroppen ned (modellens mål): senket i satsen, tyngre for hvert drag, flat som en knopp, spent i Seed Flare, sliten etterpå */
    drop: t => stepK(t, [[0, 0.02], [TTO - 0.2, 0.05], [TTO - 0.02, 0.0], [TLD, 0.06], [TLD + 0.1, 0.02], [19.6, 0.024], [Q.G[0], 0.03], [Q.G[1], 0.042], [Q.G[2], 0.052], [Q.G[2] + 0.55, 0.074], [Q.FLARE, 0.0], [SPENT0, 0.04], [Q.SHAKE - 0.25, 0.02], [Q.BLOOM, 0.01], [Q.CRY - 0.2, 0.034], [Q.CRY, 0.006], [Q.CRY + 1.3, 0.02]])
      + 0.05 * pulse(t, Q.CH[5], 0.05, 0.1) + 0.03 * (pulse(t, Q.G[0], 0.04, 0.16) + pulse(t, Q.G[1], 0.04, 0.16) + pulse(t, Q.G[2], 0.04, 0.2)),
    /* nesen ned (grader om X i hofta): bremsen, satsen, svevet og landingen, dragene, knoppen, Seed Flare, skriket */
    pitch: t => stepK(t, [[0, 2], [Q.CH[6], 0], [TTO - 0.2, 7], [TTO - 0.03, -20], [TTO + 0.2, 4], [TLD, 10], [TLD + 0.12, 0], [19.6, -3], [Q.G[2] + 0.55, 9], [Q.FLARE, -15], [SPENT0, 6], [Q.SHAKE, 0], [Q.BLOOM, -5], [Q.CRY - 0.2, 6], [Q.CRY, -9], [Q.CRY + 1.3, -2]])
      + 11 * pulse(t, Q.CH[5], 0.06, 0.12) + 5 * (pulse(t, Q.G[0], 0.04, 0.2) + pulse(t, Q.G[1], 0.04, 0.2) + pulse(t, Q.G[2], 0.04, 0.2)),
    /* ryggen krummet (0–1: knoppen) og strukket (Seed Flare, skriket) */
    curl: t => stepK(t, [[0, 0], [Q.G[0], 0.1], [Q.G[1], 0.2], [Q.G[2], 0.32], [Q.G[2] + 0.55, 1], [Q.FLARE, -0.75], [SPENT0, 0.25], [Q.SHAKE - 0.2, 0], [Q.CRY - 0.2, 0.2], [Q.CRY, -0.45], [Q.CRY + 1.3, 0]]),
    /* grastustene: reist (1) når den drar, lagt flatt (−1) i knoppen, slått ut i Seed Flare og skriket */
    fur: t => stepK(t, [[0, 0], [19.7, 0.85], [Q.G[2] + 0.5, -1], [Q.FLARE, 1.5], [SPENT0, 0.1], [Q.SHAKE, 0.5], [Q.SHAKE + 0.6, 0], [Q.CRY, 1.1], [Q.CRY + 1.3, 0.15]])
      + 0.5 * (pulse(t, Q.G[0], 0.04, 0.3) + pulse(t, Q.G[1], 0.04, 0.3) + pulse(t, Q.G[2], 0.04, 0.3)),
    /* blomstene på kroppen: halvt lukket, åpnes litt for hvert drag, knopper, og slått helt ut når landet takker */
    /* de to blomstene ved hodet (dem har den alltid, bevegelseskortet): litt lukket når den er sliten, knepet igjen i knoppen, slått ut i Seed Flare */
    open: t => stepK(t, [[0, 0.9], [T_BR, 1.05], [Q.G[2] + 0.5, 0.3], [Q.FLARE, 1.2], [SPENT0, 0.75], [Q.SHAKE + 0.1, 0.95], [Q.BLOOM, 1.2], [Q.CRY - 0.4, 0.95]]),
    /* de fem på ryggen finnes bare i blomstringen: de springer ut på et øyeblikk når landet takker, og lukker seg igjen før skriket (som i spillene: ut på 0,2 s, igjen etter rundt 1,2 s) */
    bloom: t => stepK(t, [[0, 0], [Q.BLOOM, 1.3], [Q.BLOOM + 0.4, 1.1], [Q.CRY - 0.36, 0]]),
    /* blikket: [gir, stup] i grader (gir + = mot dens venstre, stup + = ned) */
    look: t => [stepK(t, [[0, 0], [TB[1] + 0.05, -62], [Q.LOW + 0.75, -50], [Q.LOW + 1.15, -34], [Q.SWELL - 0.05, -8], [Q.SWELL + 0.5, 0], [TC0 - 0.25, 58], [TC0 + 0.3, 0], [TLD + 0.25, -30], [TLD + 0.42, 34], [18.95, 0], [19.5, 4],
        [SPENT0, 0], [Q.SHAKE + 0.75, -24], [Q.BLOOM - 0.1, 0], [Q.BLOOM + 0.5, 30], [Q.CRY - 0.42, 12]]),
      stepK(t, [[0, 0], [TB[1] + 0.05, 14], [Q.LOW + 1.15, 30], [Q.SWELL - 0.05, 20], [Q.SWELL + 0.25, -34], [TC0 - 0.25, 2], [TTO - 0.2, -8], [TTO + 0.1, 4], [TLD + 0.25, -6], [19.5, -30], [21.9, -38], [Q.G[2] + 0.55, 26], [Q.FLARE, -26], [SPENT0, 22],
        [Q.SHAKE, 0], [Q.SHAKE + 0.75, -6], [Q.BLOOM, -14], [Q.CRY - 0.42, -2], [Q.CRY - 0.2, 16], [Q.CRY, -18], [Q.CRY + 1.3, -4]])
      + 14 * (pulse(t, Q.G[0], 0.04, 0.22) + pulse(t, Q.G[1], 0.04, 0.22)) - 12 * (t > Q.G[0] && t < Q.G[2] ? 1 - Math.exp(-((t - (t >= Q.G[1] ? Q.G[1] : Q.G[0])) / 0.9)) : 0) * (t < Q.G[2] ? 0 : 0)] };
  const SPR = { drop: X.follow(TR.drop, { f: 5.5, z: 0.5, t0: TA0 }), pitch: X.follow(TR.pitch, { f: 4.6, z: 0.55, t0: TA0 }), curl: X.follow(TR.curl, { f: 3.4, z: 0.62, t0: 18 }),
    fur: X.follow(TR.fur, { f: 5, z: 0.4, t0: 18 }), fur2: X.follow(TR.fur, { f: 3.3, z: 0.35, t0: 18 }), open: X.follow(TR.open, { f: 4.2, z: 0.5, t0: 18 }), bloom: X.follow(TR.bloom, { f: 5, z: 0.42, t0: Q.BLOOM - 1 }), look: X.follow(TR.look, { f: 4.4, z: 0.68, t0: TA0 }), look2: X.follow(TR.look, { f: 2.6, z: 0.8, t0: TA0 }) };
  /* ristingen: den rister seg som et vått dyr. Rullen går fra hodet og bakover, og dør ut */
  const shakeAt = (t, lag) => { const a = t - Q.SHAKE - (lag || 0); return a < 0 || a > 0.9 ? 0 : sin(TAU * 7.2 * a) * sm5(a / 0.07) * Math.exp(-a / 0.3); };
  /* skjelvet mens den holder på giften (under 3 Hz), og pusten */
  const strain = t => t < Q.G[0] ? 0 : t < Q.FLARE ? (t < Q.G[1] ? 0.35 : t < Q.G[2] ? 0.7 : 1) * (t > Q.HUSH && t < Q.RUM ? 0.25 : 1) : 0;
  const breath = t => { const f = t > SPENT0 && t < Q.SHAKE ? 1.9 : t > 19.6 && t < Q.G[0] ? 0.45 : 0.8; return sin(TAU * f * t); };
  /* ansiktet: ruter i teksturene. Øyne: [kolonne, rad]: 0,0 åpne · 1,0 bestemte · 0,1 halvt · 1,1 glade · 0,2 lukket · 1,2 alvorlige · 0,3 knepet. Munn: 0,0 smil · 1,0 liten o · 0,1 åpen · 1,1 sur · 0,2 skrik · 1,2 gap · 0,3 strek */
  const blink = t => { const q = t % 3.7; return q > 3.58; };
  const eyeAt = t => t < Q.LOW + 0.3 ? (blink(t) ? [0, 2] : [0, 0]) : t < Q.SWELL + 0.2 ? (t > Q.LOW + 1.25 ? [0, 1] : [1, 2]) : t < 19.55 ? (blink(t) ? [0, 2] : [1, 2]) : t < Q.G[0] ? [1, 0] : t < Q.G[0] + 0.5 ? [0, 3] : t < Q.G[1] ? [1, 0] : t < Q.G[1] + 0.6 ? [0, 3] : t < Q.G[2] ? [0, 1]
    : t < Q.FLARE ? [0, 3] : t < Q.FLARE + 1.3 ? [0, 3] : t < Q.SHAKE - 1.6 ? [0, 2] : t < Q.SHAKE ? [0, 1] : t < Q.SHAKE + 0.62 ? [0, 3] : t < Q.BLOOM - 0.05 ? [0, 0] : t < Q.BLOOM + 0.55 ? [1, 1] : t < Q.CRY - 0.38 ? [0, 0] : t < Q.CRY - 0.03 ? [1, 0] : t < Q.CRY + 1.0 ? [0, 3] : [1, 0];
  const mouthAt = t => t < Q.LOW + 0.3 ? [0, 0] : t < Q.SWELL ? [0, 3] : t < 19.6 ? [0, 3] : t < Q.G[0] - 0.25 ? [1, 0] : t < Q.G[0] + 0.5 ? [1, 2] : t < Q.G[1] - 0.25 ? [1, 0] : t < Q.G[1] + 0.6 ? [1, 2] : t < Q.G[2] - 0.25 ? [1, 0] : t < Q.G[2] + 0.5 ? [1, 2]
    : t < Q.FLARE ? [0, 3] : t < Q.FLARE + 1.25 ? [0, 2] : t < Q.SHAKE - 0.1 ? [1, 0] : t < Q.BLOOM ? [0, 3] : t < Q.BLOOM + 0.7 ? [0, 1] : t < Q.CRY - 0.4 ? [0, 0] : t < Q.CRY - 0.03 ? [0, 3] : t < Q.CRY + 1.05 ? [0, 2] : [0, 3];

  /* Grastustene: enkeltben i graset på ryggen (og de fire på hodet). Hver reises ut fra kroppens midtakse (fur > 0) eller legges inntil (fur < 0), og svaier i vinden. */
  const TUFT = ['FeelerG', 'FeelerH', 'L-FeelerO', 'R-FeelerO', 'FeelerI', 'FeelerJ', 'L-FeelerP', 'R-FeelerP', 'L-FeelerW', 'R-FeelerW', 'L-FeelerX', 'R-FeelerX', 'FeelerK', 'FeelerL', 'L-FeelerQ', 'R-FeelerQ', 'L-FeelerV', 'R-FeelerV', 'L-FeelerY', 'R-FeelerY', 'L-FeelerZ', 'R-FeelerZ',
    'FeelerM', 'FeelerN', 'L-FeelerR', 'R-FeelerR', 'L-FeelerS', 'R-FeelerS', 'L-FeelerT', 'R-FeelerT', 'L-FeelerU', 'R-FeelerU'];
  const mkTufts = (T, G) => TUFT.filter(n => G.B[n]).map((n, k) => { const p = G.B[n].p, out = new T.Vector3(p.x, p.y - 0.3, p.z + 0.02).normalize(), up = new T.Vector3(0, 1, 0), ax = up.clone().cross(out); if (ax.lengthSq() < 1e-4) ax.set(1, 0, 0); ax.normalize();
    return { n, ax, side: new T.Vector3(0, 0, 1), z: p.z, k }; });
  const LEAFC = [['L-FeelerA08', 'L-FeelerA09', 'L-FeelerA10'], ['L-FeelerA11', 'L-FeelerA12', 'L-FeelerA13'], ['R-FeelerA08', 'R-FeelerA09', 'R-FeelerA10'], ['R-FeelerA11', 'R-FeelerA12', 'R-FeelerA13']];

  /* Shaymin på tiden t */
  const shAt = t => { const c = center(t), psi = psiAt(t), lk = SPR.look(t), lk2 = SPR.look2(t), F = [0, 1, 2, 3].map(i => footAt(i, t)); let bob = 0;
    for (const q of LANDS) { const a = t - q.t; if (a > 0 && a < 0.3) bob += 0.009 * sm5(a / 0.03) * Math.exp(-a / 0.06); }
    const st = strain(t), tr = st * X.noise(t, 31, 2.4), br = breath(t), sk = [shakeAt(t, 0), shakeAt(t, 0.03), shakeAt(t, 0.06)];
    return { c, psi, F, drop: SPR.drop(t) + bob + 0.0025 * br + 0.004 * st * (0.5 + 0.5 * X.noise(t, 33, 1.3)), pitch: SPR.pitch(t) + 0.8 * tr, roll: 1.6 * tr + 16 * sk[1], curl: SPR.curl(t), fur: SPR.fur(t) + 0.12 * tr + 0.5 * abs(sk[0]), fur2: SPR.fur2(t),
      open: SPR.open(t), bloom: SPR.bloom(t), look: [lk[0], lk[1] - 1.2 * br * (st > 0 ? 0.3 : 1)], look2: lk2, sk, tr, br, st, eye: eyeAt(t), mouth: mouthAt(t) }; };
  const setSh = (S, t) => { const G = S.G, T = S.T, W = dbg(), kp = (W.SHPF ? W.SHPF(t) : W.SHP) || null, f = S.f; G.begin();
    if (kp) { const p = kp.p || [0, ROCKH, 0], psi = (kp.psi == null ? -30 : kp.psi) * RAD, drop = kp.drop == null ? 0.012 : kp.drop; G.place([p[0], p[1] - drop * SC, p[2]], psi);
      for (const r of kp.raw || []) G.rot(r[0], r[1], r[2]); { const o1 = kp.open == null ? 1 : kp.open, o2 = kp.bloom || 0; setFlowers(S, [o1, o1, o2, o2, o2, o2, o2]); } if (kp.fur) setTufts(S, kp.fur, kp.fur, t);
      S.ext = G.LEGS.map((L, i) => { const A = L.rest.clone(); A.y += drop; return G.leg(i, A, 0); }); const e = kp.eye || [0, 0], m = kp.mouth || [0, 3]; f.eye(e[0] * 0.5, -e[1] * 0.25); setMouth(S, m); S.q = null; return; }
    const q = shAt(t); S.q = q; G.place([q.c[0], q.c[1] - q.drop * SC, q.c[2]], q.psi);
    /* kroppen: stupet og rullen i hofta, krummingen fordelt oppover ryggen, og blikket (brystet tar en tredel, hodet resten) */
    const cu = q.curl, cp = max(cu, 0), ce = max(-cu, 0);
    G.rot('Waist', 'x', q.pitch + 5 * cp - 4 * ce).rot('Waist', 'z', q.roll); G.rot('Hips', 'x', -16 * cp + 7 * ce).rot('Hips', 'z', 9 * q.sk[2]);
    G.rot('Spine1', 'x', 12 * cp - 6 * ce).rot('Spine2', 'x', 20 * cp - 9 * ce + 0.3 * q.look2[1]).rot('Spine2', 'y', 0.32 * q.look2[0]).rot('Spine2', 'z', -8 * q.sk[1]);
    G.rot('Head', 'y', 0.68 * q.look[0] + 0.0 * q.tr).rot('Head', 'x', 30 * cp - 12 * ce + 0.7 * q.look[1]).rot('Head', 'z', 22 * q.sk[0] + 2.5 * q.tr - 0.06 * q.look[0]);
    setFlowers(S, [q.open, q.open, q.bloom, q.bloom, q.bloom, q.bloom, q.bloom]); setTufts(S, q.fur, q.fur2, t);
    /* potene */
    S.ext = G.LEGS.map((L, i) => { const ft = q.F[i], A = G.toFig([ft.p[0], ft.p[1] + HOFF[i] * SC, ft.p[2]]); if (ft.fr > 0) { const fq = freeFoot(i, ft.u); A.lerp(new T.Vector3(fq[0], fq[1], fq[2]), ft.fr); }
      return G.leg(i, A, i < 2 ? -24 * ft.sw : 30 * ft.sw); });
    f.eye(q.eye[0] * 0.5, -q.eye[1] * 0.25); setMouth(S, q.mouth); };
  const setMouth = (S, m) => { const mt = S.f.mats.Mouth1rev; if (mt) mt.uniforms.uUvOff.value.set(m[0] * 0.5, -m[1] * 0.25); };
  const setTufts = (S, fur, fur2, t) => { const G = S.G; for (const q of S.TUF) { const w = q.z < 0 ? fur2 : fur, sw = sin(t * (2.1 + 0.3 * (q.k % 5)) + q.k * 1.7) * (1.2 + 1.5 * max(w, 0)); G.rotV(q.n, q.ax, 17 * w + sw).rotV(q.n, q.side, 0.7 * sw); } };

  /* ---------- Stedet for hvert bilde: himmelen, lyset, vinden og kraften, som rene funksjoner av tiden ---------- */
  const TW = tab(t => smK(t, [[T_BR, 0], [Q.FADE, 0.5], [Q.G[0], 1.3], [Q.G[1], 2.3], [Q.G[2], 3.6], [Q.G[2] + 0.6, 0]]), T_BR, Q.G[2] + 0.7);       /* disens dreining (rad) */
  const INFL = tab(t => smK(t, [[T_BR, 0], [Q.FADE, 26], [Q.G[0], 90], [Q.G[1], 150], [Q.G[2], 240], [Q.G[2] + 0.6, 0]]), T_BR, Q.G[2] + 0.7);       /* hvor langt disen er dratt innover */
  const IFP = tab(t => smK(t, [[T_BR, 0], [20.6, 0.24], [Q.G[0], 0.36], [Q.G[1], 0.52], [Q.G[2], 0.72], [Q.G[2] + 0.5, 0.2], [Q.HUSH + 0.6, 0]]), T_BR, Q.RUM);   /* fasen i det som dras inn langs bakken */
  const rcAt = t => t < Q.G[0] ? 9000 : t < Q.G[1] ? mix(1250, 9000, Math.exp(-(t - Q.G[0]) / 0.3)) : t < Q.G[2] ? mix(400, 1250, Math.exp(-(t - Q.G[1]) / 0.3)) : 400 * max(0, 1 - sm5((t - Q.G[2]) / 0.55));
  const smogL = t => smK(t, [[Q.G[0], 1], [Q.G[0] + 0.8, 0.74], [Q.G[1], 0.74], [Q.G[1] + 0.8, 0.44], [Q.G[2], 0.44], [Q.G[2] + 0.6, 0]]);   /* lyset disen gir */
  const moonAt = t => sm5((t - Q.BOOM - 0.5) / 3.5);   /* morgenen: lysner mens enga brer seg (navnet står fra da det var månen som kom fram) */
  const ringR = a => a < 0 ? 0 : 420 * (1 - Math.exp(-a / 0.8)) + 40 * a;   /* ringen fra Seed Flare langs bakken */
  const ckAt = t => { if (t < Q.RUM) return [0, 0, 0]; const TG = [14, 30, 52, 82]; let R = 6 * sm5((t - Q.RUM) / 0.3), st = 0.28 * sm5((t - Q.RUM) / 0.3), fr = 0;
    Q.PU.forEach((q, k) => { if (t >= q) { R += (TG[k] - (k ? TG[k - 1] : 6)) * (1 - Math.exp(-(t - q) / 0.12)); st += 0.32; fr += 1.7 * pulse(t, q, 0.03, 0.2); } });
    const out = t > Q.FLARE ? Math.exp(-(t - Q.FLARE) / 0.45) : 1; return [R, st * out, fr * out]; };
  const flareL = t => 1.5 * pulse(t, Q.FLARE, 0.04, 0.75) + 0.45 * pulse(t, Q.ACC, 0.05, 0.5);
  const twX = t => t < TA0 ? smK(t, [[4.7, -68], [5.3, -58], [5.75, -58], [6.2, -48], [6.5, -48], [TA0, xA(TA0)]]) : xA(t), twK = t => t < 4.7 ? 0 : t < TA0 ? (t < 5.3 || (t > 5.75 && t < 6.2) || t > 6.5 ? 1 : 0.2) : t < Q.CH[11] ? 0.8 : 0;
  const trailI = (k, t) => { const q = TRAIL[k], a = t - q[4]; if (a < 0) return 0; return (1.4 * Math.exp(-a / 0.45) + 0.4) * (1 - sm5((t - q[5]) / 0.5)); };
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, W = dbg(), kp = (W.SHSF ? W.SHSF(t) : W.SHS) || null;
    const sl = kp ? (kp.smog == null ? 1 : kp.smog) : ar ? 0 : smogL(t), moon = kp ? kp.moon || 0 : ar ? 1 : moonAt(t), a = t - Q.FLARE, fl = ar || kp ? 0 : flareL(t), ck = ar || kp ? [0, 0, 0] : ckAt(t), tb = ar ? 99 : kp ? (kp.life ? 99 : -1) : t - Q.BOOM;
    LU.uSm.value.set(kp ? sl : ar ? 0 : t < Q.G[2] + 0.6 ? 1 : 0, kp ? (kp.rc == null ? 1e5 : kp.rc) : rcAt(t), ar || kp ? 0 : TW(t), ar || kp ? 0 : INFL(t));
    LU.uSm2.value.set(0.4 + 0.5 * (ar || kp ? 0 : sm5((t - Q.G[0]) / 5)), kp ? (kp.bank == null ? 1 : kp.bank) : ar ? 0 : 1, ar || kp ? 0 : sm5((t - Q.SWL - 0.1) / 1.4), 0.3 * fl);
    LU.uMn.value.set(moon, 1 - moon, ar ? 1 : 0.3 + 0.5 * (1 - sl) + 0.6 * moon, 0); LU.uDy.value.set(moon, ar || kp ? moon : sm5((t - Q.SWL - 0.1) / 1.4), 0, 0); U.uRimC.value.setRGB(mix(0.66, 1.0, moon), mix(0.78, 0.9, moon), mix(0.91, 0.68, moon));
    U.uKey.value.set(MOON[0], MOON[1] + 0.5, MOON[2]).normalize(); U.uRim.value.set(MOON[0], 0.2, MOON[2]).normalize(); U.uRimK.value = 0.5 + 0.5 * max(moon, 1 - sl);
    const kc = mix3(mix3([0.2, 0.25, 0.37], [1.12, 0.96, 0.76], moon), [0.66, 0.68, 0.46], sl), sc = mix3(mix3([0.08, 0.1, 0.15], [0.74, 0.75, 0.86], moon), [0.24, 0.26, 0.18], sl);
    U.uKeyC.value.setRGB(kc[0], kc[1], kc[2]); U.uShC.value.setRGB(sc[0], sc[1], sc[2]);
    const fc = mix3(mix3([0.012, 0.017, 0.03], [0.66, 0.56, 0.54], moon), [0.1, 0.108, 0.066], sl); U.uFogC.value.setRGB(fc[0], fc[1], fc[2]); U.uFog.value.set(mix(mix(240, 560, moon), 80, sl), mix(mix(2600, 5000, moon), 620, sl), mix(0.9, 0.97, sl));
    LU.uCk.value.set(ck[0], ck[1], ck[2], 0); LU.uFl.value.set(ar || kp ? 0 : ringR(a), a < 0 || ar || kp ? 0 : 2.2 * Math.exp(-a / 0.9) * (0.35 + 0.65 * sm5(a / 0.12)), 3 + 10 * max(a, 0), fl); LU.uWet.value = ar ? 0.5 : kp ? 0 : sm5((t - Q.ACC - 0.2) / 1.2);
    S.GU.uBl.value.set(0, tb >= 0 ? 1 : 0, max(tb, 0), tb >= 0 && !ar && !kp ? 2.0 * Math.exp(-tb / 3) + 0.25 : 0); S.GU.uLk.value.set(1 - sl, moon, 0, 0); S.RK.uLife.value = tb >= 0 ? 0.55 * sm5((tb - 0.1) / 1.2) : 0;
    TRAIL.forEach((q, k) => { S.GU.uPL.value[k].set(q[0], q[1], ar || kp ? 0 : trailI(k, t), 0); });
    /* vinden: fra −x til den reiser graset. Da dør den, og alt dras innover. Etter Seed Flare blåser det som før */
    const wind = t < T_BR ? 0.05 + 0.025 * sin(t * 0.6) + 0.02 * sin(t * 1.7 + 1) : t < Q.FLARE ? 0.05 * (1 - sm5((t - T_BR) / 0.8)) : 0.045 + 0.02 * sin(t * 0.8) + 0.5 * pulse(t, Q.FLARE, 0.05, 0.5);
    const inh = ar || kp ? 0 : smK(t, [[T_BR, 0], [20.8, 0.3], [Q.G[0], 0.45], [Q.G[1], 0.65], [Q.G[2], 0.85], [Q.G[2] + 0.6, 0.5], [Q.HUSH + 0.5, 0.04], [Q.RUM, 0], [Q.FLARE, -0.4]]);
    const jerk = ar || kp ? 0 : 0.5 * (pulse(t, Q.G[0], 0.05, 0.25) + pulse(t, Q.G[1], 0.05, 0.25) + pulse(t, Q.G[2], 0.05, 0.25));
    S.SU.uWd.value.set(WIND[0], WIND[2], wind, 0); S.SU.uIn.value.set(inh, jerk, 0, 0); S.SU.uBs.value.set(ringR(a), ar || kp ? -1 : a, 0, 0); S.SU.uTw.value.set(twX(t), PATHZ, 3.4, ar || kp ? 0 : twK(t));
    S.stalks.visible = kp ? !kp.life : !ar && a < 3;
    for (const m of [S.trail, S.sprouts, S.meadow]) { m.U2.uWd.value.set(WIND[0], WIND[2], wind * 1.6, 0); } S.GS.uWd.value.set(WIND[0], WIND[2], wind * 1.8, 0);
    { const g = ar ? -1 : t - Q.CRY, gu = g < 0 ? [0, 0] : [4 + 70 * g, 1.5 * Math.exp(-g / 0.8)]; S.meadow.U2.uGu.value.set(gu[0], gu[1], 0, 0); S.GS.uGu.value.set(gu[0], gu[1], 0, 0); }
    S.meadow.visible = S.grass.visible = tb >= 0; S.sprouts.visible = !ar && !kp && t >= Q.SP[0] - 0.1; S.trail.visible = !ar && !kp && t < Q.FLARE;
    /* trakta */
    { const on = !ar && !kp && t > Q.FADE && t < Q.G[2] + 1.0, ext = sm5((t - Q.FADE - 0.1) / (Q.G[0] - Q.FADE - 0.4)); let bs = 2, ba = 0; for (const g of Q.G) { const u = (t - g + 0.75) / 0.75; if (u > 0 && u < 1.15) { bs = u; ba = 0.9 * sm5(u / 0.2) * (1 - sm5((u - 1) / 0.15)); } }
      S.funnel.visible = on; if (on) { S.FN.uFn.value.set(ext, smK(t, [[Q.G[0], 62], [Q.G[1], 46], [Q.G[2], 30], [Q.G[2] + 0.5, 6]]), 3 * TW(t), bs); S.FN.uFn2.value.set(ba, ROCKH + 2.5, 0.95 * (1 - sm5((t - Q.G[2] - 0.45) / 0.5)), 1); }
      const io2 = ar || kp ? 0 : sm5((t - T_BR) / 1.2) * (1 - sm5((t - Q.G[2] - 0.5) / 1.0)); S.inflow.visible = io2 > 0.01; S.IF.uIf.value.set(ar || kp ? 0 : IFP(t) * 9, io2, ROCKH + 2.4, 1.2); }
    /* Seed Flare */
    { const on = !ar && !kp && a >= 0 && a < 2.5; S.petals.visible = on; if (on) { S.PT.uFp.value.set(0.55 * bk(a / 0.3, 1.2) + 0.45 * sm5((a - 0.25) / 1.9), 32 * bk(a / 0.22, 1.0), a, -0.3 + 1.6 * sm5((a - 0.95) / 1.5)); S.PT.uFp2.value.set(min(1, a / 0.03) * (1 - sm5((a - 1.15) / 1.25)), (t - Q.ACC) / 0.5, 0, 0); }
      S.seeds.visible = !ar && !kp && a >= 0 && a < 3.6; S.rain.visible = !ar && !kp && t > Q.ACC - 0.1 && t < Q.ACC + 3.2; S.dust.visible = !ar && !kp && a >= 0 && a < 5.5; S.motes.visible = !ar && !kp && tb >= 0; S.pollen.visible = ar || (!kp && tb > 2.2); S.pollen.material.uniforms.uA.value = ar ? 0.55 : 0.55 * sm5((tb - 2.2) / 2); }
    S.sl = sl; S.moon = moon; S.fl = fl; S.ck = ck; S.tb = tb; };

  /* ---------- Kameraene: lavt, tett på eller der et menneske kunne stått, og stille i de store øyeblikkene. Tretten bilder på førtiåtte sekunder. ---------- */
  const CUT = [0, 4.4, PRE, Q.SWELL, 14.3, 16.3, Q.FADE, 24.9, 26.9, 29.7, Q.FLARE + 0.5, 36.6, Q.BOOM, Q.SHAKE - 0.04, 45.95];
  const TRX = X.follow(t => xA(t), { f: 1.3, z: 1, t0: PRE - 1.2 });
  const HEADW = t => { const c = center(t); return [c[0], c[1] + 2.2, c[2] + 0.6]; };
  const MH = nrm([MOON[0], 0, MOON[2]]);            /* retningen mot månen langs bakken: de store bildene ser den veien, så Shaymin står mot det lyseste av himmelen */
  const ACAM = [0.8, 3.0, 24, -4.6, 3.0, 0.6, 34], ACAMB = [1.2, 8.5, 31, -4.6, 1.6, 0.6, 34];   /* jg1: ACAMB = arenaens kamera, høyere og lenger unna (filmen bruker ACAM) */
  const SRC = [
    /* 1 den døde enga under disen, med den skitne flekken der månen står: stedet og sagnet */
    t => { const k = sm5(t / 5); return [mix(17.5, 16.6, k), mix(1.2, 1.9, k), mix(40, 38, k), 17 + MH[0] * 60, 6.5, 40 + MH[2] * 60, 46]; },
    /* 2 på skrå inn mellom stilkene: noe går der inne */
    t => { const k = sm5((t - 4.4) / 4.4); return [-21.5, 0.85, PATHZ + 15 - 0.5 * k, -39, 1.5, PATHZ - 5, 38]; },
    /* 3 kjøringen langs sporet: den kommer inn i sitt eget lys, stopper, snur seg og ser sporet dø */
    t => { const x = TRX(t), b = sm5((t - Q.LOW - 0.1) / 0.9); return [x + 2.9 - 1.2 * b, 1.3, PATHZ + 11.2 + 1.3 * b, x + 0.7 - 2.6 * b, 1.35, PATHZ, 33 + 3 * b]; },
    /* 4 tett på og nedenfra: den løfter blikket */
    t => { const k = sm5((t - Q.SWELL) / 1.9); return [A0[0] + 2.3 - 0.3 * k, 0.7, A0[2] + 8.4 - 0.8 * k, A0[0] + 0.1, 2.35 + 0.25 * k, A0[2] + 0.9, 30]; },
    /* 5 det den ser: himmelen, opp mellom de døde blomstene, med månen som en flekk bak disen */
    t => { const k = sm5((t - 14.3) / 2.2), h = HEADW(14.5); return [h[0], h[1] - 0.6, h[2], h[0] + MH[0] * (9 + 0.6 * k), h[1] + 5.0 + 0.6 * k, h[2] + MH[2] * (9 + 0.6 * k), 64]; },
    /* 6 fra siden, på stativ: travet bort, hoppet opp på steinen, de to små hoppene, graset som reises, og vinden som snur */
    t => { const k = sm5((t - 18.9) / 2.6); return [-6.6 + 1.2 * k, 1.6, 19.5 - 2.5 * k, -3.6 + 2.8 * k, 2.1 + 1.1 * k, 0.8, 30 + 4 * k]; },
    /* 7 vidt og lavt, mot månen: trakta senker seg mot det lille dyret, og det første draget treffer */
    t => { const k = sm5((t - Q.FADE) / 3.2); return [-MH[0] * 30, 0.95, -MH[2] * 30, MH[0] * 4, mix(15.5, 12, k), MH[2] * 4, 58]; },
    /* 8 tett på: fargen i blomstene */
    t => { const k = sm5((t - 24.9) / 2); return [-4.9 + 0.3 * k, 2.7, 6.6 - 0.4 * k, 0, ROCKH + 1.5, 0, 33]; },
    /* 9 nedenfra og rett opp langs trakta: det andre draget, og stjernene som kommer fram rundt det som er igjen av disen */
    t => { const k = sm5((t - 26.9) / 2.8); return [3.4 - 0.3 * k, 0.75, 4.6 - 0.3 * k, -1.2, 22 + 4 * k, -2.6, 62]; },
    /* 10 det store bildet, lavt og stille, mot månen: det tredje draget, knoppen, stillheten, lyset i sprekkene og Seed Flare */
    t => [-MH[0] * 13.2 + 1.2, 1.25, -MH[2] * 13.2, MH[0] * 1.2, 3.7, MH[2] * 1.2, 46],
    /* 10b rett etter slaget, vidt: hele blomsten over det mørke landet, ringen som løper og frøene som flyr */
    t => { const k = sm5((t - Q.FLARE - 0.5) / 2.2); return [-MH[0] * 34 + 3, 1.7 + 0.5 * k, -MH[2] * 34, MH[0] * 3, mix(12, 9.5, k), MH[2] * 3, 56]; },
    /* 11 tett på den våte jorda: regnet, dampen og de tre spirene */
    t => { const k = sm5((t - 36.6) / 3.3); return [-16 + 0.4 * k, 0.6, 22 - 0.5 * k, -10.7, 0.9, 14.7, 30]; },
    /* 12 høyt over dalen, mot månen: enga springer ut i en ring, dammen blir klar, og disbanken rives opp */
    t => { const k = sm5((t - Q.BOOM) / 3.8); return [62 - 5 * k, 64 - 5 * k, 246 - 16 * k, -150, 4, -330, 44]; },
    /* 13 tett på: den rister seg, og blomstene springer ut */
    t => { const k = sm5((t - Q.SHAKE) / 2.1); return [-5.4 + 0.4 * k, 3.0, 7.8 - 0.4 * k, 0, ROCKH + 1.45, 0, 32]; },
    /* 14 oppstillingen i kampen: den ser oss, skriker, og navnet kommer */
    t => { const k = sm5((t - 45.95) / 1.6); return [ACAM[0] + 0.5 * (1 - k), ACAM[1], ACAM[2] + 1.2 * (1 - k), ACAM[3], ACAM[4], ACAM[5], ACAM[6]]; }];
  const RIG = ['kran', 'stativ', 'hand', 'stativ', 'hand', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'kran', 'stativ', 'stativ'], FAR = [2600, 900, 900, 900, 900, 1200, 2600, 900, 4000, 2600, 4000, 900, 9000, 2600, 4000];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.6, z: 1, amp: RIG[i] === 'hand' ? 0.5 : 1 }));
  const late = (S, t) => { S.sky.position.copy(K.camPos()); };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = (W.SHCAMF ? W.SHCAMF(t) : W.SHCAM) || LIVE[i](t); K.far(q[7] || FAR[i]); K.near(q[8] || 0.3); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); const P = S.post; P.vig = 0.5; if (i === 4 && !W.SHCAM && !W.SHCAMF) S.f.root.visible = false;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.8);
    if (i === 5) P.sh = X.hk(S, t, TLD, 0.4, 0.5, 'f', [LND[0], ROCKH, LND[2]]);
    if (i === 6) P.sh = X.hk(S, t, Q.G[0], 0.7, 1.0, 's', [0, ROCKH + 2, 0]);
    if (i === 7) P.sh = X.rk(S, 0.12, 2.2);
    if (i === 8) P.sh = X.hk(S, t, Q.G[1], 0.7, 0.9, 's', [0, ROCKH + 2, 0]);
    if (i === 9) P.sh = X.hk(S, t, Q.G[2], 0.7, 1.1, 's', [0, ROCKH + 2, 0]) + X.rk(S, 0.25 * sm5((t - Q.RUM) / 1.4) * (t < Q.FLARE ? 1 : 0), 2.4) + X.hk(S, t, Q.FLARE, 1.5, 3.4, 'e', [0, ROCKH + 2, 0]);
    if (i === 10) P.sh = X.hk(S, t, Q.FLARE, 1.5, 2.2, 'e', [0, ROCKH + 2, 0]) + X.hk(S, t, Q.ACC, 0.8, 0.8, 's', [0, ROCKH + 2, 0]);
    if (i === 12) P.sh = X.hk(S, t, Q.BOOM, 1.2, 1.3, 'e', [0, 0, 0]);
    if (i === 14) { P.sh = X.hk(S, t, Q.CRY + 0.03, 1.0, 0.7, 'b', [0, ROCKH + 2, 0]); X.mouth(S, S.f, Q.CRY, t); P.spd *= 0.12; P.spc = '#ffd0e4'; }
    if (W.HOOK) W.HOOK(S); }]);

  const ENV = { rim: '#a9c6e8', glow: '#ff8fb8', fog: '#0c0d09', glowH: 4, ink: '#06070a' };
  const mkFig = (K, T, S) => { const gl = K.model('shaymin'); if (!gl) throw new Error('shaymin.glb mangler i pakken');
    const f = K.figure(gl, { map: { Jaw: 'Nose' } }); S.scene.add(f.root); S.figs.push(f); S.f = f;
    /* flaten i figurens eget rom: denne kilden (Blender) har flatene i figurens egne akser, ikke Z opp som de andre (work/g3d/scripts/conv.js, armFix) */
    for (const k in f.mats) { const u = f.mats[k].uniforms; if (u.uOm) { u.uOm.value.set(0.0254, 0, 0, 0, 0.0254, 0, 0, 0, 0.0254); u.uOo.value.set(0, 0, 0); } }
    S.G = mkBody(T, f); S.FLW = mkFlowers(T, S.G); S.TUF = mkTufts(T, S.G); };

  const TINT = t => { const k = [[0, [1, 1, 1]], [Q.G[0], [0.62, 0.42, 0.8]], [Q.G[1], [0.36, 0.23, 0.52]], [Q.G[2], [0.1, 0.075, 0.14]], [Q.SHAKE + 0.05, [0.95, 0.95, 0.98]], [Q.BLOOM, [1.22, 1.12, 1.16]]]; let a = k[0], b = k[0], u = 1;
    for (let i = 0; i < k.length; i++) if (t >= k[i][0]) { b = k[i]; a = k[max(0, i - 1)]; u = sm5((t - k[i][0]) / (i === 4 ? 0.35 : 0.7)); } return mix3(a[1], b[1], u); };
  G3D.def('c3:492', { len: Q.LEN, hold: 1, R: Q.CRY, at: -PRE, mus: { song: 'Lostlorn', get bed() { return typeof PACK !== 'undefined' && PACK.man && PACK.man.sfx && Object.values(PACK.man.sfx).indexOf('sfx/natur/shaymin_intro.mp3') >= 0 ? 'sfx/natur/shaymin_intro.mp3' : ''; }, skip: SKIP, xin: 0.3, auto: Q.NAME + 26, bar: [Q.NAME, Q.BLOOM - Q.SHAKE], next: { fade: 0.6, gap: 0.4, at: 9.4, hit: 11.17 } },
    fig: 2, models: ['shaymin'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const f = S.f, U = K.U(), W = dbg(); stage(S, t, 0); setSh(S, t); const a = t - Q.FLARE, dark = sm5((t - Q.G[0]) / 5.5) * (1 - sm5((t - Q.SHAKE) / 0.4)), sil = a > 0 ? (1 - sm5((a - 1.2) / 1.2)) : 0, bm = 0.8 * (1 + 0.28 * (S.sl || 0)) * (1 - 0.3 * dark) * (1 - 0.55 * sil) * (1 + 0.1 * (S.moon || 0));
      f.root.visible = !!(W.SHP || W.SHPF) || t > TA0 - 0.05; f.set('uMul', [bm, bm * (1 + 0.03 * dark), bm * (1 + 0.1 * dark)]); const tn = TINT(t), fm = f.mats.BodyB1; if (fm) fm.uniforms.uMul.value.setRGB(tn[0] * 0.85 * (1 - 0.4 * sil), tn[1] * 0.85 * (1 - 0.4 * sil), tn[2] * 0.85 * (1 - 0.4 * sil));
      if (fm) fm.uniforms.uEmis.value = 0.5 * pulse(t, Q.BLOOM, 0.08, 0.6) + (t > Q.BLOOM ? 0.12 : 0);
      for (const m of f.eyes) m.uniforms.uEmis.value = 0.35; f.set('uFlK', 0.8 * pulse(t, Q.FLARE - 0.02, 0.03, 0.09)); f.set('uFlC', '#dcffb4');
      /* lyset nedenfra: sporblomstene under potene, sprekkene og Seed Flare, og til slutt enga */
      let gl = 0; if (S.q && t < Q.FLARE) TRAIL.forEach((q, k) => { const d = Math.hypot(q[0] - S.q.c[0], q[1] - S.q.c[2]); gl += trailI(k, t) / (1 + d * d * 0.35); });
      U.uGlow.value = min(1.0, gl * 0.5) + 0.5 * min(1, S.tb >= 0 ? S.tb / 2 : 0) * (1 - 0.7 * (S.moon || 0)); U.uGlowH.value = 4.2;
      if (S.ck[1] > 0 || S.fl > 0) { const k = min(1, S.ck[1] * 0.6 + S.fl * 0.5); U.uLavaC.value.setRGB(mix(1, LEAF[0], k), mix(0.56, LEAF[1], k), mix(0.72, LEAF[2], k)); U.uGlow.value += S.ck[1] * 0.9 + S.fl * 0.4; }
      S.rw = t >= Q.CRY - 0.03 ? c01((t - Q.CRY + 0.03) / 0.1) * (1 - sm5((t - Q.CRY - 0.95) / 0.3)) : 0;
      if (W.SHL) { U.uKeyC.value.setRGB(0.9, 0.9, 0.9); U.uShC.value.setRGB(0.45, 0.47, 0.52); U.uFog.value.set(900, 5000, 0.5); } },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, linja, navnet og lydene ---------- */
  const SKIN = { bg: '#070b08', top: '#ff9cc4', bot: '#3a6a3a', cap: '#ffc2dc', grad: ['#ffffff', '#ffd0e4', '#8fd07a'], lv: '#f2ffe8', ink: [5, 9, 6] };
  const LINE = 'Nothing has grown here for a hundred years.', CPS = 21, LT0 = 1.0, LOUT = 4.05;
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#e6eadc'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  X.snd.shtekst = () => { if (typeof tone === 'function') { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 880 : 784, i / CPS, 0.042, 0.07, 'square'); } } return []; };
  /* Lydene: plassholdere av pakkens egne lyder, lagt på bildet der de hører til. En ordentlig lydseng (vind over tørre stilker, suget, sub under slaget, regnet) står på lista i
     work/raids3d/shaymin/fable.md. Klokkespillet, akkordene og bass-slagene er låtas egne. */
  /* Lydsengen (VERDEN: vinden, stilkene, lufta som dras inn, bassen i jorda, regnet og dampen) ligger i pakken (work/raids3d/shaymin/lyd/bed.py, mastret mot låta) og følger
     filmens klokke (def.mus.bed). Når den spiller (bedOn, som Arceus i c3/493.js), tier signalene for vind, rasling, sug, regn og jord (pks) og de innebygde sub-tonene (hasT).
     Shaymins egne lyder, spillets trekklyder (pka: Giga Drain, Seed Flare, Growth, Synthesis, Moonlight, Splash, Petal Dance), spiller oppå sengen som i utgaven Jazz godkjente (v4),
     og alle signalene gir vibrasjonen sin som før. Uten sengen spiller alt. Avgjøres når signalet går, ikke når fila lastes (pakkens manifest kan komme etter fila). */
  const bedOn = () => typeof PACK !== 'undefined' && !!PACK.stinging && PACK.stinging();
  const pka = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), pks = (n, v, o) => !bedOn() && pka(n, v, o), hasT = () => !bedOn() && typeof tone === 'function';
  X.snd.shvind = () => { pks('Ominous Wind', 0.16, { rate: 0.5, len: 4.4, fade: 3 }); return []; };
  X.snd.shrasl = () => { pks('Grass Knot', 0.1, { rate: 0.7, len: 0.8, fade: 0.5 }); return []; };
  X.snd.shvisn = () => { pks('Haze', 0.1, { rate: 0.7, len: 1.6, fade: 1.2 }); return []; };
  X.snd.shland = () => { if (typeof tone === 'function') tone(92, 0, 0.14, 0.06, 'sine', 48); return [20]; };
  X.snd.shsug = () => { pks('Whirlwind', 0.2, { rate: 0.5, len: 4.6, fade: 3.5 }); return []; };
  X.snd.shtrakt = () => { pks('Razor Wind', 0.22, { rate: 0.45, len: 3.2, fade: 2 }); return [20, 20, 20]; };
  X.snd.shdrag = k => { pka('Giga Drain', 0.26 + 0.05 * (k || 0), { rate: 0.7, len: 1.8, fade: 1.2 }); if (hasT()) tone(48 - 3 * (k || 0), 0, 1.0, 0.13 + 0.03 * (k || 0), 'sine', 30); return [40 + 20 * (k || 0)]; };
  X.snd.shflare = () => { pka('Seed Flare', 0.8, { len: 3, fade: 1.6 }); if (hasT()) tone(36, 0, 2.4, 0.26, 'sine', 22); return [220, 40, 160]; };
  X.snd.shregn = () => { pks('Rain Dance', 0.26, { rate: 0.9, len: 3, fade: 1.8 }); return []; };
  X.snd.shspire = () => { pka('Growth', 0.13, { rate: 1.3, len: 0.5, fade: 0.3 }); return [12]; };
  X.snd.shblomst = () => { pks('Earth Power', 0.3, { rate: 0.6, len: 3, fade: 2 }); pka('Synthesis', 0.22, { off: 0.1, len: 2.4, fade: 1.4 }); if (hasT()) tone(40, 0, 2.6, 0.2, 'sine', 26); return [120, 40, 120]; };
  X.snd.shmaane = () => { pka('Moonlight', 0.22, { len: 2.4, fade: 1.5 }); return []; };
  X.snd.shrist = () => { pka('Splash', 0.22, { rate: 1.3, len: 0.7, fade: 0.4 }); return [15, 15, 15]; };
  X.snd.shspring = () => { pka('Petal Dance', 0.26, { len: 1.3, fade: 0.8 }); return [30]; };
  X.snd.shgufs = () => { pks('Gust', 0.3, { rate: 0.8, len: 2, fade: 1.3 }); return []; };
  X.sfx.push('Ominous Wind', 'Grass Knot', 'Haze', 'Whirlwind', 'Razor Wind', 'Giga Drain', 'Seed Flare', 'Rain Dance', 'Growth', 'Earth Power', 'Synthesis', 'Moonlight', 'Splash', 'Petal Dance', 'Gust');
  const CUES = [[0.3, 'shvind'], [4.5, 'shvind'], [5.0, 'shrasl'], [5.9, 'shrasl'], [6.6, 'shrasl'], [LT0, 'shtekst'], [Q.LOW + 0.3, 'shvisn'], [TLD, 'shland'], [T_BR, 'shsug'], [Q.FADE + 0.2, 'shtrakt'], [Q.G[0], 'shdrag', 0], [Q.G[1], 'shdrag', 1], [Q.G[2], 'shdrag', 2],
    [Q.FLARE, 'shflare'], [Q.ACC, 'shregn'], [Q.SP[0], 'shspire'], [Q.SP[1], 'shspire'], [Q.SP[2], 'shspire'], [Q.BOOM, 'shblomst'], [Q.SWL + 0.4, 'shmaane'], [Q.SHAKE, 'shrist'], [Q.BLOOM, 'shspring'], [Q.CRY, 'cry'], [Q.CRY + 0.05, 'shgufs']];
  X.reg('c3:492', { spid: 492, skin: SKIN, cues: CUES, roar: () => Q.CRY,
    look(S, t, P, q) { const a = t - Q.FLARE, dy = S.moon || 0; P.bloom = (0.32 + 0.12 * pulse(t, Q.FLARE, 0.05, 0.9)) * (1 - 0.6 * dy); P.bloomT = 0.58 + 0.2 * dy; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.62 * (1 - 0.65 * (S.moon || 0)); P.vigc = '#010203'; P.grain = 0.03; P.grade = { sat: 1.02 + 0.1 * (S.moon || 0), con: 1.0, exp: mix(1.0, 0.86, S.sl || 0) * (1 + 0.25 * sm5((t - Q.FLARE - 2) / 1.5) * (1 - sm5((t - Q.SWL) / 1.5))) }; },   /* lyset måles mot taket (lys_film.py, 12 % i median): disfasen litt ned, og mørket etter Seed Flare litt opp */
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Shaymin', skin: SKIN })); },
    fx(S, t, P, q) { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 40) * RAD / 2), px = d => 384 * zf / max(d, 0.5);
      /* sporblomstene: en liten, tett glød rundt hver */
      if (t < Q.FLARE && S.trail.visible) TRAIL.forEach((w, k) => { const I = trailI(k, t); if (I < 0.02) return; const p = K.proj(w[0], 0.6, w[1]); if (p.z >= 1) return; const s = px(Math.hypot(cp.x - w[0], cp.y - 0.6, cp.z - w[1]));
        C.blob(p.x, p.y, min(40, 1.4 * s), '#ff9cc0', 0.1 * min(1.6, I), 1); C.blob(p.x, p.y, min(14, 0.45 * s), '#ffe4ee', 0.2 * min(1.5, I), 1); });
      SPROUT.forEach(w => { const a2 = t - w[4]; if (a2 < 0 || a2 > 2.5) return; const p = K.proj(w[0], 0.6, w[1]); if (p.z >= 1) return; const s = px(Math.hypot(cp.x - w[0], cp.y - 0.6, cp.z - w[1])), I = Math.exp(-a2 / 0.4); C.blob(p.x, p.y, min(60, 1.6 * s), '#ffb0d0', 0.3 * I, 1); C.blob(p.x, p.y, min(20, 0.5 * s), '#f4ffe0', 0.5 * I, 1); });
      /* Seed Flare: trykkringene i lufta rundt den */
      { const a = t - Q.FLARE, c = K.proj(LND[0], ROCKH + 1.6, LND[2]); if (a >= 0 && a < 1.0 && c.z < 1) { const sk = P.shock || (P.shock = []); sk.push({ x: c.x, y: c.y, r: 20 + a * 900, w: 30 + 60 * a, a: 34 * (1 - a) }); if (a > 0.12) sk.push({ x: c.x, y: c.y, r: 10 + (a - 0.12) * 700, w: 24, a: 20 * (1 - a) }); } }
      if (P.bulge && t >= Q.CRY) P.bulge.a *= 0.4; } });
  /* ---------- Arenaen i kampen ('c3:492a'): enga slik filmen sluttet. Natt, månen oppe til venstre, dammen under den, og Shaymin (Gen 5-bildet, lyst av stedet) på steinen.
     Ingenting står bak bildet av den: bare himmelen og fjellryggen. Når stedet slår til, går et vindkast gjennom enga som en ring fra steinen, og blomstene lyser opp.
     I raseriet blåser det hardere, pollenet tetner og blomstene gløder. ---------- */
  /* punktet på bakken som ligger bak steinens topp sett fra kameraet: siktet rettes inn etter det, så bildet står på steinen. asj (arenasjekken 15.12, ka2): regnet fra
     arenakameraet ACAMB og steintoppen LND (der den landet i filmen). Tallet [−1,41, 0, −33,5] var for filmens ACAM, og etter jg1 sto Shaymin 3,4 m bak steinen i enga
     (steinen havnet nede til høyre bak HP-boksen til din egen, og vindkastringen gikk ut fra steinen og ikke fra Shaymin). */
  const AHOME = ASJ ? (() => { const c = ACAMB, k = c[1] / (c[1] - LND[1]); return [c[0] + (LND[0] - c[0]) * k, 0, c[2] + (LND[2] - c[2]) * k]; })() : [-1.41, 0, -33.5];
  if (typeof ARENA !== 'undefined') ARENA.def(492, { yh: 196, use: [], pose: { cz: 1.1, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#6a96e0'); gr.addColorStop(0.6, '#d0a8bc'); gr.addColorStop(1, '#ffc480'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      C.blob(124, 78, 14, '#fff8dc', 1, 1); C.blob(124, 78, 70, '#ffd89a', 0.35, 1);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#5a9a4a'); gf.addColorStop(1, '#3a7a36'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148);
      for (let i = 0; i < 90; i++) { g.fillStyle = rnd(i, 9) > 0.3 ? 'rgba(255,150,190,0.6)' : 'rgba(240,240,230,0.6)'; g.fillRect(floor(512 * rnd(i, 7)), 240 + floor(140 * rnd(i, 8)), 2, 1); } },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Petal Dance']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(492, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAMB[6], cp: ACAMB.slice(0, 3), kq: 0.02, tg: ACAMB.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.4);
      stage(S, t, 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); const w = 0.07 + 0.03 * sin(t * 0.7) + 0.12 * rg + 0.3 * zap;
      for (const m of [S.meadow]) { m.U2.uWd.value.set(WIND[0], WIND[2], w * 1.6, 0); m.U2.uEm.value = 0.1 + 0.08 * pu + 0.5 * zap + 0.3 * rg + 0.4 * fk; m.U2.uGu.value.set(fa >= 0.45 ? 4 + 80 * (fa - 0.45) : 0, fa >= 0.45 ? 1.6 * zap : 0, 0, 0); }
      S.GS.uWd.value.set(WIND[0], WIND[2], w * 1.8, 0); S.GS.uGu.value.set(fa >= 0.45 ? 4 + 80 * (fa - 0.45) : 0, fa >= 0.45 ? 1.6 * zap : 0, 0, 0);
      S.pollen.material.uniforms.uA.value = 0.5 + 0.5 * rg; S.pollen.material.uniforms.uWind.value.set(0.4 * rg, 0, 0); S.zap = zap; S.fk = fk; S.rg = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, fk = S3.fk || 0, rg = S3.rg || 0, pu = S3.pu || 0;
      C.lightSet({ amb: C.blend('#e6dcd8', '#f0dcd0', rg), sat: 1.04, lift: '#080604', lights: [{ col: '#ffe2b0', a: 0.16 + 0.05 * pu + 0.2 * zap + 0.08 * rg, h: 0.55, top: 1 }], rim: [{ col: '#fff0c8', dx: ASJ ? 0.7 : -0.7, dy: ASJ ? 0.7 : -0.7, a: 0.85 }, { col: '#ffc2dc', dx: ASJ ? -0.5 : 0.5, dy: ASJ ? -0.6 : 0.6, a: 0.2 + 0.4 * fk }],
        me: { amb: '#e0d8d8', sat: 1.02, lights: [{ col: '#ffe2b0', a: 0.14, h: 0.6, top: 1 }], rim: [{ col: '#fff0c8', dx: ASJ ? 0.6 : -0.6, dy: ASJ ? 0.8 : -0.8, a: 0.6 }] } });   /* asj (ka1): kantlyset fra månen lavt til venstre (MOON). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.foe[0], As.foe[1] + 2, 44 * As.fk, { a: 0.4, col: '#1a2410', sy: 0.2 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.34, col: '#1a2410', sy: 0.2 });
      P.bloom = 0.22 + 0.15 * zap; P.bloomT = 0.7; P.vig = 0.12 + 0.1 * rg; P.vigc = '#1a1008'; P.grain = 0.025; P.grade = { sat: 1.1, con: 1.0, exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.0 * zap; } });
})();
