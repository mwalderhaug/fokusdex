'use strict';
/* Fokusdex – Meloetta i 3D (steg 5.5, bygget av Fable 11.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(648).
   'c3:648'  introen «Lysekrona». Et forlatt hoffteater om natta. Månen står i hullet der lysekrona en gang hang, og vraket av krona ligger i månestrålen på forscenen.
             Meloetta synger alene for den tomme salen, og sangen er lyset: tonene lager ringer i regnvannet, krystallene fra krona er notene som løfter seg én for én,
             lysflekkene deres feier over losjene, og rampelysene tennes når hun glir forbi. I låtas eget hull trekker hun pusten, og på smellet går fem linjer av lys
             (notelinjene, som håret hennes) som en bølge gjennom salen. Bak bølgen er huset et øyeblikk slik det var. Krystallene rir linjene opp og henger krona opp igjen.
             Så dør tonen, gullet renner ut ovenfra, og krystallene daler som snø og blir hengende rundt henne. Hun åpner øynene og ser oss: det første publikummet på lenge.
   'c3:648a' arenaen i kampen: forscenen slik filmen sluttet, med månestrålen, krystallene som henger og gløder, og den mørke salen bak.
   1 enhet = 1 m. Scenegulvet er y = 0, sceneåpningen står i z = 0, og salen ligger mot +z (bakveggen i z = 26). Hun synger i C0 på forscenen. Hun er 1,2 m fra hårtuppen til
   pynten på hodet (0,6 m i Pokédex): huset er et lite hoffteater med en sceneåpning på 11 m, så stolene (0,56 m brede), rampelysene og krona er målestokken.
   KROPPEN: modellen (3DS) har ingen animasjoner. Holdningen og bevegelsen skrives her med riggen i figurens egne akser (G3C.rig: X venstre, Y opp, Z fram), etter
   bevegelseskortet (work/raids3d/meloetta/bevegelse_kort.md): Aria svever og går aldri, armene åpnes ut og ned med myke albuer når hun synger, øynene er lukket og
   munnen åpen, og håret (seks ledd) henger etter og står ut når hun dreier. Munnen og øynene er ruter i hvert sitt teksturark.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/meloetta/fable.md. Dreieboka: work/raids3d/meloetta/dreiebok.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], ramp = (t, a, b) => sm5((t - a) / (b - a));
  const alt = () => String((G3D.alt && G3D.alt[648]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};

  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (målt i 10 ms-steg med work/raids3d/meloetta/verktoy/laat.py: når tonens eget bånd passerer en tidel av toppen).
     Filmens klokke starter PRE sekunder før låta (def.at = −PRE): forspillet har bare stedets egne lyder. Den spinkle delen er én stemme i fire fraser (P1–P4), så kommer
     låtas eget hull og smellet der bassen og hele følget går inn, og melodien går en gang til (FS, G2, D2, E2, TOP). Velges en annen start, flyttes PRE, og resten følger. ---------- */
  const PRE = 5.0, s2t = s => PRE + s;
  const SONG = { P1: [0.65, 1.39, 2.11, 3.41, 4.05, 5.41, 6.12], P2: [8.26, 9.43, 10.11, 11.34, 12.11], P3: [16.18, 17.38, 18.07, 19.49, 20.21, 21.38, 22.08, 22.13, 22.79], P4: [24.15, 24.76, 25.44, 27.40, 28.11],
    HOLE: 31.0, SLAM: 32.53, FS: 33.90, G2: 34.56, D2: 35.84, E2: 36.57, TOP: 38.63, LOW: 39.60, NAME: 40.62 };
  const Q = { DOOR: 0.45, SHUT: 4.75, P1: SONG.P1.map(s2t), P2: SONG.P2.map(s2t), P3: SONG.P3.map(s2t), P4: SONG.P4.map(s2t), HOLE: s2t(SONG.HOLE), SLAM: s2t(SONG.SLAM), FS: s2t(SONG.FS), G2: s2t(SONG.G2),
    D2: s2t(SONG.D2), E2: s2t(SONG.E2), TOP: s2t(SONG.TOP), LOW: s2t(SONG.LOW), NAME: s2t(SONG.NAME) };
  Q.HIGH = Q.P3[8]; Q.LAST = Q.P4[4]; Q.LEN = Q.NAME + 1.9;
  /* tonene stemmen synger (start, slutt): munnen er åpen i dem og lukket mellom, og støvet i strålen får et puff på hver */
  const NOTES = (() => { const L = [], put = (a, e) => { for (let i = 0; i < a.length; i++) L.push([a[i], i + 1 < a.length ? a[i + 1] - 0.06 : e]); };
    put(Q.P1, s2t(7.9)); put(Q.P2, s2t(15.9)); put(Q.P3, s2t(24.0)); put(Q.P4, s2t(30.9)); L.push([Q.SLAM, s2t(40.4)]); return L; })();

  /* ---------- MÅLENE (meter) ---------- */
  const C0 = [0, 0, 1.9];                               /* der hun synger: midt i månestrålen på forscenen */
  const HOLE = [-1.7, 11.5, 4.3];                       /* hullet i taket, der lysekrona hang */
  const MD = nrm(sub(C0, HOLE));                        /* månestrålens retning (14° fra loddrett) */
  const MU = nrm(cross(MD, [0, 0, 1])), MV = cross(MD, MU), R0 = 2.05;   /* strålens tverrsnitt og radius */
  const axisAt = y => add(HOLE, mul(MD, (y - HOLE[1]) / MD[1]));        /* punktet på strålens akse i høyden y */
  const PC = axisAt(7.1);                               /* der krona henger igjen */
  const HW = 8.5, ZS = 0.6, ZC = 17.5, ZB = ZC + HW;    /* salen: halv bredde, sceneveggen, buens sentrum og bakveggen */
  const OPW = 5.5, zFront = x => 4.0 - 0.035 * x * x;   /* sceneåpningens halve bredde, og forscenens kant mot graven */
  const archY = x => 7.3 + 1.1 * Math.sqrt(max(0, 1 - (x / OPW) * (x / OPW)));
  const FY = z => -1.1 + 0.05 * max(0, z - 7);          /* gulvet i salen (stiger bakover) */
  const TIER = [1.9, 4.9, 7.9], BAY = 2.1, CEIL = 11.5; /* losjeradene (underkanten av brystningen), bredden på en losje og taket */
  const FIGH = 1.2;                                     /* figurens høyde */

  /* ---------- GLSL: husets lys, felles for alt i stedet ----------
     Månestrålen er en skjev sylinder fra hullet (uMoonH, uMoonD) med et ujevnt omriss og skyggene av takbjelkene, så lyset har hullets form der det lander.
     Rundt strålen spres litt lys (sc), og lyspølen på gulvet kaster et gjenskinn opp (bn). Døra bak i salen legger en kile ned midtgangen (doorL). Krystallene kaster
     flekker som vandrer (fleck: en rute per fasett, sett fra krystallenes midtpunkt), rampelysene lyser opp og inn mot scenen (footL), og krona lyser når den henger (chanL).
     Minnet (memK): innenfor bølgens front (uMem.x fra uMemO) og under uMem.z er huset slik det var, og fem linjer av lys går i fronten (ringK: notelinjene). */
  const LIT = `uniform vec3 uMoonH, uMoonD, uMoonU, uMoonV, uMoonC, uAmbC, uFtC, uChC, uMemO, uGoldC, uDoorC, uFlkP;
uniform vec4 uMoon, uDoor, uFlk, uCh, uMem; uniform float uFt[11]; uniform float uRing, uBnc;
float holeK(vec2 q, float soft){ float a = atan(q.y, q.x), r = length(q), R = uMoon.x * (1. + .16 * sin(a * 3. + 1.3) + .09 * sin(a * 7. + .4) + .05 * sin(a * 13. + 2.));
  float k = 1. - smoothstep(R - soft, R + soft, r);
  k *= smoothstep(.11, .11 + soft * 1.3, abs(q.x * .96 + q.y * .28 - .28));
  k *= smoothstep(.06, .06 + soft * 1.3, abs(q.x * -.35 + q.y * .94 + .9));
  k *= smoothstep(.05, .05 + soft * 1.3, abs(q.x * .52 + q.y * .85 - 1.25)); return k; }
float shaftK(vec3 w){ vec3 r = w - uMoonH; float a = dot(r, uMoonD); return holeK(vec2(dot(r, uMoonU), dot(r, uMoonV)), .05 + .02 * max(a, 0.)) * step(-.4, a); }
float axisD2(vec3 w){ vec3 r = w - uMoonH; vec3 q = r - uMoonD * dot(r, uMoonD); return dot(q, q); }
float memK(vec3 w){ float d = length(w - uMemO) + (vn(w.xz * .7 + w.y * .9) - .5) * 1.4, f = 1. - smoothstep(uMem.x - uMem.y, uMem.x, d);
  return f * (1. - smoothstep(uMem.z - 1.3, uMem.z + .5, w.y + (vn(w.xz * 1.3 + 4.) - .5) * 2.2)) * uMem.w; }
float ringK(vec3 w){ if (uRing <= 0.) return 0.; float d = length(w - uMemO), s = 0.; for (int i = 0; i < 5; i++) { float x = d - (uMem.x - .3 - float(i) * .46); s += exp(-x * x * 70.); } return s * uRing; }
vec3 fleck(vec3 w, vec3 N){ if (uFlk.w <= 0.) return vec3(0.); vec3 d = w - uFlkP; float l = length(d); d /= l; float s = 0.; vec3 tint = vec3(0.);
  for (int j = 0; j < 2; j++) { float fj = float(j), ang = uFlk.x * (j == 0 ? 1. : -.63) + fj * 2.1, c = cos(ang), sn = sin(ang); vec3 e = vec3(d.x * c - d.z * sn, d.y, d.x * sn + d.z * c);
    vec2 uv = vec2(atan(e.x, e.z) * (9. + 4. * fj), e.y * (11. + 5. * fj)), id = floor(uv), f = fract(uv) - .5; float h = h21(id + fj * 17.);
    if (h > min(uFlk.y, 1.) * (uFlk.y > .9 ? .3 : 1.)) continue;
    f -= (h22(id + 3.1) - .5) * .5; float sz = .1 + .17 * fract(h * 37.), m = 1. - smoothstep(sz * .65, sz, abs(f.x) + abs(f.y) * 1.4);
    s += m * (.5 + .5 * fract(h * 91.)); tint += m * (.88 + .12 * cos(6.2832 * (fract(h * 53.) + vec3(0., .33, .67)))); }
  return tint * s * (max(dot(N, -d), 0.) * .75 + .25) * uFlk.w / (1. + l * l * uFlk.z) * mix(uMoonC, uChC, uFlk.y > .9 ? 1. : 0.); }
vec3 footL(vec3 w, vec3 N){ float fx = clamp(w.x + 5., 0., 10.); int i0 = int(floor(fx)), i1 = min(i0 + 1, 10); float I = mix(uFt[i0], uFt[i1], fract(fx)); if (I <= .001) return vec3(0.);
  vec3 L = vec3(clamp(w.x, -5., 5.), .24, 3.8 - .035 * w.x * w.x) - w; float l2 = dot(L, L); L /= sqrt(l2);
  return uFtC * I * smoothstep(-.3, .4, dot(-L, vec3(0., .5, -.866))) * (max(dot(N, L), 0.) * .8 + .2) / (1. + l2 * .2); }
vec3 chanL(vec3 w, vec3 N){ if (uCh.w <= .001) return vec3(0.); vec3 L = uCh.xyz - w; float l2 = dot(L, L); L /= sqrt(l2); return uChC * uCh.w * (max(dot(N, L), 0.) * .8 + .2) / (1. + l2 * .03); }
vec3 doorL(vec3 w, vec3 N){ if (uDoor.x <= .001) return vec3(0.); float dz = ${ZB.toFixed(1)} - w.z, hw = uDoor.y + dz * .085, k = (1. - smoothstep(hw, hw + .25 + dz * .035, abs(w.x - dz * uDoor.w))) / (1. + dz * dz * .01);
  return uDoorC * uDoor.x * k * (max(dot(N, vec3(0., .33, .944)), 0.) * .85 + .15); }
vec3 houseL(vec3 N, vec3 w, float ao, float m){ vec3 amb = uAmbC * (.62 + .38 * N.y) * ao;
  vec3 moon = uMoonC * uMoon.y * shaftK(w) * (max(dot(N, -uMoonD), 0.) * .9 + .1);
  vec3 sc = uMoonC * uMoon.y * (uMoon.z / (1. + axisD2(w) * .02)) * (.45 + .55 * ao);
  vec3 bl = vec3(uMemO.x, .15, uMemO.z) - w; float b2 = dot(bl, bl); vec3 bn = uMoonC * uMoon.y * uBnc * (max(dot(N, bl / sqrt(b2)), 0.) * .8 + .2) / (1. + b2 * .09);
  return amb + moon + sc + bn + doorL(w, N) + footL(w, N) + chanL(w, N) + uGoldC * m * (.62 + .38 * N.y) * (.4 + .6 * ao); }
vec3 shade(vec3 alb, vec3 albM, vec3 N, vec3 w, float ao){ float m = memK(w); vec3 a = mix(alb, albM, m); return a * houseL(N, w, ao, m) + (a + .2) * fleck(w, N) + vec3(1., .84, .5) * ringK(w) * (.3 + a); }
`;
  const HEAD = `varying vec3 vW, vN, vO; varying vec2 vUv;\n${CO}\n${LIT}`;
  const OUT = `gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.);`;
  /* gull, rødt og puss: det falmede (ruinen) og det som var (minnet). k = hvor mye av forgyllingen som sitter igjen på dette stedet (0–1) */
  const PAL = `const vec3 GILT = vec3(.62, .47, .2), GILTM = vec3(1.05, .78, .3), PLAS = vec3(.36, .39, .47), PLASM = vec3(.92, .86, .72), VELV = vec3(.2, .13, .17), VELVM = vec3(.62, .07, .09), WOOD = vec3(.13, .11, .11), WOODM = vec3(.34, .2, .11);
const vec3 IVY = vec3(.06, .15, .09);
vec2 ivyK(vec2 q, float grow){ float f = fbm(q * .42) + (vn(q * 1.9) - .5) * .28; vec3 v = voro(q * 6.5); return vec2(smoothstep(.56 - grow, .62 - grow, f) * smoothstep(0., .1, v.y - v.x + .03), .5 + .9 * v.z); }
float flake(vec3 w, float sc){ return smoothstep(.42, .58, vn(w.xy * sc + w.z * sc * .7) * .6 + vn(w.zy * sc * 2.3 + w.x) * .4); }
`;

  /* ---------- Materialene ---------- */
  /* Skallet: alt som er bygget fast i huset, i én flate med et nummer per del (aK): 1 brystningen på en losjerad (uv.y = 0–1 oppover), 2 undersiden, 3 bakveggen i losjene,
     4 håndlisten, 5 veggen i parkett, 6 gesimsen, 7 søyler, 8 skillevegger, 9 sceneveggen (med åpningen skåret ut), 10 forscenens front, 11 graven, 12 rekkverket mot graven,
     13 innsiden av sceneåpningen, 14 scenehuset bak teppet, 15 baktepppet (et malt lerret som henger skjevt). uv.x er lengden langs veggen (m), så losjene gjentas per BAY. */
  const SHV = `attribute float aK; varying vec3 vW, vN, vO; varying vec2 vUv; varying float vK;
void main(){ vUv = uv; vO = position; vK = aK; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const SHF = `${HEAD}${PAL}varying float vK; uniform vec3 uScC;
float tierY(float y){ return y < 4.9 ? 1.9 : y < 7.9 ? 4.9 : 7.9; }
float archY(float x){ return 7.3 + 1.1 * sqrt(max(0., 1. - x * x / ${(OPW * OPW).toFixed(2)})); }
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float k = vK, s = vUv.x, y = vW.y, m = memK(vW);
  float n1 = vn(vW.xz * 1.7 + vW.y * 2.1), n2 = vn(vec2(s * 3.1, y * 3.7) + 7.), bu = fract(s / ${BAY.toFixed(2)}) - .5, keep = flake(vW, 1.9), ao = 1., em = 0.;
  vec3 alb = PLAS * (.75 + .5 * n1), albM = PLASM * (.92 + .1 * n1); vec2 iv = vec2(0.);
  if (k < 1.5) { float v = vUv.y, rr = length(vec2(bu * 2.4, (v - .52) * 1.15)), med = 1. - smoothstep(.13, .16, rr), rng = 1. - smoothstep(.015, .03, abs(rr - .22));
    float fest = (1. - smoothstep(.045, .075, abs(v - (.6 - .2 * cos(bu * 6.2832))))) * step(.2, abs(bu)), bead = (1. - smoothstep(.05, .07, abs(v - .93))) + (1. - smoothstep(.05, .07, abs(v - .07)));
    float orn = clamp(med + rng + fest + bead, 0., 1.); alb = mix(alb, GILT * (.6 + .6 * n2), orn * (.25 + .75 * keep)); albM = mix(albM, GILTM * (.85 + .3 * n2), orn); ao = .7 + .3 * v; alb *= 1.25 - .5 * smoothstep(.5, .85, vn(vec2(s * 2.3, y * .3) + 5.)) * (1. - v * .5); iv = ivyK(vec2(s, y * 1.2), .07 + .1 * v); }
  else if (k < 2.5) { alb *= .5; albM = mix(PLASM * .6, GILTM * .8, step(.44, abs(bu))); ao = .5; }
  else if (k < 3.5) { float dm = .5 + .5 * sin(s * 13.) * sin(y * 10.); alb = mix(vec3(.1, .1, .14), VELV * (.7 + .4 * dm), keep); albM = VELVM * (.55 + .25 * dm); ao = .34; }
  else if (k < 4.5) { alb = VELV * (.9 + .5 * n1); albM = VELVM; }
  else if (k < 5.5) { float pan = smoothstep(0., .04, abs(fract(s / 1.05) - .5) - .4); alb = mix(WOOD * (1.1 + .5 * n2), WOOD * .6, pan); albM = mix(WOODM, GILTM * .7, pan); ao = .6; }
  else if (k < 6.5) { float dent = step(.5, fract(s * 3.)); alb = mix(alb, GILT * (.5 + .4 * dent), keep * .8); albM = GILTM * (.7 + .3 * dent); ao = .7; iv = ivyK(vec2(s, y * 1.2), .16); }
  else if (k < 7.5) { alb = mix(alb * .9, GILT * (.7 + .5 * n2), keep); albM = GILTM; iv = ivyK(vec2(s, y * 1.2), .08); }
  else if (k < 8.5) { alb = mix(vec3(.1, .1, .14), VELV, keep); albM = VELVM * .8; ao = .4; }
  else if (k < 9.5) { float x = vW.x, ax = abs(x), top = archY(x); if (ax < ${OPW.toFixed(1)} && y < top && y > -.02) discard;
    float d = ax < ${OPW.toFixed(1)} ? y - top : length(vec2(ax - ${OPW.toFixed(1)}, max(y - 7.3, 0.)));                           /* avstanden ut fra åpningen */
    float fr = 1. - smoothstep(.62, .68, d), ln = (1. - smoothstep(.02, .04, abs(d - .1))) + (1. - smoothstep(.02, .04, abs(d - .56))), along = ax < ${OPW.toFixed(1)} - .3 ? x : y;
    float leaf = smoothstep(.25, .6, abs(sin(along * 3.6)) * (1. - abs(d - .33) * 4.4)) * fr;
    float car = 1. - smoothstep(.95, 1., length(vec2(x / 1.25, (y - 9.35) / .82))), lyr = car * (1. - smoothstep(.04, .07, abs(length(vec2(x / .5, (y - 9.3) / .48)) - .8))) * step(9.05, y);   /* kartusjen øverst med en lyre */
    float pil = (1. - smoothstep(.5, .54, abs(ax - 7.05))) * step(-.2, y) * step(y, 9.9), flu = .6 + .4 * abs(sin(x * 16.));
    float gold = clamp(max(fr * (ln + leaf * .9 + .25), max(car * .55 + lyr, pil * flu * .8)), 0., 1.);
    alb = mix(alb, GILT * (.55 + .7 * n2), gold * (.2 + .8 * keep)); albM = mix(albM, GILTM * (.8 + .4 * n2), gold);
    { float st = vn(vec2(x * .9, y * .12) + 3.); alb *= 1. - .22 * smoothstep(.55, .85, st) * smoothstep(3., 10., y); }                 /* regnvann har rent nedover veggen */
    ao = .8; iv = ivyK(vec2(x, y) * 1.1, .05 + .16 * smoothstep(5., 11., y)); }
  else if (k < 10.5) { float pan = smoothstep(0., .03, abs(fract(vW.x / .9) - .5) - .42); alb = mix(WOOD * (1. + .5 * n2), WOOD * .5, pan); albM = mix(WOODM * .8, GILTM * .6, pan); ao = .55 + .45 * smoothstep(-2.3, 0., y); }
  else if (k < 11.5) { alb = WOOD * .5; albM = WOODM * .4; ao = .4; }
  else if (k < 12.5) { float br = step(-.3, y); alb = mix(WOOD * (.9 + .5 * n2), GILT * .7, br * keep); albM = mix(WOODM, GILTM, br); ao = .7; iv = ivyK(vec2(vW.x, y * 1.2) * 1.2, .05); }
  else if (k < 13.5) { alb = mix(alb, GILT * (.6 + .5 * n2), .3 + .7 * keep); albM = GILTM; ao = .7; }
  else if (k < 14.5) { vec2 b = vec2(vW.x + vW.z, y) * vec2(2.2, 5.); b.x += step(.5, fract(b.y * .5)) * .5; float mo = smoothstep(.04, .1, min(fract(b.x), fract(b.y))); alb = vec3(.085, .075, .08) * (.5 + .5 * mo) * (.7 + .6 * n1); albM = alb * 1.6; ao = .45; }
  else if (k > 15.5) { float v = vUv.y, sc = .62 * pow(abs(sin(bu * 6.2832)), .7); if (v < sc) discard; float tr = vn(vec2(s * 5., y * 3.)); if (tr > .62 + .3 * v && m < .5) discard;
    float fo = .7 + .3 * sin(s * 30.); alb = VELV * 1.2 * fo * (.7 + .5 * n1); albM = mix(VELVM * fo, GILTM, step(v, sc + .12)); ao = .6; }
  else { vec2 q = vUv; float cl = fbm(q * vec2(2.2, 4.) + 3.), ry = abs(sin(atan(q.x - .5, 1.15 - q.y) * 9.)), rip = vn(q * vec2(5., 2.) + 11.) + (1. - q.y) * .55;
    if (rip > 1.02 && m < .5) discard;                                                                                             /* lerretet er revnet nedenfra */
    vec3 sky = mix(vec3(.2, .3, .42), vec3(.06, .1, .2), q.y) + vec3(.3, .26, .2) * smoothstep(.5, .8, cl) * (1. - q.y);
    sky += vec3(.5, .4, .18) * smoothstep(.75, 1., ry) * smoothstep(1.3, .2, length(vec2(q.x - .5, 1.15 - q.y))) * .6; alb = sky * (.3 + .25 * keep); albM = mix(vec3(.05, .1, .22), vec3(.16, .26, .42), smoothstep(.2, .9, cl + q.y * .4)) + vec3(.9, .7, .3) * smoothstep(.8, 1., ry) * smoothstep(1.2, .2, length(vec2(q.x - .5, 1.15 - q.y))) * .35; ao = .5; }
  alb = mix(alb, IVY * iv.y * 2.2, iv.x * (1. - m));
  if (k < 8.5 && (k < 4.5 || k > 6.5)) { float ty = tierY(y), ds = (.5 - abs(bu)) * ${BAY.toFixed(2)}, dy = y - (ty + 2.05); em = .8 / (1. + (ds * ds * 4. + dy * dy * 1.3) * 3.2) + .7 * exp(-(ds * ds * 70. + dy * dy * 22.)); }   /* lampettene på søylene lyser opp hver losje */
  if (k > 8.5 && k < 9.5) { vec2 dq = vec2(abs(vW.x) - 7.05, y - 4.6); em = .9 / (1. + dot(dq, dq) * 1.4); }
  vec3 am = mix(alb, albM, m), col = am * (houseL(N, vW, ao, m) + uScC * em * m) + (am + .2) * fleck(vW, N) + vec3(1., .84, .5) * ringK(vW) * .5;
  ${OUT} }`;

  /* Scenegulvet: planker langs z, slitt og støvete, med regnvann i dammer rundt vraket. Dammene speiler: taket med hullet og månen, strålen, og henne (tMir: figuren
     tegnet fra et speilet kamera, K.draw). Tonene lager ringer (uRip: x, z, alder, styrke) og stående krusninger (uMir.y). */
  const BOF = `${HEAD}${PAL}uniform sampler2D tMir; uniform vec4 uMir, uRip[6], uPud[4]; uniform vec2 uRes;
vec3 envR(vec3 w, vec3 R){ float tt = (${CEIL.toFixed(1)} - w.y) / max(R.y, .04); vec3 hp = w + R * tt; float hk = shaftK(hp);
  vec3 sky = vec3(.04, .07, .15) + uMoonC * smoothstep(.9972, .9988, dot(R, -uMoonD)) * 2.4, ce = uAmbC * (.55 + .5 * vn(hp.xz * .4));
  vec3 q = (w + R * 2.5) - uMoonH; q -= uMoonD * dot(q, uMoonD); return mix(ce, sky, hk) + uMoonC * uMoon.y * .22 / (1. + dot(q, q) * .45) + uChC * uCh.w * .5 * smoothstep(.985, .999, dot(R, normalize(uCh.xyz - w))); }
void main(){ vec2 p = vW.xz; if (p.y > 4. - .035 * p.x * p.x) discard; vec3 N = vec3(0., 1., 0.), V = normalize(cameraPosition - vW); float m = memK(vW);
  float bi = floor(p.x / .17), bx = fract(p.x / .17), h = h21(vec2(bi, 3.)), jn = step(.99, fract(p.y / (2.2 + h * 1.6) + h * 7.));
  float gap = smoothstep(0., .07, bx) * smoothstep(1., .93, bx) * (1. - jn), grain = vn(vec2(p.x * 9., p.y * .9) + h * 30.), n1 = vn(p * 1.3), n2 = vn(p * 4.7 + 9.);
  vec3 alb = WOOD * (1.5 + 1.1 * h) * (.7 + .5 * grain) * (.3 + .7 * gap); alb = mix(alb, vec3(.3, .32, .38), smoothstep(.4, .75, n1 * .6 + n2 * .4) * .55);
  vec3 albM = WOODM * (.85 + .4 * h) * (.8 + .3 * grain) * (.45 + .55 * gap);
  float pk = 0.; for (int i = 0; i < 4; i++) { vec4 q = uPud[i]; vec2 d = (p - q.xy) * vec2(1., q.w); pk = max(pk, 1. - smoothstep(q.z * .82, q.z, length(d) + (n2 - .5) * .32 + (n1 - .5) * .3)); }
  pk *= 1. - m; alb *= 1. - .45 * smoothstep(0., .6, pk) * (1. - pk);                                                                  /* vått og mørkt rundt kanten */
  vec3 am = mix(alb, albM, m), col = am * houseL(N, vW, 1., m) + (am + .2) * fleck(vW, N) + vec3(1., .84, .5) * ringK(vW) * .5;
  if (pk > .01) { vec2 g = vec2(0.); for (int i = 0; i < 6; i++) { vec4 r = uRip[i]; if (r.w <= 0.) continue; vec2 d = p - r.xy; float l = length(d) + 1e-4, fr = r.z * .55, e = r.w * exp(-r.z * 1.1) * smoothstep(fr + .05, fr - .1, l) * smoothstep(fr - .6, fr - .1, l);
      g += d / l * cos(l * 34. - r.z * 18.) * e; }
    g += uMir.y * vec2(sin(p.x * 67. + p.y * 21. + uTime * 13.), cos(p.y * 59. - p.x * 17. - uTime * 11.)) * (.6 + .4 * n2);
    vec3 Nw = normalize(vec3(g.x * .5, 1., g.y * .5)), R = reflect(-V, Nw), rf = envR(vW, R);
    if (uMir.x > .5) { vec2 suv = gl_FragCoord.xy / uRes; suv.y = 1. - suv.y; suv += g * vec2(.05, .09); vec4 f = texture2D(tMir, suv); rf = mix(rf, f.rgb * .85, step(.5, f.a) * uMir.z); }
    float fz = .32 + .68 * pow(1. - max(V.y, 0.), 3.); col = mix(col, mix(vec3(.012, .016, .028), rf, fz) + vec3(.7, .8, 1.) * dot(g, g) * 3. * uMoon.y * shaftK(vW), pk); }
  ${OUT} }`;

  /* Gulvet i salen: en falmet løper i midtgangen og tre under stolene, med støv og puss som har falt ned. */
  const STF = `${HEAD}${PAL}void main(){ vec3 N = normalize(vN); vec2 p = vW.xz; float m = memK(vW), n1 = vn(p * 1.1), n2 = vn(p * 5.3 + 4.), ais = 1. - smoothstep(.72, .78, abs(p.x)), edge = ais * smoothstep(.56, .6, abs(p.x));
  vec3 alb = mix(WOOD * (1.1 + .6 * n2), VELV * (.9 + .4 * n2), ais); alb = mix(alb, GILT * .5, edge * .5); alb = mix(alb, vec3(.27, .29, .35), smoothstep(.45, .8, n1 * .55 + n2 * .45) * .6);
  alb = mix(alb, vec3(.38, .39, .42), step(.93, vn(p * 2.3 + 17.)) * step(.5, n2));                                                    /* pussbiter */
  vec3 albM = mix(WOODM * (.8 + .3 * n2), VELVM * (.9 + .2 * n2), ais); albM = mix(albM, GILTM, edge);
  vec3 col = shade(alb, albM, N, vW, .8); ${OUT} }`;

  /* Stolene (én flate, én stol per instans): falmet fløyel med støv på det som vender opp, og treverk med en forgylt list. aP = plass og dreining, aQ = velt (x, z), frø, størrelse. */
  const SEV = `attribute vec4 aP, aQ; attribute float aK; varying vec3 vW, vN, vO; varying vec2 vUv; varying float vK, vSd;
void main(){ vec3 p = position * aQ.w; float c = cos(aQ.x), s = sin(aQ.x); p.yz = mat2(c, s, -s, c) * p.yz; vec3 n = normal; n.yz = mat2(c, s, -s, c) * n.yz;
  c = cos(aQ.y); s = sin(aQ.y); p.xy = mat2(c, s, -s, c) * p.xy; n.xy = mat2(c, s, -s, c) * n.xy; c = cos(aP.w); s = sin(aP.w); p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz;
  vec3 w = p + aP.xyz; vW = w; vN = n; vO = position; vUv = uv; vK = aK; vSd = aQ.z; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const SEF = `${HEAD}${PAL}varying float vK, vSd;
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float n1 = vn(vO.xy * 9. + vSd * 40.), n2 = vn(vW.xz * 3.1), dust = smoothstep(.35, .8, N.y) * (.55 + .45 * n2);
  vec3 alb = vK < .5 ? VELV * (.75 + .6 * n1 + .5 * fract(vSd * 7.3)) : WOOD * (1.2 + .6 * n1), albM = vK < .5 ? VELVM * (.85 + .25 * n1) : WOODM;
  float trim = vK > .5 ? step(.52, vO.y) : 0.; alb = mix(alb, GILT * .7, trim * .6); albM = mix(albM, GILTM, trim); alb = mix(alb, vec3(.33, .35, .42), dust * .75);
  vec3 col = shade(alb, albM, N, vW, .55 + .45 * smoothstep(0., .8, vO.y)); ${OUT} }`;

  /* Teppet: to halvdeler bundet opp til sidene (uVal 0) og en kappe øverst (uVal 1). Foldene lages i hjørneskyggeren. I ruinen er stoffet falmet og revnet (hull og
     frynser nedenfra), og i minnet er det helt og rødt med gullbånd. uCur.x drar de frie kantene mot salen (pusten), uCur.y er trekken. */
  const CUV = `uniform vec4 uCur; uniform float uVal, uTime; varying vec3 vW; varying vec2 vUv; varying float vU, vF, vSd;
void main(){ float xs = uv.x * 2. - 1., sd = xs < 0. ? -1. : 1., u = abs(xs), y, x, z, fold; vSd = uVal > .5 ? 1. : sd;
  if (uVal > .5) { y = 7.15 + uv.y * 2.1; x = xs * 6.2; fold = sin(x * 9. + sin(x * 2.3) * 1.5); z = .42 + fold * .09 * (1.2 - uv.y) + sin(uTime * .6 + x) * .012 * (1. - uv.y) + uCur.x * .12 * (1. - uv.y); u = uv.x; }
  else { y = uv.y * 8.7; float yt = 3.1, xin = y > yt ? mix(4.7, .3, pow((y - yt) / (8.7 - yt), 1.6)) : 4.7 + .16 * sin(y * 1.7) * (1. - y / yt);
    float comp = (6.15 - xin) / 6.15; x = sd * mix(xin, 6.15, pow(u, .85)); fold = sin(u * 36. + sin(u * 9. + y * .35) * 1.3);
    float free = (1. - u) * (1. - smoothstep(0., 1.6, abs(y - yt)) * .85);                                                           /* fritt stoff: innerkanten, minst ved båndet */
    z = .16 + fold * mix(.2, .07, comp) + (sin(uTime * .7 + y * .5 + sd) * .03 + uCur.y * sin(uTime * 1.3 + u * 4. + y) * .05) * free + uCur.x * .85 * free * (.4 + .6 * (1. - y / 8.7)); }
  vec3 p = vec3(x, y, z); vW = p; vUv = uv; vU = u; vF = fold; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const CUF = `varying vec3 vW; varying vec2 vUv; varying float vU, vF, vSd; uniform float uVal;
${CO}
${LIT}
${PAL}void main(){ if (abs(vSd) < .999) discard; vec3 V = normalize(cameraPosition - vW), N = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(N, V) < 0.) N = -N; float m = memK(vW), y = vW.y;
  float t1 = vn(vec2(vU * 9., y * 1.1) + 2.), t2 = vn(vec2(vU * 31., y * 3.3) + 8.), bot = uVal > .5 ? 7.75 - .55 * pow(abs(sin(vW.x * 1.31)), .6) : 0.;
  if (uVal > .5 && y < bot) discard;
  float rag = uVal > .5 ? smoothstep(.62, .5, t1 * .7 + t2 * .3 - (y - bot) * .35) : smoothstep(.6, .46, t1 * .62 + t2 * .38 - (1.05 - y / 8.7) * .34 + .12);   /* 1 = revnet bort */
  if (rag > .5 && m < .5) discard;
  float gold = uVal > .5 ? step(y, bot + .16) : max(step(vU, .035), step(abs(y - 3.1), .13) * step(vU, .5)), sh = .62 + .38 * vF;
  vec3 alb = vec3(.25, .13, .16) * (.7 + .5 * t1) * sh; alb = mix(alb, vec3(.3, .31, .37), smoothstep(.55, .9, t2) * .45); vec3 albM = mix(vec3(.7, .06, .08) * sh, GILTM, gold);
  vec3 am = mix(alb, albM, m), col = am * houseL(N, vW, .85, m) * (1. + .5 * pow(1. - abs(dot(N, V)), 2.)) + (am + .2) * fleck(vW, N) + vec3(1., .84, .5) * ringK(vW) * .5;
  ${OUT} }`;

  /* Taket: et malt tak som flasser, med hullet der krona hang (skåret ut med strålens omriss, så bjelkene står igjen over hullet). */
  const CEF = `${HEAD}${PAL}void main(){ if (shaftK(vW + vec3(0., -.3, 0.)) > .5) discard; vec3 N = vec3(0., -1., 0.); vec2 p = vW.xz - vec2(0., 13.5); float r = length(p * vec2(1., .72)), a = atan(p.y, p.x), m = memK(vW);
  float n1 = vn(vW.xz * .8), keep = flake(vW.xzy, 1.1), ring = (1. - smoothstep(.06, .12, abs(r - 6.2))) + (1. - smoothstep(.05, .1, abs(r - 2.3))), spoke = (1. - smoothstep(.03, .06, abs(fract(a * 12. / 6.2832) - .5) - .46)) * step(2.3, r) * step(r, 6.2);
  vec3 sky = mix(vec3(.22, .3, .42), vec3(.5, .46, .4), smoothstep(.3, .8, fbm(vW.xz * .35))), alb = mix(PLAS * .7, sky * .45, keep * step(r, 6.2)); alb = mix(alb, GILT * .7, clamp(ring + spoke, 0., 1.) * (.3 + .7 * keep));
  vec3 albM = mix(mix(PLASM * .55, mix(vec3(.2, .32, .5), vec3(.6, .5, .42), smoothstep(.35, .8, fbm(vW.xz * .35))) * .8, step(r, 6.2)), GILTM * .9, clamp(ring + spoke, 0., 1.));
  float hd = shaftK(vW + vec3(0., -.3, 0.) + normalize(vec3(vW.x - uMoonH.x, 0., vW.z - uMoonH.z)) * -.35); alb = mix(alb, vec3(.5, .52, .58), hd * .8);   /* bruddkanten rundt hullet */
  vec3 col = shade(alb * (.8 + .4 * n1), albM, N, vW, .7); ${OUT} }`;
  /* Himmelen over hullet: natt, stjerner og månen. */
  const SKF = `varying vec3 vW; uniform vec3 uMoonD, uMoonC;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float md = dot(d, -uMoonD), st = step(.9965, h21(floor(d.xz / max(d.y, .2) * 90.))) * step(.3, d.y);
  vec3 col = vec3(.02, .035, .08) + vec3(.1, .14, .24) * pow(max(md, 0.), 24.) + uMoonC * (smoothstep(.9972, .9984, md) * 1.6 + pow(max(md, 0.), 900.) * .5) + vec3(.6, .7, .9) * st * .5;
  gl_FragColor = vec4(col, 1.); }`;

  /* ---------- Det som lever i huset ---------- */
  /* Månestrålen som volum: strålen gås gjennom i åtte steg inne i sylinderen (med takbjelkenes skygger og støv som driver), så den har form og mørke striper, ikke en jevn kjegle.
     uVol = (styrke, hvor mye støvet varierer, puls, mørkt innerst 0–1). Tegnes med forsiden når kameraet er utenfor, og med baksiden uten dybdeprøve når det er inni. */
  const VOF = `varying vec3 vW; uniform vec4 uVol;
${CO}
${LIT}
void main(){ vec3 ro = cameraPosition, rd = normalize(vW - ro), oc = ro - uMoonH; float rdD = dot(rd, uMoonD); vec3 a = rd - uMoonD * rdD, b = oc - uMoonD * dot(oc, uMoonD);
  float Rm = uMoon.x * 1.32, A = dot(a, a), B = dot(a, b), Cc = dot(b, b) - Rm * Rm, disc = B * B - A * Cc; if (disc < 0. || A < 1e-6) discard;
  float sq = sqrt(disc), t0 = max((-B - sq) / A, 0.), t1 = (-B + sq) / A;
  if (rd.y < -1e-4) { t1 = min(t1, -ro.y / rd.y); t0 = max(t0, (${CEIL.toFixed(1)} - ro.y) / rd.y); } else if (rd.y > 1e-4) { t1 = min(t1, (${CEIL.toFixed(1)} - ro.y) / rd.y); t0 = max(t0, -ro.y / rd.y); }
  if (t1 <= t0) discard; float dt = (t1 - t0) / 8., jit = bayer(gl_FragCoord.xy), acc = 0.;
  for (int i = 0; i < 8; i++) { vec3 p = ro + rd * (t0 + (float(i) + jit) * dt); float dn = 1. - uVol.y + uVol.y * 2. * vn3(p * vec3(1.1, .55, 1.1) + vec3(uTime * .05, uTime * .1, uTime * .04));
    vec3 q = p - uMemO; float pu = 1. + uVol.z * sin(length(q) * 5.5 - uTime * 9.) * exp(-dot(q, q) * .08); acc += shaftK(p) * dn * pu; }
  gl_FragColor = vec4(uMoonC * acc * dt * uVol.x, 0.); }`;
  /* Støvet i strålen: små fnugg som bare synes der månen treffer dem. De driver sakte, skyves utover av hver tone (uPf: munnen og alderen på puffet), dras mot henne når
     hun trekker pusten (uIn) og blåses ut av smellet (uBl). De største er avlange flak, ikke kuler. aP = plass i strålens rom (x, langs, z), aS = frø. */
  const DSV = `attribute vec3 aP; attribute float aS; varying float vA, vS; uniform vec3 uMoonH, uMoonD, uMoonU, uMoonV, uMth; uniform vec4 uMoon, uPf[3], uDs; uniform float uTime, uIn, uBl, uPs;
float holeK(vec2 q, float soft){ float a = atan(q.y, q.x), r = length(q), R = uMoon.x * (1. + .16 * sin(a * 3. + 1.3) + .09 * sin(a * 7. + .4) + .05 * sin(a * 13. + 2.));
  float k = 1. - smoothstep(R - soft, R + soft, r); k *= smoothstep(.11, .11 + soft * 1.3, abs(q.x * .96 + q.y * .28 - .28)); k *= smoothstep(.06, .06 + soft * 1.3, abs(q.x * -.35 + q.y * .94 + .9));
  k *= smoothstep(.05, .05 + soft * 1.3, abs(q.x * .52 + q.y * .85 - 1.25)); return k; }
void main(){ float t = uTime, s = aS * 6.2832, al = mod(aP.y - t * (.012 + .02 * aS), 1.) * 12.2;
  vec3 p = uMoonH + uMoonD * al + uMoonU * (aP.x * 4.4 + sin(t * .21 + s * 3.) * .22) + uMoonV * (aP.z * 4.4 + cos(t * .17 + s * 5.) * .22);
  p.y += sin(t * .31 + s * 7.) * .12;
  for (int i = 0; i < 3; i++) { vec4 f = uPf[i]; if (f.w < 0.) continue; vec3 d = p - f.xyz; float l = length(d) + 1e-3, fr = .25 + f.w * 2.4; p += d / l * (.34 * exp(-(l - fr) * (l - fr) * 5.) + .1 * smoothstep(fr, 0., l)) * exp(-f.w * .9) * uDs.y; }
  { vec3 d = uMth - p; float l = length(d) + 1e-3; p += d / l * min(l * .82, uIn * 2.4 / (1. + l * .28)); }
  { vec3 d = p - uMth; float l = length(d) + 1e-3; p += d / l * uBl * (2.5 + 4. * aS) / (1. + l * .1); p.y += uBl * .6 * aS; }
  vec3 r = p - uMoonH; float a = dot(r, uMoonD); vA = holeK(vec2(dot(r, uMoonU), dot(r, uMoonV)), .06 + .02 * max(a, 0.)) * step(.02, p.y) * uDs.x;
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float dc = max(-mv.z, .25); vS = clamp(uDs.z * (.35 + 1.5 * aS * aS) / dc, 1., 7.) * uPs; gl_PointSize = vS;
  vA *= smoothstep(.2, .6, dc) * (.45 + .55 * fract(aS * 17.3 + sin(t * (.7 + aS) + s) * .5)); }`;
  const DSF = `varying float vA, vS; uniform vec3 uMoonC;
void main(){ vec2 q = gl_PointCoord - .5; float k = 1.; if (vS > 2.4) { float an = vS * 37.; q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q; k = 1. - smoothstep(.15, .5, length(q * vec2(1., 2.4))); }
  gl_FragColor = vec4(uMoonC * vA * k * (vS > 2.4 ? .55 : .8), 0.); }`;
  /* Messingen i vraket: mørk bronse med irr, og et smalt blankt skjær der månen treffer. */
  const BRF = `${HEAD}${PAL}void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float n1 = vn3(vW * 6.), m = memK(vW);
  vec3 alb = mix(vec3(.22, .16, .08), vec3(.1, .2, .17), smoothstep(.45, .75, n1)), col = shade(alb, GILTM * .7, N, vW, .8);
  col += uMoonC * uMoon.y * shaftK(vW) * pow(max(dot(reflect(uMoonD, N), V), 0.), 18.) * .9 + uChC * uCh.w * pow(max(dot(reflect(-normalize(uCh.xyz - vW), N), V), 0.), 14.) * .5; ${OUT} }`;
  /* Krystallene: slipte dråper. Hver fasett har én tone (normalen regnes per flate), og den som speiler lyset mot kameraet, blinker. aG = (lys 0–1: ringer eller henger tent,
     frø, glød inni 0–1, synlig). Fargen går fra månehvitt til krona sitt varme lys med uCw. */
  const CRV = `attribute vec4 aG; varying vec3 vW; varying vec4 vG; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vG = aG; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const CRF = `varying vec3 vW; varying vec4 vG; uniform float uCw;
${CO}
${LIT}
void main(){ if (vG.w < .5) discard; vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float m = memK(vW), sk = shaftK(vW);
  vec3 Lc = mix(uMoonC, uChC, uCw), L = normalize(mix(-uMoonD, normalize(uCh.xyz - vW + vec3(0., .4, 0.)), uCw));
  float fac = pow(max(dot(reflect(-L, N), V), 0.), 9.), fr = pow(1. - max(dot(N, V), 0.), 2.), tw = step(.8, fract(dot(N, vec3(3.1, 5.3, 7.7)) * 3. + vG.y * 9.));
  vec3 col = vec3(.1, .13, .2) * houseL(N, vW, 1., m) * 2.2 + Lc * (sk * uMoon.y * (1. - uCw) + uCw * uCh.w * .5 + vG.x * .9) * (fac * 1.5 + fr * .35 + tw * .3);
  col += mix(vec3(1., .86, .6), vec3(1., .55, .2), fr) * vG.z * pow(1. - fr, 2.5) * 1.5 + Lc * vG.x * .28;
  ${OUT} }`;
  /* Glimtet i en krystall som ringer: et smalt kors av lys (en slipt kant som fanger lyset), ikke en rund kule. aG = (styrke, frø, varm 0–1, størrelse). */
  const GLV = `attribute vec4 aG; attribute vec3 aC; varying vec2 vQ; varying vec4 vG; void main(){ vG = aG; vQ = position.xy * 2.; vec4 mv = viewMatrix * vec4(aC, 1.); float sz = aG.w * (.6 + .4 * aG.x); mv.xy += position.xy * sz; mv.z += .05; gl_Position = projectionMatrix * mv; }`;
  const GLF = `varying vec2 vQ; varying vec4 vG;
void main(){ if (vG.x < .02) discard; float an = .5 + vG.y * 1.1, c = cos(an), s = sin(an); vec2 q = mat2(c, -s, s, c) * vQ; float ax = abs(q.x), ay = abs(q.y);
  float k = max(0., 1. - ax) * exp(-ay * 26.) + max(0., 1. - ay) * exp(-ax * 26.) * .8 + exp(-dot(q, q) * 60.) * .9;
  gl_FragColor = vec4(mix(vec3(.75, .86, 1.), vec3(1., .8, .46), vG.z) * k * vG.x, 0.); }`;
  /* Notelinjene: fem bånd av lys fra håret hennes, i en skrue opp rundt strålen, som hver lukker seg til en ring der krona hang (ringene ER lysekrona, og krystallene henger
     på dem som noter). uSt = (hvor langt de er skrevet 0–1, styrke, ringenes dreining, bredde). Lyset er en smal, varm kjerne. */
  const RR = [0.5, 1.0, 1.42, 0.98, 0.46], RH = [1.15, 0.6, 0, -0.55, -1.0], UR = 0.7;   /* ringenes radius og høyde om PC, og hvor på linja ringen begynner */
  const STV = `attribute vec3 aL; varying float vU, vX, vL; uniform vec3 uMoonH, uMoonD, uMoonU, uMoonV, uA, uPc; uniform vec4 uSt; uniform float uTime;
const float UR = ${UR.toFixed(2)};
vec3 pathP(float u, float l){ float rr = l < .5 ? ${RR[0]} : l < 1.5 ? ${RR[1].toFixed(2)} : l < 2.5 ? ${RR[2]} : l < 3.5 ? ${RR[3]} : ${RR[4]}, rh = l < .5 ? ${RH[0]} : l < 1.5 ? ${RH[1]} : l < 2.5 ? 0. : l < 3.5 ? ${RH[3]} : ${RH[4].toFixed(1)};
  float e = clamp(u / UR, 0., 1.), es = e * e * (3. - 2. * e), y = mix(uA.y + (l - 2.) * .07, uPc.y + rh, es), th = uSt.z + 6.2832 * (1.7 * e + max(u - UR, 0.) / (1. - UR)) + l * .12 * (1. - e);
  float r = mix(.3, rr, pow(e, .8)) + 1.15 * sin(3.1416 * e) * (1. - .5 * e); vec3 ax = uMoonH + uMoonD * ((y - uMoonH.y) / uMoonD.y); ax = mix(vec3(uA.x, y, uA.z), ax, smoothstep(0., .25, e));
  return ax + (uMoonU * cos(th) + uMoonV * sin(th)) * r; }
void main(){ float u = aL.x * min(uSt.x, 1.), l = aL.z; vec3 p = pathP(u, l), tg = normalize(pathP(u + .004, l) - pathP(u - .004, l)), sd = normalize(cross(tg, cameraPosition - p));
  float w = max(uSt.w, length(cameraPosition - p) * .0028); p += sd * aL.y * w; vU = aL.x; vX = aL.y; vL = l; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const STF2 = `varying float vU, vX, vL; uniform vec4 uSt;
${CO}
void main(){ float x = abs(vX), core = 1. - smoothstep(0., .45, x), body = 1. - smoothstep(.3, 1., x), u = vU * min(uSt.x, 1.), head = exp(-(1. - vU) * (1. - vU) * 500.) * step(uSt.x, .999);
  float sp = .75 + .25 * vn(vec2(u * 90. - uTime * 2., vL * 7.)) + head * 1.5, tail = smoothstep(0., .04, vU);
  gl_FragColor = vec4((vec3(1., .66, .26) * body * .55 + vec3(1., .93, .72) * core) * sp * uSt.y * tail, 0.); }`;
  /* Lysene i krona: en flamme per lys, dråpeformet med en mørkere fot, som blafrer. aC = plassen, aG = (styrke, frø). */
  const FLV = `attribute vec3 aC; attribute vec2 aG; varying vec2 vQ, vG; uniform float uTime; void main(){ vG = aG; vQ = position.xy; vec4 mv = viewMatrix * vec4(aC, 1.); float fl = sin(uTime * 11. + aG.y * 40.) * .5 + sin(uTime * 17.3 + aG.y * 71.) * .5;
  mv.xy += vec2(position.x * .17 + position.y * fl * .024, (position.y + .42) * .42) * (.75 + .25 * aG.x); gl_Position = projectionMatrix * mv; }`;
  const FLF = `varying vec2 vQ, vG;
void main(){ if (vG.x < .01) discard; float y = vQ.y + .5, w = .34 * sqrt(max(y, 0.)) * (1. - y) * 2.3 + .02, k = 1. - smoothstep(w * .55, w, abs(vQ.x)), core = 1. - smoothstep(0., w * .6, abs(vQ.x) + abs(y - .32) * .25);
  vec3 c = mix(vec3(1., .5, .12), vec3(1., .9, .6), core) * (1. - .7 * smoothstep(.22, 0., y)); gl_FragColor = vec4(c * k * vG.x, 0.); }`;
  /* Rampelysene: et skjell av messing som åpner seg mot scenen, og innsiden lyser når lampa er tent (aI = hvilken lampe). */
  const FTV = `attribute float aI; attribute vec3 aC; varying vec3 vW, vN, vO; varying vec2 vUv; varying float vI; void main(){ vI = aI; vO = position; vUv = uv; vN = normal; vec3 w = position + aC; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FTF = `${HEAD}${PAL}varying float vI;
void main(){ vec3 N = normalize(vN); float inner = gl_FrontFacing ? 0. : 1.; if (!gl_FrontFacing) N = -N; int i = int(vI + .5); float I = uFt[i], n1 = vn3(vW * 9.);
  vec3 col = shade(mix(vec3(.2, .15, .08), vec3(.1, .18, .16), n1), GILTM, N, vW, .8) * (1. - .5 * inner) + uFtC * I * inner * (1.2 + .8 * smoothstep(.07, 0., length(vO.xy - vec2(0., .03)))); ${OUT} }`;
  /* Blomsterbladene som faller fra losjene: små, bøyde blader som vender og blafrer. */
  const PEV = `attribute vec4 aG; varying vec3 vW, vN, vO; varying vec2 vUv; varying float vA; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position + vec3(0., 0., .25 * position.x * position.x), 1.); vW = w.xyz; vO = position; vUv = uv; vA = aG.x; vN = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const PEF = `${HEAD}varying float vA;
void main(){ if (vA < .5) discard; vec2 q = vUv - .5; if (abs(q.x) * 2.2 + q.y * q.y * 3.4 > .82 - .3 * q.y) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
  vec3 col = shade(vec3(.46, .38, .48) * (.8 + .4 * vUv.y), vec3(1., .5, .56) * (.75 + .4 * vUv.y), N, vW, 1.); ${OUT} }`;
  /* Støvet som bølgen reiser over stolradene: et slør per rad med mørk kjerne og lys kant, som blir hengende. uDw = (bølgens tid siden smellet, styrke). aZ = radens z. */
  const DWV = `attribute float aZ; varying vec3 vW; varying vec2 vUv; varying float vZ; void main(){ vZ = aZ; vUv = uv; vec3 w = vec3(position.x, ${FY(15).toFixed(2)} + (aZ - 15.) * .05 + .55 + position.y, aZ + .15 + position.x * position.x * .012); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const DWF = `varying vec3 vW; varying vec2 vUv; varying float vZ; uniform vec4 uDw;
${CO}
${LIT}
void main(){ float a = uDw.x - (vZ - 1.9) / 21. * .86; if (a < 0. || uDw.y <= 0.) discard; float up = vUv.y, rise = smoothstep(0., .5, a), n = fbm(vec2(vW.x * .55 + vZ, up * 1.6 - a * .5) + vZ * 3.1), n2 = vn(vec2(vW.x * 2.3, up * 5. - a * 1.3) + vZ);
  float h = rise * (.5 + .5 * n), den = smoothstep(h, h * .35, up) * smoothstep(0., .1, up) * (.55 + .6 * n2) * exp(-a * .95) * smoothstep(0., .18, a) * (1. - smoothstep(2.6, 3.6, a)) * (1. - smoothstep(6., 6.7, abs(vW.x))) * uDw.y;
  if (den < .01) discard; float m = memK(vW); vec3 lit = uAmbC * 1.4 + uGoldC * m * 1.6 + uMoonC * uMoon.y * uMoon.z * .5 + chanL(vW, vec3(0., 1., 0.)) + vec3(1., .84, .5) * ringK(vW) * 1.2;
  vec3 col = vec3(.5, .46, .44) * lit * (.45 + .55 * smoothstep(h * .2, h, up)); float al = clamp(den * .45, 0., .6); gl_FragColor = vec4(col * al, al); }`;

  const NC = 150, NPET = 80, NCAN = 28;
  /* krystallene: [hvile, svev (vinkel, radius, høyde), linje, plass på ringen (vinkel, heng), slutt (vinkel, radius, høyde), frø, størrelse] */
  const CRY = (() => { const L = [], cnt = [0, 0, 0, 0, 0], per = [16, 32, 46, 36, 20]; let ln = 0;
    for (let i = 0; i < NC; i++) { const solo = i < 6, a = rnd(i, 1) * TAU, r = solo ? 0.75 + 0.2 * i : 0.35 + 1.65 * Math.sqrt(rnd(i, 2));
      for (let q = 0; q < 5 && cnt[ln] >= per[ln]; q++) ln = (ln + 1) % 5; const li = ln, k = cnt[li]++; ln = (ln + 1) % 5;
      L.push({ rest: [C0[0] + cos(a) * r * 1.1, 0.045 + 0.1 * rnd(i, 3) * (r < 1.1 ? 2.2 : 1), C0[2] + sin(a) * r * 0.82], ha: solo ? 0.5 + i * 1.07 : rnd(i, 4) * TAU, hr: solo ? 1.05 + 0.12 * (i % 3) : 0.85 + 1.75 * rnd(i, 5), hy: solo ? 1.05 + 0.2 * i : 0.45 + 3.4 * rnd(i, 6),
        li, ra: (k + 0.5 * (li % 2)) / per[li] * TAU, hang: 0.07 + 0.16 * (k % 3) + (li === 2 ? 0.1 * (k % 2) : 0), fa: rnd(i, 7) * TAU, fr: 1.15 + 2.7 * Math.sqrt(rnd(i, 8)), fy: 0.4 + 2.5 * rnd(i, 9) * rnd(i, 9) + 0.3 * rnd(i, 12), sd: rnd(i, 10), sz: solo ? 0.07 : 0.03 + 0.028 * rnd(i, 11) }); }
    return L; })();

  /* ---------- Byggeklosser ---------- */
  /* En flate bygget trekant for trekant, med nummeret til delen i aK. quad: fire hjørner mot klokka sett fra forsiden (normalen regnes ut når den ikke er gitt). */
  const mkMB = () => { const P = [], N = [], U = [], Kk = [];
    const B = { n: 0,
      tri(a, b, c, n, ua, ub, uc, k) { if (!n) n = nrm(cross(sub(b, a), sub(c, a))); P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); N.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]); U.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); Kk.push(k, k, k); B.n += 3; },
      quad(a, b, c, d, k, n, uv) { uv = uv || [[0, 0], [1, 0], [1, 1], [0, 1]]; if (!n) n = nrm(cross(sub(b, a), sub(d, a))); B.tri(a, b, c, n, uv[0], uv[1], uv[2], k); B.tri(a, c, d, n, uv[0], uv[2], uv[3], k); },
      /* en kasse med midten i c og sidene s, dreid yaw om y */
      box(c, s, k, yaw, uv) { const cy = cos(yaw || 0), sy = sin(yaw || 0), hx = s[0] / 2, hy = s[1] / 2, hz = s[2] / 2, pt = (x, y, z) => [c[0] + x * cy + z * sy, c[1] + y, c[2] - x * sy + z * cy], u = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
        B.quad(pt(-hx, -hy, hz), pt(hx, -hy, hz), pt(hx, hy, hz), pt(-hx, hy, hz), k, null, u); B.quad(pt(hx, -hy, -hz), pt(-hx, -hy, -hz), pt(-hx, hy, -hz), pt(hx, hy, -hz), k, null, u);
        B.quad(pt(hx, -hy, hz), pt(hx, -hy, -hz), pt(hx, hy, -hz), pt(hx, hy, hz), k, null, u); B.quad(pt(-hx, -hy, -hz), pt(-hx, -hy, hz), pt(-hx, hy, hz), pt(-hx, hy, -hz), k, null, u);
        B.quad(pt(-hx, hy, hz), pt(hx, hy, hz), pt(hx, hy, -hz), pt(-hx, hy, -hz), k, null, u); B.quad(pt(-hx, -hy, -hz), pt(hx, -hy, -hz), pt(hx, -hy, hz), pt(-hx, -hy, hz), k, null, u); },
      geo(T) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('aK', new T.Float32BufferAttribute(Kk, 1)); return g; } };
    return B; };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  /* Salens vegg sett ovenfra: en U fra høyre side ved scenen, rundt bakveggen og fram til venstre side. Hvert punkt har plassen, normalen inn mot salen og lengden s. */
  const UPATH = (() => { const L = [], st = 0.4, n1 = Math.round((ZC - ZS) / st), na = Math.round(PI * HW / st);
    for (let i = 0; i < n1; i++) L.push({ x: HW, z: ZS + (ZC - ZS) * i / n1, nx: -1, nz: 0 });
    for (let i = 0; i <= na; i++) { const a = i / na * PI; L.push({ x: HW * cos(a), z: ZC + HW * sin(a), nx: -cos(a), nz: -sin(a) }); }
    for (let i = n1 - 1; i >= 0; i--) L.push({ x: -HW, z: ZS + (ZC - ZS) * i / n1, nx: 1, nz: 0 });
    let s = 0; L.forEach((p, i) => { if (i) s += Math.hypot(p.x - L[i - 1].x, p.z - L[i - 1].z); p.s = s; }); L.len = s; return L; })();
  const upAt = s => { const L = UPATH; let i = 1; while (i < L.length - 1 && L[i].s < s) i++; const a = L[i - 1], b = L[i], k = c01((s - a.s) / max(1e-6, b.s - a.s)); return { x: mix(a.x, b.x, k), z: mix(a.z, b.z, k), nx: mix(a.nx, b.nx, k), nz: mix(a.nz, b.nz, k), s }; };
  const upP = (p, off, y) => [p.x + p.nx * off, y, p.z + p.nz * off];
  /* stolene: 16 rader med en midtgang. [x, y, z, dreining, velt x, velt z, frø, størrelse] */
  const SEATS = (() => { const L = []; for (let r = 0; r < 16; r++) { const z0 = 8.3 + r * 0.95, hw = min(6.7, Math.sqrt(max(0, (HW - 1.3) * (HW - 1.3) - max(0, z0 - ZC) * max(0, z0 - ZC))));
      for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; ; i++) { const x = sd * (1.05 + i * 0.56); if (abs(x) + 0.3 > hw) break; const id = r * 60 + i * 2 + (sd > 0 ? 1 : 0), h = rnd(id, 5); if (h < 0.05) continue;   /* noen mangler */
        const z = z0 + 0.012 * x * x, top = h > 0.93; L.push([x, FY(z), z, -x * 0.012, top ? (rnd(id, 6) - 0.3) * 1.5 : (rnd(id, 7) - 0.5) * 0.06, top ? (rnd(id, 8) - 0.5) * 0.9 : (rnd(id, 9) - 0.5) * 0.05, rnd(id, 10), 1]); } }
    return L; })();
  const PUD = [[1.55, 2.1, 0.95, 1.35], [-1.75, 1.15, 0.5, 0.8], [2.2, 1.0, 0.42, 1.4], [-0.3, 0.5, 0.36, 1.0]];   /* dammene: x, z, radius, flattrykt */

  /* ---------- Stedet ---------- */
  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), V2 = (x, y) => new T.Vector2(x, y);
    const LU = S.LU = { uMoonH: K.uv(V3(...HOLE)), uMoonD: K.uv(V3(...MD)), uMoonU: K.uv(V3(...MU)), uMoonV: K.uv(V3(...MV)), uMoonC: K.uv(V3(0.62, 0.74, 1.0)), uAmbC: K.uv(V3(0.13, 0.175, 0.3)),
      uFtC: K.uv(V3(1.0, 0.62, 0.26)), uChC: K.uv(V3(1.0, 0.74, 0.36)), uMemO: K.uv(V3(C0[0], 1.0, C0[2])), uGoldC: K.uv(V3(0.3, 0.21, 0.11)), uDoorC: K.uv(V3(0.5, 0.62, 0.9)), uFlkP: K.uv(V3(C0[0], 1.8, C0[2])),
      uMoon: K.uv(V4(R0, 1, 0.42, 0)), uDoor: K.uv(V4(0, 0.7, 0, 0)), uFlk: K.uv(V4(0, 0.2, 0.004, 0)), uCh: K.uv(V4(PC[0], PC[1], PC[2], 0)), uMem: K.uv(V4(0, 1.2, 99, 0)),
      uFt: K.uv(new Array(11).fill(0)), uRing: K.uv(0), uBnc: K.uv(0.3) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen over hullet */
    S.sky = addM(new T.SphereGeometry(200, 24, 12), sh(VSD, SKF, {}, { side: T.BackSide, depthWrite: false })); S.sky.renderOrder = -10;
    /* skallet */
    { const B = mkMB(), L = UPATH, strip = (o0, y0, o1, y1, k, n, vy) => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], nn = n === 'in' ? null : n;
          B.quad(upP(b, o0, y0), upP(a, o0, y0), upP(a, o1, y1), upP(b, o1, y1), k, nn && [nn[0], nn[1], nn[2]], vy ? [[b.s, 0], [a.s, 0], [a.s, 1], [b.s, 1]] : [[b.s, y0], [a.s, y0], [a.s, y1], [b.s, y1]]); } };
      TIER.forEach((yb, j) => { strip(0.95, yb, 0.95, yb + 0.95, 1, 'in', 1); strip(0, yb, 0.95, yb, 2, [0, -1, 0]); strip(0, yb, 0, yb + 3.0, 3, 'in'); strip(0.95, yb + 0.95, 0.78, yb + 0.95, 4, [0, 1, 0]); strip(0.78, yb + 0.95, 0.78, yb + 0.55, 4, 'in'); strip(0.84, yb + 2.3, 0.84, yb + 3.0, 16, 'in', 1);
        for (let s = BAY; s < L.len - 0.5; s += BAY) { const p = upAt(s), yaw = Math.atan2(p.nx, p.nz), c = upP(p, 0.88, yb + 0.95 + 1.025); B.box(c, [0.15, 2.05, 0.15], 7, yaw, [[s, c[1] - 1], [s, c[1] - 1], [s, c[1] + 1], [s, c[1] + 1]]);
          const a = upP(p, 0.8, yb), b = upP(p, 0, yb), a2 = upP(p, 0.8, yb + 3.0), b2 = upP(p, 0, yb + 3.0); B.quad(a, b, b2, a2, 8, null, [[s, yb], [s, yb], [s, yb + 3], [s, yb + 3]]); B.quad(b, a, a2, b2, 8, null, [[s, yb], [s, yb], [s, yb + 3], [s, yb + 3]]); } });
      strip(0, -1.3, 0, TIER[0], 5, 'in'); strip(0, 10.9, 0.7, CEIL, 6, 'in');
      B.quad([-HW, -1.3, ZS], [HW, -1.3, ZS], [HW, CEIL, ZS], [-HW, CEIL, ZS], 9, [0, 0, 1]);                                           /* sceneveggen */
      { const pts = [[-OPW, 0]]; for (let i = 0; i <= 24; i++) { const x = -OPW + 2 * OPW * i / 24; pts.push([x, archY(x)]); } pts.push([OPW, 0]);     /* innsiden av åpningen */
        for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; B.quad([a[0], a[1], ZS], [a[0], a[1], -0.1], [b[0], b[1], -0.1], [b[0], b[1], ZS], 13, null, [[a[0], a[1]], [a[0], a[1]], [b[0], b[1]], [b[0], b[1]]]); } }
      { const n = 40; for (let i = 0; i < n; i++) { const x0 = -HW + 2 * HW * i / n, x1 = -HW + 2 * HW * (i + 1) / n; B.quad([x0, -2.3, zFront(x0)], [x1, -2.3, zFront(x1)], [x1, 0, zFront(x1)], [x0, 0, zFront(x0)], 10); } }   /* forscenens front */
      B.quad([-HW, -2.3, 6.5], [HW, -2.3, 6.5], [HW, -2.3, 1.2], [-HW, -2.3, 1.2], 11, [0, 1, 0]); B.box([0, -1.25, 6.58], [2 * HW, 2.1, 0.16], 12, 0);                       /* graven og rekkverket */
      B.quad([-9.5, 0, -9.5], [9.5, 0, -9.5], [9.5, 14, -9.5], [-9.5, 14, -9.5], 14, [0, 0, 1]); B.quad([-9.5, 0, 0], [-9.5, 0, -9.5], [-9.5, 14, -9.5], [-9.5, 14, 0], 14, [1, 0, 0]); B.quad([9.5, 0, -9.5], [9.5, 0, 0], [9.5, 14, 0], [9.5, 14, -9.5], 14, [-1, 0, 0]);
      B.quad([-9.5, 14, -9.5], [9.5, 14, -9.5], [9.5, 14, 0.6], [-9.5, 14, 0.6], 14, [0, -1, 0]); B.quad([-9.5, 9.0, -0.1], [9.5, 9.0, -0.1], [9.5, 14, -0.1], [-9.5, 14, -0.1], 14, [0, 0, -1]);
      B.quad([-6.3, 0.9, -6.2], [6.1, 0.3, -6.0], [6.3, 8.9, -6.0], [-6.1, 9.4, -6.2], 15, [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]);                                      /* baktepppet henger skjevt */
      S.SHU = { uScC: K.uv(V3(1.3, 0.8, 0.36)) }; S.shell = addM(B.geo(T), sh(SHV, SHF, S.SHU, { side: T.DoubleSide })); }
    /* scenegulvet med dammene (speilbildet tegnes til S.rtM) */
    S.rtM = K.rt(512, 384); S.mcam = new T.PerspectiveCamera(40, 4 / 3, 0.1, 300);
    S.BU = { tMir: K.uv(S.rtM.texture), uMir: K.uv(V4(0, 0, 1, 0)), uRip: K.uv([0, 1, 2, 3, 4, 5].map(() => V4(0, 0, 0, 0))), uPud: K.uv(PUD.map(q => V4(q[0], q[1], q[2], q[3]))), uRes: K.uv(V2(512, 384)) };
    S.boards = addM(new T.PlaneGeometry(19, 13.6).rotateX(-PI / 2), sh(VSD, BOF, S.BU), 0, 0, -2.75);
    /* gulvet i salen (skrått) og stolene */
    { const g = new T.PlaneGeometry(2 * HW, ZB - 6.65, 1, 1).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, FY(p.getZ(i) + (ZB + 6.65) / 2)); g.computeVertexNormals(); S.stalls = addM(g, sh(VSD, STF, {}), 0, 0, (ZB + 6.65) / 2); }
    { const B = mkMB(); B.box([0, 0.62, 0.2], [0.5, 0.62, 0.07], 0); B.box([0, 0.96, 0.2], [0.4, 0.07, 0.07], 0); B.box([0, 0.44, 0.1], [0.46, 0.4, 0.07], 0); B.box([-0.265, 0.33, 0.02], [0.04, 0.66, 0.4], 1); B.box([0.265, 0.33, 0.02], [0.04, 0.66, 0.4], 1);
      const n = SEATS.length, A = new Float32Array(n * 4), Qa = new Float32Array(n * 4); SEATS.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); Qa.set(q.slice(4, 8), i * 4); });
      S.seats = addM(inst(T, B.geo(T), n, { aP: [A, 4], aQ: [Qa, 4] }), sh(SEV, SEF, {}, { side: T.DoubleSide })); }
    /* teppet og kappa */
    S.CU = { uCur: K.uv(V4(0, 0.3, 0, 0)), uVal: K.uv(0) }; S.cur = addM(new T.PlaneGeometry(1, 1, 120, 34), sh(CUV, CUF, S.CU, { side: T.DoubleSide }));
    S.CV = { uCur: S.CU.uCur, uVal: K.uv(1) }; S.val = addM(new T.PlaneGeometry(1, 1, 90, 6), sh(CUV, CUF, S.CV, { side: T.DoubleSide }));
    /* taket, og bjelkene over hullet */
    S.ceil = addM(new T.PlaneGeometry(2 * HW + 0.4, ZB - ZS + 0.4).rotateX(PI / 2), sh(VSD, CEF, {}, { side: T.DoubleSide }), 0, CEIL, (ZB + ZS) / 2);
    /* bjelkene over hullet (de samme som kaster skyggene i strålen) */
    { const B = mkMB(); [[0.96, 0.28, 0.28, 0.24], [-0.35, 0.94, -0.9, 0.13], [0.52, 0.85, 1.25, 0.11]].forEach(q => { const c = add(add(HOLE, mul(add(mul(MU, q[0]), mul(MV, q[1])), q[2])), [0, 0.22, 0]), d = add(mul(MU, -q[1]), mul(MV, q[0])); B.box(c, [q[3], 0.2, 7], 11, Math.atan2(d[0], d[2])); });
      addM(B.geo(T), S.shell.material); }
    const VW0 = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
    /* månestrålen */
    { const n = 28, P = [], idx = [], top = add(HOLE, mul(MD, -0.7)), bot = add(C0, mul(MD, 0.7)), R = R0 * 1.34, pt = i => { const a = i / n * TAU; return add(mul(MU, cos(a) * R), mul(MV, sin(a) * R)); };
      for (let i = 0; i <= n; i++) { const o = pt(i); P.push(...add(top, o), ...add(bot, o)); } const ct = P.length / 3; P.push(...top, ...bot);
      const tri = (a, b, c) => { const pa = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], pb = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], pc = [P[c * 3], P[c * 3 + 1], P[c * 3 + 2]], nn = cross(sub(pb, pa), sub(pc, pa)), mid = mul(add(top, bot), 0.5), out = sub(mul(add(add(pa, pb), pc), 1 / 3), mid); if (dot(nn, out) < 0) idx.push(a, c, b); else idx.push(a, b, c); };
      for (let i = 0; i < n; i++) { const a = i * 2; tri(a, a + 1, a + 2); tri(a + 1, a + 3, a + 2); tri(ct, a, a + 2); tri(ct + 1, a + 3, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(idx); S.VU = { uVol: K.uv(V4(0.1, 0.5, 0, 0)) };
      S.volF = addM(g, sh(VW0, VOF, S.VU, Object.assign(K.blend.add(), { side: T.FrontSide }))); S.volB = addM(g, sh(VW0, VOF, S.VU, Object.assign(K.blend.add(), { side: T.BackSide, depthTest: false }))); S.volF.renderOrder = 6; S.volB.renderOrder = 6; }
    /* støvet i strålen */
    { const n = 1300, A = new Float32Array(n * 3), Sd = new Float32Array(n); for (let i = 0; i < n; i++) { const a = rnd(i, 21) * TAU, r = Math.sqrt(rnd(i, 22)) * 0.5; A[i * 3] = cos(a) * r; A[i * 3 + 1] = rnd(i, 23); A[i * 3 + 2] = sin(a) * r; Sd[i] = rnd(i, 24); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aP', new T.BufferAttribute(A, 3)); g.setAttribute('aS', new T.BufferAttribute(Sd, 1));
      S.DU = { uMth: K.uv(V3(C0[0], 1, C0[2])), uPf: K.uv([0, 1, 2].map(() => V4(0, 0, 0, -1))), uDs: K.uv(V4(1, 1, 5, 0)), uIn: K.uv(0), uBl: K.uv(0) };
      S.dust = new T.Points(g, sh(DSV, DSF, S.DU, K.blend.add())); S.dust.frustumCulled = false; S.dust.renderOrder = 7; S.scene.add(S.dust); }
    /* vraket av lysekrona: den store ringen ligger rundt der hun synger, og armene stikker opp */
    { const brass = sh(VSD, BRF, {}, { side: T.DoubleSide }), tor = (R, tb, x, y, z, rx, ry, rz, arc) => { const m = addM(new T.TorusGeometry(R, tb, 7, 44, arc || TAU), brass, x, y, z); m.rotation.set(rx, ry, rz); return m; };
      tor(1.3, 0.045, C0[0] - 0.1, 0.06, C0[2] - 0.05, PI / 2 - 0.03, 0, 0); tor(0.82, 0.035, C0[0] + 0.95, 0.42, C0[2] - 1.25, PI / 2 - 0.85, 0.7, 0); tor(0.44, 0.03, C0[0] - 1.6, 0.05, C0[2] - 0.75, PI / 2 + 0.05, 0, 0);
      for (let i = 0; i < 5; i++) { const a = PI + 0.25 + i / 5 * PI * 0.8; tor(0.44, 0.02, C0[0] + cos(a) * 1.45, 0.1, C0[2] + sin(a) * 1.15, rnd(i, 31) * 0.6 - 0.2, PI / 2 - a, rnd(i, 32) * 0.8, PI * 0.75); }
      const st = addM(new T.CylinderGeometry(0.05, 0.085, 1.9, 7), brass, C0[0] + 0.55, 0.15, C0[2] - 1.3); st.rotation.set(0.1, 0.5, PI / 2 - 0.08); }
    /* krystallene og glimtene deres */
    { const g = new T.OctahedronGeometry(1, 0).toNonIndexed(); g.scale(0.36, 1, 0.36); const AG = new Float32Array(NC * 4); g.setAttribute('aG', new T.InstancedBufferAttribute(AG, 4));
      S.CRU = { uCw: K.uv(0) }; S.cry = new T.InstancedMesh(g, sh(CRV, CRF, S.CRU, { side: T.DoubleSide }), NC); S.cry.frustumCulled = false; S.scene.add(S.cry); S.cryG = AG;
      const GC = new Float32Array(NC * 3), GG = new Float32Array(NC * 4); S.glint = addM(inst(T, new T.PlaneGeometry(1, 1), NC, { aC: [GC, 3], aG: [GG, 4] }), sh(GLV, GLF, {}, K.blend.add())); S.glint.renderOrder = 9; S.glC = GC; S.glG = GG; }
    /* notelinjene */
    { const NS = 200, A = [], idx = []; for (let l = 0; l < 5; l++) { const b = A.length / 3; for (let j = 0; j <= NS; j++) A.push(j / NS, -1, l, j / NS, 1, l); for (let j = 0; j < NS; j++) { const a = b + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(A.length), 3)); g.setAttribute('aL', new T.Float32BufferAttribute(A, 3)); g.setIndex(idx);
      S.SU = { uA: K.uv(V3(C0[0], 1, C0[2])), uPc: K.uv(V3(...PC)), uSt: K.uv(V4(0, 0, 0, 0.03)) }; S.staff = addM(g, sh(STV, STF2, S.SU, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.staff.renderOrder = 8; }
    /* flammene i krona */
    { const FC = new Float32Array(NCAN * 3), FG = new Float32Array(NCAN * 2); S.flames = addM(inst(T, new T.PlaneGeometry(1, 1), NCAN, { aC: [FC, 3], aG: [FG, 2] }), sh(FLV, FLF, {}, K.blend.add())); S.flames.renderOrder = 9; S.flC = FC; S.flG = FG; }
    /* rampelysene langs kanten av forscenen */
    { const g0 = new T.SphereGeometry(0.105, 10, 6, 0, PI, 0, PI); g0.rotateX(0.5); const AC = new Float32Array(33), AI = new Float32Array(11); for (let i = 0; i < 11; i++) { const x = i - 5; AC.set([x, 0.085, zFront(x) - 0.18], i * 3); AI[i] = i; }
      S.foot = addM(inst(T, g0, 11, { aC: [AC, 3], aI: [AI, 1] }), sh(FTV, FTF, {}, { side: T.DoubleSide })); }
    /* blomsterbladene */
    { const g = new T.PlaneGeometry(0.1, 0.13, 2, 1), AG = new Float32Array(NPET * 4); g.setAttribute('aG', new T.InstancedBufferAttribute(AG, 4)); S.pet = new T.InstancedMesh(g, sh(PEV, PEF, {}, { side: T.DoubleSide }), NPET); S.pet.frustumCulled = false; S.scene.add(S.pet); S.petG = AG; }
    /* støvet bølgen reiser over stolradene */
    { const g0 = new T.PlaneGeometry(13.6, 1.8, 30, 1).translate(0, 0.9, 0), AZ = new Float32Array(16); for (let r = 0; r < 16; r++) AZ[r] = 8.3 + r * 0.95; S.WU = { uDw: K.uv(V4(-1, 0, 0, 0)) };
      S.dwave = addM(inst(T, g0, 16, { aZ: [AZ, 1] }), sh(DWV, DWF, S.WU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.dwave.renderOrder = 5; }
    S.dum = new T.Object3D();
  };

  /* ---------- Figuren ---------- */
  /* Lyset på figuren (tre harde toner som ellers): den lyse tonen er månens bare inne i strålen (samme omriss og bjelkeskygger som på gulvet), rampelysene lyser henne
     nedenfra og forfra (uFgF: retningen og styrken), krona ovenfra (uFgCh), og minnet legger et varmt skjær over (uFgA). */
  const figPatch = (T, f, LU) => { const U = { uFgF: K.uv(new T.Vector4(0, -0.5, 0.86, 0)), uFgCh: K.uv(new T.Vector4(PC[0], PC[1], PC[2], 0)), uFgA: K.uv(new T.Vector4(0.34, 0.24, 0.12, 0)), uMoonH: LU.uMoonH, uMoonD: LU.uMoonD, uMoonU: LU.uMoonU, uMoonV: LU.uMoonV, uMoon: LU.uMoon }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', `uniform vec3 uMoonH, uMoonD, uMoonU, uMoonV; uniform vec4 uMoon, uFgF, uFgCh, uFgA;
float fHole(vec2 q, float soft){ float a = atan(q.y, q.x), r = length(q), R = uMoon.x * (1. + .16 * sin(a * 3. + 1.3) + .09 * sin(a * 7. + .4) + .05 * sin(a * 13. + 2.)); float k = 1. - smoothstep(R - soft, R + soft, r);
  k *= smoothstep(.11, .11 + soft * 1.3, abs(q.x * .96 + q.y * .28 - .28)); k *= smoothstep(.06, .06 + soft * 1.3, abs(q.x * -.35 + q.y * .94 + .9)); k *= smoothstep(.05, .05 + soft * 1.3, abs(q.x * .52 + q.y * .85 - 1.25)); return k; }
void main(){`).replace(a, `{ vec3 r_ = vW - uMoonH; float sk_ = step(.5, fHole(vec2(dot(r_, uMoonU), dot(r_, uMoonV)), .1 + .02 * max(dot(r_, uMoonD), 0.))) * uMoon.y; lit = mix(uShC, mix(uShC * 1.3, uKeyC, sk_), tn); }
  vec3 col = base * lit;
  { float f1 = (dot(N, normalize(uFgF.xyz)) * .7 + .3) * uFgF.w; col += base * vec3(1., .6, .25) * (step(.1, f1) * .1 + step(.3, f1) * .15 + step(.55, f1) * .2);
    float f2 = (dot(N, normalize(uFgCh.xyz - vW)) * .7 + .3) * uFgCh.w; col += base * vec3(1., .74, .38) * (step(.08, f2) * .14 + step(.3, f2) * .2 + step(.58, f2) * .24); col += base * uFgA.rgb * uFgA.w; }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };
  const mkFig = (K, T, S) => { const gl = K.model('meloetta'); if (!gl) throw new Error('meloetta.glb mangler i pakken');
    const f = K.figure(gl, {}); f.clear(); f.apply(); const bx = new T.Box3().setFromObject(f.root), h = bx.max.y - bx.min.y; S.fs = FIGH / (h > 0.1 ? h : 1.54); S.fy0 = -bx.min.y * S.fs;   /* fy0: så høyt står roten når hårtuppen er i gulvet */
    f.root.scale.setScalar(S.fs); S.scene.add(f.root); S.figs.push(f); S.f = f; S.R = X.rig(f); S.FG = figPatch(T, f, S.LU); S.mouth = f.mats.Mouth1 || null; S.V = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }; };

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const waveR = a => a <= 0 ? 0 : 26 * (1 - Math.exp(-1.25 * a)) + 3 * a;   /* bølgens front: meter fra henne, a sekunder etter smellet (bakveggen etter rundt 1,3 s) */
  /* krystallenes dreining om henne: full fart til den siste tonen, saktere mens den dør, og stille i hullet */
  const spin = t => { const w = 0.24, a = Q.P3[0], b = Q.LAST, c = Q.HOLE; if (t <= a) return 0; if (t <= b) return w * (t - a); const u = min(1, (t - b) / (c - b)); return w * (b - a) + w * (c - b) * (u - 0.46 * u * u); };
  const liftT = i => i < 6 ? Q.P3[i] : Q.P3[6] + 0.02 + 0.95 * CRY[i].sd;
  const rideT = c => Q.FS + 0.04 + 0.16 * [2, 1, 0, 3, 4][c.li] + 0.5 * (c.ra / TAU), rideD = c => 1.05 + 0.3 * c.sd, relT = c => Q.LOW + 0.05 + 0.16 * (4 - c.li) + 0.5 * c.sd, fallD = c => 2.5 + 1.5 * c.sd;
  const ringRot = t => 0.14 * max(0, t - Q.FS);
  /* en notelinje som bane (den samme som i STV): u 0–1 langs linja l, fra a (håret) i en skrue opp til ringen om PC */
  const pathP = (u, l, a, rot) => { const e = c01(u / UR), es = e * e * (3 - 2 * e), y = mix(a[1] + (l - 2) * 0.07, PC[1] + RH[l], es), th = rot + TAU * (1.7 * e + max(u - UR, 0) / (1 - UR)) + l * 0.12 * (1 - e);
    const r = mix(0.3, RR[l], Math.pow(e, 0.8)) + 1.15 * sin(PI * e) * (1 - 0.5 * e), ax0 = axisAt(y), k = io(c01(e / 0.25)), ax = [mix(a[0], ax0[0], k), y, mix(a[2], ax0[2], k)];
    return [ax[0] + (MU[0] * cos(th) + MV[0] * sin(th)) * r, ax[1] + (MU[1] * cos(th) + MV[1] * sin(th)) * r, ax[2] + (MU[2] * cos(th) + MV[2] * sin(th)) * r]; };
  const slotU = c => UR + (1 - UR) * (c.ra / TAU);
  /* én krystall på tiden t: plassen, lyset (0–1+), gløden inni, og hvor mye den tumler. hp = der hun er (krystallene svever om henne), sa = der linjene starter */
  const cryAt = (i, t, hp, sa) => { const c = CRY[i], lt = liftT(i); if (t < lt) { const pre = t > lt - 0.35 ? 0.006 * sin(t * 90 + i) : 0; return { p: [c.rest[0] + pre, c.rest[1], c.rest[2]], g: 0, e: 0, tu: 0, s: 1 }; }
    const hovAt = tt => { const an = c.ha + spin(tt), sink = ramp(tt, Q.LAST, Q.HOLE) * 0.22, inh = ramp(tt, Q.HOLE + 0.1, Q.SLAM - 0.08), r = c.hr * (1 - 0.14 * inh), a = tt - lt, ky = 1 - Math.exp(-3 * a) * cos(4.2 * a), kx = sm5(a / 1.8);
      const hx = hp[0] + cos(an) * r, hz = hp[2] + sin(an) * r * 0.9, hy = c.hy * (1 - sink) + 0.05 * sin(1.3 * tt + c.sd * 40) * (1 - inh); return [mix(c.rest[0], hx, kx), mix(c.rest[1], hy, ky), mix(c.rest[2], hz, kx)]; };
    if (t < Q.SLAM) return { p: hovAt(t), g: (i < 6 ? 1.1 : 0.7) * Math.exp(-(t - lt) * 2.0) + 0.1 * (1 - ramp(t, Q.HOLE, Q.HOLE + 0.5)), e: 0, tu: (t - lt) * (0.5 + c.sd), s: 1 };
    const blastAt = tt => { const h = hovAt(Q.SLAM), b = tt - Q.SLAM, k = 1 - Math.exp(-7 * b), dx = h[0] - hp[0], dz = h[2] - hp[2]; return [hp[0] + dx * (1 + 1.0 * k), h[1] + 0.45 * k + 0.1 * b, hp[2] + dz * (1 + 1.0 * k)]; };
    const rt = rideT(c), rd = rideD(c), us = slotU(c);
    if (t < rt) return { p: blastAt(t), g: 0.5, e: 0, tu: (Q.SLAM - lt) * (0.5 + c.sd) + (t - Q.SLAM) * 5, s: 1 };
    const ringP = tt => { const q = pathP(us, c.li, sa, ringRot(tt)); return [q[0] + 0.03 * sin(tt * 1.7 + c.sd * 30), q[1] - c.hang, q[2] + 0.03 * cos(tt * 1.5 + c.sd * 20)]; };
    const rl = relT(c);
    if (t < rl) { const e = sm5((t - rt) / rd), q = pathP(us * e, c.li, sa, ringRot(t)), b = blastAt(rt), k = sm5(e / 0.4), lit = ramp(t, max(rt + rd, Q.G2), max(rt + rd, Q.G2) + 0.3) * (1 + 0.5 * hit(t, Q.TOP + 0.3, 1.2));
      return { p: e >= 1 ? ringP(t) : [mix(b[0], q[0], k), mix(b[1], q[1], k) - c.hang * e, mix(b[2], q[2], k)], g: 0.5 + 0.6 * lit, e: 0, tu: 3 * (1 - e), s: 1 }; }
    const fd = fallD(c), e = c01((t - rl) / fd), a0 = ringP(rl), fa = c.fa + 0.045 * t, fin = [hp[0] + cos(fa) * c.fr, c.fy + 0.05 * sin(0.9 * t + c.sd * 30), hp[2] + sin(fa) * c.fr * 0.85], ky = 1 - Math.pow(1 - e, 2.3), kx = sm5(e), sw = sin(5 * e + c.sd * 20) * 0.3 * (1 - e) * e * 4;
    return { p: [mix(a0[0], fin[0], kx) + sw, mix(a0[1], fin[1], ky), mix(a0[2], fin[2], kx) + sw * 0.6], g: 0.9 * (1 - e) * (1 - e), e: 0.25 + 0.4 * e + 0.1 * sin(1.7 * t + c.sd * 50), tu: 2.2 * (1 - e) * (t - rl), s: 1 }; };
  /* blomsterbladene: kastet inn fra losjene nærmest scenen (der ingen sitter), og de blir liggende der de lander */
  const PET = (() => { const L = []; for (let i = 0; i < NPET; i++) { const sd = i % 2 ? 1 : -1, s = sd > 0 ? 0.8 + 10 * rnd(i, 41) * rnd(i, 41) : UPATH.len - 0.8 - 10 * rnd(i, 41) * rnd(i, 41), p = upAt(s), j = 1 + (i % 3 === 0 ? 1 : 0), p0 = upP(p, 1.1, TIER[j] + 1.25);
      const v = [p.nx * (2.4 + 3.2 * rnd(i, 42)), 0, p.nz * (2.4 + 3.2 * rnd(i, 42)) - 0.4 - 2.4 * rnd(i, 43)], vy = 0.85 + 0.55 * rnd(i, 44), xe = p0[0] + v[0] / 1.4, ze = p0[2] + v[2] / 1.4, fl = abs(xe) < HW && ze < zFront(xe) ? 0 : ze < 6.5 ? -2.3 : FY(ze);
      L.push({ p0, v, vy, t0: Q.E2 - 0.25 + 2.7 * rnd(i, 45), land: (p0[1] - fl - 0.01) / vy, sd: rnd(i, 46) }); } return L; })();
  const footAt = (i, t) => { const d = abs(i - 5), on = [Q.P4[0], Q.P4[1], Q.P4[2], Q.P4[2] + 0.72, Q.P4[2] + 1.4, Q.P4[3]][d], off = Q.LAST + 0.45 + (5 - d) * 0.46, a = t - on; if (a < 0) return 0;
    const up = min(1, a / 0.22) * (1 + 0.35 * Math.exp(-a * 7) * sin(a * 40)), dn = 1 - ramp(t, off, off + 0.55) * (1 - 0.0), fl = t > off ? 1 - 0.3 * abs(sin(t * 31 + i)) * c01((t - off) / 0.3) : 1;
    return t < Q.SLAM ? up * dn * fl * (0.9 + 0.1 * sin(t * 13 + i * 2)) : 0; };

  /* ---------- Stedet for hvert bilde (ar = arenaen i kampen: stedet slik filmen sluttet) ---------- */
  const stage = (S, t, ar) => { const U = K.U(), L = S.LU, b = t - Q.SLAM, inh = ramp(t, Q.HOLE + 0.05, Q.SLAM - 0.06), hole = ramp(t, Q.HOLE - 0.3, Q.HOLE + 0.5) * (t < Q.SLAM ? 1 : 0);
    const drainY = t < Q.LOW - 0.7 ? 99 : mix(13, -4, c01((t - (Q.LOW - 0.7)) / 2.5)), memOn = t >= Q.SLAM && drainY > -3.9, chan = t < Q.G2 ? 0 : ramp(t, Q.G2, Q.G2 + 0.45) * (1 + 0.2 * ramp(t, Q.E2, Q.E2 + 0.6) + 0.45 * hit(t, Q.TOP + 0.25, 1.1)) * (1 - ramp(t, Q.LOW - 0.05, Q.LOW + 0.9));
    S.hp = S.hp || [C0[0], 0, C0[2]]; S.sa = S.sa || [C0[0], 1.0, C0[2]];
    /* lyset på figuren, disen og det felles */
    U.uFog.value.set(30, 110, 0.5); { const g = memOn ? ramp(t, Q.SLAM + 0.3, Q.SLAM + 1.4) * (1 - ramp(t, Q.LOW - 0.4, Q.LOW + 1.6)) : 0; U.uFogC.value.setRGB(mix(0.05, 0.2, g), mix(0.075, 0.13, g), mix(0.14, 0.07, g)); S.gold = g; }
    U.uKey.value.set(-MD[0] + 0.25, -MD[1], -MD[2] + 0.45).normalize(); U.uRim.value.set(0.25, 0.45, -0.85).normalize(); U.uRimK.value = 0.4; U.uGlow.value = 0;
    { const g = S.gold, h = 1 - 0.3 * hole; U.uKeyC.value.setRGB(mix(0.6, 0.8, g) * h, mix(0.68, 0.7, g) * h, mix(0.88, 0.6, g) * h); U.uShC.value.setRGB(mix(0.24, 0.4, g) * h, mix(0.29, 0.33, g) * h, mix(0.48, 0.32, g) * h); U.uRimC.value.setRGB(mix(0.55, 1.0, g), mix(0.68, 0.8, g), mix(1.0, 0.5, g)); }
    /* månen: litt svakere i hullet (alt holder pusten), og spredningen i salen går ned */
    L.uMoon.value.set(R0, 1 - 0.25 * hole, 0.5 * (1 - 0.5 * hole), 0); S.volK = 0.105 * (1 - 0.3 * hole) * (1 - 0.35 * S.gold); S.VU.uVol.value.set(S.volK, 0.5, 0.2 * noteK(t), 0);
    /* døra bak i salen */
    { const op = ramp(t, Q.DOOR, Q.DOOR + 1.7) * (1 - ramp(t, Q.SHUT - 1.1, Q.SHUT)); L.uDoor.value.set(ar ? 0 : 1.15 * op, 0.06 + 0.66 * op, 0, 0.012); }
    /* rampelysene */
    { const F = L.uFt.value; for (let i = 0; i < 11; i++) F[i] = ar ? 0.26 + 0.04 * sin(t * 1.7 + i * 2) : memOn ? ramp(t, Q.SLAM + 0.02 + 0.03 * abs(i - 5), Q.SLAM + 0.25 + 0.03 * abs(i - 5)) * (1 - ramp(t, Q.LOW + 0.7 + 0.08 * abs(i - 5), Q.LOW + 1.5 + 0.08 * abs(i - 5))) : footAt(i, t); S.ftSum = F.reduce((p, q) => p + q, 0) / 11; if (S.FG) { let w = 0, lx = 0; for (let i = 0; i < 11; i++) { const dx = i - 5 - S.hp[0], dz = zFront(i - 5) - 0.18 - S.hp[2], k = F[i] / (1 + (dx * dx + dz * dz) * 0.3); w += k; lx += k * dx; } S.FG.uFgF.value.set(w > 0 ? lx / w : 0, -0.85, 1.3, min(1.25, w * 0.9)); } }
    /* minnet og de fem linjene i bølgens front */
    L.uMemO.value.set(S.hp[0], 1.0, S.hp[2]); L.uMem.value.set(memOn ? waveR(b) : 0, 1.3, drainY, memOn ? 1 : 0); L.uRing.value = memOn ? 1.3 * (1 - ramp(b, 0.95, 1.6)) : 0;
    { const emb = ar ? 1 : ramp(t, Q.LOW + 0.9, Q.LOW + 3.0); S.emb = emb; if (chan > 0.01 || emb <= 0) L.uCh.value.set(PC[0], PC[1] + 0.1, PC[2], 1.0 * chan); else L.uCh.value.set(S.hp[0] + 0.3, 1.9, S.hp[2] + 1.0, 0.34 * emb * (1 + 0.06 * sin(t * 1.3)));
      S.chan = chan; if (S.FG) { S.FG.uFgCh.value.set(L.uCh.value.x, L.uCh.value.y, L.uCh.value.z, chan > 0.01 ? 0.8 * chan : 0.32 * emb); S.FG.uFgA.value.w = 1.1 * S.gold; }
      L.uAmbC.value.set(0.13 * (1 + 0.5 * emb), 0.175 * (1 + 0.3 * emb), 0.3 * (1 + 0.12 * emb)); }
    /* lysflekkene fra krystallene */
    { let w = 0; for (let i = 0; i < 6; i++) w += 0.1 * ramp(t, Q.P3[i], Q.P3[i] + 0.5); const all = ramp(t, Q.P3[6] + 0.2, Q.HIGH + 0.55), pre = (w + 0.8 * all) * (1 - 0.45 * ramp(t, Q.LAST + 0.6, Q.HOLE)) * (1 - 0.9 * hole);
      const fin = ramp(t, Q.LOW + 1.2, Q.LOW + 3.2) * 0.3, wv = t < Q.SLAM ? pre : max(0.75 * chan, fin);
      L.uFlk.value.set(spin(t) + (t > Q.SLAM ? 0.3 * b : 0), t >= Q.SLAM ? 1.3 : 0.1 + 0.2 * all, 0.0018, (ar ? 0.3 : wv) * 1.7); const py = t < Q.SLAM ? 2.0 : t < Q.LOW + 1 ? PC[1] : 1.5; L.uFlkP.value.set(t < Q.SLAM || t > Q.LOW + 1 ? S.hp[0] : PC[0], py, t < Q.SLAM || t > Q.LOW + 1 ? S.hp[2] : PC[2]); }
    /* teppet: dras mot henne i innpusten, og slås bakover av tonen */
    S.CU.uCur.value.set(0.55 * inh * (t < Q.SLAM ? 1 : 0) - (b > 0 ? 0.9 * Math.exp(-1.8 * b) * cos(5 * b) : 0), 0.3 + (b > 0 ? 0.8 * Math.exp(-0.6 * b) : 0), 0, 0);
    /* støvet: puffene fra de tre siste tonene, innpusten og smellet */
    { const D = S.DU, P = D.uPf.value; let k = 0; for (let i = NOTES.length - 1; i >= 0 && k < 3; i--) if (t >= NOTES[i][0]) { P[k].set(S.sa[0], S.sa[1] + 0.1, S.sa[2] + 0.15, t - NOTES[i][0]); k++; } for (; k < 3; k++) P[k].set(0, 0, 0, -1);
      D.uMth.value.set(S.hp[0], S.sa[1] + 0.1, S.hp[2]); D.uIn.value = t < Q.SLAM ? Math.pow(inh, 1.3) : 0; D.uBl.value = b > 0 ? (1 - Math.exp(-5 * b)) * (1 - ramp(t, Q.SLAM + 2.5, Q.SLAM + 8)) : 0; D.uDs.value.set(ar ? 0.8 : 1 - 0.3 * S.gold, t < Q.SLAM ? 1 : 0, 5, 0); }
    S.WU.uDw.value.set(ar ? -1 : b, 1, 0, 0);
    /* krystallene, glimtene, flammene og bladene */
    { const d = S.dum, G = S.cryG, GC = S.glC, GG = S.glG, warm = t < Q.SLAM ? 0 : t < Q.LOW ? ramp(t, Q.SLAM, Q.SLAM + 0.3) : 0.55; S.CRU.uCw.value = warm;
      for (let i = 0; i < NC; i++) { const c = CRY[i], q = cryAt(i, t, S.hp, S.sa); d.position.set(q.p[0], q.p[1], q.p[2]); d.rotation.set(c.sd * 6 + q.tu * 1.3, c.sd * 11 + q.tu, t < liftT(i) ? PI / 2 - 0.2 + c.sd : c.sd * 3 + q.tu * 0.7); d.scale.setScalar(c.sz * q.s); d.updateMatrix(); S.cry.setMatrixAt(i, d.matrix);
        G[i * 4] = q.g; G[i * 4 + 1] = c.sd; G[i * 4 + 2] = q.e; G[i * 4 + 3] = 1; GC[i * 3] = q.p[0]; GC[i * 3 + 1] = q.p[1]; GC[i * 3 + 2] = q.p[2];
        const tw = Math.pow(0.5 + 0.5 * sin(t * (2.2 + 2 * c.sd) + c.sd * 60), 8); GG[i * 4] = max(q.g > 0.55 ? (q.g - 0.5) * 1.6 : 0, (q.g * 0.6 + q.e * 0.9) * tw); GG[i * 4 + 1] = c.sd + floor(t * 2 + c.sd * 9) * 0.37; GG[i * 4 + 2] = max(warm, q.e > 0 ? 0.9 : 0); GG[i * 4 + 3] = (i < 6 ? 0.55 : 0.3) * (0.7 + 0.6 * c.sd); }
      S.cry.instanceMatrix.needsUpdate = true; S.cry.geometry.attributes.aG.needsUpdate = true; S.glint.geometry.attributes.aC.needsUpdate = true; S.glint.geometry.attributes.aG.needsUpdate = true; }
    { const FC = S.flC, FG = S.flG, cnt = [0, 8, 12, 8, 0]; let k = 0; for (let l = 1; l <= 3; l++) for (let j = 0; j < cnt[l]; j++, k++) { const q = pathP(UR + (1 - UR) * ((j + 0.5) / cnt[l]), l, S.sa, ringRot(t)); FC[k * 3] = q[0]; FC[k * 3 + 1] = q[1] + 0.1; FC[k * 3 + 2] = q[2];
        const on = Q.G2 + (l === 2 ? 0 : 0.18) + 0.25 * rnd(k, 51), off = Q.LOW - 0.1 + 0.7 * rnd(k, 52); FG[k * 2] = ar ? 0 : ramp(t, on, on + 0.25) * (1 - ramp(t, off, off + 0.3)) * (1 + 0.4 * hit(t, Q.TOP + 0.25, 1.1)); FG[k * 2 + 1] = rnd(k, 53); }
      S.flames.geometry.attributes.aC.needsUpdate = true; S.flames.geometry.attributes.aG.needsUpdate = true; S.flames.visible = !ar && t > Q.G2 - 0.1 && t < Q.LOW + 1.2; }
    { const lit = t >= Q.FS - 0.02 && t < Q.LOW + 1.3; S.staff.visible = !ar && lit; S.SU.uA.value.set(S.sa[0], S.sa[1], S.sa[2]); S.SU.uSt.value.set(c01((t - Q.FS) / 0.66), lit ? (0.55 + 0.75 * chan) * (1 - ramp(t, Q.LOW, Q.LOW + 1.2)) + 0.22 * hit(t, Q.FS, 0.8) : 0, ringRot(t), 0.028); }
    { const d = S.dum, G = S.petG; for (let i = 0; i < NPET; i++) { const q = PET[i], a = min(t - q.t0, q.land), on = t >= q.t0, dr = (1 - Math.exp(-1.4 * max(a, 0))) / 1.4, fl = a < q.land ? 1 : 0;
        d.position.set(q.p0[0] + q.v[0] * dr + fl * 0.16 * sin(a * (3 + 2 * q.sd) + q.sd * 9), q.p0[1] - q.vy * max(a, 0), q.p0[2] + q.v[2] * dr + fl * 0.16 * cos(a * (2.6 + 2 * q.sd) + q.sd * 5));
        d.rotation.set(fl ? a * (2 + 3 * q.sd) : -PI / 2, q.sd * 20 + (fl ? a * 1.3 : 0), fl ? a * (1.5 + 2 * q.sd) : 0); d.scale.setScalar(1); d.updateMatrix(); S.pet.setMatrixAt(i, d.matrix); G[i * 4] = on ? 1 : 0; }
      S.pet.instanceMatrix.needsUpdate = true; S.pet.geometry.attributes.aG.needsUpdate = true; S.pet.visible = t > Q.E2 - 0.3; }
  };
  /* hvor åpen stemmen er (0–1) på tiden t: tonene i NOTES med en myk start og slutt */
  const noteK = t => { for (const n of NOTES) if (t >= n[0] - 0.05 && t < n[1] + 0.12) return ramp(t, n[0] - 0.05, n[0] + 0.07) * (1 - ramp(t, n[1] - 0.05, n[1] + 0.12)); return 0; };

  /* ---------- Skuespillet ----------
     Én sammenhengende handling: hun synger for seg selv med hendene samlet (frase 1–2), åpner armene og løfter krystallene med hver tone (frase 3), snur seg mot salen på den
     høye tonen så håret står ut, glir fram til rampelysene og stryker dem til live fra midten og ut (frase 4), trekker seg tilbake og synker sammen mens tonen dør,
     trekker pusten i hullet (brystet opp, armene og håret ut), og synger tonen ut på smellet. Under krona dreier hun med armene ut (Relic Song), strekker seg opp mot
     lyset på den sterkeste tonen, og når det dør, senker hun armene, åpner øynene og ser oss.
     Alt er rene funksjoner av tiden. Stillingen er et sett tall (armenes høyde, fram og albue per side, hodet, ryggen, knærne), og håret er en kjede som pekes ledd for ledd
     dit tyngden, farten, dreiningen og pusten drar det, med et etterslep som vokser utover. */
  const yawAt = t => TAU * ramp(t, Q.P3[6] + 0.05, Q.HIGH + 0.75) + PI * ramp(t, Q.FS, Q.FS + 0.62) + PI * ramp(t, Q.G2, Q.G2 + 0.62) + TAU * ramp(t, Q.E2 + 0.1, Q.TOP - 0.15);
  const posAt = t => { const inh = ramp(t, Q.HOLE + 0.05, Q.SLAM - 0.1), fwd = ramp(t, Q.HIGH + 0.9, Q.P4[0] + 0.9) * (1 - ramp(t, Q.P4[3] + 0.1, Q.LAST + 1.5)), b = t - Q.SLAM;
    let y = 0.14 + 0.1 * ramp(t, Q.P3[0] - 0.3, Q.P3[2]) + 0.42 * ramp(t, Q.P3[6], Q.HIGH + 0.4) * (1 - ramp(t, Q.HIGH + 0.9, Q.P4[0] + 0.6)) - 0.16 * ramp(t, Q.LAST + 0.4, Q.HOLE - 0.4) * (1 - inh) + 0.44 * inh;
    if (b > 0) y = 0.42 + 0.3 * (1 - Math.exp(-3 * b)) + 0.25 * ramp(t, Q.TOP - 0.2, Q.TOP + 0.5) - 0.62 * ramp(t, Q.LOW, Q.LOW + 2.2);
    y += 0.022 * sin(TAU * t / 2.5) + 0.012 * sin(TAU * t / 1.7 + 1);                                                /* gyngingen (svevere: 2–2,9 s for 0,6 m) */
    return [C0[0] + 0.06 * sin(TAU * t / 4.6) * (1 - fwd), y, C0[2] + 1.15 * fwd + (b > 0 ? 0.25 * (1 - Math.exp(-4 * b)) * (1 - ramp(t, Q.LOW, Q.LOW + 2)) : 0)]; };
  /* stillingen: el = armen så mange grader under vannrett, fw = fram, eb = albuen, per side [venstre, høyre]; hp/hy/hr = hodet opp, til siden og på skakke; sp = ryggen (pluss = bøyd fram); kn = knærne opp;
     lean = hele kroppen fram; mo = munnen (0 lukket, 1 o, 2 åpen); ey = øynene (0 åpne, 1 halvt, 2 lukket) */
  const POSES = { clasp: { el: [62, 62], fw: [38, 38], eb: [118, 118], hp: -16, sp: 6, kn: 0, lean: 2 }, heart: { el: [58, 52], fw: [34, 8], eb: [112, 28], hp: -6, hy: -8, hr: 6, sp: 2, kn: 0, lean: 0 },
    open: { el: [38, 38], fw: [14, 14], eb: [22, 22], hp: 8, sp: -4, kn: 0, lean: -2 }, liftL: { el: [8, 46], fw: [22, 10], eb: [26, 24], hp: 10, hy: 14, sp: -4, kn: 0, lean: -2 }, liftR: { el: [46, 8], fw: [10, 22], eb: [24, 26], hp: 10, hy: -14, sp: -4, kn: 0, lean: -2 },
    high: { el: [-28, -28], fw: [4, 4], eb: [12, 12], hp: 26, sp: -10, kn: 0, lean: -6 }, reach: { el: [40, 40], fw: [62, 62], eb: [10, 10], hp: -14, sp: 10, kn: 0, lean: 14 }, sweep: { el: [30, 30], fw: [8, 8], eb: [8, 8], hp: -8, sp: 8, kn: 0, lean: 12 },
    curl: { el: [66, 66], fw: [40, 40], eb: [124, 124], hp: -30, sp: 16, kn: 46, lean: 8 }, inhale: { el: [14, 14], fw: [-26, -26], eb: [18, 18], hp: 30, sp: -18, kn: 0, lean: -10 },
    note: { el: [26, 26], fw: [20, 20], eb: [8, 8], hp: 6, sp: -2, kn: 0, lean: 10 }, relic: { el: [26, 17], fw: [8, -6], eb: [32, 22], hp: 14, hr: 5, sp: -8, kn: 0, lean: 0 }, up: { el: [-52, -52], fw: [12, 12], eb: [10, 10], hp: 34, sp: -12, kn: 0, lean: -4 },
    rest: { el: [64, 64], fw: [6, 6], eb: [16, 16], hp: -10, sp: 2, kn: 0, lean: 0 }, see: { el: [60, 56], fw: [30, 16], eb: [100, 40], hp: 4, hy: 0, sp: 0, kn: 0, lean: 2 } };
  /* vektene på stillingene for tiden t (summen er 1): hver overgang er en lang rampe */
  const weights = t => { const W = {}, put = (n, k) => { if (k > 0) W[n] = (W[n] || 0) + k; }, r = ramp;
    if (t < Q.P2[0]) { const k = r(t, Q.P1[4], Q.P1[6] + 0.5) * 0.35; put('clasp', 1 - k); put('heart', k); }
    else if (t < Q.P3[0] - 0.2) { const k = 0.35 + 0.65 * r(t, Q.P2[0], Q.P2[4] + 0.6); put('clasp', 1 - k); put('heart', k); }
    else if (t < Q.P3[6]) { const o = r(t, Q.P3[0] - 0.2, Q.P3[0] + 1.1); let l = 0, rr = 0; for (let i = 0; i < 6; i++) { const g = r(t, Q.P3[i] - 0.3, Q.P3[i] + 0.25) * (1 - r(t, Q.P3[i] + 0.5, Q.P3[i] + 1.35)); if (i % 2) rr = max(rr, g); else l = max(l, g); }
      put('heart', 1 - o); put('liftL', o * l * 0.9); put('liftR', o * rr * 0.9); put('open', o * (1 - 0.9 * max(l, rr))); }
    else if (t < Q.P4[0] - 0.35) { const k = r(t, Q.P3[6], Q.HIGH + 0.15), d = r(t, Q.HIGH + 0.75, Q.P4[0] - 0.35); put('open', 1 - k); put('high', k * (1 - d)); put('reach', k * d); }
    else if (t < Q.LAST) { const k = r(t, Q.P4[0] - 0.1, Q.P4[2] + 1.3), d = r(t, Q.P4[3] - 0.25, Q.P4[3] + 0.6); put('reach', (1 - k) * (1 - d)); put('sweep', k * (1 - d)); put('heart', d); }
    else if (t < Q.HOLE + 0.05) { const k = r(t, Q.LAST, Q.LAST + 2.3); put('heart', 1 - k); put('curl', k); }
    else if (t < Q.SLAM) { const k = r(t, Q.HOLE + 0.05, Q.SLAM - 0.25); put('curl', 1 - k); put('inhale', k); }
    else if (t < Q.FS) { const k = r(t, Q.SLAM, Q.SLAM + 0.16); put('inhale', 1 - k); put('note', k); }
    else if (t < Q.TOP - 0.3) { const k = r(t, Q.FS - 0.1, Q.FS + 0.55); put('note', 1 - k); put('relic', k); }
    else if (t < Q.LOW) { const k = r(t, Q.TOP - 0.3, Q.TOP + 0.45); put('relic', 1 - k); put('up', k); }
    else { const k = r(t, Q.LOW, Q.LOW + 1.5), s = r(t, Q.NAME - 0.1, Q.NAME + 0.7); put('up', 1 - k); put('rest', k * (1 - s)); put('see', k * s); }
    return W; };
  const blendP = W => { const o = { el: [0, 0], fw: [0, 0], eb: [0, 0], hp: 0, hy: 0, hr: 0, sp: 0, kn: 0, lean: 0 }; for (const n in W) { const p = POSES[n], w = W[n]; for (let s = 0; s < 2; s++) { o.el[s] += p.el[s] * w; o.fw[s] += p.fw[s] * w; o.eb[s] += p.eb[s] * w; } o.hp += (p.hp || 0) * w; o.hy += (p.hy || 0) * w; o.hr += (p.hr || 0) * w; o.sp += (p.sp || 0) * w; o.kn += (p.kn || 0) * w; o.lean += (p.lean || 0) * w; } return o; };
  const HAIR = ['Hair1', 'Hair2', 'Hair3', 'Hair4', 'Hair5', 'Hair6'];
  const setFig = (S, t, P, pos, yaw) => { const f = S.f, R = S.R, V = S.V, T = S.T; R.reset();
    f.root.position.set(pos[0], S.fy0 + pos[1], pos[2]); f.root.rotation.set(P.lean * RAD, yaw, 0, 'YXZ');
    for (let s = 0; s < 2; s++) { const sd = s ? -1 : 1, pre = s ? 'R' : 'L'; R.rot(pre + 'Arm', V.y, -sd * P.fw[s] * RAD); R.rot(pre + 'Arm', V.z, -sd * P.el[s] * RAD); R.rot(pre + 'ForeArm', V.y, -sd * P.eb[s] * RAD); R.rot(pre + 'Hand', V.y, -sd * P.eb[s] * 0.12 * RAD); }
    R.rot('Spine2', V.x, P.sp * 0.6 * RAD); R.rot('Spine1', V.x, P.sp * 0.4 * RAD); R.rot('Head', V.y, (P.hy || 0) * RAD); R.rot('Head', V.x, -P.hp * RAD); R.rot('Head', V.z, (P.hr || 0) * RAD);
    { const sw = 0.05 * sin(TAU * t / 2.5 + 0.8), k = P.kn * RAD; R.rot('LThigh', V.x, -k + sw - 0.05); R.rot('RThigh', V.x, -k * 0.85 - sw + 0.04); R.rot('LLeg', V.x, k * 1.5 + 0.06); R.rot('RLeg', V.x, k * 1.35 + 0.03); R.rot('LThigh', V.z, 0.05); R.rot('RThigh', V.z, -0.05); } };
  /* håret: retningen for hvert ledd i figurens ramme. Tyngden, farten (det henger etter), dreiningen (det står ut og slepes etter), løftet (pusten og tonen) og et lite liv. */
  const hairDirs = (S, t, lift, blast) => { const T = S.T, dirs = [], tw = [], h = 1 / 60;
    for (let i = 0; i < 6; i++) { const tau = 0.07 + 0.085 * i, tl = t - tau, p1 = posAt(tl + h), p0 = posAt(tl - h), v = [(p1[0] - p0[0]) / (2 * h), (p1[1] - p0[1]) / (2 * h), (p1[2] - p0[2]) / (2 * h)], om = (yawAt(tl + h) - yawAt(tl - h)) / (2 * h), dy = yawAt(t) - yawAt(tl), psi = yawAt(t);
      const k = (i + 1) / 6, lf = lift(tl), bl = blast(tl), out = min(1.6, om * om * 0.11) * (0.5 + 0.9 * k) + 0.55 * lf * k;
      /* i verden: tyngden, draget mot farten, og ut fra kroppen når hun dreier; så inn i figurens ramme (dreid psi om y) */
      let wx = -v[0] * 0.3, wy = -1 + 1.25 * lf * (0.4 + 0.75 * k) - v[1] * 0.25 + 0.9 * bl * k, wz = -v[2] * 0.3 - 1.9 * bl * (0.4 + 0.6 * k);
      const c = cos(-psi), s = sin(-psi); let fx = wx * c + wz * s, fz = -wx * s + wz * c, fy = wy;
      { const a = -dy * 1.0 - om * 0.05 * k, ox = cos(a) * out, oz = -sin(a) * out - om * 0.07 * k; fx += ox; fz += oz; }
      fx += 0.05 * sin(TAU * t / 3.1 - i * 0.7) * k + 0.035; fz += 0.06 * sin(TAU * t / 2.3 - i * 0.9 + 1) * k;
      dirs.push(new T.Vector3(fx, fy, fz).normalize()); tw.push(0.28 * sin(t * 0.9 - i * 0.7) * k + 0.5 * out * k); }
    return [dirs, tw]; };
  const liftAt = t => 0.55 * ramp(t, Q.HOLE + 0.1, Q.SLAM - 0.15) * (t < Q.SLAM ? 1 : 0) + (t >= Q.SLAM ? 0.5 * (1 - ramp(t, Q.LOW, Q.LOW + 2)) : 0) + 0.25 * ramp(t, Q.P3[6], Q.HIGH + 0.2) * (1 - ramp(t, Q.HIGH + 0.8, Q.P4[0]));
  const blastAt2 = t => t < Q.SLAM ? 0 : Math.exp(-(t - Q.SLAM) * 1.5) * (1 - Math.exp(-(t - Q.SLAM) * 30));
  const actFig = (S, t) => { const f = S.f, W = dbg(), mp = W.MELP, P = mp ? Object.assign(blendP(mp.W || { rest: 1 }), mp.o || {}) : blendP(weights(t)), pos = mp && mp.pos ? mp.pos : posAt(t), yaw = mp && mp.yaw != null ? mp.yaw : yawAt(t), nk = noteK(t);
    /* stemmen i kroppen: brystet løftes litt på hver tone, og hodet følger */
    P.sp -= 3 * nk; P.hp += 3 * nk; P.el[0] -= 3 * nk; P.el[1] -= 3 * nk;
    { const vb = t >= Q.SLAM && t < Q.LOW ? 1.2 * sin(TAU * 5.6 * t) * ramp(t, Q.SLAM + 0.3, Q.SLAM + 0.9) : 0; P.el[0] += vb; P.el[1] -= vb; }                    /* tonen dirrer i armene */
    setFig(S, t, P, pos, yaw); const hd = hairDirs(S, t, liftAt, blastAt2); S.R.chain(HAIR, hd[0], hd[1]);
    /* munnen og øynene: rutene i teksturarkene */
    const mo = t >= Q.SLAM && t < Q.LOW - 0.2 ? 2 : nk > 0.35 ? 1 : 0, open = t >= Q.NAME - 0.02, half = t >= Q.NAME - 0.14 && !open; if (S.mouth) S.mouth.uniforms.uUvOff.value.set(mo === 1 ? 0.5 : 0, mo === 2 ? 0.5 : 0);
    f.eye(0, open ? 0 : half ? 0.25 : 0.5, 0.05); S.hp = [pos[0], 0, pos[2]]; S.yaw = yaw; };

  /* ---------- Bevegelsen, runde 2 (Jazz 11.12 om v1: «gjør henne mindre stiv i bevegelsene. Alt annet er godkjent») ----------
     v1 blandet faste stillinger med ramper: alt startet og stoppet samtidig, begge armene gikk i takt, og mellom overgangene sto kroppen stille. v1 ligger bak nøkkelen
     'stiv' i G3D.alt[648]. Nå, etter bevegelseskortet og REGLER del 2 «Svevere»:
     · Hver del av kroppen har sin egen fjær (G3C.follow) og kommer litt etter den innenfor: hodet leder (1,5 Hz), skuldrene følger (1,15 og 1,0 Hz: armene er aldri i takt),
       albuene henger etter og slår forbi (0,85 Hz, z 0,42), og hånda slepes etter armens fart og faller på plass. Kjernen er stivere enn lemmene (z 0,62 mot 0,42–0,5).
     · Hun svever båret: tyngdepunktet er dreiepunktet, hodet står nesten stille og kroppen gynger under det (to sinuser, 3,1 s og 1,35 s, 4,5 % av høyden), og beina og
       hårtuppen henger og pendler etter. Hvilestillingen er halvbøyd (hofte, kne og albue), aldri strak.
     · Flyttingen og vendingene går gjennom en fjær med et lite overskudd: hun lener seg dit hun skal, en vending starter med et lite tak motsatt vei, hodet snur først,
       kroppen krenger inn i dreiningen, og armene og håret slenges ut og faller til ro etterpå.
     · Sangen sitter i kroppen: brystet løftes og hodet legges litt bakover på hver tone (tonens styrke gjennom en fjær), og armene bølger sakte mens hun holder en tone.
     · Håret er seks ledd med hver sin fjær i verdens rom (tregere utover), så det henger etter når hun dreier, pisker forbi når hun stanser og faller til ro. */
  const STIV = () => /stiv/.test(alt()), LEAD = 0.13, COMH = 0.62;
  /* målene: stillingen litt mykere enn v1 (albuer og knær aldri strake), og flyttingen og dreiningen uten gyngingen */
  const tgt = t => { const P = blendP(weights(t + LEAD)); for (let s = 0; s < 2; s++) P.eb[s] = max(P.eb[s], 26) + 6; P.kn += 9; return P; };
  const turn = (t, a, b, amt) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u >= 1 ? amt : amt * (u < 0.16 ? -0.055 * sin(PI * u / 0.16) : sm5((u - 0.16) / 0.84)); };   /* et lite tak motsatt vei først */
  const yawT = t => turn(t, Q.P3[6] - 0.15, Q.HIGH + 0.8, TAU) + turn(t, Q.FS - 0.12, Q.FS + 0.66, PI) + turn(t, Q.G2 - 0.1, Q.G2 + 0.68, PI) + turn(t, Q.E2, Q.TOP - 0.1, TAU);
  const posT = t => { const p = posAt(t); return [C0[0] + (p[0] - C0[0] - 0.06 * sin(TAU * t / 4.6) * 1), p[1] - 0.022 * sin(TAU * t / 2.5) - 0.012 * sin(TAU * t / 1.7 + 1), p[2]]; };
  const bobAt = t => [0.03 * sin(TAU * t / 5.3 + 0.4), 0.039 * sin(TAU * t / 3.1) + 0.016 * sin(TAU * t / 1.35 + 1.2), 0.02 * sin(TAU * t / 4.1 + 2)];
  let F2 = null;
  const flw = () => { if (F2) return F2; const h = 1 / 120, o = (f, z) => ({ f, z, t0: 0 });
    F2 = { aL: X.follow(t => { const P = tgt(t); return [P.el[0], P.fw[0]]; }, o(1.15, 0.52)), aR: X.follow(t => { const P = tgt(t - 0.06); return [P.el[1], P.fw[1]]; }, o(1.0, 0.48)),
      eL: X.follow(t => tgt(t).eb[0], o(0.85, 0.42)), eR: X.follow(t => tgt(t - 0.06).eb[1], o(0.78, 0.42)),
      hd: X.follow(t => { const P = tgt(t + 0.08); return [P.hp, P.hy, P.hr]; }, o(1.5, 0.6)), bd: X.follow(t => { const P = tgt(t); return [P.sp, P.lean, P.kn]; }, o(0.9, 0.62)),
      pos: X.follow(t => posT(t + 0.16), o(0.85, 0.6)), yaw: X.follow(t => yawT(t + 0.1), o(1.35, 0.56)), nk: X.follow(t => noteK(t + 0.04), o(2.0, 0.8)),
      /* det kroppen lener seg etter: farten og akselerasjonen i målet (fram og til siden i verden) og dreiefarten */
      dyn: X.follow(t => { const a = posT(t - h), b = posT(t), c = posT(t + h); return [(c[0] - a[0]) / (2 * h), (c[2] - a[2]) / (2 * h), (c[0] - 2 * b[0] + a[0]) / (h * h), (c[2] - 2 * b[2] + a[2]) / (h * h), (yawT(t + h) - yawT(t - h)) / (2 * h), (c[1] - a[1]) / (2 * h)]; }, o(1.3, 0.75)),
      hair: [0, 1, 2, 3, 4, 5].map(i => X.follow(t => hairT(i, t), o(1.9 * Math.pow(0.8, i), 0.3 + 0.02 * i))) };
    return F2; };
  /* håret: målet for ledd i i verdens rom (tyngden, draget mot farten, ut fra kroppen i dreiningen, løftet i pusten og tonen, og smellet) */
  const hairT = (i, t) => { const h = 1 / 120, k = (i + 1) / 6, a = posT(t - h), c = posT(t + h), vx = (c[0] - a[0]) / (2 * h), vy = (c[1] - a[1]) / (2 * h), vz = (c[2] - a[2]) / (2 * h), om = (yawT(t + h) - yawT(t - h)) / (2 * h), psi = yawT(t), lf = liftAt(t), bl = blastAt2(t);
    const out = min(1.25, om * om * 0.085) * (0.22 + 1.25 * k * k) + 0.5 * lf * k, ox = cos(psi) * out, oz = -sin(psi) * out;                 /* ut fra kroppen: hårfestet er på venstre side (figurens +x) */
    return [ox - vx * 0.34 - sin(psi) * 1.7 * bl * (0.4 + 0.6 * k) * 0 + 0.05 * sin(TAU * t / 3.3 - i * 0.8) * k, -1 + 1.2 * lf * (0.4 + 0.75 * k) - vy * 0.3 + 0.9 * bl * k, oz - vz * 0.34 - 1.9 * bl * (0.4 + 0.6 * k) + 0.07 * sin(TAU * t / 2.6 - i * 0.9 + 1) * k]; };
  const actFig2 = (S, t) => { const f = S.f, R = S.R, V = S.V, T = S.T, F = flw(), hF = 1 / 30;
    const aL = F.aL(t), aR = F.aR(t), aL0 = F.aL(max(0, t - hF)), aR0 = F.aR(max(0, t - hF)), eL = F.eL(t), eR = F.eR(t), hd = F.hd(t), bd = F.bd(t), ps = F.pos(t), yw = F.yaw(t), nk = F.nk(t), dy = F.dyn(t), bob = bobAt(t), b = t - Q.SLAM;
    /* farten og akselerasjonen i figurens egen ramme (fram = +z, venstre = +x) */
    const cy = cos(yw), sy = sin(yw), vF = dy[0] * sy + dy[1] * cy, vS = dy[0] * cy - dy[1] * sy, acF = dy[2] * sy + dy[3] * cy, acS = dy[2] * cy - dy[3] * sy, om = dy[4];
    /* gyngingen om tyngdepunktet, krengingen inn i dreiningen og lenet dit hun skal; rykket i tonen går gjennom kroppen (brystet, så hodet) */
    const hitB = b > 0 ? Math.exp(-b * 3.2) * sin(b * 9.5) : 0, hitH = b > 0.07 ? Math.exp(-(b - 0.07) * 3.2) * sin((b - 0.07) * 9.5) : 0;
    const roll = (2.4 * sin(TAU * t / 3.1 + 0.6) + 1.1 * sin(TAU * t / 1.35 + 2)) * RAD - 0.05 * max(-1.6, min(1.6, om)) - 0.022 * max(-3, min(3, acS)), pitch = bd[1] * RAD + (1.7 * sin(TAU * t / 3.1 - 0.9)) * RAD + 0.03 * max(-3, min(3, acF)) + 0.05 * vF + 0.16 * hitB;
    f.root.rotation.set(pitch, yw, roll, 'YXZ'); R.reset();
    { const c = (S._c || (S._c = new T.Vector3())).set(0, COMH - S.fy0, 0).applyEuler(f.root.rotation); f.root.position.set(ps[0] + bob[0] - c.x, ps[1] + bob[1] + COMH - c.y, ps[2] + bob[2] - c.z); }
    /* armene: skulderen, albuen etter, og hånda som slepes etter armens fart; en langsom bølge mens tonen holdes (minst når hendene er samlet) */
    const arm = (sd, pre, a, a0, e, ph) => { const open = c01((95 - e) / 60), w = TAU * t / 3.4 + ph, del = (a[0] - a0[0]) / hF, dfw = (a[1] - a0[1]) / hF;
      const el = a[0] + (3.2 * sin(w) - 3.5 * nk) * open + 2.2 * sin(TAU * 5.6 * t) * (b > 0.3 && t < Q.LOW ? ramp(t, Q.SLAM + 0.3, Q.SLAM + 0.9) * 0.5 : 0), fw = a[1] + 2 * sin(w * 0.5 + 1) * open, eb = e + 7 * sin(w - 0.9) * open;
      R.rot(pre + 'Arm', V.y, -sd * fw * RAD); R.rot(pre + 'Arm', V.z, -sd * el * RAD); R.rot(pre + 'Arm', V.x, 0.12 * sin(w - 0.4) * open); R.rot(pre + 'ForeArm', V.y, -sd * eb * RAD);
      R.rot(pre + 'Hand', V.z, -sd * (max(-0.7, min(0.7, del * 0.006)) + 0.2 * sin(w - 1.8) * open)); R.rot(pre + 'Hand', V.y, -sd * (eb * 0.1 * RAD + max(-0.5, min(0.5, dfw * 0.005)))); };
    arm(1, 'L', aL, aL0, eL, 0); arm(-1, 'R', aR, aR0, eR, 2.3);
    /* ryggen og hodet: brystet løftes på tonen, ryggen svarer mykt mot gyngingen (en S), og hodet står nesten stille i verden og leder vendingene */
    const sp = bd[0] - 4.5 * nk - 9 * hitB, lead = max(-0.55, min(0.55, (yawT(t + 0.28) - yw) * 0.5));
    R.rot('Spine1', V.x, sp * 0.4 * RAD - pitch * 0.25); R.rot('Spine2', V.x, sp * 0.6 * RAD); R.rot('Spine1', V.z, -roll * 0.35); R.rot('Spine2', V.z, -roll * 0.3 + 0.045 * sin(TAU * t / 6.2)); R.rot('Spine2', V.y, 0.3 * lead + 0.0025 * (aR[0] - aL[0]));
    R.rot('Head', V.y, hd[1] * RAD + 0.55 * lead); R.rot('Head', V.x, -(hd[0] + 3.5 * nk) * RAD - pitch * 0.45 - 0.12 * hitH); R.rot('Head', V.z, hd[2] * RAD - roll * 0.5 + 0.05 * sin(TAU * t / 4.3 + 1));
    /* beina henger: halvbøyd i hvile, det ene litt foran, og de pendler etter gyngingen, farten og dreiningen */
    { const k = bd[2] * RAD, sw = 0.06 * sin(TAU * t / 3.1 - 1.5) + 0.03 * sin(TAU * t / 1.35 + 0.2), tr = -0.22 * max(-1.5, min(1.5, vF)) - 0.03 * max(-3, min(3, acF)) - 0.9 * dy[5] * 0.25, sp2 = min(0.3, abs(om) * 0.09);
      R.rot('LThigh', V.x, -k - 0.2 + sw + tr); R.rot('RThigh', V.x, -k * 0.85 - 0.08 - sw * 0.8 + tr * 0.85); R.rot('LLeg', V.x, k * 1.5 + 0.3 - sw * 0.6); R.rot('RLeg', V.x, k * 1.35 + 0.2 + sw * 0.5);
      R.rot('LThigh', V.z, 0.06 + sp2 - roll * 0.6); R.rot('RThigh', V.z, -0.06 - sp2 - roll * 0.6); R.rot('LFoot', V.x, 0.25 + 0.1 * sin(TAU * t / 3.1)); R.rot('RFoot', V.x, 0.2 - 0.1 * sin(TAU * t / 3.1)); }
    /* håret: fra verdens rom inn i figurens ramme */
    { const dirs = [], tw = []; for (let i = 0; i < 6; i++) { const w = F.hair[i](t), k = (i + 1) / 6, v = (S._h || (S._h = [0, 1, 2, 3, 4, 5].map(() => new T.Vector3())))[i]; v.set(w[0] * cy - w[2] * sy, w[1], w[0] * sy + w[2] * cy);
        v.x += 0.035; v.applyAxisAngle(V.z, -roll * 0.8).applyAxisAngle(V.x, -pitch * 0.8).normalize(); dirs.push(v); tw.push(0.3 * sin(t * 0.9 - i * 0.7) * k + 0.25 * min(1.6, abs(om)) * k); } R.chain(HAIR, dirs, tw); }
    /* munnen og øynene som i v1 */
    const mo = t >= Q.SLAM && t < Q.LOW - 0.2 ? 2 : noteK(t) > 0.35 ? 1 : 0, open = t >= Q.NAME - 0.02, half = t >= Q.NAME - 0.14 && !open; if (S.mouth) S.mouth.uniforms.uUvOff.value.set(mo === 1 ? 0.5 : 0, mo === 2 ? 0.5 : 0);
    f.eye(0, open ? 0 : half ? 0.25 : 0.5, 0.05); S.hp = [ps[0], 0, ps[2]]; S.yaw = yw; };

  /* ---------- Kameraene ---------- */
  const lerp6 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  /* speilbildet i dammen: figuren tegnet fra kameraet speilet om gulvet */
  const mirror = (S, c) => { const m = S.mcam; m.fov = c[6]; m.aspect = 4 / 3; m.near = 0.05; m.far = 300; m.updateProjectionMatrix(); m.position.set(c[0], -c[1], c[2]); m.up.set(0, 1, 0); m.lookAt(c[3], -c[4], c[5]); m.updateMatrixWorld(true); K.draw(S.rtM, S.scene, m, [1]); S.BU.uMir.value.x = 1; };
  /* det som trenger benenes plass og kameraet: munnen (støvet og bølgen går ut derfra), hårtuppen (notelinjene starter der) og strålens to utgaver */
  const late = (S, t, c, mir) => { const f = S.f, T = S.T, h = f.at('Head', S._v || (S._v = new T.Vector3())); S.sa = [h.x, h.y - 0.08, h.z]; const cp = K.camPos();
    { const r = sub([cp.x, cp.y, cp.z], HOLE), a = dot(r, MD), q = sub(r, mul(MD, a)), ins = len(q) < R0 * 1.36 + 1.3 && cp.y > -0.5 && cp.y < CEIL + 1; S.volF.visible = !ins; S.volB.visible = ins; }
    S.sky.position.copy(cp); S.BU.uMir.value.x = 0; S.BU.uMir.value.y = 0.05 * noteK(t) * (t < Q.SLAM ? 1 : 0); S.BU.uRes.value.set(512 * (K.U().uPs.value || 1), 384 * (K.U().uPs.value || 1)); if (mir) mirror(S, c); S.fov = c[6]; { const W = dbg(); if (W.MELOFF) for (const n of W.MELOFF) if (S[n]) S[n].visible = false; } };
  const CUT = [0, Q.P1[3], Q.P2[0], Q.P3[0], Q.P3[6] - 0.08, Q.P4[0] - 0.05, Q.LAST - 0.06, Q.HOLE, Q.FS, Q.E2, Q.LOW];
  const CAM = [
    /* 1 inn fra døra bakerst: vi går sakte ned midtgangen mot lyset */
    t => { const k = eo(c01(t / (CUT[1] + 1.5))); return [0.12, 1.52 - 0.05 * k, 24.9 - 4.6 * k, 0, 2.7 - 0.9 * k, 2, 47 - 3 * k]; },
    /* 2 scenegulvet tett på: dammen, og speilbildet hennes som glir inn */
    t => { const k = io(c01((t - CUT[1]) / (CUT[2] - CUT[1]))); return [4.3 - 0.95 * k, 0.6 - 0.05 * k, 3.25 - 1.0 * k, 1.9 - 0.05 * k, 0, 2.35 - 0.2 * k, 33]; },
    /* 3 opp fra vannet langs håret til ansiktet */
    t => { const k = sm5((t - CUT[2]) / (Q.P2[4] - CUT[2] + 0.2)), a = [3.35, 0.55, 2.25, 1.85, 0, 2.15, 33], b = [1.0, 1.18, 3.7, 0.04, 1.12, 1.9, 26]; return lerp6(a, b, k).map((v, i) => i === 4 ? mix(a[4], b[4], sm5(k * 1.15)) : v); },
    /* 4 det vide bildet fra siden: krystallene løfter seg, én per tone */
    t => { const k = c01((t - CUT[3]) / (CUT[4] - CUT[3])); return [-3.5 + 0.5 * k, 0.5, 5.35 - 0.2 * k, 0.1, 1.45 + 0.15 * k, 1.9, 42]; },
    /* 5 bak og over henne, ut mot salen: flekkene feier over losjene */
    t => { const k = eo(c01((t - CUT[4]) / (CUT[5] - CUT[4]))); return [-1.25 + 0.25 * k, 1.95 + 0.3 * k, -0.25, 0.7, 2.25, 14, 56]; },
    /* 6 fra graven, langs rampelysene */
    t => { const k = io(c01((t - CUT[5]) / (CUT[6] - CUT[5]))); return [-5.9 + 0.7 * k, 0.42, 2.75, 2.5, 0.72, 3.3, 38]; },
    /* 7 forfra: hun trekker seg tilbake og synker sammen */
    t => { const k = c01((t - CUT[6]) / (CUT[7] - CUT[6])); return [0.45, 1.5, 6.3 - 0.5 * k, 0, 0.85, 1.9, 33]; },
    /* 8 fra losjen bakerst: kameraet står. Innpusten, og så tonen og bølgen */
    t => [0.7, 3.45, 24.0, 0, 2.2, 2.2, 41],
    /* 9 nede fra scenekanten og opp: krystallene rir linjene og krona tennes */
    t => { const k = sm5((t - CUT[8]) / (Q.G2 - CUT[8] + 0.5)); return [1.5, 0.3, 4.3, mix(0.1, -0.75, k), mix(1.5, 5.4, k), mix(1.9, 3.0, k), 64]; },
    /* 10 bakfra ut mot salen: huset slik det var */
    t => { const k = c01((t - CUT[9]) / (CUT[10] - CUT[9])); return [-1.9 + 0.3 * k, 1.15, -3.6, 0.9, 3.7, 12, 58]; },
    /* 11 forfra, sakte inn: gullet renner ut, krystallene daler, og hun ser oss */
    t => { const k = eo(c01((t - CUT[10]) / 4.2)), a = [0.2, 1.75, 8.2, 0, 1.5, 1.9, 36], b = [0.42, 1.2, 4.75, 0, 1.0, 1.9, 33]; return lerp6(a, b, k); }];
  const VOLK = [1, 1, 1, 1, 0.35, 1, 1, 1, 0.5, 0.55, 1];
  const RIG = ['hand', 'stativ', 'kran', 'kran', 'kran', 'kran', 'stativ', 'stativ', 'stativ', 'stativ', 'kran'];
  const LIVE = CAM.map((f, i) => X.camLiv(t => f(t), { t0: CUT[i], f: 1.4, z: 0.9, rig: RIG[i], seed: 3 + i, amp: i === 0 ? 0.55 : 0.45 }));
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = W.MELCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); late(S, t, q, i === 1 || i === 2); S.VU.uVol.value.x = S.volK * VOLK[i]; S.post.vig = 0.45; }]);

  const ENV = { rim: '#8aa4e6', glow: '#000000', fog: '#090d17', glowH: 1, ink: '#0b0d1a' };
  G3D.def('c3:648', { len: Q.LEN, hold: 1, R: Q.NAME, at: -PRE, fig: 2, models: ['meloetta'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { stage(S, t, 0); if (STIV() || dbg().MELP) actFig(S, t); else actFig2(S, t); },
    shots: SHOTS });
  /* ---------- Filmen i CINE: lyset, teksten, navnet og lydene ---------- */
  const SKIN = { bg: '#100b12', top: '#d9b46a', bot: '#5a3a22', cap: '#e8cf9a', grad: ['#fff6dc', '#f0cc7a', '#b98432'], lv: '#f4e6c2', ink: [12, 8, 16] };
  const LINE = 'No one has sat here for a hundred years.', CPS = 22, LT0 = 1.25, LOUT = 4.5;
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#e6e2f2'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  /* Lydene: plassholdere fra pakken (work/raids3d/meloetta/fable.md lister de som mangler). Alt ligger lavt, for stemmen i låta er spinkel: stedets lyder overdøver den aldri. */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.metekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 988 : 880, i / CPS, 0.04, 0.05, 'square'); } } return []; };
  /* Stedets egne lyder (Epidemic, lista i fable.md) spilles når de ligger i pakken under disse navnene; til da går plassholderne. Krystallene er glass som klirrer, mørkt og
     lavt, aldri en lys pling (koordinatoren 14.12): reserven er Heal Bell spilt langt nede, uten de lyse tonene v1 hadde oppå. */
  const har = n => { try { return typeof PACK !== 'undefined' && !!PACK.sfxPath(n); } catch (_) { return false; } };
  X.snd.medor = () => { if (har('Meloetta Door')) pks('Meloetta Door', 0.3, { off: 2.6, len: 2.6, fade: 0.9 }); else pks('Darkrai Door', 0.3, { rate: 0.85, len: 2.4, fade: 0.8 });
    if (har('Meloetta Room')) pks('Meloetta Room', 0.25, { len: 8, fade: 2.5 }); else pks('Giratina Wind', 0.1, { rate: 0.8, len: 6, fade: 2.5 }); return []; };
  X.snd.meigjen = () => { if (har('Meloetta Door Shut')) pks('Meloetta Door Shut', 0.3, { off: 3.1, len: 2.2, fade: 1.4 }); else if (hasT()) { tone(58, 0, 0.3, 0.16, 'sine', 38); tone(110, 0, 0.08, 0.05, 'triangle'); } return [30]; };
  X.snd.mekry = k => { if (har('Meloetta Clink')) pks('Meloetta Clink', 0.11, { rate: [0.66, 0.62, 0.66, 0.5, 0.56, 0.74][(k || 0) % 6], len: 0.7, fade: 0.4 }); else pks('Heal Bell', 0.06, { rate: 0.6 + 0.03 * (k || 0), len: 1.1, fade: 0.9 }); return []; };
  X.snd.mealle = () => { if (har('Meloetta Clinks')) pks('Meloetta Clinks', 0.3, { off: 0.4, rate: 0.72, len: 3.2, fade: 1.8 }); else pks('Heal Bell', 0.09, { rate: 0.7, len: 2, fade: 1.6 }); return []; };
  X.snd.melampe = () => { if (har('Meloetta Lamp')) pks('Meloetta Lamp', 0.065, { off: 0.06, len: 0.7, fade: 0.4 }); else if (hasT()) { tone(196, 0, 0.09, 0.035, 'triangle'); tone(98, 0, 0.18, 0.03, 'sine'); } return []; };
  X.snd.mepust = () => { if (har('Meloetta Breath')) pks('Meloetta Breath', 0.3, { len: 1.45, fade: 0.1 }); else pks('Gust', 0.12, { rate: 0.6, len: 1.4, fade: 0.3 }); return []; };
  X.snd.metone = () => { pks('Relic Song', 0.12, { rate: 0.9, len: 2.6, fade: 1.6 }); if (har('Meloetta Wave')) pks('Meloetta Wave', 0.2, { off: 1.7, len: 1.9, fade: 1.2 }); else pks('Whirlwind', 0.2, { rate: 0.7, len: 2.2, fade: 1.6 }); if (hasT()) tone(49, 0, 2.0, 0.12, 'sine', 43); return [160, 30, 90]; };
  X.snd.mekrone = () => { if (har('Meloetta Chandelier')) pks('Meloetta Chandelier', 0.5, { rate: 0.8, len: 3.2, fade: 1.8 }); else pks('Heal Bell', 0.1, { rate: 0.8, len: 2.4, fade: 1.8 }); if (hasT()) [392, 494, 587].forEach((f, i) => tone(f, i * 0.05, 1.4, 0.016, 'sine')); return [40]; };
  X.snd.meslipp = () => { if (har('Meloetta Sprinkle')) pks('Meloetta Sprinkle', 0.14, { rate: 0.8, len: 3.4, fade: 2.2 }); else pks('Heal Bell', 0.07, { rate: 0.6, len: 2.6, fade: 2.2 }); return []; };
  X.sfx.push('Darkrai Door', 'Giratina Wind', 'Heal Bell', 'Gust', 'Relic Song', 'Whirlwind', 'Meloetta Door', 'Meloetta Room', 'Meloetta Door Shut', 'Meloetta Clink', 'Meloetta Clinks', 'Meloetta Lamp', 'Meloetta Breath', 'Meloetta Wave', 'Meloetta Chandelier', 'Meloetta Sprinkle');
  const CUES = [[Q.DOOR, 'medor'], [LT0, 'metekst'], [Q.SHUT, 'meigjen']].concat(Q.P3.slice(0, 6).map((q, i) => [q, 'mekry', i]), [[Q.P3[6], 'mealle']], [0, 1, 2, 3, 4, 5].map(d => [[Q.P4[0], Q.P4[1], Q.P4[2], Q.P4[2] + 0.72, Q.P4[2] + 1.4, Q.P4[3]][d], 'melampe']),
    [[Q.HOLE + 0.08, 'mepust'], [Q.SLAM, 'metone'], [Q.G2, 'mekrone'], [Q.LOW, 'meslipp'], [Q.NAME, 'cry']]);
  X.reg('c3:648', { spid: 648, skin: SKIN, cues: CUES, roar: () => 1e9,
    /* lyset i hver del: forspillet og hullet er de mørkeste, og minnet får gløde. Vignetten er kald i ruinen og varm i minnet */
    look(S, t, P, q) { const g = S.gold || 0, hole = ramp(t, Q.HOLE - 0.3, Q.HOLE + 0.5) * (t < Q.SLAM ? 1 : 0), end = ramp(t, Q.LOW + 0.8, Q.LOW + 2.6);
      P.bloom = 0.3 + 0.12 * g; P.bloomT = 0.66 + 0.06 * g; P.vig = (q.vig == null ? 0.45 : q.vig) * (1 - 0.35 * g); P.vigc = g > 0.5 ? '#0a0502' : '#02030a'; P.grain = 0.028;
      P.grade = { tint: '#f4f2ff', sat: 1.04, con: 1.02, lift: '#03040a', exp: (1.12 + 0.1 * ramp(t, CUT[1], CUT[2])) * (1 - 0.14 * hole) * (1 - 0.1 * g) + 0.1 * end + (t >= CUT[4] && t < CUT[5] ? 0.45 : 0) }; },
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Meloetta', skin: SKIN })); } });

  /* ---------- Arenaen i kampen ('c3:648a'): forscenen slik filmen sluttet. Kameraet står på første rad i salen og ser opp på scenen (mot −z, som kampen krever, og så langt unna at 1,2 m er
     like høyt som bildet av henne), så bak henne er det bare det mørke scenerommet og det revne teppet. Hun svever i månestrålen med krystallene hengende rundt seg, og din
     Pokémon står på dirigentens plass ved rekkverket mot graven, i skinnet fra rampelysene: vi er publikummet hun har ventet på. Når stedet slår til, går de fem
     linjene av lys ut fra henne over gulvet og salen. I raseriet gløder krystallene sterkere, og lysflekkene deres jager fortere over losjene. ---------- */
  const AHOME = [C0[0], 0, C0[2]], ACAM = [-1.2, 0.9, 9.6, 0.9, 1.1, 1.9, 46];
  if (typeof ARENA !== 'undefined') ARENA.def(648, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 244); gr.addColorStop(0, '#05060e'); gr.addColorStop(0.7, '#0c1226'); gr.addColorStop(1, '#161c34'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const sh = g.createLinearGradient(300, 0, 420, 244); sh.addColorStop(0, 'rgba(150,180,255,0.22)'); sh.addColorStop(1, 'rgba(150,180,255,0.05)'); g.fillStyle = sh; g.beginPath(); g.moveTo(300, 0); g.lineTo(380, 0); g.lineTo(450, 244); g.lineTo(310, 244); g.fill();
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1a26'); gf.addColorStop(1, '#0c0c14'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.3, 'sfx', 'Relic Song']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(648, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { const q = K.ray(190, 372, -0.2), B = mkMB(); B.box([q.x, -0.26, q.z - 0.1], [1.5, 0.12, 1.1], 4, 0.12); B.box([q.x, -0.9, q.z - 0.1], [1.3, 1.2, 0.9], 12, 0.12); const pm = new T.Mesh(B.geo(T), S.shell.material); pm.frustumCulled = false; S.scene.add(pm); S.meG = [q.x, -0.2, q.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1; S.hp = [AHOME[0], 0, AHOME[2]]; S.sa = [AHOME[0], 1.1, AHOME[2]]; stage(S, Q.LEN + 9 + t * (1 + 1.5 * rg), 1);
      const L = S.LU; L.uFlk.value.w = 0.5 + 0.7 * rg; L.uFlkP.value.set(AHOME[0], 1.6, AHOME[2]);
      L.uMemO.value.set(AHOME[0], 0.6, AHOME[2]); L.uMem.value.set(fa >= 0.3 ? waveR((fa - 0.3) * 0.7) : 0, 1.3, 99, 0); L.uRing.value = fa >= 0.3 ? 1.2 * (1 - ramp(fa, 1.3, 2.1)) : 0; S.rg = rg;
      const cp = S.cp; S.sky.position.set(cp[0], cp[1], cp[2]); S.volF.visible = true; S.volB.visible = false; S.VU.uVol.value.x = 0.07; S.BU.uMir.value.x = 0; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#7f8fc0', '#a895b0', rg), sat: 1, lift: '#05060e', lights: [{ col: '#cfe0ff', a: 0.3, h: 0.75, top: 1 }, { col: '#ffcf8a', a: 0.1 + 0.14 * rg, h: 0.3 }], rim: [{ col: '#bcd0ff', dx: ASJ ? 0.3 : -0.3, dy: ASJ ? 1 : -1, a: 0.6 }, { col: '#ffd9a0', dx: ASJ ? -0.7 : 0.7, dy: ASJ ? -0.2 : 0.2, a: 0.2 + 0.2 * rg }],
        me: { amb: '#7684ac', sat: 0.98, lights: [{ col: '#cfe0ff', a: 0.16, h: 0.6, top: 1 }], rim: [{ col: '#bcd0ff', dx: ASJ ? -0.5 : 0.5, dy: ASJ ? 1 : -1, a: 0.4 }] } });   /* asj (ka1): kantlyset fra månestrålen ovenfra. dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.foe[0], As.foe[1] + 10, 34 * As.fk, { a: 0.3, col: '#03040a', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03040a', sy: 0.2 });
      P.bloom = 0.3; P.bloomT = 0.66; P.vig = 0.35; P.vigc = '#02030a'; P.grain = 0.026; P.grade = { tint: '#f4f2ff', sat: 1.04, con: 1.02, lift: '#03040a', exp: 1.2 }; } });
})();
