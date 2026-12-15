'use strict';
/* Fokusdex – Shadow Mewtwo (Dark Mewtwo i lagringen, S.raid.dk) i 3D (steg 3.2, bygget av Fable 26.11 fra skisse 6). Hentes av G3C.load(150); vanlige Mewtwo
   (4.6) får sin intro 'c3:150' her senere og arver hula. To filmer:
   'c3:dk150'  overgangen, én sammenhengende film fra Mewtwo faller til brølet: kampkameraet, øynene lukkes, dødsbildet og tre sekunder stillhet, knuset rett til
               svart (7,6 = Villain's Ascent 0:00, med takten 0:07,22–0:09,62 to ganger ekstra: filmen = 7,6 + låta, + 4,8 etter 0:09,62), rommet der han kneler
               og bare synes i oransje ladninger mens hullet spiser stjernene, full styrke 31,61 (0:19,21), brølet og navnet.
   'c3:dk150p' fase 2 på Where Is Your God Now fra 0:20,4 (filmen = låta − 20,4): alle stjernene eksploderer sammen, det rosa støvet går inn i hullet, hullet
               eksploderer, alt samles til en stråle langt borte som raser mot ham bakfra mens han stiger og bakken brekker, øynene tennes 0:32,4, treffet 0:34,26.
   Tidene, rekkefølgen, posene (Jazz sine) og det låste: work/raids3d/shadow-mewtwo/til_fable.md. Det som er bygget og det som er åpent: …/fable.md.
   1 enhet = 1 m. Øya i hula: sentrum (0, 0, 0), toppen y = 0; han står i sentrum, vendt mot +z. Hullet står bak ham, litt til venstre (HAZ, BEL). */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, hit, rnd } = K, kf = C.kf;
  /* NØKLENE i G3D.alt[150] (mandag 1.12; work/raids3d/shadow-mewtwo/mandag.md). Det nye er standard; ordet gir det gamle for den delen (flere kan stå sammen, som hos Arceus):
       gfall   Mewtwo faller stivt som en planke (v108), ikke med spillets eget fall; i en ekte kamp: 2D-fallet og filmen fra kortet som før
       gfrys   (et valg, ikke det gamle) i nedslaget står figuren og støvet 3 bilder (kameraet går); standard: figuren bremser mykt (Kyogres funn)
       f1x     (et valg) spillets klipp i 1× i stedet for filmens målestokk 0,89
       gbev    Shadow Mewtwos bevegelse som før: ingen reaksjon på ladningene, det lille krøket, reisingen på 0,5 s, det lille brølet, svevet på 0,24 Hz
       ghale   halen rett bakover (modellens hvilestilling) når han svever i introen, og den faste i fase 2, uten svingen
       gvend   han står vendt rett mot oss i filmenes siste bilder (ikke mot venstre, mot din Pokémon)
       gkam    hula uten kameraets liv (faste kamera i kampkameraet, nærbildet og dødsbildet)
       gskilt  skiltet 1,4 s etter smellet (33,01) som før, ikke på det tunge slaget i låta 32,81
       gcont   Continue med en gang (som før), ikke på taktstreken og uten å gå videre av seg selv
       glyd    de gamle lydsengene (smewtwo_intro, smewtwo_fase2) uten dunket i det nye fallet, suget inn i smellet, rommets drone og _m (lyden på mobil)
     Etter Jazz 1.12 kl. 16.3x (sm12–sm16b; ordet gir v1 for den delen, alle fem sammen = v1, filmen Jazz så):
       glik    liket av den vanlige Mewtwo ligger til siden etter knuset og synes i navnet, brølet og fase 2 (ny: borte fra rommet og ut, og i hele fase 2)
       gladn   ladningene kaster ham bakover, hånda rives opp, roten løftes og linsa dytter inn (ny: bare neven strammes; effektene bærer kraften)
       glukk   øynene mørke (lukket) til tenningen i fase 2 (ny: lukket mens han kneler, åpnes på slaget før smellet 31,01 og står åpne; åpne i hele fase 2)
       ghode   hodet, nakken og brystet dreid på skissens akser (ny: målt, så han ser på deg, brølet kaster hodet bakover og vendingen ser ned)
       gsvev   den stive figuren i svevet (ny: bøyde, ulike lemmer etter spillets løft, bekkenet gynger, ellipsen i pustens takt, lemmene som fjærer, hodet leder)
     Grafikken (Fable-delen mandag 1.12, sm18–sm22; ordet gir det gamle for den delen, alle fem sammen = filmene etter Opus-delen):
       gladfx  ladningene som før: han synes bare i blinkene som en brun flate, svart bakke, 2D-sprekker ved hånda (ny: årer av korrupsjon i kroppen, kantlys fra hullet,
               våt svart bakke som speiler skiva, sprekker i bakken fra hånda, krystallene som svart glass, strømmen inn i brystet, halv risting)
       gsmell  smellet som før (31,61 og treffet i fase 2): skissens 2D-lyn tegnet om 16 ganger i sekundet og RGB-glitchen (ny: rifter, suget, trykkbølgen, strålene, glør, aske og glasskår i 3D)
       ghule   hula og nærbildet som før (ny: krystallene slukner ring for ring mens han dør, det lilla forlater ham, lyset fra sjøen på veggene, lyset og skyggen på bakken, støv i lyssøylen)
       gf2fx   fase 2 som før (ny: årene brer seg og står tent, sprekkene i bakken i 3D, skya tennes igjen bak ham, skårene i kantene, flakene bort fra linja mot kameraet, kameraet skyver inn i brølet)
       garena  kampen i 2D-lufta 'dk150' og 2D-filmen på et nytt forsøk (ny: arenaen i 3D 'c3:dk150a', og filmen i 3D fra rommet på et nytt forsøk; leses også i bui.js: dkOld)
     Rettingen etter kontrollen (retteagenten for Opus-delen 1.12, sm24–sm32; Jazz 18.2x; ordet gir v2 for den delen, alle seks sammen = filmene og arenaen i v2):
       gbrol   brølet med hodet kastet bakover (haka mot oss), og i fase 2 nærbildet der øynene tennes og klipp 7 som i v2 (bøyen mot strålen, kameraet til høyre bak ham)
               (ny: siktet holder ansiktet mot linsa, brystet tar bøyen, klipp 7 forfra med skya bak ham)
       gland   svevet 0,35 m over øya uten landing, og kameraet i siste klipp som i v2; fase 2 uten nedstigningen (ny: ned på bakken mens skiltet står, myk landing)
       gsnu    den stive vendingen (hele figuren 35° mot venstre) i stedet for blikket (ny: hodet leder mot din Pokémon, brystet og hoftene etter med fjær)
       gnaer   nærbildet i hula som i v2: kameraet under hodet, øynene i overkanten (ny: midt mellom øynene, y rundt 130, hodet løftet 16°)
       gliv    livet i svevet som i v2 (ny: større og langsommere drift under 0,2 Hz, pusten 11 cm)
       gstand  arenaen som i v2: lavt kamera (horisonten ved føttene), spriten uten stedets lys, ingen røyk, glør og skår rundt ham, din Pokémon mørk og brunoliven
               (ny: på bakken, lyst av stedet, effektene rundt ham; litDark i arena.js)
     Rettingen etter kontrollen (retteagenten for Fable-delen 1.12, sm36–sm39b; ordet gir v2 for den delen, alle fem sammen med de seks over = v2):
       gglod   brystgløden i 2D står til 1,5 s etter smellet og dekker halsen og hodet i brølet (ny: den slutter i smellet)
       gkrys   de døde krystallene i hula er helsvarte flater som byttes på 0,35 s (ny: mørkt, grå-blått glass med kald kant; de blekner og dør over 1,3 s)
       gbunn   oppkjøringen stiger jevnt inn i smellet (ny: en bunn 30,3–31,6: lyset dras inn i ham, det står mørkt, øynene åpnes i mørket, så smellet)
       gtreff  treffet i fase 2 som i v2: hvitt bilde, glød og klumper over ham (ny: han er en mørk skikkelse foran lyset fra første bilde; midten under 0,6)
       gsky    skya etter hullet som harde, radielle stråler, og stjerner som blinker (ny: en mørk sky som velter med glo i kantene og bak ham, roligere i arenaen; ingen blinking)
     Spriten i kampen (sms1, 1.12 kveld; Jazz 21.2x: «Litt striper etc. slik som hos introen da hovedsakelig til phase 2?»; ordet gir v113):
       gspr    spriten i arenaen uten årene (ny: korrupsjonens årer på det mørke Gen 5-bildet, svake i fase 1 og tydelige i fase 2, i hjertets takt)
     Runde 8.12 (Opus max etter gjennomgangen, raids3d/shadow-mewtwo/gjennomgang_8_12.md; ordet gir v114 for den delen, alle tre sammen = filmene og arenaen før runden):
       dcelle  årene som motorens Voronoi-celler, i filmene og på spriten (ny: tynne, greinede linjer ut fra hjertet som gullet på Elden Beast; på spriten et tre fra brystet)
       dsol    hullet eksploderer som en solstråle, og auraen bak ham og i arenaen etter fase 2 er en lys ildhimmel (ny: en mørk masse med tunger, en tynn glødende kant og en
               svak, dyp rød dis; støvet før strålen er mest mørkt rusk)
       dnett   gulvet i arenaen er et lysende nett over hele øya (ny: sprekkene lyser rundt ham og er mørke under din Pokémon; slutten av filmene trekker lyset inn på samme måte)
     Uten nøkkel: S.Mewtwo i HP-boksen og Shadow i Sandbox (sm24), filmen tar KO-et bare når skyggen reiser seg (sm25), teksten toner inn på et nytt forsøk (sm31).
       fm (og gammel) = alle de gamle sammen = filmen slik spillerne har den (v108; g3d/www/sluppet.js)
     Live: &gammel=<ord>; gjennomgangssiden: &alt=<ord>; verktøyene: PRE='G3D.alt={150:"<ord>"}'. */
  /* sm10: de nye lydsengene, og de gamle når pakken ikke har dem (en eldre pakke) eller med 'glyd' (som Kyogres BEDNY) */
  const iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !(m && m.sfx) || Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return true; } };
  const BED = n => { const ny = 'sfx/natur/smewtwo_' + n + '_ny.mp3', n2 = 'sfx/natur/smewtwo_' + n + '_ny2.mp3'; if (n === 'intro' && !GM('lyd') && !GM('land') && iPakken(n2) && typeof PACK !== 'undefined' && PACK.man && PACK.man.sfx) return n2;   /* sm34: landingen i sengen */
    return GM('lyd') || !iPakken(ny) ? 'sfx/natur/smewtwo_' + n + '.mp3' : ny; };
  const altv = () => String((G3D.alt && G3D.alt[150]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('fm') || ord('gammel') || ord('g' + w);
  const FALL = 0.25, TXT = 0.7, WIN = 2.35, DIE = 3.45, SIL = 4.6, S0 = 15.0, VA = x => S0 + x;
  /* FRA KAMPEN I 2D (darkRise, rettet etter kontrollen 26.11): kampen har vist fallet og «The wild Mewtwo fainted!», så filmen starter på kortet (WIN, def.mus.j2d) i
     nærbildet, uten kampkameraet (Mewtwo-kampen er ikke i 3D før 4.6), HUD-en og teksten. C.cur.x = { j2d, mlv, xp, coins } fra legendIntro; uten (Sandbox → Films, live)
     er filmen som før, fra 0 med kampkameraet og skissens tall. */
  const XC = () => { const c = C.cur; return (c && c.x) || {}; }, J2D = () => !!XC().j2d, J2DC = () => J2D() && !XC().fall, NUM = (v, d) => (v == null ? d : v).toLocaleString('en-US');
  const P1 = VA(4.81), P2 = VA(6.61), P3 = VA(8.41), DRUM = VA(9.61), NAME = DRUM + 1.3, LEN = NAME + 3.0;
  const HM = 2.5, LD = (() => { const v = [0.4, -1, -0.7], l = Math.hypot(...v); return v.map(x => x / l); })();
  const SKIN = { bg: '#0b0706', top: '#ff9a3c', bot: '#4a200c', cap: '#ffc890', grad: ['#fff0dc', '#ff9a3c', '#a8401a'], lv: '#ffe2c4', ink: [12, 6, 4] };
  const hx = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const u3s = (u, h) => { const c = hx(h); u.value.setRGB(c[0], c[1], c[2]); };
  /* ---------- Hula (grovt: Fable lager den ordentlig, og den er også arenaen til Mewtwo): øya, innsjøen, veggene, istappene av stein, krystallene, lyssøylen ---------- */
  const RV = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const RVI = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const RF = `varying vec3 vW, vN; uniform vec3 uA1, uA2, uN1, uN2, uUpC, uPoolC; uniform float uNeg, uUp, uTop, uDark, uPool;
${K.GLSL.COMMON}
void main(){ vec3 N = normalize(vN); float n = fbm(vW.xz * .35 + vW.y * .2) * .7 + fbm(vec2(vW.x + vW.z, vW.y) * 1.3) * .3;
  vec3 b = mix(mix(uA1, uA2, n), mix(uN1, uN2, n), uNeg); float l = .45 + .55 * tone3(dot(N, normalize(vec3(.3, 1., .5))), -.1, .45);
  vec3 c = b * l + uUpC * uUp * clamp(-N.y * .5 + .6, 0., 1.) * (1. - smoothstep(0., 9., vW.y));
  c = mix(c, b * 1.2, uTop * step(.8, N.y));
  float pool = uPool * (1. - smoothstep(2.0, 6.8, length(vW.xz))) * step(.8, N.y); c = mix(c, mix(uPoolC, vec3(.16, .08, .04), uNeg) * (.75 + .25 * n), pool * .78); c *= 1. - uDark; gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .9), 1.); }`;
  const LF = `varying vec3 vW, vN; uniform float uNeg, uGl, uDark, uOr; uniform vec3 uC1, uC2, uN1, uN2, uO;
${K.GLSL.COMMON}
void main(){ float r = length(vW.xz); vec2 p = vW.xz * .18 + vec2(uTime * .03, -uTime * .02); float n = fbm(p) * .6 + fbm(p * 2.7 + uTime * .05) * .4;
  float rip = smoothstep(.55, .75, fbm(vW.xz * .9 + vec2(uTime * .1, 0.)));
  vec3 a = mix(uC1, uC2, (1. - smoothstep(6., 26., r)) * uGl) * (.75 + .5 * n) + uC2 * rip * .25 * uGl, b = mix(uN1, uN2, n) + uN2 * rip * .5;
  vec3 c = mix(a, b, uNeg) + uO * uOr * (.25 + .75 * rip) * (1. - smoothstep(4., 30., r)); c *= 1. - uDark; gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .8), 1.); }`;
  const XV = `attribute vec4 aI; varying vec3 vW, vN; varying vec4 vI; void main(){ vI = aI; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const XF = `varying vec3 vW, vN; varying vec4 vI; uniform float uNeg, uMode, uDark, uEmb; uniform vec3 uB, uO;
${K.GLSL.COMMON}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = pow(1. - abs(dot(N, V)), 2.);
  float dr = uMode > .5 ? smoothstep(vI.y, vI.y + .35, uTime) : 0.;
  float fl = uMode > .5 ? smoothstep(vI.z, vI.z + .12, uTime) * (.55 + 1.6 * exp(-max(0., uTime - vI.z) * 3.)) : 0.;
  vec3 blue = uB * (.5 + .5 * f) + vec3(.85, .95, 1.) * f * .6, neg = vec3(.08, .015, .01) + vec3(.9, .25, .05) * f * .8, dark = vec3(.015, .015, .02) + uO * f * .25 * uEmb;
  vec3 c = mix(mix(blue, neg, uNeg), dark, dr) + uO * fl * (.55 + .6 * f); c *= 1. - uDark; gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .7), 1.); }`;
  /* sm36: døde krystaller i hula (uCold): mørkt, grå-blått glass med fasetter og en tynn kald kant fra lyset i sjøen; de blekner først (livet dras ut), så dør de over 1,3 s */
  const XF2 = XF.replace('uniform float uNeg, uMode, uDark, uEmb;', 'uniform float uNeg, uMode, uDark, uEmb, uCold;')
    .replace('float dr = uMode > .5 ? smoothstep(vI.y, vI.y + .35, uTime) : 0.;', 'float dr = uMode > .5 ? smoothstep(vI.y, vI.y + mix(.35, 1.3, uCold), uTime) : 0.;')
    .replace('vec3 c = mix(mix(blue, neg, uNeg), dark, dr)', `float fc = .55 + .45 * dot(N, normalize(vec3(-.35, .8, .45))); vec3 dead = vec3(.075, .105, .15) * (.45 + .9 * fc * fc) + vec3(.5, .78, 1.) * pow(f, 1.5) * .34 + vec3(.2, .45, .7) * smoothstep(.75, 1., fc) * .12;
  dark = mix(dark, dead, uCold); blue = mix(blue, vec3(.8, .92, 1.) * (.55 + .6 * f), uCold * sin(3.14159 * dr) * .8);
  vec3 c = mix(mix(blue, neg, uNeg), dark, dr)`);
  /* r2 (11.12, gjennomgangen punkt 5 og «Svaret kommer ett slag etter brølet»): krystallene rundt ham etter smellet. Før: oransje kjegler med to flate toner, tent i samme bilde
     som smellet. Nå svart glass: nesten ingenting rett forfra, en hard oransjehvit kant i flat vinkel, og et dypt indre lys som slår i hjertets takt (61 slag/min, hver sin fase).
     En front går ut fra ham ett slag (0,6 s) etter smellet og tenner de nærmeste først. uR2 = [på, tiden for smellet]; 0 = som før (standard, hula og Mewtwo); på bak 'r2krys' eller 'r2b'. */
  const XF3 = XF2.replace('uniform float uNeg, uMode, uDark, uEmb, uCold;', 'uniform float uNeg, uMode, uDark, uEmb, uCold; uniform vec2 uR2;')
    .replace('c *= 1. - uDark;', `if (uR2.x > .5 && uMode > .5) { float tf = uTime - (uR2.y + .6 + length(vW.xz) / 28.), on = smoothstep(0., .12, tf), pk = on * 1.5 * exp(-max(0., tf) * 2.2), hb = .5 + .5 * sin(uTime * 6.39 + vI.w * 6.28);
    vec3 glass = vec3(.022, .012, .014) + uO * (pow(f, 2.6) * 1.75 + (1. - f) * (1. - f) * (.09 + .17 * hb)) + vec3(1., .86, .7) * pow(f, 6.) * .5;
    c = mix(mix(mix(blue, neg, uNeg), dark, dr), glass * (.8 + pk), on); }
  c *= 1. - uDark;`);
  const BF = `varying vec3 vW, vN; uniform float uA; uniform vec3 uC; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = abs(dot(N, V));
  gl_FragColor = vec4(uC * uA * f * f * ((1. - smoothstep(2., 28., vW.y)) * .6 + .4), 1.); }`;
  const rockU = () => ({ uA1: K.uv(K.u3('#0c1220')), uA2: K.uv(K.u3('#22304a')), uN1: K.uv(K.u3('#b9a283')), uN2: K.uv(K.u3('#efe0c6')), uUpC: K.uv(K.u3('#3a9ad8')), uPoolC: K.uv(K.u3('#c4e6ff')), uNeg: K.uv(0), uUp: K.uv(1), uTop: K.uv(0), uDark: K.uv(0), uPool: K.uv(0) });
  const CRY = (() => { const L = [], ring = (n, r0, r1, y0, h0, h1, k) => { for (let i = 0; i < n; i++) { const a = rnd(i, 3 + k * 7) * TAU, r = r0 + (r1 - r0) * rnd(i, 4 + k * 7);
    L.push({ x: cos(a) * r, z: sin(a) * r, y: y0, h: h0 + (h1 - h0) * rnd(i, 5 + k * 7), rx: (rnd(i, 6 + k * 7) - 0.5) * 0.7, rz: (rnd(i, 8 + k * 7) - 0.5) * 0.7, ring: k, s: rnd(i, 9 + k * 7) }); } };
    ring(14, 6.0, 7.2, -0.2, 0.7, 1.8, 0); ring(30, 11, 17, -0.6, 1.2, 3.2, 1); ring(46, 22, 34, -0.6, 2.0, 4.8, 2); return L; })();
  const cave = (T, S) => { const g = new T.Group();
    const isl = new T.Mesh(new T.CylinderGeometry(7.4, 8.6, 3, 40, 1), K.shader(RV, NYG() ? RF2 : RF, Object.assign(rockU(), { uTop: K.uv(1) }, NYG() ? gndU(T) : {})));   /* sm18, sm19 */ isl.position.y = -1.5; g.add(isl);
    const lake = new T.Mesh(new T.CircleGeometry(60, 64), K.shader(RV, NYG() ? LF2 : LF, { uCk: K.uv(new T.Vector4(0, 0, 0, 0)), uPl: K.uv(new T.Vector4(0, 0, 2, 0)), uHq: K.uv(new T.Vector4(0, 0, 0, 0)), uCkC: K.uv(K.u3('#ff8a2a')), uHd: K.uv(new T.Vector3(HD[0], HD[1], HD[2])), uNeg: K.uv(0), uGl: K.uv(1), uDark: K.uv(0), uOr: K.uv(0), uC1: K.uv(K.u3('#04101e')), uC2: K.uv(K.u3('#1c6aa4')),
      uN1: K.uv(K.u3('#2a0f08')), uN2: K.uv(K.u3('#7a3416')), uO: K.uv(K.u3('#ff8a2a')) })); lake.rotation.x = -PI / 2; lake.position.y = -0.35; g.add(lake);
    const RW = HFX() ? RF3 : RF, wall = new T.Mesh(new T.CylinderGeometry(42, 46, 40, 48, 4, true), K.shader(RV, RW, rockU(), { side: T.BackSide }));   /* sm21 */ wall.position.y = 14; g.add(wall);
    const roof = new T.Mesh(new T.SphereGeometry(44, 32, 12, 0, TAU, 0, PI / 2), K.shader(RV, RW, rockU(), { side: T.BackSide })); roof.scale.y = 0.35; roof.position.y = 33; g.add(roof);
    const st = new T.InstancedMesh(new T.ConeGeometry(1, 1, 7), K.shader(RVI, RF, rockU()), 70), o = new T.Object3D();
    for (let i = 0; i < 70; i++) { const a = rnd(i, 21) * TAU, r = 9 + 30 * rnd(i, 22), L = 2 + 7 * rnd(i, 23); o.position.set(cos(a) * r, 33 - L / 2 - 2 * rnd(i, 24), sin(a) * r); o.rotation.set(PI, 0, 0); o.scale.set(0.5 + 0.9 * rnd(i, 25), L, 0.5 + 0.9 * rnd(i, 25)); o.updateMatrix(); st.setMatrixAt(i, o.matrix); }
    st.frustumCulled = false; g.add(st);
    const fl = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), K.shader(RVI, RF, rockU()), 8); fl.frustumCulled = false; S.fl = fl; g.add(fl);
    const cg = new T.OctahedronGeometry(0.5, 0), n = CRY.length, aI = new Float32Array(n * 4);
    CRY.forEach((q, i) => { const r = Math.hypot(q.x, q.z); aI.set([q.ring, 6.3 + (1 - c01((r - 6) / 30)) * 2.7 + q.s * 0.25, [P3, P2, P1][q.ring] + q.s * 0.18, q.s], i * 4); });
    cg.setAttribute('aI', new T.InstancedBufferAttribute(aI, 4));
    const cr = new T.InstancedMesh(cg, K.shader(XV, KRYS() ? XF3 : XF, { uR2: K.uv(new T.Vector2(0, 0)), uCold: K.uv(0), uNeg: K.uv(0), uMode: K.uv(0), uDark: K.uv(0), uEmb: K.uv(0), uB: K.uv(K.u3('#3ab0ff')), uO: K.uv(K.u3('#ff8a2a')) }), n);
    CRY.forEach((q, i) => { o.position.set(q.x, q.y + q.h * 0.45, q.z); o.rotation.set(q.rx, q.s * TAU, q.rz); o.scale.set(0.55 + 0.4 * q.s, q.h, 0.55 + 0.4 * q.s); o.updateMatrix(); cr.setMatrixAt(i, o.matrix); });
    cr.frustumCulled = false; g.add(cr);
    const col = new T.Mesh(new T.CylinderGeometry(2.6, 3.4, 34, 32, 1, true), K.shader(RV, BF, { uA: K.uv(0.5), uC: K.uv(K.u3('#9fd8ff')) }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthWrite: false })));
    col.position.y = 17; g.add(col);
    S.scene.add(g); S.cv = { isl, lake, wall, roof, st, fl, cr, col, rocks: [isl, wall, roof, st, fl] }; };
  /* Hulas tilstand: neg (negativ, A), up (lyset fra innsjøen), gl (innsjøens glød), dark (alt slukner), col (lyssøylen), mode 1 = B (tappet krystall), emb (glør), or (oransje gjenskinn). */
  const caveSet = (S, t, q) => { const c = S.cv;
    for (const m of c.rocks) { const u = m.material.uniforms; u.uNeg.value = q.neg || 0; u.uUp.value = q.up == null ? 1 : q.up; u.uDark.value = q.dark || 0; u3s(u.uUpC, q.upc || '#3a9ad8'); }
    const lu = c.lake.material.uniforms; lu.uNeg.value = q.neg || 0; lu.uGl.value = q.gl == null ? 1 : q.gl; lu.uDark.value = q.dark || 0; lu.uOr.value = q.or || 0;
    const cu = c.cr.material.uniforms; cu.uNeg.value = q.neg || 0; cu.uMode.value = q.mode || 0; cu.uDark.value = (q.dark || 0) * 0.85; cu.uEmb.value = q.emb || 0; cu.uCold.value = q.cold || 0;
    c.col.material.uniforms.uA.value = q.col == null ? 0.12 : q.col; c.isl.material.uniforms.uPool.value = c.col.material.uniforms.uA.value / 0.12 + (q.neg || 0); c.col.visible = c.col.material.uniforms.uA.value > 0.003;
    const o = new S.T.Object3D(); for (let i = 0; i < 8; i++) { const a = rnd(i, 41) * TAU, r = 10 + 9 * rnd(i, 42); o.position.set(cos(a) * r, 3.5 + 5 * rnd(i, 43) + 0.4 * sin(t * 0.6 + i), sin(a) * r);
      o.rotation.set(t * 0.1 + i, t * 0.07, i); o.scale.setScalar(0.35 + 0.5 * rnd(i, 44)); o.updateMatrix(); c.fl.setMatrixAt(i, o.matrix); } c.fl.instanceMatrix.needsUpdate = true; };

  /* Størrelsen: fra føttene til toppen av hodet = HM, målt på punktene som synes (Switch-modellens hale henger 0,7 m under føttene i hvilestillingen, og LOD-ene er skjult). */
  const fit = (T, g, pose) => { g.clear(); if (pose) g.add(pose, 1); g.apply(); g.root.scale.setScalar(1); g.root.position.set(0, 0, 0); g.root.rotation.set(0, 0, 0); g.root.updateMatrixWorld(true);
    const v = new T.Vector3(), P = [], vis = o => { for (let q = o; q && q !== g.root; q = q.parent) if (!q.visible) return false; return true; };
    g.root.traverse(o => { if (!o.isMesh || !vis(o) || !o.geometry.attributes.position) return; const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 2) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); P.push(v.y, v.z); } });
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < P.length; i += 2) { y0 = min(y0, P[i]); y1 = max(y1, P[i]); } const zt = -0.14 * (y1 - y0); let ft = 1e9; for (let i = 0; i < P.length; i += 2) if (P[i + 1] > zt) ft = min(ft, P[i]);
    const k = HM / (y1 - ft); g.k = k; g.fy = -ft * k; g.root.scale.setScalar(k); };
  const setMouth = (g, n) => g.root.traverse(q => { if (q.isMesh && /_O_OBJ_/.test(q.name)) q.visible = q.name.indexOf(n) >= 0; });
  /* Stillingene (målt i skissen: L_Arm y− senker armen, R_Arm y+ speilet; Head x+ bøyer hodet ned; Spine1 x+ fram). */
  const DOWN = { L_Arm: [0, -1.15, 0], R_Arm: [0, 1.15, 0] };
  /* Mewtwo (Switch): bennavnene har tallet sitt (left_arm_01); left_shoulder z− senker armen, tail_01 y+ løfter halen (z svinger den til siden) (målt i skissen). */
  const MPOSE = { left_shoulder: [0, 0, -0.55], right_shoulder: [0, 0, 0.55], left_arm_01: [0, 0, -0.45], right_arm_01: [0, 0, 0.45], tail_01: [0, 0.35, 0] };
  const poseD = (g, P) => { g.add(DOWN, 1); g.add({ Spine1: [0.04 * sin(P.t * 1.4) + 0.18 * P.bow - 0.22 * P.roar, 0, 0], Head: [0.35 * P.bow - 0.45 * P.roar + 0.12 * P.look, 0.25 * P.turn, 0] }, 1);
    if (P.arm) g.add({ L_Arm: [0, 0.75 * P.arm, -0.4 * P.arm] }, 1); if (P.roar) g.add({ L_Arm: [0, 0.35 * P.roar, -0.25 * P.roar], R_Arm: [0, -0.35 * P.roar, -0.25 * P.roar] }, 1); };
  const P0 = t => ({ t, bow: 0, roar: 0, look: 0, turn: 0, arm: 0 });
  /* ---------- POSENE fra Jazz (chat 10, 21.11; bildene: fanart/dark-mewtwo/jazz_21-11_poser_ark.jpg). Målt på Pokkén-modellen (tools/legprobe.js, armprobe.js):
     beina: *_UpLeg z− fører låret fram og opp, z+ bakover; *_Leg z+ bøyer kneet (leggen bakover); *_Foot z+ peker tærne ned. z er IKKE speilet (samme fortegn på begge sider);
     *_UpLeg y: venstre y− ut til siden, høyre y+ ut (speilet). Armene: *_Arm z+ fram (ikke speilet), L_Arm y− ned og R_Arm y+ ned (speilet); *_ForeArm z− bøyer albuen (hånda fram og opp).
     Spine1 og Spine2 x+ bøyer overkroppen fram; Head x+ bøyer hodet ned. ---------- */
  /* Fase 1 (introen): superhelt-landingen fra bilde 1: på høyre kne, venstre fot plantet foran, høyre hånd flatt i bakken, venstre neve løftet ved skulderen, hodet ned mot bakken. */
  /* Armene er korte mot kroppen: med ryggen bøyd fram (Spine1 0,55) når fingertuppene bakken ved siden av og litt foran kneet, ikke håndflata (målt med tools/sweep.js:
     håndleddet står 0,3 over). Neven står litt under og foran venstre skulder. */
  const KNEEL = { L_UpLeg: [0, -0.2, -1.62], L_Leg: [0, 0, 1.5], L_Foot: [0, 0, 0.12], R_UpLeg: [0, 0.12, 0.1], R_Leg: [0, 0, 1.78],
    Spine1: [0.55, 0, 0], Spine2: [0.25, 0, 0], Neck: [0.15, 0, 0], Head: [0.3, 0, 0], R_Arm: [0, 1.4, 0.45], R_ForeArm: [0, 0, -0.1], L_Arm: [0, -0.6, 0.35], L_ForeArm: [0, 0, -2.3] };
  /* Fase 2: han stiger sakte (bilde 2): armene ut og ned, åpne hender, brystet fram, beina henger med tærne ned. */
  const RISE = { L_Arm: [0, -0.62, 0.18], R_Arm: [0, 0.62, 0.18], L_ForeArm: [0, 0.18, -0.12], R_ForeArm: [0, -0.18, -0.12], Spine1: [-0.14, 0, 0], Spine2: [-0.1, 0, 0],
    L_UpLeg: [0, -0.04, -0.14], R_UpLeg: [0, 0.04, -0.04], L_Leg: [0, 0, 0.4], R_Leg: [0, 0, 0.18], L_Foot: [0, 0, 0.55], R_Foot: [0, 0, 0.5] };
  /* Halen (SWG_Tail01–10__swing; målt: z− ned, z+ opp, x+ mot hans venstre side, y vrir): i hvilestillingen står den 2,1 m rett bakover. Når han kneler, legger den seg på bakken
     og krummer seg rundt mot venstre; når han stiger, henger den ned. */
  const tailP = (a, b) => { const P = { SWG_Tail01__swing: a }; for (let i = 2; i <= 10; i++) P['SWG_Tail' + (i < 10 ? '0' : '') + i + '__swing'] = b(i); return P; };
  const TAILK = tailP([0.25, 0, -0.32], i => [0.24, 0, i < 4 ? 0.12 : 0]), TAILR = tailP([0.1, 0, -1.05], i => [0.04, 0, i < 6 ? 0.16 : 0.05]);
  Object.assign(KNEEL, TAILK); Object.assign(RISE, TAILR);
  /* Posen: k = kneling (0–1), r = stigningen (0–1); resten som poseD (bow, look, roar). Roten legges så kneet står i bakken når han kneler (gr = y der bakken er). */
  const poseKR = (g, P, k, r) => { const s = max(0, 1 - k - r); g.add(DOWN, s); g.add(KNEEL, k); g.add(RISE, r);
    g.add({ Spine1: [0.04 * sin(P.t * 1.4) * s - 0.22 * P.roar, 0, 0], Head: [0.35 * P.bow - 0.45 * P.roar + 0.12 * P.look, 0.25 * P.turn, 0] }, 1);
    if (P.roar) g.add({ L_Arm: [0, 0.35 * P.roar * s, -0.25 * P.roar], R_Arm: [0, -0.35 * P.roar * s, -0.25 * P.roar] }, 1); };
  const kneelY = g => { g.root.position.set(0, g.fy, 0); g.apply(); return g.fy - min(g.at('R_Leg').y - 0.08, g.at('L_Foot').y - 0.16); };
  /* SPILLETS KLIPP (sm6, mandag 1.12; KORT «Bevegelse», REGLER del 4 «Spillets klipp i filmens målestokk»): Mewtwo fra arkivet med spillets egne klipp (pakkens
     mewtwo_anim.glb), spilt med AnimationMixer: S.mq = [[klipp, tid i klippet, vekt], …] for dette bildet, skrevet i S.M.late (etter apply), og øyelokkene (S.eyk) legges oppå,
     for klippene har sine egne lokk. Uten fila (en eldre pakke) eller med 'gfall': det stive fallet som før. */
  const MCL = { wait: '00001_battlewait01_loop', hit: '00501_damage02', down: '00520_down01_start', lie: '00521_down01_loop' };
  const mPose = S => { const L = S.mq; for (const k in S.macts) S.macts[k].enabled = false;
    for (const [n, tm, w] of L) { const c = S.mcl[MCL[n] || n]; if (!c || !(w > 0)) continue; let a = S.macts[n];
      if (!a) { a = S.macts[n] = S.mx.clipAction(c); a.setLoop(S.T.LoopOnce, 1); a.clampWhenFinished = true; a.play(); }
      a.enabled = true; a.paused = false; a.play(); a.setEffectiveWeight(w); a.time = min(max(tm, 0), c.duration - 1e-3); }
    S.mx.update(0);
    /* sm6c: skriv alle (PropertyMixer skriver bare det som er endret siden forrige update, og F.apply har satt benene tilbake): verdien ligger i bufferen der apply la den. */
    const mx = S.mx, Bd = mx._bindings || [], ai = mx._accuIndex; for (let i = 0, n = mx._nActiveBindings || 0; i < n; i++) { const pm = Bd[i], st = pm.valueSize; pm.binding.setValue(pm.buffer, ai * st + st); } };
  const mClips = (T, S, gm) => { S.mx = new T.AnimationMixer(gm.scene); S.mcl = {}; S.macts = {}; S.mq = [['wait', 0, 1]];
    for (const c of gm.animations || []) S.mcl[c.name.replace(/^pm0150_00_00_/, '')] = c;
    S.M.late = F => { if (!S.mq) return; mPose(S); if (S.hlift && F.bones.head) F.bones.head.rotation.y += S.hlift;   /* sm28: hodet løftes oppå klippet */ const k = S.eyk || 0; if (k <= 0) return;
      for (const s of ['left', 'right']) { for (const b of ['a', 'b', 'c', 'd_01', 'd_02', 'e']) { const q = F.bones[s + '_upper_eyelid_' + b]; if (q) q.rotation.y += -2.6 * k; } const q = F.bones[s + '_lower_eyelid']; if (q) q.rotation.y += 0.9 * k; } }; };
  /* FALLET MED SPILLETS KLIPP (sm6b). Tidene i filmen: treffet 0, overgangen til fallet 0,3–0,5 (klippet fra 0,45), nedslaget 0,98 (knærne og hendene), fallet ferdig 1,97,
     pusten roer seg 2,6–4,4. Farten er filmens målestokk MSP (KORT §4: aldri saktere), 1× bak 'f1x'. BREMS: figurens tid i nedslaget (standard), 'gfrys': 3 frosne bilder. */
  const MSP = () => ord('f1x') ? 1 : 1 / Math.sqrt(1.25), F0 = 0.4, FC = 0.45, IMP = () => F0 + (0.97 - FC) / MSP(), FEND = () => F0 + (1.85 - FC) / MSP(), BR0 = 2.6, BR1 = 4.4;
  const brems = (t, h) => { const a = t - h; if (a <= -0.05) return t; const v = [[-0.05, 1], [0.03, 0.25], [0.15, 0.25], [0.35, 1.28], [0.85, 1.28], [1.05, 1]];
    let T = -0.05, s = h - 0.05; for (let i = 1; i < v.length; i++) { const [a0, v0] = v[i - 1], [a1, v1] = v[i], b = min(a, a1); if (b <= a0) break; const n = 8, d = (b - a0) / n;
      for (let k = 0; k < n; k++) { const x = (a0 + (k + 0.5) * d - a0) / (a1 - a0); s += d * mix(v0, v1, x * x * x * (x * (x * 6 - 15) + 10)); } T = b; } return s + max(0, a - T); };
  const figT = (t) => { const h = IMP(); return ord('gfrys') ? X.freeze(t, [h], 3, 0.25) : brems(t, h); };
  const fallClip = (S, t) => { const sp = MSP(), tf = figT(t), dn = FC + (tf - F0) * sp, w = io(seg(tf, 0.3, 0.5)), FE = FEND();
    if (tf < FE) S.mq = [['hit', min(tf, 0.5) * sp, 1 - w], ['down', dn, max(w, 1e-3)]];
    else { const a = min(tf, BR0) - FE, b = max(0, min(tf, BR1) - BR0), lp = (a + b - b * b / (2 * (BR1 - BR0))) * sp; S.mq = [['lie', lp % ((S.mcl[MCL.lie] || {}).duration || 1.68), 1]]; }
    const r = S.M.root, aw = t >= S5 && GM('lik'); r.position.set(aw ? -2.1 : 0, S.M.fy, aw ? -1.0 : 0); r.rotation.set(0, aw ? 1.1 : 0, 0); };   /* sm7c: fra knuset ligger liket ved føttene hans ('glik'); sm12: liket er borte etter knuset, så det ligger der det døde */
  /* Støvet der han treffer bakken (knærne og hendene), på t (BREMS) eller fryst med figuren ('gfrys'). Enkelt: Fable gjør det penere. */
  const dustM = (T, S) => { const h = IMP(); S.dust = K.pts(90, i => { const a = rnd(i, 801) * TAU, r = 0.15 + 0.5 * rnd(i, 802), v = 0.5 + 1.6 * rnd(i, 803);
      return { p: [cos(a) * r * 0.9, 0.05, 0.45 + sin(a) * r * 0.6], v: [cos(a) * v, 0.35 + 0.9 * rnd(i, 804), sin(a) * v * 0.7], b: 0.08 * rnd(i, 805), l: 0.9 + 1.1 * rnd(i, 806), z: 0.12 + 0.22 * rnd(i, 807) }; },
    { t0: h, g: 1.2, drag: 2.2, px: 120, sz0: 0.6, sz1: 2.4, c: ['#d8e8f6', '#9fb6cc', '#5a6e84'], fade: 0.6, a: 0.55 }); S.scene.add(S.dust); };
  /* Mewtwo faller: stiv, sidelengs mot venstre i bildet (rundt føttene), med et lite sprett. */
  const fallM = (S, t, t0) => { const k = t < t0 ? 0 : kf(t, [[t0, 0], [t0 + 0.75, 1.06, x => x * x], [t0 + 0.95, 0.97, eo], [t0 + 1.12, 1, io]]); const r = S.M.root; S.M.add(MPOSE, 1);
    r.position.set(0, S.M.fy + 0.33 * min(1, k), 0); r.rotation.set(0, 0, PI / 2 * k + 0.08 * hit(t, t0 - 0.2, 0.3)); return k; };

  /* ---------- 2D oppå filmen: kampens HUD, teksten, resultatkortet, sprekkene, skårene, øynene, glitchen ---------- */
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const font = (g, px, w) => { const f = C.fontN(); g.font = `${w || f[1]}${px}px ${f[0]}`; };
  const hud = (g, t) => { const a = 1 - seg(t, WIN - 0.2, WIN + 0.2); if (a <= 0 || J2D()) return; g.save(); g.globalAlpha = a; rr(g, 14, 16, 196, 48, 8); g.fillStyle = 'rgba(14,14,20,.84)'; g.fill();
    font(g, 15, '600 '); g.fillStyle = '#fff'; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillText('Mewtwo', 26, 24); g.textAlign = 'right'; g.fillText('Lv' + (XC().mlv || 70), 198, 24);
    const hp = 0.16 * (1 - seg(t, 0, FALL)); g.fillStyle = '#333'; g.fillRect(26, 46, 172, 7); g.fillStyle = hp > 0.2 ? '#5cd46a' : '#f04b3c'; g.fillRect(26, 46, 172 * hp, 7); g.restore(); };
  const textBox = (g, t) => { if (t < TXT || J2D()) return; const a = 1 - seg(t, WIN + 0.1, WIN + 0.5); if (a <= 0) return; const s = 'The wild Mewtwo fainted!', n = min(s.length, floor((t - TXT) * 30));
    g.save(); g.globalAlpha = a; rr(g, 10, 306, 492, 66, 8); g.fillStyle = 'rgba(14,14,20,.9)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke();
    font(g, 17, '600 '); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s.slice(0, n), 28, 339); g.restore(); };
  /* Kortet: glir inn fra 2,35 og fryser på vei inn (3,45), som platen som dør. */
  const cardY = t => { if (t < WIN) return 999; const k = io(c01((min(t, DIE) - WIN) / 2.0)); return mix(470, 222, k); };
  const card = (g, cx, cy, gl, t) => { g.save(); g.translate(cx, cy); rr(g, -150, -82, 300, 164, 12); g.fillStyle = 'rgba(18,16,22,.95)'; g.fill(); g.strokeStyle = 'rgba(255,214,120,.55)'; g.lineWidth = 1.5; g.stroke();
    const j = (k, s) => gl > 0 ? (rnd(floor(t * 24) + k, s) - 0.5) * 10 * gl : 0;
    font(g, 24, '700 '); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd25a'; g.fillText('VICTORY!', j(1, 1), -50 + j(2, 1) * 0.3);
    font(g, 14, '600 '); g.fillStyle = '#e8e2d6'; const x = XC(); g.fillText('Mewtwo fainted · Lv ' + (x.mlv || 70), j(3, 2), -18); g.fillStyle = '#b8b2a6'; g.fillText('+' + NUM(x.xp, 1240) + ' XP   ·   +' + NUM(x.coins, 380) + ' coins', j(4, 3), 8);
    rr(g, -60, 34, 120, 30, 15); g.fillStyle = 'rgba(255,214,120,.18)'; g.fill(); g.fillStyle = '#ffe2a0'; g.fillText('Continue', 0, 49); g.restore(); };
  /* Glitch (signaturen: korrupsjonen): RGB-splitt og et bånd som renner nedover (pikselsortering i grovt). */
  const glitch = (g, k, t) => { if (k <= 0.02) return; const y0 = floor(60 + rnd(floor(t * 20), 81) * 260), h = floor(20 + 50 * k), d = g.getImageData(0, y0, 512, h), s = d.data, o = new Uint8ClampedArray(s), sh = floor(4 + 10 * k);
    for (let y = 0; y < h; y++) for (let x = 0; x < 512; x++) { const i = (y * 512 + x) * 4, ir = (y * 512 + min(511, x + sh)) * 4, ib = (y * 512 + max(0, x - sh)) * 4; s[i] = o[ir]; s[i + 2] = o[ib + 2]; }
    for (let x = 0; x < 512; x += 2) { if (rnd(x, floor(t * 15)) > 0.55 * k) continue; let best = 0; for (let y = 0; y < h; y++) { const i = (y * 512 + x) * 4, l = s[i] + s[i + 1] + s[i + 2]; if (l > best) best = l; else { const j = ((y - 1) * 512 + x) * 4; s[i] = s[j]; s[i + 1] = s[j + 1]; s[i + 2] = s[j + 2]; } } }
    g.putImageData(d, 0, y0); };
  /* Skårene: knuset på S0. Cellene rundt et treffpunkt; innerst først, noen mot kamera. Innholdet er glasset slik det var: svart, kortet, sprekkene. */
  const SHC = [256, 226], SH = (() => { const A = [], R = [0, 46, 110, 200, 620]; for (let i = 0; i < 15; i++) A.push(i / 15 * TAU + (rnd(i, 90) - 0.5) * 0.3); const L = [];
    for (let i = 0; i < 15; i++) for (let j = 0; j < 4; j++) { const a0 = A[i], a1 = A[(i + 1) % 15] + (i === 14 ? TAU : 0), r0 = R[j], r1 = R[j + 1], q = [];
      q.push([cos(a0) * r0, sin(a0) * r0]); if (r0 > 0) q.push([cos(a1) * r0, sin(a1) * r0]); q.push([cos(a1) * r1, sin(a1) * r1]); q.push([cos(a0) * r1, sin(a0) * r1]);
      const am = (a0 + a1) / 2, rm = (r0 + r1) / 2; L.push({ q, c: [cos(am) * rm, sin(am) * rm], j, d: 0.025 * j + 0.05 * rnd(i * 4 + j, 91), w: (rnd(i * 4 + j, 92) - 0.5) * 5, z: rnd(i * 4 + j, 93) > 0.7 ? 1.1 : 0.12, v: 60 + 160 * rnd(i * 4 + j, 94) }); } return L; })();
  const drawCell = (g, p, dx, dy, rot, sc, glass, a, edge, tw) => { g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(SHC[0] + p.c[0] + dx, SHC[1] + p.c[1] + dy); g.rotate(rot); if (tw) { const ax = p.w * 1.3; g.rotate(ax); g.scale(1, max(0.06, abs(cos(tw)))); g.rotate(-ax); } g.scale(sc, sc); g.translate(-p.c[0], -p.c[1]);
    g.beginPath(); p.q.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.save(); g.clip(); g.translate(-SHC[0], -SHC[1]); glass(g); g.restore();
    if (tw) { const sh = max(0, 1 - abs(cos(tw)) * 3.2); if (sh > 0) { g.fillStyle = `rgba(255,214,170,${0.7 * sh})`; g.fill(); } g.strokeStyle = 'rgba(8,5,4,.9)'; g.lineWidth = 3.2; g.stroke(); }
    g.strokeStyle = edge || 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.stroke(); g.restore(); };
  const lightCave = (U, q) => { U.uKeyC.value.setRGB(...hx(q.key || '#d8ecff')); U.uShC.value.setRGB(...hx(q.sh || '#16243a')); U.uRimK.value = q.rim == null ? 0.7 : q.rim; U.uGlow.value = q.glow == null ? 0.35 : q.glow;
    U.uFog.value.set(40, 110, q.fogK == null ? 0.75 : q.fogK); U.uFogC.value.setRGB(...hx(q.fog || '#030710')); if (q.rimc) U.uRimC.value.setRGB(...hx(q.rimc)); if (q.glowc) U.uLavaC.value.setRGB(...hx(q.glowc)); };
  const NAER = () => !GM('naer'), eyeMid = M => { const a = M.at('left_upper_eyelid_a'), b = M.at('right_upper_eyelid_a'); return [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]; };   /* sm28 */
  const HLIFT = t => NAER() ? 0.28 * io(seg(t, 2.9, 3.6)) : 0;
  const CU5 = (S, u) => { const p = S.M.at('head'); if (S.mx && NAER() && S.M.has('left_upper_eyelid_a')) { const e = eyeMid(S.M); return K.cam(e[0] + 0.08, e[1] - 0.38, e[2] + mix(0.98, 0.88, u), e[0], e[1] - 0.1, e[2], 32); }   /* sm28: øynene på y rundt 130 */
    if (S.mx) return K.cam(p.x + 0.12, p.y - 0.45, p.z + mix(1.3, 1.1, u), p.x + 0.02, p.y - 0.2, p.z + 0.15, 32);   /* sm6b/d: foran ansiktet (han henger med hodet), hodet i øvre halvdel over kortet */
    K.cam(p.x - 0.05, p.y + 0.75, p.z + mix(1.6, 1.35, u), p.x - 0.18, p.y + 0.05, p.z + 0.12, 28); };   /* nærbildet av hodet */
  /* sm8: kameraene i hula som kilder (rene funksjoner av tiden) med liv (X.camLiv), laget én gang i make (camMake). */
  const bcamSrc = t => { const h = IMP(), d = t < h ? 0 : (1 - Math.exp(-(t - h) * 5)) * (0.55 + 0.45 * Math.exp(-(t - h) * 2.2)), dip = 0.12 * hit(t, h, 0.55);
    return [-3.4 + 0.5 * d, 3.5 - 0.25 * d - dip, 10.2 - 1.2 * d, -1.9 + 0.25 * d, 0.45 - 0.08 * d - 0.5 * dip, 0, 38]; };
  const cuSrc = (S, t) => { const p = S.hd, u = c01((t - T5.CU) / (T5.WIDE - T5.CU)), e = S.e5;
    if (NAER() && e) return [e[0] + 0.08, e[1] - 0.38, e[2] + mix(0.98, 0.88, u), e[0], e[1] - 0.1, e[2], 32];   /* sm28: midt mellom øynene, øynene på y rundt 130 */
    return [p[0] + 0.12, p[1] - 0.45, p[2] + mix(1.3, 1.1, u), p[0] + 0.02, p[1] - 0.2, p[2] + 0.15, 32]; };
  const wideSrc = t => { const k = io(c01((t - T5.WIDE) / (S5 - T5.WIDE))); return [mix(-8.5, -7.2, k), mix(5.8, 4.9, k), mix(13.5, 11.2, k), -0.9, 0.3, 0, 40]; };
  const camMake = S => { if (!S.mx) return; const T = S.T, h = S.M.at('head'); S.hd = [h.x, h.y, h.z]; if (S.M.has('left_upper_eyelid_a')) S.e5 = eyeMid(S.M);   /* sm28: øynene i dødsstillingen med hodet løftet */
    const KR = [[1.0, 0.07], [0.5, 0.55], [0.12, 1.6]], HA = [[1.2, 0.09], [0.6, 0.7], [0.2, 1.8]];   /* sm8b: kranen og hånda i hula (mer i midtlaget, som Groudons LIVG) */
    S.cl = [X.camLiv(bcamSrc, { rig: KR, t0: 0, amp: 2.0, seed: 3 }), X.camLiv(t => cuSrc(S, t), { rig: HA, t0: T5.CU, amp: 1.8, seed: 5 }), X.camLiv(wideSrc, { rig: KR, t0: T5.WIDE, amp: 2.2, seed: 7 })]; };
  const camLv = (S, i, src, t) => { const c = ord('gkam') || !S.cl ? src(t) : S.cl[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); };
  const BCAM = (S, u, a, t) => { if (!S.mx) return K.cam(-3.4, 3.5, 10.2, -1.9, 0.45, 0, 38);   /* kampkameraet: Mewtwo oppe til høyre, som fienden i en Gen 5-kamp (bakken og skyggen over kortet) */
    /* sm6b: nedslaget dytter kameraet inn og ned (på t, også i 'gfrys': kameraet går gjennom stoppet), og et fotsteg i ristingen fra knærne (bildet sparkes opp) */
    const h = IMP(); camLv(S, 0, bcamSrc, t);
    S.post.sh = X.hk(S, t, h, 0.45, 1.6, 'f', [0, 0.2, 0.5]) + X.hk(S, t, h + 0.18, 0.3, 0.7, 'f', [0, 0.2, 0.8]); };
  const T3 = { CU: DIE - 0.05, EYC: [DIE, DIE + 1.1], C2: 5.2, MOVE: 6.0, PEEL: [7.0, 8.4], C3: 8.4, ARM: [8.5, 9.2], DR: [8.6, 10.6], DIM: [10.3, 10.9],
    C4: 10.95, SP: [11.05, 12.3], C5: 12.4, RISE: [12.5, 13.4], SN: [13.55, 13.9, 14.25], EY: 14.5, WAVE: [14.6, 15.0] };
  const TX1 = VA(0.5), TX2 = VA(2.0), TXO = VA(6.3), TX3 = [VA(9.9), VA(12.6)], LOOK = [VA(17.9), VA(18.75)], PUSH = VA(16.81), EXP = VA(19.21), NAME3 = EXP + 1.4, LEN3 = NAME3 + 3.0;
  const TGT = [0.05, 1.45, 0.12], BEL = 0.2, HAZ = PI + 0.215, sph = (az, el, R) => [sin(az) * Math.cos(el) * R, Math.sin(el) * R, cos(az) * Math.cos(el) * R];
  /* Øynene lukkes (målt i skissen: de øvre lokkene y −2,6, det nedre y +0,9; begge sider like). */
  const EYELID = k => { const P = {}; for (const s of ['left', 'right']) { for (const b of ['a', 'b', 'c', 'd_01', 'd_02', 'e']) P[s + '_upper_eyelid_' + b] = [0, -2.6 * k, 0]; P[s + '_lower_eyelid'] = [0, 0.9 * k, 0]; } return P; };
  const makeFigs = (T, S) => {
    const an = !GM('fall') && K.model('mewtwo_anim'), gm = an || K.model('mewtwo'); const M = S.M = K.figure(gm, { hide: /_lod[12]/, map: { Head: 'head', Neck: 'neck', Spine1: 'spine_01' } });
    if (an && (gm.animations || []).length) mClips(T, S, gm); fit(T, M, S.mx ? null : MPOSE); S.scene.add(M.root); S.figs.push(M);
    const D = S.D = K.figure(K.model('mewtwo_dark'), { rules: [[/expressions/, { cut: 0.5 }], [/smewtwo_eye/, { eye: 1, mul: '#ffb36a' }]] }); fit(T, D); S.scene.add(D.root); S.figs.push(D); setMouth(D, 'normal_');
    /* Øynene ligger som utklipp i teksturen: alfatest i skyggeleggeren til akkurat disse materialene (motoren er urørt). */
    for (const n in D.mats) { const m = D.mats[n], k = 'vec4 tx = texture2D(map, vUv);'; if (/expressions/.test(n) && m.fragmentShader && m.fragmentShader.indexOf(k) >= 0) { m.fragmentShader = m.fragmentShader.replace(k, k + ' if (tx.a < .5) discard;'); m.needsUpdate = true; } }
    S.eyN = eyeMake(T, S, D);   /* de nye øynene (sm4; under) */
    if (LFX() || F2X()) veinMake(S);   /* sm18: korrupsjonen i kroppen */
    const ad = D.add; D.add = (pose, w) => { if (!pose || !(pose.Head || pose.Neck || pose.Spine2) || GM('hode')) return ad(pose, w); const q = Object.assign({}, pose); for (const k in AKS) if (q[k]) q[k] = AKS[k](q[k]); return ad(q, w); }; };   /* sm15 */
  /* sm15: AKSENE (målt 1.12): posene er skrevet med x = nikk/bøy og y = drei; i modellen dreier Head x og nikker Head y, Neck x dreier og Neck z nikker, Spine2 x vrir og
     Spine2 z bøyer. AKS oversetter [nikk, drei, (rull)] til modellens akser ('ghode': som før, uoversatt). */
  const AKS = { Head: v => [v[1] || 0, v[0] || 0, 0], Neck: v => [v[1] || 0, v[2] || 0, v[0] || 0], Spine2: v => [v[2] || 0, v[1] || 0, v[0] || 0] };
  /* Fargene på Shadow Mewtwo per del: kroppen (body, farge), krystallen (stone: hvor sterkt den gløder oransje; stoneC gir en annen farge), øynene (eye: 1 = svarte). */
  const dMats = (S, q) => { for (const n in S.D.mats) { const u = S.D.mats[n].uniforms;
    if (/stone/.test(n)) { u.uFlK.value = min(1, q.stoneC ? 1 : q.stone || 0); u.uFlC.value.setRGB(...hx(q.stoneC || '#ff9a3c')); u.uEmis.value = q.stoneC ? 0 : min(1, q.stone || 0); }
    else if (/eye|expression/.test(n)) { u.uFlK.value = q.eye || 0; u.uFlC.value.setRGB(0, 0, 0); } else { u.uFlK.value = q.body || 0; u.uFlC.value.setRGB(...hx(q.bodyC || '#000000')); } } };
  /* ---------- ØYNENE (sm4, 26.11 morgen; Jazz: «Lyset i øynene til Shadow mewtwo er også feil. De ser rare ut og gløder rart») ----------
     Før: lokkene og øyeeplet ble svarte (store, tomme hull i ansiktet), og tent fikk øyeeplet lys forbi 1 (den hvite senehinnen ble en rosa-hvit flik, lokket et grått felt), mens
     gløden var en rund 2D-flekk på et fast sted ved hodebenet (satt ved siden av øynene, var like stor i det vide bildet, flimret og lyste gjennom hodet).
     Nå (research/mork_energi.md 2, 3, 5): lokkene får et eget materiale ved siden av det gamle (KORT: «ALLE brytere i en shader»), med huden som kroppen. Åpningen i lokkets
     maske (alfa under 0,5) er øyet, tegnet i lokket selv, så det sitter i øyet fra alle vinkler: masken er lavest midt i øyet, og tre harde toner går innenfra (kjernen nesten
     hvit, gul, oransje), med en smal lys rand på lokket langs kanten (1 piksel) og en liten, tett glød i 2D utenfor. Øyeeplet bak (smewtwo_eye) skjules.
     Før 0:32,4 er øyet mørkt (låst), også i introen. På 0:32,4 (sub-pulsen i sengen) tennes det med vilje: en mørk rød glo i øyet de siste 0,4 s (forvarselet, KORT: forvarsel,
     slag og etter), så lyset fra kjernen og ut på fire bilder med et lite overskudd, og gløden etter. Ingen flimmer. Fable sine øyne (bryteren 'goyne') og nøklene i
     G3D.alt[150] er slettet i v108 (sm5; git show 180d240:c3/150.js). Endrer en agent filmen, legges det gamle bak en ny nøkkel i G3D.alt[150] (work/RAIDS3D.md). */
  const EYF = ` { float ea = tx.a, ee = 1. - 2. * ea, ew = max(fwidth(ea), .04);
    vec3 eL = (ee > uEyT.x ? uEyC0 : ee > uEyT.y ? uEyC1 : uEyC2) * uEyB, eD = mix(uEyD, uEyE, uEyE2 * (.4 + .6 * step(uEyT.y, ee)));
    col = ea < .5 ? mix(eD, eL, step(1.001 - uEyL, ee)) : mix(col, uEyR, uEyRk * step(ea, .5 + uEyW * ew)); }`;
  /* sm14: ÅPNE ØYNE (Jazz 1.12). Det samme lokket, men åpningen slippes der den ikke er tent, så modellens eget øye bak synes (eget materiale: EYF står urørt). */
  const EYFO = EYF.replace('ew = max(fwidth(ea), .04);', 'ew = max(fwidth(ea), .04); if (ea < .5 && ee < 1.001 - uEyL) discard;');
  /* Øyet bak (smewtwo_eye): blekt varmt hvitt med lilla iris (modellens tekstur), litt eget lys så det synes i mørket (ingen glød); lokkets celler i atlaset
     (glTF-UV, raden øverst): lukket r0c3, halvt r1c0, åpent r0c0 (det lokket står i fra modellen; det vide r0c2 leste som overrasket, sm14b). Åpnes på EYOT i introen. */
  const EYO = { emis: 0.42, mul: '#e2d0bc', cell: { shut: [0.75, 0], half: [0, 0.25], open: [0, 0] } };
  const eyeLid = (t, t0) => t < t0 ? 'shut' : t < t0 + 0.07 ? 'half' : 'open';
  /* Åpningen i et lokk (i flatens eget rom, hvilestillingen): punkter der masken er under 0,5, vektet med trekantens areal. Gir midtpunktet, enden av den lange og den korte
     halvaksen (2 σ) og et punkt langs normalen ut av ansiktet. Måles én gang (samme modell i begge filmene). */
  let EYG = null;
  const eyeOpen = q => { const g = q.geometry, P = g.attributes.position, UV = g.attributes.uv, I = g.index && g.index.array, img = q.material.uniforms.map.value && q.material.uniforms.map.value.image;
    if (!UV || !I || !img || !img.width) return null; const fr = x => x - floor(x); let u0 = 9, u1 = -9, v0 = 9, v1 = -9;
    for (let i = 0; i < UV.count; i++) { const u = fr(UV.getX(i)), v = fr(UV.getY(i)); u0 = min(u0, u); u1 = max(u1, u); v0 = min(v0, v); v1 = max(v1, v); }
    const Wd = img.width, Hd = img.height, x0 = floor(u0 * Wd), y0 = floor(v0 * Hd), w = Math.ceil(u1 * Wd) - x0 + 1, h = Math.ceil(v1 * Hd) - y0 + 1, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    let A; try { const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, x0, y0, w, h, 0, 0, w, h); A = cx.getImageData(0, 0, w, h).data; } catch (e) { return null; }   /* uten masken: øynene tegnes, men uten gløden */
    const al = (u, v) => { const X = floor(fr(u) * Wd) - x0, Y = floor(fr(v) * Hd) - y0; return X < 0 || Y < 0 || X >= w || Y >= h ? 255 : A[(Y * w + X) * 4 + 3]; };
    const N = 8, ns = (N + 1) * (N + 2) / 2, pts = [], s = [0, 0, 0], nr = [0, 0, 0]; let sw = 0;
    for (let k = 0; k < I.length; k += 3) { const a = I[k], b = I[k + 1], c = I[k + 2], pa = [P.getX(a), P.getY(a), P.getZ(a)], pb = [P.getX(b), P.getY(b), P.getZ(b)], pc = [P.getX(c), P.getY(c), P.getZ(c)];
      const cr = crs([pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]], [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]]), ar = Math.hypot(...cr) / 2, wt = ar / ns; let on = 0;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const l1 = i / N, l2 = j / N, l0 = 1 - l1 - l2;
        if (al(UV.getX(a) * l0 + UV.getX(b) * l1 + UV.getX(c) * l2, UV.getY(a) * l0 + UV.getY(b) * l1 + UV.getY(c) * l2) >= 128) continue;
        const p = [0, 1, 2].map(m => pa[m] * l0 + pb[m] * l1 + pc[m] * l2); pts.push([p, wt]); for (let m = 0; m < 3; m++) s[m] += p[m] * wt; sw += wt; on++; }
      for (let m = 0; m < 3; m++) nr[m] += cr[m] * on; }
    if (sw <= 0) return null; const c = s.map(v => v / sw); let n = V3n(nr); if (n[2] < 0) n = n.map(v => -v);
    const ex = V3n(crs([0, 1, 0], n)), ey = crs(n, ex); let Su = 0, Sv = 0, Suv = 0;
    for (const [p, wt] of pts) { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], u = dot3(d, ex), v = dot3(d, ey); Su += u * u * wt; Sv += v * v * wt; Suv += u * v * wt; }
    Su /= sw; Sv /= sw; Suv /= sw; const th = 0.5 * Math.atan2(2 * Suv, Su - Sv), m0 = (Su + Sv) / 2, dd = Math.sqrt(((Su - Sv) / 2) ** 2 + Suv * Suv), L1 = 2 * Math.sqrt(m0 + dd), L2 = 2 * Math.sqrt(max(0, m0 - dd));
    const a1 = [0, 1, 2].map(m => ex[m] * cos(th) + ey[m] * sin(th)), a2 = [0, 1, 2].map(m => -ex[m] * sin(th) + ey[m] * cos(th)), at = (v, k) => [0, 1, 2].map(m => c[m] + v[m] * k);
    return [c, at(a1, L1), at(a2, L2), at(n, L1)]; };
  /* Lokkene og øyeeplene, det gamle og det nye lokkmaterialet, og åpningene (S.eyN). */
  const eyeMake = (T, S, D) => { const Lm = [], B = []; D.root.traverse(q => { if (!q.isMesh) return; if (q.userData.mn === 'smewtwo_eye') B.push(q); else if (q.userData.mn === 'smewtwo_expressions') Lm.push(q); });
    if (!Lm.length) return null; const old = Lm[0].material, k0 = 'col = mix(col, uFlC, uFlK);', nw = K.figMat(old.uniforms.map.value, { id: 255 }); if (nw.fragmentShader.indexOf(k0) < 0) return null;
    nw.fragmentShader = 'uniform vec2 uEyT; uniform vec3 uEyC0, uEyC1, uEyC2, uEyD, uEyE, uEyR; uniform float uEyB, uEyL, uEyE2, uEyRk, uEyW;\n' + nw.fragmentShader.replace(k0, k0 + EYF);
    Object.assign(nw.uniforms, { uEyT: K.uv(new T.Vector2(0.935, 0.79)), uEyC0: K.uv(K.u3('#fff6e2')), uEyC1: K.uv(K.u3('#ffcd66')), uEyC2: K.uv(K.u3('#ff8a2c')), uEyD: K.uv(K.u3('#07080c')),
      uEyE: K.uv(K.u3('#8a1c08')), uEyR: K.uv(K.u3('#e0501a')), uEyB: K.uv(1), uEyL: K.uv(0), uEyE2: K.uv(0), uEyRk: K.uv(0), uEyW: K.uv(1.2) });
    nw.uniforms.uOm.value.copy(old.uniforms.uOm.value); nw.uniforms.uOo.value.copy(old.uniforms.uOo.value);
    const nwO = K.figMat(old.uniforms.map.value, { id: 255 }); nwO.fragmentShader = 'uniform vec2 uEyT; uniform vec3 uEyC0, uEyC1, uEyC2, uEyD, uEyE, uEyR; uniform float uEyB, uEyL, uEyE2, uEyRk, uEyW;\n' + nwO.fragmentShader.replace(k0, k0 + EYFO); nwO.uniforms = nw.uniforms;   /* sm14 */
    if (!EYG || EYG.length !== Lm.length || EYG.some(x => !x)) EYG = Lm.map(eyeOpen);
    const L = Lm.map((q, i) => { const g = EYG[i], si = q.geometry.attributes.skinIndex, sw = q.geometry.attributes.skinWeight; if (!g || !si || !sw || !q.skeleton) return null; let bi = si.getX(0), bw = sw.getX(0);
      for (let k = 1; k < 4; k++) if (sw.getComponent(0, k) > bw) { bw = sw.getComponent(0, k); bi = si.getComponent(0, k); } return { m: q, bi, p: g.map(v => new T.Vector3(v[0], v[1], v[2])), M: new T.Matrix4() }; }).filter(Boolean);
    return { nw, nwO, Lm, B, L, V: new T.Vector3() }; };
  /* Øynene i dette bildet: q = det dMats fikk (lokkene blir som kroppen), ig = tenningen (eyeIg; null = mørke), hb = treffet (gløden løftes litt). */
  const eyeSet = (S, q, ig, hb, op) => { const E = S.eyN; S.eyG = 0; if (!E) return; const on = !!op && op !== 'shut', ce = (op && EYO.cell[op]) || [0, 0];   /* sm14: op = lokket ('shut', 'half', 'open'; null = som før) */
    for (const m of E.Lm) m.material = on ? E.nwO : E.nw; for (const m of E.B) m.visible = on; E.nw.uniforms.uUvOff.value.set(ce[0], ce[1]);
    const bm = E.B.length && E.B[0].material, bu = bm && bm.uniforms, zz = ig || { emb: 0 }; if (bu) { u3s(bu.uMul, on ? EYO.mul : '#ffb36a'); if (on) { bu.uEmis.value = EYO.emis; bu.uFlK.value = 0.75 * zz.emb; bu.uFlC.value.setRGB(...hx('#8a1c08')); } }
    const u = E.nw.uniforms, z = ig || { L: 0, B: 1, emb: 0, G: 0 }; u.uFlK.value = q.body || 0; u.uFlC.value.setRGB(...hx(q.bodyC || '#000000'));
    u.uEyL.value = z.L; u.uEyB.value = z.B; u.uEyE2.value = z.emb; u.uEyRk.value = 0.8 * seg(z.L, 0.75, 1); S.eyG = z.G * (1 + 0.35 * (hb || 0)); };
  /* Tenningen på t0: glo i øyet de siste 0,42 s (sterkest i midten), lyset fra kjernen og ut på fire bilder (0,13 s, lineært; det som ikke er tent ennå, gløder), et overskudd
     på 30 % som dør på 0,3 s, randen på lokket når lyset når kanten, og gløden rundt etter. */
  const eyeIg = (t, t0) => ({ emb: io(seg(t, t0 - 0.42, t0)), L: t < t0 ? 0 : seg(t, t0, t0 + 0.13), B: 1 + 0.3 * hit(t, t0 + 0.13, 0.3), G: io(seg(t, t0 + 0.04, t0 + 0.4)) });
  /* Gløden (2D, oppå, i bildets fulle oppløsning): en ellipse langs øyet som går ut til 1,85 ganger halvaksene og faller mykt av, lagt til som lys. Plassen er åpningen gjennom
     Head-benet i dette bildet (regnet i fx, etter kameraet), og den dempes når øyet vender bort fra kameraet. Langt unna (øyet under 6 piksler) er gløden litt sterkere og
     aldri under 1,8 × 1,1 piksler, så øynene leses som to lyspunkter i det vide bildet. */
  const eyeGlow = (g, S) => { const E = S.eyN, k = S.eyG || 0; if (!E || k <= 0.004) return; const cam = K.camPos(), V = E.V;
    for (const e of E.L) { const q = e.m, sk = q.skeleton; e.M.multiplyMatrices(q.matrixWorld, q.bindMatrixInverse).multiply(sk.bones[e.bi].matrixWorld).multiply(sk.boneInverses[e.bi]).multiply(q.bindMatrix);
      const W = e.p.map(p => V.copy(p).applyMatrix4(e.M).toArray()), c = W[0], n = [W[3][0] - c[0], W[3][1] - c[1], W[3][2] - c[2]], d = [cam.x - c[0], cam.y - c[1], cam.z - c[2]];
      const kk = k * seg(dot3(n, d) / (Math.hypot(...n) * Math.hypot(...d) || 1), 0.08, 0.4); if (kk <= 0.004) continue;
      const C0 = K.proj(...c); if (C0.z > 1) continue; const A = K.proj(...W[1]), Bq = K.proj(...W[2]); let ax = A.x - C0.x, ay = A.y - C0.y, bx = Bq.x - C0.x, by = Bq.y - C0.y;
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), sm = 1 + 0.7 * (1 - seg(la, 2, 6)); if (la < 1.8) { ax *= 1.8 / max(la, 1e-3); ay *= 1.8 / max(la, 1e-3); } if (lb < 1.1) { bx *= 1.1 / max(lb, 1e-3); by *= 1.1 / max(lb, 1e-3); }
      const R = 1.85; g.save(); g.globalCompositeOperation = 'lighter'; g.transform(ax, ay, bx, by, C0.x, C0.y); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
      const ka = min(1.25, kk * sm); gr.addColorStop(0, `rgba(255,196,120,${0.5 * ka})`); gr.addColorStop(0.42, `rgba(255,132,52,${0.3 * ka})`); gr.addColorStop(0.75, `rgba(255,92,28,${0.1 * ka})`); gr.addColorStop(1, 'rgba(255,80,20,0)');
      g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); } };
  const lerpHex = (a, b, k) => { const A = hx(a), B = hx(b); return [0, 1, 2].map(i => floor(255 * mix(A[i], B[i], k))); };
  const aura = (g, S, t) => { const a = 1 - seg(t, DIE, DIE + 1.1); if (a <= 0 || t >= SIL) return; const fr = t < T3.CU && !J2DC(), p = S.M.at(fr ? 'spine_02' : 'head'), c = K.proj(p.x, p.y, p.z); if (c.z > 1) return;
    const r = fr ? 46 : 150; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
    gr.addColorStop(0, `rgba(190,120,255,${(fr ? 0.2 : 0.3) * a})`); gr.addColorStop(1, 'rgba(120,60,220,0)'); g.fillStyle = gr; g.fillRect(c.x - r, c.y - r, 2 * r, 2 * r); g.restore(); };
  /* Sprekkene er lynet (valgt i melding 6): oransje kjerne, lilla kant. */
  const chestW = S => { const a = S.D.at('Spine2'), b = S.D.at('L_Shoulder'); return [mix(a.x, b.x, 0.55), mix(a.y, b.y, 0.55) + 0.05, mix(a.z, b.z, 0.55) + 0.12]; };
  const BOOM = Array.from({ length: 16 }, (_, i) => ({ a: rnd(i, 130) * TAU, v: 90 + 220 * rnd(i, 131), r: 14 + 26 * rnd(i, 132), d: 0.05 * rnd(i, 133) }));
  const SMOKE = Array.from({ length: 12 }, (_, i) => ({ a: rnd(i, 140) * TAU, v: 25 + 55 * rnd(i, 141), r: 30 + 40 * rnd(i, 142) }));
  const bolt = (g, x0, y0, x1, y1, seed, w, col) => { const n = 9; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) { const u = i / n, j = i < n ? (rnd(i, seed) - 0.5) * 46 : 0; g.lineTo(mix(x0, x1, u) + j * 0.4, mix(y0, y1, u) + j); } g.stroke(); };
  /* Eksplosjonen på 0:19,21: klumper av oransje lys som sprer seg (ikke en hvit ball), røyk, stråler og lyn på tvers av bildet. */
  const boom = (g, S, t) => { const s = t - EXP; if (s < 0 || s > 4) return; const c = K.proj(...chestW(S)); g.save();
    for (const q of SMOKE) { const a = 0.45 * (1 - s / 3.5) * seg(s, 0.05, 0.3); if (a <= 0) continue; const x = c.x + cos(q.a) * q.v * s * 0.9, y = c.y + sin(q.a) * q.v * s * 0.5 + 10, r = q.r * (0.6 + s);
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(60,25,12,${a})`); gr.addColorStop(1, 'rgba(30,12,6,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.globalCompositeOperation = 'lighter';
    for (const q of BOOM) { const u = s - q.d; if (u < 0 || u > 1.4) continue; const k = u / 1.4, e = 1 - (1 - k) ** 2, x = c.x + cos(q.a) * q.v * e * 1.1, y = c.y + sin(q.a) * q.v * e * 0.7, r = q.r * (0.6 + 1.6 * k), a = (1 - k) ** 1.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,220,160,${0.9 * a})`); gr.addColorStop(0.45, `rgba(255,120,40,${0.6 * a})`); gr.addColorStop(1, 'rgba(160,40,10,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    if (s < 0.9) { const a = 1 - s / 0.9; g.strokeStyle = `rgba(255,170,90,${0.5 * a})`; g.lineWidth = 2; for (let i = 0; i < 20; i++) { const an = i / 20 * TAU + 0.2 * rnd(i, 150), L0 = 20 + 260 * min(1, s * 3);
      g.beginPath(); g.moveTo(c.x + cos(an) * 12, c.y + sin(an) * 12); g.lineTo(c.x + cos(an) * L0, c.y + sin(an) * L0); g.stroke(); } }
    if (s < 0.75) { const fr = floor(t * 16); for (let k = 0; k < 4; k++) { const sd = fr * 7 + k * 31, side = k % 2, y0 = 40 + 300 * rnd(k, 160 + fr % 3), y1 = 40 + 300 * rnd(k, 170 + fr % 3), x0 = side ? 520 : -8, x1 = side ? -8 : 520;
      bolt(g, x0, y0, x1, y1, sd, 6, 'rgba(255,84,20,.4)'); bolt(g, x0, y0, x1, y1, sd, 2, 'rgba(255,190,110,.95)'); } }
    g.restore(); };
  const S5 = 7.6, EXT = 4.8, U5 = u => S5 + u, SH5 = 1.6, COS5 = S5 + SH5;
  const T5 = { CU: DIE - 0.05, EYC: [DIE, DIE + 1.1], WIDE: 5.6 };
  const TXA = U5(0.5), TXB = U5(2.0), TXC = U5(6.3), TX5 = [U5(11.6), U5(14.9)], LOOK5 = [U5(22.7), U5(23.55)], PUSH5 = U5(21.61), EXP5 = U5(24.01), NAME5 = EXP5 + 1.4, LEN5 = NAME5 + 3.0;
  /* Supernovaene: [u, størrelse, avstand (0 nær, 1 langt borte), tiden stoffet bruker inn i hullet]. Synlig størrelse og lyd følger begge (app = størrelse × nærhet). */
  const NV5 = [[8.41, 0.5, 0.85, 3.0], [10.81, 0.7, 0.6, 2.8], [13.21, 0.9, 0.45, 2.6],
    [14.41, 1.1, 0.15, 2.4], [15.61, 0.6, 0.7, 2.2], [16.81, 0.9, 0.35, 2.1], [18.01, 0.7, 0.55, 2.0],
    [19.21, 1.0, 0.25, 1.8], [19.81, 0.5, 0.8, 1.7], [20.41, 0.8, 0.4, 1.6], [21.01, 0.6, 0.65, 1.5], [21.61, 1.2, 0.1, 1.45],
    [21.91, 0.5, 0.75, 1.3], [22.21, 0.9, 0.3, 1.3], [22.51, 0.45, 0.85, 1.25], [22.81, 1.0, 0.3, 1.2], [23.11, 0.6, 0.6, 1.0], [23.41, 1.3, 0.05, 0.6]];
  const NVX5 = Array.from({ length: 12 }, (_, i) => [18.5 + 4.8 * rnd(i, 280), 0.3 + 0.25 * rnd(i, 281), 0.75 + 0.25 * rnd(i, 282), 1.4]);
  const NOVA5 = NV5.concat(NVX5).map(([u, sz, di, ti], i) => { let az = PI + (-0.35 + 0.87 * rnd(i, 283)), el = -0.12 + 0.6 * rnd(i, 284);
    const dx = az - HAZ, dy = el - BEL, d = Math.hypot(dx, dy); if (d < 0.13) { az = HAZ + dx / (d || 1) * 0.13; el = BEL + dy / (d || 1) * 0.13; }
    const t = U5(u), a = min(t + ti, EXP5 - 0.02), app = sz * (1 - 0.65 * di); return { i, t, sz, di, app, k: app, a, ti: a - t, p: sph(az, el, 300) }; });
  const ARR0 = min(...NOVA5.map(q => q.a));
  /* sm37: bunnen før smellet (0 → 1 over 30,31–30,89, så mørkt til 31,61): lyset dras inn i ham ('gbunn': uten) */
  const bunn5 = t => t < EXP5 && t > EXP5 - 1.4 && BUNN() ? io(seg(t, EXP5 - 1.3, EXP5 - 0.72)) : 0;
  const HS0 = 0.005 ** 2, HC5 = (0.16 ** 2 - HS0) / NOVA5.reduce((s, q) => s + q.app, 0);
  const holeAng5 = t => { if (t < U5(4.75)) return 0; let A = HS0; for (const q of NOVA5) A += HC5 * q.app * io(seg(t, q.a - 0.1, q.a + 0.7)); return Math.sqrt(A); };
  const glow5 = t => { let g = 0; for (const q of NOVA5) { if (t < q.a) continue; const s = t - q.a, pr = seg(q.a, ARR0, EXP5);
      g += (0.4 + 0.9 * q.app) * (0.7 + 0.7 * pr) * c01(s / 0.06) * Math.exp(-s / (0.22 + 0.55 * q.app)); }
    return min(2.4, g + 1.0 * seg(t, EXP5 - 1.2, EXP5) ** 2); };
  const words5 = (g, t) => { const L = [[TXA, TXC, 'Mewtwo is dead.', 24, 158], [TXB, TXC + 0.2, 'Its death has fueled', 17, 204], [TXB + 0.35, TXC + 0.2, 'something far more powerful.', 17, 228]];
    for (const [a, b, s, px, y] of L) { const k = seg(t, a, a + 0.5) * (1 - seg(t, b, b + 0.6)); if (k <= 0) continue; g.save(); g.globalAlpha = k; font(g, px, '700 '); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(255,60,40,.55)'; g.fillText(s, 257.5, y); g.fillStyle = 'rgba(60,140,255,.45)'; g.fillText(s, 254.5, y); g.fillStyle = '#f2ece4'; g.fillText(s, 256, y); g.restore(); }
    const j2r = XC().j2r, k3 = seg(t, TX5[0], TX5[0] + 0.5) * (1 - seg(t, TX5[1], TX5[1] + 0.6)) * (j2r ? seg(t, j2r, j2r + 0.4) : 1); if (k3 > 0) {   /* sm31: på et nytt forsøk toner teksten inn fra første bilde */ g.save(); g.globalAlpha = k3; font(g, 16, '700 '); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffd2a8'; g.fillText('Now it devours the stars.', 256, 346); g.restore(); } };
  /* Knuset: dødsbildet (slik det står på skjermen) blir glass som knuses rett til svart. */
  const shards5 = (g, t) => { const s = t - S5; if (s < 0 || s > SH5) return; const cv = g.canvas, off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height;
    off.getContext('2d').drawImage(cv, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.restore();
    const glass = gg => gg.drawImage(off, 0, 0, 512, 384);
    for (const p of SH) { const age = s - p.d; if (age < 0) { drawCell(g, p, 0, 0, 0, 1, glass); continue; }
      const L = Math.hypot(p.c[0], p.c[1]) || 1, dx = p.c[0] / L * p.v * age, dy = p.c[1] / L * p.v * age + 520 * age * age, sc = 1 + p.z * age * 1.4, a = 1 - seg(age, 0.55, 1.15);
      if (a > 0) drawCell(g, p, dx, dy, p.w * age, sc, glass, a, 'rgba(255,150,60,.85)', age * (3 + 2.2 * abs(p.w))); } };
  const NAMEP = U5(25.21);   /* sm9: det tunge slaget i låta 20,41 (filmen 32,81), 1,1 s etter brølet og etter skriket (onsets.py) */
  const label5 = (x, t, o) => X.plate(x, t - (GM('skilt') ? NAME5 : NAMEP), Object.assign({ lv: 75 }, o, { name: 'Shadow Mewtwo', cap: 'Shadow Pokémon', skin: SKIN }));   /* navnet er Shadow Mewtwo (appen sier fortsatt Dark Mewtwo i DARK.n) */
  /* =====================================================================================================================================================
     ROMMET I 3D (Fable, 26.11): himmelen er en kule rundt kameraet i filmens fulle oppløsning (stjernene, tåken, det svarte hullet med linse og skive, og
     stjernene som dør), stoffet som går i spiral inn i hullet er punkter på himmelen, og strålene er bånd i verden. Alt er en ren funksjon av tiden.
     Hullet (research/tid_rom_forvridning.md 12–14, mork_energi.md): en svart skygge med en skarp, lys ring; stjernene bak linses (β = θ − θE² / θ, skyggen ved
     0,7 · θE); skivas bakre del synes som en bue over og en tynn bue under skyggen, den fremre delen går foran; symmetrisk, uten Doppler. Hullet er et hull
     i noe som lyser (skiva og stoffet rundt), aldri en mørk flekk på svart.
     ===================================================================================================================================================== */
  const NN = 30, V3n = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const HD = V3n(sph(HAZ, BEL, 1)), HDX = V3n(crs(HD, [0, 1, 0])), HDY = crs(HDX, HD), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const SKYV = `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.); gl_Position = p; }`;
  const SKYF = `varying vec3 vD; uniform vec3 uH, uHx, uHy, uOn, uCl; uniform vec4 uNv[${NN}], uNw[${NN}]; uniform float uR, uHa, uFeed, uRing, uStar, uNeb, uLit; uniform vec2 uAllX; uniform vec4 uBh;
${K.GLSL.COMMON}
float sq(float x){ return x * x; }
vec3 hue(float k, float w){ vec3 a = k < .5 ? vec3(1., .43, .78) : k < 1.5 ? vec3(1., .78, .35) : k < 2.5 ? vec3(.72, .5, 1.) : vec3(1., .42, .3);
  vec3 b = k < .5 ? vec3(.43, .63, 1.) : k < 1.5 ? vec3(.3, .9, .85) : k < 2.5 ? vec3(.75, .88, 1.) : vec3(.35, .85, 1.); return mix(a, b, w); }
/* Stjernene: én per celle i to lag (store og få, små og mange). Hver tennes med sin gruppe (uOn) og blinker; i fase 2 eksploderer alle sammen (uAllX). */
vec3 stars(vec3 d){ vec2 p = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1., 1.))); vec3 col = vec3(0.);
  for (int L = 0; L < 2; L++) { float fl = float(L), sc = L == 0 ? 24. : 58.; vec2 g = p * sc + fl * 7.3, id = floor(g), f = fract(g), h = h22(id + fl * 31.); float h3 = h21(id + 5.7 + fl * 13.), thr = L == 0 ? .42 : .55;
    if (h3 > thr) continue; vec2 c = .22 + .56 * h; float b = pow(h3 / thr, L == 0 ? 2.2 : 3.), r = length(f - c), s = L == 0 ? .03 + .05 * b : .045;
    float core = exp(-r * r / (s * s)), halo = L == 0 ? b * b * .22 * exp(-r / .08) : 0.;
    float on = (h.x < .34 ? uOn.x : h.x < .67 ? uOn.y : uOn.z) + h.y * .6, k = smoothstep(on, on + .4, uTime) * (1. + 1.6 * exp(-max(0., uTime - on) * 4.));
    float tw = .78 + .22 * sin(uTime * (2. + 3. * h.y) + h3 * 50.), I = (L == 0 ? .4 + 1.2 * b : .2 + .35 * b) * (core + halo) * k * tw;
    vec3 sc3 = mix(vec3(.8, .88, 1.), vec3(1., .86, .7), step(.8, h.y));
    float x = uTime - (uAllX.x + uAllX.y * pow(h.y, 1.3));
    if (x > -.25) { if (x < 0.) I *= 1. + 1.5 * smoothstep(-.25, 0., x); else { float e = exp(-x * 4.5) * (L == 0 ? .6 + b : .35); I = 0.;
      col += vec3(1., .6, .86) * e * 1.7 * exp(-r * r / (s * s * (3. + 9. * min(x * 3., 1.)))) + vec3(1.) * e * exp(-r * r / (s * s)); } }
    col += sc3 * I; }
  return col; }
void main(){ vec3 d = normalize(vD); float hz = dot(d, uH), R = max(uR, 1e-4); vec2 q = vec2(dot(d, uHx), dot(d, uHy)) / max(hz, .2); float r = length(q) + 1e-5, a = uHa * smoothstep(.3, .5, hz);
  vec3 dl = d; float inner = 1.;
  if (a > 0.) { float RE = R * 1.43, k = mix(1., 1. - RE * RE / (r * r), a); vec2 ql = q * k; dl = normalize(uH + ql.x * uHx + ql.y * uHy); inner = mix(1., smoothstep(R, R * 1.35, r), a); }
  vec3 col = stars(dl) * uStar * inner;
  float nb = smoothstep(.45, .85, fbm(dl.xy * 2.6 + vec2(dl.z * 1.7, 0.) + 3.)); col += vec3(.03, .045, .085) * nb * uNeb * inner;
  if (a > 0.) { vec2 qr = vec2(q.x * .995 + q.y * .0998, -q.x * .0998 + q.y * .995); float x = qr.x / R, y = qr.y / R, rr = r / R, th = atan(y, x), lr = log(max(rr, 1.)), out1 = step(1., rr);
    /* Stoffet rundt: armer som går i spiral innover, oransje innerst og fiolett ytterst; lyser med matingen. */
    float a2 = th + 1.7 * lr, n = fbm(vec2(cos(a2), sin(a2)) * 1.6 + lr * vec2(1.9, -1.3) - uTime * vec2(.22, .17)), arms = smoothstep(.42, .78, n) * exp(-lr * 1.05) * out1;
    vec3 hc = mix(vec3(1., .5, .14), vec3(.5, .3, .85), smoothstep(.3, 2.2, lr)) * arms * (.16 + .55 * uFeed);
    hc += vec3(1., .45, .12) * exp(-(rr - 1.) * 1.3) * out1 * (.09 + .24 * uFeed);
    /* Skivas bakre del, bøyd over toppen og under skyggen. */
    float sy = y / max(rr, 1e-3), t2 = th - uTime * .5, tex = .65 + .5 * vn(vec2(cos(t2), sin(t2)) * 4.);
    float I = (exp(-sq((rr - 1.24) / .085)) * smoothstep(-.2, .45, sy) + exp(-sq((rr - 1.09) / .04)) * (1. - smoothstep(-.5, .1, sy)) * .55) * tex;
    hc += (vec3(1., .5, .13) * I + vec3(1., .92, .72) * I * I * .8) * (.35 + .9 * uFeed);
    col = (col + hc * a) * mix(1., smoothstep(.97, 1.01, rr), a);
    /* Skivas fremre del (foran skyggen) og ringen. */
    float ey = y / .17, re = length(vec2(x, ey)), band = smoothstep(1.3, 1.5, re) * (1. - smoothstep(1.7, 3.6, re)), t3 = atan(ey, x) - uTime * 2.6 / pow(max(re, 1.), 1.5);
    float st = vn(vec2(cos(t3), sin(t3)) * 3.2 + re * 2.3), dI = band * pow(1.5 / max(re, 1.5), 1.6) * (.45 + .9 * st * st), vis = y < 0. ? 1. : smoothstep(.97, 1.01, rr);
    col += ((vec3(1., .5, .13) * dI + vec3(1., .93, .75) * dI * dI) * (.4 + uFeed) * vis + vec3(1., .86, .62) * exp(-sq((rr - 1.02) / .014)) * (.25 + 1.2 * uRing)) * a; }
  /* Fase 2: hullet eksploderer (uCl: sky, radius, blink): en sky av oransje støv med svarte årer. */
  if (uCl.x > 0. || uCl.z > 0.) { float cr = r / max(uCl.y, 1e-3), fr = smoothstep(.1, .4, hz), cloud = exp(-cr * cr * 1.3) * fr, tc = atan(q.y, q.x), n2 = fbm(vec2(cos(tc), sin(tc)) * 2.6 + cr * vec2(1.1, .7) + 7.), n3 = fbm(vec2(cos(tc * 2.), sin(tc * 2.)) * 3.1 - cr * 2.3 - 3.);
    col *= 1. - .9 * cloud * smoothstep(.42, .7, n3) * min(1., uCl.x * 2.);
    col += (vec3(1., .46, .13) * smoothstep(.25, .8, n2) + vec3(1., .8, .5) * smoothstep(.6, .9, n2) * .5) * cloud * (1. - .8 * smoothstep(.45, .7, n3)) * uCl.x * (.55 + .45 * exp(-cr * 2.));
    col += (vec3(1., .95, .85) * exp(-cr * cr * 3.) + vec3(1., .6, .25) * exp(-cr * 1.5) * .5) * uCl.z * fr; }
  /* Stjernene som dør: blafrer og sveller, trekker seg sammen, et blink med kors, to skall i artens to farger med tråder, og en sky som blir igjen. */
  for (int i = 0; i < ${NN}; i++) { vec4 A = uNv[i], B = uNw[i]; if (B.x <= 0.) continue; float s = uTime - A.w; if (s < -1.8 || s > B.y + 1.2) continue; if (dot(d, A.xyz) < .93) continue;
    vec3 tx = normalize(cross(vec3(0., 1., 0.), A.xyz)), ty = cross(A.xyz, tx); vec2 v = vec2(dot(d, tx), dot(d, ty)); float rr = length(v), app = B.x, sd = B.z;
    vec3 c1 = hue(B.w, 0.), c2 = hue(B.w, 1.), cs = mix(vec3(.85, .92, 1.), c1, .25);
    if (s < 0.) { float vv = 1. + s / 1.8, sw = smoothstep(-.45, -.07, s), shr = smoothstep(-.07, 0., s), fl = .75 + .25 * sin(uTime * (20. + 40. * vv) + sd * 30.) * vv;
      float rad = (.0022 + .0065 * app * sw) * (1. - .7 * shr), I = (.35 + .65 * app) * (.25 + .75 * vv) * fl;
      col += cs * I * (exp(-rr * rr / (rad * rad)) * 1.6 + .35 * (.3 + sw) * exp(-rr / (rad * 2.5)));
    } else { float fl = exp(-s * 5.) * min(1., .45 + app), fr = .016 + .085 * app, sw = .0011 + .0022 * app;
      float sp = exp(-abs(v.y) / sw) * exp(-abs(v.x) / (.06 + .26 * app)) + .7 * exp(-abs(v.x) / sw) * exp(-abs(v.y) / (.04 + .16 * app));
      col += (vec3(1.) * exp(-rr * rr / (fr * fr * .25)) + mix(vec3(1.), c2, .5) * exp(-rr / fr) * .8 + vec3(.95, .97, 1.) * sp * .9) * fl * 1.5;
      float sl = min(3.2, B.y + .9), u = clamp(s / sl, 0., 1.);
      if (u < 1.) { float ca = cos(sd * 6.), sa = sin(sd * 6.); vec2 w = vec2(v.x * ca + v.y * sa, (-v.x * sa + v.y * ca) / .66); float dd = length(w), an = atan(w.y, w.x);
        float R1 = (.012 + .15 * app) * (1. - pow(1. - u, 2.4)), al = pow(1. - u, 1.25) * min(1., .5 + app), fn = .55 + .9 * vn(vec2(cos(an), sin(an)) * 3.5 + sd * 17. + dd * 40.);
        float g1 = exp(-sq((dd - R1) / (R1 * .12 + .0015))), g2 = exp(-sq((dd - R1 * .78) / (R1 * .16 + .0015))), g3 = exp(-sq(dd / (R1 * .6 + .002))) * (.35 + .65 * vn(w * 160. + sd * 9.));
        col += (c1 * g1 * fn * 1.25 + c2 * g2 * fn * .8 + mix(c2, vec3(1.), .5) * g3 * .5 * (1. - u)) * al; } } }
  /* Lyset fra strålens hode (fase 2): en glød på himmelen rundt det, med en vannrett stripe som fra linsa. */
  if (uBh.w > 0.) { vec3 e = d - uBh.xyz; float a2 = dot(e, e); col += (vec3(1., .46, .16) * exp(-a2 * 9.) * .22 + vec3(1., .6, .5) * exp(-a2 * 90.) * .5 + vec3(1., .95, .88) * exp(-a2 * 1400.) + vec3(1., .7, .45) * exp(-abs(e.y) * 70.) * exp(-abs(e.x) * 3.5) * .35) * uBh.w; }
  gl_FragColor = vec4(col * uLit, 1.); }`;
  /* Punkter som JS setter for hvert bilde: plass, farge og størrelse i piksler. uSky = 1: plassen er en retning fra kameraet (himmelen). uDark = 1: mørke korn med
     oransje rand i alfablanding (de synes bare foran noe som lyser). */
  const PTV = `attribute vec4 aC; varying vec4 vC; uniform float uSky, uPs; void main(){ vC = aC; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition * uSky, 1.); gl_Position = p; gl_PointSize = aC.w * uPs; }`;
  const PTF = `varying vec4 vC; uniform float uDark; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float a = 1. - smoothstep(.25, 1., r);
  if (uDark > .5) { float rim = smoothstep(.45, .8, r) * (1. - smoothstep(.8, 1., r)), al = 1. - smoothstep(.7, 1., r); gl_FragColor = vec4(vec3(1., .5, .16) * rim * vC.r, al * .96 * vC.r); }
  else gl_FragColor = vec4(vC.rgb * a, 0.); }`;
  const mkPts = (T, S, n, sky, dark) => { const g = new T.BufferGeometry(), P = new Float32Array(n * 3), Cc = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aC', new T.BufferAttribute(Cc, 4));
    const m = new T.Points(g, K.shader(PTV, PTF, { uSky: K.uv(sky ? 1 : 0), uDark: K.uv(dark ? 1 : 0) }, dark ? K.blend.soft() : K.blend.add())); m.frustumCulled = false; m.renderOrder = dark ? 6 : 5; S.scene.add(m);
    const o = { m, n, k: 0, P, C: Cc, put(x, y, z, r, gg, b, sz) { if (o.k >= n) return; const i = o.k++; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; Cc[i * 4] = r; Cc[i * 4 + 1] = gg; Cc[i * 4 + 2] = b; Cc[i * 4 + 3] = sz; },
      end() { g.setDrawRange(0, o.k); g.attributes.position.needsUpdate = true; g.attributes.aC.needsUpdate = true; m.visible = o.k > 0; o.k = 0; } }; return o; };
  /* Et bånd i verden som vender mot kameraet (strålene). Fargeprofilen på tvers: uMode 0 = ladningen (tynn kjerne, oransje glød), 1 = strålen i fase 2 (fire lag). */
  const RBV = `attribute vec3 aQ; varying vec3 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
  const RBF = `varying vec3 vQ; uniform float uMode;
${K.GLSL.COMMON}
void main(){ float x = abs(vQ.x), v = vQ.y, a = vQ.z, st = .7 + .3 * vn(vec2(v * 36. - uTime * 30., 2.)); vec3 c;
  if (uMode < .5) c = (vec3(1., .86, .66) * exp(-x * x * 60.) + vec3(1., .42, .1) * exp(-x * x * 5.) * .45 * st) * (1. - x * x);
  else { float hd = smoothstep(.8, 1., v); c = (vec3(1., .43, .16) * .13 * exp(-x * x * 3.5) + vec3(1., .55, .78) * .26 * exp(-x * x * 14.) + vec3(1., .8, .59) * .7 * exp(-x * x * 90.) * st + vec3(1., .98, .94) * exp(-x * x * 700.)) * (.7 + .3 * v) * (1. + 1.2 * hd); }
  gl_FragColor = vec4(c * a, 0.); }`;
  const mkRibbon = (T, S, n, mode) => { const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 6), Q = new Float32Array((n + 1) * 6), ix = []; for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aQ', new T.BufferAttribute(Q, 3)); g.setIndex(ix);
    const m = new T.Mesh(g, K.shader(RBV, RBF, { uMode: K.uv(mode) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; S.scene.add(m);
    /* pts(i) → [x, y, z], w(i) → halve bredden i meter, al(i) → styrken; cam = kameraets plass nå. */
    return { m, set(cam, pts, w, al) { let pv = pts(0); for (let i = 0; i <= n; i++) { const p = pts(i), nx = pts(min(n, i + 1)), dr = i < n ? [nx[0] - p[0], nx[1] - p[1], nx[2] - p[2]] : [p[0] - pv[0], p[1] - pv[1], p[2] - pv[2]];
        const sd = V3n(crs(dr, [cam.x - p[0], cam.y - p[1], cam.z - p[2]])), ww = w(i, p), a = al(i), k = i * 6;
        P[k] = p[0] - sd[0] * ww; P[k + 1] = p[1] - sd[1] * ww; P[k + 2] = p[2] - sd[2] * ww; P[k + 3] = p[0] + sd[0] * ww; P[k + 4] = p[1] + sd[1] * ww; P[k + 5] = p[2] + sd[2] * ww;
        Q[k] = -1; Q[k + 1] = i / n; Q[k + 2] = a; Q[k + 3] = 1; Q[k + 4] = i / n; Q[k + 5] = a; pv = p; }
      g.attributes.position.needsUpdate = true; g.attributes.aQ.needsUpdate = true; m.visible = true; } }; };
  /* Glasspissene som skyter opp av bakken i fase 2 (svart glass med oransje kant, i 3D så de står riktig foran og bak ham). */
  const GLF = `varying vec3 vW, vN; uniform vec3 uO; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = pow(1. - abs(dot(N, V)), 2.5), sp = pow(max(0., dot(reflect(-V, N), normalize(vec3(-.25, .55, -.8)))), 22.);
  gl_FragColor = vec4(vec3(.012, .011, .016) + uO * (f * .55 + sp * .9) + vec3(1., .9, .8) * sp * sp * .5, 1.); }`;
  const cosmosMake = (T, S, ph2) => { const V = a => new T.Vector3(a[0], a[1], a[2]), nv = [], nw = []; for (let i = 0; i < NN; i++) { nv.push(new T.Vector4(0, 0, -1, 1e9)); nw.push(new T.Vector4(0, 0, 0, 0)); }
    const u = S.su = { uH: K.uv(V(HD)), uHx: K.uv(V(HDX)), uHy: K.uv(V(HDY)), uOn: K.uv(new T.Vector3(-100, -100, -100)), uCl: K.uv(new T.Vector3(0, 0.1, 0)), uNv: K.uv(nv), uNw: K.uv(nw), uR: K.uv(0), uHa: K.uv(0), uFeed: K.uv(0),
      uRing: K.uv(0), uStar: K.uv(1), uNeb: K.uv(0), uLit: K.uv(1), uAu: K.uv(0), uAllX: K.uv(new T.Vector2(1e9, 0)), uBh: K.uv(new T.Vector4(0, 0, -1, 0)), uDb: K.uv(new T.Vector4()) };
    const sky = new T.Mesh(new T.SphereGeometry(500, 32, 20), K.shader(SKYV, DSOL() ? SKYF3 : SKYN() ? SKYF2 : SKYF, u, { side: T.BackSide, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = -10; S.scene.add(sky); S.sky = sky;
    const L = ph2 ? STAR6.filter(q => q.big).slice(0, NN).map((q, i) => ({ p: q.p, t: q.ex, app: 0.42 + 0.3 * rnd(i, 601), ti: 2.2, hue: i % 3 ? 0 : 2 })) : NOVA5.map(q => ({ p: q.p, t: q.t, app: q.app, ti: q.ti, hue: NHUE(q.i) }));
    L.forEach((q, i) => { const d = V3n(q.p); nv[i].set(d[0], d[1], d[2], q.t); nw[i].set(q.app, q.ti, rnd(i, 602), q.hue); });
    S.pS = mkPts(T, S, 9000, 1, 0); S.pW = mkPts(T, S, 4200, 0, 0); S.pK = mkPts(T, S, 1700, 0, 1); S.rb = mkRibbon(T, S, ph2 ? 40 : 16, ph2 ? 1 : 0); };
  /* Stjernens farger (to og to: rosa og blå, gull og turkis, fiolett og hvit, rød og cyan), så hver dør i sin egen farge. */
  const NHUE = i => [0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 0, 2][i % 12], HUEC = [[[1, 0.43, 0.78], [0.43, 0.63, 1]], [[1, 0.78, 0.35], [0.3, 0.9, 0.85]], [[0.72, 0.5, 1], [0.75, 0.88, 1]], [[1, 0.42, 0.3], [0.35, 0.85, 1]]];
  const skyDir = (x, y, R) => { const d = V3n([HD[0] + x * HDX[0] + y * HDY[0], HD[1] + x * HDX[1] + y * HDY[1], HD[2] + x * HDX[2] + y * HDY[2]]); return [d[0] * R, d[1] * R, d[2] * R]; };
  const tan2 = p => { const d = V3n(p), z = dot3(d, HD); return [dot3(d, HDX) / z, dot3(d, HDY) / z]; };
  /* Introen: hullet, matingen og stoffet fra hver stjerne i spiral inn (blir oransje på veien). Matingen (feed) løfter skiva for hver stjerne som når fram. */
  const feed5 = t => { let f = 0, rg = 0; for (const q of NOVA5) { if (t < q.a) continue; const s = t - q.a; f += (0.35 + 0.8 * q.app) * Math.exp(-s / 0.55); rg += (0.4 + q.app) * Math.exp(-s * 5); } return [min(1.1, f + 0.25 * seg(t, ARR0, EXP5)), min(1.5, rg)]; };
  const cosmos5 = (S, t) => { const u = S.su, on = t >= COS5, ex = t >= EXP5; S.sky.visible = on; if (!on) { S.pS.end(); S.pW.end(); S.pK.end(); S.rb.m.visible = false; return; }
    const R = holeAng5(t), fd = feed5(t); u.uOn.value.set(U5(4.81), U5(6.61), U5(8.41)); u.uR.value = R; u.uHa.value = seg(t, U5(4.75), U5(6.0));
    const bn = bunn5(t); u.uFeed.value = ex ? 1.0 + 0.5 * hit(t, EXP5, 1.6) : (0.12 * seg(t, U5(4.75), U5(7.5)) + fd[0]) * (1 - 0.82 * bn); u.uRing.value = ex ? 0.5 + hit(t, EXP5, 1.2) : fd[1] * (1 - 0.82 * bn); u.uNeb.value = 0.7 * seg(t, U5(4.75), U5(10)); u.uLit.value = 1 - 0.5 * bn;   /* sm37 */
    const ps = S.pS; for (const q of NOVA5) { const s = t - q.t; if (s < 0 || s > q.ti + 0.1) continue; const s0 = min(0.6, q.ti * 0.25), n = floor(40 + 150 * q.app), P = tan2(q.p), a0 = Math.atan2(P[1], P[0]), d0 = Math.hypot(P[0], P[1]), hc = HUEC[NHUE(q.i)];
      for (let i = 0; i < n; i++) { const st = s0 + (q.ti - s0) * 0.4 * rnd(i, 220 + q.i), c = hc[rnd(i, 223) > 0.5 ? 0 : 1], big = rnd(i, 224) > 0.72 && q.app > 0.5;
        for (let j = 0; j < 3; j++) { const uu = (s - 0.035 * j - st) / (q.ti - st); if (uu <= 0 || uu >= 1) continue; const e = uu * uu, an = a0 + (rnd(i, 221) - 0.5) * 0.6 + e * 2.4 * (q.i % 2 ? -1 : 1), d = mix(d0 * (0.85 + 0.35 * rnd(i, 222)), R * 1.12, e);
          const pp = skyDir(cos(an) * d, sin(an) * d * mix(1, 0.3, e), 450), k = c01(e * 1.4), br = (0.95 - 0.4 * uu) * [1, 0.5, 0.25][j] * min(1, uu * 12);
          ps.put(pp[0], pp[1], pp[2], mix(c[0], 1, k) * br, mix(c[1], 0.6, k) * br, mix(c[2], 0.24, k) * br, big ? 3.2 : 2.2); } } }
    ps.end(); S.pW.end(); S.pK.end(); };
  /* Etter kameraet (bildet er en ren funksjon av tiden): strålen fra hullet inn i brystet for hver ladning. */
  const SKYF2 = SKYF.replace('uStar, uNeb, uLit;', 'uStar, uNeb, uLit, uAu;').replace('float tw = .78 + .22 * sin(uTime * (2. + 3. * h.y) + h3 * 50.), I =', 'float tw = 1., I =')
    .replace('  /* Stjernene som dør:', `  if (uAu > 0.) { float s0 = max(uCl.y * .09, 1e-3), c2 = r / s0, fr = smoothstep(.1, .4, hz), tt = uTime * .06; vec2 w = q / s0 * .9;
    vec2 wp = w + (vec2(fbm(w * .8 + tt), fbm(w * .8 + 5.2 - tt)) - .5) * 2.2 + vec2(0., -tt * 1.4); float n = fbm(wp), n2 = fbm(wp * 2.4 + 9. + tt), body = exp(-c2 * c2 / 9.) * fr;
    float bil = smoothstep(.39, .53, n), br = .82 + .18 * sin(uTime * .85), tc = atan(q.y, q.x);
    col *= 1. - .95 * body * uAu;
    col += (vec3(1., .36, .07) * exp(-sq((n - .39) / .05)) * (.55 + 1.2 * n2) + vec3(1., .78, .46) * exp(-sq((n - .39) / .016)) * 1.0) * body * uAu * (.25 + .75 * exp(-c2 * .5)) * br;
    col += (vec3(1., .36, .08) * exp(-c2 * .9) * .5 + vec3(1., .7, .4) * exp(-c2 * c2 * 1.4) * .3) * (1. - .95 * bil) * uAu * br;
    float ry = smoothstep(.45, .75, fbm(vec2(cos(tc), sin(tc)) * 2.1 + n * 1.3 + vec2(tt, c2 * .2 - tt * 2.))) * smoothstep(.3, .7, fbm(w * .5 - 4. + tt));
    col += vec3(1., .42, .12) * ry * exp(-c2 * .35) * smoothstep(1.2, 3., c2) * uAu * uAu * .32 * fr; }
  /* Stjernene som dør:`);
  if (SKYF2.indexOf('uAu > 0.') < 0 || SKYF2.indexOf('float tw = 1.') < 0) throw new Error('c3/150: SKYF2');
  /* DEN MØRKE AURAEN (runde 8.12, Opus; gjennomgang_8_12.md punkt 2; 'dsol' = solstrålen og ildhimmelen fra v113). Jazz sin referanse IMG_6614: «En mørk aura eksploderer
     bak den». Prinsipp 8: form, en mørk kjerne og et forløp, og lagene legges ikke sammen til lyst. Både hullet som eksploderer (3,6 s) og auraen bak ham etter treffet
     (13,9 s, og i arenaen etter fase 2) er en mørk masse med tunger som brer seg ut (en svart blomst: tungene er en langsom støy i vinkelen som bøyer seg med avstanden),
     en tynn, glødende kant og en svak, dyp rød glød utenfor, så det mørke leses mot noe. Inne i mørket går tynne glør som årene hans. Smellet (uDb.x) er en kort
     oppblussing av kanten og en tynn trykkbølge som går ut og dør; hullet krymper og blir mørkere de siste 0,3 s før det (Godzilla står i 8–10 % lys rett før pusten).
     uCl = (mengden, størrelsen, smellet) for hullet, uAu = auraens mengde, uDb = (smellet i auraen, roligere 0–1 (arenaen), auraens størrelse, trykkbølgens radius). */
  const DKF = `vec3 dkCor(vec3 col, vec2 q, float S, float A, float B, float calm, float fr){ if (A <= 0.) return col;
    float cr = length(q) / max(S, 1e-3), th = atan(q.y, q.x), tt = uTime * mix(.08, .035, calm); vec2 cs = vec2(cos(th), sin(th));
    float pn = fbm(cs * 1.7 + vec2(tt, -tt * .8) + cr * vec2(.3, -.22)), pn2 = fbm(cs * 4.1 - vec2(tt * 1.3, tt) + cr * vec2(.8, .55) + 5.);
    float reach = .6 + .8 * smoothstep(.32, .78, pn) + .25 * smoothstep(.45, .8, pn2), wob = (fbm(q / max(S, 1e-3) * 2.1 + vec2(tt * 1.5, -tt)) - .5) * .32;
    float e = cr - reach - wob, dark = (1. - smoothstep(-.09, .012, e)) * fr, rim = exp(-e * e / .0005) * fr;
    col += vec3(.36, .075, .02) * exp(-cr * cr / 4.8) * fr * A * (.2 + .2 * B) * (.6 + calm);   /* disen bak: det mørke leses mot den (prinsipp 1), svak og dyp rød */
    col *= 1. - .965 * dark * A;
    col += vec3(.4, .085, .022) * exp(-max(e, 0.) * mix(2.6, 1.3, calm)) * step(0., e) * fr * A * (.3 + .35 * B) * (1. + .6 * calm);
    float fil = abs(fbm(q / max(S, 1e-3) * 3.2 + vec2(-tt * 2., tt * 1.4) + 9.) - .5);
    col += vec3(1., .36, .07) * (1. - smoothstep(.005, .018, fil)) * dark * A * .55 * smoothstep(.15, .8, cr);
    col += vec3(1., .4, .09) * rim * A * (.7 + 1.3 * B) * (1. + .2 * calm) + vec3(1., .84, .6) * rim * rim * rim * A * (B + .25 * calm) * .8;
    return col; }
`;
  const SKYF3 = (() => { const a = SKYF.indexOf('  /* Fase 2: hullet eksploderer (uCl'), b = SKYF.indexOf('  /* Stjernene som dør:'); if (a < 0 || b < a) return null;
    return SKYF.slice(0, a).replace('uStar, uNeb, uLit;', 'uStar, uNeb, uLit, uAu; uniform vec4 uDb;').replace('float tw = .78 + .22 * sin(uTime * (2. + 3. * h.y) + h3 * 50.), I =', 'float tw = 1., I =')
      .replace('void main(){', DKF + 'void main(){') + `  { float fr = smoothstep(.1, .4, hz);
    if (uCl.x > 0. || uCl.z > 0.) { col = dkCor(col, q, uCl.y, uCl.x, uCl.z, 0., fr);   /* hullet eksploderer: den mørke massen og trykkbølgen */
      if (uDb.w > 0.) { float sw = r - uDb.w; col += vec3(1., .5, .16) * exp(-sw * sw / (.00004 + .0006 * uDb.w * uDb.w)) * uCl.z * fr * .9; } }
    if (uAu > 0.) col = dkCor(col, q, uDb.z, uAu, uDb.x, uDb.y, fr); }   /* auraen bak ham */
` + SKYF.slice(b); })();
  const DSOL = () => !DK('sol') && !!SKYF3 && SKYN();
  const late5 = (S, t) => { S.rb.m.visible = false; if (t < COS5 || t >= EXP5 + 0.4 || !S.D.root.visible) return; let a = 0, ap = 0; for (const q of NOVA5) { const s = t - q.a; if (s < 0 || s > 0.45) continue; a += Math.exp(-s * 6) * (0.35 + 0.65 * q.app); ap = max(ap, q.app); }
    a = min(1.3, a + 0.9 * seg(t, EXP5 - 0.5, EXP5) * (1 - seg(t, EXP5, EXP5 + 0.4))); if (a < 0.03) return; const cam = K.camPos(), c = chestW(S), far = [cam.x + HD[0] * 420, cam.y + HD[1] * 420, cam.z + HD[2] * 420];
    S.rb.set(cam, i => { const k = i / 16, e = 1 - (1 - k) ** 3; return [mix(far[0], c[0], e), mix(far[1], c[1], e), mix(far[2], c[2] - 0.25, e)]; }, (i, p) => Math.hypot(cam.x - p[0], cam.y - p[1], cam.z - p[2]) * 0.013 * (0.6 + 0.6 * ap), i => a * (0.35 + 0.65 * (i / 16))); };
  /* Fase 2: alle stjernene eksploderer (himmelen), det rosa støvet går i spiral inn, hullet eksploderer til en sky, og kornene samler seg til strålen. */
  const cosmosP = (S, t) => { const u = S.su; let eaten = 0; for (const q of PINK6) if (t >= q.ar) eaten++; const R = HR0 * (1 + 0.32 * eaten / PINK6.length) * (1 + 0.18 * seg(t, HX6 - 0.18, HX6)), x = t - HX6;
    u.uAllX.value.set(SX6, 0.22); u.uR.value = R; u.uHa.value = 1 - seg(t, HX6 - 0.03, HX6 + 0.04); u.uFeed.value = 0.8 + 0.7 * seg(t, SX6 + 0.4, HX6); u.uRing.value = 0.4 + 1.1 * seg(t, HX6 - 0.5, HX6) + 0.6 * hit(t, SX6, 0.8); u.uNeb.value = 0.7; u.uLit.value = 1;
    const au = F2X() && t >= HIT6 ? 1 - Math.exp(-(t - HIT6) * 5) : 0;
    if (DSOL()) { const y = t - HIT6, dk = 1 - 0.35 * seg(t, HX6 - 0.3, HX6) * (1 - seg(t, HX6, HX6 + 0.05));   /* runde 8.12: mørkere og mindre de siste 0,3 s før smellet */
      u.uR.value = R * (1 - 0.12 * seg(t, HX6 - 0.3, HX6)); u.uFeed.value *= dk; u.uLit.value = dk;
      u.uCl.value.set(x < -0.02 ? 0 : seg(x, -0.02, 0.06) * (1 - seg(t, BM6, RUN6 + 0.6)), R * (1 + 1.1 * eo(c01(x / 0.55)) + 0.04 * max(0, x)), x < 0 ? 0 : Math.exp(-x * 3));
      u.uAu.value = au; u.uDb.value.set(y < 0 ? 0 : Math.exp(-y * 2.2), 0, 0.3 * (0.45 + 0.55 * eo(c01(y / 0.6))) + 0.012 * max(0, y), x < 0 ? 0 : R + 1.5 * eo(c01(x / 0.7))); }
    else {
    u.uAu.value = SKYN() ? au : 0; u.uCl.value.set(x < 0 ? 0 : 0.85 * seg(x, 0.1, 1.2) * (1 - seg(t, BM6, RUN6 + 0.6)) + (SKYN() ? 0 : 0.7 * au), R * (1.6 + 5 * min(1, x * 1.1) + 0.5 * max(0, x)) * (1 + 0.5 * au), x < 0 ? 0 : Math.exp(-x * 3.5) + (au > 0 ? (TREFF() ? 0.16 * Math.exp(-(t - HIT6) * 4) : 0.8 * Math.exp(-(t - HIT6) * 2.2)) : 0)); }
    const ps = S.pS; if (t >= SX6 && t < HX6) for (const q of PINK6) { if (t < q.st || t >= q.ar) continue; const P = tan2(q.s.p), c = q.c === '#ff7ac8' ? [1, 0.48, 0.78] : [1, 0.76, 0.9];
      for (let j = 0; j < 3; j++) { const tt = t - 0.035 * j; if (tt < q.st) continue; const uu = (tt - q.st) / (q.ar - q.st), e = uu ** 1.5, puff = min(1, (tt - q.st) * 2.5) * (1 - e), sx = P[0] + q.off[0] * 0.02 * puff, sy = P[1] + q.off[1] * 0.015 * puff;
        const an = Math.atan2(sy, sx) + e * q.sp, d = mix(Math.hypot(sx, sy), R * 1.05, e), pp = skyDir(cos(an) * d, sin(an) * d * mix(1, 0.32, e), 450), br = (0.55 + 0.45 * e) * [1, 0.5, 0.25][j];
        ps.put(pp[0], pp[1], pp[2], c[0] * br, c[1] * br, c[2] * br, q.z > 1 ? 3 : 2.2); } }
    ps.end(); };
  const lateP = (S, t) => { const cam = K.camPos(), F = beamFr6(S), pw = S.pW, pk = S.pK, fade = 1 - seg(t, HIT6 + 0.2, HIT6 + 0.75);
    const dkg = DSOL() ? 1 - seg(t, BM6, BM6 + 1.2) : 0;   /* runde 8.12: før strålen samles er det meste av støvet mørkt (rusk fra den mørke massen), og resten gløder svakere */
    if (t >= HX6 && t < HIT6 + 0.75) for (const q of DUST6) { const dq = q.col !== 'k' && dkg > 0 && rnd(q.i, 1301) < 0.6 * dkg; for (let j = 0; j < (q.col === 'k' || dq ? 1 : 3); j++) { const p = dustPos6(q, t - 0.035 * j, F), br = fade * [0.95, 0.5, 0.25][j] * (1 - 0.55 * dkg);
        if (q.col === 'k' || dq) pk.put(p[0], p[1], p[2], fade, 0, 0, q.z + 1.5); else if (q.col === '#ff9a3c') pw.put(p[0], p[1], p[2], br, 0.6 * br, 0.24 * br, q.z); else pw.put(p[0], p[1], p[2], br, 0.48 * br, 0.78 * br, q.z); } }
    pw.end(); pk.end();
    const lh = headL6(t), lt = tailL6(t), on = seg(t, BM6, RUN6) * (1 - seg(t, HIT6 + 0.4, HIT6 + 0.75)); S.rb.m.visible = false;
    { const hp = onBeam6(F, lh, 0, 0), hd = V3n([hp[0] - cam.x, hp[1] - cam.y, hp[2] - cam.z]); S.su.uBh.value.set(hd[0], hd[1], hd[2], t >= BM6 - 0.05 && t < HIT6 + 0.4 ? on * (0.35 + 2.2 * lh * lh) * (1 - seg(t, HIT6, HIT6 + 0.4)) : 0); }
    if (t >= BM6 - 0.05 && t < HIT6 + 0.75 && lh > lt && on > 0.01) S.rb.set(cam, i => onBeam6(F, mix(lt, lh, i / 40), 0, 0), i => 8 * (1 + 0.7 * io(seg(i / 40, 0.86, 1))) * (1 - 0.6 * seg(i / 40, 0.97, 1)) * (0.92 + 0.08 * sin(t * 23)), i => on * min(1, i / 3)); };

  const burst = (S, t0, y) => { const dir = i => { const a = rnd(i, 701) * TAU, e = -0.25 + 1.3 * rnd(i, 702), c = cos(e); return [cos(a) * c, sin(e), sin(a) * c]; };
    S.scene.add(K.pts(170, i => { const d = dir(i), v = 4 + 13 * rnd(i, 703) ** 1.5; return { p: [d[0] * 0.3, y + d[1] * 0.3, d[2] * 0.3], v: [d[0] * v, d[1] * v + 2, d[2] * v], b: 0.1 * rnd(i, 704), l: 0.8 + 1.8 * rnd(i, 705), z: 0.09 + 0.2 * rnd(i, 706) ** 2 }; },
      { t0, add: 1, g: 5, drag: 1.3, px: 70, c: ['#fff2d8', '#ff9a3c', '#b02a08'], fade: 0.7 }));
    S.scene.add(K.pts(16, i => { const d = dir(i + 400), v = 1.5 + 4 * rnd(i, 707); return { p: [d[0] * 0.5, y + d[1] * 0.4, d[2] * 0.5], v: [d[0] * v, abs(d[1]) * v * 0.6 + 0.6, d[2] * v], b: 0.05 + 0.25 * rnd(i, 708), l: 1.6 + 1.6 * rnd(i, 709), z: 0.5 + 0.7 * rnd(i, 710) }; },
      { t0, g: -0.6, drag: 1.5, px: 220, sz0: 0.5, sz1: 2.2, c: ['#4a2210', '#201008', '#0a0504'], fade: 0.5, a: 0.4 })); };
  const late = fn => L => L.map(([t0, f]) => [t0, (S, u, a, t) => { f(S, u, a, t); fn(S, t); }]);
  const backBlk = (S, t) => { const g = C.g; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 384); return { hz: 192 }; };
  /* Gløden i brystet på hver ladning (2D oppå figuren: figuren ligger over omgivelsene i sammensettingen). */
  const chestGlow5 = (g, S, t) => { const gl = LFX() && GLOD(), G = glow5(t) * (gl ? 1 - seg(t, EXP5 - 0.02, EXP5 + 0.1) : 1); if (G <= 0.02 || t >= EXP5 + 1.5 || !S.D.root.visible) return;   /* sm36: slutter i smellet (den dekket ansiktet i brølet) */ const c = K.proj(...chestW(S)), r = LFX() ? 10 + 20 * min(1.5, G) : 16 + 36 * min(1.5, G), gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);   /* sm18: tettere (den brune dotten dekket hodet) */ g.save(); g.globalCompositeOperation = 'lighter';
    gr.addColorStop(0, `rgba(255,225,180,${min(0.9, 0.55 * G)})`); gr.addColorStop(0.3, `rgba(255,140,50,${min(0.6, 0.34 * G)})`); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(c.x - r, c.y - r, 2 * r, 2 * r); g.restore(); };
  const UP6 = [EXP5 - 0.03, EXP5 + 0.5], COIL6 = [LOOK5[1], EXP5 - 0.03], EYOT = EXP5 - 0.6;   /* sm14: øynene åpnes på slaget før smellet (låta 0:18,61) */
  /* ---------- BEVEGELSEN (sm7, mandag 1.12; KORT «Bevegelse», svevende.md, kjemper.md, lange_haler.md 6) ----------
     Ladningene: hver stjerne som når fram (NOVA5, q.a) slår inn i brystet: et lite oppspill fram (15 %, 0,08 s), kastet bakover på 0,07 s, holdet og ned på 0,6 s, styrken
     etter stjernen (0,35 + 0,65 · app), summen skalert mykt (s / (1 + 0,45 s): aldri en grense på en vinkel). Fjærene (X.follow, z 0,45) gir lederen: brystet først (2,6 Hz),
     så nakken (2,2), hodet (1,8) og den løftede neven (1,6), og overskuddet. Reisingen: han kastes opp av smellet og fjærer ned i svevet. Svevet: to sinuser (5 s og 11,5 s,
     2,5 og 1 cm), brystet i samme takt. Halen henger (TAILR) og svinger som en kjede (X.chain, fo 1, z 0,72) drevet av kroppens fart og en pendel på 0,41 Hz. */
  const BEV = () => !GM('bev'), HALE = () => !GM('hale'), VEND = () => !GM('vend');
  const jShape = a => a < -0.08 ? 0 : a < 0 ? -0.15 * (a + 0.08) / 0.08 : a < 0.07 ? mix(-0.15, 1, a / 0.07) : a < 0.14 ? 1 : a < 0.75 ? 1 - io((a - 0.14) / 0.61) : 0;
  const joltSrc = t => { let s = 0; for (const q of NOVA5) { const a = t - q.a; if (a > -0.1 && a < 0.8) s += (0.35 + 0.65 * min(1.25, q.app)) * jShape(a); } return s / (1 + 0.45 * abs(s)); };
  const breathY = t => 0.025 * sin(TAU * t / 5) + 0.01 * sin(TAU * t / 11.5 + 1.1);
  /* Fjærene og halen lages én gang per scene (make): S.jf = [bryst, nakke, hode, neve], S.rf (reisingen), S.tc (halen). */
  const bevMake = (S, rise, sway) => { const jw = t => joltSrc(t) * (1 - io(seg(t, COIL6[0], COIL6[0] + 0.25)));
    S.jf = [[2.6, 0.45], [2.2, 0.42], [1.8, 0.4], [1.6, 0.38]].map(([f, z], i) => X.follow(t => jw(t - 0.033 * i), { f, z, t0: COS5 - 0.5 }));
    S.rf = X.follow(rise, { f: 1.5, z: 0.42, t0: 0 });
    S.tc = X.chain({ bones: Array.from({ length: 10 }, (_, i) => 'SWG_Tail' + (i < 9 ? '0' : '') + (i + 1) + '__swing'), f: 1.25, fo: 0.97, z: 0.72, t0: 0,
      drive: t => { const h = 1 / 60, v = (rise(t + h) - rise(t - h)) / (2 * h); return [0.07 * sin(TAU * 0.41 * t) * sway(t), 0.04 * sin(TAU * 0.27 * t + 0.7) * sway(t), -0.14 * v + 0.05 * sin(TAU * 0.41 * t + 1.3) * sway(t)]; } }); };
  /* Introen: høyden over bakken når han har reist seg (svevet er D.fy + 0.35 som før): kastet opp av smellet (0,5 m over), fjæra tar ham ned. */
  const riseY5 = t => 0.5 * (kf(t, [[EXP5 - 0.03, 0], [EXP5 + 0.3, 1, eo], [EXP5 + 0.85, 0, io]]) || 0) + breathY(t) * seg(t, EXP5 + 0.6, EXP5 + 1.6);
  /* ---------- SVEVET (sm16, Jazz 1.12: «for stiv "figur aktig" pose når han flyver»; REGLER «Kroppen: Svevere», svevende.md 1–7, spillets løft i roar01) ----------
     HOVA/HOVL: hvileposen i svevet oppå DOWN (knærne 35° og 56°, lårene fram, tærne ned, albuene bøyd, ryggen i en svak S); RISE2: stigningen i fase 2 oppå RISE.
     Hodet, nakken og brystet skrives med x = nikk/bøy og y = drei (AKS, sm15). Livet: svevMake (fjærene, én gang i make) og svevAdd (hvert bilde). Gamle: 'gsvev'. */
  const SVEV = () => !GM('svev'), SVT = 4.8, nzL = (t, s, hz) => X.noiseL(t, s, hz), vsat = v => v / (1 + 1.5 * abs(v));
  const HOVA = { L_Arm: [0, 0.16, 0.1], R_Arm: [0, -0.1, 0.04], L_ForeArm: [0, 0, -0.55], R_ForeArm: [0, 0, -0.4] },
    HOVL = { L_UpLeg: [0, -0.05, -0.24], R_UpLeg: [0, 0.04, -0.4], L_Leg: [0, 0, 0.62], R_Leg: [0, 0, 0.98], L_Foot: [0, 0, 0.3], R_Foot: [0, 0, 0.42], Spine1: [0.05, 0, 0], Spine2: [-0.05, 0, 0] };
  const RISE2 = { L_Arm: [0, -0.08, -0.12], R_Arm: [0, 0.03, -0.04], L_ForeArm: [0, 0, -0.43], R_ForeArm: [0, 0, -0.28], L_UpLeg: [0, -0.03, -0.12], R_UpLeg: [0, 0.01, -0.1],
    L_Leg: [0, 0, 0.15], R_Leg: [0, 0, 0.78], L_Foot: [0, 0, 0.07], R_Foot: [0, 0, 0.2], Neck: [-0.04, 0, 0], Head: [-0.06, 0, 0] };
  const riseY5N = t => 0.5 * (kf(t, [[EXP5 - 0.03, 0], [EXP5 + 0.3, 1, eo], [EXP5 + 0.85, 0, io]]) || 0);   /* kastet opp i smellet uten den gamle pusten (svevAdd har ellipsen) */
  const upN = t => { const u = seg(t, RUN6, HIT6); return 1.1 * (io(u) + 0.05 * sin(TAU * 2 * u) * sin(PI * u)); };   /* fase 2: stigningen i to bølger (alltid oppover) */
  const svevMake = (S, yR, t0) => { const LV = S.svK = GM('liv') ? 0 : 1, g = 1 + 1.2 * LV, fz = (a, b) => LV ? b : a, h = 1 / 60, v = t => vsat((yR(t + h) - yR(t - h)) / (2 * h)), ph = t => sin(TAU * t / SVT), pv = t => cos(TAU * t / SVT);   /* t0: fjærene starter der svevet starter (ellers regnes hele filmen på det første bildet) */
    S.rfN = X.follow(yR, { f: 1.5, z: 0.42, t0 });
    /* armene [L opp, L fram, R opp (−), R fram]: løftes med innpusten etter kroppen, driver hver sin vei, henger etter rotens fart */
    S.svA = X.follow(t => { const a = v(t), q = ph(t); return [fz(0.13, 0.26) * q + 0.1 * g * nzL(t, 31, fz(0.29, 0.17)) - 0.3 * a, 0.1 * g * nzL(t, 32, fz(0.27, 0.15)), -fz(0.11, 0.22) * q + 0.1 * g * nzL(t, 33, fz(0.31, 0.19)) + 0.3 * a, 0.1 * g * nzL(t, 34, fz(0.33, 0.14))]; }, { f: 0.55, z: 0.45, t0 });   /* sm29: større og langsommere ('gliv': v2) */
    S.svF = X.follow(t => S.svA(t), { f: 0.42, z: 0.5, t0 });   /* hendene etter armene (kjeden) */
    S.svE = t => [fz(0.14, 0.38) * nzL(t, 35, fz(0.34, 0.18)), fz(0.12, 0.34) * nzL(t, 36, fz(0.3, 0.16))];   /* albuene driver */
    /* beina [L lår, R lår, L kne, R kne]: kroppen stiger → beina henger etter (lårene bak, knærne strakere); føttene etter knærne (svT) */
    S.svL = X.follow(t => { const a = v(t), qv = pv(t); return [0.05 * qv + 0.08 * g * nzL(t, 41, fz(0.23, 0.17)) + 0.12 * a, 0.05 * qv + 0.08 * g * nzL(t, 42, fz(0.21, 0.15)) + 0.12 * a, -0.1 * g * qv + 0.12 * g * nzL(t, 43, fz(0.27, 0.19)) - 0.3 * a, -0.1 * g * qv + 0.12 * g * nzL(t, 44, fz(0.25, 0.18)) - 0.3 * a]; }, { f: 0.5, z: 0.45, t0 });
    S.svT = X.follow(t => { const L = S.svL(t); return [L[2], L[3]]; }, { f: 0.45, z: 0.5, t0 });
    S.svG = t => [0.06 * nzL(t, 51, 0.17), 0.1 * nzL(t, 52, 0.14)]; S.svN = X.follow(S.svG, { f: 0.55, z: 0.6, t0 }); };
  /* Livet i dette bildet med vekten w (ro = brølet, som tar armene): gir roten [x, y]. */
  const svevAdd = (S, D, t, w, ro, st) => { if (!(w > 0) || !S.svA) return [0, 0];
    const A = S.svA(t), Fh = S.svF(t), E = S.svE(t), L = S.svL(t), Tf = S.svT(t), G = S.svG(t), N = S.svN(t), ka = 1 - 0.6 * (ro || 0), c = TAU * t / SVT, q = sin(c);
    const B = [0.04 * nzL(t, 61, 0.13) + 0.02 * q, 0.08 * nzL(t, 62, 0.11), 0.055 * nzL(t, 63, 0.12)];   /* bekkenet (tyngdepunktet): fram/bak, drei, rull */
    if (st) { D.add({ L_Arm: [0, A[0] * ka, A[1] * ka], R_Arm: [0, A[2] * ka, A[3] * ka], L_ForeArm: [0, 1.1 * (Fh[0] - A[0]) * ka, E[0] * ka], R_ForeArm: [0, 1.1 * (Fh[2] - A[2]) * ka, E[1] * ka],
      Spine2: [-0.04 * q + 0.2 * N[0], 0, 0], Neck: [0.35 * N[0], 0.35 * N[1], 0], Head: [G[0] - 0.55 * N[0] + 0.03 * q, G[1] - 0.55 * N[1], 0] }, w); return [0, 0]; }   /* sm26: stående (etter landingen) */
    D.add({ L_Arm: [0, A[0] * ka, A[1] * ka], R_Arm: [0, A[2] * ka, A[3] * ka], L_ForeArm: [0, 1.1 * (Fh[0] - A[0]) * ka, E[0] * ka], R_ForeArm: [0, 1.1 * (Fh[2] - A[2]) * ka, E[1] * ka],
      L_UpLeg: [0, 0, L[0]], R_UpLeg: [0, 0, L[1]], L_Leg: [0, 0, L[2]], R_Leg: [0, 0, L[3]], L_Foot: [0, 0, 0.8 * (Tf[0] - L[2]) + 0.06 * q], R_Foot: [0, 0, 0.8 * (Tf[1] - L[3]) + 0.06 * q], BASE: B,
      Spine2: [-(S.svK ? 0.08 : 0.04) * q + 0.2 * N[0], 0.2 * N[1], 0], Neck: [0.35 * N[0], 0.35 * N[1], 0], Head: [G[0] - 0.55 * N[0] - 0.7 * B[0] + 0.03 * q, G[1] - 0.55 * N[1] - 0.6 * B[1], 0] }, w);
    return S.svK ? [0.05 * cos(c) * w, (0.11 * q + 0.025 * sin(TAU * t / 11 + 1.1)) * w] : [0.03 * cos(c) * w, (0.05 * q + 0.015 * sin(TAU * t / 11 + 1.1)) * w]; };   /* sm29: pusten synes (11 cm) */
  /* Vendingen mot venstre (KORT §7: arten står oppe til høyre i kampen og ser ned mot din Pokémon nede til venstre): hodet først, så kroppen. */
  const vend = (t, t0) => [io(seg(t, t0, t0 + 0.9)), io(seg(t, t0 + 0.2, t0 + 1.4))];
  /* sm7e: brølet i introen: hodet og brystet fra ett bilde før skriket (EXP5 + 0,1), helt ute på 0,2 s, holdet til etter skiltet, så ned til 0,3. */
  const roar7 = t => t < EXP5 + 0.07 ? 0 : kf(t, [[EXP5 + 0.07, 0], [EXP5 + 0.27, 1, eo], [NAME5 + 0.6, 1], [NAME5 + 1.6, 0.3, io]]);
  /* ---------- RETTINGEN ETTER KONTROLLEN (sm26–, retteagenten for Opus-delen mandag 1.12; kontroll_mandag.md må 1, 2 og 4; Jazz 1.12 kl. 16.3x og 18.2x) ----------
     Brølet med ansiktet mot linsa (KORT §4: «i brølet synes ansiktet, ikke bare haka»; Jazz: «Øynene må også åpnes i det han brøler»), ned på bakken mens skiltet står
     (Jazz: «Han kan fly sakte ned igjen mot bakken mens tittelen vises sånn at han står på bakken»), og blikket mot din Pokémon i stedet for den stive vendingen (Jazz: «veldig
     stiv når han snur seg rundt … ikke sikkert han trenger å snu sånn rundt til siden»). Nøklene (ordet gir v2 for den delen): 'gbrol' brølet med hodet kastet bakover (og
     nærbildet og klipp 7 i fase 2 som i v2), 'gland' svevet 0,35 m over øya uten landing (og kameraet som i v2), 'gsnu' den stive vendingen fra v2 (hele figuren 35°). */
  const BROL = () => !GM('brol'), LAND = () => !GM('land'), SNU = () => GM('snu');
  /* sm36–sm40 (retteagenten for Fable-delen): 'gglod', 'gkrys', 'gbunn', 'gtreff', 'gsky' gir det gamle for sin del */
  const GLOD = () => !GM('glod'), KRYS = () => !GM('krys') && !GM('hule'), BUNN = () => !GM('bunn') && !GM('ladfx'), TREFF = () => !GM('treff') && !GM('f2fx') && !GM('smell'), SKYN = () => !GM('sky');
  /* Slagene i Villain's Ascent (100 bpm: 0,6 s fra smellet): nedstigningen 33,41–35,21 (tærne i bakken på slaget), blikket mot din Pokémon fra 34,61. */
  const LD0 = EXP5 + 3 * 0.6, LD1 = EXP5 + 6 * 0.6, LDC = LD1 - 0.03, GZ0 = EXP5 + 5 * 0.6, HVR = 1.0, HVG = 0.06;
  const TOES = ['L_Toe1_end', 'L_Toe2_end', 'L_Toe3_end', 'R_Toe1_end', 'R_Toe2_end', 'R_Toe3_end'];
  /* Halen når han står: ned fra hoftene og ut langs bakken, krummet mot hans venstre (målt i hvilestillingen: leddene 6–10 ligger 0,07–0,11 m over bakken). */
  const TSX = [0.05, 0.05, 0.08, 0.12, 0.14, 0.16, 0.18, 0.18, 0.16, 0.14], TSZ = [-0.5, -0.225, -0.15, 0, 0.32, 0.38, 0.25, 0.12, 0.1, 0.1], TAILS = tailP([TSX[0], 0, TSZ[0]], i => [TSX[i - 1], 0, TSZ[i - 1]]);
  /* Nedstigningen (vektløs, svevende.md 3: «båret eller vektløs, aldri blandet»): myk start og en liten fart igjen når tærne treffer (vekten), så holder bakken ham. */
  const dscK = (t, a, b) => { const u = c01((t - a) / (b - a)), s = u * u * (3 - 2 * u); return mix(s, u, 0.22); };
  /* SIKTET: ansiktets retning er snittet av øyeåpningenes normaler (S.eyN, i verden etter D.apply; i hvile 12° ned fra vannrett). Hodet dreies mot målet om sine egne
     akser (målt 1.12: modellens Head x dreier om forelderens x, loddrett når nakken står; Head y nikker om aksen den står i etter dreien). Gir [nikk, drei] (Head, AKS). */
  const rotA = (v, k, a) => { const c = cos(a), s = sin(a), d = dot3(k, v), x = crs(k, v); return [0, 1, 2].map(i => v[i] * c + x[i] * s + k[i] * d * (1 - c)); };
  const angAb = (n, d, k) => { const np = [0, 1, 2].map(i => n[i] - k[i] * dot3(n, k)), dp = [0, 1, 2].map(i => d[i] - k[i] * dot3(d, k)); return Math.atan2(dot3(k, crs(np, dp)), dot3(np, dp)); };
  const faceDir = (S, D) => { const E = S.eyN; if (!E || !E.L.length) return null; const T = S.T, M = S.aM || (S.aM = new T.Matrix4()), V = S.aV || (S.aV = new T.Vector3()), n = [0, 0, 0], c = [0, 0, 0];
    for (const e of E.L) { const q = e.m, sk = q.skeleton; M.multiplyMatrices(q.matrixWorld, q.bindMatrixInverse).multiply(sk.bones[e.bi].matrixWorld).multiply(sk.boneInverses[e.bi]).multiply(q.bindMatrix);
      const a = V.copy(e.p[0]).applyMatrix4(M).toArray(), b = V.copy(e.p[3]).applyMatrix4(M).toArray(), d = V3n([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); for (let i = 0; i < 3; i++) { n[i] += d[i]; c[i] += a[i] / E.L.length; } }
    return { n: V3n(n), c }; };
  /* Målet: linsa (cam), og mot din Pokémon nede til venstre i bildet (gz = 1) dreies retningen 18° om loddlinja (mot venstre i bildet) og 9° ned. */
  const gazeP = (c, cam, gz) => { const d = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]], L = Math.hypot(...d); let v = rotA(V3n(d), [0, 1, 0], -0.32 * gz); v = rotA(v, V3n(crs([0, 1, 0], v)), 0.16 * gz); return [c[0] + v[0] * L, c[1] + v[1] * L, c[2] + v[2] * L]; };
  const aimHead = (S, D, cam, gz, w, L) => { if (!(w > 0.001)) return [0, 0]; const f = faceDir(S, D), hb = D.bones.Head; if (!f || !hb || !hb.parent) return [0, 0];
    const T = S.T, q = S.aQ || (S.aQ = new T.Quaternion()); hb.parent.getWorldQuaternion(q); const ax = v => V3n(new T.Vector3(v[0], v[1], v[2]).applyQuaternion(q).toArray()), p = gazeP(f.c, cam, gz);
    const d = V3n([p[0] - f.c[0], p[1] - f.c[1], p[2] - f.c[2]]), a = hb.rotation.x, kx = ax([1, 0, 0]), ky = ax([0, cos(a), sin(a)]), tx = angAb(f.n, d, kx), ty = angAb(rotA(f.n, kx, tx), d, rotA(ky, kx, tx));
    const sl = v => v / Math.sqrt(1 + (v / (L || 1.1)) ** 2); return [sl(ty) * w, sl(tx) * w]; };
  /* Kameraet i siste klipp av introen: som v2 i smellet, så opp med ham i brølet, og fra 33,2 et fast bilde (en langsom drift: fartøyet i rommet) der føttene lander
     over skiltets kant (y rundt 260 av 384) med øyas topp som en flate bak dem, så hele nedstigningen synes (rundt 70 px). Gir [x, y, z, mx, my, mz, fov]. */
  const kam4 = (S, t) => { const k = io(c01((t - COS5) / (PUSH5 - COS5))), pz = BEV() && S.jf && GM('ladn') ? 1 - 0.05 * S.jf[0](t) : 1;   /* sm13: linsa står ('gladn': v1) */ K.cam(mix(0.9, 0.6, k), mix(0.8, 0.9, k), mix(9.0, 8.0, k), 0, 2.05, 0, 42 * pz);   /* sm7f: linsa dytter inn med kastet */
    S.post.sh = NOVA5.reduce((s, q) => s + X.hk(S, t, q.t, 0.5, (LFX() ? 0.2 : 0.45) * q.app * (1 - q.di), 'e'), 0); };
  const cam6 = (t, u) => { const r = eo(seg(t, UP6[0], UP6[1] + 0.3)); if (!LAND()) return [mix(0.6, 0.4, u), mix(0.55, 0.85, r), mix(6.0, 5.4, io(u)), -0.1, mix(1.25, 1.95, r), 0, 50];
    const a = io(seg(t, EXP5 + 0.25, EXP5 + 1.6)), dr = seg(t, EXP5 + 1.6, LEN5 + 6);
    return [mix(0.6, 0.38, a) - 0.06 * dr, mix(mix(0.55, 0.85, r), 1.35, a), mix(6.0, 6.5, a) - 0.15 * dr, -0.1, mix(mix(1.25, 1.95, r), 1.1, a), 0, mix(50, 48, a)]; };
  /* =====================================================================================================================================================
     GRAFIKKEN (Fable-delen mandag 1.12, sm18–; work/raids3d/shadow-mewtwo/mandag.md «Fable-delen»). Jazz 1.12: «heller vise med farger og effekter» og
     «Kan man ikke få gjort det mer volsomt?». Det nye er standard; nøklene i G3D.alt[150] gir det gamle for sin del: 'gladfx' (ladningene), 'gsmell' (smellet),
     'ghule' (hula og nærbildet), 'gf2fx' (fase 2), 'garena' (kamparenaen i 2D som før).
     ===================================================================================================================================================== */
  const LFX = () => !GM('ladfx'), need = (s, a, b) => { if (s.indexOf(a) < 0) throw new Error('c3/150: mangler ' + a.slice(0, 40)); return s.replace(a, b); };
  /* BAKKEN OG SJØEN (RF2, LF2): speilingen av skiva rundt hullet (uHd = retningen, uHq = [vinkelradius, mating, ring, på]) i svart, våt stein og i vannet, lyspølen
     under ham (uPl = [x, z, radius, styrke]) og sprekkene av korrupsjon (uCk = [x, z, frontens radius, styrke]; Voronoi-kanter, fronten med tunger og hvit i kanten). */
  const GRF = `uniform vec4 uCk, uPl, uHq, uSh; uniform vec3 uCkC, uHd; uniform float uCv, uCkF;
vec3 holeRefl(vec3 w, vec3 Nw, float rough){ vec3 V = normalize(cameraPosition - w), Rf = reflect(-V, Nw); float an = acos(clamp(dot(Rf, uHd), -1., 1.)), Rr = max(uHq.x, .006);
  float ring = exp(-pow((an - Rr * 1.22) / (Rr * .32 + rough), 2.)), glow = exp(-an * an / (Rr * Rr * 3. + rough * rough * 4.)), fr = .05 + .95 * pow(1. - max(dot(V, Nw), 0.), 3.);
  return (vec3(1., .46, .13) * (ring * (.22 + .6 * uHq.y) + glow * .07 * (.4 + uHq.y)) + vec3(1., .88, .7) * ring * ring * uHq.z * .35) * fr * uHq.w; }
`;
  const RF2 = need(need(RF, 'uniform float uNeg, uUp, uTop, uDark, uPool;', 'uniform float uNeg, uUp, uTop, uDark, uPool;\n' + GRF),
    'c *= 1. - uDark; gl_FragColor', `c *= 1. - uDark;
  { float top = step(.8, N.y), dp = length(vW.xz - uPl.xy), pl = uPl.w / (1. + dp * dp / (uPl.z * uPl.z)), gr = dot(b, vec3(.34)) * 2.6 + .05;
    c += vec3(1., .44, .13) * gr * pl * (.3 + .7 * top);
    float wet = smoothstep(.38, .62, fbm(vW.xz * .9 + 11.)); vec3 Nw = normalize(vec3((fbm(vW.xz * 2.3) - .5) * .3, 1., (fbm(vW.xz * 2.3 + 5.3) - .5) * .3)); c += holeRefl(vW, Nw, .03) * top * (.12 + .88 * wet);   /* våt stein i flekker: speilingen er brutt opp */
    float dc = length(vW.xz - uCk.xy) + (vn(vW.xz * 1.2) - .5) * 1.7 + (vn(vW.xz * 4.1 + 2.) - .5) * .5; vec3 vv = voro(vW.xz * 1.05 + vec2(fbm(vW.xz * .7), fbm(vW.xz * .7 + 3.)) * 1.5); float e = vv.y - vv.x;
    float on = step(dc, uCk.z) * top * step(.12, vv.z), fresh = 1. - smoothstep(0., .8, uCk.z - dc), ln = (1. - smoothstep(.018, .05, e)) * on, hl = (1. - smoothstep(.03, .26, e)) * on;
    float fo = 1.; if (uCkF > 0.) { float dd = length(vW.xz - uCk.xy) / uCkF; fo = exp(-dd * dd); c *= 1. - .45 * ln * (1. - fo); hl *= fo; ln *= fo; }   /* runde 8.12: lyset bare nær ham, sprekkene lenger ut er mørke */
    c += uCkC * hl * (.22 + .5 * fresh) * uCk.w; c = mix(c, mix(uCkC, vec3(1., .95, .82), max(fresh, .25 * uCk.w)) * (.55 + .9 * min(uCk.w, 1.3)), ln * min(1., .4 + uCk.w));
    if (uCv > 0.) { float r2 = length(vW.xz), rg = exp(-pow((r2 - 6.7) / 1.25, 2.)), sv = vW.xz.x - uSh.x, sw = vW.xz.y - uSh.y;
      c *= 1. - uCv * top * .5 * smoothstep(2.2, 6., r2) * (1. - rg); c += uUpC * uCv * top * rg * (.3 + .7 * fbm(vW.xz * .9 + 2.)) * .8;
      c *= 1. - .62 * uSh.w * exp(-(sv * sv + sw * sw) / (uSh.z * uSh.z)) * top; } }
  gl_FragColor`);
  const LF2 = need(need(LF, 'uniform vec3 uC1, uC2, uN1, uN2, uO;', 'uniform vec3 uC1, uC2, uN1, uN2, uO;\n' + GRF),
    'c *= 1. - uDark; gl_FragColor', `c *= 1. - uDark;
  { vec2 rp = vec2(fbm(vW.xz * .5 + uTime * .05), fbm(vW.xz * .5 + 7. - uTime * .04)) - .5; c += holeRefl(vW, normalize(vec3(rp.x * .16, 1., rp.y * .16)), .03) * (.7 + .5 * rip); }
  gl_FragColor`);
  const gndU = T => ({ uCk: K.uv(new T.Vector4(0, 0, 0, 0)), uPl: K.uv(new T.Vector4(0, 0, 2, 0)), uHq: K.uv(new T.Vector4(0, 0, 0, 0)), uCkC: K.uv(K.u3('#ff8a2a')), uHd: K.uv(new T.Vector3(HD[0], HD[1], HD[2])), uSh: K.uv(new T.Vector4(0, 0, 1, 0)), uCv: K.uv(0), uCkF: K.uv(0) });
  /* o = { ck: [x, z, radius, styrke], pl: [x, z, radius, styrke], hq: [R, mating, ring, på], ckf: hvor langt ut fra ck sprekkene lyser (m; 0 = hele radiusen, som før) } */
  const gndSet = (S, o) => { for (const m of [S.cv.isl, S.cv.lake]) { const u = m.material.uniforms; if (!u.uHq) continue; if (u.uCk && o.ck) u.uCk.value.set(o.ck[0], o.ck[1], o.ck[2], o.ck[3]); if (u.uCkF) u.uCkF.value = DK('nett') ? 0 : o.ckf || 0; if (u.uPl && o.pl) u.uPl.value.set(o.pl[0], o.pl[1], o.pl[2], o.pl[3]);
      u.uHq.value.set(o.hq[0], o.hq[1], o.hq[2], o.hq[3]); } };
  /* KORRUPSJONEN I KROPPEN (motorens sprekker i 3D, uK3): figurens egne mål skaleres (uOm) til rundt 10 enheter høy, så cellene, tungene i fronten og klumpene som
     vandrer får motorens størrelser. Utgangspunktet er brystet (VCH), hodet er fritt (uK3e: ansiktet er hellig, KORT §1). R = frontens radius, G = styrken (0–1). */
  const VSC = 0.05, VCH = [0.3, 7.05, 0.45], VRM = 11.5, VSUM = NOVA5.reduce((s, q) => s + q.app, 0);
  /* ÅRENE (runde 8.12, Opus; gjennomgang_8_12.md punkt 1; 'dcelle' = cellene fra v113–v114): tynne, greinede linjer som gullet på Elden Beast (fromsoft.md, `9`
     1:50–1:58; mork_energi.md 19–21) i stedet for motorens Voronoi-celler, som leste som et skall med lys i sprekkene. Linjene er nullpunktene til en glatt støy i et rom
     som er strukket ut fra hjertet (uCrackO): retningen fra hjertet bærer mønsteret og avstanden drar det bare litt, så linjene løper ut fra krystallen og langs armene,
     beina og halen, og blir flere utover. Stammene (n1), greinene (n2, bare nær en stamme, så de skiller lag med den og ender) og kvistene (n3, bare nær en grein), i hele
     piksler: avstanden til linja i bildets piksler er |n| / |∇n| (skjermens deriverte), så streken er like tynn nær og langt unna, og et nivå som ville stått tettere enn
     rundt fire piksler, faller bort (det vide bildet blir ikke en flate av linjer). De tre harde trinnene fra uK3 (streken, et indre og et ytre trinn som vokser med
     styrken), fronten fra hjertet med tunger, det hvite i fronten og klumpene som vandrer utover. Lagt til kroppens skyggelegger her i artens fil, som øynenes alfatest:
     motoren er urørt. uDv = (på, fronten R, styrken G, tungene), uDvA = (vinkeltetthet, økningen utover, driften, klumpenes fart), uDvB = (greinbåndet, kvistbåndet,
     greinenes styrke, hullene: stammene brytes der en langsom støy er under tallet, så ingen linje lukker seg til en celle). */
  const DK = w => ord('fm') || ord('gammel') || ord('d' + w);
  const DVF = `vec3 dvM3(vec3 x){ return x - floor(x * (1. / 289.)) * 289.; } vec4 dvM4(vec4 x){ return x - floor(x * (1. / 289.)) * 289.; } vec4 dvPm(vec4 x){ return dvM4((x * 34. + 10.) * x); }
float dvSN(vec3 v){ const vec2 C = vec2(1. / 6., 1. / 3.); const vec4 D = vec4(0., .5, 1., 2.);
  vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx), g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - D.yyy; i = dvM3(i);
  vec4 p = dvPm(dvPm(dvPm(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
  vec3 ns = .142857142857 * D.wyz - D.xzx; vec4 j = p - 49. * floor(p * ns.z * ns.z), x_ = floor(j * ns.z), y_ = floor(j - 7. * x_);
  vec4 x = x_ * ns.x + ns.yyyy, y = y_ * ns.x + ns.yyyy, h = 1. - abs(x) - abs(y), b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2. + 1., s1 = floor(b1) * 2. + 1., sh = -step(h, vec4(0.)), a0 = b0.xzyw + s0.xzyw * sh.xxyy, a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
  vec4 nm = 1.79284291400159 - .85373472095314 * vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)); p0 *= nm.x; p1 *= nm.y; p2 *= nm.z; p3 *= nm.w;
  vec4 m = max(.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m = m * m;
  return 105. * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3))); }
`;
  const DVB = `  if (uDv.x > 0.) { vec3 dv = vO - uCrackO; float rr = max(length(dv), 1e-3); vec3 un = dv / rr; float sR = uDvA.x + uDvA.y * rr;
    vec3 q = un * sR + vec3(.21, -.27, .15) * rr * uDvA.z;
    float n1 = dvSN(q), n2 = dvSN(q * 1.93 + vec3(4.1, 9.3, 2.7)), n3 = dvSN(q * 3.71 + vec3(8.2, 1.4, 6.6));
    float g1 = length(vec2(dFdx(n1), dFdy(n1))), g2 = length(vec2(dFdx(n2), dFdy(n2))), g3 = length(vec2(dFdx(n3), dFdy(n3)));
    float pxs = max(length(dFdx(vO)), length(dFdy(vO))), gm = .3 * pxs * sR / max(rr, .6);
    float e1 = abs(n1) / max(g1, gm), e2 = abs(n2) / max(g2, gm * 1.93), e3 = abs(n3) / max(g3, gm * 3.71);
    float lo2 = 1. - smoothstep(.07, .12, g2), lo3 = 1. - smoothstep(.06, .1, g3), lo1 = 1. - smoothstep(.12, .2, g1);
    float dfr = rr + dvSN(vO * .42 + 5.) * uDv.w * 1.2 + dvSN(vO * 1.3 + 3.) * uDv.w * .35, on = step(dfr, uDv.y) * fz * step(.95 + .3 * dvSN(un * 2.3 + 11.), rr), fresh = 1. - smoothstep(0., 1.2, uDv.y - dfr), G = uDv.z;
    float bl = smoothstep(.8, .96, fract(rr * .5 - uTime * uDvA.w + dvSN(un * 1.4 + 7.) * .8)) * on;
    float gp = step(uDvB.w, dvSN(q * .55 + vec3(13.1, 2.2, 7.4))); on *= mix(1., gp, step(1.4, rr));
    float k2 = step(abs(n1), uDvB.x) * lo2 * step(1.6, rr), k3 = step(abs(n2), uDvB.y) * step(abs(n1), uDvB.x * 1.8) * lo3 * step(2.4, rr);
    float l1 = step(e1, .6) * on, l2 = step(e2, .5) * k2 * on * (1. - l1), l3 = step(e3, .45) * k3 * on * (1. - l1) * (1. - l2);
    float h1 = step(e1, .6 + .5 * G * lo1) * on, h2 = max(step(e1, 1. + G * lo1), step(e2, .9 + .5 * G) * k2) * on;
    vec3 lc = mix(uCrackC, vec3(1., .97, .86), clamp(fresh * .95 + bl * .75, 0., 1.)), ci = mix(vec3(.8, .24, .04), vec3(1., .48, .08), G);
    col = mix(col, mix(vec3(.46, .1, .02), vec3(.8, .24, .04), G), h2 * (.45 + .35 * G));
    col = mix(col, ci, h1 * (.55 + .4 * G));
    col = mix(col, lc * (.95 + .4 * G), l1); col = mix(col, lc * (.95 + .4 * G) * uDvB.z, l2); col = mix(col, ci * .6, l3); }
`;
  const DVK0 = 'void main(){', DVK1 = 'float wb = floor(clamp(1. - (vW.y - uLavaY) / uWh, 0., 1.) * 2. + .8) / 2.;';
  /* Lappen på kroppens materialer (én gang per figur; finnes ikke ankrene, blir cellene stående). */
  const veinPatch = (T, m) => { const fs = m && m.fragmentShader; if (DK('celle') || !fs || fs.indexOf('uDv') >= 0 || fs.split(DVK0).length !== 2 || fs.split(DVK1).length !== 2) return false;
    m.fragmentShader = fs.replace(DVK0, 'uniform vec4 uDv, uDvA, uDvB;\n' + DVF + DVK0).replace(DVK1, DVB + '  ' + DVK1);
    Object.assign(m.uniforms, { uDv: K.uv(new T.Vector4(0, 0, 0, 0.5)), uDvA: K.uv(new T.Vector4(2.0, 0.05, 0.12, 0.45)), uDvB: K.uv(new T.Vector4(0.3, 0.22, 0.8, -0.22)) }); m.needsUpdate = true; return true; };
  const veinMake = S => { S.vnU = []; for (const n in S.D.mats) { if (!/body/.test(n)) continue; const u = S.D.mats[n].uniforms; if (!u || !u.uK3 || !u.uOm) continue;
      u.uOm.value.set(VSC, 0, 0, 0, VSC, 0, 0, 0, VSC); u.uCrackO.value.set(VCH[0], VCH[1], VCH[2]); u.uK3e.value.set(0, 9.0, 0.3, 1.65); u.uK3o.value.set(0, 0, 0, 1e3); veinPatch(S.T, S.D.mats[n]); S.vnU.push(u); } };
  const veinSet = (S, R, G, c) => { if (!S.vnU) return; const g = min(1, max(0, G)); for (const u of S.vnU) { u.uCrackC.value.setRGB(c[0], c[1], c[2]);
      if (u.uDv) { u.uK3.value.x = 0; u.uDv.value.set(R > 0.02 ? 1 : 0, R, g, 0.5); continue; }   /* årene ('dcelle': cellene) */
      u.uK3.value.set(R > 0.02 ? 1 : 0, 1.25, R, 0.5); u.uK3g.value.set(g, 0.5 + 0.5 * g, 0.9 + 1.0 * g, 0.5); } };
  /* Det han har tatt imot (0–1): hver ladning legger sin del til over 0,6 s; fronten går som roten av det (halve veien på en firedel). */
  const veinP5 = t => { let p = 0; for (const q of NOVA5) if (t > q.a) p += q.app * eo(c01((t - q.a) / 0.6)); return p / VSUM; };
  const mixC = (a, b, k) => { const A = hx(a), B = hx(b); return [mix(A[0], B[0], k), mix(A[1], B[1], k), mix(A[2], B[2], k)]; };
  /* STRØMMEN INN (S.pW og S.pK, satt etter kameraet): korn i stjernens farger i spiral langs strålen inn i brystet de siste 0,6 s før hver ankomst (blir oransje på
     veien), og mørke korn med oransje rand som suges inn fra rommet rundt hele tiden han lades (mørke synes bare foran noe som lyser: mork_energi.md 1). */
  const SAX = V3n([HD[0], HD[1] * 0.6 + 0.3, HD[2]]), SE1 = V3n(crs(SAX, [0, 1, 0])), SE2 = crs(SE1, SAX);
  const strm5 = (S, t) => { if (!LFX() || t < COS5 || t >= EXP5 + 0.05 || !S.D.root.visible) return; const c = chestW(S), pw = S.pW, pk = S.pK;
    for (const q of NOVA5) { const s = t - q.a; if (s < -0.62 || s > 0.06) continue; const n = floor(20 + 50 * min(1.2, q.app)), hc = HUEC[NHUE(q.i)];
      for (let i = 0; i < n; i++) { const b = 0.3 * rnd(i, 900 + q.i), ar = -0.08 + 0.12 * rnd(i, 904 + q.i), ph = rnd(i, 901 + q.i) * TAU, rr = 0.25 + 0.9 * rnd(i, 902 + q.i), c2 = hc[rnd(i, 903 + q.i) > 0.5 ? 0 : 1], sg = i % 2 ? 1 : -1;
        for (let j = 0; j < 3; j++) { const u = (s - 0.03 * j + 0.6 - b) / (0.6 - b + ar); if (u <= 0 || u >= 1) continue; const e = u * u, L = 9 * (1 - e), r = rr * (1 - e) ** 0.8 * (0.3 + 0.12 * L), an = ph + 7 * e * sg, cs = cos(an) * r, sn = sin(an) * r;
          const br = (0.5 + 0.5 * e) * [1, 0.5, 0.25][j] * min(1, u * 8), k = c01(e * 1.3);
          pw.put(c[0] + SAX[0] * L + SE1[0] * cs + SE2[0] * sn, c[1] + SAX[1] * L + SE1[1] * cs + SE2[1] * sn, c[2] - 0.2 + SAX[2] * L + SE1[2] * cs + SE2[2] * sn, mix(c2[0], 1, k) * br, mix(c2[1], 0.62, k) * br, mix(c2[2], 0.26, k) * br, rnd(i, 905) > 0.7 ? 3.4 : 2.4); } } }
    const pr = seg(t, ARR0, EXP5), on = seg(t, ARR0 - 0.4, ARR0 + 1.5);
    if (on > 0) for (let i = 0; i < 150; i++) { const Tp = 1.1 + 1.7 * rnd(i, 911), a0 = rnd(i, 913) * TAU, R0 = 2.2 + 4.2 * rnd(i, 914), y0 = 0.05 + 2.8 * rnd(i, 915) ** 1.5, sg = i % 2 ? 1 : -1;
      for (let j = 0; j < 3; j++) { const u = ((t - 0.04 * j) / Tp + rnd(i, 912)) % 1, e = u ** 1.7, a = a0 + 2.6 * e * sg, al = on * sin(PI * u) ** 0.6 * (0.3 + 0.7 * pr) * [0.9, 0.45, 0.2][j]; if (al < 0.03) continue;
        const R1 = R0 * (1 - e), k = e; pw.put(c[0] * e + cos(a) * R1, mix(y0, c[1], e), c[2] * e + sin(a) * R1, al * mix(0.75, 1, k), al * mix(0.2, 0.55, k), al * mix(0.05, 0.2, k), 1.7 + 1.4 * rnd(i, 916)); } }
    pw.end(); pk.end(); };
  /* ---------- HULA (sm21; 'ghule' = skissens) ---------- veggene med lyset fra sjøen (RF3), bakken i hula (uCv, uSh i RF2), støvet i lyssøylen og livet som forlater ham. */
  const HFX = () => !GM('hule') && NYG();
  const RF3 = need(RF, 'c = mix(c, b * 1.2, uTop * step(.8, N.y));', `c = mix(c, b * 1.2, uTop * step(.8, N.y));
  { float az = atan(vW.z, vW.x), ca = fbm(vec2(az * 6. + uTime * .07, vW.y * .35 - uTime * .11)), cb = fbm(vec2(az * 9. - uTime * .05, vW.y * .5 + uTime * .08));
    c += uUpC * uUp * smoothstep(.5, .8, 1. - abs(ca - cb) * 3.2) * .4 * (1. - smoothstep(1., 24., vW.y)) * (1. - uTop); c *= .84 + .16 * step(.45, fract(vW.y * .2 + n * 1.4)); }`);
  const hulaMake = (T, S) => {
    S.mote = K.pts(150, i => { const a = rnd(i, 981) * TAU, r = 3.4 * Math.sqrt(rnd(i, 982)); return { p: [cos(a) * r, 14 * rnd(i, 983), sin(a) * r], v: [0.08 * (rnd(i, 984) - 0.5), 0.1 + 0.16 * rnd(i, 985), 0.08 * (rnd(i, 986) - 0.5)], b: 14 * rnd(i, 987), l: 9 + 6 * rnd(i, 988), z: 0.03 + 0.05 * rnd(i, 989) }; },
      { t0: -20, loop: 1, add: 1, g: 0, drag: 0, px: 60, sway: 0.4, c: ['#eaf6ff', '#9fd8ff', '#3a8fd8'], fade: 0.5, a: 0.8 }); S.scene.add(S.mote);
    S.life = K.pts(110, i => { const a = rnd(i, 991) * TAU; return { p: [(rnd(i, 992) - 0.5) * 1.1, 0.15 + 0.7 * rnd(i, 993), 0.1 + 1.3 * rnd(i, 994)], v: [cos(a) * 0.25, 0.5 + 1.1 * rnd(i, 995), sin(a) * 0.25], b: 2.6 * rnd(i, 996), l: 1.6 + 1.8 * rnd(i, 997), z: 0.07 + 0.11 * rnd(i, 998) }; },
      { t0: BR0 - 0.4, add: 1, g: -0.3, drag: 0.5, px: 130, sway: 0.8, c: ['#f4e6ff', '#b884ff', '#5a2aa8'], fade: 0.6 }); S.scene.add(S.life); };
  /* ---------- SMELLET (sm19; 'gsmell' = skissens 2D-lyn og glitchen) ---------- */
  const SFX = () => !GM('smell'), F2X = () => !GM('f2fx'), NYG = () => !(ord('fm') || ord('gammel'));
  /* Riftene: ni hovedlinjer ut fra ham, i piksler rundt brystet (512 × 384), med greiner fra det tredje leddet og utover. Faste: de tegnes aldri om. */
  const RIFT = Array.from({ length: 9 }, (_, i) => { const a0 = (i + 0.6 * rnd(i, 951)) / 9 * TAU + 0.35; let a = a0, p = [cos(a0) * 58, sin(a0) * 47];   /* de starter utenfor ham: han synes i reisingen og brølet */ const pts = [p], br = [];
    for (let j = 1; j <= 12; j++) { a = a0 + (a - a0) * 0.6 + (rnd(i * 13 + j, 952) - 0.5) * (0.5 + 0.05 * j); const L = 20 + 22 * rnd(i * 13 + j, 953) + 2.5 * j; p = [p[0] + cos(a) * L, p[1] + sin(a) * L * 0.82]; pts.push(p);
      if (j >= 3 && rnd(i * 13 + j, 954) > 0.45) { let b = a + (rnd(i * 13 + j, 955) > 0.5 ? 1 : -1) * (0.4 + 0.5 * rnd(i * 13 + j, 956)), q = p; const bp = [q];
        for (let m = 1; m <= 4; m++) { b += (rnd(i * 31 + j * 5 + m, 957) - 0.5) * 0.7; const Lb = 13 + 16 * rnd(i * 31 + j * 5 + m, 958); q = [q[0] + cos(b) * Lb, q[1] + sin(b) * Lb * 0.82]; bp.push(q); } br.push(bp); } }
    return { pts, br, re: i % 3 === 0 }; });
  const rifts = (g, cx, cy, s, sc) => { if (s < 0 || s > 1.7) return; const first = Math.exp(-s * 2.6), re = 0.55 * hit(s, 0.24, 0.16) + 0.4 * hit(s, 0.53, 0.18), aD = 1 - seg(s, 0.3, 1.05), hot = Math.exp(-s * 11);
    const path = P => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); };
    g.save(); g.translate(cx, cy); g.scale(sc, sc); g.lineJoin = 'round'; g.lineCap = 'round';
    for (const q of RIFT) { const aR = first + (q.re ? re : 0);
      if (aR > 0.02) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,112,34,${min(1, 0.6 * aR)})`; g.lineWidth = 9; path(q.pts); g.stroke(); g.strokeStyle = `rgba(255,196,128,${min(1, 0.9 * aR)})`; g.lineWidth = 5.4; path(q.pts); g.stroke();
        if (first > 0.05) { g.strokeStyle = `rgba(255,120,40,${0.5 * first})`; g.lineWidth = 5; for (const b of q.br) { path(b); g.stroke(); } g.strokeStyle = `rgba(255,200,140,${0.8 * first})`; g.lineWidth = 3; for (const b of q.br) { path(b); g.stroke(); } } }
      if (aD > 0.01) { g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(5,2,3,${0.96 * aD})`; g.lineWidth = 3.2; path(q.pts); g.stroke(); g.lineWidth = 1.5; for (const b of q.br) { path(b); g.stroke(); } }
      if (hot > 0.05) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,246,228,${hot})`; g.lineWidth = 1.2; path(q.pts); g.stroke(); } }
    g.restore(); };
  /* r2 (11.12, gjennomgangen punkt 1 og funn 8: «lynet er glatte, jevntykke rør … regnbuekant … runde, myke kuler»): riftene som SPREKKER. Hver hovedlinje er en kile som er
     bredest ved ham og hårfin ytterst, med mørk kjerne og en tynn, het kant som slukner; greinene er tynne kiler. De kommer på ett bilde, står i rommet (festet i et punkt i
     verden, ikke i brystet hans) og blir stående gjennom navnet: himmelen er sprukket. 'gr2smell': rørene, klumpene og fargesplitten som før. */
  const R2S = () => !GM('r2smell');
  /* DEL TO av runden (11.12 natt) er IKKE sett av Jazz: han godkjente utgaven med r2kropp, r2pose og r2smell («shadow mewtwo er godkjent»), og den er standard. Det som kom etterpå,
     ligger bak ordet r2b i G3D.alt[150] (alt på én gang), eller hver for seg: r2kam, r2glass, r2krys, r2royk. Uten ordene er alt som i den godkjente, bortsett fra
     rettingen av piggen som dekket hele bildet i ti bilder i fase 2 (r2pigg): den er standard, og 'gr2pigg' gir feilen tilbake. */
  const N2 = w => !(ord('fm') || ord('gammel')) && (ord('r2b') || ord('r2' + w));
  const kile = (P, w0, w1) => { const n = P.length, L = [], Rr = []; for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = 0.5 * (w1 + (w0 - w1) * Math.pow(1 - i / (n - 1), 1.35));
      L.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); Rr.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); } return L.concat(Rr.reverse()); };
  const RIFT2 = RIFT.map(q => ({ m: kile(q.pts, q.re ? 7.2 : 5.2, 0.3), b: q.br.map(b => kile(b, 1.9, 0.25)) }));
  const rifts2 = (g, cx, cy, s, sc, am) => { if (s < 0 || am <= 0.005) return; const hot = 0.55 * Math.exp(-s * 3.2), edge = 0.25 + 0.75 * Math.exp(-s * 1.3), aD = (s < 0.9 ? 1 : mix(1, 0.6, io(seg(s, 0.9, 3.4)))) * am;
    const poly = P => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
    g.save(); g.translate(cx, cy); g.scale(sc, sc); g.lineJoin = 'miter';
    for (const q of RIFT2) { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(4,2,3,${0.96 * aD})`; poly(q.m); g.fill(); for (const b of q.b) { poly(b); g.fill(); }
      g.globalCompositeOperation = 'lighter';
      if (hot > 0.03) { g.strokeStyle = `rgba(255,128,44,${0.55 * hot})`; g.lineWidth = 2.6; poly(q.m); g.stroke(); }
      g.strokeStyle = `rgba(255,206,150,${0.62 * edge * aD})`; g.lineWidth = 0.7; poly(q.m); g.stroke(); if (edge > 0.5) { g.strokeStyle = `rgba(255,170,96,${0.5 * (edge - 0.5) * 2})`; g.lineWidth = 0.5; for (const b of q.b) { poly(b); g.stroke(); } } }
    g.restore(); };
  /* Smellet i 2D oppå: klumpene som før (utbrudd er klumper, ikke en hvit ball), riftene i stedet for lynene; røyken er bare i 3D (2D-røyken la seg som en mørk dott over ham). s = sekunder siden slaget. */
  const boomN = (g, S, s, hul) => { if (s < 0 || s > (R2S() ? 9 : 4)) return; const c = K.proj(...chestW(S));
    if (R2S()) { const f = hul ? c : K.proj(0, 1.62, 0.15); if (!(f.z < 1)) return; const sc = hul ? 1.5 : 1.15;   /* r2: bare sprekkene, festet i rommet der smellet var */
      if (hul || s < 0.7) { rifts2(g, f.x, f.y, s, sc, 1); return; }
      /* etter smellet: himmelen blir stående sprukket, og over gulvet toner sprekkene ut (horisonten: et punkt langt ute på bakken) */
      const cp = K.camPos(), h = K.proj(-cp.x * 60, 0, -cp.z * 60), yh = h.z < 1 ? h.y : 192, fl = 1 - io(seg(s, 0.7, 1.8));
      g.save(); g.beginPath(); g.rect(0, 0, 512, yh); g.clip(); rifts2(g, f.x, f.y, s, sc, 1); g.restore();
      if (fl > 0.005) { g.save(); g.beginPath(); g.rect(0, yh, 512, 384 - yh); g.clip(); rifts2(g, f.x, f.y, s, sc, fl); g.restore(); } return; }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of BOOM) { const u = s - q.d; if (u < 0 || u > 1.4) continue; const k = u / 1.4, e = 1 - (1 - k) ** 2, x = c.x + cos(q.a) * q.v * e * 1.25, y = c.y + sin(q.a) * q.v * e * 0.8, r = q.r * (0.5 + 1.3 * k), a = (1 - k) ** 1.5 * (hul ? 0.7 * c01((Math.hypot(x - c.x, (y - c.y) * 0.7) - 48) / 70) : 1); if (a < 0.01) continue;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,224,170,${0.85 * a})`); gr.addColorStop(0.4, `rgba(255,112,34,${0.6 * a})`); gr.addColorStop(1, 'rgba(150,34,8,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.restore(); rifts(g, c.x, c.y, s, hul ? 1.5 : 1.15); };
  /* Smellet i etterbehandlingen: suget inn (klem), to trykkbølger, strålene fra brystet og fargesplitten i slaget. */
  const boomPost = (S, t, t0, P, rk) => { const s = t - t0; if (s < -0.5 || s > 2.4) return; const c = K.proj(...chestW(S)); if (c.z >= 1) return;
    if (s < 0) { P.bulge = { x: c.x, y: c.y, r: 240, a: -0.24 * seg(s, -0.45, -0.02) ** 2 }; return; }
    P.fl *= R2S() ? 0.2 : 0.5;   /* blinket halvert: lyset i smellet er strålene, klumpene og riftene (blinket alene ga et blink til per felt); r2: enda lavere, så første bilde ikke er lysere enn det tredje (et blink mindre per felt) */
    const sk = P.shock || (P.shock = []); sk.unshift({ x: c.x, y: c.y, r: 14 + 600 * (1 - Math.exp(-s * 2.4)), w: 36, a: 38 * Math.exp(-s * 2.2) });
    P.rays = { x: c.x, y: c.y, a: 0.8 * (rk == null ? 1 : rk) * Math.exp(-s * 1.5), len: 0.92 };   /* fra slaget og jevnt ned: en rampe etter blinket ga et blink til per felt */
    if (!R2S()) P.rgb = max(P.rgb || 0, 8 * hit(t, t0, 0.13)); };   /* r2: ingen regnbuekant i slaget */
  /* Smellet i 3D: glør i to bestander (raske og de som blir hengende), aske som stiger, og svarte glasskår fra bakken rundt ham (lag 1, i figurens piksler). */
  const burstN = (S, t0, y) => { const dir = i => { const a = rnd(i, 701) * TAU, e = -0.2 + 1.35 * rnd(i, 702), c = cos(e); return [cos(a) * c, sin(e), sin(a) * c]; };
    S.scene.add(K.pts(420, i => { const d = dir(i), v = 5 + 24 * rnd(i, 703) ** 1.6; return { p: [d[0] * 0.3, y + d[1] * 0.3, d[2] * 0.3], v: [d[0] * v, d[1] * v + 2.5, d[2] * v], b: 0.08 * rnd(i, 704), l: 0.7 + 2.2 * rnd(i, 705), z: 0.08 + 0.24 * rnd(i, 706) ** 2 }; },
      { t0, add: 1, g: 4, drag: 1.5, px: 80, c: ['#fff4dc', '#ff9a3c', '#a82408'], fade: 0.7 }));
    S.scene.add(K.pts(150, i => { const d = dir(i + 900), v = 1 + 5 * rnd(i, 713); return { p: [d[0] * 1.2, y * 0.6 + d[1] * 0.8, d[2] * 1.2], v: [d[0] * v, 0.5 + 1.6 * rnd(i, 714), d[2] * v], b: 0.1 + 0.5 * rnd(i, 715), l: 2.5 + 3.5 * rnd(i, 716), z: 0.05 + 0.1 * rnd(i, 717) }; },
      { t0, add: 1, g: -0.5, drag: 1.1, px: 70, sway: 0.6, c: ['#ffd9a0', '#ff7a24', '#7a1404'], fade: 0.8 }));
    S.scene.add(K.pts(30, i => { const d = dir(i + 400), v = 1.5 + 5 * rnd(i, 707); if (N2('royk') && d[2] > -0.1) d[2] = -0.1 - 0.9 * abs(d[2]);   /* r2 (gjennomgangen punkt 9): den mørke røyken går bakover og til sidene, aldri mot kameraet (en dott i linsa svartet ut 3D-bildet i ti bilder i fase 2, 14,57–14,87 s). Bak 'r2royk' eller 'r2b'; standard: som før */ return { p: [d[0] * 0.6, y + d[1] * 0.4, d[2] * 0.6], v: [d[0] * v, abs(d[1]) * v * 0.6 + 0.8, d[2] * v], b: 0.05 + 0.3 * rnd(i, 708), l: 1.8 + 2 * rnd(i, 709), z: 0.6 + 0.9 * rnd(i, 710) }; },
      { t0, g: -0.7, drag: 1.4, px: 220, sz0: 0.5, sz1: 2.4, c: ['#3a180a', '#180a06', '#060303'], fade: 0.5, a: 0.5 }));
    S.shd = K.shards(52, i => { const a = PI * (0.92 + 1.16 * rnd(i, 721)), r = 0.9 + 2.2 * rnd(i, 722), v = 3.5 + 8 * rnd(i, 723);   /* bakover og til sidene: et skår forbi linsa er et blink (hasj.js --blink) */ return { p: [cos(a) * r, 0.05, sin(a) * r], v: [cos(a) * v, 5 + 9 * rnd(i, 724), sin(a) * v], r: [3 + 6 * rnd(i, 725), 2 + 5 * rnd(i, 726), 4 * rnd(i, 727)], s: rnd(i, 728), b: 0.06 * rnd(i, 729), l: 3.2, z: 0.08 + 0.2 * rnd(i, 730) ** 1.5 }; },
      { c: '#1a1216', grey: 0.2, em: 0, seed: 21, sy: 0.3 }); S.shd.visible = false; S.scene.add(S.shd); S.shdT = t0; };
  /* r2 (11.12, gjennomgangen punkt 1 og funn 3: «skårene er noen få mørke flak … ingenting har mørk kjerne, form eller forløp»): GLASSET i smellet. Gulvet rundt ham brekker opp i en
     ring: tre plater, 25 middels skår og resten flis (bitstørrelsene følger en potenslov: mange små, og det meste av massen i de største). De ligger flatt i første bilde, løftes
     og vipper, og blir HENGENDE (kraften er psykisk), mens flisene faller. Svart glass speiler nesten ingenting rett forfra og mye i flat vinkel (Schlick), så hver bit er svart
     til en kant vender mot ringen: da går en hard, oransjehvit strek langs den. De store går bak og til sidene (et stort skår forbi linsa er et blink). Skallet: en boble som
     vokser fra ham med mørkt innenfor en tynn, het kant, og er borte før den når kameraet. Bak 'r2glass' eller 'r2b'; standard: de 52 flakene som før. */
  const R2G = () => N2('glass'), GN = 300;
  const GLS = Array.from({ length: GN }, (_, i) => { const big = i < 3, mid = !big && i < 28, sz = big ? 1.05 - 0.2 * i : mid ? 0.1 + 0.42 * Math.pow(i - 2, -0.45) : 0.035 + 0.1 * rnd(i, 1203) ** 2;
    const a = big || mid ? PI * (0.95 + 1.1 * rnd(i, 1201)) : TAU * rnd(i, 1201), r0 = big ? 1.6 + 0.9 * i : mid ? 1.0 + 2.6 * rnd(i, 1202) : 0.5 + 3.2 * rnd(i, 1202);
    return { sz, a, r0, big, hang: big || mid || rnd(i, 1211) > 0.55, v: big ? 2.2 + rnd(i, 1204) : mid ? 2.5 + 4.5 * rnd(i, 1204) : 4 + 13 * rnd(i, 1204) ** 1.5, up: big ? 2.4 + 0.8 * rnd(i, 1205) : mid ? 2.5 + 4 * rnd(i, 1205) : 1.5 + 9 * rnd(i, 1205),
      d: big ? 2.6 : mid ? 2.2 : 1.6 + 1.4 * rnd(i, 1206), b: 0.05 * r0 / 3.5, rx: (rnd(i, 1207) - 0.5) * (big ? 0.5 : 2.4), rz: (rnd(i, 1208) - 0.5) * (big ? 0.4 : 2.4), ry: rnd(i, 1209) * TAU, w: 0.2 + 0.5 * rnd(i, 1210) }; });
  const glassMake = (S, t0) => { const T = S.T, geo = new T.TetrahedronGeometry(1, 0); geo.scale(1, 0.07, 0.85);
    const mat = K.shader(`varying vec3 vW; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vW; uniform vec3 uHd, uCh, uHot; uniform float uId, uK;
  void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N;
    float f = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.); vec3 R = reflect(-V, N); float sh = pow(max(dot(R, uHd), 0.), 7.), sc = pow(max(dot(R, normalize(uCh - vW)), 0.), 8.);
    gl_FragColor = vec4(vec3(.028, .016, .02) + uHot * (f * (.35 + 2.4 * sh) + .9 * sh + .5 * sc * uK), uId / 255.); }`,
      { uHd: K.uv(new T.Vector3(HD[0], HD[1], HD[2])), uCh: K.uv(new T.Vector3(0, 1.6, 0.2)), uHot: K.uv(K.u3('#ffb468')), uK: K.uv(0), uId: K.uv(203) }, { side: T.DoubleSide });
    const m = new T.InstancedMesh(geo, mat, GN); m.frustumCulled = false; m.layers.set(1); m.visible = false; S.scene.add(m); S.gls = m; S.glsT = t0; S.glsO = new T.Object3D();
    const sh = new T.Mesh(new T.SphereGeometry(1, 40, 24), K.shader(`varying vec3 vN, vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `varying vec3 vN, vW; uniform float uA; uniform vec3 uC2; void main(){ float e = 1. - abs(dot(normalize(vN), normalize(cameraPosition - vW))), rim = pow(e, 9.), core = pow(e, 1.5);
    gl_FragColor = vec4(mix(vec3(.02, .008, .006), uC2, rim), uA * max(rim, .42 * core)); }`, { uA: K.uv(0), uC2: K.uv(K.u3('#ffe2b8')) }, { transparent: true, depthWrite: false, side: T.FrontSide }));
    sh.frustumCulled = false; sh.visible = false; S.scene.add(sh); S.glsS = sh; };
  const glassSet = (S, t, y0) => { const m = S.gls; if (!m) return; const s = t - S.glsT; m.visible = s >= 0; S.glsS.visible = s > 0 && s < 0.46; if (!m.visible) return; const o = S.glsO;
    m.material.uniforms.uK.value = Math.exp(-s * 1.6); if (S.D) { const c = chestW(S); m.material.uniforms.uCh.value.set(c[0], c[1], c[2]); }
    if (S.glsS.visible) { S.glsS.position.set(0, y0, 0.1); S.glsS.scale.setScalar(0.5 + 9 * Math.pow(s, 0.6)); S.glsS.material.uniforms.uA.value = 0.9 * (1 - seg(s, 0.24, 0.46)); }
    GLS.forEach((q, i) => { const a = s - q.b; let sc = q.sz; if (a < 0) { o.position.set(cos(q.a) * q.r0, 0.02, sin(q.a) * q.r0); o.rotation.set(0, q.ry, 0); }
      else { const e = (1 - Math.exp(-q.d * a)) / q.d, r = q.r0 + q.v * e, k = 1 - Math.exp(-2.5 * a); let y = q.hang ? 0.03 + q.up * e + 0.05 * sin(q.w * t + i) * k : 0.03 + q.up * a - 3 * a * a; if (y < 0.02) sc = 0;
        o.position.set(cos(q.a) * r, max(y, 0.02), sin(q.a) * r); o.rotation.set(q.rx * k + 0.12 * q.w * a, q.ry + 0.3 * q.rz * a, q.rz * k + 0.1 * q.w * a); }
      o.scale.setScalar(max(sc, 1e-6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
  const CRK6 = Array.from({ length: 12 }, (_, i) => { const a = (i / 12 + 0.08 * rnd(i, 401)) * TAU, L = 0.35 + 0.75 * rnd(i, 402), pts = [[0, 0]];
    let x = 0, z = 0, d = a; for (let j = 1; j <= 4; j++) { d += (rnd(i * 7 + j, 403) - 0.5) * 0.9; x += cos(d) * L / 4; z += sin(d) * L / 4 * 0.8; pts.push([x, z]); } return pts; });
  const cracks6 = (g, S, t) => { if (!S.hand) return; const G = S.G || 0, ex = t >= EXP5, k = ex ? 0.9 * (1 - seg(t, EXP5 + 0.3, EXP5 + 2.0)) : min(0.55, 0.32 * G); if (k <= 0.01) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const c of CRK6) { const P = c.map(([x, z]) => K.proj(S.hand[0] + x, 0.02, S.hand[2] + z)); if (P.some(q => q.z > 1)) continue;
      for (const [w, col] of [[3.2, `rgba(255,110,30,${0.35 * k})`], [1.1, `rgba(255,205,150,${0.9 * k})`]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); } }
    g.restore(); };
  G3D.def('c3:dk150', {
    len: LEN5, hold: 1, R: EXP5 + 0.1, at: 0,
    /* Villain's Ascent på filmens klokke (bui.js, legendIntro): låta fra knuset, takten 0:07,22–0:09,62 to ganger ekstra (pre: [filmens tid, hvor i låta, slutt]),
       og låta selv kaldt inn 22,02 s ut, 9,62 s inn i seg selv (cold). Lydsengen (bed) følger samme klokke. */
    /* Rettet etter kontrollen 26.11: den andre gjentakelsen av takten ER låta selv (kaldt inn 19,62 s ut, 7,22 s inn: samme lyd som før, én skjøt mindre og uten hullet
       ved 22,02), og skjøtene krysstones med lik styrke over 20 ms (xf). j2d: der filmen starter når kampen foran var i 2D (darkRise). */
    mus: { cold: [S5 + 12.02, 7.22], pre: [[S5, 0, S5 + 9.62], [S5 + 9.62, 7.22, S5 + 12.02]], xf: 0.02, j2d: WIN, j2f: 0.2, get j2r() { return GM('arena') ? null : S5 + 12.02 - 0.05; }, get bed() { return BED('intro'); },
      get bar() { return GM('cont') ? null : [EXP5, 2.4]; }, get auto() { return GM('cont') ? null : EXP5 + 4 * 2.4; } },   /* sm9: Continue på taktstreken (100 bpm, takten 2,40 s fra smellet), og av seg selv på den fjerde */ fig: 2, models: ['mewtwo', 'mewtwo_dark', 'mewtwo_anim'], edge: null, env: { rim: '#9ad8ff', glow: '#3a8fd8', fog: '#030710', glowH: 6 },
    make(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; cave(T, S); makeFigs(T, S); cosmosMake(T, S, 0); (SFX() ? burstN : burst)(S, EXP5, 1.5); if (SFX() && R2G()) glassMake(S, EXP5); if (S.mx) dustM(T, S); bevMake(S, riseY5, t => seg(t, EXP5 + 0.2, EXP5 + 1.4));
      if (HFX()) hulaMake(T, S);   /* sm21 */
      S.ladT = NOVA5.map(q => q.a).sort((a, b) => a - b); svevMake(S, riseY5N, EXP5 - 1);   /* sm16 */
      /* sm26: knærne tar imot (en fjær sparket av et kort støt når tærne treffer), blikket (brystet og hoftene etter hodet), og svaret fra bakken: en mørk ring av støv og glør */
      S.lkb = X.follow(t => t >= LDC && t < LDC + 0.12 ? 1 : 0, { f: 1.9, z: 0.5, t0: LDC - 0.5 }); const gzS = t => io(seg(t, GZ0, GZ0 + 0.8));
      S.gzC = X.follow(gzS, { f: 0.9, z: 0.6, t0: GZ0 - 0.5 }); S.gzH = X.follow(t => gzS(t - 0.25), { f: 0.7, z: 0.65, t0: GZ0 - 0.5 });
      S.lrg = K.pts(80, i => { const a = rnd(i, 1101) * TAU, v = 1.0 + 2.4 * rnd(i, 1102); return { p: [cos(a) * 0.3, 0.05, 0.1 + sin(a) * 0.3], v: [cos(a) * v, 0.12 + 0.4 * rnd(i, 1103), sin(a) * v], b: 0.04 * rnd(i, 1104), l: 1.0 + 1.0 * rnd(i, 1105), z: 0.12 + 0.2 * rnd(i, 1106) }; },
        { t0: LDC, g: 0.5, drag: 2.4, px: 150, sz0: 0.7, sz1: 2.4, floor: 0.02, c: ['#3a2216', '#1e120c', '#0a0605'], fade: 0.6, a: 0.6 }); S.scene.add(S.lrg);
      S.lem = K.pts(46, i => { const a = rnd(i, 1111) * TAU, v = 0.8 + 2.2 * rnd(i, 1112); return { p: [cos(a) * 0.35, 0.05, 0.1 + sin(a) * 0.35], v: [cos(a) * v, 0.5 + 1.2 * rnd(i, 1113), sin(a) * v], b: 0.05 * rnd(i, 1114), l: 0.8 + 1.2 * rnd(i, 1115), z: 0.05 + 0.08 * rnd(i, 1116) }; },
        { t0: LDC, add: 1, g: -0.4, drag: 1.6, px: 70, c: ['#ffe2b0', '#ff8a2a', '#8a1c06'], fade: 0.6 }); S.scene.add(S.lem);   /* sm13: ladningene (ankomstene i brystet, filmens tid): kroken til effektene (mandag.md «Til Fable-agenten») */
      if (S.mx) { fallClip(S, T5.WIDE); S.eyk = 1; S.hlift = HLIFT(T5.WIDE); S.M.clear(); S.M.apply(); camMake(S); }   /* sm8: hodets plass i dødsstillingen (nærbildets mål) */
      const tw = new T.Mesh(new T.CylinderGeometry(42, 46, 40, 48, 4, true, PI + PI / 3, PI * 4 / 3), S.cv.wall.material); tw.position.y = 14; tw.visible = false; S.scene.add(tw); S.tw = tw;
      const aI = S.cv.cr.geometry.attributes.aI; CRY.forEach((q, i) => { aI.array[i * 4 + 1] = HFX() ? DIE + 0.7 + 1.0 * q.ring + 0.7 * q.s : S5 + 1.1; aI.array[i * 4 + 2] = EXP5 + 0.07 * q.ring + q.s * 0.06; }); aI.needsUpdate = true;   /* sm21: livet dras ut: de slukner ring for ring innenfra mens han dør */
      return S; },
    act(S, t, o) { const U = K.U(), cosm = t >= COS5, ex = t >= EXP5, bn = cosm && !ex ? bunn5(t) : 0, G = cosm && !ex ? glow5(t) * (1 - 0.9 * bn) : 0, cu = (t >= T5.CU || J2D()) && t < T5.WIDE;
      const BLACK = { key: '#000000', sh: '#000000', fog: '#000000', fogK: 0.9, rim: 0, glow: 0 };
      if (!cosm) lightCave(U, cu ? { key: '#9fb4cc', sh: '#1c2a40', rim: 0.5, glow: 0.15 } : {});
      else if (!ex && LFX()) { const gh = min(1.6, G); lightCave(U, Object.assign({}, BLACK, { rim: (min(1, gh * 6) * (1.3 + 1.9 * min(1, gh)) + 1.2 * max(0, gh - 1)) * (1 - 0.72 * bn), rimc: '#' + mixC('#ff7a24', '#ffe6c4', c01(gh - 0.25)).map(v => (v < 0.0625 ? '0' : '') + floor(v * 255).toString(16)).join('') })); U.uRim.value.set(HD[0], HD[1] + 0.25, HD[2]).normalize(); }   /* sm18 */
      else if (!ex) lightCave(U, Object.assign({}, BLACK, { rim: 2.0 * min(1, G), rimc: '#ff8a3a' }));
      else if (GM('r2kropp')) lightCave(U, { key: '#ffb070', sh: '#2a1208', fog: '#0a0402', fogK: 0.6, rim: 1.0, rimc: '#ffd0a0', glowc: '#ff7a2a', glow: 0.45 });
      else { lightCave(U, { key: '#5a3a44', sh: '#0c0609', fog: '#0a0402', fogK: 0.6, rim: 2.4, rimc: '#ffc890', glowc: '#ff7a2a', glow: 0.36 }); U.uRim.value.set(HD[0], HD[1] + 0.2, HD[2]).normalize(); }   /* r2 (11.12): en mørk skikkelse foran ringen, med årene som eneste lys forfra */
      if (cosm && U.uDisB) U.uDisB.value = 0;   /* rommet: ingen luft, så ingen luftdis fra null (REGLER «ALLE i rommet: … ingen dis»); hula før har luft */
      const hf = HFX(), dy = hf ? io(seg(t, DIE + 0.4, S5 - 0.2)) : 0;   /* sm21: lyset dør med ham */
      if (S.mote) { S.mote.visible = S.life.visible = !cosm; S.mote.material.uniforms.uA.value = 0.8 * (1 - 0.8 * dy); }
      if (hf && S.cv.isl.material.uniforms.uCv) { const iu = S.cv.isl.material.uniforms, dn = seg(t, IMP() - 0.1, IMP() + 0.3); iu.uCv.value = cosm ? 0 : 1 - 0.55 * dy; iu.uSh.value.set(0, mix(0.1, 0.55, dn), mix(0.6, 1.25, dn), cosm ? 0 : 0.9); }
      { const u2 = S.cv.cr.material.uniforms.uR2; if (u2) u2.value.set(!N2('krys') || !cosm ? 0 : 1, EXP5); }
      caveSet(S, t, !cosm ? { mode: 1, cold: 1, dark: 0, up: 1 - 0.45 * dy, upc: '#3a9ad8', gl: 1 - 0.5 * dy, col: (cu ? 0.02 : 0.12) * (hf ? (cu ? 2.2 : 1.25) * (1 - 0.85 * dy) : 1), emb: 0 }
        : !ex ? { mode: 1, dark: 1, up: 0, gl: 0, col: 0, emb: LFX() ? (1.2 * seg(t, ARR0 - 0.2, ARR0 + 0.3) + 5 * min(1.6, G)) * (1 - 0.9 * bn) : 0 } : { mode: 1, dark: 0, up: 1.3, upc: '#ff7a2a', gl: 0, col: 0, emb: 1, or: 1 });
      const c = S.cv; c.wall.visible = c.roof.visible = c.st.visible = !cosm; S.tw.visible = cosm;
      if (S.mx) { fallClip(S, t); S.eyk = io(seg(t, T5.EYC[0], T5.EYC[1])); S.hlift = HLIFT(t); if (S.dust) { S.dust.visible = t < S5; S.dust.material.uniforms.uT0.value = IMP() + (t - figT(t)) * (ord('gfrys') ? 1 : 0); } }
      else { fallM(S, t, FALL); S.M.add(EYELID(io(seg(t, T5.EYC[0], T5.EYC[1]))), 1); } S.M.root.visible = GM('lik') ? !(cosm && !ex) : !cosm;   /* sm12: borte fra rommet og ut (Jazz 1.12) */
      /* Shadow Mewtwo: kneler (k) til han reiser seg i eksplosjonen; hodet ned, så opp mot deg; krummer seg sammen før smellet. */
      const D = S.D, P = P0(t); D.root.visible = ex || (cosm && (LFX() ? t >= ARR0 - 0.02 : G > 0.04));   /* sm18: årene står mellom ladningene */
      const nb = BEV(), k = nb ? 1 - eo(seg(t, EXP5 - 0.03, EXP5 + 0.3)) : 1 - eo(seg(t, UP6[0], UP6[1])), lu = io(seg(t, LOOK5[0], LOOK5[1])), coil = io(seg(t, COIL6[0], COIL6[1])) * (1 - seg(t, UP6[0], UP6[0] + 0.12));
      P.bow = 0.6 * (1 - lu) * k; P.roar = !nb ? (t < EXP5 + 0.1 ? 0 : kf(t, [[EXP5 + 0.1, 0], [EXP5 + 0.4, 1, eo], [NAME5 + 0.6, 1], [NAME5 + 1.6, 0.25, io]]))
        : roar7(t - 0.05);   /* sm7e: armene (poseKR) 0,05 s etter hodet */
      let svo = null, r2y = 0;   /* sm16: svevet (roten); r2y: dreiningen i brølet (r2pose) */
      if (!nb) { poseKR(D, P, k, 0); D.add({ Neck: [-0.4 * lu * k, 0, 0], Head: [-0.7 * lu * k, 0, 0], Spine1: [0.12 * coil, 0, 0], L_ForeArm: [0, 0, -0.25 * coil] }, 1); }
      else { const J = S.jf.map(f => f(t)), br = sin(TAU * t / 4.8), ro = P.roar, rH = roar7(t), hl = HALE() ? 1 - k : 0, bb = BROL(), ld = LAND();
        P.t = 0;   /* pusten er i brystet (br) og i roten (breathY), ikke i ryggens gamle sin */
        const jk = GM('ladn') ? 1 : 0; for (let i = 0; i < 3; i++) J[i] *= jk; const jf = J[3]; J[3] *= jk;   /* sm13: ladningene kaster ham ikke ('gladn': v1) */
        /* sm26 (må 2): lnd = svevet går over i stående, tl = halen legger seg på bakken, wL = beina strekkes før tærne treffer, tp = tærne ned (først), kb = knærne tar imot */
        const lnd = ld ? io(seg(t, LD0 + 0.5, LD1 + 0.35)) : 0, tl = ld ? io(seg(t, LD0 + 0.55, LD1 - 0.05)) : 0, wL = ld ? 1 - io(seg(t, LD0 + 0.2, LDC - 0.25)) : 1,
          tp = ld ? io(seg(t, LD0 + 0.5, LDC - 0.3)) * (1 - io(seg(t, LDC, LDC + 0.22))) : 0, kb = ld && S.lkb ? S.lkb(t) : 0;
        poseKR(D, P, k, 0); if (hl > 0) { D.add(TAILR, hl * (1 - tl)); if (tl > 0) D.add(TAILS, hl * tl); }
        D.add({ Spine1: [(-0.55 * J[0] + 0.03 * br) * k + 0.3 * coil * k - 0.16 * rH - 0.22 * (rH - ro) - (bb ? 0.1 * rH : 0), 0, 0], Spine2: [(-0.3 * J[0] + 0.03 * br) * k + 0.14 * coil * k - 0.12 * rH - (bb ? 0.08 * rH : 0), 0, 0],
          Neck: [-0.4 * lu * k - 0.3 * J[1] * k + 0.1 * coil * k - 0.12 * rH + (bb ? 0.08 * rH : 0), 0, 0], Head: [-0.7 * lu * k - 0.42 * J[2] * k + 0.18 * coil * k - 0.45 * (rH - ro) + (bb ? 0.33 * rH : 0), 0, 0],   /* sm26: hodet høyst rundt 7° bakover, brystet tar resten ('gbrol': v2) */
          L_Arm: [0, (0.45 * J[3] + 0.02 * br) * k - 0.2 * coil * k + 0.42 * ro, -0.3 * J[3] * k + 0.25 * coil * k - 0.3 * ro], R_Arm: [0, -0.42 * ro - 0.4 * J[3] * k, -0.3 * ro - 0.15 * J[3] * k],
          L_ForeArm: [0, 0, -0.35 * coil * k - 0.1 * ro - 0.12 * (1 - jk) * jf * k], R_ForeArm: [0, 0, -0.1 * ro], L_UpLeg: [0, -0.08 * ro, 0.06 * ro], R_UpLeg: [0, 0.08 * ro, 0.06 * ro] }, 1);   /* sm13: neven strammes med ladningen */
        if (!GM('r2pose') && k < 1) {   /* r2 (11.12, gjennomgangen punkt 2: «en stiv figur med armene rett ut»): brølet som én gest. Hold: armene inn foran brystet, haka ned, knærne opp
             (0–0,2 s etter smellet). Brudd: brystet fram og armene kastes ut, bak og ned, ulikt på de to sidene (0,2–0,36). Etterklang: albuene bøyd, en skulder lav, og kroppen
             dreid så halen står i silhuetten; det synker ut mot landingen. cm tar bort det meste av de rette, like armene fra før. 'gr2pose': som før. */
          const a = t - EXP5, hc = eo(seg(a, -0.03, 0.12)) * (1 - io(seg(a, 0.2, 0.36))), bo = a < 0.2 ? 0 : kf(a, [[0.2, 0], [0.36, 1, eo], [0.9, 0.82, io], [2.0, 0.5, io], [3.4, 0.22, io]]), cm = 0.62 * ro;
          D.add({ L_Arm: [0, -0.42 * cm, 0.3 * cm], R_Arm: [0, 0.42 * cm, 0.3 * cm] }, 1);
          D.add({ L_Arm: [0, -0.3, 0.55], R_Arm: [0, 0.35, 0.5], L_ForeArm: [0, 0, -1.25], R_ForeArm: [0, 0, -1.1], Head: [0.3, 0, 0], Neck: [0.1, 0, 0], Spine1: [0.22, 0, 0], Spine2: [0.12, 0, 0],
            L_UpLeg: [0, 0, -0.45], L_Leg: [0, 0, 0.7], R_UpLeg: [0, 0, -0.15], R_Leg: [0, 0, 0.35] }, hc);
          const bk = a < 0.2 ? 0 : kf(a, [[0.2, 0], [0.34, 1, eo], [0.85, 0, io]]);   /* bruddet: et øyeblikk vidt ut og bak */
          D.add({ L_Arm: [0, 0.34, -0.3], R_Arm: [0, -0.4, -0.3], Spine1: [-0.12, 0, 0], Head: [-0.08, 0, 0] }, bk);
          D.add({ L_Arm: [0, -0.2, -0.22], R_Arm: [0, 0.3, -0.12], L_ForeArm: [0, 0, -0.72], R_ForeArm: [0, 0, -0.95], Spine2: [-0.1, 0.12, 0.07], Head: [0.1, 0, 0], R_UpLeg: [0, 0, -0.28], R_Leg: [0, 0, 0.45], L_UpLeg: [0, 0, 0.1] }, bo * (1 - lnd));
          r2y = -0.36 * bo * (1 - lnd); }
        if (hl > 0 && S.tc) S.tc.add(D, t, hl * (1 - 0.75 * tl));
        if (SVEV() && k < 1) { D.add(HOVA, (1 - k) * (1 - 0.6 * ro) * (1 - lnd)); D.add(HOVL, (1 - k) * wL); svo = svevAdd(S, D, t, (1 - k) * (1 - lnd), ro); if (lnd > 0) svevAdd(S, D, t, 0.7 * lnd, ro, 1); }   /* sm16: svevet ('gsvev': den stive figuren); sm26: stående etter landingen */
        if (ld && k < 1) D.add({ L_Foot: [0, 0, 0.42 * tp - 0.2 * kb - 0.06 * lnd], R_Foot: [0, 0, 0.42 * tp - 0.2 * kb - 0.04 * lnd], L_Leg: [0, 0, 0.42 * kb + 0.12 * lnd], R_Leg: [0, 0, 0.42 * kb + 0.08 * lnd],
          L_UpLeg: [0, 0, -0.21 * kb - 0.06 * lnd], R_UpLeg: [0, 0, -0.21 * kb - 0.04 * lnd] }, 1); }   /* sm32: myke, ulike knær når han står */
      /* sm26 (må 1): blikket mot din Pokémon (hodet leder med siktet, brystet 7° etter med en fjær, hoftene sist) i stedet for vendingen ('gsnu': v2 sin vending; 'gbev': som før) */
      const gzI = nb && VEND() && !SNU();
      if (VEND() && !gzI) { const [vh, vb] = vend(t, NAME5 + 1.0); D.add({ Head: [0.14 * vh, -0.35 * vh, 0], Neck: [0, -0.15 * vh, 0] }, 1); D.yaw = -0.62 * vb; }
      else if (gzI) { D.yaw = 0; const gC = S.gzC ? S.gzC(t) : 0, gH = S.gzH ? S.gzH(t) : 0; D.add({ Spine2: [0, 0, -0.13 * gC], BASE: [0, -0.06 * gH, 0] }, 1);
        if (!BROL()) { const vh = io(seg(t, GZ0, GZ0 + 0.9)); D.add({ Head: [0.14 * vh, -0.35 * vh, 0], Neck: [0, -0.15 * vh, 0] }, 1); } }
      else D.yaw = 0;
      setMouth(D, t >= EXP5 + 0.1 ? 'attack_strong_' : 'normal_');
      const yk = k > 0 ? kneelY(D) : 0, ov = kf(t, [[UP6[0], 0], [UP6[1], 1, eo], [UP6[1] + 0.45, 0.82, io]]) || 0;
      if (!nb) D.root.position.set(0, mix(yk, D.fy + 0.35 + 0.04 * sin(t * 1.5) + 0.35 * (ov > 0.82 ? ov - 0.82 : 0) / 0.18, 1 - k), 0);
      else if (!LAND() || k >= 1) D.root.position.set(svo ? svo[0] : 0, mix(yk - 0.07 * coil + (GM('ladn') ? 0.2 * S.jf[0](t) : 0), D.fy + 0.35 + (svo ? S.rfN(t) + svo[1] : S.rf(t)), 1 - k), 0);   /* sm13: roten løftes ikke av ladningene ('gladn': v1); sm16: ellipsen */
      else { /* sm26 (må 2): svevet 0,87 m over stående (tærne rundt 0,95 m over øya), nedstigningen, og bakken som holder ham: roten aldri lavere enn at tærne står på øya */
        const dk = dscK(t, LD0, LD1), yH = D.fy + HVR * (1 - dk) + HVG * dk - 0.14 * seg(t, LDC, LDC + 0.15) + (svo ? S.rfN(t) + svo[1] : S.rf(t)), x = svo ? svo[0] : 0;
        const zf = 0.2 * (u => u * u * (3 - 2 * u))(c01((t - LD0 + 0.15) / (LD1 - LD0 - 0.4)));   /* sm35: buen fram */
        D.root.position.set(x, 0, zf); D.root.rotation.set(0, D.yaw, 0); D.apply(); let m = 9; for (const n of TOES) m = min(m, D.at(n).y);
        D.root.position.set(x, max(mix(yk - 0.07 * coil + (GM('ladn') ? 0.2 * S.jf[0](t) : 0), yH, 1 - k), 0.07 - m), zf); }
      if (r2y) D.yaw += r2y;
      D.root.rotation.set(0, D.yaw, 0);
      /* sm26 (må 4 og 1): siktet: ansiktet mot linsa i brølet (vekten 0,75), og mot din Pokémon nede til venstre når han har landet; kameraet er dette bildets (cam6), ikke forrige */
      if (nb && BROL() && k < 1) { const gz = gzI ? io(seg(t, GZ0, GZ0 + 0.8)) : 0, wa = (1 - k) * (0.75 * seg(t, EXP5 - 0.05, EXP5 + 0.2) + 0.1 * gz);
        if (wa > 0.001) { D.apply(); D.add({ Head: aimHead(S, D, cam6(t, c01((t - EXP5) / (LEN5 - EXP5))), gz, wa, 1.1) }, 1); } }
      const lf = LFX(), q5 = !ex ? (lf ? { body: 0.035 * min(1.5, G), bodyC: '#ff5a14', stone: min(1, 0.3 + G), eye: 1 } : { body: 0.16 * min(1, G), bodyC: '#ff7a2a', stone: min(1, G), eye: 1 }) : { body: 0.25 * (1 - seg(t, EXP5, EXP5 + 2)), bodyC: '#ff9a3c', stone: 0.85, eye: 1 };
      if (lf) { const vp = cosm ? veinP5(t) : 0, vg = ex ? 0.22 + 0.78 * (1 - seg(t, EXP5 + 0.2, EXP5 + 2.6)) + 0.1 * sin(TAU * t / 0.98) * seg(t, EXP5 + 2.6, EXP5 + 3.2) : 0.2 + 0.62 * min(1.3, G);   /* etter smellet: ned til en glo som slår i hjertets takt (61 slag/min, mork_energi.md 18) */
        veinSet(S, cosm ? (ex ? mix(VRM, 2.3, io(seg(t, EXP5 + 0.5, EXP5 + 2.8))) : VRM * Math.sqrt(vp) * (1 - 0.6 * bn)) : 0, vg * (1 - 0.35 * bn), mixC('#b8481a', '#ffa44a', c01(ex ? vg : 0.15 + 0.7 * G))); } else veinSet(S, 0, 0, [1, 1, 1]);
      if (S.gls) { if (S.shd) S.shd.visible = false; glassSet(S, t, 1.5); } else if (S.shd) S.shd.at(t, S.shdT, { g: 13, floor: 0.02 });   /* sm19: glasskårene i smellet; r2: glasset */
      if (S.lrg) S.lrg.visible = S.lem.visible = LAND() && nb && t >= LDC - 0.05;   /* sm26: svaret fra bakken */
      dMats(S, q5); D.eye(0, 0, 0); eyeSet(S, q5, null, 0, GM('lukk') ? null : eyeLid(t, EYOT));   /* ingen lys i øynene før 0:32,4 i fase 2 (låst); sm14: åpne fra 31,01 ('glukk': som før) */
      S.rw = P.roar; S.G = G;
      if (k > 0.5) { D.apply(); const h = D.at('R_Middle3'); S.hand = [h.x, 0, h.z + 0.05]; }
      cosmos5(S, t);
      if (lf && S.cv.isl.material.uniforms.uHq) { const hd = S.hand || [0.9, 0, 0.6], fd = cosm ? feed5(t) : [0, 0], vp = cosm ? veinP5(t) : 0, bl = ex ? eo(seg(t, EXP5, EXP5 + 0.28)) : 0;
        gndSet(S, { ck: [hd[0], hd[2], cosm ? 0.5 * seg(t, ARR0 - 0.05, ARR0 + 0.3) + 6.2 * Math.sqrt(vp) + 12 * bl : 0, ex ? 1.3 - 0.75 * seg(t, EXP5 + 0.4, EXP5 + 3) : (0.28 + 0.8 * min(1.4, G)) * (1 - 0.93 * bn)],
          pl: LAND() && nb && t >= LDC - 0.05 ? [0, 0.15, mix(1.2, 3.6, eo(seg(t, LDC, LDC + 0.6))), 1.25 * seg(t, LDC - 0.02, LDC + 0.07) * (1 - seg(t, LDC + 0.07, LDC + 1.1))]   /* sm26: lyspølen under føttene blusser én gang når han lander */
            : [0.1, 0.4, ex ? 5.5 : 1.5 + 0.9 * min(1.5, G), cosm && !ex ? 0.42 * min(1.6, G) : ex && SFX() ? 1.5 * hit(t, EXP5, 0.9) : 0], hq: [cosm ? holeAng5(t) : 0, ex ? 1 : fd[0] * (1 - 0.85 * bn), ex ? 0.5 : fd[1] * (1 - 0.85 * bn), cosm ? seg(t, U5(4.75), U5(6.0)) : 0], ckf: ex ? mix(14, 2.6, io(seg(t, EXP5 + 0.6, EXP5 + 3.5))) : 0 });   /* runde 8.12: etter at sprekkene har rast ut, trekkes lyset inn til ham (som i arenaen) */ }   /* sm18 */
    },
    shots: late((S, t) => { late5(S, t); strm5(S, t); })([   /* kam4 (r2): totalbildet i rommet, som klipp 4 alltid har vært */
      /* 1 Kampkameraet; fra kampen i 2D er det nærbildet fra kortet (WIN), og skyvet inn går over hele 2,35–5,6. 2 Nærbildet: øynene lukkes. */
      [0, (S, u, a, t) => J2DC() ? CU5(S, c01((t - WIN) / (T5.WIDE - WIN))) : BCAM(S, u, a, t)],
      [T5.CU, (S, u, a, t) => S.cl && !J2DC() ? camLv(S, 1, x => cuSrc(S, x), t) : CU5(S, J2DC() ? c01((t - WIN) / (T5.WIDE - WIN)) : u)],
      [T5.WIDE, (S, u, a, t) => { if (S.cl) camLv(S, 2, wideSrc, t); else { const k = io(c01((t - T5.WIDE) / (S5 - T5.WIDE))); K.cam(mix(-8.5, -7.2, k), mix(5.8, 4.9, k), mix(13.5, 11.2, k), -0.9, 0.3, 0, 40); }
        S.post.sh = X.hk(S, t, S5, 0.9, 2.2); S.post.fl = 0.5 * hit(t, S5, 0.1); S.post.flc = '#ffb070'; }],
      /* 4 Rommet bak ham: svart, teksten, stjernene, hullet; han kneler og synes bare i ladningene (målet litt lavere enn i skisse 5: han er lavere). */
      [COS5, (S, u, a, t) => kam4(S, t)],
      /* r2 (11.12, gjennomgangen punkt 3 og funn 2: «ti sekunder med stillestående totalbilde … vi ser ikke hva ladningene gjør med ham»): under ladningen går filmen tett på i to lange
         bilder, på låtas slag (0,6 s fra smellet): hånda i gulvet der årene når fingrene (22,01–25,01), og lavt, skrått forfra, med hullet over skulderen hans (25,01–27,41). Så det vide igjen for de tetteste
         ladningene, der han er liten mot hullet, før kjøringen inn. Han står stille og synes bare i ladningene, som før. Bak 'r2kam' eller 'r2b'; standard: totalbildet hele veien. */
      [EXP5 - 16 * 0.6, (S, u, a, t) => { if (!N2('kam') || !S.hand) return kam4(S, t); const k = io(u), h = S.hand; K.cam(h[0] - 1.12 + 0.1 * k, 0.17 + 0.02 * k, h[2] + 0.92 - 0.1 * k, h[0] + 0.1, 0.27, h[2] - 0.06, 38);
        S.post.sh = NOVA5.reduce((s, q) => s + X.hk(S, t, q.t, 0.5, 0.12 * q.app * (1 - q.di), 'e'), 0); }],
      [EXP5 - 11 * 0.6, (S, u, a, t) => { if (!N2('kam')) return kam4(S, t); const k = io(u); K.cam(1.5 - 0.22 * k, 0.36 + 0.04 * k, 3.05 - 0.4 * k, -0.12, 1.08, 0, 40);
        S.post.sh = NOVA5.reduce((s, q) => s + X.hk(S, t, q.t, 0.5, 0.12 * q.app * (1 - q.di), 'e'), 0); }],
      [EXP5 - 7 * 0.6, (S, u, a, t) => kam4(S, t)],
      /* 5 Skyv inn til ansiktet; han løfter hodet og ser på deg. */
      [PUSH5, (S, u, a, t) => { const k = io(c01((t - PUSH5) / (EXP5 - PUSH5))), h = S.D.at('Head');
        K.cam(mix(0.6, 0.14, k), mix(0.9, h.y + 0.05, k), mix(8.0, 2.5, k), 0, mix(2.05, h.y + 0.12, k), 0, mix(42, 34, k) * (BEV() && S.jf && GM('ladn') ? 1 - 0.05 * S.jf[0](t) : 1)); S.post.sh = NOVA5.reduce((s, q) => s + X.hk(S, t, q.t, 0.5, (LFX() ? 0.2 : 0.45) * q.app * (1 - q.di), 'e'), 0) + X.rk(S, 0.6 * seg(t, EXP5 - 0.5, EXP5), 2.2); }],
      /* 6 Full styrke: han reiser seg i eksplosjonen (lavere og nærmere enn i skisse 5, så han er større enn smellet og vi ser ham reise seg; kameraet følger ham opp);
         krystallene tennes oransje; liket ved føttene; hullet bak; brølet og navnet. */
      [EXP5, (S, u, a, t) => { const c = cam6(t, u); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]);   /* sm26: det faste bildet der han lander ('gland': v2) */
        S.post.sh = X.hk(S, t, EXP5, 1.2, 2.8, 'e'); S.post.fl = 0.85 * hit(t, EXP5, 0.1); S.post.flc = '#ffc890'; }],
    ]),
  });
  X.reg('c3:dk150', { spid: 150, skin: SKIN, back: backBlk, cues: [[EXP5 + 0.1, 'cry']], roar: () => EXP5 + 0.1,
    look(S, t, P) { P.bloom = t >= COS5 ? 0.4 : 0.32; P.bloomT = 0.66; P.vig = 0.45; P.grain = 0.035; P.ink = t >= S5 && t < EXP5 ? 0 : 1; },
    over: label5, fx(S, t, P) { const g = C.g; hud(g, t); textBox(g, t); aura(g, S, t);
      if (t >= WIN && t < S5 + SH5) card(g, 256, cardY(t), t > DIE ? 0.25 + 0.75 * hit(t, DIE, 1.2) : 0, t);
      shards5(g, t);
      if (t >= COS5 && t < EXP5 + 2.2 && !LFX()) cracks6(g, S, t);   /* sm18: sprekkene ligger i bakken (RF2) */
      chestGlow5(g, S, t);
      if (SFX()) { boomN(g, S, t - EXP5); boomPost(S, t, EXP5, P); } else boom(g, S, t - EXP5 + EXP);
      glitch(g, 0.8 * hit(t, DIE, 0.5) + 1.2 * hit(t, S5, 0.25) + (SFX() ? 0 : 0.6 * hit(t, EXP5, 0.2)), t);
      words5(g, t); } });
  const W0 = 20.4, WG = x => x - W0, HB = WG(20.53), SB = WG(23.97), FAR = WG(27.50), QU = [WG(28.4), WG(33.9)], BR = WG(34.26), EYE2 = WG(32.4), LENP = BR + 3.2;
  const HP0 = sph(HAZ, BEL, 300), HR0 = 0.16;
  const SPK = Array.from({ length: 16 }, (_, i) => { const a = rnd(i, 330) * TAU, r = 2.2 + 7 * rnd(i, 331); return { x: cos(a) * r, z: sin(a) * r * 0.7 + 1.5, h: 1.2 + 2.8 * rnd(i, 332), w: 0.25 + 0.3 * rnd(i, 333), d: 0.12 * rnd(i, 334), lean: (rnd(i, 335) - 0.5) * 0.5 }; });
  /* Skårene som blir hengende og sveve rundt banen resten av kampen (B): skjermen knuses på utbruddet, og bitene stopper og svever i kanten av bildet. */
  const hover = (g, t) => { const s = t - BR - 0.05; if (s < 0) return; const cv = g.canvas, off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; off.getContext('2d').drawImage(cv, 0, 0);
    const f2 = F2X(); if (s < 0.9) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = (f2 ? 0.25 : 0.6) * (1 - s / 0.9); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.restore(); }
    const glass = gg => gg.drawImage(off, 0, 0, 512, 384);
    for (const p of SH) { if (p.j < (f2 ? 3 : 2)) continue; const L = Math.hypot(p.c[0], p.c[1]) || 1, k = 1 - Math.exp(-s * 3), kx = f2 ? 2.1 : 1, dx = p.c[0] / L * 70 * kx * k + 4 * sin(t * 0.8 + p.w), dy = p.c[1] / L * 50 * kx * k + 5 * sin(t * 0.6 + p.v);
      drawCell(g, p, dx, dy, p.w * 0.06 * k + 0.03 * sin(t * 0.7 + p.v), 1 + 0.06 * k, glass, f2 ? 0.34 + 0.66 * (1 - k) : 0.55 + 0.45 * (1 - k), 'rgba(255,150,60,.7)'); } };
  const SX6 = WG(20.53), HX6 = WG(23.97), BM6 = WG(27.50), RUN6 = WG(28.4), EYE6 = WG(32.4), HIT6 = WG(34.26), LEN6 = HIT6 + 3.3;
  const C6 = { HOLE: HX6 - 0.1, FAR: BM6 - 0.05, SIDE: WG(29.35), BACK: WG(30.95), FACE: WG(31.9) };
  /* sm27: nedstigningen i fase 2 (kuttet til kampen kommer på vei ned, rundt 0,25 m over øya), og klipp 7 forfra: skya og strålene står bak ham (fra 48° til 38°, skyver inn). */
  const dd6 = t => LAND() && BEV() ? dscK(t, HIT6 + 1.5, HIT6 + 3.7) : 0;
  const cam7 = (t, u) => { const k = io(u), d = dd6(t); return [mix(1.5, 0.95, k), mix(2.25, 2.4, k) - 0.6 * d, mix(7.2, 5.9, k), 0.05, mix(3.0, 2.85, k) - 1.0 * d, 0.1, mix(46, 37, io(seg(t, HIT6 + 0.6, HIT6 + 2.6)))]; };
  const O6 = sph(HAZ, BEL, 300);
  /* Stjernene: lyser til de eksploderer, alle innenfor 0,22 s fra 0:20,53 («alle stjernene eksploderer sammen»). Hver tiende er stor og får et skall. */
  const STAR6 = (() => { const L = []; for (let i = 0; i < 330; i++) { const az = PI + (rnd(i, 501) - 0.5) * 3.0, el = -0.06 + rnd(i, 502) * 0.85;
      if (Math.hypot(az - HAZ, el - BEL) < 0.3) continue; L.push({ i, p: sph(az, el, 300), az, el, b: 0.25 + 0.75 * rnd(i, 503) ** 2, tw: rnd(i, 504) * TAU, ex: SX6 + 0.22 * rnd(i, 505) ** 1.3, big: rnd(i, 506) > 0.9 }); } return L; })();
  /* Det rosa støvet: åtte korn per stjerne, ut i en sky og så i spiral inn i hullet; alt er inne før hullet eksploderer. */
  const PINK6 = []; STAR6.forEach(s => { for (let j = 0; j < 7; j++) { const k = s.i * 7 + j, st = s.ex + 0.12 + 0.35 * rnd(k, 511); PINK6.push({ s, st, ar: min(HX6 - 0.12, st + 1.5 + 1.7 * rnd(k, 512)),
    off: [(rnd(k, 513) - 0.5) * 2, (rnd(k, 514) - 0.5) * 2], sp: (1.4 + 1.4 * rnd(k, 515)) * (k % 2 ? 1 : -1), c: rnd(k, 516) > 0.3 ? '#ff7ac8' : '#ffc2e4', z: rnd(k, 517) > 0.8 ? 2 : 1 }); } });
  /* Støvet i hullet når det eksploderer, i 3D rundt O: svart (40 %), oransje (40 %) og rosa fra stjernene det spiste (20 %). Det samler seg til strålen og rir på den. */
  const DUST6 = Array.from({ length: 1300 }, (_, i) => { let x = rnd(i, 521) * 2 - 1, y = rnd(i, 522) * 2 - 1, z = rnd(i, 523) * 2 - 1; const l = Math.hypot(x, y, z) || 1, c = rnd(i, 524);
    return { i, dir: [x / l, y / l * 0.7, z / l], D: 25 + 100 * rnd(i, 525) ** 0.7, col: c < 0.4 ? 'k' : c < 0.8 ? '#ff9a3c' : '#ff7ac8', lr: rnd(i, 526), ph: rnd(i, 527) * TAU, rr: 0.35 + 0.9 * rnd(i, 528),
      g: 0.35 * rnd(i, 529), z: rnd(i, 530) > 0.7 ? 4 : rnd(i, 530) > 0.3 ? 3 : 2, w: (rnd(i, 531) > 0.5 ? 1 : -1) * (5 + 5 * rnd(i, 532)) }; });
  /* Strålen: hodet og halen som andeler av veien fra O til målet i ryggen hans (λ). Hodet formes langt borte (0:27,50), raser fra 0:28,4 og treffer på 0:34,26; halen slippes fra 0:31,4
     og er inne 0,6 s etter treffet. */
  const headL6 = t => t < BM6 ? 0 : t < RUN6 ? 0.1 * io(seg(t, BM6, RUN6)) : 0.1 + 0.9 * c01((t - RUN6) / (HIT6 - RUN6)) ** 1.8;
  const tailL6 = t => c01((t - WG(31.4)) / (HIT6 + 0.6 - WG(31.4))) ** 2.2;
  const beamFr6 = S => { const T = chestW(S), d = [T[0] - O6[0], T[1] - O6[1], T[2] - O6[2]], L = Math.hypot(...d), u = d.map(v => v / L), a = [-u[2], 0, u[0]], la = Math.hypot(...a), u1 = a.map(v => v / la),
      u2 = [u1[1] * u[2] - u1[2] * u[1], u1[2] * u[0] - u1[0] * u[2], u1[0] * u[1] - u1[1] * u[0]]; return { T, d, u, u1, u2 }; };
  const onBeam6 = (F, l, ph, r) => [O6[0] + F.d[0] * l + (F.u1[0] * cos(ph) + F.u2[0] * sin(ph)) * r, O6[1] + F.d[1] * l + (F.u1[1] * cos(ph) + F.u2[1] * sin(ph)) * r, O6[2] + F.d[2] * l + (F.u1[2] * cos(ph) + F.u2[2] * sin(ph)) * r];
  /* Hvor et korn fra hullet er: skya som brer seg (fra 0:23,97), samlingen til strålen (0:27,50) og strålen (fra 0:28,4: kornene flyter mot hodet i en spiral). */
  const dustPos6 = (q, t, F) => { const u = c01((t - HX6) / 3.2), cl = 1 - (1 - u) ** 3, sw = 0.12 * max(0, t - HX6 - 1.5) * (q.w > 0 ? 1 : -1), cs = cos(sw), sn = sin(sw);
    const dx = q.dir[0] * cs - q.dir[2] * sn, dz = q.dir[0] * sn + q.dir[2] * cs, cp = [O6[0] + dx * q.D * cl, O6[1] + q.dir[1] * q.D * cl, O6[2] + dz * q.D * cl];
    if (t < BM6 + q.g) return cp; const lt = tailL6(t), lh = headL6(t), lr = (q.lr + 0.24 * max(0, t - RUN6)) % 1, l = mix(lt, max(lt + 0.002, lh), lr), wid = 1 + 1.8 * io(seg(lr, 0.82, 1));
    const bp = onBeam6(F, l, q.ph + q.w * t * 0.3 + 25 * l, q.rr * 1.5 * wid), k = io(c01((t - BM6 - q.g) / 0.9)); return [mix(cp[0], bp[0], k), mix(cp[1], bp[1], k), mix(cp[2], bp[2], k)]; };
  /* Bakken brekker under ham: sprekker som gløder sterkere jo nærmere strålen er, og flak som løsner og svever (bilde 2); på treffet slynges de ut. */
  const CRK6B = Array.from({ length: 16 }, (_, i) => { const a = (i / 16 + 0.06 * rnd(i, 541)) * TAU, L = 0.9 + 1.8 * rnd(i, 542), pts = [[0, 0]]; let x = 0, z = 0, d = a;
    for (let j = 1; j <= 5; j++) { d += (rnd(i * 9 + j, 543) - 0.5) * 0.8; x += cos(d) * L / 5; z += sin(d) * L / 5; pts.push([x, z]); } return pts; });
  const FLK6 = Array.from({ length: 20 }, (_, i) => { const a = rnd(i, 551) * TAU, r = 0.6 + 2.2 * rnd(i, 552); return { x: cos(a) * r, z: sin(a) * r + 0.2, s: 0.18 + 0.32 * rnd(i, 553), h: 0.3 + 1.6 * rnd(i, 554),
    t0: RUN6 + 0.5 + 3.4 * rnd(i, 555), sp: (rnd(i, 556) - 0.5) * 0.8, a, v: 1.5 + 2.5 * rnd(i, 557) }; });   /* ikke helt fram til kameraet: et flak tett på linsa ble en gul klump */
  /* Glasspissene som i fase 2-skissen, men ikke de som står nærmere kameraet enn 4 m (de dekket hele bildet fra den nye vinkelen). */
  const spikes6 = (g, S, t) => { const s = t - HIT6; if (s < 0 || !S.camP) return; const nw = BROL() && BEV(), ch = nw ? chestW(S) : null, cq = nw ? K.proj(...ch) : null, cd = nw ? Math.hypot(ch[0] - S.camP[0], ch[2] - S.camP[2]) : 0;
    for (const q of SPK) { if (Math.hypot(q.x - S.camP[0], q.z - S.camP[2]) < 4) continue; const u = io(c01((s - q.d) / 0.18)); if (u <= 0) continue;
      if (nw && Math.hypot(q.x - S.camP[0], q.z - S.camP[2]) < cd && abs(K.proj(q.x, 0, q.z).x - cq.x) < 85) continue;   /* sm27b: ikke foran ham i klipp 7 forfra */
      const b0 = K.proj(q.x - q.w, 0, q.z), b1 = K.proj(q.x + q.w, 0, q.z), tp = K.proj(q.x + q.lean * q.h, q.h * u, q.z); if (b0.z > 1 || tp.z > 1) continue;
      /* r2 (gjennomgangen punkt 9): en pigg tett ved kameraet ble en svart trekant over hele bildet i ti bilder (14,57–14,87 s). En pigg som dekker mer enn en femdel av bildet, eller har et hjørne bak linsa, tegnes ikke. Standard fra 11.12 (en feilretting, koordinatoren: «gjør den til standard»); 'gr2pigg': som før. */
      if (!GM('r2pigg') && (b1.z > 1 || abs((b1.x - b0.x) * (tp.y - b0.y) - (tp.x - b0.x) * (b1.y - b0.y)) * 0.5 > 0.2 * 512 * 384)) continue;
      g.beginPath(); g.moveTo(b0.x, b0.y); g.lineTo(tp.x, tp.y); g.lineTo(b1.x, b1.y); g.closePath(); g.fillStyle = 'rgba(8,6,8,.95)'; g.fill(); g.strokeStyle = 'rgba(255,150,60,.8)'; g.lineWidth = 1.2; g.stroke(); } };
  const cracksP6 = (g, S, t) => { const k = t < HIT6 ? 0.55 * seg(t, RUN6, HIT6) ** 1.3 + 0.12 * seg(t, RUN6, RUN6 + 0.4) : 1.2 * (1 - seg(t, HIT6 + 0.2, HIT6 + 2.4)); if (k <= 0.01) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const cr of CRK6B) { const P = cr.map(([x, z]) => K.proj(x, 0.02, z + 0.2)); if (P.some(q => q.z > 1)) continue;
      for (const [w, col] of [[4, `rgba(255,100,30,${0.3 * k})`], [1.3, `rgba(255,210,150,${0.85 * k})`]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); } }
    g.restore(); };

  /* =====================================================================================================================================================
     KAMPARENAEN I 3D (sm20, Fable-delen mandag 1.12): 'c3:dk150a' (X.arena), samme sted som filmen sluttet. Han er Gen 5-bildet (det mørke, malt i kampskjermen),
     din Pokémon lyses av stedet. Uten 3D (eller mens scenen bygges): reserven under. 'garena' (bui.js): 2D-lufta 'dk150' som før.
     ===================================================================================================================================================== */
  const AR0 = 0.13, ACAM = { fv: 46, cp: [1.4, 0.42, 6.4], kq: 0.012, tg: [-1.6, 1.3, 0] };   /* lavt, så hele hullet står bak og over ham */
  /* sm30: på bakken ('gstand': v2). Kameraet 1,2 m over bakken og hullet 0,1 rad over horisonten (HDA), så øyas topp er en flate under ham og hullet står bak og over ham. */
  const STAND = () => !GM('stand'), ACAMN = { fv: 46, cp: [1.4, 1.0, 6.6], kq: 0.012, tg: [-1.6, 0.5, 0] }, HDA = V3n(sph(HAZ + 0.17, 0.12, 1)), HDAX = V3n(crs(HDA, [0, 1, 0])), HDAY = crs(HDAX, HDA);
  const ACH = [0, 1.05, 0.12];   /* brystet hans i arenaen (spriten står med føttene i home): dit glørne suges */
  const ASPK = SPK.filter(q => q.z < 1.6 && Math.hypot(q.x, q.z) > 2.6 && Math.hypot(q.x, q.z) < 7).slice(0, 9);
  const AFV = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* SPRITEN I KAMPEN (sms1, 1.12 kveld; Jazz 21.2x: «Introen ble dritfet. Hvor lang tid tar det å få spriten litt bedre? Litt striper etc. slik som hos introen da
     hovedsakelig til phase 2?»): korrupsjonens årer fra filmene (sm18, motorens uK3) på det mørke Gen 5-bildet, som et lag oppå bildet i dets egne piksler, bare der
     bildet er. Lyset bærer laget til arena.js (L.fx, tegnet med K.mon o.fx etter stedets lys, så årene lyser selv). Svake i fase 1 (trukket inn til brystet, en glo i
     hjertets takt, slik introen slutter), tydelige i fase 2 (over hele kroppen, slik fase 2 slutter): fronten brer seg som √p når fase 2 kommer, årene blusser når han
     treffes og når stedet slår til, og lyse klumper vandrer utover langs dem (bl i uK3). Hjertet er arenaens (0,98 s), så bakken, lyspølen og årene slår sammen.
     Pikslene (svVein, én gang per bilde): kantene i en Voronoi med celler på 7 px (én kjerne per celle på en tilfeldig plass; 84 % av kantene er årer, som uK3),
     bare inni kroppen (ikke omrisset, strekene eller hodet), med tre harde trinn som uK3: streken, og et indre og et ytre trinn som vokser med styrken. Det oransje (buken
     og halen) får bare streken, som varme sprekker, og bare i fase 2 (sms2: hele kroppen som i fase 2 i filmen; fase 1 står svak).
     Plassene er målt i 96 × 96-bildet av nr. 150; et annet bilde, eller piksler som ikke kan leses, gir ingen årer. 'gspr': spriten som før (v113). */
  const SVC = [50, 45], SVCELL = 7, SVL = hx('#b8481a'), SVH = hx('#ffa44a'), SVO = [hx('#ffb450'), hx('#ffe0a0')];   /* brystet, cellene, gloen og blusset (som årene i filmene), sprekkene i det oransje */
  const svVein = sp => {
    if (!sp || sp.svv !== undefined) return sp ? sp.svv : null; sp.svv = null;
    const cv = sp.cv, w = cv ? cv.width : 0, h = cv ? cv.height : 0; if (w !== 96 || h !== 96) return null;
    let d; try { d = cv.getContext('2d').getImageData(0, 0, w, h).data; } catch (_) { return null; }
    const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40, sd = (gx, gy) => { const k = gx * 31 + gy; return [(gx + rnd(k, 701)) * SVCELL, (gy + rnd(k, 702)) * SVCELL, k]; }, L = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (y < 40 && x < 62) continue;   /* hodet: ansiktet er hellig */
      let ins = 1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!op(x + i, y + j)) ins = 0; if (!ins) continue;   /* omrisset står */
      const o = (y * w + x) * 4, r = d[o], g = d[o + 1], b = d[o + 2], oo = r > 120 && r > g * 1.4 ? 1 : 0; if (r + g + b < 45) continue;   /* strekene står; oo = det oransje (buken og halen) */
      const px = x + 0.5, py = y + 0.5, gx = floor(px / SVCELL), gy = floor(py / SVCELL), S = []; let s1 = null, d1 = 1e9;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const s = sd(gx + i, gy + j), q = (s[0] - px) ** 2 + (s[1] - py) ** 2; S.push([s, q]); if (q < d1) { d1 = q; s1 = s; } }
      let e = 1e9, s2 = null; for (const [s, q] of S) { if (s === s1) continue; const ee = (q - d1) / (2 * Math.hypot(s[0] - s1[0], s[1] - s1[1])); if (ee < e) { e = ee; s2 = s; } }   /* avstanden til cellekanten */
      if (e >= 1.5) continue; const pr = min(s1[2], s2[2]) * 977 + max(s1[2], s2[2]); if (rnd(pr, 703) <= 0.16) continue;   /* 84 % av kantene er årer */
      L.push([o, e, Math.hypot(px - SVC[0], py - SVC[1]) + (rnd(s1[2], 705) - 0.5) * 8, rnd(pr, 704), oo]); }   /* [pikselen, kanten, avstanden fra brystet med fingre, klumpenes fase, oransje] */
    if (!L.length) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d');
    return (sp.svv = { L, c, cx, im: cx.createImageData(w, h), n: 0, R: 0, G: 0 }); };
  /* Runde 8.12 (gjennomgang_8_12.md punkt 1; 'dcelle' = cellene over): årene som et tre fra brystet, som i filmene. Stammene er de korteste veiene fra brystet ut til
     endene av kroppen (armene, føttene, halen), der et steg koster mer nær kanten og over strekene (stammen går midt i lemmet og krysser en strek bare der den må, og
     forsvinner under den) og en langsom støy får den til å bukte seg. Greinene vokser ut fra stammene til sidene og ender, og kvistene ut fra greinene. Avstanden fra
     brystet langs treet er fronten og klumpenes vei, så lyset renner ut langs årene. Én piksel bred; trinnene rundt bare på stammene (q[5] = nivået: 0, 1, 2). */
  const svVn = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), r = (i, j) => rnd((xi + i) * 131 + (yi + j) * 17, s);
    return mix(mix(r(0, 0), r(1, 0), ux), mix(r(0, 1), r(1, 1), ux), uy); };
  const svTree = sp => {
    if (!sp || sp.svv !== undefined) return sp ? sp.svv : null; sp.svv = null;
    const cv = sp.cv, w = cv ? cv.width : 0, h = cv ? cv.height : 0; if (w !== 96 || h !== 96) return null;
    let d; try { d = cv.getContext('2d').getImageData(0, 0, w, h).data; } catch (_) { return null; }
    const N = w * h, op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40, WK = new Uint8Array(N), DR = new Uint8Array(N), OO = new Uint8Array(N), ST = new Uint8Array(N);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if ((y < 40 && x < 62) || !op(x, y)) continue;   /* hodet: ansiktet er hellig */
      let ins = 1; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!op(x + i, y + j)) ins = 0;   /* omrisset står: treet kan gå over det i leddene, men tegnes ikke der */
      const k = y * w + x, o = k * 4, r = d[o], g = d[o + 1], b = d[o + 2]; WK[k] = 1; if (!ins || r + g + b < 45) ST[k] = 1; else DR[k] = 1; OO[k] = r > 120 && r > g * 1.4 ? 1 : 0; }
    const DT = new Float32Array(N); for (let k = 0; k < N; k++) DT[k] = WK[k] ? 1e3 : 0;   /* avstanden til kanten (to omganger) */
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (WK[k]) DT[k] = min(DT[k], DT[k - 1] + 1, DT[k - w] + 1, DT[k - w - 1] + 1.414, DT[k - w + 1] + 1.414); }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const k = y * w + x; if (WK[k]) DT[k] = min(DT[k], DT[k + 1] + 1, DT[k + w] + 1, DT[k + w + 1] + 1.414, DT[k + w - 1] + 1.414); }
    let root = -1, bd = 1e9; for (let k = 0; k < N; k++) if (WK[k]) { const q = (k % w - SVC[0]) ** 2 + ((k / w | 0) - SVC[1]) ** 2; if (q < bd) { bd = q; root = k; } } if (root < 0) return null;
    /* Dijkstra fra brystet (en enkel haug) */
    const G = new Float64Array(N).fill(1e9), PL = new Float32Array(N), PV = new Int32Array(N).fill(-1), H = [], push = (c, k) => { H.push([c, k]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } },
      pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return t; };
    G[root] = 0; push(0, root);
    while (H.length) { const [c, k] = pop(); if (c > G[k]) continue; const x = k % w, y = k / w | 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const n = k + j * w + i; if (!WK[n]) continue; const L = i && j ? 1.414 : 1;
        const cs = L * (1 + 4.5 / (DT[n] + 0.3)) * (ST[n] ? 3 : 1) * (0.55 + 0.9 * svVn((x + i) * 0.16, (y + j) * 0.16, 763)), nc = c + cs; if (nc < G[n]) { G[n] = nc; PL[n] = PL[k] + L; PV[n] = k; push(nc, n); } } }
    /* endene: den fjerneste pikselen i hver av 16 retninger fra brystet (lenger enn 14 px langs veien), og ingen to nærmere enn 7 px */
    const best = new Array(16).fill(-1), rx = root % w, ry = root / w | 0;
    for (let k = 0; k < N; k++) { if (!WK[k] || G[k] >= 1e9 || PL[k] < 14) continue; const s = floor(((Math.atan2((k / w | 0) - ry, k % w - rx) / TAU) + 1) * 16) % 16; if (best[s] < 0 || PL[k] > PL[best[s]]) best[s] = k; }
    const TG = []; for (const k of best) if (k >= 0 && TG.every(q => Math.hypot(q % w - k % w, (q / w | 0) - (k / w | 0)) >= 7)) TG.push(k);
    const TR = new Int16Array(N).fill(-1), LV = new Uint8Array(N), DF = new Float32Array(N), ID = new Float32Array(N); let nid = 0;
    const mark = (k, lv, df, id) => { TR[k] = 1; LV[k] = lv; DF[k] = df; ID[k] = id; };
    const trunks = []; TG.forEach((t, ti) => { const P = []; for (let k = t; k >= 0; k = PV[k]) P.push(k); P.reverse(); const id = rnd(ti, 771); for (const k of P) if (TR[k] < 0) mark(k, 0, PL[k], id); trunks.push(P); nid++; });
    /* greinene: ut fra stammene til sidene, hver 6.–11. piksel, og kvistene ut fra greinene */
    const free = (k, from, near) => { if (!WK[k] || DT[k] < 1.6 || TR[k] >= 0) return false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = k + j * w + i; if (TR[n] >= 0 && from.indexOf(n) < 0 && near.indexOf(n) < 0) return false; } return true; };   /* inntil stammen bare der greinen starter */
    const grow = (k0, a0, len, lv, df0, seed) => { let x = k0 % w + 0.5, y = (k0 / w | 0) + 0.5, a = a0; const recent = [k0], out = [], near = [], id = rnd(seed, 772);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const n = k0 + j * w + i; if (n >= 0 && n < N && TR[n] >= 0) near.push(n); }
      for (let s = 0; s < len; s++) { a += (rnd(seed * 41 + s, 773) - 0.5) * 0.5; const nx = x + cos(a), ny = y + sin(a), k = floor(ny) * w + floor(nx); if (k === recent[recent.length - 1]) { x = nx; y = ny; continue; }
        if (!free(k, recent, near)) break; mark(k, lv, df0 + s + 1, id); out.push([k, a, df0 + s + 1]); recent.push(k); if (recent.length > 3) recent.shift(); x = nx; y = ny; } return out; };
    let sd = 0; trunks.forEach((P, ti) => { let next = 4 + floor(4 * rnd(ti, 774)), side = rnd(ti, 775) > 0.5 ? 1 : -1;
      for (let i = 3; i < P.length - 3; i++) { if (i < next || LV[P[i]] !== 0 || PL[P[i]] < 5) continue; const a = P[i + 2], b = P[i - 2], ta = Math.atan2((a / w | 0) - (b / w | 0), a % w - b % w);
        const br = grow(P[i], ta + side * (0.75 + 0.5 * rnd(sd, 776)), 5 + floor(10 * rnd(sd, 777)), 1, PL[P[i]], ++sd); side = -side; next = i + 4 + floor(4 * rnd(sd, 778));
        for (let j = 2; j < br.length - 1; j += 2 + floor(3 * rnd(sd * 7 + j, 779))) if (rnd(sd * 9 + j, 780) > 0.25) grow(br[j][0], br[j][1] + (rnd(sd * 5 + j, 781) > 0.5 ? 1 : -1) * (0.6 + 0.4 * rnd(sd + j, 782)), 2 + floor(4 * rnd(sd * 3 + j, 783)), 2, br[j][2], ++sd * 13); } });
    /* avstanden til nærmeste åre for hver piksel som kan tegnes, med åras vei, fase og nivå */
    const E = new Float32Array(N).fill(9), NK = new Int32Array(N).fill(-1);
    for (let k = 0; k < N; k++) { if (TR[k] < 0) continue; const x = k % w, y = k / w | 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const n = k + j * w + i; if (x + i < 0 || x + i >= w || y + j < 0 || y + j >= h) continue; const e = Math.hypot(i, j); if (e < E[n] || (e === E[n] && LV[k] < LV[NK[n]])) { E[n] = e; NK[n] = k; } } }
    const L = []; for (let k = 0; k < N; k++) { if (!DR[k] || E[k] >= 1.6) continue; const t = NK[k]; L.push([k * 4, E[k], DF[t], ID[t], OO[k], LV[t]]); }
    if (!L.length) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d');
    return (sp.svv = { L, c, cx, im: cx.createImageData(w, h), n: 0, R: 0, G: 0, tree: 1 }); };
  /* Hvilke årer spriten får: treet, eller cellene med 'dcelle' (lagret på bildet med navnet på varianten, så en ny nøkkel regner dem på nytt). */
  const svData = sp => { if (!sp) return null; const k = DK('celle') ? 'celle' : 'tre'; if (sp.svv !== undefined && sp.svvK === k) return sp.svv; sp.svv = undefined; sp.svvK = k; return k === 'celle' ? svVein(sp) : svTree(sp); };
  /* Ett bilde av årene: R = fronten (px fra brystet), G = styrken (0–1), t = arenaens tid, F = hvor hvit fronten er, P = fase 2 (0–1: sprekkene i det oransje).
     Trinnene som ett lag med alfa (laget legges med source-atop). */
  const svDraw = (X, m, sp, R, G, t, F, P) => {
    const V = svData(sp); if (!V) return; const D = V.im.data, cr = [0, 1, 2].map(i => mix(SVL[i], SVH[i], G)), ci = [mix(0.8, 1, G), mix(0.24, 0.48, G), mix(0.04, 0.08, G)], co = [mix(0.46, 0.8, G), mix(0.1, 0.24, G), mix(0.02, 0.04, G)];
    const a2 = 0.45 + 0.35 * G, a1 = 0.55 + 0.4 * G, e2 = 0.9 + 0.6 * G, e1 = 0.55 + 0.35 * G, k = 0.95 + 0.4 * G, al = 1 - (1 - a2) * (1 - a1), w2 = a2 * (1 - a1) / al, w1 = a1 / al; let n = 0; D.fill(0);
    const oc = [0, 1, 2].map(i => mix(SVO[0][i], SVO[1][i], G)), oa = (0.45 + 0.45 * G) * c01(P || 0);
    for (const q of V.L) { const o = q[0], e = q[1], df = q[2], lv = q[5] || 0; if (df >= R || e >= e2 || (lv && e >= 0.5)) continue;   /* treet: greinene og kvistene bare streken */
      if (q[4]) { if (e >= 0.5 || oa < 0.01) continue; D[o] = 255 * oc[0]; D[o + 1] = 255 * oc[1]; D[o + 2] = 255 * oc[2]; D[o + 3] = 255 * oa; n++; continue; }   /* det oransje: bare streken, i fase 2 */
      if (e < 0.5) { const v = df / 12 - 0.45 * t + q[3] * 7.3, wk = c01((1 - io(c01((R - df) / 5))) * F + io(c01((v - floor(v) - 0.8) / 0.16)) * 0.75);   /* fronten, og klumpene som vandrer utover */
        const kk = k * (lv === 2 ? 0.72 : lv === 1 ? 0.88 : 1); D[o] = 255 * min(1, mix(cr[0], 1, wk) * kk); D[o + 1] = 255 * min(1, mix(cr[1], 0.97, wk) * kk); D[o + 2] = 255 * min(1, mix(cr[2], 0.86, wk) * kk); D[o + 3] = 255; n++; }
      else if (e < e1) { D[o] = 255 * (co[0] * w2 + ci[0] * w1); D[o + 1] = 255 * (co[1] * w2 + ci[1] * w1); D[o + 2] = 255 * (co[2] * w2 + ci[2] * w1); D[o + 3] = 255 * al; }   /* indre trinn over det ytre */
      else { D[o] = 255 * co[0]; D[o + 1] = 255 * co[1]; D[o + 2] = 255 * co[2]; D[o + 3] = 255 * a2; } }   /* ytre trinn */
    V.n = n; V.R = R; V.G = G; if (!n) return; V.cx.putImageData(V.im, 0, 0); X.drawImage(V.c, -(sp.bx || 0) * m, -(sp.by || 0) * m, 96 * m, 96 * m); };
  /* Laget i kampen (lyset bærer det): fase 1 R 16 px (brystet) og G 0,16–0,28 i hjertets takt; fase 2 (As.p2: 0 → 1 de første 3,2 s etter dkLook) R over hele kroppen
     og G 0,55–0,8 (sms2); blusset når han treffes (S3.fk) og når stedet slår til (S3.zap). */
  const svFx = (As, S3, hb) => { if (GM('spr')) return null; const p = As.p2 || 0, R = mix(16, 80, Math.sqrt(p)), t = As.t, F = p > 0.001 && p < 0.999 ? 0.8 : 0.35,
      G = min(1, mix(0.16 + 0.12 * hb, 0.55 + 0.25 * hb, p) + 0.35 * (S3.fk || 0) + 0.3 * (S3.zap || 0)), f = (X, m, sp) => svDraw(X, m, sp, R, G, t, F, p);
    f.id = 'vein'; f.R = R; f.G = G; return f; };
  if (typeof ARENA !== 'undefined') ARENA.def('dk150', { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 }, get litDark() { return STAND(); },   /* sm30: den mørke spriten får stedets lys (arena.js) */
    scene: S => { const g = C.g; g.fillStyle = '#040203'; g.fillRect(0, 0, 512, 384); C.blob(377, 70, 150, '#ff8a2a', 0.22, 1); C.blob(377, 70, 70, '#000000', 0.9, 0); C.blob(300, 330, 300, '#ff7a2a', 0.07, 1, 0.3); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.2, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Psystrike']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena('dk150', {
    home: [0, 0, 0], foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffd0a0', glow: '#ff7a2a', fog: '#0a0402', glowH: 6 },
    cam: () => { const c = STAND() ? ACAMN : ACAM; return { fv: c.fv, cp: c.cp.slice(), kq: c.kq, tg: c.tg.slice() }; },
    place(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; cave(T, S); cosmosMake(T, S, 0);
      const tw = new T.Mesh(new T.CylinderGeometry(42, 46, 40, 48, 4, true, PI + PI / 3, PI * 4 / 3), S.cv.wall.material); tw.position.y = 14; S.scene.add(tw); S.tw = tw;
      const aI = S.cv.cr.geometry.attributes.aI; CRY.forEach((q, i) => { aI.array[i * 4 + 1] = -10; aI.array[i * 4 + 2] = -10 + q.s; }); aI.needsUpdate = true;
      /* Glør som stiger over øya hele kampen (en løkke), og etter fase 2: glasspissene rundt ham og skårene som svever (svart glass med oransje kant, GLF). */
      S.emb = K.pts(110, i => { const a = rnd(i, 961) * TAU, r = 1.5 + 7 * Math.sqrt(rnd(i, 962)); return { p: [cos(a) * r, 0.05, sin(a) * r], v: [0.25 * (rnd(i, 963) - 0.5), 0.35 + 0.7 * rnd(i, 964), 0.25 * (rnd(i, 965) - 0.5)], b: 9 * rnd(i, 966), l: 5 + 4 * rnd(i, 967), z: 0.04 + 0.07 * rnd(i, 968) }; },
        { t0: 0, loop: 1, add: 1, g: -0.05, drag: 0.1, px: 70, sway: 0.5, c: ['#ffe2b0', '#ff8a2a', '#8a1c06'], fade: 0.6 }); S.scene.add(S.emb);
      const gm = () => K.shader(AFV, GLF, { uO: K.uv(K.u3('#6e2c0c')) }), o = new T.Object3D(), flat = g => { const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };   /* flate sider: svart glass med lys bare i kantene */
      S.spk = new T.InstancedMesh(flat(new T.ConeGeometry(1, 1, 4)), gm(), ASPK.length); S.spk.frustumCulled = false; S.spk.visible = false; S.scene.add(S.spk);
      S.hov = new T.InstancedMesh(flat(new T.TetrahedronGeometry(1, 0)), gm(), 22); S.hov.frustumCulled = false; S.hov.visible = false; S.scene.add(S.hov); S.o3 = o;
      /* sm30: hullet lavere i arenaen (himmelen og speilingen i bakken), mørk røyk fra føttene og tre skår av svart glass som kretser bak ham */
      S.hd3 = STAND() ? HDA : HD; if (STAND()) { const u = S.su; u.uH.value.set(HDA[0], HDA[1], HDA[2]); u.uHx.value.set(HDAX[0], HDAX[1], HDAX[2]); u.uHy.value.set(HDAY[0], HDAY[1], HDAY[2]);
        for (const m of [S.cv.isl, S.cv.lake]) { const uu = m.material.uniforms; if (uu.uHd) uu.uHd.value.set(HDA[0], HDA[1], HDA[2]); }
        S.smk = K.pts(42, i => { const a = rnd(i, 1211) * TAU, r = 0.15 + 0.55 * rnd(i, 1212); return { p: [cos(a) * r, 0.05, sin(a) * r * 0.7], v: [0.12 * (rnd(i, 1213) - 0.5), 0.22 + 0.3 * rnd(i, 1214), 0.12 * (rnd(i, 1215) - 0.5)], b: 4.5 * rnd(i, 1216), l: 3.6 + 1.4 * rnd(i, 1217), z: 0.3 + 0.35 * rnd(i, 1218) }; },
          { t0: 0, loop: 1, g: -0.04, drag: 0.3, px: 300, sz0: 0.7, sz1: 2.8, sway: 0.6, c: ['#2a160c', '#140a06', '#060302'], fade: 0.5, a: 0.6 }); S.scene.add(S.smk);
        S.orb = new T.InstancedMesh(flat(new T.TetrahedronGeometry(1, 0)), gm(), 3); S.orb.frustumCulled = false; S.scene.add(S.orb); }
      return S; },
    dress(S, K, T, fig, m) { const g0 = K.ray(190, 372, 0); S.meG = [g0.x, 0, g0.z]; },   /* bakken under din Pokémon (kameraet står lavere enn verktøykassas 0,5) */
    state(S, t, o, st) { const U = K.U(), u = S.su, c = S.cv, { p2, fT, pk, pr } = st, hb = 0.5 + 0.5 * sin(TAU * t / 0.98), cam = { x: S.cp[0], y: S.cp[1], z: S.cp[2] };
      const fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 4.5) : 0, h = o.hit, hk = h && h[2] >= 0 && h[2] < 2 ? Math.exp(-h[2] * 3.5) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0;
      lightCave(U, { key: '#ffb070', sh: '#2a1208', fog: '#0a0402', fogK: 0.6, rim: 1.0, rimc: '#ffd0a0', glowc: '#ff7a2a', glow: 0.45 }); if (U.uDisB) U.uDisB.value = 0;
      { const u2 = S.cv.cr.material.uniforms.uR2; if (u2) u2.value.set(N2('krys') ? 1 : 0, -99); }
      caveSet(S, t, { mode: 1, dark: 0.45 + 0.15 * pk - 0.3 * zap, up: 0.9 + 0.5 * p2 + 1.2 * zap, upc: '#ff7a2a', gl: 0, col: 0, emb: 1 + 2 * zap, or: 1 });
      c.wall.visible = c.roof.visible = c.st.visible = false; S.tw.visible = true;
      /* Rommet: hullet bak ham, matet i hjertets takt; etter fase 2 er stjernene borte og hullet er skya (den mørke auraen). */
      const R = AR0 * (1 + 0.04 * hb * p2), feed = 0.7 + 0.18 * hb + 0.5 * chg + 0.5 * fk, ring = 0.45 + 1.0 * chg + 0.8 * zap + 0.5 * fk;
      u.uOn.value.set(-100, -100, -100); u.uR.value = R; u.uHa.value = 1 - pk; u.uFeed.value = feed; u.uRing.value = ring; u.uNeb.value = 0.7; u.uStar.value = 1; u.uLit.value = 1;
      u.uAllX.value.set(pr ? t - st.pT - 4 : 1e9, 0.22); u.uAu.value = SKYN() ? 0.9 * pk : 0; u.uCl.value.set(SKYN() ? 0 : 0.72 * pk + 0.1 * pk * hb, R * ((SKYN() ? 17 : 7.5) + 0.3 * sin(t * 0.21)), pr ? 0.6 * Math.exp(-st.pT * 1.5) : 0); u.uBh.value.w = 0;
      if (DSOL()) { u.uCl.value.set(0, R, 0); u.uDb.value.set(min(1, 0.35 * fk + 0.5 * zap + (pr ? 0.8 * Math.exp(-st.pT * 1.5) : 0)), 1, 0.2 * (1 + 0.015 * hb), 0); }   /* runde 8.12: den mørke auraen, roligere (calm), og den blusser når han treffes eller stedet slår til */
      S.sky.visible = true; S.pS.end(); S.pW.end(); S.pK.end();
      /* Bakken: sprekkene slår i hjertets takt og blusser når han treffes; lyspølen der et treff eller stedets slag lander. */
      const mg = S.meG || [1, 0, 5], zt = [mg[0] * 0.7 - 0.45, 0.05, mg[2] * 0.7],   /* mellom dere, like foran din Pokémon (aldri på den) */ lp = zap > 0.02 ? [zt[0], zt[2], 2.6, 1.6 * zap] : h && hk > 0.02 ? [h[0], h[1], 2.6, 1.1 * hk] : STAND() ? [0, 0.1, 1.5, 0.28 + 0.22 * hb] : [0, 0, 2, 0];   /* sm30: lyspølen under føttene i hjertets takt */
      if (c.isl.material.uniforms.uHq) gndSet(S, { ck: [0, 0.2, 12, DK('nett') ? 0.42 + 0.14 * hb + 0.35 * p2 + 0.4 * pk + 0.8 * fk + 0.6 * zap : 0.34 + 0.14 * hb + 0.2 * p2 + 0.15 * pk + 0.8 * fk + 0.6 * zap], pl: lp, hq: [R, feed * (1 - pk) + 0.5 * pk, ring * (1 - pk), 1 - 0.75 * pk], ckf: 2.3 + 0.5 * p2 + 0.3 * hb });   /* runde 8.12: sprekkene lyser rundt ham, ikke under din Pokémon */
      /* Stedet slår til: ringen lades (0,45 s), og en stråle fra hullet slår ned ved din Pokémon. */
      S.rb.m.visible = false; if (zap > 0.03) { const hd = S.hd3 || HD, far = [cam.x + hd[0] * 420, cam.y + hd[1] * 420, cam.z + hd[2] * 420], tg = zt;
        S.rb.set(cam, i => { const k = i / 16, e = 1 - (1 - k) ** 3; return [mix(far[0], tg[0], e), mix(far[1], tg[1], e), mix(far[2], tg[2], e)]; }, (i, p) => 0.04 + Math.hypot(cam.x - p[0], cam.y - p[1], cam.z - p[2]) * 0.03, i => min(1.3, 1.6 * zap) * (0.35 + 0.65 * (i / 16))); }
      /* Etter fase 2: glasspissene rundt ham (de skjøt opp i treffet) og skårene som svever (langsomt, under 0,2 Hz). */
      const ob = S.o3; S.spk.visible = S.hov.visible = pk > 0.02;
      if (pk > 0.02) { ASPK.forEach((q, i) => { const hh = q.h * pk * 0.9; ob.position.set(q.x + q.lean * hh * 0.5, hh / 2, q.z - 0.6); ob.rotation.set(0, i * 1.3, -q.lean * 0.5); ob.scale.set(q.w * 1.1, hh, q.w * 1.1); ob.updateMatrix(); S.spk.setMatrixAt(i, ob.matrix); }); S.spk.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 22; i++) { let x = -10 + 15 * rnd(i, 971), z = -11 + 11 * rnd(i, 972); const y = 1.0 + 5.0 * rnd(i, 973), s = (0.3 + 0.7 * rnd(i, 974)) * pk; if (abs(x) < 1.8 && z > -3) x += x < 0 ? -2.2 : 2.2;
          ob.position.set(x, y + 0.25 * sin(t * (0.5 + 0.5 * rnd(i, 975)) + i), z); ob.rotation.set(t * 0.11 * (rnd(i, 976) - 0.5) + i, t * 0.09 + i * 2.1, i * 0.7 + 0.2 * sin(t * 0.4 + i)); ob.scale.set(s, s * 1.7, s * 0.22); ob.updateMatrix(); S.hov.setMatrixAt(i, ob.matrix); }
        S.hov.instanceMatrix.needsUpdate = true; }
      /* sm30: glør som suges inn i brystet hans i spiraler (S.pW, som strømmen i filmen), og skårene som kretser bak ham (under 0,2 Hz) */
      if (S.orb) { const pw = S.pW; for (let i = 0; i < 64; i++) { const Tp = 1.8 + 1.8 * rnd(i, 1201), a0 = rnd(i, 1203) * TAU, R0 = 1.4 + 2.4 * rnd(i, 1204), y0 = 0.1 + 2.4 * rnd(i, 1205) ** 1.4, sg = i % 2 ? 1 : -1;
          for (let j = 0; j < 3; j++) { const uu = (((t - 0.05 * j) / Tp + rnd(i, 1202)) % 1 + 1) % 1, e = uu ** 1.6, a = a0 + 2.4 * e * sg, al = sin(PI * uu) ** 0.7 * (0.55 + 0.3 * hb + 0.4 * fk) * [1, 0.5, 0.22][j]; if (al < 0.03) continue;
            const R1 = R0 * (1 - e); pw.put(ACH[0] + cos(a) * R1, mix(y0, ACH[1], e), ACH[2] + sin(a) * R1 * 0.8, al * mix(0.75, 1, e), al * mix(0.22, 0.55, e), al * mix(0.06, 0.2, e), 2.4 + 1.8 * rnd(i, 1206)); } } pw.end();
        for (let i = 0; i < 3; i++) { const a = TAU * (0.11 * t + i / 3), s = 0.32 + 0.12 * i; ob.position.set(cos(a) * 2.5, 1.0 + 0.55 * i + 0.18 * sin(0.37 * t + i * 2), -2.9 + sin(a) * 2.2); ob.rotation.set(0.6 * t * (0.5 + 0.2 * i) + i, 0.45 * t + i * 2.1, 0.3 * sin(0.3 * t + i));
          ob.scale.set(s, s * 1.8, s * 0.24); ob.updateMatrix(); S.orb.setMatrixAt(i, ob.matrix); } S.orb.instanceMatrix.needsUpdate = true; }
      S.zap = zap; S.fk = fk; },
    scene(As, S3, sn, q) { const P = q.P, p2 = As.p2, zap = S3.zap || 0, fk = S3.fk || 0;
      /* Lyset på din Pokémon: mørkt, varmt nedenfra fra sprekkene og en oransje kant fra skiva bak; stedets slag lyser den opp. Han selv er det mørke bildet. */
      const hb = 0.5 + 0.5 * sin(TAU * As.t / 0.98);
      const L = STAND() ? C.lightSet({ amb: C.blend('#d0c2b8', '#ffe8d0', 0.5 * zap), sat: 1, lift: '#0e0503', lights: [{ col: '#ff7a2a', a: 0.34 + 0.2 * hb + 0.4 * fk + 0.3 * zap, h: 0.42 }], rim: [{ col: '#ffc890', dx: 0.35, dy: 1, a: 1 }, { col: '#ff8a3a', dx: -1, dy: 0.2, a: 0.35 + 0.2 * p2 }],   /* sm30: han (den mørke spriten) og din Pokémon (bør 3) */
        me: { amb: C.blend('#cfc4bc', '#ffe0c0', 0.6 * zap), sat: 1, lights: [{ col: '#ff8a3a', a: 0.2, h: 0.4 }, { col: '#ffe6c8', a: 0.5 * zap, h: 0.7, top: 1 }], rim: [{ col: '#ffb878', dx: 1, dy: -1, a: 0.5 + 0.4 * zap }] } })
      : C.lightSet({ amb: C.blend('#a39088', '#ffe0c0', 0.5 * zap), sat: 0.92, lift: '#1c0d08', lights: [{ col: '#ff8a3a', a: 0.22 + 0.1 * p2, h: 0.45 }], rim: [{ col: '#ffc890', dx: 1, dy: 1, a: 0.5 }],
        me: { amb: C.blend('#9a8880', '#ffe0c0', 0.6 * zap), lights: [{ col: '#ff8a3a', a: 0.2, h: 0.4 }, { col: '#ffe6c8', a: 0.5 * zap, h: 0.7, top: 1 }], rim: [{ col: '#ffb878', dx: 1, dy: -1, a: 0.5 + 0.4 * zap }] } });
      if (L) L.fx = svFx(As, S3, hb);   /* sms1: årene på spriten (svDraw, tegnet av arena.js) */
      C.contact(As.foe[0], As.foe[1] + 2, 62 * As.fk, STAND() ? { a: 0.7, col: '#000000', sy: 0.18 } : { a: 0.5, col: '#000000', sy: 0.13 });   /* sm30: skyggen etter den nye vinkelen */ C.contact(As.me[0], As.me[1] - 3, 64 * As.mk, { a: 0.6, col: '#000000', sy: 0.2 });
      P.bloom = 0.36 + 0.2 * zap + 0.12 * fk; P.bloomT = 0.64; P.vig = 0.42; P.vigc = '#050203'; P.grain = 0.03; if (zap > 0.5) { P.sh = (P.sh || 0) + 2 * zap; P.fl = max(P.fl || 0, 0.2 * (zap - 0.5) * 2); P.fc = '#ffd8b0'; } },
  });

  G3D.def('c3:dk150p', {
    len: LEN6, hold: 0, R: HIT6 + 0.1, at: 0, mus: { get bed() { return BED('fase2'); } }, fig: 2, models: ['mewtwo', 'mewtwo_dark', 'mewtwo_anim'], edge: null, env: { rim: '#ffd0a0', glow: '#ff7a2a', fog: '#0a0402', glowH: 6 },
    make(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; cave(T, S); makeFigs(T, S); cosmosMake(T, S, 1); (SFX() ? burstN : burst)(S, HIT6, 3.0); if (SFX() && R2G()) glassMake(S, HIT6);
      const tw = new T.Mesh(new T.CylinderGeometry(42, 46, 40, 48, 4, true, PI + PI / 3, PI * 4 / 3), S.cv.wall.material); tw.position.y = 14; S.scene.add(tw); S.tw = tw;
      const aI = S.cv.cr.geometry.attributes.aI; CRY.forEach((q, i) => { aI.array[i * 4 + 1] = -10; aI.array[i * 4 + 2] = -10 + q.s; }); aI.needsUpdate = true;
      /* Flakene av bakken (samme stein som øya). */
      const fk = new T.InstancedMesh(new T.CylinderGeometry(1, 0.8, 0.22, 6), K.shader(RVI, RF, rockU()), FLK6.length); fk.frustumCulled = false; S.scene.add(fk); S.fk = fk; S.cv.rocks.push(fk);
      S.o3 = new T.Object3D();
      /* sm7: treffet i ryggen som fjær (S.jb: brystet kastes fram, S.jr: roten opp og fram), og halen (bevMake: drevet av stigningen). */
      const hitS = t => t < HIT6 ? 0 : kf(t, [[HIT6, 0], [HIT6 + 0.1, 1, eo], [HIT6 + 0.7, 0.35, io], [HIT6 + 2.6, 0.1, io]]);
      S.jb = X.follow(hitS, { f: 2.0, z: 0.4, t0: HIT6 - 0.5 }); S.jr = X.follow(t => [hitS(t), hitS(t)], { f: 1.4, z: 0.45, t0: HIT6 - 0.5 });
      bevMake(S, t => 1.1 * io(seg(t, RUN6, HIT6)) + 0.45 * hitS(t), () => 1); svevMake(S, t => upN(t) + 0.45 * hitS(t), -1);   /* sm16 */
      const gzS = t => io(seg(t, HIT6 + 1.7, HIT6 + 2.5)); S.gzC = X.follow(gzS, { f: 0.9, z: 0.6, t0: HIT6 + 1.2 }); S.gzH = X.follow(t => gzS(t - 0.25), { f: 0.7, z: 0.65, t0: HIT6 + 1.2 }); return S; },   /* sm27: blikket */
    act(S, t, o) { const U = K.U(), qk = seg(t, QU[0], QU[0] + 1.5) * (1 - seg(t, HIT6, HIT6 + 0.4)), br = t >= HIT6;
      { const bk = io(seg(t, RUN6 + 0.6, EYE6 - 0.3)) * (TREFF() ? 1 - 0.5 * io(seg(t, HIT6 + 0.5, HIT6 + 1.6)) : 1 - seg(t, HIT6, HIT6 + 0.25)),   /* sm38: lyset blir bak ham gjennom treffet */ lc = lerpHex('#ffb070', '#4a2410', bk), ls = lerpHex('#2a1208', '#0c0503', bk), h2 = c => '#' + c.map(v => (v < 16 ? '0' : '') + v.toString(16)).join('');   /* lyset flytter seg bak ham når strålen nærmer seg: han blir en mørk skikkelse med lys kant, og øynene tennes i mørket */
        lightCave(U, { key: h2(lc), sh: h2(ls), fog: '#0a0402', fogK: 0.6, rim: 1.0 + 1.5 * qk + 1.6 * seg(t, EYE6 - 1.5, HIT6), rimc: '#ffd0a0', glowc: '#ff7a2a', glow: 0.45 * (1 - 0.6 * qk) }); if (U.uDisB) U.uDisB.value = 0; }   /* fase 2 er i rommet: ingen luftdis fra null */
      { const u2 = S.cv.cr.material.uniforms.uR2; if (u2) u2.value.set(N2('krys') ? 1 : 0, -99); }
      caveSet(S, t, { mode: 1, dark: 0.55 * qk, up: 1.3 * (1 - 0.5 * qk) + (TREFF() ? 0.6 : 1.5) * hit(t, HIT6, 1.2), upc: '#ff7a2a', gl: 0, col: 0, emb: 1, or: 1 });
      const c = S.cv; c.wall.visible = c.roof.visible = c.st.visible = false; S.tw.visible = true; S.fk.material.uniforms.uUp.value = 0.45;   /* flakene holder seg mørke (de ble gule flater i lyset fra treffet) */
      if (S.mx) { fallClip(S, 99); S.eyk = 1; } else { fallM(S, 99, FALL); S.M.add(EYELID(1), 1); } S.M.root.visible = GM('lik');   /* sm12: ikke i fase 2 (Jazz 1.12) */
      /* Han står (som i kampen) og stiger sakte fra 0:28,4 med armene ut; strålen treffer ham i ryggen og kaster ham litt fram og opp; brølet. */
      const D = S.D, P = P0(t); D.root.visible = true; const r = io(seg(t, RUN6, RUN6 + 2.6)), nb = BEV();
      P.bow = 0.2 * seg(t, SX6, SX6 + 0.8) * (1 - r); P.roar = t < HIT6 + 0.1 ? 0 : kf(t, [[HIT6 + 0.1, 0], [HIT6 + 0.4, 1, eo], [HIT6 + 2.4, 1], [HIT6 + 3.1, 0.3, io]]);
      if (nb) P.t = 0;
      poseKR(D, P, 0, r); setMouth(D, t >= HIT6 + 0.1 ? 'attack_strong_' : 'normal_');
      const jolt = kf(t, [[HIT6, 0], [HIT6 + 0.12, 1, eo], [HIT6 + 0.9, 0.55, io]]) || 0;
      if (!nb) { D.root.position.set(0, D.fy + 0.35 + 0.04 * sin(t * 1.5) + 1.1 * io(seg(t, RUN6, HIT6)) + 0.3 * jolt, 0.25 * jolt); D.root.rotation.set(-0.12 * jolt, 0, 0); }
      else { /* sm7: stigningen med brystet fram og hodet mot strålen (hendene åpnes med RISE), treffet i ryggen kaster ham fram og opp (fjær med overskudd), brølet med armene ut */
        const jb = S.jb(t), app = seg(t, HIT6 - 1.6, HIT6), br = sin(TAU * t / 4.8), ro = P.roar, hl = HALE() ? 1 : 0, bb = BROL();
        if (hl && r < 1) D.add(TAILR, 1 - r);   /* RISE har halen (TAILR) med vekten r: resten til 1 */
        const t6 = hl && LAND() ? io(seg(t, HIT6 + 2.2, HIT6 + 3.3)) : 0; if (t6 > 0) { D.add(TAILR, -t6); D.add(TAILS, t6); }   /* sm32: halen legger seg mens han synker */
        /* sm27 (må 4): bøyen mot strålen med de målte aksene (til sammen rundt 160° i v2, så ansiktet pekte bakover): brystet tar den, hodet nesten ikke ('gbrol': v2) */
        D.add({ Spine1: [-(bb ? 0.12 : 0.25) * app - (bb ? 0.26 : 0.42) * jb + 0.03 * br - 0.12 * ro, 0, 0], Spine2: [-(bb ? 0.05 : 0.12) * app - (bb ? 0.1 : 0.22) * jb + 0.025 * br - 0.1 * ro, 0, 0],
          Neck: [-(bb ? 0.04 : 0.15) * app - (bb ? 0.06 : 0.25) * jb - (bb ? 0.03 : 0.1) * ro, 0, 0], Head: [-(bb ? 0.05 : 0.3) * app - (bb ? 0.12 : 0.3) * jb + (bb ? 0.33 * ro : 0), 0, 0], L_Arm: [0, 0.35 * app + 0.3 * jb + 0.35 * ro, -0.15 * app - 0.35 * jb - 0.3 * ro], R_Arm: [0, -0.35 * app - 0.3 * jb - 0.35 * ro, -0.15 * app - 0.35 * jb - 0.3 * ro],
          L_ForeArm: [0, 0, -0.1 * ro], R_ForeArm: [0, 0, -0.1 * ro], L_UpLeg: [0, 0, 0.25 * jb], R_UpLeg: [0, 0, 0.3 * jb], L_Leg: [0, 0, 0.3 * jb], R_Leg: [0, 0, 0.35 * jb] }, 1);
        if (hl && S.tc) S.tc.add(D, t, 1 - 0.6 * t6);
        const sv = SVEV(), so = sv ? (D.add(HOVA, (1 - r) * (1 - 0.6 * ro)), D.add(HOVL, 1 - r), D.add(RISE2, r), svevAdd(S, D, t, 1, ro)) : null;   /* sm16: svevet ('gsvev': den stive figuren) */
        const up = sv ? upN(t) : 1.1 * io(seg(t, RUN6, HIT6)), jr = S.jr(t);
        const d6 = dd6(t); D.root.position.set(so ? so[0] : 0, D.fy + (0.35 + up + 0.45 * jr[0]) * (1 - d6) + (so ? so[1] : breathY(t)) * (1 - (S.svK ? 0 : 0.5) * r), 0.5 * jr[1]); D.root.rotation.set(-0.22 * jb, 0, 0); }   /* sm27: nedstigningen ('gland': uten) */
      /* sm27 (må 1): blikket mot din Pokémon i stedet for vendingen (brystet og hoftene etter hodet), og siktet (må 4): ansiktet mot linsa fra nærbildet der øynene tennes;
         i treffet slipper siktet litt (rykket synes), så holder det i brølet. Kameraet er dette bildets: nærbildets regnes fra figuren etter en D.apply, klipp 7 er cam7. */
      const gzI = nb && VEND() && !SNU(), gz = gzI ? io(seg(t, HIT6 + 1.7, HIT6 + 2.5)) : 0;
      if (VEND() && nb && !gzI) { const [vh, vb] = vend(t, HIT6 + 1.9); D.add({ Head: [0.14 * vh, -0.35 * vh, 0], Neck: [0, -0.15 * vh, 0] }, 1); D.root.rotation.y = -0.62 * vb; }
      else if (gzI) { D.add({ Spine2: [0, 0, -0.13 * S.gzC(t)], BASE: [0, -0.06 * S.gzH(t), 0] }, 1); if (!BROL()) { const vh = io(seg(t, HIT6 + 1.9, HIT6 + 2.8)); D.add({ Head: [0.14 * vh, -0.35 * vh, 0], Neck: [0, -0.15 * vh, 0] }, 1); } }
      if (nb && BROL() && t >= C6.FACE - 0.3) { const dip = seg(t, HIT6, HIT6 + 0.08) * (1 - seg(t, HIT6 + 0.2, HIT6 + 0.7)), wa = 0.75 * seg(t, C6.FACE - 0.3, C6.FACE) - 0.5 * dip + 0.1 * gz; D.apply();
        let cm; if (t < HIT6 - 0.02) { const F = beamFr6(S), uu = c01((t - C6.FACE) / (HIT6 - 0.02 - C6.FACE)), d = mix(3.9, 3.1, io(uu)); cm = [F.T[0] + F.u[0] * d, F.T[1] + F.u[1] * d + 0.35, F.T[2] + F.u[2] * d]; }
        else cm = cam7(t, c01((t - HIT6 + 0.02) / (LEN6 - HIT6 + 0.02)));
        D.add({ Head: aimHead(S, D, cm, gz, wa, 1.1) }, 1); }
      const ey = seg(t, EYE6, EYE6 + 0.3), q6 = { body: 0.12 + (TREFF() ? 0.1 : 0.4) * hit(t, HIT6, 2.0), bodyC: '#ff9a3c', stone: 0.85 + 0.15 * hit(t, HIT6, 2), eye: ey > 0 ? 0 : 1 }; dMats(S, q6); D.eye(0, 0, 1.8 * ey);
      eyeSet(S, q6, eyeIg(t, EYE6), hit(t, HIT6, 1.5), GM('lukk') ? null : 'open');
      if (S.gls) { if (S.shd) S.shd.visible = false; glassSet(S, t, 3.0); } else if (S.shd) S.shd.at(t, S.shdT, { g: 13, floor: 0.02 });
      { const f2 = F2X(), ap = seg(t, RUN6 + 0.8, HIT6), vg = t < HIT6 ? 0.18 + 0.34 * ap * ap : 0.5 + 0.5 * Math.exp(-(t - HIT6) * 0.9) + 0.07 * sin(TAU * t / 0.98);   /* sm19: korrupsjonen brer seg mens strålen nærmer seg, og står tent etter treffet */
        if (f2) veinSet(S, t < HIT6 ? 2.3 + (VRM - 2.3) * Math.sqrt(ap) * 0.8 : VRM, vg, mixC('#b8481a', '#ffa44a', c01(vg))); else veinSet(S, 0, 0, [1, 1, 1]);
        S.gq = f2 && S.cv.isl.material.uniforms.uHq ? { ck: [0, 0.2, 12, t < HIT6 ? 0.4 + 0.75 * ap * ap : 0.75 + 0.9 * Math.exp(-(t - HIT6) * 1.2)], pl: [0, 0.2, 5.5, (TREFF() ? 0.7 : 1.3) * hit(t, HIT6, 1.1)], ckf: t < HIT6 ? 0 : mix(14, 2.8, io(seg(t, HIT6 + 0.8, HIT6 + 3.2))) } : null; }   /* øynene (sm4): tennes med vilje på 0:32,4; sm14: åpne fra start ('glukk': mørke til tenningen) */
      S.rw = P.roar;
      /* Flakene: løsner fra bakken etter tur, stiger sakte og vrir seg; på treffet slynges de utover og opp. */
      const ob = S.o3, f2k = F2X(); FLK6.forEach((q, i) => { const u = io(seg(t, q.t0, q.t0 + 3.2)), b = max(0, t - HIT6), up = q.h * u + 0.08 * sin(t * 1.3 + i), out = b > 0 ? q.v * (f2k ? 2.6 : 1) * (1 - Math.exp(-b * 1.6)) : 0;
        let fa = q.a; if (f2k) { const dA = ((fa - 1.0 + PI) % TAU + TAU) % TAU - PI; if (abs(dA) < 0.85) fa = 1.0 + (dA < 0 ? -1 : 1) * (0.85 + 0.4 * abs(dA)); }   /* sm19: ikke mellom ham og kameraet */
        ob.position.set(q.x + cos(fa) * out, -0.14 + up + 0.4 * out, q.z + sin(fa) * out); ob.rotation.set(q.sp * u + 0.3 * b, q.a + 0.25 * t * q.sp, 0.5 * q.sp * u + 0.4 * b);
        ob.scale.set(q.s, 1, q.s * 0.8); ob.updateMatrix(); S.fk.setMatrixAt(i, ob.matrix); }); S.fk.instanceMatrix.needsUpdate = true;
      cosmosP(S, t);
      if (S.gq) { const su = S.su; S.gq.hq = [su.uR.value, min(1.5, su.uFeed.value), su.uRing.value, su.uHa.value]; gndSet(S, S.gq); }   /* sm22: etter himmelen (bildet er en ren funksjon av tiden) */
    },
    shots: late(lateP)([
      /* 1 Kampens vinkel: han står i den revne hula med hullet bak; «Something is happening…»; 0:20,53 eksploderer alle stjernene; det rosa støvet går i spiral inn i hullet. */
      [0, (S, u, a, t) => { K.cam(mix(-2.6, -3.4, u), mix(1.4, 1.1, u), mix(10.5, 11.8, u), mix(-0.6, -1.2, u), mix(2.6, 3.6, u), -4, mix(46, 54, u)); S.post.sh = X.hk(S, t, SX6, 0.9, 1.6); S.post.fl = 0.45 * hit(t, SX6, 0.12); S.post.flc = '#ffe0f0'; }],
      /* 2 Vidt og lavt mot hullet: det eksploderer på 0:23,97, svart og oransje støv. */
      [C6.HOLE, (S, u, a, t) => { K.cam(mix(4.5, 3.8, u), 0.6, mix(13, 12.2, u), -1.5, 6, -10, 58); S.post.sh = X.hk(S, t, HX6, 1.0, 2.2); S.post.fl = 0.4 * hit(t, HX6, 0.1); S.post.flc = '#ffd0a0'; }],
      /* 3 Langt ute, ved siden av veien: skya samler seg til en stråle (0:27,50) som peker mot ham, og så raser den av gårde (0:28,4). */
      [C6.FAR, (S, u, a, t) => { const F = beamFr6(S), A = onBeam6(F, 0.17, 0, 0), B = onBeam6(F, 0.11 + 0.08 * io(u), 0, 0); K.cam(A[0] - F.u1[0] * 150 + 18 * u, A[1] + 26, A[2] - F.u1[2] * 150, B[0], B[1], B[2], 50); }],
      /* 4 Fra siden, midt på veien: strålen raser mot og forbi oss. */
      [C6.SIDE, (S, u, a, t) => { const F = beamFr6(S), A = onBeam6(F, 0.34, 0, 0), B = onBeam6(F, 0.12, 0, 0); S.post.spd = 0.55 * seg(u, 0.25, 0.8); S.post.spx = 128; S.post.spy = 96; S.post.spc = '#ffb070'; K.cam(A[0] - F.u1[0] * 16 + F.u2[0] * 5, A[1] - F.u1[1] * 16 + 5, A[2] - F.u1[2] * 16, B[0], B[1], B[2], 58); S.post.sh = X.rk(S, 0.8 * seg(t, C6.SIDE + 0.9, C6.SIDE + 1.4), 2.2); }],
      /* 5 Forfra og lavt: han stiger med armene ut, bakken brekker i flak; bak ham kommer strålen. */
      [C6.BACK, (S, u, a, t) => { K.cam(mix(5.4, 4.8, u), 0.9, mix(9.8, 8.9, u), -3.2, 4.6, -8, 56); S.post.sh = X.rk(S, 0.3 * u, 2.0); }],
      /* 6 Nært forfra: øynene tennes for første gang (0:32,4); lyset bak ham vokser. */
      [C6.FACE, (S, u, a, t) => { const h = S.D.at('Head'), F = beamFr6(S), d = mix(3.9, 3.1, io(u)); K.cam(F.T[0] + F.u[0] * d, F.T[1] + F.u[1] * d + 0.35, F.T[2] + F.u[2] * d, h.x, h.y - 0.05, h.z, 40);
        S.post.sh = X.rk(S, 0.4 * u + 1.0 * seg(t, HIT6 - 0.5, HIT6), 2.2); }],
      /* 7 0:34,26: strålen treffer ham i ryggen; blinket fra brystet; brølet; glasspisser; skjermen knuses og skårene blir hengende. */
      [HIT6 - 0.02, (S, u, a, t) => { if (BROL() && BEV()) { const c = cam7(t, u); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.camP = [c[0], c[1], c[2]]; S.post.sh = X.hk(S, t, HIT6, 1.4, 3.0, 'e'); S.post.fl = (TREFF() ? 0.1 : F2X() ? 0.5 : 0.8) * hit(t, HIT6, 0.1); S.post.flc = TREFF() ? '#ffb070' : '#ffd8b0'; return; }   /* sm27: forfra, skya bak ham ('gbrol': v2) */
        const pk = F2X() ? io(seg(t, HIT6 + 0.7, HIT6 + 2.4)) : 0; K.cam(mix(5.0, 4.4, u), mix(1.3, 1.5, u), mix(7.6, 6.8, io(u)), mix(-0.6, -0.15, pk), mix(2.7, 3.0, pk), mix(-1, -0.2, pk), mix(50, 33, pk));   /* sm19: skyver inn på ham */ S.camP = [mix(5.0, 4.4, u), 1.4, mix(7.6, 6.8, io(u))]; S.post.sh = X.hk(S, t, HIT6, 1.4, 3.0, 'e'); S.post.fl = (F2X() ? 0.5 : 0.8) * hit(t, HIT6, 0.1); S.post.flc = '#ffd8b0'; }],
    ]),
  });
  X.reg('c3:dk150p', { spid: 150, skin: SKIN, back: backBlk, cues: [[HIT6 + 0.1, 'cry']], roar: () => HIT6 + 0.1, swirl: 0,
    look(S, t, P) { P.bloom = 0.42; P.bloomT = 0.62; P.vig = 0.45; P.grain = 0.035; P.ink = 1; },
    fx(S, t, P) { const g = C.g;
      if (t < 1.6) { const a = 1 - seg(t, 1.2, 1.6); g.save(); g.globalAlpha = a; rr(g, 10, 306, 492, 66, 8); g.fillStyle = 'rgba(14,14,20,.9)'; g.fill(); font(g, 17, '600 '); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.fillText('Something is happening…'.slice(0, max(0, floor(t * 34))), 28, 339); g.restore(); }
      if (t >= RUN6 && t < HIT6 + 2.6 && !F2X()) cracksP6(g, S, t);   /* sm19: sprekkene ligger i bakken (RF2) */
      eyeGlow(g, S);
      if (t >= HIT6 - 0.15 && t < HIT6 + 0.5 && !(TREFF() && BROL() && BEV())) { const c = K.proj(...chestW(S)), k = seg(t, HIT6 - 0.15, HIT6) * (1 - seg(t, HIT6 + 0.1, HIT6 + 0.5)); g.save(); g.globalCompositeOperation = 'lighter'; const f2 = F2X(), r = 40 + (f2 ? 110 : 200) * seg(t, HIT6 - 0.15, HIT6 + 0.3), gr = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
        gr.addColorStop(0, `rgba(255,240,220,${(f2 ? 0.7 : 1) * k})`); gr.addColorStop(0.3, `rgba(255,150,60,${(f2 ? 0.45 : 0.7) * k})`); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(c.x - r, c.y - r, 2 * r, 2 * r); g.restore(); }
      spikes6(g, S, t); if (SFX()) { const tf = TREFF() && BROL() && BEV(); boomN(g, S, t - HIT6, tf); boomPost(S, t, HIT6, P, tf ? 0.22 : 0.5); } else boom(g, S, t - HIT6 + EXP);
      glitch(g, 0.6 * hit(t, SX6, 0.2) + 0.6 * hit(t, HX6, 0.2) + (SFX() ? 0 : 1.0 * hit(t, HIT6, 0.25)), t);
      hover(g, t - HIT6 + BR); } });
  /* >>> MEWTWO 4.6 (kilden: work/raids3d/mewtwo/src/mw150.js, satt inn av patch/mw0.py) */
  /* =====================================================================================================================================================
     MEWTWO 4.6 «Tanken» (Fable max, 10.12): introen 'c3:150', arenaen 'c3:150a' og raseriet 'c3:150p'. Kilden er work/raids3d/mewtwo/src/mw150.js (rediger den, og
     kjør work/patch/mw0.py). Alt står i en egen blokk, så ingenting hos Shadow Mewtwo over endres; blokka bruker hula (cave, caveSet, lightCave, hulaMake) og fit.
     Ideen: dypet av Cerulean Cave. Han har bygget tanken sin på nytt av innsjøens vann og sover i den, sammenkrøpet som i spillets soveklipp. En trener forstyrrer.
     Han våkner, slipper vannet, stanser ballen som kastes mot ham, knuser den, holder alt i hula i lufta og slår (Psystrike). Kroppen er spillets egne klipp
     (mewtwo_intro.glb); kraften vises i vannet, steinen, lyset og krystallene. Fiolett finnes bare når kraften brukes. Tidene: filmens tid = kamplåtas tid + PRE.
     Bygget, klagene og lydene: work/raids3d/mewtwo/fable.md.
     ===================================================================================================================================================== */
  {
    const PRE = 11.6, q = s => PRE + floor(s * 30 + 1e-6) / 30, MSPM = 1 / Math.sqrt(1.25);   /* q legger slaget på bildet der lyden starter (30 bilder i sekundet), aldri bildet etter (Deoxys 8.12) */
    /* (forspillet uten låt, låtas tid → filmens, og spillets klipp i filmens målestokk, × 0,89) */   /* forspillet uten låt, låtas tid → filmens, og spillets klipp i filmens målestokk (× 0,89) */
    /* Låtas slag (målt): første slag 1,41 · fire doble slag 6,97–8,93 · temaet 9,59 · store slag 13,03 og 16,78 · hullet 21,86 · det største slaget 22,01 · to slag etter 23,32 */
    const Q = { H1: q(1.41), TICK: q(5.17), EYE: q(6.97), R1: q(7.62), R2: q(8.27), R3: q(8.93), FALL: q(9.59), STOP: q(13.03), CRUSH: q(16.78), HOLE: q(21.86), STRIKE: q(22.01), NAME: q(24.64) };
    Q.LEN = Q.NAME + 3.0; Q.PEB = 4.85;   /* steinen treffer sjøen (forspillet) */
    const sm3 = x => x * x * (3 - 2 * x), sm5 = x => x * x * x * (x * (x * 6 - 15) + 10), RAD = PI / 180;
    const dbg = () => (typeof G3D !== 'undefined' && G3D.dbg150) || null;   /* prøvekroken til verktøyene: { cam, act, post, fx } */
    const MW = 'mewtwo_intro', TANK = { r: 1.55, y0: 0.55, y1: 6.15 }, HOV = 1.9;   /* tanken (kapselen av vann over øya), og hvor høyt han svever i den */
    const LEDGE = [1.5, 0.9, 21.6], BRH = 2.0;   /* hyllas spiss, der treneren stopper (bak kampkameraet), og trenerens høyde */
    const hasBr = () => { try { return !!(X.br && X.br.has && X.br.has()); } catch (_) { return false; } };

    /* ---------- Figuren: spillets klipp på filmens klokke ---------- */
    const CLP = { sleep: '00281_sleep01_loop', wake: '00282_sleep01_end', wait: '00000_defaultwait01_loop', bwait: '00001_battlewait01_loop', hate: '00563_hate01', reach: '00450_rangeattack01',
      rs: '00460_rangeattack02_start', rl: '00461_rangeattack02_loop', re: '00462_rangeattack02_end', roar: '00300_roar01', notice: '00560_notice01' };
    const DUR = { sleep: 2.35, wake: 1.35, wait: 3.02, bwait: 3.02, hate: 2.05, reach: 2.02, rs: 0.68, rl: 0.65, re: 1.02, roar: 2.35, notice: 1.68 };
    /* Tidene i skuespillet (filmens tid) */
    const WK0 = Q.FALL - 0.06, WK1 = WK0 + DUR.wake / MSPM;                 /* han retter seg ut når vannet slipper */
    const HT0 = Q.STOP + 0.55, HT1 = HT0 + DUR.hate / MSPM;                 /* blikket løftes mot ballen og oss */
    const RC0 = Q.CRUSH - 0.36 - 0.87 / MSPM, RCH = [RC0 + 1.15 / MSPM, Q.CRUSH + 0.5], RC1 = RCH[1] + (DUR.reach - 1.15) / MSPM;   /* hånda ut (holdes), neven lukkes på slaget */
    const RS0 = q(18.5), RL0 = RS0 + DUR.rs / MSPM, RE0 = Q.STRIKE - 0.1, RE1 = RE0 + DUR.re / MSPM;   /* han letter i profil, holder, og slipper på slaget */
    const xf = (t, a, d) => sm3(c01((t - a) / d));
    /* S.mq for tiden t: [[klipp, tid i klippet, vekt], …] (vektene summerer til 1) */
    const clipsAt = t => {
      if (t < WK0) return [['sleep', (t * 0.55 + 40) % DUR.sleep, 1]];
      if (t < WK1 - 0.22) { const w = xf(t, WK0, 0.14); return [['sleep', (t * 0.55 + 40) % DUR.sleep, 1 - w], ['wake', (t - WK0) * MSPM, max(w, 1e-3)]]; }
      const wt = ((t - WK1) * MSPM * 0.8 + 30) % DUR.wait;
      if (t < HT0) { const w = xf(t, WK1 - 0.22, 0.22); return [['wake', min((t - WK0) * MSPM, DUR.wake - 0.01), 1 - w], ['wait', wt, max(w, 1e-3)]]; }
      if (t < RC0) { const w = xf(t, HT0, 0.2); return [['wait', wt, 1 - w], ['hate', min((t - HT0) * MSPM, DUR.hate - 0.01), max(w, 1e-3)]]; }
      const rc = t < RCH[0] ? (t - RC0) * MSPM : t < RCH[1] ? 1.15 : min(1.15 + (t - RCH[1]) * MSPM, DUR.reach - 0.01);
      if (t < RC1 - 0.25) { const w = xf(t, RC0, 0.28); return [['hate', min((t - HT0) * MSPM, DUR.hate - 0.01), 1 - w], ['reach', rc, max(w, 1e-3)]]; }
      if (t < RS0) { const w = xf(t, RC1 - 0.25, 0.25); return [['reach', rc, 1 - w], ['wait', wt, max(w, 1e-3)]]; }
      if (t < RL0) { const w = xf(t, RS0, 0.15); return [['wait', wt, 1 - w], ['rs', (t - RS0) * MSPM, max(w, 1e-3)]]; }
      if (t < RE0) return [['rl', ((t - RL0) * MSPM * 0.6) % DUR.rl, 1]];   /* holdet: nesten stille (klagen fra Shadow Mewtwo: «for mye bevegelse … når han absorberer») */
      const bw = ((t - RE1) * MSPM + 30) % DUR.bwait;
      if (t < RE1 - 0.3) { const w = xf(t, RE0, 0.06); return [['rl', ((t - RL0) * MSPM * 0.6) % DUR.rl, 1 - w], ['re', (t - RE0) * MSPM, max(w, 1e-3)]]; }
      const w = xf(t, RE1 - 0.3, 0.3); return [['re', min((t - RE0) * MSPM, DUR.re - 0.01), 1 - w], ['bwait', bw, max(w, 1e-3)]];
    };
    /* Rotens høyde over stående: han svever i tanken og synker rolig ned når vannet har falt (båret, ikke et fall) */
    const hovAt = t => t < Q.FALL ? HOV + 0.05 * sin(TAU * t / 5.4) : HOV * (1 - sm5(seg(t, Q.FALL + 0.1, Q.FALL + 1.12)));
    const mixPose = S => { const L = S.mq; for (const k in S.macts) S.macts[k].enabled = false;
      for (const [n, tm, w] of L) { const c = S.mcl[CLP[n]]; if (!c || !(w > 0)) continue; let a = S.macts[n];
        if (!a) { a = S.macts[n] = S.mx.clipAction(c); a.setLoop(S.T.LoopOnce, 1); a.clampWhenFinished = true; a.play(); }
        a.enabled = true; a.paused = false; a.play(); a.setEffectiveWeight(w); a.time = min(max(tm, 0), c.duration - 1e-3); }
      S.mx.update(0);
      const mx = S.mx, Bd = mx._bindings || [], ai = mx._accuIndex; for (let i = 0, n = mx._nActiveBindings || 0; i < n; i++) { const pm = Bd[i], st = pm.valueSize; pm.binding.setValue(pm.buffer, ai * st + st); } };
    const LIDS = ['a', 'b', 'c', 'd_01', 'd_02', 'e'];
    const figMake = (T, S) => { const gm = K.model(MW), M = S.M = K.figure(gm, { hide: /_lod[12]/, map: { Head: 'head', Neck: 'neck', Spine1: 'spine_01' }, rules: [[/eye/i, { eye: 1, atlas: 0 }]] });
      S.mx = new T.AnimationMixer(gm.scene); S.mcl = {}; S.macts = {}; S.mq = [['bwait', 0, 1]]; for (const c of gm.animations || []) S.mcl[c.name.replace(/^pm0150_00_00_/, '')] = c;
      fit(T, M, null); S.scene.add(M.root); S.figs.push(M);
      /* Lyset i øynene (Jazz 11.12 om v3: «lys i øynene er feil plassert»): gløden tegnes der øynene ER. Hvert øye er et eget lite nett som henger på hodebeinet, så midten og
         retningen det vender regnes én gang i hodebeinets rom og følger hodet i hvert bilde. (Før sto gløden ved øyelokkbeina, som ligger midt i ansiktet, 11 cm fra øynene.) */
      S.eyes = []; try { const em = M.mats && M.mats.l_eye; M.root.updateMatrixWorld(true);
        M.root.traverse(m => { if (!m.isSkinnedMesh || !em || m.material !== em || m.visible === false) return; const g = m.geometry, p = g.attributes.position, nr = g.attributes.normal, c = new T.Vector3(), n = new T.Vector3(), v = new T.Vector3(), bi = g.attributes.skinIndex.getX(0);
          for (let i = 0; i < p.count; i++) { c.add(v.fromBufferAttribute(p, i)); if (nr) n.add(v.fromBufferAttribute(nr, i)); } c.multiplyScalar(1 / p.count);
          const bx = new T.Matrix4().multiplyMatrices(m.skeleton.boneInverses[bi], m.bindMatrix);
          S.eyes.push({ b: m.skeleton.bones[bi], L: c.applyMatrix4(bx), N: n.lengthSq() > 1e-6 ? n.transformDirection(bx) : new T.Vector3(0, 0, 1) }); }); } catch (_) { S.eyes = []; }
      M.late = F => { if (!S.mq) return; mixPose(S);
        /* øyelokkene: lukket til øynene åpnes (S.lid 0–1 settes oppå klippets egne lokk; null = klippet rår) */
        if (S.lid != null) for (const s of ['left', 'right']) { for (const b of LIDS) { const n = s + '_upper_eyelid_' + b, o = F.bones[n], r = F.rest[n]; if (o && r) o.rotation.set(r[0], r[1] - 2.6 * S.lid, r[2]); }
          const n = s + '_lower_eyelid', o = F.bones[n], r = F.rest[n]; if (o && r) o.rotation.set(r[0], r[1] + 0.9 * S.lid, r[2]); }
        if (S.fist > 0) for (const s of ['left', 'right']) for (const fn of ['thumb', 'middle', 'ring']) for (const j of ['_01', '_02', '_03']) { const o = F.bones[s + '_' + fn + j]; if (o) o.rotation.z += (s === 'left' ? 1 : -1) * 0.0 * S.fist; }   /* neven: aksene måles før den tas i bruk (FIST under) */
      }; };

    /* ---------- Stedet: hula (delt med Shadow Mewtwo), hylla treneren står på, og tanken ---------- */
    /* En flate dreid om y-aksen: prof = [[r, y], …] nedenfra og opp. Normalene regnes av profilen. */
    const lathe = (T, prof, seg) => { const n = prof.length, P = [], N = [], UV = [], ix = [];
      for (let j = 0; j < n; j++) { const a = prof[max(0, j - 1)], b = prof[min(n - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l;
        for (let i = 0; i <= seg; i++) { const th = i / seg * TAU; P.push(cos(th) * prof[j][0], prof[j][1], sin(th) * prof[j][0]); N.push(cos(th) * nr, ny, sin(th) * nr); UV.push(i / seg, j / (n - 1)); } }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(UV), 2)); g.setIndex(ix); return g; };
    /* Tanken: en kapsel av vann, holdt i lufta. Flaten bølger langsomt, lyset kommer ovenfra gjennom den, og kanten er en tynn, lys linje. Den skriver dybde, så figuren
       inni skimtes gjennom vannet (post.sub). uFall = sekunder siden han slapp den: vannet faller som én masse, bunnen treffer øya først og flyter utover. */
    const TV = `varying vec3 vW, vN, vO; varying float vF; uniform float uFall, uWob;
${K.GLSL.COMMON}
void main(){ vec3 p = position, n = normal; float w = (vn3(p * .55 + vec3(0., -uTime * .16, uTime * .05)) - .5) * 2.;
  w += (vn3(p * 1.7 + vec3(uTime * .11, uTime * .2, 0.)) - .5) * .7; p += n * w * uWob * (1. + 2.2 * min(uFall, .6));
  float f = 0.; if (uFall > 0.) { float yy = p.y - 4.9 * uFall * uFall * (1. + .25 * w), over = max(0., .12 - yy); f = clamp(over * .5, 0., 1.);
    float rr = length(p.xz), sp = over * (1.15 + .5 * w); vec2 d = rr > 1e-4 ? p.xz / rr : vec2(1., 0.); p.xz = d * (rr * (1. + .5 * min(uFall, .5)) + sp); p.y = over > 0. ? max(.03, .12 - over * .02) : yy; n = normalize(mix(n, vec3(0., 1., 0.), clamp(over, 0., 1.))); }
  vF = f; vO = position; vec4 wp = modelMatrix * vec4(p, 1.); vW = wp.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * wp; }`;
    const TF = `varying vec3 vW, vN, vO; varying float vF; uniform float uFall, uLit, uPulse, uVio, uY0, uY1; uniform vec3 uDeep, uMid, uTopC, uRimW, uVioC;
${K.GLSL.COMMON}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float nv = abs(dot(N, V)), fr = pow(1. - nv, 2.2), g = clamp((vW.y - uY0) / (uY1 - uY0), 0., 1.);
  float ray = vn3(vec3(vW.x * 2.6, vW.y * .3 - uTime * .12, vW.z * 2.6)) * .6 + vn3(vec3(vW.x * 6.1 + 3., vW.y * .5 - uTime * .2, vW.z * 6.1)) * .4;
  vec3 c = mix(uDeep, uMid, clamp(g * .75 + (ray - .5) * .5, 0., 1.)) * (.55 + .9 * g * g);
  c += uTopC * nv * nv * (.12 + .55 * g * g) * (.6 + .8 * ray);                                   /* lyssøylen gjennom det tykke vannet i midten */
  c += uTopC * smoothstep(.93, 1., vn3(vW * 5.3 + vec3(0., -uTime * .5, 0.))) * .22 * g;         /* glitter */
  c *= uLit; c += uVioC * (uPulse * (.2 + .5 * nv) + uVio * (.35 + .4 * g));                     /* pulsen: kraften hans i vannet */
  c += uRimW * (smoothstep(.45, .92, fr) * .75 + pow(max(dot(reflect(-normalize(vec3(.25, .9, .35)), N), V), 0.), 28.) * .6) * (uLit * .8 + .2 + uPulse);
  float foam = clamp(vF * 1.8 + smoothstep(.12, .5, uFall) * (.12 + .3 * vn3(vW * 2.1 + uTime)), 0., 1.);
  if (uFall > 0.) c *= .8 + .5 * vn3(vec3(vW.x * 5.5, vW.y * .7 + uTime * 7., vW.z * 5.5)) * min(uFall * 3., 1.);
  c = mix(c, uRimW * (.3 + .3 * vn3(vW * 3.7)), foam * .5) * (1. - .55 * smoothstep(.55, 1.25, uFall));
  if (uFall > .65 && vn3(vW * 1.25 + 3.) < (uFall - .65) * 1.35) discard;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .7), 1.); }`;
    const tankMake = (T, S) => { const R = TANK.r, y0 = TANK.y0, y1 = TANK.y1, prof = [], nb = 9, nt = 9, nm = 16;
      for (let i = 0; i <= nb; i++) { const a = -PI / 2 + PI / 2 * i / nb; prof.push([max(0.001, R * cos(a)), y0 + R * 0.62 + R * 0.62 * sin(a)]); }   /* bunnen: en flattrykt halvkule */
      for (let i = 1; i < nm; i++) prof.push([R, y0 + R * 0.62 + (y1 - R * 0.8 - y0 - R * 0.62) * i / nm]);
      for (let i = 0; i <= nt; i++) { const a = PI / 2 * i / nt; prof.push([max(0.001, R * cos(a)), y1 - R * 0.8 + R * 0.8 * sin(a)]); }
      const m = new T.Mesh(lathe(T, prof, 40), K.shader(TV, TF, { uFall: K.uv(0), uWob: K.uv(0.07), uLit: K.uv(1), uPulse: K.uv(0), uVio: K.uv(0), uY0: K.uv(y0), uY1: K.uv(y1),
        uDeep: K.uv(K.u3('#03121c')), uMid: K.uv(K.u3('#0d4a66')), uTopC: K.uv(K.u3('#7fd0f0')), uRimW: K.uv(K.u3('#bfeaff')), uVioC: K.uv(K.u3('#b48cff')) }, { side: T.FrontSide }));
      m.frustumCulled = false; S.scene.add(m); S.tank = m; };
    const RKV = RV, ledgeMake = (T, S) => { const mat = K.shader(RV, RF, Object.assign(rockU(), { uTop: K.uv(1) })), G = new T.Group();
      const g = new T.CylinderGeometry(1, 1.22, 1, 11, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = y > 0.4 ? 1 + 0.06 * (rnd(i, 71) - 0.5) : 1 + 0.5 * (rnd(Math.round(x * 7) + Math.round(z * 13) * 3, 72) - 0.35); p.setXYZ(i, x * k, y, z * k); }
      g.computeVertexNormals(); const a = new T.Mesh(g, mat); a.scale.set(2.5, 2.6, 11.6); a.position.set(LEDGE[0] + 0.4, LEDGE[1] - 1.3, LEDGE[2] + 10.6); a.rotation.y = 0.05; G.add(a);
      for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.DodecahedronGeometry(1, 0), mat), s = 0.5 + 1.3 * rnd(i, 73), sd = i % 2 ? 1 : -1; b.scale.set(s * 1.3, s * (0.7 + 0.6 * rnd(i, 74)), s * 1.2);
        b.position.set(LEDGE[0] + 0.4 + sd * (2.3 + 0.9 * rnd(i, 75)), -0.5 + 0.5 * rnd(i, 76), LEDGE[2] + 0.5 + 19 * rnd(i, 77)); b.rotation.set(rnd(i, 78) * 3, rnd(i, 79) * 3, rnd(i, 80) * 3); G.add(b); }
      S.scene.add(G); S.ledge = G; S.lmat = mat; S.lrk = { material: mat }; S.cv.rocks.push(S.lrk); };
    /* ---------- Treneren (Brendan-standarden, c3/br.js): går ut på hylla, stanser, ser, viker, dekker seg ---------- */
    const TKP = [0, 3.3, 0], PEBP = [LEDGE[0] - 0.9, -0.33, LEDGE[2] - 1.5];
    const brMake = (T, S) => { if (!hasBr()) return; let f = null;
      try { f = X.br.figure(K, T, S, { height: BRH, id: 240 }); if (!f) return;
        const st = Q.STRIKE, pull = t => sm3(seg(t, q(19.3), st - 0.2)) * (1 - seg(t, st, st + 0.12)), tp = pulb()[5];   /* tp: pulsen han viker for i nærbildet (på en tone i begge utgavene) */
        S.bk = X.br.make(T, f, { path: X.br.path([[LEDGE[0] + 0.5, 0, LEDGE[2] + 5.6], [LEDGE[0], 0, LEDGE[2]]]), s: X.br.mono([[0.2, 0, 1.25], [4.3, 5.2], [4.75, 5.62, 0]]), height: BRH,
          steps: [[1, tp + 0.1, tp + 0.44, -0.2, 0.03, -8, 10],                                                                         /* pulsen: høyre fot et halvt steg bakover */
            [1, Q.R3 + 0.16, Q.R3 + 0.52, -0.42, 0.03, -10, 14], [0, Q.R3 + 0.58, Q.R3 + 0.96, -0.5, 0, -10, 12],
            [1, BT0 - 0.97, BT0 - 0.7, -0.6, 0.1, -6, 10, -55],                                                                    /* kastet: høyre fot bak og ut (han vender siden til) */
            [0, BT0 - 0.52, BT0 - 0.2, 0.26, 0.05, 8, 16, 0],                                                                      /* venstre fot tar steget mot målet */
            [1, BT0 + 0.07, BT0 + 0.47, 0.0, 0.07, -10, 24, 0],                                                                    /* bakre fot kommer etter */
            [0, q(20.2), q(20.62), 0.42, 0.05, 8, 10], [1, q(20.75), q(21.2), 0.2, 0.07, 8, 10],                                  /* suget drar ham to korte steg mot kanten */
            [1, st + 0.16, st + 0.46, -0.85, 0.05, -12, 16], [0, st + 0.5, st + 0.84, -1.05, -0.03, -12, 14]],                  /* slaget kaster ham to steg bakover */
          shift: [[tp + 0.12, 0.5, -0.16], [Q.R3 + 0.2, 0.75, -0.3], [BT0 - 0.95, 0.5, -0.09], [BT0 - 0.45, 0.5, 0.58], [BT0 + 0.05, 0.45, 0.1], [q(20.2), 1.0, 0.18], [st + 0.16, 0.7, -1.26]],   /* hofta står mellom føttene hele veien */
          yaw: t => kYaw(t - BT0),
          lean: t => [0, 0.2 * pull(t)],
          breath: t => [TAU * (0.27 * t + 0.16 * max(0, t - Q.H1) + 0.1 * max(0, t - Q.FALL)), 1 + 0.5 * seg(t, Q.H1, Q.EYE) + 0.4 * seg(t, Q.FALL, Q.STOP)],
          act: { crouch: [[Q.PEB + 0.1, 0.1, 0.3], [Q.PEB + 1.6, 0, 0.8], [Q.R3 + 0.1, 0.2, 0.3], [Q.FALL + 0.85, 0.45, 0.25], [Q.FALL + 1.4, 0.1, 0.4], [BT0 - 0.55, 0.2, 0.3], [BT0 - 0.08, 0.36, 0.2], [BT0 + 0.5, 0.08, 0.5], [q(19.4), 0.3, 0.6], [st + 0.12, 0.9], [st + 1.5, 0.5, 0.8], [Q.NAME + 1, 0.3, 0.8]],
            sink: [[st + 0.14, 0.7], [st + 1.3, 0.1, 0.7]],
            guard: [[tp + 0.1, 0.42, 0.22], [tp + 1.0, 0.12, 0.5], [Q.EYE, 0, 0.4], [Q.R3 + 0.12, 0.35], [Q.R3 + 1.0, 0, 0.5], [Q.FALL + 0.8, 0.8], [Q.FALL + 1.3, 0, 0.35], [st + 0.1, 1.0], [st + 1.6, 0.4, 0.8]],
            flinch: [Q.PEB + 0.08, tp + 0.05, Q.EYE + 0.16, Q.R3 + 0.1, Q.FALL + 0.25, Q.FALL + 0.85, Q.STOP + 0.12, Q.CRUSH + 0.14, st + 0.12],
            tense: [[0, 0.05], [Q.PEB, 0.3, 0.4], [Q.H1, 0.45, 0.6], [Q.EYE, 0.8, 0.3], [Q.FALL, 1.0, 0.3], [Q.STOP - 1.2, 0.5, 0.6], [Q.STOP, 0.9, 0.3], [Q.CRUSH, 1.0, 0.2]],
            bal: [[q(19.4), 0.55, 0.5], [st, 0.1, 0.1], [st + 0.14, 0.8], [st + 1.2, 0, 0.6]] },
          gaze: [[-99, 'fram'], [2.5, TKP, 0.9], [Q.PEB - 0.3, PEBP, 0.3], [Q.PEB + 1.3, TKP, 0.7], [Q.R3 - 0.1, [6, 2, 14], 0.3, 0.8], [Q.R3 + 0.9, TKP, 0.5], [Q.FALL + 0.9, [0, 2.0, 0.2], 0.7], [BT0 + 0.05, t => { const B = ballAt(min(max(t, BT0), Q.STOP + 1), S.BA || BA); return B ? B.p : [0, 2.0, 0.2]; }, 0.15], [Q.STOP + 0.3, [0, 2.1, 0.3], 0.35], [st + 0.1, 'bort', 0.14], [st + 1.7, [0, 1.6, 0], 0.7]] });
        f.set('uMul', '#59627a'); S.br = f; } catch (e) { if (f) { S.scene.remove(f.root); const i = S.figs.indexOf(f); if (i >= 0) S.figs.splice(i, 1); } S.bk = null; S.br = null; } };

    /* Kastet (Jazz 11.12 om v3: «Kasteanimasjonen med pokeballen må gjøres litt bedre.»; 10.12 om v2: «Må i såfall være jeg/karakteren som prøver å kaste det på han»).
       Et overhåndskast med hele kroppen, i fasene kasteforskningen deler det i (oppsving, steg, spenning, akselerasjon, slipp, følg-gjennom; andelene av tiden etter
       PubMed 12435650, kastet til en quarterback: tidlig spenning 49 %, sen 20 %, akselerasjon 15 %, følg-gjennom 16 %). Tidene er regnet fra slippet (BT0):
       −1,0 til −0,5: han vender siden til (hofta, kYaw) og setter høyre fot bak og ut; ballhånda svinger ned, bak og opp, og den andre armen løftes mot målet ·
       −0,5 til −0,2: venstre fot tar steget mot målet, vekten går fram (shift), hofta åpner seg mens skuldrene blir igjen (kTw): albuen i skulderhøyde, underarmen bakover ·
       −0,2 til 0: skuldrene kommer, albuen leder og underarmen pisker over; ballen slipper foran hodet med armen strukket mot målet ·
       0 til 0,5: armen følger ned over kroppen, overkroppen bøyer seg fram (kFx), den andre armen trekkes inn, og bakre fot kommer etter.
       Retningene er i overkroppens ramme (X venstre, Y opp, Z fram). KR og KL er [overarm, underarm] i nøklene, og sR og sL sier hvor langt armen er kommet (farten størst i slippet). */
    const KR = [[[-0.12, -0.97, 0.1], [-0.1, -0.9, 0.35]], [[-0.22, -0.86, -0.45], [-0.2, -0.72, -0.66]], [[-0.56, -0.32, -0.76], [-0.32, 0.66, -0.68]], [[-0.82, 0.1, -0.56], [-0.12, 0.82, -0.56]],
      [[-0.28, 0.52, 0.8], [-0.1, 0.4, 0.91]], [[0.22, -0.4, 0.89], [0.55, -0.68, 0.48]], [[0.15, -0.85, 0.5], [0.38, -0.86, 0.34]]];
    const KL = [[[0.12, -0.97, 0.1], [0.1, -0.9, 0.35]], [[0.35, -0.66, 0.66], [0.3, -0.05, 0.95]], [[0.72, -0.28, 0.63], [0.62, 0.3, 0.72]], [[0.66, -0.5, 0.56], [0.1, 0.3, 0.95]],
      [[0.42, -0.88, 0.2], [-0.45, 0.45, 0.77]], [[0.3, -0.93, 0.2], [-0.1, -0.2, 0.97]]];
    const crv = (P, j, s) => { const n = P.length - 1, i = min(n - 1, max(0, floor(s))), u = c01(s - i), a = P[max(0, i - 1)][j], b = P[i][j], c = P[i + 1][j], d = P[min(n, i + 2)][j], u2 = u * u, u3 = u2 * u;
      return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)); };   /* en glatt bue gjennom nøklene (Catmull–Rom) */
    const glatt = K => { let f = null; return a => (f || (f = X.br.mono(K)))(a); };   /* en glatt kurve gjennom [tid, verdi, (fart)] (Brendan-standardens mono), laget første gang den brukes */
    const sR = glatt([[-1.0, 0, 0], [-0.74, 1, 3.6], [-0.5, 2, 3.6], [-0.2, 3, 2.2], [0, 4, 9.5], [0.2, 5, 3], [0.5, 6, 0]]), sL = glatt([[-1.0, 0, 0], [-0.7, 1], [-0.42, 2, 1.5], [-0.15, 3], [0.05, 4, 2], [0.45, 5, 0]]);
    const kYaw = glatt([[-1.0, 0, 0], [-0.5, -0.8], [-0.26, -0.72], [0, 0.05], [0.22, 0.42], [0.6, 0.3], [1.3, 0, 0]]);    /* hofta: siden til, så åpner den seg (+ = mot venstre) */
    const kTw = glatt([[-1.0, 0, 0], [-0.5, -0.3], [-0.22, -0.42], [0, 0.28], [0.2, 0.5], [0.55, 0.3], [1.25, 0, 0]]);      /* skuldrene mot hofta */
    const kFx = glatt([[-1.0, 0, 0], [-0.5, -0.06], [-0.2, -0.1], [0, 0.26], [0.2, 0.5], [0.5, 0.36], [1.2, 0, 0]]);        /* overkroppen fram (+) */
    const kGrip = a => a < 0 ? 0.72 : mix(0.05, 0.3, sm3(seg(a, 0.12, 0.7)));                                                 /* fingrene: rundt ballen, åpne i slippet, så løse */
    const kast = (S, t) => { const R = S.bk && S.bk.rig, a = t - BT0; if (!R || a < -1.05 || a > 1.35) return; const T = S.T;
      const w = sm3(seg(a, -1.0, -0.78)) * (1 - sm3(seg(a, 0.5, 1.25))), Y = new T.Vector3(0, 1, 0), Xa = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1);
      { const tw = kTw(a), fx = kFx(a); R.rot('Spine1', Y, tw * 0.3); R.rot('Spine2', Y, tw * 0.35); R.rot('Spine3', Y, tw * 0.35); R.rot('Spine1', Xa, fx * 0.45); R.rot('Spine2', Xa, fx * 0.35); R.rot('Spine3', Xa, fx * 0.2); }
      const arm = (names, P, s) => { const old = names.map(n => R.B[n] && R.B[n].d ? R.B[n].d.clone() : new T.Quaternion()), up = new T.Vector3(...crv(P, 0, s)).normalize(), fo = new T.Vector3(...crv(P, 1, s)).normalize();
        R.chain(names, [up, fo, fo]); names.forEach((n, i) => { const q = R.B[n]; if (q && q.d) q.d.copy(old[i].slerp(q.d, w)); }); };
      arm(['RArmA', 'RForeArm', 'RHand'], KR, sR(a)); arm(['LArmA', 'LForeArm', 'LHand'], KL, sL(a));
      { const g = kGrip(a), qk = new T.Quaternion(); for (const fn of ['RFingerB', 'RFingerC', 'RFingerD']) for (let k = 1; k <= 3; k++) { const b = R.B[fn + k]; if (!b) continue; qk.setFromAxisAngle(Z, g * [0.9, 1.1, 0.7][k - 1]); if (b.d) b.d.slerp(qk, w); else b.d = new T.Quaternion().slerp(qk, w); } } };
    /* ballen ligger i håndflaten (mellom håndleddet og fingrene), ikke i håndleddet */
    const handBall = S => { const f = S.br, h = f.at('RHand'), k = f.bones && f.bones.RFingerC2 ? f.at('RFingerC2') : h; return [mix(h.x, k.x, 0.6), mix(h.y, k.y, 0.6), mix(h.z, k.z, 0.6)]; };
    /* ---------- Vannet og det han holder ---------- */
    /* Trådene: tynne strenger av vann som stiger i buer fra sjøen og inn i tanken. Bånd som vender flaten mot kameraet (settes etter klippets kamera). */
    const THR = [0, 1, 2, 3, 4, 5].map(i => { const a = 0.6 + i * 1.07 + 0.4 * rnd(i, 501), r0 = 9.3 + 3.2 * rnd(i, 502), y2 = 1.35 + 0.5 * i;
      return { p0: [cos(a) * r0, -0.34, sin(a) * r0], p1: [cos(a + 0.5) * r0 * 0.42, 5.2 + 1.6 * rnd(i, 503), sin(a + 0.5) * r0 * 0.42], p2: [cos(a + 0.9) * 1.25, y2, sin(a + 0.9) * 1.25], w: 0.05 + 0.03 * rnd(i, 504), s: rnd(i, 505) }; }), TN = 30;
    const thrMake = (T, S) => { const n = THR.length * (TN + 1) * 2, g = new T.BufferGeometry(), uv = new Float32Array(n * 2), ix = [];
      THR.forEach((_, k) => { for (let i = 0; i <= TN; i++) { const a = (k * (TN + 1) + i) * 2; uv.set([0, i / TN, 1, i / TN], a * 2); if (i < TN) ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix);
      const m = new T.Mesh(g, K.shader(`varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, `varying vec2 vUv; varying vec3 vW; uniform vec3 uC; uniform float uA, uFlow;
${K.GLSL.COMMON}
void main(){ float x = 1. - abs(vUv.x * 2. - 1.), lump = .5 + .5 * sin(vUv.y * 46. - uFlow * 7.) * sin(vUv.y * 17. - uFlow * 3. + 1.3);
  float a = (x * x * .55 + smoothstep(.72, 1., x) * .8) * (.45 + .55 * lump) * uA * smoothstep(0., .05, vUv.y) * (1. - fogK(vW) * .8); gl_FragColor = vec4(uC * a, 0.); }`,
        { uC: K.uv(K.u3('#8fd6f2')), uA: K.uv(1), uFlow: K.uv(0) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; S.scene.add(m); S.thr = m; };
    /* trådenes flyt (integralet av farten): de renner til steinen har truffet sjøen, og stanser */
    const flowAt = t => { const a = Q.PEB + 0.7, b = Q.PEB + 2.0; return t < a ? t : t < b ? a + (b - a) * (1 - (1 - (t - a) / (b - a)) ** 2) / 2 : a + (b - a) / 2; };
    const thrSet = (S, t) => { const P = S.thr.geometry.attributes.position, cp = K.camPos(), fa = max(0, t - Q.FALL), tr = t > Q.EYE ? 0.012 * (1 + 2 * seg(t, Q.R1, Q.FALL)) : 0; let o = 0;
      for (const h of THR) { let px = 0, py = 0, pz = 0;
        for (let i = 0; i <= TN; i++) { const s = i / TN, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; let x = a * h.p0[0] + b * h.p1[0] + c * h.p2[0], y = a * h.p0[1] + b * h.p1[1] + c * h.p2[1], z = a * h.p0[2] + b * h.p1[2] + c * h.p2[2];
          if (tr) { x += tr * sin(t * 31 + i * 1.7 + h.s * 9) * sin(PI * s); z += tr * cos(t * 27 + i * 2.1 + h.s * 5) * sin(PI * s); }
          if (fa > 0) { const d = max(0, fa - 0.25 * (1 - s)); y = max(-0.34, y - 4.9 * d * d); }   /* han slipper: tråden faller, den øverste enden først */
          const tx = i ? x - px : (2 * (1 - 0) * (h.p1[0] - h.p0[0])), ty = i ? y - py : (h.p1[1] - h.p0[1]), tz = i ? z - pz : (h.p1[2] - h.p0[2]); px = x; py = y; pz = z;
          const vx = cp.x - x, vy = cp.y - y, vz = cp.z - z; let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const l = Math.hypot(sx, sy, sz) || 1, w = h.w * (0.6 + 0.6 * s) * 0.5; sx *= w / l; sy *= w / l; sz *= w / l;
          P.array[o++] = x - sx; P.array[o++] = y - sy; P.array[o++] = z - sz; P.array[o++] = x + sx; P.array[o++] = y + sy; P.array[o++] = z + sz; } }
      P.needsUpdate = true; const u = S.thr.material.uniforms; u.uFlow.value = flowAt(t); u.uA.value = (0.55 + 0.25 * seg(t, Q.EYE, Q.FALL)) * (1 - seg(fa, 0.5, 1.1)); S.thr.visible = fa < 1.1; };
    /* Det han holder i lufta (egne punkter, en ren funksjon av tiden): aK = 0 dråpene som løftes fra steinen på tikkingen og blir hengende; aK = 1 regnet etter fallet,
       som stanser i lufta når ballen knuses, dras mot ham i suget og slynges ut i slaget. uT = [filmens tid, frysetiden, sugets start, slaget]. */
    const HV = `attribute vec4 aS; attribute vec3 aV; varying float vA, vL; uniform vec4 uT, uDome; uniform vec3 uCc; uniform float uPx, uPs, uTick0, uFallT, uDk;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){ float t = uT.x, sd = aS.x; vec3 p = position; float a = 1., sz = aS.z; vL = 0.; bool fl = false;
  if (aS.w < .5) { float tb = uTick0 + aS.y, x = clamp((t - tb) / .55, 0., 1.), e = 1. - (1. - x) * (1. - x) * (1. - x); p.y += aV.y * e + .03 * sin(t * 1.3 + sd * 40.) * e; a = step(tb, t) * (1. - smoothstep(uFallT + .15, uFallT + .45, t)); sz *= .6 + .4 * e; }
  else if (aS.w < 1.5) { float H = aV.y, vf = aV.x, tr = min(t, uT.y), ph = mod(vf * (tr + sd * 9.), H); p.y = position.y + H - ph;                 /* regnet, til det stanser */
    a = smoothstep(uFallT + .55 + aS.y, uFallT + .9 + aS.y, t) * smoothstep(-.2, .5, p.y);
    float st = clamp(1. - (t - uT.y) * 3., 0., 1.); vL = st * step(t, uT.y + .34) * step(uFallT + 1., t) + (1. - step(uT.y, t)) * .55;
    if (uDk > 0.) { vec3 dd = p - uDome.xyz; float l = length(dd); if (l < uDome.w) { p = uDome.xyz + dd / max(l, .001) * mix(l, uDome.w, uDk); vL *= .3; sz *= 1.35; } }   /* kuppelen: regnet bøyer av rundt ham */
    if (t > uT.z) { float ks = pow(clamp((t - uT.z) / (uT.w - uT.z), 0., 1.), 2.4) * (.35 + .6 * h1(sd * 7.3)); vec3 d = uCc - p; float an = ks * 2.6 / (.6 + length(d.xz) * .22), ca = cos(an), sa = sin(an);
      d.xz = mat2(ca, -sa, sa, ca) * d.xz; p = uCc - d * (1. - ks); sz *= 1. + 1.4 * ks; } fl = true; }
  else { float g = smoothstep(uT.y + .45, uT.y + 1.8, t), k = aV.x, an = aV.y + t * (.8 + .3 * k) * (k > .5 && k < 1.5 ? -1. : 1.), ks = pow(clamp((t - uT.z) / (uT.w - uT.z), 0., 1.), 2.2), R = aV.z * (1. - .5 * ks);   /* ringene av vann i bane rundt ham */
    vec3 q = vec3(cos(an) * R, 0., sin(an) * R); float tl = k < .5 ? .32 : k < 1.5 ? -.62 : 1.12, ct = cos(tl), stl = sin(tl); q = vec3(q.x, -q.z * stl, q.z * ct); if (k > 1.5) q = q.yxz;
    p = mix(position, uCc + q, g); a = smoothstep(uT.y + .2, uT.y + .9, t); sz *= 1. + .6 * g; fl = true; }
  if (fl && t > uT.w) { float tau = t - uT.w; vec3 dir = normalize(p - uCc + vec3(h1(sd * 3.1) - .5, h1(sd * 5.7) - .2, h1(sd * 9.1) - .5) * .8); float V = 26. + 44. * h1(sd * 11.3);
    p += dir * V * tau / (1. + 1.6 * tau) + vec3(0., -4.9 * tau * tau, 0.); a *= 1. - smoothstep(.5, 1.5, tau); vL = max(vL, exp(-tau * 5.)); sz *= 1. + 2. * exp(-tau * 6.); }
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vA = a; gl_PointSize = max(sz * uPx / max(-mv.z, .1), 1.5) * uPs; if (a < .004) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; } }`;
    const HF = `varying float vA, vL; uniform vec3 uC, uC2; uniform float uA, uVi;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; q.x *= 1. + 5. * vL; float r2 = dot(q, q); if (r2 > 1.) discard; float a = (1. - r2) * (1. - r2) * vA * uA; gl_FragColor = vec4(mix(uC, uC2, uVi) * a, 0.); }`;
    const heldMake = (T, S) => { const NT = 96, NR = 1100, NQ = 420, n = NT + NR + NQ, P = new Float32Array(n * 3), V = new Float32Array(n * 3), A = new Float32Array(n * 4);
      for (let i = 0; i < NT; i++) { const a = rnd(i, 601) * TAU, r = 1.9 + 4.6 * Math.sqrt(rnd(i, 602)), bt = floor(rnd(i, 603) * 5.99); P.set([cos(a) * r, 0.03, sin(a) * r], i * 3); V.set([0, 0.25 + 2.3 * rnd(i, 604) * rnd(i, 605), 0], i * 3); A.set([rnd(i, 606), bt * 0.325 + 0.06 * rnd(i, 607), 0.11 + 0.13 * rnd(i, 608), 0], i * 4); }
      for (let j = 0; j < NR; j++) { const i = NT + j, a = rnd(j, 611) * TAU, r = 0.6 + 21 * Math.pow(rnd(j, 612), 0.75), H = 6 + 9 * rnd(j, 613); P.set([cos(a) * r, 0.02, sin(a) * r + (r > 9 ? 0.25 * r : 0)], i * 3); V.set([6.5 + 3 * rnd(j, 614), H, 0], i * 3); A.set([rnd(j, 615), 1.6 * rnd(j, 616) * (r / 21), 0.035 + 0.05 * rnd(j, 617), 1], i * 4); }
      for (let j = 0; j < NQ; j++) { const i = NT + NR + j, k = j % 3, a = rnd(j, 651) * TAU, r = 1.5 + 8 * rnd(j, 652); P.set([cos(a) * r, 0.4 + 5.5 * rnd(j, 653), sin(a) * r], i * 3); V.set([k, (floor(j / 3) / (NQ / 3)) * TAU + 0.05 * rnd(j, 654), [2.5, 3.3, 4.2][k] + 0.12 * (rnd(j, 655) - 0.5)], i * 3); A.set([rnd(j, 656), 0, 0.05 + 0.05 * rnd(j, 657), 2], i * 4); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aV', new T.BufferAttribute(V, 3)); g.setAttribute('aS', new T.BufferAttribute(A, 4));
      const m = new T.Points(g, K.shader(HV, HF, { uDome: K.uv(new T.Vector4(0, 1.3, 0.2, 2.3)), uDk: K.uv(0), uT: K.uv(new T.Vector4(0, 1e9, 1e9, 1e9)), uCc: K.uv(new T.Vector3(0, 2.6, 0.9)), uPx: K.uv(300), uTick0: K.uv(Q.TICK), uFallT: K.uv(Q.FALL), uC: K.uv(K.u3('#9fdcf6')), uC2: K.uv(K.u3('#cdb4ff')), uA: K.uv(0.8), uVi: K.uv(0) }, K.blend.add()));
      m.frustumCulled = false; S.scene.add(m); S.held = m; };
    /* Krystallene: Shadow Mewtwos materiale med et bluss per ring (uFl3) i hans farge */
    const cryMake = (T, S) => { const m0 = S.cv.cr.material, fs = need(XF2, 'gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .7), 1.); }', 'float fk = vI.x < .5 ? uFl3.x : vI.x < 1.5 ? uFl3.y : uFl3.z; c = c * (1. - .5 * min(fk, 1.)) + uFlC * fk * (.4 + 1.1 * f + .25 * vI.w); gl_FragColor = vec4(mix(c, uFogC, fogK(vW) * .7 * (1. - .6 * min(fk, 1.))), 1.); }').replace('uniform vec3 uB, uO;', 'uniform vec3 uB, uO, uFl3, uFlC;');
      S.cv.cr.material = K.shader(XV, fs, { uCold: K.uv(0), uNeg: K.uv(0), uMode: K.uv(0), uDark: K.uv(0), uEmb: K.uv(0), uB: K.uv(K.u3('#3ab0ff')), uO: K.uv(K.u3('#ff8a2a')), uFl3: K.uv(new T.Vector3()), uFlC: K.uv(K.u3('#b99aff')) }); m0.dispose(); };
    const flare = (t, t0) => t < t0 ? 0 : (1 - Math.exp(-(t - t0) * 40)) * (0.16 + 0.84 * Math.exp(-(t - t0) * 1.5));
    /* Enkle utbrudd (motorens partikler): steinen i sjøen, spruten og disen når vannet faller */
    const fxMake = (T, S) => { const add = m => { S.scene.add(m); return m; };
      S.peb = add(K.pts(1, () => ({ p: [LEDGE[0] - 0.55, LEDGE[1] + 0.02, LEDGE[2] - 0.5], v: [-0.62, 0.9, -1.75], l: 0.62, z: 0.09 }), { t0: Q.PEB - 0.6, g: 9.8, px: 150, pix: 1, c: ['#5a6476', '#5a6476', '#3a4252'], id: 205, fade: 1 }));
      S.pebS = add(K.pts(16, i => { const a = rnd(i, 621) * TAU, v = 0.5 + 1.1 * rnd(i, 622); return { p: [PEBP[0], PEBP[1], PEBP[2]], v: [cos(a) * v, 1.8 + 1.9 * rnd(i, 623), sin(a) * v], l: 0.55 + 0.3 * rnd(i, 624), z: 0.05 + 0.06 * rnd(i, 625) }; }, { t0: Q.PEB, g: 9.8, px: 150, add: 1, c: ['#e6f6ff', '#9fd6f2', '#3a8fd8'], fade: 0.5, floor: -0.36 }));
      S.rings = [0, 1, 2].map(i => { const r = add(K.light(0, '#7ccbf0')); r.position.set(PEBP[0], -0.33, PEBP[2]); return r; });
      /* fallet: sprut som kastes ut og opp der massen treffer øya, og dis som blir hengende */
      S.spray = add(K.pts(460, i => { const a = rnd(i, 631) * TAU, r = 1.2 + 2.4 * rnd(i, 632), v = 3 + 8.5 * rnd(i, 633); return { p: [cos(a) * r, 0.1, sin(a) * r], v: [cos(a) * v, 1.5 + 8 * rnd(i, 634) * rnd(i, 635), sin(a) * v], b: 0.28 + 0.8 * rnd(i, 636), l: 0.8 + 1.0 * rnd(i, 637), z: 0.06 + 0.2 * rnd(i, 638) * rnd(i, 639) }; },
        { t0: Q.FALL, g: 9.8, drag: 0.5, px: 190, sz0: 0.7, sz1: 1.7, c: ['#cfe8f8', '#7fb2d2', '#2f5c80'], fade: 0.45, a: 0.55, floor: -0.36 }));
      S.mist = add(K.pts(54, i => { const a = rnd(i, 641) * TAU, r = 2 + 9 * rnd(i, 642); return { p: [cos(a) * r, 0.3 + 0.8 * rnd(i, 643), sin(a) * r], v: [cos(a) * 0.5, 0.25 + 0.4 * rnd(i, 644), sin(a) * 0.5], b: 0.5 + 1.2 * rnd(i, 645), l: 9 + 6 * rnd(i, 646), z: 1.2 + 1.6 * rnd(i, 647) }; },
        { t0: Q.FALL, g: 0, drag: 0.8, px: 330, sz0: 0.7, sz1: 2.0, sway: 0.25, c: ['#56789a', '#3a5674', '#203448'], fade: 0.35, a: 0.11 }));
      S.wave = [0, 1].map(() => add(K.light(0, '#9fd8f6')));
      S.rdust = add(K.pts(120, i => { const a = rnd(i, 941) * TAU, r = 1 + 17 * Math.sqrt(rnd(i, 942)); return { p: [cos(a) * r, 22 + 9 * rnd(i, 943), sin(a) * r + 2], v: [0.1 * (rnd(i, 944) - 0.5), -1.2, 0.1 * (rnd(i, 945) - 0.5)], b: [0, 0.65, 1.3, 1.95][i % 4] + 0.35 * rnd(i, 946), l: 3.4, z: 0.1 + 0.2 * rnd(i, 947) }; },
        { t0: Q.EYE, g: 5, drag: 0.4, px: 200, sz0: 0.6, sz1: 1.8, c: ['#5a6a84', '#3c4a62', '#202c40'], fade: 0.5, a: 0.3, floor: -0.3 })); };
    /* ---------- Ballen: kastet fra hylla, stanset i lufta, trukket fram foran hånda og knust ---------- */
    const BA = [LEDGE[0] + 0.25, LEDGE[1] + 1.75, LEDGE[2] - 0.7], BS1 = [0.1, 2.02, 1.5], BS2 = [-0.2, 1.84, 1.98], BT0 = Q.STOP - 0.95, KS0 = BT0 - 1.0, BDROP = Q.CRUSH + 0.62;
    const ballAt = (t, A) => { if (t < BT0) return null; let p, sp;
      if (t < Q.STOP) { const u = (t - BT0) / (Q.STOP - BT0); p = [mix(A[0], BS1[0], u), mix(A[1], BS1[1], u) + 1.3 * 4 * u * (1 - u), mix(A[2], BS1[2], u)]; sp = 16 * (t - BT0); }
      else { const a = t - Q.STOP, k = sm5(seg(t, RC0 + 0.5, RC0 + 1.2)), j = 0.004 * (1 + 2 * seg(t, RCH[0], Q.CRUSH)), tr = 0.035 * Math.exp(-9 * a) * sin(58 * a);
        p = [mix(BS1[0], BS2[0], k) + j * sin(t * 61), mix(BS1[1], BS2[1], k) + j * sin(t * 53 + 1), mix(BS1[2], BS2[2], k) - tr + j * sin(t * 47 + 2)]; sp = 16 * (Q.STOP - BT0) + 16 * (1 - Math.exp(-5 * a)) / 5;
        if (t > BDROP) { const d = t - BDROP, y = p[1] - 4.9 * d * d; p[1] = max(0.1, y); if (y < 0.1) sp += 0; else sp += 3 * d; } }
      return { p, sp, cr: t < Q.CRUSH ? 0 : min(1, (t - Q.CRUSH) / 0.085) }; };
    const ballMake = (T, S) => { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), K.shader(`varying vec3 vN, vO; uniform float uCr;
float hh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main(){ vO = position; vec3 p = position; float n = hh(floor(position * 2.4 + .5)); p *= mix(1., .44 + .5 * n, uCr); p.y *= mix(1., .72, uCr);
  vec3 nn = normalize(mix(normal, normalize(normal + (vec3(hh(position.yzx * 3.), hh(position.zxy * 5.), n) - .5) * 1.7), uCr)); vN = normalize(mat3(modelMatrix) * nn); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.); }`,
        `varying vec3 vN, vO; uniform float uId, uCr, uVi; uniform vec3 uVc, uKc, uSc;
void main(){ vec3 N = normalize(vN); float d = dot(N, normalize(vec3(.15, .9, .4))), tn = d > .4 ? 1. : d > -.1 ? .58 : .3;
  vec3 b = vO.y > .09 ? vec3(.8, .12, .12) : vO.y < -.09 ? vec3(.86, .87, .92) : vec3(.06, .06, .08); float bd = length(vO.xy);
  if (vO.z > .6 && bd < .3) b = bd < .16 ? vec3(.9) : vec3(.06, .06, .08); b = mix(b, b * .42, uCr);
  gl_FragColor = vec4(mix(b * mix(uSc, uKc, tn), uVc, uVi), uId / 255.); }`,
        { uCr: K.uv(0), uVi: K.uv(0), uId: K.uv(230), uVc: K.uv(K.u3('#d9c4ff')), uKc: K.uv(K.u3('#b9c8e6')), uSc: K.uv(K.u3('#1c2236')) }));
      m.layers.set(1); m.frustumCulled = false; m.scale.setScalar(0.17); S.scene.add(m); S.ball = m;
      S.bsp = K.pts(34, i => { const a = rnd(i, 721) * TAU, e = (rnd(i, 722) - 0.5) * 2.4, v = 1.5 + 4.5 * rnd(i, 723); return { p: BS2.slice(), v: [cos(a) * cos(e) * v, sin(e) * v + 0.6, sin(a) * cos(e) * v], l: 0.35 + 0.45 * rnd(i, 724), z: 0.03 + 0.05 * rnd(i, 725) }; },
        { t0: Q.CRUSH, g: 3, drag: 1.2, px: 150, add: 1, c: ['#ffffff', '#cdb4ff', '#6a4ad8'], fade: 0.4 }); S.scene.add(S.bsp); };
    /* ---------- Steinen han løfter: biter av øya som stiger, henger, dras mot ham og slynges ut ---------- */
    const CC = [0, 2.45, 0.7];   /* dit alt dras: foran brystet hans når han svever med armene ut */
    const STN = Array.from({ length: 92 }, (_, i) => { const a = rnd(i, 701) * TAU, r = 2.7 + 6.4 * Math.sqrt(rnd(i, 702)); return { x: cos(a) * r, z: sin(a) * r + 0.5, h: 0.6 + 4.2 * rnd(i, 703) * rnd(i, 704), s: 0.14 + 0.5 * rnd(i, 705) * rnd(i, 706), b: 1.0 * rnd(i, 707), w: 0.25 + 0.6 * rnd(i, 708), sd: rnd(i, 709) }; });
    const stoneMake = (T, S) => { const mat = K.shader(`varying vec3 vN, vW; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
        `varying vec3 vN, vW; uniform vec3 uA, uB, uR; uniform float uId, uRk, uLt; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float d = dot(N, normalize(vec3(.1, .9, .3)));
  vec3 c = d > .5 ? uB : d > -.05 ? uA : uA * .5; float rim = step(.5, (1. - max(dot(N, V), 0.)) * (dot(N, normalize(vec3(-.25, -.55, -.6))) * .5 + .5) * 1.7); c = mix(c, mix(uR, vec3(1.), .3) * (d > .5 ? 1. : d > -.05 ? .86 : .68), uLt * (1. - smoothstep(2.6, 4.6, vW.y)));   /* lyset kommer fra gulvet og slaget: steinene høyt oppe (foran den mørke veggen) står mørke */ gl_FragColor = vec4(mix(c, uR, rim * uRk), uId / 255.); }`,
        { uA: K.uv(K.u3('#141c2e')), uB: K.uv(K.u3('#2c3a56')), uR: K.uv(K.u3('#b9a0ff')), uRk: K.uv(0.5), uLt: K.uv(0), uId: K.uv(207) });   /* uLt (raseriet): steinene står midt i lyset i slagets første bilder, så de ikke er svarte hull foran det lyse gulvet (det ga et blink per stein) */
      const m = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), mat, STN.length); m.frustumCulled = false; m.layers.set(1); S.scene.add(m); S.stn = m; S.o3 = new T.Object3D(); };
    const stoneSet = (S, t) => { const o = S.o3, m = S.stn; m.visible = t > FRZ; if (!m.visible) return; m.material.uniforms.uRk.value = 0.35 + 0.65 * max(S.chg || 0, S.stk || 0); m.material.uniforms.uLt.value = S.pf && t > Q.STRIKE ? min(1, 1.1 * Math.exp(-(t - Q.STRIKE) * 2.2)) : 0; const ks0 = Math.pow(c01((t - SUG) / (Q.STRIKE - SUG)), 2.4), tau = t - Q.STRIKE;
      STN.forEach((q, i) => { const l = sm5(c01((t - FRZ - 0.12 - q.b) / 1.4)); let x = q.x, y = -q.s + (q.h + q.s) * l + 0.05 * sin(t * 0.9 + i) * l, z = q.z, sc = q.s;
        if (t > SUG) { const ks = ks0 * q.w * 0.72, an = ks * 1.7, dx = x - CC[0], dz = z - CC[2], ca = cos(an), sa = sin(an); x = CC[0] + (dx * ca - dz * sa) * (1 - ks); z = CC[2] + (dx * sa + dz * ca) * (1 - ks); y = mix(y, CC[1], ks); }
        if (tau > 0) { let dx = x - CC[0], dy = y - CC[1] + 0.8, dz = z - CC[2]; const dl = Math.hypot(dx, dy, dz) || 1, V = 16 + 26 * rnd(i, 711), k = V * tau / (1 + 0.9 * tau); x += dx / dl * k; y += dy / dl * k - 4.9 * tau * tau; z += dz / dl * k; if (y < -0.5) sc = 0; }
        o.position.set(x, y, z); o.rotation.set(t * (0.2 + 0.5 * q.sd) + i + max(0, tau) * 9 * q.sd, t * 0.31 + i * 2.1, i * 0.7 + max(0, tau) * 6); o.scale.setScalar(max(sc, 1e-5)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.instanceMatrix.needsUpdate = true; };
    /* ---------- Psystrike: kuleskallet av lys, ringveggen av vann, spruten og det som faller fra taket ---------- */
    const strikeMake = (T, S) => { const add = m => { m.frustumCulled = false; S.scene.add(m); return m; };
      const shF = `varying vec3 vW, vN; uniform vec3 uC, uC2; uniform float uA; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(cameraPosition - vW))); gl_FragColor = vec4(mix(uC, uC2, pow(f, 7.)) * pow(f, 3.2) * uA, 0.); }`;
      const shL = `varying vec3 vW, vN; uniform vec3 uC, uC2, uCen; uniform float uA, uLat;
${K.GLSL.COMMON}
void main(){ float f = 1. - abs(dot(normalize(vN), normalize(cameraPosition - vW))); vec3 d = normalize(vW - uCen); vec3 vv = voro(vec2(atan(d.z, d.x) * 2.2, asin(clamp(d.y, -1., 1.)) * 3.2) * 2.6); float ln = 1. - smoothstep(.015, .07, vv.y - vv.x);
  gl_FragColor = vec4(mix(uC, uC2, max(pow(f, 7.), ln * .6)) * (pow(f, 3.2) + ln * uLat * (.25 + .75 * f)) * uA, 0.); }`;
      S.shell = [0, 1].map(i => add(new T.Mesh(new T.SphereGeometry(1, 44, 26), K.shader(RV, i ? shL : shF, { uC: K.uv(K.u3('#8a63e6')), uC2: K.uv(K.u3('#f0e6ff')), uA: K.uv(0), uLat: K.uv(0.8), uCen: K.uv(new T.Vector3(CC[0], CC[1], CC[2])) }, Object.assign(K.blend.add(), { side: T.DoubleSide })))));
      S.wall = add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 72, 6, true), K.shader(RV, `varying vec3 vW, vN; uniform float uA, uH; uniform vec3 uC, uC2;
${K.GLSL.COMMON}
void main(){ float y = clamp((vW.y + .35) / max(uH, .01), 0., 1.), az = atan(vW.z, vW.x), n = fbm(vec2(az * 11., vW.y * .5 - uTime * 2.6)), n2 = fbm(vec2(az * 31. + 4., vW.y * 1.4 - uTime * 4.));
  float a = uA * smoothstep(1., .55, y + (n - .5) * .7) * (.35 + .65 * n2) * (1. - fogK(vW) * .6); vec3 c = mix(uC, uC2, clamp(y * .7 + n2 * .6 - .2, 0., 1.)); gl_FragColor = vec4(c * a, a); }`,
        { uA: K.uv(0), uH: K.uv(1), uC: K.uv(K.u3('#1c4a66')), uC2: K.uv(K.u3('#dcd0ff')) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))));
      S.crown = add(new T.Mesh(S.wall.geometry, S.wall.material.clone())); { const u = S.crown.material.uniforms; u.uC = K.uv(K.u3('#0f3246')); u.uC2 = K.uv(K.u3('#cfeaf8')); u.uA = K.uv(0); u.uH = K.uv(1); }
      S.spr2 = add(K.pts(300, i => { const a = rnd(i, 731) * TAU, e = 0.15 + 1.2 * rnd(i, 732), v = 9 + 22 * rnd(i, 733); return { p: [cos(a) * 1.5, 0.4 + 2 * rnd(i, 734), sin(a) * 1.5 + 0.5], v: [cos(a) * cos(e) * v, sin(e) * v * 0.7, sin(a) * cos(e) * v], b: 0.12 * rnd(i, 735), l: 1.1 + 1.3 * rnd(i, 736), z: 0.12 + 0.3 * rnd(i, 737) }; },
        { t0: Q.STRIKE, g: 9.8, drag: 0.9, px: 170, sz0: 0.7, sz1: 1.9, c: ['#efe6ff', '#a9a0e0', '#3a4a7c'], fade: 0.4, a: 0.5, floor: -0.36 }));
      S.mist2 = add(K.pts(60, i => { const a = rnd(i, 741) * TAU, r = 4 + 20 * rnd(i, 742); return { p: [cos(a) * r, 0.4 + 1.5 * rnd(i, 743), sin(a) * r], v: [cos(a) * 1.6, 0.3 + 0.5 * rnd(i, 744), sin(a) * 1.6], b: 0.25 + 0.03 * r, l: 8 + 5 * rnd(i, 745), z: 1.6 + 2.2 * rnd(i, 746) }; },
        { t0: Q.STRIKE, g: 0, drag: 1.2, px: 340, sz0: 0.7, sz1: 2.1, sway: 0.3, c: ['#6c6aa6', '#3c4c74', '#1c2a44'], fade: 0.3, a: 0.08 }));
      S.rain2 = add(K.pts(260, i => { const a = rnd(i, 751) * TAU, r = 1 + 24 * Math.sqrt(rnd(i, 752)); return { p: [cos(a) * r, 9 + 9 * rnd(i, 753), sin(a) * r + 4], v: [0, -2, 0], b: 0.5 + 3.6 * rnd(i, 754), l: 1.55, z: 0.05 + 0.05 * rnd(i, 755) }; },
        { t0: Q.STRIKE, g: 9.8, px: 150, add: 1, c: ['#cfe6fa', '#9fc8ec', '#6a9ad0'], fade: 0.9, a: 0.6, floor: -0.34 }));
      S.roof = K.shards(34, i => { const a = rnd(i, 761) * TAU, r = 3 + 15 * Math.sqrt(rnd(i, 762)); return { p: [cos(a) * r, 20 + 9 * rnd(i, 763), sin(a) * r + 3], v: [(rnd(i, 764) - 0.5) * 2, -3, (rnd(i, 765) - 0.5) * 2], r: [3 * rnd(i, 766), 4 * rnd(i, 767), 2], s: rnd(i, 768), b: 0.15 + 1.3 * rnd(i, 769), l: 3.2, z: 0.2 + 0.55 * rnd(i, 770) }; }, { c: '#3a4660', id: 206, grey: 0.4 }); S.scene.add(S.roof); };
    /* ---------- 2D oppå bildet: øynene, knuten av kraft, trykkringene og vannet over linsa ---------- */
    const eyeK = t => t < Q.EYE ? 0 : max(0.28, Math.exp(-(t - Q.EYE) * 1.3), 0.9 * sm3(seg(t, Q.CRUSH - 0.4, Q.CRUSH)) * (1 - 0.5 * seg(t, Q.CRUSH + 0.6, SUG)), sm3(seg(t, SUG, Q.STRIKE - 0.2))) * (1 - 0.72 * sm3(seg(t, Q.STRIKE + 1.2, Q.NAME + 1.2)));
    const fx2d = (S, t, P) => { if (S.ar) return; const g = C.g, ppm = d => 384 / (2 * max(d, 0.1) * Math.tan((S.fov || 40) * RAD / 2)), cp = K.camPos();
      /* øynene: en liten, tett glød i hans farge, midt i hvert øye (S.eyes), bare når de er åpne og kraften er i bruk; den toner ut når øyet vender bort fra kameraet */
      const ek = eyeK(t); if (ek > 0.02 && S.M.root.visible && S.eyes && S.eyes.length) { const v = S.ev || (S.ev = new S.T.Vector3()), n = S.en || (S.en = new S.T.Vector3());
        for (const e of S.eyes) { v.copy(e.L).applyMatrix4(e.b.matrixWorld); n.copy(e.N).transformDirection(e.b.matrixWorld); const dx = cp.x - v.x, dy = cp.y - v.y, dz = cp.z - v.z, d = Math.hypot(dx, dy, dz) || 1;
          const vis = sm3(c01(((n.x * dx + n.y * dy + n.z * dz) / d - 0.05) / 0.3)); if (vis <= 0) continue; const p = K.proj(v.x, v.y, v.z); if (!(p.z < 1)) continue;
          const m = ppm(d), w = (t < Q.FALL + 0.9 ? 0.7 : 1) * vis * ek; C.blob(p.x, p.y, max(2.2, 0.13 * m), '#8f6ae8', 0.3 * w, 1); C.blob(p.x, p.y, max(1.0, 0.045 * m), '#e6dcff', 0.55 * w, 1); } }
      const sk = P.shock || (P.shock = []), ring = (wp, a, sp, w, am) => { if (a <= 0 || a > 0.9 || sk.length >= 4) return; const p = K.proj(wp[0], wp[1], wp[2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 6 + sp * a, w, a: am * (1 - a / 0.9) }); };
      ring(BS1, t - Q.STOP, 260, 22, 14); ring(BS2, t - Q.CRUSH, 420, 30, 20);
      { const ga = t >= RCH[0] - 0.3 && t < Q.CRUSH + 0.1 ? sm3(seg(t, RCH[0] - 0.3, RCH[0] + 0.25)) : 0; if (ga > 0 && S.ball.visible) { const h = S.M.at('right_hand'), b = S.ball.position, a = K.proj(h.x, h.y, h.z), c = K.proj(b.x, b.y, b.z);
          if (a.z < 1 && c.z < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineWidth = 1.1; for (let k = 0; k < 3; k++) { const sd = floor(t * 5) + k * 17, w0 = 5 + 3 * k; g.strokeStyle = `rgba(200,172,255,${(0.2 * ga).toFixed(3)})`; g.beginPath(); g.moveTo(a.x, a.y);
              for (let i = 1; i <= 6; i++) { const u = i / 6, w = sin(PI * u) * w0; g.lineTo(mix(a.x, c.x, u) + (rnd(sd + i, 931) - 0.5) * 2 * w, mix(a.y, c.y, u) + (rnd(sd + i, 932) - 0.5) * 2 * w); } g.stroke(); } g.restore(); } } }
      /* knuten: der alt dras hen. Lysstriper som står som stråler mot punktet, og et sug i bildet (bule med minus). Ingen svart kule. */
      const ch = sm3(seg(t, SUG + 0.3, Q.STRIKE - 0.1)); if (ch > 0 && t < Q.STRIKE) { const p = K.proj(CC[0], CC[1], CC[2]); if (p.z < 1) { const d = Math.hypot(cp.x - CC[0], cp.y - CC[1], cp.z - CC[2]), m = ppm(d);
          g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
          for (let i = 0; i < 26; i++) { const a = rnd(i, 801) * TAU, ph = (t * (0.9 + 1.4 * rnd(i, 802)) + rnd(i, 803)) % 1, r1 = m * (0.5 + 5.5 * (1 - ph)), r0 = r1 + m * (0.5 + 1.6 * rnd(i, 804)) * ch;
            g.strokeStyle = `rgba(${170 + 60 * ph | 0},${140 + 70 * ph | 0},255,${(0.3 * ch * sin(PI * ph)).toFixed(3)})`; g.lineWidth = 1 + 1.2 * ph; g.beginPath(); g.moveTo(p.x + cos(a) * r0, p.y + sin(a) * r0 * 0.9); g.lineTo(p.x + cos(a) * r1, p.y + sin(a) * r1 * 0.9); g.stroke(); }
          g.restore(); C.blob(p.x, p.y, m * (0.5 + 0.9 * ch), '#7a54e0', 0.4 * ch, 1); C.blob(p.x, p.y, m * (0.12 + 0.2 * ch), '#f2eaff', 0.75 * ch, 1);
          P.bulge = { x: p.x, y: p.y, r: 70 + 110 * ch, a: -0.3 * ch * ch }; } }
      /* slaget: trykket går gjennom bildet som ringer fra ham */
      const sa = t - Q.STRIKE; if (sa > 0 && sa < 1.1) { const p = K.proj(CC[0], CC[1], CC[2]); if (p.z < 1) for (let i = 0; i < 2 && sk.length < 4; i++) { const a = sa - 0.09 * i; if (a > 0) sk.push({ x: p.x, y: p.y, r: 20 + 780 * Math.pow(a, 0.8), w: 46 + 30 * i, a: 26 * (1 - a / 1.1) }); } }
      /* vannet går over linsa når tanken faller (mørkt, ikke hvitt) */
      const wa = t - Q.FALL - 0.62; if (wa > 0 && wa < 0.75 && S.shotI === S.fallShot) { const k = wa / 0.75, y0 = -120 + 620 * k; g.save(); const gr = g.createLinearGradient(0, y0 - 300, 0, y0 + 120); gr.addColorStop(0, 'rgba(6,20,32,0)'); gr.addColorStop(0.55, `rgba(10,34,52,${(0.86 * (1 - k * k)).toFixed(3)})`); gr.addColorStop(0.9, `rgba(110,160,190,${(0.22 * (1 - k)).toFixed(3)})`); gr.addColorStop(1, 'rgba(150,200,226,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 512, 384); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const x = 512 * rnd(i, 811), l = 40 + 90 * rnd(i, 812); g.fillStyle = `rgba(170,214,236,${(0.16 * (1 - k)).toFixed(3)})`; g.fillRect(x, y0 - 160 * rnd(i, 813) - l, 1.5, l); } g.restore(); } };
    /* ---------- Den episke runden (Jazz 10.12: «legger på ekstra ting og effekter … mer "epic" og tøft. Spesielt grafikk»): verden svarer på lyset og kraften hans.
       Steinen og sjøen i introens scene får et lag oppå Shadow Mewtwos materialer (de samme skyggeleggerne med et tillegg til slutt, så alt er likt når tillegget er null,
       og arenaen bruker de urørte): kaustikk fra tanken, våt stein etter fallet, bluss fra krystallringene, lysringen der slagets kule skjærer steinen, stråler langs bakken,
       og sprekker i øya med lyset hans under. uMw = [tankens lys, vått, slagets styrke, ringens bredde] · uMwF = blussene · uMwS = slagets sentrum og radius ·
       uMwK = sprekkene [x, z, radius, styrke] · uMwB = sjøbunnen som blottes [radius, styrke, bølgens radius, bølgens styrke]. ---------- */
    const MWU = 'uniform vec4 uMw, uMwS, uMwK, uMwB, uMwP; uniform vec3 uMwF, uMwC1, uMwC2;\n';
    const MWROCK = `{ float mtop = step(.6, N.y), mrr = length(vW.xz); vec3 mV = normalize(cameraPosition - vW);
    float mca = fbm(vW.xz * 1.1 + vec2(uTime * .13, -uTime * .09)), mcb = fbm(vW.xz * 1.1 + vec2(-uTime * .11, uTime * .07) + 5.3), mcs = pow(clamp(1. - abs(mca - mcb) * 4.2, 0., 1.), 3.);
    c += uMwC1 * mcs * uMw.x * (mtop * (1. - smoothstep(1.5, 9.5, mrr)) * .6 + (1. - mtop) * .1 * (1. - smoothstep(4., 30., vW.y)));
    float mwet = uMw.y * mtop * (1. - smoothstep(6.6, 9., mrr)); c *= 1. - .38 * mwet;
    c += uMwC1 * mwet * pow(max(dot(reflect(-normalize(vec3(.1, 1., .15)), normalize(N + vec3(fbm(vW.xz * 6.) - .5, 0., fbm(vW.xz * 6. + 3.) - .5) * .55)), mV), 0.), 16.) * .55;
    float mfl = uMwF.x * exp(-pow((mrr - 6.6) / 2.4, 2.)) + uMwF.y * exp(-pow((mrr - 14.) / 5., 2.)) + uMwF.z * exp(-pow((mrr - 28.) / 9., 2.));
    c += uMwC2 * mfl * (.22 + .5 * mtop) * (1. - smoothstep(0., 18., vW.y));
    float msd = length(vW - uMwS.xyz) - uMwS.w, mrg = exp(-msd * msd / (uMw.w * uMw.w)); if (msd < 0.) mrg = max(mrg, .75 * exp(msd / 14.));   /* lysringen har et kjølvann: lyset blir hengende bak fronten og dør jevnt (før: ett bilde lys per felt = et blink) */
    c += uMwC2 * uMw.z * mrg * .8 * (.3 + .7 * mtop) * (1. - .55 * smoothstep(10., 22., mrr));
    float maz = atan(vW.z, vW.x), msp = pow(max(0., cos(maz * 11. + fbm(vec2(maz * 3., 1.)) * 4.)), 60.); c += uMwC2 * uMw.z * mtop * msp * step(mrr, uMwS.w) * exp(-mrr * .07) * .7;
    if (uMwK.w > 0.) { float mdc = length(vW.xz - uMwK.xy) + (vn(vW.xz * 1.3) - .5) * 1.6; vec3 mvv = voro(vW.xz * .9 + vec2(fbm(vW.xz * .6), fbm(vW.xz * .6 + 3.)) * 1.4); float me = mvv.y - mvv.x, mon = step(mdc, uMwK.z) * mtop * step(.1, mvv.z);
      float mln = (1. - smoothstep(.02, .06, me)) * mon, mhl = (1. - smoothstep(.04, .3, me)) * mon; c *= 1. - .5 * mln; c += uMwC2 * (mhl * .3 + mln * 1.2) * uMwK.w; } }
  `;
    const MWLAKE = `{ float msd = length(vW - uMwS.xyz) - uMwS.w, mrg = exp(-msd * msd / (uMw.w * uMw.w)); if (msd < 0.) mrg = max(mrg, .75 * exp(msd / 14.)); c += uMwC2 * uMw.z * mrg * .5;
    if (uMwP.y > 0.) { float mpa = r * .9 + uMwP.x + (fbm(vW.xz * .3) - .5) * 3.; c += (uMwC2 * .75 + uMwC1 * .3) * pow(max(0., sin(mpa)), 3.5) * uMwP.y * smoothstep(7.4, 10., r) * (1. - smoothstep(16., 42., r)) * (.35 + .65 * rip); }   /* suget: ringer i sjøen som løper INN mot øya, raskere og raskere */
    c += uMwC2 * (uMwF.x * exp(-pow((r - 6.6) / 3., 2.)) + uMwF.y * exp(-pow((r - 14.) / 6., 2.)) + uMwF.z * exp(-pow((r - 28.) / 10., 2.))) * (.14 + .3 * rip);
    c += uMwC1 * uMw.x * .1 * (1. - smoothstep(7., 16., r)) * (.4 + .6 * rip);
    float mbd = uMwB.y * (1. - smoothstep(uMwB.x - 1.5, uMwB.x, r)); c = mix(c, vec3(.012, .016, .026) * (.7 + .6 * n), mbd);
    float mwv = uMwB.w * exp(-pow((r - uMwB.z) / 1.3, 2.)); c += (uMwC1 * .6 + vec3(.3)) * mwv * (.5 + .5 * rip); c *= 1. - .4 * uMwB.w * exp(-pow((r - uMwB.z + 1.8) / 1.5, 2.)); }
  `;
    const mwPatch = (T, m, add, U) => { const fs = m.fragmentShader, i = fs.lastIndexOf('gl_FragColor = '); if (i < 0) return m;
      return new T.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: MWU + fs.slice(0, i) + add + fs.slice(i), uniforms: Object.assign({}, m.uniforms, U), side: m.side }); };
    const worldMake = (T, S) => { const U = S.mwu = { uMw: K.uv(new T.Vector4(0, 0, 0, 3)), uMwS: K.uv(new T.Vector4(0, 2.4, 0.7, 0)), uMwK: K.uv(new T.Vector4(0, 0, 0, 0)), uMwB: K.uv(new T.Vector4(0, 0, 0, 0)), uMwP: K.uv(new T.Vector4(0, 0, 0, 0)), uMwF: K.uv(new T.Vector3()), uMwC1: K.uv(K.u3('#7fd0f0')), uMwC2: K.uv(K.u3('#b99aff')) }, c = S.cv;
      for (const k of ['isl', 'wall', 'roof', 'st', 'fl']) { const m0 = c[k].material; c[k].material = mwPatch(T, m0, MWROCK, U); if (k === 'wall' && S.tw) S.tw.material = c[k].material; }
      c.lake.material = mwPatch(T, c.lake.material, MWLAKE, U);
      if (S.ledge) { const m1 = mwPatch(T, S.lmat, MWROCK, U); S.ledge.traverse(o => { if (o.isMesh) o.material = m1; }); const i = c.rocks.indexOf(S.lrk); if (i >= 0) c.rocks[i] = S.lrk = { material: m1 }; }
      /* lyssøylen opp gjennom taket i slaget, og lystrådene fra krystallene som dras mot ham i ladningen */
      S.pil = new T.Mesh(new T.CylinderGeometry(1, 1.25, 36, 24, 1, true), K.shader(RV, BF, { uA: K.uv(0), uC: K.uv(K.u3('#c9b0ff')) }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthWrite: false }))); S.pil.position.set(CC[0], 17.6, CC[2]); S.pil.frustumCulled = false; S.scene.add(S.pil);
      /* boblene i tanken (tegnes oppå flaten: de er inni vannet) */
      S.bub = K.pts(46, i => { const a = rnd(i, 911) * TAU, r = 1.15 * Math.sqrt(rnd(i, 912)), l = 3.2 + 2.6 * rnd(i, 913); return { p: [cos(a) * r, TANK.y0 + 0.25, sin(a) * r], v: [0, (TANK.y1 - TANK.y0 - 0.7) / l, 0], b: l * rnd(i, 914), l, z: 0.03 + 0.05 * rnd(i, 915) }; }, { loop: 1, add: 1, g: 0, px: 150, sway: 0.05, c: ['#dff4ff', '#9fd6f2', '#9fd6f2'], fade: 0.9, a: 0.55 });
      S.bub.material.depthTest = false; S.bub.renderOrder = 4; S.scene.add(S.bub); };
    /* lystrådene: fra hver krystall innerst (ring 0) i en bue inn til ham; de samme båndene som vanntrådene, i hans farge */
    const CTH = CRY.filter(q => q.ring === 0).map((q, i) => ({ p0: [q.x, q.y + q.h * 0.9, q.z], p1: [q.x * 0.5, 2.6 + 1.4 * rnd(i, 921), q.z * 0.5 + 0.3], p2: CC.slice(), w: 0.05 + 0.03 * rnd(i, 922), s: rnd(i, 923) }));
    const ribMake = (T, S, L, col) => { const n = L.length * (TN + 1) * 2, g = new T.BufferGeometry(), uv = new Float32Array(n * 2), ix = [];
      L.forEach((_, k) => { for (let i = 0; i <= TN; i++) { const a = (k * (TN + 1) + i) * 2; uv.set([0, i / TN, 1, i / TN], a * 2); if (i < TN) ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix);
      const m = new T.Mesh(g, S.thr.material.clone()); m.material.uniforms.uC = K.uv(K.u3(col)); m.material.uniforms.uA = K.uv(0); m.material.uniforms.uFlow = K.uv(0); m.frustumCulled = false; S.scene.add(m); return m; };
    const ribSet = (m, L, cp, amp, t) => { const P = m.geometry.attributes.position; let o = 0;
      for (const h of L) { let px = 0, py = 0, pz = 0; for (let i = 0; i <= TN; i++) { const s = i / TN, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; const x = a * h.p0[0] + b * h.p1[0] + c * h.p2[0] + amp * sin(t * 3.1 + i * 0.9 + h.s * 9) * sin(PI * s), y = a * h.p0[1] + b * h.p1[1] + c * h.p2[1] + amp * sin(t * 2.3 + i * 0.7 + h.s * 5) * sin(PI * s), z = a * h.p0[2] + b * h.p1[2] + c * h.p2[2];
          const tx = i ? x - px : h.p1[0] - h.p0[0], ty = i ? y - py : h.p1[1] - h.p0[1], tz = i ? z - pz : h.p1[2] - h.p0[2]; px = x; py = y; pz = z; const vx = cp.x - x, vy = cp.y - y, vz = cp.z - z; let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const l = Math.hypot(sx, sy, sz) || 1, w = h.w * (1 - 0.6 * s) * 0.5; sx *= w / l; sy *= w / l; sz *= w / l;
          P.array[o++] = x - sx; P.array[o++] = y - sy; P.array[o++] = z - sz; P.array[o++] = x + sx; P.array[o++] = y + sy; P.array[o++] = z + sz; } } P.needsUpdate = true; };
    const build = (K, T, ar) => { const S = { scene: new T.Scene(), figs: [], ar: !!ar }; S.T = T; cave(T, S); if (HFX()) hulaMake(T, S); if (S.life) S.life.visible = false;
      if (ar) return S;
      ledgeMake(T, S); figMake(T, S); tankMake(T, S); S.ledge.visible = !0; cryMake(T, S); thrMake(T, S); heldMake(T, S); fxMake(T, S); ballMake(T, S); stoneMake(T, S); strikeMake(T, S); worldMake(T, S); S.thr2 = ribMake(T, S, CTH, '#c9b0ff'); brMake(T, S);
      if (S.bk) { try { S.br.clear(); S.bk.act(S, BT0, { wet: 0 }); kast(S, BT0); S.br.root.position.y += LEDGE[1]; S.br.apply(); S.BA = handBall(S); } catch (_) { S.BA = null; } }   /* der ballen slipper hånda */
      return S; };

    /* ---------- Skuespillet ---------- */
    const PULS = [1.41, 2.0, 2.6, 3.0, 3.6, 4.0, 4.6, 5.6, 6.2, 6.6], FRZ = q(17.43), SUG = q(18.6);   /* basslagene (pulsen i vannet), regnet stanser, suget starter */
    const hexOf = c => '#' + c.map(v => { const n = floor(c01(v) * 255); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
    const act = (S, t, o) => { const U = K.U(), D = dbg(), c = S.cv;
      /* hula: mørk, med lyssøylen og gjenskinnet fra sjøen som de eneste lysene. Mot slutten legger den seg til starten av dk150 (arenaen og KO-et). */
      const end = S.ar || S.pf ? 1 : sm3(seg(t, Q.STRIKE + 1.4, Q.NAME + 1.4)), dk = mix(0.62, 0, end);
      lightCave(U, { key: hexOf(mixC('#bcd6f2', '#d8ecff', end)), sh: hexOf(mixC('#0b1524', '#16243a', end)), rim: mix(0.55, 0.7, end), glow: mix(0.16, 0.35, end), fogK: mix(0.86, 0.75, end), fog: hexOf(mixC('#020509', '#030710', end)) });
      const f1 = flare(t, Q.R1), f2 = flare(t, Q.R2), f3 = flare(t, Q.R3), fdn = S.ar ? 0 : 1 - sm3(seg(t, Q.FALL - 0.1, Q.FALL + 1.5));
      /* ladningen (chg): hula går mørkest rett før slaget. Slaget (stk): krystallene og sjøen blusser i hans farge, og det dør ut over et par sekunder. */
      const tau = t - Q.STRIKE, chg = S.ar || tau >= 0 ? 0 : sm3(seg(t, SUG, Q.STRIKE - 0.12)), stk = S.ar || tau < 0 ? 0 : Math.exp(-tau * 1.25) * (1 - Math.exp(-tau * (S.pf ? 11 : 30))),   /* raseriet: lyset stiger over tre bilder (kampens vinkel står midt i det) */ fl = max(max(f1, f2, f3) * fdn, stk);
      S.chg = chg; S.stk = stk;
      const cdm = S.pf || ord('gmork') ? 1 : 0, dkC = chg * (cdm ? 0.3 : -0.16), upC = chg * (cdm ? 0.6 : -0.5), glC = chg * (cdm ? 0.5 : -0.35), coC = chg * (cdm ? 0.75 : 0.2);   /* sa28: suget leses på en telefon (før: hula gikk nesten i svart i to sekunder) */
      caveSet(S, t, { mode: 0, cold: 0, dark: c01(dk * (1 - 0.35 * fl) + dkC), up: (mix(0.5, 1, end) + 0.5 * fl) * (1 - upC) + 0.6 * stk, upc: hexOf(mixC('#3a9ad8', '#9a86ee', c01(fl * 1.3))), gl: mix(0.55, 1, end) * (1 - glC) + 0.5 * stk, col: mix(0.09, 0.15, end) * (1 - coC), emb: 0 });
      if (c.isl.material.uniforms.uCv) { const iu = c.isl.material.uniforms; iu.uCv.value = 1; iu.uSh.value.set(0, 0.1, 0.6, t > WK1 ? 0.9 : 0); }
      if (c.isl.material.uniforms.uHq) gndSet(S, { ck: [0, 0, 0, 0], pl: [0, 0, 2, 0], hq: [0, 0, 0, 0] });
      if (S.mote) S.mote.material.uniforms.uA.value = mix(0.6, 0.8, end);
      if (S.ar) return;
      /* figuren */
      const M = S.M; S.mq = clipsAt(D && D.t != null ? D.t : t); S.lid = t < Q.FALL ? 1 - sm3(seg(t, Q.EYE, Q.EYE + 0.2)) : null; S.fist = 0;
      M.root.position.set(0, M.fy + hovAt(t), 0); M.root.rotation.set(0, 0, 0);
      /* lyset på ham: i tanken en mørk silhuett mot det lyse vannet; ute en mørk kropp med lys ovenfra (lyssøylen) og en kald kant fra sjøen */
      { const out = sm3(seg(t, Q.FALL + 0.2, Q.FALL + 1.2)), kl = mix(0.3, 0.62, out) + 0.38 * end;
        U.uKey.value.set(0.12, 0.93, 0.34).normalize(); U.uKeyC.value.setRGB(0.62 * kl, 0.7 * kl, 0.86 * kl); U.uShC.value.setRGB(0.045 + 0.1 * end, 0.06 + 0.1 * end, 0.11 + 0.12 * end);
        U.uRim.value.set(-0.35, 0.25, -0.9).normalize(); U.uRimC.value.setRGB(0.3, 0.56, 0.8); U.uRimK.value = mix(0.5, 0.95, out); U.uGlow.value = mix(0.1, 0.35, end); }
      /* tanken */
      const tu = S.tank.material.uniforms, fall = max(0, t - Q.FALL); tu.uFall.value = fall; S.tank.visible = fall < 1.6;
      /* pulsene i vannet: kraften hans, på basslagene (svakt fiolett), og blusset når øynene åpnes. Rett før første slag mørkner vannet et øyeblikk. */
      const pu = t < Q.FALL ? pulb().reduce((a, b) => a + (t >= b ? Math.exp(-(t - b) * 5.5) : 0), 0) : 0, ey = sm3(seg(t, Q.EYE, Q.EYE + 0.12));
      tu.uPulse.value = min(1.2, 0.5 * pu) + 0.5 * ey * Math.exp(-max(0, t - Q.EYE) * 2.2); tu.uVio.value = 0.1 * ey; tu.uWob.value = 0.07 + (t >= Q.EYE ? 0.09 * Math.exp(-(t - Q.EYE) * 3.5) : 0); tu.uLit.value = 0.8 * (1 - 0.35 * sm3(seg(t, q(0.7), Q.H1)) * (t < Q.H1 ? 1 : 0)); S.pu = pu;
      { const F3 = S.cv.cr.material.uniforms.uFl3, sf = i => (S.pf ? 0.6 * c01((t - Q.STRIKE) / 0.1) : 1.9) * flare(t, Q.STRIKE + 0.05 * i) * (1 - 0.9 * end); if (F3) F3.value.set(f1 * fdn + sf(0), f2 * fdn + sf(1), f3 * fdn + sf(2)); }
      const hu = S.held.material.uniforms; hu.uT.value.set(t, FRZ, SUG, Q.STRIKE); hu.uVi.value = sm3(seg(t, FRZ - 0.1, SUG + 1.5)); hu.uA.value = 0.8 + 0.5 * chg; S.held.visible = t > Q.TICK - 0.1;
      S.rings.forEach((r, i) => { const a = t - Q.PEB - 0.42 * i, k = a / 5.2; r.visible = a > 0 && k < 1; if (r.visible) { r.scale.setScalar(0.25 + 5.6 * (1 - (1 - k) * (1 - k))); r.material.uniforms.uA.value = 0.42 * (1 - k) * (1 - k); } });
      S.wave.forEach((r, i) => { const a = t - Q.FALL - 0.8 - 0.55 * i, k = a / 3.4; r.visible = a > 0 && k < 1; if (r.visible) { r.position.y = -0.32; r.scale.setScalar(7.6 + 30 * k); r.material.uniforms.uA.value = 0.5 * Math.pow(1 - k, 1.5); } });
      if (S.bk) { S.bk.act(S, t, { wet: 0 }); kast(S, t); S.br.root.position.y += LEDGE[1]; S.br.root.visible = !S.pf; S.br.set('uMul', '#59627a'); }
      if (S.pf) { hu.uA.value *= seg(t, P0T, P0T + 0.7); S.ledge.visible = false; }
      hu.uCc.value.set(CC[0], CC[1], CC[2]); hu.uDk.value = sm3(seg(t, Q.FALL + 1.3, Q.FALL + 1.9));
      /* verden svarer: kaustikken fra tanken, den våte steinen, blussene, lysringen og strålene i slaget, sprekkene der steinen rives løs, sjøbunnen som blottes */
      { const W = S.mwu, lift = sm3(seg(t, FRZ, SUG)), pfk = S.pf ? 0.45 : 1, R0 = 2 + 95 * Math.pow(max(tau, 0), 0.85);
        W.uMw.value.set(t < Q.FALL + 0.5 && !S.pf ? (0.5 + 0.35 * min(1, pu)) * (1 - seg(t, Q.FALL, Q.FALL + 0.5)) : 0, S.pf ? 0 : sm3(seg(t, Q.FALL + 0.4, Q.FALL + 1.3)) * (1 - end), tau > 0 ? pfk * Math.exp(-tau * 1.1) * (1 - Math.exp(-tau * (S.pf ? 12 : 40))) : 0, 1.6 + 3.5 * max(tau, 0));
        W.uMwS.value.set(CC[0], CC[1], CC[2], R0); { const F3 = S.cv.cr.material.uniforms.uFl3; if (F3) W.uMwF.value.copy(F3.value).multiplyScalar(S.pf ? 0.6 : tau > 0 ? 0.42 : 1); }   /* i slaget lyser krystallene sterkere enn steinen under dem (hylla ble hvit) */
        { const a = max(0, t - SUG); W.uMwP.value.set(2.2 * a + 1.3 * a * a, S.pf || S.ar ? 0 : 1.3 * sm3(seg(t, SUG + 0.1, SUG + 1.3)) * (1 - seg(t, Q.HOLE - 0.06, Q.HOLE)), 0, 0); }
        W.uMwK.value.set(0, 0.3, 0.8 + 3.2 * lift + 7 * chg + (tau > 0 ? 9 : 0), (0.3 * lift + 0.6 * chg + (tau > 0 ? 1.1 * Math.exp(-tau * 0.9) : 0)) * (S.pf ? 0.55 * seg(t, P0T, P0T + 0.8) * (1 - seg(t, P0T + PLEN - 1, P0T + PLEN)) : 1 - end));
        const fa = t - Q.FALL - 0.8, fk = fa / 3.4, wr = 7.8 + 11.5 * (1 - Math.exp(-2.6 * max(tau, 0)));
        W.uMwB.value.set(tau > 0 ? wr : 0, tau > 0 ? seg(tau, 0.04, 0.3) * (1 - sm3(seg(tau, 1.3, 2.4))) : 0, fa > 0 && fk < 1 ? 7.6 + 30 * fk : 0, fa > 0 && fk < 1 && !S.pf ? 0.6 * Math.pow(1 - fk, 1.5) : 0);
        S.pil.visible = tau > 0 && tau < 1.6; if (S.pil.visible) { const r = 0.5 + 2.4 * (1 - Math.exp(-6 * tau)); S.pil.scale.set(r, 1, r); S.pil.material.uniforms.uA.value = pfk * 0.5 * (1 - Math.exp(-tau * 22)) * Math.exp(-tau * 1.5); }   /* stiger over tre bilder og dør jevnt, så midten av bildet ikke blinker mens skallene går ut */
        S.shell[1].material.uniforms.uLat.value = 0.4 * Math.exp(-max(tau, 0) * 1.2); S.bub.visible = t < Q.FALL + 0.15 && !S.pf; }
      /* ballen */
      { const B = S.pf ? null : ballAt(t, S.BA || BA), b = S.ball; S.inHand = !S.pf && !!S.br && t >= BT0 - 1.3 && t < BT0; b.visible = !!B || S.inHand; b.scale.setScalar(mix(0.08, 0.17, sm3(seg(t, BT0, BT0 + 0.3))));   /* liten i hånda, og den vokser når den er kastet (som ballene gjør) */ if (S.inHand) { b.rotation.set(0, 0.4, 0); b.material.uniforms.uCr.value = 0; b.material.uniforms.uVi.value = 0; } if (B) { b.position.set(B.p[0], B.p[1], B.p[2]); b.rotation.set(B.sp, 0.4, 0.2 * B.cr); b.material.uniforms.uCr.value = B.cr; b.material.uniforms.uVi.value = t >= Q.CRUSH ? 0.75 * Math.exp(-(t - Q.CRUSH) * 4) : 0.1 * seg(t, RCH[0] - 0.2, Q.CRUSH); } S.bsp.visible = t >= Q.CRUSH && t < Q.CRUSH + 1; }
      stoneSet(S, t);
      /* slaget: to skall av lys ut fra ham (det ytre fort, det indre saktere), og sjøen som presses ut til en ringvegg */
      S.shell.forEach((m, i) => { m.visible = tau > 0 && tau < 2.4; if (!m.visible) return; const R = i ? 1.5 + 30 * Math.pow(tau, 0.7) : 2 + 95 * Math.pow(tau, 0.85); m.position.set(CC[0], CC[1], CC[2]); m.scale.setScalar(R); m.material.uniforms.uA.value = (S.pf ? 0.6 : 1) * c01(tau / 0.1) * (i ? 0.5 * Math.exp(-tau * 1.8) : 1.0 * Math.exp(-tau * 2.4)); });   /* skallene tones inn over tre bilder: kanten skal ikke blinke i feltene den går gjennom (WCAG) */
      { const w = S.wall; w.visible = tau > 0.02 && tau < 1.75; if (w.visible) { const R = 7.8 + 11.5 * (1 - Math.exp(-2.6 * tau)), h = 6.5 * Math.pow(sin(PI * min(tau / 1.75, 1)), 0.8); w.scale.set(R, max(h, 0.01), R); w.position.y = -0.35 + h / 2; w.material.uniforms.uH.value = h; w.material.uniforms.uA.value = (S.pf ? 0.28 : 0.85) * c01(tau / 0.2) * (1 - seg(tau, 1.1, 1.75)); } }   /* raseriet: svakere, for kameraet står nær (blinkene per felt) */
      S.roof.at(t, Q.STRIKE, { g: 14, floor: -0.35 });
      { const w = S.crown, a = t - Q.FALL - 0.3; w.visible = a > 0 && a < 1.9 && !S.pf; if (w.visible) { const R = 1.7 + 9.5 * (1 - Math.exp(-2.1 * a)), h = 2.1 * Math.pow(sin(PI * min(a / 1.9, 1)), 0.7); w.scale.set(R, max(h, 0.01), R); w.position.y = -0.3 + h / 2; w.material.uniforms.uH.value = h; w.material.uniforms.uA.value = 0.8 * (1 - seg(a, 1.2, 1.9)); } }
      /* øynene: lyset sitter i øyet selv, i hans farge, bare når kraften er i bruk; og kanten på kroppen tar fargen */
      { const ek = eyeK(t), em = M.mats.l_eye; M.eye(0, 0, 0.35 + 0.65 * ek); if (em) { em.uniforms.uFlC.value.setRGB(0.83, 0.72, 1); em.uniforms.uFlK.value = 0.85 * ek; }
        const pw = max(0.6 * ek * (t > Q.FALL ? 1 : 0), chg, stk); U.uRimC.value.setRGB(mix(0.3, 0.72, pw), mix(0.56, 0.56, pw), mix(0.8, 1.0, pw)); U.uRimK.value += 0.5 * pw; S.pw = pw;
        const bl = tau >= 0 ? max(hit(t, Q.STRIKE, 0.32), S.pf ? 0.85 * Math.exp(-tau * 1.0) : 0) : 0; if (bl > 0) {   /* i raseriet står han mørk mot det lyse gulvet så lenge det lyser (før: blek mot hvitt) */ U.uKeyC.value.multiplyScalar(1 - 0.85 * bl); U.uShC.value.multiplyScalar(1 - 0.7 * bl); U.uRimK.value += 1.3 * bl; U.uRimC.value.setRGB(mix(U.uRimC.value.r, 0.95, bl), mix(U.uRimC.value.g, 0.88, bl), 1); } }
      if (D && D.act) D.act(S, t);
    };

    /* ---------- Utgaven til «Frenzied Flame Merchant Song» (Jazz 10.12: «lag en til Frenzied flame merchant song»): ordet ffm i G3D.alt[150] (live: &gammel=ffm).
       Den samme filmen på en annen klokke. Låta er en ensom stemme i fem fraser, så et hull (30,5–32,5 s) og et tungt basslag på 32,52 s. Den starter FT0 s inn i filmen,
       og FN = [tiden i låta, tiden i kampsang-utgaven] legger hvert klipp og hver hendelse på et av låtas egne anslag (målt med ons.py og anslag.py, i fable.md):
       ansiktet i vannet på frasens sterkeste tone (9,40), øynene på første tone etter pausen (16,19), krystallene på tre toner etter hverandre, fallet på frasens topp (19,35),
       kastet (21,11), slippet (22,10), stansen (23,13), blikket (24,41), grepet (26,07), knusingen på den sterkeste tonen (27,41), regnet som stanser på siste frase (28,10),
       suget (29,10) gjennom låtas eget hull, og Psystrike på basslaget. Mellom to anslag går filmen jevnt, og der noe beveger seg, er farten 0,8–1,25 av ekte fart
       (blikket og øynene holdes lenger). fq legger hvert anslag på bildet der tonen starter, aldri etter. Pulsen i vannet følger tonene (FPU), og kampsangen kommer inn
       så første slag treffer navnet, mens låta tones ut under det. ---------- */
    const FFM = () => ord('ffm'), FT0 = 3.58, fq = s => Math.floor((FT0 + s) * 30 + 1e-6) / 30;
    const FN = [[1.811, 5.3], [5.404, 9.1], [9.404, Q.H1], [12.394, q(3.6)], [13.804, q(5.2)], [16.185, Q.EYE], [17.432, Q.R1], [18.106, Q.R2], [18.808, Q.R3], [19.348, Q.FALL], [21.113, KS0], [22.1, BT0],
      [23.127, Q.STOP], [24.41, q(14.35)], [26.07, q(15.62)], [27.411, Q.CRUSH], [28.104, FRZ], [29.095, SUG], [32.52, Q.STRIKE]];
    const WF = [[0, 0]].concat(FN.map(a => [fq(a[0]), a[1]])), FDL = WF[WF.length - 1][0] - WF[WF.length - 1][1], FPU = [9.404, 10.106, 10.826, 11.389, 12.394, 13.009, 13.479, 13.804, 14.55, 15.2, 15.75];
    const pwl = (L, t, a, b) => { if (t <= L[0][a]) return L[0][b] + (t - L[0][a]); for (let i = 1; i < L.length; i++) if (t <= L[i][a]) return L[i - 1][b] + (t - L[i - 1][a]) * (L[i][b] - L[i - 1][b]) / (L[i][a] - L[i - 1][a]); const e = L[L.length - 1]; return e[b] + (t - e[a]); };
    const warp = t => FFM() ? pwl(WF, t, 0, 1) : t, unwarp = t => FFM() ? pwl(WF, t, 1, 0) : t, dur = (a, b) => unwarp(b) - unwarp(a);
    let pulK = -1, pulL = null; const pulb = () => { const k = FFM() ? 1 : 0; if (pulK !== k) { pulK = k; pulL = k ? FPU.map(n => pwl(WF, fq(n), 0, 1)) : PULS.map(q); } return pulL; };   /* pulsene i vannet, i kampsang-utgavens tid */
    /* ---------- Kameraene ---------- */
    const setCam = (S, c, t) => { const D = dbg(); if (D && D.cam) c = typeof D.cam === 'function' ? D.cam(t, c) : D.cam; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; };
    const dcam = (c, t, sd, rig, amp) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd || 1, amp: amp == null ? 1 : amp });
    const post = (S, t) => { const P = S.post; P.vig = 0.3;
      /* figuren i tanken skimtes gjennom vannet (sammensettingens uSub): tonet og uten kontur */
      if (!S.ar && t < Q.FALL + 1.3) { P.sub = 0.94; P.subf = 0.2; P.subg = 0.9; P.subc = '#5f8aa6'; }
      const D = dbg(); if (D && D.post) D.post(S, t); };
    const naer = S => { const U = K.U(); S.tank.material.uniforms.uLit.value *= 0.4; U.uKeyC.value.multiplyScalar(2.3); U.uShC.value.multiplyScalar(1.7); };   /* nærbildene gjennom vannet: mørkere vann, og lys nok på ansiktet til at det leses */
    const BC = [-3.4, 3.5, 10.2, -1.9, 0.45, 0, 38];   /* kampkameraet (BCAM hos Shadow Mewtwo): filmen ender her, og arenaen står her */
    const lateFx = (S, t) => { if (S.ar) return; thrSet(S, t); if (S.inHand) { const h = handBall(S); S.ball.position.set(h[0], h[1], h[2]); } const c = S.chg || 0, m = S.thr2; m.visible = c > 0.02 && t < Q.STRIKE; if (m.visible) { ribSet(m, CTH, K.camPos(), 0.07, t); m.material.uniforms.uA.value = 0.75 * c; m.material.uniforms.uFlow.value = t * 1.6; } };   /* det som må vende seg mot kameraet, settes etter klippets kamera */
    const SHOTS = [
      /* 1 Forspillet: bak treneren som går ut på hylla. Langt der ute henger tanken i lyssøylen. */
      [0, (S, u, a, t) => { setCam(S, dcam([LEDGE[0] + 2.3, LEDGE[1] + 1.55, LEDGE[2] + 8.6, 0.2, 2.9, 0, 38], t, 3, 'stativ', 2), t); S.post.fade = 1 - sm3(seg(t, 0.15, 2.4));
        { const U = K.U(); if (S.br) S.br.set('uMul', '#a4aecb'); U.uRim.value.set(-0.25, 0.35, -0.9).normalize(); U.uRimC.value.setRGB(0.42, 0.72, 0.95); U.uRimK.value = 2.2; } post(S, t); }],   /* kanten av tankens lys på treneren */
      /* 2 Lavt ved øyas kant, opp mot tanken: trådene av vann stiger, og kroppen henger inni. */
      [5.3, (S, u, a, t) => { const k = seg(t, 5.3, 9.1); setCam(S, dcam([-5.95 + 0.25 * k, 0.5, 4.05 - 0.2 * k, 0, 3.55, 0, 46], t, 5, 'stativ', 2), t); post(S, t); }],
      /* 3 Hele hula ovenfra: stillheten. Ringen etter steinen brer seg, og trådene står. */
      [9.1, (S, u, a, t) => { setCam(S, dcam([-15, 12.5, 31, 0.5, 1.6, 4, 40], t, 7, 'kran', 0.5), t); post(S, t); }],
      /* 4 Første slag: ansiktet gjennom vannet. */
      [Q.H1, (S, u, a, t) => { const h = S.M.at('head'), k = seg(t, Q.H1, q(3.6)); setCam(S, dcam([h.x + 1.5 - 0.15 * k, h.y - 0.3, h.z + 2.25, h.x, h.y - 0.08, h.z + 0.1, 30], t, 9, 'stativ', 2), t); naer(S); post(S, t); }],
      /* 5 Treneren forfra: pulsen som lys på ham. */
      [q(3.6), (S, u, a, t) => { setCam(S, dcam([LEDGE[0] - 1.7, LEDGE[1] + 1.15, LEDGE[2] - 3.3, LEDGE[0] + 0.05, LEDGE[1] + 1.5, LEDGE[2] + 0.6, 34], t, 11, 'stativ', 2), t);
        { const U = K.U(), pu = min(1, 0.6 * (S.pu || 0)); if (S.br) S.br.set('uMul', '#b4bcd2'); U.uKey.value.set(-0.2, 0.42, -0.88).normalize(); U.uKeyC.value.setRGB(0.3 + 0.5 * pu, 0.42 + 0.3 * pu, 0.6 + 0.4 * pu); U.uShC.value.setRGB(0.03, 0.045, 0.085);
          U.uRim.value.set(0.5, 0.3, -0.8).normalize(); U.uRimC.value.setRGB(0.4 + 0.35 * pu, 0.55, 0.9); U.uRimK.value = 0.9 + 0.6 * pu; } post(S, t); }],
      /* 6 Lavt ved tanken igjen: dråpene løftes på tikkingen. */
      [q(5.2), (S, u, a, t) => { setCam(S, dcam([3.9, 0.4, 4.7, 0, 3.2, 0, 44], t, 13, 'stativ', 2), t); post(S, t); }],
      /* 7 Øynene åpnes. */
      [Q.EYE - 0.04, (S, u, a, t) => { const h = S.M.at('head'); setCam(S, dcam([h.x + 0.3, h.y - 0.62, h.z + 2.2, h.x, h.y - 0.02, h.z + 0.15, 20], t, 15, 'stativ', 2), t); naer(S); post(S, t); }],
      /* 8 Bak treneren: krystallene blusser ring for ring utover mot oss. */
      [Q.R1 - 0.05, (S, u, a, t) => { setCam(S, dcam([LEDGE[0] + 2.6, LEDGE[1] + 1.7, LEDGE[2] + 7.4, 0.2, 3.0, 0, 44], t, 17, 'stativ'), t); post(S, t); }],
      /* 9 Lavt ved øyas kant: han slipper vannet. Kameraet står. */
      [Q.FALL - 0.08, (S, u, a, t) => { S.fallShot = S.shotI; setCam(S, dcam([-6.55, 0.62, 4.42, 0, 2.5, 0, 48], t, 19, 'stativ'), t); S.post.sh = X.hk(S, t, Q.FALL + 0.34, 1.0, 1.5, 'e', [0, 0, 0]); post(S, t); }],
      /* 10 Ved siden av treneren: han kaster. Ballen forlater hånda og går ut mot skikkelsen i lyssøylen. */
      [KS0, (S, u, a, t) => { setCam(S, dcam([LEDGE[0] + 2.75, LEDGE[1] + 1.3, LEDGE[2] + 3.35, LEDGE[0] - 0.9, LEDGE[1] + 1.5, LEDGE[2] - 2.6, 42], t, 33, 'stativ', 2), t);
        { const U = K.U(); if (S.br) S.br.set('uMul', '#d0d7ea'); U.uKey.value.set(0.5, 0.55, -0.45).normalize(); U.uKeyC.value.setRGB(0.52, 0.64, 0.82); U.uShC.value.setRGB(0.065, 0.09, 0.145);
          U.uRim.value.set(-0.35, 0.3, -0.85).normalize(); U.uRimC.value.setRGB(0.5, 0.78, 0.98); U.uRimK.value = 2.1; } post(S, t); }],   /* lyset fra søylen der ute, litt fra kamerasiden, så kastet leses */
      /* 11 Ballen stanser foran ham. */
      [Q.STOP - 0.42, (S, u, a, t) => { setCam(S, dcam([1.9, 1.55, 5.4, 0.05, 1.85, 0.35, 34], t, 21, 'stativ', 2), t); post(S, t); }],
      /* 11 Blikket. */
      [q(14.35), (S, u, a, t) => { const h = S.M.at('head'); setCam(S, dcam([h.x - 0.95, h.y - 0.28, h.z + 2.3, h.x, h.y - 0.02, h.z + 0.1, 23], t, 23, 'stativ', 2), t); post(S, t); }],
      /* 12 Fra siden: hånda løftes, neven lukkes, ballen knuses. */
      [q(15.62), (S, u, a, t) => { setCam(S, dcam([4.5, 1.75, 1.7, 0, 1.95, 0.85, 36], t, 25, 'stativ', 2), t); post(S, t); }],
      /* 13 Lavt og vidt: regnet står i lufta, steinen løftes, han letter. */
      [q(17.55), (S, u, a, t) => { setCam(S, dcam([-8.1, 0.45, 5.5, 0, 2.7, 0, 46], t, 27, 'stativ', 2), t); post(S, t); }],
      /* 14 Bak treneren: alt dras mot ham. Slaget. Kameraet står. */
      [q(19.9), (S, u, a, t) => { setCam(S, dcam([LEDGE[0] + 2.6, LEDGE[1] + 1.7, LEDGE[2] + 7.4, 0.2, 3.0, 0, 44], t, 17, 'stativ'), t); S.post.sh = X.hk(S, t, Q.STRIKE, 1.4, 3.0, 'e', CC) + X.rk(S, 0.5 * (S.chg || 0), 2.4); post(S, t); }],
      /* 15 Lavt foran ham etter slaget: han har landet og står, vannet regner ned, og krystallene klinger ut i fargen hans. Kameraet står. */
      [Q.STRIKE + 1.36, (S, u, a, t) => { setCam(S, dcam([-2.5, 0.42, 5.0, 0.1, 1.72, 0, 38], t, 31, 'stativ'), t); post(S, t); }],
      /* 16 Kampens vinkel: han står. Navnet. */
      [Q.NAME - 0.08, (S, u, a, t) => { setCam(S, dcam(BC.slice(), t, 29, 'stativ'), t); post(S, t); }]
    ];
    /* klippet velges på kampsang-utgavens klokke (tb), så begge utgavene bruker de samme bildene */
    const shotAt = (S, t) => { const tb = warp(t); let i = 0; for (let k = 0; k < SHOTS.length; k++) if (tb >= SHOTS[k][0] - 1e-6) i = k; S.shotI = i; const s0 = SHOTS[i][0], s1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : Q.LEN; SHOTS[i][1](S, c01((tb - s0) / max(1e-6, s1 - s0)), tb - s0, tb); lateFx(S, tb); };
    G3D.def('c3:150', { get len() { return Q.LEN + (FFM() ? FDL : 0); }, hold: 1, get R() { return unwarp(Q.STRIKE); }, get at() { return FFM() ? -(unwarp(Q.NAME) - 1.41) : -PRE; },
      get mus() { return FFM() ? { seq: [['Frenzied Flame Merchant Song', FT0, [unwarp(Q.NAME) - 1.0, unwarp(Q.NAME) + 0.4]]] } : {}; }, fig: 2, get models() { return hasBr() ? [MW, 'brendan'] : [MW]; }, edge: null,
      env: { rim: '#9ad8ff', glow: '#3a8fd8', fog: '#030710', glowH: 6, ink: '#0a0c18' }, make: (K, T) => build(K, T), act: (S, t, o) => act(S, warp(t), o), shots: [[0, (S, u, a, t) => shotAt(S, t)]] });
    /* ---------- Lydene: klipp av naturbiblioteket (pack/sfx/natur/mewtwo_*.mp3, work/raids3d/mewtwo/lyd/lyder.py). Hver lyd har en kilde i bildet. ---------- */
    /* FK: styrken på lydene i utgaven som spilles. Frenzied Flame er en ensom stemme (rundt 8 dB svakere enn kampsangen før basslaget), så lydene dempes der (FV, målt med
       lydspor.js: regnet lå 7 dB over stemmen), og låta høres gjennom dem. I kampsang-utgaven er FK 1, og alt er som før. */
    let FK = 1; const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v * FK, o), hasT = () => typeof tone === 'function';
    const tn = (f, a, d, v, ...r) => tone(f, a, d, v * FK, ...r), ns = (a, d, v, ...r) => noise(a, d, v * FK, ...r), sw = (f, a, d, v, ...r) => swell(f, a, d, v * FK, ...r), swN = (a, d, v, ...r) => swellN(a, d, v * FK, ...r);
    const FV = { mwcave: 0.56, mwplop: 0.7, mwpulse: 0.56, mwtick: 0.8, mweye: 0.7, mwring: 0.5, mwfall: 0.5, mwdrop: 0.5, mwrain: 0.3, mwthrow: 0.8, mwstop: 0.7, mwcrush: 0.63, mwclack: 0.8, mwfrz: 0.7, mwlift: 0.7, mwsug: 0.8, mwstrike: 0.63, mwafter: 0.63 };
    X.snd.mwcave = () => { pks('Mewtwo Cave', 0.5, { len: 15.5, fade: 3 }); return [6]; };                                           /* hula: drypp med ekko, før låta */
    X.snd.mwplop = () => { pks('Mewtwo Drip', 0.75, { rate: 0.55, len: 1.6, fade: 0.9 }); if (hasT()) tn(170, 0.02, 0.12, 0.04, 'sine', 80); return [14]; };   /* steinen i sjøen */
    X.snd.mwpulse = () => { pks('Mewtwo Under', 0.5, { off: 0.4, len: 2.4, fade: 1.4 }); if (hasT()) tn(46, 0, 1.3, 0.2, 'sine', 36); return [30, 200, 30]; };   /* første slag: pulsen i vannet */
    X.snd.mwtick = k => { pks('Mewtwo Glitter', 0.1 + 0.02 * (k || 0), { off: 0.47, rate: 1.2 + 0.06 * (k || 0), len: 0.22, fade: 0.2 }); return [6]; };          /* dråpene løftes */
    X.snd.mweye = () => { pks('Mewtwo Shimmer', 0.5, { off: 0.55, len: 2.2, fade: 1.6 }); if (hasT()) tn(110, 0, 0.9, 0.1, 'sine', 82); return [40, 30, 80]; };   /* øynene åpnes */
    X.snd.mwring = k => { k = k || 0; pks('Mewtwo Chime', 0.3 + 0.1 * k, { off: [0.05, 2.2, 4.4][k], rate: [0.7, 0.8, 0.9][k], len: 1.6, fade: 1.2 }); if (hasT()) tn(65 + 12 * k, 0, 0.5, 0.08, 'sine', 50); return [20 + 10 * k]; };   /* krystallene blusser */
    X.snd.mwfall = () => { pks('Mewtwo Wave', 0.85, { off: 0.3, len: 4.5, fade: 2.5 }); return [20, 200, 60]; };                      /* vannet slipper: anslaget 0,35 s etter, når massen treffer øya */
    X.snd.mwdrop = () => { pks('Mewtwo Drop', 0.6, { off: 0.2, len: 2.2, fade: 1.2 }); if (hasT()) { tn(70, 0, 0.9, 0.22, 'sine', 30); ns(0, 0.5, 0.14, 900, 90); } return [200, 40, 260]; };
    X.snd.mwrain = () => { pks('Mewtwo Rain', 0.5, { len: dur(Q.FALL + 0.9, FRZ), fade: 0.04 }); return [4]; };                            /* regnet etter fallet, til han stanser det */
    X.snd.mwthrow = () => { pks('Mewtwo Whoosh', 0.35, { off: 0.1, rate: 1.5, len: 0.78, fade: 0.04 }); return [10]; };                /* ballen */
    X.snd.mwstop = () => { pks('Mewtwo Hold', 0.6, { off: 0.08, rate: 0.9, len: 1.2, fade: 0.8 }); if (hasT()) tn(60, 0, 0.3, 0.12, 'sine', 45); return [60]; };   /* den stanser i lufta */
    X.snd.mwcrush = () => { pks('Mewtwo Crush', 0.75, { off: 0.12, rate: 1.15, len: 1.2, fade: 0.8 }); pks('Mewtwo Hold', 0.4, { off: 0.08, rate: 0.7, len: 0.5, fade: 0.3 });
      if (hasT()) { tn(140, 0, 0.14, 0.14, 'square', 60); ns(0, 0.08, 0.2, 3000, 800); } return [120, 30, 60]; };
    X.snd.mwclack = () => { if (hasT()) { tn(900, 0, 0.03, 0.03, 'square', 400); ns(0, 0.05, 0.06, 2600, 700); } return [10]; };   /* den knuste ballen treffer steinen */
    X.snd.mwfrz = () => { pks('Mewtwo Glitter', 0.3, { off: 0.47, rate: 0.6, len: 1.2, fade: 0.9 }); if (hasT()) tn(48, 0, 1.2, 0.12, 'sine', 40); return [30]; };   /* regnet stanser i lufta */
    X.snd.mwlift = () => { pks('Mewtwo Rocks', 0.25, { off: 0.1, rate: 0.8, len: 1.6, fade: 1.0 }); return [10, 40, 10]; };            /* steinen slipper bakken */
    X.snd.mwsug = () => { const d = dur(SUG, Q.HOLE); pks('Mewtwo Charge', 0.5, { at: 1.1, len: d - 1.1, fade: 0.03 }); if (hasT() && typeof swellN === 'function') { swN(0, d, 0.3, 120, 900); sw(40, 0, d, 0.16, 'sine', 62, 0.5); } return [10, 40, 10, 40, 20, 40, 30]; };   /* suget: stiger og kuttes i hullet */
    X.snd.mwstrike = () => { pks('Mewtwo Boom', 1.0, { len: 4.5, fade: 2.5 }); pks('Mewtwo Crash', 0.8, { off: 0.75, len: 3.5, fade: 2.0 }); pks('Mewtwo Chime', 0.35, { off: 6.2, rate: 0.6, len: 2.5, fade: 2 });
      if (hasT()) { tn(41, 0, 2.6, 0.26, 'sine', 30); tn(58, 0, 2.0, 0.18, 'sine', 43); tn(88, 0, 2.2, 0.22, 'sine', 64); tn(176, 0, 1.8, 0.2, 'triangle', 128); ns(0, 1.2, 0.22, 700, 120); } return [260, 40, 400, 60, 300]; };
    X.snd.mwafter = () => { pks('Mewtwo Rocks', 0.4, { off: 0.1, rate: 0.85, len: 3.5, fade: 2.0 }); pks('Mewtwo Rain', 0.4, { off: 3, len: 5.5, fade: 3 }); return [20, 60, 20]; };
    for (const k of Object.keys(FV)) { const f0 = X.snd[k]; X.snd[k] = (a, b) => { FK = FFM() ? FV[k] : 1; try { return f0(a, b); } finally { FK = 1; } }; }
    X.sfx.push('Mewtwo Cave', 'Mewtwo Drip', 'Mewtwo Under', 'Mewtwo Shimmer', 'Mewtwo Chime', 'Mewtwo Glitter', 'Mewtwo Wave', 'Mewtwo Crash', 'Mewtwo Rain', 'Mewtwo Whoosh', 'Mewtwo Hold', 'Mewtwo Crush', 'Mewtwo Charge', 'Mewtwo Boom', 'Mewtwo Drop', 'Mewtwo Rocks');
    const CUES = [[0.3, 'mwcave'], [Q.PEB - 0.07, 'mwplop'], [Q.H1 - 0.02, 'mwpulse']].concat([0, 1, 2, 3, 4, 5].map(k => [Q.TICK + 0.325 * k, 'mwtick', k]),
      [[Q.EYE - 0.05, 'mweye'], [Q.R1, 'mwring', 0], [Q.R2, 'mwring', 1], [Q.R3, 'mwring', 2], [Q.FALL - 0.05, 'mwfall'], [Q.FALL + 0.3, 'mwdrop'], [Q.FALL + 0.9, 'mwrain'], [BT0 - 0.02, 'mwthrow'], [Q.STOP, 'mwstop'],
        [Q.CRUSH, 'mwcrush'], [BDROP + 0.6, 'mwclack'], [FRZ, 'mwfrz'], [FRZ + 0.3, 'mwlift'], [SUG, 'mwsug'], [Q.STRIKE, 'mwstrike'], [Q.STRIKE + 0.02, 'cry'], [Q.STRIKE + 0.5, 'mwafter']]);
    const MSKIN = { bg: '#07060f', top: '#c9a8ff', bot: '#2a1c52', cap: '#b9a0e8', grad: ['#ffffff', '#d9c4ff', '#8f6ad8'], lv: '#e6dcff', ink: [8, 6, 18] };
    const grabF = (id, d) => { const f0 = C.film; let cap = null; C.film = (a, o) => { cap = o; return f0(a, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
    const FILM = grabF('c3:150', { spid: 150, skin: MSKIN, cues: CUES, roar: () => -99,
      back: () => { const g = C.g; g.fillStyle = '#010206'; g.fillRect(0, 0, 512, 384); return null; },
      look(S, t, P, p) { t = warp(t); const k = S.stk || 0; P.bloom = 0.2 + 0.3 * k; P.bloomT = 0.72 - 0.1 * k; P.grade = { con: 1.05, sat: 1.0 + 0.1 * k }; P.vig = 0.3; P.vigc = '#000208'; P.grain = 0.014; P.rgb = 2.2 * hit(t, Q.STRIKE, 0.2) * (t >= Q.STRIKE ? 1 : 0);
        const ry = t > Q.FALL + 0.6 ? 0.22 * sm3(seg(t, Q.FALL + 0.6, Q.FALL + 1.8)) * (1 - 0.8 * (S.chg || 0)) : 0.06; if (ry > 0.01) { const q0 = K.proj(0, 24, 0); if (q0.z < 1 && q0.y < 250) P.rays = { x: q0.x, y: max(q0.y, -60), a: ry, len: 0.55 }; } },
      over: (x, t, o) => { const a = warp(t) - Q.NAME; if (a < 0) return; X.plate(x, a, Object.assign({}, o, { name: 'Mewtwo', skin: MSKIN })); },
      fx(S, t, P, p) { t = warp(t); fx2d(S, t, P); const D = dbg(); if (D && D.fx) D.fx(S, t, P, C); } });
    if (FILM) { for (const k of ['len', 'R', 'at', 'mus']) Object.defineProperty(FILM, k, { get: () => G3D.info('c3:150')[k], configurable: true }); Object.defineProperty(FILM, 'cues', { get: () => FFM() ? CUES.map(c => [unwarp(c[0])].concat(c.slice(1))) : CUES, configurable: true }); }

    /* ---------- Raseriet ('c3:150p'): kampens vinkel. Han løfter alt i hula, drar det mot seg og slår en gang til (samme skuespill som slaget i introen, uten ballen og
       treneren, og med hula i kampens lys). Kort, kan hoppes over, og ender i kampen. ---------- */
    const P0T = q(18.2), PLEN = 5.3;
    G3D.def('c3:150p', { len: PLEN, hold: 0, R: Q.STRIKE - P0T, at: 0, mus: {}, fig: 2, models: [MW], edge: null, env: { rim: '#9ad8ff', glow: '#3a8fd8', fog: '#030710', glowH: 6, ink: '#0a0c18' },
      make: (K, T) => { const S = build(K, T); S.pf = 1; return S; }, act: (S, t, o) => act(S, P0T + t, o),
      shots: late((S, t) => lateFx(S, P0T + t))([[0, (S, u, a, t) => { const tt = P0T + t; setCam(S, dcam(BC.slice(), tt, 29, 'stativ'), tt); S.post.sh = X.hk(S, tt, Q.STRIKE, 1.4, 2.6, 'e', CC) + X.rk(S, 0.4 * (S.chg || 0), 2.4); S.post.fl = 0.9 * seg(t, PLEN - 0.25, PLEN); post(S, tt); }]]) });
    X.reg('c3:150p', { spid: 150, skin: MSKIN, swirl: 0, cues: [[SUG - P0T, 'mwsug'], [Q.STRIKE - P0T, 'mwstrike'], [Q.STRIKE - P0T + 0.02, 'cry']], roar: () => -99,
      back: () => { const g = C.g; g.fillStyle = '#010206'; g.fillRect(0, 0, 512, 384); return null; },
      look(S, t, P, p) { const k = S.stk || 0; P.bloom = 0.3 + 0.3 * k; P.bloomT = 0.66 - 0.06 * k; P.grade = { con: 1.05, sat: 1.0 + 0.1 * k }; P.vig = 0.4; P.vigc = '#000208'; P.grain = 0.014; },
      fx(S, t, P, p) { fx2d(S, P0T + t, P); } });

    /* ---------- Arenaen i kampen ('c3:150a'): hula slik Shadow Mewtwos film starter (samme geometri, lys og kamera som BCAM), så KO-et går rett over i den filmen.
       Stedet slår til: krystallene og sjøen blusser i hans farge. Raseriet: lyset blir lavendel, og steinene han har løftet, blir hengende rundt øya (langsomt, spredt i høyden).
       Uten 3D: et enkelt bilde i 2D. ---------- */
    const AFOE = [350, 210];   /* der øyas midte ligger i bildet fra BCAM (regnet ut; verktøykassa retter siktet inn mot dette punktet, så kameraet blir stående) */
    if (typeof ARENA !== 'undefined') ARENA.def(150, { yh: 208, use: [], pose: { cz: 1, k: 1, km: 1.9 },
      scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#03060c'); gr.addColorStop(0.5, '#071626'); gr.addColorStop(1, '#0c2a40'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
        C.blob(350, 215, 170, '#9fd8ff', 0.2, 1, 0.3); C.blob(350, 60, 60, '#9fd8ff', 0.1, 1); for (let i = 0; i < 12; i++) C.blob(30 + 42 * i + 20 * rnd(i, 3), 150 + 40 * rnd(i, 4), 5 + 8 * rnd(i, 5), '#3ab0ff', 0.35, 1, 1.8); },
      ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.3, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Psystrike']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
    X.arena(150, { home: [0, 0, 0], foe: AFOE.slice(), me: [190, 372], models: [], edge: null, env: { rim: '#9ad8ff', glow: '#3a8fd8', fog: '#030710', glowH: 6 },
      cam: () => ({ fv: BC[6], cp: [BC[0], BC[1], BC[2]], kq: 0.012, tg: [BC[3], BC[4], BC[5]] }),
      place(K, T) { const S = build(K, T, 1); S.astn = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), S.cv.fl.material, 26); S.astn.frustumCulled = false; S.scene.add(S.astn); S.o3 = new T.Object3D(); return S; },
      dress(S, K, T, fig, m) { const g0 = K.ray(190, 372, 0); S.meG = [g0.x, 0, g0.z]; },
      state(S, t, o, st) { const { p2, fT, pk } = st, fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 3.2) : 0, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0;
        const pp = max(pk, p2); S.AO = { p2, pk: pp, zap, chg, fk }; act(S, Q.LEN + 4 + t, o);
        /* stedet slår til (zap) og raseriet (pk): lyset fra sjøen og krystallene tar fargen hans */
        const v = c01(0.55 * pp + zap + 0.2 * fk), c = S.cv; caveSet(S, t, { mode: 0, cold: 0, dark: 0.25 * chg + 0.1 * pp, up: 1 + 1.3 * zap + 0.25 * pp, upc: hexOf(mixC('#3a9ad8', '#9a86ee', v)), gl: 1 + 0.4 * zap, col: 0.15 * (1 - 0.5 * chg), emb: 0 });
        c.cr.material.uniforms.uB.value.setRGB(...mixC('#3ab0ff', '#b99aff', c01(0.7 * pp + zap)));
        /* etter raseriet: steinen han holder, henger rundt øya (aldri rett bak ham i bildet) */
        const m = S.astn, ob = S.o3; m.visible = pp > 0.02; if (m.visible) { for (let i = 0; i < 26; i++) { const a = rnd(i, 901) * TAU + 0.05 * t * (i % 2 ? 1 : -1), r = 4.5 + 6 * rnd(i, 902); let x = cos(a) * r, z = sin(a) * r - 1.5; const y = (0.8 + 4.6 * rnd(i, 903)) * pp + 0.2 * sin(t * (0.4 + 0.3 * rnd(i, 904)) + i), s = (0.12 + 0.3 * rnd(i, 905) * rnd(i, 906)) * pp;
            if (abs(x) < 2.0 && z < 1.5) x += x < 0 ? -2.4 : 2.4; ob.position.set(x, y, z); ob.rotation.set(t * 0.13 + i, t * 0.09 + i * 2.1, i * 0.7); ob.scale.setScalar(max(s, 1e-5)); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); } m.instanceMatrix.needsUpdate = true; } },
      scene(As, S3, sn, p) { const P = p.P, A = S3.AO || { p2: 0, pk: 0, zap: 0, chg: 0, fk: 0 }, v = c01(0.6 * A.pk + A.zap), pw = C.blend('#3a9ad8', '#a98cf0', v), kant = C.blend('#bfe6ff', '#d6c4ff', v);
        /* lyset på figurene: lyssøylen ovenfra og sjøens gjenskinn nedenfra; han står i lyssøylen, din Pokémon i kanten av den */
        C.lightSet({ amb: C.blend('#aebfd6', '#e6dcff', 0.5 * A.zap), sat: 0.96, lift: '#04070e', lights: [{ col: pw, a: 0.26 + 0.3 * A.zap + 0.2 * A.fk, h: 0.35 }, { col: '#dff0ff', a: 0.3, h: 0.8, top: 1 }], rim: [{ col: kant, dx: 0.2, dy: 1, a: 0.85 }, { col: pw, dx: -1, dy: 0.2, a: 0.3 + 0.3 * A.p2 }],
          me: { amb: C.blend('#9fb0c8', '#e0d6ff', 0.5 * A.zap), sat: 1, lights: [{ col: pw, a: 0.22 + 0.3 * A.zap, h: 0.4 }, { col: '#cfe6ff', a: 0.18, h: 0.75, top: 1 }], rim: [{ col: kant, dx: 0.7, dy: -1, a: 0.5 + 0.4 * A.zap }] } });
        C.contact(As.foe[0], As.foe[1] + 2, 60 * As.fk, { a: 0.6, col: '#000000', sy: 0.2 }); C.contact(As.me[0], As.me[1] - 3, 64 * As.mk, { a: 0.55, col: '#000000', sy: 0.2 });
        if (A.zap > 0.05 && (P.shock || (P.shock = [])).length < 4) P.shock.push({ x: As.foe[0], y: As.foe[1] - 40, r: 20 + 500 * (1 - A.zap), w: 40, a: 16 * A.zap });
        P.bloom = 0.3 + 0.25 * A.zap + 0.1 * A.fk; P.bloomT = 0.66; P.grade = { con: 1.05, sat: 1.0 + 0.08 * v }; P.vig = 0.4; P.vigc = '#000208'; P.grain = 0.014; if (A.zap > 0.5) P.sh = (P.sh || 0) + 1.6 * A.zap; } });
  }
  /* <<< MEWTWO 4.6 */
})();