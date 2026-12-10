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
  const SKYF = `varying vec3 vW; uniform vec4 uSm, uSm2, uMn; uniform vec3 uMoon, uCtr;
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
    c += (vec3(.86, .92, 1.) * disc * mar + vec3(.2, .26, .34) * exp(-md / .07) + vec3(.05, .07, .1) * exp(-md / .3)) * uMn.x; }
  /* fjellene: en mørk rygg hele veien rundt, høyest bak dammen. Månelyset gir en tynn kant på den siden som vender mot månen */
  float amo = atan(uMoon.x, -uMoon.z), da = az - amo; da = atan(sin(da), cos(da));
  float rim = .05 + .06 * fbm(vec2(az * 2.3, 1.)) + .022 * fbm(vec2(az * 9., 5.)) + .045 * exp(-pow((az + 1.25) / .5, 2.)) + .03 * exp(-pow((az - .9) / .4, 2.));
  float mk = smoothstep(rim + .003, rim - .003, h);
  vec3 mc = vec3(.005, .007, .011) + vec3(.02, .028, .04) * uMn.x * smoothstep(.012, 0., rim - h) * exp(-da * da / 1.2);
  mc = mix(mc, uFogC, .35 + .4 * smoothstep(.05, 0., h));
  /* disen */
  float cov = 0.; vec3 sc = vec3(0.);
  if (h > .004 && uSm.x > .002) { float tt = (uCtr.y - cameraPosition.y) / h; vec2 w = cameraPosition.xz + d.xz * tt - uCtr.xz; float r = length(w), th = atan(w.y, w.x);
    float th2 = th + uSm.z / (1. + r / 240.), r2 = r + uSm.w; vec2 q = vec2(cos(th2), sin(th2)) * r2;
    float n = fbm(q * .0042 + vec2(uTime * .005, 0.)), n2 = fbm(q * .016 + 7.3 - vec2(0., uTime * .009)), dens = smoothstep(.2, .72, n * .72 + n2 * .36);
    float edge = uSm.y * (1. + .4 * (fbm(vec2(th * 2.2 + uSm.z * .3, 3.)) - .5)), ins = 1. - smoothstep(edge * .78, edge, r);
    float far = 1. - exp(-tt / 1100.); cov = ins * max(mix(.8, 1., dens), far) * uSm.x;
    float lit = exp(-md * md / .22) * .75 + .12; sc = mix(vec3(.05, .056, .034), vec3(.125, .135, .075), dens * .75 + .12);
    sc += vec3(.2, .205, .105) * lit * (.35 + .65 * n2); sc += vec3(.05, .085, .02) * uSm2.x * smoothstep(.5, .78, n2);
    sc *= mix(.4, 1., smoothstep(0., edge * .45 + 70., r)); sc = mix(sc, uFogC * 1.15, far * .8); }
  /* disbanken innerst i dalen: en vegg lavt på himmelen rundt månens retning. Månen lyser i kanten av den før den rives opp (uSm2.z) */
  float bh = (.2 + .07 * fbm(vec2(az * 2.6, 8.)) + .03 * fbm(vec2(az * 11., uTime * .01))) * exp(-da * da / 2.4), bank = smoothstep(bh, bh - .06, h) * uSm2.y;
  { float tear = uSm2.z * 2.2, hole = 1. - smoothstep(tear - .25, tear, abs(da) * (1. + .5 * (fbm(vec2(h * 20., az * 3.)) - .5)) + max(0., h - .1) * .8); bank *= 1. - hole * step(.001, uSm2.z); }
  vec3 bc = vec3(.02, .024, .018) + vec3(.1, .12, .1) * uMn.z * smoothstep(.07, 0., bh - h) * exp(-da * da / .35);
  c = mix(c, mc, mk); c = mix(c, bc, bank * (1. - mk * .0)); c = mix(c, sc, cov);
  c += vec3(.5, .62, .36) * uSm2.w * (.25 + .75 * exp(-max(h, 0.) * 2.2));
  c = mix(c, uFogC, smoothstep(.05, -.012, h) * .92);
  gl_FragColor = vec4(c, 1.); }`;

  /* Bakken. Død: tørr, sprukken jord under et lag aske. Dammen er en flate i den samme bakken (uLk: klar 0–1, måneglitter, _, _). Lys: sporblomstene som punktlys (uPL: x, z,
     styrke), lyset i sprekkene før Seed Flare (uCk: radius, styrke, fronten), ringen fra Seed Flare (uFl: radius, styrke, bredde, lyset fra blomsten), og blomstringen
     (uBl: radius, på, tiden siden den startet, frontens styrke): bakken blir grønn innenfor ringen, og blomstene er prikker som tennes og falmer til glør. uSh = skyggen
     under Shaymin (x, z, radius, styrke). uWet = hvor våt jorda er. */
  const GRF = `varying vec3 vW; uniform vec4 uPL[12]; uniform vec4 uCk, uFl, uBl, uSh, uLk, uSm, uSm2, uMn; uniform vec3 uMoon; uniform float uWet;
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
  vec3 green = mix(vec3(.022, .06, .03), vec3(.05, .115, .045), n2) * (.8 + .4 * n3);
  alb = mix(alb, green, life * .92 * (1. - .35 * crack * l0));
  vec3 N = normalize(vec3((n2 - .5) * .35 * l1 + (n3 - .5) * .2 * l0, 1., (vn(w * 4.3 + 5.) - .5) * .3 * l1));
  float dl = max(dot(N, uKey), 0.);
  vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * dl);
  for (int i = 0; i < 12; i++) { vec4 p = uPL[i]; if (p.z <= 0.) continue; vec2 dv = w - p.xy; col += alb * vec3(${PINK.map(v => v.toFixed(2)).join(', ')}) * p.z * 2.2 / (1. + dot(dv, dv) * .55); }
  col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * uFl.w * 5. / (1. + r * r * .0012);
  { float sp = pow(max(dot(reflect(-V, N), uMoon), 0.), 60.) * uWet * uMn.x; col += vec3(.5, .6, .75) * sp * .5; }
  /* lyset i sprekkene: tynne linjer som fylles utover fra steinen, med en lysere front */
  if (uCk.y > 0. || uCk.z > 0.) { float ins = smoothstep(uCk.x, uCk.x - 5., r), fr = exp(-pow((r - uCk.x) / 3., 2.)), fall = 1. / (1. + r * .018);
    float gl = (1. - smoothstep(0., .13, e1)) * l1 * .3 + (1. - smoothstep(0., .028, e2)) * .45;
    col += vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * ((max(crack, crack2) + gl * .5) * (ins * uCk.y + fr * uCk.z) * fall); }
  col += vec3(.8, 1., .62) * exp(-pow((r - uFl.x) / max(uFl.z, .1), 2.)) * uFl.y * (.55 + .45 * n2);
  /* blomstene som prikker: tre størrelser, så feltet lyser som småbyer sett ovenfra også langt unna */
  if (life > 0.) { float em = exp(-max(age, 0.) / 1.5), fa = 0.; vec3 fc = vec3(0.);
    for (int k = 0; k < 3; k++) { float sc = k == 0 ? .5 : k == 1 ? .11 : .026, lo = k == 0 ? .07 : k == 1 ? .3 : 1.4, hi = k == 0 ? .7 : k == 1 ? 3.4 : 40.;
      float vis = smoothstep(lo * .6, lo, fw) * (1. - smoothstep(hi * .6, hi, fw)); if (vis <= 0.) continue;
      vec3 fv = voro(w * sc + 11. + float(k) * 7.); float dt = (1. - smoothstep(.1, .17 + fw * sc * .7, fv.x)) * step(.3, fv.z);
      vec3 cc = fv.z > .82 ? vec3(1., .95, .88) : fv.z > .5 ? vec3(1., .5, .72) : vec3(.92, .36, .6); fa += dt * vis; fc += cc * dt * vis; }
    col = mix(col, fc * (uShC * 2.2 + uKeyC * 2.6), min(fa, 1.) * life * .7);
    col += fc * life * (.035 + em) * (.75 + .25 * sin(uTime * 2. + v1.z * 40.)); }
  col += vec3(.82, 1., .66) * exp(-pow((r - (90. * uBl.z + 520. * uBl.z * uBl.z)) / (2.5 + r * .014), 2.)) * uBl.w * step(.001, uBl.z);
  /* dammen */
  { vec2 lp = (w - LC) / LR; float lk = length(lp) + (fbm(w * .012) - .5) * .32, lake = 1. - smoothstep(.97, 1.02, lk), shore = smoothstep(1.18, 1.02, lk) * (1. - lake);
    col *= 1. - .35 * shore; col += vec3(.05, .05, .042) * shore * smoothstep(1.02, 1.1, lk) * (1. - life);
    if (lake > 0.) { vec3 Nw = normalize(vec3((vn(w * .3 + uTime * .12) - .5) * .1, 1., (vn(w * .3 + 5. - uTime * .1) - .5) * .1)), R = reflect(-V, Nw);
      float fr = .05 + .95 * pow(1. - max(dot(V, Nw), 0.), 4.);
      vec3 sm = vec3(.06, .066, .04) * (.6 + .5 * fbm(w * .02 + uTime * .01)) * uSm.x, cs = vec3(.006, .009, .018);
      vec3 q = R * 95., i = floor(q), f = fract(q) - .5; float rr = hs(dot(i, vec3(1., 57., 113.))); cs += vec3(.7, .8, 1.) * step(.984, rr) * smoothstep(.34, .05, length(f)) * .6 * uMn.y;
      float gl = pow(max(dot(R, uMoon), 0.), 420.) * 2.5 + pow(max(dot(R, uMoon), 0.), 40.) * .12;
      vec3 wc = vec3(.008, .012, .014) + mix(cs, sm, uSm.x) * fr + vec3(.8, .88, 1.) * gl * uLk.y;
      wc = mix(wc * vec3(.8, .7, .45) + vec3(.012, .011, .006), wc, uLk.x);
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
  col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * (uCk.y * 1.2 * max(-N.y * .6 + .5, 0.) * smoothstep(3., 0., vW.y) + uFl.w * 4. * max(N.y * .5 + .6, 0.));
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
  float rr = length(vW.xz); col += alb * vec3(${LEAF.map(v => v.toFixed(2)).join(', ')}) * (uCk.y * 2.5 * smoothstep(uCk.x + 4., uCk.x - 6., rr) * (1. - vY * .7) / (1. + rr * .02) + uFl.w * 9. / (1. + rr * rr * .0015));
  col += vec3(.9, 1., .6) * smoothstep(.0, .12, vGo) * (1. - smoothstep(.12, .3, vGo)) * .5;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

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
      if (Math.hypot(x, z) < 6.5) continue; if (x > -34 && x < -4 && abs(z - PATHZ) < 2.6) continue; if (x >= -5 && x < 1 && z > 0 && z < 7.5 && abs(z - PATHZ) < 3.2) continue;
      if (inLake(x, z, 1.02)) continue; L.push([x, z, (2.6 + 5.2 * rnd(i, 3) * rnd(i, 5)) * (0.8 + 0.4 * rnd(i, 6)), rnd(i, 4)]); }
    return L; })();

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uSm: K.uv(V4(1, 1e5, 0, 0)), uSm2: K.uv(V4(0.4, 1, 0, 0)), uMn: K.uv(V4(0, 0, 0.3, 0)), uMoon: K.uv(V3(...MOON)), uCtr: K.uv(V3(0, HC, 0)),
      uCk: K.uv(V4(0, 0, 0, 0)), uFl: K.uv(V4(0, 0, 3, 0)), uWet: K.uv(0) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen */
    S.sky = addM(new T.SphereGeometry(400, 48, 28), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* bakken */
    S.GU = { uPL: K.uv(Array.from({ length: 12 }, () => V4(0, 0, 0, 0))), uBl: K.uv(V4(0, 0, 0, 0)), uSh: K.uv(V4(0, 0, 1, 0)), uLk: K.uv(V4(0, 0, 0, 0)) };
    S.gnd = addM(new T.PlaneGeometry(14000, 14000).rotateX(-PI / 2), sh(VSD, GRF, S.GU));
    /* steinen: en lav, flat kampestein */
    S.RK = { uC: K.uv(K.u3('#3b3a3f')), uLife: K.uv(0) }; S.rockM = sh(VSD, OBF, S.RK, { side: T.DoubleSide });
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
  const setFlowers = (S, open) => { const G = S.G; S.FLW.forEach((F, k) => { const o = typeof open === 'number' ? open : open[k], a = (1 - o) * 62; if (abs(a) < 0.01) return; F.pet.forEach((n, i) => G.rotV(n, F.hinge[i], a)); }); };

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
    drop: t => stepK(t, [[0, 0.012], [TTO - 0.2, 0.05], [TTO - 0.02, 0.0], [TLD, 0.06], [TLD + 0.1, 0.014], [19.6, 0.022], [Q.G[0], 0.03], [Q.G[1], 0.042], [Q.G[2], 0.052], [Q.G[2] + 0.55, 0.074], [Q.FLARE, 0.0], [SPENT0, 0.04], [Q.SHAKE - 0.25, 0.02], [Q.BLOOM, 0.006], [Q.CRY - 0.2, 0.03], [Q.CRY, 0.004], [Q.CRY + 1.3, 0.012]])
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
    open: t => stepK(t, [[0, 0.3], [Q.G[0], 0.42], [Q.G[1], 0.52], [Q.G[2], 0.6], [Q.G[2] + 0.5, 0.0], [Q.FLARE, 0.25], [SPENT0, 0.2], [Q.SHAKE + 0.1, 0.36], [Q.BLOOM, 1.28], [Q.BLOOM + 0.5, 1.12]]),
    /* blikket: [gir, stup] i grader (gir + = mot dens venstre, stup + = ned) */
    look: t => [stepK(t, [[0, 0], [TB[1] + 0.05, -62], [Q.LOW + 0.75, -50], [Q.LOW + 1.15, -34], [Q.SWELL - 0.05, -8], [Q.SWELL + 0.5, 0], [TC0 - 0.25, 58], [TC0 + 0.3, 0], [TLD + 0.25, -30], [TLD + 0.42, 34], [18.95, 0], [19.5, 4],
        [SPENT0, 0], [Q.SHAKE + 0.75, -24], [Q.BLOOM - 0.1, 0], [Q.BLOOM + 0.5, 30], [Q.CRY - 0.42, 12]]),
      stepK(t, [[0, 0], [TB[1] + 0.05, 14], [Q.LOW + 1.15, 30], [Q.SWELL - 0.05, 20], [Q.SWELL + 0.25, -34], [TC0 - 0.25, 2], [TTO - 0.2, -8], [TTO + 0.1, 4], [TLD + 0.25, -6], [19.5, -30], [21.9, -38], [Q.G[2] + 0.55, 26], [Q.FLARE, -26], [SPENT0, 22],
        [Q.SHAKE, 0], [Q.SHAKE + 0.75, -6], [Q.BLOOM, -14], [Q.CRY - 0.42, -2], [Q.CRY - 0.2, 16], [Q.CRY, -18], [Q.CRY + 1.3, -4]])
      + 14 * (pulse(t, Q.G[0], 0.04, 0.22) + pulse(t, Q.G[1], 0.04, 0.22)) - 12 * (t > Q.G[0] && t < Q.G[2] ? 1 - Math.exp(-((t - (t >= Q.G[1] ? Q.G[1] : Q.G[0])) / 0.9)) : 0) * (t < Q.G[2] ? 0 : 0)] };
  const SPR = { drop: X.follow(TR.drop, { f: 5.5, z: 0.5, t0: TA0 }), pitch: X.follow(TR.pitch, { f: 4.6, z: 0.55, t0: TA0 }), curl: X.follow(TR.curl, { f: 3.4, z: 0.62, t0: 18 }),
    fur: X.follow(TR.fur, { f: 5, z: 0.4, t0: 18 }), fur2: X.follow(TR.fur, { f: 3.3, z: 0.35, t0: 18 }), open: X.follow(TR.open, { f: 4.2, z: 0.38, t0: 18 }), look: X.follow(TR.look, { f: 4.4, z: 0.68, t0: TA0 }), look2: X.follow(TR.look, { f: 2.6, z: 0.8, t0: TA0 }) };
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
    : t < Q.FLARE ? [0, 3] : t < Q.FLARE + 1.25 ? [0, 2] : t < Q.SHAKE - 0.1 ? [1, 0] : t < Q.BLOOM ? [0, 3] : t < Q.CRY - 0.4 ? [0, 0] : t < Q.CRY - 0.03 ? [0, 3] : t < Q.CRY + 1.05 ? [0, 2] : [0, 3];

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
      open: SPR.open(t), look: [lk[0], lk[1] - 1.2 * br * (st > 0 ? 0.3 : 1)], look2: lk2, sk, tr, br, st, eye: eyeAt(t), mouth: mouthAt(t) }; };
  const setSh = (S, t) => { const G = S.G, T = S.T, W = dbg(), kp = (W.SHPF ? W.SHPF(t) : W.SHP) || null, f = S.f; G.begin();
    if (kp) { const p = kp.p || [0, ROCKH, 0], psi = (kp.psi == null ? -30 : kp.psi) * RAD, drop = kp.drop == null ? 0.012 : kp.drop; G.place([p[0], p[1] - drop * SC, p[2]], psi);
      for (const r of kp.raw || []) G.rot(r[0], r[1], r[2]); setFlowers(S, kp.open == null ? 1 : kp.open); if (kp.fur) setTufts(S, kp.fur, kp.fur, t);
      S.ext = G.LEGS.map((L, i) => { const A = L.rest.clone(); A.y += drop; return G.leg(i, A, 0); }); const e = kp.eye || [0, 0], m = kp.mouth || [0, 3]; f.eye(e[0] * 0.5, e[1] * 0.25); setMouth(S, m); S.q = null; return; }
    const q = shAt(t); S.q = q; G.place([q.c[0], q.c[1] - q.drop * SC, q.c[2]], q.psi);
    /* kroppen: stupet og rullen i hofta, krummingen fordelt oppover ryggen, og blikket (brystet tar en tredel, hodet resten) */
    const cu = q.curl, cp = max(cu, 0), ce = max(-cu, 0);
    G.rot('Waist', 'x', q.pitch + 5 * cp - 4 * ce).rot('Waist', 'z', q.roll); G.rot('Hips', 'x', -16 * cp + 7 * ce).rot('Hips', 'z', 9 * q.sk[2]);
    G.rot('Spine1', 'x', 12 * cp - 6 * ce).rot('Spine2', 'x', 20 * cp - 9 * ce + 0.3 * q.look2[1]).rot('Spine2', 'y', 0.32 * q.look2[0]).rot('Spine2', 'z', -8 * q.sk[1]);
    G.rot('Head', 'y', 0.68 * q.look[0] + 0.0 * q.tr).rot('Head', 'x', 30 * cp - 12 * ce + 0.7 * q.look[1]).rot('Head', 'z', 22 * q.sk[0] + 2.5 * q.tr - 0.06 * q.look[0]);
    setFlowers(S, q.open); setTufts(S, q.fur, q.fur2, t);
    /* potene */
    S.ext = G.LEGS.map((L, i) => { const ft = q.F[i], A = G.toFig([ft.p[0], ft.p[1] + HOFF[i] * SC, ft.p[2]]); if (ft.fr > 0) { const fq = freeFoot(i, ft.u); A.lerp(new T.Vector3(fq[0], fq[1], fq[2]), ft.fr); }
      return G.leg(i, A, i < 2 ? -24 * ft.sw : 30 * ft.sw); });
    f.eye(q.eye[0] * 0.5, q.eye[1] * 0.25); setMouth(S, q.mouth); };
  const setMouth = (S, m) => { const mt = S.f.mats.Mouth1rev; if (mt) mt.uniforms.uUvOff.value.set(m[0] * 0.5, m[1] * 0.25); };
  const setTufts = (S, fur, fur2, t) => { const G = S.G; for (const q of S.TUF) { const w = q.z < 0 ? fur2 : fur, sw = sin(t * (2.1 + 0.3 * (q.k % 5)) + q.k * 1.7) * (1.2 + 1.5 * max(w, 0)); G.rotV(q.n, q.ax, 17 * w + sw).rotV(q.n, q.side, 0.7 * sw); } };

  /* ---------- Stedet for hvert bilde ---------- */
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, W = dbg(), kp = (W.SHSF ? W.SHSF(t) : W.SHS) || {};
    const smog = kp.smog == null ? 1 : kp.smog, moon = kp.moon == null ? 0 : kp.moon;
    LU.uSm.value.set(smog, kp.rc == null ? 1e5 : kp.rc, kp.tw || 0, kp.inf || 0); LU.uSm2.value.set(0.4, kp.bank == null ? 1 : kp.bank, kp.tear || 0, 0); LU.uMn.value.set(moon, 1 - 0.85 * smog, 0.3, 0);
    U.uKey.value.set(MOON[0], MOON[1] + 0.5, MOON[2]).normalize(); U.uRim.value.set(MOON[0], 0.2, MOON[2]).normalize(); U.uRimK.value = 0.8;
    const kc = mix3(mix3([0.16, 0.2, 0.3], [0.56, 0.68, 0.88], moon), [0.5, 0.52, 0.36], smog), sc = mix3(mix3([0.07, 0.085, 0.13], [0.1, 0.13, 0.2], moon), [0.2, 0.215, 0.15], smog);
    U.uKeyC.value.setRGB(kc[0], kc[1], kc[2]); U.uShC.value.setRGB(sc[0], sc[1], sc[2]);
    const fc = mix3(mix3([0.01, 0.014, 0.026], [0.022, 0.032, 0.055], moon), [0.075, 0.082, 0.052], smog); U.uFogC.value.setRGB(fc[0], fc[1], fc[2]); U.uFog.value.set(mix(240, 70, smog), mix(2600, 560, smog), mix(0.9, 0.97, smog));
    S.GU.uBl.value.set(0, kp.life || 0, kp.life ? 99 : 0, 0); S.GU.uLk.value.set(1 - smog, moon, 0, 0); S.RK.uLife.value = kp.life || 0;
    S.SU.uWd.value.set(WIND[0], WIND[2], 0.05 + 0.02 * sin(t * 0.6), 0); S.stalks.visible = !kp.life; };

  /* ---------- Kameraene (første utgave: ett prøvekamera) ---------- */
  const late = (S, t) => { S.sky.position.copy(K.camPos()); };
  const SHOTS = [[0, (S, u, a, t) => { const W = dbg(), q = (W.SHCAMF ? W.SHCAMF(t) : W.SHCAM) || [-9, 2.4, 15, 0, 2.6, 0, 34]; K.far(q[7] || 2200); K.near(q[8] || 0.3); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); S.post.vig = 0.4; if (W.HOOK) W.HOOK(S); }]];

  const ENV = { rim: '#a9c6e8', glow: '#ff8fb8', fog: '#0c0d09', glowH: 4, ink: '#06070a' };
  const mkFig = (K, T, S) => { const gl = K.model('shaymin'); if (!gl) throw new Error('shaymin.glb mangler i pakken');
    const f = K.figure(gl, { map: { Jaw: 'Nose' } }); S.scene.add(f.root); S.figs.push(f); S.f = f;
    /* flaten i figurens eget rom: denne kilden (Blender) har flatene i figurens egne akser, ikke Z opp som de andre (work/g3d/scripts/conv.js, armFix) */
    for (const k in f.mats) { const u = f.mats[k].uniforms; if (u.uOm) { u.uOm.value.set(0.0254, 0, 0, 0, 0.0254, 0, 0, 0, 0.0254); u.uOo.value.set(0, 0, 0); } }
    S.G = mkBody(T, f); S.FLW = mkFlowers(T, S.G); S.TUF = mkTufts(T, S.G); };

  G3D.def('c3:492', { len: Q.LEN, hold: 1, R: Q.CRY, at: -PRE, mus: { song: 'Lostlorn', skip: SKIP, xin: 0.3, auto: Q.NAME + 26, bar: [Q.NAME, s2t(SONG.B[1]) - s2t(SONG.B[0])], next: { fade: 0.6, gap: 0.4, at: 9.4, hit: 11.17 } },
    fig: 2, models: ['shaymin'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const f = S.f, U = K.U(), W = dbg(); stage(S, t, 0); setSh(S, t); f.set('uMul', [0.8, 0.8, 0.8]); for (const m of f.eyes) m.uniforms.uEmis.value = 0.35; U.uGlow.value = 0; if (W.SHL) { U.uKeyC.value.setRGB(0.9, 0.9, 0.9); U.uShC.value.setRGB(0.45, 0.47, 0.52); U.uFog.value.set(900, 5000, 0.5); } },
    shots: SHOTS });

  const SKIN = { bg: '#070b08', top: '#ff9cc4', bot: '#3a6a3a', cap: '#ffc2dc', grad: ['#ffffff', '#ffd0e4', '#8fd07a'], lv: '#f2ffe8', ink: [5, 9, 6] };
  X.reg('c3:492', { spid: 492, skin: SKIN, cues: [], roar: () => Q.CRY,
    look(S, t, P, q) { P.bloom = 0.3; P.bloomT = 0.6; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.6; P.vigc = '#010203'; P.grain = 0.03; P.grade = { sat: 1, con: 1, exp: 1 }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Shaymin', skin: SKIN })) });
})();
