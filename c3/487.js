'use strict';
/* Fokusdex – Giratina i 3D (steg 4.5, bygget av Fable 2.12: «Speilvendt»). Hentes av G3C.load(487).
   'c3:487'  introen på «Interference» (filmens t = låtas t), og kamplåta fra smellet sitt på 34,36 (def.at = −SONG).
             En gravplass som står under en håndsbredd stille vann, så himmelen og jorda er ett. Månen kommer fram (2,11) og skyggene blir lange · skyggene rykker, én per slag
             (5,90 · 6,22 · 6,56 · 6,77) · de dreier feil vei, slipper steinene sine og glir ut over speilet · der de samles, stiger en form med seks vinger opp i SPEILBILDET
             og formørker månen der nede (bare der) · på bassen (13,17 · 14,36 · 14,77) tre ringer uten vind · på virvelen raser skyggen av de seks armene inn over oss ·
             armene griper selve bilderammen (18,5), rykker (21,16) og SNUR BILDET, og det lander på krasjet 25,76: det som var speilbildet, er nå verden ·
             den andre siden: Giratina foran en svart måne med seks stråler, lyst nedenfra av vår egen måne i speilgulvet · øynene 30,77 · Shadow Force ned i sin egen
             skygge 32,7 · opp av skyggen og brølet på siste slag 33,96 · navnet 35,4.
   'c3:487a' arenaen i kampen: den andre siden fra et fast kamera. Arten er Gen 5-bildet lyst av stedet.
   1 enhet = 1 m. Vannflaten er y = 0. Kameraet ser mot −z, og månen står rett fram (−z). Giratina er 2,2 ganger studienes mål (rundt 38 m lang): han er en gud her.
   NØKLENE i G3D.alt[487] (det nye er standard): se work/raids3d/giratina/fable.md.
   Bevegelsen bygger på riggmålene fra bevegelsesstudiene (work/raids3d/giratina/bevegelse/), men posene og fjærene er skrevet på nytt her. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const altv = () => String((G3D.alt && G3D.alt[487]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('gammel') || ord('g' + w);
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const dirOf = (yaw, el) => [sin(yaw) * cos(el), sin(el), -cos(yaw) * cos(el)];
  const dbg = () => G3D.dbg487 || null;
  /* et rykk: en dempet fjær fra 0 mot 1 (a = sekunder siden, f = Hz, z = demping) */
  const spr = (a, f, z) => a <= 0 ? 0 : 1 - Math.exp(-z * TAU * f * a) * (cos(TAU * f * Math.sqrt(1 - z * z) * a) + z / Math.sqrt(1 - z * z) * sin(TAU * f * Math.sqrt(1 - z * z) * a));

  /* ---------- Tidene (kartet over låta: work/raids3d/giratina/laata_kart.json) ---------- */
  const SONG = 34.10;   /* kamplåta starter her, så smellet (0,26) treffer 34,36 */
  const Q = { MOON: 2.11, TW: [5.90, 6.22, 6.56, 6.77], S2: 7.0, CREEP: 7.25, SLIP: 9.3, RISE: 9.9, OPEN: 11.5, S3: 13.17, BASS: [13.17, 14.36, 14.77], ROLL: [15.17, 15.37, 15.57, 15.77, 15.97],
    S4: 15.97, CLAW: 18.5, PULL: 21.16, TURN: 23.25, CRASH: 25.76, FALL: 28.0, ACC: 29.16, S6: 30.3, EYES: 30.77, S7: 31.15, DIVE: 31.45, HITM: 32.7, S8: 33.96, ROAR: 34.0, BANG: 34.36, NAME: 35.4 };
  Q.LEN = Q.NAME + 1.6;

  /* ---------- Stedet ---------- */
  const MEL = 13 * RAD, MD = dirOf(0, MEL), SL = 1 / Math.tan(MEL);   /* månens høyde, retningen mot den, og hvor lang en skygge blir per meter høyde */
  const FZ = -112, FY = 15.5;   /* der formen henger i speilet (midjen), og der han svever på den andre siden */
  const HOME = [27, 0, -44], HY = 14.5, RYAW = -0.72;   /* kampplassen: der han bryter opp av skyggen, dreid mot din Pokémon nede til venstre */
  const PIL = [{ x: -13, z: -31, h: 11.5, r: 0.95, s: 3 }, { x: 11.5, z: -40, h: 14, r: 1.08, s: 5 }, { x: -21, z: -45, h: 8.4, r: 0.9, s: 7, br: 1 }];
  /* Gravsteinene: en midtgang mot månen, tettest nær oss. De første er satt for hånd (store i bildet), resten strødd. De 17 nærmeste har skygger som kan røre seg. */
  const GRV = (() => { const L = [[-5.2, 21, 1.9, 0.95], [6.4, 16, 1.7, 0.9], [-8.5, 9, 1.6, 0.85], [4.4, 6.5, 1.5, 0.8], [9.5, 25, 2.0, 1.0], [-3.6, 31, 1.8, 0.9], [-12, 17, 1.5, 0.8], [13.5, 11, 1.6, 0.85], [7.5, -2, 1.5, 0.8], [-6, -4, 1.7, 0.85]]
      .map((q, i) => ({ x: q[0], z: q[1], h: q[2], w: q[3], d: 0.22, ry: (rnd(i, 16) - 0.5) * 0.6, lx: (rnd(i, 17) - 0.5) * 0.22, lz: (rnd(i, 18) - 0.5) * 0.2, sk: 0.1 * rnd(i, 19), ob: i === 4 ? 1 : 0, i }));
    let i = L.length, n = 0;
    while (L.length < 78 && n++ < 4000) { const z = 30 - 170 * Math.pow(rnd(n, 11), 1.5), x = (rnd(n, 12) - 0.5) * (70 + abs(z) * 0.9);
      if (abs(x) < 4 + abs(z) * 0.035) continue; if (PIL.some(p => Math.hypot(x - p.x, z - p.z) < 3.5)) continue; if (L.some(q => Math.hypot(x - q.x, z - q.z) < 3)) continue;
      const h = 1.0 + 0.9 * rnd(n, 13), w = 0.6 + 0.35 * rnd(n, 14); L.push({ x, z, h, w, d: 0.17 + 0.08 * rnd(n, 15), ry: (rnd(n, 16) - 0.5) * 0.7, lx: (rnd(n, 17) - 0.5) * 0.3, lz: (rnd(n, 18) - 0.5) * 0.22, sk: 0.25 * rnd(n, 19), ob: rnd(n, 20) < 0.22 ? 1 : 0, i: i++ }); }
    return L; })();
  const HERO = GRV.filter(g => g.z > -16).sort((a, b) => b.z - a.z).slice(0, 17), NST = 20;
  /* Øyene på den andre siden: [x, y, z, radius, rx, ry, rz]. Hver har sin egen «ned» (noen henger opp ned, noen står på høykant). Ingen rett bak eller under ham. */
  const ISL = [[-48, 15, -74, 15, 0.1, 0.3, -0.25], [60, 27, -98, 20, -0.08, 1.2, 0.3], [-98, 52, -215, 34, 0.2, 2.0, 0.95], [124, 72, -265, 40, PI * 0.92, 0.5, 0.2], [-34, 118, -330, 30, PI, 1.0, -0.3],
    [52, 6, -196, 12, 0.05, 0.4, 0.1], [-152, 24, -152, 26, -0.1, 2.6, 0.12], [182, 32, -152, 22, 0.1, 0, 1.25], [-72, 148, -128, 24, PI * 1.05, 0.2, 0.1], [84, 122, -64, 18, 2.6, 0, 0.4], [10, 230, -420, 62, PI, 0.7, 0.05], [-200, 90, -330, 44, 0.3, 1.1, -1.2]];

  /* ---------- GLSL ---------- */
  /* Himmelen (en kule som følger kameraet, så den speiles uten parallakse): månen med glorie og tynne skyer, få stjerner, fjellene langt borte og disen i horisonten.
     uEcl: månen formørkes (en svart skive glir inn); uCor: koronaen med seks stråler (den andre sidens svarte måne). uA: styrken (krysstoning i speilbildet). */
  const SKYF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform vec3 uTop, uMid, uHor, uMoonD, uMoonC, uGlowC, uCorC, uCorC2, uRidC, uMistC;
uniform float uMoonR, uEcl, uCor, uStar, uCloud, uA, uLit, uRid, uSway, uBeam;
${CO}
float ridge(float az){ return .020 + .016 * sin(az * 3. + 1.3) + .012 * sin(az * 7. + .4) + .007 * sin(az * 17. + 2.) + .004 * sin(az * 43.); }
void main(){
  vec3 d = normalize(vO); float az = atan(d.x, -d.z), te = d.y / max(length(d.xz), 1e-4), h = clamp(d.y, 0., 1.);
  vec3 c = mix(uHor, uMid, smoothstep(0., .2, h)); c = mix(c, uTop, smoothstep(.12, .75, h));
  vec3 t1 = normalize(cross(uMoonD, vec3(0., 1., 0.))), t2 = cross(t1, uMoonD);
  float ang = acos(clamp(dot(d, uMoonD), -1., 1.)), front = step(0., dot(d, uMoonD)); vec2 q = vec2(dot(d, t1), dot(d, t2)) / uMoonR; float r = length(q);
  float cl = fbm(vec2(az * 2.6 + uTime * .006, te * 9. + 3.)); cl = smoothstep(.5, .78, cl) * uCloud * smoothstep(.02, .14, te);
  c += uGlowC * (exp(-ang * 10.) * .6 + exp(-ang * 3.) * .22) * uLit * (1. - uEcl * .8);
  c = mix(c, c * .5 + uGlowC * (.1 + .7 * exp(-ang * 5.)) * uLit, cl);
  vec2 sg = vec2(az * 38., te * 38.), si = floor(sg); float sh = h21(si);
  if (sh > .982 && te > .04) { vec2 sp = fract(sg) - .5 - (h22(si + 3.) - .5) * .6; c += vec3(.85, .9, 1.) * smoothstep(.1, 0., length(sp)) * uStar * (.5 + .5 * h21(si + 9.)) * (1. - cl) * (1. - exp(-ang * 4.) * uLit); }
  if (uBeam > 0.) { for (int i = 0; i < 3; i++) { float fi = float(i); vec3 n = normalize(vec3(sin(fi * 2.1 + .4), .5 + .3 * cos(fi * 1.3), cos(fi * 2.1 + .4))); float b = exp(-pow(dot(d, n) / (.02 + .012 * fi), 2.)); c += uCorC2 * b * uBeam * (.5 + .5 * fbm(vec2(az * 3. + fi * 7., uTime * .05))); } }
  if (uCor > 0. && front > .5) { float th = atan(q.y, q.x), st = pow(abs(cos(3. * th + 1.5708 + uSway * sin(uTime * .35 + th * 2.))), 5.);
    float tex = .65 + .5 * fbm(vec2(th * 5., r * 1.3 - uTime * .12)), reach = .3 + 2.1 * st * tex, rr = max(r - 1., 0.);
    c += (uCorC * (exp(-rr / reach) * .9 + exp(-rr * 9.) * .9) + uCorC2 * exp(-rr / (reach * 2.4)) * .4) * uCor * step(1., r); }
  float disc = (1. - smoothstep(.97, 1.03, r)) * front, mar = fbm(q * 1.9 + 4.);
  vec3 mc = uMoonC * (.8 + .25 * mar) * (1. - .25 * smoothstep(.6, 1., r)) * uLit;
  vec2 eo = vec2(.9, .42) * (1. - uEcl) * 2.7; float cov = (1. - smoothstep(.98, 1.04, length(q - eo))) * step(.001, uEcl);
  c = mix(c, mix(mc, vec3(.014, .008, .022), cov), disc);
  if (uRid > 0.) { float rh = ridge(az) * uRid; c = mix(c, uRidC, (1. - smoothstep(rh - .003, rh + .0015, te)) * step(-.02, te)); }
  c = mix(c, uMistC, exp(-max(te, 0.) * 26.) * .8); if (d.y < 0.) c = uMistC;
  gl_FragColor = vec4(c, uA);
}`;
  /* Stein (søylene, gravsteinene, øyene): flate toner, store former, lys fra én kant, og skyggen av ham (tSh: omrisset sett fra lyset bak ham).
     uClip: i speilbildet tegnes ingenting under flaten. uIsl: øyene har rustrød topp (uCa/uCb) og blåfiolette istapper under (uCu), etter øyas egen «ned». */
  const STF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform vec3 uCa, uCb, uCu, uLd, uLc, uAm, uHzC, uRd, uRc;
uniform float uClip, uHz, uShK, uSc, uFlat, uIsl;
uniform sampler2D tSh; uniform mat4 uSM;
${CO}
float prj(vec3 w){ vec4 q = uSM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. || q.z > 1.) return 0.;
  float a = texture2D(tSh, s).a; a += texture2D(tSh, s + vec2(.003, .001)).a + texture2D(tSh, s - vec2(.003, .001)).a + texture2D(tSh, s + vec2(-.001, .003)).a + texture2D(tSh, s - vec2(-.001, .003)).a; return smoothstep(.25, .75, a / 5.); }
void main(){
  if (uClip > .5 && vW.y < 0.) discard;
  vec3 N = uFlat > .5 ? normalize(cross(dFdx(vW), dFdy(vW))) : normalize(vN), V = normalize(cameraPosition - vW);
  float n = vn3(vW * uSc), n2 = vn3(vW * uSc * 3.7 + 7.);
  vec3 base = mix(uCa, uCb, smoothstep(.35, .65, n)) * (.86 + .28 * n2);
  if (uIsl > .5) base = mix(base, uCu * (.75 + .5 * n2), smoothstep(.015, -.05, vO.y));
  float sh = uShK > 0. ? prj(vW) * uShK : 0., dl = floor(max(dot(N, uLd), 0.) * 3. + .6) / 3.;
  vec3 col = base * (uAm + uLc * dl * (1. - sh)) * (1. - .5 * sh);
  col += uRc * pow(1. - max(dot(N, V), 0.), 2.5) * max(dot(N, uRd) * .5 + .5, 0.);
  col = mix(col, uFogC, fogK(vW)); col = mix(col, uHzC, uHz);
  gl_FragColor = vec4(col, 1.);
}`;
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vec4 w = m * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Vannet: en håndsbredd stille vann over lys bunn. Sett bratt ned ser vi bunnen med skyggene (Fresnel); sett flatt er det et speil (tR: verden tegnet fra et speilet
     kamera). Skyggene er striper som kan røre seg selv (uSt/uSt2: fot, retning, lengde, bredde, styrke), og skyggen av ham (tSh), som også ligger på speilet (uShM).
     På den andre siden er bunnen svart glass. uRing: ringer uten vind. uBlot: Shadow Force (skyggen som en svart pøl med smal, lys rand). */
  const WAF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform sampler2D tR, tSh; uniform mat4 uSM; uniform float uPs, uShK, uBot, uShM, uFp, uBlot, uRefK;
uniform vec3 uBa, uBb, uLc, uAm, uDeep, uBlotC;
uniform vec4 uRing[4]; uniform vec4 uSt[${NST}]; uniform vec4 uSt2[${NST}];
${CO}
float stripes(vec2 p){ float s = 0.; for (int i = 0; i < ${NST}; i++) { vec4 a = uSt[i], b = uSt2[i]; if (b.y <= 0.) continue; vec2 d = vec2(sin(a.z), cos(a.z)), q = p - a.xy;
    float al = dot(q, d), pe = abs(dot(q, vec2(d.y, -d.x))), pen = b.z + max(al, 0.) * .022;
    s = max(s, smoothstep(-.2, .2, al) * (1. - smoothstep(a.w - pen * 4., a.w + pen * 4., al)) * (1. - smoothstep(b.x - pen, b.x + pen, pe)) * b.y); } return s; }
float prj(vec3 w){ vec4 q = uSM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. || q.z > 1.) return 0.;
  float a = texture2D(tSh, s).a; a += texture2D(tSh, s + vec2(.0025, .001)).a + texture2D(tSh, s - vec2(.0025, .001)).a + texture2D(tSh, s + vec2(-.001, .0025)).a + texture2D(tSh, s - vec2(-.001, .0025)).a; return a / 5.; }
void main(){
  vec3 V = normalize(cameraPosition - vW); float cs = max(V.y, 0.), dist = length(cameraPosition - vW);
  vec2 dn = vec2(0.); float rg = 0.;
  for (int i = 0; i < 4; i++) { vec4 q = uRing[i]; if (q.w > 0.) { vec2 dv = vW.xz - q.xy; float L = length(dv) + .001, wd = .5 + q.z * .07, k = (L - q.z) / wd, e = exp(-k * k); dn += dv / L * q.w * e * sin(k * 2.4); rg += q.w * e; } }
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs);
  vec3 refl = texture2D(tR, vec2(suv.x, 1. - suv.y) + dn * vec2(.02, .05) / (1. + dist * .03)).rgb;
  float F = clamp(mix(.03, 1., pow(1. - cs, uFp)) * uRefK, 0., 1.);
  float a5 = (uShK > 0. || uBlot > 0.) ? prj(vW) : 0., sp = smoothstep(.2, .8, a5), st = stripes(vW.xz), sh = max(st, sp * uShK);
  vec3 bot = mix(uBa, uBb, fbm(vW.xz * .06)) * (.9 + .2 * vn(vW.xz * .8));
  vec3 col = mix(bot * (uAm + uLc * (1. - sh)) * uBot + uDeep, refl, F);
  col *= 1. - max(uShM * st, .92 * sp * uShK) * F; col += refl * rg * .12;
  if (uBlot > 0.) { col = mix(col, vec3(.004, .002, .008), sp * uBlot); col += uBlotC * smoothstep(.04, .22, a5) * (1. - smoothstep(.3, .62, a5)) * uBlot; }
  col = mix(col, uFogC, fogK(vW) * (1. - F * .7));
  gl_FragColor = vec4(col, 1.);
}`;
  /* Fossen: et bånd av vann langs øyas egen «ned». uDir: +1 faller, −1 renner opp (28,0). */
  const FAF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform float uDir, uA2; uniform vec3 uC1;
${CO}
void main(){ float x = abs(vUv.x - .5) * 2., y = vUv.y, f = vn(vec2(vUv.x * 9., y * 7. + uTime * 1.6 * uDir)) * .6 + vn(vec2(vUv.x * 23., y * 15. + uTime * 2.6 * uDir)) * .4;
  float a = (1. - smoothstep(.55, 1., x)) * smoothstep(.0, .06, y) * (1. - smoothstep(.75, 1., y)) * (.35 + .65 * smoothstep(.3, .7, f)) * uA2;
  gl_FragColor = vec4(uC1 * (.7 + .5 * f) * a, a); }`;

  /* ---------- Riggen (målt i bevegelsesstudiene: hvile-z i modellens egne enheter; figuren ser mot +Z, venstre er +X) ---------- */
  const MODEL = 'giratina_origin', SC = 2.2;
  const FRONT = [['Spine1', -2.154], ['Spine2', -0.003], ['Spine3', 1.997], ['Spine4', 3.304], ['Spine5', 4.247], ['Neck', 5.198], ['Head', 6.015]];
  const BACK = [['Hips', -2.154], ['Tail1', -3.549], ['Tail2', -4.915], ['Tail3', -6.284], ['Tail4', -7.657], ['Tail5', -9.205]];
  const NOSE = 7.2, TIP = -10.6;
  const TS = []; for (const s of ['L', 'R']) for (const g of ['A', 'B', 'C']) TS.push({ s, g, sg: s === 'L' ? 1 : -1, gi: 'ABC'.indexOf(g), k: TS.length, n: i => s + 'Feeler' + g + i });
  const add3 = (o, n, v) => { const a = o[n] || (o[n] = [0, 0, 0]); a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; };
  const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
  /* Tentaklenes former: [rot (spredning ved roten), fa (fram ved ledd 2), out (bøy ut per ledd), sA, fA (S-bølgen til siden og fram), cl (kloa ytterst), fl (blafring i fart)].
     knopp: samlet over ryggen · vinger: seks vinger som en stjerne (hans egen form her: de seks strålene i koronaen er de samme) · grep: slått fram og ut ·
     samle: før et kast · strom: lagt bakover langs kroppen (dykket) · brol: slått helt ut. */
  const SHP = {
    knopp: T => [0.06 + 0.035 * T.gi, 0.16 - 0.05 * T.gi, 0.004, 0.02, 0.02, 0.02, 0],
    vinger: T => [[0.60, 1.16, 1.70][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.34, 0.14, -0.04][T.gi], [0.020, 0.004, -0.022][T.gi], [0.10, 0.12, 0.13][T.gi], 0.07, 0.15, 0],
    grep: T => [[0.42, 0.98, 1.52][T.gi], [0.95, 0.78, 0.6][T.gi], [0.03, 0.02, 0.0][T.gi], 0.06, 0.05, -0.1, 0],
    samle: T => [[0.36, 0.7, 1.0][T.gi], [0.5, 0.32, 0.14][T.gi], 0.0, 0.05, 0.04, 0.28, 0],
    strom: T => [[-0.2, -0.14, -0.08][T.gi] + (T.sg < 0 ? 0.03 : 0), [-1.32, -1.22, -1.12][T.gi], -0.008, 0.05, 0.09, -0.05, 1],
    brol: T => [[0.86, 1.36, 1.86][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.2, 0.04, -0.12][T.gi], [0.036, 0.018, -0.012][T.gi], 0.07, 0.05, 0.02, 0] };
  const SV = { per: 7.4, lag: 0.33 };   /* sekunder per bølge (stor og tung), og faseforskyvningen mellom parene */
  /* Formen over tid for hver tentakel: [fra når, formen, hvor lenge overgangen varer]. Parene etter hverandre (A leder), høyre litt etter venstre. */
  const TL = T => { const d = 0.1 * T.gi + (T.sg < 0 ? 0.04 : 0); return [[-9, 'knopp', 0.01], [Q.OPEN + 1.6 * d, 'vinger', 1.5], [Q.ROLL[0] + 0.2 * T.gi - 0.05, 'grep', 0.16], [Q.S4 + 1.0 + d, 'vinger', 1.2],
    [Q.S7 + 0.02 + d * 0.5, 'samle', 0.28], [Q.DIVE + 0.1, 'strom', 0.22], [Q.S8 + 0.1 + d * 0.3, 'brol', 0.2], [Q.NAME + 0.5 + d, 'vinger', 1.4]]; };
  const tgtOf = (T, L) => t => { let cur = SHP[L[0][1]](T); for (const [t0, n, du] of L) { if (t < t0) break; const k = sm5((t - t0) / du), b = SHP[n](T); cur = cur.map((v, j) => mix(v, b[j], k)); } return cur; };
  /* Fjærene: roten, midten og tuppen av hver tentakel følger formen med hver sin fjær (tuppen tregest), så en endring renner ut som en pisk og slår litt forbi. */
  const FOL = TS.map(T => { const src = tgtOf(T, TL(T)); return [1.5, 1.02, 0.7].map(f => X.follow(src, { f: f * (1 - 0.05 * T.gi), z: 0.6, t0: Q.RISE - 1 })); });
  const tentPose = (o, T, q3, t, amp) => { const a0 = q3[0], ph = TAU * t / SV.per + T.gi * SV.lag * TAU + (T.sg < 0 ? 0.9 : 0); add3(o, T.n(1), [-T.sg * a0[0], 0, 0]);
    for (let i = 2; i <= 12; i++) { const u = (i - 2) / 10, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u, q = a0.map((_, j) => w0 * q3[0][j] + w1 * q3[1][j] + w2 * q3[2][j]);
      const w = (0.45 + 0.55 * i / 12) * amp, a = 0.5 * i + T.k * 1.3 - ph, sk = a + 0.32 * sin(a), fl = q[6] * (0.25 + 0.75 * i / 12);
      const lat = q[2] + q[3] * w * sin(sk) + 0.05 * fl * sin(TAU * 1.9 * t + i * 0.9 + T.k * 1.7), fwd = (i === 2 ? q[1] : 0) + q[4] * w * sin(0.5 * i + T.k * 0.7 + 1.7 - ph) + (i >= 10 ? q[5] : 0) + 0.04 * fl * sin(TAU * 2.3 * t + i * 1.2 + T.k);
      add3(o, T.n(i), [0, -fwd, -T.sg * lat]); } };
  const tents = (o, t, amp) => { for (const T of TS) tentPose(o, T, FOL[T.k].map(f => f(t)), t, amp == null ? 1 : amp); };
  /* Kroppen: holdningen (forkroppen reist, halen i en J), en kjede i et loddrett plan. */
  const HP = { root: 0.5, front: [0.06, 0.08, 0.07, 0.02, -0.05, -0.18, 0], back: [0.55, 0.12, 0.18, 0.22, 0.2, 0.15] }, LOOK = -0.26;
  const FL = [], BL = []; for (let j = 0; j < FRONT.length; j++) FL.push(((j + 1 < FRONT.length ? FRONT[j + 1][1] : NOSE) - FRONT[j][1]) * SC);
  for (let j = 0; j < BACK.length; j++) BL.push((BACK[j][1] - (j + 1 < BACK.length ? BACK[j + 1][1] : TIP)) * SC);
  const chain2D = H => { const F = [[0, 0]], B = [[0, 0]]; let a = H.root;
    for (let j = 0; j < FRONT.length; j++) { a += H.front[j]; const p = F[F.length - 1]; F.push([p[0] + cos(a) * FL[j], p[1] + sin(a) * FL[j]]); }
    a = H.root; for (let j = 0; j < BACK.length; j++) { a += j ? -H.back[j] : H.back[j]; const p = B[B.length - 1]; B.push([p[0] - cos(a) * BL[j], p[1] - sin(a) * BL[j]]); }
    return B.slice(1).reverse().concat(F); };
  const putHold = (o, k) => { if (k <= 0) return; for (let j = 0; j < FRONT.length; j++) add3(o, FRONT[j][0], [0, HP.front[j] * k, 0]); add3(o, 'Hips', [0, HP.back[0] * k, 0]); for (let j = 1; j < BACK.length; j++) add3(o, BACK[j][0], [0, -HP.back[j] * k, 0]); };
  /* Livet: kroppen svaier som noe som henger i vann (to langsomme takter), pusten går oppover ryggen, halen er en pendel, og hodet holder blikket. */
  const bodyIdle = (o, t, amp) => { if (amp <= 0) return; let fy = 0;
    for (let j = 0; j < FRONT.length - 2; j++) { const y = 0.028 * amp * sin(TAU * t / 9.2 + 0.42 * j) + 0.012 * amp * sin(TAU * t / 5.3 + 0.7 * j + 1); add3(o, FRONT[j][0], [0, 0, -y]); fy += y; }
    add3(o, 'Neck', [0, 0, fy * 0.55]); add3(o, 'Head', [0, 0, fy * 0.4]);
    for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, j ? amp * 0.03 * sin(TAU * t / 7.3 - j * 0.7 + 1) : 0, 0.03 * amp * (1 + j * 0.4) * sin(TAU * t / 9.2 - 0.85 * (j + 1))]);
    const br = amp * 0.022 * sin(TAU * t / SV.per - 1.2); add3(o, 'Spine2', [0, br, 0]); add3(o, 'Spine4', [0, br * 0.6, 0]); add3(o, 'Neck', [0, -br * 1.2, 0]); };
  const bob = (t, amp) => amp * 0.6 * sin(TAU * t / SV.per - 1.9);
  /* Kroppen langs en bane i et loddrett plan ([fram, opp], meter): snuten på buelengden sH, hvert ledd bak den, så hele kroppen følger hodet som et tog. */
  const mkPath = pts => { const E = [pts[0].map((x, j) => 2 * x - pts[1][j])].concat(pts, [pts[pts.length - 1].map((x, j) => 2 * x - pts[pts.length - 2][j])]);
    const cr = (a, b, c, d, u) => [0, 1].map(j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u));
    const tab = []; let L = 0, pv = null;
    for (let i = 0; i < E.length - 3; i++) for (let k = 0; k <= 48; k++) { if (i && !k) continue; const q = cr(E[i], E[i + 1], E[i + 2], E[i + 3], k / 48); if (pv) L += Math.hypot(q[0] - pv[0], q[1] - pv[1]); tab.push([L, q]); pv = q; }
    const ext = (a, b, s) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) / d * s, b[1] + (b[1] - a[1]) / d * s]; };
    const at = s => { if (s <= 0) return ext(tab[1][1], tab[0][1], -s); if (s >= L) return ext(tab[tab.length - 2][1], tab[tab.length - 1][1], s - L);
      let lo = 0, hi = tab.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m][0] < s) lo = m; else hi = m; }
      const k = (s - tab[lo][0]) / ((tab[hi][0] - tab[lo][0]) || 1); return [mix(tab[lo][1][0], tab[hi][1][0], k), mix(tab[lo][1][1], tab[hi][1][1], k)]; };
    const sOf = q => { let b = 0, bd = 1e9; for (const [s, p] of tab) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; b = s; } } return b; };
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
  const holdPts = W => chain2D(HP).map(p => [p[0] + W[0], p[1] + W[1]]);
  const toW = (B, yaw, q) => [B[0] + sin(yaw) * q[0], B[1] + q[1], B[2] + cos(yaw) * q[0]];
  const place = (g, T, o, p, yaw, pitch, roll) => { g.clear(); g.add(o, 1); g.root.quaternion.setFromEuler(new T.Euler(-(pitch || 0), yaw || 0, roll || 0, 'YXZ')); g.root.scale.setScalar(SC); g.root.position.set(0, 0, 0); g.apply();
    const w = g.at('Spine1'); g.root.position.set(p[0] - w.x, p[1] - w.y, p[2] - w.z); g.root.updateMatrixWorld(true); };
  /* Dykket (Shadow Force): fra holdningen, over toppen og rett ned i skyggen sin, 24 m foran snuten. Og oppstigningen på kampplassen. */
  const HOLDP = holdPts([0, FY]), NOSEP = HOLDP[HOLDP.length - 1], DUP = NOSEP[0] + 24;
  const DIVE = mkPath(HOLDP.concat([[NOSEP[0] + 7, NOSEP[1] + 6], [NOSEP[0] + 15, NOSEP[1] + 5.5], [DUP - 3.5, 10], [DUP, -2], [DUP + 1, -22], [DUP + 1.5, -70], [DUP + 1.6, -200]])), DS0 = DIVE.sOf(NOSEP);
  const diveS = t => { const a = t - Q.DIVE, T0 = 0.42, v0 = 74; return DS0 - 3.4 * sm5(seg(t, Q.S7 - 0.2, Q.DIVE - 0.03)) + (a <= 0 ? 0 : a < T0 ? v0 * a * a / (2 * T0) : v0 * (a - T0 / 2)); };
  const UPCH = chain2D(HP).slice(BACK.length).map(q => [q[0], q[1] + HY]), UN = UPCH[UPCH.length - 1], UN1 = UPCH[UPCH.length - 2];
  const RISE = mkPath([[0, -220], [0, -70], [0, -14], [0, 0], [0, HY * 0.5]].concat(UPCH, [[UN[0] + (UN[0] - UN1[0]) * 0.7, UN[1] + (UN[1] - UN1[1]) * 0.7]])), RX = RISE.sOf([0, 0]), RS1 = RISE.sOf(UN);
  const T8 = Q.S8 - 0.07, riseS = t => t < T8 ? mix(RX - 60, RX - 5, sm5(seg(t, Q.S8 - 0.3, T8))) : RX - 5 + (RS1 - RX + 5) * spr(t - T8, 1.25, 0.66);
  const settle = t => sm5(seg(t, Q.S8 + 0.5, Q.S8 + 1.7));

  /* ---------- Scenen ---------- */
  const vnj = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const stone = (T, S, o) => K.shader(o.inst ? VSI : VSD, STF, Object.assign({ uCa: K.uv(K.u3(o.a)), uCb: K.uv(K.u3(o.b)), uCu: K.uv(K.u3(o.u || o.a)), uSc: K.uv(o.sc || 0.3), uFlat: K.uv(o.flat ? 1 : 0), uIsl: K.uv(o.isl ? 1 : 0), uHz: K.uv(0), uHzC: K.uv(K.u3('#000000')) }, S.LU));
  const slabGeo = T => { const s = new T.Shape(); [[-0.5, 0], [0.5, 0], [0.5, 0.74], [0.36, 0.93], [0, 1], [-0.36, 0.93], [-0.5, 0.74]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; };
  /* En øy: flat, ujevn topp og istapper under (radius 1; skaleres). */
  const islGeo = (T, sd) => { const g = new T.IcosahedronGeometry(1, 5), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = min(1, Math.hypot(x, z)), rim = 1 + 0.2 * sin(a * 3 + sd) + 0.12 * sin(a * 7 + sd * 2.1) + 0.07 * sin(a * 13 + sd * 0.7);
      const ny = y >= 0 ? 0.07 * (1 - rr * rr) + 0.05 * vnj(x * 3 + sd, z * 3, sd) * y : -Math.pow(1 - rr * rr, 0.6) * (0.35 + 1.9 * Math.pow(vnj(x * 4.2 + sd, z * 4.2 + 7, sd + 1), 2.2)) - 0.04;
      p.setXYZ(i, x * rim, ny, z * rim); }
    g.computeVertexNormals(); return g; };
  const build = (K, T) => { const S = { scene: new T.Scene(), figs: [], T }, V3 = (a, b, c) => new T.Vector3(a, b, c), V4 = (a, b, c, d) => new T.Vector4(a, b, c, d);
    S.sh = K.rt(1024, 1024); S.lcam = new T.OrthographicCamera(-46, 46, 46, -46, 1, 900); S.rt = K.rt(640, 480); S.mcam = new T.PerspectiveCamera(40, 4 / 3, 0.3, 2600);
    /* felles lys for steinene (LU) og klippingen i speilbildet */
    S.LU = { uLd: K.uv(V3(...MD)), uLc: K.uv(V3(0.8, 0.88, 1.1)), uAm: K.uv(V3(0.07, 0.09, 0.15)), uRd: K.uv(V3(...MD)), uRc: K.uv(V3(0.2, 0.24, 0.34)), uClip: K.uv(0), tSh: K.uv(S.sh.texture), uSM: K.uv(new T.Matrix4()), uShK: K.uv(0) };
    const sky = o => { const u = { uTop: K.uv(K.u3('#02030a')), uMid: K.uv(K.u3('#0a1024')), uHor: K.uv(K.u3('#1a2540')), uMoonD: K.uv(V3(...MD)), uMoonC: K.uv(K.u3('#f2f6ff')), uGlowC: K.uv(K.u3('#9db4e8')), uCorC: K.uv(K.u3('#ffe9b0')), uCorC2: K.uv(K.u3('#ff5a8a')),
        uRidC: K.uv(K.u3('#0a1020')), uMistC: K.uv(K.u3('#2a3654')), uMoonR: K.uv(0.062), uEcl: K.uv(0), uCor: K.uv(0), uStar: K.uv(1), uCloud: K.uv(1), uA: K.uv(1), uLit: K.uv(1), uRid: K.uv(1), uSway: K.uv(0.12), uBeam: K.uv(0) };
      if (o.b) { u.uTop.value.set(...K.hex('#0c0418')); u.uMid.value.set(...K.hex('#3c1250')); u.uHor.value.set(...K.hex('#b8405e')); u.uGlowC.value.set(...K.hex('#ffb070')); u.uRidC.value.set(...K.hex('#1c0a26')); u.uMistC.value.set(...K.hex('#d0607a')); u.uEcl.value = 1; u.uCor.value = 1; u.uStar.value = 0.5; u.uCloud.value = 0.7; u.uBeam.value = 0.22; }
      const m = new T.Mesh(new T.SphereGeometry(1, 64, 40), K.shader(VSD, SKYF, u, { side: T.BackSide, depthWrite: false, transparent: !!o.b })); m.scale.setScalar(o.r); m.frustumCulled = false; m.renderOrder = o.ro; m.U = u; S.scene.add(m); return m; };
    S.skyA = sky({ r: 2000, ro: -20 }); S.skyB = sky({ r: 1900, ro: -19, b: 1 });
    /* vannet */
    S.WU = { tR: K.uv(S.rt.texture), tSh: K.uv(S.sh.texture), uSM: S.LU.uSM, uShK: K.uv(0), uBot: K.uv(1), uShM: K.uv(0.5), uFp: K.uv(3.4), uBlot: K.uv(0), uRefK: K.uv(1), uBa: K.uv(K.u3('#3d4a6b')), uBb: K.uv(K.u3('#5d6a8c')), uLc: K.uv(V3(0.95, 1.0, 1.15)), uAm: K.uv(V3(0.1, 0.12, 0.2)),
      uDeep: K.uv(V3(0, 0, 0)), uBlotC: K.uv(K.u3('#a03ab0')), uRing: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uSt: K.uv(Array.from({ length: NST }, () => V4(0, 0, 0, 0))), uSt2: K.uv(Array.from({ length: NST }, () => V4(0, 0, 0, 0))) };
    S.water = new T.Mesh(new T.PlaneGeometry(5200, 5200).rotateX(-PI / 2), K.shader(VSD, WAF, S.WU)); S.water.frustumCulled = false; S.scene.add(S.water);
    /* gravplassen: søylene og gravsteinene (på den andre siden svever de) */
    S.GA = new T.Group(); S.scene.add(S.GA);
    const pm = S.pilM = stone(T, S, { a: '#8f95a8', b: '#b3b8c8', sc: 0.22, flat: 1 });
    S.pil = PIL.map(p => { const g = new T.Group(), n = 7, drum = (y0, hh, r0, r1, sd) => { const q = new T.CylinderGeometry(r1, r0, hh, 9, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + (rnd(i + sd * 31, 5) - 0.5) * 0.09; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } const m = new T.Mesh(q, pm); m.position.y = y0 + hh / 2; m.rotation.y = rnd(sd, 9) * 6; m.y0 = m.position.y; g.add(m); return m; };
      const hd = p.h / n; g.dr = [drum(-0.6, 1.0, p.r * 1.45, p.r * 1.3, p.s)];   /* sokkelen */
      for (let i = 0; i < n; i++) g.dr.push(drum(0.4 + i * hd * 0.93, hd * 0.93 - 0.06, p.r * (1 - 0.12 * i / n), p.r * (1 - 0.12 * (i + 1) / n), p.s + i));
      if (!p.br) g.dr.push(drum(0.4 + n * hd * 0.93, 0.7, p.r * 1.25, p.r * 1.42, p.s + 20));   /* kapitélet */
      g.position.set(p.x, 0, p.z); g.rz = (rnd(p.s, 3) - 0.5) * 0.05; g.rotation.z = g.rz; g.P = p; g.traverse(q => { q.frustumCulled = false; }); S.GA.add(g); return g; });
    const gm = S.grvM = stone(T, S, { a: '#7f8699', b: '#a4aabb', sc: 0.5, inst: 1 });
    const slabs = GRV.filter(g => !g.ob), obs = GRV.filter(g => g.ob);
    S.slab = new T.InstancedMesh(slabGeo(T), gm, slabs.length); S.obel = new T.InstancedMesh(new T.CylinderGeometry(0.22, 0.5, 1, 4, 1).translate(0, 0.5, 0), gm, obs.length);
    S.slab.L = slabs; S.obel.L = obs; for (const m of [S.slab, S.obel]) { m.frustumCulled = false; S.GA.add(m); } S.dm = new T.Object3D();
    /* den andre siden: øyene, og fossen på den nærmeste til høyre */
    S.GB = new T.Group(); S.scene.add(S.GB);
    const im = S.islM = stone(T, S, { a: '#9a4226', b: '#c9683a', u: '#3a2f8c', sc: 0.11, flat: 1, isl: 1 }), geos = [islGeo(T, 1.3), islGeo(T, 4.1), islGeo(T, 7.7)];
    S.isl = ISL.map((q, i) => { const m = new T.Mesh(geos[i % 3], im); m.position.set(q[0], q[1], q[2]); m.scale.set(q[3], q[3] * 0.95, q[3]); m.rotation.set(q[4], q[5], q[6]); m.frustumCulled = false; S.GB.add(m); return m; });
    S.FU = { uDir: K.uv(1), uA2: K.uv(1), uC1: K.uv(K.u3('#bfe6ff')) };
    S.fall = new T.Mesh(new T.PlaneGeometry(0.34, 3.4, 1, 1).translate(0, -1.7, 0), K.shader(VSD, FAF, S.FU, { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    S.fall.position.set(-0.55, 0.02, 0.62); S.fall.rotation.y = -0.7; S.fall.frustumCulled = false; S.isl[1].add(S.fall);
    /* dråpene som faller oppover når tyngden svikter (fra ro, og så fortere og fortere) */
    S.drops = K.pts(620, i => { const a = rnd(i, 1) * TAU, r = 3 + 60 * Math.sqrt(rnd(i, 2)); return { p: [cos(a) * r, 0.03, -18 + sin(a) * r * 1.2], v: [(rnd(i, 3) - 0.5) * 0.2, 0.06, (rnd(i, 4) - 0.5) * 0.2], b: 4.4 * rnd(i, 5), l: 6, z: 0.5 + rnd(i, 6) }; },
      { t0: Q.PULL - 0.2, g: -1.5, px: 30, c: ['#eef3ff', '#c4d2f6', '#93a8dc'], fade: 0.85, a: 0.9, add: 1 }); S.scene.add(S.drops);
    /* figuren */
    const gl = K.model(MODEL); const g = S.gr = K.figure(gl, { id: 250 }); S.scene.add(g.root); S.figs.push(g);
    return S; };
  /* Gravsteinene og søylene på plass. k = 0: de står (vår side, og alltid i speilet). k > 0: de svever og velter sakte (den andre siden). */
  const setGraves = (S, k, t) => { const d = S.dm; for (const m of [S.slab, S.obel]) { m.L.forEach((g, i) => { const f = k * (0.45 + 0.55 * rnd(g.i, 31)), up = f * (1.2 + 6.5 * rnd(g.i, 32) + 0.5 * sin(t * 0.5 + g.i)), a = f * (0.5 + 0.25 * sin(t * 0.21 + g.i * 1.7));
        d.position.set(g.x, -g.sk + up, g.z); d.rotation.set(g.lx + a * (rnd(g.i, 33) - 0.5) * 2.2, g.ry + a * 0.7, g.lz + a * (rnd(g.i, 34) - 0.5) * 2.2); d.scale.set(g.w, g.h * (g.ob ? 1.5 : 1), g.ob ? g.w : g.d); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }
    S.pil.forEach((g, j) => { const p = g.P; g.position.set(p.x * (1 + 0.5 * k), k * (3 + 2.5 * j + 0.4 * sin(t * 0.4 + j)), p.z); g.rotation.z = g.rz + k * (j % 2 ? 0.2 : -0.16); g.rotation.x = k * 0.1 * (j - 1);
      g.dr.forEach((m, i) => { m.position.y = m.y0 + k * i * (0.5 + 0.35 * rnd(i, 51 + j)); m.position.x = k * (rnd(i, 61 + j) - 0.5) * 1.4; }); }); S.GA.updateMatrixWorld(true); };

  /* ---------- Skyggene som rører seg selv (stripene i vannets bunn) ----------
     Hver stripe: fot, retning (0 = mot oss, bort fra månen), lengde, bredde. Rykkene på opptakten (én søyle per slag, så alle), så dreier de mot månen (feil vei),
     slipper foten og glir ut over speilet mot punktet der formen stiger. */
  const STR = PIL.map((p, i) => ({ x: p.x, z: p.z, len: p.h * SL, w: p.r * 0.95, tw: [0.34, -0.42, 0.3][i], t0: Q.TW[i], all: [-0.2, 0.26, -0.3][i], k: i }))
    .concat(HERO.map((g, i) => ({ x: g.x, z: g.z, len: (g.h - g.sk) * SL, w: g.w * 0.5, tw: 0, t0: 99, all: (rnd(i, 41) < 0.5 ? -1 : 1) * (0.5 + 0.7 * rnd(i, 42)), k: i + 3 })));
  const stripeAt = (s, t) => { let a = s.tw * spr(t - s.t0, 3.2, 0.3) + s.all * spr(t - Q.TW[3], 2.8, 0.3);
    const cr = sm5(seg(t, Q.CREEP + 0.12 * (s.k % 5), Q.SLIP + 0.1 * (s.k % 4))), tgt = PI * (a >= 0 ? 1 : -1) + Math.atan2(-s.x * 0.5, 80) * (a >= 0 ? -1 : 1); a = mix(a, tgt, cr);
    const sl = seg(t, Q.SLIP + 0.07 * (s.k % 6), Q.SLIP + 2.3 + 0.05 * (s.k % 6)), go = sl * sl * sl, tx = mix(s.x, 0, go), tz = mix(s.z, FZ, go);
    return { x: tx, z: tz, a, len: s.len * (1 + 0.5 * cr) * (1 - 0.75 * go), w: s.w * (1 - 0.4 * go), k: 1 - sm5(seg(sl, 0.82, 1)) }; };
  const setStripes = (S, t, on) => { const A = S.WU.uSt.value, B = S.WU.uSt2.value; for (let i = 0; i < NST; i++) { const s = STR[i]; if (!s || !on) { B[i].set(0, 0, 0, 0); continue; } const q = stripeAt(s, t); A[i].set(q.x, q.z, q.a, q.len); B[i].set(q.w, 0.94 * q.k * on, 0.05, 0); } };
  /* Ringene uten vind (bassen), og ringene der han går ned i og bryter opp av skyggen: [når, x, z, fart, styrke] */
  const RINGS = [[Q.BASS[0], 0, -46, 9, 1.2], [Q.BASS[1], -5, -20, 9, 1.4], [Q.BASS[2], 4, -3, 9, 1.6], [Q.HITM - 0.45, 0, FZ + DUP, 26, 2.2], [Q.S8 - 0.05, HOME[0], HOME[2], 30, 2.6]];
  const setRings = (S, t) => { const R = S.WU.uRing.value; let n = 0; for (const q of RINGS) { const a = t - q[0]; if (a < 0 || a > 4 || n >= 4) continue; R[n++].set(q[1], q[2], 0.4 + q[3] * a, q[4] * Math.exp(-a / 1.5) * min(1, a * 8)); } for (; n < 4; n++) R[n].set(0, 0, 0, 0); };

  /* ---------- Lyset på hver side ---------- */
  const lightA = (S, lit) => { const U = K.U(); U.uKey.value.set(MD[0], MD[1], MD[2]); U.uKeyC.value.setRGB(0.5 * lit, 0.56 * lit, 0.78 * lit); U.uShC.value.setRGB(0.03, 0.035, 0.07); U.uRim.value.set(MD[0], MD[1] + 0.25, MD[2]).normalize(); U.uRimK.value = 0.85; U.uRimC.value.setRGB(0.8, 0.86, 1); U.uGlow.value = 0;
    U.uFog.value.set(900, 2400, 0.6); U.uDisB.value = 0.5; U.uFogC.value.setRGB(0.08, 0.105, 0.19);
    const L = S.LU; L.uLd.value.set(MD[0], MD[1], MD[2]); L.uLc.value.set(0.8 * lit, 0.88 * lit, 1.1 * lit); L.uAm.value.set(0.07, 0.09, 0.15); L.uRd.value.set(MD[0], MD[1], MD[2]); L.uRc.value.set(0.2 * lit, 0.24 * lit, 0.34 * lit); };
  /* Den andre siden: gull fra koronaen bak, kaldt lys nedenfra (vår måne i speilgulvet), fiolett skygge. k: hvor mye av det figuren har (i speilbildet glir han over). */
  const lightB = (S, k) => { const U = K.U(), m = (a, b) => mix(a, b, k); U.uKey.value.set(m(MD[0], 0.12), m(MD[1], -0.55), m(MD[2], 0.82)).normalize(); U.uKeyC.value.setRGB(m(0.5, 0.66), m(0.56, 0.78), m(0.78, 1.0)); U.uShC.value.setRGB(m(0.03, 0.17), m(0.035, 0.07), m(0.07, 0.19));
    U.uRim.value.set(MD[0], MD[1] + 0.25, MD[2]).normalize(); U.uRimK.value = 0.9; U.uRimC.value.setRGB(m(0.8, 1.0), m(0.86, 0.82), m(1, 0.5)); U.uGlow.value = 0;
    if (k >= 1) { U.uFog.value.set(900, 2400, 0.7); U.uDisB.value = 1.4; U.uFogC.value.setRGB(0.42, 0.16, 0.3);
      const L = S.LU; L.uLd.value.set(MD[0], MD[1] + 0.3, MD[2]).normalize(); L.uLc.value.set(1.15, 0.86, 0.52); L.uAm.value.set(0.24, 0.12, 0.2); L.uRd.value.set(0, -1, 0.25).normalize(); L.uRc.value.set(0.26, 0.34, 0.56); } };

  /* ---------- Speilbildet: verden tegnet fra et speilet kamera (K.draw), og skyggen av ham sett fra et lys (K.snap) ---------- */
  const skyTo = (S, p) => { S.skyA.position.copy(p); S.skyB.position.copy(p); S.skyA.updateMatrixWorld(true); S.skyB.updateMatrixWorld(true); };
  const mirror = (S, c, vis) => { const m = S.mcam; m.fov = c[6]; m.updateProjectionMatrix(); m.position.set(c[0], -c[1], c[2]); m.up.set(0, 1, 0); m.lookAt(c[3], -c[4], c[5]); m.updateMatrixWorld(true);
    S.water.visible = false; S.drops.visible = false; S.LU.uClip.value = 1; skyTo(S, m.position); vis(1); K.draw(S.rt, S.scene, m, [0, 1]); S.LU.uClip.value = 0; S.water.visible = true; vis(0); skyTo(S, K.camPos()); };
  const cast = (S, fo, ld, sz, up) => { const L = S.lcam; L.left = -sz; L.right = sz; L.top = sz; L.bottom = -sz; L.updateProjectionMatrix(); L.position.set(fo[0] + ld[0] * 300, fo[1] + ld[1] * 300, fo[2] + ld[2] * 300); L.up.set(...(up || [0, 1, 0])); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true);
    const v = S.gr.root.visible; S.gr.root.visible = true; K.snap(S.sh, S.scene, L, 1); S.gr.root.visible = v; S.LU.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };

  /* ---------- Skuespillet ---------- */
  /* Speilbildet glir over til den andre siden: på hvert slag i bassen tar formørkelsen en bit av månen der nede. */
  const dwK = t => c01(0.14 * sm5(seg(t, Q.RISE + 1, Q.S3)) + 0.16 * sm5(seg(t, Q.BASS[0], Q.BASS[0] + 0.5)) + 0.16 * sm5(seg(t, Q.BASS[1], Q.BASS[1] + 0.4)) + 0.16 * sm5(seg(t, Q.BASS[2], Q.BASS[2] + 0.4)) + 0.38 * sm5(seg(t, Q.S4, Q.CLAW + 1)));
  const eclK = t => 0.42 * sm5(seg(t, Q.BASS[0] - 0.03, Q.BASS[0] + 0.35)) + 0.3 * sm5(seg(t, Q.BASS[1] - 0.03, Q.BASS[1] + 0.3)) + 0.28 * sm5(seg(t, Q.BASS[2] - 0.03, Q.BASS[2] + 0.3));
  /* Lyset bak formen som kaster skyggen av armene inn over oss: det synker for hvert slag i virvelen, så skyggen gjør fem utfall mot oss. */
  const EL5 = [50, 36, 25, 17, 8.5], elAt = t => { let e = 64; for (let i = 0; i < 5; i++) e = mix(e, EL5[i], spr(t - Q.ROLL[i] + 0.04, 3.4, 0.62)); return mix(e, 6.5, sm5(seg(t, Q.S4 + 0.5, Q.PULL))) * RAD; };
  const act = (S, t) => { const T = S.T, D = dbg(), B = t >= Q.CRASH, g = S.gr; K.far(2600); S.B = B;
    const lit = 0.3 + 0.7 * sm5(seg(t, Q.MOON - 0.5, Q.MOON + 1.1)); S.lit = lit; S.skyA.U.uLit.value = lit; S.WU.uLc.value.set(0.95 * lit, 1.0 * lit, 1.15 * lit);
    setRings(S, t); S.drops.visible = t > Q.PULL - 0.3 && t < Q.CRASH;
    const o = {}; let live = 0;
    if (!B) {   /* vår side: formen finnes bare i speilet */
      lightA(S, lit); setStripes(S, t, sm5(seg(t, Q.MOON - 0.3, Q.MOON + 1.2)));
      const rise = sm5(seg(t, Q.RISE, Q.RISE + 2.6)); live = sm5(seg(t, Q.OPEN + 1, Q.S3 + 1));
      putHold(o, 1); add3(o, 'Head', [0, LOOK, 0]); bodyIdle(o, t, live); tents(o, t, 0.4 + 0.6 * live);
      /* et støt gjennom ham på hvert slag i bassen, og på rykket */
      const kick = [...Q.BASS, Q.PULL].reduce((s, b) => s + (t > b ? Math.exp(-(t - b) * 4) * sin((t - b) * 9) : 0), 0); add3(o, 'Spine3', [0, 0.05 * kick, 0]); add3(o, 'Neck', [0, -0.04 * kick, 0]);
      place(g, T, o, [0, mix(-48, FY, rise) + bob(t, live), FZ], 0, HP.root);
      g.eye(0, 0.5, 0); g.root.visible = false; S.figOn = t > Q.RISE - 0.2; S.dw = dwK(t);
    } else if (t < Q.HITM + 0.25) {   /* den andre siden: han svever, stor og stille; så øynene, og Shadow Force */
      const dv = t >= Q.S7 - 0.2, r = dv ? onPath(o, DIVE, diveS(t)) : null; live = 1 - sm5(seg(t, Q.S7 - 0.3, Q.DIVE));
      if (!dv) putHold(o, 1);
      const ey = sm5(seg(t, Q.S6 - 0.25, Q.EYES - 0.12)); add3(o, 'Head', [0, LOOK * (1 - sm5(seg(t, Q.DIVE - 0.2, Q.DIVE + 0.25))) - 0.2 * ey * (1 - sm5(seg(t, Q.S7, Q.DIVE))), 0]); add3(o, 'Neck', [0, -0.1 * ey * (1 - sm5(seg(t, Q.S7, Q.DIVE))), 0]);
      bodyIdle(o, t, live); tents(o, t, 1);
      if (dv) { const p = toW([0, 0, FZ], 0, r.p); place(g, T, o, [p[0], p[1] + bob(t, live), p[2]], 0, r.pitch); }
      else place(g, T, o, [0.8 * sin(TAU * t / 11), FY + bob(t, 1), FZ], 0.05 * sin(TAU * t / 13), HP.root + 0.014 * sin(TAU * t / SV.per - 0.6));
      const open = t >= Q.EYES - 0.04; g.eye(0, open ? 0 : 0.5, open ? 1 : 0); g.root.visible = true; S.eyeK = open ? 1 : 0;
    } else if (t < Q.S8 - 0.3) {   /* under speilet: bare skyggen hans raser mot kampplassen */
      const k = sm5(seg(t, Q.HITM, Q.S8 - 0.3)), x = mix(0, HOME[0], k), z = mix(FZ + DUP, HOME[2], k), yaw = Math.atan2(HOME[0], HOME[2] - FZ - DUP);
      tents(o, t, 1); for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, 0, 0.12 * sin(TAU * 1.6 * t - j * 0.9)]);
      place(g, T, o, [x, -10.2, z], yaw, 0); g.eye(0, 0, 1); g.root.visible = true; S.eyeK = 0;
    } else {   /* opp av skyggen på kampplassen, og brølet */
      const oP = {}, oH = {}, r = onPath(oP, RISE, riseS(t)), ks = settle(t); putHold(oH, 1);
      for (const n of new Set(Object.keys(oP).concat(Object.keys(oH)))) { const j = BACK.findIndex(b => b[0] === n), k = settle(t - (j > 0 ? 0.09 * j : 0)), a = oP[n] || [0, 0, 0], b = oH[n] || [0, 0, 0]; o[n] = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
      live = sm5(seg(t, Q.S8 + 1.0, Q.S8 + 2.2)); bodyIdle(o, t, live); tents(o, t, 1);
      /* brølet: kjeven først, hodet og nakken kastes fram og opp så ansiktet synes, brystet tar bøyen; holdet dirrer svakt */
      const rk = spr(t - Q.ROAR + 0.02, 2.4, 0.5) * (1 - sm5(seg(t, Q.NAME - 0.5, Q.NAME + 0.5))), jw = sm5(seg(t, Q.ROAR - 0.04, Q.ROAR + 0.07)) * (1 - sm5(seg(t, Q.NAME - 0.45, Q.NAME + 0.1))), tr = rk * 0.012 * sin(TAU * 2.6 * t);
      add3(o, 'Jaw', [0, -1.05 * jw, 0]); add3(o, 'Head', [0, LOOK * sm5(seg(t, Q.S8 + 0.2, Q.S8 + 0.6)) + 0.26 * rk + tr, 0]); add3(o, 'Neck', [0, 0.2 * rk + tr, 0]); add3(o, 'Spine5', [0, 0.07 * rk, 0]); add3(o, 'Spine4', [0, 0.05 * rk, 0]);
      const pw = mix(r.p[0], 0, ks), pv = mix(r.p[1], HY, ks), p = toW([HOME[0], 0, HOME[2]], RYAW, [pw, pv]);
      place(g, T, o, [p[0], p[1] + bob(t, live), p[2]], RYAW, mix(r.pitch, HP.root, ks) + 0.05 * rk); g.eye(0, 0, 1); g.root.visible = true; S.eyeK = 1;
    }
    S.rw = t >= Q.ROAR ? 1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME) : 0;
    if (D && D.act) D.act(S, t, { o, place, tents, SHP, TS, putHold, add3 }); };

  /* ---------- Kameraene ---------- */
  /* Vår side: verden over flaten, og i speilet det som er på vei (formen, formørkelsen, den andre sidens himmel og øyer). */
  const camA = (S, c, t, o) => { o = o || {}; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; const A = S.skyA.U, W = S.WU, dw = S.dw || 0;
    setGraves(S, 0, t); S.skyA.visible = true; S.GA.visible = true; W.uBot.value = 1; W.uDeep.value.set(0, 0, 0); W.uFp.value = o.fp || 3.4; W.uRefK.value = 1; W.uBlot.value = 0; W.uShM.value = 0.55;
    /* skyggen av armene (lyset bak formen synker) */
    const sk = sm5(seg(t, Q.ROLL[0] - 0.08, Q.ROLL[0] + 0.12)) * (1 - sm5(seg(t, Q.CLAW - 0.9, Q.PULL - 0.9))); W.uShK.value = sk; S.LU.uShK.value = sk;
    if (sk > 0) { const el = elAt(t); cast(S, [0, 19, FZ], [0, sin(el), -cos(el)], 46); }
    mirror(S, c, on => { if (on) { S.gr.root.visible = !!S.figOn; S.GB.visible = dw > 0.3; S.skyB.visible = dw > 0.002; S.skyB.U.uA.value = dw; A.uEcl.value = eclK(t); A.uCor.value = sm5(seg(t, Q.BASS[2], Q.BASS[2] + 0.8)) * (1 - dw);
        S.islM.uniforms.uHz.value = 1 - sm5(seg(dw, 0.3, 0.95)); S.islM.uniforms.uHzC.value.setRGB(0.5, 0.2, 0.34); lightB(S, dw * 0.999); }
      else { S.gr.root.visible = false; S.GB.visible = false; S.skyB.visible = false; A.uEcl.value = 0; A.uCor.value = 0; S.islM.uniforms.uHz.value = 0; lightA(S, S.lit); } });
    S.drops.visible = t > Q.PULL - 0.3; };
  /* Den andre siden: verden er hans, og speilgulvet viser stedet vi kom fra (gravplassen står, månen er hvit). Han har ikke noe speilbilde. */
  const camB = (S, c, t, o) => { o = o || {}; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; const W = S.WU, fl = sm5(seg(t, Q.CRASH, Q.CRASH + 1.6));
    W.uBot.value = 0; W.uDeep.value.set(0.012, 0.005, 0.02); W.uFp.value = 0.9; W.uRefK.value = 0.94; W.uShK.value = 0; W.uShM.value = 0; S.LU.uShK.value = 0; setStripes(S, t, 0);
    /* Shadow Force: skyggen hans er omrisset sett rett ovenfra. Han har ingen før øynene åpnes. */
    const bl = sm5(seg(t, Q.EYES + 0.05, Q.EYES + 0.35)) * (1 - 0.6 * sm5(seg(t, Q.S8 + 0.5, Q.S8 + 1.6))); W.uBlot.value = bl;
    if (bl > 0) { const w = S.gr.at('Spine2'); cast(S, [w.x, 0, w.z], [0, 1, 0], 50, [0, 0, -1]); }
    S.FU.uDir.value = t < Q.FALL ? 1 : -1; S.FU.uA2.value = 1 - 0.7 * (1 - abs(1 - 2 * seg(t, Q.FALL - 0.45, Q.FALL + 0.45)));
    mirror(S, c, on => { if (on) { S.gr.root.visible = false; S.GB.visible = false; S.skyB.visible = false; S.skyA.visible = true; S.skyA.U.uEcl.value = 0; S.skyA.U.uCor.value = 0; setGraves(S, 0, t); lightA(S, 1); }
      else { S.gr.root.visible = true; S.GB.visible = true; S.skyB.visible = true; S.skyB.U.uA.value = 1; S.skyA.visible = false; S.islM.uniforms.uHz.value = 0; setGraves(S, fl, t); lightB(S, 1); } });
    S.drops.visible = false; };
  const dcam = c => { const D = dbg(); return D && D.cam ? D.cam : c; };
  const post = (S, t) => { const D = dbg(); if (D && D.post) D.post(S, t); };
  const HEAD = S => S.gr.at('Head');
  const CB = [-24, 10.5, 16], CBT = [17, 17.5, -44];   /* kampens vinkel: han oppe til høyre, vendt mot venstre */
  const shots = [
    /* 1 Gravplassen under vann. Kranen glir inn; månen kommer fram, og skyggene blir lange. På opptakten rykker de, én per slag. */
    [0, (S, u, a, t) => { const k = sm5(seg(t, 0, Q.S2)); camA(S, dcam([mix(4.5, 2.2, k), mix(10.5, 6.8, k), mix(48, 30, k), 0.5, mix(6.5, 4.4, k), -30, 47]), t, { fp: 4.2 }); S.post.fade = 1 - sm5(seg(t, 0.3, 2.2)); S.post.vig = 0.42; post(S, t); }],
    /* 2 Skyggene dreier feil vei, slipper og glir ut over speilet; kranen følger dem ned til vannflaten, og der de samles, stiger formen i speilbildet. */
    [Q.S2, (S, u, a, t) => { const k = sm5(seg(t, Q.S2, Q.OPEN + 0.6)); camA(S, dcam([mix(-7, 0, k), mix(9.5, 1.9, k), mix(26, 9, k), mix(-3, 0, k), mix(1.5, 1.9, k), mix(-14, -70, k), mix(50, 42, k)]), t, { fp: mix(4.2, 1.5, k) }); S.post.vig = 0.42; post(S, t); }],
    /* 3 Mellom gravsteinene: tre ringer uten vind, månen i speilet formørkes en bit per slag, og på virvelen gjør skyggen av armene fem utfall mot oss. */
    [Q.S3, (S, u, a, t) => { const k = seg(t, Q.S3, Q.S4); camA(S, dcam([mix(3.2, 2.6, k), mix(5.6, 5.0, k), mix(27, 24.5, k), 0.2, mix(1.2, 0.6, k), -16, 50]), t, { fp: 2.4 }); S.post.vig = 0.42;
      S.post.sh = X.hks(S, t, Q.BASS, 0.3, 0.5, 's') + X.hks(S, t, Q.ROLL, 0.16, 0.45, 's'); post(S, t); }],
    /* 4 Kortet: vannlinja midt i bildet, verden over og speilet under. Armene griper rammen (18,5), rykker (21,16) og snur bildet (fx under). */
    [Q.S4, (S, u, a, t) => { const k = seg(t, Q.S4, Q.CRASH); camA(S, dcam([0, 1.9, mix(9, 3, k), 0, 1.9, -112, 42]), t, { fp: 1.3 }); S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.PULL, 0.5, 1.2, 's'); post(S, t); }],
    /* 5 Den andre siden. Første bilde av ham i sin egen verden: hel, stor og stille, foran den svarte månen. Fossen snur 28,0. */
    [Q.CRASH, (S, u, a, t) => { const k = sm5(seg(t, Q.CRASH, Q.S6 + 0.4)); camB(S, dcam([0, mix(1.9, 2.6, k), mix(3, -9, k), 0, mix(1.9, 12.5, sm5(seg(t, Q.CRASH, Q.CRASH + 2.4))), -112, mix(42, 45, k)]), t);
      S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.CRASH, 0.8, 2.4, 'e'); S.post.fl = 0.7 * hit(t, Q.CRASH, 0.1); S.post.flc = '#ffe6f0'; post(S, t); }],
    /* 6 Øynene (30,77), tett på */
    [Q.S6, (S, u, a, t) => { const h = S.hc6 || (S.hc6 = HEAD(S).clone()), k = seg(t, Q.S6, Q.S7); camB(S, dcam([h.x - 4.5 + k, h.y - 8.5, h.z + 24 - 2.2 * k, h.x, h.y + 0.6, h.z, 22]), t); S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.EYES, 0.35, 1.1, 's'); post(S, t); }],
    /* 7 Shadow Force: han stuper i sin egen skygge, og skyggen raser mot kampplassen */
    [Q.S7, (S, u, a, t) => { const k1 = sm5(seg(t, Q.S7, Q.HITM - 0.25)), k2 = sm5(seg(t, Q.HITM - 0.3, Q.S8)), tx = mix(0, HOME[0], k2), ty = mix(mix(24, 2, k1), 1, k2), tz = mix(mix(-100, FZ + DUP, k1), HOME[2], k2);
      camB(S, dcam([mix(-31, -29, k2), mix(6, 9, k2), mix(-24, -17, k2), tx, ty, tz, 50]), t); S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.HITM - 0.45, 0.5, 1.4, 'e', [0, 0, FZ + DUP]); post(S, t); }],
    /* 8 Kampens vinkel: han bryter opp av skyggen og brøler, vendt mot din Pokémon */
    [Q.S8, (S, u, a, t) => { const r = sm5(seg(t, Q.S8, Q.S8 + 2.6)), d = 1 - 0.06 * r; camB(S, dcam([CBT[0] + (CB[0] - CBT[0]) * d, CBT[1] + (CB[1] - CBT[1]) * d, CBT[2] + (CB[2] - CBT[2]) * d, CBT[0], CBT[1], CBT[2], 46]), t);
      S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.S8, 0.7, 2.0, 'e', HOME) + X.hk(S, t, Q.ROAR, 1.2, 1.6, 'b', HOME) + X.hk(S, t, Q.BANG, 0.4, 1.3, 's'); S.post.fl = 0.5 * hit(t, Q.S8 - 0.02, 0.09); S.post.flc = '#f6e0ff';
      X.mouth(S, S.gr, Q.ROAR, t, 1.4); S.post.spd *= 0.22; S.post.spc = '#ff9ad0'; post(S, t); }]
  ];
  G3D.def('c3:487', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -SONG, mus: { seq: [['Interference', 0, [SONG, SONG + 0.7]]] },
    fig: 2, models: [MODEL], edge: null, env: { rim: '#cfd8ff', glow: '#000000', fog: '#141b30', glowH: 1, ink: '#07060d' }, make: build, act, shots });

  /* ---------- Bildet som snus (2D, oppå alt): armene utenfor bildet griper rammen, rykker, og dreier hele bildet en halv gang rundt ----------
     Bildet krymper litt, så en ser at det er et bilde noe holder i. Vinkelen: grepene (små rykk), rykket 21,16, en langsom helling, og så svinget som lander på krasjet. */
  const GRIP = [[-150, -192, 0.4], [164, -192, -0.3], [-256, -24, 0.5], [256, 14, -0.5], [-142, 192, -0.35], [150, 192, 0.4]].map((q, i) => ({ x: q[0], y: q[1], bend: q[2], t: Q.CLAW + 0.4 * i, i }));
  const turnAt = t => { if (t < Q.CLAW - 1.2 || t > Q.CRASH + 1.2) return null; const a = t - Q.CRASH; let ang = 0;
    for (const g of GRIP) ang += (g.i % 2 ? -1 : 1) * 0.008 * (t > g.t + 0.22 ? Math.exp(-(t - g.t - 0.22) * 7) * sin((t - g.t - 0.22) * 22) : 0);
    ang += 0.085 * spr(t - Q.PULL, 1.7, 0.36) + 0.25 * sm5(seg(t, Q.PULL + 0.4, Q.TURN));
    const k = seg(t, Q.TURN, Q.CRASH), e = mix(sm5(k), k * k * k, 0.55); ang = mix(ang, PI, e);
    let sc = 1 - 0.15 * sm5(seg(t, Q.CLAW - 1.1, Q.CLAW + 0.5)) - 0.1 * sin(PI * c01(e));
    if (a >= 0) { ang = 0.075 * Math.exp(-a * 6.5) * cos(a * 15); sc = 1 - 0.15 * (1 - spr(a, 2.3, 0.5)); }
    return { ang, sc, B: a >= 0, out: a >= 0 ? sm5(seg(a, 0.02, 0.4)) : 0 }; };
  let oc = null; const grab = g => { const cv = g.canvas; if (!oc) oc = document.createElement('canvas'); if (oc.width !== cv.width || oc.height !== cv.height) { oc.width = cv.width; oc.height = cv.height; } const x = oc.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); return oc; };
  /* Én arm: en svart ranke fra utsiden inn til grepet på rammen, smalere mot kloa, med tre røde klør som krummer seg over kanten. k = hvor langt den er kommet (0–1). */
  const arm = (g, G, k, sc, t) => { if (k <= 0) return; const gx = G.x * sc, gy = G.y * sc, top = abs(G.y) > 190, nx = top ? 0 : Math.sign(G.x), ny = top ? Math.sign(G.y) : 0, tx = -ny, ty = nx;
    const ox = gx + nx * 250 + tx * 120 * G.bend, oy = gy + ny * 250 + ty * 120 * G.bend, mx = gx + nx * 95 - tx * 70 * G.bend, my = gy + ny * 95 - ty * 70 * G.bend, N = 22, P = [];
    const wig = 5 * sin(t * 1.7 + G.i * 2.1);
    for (let i = 0; i <= N; i++) { const u = i / N * k, v = 1 - u, x = v * v * ox + 2 * v * u * (mx + tx * wig) + u * u * gx, y = v * v * oy + 2 * v * u * (my + ty * wig) + u * u * gy; P.push([x, y, mix(46, 15, u)]); }
    const side = s => P.map((p, i) => { const q = P[min(i + 1, N)], r = P[max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * p[2] * 0.5 * s, p[1] + dx / l * p[2] * 0.5 * s]; });
    const L = side(1), R = side(-1); g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const p of L) g.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath();
    g.fillStyle = '#0a0510'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,150,190,0.9)'; g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const p of L) g.lineTo(p[0], p[1]); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(120,40,110,0.9)'; g.beginPath(); g.moveTo(R[0][0], R[0][1]); for (const p of R) g.lineTo(p[0], p[1]); g.stroke();
    if (k > 0.94) { const cl = sm5(seg(k, 0.94, 1)), tip = P[N], ax = -nx, ay = -ny;   /* klørne griper over kanten */
      for (let j = -1; j <= 1; j++) { const bx = tip[0] + tx * j * 9, by = tip[1] + ty * j * 9, ex = bx + ax * 34 * cl + tx * j * 7, ey = by + ay * 34 * cl + ty * j * 7;
        g.beginPath(); g.moveTo(bx - tx * 5, by - ty * 5); g.quadraticCurveTo(bx + ax * 20 * cl - tx * 3, by + ay * 20 * cl - ty * 3, ex, ey); g.quadraticCurveTo(bx + ax * 15 * cl + tx * 4, by + ay * 15 * cl + ty * 4, bx + tx * 5, by + ty * 5); g.closePath(); g.fillStyle = '#d0202c'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#3a060c'; g.stroke(); } } };
  const turnDraw = (S, t) => { const tu = turnAt(t); if (!tu || GM('klipp')) return; const g = C.g, src = grab(g), a = t - Q.CRASH;
    g.save(); g.fillStyle = '#05030a'; g.fillRect(0, 0, 512, 384); const gk = sm5(seg(t, Q.CLAW - 1, Q.PULL)); C.blob(256, 192, 420, '#b8306e', 0.75 * gk * (1 - tu.out), 1); C.blob(256, 192, 300, '#ffb070', 0.3 * gk * (1 - tu.out), 1);
    g.translate(256, 192); g.rotate(tu.ang); g.save(); g.scale(tu.sc, tu.sc); g.imageSmoothingEnabled = true; g.drawImage(src, -256, -192, 512, 384); g.lineWidth = 2; g.strokeStyle = '#1a0a22'; g.strokeRect(-256, -192, 512, 384); g.restore();
    for (const G of GRIP) { const kin = t - G.t, k = tu.B ? 1 - sm5(seg(a, 0.0, 0.3)) : Math.pow(c01(kin / 0.34), 2.2); arm(g, G, k, tu.sc, t); }
    g.restore(); };
  /* Skip-knappen (appens egen del) følger med rundt mens vi er på den andre siden, og smekker tilbake på siste slag. Bare mens filmen spilles i appen; alltid satt tilbake. */
  let flT = 0; const appFlip = t => { if (typeof document === 'undefined' || GM('klipp')) return; const el = document.getElementById('lgiskip'); if (!el) return; const on = t >= Q.CRASH - 0.1 && t < Q.S8;
    if (on) { el.style.transition = 'transform .45s cubic-bezier(.3,1.5,.5,1)'; el.style.transform = 'rotate(180deg)'; clearTimeout(flT); flT = setTimeout(() => { el.style.transform = ''; }, 600); } else if (el.style.transform) el.style.transform = ''; };

  const SKIN = { bg: '#0a0612', top: '#ffd070', bot: '#5a1438', cap: '#ff7a9a', grad: ['#fff4d8', '#ffc85a', '#d0303c'], lv: '#ffe6c0', ink: [12, 6, 18] };
  X.reg('c3:487', { spid: 10007, skin: SKIN, cues: [[Q.ROAR, 'cry']], roar: () => Q.ROAR, back: () => { const g = C.g; g.fillStyle = '#02030a'; g.fillRect(0, 0, 512, 384); return null; },
    look(S, t, P, q) { const B = t >= Q.CRASH; P.bloom = B ? 0.4 : 0.3; P.bloomT = B ? 0.62 : 0.66; P.vig = q.vig == null ? 0.4 : q.vig; P.vigc = B ? '#0a0312' : '#01020a'; P.grain = 0.012; },
    /* navnet: speilvendt skrift som snus */
    over: (x, t, o) => { const a = t - Q.NAME; if (a < 0) return; const sx = -cos(PI * sm5(seg(a, 0.42, 0.72))); x.translate(128, 0); x.scale(abs(sx) < 0.04 ? 0.04 : sx, 1); x.translate(-128, 0); X.plate(x, a, Object.assign({}, o, { name: 'Giratina', skin: SKIN, cap: 'Renegade Pokémon' })); },
    fx(S, t, P, q) { turnDraw(S, t); appFlip(t); } });
})();
