'use strict';
/* Fokusdex – Jirachi i 3D (steg 5.4, bygget av Fable 11.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(385).
   v2 (11.12, Jazz: «søte små pokemons kan ha det mye mer lyst og koselig»): en lys stjernenatt, varmt lys fra kometen, lykter og en lysende krone av ønsker i treet.
   Jazz 11.12 etter å ha sett begge: «Likte v2 (den lyse bedre).» Denne er standarden. Den mørke v1 ligger bak nøkkelen G3D.alt[385] = 'mørk' (c3/385mork.js).
   'c3:385'  introen «Det første ønsket». Natt på en fjelltopp under tusenårskometen. Et gammelt, dødt tre er hengt fullt av ønskelapper, og blant dem henger en
             puppe av krystall, surret i sine egne bånd: Jirachi, som har sovet i tusen år. Noen har hengt opp et nytt ønske (spillerens eget fag). I søvne åpner
             det tredje øyet seg inne i krystallen, og han velger Doom Desire: en tråd av lys går til himmels, og en ny stjerne tennes. Den flytter seg ikke, den
             bare vokser: den er på vei rett hit. Dommen faller på hans eget skall og setter ham fri. Det første ønsket på tusen år er hans eget: å våkne.
             De gamle ønskene brenner opp og stiger som glør, og himmelen svarer med stjerneskudd. Så leser han det nye ønsket, velger skjebnen en gang til, og ser på oss.
   'c3:385a' arenaen i kampen: toppen slik filmen sluttet, med det svidde treet, sprekkene i steinen under ham og kometen bak.
   1 enhet = 1 m. Origo er punktet rett under Jirachi der han svever til slutt (og der puppen hang); steinen under ham har toppen på y = −0,27, og bakken rundt
   ligger på y ≈ −1,25 og faller utover. Kameraet i kampen ser mot −z. Jirachi er 0,45 m høy i filmen (0,3 m i Pokédex): lappene i treet er like lange som ham.
   KROPPEN: modellen (3DS) har ingen animasjoner. Roten flyttes og dreies direkte (han svever og står aldri), hodet, armene og føttene dreies i figurens egne akser
   (G3C.rig), de to lange båndene er en kjede av punkter med tyngde, luftmotstand og vind (regnet fra filmens tid i faste steg), og lappene på hodet henger i verden.
   Det tredje øyet er modellens egen tekstur (BodyB1 har tre ruter: lukket, halvåpent, åpent), flyttet med UV.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/jirachi/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], bump = (t, a, b, c, d) => sm5((t - a) / (b - a)) * (1 - sm5((t - c) / (d - c)));
  const alt = () => String((G3D.alt && G3D.alt[385]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  /* Lagringen (game.js, S.fag): finnes ikke i filmverkstedet. Leses her, før S blir navnet på scenen lenger nede. */
  const SAVE = () => { try { return typeof S !== 'undefined' && S ? S : null; } catch (_) { return null; } };

  /* ---------- TIDENE: én tabell. Filmens klokke starter PRE sekunder før kamplåta (def.at = −PRE): forspillet har bare stedets egne lyder.
     SONG er tidene i låta (work/raids3d/jirachi/laata_kart.json). Låta er flat, så de få slagene som finnes, bærer hendelsene: første tone, bassen inn og 10,26. ---------- */
  const PRE = 12.0, s2t = s => PRE + s;
  const SONG = { NOTE: 0.25, BASS: 2.55, M1: 3.72, M2: 4.18, CUT: 5.39, R1: 7.83, R2: 8.59, HIT: 10.26 };
  const Q = { LINE: 1.0, SLIT: 5.9, THREAD: 7.3, BORN: 10.3, NOTE: s2t(SONG.NOTE), BASS: s2t(SONG.BASS), M1: s2t(SONG.M1), M2: s2t(SONG.M2), CLOSE: s2t(SONG.CUT), R1: s2t(SONG.R1), R2: s2t(SONG.R2),
    DARK: s2t(SONG.HIT) - 0.7, HIT: s2t(SONG.HIT), WIDE: s2t(SONG.HIT) + 0.56, DRAIN: s2t(SONG.HIT) + 1.75, LOW: s2t(SONG.HIT) + 2.5, FREE: 26.6, UNW: 27.2, TAG: 31.4, EYE3: 33.0, POSE: 33.5, THR2: 34.7, BORN2: 35.9, LAST: 37.0, EYES: 37.5, CRY: 38.2, NAME: 38.4 };
  Q.LEN = Q.NAME + 1.6;

  /* ---------- MÅLENE ---------- */
  const SC = 0.6;                                   /* figurens skala: modellens 0,75 enheter blir 0,45 m */
  const CRY = [0, 0.3, 0], CRH = 0.5, CSC = 1.5;             /* puppens midte og halve høyde */
  const ROCKY = -0.27, GY0 = -1.25;                 /* toppen av steinen under ham · bakken rundt */
  const el2 = (az, el) => { const a = az * RAD, e = el * RAD; return [sin(a) * cos(e), sin(e), -cos(a) * cos(e)]; };   /* retning på himmelen: asimut (0 = mot −z, pluss mot høyre) og høyde i grader */
  const CMD = el2(-3, 14.5);                       /* kometen: lavt over kammen, til venstre for ham sett fra kampens kamera. Den står stille (REGLER del 4) */
  const DSD = el2(-5, 44);                          /* dommens stjerne: herfra kommer strålen, skrått ned */
  const WIND0 = nrm([0.94, 0, 0.34]);               /* vinden over toppen */
  /* bakken: en kolle som faller utover, med rygger og søkk. Samme regning i GLSL (GYG), så gress, lapper og skår lander på den */
  const gy = (x, z) => GY0 - 0.012 * (x * x + z * z) + 0.16 * sin(x * 0.55 + 1.3) * cos(z * 0.47 - 0.6) + 0.07 * sin(x * 1.7 + z * 1.3) + 0.05 * cos(z * 2.3 - x * 0.9);
  const GYG = `float gy(vec2 p){ return ${GY0.toFixed(3)} - .012 * dot(p, p) + .16 * sin(p.x * .55 + 1.3) * cos(p.y * .47 - .6) + .07 * sin(p.x * 1.7 + p.y * 1.3) + .05 * cos(p.y * 2.3 - p.x * .9); }\n`;
  const V3S = a => `vec3(${a.map(v => v.toFixed(4)).join(', ')})`;

  /* ---------- Skyggeleggerne. Alt rundt figuren tegnes mykt i full oppløsning, og alt har de samme lysene (LG): kometen bak (kald kant), det tredje øyet
     (et punktlys i blågrønt og gull) og dommen (fiolett, skrått ovenfra, med en lyspøl rundt strålens akse). Ingen flate er lys uten at ett av dem er grunnen. ---------- */
  const NZ = `float hh1(float q){ return fract(sin(q * 127.1 + 3.7) * 43758.5453); }
float vn1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float n = i.x + i.y * 57.; return mix(mix(hh1(n), hh1(n + 1.), f.x), mix(hh1(n + 57.), hh1(n + 58.), f.x), f.y); }\n`;
  const LG = `uniform vec3 uCmD, uCmC, uAmb, uEyeC, uDmD, uDmP, uDmC, uLnC; uniform vec4 uEye, uDm; uniform vec4 uLn[6];
/* lyset på en flate: base = stoffets farge, N = flatens normal, tr = hvor mye lys som går gjennom (papir, gress) */
vec3 lys(vec3 base, vec3 N, vec3 w, float tr){
  float cm = max(dot(N, uCmD), 0.) + tr * max(dot(-N, uCmD), 0.);
  vec3 c = base * (uAmb * (.6 + .4 * N.y) + uCmC * cm);
  vec3 le = uEye.xyz - w; float de = dot(le, le); le = normalize(le);
  c += base * uEyeC * uEye.w * (max(dot(N, le), 0.) + tr * max(dot(-N, le), 0.) + .08) / (1. + de * 2.2);
  vec3 q = w - uDmP; float ax = dot(q, uDmD), rho = length(q - uDmD * ax);
  float dm = max(dot(N, uDmD), 0.) + tr * max(dot(-N, uDmD), 0.) + .06;
  c += base * uDmC * (uDm.x * dm + uDm.y * (dm + .5) * exp(-rho * rho * .16));
  c += base * uDmC * uDm.z * (.55 - .45 * N.y) / (1. + dot(q, q) * .1);                                   /* gløden nedenfra fra sprekkene etter nedslaget */
  for (int i = 0; i < 6; i++) { vec3 l = uLn[i].xyz - w; float d2 = dot(l, l); l = normalize(l); c += base * uLnC * uLn[i].w * (max(dot(N, l), 0.) + tr * max(dot(-N, l), 0.) + .18) / (1. + d2 * 1.3); }   /* lyktene i treet */
  return c; }\n`;

  /* Himmelen: natt over fjellene. Nesten svart, med tre lag stjerner (mange svake, få sterke; de blinker bare lavt, gjennom lufta), melkeveien som et svakt bånd,
     kometen med to haler bort fra sola (en rett og blå av ioner, en krum og blek av støv), fjellkammer langt nede og skydekket under oss.
     Stjerneskuddene er streker som farer (0,3–1 s) og et grønt etterlys som blir hengende i sekunder (uMa, uMb, uMk: start og tid, slutt og varighet, styrke).
     Dommens stjerne (uDs retningen, uDk = styrke, størrelse, ringer 0–3, fiolett): et punkt som vokser til en skive med fire tagger og ringer av tegn. */
  const NMET = 12;
  const SKYF = `varying vec3 vW; uniform vec3 uCm, uCu, uCv, uDs, uDu, uDv; uniform vec4 uDk, uSk; uniform vec4 uMa[${NMET}], uMb[${NMET}]; uniform float uMk[${NMET}];
${CO}
vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
vec3 stars(vec3 d, float N, float thr, float sz, float sd, float tw){ vec3 q = d * N, i = floor(q), f = fract(q), h = h3(i + sd);
  float m = h.x, on = step(thr, m), r = length(f - (.3 + .4 * h3(i + sd + 9.))), k = (m - thr) / (1. - thr);
  float b = on * smoothstep(sz, sz * .35, r) * (.3 + .7 * k * k);
  b *= 1. + tw * sin(uTime * (3. + 5. * h.y) + h.z * 40.);
  return mix(vec3(1., .78, .6), vec3(.7, .82, 1.), h.z) * b; }
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, az = atan(d.x, -d.z);
  float low = 1. - smoothstep(.03, .32, h);
  /* en lys stjernenatt: dyp blå øverst, lysere blågrønn lenger ned, og et varmt skjær lavt på himmelen der kometen står */
  vec3 c = mix(vec3(.2, .3, .46), vec3(.075, .13, .31), smoothstep(-.02, .3, h)); c = mix(c, vec3(.03, .05, .16), smoothstep(.22, .85, h));
  { float dq = az - atan(uCm.x, -uCm.z); dq = atan(sin(dq), cos(dq)); c += vec3(.52, .3, .2) * exp(-dq * dq * 1.6) * exp(-pow(max(h, 0.) / .2, 1.4)) * .75 * uSk.y; }
  c *= uSk.w;
  /* melkeveien: et bånd på skrå over himmelen, med mørke støvfelt */
  { vec3 mn = normalize(vec3(.41, .78, .48)); float b = dot(d, mn), band = exp(-b * b * 7.), hue = fbm(d.xy * 1.7 + 2.), cl = fbm(d.xz * 3.1 + d.y * 2.3 + 4.), du = smoothstep(.42, .7, fbm(d.zx * 6.3 + 9.));
    c += mix(vec3(.3, .16, .42), vec3(.1, .34, .42), hue) * .8 * band * (.3 + 1.2 * cl) * (1. - .7 * du) * smoothstep(.02, .3, h) * uSk.x; }
  float tw = .35 * low, hz = smoothstep(.0, .12, h);
  vec3 st = stars(d, 64., .87, .15, 1., tw) * 3.4 + stars(d, 120., .9, .2, 5., tw) * 1.8 + stars(d, 210., .92, .3, 11., tw) * .9;
  c += st * hz * uSk.x;
  /* kometen: hodet, en smal blå ionehale rett bort fra sola, og en bred, krum støvhale */
  { float fr = dot(d, uCm); if (fr > .5) { vec2 p = vec2(dot(d, uCu), dot(d, uCv)); float r = length(p);
      vec3 cm = vec3(1., .96, .82) * exp(-r * r / 2.6e-5) * 2.4 + vec3(1., .66, .36) * exp(-r / .016) * .42 + vec3(1., .9, .7) * (exp(-abs(p.x) / .012) * exp(-p.y * p.y / 2e-6) + exp(-abs(p.y) / .012) * exp(-p.x * p.x / 2e-6)) * .5;
      vec2 ti = normalize(vec2(-.5, 1.)); float a = dot(p, ti), b = dot(p, vec2(ti.y, -ti.x));
      float wi = .004 + .026 * a, ion = smoothstep(0., .012, a) * exp(-a / .22) * exp(-b * b / (wi * wi)) * (.6 + .4 * vn(vec2(b / wi * 2.2, a * 30. - uTime * .05)));
      cm += vec3(.3, .5, 1.) * ion * 1.;
      vec2 td = normalize(vec2(-.95, .7)); float a2 = dot(p, td), b2 = dot(p, vec2(td.y, -td.x)) - 1.3 * a2 * a2;
      float wd = .008 + .12 * a2, dust = smoothstep(0., .01, a2) * exp(-a2 / .3) * exp(-b2 * b2 / (wd * wd)) * (.55 + .45 * vn(vec2(b2 / wd * 3. + 7., a2 * 16.)));
      cm += vec3(1., .8, .5) * dust * .8;
      c += cm * uSk.y * smoothstep(.0, .05, h); } }
  /* stjerneskuddene */
  for (int i = 0; i < ${NMET}; i++) { float k = uMk[i]; if (k <= 0.) continue; float dur = uMb[i].w, u = (uTime - uMa[i].w) / dur; if (u < 0. || u > 1. + 3.2 / dur) continue;
    vec3 A = uMa[i].xyz, AB = uMb[i].xyz - A; float hd = min(u, 1.), tl = max(0., hd - .4), L2 = dot(AB, AB);
    float s = clamp((dot(d - A, AB) / L2 - tl) / max(hd - tl, 1e-4), 0., 1.), ds = length(d - (A + AB * mix(tl, hd, s)));
    float live = u < 1. ? 1. : exp(-(u - 1.) * dur / .07);
    c += mix(vec3(.6, 1., .8), vec3(1., .96, .9), s) * (exp(-ds * ds / 7e-6) * s * s * 1.7 + exp(-ds * ds / 7e-5) * s * s * s * .3) * k * live;
    float s2 = clamp(dot(d - A, AB) / L2, 0., hd), wob = .0012 * sin(s2 * 60. + float(i) * 2.1) * (u - s2) * dur, d2 = length(d - (A + AB * s2)) + wob, ag = (u - s2) * dur;
    c += vec3(.22, .85, .42) * exp(-d2 * d2 / 1.1e-5) * exp(-ag / .9) * step(.03, ag) * k * .3 * smoothstep(0., .15, s2); }
  /* dommens stjerne */
  if (uDk.x > 0.) { float fr = dot(d, uDs); if (fr > .7) { vec2 p = vec2(dot(d, uDu), dot(d, uDv)); float r = length(p), sz = uDk.y, an = atan(p.y, p.x);
      float core = exp(-r * r / (sz * sz * .09)), sp = exp(-abs(p.x) / (sz * 2.6)) * exp(-p.y * p.y / (sz * sz * .012)) + exp(-abs(p.y) / (sz * 2.6)) * exp(-p.x * p.x / (sz * sz * .012));
      vec2 pd = vec2(p.x + p.y, p.x - p.y) * .7071; float sp2 = exp(-abs(pd.x) / (sz * 1.1)) * exp(-pd.y * pd.y / (sz * sz * .008)) + exp(-abs(pd.y) / (sz * 1.1)) * exp(-pd.x * pd.x / (sz * sz * .008));
      vec3 dc = vec3(1., .95, 1.) * core * 1.6 + mix(vec3(.8, .78, 1.), vec3(.62, .4, 1.), uDk.w) * (sp * .7 + sp2 * .28) + vec3(.34, .16, .82) * exp(-r / (sz * 1.5)) * .34 * uDk.w;
      for (int j = 0; j < 3; j++) { float on = clamp(uDk.z - float(j), 0., 1.); if (on <= 0.) continue; float R = sz * (2.4 + 1.5 * float(j)), w = sz * .05 + .0009, n = 9. + 7. * float(j), rot = uTime * (.25 - .2 * float(j)) * (j == 1 ? -1. : 1.);
        float ring = exp(-pow((r - R * (2. - on)) / w, 2.)), dash = smoothstep(.12, .2, abs(fract(an * n / 6.2832 + rot) - .5)), tick = exp(-pow((r - R * 1.09) / (w * 3.), 2.)) * step(.42, abs(fract(an * n / 6.2832 + rot) - .5));
        dc += vec3(.56, .36, 1.) * (ring * dash + tick * .6) * on * .55; }
      c += dc * uDk.x; } }
  /* fjellkammene langt nede, og skydekket under oss */
  { float r1 = .012 + .05 * fbm(vec2(az * 2.3, 1.)) + .014 * fbm(vec2(az * 11., 3.)), r2 = -.03 + .075 * fbm(vec2(az * 3.7 + 5., 7.)) + .012 * fbm(vec2(az * 17., 2.));
    c = mix(c, (vec3(.085, .12, .24) + vec3(.06, .07, .1) * smoothstep(r1 - .03, r1, h)) * uSk.w, smoothstep(r1 + .002, r1 - .002, h));
    c = mix(c, vec3(.045, .07, .15) * uSk.w, smoothstep(r2 + .002, r2 - .002, h));
    if (h < -.015) { vec2 q = d.xz / max(-h, .02) * .11; float cl = fbm(q + vec2(uTime * .004, 0.)), da = az - atan(uCm.x, -uCm.z);
      vec3 sea = (vec3(.1, .15, .28) + vec3(.1, .13, .2) * smoothstep(.35, .8, cl)) * uSk.w + vec3(.5, .34, .22) * exp(-da * da * 8.) * smoothstep(.3, .75, cl) * exp(h * 7.) * uSk.y;
      c = mix(c, sea, smoothstep(-.015, -.06, h) * smoothstep(r2 - .002, r2 - .03, h)); } }
  c *= uSk.z;
  gl_FragColor = vec4(c, 1.); }`;

  /* Bakken: mørk skifer med grus, lav og rim på det som vender opp (rimet fanger kometen som små glimt). Der dommen slo ned (uDmP): sot i stråler ut fra
     nedslaget og sprekker av lys som brer seg (uCk = radius, varme 0–1, sot 0–1) og kjøles til svake årer. */
  const GRF = `varying vec3 vW, vN; uniform vec4 uCk;
${CO}
${LG}
void main(){ vec3 Ng = normalize(vN); vec2 w = vW.xz; float dc = length(cameraPosition - vW), lod = 1. - smoothstep(12., 38., dc);
  float n1 = fbm(w * .55 + 3.), n2 = fbm(w * 2.6 + 11.), n3 = vn(w * 9.), e = .07;
  float hx = fbm((w + vec2(e, 0.)) * 2.6 + 11.) - n2, hz = fbm((w + vec2(0., e)) * 2.6 + 11.) - n2;
  vec3 N = normalize(Ng - vec3(hx, 0., hz) * 2.4 * lod);
  vec3 base = mix(vec3(.1, .13, .1), vec3(.21, .22, .17), smoothstep(.3, .7, n1)) * (.7 + .6 * n2);
  base = mix(base, vec3(.1, .2, .09), smoothstep(.42, .68, fbm(w * .9 + 20.)) * .75);
  vec3 v = voro(w * 1.4 + n1 * 1.5); base *= 1. - .55 * (1. - smoothstep(.02, .07, v.y - v.x)) * lod;
  float frost = smoothstep(.55, .8, n3 * .5 + n2 * .6) * smoothstep(.8, .97, N.y); base = mix(base, vec3(.4, .45, .54), frost * .22);
  vec2 q = w - uDmP.xz; float r = length(q), an = atan(q.y, q.x);
  if (uCk.z > 0.) { float rays = pow(abs(sin(an * 6.5 + vn(vec2(r * .8, an * 2.)) * 3.)), 3.); base *= 1. - uCk.z * .8 * exp(-r * .5) * (.45 + .55 * rays); }
  vec3 c = lys(base, N, vW, 0.), V = normalize(cameraPosition - vW);
  c += uCmC * pow(max(dot(reflect(-uCmD, N), V), 0.), 24.) * (.2 + 1.3 * frost) * lod;
  if (uCk.x > 0.) { vec3 v2 = voro(q * 1.5 + (vec2(vn(q * 1.3), vn(q * 1.3 + 7.)) - .5) * 1.2); float e2 = v2.y - v2.x;
    float front = step(r + (vn(q * 1.1) - .5) * 1.4, uCk.x), reach = 1. - smoothstep(uCk.x * .45, uCk.x, r), edge = step(uCk.x - .35, r + (vn(q * 1.1) - .5) * 1.4) * front;
    float ln = (1. - smoothstep(0., .03, e2)) * front, hl = (1. - smoothstep(0., .17, e2)) * front;
    vec3 hot = mix(vec3(.26, .07, .55), vec3(.95, .86, 1.), uCk.y * reach);
    c += hot * (ln * (.16 + 1.5 * uCk.y * (.35 + .65 * reach)) + hl * .14 * uCk.y) * (1. - smoothstep(4., 9., r)) + vec3(.8, .7, 1.) * edge * ln * uCk.y; }
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;

  /* Stein og ved: uOb = (0 stein | 1 ved, svidd 0–1, hvor ru, 0). Veden er gammel og grå, med fibre langs greina. Svidd ved er nesten svart, med årer som gløder
     nærmest nedslaget (uCk som bakken). Kanten mot kometen er smal og kald: det er den som tegner treet mot himmelen. */
  const OBF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform vec4 uOb, uCk;
${CO}
${LG}
void main(){ vec3 Ns = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) Ns = -Ns;
  vec3 p = vW * (uOb.x > .5 ? vec3(7., 1.4, 7.) : vec3(1.7)); float n1 = vn3(p), n2 = vn3(p * 3.1 + 5.), n3 = vn3(vW * 11.), e = .06;
  vec3 g = vec3(vn3(p + vec3(e, 0., 0.)) - n1, vn3(p + vec3(0., e, 0.)) - n1, vn3(p + vec3(0., 0., e)) - n1) / e; g -= Ns * dot(Ns, g);
  vec3 N = normalize(Ns - g * .3 * uOb.z), base = uC * (.55 + .7 * n1) * (.8 + .4 * n2);
  if (uOb.x > .5) { float fib = smoothstep(.3, .7, vn(vec2(vUv.x * 19., vUv.y * 2.2))); base *= .62 + .6 * fib; base = mix(base, base * 1.5 + .012, smoothstep(.62, .9, n3) * .5); }
  else { float frost = smoothstep(.5, .8, n3 * .6 + n2 * .5) * smoothstep(.72, .95, N.y); base = mix(base, vec3(.4, .45, .54), frost * .45); }
  float r3 = distance(vW, uDmP), ch = uOb.y * (1. - smoothstep(1.4, 5., r3)); base = mix(base, vec3(.012, .01, .013), ch * .88);
  vec3 c = lys(base, N, vW, 0.); float rim = pow(1. - max(dot(N, V), 0.), 3.);
  c += uCmC * rim * (dot(N, uCmD) * .5 + .5) * .55 * (1. - .6 * ch) + uDmC * rim * uDm.x * .35;
  if (uCk.x > 0.) { vec2 q = vec2(vW.x + vW.z * .6, vW.y * 1.3 + vW.z * .4) * 2.4; vec3 v2 = voro(q + n1); float e2 = v2.y - v2.x, front = step(r3 + (n2 - .5) * .8, uCk.x * .7);
    c += mix(vec3(.26, .07, .55), vec3(.95, .86, 1.), uCk.y) * (1. - smoothstep(0., .045, e2)) * front * (.12 + 1.2 * uCk.y) * (1. - smoothstep(.9, 3., r3)); }
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;

  /* Ønskelappene: papirremser som henger i hver sin tråd. De svaier i vinden (uWind: retning x og z, styrke), dras mot et punkt (uPull: puppen), står stille i lufta
     når tiden holdes (uTw er lappenes egen tid), og rives løs av dommen (uBl: nedslaget og sekunder siden): de nærmeste fyker, tumler og daler som papir, og noen brenner
     fra kanten (aF.y). Papiret slipper lys gjennom: en lapp foran kometen eller øyet lyser svakt. aR = (frø, dreining, størrelse, slag: 0 gammel, 1 blågrønn, 2 blek). */
  const TGV = `attribute vec4 aA, aR, aF; uniform vec4 uWind, uPull, uBl; uniform float uTw; varying vec3 vW, vN; varying vec4 vT;
${NZ}${GYG}
vec3 rotv(vec3 p, vec3 ax, float a){ return p * cos(a) + cross(ax, p) * sin(a) + ax * dot(ax, p) * (1. - cos(a)); }
void main(){ float s = -position.y, x = position.x, sd = aR.x, W = .052 * aR.z, L = .26 * aR.z, tf = uTw;
  vec3 an = aA.xyz, wd = vec3(uWind.x, 0., uWind.y), dn = vec3(0., -1., 0.);
  float ws = uWind.z * (.55 + .9 * vn1(vec2(tf * .4 + sd * 7., an.x * .4 + tf * .15))), la = clamp(ws * 1.1, 0., 1.35) * pow(s, .6);
  float fl = sin(tf * (5. + 4. * sd) + s * 4.2 + sd * 40.) * (.05 + .28 * min(ws, 1.2)) * s;
  vec3 dir = normalize(dn * cos(la) + wd * sin(la)), d0 = normalize(dn + wd * ws * .25);
  vec3 pd = normalize(uPull.xyz - an); float pk = uPull.w * (.35 + .65 * s); dir = normalize(mix(dir, pd, pk)); d0 = normalize(mix(d0, pd, uPull.w * .3));
  vec3 c = an + d0 * aA.w + normalize(mix(d0, dir, .5)) * L * s;
  float tw = aR.y + fl * 3. + s * .7 * sin(tf * 1.3 + sd * 9.) + uPull.w * 1.5 * sd;
  vec3 a2 = vec3(cos(tw), 0., sin(tw)), side = normalize(cross(dir, a2)), nr = normalize(cross(side, dir));
  vec3 p = c + side * x * W + nr * fl * L * .45, ph = p; float burn = -1., tr = uBl.w - aF.x;
  if (uBl.w >= 0. && aF.x < 90. && tr > 0.) { vec3 c0 = an + dn * (aA.w + L * .5), bd = normalize(c0 - uBl.xyz + vec3(0., .5, 0.));
    float v0 = aF.w / (1. + distance(c0, uBl.xyz) * .22), f = (1. - exp(-2.2 * tr)) / 2.2;
    vec3 cc = c0 + bd * v0 * f + wd * tr * .55 + vec3(sin(tr * 2.1 + sd * 30.), 0., cos(tr * 1.7 + sd * 12.)) * .3 * min(tr, 1.5);
    cc.y += -.62 * tr + .5 * (1. - exp(-tr * 1.2)) + .12 * sin(tr * 3.1 + sd * 20.) * min(tr, 1.);
    float g = gy(cc.xz) + .02, lf = 1. - smoothstep(0., .25, cc.y - g); cc.y = max(cc.y, g);
    vec3 ax = normalize(vec3(sin(sd * 50.), .4, cos(sd * 31.))); float ang = ((5. + 7. * fract(sd * 7.3)) * (1. - exp(-tr * .5)) * 2. + 1.3 * tr) * (1. - lf) + sd * 6.;
    vec3 lo = vec3(x * W, (.5 - s) * L, (s - .5) * (s - .5) * L * .7 * sin(tr * 5. + sd * 9.) * (1. - lf));
    p = cc + mix(rotv(lo, ax, ang), vec3(lo.x, 0., lo.y), lf); nr = normalize(mix(rotv(vec3(0., 0., 1.), ax, ang), vec3(0., 1., 0.), lf));
    p = mix(ph, p, smoothstep(0., .07, tr));
    if (aF.y > .5) burn = (tr - .1) / (.7 + 1.6 * fract(sd * 3.7)); }
  vW = p; vN = nr; vT = vec4(s, x, sd + aR.w * 4., burn); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const TGF = `varying vec3 vW, vN; varying vec4 vT; uniform float uTgE;
${CO}
${LG}
void main(){ float s = vT.x, x = vT.y, kind = floor(vT.z / 4. + .01), sd = vT.z - kind * 4., burn = vT.w;
  float old = kind < .5 ? 1. : kind < 1.5 ? .55 : .25;
  if (s > 1. - .22 * old * vn(vec2(x * 9. + sd * 30., sd * 9.))) discard;                              /* revnet nederst */
  float em = 0.; if (burn > 0.) { float fr = burn * 1.25 - (1. - s) * .9 - vn(vec2(x * 7., s * 9.) + sd * 11.) * .3; if (fr > .16) discard; em = smoothstep(-.06, .14, fr); }
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  float hc = fract(sd * 5.37 + kind * .31); vec3 base = hc < .3 ? vec3(.86, .78, .6) : hc < .48 ? vec3(.84, .46, .5) : hc < .68 ? vec3(.3, .7, .66) : hc < .86 ? vec3(.92, .72, .3) : vec3(.62, .52, .84);
  base *= .65 + .5 * vn(vec2(x * 3. + sd * 5., s * 5.)); base *= 1. - .35 * old * smoothstep(.25, .5, abs(x));
  float row = fract(s * 8.5 - .3), ink = step(.3, row) * step(row, .72) * step(vn(vec2(floor(s * 8.5 - .3) * 7.3 + sd * 50., x * 7.)), .52) * step(abs(x), .3) * step(.08, s) * step(s, .8);
  base *= 1. - .6 * ink * (1. - .5 * old);
  base = mix(base, vec3(.015, .012, .01), smoothstep(-.5, 0., em - .5) * step(0., burn));
  vec3 c = lys(base, N, vW, .7) + base * uTgE * (.75 + .5 * vn(vec2(x * 4. + sd * 9., s * 6.))) + vec3(1., .42, .1) * em * em * 1.6 + vec3(1., .8, .5) * smoothstep(.7, 1., em) * .8;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;

  /* Spillerens lapp: nytt, lyst papir med ønsket skrevet på (teksturen tegnes i make). Den flyttes som et eget stykke (JS), blafrer i seg selv (uHt = utslag, vridning),
     og går opp i lys nedenfra når ønsket tas (uDis). */
  const HTV = `uniform vec4 uHt; varying vec3 vW, vN; varying vec2 vUv;
void main(){ float s = -position.y * 4.; vUv = uv; vec3 p = position; float fl = sin(uHt.z * 6.1 + s * 4.6) * uHt.x * s + sin(uHt.z * 3.3 + s * 2.2 + 1.) * uHt.x * .6 * s;
  p.z += fl; float tw = uHt.y * s * sin(uHt.z * 1.7 + .6), cx = cos(tw), sx = sin(tw); p.xz = vec2(p.x * cx - p.z * sx, p.x * sx + p.z * cx);
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(-sx - cos(uHt.z * 6.1 + s * 4.6) * uHt.x * 2., 0., cx)); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const HTF = `varying vec3 vW, vN; varying vec2 vUv; uniform sampler2D uTx; uniform vec4 uHd;
${CO}
${LG}
void main(){ float s = 1. - vUv.y, fr = uHd.x * 1.35 - (1. - s) - vn(vUv * vec2(9., 14.)) * .3; if (uHd.x > 0. && fr > .05) discard;
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float back = step(dot(N, V), 0.); if (back > .5) N = -N;
  vec2 uv = vec2(mix(vUv.x, 1. - vUv.x, back), vUv.y); vec4 tx = texture2D(uTx, uv);
  vec3 base = tx.rgb * (.92 + .16 * vn(vUv * vec2(6., 15.))) * mix(1., .72, back);
  vec3 c = lys(base, N, vW, .85) * uHd.y; float edge = uHd.x > 0. ? smoothstep(-.12, .05, fr) : 0.;
  c += vec3(.5, 1., .9) * edge * edge * 1.8 + base * vec3(.3, .9, .8) * uHd.z;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;

  /* Puppen: røykfarget krystall i fasetter. Kanten og ett glimt fra kometen, lyset inni (uCr.x: det tredje øyet som en loddrett spalte, sett gjennom slipt glass:
     hver fasett bryter bildet av den), pusten (uCr.w) og sprekker av lys som brer seg fra midten (uCr.y radius, uCr.z styrke). Skårene (SHV) er samme stoff. */
  const CRB = `vec3 kryst(vec3 N, vec3 V, vec3 w, vec3 o, vec4 cr){ float f = h21(floor(N.xy * 7. + .5) + floor(N.z * 7. + .5) * 3.3), fres = pow(1. - max(dot(N, V), 0.), 2.5);
  vec3 c = lys(vec3(.05, .066, .1) * (.6 + .8 * f), N, w, .5);
  c += uCmC * (fres * (.3 + .6 * max(dot(N, uCmD), 0.)) + pow(max(dot(reflect(-uCmD, N), V), 0.), 40.) * 2.2) + uCmC * pow(max(dot(-V, uCmD), 0.), 5.) * (.1 + .5 * f);
  c += uDmC * uDm.x * (fres * .7 + pow(max(dot(reflect(-uDmD, N), V), 0.), 18.) * 2.5);
  vec3 rd = refract(-V, N, .7); float tt = -dot(o.xz, rd.xz) / max(dot(rd.xz, rd.xz), 1e-4); vec3 pc = o + rd * tt; float dax = length(pc.xz), hy = pc.y - .02;
  c *= 1. - .8 * exp(-dax * dax / .03) * exp(-hy * hy / .1) * step(.001, cr.x + cr.w);                    /* kroppen inni: en mørk skygge bak spalten */
  c += (vec3(.3, 1., .88) * exp(-dax * dax / .0009) * exp(-hy * hy / .028) * 2.2 + vec3(1., .78, .36) * exp(-dax * dax / .012) * exp(-hy * hy / .06) * .26) * cr.x;
  c += vec3(.06, .22, .21) * cr.w * exp(-dax * dax / .06) * exp(-hy * hy / .16);
  return c; }\n`;
  const CRF = `varying vec3 vW, vN, vO; uniform vec4 uCr;
${CO}
${LG}
${CRB}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  vec3 c = kryst(N, V, vW, vO, uCr);
  if (uCr.y > 0.) { vec2 q = vec2(atan(vO.x, vO.z) * 1.6, vO.y * 6.); q += (vec2(vn(q * 2.1), vn(q * 2.1 + 7.)) - .5) * .7; vec3 v = voro(q); float e = v.y - v.x;
    float front = step(abs(vO.y - .02) * 1.6 + (vn(q * 1.7) - .5) * .5, uCr.y);
    c += vec3(.72, 1., .95) * (1. - smoothstep(0., .055, e)) * front * uCr.z + vec3(.2, .7, .65) * (1. - smoothstep(0., .26, e)) * front * uCr.z * .22; }
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  const SHV = `attribute vec4 aP, aV, aS; uniform float uTh; uniform vec3 uC0; varying vec3 vW, vO; varying float vG;
${GYG}
vec3 rotv(vec3 p, vec3 ax, float a){ return p * cos(a) + cross(ax, p) * sin(a) + ax * dot(ax, p) * (1. - cos(a)); }
void main(){ float a = uTh - aS.w, on = step(0., a); a = max(a, 0.); float f = (1. - exp(-1.3 * a)) / 1.3;
  vec3 c = uC0 + aP.xyz + vec3(aV.x, 0., aV.z) * f + vec3(0., aV.y * a - 4.9 * a * a, 0.); float g = gy(c.xz) + aP.w * .35; c.y = max(c.y, g);
  vec3 p = rotv(position * aP.w * on, normalize(aS.xyz), aV.w * (1. - exp(-1.6 * a)) / 1.6 + aS.x * 9.);
  vW = c + p; vO = position * aP.w; vG = exp(-a * .9); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const SHF = `varying vec3 vW, vO; varying float vG;
${CO}
${LG}
${CRB}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  float ff = h21(floor(N.xy * 7. + .5) + floor(N.z * 7. + .5) * 3.3); vec3 c = kryst(N, V, vW, vO * .3, vec4(0.)) * (.3 + 1.5 * ff) + vec3(.3, .95, .85) * vG * (.08 + .4 * pow(1. - max(dot(N, V), 0.), 2.)) * step(.5, ff);
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;

  /* Strålen (Doom Desire): et rør av lys langs dommens retning, hel i hele lengden fra første bilde. Kanten lyser og midten er mørk (sett utenfra), med tråder som
     renner nedover. Sett innenfra er det en tunnel av tråder mot stjernen. Den slukner ved at lyset renner ut ovenfra (uBk = styrke, fronten i meter, lengden, kjerne). */
  const BMF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec4 uBk;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float e = 1. - abs(dot(N, V)), y = vO.y * uBk.z;
  float n = vn(vec2(vUv.x * 30., y * .22 + uTime * 3.2)), n2 = vn(vec2(vUv.x * 11. + 3., y * .05 + uTime * 1.4));
  float fil = smoothstep(.66, .9, n) + .5 * smoothstep(.52, .85, n2), ins = gl_FrontFacing ? 1. : .07, I = (pow(e, 3.) * uBk.w * ins + fil * (.22 + .65 * e) * mix(1., .3, 1. - ins)) * uBk.x;
  I *= smoothstep(uBk.y, uBk.y - 5., y) * (1. - smoothstep(40., 330., y)) * smoothstep(-2., .5, y);
  gl_FragColor = vec4(mix(vec3(.3, .11, .86), vec3(.94, .88, 1.), clamp(fil * .75 + e * e * .28, 0., 1.)) * I, 0.); }`;

  /* Sløret: støv, røyk og dis som få, store flak med revnet omriss, mørk kjerne og lys på siden som vender mot lyset. De ruller og driver med vinden og kan dekke
     deler av figuren (FABLE.md, «Ankomsten»). aP = (plass, størrelse), aV = (fart, vekst), aS = (frø, fødsel, levetid, 0). uVc = fargen og tettheten. */
  const VLV = `attribute vec4 aP, aV, aS; uniform float uT0, uLoop, uTime; uniform vec3 uVw; varying vec2 vQ; varying vec3 vW, vS;
void main(){ float a = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = a / aS.z, am = max(a, 0.), f = (1. - exp(-1.4 * am)) / 1.4;
  vec3 c = aP.xyz + aV.xyz * f + uVw * am * .4 + vec3(0., .1 * am, 0.), r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float ro = aS.x * 6.28 + am * (.2 + .3 * aS.x) * (aS.x > .5 ? 1. : -1.), sz = aP.w * (1. + aV.w * f);
  vec2 p = vec2(position.x * cos(ro) - position.y * sin(ro), position.x * sin(ro) + position.y * cos(ro));
  vW = c + (r * p.x + u * p.y) * sz; vQ = p * 2.; vS = vec3(aS.x, k, 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); if (k < 0. || k > 1.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const VLF = `varying vec2 vQ; varying vec3 vW, vS; uniform vec4 uVc;
${CO}
${LG}
void main(){ float r = length(vQ); if (r > 1.) discard; float k = vS.y; vec2 q = vQ * 1.6 + vS.x * 31.;
  float n = fbm(q + vec2(0., -k * .9)), n2 = vn(q * 3.3 + 5.), body = smoothstep(.22, .7, n * 1.2 - r * r * .8 + .1);
  float a = body * smoothstep(0., .12, k) * (1. - smoothstep(.4, 1., k)) * uVc.w * (1. - fogK(vW) * .6); if (a < .004) discard;
  vec3 r3 = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u3 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), f3 = normalize(cameraPosition - vW);
  vec3 N = normalize(r3 * vQ.x + u3 * vQ.y + f3 * (.5 + .7 * (n - .5)));
  vec3 base = uVc.rgb * (.55 + .5 * n2) * (1. - .5 * smoothstep(.2, .9, body * (1. - r)));
  gl_FragColor = vec4(lys(base, N, vW, .6) * a, a); }`;

  /* Kornene: gnister, glør og krystallstøv som streker langs farten (ikke prikker): hvert korn tegnes fra der det var for et øyeblikk siden (uSh) til der det er.
     aP = (plass, tykkelse i meter), aV = (fart, slingring), aS = (frø, fødsel, levetid, 0). Fargen går gjennom tre trinn og dør. */
  const STV = `attribute vec4 aP, aV, aS; uniform float uT0, uLoop, uG, uKd, uSh, uPs, uTime; uniform vec3 uSw; varying float vK, vX, vY, vSd;
vec3 pa(float a){ float f = (1. - exp(-uKd * a)) / uKd; return aP.xyz + aV.xyz * f + vec3(0., -.5 * uG * a * a, 0.) + uSw * a + vec3(sin(a * 2.3 + aS.x * 40.), .3 * sin(a * 1.3 + aS.x * 17.), cos(a * 1.9 + aS.x * 23.)) * aV.w * min(a, 1.); }
void main(){ float a = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = a / aS.z; vK = k; vSd = aS.x; vX = position.x; vY = position.y + .5;
  vec4 c1 = projectionMatrix * viewMatrix * vec4(pa(max(a, 0.)), 1.), c0 = projectionMatrix * viewMatrix * vec4(pa(max(a - uSh, 0.)), 1.);
  vec2 res = vec2(256., 192.) * uPs, s1 = c1.xy / c1.w, s0 = c0.xy / max(c0.w, .01), dv = (s1 - s0) * res; float l = length(dv); vec2 dir = l > .01 ? dv / l : vec2(0., 1.);
  float wpx = clamp(aP.w * res.y * 2.4 / max(c1.w, .2), 1.1, 9.), ln = min(l, 90.) + wpx;
  vec2 off = dir * position.y * ln + vec2(-dir.y, dir.x) * position.x * wpx;
  gl_Position = vec4(((s1 + s0) * .5 + off / res) * c1.w, c1.z, c1.w); if (k < 0. || k > 1. || c1.w < .05) gl_Position = vec4(2., 2., 2., 1.); }`;
  const STF = `varying float vK, vX, vY, vSd; uniform vec3 uC0, uC1, uC2; uniform float uA;
void main(){ float x = abs(vX) * 2., a = (1. - x * x) * smoothstep(0., .5, vY) * (1. - smoothstep(.9, 1., vY)) * (1. - smoothstep(.55, 1., vK)) * smoothstep(0., .04, vK) * uA;
  vec3 c = mix(mix(uC0, uC1, smoothstep(0., .4, vK)), uC2, smoothstep(.4, 1., vK)); gl_FragColor = vec4(c * a * (.6 + .6 * fract(vSd * 7.7)), 0.); }`;

  /* Gresset: tørre strå som legger seg for vinden og slås flate av trykket fra nedslaget (en front som går utover, og et sug etter). aG = (x, z, høyde, frø). */
  const GSV = `attribute vec4 aG; uniform vec4 uWind, uBl; uniform float uTime; varying vec3 vW; varying float vH, vSd;
${NZ}${GYG}
void main(){ float s = position.y, sd = aG.w, h = aG.z, ya = sd * 6.2832; vec3 b = vec3(aG.x, gy(aG.xy), aG.y), side = vec3(cos(ya), 0., sin(ya));
  float ws = uWind.z * (.5 + 1. * vn1(vec2(uTime * .5 + b.x * .35, b.z * .35 + uTime * .2))), sway = sin(uTime * (2.2 + 1.5 * sd) + sd * 30. + b.x * 1.3) * .1 * (.3 + ws);
  vec2 ln = uWind.xy * (ws * .6 + sway) + vec2(cos(ya * 3.), sin(ya * 3.)) * .22;
  if (uBl.w >= 0.) { vec2 q = b.xz - uBl.xz; float r = length(q), pu = exp(-pow((r - uBl.w * 14.) / 1.7, 2.)) * 1.9 / (1. + r * .1) + .7 * exp(-uBl.w * .6) / (1. + r * .3); ln += q / max(r, .1) * pu; }
  float cy = 1. / sqrt(1. + min(dot(ln, ln), 3.));
  vec3 p = b + vec3(ln.x, 0., ln.y) * h * s * s * cy + vec3(0., h * s * mix(1., cy, s), 0.) + side * position.x * .013 * (1. + 2. * sd);
  vW = p; vH = s; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const GSF = `varying vec3 vW; varying float vH, vSd;
${CO}
${LG}
void main(){ vec3 base = mix(vec3(.05, .09, .045), vec3(.34, .42, .2), vH) * (.6 + .8 * fract(vSd * 13.3));
  vec3 N = normalize(vec3(0., 1., 0.) + normalize(cameraPosition - vW) * .45); gl_FragColor = vec4(mix(lys(base, N, vW, .8), uFogC, fogK(vW)), 1.); }`;

  /* Lyktene: papirlykter som henger i treet blant ønskene (varmt lys med en grunn; de seks første lyser også stedet). aL = (feste, snor),
     aM = (frø, høyde, når nedslaget blåser den bort eller 99). Papiret har ribber og mørke ringer øverst og nederst, og flammen blafrer. */
  const LTV = `attribute vec4 aL, aM; uniform vec4 uWind, uBl; uniform float uTw; varying vec3 vW, vN; varying vec2 vUv; varying float vSd;
${NZ}
void main(){ float sd = aM.x, on = uBl.w >= 0. && uBl.w > aM.z ? 0. : 1.; vec3 an = aL.xyz;
  float ws = uWind.z * (.5 + .9 * vn1(vec2(uTw * .4 + sd * 7., an.x * .4))), sw = sin(uTw * (1.6 + sd) + sd * 30.) * (.04 + .12 * min(ws, 1.5));
  vec3 dir = normalize(vec3(uWind.x * (ws * .35 + sw), -1., uWind.y * (ws * .35 + sw * .7))), up = -dir, sx = normalize(cross(up, vec3(0., 0., 1.))), sz = cross(sx, up);
  float bul = .62 + .38 * sin(3.1416 * uv.y); vec3 lo = vec3(position.x * bul, position.y, position.z * bul) * aM.y * on, c = an + dir * (aL.w + .5 * aM.y);
  vW = c + sx * lo.x + up * lo.y + sz * lo.z; vN = normalize(sx * position.x + sz * position.z); vUv = uv; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const LTF = `varying vec3 vW, vN; varying vec2 vUv; varying float vSd; uniform float uLk;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = abs(dot(N, V)), v = vUv.y, cap = step(v, .07) + step(.93, v);
  float fl = .82 + .18 * sin(uTime * (7. + 5. * vSd) + vSd * 40.) * sin(uTime * 2.3 + vSd * 9.), rib = .84 + .16 * sin(v * 50.);
  vec3 c = mix(vec3(1., .46, .14), vec3(1., .88, .58), f * f * (1. - abs(v - .42) * 1.5)) * rib * fl * uLk * 1.2;
  c = mix(c, vec3(.06, .04, .035), min(cap, 1.)); gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .4), 1.); }`;

  /* Tråden: ønsket som går til himmels, en tynn kjegle av lys langs dommens retning (smal ved roten, så den blir like bred i bildet hele veien opp).
     uK = (hvor langt den har nådd 0–1, styrke). Hodet lyser sterkest, og lyset renner oppover. */
  const THL = 420, THF = `varying vec3 vO; uniform vec4 uK; uniform vec3 uC; uniform float uTime;
void main(){ float y = vO.y * ${THL}., fr = uK.x * ${THL}.; if (y > fr) discard; float hd = smoothstep(fr * .86 - 4., fr, y);
  float a = (.4 + .25 * sin(y * 2.2 - uTime * 14.) + 1.7 * hd) * uK.y * (1. - smoothstep(170., ${THL}., y)); gl_FragColor = vec4(mix(uC, vec3(1.), .3 + .45 * hd) * a, 0.); }`;

  /* ---------- Byggeklosser ---------- */
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  /* et rør langs en kurve gjennom punktene, som smalner fra r0 til r1 (stamme, greiner, bånd) */
  const tube = (T, pts, r0, r1, ns, nr, sd) => { const cu = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), fr = cu.computeFrenetFrames(ns, false), P = [], N = [], U = [], I = [], L = cu.getLength();
    for (let i = 0; i <= ns; i++) { const u = i / ns, c = cu.getPointAt(u), r = mix(r0, r1, Math.pow(u, 0.8)) * (1 + (sd ? 0.24 * (rnd(i, sd) - 0.5) : 0));
      for (let j = 0; j <= nr; j++) { const a = j / nr * TAU, n = fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(fr.binormals[i], sin(a)); P.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r); N.push(n.x, n.y, n.z); U.push(j / nr, u * L); } }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + nr + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return { g, cu, L }; };
  const mergeG = (T, gs) => { let n = 0; const L = gs.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
    for (const g of L) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += c; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2)); return out; };
  /* et punkt på himmelen i vinkelavstanden d fra retningen D, i retningen ang rundt den (stjerneskuddene stråler ut fra dommens stjerne) */
  const basis = D => { const u = nrm(cross([0, 1, 0], D)), v = cross(D, u); return [u, v]; };
  const [CMU, CMV] = basis(CMD), [DSU, DSV] = basis(DSD);
  const off = (D, U, V, d, ang) => nrm(add(mul(D, cos(d)), mul(add(mul(U, cos(ang)), mul(V, sin(ang))), sin(d))));
  const IMP = (() => { const s = (CRY[1] - GY0) / DSD[1]; return [CRY[0] - DSD[0] * s, GY0, CRY[2] - DSD[2] * s]; })();   /* der strålen treffer bakken, foran steinen */

  /* Stjerneskuddene i filmen: [start, varighet, fra, til, styrke]. Tre før dommen (på låtas første tone og de to slagene etter bassen), og så svarer himmelen:
     en byge ut fra dommens stjerne etter nedslaget, som stilner til ett nå og da. Ingen har lyd (REGLER «Lyd»: et stjerneskudd har ingen bom). */
  const METS = (() => { const L = [], rad = (t0, ang, d0, d1, dur, k) => L.push([t0, dur, off(DSD, DSU, DSV, d0 * RAD, ang), off(DSD, DSU, DSV, d1 * RAD, ang), k]);
    L.push([2.7, 0.6, el2(38, 33), el2(52, 21), 0.55]); L.push([Q.NOTE, 0.75, el2(-44, 40), el2(-17, 25), 1.25]); L.push([Q.M1, 0.5, el2(14, 36), el2(30, 22), 0.9]); L.push([Q.M2, 0.6, el2(-30, 52), el2(-50, 33), 1.0]);
    L.push([Q.R1 + 0.3, 0.45, el2(24, 50), el2(38, 37), 0.8]);
    for (let i = 0; i < 44; i++) { const d0 = 5 + 22 * rnd(i, 11); rad(Q.HIT + 0.35 + 5.2 * Math.pow(rnd(i, 12), 1.5), -PI * (0.02 + 0.96 * rnd(i, 13)) - (rnd(i, 17) < 0.25 ? PI : 0), d0, d0 + 10 + 24 * rnd(i, 14), 0.3 + 0.5 * rnd(i, 15), 0.55 + 0.9 * rnd(i, 16)); }
    for (let i = 0; i < 26; i++) { const d0 = 6 + 24 * rnd(i, 21); rad(Q.HIT + 5.6 + i * 0.62 + 0.4 * rnd(i, 22), -PI * (0.05 + 0.9 * rnd(i, 23)), d0, d0 + 10 + 20 * rnd(i, 24), 0.35 + 0.5 * rnd(i, 25), 0.5 + 0.7 * rnd(i, 26)); }
    return L.sort((a, b) => a[0] - b[0]); })();
  /* i kampen: en jevn, rolig strøm (hvert n-te sekund, regnet fra tiden), tettere i raseriet */
  const metArena = (t, rate) => { const L = [], per = 1 / rate, n0 = floor(t / per); for (let n = n0 - floor(4 / per) - 1; n <= n0; n++) { if (n < 0) continue; const d0 = 6 + 24 * rnd(n, 31), ang = -PI * (0.05 + 0.9 * rnd(n, 33));
      L.push([(n + 0.8 * rnd(n, 32)) * per, 0.35 + 0.5 * rnd(n, 35), off(DSD, DSU, DSV, d0 * RAD, ang), off(DSD, DSU, DSV, (d0 + 10 + 20 * rnd(n, 34)) * RAD, ang), 0.45 + 0.7 * rnd(n, 36)]); } return L; };

  /* Ønsket på lappen: spillerens fag (det med nærmeste eksamen først), ellers et vanlig ønske. o.wish (en liste) kan gis av den som spiller filmen. */
  const wishes = o => { let L = []; try { const W = dbg().JIWISH; if (o && Array.isArray(o.wish)) L = o.wish; else if (Array.isArray(W)) L = W;
      else { const sv = SAVE(), F = sv && sv.fag ? Object.values(sv.fag) : [], now = Date.now(), ds = q => { const d = q && q.d ? Date.parse(q.d) : NaN; return isNaN(d) || d < now - 864e5 ? 1e18 : d; };
        L = F.filter(q => q && q.n).sort((a, b) => ds(a) - ds(b)).map(q => 'Ace ' + q.n); } } catch (_) {}
    L = L.map(s => String(s || '').trim()).filter(Boolean); return L.length ? L : ['Ace the exam']; };
  const drawWish = (cv, text) => { const x = cv.getContext('2d'), W = cv.width, H = cv.height, f = C.fontN(); x.fillStyle = '#e4ddcb'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${rnd(i, 1) > 0.5 ? '255,250,235' : '120,105,80'},${(0.05 + 0.08 * rnd(i, 2)).toFixed(2)})`; x.fillRect(floor(W * rnd(i, 3)), floor(H * rnd(i, 4)), 1 + floor(26 * rnd(i, 5)), 1); }
    x.strokeStyle = '#2f8f8a'; x.lineWidth = 3; x.strokeRect(9, 9, W - 18, H - 18); x.fillStyle = '#3a3340'; x.beginPath(); x.arc(W / 2, 30, 6, 0, TAU); x.fill();
    const words = String(text).toUpperCase().split(/\s+/), lines = []; let cur = ''; for (const w of words) { if (cur && (cur + ' ' + w).length > 9) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) lines.push(cur);
    const use = lines.slice(0, 6), lh = min(58, 260 / use.length); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1b1838';
    use.forEach((ln, i) => { let px = min(46, floor(lh * 0.86)); x.font = `${f[1]}${px}px ${f[0]}`; while (px > 12 && x.measureText(ln).width > W - 34) { px -= 2; x.font = `${f[1]}${px}px ${f[0]}`; } x.fillText(ln, W / 2, 196 - (use.length - 1) * lh / 2 + i * lh); });
    x.fillStyle = '#2f8f8a'; const sx = W / 2, sy = H - 46; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, r = i % 2 ? 4 : 15; x.lineTo(sx + cos(a) * r, sy + sin(a) * r); } x.closePath(); x.fill(); };

  /* treet: en gammel, død furu, bøyd av vinden (alle greinene drar mot +x). Punktene er i meter fra rota. Greina A bar puppen: den ytre halvdelen blir borte i nedslaget. */
  const TB = [-2.55, gy(-2.55, -0.85), -0.85], tw = L => L.map(p => [TB[0] + p[0], TB[1] + p[1], TB[2] + p[2]]);
  const TRUNK = tw([[0, -0.25, 0], [0.12, 0.8, 0.04], [0.48, 1.7, 0], [0.98, 2.5, -0.1], [1.22, 3.15, -0.22], [1.3, 3.5, -0.3]]);
  const LIMA = [[TB[0] + 0.5, TB[1] + 1.7, TB[2]], [-1.35, 0.78, -0.55], [-1.0, 1.0, -0.39], [-0.6, 1.2, -0.2], [-0.02, 1.22, 0], [0.4, 1.1, 0.13]];
  const LIMBS = [tw([[0.75, 2.1, -0.05], [1.4, 2.9, -0.5], [2.2, 3.5, -1.0], [3.0, 3.8, -1.5], [3.7, 3.8, -2.0]]), tw([[0.3, 1.3, 0], [-0.4, 1.75, 0.45], [-1.2, 1.95, 1.0], [-1.9, 1.8, 1.5]]),
    tw([[1.1, 2.8, -0.15], [1.7, 3.45, -0.5], [2.5, 3.85, -0.95], [3.2, 3.9, -1.4]]), tw([[0.9, 2.4, -0.1], [0.55, 3.0, -0.8], [0, 3.35, -1.6], [-0.7, 3.4, -2.3]]), tw([[0.4, 1.5, 0], [0.2, 1.8, -0.9], [-0.5, 2.1, -1.7], [-1.4, 2.15, -2.4]])];
  const HTA = [-0.46, 0.74, 0.2];                    /* der spillerens lapp henger (toppen av lappen) */

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uCmD: K.uv(V3(...CMD)), uCmC: K.uv(V3(0.85, 0.7, 0.5)), uAmb: K.uv(V3(0.1, 0.13, 0.24)), uEye: K.uv(V4(0, 0, 0, 0)), uEyeC: K.uv(V3(0.35, 1, 0.86)), uDmD: K.uv(V3(...DSD)), uDmP: K.uv(V3(...IMP)), uDmC: K.uv(V3(0.62, 0.42, 1)), uDm: K.uv(V4(0, 0, 0, 0)), uLn: K.uv(Array.from({ length: 6 }, () => V4(0, -50, 0, 0))), uLnC: K.uv(V3(1, 0.6, 0.28)) };
    const sh = S.sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen */
    S.SKY = { uCm: K.uv(V3(...CMD)), uCu: K.uv(V3(...CMU)), uCv: K.uv(V3(...CMV)), uDs: K.uv(V3(...DSD)), uDu: K.uv(V3(...DSU)), uDv: K.uv(V3(...DSV)), uDk: K.uv(V4(0, 0.003, 0, 0)), uSk: K.uv(V4(1, 1, 1, 1)),
      uMa: K.uv(Array.from({ length: NMET }, () => V4(0, 1, 0, 0))), uMb: K.uv(Array.from({ length: NMET }, () => V4(0, 1, 0, 1))), uMk: K.uv(new Array(NMET).fill(0)) };
    S.sky = addM(new T.SphereGeometry(300, 48, 28), K.shader(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* bakken */
    S.CK = K.uv(V4(0, 0, 0, 0)); { const g = new T.PlaneGeometry(90, 90, 120, 120).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i), p.getZ(i))); g.computeVertexNormals(); S.gnd = addM(g, sh(VSD, GRF, { uCk: S.CK })); }
    /* steinene: den han svever over, og blokker rundt på toppen */
    const ob = (c, kind, rough) => sh(VSD, OBF, { uC: K.uv(V3(...c)), uOb: K.uv(V4(kind, 0, rough == null ? 1 : rough, 0)), uCk: S.CK }, { side: T.DoubleSide });
    S.mRock = ob([0.26, 0.27, 0.3], 0, 1.2); S.mBark = ob([0.36, 0.31, 0.26], 1, 1); S.mBand = ob([0.4, 0.31, 0.09], 0, 0.5);
    { const m = K.boulder(0.74, 7, { d: 3, j: 0.15, sx: 1.05, sz: 0.95, cap: 0.66, mat: S.mRock }); m.position.set(0, ROCKY - 0.66, 0.02); m.frustumCulled = false; S.scene.add(m); S.rock = m; }
    [[1.5, 0.9, 0.5, 1], [-1.3, 1.6, 0.42, 2], [3.3, -1.7, 0.7, 3], [-0.9, -1.7, 0.55, 4], [-4.2, 0.9, 0.85, 5], [3.7, 2.4, 0.5, 6], [0.9, 3.3, 0.36, 8], [-3.9, 4.7, 0.6, 9], [4.8, -2.6, 1.1, 10], [-5.6, -2.2, 1.3, 11], [1.8, -3.6, 0.9, 12], [-1.0, 5.6, 0.45, 13], [5.6, 4.6, 0.8, 14], [-6.5, 4.2, 0.7, 15]]
      .forEach(q => { const m = K.boulder(q[2], 20 + q[3], { d: 2, j: 0.2, sy: 0.6 + 0.3 * rnd(q[3], 3), flat: 1, mat: S.mRock }); m.position.set(q[0], gy(q[0], q[1]) + q[2] * 0.12, q[1]); m.rotation.y = q[3] * 1.7; m.frustumCulled = false; S.scene.add(m); });
    /* treet */
    { const gs = [tube(T, TRUNK, 0.36, 0.085, 22, 9, 3).g, tube(T, LIMA.slice(0, 3), 0.15, 0.1, 8, 7, 4).g]; S.anch = [];
      LIMBS.forEach((L, li) => { const q = tube(T, L, [0.15, 0.135, 0.12, 0.125, 0.11][li], 0.018, 16, 6, 5 + li); gs.push(q.g);
        for (let k = 0; k < 6; k++) { const u = 0.3 + 0.115 * k + 0.06 * rnd(li * 7 + k, 41), c = q.cu.getPointAt(u), d = [0.5 + 0.5 * rnd(li * 7 + k, 42), 0.25 - 0.9 * rnd(li * 7 + k, 43), (rnd(li * 7 + k, 44) - 0.5) * 1.4], l = 0.35 + 0.4 * rnd(li * 7 + k, 45);
          gs.push(tube(T, [[c.x, c.y, c.z], [c.x + d[0] * l * 0.5, c.y + d[1] * l * 0.4 + 0.04, c.z + d[2] * l * 0.5], [c.x + d[0] * l, c.y + d[1] * l, c.z + d[2] * l]], 0.03, 0.007, 5, 4, 0).g); S.anch.push([c.x + d[0] * l * 0.45, c.y + d[1] * l * 0.4, c.z + d[2] * l * 0.45]); S.anch.push([c.x + d[0] * l * 0.8, c.y + d[1] * l * 0.8, c.z + d[2] * l * 0.8]); }
        for (let k = 0; k < 30; k++) { const u = 0.2 + 0.8 * (k + rnd(li * 31 + k, 46)) / 30, c = q.cu.getPointAt(min(1, u)); S.anch.push([c.x, c.y - 0.03, c.z]); } });
      S.tree = addM(mergeG(T, gs), S.mBark);
      const qo = tube(T, LIMA.slice(2), 0.1, 0.018, 12, 6, 9); S.limb = addM(qo.g, S.mBark); for (let k = 0; k < 22; k++) { const c = qo.cu.getPointAt(0.04 + 0.94 * (k + rnd(k, 47)) / 22); if (Math.hypot(c.x, c.z) > 0.36) S.anch.push([c.x, c.y - 0.03, c.z]); }
      const qi = tube(T, LIMA.slice(0, 3), 0.15, 0.1, 8, 7, 4); for (let k = 0; k < 6; k++) { const c = qi.cu.getPointAt(0.3 + 0.7 * (k + rnd(k, 48)) / 6); S.anch.push([c.x, c.y - 0.04, c.z]); } }
    /* lappene */
    { const n = S.anch.length, A = new Float32Array(n * 4), R = new Float32Array(n * 4), F = new Float32Array(n * 4);
      S.anch.forEach((a, i) => { const d = Math.hypot(a[0] - CRY[0], a[1] - CRY[1], a[2] - CRY[2]), kr = rnd(i, 53);
        A.set([a[0], a[1], a[2], 0.04 + 0.42 * rnd(i, 51) * rnd(i, 52)], i * 4); R.set([rnd(i, 54), rnd(i, 55) * TAU, 0.78 + 0.5 * rnd(i, 56), kr < 0.7 ? 0 : kr < 0.92 ? 1 : 2], i * 4);
        F.set([d < 3.5 ? d / 14 + 0.05 * rnd(i, 57) : 99, rnd(i, 58) < 0.55 ? 1 : 0, 0, 7 + 9 * rnd(i, 59)], i * 4); });
      S.TG = { uWind: K.uv(V4(WIND0[0], WIND0[2], 0.25, 0)), uPull: K.uv(V4(CRY[0], CRY[1], CRY[2], 0)), uBl: K.uv(V4(CRY[0], CRY[1], CRY[2], -1)), uTw: K.uv(0), uTgE: K.uv(0.3) };
      S.tags = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 8).translate(0, -0.5, 0), n, { aA: [A, 4], aR: [R, 4], aF: [F, 4] }), sh(TGV, TGF, S.TG, { side: T.DoubleSide })); }
    /* lyktene */
    { const pick = S.anch.filter((a, i) => i % 13 === 5 && Math.hypot(a[0] - CRY[0], a[2] - CRY[2]) > 0.75).slice(0, 14), n = pick.length, A = new Float32Array(n * 4), M = new Float32Array(n * 4); S.lan = [];
      pick.forEach((a, i) => { const th = 0.22 + 0.3 * rnd(i, 181), sz = 0.17 + 0.07 * rnd(i, 182), d = Math.hypot(a[0] - CRY[0], a[1] - CRY[1], a[2] - CRY[2]), rel = d < 3.2 ? d / 14 : 99; A.set([a[0], a[1], a[2], th], i * 4); M.set([rnd(i, 183), sz, rel, 0], i * 4); S.lan.push({ p: [a[0], a[1] - th - sz * 0.5, a[2]], rel, s: rnd(i, 183) }); });
      S.LT = { uWind: S.TG.uWind, uBl: S.TG.uBl, uTw: S.TG.uTw, uLk: K.uv(1) }; S.lant = addM(inst(T, new T.CylinderGeometry(0.31, 0.31, 1, 12, 6, true), n, { aL: [A, 4], aM: [M, 4] }), K.shader(LTV, LTF, S.LT, { side: T.DoubleSide })); }
    /* spillerens lapp */
    { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 400; S.wcv = cv; S.wtx = new T.CanvasTexture(cv); S.wtx.magFilter = T.LinearFilter; S.wtx.minFilter = T.LinearFilter; S.wtx.generateMipmaps = false; S.wkey = '';
      S.HT = { uTx: K.uv(S.wtx), uHt: K.uv(V4(0.01, 0.3, 0, 0)), uHd: K.uv(V4(0, 1, 0, 0)) }; S.hero = addM(new T.PlaneGeometry(0.1, 0.25, 3, 12).translate(0, -0.125, 0), sh(HTV, HTF, S.HT, { side: T.DoubleSide })); }
    /* puppen: krystallen, båndene rundt den og snora opp til greina */
    { const pr = [[0.001, -CRH], [0.15, -0.37], [0.252, -0.12], [0.28, 0.09], [0.195, 0.33], [0.001, CRH]], g = new T.LatheGeometry(pr.map(q => new T.Vector2(q[0], q[1])), 7).toNonIndexed(), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.2 * (rnd(Math.round(Math.atan2(x, z) * 7) + Math.round(y * 31) * 3, 61) - 0.5); p.setXYZ(i, x * k, y, z * k); }
      S.pupa = new T.Group(); S.pupa.position.set(...CRY); S.scene.add(S.pupa); S.CR = { uCr: K.uv(V4(0, 0, 0, 0.5)) }; S.cry = new T.Mesh(g, sh(VSD, CRF, S.CR, { side: T.DoubleSide })); S.cry.frustumCulled = false; S.pupa.add(S.cry);
      const rad = y => { let r = 0; for (let i = 0; i < pr.length - 1; i++) if (y >= pr[i][1] && y <= pr[i + 1][1]) r = mix(pr[i][0], pr[i + 1][0], (y - pr[i][1]) / (pr[i + 1][1] - pr[i][1])); return r; }, gs = [];
      for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, y = mix(-0.4, 0.46, u), a = s * u * 7.6 + (s > 0 ? 0.4 : 2.2), r = rad(y) + 0.016; pts.push([sin(a) * r, y, cos(a) * r]); } gs.push(tube(T, pts, 0.024, 0.017, 60, 5, 0).g); }
      gs.push(tube(T, [[0, 0.44, 0], [0.014, 0.58, 0.01], [-0.014, 0.74, -0.008], [-0.02, 0.92, 0]], 0.02, 0.016, 10, 5, 0).g);
      S.band = new T.Mesh(mergeG(T, gs), S.mBand); S.band.frustumCulled = false; S.pupa.add(S.band); }
    /* skårene */
    { const g0 = new T.OctahedronGeometry(1, 0).toNonIndexed(), p = g0.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.round(p.getX(i) * 3) + Math.round(p.getY(i) * 3) * 5 + Math.round(p.getZ(i) * 3) * 11; p.setXYZ(i, p.getX(i) * (0.5 + 0.7 * rnd(h, 71)), p.getY(i) * (0.8 + 1.1 * rnd(h, 72)), p.getZ(i) * (0.25 + 0.5 * rnd(h, 73))); }
      const n = 110, A = new Float32Array(n * 4), B = new Float32Array(n * 4), D = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const a = rnd(i, 74) * TAU, y = (rnd(i, 75) - 0.5) * 0.84, r = 0.23 * Math.sqrt(rnd(i, 76)), o = [sin(a) * r, y, cos(a) * r], sz = 0.014 + 0.11 * Math.pow(rnd(i, 77), 3.2);
        const d = nrm(add(add(mul(nrm([o[0], o[1] * 0.6, o[2]]), 1.6), mul(DSD, -0.75)), [0, 0.55, 0])), sp = (2.4 + 7.5 * rnd(i, 78)) * (sz < 0.03 ? 1.25 : 0.8);
        A.set([o[0], o[1], o[2], sz], i * 4); B.set([d[0] * sp, d[1] * sp + 1.2, d[2] * sp, 6 + 16 * rnd(i, 79)], i * 4); D.set([rnd(i, 80) - 0.5, rnd(i, 81) - 0.5, rnd(i, 82) - 0.5, 0.05 * rnd(i, 83)], i * 4); }
      S.SH = { uTh: K.uv(-1), uC0: K.uv(V3(...CRY)) }; S.shards = addM(inst(T, g0, n, { aP: [A, 4], aV: [B, 4], aS: [D, 4] }), sh(SHV, SHF, S.SH, { side: T.DoubleSide })); }
    /* strålen og skjæret rundt den */
    { const g = new T.CylinderGeometry(1, 1, 1, 32, 1, true).translate(0, 0.5, 0), q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(...DSD)), LB = 400, mk = (r, w) => { const U = { uBk: K.uv(V4(0, 1e4, LB, w)) }, m = addM(g, K.shader(VSD, BMF, U, Object.assign(K.blend.add(), { side: T.DoubleSide })), CRY[0] - DSD[0] * 2.6, CRY[1] - DSD[1] * 2.6, CRY[2] - DSD[2] * 2.6); m.quaternion.copy(q); m.scale.set(r, LB, r); m.renderOrder = 5; m.U = U; return m; };
      S.beam = mk(0.62, 1.15); S.halo = mk(1.5, 0.5); }
    /* gresset */
    { const L = []; for (let i = 0; L.length < 6400 && i < 36000; i++) { const a = rnd(i, 91) * TAU, r = 0.95 + 13 * Math.pow(rnd(i, 92), 1.5), x = cos(a) * r, z = sin(a) * r + 1.2; if (Math.hypot(x, z) < 0.95 || Math.hypot(x - TB[0], z - TB[2]) < 0.4) continue;
        if (sin(x * 1.9 + 0.7) * cos(z * 1.6 - 0.4) + 0.6 * sin(x * 4.3 + z * 3.1) < -0.15 + 0.5 * rnd(i, 93)) continue; L.push(x, z, 0.09 + 0.2 * rnd(i, 94) * (0.5 + rnd(i, 95)), rnd(i, 96)); }
      const P = [], I = []; for (let j = 0; j <= 4; j++) { const w = 1 - j / 4.4; P.push(-0.5 * w, j / 4, 0, 0.5 * w, j / 4, 0); if (j < 4) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g0.setIndex(I);
      S.grass = addM(inst(T, g0, L.length / 4, { aG: [new Float32Array(L), 4] }), sh(GSV, GSF, { uWind: S.TG.uWind, uBl: S.TG.uBl }, { side: T.DoubleSide })); }
    /* sløret og kornene */
    const veil = (n, init, o) => { o = o || {}; const A = new Float32Array(n * 4), B = new Float32Array(n * 4), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const q = init(i); A.set([q.p[0], q.p[1], q.p[2], q.z || 1], i * 4); B.set([q.v[0], q.v[1], q.v[2], q.g == null ? 1 : q.g], i * 4); D.set([q.s == null ? rnd(i, 177) : q.s, q.b || 0, q.l || 3, 0], i * 4); }
      const U = { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uLoop: K.uv(o.loop ? 1 : 0), uVw: K.uv(V3(...(o.wind || [0, 0, 0]))), uVc: K.uv(V4(...(o.c || [0.2, 0.22, 0.27]), o.a == null ? 0.6 : o.a)) };
      const m = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [A, 4], aV: [B, 4], aS: [D, 4] }), sh(VLV, VLF, U, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = o.ro || 4; m.U = U; return m; };
    const korn = (n, init, o) => { o = o || {}; const A = new Float32Array(n * 4), B = new Float32Array(n * 4), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const q = init(i); A.set([q.p[0], q.p[1], q.p[2], q.z || 0.01], i * 4); B.set([q.v[0], q.v[1], q.v[2], q.w || 0], i * 4); D.set([q.s == null ? rnd(i, 277) : q.s, q.b || 0, q.l || 1, 0], i * 4); }
      const c = o.c || [[1, 1, 1], [1, 0.6, 0.2], [0.5, 0.1, 0.02]], U = { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uLoop: K.uv(o.loop ? 1 : 0), uG: K.uv(o.g || 0), uKd: K.uv(o.kd || 1), uSh: K.uv(o.sh || 0.03), uSw: K.uv(V3(...(o.wind || [0, 0, 0]))), uC0: K.uv(V3(...c[0])), uC1: K.uv(V3(...c[1])), uC2: K.uv(V3(...c[2])), uA: K.uv(o.a == null ? 1 : o.a) };
      const m = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [A, 4], aV: [B, 4], aS: [D, 4] }), K.shader(STV, STF, U, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.renderOrder = 7; m.U = U; return m; };
    const WV = [WIND0[0] * 1.1, 0, WIND0[2] * 1.1];
    /* disen som driver over toppen hele tiden (viser vinden, og gir treet noe å stå i) */
    S.vMist = veil(22, i => { const a = rnd(i, 101) * TAU, r = 2 + 9 * rnd(i, 102); return { p: [cos(a) * r - 7, gy(cos(a) * r, sin(a) * r) + 0.5 + 0.9 * rnd(i, 103), sin(a) * r - 2], v: [0, 0.01, 0], s: rnd(i, 104), b: 16 * rnd(i, 105), l: 16, z: 2.6 + 2.4 * rnd(i, 106), g: 0.3 }; }, { loop: 1, wind: [WV[0] * 2.4, 0, WV[2] * 2.4], c: [0.11, 0.125, 0.16], a: 0.34 });
    /* nedslaget: en ring av støv som går ut langs bakken og blir stående, en søyle som velter opp, og etterpå støv som driver forbi ham */
    S.vRing = veil(54, i => { const a = rnd(i, 111) * TAU, r = 0.5 + 1.1 * rnd(i, 112), sp = 4.5 + 6.5 * rnd(i, 113); return { p: [IMP[0] + cos(a) * r, gy(IMP[0] + cos(a) * r, IMP[2] + sin(a) * r) + 0.25 + 0.3 * rnd(i, 114), IMP[2] + sin(a) * r], v: [cos(a) * sp, 0.25 + 0.9 * rnd(i, 115), sin(a) * sp], s: rnd(i, 116), b: 0.03 + 0.2 * rnd(i, 117), l: 3 + 2.6 * rnd(i, 118), z: 0.8 + 0.8 * rnd(i, 119), g: 1.2 }; }, { t0: Q.HIT, wind: WV, c: [0.36, 0.36, 0.46], a: 0.78 });
    S.vPlume = veil(22, i => { const a = rnd(i, 121) * TAU, r = 0.7 * rnd(i, 122); return { p: [IMP[0] * 0.5 + cos(a) * r, -0.9 + 1.1 * rnd(i, 123), IMP[2] * 0.5 + sin(a) * r], v: [cos(a) * 1.3 - DSD[0] * 2, 2.2 + 3.4 * rnd(i, 124), sin(a) * 1.3 - DSD[2] * 2], s: rnd(i, 125), b: 0.05 + 0.5 * rnd(i, 126), l: 2.6 + 2.2 * rnd(i, 127), z: 0.7 + 0.7 * rnd(i, 128), g: 1.3 }; }, { t0: Q.HIT, wind: WV, c: [0.32, 0.3, 0.44], a: 0.75 });
    S.vDrift = veil(16, i => ({ p: [-2.6 - 1.4 * rnd(i, 131), -0.5 + 1.2 * rnd(i, 132), -0.9 + 1.5 * rnd(i, 133)], v: [0.5, 0.04, 0.1], s: rnd(i, 134), b: 1.6 + 5 * rnd(i, 135), l: 4.2 + 2 * rnd(i, 136), z: 0.9 + 0.9 * rnd(i, 137), g: 0.5 }), { t0: Q.HIT, wind: [WV[0] * 1.7, 0, WV[2] * 1.7], c: [0.3, 0.32, 0.4], a: 0.62 });
    S.kGrit = korn(190, i => { const d = nrm([rnd(i, 141) - 0.5, rnd(i, 142) - 0.35, rnd(i, 143) - 0.5]), sp = 3 + 13 * rnd(i, 144); return { p: [CRY[0] + d[0] * 0.12, CRY[1] + d[1] * 0.2, CRY[2] + d[2] * 0.12], v: [d[0] * sp - DSD[0] * 3, d[1] * sp + 1.5, d[2] * sp - DSD[2] * 3], s: rnd(i, 145), b: 0.04 * rnd(i, 146), l: 0.35 + 0.8 * rnd(i, 147), z: 0.004 + 0.01 * rnd(i, 148) }; }, { t0: Q.HIT, g: 9.8, kd: 2.2, sh: 0.035, c: [[0.9, 1, 0.98], [0.5, 0.75, 1], [0.3, 0.14, 0.7]] });
    /* glørne: de gamle ønskene som brenner opp og stiger */
    S.kEmb = korn(230, i => { const a = S.anch[floor(rnd(i, 151) * S.anch.length)], near = rnd(i, 152) < 0.6; return { p: near ? [a[0] + 0.6 * (rnd(i, 153) - 0.5), a[1] - 0.3 * rnd(i, 154), a[2] + 0.6 * (rnd(i, 155) - 0.5)] : [IMP[0] + 3 * (rnd(i, 153) - 0.5), -1.1 + 0.4 * rnd(i, 154), IMP[2] * 0.6 + 3 * (rnd(i, 155) - 0.5)], v: [0.5 * (rnd(i, 156) - 0.5), 0.5 + 1.3 * rnd(i, 157), 0.5 * (rnd(i, 158) - 0.5)], w: 0.14 + 0.2 * rnd(i, 159), s: rnd(i, 160), b: 0.15 + 6.5 * Math.pow(rnd(i, 161), 1.4), l: 2.2 + 3 * rnd(i, 162), z: 0.008 + 0.018 * rnd(i, 163) }; }, { t0: Q.HIT, kd: 0.5, sh: 0.05, wind: [WV[0] * 0.9, 0.1, WV[2] * 0.9], c: [[1, 0.86, 0.5], [1, 0.42, 0.1], [0.4, 0.06, 0.02]] });
    S.kMote = korn(110, i => ({ p: [-5.5 + 10 * rnd(i, 191), GY0 + 0.25 + 2.6 * rnd(i, 192) * rnd(i, 193), -3 + 7.5 * rnd(i, 194)], v: [0.04 * (rnd(i, 195) - 0.5), 0.03 + 0.07 * rnd(i, 196), 0.04 * (rnd(i, 197) - 0.5)], w: 0.2 + 0.25 * rnd(i, 198), s: rnd(i, 199), b: 9 * rnd(i, 200), l: 5 + 4 * rnd(i, 201), z: 0.006 + 0.008 * rnd(i, 202) }), { loop: 1, kd: 0.3, sh: 0.14, c: [[1, 0.92, 0.6], [1, 0.82, 0.42], [0.7, 0.5, 0.2]], a: 0.85 });
    /* tråden, spalten og strålene fra det tredje øyet */
    S.TH = { uK: K.uv(V4(0, 0, 0, 0)), uC: K.uv(V3(0.4, 1, 0.9)) };
    S.thread = addM(new T.CylinderGeometry(1, 0.006, 1, 8, 1, true).translate(0, 0.5, 0), K.shader(VSD, THF, S.TH, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.thread.renderOrder = 6;
    S.thread.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(...DSD)); S.thread.scale.set(1.15, THL, 1.15);
    S.slit = K.light(1, '#7dffe6', { depth: true }); S.slit.renderOrder = 8; S.scene.add(S.slit); S.slit2 = K.light(1, '#ffd27a', { depth: true }); S.slit2.renderOrder = 8; S.scene.add(S.slit2);
    S.fan = K.beams(12, i => { const yw = ((i % 6) - 2.5) / 2.5 * 0.95 + 0.12 * (rnd(i, 171) - 0.5), y0 = (floor(i / 6) - 0.5) * 0.07 + 0.05 * (rnd(i, 176) - 0.5); return { p: [0, y0, 0], d: [sin(yw), 0.3 * (rnd(i, 172) - 0.5), cos(yw)], l: 0.7 + 0.8 * rnd(i, 173), w: 0.008, w1: 0.045 + 0.04 * rnd(i, 174), b: 0.04 * (i % 5), s: rnd(i, 175) }; }, { c: '#6ff5e0', core: 0.35, a: 0, rise: 0.5 }); S.fan.renderOrder = 8; S.scene.add(S.fan);
  };

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  /* vinden: jevn over toppen, legger seg når lappene dras mot puppen, og kastes ut av nedslaget */
  const windS = t => { let w = 0.26 + 0.1 * X.noise(t, 9, 0.35); w = mix(w, 0.07, sm5((t - Q.BASS + 0.2) / 1.0)); if (t >= Q.HIT) w = 0.3 + 1.5 * Math.exp(-(t - Q.HIT) / 0.9) + 0.08 * X.noise(t, 9, 0.35); return w; };
  /* lappenes egen tid: den nesten stopper i holdet før slaget (alt henger i lufta) */
  const tagT = t => t < Q.DARK ? t : t < Q.HIT ? Q.DARK + (t - Q.DARK) * 0.06 : Q.DARK + (Q.HIT - Q.DARK) * 0.06 + (t - Q.HIT);
  const rotE = (v, yaw, pitch, roll) => { let x = v[0], y = v[1], z = v[2]; const cr = cos(roll), sr = sin(roll), cp = cos(pitch), sp = sin(pitch), cy = cos(yaw), sy = sin(yaw);
    [x, y] = [x * cr - y * sr, x * sr + y * cr]; [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x, y, z]; };
  const rotEi = (v, yaw, pitch, roll) => { let x = v[0], y = v[1], z = v[2]; const cr = cos(roll), sr = sin(roll), cp = cos(pitch), sp = sin(pitch), cy = cos(yaw), sy = sin(yaw);
    [x, z] = [x * cy - z * sy, x * sy + z * cy]; [y, z] = [y * cp + z * sp, -y * sp + z * cp]; [x, y] = [x * cr + y * sr, -x * sr + y * cr]; return [x, y, z]; };
  /* Kroppen: han svever (roten flyttes og dreies, han står aldri). Sammenkrøpet i puppen og i støvet etterpå; så vikler båndene seg ut og dreier ham sakte rundt
     (u), han vender seg mot lappen (tg), legger hodet på skakke i ønsket (ws), og vender seg til slutt mot oss (la) og våkner (aw).
     Svevet: rundt 2 s per runde (bevegelseskortet og svevende.md 6), nesten ingenting mens han sover og rundt 6 % av høyden når han er våken. */
  const bodyAt = t => { const u = sm5((t - Q.UNW) / 3.8), tg = sm5((t - Q.TAG - 0.5) / 1.5), ws = sm5((t - Q.POSE) / 0.8) * (1 - sm5((t - Q.LAST) / 0.7)), la = sm5((t - Q.LAST) / 1.0), aw = sm5((t - Q.EYES + 0.1) / 1.0);
    let yaw = -0.3 - 5.4 * (1 - u) * (1 - u); yaw = mix(yaw, -0.5, tg); yaw = mix(yaw, -0.16, la);
    let pitch = mix(0.95, 0.14, sm5((t - Q.UNW - 0.6) / 3.2)); pitch = mix(pitch, -0.1, ws); pitch = mix(pitch, 0.03, la);
    const y = mix(0.007, 0.026, aw) * sin(TAU * t / 2.0 + 0.6) + 0.004 * sin(TAU * t / 5.3) - 0.05 * (1 - sm5((t - Q.UNW) / 4.2)) + 0.012 * ws;
    const ob = 0.045 * 4 * u * (1 - u); return { p: [0.012 * X.noise(t, 3, 0.31) * u + ob * sin(0.6 * yaw + 1), y, 0.012 * X.noise(t, 5, 0.27) * u + ob * cos(0.6 * yaw + 1)], yaw, pitch, roll: 0.03 * sin(t * 0.9 + 1) * u, u, tg, ws, la, aw }; };
  /* Tilstanden regnes fra t0 i faste steg med en lagret tilstand hvert kvarte sekund (som fjærene i G3C): samme bilde om filmen spilles, spoles eller hoppes i. */
  const mkSim = (n, init, step, t0, dt) => { const M = 30, marks = [], s = new Float64Array(n); let at = -1;
    return t => { const k = max(0, Math.round((t - t0) / dt)); if (at < 0 || at > k) { if (!marks.length) { const s0 = new Float64Array(n); init(s0); marks.push(s0); } const m = min(floor(k / M), marks.length - 1); s.set(marks[m]); at = m * M; }
      while (at < k) { step(s, t0 + at * dt, dt); at++; if (at % M === 0 && at / M === marks.length) marks.push(Float64Array.from(s)); } return s; }; };
  /* Båndene: to kjeder av seks punkter fra ryggen. Hvert punkt har tyngde (lett: de bæres nesten av lufta), luftmotstand mot vinden, et trekk mot stillingen
     (surret rundt kroppen i puppen, og som et skjørt ut til sidene og ned når han svever, slik de ligger i spillene) og leddene holder lengden. */
  const NR = 6;
  const mkRibbons = S => { const R = S.R, names = s => [1, 2, 3, 4, 5, 6].map(i => s + 'FeelerA' + i), rest = ['L', 'R'].map(s => names(s).map(n => { const p = R.pos(n); return [p.x, p.y, p.z]; }));
    const segL = [0, 1, 2, 3, 4, 5].map(i => i < 5 ? len(sub(rest[0][i + 1], rest[0][i])) * SC : 0.15 * SC);
    const tgt = (r, i, b) => { const s = r ? -1 : 1, u = b.u, th = (0.35 + 0.95 * i) * (1 - u), rr = 0.16 + 0.22 * u, wrap = [s * sin(th) * rr, 0.215 - 0.034 * i, -cos(th) * rr], cape = [s * (0.06 + 0.1 * i), 0.21 - 0.004 * i - 0.0042 * i * i, -0.05 - 0.02 * i];
      return add(b.p, rotE(mul(mix3(wrap, cape, sm5((u - 0.5) / 0.5)), SC), b.yaw, b.pitch, b.roll)); };
    const anchor = (r, b) => add(b.p, rotE(mul(rest[r][0], SC), b.yaw, b.pitch, b.roll)), T0 = Q.FREE - 1.5, DT = 1 / 120;
    const init = s => { const b = bodyAt(T0); for (let r = 0; r < 2; r++) for (let i = 1; i <= NR; i++) { const p = tgt(r, i, b), o = (r * NR + i - 1) * 6; for (let c = 0; c < 3; c++) s[o + c] = s[o + 3 + c] = p[c]; } };
    const step = (s, t, dt) => { const b = bodyAt(t + dt), kT = 90 * (1 - b.u) * (1 - b.u) + 8, ws = (S.arW != null ? S.arW : windS(t)), wv = [WIND0[0] * ws * 2.2, 0, WIND0[2] * ws * 2.2];
      for (let r = 0; r < 2; r++) { const an = anchor(r, b);
        for (let i = 1; i <= NR; i++) { const o = (r * NR + i - 1) * 6, tg = tgt(r, i, b), fl = i / NR, tu = [X.noise(t + i * 0.11, 20 + r, 1.7) * 0.9 * fl, X.noise(t + i * 0.13, 30 + r, 2.3) * 0.5 * fl, X.noise(t + i * 0.09, 40 + r, 1.9) * 0.9 * fl];
          for (let c = 0; c < 3; c++) { const x = s[o + c], v = (x - s[o + 3 + c]) / dt, a = (c === 1 ? -0.7 : 0) + 1.7 * (wv[c] + tu[c] * (0.5 + ws) - v) * (0.35 + 0.65 * fl) + kT * (tg[c] - x) - 2.2 * v; s[o + 3 + c] = x; s[o + c] = x + v * dt + a * dt * dt; } }
        for (let it = 0; it < 3; it++) for (let i = 1; i <= NR; i++) { const o = (r * NR + i - 1) * 6, pv = i === 1 ? an : [s[o - 6], s[o - 5], s[o - 4]], dx = s[o] - pv[0], dy = s[o + 1] - pv[1], dz = s[o + 2] - pv[2], d = Math.hypot(dx, dy, dz) || 1e-6, k = (d - segL[i - 1]) / d;
          if (i === 1) { s[o] -= dx * k; s[o + 1] -= dy * k; s[o + 2] -= dz * k; } else { s[o] -= dx * k * 0.7; s[o + 1] -= dy * k * 0.7; s[o + 2] -= dz * k * 0.7; s[o - 6] += dx * k * 0.3; s[o - 5] += dy * k * 0.3; s[o - 4] += dz * k * 0.3; } } } };
    const sim = mkSim(2 * NR * 6, init, step, T0, DT);
    return { names, at(t, b) { const out = [], s = t > T0 ? sim(t) : null; for (let r = 0; r < 2; r++) { const pts = [anchor(r, b)]; for (let i = 1; i <= NR; i++) { if (s) { const o = (r * NR + i - 1) * 6; pts.push([s[o], s[o + 1], s[o + 2]]); } else pts.push(tgt(r, i, b)); } out.push(pts); } return out; } }; };

  /* Figuren får øyets lys (et punktlys foran magen) og dommens lys ovenfra i tre harde trinn, lagt inn i figurens egne materialer (teknikken fra c3/646.js). */
  const figPatch = (T, f) => { const U = { uJe: K.uv(new T.Vector4(0, 0, 0, 0)), uJeC: K.uv(new T.Vector3(0.62, 0.95, 0.9)), uJd: K.uv(new T.Vector4(0, 0, 0, 0)), uJdC: K.uv(new T.Vector3(0.62, 0.42, 1)), uJdD: K.uv(new T.Vector3(...DSD)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uJe, uJd; uniform vec3 uJeC, uJdC, uJdD;\nvoid main(){').replace(a, a + ` { vec3 dq = uJe.xyz - vW; float lq = (max(dot(N, normalize(dq)), 0.) + .12) * uJe.w / (1. + dot(dq, dq) * 12.); col += base * uJeC * (step(.07, lq) * .16 + step(.2, lq) * .26 + step(.45, lq) * .4);
        float ld = (max(dot(N, uJdD), 0.) + .1) * uJd.x; col += base * uJdC * (step(.1, ld) * .22 + step(.35, ld) * .3 + step(.7, ld) * .45); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };
  const mkFig = (K, T, S) => { const gl = K.model('jirachi'); if (!gl) throw new Error('jirachi.glb mangler i pakken');
    const f = K.figure(gl, {}); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.R = X.rig(f); S.FP = figPatch(T, f); S.rib = mkRibbons(S);
    S.AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }; S.hq = new T.Quaternion(); S.tq = new T.Quaternion(); S.hqi = new T.Quaternion(); };
  /* magen (det tredje øyet) i verden, og retningen det ser */
  const BELLY = [0, 0.19, 0.078];
  const bellyW = (b, fw) => add(b.p, rotE(mul(add(BELLY, [0, 0, fw || 0]), SC), b.yaw, b.pitch, b.roll));
  /* Skuespillet. Ansiktet: øynene er atlaset fra 3DS (åpne, smale, lukket …), munnen og det tredje øyet likeså (UV flyttes). */
  const FACE = { open: [0, 0], sleep: [0, 0.5], flat: [0, 0.25], stern: [0, 0.75], angry: [0.5, 0], sad: [0.5, 0.5], glad: [0.5, 0.75], mSmile: [0, 0], mFlat: [0, 0.25], mOpen: [0, 0.75], mO: [0.5, 0], mFrown: [0.5, 0.75] };   /* rutene i atlasene, prøvd 11.12 (verktoy/ark.sh med JIPF) */
  const actFig = (S, t, b, e3) => { const f = S.f, R = S.R, AX = S.AX, T = S.T, W = (dbg().JIPF ? dbg().JIPF(t) : dbg().JIP) || {}; R.reset();
    f.root.position.set(b.p[0], b.p[1], b.p[2]); f.root.rotation.set(b.pitch, b.yaw, b.roll, 'YXZ');
    /* hodet: bøyd ned i søvnen (pusten er en liten nikk), på skakke i ønsket (20°, bevegelseskortet), rett når han ser på oss */
    const cur = 1 - b.u, nod = 0.42 * cur + 0.2 * b.u * (1 - b.ws) * (1 - b.la) + 0.022 * sin(TAU * t / 4.4) * (1 - 0.5 * b.aw) - 0.14 * b.ws + 0.02 * b.la, tilt = 20 * RAD * b.ws + 0.03 * sin(t * 0.7) * b.aw, turn = 0.12 * b.tg * (1 - b.la);
    S.hq.setFromAxisAngle(AX.y, turn).multiply(S.tq.setFromAxisAngle(AX.x, nod)).multiply(S.tq.setFromAxisAngle(AX.z, tilt)); R.B.Head.d = S.hq.clone(); S.hqi.copy(S.hq).invert();
    /* armene: korte, ut og litt ned (i spillene); foldet inn foran i puppen; litt løftet i ønsket */
    const dn = mix(mix(0.5, 0.7, cur), 0.12, b.ws) + 0.06 * sin(TAU * t / 2.0 + 2.2) * b.aw + (W.dn || 0), fw = mix(mix(0.22, 1.15, cur), 0.32, b.ws) * (1 - 0.6 * b.la) + (W.fw || 0);
    R.rot('LArm', AX.y, -fw).rot('LArm', AX.z, -dn).rot('RArm', AX.y, fw).rot('RArm', AX.z, dn); R.rot('LForeArm', AX.y, -0.5 * cur).rot('RForeArm', AX.y, 0.5 * cur);
    const ft = 0.6 * cur + 0.1 + 0.05 * sin(TAU * t / 2.0 + 1.1) * b.aw; R.rot('LFoot', AX.x, -ft).rot('RFoot', AX.x, -ft);
    /* kroppen lever: pusten i ryggen, hoftene som svaier, og de små hendene og underarmene som følger svevet */
    const br = sin(TAU * t / 4.4), sv = sin(TAU * t / 2.0 + 0.6);
    R.rot('Spine2', AX.x, 0.035 * br * (1 - 0.4 * b.aw) + 0.03 * sv * b.aw).rot('Spine1', AX.x, 0.02 * br); R.rot('Hips', AX.z, 0.03 * sin(TAU * t / 3.1 + 1) * b.u).rot('Hips', AX.x, -0.04 * sv * b.aw);
    R.rot('LHand', AX.z, 0.18 * sin(TAU * t / 2.0 + 2.6) * (0.4 + 0.6 * b.aw) + 0.1 * br).rot('RHand', AX.z, -0.18 * sin(TAU * t / 2.0 + 2.9) * (0.4 + 0.6 * b.aw) - 0.1 * br);
    R.rot('LForeArm', AX.z, -0.08 * sv * b.u).rot('RForeArm', AX.z, 0.08 * sv * b.u);
    /* båndene */
    const P = S.rib.at(t, b); for (let r = 0; r < 2; r++) { const pts = P[r], dirs = []; for (let k = 0; k < NR; k++) { const d = rotEi(nrm(sub(pts[k + 1], pts[k])), b.yaw, b.pitch, b.roll); dirs.push(new T.Vector3(d[0], d[1], d[2])); } R.chain(S.rib.names(r ? 'R' : 'L'), dirs); }
    /* lappene på hodet henger i verden (og følger hodet i puppen) */
    const ws = windS(t); for (const s of ['L', 'R']) { const dirs = []; for (let k = 0; k < 3; k++) { const fl = 0.1 * sin(t * (4.6 + k) + (s === 'L' ? 0 : 1.7) + k * 0.9) * (0.3 + ws), wd = rotEi(nrm([WIND0[0] * ws * 0.5 * (k + 1) / 3 + fl, -1, WIND0[2] * ws * 0.5 * (k + 1) / 3 + 0.6 * fl]), b.yaw, b.pitch, b.roll);
        const v = new T.Vector3(wd[0], wd[1], wd[2]).applyQuaternion(S.hqi).lerp(new T.Vector3(0, -1, 0), cur).normalize(); dirs.push(v); } R.chain([1, 2, 3].map(i => s + 'FeelerB' + i), dirs); }
    /* ansiktet */
    const cr = t - Q.CRY, ey = W.eye || (cr >= 0 ? FACE.open : t >= Q.EYES ? FACE.stern : FACE.sleep), mo = W.mouth || (b.ws > 0.5 ? FACE.mO : cr >= 0 && cr < 0.55 ? FACE.mOpen : t >= Q.EYES ? FACE.mFlat : FACE.mSmile), bv = W.belly != null ? W.belly : e3 < 0.3 ? 0 : e3 < 0.72 ? 0.75 : 0.5;   /* det tredje øyet: lukket, halvåpent (0,75), åpent (0,5) */
    f.eye(ey[0], ey[1], 0.3); f.mats.Mouth1.uniforms.uUvOff.value.set(mo[0], mo[1]); f.mats.BodyB1.uniforms.uUvOff.value.set(0, bv); f.mats.BodyB1.uniforms.uEmis.value = bv > 0 ? 0.55 + 0.4 * e3 : 0;
    f.set('uMul', [0.96, 0.96, 0.98]); f.set('uKf', nrm([-0.8, 0.5, -0.15])); };

  /* spillerens lapp: henger ved puppen, blåses bort av dommen, og kommer dalende ned foran ham når han er fri. Så holdes den i lufta foran det tredje øyet, og
     går opp i lys nedenfra når ønsket tas. Gir plass, dreining, blafring og hvor mye som er igjen. */
  const HOVT = [-0.22, 0.44, 0.62];
  const heroAt = t => { const h = t - Q.HIT, a = t - Q.TAG;
    if (h < 0) { const pk = 0.85 * sm5((t - Q.BASS) / 1.3), w = windS(t); return { p: HTA, yaw: 0.55 + 0.3 * sin(t * 0.63) * (1 - pk), rz: 0.5 * pk + 0.12 * w * sin(tagT(t) * 1.9), amp: 0.006 + 0.03 * w, dis: 0, vis: 1 }; }
    if (a < 0) { const f = (1 - Math.exp(-2.2 * h)) / 2.2; return { p: [HTA[0] - 5 * f, HTA[1] + 7 * f, HTA[2] + 3 * f], yaw: 0.55 + 9 * h, rz: 2 * h, amp: 0.05, dis: 0, vis: h < 1.4 ? 1 : 0 }; }
    const k = sm5(a / 1.55), hold = sm5((a - 1.3) / 0.6), d = t - Q.THR2;
    return { p: [mix(-0.55, HOVT[0], k) + 0.13 * sin(a * 3.4) * (1 - k), mix(1.5, HOVT[1], k * k * (3 - 2 * k)) + 0.012 * sin(t * 1.7) * hold, mix(0.75, HOVT[2], k) + 0.07 * cos(a * 2.7) * (1 - k)],
      yaw: 0.55 + 7.5 * (1 - k) * (1 - k) + 0.08 * sin(t * 0.9) * hold, rz: 0.5 * sin(a * 3.4 + 1) * (1 - k), amp: mix(0.035, 0.006, hold), dis: d > 0 ? sm5(d / 1.15) : 0, vis: d < 1.2 ? 1 : 0, hold }; };

  /* Stedet på tidspunktet t. ar = arenaen (A = { rg: raseriet, zap: stedet slår til }). */
  const stage = (S, t, ar, A) => { const U = K.U(), SK = S.SKY, LU = S.LU, h = t - Q.HIT, on = h >= 0, drn = t - Q.DRAIN; A = A || { rg: 0, zap: 0 };
    U.uFog.value.set(22, 300, 0.8); U.uKeyC.value.setRGB(0.92, 0.89, 0.83); U.uShC.value.setRGB(0.46, 0.46, 0.62); U.uRim.value.set(CMD[0], CMD[1] + 0.25, CMD[2]).normalize(); U.uKey.value.set(-0.45, 0.55, -0.7).normalize(); U.uRimK.value = 1; U.uGlow.value = 0;
    /* himmelen: det mørkeste kommer rett før tenningen */
    const dark = ar ? 0 : bump(t, Q.DARK - 0.25, Q.DARK + 0.15, Q.HIT, Q.HIT + 0.08);
    SK.uSk.value.set((1 - 0.8 * dark) * (on && !ar ? mix(0.55, 0.9, sm5((h - 1.5) / 3)) : 1), 1 - 0.5 * dark, 1, 1 - 0.62 * dark);
    let dk = 0, dsz = 0.014, dr = 0, dv = 0;
    if (ar) { dk = 0.75 + 0.15 * sin(t * 0.8) + 0.6 * A.rg + 0.8 * A.zap; dsz = 0.02 + 0.01 * A.rg + 0.014 * A.zap; dr = A.rg > 0.02 ? 1 + 2 * A.rg : 0; dv = 0.6 + 0.4 * A.rg; }
    else { const b1 = t - Q.BORN, b2 = t - Q.BORN2;
      if (b1 >= 0) { const g = sm5((t - Q.NOTE) / (Q.DARK - Q.NOTE)), c = sm5((t - Q.DARK) / 0.35); dk = mix(min(1, b1 / 0.12) * (0.6 + 0.9 * Math.exp(-b1 * 3)), 1, g); dsz = mix(0.014 + 0.016 * Math.exp(-b1 * 3), 0.036, g); dv = sm5((t - Q.BASS) / 3);
        dr = sm5((t - Q.R1 + 0.05) / 0.3) + sm5((t - Q.R2 + 0.05) / 0.3) + sm5((t - Q.DARK + 0.75) / 0.3); dsz = mix(dsz, 0.011, c); dk = mix(dk, 1.5, c);
        if (on) { dsz = mix(0.045, 0.012, sm5(h / 2.2)); dk = 2.4 * (1 - sm5((drn - 0.1) / 1.2)); dr = 3 * (1 - sm5(drn / 0.8)); } }
      if (b2 >= 0) { dk = min(1, b2 / 0.12) * (0.6 + 0.9 * Math.exp(-b2 * 3)) + 0.25 * sm5(b2 / 3); dsz = 0.016 + 0.016 * Math.exp(-b2 * 3) + 0.006 * sm5(b2 / 4); dr = 0; dv = 0.5; } }
    SK.uDk.value.set(dk, dsz, dr, dv);
    { const ML = ar ? metArena(t, 0.55 + 1.6 * A.rg) : METS; let n = 0; for (let i = ML.length - 1; i >= 0 && n < NMET; i--) { const m = ML[i]; if (t < m[0] || t > m[0] + m[1] + 3.2) continue; SK.uMa.value[n].set(m[2][0], m[2][1], m[2][2], m[0]); SK.uMb.value[n].set(m[3][0], m[3][1], m[3][2], m[1]); SK.uMk.value[n] = m[4]; n++; } for (; n < NMET; n++) SK.uMk.value[n] = 0; }
    /* lysene */
    const pre = ar ? 0 : sm5((t - Q.CLOSE + 1) / 3) * 0.2 * (1 - sm5((t - Q.DARK + 0.1) / 0.3)), bI = !on || ar ? 0 : drn < 0 ? 1 : max(0, 1 - drn / 0.34); S.bI = bI;
    LU.uCmC.value.set(0.85, 0.7, 0.5).multiplyScalar(1 - 0.5 * dark); LU.uAmb.value.set(0.1, 0.13, 0.24).multiplyScalar(1 - 0.6 * dark);
    LU.uDm.value.set(ar ? 0.05 + 0.1 * A.rg + 0.9 * A.zap : pre + 1.05 * bI + (on ? 0.3 * Math.exp(-max(drn, 0) / 2.5) : 0), ar ? 1.2 * A.zap : 1.05 * bI, ar ? 0.12 + 0.2 * A.rg + 0.5 * A.zap : on ? 0.9 * (0.12 + 0.88 * Math.exp(-max(drn, 0) / 2.2)) : 0, 0);
    if (ar) S.CK.value.set(5, 0.1 + 0.06 * sin(t * 0.9) + 0.25 * A.rg + 0.7 * A.zap, 1, 0); else S.CK.value.set(on ? 5 * (1 - Math.exp(-h / 0.22)) : 0, on ? 0.12 + 0.88 * Math.exp(-max(drn, 0) / 2.2) : 0, on ? sm5(h / 0.3) : 0, 0);
    const ch = ar ? 1 : on ? sm5(h / 0.25) : 0; S.mBark.uniforms.uOb.value.y = ch; S.mRock.uniforms.uOb.value.y = ch * 0.8;
    /* puppen */
    const cryOn = !ar && !on; S.pupa.visible = cryOn; S.limb.visible = cryOn; S.sl = 0;
    if (cryOn) { const sl = sm5((t - Q.SLIT) / 0.9), ck = sm5((t - Q.BASS) / (Q.DARK - Q.BASS)); S.sl = sl;
      S.CR.uCr.value.set(sl * (0.78 + 0.22 * sin(t * 1.7)) * (1 + 0.5 * ck), 1.5 * ck * ck + (t > Q.BASS ? 0.1 : 0), 0.5 + 1.3 * ck, 0.5 + 0.5 * sin(TAU * t / 4.4 - 1.2));
      S.pupa.rotation.set(0.03 * sin(t * 0.83 + 1), 0.25 * sin(t * 0.31), 0.045 * sin(t * 0.71) * (1 - sm5((t - Q.BASS) / 1))); }
    S.shards.visible = on || !!ar; S.SH.uTh.value = ar ? 60 : h;
    const bv = !ar && on && drn < 0.4; S.beam.visible = bv; S.halo.visible = bv; if (bv) { const fr = drn < 0 ? 1e4 : mix(330, -8, sm5(drn / 0.34)); S.beam.U.uBk.value.set(1, fr, 400, 1.15); S.halo.U.uBk.value.set(0.2, fr, 400, 0.5); }
    /* lappene, gresset og vinden */
    const TG = S.TG, ws = ar ? 0.28 + 0.1 * X.noise(t, 9, 0.35) + 0.5 * A.rg + 0.9 * A.zap : windS(t); S.arW = ar ? ws : null; TG.uWind.value.set(WIND0[0], WIND0[2], ws, 0);
    TG.uPull.value.w = ar || on ? 0 : 0.85 * sm5((t - Q.BASS) / 1.3); TG.uBl.value.set(IMP[0] * 0.3, CRY[1], IMP[2] * 0.3, ar ? 60 : on ? h : -1); TG.uTw.value = ar ? t : tagT(t); TG.uTgE.value = 0.3 * (1 - 0.7 * dark);
    { const lk = 1 - 0.65 * dark, L = S.lan; S.LT.uLk.value = lk; for (let i = 0; i < 6; i++) { const q = L[i], u = LU.uLn.value[i]; if (!q) { u.w = 0; continue; } const gone = q.rel < 90 && (ar || (on && h > q.rel)); u.set(q.p[0], q.p[1], q.p[2], gone ? 0 : 0.5 * lk * (0.85 + 0.15 * sin(t * (6 + 5 * q.s) + q.s * 40))); } }
    for (const k of ['vRing', 'vPlume', 'vDrift', 'kGrit', 'kEmb']) S[k].visible = !ar && on;
    /* spillerens lapp */
    const H = ar ? { vis: 0 } : heroAt(t); S.hero.visible = !!H.vis; S.heroC = null;
    if (H.vis) { S.hero.position.set(H.p[0], H.p[1], H.p[2]); S.hero.rotation.set(0, H.yaw, H.rz, 'YZX'); S.HT.uHt.value.set(H.amp, 0.5 + 6 * H.amp, t, 0); S.HT.uHd.value.set(H.dis, 1 - 0.55 * (H.hold || 0), 0.5 * H.dis, 0); S.heroC = [H.p[0], H.p[1] - 0.12, H.p[2]]; }
    /* tråden til himmels */
    { const t1 = t - Q.THREAD, t2 = t - Q.THR2; let tk = 0, ta = 0, A0 = [0, CRY[1] + CRH, 0];
      if (!ar && t1 >= 0 && t < Q.BORN + 1.2) { tk = sm5(t1 / (Q.BORN - Q.THREAD - 0.15)); ta = min(1, t1 / 0.3) * (1 - sm5((t - Q.BORN) / 1.0)); }
      else if (!ar && t2 >= 0 && t < Q.BORN2 + 1.2) { tk = sm5(t2 / (Q.BORN2 - Q.THR2 - 0.1)); ta = min(1, t2 / 0.3) * (1 - sm5((t - Q.BORN2) / 1.0)); A0 = [HOVT[0], HOVT[1] - 0.12, HOVT[2]]; }
      S.thread.visible = ta > 0.01; S.thread.position.set(A0[0], A0[1], A0[2]); S.TH.uK.value.set(Math.pow(tk, 2.4), ta * 0.8, 0, 0); } };

  /* ---------- Kameraene: der et menneske kunne stått. Lavt og på stativ i det store, og korte klipp først etter treffet. ---------- */
  const ACAM = [-0.55, 0.5, 3.5, 40], FCAM = [-0.42, 0.2, 2.35, 38];   /* jg1: arenakameraet litt høyere (før y 0,22) */
  const aimAt = (cp, fv, home, px, kq) => { const tg = [cp[0], cp[1], cp[2] - 3]; for (let i = 0; i < 18; i++) { K.cam(cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], fv); const q = K.proj(home[0], home[1], home[2]); tg[0] -= (px[0] - q.x) * kq; tg[1] += (px[1] - q.y) * kq; } return tg; };
  const CUT = [0, 4.9, 8.4, PRE, Q.CLOSE, Q.WIDE, Q.LOW, Q.FREE, Q.TAG, Q.LAST];
  let TGL = null;
  const SRC = [
    /* 1 toppen om natta: treet med lappene mot himmelen, kometen lavt bak, og noe som ikke er papir, som henger blant dem */
    t => { const k = sm5(t / 5.4); return [mix(0.75, 0.55, k), -1.5, mix(7.6, 7.25, k), -1.0, mix(1.05, 1.2, k), 0, 42]; },
    /* 2 tett på det nye ønsket. Så tennes en spalte av lys inne i krystallen bak, og kameraet følger lyset dit */
    t => { const k = sm5((t - Q.SLIT + 0.2) / 2.0); return [-0.2, 0.6, 1.17, mix(-0.46, -0.04, k), mix(0.62, 0.36, k), mix(0.2, 0, k), mix(22, 46, k)]; },
    /* 3 under treet, opp langs tråden: den går til himmels, og en ny stjerne tennes der den ender */
    t => { const k = sm5((t - 8.4) / 3.4); return [0.95, -0.78, 1.25, 0.95 + mix(-0.2, -0.32, k) * 10, -0.78 + mix(0.72, 0.86, k) * 10, 1.25 + mix(-0.6, -0.5, k) * 10, 54]; },
    /* 4 det vide, på stativ: låta starter. Stjerneskudd, lappene som dras mot puppen, stjernen som vokser rett over den */
    t => { const k = sm5((t - PRE) / 5.6); return [mix(0.7, 0.55, k), -1.55, mix(7.0, 6.8, k), -0.3, mix(1.75, 1.85, k), 1.0, 56]; },
    /* 5 på bakken under puppen, opp langs dommens retning: sprekkene, ringene, holdet i mørket, og strålen som kommer rett ned i linsa */
    t => { const k = sm5((t - Q.CLOSE) / 4.6), c = add(CRY, add(mul(DSD, -mix(2.25, 2.05, k)), [0.3, 0, 0])), g = add(CRY, mul(DSD, 3)); return [c[0], max(c[1], -1.02), c[2], g[0] + 0.1, g[1], g[2], 40]; },
    /* 6 det vide igjen: strålen står i hele sin lengde, og verden svarer */
    () => [1.95, -1.72, 8.7, -0.4, 1.55, 0.5, 58],
    /* 7 lavt langs bakken: støvet ruller over oss, og brennende lapper daler */
    t => { const k = sm5((t - Q.LOW) / 2.2); return [-2.6, -1.22, 3.4, mix(0.4, 0.2, k), mix(-0.35, -0.15, k), 0.2, 50]; },
    /* 8 der puppen hang: han svever sammenkrøpet i støvet, og båndene vikler seg ut */
    t => { const k = sm5((t - Q.FREE) / 4.8); return [mix(-0.55, -0.45, k), 0.2, mix(1.27, 1.17, k), 0, 0.22, 0, 36]; },
    /* 9 lappen kommer ned, det tredje øyet åpner seg, og kameraet følger tråden opp til den nye stjernen */
    t => { const k = 0.82 * sm5((t - Q.THR2 - 0.25) / 1.3); return [0.62, 0.2, 1.5, mix(-0.14, 0.62 + DSD[0] * 8 + 0.3, k), mix(0.26, 0.2 + DSD[1] * 8, k), mix(0.08, 1.5 + DSD[2] * 8, k), mix(36, 46, k)]; },
    /* 10 til slutt, som i kampen: han åpner øynene og ser på oss */
    () => { const g = TGL || [FCAM[0] - 0.3, 0.3, 0]; return [FCAM[0], FCAM[1], FCAM[2], g[0], g[1], g[2], FCAM[3]]; }];
  const RIG = ['kran', 'hand', 'hand', 'stativ', 'stativ', 'stativ', 'stativ', 'hand', 'hand', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.5, z: 1, amp: i === 1 || i === 7 || i === 8 ? 0.6 : 1 }));
  const late = (S, t) => { const cp = K.camPos(); S.sky.position.copy(cp);
    /* spalten: en loddrett stripe av lys foran magen (lyset har øyets form, ikke en kule) */
    const e3 = S.e3 || 0; S.slit.visible = S.slit2.visible = e3 > 0.02; if (e3 > 0.02) { const p = S.eyeW; for (const [m, w, hh, a] of [[S.slit, 0.014 + 0.012 * e3, 0.34 * e3, 0.3], [S.slit2, 0.12, 0.1 * e3, 0.07]]) { m.position.set(p[0], p[1], p[2]); K.face(m); m.scale.set(w, hh + 0.02, 1); m.material.uniforms.uA.value = a * e3 * (0.9 + 0.1 * sin(t * 9)); } } };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(); if (i === 9 && !TGL) TGL = aimAt(FCAM, FCAM[3], [0, 0, 0], [330, 246], 0.0036);
    const q = W.JICAM || LIVE[i](t); K.near(0.08); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); const P = S.post; P.vig = 0.5;
    if (i === 0) P.fade = 1 - seg(t, 0.15, 2.0);
    if (i >= 4 && i <= 6) P.sh = X.hk(S, t, Q.HIT, 1.5, i === 4 ? 2.6 : 3.2, 'e', IMP) + X.rk(S, 0.3 * (S.bI || 0), 2.6);
    if (W.JIHOOK) W.JIHOOK(S, t); }]);

  const ENV = { rim: '#ffe6b8', glow: '#000000', fog: '#2a3a60', glowH: 1, ink: '#10152c' };
  G3D.def('c3:385', { len: Q.LEN, hold: 1, R: Q.CRY, at: -PRE, fig: 2, models: ['jirachi'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { stage(S, t, 0); const w = wishes(o)[0]; if (w !== S.wkey) { S.wkey = w; drawWish(S.wcv, w); S.wtx.needsUpdate = true; }
      const b = bodyAt(t), h = t - Q.HIT, e3 = bump(t, Q.EYE3, Q.EYE3 + 0.7, Q.LAST + 0.15, Q.LAST + 0.6); S.e3 = e3; S.b = b;
      S.f.root.visible = h > 0.9; actFig(S, t, b, e3);
      /* øyets lys: svakt gjennom krystallen før, og fullt når det åpner seg på magen */
      const ew = h < 0 ? [CRY[0], CRY[1], CRY[2] + 0.05] : bellyW(b, 0.05), ei = h < 0 ? 0.42 * (S.sl || 0) * (1 + 0.6 * sm5((t - Q.BASS) / 6)) : 1.5 * e3; S.eyeW = bellyW(b, 0.02);
      S.LU.uEye.value.set(ew[0], ew[1], ew[2], ei); S.FP.uJe.value.set(ew[0], ew[1], ew[2], ei * 0.45); S.FP.uJd.value.set(S.LU.uDm.value.x, 0, 0, 0);
      S.fan.position.set(S.eyeW[0], S.eyeW[1], S.eyeW[2]); S.fan.rotation.set(b.pitch, b.yaw, 0, 'YXZ'); S.fan.visible = e3 > 0.02; S.fan.material.uniforms.uA.value = 0.3 * e3; S.fan.material.uniforms.uT0.value = Q.EYE3 + 0.25; },
    shots: SHOTS });

  /* ---------- Lydene: plassholdere av pakkens egne lyder og appens toner, lagt på hendelsene. Det som mangler (vind på en fjelltopp, papir, en dyp tone under
     himmelen) står i work/raids3d/jirachi/fable.md. Stjerneskuddene har ingen lyd, og han har ikke noe brøl: bare det lille skriket til slutt. ---------- */
  const LINES = ['A wish was left under the comet.', 'Jirachi chose Doom Desire as its destiny!'], LT = [[Q.LINE, 4.5], [Q.THR2 + 0.2, Q.LAST + 0.1]], CPS = 24;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  /* Ekte lyder fra pakken først (navnene «Jirachi …»; lista med kilde og id står i work/raids3d/jirachi/fable.md), ellers plassholdere av pakkens angrepslyder.
     Ingen lyse pling (Jazz 11.12): tonene som er igjen, er dype og myke, og tekstlyden er en lav sinus. */
  const real = (n, v, o) => pks('Jirachi ' + n, v, o), inPack = n => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx && m.sfx[n]); } catch (_) { return false; } };
  X.snd.jivind = () => { if (!real('Night Wind', 1.1, { len: 13.5, fade: 4 })) pks('Giratina Wind', 0.14, { len: 13, fade: 4 }); return []; };
  X.snd.jitekst = k => { if (hasT()) { const L = LINES[k || 0]; let n = 0; for (let i = 0; i < L.length; i++) { if (L[i] === ' ') continue; if (n++ % 2 === 0) tone(i % 5 === 0 ? 392 : 330, i / CPS, 0.04, 0.04, 'sine'); } } return []; };
  X.snd.jispalte = () => { if (!real('Glow', 0.5, { len: 2.6, fade: 1.6 })) { pks('Wish', 0.16, { rate: 0.5, len: 2.4, fade: 1.6 }); if (hasT()) tone(262, 0, 1.8, 0.035, 'sine', 264); } return [12]; };
  X.snd.jitraad = k => { if (!real('Rise', k ? 0.28 : 0.7, { len: 2.8, fade: 1 })) { if (hasT()) { tone(196, 0, 2.6, 0.03, 'sine', 392); tone(294, 0.2, 2.4, 0.014, 'sine', 588); } } return []; };
  X.snd.jifodt = () => { if (!real('Star', 0.45, { len: 1.8, fade: 1.1 })) { if (hasT()) { tone(523, 0, 1.1, 0.055, 'sine'); tone(392, 0.02, 1.4, 0.04, 'sine'); } } return [15]; };
  X.snd.jidrag = () => { if (!real('Paper Gust', 0.38, { len: 6.5, fade: 2 })) pks('Ominous Wind', 0.3, { rate: 0.7, len: 3.4, fade: 2 }); return [20, 30, 20]; };
  X.snd.jiring = k => { if (!real('Rune', 0.4 + 0.1 * (k || 0), { rate: 0.95 + 0.1 * (k || 0), len: 1.4, fade: 0.7 })) pks('Doom Desire part1', 0.2 + 0.08 * (k || 0), { rate: 0.9 + 0.12 * (k || 0), len: 1.2, fade: 0.6 }); return [25]; };
  X.snd.jisug = () => { if (typeof swell === 'function') swell(170, 0, 0.6, 0.1, 'sine', 430); return []; };
  X.snd.jidom = () => { const r = real('Impact', 0.95, { len: 4, fade: 2 }), g = real('Shatter', 0.7, { len: 2.4, fade: 1.2 }); if (!r) { pks('Doom Desire part2', 0.95, { len: 3.2, fade: 1.6 }); pks('Power Gem', 0.5, { rate: 0.7, len: 1.4, fade: 0.9 }); if (typeof noise === 'function') noise(0, 0.35, 0.2, 5200, 500); }
    if (!g) pks('Ice Shard', 0.4, { rate: 1.25, len: 1.1, fade: 0.7 }); if (hasT()) { tone(46, 0, 2.6, 0.34, 'sine', 24); tone(92, 0, 0.9, 0.12, 'sine', 40); } return [200, 40, 300]; };
  X.snd.jiglor = () => { real('Embers', 0.25, { len: 7, fade: 3 }); return []; };
  X.snd.jivikle = () => { if (!real('Ribbons', 0.3, { len: 4, fade: 2.4 })) pks('Silver Wind', 0.2, { rate: 0.8, len: 3.6, fade: 2.4 }); return []; };
  X.snd.jioye = () => { if (!real('Eye', 0.8, { len: 2.6, fade: 1.6 })) { pks('Wish', 0.3, { rate: 0.6, len: 2.4, fade: 1.6 }); if (hasT()) tone(330, 0, 1.8, 0.035, 'sine'); } return [20, 20, 40]; };
  X.sfx.push('Giratina Wind', 'Wish', 'Ominous Wind', 'Doom Desire part1', 'Doom Desire part2', 'Power Gem', 'Ice Shard', 'Silver Wind', ...['Night Wind', 'Glow', 'Rise', 'Star', 'Paper Gust', 'Rune', 'Impact', 'Shatter', 'Embers', 'Ribbons', 'Eye'].map(n => 'Jirachi ' + n).filter(inPack));
  const CUES = [[0.05, 'jivind'], [Q.LINE, 'jitekst', 0], [Q.SLIT, 'jispalte'], [Q.THREAD, 'jitraad'], [Q.BORN, 'jifodt'], [Q.BASS - 0.1, 'jidrag'], [Q.R1, 'jiring', 0], [Q.R2, 'jiring', 1], [Q.DARK, 'jisug'], [Q.HIT, 'jidom'], [Q.HIT + 0.8, 'jiglor'],
    [Q.UNW, 'jivikle'], [Q.EYE3, 'jioye'], [Q.THR2, 'jitraad', 1], [Q.THR2 + 0.2, 'jitekst', 1], [Q.BORN2, 'jifodt'], [Q.CRY, 'cry']];

  /* ---------- Filmen i CINE: lyset, teksten, navnet og lydene ---------- */
  const SKIN = { bg: '#05070f', top: '#7fe6d6', bot: '#1c3c66', cap: '#a8f0e4', grad: ['#fffbe0', '#ffd96a', '#d99a2a'], lv: '#e8f6ff', ink: [4, 6, 16] };
  const lineDraw = (x, t) => { for (let j = 0; j < LINES.length; j++) { const L = LINES[j], t0 = LT[j][0], t1 = LT[j][1], a = t - t0; if (a < 0 || t > t1 + 0.4) continue; const f = C.fontN(), n = min(L.length, floor(a * CPS) + 1), n0 = t > t1 ? floor((t - t1) / 0.4 * L.length) : 0; if (n0 >= n) continue;
      x.textBaseline = 'alphabetic'; x.textAlign = 'left'; let px = 12; x.font = `${f[1]}${px}px ${f[0]}`; while (px > 8 && x.measureText(L).width + L.length > 240) { px -= 1; x.font = `${f[1]}${px}px ${f[0]}`; }
      const ws = [...L].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2); x.fillStyle = '#dff6f0'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(L[i], xx, 176); xx += ws[i]; } } };
  const REG = { spid: 385, skin: SKIN, cues: CUES,
    look(S, t, P, q) { const b = S.bI || 0; P.bloom = 0.42 + 0.08 * b; P.bloomT = 0.62; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.4; P.vigc = '#0a1230'; P.grain = 0.03; P.grade = { tint: '#fff6ea', sat: 1.1, con: 1, lift: '#0a1024', exp: 1.06 }; },
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Jirachi', cap: 'Mythical Pokémon', skin: SKIN })); } };
  /* ---------- Den mørke utgaven bak nøkkelen: G3D.alt[385] = 'mørk' (eller 'mork') spiller v1 (c3/385mork.js, filmen 'c3:mork_385') i stedet; fila hentes bare da.
     Jazz 11.12 om de to: «Likte v2 (den lyse bedre).» Samme mønster som de gamle utgavene i c3/483.js. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f385 = X.f385 || {}; X.r385 = (ver, d) => { X.f385[ver] = grab('c3:' + ver + '_385', d); };
  const altV = () => /(^|[^a-zæøå0-9])m(ø|o)rk([^a-zæøå0-9]|$)/.test(alt()) ? 'mork' : '', altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f385[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '385' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 385' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:385', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_385')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f385[v]; return A && G3D.isReady('c3:' + v + '_385') ? A.draw(t, P, cur) : draw0(t, P, cur); }; }

  /* ---------- Arenaen i kampen ('c3:385a'): toppen slik filmen sluttet. Det svidde treet til venstre (greina som bar puppen er borte, så ingenting står bak ham),
     sprekkene som ulmer i steinen under ham, kometen lavt bak og stjerneskuddene som fortsatt faller. Han er Gen 5-bildet lyst av stedet: kaldt fra kometen bak.
     Når stedet slår til, flammer dommens stjerne opp og sprekkene lyser. I raseriet kommer ringene tilbake rundt stjernen, og stjerneskuddene tetner. ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(385, { yh: 196, use: [], pose: { cz: 1.1, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#01020a'); gr.addColorStop(0.7, '#050a18'); gr.addColorStop(1, '#0a1626'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(206,222,255,${(0.2 + 0.6 * rnd(i, 5)).toFixed(2)})`; g.fillRect(floor(512 * rnd(i, 1)), floor(190 * rnd(i, 2)), 1, 1); }
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#10141e'); gf.addColorStop(1, '#080a10'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Doom Desire part2']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(385, { home: [0, 0, 0], foe: [377, 158], me: [190, 372],   /* jg1: home 40 over føttene, så steintoppen står der spriten står */ models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACAM[3], cp: ACAM.slice(0, 3), kq: 0.005, tg: [ACAM[0] - 0.2, 0.1, 0] }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.slit.visible = S.slit2.visible = S.fan.visible = false; return S; },
    dress(S, K, T) { const m = K.ray(190, 372, GY0 + 0.25); S.meG = [m.x, m.z]; const r = K.boulder(0.85, 33, { d: 3, j: 0.16, sy: 0.5, flat: 1, cap: 0.3, mat: S.mRock }); r.position.set(m.x, gy(m.x, m.z) + 0.02, m.z); r.frustumCulled = false; S.scene.add(r);
      S.kA = (() => { const n = 44, T3 = (x, y, z) => new T.Vector3(x, y, z), A = new Float32Array(n * 4), B = new Float32Array(n * 4), D = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) { const a = rnd(i, 301) * TAU, r2 = 0.4 + 3 * rnd(i, 302); A.set([IMP[0] * 0.5 + cos(a) * r2, GY0 + 0.1 + 0.5 * rnd(i, 303), IMP[2] * 0.5 + sin(a) * r2, 0.005 + 0.007 * rnd(i, 304)], i * 4); B.set([0.2 * (rnd(i, 305) - 0.5), 0.35 + 0.6 * rnd(i, 306), 0.2 * (rnd(i, 307) - 0.5), 0.16], i * 4); D.set([rnd(i, 308), 7 * rnd(i, 309), 3 + 3 * rnd(i, 310), 0], i * 4); }
        const U = { uT0: K.uv(0), uLoop: K.uv(1), uG: K.uv(0), uKd: K.uv(0.5), uSh: K.uv(0.06), uSw: K.uv(T3(WIND0[0] * 0.5, 0.05, WIND0[2] * 0.5)), uC0: K.uv(T3(0.85, 0.75, 1)), uC1: K.uv(T3(0.6, 0.36, 1)), uC2: K.uv(T3(0.2, 0.08, 0.5)), uA: K.uv(0.8) };
        const m2 = new T.Mesh(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [A, 4], aV: [B, 4], aS: [D, 4] }), K.shader(STV, STF, U, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m2.frustumCulled = false; m2.renderOrder = 7; S.scene.add(m2); return m2; })(); },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.2) : 0; stage(S, Q.LEN + 8 + t, 1, { rg, zap }); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.rg = rg; S.zap = zap; S.pu = 0.5 + 0.5 * sin(TAU * t / 6.2); },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0, pu = S3.pu || 0;
      C.lightSet({ amb: C.blend('#aab4d2', '#a8a4dc', rg), sat: 1, lift: '#0a1024', lights: [{ col: '#c9b6ff', a: 0.1 + 0.12 * rg + 0.4 * zap, h: 0.5 }, { col: '#8fe0d6', a: 0.06 + 0.05 * pu, h: 0.3 }], rim: [{ col: '#ffe6b8', dx: ASJ ? 0.35 : -0.35, dy: ASJ ? 1 : -1, a: 0.75 }, { col: '#b89cff', dx: ASJ ? -0.2 : 0.2, dy: ASJ ? 1 : -1, a: 0.2 + 0.5 * rg + 0.6 * zap }],
        me: { amb: '#aab4d2', sat: 0.97, lights: [{ col: '#c9b6ff', a: 0.12 + 0.4 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ffe6b8', dx: ASJ ? 0.3 : -0.3, dy: ASJ ? 1 : -1, a: 0.55 }] } });   /* asj (ka1): kantlyset fra kometen bak ham, oppe til venstre (CMD). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.foe[0], As.foe[1] + 4, 34 * As.fk, { a: 0.5, col: '#01020a', sy: 0.16 });   /* jg1: på steinen (før + 30) */ C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.45, col: '#02030a', sy: 0.2 });
      P.bloom = 0.4 + 0.25 * zap; P.bloomT = 0.62; P.vig = 0.2 + 0.1 * rg; P.vigc = '#0a1230'; P.grain = 0.03; P.grade = { tint: '#fff6ea', sat: 1.1, con: 1, lift: '#0a1024', exp: 1.06 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.1 * zap; } });
})();
