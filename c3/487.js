'use strict';
/* Fokusdex – Giratina i 3D (steg 4.5, bygget helt på nytt av Fable 8.12 etter FromSoftware-researchen: «Skyggen kom først»). Hentes av G3C.load(487).
   'c3:487'  introen på «Interference». Filmens t = låtas t + PRE (et forspill på PRE sekunder med bare stedet), og kamplåta kommer fra smellet sitt (def.at = −(PRE + SONG)).
             En gammel gravplass om natta. En lykt henger på en jernkrok ved en grav: noen var nettopp her. Månen kommer fram (0,36–2,11), og mellom skyggene av steinene
             ligger det en skygge uten kropp: seks armer som henger som en sørgepil, og et kronet hode som hviler ved foten av grava vår. Den har ligget her lenge ·
             på opptakten (5,90–6,77) løfter skyggen hodet: den har sett lyset · den strekker seg mot lykta (6,77–13), og der skyggen faller, er tyngden hans: lykta
             stiger på kjettingen til den henger rett opp, og grus løfter seg · vi følger skyggen opp til den som kaster den: ingen · på bassen (13,17 · 14,36 · 14,77)
             hales skyggen inn i tre tak, til en svart pøl bak den eldste steinen · fra 15,97 reiser kroppen seg av pølen foran månen, som en svart knopp som åpner
             seg, i ett låst bilde. Den tar månen · svart, og et hull i lyden: vi hører at den river seg løs (24,8–25,76) · på krasjet tennes gullet, som tynne årer på en
             svart kropp, og vi er midt i følgene: jorda henger i lufta rundt ham · han ser opp, og så på oss: øynene (28,0) · oppspillet holdes (29,16–30,77), og på
             låtas sterkeste slag slår han skyggen sin ut over hele verden: den feier over oss fra kant til kant, og bak den er alt hans (Shadow Force) · brølet 33,96,
             kamplåtas smell 34,36, navnet 35,4.
   'c3:487a' arenaen i kampen: samme sted etter at skyggen tok det. Arten er Gen 5-bildet lyst av stedet.
   1 enhet = 1 m. Bakken er y = 0. Kameraet ser mot −z, og månen står rett fram (−z), 15° opp. Giratina er 2,2 ganger studienes mål (rundt 39 m lang).
   TEKNIKKEN: skyggen hans er omrisset tegnet fra et lys (K.snap, cast()) og lagt på bakken og steinene; steinenes skygger er omrisset av alt som står, tegnet én gang fra
   månen (stmap()). Lyset på figuren er vårt eget (dark(): mørk kropp i tre harde toner, gullet som årer, det røde som glør), lagt inn i motorens figurmateriale her i fila.
   NØKLENE i G3D.alt[487]: v2 = den gamle filmen (runde 2 av «Speilvendt», c3/487v2.js, hentes bare da; 'v2 gammel' = v1). Prøvekroken G3D.dbg487 gjør ingenting i appen.
   Riggmålene (aksene, leddene) er fra bevegelsesstudiene (work/raids3d/giratina/bevegelse/). Det som er bygget og det som er åpent: work/raids3d/giratina/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const altv = () => String((G3D.alt && G3D.alt[487]) || ''), ord = w => new RegExp('(^|[^a-z0-9])' + w + '([^a-z0-9]|$)').test(altv());
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const dirOf = (yaw, el) => [sin(yaw) * cos(el), sin(el), -cos(yaw) * cos(el)];
  const dbg = () => G3D.dbg487 || null;
  const lc = (u, a, b, k) => { const x = K.hex(a), y = K.hex(b), v = u.value; (v.setRGB || v.set).call(v, mix(x[0], y[0], k), mix(x[1], y[1], k), mix(x[2], y[2], k)); };   /* som X.lerpC, også for vektorer */
  /* et rykk: en dempet fjær fra 0 mot 1 (a = sekunder siden, f = Hz, z = demping) */
  const spr = (a, f, z) => a <= 0 ? 0 : 1 - Math.exp(-z * TAU * f * a) * (cos(TAU * f * Math.sqrt(1 - z * z) * a) + z / Math.sqrt(1 - z * z) * sin(TAU * f * Math.sqrt(1 - z * z) * a));

  /* ---------- Tidene (kartet over låta: work/raids3d/giratina/laata_kart.json). q(x): låtas tid → filmens tid. ---------- */
  const PRE = 5.0, SONG = 34.10, q = x => x + PRE;
  const Q = { L0: q(0.36), L1: q(2.11), UP: [5.90, 6.22, 6.56, 6.77].map(q), S2: q(6.77), LAN: q(8.7), TILT: q(10.2), S3: q(13.17), BASS: [13.17, 14.36, 14.77].map(q), ROLL: [15.17, 15.37, 15.57, 15.77, 15.97].map(q),
    S4: q(15.97), BLK: q(24.80), CRASH: q(25.76), S6: q(27.5), EYE: q(28.0), ACC: q(29.16), HIT: q(30.77), TOP: q(32.7), ROAR: q(33.96), BANG: q(34.36), NAME: q(35.4) };
  Q.LEN = Q.NAME + 1.6;

  /* ---------- Stedet ---------- */
  const MEL = 15 * RAD, MD = dirOf(0, MEL);
  const MON = [-1.8, 0, -33], HOME = [3.2, 0, -46], WY = 6.5;   /* den eldste steinen · der han stiger opp (til høyre for steinen, sett fra oss) · midjens høyde når han svever */
  const LP = [1.45, 0, 22.2], PV = [0.9, 2.3, 22.2], LL = 0.62;   /* lyktestolpen, kroken lykta henger i, og hvor langt under kroken flammen sitter */
  const CAM0 = [-0.9, 1.25, 29.5], AIM0 = [1.5, 12.5, -40], LFOV = 34;   /* der vi står (menneskehøyde), og det låste bildet mot steinen og månen */
  /* Søylene: to gamle søyler som står igjen. Gravene: noen satt for hånd (store i bildet), resten strødd på hver side av stien mot den eldste steinen.
     ty: 0 = stein med buet topp, 1 = obelisk, 2 = kors. */
  const PIL = [{ x: -27, z: -30, h: 10.5, r: 0.95, s: 3 }, { x: 13.5, z: -31, h: 7.4, r: 1.05, s: 5, br: 1 }];
  const GRV = (() => { const L = [[0.15, 23.6, 1.3, 0.82, 0], [-3.5, 20.4, 1.5, 0.85, 2], [4.9, 18.2, 1.25, 0.8, 0], [-6.6, 25.6, 1.7, 0.9, 1], [7.4, 24.2, 1.45, 0.8, 2], [-2.6, 13.5, 1.35, 0.8, 0], [3.6, 11.2, 1.6, 0.85, 2], [-8.2, 15.5, 1.3, 0.8, 0], [9.2, 13.2, 1.35, 0.82, 0], [-4.4, 6.2, 1.5, 0.8, 2], [5.2, 3.6, 1.3, 0.8, 0], [-10.8, 8.4, 1.6, 0.85, 1], [11.6, 5.2, 1.4, 0.8, 2]]
      .map((g, i) => ({ x: g[0], z: g[1], h: g[2], w: g[3], ty: g[4], d: 0.2, ry: (rnd(i, 16) - 0.5) * 0.5, lx: (rnd(i, 17) - 0.5) * 0.16, lz: (rnd(i, 18) - 0.5) * 0.2, sk: 0.08 * rnd(i, 19), i }));
    let i = L.length, n = 0;
    while (L.length < 96 && n++ < 6000) { const z = 30 - 100 * Math.pow(rnd(n, 11), 1.25), x = (rnd(n, 12) - 0.5) * (64 + abs(z - 30) * 0.5);
      if (abs(x + 0.6) < 2.6 + abs(z) * 0.012) continue; if (Math.hypot(x - MON[0], z - MON[2]) < 5 || Math.hypot(x - HOME[0], z - HOME[2]) < 9) continue; if (PIL.some(p => Math.hypot(x - p.x, z - p.z) < 3)) continue; if (L.some(g => Math.hypot(x - g.x, z - g.z) < 2.6)) continue;
      const ty = rnd(n, 20) < 0.3 ? 2 : rnd(n, 20) < 0.42 ? 1 : 0; L.push({ x, z, h: 1.0 + 0.8 * rnd(n, 13) + (ty === 1 ? 0.7 : 0), w: 0.62 + 0.3 * rnd(n, 14), ty, d: 0.17 + 0.07 * rnd(n, 15), ry: (rnd(n, 16) - 0.5) * 0.6, lx: (rnd(n, 17) - 0.5) * 0.26, lz: (rnd(n, 18) - 0.5) * 0.24, sk: 0.2 * rnd(n, 19), i: i++ }); }
    return L; })();
  /* Flakene av jord og stein rundt pølen (de henger i lufta etter krasjet): [vinkel, avstand, størrelse, høyden de henger i] */
  const SLB = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU + 0.5 * rnd(i, 61), r: 5 + 13 * rnd(i, 62), s: 1.1 + 2.4 * rnd(i, 63), h: 2.5 + 15 * rnd(i, 64) * rnd(i, 65), i }));
  /* Øyene på den andre siden (langt borte, mørke mot himmelen): [x, y, z, radius, rx, ry, rz] */
  const ISL = [[-150, 62, -330, 40, 0.1, 0.3, -0.16], [190, 90, -360, 50, -0.08, 1.2, 0.22], [-70, 150, -420, 44, PI * 0.96, 2.0, 0.3], [70, 40, -260, 18, 0.05, 0.4, 0.1], [-260, 110, -260, 46, -0.1, 2.6, 0.5], [290, 40, -230, 34, 0.1, 0, 1.1], [30, 210, -480, 70, PI, 0.7, 0.05], [-200, 30, -180, 22, 0.2, 1.1, -0.3]];

  /* ---------- GLSL ---------- */
  /* Måneskinnet kommer som en front over bakken (skyen glir av månen): uMoonL = styrken, uFrontZ = hvor langt fronten er kommet (lyst for z under −uFrontZ). */
  const MOONK = `uniform float uMoonL, uFrontZ;
float moonK(vec3 w){ return uMoonL * (.12 + .88 * smoothstep(0., 46., -w.z - uFrontZ + 26. * (vn(w.xz * .021 + 7.) - .5))); }`;
  /* Himmelen (en kule som følger kameraet): månen med glorie bak tynne skyer, få stjerner, åsen langt borte og disen i horisonten. uVeil: skyen foran månen (forspillet).
     uEcl: månen er svart (den andre siden) · uCor: kransen med seks stråler rundt den. Fargene (uTop, uMid, uHor …) flyttes fra JS når den andre siden tar over. */
  const SKYF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform vec3 uTop, uMid, uHor, uMoonD, uMoonC, uGlowC, uCorC, uCorC2, uRidC, uMistC;
uniform float uMoonR, uEcl, uCor, uStar, uCloud, uLit, uRid, uVeil, uSway, uHalo, uRay; uniform vec3 uHaloC, uHaloD;
${CO}
float ridge(float az){ return .020 + .016 * sin(az * 3. + 1.3) + .012 * sin(az * 7. + .4) + .007 * sin(az * 17. + 2.) + .004 * sin(az * 43.); }
void main(){
  vec3 d = normalize(vO); float az = atan(d.x, -d.z), te = d.y / max(length(d.xz), 1e-4), h = clamp(d.y, 0., 1.);
  vec3 c = mix(uHor, uMid, smoothstep(0., .2, h)); c = mix(c, uTop, smoothstep(.12, .75, h));
  vec3 t1 = normalize(cross(uMoonD, vec3(0., 1., 0.))), t2 = cross(t1, uMoonD);
  float ang = acos(clamp(dot(d, uMoonD), -1., 1.)), front = step(0., dot(d, uMoonD)); vec2 q = vec2(dot(d, t1), dot(d, t2)) / uMoonR; float r = length(q);
  float cl = fbm(vec2(az * 2.6 + uTime * .006, te * 9. + 3.)); cl = smoothstep(.45, .8, cl) * uCloud * smoothstep(.02, .14, te);
  float vl = uVeil * smoothstep(.25, .6, fbm(vec2(az * 5. - uTime * .02, te * 14. + 1.)) + .45 * uVeil), lit = uLit * (1. - .93 * vl) * (1. - uEcl);
  c += uGlowC * (exp(-ang * 14.) * .4 + exp(-ang * 3.5) * .17) * lit + uHaloC * (exp(-acos(clamp(dot(d, uHaloD), -1., 1.)) * 5.) * .6 + exp(-acos(clamp(dot(d, uHaloD), -1., 1.)) * 1.7) * .4) * uHalo * (1. - .5 * cl);
  c = mix(c, c * .45 + uGlowC * (.05 + .42 * exp(-ang * 6.)) * lit, cl);
  vec2 sg = vec2(az * 38., te * 38.), si = floor(sg); float sh = h21(si);
  if (sh > .986 && te > .05) { vec2 sp = fract(sg) - .5 - (h22(si + 3.) - .5) * .6; c += vec3(.7, .76, .9) * smoothstep(.09, 0., length(sp)) * uStar * (.4 + .6 * h21(si + 9.)) * (1. - cl) * (1. - exp(-ang * 4.) * uLit); }
  if (uCor > 0. && front > .5) { float th = atan(q.y, q.x), st = pow(abs(cos(3. * th + 1.5708 + uSway * sin(uTime * .35 + th * 2.))), 7.);
    float tex = .6 + .55 * fbm(vec2(th * 5., r * 1.3 - uTime * .1)), reach = .07 + 1.0 * uRay * st * tex, rr = max(r - 1., 0.);
    c += (uCorC * (exp(-rr / reach) * .5 + exp(-rr * 22.) * .8) + uCorC2 * exp(-rr / (reach * 2.2)) * .22) * uCor * step(1., r); }
  float disc = (1. - smoothstep(.97, 1.03, r)) * front, mar = fbm(q * 1.9 + 4.);
  vec3 mc = uMoonC * (.78 + .26 * mar) * (1. - .25 * smoothstep(.6, 1., r)) * uLit * (1. - .9 * vl);
  c = mix(c, mix(mc, vec3(.004, .003, .007), uEcl), disc);
  if (uRid > 0.) { float rh = ridge(az) * uRid; c = mix(c, uRidC, (1. - smoothstep(rh - .003, rh + .0015, te)) * step(-.02, te)); }
  c = mix(c, uMistC, exp(-max(te, 0.) * 30.) * .7); if (d.y < 0.) c = uMistC;
  gl_FragColor = vec4(c, 1.);
}`;
  /* Stein (den eldste steinen, søylene, gravene, flakene, øyene): flate toner, store former, lys fra månen bak (bare kanten er lys), og skyggen hans (tSh: omrisset
     sett fra lyset). uLp/uLpC: lykta · uHp/uHpC: hans eget lys (gullet) · uIsl: øyene har istapper under, etter øyas egen «ned». */
  const STF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform vec3 uCa, uCb, uCu, uLd, uLc, uAm, uRd, uRc, uLp, uLpC, uHp, uHpC;
uniform float uSc, uFlat, uShK, uGate, uIsl, uEm;
uniform sampler2D tSh; uniform mat4 uSM;
${CO}
${MOONK}
float prj(vec3 w){ vec4 q = uSM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 0.;
  float a = texture2D(tSh, s).a + texture2D(tSh, s + vec2(.003, .001)).a + texture2D(tSh, s - vec2(.003, .001)).a + texture2D(tSh, s + vec2(-.001, .003)).a + texture2D(tSh, s - vec2(-.001, .003)).a; return smoothstep(.25, .75, a / 5.); }
void main(){
  vec3 N = uFlat > .5 ? normalize(cross(dFdx(vW), dFdy(vW))) : normalize(vN), V = normalize(cameraPosition - vW);
  float n = vn3(vW * uSc), n2 = vn3(vW * uSc * 3.7 + 7.);
  vec3 base = mix(uCa, uCb, smoothstep(.35, .65, n)) * (.86 + .28 * n2);
  if (uIsl > .5) base = mix(base, uCu * (.75 + .5 * n2), smoothstep(.015, -.05, vO.y));
  float mk = moonK(vW), sh = uShK > 0. ? prj(vW) * uShK * step(uGate, vW.z) : 0., dl = floor(max(dot(N, uLd), 0.) * 3. + .6) / 3.;
  vec3 col = base * (uAm + uLc * mk * dl * (1. - sh)) * (1. - .7 * sh);
  col += uRc * mk * pow(1. - max(dot(N, V), 0.), 2.5) * max(dot(N, uRd) * .5 + .5, 0.) * (1. - sh);
  vec3 lv = uLp - vW; col += base * uLpC * (.35 + .65 * max(dot(N, normalize(lv)), 0.)) / (1. + dot(lv, lv) * .3);
  vec3 hv = uHp - vW; col += base * uHpC * (.25 + .75 * max(dot(N, normalize(hv)), 0.)) / (1. + dot(hv, hv) * .0035);
  col = mix(col, base * 1.6, uEm);
  col = mix(col, uFogC, fogK(vW));
  gl_FragColor = vec4(col, 1.);
}`;
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vec4 w = m * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Bakken: tørr jord og rim i måneskinn, en sti av heller mot den eldste steinen, skyggene av det som står (tSt), og skyggen hans (tSh), som er svartere enn de andre.
     uPool: pølen skyggen samler seg i · uTide: Shadow Force (x, z, radius, styrke): en svart flo med en smal, glødende kant, og bak den er bakken den andre siden:
     fiolett-svart med årer av rustrødt lys (uVein). */
  const GRF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform sampler2D tSh, tSt; uniform mat4 uSM, uTM;
uniform vec3 uLc, uAm, uGa, uGb, uLp, uLpC, uHp, uHpC, uTideC, uRevA, uRevB, uVeinC, uMoonD;
uniform float uShK, uStK, uGate, uVein;
uniform vec4 uTide, uPool, uRing;
${CO}
${MOONK}
float prj(vec3 w){ vec4 q = uSM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 0.;
  float a = texture2D(tSh, s).a + texture2D(tSh, s + vec2(.0025, .001)).a + texture2D(tSh, s - vec2(.0025, .001)).a + texture2D(tSh, s + vec2(-.001, .0025)).a + texture2D(tSh, s - vec2(-.001, .0025)).a; return smoothstep(.2, .8, a / 5.); }
float prjS(vec3 w){ vec4 q = uTM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 0.;
  float a = texture2D(tSt, s).a + texture2D(tSt, s + vec2(.0007, .0005)).a + texture2D(tSt, s - vec2(.0007, .0005)).a + texture2D(tSt, s + vec2(-.0005, .0012)).a + texture2D(tSt, s - vec2(-.0005, .0012)).a; return smoothstep(.2, .8, a / 5.); }
void main(){
  vec2 p = vW.xz; float f1 = fbm(p * .06), f2 = vn(p * 1.3), f3 = fbm(p * .013 + 5.), dc = length(cameraPosition - vW);
  vec3 base = mix(uGa, uGb, smoothstep(.3, .7, f1)) * (.8 + .4 * f2) * mix(.7, 1.2, smoothstep(.3, .68, f3));
  float px = abs(p.x + 1.4 * sin(p.y * .045) + .6), path = (1. - smoothstep(1.5, 2.4, px)) * step(-47., p.y);
  base = mix(base, uGb * 1.2 * (.82 + .36 * vn(p * 2.2)) * (.7 + .3 * step(.08, abs(fract(p.y * .42 + .2 * vn(p * .3)) - .5))), path * .75);
  float lf = moonK(vW), sh = uShK > 0. ? prj(vW) * uShK * step(uGate, vW.z) : 0., st = uStK > 0. ? prjS(vW) * uStK : 0.;
  vec3 col = base * (uAm + uLc * lf * (1. - max(st * .93, sh)));
  vec3 V = normalize(cameraPosition - vW); float gl = pow(max(dot(reflect(-V, vec3(0., 1., 0.)), uMoonD), 0.), 22.);
  col += uLc * gl * .3 * lf * (1. - max(st, sh)) * (.4 + .8 * f2);
  col *= 1. - .94 * sh;
  vec3 lv = uLp - vW; col += base * uLpC * (.35 + .65 * max(normalize(lv).y, 0.)) / (1. + dot(lv, lv) * .3);
  vec3 hv = uHp - vW; col += base * uHpC * max(normalize(hv).y, 0.) / (1. + dot(hv, hv) * .0035);
  float pd = distance(p, uPool.xy) + 1.6 * (fbm(p * .35 + uTime * .05) - .5), pk = (1. - smoothstep(uPool.z - .5, uPool.z + .5, pd)) * uPool.w;
  col = mix(col, vec3(.0015, .001, .003), pk);
  if (uTide.w > 0.) { float d = distance(p, uTide.xy) + 5. * (fbm(p * .05 + 3.) - .5) + 1.2 * (f2 - .5), R = uTide.z, wd = .5 + .014 * dc;
    float ins = 1. - smoothstep(R - .4, R + .4, d), core = ins * smoothstep(R - 40., R - 11., d), rim = exp(-pow((d - R) / wd, 2.));
    vec3 v = voro((p + 5. * (vec2(vn(p * .13), vn(p * .13 + 7.)) - .5)) * .05 + 11.); float e = v.y - v.x, vm = smoothstep(.42, .62, fbm(p * .021 + 9.)), ck = (1. - smoothstep(.004 + .0004 * dc, .014 + .0009 * dc, e)) * vm, ck2 = (1. - smoothstep(0., .16, e)) * vm;
    vec3 rv = mix(uRevA, uRevB, smoothstep(.3, .7, f1)) * (.7 + .5 * f2);
    rv += uVeinC * (ck * (.7 + .3 * sin(uTime * 1.3 + v.z * 20.)) * .6 + .022 * ck2) * uVein / (1. + dc * .014);
    rv += rv * uHpC * 6. * max(normalize(hv).y, 0.) / (1. + dot(hv, hv) * .0035);
    col = mix(col, rv, ins * uTide.w); col = mix(col, vec3(.002, .001, .004), core * uTide.w);
    col += uTideC * step(.45, rim) * uTide.w * (1. - smoothstep(R * 1.4 + 60., R * 1.4 + 160., R)); }
  if (uRing.w > 0.) { float d2 = distance(p, uRing.xy) + 3. * (fbm(p * .07 + 1.) - .5), w2 = .5 + .014 * dc, r2 = exp(-pow((d2 - uRing.z) / w2, 2.));
    col = mix(col, vec3(.002, .001, .004), uRing.w * smoothstep(uRing.z - 16., uRing.z - 1., d2) * step(d2, uRing.z)); col += uTideC * step(.45, r2) * uRing.w + uVeinC * exp(-pow((d2 - uRing.z + 9.) / 11., 2.)) * .16 * uRing.w; }
  col = mix(col, uFogC, fogK(vW));
  gl_FragColor = vec4(col, 1.);
}`;
  /* Det som lyser selv (glasset i lykta): bare farge. */
  const EMF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; ${CO}
void main(){ gl_FragColor = vec4(uC, 1.); }`;

  /* ---------- Riggen (målt i bevegelsesstudiene: hvile-z i modellens egne enheter; figuren ser mot +Z, venstre er +X) ---------- */
  const MODEL = 'giratina_origin', SC = 2.2;
  const FRONT = [['Spine1', -2.154], ['Spine2', -0.003], ['Spine3', 1.997], ['Spine4', 3.304], ['Spine5', 4.247], ['Neck', 5.198], ['Head', 6.015]];
  const BACK = [['Hips', -2.154], ['Tail1', -3.549], ['Tail2', -4.915], ['Tail3', -6.284], ['Tail4', -7.657], ['Tail5', -9.205]];
  const NOSE = 7.2, TIP = -10.6;
  const TS = []; for (const s of ['L', 'R']) for (const g of ['A', 'B', 'C']) TS.push({ s, g, sg: s === 'L' ? 1 : -1, gi: 'ABC'.indexOf(g), k: TS.length, n: i => s + 'Feeler' + g + i });
  const add3 = (o, n, v) => { const a = o[n] || (o[n] = [0, 0, 0]); a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; };
  const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
  /* Tentaklenes former: [rot, fa, out, sA, fA, cl, fl, hk, dr]. En tentakel er en eike: rot dreier den rundt ryggraden (0 = rett ut fra ryggen, π/2 = rett til siden,
     over π/2 = fram foran kroppen), fa løfter den mot hodet (+) eller halen (−), og dr bøyer den videre per ledd (+ mot hodet, − mot halen). out bøyer til siden per ledd,
     sA og fA er S-bølgen (til siden og fram), cl er kloa ytterst, fl blafring og hk kroken i tuppen. Når han står reist, er «mot hodet» opp og «mot halen» ned.
     spyd: samlet langs kroppen over hodet (knoppen som stiger) · pil: sørgepilen, armene henger · vakt: løftet halvveis (den har sett lyset) · rekk: strukket fram mot oss ·
     spenn: oppspillet, størst mulig omriss · slag: klørne slått fram og ned · samle: trukket inn før brølet · brol: slått ut · kamp: slik han står i kampen. */
  const SHP = {
    spyd: T => [0.16 + 0.1 * T.gi, 1.44 - 0.05 * T.gi, 0.004, 0.02, 0.02, 0.02, 0, 0, 0.004],
    pil: T => [[0.95, 1.28, 1.58][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.42, 0.2, 0.0][T.gi], 0.012, 0.05, 0.035, 0.1, 0, 0, [-0.15, -0.16, -0.17][T.gi]],
    vakt: T => [[1.05, 1.34, 1.6][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.96, 0.64, 0.3][T.gi], 0.008, 0.06, 0.04, 0.04, 0, 0.04, [-0.06, -0.068, -0.076][T.gi]],
    rekk: T => [[2.05, 2.34, 2.62][T.gi], [0.34, 0.16, -0.02][T.gi], -0.02, 0.07, 0.05, 0.1, 0, 0.16, [-0.04, -0.045, -0.05][T.gi]],
    spenn: T => [[1.3, 1.44, 1.56][T.gi] + (T.sg < 0 ? 0.03 : 0), [1.2, 0.64, 0.06][T.gi], -0.006, 0.04, 0.03, -0.16, 0, [-0.1, -0.06, -0.02][T.gi], [0.024, 0.014, 0.004][T.gi]],
    slag: T => [[2.1, 2.36, 2.62][T.gi], [-0.06, -0.3, -0.56][T.gi], 0.0, 0.03, 0.03, 0.3, 0, 0.12, [-0.07, -0.065, -0.06][T.gi]],
    samle: T => [[1.0, 1.22, 1.42][T.gi], [0.95, 0.72, 0.5][T.gi], 0.01, 0.04, 0.03, 0.2, 0, 0.06, [-0.06, -0.065, -0.07][T.gi]],
    brol: T => [[1.28, 1.44, 1.6][T.gi] + (T.sg < 0 ? 0.04 : 0), [1.02, 0.46, -0.14][T.gi], -0.01, 0.07, 0.045, -0.1, 0, [-0.16, -0.12, -0.08][T.gi], [0.016, 0.008, 0.0][T.gi]],
    kamp: T => [[1.24, 1.4, 1.56][T.gi] + (T.sg < 0 ? 0.04 : 0), [1.05, 0.5, -0.04][T.gi], 0.004, 0.09, 0.055, 0.04, 0, [-0.08, 0.0, 0.06][T.gi], [-0.022, -0.03, -0.04][T.gi]] };
  const SV = { per: 8.2, lag: 0.33 };   /* sekunder per bølge (stor og tung), og faseforskyvningen mellom parene */
  /* Formen over tid for hver tentakel: [fra når, formen, hvor lenge overgangen varer]. Parene etter hverandre (A leder), høyre litt etter venstre. */
  const TL = T => { const d = 0.1 * T.gi + (T.sg < 0 ? 0.04 : 0); return [[-9, 'pil', 0.01], [Q.UP[0] + 0.5 * d, 'vakt', 1.3], [Q.S2 + 0.5 + 3 * d, 'rekk', 3.6], [Q.BASS[T.gi] - 0.03, 'spyd', 0.42],
    [Q.S4 + 3.4 + 5 * d, 'pil', 4.6], [Q.CRASH - 0.5, 'vakt', 0.4], [Q.ACC - 0.02 + 0.6 * d, 'spenn', 0.85], [Q.HIT - 0.18, 'slag', 0.12], [Q.HIT + 1.25 + d, 'samle', 1.5], [Q.ROAR - 0.05 + 0.3 * d, 'brol', 0.24], [Q.NAME + 0.3 + d, 'kamp', 1.8]]; };
  const tgtOf = (T, L) => t => { let cur = SHP[L[0][1]](T); for (const [t0, n, du] of L) { if (t < t0) break; const k = sm5((t - t0) / du), b = SHP[n](T); cur = cur.map((v, j) => mix(v, b[j], k)); } return cur; };
  /* Fjærene: roten, midten og tuppen av hver tentakel følger formen med hver sin fjær (tuppen tregest), så en endring renner ut som en pisk og slår litt forbi. */
  const FOL = TS.map(T => { const src = tgtOf(T, TL(T)); return [1.3, 0.9, 0.62].map(f => X.follow(src, { f: f * (1 - 0.05 * T.gi), z: 0.72, t0: 0 })); });
  /* Slaget (Q.HIT) er et brudd på et øyeblikk: formen settes rett (roten først, tuppen 0,07 s etter), og et skjelv vandrer ut i tuppene mens fjærene tar igjen. */
  const strikeK = (t, u) => { const a = t - Q.HIT + 0.2 - 0.07 * u; return a <= 0 ? 0 : sm5(a / 0.1) * (1 - sm5(seg(t, Q.HIT + 0.35, Q.HIT + 1.0))); };
  const tentPose = (o, T, q3, t, amp) => { const D = dbg(), ph = TAU * t / SV.per + T.gi * SV.lag * TAU + (T.sg < 0 ? 0.9 : 0), br = max(0, amp - 1) * 0.1 * sin(TAU * t / SV.per - T.gi * 0.9 + (T.sg < 0 ? 0.5 : 0));
    if (D && D.shape) { const s = SHP[typeof D.shape === 'function' ? D.shape(t) : D.shape](T); q3 = [s, s, s]; }
    const SL = SHP.slag(T), sk0 = strikeK(t, 0), a0 = q3[0].map((v, j) => mix(v, SL[j], sk0)), aw = t - Q.HIT, wob = aw > 0 ? Math.exp(-3.2 * aw) * sm5(aw / 0.06) : 0;
    add3(o, T.n(1), [-T.sg * (a0[0] + br), 0, 0]);   /* amp > 1: hele vifta puster (åpner og lukker seg sakte, parene etter hverandre) */
    for (let i = 2; i <= 12; i++) { const u = (i - 2) / 10, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u, sk = strikeK(t, u), q = a0.map((_, j) => mix(w0 * q3[0][j] + w1 * q3[1][j] + w2 * q3[2][j], SL[j], sk));
      const w = (0.45 + 0.55 * i / 12) * amp, a = 0.5 * i + T.k * 1.3 - ph, sw = a + 0.32 * sin(a), fl = q[6] * (0.25 + 0.75 * i / 12), sj = 0.05 * wob * u * sin(TAU * 4.2 * aw - 5 * u + T.k);
      const lat = q[2] + q[3] * w * sin(sw) + 0.05 * fl * sin(TAU * 1.9 * t + i * 0.9 + T.k * 1.7) + (i >= 9 ? q[7] * (i - 8) / 4 : 0) + sj, fwd = (i === 2 ? q[1] : q[8]) + q[4] * w * sin(0.5 * i + T.k * 0.7 + 1.7 - ph) + (i >= 10 ? q[5] : 0) + 0.04 * fl * sin(TAU * 2.3 * t + i * 1.2 + T.k) + 0.7 * sj;
      add3(o, T.n(i), [0, -fwd, -T.sg * lat]); } };
  const tents = (o, t, amp) => { for (const T of TS) tentPose(o, T, FOL[T.k].map(f => f(t)), t, amp == null ? 1 : amp); };
  /* Kroppen: holdningen når han svever (reist som en kobra, hodet over oss, halen i en J bak ham), en kjede i et loddrett plan. */
  const HP = { root: 1.15, front: [0.10, 0.06, 0.0, -0.08, -0.14, -0.22, 0], back: [0.05, 0.3, 0.4, 0.4, 0.5, 0.5] }, LOOK = -0.3;
  const FL = [], BL = []; for (let j = 0; j < FRONT.length; j++) FL.push(((j + 1 < FRONT.length ? FRONT[j + 1][1] : NOSE) - FRONT[j][1]) * SC);
  for (let j = 0; j < BACK.length; j++) BL.push((BACK[j][1] - (j + 1 < BACK.length ? BACK[j + 1][1] : TIP)) * SC);
  const chain2D = H => { const F = [[0, 0]], B = [[0, 0]]; let a = H.root;
    for (let j = 0; j < FRONT.length; j++) { a += H.front[j]; const p = F[F.length - 1]; F.push([p[0] + cos(a) * FL[j], p[1] + sin(a) * FL[j]]); }
    a = H.root; for (let j = 0; j < BACK.length; j++) { a += j ? -H.back[j] : H.back[j]; const p = B[B.length - 1]; B.push([p[0] - cos(a) * BL[j], p[1] - sin(a) * BL[j]]); }
    return B.slice(1).reverse().concat(F); };
  const putHold = (o, k) => { if (k <= 0) return; for (let j = 0; j < FRONT.length; j++) add3(o, FRONT[j][0], [0, HP.front[j] * k, 0]); add3(o, 'Hips', [0, HP.back[0] * k, 0]); for (let j = 1; j < BACK.length; j++) add3(o, BACK[j][0], [0, -HP.back[j] * k, 0]); };
  /* Sorgen: brystet synker og hodet henger (k = 0–1). */
  const putBow = (o, k) => { if (k <= 0) return; add3(o, 'Spine4', [0, -0.08 * k, 0]); add3(o, 'Spine5', [0, -0.12 * k, 0]); add3(o, 'Neck', [0, -0.2 * k, 0]); add3(o, 'Head', [0, -0.34 * k, 0]); };
  /* Livet: han puster og beveger seg knapt (det guddommelige svaier ikke). Pusten går oppover ryggen, halen er en langsom pendel, og hodet holder blikket. */
  const bodyIdle = (o, t, amp) => { if (amp <= 0) return; let fy = 0;
    for (let j = 0; j < FRONT.length - 2; j++) { const y = 0.014 * amp * sin(TAU * t / 9.2 + 0.42 * j) + 0.006 * amp * sin(TAU * t / 5.3 + 0.7 * j + 1); add3(o, FRONT[j][0], [0, 0, -y]); fy += y; }
    add3(o, 'Neck', [0, 0, fy * 0.55]); add3(o, 'Head', [0, 0, fy * 0.4]);
    for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, j ? amp * 0.03 * sin(TAU * t / 7.3 - j * 0.7 + 1) : 0, 0.04 * amp * (1 + j * 0.4) * sin(TAU * t / 9.2 - 0.85 * (j + 1))]);
    const br = amp * 0.018 * sin(TAU * t / SV.per - 1.2); add3(o, 'Spine2', [0, br, 0]); add3(o, 'Spine4', [0, br * 0.6, 0]); add3(o, 'Neck', [0, -br * 1.2, 0]); };
  const bob = (t, amp) => amp * 0.45 * sin(TAU * t / SV.per - 1.9);
  /* Kroppen langs en bane i et loddrett plan ([fram, opp], meter): snuten på buelengden sH, hvert ledd bak den, så hele kroppen følger hodet som et tog. */
  const mkPath = pts => { const E = [pts[0].map((x, j) => 2 * x - pts[1][j])].concat(pts, [pts[pts.length - 1].map((x, j) => 2 * x - pts[pts.length - 2][j])]);
    const cr = (a, b, c, d, u) => [0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u));
    const tab = []; let L = 0, pv = null;
    for (let i = 0; i < E.length - 3; i++) for (let k = 0; k <= 48; k++) { if (i && !k) continue; const p = cr(E[i], E[i + 1], E[i + 2], E[i + 3], k / 48); if (pv) L += Math.hypot(p[0] - pv[0], p[1] - pv[1]); tab.push([L, p]); pv = p; }
    const ext = (a, b, s) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) / d * s, b[1] + (b[1] - a[1]) / d * s]; };
    const at = s => { if (s <= 0) return ext(tab[1][1], tab[0][1], -s); if (s >= L) return ext(tab[tab.length - 2][1], tab[tab.length - 1][1], s - L);
      let lo = 0, hi = tab.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m][0] < s) lo = m; else hi = m; }
      const k = (s - tab[lo][0]) / ((tab[hi][0] - tab[lo][0]) || 1); return [mix(tab[lo][1][0], tab[hi][1][0], k), mix(tab[lo][1][1], tab[hi][1][1], k)]; };
    const sOf = p => { let b = 0, bd = 1e9; for (const [s, c] of tab) { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; b = s; } } return b; };
    return { at, L, sOf }; };
  const onPath = (o, PA, sH) => { const pt = z => PA.at(sH - (NOSE - z) * SC), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const fz = FRONT.map(f => f[1]).concat([NOSE]), bz = BACK.map(f => f[1]).concat([TIP]), fa = [], ba = [];
    for (let j = 0; j < fz.length - 1; j++) fa.push(ang(pt(fz[j]), pt(fz[j + 1])));
    for (let j = 0; j < bz.length - 1; j++) ba.push(ang(pt(bz[j + 1]), pt(bz[j])));
    const root = Math.atan2(sin(fa[0]) + sin(ba[0]), cos(fa[0]) + cos(ba[0]));
    for (let j = 0; j < FRONT.length; j++) add3(o, FRONT[j][0], [0, wrapA(fa[j] - (j ? fa[j - 1] : root)), 0]);
    add3(o, 'Hips', [0, wrapA(ba[0] - root), 0]);
    for (let j = 1; j < BACK.length; j++) add3(o, BACK[j][0], [0, -wrapA(ba[j] - ba[j - 1]), 0]);
    return { p: pt(FRONT[0][1]), pitch: root }; };
  const toW = (B, yaw, p) => [B[0] + sin(yaw) * p[0], B[1] + p[1], B[2] + cos(yaw) * p[0]];
  const place = (g, T, o, p, yaw, pitch, roll) => { g.clear(); g.add(o, 1); g.root.quaternion.setFromEuler(new T.Euler(-(pitch || 0), yaw || 0, roll || 0, 'YXZ')); g.root.scale.setScalar(SC); g.root.position.set(0, 0, 0); g.apply();
    const w = g.at('Spine1'); g.root.position.set(p[0] - w.x, p[1] - w.y, p[2] - w.z); g.root.updateMatrixWorld(true); };
  /* Oppstigningen: rett opp av pølen og inn i holdningens egen kjede, så det ikke er noe hopp mellom banen og svevet. Snuten starter 44 m bak slutten (dypt under bakken). */
  const UPCH = chain2D(HP).slice(BACK.length).map(p => [p[0], p[1] + WY]), UN = UPCH[UPCH.length - 1], UN1 = UPCH[UPCH.length - 2];
  const RISE = mkPath([[0, -90], [0, -40], [0, -12], [0, WY - 3.5]].concat(UPCH, [[UN[0] + (UN[0] - UN1[0]) * 0.7, UN[1] + (UN[1] - UN1[1]) * 0.7]])), RS1 = RISE.sOf(UN);
  const riseK = t => sm5(seg(t, Q.S4 - 1.3, Q.BLK - 0.55)), riseS = t => RS1 - 42 * (1 - riseK(t));
  const FYAW = Math.atan2(CAM0[0] - HOME[0], CAM0[2] - HOME[2]), FYB = Math.atan2(-11 - HOME[0], 21 - HOME[2]);   /* han vender mot oss · og i kampen mot din Pokémon nede til venstre */
  const MDB = dirOf(-8.5 * RAD, 9.2 * RAD), HDB = (() => { const v = [HOME[0] + 22, 16 - 3.6, HOME[2] - 40], l = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / l); })();   /* den andre sidens svarte måne (lavt til venstre i kampens bilde), og glorien bak ham sett derfra */

  /* ---------- Scenen ---------- */
  const vnj = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const stone = (T, S, o) => K.shader(o.inst ? VSI : VSD, STF, Object.assign({ uCa: K.uv(K.u3(o.a)), uCb: K.uv(K.u3(o.b)), uCu: K.uv(K.u3(o.u || o.a)), uSc: K.uv(o.sc || 0.3), uFlat: K.uv(o.flat ? 1 : 0), uIsl: K.uv(o.isl ? 1 : 0), uEm: K.uv(0) }, S.LU));
  const shapeGeo = (T, pts, depth) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: depth || 1, bevelEnabled: false }); g.translate(0, 0, -(depth || 1) / 2); return g; };
  const slabGeo = T => shapeGeo(T, [[-0.5, 0], [0.5, 0], [0.5, 0.74], [0.36, 0.93], [0, 1], [-0.36, 0.93], [-0.5, 0.74]]);
  const crossGeo = T => shapeGeo(T, [[-0.14, 0], [0.14, 0], [0.14, 0.56], [0.5, 0.56], [0.5, 0.78], [0.14, 0.78], [0.14, 1], [-0.14, 1], [-0.14, 0.78], [-0.5, 0.78], [-0.5, 0.56], [-0.14, 0.56]]);
  /* En øy: flat, ujevn topp og istapper under (radius 1; skaleres). */
  const islGeo = (T, sd) => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = min(1, Math.hypot(x, z)), rim = 1 + 0.2 * sin(a * 3 + sd) + 0.12 * sin(a * 7 + sd * 2.1) + 0.07 * sin(a * 13 + sd * 0.7);
      const ny = y >= 0 ? 0.07 * (1 - rr * rr) + 0.05 * vnj(x * 3 + sd, z * 3, sd) * y : -Math.pow(1 - rr * rr, 0.6) * (0.35 + 1.9 * Math.pow(vnj(x * 4.2 + sd, z * 4.2 + 7, sd + 1), 2.2)) - 0.04;
      p.setXYZ(i, x * rim, ny, z * rim); }
    g.computeVertexNormals(); return g; };
  /* En stående stein: en skjev, kantet stav (radius r0 nede, r1 oppe, høyde h), brukket skrått i toppen. */
  const menhir = (T, r0, r1, h, sd, n) => { const g = new T.CylinderGeometry(r1, r0, h, 7, n || 5), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 1 + (rnd(Math.round(a.getX(i) * 13) + Math.round(a.getZ(i) * 7) * 3 + Math.round(y * 5) * 11, sd) - 0.5) * 0.24; a.setX(i, a.getX(i) * k + 0.05 * y * sin(sd)); a.setZ(i, a.getZ(i) * k); } g.translate(0, h / 2, 0); return g; };
  const build = (K, T, ar) => { const S = { scene: new T.Scene(), figs: [], T, ar: !!ar }, V3 = (a, b, c) => new T.Vector3(a, b, c), V4 = (a, b, c, d) => new T.Vector4(a, b, c, d);
    S.sh = K.rt(1024, 1024); S.lcam = new T.OrthographicCamera(-36, 36, 36, -36, 1, 900); S.st = K.rt(2048, 1024); S.tcam = new T.OrthographicCamera(-74, 74, 30, -30, 1, 900);
    /* felles lys for stein og bakke (LU) */
    S.LU = { uLd: K.uv(V3(...MD)), uLc: K.uv(V3(0.78, 0.86, 1.05)), uAm: K.uv(V3(0.03, 0.04, 0.065)), uRd: K.uv(V3(...MD)), uRc: K.uv(V3(0.34, 0.4, 0.56)), tSh: K.uv(S.sh.texture), uSM: K.uv(new T.Matrix4()), uShK: K.uv(0), uGate: K.uv(-4000),
      uLp: K.uv(V3(0, 1, 0)), uLpC: K.uv(V3(0, 0, 0)), uHp: K.uv(V3(0, 10, 0)), uHpC: K.uv(V3(0, 0, 0)), uMoonL: K.uv(1), uFrontZ: K.uv(-400) };
    /* himmelen */
    { const u = S.SU = { uTop: K.uv(K.u3('#04060e')), uMid: K.uv(K.u3('#0c1424')), uHor: K.uv(K.u3('#1e2c48')), uMoonD: K.uv(V3(...MD)), uMoonC: K.uv(K.u3('#c6d0e8')), uGlowC: K.uv(K.u3('#8ea2d6')), uCorC: K.uv(K.u3('#ffcf8a')), uCorC2: K.uv(K.u3('#b03a1e')),
        uRidC: K.uv(K.u3('#05080f')), uMistC: K.uv(K.u3('#22304c')), uMoonR: K.uv(0.046), uEcl: K.uv(0), uCor: K.uv(0), uStar: K.uv(0.8), uCloud: K.uv(1), uLit: K.uv(1), uRid: K.uv(1), uVeil: K.uv(0), uSway: K.uv(0.12), uHalo: K.uv(0), uRay: K.uv(0), uHaloC: K.uv(K.u3('#46527a')), uHaloD: K.uv(V3(...MD)) };
      const m = S.sky = new T.Mesh(new T.SphereGeometry(1, 64, 40), K.shader(VSD, SKYF, u, { side: T.BackSide, depthWrite: false })); m.scale.setScalar(2000); m.frustumCulled = false; m.renderOrder = -20; S.scene.add(m); }
    /* bakken */
    S.GU = Object.assign({ tSt: K.uv(S.st.texture), uTM: K.uv(new T.Matrix4()), uStK: K.uv(1), uGa: K.uv(K.u3('#1e212b')), uGb: K.uv(K.u3('#474d5e')), uTideC: K.uv(K.u3('#ffb45a')), uRevA: K.uv(K.u3('#26121f')), uRevB: K.uv(K.u3('#4a2128')), uVeinC: K.uv(K.u3('#e0401a')), uMoonD: K.uv(V3(...MD)), uVein: K.uv(1),
      uTide: K.uv(V4(HOME[0], HOME[2], 0, 0)), uPool: K.uv(V4(HOME[0], HOME[2], 0, 0)), uRing: K.uv(V4(HOME[0], HOME[2], 0, 0)) }, S.LU);
    S.ground = new T.Mesh(new T.PlaneGeometry(5200, 5200).rotateX(-PI / 2), K.shader(VSD, GRF, S.GU)); S.ground.frustumCulled = false; S.scene.add(S.ground);
    /* det som står (GC kaster skygge): den eldste steinen i to deler, søylene, gravene, lyktestolpen */
    S.GC = new T.Group(); S.scene.add(S.GC);
    const rock = S.rockM = stone(T, S, { a: '#3c4254', b: '#5a6278', sc: 0.22, flat: 1 });
    S.monA = new T.Mesh(menhir(T, 2.1, 1.62, 6.6, 3), rock); S.monA.position.set(MON[0], -0.3, MON[2]); S.monA.rotation.y = 0.5;
    S.monB = new T.Mesh(menhir(T, 1.6, 1.0, 5.4, 7, 4), rock); S.monB.position.set(MON[0] + 0.1, 6.25, MON[2]); S.monB.rotation.set(0.02, 0.9, -0.05);
    for (const m of [S.monA, S.monB]) { m.frustumCulled = false; S.GC.add(m); }
    S.pil = PIL.map(p => { const g = new T.Group(), n = 6, drum = (y0, hh, r0, r1, sd) => { const c = new T.CylinderGeometry(r1, r0, hh, 9, 1), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + (rnd(i + sd * 31, 5) - 0.5) * 0.09; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } const m = new T.Mesh(c, rock); m.position.y = y0 + hh / 2; m.rotation.y = rnd(sd, 9) * 6; m.y0 = m.position.y; g.add(m); return m; };
      const hd = p.h / n; g.dr = [drum(-0.6, 1.0, p.r * 1.45, p.r * 1.3, p.s)];
      for (let i = 0; i < n; i++) g.dr.push(drum(0.4 + i * hd * 0.93, hd * 0.93 - 0.06, p.r * (1 - 0.12 * i / n), p.r * (1 - 0.12 * (i + 1) / n), p.s + i));
      if (!p.br) g.dr.push(drum(0.4 + n * hd * 0.93, 0.7, p.r * 1.25, p.r * 1.42, p.s + 20));
      g.position.set(p.x, 0, p.z); g.rz = (rnd(p.s, 3) - 0.5) * 0.07; g.rotation.z = g.rz; g.P = p; g.traverse(m => { m.frustumCulled = false; }); S.GC.add(g); return g; });
    const gm = S.grvM = stone(T, S, { a: '#353b4c', b: '#535b70', sc: 0.5, inst: 1 });
    S.grv = [0, 1, 2].map(ty => { const L = GRV.filter(g => g.ty === ty), m = new T.InstancedMesh(ty === 0 ? slabGeo(T) : ty === 1 ? new T.CylinderGeometry(0.2, 0.48, 1, 4, 1).translate(0, 0.5, 0) : crossGeo(T), gm, L.length); m.L = L; m.frustumCulled = false; S.GC.add(m); return m; }); S.dm = new T.Object3D();
    /* lykta: en jernkrok med kjetting og lykt. Lykta (S.lan) henger fra kroken langs tyngden der den er (rotation.z: 0 = ned, π = opp). */
    { const iron = stone(T, S, { a: '#0a0b10', b: '#14161e', sc: 2, flat: 1 }), bar = (r, h) => new T.Mesh(new T.CylinderGeometry(r, r, h, 6), iron), add = (m, p, par) => { m.position.set(p[0], p[1], p[2]); m.frustumCulled = false; (par || S.GC).add(m); return m; };
      add(new T.Mesh(new T.CylinderGeometry(0.034, 0.05, 2.42, 6), iron), [LP[0], 1.21, LP[2]]); const arm = add(bar(0.026, LP[0] - PV[0] + 0.06), [(LP[0] + PV[0]) / 2, 2.36, LP[2]]); arm.rotation.z = PI / 2;
      add(bar(0.02, 0.08), [PV[0], 2.33, PV[2]]);
      const L = S.lan = new T.Group(); L.position.set(PV[0], PV[1], PV[2]); S.scene.add(L);
      add(bar(0.011, 0.34), [0, -0.17, 0], L); add(new T.Mesh(new T.ConeGeometry(0.14, 0.12, 4), iron), [0, -0.4, 0], L).rotation.y = PI / 4; add(new T.Mesh(new T.BoxGeometry(0.22, 0.03, 0.22), iron), [0, -0.79, 0], L);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(bar(0.012, 0.32), [x * 0.095, -0.62, z * 0.095], L);
      S.glU = { uC: K.uv(K.u3('#ffb45a')) }; add(new T.Mesh(new T.BoxGeometry(0.16, 0.26, 0.16), K.shader(VSD, EMF, S.glU)), [0, -LL, 0], L); L.traverse(m => { m.frustumCulled = false; }); }
    /* flakene rundt pølen, og øyene på den andre siden */
    S.slb = SLB.map(b => { const m = K.boulder(1, 40 + b.i, { d: 1, j: 0.28, sy: 0.34, mat: rock }); m.scale.setScalar(b.s); m.frustumCulled = false; m.B = b; m.visible = false; S.scene.add(m); return m; });
    S.GB = new T.Group(); S.GB.visible = false; S.scene.add(S.GB);
    { const im = S.islM = stone(T, S, { a: '#2a0f10', b: '#3c1712', u: '#120a1e', sc: 0.05, flat: 1, isl: 1 }), geos = [islGeo(T, 1.3), islGeo(T, 4.1), islGeo(T, 7.7)];
      S.isl = ISL.map((p, i) => { const m = new T.Mesh(geos[i % 3], im); m.position.set(p[0], p[1], p[2]); m.scale.set(p[3], p[3] * 0.95, p[3]); m.rotation.set(p[4], p[5], p[6]); m.frustumCulled = false; S.GB.add(m); return m; }); }
    /* tåka langs bakken (alltid), grusen som løfter seg ved lykta, det som suges inn mot pølen, jorda som stiger rundt ham, og støvet som står igjen etter krasjet */
    S.mist = K.pts(60, i => ({ p: [(rnd(i, 71) - 0.5) * 170, 0.5 + 1.5 * rnd(i, 72), 30 - 130 * rnd(i, 73)], v: [0.3 + 0.28 * rnd(i, 74), 0.01, 0.05 * (rnd(i, 75) - 0.5)], b: 30 * rnd(i, 76), l: 18 + 10 * rnd(i, 77), z: 3.5 + 3.5 * rnd(i, 78) }),
      { loop: 1, px: 420, c: ['#55627e', '#4a5672', '#3e4962'], fade: 0.45, a: 0.06, sz0: 0.35, sz1: 1, near: 9 }); S.scene.add(S.mist);
    S.peb = K.pts(190, i => { const a = rnd(i, 1) * TAU, r = 0.3 + 5.2 * Math.sqrt(rnd(i, 2)); return { p: [LP[0] - 0.6 + cos(a) * r, 0.02, LP[2] + 0.5 + sin(a) * r * 1.2], v: [(rnd(i, 3) - 0.5) * 0.06, 0.02, (rnd(i, 4) - 0.5) * 0.06], b: 3.6 * rnd(i, 5), l: 30, z: 0.5 + 1.2 * rnd(i, 6) }; },
      { t0: Q.LAN - 0.4, g: -0.16, px: 9, min: 1.4, c: ['#b6bfd6', '#9aa4bc', '#7d879e'], fade: 0.9, a: 0.85 }); S.scene.add(S.peb);
    S.suck = K.pts(72, i => { const a = rnd(i, 21) * TAU, r = 24 + 46 * rnd(i, 22), sp = 4 + 3.5 * rnd(i, 23); return { p: [HOME[0] + cos(a) * r, 0.6 + 1.8 * rnd(i, 24), HOME[2] + 3 + sin(a) * r], v: [-cos(a) * sp, 0.25, -sin(a) * sp], b: 8.2 * rnd(i, 25), l: r / sp, z: 5 + 5 * rnd(i, 26) }; },
      { t0: Q.S4 - 1, px: 420, c: ['#5a6682', '#465068', '#2a3040'], fade: 0.55, a: 0.085, sz0: 1.1, sz1: 0.45, near: 9 }); S.scene.add(S.suck);
    S.soil = K.pts(520, i => { const a = rnd(i, 31) * TAU, r = 2 + 21 * Math.pow(rnd(i, 32), 0.8); return { p: [HOME[0] + cos(a) * r, 0.05, HOME[2] + 2 + sin(a) * r], v: [-cos(a) * 0.25, 1.6 + 3.4 * rnd(i, 33), -sin(a) * 0.25], b: 26 * rnd(i, 34), l: 7 + 5 * rnd(i, 35), z: 0.6 + 1.1 * rnd(i, 36) }; },
      { t0: Q.S4 + 0.6, g: -0.5, px: 60, min: 1.6, c: ['#8f9ab4', '#7a859e', '#5c6680'], fade: 0.75, a: 0.8 }); S.scene.add(S.soil);
    S.dust = K.pts(46, i => { const a = rnd(i, 41) * TAU, r = 3 + 17 * rnd(i, 42); return { p: [HOME[0] + cos(a) * r, 1 + 7 * rnd(i, 43), HOME[2] + 2 + sin(a) * r], v: [cos(a) * 1.1, 0.5 + 0.9 * rnd(i, 44), sin(a) * 1.1], b: 0.5 * rnd(i, 45), l: 13 + 5 * rnd(i, 46), z: 7 + 8 * rnd(i, 47) }; },
      { t0: Q.CRASH - 1.1, drag: 1.5, px: 420, c: ['#6f7a9c', '#565f7e', '#3c425a'], fade: 0.35, a: 0.2, sz0: 0.5, sz1: 1.25, near: 12 }); S.scene.add(S.dust);
    if (ar) { S.scene.remove(S.soil); S.soil = K.pts(420, i => { const a = rnd(i, 31) * TAU, r = 2 + 60 * Math.pow(rnd(i, 32), 0.8); return { p: [HOME[0] + cos(a) * r, 0.05, HOME[2] + 12 + sin(a) * r], v: [0, 0.9 + 1.6 * rnd(i, 33), 0], b: 14 * rnd(i, 34), l: 9 + 5 * rnd(i, 35), z: 0.6 + 1.1 * rnd(i, 36) }; },
      { loop: 1, px: 60, min: 1.6, c: ['#b08a7a', '#8a6a66', '#5c4a50'], fade: 0.75, a: 0.7 }); S.scene.add(S.soil); }
    /* figuren */
    if (ar) return S;
    const gl = K.model(MODEL), g = S.gr = K.figure(gl, { id: 250 }); S.scene.add(g.root); S.figs.push(g); dark(K, T, S, g);
    return S; };
  /* FIGURENS STOFF (Målet, prinsipp 1 og 8: en mørk kropp, og det lyse er kanten, årene og glørne). Motorens figurmateriale tegner tre harde toner av teksturen; her
     byttes fargen før blinket: kroppen er nesten svart i tre toner (uBodA–uBodB) med en smal, kald kant (uRimC); tentaklene er svartest (Jazz 2.12: «sånn svarte»);
     gullet (masken, ribbene, piggene) er mørk bronse der bare årene (de mørke strøkene i teksturen) og kanten tennes (uIg: 0 = slukket, 1 = tent, over 1 = hvitglødende);
     det røde (stripene, klørne, gapet) er glør (uEmb), med en puls som vandrer ut i tentaklene. uBlk: helt svart med bare kanten (silhuetten foran månen).
     aAl = hvor langt ut på en tentakel punktet sitter (0 = kroppen). Tentaklene er modellens egne rør, 1,3 ganger tykkere ved roten og smalere mot kloa. */
  const WP = u => 1.16 - 0.3 * sm5(seg(u, 0.3, 1)), WLEN = [1.12, 1.04, 0.96];
  const dark = (K, T, S, g) => { for (const Tn of TS) { let py = 1, pz = 1; for (let i = 1; i <= 12; i++) { const u = (i - 1) / 11, w = WP(u), b = g.bones[Tn.n(i)]; if (!b) continue; b.scale.set(i === 1 ? WLEN[Tn.gi] : 1, w / py, w / pz); py = w; pz = w; } }
    S.FU = { uIg: K.uv(0), uEmb: K.uv(0), uBlk: K.uv(0), uBodA: K.uv(K.u3('#040509')), uBodB: K.uv(K.u3('#141722')) };
    const meshes = []; g.root.traverse(m => { if (m.isSkinnedMesh && !/Eye/.test(m.userData.mn || '')) meshes.push(m); });
    for (const m of meshes) { const geo = m.geometry, sk = m.skeleton, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = geo.attributes.position.count, al = new Float32Array(n);
      const num = sk.bones.map(b => { const r = /Feeler[ABC](\d+)/.exec(b.name); return r ? +r[1] : 0; });
      for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let j = 0; j < 4; j++) { const k = num[si.getComponent(i, j)], ww = sw.getComponent(i, j); if (k) { a += ww * (k - 0.5) / 12; w += ww; } } al[i] = w > 0.5 ? max(0.05, a / w) : 0; }
      geo.setAttribute('aAl', new T.BufferAttribute(al, 1));
      const om = m.material, fm = K.figMat(om.uniforms.map.value, { id: 250, seamOn: 0 }); fm.uniforms.uOm.value.copy(om.uniforms.uOm.value); fm.uniforms.uOo.value.copy(om.uniforms.uOo.value); Object.assign(fm.uniforms, S.FU);
      fm.vertexShader = fm.vertexShader.replace('void main(){', 'attribute float aAl; varying float vAl;\nvoid main(){ vAl = aAl;'); if (fm.vertexShader.indexOf('vAl = aAl') < 0) throw new Error('487: figur-VS');
      const mark = 'col = mix(col, uFlC, uFlK);'; if (fm.fragmentShader.indexOf(mark) < 0) throw new Error('487: figur-FS');
      fm.fragmentShader = 'varying float vAl; uniform float uIg, uEmb, uBlk; uniform vec3 uBodA, uBodB;\n' + fm.fragmentShader.replace(mark, `{ float rd = step(.16, base.r - max(base.g, base.b)) * step(.4, base.r), gd = step(.1, min(base.r, base.g) - base.b) * step(.42, base.g) * (1. - rd), tt = step(.02, vAl);
    /* kantene i teksturen: der det røde møter det mørke, og der gullet slutter. Det er de som lyser: tynne linjer, ikke flater. */
    float er = 0., eg = 0.; for (int i = 0; i < 4; i++) { vec2 o2 = (i == 0 ? vec2(1., 0.) : i == 1 ? vec2(-1., 0.) : i == 2 ? vec2(0., 1.) : vec2(0., -1.)) * uTx * 1.1; vec3 b2 = texture2D(map, vUv + o2).rgb;
      float r2 = step(.16, b2.r - max(b2.g, b2.b)) * step(.4, b2.r), g2 = step(.1, min(b2.r, b2.g) - b2.b) * step(.42, b2.g) * (1. - r2); er = max(er, abs(r2 - rd)); eg = max(eg, abs(g2 - gd)); }
    vec3 dk = mix(uBodA, uBodB, tn) * (.55 + .95 * lum); dk = mix(dk, dk * .5, tt); dk = mix(dk, uRimC * (.5 + .5 * lum), rim * uRimK);
    float ln = max(eg, rim * .8), ig = step(.5, uIg * ln), on = step(.5, uIg);
    vec3 bz = mix(vec3(.022, .015, .007), vec3(.085, .058, .018), tn); bz = mix(bz, mix(vec3(.1, .058, .014), vec3(.5, .32, .085), tn) * (.55 + .7 * lum), on); bz = mix(bz, uRimC * vec3(.9, .7, .34), rim * uRimK * (1. - on));
    bz += vec3(.62, .37, .08) * floor(clamp(uIg - 1., 0., 1.) * 3. + .5) / 3. * (.5 + .5 * tn);
    vec3 go = mix(bz, mix(vec3(.86, .52, .13), vec3(1., .82, .42), step(1.3, uIg * (ln + .3))), ig);
    float pu = .5 + .5 * sin(vAl * 30. - uTime * 2.2), eh = uEmb * (.55 + .65 * mix(1., pu, tt)), el = max(er, tt);
    vec3 em = mix(vec3(.07, .008, .012) * (1. + 1.4 * uEmb), mix(vec3(.5, .045, .04), vec3(1., .27, .1), step(.62, eh)), step(.22, eh) * el);
    vec3 c2 = mix(dk, go, gd); c2 = mix(c2, em, rd); col = mix(c2, uRimC * .7 * rim * uRimK, uBlk); }
  ` + mark); fm.needsUpdate = true; m.material = fm; g.mats['d' + meshes.indexOf(m)] = fm; } };
  /* Gravene og søylene på plass. lift(g) gir [høyde, velt (0–1)] for en grav; uten: de står. */
  const setGraves = (S, t, lift) => { const d = S.dm; for (const m of S.grv) { m.L.forEach((g, i) => { const q = lift ? lift(g) : null, up = q ? q[0] : 0, a = q ? q[1] : 0;
      const pu = q && q[2] ? q[2] : 0, pd = pu ? Math.hypot(g.x - HOME[0], g.z - HOME[2]) || 1 : 1; d.position.set(g.x + pu * (g.x - HOME[0]) / pd, -g.sk + up, g.z + pu * (g.z - HOME[2]) / pd); d.rotation.set(g.lx + a * (rnd(g.i, 33) - 0.5) * 2.2 + (q ? 0.05 * a * sin(t * 0.21 + g.i) : 0), g.ry + a * 0.7, g.lz + a * (rnd(g.i, 34) - 0.5) * 2.2); d.scale.set(g.w, g.h, g.ty === 1 ? g.w : g.d); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; } };
  const setPil = (S, k, t) => { S.pil.forEach((g, j) => { g.position.y = k * (2.2 + 0.4 * sin(t * 0.4 + j)); g.rotation.z = g.rz + k * (j % 2 ? 0.16 : -0.13); g.rotation.x = k * 0.08 * (j ? 1 : -1); g.dr.forEach((m, i) => { m.position.y = m.y0 + k * i * (0.45 + 0.3 * rnd(i, 51 + j)); m.position.x = k * (rnd(i, 61 + j) - 0.5) * 1.2; }); }); };

  /* ---------- Skyggene ----------
     cast(): omrisset hans sett fra et lys (ld = retningen mot lyset), lagt på bakken og steinene (uSM). stmap(): omrisset av alt som står, sett fra månen, tegnet én gang. */
  const cast = (S, fo, ld, sz) => { const L = S.lcam; L.left = -sz; L.right = sz; L.top = sz; L.bottom = -sz; L.updateProjectionMatrix(); L.position.set(fo[0] + ld[0] * 300, fo[1] + ld[1] * 300, fo[2] + ld[2] * 300); L.up.set(0, 1, 0); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true);
    const v = S.gr.root.visible; S.gr.root.visible = true; K.snap(S.sh, S.scene, L, 1); S.gr.root.visible = v; S.LU.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };
  const stmap = S => { if (S.stOk) return; S.stOk = 1; const L = S.tcam, fo = [0, 0, -8], vis = S.scene.children.map(m => m.visible); L.position.set(fo[0] + MD[0] * 300, fo[1] + MD[1] * 300, fo[2] + MD[2] * 300); L.up.set(0, 1, 0); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true);
    setGraves(S, 0); setPil(S, 0, 0); S.GC.updateMatrixWorld(true); for (const m of S.scene.children) m.visible = m === S.GC; K.draw(S.st, S.scene, L, [0]); S.scene.children.forEach((m, i) => { m.visible = vis[i]; });
    S.GU.uTM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };

  /* ---------- Skuespillet ---------- */
  const HOME3 = [HOME[0], 0, HOME[2]], CR = [HOME[0], HOME[2] + 3];   /* midten av det som rives løs */
  /* Lyset som kaster skyggen hans står høyere enn månen mens den sørger (skyggen holder seg ved grava), synker når den strekker seg mot lykta, og hales rett opp
     i tre tak på bassen, så skyggen blir en pøl under ham. */
  const elAt = t => { let e = mix(31, 25, sm5(seg(t, Q.UP[0], Q.UP[3] + 0.3))); e = mix(e, 21.3, sm5(seg(t, Q.S2 + 0.1, Q.LAN + 0.5)));
    const st = [31, 50, 86]; for (let i = 0; i < 3; i++) e = mix(e, st[i], 1 - Math.pow(1 - seg(t, Q.BASS[i] - 0.02, Q.BASS[i] + 0.34), 3)); return e * RAD; };
  /* Tyngden ved lykta: 0 = ned, π = opp. Den snur når skyggen når lykta (Q.LAN), langsomt og med et sving forbi (en fjær). */
  const lanG = X.follow(t => t < Q.LAN ? 0 : PI, { f: 0.17, z: 0.4, t0: Q.LAN - 0.5 });
  const meAt = S => { if (S.ar) return S.me; if (!S.meG) { const g = aimB(S); K.cam(CB[0], CB[1], CB[2], g[0], g[1], g[2], CBF); const m = K.ray(190, 372, 0.5); S.meG = [m.x, 0.5, m.z]; } return S.meG; };
  const lanAt = t => { const th = lanG(t) + 0.045 * sin(TAU * t / 3.7) * (1 - sm5(seg(t, Q.LAN, Q.LAN + 3))) + 0.02 * sin(TAU * t / 1.9 + 1); return { th, p: [PV[0] + LL * sin(th), PV[1] - LL * cos(th), PV[2]] }; };
  /* Shadow Force: floa av skygge brer seg ut fra ham og når oss (86 m) etter rundt 0,7 s. */
  /* brølets trykkbølge: radien fra ham, og hvor langt en ting d meter unna er dyttet (0–1) når bølgen har gått over den */
  const roarR = t => { const a = t - Q.ROAR; return a <= 0 ? 0 : 6 + 95 * a; }, roarP = (t, d) => { const a = t - Q.ROAR - max(0, d - 6) / 95; return a <= 0 ? 0 : (1 - Math.exp(-5 * a)) * (0.55 + 0.45 * Math.exp(-0.6 * a)); };
  const tideR = t => { const a = t - Q.HIT; return a <= 0 ? 0 : 92 * Math.pow(a / 0.72, 1.25); };
  /* Hvor mye av stedet som er hans (0 = vår side, 1 = den andre siden): skifter i mørket idet floa går over linsa. */
  const revK = t => sm5(seg(t, Q.HIT + 0.55, Q.HIT + 1.05));
  const act = (S, t) => { const T = S.T, D = dbg(), g = S.gr, U = K.U(), L = S.LU, G = S.GU, A = S.SU; K.far(2600);
    const AO = S.ar ? S.AO || { p2: 0, fa: -1, fk: 0 } : null, p2 = AO ? AO.p2 : 0, pu = 0.5 + 0.5 * sin(TAU * t / SV.per);
    const rv = S.ar ? 1 : revK(t), aft = t >= Q.CRASH || S.ar, blk = !S.ar && t >= Q.BLK && t < Q.CRASH, mdv = rv > 0.5 ? MDB : MD, hdv = rv > 0.5 ? HDB : MD;
    A.uMoonD.value.set(mdv[0], mdv[1], mdv[2]); A.uHaloD.value.set(hdv[0], hdv[1], hdv[2]);
    /* månen: bak en sky i forspillet, fram på låtas to første slag; han tar den når han reiser seg; etter krasjet lyser bare kransen rundt ham */
    const veil = 1 - sm5(seg(t, Q.L0 - 0.1, Q.L1 + 0.3)), ecl = aft ? 1 : sm5(seg(t, Q.BLK - 1.5, Q.BLK - 0.15)), glowK = aft ? sm5(seg(t, Q.CRASH + 0.15, Q.CRASH + 1.6)) : 0;
    A.uVeil.value = S.ar ? 0 : veil; A.uLit.value = aft ? 0 : 1; A.uEcl.value = aft ? 1 : 0; A.uCor.value = S.ar ? 0.8 + 0.1 * pu + 0.5 * p2 + 0.4 * AO.fk : aft ? glowK * (0.5 + 0.3 * rv) * (1 + 0.5 * Math.exp(-1.2 * max(0, t - Q.ROAR)) * (t >= Q.ROAR ? 1 : 0)) : 0; A.uRay.value = rv; A.uHalo.value = S.ar ? 0.8 + 0.08 * pu + 0.4 * p2 : aft ? glowK * mix(1.0, 0.85, rv) * (1 + (t >= Q.ROAR ? 0.4 * Math.exp(-1.4 * (t - Q.ROAR)) : 0)) : 0.5 * sm5(seg(t, Q.S4 + 1, Q.BLK - 2)) * (1 - ecl); A.uStar.value = 0.8 * (1 - 0.6 * rv); A.uRid.value = 1 - rv;
    lc(A.uCorC, '#cdd6ee', '#ffc27a', rv); lc(A.uCorC2, '#55648e', p2 > 0.5 ? '#d02a14' : '#a83a1c', rv); lc(A.uHaloC, '#4e5c88', p2 > 0.5 ? '#8a2816' : '#7a3018', rv);
    lc(A.uTop, '#04060e', '#100716', rv); lc(A.uMid, '#0c1424', '#341426', rv); lc(A.uHor, '#1e2c48', '#581d12', rv); lc(A.uMistC, '#22304c', '#4a1a10', rv); if (aft && !S.ar) for (const k of ['uTop', 'uMid', 'uHor', 'uMistC']) A[k].value.multiplyScalar(mix(0.6, 1, rv)); lc(A.uGlowC, '#8ea2d6', '#d06a3a', rv);
    L.uMoonL.value = aft ? 0.2 * glowK * (1 - rv) : (1 - 0.985 * ecl); L.uFrontZ.value = mix(mix(170, 62, sm5(seg(t, Q.L0, Q.L0 + 1.0))), -150, sm5(seg(t, Q.L0 + 0.9, Q.L1 + 0.85)));
    lc(L.uAm, '#080a11', '#160a14', rv); L.uAm.value.multiplyScalar(aft ? 0.35 + 0.65 * glowK : 1 - 0.9 * ecl);
    U.uFog.value.set(150, 900, 0.85); U.uDisB.value = 0.9; U.uFogC.value.setRGB(mix(0.07, 0.24, rv), mix(0.095, 0.085, rv), mix(0.15, 0.07, rv)); if (aft) U.uFogC.value.multiplyScalar(0.3 + 0.7 * glowK); else U.uFogC.value.multiplyScalar(1 - 0.9 * ecl);
    G.uStK.value = aft ? 0 : 1; G.uVein.value = (0.75 + 0.25 * pu) * (1 + 1.4 * p2) + (AO ? 1.2 * AO.fk + (AO.fa >= 0 ? 1.6 * Math.exp(-AO.fa * 1.5) : 0) : 0);
    if (AO) { const fa = AO.fa; G.uRing.value.set(HOME[0], HOME[2], fa >= 0.3 ? 70 * (fa - 0.3) : 0, fa >= 0.3 && fa < 3 ? min(1, (3 - fa) * 2) : 0); }
    /* lykta */
    const la = lanAt(t), lk = S.ar ? 1 : (1 - 0.55 * sm5(seg(t, Q.LAN - 0.6, Q.LAN + 1.2))) * (1 - sm5(seg(t, Q.BLK - 0.9, Q.BLK - 0.2))) + 0.75 * rv, fl = 1 + 0.1 * sin(t * 7.3) * sin(t * 3.1);
    if (rv > 0.5) { const m = meAt(S), y = 2.25 + 0.12 * sin(t * 0.5); const lr = S.ar ? 0 : t - Q.ROAR - (Math.hypot(m[0] - 2.5 - HOME[0], m[2] - 1.6 - HOME[2]) - 6) / 95; la.th = PI + 0.05 * sin(t * 0.37) + (lr > 0 ? 0.6 * Math.exp(-1.3 * lr) * sin(5.2 * lr) : 0); la.p = [m[0] - 2.5, y + LL, m[2] - 1.6]; S.lan.position.set(m[0] - 2.5, y, m[2] - 1.6); } else S.lan.position.set(PV[0], PV[1], PV[2]);
    S.lan.rotation.z = la.th; S.lanP = la.p; S.lanK = lk; S.lanRev = rv; L.uLp.value.set(la.p[0], la.p[1], la.p[2]); { const w = [1.25 * (1 - rv) + 1.1 * rv, 0.62 * (1 - rv) + 0.2 * rv, 0.2 * (1 - rv) + 0.12 * rv]; L.uLpC.value.set(w[0] * lk * fl, w[1] * lk * fl, w[2] * lk * fl); S.glU.uC.value.setRGB(min(1, w[0]) * (0.25 + 0.75 * lk), min(1, w[1] * 1.2) * (0.25 + 0.75 * lk), w[2] * (0.25 + 0.75 * lk)); }
    S.peb.visible = t > Q.LAN - 0.5 && t < Q.BLK;
    /* stedet: gravene nær pølen henger i lufta etter krasjet (de ble revet løs i mørket); resten slipper taket når floa av skygge går over dem */
    const tr = tideR(t);
    if (S.ar) { const up = AO.fa >= 0 ? max(0, sin(min(AO.fa, 1.8) / 1.8 * PI)) : 0; setGraves(S, t, g0 => { const dc = Math.hypot(g0.x - CR[0], g0.z - CR[1]); return [(0.5 + 2.6 * rnd(g0.i, 32) + (dc < 27 ? 2 + 9 * rnd(g0.i, 31) * (1 - dc / 30) : 0)) * (1 + 1.5 * p2) + 0.14 * sin(t * 0.5 + g0.i) + 1.4 * up * rnd(g0.i, 35), 0.4 + 0.3 * p2]; }); setPil(S, 0.6 + 0.5 * p2, t); }
    else { setGraves(S, t, t < Q.S4 ? null : t < Q.CRASH ? g0 => [0, 0.2 * riseK(t) * max(0, 1 - Math.hypot(g0.x - CR[0], g0.z - CR[1]) / 34)] : g0 => { const dc = Math.hypot(g0.x - CR[0], g0.z - CR[1]), a = t - Q.CRASH + 1, near = dc < 27 ? (2 + 11 * rnd(g0.i, 31) * (1 - dc / 30)) * (1 - Math.exp(-1.3 * a)) + 0.22 * (a - 1) : 0;
        const d0 = Math.hypot(g0.x - HOME[0], g0.z - HOME[2]), a2 = d0 < tr ? (t - Q.HIT) - 0.72 * Math.pow(d0 / 92, 0.8) : 0, far = a2 > 0 ? (0.5 + 2.6 * rnd(g0.i, 32)) * (1 - Math.exp(-0.8 * a2)) + 0.16 * a2 : 0;
        const rp = roarP(t, d0); return [near + far + (near + far > 0 ? 0.12 * sin(t * 0.5 + g0.i) : 0) + 0.5 * rp, min(1, 0.5 * (near > 0 ? 1 - Math.exp(-0.5 * a) : 0) + 0.25 * (1 - Math.exp(-0.6 * max(a2, 0))) + 0.22 * rp), (2.2 + 2.4 * rnd(g0.i, 36)) * rp]; });
      setPil(S, t < Q.HIT ? 0 : 0.6 * (1 - Math.exp(-0.5 * max(0, t - Q.HIT - 0.3))), t); }
    { const a = t - Q.CRASH + 1, k = aft ? 1 - Math.exp(-1.2 * a) : 0; for (const m of S.slb) { const b = m.B; m.visible = aft || S.ar; if (!m.visible) continue; const h = S.ar ? 0.5 + 0.1 * b.h + 1.6 * p2 * rnd(b.i, 66) : b.h * k + 0.2 * (a - 1); const rq = S.ar ? 0 : 4.5 * roarP(t, b.r); m.position.set(CR[0] + cos(b.a) * (b.r + rq + 0.5 * a * (S.ar ? 0 : 1)), h + 0.3 * sin(t * 0.4 + b.i) + 0.25 * rq, CR[1] + sin(b.a) * (b.r + rq)); m.rotation.set(0.3 * b.i + 0.05 * t * (b.i % 3 - 1), b.i, 0.2 * sin(b.i * 3) + 0.04 * t); }
      const mk = aft || S.ar ? (S.ar ? 1 : k) : 0; S.monB.position.set(MON[0] + 0.1 - (S.ar ? 9 : 1.4) * mk, 6.25 + (S.ar ? 1.5 : 4.6) * mk + (mk ? 0.25 * sin(t * 0.45) + 0.12 * (a - 1) * (S.ar ? 0 : 1) : 0), MON[2]); S.monB.rotation.set(0.02 + 0.1 * mk, 0.9 + 0.3 * mk, -0.05 + 0.3 * mk); S.monA.rotation.z = -0.06 * mk; }
    G.uPool.value.set(HOME[0], HOME[2] + 1.5, S.ar ? 9 : mix(5.5, 11, sm5(seg(t, Q.S4, Q.BLK))) + Q.ROLL.reduce((v, b, i) => v + (1 + 0.35 * i) * hit(t, b, 0.19), 0), S.ar ? 1 : sm5(seg(t, Q.BASS[1], Q.BASS[2] + 0.5)) * (1 - rv));
    G.uTide.value.set(HOME[0], HOME[2], S.ar ? 4000 : tr, S.ar || t > Q.HIT ? 1 : 0);
    if (!S.ar) { const ra = t - Q.ROAR; G.uRing.value.set(HOME[0], HOME[2], roarR(t), ra > 0 && ra < 2.2 ? min(1, (2.2 - ra) * 1.5) : 0); }
    S.GB.visible = rv > 0.01; if (S.GB.visible) S.isl.forEach((m, i) => { const p = ISL[i]; m.position.y = p[1] - 130 * (1 - rv) + 1.5 * sin(t * 0.17 + i * 1.3); m.rotation.y = p[5] + t * 0.004 * (i % 2 ? 1 : -1); });
    S.suck.visible = !S.ar && t > Q.S4 - 1 && t < Q.CRASH; S.soil.visible = S.ar || t > Q.S4 + 0.6; S.dust.visible = !S.ar && aft && t < Q.HIT + 0.75;   /* støvet etter krasjet hører til vår side: det er borte når floa har gått over */
    if (S.ar || !g) return;
    /* figuren */
    U.uKey.value.set(MD[0], MD[1], MD[2]); U.uRim.value.set(MD[0], MD[1] + 0.25, MD[2]).normalize(); U.uGlow.value = 0; U.uShC.value.setRGB(0.3, 0.3, 0.36); U.uKeyC.value.setRGB(1, 1, 1);
    const F = S.FU, o = {}; let vis = false, shK = 0;
    if (t < Q.S4) {   /* skyggen uten kropp: han henger usynlig over pølen og sørger; bare skyggen hans er i verden */
      const up = sm5(seg(t, Q.UP[0], Q.UP[3] + 0.35)); putHold(o, 1); putBow(o, 1 - 0.8 * up + 0.5 * sm5(seg(t, Q.BASS[0], Q.BASS[2])));
      add3(o, 'Head', [0, LOOK, 0.3 * up * (1 - sm5(seg(t, Q.S3 - 1, Q.S3)))]); bodyIdle(o, t, 0.6); tents(o, t, 1);
      place(g, T, o, [HOME[0], WY + bob(t, 0.5), HOME[2]], FYAW, HP.root); g.eye(0, 0.5, 0);
      shK = sm5(seg(t, Q.L0 + 0.2, Q.L1 + 0.6)) * (1 - sm5(seg(t, Q.BASS[2] + 0.1, Q.BASS[2] + 0.6)));
      F.uBlk.value = 1; F.uIg.value = 0; F.uEmb.value = 0;
    } else if (t < Q.CRASH) {   /* kroppen reiser seg av pølen: en svart knopp som åpner seg foran månen */
      const r = onPath(o, RISE, riseS(t)), p = toW(HOME3, FYAW, r.p); add3(o, 'Head', [0, LOOK * riseK(t), 0]); tents(o, t, 0.5 + 0.5 * riseK(t));
      place(g, T, o, p, FYAW, r.pitch); g.eye(0, 0.5, 0); vis = !blk;
      g.set('uKf', [0, 0, 0]); F.uBlk.value = 1; F.uIg.value = 0; F.uEmb.value = 0; U.uRimC.value.setRGB(0.5 * (1 - ecl), 0.58 * (1 - ecl), 0.78 * (1 - ecl)); U.uRimK.value = 0.9;
    } else {   /* han svever, fri: gullet tennes på krasjet · han ser opp, og så på oss · oppspillet og slaget · brølet */
      const a = t - Q.CRASH, see = sm5(seg(t, Q.S6 - 0.1, Q.EYE - 0.06)), wind = sm5(seg(t, Q.ACC, Q.ACC + 0.9)) * (1 - sm5(seg(t, Q.HIT - 0.2, Q.HIT - 0.06))), hitA = t - Q.HIT, lunge = sm5(seg(t, Q.HIT - 0.16, Q.HIT - 0.01)) * (1 - 0.12 * (hitA > 0 ? Math.exp(-4 * hitA) * sin(TAU * 2.2 * hitA) : 0)) * (1 - sm5(seg(t, Q.HIT + 1.2, Q.ROAR - 0.5)));
      const gat = sm5(seg(t, Q.ROAR - 1.45, Q.ROAR - 0.5)) * (1 - sm5(seg(t, Q.ROAR - 0.06, Q.ROAR + 0.1))), rk = t >= Q.ROAR ? spr(t - Q.ROAR + 0.02, 1.7, 0.62) * (1 - 0.55 * sm5(seg(t, Q.NAME - 0.3, Q.NAME + 1))) : 0;
      putHold(o, 1); bodyIdle(o, t, 0.8 * (1 - wind) * (1 - 0.7 * gat)); tents(o, t, mix(1, 1.5, sm5(seg(t, Q.CRASH + 0.5, Q.ACC - 0.5)) * (1 - sm5(seg(t, Q.ACC - 0.2, Q.ACC + 0.3))) + sm5(seg(t, Q.NAME, Q.NAME + 2))));
      /* hodet: opp mot himmelen han ble revet fra, så ned mot oss; oppspillet løfter brystet; slaget kaster ham fram; brølet løfter hodet igjen */
      const upk = sm5(seg(a, 0.2, 1.3)) * (1 - see); add3(o, 'Head', [0, LOOK + 0.5 * upk - 0.16 * see + 0.16 * wind - 0.3 * lunge - 0.14 * gat + 0.4 * rk, 0]); add3(o, 'Neck', [0, 0.22 * upk - 0.06 * see + 0.12 * wind - 0.16 * lunge - 0.1 * gat + 0.24 * rk, 0]);
      add3(o, 'Spine5', [0, 0.06 * upk + 0.08 * wind - 0.1 * lunge - 0.06 * gat + 0.1 * rk, 0]); add3(o, 'Spine4', [0, 0.06 * wind - 0.08 * lunge - 0.05 * gat + 0.06 * rk, 0]); add3(o, 'Spine3', [0, 0.04 * wind - 0.05 * lunge, 0]);
      const jw = t >= Q.ROAR - 0.06 ? sm5(seg(t, Q.ROAR - 0.06, Q.ROAR + 0.06)) * (1 - sm5(seg(t, Q.NAME - 0.5, Q.NAME + 0.2))) : 0; add3(o, 'Jaw', [0, -1.05 * jw - 0.1 * lunge, 0]);
      const fw = -1.6 * wind + 3.4 * lunge - 1.2 * gat + 2.2 * rk, upw = 1.2 * wind - 2.2 * lunge - 0.5 * gat + 0.8 * rk, p = toW([HOME[0], WY + 0.9 * sm5(seg(a, 0, 3)) + bob(t, 1) + upw, HOME[2]], mix(FYAW, FYB, rv), [fw, 0]);
      place(g, T, o, p, mix(FYAW, FYB, rv), HP.root - 0.05 * wind + 0.12 * lunge + 0.04 * gat - 0.07 * rk); if (rv > 0.5) U.uRim.value.set(HDB[0], HDB[1] + 0.25, HDB[2]).normalize();
      const open = t >= Q.EYE - 0.03; g.eye(0, open ? 0 : 0.5, open ? 1 : 0); S.eyeK = open ? 1 : 0; vis = true;
      g.set('uKf', [sin(FYAW) * 0.82, -0.3, cos(FYAW) * 0.82]);   /* nøkkellyset på ham er hans eget: glørne, forfra og nedenfra */
      F.uBlk.value = 0; F.uIg.value = 1 + 0.9 * Math.exp(-2.6 * a) + 0.5 * wind + 0.8 * hit(t, Q.HIT, 0.5) + 0.5 * rk; F.uEmb.value = 0.5 * sm5(seg(a, 0, 0.2)) + 1.3 * Math.exp(-3.2 * a) + 0.25 * sin(TAU * t / SV.per) * 0.3 + 0.6 * wind + 0.7 * hit(t, Q.HIT, 0.7) + 0.5 * rk;
      /* kanten: kransens lys bak ham (kaldt før, rust etter at skyggen tok stedet) */
      const rc = [mix(0.42, 0.95, rv), mix(0.5, 0.5, rv), mix(0.7, 0.22, rv)], rk0 = glowK * (0.55 + 0.45 * rv); U.uRimC.value.setRGB(rc[0] * rk0, rc[1] * rk0, rc[2] * rk0); U.uRimK.value = 0.9;
      lc(F.uBodA, '#040509', '#07040a', rv); lc(F.uBodB, '#141722', '#1c1018', rv);
      /* hans eget lys på det som henger rundt ham */
      const hp = g.at('Spine4'), hk = (0.5 + 0.5 * Math.exp(-2 * a) + 0.4 * wind + 0.6 * hit(t, Q.HIT, 0.6) + 0.3 * rk) * sm5(seg(a, 0, 0.12)); L.uHp.value.set(hp.x, hp.y, hp.z + 2); L.uHpC.value.set(1.5 * hk, 0.78 * hk, 0.24 * hk);
    }
    if (t < Q.CRASH) L.uHpC.value.set(0, 0, 0);
    g.root.visible = vis; S.shK = shK; S.rw = t >= Q.ROAR ? 1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME) : 0;
    if (D && D.act) D.act(S, t, { o, place, tents, SHP, TS, putHold, add3, HOME, WY, FYAW, HP }); };

  /* ---------- Kameraene ---------- */
  const setCam = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.sky.updateMatrixWorld(true); stmap(S);
    const k = S.shK || 0; S.LU.uShK.value = k; S.LU.uGate.value = HOME[2] - 6;
    if (k > 0 && S.gr) { const el = elAt(t); cast(S, [HOME[0], 13, HOME[2] + 5], [0, sin(el), -cos(el)], 36); } };
  const dcam = (c, t, sd, rig, amp) => { const D = dbg(); if (D && D.cam) return D.cam; return X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd || 1, amp: amp == null ? 1 : amp }); };
  const post = (S, t) => { const D = dbg(); if (D && D.post) D.post(S, t); };
  const LOCK = CAM0.concat(AIM0, [LFOV]);
  /* kampens vinkel: han oppe til høyre, vendt mot din Pokémon nede til venstre */
  const CB = [-22, 3.6, 40], CBT0 = [-8, 9, -46], CBF = 37, KQ = 0.11, AFOE = [377, 198];
  /* siktet: plassen hans (bakken under ham) skal treffe kampens plass i bildet, som i arenaen (X.arena gjør den samme regningen) */
  const aimB = S => { if (S.cbt) return S.cbt; const tg = CBT0.slice(); for (let i = 0; i < 14; i++) { K.cam(CB[0], CB[1], CB[2], tg[0], tg[1], tg[2], CBF); const p = K.proj(HOME[0], 0, HOME[2]); tg[0] -= (AFOE[0] - p.x) * KQ; tg[1] += (AFOE[1] - p.y) * KQ; } return (S.cbt = tg); };
  const shots = [
    /* 1 Forspillet og månen. Lavt ved lykta; så løfter kranen seg, og mørket mellom steinene blir en form: skyggen uten kropp. På opptakten løfter den hodet. */
    [0, (S, u, a, t) => { const k = sm5(seg(t, Q.L1 - 0.6, Q.UP[0] - 1.1)), d = seg(t, 0, Q.S2);
      setCam(S, dcam([mix(-0.7, -4.6, k), mix(1.05, 12.5, k), mix(29.8, 31.5, k) - 0.4 * d, mix(0.9, 1.4, k), mix(1.5, 0, k), mix(8, -13, k), mix(38, 46, k)], t, 3, 'kran', 0.6), t); S.post.fade = 1 - sm5(seg(t, 0.3, 2.4)); post(S, t); }],
    /* 2 Lykta, tett og lavt: skyggen når den, og tyngden snur. Så følger vi skyggen opp til den som kaster den: bare steinen og månen. */
    [Q.S2, (S, u, a, t) => { const k = sm5(seg(t, Q.TILT, Q.S3 - 0.25));
      setCam(S, dcam([mix(3.9, 3.3, k), mix(2.75, 1.5, k), mix(27.6, 27.2, k), mix(0.6, MON[0] + 2.6, k), mix(1.2, 9.5, k), mix(21.6, MON[2], k), mix(40, 33, k)], t, 5, 'stativ', 2), t); post(S, t); }],
    /* 3 Høyt over gravene: på bassen hales skyggen inn i tre tak, til en pøl bak den eldste steinen. På virvelen banker det i pølen. */
    [Q.S3, (S, u, a, t) => { const k = seg(t, Q.S3, Q.S4); setCam(S, dcam([-7.5 + 1.2 * k, 15, 37 - 1.5 * k, 0.5, 0, -17, 42], t, 7, 'kran', 0.6), t);
      S.post.sh = X.hks(S, t, Q.BASS, 0.3, 0.7, 's', HOME3) + X.hks(S, t, Q.ROLL, 0.14, 0.35, 's', HOME3); post(S, t); }],
    /* 4 Det låste bildet (lavt, der vi står): han reiser seg av pølen foran månen og tar den · svart · krasjet: gullet tennes, og vi er midt i følgene. */
    [Q.S4, (S, u, a, t) => { setCam(S, dcam(LOCK.slice(), t, 9, 'stativ'), t); S.post.fade = max(sm5(seg(t, Q.BLK - 0.3, Q.BLK)) * (t < Q.CRASH ? 1 : 0), 0); S.post.sh = X.hk(S, t, Q.CRASH, 0.7, 1.4, 'e', HOME3); post(S, t); }],
    /* 6 Ansiktet, sent: fra der vi står, med lang linse. Han ser opp; så ser han oss, og øynene åpnes (28,0). */
    [Q.S6, (S, u, a, t) => { const h = S.hc6 || (S.hc6 = S.gr.at('Head').clone()), k = seg(t, Q.S6, Q.ACC); setCam(S, dcam([CAM0[0], CAM0[1], CAM0[2], h.x - 0.4, h.y - 2.6 + 0.5 * k, h.z, 12.5 - 0.6 * k], t, 13, 'stativ', 3), t); post(S, t); }],
    /* 7 Det låste bildet igjen: oppspillet holdes, og på 30,77 slår han skyggen ut over verden. Den går over oss. */
    [Q.ACC, (S, u, a, t) => { setCam(S, dcam(LOCK.slice(), t, 9, 'stativ'), t); const b = t - Q.HIT; S.post.fade = b > 0 ? sm5(seg(b, 0.56, 0.7)) : 0; S.post.sh = X.hk(S, t, Q.HIT, 0.6, 1.8, 'e', HOME3); post(S, t); }],
    /* 8 Kampens vinkel, ut av mørket: stedet er hans. Det rolige holdet, og brølet på siste slag. */
    [Q.HIT + 0.78, (S, u, a, t) => { const g = aimB(S), r = sm5(seg(t, Q.HIT + 0.9, Q.ROAR - 0.5)), d = 0.94 + 0.06 * r; setCam(S, dcam([g[0] + (CB[0] - g[0]) * d, g[1] + (CB[1] - g[1]) * d, g[2] + (CB[2] - g[2]) * d, g[0], g[1], g[2], CBF], t, 19, 'stativ', 2 * (1 - r)), t);
      S.post.fade = 1 - sm5(seg(t, Q.HIT + 0.86, Q.HIT + 1.3)); S.post.sh = X.hk(S, t, Q.ROAR, 1.5, 1.7, 'b', HOME3) + X.hk(S, t, Q.BANG, 0.4, 0.9, 's'); X.mouth(S, S.gr, Q.ROAR, t, 1.4); S.post.spd *= 0.14; S.post.spc = '#ffb070'; post(S, t); }]
  ];
  G3D.def('c3:487', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -(PRE + SONG), mus: { seq: [['Interference', PRE, [PRE + SONG, PRE + SONG + 0.7], [[Q.BLK + 0.02, Q.CRASH - 0.01, 11, 0.1], [Q.HIT - 0.34, Q.HIT - 0.005, 9, 0.06]]]] },   /* hullene i miksen (gi1.py): i det svarte før krasjet, og rett før slaget */
    fig: 2, models: [MODEL], edge: null, env: { rim: '#aab8e0', glow: '#000000', fog: '#06080e', glowH: 1, ink: '#020207' }, make: (K, T) => build(K, T), act, shots });

  /* ---------- 2D oppå 3D-bildet: flammen i lykta, og øynene ---------- */
  const lantern = (S, t) => { const p = S.lanP, k = S.lanK || 0; if (!p || k <= 0.01) return; const q = K.proj(p[0], p[1], p[2]); if (!(q.z < 1) || q.x < -60 || q.x > 572) return; const cp = K.camPos(), d = max(1.5, Math.hypot(cp.x - p[0], cp.y - p[1], cp.z - p[2]));
    const ppm = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2)), fl = 1 + 0.12 * sin(t * 7.3) * sin(t * 3.1), rv = S.lanRev || 0, c1 = C.blend('#ff9a3a', '#ff3a22', rv), c2 = C.blend('#ffd9a0', '#ff9a70', rv);
    C.blob(q.x, q.y, max(5, 0.6 * ppm) * fl, c1, 0.16 * k, 1); C.blob(q.x, q.y, max(2.2, 0.17 * ppm) * fl, c1, 0.55 * k, 1); C.blob(q.x, q.y, max(1.2, 0.06 * ppm), c2, 0.9 * k, 1, 1.5); };
  /* Øynene: lyset sitter i øyet selv (F.eye), og en liten, tett glød følger hodebenet (målt: øynene ligger 40 fram, ±18 til siden og 3,6 opp i hodets eget rom). */
  const eyeGlow = (S, t) => { const k = S.eyeK || 0; if (k <= 0 || !S.gr || !S.gr.root.visible) return; const hb = S.gr.bones.Head, T = S.T, v = new T.Vector3(), c = new T.Vector3(), cp = K.camPos(), fl = 1 + 0.9 * hit(t, Q.EYE - 0.03, 0.3);
    c.set(20, 0, 3.6).applyMatrix4(hb.matrixWorld); for (const sg of [-1, 1]) { v.set(40, sg * 18, 3.6).applyMatrix4(hb.matrixWorld); const fx = v.x - c.x, fy = v.y - c.y, fz = v.z - c.z, dx = cp.x - v.x, dy = cp.y - v.y, dz = cp.z - v.z, d = Math.hypot(dx, dy, dz), face = c01(((fx * dx + fy * dy + fz * dz) / (Math.hypot(fx, fy, fz) * d) + 0.1) * 2.5);
      const p = K.proj(v.x, v.y, v.z); if (!(p.z < 1) || face <= 0) continue; const ppm = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2)), r = max(1.6, 0.3 * ppm) * fl; C.blob(p.x, p.y, r * 2.2, '#ff1a2a', 0.4 * k * face, 1); C.blob(p.x, p.y, r, '#ff6a50', 0.5 * k * face, 1); } };

  const tideFx = (S, t) => { const a = t - Q.HIT; if (a <= 0.02 || a > 1.5 || S.ar) return; const R = tideR(t), cp = K.camPos(), th0 = Math.atan2(cp.x - HOME[0], cp.z - HOME[2]), ppf = 192 / Math.tan((S.fov || 40) * RAD / 2);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 72; i++) { const th = th0 + (i / 71 - 0.5) * 2.7, wob = 1 + 0.05 * sin(i * 2.3 + t * 3) + 0.04 * sin(i * 0.7), x = HOME[0] + sin(th) * R * wob, z = HOME[2] + cos(th) * R * wob, p0 = K.proj(x, 0, z); if (!(p0.z < 1)) continue;
      const d = max(2.5, Math.hypot(cp.x - x, cp.z - z)), h = (5 + 3.5 * rnd(i, 7) + 2 * sin(i * 1.7 + t * 5)) * min(1, a * 5), r = max(3, h * ppf / d);
      if (!pass) { C.blob(p0.x, p0.y - r * 0.55, r * 1.25, '#020105', 0.92, 0, 0.95); C.blob(p0.x, p0.y - r * 1.2, r * 0.9, '#04020a', 0.6, 0, 1.1); }
      else if (d > 6) C.blob(p0.x, p0.y, max(2.5, r * 0.34), i % 3 ? '#ff8a3a' : '#ffc27a', 0.55, 1, 0.22); } };
  const roarDust = (S, t) => { const a = t - Q.ROAR; if (a <= 0.03 || a > 1.5 || S.ar) return; const R = roarR(t), cp = K.camPos(), th0 = Math.atan2(cp.x - HOME[0], cp.z - HOME[2]), ppf = 192 / Math.tan((S.fov || 40) * RAD / 2), k = 1 - sm5(seg(a, 0.95, 1.4));
    for (let i = 0; i < 64; i++) { const th = th0 + (i / 63 - 0.5) * 2.7, wob = 1 + 0.06 * sin(i * 2.3 + t * 4) + 0.05 * sin(i * 0.7), x = HOME[0] + sin(th) * R * wob, z = HOME[2] + cos(th) * R * wob, p0 = K.proj(x, 0, z); if (!(p0.z < 1)) continue;
      const d = max(3, Math.hypot(cp.x - x, cp.z - z)), h = (2.2 + 2.2 * rnd(i, 9) + 1.2 * sin(i * 1.7 + t * 6)) * min(1, a * 6), r = max(3, h * ppf / d);
      C.blob(p0.x, p0.y - r * 0.5, r * 1.3, '#3a1614', 0.42 * k, 0, 0.8); C.blob(p0.x, p0.y - r * 0.2, r * 0.8, '#8a3a22', 0.2 * k, 1, 0.5); } };
  /* ---------- Lydene: plassholdere av pakkens lyder (dypere og lengre), mykt under låta. Det som mangler, står i work/raids3d/giratina/fable.md. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.g4vind = () => { pks('Ominous Wind', 0.2, { rate: 0.5, len: 9, fade: 3 }); return [6]; };
  X.snd.g4loft = () => { pks('Night Shade', 0.2, { rate: 0.5, len: 2.6, fade: 1.4 }); return [12, 60, 12]; };
  X.snd.g4lykt = () => { pks('Gravity', 0.22, { rate: 0.6, len: 3.2, fade: 1.8 }); return [20, 80, 20]; };
  X.snd.g4tak = k => { pks('Shadow Sneak', 0.24 + 0.05 * (k || 0), { rate: 0.6, len: 0.9, fade: 0.5 }); if (hasT()) tone(52 - 4 * (k || 0), 0, 0.5, 0.12, 'sine', 32); return [40 + 15 * (k || 0)]; };
  X.snd.g4bank = k => { if (hasT()) tone(46, 0, 0.16, 0.1 + 0.02 * (k || 0), 'sine', 34); return [14]; };
  X.snd.g4stig = () => { pks('Dark Pulse', 0.3, { rate: 0.45, len: 8.6, fade: 2.5 }); if (hasT()) tone(38, 0, 8.4, 0.07, 'sine', 54); return [20, 200, 30, 200, 40]; };
  X.snd.g4riv = () => { pks('Rock Slide', 0.42, { rate: 0.55, len: 0.8, fade: 0.3 }); pks('Earthquake', 0.3, { rate: 0.7, len: 0.8, fade: 0.3 }); return [160, 30, 160]; };   /* den ene lyden i det svarte: etter hullet, som et sug inn i krasjet */
  X.snd.g4gull = () => { pks('Hex', 0.36, { rate: 0.8, len: 1.4, fade: 0.9 }); if (hasT()) { tone(74, 0, 1.2, 0.2, 'sine', 30); tone(1480, 0, 0.9, 0.025, 'sine', 740); } return [120, 40, 300]; };
  X.snd.g4oye = () => { pks('Spite', 0.3, { rate: 0.8, len: 1.0, fade: 0.6 }); return [50, 30, 90]; };
  X.snd.g4spenn = () => { pks('Gravity', 0.3, { rate: 0.8, len: 1.2, fade: 0.25 }); return [10, 30, 10, 30, 20, 30, 40]; };   /* slutter før hullet rett før slaget */
  X.snd.g4slag = () => { pks('Shadow Force', 0.6, { len: 1.8, fade: 0.8 }); if (hasT()) { noise(0, 0.7, 0.2, 600, 50); tone(62, 0, 1.2, 0.26, 'sine', 26); } return [200, 40, 320]; };
  /* Brølet (Jazz 8.12: «desto større pokemons og kraftigere de er, desto mer skal brølet føles»): under artens eget skrik ligger et stort, dypt brøl og et drønn i
     bakken (pakkens lyder, lagt ned i tonehøyde), en ren sub (30–41 Hz, for hodetelefoner) og en myk overtone i 100–140 Hz (så bassen høres i telefonhøyttaleren).
     Det er filmens sterkeste lyd. Tallene står i work/raids3d/giratina/fable.md. */
  X.snd.g4brol = () => { pks('Roar of Time part2', 0.9, { rate: 0.6, len: 3.0, fade: 1.7 }); pks('Fissure', 0.85, { rate: 0.72, len: 2.7, fade: 1.6 });
    /* et fall i tonehøyde under brølet, bygget som én dyp tone med overtoner (44 Hz og 2×, 3×, 4× og 5×, alle glir ned til 0,7): suben kjennes, overtonene høres i telefonen */
    if (hasT()) { tone(41, 0, 2.9, 0.26, 'sine', 30); tone(58, 0, 2.3, 0.18, 'sine', 43); tone(88, 0, 2.6, 0.28, 'sine', 64); tone(176, 0, 2.4, 0.3, 'triangle', 128); tone(264, 0, 2.0, 0.16, 'triangle', 190);
      noise(0, 2.2, 0.2, 620, 170);   /* luft og rasp i mellomtonen (det telefonen spiller) */
      if (typeof swell === 'function') { swell(36, 0.08, 2.4, 0.22, 'sine', 29, 0.5); swell(76, 0.05, 2.4, 0.2, 'sine', 60, 0.5); swell(132, 0, 2.3, 0.36, 'triangle', 96, 0.3); } }
    return [260, 40, 400, 60, 300]; };
  X.sfx.push('Roar of Time part2', 'Fissure');
  X.sfx.push('Ominous Wind', 'Night Shade', 'Gravity', 'Shadow Sneak', 'Dark Pulse', 'Rock Slide', 'Earthquake', 'Hex', 'Spite', 'Shadow Force');
  const CUES = [[0.4, 'g4vind'], [Q.UP[0], 'g4loft'], [Q.LAN, 'g4lykt']].concat(Q.BASS.map((b, i) => [b, 'g4tak', i]), Q.ROLL.map((b, i) => [b, 'g4bank', i]), [[Q.S4, 'g4stig'], [Q.BLK + 0.38, 'g4riv'], [Q.CRASH, 'g4gull'], [Q.EYE, 'g4oye'], [Q.ACC, 'g4spenn'], [Q.HIT, 'g4slag'], [Q.ROAR, 'g4brol'], [Q.ROAR, 'cry']]);
  const SKIN = { bg: '#07050b', top: '#e8b050', bot: '#5a1810', cap: '#e07a50', grad: ['#fff0c8', '#f0b848', '#c8402a'], lv: '#ffe2b8', ink: [10, 6, 12] };
  const REG = { spid: 10007, skin: SKIN, cues: CUES, roar: () => Q.ROAR, back: () => { const g = C.g; g.fillStyle = '#010207'; g.fillRect(0, 0, 512, 384); return null; },
    look(S, t, P, p) { const rv = revK(t); P.bloom = 0.16 + 0.04 * rv; P.bloomT = 0.78; P.grade = { con: 1.06, sat: mix(0.92, 1.12, rv) }; P.vig = 0.36; P.vigc = rv > 0.5 ? '#050108' : '#000104'; P.grain = 0.014; },
    /* navnet: speilvendt skrift som snus (planens plakat) */
    over: (x, t, o) => { const a = t - Q.NAME; if (a < 0) return; const sx = -cos(PI * sm5(seg(a, 0.42, 0.72))); x.translate(128, 0); x.scale(abs(sx) < 0.04 ? 0.04 : sx, 1); x.translate(-128, 0); X.plate(x, a, Object.assign({}, o, { name: 'Giratina', skin: SKIN })); },
    fx(S, t, P, p) { lantern(S, t); if (t >= Q.CRASH) eyeGlow(S, t); tideFx(S, t); roarDust(S, t); const D = dbg(); if (D && D.fx) D.fx(S, t, P, C); } };

  /* ---------- Den gamle utgaven bak en nøkkel: G3D.alt[487] = 'v2' (live: &gammel=v2) spiller runde 2 av «Speilvendt» i stedet, i takt med låta ('v2 gammel' = v1).
     Fila (c3/487v2.js) hentes bare da. Den gamle filmen finnes også alene som 'c3:v2_487' når fila er hentet (til verktøyene). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f487 = X.f487 || {}; X.r487 = (ver, d) => { X.f487[ver] = grab('c3:' + ver + '_487', d); };
  const altV = () => ord('v2') ? 'v2' : '', altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f487[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '487' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 487' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:487', REG), draw0 = F.draw, pre0 = F.pre, old = () => { const v = altV(); return v && X.f487[v] && G3D.isReady('c3:' + v + '_487') ? X.f487[v] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_487')) : pre0(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(max(0, t - PRE), P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues.map(c => [c[0] + PRE].concat(c.slice(1))) : CUES; }, configurable: true }); }

  /* ---------- Arenaen i kampen ('c3:487a'): den andre siden, der filmen sluttet, fra filmens siste kamera. Skyggen hans har tatt gravplassen: bakken er
     fiolett-svart med årer av rustrødt lys, gravene og flakene av jord svever, og den svarte månen henger lavt til venstre med kransen sin. Han står foran en svak, rusten
     glorie og ingenting annet (Jazz 8.12: ingenting bak spriten som konkurrerer), og han har ingen skygge. Din Pokémon står på en helle som svever, ved lykta som
     henger rett opp. Stedet puster i hans puls (8,2 s). Når stedet slår til, går en ring av skygge ut fra ham over bakken, årene flammer opp og alt løftes et øyeblikk.
     I raseriet slipper tyngden taket: alt som svever, stiger og velter, årene brenner sterkere, og kransen blir rød. Arten er Gen 5-bildet lyst av stedet. ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(487, { yh: 172, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 176); gr.addColorStop(0, '#04020a'); gr.addColorStop(0.6, '#0f0612'); gr.addColorStop(1, '#260c0c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 176); g.fillStyle = '#0b0612'; g.fillRect(0, 176, 512, 208);
      C.blob(377, 110, 150, '#5a2216', 0.5, 1); C.blob(150, 66, 34, '#ffc27a', 0.4, 1); C.blob(150, 66, 15, '#04020a', 1, 0); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.4, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Shadow Force']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(487, { home: [HOME[0], 0, HOME[2]], foe: AFOE, me: [190, 372], models: [], edge: null, env: { rim: '#ffb070', glow: '#000000', fog: '#06080e', glowH: 1, ink: '#020207' },
    cam: () => ({ fv: CBF, cp: CB.slice(), kq: KQ, tg: CBT0.slice() }),
    place(K, T) { return build(K, T, 1); },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: en helle som svever like over bakken, og lykta ved siden av */
      const d = K.boulder(1, 77, { d: 2, j: 0.12, sy: 0.16, mat: S.rockM }); d.scale.set(2.7, 2.4, 2.5); d.position.set(m.x, 0.28, m.z); d.rotation.y = 0.4; d.frustumCulled = false; S.scene.add(d); S.perch = d; S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const fa = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh; S.AO = { p2: st.p2, fa, fk: fh < 3 ? Math.exp(-fh * 2.4) : 0 }; act(S, t);
      if (S.perch) { S.perch.position.y = 0.28 + 0.05 * sin(t * 0.6); S.perch.rotation.z = 0.02 * sin(t * 0.4); }
      setCam(S, [S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv], t); },
    scene(As, S3, sn, p) { const P = p.P, AO = S3.AO || { p2: 0, fa: -1, fk: 0 }, p2 = As.p2, pu = 0.5 + 0.5 * sin(TAU * As.t / SV.per), up = AO.fa >= 0 ? Math.exp(-AO.fa * 1.4) : 0, gold = C.blend('#ffb070', '#ff5a3a', p2), cold = C.blend('#8a6a9a', '#b04a5a', p2);
      lantern(S3, As.t);
      /* lyset på figurene: glorien bak ham (rust), og et svakt fiolett lys fra årene i bakken; han har ingen skygge, din Pokémon har */
      C.lightSet({ amb: '#74606e', sat: 1, lift: '#070308', lights: [{ col: gold, a: 0.16 + 0.08 * pu + 0.3 * AO.fk + 0.3 * up, h: 0.6 }, { col: cold, a: 0.2, h: 0.35 }], rim: [{ col: gold, dx: 0.5, dy: -0.8, a: 0.85 }, { col: cold, dx: -0.3, dy: 1, a: 0.25 }],
        me: { amb: '#7a6672', sat: 1, lights: [{ col: gold, a: 0.3, h: 0.6, top: 1 }, { col: '#ff8a4a', a: 0.2, h: 0.4 }], rim: [{ col: gold, dx: 0.6, dy: -0.8, a: 0.7 }] } });
      C.contact(As.me[0] + 14, As.me[1] - 3, 60 * As.mk, { a: 0.6, col: '#000000', sy: 0.18 });
      P.bloom = 0.2 + 0.1 * AO.fk + 0.14 * up; P.bloomT = 0.76; P.grade = { con: 1.08, sat: 1.1 }; P.vig = 0.42; P.vigc = '#050108'; P.grain = 0.014; if (up > 0.5) P.sh = (P.sh || 0) + 1.2 * up; } });
})();
