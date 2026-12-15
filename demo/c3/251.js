'use strict';
/* Fokusdex – Celebi i 3D (steg 5.8, bygget av Fable 11.12 etter work/FABLE.md, briefen og Jazz 11.12: de søte små skal ha det «lyst og koselig»). Hentes av G3C.load(251).
   'c3:251'  introen «Gartneren». Grålysning i en gammel skog. Et grønt glimt vandrer over skogbunnen, og der det har vært, folder bregner seg ut. Tiden stanser, spoler,
             og på bassen spretter Celebi ut av en krusning i lysstrålen over helligdommen. Den planter det første treet selv og gir skogen til spilleren: et lite spill
             der alt du trykker på, gror. Den piler til alt som vokser og jubler. Når låta er på sitt lyseste, stiger den opp over skogen du dyrket, og alt lyset i den
             renner inn i Celebi. Målet «FOREST» var kraften dens hele tiden.
   'c3:251a' arenaen i kampen: lysningen slik filmen sluttet, villere jo mer som grodde.
   1 enhet = 0,1 m. Lysningen ligger i origo, bakken er y = 0, kameraet i kampen ser mot −z, og sola står bak til venstre. Celebi er rundt 12,5 enheter med følehornene
   (1,25 m; 0,6 m i Pokédex), aldri en kjempe: målestokken er skogen og den lille helligdommen.
   KROPPEN: modellen (3DS) har ingen animasjoner. To røtter (Hips med beina, Spine1 med resten), vingene er ett ben hver (LFeeler/RFeeler), følehornene sju ledd.
   Øynene og munnen er ruter i hver sin tekstur. Alt som beveger seg, skrives her, etter bevegelseskortet (svever med armene ut som vinger, vipper, piler, snurrer).
   Det som er bygget, prinsippene, klagene og det som er åpent: work/raids3d/celebi/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[251]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const bk = (k, s) => { s = s == null ? 1.7 : s; k = c01(k) - 1; return k * k * ((s + 1) * k + s) + 1; };   /* forbi målet og tilbake */
  const pulse = (t, t0, up, dn) => t < t0 ? 0 : t < t0 + up ? sm5((t - t0) / up) : Math.exp(-(t - t0 - up) / dn);
  const linK = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } return k[k.length - 1][1]; };
  const smK = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return mix(a[1], b[1], sm5((t - a[0]) / (b[0] - a[0]))); } return k[k.length - 1][1]; };
  const smK3 = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return mix3(a[1], b[1], sm5((t - a[0]) / (b[0] - a[0]))); } return k[k.length - 1][1]; };
  const stepK = (t, k) => { let v = k[0][1]; for (const q of k) if (t >= q[0]) v = q[1]; return v; };
  const tab = (f, a, b) => { const dt = 1 / 120, n = Math.ceil((b - a) / dt), A = [0]; for (let i = 1; i <= n; i++) A.push(A[i - 1] + f(a + (i - 0.5) * dt) * dt); const g = t => { const x = max(0, min(n - 1e-6, (t - a) / dt)), i = floor(x); return mix(A[i], A[i + 1], x - i); }; g.tot = A[n]; return g; };

  /* ---------- TIDENE. SONG er tidene i introlåta «Wrapped Up in Light» (målt i 5 ms-steg 11.12: det største spranget i styrke i hvert vindu). Filmens klokke starter PRE
     sekunder før låta (def.at = −PRE): et forspill med skogens egne lyder (Jazz 11.12: «stille før og musikken kom etterhvert … behold det»). ---------- */
  const PRE = 7.0, s2t = s => PRE + s;
  const SONG = { L1: 7.72, L2: 11.64, L3: 16.50, L4: 23.34, L5: 27.51, HUSH: 32.0, BASS: 34.08,   /* fem løft uten bass · hullet 32,0–33,9 · bassen inn (bredt 34,03, bassen 34,12) */
    T2: 67.65, T3: 103.19, M1: 127.06, M2: 142.36, M3: 157.31, DRAIN: 171.06, END: 178.6, OUT: 180.3 };   /* trinnene i spillet · tre merker · det siste løftet · låta toner ut */
  const Q = {}; for (const k in SONG) Q[k] = s2t(SONG[k]);
  Q.SPIN = Q.BASS + 1.3;        /* den glade snurren */
  Q.DEMO = Q.BASS + 5.9;        /* Celebi rører jorda: det første treet */
  Q.G0 = Q.DEMO + 0.7;          /* spillet åpner */
  Q.G1 = s2t(163.4);            /* spillet slutter: Celebi stiger */
  Q.EYES = s2t(179.2);          /* øynene åpnes */
  Q.CRY = s2t(181.5); Q.NAME = Q.CRY + 0.75; Q.LEN = Q.NAME + 1.6;

  /* ---------- MÅLENE ---------- */
  const SC = 7.4, CHY = 0.56;                        /* figurens skala · kroppens midtpunkt i modellens mål (kroppen dreies om det) */
  const RG = 125, GH = 140, GN = 128;                /* lysningens radius som kan plantes · vekstkartets halve side · kartets piksler */
  const SUN = nrm([-0.36, 0.64, -0.68]);             /* retningen mot sola: bak til venstre, så alt står i motlys */
  const LDN = mul(SUN, -1);                          /* veien lyset går */
  const SHR = [0, 0, -150];                          /* helligdommen, innerst i lysningen */
  const RIP = [0, 58, -116];                         /* krusningen i tiden, i lysstrålen over helligdommen */
  const TOP = [0, 138, -20];                          /* der Celebi henger når den tar skogen */
  const LEAF = [0.62, 1.0, 0.45];                    /* kraftens lys: bladgrønt, aldri hvitt */
  const LEAFS = LEAF.map(v => v.toFixed(2)).join(', ');

  /* ---------- Skyggeleggerne (omgivelsene tegnes mykt) ---------- */
  /* Felles for alt som vokser: uSpot = sola i lysningen (x, z, radius, styrke) · uDy = (dagen 0–1, sola 0–1, suget 0–1, sepia) · uDr = suget (frontens radius,
     hvor mye som er tatt, lyset i fronten, _) · uCel = der Celebi henger · uCg = lyset fra Celebi (x, z, styrke, høyde). */
  const LIFE = `uniform vec4 uSpot, uDy, uDr, uCg; uniform vec3 uCel;
float sunAt(vec2 w){ float n1 = fbm(w * .02 + 3.); float dap = smoothstep(.45, .62, fbm(w * .033 + vec2(uTime * .012, 0.)) * .75 + vn(w * .1 - uTime * .02) * .42);
  float open = 1. - smoothstep(uSpot.z * .62, uSpot.z, length(w - uSpot.xy) + (n1 - .5) * 44.); return max(dap * .6, open) * uSpot.w; }
float drainK(vec2 w){ return uDr.y * smoothstep(uDr.x - 8., uDr.x + 26., length(w - uCel.xz)); }
vec3 spent(vec3 c, vec2 w){ float dk = drainK(w), dC = length(w - uCel.xz); c = mix(c, dot(c, vec3(.3, .5, .2)) * vec3(.5, .62, .7), dk * .78);
  return c + vec3(${LEAFS}) * exp(-pow((dC - uDr.x) / 11., 2.)) * uDr.z; }
vec3 celLit(vec3 alb, vec3 w){ vec3 d = w - vec3(uCg.x, uCg.w, uCg.y); return alb * vec3(${LEAFS}) * uCg.z * .5 / (1. + dot(d, d) * .00022); }`;
  /* Himmelen: grålysning som blir morgen. Sola står lavt bak løvtaket. */
  const SKYF = `varying vec3 vW; uniform vec4 uDy; uniform vec3 uSun;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, md = acos(clamp(dot(d, uSun), -1., 1.));
  vec3 night = mix(vec3(.13, .19, .23), vec3(.035, .07, .13), smoothstep(-.05, .6, h));
  vec3 day = mix(vec3(.84, .88, .62), vec3(.34, .58, .88), smoothstep(-.02, .5, h));
  vec3 c = mix(night, day, uDy.x);
  c += vec3(1., .82, .5) * (exp(-md / .09) * .6 + exp(-md / .45) * .2) * uDy.y;
  c += vec3(1., .97, .9) * (1. - smoothstep(.03, .036, md)) * uDy.y * .7;
  { float az = atan(d.x, -d.z), wall = smoothstep(.36, .02, h + .07 * vn(vec2(az * 9., 4.))), tr1 = smoothstep(.5, .78, vn(vec2(az * 34., 2.))), tr2 = smoothstep(.55, .8, vn(vec2(az * 71., 9.)));
    c = mix(c, uFogC, wall * .88); c = mix(c, uFogC * .5, tr1 * wall * .6); c = mix(c, uFogC * .68, tr2 * wall * .4 * smoothstep(.3, 0., h)); }
  float cl = fbm(d.xz / (abs(h) + .25) * 1.3 + vec2(uTime * .004, 0.)); c = mix(c, mix(vec3(.3, .34, .4), vec3(1., .92, .8), uDy.x), smoothstep(.5, .8, cl) * .35 * smoothstep(0., .3, h));
  c = mix(c, c * vec3(.22, .32, .42), uDy.z);
  gl_FragColor = vec4(c, 1.); }`;
  /* Skogbunnen. Gammel jord med løv og mose under kjempene, og bar, lys jord i lysningen: der vokser det når vekstkartet (tGrow: r = hvor grodd, g = hvor frodig)
     fylles. uGm = (1 / kartets side, _, _, _) · uRing = ringene av lys der noe spratt opp (x, z, når, styrke) · uSh = skyggen under Celebi. */
  const GRF = `varying vec3 vW; uniform sampler2D tGrow; uniform vec4 uGm, uSh; uniform vec4 uRing[8];
${CO}
${LIFE}
void main(){ vec2 w = vW.xz; float r = length(w), fw = max(length(dFdx(w)), length(dFdy(w)));
  float n1 = fbm(w * .02 + 3.), n2 = fbm(w * .16 + 9.), n3 = vn(w * 1.3), lod = 1. - smoothstep(.25, 1.3, fw);
  vec3 soil = mix(vec3(.105, .072, .05), vec3(.19, .135, .09), n1) * (.75 + .5 * n2);
  vec3 lv = voro(w * .35 + (n3 - .5) * .6); float leaf = (1. - smoothstep(.28, .4, lv.x)) * step(.45, lv.z) * lod;
  vec3 alb = mix(soil, mix(vec3(.3, .17, .07), vec3(.44, .3, .1), lv.z) * (.7 + .5 * n2), leaf * .75);
  float moss0 = smoothstep(.5, .74, fbm(w * .03 + 20.)) * smoothstep(120., 190., r); alb = mix(alb, vec3(.07, .16, .05) * (.7 + .6 * n2), moss0 * .85);
  float gl = 1. - smoothstep(128., 162., r + (n1 - .5) * 34.); alb = mix(alb, mix(vec3(.2, .14, .095), vec3(.29, .2, .125), n2) * (.86 + .28 * n3 * lod), gl * (1. - leaf * .6) * .8);
  alb *= 1. - .25 * lod * smoothstep(.62, .8, vn(w * 2.6));
  /* det som gror */
  vec2 ug = w * uGm.x + .5; vec4 gm = texture2D(tGrow, ug); float inb = step(0., ug.x) * step(ug.x, 1.) * step(0., ug.y) * step(ug.y, 1.), g = gm.r * inb;
  float ge = smoothstep(.1, .5, g + (n2 - .5) * .3 + (n3 - .5) * .12 * lod);
  vec3 grass = mix(vec3(.09, .27, .06), vec3(.27, .5, .11), n2) * (.82 + .4 * n3); grass = mix(grass, vec3(.38, .52, .13), smoothstep(.5, .9, vn(w * .5 + 4.)) * .35);
  { vec3 fv = voro(w * .5 + 11.); float dt = (1. - smoothstep(.1, .16 + fw * .5, fv.x)) * step(.62, fv.z) * smoothstep(.3, 2.2, fw) * gm.g;
    vec3 fc = fv.z > .9 ? vec3(1., .5, .72) : fv.z > .78 ? vec3(1., .84, .25) : vec3(1., .97, .92); grass = mix(grass, fc, dt * .8); }
  alb = mix(alb, grass, ge); alb = spent(alb, w);
  float veins = 0.; { float dC = length(w - uCel.xz), bh = smoothstep(uDr.x + 90., uDr.x + 4., dC) * step(uDr.x - 6., dC), az = atan(w.y - uCel.z, w.x - uCel.x);
    veins = smoothstep(.6, .88, vn(vec2(az * 24., dC * .07 + uTime * 2.6))) * bh * uDr.z * ge; }
  vec3 N = normalize(vec3((n2 - .5) * .5, 1., (n3 - .5) * .5 * lod)); float sun = sunAt(w);
  vec3 col = alb * (uShC * (.8 + .2 * N.y) + uKeyC * sun * (max(dot(N, uKey), 0.) * .9 + .25));
  col += celLit(alb, vW) * 1.4 + vec3(${LEAFS}) * veins * 1.1;
  for (int i = 0; i < 8; i++) { vec4 q = uRing[i]; float a = uTime - q.z; if (a < 0. || a > 1.2 || q.w <= 0.) continue; float d = length(w - q.xy), rr = 4. + a * 70.;
    col += (vec3(${LEAFS}) * .7 + alb * 1.5) * exp(-pow((d - rr) / (1.6 + a * 7.), 2.)) * exp(-a / .3) * q.w + alb * vec3(${LEAFS}) * 1.3 * exp(-d * d / 260.) * exp(-a / .3) * q.w; }
  { vec2 dv = w - uSh.xy; col *= 1. - uSh.w * exp(-dot(dv, dv) / (uSh.z * uSh.z)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Trærne (mykt): kjempene rundt lysningen, og alt spilleren får til å gro. Hvert tre er en instans: aP = (x, z, høyde, frø) · aT = (når det spirer, slag: 0 løvtre,
     1 blomstrende, 2 kjempe, 3 busk · når det sist ble større, hvor mye). Stammen skyter opp, og løvklumpene (aK = 1, aC = klumpens midte, aJ = rekkefølgen) popper én etter én.
     I suget bøyer alt seg mot Celebi, og lyset i løvet går ut. */
  const TRV = `attribute vec4 aP, aT; attribute vec3 aC; attribute float aK, aJ; varying vec3 vW, vN, vL; varying float vK, vSd, vAge, vKind; uniform vec4 uWd; uniform float uTime, uTo;
${LIFE.split('\n')[0]}
float bkf(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.7 * q + 1.7) + 1.; }
void main(){ float sd = aP.w, age = uTime + uTo - aT.x, hh = aP.z * (1. + aT.w * bkf((uTime + uTo - aT.z) / .45));
  float gt = age <= 0. ? 0. : bkf(age / .6), gj = bkf((age - .2 - .36 * aJ) / .42);
  vec3 p = position, n = normal;
  if (aK > .5) p = aC + (position - aC) * gj;
  p.y *= gt; p.xz *= aK < .5 ? mix(.4, 1., smoothstep(0., 1.5, age)) : mix(.55, 1., gt);
  float ya = sd * 6.2832, c = cos(ya), s = sin(ya); p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz;
  vec3 b = vec3(aP.x, 0., aP.y); float sw = sin(uTime * (.8 + .5 * fract(sd * 3.)) + sd * 40. + b.x * .013), sw2 = sin(uTime * 2.3 + sd * 17. + p.y * 9. + p.x * 13.);
  vec2 bend = uWd.xy * uWd.z * (.6 + .4 * sw) * (aT.y > 1.5 && aT.y < 2.5 ? .35 : 1.);
  vec2 toC = uCel.xz - b.xz; float dC = length(toC), dk = uDr.y * smoothstep(uDr.x - 8., uDr.x + 26., dC) * (aT.y > 1.5 && aT.y < 2.5 ? 0. : 1.); bend += toC / max(dC, 1.) * dk * .3;
  vec3 w = b + p * hh + vec3(bend.x, -dot(bend, bend) * .4, bend.y) * p.y * p.y * hh + n * sw2 * .006 * hh * aK;
  vW = w; vN = normalize(n); vL = position; vK = aK; vSd = sd; vAge = age; vKind = aT.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TRF = `varying vec3 vW, vN, vL; varying float vK, vSd, vAge, vKind;
${CO}
${LIFE}
void main(){ if (vAge <= 0.) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float sunK = uDy.y * uSpot.w, giant = step(1.5, vKind) * step(vKind, 2.5); vec3 col;
  if (vK < .5) { float az = atan(vL.z, vL.x), st = vn(vec2(az * 5. + vSd * 9., vL.y * 46.)), st2 = vn(vec2(az * 17., vL.y * 9. + vSd * 3.));
    vec3 bark = mix(vec3(.15, .1, .07), vec3(.33, .23, .14), st * .7 + st2 * .3); bark = mix(bark, vec3(.2, .15, .13), giant * .5);
    float ms = smoothstep(.35, .7, vn(vec2(az * 3. + vSd * 5., vL.y * 14.)) + N.x * .25 - vL.y * 1.1 + .25); bark = mix(bark, vec3(.1, .24, .06) * (.7 + .6 * st2), ms * .85);
    bark = mix(spent(bark, vW.xz), bark, giant);
    float lit = mix(sunAt(vW.xz), 1., smoothstep(30., 120., vW.y)) * sunK;
    col = bark * (uShC * (.72 + .28 * N.y) + uKeyC * lit * max(dot(N, uKey), 0.));
    col += uRimC * pow(1. - max(dot(N, V), 0.), 3.) * max(dot(N, uRim) * .5 + .5, 0.) * .3 * uRimK * sunK;
    col += celLit(bark, vW) * max(dot(N, normalize(vec3(uCg.x, uCg.w, uCg.y) - vW)), 0.) * 2.;
  } else { vec3 q = vL * 21. + vSd * 7.; float cl = vn3(q), cl2 = vn3(q * 2.4 + 5.), tn = cl * .6 + cl2 * .4, fres = max(dot(N, V), 0.);
    if (fres < .46 && tn < (.46 - fres) * 1.9) discard;
    float hue = fract(vSd * 7.31); vec3 g1 = mix(vec3(.085, .27, .06), vec3(.21, .42, .085), hue), deep = g1 * vec3(.36, .55, .62), lc = g1 * 1.3 + vec3(.07, .06, 0.);
    if (vKind > .5 && vKind < 1.5) { g1 = mix(vec3(.95, .52, .68), vec3(1., .74, .82), hue); deep = vec3(.6, .27, .42); lc = vec3(1., .92, .93); }
    if (giant > .5) { g1 = mix(vec3(.06, .19, .075), vec3(.1, .26, .07), hue); deep = vec3(.022, .07, .045); lc = vec3(.3, .52, .16); }
    float ndl = dot(N, uKey) * .5 + .5, sh = ndl * .6 + (N.y * .5 + .5) * .4 + (tn - .5) * .55;
    col = mix(deep, g1, smoothstep(.3, .58, sh)); col = mix(col, lc, smoothstep(.66, .88, sh) * sunK * .85);
    col = mix(spent(col, vW.xz), col, giant);
    col *= uShC * 1.35 + uKeyC * (.1 + .42 * smoothstep(.3, .75, sh)) * sunK;
    float back = pow(max(dot(V, -uKey), 0.), 3.); col += g1 * vec3(1.1, 1.2, .4) * back * (1. - fres * .7) * .42 * uKeyC * sunK * (1. - drainK(vW.xz) * (1. - giant));
    col += lc * exp(-vAge / .4) * .32 + celLit(g1, vW) * 2.2; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Det som dekker bakken (mykt): gresstuster, bregner og blomster står klare over hele lysningen (aP = x, z, størrelse, frø) og leser vekstkartet i hjørneskyggeren:
     de spretter opp når kartet fylles der de står. aK = 0 gress, 1 kronblad, 2 blomstens øye, 3 bregne. */
  const CVV = `attribute vec4 aP; attribute float aK; varying vec3 vW, vN; varying float vY, vSd, vG, vK; uniform sampler2D tGrow; uniform vec4 uGm, uWd; uniform float uTime;
${LIFE.split('\n')[0]}
float bkf(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.7 * q + 1.7) + 1.; }
void main(){ float sd = aP.w; vec4 gm = texture2D(tGrow, aP.xy * uGm.x + .5); float thr = .12 + .5 * fract(sd * 5.3), g = bkf((gm.r - thr) / .3);
  float ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position, n = normal; p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz;
  vec3 b = vec3(aP.x, 0., aP.y); float h = position.y, sz = aP.z * g * (.7 + .65 * gm.g);
  float sw = sin(uTime * (1.5 + fract(sd * 3.)) + sd * 40. + b.x * .05);
  vec2 bend = uWd.xy * uWd.z * (.7 + .5 * sw); vec2 toC = uCel.xz - b.xz; float dC = length(toC), dk = uDr.y * smoothstep(uDr.x - 8., uDr.x + 26., dC); bend += toC / max(dC, 1.) * dk * .6;
  vec3 w = b + p * sz + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * sz * 1.6;
  vW = w; vN = normalize(n); vY = h; vSd = sd; vG = g; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); if (g < .01) gl_Position = vec4(2., 2., 2., 1.); }`;
  const CVF = `varying vec3 vW, vN; varying float vY, vSd, vG, vK;
${CO}
${LIFE}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float hue = fract(vSd * 7.31), fl = step(.5, vK) * step(vK, 2.5); vec3 alb;
  if (vK < .5) alb = mix(vec3(.06, .2, .045), vec3(.36, .62, .13), vY) * (.8 + .4 * fract(vSd * 9.7));
  else if (vK < 1.5) alb = hue < .3 ? vec3(1., .97, .92) : hue < .55 ? vec3(1., .82, .2) : hue < .75 ? vec3(1., .5, .72) : hue < .9 ? vec3(.68, .52, 1.) : vec3(.46, .72, 1.);
  else if (vK < 2.5) alb = vec3(1., .76, .18);
  else alb = mix(vec3(.04, .17, .05), vec3(.2, .5, .1), vY) * (.85 + .3 * fract(vSd * 3.3));
  alb = spent(alb, vW.xz); float sun = sunAt(vW.xz);
  vec3 col = alb * (uShC * 1.25 + uKeyC * sun * (max(dot(N, uKey), 0.) * .5 + .5));
  col += alb * vec3(1.2, 1.3, .5) * pow(max(dot(V, -uKey), 0.), 2.) * .5 * uKeyC * sun * (1. - fl) + alb * fl * .12 * (1. - drainK(vW.xz));
  col += celLit(alb, vW) * 2.;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Ting (mykt): helligdommen og steinene. Én farge med korn, mose der flaten vender opp, og lyset fra Celebi. */
  const OBF = `varying vec3 vW, vN, vO; uniform vec3 uC; uniform float uMoss, uWood;
${CO}
${LIFE}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * .6 + vW.y * .5), n2 = vn(vW.xy * 2.1 + vW.z * 1.7);
  float grain = vn(vec2(vW.x * .5 + vW.z * .4, vW.y * 6.)); vec3 alb = uC * (.72 + .5 * mix(nz, grain, uWood)) * (.86 + .28 * n2);
  alb = mix(alb, vec3(.1, .26, .06) * (.7 + .6 * n2), uMoss * smoothstep(.25, .8, N.y * .75 + nz * .5));
  float sun = sunAt(vW.xz) * uDy.y;
  vec3 col = alb * (uShC * (.72 + .28 * N.y) + uKeyC * sun * max(dot(N, uKey), 0.));
  col += uRimC * pow(1. - max(dot(N, V), 0.), 3.) * max(dot(N, uRim) * .5 + .5, 0.) * .22 * uRimK * sun;
  col += celLit(alb, vW) * max(dot(N, normalize(vec3(uCg.x, uCg.w, uCg.y) - vW)) * .6 + .4, 0.) * 2.2;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Lyssjaktene: flak av lys fra åpningen i løvtaket ned til skogbunnen, delt i striper som av løvet over (aS = på tvers, langs · aO = toppen · aW = bredde, lengde,
     frø, styrke). Hvert flak vender seg mot kameraet om lysets akse. uSh = (styrke, _, _, _). */
  const SHV = `attribute vec2 aS; attribute vec3 aO; attribute vec4 aW; varying vec2 vQ; varying float vSd, vStr; uniform vec3 uLd;
void main(){ vec3 c = aO + uLd * aS.y * aW.y, side = normalize(cross(uLd, normalize(cameraPosition - c))); vec3 w = c + side * aS.x * aW.x * (1. + aS.y * .5);
  vQ = aS; vSd = aW.z; vStr = aW.w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const SHF = `varying vec2 vQ; varying float vSd, vStr; uniform vec4 uSh;
${CO}
void main(){ float ax = abs(vQ.x) * 2., n = vn(vec2(vQ.x * 7. + vSd * 7., vQ.y * 1.3 - uTime * .012 + vSd)), n2 = vn(vec2(vQ.x * 23. + vSd * 3., vQ.y * .7 + uTime * .02));
  float st = smoothstep(.3, .72, n * .65 + n2 * .35), a = pow(max(1. - ax, 0.), 1.6) * smoothstep(0., .1, vQ.y) * smoothstep(1., .72, vQ.y) * uSh.x * vStr * (.25 + .75 * st);
  gl_FragColor = vec4(vec3(1., .9, .62) * a * .34, a * .05); }`;
  /* Morgentåka: to tynne lag over skogbunnen som brenner av når sola kommer inn. uMs = (styrke, høyde, _, _) */
  const MSV = `attribute vec4 aM; varying vec2 vQ; varying float vD, vSd; uniform float uTime;
void main(){ float sd = aM.w; vec3 c = aM.xyz + vec3(sin(uTime * .04 + sd * 9.) * 16. + uTime * .9, sin(uTime * .07 + sd * 5.) * 1.5, cos(uTime * .03 + sd * 7.) * 10.);
  vec4 mv = viewMatrix * vec4(c, 1.); float sz = 90. + 110. * fract(sd * 7.3); mv.xy += position.xy * sz * vec2(2.1, .62); vQ = position.xy * 2.; vD = -mv.z; vSd = sd; gl_Position = projectionMatrix * mv; }`;
  const MSF = `varying vec2 vQ; varying float vD, vSd; uniform vec4 uMs;
${CO}
void main(){ float n = fbm(vQ * vec2(1.6, 1.) + vec2(uTime * .02 + vSd * 9., vSd * 4.)), n2 = vn(vQ * 4. - uTime * .03 + vSd), m = max(1. - dot(vQ, vQ), 0.);
  float a = smoothstep(.3, .75, n * .85 + n2 * .25) * m * m * uMs.x * smoothstep(18., 80., vD) * (1. - smoothstep(600., 900., vD));
  vec3 c = mix(uFogC * 1.1, vec3(1., .93, .74), uMs.z * (.2 + .5 * smoothstep(-.2, .9, vQ.y))) * (.8 + .3 * n); gl_FragColor = vec4(c * a * .36, a * .36); }`;
  /* Korn: alt smått som flyr, som streker, glimt og blader i stedet for prikker (gjennomgangen 10.12). Instanser: aA = (start, frø) · aB = (fart, fødsel) ·
     aD = (levetid, størrelse, slag: 0 strek langs farten, 1 glimt som et kors, 2 blad som tumler · tyngde). uKw = (vind x, vind z, bremsing, sløyfe). */
  const KNV = `attribute vec4 aA, aB, aD; varying vec2 vQ; varying float vA, vSd, vKd; uniform float uT; uniform vec4 uKw;
void main(){ float life = aD.x, age = uT - aB.w; if (uKw.w > .5) age = mod(age, life); float al = (age < 0. || age > life) ? 0. : 1., k = clamp(age / life, 0., 1.), dr = uKw.z, kd = aD.z;
  float tt = dr > 0. ? (1. - exp(-dr * age)) / dr : age; vec3 vel = aB.xyz * exp(-dr * age) + vec3(uKw.x, -aD.w * age, uKw.y);
  vec3 p = aA.xyz + aB.xyz * tt + vec3(uKw.x * age, -.5 * aD.w * age * age, uKw.y * age);
  if (kd > 1.5) { p.xz += vec2(sin(age * 2.1 + aA.w * 40.), cos(age * 1.7 + aA.w * 23.)) * aD.y * 1.4; p.y = max(p.y, .3 + aD.y * .2); }
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = (viewMatrix * vec4(vel, 0.)).xyz; float sp = length(vv.xy); vec2 dir = sp > .001 ? vv.xy / sp : vec2(0., 1.);
  float sz = aD.y * (kd > .5 && kd < 1.5 ? .5 + .9 * sin(3.1416 * k) * (.6 + .4 * sin(age * 23. + aA.w * 60.)) : 1.), ln = kd < .5 ? sz * (1. + min(sp * .06, 6.)) : sz, wd = sz;
  if (kd > .5) { float a2 = kd > 1.5 ? age * (2. + 3. * fract(aA.w * 7.)) + aA.w * 30. : aA.w * 6.; dir = vec2(cos(a2), sin(a2)); }
  if (kd > 1.5) wd *= .2 + .8 * abs(cos(age * (3. + 4. * fract(aA.w * 3.)) + aA.w * 9.));
  mv.xy += dir * position.y * ln + vec2(-dir.y, dir.x) * position.x * wd; gl_Position = projectionMatrix * mv; if (al < .5) gl_Position = vec4(2., 2., 2., 1.);
  vQ = position.xy * 2.; vA = smoothstep(0., .1, k) * smoothstep(1., .65, k); vSd = aA.w; vKd = kd; }`;
  const KNF = `varying vec2 vQ; varying float vA, vSd, vKd; uniform vec3 uC0, uC1, uC2; uniform float uA;
void main(){ vec2 q = vQ; float a; vec3 c = mix(uC0, uC1, fract(vSd * 5.3));
  if (vKd < .5) { a = pow(max(1. - abs(q.x), 0.), 2.) * pow(max(1. - abs(q.y), 0.), 1.4); gl_FragColor = vec4(c * a * vA * uA, 0.); }
  else if (vKd < 1.5) { float cx = max(1. - abs(q.x) * 8., 0.) * pow(max(1. - abs(q.y), 0.), 2.), cy = max(1. - abs(q.y) * 8., 0.) * pow(max(1. - abs(q.x), 0.), 2.), c0 = max(1. - length(q) * 3.4, 0.);
    a = max(max(cx, cy), c0 * c0); gl_FragColor = vec4(c * a * vA * uA, 0.); }
  else { float wl = .62 * pow(max(1. - q.y * q.y, 0.), .8) * (1. - .25 * q.y); if (abs(q.x) > wl) discard; float rib = smoothstep(.0, .09, abs(q.x)), sd2 = .75 + .25 * (q.x > 0. ? 1. : .7);
    vec3 lc = mix(mix(uC0, uC1, fract(vSd * 5.3)), uC2, step(.72, fract(vSd * 3.7))) * (.7 + .3 * rib) * sd2; a = vA * uA; gl_FragColor = vec4(lc * a, a); } }`;
  /* Vingene som en gjennomsiktig vifte (insektvinger som flimrer raskere enn bildefrekvensen): et flak per vinge, spent ut fra roten. uWp = roten · uWo = langs · uWw = på tvers */
  const WGV = `varying vec2 vQ; uniform vec3 uWp, uWo, uWw;
void main(){ vQ = uv; vec3 w = uWp + uWo * uv.x + uWw * (uv.y - .5) * (.25 + 1.1 * sin(3.1416 * pow(uv.x, .7))); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const WGF = `varying vec2 vQ; uniform vec4 uWa; uniform vec3 uWc;
${CO}
void main(){ float v = abs(vQ.y - .5) * 2., u = vQ.x, st = .55 + .45 * sin(v * 9. + uWa.y * 7.) * sin(u * 5. + uWa.y * 3.), a = (1. - v * v) * smoothstep(0., .08, u) * smoothstep(1., .82, u) * uWa.x * (.5 + .5 * st);
  if (uWa.w > .5) { float vein = smoothstep(.75, 1., abs(sin(v * 7. - u * 5.))) * .6 + smoothstep(.1, 0., v) * .8; a = (1. - pow(v, 3.)) * smoothstep(0., .06, u) * smoothstep(1., .7, u) * uWa.x * (.3 + .7 * vein + .25 * sin(u * 26. - uTime * 7.));
    gl_FragColor = vec4(mix(uWc, vec3(1., 1., .82), vein * .5) * a * .8, a * .1); return; }
  vec3 c = mix(vec3(.82, .95, 1.), vec3(.7, 1., .8), u) * (.8 + .5 * uWa.z); gl_FragColor = vec4(c * a * .55, a * .32); }`;
  /* Båndene i suget: lyset fra alt som grodde, i buer inn i Celebi. Instanser: aR = (x, z, høyden det starter i, når) · aQ = (frø, bredde, sving, _). uCt = målet · uRb = (varighet, halens lengde, styrke, _) */
  const RBV = `attribute vec4 aR, aQ; varying vec2 vQ; varying float vA, vSd; uniform float uTime; uniform vec3 uCt; uniform vec4 uRb;
vec3 bez(vec3 a, vec3 b, vec3 c, float u){ float v = 1. - u; return a * v * v + b * 2. * u * v + c * u * u; }
void main(){ float s = (uTime - aR.w) / (uRb.x * (.8 + .4 * aQ.x)), u = clamp(s - uRb.y * (1. - uv.y), 0., 1.);
  vec3 p0 = vec3(aR.x, aR.z, aR.y), p2 = uCt, hz = vec3(p2.x - p0.x, 0., p2.z - p0.z), sd = normalize(vec3(-hz.z, 0., hz.x) + vec3(.001, 0., 0.));
  vec3 p1 = mix(p0, p2, .4) + vec3(0., 26. + 60. * aQ.x, 0.) + sd * (aQ.z - .5) * 90.;
  vec3 c = bez(p0, p1, p2, u), c2 = bez(p0, p1, p2, min(u + .02, 1.02)), tg = normalize(c2 - c + vec3(0., .0001, 0.)), side = normalize(cross(tg, normalize(cameraPosition - c)));
  vec3 q = c + side * (uv.x - .5) * aQ.y * sin(3.1416 * uv.y) * (.45 + .55 * (1. - u));
  vQ = uv; vSd = aQ.x; vA = (s > 0. && s < 1. + uRb.y ? 1. : 0.) * uRb.z; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); if (vA <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const RBF = `varying vec2 vQ; varying float vA, vSd;
${CO}
void main(){ float x = abs(vQ.x - .5) * 2., core = pow(max(1. - x, 0.), 3.), body = pow(max(1. - x, 0.), 1.2) * (.55 + .45 * sin(vQ.y * 34. - uTime * 26. + vSd * 20.));
  float a = (core + body * .5) * vA * smoothstep(0., .3, vQ.y); vec3 c = mix(vec3(${LEAFS}), vec3(1., 1., .8), core); gl_FragColor = vec4(c * a * .9, a * .1); }`;

  /* ---------- Byggeklosser ---------- */
  const jit = (g, amt, seed, sq) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = Math.round(x * 191.7) * 3 + Math.round(y * 157.3) * 7 + Math.round(z * 173.9) * 13, k = 1 + (rnd(h, seed) - 0.5) * 2 * amt; P.setXYZ(i, x * k, y * k * (sq || 1), z * k); } return g; };
  /* Slår sammen deler til én flate med aC, aK og aJ. Løvklumper (cc = kronens midte) får normaler som peker ut fra klumpen og fra krona, så krona skygges som én masse. */
  const mergeG = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.g; n += g.attributes.position.count; return [g, p]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3), Kk = new Float32Array(n), J = new Float32Array(n), U = new Float32Array(n * 2); let o = 0;
    for (const [g, p] of gs) { const c = g.attributes.position.count, pa = g.attributes.position.array, na = g.attributes.normal ? g.attributes.normal.array : null, ua = g.attributes.uv ? g.attributes.uv.array : null; P.set(pa, o * 3); if (ua) U.set(ua, o * 2);
      for (let i = 0; i < c; i++) { const x = pa[i * 3], y = pa[i * 3 + 1], z = pa[i * 3 + 2];
        if (p.cc) { let ax = x - p.c[0], ay = y - p.c[1], az = z - p.c[2], l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; let bx = x - p.cc[0], by = y - p.cc[1], bz = z - p.cc[2]; l = Math.hypot(bx, by, bz) || 1;
          const nx = ax * 0.45 + bx / l * 0.55, ny = ay * 0.45 + by / l * 0.55, nz = az * 0.45 + bz / l * 0.55; l = Math.hypot(nx, ny, nz) || 1; N[(o + i) * 3] = nx / l; N[(o + i) * 3 + 1] = ny / l; N[(o + i) * 3 + 2] = nz / l; }
        else if (na) { N[(o + i) * 3] = na[i * 3]; N[(o + i) * 3 + 1] = na[i * 3 + 1]; N[(o + i) * 3 + 2] = na[i * 3 + 2]; }
        const cq = p.c || [x, y, z]; Cc[(o + i) * 3] = cq[0]; Cc[(o + i) * 3 + 1] = cq[1]; Cc[(o + i) * 3 + 2] = cq[2]; }
      Kk.fill(p.k || 0, o, o + c); J.fill(p.j || 0, o, o + c); o += c; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2));
    out.setAttribute('aC', new T.BufferAttribute(Cc, 3)); out.setAttribute('aK', new T.BufferAttribute(Kk, 1)); out.setAttribute('aJ', new T.BufferAttribute(J, 1)); return out; };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) { const a = new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1]); if (attrs[k][2]) a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = n; return g; };
  /* Et tre i enhetshøyde: stamme med rotutløp og en svai, greiner, og en krone av løvklumper. o = { th: stammens høyde, r0, r1, flare, br: greiner, bl: klumpene [x, y, z, r], cy } */
  const BL_LEAF = [[0, 0.84, 0, 0.25], [0.19, 0.7, 0.04, 0.19], [-0.17, 0.72, 0.09, 0.18], [0.04, 0.68, -0.19, 0.18], [-0.07, 0.66, 0.18, 0.17], [0.12, 0.97, -0.05, 0.15], [-0.11, 0.94, 0.06, 0.14]];
  const BL_BUSH = [[0, 0.5, 0, 0.46], [0.4, 0.36, 0.06, 0.33], [-0.36, 0.38, 0.12, 0.32], [0.06, 0.34, -0.4, 0.3], [-0.12, 0.32, 0.36, 0.3]];
  const BL_GIANT = [[0, 0.88, 0, 0.2], [0.24, 0.8, 0.05, 0.17], [-0.22, 0.82, 0.1, 0.17], [0.06, 0.78, -0.25, 0.17], [-0.08, 0.76, 0.24, 0.16], [0.17, 0.95, -0.12, 0.14], [-0.15, 0.97, 0.08, 0.14], [0.3, 0.7, -0.18, 0.13], [-0.3, 0.72, -0.14, 0.13], [0.02, 1.02, 0.02, 0.13]];
  const treeG = (T, sd, o) => { o = o || {}; const parts = [], th = o.th == null ? 0.64 : o.th, r0 = o.r0 || 0.058, r1 = o.r1 || 0.02, bx = y => 0.035 * sin(y / th * 3.1 + sd) * y / th, bz = y => 0.03 * sin(y / th * 2.3 + sd * 2.1) * y / th;
    if (th > 0) { const tr = new T.CylinderGeometry(r1, r0, th, 9, 8, true).translate(0, th / 2, 0), P = tr.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = y / th, az = Math.round(Math.atan2(P.getZ(i), P.getX(i)) * 9 / TAU), fl = 1 + (o.flare == null ? 1.3 : o.flare) * Math.exp(-u / 0.075) * (0.7 + 0.6 * rnd(az, sd)); P.setXYZ(i, P.getX(i) * fl + bx(y), y, P.getZ(i) * fl + bz(y)); }
      tr.computeVertexNormals(); parts.push({ g: tr, k: 0 });
      for (let b = 0; b < (o.br == null ? 3 : o.br); b++) { const a = sd * 3 + b * 2.2, L = 0.2 + 0.08 * rnd(b, sd), y0 = th * (0.6 + 0.12 * b), g = new T.CylinderGeometry(r1 * 0.4, r1 * 0.9, L, 5, 2, true).translate(0, L / 2, 0); g.rotateZ(-(0.8 + 0.35 * rnd(b, sd + 1))); g.rotateY(a); g.translate(bx(y0), y0, bz(y0)); parts.push({ g, k: 0 }); } }
    const BL = o.bl || BL_LEAF, cc = [bx(th), o.cy || 0.8, bz(th)];
    BL.forEach((q, i) => { const g = jit(new T.IcosahedronGeometry(q[3], 1), 0.14, sd * 7 + i * 3, 0.86); g.translate(q[0] + cc[0], q[1], q[2] + cc[2]); parts.push({ g, k: 1, c: [q[0] + cc[0], q[1], q[2] + cc[2]], cc, j: i / max(1, BL.length - 1) }); });
    return mergeG(T, parts); };

  /* ---------- Det som står der fra før ---------- */
  /* Kjempene: en ring av gamle trær rundt lysningen, åpent mot kameraene i kampen og spillet. [x, z, høyde, frø] */
  const GIANTS = (() => { const L = [[-118, 150, 330, 0.31], [132, 172, 360, 0.77]]; for (let i = 0; L.length < 46 && i < 500; i++) { const a = rnd(i, 11) * TAU, r = 176 + 430 * Math.pow(rnd(i, 12), 1.3), x = cos(a) * r, z = sin(a) * r;
      if (z > 50 && abs(x) < 104 + (z - 50) * 0.42) continue; if (Math.hypot(x - SHR[0], z - SHR[2]) < 50) continue; if (L.some(q => Math.hypot(q[0] - x, q[1] - z) < 60)) continue;
      L.push([x, z, 290 + 170 * rnd(i, 13), rnd(i, 14)]); } return L; })();
  /* Lysets fotavtrykk i lysningen: der sjaktene lander. Det første er helligdommens. [x, z, bredde, styrke] */
  const SHAFT = [[0, -122, 44, 1], [-52, -36, 36, 0.7], [58, -70, 30, 0.6], [-84, 36, 32, 0.55], [34, 44, 38, 0.6], [100, 8, 26, 0.5], [-20, -84, 22, 0.5]];
  /* Vekstkartet: et lerret der hvert trykk maler en myk flekk som vokser. Bakken og alt som dekker den, leser det. */
  const mkGrow = T => { const cv = document.createElement('canvas'); cv.width = cv.height = GN; const x = cv.getContext('2d'), bake = document.createElement('canvas'); bake.width = bake.height = GN; const bx = bake.getContext('2d');
    bx.fillStyle = '#000'; bx.fillRect(0, 0, GN, GN); x.fillStyle = '#000'; x.fillRect(0, 0, GN, GN);
    const tex = new T.CanvasTexture(cv); tex.flipY = false; tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; tex.colorSpace = T.NoColorSpace;
    return { cv, x, bake, bx, tex, n: 0, t: -1, key: '' }; };
  const GROWT = 1.5, w2g = v => (v + GH) / (2 * GH) * GN;
  const blob = (x, e, k) => { const cx = w2g(e.x), cy = w2g(e.z), r = max(0.6, e.r / (2 * GH) * GN * (0.25 + 0.75 * k)), g = x.createRadialGradient(cx, cy, 0, cx, cy, r), a = min(1, k * 1.6), c = `255,${e.lush},0`;
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.55, `rgba(${c},${a * 0.9})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
  /* Kartet på tiden t: alt som er ferdig grodd, ligger bakt i ett lerret, og det som vokser nå, males oppå. Spoles filmen bakover, bakes det på nytt. */
  const growSync = (GM, EV, t) => { let nb = 0; while (nb < EV.length && EV[nb].t <= t - GROWT) nb++;
    if (nb < GM.n || GM.ev !== EV) { GM.bx.globalCompositeOperation = 'source-over'; GM.bx.fillStyle = '#000'; GM.bx.fillRect(0, 0, GN, GN); GM.n = 0; GM.ev = EV; GM.key = ''; }
    for (; GM.n < nb; GM.n++) blob(GM.bx, EV[GM.n], 1);
    let act = 0; for (let i = nb; i < EV.length && EV[i].t <= t; i++) act++;
    const key = nb + '|' + (act ? t.toFixed(3) : 0); if (key === GM.key) return; GM.key = key;
    GM.x.globalCompositeOperation = 'source-over'; GM.x.drawImage(GM.bake, 0, 0); for (let i = nb; i < EV.length && EV[i].t <= t; i++) blob(GM.x, EV[i], sm5((t - EV[i].t) / GROWT)); GM.tex.needsUpdate = true; };

  /* ---------- Hendelsene: alt som gror, er en liste [{ t, x, z, r, lush, src, tree }]. Filmen legger sine egne (glimtet, det første treet), spilleren resten.
     Bildet er en ren funksjon av tiden og lista, så filmen kan spoles. ---------- */
  /* Glimtet: tegnet på arten før arten selv. En stripe av lys som vandrer over skogbunnen, rundt helligdommen og opp i lysstrålen. gAt(t) → plassen */
  const GT0 = Q.L2 - 1.4, GT1 = Q.L4 + 2.4;
  const GPATH = [[GT0, [-190, 9, 150]], [Q.L2 + 1.1, [-66, 4.5, 52]], [Q.L2 + 2.2, [-30, 7, 10]], [Q.L2 + 3.4, [36, 5, -22]], [Q.L3 - 0.2, [52, 9, -84]], [Q.L3 + 0.8, [30, 12, -128]],
    [Q.L3 + 1.8, [0, 10, -176]], [Q.L3 + 2.8, [-27, 15, -150]], [Q.L3 + 3.8, [0, 19, -125]], [Q.L3 + 4.8, [25, 24, -150]], [Q.L3 + 5.8, [0, 30, -172]], [Q.L4, [-18, 36, -146]], [Q.L4 + 1.2, [-4, 50, -124]], [GT1, RIP]];
  const gAt = t => { const k = GPATH; if (t <= k[0][0]) return k[0][1]; if (t >= k[k.length - 1][0]) return k[k.length - 1][1]; let i = 1; while (t >= k[i][0]) i++;
    const p0 = k[max(0, i - 2)][1], p1 = k[i - 1][1], p2 = k[i][1], p3 = k[min(k.length - 1, i + 1)][1], u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), u2 = u * u, u3 = u2 * u;
    return [0, 1, 2].map(c => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u3)); };
  const FILM_EV = (() => { const L = []; for (let t = GT0 + 0.5, i = 0; t < Q.L3 + 1.2; t += 0.16, i++) { const p = gAt(t); if (p[1] > 14 || Math.hypot(p[0], p[2]) > RG + 20) continue; L.push({ t: t + 0.12, x: p[0] + 5 * (rnd(i, 3) - 0.5), z: p[2] + 5 * (rnd(i, 4) - 0.5), r: 9 + 5 * rnd(i, 5), lush: 120, src: 0, kind: -1 }); }
    return L; })();
  const DEMO_P = [12, 24];   /* det første treet */
  FILM_EV.push({ t: Q.DEMO, x: DEMO_P[0], z: DEMO_P[1], r: 17, lush: 200, src: 0, kind: 0, h: 40, sd: 0.37 });

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const GM = S.GM = mkGrow(T);
    const LU = S.LU = { uSpot: K.uv(V4(0, -20, 150, 1)), uDy: K.uv(V4(1, 1, 0, 0)), uDr: K.uv(V4(1e4, 0, 0, 0)), uCg: K.uv(V4(0, 0, 0, 60)), uCel: K.uv(V3(...TOP)), tGrow: K.uv(GM.tex), uGm: K.uv(V4(1 / (2 * GH), 0, 0, 0)), uWd: K.uv(V4(0.9, 0.3, 0.02, 0)), uTo: K.uv(0) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen og bakken */
    S.SK = { uSun: K.uv(V3(...SUN)) }; S.sky = addM(new T.SphereGeometry(700, 40, 24), sh(VSD, SKYF, S.SK, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.GU = { uSh: K.uv(V4(0, 0, 8, 0)), uRing: K.uv(Array.from({ length: 8 }, () => V4(0, 0, -99, 0))) };
    S.gnd = addM(new T.PlaneGeometry(9000, 9000).rotateX(-PI / 2), sh(VSD, GRF, S.GU));
    /* kjempene */
    const treeM = () => sh(TRV, TRF, {}, { side: T.FrontSide });
    { const g0 = treeG(T, 0.4, { th: 0.72, r0: 0.05, r1: 0.022, flare: 2.4, br: 4, bl: BL_GIANT, cy: 0.86 }), n = GIANTS.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4);
      GIANTS.forEach((q, i) => { A.set(q, i * 4); B.set([-100, 2, -100, 0], i * 4); }); S.giants = addM(inst(T, g0, n, { aP: [A, 4], aT: [B, 4] }), treeM()); }
    /* trærne og buskene som gror: plassene fylles etter hvert */
    const pool = (g0, n) => { const A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) B.set([1e9, 0, -100, 0], i * 4); const m = addM(inst(T, g0, n, { aP: [A, 4, 1], aT: [B, 4, 1] }), treeM()); m.A = A; m.B = B; m.cap = n; m.used = -1; return m; };
    S.trees = pool(treeG(T, 1.7, {}), 230); S.bushes = pool(treeG(T, 2.9, { th: 0.12, r0: 0.05, r1: 0.03, flare: 0.4, br: 0, bl: BL_BUSH, cy: 0.36 }), 300);
    /* det som dekker bakken */
    { const cvM = () => sh(CVV, CVF, {}, { side: T.DoubleSide });
      const blade = (k, wd, lean) => { const g = new T.PlaneGeometry(wd, 1, 1, 3); g.translate(0, 0.5, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (1 - y * 0.85)); P.setZ(i, y * y * lean); } g.computeVertexNormals(); return g; };
      const scat = (n, sd, r1, f) => { const A = new Float32Array(n * 4); let c = 0; for (let i = 0; c < n && i < n * 6; i++) { const a = rnd(i, sd) * TAU, r = r1 * Math.sqrt(rnd(i, sd + 1)), x = cos(a) * r, z = sin(a) * r; if (abs(x) > GH - 3 || abs(z) > GH - 3) continue; A.set([x, z, f(i), rnd(i, sd + 3)], c * 4); c++; } return [A, c]; };
      { const parts = []; for (let k = 0; k < 6; k++) { const g = blade(k, 0.16, 0.3 + 0.4 * rnd(k, 3)); g.rotateY(k * 1.07 + 0.4); g.translate(0.2 * cos(k * 1.07), 0, 0.2 * sin(k * 1.07)); parts.push({ g, k: 0 }); }
        const [A, c] = scat(5200, 21, RG + 12, i => 3.2 + 4.6 * rnd(i, 23) * rnd(i, 24)); S.grass = addM(inst(T, mergeG(T, parts), c, { aP: [A, 4] }), cvM()); }
      { const parts = []; for (let k = 0; k < 7; k++) { const g = new T.PlaneGeometry(0.34, 1, 2, 5); g.translate(0, 0.5, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i); P.setX(i, x * (1.15 - y) * (0.6 + 0.4 * sin(y * 28)) ); P.setZ(i, y * 0.2 + y * y * 0.75); P.setY(i, y * (1 - 0.42 * y)); }
          g.computeVertexNormals(); g.rotateY(k * TAU / 7 + 0.3); parts.push({ g, k: 3 }); }
        const [A, c] = scat(760, 31, RG + 10, i => 5 + 6 * rnd(i, 33)); S.ferns = addM(inst(T, mergeG(T, parts), c, { aP: [A, 4] }), cvM()); }
      { const parts = [{ g: new T.CylinderGeometry(0.02, 0.03, 0.7, 4, 1).translate(0, 0.35, 0), k: 0 }];
        for (let k = 0; k < 5; k++) { const g = new T.PlaneGeometry(0.26, 0.42, 1, 2); g.translate(0, 0.21, 0); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.42; P.setX(i, P.getX(i) * (0.35 + 1.3 * y * (1.25 - y))); }
          g.computeVertexNormals(); g.rotateX(1.05); g.rotateY(k * TAU / 5); g.translate(0, 0.7, 0); parts.push({ g, k: 1 }); }
        parts.push({ g: new T.SphereGeometry(0.085, 6, 4).translate(0, 0.74, 0), k: 2 });
        const [A, c] = scat(1700, 41, RG + 8, i => 3.4 + 3.2 * rnd(i, 43)); S.flowers = addM(inst(T, mergeG(T, parts), c, { aP: [A, 4] }), cvM()); } }
    /* helligdommen: en liten trehelligdom på to steintrinn, vendt mot lysningen */
    { const ob = (c, moss, wood) => sh(VSD, OBF, { uC: K.uv(K.u3(c)), uMoss: K.uv(moss), uWood: K.uv(wood || 0) }, { side: T.DoubleSide }), G = new T.Group(); G.position.set(SHR[0], 0, SHR[2]); S.scene.add(G);
      const bx = (w, h, d, x, y, z, m) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d, 2, 2, 2), m); q.position.set(x, y, z); q.frustumCulled = false; G.add(q); return q; };
      const stone = ob('#7c8078', 0.9), wood = ob('#5a3a24', 0.25, 1), dark = ob('#2c1c12', 0, 1), roofM = ob('#3c2a1e', 1, 1), gold = ob('#b08a3a', 0, 0);
      bx(30, 4, 24, 0, 2, 0, stone); bx(22, 3.4, 17, 0, 5.7, 0, stone); bx(13.5, 13, 9.5, 0, 13.9, -0.5, wood); bx(9.4, 9.6, 0.7, 0, 13.2, 4.4, dark); bx(0.7, 9.6, 0.9, 0, 13.2, 4.6, wood); bx(10.6, 0.8, 0.9, 0, 18.3, 4.6, wood); bx(1.2, 1.2, 0.5, -1.6, 13.4, 4.9, gold); bx(1.2, 1.2, 0.5, 1.6, 13.4, 4.9, gold);
      { const g = new T.CylinderGeometry(11.5, 11.5, 19, 3, 1).rotateZ(PI / 2).rotateX(-PI / 2); g.scale(1, 0.52, 1); const q = new T.Mesh(g, roofM); q.position.set(0, 20.4 + 11.5 * 0.26, -0.5); q.frustumCulled = false; G.add(q); }
      bx(1.1, 15, 1.1, -8.4, 12.9, 5.4, wood); bx(1.1, 15, 1.1, 8.4, 12.9, 5.4, wood);
      S.shrine = G; S.rockM = ob('#6c7068', 1);
      const RK = [[-34, -138, 7, 1], [30, -166, 9, 2], [-150, -40, 12, 3], [146, -64, 10, 4], [-128, 84, 9, 5], [150, 60, 13, 6], [84, -150, 8, 7], [-90, -142, 11, 8], [-166, 20, 7, 9], [162, -6, 6, 10], [-22, -182, 12, 11], [118, 122, 9, 12], [-140, 128, 8, 13]];
      for (const q of RK) { const m = K.boulder(q[2], 30 + q[3], { d: 2, j: 0.2, sy: 0.62, flat: 1, mat: S.rockM }); m.position.set(q[0], q[2] * 0.12, q[1]); m.frustumCulled = false; S.scene.add(m); } }
    /* lyssjaktene */
    { const n = SHAFT.length, L = 470, P = new Float32Array(n * 18), Sx = new Float32Array(n * 12), O = new Float32Array(n * 18), W = new Float32Array(n * 24), QD = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 0], [0.5, 1], [-0.5, 1]];
      SHAFT.forEach((q, i) => { const top = [q[0] + SUN[0] * L, SUN[1] * L, q[1] + SUN[2] * L]; QD.forEach((c, j) => { const o = i * 6 + j; Sx.set(c, o * 2); O.set(top, o * 3); W.set([q[2], L, rnd(i, 61), q[3]], o * 4); }); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aS', new T.BufferAttribute(Sx, 2)); g.setAttribute('aO', new T.BufferAttribute(O, 3)); g.setAttribute('aW', new T.BufferAttribute(W, 4));
      S.SH = { uSh: K.uv(V4(1, 0, 0, 0)), uLd: K.uv(V3(...LDN)) }; S.shafts = addM(g, sh(SHV, SHF, S.SH, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.shafts.renderOrder = 5; }
    /* morgentåka */
    { const n = 16, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = rnd(i, 301) * TAU, r = 30 + 250 * Math.sqrt(rnd(i, 302)); A.set([cos(a) * r, 9 + 22 * rnd(i, 303), sin(a) * r - 30, rnd(i, 304)], i * 4); }
      const U2 = { uMs: K.uv(V4(1, 0, 0, 0)) }, m = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aM: [A, 4] }), sh(MSV, MSF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = 4; m.U2 = U2; S.MS = [m]; }
    /* korn */
    const korn = (n, o) => { const g0 = new T.PlaneGeometry(1, 1), A = new Float32Array(n * 4), B = new Float32Array(n * 4), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { B[i * 4 + 3] = 1e9; D[i * 4] = 1; }
      const U2 = { uT: K.uv(0), uKw: K.uv(V4(o.wx || 0, o.wz || 0, o.drag || 0, o.loop ? 1 : 0)), uC0: K.uv(K.u3(o.c[0])), uC1: K.uv(K.u3(o.c[1])), uC2: K.uv(K.u3(o.c[2] || o.c[1])), uA: K.uv(o.a == null ? 1 : o.a) };
      const m = addM(inst(T, g0, n, { aA: [A, 4, 1], aB: [B, 4, 1], aD: [D, 4, 1] }), sh(KNV, KNF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = o.ro || 7; m.U2 = U2; m.n = n;
      m.put = (i, q) => { A.set([q.p[0], q.p[1], q.p[2], q.s == null ? rnd(i, 77) : q.s], i * 4); B.set([q.v[0], q.v[1], q.v[2], q.b || 0], i * 4); D.set([q.l || 1, q.z || 1, q.k || 0, q.g || 0], i * 4); };
      m.commit = () => { for (const k of ['aA', 'aB', 'aD']) m.geometry.attributes[k].needsUpdate = true; }; m.clear = () => { for (let i = 0; i < n; i++) B[i * 4 + 3] = 1e9; m.commit(); }; return m; };
    S.korn = korn;
    /* løvet som faller i lysningen (sløyfe): tiden det følger, kan stanse og spoles (TL) */
    S.leaves = korn(170, { loop: 1, c: ['#7aa02c', '#c8a030', '#b0602a'], wx: 2.2, wz: 0.8, ro: 6 });
    for (let i = 0; i < 170; i++) { const a = rnd(i, 201) * TAU, r = 30 + 250 * Math.sqrt(rnd(i, 202)), l = 9 + 7 * rnd(i, 204); S.leaves.put(i, { p: [cos(a) * r - 12, 60 + 190 * rnd(i, 203), sin(a) * r], v: [0, -(11 + 9 * rnd(i, 205)), 0], b: -l * rnd(i, 206), l, z: 2.2 + 1.8 * rnd(i, 207), k: 2, g: 0 }); }
    S.leaves.commit();
    /* støvet i lyset (sløyfe): korte streker som driver i sjaktene */
    S.motes = korn(240, { loop: 1, c: ['#fff2c0', '#ffe090'], a: 0.6, ro: 6 });
    for (let i = 0; i < 240; i++) { const q = SHAFT[i % SHAFT.length], h = 6 + 150 * rnd(i, 211), l = 5 + 5 * rnd(i, 214); S.motes.put(i, { p: [q[0] + SUN[0] * h + q[2] * 0.6 * (rnd(i, 212) - 0.5), h * SUN[1], q[1] + SUN[2] * h + q[2] * 0.6 * (rnd(i, 213) - 0.5)], v: [1.6 * (rnd(i, 215) - 0.5), 0.5 + 1.4 * rnd(i, 216), 1.6 * (rnd(i, 217) - 0.5)], b: -l * rnd(i, 218), l, z: 0.5 + 0.9 * rnd(i, 219) * rnd(i, 220), k: i % 5 === 0 ? 1 : 0 }); }
    S.motes.commit();
    /* glimtets hale: glimt og små blader langs veien det har gått */
    S.trail = korn(300, { c: ['#eaffb0', '#9af070', '#5ad060'], drag: 1.2, ro: 8 });
    for (let i = 0; i < 300; i++) { const b = GT0 + (GT1 - GT0) * (i + rnd(i, 231)) / 300, p = gAt(b), p2 = gAt(b + 0.05), v = mul(sub(p2, p), 20 * 0.12); S.trail.put(i, { p: [p[0] + 2 * (rnd(i, 232) - 0.5), p[1] + 2 * (rnd(i, 233) - 0.5), p[2] + 2 * (rnd(i, 234) - 0.5)], v: [v[0] + 5 * (rnd(i, 235) - 0.5), v[1] + 2 + 5 * rnd(i, 236), v[2] + 5 * (rnd(i, 237) - 0.5)], b, l: 0.7 + 0.9 * rnd(i, 238), z: i % 3 === 0 ? 2.6 + 2 * rnd(i, 239) : 0.9 + 1.1 * rnd(i, 239), k: i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 2, g: i % 3 === 2 ? 9 : -3 }); }
    S.trail.commit();
    /* ankomsten: blader og glimt som slynges ut av krusningen */
    S.burst = korn(200, { c: ['#eaffb0', '#8ae060', '#c8e040'], drag: 1.5, ro: 8 });
    for (let i = 0; i < 200; i++) { const a = rnd(i, 241) * TAU, e = (rnd(i, 242) - 0.35) * 2.2, sp = 60 + 170 * rnd(i, 243), d = [cos(a) * cos(e), sin(e), sin(a) * cos(e) * 0.7 + 0.5]; S.burst.put(i, { p: [RIP[0] + d[0] * 3, RIP[1] + d[1] * 3, RIP[2] + d[2] * 3], v: [d[0] * sp, d[1] * sp + 14, d[2] * sp], b: Q.BASS + 0.05 * rnd(i, 244), l: 1.0 + 1.6 * rnd(i, 245), z: i % 2 ? 2.4 + 2.4 * rnd(i, 246) : 1.6 + 2.6 * rnd(i, 246), k: i % 2 ? 2 : i % 4 === 0 ? 1 : 0, g: i % 2 ? 26 : 6 }); }
    S.burst.commit();
    /* det som spretter når noe gror: en bøtte glimt og blader som brukes om igjen */
    S.pop = korn(720, { c: ['#f4ffc0', '#a4f070', '#ffe070'], drag: 2.2, ro: 8 }); S.pop.i = 0; S.pop.commit();
    /* vingene */
    const wing = (ro) => [0, 1].map(i => { const U2 = { uWp: K.uv(V3(0, 0, 0)), uWo: K.uv(V3(1, 0, 0)), uWw: K.uv(V3(0, 1, 0)), uWa: K.uv(V4(1, i, 0, 0)), uWc: K.uv(V3(...LEAF)) }, m = addM(new T.PlaneGeometry(1, 1, 10, 4), sh(WGV, WGF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = ro; m.U2 = U2; return m; });
    S.WG = wing(9); S.LW = wing(8); S.LW.forEach(m => { m.visible = false; });
    /* båndene */
    { const n = 130, A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) A[i * 4 + 3] = 1e9;
      S.RB = { uCt: K.uv(V3(...TOP)), uRb: K.uv(V4(1.5, 0.42, 1, 0)) }; const m = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 18), n, { aR: [A, 4, 1], aQ: [B, 4, 1] }), sh(RBV, RBF, S.RB, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = 8; m.A = A; m.B = B; m.cap = n; m.key = -1; m.visible = false; S.rib = m; }
  };

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram). ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }, E = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3();
    const G = { R, B: R.B, AX,
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg && R.B[n]) R.rot(n, AX[ax], deg * RAD); return G; },
      /* roten: kroppens midtpunkt (CHY i modellens mål) settes i p, med kursen yaw (0 = mot +z), stupet pitch (+ = nesen ned) og rullen roll, i grader */
      place(p, yaw, pitch, roll, sc) { const s = SC * (sc == null ? 1 : sc); E.set((pitch || 0) * RAD, (yaw || 0) * RAD, (roll || 0) * RAD, 'YXZ'); f.root.rotation.copy(E); f.root.scale.setScalar(s); v.set(0, CHY * s, 0).applyEuler(E); f.root.position.set(p[0] - v.x, p[1] - v.y, p[2] - v.z); G.p = p; return G; } };
    return G; };
  const ANT = ['Feeler1', 'Feeler2', 'Feeler3', 'Feeler4', 'Feeler5', 'Feeler6', 'Feeler7'];

  /* ---------- Spillet: alt spilleren får til å gro. Trykk og dra leses fra G3D.ptr (bui.js), gjøres om til et punkt på bakken, og blir en hendelse i ALL.
     Dekningen (hvor mye av lysningen som er grønn) og antallet gir målet «FOREST», som er kraften Celebi tar. Uten spiller (verktøyene, videoen) spiller et fast
     spøkelse. Alt nullstilles når filmen starter på nytt. ---------- */
  const ALL = FILM_EV.slice(), NF = FILM_EV.length, GRN = 30;
  const PLAY = { n: 0, grid: new Uint8Array(GRN * GRN), cells: 0, tot: 0, tLast: -1, pn: -1, px: 0, py: 0, tTap: -9, gi: 0, pow: 0, done: 0, first: -1, trees: [], rings: [], spins: [], key: 0, lvl: 0 };
  for (let j = 0; j < GRN; j++) for (let i = 0; i < GRN; i++) { const x = (i + 0.5) / GRN * 2 * RG - RG, z = (j + 0.5) / GRN * 2 * RG - RG; if (Math.hypot(x, z) < RG - 2) PLAY.tot++; }
  const playReset = () => { ALL.length = NF; PLAY.n = 0; PLAY.grid.fill(0); PLAY.cells = 0; PLAY.gi = 0; PLAY.pow = 0; PLAY.done = 0; PLAY.first = -1; PLAY.lvl = 0; PLAY.spins = []; PLAY.rings = []; PLAY.tTap = -9; PLAY.key++;
    const d = FILM_EV[NF - 1]; d.h = 40; d.bt = null; d.ba = 0; PLAY.trees = [{ x: d.x, z: d.z, h: d.h, e: d, nb: 9 }]; };
  const tierAt = t => t < Q.T2 ? 0 : t < Q.T3 ? 1 : 2, STAGEZ = 56, HA0 = [24, 27, 90];   /* bak denne linja (mot kameraet) gror bare gress og blomster: engen der kampen står */
  const powNow = () => min(1, 0.82 * min(1, PLAY.cells / (PLAY.tot * 0.93)) + 0.18 * min(1, PLAY.n / 240));
  const addEv = (t, x, z) => { const r0 = Math.hypot(x, z); if (r0 > RG - 5) { x *= (RG - 5) / r0; z *= (RG - 5) / r0; }
    const n = PLAY.n++, tier = tierAt(t), u = rnd(n, 93), r = [12.5, 15.5, 19][tier] * (0.85 + 0.3 * rnd(n, 92));
    const want = tier === 0 ? (u < 0.3 ? 0 : 3) : tier === 1 ? (u < 0.56 ? 0 : u < 0.74 ? 1 : 3) : (u < 0.5 ? 0 : u < 0.72 ? 1 : u < 0.85 ? 4 : 3); let kind = z > STAGEZ ? -1 : 3, h = 7 + 6 * rnd(n, 94);
    const aisle = abs(x - (HA0[0] + (HA0[2] - z) * 0.444)) < 24;
    if (want !== 3 && z <= STAGEZ && !aisle) { let ht = want === 4 ? 78 + 30 * rnd(n, 94) : want === 1 ? 28 + 24 * rnd(n, 94) : tier === 0 ? 15 + 12 * rnd(n, 94) : tier === 1 ? 32 + 34 * rnd(n, 94) : 44 + 46 * rnd(n, 94);
      if (z > STAGEZ - 26) ht = min(ht, 30);
      let near = null, nd = 1e9; for (const q of PLAY.trees) { const d = Math.hypot(q.x - x, q.z - z); if (d < nd) { nd = d; near = q; } }
      if (nd < 11 + 0.13 * ht) { if (near && near.nb < 3) { near.nb++; const e0 = near.e; e0.h = e0.h * (1 + (e0.ba || 0)); e0.bt = t; e0.ba = 0.17; } }   /* for tett: treet ved siden av blir større i stedet, og her kommer en busk */
      else { kind = want === 1 ? 1 : 0; h = ht; } }
    const e = { t, x, z, r, lush: [110, 180, 255][tier], src: 1, kind, h, sd: rnd(n, 95) };
    if (kind === 0 || kind === 1) PLAY.trees.push({ x, z, h, e, nb: 0 });
    ALL.push(e); if (PLAY.first < 0) PLAY.first = t;
    const rr = r * 0.8, ci = v => max(0, min(GRN - 1, floor((v + RG) / (2 * RG) * GRN)));
    for (let j = ci(z - rr); j <= ci(z + rr); j++) for (let i = ci(x - rr); i <= ci(x + rr); i++) { const cx = (i + 0.5) / GRN * 2 * RG - RG, cz = (j + 0.5) / GRN * 2 * RG - RG; if (!PLAY.grid[j * GRN + i] && Math.hypot(cx - x, cz - z) < rr && Math.hypot(cx, cz) < RG - 2) { PLAY.grid[j * GRN + i] = 1; PLAY.cells++; } }
    PLAY.pow = powNow(); const lv = floor(PLAY.pow * 10 + 1e-6); if (lv > PLAY.lvl) { PLAY.lvl = lv; PLAY.spins.push(t + 0.25); }   /* hver tiende prosent: Celebi snurrer */
    PLAY.rings.push([x, z, t]); if (PLAY.rings.length > 8) PLAY.rings.shift(); PLAY.tTap = t; return e; };
  /* spøkelset: en spiller som maler seg rundt i lysningen, fortere for hvert trinn i låta */
  const GHOST = (() => { const L = []; let t = Q.G0 + 1.5, k = 0; while (t < Q.G1 - 0.25) { const tier = tierAt(t), tau = t - Q.G0, cx = 98 * sin(0.21 * tau + 0.6) * cos(0.063 * tau), cz = 12 + 96 * sin(0.157 * tau + 2.0) * cos(0.049 * tau + 1);
      L.push([t, cx + 26 * (rnd(k, 71) - 0.5), cz + 26 * (rnd(k, 72) - 0.5)]); t += [0.62, 0.5, 0.4][tier] * (0.7 + 0.6 * rnd(k, 73)) + (rnd(k, 74) < 0.06 ? 0.9 : 0); k++; } return L; })();
  const GSPIN = (() => { playReset(); for (const g of GHOST) addEv(g[0], g[1], g[2]); const L = PLAY.spins.slice(); playReset(); PLAY.key = 0; return L; })();
  const ghostOn = () => !G3D.ptr || !!dbg().CEGHOST || /spok/.test(alt());
  const NOTES_A = [587.33, 659.25, 739.99, 880, 987.77, 1174.66], NOTES_B = [622.25, 698.46, 783.99, 932.33, 1046.5, 1244.51];   /* låta står i D/A-dur til rundt 150 s, så i Ess-dur */
  /* Trykkene: pakkens lyder (Epidemic Sound 14.12: blader og gress som rives løs, og en myk pop for hvert tredje trykk), litt sterkere når låta er sterkere. Uten dem
     (ingen pakke, eller lyden er ikke hentet ennå): et mykt, lavt «tupp» i låtas toneart. Ingen lyse pling (koordinatoren 14.12). */
  const tapSnd = (t, n) => { const k = [1, 1.3, 1.6][tierAt(t)], pop = n % 3 === 0;
    if (typeof c3p === 'function' && c3p(pop ? 'Celebi Sprout 4' : 'Celebi Sprout ' + (1 + (n * 7 + floor(n / 3)) % 3), (pop ? 0.14 : 0.42) * k, { rate: 0.92 + 0.16 * rnd(n, 97) })) return;
    if (typeof tone !== 'function') return; const N = t < s2t(150) ? NOTES_A : NOTES_B, f = N[(n * 2 + floor(n / 3)) % N.length] / 2; tone(f, 0, 0.075, 0.04, 'sine', f * 0.7); };
  const emitPop = (S, e, t) => { const P = S.pop; for (let k = 0; k < 10; k++) { const i = P.i++ % P.n, a = rnd(i + PLAY.key * 7, 5 + k) * TAU, sp = 12 + 30 * rnd(i, 6 + k), kd = k < 4 ? 1 : k < 7 ? 2 : 0;
      P.put(i, { p: [e.x + cos(a) * 2, 2 + 3 * rnd(i, 8), e.z + sin(a) * 2], v: [cos(a) * sp, 20 + 44 * rnd(i, 7 + k), sin(a) * sp], b: t + 0.02 * k, l: 0.55 + 0.6 * rnd(i, 9), z: kd === 1 ? 2.4 + 2.6 * rnd(i, 10) : kd === 2 ? 1.5 + 1.4 * rnd(i, 10) : 0.8 + 0.8 * rnd(i, 10), k: kd, g: kd === 2 ? 60 : 30 }); } P.commit(); };
  const playSync = (S, t) => { if (t < PLAY.tLast - 3 || PLAY.key === 0) { playReset(); S.pop.clear(); S.pop.i = 0; }   /* bare når filmen starter på nytt: et lite rykk bakover i klokka (låtas klokke mot veggklokka, opptil 1,5 s i raid.js) skal aldri ta skogen fra spilleren */
    if (ghostOn()) { while (PLAY.gi < GHOST.length && GHOST[PLAY.gi][0] <= t) { const g = GHOST[PLAY.gi++], e = addEv(g[0], g[1], g[2]); if (t - g[0] < 1.2) emitPop(S, e, g[0]); } }
    else { const p = G3D.ptr; if (t >= Q.G0 && t < Q.G1 && (p.n !== PLAY.pn || (p.on && Math.hypot(p.x - PLAY.px, p.y - PLAY.py) > 18)) && abs(t - PLAY.tTap) > 0.085) { const w = K.ray(p.x, p.y, 0);
        if (w.k > 0 && Math.hypot(w.x, w.z) < RG + 45) { const ns = PLAY.spins.length, e = addEv(max(t, ALL.length > NF ? ALL[ALL.length - 1].t : 0), w.x, w.z); emitPop(S, e, t); tapSnd(t, PLAY.n); if (PLAY.spins.length > ns && typeof c3p === 'function') c3p('Celebi Spin', 1.5, { at: 0.2 }); if (typeof buzz === 'function') buzz(8); } PLAY.px = p.x; PLAY.py = p.y; }
      PLAY.pn = p.n; }
    if (t >= Q.DRAIN) PLAY.done = 1; PLAY.tLast = t; };
  /* Det appen leser etter filmen (bui.js): kraften Celebi tok, 0–1. Bare når suget er sett: Skip før det gir 0. */
  X.cel = { pow: () => (PLAY.done ? PLAY.pow : 0), grown: () => PLAY.pow, reset: () => playReset(), dbg: () => ({ t: +PLAY.tLast.toFixed(2), n: PLAY.n, key: PLAY.key, done: PLAY.done }) };

  /* ---------- Bevegelsen: hvor Celebi er og hva den gjør, som rene funksjoner av tiden og av det som har grodd ---------- */
  const HV1 = [5, 31, -50], HV2 = [-8, 27, 30], CEN = [0, 36, -22], HA = [24, 27, 90];   /* der den bremser etter krusningen · der den venter på oss · midten · plassen i kampen */
  const DIVE = [DEMO_P[0] - 2, 8.6, DEMO_P[1] - 9];   /* der den rører jorda */
  /* nivåer som fjærer følger (kort rykk, hard stopp, sveving: svevende.md 18): ankomsten og det første treet, spillet (det siste som grodde), og slutten */
  const pathA = t => stepK(t, [[0, RIP], [Q.BASS + 0.02, HV1], [Q.DEMO - 1.25, DIVE], [Q.DEMO + 0.32, [DEMO_P[0] - 18, 30, DEMO_P[1] - 4]], [Q.G0 + 0.9, HV2]]);
  const lastEv = t => { for (let i = ALL.length - 1; i >= NF; i--) if (ALL[i].t <= t) return ALL[i]; return null; };
  const tgtG = t => { if (t >= Q.G1) return CEN; const e = lastEv(t); if (!e || t - e.t > 3.4) return HV2; return [e.x + 8 * (e.sd - 0.5), e.kind === 0 || e.kind === 1 ? min(50, 13 + e.h * 0.36) : 13, e.z + 8]; };
  const pathE = t => stepK(t, [[0, CEN], [Q.G1 + 1.0, TOP], [Q.EYES + 0.7, HA]]);
  const FOL = { key: -1 };
  const fol = () => { if (FOL.key !== PLAY.key) { FOL.key = PLAY.key; const mk = (src, f, z, t0) => [X.follow(src, { f, z, t0 }), X.follow(t => src(t - 1 / 30), { f, z, t0: t0 + 1 / 30 })];
      FOL.A = mk(pathA, 1.75, 0.62, Q.BASS); FOL.G = mk(tgtG, 2.5, 0.72, Q.G0); FOL.E = mk(pathE, 0.6, 1, Q.G1); } return FOL; };
  const posAt = (t, i) => { const F = fol(), tw = i ? t - 1 / 30 : t; if (tw < Q.BASS) return RIP; let p = F.A[i](t);
    if (tw > Q.G0) p = mix3(p, F.G[i](t), sm5((tw - Q.G0) / 1.2)); if (tw > Q.G1) p = mix3(p, F.E[i](t), sm5((tw - Q.G1) / 1.5)); return p; };
  const SPINS = [Q.SPIN, Q.DEMO + 1.0];
  /* DEN KORTE UTGAVEN (det andre forsøket på raidet: ingen felle, briefen): filmen starter OFF sekunder inne, ved krusningen. Celebi kommer på bassen, snurrer og flyr
     rett til plassen i kampen. Ingen spill, ingen kraft. MODE.short settes av X.pre (bui.js kaller den før filmen hentes) eller av verktøyene (window.CESHORT). */
  const MODE = { short: dbg().CESHORT ? 1 : 0 }, OFF = Q.L5 + 1.2, QS = { CRY: Q.BASS + 4.7 }; QS.NAME = QS.CRY + 0.75; QS.LEN = QS.NAME + 1.6 - OFF;
  const pathS = t => stepK(t, [[0, RIP], [Q.BASS + 0.02, HV1], [Q.BASS + 2.7, HA]]), FOLS = [X.follow(pathS, { f: 1.75, z: 0.62, t0: Q.BASS }), X.follow(t => pathS(t - 1 / 30), { f: 1.75, z: 0.62, t0: Q.BASS + 1 / 30 })];
  const celShort = t => { const vis = t >= Q.BASS, p = t < Q.BASS ? RIP : FOLS[0](t), p0 = t < Q.BASS + 1 / 30 ? RIP : FOLS[1](t), vel = mul(sub(p, p0), 30), sp = len(vel), fl = sm5((sp - 14) / 60), blink = t % 3.3 > 3.18;
    const sc = t < Q.BASS + 0.3 ? 0.25 + 0.75 * bk((t - Q.BASS) / 0.3, 1.2) : 1, spin = t > Q.SPIN ? 360 * sm5((t - Q.SPIN) / 0.52) : 0, glad = pulse(t, Q.SPIN - 0.1, 0.12, 0.6), cr = pulse(t, QS.CRY - 0.06, 0.08, 0.75);
    const yaw = sp > 6 ? Math.atan2(vel[0], vel[2]) / RAD * fl : 0, pitch = 46 * fl * (vel[1] < 0 ? 1 + min(0.5, -vel[1] / max(sp, 1)) : 1 - 0.5 * max(0, vel[1] / max(sp, 1)));
    return { p, yaw: yaw + spin, pitch, roll: 0, arm: -9 + 34 * glad + 34 * cr, back: 26 * fl, tuck: fl, look: [0, -10 * cr], eye: glad > 0.35 ? [1, 1] : blink ? [0, 2] : t > QS.CRY - 0.8 ? [1, 0] : [0, 0], mouth: glad > 0.2 || cr > 0.12 ? [0, 2] : [0, 0], glad, vis, sc, fl, sp, sh: 0 }; };

  /* Celebi på tiden t: { p, yaw, pitch, roll, arm: armene opp (+) eller ned (−) i grader, back: armene feid bak, tuck: beina slept bak, look: [gir, stup], eye, mouth, glad } */
  const celAt = (S, t) => { if (MODE.short) return celShort(t); const vis = t >= Q.BASS, p = posAt(t, 0), p0 = posAt(t, 1), vel = mul(sub(p, p0), 30), sp = len(vel), fl = sm5((sp - 14) / 60), blink = t % 3.3 > 3.18;
    let look = [0, 0], arm = -9, eye = null, mouth = null, glad = 0, sc = 1, spin = 0, sh = 0, roll = 0;
    if (t < Q.BASS + 0.3) sc = 0.25 + 0.75 * bk((t - Q.BASS) / 0.3, 1.2);
    /* i flukt: lent fram med hodet først, armene ut og litt bak, beina slept (kortet: rundt 45°) */
    const yaw = sp > 6 ? Math.atan2(vel[0], vel[2]) / RAD * fl : 0, pitch = 46 * fl * (vel[1] < 0 ? 1 + min(0.5, -vel[1] / max(sp, 1)) : 1 - 0.5 * max(0, vel[1] / max(sp, 1)));
    for (const s of SPINS.concat(PLAY.spins)) { if (t > s) spin += 360 * sm5((t - s) / 0.52); glad = max(glad, pulse(t, s - 0.1, 0.12, 0.6)); }   /* den glade snurren: en hel runde på et halvt sekund */
    if (t < Q.G0) { if (t > Q.DEMO - 1.25 && t < Q.DEMO + 0.3) { look = [0, 28]; arm = -30; } else if (t > Q.DEMO + 0.3 && t < Q.DEMO + 0.95) { look = [-40, 16]; mouth = [1, 0]; } }
    else if (t < Q.G1) { const e = lastEv(t); if (!e || t - e.t > 3.4) { const u = t % 2.8; look = [0, 4]; arm = -9 + 30 * (u < 1.2 ? max(0, sin(TAU * u / 0.6)) : 0); } else look = [0, 16 * (1 - sm5((t - e.t - 1.2) / 1.2))]; }   /* ingenting nytt: den ser på oss og vinker oss inn */
    else if (t < Q.DRAIN - 0.3) { const k = sm5((t - Q.G1 - 0.8) / 4); look = [0, -10 * k]; arm = -9 + 12 * k; }
    else if (t < Q.EYES) { const k = sm5((t - Q.DRAIN + 0.3) / 0.7); arm = 3 + 19 * k; look = [0, -22 * k]; eye = [0, 2]; mouth = [1, 0]; sh = k; roll = 1.4 * k * X.noise(t, 3, 2.2); }   /* suget: armene ut, hodet bakover, øynene igjen */
    else { look = [0, mix(-22, 5, sm5((t - Q.EYES) / 1.3))]; arm = mix(22, -5, sm5((t - Q.EYES - 0.5) / 1.5)); eye = [1, 0]; mouth = [0, 0];
      const cr = pulse(t, Q.CRY - 0.06, 0.08, 0.75); if (cr > 0.12) { mouth = [0, 2]; arm += 34 * cr; look = [0, look[1] - 12 * cr]; } }
    if (!eye) eye = glad > 0.35 ? [1, 1] : blink ? [0, 2] : [0, 0]; if (!mouth) mouth = glad > 0.2 ? [0, 2] : [0, 0];
    return { p, yaw: yaw + spin, pitch, roll, arm: arm + 34 * glad, back: 26 * fl, tuck: fl, look, eye, mouth, glad, vis, sc, fl, sp, sh }; };

  const setCel = (S, t, kq) => { const G = S.G, f = S.f, W = dbg(), kp = kq || (W.CEPF ? W.CEPF(t) : W.CEP) || null; G.begin();
    const q = kp ? Object.assign({ p: [0, 30, 0], yaw: 0, pitch: 0, roll: 0, arm: -9, back: 0, tuck: 0, look: [0, 0], eye: [0, 0], mouth: [0, 0], glad: 0, vis: true, sc: 1, fl: 0, sh: 0 }, kp) : celAt(S, t); S.q = q;
    f.root.visible = !!q.vis; if (!q.vis) return;
    /* livet i ro (kortet): overkroppen vipper fram og opp igjen to ganger per 2,3 s, så hodet og armene stiger og synker mens føttene står nesten stille */
    const calm = (1 - q.fl) * (1 - 0.7 * q.sh), rock = calm * (4.2 * sin(TAU * t / 1.15) + 1.8 * sin(TAU * t / 2.3 + 0.6)), bob = 0.55 * sin(TAU * t / 2.3 + 1.1) + 0.3 * sin(TAU * t / 1.15), lag = calm * sin(TAU * t / 1.15 - 0.9);
    G.place([q.p[0], q.p[1] + bob, q.p[2]], q.yaw, q.pitch, q.roll, q.sc);
    G.rot('Spine1', 'x', rock * 0.6 + q.pitch * -0.12 - 6 * q.sh).rot('Spine2', 'x', rock * 0.4 - 5 * q.sh).rot('Neck', 'x', -rock * 0.5 - q.pitch * 0.42 + q.look[1] * 0.4).rot('Head', 'x', -q.pitch * 0.3 + q.look[1] * 0.6 - 6 * q.glad).rot('Neck', 'y', q.look[0] * 0.4).rot('Head', 'y', q.look[0] * 0.6);
    /* armene som vinger: nesten vannrett, litt fram, myke albuer som henger etter. Glad: opp, og de rister. I flukt: feid bak */
    const aw = q.arm + 5 * lag + 9 * q.glad * sin(t * 31), ab = q.back - 8 * (1 - q.fl) - 10 * q.sh;
    G.rot('LArm', 'y', ab).rot('LArm', 'z', aw).rot('LForeArm', 'z', -5 + 4 * sin(TAU * t / 1.15 - 1.6) + 10 * q.glad + 8 * q.sh).rot('LHand', 'z', -6 + 5 * sin(TAU * t / 1.15 - 2.2) + 10 * q.sh);
    G.rot('RArm', 'y', -ab).rot('RArm', 'z', -aw).rot('RForeArm', 'z', 5 - 4 * sin(TAU * t / 1.15 - 1.6) - 10 * q.glad - 8 * q.sh).rot('RHand', 'z', 6 - 5 * sin(TAU * t / 1.15 - 2.2) - 10 * q.sh);
    /* beina henger tett sammen med tærne ned, og slepes bak i flukt */
    const lg = 8 + 34 * q.tuck + 3 * lag;
    for (const s of ['L', 'R']) G.rot(s + 'Thigh', 'x', lg).rot(s + 'Leg', 'x', 10 + 26 * q.tuck).rot(s + 'Foot', 'x', 16 + 10 * q.tuck);
    /* følehornene og spissen bak henger etter hodet (fjærer) */
    if (!kq) { const A = chains(S), dr = A.AN.at(t), hr = A.HR.at(t); for (const s of ['L', 'R']) ANT.forEach((n, i) => { const r = dr[i]; G.rot(s + n, 'x', r[0] / RAD).rot(s + n, 'z', r[2] / RAD); }); ['Hair1', 'Hair2', 'Hair3'].forEach((n, i) => G.rot(n, 'x', hr[i][0] / RAD)); }
    /* vingene flimrer: annethvert bilde oppe og nede */
    const fr = floor(t * 30 + 0.5), wa = (fr % 2 ? 1 : -1) * (26 + 16 * rnd(fr, 5)); G.rot('LFeeler', 'z', wa).rot('RFeeler', 'z', -wa);
    f.eye(q.eye[0] * 0.5, -q.eye[1] * 0.25); const mt = f.mats.Mouth1; if (mt) mt.uniforms.uUvOff.value.set(q.mouth[0] * 0.5, -q.mouth[1] * 0.25);
    const iris = !(q.eye[1] === 2 || q.eye[1] === 3 || (q.eye[0] === 1 && q.eye[1] === 1)); for (const m of S.iris) m.visible = iris; };
  /* fjærene: følehornene (sju ledd, tuppen pisker mest) og spissen bak på hodet følger hodets stup og gir. Lages på nytt når spillet nullstilles */
  const chains = S => { if (S.chK !== PLAY.key) { S.chK = PLAY.key; const drive = t => { const q = celAt(S, t); return [(q.pitch * 0.8 + q.look[1] * 0.6) * RAD + 0.05 * sin(TAU * t / 1.15), 0, ((q.yaw % 360) * 0.35 + q.look[0] * 0.3) * RAD]; };
      S.CH = { AN: X.chain({ n: 7, drive, f: 2.6, fo: 0.86, z: 0.32, lim: 0.5, t0: Q.BASS - 0.5 }), HR: X.chain({ n: 3, drive, f: 4.2, fo: 0.8, z: 0.4, lim: 0.3, t0: Q.BASS - 0.5 }) }; } return S.CH; };

  /* ---------- Stedet for hvert bilde: lyset, tåka, vinden og suget, som rene funksjoner av tiden ---------- */
  /* Tiden løvet følger: stanser i hullet i låta, spoler tilbake med fart og bremser inn (tid_rom_forvridning.md 3, 10), og går videre på bassen */
  const TL = tab(t => t < Q.HUSH - 0.6 ? 1 : t < Q.HUSH ? 1 - sm5((t - Q.HUSH + 0.6) / 0.6) : t < Q.HUSH + 0.35 ? 0 : t < Q.BASS - 0.05 ? -3.4 * sm5((t - Q.HUSH - 0.35) / 0.5) * (1 - sm5((t - Q.BASS + 0.6) / 0.55)) : t < Q.BASS ? 0 : 1 + 2.2 * Math.exp(-(t - Q.BASS) / 0.5), 0, Q.LEN + 600);
  const dayAt = t => smK(t, [[0, 0.04], [PRE - 1, 0.12], [PRE + 3, 0.34], [Q.L1, 0.5], [Q.L3, 0.8], [Q.L5, 0.9], [Q.BASS, 1]]);
  const sunAtT = t => smK(t, [[PRE - 0.5, 0], [PRE + 4.5, 0.5], [Q.L1 + 1, 0.8], [Q.L3, 1]]);
  /* Suget: en front som går utenfra og inn mot Celebi på DRT sekunder. Verden mister lyset sitt (mer jo mer som grodde), og Celebi får det. */
  const DRT = 5.6, drFront = t => t < Q.DRAIN ? 1e4 : max(-40, 215 * (1 - (t - Q.DRAIN) / DRT));
  const dimAt = (t, pw) => sm5((t - Q.DRAIN) / 1.6) * (0.3 + 0.5 * pw) * (1 - 0.72 * sm5((t - Q.EYES - 0.4) / 2.4));
  const glowAt = (t, pw) => sm5((t - Q.DRAIN - 0.8) / 4.6) * (0.16 + 0.84 * pw);
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, W = dbg(), kp = (W.CESF ? W.CESF(t) : W.CES) || (MODE.short && !ar ? { day: dayAt(t), sun: sunAtT(t) } : null), pw = PLAY.pow, dn = PLAY.done;
    const dy = kp && kp.day != null ? kp.day : ar ? 1 : dayAt(t), sn = kp && kp.sun != null ? kp.sun : ar ? 1 : sunAtT(t), sep = ar || (kp && !MODE.short) ? 0 : sm5((t - Q.L5 - 0.4) / 3.2) * (1 - sm5((t - Q.BASS) / 0.22));
    const dim = kp ? kp.dim || 0 : ar ? 0.28 * (0.3 + 0.5 * pw) * dn : dimAt(t, pw), glow = kp ? kp.glow || 0 : ar ? (0.16 + 0.84 * pw) * dn : glowAt(t, pw), drk = ar ? 0.55 * dn : kp ? 0 : sm5((t - Q.DRAIN) / 0.7) * (1 - 0.45 * sm5((t - Q.EYES - 0.4) / 2.4));
    S.dy = dy; S.sn = sn; S.sep = sep; S.dim = dim; S.glow = glow; S.pw = pw;
    const cq = ar ? HA : S.q && S.q.vis ? S.q.p : TOP;
    LU.uDy.value.set(dy, sn, dim, sep); LU.uSpot.value.set(0, -22, 168, 1 - 0.8 * dim); LU.uCg.value.set(cq[0], cq[2], glow * 1.7, cq[1]);
    LU.uDr.value.set(ar ? -40 : kp ? 1e4 : drFront(t), drk, ar || kp ? 0 : drk * (1 - sm5((t - Q.DRAIN - DRT) / 0.8)), 0); LU.uCel.value.set(ar ? HA[0] : TOP[0], ar ? HA[1] : TOP[1], ar ? HA[2] : TOP[2]); LU.uTo.value = ar ? 1e4 : 0; { const hide = !!MODE.short; S.trees.geometry.instanceCount = hide ? 0 : S.trees.cap; S.bushes.geometry.instanceCount = hide ? 0 : S.bushes.cap; }   /* den korte utgaven: ingenting av det som ble plantet, heller ikke i arenaen etterpå (det første treet ble aldri plantet i den) */
    LU.uWd.value.set(0.94, 0.34, 0.016 + 0.01 * sin(t * 0.5) + 0.008 * sin(t * 1.3 + 1), 0);
    U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uRim.value.set(SUN[0], 0.25, SUN[2]).normalize(); U.uRimK.value = (0.4 + 0.6 * sn) * (1 - 0.5 * dim);
    const kc = mul(mix3([0.3, 0.42, 0.56], [1.5, 1.28, 0.9], sn), 1 - 0.72 * dim), sc = mix3(mix3([0.11, 0.16, 0.2], [0.5, 0.62, 0.5], dy), [0.16, 0.26, 0.3], dim * 0.9), fc = mix3(mix3([0.1, 0.15, 0.19], [0.6, 0.72, 0.46], dy), [0.07, 0.14, 0.16], dim * 0.95), rc = mix3([0.4, 0.55, 0.7], [1.0, 0.92, 0.6], sn);
    U.uKeyC.value.setRGB(kc[0], kc[1], kc[2]); U.uShC.value.setRGB(sc[0], sc[1], sc[2]); U.uFogC.value.setRGB(fc[0], fc[1], fc[2]); U.uRimC.value.setRGB(rc[0], rc[1], rc[2]);
    U.uFog.value.set(mix(60, 150, dy), mix(520, 1000, dy), mix(0.95, 0.86, dy));
    S.SH.uSh.value.set(sn * (ar ? 0.8 : 1) * (1 - 0.85 * dim), 0, 0, 0); const ms = ar ? 0 : (1 - sm5((t - PRE - 2) / (Q.BASS - PRE))) * 0.9; S.MS.forEach(m => { m.visible = ms > 0.01; m.U2.uMs.value.set(ms, 0, sn, 0); });
    const tl = ar ? t : TL(t); S.leaves.U2.uT.value = tl; S.motes.U2.uT.value = tl; S.motes.U2.uA.value = 0.6 * sn * (1 - 0.8 * dim); S.leaves.U2.uA.value = 0.5 + 0.5 * dy;
    S.trail.U2.uT.value = t; S.trail.visible = !ar && t > GT0 && t < GT1 + 2; S.burst.U2.uT.value = t; S.burst.visible = !ar && t >= Q.BASS && t < Q.BASS + 3; S.pop.U2.uT.value = t; S.pop.visible = !ar; };

  /* Det som gror på tiden t: vekstkartet, ringene der noe nettopp spratt opp, og trærne og buskene fra hendelsene (en hendelse med kind 0, 1 er et tre, 3 en busk) */
  const growAt = (S, t, ar) => { if (S.GM.pk !== PLAY.key) { S.GM.pk = PLAY.key; S.GM.n = 1e9; S.GM.key = ''; S.trees.cnt = -1; }
    growSync(S.GM, ALL, t); const R8 = S.GU.uRing.value; for (let i = 0; i < 8; i++) { const q = ar ? null : PLAY.rings[i]; if (q) R8[i].set(q[0], q[1], q[2], 1); else R8[i].w = 0; }
    if (!ar && t >= Q.DEMO && t < Q.DEMO + 1.3) R8[7].set(DEMO_P[0], DEMO_P[1], Q.DEMO, 1.4);
    if (!ar && t > Q.G0 + 0.5 && t < Q.G1 && PLAY.first < 0) { const u = (t - Q.G0) % 1.3; R8[6].set(-22, 44, t - u * 0.5, 0.8); }   /* før første trykk: en ring som puster der en kan begynne */
    const stamp = ALL.length + '|' + PLAY.n; if (S.trees.cnt !== stamp) { S.trees.cnt = stamp; let it = 0, ib = 0; const TR = S.trees, BU = S.bushes;
      for (const e of ALL) { if (e.kind == null || e.kind < 0) continue; const P = e.kind === 3 ? BU : TR, i = e.kind === 3 ? ib++ : it++; if (i >= P.cap) continue; P.A.set([e.x, e.z, e.h, e.sd], i * 4); P.B.set([e.t, e.kind, e.bt == null ? -100 : e.bt, e.ba || 0], i * 4); }
      for (const [P, n] of [[TR, it], [BU, ib]]) { for (let i = n; i <= P.used; i++) P.B[i * 4] = 1e9; P.used = n - 1; P.geometry.attributes.aP.needsUpdate = true; P.geometry.attributes.aT.needsUpdate = true; } } };
  /* båndene: ett fra (et utvalg av) alt som grodde. De ytterste går først, i takt med fronten */
  const ribSync = (S, t) => { const m = S.rib, on = t > Q.DRAIN - 0.2 && t < Q.DRAIN + DRT + 3; m.visible = on; if (!on) return; const key = PLAY.key + '|' + ALL.length; if (m.key === key) return; m.key = key;
    const n = min(m.cap, ALL.length), st = ALL.length / max(1, n);
    for (let i = 0; i < m.cap; i++) { if (i >= n) { m.A[i * 4 + 3] = 1e9; continue; } const e = ALL[floor(i * st)], d = Math.hypot(e.x - TOP[0], e.z - TOP[2]), tree = e.kind === 0 || e.kind === 1, h = tree ? e.h * (1 + (e.ba || 0)) * 0.8 : e.kind === 3 ? 6 : 2;
      m.A.set([e.x, e.z, h, Q.DRAIN + 0.1 + DRT * 0.9 * (1 - min(1, d / 215)) + 0.35 * rnd(i, 61)], i * 4); m.B.set([rnd(i, 62), tree ? 3 + e.h * 0.07 : 2.4, rnd(i, 63), 0], i * 4); }
    m.geometry.attributes.aR.needsUpdate = true; m.geometry.attributes.aQ.needsUpdate = true; };

  /* ---------- Kameraene: lavt og tett på den lille, høyt over brettet i spillet, og stille i de store øyeblikkene ---------- */
  const CAMB = [-24, 19, 198, 10, 24, 90, 38];   /* kampens kamera før siktet er stilt inn */
  const GC = [[0, 62, 168, 0, 6, 8, 44], [0, 86, 206, 0, 10, 0, 44], [-20, 110, 236, 0, 22, -8, 44]];   /* brettet i de tre trinnene */
  const gcam = t => { const a = sm5((t - Q.T2 + 0.4) / 3.6), b = sm5((t - Q.T3 + 0.4) / 3.6); return GC[0].map((v, i) => mix(mix(v, GC[1][i], a), GC[2][i], b)); };
  const CUT = [0, PRE, Q.L1, Q.L2, Q.L3, Q.L4, Q.L5, Q.BASS, Q.BASS + 4.5, Q.G0 + 2.6, Q.G1 + 0.5, Q.DRAIN + 3.3, Q.EYES - 0.3, Q.CRY - 1.5];
  const SRC = [
    /* 0 forspillet: lavt over skogbunnen i grålysningen, mot lysningen mellom røttene */
    t => { const k = sm5(t / (PRE + 1)); return [36 - 3 * k, 3.4, 168 - 8 * k, -6, 15, -40, 40]; },
    /* 1 låta kommer: det første lyset skjærer ned på helligdommen innerst i lysningen */
    t => { const k = sm5((t - PRE) / (Q.L1 - PRE)); return [-58 + 6 * k, 13, 214 - 8 * k, 0, 27, -100, 42]; },
    /* 2 løvtaket nedenfra, mot sola */
    t => { const k = (t - Q.L1) / (Q.L2 - Q.L1); return [24 - 8 * k, 7, 46 - 6 * k, 24 + SUN[0] * 200, 190, 46 + SUN[2] * 200 + 30, 60]; },
    /* 3 tett på skogbunnen: glimtet går forbi, og bregnene folder seg ut etter det */
    t => { const k = sm5((t - Q.L2) / (Q.L3 - Q.L2)); return [-40 + 3 * k, 3.0, 74 - 4 * k, -62 + 22 * k, 3.6, 44 - 16 * k, 34]; },
    /* 4 helligdommen: glimtet kretser om den */
    t => { const k = sm5((t - Q.L3) / (Q.L4 - Q.L3)); return [34 - 5 * k, 8, -92 + 3 * k, 0, 17 + 3 * k, -150, 38]; },
    /* 5 lysningen ovenfra: bar jord mellom kjempene, med sporet etter glimtet. Brettet */
    t => { const k = sm5((t - Q.L4) / (Q.L5 - Q.L4)); return [0, 66 + 6 * k, 196 + 8 * k, 0, 4, -6, 44]; },
    /* 6 krusningen: løvet stanser i lufta og spoler tilbake */
    t => { const k = sm5((t - Q.L5) / (Q.BASS - Q.L5)); return [-36 + 3 * k, 15, 26 - 5 * k, RIP[0], RIP[1] - 8, RIP[2], 42]; },
    /* 7 Celebi: ut av krusningen mot oss, snurren og blikket */
    t => { const k = sm5((t - Q.BASS) / 3.6); return [22 - 3 * k, 22, -6 - 3 * k, HV1[0] - 1, HV1[1] + 1, HV1[2], 34]; },
    /* 8 det første treet */
    t => { const k = sm5((t - Q.BASS - 4.5) / 3.5); return [48 - 4 * k, 22 + 4 * k, 70 + 3 * k, 6, 15 + 3 * k, 14, 38]; },
    /* 9 spillet: brettet, som trekkes ut og opp ved hvert løft i låta */
    t => gcam(t),
    /* 10 høyt over skogen du dyrket, mot Celebi som stiger over den. Kameraet glir sakte inn: suget fyller bildet */
    t => { const k = sm5((t - Q.G1 - 0.5) / 9); return [10 - 10 * k, 150 - 4 * k, 204 - 26 * k, 0, 106 + 8 * k, -20, 46]; },
    /* 11 tett på: lysvingene folder seg ut */
    t => { const k = sm5((t - Q.DRAIN - 3.3) / 4.4); return [-30 + 4 * k, TOP[1] - 2, 50 - 5 * k, TOP[0], TOP[1] - 9, TOP[2], 40]; },
    /* 12 øynene åpnes */
    t => { const k = sm5((t - Q.EYES + 0.3) / 2); return [9 - 2 * k, TOP[1] - 1, TOP[2] + 42 + 3 * k, TOP[0], TOP[1] - 2.5, TOP[2], 30]; },
    /* 13 oppstillingen i kampen */
    t => CAMB];
  const RIG = ['kran', 'stativ', 'hand', 'stativ', 'stativ', 'kran', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: 1.6, z: 1, amp: RIG[i] === 'hand' ? 0.5 : 1 }));
  /* kampens kamera: siktet dreies til plassen under Celebi (HOME) treffer FOE i bildet, på samme måte som arenaen gjør det (X.arena), så siste bilde og kampen er like */
  const HOME = [HA[0], 0, HA[2]], FOE = [377, 244];
  const acam = S => { if (S.acam) return S.acam; const c = CAMB, tg = c.slice(3, 6); for (let i = 0; i < 14; i++) { K.cam(c[0], c[1], c[2], tg[0], tg[1], tg[2], c[6]); const q = K.proj(HOME[0], 0, HOME[2]); tg[0] -= (FOE[0] - q.x) * 0.02; tg[1] += (FOE[1] - q.y) * 0.02; } return (S.acam = [c[0], c[1], c[2], tg[0], tg[1], tg[2], c[6]]); };
  /* det som settes etter at benene står: himmelen følger kameraet, vingeviftene spennes ut fra vingerøttene, og figuren lyses forfra (sett fra kameraet), så ansiktet leses */
  const late = (S, t) => { const T = S.T, f = S.f; S.sky.position.copy(K.camPos()); if (!f) return;
    const on = f.root.visible, q = f.root.quaternion, s = f.root.scale.x, fr = floor(t * 30 + 0.5);
    S.WG.forEach((m, i) => { m.visible = on; if (!on) return; const b = f.bones[i ? 'RFeeler' : 'LFeeler']; if (!b) { m.visible = false; return; }
      const p = b.getWorldPosition(new T.Vector3()), sg = i ? -1 : 1, jt = 0.25 * (rnd(fr, 7 + i) - 0.5);
      const o = new T.Vector3(sg * 0.62, 0.52 + jt, -0.6).normalize().multiplyScalar(0.62 * s).applyQuaternion(q), w = new T.Vector3(sg * 0.5, -0.82, 0.2).normalize().multiplyScalar(0.34 * s).applyQuaternion(q);
      m.U2.uWp.value.copy(p); m.U2.uWo.value.copy(o); m.U2.uWw.value.copy(w); m.U2.uWa.value.set(0.9, fr % 7, S.sn || 0, 0); });
    /* lysvingene: to store blad av lys som folder seg ut bak den når skogen er tatt. Størrelsen følger kraften */
    const lw = S.lw || 0; S.LW.forEach((m, i) => { m.visible = on && lw > 0.02; if (!m.visible) return; const sg = i ? -1 : 1, L = s * (1.5 + 4.6 * (S.pw || 0)) * lw, br = 1 + 0.04 * sin(t * 2.1);
      const p = new T.Vector3(sg * 0.1, CHY + 0.16, -0.14).multiplyScalar(s).applyQuaternion(q).add(f.root.position), o = new T.Vector3(sg * 0.8, 0.56, -0.2).normalize().multiplyScalar(L * br).applyQuaternion(q), w = new T.Vector3(sg * 0.5, -0.86, 0).normalize().multiplyScalar(L * 0.62).applyQuaternion(q);
      m.U2.uWp.value.copy(p); m.U2.uWo.value.copy(o); m.U2.uWw.value.copy(w); m.U2.uWa.value.set(lw * (0.35 + 0.65 * (S.pw || 0)), 1, 0, 1); });
    if (on && S.q) { const cp = K.camPos(), d = nrm([cp.x - S.q.p[0], 0, cp.z - S.q.p[2]]), kf = nrm([d[0] * 0.62 - d[2] * 0.42, 0.66, d[2] * 0.62 + d[0] * 0.42]); f.set('uKf', kf); S.RB.uCt.value.set(S.q.p[0], S.q.p[1], S.q.p[2]); } };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = (W.CECAMF ? W.CECAMF(t) : W.CECAM) || (i === 13 ? acam(S) : LIVE[i](t)); K.far(q[7] || 1800); K.near(q[8] || 0.5); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); const P = S.post; P.vig = 0.4;
    if (i === 0) P.fade = 1 - seg(t, 0.15, 2.4);
    if (MODE.short && i === 6) P.fade = 1 - seg(t - OFF, 0.05, 0.9);
    if (i === 7) P.sh = X.hk(S, t, Q.BASS, 0.5, 0.9, 'e', RIP);
    if (i === 10 || i === 11) P.sh = X.rk(S, 0.22 * (S.glow || 0) * (t < Q.DRAIN + DRT ? sm5((t - Q.DRAIN) / 2) : 0), 2.2);
    if (W.HOOK) W.HOOK(S); }]);

  const ENV = { rim: '#fff0b0', glow: '#9af070', fog: '#c8d69a', glowH: 6, ink: '#0c1a10' };
  const mkFig = (K, T, S) => { const gl = K.model('celebi'); if (!gl) throw new Error('celebi.glb mangler i pakken');
    const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); S.iris = []; f.root.traverse(q => { if (q.isMesh && /Iris/.test(q.userData.mn || '')) S.iris.push(q); }); };
  const figLit = (S, t) => { const f = S.f, g = S.glow || 0, pu = 0.5 + 0.5 * sin(t * 2.4), k = 1 + g * (0.1 + 0.05 * pu); f.set('uMul', [0.9 * k, 1.06 * k, 0.94 * k]);
    for (const m of f.eyes) m.uniforms.uEmis.value = 0.3 + 0.5 * g * (t >= Q.EYES ? 1 : 0); f.set('uFlK', 0.1 * g * (0.6 + 0.4 * pu)); f.set('uFlC', '#c8ff8a'); };

  const SHOTS_S = [[0, 6], [Q.BASS - OFF, 7], [Q.BASS + 2.9 - OFF, 13]].map(([c, i]) => [c, (S, u, a, t) => SHOTS[i][1](S, u, a, t + OFF)]);
  const MUS_L = { song: 'Wrapped Up', get bed() { return iPakken(BED) ? BED : ''; }, auto: Q.NAME + 40, next: { fade: 0.5, gap: 0.4, at: 3.9, hit: 5.96 } }, MUS_S = { song: 'Wrapped Up', auto: QS.NAME - OFF + 30, next: { fade: 0.5, gap: 0.4, at: 3.9, hit: 5.96 } };
  G3D.def('c3:251', { get len() { return MODE.short ? QS.LEN : Q.LEN; }, hold: 1, get R() { return MODE.short ? QS.CRY - OFF : Q.CRY; }, get at() { return MODE.short ? OFF - PRE : -PRE; }, get mus() { return MODE.short ? MUS_S : MUS_L; },
    fig: 2, models: ['celebi'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const U = K.U(), W = dbg(); if (MODE.short) { t += OFF; if (PLAY.n || PLAY.key === 0) { playReset(); S.pop.clear(); } PLAY.tLast = -1; setCel(S, t); stage(S, t, 0); growAt(S, min(t, Q.DEMO - 0.05), 0); S.rib.visible = false; figLit(S, t); S.lw = 0; S.GU.uSh.value.w = 0; return; }
      playSync(S, t); setCel(S, t); stage(S, t, 0); growAt(S, t, 0); ribSync(S, t); figLit(S, t);
      S.lw = sm5((t - Q.DRAIN - 3.5) / 0.9) * (1 - 0.35 * sm5((t - Q.EYES - 0.6) / 2));
      if (S.q && S.q.vis) S.GU.uSh.value.set(S.q.p[0] - SUN[0] / SUN[1] * S.q.p[1] * 0.25, S.q.p[2] - SUN[2] / SUN[1] * S.q.p[1] * 0.25, 5 + S.q.p[1] * 0.08, 0.3 / (1 + S.q.p[1] * 0.03) * (1 - (S.dim || 0))); else S.GU.uSh.value.w = 0;
      if (W.CEL) { U.uKeyC.value.setRGB(1, 1, 1); U.uShC.value.setRGB(0.5, 0.52, 0.55); U.uFog.value.set(900, 5000, 0.5); } },
    get shots() { return MODE.short ? SHOTS_S : SHOTS; } });

  /* ---------- Filmen i CINE: målet, tekstene, navnet, lyset og lydene ---------- */
  const SKIN = { bg: '#0a160c', top: '#b8f070', bot: '#2a5a2a', cap: '#d8ffb0', grad: ['#ffffff', '#d4ffa0', '#7ad060'], lv: '#f2ffe0', ink: [6, 16, 8] };
  const LINE0A = 'They say the forest rewards', LINE0B = 'those who help it grow.', CPS = 22;
  const BAIT = [[Q.G0 + 0.6, 9.5, 'The more the forest grows,', 'the greater the reward.'], [Q.T2 + 0.6, 7, 'Keep going.', 'A great reward awaits.'], [Q.T3 + 0.6, 7, 'The reward is close now.', ''], [Q.M2, 6.5, 'Almost there.', 'Do not stop.']];
  /* en linje som skrives fram tegn for tegn (og viskes ut fra starten etter d sekunder), med bokstavene på fast plass */
  const typed = (x, s, a, d, px, py, al) => { if (a < 0 || a > d + 0.4 || !s) return; const n = min(s.length, floor(a * CPS) + 1), n0 = a > d ? floor((a - d) / 0.4 * s.length) : 0; if (n0 >= n) return;
    x.textAlign = 'left'; const x0 = al === 'center' ? px - x.measureText(s).width / 2 : px; x.fillText(s.slice(n0, n), Math.round(x0 + x.measureText(s.slice(0, n0)).width), py); };
  const hud = (x, t) => { const f = C.fontN(), F = px => `${f[1]}${px}px ${f[0]}`; x.textBaseline = 'alphabetic';
    if (t > 1.0 && t < 6.2) { x.font = F(10); x.fillStyle = '#e4ecd4'; typed(x, LINE0A, t - 1.0, 4.7, 128, 164, 'center'); typed(x, LINE0B, t - 1.0 - LINE0A.length / CPS - 0.15, 4.7 - LINE0A.length / CPS - 0.15, 128, 177, 'center'); }
    const a = t - Q.G0 + 0.3; if (a < 0 || t > Q.CRY - 0.1) return; const pw = PLAY.pow, dr = t - Q.DRAIN, out = 1 - sm5((t - Q.EYES - 1.0) / 0.5), y0 = Math.round(-26 + 26 * eo(c01(a / 0.4)) - 30 * (1 - out));
    /* målet: «FOREST» hele spillet, og i suget står det «POWER» der: det var kraften til Celebi hele tiden */
    const fk = dr >= 0 ? c01(dr / 0.9) : 0, A = 'FOREST', B = 'POWER'; let lab = A; if (fk >= 1) lab = B; else if (fk > 0) { lab = ''; const fr = floor(t * 30); for (let i = 0; i < 6; i++) lab += i < fk * 6 ? (B[i] || '') : 'XKWZRPEQ'[floor(rnd(fr, i) * 8)]; }
    const gold = fk > 0, bw = 120, HX = 40, wv = Math.round(bw * pw);
    x.font = F(8); x.textAlign = 'left'; x.fillStyle = gold ? '#ffe9a0' : '#d8ffb0'; x.fillText(lab, HX, y0 + 12);
    x.fillStyle = '#0a160c'; x.fillRect(HX - 1, y0 + 15, bw + 2, 8); x.fillStyle = '#23401f'; x.fillRect(HX, y0 + 16, bw, 6);
    if (wv > 0) { x.fillStyle = gold ? '#e8b430' : '#6cc84a'; x.fillRect(HX, y0 + 16, wv, 6); x.fillStyle = gold ? '#fff0a0' : '#c4ff8a'; x.fillRect(HX, y0 + 16, wv, 2); const pu = pulse(t, PLAY.tTap, 0.03, 0.18); if (pu > 0.1 && !gold) { x.fillStyle = '#ffffff'; x.fillRect(HX + max(0, wv - 3), y0 + 16, min(3, wv), 6); } }
    for (let i = 1; i < 10; i++) { x.fillStyle = 'rgba(8,20,10,0.55)'; x.fillRect(HX + Math.round(bw * i / 10), y0 + 20, 1, 2); }
    x.fillStyle = gold ? '#fff0a0' : '#f2ffe0'; x.fillText(Math.round(pw * 100) + ' %', HX + bw + 6, y0 + 23);
    if (dr < 0) { /* løftet: «jo mer skogen vokser, jo større belønning venter» */
      x.font = F(10); for (const b of BAIT) { const u = t - b[0]; if (u < 0 || u > b[1] + 0.5) continue; x.fillStyle = '#f0f6e0'; typed(x, b[2], u, b[1], HX, y0 + 38); typed(x, b[3], u - b[2].length / CPS - 0.15, b[1] - b[2].length / CPS - 0.15, HX, y0 + 50); }
      if (PLAY.first < 0 && t > Q.G0 + 0.4 && t < Q.G1 - 4 && (t * 1.6) % 1 < 0.72) { x.font = F(12); x.fillStyle = '#f4ffe0'; x.textAlign = 'center'; x.fillText('TAP TO GROW THE FOREST', 128, 132); } }
    else if (out > 0.02) { x.textAlign = 'center';
      if (dr > 0.5) { x.font = F(12); x.fillStyle = '#fff0a0'; const s1 = pw > 0.005 ? 'CELEBI ABSORBS' : 'THERE IS NOTHING', s2 = pw > 0.005 ? 'THE FOREST YOU GREW' : 'FOR CELEBI TO ABSORB'; typed(x, s1, dr - 0.5, 99, 128, 124, 'center'); typed(x, s2, dr - 0.5 - s1.length / CPS - 0.1, 99, 128, 137, 'center'); }
      if (dr > 2.2) { const k = sm5((dr - 2.2) / 3.2), v = Math.round(pw * 100 * k); x.font = F(24); x.fillStyle = k >= 1 && (t * 3) % 1 < 0.5 ? '#ffffff' : '#ffe060'; x.fillText('POWER ' + v + ' %', 128, 163); }
      if (dr > 6.3) { x.font = F(10); x.fillStyle = '#e4ecd4'; typed(x, 'There was never a reward.', dr - 6.3, 99, 128, 178, 'center'); } } };
  /* Lydene: plassholdere av pakkens egne lyder, lagt på bildet der de hører til. Det som mangler (skogen i grålysningen, vekstlyder, suget), står i fable.md. */
  /* LYDSENGEN (pack/sfx/natur/celebi_intro.mp3, bygget av work/raids3d/celebi/lyd/bed.py av lydene fra Epidemic Sound 14.12): alt som har fast tid i filmen, målt mot låta
     (skogen i forspillet, glimtet, spolingen, ankomsten, treet, løftene, suget, lysvingene og broen). Den følger filmens klokke (def.mus.bed). Med den i pakken er signalene
     under bare skriket, rystelsen i mobilen og det spilleren selv utløser. Uten den går plassholderne (CUES). Den korte utgaven har ingen seng: der spilles de tre lydene hver for seg. */
  const BED = 'sfx/natur/celebi_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.cevind = () => { pks('Ominous Wind', 0.14, { rate: 0.55, len: 6.5, fade: 4 }); return []; };
  X.snd.cerasl = () => { pks('Grass Knot', 0.1, { rate: 0.8, len: 0.9, fade: 0.6 }); return []; };
  X.snd.ceklokke = () => { pks('Gust', 0.08, { rate: 1.5, len: 1.2, fade: 0.9 }); return []; };
  X.snd.cespol = () => { pks('Future Sight', 0.2, { rate: 0.8, len: 1.9, fade: 0.5 }); return []; };
  X.snd.cespol2 = () => { pks('Celebi Rewind', 0.56) || pks('Future Sight', 0.2, { rate: 0.8, len: 1.9, fade: 0.5 }); return []; };
  X.snd.cepop = () => { pks('Celebi Arrive', 4.3) || pks('Magical Leaf', 0.5, { len: 1.6, fade: 1 }); if (hasT()) tone(56, 0, 0.9, 0.16, 'sine', 40); return [60, 30, 120]; };
  X.snd.cesnurr = () => { pks('Celebi Spin', 1.5) || pks('Gust', 0.12, { rate: 1.7, len: 0.55, fade: 0.4 }); return [20, 20, 20]; };
  X.snd.cebz = v => v || [30];   /* bare rystelsen i mobilen: lyden ligger i sengen */
  X.snd.cegro = () => { pks('Growth', 0.3, { len: 1.2, fade: 0.8 }); return [30]; };
  X.snd.cetrinn = () => { pks('Synthesis', 0.22, { len: 2.2, fade: 1.4 }); return [20, 40, 20]; };
  X.snd.cestig = () => { pks('Whirlwind', 0.16, { rate: 0.5, len: 5, fade: 3.5 }); return []; };
  X.snd.cesug = () => { pks('Giga Drain', 0.5, { rate: 0.6, len: 6, fade: 2.5 }); pks('Leaf Storm', 0.2, { rate: 0.6, len: 5, fade: 3 }); if (hasT()) tone(46, 0, 5.4, 0.2, 'sine', 30); return [40, 60, 40, 60, 40, 60, 200]; };
  X.snd.cevinger = () => { pks('Synthesis', 0.3, { rate: 0.7, len: 2.6, fade: 1.6 }); if (hasT()) tone(38, 0, 1.8, 0.24, 'sine', 26); return [120]; };
  X.snd.cebro = () => { pks('Ominous Wind', 0.2, { rate: 0.4, len: 3.2, fade: 2 }); if (hasT()) tone(52, 0, 2.4, 0.12, 'sine', 34); return []; };
  X.snd.cetap = v => { tapSnd(v[0], v[1]); return [8]; };
  X.sfx.push('Celebi Sprout 1', 'Celebi Sprout 2', 'Celebi Sprout 3', 'Celebi Sprout 4', 'Celebi Spin', 'Celebi Rewind', 'Celebi Arrive', 'Ominous Wind', 'Grass Knot', 'Gust', 'Future Sight', 'Magical Leaf', 'Growth', 'Synthesis', 'Whirlwind', 'Giga Drain', 'Leaf Storm');
  const CUES = [[0.3, 'cevind'], [3.4, 'cerasl'], [Q.L2 + 0.6, 'ceklokke'], [Q.L2 + 1.4, 'cerasl'], [Q.L3 + 0.4, 'ceklokke'], [Q.HUSH + 0.3, 'cespol'], [Q.BASS, 'cepop'], [Q.SPIN, 'cesnurr'], [Q.DEMO, 'cegro'], [Q.DEMO + 1.0, 'cesnurr'],
    [Q.T2, 'cetrinn'], [Q.T3, 'cetrinn'], [Q.G1 + 0.8, 'cestig'], [Q.DRAIN, 'cesug'], [Q.DRAIN + 3.5, 'cevinger'], [Q.OUT - 0.6, 'cebro'], [Q.CRY, 'cry']];
  const CUES_S = [[Q.BASS - 2.0 - OFF, 'cespol2'], [Q.BASS - OFF, 'cepop'], [Q.SPIN - 0.1 - OFF, 'cesnurr'], [QS.CRY - OFF, 'cry']], tm = t => MODE.short ? t + OFF : t;
  const CUES_B = [[Q.BASS, 'cebz', [60, 30, 120]], [Q.SPIN, 'cebz', [20, 20, 20]], [Q.DEMO, 'cebz', [30]], [Q.T2, 'cebz', [20, 40, 20]], [Q.T3, 'cebz', [20, 40, 20]], [Q.DRAIN, 'cebz', [40, 60, 40, 60, 40, 60, 200]], [Q.DRAIN + 3.5, 'cebz', [120]], [Q.CRY, 'cry']];
  const cuesL = () => { const L = iPakken(BED) ? CUES_B : CUES; return dbg().CEGHOST ? L.concat(GHOST.map((g, i) => [g[0], 'cetap', [g[0], i + 1]]), GSPIN.map(q => [q - 0.05, 'cesnurr'])).sort((a, b) => a[0] - b[0]) : L; };
  const regFilm = () => X.reg('c3:251', { spid: 251, skin: SKIN, get cues() { return MODE.short ? CUES_S : cuesL(); }, roar: () => 1e9,
    look(S, t, P, q) { t = tm(t); const dy = S.dy || 0, sn = S.sn || 0, dim = S.dim || 0, g = S.glow || 0; P.bloom = 0.2 + 0.06 * sn + 0.3 * g * (t < Q.EYES + 2 ? 1 : 0.6); P.bloomT = 0.8 - 0.18 * dim; P.vig = (q.vig == null ? 0.4 : q.vig) * mix(0.9, 0.45, dy) + 0.5 * dim; P.vigc = '#04100a'; P.grain = 0.022;
      P.grade = { sat: mix(1.12, 0.34, S.sep || 0) + 0.1 * dim, con: 1.02 + 0.08 * dim, exp: 1 }; },
    over: (x, t, o) => { if (MODE.short) return X.plate(x, t + OFF - QS.NAME, Object.assign({}, o, { name: 'Celebi', skin: SKIN })); hud(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Celebi', skin: SKIN })); },
    fx(S, t, P, q) { t = tm(t); const cp = K.camPos(), zf = d => 192 / Math.tan((S.fov || 40) * RAD / 2) / max(d, 1);
      /* krusningen i tiden: ringer som trekker seg innover mens løvet spoler, og én som slår ut med fargene brutt i kanten når Celebi kommer */
      if (t > Q.L5 && t < Q.BASS + 0.9) { const c = K.proj(RIP[0], RIP[1], RIP[2]), z = zf(Math.hypot(cp.x - RIP[0], cp.y - RIP[1], cp.z - RIP[2])); if (c.z < 1) { const sk = P.shock || (P.shock = []);
          if (t < Q.BASS) { const k = sm5((t - Q.L5) / 2.6), hush = t > Q.HUSH ? 1.6 : 1; for (let i = 0; i < 3; i++) { const ph = 1 - ((t * 0.5 * hush + i / 3) % 1); sk.push({ x: c.x, y: c.y, r: (3 + ph * 40) * z, w: 12 + 8 * ph, a: (3 + 8 * (1 - ph)) * k }); } }
          else { const a = t - Q.BASS; sk.push({ x: c.x, y: c.y, r: (3 + a * 380) * z, w: 26 + 60 * a, a: 30 * (1 - a / 0.9) }); P.rgb = 0.9 * (1 - a / 0.9); } } }
      /* sola gjennom løvet: stråler i bildet når den er i eller like utenfor det */
      { const s2 = K.proj(cp.x + SUN[0] * 1e4, cp.y + SUN[1] * 1e4, cp.z + SUN[2] * 1e4); if (s2.z < 1 && s2.x > -220 && s2.x < 732 && s2.y > -300 && s2.y < 420) P.rays = { x: s2.x, y: s2.y, a: 0.34 * (S.sn || 0) * (1 - (S.dim || 0)), len: 0.8 }; }
      /* suget: lufta trekkes inn mot Celebi */
      if (!MODE.short && S.q && S.q.vis && t > Q.DRAIN && t < Q.DRAIN + DRT + 0.6) { const c = K.proj(S.q.p[0], S.q.p[1], S.q.p[2]); if (c.z < 1) { const sk = P.shock || (P.shock = []), k = sm5((t - Q.DRAIN) / 1.5) * (0.3 + 0.7 * (S.pw || 0)); for (let i = 0; i < 2; i++) { const ph = 1 - ((t * 0.8 + i / 2) % 1); sk.push({ x: c.x, y: c.y, r: 10 + ph * 230, w: 30, a: 10 * k * (1 - ph) }); } } } } });
  regFilm(); X.celReg = regFilm; X.celShort = v => { MODE.short = v ? 1 : 0; regFilm(); };   /* til verktøyene: PRE='window.CEGHOST=1; G3C.celReg()' (spøkelsets trykk i lydsporet) og PRE='G3C.celShort(1)' (den korte utgaven) */
  /* bui.js kaller denne før filmen hentes: det andre forsøket på raidet får den korte utgaven */
  X.pre = (id, B) => { if (+id !== 251) return; const sh = B && B.mode === 'raid' && !B.show && typeof S !== 'undefined' && S && S.raid && S.raid.tries > 0 ? 1 : 0; if (sh !== MODE.short) { MODE.short = sh; regFilm(); } };

  /* ---------- Arenaen i kampen ('c3:251a'): lysningen slik filmen sluttet, med alt spilleren fikk til å gro. Celebi svever til høyre, med åpen skog og dis bak, og din
     Pokémon står på skogbunnen. Jo mer som grodde, jo tettere står skogen, og jo sterkere lyser Celebi over den. ---------- */
  if (typeof ARENA !== 'undefined' && G3D.src) ARENA.def(251, { yh: 196, use: [], pose: { cz: 1.1, k: 0.93, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#5a8a4a'); gr.addColorStop(0.6, '#a8c070'); gr.addColorStop(1, '#d8dc90'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#4a7a3a'); gf.addColorStop(1, '#2a4a26'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Synthesis']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(251, { home: HOME, foe: FOE, me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: CAMB[6], cp: CAMB.slice(0, 3), kq: 0.02, tg: CAMB.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT - 0.45 : -1, zap = fa >= 0 ? Math.exp(-fa * 1.6) : 0;
      S.q = null; stage(S, t, 1); growAt(S, MODE.short ? Q.DEMO - 0.05 : 1e6, 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.WG.forEach(m => { m.visible = false; }); S.LW.forEach(m => { m.visible = false; }); S.rib.visible = false;
      S.LU.uCg.value.z = (S.glow || 0) * 1.5 + 0.6 * zap + 0.5 * rg; S.LU.uWd.value.z = 0.02 + 0.03 * rg + 0.06 * zap; S.rg = rg; S.zap = zap; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, zap = S3.zap || 0, g = S3.glow || 0, pu = 0.5 + 0.5 * sin(TAU * As.t / 4.6);
      C.lightSet({ amb: C.blend('#dfe8d0', '#e8f0c8', rg), sat: 1.06, lift: '#06100a', lights: [{ col: '#fff0b0', a: 0.14 + 0.05 * pu + 0.2 * zap, h: 0.55, top: 1 }, { col: '#b8ff80', a: 0.1 * g + 0.12 * rg + 0.2 * zap, h: 0.4 }], rim: [{ col: '#fff4c0', dx: ASJ ? 0.6 : -0.6, dy: ASJ ? 0.8 : -0.8, a: 0.8 }, { col: '#b8ff80', dx: ASJ ? -0.5 : 0.5, dy: ASJ ? -0.6 : 0.6, a: 0.2 + 0.4 * g }],
        me: { amb: '#d4dcc8', sat: 1.02, lights: [{ col: '#fff0b0', a: 0.12, h: 0.6, top: 1 }], rim: [{ col: '#fff4c0', dx: ASJ ? 0.6 : -0.6, dy: ASJ ? 0.8 : -0.8, a: 0.6 }] } });   /* asj (ka1): kantlyset fra sola bak ham til venstre (motlyset i skogen, SUN). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.me[0], As.me[1] - 3, 58 * As.mk, { a: 0.36, col: '#0c1a0c', sy: 0.2 });
      P.bloom = 0.2 + 0.12 * g + 0.15 * zap; P.bloomT = 0.78; P.vig = 0.14 + 0.1 * rg; P.vigc = '#04100a'; P.grain = 0.022; P.grade = { sat: 1.1, con: 1.02, exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 0.8 * zap; } });
})();
