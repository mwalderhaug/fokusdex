'use strict';
/* Fokusdex – Lugia i 3D (steg 4.1, bygget av Fable 1.–2.12 fra skisse D2 «Han som venter»). Hentes av G3C.load(249).
   'c3:249'  introen på Lugia's Song (filmens egen låt, filmens tid = låtas tid): minnet der tårnet brenner og en vind vi ikke ser legger flammene over (8,5 · 12,4 · 15,8),
             regnet kommer inn som en vegg på svellet (20,3) og slukker etasjene én og én ovenfra (23,4–26,0), røyken går med vinden over byen og ut over havet (28,6),
             til Whirl Islands og ned i den store virvelen (stupet på basslaget 37,0), ned gjennom hullet i havbunnen, og der sover han (første bilde 41,5). Virvelen
             når ned til ham (48,0) og strammes (54,2), øyet åpnes (59,2), han stiger (61,5), bryter flaten i hula (64,0), slår vingene ut (64,8) og brøler på toppen
             av svellet (66,0). Navnet 67,4. Låta går videre til spilleren trykker Continue; kamplåta kommer etter.
   'c3:249a' arenaen i kampen: hula der filmen sluttet (fossen bak ham, bassenget med virvelen under ham, månestrålen gjennom hullet i taket).
   Rekkefølgen og ordene til Jazz: work/raids3d/lugia/til_fable.md. Det som er bygget, reglene fra researchen og det som er åpent: work/raids3d/lugia/fable.md.
   1 enhet = 1 m. Lugia er 5,2 m høy (modellens hvilestilling). Tre steder i hver sin gruppe, aldri synlige samtidig:
     A  byen og havet: tårnet i (0, 12, 0) på en ås, byen foran (+z), havet bak (y = −2), virvelen i W0 = (420, −2, −2300), og under den nedstigningen til hullet i bunnen
     D  dypet: kammeret der han sover, gulvet i y = DY (rett under hula), med sjakta opp
     E  hula: bassenget i y = 0 med midten i origo, fossen i −z, hullet i taket oppe til høyre
   NØKLENE i G3D.alt[249] (det nye er standard; ordet gir skissens utgave for den delen, 'gammel' gir alle):
     gskygge  ingen skygge over skyene og byen når vinden kommer (skissen: «en vind vi ikke ser»); ny: en veldig skygge av vinger sveiper over i hvert vindkast
     gving    svevet som i skissen (vingene pendler mellom oppe og ute, ett slag per 2,4 s); ny: hele vingeslag med tyngde, og kroppen som løftes av hvert
     gbrol    brølet med hodet kastet bakover som i spillets klipp; ny: brystet tar bøyen, hodet høyst 15° bak og ansiktet mot linsa
     gsug     taren og lysene står i ro når virvelen strammes; ny: alt i kammeret suges mot ham før øyet åpnes
     stiv     bevegelsen slik Fable bygget den (v1: klippene rett på og blandet); ny (Opus 2.12, «Bevegelse etter Fable»): posemotoren med spillets nøkkelposer og fjærer
              per gruppe (hodet leder, spissene og halen sist), oppspillet før han skyter opp, vingene som dras opp av vannet, brølets nedslag med frosne bilder og løftet,
              og svevet i ring uten skjøter. 'svaak' gir Fables oppvåkning og sprang alene, 'shule' Fables flate, brøl og sveving alene.
   Live: &gammel=<ord>; verktøyene: PRE='G3D.alt={249:"<ord>"}'. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K, kf = K.kf || C.kf, GL = K.GLSL;
  const altv = () => String((G3D.alt && G3D.alt[249]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('gammel') || ord('g' + w);
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  /* et støt som stiger på «opp» sekunder og dør ut med halveringen «ned» (vindkastene, ringene) */
  /* Kampens kamera (hula sett fra din Pokémon, han oppe til høyre): X.arena dreier siktet til vannet under ham treffer AFOE i bildet; sikte() gjør det samme for filmens siste bilde. */
  const ACAM = { fv: 42, cp: [-7.5, 2.6, 17], kq: 0.02, tg: [-3.6, 6.2, -7] }, AFOE = [377, 300], AME = [190, 372];
  const stot = (t, a, opp, ned) => t < a ? 0 : t < a + opp ? sm5((t - a) / opp) : Math.exp(-(t - a - opp) / ned);

  /* ---------- Tidene i Lugia's Song (målt 23.11 og 1.12: første tone 2,07, frasene 8,5 · 12,4 · 15,8, svellet 20,3–28 med toppen 26–27, bunnen 36,7 og basslaget 37,0,
     melodien 37–63 med fraseslutt 41,5 · 48,0 · 54,2 · 61,5, svell nummer to 64–68 med toppen 65,5–66,9) ---------- */
  const Q = { inn: 2.0, v1: 8.5, v2: 12.4, v3: 15.8, regn: 20.3, naer: 23.0, sl0: 23.4, sl1: 26.0, vind: 28.6, hav: 31.5, stup: 37.0, hull: 39.6, dyp: 41.5, ned: 48.0, stram: 54.2,
    vaak: 59.2, stig: 61.5, hule: 63.0, flate: 64.0, ving: 64.8, brol: 66.0, navn: 67.4 };
  const LEN = Q.navn + 0.7;
  const BED = 'sfx/natur/lugia_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };   /* v3: lydsengen, når pakken har den */
  const W0 = [420, -2, -2300], SJO = -2, DY = -60, SBUNN = -54;   /* virvelen i havet, havflaten, gulvet i kammeret, og havbunnen under virvelen */
  const HOME = [1.6, 5.0, -7];                                  /* der han svever i hula (kroppens rot) */
  const MOON = (() => { const az = 12 * RAD, el = 11 * RAD; return [sin(az) * cos(el), sin(el), -cos(az) * cos(el)]; })();   /* månen over havet, sett fra byen */
  const HULL = [12.1, 46.8, -10.75], MAAL = [-1.5, 0, -9], MOONE = (() => { const d = [HULL[0] - MAAL[0], HULL[1] - MAAL[1], HULL[2] - MAAL[2]], l = Math.hypot(d[0], d[1], d[2]); return d.map(v => v / l); })();   /* hullet i taket, der strålen lander, og retningen mot månen i hula */

  /* ---------- Tårnet (Brass Tower, ni etasjer) ---------- */
  const TW = { y: 12, b: 1.4, fh: 4.3, w0: 13.4, dw: 0.8 }, twW = i => TW.w0 - TW.dw * i, twY = i => TW.y + TW.b + TW.fh * i, TTOP = twY(9) + 2.0;
  const tOut = i => Q.sl0 + (8 - i) * (Q.sl1 - Q.sl0) / 8;                                    /* når regnet slukker etasje i (øverst først) */
  const brenn = (t, i) => { const v = t < Q.regn ? 1 : mix(1, 0.82, sm5(seg(t, Q.regn + 1.6, Q.sl0))); return v * (1 - sm5(seg(t, tOut(i) - 0.12, tOut(i) + 0.42))); };
  const VIND = [0.9, -0.44];                                                                   /* vindens retning i byen (x, z): mot høyre og ut mot havet */
  const kast = t => stot(t, Q.v1 - 0.5, 0.7, 1.5) + 1.15 * stot(t, Q.v2 - 0.5, 0.7, 1.4) + 1.3 * stot(t, Q.v3 - 0.5, 0.7, 1.7) + 0.5 * stot(t, Q.regn - 0.2, 1.2, 3);
  /* v2: SLAGENE. Han henger i varmen foran tårnet og slår tre ganger for å slukke brannen (på frasene), hvert slag sterkere. Vinden når tårnet GDL sekunder etter slaget
     (lufta må fram), legger flammene over, og så blusser brannen opp verre enn før (vifta). Det tredje slaget blåser toppen av tårnet. SLG = [tid, styrke]. */
  const SLG = [[Q.v1, 1], [Q.v2, 1.4], [Q.v3, 2]], GDL = 0, TFALL = Q.v3 + GDL + 0.08, ROP = 18.7;   /* når toppen faller, og når han roper på regnet (fraseslutten) */
  const vkast = t => { let k = 0; for (const [a, v] of SLG) k += v * stot(t, a + GDL - 0.14, 0.26, 0.7); return k + 0.5 * stot(t, Q.regn - 0.2, 1.2, 3); };        /* vinden ved tårnet */
  const vifte = t => { let k = 1; for (const [a, v] of SLG) k += 0.2 * v * sm5(seg(t, a + GDL + 0.5, a + GDL + 2.2)); return k; };                                     /* brannen vokser etter hvert slag */
  const bluss = t => { let k = 0; for (const [a, v] of SLG) k += 0.5 * v * stot(t, a + GDL + 0.55, 0.5, 1.1); return k; };                                              /* blusset rett etter */
  const tOut2 = i => Q.sl0 + (7 - min(i, 7)) * (Q.sl1 - Q.sl0) / 7;                                                                                                   /* v2: åtte etasjer står igjen når regnet kommer */

  /* ---------- Skyggeleggerne ---------- */
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vec4 w = m * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Himmelen (en kule rundt kameraet): natt, skydekke som kan tetne (uSk.x), ildlyset under skyene mot tårnet (uSk.y), stjerner (uSk.z) og månen (uSk.w).
     uSh = skyggen som sveiper over skyene (asimut, bredde, styrke): noe stort går forbi mellom ilden og skyene. */
  const FS_HIM = `varying vec3 vO; uniform vec3 uMoon, uFd, uHz, uZn, uSh; uniform vec4 uSk; uniform float uHl;
${GL.COMMON}
void main(){ vec3 d = normalize(vO); float h = d.y, md = dot(d, uMoon);
  vec3 col = mix(uHz, uZn, smoothstep(-.04, .65, h));
  vec2 q = d.xz / (max(h, 0.) + .16);
  float c1 = fbm(q * 1.15 + vec2(uTime * .011, uTime * .004)), c2 = fbm(q * 3.2 - vec2(uTime * .018, 0.) + 5.), cc0 = c1 * .75 + c2 * .25;
  float dens = smoothstep(.66 - .52 * uSk.x, .92 - .46 * uSk.x, cc0) * smoothstep(-.03, .1, h);
  vec2 sp = d.xz / (abs(h) + .4) * 80.; float st = step(.9972, h21(floor(sp))) * smoothstep(.08, .4, h) * uSk.z;
  col += vec3(.75, .82, 1.) * st * (1. - dens);
  float disc = smoothstep(.99975, .99986, md), halo = pow(max(md, 0.), 90.) * .4 + pow(max(md, 0.), 10.) * .12;
  if (uHl < .5) { vec3 m1 = normalize(cross(uMoon, vec3(0., 1., 0.))), m2 = cross(m1, uMoon); vec2 mq = vec2(dot(d, m1), dot(d, m2)) / .0225; float mr = length(mq);
    float wis = smoothstep(.45, .8, fbm(vec2(q.x * .5 + uTime * .012, q.y * 2.4))) * smoothstep(.02, .2, h);
    disc = smoothstep(1., .93, mr) * (.62 + .5 * smoothstep(.3, .7, fbm(mq * 1.7 + 3.))) * (1. - .3 * mr * mr) * (1. - .55 * wis);
    halo = pow(max(md, 0.), 700.) * .3 + pow(max(md, 0.), 60.) * .1 + wis * pow(max(md, 0.), 14.) * .3; }
  col += vec3(.8, .88, 1.) * (disc * 1.3 + halo) * uSk.w * (1. - dens * .93);
  vec3 cc = vec3(.035, .045, .075) + vec3(.22, .28, .38) * pow(max(md, 0.), 5.) * .7 * uSk.w;
  cc += vec3(.3, .38, .5) * smoothstep(.2, 0., abs(cc0 - (.79 - .49 * uSk.x))) * pow(max(md, 0.), 3.) * .5 * uSk.w;
  float az = atan(d.x, -d.z), fa = max(dot(d, normalize(uFd)), 0.);
  float sh = uSh.z * exp(-pow((az - uSh.x) / uSh.y, 2.)) * smoothstep(.5, .06, h) * (.75 + .25 * sin(az * 23. + h * 31.));
  vec3 fire = vec3(1., .4, .09) * uSk.y * (pow(fa, 420.) * 1.1 * uHl + pow(fa, 60.) * .5 * (.5 + .7 * c2) * mix(.45, 1., uHl) + pow(fa, 9.) * .1 + pow(fa, 5.) * (.1 + .3 * c1 * c1) * (1. - uHl)) * (1. - .85 * sh);
  col = mix(col, cc, dens); col += fire * (.3 + .7 * dens);
  col = mix(col, uFogC, smoothstep(.1, -.02, h) * .8);
  gl_FragColor = vec4(col, 1.); }`;
  /* Tårnet: mørkt tre og skifertak. Etasjen leses av høyden, og uBurn[9] sier hvor mye hver brenner: vinduene lyser, veggene og takets underside får ildlys fra egen
     etasje og den under. Slukket: vått og forkullet, med glør i vinduene som dør (uTw.w). uTw = (gulvet i første etasje, etasjehøyden, vått 0–1, glør 0–1). */
  const FS_TRN = `varying vec3 vW, vN; uniform float uBurn[10], uTw2; uniform vec4 uTw;
${GL.COMMON}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N;
  float fy = (vW.y - uTw.x) / uTw.y, ff = fract(fy); int fi = int(clamp(floor(fy), 0., 8.));
  float b = fy < 0. ? uBurn[0] * .5 : uBurn[fi], bl = uBurn[fi > 0 ? fi - 1 : 0], roof = smoothstep(.25, .5, N.y), wall = 1. - smoothstep(.2, .45, abs(N.y)), under = smoothstep(-.3, -.6, N.y);
  vec2 tp = abs(N.x) > abs(N.z) ? vW.zy : vW.xy;
  float pl = .78 + .22 * vn(vec2(tp.x * 2.4, tp.y * .35)), til = .8 + .2 * step(.5, fract(dot(vW.xz, vec2(.9, .9)) * .8 + vW.y * 1.7));
  vec3 base = mix(vec3(.2, .09, .055) * pl, vec3(.06, .062, .08) * til, roof);
  vec3 col = base * (uShC + uKeyC * max(dot(N, uKey), 0.));
  float fl = .7 + .3 * vn(vec2(uTime * 1.6 + float(fi) * 3.7, tp.x * .3));
  float wx = fract(tp.x * .46 + .5), win = step(.14, wx) * step(wx, .86) * step(.1, ff) * step(ff, .52) * wall * step(0., fy), bar = step(.08, abs(fract(wx * 2.) - .5));
  vec3 hot = mix(vec3(1., .34, .05), vec3(1., .8, .34), fl);
  col = mix(col, hot * (.85 + .5 * fl) * bar + vec3(.2, .03, 0.) * (1. - bar), win * smoothstep(0., .25, b));
  col += vec3(.75, .12, .02) * win * bar * (1. - smoothstep(0., .25, b)) * uTw.w * (.5 + .5 * fl);
  float lit = b * (.5 + .5 * (1. - ff)) * wall + bl * under * 1.2 + b * roof * .22;
  col += (base + .02) * vec3(3.4, 1.3, .34) * lit * (.65 + .35 * fl) * (1. - win) * uTw2;
  float wet = uTw.z * (1. - b); col *= 1. - .4 * wet * (1. - roof * .5);
  col += uKeyC * pow(max(dot(reflect(-V, N), uKey), 0.), 20.) * wet * .6 + uRimC * pow(1. - max(dot(N, V), 0.), 3.) * (.1 + .6 * wet);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Flammene: kort som vender mot kameraet, to per etasje. Rolig bevegelse og skarp silhuett i fire harde toner (ild_royk.md 27: høy frekvens i formen, ikke i tiden);
     etasjene er 7–13 m brede, så de pulserer rundt 0,5 Hz (ild_royk.md 1). Vinden legger dem over (uLean), og de krymper og rødner når etasjen slukner. */
  const VS_FLM = `attribute vec4 aC, aD, aE; varying vec2 vQ; varying float vB, vSd, vBr, vSp; uniform float uBurn[10], uFan; uniform vec3 uLean;
void main(){ int fi = int(aC.w + .5); float b = uBurn[fi]; vB = b; vSd = aD.z; vBr = aE.z; vSp = aE.y;
  vec3 c = (modelMatrix * vec4(aC.xyz, 1.)).xyz, toC = normalize(vec3(cameraPosition.x - c.x, 0., cameraPosition.z - c.z)), rt = vec3(toC.z, 0., -toC.x);
  c += toC * aD.w + rt * aE.x; float yy = position.y + .5, lz = min(uLean.z, 1.), hh = aD.y * (.25 + .75 * b) * uFan * (1. - .55 * lz * aE.w);
  vec3 w = c + rt * position.x * aD.x * (1. + .5 * lz) + vec3(0., yy * hh, 0.); w.xz += uLean.xy * lz * pow(yy, 1.5) * aD.y * .6 * aE.w;
  vQ = vec2(position.x * 2., yy); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); if (b < .012) gl_Position = vec4(2., 2., 2., 1.); }`;
  /* v2: en TUNGE per kort (ild_royk.md 27: formen har detaljene, tiden er rolig). Den smalner mot en spiss, svaier, har mørke gap der støyen er lav, og flak som slipper
     ved kanten. Fire harde toner, mørkerød kant. vSp = hvor fort mønsteret stiger (store flammer saktere). */
  const FS_FLM = `varying vec2 vQ; varying float vB, vSd, vBr, vSp;
${GL.COMMON}
void main(){ float t = uTime * vSp; vec2 q = vQ;
  float sway = (vn(vec2(vSd * 13., t * .5 + q.y * 1.2)) - .5) * .7 * q.y, x = q.x - sway, w = pow(max(1. - q.y, 0.), .5) * (.8 + .2 * vn(vec2(vSd * 5., t * .3))) * (.45 + .55 * smoothstep(0., .3, q.y));
  float n = fbm(vec2(x * 2.3 + vSd * 9., q.y * 2.4 - t)), n2 = vn(vec2(x * 5.5 + vSd * 3., q.y * 5. - t * 1.9));
  float I = max(1. - abs(x) / max(w, .02), -.55) * 1.05 + (n - .5) * 1.8 + (n2 - .5) * .6 - q.y * .3;
  I *= smoothstep(0., .06, q.y) * smoothstep(1., .9, abs(q.x)); if (I < .02) discard;
  vec3 c = I < .3 ? vec3(.42, .05, .01) : I < .7 ? vec3(.88, .24, .03) : I < 1.25 ? vec3(1., .54, .09) : vec3(1., .84, .4);
  float a = I < .3 ? .62 : .97; c *= (.55 + .45 * vB) * vBr;
  gl_FragColor = vec4(c * a, a); }`;
  /* v2: RØYKSØYLA. Ett stort kort over tårnet som vender mot kameraet: en søyle som bøyer av med vinden, ruller oppover i klumper (mørk kjerne, ujevn kant) og lyses
     nedenfra av brannen. uPm = (helling mot høyre i bildet, lyset fra brannen, vindkastet som river i den, kaldt lys fra månen), uPg = (tettheten, hvor blek den er, 0, 0). */
  const VS_ROK = `varying vec2 vQ; varying vec3 vW; uniform vec3 uRb; uniform vec2 uRs;
void main(){ vec3 toC = normalize(vec3(cameraPosition.x - uRb.x, 0., cameraPosition.z - uRb.z)), rt = vec3(toC.z, 0., -toC.x);
  vec3 w = uRb + rt * position.x * uRs.x + vec3(0., position.y * uRs.y, 0.); vQ = vec2(position.x * 2., position.y); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_ROK = `varying vec2 vQ; varying vec3 vW; uniform vec4 uPm, uPg;
${GL.COMMON}
void main(){ float y = vQ.y, t = uTime;
  float lean = uPm.x * (pow(y, 1.4) * 1.5 + y * .2) + uPm.z * .5 * y * (1. - y) * 2.;
  float mea = (vn(vec2(y * 2.2 - t * .12, 3.)) - .5) * .32 * y;
  float x = vQ.x - lean - mea, hw = .06 + .3 * pow(y, .8) + uPm.z * .12 * y, u = x / hw;
  vec2 p = vec2(u * 1.25 - uPm.z * y * 1.5, y * 7. / (1. + y * 1.5) - t * .42);
  float n = fbm(p + fbm(p * .6 + 3.) * .9), n2 = vn(p * 3.1 + vec2(0., -t * .3));
  float d = (1. - u * u) * 1.1 + (n - .5) * 1.5 + (n2 - .5) * .35;
  float a = smoothstep(.1, .55, d) * smoothstep(0., .035, y) * (1. - smoothstep(.7, 1., y)) * uPg.x;
  if (a < .004) discard;
  float under = exp(-y * 12.) * (.3 + 1.2 * smoothstep(.4, .9, n)) + exp(-y * 3.5) * .09 * smoothstep(.45, .95, n);
  vec3 col = mix(vec3(.02, .022, .032), vec3(.065, .058, .066), smoothstep(.3, .9, n2));
  col = mix(col, vec3(.3, .34, .42) * (.5 + .6 * n2), uPg.y);
  col += vec3(1., .34, .06) * under * uPm.y * (.3 + .7 * smoothstep(.2, 1., d));
  col += uKeyC * .9 * smoothstep(.1, .45, d) * (1. - smoothstep(.45, .95, d)) * uPm.w;
  a *= 1. - fogK(vW) * .6;
  gl_FragColor = vec4(col * a, a); }`;
  /* Byen, åsen, trærne og bakken: mørke flater med ildlys fra tårnet (uBy.x, faller med avstanden fra uFp) og månen, og blanke tak der regnet har vært (uBy.y, bak
     fronten uBy.z). uBy.w = skyggen som sveiper over (x-plassen i verden; bredden 60 m), uBs = hvor sterk den er. */
  const FS_BY = `varying vec3 vW, vN; uniform vec4 uBy, uVa; uniform vec3 uFp, uBa, uBb, uVp; uniform float uBs, uGn;
${GL.COMMON}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N; float roof = smoothstep(.2, .45, N.y);
  vec3 base = mix(uBa, uBb, roof) * (.8 + .4 * h21(floor(vW.xz * .11)));
  vec3 col = base * (uShC * 1.4 + uKeyC * max(dot(N, uKey), 0.));
  vec3 Lv = uFp - vW; float dl = length(Lv); vec3 L = Lv / dl;
  float sk = 1. - uBs * exp(-pow((vW.x - uBy.w + vW.z * .35) / 60., 2.));
  /* v2: skyggen av HAM. Lyset er brannen (uFp) og han henger i uVp: strålen fra brannen til dette punktet krysser planet hans, og der leses omrisset (kroppen og to vinger
     som løftes og senkes, uVa.z = tan av vingevinkelen; uVa.xy = vingenes akse i verden, uVa.w = styrken). Halvskyggen vokser med avstanden. */
  if (uVa.w > 0.) { vec3 n0 = normalize(uVp - uFp); float sd = dot(vW - uFp, n0), sb = dot(uVp - uFp, n0);
    if (sd > sb + 1.) { vec3 Qp = uFp + (vW - uFp) * (sb / sd) - uVp, ax = vec3(uVa.x, 0., uVa.y), up2 = cross(ax, n0); float la = dot(Qp, ax), lv = dot(Qp, up2), al = abs(la), pen = .45 + 1.3 * (1. - sb / sd);
      float wing = (1. - smoothstep(0., pen, abs(lv - 3. - max(al - .4, 0.) * uVa.z) - mix(.65, .28, al / 4.05))) * (1. - smoothstep(4.05, 4.05 + pen, al));
      float body = 1. - smoothstep(0., pen, (length(vec2(la / .85, (lv - 2.3) / 2.2)) - 1.) * 1.4);
      sk *= 1. - uVa.w * clamp(max(wing, body), 0., 1.); } }
  col += (base * 3. + .045) * vec3(1., .42, .12) * uBy.x * max(dot(N, L), 0.) * 14000. / (dl * dl + 6000.) * sk;
  float wet = uBy.y * smoothstep(uBy.z + 14., uBy.z - 14., vW.x);
  col *= 1. - .3 * wet; col += uKeyC * pow(max(dot(reflect(-V, N), uKey), 0.), 12.) * wet * roof * 1.6 * uGn; col += (uKeyC * .7 + vec3(1., .5, .15) * uBy.x * .5 * sk) * pow(max(dot(reflect(-V, N), normalize(L + vec3(0., .5, 0.))), 0.), 22.) * wet * roof;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Regnet: en flate foran linsa. Strekene ligger i tre lag, og fronten er en vegg i verden (x < uRn.y i tårnets plan, z = uRc.x), så regnet kommer inn fra venstre
     som en vegg med en tett, lys kant, og sløret bak fronten tar kontrasten fra byen. uRn = (styrke, frontens x, helling, slør). */
  const FS_REGN = `varying vec3 vW; varying vec2 vUv; uniform vec4 uRn; uniform vec3 uRc;
${GL.COMMON}
float strek(vec2 uv, float n, float sp, float len, float sd){ uv.x += uv.y * uRn.z; float gx = uv.x * n, id = floor(gx), r = h21(vec2(id, sd)), y = fract(uv.y * (1.1 + r) + r * 13. + uTime * sp * (.8 + .5 * r));
  return smoothstep(len, 0., y) * smoothstep(.3, .08, abs(fract(gx) - .5)) * step(.3, r); }
void main(){ vec3 d = normalize(vW - cameraPosition); float tz = (uRc.x - cameraPosition.z) / min(d.z, -1e-3); vec3 p = cameraPosition + d * tz;
  float nz = (fbm(vec2(p.y * .02 + 3., uTime * .15)) - .5) * 20., m = smoothstep(uRn.y + 9., uRn.y - 9., p.x + nz), edge = exp(-pow((p.x + nz - uRn.y) / 11., 2.));
  float s = strek(vUv, 70., 2.6, .5, 1.) * .5 + strek(vUv * 1.7 + 3., 70., 2., .4, 2.) * .32 + strek(vUv * 2.9 + 7., 70., 1.5, .35, 3.) * .2;
  float a = s * (m + edge * .6) * uRn.x, veil = (m * .3 + edge * .4) * uRn.w * uRn.x;
  gl_FragColor = vec4(vec3(.62, .7, .82) * a + vec3(.1, .13, .18) * veil, min(1., a * .6 + veil)); }`;
  /* Havet med virvelen (en skive med tette ringer i midten, sentrert i W0). Høyden: trakten (uVv.x dyp, uVv.y bred), spiralarmer som går mot klokka sett ovenfra, og
     dønning. Lyset: mørkt hav, himmelen speilet langs flaten, månens glitter, skum i armene og rundt øyet, småvirvler (uVs) og brenning rundt øyene (uIs).
     uHv = (dønning, vindstripa 0–1, virvelens styrke, 0): vinden kommer inn som en matt stripe fra byen (+z) og går inn i spiralen. */
  const HAVH = `uniform vec4 uVv, uHv;
float havH(vec2 p, float t, out float arm){ float r = length(p), th = atan(p.y, p.x), k = uHv.z;
  float fun = -uVv.x * k * (exp(-r * r / (uVv.y * uVv.y)) + .3 * exp(-r / (uVv.y * 2.2)));
  float sw = th * uVv.z - 6. * log(r + 3.) + t * uVv.w, fall = exp(-r / (uVv.y * 5.)) * smoothstep(1.5, 9., r) * k;
  arm = sin(sw) * fall;
  return fun + 1.1 * arm + uHv.x * (sin(p.x * .05 + t * .5) * .6 + sin(p.y * .083 - t * .62 + 1.7) * .4 + sin((p.x + p.y) * .11 + t * .8) * .25); }`;
  const VS_HAV = `varying vec3 vW; uniform float uTime; uniform vec3 uHc;
${HAVH}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); float a; w.y += havH(w.xz - uHc.xz, uTime, a); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_HAV = `varying vec3 vW; uniform vec3 uHc, uDeep, uSkA, uSkB, uMoon; uniform vec4 uIs[6], uVs[4]; uniform float uVei;
${GL.COMMON}
${HAVH}
void main(){ vec2 p = vW.xz - uHc.xz; float t = uTime, r = length(p), a0, a1, e = max(.3, r * .012), k = uHv.z;
  float h0 = havH(p, t, a0), hx = havH(p + vec2(e, 0.), t, a1), hz = havH(p + vec2(0., e), t, a1);
  float fw = max(length(dFdx(p)), length(dFdy(p))), lod = 1. - smoothstep(.3, 2.5, fw);
  float ch = (fbm(p * .35 + vec2(t * .4, t * .27)) - .5) * lod, ch2 = (fbm(p * .35 + vec2(-t * .3, t * .45) + 9.) - .5) * lod;
  vec3 N = normalize(vec3(-(hx - h0) / e - ch * .5, 1., -(hz - h0) / e - ch2 * .5)), V = normalize(cameraPosition - vW);
  float fr = pow(1. - max(dot(N, V), 0.), 4.) * .9 + .05; vec3 R = reflect(-V, N); R.y = abs(R.y);
  vec3 sky = mix(uSkA, uSkB, pow(clamp(R.y, 0., 1.), .5));
  float dp = exp(-r * r / (uVv.y * uVv.y * 1.6)) * k;
  vec3 col = mix(uDeep * (1. - .8 * dp), sky, fr);
  float ms = max(dot(R, uMoon), 0.), gl = pow(ms, 220.) * 1.3 + pow(ms, 26.) * .07, spk = .5 + 1.1 * step(.6, vn(p * 1.6 + vec2(t * 1.3, -t * .9)));
  float vei = .5 + .5 * sin(dot(p, uMoon.zx * vec2(-1., 1.)) * .0 + p.y * .16 + fbm(p * .021) * 9. + t * .7);
  col += vec3(.78, .87, 1.) * mix(gl * mix(1., spk, lod), (pow(ms, 220.) * .45 + pow(ms, 26.) * .09) * (.25 + 1.5 * vei * vei) * mix(.6 + .8 * smoothstep(.3, .7, vn(p * .11 + vec2(t * .25, 0.))), spk, lod), uVei);
  float th = atan(p.y, p.x), lr = log(r + 3.), sw = th * uVv.z - 6. * lr + t * uVv.w;
  float lace = smoothstep(.36, .62, fbm(vec2(sw * .8, lr * 6. - t * .22)));
  float arms = smoothstep(.3, .92, sin(sw)) * exp(-r / (uVv.y * 4.2)) * smoothstep(2., 7., r) * k;
  float rim = exp(-pow((r - uVv.y * .62) / (uVv.y * .3), 2.)) * k;
  float foam = arms * (.35 + .65 * lace) + rim * (.3 + .6 * lace);
  for (int i = 0; i < 4; i++) { vec4 s = uVs[i]; if (s.w > 0.) { vec2 q = p - s.xy; float rq = length(q), sq = atan(q.y, q.x) * 3. - 5. * log(rq + 2.) + t * 1.1; foam += smoothstep(.45, .95, sin(sq)) * exp(-rq / s.z) * smoothstep(1., 4., rq) * s.w * (.4 + .6 * lace); col *= 1. - .5 * s.w * exp(-rq * rq / (s.z * s.z * .2)); } }
  for (int i = 0; i < 6; i++) { vec4 s = uIs[i]; if (s.z > 0.) { float dq = length(p - s.xy) - s.z; foam += exp(-dq * dq / 30.) * (.3 + .7 * smoothstep(.4, .7, fbm(p * .2 + vec2(t * .5, 0.)))) * .7; } }
  float zh = mix(2100., -40., uHv.y), band = exp(-pow((p.x + .09 * p.y - 20.) / (26. + p.y * .02), 2.)) * smoothstep(zh, zh + 160., p.y) * exp(-max(p.y - zh, 0.) / 1100.) * step(.001, uHv.y);
  col = mix(col, vec3(.3, .37, .47), band * .55 * (.5 + .5 * fbm(p * .12 + vec2(0., t * 1.6))));
  col *= 1. - .9 * smoothstep(uVv.y * .32, uVv.y * .04, r) * k;
  col = mix(col, vec3(.82, .9, 1.) * (.62 + .38 * smoothstep(-.2, .8, dot(N, uMoon))), clamp(foam, 0., 1.) * (.5 + .5 * lod));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Slør som følger en bane (røyken fra tårnet ut over havet, vinden inn i virvelen): hodet (uSl.x) og halen (uSl.y) langs banen 0–1, styrken og farten. */
  const FS_SLR = `varying vec2 vUv; varying vec3 vW; uniform vec4 uSl; uniform vec3 uSc;
${GL.COMMON}
void main(){ float s = vUv.x, x = vUv.y * 2. - 1.; float n = fbm(vec2(s * 46. - uTime * uSl.w, x * 1.6 + s * 9.)), n2 = fbm(vec2(s * 110. - uTime * uSl.w * 1.7, x * 3. + 4.));
  float a = smoothstep(1., .25, abs(x) + (n - .5) * .9) * smoothstep(.2, .7, n * .7 + n2 * .4) * smoothstep(uSl.x, uSl.x - .07, s) * smoothstep(uSl.y - .04, uSl.y + .1, s) * uSl.z;
  a *= 1. - fogK(vW) * .75;
  gl_FragColor = vec4(uSc * a * (.6 + .6 * n2), a); }`;
  /* Under vann (en kule rundt kameraet): mørkt nedover, lysere oppover, og rett opp Snells vindu (uVn.y = halve vinkelen i radianer) med bølgende kant og stråler
     som følger bølgene og dør ut mot dypet (vann.md 17, hellig_lys.md Lugia). uVn = (lyset ovenfra, vinduets halve vinkel, strålene, 0). */
  const FS_VANN = `varying vec3 vO; uniform vec4 uVn; uniform vec3 uVa, uVb;
${GL.COMMON}
void main(){ vec3 d = normalize(vO); float up = d.y, ang = acos(clamp(up, -1., 1.)); vec2 q = d.xz / (abs(up) + .2);
  vec3 col = mix(uVb, uVa, smoothstep(-.6, .9, up));
  float wob = (fbm(q * 2.2 + uTime * .25) - .5) * .32, win = smoothstep(uVn.y + .1 + wob, uVn.y - .08 + wob, ang), rip = fbm(q * 5. + vec2(uTime * .5, -uTime * .33));
  col += vec3(.5, .78, .9) * win * (.4 + .9 * rip) * uVn.x + vec3(.1, .26, .34) * smoothstep(uVn.y + 1.1, uVn.y, ang) * uVn.x;
  float az = atan(d.z, d.x), ry = pow(.5 + .5 * sin(az * 7. + fbm(vec2(az * 2., uTime * .15)) * 6. + uTime * .2), 2.) * (.55 + .45 * sin(az * 17. + 2. + fbm(vec2(az * 5., 7.)) * 5.));
  col += vec3(.07, .18, .23) * ry * smoothstep(1.4, uVn.y, ang) * smoothstep(-.25, .5, up) * uVn.z * uVn.x;
  gl_FragColor = vec4(col, 1.); }`;
  /* Virvelen under vann: et rør av bobler i bånd som snor seg. uTr = (hodet 0–1: hvor langt ned den har nådd, spinn, styrke, 0). Lys som legges oppå. */
  const FS_TRAKT = `varying vec2 vUv; varying vec3 vW, vN; uniform vec4 uTr; uniform vec3 uTc;
${GL.COMMON}
void main(){ float u = vUv.x, v = vUv.y, rev = smoothstep(uTr.x, uTr.x - .14, v);
  float tw = u * 18.8496 + v * 24. - uTime * uTr.y, bands = pow(.5 + .5 * sin(tw + fbm(vec2(u * 8., v * 14. - uTime * .8)) * 3.), 2.);
  float bub = smoothstep(.7, .9, vn(vec2(u * 64. + v * 40. - uTime * uTr.y * 1.2, v * 90. - uTime * 1.6)));
  vec3 V = normalize(cameraPosition - vW); float edge = pow(1. - abs(dot(normalize(vN), V)), 1.5);
  float a = (bands * .5 + bub * .85) * (.3 + .7 * edge) * rev * uTr.z * (1. - .8 * fogK(vW));
  gl_FragColor = vec4(uTc * a, 0.); }`;
  /* Bunnen: sand og stein med riller, lysnett som vandrer (kaustikk) og en lyspøl der lyset ovenfra lander. uBn = (lysnettet, lyspølens x, z, radius). */
  const FS_BUNN = `varying vec3 vW, vN; uniform vec4 uBn; uniform vec3 uBc; uniform float uBp;
${GL.COMMON}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec2 p = vW.xz;
  float rp = sin((p.x + fbm(p * .15) * 6.) * 1.4) * .5 + .5, n = fbm(p * .22);
  vec3 base = uBc * (.55 + .5 * n) * (.85 + .15 * rp);
  float ca = pow(1. - min(1., abs(fbm(p * .5 + vec2(uTime * .18, uTime * .11)) - fbm(p * .5 - vec2(uTime * .13, -uTime * .16) + 7.)) * 2.4), 6.);
  vec2 dq = p - uBn.yz; float pool = exp(-dot(dq, dq) / (uBn.w * uBn.w));
  vec3 col = base * (uShC + uKeyC * (.25 + .75 * max(dot(N, uKey), 0.)));
  col += vec3(.35, .7, .8) * ca * uBn.x * (.2 + pool) + base * vec3(.6, 1., 1.15) * pool * uBp;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Taren: lange blad som svaier, og som legges inn mot suget (uSg = sentrum x, z, styrke) når virvelen strammes. */
  const VS_TARE = `attribute vec4 aK; uniform vec4 uSg; uniform float uTime; varying vec3 vW; varying vec2 vUv;
void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.); float y = uv.y; vec3 b0 = (m * vec4(0., 0., 0., 1.)).xyz; vec2 toC = normalize(uSg.xy - b0.xz + vec2(1e-4));
  float sw = sin(uTime * .7 + aK.x * 20. + y * 2.4) * .5 + sin(uTime * .43 + aK.x * 9.) * .35;
  w.xz += (vec2(cos(aK.x * 40.), sin(aK.x * 40.)) * sw * .9 + toC * uSg.z * (2.6 + 1.2 * sin(uTime * 2.1 + aK.x * 7.))) * y * y;
  vW = w.xyz; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_TARE = `varying vec3 vW; varying vec2 vUv;
${GL.COMMON}
void main(){ float x = abs(vUv.x - .5) * 2., wd = (1. - vUv.y * .75) * (.62 + .38 * sin(vUv.y * 15.)); if (x > wd) discard;
  vec3 col = mix(vec3(.02, .07, .07), vec3(.06, .2, .16), vUv.y) * (uShC * 2. + uKeyC);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* De levende lysene: små punkter (aldri lyskuler, KORT §2) som driver i kammeret, samler seg rundt kroppen (uLy.x), går i bane når virvelen strammes (uLy.y)
     og spres når han våkner (uLy.z). uLh = hodet: lysene holder seg unna (ansiktet er hellig). */
  const VS_LYS = `attribute vec4 aL; uniform vec4 uLy; uniform vec3 uLc, uLh; uniform float uTime, uPs; varying float vA;
void main(){ float sd = aL.w, g = uLy.x * uLy.x * (3. - 2. * uLy.x);
  float r = mix(aL.y, 3.4 + 3.2 * fract(sd * 7.3), g) * (1. + uLy.z * 2.6);
  float a = aL.x + uLy.y * (.4 + .9 * fract(sd * 3.1)) * 6. / (r + 2.) + sin(uTime * .2 + sd * 30.) * .2;
  float y = mix(aL.z, 1.1 + 2.8 * fract(sd * 5.7), g) + sin(uTime * .5 + sd * 17.) * .5 + uLy.z * 5. * fract(sd * 11.);
  vec3 p = uLc + vec3(cos(a) * r * 1.3, y, sin(a) * r);
  vec3 dh = p - uLh; float lh = length(dh); p += dh / max(lh, .01) * max(0., 2.6 - lh);
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  vA = (.6 + .4 * sin(uTime * (1.2 + 2. * fract(sd * 13.)) + sd * 50.)) * uLy.w;
  gl_PointSize = clamp((1.5 + 1.7 * fract(sd * 19.)) * 150. / max(-mv.z, 1.), 2., 5.5) * uPs; }`;
  const FS_LYS = `varying float vA;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1.) discard; gl_FragColor = vec4((vec3(.4, .95, 1.) * exp(-r2 * 5.) + vec3(1.) * exp(-r2 * 26.) * .8) * vA, 0.); }`;
  /* Bassenget i hula: stille, mørkt vann som speiler den lyse fossen og månestrålen. uRg[4] = ringbølger med ekte høyde (x, z, radius, høyde), uBu = kulen før han
     bryter flaten (x, z, radius, høyde), uKv = virvelen under ham (x, z, styrke, fart). uKl = (fossens lys, strålens lys, der fossen treffer i z, lysflekkens radius),
     uMn = lyset nedenfra og lysflekken (x, z, styrke). */
  const KULPH = `uniform vec4 uRg[4], uBu, uKv;
float kulpH(vec2 p, float t){ float h = .045 * sin(p.x * .9 + t * 1.1) + .035 * sin(p.y * 1.3 - t * .9 + 1.) + .03 * sin((p.x - p.y) * 2.1 + t * 1.7);
  for (int i = 0; i < 4; i++) { vec4 r = uRg[i]; if (r.w != 0.) { float d = length(p - r.xy) - r.z, W = .8 + r.z * .08; h += r.w * exp(-d * d / (W * W)) * cos(d * 1.7 / W); } }
  vec2 b = p - uBu.xy; h += uBu.w * exp(-dot(b, b) / (uBu.z * uBu.z));
  vec2 v = p - uKv.xy; float rv = length(v); h -= uKv.z * (.9 * exp(-rv * rv / 26.) + .22 * exp(-rv / 9.) * (.5 + .5 * sin(atan(v.y, v.x) * 3. - 5. * log(rv + 2.) + t * uKv.w)));
  return h; }`;
  const VS_KULP = `varying vec3 vW; uniform float uTime;
${KULPH}
void main(){ vec4 w = modelMatrix * vec4(position, 1.); w.y += kulpH(w.xz, uTime); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_KULP = `varying vec3 vW; uniform vec3 uKa, uKb, uFd2, uMn; uniform vec4 uKl;
${GL.COMMON}
${KULPH}
void main(){ vec2 p = vW.xz; float t = uTime, e = .22, h0 = kulpH(p, t), hx = kulpH(p + vec2(e, 0.), t), hz = kulpH(p + vec2(0., e), t);
  float ch = fbm(p * .9 + vec2(t * .35, t * .2)) - .5, ch2 = fbm(p * .9 + vec2(-t * .3, t * .33) + 7.) - .5;
  vec3 N = normalize(vec3(-(hx - h0) / e - ch * .22, 1., -(hz - h0) / e - ch2 * .22)), V = normalize(cameraPosition - vW);
  float fr = pow(1. - max(dot(N, V), 0.), 4.) * .92 + .04; vec3 R = reflect(-V, N); R.y = abs(R.y);
  float fo = pow(max(dot(normalize(R.xz + vec2(1e-4)), normalize(uFd2.xz)), 0.), 3.) * smoothstep(0., .22, R.y) * smoothstep(.95, .4, R.y);
  vec3 env = uKb * (.25 + .5 * R.y) + vec3(.62, .82, .95) * fo * uKl.x + vec3(.85, .93, 1.) * pow(max(dot(R, uKey), 0.), 40.) * uKl.y;
  vec2 v = p - uKv.xy; float rv = length(v); vec2 dm = p - uMn.xy;
  vec3 body = mix(uKa, uKb, .25 + .5 * ch) * (1. - .7 * uKv.z * exp(-rv * rv / 40.));
  body += vec3(.3, .72, .82) * exp(-dot(dm, dm) / (uKl.w * uKl.w)) * uMn.z;
  vec3 col = mix(body, env, fr);
  float th = atan(v.y, v.x), arms = smoothstep(.55, .95, sin(th * 3. - 5. * log(rv + 2.) + t * uKv.w)) * exp(-rv / 11.) * smoothstep(.6, 2.5, rv) * uKv.z;
  float lace = smoothstep(.4, .62, fbm(p * 1.7 + vec2(t * .3, -t * .2)));
  float rg = 0.; for (int i = 0; i < 4; i++) { vec4 q = uRg[i]; if (q.w != 0.) { float d = length(p - q.xy) - q.z, W = .8 + q.z * .08; rg = max(rg, min(1., abs(q.w) * 2.2) * exp(-d * d / (W * W * .5))); } }
  float fall = smoothstep(uKl.z + 5., uKl.z, p.y) * (.5 + .5 * lace);
  float foam = clamp(arms * (.4 + .6 * lace) + rg * (.35 + .65 * lace) * .9 + fall * .8, 0., 1.);
  col = mix(col, vec3(.8, .92, 1.) * (.5 + .5 * uKl.x), foam);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Fossen: et bredt, mykt forheng (ingenting smalt og loddrett: Jazz 1.12 «Ikke bein!»). Brede striper som akselererer nedover, hvitt øverst og ved foten. Vingeslaget
     blåser den bakover og deler den rundt ham (uFo.x 0–1, uFo.y = hvor i x). uFo.z = månelyset på den, uFo.w = farten. */
  const VS_FOSS = `varying vec2 vUv; varying vec3 vW; varying float vBl; uniform vec4 uFo;
void main(){ vec3 p = position; float lo = 1. - uv.y, bl = uFo.x * lo * lo; vec4 w0 = modelMatrix * vec4(p, 1.); float dx = w0.x - uFo.y;
  p.z -= bl * 7.; p.x += sign(dx) * bl * 5.5 * exp(-dx * dx / 50.); vBl = bl * exp(-dx * dx / 30.);
  vUv = uv; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_FOSS = `varying vec2 vUv; varying vec3 vW; varying float vBl; uniform vec4 uFo; uniform vec3 uFl;
${GL.COMMON}
void main(){ float x = vUv.x, y = vUv.y, lo = 1. - y, sp = uTime * uFo.w;
  float s1 = fbm(vec2(x * 9. + fbm(vec2(x * 3., y * 2. + sp * .4)) * 1.2, y * 2.2 + sp + lo * lo * 1.6)), s2 = fbm(vec2(x * 24. + 3., y * 5. + sp * 1.7 + lo * lo * 2.));
  float body = smoothstep(.3, .75, s1 * .72 + s2 * .38);
  float edge = smoothstep(0., .1 + .06 * s2, x) * smoothstep(1., .9 - .06 * s2, x);
  vec2 dl = vW.xy - uFl.xy; float lit = exp(-dot(dl, dl) / (uFl.z * uFl.z));
  vec3 col = mix(vec3(.07, .15, .2), vec3(.42, .56, .66), body) * (.6 + .2 * uFo.z + .65 * uFo.z * lit);
  col = mix(col, vec3(.7, .8, .88) * (.5 + .3 * uFo.z), smoothstep(.75, 1., lo + .15 * s1) * .45 + smoothstep(.93, 1., y) * .5);
  float a = edge * (.62 + .38 * body) * (1. - .85 * vBl);
  a *= 1. - fogK(vW) * .5;
  gl_FragColor = vec4(col * a, a); }`;

  /* v2: VANNSØYLEN i gjennombruddet. Et rør av vann som reises rundt ham når han bryter flaten, med ujevn topp og striper som renner, og som så faller sammen.
     uSo = (høyden, radien, hvor langt den har falt, styrken). */
  const VS_SOY = `varying vec2 vUv; varying vec3 vW, vN; uniform vec4 uSo;
void main(){ vUv = uv; float y = uv.y, r = (1. + .6 * (1. - y) * (1. - y) - .3 * y) * uSo.y; vec3 p = vec3(position.x * r, y * uSo.x, position.z * r);
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(position.x, .25, position.z)); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_SOY = `varying vec2 vUv; varying vec3 vW, vN; uniform vec4 uSo;
${GL.COMMON}
void main(){ float y = vUv.y, t = uTime, s1 = fbm(vec2(vUv.x * 14., y * 3. + t * 2.6 + uSo.z * 4.)), s2 = vn(vec2(vUv.x * 40., y * 9. + t * 4.5));
  float body = smoothstep(.38, .66, s1 * .75 + s2 * .4), fr = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
  float top = 1. - smoothstep(.35, 1., y + (s1 - .5) * .9), kant = smoothstep(.05, .5, fr + (s2 - .5) * .5), a = body * (.35 + .6 * (1. - y)) * top * kant * smoothstep(0., .06, y) * uSo.w;
  vec3 col = mix(vec3(.25, .42, .52), vec3(.86, .94, 1.), smoothstep(.4, .9, s1 + s2 * .3)) * (uShC * 1.2 + uKeyC * .7);
  gl_FragColor = vec4(col * a, a); }`;

  /* ---------- Byggeklosser ---------- */
  /* en flat skive med tette ringer i midten (r0 innerst, r1 ytterst, nr ringer med lik faktor mellom, na sektorer): vannet er finest der det skjer noe */
  const skive = (T, r0, r1, nr, na) => { const pos = [0, 0, 0], idx = [], q = Math.pow(r1 / r0, 1 / nr);
    for (let j = 0; j <= nr; j++) { const r = r0 * Math.pow(q, j); for (let i = 0; i < na; i++) { const a = i / na * TAU; pos.push(cos(a) * r, 0, sin(a) * r); } }
    for (let i = 0; i < na; i++) idx.push(0, 1 + (i + 1) % na, 1 + i);
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = 1 + j * na + i, b = 1 + j * na + (i + 1) % na, c = a + na, d = b + na; idx.push(a, b, d, a, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  /* et rør: prof(v) → [radius, y, midtens x, z] for v = 0 (øverst) … 1 */
  const roer = (T, nu, nv, prof, mat) => { const pos = [], uvs = [], idx = [];
    for (let j = 0; j <= nv; j++) { const v = j / nv, q = prof(v); for (let i = 0; i <= nu; i++) { const a = i / nu * TAU; pos.push((q[2] || 0) + cos(a) * q[0], q[1], (q[3] || 0) + sin(a) * q[0]); uvs.push(i / nu, v); } }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, mat); m.frustumCulled = false; return m; };
  /* et bånd langs en bane (to flater i kryss, så det har tykkelse fra alle kanter): pt(s) → [x, y, z], wd(s) = bredden */
  const baand = (T, n, pt, wd, mat) => { const pos = [], uvs = [], idx = [], P = []; for (let i = 0; i <= n; i++) P.push(pt(i / n));
    for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const a = P[max(0, i - 1)], b = P[min(n, i + 1)], p = P[i], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, w = wd(i / n) / 2, sx = k ? 0 : -dz / l * w, sy = k ? w * 0.6 : 0, sz = k ? 0 : dx / l * w;
      pos.push(p[0] - sx, p[1] - sy, p[2] - sz, p[0] + sx, p[1] + sy, p[2] + sz); uvs.push(i / n, 0, i / n, 1); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const a = k * (n + 1) * 2 + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, mat); m.frustumCulled = false; return m; };
  const bez = (p0, p1, p2, p3) => s => { const u = 1 - s; return [0, 1, 2].map(i => u * u * u * p0[i] + 3 * u * u * s * p1[i] + 3 * u * s * s * p2[i] + s * s * s * p3[i]); };
  /* en flate foran linsa (regnet): settes etter kameraet i hvert bilde */
  const fitQ = (S, m, fov, d) => { const c = K.camPos(); K.face(m); const f = new S.T.Vector3(0, 0, -1).applyQuaternion(m.quaternion); m.position.set(c.x + f.x * d, c.y + f.y * d, c.z + f.z * d); const h = 2 * d * Math.tan(fov * RAD / 2) * 1.1; m.scale.set(h * 4 / 3, h, 1); };

  /* ---------- v2: KORN og SLØR (egne verktøy: den felles verktøykassa c3/fx.js var ikke klar 11.12) ----------
     KORN: partikler som streker langs farten (glør, gnister, dråper, sand), ikke prikker. Hver er et kort mellom der den er og der den var for uLen sekunder siden, så en
     rask partikkel blir en strek og en langsom en liten prikk. Banen er en ren funksjon av tiden: luftmotstand (uDrag, 1/s) mot vinden (uWind) og tyngden (uG), og vindkast
     (uGu[4] = tid, styrke, varighet; retningen uGd) som flytter dem like langt som vinden blåste mens de levde. init(i) → { p, v, b: fødsel, l: levetid, z: størrelse, s: frø }.
     o = { t0, loop, g, drag, wind, len, px, min, max, sz0, sz1, c: [ung, midt, gammel], fade, a, add, floor, tw (blafring), gk (hvor mye kastene tar dem), gd, gu }. */
  const VS_KORN = `attribute vec3 aP, aV; attribute vec4 aS; varying vec2 vQ; varying float vK, vSd, vR;
uniform float uTime, uT0, uLoop, uG, uDrag, uLen, uPx, uMin, uMax, uFloor, uGk; uniform vec3 uWind, uGd; uniform vec4 uGu[4]; uniform vec2 uSz;
float sI(float x){ x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
vec3 pAt(float tau, float tb){ float k = uDrag; vec3 p;
  if (k > 1e-3) { float E = (1. - exp(-k * tau)) / k; vec3 u = uWind + vec3(0., -uG / k, 0.); p = aP + (aV - u) * E + u * tau; }
  else p = aP + aV * tau + vec3(0., -.5 * uG * tau * tau, 0.) + uWind * tau;
  float tn = tb + tau; for (int i = 0; i < 4; i++) { vec4 g = uGu[i]; p += uGd * (g.y * g.z * (sI((tn - g.x) / g.z) - sI((tb - g.x) / g.z)) * uGk); }
  return p; }
void main(){ float tau = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = tau / aS.z, tb = uTime - tau; vK = k; vSd = aS.x;
  vec3 p1 = pAt(tau, tb), p0 = pAt(max(tau - uLen, 0.), tb);
  vec4 c1 = projectionMatrix * viewMatrix * modelMatrix * vec4(p1, 1.), c0 = projectionMatrix * viewMatrix * modelMatrix * vec4(p0, 1.);
  float w1 = max(c1.w, .05), w0 = max(c0.w, .05); vec2 q1 = c1.xy / w1 * vec2(1.3333, 1.), q0 = c0.xy / w0 * vec2(1.3333, 1.);
  float wpx = clamp(aS.w * uPx / w1 * mix(uSz.x, uSz.y, clamp(k, 0., 1.)), uMin, uMax), hw = wpx / 384.;
  vec2 d = q1 - q0; float L = length(d); vec2 dir = L > 1e-5 ? d / L : vec2(0., 1.), nr = vec2(-dir.y, dir.x);
  vec2 pt = mix(q0, q1, position.y) + dir * hw * (position.y * 2. - 1.) + nr * hw * 2. * position.x;
  vQ = vec2(position.x * 2., position.y); vR = L / (2. * hw);
  gl_Position = vec4(pt * vec2(.75, 1.) * w1, c1.z, w1);
  if (k < 0. || k > 1. || p1.y < uFloor || c1.w < .05 || c0.w < .05) gl_Position = vec4(2., 2., 2., 1.); }`;
  const FS_KORN = `varying vec2 vQ; varying float vK, vSd, vR; uniform vec3 uC0, uC1, uC2; uniform float uFade, uA, uAdd, uTw, uTime;
void main(){ float sy = vQ.y * (vR + 1.) - .5, dy = sy < 0. ? sy : (sy > vR ? sy - vR : 0.), r2 = vQ.x * vQ.x + 4. * dy * dy; if (r2 > 1.) discard;
  float a = (1. - r2) * (1. - r2) * (1. - smoothstep(uFade, 1., vK)) * uA * mix(.3, 1., clamp(sy / max(vR, .001), 0., 1.));
  a *= 1. - uTw * (.5 + .5 * sin(uTime * (9. + 14. * vSd) + vSd * 60.));
  vec3 c = mix(mix(uC0, uC1, smoothstep(0., .5, vK)), uC2, smoothstep(.5, 1., vK));
  gl_FragColor = uAdd > .5 ? vec4(c * a, 0.) : vec4(c * a, a); }`;
  const kvad = T => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };
  const gust4 = (T, L) => K.uv([0, 1, 2, 3].map(i => { const q = (L || [])[i]; return q ? new T.Vector4(q[0], q[1], q[2], 0) : new T.Vector4(0, 0, 1, 0); }));
  const korn = (T, n, init, o) => { o = o || {}; const g = kvad(T), P = new Float32Array(n * 3), V = new Float32Array(n * 3), Sd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const q = init(i); P.set(q.p, i * 3); V.set(q.v || [0, 0, 0], i * 3); Sd.set([q.s == null ? rnd(i, 77) : q.s, q.b || 0, q.l || 1, q.z || 1], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4)); g.instanceCount = n;
    const c = o.c || ['#ffffff', '#ffb040', '#c03010'], m = new T.Mesh(g, K.shader(VS_KORN, FS_KORN, { uT0: K.uv(o.t0 == null ? 0 : o.t0), uLoop: K.uv(o.loop ? 1 : 0), uG: K.uv(o.g || 0), uDrag: K.uv(o.drag || 0), uLen: K.uv(o.len == null ? 0.05 : o.len),
      uPx: K.uv(o.px || 300), uMin: K.uv(o.min || 1.2), uMax: K.uv(o.max || 40), uFloor: K.uv(o.floor == null ? -1e4 : o.floor), uGk: K.uv(o.gk == null ? 1 : o.gk), uWind: K.uv(new T.Vector3(...(o.wind || [0, 0, 0]))), uGd: K.uv(new T.Vector3(...(o.gd || [1, 0, 0]))), uGu: gust4(T, o.gu),
      uSz: K.uv(new T.Vector2(o.sz0 == null ? 1 : o.sz0, o.sz1 == null ? 1 : o.sz1)), uC0: K.uv(K.u3(c[0])), uC1: K.uv(K.u3(c[1])), uC2: K.uv(K.u3(c[2])), uFade: K.uv(o.fade == null ? 0.7 : o.fade), uA: K.uv(o.a == null ? 1 : o.a), uAdd: K.uv(o.add ? 1 : 0), uTw: K.uv(o.tw || 0) },
      Object.assign(o.add ? K.blend.add() : K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; return m; };
  /* SLØR: røyk, damp, skodde og støv som få, store flak i stedet for mange dotter. Hvert flak er et kort mot kameraet med ujevn kant (støy som ruller), mørk kjerne og en
     side som er lys mot lyset (uLd.xy = lysets retning i bildet, uLd.z = hvor mørk kjernen er). Det vokser, dreier sakte, driver med vinden og kastene, og tynnes i hull
     før det er borte (uEr). init(i) → { p, v, b, l, z: radius, s, r: dreining }. o = { t0, loop, drag, wind, sz0, sz1, c: [lys, mørk, gammel], a, fade, er, roll, ld, gk, gd, gu }. */
  const VS_SLOR = `attribute vec3 aP, aV; attribute vec4 aS; attribute float aR; varying vec2 vQ, vS2; varying float vK, vSd, vD;
uniform float uTime, uT0, uLoop, uDrag, uGk; uniform vec3 uWind, uGd; uniform vec4 uGu[4]; uniform vec2 uSz;
float sI(float x){ x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main(){ float tau = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = tau / aS.z, tb = uTime - tau, kd = max(uDrag, 1e-3), E = (1. - exp(-kd * tau)) / kd; vK = k; vSd = aS.x;
  vec3 p = aP + (aV - uWind) * E + uWind * tau; for (int i = 0; i < 4; i++) { vec4 g = uGu[i]; p += uGd * (g.y * g.z * (sI((uTime - g.x) / g.z) - sI((tb - g.x) / g.z)) * uGk); }
  float kc = clamp(k, 0., 1.), sz = aS.w * mix(uSz.x, uSz.y, 1. - (1. - kc) * (1. - kc)), an = aS.x * 6.283 + aR * tau; vec2 cs = vec2(cos(an), sin(an)), q = position.xy * 2.;
  vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.); vec2 of = vec2(q.x * cs.x - q.y * cs.y, q.x * cs.y + q.y * cs.x); mv.xy += of * sz; vQ = q; vS2 = of; vD = length(mv.xyz);
  gl_Position = projectionMatrix * mv; if (k < 0. || k > 1.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const FS_SLOR = `varying vec2 vQ, vS2; varying float vK, vSd, vD; uniform vec3 uC0, uC1, uC2, uLd; uniform float uA, uFade, uRoll, uEr;
${GL.COMMON}
void main(){ float r2 = dot(vQ, vQ); if (r2 > 1.) discard; vec2 q = vQ * (1.1 + .5 * vSd) + vSd * 37.; float t = uTime * uRoll;
  float n = fbm(q * 1.4 + vec2(t * .31, -t)), n2 = vn(q * 3.6 + vec2(-t * .7, t * .45) + 7.);
  float body = (1. - r2) + (n - .5) * 1.5 + (n2 - .5) * .45, er = .25 + uEr * vK * vK;
  float a = smoothstep(er, er + .42, body) * (1. - smoothstep(uFade, 1., vK)) * smoothstep(0., .1, vK) * uA;
  if (a < .004) discard;
  float lit = smoothstep(-.7, .8, dot(vS2, uLd.xy) + (n - .5) * .9);
  vec3 c = mix(uC1, uC0, lit); c = mix(c, uC2, vK * .8); c *= 1. - uLd.z * smoothstep(.55, 1.15, body);
  float f = clamp((vD - uFog.x) / (uFog.y - uFog.x), 0., 1.); a *= 1. - f * f * (3. - 2. * f) * uFog.z * .7;
  gl_FragColor = vec4(c * a, a); }`;
  const slor = (T, n, init, o) => { o = o || {}; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const P = new Float32Array(n * 3), V = new Float32Array(n * 3), Sd = new Float32Array(n * 4), Rr = new Float32Array(n);
    for (let i = 0; i < n; i++) { const q = init(i); P.set(q.p, i * 3); V.set(q.v || [0, 0, 0], i * 3); Sd.set([q.s == null ? rnd(i, 78) : q.s, q.b || 0, q.l || 1, q.z || 1], i * 4); Rr[i] = q.r == null ? (rnd(i, 79) - 0.5) * 0.5 : q.r; }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(Rr, 1)); g.instanceCount = n;
    const c = o.c || ['#e9f1fb', '#5d6c85', '#3a4458'], ld = o.ld || [0.4, 0.7, 0.35], m = new T.Mesh(g, K.shader(VS_SLOR, FS_SLOR, { uT0: K.uv(o.t0 == null ? 0 : o.t0), uLoop: K.uv(o.loop ? 1 : 0), uDrag: K.uv(o.drag == null ? 0.8 : o.drag), uGk: K.uv(o.gk == null ? 1 : o.gk),
      uWind: K.uv(new T.Vector3(...(o.wind || [0, 0, 0]))), uGd: K.uv(new T.Vector3(...(o.gd || [1, 0, 0]))), uGu: gust4(T, o.gu), uSz: K.uv(new T.Vector2(o.sz0 == null ? 0.5 : o.sz0, o.sz1 == null ? 1.6 : o.sz1)),
      uC0: K.uv(K.u3(c[0])), uC1: K.uv(K.u3(c[1])), uC2: K.uv(K.u3(c[2])), uLd: K.uv(new T.Vector3(ld[0], ld[1], ld[2])), uA: K.uv(o.a == null ? 0.8 : o.a), uFade: K.uv(o.fade == null ? 0.55 : o.fade), uRoll: K.uv(o.roll == null ? 0.35 : o.roll), uEr: K.uv(o.er == null ? 0.45 : o.er) },
      Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; return m; };
  /* et pagodetak (v2): fire sider som buer ut fra rt øverst til rb ved takskjegget, og hjørner som løftes */
  const pagtak = (T, rt, rb, h, lift, mat) => { const nu = 8, nv = 5, pos = [], idx = [];
    for (let k = 0; k < 4; k++) { const a = k * PI / 2, ca = cos(a), sa = sin(a);
      for (let j = 0; j <= nv; j++) { const v = j / nv, r = mix(rt, rb, v), y = h * Math.pow(1 - v, 1.7); for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, x = u * r, yy = y + lift * Math.pow(abs(u), 3) * v * v; pos.push(x * ca + r * sa, yy, -x * sa + r * ca); } }
      const o = k * (nu + 1) * (nv + 1); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a0 = o + j * (nu + 1) + i, b0 = a0 + nu + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new T.Mesh(g, mat); };

  /* ---------- Himmelen og vannet rundt kameraet (felles for stedene) ---------- */
  const rundt = (T, S) => {
    S.skyU = { uMoon: K.uv(new T.Vector3(MOON[0], MOON[1], MOON[2])), uFd: K.uv(new T.Vector3(0, 0, -1)), uHz: K.uv(K.u3('#0b1322')), uZn: K.uv(K.u3('#02040a')), uSh: K.uv(new T.Vector3(0, 0.3, 0)), uSk: K.uv(new T.Vector4(0.8, 1, 0, 0)), uHl: K.uv(0) };
    S.sky = new T.Mesh(new T.SphereGeometry(6000, 40, 20), K.shader(null, FS_HIM, S.skyU, { side: T.BackSide, depthWrite: false })); S.sky.frustumCulled = false; S.sky.renderOrder = -2; S.scene.add(S.sky);
    S.vnU = { uVn: K.uv(new T.Vector4(1, 0.85, 1, 0)), uVa: K.uv(K.u3('#0b3a52')), uVb: K.uv(K.u3('#010409')) };
    S.vann = new T.Mesh(new T.SphereGeometry(700, 40, 20), K.shader(null, FS_VANN, S.vnU, { side: T.BackSide, depthWrite: false })); S.vann.frustumCulled = false; S.vann.renderOrder = -2; S.scene.add(S.vann);
    S.rnU = { uRn: K.uv(new T.Vector4(0, -1e4, 0.12, 1)), uRc: K.uv(new T.Vector3(0, 0, 0)) };
    S.rq = new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(null, FS_REGN, S.rnU, Object.assign(K.blend.soft(), { depthTest: false }))); S.rq.frustumCulled = false; S.rq.renderOrder = 9; S.scene.add(S.rq); };

  /* ---------- A: byen med tårnet, og havet med virvelen ---------- */
  const OY = [[-150, -60, 34, 62, 3], [120, -130, 28, 48, 5], [190, 60, 38, 70, 7], [-90, 150, 24, 40, 9], [60, 250, 20, 30, 11], [-240, 110, 30, 52, 13]];   /* øyene rundt virvelen (x, z fra W0, radius, høyde, frø) */
  const byen = (T, S) => { const A = S.A = new T.Group(); S.scene.add(A); const add = m => { A.add(m); return m; };
    const burn = S.burn = { value: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] };   /* ni etasjer og krona (v2) */
    /* tårnet (v2): en steinfot og ni etasjer som smalner, hver med et pagodetak som buer ut med løftede hjørner, og et spir. Toppen (niende etasje, taket og spiret) er en
       egen gruppe: det tredje slaget hans blåser den av (TFALL), og den velter bakover i røyken. */
    const tm = S.twM = K.shader(null, FS_TRN, { uBurn: burn, uTw2: K.uv(0.5), uTw: K.uv(new T.Vector4(twY(0), TW.fh, 0, 0)) }, { side: T.DoubleSide }), tw = new T.Group(), topp = S.topp = new T.Group(); add(tw); tw.add(topp); topp.position.y = twY(8);
    const box = (w, h, y, to) => { const m = new T.Mesh(new T.BoxGeometry(w, h, w), tm); m.position.y = y; (to || tw).add(m); };
    box(TW.w0 + 4, TW.b, TW.y + TW.b / 2);
    for (let i = 0; i < 9; i++) { const w = twW(i), y = twY(i), to = i === 8 ? topp : tw, y0 = i === 8 ? 0 : y; box(w, 2.9, y0 + 1.45, to);
      const r = i < 8 ? pagtak(T, twW(i + 1) / 2 + 0.12, w / 2 + 2.7, 1.5, 1.1, tm) : pagtak(T, 0.3, w / 2 + 2.5, 3.6, 1.3, tm); r.position.y = y0 + 2.9; to.add(r); }
    { const m = new T.Mesh(new T.CylinderGeometry(0.1, 0.22, 7, 5), tm); m.position.y = 6.3 + 3.2; topp.add(m); }
    /* flammene (v2): tunger. Per etasje en bred bak (tårnet står mørkt mot den), to som slikker opp langs hjørnene, og tre ut av vinduene på siden mot kameraet; og en krone øverst */
    { const L = [], put = (y, fi, w, h, sd, toC, lat, sp, br, ln) => L.push([0, y, 0, fi, w, h, sd, toC, lat, sp, br, ln]);
      for (let i = 0; i < 9; i++) { const w = twW(i), y = twY(i);
        put(y + 1.6, i, w + 7, TW.fh * (i === 8 ? 3.2 : 2.3), rnd(i, 407), -(w / 2 + 0.6), 0, 0.6, 0.8, 1.2);
        for (const sd of [-1, 1]) put(y + 1.2, i, 3.8, TW.fh * (2.2 + 1.2 * rnd(i * 2 + sd, 404)), rnd(i * 2 + sd, 405), 0.4, sd * (w / 2 + 0.9), 0.85 + 0.3 * rnd(i + sd, 406), 0.95, 1.15);
        for (let k = -1; k <= 1; k++) put(y + 0.7, i, w * 0.44, TW.fh * (1.7 + 1.3 * rnd(i * 3 + k, 401)), rnd(i * 3 + k, 402), w / 2 + 0.5, k * w * 0.33, 0.75 + 0.3 * rnd(i * 3 + k, 403), 1, 1); }
      for (let k = 0; k < 5; k++) put(twY(8) + 1 + 2.2 * rnd(k, 409), 9, 10 + 6 * rnd(k, 410), 10 + 6 * rnd(k, 411), rnd(k, 412), (rnd(k, 413) - 0.5) * 4, (k - 2) * 2.6, 0.5 + 0.2 * rnd(k, 414), 1, 1.4);
      const n = L.length, g = new T.InstancedBufferGeometry(), Cc = new Float32Array(n * 4), Dd = new Float32Array(n * 4), Ee = new Float32Array(n * 4); L.forEach((q, i) => { Cc.set(q.slice(0, 4), i * 4); Dd.set(q.slice(4, 8), i * 4); Ee.set(q.slice(8, 12), i * 4); });
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
      g.setAttribute('aC', new T.InstancedBufferAttribute(Cc, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(Dd, 4)); g.setAttribute('aE', new T.InstancedBufferAttribute(Ee, 4)); g.instanceCount = n;
      const m = S.flm = new T.Mesh(g, K.shader(VS_FLM, FS_FLM, { uBurn: burn, uFan: K.uv(1), uLean: K.uv(new T.Vector3(VIND[0], VIND[1], 0)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 2; add(m); }
    /* røyksøyla (lyst nedenfra), glørne som streker i vinden, gnistregnet når noe raser, og dampen der regnet slukker hver etasje */
    S.rok = add(new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), K.shader(VS_ROK, FS_ROK, { uRb: K.uv(new T.Vector3(0, twY(5), 0)), uRs: K.uv(new T.Vector2(260, 250)), uPm: K.uv(new T.Vector4(0.3, 1, 0, 0)), uPg: K.uv(new T.Vector4(1, 0, 0, 0)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })))); S.rok.frustumCulled = false; S.rok.renderOrder = 1;
    const GU = SLG.map(([a, v]) => [a + GDL - 0.2, 13 * v, 1.0]), GD = [VIND[0], 0.06, VIND[1]];
    S.emb = add(korn(T, 340, i => { const fl = floor(rnd(i, 31) * 9), w = twW(fl), a = rnd(i, 32) * TAU, r = (w / 2 + 1) * (0.5 + 0.5 * rnd(i, 33)); return { p: [cos(a) * r, twY(fl) + rnd(i, 34) * 4, sin(a) * r], v: [(rnd(i, 35) - 0.5) * 4, 5 + 8 * rnd(i, 36), (rnd(i, 37) - 0.5) * 4], b: rnd(i, 38) * 7, l: 3 + 4 * rnd(i, 39), z: 0.5 + 0.9 * rnd(i, 40) * rnd(i, 41) }; },
      { loop: 1, add: 1, g: -2.2, drag: 0.55, wind: [2.2, 0, -1.1], len: 0.04, px: 280, min: 1.3, max: 7, sz0: 1, sz1: 0.5, c: ['#ffe9a0', '#ff8a22', '#a21c06'], fade: 0.55, tw: 0.5, gk: 1, gd: GD, gu: GU })); S.emb.renderOrder = 3;
    /* gnistregnet: tre kast (b = når, absolutt tid), flest og lengst i det tredje, da toppen ryker */
    S.gni = add(korn(T, 520, i => { const e = i < 110 ? 0 : i < 250 ? 1 : 2, tk = SLG[e][0] + GDL + 0.05 + 0.5 * rnd(i, 51) * rnd(i, 52), fl = e === 2 ? 7.6 + rnd(i, 53) : 3 + floor(rnd(i, 53) * 6), a = rnd(i, 54) * TAU, sp = (6 + 16 * rnd(i, 55)) * (e === 2 ? 1.3 : 1);
      return { p: [cos(a) * 4, twY(fl) + 2 * rnd(i, 56), sin(a) * 4], v: [VIND[0] * sp * (0.5 + rnd(i, 57)) + cos(a) * 5, 4 + 13 * rnd(i, 58) * (e === 2 ? 1.4 : 1), VIND[1] * sp * (0.5 + rnd(i, 57)) + sin(a) * 5], b: tk, l: 2 + 2.6 * rnd(i, 59), z: 0.6 + 1.1 * rnd(i, 60) * rnd(i, 61) }; },
      { t0: 0, add: 1, g: 9.8, drag: 0.5, wind: [3, 0, -1.5], len: 0.035, px: 300, min: 1.3, max: 8, c: ['#fff3c0', '#ff9a2a', '#b02408'], fade: 0.6, tw: 0.35 })); S.gni.renderOrder = 3;
    /* bjelker og takbiter som faller (mørke, med glør): store, få */
    S.bjk = add(korn(T, 46, i => { const e = i < 8 ? 0 : i < 20 ? 1 : 2, tk = SLG[e][0] + GDL + 0.1 + 0.6 * rnd(i, 71), fl = e === 2 ? 7.5 + rnd(i, 72) : 4 + floor(rnd(i, 72) * 5), a = rnd(i, 73) * TAU, w = twW(floor(fl)) / 2 + 1.5;
      return { p: [cos(a) * w, twY(fl) + 2.4, sin(a) * w], v: [VIND[0] * (4 + 7 * rnd(i, 74)) + cos(a) * 3, 1 + 5 * rnd(i, 75), VIND[1] * (4 + 7 * rnd(i, 74)) + sin(a) * 3], b: tk, l: 3.4, z: 2.2 + 2.6 * rnd(i, 76) }; },
      { t0: 0, add: 1, g: 9.8, drag: 0.12, len: 0.11, px: 300, min: 2, max: 16, c: ['#ffb040', '#d2470c', '#7a1404'], fade: 0.85, tw: 0.2 })); S.bjk.renderOrder = 3;
    /* dampen (v2): slør som velter opp der regnet treffer det varme, lyse mot ilden under og kalde etterpå, og som driver med vinden og tynnes */
    S.stm = add(slor(T, 8 * 9, k => { const i = floor(k / 9), w = twW(i), a = rnd(k, 42) * TAU, r = w / 2 + 1 + 1.5 * rnd(k, 43); return { p: [cos(a) * r, twY(i) + 0.8 + rnd(k, 44) * 2.4, sin(a) * r], v: [cos(a) * (1.5 + 2.5 * rnd(k, 45)) + 1.5, 3.2 + 3.6 * rnd(k, 46), sin(a) * (1.5 + 2.5 * rnd(k, 45)) - 0.7], b: tOut2(i) - 0.15 + rnd(k, 47) * 0.9, l: 2.2 + 1.6 * rnd(k, 48), z: 1.7 + 1.5 * rnd(k, 49) }; },
      { t0: 0, drag: 0.6, wind: [6.5, 2.6, -3.1], sz0: 0.4, sz1: 2.6, c: ['#eef4fc', '#66748c', '#8f9bb0'], a: 0.62, fade: 0.35, er: 0.95, roll: 0.6, ld: [0.2, -0.75, 0.25] })); S.stm.renderOrder = 4;
    /* røyken som rives løs i kastene (mørke flak med lys underside), og den bleke røyken når tårnet er slukket */
    S.rfl = add(slor(T, 30, k => { const e = k < 8 ? 0 : k < 18 ? 1 : 2, a = rnd(k, 91) * TAU; return { p: [cos(a) * 5, twY(3 + floor(rnd(k, 92) * 6)), sin(a) * 5], v: [VIND[0] * (9 + 9 * rnd(k, 93)), 2 + 3 * rnd(k, 94), VIND[1] * (9 + 9 * rnd(k, 93))], b: SLG[e][0] + GDL + 0.1 + 0.5 * rnd(k, 95), l: 3 + 2 * rnd(k, 96), z: 5 + 5 * rnd(k, 97) }; },
      { t0: 0, drag: 0.5, wind: [2.5, 1.5, -1.2], sz0: 0.5, sz1: 2.2, c: ['#b0521c', '#0e0f16', '#0a0b12'], a: 0.85, fade: 0.5, er: 0.5, roll: 0.5, ld: [0.1, -0.8, 0.4] })); S.rfl.renderOrder = 2;
    S.osm = add(slor(T, 16, k => { const a = rnd(k, 51) * TAU, r = 3.5 * rnd(k, 52); return { p: [cos(a) * r, twY(1) + rnd(k, 53) * (TTOP - twY(2)), sin(a) * r], v: [rnd(k, 54) - 0.5, 2.6 + 2 * rnd(k, 55), rnd(k, 56) - 0.5], b: rnd(k, 57) * 9, l: 9, z: 2.6 + 2.4 * rnd(k, 58) }; },
      { loop: 1, drag: 0.4, wind: [3, 0.6, -1.9], sz0: 0.5, sz1: 2.4, c: ['#c9d4e6', '#4b566c', '#7a879c'], a: 0, fade: 0.5, er: 0.55, roll: 0.3, ld: [0.5, 0.6, 0.25] })); S.osm.renderOrder = 4;
    /* landet: bakken, åsen med trær, en rygg bak, og byen (mørke hus uten folk) */
    const byU = S.byU = K.uv(new T.Vector4(1, 0, -1e4, -1e4)), bsU = S.bsU = K.uv(0), fpU = K.uv(new T.Vector3(0, twY(4), 0)), vpU = S.vpU = K.uv(new T.Vector3(0, 60, 0)), vaU = S.vaU = K.uv(new T.Vector4(1, 0, 0, 0));
    const land = (a, b, vs, gn) => K.shader(vs || null, FS_BY, { uBy: byU, uBs: bsU, uFp: fpU, uVp: vpU, uVa: vaU, uGn: K.uv(gn || 0), uBa: K.uv(K.u3(a)), uBb: K.uv(K.u3(b)) }, { side: T.DoubleSide });
    { const m = add(new T.Mesh(new T.PlaneGeometry(4600, 970).rotateX(-PI / 2), land('#07090c', '#090b10', null, 0.07))); m.position.set(0, 0, 65); }
    { const m = add(new T.Mesh(new T.SphereGeometry(1, 36, 12), land('#06080a', '#0a0d10'))); m.scale.set(74, TW.y + 0.4, 74); }
    { const d = new T.Object3D(), put = (m, i) => { d.updateMatrix(); m.setMatrixAt(i, d.matrix); };
      const N = 440, bod = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), land('#0d0c0e', '#0b0c10', VSI, 1), N), rg = new T.ConeGeometry(0.9, 1, 4).toNonIndexed(); rg.computeVertexNormals(); const tak = new T.InstancedMesh(rg, land('#0d0c0e', '#0a0b10', VSI, 1), N);
      for (let i = 0; i < N; i++) { let x = 0, z = 0; for (let k = 0; k < 9; k++) { x = (rnd(i, 201 + k) - 0.5) * (i < 260 ? 420 : 760); z = i < 260 ? -130 + rnd(i, 221 + k) * 375 : -400 + rnd(i, 221 + k) * 300; const sq = c01(((x - 30) * 32 + (z - 50) * 54) / 3940); if (Math.hypot(x, z) > 80 && !(abs(x + 27) < 10 && z > 60) && Math.hypot(x - 30 - 32 * sq, z - 50 - 54 * sq) > 16) break; }
        const w = 6 + 6 * rnd(i, 241), dd = 6 + 6 * rnd(i, 242), h = 3 + 2.8 * rnd(i, 243), rh = 2 + 1.8 * rnd(i, 244), ry = floor(rnd(i, 245) * 4) * 0.2 - 0.3;
        d.position.set(x, h / 2, z); d.rotation.set(0, ry, 0); d.scale.set(w, h, dd); put(bod, i); d.position.set(x, h + rh / 2, z); d.rotation.set(0, ry + PI / 4, 0); d.scale.set(w * 0.86, rh, dd * 0.86); put(tak, i); }
      bod.frustumCulled = false; tak.frustumCulled = false; add(bod); add(tak);
      const NT = 80, tg = new T.ConeGeometry(1, 1, 6), tre = new T.InstancedMesh(tg, land('#04070a', '#05090a', VSI), NT);
      for (let i = 0; i < NT; i++) { const a = rnd(i, 261) * TAU, r = 24 + 46 * Math.sqrt(rnd(i, 262)), h = 7 + 6 * rnd(i, 263), y0 = (TW.y + 0.4) * Math.sqrt(max(0, 1 - (r / 74) * (r / 74))); d.position.set(cos(a) * r, y0 + h / 2 - 0.5, sin(a) * r); d.rotation.set(0, 0, 0); d.scale.set(2 + 1.4 * rnd(i, 264), h, 2 + 1.4 * rnd(i, 264)); put(tre, i); }
      tre.frustumCulled = false; add(tre); }
    /* havet med virvelen, øyene, og sløret (røyken som går med vinden ut over havet og ned i virvelen) */
    const rockSea = K.rockMat({ a: '#0b0f17', b: '#1a2230', lv: 0, hot: 0, sc: 0.3, ck: 0.8, tint: [0.05, 0.07, 0.1] });
    S.hU = { uHc: K.uv(new T.Vector3(W0[0], SJO, W0[2])), uVv: K.uv(new T.Vector4(13, 20, 3, 1.25)), uHv: K.uv(new T.Vector4(0.5, 0, 1, 0)), uDeep: K.uv(K.u3('#040b16')), uSkA: K.uv(K.u3('#33465e')), uSkB: K.uv(K.u3('#070c18')), uMoon: K.uv(new T.Vector3(MOON[0], MOON[1], MOON[2])), uVei: K.uv(1),
      uIs: K.uv(OY.map(o => new T.Vector4(o[0], o[1], o[2] * 0.92, 0))), uVs: K.uv([[150, -40, 14, 0.8], [-110, 60, 16, 0.7], [70, 120, 10, 0.6], [-60, -150, 12, 0.6]].map(o => new T.Vector4(o[0], o[1], o[2], o[3]))) };
    S.hav = add(new T.Mesh(skive(T, 0.5, 3900, 112, 128), K.shader(VS_HAV, FS_HAV, S.hU))); S.hav.position.set(W0[0], SJO, W0[2]); S.hav.frustumCulled = false;
    OY.forEach(o => { const m = add(K.boulder(o[2], o[4], { sy: o[3] / o[2], j: 0.3, mat: rockSea })); m.position.set(W0[0] + o[0], SJO - 5, W0[2] + o[1]); });
    const slr = c => K.shader(null, FS_SLR, { uSl: K.uv(new T.Vector4(0, 0, 0, 0.5)), uSc: K.uv(K.u3(c)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }));
    S.slr = add(baand(T, 140, bez([3, TTOP + 2, -1], [230, TTOP + 30, -120], [W0[0] + 80, 150, W0[2] + 1500], [W0[0] + 20, 46, W0[2] + 250]), s => 7 + 90 * s, slr('#aab6c8'))); S.slr.renderOrder = 5;
    S.slr2 = add(baand(T, 170, s => { const a = PI / 2 - s * TAU * 1.7, r = mix(250, 3, Math.pow(s, 0.75)); return [W0[0] + cos(a) * r, mix(46, -13, s * s), W0[2] + sin(a) * r]; }, s => mix(30, 3, s), slr('#b9c6d8'))); S.slr2.renderOrder = 5;
    /* under virvelen: bunnen med hullet, steiner rundt det, røret av bobler ned i det, og bobler som stiger */
    const rockDeep = S.rockDeep = K.rockMat({ a: '#0b1620', b: '#1b2c3a', lv: 0, hot: 0, sc: 0.35, ck: 0.8, tint: [0.03, 0.07, 0.09] });
    S.bunnM = K.shader(null, FS_BUNN, { uBn: K.uv(new T.Vector4(0.5, W0[0], W0[2], 18)), uBc: K.uv(K.u3('#27384a')), uBp: K.uv(0.5) }, { side: T.DoubleSide });
    { const m = add(new T.Mesh(new T.RingGeometry(9, 260, 48, 6).rotateX(-PI / 2), S.bunnM)); m.position.set(W0[0], SBUNN, W0[2]); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rnd(i, 61), r = 10 + 3 * rnd(i, 62), m = add(K.boulder(2.2 + 2.4 * rnd(i, 63), 70 + i, { sy: 0.7 + 0.5 * rnd(i, 64), mat: rockDeep })); m.position.set(W0[0] + cos(a) * r, SBUNN - 0.5, W0[2] + sin(a) * r); }
    { const m = add(new T.Mesh(new T.CylinderGeometry(9.5, 12, 40, 28, 1, true), rockDeep)); m.position.set(W0[0], SBUNN - 20, W0[2]); }
    S.trk = add(roer(T, 40, 44, v => [mix(6.5, 3.2, Math.pow(v, 0.7)) * (1 + 0.5 * Math.exp(-v * 14)), mix(SJO - 1, SBUNN - 34, v), W0[0] + 1.4 * sin(v * 9), W0[2] + 1.4 * cos(v * 7)], K.shader(null, FS_TRAKT, { uTr: K.uv(new T.Vector4(1.2, 3, 1, 0)), uTc: K.uv(K.u3('#9fdcf2')) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))));
    S.plk = add(korn(T, 260, i => { const a = rnd(i, 501) * TAU, r = 2 + 9 * rnd(i, 502), v = 5 + 13 * rnd(i, 503) * rnd(i, 504); return { p: [W0[0] + cos(a) * r, SJO - 6 + 3 * rnd(i, 505), W0[2] + sin(a) * r], v: [cos(a) * v * 0.7, 13 + 17 * rnd(i, 506), sin(a) * v * 0.7], b: 0.25 * rnd(i, 507), l: 1.6 + 1.2 * rnd(i, 508), z: 1 + 2.4 * rnd(i, 509) * rnd(i, 510) }; },
      { t0: TPL, g: 9.8, drag: 0.25, len: 0.05, px: 300, min: 1.4, max: 12, c: ['#f2fbff', '#b9d6ea', '#6f95b4'], fade: 0.6, a: 0.85 })); S.plk.renderOrder = 6;
    S.pls = add(slor(T, 14, k => { const a = rnd(k, 511) * TAU, r = 4 + 9 * rnd(k, 512); return { p: [W0[0] + cos(a) * r, SJO - 3, W0[2] + sin(a) * r], v: [cos(a) * 5, 7 + 9 * rnd(k, 513), sin(a) * 5], b: 0.05 + 0.3 * rnd(k, 514), l: 2.2 + 1.2 * rnd(k, 515), z: 4 + 4 * rnd(k, 516) }; },
      { t0: TPL, drag: 1.1, wind: [0, -1.5, 0], sz0: 0.4, sz1: 2.2, c: ['#e6f1fb', '#5c7390', '#7f93ad'], a: 0.7, fade: 0.4, er: 0.8, roll: 0.5, ld: [0.3, 0.7, 0.2] })); S.pls.renderOrder = 6;
    S.bob = add(K.pts(200, i => { const a = rnd(i, 71) * TAU, r = 3 + 9 * rnd(i, 72); return { p: [W0[0] + cos(a) * r, SBUNN - 20 + rnd(i, 73) * 70, W0[2] + sin(a) * r], v: [-sin(a) * 1.5, 2 + 3 * rnd(i, 74), cos(a) * 1.5], b: rnd(i, 75) * 5, l: 5, z: 0.25 + 0.35 * rnd(i, 76) }; },
      { loop: 1, add: 1, sway: 0.5, px: 220, c: ['#dff6ff', '#9fd8ee', '#4f9cc0'], fade: 0.7, a: 0.7, min: 1.5 })); };

  /* ---------- D: dypet, kammeret der han sover (gulvet i y = DY) ---------- */
  const dypet = (T, S) => { const D = S.Dg = new T.Group(); D.position.set(0, DY, 0); S.scene.add(D); const add = m => { D.add(m); return m; }, rock = S.rockDeep;
    S.gulvM = K.shader(null, FS_BUNN, { uBn: K.uv(new T.Vector4(0.6, 0, 0, 13)), uBc: K.uv(K.u3('#2a3d4e')), uBp: K.uv(0.8) }, { side: T.DoubleSide });
    add(new T.Mesh(new T.CircleGeometry(100, 64).rotateX(-PI / 2), S.gulvM));
    add(K.cliff({ r: 64, h: 48, y0: -3, n: 52, m: 8, seed: 9, rough: 5, back: -3, ledge: 1.6, steps: 4, mat: rock }));
    for (let i = 0; i < 16; i++) { const a = rnd(i, 301) * TAU, r = 11 + 40 * rnd(i, 302), m = add(K.boulder(1.2 + 3.6 * rnd(i, 303), 310 + i, { sy: 0.5 + 0.6 * rnd(i, 304), flat: 1, mat: rock })); m.position.set(cos(a) * r, -0.3, sin(a) * r); }
    /* taren: en skog av lange blad i en ring rundt ham */
    { const N = 84, g = new T.PlaneGeometry(1, 1, 1, 9).translate(0, 0.5, 0), aK = new Float32Array(N * 4), d = new T.Object3D(); g.setAttribute('aK', new T.InstancedBufferAttribute(aK, 4));
      S.sgU = K.uv(new T.Vector4(0, 0, 0, 0)); const m = S.tare = new T.InstancedMesh(g, K.shader(VS_TARE, FS_TARE, { uSg: S.sgU }, { side: T.DoubleSide }), N);
      for (let i = 0; i < N; i++) { let a = 0, r = 0; for (let k = 0; k < 12; k++) { a = rnd(i, 321 + 17 * k) * TAU; r = 16 + 34 * Math.sqrt(rnd(i, 322 + 17 * k)); if (![[-5, 7.5], [-7.5, 4.2], [-6.5, 9.5], [-3, 12]].some(q => Math.hypot(cos(a) * r - q[0], sin(a) * r - q[1]) < 12)) break; } const h = 5 + 8 * rnd(i, 323); d.position.set(cos(a) * r, 0, sin(a) * r); d.rotation.set(0, rnd(i, 324) * TAU, 0); d.scale.set(0.9 + 0.8 * rnd(i, 325), h, 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); aK[i * 4] = rnd(i, 326); }
      m.frustumCulled = false; add(m); }
    /* lyset ovenfra: stråler ned gjennom hullet i taket, og støv som driver i dem */
    S.bmD = add(K.beams(8, i => ({ p: [(rnd(i, 81) - 0.5) * 6, 47, (rnd(i, 82) - 0.5) * 6], d: [(rnd(i, 83) - 0.5) * 0.22, -1, (rnd(i, 84) - 0.5) * 0.22], l: 44 + 5 * rnd(i, 85), w: 1.1 + 1.4 * rnd(i, 86), w1: 4.5 + 4 * rnd(i, 87), s: rnd(i, 88) }), { t0: -100, rise: 1, c: '#6fbfe0', core: 0.2, a: 0.4 }));
    S.stov = add(K.pts(170, i => ({ p: [(rnd(i, 331) - 0.5) * 50, rnd(i, 332) * 26, (rnd(i, 333) - 0.5) * 50], v: [(rnd(i, 334) - 0.5) * 0.3, 0.05 + 0.15 * rnd(i, 335), (rnd(i, 336) - 0.5) * 0.3], b: rnd(i, 337) * 12, l: 12, z: 0.12 + 0.2 * rnd(i, 338) }),
      { loop: 1, add: 1, sway: 0.6, px: 200, c: ['#8fd6ee', '#6fb8d6', '#3f88a8'], fade: 0.7, a: 0.5, min: 1.2 }));
    /* de levende lysene */
    { const N = 420, g = new T.BufferGeometry(), P = new Float32Array(N * 3), L = new Float32Array(N * 4); for (let i = 0; i < N; i++) L.set([rnd(i, 341) * TAU, 9 + 30 * Math.sqrt(rnd(i, 342)), 0.6 + 15 * rnd(i, 343) * rnd(i, 344), rnd(i, 345)], i * 4);
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aL', new T.BufferAttribute(L, 4));
      S.lyU = { uLy: K.uv(new T.Vector4(0, 0, 0, 1)), uLc: K.uv(new T.Vector3(0, DY, 0)), uLh: K.uv(new T.Vector3(0, DY + 3, 2)) };
      S.lys = new T.Points(g, K.shader(VS_LYS, FS_LYS, S.lyU, K.blend.add())); S.lys.frustumCulled = false; add(S.lys); }
    /* virvelen som når ned til ham: smal oppe, og den åpner seg rundt ham nederst */
    S.trk2 = add(roer(T, 40, 44, v => [1.3 + 1.0 * (1 - v) + 1.4 * Math.pow(v, 10), mix(47, 0.2, v), 0.9 * sin(v * 8) * (1 - v), 0.9 * cos(v * 6) * (1 - v)], K.shader(null, FS_TRAKT, { uTr: K.uv(new T.Vector4(0, 2.2, 0, 0)), uTc: K.uv(K.u3('#8fd4ee')) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))));
    /* v2: småfisk (streker som glimter): de går rolig rundt i kammeret og stikker til hver sin side i det øyet åpnes */
    S.fisk = [1, -1].map(sd => add(korn(T, 46, i => { const a = rnd(i + sd, 701) * TAU, r = 5 + 15 * rnd(i + sd, 702), sp = 0.35 + 0.5 * rnd(i + sd, 703), dr = rnd(i, 704) < 0.5 ? 1 : -1; return { p: [cos(a) * r - 0.5 * sp * 20 * -sin(a) * dr, 1.2 + 7.5 * rnd(i + sd, 705), sin(a) * r * 0.8 - 0.5 * sp * 20 * cos(a) * dr], v: [-sin(a) * sp * dr, (rnd(i, 706) - 0.5) * 0.1, cos(a) * sp * dr], b: 0, l: 40, z: 0.35 + 0.35 * rnd(i + sd, 707) }; },
      { t0: Q.dyp - 4, drag: 0, len: 0.55, px: 150, min: 1.3, max: 5, c: ['#cfe9f6', '#9fc6dc', '#7fa9c4'], fade: 0.95, a: 0.75, tw: 0.55, gk: 1, gd: [sd * 0.8, 0.25, 0.55], gu: [[Q.vaak - 0.02, 15, 0.45]] })));
    /* v2: slam som løftes på pusten hans mens han sover (under nebbet, i søvnens takt på 3,85 s) */
    S.pust = add(slor(T, 4, k => ({ p: [-2.5 - 0.4 * rnd(k, 721), 0.25, 0.1 + 0.6 * (rnd(k, 722) - 0.5)], v: [-0.9 - 0.5 * rnd(k, 723), 0.35 + 0.2 * rnd(k, 724), 0.5 * (rnd(k, 725) - 0.5)], b: 1.9 + 0.25 * k, l: 3.85, z: 0.55 + 0.25 * rnd(k, 726) }),
      { loop: 1, drag: 1.2, sz0: 0.4, sz1: 1.8, c: ['#6f8ea4', '#1b2e3e', '#34506a'], a: 0.42, fade: 0.3, er: 0.9, roll: 0.25, ld: [0.1, 0.8, 0.2] })); S.pust.renderOrder = 3;
    /* v2: slammet (slør langs bunnen) når han reiser seg, og kastet når han skyter opp */
    S.slam = add(slor(T, 22, k => { const e = k < 8 ? 0 : 1, a = rnd(k, 711) * TAU, r = 1.5 + 4 * rnd(k, 712), v = e ? 3 + 5 * rnd(k, 713) : 0.6 + 1.2 * rnd(k, 713); return { p: [cos(a) * r, 0.5, sin(a) * r], v: [cos(a) * v, 0.5 + 1.2 * rnd(k, 714) + 1.5 * e, sin(a) * v], b: e ? TL + 0.25 * rnd(k, 715) : TL - 0.75 + 0.6 * rnd(k, 715), l: 3.0 + 1.6 * rnd(k, 716), z: 1.3 + 1.3 * rnd(k, 717) + 0.3 * e }; },
      { t0: 0, drag: 1.5, sz0: 0.4, sz1: 2.0, c: ['#7f9db2', '#1f3344', '#3a5468'], a: 0.42, fade: 0.4, er: 0.7, roll: 0.3, ld: [0.1, 0.8, 0.3] })); S.slam.renderOrder = 3;
    /* sanden som virvles opp når han våkner og skyter opp, og boblene etter ham opp sjakta */
    S.sand = add(K.pts(150, i => { const a = rnd(i, 351) * TAU, r = 2 + 6 * Math.sqrt(rnd(i, 352)), v = 1.5 + 4 * rnd(i, 353); return { p: [cos(a) * r, 0.2, sin(a) * r], v: [cos(a) * v, 0.4 + 1.6 * rnd(i, 354), sin(a) * v], b: rnd(i, 355) * 0.5, l: 3 + 2.5 * rnd(i, 356), z: 2 + 3 * rnd(i, 357) }; },
      { t0: -1e5, shade: 1, drag: 1.4, px: 170, sz0: 0.5, sz1: 3.2, c: ['#6f8ba0', '#3f5a70', '#1c2e3e'], fade: 0.3, a: 0.6 }));
    S.spor = add(K.pts(220, i => { const y = 2 + 44 * rnd(i, 361), a = rnd(i, 362) * TAU, r = 0.6 + 2.2 * rnd(i, 363); return { p: [cos(a) * r, y, sin(a) * r], v: [cos(a) * 0.8, 2.5 + 3 * rnd(i, 364), sin(a) * 0.8], b: stigB(y) + rnd(i, 365) * 0.25, l: 1.6 + 1.4 * rnd(i, 366), z: 0.3 + 0.5 * rnd(i, 367) }; },
      { t0: Q.stig, add: 1, sway: 0.4, px: 110, c: ['#eafaff', '#a9e0f4', '#5fa8cc'], fade: 0.6, a: 0.8, min: 1.5 })); };

  /* ---------- E: hula (bassenget i y = 0, fossen i −z, hullet i taket oppe til høyre) ---------- */
  const hula = (T, S) => { const E = S.E = new T.Group(); S.scene.add(E); const add = m => { E.add(m); return m; };
    const rock = S.rockE = K.rockMat({ a: '#0e1820', b: '#30485a', lv: 0, hot: 0, sc: 0.4, ck: 0.9, rough: 1.1, tint: [0.04, 0.08, 0.1] });
    S.kU = { uRg: K.uv([0, 1, 2, 3].map(() => new T.Vector4())), uBu: K.uv(new T.Vector4(HOME[0], HOME[2], 3, 0)), uKv: K.uv(new T.Vector4(HOME[0], HOME[2], 0.5, 0.8)), uKa: K.uv(K.u3('#03141c')), uKb: K.uv(K.u3('#0c3340')),
      uFd2: K.uv(new T.Vector3(0, 0, -1)), uMn: K.uv(new T.Vector3(MAAL[0], MAAL[2], 0.3)), uKl: K.uv(new T.Vector4(1, 1, -19, 6)) };
    S.kulp = add(new T.Mesh(skive(T, 0.4, 34, 44, 96), K.shader(VS_KULP, FS_KULP, S.kU))); S.kulp.frustumCulled = false;
    add(K.cliff({ r: 31, h: 46, y0: -4, n: 56, m: 9, seed: 5, rough: 4, back: -2.2, ledge: 1.1, steps: 4, mat: rock }));
    { const m = add(new T.Mesh(new T.SphereGeometry(48, 40, 18, 0, TAU, 0.18, PI / 2 - 0.18), rock)); m.scale.set(1, 0.8, 1); m.position.set(0, 12, 0); m.rotation.set(-0.3, 0, -0.32); }
    /* fossen: et bredt forheng ut av en kløft øverst, bøyd litt fram nederst */
    S.fU = { uFo: K.uv(new T.Vector4(0, HOME[0], 1, 0.55)), uFl: K.uv(new T.Vector3(-6, 15, 15)) };   /* månelyset treffer fossen til venstre for ham (ingenting lyst og smalt rett under ham) */
    { const g = new T.PlaneGeometry(21, 38, 28, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), lo = 1 - (y + 19) / 38; p.setZ(i, -0.012 * x * x + 2.2 * lo * lo); }
      S.foss = add(new T.Mesh(g, K.shader(VS_FOSS, FS_FOSS, S.fU, Object.assign(K.blend.soft(), { side: T.DoubleSide })))); S.foss.position.set(0, 18.6, -25.5); S.foss.renderOrder = 1; S.foss.frustumCulled = false; }
    { const m = add(K.boulder(9, 11, { sx: 1.9, sy: 0.5, sz: 0.9, mat: rock })); m.position.set(0, 41, -30); const n = add(K.boulder(12, 12, { sx: 1.5, sy: 2.4, sz: 0.4, mat: rock })); n.position.set(0, 12, -29.5); }
    S.mist = add(K.pts(150, i => ({ p: [(rnd(i, 91) - 0.5) * 22, 0.3 + rnd(i, 92) * 2, -24 + rnd(i, 93) * 3.5], v: [(rnd(i, 94) - 0.5) * 1.6, 0.5 + 1.5 * rnd(i, 95), 0.8 + 1.8 * rnd(i, 96)], b: rnd(i, 97) * 7, l: 7, z: 3 + 4 * rnd(i, 98) }),
      { loop: 1, shade: 1, drag: 0.8, px: 150, sz0: 0.6, sz1: 2.6, c: ['#9fb9c8', '#6f8fa3', '#3a566a'], fade: 0.35, a: 0.3 })); S.mist.renderOrder = 2;
    /* månestrålen gjennom hullet i taket (hellig_lys.md: ett lys med en grunn; den synes der fossens dusj er) */
    S.bm = add(K.beams(9, i => { const a = i / 9 * TAU, r = 5.5 * Math.sqrt(rnd(i, 101)); return { p: [HULL[0] + cos(a) * r, HULL[1] - 1, HULL[2] + sin(a) * r], d: [-MOONE[0] + (rnd(i, 102) - 0.5) * 0.06, -MOONE[1], -MOONE[2] + (rnd(i, 103) - 0.5) * 0.06], l: 80, w: 1.6 + 1.6 * rnd(i, 104), w1: 6 + 4 * rnd(i, 105), s: rnd(i, 106) }; },
      { t0: -100, rise: 1, c: '#a9d4ee', core: 0.35, a: 0.5 })); S.bm.renderOrder = 3;
    /* dryppsteiner i taket (aldri rett under ham), og steiner langs kanten */
    for (let i = 0; i < 16; i++) { const a = -0.4 + i / 16 * TAU, r = 15 + 12 * rnd(i, 121), h = 3 + 5.5 * rnd(i, 122), m = add(K.spike(h, 0.5 + 0.6 * rnd(i, 123), 130 + i, { mat: rock })); m.rotation.x = PI; m.position.set(cos(a) * r, 12 + 38.4 * Math.sqrt(max(0.05, 1 - (r / 48) * (r / 48))) - 0.4, sin(a) * r); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + rnd(i, 141) * 0.25, r = 27 + 3.5 * rnd(i, 142), m = add(K.boulder(1.6 + 2.6 * rnd(i, 143), 150 + i, { sy: 0.6 + 0.6 * rnd(i, 144), mat: rock })); m.position.set(cos(a) * r, -0.5, sin(a) * r); }
    { const m = add(K.boulder(5, 171, { sx: 1.5, sy: 0.34, sz: 1.1, flat: 1, mat: rock })); m.position.set(-8, -0.25, 13.6); S.stein = m; }
    /* sprutet og disen fra vingeslaget, og vannet som renner av ham (biter i figurens piksler, KORT §1) */
    /* v2: sprutet fra brølets slag er en ring av dråper (streker langs farten) som går utover over bassenget, ikke prikker */
    S.spr = add(korn(T, 320, i => { const a = rnd(i, 111) * TAU, r = 3 + 17 * Math.sqrt(rnd(i, 112)), v = 6 + 8 * rnd(i, 113); return { p: [HOME[0] + cos(a) * r, 0.15, HOME[2] + sin(a) * r], v: [cos(a) * v, 2.5 + 6.5 * rnd(i, 114) * (1.4 - r / 30), sin(a) * v], b: r / 15 + rnd(i, 115) * 0.12, l: 1.3 + 1.1 * rnd(i, 116), z: 0.6 + 1.3 * rnd(i, 117) * rnd(i, 118) }; },
      { t0: -1e5, g: 9.8, drag: 0.3, len: 0.045, px: 180, min: 1.2, max: 5.5, c: ['#eaf6ff', '#a9cbe0', '#6890ad'], fade: 0.6, a: 0.6, floor: -0.2 })); S.spr.renderOrder = 4;
    /* v2: krona når han bryter flaten: dråper som kastes opp og ut i en ring og faller ned igjen */
    S.krn = add(korn(T, 260, i => { const a = rnd(i, 121) * TAU, r = 1.2 + 2.4 * rnd(i, 122), v = 2 + 6 * rnd(i, 123); return { p: [HOME[0] + cos(a) * r, 0.1, HOME[2] + sin(a) * r], v: [cos(a) * v, 6 + 9 * rnd(i, 124) * rnd(i, 125) + 3, sin(a) * v], b: 0.28 * rnd(i, 126), l: 1.4 + 1.2 * rnd(i, 127), z: 0.6 + 1.5 * rnd(i, 128) * rnd(i, 129) }; },
      { t0: Q.flate, g: 9.8, drag: 0.25, len: 0.045, px: 170, min: 1.2, max: 5, c: ['#eaf6ff', '#a9cbe0', '#6890ad'], fade: 0.65, a: 0.6, floor: -0.15 })); S.krn.renderOrder = 4; S.krn.visible = false;
    S.dsk = add(slor(T, 12, k => { const a = rnd(k, 141) * TAU, r = 1 + 2.5 * rnd(k, 142), v = 1.5 + 3 * rnd(k, 143); return { p: [HOME[0] + cos(a) * r, 0.5 + rnd(k, 144), HOME[2] + sin(a) * r], v: [cos(a) * v, 1.5 + 3.5 * rnd(k, 145), sin(a) * v], b: 0.05 + 0.4 * rnd(k, 146), l: 1.8 + 1.2 * rnd(k, 147), z: 1.5 + 1.5 * rnd(k, 148) }; },
      { t0: Q.flate, drag: 1.2, wind: [0, -0.8, 0], sz0: 0.45, sz1: 2.1, c: ['#d7e9f6', '#223a50', '#6a8aa4'], a: 0.5, fade: 0.4, er: 0.85, roll: 0.5, ld: [0.5, 0.7, 0.2] })); S.dsk.renderOrder = 4; S.dsk.visible = false;
    S.soyU = { uSo: K.uv(new T.Vector4(0, 1.7, 0, 0)) };
    S.soy = add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 28, 8, true).translate(0, 0.5, 0), K.shader(VS_SOY, FS_SOY, S.soyU, Object.assign(K.blend.soft(), { side: T.DoubleSide })))); S.soy.position.set(HOME[0], -0.1, HOME[2]); S.soy.visible = false; S.soy.renderOrder = 3; S.soy.frustumCulled = false;
    /* v2: skodda fra brølets slag: slør som presses ut over vannet i en ring, og månestrålen lyser den opp bak ham (en kald glorie som dør på et drøyt sekund) */
    S.skd = add(slor(T, 22, k => { const a = rnd(k, 131) * TAU, r = 2.5 + 5 * rnd(k, 132), v = 5 + 4 * rnd(k, 133); return { p: [HOME[0] + cos(a) * r, 0.6 + 1.2 * rnd(k, 134), HOME[2] + sin(a) * r], v: [cos(a) * v, 0.8 + 1.8 * rnd(k, 135), sin(a) * v], b: 0.06 + r / 22 + 0.1 * rnd(k, 136), l: 2.3 + 1.3 * rnd(k, 137), z: 2.4 + 2 * rnd(k, 138) }; },
      { t0: Q.brol, drag: 1.5, sz0: 0.45, sz1: 1.8, c: ['#cfe4f4', '#1e3348', '#5f7f9a'], a: 0.5, fade: 0.35, er: 0.9, roll: 0.5, ld: [0.5, 0.7, 0.2] })); S.skd.renderOrder = 4; S.skd.visible = false;
    S.glo = add(K.light(1, '#8fbfe0')); S.glo.scale.setScalar(30); S.glo.position.set(HOME[0] + 0.5, HOME[1] + 10, HOME[2] - 8); S.glo.renderOrder = 1; S.glo.visible = false;
    S.drp = add(K.pts(260, i => { const a = rnd(i, 151) * TAU, r = 0.4 + 2.4 * rnd(i, 152), v = 0.8 + 2.6 * rnd(i, 153); return { p: [HOME[0] + cos(a) * r, -0.2 + 2.6 * rnd(i, 154), HOME[2] + sin(a) * r], v: [cos(a) * v, 5 + 8 * rnd(i, 155), sin(a) * v], b: 0.9 * rnd(i, 156), l: 1.3 + 0.9 * rnd(i, 157), z: 0.6 + 0.8 * rnd(i, 158) }; },
      { t0: -1e5, add: 1, g: 9.8, px: 70, min: 1.6, c: ['#f4fcff', '#bfe4f6', '#7fb4d6'], fade: 0.8, a: 0.9, floor: -0.1 }));
    S.drp2 = add(K.pts(220, i => { const sd = i % 2 ? 1 : -1, d = 1 + 6.5 * rnd(i, 161), v = 3 + 6 * rnd(i, 162); return { p: [sd * d * 0.75, 0.4 * rnd(i, 163) + d * 0.25, (rnd(i, 164) - 0.5) * 1.6 - d * 0.1], v: [sd * v * 0.75, 3 + 5 * rnd(i, 165), (rnd(i, 166) - 0.5) * 4 + 1], b: d * 0.035 + 0.25 * rnd(i, 167), l: 1.2 + 0.9 * rnd(i, 168), z: 0.6 + 0.8 * rnd(i, 169) }; },
      { t0: -1e5, add: 1, g: 9.8, px: 70, min: 1.6, c: ['#f4fcff', '#bfe4f6', '#7fb4d6'], fade: 0.8, a: 0.9, floor: -0.1 })); };

  /* ---------- Figuren: spillets egne klipp, og det vi legger oppå ----------
     Figuren står i S.figs, og klippene skrives i late (etter at motoren har satt benene; alle bindingene skrives, som Shadow Mewtwo sm6c). S.mq = [[klipp, tid, vekt], …]
     settes i hvert bilde. Oppå klippet (S.ov, også i late): vingene holdt ute i bunnen av slaget (wl), brølet fra spillets brøleklipp i grupper (rj kjeven, rh nakken og
     hodet, rs brystet, rt halen), øyelokkene, dreininger om akser i figurens ramme (X venstre, Y opp, Z fram) og et sikte for hodet. Alt er rene funksjoner av tiden. */
  const CL = { sov: '00281_sleep01_loop', vaakn: '00282_sleep01_end', stig: '00151_jumpup01_loop', svev: '20001_battlewait01_loop', svev2: 'svev2', brol: '20300_roar01' }, SC = 5.2 / 1.68;
  const NAKKE = ['neck_01', 'neck_02', 'neck_03', 'neck_04', 'head'], KJEVE = ['jaw_01', 'jaw_02'], HALE = Array.from({ length: 9 }, (_, i) => 'tail_0' + (i + 1)), LOKK = ['left_eyelid_a', 'left_eyelid_b', 'right_eyelid_a', 'right_eyelid_b'];
  const FING = ['index_01', 'index_02', 'middle_01', 'middle_02', 'middle_03', 'ring_01', 'ring_02', 'ring_03', 'pinky_01', 'pinky_02', 'pinky_03', 'thumb_01', 'thumb_02', 'thumb_03'];
  const VINGER = ['left', 'right'].flatMap(s => ['shoulder', 'arm_01', 'arm_02', 'hand'].concat(FING).map(n => s + '_' + n));
  const klipp = S => { for (const k in S.acts) S.acts[k].enabled = false;
    for (const [n, tm, w] of S.mq || []) { const c = S.clips[CL[n] || n]; if (!c || !(w > 0)) continue; let a = S.acts[n];
      if (!a) { a = S.acts[n] = S.mx.clipAction(c); a.setLoop(S.T.LoopOnce, 1); a.clampWhenFinished = true; a.play(); }
      a.enabled = true; a.paused = false; a.play(); a.setEffectiveWeight(w); a.time = min(max(tm, 0), c.duration - 1e-3); }
    S.mx.update(0);
    const mx = S.mx, Bd = mx._bindings || [], ai = mx._accuIndex; for (let i = 0, n = mx._nActiveBindings || 0; i < n; i++) { const pm = Bd[i], st = pm.valueSize; pm.binding.setValue(pm.buffer, ai * st + st); } };
  /* drei et ben om en akse gitt i figurens ramme (oppå klippet; kall innenfra og ut) */
  const rotW = (T, F, n, ax, ang) => { const b = F.bones[n]; if (!b || !ang) return; const q = F._t || (F._t = { a: new T.Quaternion(), b: new T.Quaternion(), c: new T.Quaternion(), v: new T.Vector3() });
    F.root.getWorldQuaternion(q.c); q.v.set(ax[0], ax[1], ax[2]).applyQuaternion(q.c).normalize(); b.parent.getWorldQuaternion(q.a); q.b.setFromAxisAngle(q.v, ang);
    q.c.copy(q.a).invert().multiply(q.b).multiply(q.a); b.quaternion.premultiply(q.c); };
  /* siktet: ansiktet (hodets z-akse) dreies mot et punkt; blikket leder (hodet 60 %, de to øverste nakkeleddene resten). s = [x, y, z, vekt, største vinkel] */
  const sikt = (T, F, s) => { const B = F.bones, h = B.head; if (!h || !(s[3] > 0)) return; const q = F._s || (F._s = { p: new T.Vector3(), f: new T.Vector3(), d: new T.Vector3(), q: new T.Quaternion(), ax: new T.Vector3(), a: new T.Quaternion(), b: new T.Quaternion(), c: new T.Quaternion() });
    h.getWorldPosition(q.p); h.getWorldQuaternion(q.q); q.f.set(0, 0, 1).applyQuaternion(q.q).normalize(); q.d.set(s[0], s[1], s[2]).sub(q.p).normalize();
    let ang = Math.acos(max(-1, min(1, q.f.dot(q.d)))); if (ang < 1e-4) return; q.ax.crossVectors(q.f, q.d).normalize(); ang = min(ang, s[4] || 0.7) * s[3];
    for (const [n, k] of [['neck_03', 0.2], ['neck_04', 0.2], ['head', 0.6]]) { const b = B[n]; if (!b) continue; b.parent.getWorldQuaternion(q.a); q.b.setFromAxisAngle(q.ax, ang * k); q.c.copy(q.a).invert().multiply(q.b).multiply(q.a); b.quaternion.premultiply(q.c); } };
  const oppaa = (T, S, F, o) => { const B = F.bones, sl = (L, Qs, w) => { if (!(w > 0)) return; for (const n of L) { const b = B[n], q = Qs[n]; if (b && q) b.quaternion.slerp(q[0], min(1, w)); } };
    sl(VINGER, S.qUte, o.wl); sl(KJEVE, S.qBrol, o.rj); sl(NAKKE, S.qBrol, o.rh); sl(['spine_01', 'spine_02'], S.qBrol, o.rs); sl(HALE, S.qBrol, o.rt);
    for (const [Qs, w] of [[S.qLukk, o.lukk], [S.qAapen, o.aapne]]) if (w > 0) for (const n of LOKK) { const b = B[n], q = Qs[n]; if (b && q) { b.quaternion.slerp(q[0], w); b.position.lerp(q[1], w); } }
    for (const [n, ax, ang] of o.rot || []) rotW(T, F, n, ax, ang);
    if (o.sikt) sikt(T, F, o.sikt); };
  const makeFig = (T, S) => { const gl = K.model('lugia'), g = S.gr = K.figure(gl, { map: { Head: 'head', Jaw: 'jaw_01' }, rules: [[/_eye$/, { eye: 1, atlas: 0 }]] });
    g.root.scale.setScalar(SC); g.root.rotation.order = 'YXZ'; S.scene.add(g.root); S.figs.push(g);
    S.mx = new T.AnimationMixer(gl.scene); S.clips = {}; S.acts = {}; for (const c of gl.animations || []) S.clips[c.name.replace(/^pm0249_00_00_/, '')] = c;
    /* v2: spillets klipp for flukt framover flytter roten fram (origin: 7,6 og 10,8 m per sløyfe). Filmens bane flytter figuren, så den jevne farten tas ut av sporet (gyngingen står) */
    for (const k of [KFS, KFF, KSW, KSL]) { const c = S.clips[k], tr = c && c.tracks.find(q => /^origin(_\d+)?\.position$/.test(q.name)); if (tr) { const v = tr.values, tm = tr.times, n = tm.length, d = tm[n - 1] - tm[0] || 1; const e = [v[3 * n - 3] - v[0], v[3 * n - 2] - v[1], v[3 * n - 1] - v[2]]; for (let i = 0; i < n; i++) { const f = (tm[i] - tm[0]) / d; v[3 * i] -= e[0] * f; v[3 * i + 1] -= e[1] * f; v[3 * i + 2] -= e[2] * f; } } }
    if (S.clips[CL.svev]) { const c2 = S.clips[CL.svev].clone(); c2.name = 'svev2'; S.clips.svev2 = c2; }   /* samme klipp en gang til, så to tider i det kan blandes */
    const B = g.bones, ta = (n, tm, L) => { S.mq = [[n, tm, 1]]; klipp(S); const o = {}; for (const b of L) if (B[b]) o[b] = [B[b].quaternion.clone(), B[b].position.clone()]; return o; };
    S.qBrol = ta('brol', 1.0, NAKKE.concat(KJEVE, HALE, ['spine_01', 'spine_02'])); S.qUte = ta('svev', 0.4, VINGER); S.qAapen = ta('svev', 0, LOKK); S.qLukk = ta('sov', 0, LOKK);
    /* posemotoren (Opus 2.12): benlista med gruppene, posebanken (spillets klipp på faste tider; en eldre pakke uten de nye klippene får reserven) og sporene */
    const BL = S.BL = Object.keys(B).map(n => [n, B[n]]), nB = BL.length; S.BG = Int8Array.from(BL.map(([n]) => GRP.findIndex(q => q[1].test(n))));
    const cap = (c, tm) => { const k = S.clips[c] ? [c, tm] : RESERVE[c] || [KW, 0.2]; S.mq = [[k[0], k[1], 1]]; klipp(S); const q = new Float32Array(4 * nB), p = new Float32Array(3 * nB), s = new Float32Array(3 * nB);
      BL.forEach(([, b], j) => { b.quaternion.toArray(q, 4 * j); b.position.toArray(p, 3 * j); b.scale.toArray(s, 3 * j); }); return { q, p, s }; };
    const qa = new T.Quaternion(), qb = new T.Quaternion(), PB = {};
    for (const k in PBD) { const d = PBD[k], P = cap(d[0], d[1]);
      for (const gn in d[2] || {}) { const [c, tm, w] = d[2][gn], P2 = cap(c, tm), gi = GI[gn];
        for (let j = 0; j < nB; j++) if (S.BG[j] === gi) { qa.fromArray(P.q, 4 * j); qb.fromArray(P2.q, 4 * j); qa.slerp(qb, w).toArray(P.q, 4 * j); for (let c3 = 0; c3 < 3; c3++) { P.p[3 * j + c3] += (P2.p[3 * j + c3] - P.p[3 * j + c3]) * w; P.s[3 * j + c3] += (P2.s[3 * j + c3] - P.s[3 * j + c3]) * w; } } }
      PB[k] = P; }
    const spor = (names, fin, map) => ({ Q: names.map(k => PB[k].q), P: names.map(k => PB[k].p), Sc: names.map(k => PB[k].s), fin, map });
    const nA = SPOR.A.length, nE = SPOR.E.length, nH = SPOR.H.length;
    const ring = i => ((i % 12) + 12) % 12; S.TR = { M: spor(SPOR.M, 0, ring), F: spor(SPOR.F, 0, ring), D: spor(SPOR.D, 2, i => max(0, min(1, i))), A: spor(SPOR.A, nA, i => max(0, min(nA - 1, i))), E: spor(SPOR.E.concat(SPOR.H), 0, i => i < 0 ? 0 : i < nE ? i : nE + ((i - (nE - 1)) % nH)) };   /* E går rett over i svevet H, som går i ring */
    S.mq = [['sov', 0, 1]]; klipp(S);   /* tilbake i søvnen før øyet og hodet måles (kameraet på øyet) */
    g.root.position.set(0, DY, 0); g.root.rotation.set(0, YS, 0); g.root.updateMatrixWorld(true); S.oye = B.left_eyelid_a.getWorldPosition(new T.Vector3()).toArray(); S.hode = B.head.getWorldPosition(new T.Vector3()).toArray();   /* øyet og hodet der han sover */
    S.mq = [['sov', 0, 1]]; S.ov = null; S.pz = null;
    g.late = F => { if (S.pz) skriv(S, S.pz); else if (S.mq) klipp(S); if (S.ov) oppaa(T, S, F, S.ov); };
    return g; };

  /* ---------- Bevegelsen ---------- */
  const YS = -1.64;                                                   /* hvilken vei han ligger i kammeret (hodet mot kameraets venstre) */
  const stigY = a => 34 * Math.pow(max(0, a), 1.6), stigB = y => Math.pow(y / 34, 1 / 1.6);   /* opp sjakta: høyden a sekunder etter at han skyter opp, og når han passerer en høyde */
  const DUR = 1.517, NED = 0.44, NEDB = 0.5, OPP = 1.17, TOPP = 65.42, T1 = 67.45, PER = 1.82;   /* svevet: klippets lengde, hvor langt ned i klippet nedslaget går (i svevet og i brølet), der oppslaget tas opp igjen, når det første nedslaget starter, når de rolige slagene starter, og slagets lengde (1/√S, aldri saktere) */
  const Y64 = -4.6, V0 = 14.6, GT = 10.1;                              /* han bryter flaten som et sprang (ekte tyngde, k = 1): roten i −4,6 med 14,6 m/s, toppen 65,45 */
  /* klippets tid i svevet: vingene løftes og spres mens han henger i toppen, ETT nedslag som lander på brølet 66,0, og så rolige slag */
  /* Ett slag, a sekunder etter toppen: klippets eget nedslag (0 → ned: vingene fra oppe til ute), en kort vending der vi blander rett over i klippets oppslag (OPP: hånda
     leder og fjærene henger etter), oppslaget, og et heng i toppen. Bunnen av klippets slag (vingene rett ned, som armer: Jazz 23.11) brukes aldri. */
  const slag = (a, ned, tn, P) => { if (a < tn) return [['svev', ned * a / tn, 1]]; const tv = 0.3;
    if (a < tn + tv) { const w = sm5((a - tn) / tv); return [['svev', ned + 0.04 * w, max(1 - w, 1e-3)], ['svev2', OPP + 0.06 * w, max(w, 1e-3)]]; }
    const v = c01((a - tn - tv) / (P - tn - tv)); return [['svev2', OPP + 0.06 + (DUR - OPP - 0.061) * (1 - Math.pow(1 - v, 2.4)), 1]]; };
  const vinge = t => GM('ving') ? [['svev', 0.32 * DUR * (1 - cos(TAU * (t - Q.ving) / 2.4)) / 2, 1]] : t < TOPP ? [['svev2', DUR - 1e-3 - 0.1 * (1 - sm5(seg(t, Q.flate + 0.6, TOPP))), 1]]
    : t < T1 ? slag(t - TOPP, NEDB, Q.brol - TOPP, T1 - TOPP) : slag((t - T1) % PER, NED, 0.5, PER);
  const slagT = t => t < TH0 + 0.45 ? Q.brol : TH0 + 0.45 + floor((t - TH0 - 0.45) / DUR) * DUR;   /* siste nedslag */
  const blunk = t => { if (t < Q.navn + 1.5) return 0; const a = (t - Q.navn) % 5.3; return a < 0.16 ? sin(PI * a / 0.16) : 0; };
  const lat = f => { let v = null; return () => v || (v = f()); };
  const FJ = lat(() => { const on = (a, b) => t => t >= a && t < b ? 1 : 0;
    const R = { rj: X.follow(on(Q.brol - 0.04, Q.brol + 2.0), { f: 4, z: 0.85, t0: Q.brol - 0.6 }), rh: X.follow(on(Q.brol - 0.06, Q.brol + 2.05), { f: 2.2, z: 0.7, t0: Q.brol - 0.6 }),
      rs: X.follow(on(Q.brol - 0.02, Q.brol + 2.1), { f: 1.6, z: 0.7, t0: Q.brol - 0.6 }), rt: X.follow(on(Q.brol + 0.1, Q.brol + 1.9), { f: 1.3, z: 0.5, t0: Q.brol - 0.6 }),
      y: X.follow(t => t < 65.75 ? Y64 + V0 * (t - Q.flate) - 0.5 * GT * (t - Q.flate) * (t - Q.flate) : HOME[1] + 0.12 * sin(TAU * (t - T1) / PER - 2.2), { f: 1.15, z: 0.7, t0: Q.flate, mf: 1 }),
      yaw: X.follow(t => t < 64.7 ? 0.3 : -0.72, { f: 0.55, z: 0.85, t0: Q.hule }),
      pit: X.follow(t => t < 64.5 ? -0.6 : t < Q.brol - 0.05 ? -0.08 : t < Q.brol + 1.9 ? 0.13 : 0.03, { f: 1.1, z: 0.75, t0: Q.hule }),
      sk: X.follow(on(65.35, Q.brol + 2.5), { f: 1.4, z: 0.8, t0: 65 }), me: X.follow(t => t >= Q.brol + 2.6 ? 1 : 0, { f: 0.8, z: 0.85, t0: Q.brol + 2 }) };
    R.yE = t => t < Q.flate ? Y64 - V0 * (Q.flate - t) + 2.1 * (Q.flate - t) * (Q.flate - t) : R.y(t);
    R.hale = X.chain({ n: 5, f: 1.0, fo: 0.86, z: 0.55, lim: 0.5, t0: Q.hule, drive: t => [0.9 * R.pit(t) + 0.05 * (R.yE(t) - R.yE(t - 0.05)) / 0.05, 0.8 * R.yaw(t), 0] });
    return R; });
  /* roten: [x, y, z, gir, stamp] */
  const rot = t => { if (t < Q.hule) { const a = t - Q.stig; return [0, DY - 0.5 * sm5(seg(t, Q.stig - 0.42, Q.stig - 0.04)) + stigY(a), 0, YS + (a > 0 ? 1.1 * a * a : 0), -0.55 * sm5(seg(t, Q.stig - 0.08, Q.stig + 0.35))]; }
    const F = FJ(); return [HOME[0], F.yE(t), HOME[2], F.yaw(t), F.pit(t)]; };
  /* ---------- Posemotoren (Opus 2.12, «Bevegelse etter Fable»; RAIDS3D «Bevegelse»: poser først, motoren lager bevegelsen mellom dem, Jazz er øynene) ----------
     Nøkkelposene er spillets egne klipp på faste tider (posebanken PBD, tatt én gang i makeFig; et klipp kan deles per gruppe, som brølets hode og kjeve på svevets kropp).
     Et spor er en rekke slike poser, og hver gruppe av ben (hodet, nakken, brystet, kroppen, skuldrene, underarmene, hendene, fingrene, beina, halen i to) har sin egen
     framdrift u langs sporet. Målet for u er en monoton kurve gjennom nøklene (myk gjennom dem, flat i endene), forskjøvet i tid per gruppe (lederen kommer av nøklene: hodet
     først når han våkner og brøler, roten i sprangene, fingrene og halen sist), og én fjær per gruppe følger målet (tyngden, etterslepet og overskuddet; stiv i kastene og
     myk ellers, og stivheten glir med tiden der målet står nesten stille). Mellom prøvene er posen en Catmull-Rom ben for ben (kvaternion, plass og skala), så banen bøyer
     seg gjennom nøklene i stedet for å stoppe på hver. Alt er rene funksjoner av tiden. Fables v1 (klippene rett på, med blandinger) ligger bak 'stiv' ('svaak' og 'shule'
     hver for seg). G3D.dbgKey = 1 gir målene uten fjærer og uten forskyvning (posearket: posen på en nøkkel er prøven). */
  const STIVA = () => ord('stiv') || ord('svaak') || ord('gammel'), STIVE = () => ord('stiv') || ord('shule') || GM('ving') || GM('brol');
  const GRP = [['kjeve', /^(jaw_0\d|(left|right)_lower_teeth)$/], ['lokk', /eyelid/], ['hode', /^(head|(left|right)_upper_teeth_[ab]|pointlight\d)$/], ['nakke', /^neck_0\d$/],
    ['bryst', /^(spine_02|(left|right)_feeler_a)$/], ['fingre', /_(index|middle|ring|pinky|thumb)_0\d$/], ['haand', /_hand(_roll)?$/], ['arm', /_arm_02$/],
    ['skulder', /_(shoulder|arm_01|arm_01_roll)$/], ['bein', /_(leg_0\d|leg_01_sub|foot|toe_0\d)$/], ['hale2', /^(tail_0[6-9]|(left|right)_feeler_f)$/],
    ['hale1', /^(tail_0[1-5]|(left|right|root)_feeler_[de])$/], ['kropp', /./]];
  const NG = GRP.length, GI = {}; GRP.forEach((g, i) => { GI[g[0]] = i; });
  const VING = ['skulder', 'arm', 'haand', 'fingre'];
  /* klippene (spillets navn) og reserven når pakken er eldre enn 2.12 (bare de fem første klippene): nærmeste pose i svevet */
  const KSW = '10100_run01_loop', KSL = '10030_walk01_loop';   /* v3: spillets svømming (vannsettet: kroppen langs farten, vingene feid bak, kroppen i en bølge) */
  const KFS = '20030_walk01_loop', KFF = '20100_run01_loop', KLA = '20155_land02', KAE = '20450_rangeattack01';   /* v2: sakte og rask flukt, landingen og Aeroblast (i pakken fra 11.12) */
  const KS = '00281_sleep01_loop', KV = '00282_sleep01_end', KK = '00150_jumpup01_start', KJ = '00151_jumpup01_loop', KD = '20152_jumpdown01_start', KT = '20153_jumpdown01_loop',
    KW = '20001_battlewait01_loop', KB = '20300_roar01', RESERVE = { [KK]: [KW, 0.24], [KD]: [KW, 0.34], [KT]: [KW, 0.2] };
  const TA0 = 59.42;   /* der posemotoren tar over søvnen (søvnklippet går til hit, med øyet som åpnes 59,2) */
  /* brølets hode og kjeve oppå svevets kropp (den siste lukker kjeven til svevets egen, ellers slår den igjen og spretter opp): kjeven helt, nakken og hodet litt (brystet tar bøyen, og siktet holder ansiktet mot linsa, KORT §4), halen halvt */
  const BRH = (b, wj) => ({ kjeve: [KB, b, wj == null ? 1 : wj], hode: [KB, b, 0.35], nakke: [KB, b, 0.35], bryst: [KB, b, 0.45], hale1: [KB, b, 0.5], hale2: [KB, b, 0.5] });
  /* posebanken: [klipp, tid, { gruppe: [klipp, tid, vekt] }] */
  const PBD = { a0: [KS, TA0 % 3.85], v1: [KV, 0.2], v2: [KV, 0.45], v3: [KV, 0.7], v4: [KV, 0.95], v5: [KV, 1.2], v6: [KV, 1.45], v7: [KV, 1.7],
    k0: [KK, 0], k1: [KK, 0.06], k2: [KK, 0.117], j1: [KJ, 0.2], j2: [KJ, 0.45],
    d1: [KD, 0.2, { hode: [KJ, 0.45, 0.7], nakke: [KJ, 0.45, 0.7] }], d2: [KD, 0.28, { hode: [KJ, 0.45, 0.4], nakke: [KJ, 0.45, 0.4] }], d3: [KD, 0.36], t1: [KT, 0.12],
    b1: [KW, 0.24, { hode: [KD, 0.28, 0.65], nakke: [KD, 0.28, 0.65], kjeve: [KD, 0.28, 1] }], b2: [KW, 0.64, { skulder: [KW, 0.4, 0.35], arm: [KW, 0.4, 0.35], haand: [KW, 0.4, 0.3], hode: [KD, 0.28, 0.3], nakke: [KD, 0.28, 0.3], kjeve: [KD, 0.28, 1] }], b3: [KW, 1.14],   /* hodet og nakken glir fra sprangets til svevets */
    r1: [KW, 0.33, BRH(0.62)], r2: [KW, 0.45, BRH(1.0)], r3: [KW, 0.52, BRH(1.17)], r4: [KW, 1.24, BRH(1.35)], r5: [KW, 1.42, BRH(1.6)], r6: [KW, 0.1, BRH(2.15, 0)],
    d0: [KJ, 0.2], g1: [KFF, 0.14],
    h0: [KW, 0.2], h1: [KW, 0.27], h2: [KW, 0.34], h3: [KW, 0.41], h4: [KW, 0.48], h5: [KW, 0.54], h6: [KW, 1.22], h7: [KW, 1.3], h8: [KW, 1.38], h9: [KW, 1.46], h10: [KW, 0.02], h11: [KW, 0.1] };
  /* sporene: A han våkner og skyter opp (59,4–63,0), E han bryter flaten og brøler (63,0–67,45), så H svevet i ring (12 prøver per slag, nedslaget bare til vingene er ute) */
  for (let i = 0; i < 12; i++) { PBD['m' + i] = [KW, (0.117 + i * 1.517 / 12) % 1.517]; PBD['f' + i] = [KFF, (0.95 + i * 1.017 / 12) % 1.017]; }   /* v2: tolv prøver gjennom hele svevslaget og hele fluktslaget, fra vingetoppen */
  for (let i = 0; i < 12; i++) PBD['w' + i] = [KW, (0.2 + i * 1.517 / 12) % 1.517, { skulder: [KW, 0.4, 0.4], arm: [KW, 0.4, 0.4], haand: [KW, 0.4, 0.34], fingre: [KW, 0.4, 0.15] }];   /* v2: svevet, hele slaget, vingene trukket mot «ute» */
  const SPOR = { M: Array.from({ length: 12 }, (_, i) => 'm' + i), F: Array.from({ length: 12 }, (_, i) => 'f' + i), D: ['g1', 'd0'], A: ['a0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'k0', 'k1', 'k2', 'j1', 'j2'], E: ['j1', 'j2', 'd1', 'd2', 'b1', 'b2', 'b3', 't1', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'h0'],
    H: Array.from({ length: 12 }, (_, i) => 'w' + i) };   /* v2: før h0–h11 (nedslaget bare til vingene var ute, med en skjøt i bunnen) */
  /* nøklene [tid, prøve] (kroppens tid; de andre gruppene forskjøvet med D under). Våkner: øyet 59,2, hodet løftes fra 59,45, kroppen reiser seg 59,75–61,0, krøket med vingene opp
     (oppspillet) 61,3–61,42, vingene slår ned og han skyter opp 61,6. Hula: under flaten, hodet bryter flaten 64,0, vingene dras opp av vannet (spissene sist), henger høyt i toppen
     av spranget 65,3–65,55, nedslaget som treffer brølet 66,0, overskuddet 66,18, holdet, og opp igjen til toppen av svevet 67,45. */
  const KEYA = [[TA0, 0], [59.75, 0.15], [60.15, 2.2], [60.55, 4.4], [60.95, 6.9], [61.38, 8], [61.46, 8.08], [61.8, 10], [62.15, 11], [62.9, 12]];
  /* v2 (kontrollen 11.12): TO SLAG bærer ham ut. Det første kommer idet vingene er fri av vannet (ute og høyt 64,30, presset ned 64,52: 1,6 s før brølets), så dras de opp
     til V-en i toppen (65,32, holdt), og brølets slag lander på 66,0. Den godkjente flaten (ett sprang og ett slag) ligger bak 'v1hule'. */
  const KEYE = [[Q.hule, 0], [63.8, 0.6], [Q.flate, 1], [64.08, 2], [64.16, 3], [64.32, 4], [64.54, 5], [64.94, 6], [65.32, 7], [65.55, 7.06], [65.86, 8], [Q.brol, 9], [66.18, 10], [66.75, 11], [67.1, 12], [67.3, 13], [T1, 14]];
  /* svevet: framdriften i ett slag (a sekunder etter toppen), skjev: samler krefter, fortere i midten, treffer (vingene ute) 0,5 s etter toppen der lyden er, og et heng i toppen */
  const KEYH = [[0, 0], [0.4, 2.3], [0.74, 4.5], [1.2, 7.6], [1.58, 10.4], [1.73, 11.34], [PER, 12]];   /* v2: bunnen 0,74 s etter (nedslaget 46 %: spillets klipp har 43, kontrollen 11.12), toppen 1,73, ingen stopp */
  /* forskyvningen per gruppe (sekunder, + = foran kroppen) */
  const DA = { hode: 0.28, kjeve: 0.28, lokk: 0.28, nakke: 0.2, bryst: 0.08, skulder: -0.03, arm: -0.06, haand: -0.09, fingre: -0.13, bein: -0.05, hale1: -0.1, hale2: -0.2 };      /* han våkner: hodet først */
  const DL = { hode: 0.04, kjeve: 0.04, lokk: 0.04, nakke: 0.03, bryst: 0.02, skulder: -0.02, arm: -0.035, haand: -0.05, fingre: -0.07, bein: -0.04, hale1: -0.06, hale2: -0.12 };  /* spranget: roten leder */
  const DE = { hode: 0.08, kjeve: 0.08, lokk: 0.08, nakke: 0.05, bryst: 0.02, skulder: -0.05, arm: -0.1, haand: -0.15, fingre: -0.22, bein: -0.08, hale1: -0.12, hale2: -0.25 };   /* gjennom flaten: vannet holder igjen spissene */
  const DB = { hode: 0.05, kjeve: 0.05, lokk: 0.05, nakke: 0.04, bryst: 0.02, kropp: -0.03, skulder: 0, arm: -0.033, haand: -0.067, fingre: -0.1, bein: -0.05, hale1: -0.08, hale2: -0.15 };   /* brølet: kjeven og hodet først, så skuldrene, underarmen og hånda ett bilde hver, kroppen og halen sist (KORT «ALLE brøl med vinger») */
  const DH = { hode: 0.07, kjeve: 0.07, lokk: 0.07, nakke: 0.06, bryst: 0.05, kropp: 0.04, skulder: 0.04, arm: -0.03, haand: -0.11, fingre: -0.19, bein: -0.02, hale1: -0.08, hale2: -0.2 };   /* svevet: spissene henger etter skulderen */
  /* fjærene per gruppe [f myk, z, f stiv]: stive i kastene (spranget, brølets nedslag), myke ellers */
  const FG = { hode: [2.2, 0.55, 3.6], kjeve: [2.6, 0.62, 3.2], lokk: [3, 0.7, 4], nakke: [1.9, 0.7, 3.3], bryst: [1.7, 0.65, 3.1], kropp: [1.6, 0.7, 3.0], skulder: [1.7, 0.6, 3.3], arm: [1.6, 0.55, 3.1],
    haand: [1.5, 0.5, 2.9], fingre: [1.4, 0.45, 2.7], bein: [1.8, 0.7, 3.0], hale1: [1.2, 0.5, 2.2], hale2: [1.0, 0.45, 1.8] };
  const FH = { hode: [2.8, 0.6], kjeve: [3, 0.6], lokk: [3, 0.7], nakke: [2.6, 0.6], bryst: [2.6, 0.6], kropp: [2.6, 0.65], skulder: [2.8, 0.55], arm: [2.6, 0.5], haand: [2.4, 0.5], fingre: [2.2, 0.45], bein: [2.2, 0.6], hale1: [1.8, 0.5], hale2: [1.5, 0.45] };
  /* monoton kubisk kurve gjennom nøklene (Fritsch–Carlson): myk gjennom dem, flat i endene, aldri forbi en nøkkel */
  const mono = K0 => { const n = K0.length, T0 = K0.map(k => k[0]), V = K0.map(k => k[1]), d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((V[i + 1] - V[i]) / (T0[i + 1] - T0[i]));
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const s = 3 / Math.sqrt(h); m[i] = s * a * d[i]; m[i + 1] = s * b * d[i]; } }
    return t => { if (t <= T0[0]) return V[0]; if (t >= T0[n - 1]) return V[n - 1]; let i = 0; while (t > T0[i + 1]) i++; const h = T0[i + 1] - T0[i], s = (t - T0[i]) / h, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * V[i] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * V[i + 1] + (s3 - s2) * h * m[i + 1]; }; };
  /* fjærene for alle gruppene i én simulering (som followV i c3/383.js): målet src(t) = én verdi per gruppe, fz(t) = [f, z] per gruppe; steg på 1/240 s fra t0, lagret hvert kvarte sekund */
  const fjaerG = (src, fz, t0) => { const dt = 1 / 240, M = 60, marks = [], s = new Float64Array(2 * NG); let at = -1;
    const st = k => { if (at < 0 || at > k) { if (!marks.length) { const v = src(t0), s0 = new Float64Array(2 * NG); for (let j = 0; j < NG; j++) s0[j] = v[j]; marks.push(s0); } const m = min(floor(k / M), marks.length - 1); s.set(marks[m]); at = m * M; }
      while (at < k) { const tt = t0 + at * dt, v = src(tt), q = fz(tt); for (let j = 0; j < NG; j++) { const w = TAU * q[2 * j], z = q[2 * j + 1]; s[NG + j] += (w * w * (v[j] - s[j]) - 2 * z * w * s[NG + j]) * dt; s[j] += s[NG + j] * dt; }
        at++; if (at % M === 0 && at / M === marks.length) marks.push(Float64Array.from(s)); } return s; };
    return t => { if (t <= t0) return Array.from(src(t)); const k = (t - t0) / dt, k0 = floor(k), f = k - k0, a = Array.from(st(k0).subarray(0, NG)); if (f > 1e-6) { const b = st(k0 + 1); for (let j = 0; j < NG; j++) a[j] += (b[j] - a[j]) * f; } return a; }; };
  /* målet per gruppe: kurven på kroppens tid pluss gruppens forskyvning (D0 glir over i D1 med mD), og stivheten per gruppe (kast 0–1) */
  const maalG = (kurve, D0, D1, mD) => t => { const out = new Array(NG), m = mD ? mD(t) : 0; for (let j = 0; j < NG; j++) { const nm = GRP[j][0]; out[j] = kurve(t + mix(D0[nm] || 0, (D1 || D0)[nm] || 0, m)); } return out; };
  const fzG = (Fs, kast, F2, m2) => t => { const k = kast(t), h = m2 ? m2(t) : 0, out = new Array(2 * NG); for (let j = 0; j < NG; j++) { const nm = GRP[j][0], q = Fs[nm], q2 = F2 ? F2[nm] : null; out[2 * j] = mix(mix(q[0], q[2], k), q2 ? q2[0] : q[0], h); out[2 * j + 1] = mix(q[1], q2 ? q2[1] : q[1], h); } return out; };
  const MA = lat(() => { const kv = mono(KEYA), src = maalG(kv, DA, DL, t => sm5(seg(t, 61.05, 61.4)));
    return { kv, sp: fjaerG(src, fzG(FG, t => 0.8 * sm5(seg(t, 61.36, 61.46)) * (1 - sm5(seg(t, 62.2, 62.6)))), TA0 - 0.3) }; });
  const ME2 = lat(() => { const kE = mono(KEYE), kH = mono(KEYH), kv = t => t <= T1 ? kE(t) : 14 + 12 * floor((t - T1) / PER) + kH((t - T1) % PER);
    const dmix = t => sm5(seg(t, 65.15, 65.45));
    const src =t => { const out = new Array(NG), a = dmix(t), h = sm5(seg(t, T1 - 0.35, T1 + 0.25)); for (let j = 0; j < NG; j++) { const nm = GRP[j][0]; out[j] = kv(t + mix(mix(DE[nm] || 0, DB[nm] || 0, a), DH[nm] || 0, h)); } return out; };
    return { kv, sp: fjaerG(src, fzG(FG, t => max(0.55 * sm5(seg(t, 64.1, 64.3)) * (1 - sm5(seg(t, 64.62, 64.9))), sm5(seg(t, 65.42, 65.6)) * (1 - sm5(seg(t, 66.35, 66.75)))), FH, t => sm5(seg(t, 66.9, T1 + 0.3))), Q.hule - 0.6) }; });
  /* roten når han skyter opp: krøket 0,5 m ned (oppspillet) og spranget opp sjakta med akselerasjonen bygget opp over 0,15 s (aldri et sprang i farten) */
  const T_L = 61.5, LA = lat(() => { const dt = 1 / 480, n = Math.ceil(2.4 / dt), Y = new Float64Array(n + 1); let y = 0, v = 0; for (let i = 0; i < n; i++) { const a = i * dt; v += 45 * sm5(a / 0.2) * dt; y += v * dt; Y[i + 1] = y; }
    return a => { if (a <= 0) return 0; const f = a / dt, i = floor(f); return i >= n ? Y[n] + (a - n * dt) * v : Y[i] + (Y[i + 1] - Y[i]) * (f - i); }; });
  const rotA = t => { const a = t - T_L; return [0, DY - 0.5 * sm5(seg(t, 61.05, 61.42)) * (1 - sm5(seg(t, 61.46, 61.66))) + LA()(a), 0, YS + (a > 0 ? 1.1 * a * a * sm5(a / 0.3) : 0), -0.55 * sm5(seg(t, 61.44, 61.9))]; };
  /* roten i hula: under vann og spranget som før (Y64, V0, GT), så fanger brølets nedslag ham på vei ned og løfter ham, og svevet holder høyden med et løft på hvert nedslag
     (kroppen løftes på nedslaget, KORT «ALLE som flyr»). Regnet én gang i steg på 1/480 s: a = −g + g · løftet + en myk høydeholder. */
  const YE = lat(() => { const dt = 1 / 480, t0 = Q.flate, n = Math.ceil(30 / dt), Y = new Float64Array(n + 1), win = (t, a, b) => t <= a || t >= b ? 0 : Math.pow(sin(PI * (t - a) / (b - a)), 2);
    const loft = t => { const base = sm5(seg(t, 66.0, 66.5)); let h = 0; for (let k = 0; k < 20; k++) { const c = T1 + k * PER; h += win(t, c - 0.05, c + 0.78); } return 1.6 * win(t, 65.42, 65.84) + sm5(seg(t, 65.6, 66.1)) + 0 * base * h; };   /* v2: løftet ligger i nedslaget (0–0,9 s), og han synker mellom slagene */
    let y = Y64, v = V0; Y[0] = y; const w = TAU * 0.45; for (let i = 0; i < n; i++) { const t = t0 + i * dt, H = sm5(seg(t, 65.8, 66.6)); v += (-GT + GT * loft(t) + H * (-w * w * (y - HOME[1]) - 2 * 0.9 * w * v)) * dt; y += v * dt; Y[i + 1] = y; }
    return t => { if (t <= t0) return Y64 - V0 * (t0 - t) + 2.1 * (t0 - t) * (t0 - t); const f = (t - t0) / dt, i = floor(f); return i >= n ? Y[n] : Y[i] + (Y[i + 1] - Y[i]) * (f - i); }; });
  const RE = lat(() => ({ yaw: X.follow(t => mix(0.3, -0.72, sm5(seg(t, 64.4, 65.2))), { f: 0.9, z: 0.8, t0: Q.hule }),
    pit: X.follow(t => -0.6 + 0.52 * sm5(seg(t, 64.0, 64.9)) + 0.24 * sm5(seg(t, 65.55, 66.0)) - 0.13 * sm5(seg(t, 66.6, 67.4)), { f: 1.3, z: 0.7, t0: Q.hule }) }));
  const bueE = t => { const b = sm5(seg(t, 63.6, 65.4)) * (1 - sm5(seg(t, 65.6, 67.6))), e = sm5(seg(t, 66.4, 67.6)), ph = TAU * (t - T1 - 0.5) / PER;
    return [0.35 * b + 0.1 * e * sin(ph + 1.2), 0.75 * b - 0.3 * sm5(seg(t, 65.75, 66.15)) * (1 - sm5(seg(t, 66.3, 67.3))) + 0.17 * e * cos(ph)]; };   /* [x, z]: fram (+z) mot linsa på toppen, skjøvet bakover av brølets nedslag, ellipse i svevet */
  const rotE = (t, ty) => { const R = RE(), b = bueE(t); return [HOME[0] + b[0], YE()(ty == null ? t : ty), HOME[2] + b[1], R.yaw(t), R.pit(t)]; };
  const haleE = lat(() => { const R = RE(), vy = t => (YE()(t) - YE()(t - 0.05)) / 0.05; return X.chain({ n: 5, f: 1.0, fo: 0.86, z: 0.6, t0: Q.hule, drive: t => [0.9 * R.pit(t) + 0.03 * vy(t), 0.8 * R.yaw(t) + 0.07 * sin(TAU * 0.35 * (t - Q.hule)) * sm5(seg(t, 65.8, 66.8)), 0] }); });   /* halen som en langsom pendel (rundt 0,35 Hz) fra brølet */
  /* skriver posen fra sporet: Catmull-Rom gjennom prøvene ben for ben, rett fram forbi endene (overskuddet); tr.map gir prøven for en plass i sporet (svevet går i ring) */
  const CRv = (a, b, c, d, f) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
  const skriv = (S, pz) => { const tr = pz.tr, U = pz.u, BL = S.BL, BG = S.BG, fin = tr.fin, q4 = [0, 0, 0, 0], v3 = [0, 0, 0];
    for (let j = 0; j < BL.length; j++) { const u = U[BG[j]], b = BL[j][1]; let i0, i1, i2, i3, f = 0, ex = 0;
      if (u < 0) { i1 = tr.map(0); i2 = tr.map(1); ex = -u; } else if (fin && u > fin - 1) { i1 = tr.map(fin - 1); i2 = tr.map(fin - 2); ex = u - (fin - 1); }
      else { const k = floor(u); f = u - k; i0 = tr.map(k - 1); i1 = tr.map(k); i2 = tr.map(k + 1); i3 = tr.map(k + 2); }
      const Q = tr.Q, o4 = 4 * j, q1 = Q[i1], q2 = Q[i2]; const sg = (A, B) => A[o4] * B[o4] + A[o4 + 1] * B[o4 + 1] + A[o4 + 2] * B[o4 + 2] + A[o4 + 3] * B[o4 + 3] < 0 ? -1 : 1, s2 = sg(q1, q2);
      if (ex) for (let c = 0; c < 4; c++) q4[c] = q1[o4 + c] + (q1[o4 + c] - s2 * q2[o4 + c]) * ex;
      else { const q0 = Q[i0], q3 = Q[i3], s0 = sg(q1, q0), s3 = sg(q1, q3); for (let c = 0; c < 4; c++) q4[c] = CRv(s0 * q0[o4 + c], q1[o4 + c], s2 * q2[o4 + c], s3 * q3[o4 + c], f); }
      b.quaternion.set(q4[0], q4[1], q4[2], q4[3]).normalize();
      for (const [L, tgt] of [[tr.P, b.position], [tr.Sc, b.scale]]) { const o3 = 3 * j, p1 = L[i1], p2 = L[i2];
        if (ex) for (let c = 0; c < 3; c++) v3[c] = p1[o3 + c] + (p1[o3 + c] - p2[o3 + c]) * ex; else { const p0 = L[i0], p3 = L[i3]; for (let c = 0; c < 3; c++) v3[c] = CRv(p0[o3 + c], p1[o3 + c], p2[o3 + c], p3[o3 + c], f); }
        tgt.set(v3[0], v3[1], v3[2]); } } };
  const dbgU = (kv, t) => { const v = kv(t), out = new Array(NG); for (let j = 0; j < NG; j++) out[j] = v; return out; };
  /* A: han våkner (fra TA0) og skyter opp sjakta */
  const figA = (S, t, o) => { const g = S.gr, M = MA(), r = rotA(t); g.root.position.set(r[0], r[1], r[2]); g.root.rotation.set(r[4], r[3], 0); S.rw = 0;
    S.pz = { tr: S.TR.A, u: G3D.dbgKey ? dbgU(M.kv, t) : M.sp(t) }; S.mq = null; o.aapne = 1;
    const w = TAU * t / 5.3, e = 1 - sm5(seg(t, TA0, TA0 + 0.6)); if (e > 0) o.rot.push(['tail_07', [0, 1, 0], 0.07 * e * sin(w)], ['tail_08', [0, 1, 0], 0.1 * e * sin(w - 0.7)], ['tail_09', [0, 1, 0], 0.13 * e * sin(w - 1.4)]); };
  /* E: han bryter flaten, brøler og svever (spor E og så H i ring) */
  const figE = (S, t, o) => { const g = S.gr, M = ME2(), dbg = !!G3D.dbgKey, tf = dbg ? t : X.freeze(t, [Q.brol + 1 / 30], 3, 0.3), r = rotE(t, tf);   /* frosne bilder i vingene og løftet når nedslaget treffer (KORT «ALLE som flyr») */
    g.root.position.set(r[0], r[1], r[2]); g.root.rotation.set(r[4], r[3], 0);
    const U = dbg ? dbgU(M.kv, t) : M.sp(t); if (tf !== t) { const Uf = M.sp(tf); for (const nm of VING) U[GI[nm]] = Uf[GI[nm]]; }
    S.pz = { tr: S.TR.E, u: U }; S.mq = null; o.aapne = 1; o.lukk = blunk(t);
    const uj = U[GI.kjeve]; S.rw = sm5(seg(uj, 8.3, 9.0)) * (1 - sm5(seg(uj, 12.0, 13.2))) * (1 - sm5(seg(t, Q.navn - 0.5, Q.navn - 0.05)));
    const w = sm5(seg(t, 64.3, 65.2)); for (const sd of ['left', 'right']) o.rot.push([sd + '_leg_01', [1, 0, 0], 1.2 * w], [sd + '_leg_02', [1, 0, 0], -0.65 * w], [sd + '_foot', [1, 0, 0], 0.85 * w]);   /* beina trekkes opp og bak i lufta */
    const hc = haleE().at(t), HB = ['tail_01', 'tail_03', 'tail_05', 'tail_07', 'tail_08']; for (let i = 0; i < 5; i++) o.rot.push([HB[i], [1, 0, 0], hc[i][0]], [HB[i], [0, 1, 0], hc[i][1]]);
    { const ul = sm5(seg(t, T1, T1 + 1.5)); if (ul > 0) o.rot.push(['left_shoulder', [0, 0, 1], 0.04 * ul * sin(TAU * 0.13 * t)], ['right_shoulder', [0, 0, 1], 0.04 * ul * sin(TAU * 0.13 * t + 1.3)]); }   /* v2: vingene er aldri like */
    const dz = sm5(seg(t, 66.1, 66.35)) * (1 - sm5(seg(t, 66.8, 67.15)));   /* holdet dirrer svakt under 3 Hz (KORT «ALLE brøl med vinger») */
    if (dz > 0) o.rot.push(['jaw_01', [1, 0, 0], 0.03 * dz * sin(TAU * 2.1 * t)], ['neck_03', [1, 0, 0], 0.014 * dz * sin(TAU * 2.1 * t - 0.9)], ['neck_02', [0, 1, 0], 0.02 * dz * sin(TAU * 0.9 * (t - 66.1))], ['spine_02', [0, 0, 1], 0.012 * dz * sin(TAU * 1.7 * t + 0.4)]);
    const F = FJ(), cp = camE(t), me = c01(F.me(t)), sk = c01(F.sk(t)); o.sikt = [mix(cp[0], ME[0], me), mix(cp[1], ME[1], me), mix(cp[2], ME[2], me), 0.9 * sk * (1 - me) + 0.5 * me, 1.25]; };   /* ansiktet mot linsa gjennom brølet, så mot din Pokémon */

  /* ---------- v2: MINNET. Han er en mørk silhuett med en smal kant av lys (FABLE prinsipp 1 og 3: biter og omriss først, kroppen i lys først 41,5).
     8,0–16,2 henger han i varmen foran tårnet (PM0, vendt mot det) og slår tre ganger for å slukke brannen: oppspillet (vingene høyt, holdt), slaget på frasen, og
     kroppen som løftes av det. Etter det tredje ryker toppen, og han viker. 18,7 stiger han opp i skyene og roper på regnet. 28,6 glir han bort over havet (glid er
     grunntilstanden: ett slag er en hendelse), 31,5 går han i en krenget bue ned over virvelen, og 36,2 legger han vingene inn og stuper i øyet på basslaget. Under vann
     ser vi ham foran oss ned røret til hullet tar ham. Alt er rene funksjoner av tiden. ---------- */
  const PM0 = [-32, 43.5, 16], YM0 = Math.atan2(-PM0[0], -PM0[2]);
  const KEYM = [[7.3, 0], [8.28, 12], [8.37, 12.2], [8.6, 17.2], [9.3, 24], [9.85, 29], [10.7, 36], [11.25, 41], [12.16, 48], [12.28, 48.2], [12.5, 53.3], [13.3, 60], [13.85, 65], [14.7, 72], [15.2, 77], [15.52, 84], [15.68, 84.2], [15.9, 89.4],
    [16.9, 96], [17.5, 101], [18.6, 108], [19.05, 113.2], [19.65, 120], [20.05, 125.2], [20.65, 132], [21.05, 137.2], [21.7, 144]];
  const BUNN = [[8.6, 1.1], [9.85, 0.35], [11.25, 0.35], [12.5, 1.35], [13.85, 0.35], [15.2, 0.35], [15.9, 1.7], [17.5, 0.4], [19.05, 1], [20.05, 1], [21.05, 1]];   /* når vingene er nede, og hvor mye slaget løfter ham */
  const MM = lat(() => { const kv = mono(KEYM); return { kv, u: maalG(kv, DH) }; });
  const vingM = t => { const f = ((MM().kv(t) % 12) + 12) % 12 / 12; return (f < 0.43 ? 44 - 92 * sm5(f / 0.43) : -48 + 92 * sm5((f - 0.43) / 0.57)) * RAD; };   /* vingevinkelen over vannrett (til skyggen) */
  const loftM = t => { let y = 0; for (const [a, k] of BUNN) y += k * stot(t, a - 0.2, 0.3, 0.8); return y; };
  const kastM = t => { let k = 0; for (const [a, v] of SLG) k += 0.5 * v * stot(t, a - 0.16, 0.2, 0.3); return k; };   /* han legger seg fram i slaget */
  const stigM = t => { const a = max(0, t - ROP); return [44 * sm5(a / 3.4), 8 * a + 3.2 * a * a, -8 * sm5(a / 3.4)]; };   /* opp over tårnet og inn i skyene */
  const rotM = t => { const vik = stot(t, TFALL + 0.05, 0.4, 0.9), st = stigM(t), sv = 0.5 * sin(t * 0.83 + 1) + 0.3 * sin(t * 0.37);
    return [PM0[0] + st[0] - 2.2 * vik * 0.894 + 0.4 * sv, PM0[1] + st[1] + loftM(t) - 0.5 + 0.35 * sin(t * 0.61), PM0[2] + st[2] + 2.2 * vik * 0.447, YM0 + 0.05 * sin(t * 0.47), 0.05 + 0.2 * kastM(t) - 0.3 * vik + 0.12 * sm5(seg(t, ROP, ROP + 0.8)), 0.035 * sin(t * 0.9)]; };
  /* glidet bort over havet (28,6–31,5): inn over kameraet og ut mot månens lysvei. [x, y, z, gir, stamp, rull] */
  const GL0 = [22, 67, 74], GLH = [0.19, -0.05, -0.98], GLV = 33;
  const rotG = t => { const a = t - Q.vind + 0.25, sv = sm5(seg(t, Q.vind, Q.vind + 1.6)), k = 0.16 * (1 - sv); return [GL0[0] + GLH[0] * GLV * a - 5 * (1 - sv), GL0[1] + GLH[1] * GLV * a + 0.5 * sin(t * 0.7), GL0[2] + GLH[2] * GLV * a, Math.atan2(GLH[0] - k, GLH[2]), 0.24, -0.5 * (1 - sv) * sm5(seg(t, Q.vind - 0.4, Q.vind + 0.3)) - 0.03 * sin(t * 1.1)]; };
  /* buen ned over virvelen (31,5–36,2) og stupet (36,2–36,85): rundt øyet mot klokka sett ovenfra, innover og nedover, krenget etter farten og radien */
  const TST = 36.15, TPL = 36.85, buP = t => { const k = seg(t, Q.hav - 0.4, TST), e = sm5(seg(t, Q.hav, 36.3)), cx = mix(70, 10, e), cy = mix(190, 46, e), cz = mix(430, 92, e), cl = Math.hypot(cx, cz) || 1;
    const lx = cx - cx / cl * 50 + cz / cl * (10 - 18 * k), ly = cy - 19 - 6 * k, lz = cz - cz / cl * 50 - cx / cl * (10 - 18 * k);   /* foran kameraet, lavere, litt til høyre og så over mot venstre */
    const th = (72 - 84 * sm5(seg(k, 0.45, 1))) * RAD, R = mix(70, 27, sm5(seg(k, 0.55, 1))), b = sm5(seg(k, 0.45, 0.8));
    return [W0[0] + mix(lx, R * cos(th), b), SJO + mix(ly, mix(50, 34, sm5(seg(k, 0.6, 1))), b), W0[2] + mix(lz, R * sin(th), b)]; };
  const stP = t => { const a = seg(t, TST, TPL), p0 = buP(TST), e = a * a * (2.2 - 1.2 * a); return [mix(p0[0], W0[0], e), mix(p0[1], SJO - 9, e) + 5 * sin(PI * a) * (1 - a), mix(p0[2], W0[2], e)]; };
  const pB = t => t < TST ? buP(t) : stP(min(t, TPL));
  const rotB = t => { const h = 0.05, a = pB(t - h), b = pB(t + h), vx = (b[0] - a[0]) / (2 * h), vy = (b[1] - a[1]) / (2 * h), vz = (b[2] - a[2]) / (2 * h), vh = Math.hypot(vx, vz), p = pB(t);
    const a2 = pB(t - 0.3), b2 = pB(t + 0.3), y0 = Math.atan2(p[0] - a2[0], p[2] - a2[2]), y1 = Math.atan2(b2[0] - p[0], b2[2] - p[2]); let dy = y1 - y0; while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU;
    const kr = Math.atan(vh * (dy / 0.3) / 9.8) * (1 - sm5(seg(t, TST - 0.35, TST + 0.1))), dyk = sm5(seg(t, TST - 0.3, TST + 0.25));
    return [p[0], p[1], p[2], Math.atan2(vx, vz), 0.2 - Math.atan2(vy, vh) * (0.55 + 0.45 * dyk), -kr * 1.15]; };
  /* under vann (37,0–40,2): foran kameraet ned røret, slank, med hele kroppen i en langsom bølge, til hullet tar ham */
  const rotU = t => { const u = seg(t, Q.stup, Q.dyp + 0.1), y = mix(SJO - 3.5, SBUNN - 26, 0.6 * u + 0.4 * sm5(u)) - 10 - 4 * sm5(seg(t, Q.stup, Q.stup + 1.2)) - 34 * sm5(seg(t, Q.stup + 1.7, Q.hull + 0.7)); return [W0[0] + 0.8 * sin(y * 0.13), y, W0[2] + 0.8 * cos(y * 0.11), 0.6 + 1.3 * (t - Q.stup), 1.5 + 0.08 * sin(TAU * 0.6 * t), 0]; };
  const figM = (S, t, o) => { const g = S.gr; let r = null, hode = 0; S.rw = 0; S.mq = null; o.aapne = 1; S.mv = 0;
    if (t >= 5.2 && t < 8.0) { const k = sm5(seg(t, 5.2, 8.0)), e = rotM(8.0), br = sm5(seg(t, 7.2, 8.0)); r = [mix(-150, e[0], k), mix(96, e[1], k) + 3 * sin(PI * k), mix(74, e[2], k), Math.atan2(e[0] + 150, e[2] - 74), 0.22 - 0.3 * br, -0.12 * sin(PI * k)]; const U = new Array(NG); for (let j = 0; j < NG; j++) U[j] = 2.4 - 1.6 * br; S.pz = { tr: S.TR.F, u: U }; S.mv = 1; }
    else if (t >= 8.0 && t < 21.6) { r = rotM(t); S.pz = { tr: S.TR.M, u: MM().u(t) }; hode = 0; S.mv = 1; }
    else if (t >= Q.vind - 0.3 && t < Q.hav) { r = rotG(t); const w = 0.2 * sin(t * 0.9), U = new Array(NG); for (let j = 0; j < NG; j++) { const nm = GRP[j][0], tt = t + (DH[nm] || 0) * 1.4; U[j] = 2.4 + 12 * (sm5(seg(tt, 28.9, 30.0)) + sm5(seg(tt, 30.35, 31.45))) + w; } S.pz = { tr: S.TR.F, u: U }; hode = r[5]; S.mv = 2; }
    else if (t >= Q.hav && t < TPL + 0.05) { r = rotB(t); const dk = sm5(seg(t, TST - 0.25, TST + 0.3)), w = 0.3 * sin(t * 0.8) + 0.15 * sin(t * 2.1);
      if (dk <= 0) { const U = new Array(NG); for (let j = 0; j < NG; j++) { const tt = t + (DH[GRP[j][0]] || 0) * 1.4; U[j] = 2.4 + 12 * (sm5(seg(tt, 32.0, 33.1)) + sm5(seg(tt, 33.8, 34.9))) + w; } S.pz = { tr: S.TR.F, u: U }; }
      else { const U = new Array(NG); for (let j = 0; j < NG; j++) { const d = DH[GRP[j][0]] || 0; U[j] = sm5(seg(t + d, TST - 0.25, TST + 0.3)); } S.pz = { tr: S.TR.D, u: U }; }
      hode = r[5] * (1 - dk); S.mv = 3; }
    else if (t >= Q.stup && t < Q.hull + 0.7) { r = rotU(t); S.pz = null; S.mq = [['stig', (t * 0.8) % 0.683, 1]]; S.mv = 4; }
    if (!r) { g.root.visible = false; S.pz = null; S.mq = [['sov', 0, 1]]; return; }
    g.root.visible = true; g.root.position.set(r[0], r[1], r[2]); g.root.rotation.set(r[4], r[3], r[5]);
    if (S.mv === 1 && t >= 8) { for (const sd of ['left', 'right']) o.rot.push([sd + '_leg_01', [1, 0, 0], 1.1], [sd + '_leg_02', [1, 0, 0], -0.6], [sd + '_foot', [1, 0, 0], 0.8]); }   /* beina trukket opp i lufta */
    if (hode) o.rot.push(['neck_02', [0, 0, 1], -0.25 * hode], ['neck_04', [0, 0, 1], -0.3 * hode], ['head', [0, 0, 1], -0.3 * hode]);   /* hodet holder seg vannrett gjennom krengingen */ };

  /* v2: VANNET SOM RENNER AV HAM. Vingene prøves i filmens egne stillinger (mens de dras opp av vannet, og i brølets slag), og fra punkter langs dem slipper dråper med
     vingens egen fart: vannet henger etter vingene, kastes ut når de åpnes og slås av i brølet. En ren funksjon av tiden (dråpene har faste fødsler). */
  const vannAv = (T, S) => { const g = S.gr, B = g.bones, v = new T.Vector3(), L = [], PT = ['shoulder', 'arm_02', 'hand', 'middle_02', 'middle_03', 'pinky_03', 'index_02'];
    const still = t => { g.clear(); fig(S, t); g.apply(); g.root.updateMatrixWorld(true); const o = []; for (const sd of ['left', 'right']) for (const n of PT) { const b = B[sd + '_' + n]; if (b) { b.getWorldPosition(v); o.push([v.x, v.y, v.z]); } } B.tail_09.getWorldPosition(v); o.push([v.x, v.y, v.z]); return o; };
    const ta = (t0, t1, dt, per, kv) => { for (let t = t0; t < t1; t += dt) { const a = still(t - 0.04), b = still(t + 0.04); for (let i = 0; i < a.length; i++) for (let k = 0; k < per; k++) { const j = L.length + 7 * k + 13 * i; if (b[i][1] < 0.4) continue;
      L.push({ p: [(a[i][0] + b[i][0]) / 2 + (rnd(j, 602) - 0.5) * 0.5, (a[i][1] + b[i][1]) / 2 - 0.2 * rnd(j, 603), (a[i][2] + b[i][2]) / 2 + (rnd(j, 604) - 0.5) * 0.5], v: [(b[i][0] - a[i][0]) / 0.08 * kv + (rnd(j, 605) - 0.5) * 1.2, (b[i][1] - a[i][1]) / 0.08 * kv * 0.6 - 0.5, (b[i][2] - a[i][2]) / 0.08 * kv + (rnd(j, 606) - 0.5) * 1.2], b: t + dt * rnd(j, 601), l: 0.9 + 0.7 * rnd(j, 607), z: 0.6 + 1.2 * rnd(j, 608) * rnd(j, 609) }); } } };
    ta(Q.flate + 0.1, 65.55, 1 / 24, 1, 0.75); ta(65.8, 66.12, 1 / 40, 2, 0.9);
    if (L.length) { S.av = korn(T, L.length, i => L[i], { t0: 0, g: 9.8, drag: 0.35, len: 0.05, px: 170, min: 1.2, max: 5, c: ['#eaf6ff', '#a9cbe0', '#6890ad'], fade: 0.7, a: 0.62, floor: -0.1 }); S.av.renderOrder = 5; S.av.visible = false; S.E.add(S.av); }
    g.clear(); S.mq = [['sov', 0, 1]]; S.ov = null; S.pz = null; };

  /* ---------- v3 (Jazz 14.12: «Lugia sine bevegelser var fryktelig dårlig … Heller at han hele tiden er under vann slik som før»): BEVEGELSEN FRA GRUNNEN.
     Spillets egne klipp, spilt hele og i sin egen fart, med myke overganger (ingen poser stykket sammen, ingen fjærer oppå): søvnen → oppvåkningen (00282) → krøket (00150)
     → frasparket og SVØMMINGEN (vannsettets 10100: kroppen langs banen, vingene feid bak som årer etter taket, kroppen i en langsom bølge; i vann går klippet i 0,55 × fart)
     → ut av flaten (20152/20153: vingene opp) → spillets brøl (20300, helt: krøket som fanger fallet, hodet kastes opp på 66,0, holdet med halen løftet, ett slag) →
     spillets svev (20001, hele slaget på 1,52 s). Banen under vann er en stigende bue rundt lyssjakta med fart som bygges tungt opp (ingen rakett): kroppen ligger langs
     farten og krenger inn i svingen, hodet leder og halen følger etter. ---------- */
  const TV0 = 59.3, VKF = 0.85, TK0 = 60.45, TL = 60.9, TR0 = 65.3, TH0 = TR0 + 2.35, SWF = 0.55, SWD = 2.017, xf = (t, a, b) => sm5(seg(t, a, b));
  const svA = t => { const a = max(0, t - TL), e6 = 1 - Math.exp(-a / 0.6), e8 = 1 - Math.exp(-a / 0.8); return { th: 6.5 * (a - 0.6 * e6) / 6, vt: 6.5 * e6, vy: 7.5 * e8, y: 7.5 * (a - 0.8 * e8) }; };
  const svY = t => svA(t).y, svX = t => { const q = svA(t); return [-6 * sin(q.th), -6 + 6 * cos(q.th)]; }, swT = t => ((t - TL) * SWF + SWD * 40) % SWD, pit3 = t => -1.15 * (1 - xf(t, 64.0, 64.55));
  const fig3 = (S, t, o) => { const g = S.gr, C0 = S.clips, m1 = w => max(w, 1e-3); g.root.visible = true; S.pz = null; S.rw = 0; o.aapne = 1;
    if (t < Q.hule) { const q = svA(t), k = xf(t, TL, TL + 0.5), om = -q.vt / 6;
      g.root.position.set(-6 * sin(q.th), DY + q.y, -6 + 6 * cos(q.th)); g.root.rotation.set(-k * max(0, Math.atan2(q.vy, q.vt + 0.5) - 0.27), mix(YS, Math.atan2(-cos(q.th), -sin(q.th)), k), -0.3 * (q.vt / 6.5) * k);
      if (k > 0) { for (const n of ['neck_02', 'neck_04', 'head']) o.rot.push([n, [0, 1, 0], 0.13 * om * k]); for (const n of ['tail_02', 'tail_04', 'tail_06', 'tail_08']) o.rot.push([n, [0, 1, 0], -0.11 * om * k]); }   /* hodet leder inn i svingen, halen følger etter */
      const dK = C0[KK] ? C0[KK].duration : 0.2, tk = min(max(t - TK0, 0) * dK / 0.42, dK - 1e-3);
      if (t < TV0) { S.mq = [['sov', t % 3.85, 1]]; o.aapne = sm5(seg(t, Q.vaak - 0.04, Q.vaak + 0.14)); const w = TAU * t / 5.3; o.rot.push(['tail_07', [0, 1, 0], 0.07 * sin(w)], ['tail_08', [0, 1, 0], 0.1 * sin(w - 0.7)], ['tail_09', [0, 1, 0], 0.13 * sin(w - 1.4)]); }
      else if (t < TV0 + 0.3) { const w = xf(t, TV0, TV0 + 0.3); S.mq = [['sov', t % 3.85, m1(1 - w)], ['vaakn', (t - TV0) * VKF, m1(w)]]; }
      else if (t < TK0) S.mq = [['vaakn', (t - TV0) * VKF, 1]];
      else if (t < TK0 + 0.22) { const w = xf(t, TK0, TK0 + 0.22); S.mq = [['vaakn', (t - TV0) * VKF, m1(1 - w)], [KK, tk, m1(w)]]; }
      else if (t < TL - 0.05) S.mq = [[KK, tk, 1]];
      else if (t < TL + 0.55) { const w = xf(t, TL - 0.05, TL + 0.55); S.mq = [[KK, tk, m1(1 - w)], [KSW, swT(t), m1(w)]]; }
      else S.mq = [[KSW, swT(t), 1]];
      return; }
    const b = xf(t, 63.6, 65.4) * (1 - xf(t, 65.6, 67.6)); g.root.position.set(HOME[0] + 0.35 * b, YE()(t), HOME[2] + 0.75 * b); g.root.rotation.set(pit3(t), RE().yaw(t), 0);
    const dD = C0[KD].duration, dT = C0[KT].duration, td = min(max(t - 64.3, 0) * 0.75, dD - 1e-3), tt = (t - 64.78 + dT * 9) % dT;
    if (t < 64.12) S.mq = [[KSW, swT(t), 1]];
    else if (t < 64.6) { const w = xf(t, 64.12, 64.6); S.mq = [[KSW, swT(t), m1(1 - w)], [KD, td, m1(w)]]; }
    else if (t < 64.78) S.mq = [[KD, td, 1]];
    else if (t < 65.0) { const w = xf(t, 64.78, 65.0); S.mq = [[KD, td, m1(1 - w)], [KT, tt, m1(w)]]; }
    else if (t < TR0 - 0.1) S.mq = [[KT, tt, 1]];
    else if (t < TR0 + 0.18) { const w = xf(t, TR0 - 0.1, TR0 + 0.18); S.mq = [[KT, tt, m1(1 - w)], [KB, max(t - TR0, 0), m1(w)]]; }
    else if (t < TH0 - 0.12) S.mq = [[KB, t - TR0, 1]];
    else if (t < TH0) { const w = xf(t, TH0 - 0.12, TH0); S.mq = [[KB, t - TR0, m1(1 - w)], [KW, DUR - (TH0 - t), m1(w)]]; }
    else S.mq = [[KW, (t - TH0) % DUR, 1]];
    S.rw = xf(t, TR0 + 0.64, TR0 + 0.8) * (1 - xf(t, TR0 + 1.45, TR0 + 1.7)) * (1 - xf(t, Q.navn - 0.5, Q.navn - 0.05)); o.lukk = blunk(t);
    const wl = 0.45 * xf(t, 64.3, 65.2); for (const sd of ['left', 'right']) o.rot.push([sd + '_leg_01', [1, 0, 0], 1.2 * wl], [sd + '_leg_02', [1, 0, 0], -0.65 * wl], [sd + '_foot', [1, 0, 0], 0.85 * wl]);
    const cp = camE(t), sk = 0.55 * xf(t, TR0 + 0.6, TR0 + 0.85) * (1 - xf(t, TR0 + 1.5, TR0 + 1.95)), me = 0.4 * xf(t, Q.brol + 2.6, Q.brol + 3.6);   /* ansiktet litt mot linsa i brølet (KORT §4), så mot din Pokémon */
    if (sk > 0.01) o.sikt = [cp[0], cp[1], cp[2], sk, 1.0]; else if (me > 0.01) o.sikt = [ME[0], ME[1], ME[2], me, 0.9]; };

  const ME = [-8, 1.3, 13.6];                                           /* der din Pokémon står (steinen foran til venstre) */
  const fig = (S, t) => { const g = S.gr, o = S.ov = { rot: [] }; S.pz = null; S.mv = 0; if (t < Q.dyp - 0.5) { g.root.visible = false; S.mq = [['sov', 0, 1]]; S.rw = 0; return; }
    if (!ord('v2bev')) return fig3(S, t, o);
    if (!STIVA() && t >= Q.vaak - 0.08 && t < TA0) { const r = rot(t); g.root.position.set(r[0], r[1], r[2]); g.root.rotation.set(r[4], r[3], 0); S.rw = 0;   /* søvnen går til TA0; øyet åpnes 59,2 */
      S.mq = [['sov', t % 3.85, 1]]; o.aapne = sm5(seg(t, Q.vaak - 0.04, Q.vaak + 0.14)); const w = TAU * t / 5.3; o.rot.push(['tail_07', [0, 1, 0], 0.07 * sin(w)], ['tail_08', [0, 1, 0], 0.1 * sin(w - 0.7)], ['tail_09', [0, 1, 0], 0.13 * sin(w - 1.4)]); return; }
    if (!STIVA() && t >= TA0 && t < Q.hule) return figA(S, t, o);
    if (!STIVE() && t >= Q.hule) return figE(S, t, o);
    const r = rot(t); g.root.position.set(r[0], r[1], r[2]); g.root.rotation.set(r[4], r[3], 0); S.rw = 0;
    const tv = (t - Q.vaak + 0.08) * 1.05, ts = (t - Q.stig + 10) % 0.683;
    if (t < Q.vaak - 0.08) { S.mq = [['sov', t % 3.85, 1]]; o.aapne = 0.28 * stot(t, Q.vaak - 0.75, 0.1, 0.1);   /* et rykk i øyelokket før øyet åpnes */
      const w = TAU * t / 5.3; o.rot.push(['tail_07', [0, 1, 0], 0.07 * sin(w)], ['tail_08', [0, 1, 0], 0.1 * sin(w - 0.7)], ['tail_09', [0, 1, 0], 0.13 * sin(w - 1.4)]); return; }
    if (t < Q.stig - 0.12) { S.mq = [['vaakn', tv, 1]]; return; }
    if (t < Q.flate + 0.45) { const w = sm5(seg(t, Q.stig - 0.12, Q.stig + 0.2)); S.mq = w >= 1 ? [['stig', ts, 1]] : [['vaakn', tv, 1 - w], ['stig', ts, max(w, 1e-3)]]; return; }
    const F = FJ(), w = sm5(seg(t, Q.flate + 0.45, Q.flate + 1.15)), V = vinge(t); S.mq = w >= 1 ? V : [['stig', ts, 1 - w]].concat(V.map(q => [q[0], q[1], max(q[2] * w, 1e-3)]));
    const rj = F.rj(t); o.rj = rj; o.rh = (GM('brol') ? 1 : 0.2) * F.rh(t); o.rs = (GM('brol') ? 0.6 : 0.3) * F.rs(t); o.rt = 0.8 * F.rt(t); o.lukk = blunk(t);
    S.rw = c01(rj) * (1 - sm5(seg(t, Q.navn - 0.5, Q.navn - 0.05)));
    for (const sd of ['left', 'right']) o.rot.push([sd + '_leg_01', [1, 0, 0], 1.2 * w], [sd + '_leg_02', [1, 0, 0], -0.65 * w], [sd + '_foot', [1, 0, 0], 0.85 * w]);   /* beina trekkes opp og bak i lufta */
    const hc = F.hale.at(t), HB = ['tail_01', 'tail_03', 'tail_05', 'tail_07', 'tail_08']; for (let i = 0; i < 5; i++) o.rot.push([HB[i], [1, 0, 0], hc[i][0]], [HB[i], [0, 1, 0], hc[i][1]]);
    if (!GM('brol')) { const cp = camE(t), me = c01(F.me(t)), sk = c01(F.sk(t)); o.sikt = [mix(cp[0], ME[0], me), mix(cp[1], ME[1], me), mix(cp[2], ME[2], me), 0.9 * sk * (1 - me) + 0.5 * me, 1.25]; }   /* ansiktet mot linsa gjennom brølet (KORT §4: ansiktet synes, ikke bare haka) */ };

  /* ---------- Skuespillet per sted ---------- */
  const skyg = t => { let x = -1e4, k = 0; for (const tk of [Q.v1, Q.v2, Q.v3]) { const p = (t - tk + 0.95) / 1.9; if (p > 0 && p < 1) { x = mix(-420, 420, p); k = sin(PI * p); } } return [x, k]; };
  const actA = (S, t, U) => { K.far(9000); let fire = 0; const falt = t >= TFALL, vf = vifte(t), bl = bluss(t);
    for (let i = 0; i < 9; i++) { const sl = 1 - sm5(seg(t, tOut2(i) - 0.12, tOut2(i) + 0.45)), v = (t < Q.regn ? 1 : mix(1, 0.82, sm5(seg(t, Q.regn + 1.6, Q.sl0)))) * sl * (i === 8 ? 1 - sm5(seg(t, TFALL, TFALL + 0.5)) : 1);
      const b = v * (0.92 + 0.08 * sin(t * 2.1 + i * 1.7)); S.burn.value[i] = b; fire += b / 8; }
    fire = min(1, fire); S.burn.value[9] = min(1, S.burn.value[7] * (falt ? 1 : 0.8));   /* krona: over den øverste etasjen som står */
    const ks = vkast(t), etter = sm5(seg(t, Q.sl1 - 0.4, Q.sl1 + 1.2)), regn = sm5(seg(t, Q.regn - 0.4, Q.regn + 1.0)), front = mix(-50, 62, seg(t, Q.regn, Q.naer)), klar = sm5(seg(t, Q.sl1 + 0.5, Q.vind + 1.5));
    S.twM.uniforms.uTw.value.z = sm5(seg(t, Q.regn + 1.5, Q.sl0 + 0.5)); S.twM.uniforms.uTw.value.w = 1 - sm5(seg(t, Q.sl1, Q.sl1 + 3.5));
    /* toppen: velter bakover med vinden og faller (ren funksjon av tiden) */
    { const a = t - TFALL, tp = S.topp; if (a <= 0) { tp.visible = true; tp.position.set(0, twY(8), 0); tp.rotation.set(0, 0, 0.012 * sin(t * 7) * sm5(seg(t, Q.v2 + GDL, TFALL))); }
      else { tp.visible = a < 2.6; tp.position.set(VIND[0] * (5 * a + 6 * a * a), twY(8) + 1.5 * a - 4.9 * a * a, VIND[1] * (5 * a + 6 * a * a)); tp.rotation.set(-0.5 * a * a * 0.4, 0, -min(2.2, 0.5 * a + 1.5 * a * a)); } }
    const fu = S.flm.material.uniforms; fu.uLean.value.z = 0.08 + 0.85 * (1 - Math.exp(-0.9 * ks)) + 0.08 * regn; fu.uFan.value = (0.8 + 0.2 * vf + 0.45 * bl) * (falt ? 1.12 : 1) * (1 - 0.3 * regn);
    /* røyksøyla: hellingen sett fra kameraet (vinden projisert på bildets høyre), lyset fra brannen, kastet og månen */
    { const p = K.camPos(), dx = p.x, dz = p.z, l = Math.hypot(dx, dz) || 1, rx = dz / l, rz = -dx / l, u = S.rok.material.uniforms;
      u.uPm.value.set((VIND[0] * rx + VIND[1] * rz) * (0.3 + 0.16 * regn), fire * (0.75 + 0.25 * vf + 0.5 * bl) * (0.93 + 0.07 * sin(t * 1.9)), min(ks, 1.5) * (VIND[0] * rx + VIND[1] * rz), 0.22 * klar);
      u.uPg.value.set(mix(0.96, 0.5, etter) * (1 - 0.72 * klar), 0.6 * etter, 0, 0); S.rok.visible = t < Q.hav + 2; }
    S.emb.material.uniforms.uA.value = fire * min(1.6, 0.7 + 0.3 * vf + 0.6 * bl); S.emb.visible = fire > 0.01;
    S.gni.visible = t > SLG[0][0] && t < TFALL + 6; S.bjk.visible = S.gni.visible;
    S.stm.visible = t >= Q.sl0 - 0.4 && t < Q.sl1 + 7; S.stm.material.uniforms.uLd.value.set(0.2, mix(-0.75, 0.6, etter), 0.3); X.lerpC(S.stm.material.uniforms.uC0, '#ffd9a8', '#eef4fc', max(etter, 1 - fire));
    S.rfl.visible = t > SLG[0][0] && t < TFALL + 6;
    S.osm.material.uniforms.uA.value = (0.5 * etter + 0.2 * regn * (1 - fire)) * (t < Q.vind ? 0.6 : 0.35); S.osm.visible = t > Q.regn;
    S.byU.value.set(fire * (0.8 + 0.2 * vf + 0.35 * bl), regn, t < Q.regn ? -1e4 : t < Q.naer ? front : 1e4, -1e4); S.bsU.value = 0;
    { const inn = sm5(seg(t, 5.2, 8.0)), r = rotM(max(t, 8.0)), ax = [cos(r[3]), -sin(r[3])];   /* skyggen: han kommer inn fra venstre og høyt (før vi ser ham), og henger */
      S.vpU.value.set(mix(-150, r[0], inn), mix(96, r[1], inn), mix(74, r[2], inn)); S.vaU.value.set(ax[0], ax[1], Math.tan(t < 8 ? 0.12 : vingM(t)), 0 * sm5(seg(t, 5.2, 6.2))); }
    const u = S.skyU; u.uSk.value.set(mix(mix(0.72, 0.96, regn), 0.28, klar), fire * (0.8 + 0.2 * vf + 0.3 * bl), 0.9 * klar, klar); u.uMoon.value.set(MOON[0], MOON[1], MOON[2]); u.uHl.value = 0;
    u.uSh.value.set(0, 0.26, 0); X.lerpC(u.uHz, '#0b1322', '#1a0f0c', 0.35 * fire);
    /* lyset: månen (svak bak skydekket til regnet har gått), og disen som tar farge av brannen */
    U.uKey.value.set(MOON[0], MOON[1], MOON[2]); U.uKeyC.value.setRGB(0.16, 0.2, 0.3).multiplyScalar(0.35 + 0.95 * klar); U.uShC.value.setRGB(0.022, 0.027, 0.045);
    if (t < Q.vind) U.uFog.value.set(500, 2800, 0.92); else { U.uFog.value.set(1500, 9000, 0.6); U.uDisB.value = 0.2; } X.lerpC(U.uFogC, '#0a1220', '#1b0f0b', 0.4 * fire);
    /* havet, vindstripa og slørene */
    S.hU.uHv.value.set(0.5, seg(t, Q.vind + 0.4, Q.hav + 3.4), 1, 0); S.hU.uMoon.value.set(MOON[0], MOON[1], MOON[2]);
    S.slr.material.uniforms.uSl.value.set(1.12 * seg(t, Q.sl1 + 0.8, Q.hav + 0.4), seg(t, Q.vind + 1.6, Q.hav + 3), 0.8 * etter, 0.5); S.slr.visible = t > Q.sl1 + 0.7 && t < Q.hav + 3.2;
    S.slr2.material.uniforms.uSl.value.set(1.12 * seg(t, Q.hav + 0.6, Q.stup - 0.7), seg(t, Q.hav + 3.6, Q.stup + 0.6), 0.75, 0.9); S.slr2.visible = t > Q.hav + 0.5;
    S.trk.visible = false; S.bob.visible = false; S.plk.visible = false; S.pls.visible = false; S.hU.uVei.value = 1; u.uHl.value = 0;
    S.rq.visible = t >= Q.regn - 0.4 && t < Q.vind; S.rnU.uRn.value.set(regn * (1 - 0.6 * sm5(seg(t, Q.sl1 + 0.6, Q.vind))), t >= Q.naer ? 1e4 : front, 0.12 + 0.1 * ks, 1); };
  const actC = (S, t, U) => { K.far(900); const u = seg(t, Q.stup, Q.dyp);
    U.uKey.value.set(0.1, 1, 0.12).normalize(); U.uKeyC.value.setRGB(0.26, 0.5, 0.6).multiplyScalar(1 - 0.6 * u); U.uShC.value.setRGB(0.015, 0.04, 0.065);
    U.uFog.value.set(16, 150, 0.97); U.uFogC.value.setRGB(0.008, 0.05, 0.085).multiplyScalar(1 - 0.55 * u);
    S.vnU.uVn.value.set(1 - 0.72 * sm5(u), 0.85, 1, 0); X.lerpC(S.vnU.uVa, '#0b3a52', '#06202f', u);
    S.trk.visible = true; S.bob.visible = true; S.trk.material.uniforms.uTr.value.set(1.2, 1.5, 0.45 + 0.4 * sm5(seg(t, Q.stup + 0.4, Q.stup + 2.2)), 0);   /* rolig spinn og svakt rett etter stupet: tre bånd som går fort forbi linsa, blinker per felt (hasj.js --blink) */ S.slr.visible = false; S.slr2.visible = false; S.stm.visible = false; S.rok.visible = false; S.plk.visible = false; S.pls.visible = false;
    S.bunnM.uniforms.uBn.value.x = 0.5; };
  const actD = (S, t, U) => { K.far(900); const vk = t >= Q.vaak, sug = GM('sug') ? 0 : 0.95 * sm5(seg(t, Q.stram - 0.6, Q.vaak - 0.3)) * (1 - sm5(seg(t, Q.vaak, Q.vaak + 0.7))) - 0.7 * stot(t, TL, 0.18, 0.7);
    const naer = t >= Q.stram ? 1 - sm5(seg(t, Q.vaak + 0.9, Q.vaak + 1.6)) : 0, lyK = sm5(seg(t, Q.vaak - 1.5, Q.vaak - 0.1));   /* v2: i nærbildet ligger ansiktet i halvmørke til lyset fra sjakta kommer over det */
    U.uKey.value.set(0.15, 1, 0.22).normalize(); U.uKeyC.value.setRGB(0.5, 0.7, 0.8).multiplyScalar((1 + 0.2 * sm5(seg(t, Q.stram, Q.vaak))) * mix(1, mix(0.42, 0.85, lyK), naer)); U.uShC.value.setRGB(0.07, 0.13, 0.18).multiplyScalar(mix(1, 0.6, naer));
    U.uRim.value.set(0.1, 0.9, -0.4).normalize(); U.uRimC.value.setRGB(0.56, 0.82, 0.92);
    U.uFog.value.set(26, 120, 0.96); U.uFogC.value.setRGB(0.008, 0.045, 0.075);
    S.vnU.uVn.value.set(0.55, 0.2, 0.7, 0); X.lerpC(S.vnU.uVa, '#06202f', '#06202f', 0);
    S.sgU.value.set(0, 0, sug, 0);
    const a = max(0, t - Q.stram), ly = S.lyU; ly.uLy.value.set(sm5(seg(t, Q.dyp + 0.5, Q.ned + 3.2)), 0.16 * (t - Q.dyp) + (GM('sug') ? 0 : 0.5 * a * a), sm5(seg(t, Q.vaak, Q.vaak + 0.9)), sm5(seg(t, Q.dyp - 0.2, Q.dyp + 1.2)));
    ly.uLc.value.set(0, DY, 0); ly.uLh.value.set(S.hode[0], S.hode[1], S.hode[2]);
    const hd = sm5(seg(t, Q.ned - 3.2, Q.ned)), st = sm5(seg(t, Q.stram, Q.vaak)), tr = S.trk2; tr.material.uniforms.uTr.value.set(1.16 * hd, 2.2 + 3 * st, (0.3 * hd + 0.35 * st) * (1 - sm5(seg(t, Q.stig, Q.stig + 0.7))), 0); tr.scale.set(1 - 0.38 * st, 1, 1 - 0.38 * st);
    S.gulvM.uniforms.uBn.value.set(0.35, 0, 0, 9); S.gulvM.uniforms.uBp.value = 0.8 + 0.5 * st;
    S.bmD.material.uniforms.uA.value = 0.4 + 0.2 * st + (vk ? 0.15 : 0);
    S.sand.visible = false; S.spor.visible = false; S.slam.visible = t > 60; for (const f of S.fisk) f.visible = true; S.pust.visible = t < Q.vaak; };
  const ringE = (v, x, z, t, t0, fart, h, fall) => { const a = t - t0; if (a < 0) v.set(0, 0, 0, 0); else v.set(x, z, 1.5 + a * fart, h * Math.exp(-a * fall)); };
  const actE = (S, t, U, o) => { K.far(7000); const F = FJ(), tb = slagT(t), blaas = min(1, stot(t, Q.brol + 0.1, 0.22, 2.6) + (tb > Q.brol ? 0.14 * stot(t, tb + 0.12, 0.25, 0.7) : 0));   /* v2: fossen blåses bakover og blir stående delt i sekunder */
    /* v2: mørkere hule. Sølv er kanten: kroppen i skygge, månestrålen som en hard kant fra én side */
    U.uKey.value.set(MOONE[0], MOONE[1], MOONE[2]); U.uKeyC.value.setRGB(0.8, 0.88, 0.97); U.uShC.value.setRGB(0.13, 0.18, 0.27); U.uRim.value.set(-0.1, 0.3, -1).normalize(); U.uRimC.value.setRGB(0.78, 0.9, 1);
    U.uFog.value.set(40, 170, 0.85); U.uFogC.value.setRGB(0.012, 0.03, 0.05); U.uDisB.value = 0.6;
    const u = S.skyU; u.uSk.value.set(0.12, 0, 1, 1); u.uMoon.value.set(MOONE[0], MOONE[1], MOONE[2]); u.uSh.value.z = 0; X.lerpC(u.uHz, '#0b1322', '#0b1322', 0);
    const k = S.kU, R = k.uRg.value; ringE(R[0], HOME[0], HOME[2], t, Q.flate, 7, 0.34, 1.1); ringE(R[1], HOME[0], HOME[2], t, Q.brol, 9.5, 1.3, 0.6); ringE(R[2], HOME[0], HOME[2], t, Q.brol + 0.35, 6, 0.5, 0.7);
    if (tb > Q.brol) ringE(R[3], HOME[0], HOME[2], t, tb, 6, 0.15, 1.2); else R[3].set(0, 0, 0, 0);
    { const sk = stot(t, Q.brol + 0.02, 0.16, 0.8); k.uBu.value.set(HOME[0], HOME[2], mix(3.2, 7.5, sm5(seg(t, Q.brol - 0.1, Q.brol + 0.1))), 1.5 * sm5(seg(t, Q.hule + 0.3, Q.flate)) * (1 - sm5(seg(t, Q.flate, Q.flate + 0.4))) - 1.6 * sk); }   /* kulen før han bryter flaten, og skåla brølets slag presser i vannet */
    k.uKv.value.set(HOME[0], HOME[2], t < Q.flate ? 0.55 : 0.4, 0.8);
    const gl = sm5(seg(t, Q.hule, Q.flate - 0.1)), ut = sm5(seg(t, Q.flate, Q.flate + 1.2)); k.uMn.value.set(mix(HOME[0], MAAL[0], ut), mix(HOME[2], MAAL[2], ut), 1.5 * gl * (1 - ut) + 0.32 * ut); k.uKl.value.set(0.62, 1 + 0.6 * stot(t, Q.brol, 0.2, 1.5), -19, mix(4.5, 6, ut));
    S.fU.uFo.value.set(blaas, HOME[0], 0.6, 0.55); S.mist.material.uniforms.uA.value = 0.3 + 0.25 * blaas;
    S.bm.material.uniforms.uA.value = 0.7 + 0.75 * stot(t, Q.brol, 0.2, 1.5);
    S.spr.visible = t >= Q.brol && t < Q.brol + 4; S.spr.material.uniforms.uT0.value = Q.brol;
    S.drp.visible = false; S.drp2.visible = false;
    { const hs = t - Q.flate; S.krn.visible = hs > -0.05 && hs < 3.2; S.dsk.visible = hs > 0 && hs < 3.4; S.soy.visible = hs > -0.02 && hs < 1.6;   /* v2: krona, søylen (reises med ham og faller sammen), vannet av vingene, skodda og glorien */
      S.soyU.uSo.value.set(7.4 * sm5(hs / 0.42) * (1 - sm5((hs - 0.5) / 0.85)), 1.5 + 1.1 * max(hs, 0), max(0, hs - 0.45), 0.95 * (1 - sm5((hs - 0.7) / 0.8)));
      if (S.av) S.av.visible = hs > 0 && t < Q.brol + 2.2; S.skd.visible = t >= Q.brol && t < Q.brol + 4;
      const gk = stot(t, Q.brol + 0.06, 0.14, 0.85); S.glo.visible = gk > 0.01; S.glo.material.uniforms.uA.value = 0.24 * gk; } };
  const act = (S, t, o) => { const U = K.U(), iA = t < Q.stup, iC = t >= Q.stup && t < Q.dyp, iD = t >= Q.dyp && t < Q.hule, iE = t >= Q.hule;
    S.A.visible = iA || iC; S.Dg.visible = iD; S.E.visible = iE; S.sky.visible = iA || iE; S.vann.visible = iC || iD; S.rq.visible = false; S.gr.root.visible = iD || iE;
    U.uGlow.value = 0; U.uRimK.value = 1; U.uRimC.value.setRGB(0.75, 0.89, 1); { const ly = sm5(seg(t, Q.vaak - 1.5, Q.vaak - 0.1)) * (1 - sm5(seg(t, Q.vaak + 0.9, Q.vaak + 1.6))); const nb = t >= Q.stram ? 1 - sm5(seg(t, Q.vaak + 0.9, Q.vaak + 2.2)) : 0, k0 = [mix(0.08, 0.35, nb), mix(0.9, 0.72, nb), mix(0.43, -0.6, nb)]; S.gr.set('uKf', iE ? [0.12, 0.77, 0.62] : [mix(k0[0], -0.25, ly), mix(k0[1], 0.6, ly), mix(k0[2], 0.75, ly)]); }
    fig(S, t);
    if (iA) actA(S, t, U); else if (iC) actC(S, t, U); else if (iD) actD(S, t, U); else actE(S, t, U, o);
    /* v2: i minnet er han en silhuett: mørk kropp (uMul) og en smal kant fra lyset han står mot (brannen, så månen) */
    if (S.mv) { const fire = S.burn.value[9], mk = S.mv === 4 ? 0.75 : 0.05; S.gr.set('uMul', [mk, mk * 1.1, mk * 1.35]);
      if (S.mv === 1) { const c = t < 8 ? camM1(t) : t < 16.2 ? camM2(t) : t < ROP ? camM3(t) : camM4(t), p = S.gr.root.position, dx = c[0] - p.x, dy = c[1] - p.y - 2.7, dz = c[2] - p.z, l = Math.hypot(dx, dy, dz) || 1;
        U.uRim.value.set(0.894 * 0.7 + 0.6 * dx / l, 0.15 + 0.6 * dy / l, -0.447 * 0.7 + 0.6 * dz / l).normalize(); U.uRimC.value.setRGB(1, 0.5, 0.16).multiplyScalar(0.3 + 0.7 * fire); U.uRimK.value = 1; }
      else if (S.mv === 4) { U.uRim.value.set(0, 1, 0); U.uRimC.value.setRGB(0.4, 0.72, 0.85); }
      else { const c = t < Q.hav ? camA3(t) : camB(t), p = S.gr.root.position, dx = c[0] - p.x, dy = c[1] - p.y, dz = c[2] - p.z, l = Math.hypot(dx, dy, dz) || 1; U.uRim.value.set(dx / l + 0.3 * MOON[0], dy / l + 0.3, dz / l + 0.3 * MOON[2]).normalize(); U.uRimC.value.setRGB(0.7, 0.84, 1); S.gr.set('uMul', [0.09, 0.11, 0.16]); } }
    else S.gr.set('uMul', [1, 1, 1]); };

  /* ---------- Kameraene: en tenkt rigg per kjøring (kamera_kjemper.md 4–5), og klipp på frasene i låta ---------- */
  /* A1 kran: langt unna på lang linse, sakte inn og opp mot tårnet (avstanden først, linsa etterpå) */
  const camA1 = t => { const e = sm5(seg(t, 1, Q.naer)); return [-30 + 6 * e, 17 + 3 * e, 205 - 40 * e, 2, 34 + 1.5 * e, 0, 22, 0]; };
  /* A2 bakken: nedenfra på lang linse, tårnet fyller bildet mens etasjene slukner */
  const camA2 = t => { const e = sm5(seg(t, Q.naer, Q.vind)); return [58 - 5 * e, 4.2, 96 - 9 * e, 0, 37 - 2 * e, 0, 25, 0]; };
  /* A3 kran: opp bak tårnet, og havet kommer til syne bak ryggen; røyken går ut over det */
  const camA3 = t => { const e = sm5(seg(t, Q.vind, Q.hav + 0.1)); return [30 + 6 * e, 58 + 12 * e, 85 - 50 * e, -40 + 40 * e, 34 - 6 * e, -715, 34, 0]; };
  /* B helikopter: inn over øyene og ned mot virvelen, og så stupet ned i øyet på basslaget */
  const camB = t => { const e = sm5(seg(t, Q.hav, 36.3)), d = ei(seg(t, 36.25, Q.stup + 0.05)); return [W0[0] + mix(mix(70, 10, e), 1.5, d), mix(mix(190, 46, e), 3.2, d), W0[2] + mix(mix(430, 92, e), 5, d), W0[0], SJO - 1 - 30 * d, W0[2], mix(34, 50, d), 0]; };
  /* C ned langs røret av bobler, i en spiral, og inn i hullet i bunnen */
  const camC = t => { const u = seg(t, Q.stup, Q.dyp + 0.1), y = mix(SJO - 3.5, SBUNN - 26, 0.6 * u + 0.4 * sm5(u)), a = 0.8 + 2.2 * u, r = mix(8.5, 2.2, sm5(u)); return [W0[0] + cos(a) * r, y, W0[2] + sin(a) * r, W0[0] - cos(a) * 0.8, y - 12, W0[2] - sin(a) * 0.8, 58, 0]; };
  /* D1 første bilde av ham: hele silhuetten, stor og i ro (KORT §3); D2 nedenfra, han i forgrunnen og virvelen som kommer ned; D3 øyet; D4 han reiser seg og skyter opp */
  const camD1 = t => { const e = sm5(seg(t, Q.dyp, Q.ned + 0.4)); return [-5.4 + 0.8 * e, DY + 3.5 - 0.4 * e, 8.0 - 1.2 * e, 0, DY + 1.75, 0, 42, 0]; };
  const camD2 = t => { const e = sm5(seg(t, Q.ned, Q.stram)); return [-8 + 0.5 * e, DY + 0.8, 4.6 - 0.5 * e, 0.8, DY + mix(4.8, 2.9, e), -0.5, 58, 0]; };
  const camD3 = (t, S) => { const e = seg(t, Q.stram, Q.vaak + 0.9), o = S.oye, d = 1.3 - 0.3 * sm5(seg(t, Q.stram, Q.vaak)), up = sm5(seg(t, Q.vaak + 0.25, Q.vaak + 0.95));
    return [o[0] - 0.88 * d - 0.5 * up, o[1] + 0.57 * d + 0.45 * up, o[2] + 3.43 * d, o[0] + 0.05 + 0.15 * up, o[1] - 0.02 + 0.5 * up, o[2] + 0.1 * e, 21 * (1 - 0.04 * stot(t, Q.vaak, 0.1, 0.6)), 0]; };
  const KD4 = lat(() => X.follow(t => DY + 3.6 + 0.85 * svY(t), { f: 0.9, z: 0.9, t0: Q.vaak + 0.9 }));   /* ny: siktet følger ham opp med en myk fjær (fotografen mister ham når farten tar seg opp) */
  const camD4 = t => { const e = sm5(seg(t, Q.vaak + 0.9, Q.stig)), up = sm5(seg(t, TL - 0.05, TL + 0.8)); const sx = svX(t); return [-6.5 + 0.5 * e, DY + 1.6, 9.5 - 0.5 * e, 0.55 * sx[0], KD4()(t), 0.55 * sx[1], mix(46, 54, up), 0]; };
  /* E hula: lavt over bassenget; siktet følger ham opp med en fjær, linsa dytter inn på brølet (5 %), og så glir bildet til kampens utsnitt (han oppe til høyre, vendt mot venstre) */
  let TGA = null;   /* kampens sikte (regnet ut i make, som X.arena gjør det) */
  const KEs = lat(() => X.follow(t => max(0.4, FJ().yE(t) + 2.7), { f: 0.9, z: 0.9, t0: Q.hule, mf: 1 })), KEn = lat(() => X.follow(t => max(0.4, YE()(t) + 2.7), { f: 0.9, z: 0.9, t0: Q.hule, mf: 1 }));
  const KE = () => STIVE() ? KEs() : KEn();   /* siktet følger roten med en fjær (Fables v1 eller den nye banen) */
  const camE = t => { const ty = t < Q.flate ? 0.4 : KE()(t),e = sm5(seg(t, Q.brol + 1.3, Q.navn + 2.6)), ps = stot(t, Q.brol, 0.12, 0.9);
    return [mix(-4.4, ACAM.cp[0], e), mix(1.5, ACAM.cp[1], e), mix(8.8, ACAM.cp[2], e), mix(HOME[0] - 0.4, TGA ? TGA[0] : HOME[0] - 5.2, e), mix(ty, TGA ? TGA[1] : HOME[1] + 1.2, e), mix(HOME[2], TGA ? TGA[2] : HOME[2], e), mix(40, 42, e) * (1 - 0.05 * ps), 0]; };
  /* setter kameraet (med riggens liv i grader, X.liv), og det som følger kameraet: himmelen, vannet rundt, regnet foran linsa og ildens retning */
  const kam = (S, c, t, rig, sd, w) => { if (G3D.dbg249 && G3D.dbg249.camf) { const q = G3D.dbg249.camf(t, S); if (q) { c = q; rig = null; } }   /* prøvekrok for verktøyene (gjør ingenting i appen) */ if (rig) X.liv(c, t, { fov: c[6], rig, seed: sd, w: w == null ? 1 : w }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7] || 0);
    const p = K.camPos(); S.sky.position.copy(p); S.vann.position.copy(p); if (S.rq.visible) fitQ(S, S.rq, c[6], 2); S.skyU.uFd.value.set(-p.x, 34 - p.y, -p.z); };
  /* v2: A1 vidt (2,0–8,0), M2 bak ryggen hans (8,0–16,2: tre slag i ett langt bilde, FABLE prinsipp 6), M3 nedenfra når toppen ryker (16,2–18,7), M4 vidt: han stiger og regnet kommer (18,7–23,0) */
  const camM1 = t => { const e = sm5(seg(t, 1, 11)); return [-30 + 4 * e, 17 + 2 * e, 205 - 22 * e, 2, 34 + 1 * e, 0, 22, 0]; };
  const camL3 = t => { const e = sm5(seg(t, 8, 12.2)); return [-36 + 2 * e, 19 + e, 58 - 3 * e, 1, 37 + 2 * e, 0, 36, 0]; };
  const camM2 = t => { const e = seg(t, 12.2, 15.5), k = e * (2 - e); return [-44.5 + 3.2 * k, 42 + 1.2 * k, 31.2 - 2.4 * k, -2, 45 + 0.5 * k, 0, 34, 0]; };
  const camM3 = t => { const e = sm5(seg(t, 15.5, 18.7)); return [30 - 2 * e, 14.6, 46 - 3 * e, 3, 47 - 2 * e, -2, 50, 0]; };
  const camM4 = t => { const e = sm5(seg(t, ROP, Q.naer)); return [-52 + 5 * e, 7 + 1.5 * e, 132 - 10 * e, -3, 52 + 8 * e, 0, 30, 0]; };
  const SHOTS = [
    [0, (S, u, a, t) => { kam(S, camM1(t), t, 'kran', 11); S.post.fade = 1 - sm5(seg(t, Q.inn, Q.inn + 1.7)); }],
    [8.0, (S, u, a, t) => { kam(S, camL3(t), t, 'kran', 21, 0.8); S.post.sh = X.hks(S, t, [Q.v1], 0.5, 0.6, 'e'); }],
    [12.2, (S, u, a, t) => { kam(S, camM2(t), t, 'kran', 24, 0.8); S.post.sh = X.hks(S, t, [Q.v2], 0.5, 0.7, 'e'); }],
    [15.5, (S, u, a, t) => { kam(S, camM3(t), t, 'hand', 22, 0.7); S.post.sh = X.hk(S, t, TFALL, 0.7, 1.6, 'e', [0, twY(8), 0]); }],
    [ROP, (S, u, a, t) => { kam(S, camM4(t), t, 'kran', 23); }],
    [Q.naer, (S, u, a, t) => { kam(S, camA2(t), t, 'hand', 12, 0.7); }],
    [Q.vind, (S, u, a, t) => { kam(S, camA3(t), t, 'kran', 13); }],
    [Q.hav, (S, u, a, t) => { kam(S, camB(t), t, 'heli', 14, 1 - seg(t, 36.0, 36.8)); S.post.fl = 0.5 * hit(t, Q.stup - 0.04, 0.1); S.post.flc = '#dff4ff'; }],
    [Q.stup, (S, u, a, t) => { kam(S, camC(t), t); S.post.fl = 0.5 * hit(t, Q.stup - 0.04, 0.12); S.post.flc = '#dff4ff'; S.post.sh = X.hk(S, t, Q.stup, 0.5, 1.6, 's'); S.post.fade = sm5(seg(t, Q.dyp - 0.75, Q.dyp - 0.05)); S.post.fadec = '#000306'; }],
    [Q.dyp, (S, u, a, t) => { kam(S, camD1(t), t, 'kran', 15); S.post.fade = 1 - sm5(seg(t, Q.dyp, Q.dyp + 0.7)); S.post.fadec = '#000306'; }],
    [Q.ned, (S, u, a, t) => { kam(S, camD2(t), t, 'kran', 16); }],
    [Q.stram, (S, u, a, t) => { kam(S, camD3(t, S), t, 'stativ', 17); }],
    [Q.vaak + 0.9, (S, u, a, t) => { kam(S, camD4(t), t, 'hand', 18, 0.6); S.post.sh = X.hk(S, t, TL, 0.5, 0.5, 'e', [0, DY, 0]); }],
    [Q.hule, (S, u, a, t) => { kam(S, camE(t), t, 'hand', 19, 0.6);
      if (t < Q.flate + 0.3) { S.post.sub = 0.9; S.post.subf = 0.1; S.post.subg = 0.5; S.post.subc = '#5fa8c8'; }
      S.spc = '#d8f0ff'; if (S.rw > 0.02) { X.mouth(S, S.gr, Q.brol, t, 1.3); S.post.spd = 0; }
      S.post.sh = X.hk(S, t, Q.flate, 0.4, 0.8, 's', [HOME[0], 0, HOME[2]]) + X.hk(S, t, Q.brol, 1.1, 2.4, 'b');
      S.post.fl = 0; S.hullP = K.proj(HULL[0], HULL[1], HULL[2]); }]];   /* v2: ikke noe hvitt bilde over brølet (svaret er vannet, skodda og glorien) */

  G3D.def('c3:249', {
    /* Filmen går på Lugia's Song fra 0:00. Continue kommer når navnet står (len), og han svever videre til spilleren trykker (låta er 4:14); kamplåta starter etter, fra 0:00. */
    len: LEN, hold: 1, R: Q.brol, at: 0, mus: { song: 'Lugia.s Song', get bed() { return iPakken(BED) ? BED : ''; }, next: { fade: 0.6, gap: 0.5, at: 0, hit: 0.28 } },
    fig: 2, models: ['lugia'], edge: null, env: { rim: '#bfe2ff', glow: '#000000', fog: '#04080f', glowH: 1, ink: '#0a1220' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; rundt(T, S); byen(T, S); dypet(T, S); hula(T, S); makeFig(T, S);
      TGA = sikte(); K.cam(ACAM.cp[0], ACAM.cp[1], ACAM.cp[2], TGA[0], TGA[1], TGA[2], ACAM.fv); const m = K.ray(AME[0], AME[1], 0.5); S.stein.position.set(m.x, -1.2, m.z); ME[0] = m.x; ME[2] = m.z; vannAv(T, S); return S; },
    act, shots: SHOTS });

  /* ---------- Lydene (plassholdere fra angrepslydene; Opus lager sengen: lista står i fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.lukast = v => { pks('Gust', 0.1 + 0.05 * (v || 0), { rate: 0.5, len: 2.6, fade: 1.6 }); return [15]; };                 /* vinden når tårnet */
  X.snd.luvslag = v => { pks('Aeroblast', 0.2 + 0.12 * (v || 0), { rate: 0.6, len: 2.2, fade: 1.2 }); if (hasT()) tone(48, 0, 0.7, 0.07 + 0.05 * (v || 0), 'sine', 30); return [40 + 40 * (v || 0), 20, 60]; };   /* v2: et vingeslag mot brannen (tungt, med bass) */
  X.snd.lufall = () => { pks('Rock Slide', 0.3, { rate: 0.7, len: 2.4, fade: 1.2 }); if (hasT()) noise(0, 1.4, 0.06, 900, 160); return [60, 30, 100]; };                                                          /* v2: toppen av tårnet ryker */
  X.snd.lurop = () => { if (typeof cry === 'function') cry(249, 0.4, 0.6); return [20]; };                                                                                                                      /* v2: han roper på regnet (langt borte) */
  X.snd.luplask = () => { pks('Surf', 0.3, { rate: 0.85, len: 1.8, fade: 1 }); return [50, 20, 60]; };                                                                                                           /* v2: han går i øyet */
  X.snd.luregn = () => { pks('Rain Dance', 0.22, { rate: 0.8, len: 6, fade: 3 }); return [10, 40, 10]; };                         /* regnet kommer */
  X.snd.ludamp = v => { if (hasT()) noise(0, 0.9, 0.03 + 0.03 * (v || 0), 5200, 900); return [10]; };                             /* en etasje slukner i damp */
  X.snd.luvind = () => { pks('Whirlwind', 0.14, { rate: 0.55, len: 3.4, fade: 2 }); return [20]; };                               /* røyken går med vinden */
  X.snd.luvirvel = () => { pks('Whirlpool', 0.16, { rate: 0.6, len: 4.5, fade: 2.4 }); return [20]; };                            /* virvelen i havet */
  X.snd.lustup = () => { pks('Dive', 0.4, { rate: 0.7, len: 3, fade: 1.6 }); if (hasT()) tone(52, 0, 1.4, 0.12, 'sine', 34); return [80, 30, 120]; };   /* stupet på basslaget */
  X.snd.lukall = () => { if (typeof cry === 'function') cry(249, 0, 0.22, 1); return [10]; };                                                                                                                  /* v2: et fjernt kall under vann, før første bilde av ham */
  X.snd.luned = () => { pks('Whirlpool', 0.12, { rate: 0.45, len: 5, fade: 3 }); return [12]; };                                  /* virvelen når ned til ham */
  X.snd.luvaak = () => { if (hasT()) tone(44, 0, 1.8, 0.1, 'sine', 62); return [30, 60, 30]; };                                   /* øyet åpnes */
  X.snd.lustig = () => { pks('Surf', 0.28, { rate: 0.75, len: 2.4, fade: 1.2 }); return [60, 20, 60]; };                          /* han skyter opp */
  X.snd.luflate = () => { pks('Waterfall', 0.3, { rate: 0.7, len: 2.2, fade: 1.2 }); return [50, 20, 80]; };                      /* han bryter flaten */
  X.snd.luslag = v => { pks('Aeroblast', v == null ? 0.55 : v, { rate: 0.7, len: 2.6, fade: 1.4 }); if (hasT() && v == null) tone(60, 0, 0.8, 0.16, 'sine', 30); return v == null ? [140, 30, 200] : [25]; };   /* vingeslaget */
  X.sfx.push('Gust', 'Rain Dance', 'Whirlwind', 'Whirlpool', 'Dive', 'Surf', 'Waterfall', 'Aeroblast', 'Rock Slide');
  /* Jazz 14.12 om v3: «fjern de "slag"-lydene helt på slutten»: svevets slag har ingen lyd (bare låta etter brølet) */
  const CUES = [[Q.v1 - 0.3, 'lukast', 0], [Q.v2 - 0.3, 'lukast', 0.5], [Q.v3 - 0.3, 'lukast', 1], [TFALL, 'lufall'],
    [Q.regn, 'luregn'], [tOut2(7), 'ludamp', 0], [tOut2(5), 'ludamp', 0.4], [tOut2(2), 'ludamp', 0.7], [Q.sl1, 'ludamp', 1], [Q.vind, 'luvind'],
    [Q.hav + 1.2, 'luvirvel'], [Q.stup, 'lustup'], [Q.hull + 0.5, 'lukall'], [Q.ned - 1, 'luned'], [Q.vaak, 'luvaak'], [TL, 'lustig'], [Q.flate, 'luflate'], [TR0 + 0.2, 'luslag'], [Q.brol, 'cry']];
  /* v3: LYDSENGEN (pack/sfx/natur/lugia_intro.mp3, bygget av work/raids3d/lugia/lyd/bed.py): brannen, vindkastene, raset, regnet, dampen, stupet, duren under vann, kallet,
     frasparket, flaten, vingene i krøket og spruten. Når pakken har den, tier plassholderne, og bare det sengen ikke har, står igjen: vinden og virvelen over havet,
     virvelen som når ned, tonen når øyet åpnes, og brølet. Etter brølet er det bare låta (Jazz 14.12). Uten sengen i pakken spilles signalene som før. */
  const CUESB = [[Q.vind, 'luvind'], [Q.hav + 1.2, 'luvirvel'], [Q.ned - 1, 'luned'], [Q.vaak, 'luvaak'], [Q.brol, 'cry']];
  const REG = { spid: 249, skin: 'sea', get cues() { return iPakken(BED) ? CUESB : CUES; }, roar: () => Q.brol,
    over: (x, t, o) => X.plate(x, t - Q.navn, Object.assign({ skin: 'sea' }, o)),
    look(S, t, P) { P.grain = 0.04; P.bloomT = 0.6;
      if (t < Q.stup) { P.bloom = 0.62; P.vig = 0.5; P.vigc = '#02040a'; }
      else if (t < Q.hule) { P.bloom = 0.6; P.vig = 0.6; P.vigc = '#010409'; }
      else { const r = stot(t, Q.brol, 0.15, 1.2), h = S.hullP; P.bloom = 0.3 + 0.1 * r; P.vig = 0.45; P.vigc = '#02060c'; if (h && h.z < 1 && h.y > -220 && h.y < 384) P.rays = { x: h.x, y: h.y, a: 0.4 + 0.3 * r, len: 0.85 }; } },
    fx(S, t, P) {} };
  /* ---------- Den gamle utgaven bak nøkler: G3D.alt[249] = 'v1' (live: &gammel=v1) spiller filmen slik den ble sluppet i v150 (c3/249v1.js, hentes bare da; alene heter den
     'c3:v1_249'). Delene hver for seg: 'v1brann' (0–23,0), 'v1regn' (23,0–28,6), 'v1hav' (28,6–37,0), 'v1stup' (37,0–41,5), 'v1dyp' (41,5–54,2), 'v1oye' (54,2–63,0) og
     'v1hule' (63,0 og ut): da er bare den delen den gamle, resten den nye. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f249 = X.f249 || {}; X.r249 = (ver, d) => { X.f249[ver] = grab('c3:' + ver + '_249', d); };
  const DELER = { brann: [0, Q.naer], regn: [Q.naer, Q.vind], hav: [Q.vind, Q.stup], stup: [Q.stup, Q.dyp], dyp: [Q.dyp, Q.stram], oye: [Q.stram, Q.hule], hule: [Q.hule, 1e9] };
  const harV1 = () => /(^|[^a-z0-9])v1/.test(altv()), gml = t => { if (!harV1()) return false; if (ord('v1')) return true; for (const k in DELER) if (ord('v1' + k) && t >= DELER[k][0] && t < DELER[k][1]) return true; return false; };
  let v1Job = null; const v1Load = () => v1Job || (v1Job = new Promise((res, rej) => { if (X.f249.v1) return res(true); const sc = document.createElement('script'); sc.src = X.base + '249v1.js'; sc.onload = () => res(true); sc.onerror = () => { v1Job = null; sc.remove(); rej(new Error('c3 249v1')); }; document.head.appendChild(sc); }));
  { const F = grab('c3:249', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => harV1() ? Promise.all([pre0(), v1Load().then(() => G3D.ready('c3:v1_249'))]) : pre0();
    F.draw = (t, P, cur) => { const A = X.f249.v1; return A && gml(t) && G3D.isReady('c3:v1_249') ? A.draw(t, P, cur) : draw0(t, P, cur); }; }
  /* ---------- Laben (bare verktøyene: PRE='G3C.lab249()' lager filmen 'c3:249x'): figuren alene mot en jevn bakgrunn, i et klipp på filmens tid, sett fra et valgt kamera.
     G3D.lab = { clip: klippets navn, rot: [stamp, gir, rull], cam: [px, py, pz, tx, ty, tz, fov], sil: 1 (silhuett), f: t => figurens stilling (S, t) i stedet for klippet } ---------- */
  X.lab249 = () => { if (X.lab249.on) return; X.lab249.on = 1;
    G3D.def('c3:249x', { len: 60, fig: 2, models: ['lugia'], edge: null, env: { rim: '#bfe2ff', glow: '#000000', fog: '#04080f', glowH: 1, ink: '#0a1220' },
      make(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; makeFig(T, S);
        const bg = new T.Mesh(new T.SphereGeometry(400, 16, 8), K.shader(null, `varying vec3 vO; uniform vec3 uBg; void main(){ gl_FragColor = vec4(uBg * (.8 + .3 * normalize(vO).y), 1.); }`, { uBg: K.uv(K.u3('#3a4a6a')) }, { side: T.BackSide, depthWrite: false })); bg.frustumCulled = false; S.scene.add(bg); S.bg = bg; return S; },
      act(S, t) { const L = G3D.lab || {}, g = S.gr, U = K.U(), r = L.rot || [0, 0, 0]; K.far(2000); g.root.visible = true; U.uFog.value.set(500, 2000, 0); U.uKey.value.set(0.3, 0.8, 0.5).normalize(); U.uKeyC.value.setRGB(0.9, 0.95, 1); U.uShC.value.setRGB(0.3, 0.36, 0.48); U.uRimK.value = 1; U.uGlow.value = 0;
        g.set('uFlK', L.sil ? 1 : 0); g.set('uFlC', [0.02, 0.03, 0.05]);
        if (L.f) { L.f(S, t); return; }
        g.root.position.set(0, 0, 0); g.root.rotation.set(r[0], r[1], r[2] || 0); S.pz = null; S.ov = { rot: L.ov || [], aapne: 1 }; S.mq = [[L.clip || CL.svev, t, 1]]; },
      shots: [[0, (S, u, a, t) => { const c = (G3D.lab && G3D.lab.cam) || [0, 3, 14, 0, 2.6, 0, 40]; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.bg.position.copy(K.camPos()); S.post.vig = 0; }]] });
    X.reg('c3:249x', { spid: 249, skin: 'sea', cues: [] }); };
  const sikte = () => { const tg = ACAM.tg.slice(), cp = ACAM.cp; for (let i = 0; i < 14; i++) { K.cam(cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], ACAM.fv); const q = K.proj(HOME[0], 0, HOME[2]); tg[0] -= (AFOE[0] - q.x) * ACAM.kq; tg[1] += (AFOE[1] - q.y) * ACAM.kq; } return tg; };

  /* ---------- Arenaen i kampen ('c3:249a'): hula der filmen sluttet. Han svever oppe til høyre foran fossen, og din Pokémon står på steinen i forgrunnen. Stedet lever i
     vingeslagets takt (ringer i bassenget under ham), treff gir ringer, Raging Tide (stedets slag) er en bølge fra ham over hele bassenget mens fossen blåses bakover,
     og i raseriet kommer stormen inn i hula: skyene dekker hullet i taket, regnet faller gjennom det, virvelen vokser og lyser nedenfra. Lydene i hula er borte i kampen
     (Jazz 23.11). Arten er Gen 5-bildet lyst av stedet (ingen 3D-figur). ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(249, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g; g.fillStyle = '#04090f'; g.fillRect(0, 0, 512, 384); C.blob(300, 150, 230, '#5f8fb0', 0.22, 1); C.blob(256, 340, 300, '#000000', 0.5, 0, 0.3); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.4, cues: [[0, 'rumble'], [0.6, 'hit'], [0.6, 'sfx', 'Surf']] }, rage: { len: 1.6, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(249, {
    home: [HOME[0], 0, HOME[2]], foe: AFOE, me: AME, models: [], edge: null, env: { rim: '#bfe2ff', glow: '#000000', fog: '#04080f', glowH: 1, ink: '#0a1220' },
    cam: () => ({ fv: ACAM.fv, cp: ACAM.cp.slice(), kq: ACAM.kq, tg: ACAM.tg.slice() }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; rundt(T, S); S.vann.visible = false; S.rq.visible = false; hula(T, S); S.drp.visible = false; S.drp2.visible = false;
      /* regnet gjennom hullet i taket når stormen kommer inn (raseriet) */
      S.regn = K.pts(240, i => { const a = rnd(i, 401) * TAU, r = 8 * Math.sqrt(rnd(i, 402)); return { p: [HULL[0] - 7 + cos(a) * r, 44, HULL[2] + 2 + sin(a) * r], v: [-2.5, -27, 0.6], b: rnd(i, 403) * 1.7, l: 1.7, z: 0.3 + 0.3 * rnd(i, 404) }; },
        { loop: 1, add: 1, px: 130, min: 1.3, c: ['#cfe6f6', '#9fc4dc', '#6f9ab8'], fade: 0.92, a: 0, floor: 0 }); S.regn.visible = false; S.E.add(S.regn); return S; },
    dress(S, K, T, fig, m) { S.stein.position.set(m.x, -1.2, m.z); S.sky.position.copy(K.camPos()); },
    state(S, t, o, st) { const U = K.U(), p2 = st.p2, fa = st.fT < 98 ? st.fT : -1, h = o.hit, fh = o.fh == null ? 99 : o.fh, a0 = t % PER, bol = fa >= 0 ? Math.exp(-fa * 0.9) : 0, kst = 0.5 + 0.5 * sin(TAU * t / 3.3);
      K.far(7000); U.uGlow.value = 0; U.uRimK.value = 1; U.uRimC.value.setRGB(0.75, 0.89, 1);
      U.uKey.value.set(MOONE[0], MOONE[1], MOONE[2]); U.uKeyC.value.setRGB(0.8, 0.88, 0.97).multiplyScalar(1 - 0.35 * p2); U.uShC.value.setRGB(0.13, 0.18, 0.27); U.uRim.value.set(-0.1, 0.3, -1).normalize();
      U.uFog.value.set(40, 170, 0.85); U.uFogC.value.setRGB(0.014, 0.034, 0.055); U.uDisB.value = 0.6;
      const u = S.skyU; u.uSk.value.set(0.12 + 0.78 * p2, 0, 1 - p2, 1); u.uMoon.value.set(MOONE[0], MOONE[1], MOONE[2]); u.uSh.value.z = 0;
      const k = S.kU, R = k.uRg.value; R[0].set(HOME[0], HOME[2], 3 + 6 * a0, 0.13 * Math.exp(-a0 * 1.2));
      if (fa >= 0 && fa < 4) R[1].set(HOME[0], HOME[2], 3 + 30 * fa, 0.85 * Math.exp(-fa * 0.8)); else R[1].set(0, 0, 0, 0);
      if (h && h[2] >= 0 && h[2] < 3) R[2].set(h[0], h[1], 1 + 5 * h[2], 0.2 * Math.exp(-h[2] * 1.6)); else R[2].set(0, 0, 0, 0);
      if (fh < 3) R[3].set(HOME[0], HOME[2], 1.5 + 6 * fh, 0.22 * Math.exp(-fh * 1.5)); else R[3].set(0, 0, 0, 0);
      k.uBu.value.set(HOME[0], HOME[2], 3.2, 0); k.uKv.value.set(HOME[0], HOME[2], 0.4 + 0.9 * p2, 0.8 + 0.9 * p2);
      k.uMn.value.set(mix(MAAL[0], HOME[0], p2), mix(MAAL[2], HOME[2], p2), 0.32 + 0.5 * p2 * (0.6 + 0.4 * kst)); k.uKl.value.set(0.62, 1 - 0.6 * p2, -19, 6);
      S.fU.uFo.value.set(min(1, 0.85 * stot(fa, 0.1, 0.25, 1.1) * (fa >= 0 ? 1 : 0) + p2 * (0.14 + 0.1 * kst)), HOME[0], 0.6 - 0.25 * p2, 0.55 + 0.25 * p2);
      S.mist.material.uniforms.uA.value = 0.3 + 0.25 * bol + 0.2 * p2; S.bm.material.uniforms.uA.value = (0.7 + 0.5 * bol) * (1 - 0.7 * p2);
      S.spr.visible = fa >= 0 && fa < 4; if (S.spr.visible) S.spr.material.uniforms.uT0.value = t - fa;
      S.regn.visible = p2 > 0.02; S.regn.material.uniforms.uA.value = 0.6 * p2;
      S.fk = fh < 3 ? Math.exp(-fh * 2.6) : 0; S.bol = bol; },
    scene(As, S3, sn, q) { const P = q.P, p2 = As.p2, fk = S3.fk || 0, bol = S3.bol || 0, col = C.blend('#cfe8ff', '#9fb6d8', p2);
      /* Lyset på figurene: kjølig månelys ovenfra, og en lys rand fra fossen bak */
      C.lightSet({ amb: C.blend('#a9bcd2', '#6f819c', 0.5 * p2), sat: 0.92, lift: '#050a12', lights: [{ col: '#dff1ff', a: 0.24 + 0.2 * fk, h: 0.6, top: 1 }], rim: [{ col, dx: -0.4, dy: -1, a: 0.7 }],
        me: { amb: C.blend('#9fb2c8', '#66788f', 0.5 * p2), sat: 0.92, lights: [{ col: '#cfe8ff', a: 0.2 + 0.3 * bol, h: 0.6, top: 1 }], rim: [{ col, dx: 0.6, dy: -1, a: 0.6 }] } });
      C.contact(As.foe[0], As.foe[1] + 96, 56 * As.fk, { a: 0.28, col: '#000000', sy: 0.14 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#000000', sy: 0.2 });
      P.bloom = 0.36 + 0.15 * bol; P.bloomT = 0.6; P.vig = 0.45 + 0.15 * p2; P.vigc = '#02060c'; P.grain = 0.04; },
  });
})();
