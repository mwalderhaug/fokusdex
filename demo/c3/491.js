'use strict';
/* Fokusdex – Darkrai i 3D (steg 3.3, bygget av Fable 1.12 fra skisse 4b «I mørket»). Hentes av G3C.load(491).
   'c3:491'  introen på Born Sinister (filmens egen låt, filmens tid = låtas tid): du leser i senga 22:30 og sovner, våkner 03:07 og kan ikke bevege deg, døra går opp
             litt mer for hvert blunk (blunkene ligger på låtas dobbeltslag: lukk på det første, åpne på det andre), en skygge uten kropp kryper opp over dyna, han står
             i døra, i hjørnet, ved senga, i fotenden, over deg; øynene åpnes ikke (45,17); du våkner (49,80), lyset er på og ingen er der; blekket synker ned ovenfra,
             lyset går, og på smellet 53,18 står han helt inntil med døra slått opp bak seg (filmens eneste hoppskrekk). Navnet 54,58, og rommet løses opp i blekk og død skog.
   Alltid POV (kameraet er øynene dine), ingen kropp av spilleren i bildet, ingen partner. Rekkefølgen og ordene til Jazz: work/raids3d/darkrai/til_fable.md.
   Det som er bygget, reglene fra researchen og det som er åpent: work/raids3d/darkrai/fable.md.
   1 enhet = 1 m. Gulvet er y = 0 og madrassen 0,55. Øynene dine står i (0, ~1, 0) og ser mot −z; veggen med døra står i z = −4,4, gangen bak den.
   NØKLENE i G3D.alt[491] (det nye er standard; ordet gir det låste fra skissen for den delen):
     gusett   toppen og bunnen av ham er aldri i bildet (skissens «det usette er verst»); ny: første bilde av ham er hele silhuetten i døra (KORT §3)
     gblunk   alt flytter seg bare bak blunkene; ny: skyggen uten kropp kryper opp over dyna med åpne øyne, og han blir stående som et hull i lyst støv
              (det ekspanderende hullet, mork_energi.md 4)
     gmyk     vendingen ved senga er myk; ny: hodet vris mot deg i rykk, som om bilder mangler (svevende.md 29: bevegelse som nesten er mulig)
     gskygge  ingen skygge fra ham i dørlyset og lysstøvet (motorens gamle lys uten omriss fra lyset)
   Etter Fable (Opus 1.12, oppdrag_darkrai_opus.md; work/raids3d/darkrai/opus.md): fjærer og bevegelse med en grunn. Det gamle bak ordet:
     gblikk   kameraet med Fable sine nøkler (stopp til stopp); ny: øynene leder mot et mål og hodet følger med en fjær, rykket 14,7 er ett kast med overskudd,
              øynene i lammelsen hopper mot det som er nytt, og du ser deg om i rommet når du våkner
     gbok     boka på nøkler; ny: hendene holder den med små rettelser, og den faller fritt med tyngden og snurrer når hendene slipper i rykket
     glokk    lokkene; ny: gjespet og glippet med tunge lokk (sakte ned, rykk opp), og de rører seg når lyset i gangen tennes
     gdor     døra hopper mellom faste vinkler bak blunkene; ny: det siste stykket går idet øynene åpnes, med treghet og et lite etterslag
     gliv     kroppen står stille og håret, flikene og halen er sinuser; ny: roten puster i en ellipse og det som henger, er kjeder med fjærer (X.chain)
     gsmell   smellet stiger som en eksponentialkurve; ny: en fjær med oppspill, og hodet og brystet leder
   Skumlere fra døra åpnes (oppdrag 2), det gamle bak ordet:
     gpendel  pæra i gangen henger stille; ny: han strøk forbi den, og den svinger (0,35 Hz), mer jo nærmere han er, så lyskilen og skyggen hans gynger over dyna
     gflimmer lyset står; ny: før han flytter seg, dør lyset i gangen et øyeblikk, og bare øyet hans synes i mørket
     gdyne    dyna ligger; ny: mens han er borte (37,5), er den dratt mot fotenden, og den glir videre mens du ser på
     gklokke  klokka står; ny: kolonet blinker som på en ekte klokke, og slutter når han er i rommet (tiden står)
     gplass   Fable sine plasser og bøyen; ny: hodet og kragen står mot noe lyst (vinduet bak ham i hjørnet, døra bak ham ved senga og i fotenden), og over deg
              bøyer han seg virkelig fram (Fable sin «bøy» la ham bakover)
   Mer hoppskrekk (oppdrag 3; fortsatt bare én), det gamle bak ordet:
     gnaer    0,86 m fra linsa; ny: han kommer opp 0,72 m unna, trekker seg et øyeblikk tilbake (oppspillet) og kaster seg mot linsa til 0,5 m, og flikene slår ut
     glette   svart i 0,78 s før smellet; ny: lampa blaffer på i 0,2 s og rommet er tomt (den falske lettelsen), så svart, så ham
     gspark   sparket 2,4 og linsa 7 %; ny: et hardt slag i bildet, linsa 12 %, og hodet ditt kastes bakover i puta (og står der mens han kommer nærmere)
     gsug     smellet kommer rett inn; ny: et sug som svulmer i mørket og stopper 0,06 s før smellet (stillhet, så smellet)
   Live: &gammel=<ord>; verktøyene: PRE='G3D.alt={491:"<ord>"}'. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K, kf = K.kf || C.kf;
  const altv = () => String((G3D.alt && G3D.alt[491]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('gammel') || ord('g' + w);
  /* Runde 2 (Fable max 11.12, etter gjennomgangen 10.12 og Jazz: «Gjør alt bedre, og mer "epic" og tøft. Spesielt grafikk»): det nye er standard, og ordet gir utgaven
     før runden for den delen. 'gr2' = hele filmen slik den var før runde 2 (til videoen forrige over ny); 'gammel' tar også med seg disse.
       gholdning  kappen (skuldrene dreid ned, så flikene og armene henger rundt kroppen); ny: holdningen fra spillene: flikene ut og opp som revne vinger, armene tynne
                  med klør, midjen synlig, og hver tilstand har noe han gjør (folder seg ut i døra, legger hånda på dyna før den dras, lukker flikene rundt deg)
       ggang      døra som en helhvit firkant; ny: gangen har dybde (tapet, brystpanel, en mørk døråpning innerst, pæra på en snor), og pæra, døra og han står på rekke
       gform      en svart masse med løse streker; ny: en kald kant langs omrisset, fanen som slipper lyset gjennom, røyk som eter lyset rundt ham, og gjenskinn fra dyna
       ggate      gatelyset traff bare veggen; ny: det faller ned over fotenden, der hånda hans tar dyna, der dyna dras, og der han står med blekket
       gdyne2     dyna som klumper av støy; ny: stoff med bein under, folder, vattering og sømmer (blekket løper langs sømmene)
       giris      øyet som en flat cyan flate; ny: iris med dybde og en pupill som trekker seg sammen når lyset treffer i smellet
       gblekk     blekket ovenfra som streker i 2D oppå bildet; ny: dråper som synker i rommet som blekk i vann (klokke, rullet kant, kort stilk), i tre dybder
       glyd1      (også glyd2) lydsporet før runde 2; ny: ni lyder fra Epidemic til de nye øyeblikkene (flikene, flimmeret, hånda på dyna, blekket, suget, lampa, tonen når
                  han står der, skogen). Bare lyd: bildet er likt med og uten */
  const GN = w => ord('gammel') || ord('gr2') || ord('g' + w);
  /* Etter kontrollen 11.12. Jazz godkjente runde 2 14.12 («Darkrai er godkjent») fra videoen FØR disse to rettingene, så det godkjente er standard, og her gir ordet det nye:
       karm    armene 30–45° ut fra kroppen i ro, og ingen hånd mot ansiktet ditt over deg (bevegelseskortet, rettet av Opus 10.12: det som står ut over spilleren, er fliken)
       kkrage  gatelyset og gjenskinnet tar fargen av det røde, så kragen er rød bare i smellet (kontrollen 11.12) */
  const KN = w => ord('k' + w);
  /* Lydsporet: de nye lydene fra runde 2 er standard (Jazz 14.12 godkjente bildet, ikke de gamle lydene, og vil ikke ha lyse pling). Lydsporet fra før ligger bak
     glyd1 (glyd2 er samme ord fra første utgave, og gr2 og gammel tar det også med seg). */
  const GL = () => GN('lyd2') || ord('glyd1');
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };

  /* ---------- Tidene i Born Sinister (målt 22.11, work/raids3d/darkrai/laata_kart_born_sinister.json) ---------- */
  const PAR = [[21.23, 21.53], [23.63, 23.90], [26.56, 26.93], [28.85, 29.22], [31.97, 32.14], [34.19, 34.58], [37.19, 37.53], [39.63, 39.83], [42.52, 42.93]];
  const Q = { opp: 5.3, gjesp: 9.5, glipp: 13.05, glott: 14.17, rykk: 14.7, lampe: 17.2, sovn: 18.2, bytte: 18.8, vaakn: 19.9, lukk: 44.86, slag: 45.17, aapne: 49.8, tone: 51.5, blunk: 52.4,
    smellA: 53.18, get smell() { return GM('naer') ? 53.18 : 53.15; }, brol: 53.28,   /* smellA: låtas slag (53,175 målt); smell: bildets (ett bilde før lyden) */ navn: 54.58, hold: 55.9, pust: 57.4, kamp: 62.34 };
  const LEN = Q.hold, END = Q.kamp;
  /* Tilstanden mellom blunkene: 0 = våknet (19,9), 1–9 = etter hvert par. Alt som flytter seg, gjør det mens øynene er lukket (midt i paret). */
  const stAt = t => { let n = 0; for (let i = 0; i < PAR.length; i++) if (t >= (PAR[i][0] + PAR[i][1]) / 2) n = i + 1; return n; };
  const stT0 = n => n ? PAR[n - 1][1] : Q.vaakn, stT1 = n => n < PAR.length ? PAR[n][0] : Q.lukk;
  /* Øyelokkene (0 åpne, 1 lukket) */
  /* Etter Fable (glokk): tunge lokk i gjespet og glippet (sakte ned over et sekund, rykk opp på en tidel), og når lyset i gangen tennes (17,75) rykker de opp et øyeblikk
     før søvnen tar deg. Nøklene: [tid, verdi, 'n' = sakte (sm5), 'o' = rykk (eo)]. */
  const LK = [[9.35, 0], [10.45, 0.64, 'n'], [10.92, 0.56, 'n'], [11.06, 0.05, 'o'], [12.85, 0.08, 'n'], [13.52, 0.6, 'n'], [13.64, 0.22, 'o'], [14.48, 0.87, 'n'], [Q.rykk, 0.91, 'n'],
    [Q.rykk + 0.1, 0, 'o'], [16.6, 0.04, 'n'], [17.58, 0.5, 'n'], [17.8, 0.3, 'o'], [Q.sovn + 0.05, 1, 'n']];
  const lokk = t => {
    if (t < 1.5) return 1 - eo(seg(t, 0.2, 1.5));
    if (t < Q.sovn + 0.2) return GM('lokk') ? kf(t, [[9.4, 0], [10.3, 0.6, io], [10.9, 0.52], [11.7, 0.06, io], [12.9, 0.1], [13.9, 0.74, io], [Q.rykk - 0.04, 0.8], [Q.rykk + 0.12, 0, eo], [16.4, 0.04], [Q.lampe, 0.3, io], [Q.sovn, 1, io]])
      : kf(t, LK.map(q => [q[0], q[1], q[2] === 'o' ? eo : sm5]));
    if (t < Q.vaakn) return 1;
    if (t < Q.vaakn + 0.5) return 1 - eo(seg(t, Q.vaakn, Q.vaakn + 0.38));
    for (const [a, b] of PAR) if (t >= a - 0.13 && t < b + 0.24) return t < a ? io(seg(t, a - 0.13, a)) : t < b ? 1 : 1 - eo(seg(t, b, b + 0.24));
    if (t >= Q.lukk - 0.13 && t < Q.aapne) return t < Q.lukk ? io(seg(t, Q.lukk - 0.13, Q.lukk)) : 1;
    if (t >= Q.aapne && t < Q.aapne + 0.6) return 1 - eo(seg(t, Q.aapne, Q.aapne + 0.45));
    return 0; };
  /* Når øynene sist åpnet seg (øynene venner seg til mørket: nesten svart rett etter et blunk, så kommer rommet fram) */
  const sistAapnet = t => { let a = 0; if (t >= Q.vaakn) a = Q.vaakn; for (const p of PAR) if (t >= p[1]) a = p[1]; if (t >= Q.aapne) a = Q.aapne; return a; };

  /* ---------- Målene ---------- */
  const ZW = -4.4, XL = -2.3, XR = 2.3, YC = 2.5, ZB = 0.9, ZH = -9.6;
  const DOOR = { x0: -0.95, x1: -0.05, top: 2.05 }, DW = DOOR.x1 - DOOR.x0;
  const HALL = [-0.5, 2.3, -8.0], LAMP = [1.25, 1.5, 0.35];
  /* ggang: pæra henger på linja fra øynene dine gjennom dørens midte (x = 0,1136 · z), så han, døra og lyset står på rekke: han dekker pæra, lyskilen ligger midt over
     senga, og skyggen hans faller på deg. Før hang den 0,4 m til siden for linja, og han sto skjevt i åpningen. */
  const HALLN = [-0.91, 2.3, -8.0], hallB = () => GN('gang') ? HALL : HALLN;
  const BED = { x: 0.83, top: 0.55, z0: -2.0, z1: 0.5 };
  const WIN = { x0: 0.85, x1: 1.85, y0: 1.02, y1: 2.0 }, CLK = [1.22, 0.93, ZW + 0.28];
  const DH = 1.98, SVEV = 0.3;   /* høyden til toppen av hodet hans (uten håret), når han står: han er høyere enn deg, og håret når over dørkarmen */

  /* ---------- Rommets lys (lineært, så tonekart og gamma): gangens lys gjennom døråpningen (med dørbladet og omrisset hans i veien), leselampa, gatelyset i hjørnet ---------- */
  const LYS = `uniform vec3 uHp, uHc, uLp, uLc, uAmbT, uAmbB, uPd, uPc, uLiftC; uniform vec4 uDoor, uLeaf, uShP, uPw; uniform sampler2D tSh; uniform mat4 uSM; uniform float uExp, uHaze, uLift, uPx, uDiss;
uniform vec4 uHallW, uSilK; uniform vec3 uSilC; uniform sampler2D tSil; uniform float uPs;
float gapK(vec3 w){
  if (w.z <= uDoor.w + .001) return 1.;
  vec3 d = uHp - w; float s = (uDoor.w - w.z) / d.z; vec3 q = w + d * s; float m = .008 + .016 * (w.z - uDoor.w);
  float a = smoothstep(uDoor.x - m, uDoor.x + m, q.x) * (1. - smoothstep(uDoor.y - m, uDoor.y + m, q.x)) * (1. - smoothstep(uDoor.z - m, uDoor.z + m, q.y)) * step(0., q.y);
  if (a > 0. && uLeaf.w > .5) { float ca = cos(uLeaf.y), sa = sin(uLeaf.y); vec2 n = vec2(-sa, ca), hp = vec2(uLeaf.x, uDoor.w); float den = dot(n, d.xz);
    if (abs(den) > 1e-5) { float u = dot(n, hp - w.xz) / den; if (u > 0. && u < 1.) { vec3 Xp = w + d * u; float l = dot(Xp.xz - hp, vec2(ca, sa));
      a *= 1. - step(0., l) * (1. - smoothstep(uLeaf.z - m, uLeaf.z + m, l)) * (1. - smoothstep(uDoor.z - m, uDoor.z + m, Xp.y)); } } }
  return a; }
float fsh(vec3 w){
  if (uShP.y < .5) return 1.; float d = distance(w, uHp); if (d < uShP.x) return 1.;
  vec4 q = uSM * vec4(w, 1.); if (q.w <= 0.) return 1.; vec2 p = q.xy / q.w * .5 + .5;
  float r = uShP.z * (d - uShP.x) / d + .0025, s = 0.;
  for (int i = 0; i < 8; i++) { float fi = float(i), a = fi * 2.39996; vec2 pp = p + vec2(cos(a), sin(a)) * sqrt((fi + .5) / 8.) * r;
    s += (pp.x < 0. || pp.x > 1. || pp.y < 0. || pp.y > 1.) ? 0. : step(.5, texture2D(tSh, pp).a); }
  return 1. - s / 8. * smoothstep(uShP.x, uShP.x + .3, d); }
float fsh1(vec3 w){
  if (uShP.y < .5) return 1.; float d = distance(w, uHp); if (d < uShP.x + .15) return 1.;
  vec4 q = uSM * vec4(w, 1.); if (q.w <= 0.) return 1.; vec2 p = q.xy / q.w * .5 + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.;
  return 1. - step(.5, texture2D(tSh, p).a); }
/* Lysstøvet: lyset fra gangen som lufta sprer mot øyet, samlet langs synsstrålen. Det han dekker, blir et hull i det. */
float beamK(vec3 w){ if (uHaze <= 0.) return 0.; vec3 ro = cameraPosition, rd = w - ro; float L = length(rd), s = 0., j = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
  for (int i = 0; i < 10; i++) { vec3 p = ro + rd * ((float(i) + j) / 10.); float dl = distance(p, uHp), k = gapK(p) * fsh1(p) / (1. + .09 * dl * dl);
    if (uHallW.x > 0.) k *= (p.z < uDoor.w ? uHallW.z : 1.) * (1. + uHallW.w * (vn3(p * vec3(1.7, 2.6, 1.7) + vec3(uTime * .02, -uTime * .035, uTime * .015)) - .5));
    s += k; }
  float ph = pow(max(dot(rd / L, normalize(uHp - ro)), 0.), 4.); return s / 10. * L * mix(.45, 1.7, ph); }
vec3 belys(vec3 alb, vec3 N, vec3 w, float ao){
  vec3 Lh = uHp - w; float dh = length(Lh); Lh /= dh; vec3 hall = uHc * max(dot(N, Lh), 0.) * gapK(w) * fsh(w) / (1. + .09 * dh * dh);
  if (uHallW.x > 0. && w.z < uDoor.w - .02) hall = uHc * uHallW.x * (max(dot(N, Lh), 0.) * .9 + .1) * fsh(w) / (uHallW.y + dh * dh);
  vec3 Ll = uLp - w; float dl = length(Ll); Ll /= dl; vec3 lamp = uLc * (max(dot(N, Ll), 0.) * .9 + .1) / (1. + .5 * dl * dl);
  vec3 amb = mix(uAmbB, uAmbT, N.y * .5 + .5) * ao;
  float pt = (uPx - w.x) / max(-uPd.x, 1e-3); vec3 o = w - uPd * pt; float mz = .012 + .01 * pt;
  float pk = smoothstep(uPw.x - mz, uPw.x + mz, o.z) * (1. - smoothstep(uPw.y - mz, uPw.y + mz, o.z)) * smoothstep(uPw.z - mz, uPw.z + mz, o.y) * (1. - smoothstep(uPw.w - mz, uPw.w + mz, o.y));
  pk *= smoothstep(.02, .02 + mz, abs(o.z - .5 * (uPw.x + uPw.y))) * smoothstep(.02, .02 + mz, abs(o.y - .5 * (uPw.z + uPw.w)));
  vec3 pat = uPc * pk * max(dot(N, -normalize(uPd)), 0.);
  return alb * (amb + hall + lamp + pat); }
/* Røyken langs omrisset hans (gform): omrisset er tegnet til et eget lerret fra filmens kamera (tSil). Rundt det ligger tung røyk i tråder som stiger og driver: mot noe
   lyst eter den av lyset (mørke tråder inn over døra og lyskilen), og mot noe mørkt lyser den svakt der lyset fra gangen når den (en kald krans som tegner hodet,
   kragen, skuldrene og armene). Det som står nærmere enn ham, får ingen røyk bak seg. uSilK = (styrken mot lyst, styrken mot mørkt, radien i piksler, avstanden til ham). */
vec3 silSmoke(vec3 c, vec3 w){
  if (distance(w, cameraPosition) < uSilK.w - .45) return c;
  vec2 uv = gl_FragCoord.xy / (vec2(512., 384.) * uPs), px = uSilK.z / vec2(512., 384.); float m = 0., j = h21(gl_FragCoord.xy + 1.7) * 1.05;
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + j; vec2 o = vec2(cos(a), sin(a)) * px; m += step(.5, texture2D(tSil, uv + o).a) * .55 + step(.5, texture2D(tSil, uv + o * 2.7).a) * .45; }
  m /= 6.; if (m <= 0.) return c;
  vec2 q = gl_FragCoord.xy / uPs; float n = fbm(q * vec2(.034, .02) + vec2(uTime * .05, uTime * .17)), n2 = vn(q * .085 + vec2(-uTime * .09, uTime * .31));
  float dens = smoothstep(.02, .8, m * (.3 + 1.7 * n * n2 + .45 * n));
  vec3 P = cameraPosition + normalize(w - cameraPosition) * uSilK.w; float dl = distance(P, uHp), lk = gapK(P) / (1. + .09 * dl * dl);
  vec3 sc = uSilC * (.3 + 3.2 * lk);
  return mix(c, sc, dens * (dot(c, vec3(.3333)) > dot(sc, vec3(.3333)) ? uSilK.x : uSilK.y)); }
vec3 ferdig(vec3 c, vec3 w){
  c += uHc * beamK(w) * uHaze; c = max(c * uExp, 0.); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += uLiftC * uLift * (1. - c);
  if (uSilK.x + uSilK.y > 0.) c = silSmoke(c, w);
  return c + (h21(gl_FragCoord.xy + 3.1) + h21(gl_FragCoord.xy + 7.7) - 1.) / 255.; }
float dissK(vec3 w){ return vn3(w * 1.25 + 3.) * .55 + vn3(w * 3.3) * .3 + vn3(w * 8.) * .15; }`;
  /* uKind: 0 pusset vegg · 1 tre (årer langs y) · 2 gulvbord langs z · 3 stoff · 4 lyser selv (uMap) · 5 bokside (uMap) · 6 byen i vinduet (uMap: r lysheten, g vinduets tall, b kaldt eller varmt) */
  const RF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
${LYS}
uniform vec3 uC, uC2; uniform float uKind, uEm, uLit, uKeep; uniform sampler2D uMap;
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float ke = -1.;
  if (uDiss > 0. && uKeep < .5) { ke = uDiss * 1.75 - dissK(vW + vec3(0., uTime * .22, 0.)) - .4 * smoothstep(-5., 1., vW.z) - .3 * smoothstep(2.6, 0., vW.y); if (ke > 0.) discard; }
  vec3 alb = pow(uC, vec3(2.2)), c; float ao = 1.;
  if (uKind < .5) { float n = fbm(vW.xy * 1.7 + vW.z * 1.3); alb *= .86 + .28 * n; ao = .55 + .45 * smoothstep(0., .9, min(min(vW.x - (${XL.toFixed(2)}), ${XR.toFixed(2)} - vW.x), min(vW.y, ${YC.toFixed(2)} - vW.y))); }
  else if (uKind < 1.5) { float g = fbm(vec2(vW.x * 26. + vW.z * 26., vW.y * 1.6)); alb = mix(alb, pow(uC2, vec3(2.2)), smoothstep(.35, .7, g)); }
  else if (uKind < 2.5) { float b = floor(vW.x / .14), g = fbm(vec2(vW.x * 30., vW.z * 1.3 + b * 7.)); alb = mix(alb, pow(uC2, vec3(2.2)), smoothstep(.3, .75, g)) * (.8 + .2 * h21(vec2(b, 3.))); alb *= smoothstep(0., .012, abs(fract(vW.x / .14) - .5) * .14 - .001) * .5 + .5; }
  else if (uKind < 3.5) { alb *= .9 + .1 * vn(vW.xz * 90.); }
  else if (uKind > 6.5) {   /* gangens vegger (ggang): tapet med svake striper over et brystpanel i mørkt tre med list, og en fotlist */
    float u = abs(N.x) > .5 ? vW.z : vW.x, n = fbm(vec2(u * 2.3, vW.y * 2.3) + 4.); alb *= (.86 + .2 * n) * (.93 + .07 * step(.5, fract(u / .16)));
    float pan = 1. - smoothstep(.98, 1., vW.y); vec3 wd = pow(uC2, vec3(2.2)) * (.9 + .2 * fbm(vec2(u * 30., vW.y * 1.7)));
    wd *= .6 + .4 * smoothstep(0., .018, abs(fract(u / .42) - .5) * .42 - .012) * smoothstep(0., .018, abs(vW.y - .5) - .36 + .0) ;
    alb = mix(alb, wd, pan); alb *= 1. - .55 * (1. - smoothstep(.0, .02, abs(vW.y - 1.01) - .028)) ; alb *= .55 + .45 * smoothstep(.1, .13, vW.y);
    ao = .5 + .5 * smoothstep(0., .8, min(vW.y, 2.75 - vW.y)); }
  if (uKind > 3.5 && uKind < 4.5) { c = pow(texture2D(uMap, vUv).rgb * uEm, vec3(2.2)) / max(uExp, .05) * .55 + belys(vec3(.02), N, vW, 1.); }
  else if (uKind > 5.5) { vec4 tx = texture2D(uMap, vUv); c = vec3(.5, .62, 1.) * tx.r * .5 * uEm + step(.004, tx.g) * step(tx.g, uLit) * mix(uC2, vec3(.75, .86, 1.), step(.6, tx.b)) * uEm; c = pow(c, vec3(2.2)) / max(uExp, .05) * .55 + belys(vec3(.02), N, vW, 1.); }
  else { if (uKind > 4.5 && uKind < 6.5) alb = pow(texture2D(uMap, vUv).rgb, vec3(2.2)) * .42; c = belys(alb, N, vW, ao) + alb * uEm;
    /* gulvbordene er blanke (ggang): pæra speiler seg som en lang stripe mot deg, brutt opp av bordene */
    if (uKind > 1.5 && uKind < 2.5 && uHallW.x > 0.) { vec3 Lh = normalize(uHp - vW), Vv = normalize(cameraPosition - vW), Nn = normalize(N + vec3(vn(vW.xz * vec2(46., 2.6)) - .5, 0., vn(vW.xz * vec2(2.6, 31.) + 5.) - .5) * .1); float dh = distance(uHp, vW);
      c += uHc * pow(max(dot(reflect(-Vv, Nn), Lh), 0.), 60.) * (vW.z < uDoor.w ? uHallW.x * 1.6 / (uHallW.y + dh * dh) : gapK(vW) * fsh(vW) * .2 / (1. + .09 * dh * dh)); } }
  c = ferdig(c, vW); if (uDiss > 0. && uKeep < .5) c *= 1. - smoothstep(-.16, -.02, ke);
  gl_FragColor = vec4(c, 1.); }`;
  /* Dyna: én flate med folder, regnet i hjørneskyggeren (høyden og normalen fra samme funksjon). uDent: søkk der noe tynger (x, z, dybde, radius). */
  /* Dyna som stoff (gdyne2, runde 2; gjennomgangen 10.12 punkt 2: «Dyna ser ut som sanddyner»). Før: klumper av støy. Nå (dh2):
     · den følger det som ligger under: to bein fra hoftene til føttene, knærne og føttene som topper, og brystet mot deg (kroppen din brukes, men vises ikke)
     · lange, myke folder på skrå ut fra beina og tverrfolder, i stoffets egne koordinater (de flytter seg med stoffet når det dras)
     · vattering i ruter på skrå (24 cm) med puter mellom sømmene; sømmen tegnes skarpt i pikselskyggeren (rille, skygge og en mørk tråd)
     · når den dras (uDrag): stramme folder i vifte ut fra der hånda hans tok tak ved fotenden
     Stoffet er lyst lin med dempede blå striper, et svakt skjær i kanten av foldene, og blekket løper først langs sømmene (uInk). uD2: 0 = dyna fra før. */
  const DH2 = `uniform float uD2;
vec2 qd(vec2 p){ return vec2(p.x + p.y, p.x - p.y) / .34; }
float seamD(vec2 p){ vec2 f = abs(fract(qd(p)) - .5); return .5 - max(f.x, f.y); }
float gs(vec2 d, vec2 r){ d /= r; return exp(-dot(d, d)); }
float dh2(vec2 p0){
  vec2 p = p0 + vec2(0., uDrag);
  float sp = smoothstep(-.3, -1.75, p0.y), lx = .17 + .05 * sp, al = smoothstep(-1.9, -1.62, p0.y) * (1. - .55 * smoothstep(-.7, -.1, p0.y));
  float lg = max(gs(vec2(p0.x + lx, 0.), vec2(.125, 1.)), gs(vec2(p0.x - lx - .01, 0.), vec2(.125, 1.)));
  float h = .05 + .078 * lg * al + .028 * gs(vec2(p0.x, 0.), vec2(.34, 1.)) * al;
  h += .034 * (gs(p0 - vec2(-.2, -1.02), vec2(.15, .26)) + gs(p0 - vec2(.21, -.96), vec2(.15, .26)));
  h += .064 * (gs(p0 - vec2(-.23, -1.74), vec2(.095, .11)) + gs(p0 - vec2(.25, -1.71), vec2(.095, .11)));
  h += (.1 + .014 * uBr) * smoothstep(-.95, .1, p0.y) * exp(-p0.x * p0.x / .3);
  float w1 = fbm(p * vec2(.9, 2.3) + 3.), w2 = fbm(p * vec2(2.5, .8) + 11.);
  h += .02 * sin(p.x * 5.2 + p.y * 2.3 + w1 * 6.) * (.35 + .65 * w2) + .011 * sin(p.y * 6.6 - p.x * 2.8 + w2 * 5.) + .012 * (w1 - .5);
  h += .013 * smoothstep(0., .5, seamD(p)) * (.7 + .3 * w2);
  if (uDrag > .001) { vec2 d = p0 - vec2(-.3, -2.02); float L = length(d), ang = atan(d.x, d.y);
    h += .016 * min(1., uDrag * 3.5) * sin(ang * 24. + w1 * 3.) * smoothstep(.12, .55, L) * (1. - smoothstep(1.2, 1.9, L)); }
  return h; }
`;
  const DV = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec4 uDent[2]; uniform float uBr, uDrag;
${K.GLSL.COMMON.split('uniform float uTime')[0]}
${DH2}
float dh(vec2 p0){
  if (uD2 > .5) { vec2 p = p0; float h = dh2(p0);
    h += .07 * uDrag * smoothstep(-1.2, -1.75, p0.y) * (1. - smoothstep(-1.85, -2.02, p0.y)); h -= .45 * smoothstep(.245 - uDrag - .16, .245 - uDrag, p0.y) * step(.001, uDrag);
    for (int i = 0; i < 2; i++) { vec2 d = p - uDent[i].xy; h -= uDent[i].z * exp(-dot(d, d) / (uDent[i].w * uDent[i].w)); }
    h -= smoothstep(${(BED.x - 0.03).toFixed(2)}, ${(BED.x + 0.16).toFixed(2)}, abs(p.x)) * .42 + smoothstep(${(-BED.z0 - 0.02).toFixed(2)}, ${(-BED.z0 + 0.14).toFixed(2)}, -p.y) * .3;
    return h; }
  vec2 p = p0 + vec2(0., uDrag);   /* dratt mot fotenden (gdyne): foldene flytter seg med stoffet */
  float h = .085 + .1 * (fbm(p * vec2(1.9, 1.15) + 7.) - .5) + .022 * sin(p.x * 8. + fbm(p * 2.1) * 7.) + .012 * sin(p.y * 13. + p.x * 3. + fbm(p * 3.3 + 2.) * 5.);
  h += .07 * uDrag * smoothstep(-1.2, -1.75, p0.y) * (1. - smoothstep(-1.85, -2.02, p0.y));   /* stoffet hoper seg opp mot fotenden */
  h -= .45 * smoothstep(.245 - uDrag - .16, .245 - uDrag, p0.y) * step(.001, uDrag);   /* kanten nær deg har flyttet seg */
  p = p0;
  h += .07 * exp(-p.x * p.x / .2) * smoothstep(-2.1, -1.1, p.y);
  h += (.1 + .014 * uBr) * smoothstep(-1.15, .1, p.y) * exp(-p.x * p.x / .34);
  for (int i = 0; i < 2; i++) { vec2 d = p - uDent[i].xy; h -= uDent[i].z * exp(-dot(d, d) / (uDent[i].w * uDent[i].w)); }
  h -= smoothstep(${(BED.x - 0.03).toFixed(2)}, ${(BED.x + 0.16).toFixed(2)}, abs(p.x)) * .42 + smoothstep(${(-BED.z0 - 0.02).toFixed(2)}, ${(-BED.z0 + 0.14).toFixed(2)}, -p.y) * .3;
  return h; }
void main(){ vUv = uv; vec2 p = position.xz + vec2(0., -.98); float e = .012, h = dh(p);
  vec4 w = modelMatrix * vec4(position.x, ${BED.top.toFixed(2)} + h, position.z, 1.); vO = vec3(p.x, h, p.y); vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * vec3(dh(p - vec2(e, 0.)) - dh(p + vec2(e, 0.)), 2. * e, dh(p - vec2(0., e)) - dh(p + vec2(0., e))));
  gl_Position = projectionMatrix * viewMatrix * w; }`;
  const DF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
${LYS}
uniform vec3 uC, uC2; uniform vec4 uInk; uniform float uDrag, uD2;
vec2 qd(vec2 p){ return vec2(p.x + p.y, p.x - p.y) / .34; }
void main(){ vec3 N = normalize(vN);
  if (uD2 > .5) { vec2 p = vec2(vW.x, vW.z + uDrag), q = qd(p), fq = fract(q) - .5, f = abs(fq); float d = .5 - max(f.x, f.y), cr = 1. - smoothstep(0., .075, d);
    /* sømmen: en rille (normalen vippes inn mot tråden), skygge i bunnen og en mørk tråd */
    vec2 gd = f.x > f.y ? vec2(1., 1.) * sign(fq.x) : vec2(1., -1.) * sign(fq.y); N = normalize(N + vec3(gd.x, 0., gd.y) * cr * .55);
    /* stoffet: lyst lin med dempede blå striper på tvers, vevd korn, og et svakt skjær der foldene vender bort */
    float st = smoothstep(.36, .4, abs(fract(p.x * 3.1 + .2) - .5)) * (.75 + .25 * smoothstep(.2, .3, abs(fract(p.x * 31.) - .5)));
    vec3 alb = mix(pow(vec3(.55, .545, .52), vec3(2.2)), pow(vec3(.27, .32, .43), vec3(2.2)), st * .85) * (.88 + .12 * vn(p * vec2(240., 90.))) * (.94 + .06 * vn(p * 23.));
    alb *= 1. - .45 * (1. - smoothstep(0., .014, d)); float ao = (.55 + .45 * smoothstep(-.03, .11, vO.y)) * (1. - .32 * cr);
    vec3 Vv = normalize(cameraPosition - vW); alb *= .8 * (1. + .35 * pow(1. - max(dot(N, Vv), 0.), 3.));
    /* blekket: løper først langs sømmene (et gitter av tynne årer foran fronten), så fyller det putene */
    float fr = uInk.x - vW.z - (fbm(vW.xz * vec2(5., 1.4) + 11.) - .5) * uInk.z - (vn(vW.xz * vec2(19., 5.)) - .5) * .12 + (1. - smoothstep(0., .05, d)) * .34 * (.5 + .5 * vn(p * 7.)), ik = smoothstep(0., .05, fr) * uInk.y;
    vec3 c = belys(mix(alb, vec3(.004, .005, .008), ik), N, vW, ao);
    c += uHc * ik * pow(max(dot(reflect(-Vv, N), normalize(uHp - vW)), 0.), 40.) * gapK(vW) * fsh(vW) * .5;
    gl_FragColor = vec4(ferdig(c, vW), 1.); return; }
  vec2 q = vW.xz + vec2(0., uDrag); float st = smoothstep(.42, .5, abs(fract(q.x * 2.2 + .25) - .5)) * .5 + smoothstep(.44, .5, abs(fract(q.y * 2.2) - .5)) * .5;
  vec3 alb = mix(pow(uC, vec3(2.2)), pow(uC2, vec3(2.2)), st) * (.9 + .1 * vn(vW.xz * 110.)); float ao = .6 + .4 * smoothstep(-.05, .12, vO.y);
  /* Blekket som kryper opp over dyna fra fotenden (uInk: fronten i z, styrken, fingrene): fronten går i fingre (støyen flytter kanten), og blekket er blankt og svart */
  float fr = uInk.x - vW.z - (fbm(vW.xz * vec2(5., 1.4) + 11.) - .5) * uInk.z - (vn(vW.xz * vec2(19., 5.)) - .5) * .12, ik = smoothstep(0., .05, fr) * uInk.y;
  vec3 c = belys(mix(alb, vec3(.004, .005, .008), ik), N, vW, ao);
  c += uHc * ik * pow(max(dot(reflect(normalize(vW - cameraPosition), N), normalize(uHp - vW)), 0.), 40.) * gapK(vW) * fsh(vW) * .5;
  gl_FragColor = vec4(ferdig(c, vW), 1.); }`;
  /* Støvet i lyset: små, lyse korn som bare synes der lyset fra gangen når dem (og ikke i skyggen hans): de lyse prikkene rundt det svarte hullet */
  const MV = `attribute vec4 aS; varying float vA; uniform float uTime, uPs; uniform vec3 uHp; uniform vec4 uDoor, uLeaf, uShP; uniform sampler2D tSh; uniform mat4 uSM; uniform float uMote;
float gap0(vec3 w){ vec3 d = uHp - w; float s = (uDoor.w - w.z) / d.z; vec3 q = w + d * s; float a = step(uDoor.x, q.x) * step(q.x, uDoor.y) * step(q.y, uDoor.z) * step(0., q.y);
  if (a > 0. && uLeaf.w > .5) { float ca = cos(uLeaf.y), sa = sin(uLeaf.y); vec2 n = vec2(-sa, ca), hp = vec2(uLeaf.x, uDoor.w); float den = dot(n, d.xz);
    if (abs(den) > 1e-5) { float u = dot(n, hp - w.xz) / den; if (u > 0. && u < 1.) { vec3 Xp = w + d * u; float l = dot(Xp.xz - hp, vec2(ca, sa)); if (l > 0. && l < uLeaf.z && Xp.y < uDoor.z) a = 0.; } } }
  return a; }
void main(){ vec3 p = position + vec3(sin(uTime * .21 + aS.x * 40.), sin(uTime * .13 + aS.x * 17.) * .6 - .02 * mod(uTime + aS.y * 50., 50.) * .0, cos(uTime * .17 + aS.x * 29.)) * .09;
  float a = gap0(p); if (a > 0. && uShP.y > .5) { float d = distance(p, uHp); if (d > uShP.x) { vec4 q = uSM * vec4(p, 1.); vec2 s = q.xy / q.w * .5 + .5; if (q.w > 0. && s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.) a *= 1. - step(.5, texture2D(tSh, s).a); } }
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float dl = distance(p, uHp);
  vA = a * uMote * (.5 + .5 * sin(uTime * (.6 + aS.z) + aS.x * 60.)) / (1. + .05 * dl * dl) * smoothstep(.7, 1.3, -mv.z);
  gl_PointSize = clamp(aS.w * 5.5 / max(-mv.z, .3), 1.5, 5.) * uPs; if (vA < .004) gl_Position = vec4(2., 2., 2., 1.); }`;
  const MF = `varying float vA; uniform vec3 uHc; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; gl_FragColor = vec4(uHc * vA * (1. - r) * (1. - r) * .035, 0.); }`;

  /* Blekket ovenfra som ringer i vann (gblekk, runde 2; gjennomgangen 10.12 punkt 4 og tillegget 4: «tråder med klumper, som ledninger»). Før: streker i 2D oppå bildet,
     som fulgte linsa når du så deg om. Nå henger blekket I rommet, på tre loddrette flater foran deg (1,1, 2,1 og 3,2 m), så det flytter seg riktig når hodet snur
     seg, og de nærmeste skyene er store og tett på. Hver sky er en dråpe i vann sett fra siden (mork_energi.md 35): en kort stilk, en tung klokke med kanten rullet opp
     og inn (virvelringen), som deler seg i to mindre som synker videre; vannet rører på det, og fra taket siver en ujevn kant ned. Det starter 0,9 s før (50,6), så
     det står lenger i lyset før lampa dør. uIk = (tiden siden start, flatens frø, lampa, styrken). */
  const INKF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
uniform vec4 uIk;
float plm(vec2 p, float R, float sd){
  float sx = p.x - (vn(vec2(p.y * 2.3 + sd, uTime * .25 + sd)) - .5) * .16 * smoothstep(0., .5, p.y), stem = (1. - smoothstep(.01 + .03 * R, .025 + .07 * R, abs(sx))) * step(0., p.y) * (1. - smoothstep(1.2 * R, 4.2 * R, p.y)) * (.55 + .45 * vn(vec2(p.y * 9. + sd, sd)));   /* kort stilk som løses opp */
  vec2 q = p / R; float cap = (1. - smoothstep(.72, 1.05, length(q * vec2(.82, 1.7) + vec2(0., .12)))) * smoothstep(.5, .12, q.y), lb = 0.;   /* klokka: bred og flat, som en manet */
  for (int s = -1; s <= 1; s += 2) { float l = length((q - vec2(float(s) * .86, .3)) * vec2(1.25, 1.)); lb = max(lb, (1. - smoothstep(.2, .36, l)) * (.45 + .55 * smoothstep(.03, .16, l))); }   /* kanten rullet opp og inn under klokka */
  return max(max(cap, lb), stem); }
void main(){
  float t = uIk.x; if (t <= 0. || uIk.w <= 0.) discard;
  vec2 w = vW.xy + (vec2(fbm(vW.xy * 2.6 + vec2(uIk.y, -uTime * .12)), fbm(vW.xy * 2.6 + vec2(5.2 + uIk.y, uTime * .1))) - .5) * .2; float d = 0.;
  for (int i = 0; i < 4; i++) { float fi = float(i) + uIk.y * 7.3, x0 = -1.9 + 3.8 * h21(vec2(fi, 1.3)), a = t - (.1 + .95 * h21(vec2(fi, 2.7))); if (a <= 0.) continue;
    float R = (.1 + .1 * h21(vec2(fi, 4.1))) * (.5 + .5 * min(a, 1.4)), v = .75 + .5 * h21(vec2(fi, 5.9)), yh = 2.5 - v * sqrt(a) * 1.05;
    d = max(d, plm(w - vec2(x0, yh), R, fi));
    float a2 = a - .75; if (a2 > 0.) for (int s = -1; s <= 1; s += 2) d = max(d, plm(w - vec2(x0 + float(s) * R * (.95 + .55 * a2), yh + .25 * R - v * .55 * sqrt(a2)), R * .52 * (.55 + .45 * min(a2 * 2., 1.)), fi + float(s) * 3.1)); }
  float al = smoothstep(.25, .62, d) * uIk.w; if (al < .004) discard;
  vec3 c = vec3(.004, .006, .012) + vec3(.06, .052, .044) * uIk.z * smoothstep(.28, .5, d) * (1. - smoothstep(.5, .85, d));
  gl_FragColor = vec4(c * al, al); }`;
  /* ---------- Teksturene, tegnet i kode ---------- */
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = (T, c, o) => { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.magFilter = (o && o.near) ? T.NearestFilter : T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  /* Byen i vinduet: himmelen og husene i fargen, og hvert vindu som lyser har sitt eget tall i alfa (de slukner etter tallet: uLit) */
  const cityTex = T => { const [c, g] = cvs(256, 256), im = g.createImageData(256, 256), e = im.data, px = (x, y, r, gg, b) => { if (x < 0 || y < 0 || x > 255 || y > 255) return; const i = (y * 256 + x) * 4; e[i] = r; e[i + 1] = gg; e[i + 2] = b; e[i + 3] = 255; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) px(x, y, 26 + floor(52 * y / 255), 0, 0);
    let x = 0, k = 0; while (x < 256) { const w = 22 + floor(rnd(k, 5) * 30), h = 60 + floor(rnd(k, 6) * 130), y0 = 256 - h, sh = 12 + floor(rnd(k, 7) * 10);
      for (let yy = y0; yy < 256; yy++) for (let xx = x; xx < min(256, x + w - 2); xx++) px(xx, yy, sh, 0, 0);
      for (let wy = y0 + 6; wy < 250; wy += 9) for (let wx = x + 4; wx < x + w - 7; wx += 7) if (rnd(wx * 3 + wy, k + 9) < 0.42) { const id = 1 + floor(rnd(wx + wy * 7, k + 3) * 253), cold = rnd(wx, wy + k) < 0.3 ? 255 : 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) px(wx + b, wy + a, sh, id, cold); }
      x += w; k++; }
    g.putImageData(im, 0, 0); return tex(T, c, { near: 1 }); };
  const clockTex = (T, s) => { const [c, g] = cvs(128, 48); g.fillStyle = '#050001'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#ff2a1c'; g.font = 'bold 40px ui-monospace,Menlo,Consolas,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 64, 26); return tex(T, c); };
  const pageTex = (T, left) => { const [c, g] = cvs(256, 360); g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#2a2420'; let y = 34;
    if (!left) { g.font = 'bold 15px Georgia,serif'; g.textAlign = 'center'; g.fillText('CHAPTER SEVEN', 128, 46); y = 74; }
    for (let i = 0; y < 330; i++, y += 11) { let x = 26; const end = rnd(i, left ? 31 : 37) < 0.14 ? 120 + 90 * rnd(i, 2) : 230; while (x < end) { const w = 8 + floor(rnd(i * 31 + x, left ? 3 : 4) * 22); g.fillRect(x, y, min(w, end - x), 2); x += w + 5; } }
    return tex(T, c); };

  /* ---------- Rommet ---------- */
  /* Lysets uniformer (felles for alle flater i rommet og på senga), lerretet til skyggen hans og kameraet i lyset */
  const ruMake = (T, S) => { const sh = K.rt(512, 512), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const RU = S.RU = { uHp: K.uv(V3(...HALL)), uHc: K.uv(V3(0, 0, 0)), uLp: K.uv(V3(...LAMP)), uLc: K.uv(V3(0, 0, 0)), uAmbT: K.uv(V3(0, 0, 0)), uAmbB: K.uv(V3(0, 0, 0)), uPd: K.uv(V3(-1, 0.06, -1.25)), uPc: K.uv(V3(0, 0, 0)), uLiftC: K.uv(V3(0.5, 0.66, 1)),
      uDoor: K.uv(V4(DOOR.x0, DOOR.x1, DOOR.top, ZW)), uLeaf: K.uv(V4(DOOR.x0, 0, DW, 1)), uShP: K.uv(V4(9, 0, 0.05, 0)), uPw: K.uv(V4(-0.75, 0.25, 0.95, 1.95)), tSh: K.uv(sh.texture), uSM: K.uv(new T.Matrix4()),
      uExp: K.uv(1), uHaze: K.uv(0), uLift: K.uv(0.012), uPx: K.uv(XR), uDiss: K.uv(0),
      uHallW: K.uv(V4(0, 0.6, 0.35, 0)), uSilK: K.uv(V4(0, 0, 5, 3)), uSilC: K.uv(V3(0.03, 0.04, 0.055)), tSil: K.uv(null) };
    S.sh = sh; S.lcam = new T.PerspectiveCamera(40, 1, 0.2, 30);
    /* omrisset hans sett fra filmens kamera (gform): til røyken rundt ham og kanten langs silhuetten */
    S.sil = K.rt(512, 384, { depthBuffer: true }); S.scam = new T.PerspectiveCamera(46, 512 / 384, 0.06, 500); S.tom = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); S.tom.needsUpdate = true; RU.tSil.value = S.tom; return RU; };
  const matOf = (T, RU) => (kind, c, c2, un, o) => K.shader(null, RF, Object.assign({ uKind: K.uv(kind), uC: K.uv(K.u3(c)), uC2: K.uv(K.u3(c2 || c)), uEm: K.uv(0), uLit: K.uv(1), uKeep: K.uv(0), uMap: K.uv(null) }, un || {}, RU), Object.assign({ side: T.DoubleSide }, o || {}));
  /* Senga: madrassen, rammen, fotenden og dyna. Den blir igjen når rommet løses opp, og er flåten din Pokémon står på i kampen. */
  const bedMake = (T, S, RU) => { const g = new T.Group(), mat = matOf(T, RU), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), box = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.frustumCulled = false; g.add(q); return q; };
    const woodB = mat(1, '#4a382c', '#2e221a', { uKeep: K.uv(1) }); box(BED.x * 2, 0.3, BED.z1 - BED.z0, mat(3, '#6d6a66', null, { uKeep: K.uv(1) }), 0, BED.top - 0.15, (BED.z0 + BED.z1) / 2); box(BED.x * 2 + 0.1, 0.56, 0.05, woodB, 0, 0.5, BED.z0 - 0.035);
    for (const x of [-BED.x - 0.02, BED.x + 0.02]) box(0.05, 0.22, BED.z1 - BED.z0, woodB, x, 0.3, (BED.z0 + BED.z1) / 2);
    const dg = new T.PlaneGeometry(2.1, 2.45, 120, 140).rotateX(-PI / 2), DU = S.DU = { uC: K.uv(K.u3('#8c93a2')), uC2: K.uv(K.u3('#6a7286')), uDent: K.uv([V4(0, 0, 0, 0.3), V4(0, 0, 0, 0.3)]), uBr: K.uv(0), uDrag: K.uv(0), uInk: K.uv(V4(-9, 0, 0.5, 0)), uD2: K.uv(1) };
    S.duvet = new T.Mesh(dg, K.shader(DV, DF, Object.assign(DU, RU))); S.duvet.position.set(0, 0, -0.98); S.duvet.frustumCulled = false; g.add(S.duvet); return g; };
  const room = (T, S) => {
    const g = new T.Group(), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), RU = ruMake(T, S);
    const mat = matOf(T, RU);
    const add = (m, x, y, z, rx, ry) => { m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; m.frustumCulled = false; g.add(m); return m; };
    const plane = (w, h, m) => new T.Mesh(new T.PlaneGeometry(w, h), m), box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
    const wall = mat(0, '#5d6470'), wood = mat(1, '#4a382c', '#2e221a'), wood2 = mat(1, '#3d3028', '#221913'), flr = mat(2, '#4f4034', '#33281f'), white = mat(0, '#8c8a84'), hallM = S.hallM = mat(0, '#a59c86', '#8d8a78');
    /* veggen med døra (tre flater rundt åpningen), sideveggene, taket, gulvet, veggen bak deg */
    add(plane(DOOR.x0 - XL, YC, wall), (DOOR.x0 + XL) / 2, YC / 2, ZW); add(plane(XR - DOOR.x1, YC, wall), (XR + DOOR.x1) / 2, YC / 2, ZW); add(plane(DW, YC - DOOR.top, wall), (DOOR.x0 + DOOR.x1) / 2, (YC + DOOR.top) / 2, ZW);
    add(plane(ZB - ZW + 0.3, YC + 0.3, wall), XL, YC / 2, (ZB + ZW) / 2, 0, PI / 2); add(plane(ZB - ZW + 0.3, YC + 0.3, wall), XR, YC / 2, (ZB + ZW) / 2, 0, -PI / 2);
    add(plane(XR - XL + 0.3, ZB - ZW + 0.3, white), 0, YC, (ZB + ZW) / 2, PI / 2); add(plane(XR - XL + 0.3, ZB - ZW + 0.3, flr), 0, 0, (ZB + ZW) / 2, -PI / 2);
    /* karmen, dørbladet (hengslet i x0, slår inn i rommet) og håndtaket */
    for (const x of [DOOR.x0 - 0.035, DOOR.x1 + 0.035]) add(box(0.07, DOOR.top + 0.07, 0.1, wood2), x, (DOOR.top + 0.07) / 2, ZW + 0.01);
    add(box(DW + 0.14, 0.07, 0.1, wood2), (DOOR.x0 + DOOR.x1) / 2, DOOR.top + 0.035, ZW + 0.01);
    const leaf = new T.Group(); leaf.position.set(DOOR.x0, 0, ZW); const lb = box(DW, DOOR.top, 0.045, wood); lb.position.set(DW / 2, DOOR.top / 2, 0.022); lb.frustumCulled = false; leaf.add(lb);
    const hd = box(0.12, 0.03, 0.06, mat(0, '#8a8f98')); hd.position.set(DW - 0.09, 1.02, 0.07); leaf.add(hd); g.add(leaf); S.leaf = leaf;
    /* gangen: veggen bak, gulvet, taket, og pæra som henger der */
    add(plane(5, 2.8, hallM), -0.5, 1.4, ZH); add(plane(5, ZW - ZH, flr), -0.5, 0, (ZW + ZH) / 2, -PI / 2); add(plane(5, ZW - ZH, white), -0.5, 2.75, (ZW + ZH) / 2, PI / 2);
    add(plane(ZW - ZH, 2.8, hallM), -2.6, 1.4, (ZW + ZH) / 2, 0, PI / 2); add(plane(ZW - ZH, 2.8, hallM), 1.6, 1.4, (ZW + ZH) / 2, 0, -PI / 2);
    S.bulb = add(new T.Mesh(new T.SphereGeometry(0.055, 12, 8), K.shader(null, `uniform vec3 uBc; void main(){ gl_FragColor = vec4(uBc, 1.); }`, { uBc: K.uv(V3(0, 0, 0)) })), HALL[0], HALL[1], HALL[2]);
    /* Gangen med dybde (ggang, runde 2; gjennomgangen 10.12 punkt 1: «Døra er en helhvit, flat firkant»): veggene med tapet og brystpanel (uKind 7), en mørk døråpning
       innerst (det er derfra han kommer), en løper mot døra di, og pæra på en snor med sokkel. Lyset på gangens flater har egen styrke og faller med avstanden fra pæra
       (uHallW), så veggen bak står i halvlys med en lys pøl rundt pæra i stedet for å brenne ut. */
    { const hx = S.hallX = new T.Group(), dark = mat(0, '#050506'), ram = mat(1, '#2a1f18', '#17100c'), rug = mat(3, '#4a1418'), rug2 = mat(3, '#1d0a0c'), sok = mat(0, '#15130f');
      const ad2 = (m, x, y, z, rx, ry) => { m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; m.frustumCulled = false; hx.add(m); return m; };
      ad2(plane(0.82, 2.0, dark), -1.66, 1.0, ZH + 0.012); for (const x of [-2.11, -1.21]) ad2(box(0.08, 2.08, 0.06, ram), x, 1.04, ZH + 0.03); ad2(box(0.98, 0.08, 0.06, ram), -1.66, 2.04, ZH + 0.03);
      ad2(plane(0.78, ZW - ZH - 0.3, rug), -0.5, 0.006, (ZW + ZH) / 2, -PI / 2); for (const x of [-0.5 - 0.42, -0.5 + 0.42]) ad2(plane(0.06, ZW - ZH - 0.3, rug2), x, 0.008, (ZW + ZH) / 2, -PI / 2);
      S.cord = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 1, 5), sok); S.cord.frustumCulled = false; hx.add(S.cord); S.sock = new T.Mesh(new T.CylinderGeometry(0.022, 0.028, 0.06, 8), sok); S.sock.frustumCulled = false; hx.add(S.sock); g.add(hx); }
    g.add(bedMake(T, S, RU));
    /* vinduet med byen, kommoden og klokka */
    S.cityM = mat(6, '#000000', '#ffd9a0', { uMap: K.uv(cityTex(T)), uEm: K.uv(1) }); add(plane(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, S.cityM), (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, ZW + 0.012);
    const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
    for (const [bw, bh, bx, by] of [[ww + 0.14, 0.07, wx, WIN.y0 - 0.035], [ww + 0.14, 0.07, wx, WIN.y1 + 0.035], [0.07, wh, WIN.x0 - 0.035, wy], [0.07, wh, WIN.x1 + 0.035, wy], [0.035, wh, wx, wy], [ww, 0.035, wx, wy]]) add(box(bw, bh, 0.06, wood2), bx, by, ZW + 0.03);
    add(box(1.15, 0.84, 0.46, wood), 1.35, 0.42, ZW + 0.24);
    S.clkT = [clockTex(T, '22:30'), clockTex(T, '03:07'), clockTex(T, '22 30'), clockTex(T, '03 07')]; S.clkM = mat(4, '#000000', '#000000', { uMap: K.uv(S.clkT[0]), uEm: K.uv(1) });
    add(box(0.26, 0.11, 0.07, mat(0, '#0c0c0e')), CLK[0], CLK[1], CLK[2]); add(plane(0.23, 0.086, S.clkM), CLK[0], CLK[1], CLK[2] + 0.037);
    /* boka */
    const bk = new T.Group(); for (const s of [-1, 1]) { const pm = mat(5, '#e9dfc6', null, { uMap: K.uv(pageTex(T, s < 0)) }), pg = plane(0.15, 0.215, pm); pg.position.set(s * 0.076, 0, 0.022); pg.rotation.y = -s * 0.2; pg.frustumCulled = false; bk.add(pg); }
    const cov = box(0.325, 0.23, 0.01, mat(3, '#3a2330')); cov.position.z = -0.006; bk.add(cov); g.add(bk); S.book = bk;
    /* støvet i lyset fra gangen */
    const n = 520, P = new Float32Array(n * 3), A = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { P.set([XL + 0.2 + (XR - XL - 0.4) * rnd(i, 61), 0.5 + 1.8 * rnd(i, 62), ZW + 0.1 + 4.6 * rnd(i, 63)], i * 3); A.set([rnd(i, 64), rnd(i, 65), rnd(i, 66), 0.6 + 1.6 * rnd(i, 67)], i * 4); }
    const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(P, 3)); mg.setAttribute('aS', new T.BufferAttribute(A, 4));
    S.mote = new T.Points(mg, K.shader(MV, MF, Object.assign({ uMote: K.uv(0) }, RU), K.blend.add())); S.mote.frustumCulled = false; g.add(S.mote);
    /* blekket ovenfra (gblekk): tre flater foran deg, den fjerneste tegnes først */
    S.ikP = [-3.2, -2.1, -1.1].map((z, i) => { const m = new T.Mesh(new T.PlaneGeometry(XR - XL, 2.0), K.shader(null, INKF, { uIk: K.uv(V4(0, i + 0.37, 0, 0)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.position.set(0, 1.5, z); m.renderOrder = 20 + i; m.frustumCulled = false; m.visible = false; g.add(m); return m; });
    S.scene.add(g); S.room = g; };
  const SKOG = t => t >= Q.hold + 0.45;   /* fra her er rommet på vei bort: veggene renner vekk som blekk, vannet stiger, og skogen står igjen */

  /* ---------- Skogen marerittet ender i (og arenaen): svart vann, døde trær i lys tåke, en tynn månesigd. Mørket hans leses mot tåka: han er et hull i den ---------- */
  const MOON = (() => { const az = 25 * RAD, el = 23 * RAD; return [sin(az) * cos(el), sin(el), -cos(az) * cos(el)]; })();
  const SKY = `uniform vec3 uMoonD, uTint; uniform float uMist;
vec3 skyC(vec3 d){ float h = d.y; vec3 top = vec3(.011, .016, .032), mist = vec3(.36, .45, .6) * uMist * uTint;
  float n = fbm(vec2(atan(d.x, -d.z) * 2.6 + uTime * .006, h * 8.)), band = exp(-max(h, 0.) * (5.5 + 3. * n));
  vec3 c = mix(top, mist, band * (.5 + .5 * n));
  float ca = dot(d, uMoonD), ang = acos(clamp(ca, -1., 1.)); c += vec3(.5, .62, .82) * uTint * (exp(-ang * ang * 45.) * .3 + exp(-ang * ang * 400.) * .25) * uMist;
  vec3 ax = normalize(cross(uMoonD, vec3(0., 1., 0.))), ay = cross(ax, uMoonD); vec2 q = vec2(dot(d, ax), dot(d, ay)) / .034;
  c += vec3(.95, .98, 1.) * mix(vec3(1.), uTint, .8) * step(length(q), 1.) * step(1., length(q - vec2(.44, .2)) / .92) * step(0., ca) * 1.15 * min(uMist, 1.2);
  return c; }`;
  const SF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
${SKY}
void main(){ gl_FragColor = vec4(skyC(normalize(vW - cameraPosition)), 1.); }`;
  /* vannet: svart blekk som speiler tåka og månen i flekker (smalt og brutt opp), med ringer rundt flåten og under ham */
  const WF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
${SKY}
uniform vec4 uRg[2];
void main(){ vec3 V = normalize(vW - cameraPosition); vec2 p = vW.xz; float t = uTime;
  vec2 gn = vec2(fbm(p * .55 + vec2(t * .05, t * .03)) - fbm(p * .55 + vec2(.35 + t * .05, t * .03)), fbm(p * .55 + vec2(t * .05, t * .03)) - fbm(p * .55 + vec2(t * .05, .35 + t * .03))) * 1.1;
  for (int i = 0; i < 2; i++) { vec2 d = p - uRg[i].xy; float r = length(d); gn += d / max(r, .01) * sin(r * 5.5 - t * 2.1) * uRg[i].z * exp(-r * uRg[i].w) * .22; }
  vec3 N = normalize(vec3(gn.x, 1., gn.y)), Rd = reflect(V, N); Rd.y = abs(Rd.y);
  float fr = .03 + .97 * pow(1. - max(dot(-V, N), 0.), 5.), pt = smoothstep(.34, .62, fbm(p * .16 + 9.));
  vec3 c = vec3(.003, .004, .007) + skyC(Rd) * fr * (.35 + .65 * pt);
  float d = length(cameraPosition - vW); c = mix(c, skyC(normalize(vec3(V.x, .015, V.z))) * .8, 1. - exp(-d * .028));
  gl_FragColor = vec4(c, 1.); }`;
  const TV = `varying vec3 vW, vN, vO; varying vec2 vUv; void main(){ vUv = uv; vO = position; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const TF = `varying vec3 vW, vN, vO; varying vec2 vUv;
${K.GLSL.COMMON}
${SKY}
void main(){ vec3 V = normalize(vW - cameraPosition); float d = length(cameraPosition - vW), f = 1. - exp(-d * .042);
  vec3 c = vec3(.004, .005, .009) + vec3(.1, .13, .19) * uMist * pow(max(dot(normalize(vN), uMoonD), 0.), 2.) * .25;
  gl_FragColor = vec4(mix(c, skyC(normalize(vec3(V.x, .02, V.z))) * .9, f * .88), 1.); }`;
  const wood = (T, S, o) => { o = o || {}; const g = new T.Group(), WU = S.WU = { uMoonD: K.uv(new T.Vector3(...(o.moon || MOON))), uTint: K.uv(new T.Vector3(1, 1, 1)), uMist: K.uv(1), uRg: K.uv([new T.Vector4(0, -0.8, 1, 0.5), new T.Vector4(2.15, -6.4, 1, 0.4)]) };
    const sky = new T.Mesh(new T.SphereGeometry(180, 32, 16), K.shader(null, SF, Object.assign({}, WU), { side: T.BackSide, depthWrite: false })); sky.frustumCulled = false; g.add(sky);
    const wat = S.water = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), K.shader(null, WF, Object.assign({}, WU))); wat.frustumCulled = false; g.add(wat);
    /* trærne: stammer som smalner, skjeve, med noen få greiner; ingen i gata mellom deg og ham, og ingen rett bak ham (o.fri): en stamme under en som svever, leses som et bein (Jazz 1.12: «Ikke bein!») */
    const L = []; for (let i = 0; L.length < 86 && i < 600; i++) { const a = rnd(i, 201) * TAU, r = 7.5 + 46 * Math.pow(rnd(i, 202), 1.4), x = sin(a) * r, z = -cos(a) * r - 4;
      if (Math.hypot(x, z + 0.8) < 6.2 || (z < 0 && z > -16 && x > -2.2 - 0.08 * -z && x < 4.6 + 0.12 * -z)) continue;
      if ((o.fri || []).some(w => { let da = Math.atan2(x - w[0], -(z - w[1])) - w[2]; da = Math.atan2(sin(da), cos(da)); return abs(da) < w[3] + (q => Math.atan2(1.2, q))(Math.hypot(x - w[0], z - w[1])); })) continue; L.push({ x, z, h: 5 + 9 * rnd(i, 203), r: 0.16 + 0.24 * rnd(i, 204), lx: (rnd(i, 205) - 0.5) * 0.3, lz: (rnd(i, 206) - 0.5) * 0.3, s: rnd(i, 207) }); }
    const nb = L.length * 4, tm = K.shader(TV, TF, Object.assign({}, WU)), tg = new T.CylinderGeometry(0.22, 1, 1, 6, 1).translate(0, 0.5, 0), bg = new T.CylinderGeometry(0.2, 1, 1, 5, 1).translate(0, 0.5, 0);
    const tr = new T.InstancedMesh(tg, tm, L.length), br = new T.InstancedMesh(bg, tm, nb), d = new T.Object3D(); let bi = 0;
    L.forEach((q, i) => { d.position.set(q.x, -0.3, q.z); d.rotation.set(q.lz, q.s * 6, q.lx); d.scale.set(q.r, q.h, q.r); d.updateMatrix(); tr.setMatrixAt(i, d.matrix);
      for (let j = 0; j < 4; j++) { const hk = 0.38 + 0.5 * rnd(i * 4 + j, 211), ba = rnd(i * 4 + j, 212) * TAU, up = 0.5 + 0.7 * rnd(i * 4 + j, 213), len = (0.9 + 2.3 * rnd(i * 4 + j, 214)) * (1.15 - hk);
        d.position.set(q.x - q.lx * q.h * hk, -0.3 + q.h * hk, q.z + q.lz * q.h * hk); d.rotation.set(0, 0, 0); d.rotateY(ba); d.rotateZ(up + 0.25); d.scale.set(q.r * (1 - hk) * 0.5, len, q.r * (1 - hk) * 0.5); d.updateMatrix(); br.setMatrixAt(bi++, d.matrix); } });
    tr.frustumCulled = br.frustumCulled = false; g.add(tr); g.add(br);
    /* tåka: store, bleke flak som driver lavt over vannet mellom trærne */
    S.mist = K.pts(46, i => { const a = rnd(i, 221) * TAU, r = 9 + 26 * rnd(i, 222); return { p: [sin(a) * r, 0.5 + 1.3 * rnd(i, 223), -cos(a) * r - 5], v: [0.035 + 0.03 * rnd(i, 224), 0, 0.02 * (rnd(i, 225) - 0.5)], b: rnd(i, 226) * 40, l: 1e5, z: 7 + 9 * rnd(i, 228) }; },
      { loop: 1, px: 260, sz0: 1, sz1: 1, c: ['#5d6f8c', '#5d6f8c', '#5d6f8c'], fade: 0.82, a: 0.1 }); S.mist.material.uniforms.uFade.value = 0.8; g.add(S.mist);
    g.visible = false; S.scene.add(g); S.wood = g; };

  /* ---------- Darkrai ---------- */
  const makeFig = (T, S) => { const D = S.D = K.figure(K.model('darkrai'), {}); S.scene.add(D.root); S.figs.push(D);
    D.clear(); D.apply(); const top = D.at('EndHead').y, hip = D.at('Hips').y, foot = min(D.at('EndLFoot').y, D.at('EndRFoot').y), hair = D.at('EndHair7').y;
    /* Målt (modellens egne enheter): hodet 104, hoftene 43, skjørtekanten rundt 14, føttene −96. Uten beina er han hode, krage, kropp og skjørt: de skaleres til
       DH − SVEV m, og skjørtekanten svever SVEV over gulvet (røyken fyller resten). */
    S.dm = { top, hip, foot, hair }; const sk = hip - 0.205 * (hip - foot), k = S.dk = (DH - SVEV) / (top - sk);
    D.root.scale.setScalar(k); S.dy = SVEV - sk * k;
    let em = null; D.root.traverse(q => { if (q.isMesh && D.eyes.indexOf(q.material) >= 0) em = q; });
    S.eyeM = em; formFix(D, S); oyeFix(D);
    /* Røyken han svever i: tung, den synker og legger seg utover (mork_energi.md 11); mørk, så den synes bare foran noe lyst */
    const gs = i => (rnd(i, 301) + rnd(i, 302) + rnd(i, 303) - 1.5) * 0.9;
    S.smk = K.pts(120, i => { const a = rnd(i, 309) * TAU, v = 0.12 + 0.26 * rnd(i, 310); return { p: [gs(i) * 0.4, 0.15 + 0.75 * rnd(i, 304), gs(i + 500) * 0.34], v: [cos(a) * v, -0.07 - 0.1 * rnd(i, 305), sin(a) * v], b: rnd(i, 306) * 9, l: 3 + 2.4 * rnd(i, 307), z: 0.5 + 0.8 * rnd(i, 308) }; },
      { loop: 1, drag: 0.7, px: 190, sz0: 0.5, sz1: 2.6, c: ['#010103', '#020308', '#04060c'], fade: 0.4, a: 0.8 }); S.scene.add(S.smk);
    /* Ingen føtter (Jazz 18.11): beina krympes inn i skjørtet, og han svever i røyk */
    const late0 = D.late; D.late = F => { if (late0) late0(F); const q = G3D.dbg491 || {}, L = q.leg || ['LThigh', 'RThigh']; for (const n of ['LThigh', 'RThigh', 'LLeg', 'RLeg', 'LFoot', 'RFoot']) if (D.bones[n]) D.bones[n].scale.setScalar(L.indexOf(n) >= 0 ? (q.legk == null ? 0.02 : q.legk) : 1); }; };
  /* Øyet lyser bare der det er cyant (irisen), ikke den grå huden rundt (den ga en stor grå dråpe som så trist ut). En egen variant av figurmaterialets skygger for Darkrai
     sine øyne; 'goyne' slår den av (uEoK 0) uten ny skygger. */
  const OYEA = 'col = mix(col, base * 1.25, uEmis);';
  /* Irisen (giris, runde 2; gjennomgangen 10.12 punkt 5: «Øyet … er en flat cyan flate»). I smellet er øyet filmens største bilde. Nå: irisen har dybde (en lys kjerne
     rundt pupillen, fibre ut fra den og en mørk rand ytterst, i fire harde trinn), og den hvite spalten er en pupill: vid i mørket, og den trekker seg sammen når lyset
     treffer i smellet (teksturen leses med x strukket rundt spaltens midte). Bare irisen lyser (regelen fra 1.12). uIr = (på, spaltens bredde, styrken, –), uIc = midten i teksturen. */
  const IRIS = `if (uIr.x > .5) { vec2 e = (vUv - uIc) * vec2(128., 256.); float r = length(e), ad = abs(e.x), R = 12., pkE = mix(1., uIr.y, 1. - smoothstep(9., 14., abs(e.y))), d0 = .5 * R * min(pkE, 1.);
    float gx = ad > R ? ad : ad < d0 ? ad / pkE : mix(d0 / pkE, R, (ad - d0) / (R - d0));   /* strekket er jevnt voksende, så ingenting brettes */
    base = texture2D(map, vec2(uIc.x + sign(e.x) * gx / 128., vUv.y)).rgb * uMul; float cy = smoothstep(.06, .3, base.b - base.r);
    float fib = vn(vec2(atan(e.y, e.x) * 6.5, r * .32 + 3.)), lv = floor(clamp(.52 + .55 * (1. - smoothstep(2.5, 9., r)) - .5 * smoothstep(11., 18., r) + .34 * (fib - .5), 0., 1.) * 4. + .5) / 4.;
    base = mix(base, mix(vec3(.02, .17, .32), vec3(.42, .94, 1.), lv), cy * uIr.z); if (uIr.w > .5) base = mix(base, vec3(1., 0., 0.), step(r, 2.5)); }
  `;
  const oyeFix = D => { for (const m of D.eyes || []) { const f = m.fragmentShader; if (!f || f.split(OYEA).length !== 2 || m.uniforms.uEoK) continue;
    m.fragmentShader = f.replace('void main(', 'uniform float uEoK; uniform vec4 uIr; uniform vec2 uIc;\nvoid main(').replace(OYEA, IRIS + 'col = mix(col, base * 1.25, uEmis * mix(1., max(smoothstep(.06, .3, base.b - base.r), smoothstep(.62, .85, min(base.r, min(base.g, base.b)))), uEoK));'); m.uniforms.uEoK = K.uv(1);
    const T3 = G3D.T(); m.uniforms.uIr = K.uv(new T3.Vector4(0, 1, 1, 0)); m.uniforms.uIc = K.uv(new T3.Vector2(0.242, 2.93));   /* øyets UV går utenfor 0–1 (målt: v 2,77–2,97, den åpne ruta nederst til venstre) */ m.needsUpdate = true; } };
  /* ---------- Formen hans i mørket (gform, runde 2; gjennomgangen 10.12 punkt 3 og tillegget 2–3) ----------
     Før: en svart masse med løse, lyse streker (motorens kantlys er en hard terskel på flatens vinkel, så det ble flekker inne i massen, ved 44,2 s en ring som lignet
     et gap med tenner). Nå, i Darkrais egne materialer (motoren er urørt, som oyeFix):
     · Kanten: en tynn, kald linje langs selve omrisset (der en nabopiksel i tSil ligger utenfor figuren), sterkest nær pæra i bildet og på det som vender mot den.
       Den er sammenhengende, så den tegner hodet, kragen, skuldrene, armene og klørne.
     · Fanen: det hvite håret slipper lyset bakfra gjennom seg, sterkest i kanten, i tre trinn. Det kalde bærer formen, ikke det røde (mork_energi.md 8).
     · Gatelyset: feltet fra vinduet på høyre vegg (det som ligger på veggen ved døra) faller også på ham når han står i det (innenfor døra, 32–34 s): et skrått
       vindu av kaldt lys over brystet og kragen, med sprossene som skygge. Biter i halvlys (FABLE prinsipp 3), og lyset har en grunn (prinsipp 1).
     uR2a = (kanten, hvor mye gatelyset tar fargen av det røde (kkrage), gatelyset, på) · uR2b = (pæras plass i bildet x og y, hvor fort kanten dør med avstanden, bredden i piksler) · uR2h fanens lys · uR2c kantens farge */
  const FORMA = 'col = mix(col, base * 1.25, uEmis);';
  const FORMH = `uniform sampler2D tSil; uniform float uFs, uR2x; uniform vec4 uR2a, uR2b, uR2w; uniform vec3 uR2h, uR2c, uR2d, uR2p;
vec3 dkR2(vec3 col, vec3 base, vec3 N, vec3 V, vec3 w){
  if (uR2a.w < .5) return col;
  vec2 res = vec2(256., 192.) * uFs, uv = gl_FragCoord.xy / res; float hk = smoothstep(.55, .8, min(base.r, min(base.g, base.b)));
  if (uR2a.z > 0.) { float pt = (uR2x - w.x) / max(-uR2d.x, 1e-3); vec3 o = w - uR2d * pt;
    float pk = step(uR2w.x, o.z) * step(o.z, uR2w.y) * step(uR2w.z, o.y) * step(o.y, uR2w.w) * step(.03, abs(o.z - .5 * (uR2w.x + uR2w.y))) * step(.03, abs(o.y - .5 * (uR2w.z + uR2w.w)));
    float nl = dot(N, -normalize(uR2d)); col += (mix(base, vec3(dot(base, vec3(.25, .5, .25))), uR2a.y) * .85 + .03) * uR2p * uR2a.z * pk * (step(.02, nl) * .55 + step(.5, nl) * .45); }   /* uR2a.y (kkrage): kaldt lys tar fargen av det røde */
  float fr = 1. - max(dot(N, V), 0.); col += uR2h * hk * (.06 + .94 * floor(fr * fr * 3. + .35) / 3.);
  float e = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; e = max(e, 1. - step(.5, texture2D(tSil, uv + vec2(cos(a), sin(a)) * uR2b.w / res).a)); }
  float pr = exp(-distance(uv, uR2b.xy) * uR2b.z);
  return mix(col, uR2c * (.45 + .75 * base), e * uR2a.x * (.06 + .94 * pr) * (.55 + .45 * (dot(N, uRim) * .5 + .5))); }
`;
  const formFix = (D, S) => { const T = S.T, FU = S.FU = { tSil: S.RU.tSil, uR2a: K.uv(new T.Vector4(0, 0, 0, 0)), uR2b: K.uv(new T.Vector4(0.5, 0.5, 2.2, 2.2)), uR2w: S.RU.uPw, uR2x: S.RU.uPx, uR2d: S.RU.uPd, uR2h: K.uv(new T.Vector3()), uR2c: K.uv(new T.Vector3(0.6, 0.72, 0.95)), uR2p: K.uv(new T.Vector3()) };
    for (const k in D.mats) { const m = D.mats[k], f = m.fragmentShader; if (!f || D.eyes.indexOf(m) >= 0 || (m.uniforms.uMask && m.uniforms.uMask.value > 0.5) || f.split(FORMA).length !== 2 || m.uniforms.uR2a) continue;
      m.fragmentShader = f.replace('void main(', FORMH + 'void main(').replace(FORMA, FORMA + ' col = dkR2(col, base, N, V, vW);'); Object.assign(m.uniforms, FU); m.needsUpdate = true; } };
  const oyeK = (D, t) => { for (const m of D.eyes || []) if (m.uniforms.uEoK) { m.uniforms.uEoK.value = GM('oyne') ? 0 : 1;
      if (m.uniforms.uIr && t != null) { const q = G3D.dbg491 || {}, s = t - Q.smell, pk = s < -0.02 ? 1.7 : 1.7 - 1.25 * steg(s + 0.02, 5.2, 0.62) + 0.35 * sm5(seg(s, 0.9, 2.4));   /* vid i mørket, sammen når lyset treffer, og litt ut igjen */
        m.uniforms.uIr.value.set(GN('iris') || GM('oyne') ? 0 : 1, q.pk || pk, 1, q.irm ? 1 : 0); if (q.ic) m.uniforms.uIc.value.set(q.ic[0], q.ic[1]); } } };
  /* Øyets plass (til gløden i 2D og glipa i mørket): et merke på hodebenet, midt i øyet som synes (det venstre; det høyre ligger under håret). Regnes første gang det
     trengs, av øyets hjørner slik skjelettet stiller dem, og følger så hodet. */
  const eyeMark = S => { const em = S.eyeM, T = S.T, D = S.D; if (!em || !em.getVertexPosition) return null; const n = em.geometry.attributes.position.count, L = [], inv = new T.Matrix4().copy(D.root.matrixWorld).invert(); let mx = 0;
    for (let i = 0; i < n; i++) { const v = em.getVertexPosition(i, new T.Vector3()).applyMatrix4(em.matrixWorld).applyMatrix4(inv); L.push(v); mx += v.x / n; }
    const c = new T.Vector3(); let k = 0; for (const v of L) if (v.x > mx) { c.add(v); k++; } if (!k) return null; c.multiplyScalar(1 / k).applyMatrix4(D.root.matrixWorld);
    const mk = new T.Object3D(); D.bones.Head.updateWorldMatrix(true, false); mk.position.copy(D.bones.Head.worldToLocal(c)); D.bones.Head.add(mk); mk.updateWorldMatrix(true, false); return mk; };
  /* Der han er mellom blunkene. p = [x, z], y = løftet over svevehøyden, yaw (0 = vendt mot +z, mot deg), bow = hvor mye han bøyer seg fram, vis = kroppen synes,
     sk = kaster skygge. Tilstand 3 er skyggen uten kropp: han står i gangen mellom lyset og døra og synes ikke, men skyggen hans gjør det. */
  /* Etter Fable (gplass): hjørnet er hjørnet ved vinduet (hodet og kragen mot byen og himmelen), ved senga og i fotenden står hodet mot døra, og over deg bøyer han seg fram
     (bukk: Waist x+ fram, målt). Fable sine plasser står i STF. */
  /* Etter Jazz (kl. 23.4x: «posisjoneringene hver gang blikket åpnes er litt rart … Føler ikke det er så skummelt»): han kommer rett mot deg langs lyset fra døra (linja fra
     øynene dine til døra: x ≈ 0,11 · z), nærmere for hvert blunk, alltid med lyset bak seg og skyggen sin over dyna: døra 6,3 m → innenfor døra 3,45 → ved fotenden 2,55
     (der hodet vris mot deg) → borte → på fotenden 1,95 → over deg 1,2. */
  const STP = { 5: { p: [-0.4, -3.45], yaw: 0.05, sk: 1, arm: 1.15, rim: 0.7 }, 6: { p: [-0.3, -2.55], y: -0.32, yaw: 0.75 }, 8: { p: [-0.2, -1.95], y: -0.25, arm: 0.6 }, 9: { p: [-0.12, -1.2], y: -0.55, bukk: 0.38 } };
  const STF = [null, null, null,
    { p: [-0.42, -7.0], p1: [-0.42, -6.42], y: 0, yaw: 0, bow: 0, vis: 0, sk: 1, arm: 1.25 },
    { p: [-0.42, -6.3], y: 0, yaw: 0, bow: 0.02, vis: 1, sk: 1, arm: 1.25, rim: 0.3 },
    { p: [-1.9, -3.9], y: 0, yaw: 1.0, bow: 0.04, vis: 1, sk: 0, arm: 0.95, rim: 0.6 },
    { p: [-0.72, -2.95], y: -0.45, yaw: 1.45, bow: 0.1, vis: 1, sk: 1, arm: 0.95, rim: 0.45, vri: PAR[5][1] + 0.85 },
    null,
    { p: [0.0, -2.9], y: -0.15, yaw: -0.05, bow: 0.1, vis: 1, sk: 1, arm: 0.55 },
    { p: [-0.12, -1.95], y: -0.47, yaw: 0.02, bow: 0.24, hode: 0.04, vis: 1, sk: 1, arm: 0.45 }];
  const STN = STF.map((s, i) => s && STP[i] ? Object.assign({}, s, STP[i]) : s);
  const ST = new Proxy(STF, { get: (o, k) => (GM('plass') ? STF : STN)[k] });
  /* Skrekken: han kommer opp av senga rett foran deg på to bilder (et sprang med overskudd), flikene slår ut, og han blir stående og puste. Så glir han bakover og
     opp til høyre, der han står i kampen, vendt mot venstre (mot din Pokémon). */
  /* Etter Fable (gsmell; oppdrag 1: «Smellet (figSm) er en fjær i y: gi det oppspill og et hode som leder»): han synker 7 cm i mørket rett før (oppspillet, −0,07 til
     −0,03 s), skyter opp på en fjær (5,6 Hz, z 0,58: lite overskudd, så øyet ikke går inn og ut av samme felt), så det første lyse bildet viser ham på vei opp, det neste nesten
     oppe og det tredje litt forbi, før han legger seg; brystet og hodet strekker seg mot deg før roten er framme (en stivere fjær som starter før: en puls som roten tar igjen, så de leder). */
  const smY = s => s < -0.07 ? -1.25 : s < -0.03 ? -1.25 - 0.07 * sm5((s + 0.07) / 0.04) : -1.32 + 0.82 * steg(s + 0.03, 5.6, 0.58);
  const smLead = s => s < -0.05 ? 0 : steg(s + 0.05, 7.4, 0.6) - steg(s + 0.03, 5.6, 0.58);
  /* Utfallet (gnaer): han kommer opp 0,72 m fra linsa, trekker seg 6 cm tilbake (0,09–0,15 s: oppspillet) og kaster seg mot deg på en fjær (3,6 Hz, z 0,62: øyet svinger ikke inn og ut av samme felt) til 0,5 m;
     flikene slår ut i kastet (UTF: en puls i kjedene, så tuppene piskes etter). */
  /* Etter Jazz (kl. 23.4x: «Jumpscare kom vell ikke på rett tidspunkt?»): i slaget (bildet ett bilde før lyden) er han oppe og helt inntil (0,5 m), med øyet på vei opp og
     flikene ute; oppspillet og kastet skjedde i mørket (fjæra startet 0,12 s før). Så glir han 10 cm tilbake på 0,8 s og blir stående og puste. */
  const smZ = s => -0.5 - 0.1 * sm5(max(0, s) / 0.8);
  const UTF = t => { if (GM('naer') || t >= Q.hold + 0.4) return 0; const s = t - Q.smell; return s < -0.15 ? 0 : s < 0 ? sm5((s + 0.15) / 0.15) : Math.exp(-2.6 * s); };
  const figSm = t => { const f = figSmF(t); if (t >= Q.hold + 0.4) return f; const s = t - Q.smell;
    if (!GM('naer')) { f.y = -1.32 + 0.82 * steg(s + 0.12, 5.6, 0.58); f.p = [-0.18, smZ(s)]; f.lead = 0.5 * Math.exp(-3 * max(0, s)) + 0.4 * UTF(t); f.pustK = 0.25; }   /* pusten en halv meter fra linsa: en firedel */
    else if (!GM('smell')) { f.y = smY(s); f.lead = smLead(s); } return f; };
  const figSmF = t => { const s = t - Q.smell, up = 1 - Math.exp(-30 * s) * cos(16 * s), ut = t < Q.hold + 0.4 ? 0 : 1;
    return { p: [mix(-0.1, 2.15, ut), mix(-0.86, -6.4, ut)], y: mix(mix(-1.25, -0.5, up), 1.65, ut), yaw: mix(0, -0.5, ut), bow: mix(0.15, 0.1, ut), hode: mix(0.15, 0.05, ut), vis: 1, sk: ut < 0.02 ? 1 : 0, arm: mix(mix(0.9, 0.12, eo(seg(s, 0, 0.12))), 0.3, ut), smell: 1 }; };
  /* Runde 2: i gangen står han på linja mot den nye pæra (ggang), og over deg lener han seg rundt 30° fram med ansiktet tett over ditt (gholdning; kortet) */
  const STG = { 3: { p: [-0.8, -7.0], p1: [-0.73, -6.42] }, 4: { p: [-0.716, -6.3] } }, STH = { 9: { y: -0.62, bukk: 0.52 } };
  const st2 = (s, n) => { if (!s) return s; const g = !GN('gang') && STG[n], h = !GN('holdning') && STH[n]; return g || h ? Object.assign({}, s, g || {}, h || {}) : s; };
  const figAt = t => { if (t >= Q.smell) return figSm(t);
    if (t < Q.vaakn || t >= Q.lukk) return null; const n = stAt(t), s = n === 4 && GM('usett') ? { p: [-0.5, ZW - 0.02], y: 0.12, yaw: 0, bow: 0.02, vis: 1, sk: 1, arm: 0.75 } : st2(ST[n], n); if (!s) return null;
    if (s.p1 && !GM('blunk')) { const k = sm5(seg(t, stT0(n) + 0.25, stT1(n) + 0.1)); return Object.assign({}, s, { p: [mix(s.p[0], s.p1[0], k), mix(s.p[1], s.p1[1], k)] }); }
    return s.p1 ? Object.assign({}, s, { p: s.p1 }) : s; };
  /* Vendingen: 0 → 1 fra t0 over 1,1 s. Standard: i fem rykk med ujevne mellomrom og et lite tilbakeslag i hvert (som om bilder mangler; det eneste han gjør mens du ser
     på); 'gmyk': én myk bevegelse. HVR: hodets dreining om egen akse (Head x), fortegnet mot kameraet. */
  /* Etter Jazz (kl. 23.4x: «når han snur seg er det veldig hakkete»): én langsom, myk dreining på en fjær (0,72 Hz, z 0,78: sakte i gang, sakte i mål), og brystet følger hodet
     0,2 s etter (poseN). 'grykk': Fable sine fem rykk (under); 'gmyk': skissens sm5 på 1,1 s. */
  const HVR = -1, vri = (t, t0) => { const a = t - t0; if (a <= 0) return 0; if (GM('myk')) return sm5(a / 1.1); if (!GM('rykk')) return steg(a, 0.72, 0.78);
    const J = [0, 0.13, 0.4, 0.52, 0.86, 1.02], V = [0, 0.16, 0.34, 0.6, 0.82, 1]; let v = 0; for (let i = 1; i < J.length; i++) if (a >= J[i]) v = V[i] + 0.05 * Math.exp(-(a - J[i]) * 26) * (i < 5 ? 1 : 0); return min(1.06, v); };
  /* ---------- Darkrai etter Fable (gliv; oppdrag 1, KORT «Bevegelse»: «Roten eller hodet leder, resten følger med fjærfysikk», «ALLE som svever, på telefonen»,
     lange_haler.md 14, svevende.md 27: skyggevesener som under vann) ----------
     Roten puster i en ellipse (11 cm opp og ned og 5 cm til siden på 5,4 s: 0,19 Hz), og kroppen gynger litt om midten mens hodet står. Det som henger, er kjeder med
     fjærer (X.chain, fo 0,97, z 0,72, 0,42–0,65 Hz innerst: myke, så den langsomme driften blir en bølge ut mot tuppen): håret fra hodet (7 ledd), flikene fra skuldrene (7 + 7), halen (6) og fillene i skjørtet (5 × 2). Roten i hver
     kjede driver langsomt, som i en strøm under vann (ulike takter under 0,2 Hz, så bølgen går ut mot tuppen), det henger etter når kroppen løftes og senkes (farten),
     og ankeret er det kjeden sitter på: hodet (bøyen og dreiningen i vri) og skuldrene (armene). Holdningen i hver tilstand glir over i den neste mens øynene er lukket,
     så det som henger, fortsatt finner plassen sin når de åpnes: han har nettopp flyttet seg. Vendingen 35,4 er fortsatt i rykk (gmyk), men håret og flikene svarer mykt.
     Aksene (målt 1.12): håret y+ ned og z til siden; flikene z+ ut og opp (høyre speilet), x+ og y+ fram; halen y+ ned; Waist x+ bøyer fram; Head x dreier, y+ ser opp, z ruller. */
  const PUST = 5.4, pustR = t => { const c = TAU * t / PUST; return [0.05 * cos(c), 0.11 * sin(c) + 0.02 * sin(TAU * t / 11.3 + 1)]; };
  const pustV = t => 0.11 * TAU / PUST * cos(TAU * t / PUST) + 0.02 * TAU / 11.3 * cos(TAU * t / 11.3 + 1), vsat = v => v / (1 + abs(v) / 1.2);
  /* holdningen kjedene ser: tilstandens bøy, armer og hode, glatt over blunket (før paret i er tilstanden i, etter er den i + 1) */
  const holdN = n => { for (let k = n; k >= 0; k--) if (ST[k]) return ST[k]; for (let k = n; k < ST.length; k++) if (ST[k]) return ST[k]; return ST[4]; };
  const holdAt = t => { if (t >= Q.smell) { const f = figSm(t); return { bow: f.bow, arm: f.arm, hode: f.hode || 0 }; } if (t >= Q.lukk) return holdN(9);
    let i = -1; for (let k = 0; k < PAR.length; k++) if (t >= PAR[k][0]) i = k; if (i < 0) return holdN(3);
    const A = holdN(i), B = holdN(i + 1), u = sm5(seg(t, PAR[i][0], PAR[i][1] + 0.05)); return { bow: mix(A.bow, B.bow, u), arm: mix(A.arm, B.arm, u), hode: mix(A.hode || 0, B.hode || 0, u) }; };
  const hodeV = t => { const h = holdAt(t), vr = t < Q.lukk && stAt(t) === 6 ? vri(t, ST[6].vri) : 0; return [0.8 * vr * HVR, 0.25 * h.bow + 0.1 + h.hode, GM('rykk') ? 0.12 * vr : 0]; };   /* hodets dreining, løft og rull (rull bare i Fable sin vending: med den lente han seg) */
  /* farten opp og ned: pusten og smellet (aldri hoppene mellom blunkene) */
  const vyAt = t => { let v = pustV(t); if (t >= Q.smell && t < Q.hold + 0.4) { const h = 1 / 240, a = figSm(min(Q.hold + 0.39, t + h)).y, b = figSm(max(Q.smell, t - h)).y; v += (a - b) / (2 * h); } return v; };
  const kjederMake = S => { const sw = (a, hz, ph, t) => a * sin(TAU * hz * t + ph) + 0.6 * a * sin(TAU * (hz * 1.75 + 0.01) * t + ph * 1.9 + 0.7), v = t => vsat(vyAt(t)), N = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
    const KJ = (bones, o) => { const c = X.chain(Object.assign({ bones, fo: 0.97, z: 0.72, t0: 25 }, o)); return { c, put(D, t) { for (let i = 0; i < bones.length; i++) { const p = o.pose(t, i); if (p) D.add({ [bones[i]]: p }, 1); } c.add(D, t); } }; };
    const fill = (b, ph, m) => KJ(N(b, 2), { f: 0.65, pose: (t, i) => i ? null : [0, sw(0.13, 0.14, ph, t) + 0.3 * v(t), m * sw(0.12, 0.11, ph + 1.3, t)] });
    S.chs = [
      KJ(N('Hair', 7), { f: 0.42, drive: t => { const h = hodeV(t); return [0.6 * h[2], h[1], 0.5 * h[0]]; },
        pose: (t, i) => i ? [0, -0.05, 0] : [sw(0.11, 0.11, 0.4, t), -0.05 + sw(0.18, 0.13, 0, t) + 0.5 * v(t), sw(0.16, 0.13, 1.7, t)] }),
      KJ(N('LFeelerA', 7), { f: 0.48, drive: t => [0, 0, -holdAt(t).arm], pose: (t, i) => i ? [0, 0, -0.1] : [sw(0.12, 0.12, 0, t), sw(0.1, 0.09, 2, t), -0.1 + sw(0.15, 0.14, 1, t) - 0.3 * v(t) + 0.9 * UTF(t)] }),
      KJ(N('RFeelerA', 7), { f: 0.46, drive: t => [0, 0, holdAt(t).arm], pose: (t, i) => i ? [0, 0, 0.1] : [-sw(0.12, 0.11, 1.3, t), sw(0.1, 0.1, 0.4, t), 0.1 - (sw(0.15, 0.13, 2.6, t) - 0.3 * v(t) + 0.9 * UTF(t))] }),
      KJ(N('Tail', 6), { f: 0.45, pose: (t, i) => i ? [0, i < 4 ? 0.16 : 0, 0] : [sw(0.1, 0.1, 0.3, t), 0.16 + sw(0.12, 0.13, 0, t) + 0.35 * v(t), sw(0.1, 0.08, 2, t)] }),
      fill('FeelerB', 0.2, 1), fill('LFeelerC', 1.1, 1), fill('RFeelerC', 2.3, -1), fill('LFeelerD', 3.1, 1), fill('RFeelerD', 4.4, -1)]; };
  const poseN = (S, t, f) => { const D = S.D, b = f.bow, pk = f.pustK == null ? 1 : f.pustK, pr = pustR(t).map(v => v * pk), c = TAU * t / PUST, yw = f.yaw, ld = f.lead || 0;
    if (!S.chs) kjederMake(S);
    D.root.position.set(f.p[0] + pr[0] * cos(yw), S.dy + f.y + pr[1], f.p[1] - pr[0] * sin(yw)); D.root.rotation.set(0, yw, 0); S.smk.position.set(f.p[0], max(0, f.y) + 0.12, f.p[1]);
    const vr = f.vri ? vri(t, f.vri) : 0, vs = f.vri ? (GM('rykk') ? vr : vri(t - 0.2, f.vri)) : 0, wx = 0.025 * sin(c + 0.8), wz = 0.02 * cos(c);   /* vs: brystet følger hodet */
    const bk = f.bukk || 0;   /* bøyen fram over deg (gplass): hoftene og brystet fram, hodet løftes så ansiktet står mot deg */
    D.add({ Waist: [wx + 0.32 * ld + bk, 0.35 * b, wz], Spine: [0.3 * vs * HVR, 0.75 * b - 0.35 * bk, 0], Head: [0.8 * vr * HVR, 0.25 * b + 0.1 + (f.hode || 0) + 0.7 * wx + 0.25 * ld + 0.85 * bk, (GM('rykk') ? 0.12 * vr : 0) - 0.7 * wz], '*Shoulder': [0, 0, -(f.arm == null ? 0.62 : f.arm)] }, 1);
    for (const ch of S.chs) ch.put(D, t); };
  /* ---------- Holdningen fra spillene (gholdning, runde 2; FABLE «Bevegelsen sjekkes mot spillene, alltid», bevegelseskortet 10.12) ----------
     Før: '*Shoulder' dreid 0,45–1,25 rad ned. Armene og flikene henger begge på skulderbenet, så alt la seg som en kappe rundt kroppen: en svart masse uten midje,
     armer eller klør (gjennomgangen 10.12, punkt 3). I spillene (X/Y-løkka, samme modell) står flikene UT og opp som revet stoff, ujevne og bølgende, armene henger
     lange og tynne med lett bøyde albuer og klørne ved hofta, og midjen synes. Her poseres de hver for seg.
     Aksene (regnet fra skjelettet og sett i ark 11.12): skulderens ramme er x ned, y ut (verdens +x for begge sider) og z fram. Arm og ForeArm: z+ ut til siden,
     y− fram (albuen bøyes med ForeArm y−). FeelerA1: z+ løfter, x+ sveiper fram (om loddrett akse), y vrir fliken om sin egen lengde; leddene utenfor krøller med z.
     Høyre side skrives med x og z snudd (MIR).
     H = { fzL, fzR: flikens løft · fxL, fxR: sveipet fram (− = bakover) · fk: krøllen per ledd · abL, abR: armen ut · fwL, fwR: armen fram · elL, elR: albuen ·
           haL, haR: håndleddet · sh: skuldrene ned · hp, hr: hodets nikk og rull oppå tilstandens · ln: kroppen lener seg fram }
     Hver tilstand har sin holdning (HSN), og den glir over i den neste mens øynene er lukket (hBase), så flikene fortsatt finner plassen sin når de åpnes.
     Oppå den ligger det han GJØR mens du ser på (hAt), én ting per tilstand, og hver med en grunn:
       4 i døra      han folder seg ut: flikene løftes og armene spres bredt og lavt med åpne klør (kortets «Darkrai appeared!»). Silhuetten vokser til den ikke får
                     plass i døråpningen (FABLE prinsipp 2 og 7: oppspillet gjør silhuetten større, og holdes). Med karm står armene 30–45° ut fra kroppen i ro (kortet)
       5 innenfor    hodet legges sakte på skrå mot deg (nysgjerrig før den er farlig, prinsipp 3), flikene står høyt
       6 ved senga   han ser ned på fotenden og legger den ene hånda på dyna (klørne mot det lyse stoffet). Så vris hodet mot deg. I neste blunk er han borte, og dyna er dratt
       8 på fotenden flikene bredt ut over hele bildet, armene lavt og åpne, blekket kryper under ham
       9 over deg    han lener seg fram (kortet: rundt 30°, hodet tett over), flikene folder seg sakte fram rundt synsfeltet og tar lyset fra gangen, og den ene
                     hånda kommer mot ansiktet ditt idet øynene lukkes (karm: armene henger, for det som står ut over spilleren i spillet, er fliken) */
  const H0 = { fzL: 0.2, fzR: 0.06, fxL: -0.3, fxR: -0.22, fk: 0.02, abL: 0.3, abR: 0.24, fwL: 0.1, fwR: 0.06, elL: 0.32, elR: 0.4, haL: 0.25, haR: 0.2, sh: 0.14, hp: 0, hr: 0, ln: 0 };
  const HSN = { 3: { fzL: -0.2, fzR: -0.3, fxL: -0.15, fxR: -0.12, abL: 0.16, abR: 0.14, sh: 0.2 }, 4: { fzL: -0.28, fzR: -0.36, fxL: -0.12, fxR: -0.1, abL: 0.14, abR: 0.12, sh: 0.2 },
    5: { fzL: 0.42, fzR: 0.24, fxL: -0.42, fxR: -0.3, fk: 0.03, abL: 0.52, abR: 0.44, elL: 0.5, elR: 0.56 }, 6: { fzL: 0.26, fzR: 0.1, fxL: -0.5, fxR: -0.2, abL: 0.3, abR: 0.2, hp: -0.3 },
    8: { fzL: 0.3, fzR: 0.22, fxL: -0.08, fxR: -0.05, fk: 0.015, abL: 0.72, abR: 0.66, fwL: 0.25, fwR: 0.2, elL: 0.6, elR: 0.66, haL: 0.4, haR: 0.4, sh: 0.05 },
    9: { fzL: 0.24, fzR: 0.2, fxL: 0.2, fxR: 0.16, abL: 0.6, abR: 0.5, fwL: 0.5, fwR: 0.3, elL: 0.7, elR: 0.6, haL: 0.4, haR: 0.3, sh: 0.02 } };
  /* karm: armene etter det rettede kortet (i X/Y står den ene rundt 45° ut og den andre rundt 30°; over spilleren henger armen med klørne ved skjørtet) */
  const HARM = { 0: { abL: 0.74, abR: 0.52 }, 3: { abL: 0.36, abR: 0.3 }, 4: { abL: 0.34, abR: 0.28 }, 5: { abL: 0.76, abR: 0.56 }, 6: { abL: 0.62, abR: 0.3 }, 9: { abL: 0.62, abR: 0.5, fwL: 0.2, fwR: 0.14, elL: 0.45, elR: 0.5, haL: 0.3, haR: 0.25 } };
  const HK = Object.keys(H0), hS = n => { const ka = KN('arm'); for (let k = n; k >= 3; k--) if (HSN[k]) return Object.assign({}, H0, ka ? HARM[0] : null, HSN[k], ka ? HARM[k] : null); return Object.assign({}, H0, ka ? HARM[0] : null, HSN[3], ka ? HARM[3] : null); };
  const mixH = (A, B, u) => { const o = {}; for (const k of HK) o[k] = mix(A[k], B[k], u); return o; };
  const hBase = t => { if (t >= Q.lukk && t < Q.smell) return hS(9); let i = -1; for (let k = 0; k < PAR.length; k++) if (t >= PAR[k][0]) i = k; if (i < 0) return hS(3);
    return mixH(hS(i), hS(i + 1), sm5(seg(t, PAR[i][0], PAR[i][1] + 0.05))); };
  /* Smellet og sluttbildet: armene kastes ut og opp med åpne klør (kortet: «ut og opp et øyeblikk når kampen starter») og legger seg bredt og lavt; i skogen står han
     som i spillene, med flikene høyt */
  const HSM = { fzL: 0.5, fzR: 0.42, fxL: 0.1, fxR: 0.06, fk: 0.02, abL: 0.95, abR: 0.9, fwL: 0.55, fwR: 0.5, elL: 0.75, elR: 0.8, haL: 0.5, haR: 0.5, sh: 0, hp: 0, hr: 0, ln: 0 },
    HSK = { fzL: 0.46, fzR: 0.3, fxL: -0.3, fxR: -0.24, fk: 0.03, abL: 0.5, abR: 0.42, fwL: 0.1, fwR: 0.08, elL: 0.5, elR: 0.56, haL: 0.3, haR: 0.3, sh: 0.1, hp: 0, hr: 0, ln: 0 };
  let hT = NaN, hV = null;
  const hCalc = t => { if (t >= Q.smell) { const s = t - Q.smell; return t < Q.hold + 0.4 ? mixH(HSM, Object.assign({}, H0, HSN[8]), sm5(seg(s, 0.25, 1.5))) : HSK; }
    const h = hBase(t); if (t >= Q.lukk) return h; const n = stAt(t), a = t - stT0(n);
    if (n === 4) { const u = sm5(seg(a, 0.3, 2.35)); h.fzL += 0.72 * u; h.fzR += 0.62 * u; h.fxL -= 0.2 * u; h.fxR -= 0.16 * u; h.abL += (KN('arm') ? 0.42 : 0.46) * u; h.abR += (KN('arm') ? 0.3 : 0.4) * u; h.elL += 0.22 * u; h.elR += 0.2 * u; h.sh -= 0.1 * u; }
    else if (n === 5) { const u = sm5(seg(a, 0.5, 1.9)); h.hr += 0.2 * u; h.hp -= 0.05 * u; }
    else if (n === 6) { const u = sm5(seg(a, 0.1, 0.75)), v = ST[6] && ST[6].vri ? vri(t, ST[6].vri) : 0;   /* høyre hånd ned på dyna over fotenden, inne i gatelyset; hodet ser ned til det vris mot deg */
      h.fwR += 1.2 * u; h.abR -= 0.3 * u; h.elR -= 0.3 * u; h.haR -= 0.9 * u; h.hp += 0.34 * v; }
    else if (n === 8) { const u = sm5(seg(a, 0.2, 2.4)); h.fzL += 0.16 * u; h.fzR += 0.14 * u; h.ln += 0.08 * u; }
    else if (n === 9) { const u = sm5(seg(a, 0.15, 1.75)), r = KN('arm') ? 0 : sm5(seg(t, Q.lukk - 0.95, Q.lukk - 0.05));   /* flikene lukker seg rundt deg, og venstre hånd kommer mot ansiktet ditt (karm: armene henger med klørne ved skjørtet) */
      h.fxL += 0.85 * u; h.fxR += 0.8 * u; h.fzL -= 0.1 * u; h.fzR -= 0.08 * u; h.fk += 0.035 * u; h.fwL += 0.75 * r; h.abL -= 0.34 * r; h.elL -= 0.4 * r; h.haL += 0.2 * r; }
    return h; };
  const hAt = t => t === hT ? hV : (hT = t, hV = hCalc(t));
  const kjederH = S => { const N = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)), v = t => vsat(vyAt(t)), sw = (a, hz, ph, t) => a * sin(TAU * hz * t + ph) + 0.6 * a * sin(TAU * (hz * 1.75 + 0.01) * t + ph * 1.9 + 0.7);
    const KJ = (bones, o) => { const c = X.chain(Object.assign({ bones, fo: 0.96, z: 0.7, t0: 25 }, o)); return { c, put(D, t) { for (let i = 0; i < bones.length; i++) { const p = o.pose(t, i); if (p) D.add({ [bones[i]]: p }, 1); } c.add(D, t); } }; };
    /* Flikene: roten løftes og sveipes av holdningen, og to bølger vandrer ut mot tuppen i ulik takt (stoff i vann: utslaget vokser utover, og de to sidene går aldri likt).
       De henger etter når kroppen løftes og senkes, og slår ut i smellet (UTF). */
    const flik = (sd, sg, hz, ph) => KJ(N(sd + 'FeelerA', 7), { f: 0.5, drive: t => [0, 0, -sg * hAt(t).sh],
      pose: (t, i) => { const h = hAt(t), w = (0.035 + 0.024 * i) * sin(TAU * (hz * t - 0.12 * i) + ph), w2 = (0.02 + 0.016 * i) * sin(TAU * (hz * 0.57 * t - 0.08 * i) + ph * 1.7 + 1), ut = UTF(t);
        return i ? [sg * 0.6 * w2, 0, sg * (h.fk + w + (i < 4 ? 0.1 : -0.06) * ut)] : [sg * (h['fx' + sd] + 0.5 * w2), 0.6 * w2, sg * (h['fz' + sd] + w - 0.3 * v(t) + 0.75 * ut)]; } });
    /* Fanen (kortet: tuppen går rundt 20 cm mens roten står: rett opp, krøllet ned som en krok, rett ut som et flagg): en bølge som vandrer opp gjennom leddene, og
       en langsom veksling mellom krok og flagg i de ytterste */
    const fane = KJ(N('Hair', 7), { f: 0.45, drive: t => { const q = hodeV(t), h = hAt(t); return [0.6 * (q[2] + h.hr), q[1] + h.hp, 0.5 * q[0]]; },
      pose: (t, i) => { const a = 0.014 + 0.02 * i, w = a * sin(TAU * (0.21 * t - 0.14 * i) + 0.4), w2 = 0.8 * a * sin(TAU * (0.13 * t - 0.1 * i) + 2.1), kr = i > 2 ? 0.07 * sin(TAU * t / 7.3 + 0.8) + 0.03 : 0;
        return [0, (i ? 0 : -0.05 + 0.5 * v(t)) + w + kr, w2]; } });
    const fill = (b, ph, m) => KJ(N(b, 2), { f: 0.65, pose: (t, i) => i ? null : [0, sw(0.13, 0.14, ph, t) + 0.3 * v(t), m * sw(0.12, 0.11, ph + 1.3, t)] });
    S.chsH = [fane, flik('L', 1, 0.17, 0.3), flik('R', -1, 0.145, 2.2),
      KJ(N('Tail', 6), { f: 0.45, pose: (t, i) => i ? [0, i < 4 ? 0.16 : 0, 0] : [sw(0.1, 0.1, 0.3, t), 0.16 + sw(0.12, 0.13, 0, t) + 0.35 * v(t), sw(0.1, 0.08, 2, t)] }),
      fill('FeelerB', 0.2, 1), fill('LFeelerC', 1.1, 1), fill('RFeelerC', 2.3, -1), fill('LFeelerD', 3.1, 1), fill('RFeelerD', 4.4, -1)]; };
  const poseH = (S, t, f) => { const D = S.D, b = f.bow, pk = f.pustK == null ? 1 : f.pustK, pr = pustR(t).map(v => v * pk), c = TAU * t / PUST, yw = f.yaw, ld = f.lead || 0, dq = G3D.dbg491, h = dq && dq.h ? Object.assign({}, hAt(t), dq.h) : hAt(t);
    if (!S.chsH) kjederH(S);
    D.root.position.set(f.p[0] + pr[0] * cos(yw), S.dy + f.y + pr[1], f.p[1] - pr[0] * sin(yw)); D.root.rotation.set(0, yw, 0); S.smk.position.set(f.p[0], max(0, f.y) + 0.12, f.p[1]);
    const vr = f.vri ? vri(t, f.vri) : 0, vs = f.vri ? vri(t - 0.2, f.vri) : 0, wx = 0.025 * sin(c + 0.8), wz = 0.02 * cos(c), bk = f.bukk || 0;
    D.add({ Waist: [wx + 0.32 * ld + bk + h.ln, 0.35 * b, wz], Spine: [0.3 * vs * HVR, 0.75 * b - 0.35 * bk, 0], Head: [0.8 * vr * HVR, 0.25 * b + 0.1 + (f.hode || 0) + 0.7 * wx + 0.25 * ld + 0.85 * bk + h.hp, h.hr - 0.7 * wz], '*Shoulder': [0, 0, -h.sh] }, 1);
    /* Armene: holdningen pluss en langsom drift hver for seg (kortet: «Armene driver sakte … Ingen pose står helt stille») og pusten i albuene */
    const dl = 0.07 * X.noise(t, 31, 0.2), dr = 0.07 * X.noise(t, 32, 0.17), el = 0.05 * sin(c + 0.5), ut = UTF(t);
    D.add({ LArm: [0, -(h.fwL + 0.5 * dl), h.abL + dl + 0.3 * ut], RArm: [0, -(h.fwR + 0.5 * dr), -(h.abR + dr + 0.3 * ut)], LForeArm: [0, -(h.elL + el), 0.1], RForeArm: [0, -(h.elR - el), -0.1], LHand: [0, -h.haL, 0], RHand: [0, -h.haR, 0] }, 1);
    for (const ch of S.chsH) ch.put(D, t); };
  const poseFig = (S, t) => { const D = S.D, dq = G3D.dbg491, f = dq && dq.fig ? dq.fig : figAt(t); S.fq = f; D.root.visible = S.smk.visible = !!(f && f.vis); if (!f) return;
    if (!GN('holdning')) { poseH(S, t, f); if (dq && dq.pose) D.add(dq.pose, 1); return; }
    if (!GM('liv')) { poseN(S, t, f); if (dq && dq.pose) D.add(dq.pose, 1); return; }
    const sw = (a, hz, ph) => a * sin(TAU * hz * t + ph), b = f.bow;
    D.root.position.set(f.p[0], S.dy + f.y + 0.035 * sin(TAU * t / 4.2), f.p[1]); D.root.rotation.set(0, f.yaw, 0); S.smk.position.set(f.p[0], max(0, f.y) + 0.12, f.p[1]);
    const vr = f.vri ? vri(t, f.vri) : 0;
    D.add({ Waist: [0, 0.35 * b, 0], Spine: [0.3 * vr * HVR, 0.75 * b, 0], Head: [0.8 * vr * HVR, 0.25 * b + 0.1 + (f.hode || 0), 0.12 * vr], '*Shoulder': [0, 0, -(f.arm == null ? 0.62 : f.arm)] }, 1);   /* flikene på skuldrene henger som en kappe (modellens hvilestilling har dem rett ut, tre meter brede) */
    /* Livet ligger i det som henger: håret, flikene og halen driver som under vann (langsomme sinuser, ulike takter); kroppen står */
    for (let i = 1; i <= 7; i++) D.add({ ['Hair' + i]: [sw(0.05, 0.19, i * 0.7), sw(0.06, 0.13, i * 0.55 + 1) - 0.05, sw(0.05, 0.16, i * 0.6 + 2)] }, 1);
    for (let i = 1; i <= 7; i++) { D.add({ ['LFeelerA' + i]: [sw(0.04, 0.17, i * 0.8), 0, sw(0.07, 0.12, i * 0.6 + 0.5) - 0.1] }, 1); D.add({ ['RFeelerA' + i]: [sw(0.04, 0.15, i * 0.8 + 2), 0, sw(0.07, 0.14, i * 0.6 + 3.5) + 0.1] }, 1); }
    for (let i = 1; i <= 6; i++) D.add({ ['Tail' + i]: [sw(0.05, 0.15, i * 0.7 + 1), sw(0.05, 0.11, i * 0.5) + (i < 5 ? 0.16 : 0), 0] }, 1);
    for (const n of ['FeelerB', 'LFeelerC', 'RFeelerC', 'LFeelerD', 'RFeelerD']) for (let i = 1; i <= 2; i++) D.add({ [n + i]: [sw(0.06, 0.14, i + n.length), sw(0.06, 0.1, i * 2 + n.charCodeAt(0)), 0] }, 1);
    if (dq && dq.pose) D.add(dq.pose, 1); };

  /* ---------- Kameraet: øynene dine ---------- */
  const dir = (yaw, pit) => [sin(yaw * RAD) * cos(pit * RAD), sin(pit * RAD), -cos(yaw * RAD) * cos(pit * RAD)];
  /* ---------- Blikket etter Fable (gblikk; Opus 1.12, oppdrag 1: «Gjør bevegelsene mye mer smooth og gjør at de får mer mening») ----------
     Hvert blikk har et mål, og øynene leder: de hopper dit (et sprang på 0,2–0,4 s, sm5), og hodet følger med en fjær (0,9 Hz, z 0,78). Bildet er 45 % øynene og 55 %
     hodet, så det starter raskt og legger seg mykt. Hodet bærer øynene (12 cm over og 10 cm foran nakken: de flytter seg når hodet bøyes) og alt hodet gjør alene: pusten,
     gjespet (hodet bakover), døsingen (det synker og legger seg på skrå, med et nikk du tar deg inn igjen fra) og rykket 14,7 (ett kast med overskudd: hodet og øynene
     på en stiv fjær, 2,5 Hz og z 0,42, i et halvt sekund). Akt 1: du leser (blikket glir langs linja og hopper tilbake), lyden i gangen 4,85 får deg til å se opp på døra,
     så klokka og byen, gjespet, tilbake til boka, du døser, døra glipper (14,17), rykket, og øynene finner døra. I lammelsen står hodet (meningen), men øynene hopper
     mot det som er nytt i hver tilstand og følger skyggen over dyna. Når du våkner (49,8), setter du deg opp med hodet først, og øynene leter: døra, hjørnet han
     sto i, klokka, så rett fram. */
  const steg = (u, f, z) => { if (u <= 0) return 0; const w = TAU * f, wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * u); return 1 - e * (cos(wd * u) + z * w / wd * sin(wd * u)); };   /* en dempet fjærs svar på et sprang */
  const bump = (t, a, b, c, d) => t <= a || t >= d ? 0 : t < b ? sm5((t - a) / (b - a)) : t <= c ? 1 : 1 - sm5((t - c) / (d - c));
  /* en fjær der stivheten og dempingen glir med tiden (fz(t) = [f, z]): stiv i et kast, myk ellers (followV i c3/383.js); ren funksjon av tiden */
  const fjV = (src, fz, t0) => { const dt = 1 / 240, M = 60, n = src(t0).length, marks = [], s = new Float64Array(2 * n); let at = -1;
    const st = k => { if (at < 0 || at > k) { if (!marks.length) { const v = src(t0), s0 = new Float64Array(2 * n); for (let j = 0; j < n; j++) s0[j] = v[j]; marks.push(s0); } const m = min(floor(k / M), marks.length - 1); s.set(marks[m]); at = m * M; }
      while (at < k) { const tt = t0 + at * dt, v = src(tt), q = fz(tt), w = TAU * q[0], z = q[1]; for (let j = 0; j < n; j++) { s[n + j] += (w * w * (v[j] - s[j]) - 2 * z * w * s[n + j]) * dt; s[j] += s[n + j] * dt; }
        at++; if (at % M === 0 && at / M === marks.length) marks.push(Float64Array.from(s)); } return s; };
    return t => t <= t0 ? Array.from(src(t)) : Array.from(st(max(0, Math.round((t - t0) / dt))).subarray(0, n)); };
  /* fikseringene: [tid, yaw, pitch, hoppets lengde] → [yaw, pitch] (sm5 i hvert hopp) */
  const fiks = (L, t) => { let y = L[0][1], p = L[0][2]; for (let i = 1; i < L.length; i++) { const q = L[i]; if (t <= q[0]) break; const k = sm5((t - q[0]) / (q[3] || 0.3)); y = mix(y, q[1], k); p = mix(p, q[2], k); } return [y, p]; };
  /* lesingen: blikket glir mot høyre langs linja og hopper tilbake (en sagtann med myk retur på 0,34 s), en linje ned for hver */
  const les = t => { const L = 2.3, R = 0.34, n = floor(t / L), a = t - n * L, ln = k => -0.55 * (((k % 5) + 5) % 5), r = a > L - R ? sm5((a - L + R) / R) : 0;
    return [7 * ((a > L - R ? 1 - r : a / (L - R)) - 0.5), mix(ln(n), ln(n + 1), r)]; };
  const lesW = t => (1 - sm5(seg(t, 4.95, 5.2))) + bump(t, 11.35, 11.8, 12.7, 13.3);
  /* akt 1: boka → døra (lyden i gangen 4,85) → klokka og byen → boka → (døsingen, rykket) → døra */
  const FIX1 = [[0, 5, -34.5], [5.12, -6.4, -5.6, 0.42], [7.9, 15.8, -2.6, 0.38], [11.05, 5, -33.5, 0.48], [Q.rykk + 0.02, -3.6, -4.6, 0.16], [15.4, -6.6, -6.8, 0.3]];
  /* det hodet gjør alene: [pitch, rull] (gjespet, døsingen med nikket, kastet i rykket, søvnen) */
  const HO1 = t => { const gj = bump(t, 9.45, 10.25, 10.5, 11.2), ds = t < Q.rykk ? sm5(seg(t, 12.85, 14.45)) : 0, nk = t < Q.rykk ? bump(t, 13.36, 13.54, 13.55, 13.7) : 0,
      kr = t >= Q.rykk ? 1 - sm5(seg(t, 15.05, 15.75)) : 0, sv = sm5(seg(t, 16.3, 18.35));
    return [6.5 * gj - 6.5 * ds - 2.4 * nk + 1.6 * kr - 0.6 * sv, -1.6 * gj + 4.6 * ds + 0.6 * nk - 1.8 * kr + 3.5 * sv]; };
  const KAST = t => { const k = bump(t, Q.rykk - 0.03, Q.rykk - 0.01, Q.rykk + 0.45, Q.rykk + 0.75); return [mix(0.9, 2.5, k), mix(0.78, 0.42, k)]; };   /* hodets fjær: stiv i kastet */
  /* akt 3: du setter deg opp, og øynene leter (døra, hjørnet han sto i, klokka), så rett fram */
  const FIX3 = [[0, -5, -6.5], [0.52, -7.5, -1.8, 0.3], [1.18, -18.5, 3.2, 0.36], [1.86, 14, -2.6, 0.42], [2.5, -1, 3.5, 0.4]];
  const blikkMake = S => { if (S.bl) return; S.bl = {
    h1: fjV(t => { const e = fiks(FIX1, t), o = HO1(t); return [e[0], e[1], o[0], o[1]]; }, KAST, 0),   /* [blikkets yaw og pitch, hodets egen pitch og rull] */
    h3: X.follow(t => fiks(FIX3, t), { f: 1.15, z: 0.76, t0: 0 }) }; };
  /* øynene i lammelsen: punktet i rommet de ser mot i tilstanden (og når), eller null */
  const EYE0 = [0, 0.99, 0], vinkel = p => { const dx = p[0] - EYE0[0], dy = p[1] - EYE0[1], dz = p[2] - EYE0[2]; return [Math.atan2(dx, -dz) / RAD, Math.atan2(dy, Math.hypot(dx, dz)) / RAD]; };
  const hodePkt = f => f && f.p ? [f.p[0], 1.72 + f.y, f.p[1]] : null;
  const NYTT = (t, n, a) => { const f = figAt(t);
    if (n === 0) return CLK; if (n === 1) return [DOOR.x1 - 0.05, 1.05, ZW]; if (n === 2) return [-0.35, 0.68, -2.3];
    if (n === 3) { const k = sm5(seg(t, stT0(3) + 0.25, stT1(3) + 0.1)), pz = mix(-7.0, -6.42, k), d = [0.08, 2.05 - HALL[1], pz - HALL[2]], s = (0.7 - HALL[1]) / d[1]; return [-0.25, 0.7, max(-3.0, min(-0.7, HALL[2] + d[2] * s))]; }
    if (n === 6 && f && f.vri && t > f.vri + 0.12) return [f.p[0] + 0.1, 1.5 + f.y, f.p[1] + 0.1];
    if (n === 7) return a < 1.25 ? [-0.28, 0.62, -1.6] : [0.12, 0.62, -1.02];
    if (n === 8 && a > 1.5) return [0, 0.66, mix(-2.05, -0.9, Math.sqrt(seg(t, stT0(8), Q.lukk))) + 0.15];
    return hodePkt(f); };
  const OYE = t => { if (!GM('oye')) return [0, 0];   /* etter Jazz kl. 23.4x: blikket står helt stille i lammelsen ('goye': øynene hopper mot det som er nytt) */
    const n = stAt(t), a = t - stT0(n), q = NYTT(t, n, a); if (!q) return [0, 0];
    const v = vinkel(q), g = [v[0] + 5, v[1] + 5.5].map(x => 4 * Math.tanh(0.26 * x / 4)), j = n === 3 ? sm5(seg(a, 0.42, 0.55)) : sm5(seg(a, 0.42, 0.52));
    /* de neste hoppene i samme tilstand: til ansiktet når hodet vris, til det andre søkket, ned til blekket */
    return [g[0] * j, g[1] * j]; };
  const EW = 0.45;   /* hvor mye av bildet øynene er (resten er hodet, som følger med fjæra) */
  const povN = (t, S) => { blikkMake(S); let yaw, pit, roll, y, z = 0, fov = 52, P = null;
    if (t < Q.vaakn) { const e = fiks(FIX1, t), r = les(t), w = lesW(t), h = S.bl.h1(t);
      /* bildet: hodet (fjæra) pluss 55 % av det øynene er foran hodet; hodets egne bevegelser (gjespet, døsingen, kastet) går bare gjennom fjæra */
      yaw = h[0] + EW * (e[0] + r[0] * w - h[0]); pit = h[1] + h[2] + EW * (e[1] + r[1] * w - h[1]); roll = h[3]; y = mix(1.12, 0.99, sm5(seg(t, 16.4, 18.3)));
      pit += 0.5 * sin(TAU * t / 4.4);
      P = [h[0], h[1] + h[2]]; }
    else if (t < Q.aapne) { yaw = -5; pit = -5.5; roll = 3.5; y = 0.99; fov = 46;
      const g = OYE(t); yaw += g[0]; pit += g[1]; pit += 0.18 * sin(TAU * t / 3.6); }
    else { const a = t - Q.aapne, e = fiks(FIX3, a), h0 = S.bl.h3(a), h = [h0[0] + EW * (e[0] - h0[0]), h0[1] + EW * (e[1] - h0[1])], up = bump(a, 0.12, 0.55, 0.7, 1.25); fov = mix(46, 52, sm5(seg(a, 0.2, 1.4))); roll = 3.5 * (1 - sm5(seg(a, 0.3, 1.3))); y = mix(0.99, 1.16, sm5(seg(a, 0.25, 1.4)));
      yaw = h[0]; pit = h[1] + 3.2 * up; P = [yaw, pit];
      if (t >= Q.smell) { const s = t - Q.smell, ut = t < Q.hold + 0.4 ? 0 : 1; pit = mix(5, 1.5, ut) + 3 * Math.exp(-6 * s) * cos(18 * s); yaw = mix(-1, 6, ut); z = 0.07 * (1 - Math.exp(-14 * s)); y = mix(1.16, 1.3, ut); fov = 52 * (1 - 0.07 * Math.exp(-7 * s)); P = null;
        /* gspark: hodet ditt kastes bakover i puta (10 cm bak, 5 cm ned, haka opp) på en stiv fjær og blir liggende presset der mens han kommer nærmere; linsa dytter inn 12 % */
        if (!GM('spark') && !ut) { const k = steg(s, 3.4, 0.5); z = 0.1 * k; y = 1.16 - 0.05 * k; pit = (GM('naer') ? 5 + 6 * k * Math.exp(-1.2 * s) : -3.5 + 2 * k) + 2.5 * Math.exp(-6 * s) * cos(18 * s); yaw = GM('naer') ? yaw : -2; fov = 52 * (1 - 0.12 * Math.exp(-6 * s)); } } }
    /* øynene sitter foran og over nakken: når hodet bøyes, flytter de seg (parallaksen i et ekte hode) */
    let px = 0, py = y, pz = z; if (P) { const f = dir(P[0], P[1]), u = dir(P[0], P[1] + 90); px = 0.12 * u[0] + 0.1 * f[0]; py = y - 0.12 + 0.12 * u[1] + 0.1 * f[1]; pz = z + 0.1 + 0.12 * u[2] + 0.1 * f[2]; }
    const d = dir(yaw, pit); return [px, py, pz, px + d[0], py + d[1], pz + d[2], fov, roll * RAD]; };
  const pov = (t, S) => GM('blikk') || !S ? povF(t) : povN(t, S);
  const povF = t => { let yaw, pit, roll, y, z = 0, fov = 52;
    if (t < Q.vaakn) {
      yaw = kf(t, [[0, 3], [Q.opp, 3], [Q.opp + 1.1, -6, io], [7.1, -6], [8.3, 17, io], [9.2, 16], [10.6, 8, io], [11.8, 3, io], [Q.rykk, 4], [Q.rykk + 0.16, -3, eo], [15.4, -6.5, io], [18.4, -5, io]]);
      pit = kf(t, [[0, -34], [Q.opp, -34], [Q.opp + 1.1, -7, io], [9.2, -6], [10.3, 1, io], [10.9, 0], [11.8, -31, io], [Q.glipp, -32], [13.95, -39, io], [Q.rykk, -40], [Q.rykk + 0.16, -3, eo], [15.4, -7, io], [16.6, -7], [18.4, -6.5, io]]);
      roll = kf(t, [[0, 0], [12.9, 0], [13.95, 3.5, io], [Q.rykk, 4], [Q.rykk + 0.16, -2.5, eo], [15.4, 0, io], [16.4, 0], [18.2, 3.5, io]]);
      y = kf(t, [[0, 1.12], [16.4, 1.12], [18.2, 0.99, io]]);
      pit += 0.5 * sin(TAU * t / 4.4); yaw += t < Q.opp ? 1.6 * sin(TAU * t / 1.9) : 0;   /* pusten, og øynene som leser */
    } else if (t < Q.aapne) { yaw = -5; pit = -5.5; roll = 3.5; y = 0.99; fov = 46;
      /* Låst: hodet kan ikke røres. Bare øynene flytter seg litt, i små sprang, mot det som er nytt */
      const n = stAt(t), a = t - stT0(n), G = [[0, 0], [0, 0], [0.6, 0.3], [0.8, -0.8], [-0.4, 0.6], [-3.2, 0.8], [-2.4, 1.2], [1.2, -1.6], [1.0, 0.8], [0.8, 1.6]][n], k = eo(seg(a, 0.5, 0.62));
      yaw += G[0] * k; pit += G[1] * k; pit += 0.18 * sin(TAU * t / 3.6);
    } else { const a = t - Q.aapne; fov = mix(46, 52, io(seg(a, 0.2, 1.4))); roll = 3.5 * (1 - io(seg(a, 0.3, 1.3))); y = mix(0.99, 1.16, io(seg(a, 0.25, 1.4)));
      yaw = kf(a, [[0, -5], [0.5, -5], [1.2, -9, io], [1.9, 15, io], [2.3, 14], [2.9, -1, io]]); pit = kf(a, [[0, -6.5], [1.3, -5, io], [1.7, -4], [2.6, 3, io], [Q.smell - Q.aapne, 6, io]]);
      if (t >= Q.smell) { const s = t - Q.smell, ut = t < Q.hold + 0.4 ? 0 : 1; pit = mix(5, 1.5, ut) + 3 * Math.exp(-6 * s) * cos(18 * s); yaw = mix(-1, 6, ut); z = 0.07 * (1 - Math.exp(-14 * s)); y = mix(1.16, 1.3, ut); fov = 52 * (1 - 0.07 * Math.exp(-7 * s)); } }
    const d = dir(yaw, pit); return [0, y, z, d[0], y + d[1], z + d[2], fov, roll * RAD]; };

  /* ---------- Boka etter Fable (gbok; oppdrag 1: «tyngde når den glipper og faller … følge hendene som holder den») ----------
     Hendene holder den: målet [x, y, z, vipp, drei] (samme stillinger som Fable sine nøkler) følges av en fjær (2 Hz, z 0,62: hender, ikke en plate), og mens du leser,
     synker den sakte en centimeter og vippes litt, og rettes opp med et lite rykk (et nytt grep) hvert 2,7 s, med et skjelv under 3 Hz. Den senkes når du ser opp, og
     glipper mot ansiktet når du døser. I rykket 14,7 slipper hendene: den har farten hendene ga den og et kast oppover, og faller fritt (9,81 m/s²) mens den snurrer,
     ut av bildet nedover til høyre. */
  const BOKK = [[0, 0.04, 0.83, -0.36, -0.5, 0], [5.45, 0.04, 0.83, -0.36, -0.5, 0], [6.65, 0.03, 0.76, -0.48, -1.02, 0.03], [10.95, 0.03, 0.76, -0.48, -1.02, 0.03],
    [11.85, 0.04, 0.82, -0.37, -0.52, 0], [13.0, 0.04, 0.82, -0.37, -0.52, 0], [13.95, 0.05, 0.9, -0.27, -0.2, -0.03], [Q.rykk, 0.05, 0.92, -0.26, -0.16, -0.04]];
  const bokMaal = t => { let i = 0; while (i < BOKK.length - 1 && t >= BOKK[i + 1][0]) i++; const a = BOKK[i], b = BOKK[min(i + 1, BOKK.length - 1)], k = b === a ? 0 : sm5(seg(t, a[0], b[0])), r = a.slice(1).map((v, j) => mix(v, b[j + 1], k));
    /* grepet: synker sakte og rettes opp (bare mens du leser) */
    const lw = (1 - seg(t, 4.9, 5.3)) + bump(t, 11.9, 12.2, 12.8, 13.1), P = 2.7, g = (t + 0.9) % P / P, sag = g < 0.9 ? g / 0.9 : 1 - sm5((g - 0.9) / 0.1);
    r[1] -= 0.012 * sag * lw; r[3] -= 0.03 * sag * lw; r[1] += 0.0016 * X.noise(t, 71, 1.3); r[0] += 0.0012 * X.noise(t, 72, 1.1); return r; };
  const BTR = Q.rykk + 0.03;   /* hendene slipper */
  const bokAt = (S, t) => { if (!S.bk) S.bk = X.follow(bokMaal, { f: 2.0, z: 0.62, t0: 0 });
    if (t < BTR) { const r = S.bk(t); return [r[0], r[1], r[2], r[3], r[4], 0, 1]; }
    const h = 1 / 120, p = S.bk(BTR), q = S.bk(BTR - h), v = p.map((x, j) => (x - q[j]) / h), u = t - BTR;
    /* farten fra hendene pluss kastet i rykket (opp, til høyre, litt fra deg), og snurringen */
    const vx = v[0] + 0.42, vy = v[1] + 0.62, vz = v[2] - 0.12, y = p[1] + vy * u - 4.905 * u * u;
    return [p[0] + vx * u, y, p[2] + vz * u, p[3] + (v[3] - 6.2) * u, p[4] + (v[4] + 2.4) * u, -1.6 * u, u < 0.55 && y > 0.3 ? 1 : 0]; };

  /* ---------- Skumlere fra døra åpnes (Opus 1.12, oppdrag 2) ----------
     Pæra (gpendel): han strøk forbi den i gangen da skyggen kom (26,6), og fra da svinger den, 0,35 Hz i en svak ellipse på en snor på 45 cm (den løftes litt ytterst),
     med utslaget etter hvor nær han er (glatt over blunkene, 10–26 cm), så lyskilen og skyggen hans gynger over dyna. I smellet slår døra den i gang på nytt. */
  const PA = [0, 0, 0, 0.1, 0.12, 0.15, 0.2, 0.2, 0.22, 0.26];
  const pendA = t => { if (t >= Q.lukk) return 0; let i = -1; for (let k = 0; k < PAR.length; k++) if (t >= PAR[k][0]) i = k; if (i < 2) return 0;
    const a = PA[i] || 0, b = PA[i + 1] || 0, u = sm5(seg(t, PAR[i][0], PAR[i][1] + 0.05)); return (i === 2 ? u : 1) * mix(i === 2 ? 0 : a, b, u); };
  const hallP = t => { const HALL = hallB(); if (GM('pendel')) return HALL; const t0 = PAR[2][0]; let a = pendA(t), ph = TAU * 0.35 * (t - t0);
    if (t >= Q.smell) { const s = t - Q.smell; a = 0.3 * Math.exp(-0.9 * s) * sm5(s / 0.12); ph = TAU * 0.35 * s - 0.4; }
    const x = a * sin(ph), z = 0.3 * a * sin(ph + 1.2); return [HALL[0] + x, HALL[1] + (x * x + z * z) / 0.9, HALL[2] + z]; };
  /* Flimmeret (gflimmer): 0,9 s før blunket som flytter ham, faller lyset i gangen til 6 % på to bilder, ligger nede i 0,2 s, og blaffer opp igjen; da er øyet hans (et
     svakt glimt) det eneste som synes. Før tilstandene 3, 4, 5, 6, 8 og 9 (ikke før han er borte), høyst ett blink i sekundet. */
  const FLIM = [2, 3, 4, 5, 7, 8];
  const flimA = t => { if (GM('flimmer')) return 0; for (const i of FLIM) { const a = t - (PAR[i][0] - 0.9); if (a > 0 && a < 0.38) return a < 0.065 ? eo(a / 0.065) : a < 0.27 ? 1 : 1 - sm5((a - 0.27) / 0.11); } return 0; };
  /* Klokka (gklokke): kolonet blinker (0,5 s på, 0,5 av) som på en ekte klokke, og står stille når han er i rommet (fra tilstand 5) og fra blekket i oppvåkningen */
  const kolon = t => GM('klokke') || (t >= PAR[4][1] && t < Q.aapne) || t >= Q.tone ? 1 : (t % 1) < 0.5 ? 1 : 0;
  /* Dyna (gdyne): mens han er borte (tilstand 7), er den dratt 25 cm mot fotenden, og den glir 9 cm til mens du ser på (søkkene står der de står) */
  const dragAt = t => GM('dyne') || t < PAR[6][0] || t >= Q.aapne ? 0 : 0.25 * sm5(seg(t, PAR[6][0], PAR[6][1])) + 0.09 * sm5(seg(t, stT0(7) + 0.35, stT1(7) - 0.1));

  /* Den falske lettelsen (glette): lampa dør (52,4), og etter 0,3 s i mørket blaffer den på igjen i 0,2 s: rommet er tomt. Så svart igjen, og på smellet er han der. */
  const LETT0 = Q.blunk + 0.32, LETT1 = LETT0 + 0.2;
  const LETT = t => t < LETT0 || t >= LETT1 + 0.07 ? 0 : t < LETT0 + 0.035 ? 0.82 * eo((t - LETT0) / 0.035) : t < LETT1 ? 0.82 + 0.06 * sin(TAU * 19 * (t - LETT0)) : 0.82 * (1 - eo((t - LETT1) / 0.07));

  /* ---------- Filmen ---------- */
  const lin = h => K.hex(h).map(v => Math.pow(v, 2.2)), setV = (u, c, k) => u.value.set(c[0] * k, c[1] * k, c[2] * k);
  const HALLC = lin('#dfeaff'), LAMPC = lin('#ffb468'), PATC = lin('#9fc4e8');
  const doorF = t => { const d0 = Q.smell - (GM('naer') ? 0 : 0.06); if (t >= d0) { const s = t - d0; return 1.86 * (1 - Math.exp(-22 * s) * cos(26 * s)); } if (t >= Q.lukk + 0.15) return 0; if (t < Q.glott) return 0; if (t < Q.bytte) return 0.2; if (t < Q.vaakn) return 0.1;
    return [0.1, 0.3, 0.62, 1.83, 1.86, 1.86, 1.86, 1.86, 1.86, 1.86][stAt(t)]; };
  /* Etter Fable (gdor): døra går mens øynene er lukket, men det siste stykket (rundt en firedel) går idet de åpnes, så du rekker nesten å se den gå. En tung dør: den
     følger en dempet fjær fra midt i blunket (1,4 Hz, z 0,62: treghet og et lite etterslag), og den store åpningen (26,7) slår i dørstopperen og spretter tilbake.
     Gløttet 14,17 kryper opp på et sekund mens du døser (lyden på 14,17). */
  const DANG = [0.1, 0.3, 0.62, 1.83, 1.86, 1.86, 1.86, 1.86, 1.86, 1.86], DSTOP = 1.9;
  const doorN = t => { if (t >= Q.smell - 0.06 || t >= Q.lukk + 0.15) return doorF(t); if (t < Q.glott - 0.25) return 0; if (t < Q.bytte) return 0.2 * steg(t - (Q.glott - 0.25), 0.72, 0.7); if (t < Q.vaakn) return 0.1;
    let a = DANG[0]; for (let i = 0; i < PAR.length; i++) { const s0 = (PAR[i][0] + PAR[i][1]) / 2 - 0.09; if (t < s0) break; a = DANG[i] + (DANG[i + 1] - DANG[i]) * steg(t - s0, 1.4, 0.62); }
    return a > DSTOP ? DSTOP - (a - DSTOP) * 0.55 : a; };
  const doorAng = t => GM('dor') ? doorF(t) : doorN(t);
  G3D.def('c3:491', {
    len: LEN, hold: 1, R: Q.brol, at: 0, mus: { song: 'Born Sinister', auto: Q.pust + 1.5, next: { fade: 0.6, gap: 0.3, at: 2.6, hit: 5.14 } },
    fig: 2, models: ['darkrai'], edge: null, env: { rim: '#dfeaff', glow: '#000000', fog: '#020308', glowH: 1, ink: '#020203' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; room(T, S); wood(T, S, { fri: [[0, 0.07, Math.atan2(2.15, 6.47), 8 * RAD]] }); makeFig(T, S); return S; },
    act(S, t, o) { K.near(0.06); K.far(500); const U = K.U(), R = S.RU, n = stAt(t), natt = t >= Q.bytte && t < Q.aapne, vaak = t >= Q.aapne && t < Q.smell, sm = t >= Q.smell, sk = SKOG(t), dz = sk ? sm5(seg(t, Q.hold + 0.6, Q.hold + 2.5)) : 0;
      U.uFog.value.set(60, 300, 0); U.uDisB.value = 0;
      /* lysene */
      const lampe = t < Q.lampe ? 1 : t < Q.bytte ? kf(t, [[Q.lampe, 1], [Q.lampe + 0.08, 0.25], [Q.lampe + 0.2, 0.8], [Q.lampe + 0.5, 0.5, io], [Q.lampe + 0.9, 0, io]]) : vaak ? kf(t, [[Q.aapne, 1.15], [Q.tone, 1.15], [Q.tone + 0.5, 0.8, io], [Q.blunk - 0.12, 0.72], [Q.blunk, 0, eo]]) + (GM('lette') ? 0 : LETT(t)) : 0;
      const gang = t >= Q.lampe + 0.55 && t < Q.bytte ? 0.8 * eo(seg(t, Q.lampe + 0.55, Q.lampe + 0.62)) : natt ? 1 : sk ? 2.6 * (1 - seg(t, Q.hold + 0.45, Q.hold + 1.3)) : sm ? 2.6 : 0;
      const fl = flimA(t), hp = hallP(t); R.uHp.value.set(hp[0], hp[1], hp[2]); S.bulb.position.set(hp[0], hp[1], hp[2]);
      setV(R.uLc, LAMPC, 2.6 * lampe); setV(R.uHc, HALLC, 10 * gang * (1 - 0.94 * fl)); if (sk) { R.uLp.value.set(MOON[0] * 30, MOON[1] * 30, MOON[2] * 30); setV(R.uLc, lin('#b9d2ff'), 110 * dz); } else R.uLp.value.set(LAMP[0], LAMP[1], LAMP[2]); setV(R.uPc, PATC, natt ? 0.34 : vaak ? 0.05 : t < Q.bytte ? 0.03 : 0.2);
      const am = natt ? 0.006 : sk ? mix(0.012, 0.05, dz) : sm ? 0.012 : 0.004 + 0.012 * lampe; R.uAmbT.value.set(0.55 * am, 0.7 * am, am); R.uAmbB.value.set(0.4 * am, 0.5 * am, 0.8 * am);
      R.uHaze.value = natt || sm || gang > 0 ? 0.0052 : 0; S.mote.material.uniforms.uMote.value = natt ? 0.8 : sm ? 0.6 * (1 - dz) : 0;
      R.uDiss.value = dz; S.wood.visible = sk; if (sk) { S.water.position.y = mix(-0.25, 0.2, sm5(seg(t, Q.hold + 0.5, Q.hold + 2.2))); S.WU.uMist.value = mix(0.25, 1, dz); const f = figAt(t); if (f && f.p) S.WU.uRg.value[1].set(f.p[0], f.p[1], 1, 0.4); }
      /* øynene venner seg til mørket */
      const ad = natt ? mix(0.3, 1, eo(seg(t - sistAapnet(t), 0.05, 1.0))) : 1; R.uExp.value = (natt ? 1.5 : sm ? 1.2 : 1.05) * ad; R.uLift.value = 0.014;
      S.bulb.material.uniforms.uBc.value.set(1, 1, 1).multiplyScalar(gang > 0 ? min(1, gang) * (1 - 0.94 * fl) : 0.02); S.bulb.visible = !sk || dz < 0.5;
      /* døra, klokka, byen */
      const da = doorAng(t); S.leaf.rotation.y = -da; R.uLeaf.value.y = da;
      S.clkM.uniforms.uMap.value = S.clkT[(t < Q.bytte ? 0 : 1) + (kolon(t) ? 0 : 2)]; S.clkM.uniforms.uEm.value = natt ? 1.5 : 1;
      S.cityM.uniforms.uLit.value = t < 10.6 ? 1 : t < 14.4 ? 0.62 : t < Q.bytte ? 0.34 : natt ? (GM('plass') ? max(0.04, 0.24 - 0.025 * n) : max(0.1, 0.3 - 0.025 * n)) : 0.02; S.cityM.uniforms.uEm.value = natt && !GM('plass') ? 1.9 : 1;
      /* boka: holdt opp, senket, glipper mot ansiktet, blir liggende på dyna */
      const B = S.book; if (GM('bok')) { const by = kf(t, [[0, 0.83], [Q.opp, 0.83], [Q.opp + 1.2, 0.76, io], [11.0, 0.76], [11.9, 0.82, io], [Q.glipp, 0.82], [13.95, 0.9, ei], [Q.rykk, 0.92], [Q.rykk + 0.3, 0.8, eo], [Q.rykk + 0.75, 0.2, ei]]);
      const bz = kf(t, [[0, -0.36], [Q.opp, -0.36], [Q.opp + 1.2, -0.48, io], [11.0, -0.48], [11.9, -0.37, io], [Q.glipp, -0.37], [13.95, -0.27, ei], [Q.rykk, -0.26], [Q.rykk + 0.35, -0.62, eo]]);
      const bx = kf(t, [[0, -0.5], [Q.opp, -0.5], [Q.opp + 1.2, -1.02, io], [11.0, -1.02], [11.9, -0.52, io], [Q.glipp, -0.52], [13.95, -0.2, ei], [Q.rykk, -0.16], [Q.rykk + 0.3, -1.2, eo], [Q.rykk + 0.75, -2.4, ei]]);
      B.position.set(0.04 + kf(t, [[0, 0], [Q.rykk, 0], [Q.rykk + 0.3, 0.45, eo], [Q.rykk + 0.75, 1.05]]), by, bz); B.rotation.set(bx, 0, kf(t, [[0, 0], [Q.rykk, 0.02], [Q.rykk + 0.75, 1.3, eo]])); B.visible = t < Q.rykk + 0.8; }
      else { const b = bokAt(S, t); B.position.set(b[0], b[1], b[2]); B.rotation.set(b[3], b[5] || 0, b[4]); B.visible = b[6] > 0; }
      /* dyna puster, og synker der noe tynger */
      S.DU.uBr.value = sin(TAU * t / 4.4); S.DU.uDrag.value = dragAt(t); S.DU.uD2.value = GN('dyne2') ? 0 : 1;
      const dn = S.DU.uDent.value; dn[0].set(-0.28, -1.6, n === 7 && natt ? 0.11 * eo(seg(t, stT0(7) + 0.5, stT0(7) + 1.5)) : 0, 0.26); dn[1].set(0.12, -1.02, n === 7 && natt ? 0.1 * eo(seg(t, stT0(7) + 1.3, stT0(7) + 2.0)) : 0, 0.24);
      S.DU.uInk.value.set(n >= 8 && natt ? mix(-2.05, -0.9, Math.sqrt(seg(t, stT0(8), Q.lukk))) : -9, n >= 8 && natt ? 1 : 0, 0.55, 0);
      { const ik = t - (Q.tone - 0.9), on = !GN('blekk') && ik > 0 && t < Q.smell; for (const m of S.ikP) { m.visible = on; if (on) m.material.uniforms.uIk.value.set(ik, m.material.uniforms.uIk.value.y, min(1, lampe), 1); } }
      /* han: mørk, med kantlys fra gangen */
      poseFig(S, t); const D = S.D;
      U.uKeyC.value.setRGB(0.05, 0.06, 0.085); U.uShC.value.setRGB(0.012, 0.014, 0.022); U.uKey.value.set(-0.1, 0.5, -0.85).normalize(); U.uRim.value.set(0, 0.25, -1).normalize(); U.uRimK.value = (natt || sm ? 1 : 0) * (S.fq && S.fq.rim != null ? S.fq.rim : 1); U.uGlow.value = 0;
      { const f = S.fq; if (f && f.p) { if (f.rimW) U.uRim.value.set((WIN.x0 + WIN.x1) / 2 - f.p[0], 1.1, ZW - f.p[1]).normalize(); else U.uRim.value.set(hp[0] - f.p[0] + 0.25 * (0 - f.p[0]), 2.6, (hp[2] - f.p[1]) * 0.55 + 0.6).normalize(); } }
      if (sk) { U.uKeyC.value.setRGB(mix(0.05, 0.2, dz), mix(0.06, 0.25, dz), mix(0.085, 0.36, dz)); U.uShC.value.setRGB(0.02, 0.024, 0.04); U.uKey.value.set(MOON[0], MOON[1], MOON[2]); U.uRim.value.set(0.3, 0.25, -1).normalize(); U.uRimC.value.setRGB(0.62, 0.74, 0.95); }
      const ey = S.eyeK = sm ? (GM('naer') ? eo(seg(t, Q.smell + 0.02, Q.smell + 0.1)) : eo(seg(t, Q.smell - 0.01, Q.smell + 0.06))) : natt && n === 9 ? max(0.3 * io(seg(t, stT0(9) + 0.5, stT0(9) + 1.2)), 0.32 * fl) : natt ? 0.32 * fl : 0; if (!GN('holdning') && natt && !sm) { const a = t - stT0(n), q = n === 5 ? 0.14 * sm5(seg(a, 0.6, 1.8)) : n === 6 ? 0.32 * (ST[6] && ST[6].vri ? vri(t, ST[6].vri) : 0) : n === 8 ? 0.3 + 0.08 * sm5(seg(a, 0.3, 2.2)) : n === 9 ? 0.4 + 0.3 * sm5(seg(a, 0.2, 1.8)) : 0;
        S.eyeK = max(ey, q * (1 - 0.6 * fl)); }   /* øyet er det som er ham i mørket: det holdes til det leses når han snur seg (prinsipp 3) */
      { const ey = S.eyeK; D.eye(0, GM('oyne') ? (ey > 0.6 ? 0 : ey > 0.1 ? 0.75 : 0.5) : 0, ey); } oyeK(D, t);   /* øyet alltid åpent (det smale var et halvlukket lokk som så trist ut); 'goyne': Fable sine */
      /* Gatelyset (ggate, runde 2): feltet fra vinduet på høyre vegg falt vannrett mot hjørnet ved døra og traff bare veggen. Nå kommer det ovenfra (en gatelykt
         utenfor) og legger et skrått vindu av kaldt lys over fotenden av senga, med sprossene som skygge: der hånda hans tar dyna (34,6–37,2), der dyna dras og synker
         (37,5–39,6), og der han står på fotenden med armene lavt og blekket kryper (39,8–42,5). Over deg (42,9) er han ute av det igjen. Lyset har en grunn, og det
         som skjer i mørket, skjer nå i det (FABLE prinsipp 1 og 3). */
      if (GN('gate')) R.uPd.value.set(-1, 0.06, -1.25); else R.uPd.value.set(-1, -0.42, -0.85);
      /* runde 2: gangen (ggang) og lyset på ham (gform) */
      { const nyF = !GN('form'), nyG = !GN('gang'), FU = S.FU, f = S.fq, bak = (natt || sm ? 1 : 0) * min(1.6, gang) * (1 - 0.94 * fl) * (sk ? 1 - dz : 1);
        R.uHallW.value.set(nyG ? 0.4 : 0, 0.6, 0.22, nyG ? 0.9 : 0); if (nyG) R.uHaze.value *= 0.62; S.hallM.uniforms.uKind.value = nyG ? 7 : 0; S.hallX.visible = nyG && !(sk && dz > 0.5);
        if (nyG) { const top = [HALLN[0], 2.75, HALLN[2]], dx = hp[0] - top[0], dy = hp[1] + 0.05 - top[1], dzz = hp[2] - top[2], L = Math.hypot(dx, dy, dzz); S.cord.position.set(top[0] + dx / 2, top[1] + dy / 2, top[2] + dzz / 2); S.cord.scale.set(1, L, 1);
          S.cord.quaternion.setFromUnitVectors(S.vUp || (S.vUp = new S.T.Vector3(0, 1, 0)), (S.vTmp || (S.vTmp = new S.T.Vector3())).set(dx / L, dy / L, dzz / L)); S.sock.position.set(hp[0] + dx / L * -0.0, hp[1] + 0.07, hp[2]); S.sock.quaternion.copy(S.cord.quaternion); }
        S.bak = bak; R.uSilC.value.set(0.085, 0.11, 0.16).multiplyScalar(bak * (0.4 + 0.6 * ad));
        if (FU) { FU.uR2a.value.set(nyF ? 0.95 * min(1, bak) : 0, KN('krage') ? 0.88 : 0, nyF && natt ? 1 : 0, nyF ? 1 : 0); FU.uR2h.value.set(0.25, 0.32, 0.45).multiplyScalar(nyF ? min(1.2, bak) : 0); FU.uR2p.value.set(0.4, 0.56, 0.82).multiplyScalar(0.32);
          if (nyF) U.uRimK.value *= 0.4;
          if (nyF && f && f.p && !sk) { const bk = c01(1.33 + 0.31 * f.p[1]) * min(1, bak); if (KN('krage')) U.uLavaC.value.setRGB(0.1, 0.32, 0.5); else U.uLavaC.value.setRGB(0.3, 0.38, 0.52); U.uGlow.value = 0.3 * bk; U.uGlowH.value = 1.7; U.uLavaY.value = 0.55; } } }
      if (G3D.dbg491 && G3D.dbg491.lys) { U.uKeyC.value.setRGB(1, 1, 1); U.uShC.value.setRGB(0.45, 0.45, 0.5); U.uKey.value.set(0.3, 0.6, 0.7).normalize(); U.uRimK.value = 0; D.eye(0, 0, 0.3); R.uExp.value = 3; setV(R.uLc, LAMPC, 3); R.uHaze.value = 0; setV(R.uHc, HALLC, 0); R.uAmbT.value.set(0.3, 0.3, 0.3); R.uAmbB.value.set(0.2, 0.2, 0.2); } },
    shots: [[0, (S, u, a, t) => { const c = G3D.dbg491 && G3D.dbg491.cam ? G3D.dbg491.cam : pov(t, S); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
      /* omrisset hans sett fra lyset i gangen (skyggen på rommet og hullet i lysstøvet) */
      const f = S.fq, R = S.RU, D = S.D;
      if (f && f.sk && !GM('skygge')) { const L = S.lcam, H = hallP(t), cy = S.dy + f.y + 1.15, dx = f.p[0] - H[0], dz = f.p[1] - H[2], dist = Math.hypot(dx, cy - H[1], dz);
        L.position.set(H[0], H[1], H[2]); L.up.set(0, 1, 0); L.lookAt(f.p[0], cy, f.p[1]); L.fov = min(150, 2 * Math.atan(1.75 / max(0.3, dist)) / RAD * 1.1); L.updateProjectionMatrix(); L.updateMatrixWorld(true);
        const v = D.root.visible; D.root.visible = true; K.snap(S.sh, S.scene, L, 1); D.root.visible = v;
        R.uSM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); R.uShP.value.set(max(0.2, dist - 0.55), 1, 0.035, 0); }
      else R.uShP.value.y = 0;
      /* omrisset hans fra filmens kamera (gform): røyken rundt ham og kanten langs silhuetten leser det */
      { const FU = S.FU; if (!GN('form') && D.root.visible && f && f.p && FU) { const C2 = S.scam, cp = K.camPos(); C2.position.copy(cp); K.face(C2); C2.fov = c[6] || 40; C2.updateProjectionMatrix(); C2.updateMatrixWorld(true);
          R.tSil.value = S.tom; K.snap(S.sil, S.scene, C2, 1); R.tSil.value = S.sil.texture;
          const H = hallP(t), bp = K.proj(H[0], H[1], H[2]), dist = Math.hypot(f.p[0] - cp.x, S.dy + f.y + 1.15 - cp.y, f.p[1] - cp.z);
          FU.uR2b.value.set(bp.z < 1 ? bp.x / 512 : 0.5, bp.z < 1 ? 1 - bp.y / 384 : 2, 1.9, 2.4); R.uSilK.value.set(0.9, 0.75, mix(10, 4.5, c01((dist - 1) / 5)), dist); }
        else { R.tSil.value = S.tom; R.uSilK.value.set(0, 0, 5, 3); } }
      if (!S.eyeMk && D.root.visible) S.eyeMk = eyeMark(S);
      if (S.eyeMk) { const v = S.eyeMk.getWorldPosition(new S.T.Vector3()); S.eyeP = K.proj(v.x, v.y, v.z); S.eyeY = c01((S.eyeP.y - 150) / 110) * 110 + 150; }
      S.post.vig = 0.3; if (t >= Q.smell) { S.post.sh = GM('spark') ? X.hk(S, t, Q.smell, 0.7, 2.4, 'e') : X.hk(S, t, Q.smell, 0.5, 3.4, 's', [0, 1.4, -0.7]) + X.hk(S, t, Q.smell + 0.15, 0.6, 1.4, 'e', [0, 1.4, -0.5]); S.post.fl = 0.18 * hit(t, Q.smell, 0.09); S.post.flc = '#cfe6ff'; } }]],
  });
  const SKIN = { bg: '#05060a', top: '#8fd8ff', bot: '#3a0c10', cap: '#c8372e', grad: ['#ffffff', '#bfe9ff', '#5aa6d8'], lv: '#e2f3ff', ink: [3, 4, 8] };
  const TXT = [[19.0, Q.vaakn - 0.25, 'You are asleep.'], [20.3, 23.4, 'You can’t move.'], [Q.aapne + 0.35, Q.tone - 0.1, 'You wake up.']];
  const nz = (x, sd) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(rnd(i, sd), rnd(i + 1, sd), u); };
  /* Gjennom øyelokkene (45,17–49,8): lyset fra gangen er et rødbrunt skjær, og noe bøyer seg over deg og tar det */
  const lids = (g, t) => { if (t < Q.slag || t >= Q.aapne) return; const a = t - Q.slag, on = eo(seg(a, 0, 0.12)), warm = seg(t, Q.aapne - 0.75, Q.aapne - 0.5), lv = on * (0.55 + 0.06 * sin(TAU * t / 3.9)) * (1 - 0.35 * warm) + 0.5 * warm;
    const gr = g.createRadialGradient(232, 176, 10, 232, 176, 330); gr.addColorStop(0, `rgba(${floor(mix(150, 205, warm) * lv)},${floor(mix(46, 96, warm) * lv)},${floor(mix(26, 40, warm) * lv)},1)`); gr.addColorStop(0.55, `rgba(${floor(64 * lv)},${floor(15 * lv)},${floor(10 * lv)},1)`); gr.addColorStop(1, 'rgba(8,1,1,1)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    /* skyggen: hodet og skuldrene hans, myke, som senker seg over skjæret ovenfra (45,9–47,3), blir liggende og puster, og er borte når lyset slås på */
    const dn = sm5(seg(t, Q.slag + 0.7, Q.slag + 2.15)) * (1 - seg(t, Q.aapne - 0.8, Q.aapne - 0.55)), br = 1 + 0.035 * sin(TAU * t / 2.6); if (dn <= 0) return;
    const y = mix(-260, 150, dn), blob = (x, yy, r, al) => { const q = g.createRadialGradient(x, yy, r * 0.35, x, yy, r); q.addColorStop(0, `rgba(2,0,0,${al})`); q.addColorStop(1, 'rgba(2,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, yy - r, r * 2, r * 2); };
    blob(240, y - 150, 330 * br, 0.97); blob(238, y + 40, 150 * br, 0.97); blob(120, y - 30, 190 * br, 0.9); blob(370, y - 30, 190 * br, 0.9); blob(243, y - 190, 120, 0.95); };
  /* Blekket ovenfra (51,5–53,18): tråder som synker ned i bildet som blekk i vann. Hodet på hver tråd velter seg ut til en ring som deler seg, og de er smale øverst */
  const INK = Array.from({ length: 11 }, (_, i) => ({ x: 26 + 460 * ((i * 0.618 + 0.13) % 1), t0: Q.tone - 0.3 + 1.05 * rnd(i, 81) * (i ? 1 : 0), v: 120 + 150 * rnd(i, 82), w: 3.2 + 5 * rnd(i, 83), sd: i * 7.3 }));
  /* én sky som synker: stilken (smal øverst), og fronten som en klokke med kanten rullet opp og inn (virvelringen fra siden), i myke lag */
  const plume = (g, x0, y0, L, w, sd, t, a, lvl) => { const wob = yy => x0 + (13 * (nz(yy * 0.013 + sd + t * 0.12, 5) - 0.5) + 6 * sin(yy * 0.028 + sd + t * 0.6)) * c01(yy / 60);
    for (const [wk, al] of [[2.6, 0.2], [1.7, 0.35], [1, 0.9]]) { g.strokeStyle = `rgba(1,2,5,${al})`; for (let yy = 0; yy < L; yy += 8) { const k = c01(yy / max(L, 1)); g.lineWidth = max(0.7, w * wk * (0.16 + 0.84 * k * k * k)); g.beginPath(); g.moveTo(wob(yy), y0 + yy); g.lineTo(wob(min(L, yy + 8.6)), y0 + min(L, yy + 8.6)); g.stroke(); } }
    const hx = wob(L), hy = y0 + L, gr = c01(a / 1.5), R = w * (1.5 + 2.6 * gr), H = R * (0.95 - 0.35 * gr);
    for (const [k, al] of [[1.4, 0.14], [1.18, 0.28], [1, 0.92]]) { g.fillStyle = `rgba(1,2,5,${al})`; g.beginPath(); g.moveTo(hx - R * k, hy - H * 0.1);
      g.bezierCurveTo(hx - R * k * 1.05, hy + H * 1.2 * k, hx + R * k * 1.05, hy + H * 1.2 * k, hx + R * k, hy - H * 0.1);   /* fronten: rund og tung */
      g.bezierCurveTo(hx + R * k * 0.9, hy - H * 0.55, hx + R * 0.3, hy - H * 0.2, hx, hy - H * 0.75); g.bezierCurveTo(hx - R * 0.3, hy - H * 0.2, hx - R * k * 0.9, hy - H * 0.55, hx - R * k, hy - H * 0.1); g.fill(); }
    /* ringen deler seg: to nye, mindre skyer synker videre fra kantene */
    if (lvl < 1 && a > 0.75) for (const sx of [-1, 1]) plume(g, hx + sx * R * 0.72, hy + H * 0.5, 34 * Math.sqrt(a - 0.75) * (1 + 0.4 * rnd(sd, sx + 3)), w * 0.55, sd + sx * 3.1, t, a - 0.75, lvl + 1); };
  const ink = (g, t) => { if (t < Q.tone - 0.35 || t >= Q.smell) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const q of INK) { const a = t - q.t0; if (a > 0) plume(g, q.x, -14, q.v * Math.sqrt(a) * 1.3, q.w, q.sd, t, a, 0); }
    g.restore(); };
  /* Mørket som lukker seg ovenfra og nedenfra til bare en glipe rundt øyet er igjen (Dark Void: du sovner mot din vilje), og som åpner seg igjen på skogen */
  const SLIT = t => t < Q.smell + 0.75 ? 0 : t < Q.hold ? 0.84 * sm5(seg(t, Q.smell + 0.75, Q.navn - 0.12)) : t < Q.hold + 0.45 ? mix(0.84, 1, sm5(seg(t, Q.hold, Q.hold + 0.35))) : 1 - sm5(seg(t, Q.hold + 0.7, Q.hold + 1.9));
  const dark = (g, S, t) => { const k = SLIT(t); if (k <= 0.002) return; if (k >= 0.995) { g.fillStyle = 'rgb(1,1,3)'; g.fillRect(0, 0, 512, 384); return; } const cy = t < Q.hold + 0.45 ? (S.eyeY == null ? 215 : S.eyeY) : 200, open = (1 - k);
    /* kanten er blekk: en langsom bølge, og noen tunger som siger lenger enn resten; myk i fem lag */
    const edge = (yb, sgn, sd) => { g.beginPath(); g.moveTo(-4, sgn > 0 ? -4 : 388); for (let x = -4; x <= 516; x += 5) g.lineTo(x, yb + sgn * (22 * (nz(x * 0.012 + sd + t * 0.22, 3) - 0.5) + 34 * Math.pow(nz(x * 0.031 + sd * 2 - t * 0.12, 9), 4))); g.lineTo(516, sgn > 0 ? -4 : 388); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(1,1,3,1)'; g.shadowBlur = 22; g.fillStyle = 'rgb(1,1,3)'; edge(cy - open * (cy + 60) - 10, 1, 1.7); g.fill(); edge(cy + open * (384 - cy + 60) + 10, -1, 6.1); g.fill(); g.restore(); };
  const eyeGlow = (g, S, t) => { const k = (S.eyeK || 0) * (S.D.root.visible ? 1 : 0), p = S.eyeP; if (k <= 0.02 || !p || p.z >= 1) return; const pu = 0.85 + 0.15 * sin(TAU * t / 0.79), far = c01(1 - (S.fq && S.fq.p ? -S.fq.p[1] : 1) / 7), r = (14 + 30 * far) * k;
    g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); q.addColorStop(0, `rgba(170,245,255,${0.5 * k * pu})`); q.addColorStop(0.35, `rgba(40,190,255,${0.3 * k * pu})`); q.addColorStop(1, 'rgba(0,60,120,0)'); g.fillStyle = q; g.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    const w = r * 2.6, q2 = g.createLinearGradient(p.x - w, 0, p.x + w, 0); q2.addColorStop(0, 'rgba(0,120,255,0)'); q2.addColorStop(0.5, `rgba(120,220,255,${0.3 * k * pu})`); q2.addColorStop(1, 'rgba(0,120,255,0)'); g.fillStyle = q2; g.fillRect(p.x - w, p.y - 1, w * 2, 2); g.restore(); };
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  /* Døra som går opp: et knirk per trinn fra pakken (ulike biter av det samme knirket, det siste og lengste på den store åpningen), ellers plassholderen */
  X.snd.dkdoor = v => { v = v || 0; if (pks('Darkrai Door', v >= 1 ? 0.72 : 0.85, { off: v >= 1 ? 2.6 : [2.5, 3.6, 4.1][min(2, Math.round(v / 0.3))], len: v >= 1 ? 2.8 : 1.4, fade: 0.6 })) return [12]; if (hasT()) { noise(0, 0.5 + 0.5 * (v || 0), 0.012 + 0.01 * (v || 0), 900, 180); tone(196 - 30 * (v || 0), 0, 0.5, 0.008, 'sine', 150); } return [12]; };   /* døra som går opp: et lavt knirk */
  X.snd.dkshade = () => { pks('Shadow Sneak', 0.16, { rate: 0.55, len: 2.2, fade: 1.2 }); return [20, 60, 20]; };   /* skyggen over dyna */
  X.snd.dkstand = k => { if (!GL() && pks('Darkrai Stand', 0.15 + 0.045 * (k || 0), { rate: k ? 0.92 : 1, len: 1.5, fade: 0.9 })) return [30]; if (hasT()) tone(k ? 46 : 58, 0, 1.4, 0.05 + 0.02 * (k || 0), 'sine', k ? 40 : 52); return [30]; };   /* han står der: en dyp tone, sterkere jo nærmere (glyd2: den syntetiske) */
  X.snd.dkshut = () => { pks('Nightmare', 0.3, { rate: 0.7, len: 3.2, fade: 1.6 }); if (hasT()) tone(52, 0, 1.6, 0.09, 'sine', 34); return [60, 40, 140]; };   /* øynene åpnes ikke */
  /* blekket ovenfra: v = 1 er den nye lyden, som starter med blekket 50,65 og svulmer mens det synker i lyset (toppen ved 52,4, der lampa dør); uten v er det
     signalet på tonen 51,5, som bare spiller spillets lyd når den nye ikke er med (glyd2, gblekk, eller en pakke uten den) */
  X.snd.dkink = v => { const ny = !GL() && !GN('blekk'); if (v) { if (ny) pks('Darkrai Ink', 0.34, { off: 0.9, len: 1.75, fade: 0.6 }); return [0]; }
    if (!(ny && har('Darkrai Ink'))) pks('Hypnosis', 0.14, { rate: 0.5, len: 1.9, fade: 0.9 }); return [10, 40, 10, 40, 10]; };
  X.snd.dkslam = () => { pks('Dark Void', 0.6, { len: 2.6, fade: 1.3 }); pks('Darkrai Slam', 0.62, { len: 3.2, fade: 1.4 }); if (hasT()) { noise(0, 0.22, 0.2, 2600, 240); tone(74, 0, 0.7, 0.2, 'sine', 30); } return [120, 30, 90, 30, 260]; };   /* døra slår opp, og han er der */
  X.snd.dksug = () => { if (GM('sug')) return [0]; if (!GL() && pks('Darkrai Suck', 0.3, { off: 2.14, len: 0.3, fade: 0.03 })) return [10, 20, 40];   /* de siste 0,3 s opp mot toppen (2,44 s inn i klippet), kuttet brått */
    if (hasT() && typeof swellN === 'function') { swellN(0, 0.3, 0.09, 260, 3200, 1); swell(62, 0, 0.3, 0.07, 'sine', 120, 1); } return [10, 20, 40]; };   /* suget inn: svulmer og stopper rett før smellet */
  X.snd.dklamp = k => { if (GM('lette')) return [0]; if (!GL() && pks('Darkrai Lamp', 0.2 * (k || 1), { len: 0.25, fade: 0.1 })) { pks('Darkrai Flicker', 0.05 * (k || 1), { off: 0.2, len: 0.16, fade: 0.08 }); return [8]; }   /* et dempet klikk og en kort, lav summing */
    if (hasT()) { noise(0, 0.05, 0.05 * (k || 1), 3800, 1800); tone(100, 0, 0.18, 0.018 * (k || 1), 'sawtooth', 96); } return [8]; };   /* lampa: et klikk og surring */
  X.snd.dkwood = () => { if (!(!GL() && pks('Darkrai Forest', 0.22, { len: 6.5, fade: 3 }))) pks('Ominous Wind', 0.2, { rate: 0.7, len: 4.5, fade: 2.2 }); return [20]; };   /* rommet blir skog: mørk vind (glyd2: spillets) */
  X.sfx.push('Shadow Sneak', 'Nightmare', 'Hypnosis', 'Dark Void', 'Ominous Wind');
  /* Lydene fra Epidemic (2.12): skrittene i gangen (svakt før du ser opp, nærmere før skyggen), hviskingen baklengs i blunkene, ruheten som vokser inn mot «øynene åpnes
     ikke» (slutten av tremoloen lander på 45,17), dyna som dras, og pusten over deg og gjennom lokkene. */
  X.snd.dkskritt = v => { pks('Darkrai Steps', v ? 0.25 : 0.16, { off: v ? 1.0 : 3.2, len: v ? 3.4 : 1.7, fade: 0.8 }); return [8]; };
  X.snd.dkhvisk = v => { pks('Darkrai Whisper', 0.3, { off: [0, 2.3, 4.6][v || 0], len: 1.3, fade: 0.5 }); return [6]; };
  X.snd.dktrem = () => { pks('Darkrai Tremolo', 0.24, { off: 2.63, len: 13.9, fade: 0.4 }); return [4]; };
  X.snd.dkdyne = v => { pks('Darkrai Sheet', v ? 0.22 : 0.4, { off: v ? 2.2 : 0, len: v ? 2.0 : 1.4, fade: 0.6 }); return [10]; };
  X.snd.dkpust = v => { pks('Darkrai Breath', v ? 0.5 : 0.36, { off: v ? 4.0 : 0.6, len: v ? 4.2 : 1.9, fade: 0.9 }); return [6, 30, 6]; };
  X.sfx.push('Darkrai Door', 'Darkrai Steps', 'Darkrai Whisper', 'Darkrai Tremolo', 'Darkrai Sheet', 'Darkrai Breath', 'Darkrai Slam');
  /* Lydene til runde 2 (standard; glyd1 gir lydsporet fra før; Epidemic 14.12, work/raids3d/darkrai/lyder_r2.md, mastret med lyd/lyder.py: saktere, lavpass 1,6–4 kHz, toppen på −3 dBFS; ingen av
     klippene har energi over 8 kHz, og høyst 2 % over 4 kHz). Hver følger noe som skjer i bildet, og starter på bildet det starter på (FABLE prinsipp 9):
       dkflik   flikene folder seg ut i døra (29,5; klippets topp 1,2 s inn, der utfoldingen går fortest)      dklukk  flikene lukker seg rundt deg (43,05)
       dkflim   pæra i gangen flimrer, seks ganger: en lav summing fra lyset faller, en ny bit av klippet og litt ulik tone hver gang
       dkgrep   hånda hans legger seg på dyna (35,12; kontakten 35,2)
     De tre som hører til holdningen (flikene, hånda), er stille med gholdning, og flimmeret med gflimmer. */
  const har = n => typeof PACK !== 'undefined' && !!PACK.sfxReady && PACK.sfxReady(n);
  X.snd.dkflik = () => { if (!GL() && !GN('holdning')) pks('Darkrai Unfurl', 0.26, { len: 2.4, fade: 0.9 }); return [0]; };
  X.snd.dklukk = () => { if (!GL() && !GN('holdning')) pks('Darkrai Enfold', 0.24, { len: 2.3, fade: 0.9 }); return [0]; };
  X.snd.dkgrep = () => { if (!GL() && !GN('holdning')) pks('Darkrai Grip', 0.2, { len: 0.5, fade: 0.25 }); return [0]; };
  X.snd.dkflim = v => { if (!GL() && !GM('flimmer')) pks('Darkrai Flicker', 0.2, { off: [0.02, 0.34, 0.14, 0.5, 0.24, 0.42][v || 0], rate: [1, 0.94, 1.05, 0.9, 1, 0.96][v || 0], len: 0.27, fade: 0.11 }); return [0]; };
  X.sfx.push('Darkrai Unfurl', 'Darkrai Enfold', 'Darkrai Flicker', 'Darkrai Grip', 'Darkrai Ink', 'Darkrai Suck', 'Darkrai Lamp', 'Darkrai Stand', 'Darkrai Forest');
  const CUES = [[4.62, 'dkskritt', 0], [24.4, 'dkskritt', 1], [PAR[4][0], 'dkhvisk', 0], [PAR[5][0], 'dkhvisk', 1], [PAR[7][0], 'dkhvisk', 2], [31.3, 'dktrem'], [PAR[6][0], 'dkdyne', 0], [stT0(7) + 0.35, 'dkdyne', 1],
    [stT0(9) + 0.35, 'dkpust', 0], [Q.slag + 0.8, 'dkpust', 1], [(PAR[2][0] + PAR[2][1]) / 2 - 0.1, 'dkdoor', 1],
    [Q.glott, 'dkdoor', 0], [(PAR[0][0] + PAR[0][1]) / 2 - 0.1, 'dkdoor', 0.3], [(PAR[1][0] + PAR[1][1]) / 2 - 0.1, 'dkdoor', 0.6], [PAR[2][1] + 0.2, 'dkshade'], [PAR[3][1], 'dkstand', 0], [PAR[4][1], 'dkstand', 0.4], [PAR[5][1], 'dkstand', 0.7], [PAR[7][1], 'dkstand', 1], [PAR[8][1], 'dkstand', 1.3],
    [Q.slag, 'dkshut'], [Q.tone - 0.85, 'dkink', 1], [Q.tone, 'dkink'], [stT0(4) + 0.28, 'dkflik'], [stT0(9) + 0.12, 'dklukk'], [stT0(6) + 0.54, 'dkgrep'], ...FLIM.map((i, j) => [PAR[i][0] - 0.9, 'dkflim', j]), [Q.blunk + 0.32, 'dklamp', 1], [Q.blunk + 0.52, 'dklamp', 0.6], [Q.smellA - 0.36, 'dksug'], [Q.smellA, 'dkslam'], [Q.brol, 'cry'], [Q.hold + 0.7, 'dkwood']];   /* dklamp og dksug: stille under glette og gsug (lydene sjekker bryteren) */
  X.reg('c3:491', { spid: 491, skin: SKIN, cues: CUES, roar: () => 1e9,
    look(S, t, P) { P.bloom = t >= Q.smell ? 0.7 : 0.55; P.bloomT = 0.58; P.vig = 0.35; P.grain = 0.05; P.ink = 0; },
    fx(S, t, P) { const g = C.g, k = lokk(t);
      eyeGlow(g, S, t); if (GN('blekk')) ink(g, t);
      /* øyelokkene: mørket kommer ovenfra og nedenfra, med myk kant */
      if (k > 0.003) { const top = 196 * k * 1.06, bot = 384 - 196 * k * 1.0, e = 26;
        for (const [y0, y1, s] of [[0, top, 1], [384, bot, -1]]) { const gr = g.createLinearGradient(0, y1 - s * e, 0, y1 + s * e * 0.2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = '#000'; g.fillRect(0, min(y0, y1 - s * e), 512, abs(y1 - s * e - y0)); g.fillStyle = gr; g.fillRect(0, min(y1 - s * e, y1 + s * e * 0.2), 512, e * 1.2); }
        if (k > 0.985) { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 384); } }
      lids(g, t); dark(g, S, t);
      /* skiltet tegnes her (ikke i over), så det står oppå mørket */
      if (t >= Q.navn && t < Q.hold + 2.8 && !(G3D.out > 0.3)) { g.imageSmoothingEnabled = false; g.globalAlpha = 1 - sm5(seg(t, Q.hold + 2.2, Q.hold + 2.8)); g.drawImage(G3D.text(x => X.plate(x, t - Q.navn, Object.assign({}, C.cur || {}, { name: 'Darkrai', cap: 'Pitch-Black Pokémon', skin: SKIN })), 2, SKIN.ink), 0, 0, 512, 384); g.imageSmoothingEnabled = true; g.globalAlpha = 1; }
      /* tekstene */
      for (const [a, b, s] of TXT) { const al = seg(t, a, a + 0.5) * (1 - seg(t, b, b + 0.4)); if (al <= 0) continue; const f = C.fontN(); g.font = `${f[1]}17px ${f[0]}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = `rgba(214,224,240,${(0.86 * al).toFixed(3)})`; g.fillText(s, 256, t < Q.vaakn ? 192 : 268); }
    } });
  /* ---------- Darkrai i 3D i kampen ('c3:491b', Opus 1.12; Jazz 1.12: «Darkai kan også være sånn i fighten … istedet for sprite om mulig») ----------
     Samme figur som i filmen: skalert og uten bein (lårene krympet inn i skjørtet, som i makeFig), og livet fra filmen: pusten i en ellipse (her i hele piksler, S.fo, så
     pikslene ikke kryper), håret og flikene som kjeder med fjærer og langsom drift. I kampen tegnes han i spritekorn (12,5 bilder i sekundet, kontur), så han lyses
     forfra (uKf mot din Pokémon, et kaldt måneskinn), med en kald kant fra månen bak ham og et svakt eget lys i øyet; røyken under ham, og ingen trær rett bak ham.
     Stillingene (aksene målt 1.12): står (svever, flikene spredt fra skuldrene som kappen i Gen 5-bildet; hengende rett ned leste de som bein), dukker (krymper seg sammen: hoftene fram, flikene rundt seg) og brøler uten munn (flikene ut,
     håret opp, brystet fram). Kameraet er nærmere enn med Gen 5-bildet, så han fyller øvre høyre del av bildet (oppstillingen fra Black/White). */
  const AFIG = { fv: 44, cp: [-0.2, 1.5, 0.6], kq: 0.012, tg: [2.3, 1.6, -7.4] }, AK = 0.82, AHOV = 0.35;   /* dk1: AK 1,0 → 0,82 (kammen og armen kuttes ikke) */
  const FSTAND = { '*Shoulder': [0, 0, -0.58], Waist: [0.05, 0, 0], Head: [0, -0.08, 0] },
    FDUCK = { Waist: [0.34, 0, 0], Spine: [0, -0.18, 0], Head: [0, 0.22, 0], '*Shoulder': [0, 0, -0.32] },
    FROAR = { '*FeelerA1': [0, 0, 0.85], '*FeelerA2': [0, 0, 0.3], Hair1: [0, -0.32, 0], Hair2: [0, -0.16, 0], Spine: [0, 0.16, 0], Head: [0, 0.2, 0], Waist: [-0.1, 0, 0] };
  /* ---------- Mega Darkrai i 3D i kampen (drm2, Opus 1.12 natt) ----------
     Arkivets modell fra Legends Z-A med spillets egne klipp (pakkens darkrai_mega.glb: conv.js --ark mega/491 darkrai_mega --anim --clips
     '_battlewait01_loop$|_damage01$|_damage02$|_attack01$|_megaappeal01$' --fps 15). Det som så ut som en T-stilling i første forsøk (dr8f/dr8g), er spillets egen
     kampstilling: Mega-formen svever vannrett med hodet og den hvite kammen foran, armene spredt som vinger og beina som et langt slep bak (ingenting henger ned som bein).
     Klippene spilles med AnimationMixer i M.late, satt fra kampens tid (en ren funksjon av tiden, i figurens trinn): ventingen i sløyfe (4 s), Mega-posen rett etter
     forvandlingen (megaappeal01 fra 1,1 s: den mørke kula foldes ut, og hodet med kammen kommer til slutt; før 1,1 s er armene strukket tynne over hele bildet), treffet
     (damage01), angrepet (attack01: et slag med armene, rundt 0,4–0,6 s, der utfallet er) og besvimelsen (damage02 mens den synker). Lagene legges oppå hverandre med
     vekter som summerer til 1, og alle bindingene skrives etter update (KORT, Shadow Mewtwo sm6c). Størrelsen: MK ganger den vanliges høyde (spissen under kroppen til
     toppen av kammen), så vingene fyller omtrent det samme som flikene på den vanlige; lavest MHOV over vannet, og dreid MTURN mer mot deg enn den vanlige (sett for mye
     fra siden ble den en lang klump). Jazz 1.12: «Kan gjøre område mer mørk så man ser mindre detaljer av mega darkrai eventuelt»: en mørk silhuett (lite nøkkellys)
     med rødt kantlys ovenfra, kragen (de røde merkene i huden) gløder svakt i hjertets takt (o.glow), og stedet mørkner etter forvandlingen (state).
     Det gamle: 'gmega' (den vanlige figuren med raseriets lys etter forvandlingen) og 'gmork' (stedet som før). */
  const MCL = { wait: 'battlewait01_loop', mega: 'megaappeal01', hit: 'damage01', atk: 'attack01', faint: 'damage02' }, MK = 1.15, MHOV = 0.3, MTURN = 0.45;   /* dk1: MK 1,4 → 1,15 og MTURN 0,25 → 0,45 (vingen kuttes ikke) */
  /* Øyet: Switch-modellens øyetekstur er en maske (magenta flate, hvit ring, blå buer) som spillets skygger farger; her farges den som øyet til den vanlige: cyan iris,
     lys ring og høylys, mørke buer. */
  const megaEye = (T, M) => { const m = M.eyes[0], src = m && m.uniforms.map.value, img = src && src.image; if (!img || !img.width) return;
    const W = 128, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, W);
    const d = x.getImageData(0, 0, W, W), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, c = r > 0.75 && g > 0.75 && b > 0.75 ? [0.85, 1, 1] : b > 0.5 && r < 0.4 ? [0.02, 0.04, 0.1] : r > 0.75 && g > 0.25 ? [0.55, 0.95, 1] : [0.1, 0.7, 0.95];
      a[i] = 255 * c[0]; a[i + 1] = 255 * c[1]; a[i + 2] = 255 * c[2]; }
    x.putImageData(d, 0, 0); const t = new T.CanvasTexture(cv); for (const k of ['flipY', 'wrapS', 'wrapT', 'colorSpace', 'minFilter', 'magFilter', 'generateMipmaps']) if (k in src) t[k] = src[k]; m.uniforms.map.value = t; };
  const megaMake = (T, S, gm) => { const M = S.Dm; S.mx = new T.AnimationMixer(gm.scene); S.mcl = {}; S.macts = {}; S.mq = [['wait', 0, 1]];
    for (const c of gm.animations) S.mcl[c.name.replace(/^.*_\d{5}_/, '')] = c;
    M.late = () => { if (!M.root.visible) return; for (const k in S.macts) S.macts[k].enabled = false;
      for (const [n, tm, w] of S.mq) { const c = S.mcl[MCL[n]]; if (!c || !(w > 0)) continue; let a = S.macts[n];
        if (!a) { a = S.macts[n] = S.mx.clipAction(c); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.play(); }
        a.enabled = true; a.paused = false; a.play(); a.setEffectiveWeight(w); a.time = min(max(tm, 0), c.duration - 1e-3); }
      S.mx.update(0);
      /* sm6c: skriv alle (PropertyMixer skriver bare det som er endret siden forrige update, og F.apply har satt benene tilbake) */
      const mx = S.mx, Bd = mx._bindings || [], ai = mx._accuIndex; for (let i = 0, n = mx._nActiveBindings || 0; i < n; i++) { const pm = Bd[i], st = pm.valueSize; pm.binding.setValue(pm.buffer, ai * st + st); } };
    /* høyden i ventestillingen: fra spissen under kroppen til toppen av kammen (benene; roten og origo står i 0) */
    M.clear(); M.apply(); let y0 = 1e9, y1 = -1e9; const v = new T.Vector3(); for (const n in M.bones) { if (/^(_root|pm0|origin|lod)/.test(n)) continue; const y = M.at(n, v).y; y0 = min(y0, y); y1 = max(y1, y); }
    const k = MK * (DH - SVEV) / max(1e-3, y1 - y0); M.root.scale.setScalar(k); S.mdy = MHOV - y0 * k; gm.scene.rotation.y = MTURN; megaEye(T, M); };
  /* Klippene i dette bildet: ventingen i bunnen og hvert lag oppå med sin vekt (laget lerpes inn over det som ligger under, så vektene summerer til 1). */
  const megaQ = (S, t, st) => { const o = S.ao || {}, fh = o.fh == null ? 99 : o.fh, aT = o.aT == null ? 99 : o.aT, dT = o.dT == null ? 99 : o.dT, pT = st.pT, L = [['wait', t % 4, 1]];
    const lay = (n, tm, w) => { if (!(w > 1e-3)) return; for (const q of L) q[2] *= 1 - w; L.push([n, tm, w]); };
    if (pT < 2.4) lay('mega', 1.1 + pT, 1 - sm5(seg(pT, 1.9, 2.4)));
    if (aT < 2.23) lay('atk', aT, sm5(seg(aT, 0, 0.08)) * (1 - sm5(seg(aT, 1.75, 2.23))));
    if (fh < 1) lay('hit', fh, sm5(seg(fh, 0, 0.04)) * (1 - sm5(seg(fh, 0.7, 1))));
    if (dT < 1.5) lay('faint', dT, sm5(seg(dT, 0, 0.08)));
    S.mq = L; };
  /* Lyset på Mega (prøvd i varianter 1.12): en mørk silhuett (lite nøkkellys: den svarte huden forblir svart, men den hvite kammen leses som en blågrå fjær; med 0,18
     forsvant den mot himmelen på telefonen), og kantlyset rødt og ovenfra: fra månen bak ham traff det nesten ingen kanter sett
     herfra, ovenfra tegner det de øvre kantene på vingene og fillene på ryggen. Kragen (de røde merkene i huden) gløder svakt i hjertets takt (76 i minuttet, som stedet);
     sterkere ble den et flatt rødt merke. Øyet er bare én skjermpiksel og står bak kragen sett herfra. */
  const megaLys = (S, f, t) => { const U = K.U(), hb = Math.pow(0.5 + 0.5 * sin(TAU * t / 0.79), 3);
    U.uKeyC.value.setRGB(0.46, 0.46, 0.6); U.uShC.value.setRGB(0.012, 0.01, 0.02); U.uRim.value.set(0.25, 1, 0.1).normalize(); U.uRimC.value.setRGB(1, 0.22, 0.27); U.uRimK.value = 3.1;   /* dk1: Mega leses på telefonen (før nøkkel 0,32, kant 2,5) */ f.eye(0, 0, 1);
    const m = f.mats.mask; if (m) { m.uniforms.uCrack.value = 0.03 + 0.22 * hb; m.uniforms.uCrackC.value.setRGB(1, 0.12, 0.16); } };
  const figArena = {
    models: ['darkrai', 'darkrai_mega'], at: [362, 228], me: [132, 452], turn: 0.38, sink: 2.6,
    make(S, K, T) { const D = S.Df = K.figure(K.model('darkrai'), { mip: 1 }); S.scene.add(D.root); S.figs.push(D); S.forms = [D];
      D.clear(); D.apply(); const top = D.at('EndHead').y, hip = D.at('Hips').y, foot = min(D.at('EndLFoot').y, D.at('EndRFoot').y), sk = hip - 0.205 * (hip - foot), k = (DH - SVEV) / (top - sk) * AK;
      D.root.scale.setScalar(k); S.ady = AHOV - sk * k;
      const late0 = D.late; D.late = F => { if (late0) late0(F); for (const n of ['LThigh', 'RThigh']) if (D.bones[n]) D.bones[n].scale.setScalar(0.02); };   /* ingen bein, heller ikke i kampen */
      S.Dch = null; oyeFix(D);
      /* Mega Darkrai (drm2, over): arkivets modell med spillets klipp. En eldre pakke uten klippene i fila, eller 'gmega': den vanlige figuren med raseriets lys. */
      const gm = !GM('mega') && K.model('darkrai_mega'); if (gm && (gm.animations || []).length) { const M = S.Dm = K.figure(gm, { mip: 1, rules: [[/r_eye/, { eye: 1, atlas: 0 }]], glow: [[/body_b_01/, (r, g, b) => r > 0.5 && r > 2.2 * g && r > 1.8 * b]] });
        S.scene.add(M.root); S.figs.push(M); S.forms.push(M); megaMake(T, S, gm); } },
    form: (S, pr) => pr && S.Dm ? { f: S.Dm, y: 0.2 + S.mdy, stand: [{}, 0], duck: {}, roar: {}, rk: 0 } : { f: S.Df, y: 0.2 + S.ady, stand: [FSTAND, 1], duck: FDUCK, roar: FROAR, rk: 0.6 },
    idle(f, t) { const c = TAU * t / PUST, wx = 0.025 * sin(c + 0.8), wz = 0.02 * cos(c);
      f.add({ Waist: [wx, 0, wz], Head: [0, 0.7 * wx, -0.7 * wz] }, 1);
      /* kjedene: lages første gang (fra kampens tid nå), med samme drift som i filmen */
      const S = f.S; if (!S) return; if (!S.Dch || t < S.Dch.t0 - 0.5) { const t0 = t - 1, sw = (a, hz, ph, u) => a * sin(TAU * hz * u + ph) + 0.6 * a * sin(TAU * (hz * 1.75 + 0.01) * u + ph * 1.9 + 0.7), N = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1)),
          KJ = (bones, o) => { const ch = X.chain(Object.assign({ bones, fo: 0.97, z: 0.72, t0 }, o)); return u => { for (let i = 0; i < bones.length; i++) { const p = o.pose(u, i); if (p) f.add({ [bones[i]]: p }, 1); } ch.add(f, u); }; };
        S.Dch = { t0, L: [KJ(N('Hair', 7), { f: 0.42, pose: (u, i) => i ? [0, -0.05, 0] : [sw(0.11, 0.11, 0.4, u), -0.05 + sw(0.18, 0.13, 0, u), sw(0.16, 0.13, 1.7, u)] }),
          KJ(N('LFeelerA', 7), { f: 0.48, pose: (u, i) => i ? [0, 0, 0.02] : [sw(0.1, 0.12, 0, u), sw(0.08, 0.09, 2, u), sw(0.12, 0.14, 1, u)] }),
          KJ(N('RFeelerA', 7), { f: 0.46, pose: (u, i) => i ? [0, 0, -0.02] : [-sw(0.1, 0.11, 1.3, u), sw(0.08, 0.1, 0.4, u), -sw(0.12, 0.13, 2.6, u)] }),
          KJ(N('Tail', 6), { f: 0.45, pose: (u, i) => i ? [0, i < 4 ? 0.16 : 0, 0] : [sw(0.1, 0.1, 0.3, u), 0.16 + sw(0.12, 0.13, 0, u), sw(0.1, 0.08, 2, u)] })] }; }
      for (const q of S.Dch.L) q(t); },
    glow(S, f, t, st, pr) { const U = K.U(), md = S.moonD || AMOON;
      /* lyset på ham: et kaldt måneskinn forfra (uKf settes av verktøykassa mot din Pokémon), mørk blå skygge, og den kalde kanten fra månen bak ham */
      U.uKeyC.value.setRGB(0.4, 0.46, 0.6); U.uShC.value.setRGB(0.035, 0.04, 0.07); U.uRim.value.set(md[0], md[1] * 0.6 + 0.2, md[2]).normalize(); U.uRimC.value.setRGB(mix(0.66, 1.0, st.p2), mix(0.8, 0.42, st.p2), mix(1.0, 0.48, st.p2)); U.uRimK.value = 1.25 + 0.3 * st.p2; U.uGlow.value = 0; f.eye(0, 0, 0.5 + 0.6 * max(st.p2, st.pk));
      /* pusten i roten i hele piksler (ellers kryper pikslene i spritekornet): rundt 11 cm opp og ned */
      if (f === S.Dm) { megaQ(S, t, st); megaLys(S, f, t); }
      if (S.fo) S.fo[1] += Math.round(3 * sin(TAU * t / PUST)); },
    after(S, K, T, m) { S.Df.S = S; },
    ink2: () => 0.72 };
  /* ---------- Arenaen i kampen ('c3:491a'): skogen marerittet endte i. Han svever over det svarte vannet oppe til høyre med månesigden bak seg, og din Pokémon står på
     senga, som er blitt en flåte. Stedet lever i hjertets takt (76 slag i minuttet, mork_energi.md 16): tåka puster, ringene går ut fra flåten og fra røyken hans, og
     når stedet slår til (Dark Void), synker mørket ned mellom dere. I raseriet blir tåka og månen røde. Arten er Gen 5-bildet lyst av stedet (ingen 3D-figur). ---------- */
  const ACAM = { fv: 42, cp: [-1.2, 2.3, 3.6], kq: 0.02, tg: [1.3, 0.9, -6] }, AHOME = [2.3, 0, -7.4], AMOON = (() => { const az = 21 * RAD, el = 21 * RAD; return [sin(az) * cos(el), sin(el), -cos(az) * cos(el)]; })();
  if (typeof ARENA !== 'undefined') ARENA.def(491, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g; g.fillStyle = '#04060c'; g.fillRect(0, 0, 512, 384); C.blob(377, 170, 240, '#5d7ea8', 0.22, 1); C.blob(432, 50, 22, '#e8f4ff', 0.75, 1); C.blob(256, 330, 300, '#000000', 0.5, 0, 0.3); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.2, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Dark Pulse']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(491, {
    home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#cfe2ff', glow: '#000000', fog: '#020308', glowH: 1, ink: '#020203' },
    cam: fig => { const c = fig ? AFIG : ACAM; return { fv: c.fv, cp: c.cp.slice(), kq: c.kq, tg: c.tg.slice() }; },
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [] }; S.T = T; const RU = ruMake(T, S), cc = (fig ? AFIG : ACAM).cp; wood(T, S, { moon: AMOON, fri: [[cc[0], cc[2], Math.atan2(AHOME[0] - cc[0], cc[2] - AHOME[2]), (fig ? 11 : 8) * RAD]] }); S.wood.visible = true; S.water.position.y = 0.2; S.bed = bedMake(T, S, RU); S.scene.add(S.bed);
      S.smk = K.pts(90, i => { const a = rnd(i, 409) * TAU, v = 0.15 + 0.4 * rnd(i, 410), r = 0.5 * rnd(i, 411); return { p: [cos(a) * r, 0.5 + 1.3 * rnd(i, 404), sin(a) * r * 0.6], v: [cos(a) * v, -0.12 - 0.16 * rnd(i, 405), sin(a) * v * 0.6], b: rnd(i, 406) * 9, l: 3.4 + 2.6 * rnd(i, 407), z: 0.7 + 1.0 * rnd(i, 408) }; },
        { loop: 1, drag: 0.7, px: 260, sz0: 0.5, sz1: 2.8, c: ['#010103', '#020308', '#04060c'], fade: 0.4, a: 0.75 }); S.smk.position.set(AHOME[0], 0.2, AHOME[2]); S.scene.add(S.smk);
      /* Dark Void: en svart sky som synker ned mellom dere når stedet slår til (blekk i vann: den velter utover idet den når flaten) */
      S.vd = K.pts(70, i => { const a = rnd(i, 421) * TAU, r = 0.7 * Math.sqrt(rnd(i, 422)); return { p: [cos(a) * r, 5.5 + 1.2 * rnd(i, 423), sin(a) * r], v: [cos(a) * 0.5 * rnd(i, 424), -9, sin(a) * 0.5 * rnd(i, 424)], b: 0.3 * rnd(i, 425), l: 1.6 + 0.6 * rnd(i, 426), z: 1.2 + 1.4 * rnd(i, 427) }; },
        { t0: -1e5, drag: 1.75, px: 260, sz0: 0.6, sz1: 2.6, c: ['#010103', '#020307', '#03050a'], fade: 0.5, a: 0.9 }); S.scene.add(S.vd); return S; },
    /* flåten: senga legges under din Pokémon (den står midt på dyna), dreid litt, og gynger */
    dress(S, K, T, fig, m) { const g0 = fig ? K.ray(figArena.me[0] + 18, figArena.me[1] - 62, 0.74) : K.ray(190, 372, 0.74), th = 0.42; S.meG = [g0.x, 0.74, g0.z]; S.bedP = [g0.x + 0.95 * sin(th), g0.z + 0.95 * cos(th), th];
      /* månesigden står bak og over ham i bildet (KORT §7): retningen gjennom et punkt oppe til høyre for ham */
      const q = K.ray(436, 40, 90), c = K.camPos(), d = [q.x - c.x, q.y - c.y, q.z - c.z], l = Math.hypot(d[0], d[1], d[2]); S.moonD = d.map(v => v / l); S.WU.uMoonD.value.set(S.moonD[0], S.moonD[1], S.moonD[2]); },
    state(S, t, o, st) { S.ao = o; const R = S.RU, W = S.WU, { p2, fT, pk, pr } = st, hb = Math.pow(0.5 + 0.5 * sin(TAU * t / 0.79), 3), fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.6) : 0;
      const h = o.hit, hk = h && h[2] >= 0 && h[2] < 3 ? Math.exp(-h[2] * 1.6) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, U = K.U(); U.uFog.value.set(60, 300, 0); U.uDisB.value = 0;
      R.uHc.value.set(0, 0, 0); R.uHaze.value = 0; R.uShP.value.y = 0; R.uDiss.value = 0; { const md = S.moonD || AMOON; R.uLp.value.set(md[0] * 30, md[1] * 30 + 6, md[2] * 30); } const mk = GM('mork') ? 0 : pk; S.mk = mk;   /* drm2 (Jazz 1.12): mørkere etter forvandlingen, så Mega er en silhuett */ setV(R.uLc, lin('#b9d2ff'), (120 * (1 - 0.5 * chg) + 160 * zap) * (1 - 0.5 * mk)); R.uPc.value.set(0, 0, 0);
      const am = (0.05 + 0.02 * hb) * (1 - 0.45 * mk); R.uAmbT.value.set(0.55 * am, 0.7 * am, am); R.uAmbB.value.set(0.4 * am, 0.5 * am, 0.8 * am); R.uExp.value = 1.25; R.uLift.value = 0.014;
      W.uMist.value = ((1 + 0.1 * hb + 0.35 * fk) * (1 - 0.55 * chg) + 0.5 * zap) * (1 - 0.3 * mk); W.uTint.value.set(1, mix(1, 0.42, max(p2 * 0.6, pk)), mix(1, 0.46, max(p2 * 0.6, pk)));
      const mg = S.meG || [-1, 0.74, 1], zt = [mix(mg[0], AHOME[0], 0.4), mix(mg[2], AHOME[2], 0.4)], rg = W.uRg.value; rg[0].set(S.bedP ? S.bedP[0] : 0, S.bedP ? S.bedP[1] - 0.8 : 0, 0.9 + 0.5 * hb, 0.45);
      if (zap > 0.02) rg[1].set(zt[0], zt[1], 5 * zap, 0.22); else if (h && hk > 0.02) rg[1].set(h[0], h[1], 3.2 * hk, 0.3); else rg[1].set(AHOME[0], AHOME[2], 1 + 0.6 * hb + 1.5 * fk, 0.4);
      if (S.bedP) { S.bed.position.set(S.bedP[0], -0.12 + 0.025 * sin(TAU * t / 3.7), S.bedP[1]); S.bed.rotation.set(0.014 * sin(TAU * t / 4.3), S.bedP[2], 0.018 * sin(TAU * t / 3.1 + 1)); }
      S.DU.uBr.value = 0; S.DU.uInk.value.set(-9, 0, 0.5, 0);
      S.vd.visible = fa >= 0.3 && fa < 3; if (S.vd.visible) { S.vd.position.set(zt[0], 0.2, zt[1]); S.vd.material.uniforms.uT0.value = t - (fa - 0.3); }
      S.zap = zap; S.fk = fk; S.chg = chg; },
    scene(As, S3, sn, q) { const P = q.P, p2 = As.p2, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, hb = Math.pow(0.5 + 0.5 * sin(TAU * As.t / 0.79), 3), red = C.blend('#cfe2ff', '#ff9aa6', p2);
      /* Lyset på figurene: kaldt og mørkt, med en lys rand fra månen bak til høyre; når stedet slår til, mørkner alt først */
      const mk = S3.mk || 0; C.lightSet({ amb: C.blend('#8f9bb4', '#30384a', max(0.6 * chg, 0.5 * mk)), sat: 0.9, lift: '#04060c', lights: [{ col: red, a: 0.2 + 0.1 * hb + 0.3 * fk, h: 0.5 }], rim: [{ col: red, dx: -0.3, dy: -1, a: 0.75 }],
        me: { amb: C.blend('#97a3bd', '#343c50', max(0.6 * chg, 0.3 * mk)), sat: 0.92, lights: [{ col: '#bcd4ff', a: 0.22 + 0.35 * zap, h: 0.6, top: 1 }], rim: [{ col: red, dx: ASJ ? -1 : 1, dy: -1, a: 0.6 + 0.3 * zap }] } });   /* asj (ar1): randen på din egen fra høyre, der månen og speilingen i sjøen er (før dx 1: fra venstre, der ingenting lyser) */
      C.contact(As.foe[0], As.foe[1] + 8, 58 * As.fk, { a: 0.55, col: '#000000', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.55, col: '#000000', sy: 0.2 });
      P.bloom = 0.42 + 0.15 * fk + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.5 + 0.2 * chg; P.vigc = '#020308'; P.grain = 0.04; if (zap > 0.5) P.sh = (P.sh || 0) + 1.6 * zap; },
    fig: figArena,
  });
})();
