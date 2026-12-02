'use strict';
/* Fokusdex – Giratina i 3D (steg 4.5, bygget av Fable 2.12: «Speilvendt»). Hentes av G3C.load(487).
   'c3:487'  introen på «Interference» (filmens t = låtas t), og kamplåta fra smellet sitt på 34,36 (def.at = −SONG).
             En gravplass som står under en håndsbredd stille vann, så himmelen og jorda er ett. Vi starter lavt mellom gravlysene; kranen løfter seg, månen kommer fram
             (2,11) og skyggene blir lange · skyggene rykker, én per slag (5,90 · 6,22 · 6,56 · 6,77) · de dreier feil vei, slipper steinene sine og glir ut over speilet,
             og gravlysene krymper til blå glør · der skyggene samles, stiger noe opp i SPEILBILDET og åpner seks vinger foran månen der nede (11,5) · på bassen
             (13,17 · 14,36 · 14,77) tre ringer uten vind, og lysene tennes fiolette · på virvelen gjør skyggen av vingene fem utfall mot oss · vingebladene griper
             selve bilderammen (18,5), rykker (21,16; dråper og lys faller oppover) og SNUR BILDET, og det lander på krasjet 25,76: det som var speilbildet, er nå verden ·
             den andre siden: Giratina foran en svart måne med seks stråler, lyst nedenfra av vår egen måne i speilgulvet (som viser gravplassen vi kom fra); han har
             ikke noe speilbilde og ingen skygge · det som svever, løfter seg og fossen snur 28,0 · ett vingeslag 29,16 · øynene 30,77 · skyggen hans kommer, og han
             stuper i den (Shadow Force, 32,3) · skyggen raser over speilet sett ovenfra, med vingetuppene som finner · opp av skyggen og brølet på siste slag 33,96,
             vingene slås ut på kamplåtas smell 34,36 · navnet (speilvendt skrift som snus) 35,4.
   'c3:487a' arenaen i kampen: den andre siden fra et fast kamera. Arten er Gen 5-bildet lyst av stedet.
   1 enhet = 1 m. Vannflaten er y = 0. Kameraet ser mot −z, og månen står rett fram (−z). Giratina er 2,2 ganger studienes mål (rundt 38 m lang): han er en gud her.
   TEKNIKKEN: speilet er verden tegnet en gang til fra et speilet kamera (K.draw, mirror()), med sitt eget innhold: før snuingen viser det den andre siden mens verden over
   er vår; etterpå omvendt. Skyggen av ham er omrisset hans tegnet fra et lys (K.snap, cast()). Snuingen er 2D: bildet tegnes dreid inne i lerretet (turnDraw).
   NØKLENE i G3D.alt[487]: gklipp (bildet snus ikke: bare et klipp på krasjet, og Skip-knappen står i ro). Prøvekroken G3D.dbg487 gjør ingenting i appen.
   Riggmålene (aksene, leddene) er fra bevegelsesstudiene (work/raids3d/giratina/bevegelse/); posene, vingene og fjærene er skrevet på nytt her. */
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
  const HOME = [27, 0, -44], HY = 14.5, RYAW = -1.2;   /* kampplassen: der han bryter opp av skyggen, dreid mot din Pokémon nede til venstre */
  const PIL = [{ x: -13, z: -31, h: 11.5, r: 0.95, s: 3, b: [-36, 9, -62] }, { x: 11.5, z: -40, h: 14, r: 1.08, s: 5, b: [70, 13, -128] }, { x: -21, z: -45, h: 8.4, r: 0.9, s: 7, br: 1, b: [-62, 17, -96] }];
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
  const ISL = [[-41, 14.5, -86, 15, 0.06, 0.3, -0.16], [96, 30, -104, 20, -0.08, 1.2, 0.3], [-98, 52, -215, 34, 0.2, 2.0, 0.95], [124, 72, -265, 40, PI * 0.92, 0.5, 0.2], [-34, 118, -330, 30, PI, 1.0, -0.3],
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
uniform sampler2D tR, tSh, tRF, tRD, tRFD; uniform float uRF; uniform vec3 uInkC; uniform mat4 uSM; uniform float uPs, uShK, uBot, uShM, uFp, uBlot, uRefK, uGl, uRg, uGate;
uniform vec3 uBa, uBb, uLc, uAm, uDeep, uBlotC, uMd, uRgC;
uniform vec4 uRing[4]; uniform vec4 uSt[${NST}]; uniform vec4 uSt2[${NST}]; uniform vec4 uSt3[${NST}];
${CO}
float stripes(vec2 p){ float s = 0.; for (int i = 0; i < ${NST}; i++) { vec4 a = uSt[i], b = uSt2[i], c = uSt3[i]; if (b.y <= 0.) continue; vec2 d = vec2(sin(a.z), cos(a.z)), q = p - a.xy;
    float al = dot(q, d), u = clamp(al / max(a.w, .01), 0., 1.), off = c.x * u * u * a.w + c.y * sin(u * 6.5 - c.z) * u;   /* uSt3: bøyen (tuppen henger etter), bølgen og fasen, og hvor mye smalere tuppen er */
    float pe = abs(dot(q, vec2(d.y, -d.x)) - off), pen = b.z + max(al, 0.) * .022, wd = b.x * (1. - c.w * u);
    s = max(s, smoothstep(-.2, .2, al) * (1. - smoothstep(a.w - pen * 4., a.w + pen * 4., al)) * (1. - smoothstep(wd - pen, wd + pen, pe)) * b.y); } return s; }
float prj(vec3 w){ vec4 q = uSM * vec4(w, 1.); vec2 s = q.xy * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. || q.z > 1.) return 0.;
  float a = texture2D(tSh, s).a; a += texture2D(tSh, s + vec2(.0025, .001)).a + texture2D(tSh, s - vec2(.0025, .001)).a + texture2D(tSh, s + vec2(-.001, .0025)).a + texture2D(tSh, s - vec2(-.001, .0025)).a; return a / 5.; }
void main(){
  vec3 V = normalize(cameraPosition - vW); float cs = max(V.y, 0.), dist = length(cameraPosition - vW);
  vec2 dn = vec2(0.); float rg = 0.;
  for (int i = 0; i < 4; i++) { vec4 q = uRing[i]; if (q.w > 0.) { vec2 dv = vW.xz - q.xy; float L = length(dv) + .001, wd = .5 + q.z * .07, k = (L - q.z) / wd, e = exp(-k * k); dn += dv / L * q.w * e * sin(k * 2.4); rg += q.w * e; } }
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs);
  vec2 ruv = vec2(suv.x, 1. - suv.y) + dn * vec2(.02, .05) / (1. + dist * .03); vec3 refl = texture2D(tR, ruv).rgb;
  /* Figuren i speilet er figur, ikke omgivelser (stilen er låst, Jazz 2.12): piksler uten kantutjevning og mørk kontur på to bildepiksler, bak det som står foran den. */
  if (uRF > .5) { vec2 lo = vec2(512., 384.), tuv = (floor(ruv * lo) + .5) / lo; vec4 f = texture2D(tRF, tuv);
    if (f.a > .5 && texture2D(tRFD, tuv).x < texture2D(tRD, ruv).x + .00003) { float e = 0.;
      for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(2., 0.) : i == 1 ? vec2(-2., 0.) : i == 2 ? vec2(0., 2.) : vec2(0., -2.); if (texture2D(tRF, tuv + o / lo).a < .5) e = 1.; }
      refl = mix(f.rgb, uInkC, e); } }
  float F = clamp(mix(.03, 1., pow(1. - cs, uFp)) * uRefK, 0., 1.);
  float a5 = (uShK > 0. || uBlot > 0.) ? prj(vW) * smoothstep(uGate - 7., uGate + 7., vW.z) : 0., sp = smoothstep(.2, .8, a5), st = stripes(vW.xz), sh = max(st, sp * uShK);
  vec3 bot = mix(uBa, uBb, fbm(vW.xz * .06)) * (.9 + .2 * vn(vW.xz * .8)) * mix(.55, 1.15, smoothstep(.3, .68, fbm(vW.xz * .017 + 3.)));
  refl += uLc * (pow(max(dot(reflect(-V, vec3(0., 1., 0.)), uMd), 0.), 30.) * .16 + pow(max(dot(reflect(-V, vec3(0., 1., 0.)), uMd), 0.), 400.) * .2) * uGl;
  vec3 col = mix(bot * (uAm + uLc * (1. - sh)) * uBot + uDeep, refl, F);
  col *= 1. - max(uShM * st, .92 * sp * uShK) * F; col += refl * rg * .12 + uRgC * rg * uRg;
  if (uBlot > 0.) { vec4 q4 = uSM * vec4(vW, 1.); vec2 s2 = q4.xy * .5 + .5; float au = 0.;
    for (int i = 0; i < 8; i++) { float an = float(i) * .7854; vec2 dr = vec2(cos(an), sin(an)); au += texture2D(tSh, s2 + dr * .018).a + texture2D(tSh, s2 + dr * .045).a * .6; }
    col += uBlotC * (au / 12.8) * (1. - sp) * uBlot * .9; col = mix(col, vec3(.004, .002, .008), sp * uBlot); col += uBlotC * (smoothstep(.02, .2, a5) * (1. - smoothstep(.28, .6, a5)) * 1.7 + a5 * (1. - a5) * .5) * uBlot; }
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
     hk (kroken i tuppen). knopp: samlet over ryggen · vinger: serafen (to vinger opp, to ut, to ned; de seks strålene i koronaen er de samme) · grep: slått fram og ut ·
     samle: før et kast · strom: lagt bakover langs kroppen (dykket) · brol: slått helt ut. */
  const SHP = {
    knopp: T => [0.06 + 0.035 * T.gi, 0.16 - 0.05 * T.gi, 0.004, 0.02, 0.02, 0.02, 0, 0],
    vinger: T => [[0.66, 1.15, 1.6][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.30, 0.14, -0.02][T.gi], [-0.018, -0.004, 0.012][T.gi], [0.10, 0.12, 0.12][T.gi], 0.07, 0.12, 0, [-0.06, 0.16, 0.2][T.gi]],
    grep: T => [[0.42, 0.98, 1.52][T.gi], [0.95, 0.78, 0.6][T.gi], [0.03, 0.02, 0.0][T.gi], 0.06, 0.05, -0.1, 0, [0.3, 0.3, 0.3][T.gi]],
    samle: T => [[0.36, 0.7, 1.0][T.gi], [0.5, 0.32, 0.14][T.gi], 0.0, 0.05, 0.04, 0.28, 0, 0.1],
    strom: T => [[-0.2, -0.14, -0.08][T.gi] + (T.sg < 0 ? 0.03 : 0), [-1.32, -1.22, -1.12][T.gi], -0.008, 0.05, 0.09, -0.05, 1, 0],
    kamp: T => [[0.74, 1.26, 1.76][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.3, 0.16, 0.02][T.gi], [-0.027, -0.013, 0.002][T.gi], 0.09, 0.06, 0.04, 0, [-0.14, 0.0, 0.1][T.gi]],
    brol: T => [[0.78, 1.34, 1.88][T.gi] + (T.sg < 0 ? 0.05 : 0), [0.36, 0.2, 0.02][T.gi], [-0.034, -0.02, -0.006][T.gi], 0.08, 0.05, -0.04, 0, [-0.22, -0.16, -0.2][T.gi]] };
  const SV = { per: 7.4, lag: 0.33 };   /* sekunder per bølge (stor og tung), og faseforskyvningen mellom parene */
  /* Formen over tid for hver tentakel: [fra når, formen, hvor lenge overgangen varer]. Parene etter hverandre (A leder), høyre litt etter venstre. */
  const TL = T => { const d = 0.1 * T.gi + (T.sg < 0 ? 0.04 : 0); return [[-9, 'knopp', 0.01], [Q.OPEN + 1.6 * d, 'vinger', 1.5], [Q.ROLL[0] + 0.2 * T.gi - 0.05, 'grep', 0.16], [Q.S4 + 1.0 + d, 'vinger', 1.2], [Q.CRASH - 0.04 + d * 0.3, 'brol', 0.16, 'pang'], [Q.CRASH + 0.5 + d, 'vinger', 1.3, 'pang'], [Q.ACC - 0.16 + d * 0.5, 'brol', 0.32], [Q.ACC + 0.42 + d, 'vinger', 1.0],
    [Q.S7 + 0.02 + d * 0.5, 'samle', 0.28], [Q.DIVE + 0.1, 'strom', 0.22], [Q.S8 + 0.1 + d * 0.3, 'brol', 0.2], [Q.NAME + 0.3 + d, 'kamp', 1.6]]; };
  const tgtOf = (T, L) => t => { let cur = SHP[L[0][1]](T); for (const [t0, n, du, ky] of L) { if (ky && GM(ky)) continue; if (t < t0) break; const k = sm5((t - t0) / du), b = SHP[n](T); cur = cur.map((v, j) => mix(v, b[j], k)); } return cur; };
  /* Fjærene: roten, midten og tuppen av hver tentakel følger formen med hver sin fjær (tuppen tregest), så en endring renner ut som en pisk og slår litt forbi. */
  const FOL = TS.map(T => { const src = tgtOf(T, TL(T)); return [1.5, 1.02, 0.7].map(f => X.follow(src, { f: f * (1 - 0.05 * T.gi), z: 0.6, t0: Q.RISE - 1 })); });
  const tentPose = (o, T, q3, t, amp) => { const a0 = q3[0], ph = TAU * t / SV.per + T.gi * SV.lag * TAU + (T.sg < 0 ? 0.9 : 0), br = max(0, amp - 1) * 0.13 * sin(TAU * t / SV.per - T.gi * 0.9 + (T.sg < 0 ? 0.5 : 0)); add3(o, T.n(1), [-T.sg * (a0[0] + br), 0, 0]);   /* amp > 1: hele vifta puster (åpner og lukker seg sakte, parene etter hverandre) */
    for (let i = 2; i <= 12; i++) { const u = (i - 2) / 10, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u, q = a0.map((_, j) => w0 * q3[0][j] + w1 * q3[1][j] + w2 * q3[2][j]);
      const w = (0.45 + 0.55 * i / 12) * amp, a = 0.5 * i + T.k * 1.3 - ph, sk = a + 0.32 * sin(a), fl = q[6] * (0.25 + 0.75 * i / 12);
      const lat = q[2] + q[3] * w * sin(sk) + 0.05 * fl * sin(TAU * 1.9 * t + i * 0.9 + T.k * 1.7) + (i >= 9 ? q[7] * (i - 8) / 4 : 0), fwd = (i === 2 ? q[1] : 0) + q[4] * w * sin(0.5 * i + T.k * 0.7 + 1.7 - ph) + (i >= 10 ? q[5] : 0) + 0.04 * fl * sin(TAU * 2.3 * t + i * 1.2 + T.k);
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
    for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, j ? amp * 0.05 * sin(TAU * t / 7.3 - j * 0.7 + 1) : 0, 0.062 * amp * (1 + j * 0.4) * sin(TAU * t / 9.2 - 0.85 * (j + 1)) + 0.03 * amp * sin(TAU * t / 4.1 - 1.1 * j)]);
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
  const RISE = mkPath([[-16, -220], [-13, -70], [-8.5, -16], [-4.5, 0], [-1, HY * 0.55]].concat(UPCH, [[UN[0] + (UN[0] - UN1[0]) * 0.7, UN[1] + (UN[1] - UN1[1]) * 0.7]])), RX = RISE.sOf([-4.5, 0]), RS1 = RISE.sOf(UN);
  const T8 = Q.S8 - 0.07, riseS = t => t < T8 ? mix(RX - 60, RX - 5, sm5(seg(t, Q.S8 - 0.3, T8))) : RX - 5 + (RS1 - RX + 5) * spr(t - T8, 1.25, 0.66);
  const settle = t => sm5(seg(t, Q.S8 + 0.3, Q.S8 + 1.15));
  /* snuten i dykket (en ren funksjon av tiden), fulgt av kameraets sikte med en fjær */
  const nosAt = t => { const q = DIVE.at(diveS(max(t, Q.S7 - 0.2))); return [0, max(q[1], 0), FZ + q[0]]; }, NOSF = X.follow(nosAt, { f: 1.5, z: 1, t0: Q.S7 - 0.2 });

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
  const build = (K, T, nofig) => { const S = { scene: new T.Scene(), figs: [], T }, V3 = (a, b, c) => new T.Vector3(a, b, c), V4 = (a, b, c, d) => new T.Vector4(a, b, c, d);
    S.sh = K.rt(1024, 1024); S.lcam = new T.OrthographicCamera(-46, 46, 46, -46, 1, 900); S.rt = K.rt(640, 480); S.rt.depthTexture = new T.DepthTexture(640, 480); S.rtF = K.rt(512, 384, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); S.rtF.depthTexture = new T.DepthTexture(512, 384); S.rtF.depthTexture.minFilter = S.rtF.depthTexture.magFilter = T.NearestFilter; S.mcam = new T.PerspectiveCamera(40, 4 / 3, 0.3, 2600);
    /* felles lys for steinene (LU) og klippingen i speilbildet */
    S.LU = { uLd: K.uv(V3(...MD)), uLc: K.uv(V3(0.8, 0.88, 1.1)), uAm: K.uv(V3(0.07, 0.09, 0.15)), uRd: K.uv(V3(...MD)), uRc: K.uv(V3(0.2, 0.24, 0.34)), uClip: K.uv(0), tSh: K.uv(S.sh.texture), uSM: K.uv(new T.Matrix4()), uShK: K.uv(0) };
    const sky = o => { const u = { uTop: K.uv(K.u3('#02030a')), uMid: K.uv(K.u3('#0a1024')), uHor: K.uv(K.u3('#1a2540')), uMoonD: K.uv(V3(...MD)), uMoonC: K.uv(K.u3('#f2f6ff')), uGlowC: K.uv(K.u3('#9db4e8')), uCorC: K.uv(K.u3('#ffe9b0')), uCorC2: K.uv(K.u3('#ff5a8a')),
        uRidC: K.uv(K.u3('#070b18')), uMistC: K.uv(K.u3('#1c2742')), uMoonR: K.uv(0.062), uEcl: K.uv(0), uCor: K.uv(0), uStar: K.uv(1), uCloud: K.uv(1), uA: K.uv(1), uLit: K.uv(1), uRid: K.uv(1), uSway: K.uv(0.12), uBeam: K.uv(0) };
      if (o.b) { u.uTop.value.set(...K.hex('#0c0418')); u.uMid.value.set(...K.hex('#3c1250')); u.uHor.value.set(...K.hex('#b8405e')); u.uGlowC.value.set(...K.hex('#ffb070')); u.uRidC.value.set(...K.hex('#1c0a26')); u.uMistC.value.set(...K.hex('#d0607a')); u.uEcl.value = 1; u.uCor.value = 1; u.uStar.value = 0.5; u.uCloud.value = 0.7; u.uBeam.value = 0.22; }
      const m = new T.Mesh(new T.SphereGeometry(1, 64, 40), K.shader(VSD, SKYF, u, { side: T.BackSide, depthWrite: false, transparent: !!o.b })); m.scale.setScalar(o.r); m.frustumCulled = false; m.renderOrder = o.ro; m.U = u; S.scene.add(m); return m; };
    S.skyA = sky({ r: 2000, ro: -20 }); S.skyB = sky({ r: 1900, ro: -19, b: 1 });
    /* vannet */
    S.WU = { tR: K.uv(S.rt.texture), tRF: K.uv(S.rtF.texture), tRD: K.uv(S.rt.depthTexture), tRFD: K.uv(S.rtF.depthTexture), uRF: K.uv(0), uInkC: K.uv(K.u3('#07060d')), tSh: K.uv(S.sh.texture), uSM: S.LU.uSM, uShK: K.uv(0), uBot: K.uv(1), uShM: K.uv(0.5), uFp: K.uv(3.4), uBlot: K.uv(0), uRefK: K.uv(1), uGl: K.uv(1), uRg: K.uv(0), uGate: K.uv(-4000), uBa: K.uv(K.u3('#33405f')), uBb: K.uv(K.u3('#566488')), uLc: K.uv(V3(0.95, 1.0, 1.15)), uAm: K.uv(V3(0.06, 0.08, 0.15)),
      uDeep: K.uv(V3(0, 0, 0)), uMd: K.uv(V3(...MD)), uRgC: K.uv(V3(0.6, 0.7, 1)), uBlotC: K.uv(K.u3('#ff62c8')), uRing: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uSt: K.uv(Array.from({ length: NST }, () => V4(0, 0, 0, 0))), uSt2: K.uv(Array.from({ length: NST }, () => V4(0, 0, 0, 0))), uSt3: K.uv(Array.from({ length: NST }, () => V4(0, 0, 0, 0))) };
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
    S.fall = new T.Mesh(new T.PlaneGeometry(3.4, 15.2, 1, 1).translate(0, -7.6, 0), K.shader(VSD, FAF, S.FU, { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    S.fall.position.set(-29.5, 14.9, -78.5); S.fall.rotation.y = 0.45; S.fall.frustumCulled = false; S.fall.renderOrder = 4; S.GB.add(S.fall);
    /* dråpene som faller oppover når tyngden svikter (fra ro, og så fortere og fortere) */
    S.drops = K.pts(620, i => { const a = rnd(i, 1) * TAU, r = 3 + 60 * Math.sqrt(rnd(i, 2)); return { p: [cos(a) * r, 0.03, -18 + sin(a) * r * 1.2], v: [(rnd(i, 3) - 0.5) * 0.2, 0.06, (rnd(i, 4) - 0.5) * 0.2], b: 4.4 * rnd(i, 5), l: 6, z: 0.5 + rnd(i, 6) }; },
      { t0: Q.PULL - 0.2, g: -1.5, px: 30, c: ['#eef3ff', '#c4d2f6', '#93a8dc'], fade: 0.85, a: 0.9, add: 1 }); S.scene.add(S.drops);
    S.mist = K.pts(54, i => ({ p: [(rnd(i, 71) - 0.5) * 150, 0.6 + 1.6 * rnd(i, 72), 24 - 120 * rnd(i, 73)], v: [0.35 + 0.3 * rnd(i, 74), 0.01, 0.06 * (rnd(i, 75) - 0.5)], b: 30 * rnd(i, 76), l: 18 + 10 * rnd(i, 77), z: 3.5 + 3.5 * rnd(i, 78) }),
      { loop: 1, px: 420, c: ['#9fb0d8', '#8fa2cc', '#7f92c0'], fade: 0.45, a: 0.085, sz0: 0.35, sz1: 1, near: 9 }); S.scene.add(S.mist);
    /* figuren */
    if (nofig === 1) return S;
    const gl = K.model(MODEL); const g = S.gr = K.figure(gl, { id: 250 }); S.scene.add(g.root); S.figs.push(g); wings(K, T, g);
    return S; };
  /* VINGENE (Jazz 2.12: «det må se bra ut … spesielt med tentaklene»). Modellens tentakler er tynne, grå rør. Her blir de seks svarte blad:
     · formen: hvert ledd skaleres i bredden (i vifteplanet) og litt i tykkelsen, bredest en tredel ut og smalere mot kloa, og parene har ulik lengde (A lengst);
     · stoffet: trekantene som hører til tentaklene, får sitt eget materiale (samme tekstur, figurens piksler): nesten svart med fiolett skjær og kantlys, og en glo som
       vokser mot tuppen i tre harde trinn og pulserer utover (aAl = hvor langt ut på tentakelen punktet sitter); de røde klørne lyser selv. */
  const WPRO = u => 1 + 3.4 * Math.pow(sin(PI * min(1, u * 1.12 + 0.06)), 0.85) * (1 - 0.45 * u), WTH = u => 1 + 0.55 * sin(PI * u), WLEN = [1.22, 1.08, 0.94];
  const WPRO2 = u => 1 + 0.8 * (1 - sm5(seg(u, 0.5, 1))), WTH2 = WPRO2;   /* runde 2 (Jazz sitt bilde: «Tentaklene skal være sånn svarte»): runde og jevntykke, 1,8 ganger modellens rør, smalere mot kloa */
  const wings = (K, T, g) => { const thick = GM('tykk'); for (const Tn of TS) { let py = 1, pz = 1; for (let i = 1; i <= 12; i++) { const u = (i - 1) / 11, wy = (thick ? WPRO : WPRO2)(u), wz = (thick ? WTH : WTH2)(u), b = g.bones[Tn.n(i)]; if (!b) continue; b.scale.set(i === 1 ? WLEN[Tn.gi] : 1, wy / py, wz / pz); py = wy; pz = wz; } }
    const meshes = []; g.root.traverse(q => { if (q.isSkinnedMesh && q.geometry.index && !/Eye/.test(q.userData.mn || '')) meshes.push(q); });
    for (const q of meshes) { const geo = q.geometry, sk = q.skeleton, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = geo.attributes.position.count, al = new Float32Array(n), fe = new Uint8Array(n);
      const num = sk.bones.map(b => { const m = /Feeler[ABC](\d+)/.exec(b.name); return m ? +m[1] : 0; });
      for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let j = 0; j < 4; j++) { const k = num[si.getComponent(i, j)], ww = sw.getComponent(i, j); if (k) { a += ww * (k - 0.5) / 12; w += ww; } } fe[i] = w > 0.5 ? 1 : 0; al[i] = w > 0 ? a / w : 0; }
      geo.setAttribute('aAl', new T.BufferAttribute(al, 1));
      const ix = geo.index.array, A = [], B = []; for (let i = 0; i < ix.length; i += 3) (fe[ix[i]] + fe[ix[i + 1]] + fe[ix[i + 2]] >= 2 ? B : A).push(ix[i], ix[i + 1], ix[i + 2]);
      if (!B.length) continue; geo.setIndex(A.concat(B)); geo.clearGroups(); geo.addGroup(0, A.length, 0); geo.addGroup(A.length, B.length, 1);
      const om = q.material, tip = /BodyB/.test(q.userData.mn || ''), fm = K.figMat(om.uniforms.map.value, { id: 250, seamOn: 0 }); fm.uniforms.uOm.value.copy(om.uniforms.uOm.value); fm.uniforms.uOo.value.copy(om.uniforms.uOo.value);
      if (tip) fm.uniforms.uEmis.value = thick ? 0.9 : 0.55;
      else { fm.uniforms.uTip = K.uv(thick ? 1 : 0); fm.uniforms.uTipA = K.uv(0.42); fm.vertexShader = fm.vertexShader.replace('void main(){', 'attribute float aAl; varying float vAl;\nvoid main(){ vAl = aAl;'); if (fm.vertexShader.indexOf('vAl = aAl') < 0) throw new Error('487: vinge-VS');
        const mark = 'col = mix(col, uFlC, uFlK);'; if (fm.fragmentShader.indexOf(mark) < 0) throw new Error('487: vinge-FS');
        fm.fragmentShader = 'varying float vAl; uniform float uTip, uTipA;\n' + fm.fragmentShader.replace(mark, `{ vec3 dk = uTip > .5 ? mix(vec3(.035, .022, .07), vec3(.15, .09, .24), tn) : mix(vec3(.028, .028, .036), vec3(.19, .19, .22), tn); dk = mix(dk, uTip > .5 ? uRimC * (.5 + .5 * lum) : uRimC * .34 + .1, rim * uRimK * (uTip > .5 ? 1. : .55));
    float e = smoothstep(uTipA, .98, vAl + .035 * sin(vAl * 36. - uTime * 2.4)), st = floor(e * 3. + .5) / 3.; col = mix(dk, mix(vec3(.5, .02, .1), vec3(1., .22, .16), st), st * uTip); }
  ` + mark); fm.needsUpdate = true; }
      q.material = [om, fm]; g.mats['wing' + (tip ? 'T' : 'A') + meshes.indexOf(q)] = fm; } };
  /* Gravsteinene og søylene på plass. k = 0: de står (vår side, og alltid i speilet). k > 0: de svever og velter sakte (den andre siden). */
  const setGraves = (S, k, t, k2) => { k2 = k2 || 0; const d = S.dm; for (const m of [S.slab, S.obel]) { m.L.forEach((g, i) => { const f = k * (0.45 + 0.55 * rnd(g.i, 31)), up = f * (1.2 + 6.5 * rnd(g.i, 32) + 0.5 * sin(t * 0.5 + g.i)), a = f * (0.5 + 0.25 * sin(t * 0.21 + g.i * 1.7));
        d.position.set(g.x, -g.sk + up, g.z); d.rotation.set(g.lx + a * (rnd(g.i, 33) - 0.5) * 2.2, g.ry + a * 0.7, g.lz + a * (rnd(g.i, 34) - 0.5) * 2.2); d.scale.set(g.w, g.h * (g.ob ? 1.5 : 1), g.ob ? g.w : g.d); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }
    S.pil.forEach((g, j) => { const p = g.P; g.position.set(mix(p.x, p.b[0], k2), k * (3 + 0.4 * sin(t * 0.4 + j)) + k2 * (p.b[1] - 3), mix(p.z, p.b[2], k2)); g.rotation.z = g.rz + k * (j % 2 ? 0.2 : -0.16); g.rotation.x = k * 0.1 * (j - 1);
      g.dr.forEach((m, i) => { m.position.y = m.y0 + k * i * (0.5 + 0.35 * rnd(i, 51 + j)); m.position.x = k * (rnd(i, 61 + j) - 0.5) * 1.4; }); }); S.GA.updateMatrixWorld(true); };

  /* ---------- Skyggene som rører seg selv (stripene i vannets bunn) ----------
     Hver stripe: fot, retning (0 = mot oss, bort fra månen), lengde, bredde. Rykkene på opptakten (én søyle per slag, så alle), så dreier de mot månen (feil vei),
     slipper foten og glir ut over speilet mot punktet der formen stiger. */
  const STR = PIL.map((p, i) => ({ x: p.x, z: p.z, len: p.h * SL, w: p.r * 0.95, tw: [0.34, -0.42, 0.3][i], t0: Q.TW[i], all: [-0.2, 0.26, -0.3][i], k: i }))
    .concat(HERO.map((g, i) => ({ x: g.x, z: g.z, len: (g.h - g.sk) * SL, w: g.w * 0.5, tw: 0, t0: 99, all: (rnd(i, 41) < 0.5 ? -1 : 1) * (0.5 + 0.7 * rnd(i, 42)), k: i + 3 })));
  const stripeAt0 = (s, t) => { let a = s.tw * spr(t - s.t0, 3.2, 0.3) + s.all * spr(t - Q.TW[3], 2.8, 0.3);
    const cr = sm5(seg(t, Q.CREEP + 0.12 * (s.k % 5), Q.SLIP + 0.1 * (s.k % 4))), tgt = PI * (a >= 0 ? 1 : -1) + Math.atan2(-s.x * 0.5, 80) * (a >= 0 ? -1 : 1); a = mix(a, tgt, cr);
    const sl = seg(t, Q.SLIP + 0.07 * (s.k % 6), Q.SLIP + 2.3 + 0.05 * (s.k % 6)), go = sl * sl * sl, tx = mix(s.x, 0, go), tz = mix(s.z, FZ, go);
    return { x: tx, z: tz, a, len: s.len * (1 + 0.5 * cr) * (1 - 0.75 * go), w: s.w * (1 - 0.4 * go), k: 1 - sm5(seg(sl, 0.82, 1)) }; };
  /* Runde 2: skyggene er levende. Et rykk er et kort kast og en bølge som løper ut i tuppen; når de våkner, smalner de mot tuppen og slynger seg; de dreier mot månen hver i
     sin takt med tuppen hengende etter; og når de slipper, trekker de seg sammen og skyter ut over speilet som åler, i en bue. */
  const stripeAt = (s, t) => { if (GM('skygge')) return Object.assign({ bend: 0, wav: 0, ph: 0, tap: 0 }, stripeAt0(s, t));
    const j = rnd(s.k, 77), a1 = t - s.t0, a2 = t - Q.TW[3], side = s.x >= 0 ? 1 : -1; let a = s.tw * 0.6 * spr(a1, 2.6, 0.45) + s.all * 0.55 * spr(a2, 2.3, 0.45);
    let wav = (a1 > 0 ? 1.1 * Math.exp(-2.6 * a1) : 0) + (a2 > 0 ? (0.5 + 0.8 * j) * Math.exp(-1.6 * a2) : 0); const alive = sm5(seg(t, Q.TW[3], Q.CREEP + 0.6)), ph = 13 * max(a1, 0) + 11 * max(a2, 0) + 2.4 * max(0, t - Q.TW[3]) + s.k;
    wav += alive * (0.35 + 0.3 * j);
    const c0 = Q.CREEP + 0.9 * j, c1 = c0 + 1.25 + 0.7 * rnd(s.k, 78), ck = seg(t, c0, c1), cr = ck * ck * (3 - 2 * ck), tgt = PI * (a >= 0 ? 1 : -1) + Math.atan2(-s.x * 0.5, 80) * (a >= 0 ? -1 : 1), om = (tgt - a) * 6 * ck * (1 - ck) / (c1 - c0);
    a = mix(a, tgt, cr);
    const s0 = Q.SLIP + 0.5 * rnd(s.k, 79), sl = seg(t, s0, s0 + 2.0), coil = sm5(seg(sl, 0, 0.22)) * (1 - sm5(seg(sl, 0.22, 0.42))), go = Math.pow(max(0, (sl - 0.2) / 0.8), 2.6);
    return { x: mix(s.x, 0, go) + side * 7 * sin(PI * min(1, go * 1.4)) * (1 - go), z: mix(s.z, FZ, go), a: a + side * 0.25 * sin(PI * go), len: s.len * (1 + 0.5 * cr) * (1 - 0.4 * coil) * (1 + 1.6 * go * (1 - go)) * (1 - 0.7 * go * go), w: s.w * (1 - 0.3 * alive) * (1 - 0.35 * go),
      k: 1 - sm5(seg(sl, 0.85, 1)), bend: -0.13 * om + side * 0.05 * coil, wav: wav * (1 + 2.2 * go), ph, tap: 0.75 * alive }; };
  const setStripes = (S, t, on) => { const A = S.WU.uSt.value, B = S.WU.uSt2.value, Cc = S.WU.uSt3.value; for (let i = 0; i < NST; i++) { const s = STR[i]; if (!s || !on) { B[i].set(0, 0, 0, 0); continue; } const q = stripeAt(s, t); A[i].set(q.x, q.z, q.a, q.len); B[i].set(q.w, 0.94 * q.k * on, 0.05, 0); Cc[i].set(q.bend, q.wav, q.ph, q.tap); } };
  /* Ringene uten vind (bassen), og ringene der han går ned i og bryter opp av skyggen: [når, x, z, fart, styrke] */
  const RINGS = [[Q.BASS[0], 0, -46, 9, 1.2], [Q.BASS[1], -5, -20, 9, 1.4], [Q.BASS[2], 4, -3, 9, 1.6], [Q.CRASH, 0, FZ + 16, 46, 3.4], [Q.HITM - 0.45, 0, FZ + DUP, 26, 2.2]].concat([0.2, 0.5, 0.8].map(k => [Q.HITM + 0.12 + 0.8 * k, HOME[0] * k, mix(FZ + DUP, HOME[2], k), 12, 1.4]), [[Q.S8 - 0.05, HOME[0], HOME[2], 30, 2.6]]);
  const setRings = (S, t) => { const R = S.WU.uRing.value, L = RINGS.filter(q => t >= q[0] && t - q[0] < 4).slice(-4); let n = 0; for (const q of L) { const a = t - q[0]; R[n++].set(q[1], q[2], 0.4 + q[3] * a, q[4] * Math.exp(-a / 1.5) * min(1, a * 8)); } for (; n < 4; n++) R[n].set(0, 0, 0, 0); };

  /* ---------- Lyset på hver side ---------- */
  const lightA = (S, lit) => { const U = K.U(); U.uKey.value.set(MD[0], MD[1], MD[2]); U.uKeyC.value.setRGB(0.5 * lit, 0.56 * lit, 0.78 * lit); U.uShC.value.setRGB(0.03, 0.035, 0.07); U.uRim.value.set(MD[0], MD[1] + 0.25, MD[2]).normalize(); U.uRimK.value = 0.85; U.uRimC.value.setRGB(0.8, 0.86, 1); U.uGlow.value = 0;
    U.uFog.value.set(900, 2400, 0.6); U.uDisB.value = 0.5; U.uFogC.value.setRGB(0.08, 0.105, 0.19);
    const L = S.LU; L.uLd.value.set(MD[0], MD[1], MD[2]); L.uLc.value.set(0.8 * lit, 0.88 * lit, 1.1 * lit); L.uAm.value.set(0.07, 0.09, 0.15); L.uRd.value.set(MD[0], MD[1], MD[2]); L.uRc.value.set(0.5 * lit, 0.58 * lit, 0.8 * lit); };
  /* Den andre siden: gull fra koronaen bak, kaldt lys nedenfra (vår måne i speilgulvet), fiolett skygge. k: hvor mye av det figuren har (i speilbildet glir han over). */
  const lightB = (S, k) => { const U = K.U(), m = (a, b) => mix(a, b, k); U.uKey.value.set(m(MD[0], 0.12), m(MD[1], -0.55), m(MD[2], 0.82)).normalize(); U.uKeyC.value.setRGB(m(0.5, 0.66), m(0.56, 0.78), m(0.78, 1.0)); U.uShC.value.setRGB(m(0.03, 0.17), m(0.035, 0.07), m(0.07, 0.19));
    U.uRim.value.set(MD[0], MD[1] + 0.25, MD[2]).normalize(); U.uRimK.value = 0.9; U.uRimC.value.setRGB(m(0.8, 1.0), m(0.86, 0.82), m(1, 0.5)); U.uGlow.value = 0;
    if (k >= 1) { U.uFog.value.set(900, 2400, 0.7); U.uDisB.value = 1.4; U.uFogC.value.setRGB(0.42, 0.16, 0.3);
      const L = S.LU; L.uLd.value.set(MD[0], MD[1] + 0.3, MD[2]).normalize(); L.uLc.value.set(1.15, 0.86, 0.52); L.uAm.value.set(0.24, 0.12, 0.2); L.uRd.value.set(0, -1, 0.25).normalize(); L.uRc.value.set(0.26, 0.34, 0.56); } };

  /* ---------- Speilbildet: verden tegnet fra et speilet kamera (K.draw), og skyggen av ham sett fra et lys (K.snap) ---------- */
  const skyTo = (S, p) => { S.skyA.position.copy(p); S.skyB.position.copy(p); S.skyA.updateMatrixWorld(true); S.skyB.updateMatrixWorld(true); };
  const mirror = (S, c, vis) => { const m = S.mcam; m.fov = c[6]; m.updateProjectionMatrix(); m.position.set(c[0], -c[1], c[2]); m.up.set(0, 1, 0); m.lookAt(c[3], -c[4], c[5]); m.updateMatrixWorld(true);
    S.water.visible = false; S.drops.visible = false; S.LU.uClip.value = 1; skyTo(S, m.position); vis(1); K.draw(S.rt, S.scene, m, [0]); const fo = !!(S.figs.length && S.gr.root.visible); if (fo) K.draw(S.rtF, S.scene, m, [1]); S.WU.uRF.value = fo ? 1 : 0; S.LU.uClip.value = 0; S.water.visible = true; vis(0); skyTo(S, K.camPos()); };
  const cast = (S, fo, ld, sz, up, onlyW) => { const L = S.lcam; L.left = -sz; L.right = sz; L.top = sz; L.bottom = -sz; L.updateProjectionMatrix(); L.position.set(fo[0] + ld[0] * 300, fo[1] + ld[1] * 300, fo[2] + ld[2] * 300); L.up.set(...(up || [0, 1, 0])); L.lookAt(fo[0], fo[1], fo[2]); L.updateMatrixWorld(true);
    const v = S.gr.root.visible, bm = onlyW ? Object.keys(S.gr.mats).filter(k => !/^wing/.test(k)).map(k => S.gr.mats[k]) : [];   /* onlyW (runde 2): bare tentaklene kaster skygge, så skyggen blir seks fingre og ikke en bred kile */
    for (const m of bm) m.visible = false; S.gr.root.visible = true; K.snap(S.sh, S.scene, L, 1); S.gr.root.visible = v; for (const m of bm) m.visible = true; S.LU.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); };

  /* ---------- Skuespillet ---------- */
  /* Speilbildet glir over til den andre siden: på hvert slag i bassen tar formørkelsen en bit av månen der nede. */
  const dwK = t => c01(0.14 * sm5(seg(t, Q.RISE + 1, Q.S3)) + 0.16 * sm5(seg(t, Q.BASS[0], Q.BASS[0] + 0.5)) + 0.16 * sm5(seg(t, Q.BASS[1], Q.BASS[1] + 0.4)) + 0.16 * sm5(seg(t, Q.BASS[2], Q.BASS[2] + 0.4)) + 0.38 * sm5(seg(t, Q.S4, Q.CLAW + 1)));
  const eclK = t => 0.42 * sm5(seg(t, Q.BASS[0] - 0.03, Q.BASS[0] + 0.35)) + 0.3 * sm5(seg(t, Q.BASS[1] - 0.03, Q.BASS[1] + 0.3)) + 0.28 * sm5(seg(t, Q.BASS[2] - 0.03, Q.BASS[2] + 0.3));
  /* Lyset bak formen som kaster skyggen av armene inn over oss: det synker for hvert slag i virvelen, så skyggen gjør fem utfall mot oss. */
  const EL5 = [50, 36, 25, 17, 8.5], elAt = t => { if (!GM('skygge')) { let D = 14; const ad = [20, 28, 40, 60, 170]; for (let i = 0; i < 5; i++) D += ad[i] * sm5(seg(t, Q.ROLL[i] - 0.11, Q.ROLL[i] + 0.09)); D += 120 * sm5(seg(t, Q.S4 + 0.5, Q.PULL)); return Math.atan(34 / D); } let e = 64; for (let i = 0; i < 5; i++) e = mix(e, EL5[i], spr(t - Q.ROLL[i] + 0.04, 3.4, 0.62)); return mix(e, 6.5, sm5(seg(t, Q.S4 + 0.5, Q.PULL))) * RAD; };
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
      const nl = !GM('liv'), cj = nl && !GM('pang') ? Math.exp(-3 * (t - Q.CRASH)) * sin(8 * (t - Q.CRASH)) : 0; bodyIdle(o, t, live * (nl ? 1.7 : 1)); tents(o, t, nl ? mix(1, 1.9, live) : 1); add3(o, 'Spine3', [0, 0.07 * cj, 0]); add3(o, 'Neck', [0, -0.06 * cj, 0]);
      if (dv) { const p = toW([0, 0, FZ], 0, r.p); place(g, T, o, [p[0], p[1] + bob(t, live), p[2]], 0, r.pitch); }
      else if (nl) place(g, T, o, [1.6 * sin(TAU * t / 11), FY + 1.7 * bob(t, 1) + 2.4 * cj, FZ], 0.1 * sin(TAU * t / 13), HP.root + 0.03 * sin(TAU * t / SV.per - 0.6), 0.045 * sin(TAU * t / 9.4 + 1));
      else place(g, T, o, [0.8 * sin(TAU * t / 11), FY + bob(t, 1), FZ], 0.05 * sin(TAU * t / 13), HP.root + 0.014 * sin(TAU * t / SV.per - 0.6));
      const open = t >= Q.EYES - 0.04; g.eye(0, open ? 0 : 0.5, open ? 1 : 0); g.root.visible = true; S.eyeK = open ? 1 : 0;
    } else if (t < Q.S8 - 0.3) {   /* under speilet: bare skyggen hans raser mot kampplassen */
      const nl = !GM('liv'), kq = tt => sm5(seg(tt, Q.HITM, Q.S8 - 0.3)), pos = tt => { const k = kq(tt), w = nl ? 6.5 * sin(TAU * k * 1.25) * sin(PI * k) : 0, dx = HOME[0], dz = HOME[2] - FZ - DUP, L = Math.hypot(dx, dz); return [dx * k + w * dz / L, FZ + DUP + dz * k - w * dx / L]; };
      const p0 = pos(t), p1 = pos(t + 0.02), yaw = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 1e-4 ? Math.atan2(p1[0] - p0[0], p1[1] - p0[1]) : Math.atan2(HOME[0], HOME[2] - FZ - DUP);
      /* han svømmer under speilet: en slyngebølge fra hodet til halen (størst bakerst), i en svak sikksakk mot kampplassen */
      tents(o, t, 1); for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, 0, (nl ? 0.2 * (1 + 0.22 * j) : 0.12) * sin(TAU * 1.6 * t - j * 0.9)]); if (nl) for (let j = 0; j < FRONT.length - 1; j++) add3(o, FRONT[j][0], [0, 0, 0.09 * sin(TAU * 1.6 * t + 0.9 * (j + 1))]);
      place(g, T, o, [p0[0], -10.2, p0[1]], yaw, 0); g.eye(0, 0, 1); g.root.visible = true; S.eyeK = 0;
    } else {   /* opp av skyggen på kampplassen, og brølet */
      const oP = {}, oH = {}, r = onPath(oP, RISE, riseS(t)), ks = settle(t); putHold(oH, 1);
      for (const n of new Set(Object.keys(oP).concat(Object.keys(oH)))) { const j = BACK.findIndex(b => b[0] === n), k = settle(t - (j > 0 ? 0.09 * j : 0)), a = oP[n] || [0, 0, 0], b = oH[n] || [0, 0, 0]; o[n] = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
      const nl = !GM('liv'); live = sm5(seg(t, Q.S8 + 1.0, Q.S8 + 2.2)); bodyIdle(o, t, live * (nl ? 1.6 : 1)); tents(o, t, nl ? mix(1, 1.9, live) : 1);
      { const aw = t - Q.S8 - 0.3; if (aw > 0) { const e = 0.085 * Math.exp(-1.9 * aw) * sm5(aw / 0.15); for (let j = 0; j < FRONT.length - 2; j++) add3(o, FRONT[j][0], [0, 0, e * sin(TAU * 1.15 * aw - 0.7 * j)]); for (let j = 0; j < BACK.length; j++) add3(o, BACK[j][0], [0, 0, -e * 1.5 * sin(TAU * 1.15 * aw - 0.8 * (j + 1) - 0.6)]); } }
      /* brølet: kjeven først, hodet og nakken kastes fram og opp så ansiktet synes, brystet tar bøyen; holdet dirrer svakt */
      const off = 1 - sm5(seg(t, Q.NAME - 0.5, Q.NAME + 0.5)), up = sm5(seg(t, T8, T8 + 0.12)) * (1 - sm5(seg(t, Q.BANG - 0.1, Q.BANG + 0.06))), rk = spr(t - Q.BANG + 0.07, 2.2, 0.5) * off;
      const jw = sm5(seg(t, Q.ROAR - 0.06, Q.ROAR + 0.05)) * (1 - sm5(seg(t, Q.NAME - 0.45, Q.NAME + 0.1))), tr = rk * 0.012 * sin(TAU * 2.6 * t);
      add3(o, 'Jaw', [0, -1.05 * jw, 0]); add3(o, 'Head', [0, LOOK * sm5(seg(t, Q.BANG, Q.BANG + 0.4)) + 0.34 * up + (nl ? 0.3 : 0.2) * rk + tr, 0]); add3(o, 'Neck', [0, 0.22 * up + (nl ? 0.24 : 0.14) * rk + tr, 0]); add3(o, 'Spine5', [0, 0.1 * up - 0.05 * rk, 0]); add3(o, 'Spine4', [0, 0.06 * up - 0.06 * rk, 0]); add3(o, 'Spine3', [0, -0.05 * rk, 0]);
      const pw = mix(r.p[0], 0, ks) + (nl ? 3.2 * rk - 1.6 * up : 0), pv = mix(r.p[1], HY, ks), p = toW([HOME[0], 0, HOME[2]], RYAW, [pw, pv]);   /* kastet på smellet: hele kroppen fram mot din Pokémon, etter et lite tilbaketrekk i oppstigningen */
      place(g, T, o, [p[0] + (nl ? 1.4 * live * sin(TAU * t / 11) : 0), p[1] + (nl ? 1.6 : 1) * bob(t, live), p[2]], RYAW + (nl ? 0.08 * live * sin(TAU * t / 13) : 0), mix(r.pitch, HP.root, ks) + (nl ? 0.1 * up - 0.2 * rk : -0.04 * rk), nl ? 0.04 * live * sin(TAU * t / 9.4 + 1) : 0); g.eye(0, 0, 1); g.root.visible = true; S.eyeK = 1;
    }
    S.rw = t >= Q.ROAR ? 1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME) : 0;
    if (D && D.act) D.act(S, t, { o, place, tents, SHP, TS, putHold, add3 });
    if (D && D.mats && !S.matDump) { S.matDump = 1; g.root.traverse(q => { if (!q.isSkinnedMesh) return; const sk = q.skeleton, si = q.geometry.attributes.skinIndex, sw = q.geometry.attributes.skinWeight, pa = q.geometry.attributes.position, uv = q.geometry.attributes.uv; let fe = 0, u0 = 9, u1 = -9, v0 = 9, v1 = -9;
        for (let i = 0; i < pa.count; i++) { let b = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; b = si.getComponent(i, j); } } if (/Feeler/.test(sk.bones[b].name)) { fe++; u0 = Math.min(u0, uv.getX(i)); u1 = Math.max(u1, uv.getX(i)); v0 = Math.min(v0, uv.getY(i)); v1 = Math.max(v1, uv.getY(i)); } }
        const b1 = g.bones.LFeelerA1, b2 = g.bones.LFeelerA2; console.error('MAT ' + JSON.stringify({ mn: q.userData.mn, n: pa.count, feeler: fe, uv: [u0, u1, v0, v1], sc1: b1.scale.toArray(), p2: b2.position.toArray(), r1: g.rest.LFeelerA1, r2: g.rest.LFeelerA2 })); }); }
    if (D && D.eyes && !S.eyeDump) { S.eyeDump = 1; g.root.traverse(q => { if (!q.isSkinnedMesh || !/Eye/.test(q.userData.mn || '')) return; const sk = q.skeleton, ix = sk.bones.findIndex(b => /^Head/.test(b.name)), bi = sk.boneInverses[ix], pa = q.geometry.attributes.position, v = new T.Vector3(), L = [];
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(q.bindMatrix).applyMatrix4(bi); L.push([v.x, v.y, v.z]); }
        const mn = [0, 1, 2].map(j => Math.min(...L.map(p => p[j]))), mx = [0, 1, 2].map(j => Math.max(...L.map(p => p[j]))); console.error('EYE ' + JSON.stringify({ n: L.length, mn, mx, bone: sk.bones[ix].name })); }); } };

  /* ---------- Kameraene ---------- */
  /* Vår side: verden over flaten, og i speilet det som er på vei (formen, formørkelsen, den andre sidens himmel og øyer). */
  const camA = (S, c, t, o) => { o = o || {}; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; const A = S.skyA.U, W = S.WU, dw = S.dw || 0;
    setGraves(S, 0, t); S.skyA.visible = true; S.GA.visible = true; W.uBot.value = 1; W.uDeep.value.set(0, 0, 0); W.uFp.value = o.fp || 3.4; W.uRefK.value = 1; W.uBlot.value = 0; W.uShM.value = 0.55; W.uGl.value = 1; W.uRg.value = 0.3; W.uRgC.value.set(0.55, 0.66, 1);
    /* skyggen av armene (lyset bak formen synker) */
    const sk = sm5(seg(t, Q.ROLL[0] - 0.08, Q.ROLL[0] + 0.12)) * (1 - sm5(seg(t, Q.CLAW - 0.3, Q.CLAW + 0.3))); W.uShK.value = sk; S.LU.uShK.value = sk * (1 - sm5(seg(t, Q.S4 + 0.8, Q.CLAW - 0.5))); W.uGate.value = t < Q.S4 ? -4000 : mix(-140, 30, sm5(seg(t, Q.S4 + 0.25, Q.CLAW - 0.25)));
    if (sk > 0) { const el = elAt(t); cast(S, [0, 19, FZ], [0, sin(el), -cos(el)], 46, null, !GM('skygge')); }
    mirror(S, c, on => { if (on) { S.gr.root.visible = !!S.figOn; S.GB.visible = dw > 0.64; S.skyB.visible = dw > 0.002; S.skyB.U.uA.value = dw; A.uEcl.value = eclK(t); A.uCor.value = sm5(seg(t, Q.BASS[2], Q.BASS[2] + 0.8)) * (1 - dw);
        S.islM.uniforms.uHz.value = 1 - sm5(seg(dw, 0.64, 0.97)); S.islM.uniforms.uHzC.value.setRGB(0.5, 0.2, 0.34); lightB(S, dw * 0.999); }
      else { S.gr.root.visible = false; S.GB.visible = false; S.skyB.visible = false; A.uEcl.value = 0; A.uCor.value = 0; S.islM.uniforms.uHz.value = 0; lightA(S, S.lit); } });
    S.drops.visible = t > Q.PULL - 0.3; };
  /* Den andre siden: verden er hans, og speilgulvet viser stedet vi kom fra (gravplassen står, månen er hvit). Han har ikke noe speilbilde. */
  const camB = (S, c, t, o) => { o = o || {}; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; const W = S.WU, ar = !!o.ar, pang = !ar && !GM('pang'), ac = max(0, t - Q.CRASH), fl = ar ? 1 : pang ? spr(ac, 1.1, 0.5) : sm5(seg(t, Q.CRASH, Q.CRASH + 1.6)), g = S.figs.length ? S.gr : null;
    W.uBot.value = 0; W.uDeep.value.set(0.012, 0.005, 0.02); W.uFp.value = o.fp || 0.9; W.uRefK.value = 0.94; W.uGate.value = -4000; W.uGl.value = 0.12; W.uRg.value = 0.3 + (pang ? 1.0 * Math.exp(-1.6 * ac) : 0); if (!ar) S.skyB.U.uCor.value = 1 + (pang ? 1.6 * Math.exp(-2.4 * ac) : 0); W.uRgC.value.set(1, 0.38, 0.78); W.uShK.value = 0; W.uShM.value = 0; S.LU.uShK.value = 0; setStripes(S, t, 0);
    /* Shadow Force: skyggen hans er omrisset sett rett ovenfra. Han har ingen før øynene åpnes. */
    const bl = ar || !g ? 0 : sm5(seg(t, Q.EYES + 0.05, Q.EYES + 0.35)) * (1 - 0.6 * sm5(seg(t, Q.S8 + 0.5, Q.S8 + 1.6))); W.uBlot.value = bl;
    if (bl > 0) { const w = g.at('Spine2'); cast(S, [w.x, 0, w.z], [0, 1, 0], 50, [0, 0, -1]); }
    S.FU.uDir.value = o.up != null ? (o.up ? -1 : 1) : t < Q.FALL ? 1 : -1; S.FU.uA2.value = ar ? 1 : 1 - 0.7 * (1 - abs(1 - 2 * seg(t, Q.FALL - 0.45, Q.FALL + 0.45)));
    mirror(S, c, on => { if (on) { if (g) g.root.visible = false; S.GB.visible = false; S.skyB.visible = false; S.skyA.visible = true; S.skyA.U.uEcl.value = o.ecl || 0; S.skyA.U.uCor.value = (o.ecl || 0) * 0.8; S.skyA.U.uLit.value = 0.74; setGraves(S, 0, t); lightA(S, 1); }
      else { if (g) g.root.visible = true; S.GB.visible = true; S.skyB.visible = true; S.skyB.U.uA.value = 1; S.skyA.visible = false; S.islM.uniforms.uHz.value = 0; setGraves(S, fl * (o.lift || 1 + 0.8 * sm5(seg(t, Q.FALL, Q.FALL + 2.4))), t, ar ? 1 : sm5(seg(t, Q.CRASH + 0.5, Q.CRASH + 5.5))); lightB(S, 1); } });
    S.drops.visible = false; };
  const dcam = (c, t, sd, rig, amp) => { const D = dbg(); if (D && D.cam) return D.cam; return t == null ? c : X.liv(c, t, { fov: c[6], rig: rig || 'kran', seed: sd || 1, amp: amp == null ? 1 : amp }); };
  const post = (S, t) => { const D = dbg(); if (D && D.post) D.post(S, t); };
  const HEAD = S => S.gr.at('Head');
  const CB = [-16, 6.5, 4], CBT = [13, 19.5, -44];   /* kampens vinkel: han oppe til høyre, vendt mot venstre */
  const shots = [
    /* 1 Gravplassen under vann. Kranen glir inn; månen kommer fram, og skyggene blir lange. På opptakten rykker de, én per slag. */
    [0, (S, u, a, t) => { const k = sm5(seg(t, 0.2, 4.6)), d = seg(t, 0, Q.S2);
      camA(S, dcam([mix(-3.4, 2.2, k) , mix(1.5, 7.2, k) - 0.5 * d, mix(37, 31.5, k) - 2.2 * d, mix(-1.5, 0.5, k), mix(1.0, 4.4, k), mix(16, -30, k), mix(40, 47, k)], t, 3, 'kran'), t, { fp: mix(2.2, 4.2, k) }); S.post.fade = 1 - sm5(seg(t, 0.15, 1.15)); S.post.vig = 0.42; post(S, t); }],
    /* 2 Skyggene dreier feil vei, slipper og glir ut over speilet; kranen følger dem ned til vannflaten, og der de samles, stiger formen i speilbildet. */
    [Q.S2, (S, u, a, t) => { const k = sm5(seg(t, Q.S2, Q.OPEN + 0.6)); camA(S, dcam([mix(-7, 0, k), mix(9.5, 1.9, k), mix(26, 9, k), mix(-3, 0, k), mix(1.5, 1.9, k), mix(-14, -70, k), mix(50, 42, k)], t, 5, 'kran'), t, { fp: mix(4.2, 1.5, k) }); S.post.vig = 0.42; post(S, t); }],
    /* 3 Mellom gravsteinene: tre ringer uten vind, månen i speilet formørkes en bit per slag, og på virvelen gjør skyggen av armene fem utfall mot oss. */
    [Q.S3, (S, u, a, t) => { const k = seg(t, Q.S3, Q.S4); camA(S, dcam([mix(3.2, 2.6, k), mix(5.6, 5.0, k), mix(27, 24.5, k), 0.2, mix(1.2, 0.6, k), -16, 50], t, 7, 'kran'), t, { fp: 1.3 }); S.post.vig = 0.42;
      S.post.sh = X.hks(S, t, Q.BASS, 0.3, 0.5, 's') + X.hks(S, t, Q.ROLL, 0.16, 0.45, 's'); post(S, t); }],
    /* 4 Kortet: vannlinja midt i bildet, verden over og speilet under. Armene griper rammen (18,5), rykker (21,16) og snur bildet (fx under). */
    [Q.S4, (S, u, a, t) => { const k = seg(t, Q.S4, Q.CRASH); camA(S, dcam([0, 1.9, mix(9, 3, k), 0, 1.9, -112, 42], t, 9, 'stativ'), t, { fp: 1.3 }); S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.PULL, 0.5, 1.2, 's'); post(S, t); }],
    /* 5 Den andre siden. Første bilde av ham i sin egen verden: hel, stor og stille, foran den svarte månen. Fossen snur 28,0. */
    [Q.CRASH, (S, u, a, t) => { const k = sm5(seg(t, Q.CRASH, Q.S6 + 0.4)); camB(S, dcam([0, mix(1.9, 2.6, k), mix(3, -9, k), 0, mix(1.9, 12.5, sm5(seg(t, Q.CRASH, Q.CRASH + 2.4))), -112, mix(42, 45, k) + (GM('pang') ? 0 : 6 * Math.exp(-5 * a))], t, 11, 'kran'), t);
      S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.CRASH, 0.8, GM('pang') ? 2.4 : 3.8, 'e'); S.post.fl = GM('pang') ? 0.7 * hit(t, Q.CRASH, 0.1) : 0; S.post.flc = '#ffe6f0'; post(S, t); }],
    /* 6 Øynene (30,77), tett på */
    [Q.S6, (S, u, a, t) => { const h = S.hc6 || (S.hc6 = HEAD(S).clone()), k = seg(t, Q.S6, Q.S7); camB(S, dcam([h.x - 4.5 + k, h.y - 8.5, h.z + 24 - 2.2 * k, h.x, h.y + 0.6, h.z, 22], t, 13, 'stativ'), t); S.post.vig = 0.4; S.post.sh = X.hk(S, t, Q.EYES, 0.35, 1.1, 's'); post(S, t); }],
    /* 7 Shadow Force: han stuper i sin egen skygge, og skyggen raser mot kampplassen */
    [Q.S7, (S, u, a, t) => { const n = NOSF(t), k = sm5(seg(t, Q.S7, Q.HITM));
      camB(S, dcam([mix(-33, -30, k), mix(4.6, 5.6, k), mix(-36, -31, k), n[0], max(n[1], 1.5), n[2], 52], t, 15, 'kran'), t); S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.HITM - 0.45, 0.5, 1.4, 'e', [0, 0, FZ + DUP]); post(S, t); }],
    /* 7b Rett ovenfra: skyggen hans, svart med en lysende rand, raser over speilgulvet mot kampplassen, og klørne skjærer flaten som finner */
    [Q.HITM + 0.08, (S, u, a, t) => { const k = seg(t, Q.HITM, Q.S8); camB(S, dcam([mix(-8, 0, k), mix(60, 52, k), mix(-26, -18, k), mix(8, 19, k), 0, mix(-64, -50, k), 50], t, 17, 'kran'), t, { fp: 0.35 }); S.post.vig = 0.36; S.post.sh = X.rk(S, 0.35, 2.2); post(S, t); }],
    /* 8 Kampens vinkel: han bryter opp av skyggen og brøler, vendt mot din Pokémon */
    [Q.S8, (S, u, a, t) => { const nl = !GM('liv'), pk = nl ? spr(t - Q.BANG + 0.03, 2.2, 0.5) * (1 - 0.6 * sm5(seg(t, Q.BANG + 0.8, Q.BANG + 2.6))) : 0, r = sm5(seg(t, Q.S8, Q.S8 + 2.6)), d = 1 - 0.06 * r - 0.05 * pk + (nl ? 0.02 * sin(TAU * t / 15) : 0); camB(S, dcam([CBT[0] + (CB[0] - CBT[0]) * d, CBT[1] + (CB[1] - CBT[1]) * d, CBT[2] + (CB[2] - CBT[2]) * d, CBT[0], CBT[1], CBT[2], 50], t, 19, 'kran'), t);
      S.post.vig = 0.36; S.post.sh = X.hk(S, t, Q.S8, 0.7, 2.0, 'e', HOME) + X.hk(S, t, Q.ROAR, 1.2, 1.6, 'b', HOME) + X.hk(S, t, Q.BANG, 0.4, 1.3, 's'); S.post.fl = 0.5 * hit(t, Q.S8 - 0.02, 0.09); S.post.flc = '#f6e0ff';
      X.mouth(S, S.gr, Q.ROAR, t, 1.4); S.post.spd *= 0.22; S.post.spc = '#ff9ad0'; post(S, t); }]
  ];
  G3D.def('c3:487', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -SONG, mus: { seq: [['Interference', 0, [SONG, SONG + 0.7]]] },
    fig: 2, models: [MODEL], edge: null, env: { rim: '#cfd8ff', glow: '#000000', fog: '#141b30', glowH: 1, ink: '#07060d' }, make: (K, T) => build(K, T), act, shots });

  /* ---------- Gravlysene (2D-glød festet til verden) ----------
     Små, varme lys ved gravsteinene: det eneste varme i måneskinnet. Når skyggene slipper steinene, krymper de til blå glør; på bassen tennes de igjen, fiolette og
     for høye; på rykket slipper de veken og stiger. På den andre siden svever de som lyktemenn (Will-O-Wisp), mens speilgulvet fortsatt viser dem varme og i ro. */
  const CAN = GRV.filter((g, i) => i < 10 || (g.z > -30 && g.i % 4 === 0)).slice(0, 15).map((g, i) => ({ x: g.x + 0.25 * (i % 2 ? 1 : -1), z: g.z + 0.5, i }));
  const blobAt = (x, y, z, r0, col, a, core) => { const p = K.proj(x, y, z); if (!(p.z < 1) || p.x < -30 || p.x > 542) return; const cp = K.camPos(), d = max(2, Math.hypot(cp.x - x, cp.y - y, cp.z - z)), r = max(1.3, r0 / d * 46 / (C3F || 46));
    C.blob(p.x, p.y, r * 4.2, col, 0.42 * a, 1); C.blob(p.x, p.y, r * 1.5, col, 0.9 * a, 1); if (core) C.blob(p.x, p.y, r * 0.7, '#fff6e0', 0.95 * a, 1); };
  let C3F = 46;
  const candles = (S, t) => { const B = t >= Q.CRASH, lit = sm5(seg(t, 0.6, 2.4)); C3F = S.fov || 46;
    for (const c of CAN) { const fl = 1 + 0.13 * sin(t * 7.3 + c.i * 2.1) * sin(t * 3.1 + c.i), dl = 0.13 * c.i;
      if (B) { const k = sm5(seg(t, Q.CRASH, Q.CRASH + 1.5)), y = 2.5 + 6.5 * rnd(c.i, 91) + 0.6 * sin(t * 0.7 + c.i), x = c.x * 1.5 + 1.2 * sin(t * 0.31 + c.i * 1.3), z = c.z - 14 + 1.5 * cos(t * 0.27 + c.i);
        blobAt(x, y, z, 34 * fl, '#ff5ab4', 0.95 * k, 1); blobAt(c.x, -0.42, c.z, 22, '#ffa24a', 0.55, 0); continue; }
      const out = sm5(seg(t, Q.SLIP + dl, Q.SLIP + 0.5 + dl)), re = sm5(seg(t, Q.BASS[c.i % 3] - 0.02, Q.BASS[c.i % 3] + 0.22)), a = t - Q.PULL - 0.22 * (c.i % 5), up = a > 0 ? 0.75 * a * a : 0;
      const col = re > 0.5 ? '#ff5ab4' : out > 0.5 ? '#5a8cff' : '#ffa24a', sz = 26 * fl * (1 - 0.72 * out * (1 - re)) * (1 + 0.5 * re), y = 0.42 + 0.25 * re + up;
      blobAt(c.x, y, c.z, sz * 1.5, col, lit, out < 0.5 || re > 0.5); blobAt(c.x, -y, c.z, sz * 0.9, col, 0.5 * lit, 0); } };
  /* Øynene: lyset sitter i øyet selv (F.eye), og en liten, tett glød følger hodebenet (målt: øynene ligger 40 fram, ±18 til siden og 3,6 opp i hodets eget rom) og dempes når øyet vender bort. */
  const eyeGlow = (S, t) => { const k = S.eyeK || 0; if (k <= 0 || !S.gr.root.visible) return; const hb = S.gr.bones.Head, T = S.T, v = new T.Vector3(), c = new T.Vector3(), cp = K.camPos(), fl = 1 + 0.9 * hit(t, Q.EYES - 0.03, 0.3);
    c.set(20, 0, 3.6).applyMatrix4(hb.matrixWorld); for (const sg of [-1, 1]) { v.set(40, sg * 18, 3.6).applyMatrix4(hb.matrixWorld); const fx = v.x - c.x, fy = v.y - c.y, fz = v.z - c.z, dx = cp.x - v.x, dy = cp.y - v.y, dz = cp.z - v.z, d = Math.hypot(dx, dy, dz), face = c01(((fx * dx + fy * dy + fz * dz) / (Math.hypot(fx, fy, fz) * d) + 0.1) * 2.5);
      const p = K.proj(v.x, v.y, v.z); if (!(p.z < 1) || face <= 0 || v.y < 0.3) continue; const ppm = 384 / (2 * d * Math.tan((S.fov || 46) * RAD / 2)), r = max(1.8, 0.3 * ppm) * fl; C.blob(p.x, p.y, r * 2.4, '#ff1a2a', 0.42 * k * face, 1); C.blob(p.x, p.y, r, '#ff6a50', 0.55 * k * face, 1); } };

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
  /* Én arm = ett av vingebladene hans, sett utenfra: et svart blad med fiolett skjær, gullkant og glo i bånd mot tuppen (som i 3D), fra utsiden inn til rammen, der
     tuppen krummer seg over kanten og holder. k = hvor langt det er kommet (0–1). */
  const arm = (g, G, k, sc, t) => { if (k <= 0) return; const gx = G.x * sc, gy = G.y * sc, top = abs(G.y) > 190, nx = top ? 0 : Math.sign(G.x), ny = top ? Math.sign(G.y) : 0, tx = -ny, ty = nx;
    const ox = gx + nx * 270 + tx * 130 * G.bend, oy = gy + ny * 270 + ty * 130 * G.bend, mx = gx + nx * 100 - tx * 80 * G.bend, my = gy + ny * 100 - ty * 80 * G.bend, N = 30, P = [], wig = 6 * sin(t * 1.7 + G.i * 2.1), hk = sm5(seg(k, 0.86, 1));
    for (let i = 0; i <= N; i++) { const u0 = i / N, u = u0 * k, v = 1 - u; let x = v * v * ox + 2 * v * u * (mx + tx * wig) + u * u * gx, y = v * v * oy + 2 * v * u * (my + ty * wig) + u * u * gy;
      const cu = max(0, u0 - 0.8) / 0.2; x -= nx * 34 * cu * cu * hk; y -= ny * 34 * cu * cu * hk; x += tx * 10 * cu * hk * G.bend; y += ty * 10 * cu * hk * G.bend;   /* tuppen over kanten */
      P.push([x, y, (GM('tykk') ? 62 - 30 * u0 : 31 - 14 * u0) * Math.pow(max(0, 1 - Math.pow(u0, 5)), 0.6) + 1.5, u0]); }
    const side = s => P.map((p, i) => { const q = P[min(i + 1, N)], r = P[max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * p[2] * 0.5 * s, p[1] + dx / l * p[2] * 0.5 * s]; });
    const L = side(1), R = side(-1), quad = (a, b, c, d, col) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 0.8; g.strokeStyle = col; g.stroke(); };
    for (let i = 0; i < N; i++) { const u = P[i][3], pu = u + 0.03 * sin(u * 30 - t * 2.4), e = c01((pu - 0.5) / 0.46), st = floor(e * 3 + 0.5), band = st > 0 && floor(pu * 13) % 2 === 0;
      const tk = GM('tykk'), c1 = tk ? (band ? ['#7a0a1a', '#c0202a', '#ff4a34'][st - 1] : '#1c1034') : u > 0.9 ? '#c0202a' : '#30303a', c2 = tk ? (band ? ['#5a0614', '#96141e', '#d83222'][st - 1] : '#0b0616') : u > 0.9 ? '#96141e' : '#121218', m0 = [P[i][0], P[i][1]], m1 = [P[i + 1][0], P[i + 1][1]];
      quad(L[i], L[i + 1], m1, m0, c1); quad(m0, m1, R[i + 1], R[i], c2); }
    if (!GM('tykk')) return; g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#e0b860'; g.beginPath(); L.forEach((p, i) => { const k = min(0.45, 4.5 / max(1, P[i][2] * 0.5)), x = p[0] + (P[i][0] - p[0]) * k, y = p[1] + (P[i][1] - p[1]) * k; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); };
  /* Figurens stil for bladene (låst): alfa gjøres hard, hver piksel får nærmeste av bladets faste toner, og kanten blir blekk to bildepiksler inn (som figurens kontur). */
  const APAL = ['#30303a', '#121218', '#1c1034', '#0b0616', '#7a0a1a', '#c0202a', '#ff4a34', '#5a0614', '#96141e', '#d83222', '#e0b860'].map(h => K.hex(h).map(v => Math.round(v * 255)));
  let ac = null, ax = null; const armCv = () => { if (!ac) { ac = document.createElement('canvas'); ac.width = 512; ac.height = 384; ax = ac.getContext('2d', { willReadFrequently: true }); } return ax; };
  const armPix = () => { const im = ax.getImageData(0, 0, 512, 384), d = im.data, W = 512, H = 384, on = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) on[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = i * 4; if (!on[i]) { d[q + 3] = 0; continue; }
      const edge = x < 2 || y < 2 || x >= W - 2 || y >= H - 2 ? 0 : !(on[i - 1] && on[i + 1] && on[i - 2] && on[i + 2] && on[i - W] && on[i + W] && on[i - 2 * W] && on[i + 2 * W]);
      if (edge) { d[q] = 7; d[q + 1] = 6; d[q + 2] = 13; d[q + 3] = 255; continue; }
      let b = 0, bd = 1e9; for (let k = 0; k < APAL.length; k++) { const c = APAL[k], e = (d[q] - c[0]) ** 2 + (d[q + 1] - c[1]) ** 2 + (d[q + 2] - c[2]) ** 2; if (e < bd) { bd = e; b = k; } }
      d[q] = APAL[b][0]; d[q + 1] = APAL[b][1]; d[q + 2] = APAL[b][2]; d[q + 3] = 255; }
    ax.putImageData(im, 0, 0); };

  const turnDraw = (S, t) => { const tu = turnAt(t); if (!tu || ord('gklipp')) return; const g = C.g, src = grab(g), a = t - Q.CRASH;
    g.save(); g.fillStyle = '#05030a'; g.fillRect(0, 0, 512, 384); const gk = sm5(seg(t, Q.CLAW - 1, Q.PULL)); C.blob(256, 192, 420, '#b8306e', 0.75 * gk * (1 - tu.out), 1); C.blob(256, 192, 300, '#ffb070', 0.3 * gk * (1 - tu.out), 1);
    g.translate(256, 192); g.rotate(tu.ang); g.save(); g.scale(tu.sc, tu.sc); g.imageSmoothingEnabled = false; g.drawImage(src, -256, -192, 512, 384);   /* uten utjevning: figurens piksler står harde også mens bildet dreier */ g.lineWidth = 2; g.strokeStyle = '#1a0a22'; g.strokeRect(-256, -192, 512, 384); g.restore();
    for (const G of GRIP) { const kin = t - G.t, k = tu.B ? 1 - sm5(seg(a, 0.0, 0.3)) : Math.pow(c01(kin / 0.4), 2.0); G.k = k; }
    g.restore(); const x = armCv(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 512, 384); x.translate(256, 192); x.rotate(tu.ang); let any = 0; for (const G of GRIP) if (G.k > 0) { arm(x, G, G.k, tu.sc, t); any = 1; }
    if (any) { armPix(); g.save(); g.imageSmoothingEnabled = false; g.drawImage(ac, 0, 0, 512, 384); g.restore(); } };
  /* Smellet: gnister som kastes ut fra rammen i det bildet lander */
  const slamFx = (g, t) => { const a = t - Q.CRASH; if (a < 0 || a > 0.6 || GM('pang')) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 96; i++) { const th = rnd(i, 201) * TAU, sp = 520 + 700 * rnd(i, 202), L = 26 + 70 * rnd(i, 203), r0 = 150 + 60 * rnd(i, 204) + sp * a * (1 - 0.6 * a), cx = 256 + cos(th) * r0 * 1.25, cy = 192 + sin(th) * r0 * 0.95;
      g.strokeStyle = ['#fff0f8', '#ff7ad8', '#ffd070'][i % 3]; g.globalAlpha = c01((1 - a / 0.6) * (0.5 + 0.5 * rnd(i, 205))); g.lineWidth = 1.5 + 2 * rnd(i, 206); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + cos(th) * L * 1.25, cy + sin(th) * L * 0.95); g.stroke(); }
    g.restore(); };
  /* Skip-knappen (appens egen del) følger med rundt mens vi er på den andre siden, og smekker tilbake på siste slag. Bare mens filmen spilles i appen; alltid satt tilbake. */
  let flT = 0; const appFlip = t => { if (typeof document === 'undefined' || ord('gklipp')) return; const el = document.getElementById('lgiskip'); if (!el) return; const on = t >= Q.CRASH - 0.1 && t < Q.S8;
    if (on) { el.style.transition = 'transform .45s cubic-bezier(.3,1.5,.5,1)'; el.style.transform = 'rotate(180deg)'; clearTimeout(flT); flT = setTimeout(() => { el.style.transform = ''; }, 600); } else if (el.style.transform) el.style.transform = ''; };

  /* ---------- Lydene: plassholdere av pakkens lyder (dypere og lengre), mykt under låta. Det som mangler, står i work/raids3d/giratina/fable.md. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.gitw = k => { if (hasT()) { tone(74 - 6 * (k || 0), 0, 0.2, 0.07, 'sine', 40); noise(0, 0.05, 0.05, 1800, 500); } return [14]; };   /* en skygge rykker: et tørt knepp i steinen */
  X.snd.gicreep = () => { pks('Ominous Wind', 0.22, { rate: 0.6, len: 3.4, fade: 1.6 }); return [8, 60, 8]; };
  X.snd.girise = () => { pks('Night Shade', 0.24, { rate: 0.5, len: 2.8, fade: 1.3 }); if (hasT()) tone(44, 0, 2.4, 0.06, 'sine', 58); return [20, 80, 30]; };
  X.snd.giring = k => { pks('Water Pulse', 0.2 + 0.04 * (k || 0), { rate: 0.6, len: 1.3, fade: 0.7 }); if (hasT()) tone(50 - 4 * (k || 0), 0, 0.7, 0.1, 'sine', 34); return [30, 20, 30]; };
  X.snd.giarm = k => { pks('Shadow Claw', 0.16 + 0.035 * (k || 0), { rate: 0.66 + 0.05 * (k || 0), len: 0.45, fade: 0.2 }); return [16 + 4 * (k || 0)]; };
  X.snd.gigrip = k => { pks('Shadow Punch', 0.2, { rate: 0.62, len: 0.5, fade: 0.25 }); if (hasT()) tone(96 - 5 * (k || 0), 0, 0.14, 0.08, 'square', 52); return [40]; };
  X.snd.gipull = () => { pks('Gravity', 0.36, { rate: 0.7, len: 2.6, fade: 1.3 }); if (hasT()) tone(58, 0, 1.6, 0.14, 'sawtooth', 30); return [120, 40, 60]; };
  X.snd.giturn = () => { pks('Trick Room', 0.34, { rate: 0.8, len: 2.6, fade: 0.5 }); return [10, 40, 10, 40, 20, 40, 40, 40, 80]; };
  X.snd.gislam = () => { pks('Dark Pulse', 0.5, { rate: 0.8, len: 2.0, fade: 1.1 }); if (hasT()) { noise(0, 0.7, 0.2, 700, 60); tone(70, 0, 1.0, 0.24, 'sine', 28); } return [120, 40, 300]; };
  X.snd.gifall = () => { pks('Whirlpool', 0.16, { rate: 0.7, len: 2.2, fade: 1.2 }); return [10, 60, 10]; };
  X.snd.gieye = () => { pks('Hex', 0.4, { rate: 0.85, len: 1.1, fade: 0.6 }); if (hasT()) tone(1240, 0, 0.5, 0.03, 'sine', 620); return [60, 30, 120]; };
  X.snd.gidive = () => { pks('Shadow Force', 0.5, { len: 1.5, fade: 0.6 }); return [20, 40, 20, 40, 60]; };
  X.snd.gienter = () => { pks('Dive', 0.36, { rate: 0.7, len: 1.3, fade: 0.7 }); if (hasT()) tone(60, 0, 0.6, 0.16, 'sine', 30); return [90, 30, 40]; };
  X.snd.giburst = () => { pks('Shadow Sneak', 0.5, { rate: 0.7, len: 1.2, fade: 0.6 }); if (hasT()) { noise(0, 0.5, 0.18, 900, 80); tone(78, 0, 0.9, 0.22, 'sine', 30); } return [140, 40, 260]; };
  X.sfx.push('Ominous Wind', 'Night Shade', 'Water Pulse', 'Shadow Claw', 'Shadow Punch', 'Gravity', 'Trick Room', 'Dark Pulse', 'Whirlpool', 'Hex', 'Dive', 'Shadow Sneak');
  const CUES = Q.TW.map((b, i) => [b, 'gitw', i]).concat([[Q.CREEP, 'gicreep'], [Q.RISE, 'girise']], Q.BASS.map((b, i) => [b, 'giring', i]), Q.ROLL.map((b, i) => [b, 'giarm', i]), GRIP.map(g => [g.t + 0.3, 'gigrip', g.i]),
    [[Q.PULL, 'gipull'], [Q.TURN, 'giturn'], [Q.CRASH, 'gislam'], [Q.FALL, 'gifall'], [Q.EYES, 'gieye'], [Q.DIVE, 'gidive'], [Q.HITM - 0.45, 'gienter'], [Q.S8, 'giburst'], [Q.ROAR, 'cry']]);
  const SKIN = { bg: '#0a0612', top: '#ffd070', bot: '#5a1438', cap: '#ff7a9a', grad: ['#fff4d8', '#ffc85a', '#d0303c'], lv: '#ffe6c0', ink: [12, 6, 18] };
  X.reg('c3:487', { spid: 10007, skin: SKIN, cues: CUES, roar: () => Q.ROAR, back: () => { const g = C.g; g.fillStyle = '#02030a'; g.fillRect(0, 0, 512, 384); return null; },
    look(S, t, P, q) { const B = t >= Q.CRASH; P.bloom = B ? 0.4 : 0.24; P.bloomT = B ? 0.62 : 0.68; P.grade = B ? { con: 1.06, sat: 1.08 } : { con: 1.14, sat: 1.12 }; P.vig = q.vig == null ? 0.4 : q.vig; P.vigc = B ? '#0a0312' : '#01020a'; P.grain = 0.012;
      const a = t - Q.CRASH; if (a >= 0 && a < 1.3 && !GM('pang')) { P.rgb = 5 * Math.exp(-6 * a); P.bloom += 0.3 * Math.exp(-2 * a); const sk = P.shock || (P.shock = []);   /* smellet: tre trykkringer, fargesplitt og et klem som slipper */
        { const ph = a / 0.6; if (ph > 0 && ph < 1) sk.push({ x: 256, y: 150, r: 20 + ph * 430, w: 40, a: 28 * (1 - ph) }); }   /* én ring, og ikke noe hvitt blink: høyst tre blink i sekundet per felt */ P.bulge = { x: 256, y: 150, r: 280, a: -0.3 * hit(t, Q.CRASH, 0.22) }; } },
    /* navnet: speilvendt skrift som snus */
    over: (x, t, o) => { const a = t - Q.NAME; if (a < 0) return; const sx = -cos(PI * sm5(seg(a, 0.42, 0.72))); x.translate(128, 0); x.scale(abs(sx) < 0.04 ? 0.04 : sx, 1); x.translate(-128, 0); X.plate(x, a, Object.assign({}, o, { name: 'Giratina', skin: SKIN })); },
    fx(S, t, P, q) { if (!(t >= Q.S6 && t < Q.S7)) candles(S, t); if (t >= Q.CRASH) eyeGlow(S, t); turnDraw(S, t); slamFx(C.g, t); appFlip(t); } });
  /* ---------- Arenaen i kampen ('c3:487a'): den andre siden, der filmen sluttet. Samme kamera som filmens siste bilde: han oppe til høyre foran den svarte månen,
     speilgulvet under (det viser fortsatt gravplassen vi kom fra, med vår hvite måne nede til venstre, bak din Pokémon), øyene med hver sin «ned», gravsteinene som
     svever, og lyktemennene. Din Pokémon står på toppen av en søyle som fulgte med. Stedet lever i hans puls (7,4 s): koronaen puster. Når stedet slår til, slipper
     tyngden et øyeblikk (alt løftes og faller tilbake) og en ring går over speilet; i raseriet snur fossene, øyene tipper, og månen i speilet formørkes, så speilet
     også blir hans. Arten er Gen 5-bildet lyst av stedet: gull bakfra, kaldt nedenfra. Uten 3D: et enkelt bilde i 2D. ---------- */
  const AFOE = [377, 198], AMB = dirOf(31 * RAD, 11.5 * RAD), AMA = dirOf(13 * RAD, 13 * RAD);
  if (typeof ARENA !== 'undefined') ARENA.def(487, { yh: 150, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#0c0418'); gr.addColorStop(0.6, '#3c1250'); gr.addColorStop(1, '#b8405e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 150); g.fillStyle = '#07060f'; g.fillRect(0, 150, 512, 234);
      C.blob(318, 66, 150, '#ffb070', 0.5, 1); C.blob(318, 66, 70, '#ffe9b0', 0.8, 1); C.blob(318, 66, 30, '#04020a', 1, 0); C.blob(150, 250, 26, '#dfe8ff', 0.5, 1); C.blob(377, 206, 70, '#000000', 0.5, 0, 0.2); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.4, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Shadow Force']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(487, { home: [HOME[0], 0, HOME[2]], foe: AFOE, me: [190, 372], models: [], edge: null, env: { rim: '#ffd890', glow: '#000000', fog: '#6a2a4c', glowH: 1, ink: '#07060d' },
    cam: () => ({ fv: 50, cp: CB.slice(), kq: 0.11, tg: CBT.slice() }),
    place(K, T) { const S = build(K, T, 1); S.skyB.U.uMoonD.value.set(AMB[0], AMB[1], AMB[2]); S.skyA.U.uMoonD.value.set(AMA[0], AMA[1], AMA[2]); S.WU.uMd.value.set(AMA[0], AMA[1], AMA[2]); return S; },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: toppen av en søyle, som svever like over speilet */
      const d = new T.Mesh(new T.CylinderGeometry(2.7, 2.3, 1.1, 11, 1), S.pilM); d.position.set(m.x, -0.15, m.z); d.rotation.set(0.03, 0.4, -0.04); d.frustumCulled = false; S.scene.add(d); S.perch = d; S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT, rT } = st, pu = 0.5 + 0.5 * sin(TAU * t / SV.per), fa = fT < 98 ? fT : -1, lift = fa >= 0 ? max(0, sin(min(fa, 1.6) / 1.6 * PI)) * Math.exp(-max(0, fa - 0.6) * 0.8) : 0, h = o.hit, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.4) : 0;
      K.far(2600); const R = S.WU.uRing.value; R[0].set(0, 0, 0, 0); R[1].set(0, 0, 0, 0); R[2].set(0, 0, 0, 0); R[3].set(0, 0, 0, 0);
      if (h && h[2] >= 0 && h[2] < 3) R[0].set(h[0], h[1], 0.5 + 16 * h[2], 1.8 * Math.exp(-h[2] / 1.2));
      if (fa >= 0.45 && fa < 4) { const mg = S.meG || [0, 0, 0]; R[1].set(mix(mg[0], HOME[0], 0.45), mix(mg[2], HOME[2], 0.45), 0.5 + 24 * (fa - 0.45), 2.6 * Math.exp(-(fa - 0.45) / 1.3)); }
      const B = S.skyB.U; B.uCor.value = 1 + 0.12 * pu + 0.5 * fk + 0.7 * lift + 0.35 * p2; B.uSway.value = 0.12 + 0.2 * p2; X.lerpC(B.uCorC2, '#ff5a8a', '#ff2a1a', p2); X.lerpC(B.uHor, '#b8405e', '#c8301e', p2); X.lerpC(B.uMistC, '#d0607a', '#e04a2a', p2);
      S.isl.forEach((m, i) => { const q = ISL[i]; m.rotation.set(q[4] + p2 * 0.5 * sin(i * 2.1), q[5] + t * 0.004 * (i % 2 ? 1 : -1), q[6] + p2 * 0.6 * cos(i * 1.7) + 0.02 * sin(t * 0.2 + i)); m.position.y = q[1] + 1.2 * sin(t * 0.17 + i * 1.3) + 9 * lift * (i % 3 === 0 ? 1 : 0.4); });
      if (S.perch) S.perch.position.y = -0.15 + 0.05 * sin(t * 0.6);
      camB(S, [S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv], t, { ar: 1, up: p2 > 0.5, ecl: p2, lift: 1 + 2.2 * lift });
      S.pu = pu; S.fk = fk; S.liftK = lift; },
    scene(As, S3, sn, q) { const P = q.P, p2 = As.p2, pu = S3.pu || 0, fk = S3.fk || 0, lf = S3.liftK || 0, gold = C.blend('#ffd890', '#ff8a5a', p2), cold = C.blend('#9cc4ff', '#ff6a8a', p2);
      /* lyktemennene (bare over speilet foran ham), og lyset på figurene: gull fra koronaen bak, kaldt nedenfra fra vår måne i speilgulvet */
      C3F = 50; for (const c of CAN.slice(0, 9)) { const t = As.t, y = 2.5 + 6.5 * rnd(c.i, 91) + 0.6 * sin(t * 0.7 + c.i) + 3 * lf, x = c.x * 1.5 + 1.2 * sin(t * 0.31 + c.i * 1.3), z = c.z - 26 + 1.5 * cos(t * 0.27 + c.i); blobAt(x, y, z, 30 * (1 + 0.13 * sin(t * 7.3 + c.i * 2.1)), p2 > 0.5 ? '#ff5a3a' : '#ff5ab4', 0.9, 1); }
      C.lightSet({ amb: '#7a5a80', sat: 1, lift: '#0a0410', lights: [{ col: cold, a: 0.34 + 0.1 * pu, h: 0.42 }, { col: gold, a: 0.16 + 0.3 * fk + 0.3 * lf, h: 0.7 }], rim: [{ col: gold, dx: -0.7, dy: -0.8, a: 0.8 }, { col: cold, dx: 0.2, dy: 1, a: 0.3 }],
        me: { amb: '#8a6a8c', sat: 1, lights: [{ col: gold, a: 0.4, h: 0.6, top: 1 }, { col: cold, a: 0.25, h: 0.35 }], rim: [{ col: gold, dx: 0.6, dy: -0.8, a: 0.7 }] } });
      C.blob(As.foe[0] + 2, As.foe[1] + 10, 64 * As.fk, '#ff62c8', 0.3 + 0.2 * pu, 1, 0.16); C.contact(As.foe[0] + 2, As.foe[1] + 9, 58 * As.fk, { a: 0.95, col: '#020106', sy: 0.14 }); C.contact(As.me[0] + 22, As.me[1] - 3, 60 * As.mk, { a: 0.6, col: '#000000', sy: 0.18 });
      P.bloom = 0.4 + 0.12 * fk + 0.2 * lf; P.bloomT = 0.62; P.vig = 0.38; P.vigc = '#0a0312'; P.grain = 0.012; if (lf > 0.5) P.sh = (P.sh || 0) + 1.2 * lf; } });
})();
