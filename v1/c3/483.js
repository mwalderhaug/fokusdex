'use strict';
/* Fokusdex – Dialga i 3D (steg 4.7; runde 2 «Om igjen», Fable 8.12; runde 3, Opus 8.12: potene, kroppen og brølet). Hentes av G3C.load(483), etter c3/sp.js (Spear Pillar, delt med Palkia: G3C.DEPS).
   'c3:483'  introen «Om igjen», på introlåta (Lake Caverns) fra 0:00. Låtas første 16 s er ett slag i sekundet, og hvert slag er ETT FOTSLAG: han går over alteret
             i en tung, langsom gange (ett bein om gangen, fire sekunder per runde), og verden går ett sekund for hvert steg: uværet rykker fram med fotslaget og blir
             nesten hengende før det neste. For hvert steg vandrer en ring av lys ut gjennom gulvet, og en trommel i ruinen spretter opp og setter seg på plass på søyla
             si, baklengs gjennom fallet: der han går, blir det som var. Han stanser fordi han ser oss (øyet, 15,0), og når han står, står snøen. Foten løftes (15,75),
             holdes og settes ned (16,75, bandet inn): tiden går BAKLENGS. Snøen stiger, skydekket åpner seg fra senit, stjernene trekker spor over himmelen, og hele
             søylegangen reiser seg i en bølge nedover skipet til templet står helt og natta er klar. Han drikker tiden han har spolt (ringer inn mot ham, årene tennes
             fra halen til diamanten: 24,75 · 26,75 · 28,75). Så står alt. Han setter seg, steiler og blir hengende i toppen, og Roar of Time (32,75) slipper all tiden
             på én gang: forbeina slår ned, skyene slår igjen, og hver søyle sprenges utover. Midt i fallet stopper tiden (34,45): ruinen, slik vi fant den, blir til.
             Verden rykker ett hakk på de tunge slagene (36,75 og 40,75, navnet).
   'c3:483a' arenaen i kampen: det frosne brølet. Søylene henger i lufta midt i fallet, og verden rykker ett hakk fram og tilbake hvert sekund.
   RUNDE 3 (Jazz 8.12: føttene, «eeenda mer eksplosjon og kraft», en voldsommere himmel, og spriten på bakken i arenaen): potene står flatt i bakken med klørne fram og
   ned som på det offisielle bildet (FB, mkFeet), hver fot ruller over klørne før den letter og settes ned flatt; kroppen følger vekten (gait, halsen og halen som kjeder,
   holdet puster, slaget går fra hofta til hodet); i brølet klippes det til det vide (32,75), en kuppel av lys feier ut, skydekket slår sammen i en virvel, tre lyn slår ned
   og himmelen sprekker fra senit, og alt dette fryser med verden (34,45). Arenaens kamera står høyere, så han står på alteret som et gulv.
   RUNDE 4 «forbedringsrunden» (Fable 11.–14.12; Jazz 11.12: «go ham … og ikke begrens», «Gjør alt bedre, og mer "epic" og tøft. Spesielt grafikk»): søylene knuses i
   bruddstykker med støv (mkStone), stoppet går ut fra ham som en front (AGEF), verden er stålgrå og fargen følger tiden (colS, colD), diamanten har fasetter og glimt
   (mkFig, fx), egen snø, korn, is og pust (mkSnow, mkAir, mkBreath), lynene er greinede trær (mkBoltTex), og brølet følger bevegelseskortet (RUP). Hver endring har sin
   nøkkel (ALT, rett under). Ideen, låta og tidene er som i runde 3.
   De gamle utgavene ligger bak nøklene i G3D.alt[483]: 'v1' «Sekundet» (c3/483v1.js), 'r2' runde 2 «Om igjen» (c3/483r2.js) og 'r3' runde 3 (c3/483r3.js); filene hentes bare da.
   1 enhet = 1 m. Alteret er y = 0, og han ender i z = −1 med ansiktet mot +z (skipet). HOLDNINGEN: modellens hvilestilling har beina 45° ut til siden. Her står han
   som i spillene: beina rett ned under skuldrene og hoftene (føttene litt bredere enn leddene), kroppen løftet 1,1 m, albuene bak og knærne fram, aldri ut til siden.
   VERDENS KLOKKE W(t) er en ren funksjon av filmens tid: fotslagene, spolingen, stillstanden, brølet og stoppet. Alt vær og alt som kastes, går på den.
   Det som er bygget og det som er åpent: work/raids3d/dialga/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, SP = X.sp, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, sm3 = k => { k = c01(k); return k * k * (3 - 2 * k); }, bn = s => String(s || '').replace(/_\d+$/, ''), stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;
  /* ---------- NØKLENE (runde 4, Fable 11.12): hver større endring kan slås tilbake til runde 3 alene med ordet sitt i G3D.alt[483] (flere ord går sammen: 'stein dia').
     'stein' hele sylindere etter brølet · 'dia' diamanten som lyskule · 'farge' den blå verdenen · 'sno' den gamle snøen · 'lyn' de gamle lynene og himmelen ·
     'kropp' kroppen, holdet og brølet som i runde 3 · 'kam' kameraene som i runde 3 · 'luft' uten pusten, støvet og kornene. ('r3', 'r2' og 'v1' spiller hele den gamle filmen.)
     'gbrol15' brølet som Jazz godkjente 14.12 (ett stille totalbilde i fire sekunder); uten: runde 5 (Fable 15.12, KJEFTEN under). ---------- */
  let altStr = null, altSet = {}; const ALT = k => { const s = String((G3D.alt && G3D.alt[483]) || ''); if (s !== altStr) { altStr = s; altSet = {}; for (const w of s.split(/[^a-z0-9]+/)) altSet[w] = 1; } return altSet[k] === 1; };

  /* ---------- Tidene (låtas klokke = filmens) ---------- */
  /* LEAD: bildet ligger 20 ms foran slaget i låta, så treffet står på bildet der lyden starter (30 bilder i sekundet: bildet 0,733 kommer før lyden 0,75), aldri etter */
  const LEAD = 0.02, Q = { T0: 0.75, EYE: 15.0, TOP: 15.75, STAMP: 16.75, WAVE: 20.75, LAD: [24.75, 26.75, 28.75], DARK: 28.75, ROAR: 32.75, FRZ: 34.45, TK: 36.75, NAME: 40.75 };
  for (const k in Q) Q[k] = Array.isArray(Q[k]) ? Q[k].map(v => v - LEAD) : Q[k] - LEAD; Q.LEN = Q.NAME + 1.6;
  /* KJEFTEN (runde 5, 15.12; Jazz: «eksplosjoner mye tøffere og voldsommere»): brølet i tre bilder på låtas slag i stedet for ett. Slaget i det vide (32,75), kjeften tett på
     nedenfra mens søyla foran den knuses og tiden stopper (KJ 33,75), og det vide igjen der alt henger (VID 35,25). Alt annet i filmen er urørt. */
  const KJ = 33.75 - LEAD, VID = 35.25 - LEAD, NB5 = () => !ALT('gbrol15');
  const TKA = Array.from({ length: 15 }, (_, i) => 0.75 + i - LEAD);   /* fotslagene: ett på hvert slag, 0,75 … 14,75 */
  const mkInt = (fn, a, b) => { const dt = 1 / 120, n = Math.ceil((b - a) / dt), A = new Float64Array(n + 1); for (let i = 0; i < n; i++) A[i + 1] = A[i] + dt * fn(a + (i + 0.5) * dt); return t => { const x = c01((t - a) / (n * dt)) * n, i = min(n - 1, floor(x)); return mix(A[i], A[i + 1], x - i); }; };

  /* ---------- Verdens klokke ---------- */
  /* gangen: verden går ett sekund per fotslag, fort rett etter slaget og nesten stille før det neste (PA = farten i hvilen, PT = hvor fort rykket dør). Etter det siste
     fotslaget (14,75) dør farten helt: han står, og snøen står. */
  const PA = 0.1, PT = 0.2, PB = (1 - PA) / (PT * (1 - Math.exp(-1 / PT)));
  const wWalk = t => { const x = t - TKA[0], n = min(14, floor(x)), u = x - n; return n + PA * (n < 14 ? u : u < 2 ? u - u * u / 4 : 1) + PB * PT * (1 - Math.exp(-u / PT)); };
  /* spolingen: fra stampet går tiden baklengs, fortere og fortere, og faller til ro før mørket (28,75). brølet: tiden går, og stopper på 34,45. */
  const rateR = t => { const s = t - Q.STAMP; return s <= 0 ? 0 : 15 * Math.pow(sm5(s / 6.2), 1.35) * (1 - sm5((s - 7.0) / 3.6)); }, rateB = t => t < Q.ROAR ? 0 : t < Q.FRZ ? 1 - sm5((t - Q.FRZ + 0.45) / 0.45) : 0;
  const IR = mkInt(rateR, Q.STAMP, Q.DARK), IB = mkInt(rateB, Q.ROAR, Q.FRZ), ADB = 0.07, LUR = 0.16, lur = u => { u = c01(u); return 1 - (1 - u) * (1 - u) * (1 - u); };   /* rykket etter stoppet: fort ut og mykt på plass, som en sekundviser */
  /* etter stoppet: to hakk fram (36,75 og 40,75), og så står sekundet og slår fram og tilbake hvert fjerde sekund mens navnet venter */
  const tkB = t => { if (t < Q.TK) return 0; const n = floor((t - Q.TK) / 4); let s = 0; for (let i = 0; i <= n; i++) s += (i < 2 || i % 2 ? 1 : -1) * lur((t - Q.TK - 4 * i) / LUR); return s; };
  const W = t => wWalk(min(t, Q.STAMP)) - IR(t) + IB(t) + ADB * tkB(t), WS = t => wWalk(min(t, Q.STAMP)) - IR(t) + 1.6 * IB(t) + ADB * 3 * tkB(t), WK = t => wWalk(min(t, Q.STAMP)) - 3 * IR(t) + 5 * IB(t), rateS = t => (WS(t + 0.012) - WS(t - 0.012)) / 0.024;
  const WR = W(Q.ROAR), WSR = WS(Q.ROAR), BA = t => IB(t) + ADB * tkB(t), AF = IB(Q.FRZ), ringR = a => 34 * (1 - Math.exp(-a * 2.1)), GRAV = 7.5;   /* AF: brølets alder i verdens tid når tiden stopper (rundt 1,5 s) */
  /* STOPPET SOM EN FRONT (runde 4): tiden stopper ikke i hele verden på samme bilde. Stoppet går ut fra diamanten som et skall (FZV sekunder per meter), så det nærmeste
     henger først, og det som er lenger ute, flyr videre til skallet tar det igjen (FZ0: når skallet forlater ham, i sekunder etter brølet; FZE: bremsingen). Steinen, kornene,
     støvet og snøen har hver sin alder etter avstanden, regnet likt her (ageI) og i skyggerne (AGEF: uFz = sekunder siden brølet, FZ0, FZV, hakkene i verdens tid). STK: hvor
     langt det som henger, rykker for hvert hakk i uret (36,75 og 40,75). */
  const FZ0 = Q.FRZ - Q.ROAR - 0.9, FZV = 1 / 30, FZE = 0.45, STK = 0.12, ageI = (dist, su, tk) => { const ts = FZ0 + dist * FZV, x = c01((su - ts) / FZE); return min(su, ts) + FZE * (x - 0.5 * x * x) + (tk || 0); };
  const AGEF = `uniform vec4 uFz; float ageF(float dist){ float ts = uFz.y + dist * uFz.z, x = clamp((uFz.x - ts) / ${FZE}, 0., 1.); return min(uFz.x, ts) + ${FZE} * (x - .5 * x * x) + uFz.w; }
float rateF(float dist){ return 1. - clamp((uFz.x - uFz.y - dist * uFz.z) / ${FZE}, 0., 1.); }`;
  /* ---------- BRØLET (runde 3, Jazz 8.12: «Bilde to kan det bli eeenda mer eksplosjon og kraft» og «Himmelen bak kan bli enda mer voldsom») ----------
     Under holdet samler skyene seg i en virvel over ham (tiden samles). I brølet skyter en stråle fra diamanten rett opp i skyene, skydekket slår sammen i virvelen,
     en kuppel av lys feier ut over alt, tre lyn slår ned bak ham, og himmelen sprekker ut fra senit som glasset på et ur. Når tiden stopper (34,45), står lynene,
     sprekkene og virvelen frosset: himmelen er knust resten av filmen og i arenaen. Alt etter brølet går på brølets alder i verdens tid (a), så det fryser med verden. */
  const PRE = [[30.35, -24, 0.32], [31.55, 33, 0.28], [99, 0, 0]];   /* i holdet: stumme lyn langt inne i skyveggen (bare skyen lyser), forvarselet */
  const BOLT = [[0.16, 4, 0.8, 0.09], [0.95, -38, 0.72, 0.07], [1.32, 40, 0.84, 0.11]];   /* [når (a), retning (grader: 0 = mot −z, + mot +x), toppen og foten (radianer over horisonten)] */
  const ln1 = b => b < 0 ? 0 : b < 0.034 ? 1 : max(0, 1 - (b - 0.034) / 0.12) * 0.5;   /* ett blink per lyn: første returslag lyser, og kanalen dør langsomt ned til formen som står (ingen etterblink: høyst tre blink i sekundet per felt) */
  const boltK = (i, a) => { const b = a - BOLT[i][0]; return b < 0 ? 0 : max(ln1(b), 0.4 + 0.25 * (1 - c01(b / 0.5))); }, boltF = (i, a) => ln1(a - BOLT[i][0]);   /* lynet står igjen som form */
  const crackR = a => a <= 0.25 ? 0 : 4.6 * (1 - Math.exp(-(a - 0.25) * 2.0)), beamK = a => a <= 0 ? 0 : sm5(a / 0.06) * (1 - sm5((a - 0.2) / 1.15));
  const domeR = a => 75 * (1 - Math.exp(-a * 1.5)), domeK = a => a <= 0 ? 0 : sm5(a / 0.05) * (1 - sm5(a / 1.45));
  const vxH = t => sm5((t - 29.3) / 3.4), vxRot = (t, a) => 0.05 * max(0, min(t, Q.ROAR) - 29.3) ** 2 + 2.4 * (1 - Math.exp(-max(0, a) * 1.3));   /* virvelen: dannes i holdet, slynges i brølet */
  /* slagene som klokkeverk (platene på ryggen klikker ett hakk): antall slag så langt, med et kort, hardt steg uten utsving */
  const clk = t => { let s = 0; for (const k of TKA) { if (t < k) break; s += c01((t - k) / 0.07); } s += c01((t - Q.TOP) / 0.07); if (t >= Q.TK) { const n = floor((t - Q.TK) / 4); for (let i = 0; i <= n; i++) s += c01((t - Q.TK - 4 * i) / 0.07); } return s; }, tri = x => 1 - abs((x % 2) - 1);

  /* ---------- Gangen: en ren funksjon av tiden. Ett bein om gangen i rekkefølgen venstre for, høyre bak, høyre for, venstre bak (som en elefant), ett fotslag per slag
     i låta. Kroppen går jevnt (V0) og bremser til han står (ZEND); hver fot står der den ble satt til den løftes, og svinger fram til kroppens plass midt i neste støtte. ---------- */
  const V0 = 1.07, ZEND = -1.0, SWG = 1.3, MID = (4 - SWG) / 2, vB = t => V0 * (1 - sm5((t - 12.4) / 1.9)), ZI = mkInt(vB, -9, 15.5), zB = t => ZEND - (ZI(15.5) - ZI(t)), wa = t => vB(t) / V0;
  /* x, z: leddet over foten (håndleddet eller hasen) sett fra kroppen. cx, cz: midten av fotavtrykket sett fra leddet (ringene, støvet og skyggen står der). up: løftet i
     svingen. cu: hvor mye poten folder seg (klørne ned og bak) rett etter at den letter, rc: hvor mye klørne løftes for å ta imot rett før den lander. */
  const FT = { LF: { o: 0, x: 2.05, z: 2.1, up: 0.85, cu: 0.62, rc: 0.3, cx: 0.1, cz: 0.75, last: 12 }, RH: { o: 1, x: -2.25, z: -2.0, up: 0.6, cu: 0.45, rc: 0.22, cx: -0.16, cz: 1.1, last: 13 },
    RF: { o: 2, x: -2.05, z: 2.1, up: 0.85, cu: 0.62, rc: 0.3, cx: -0.1, cz: 0.75, last: 14 }, LH: { o: 3, x: 2.25, z: -2.0, up: 0.6, cu: 0.45, rc: 0.22, cx: 0.16, cz: 1.1, last: 11 } }, FN = ['LF', 'RH', 'RF', 'LH'];
  /* POTENE (runde 3, Jazz 8.12: «Føttene er rare og er ikke plantet på bakken», med det offisielle bildet som fasit). Hver fot er en rund pote med tre sølvklør. I modellens
     hvilestilling peker klørne vannrett ut til siden (forføttene ut og fram, bakføttene rett ut), og i runde 2 ble foten holdt slik: den sto på kanten med klørne til siden.
     Nå dreies poten fra hvilen til fasitens stilling: klørne fram og ned i bakken (th under vannrett, ga utover), poten flat, og leddet akkurat så høyt at både poten og
     klotuppene ligger i bakken (regnes av modellens egne punkter når figuren lages, mkFeet). c = klørnes retning i hvile, s = linja de tre klotuppene står på (venstre side,
     figurens ramme), målt på modellen med work/raids3d/dialga/verktoy/fot.py. */
  const FB = { fore: { c: [0.79, 0.217, 0.573], s: [0.551, 0.156, -0.82], th: 27 * RAD, ga: 9 * RAD }, hind: { c: [0.973, 0.231, 0.021], s: [0.019, 0.008, -1], th: 33 * RAD, ga: 6 * RAD } };
  const HO = 0.5, AHO = 0.4;   /* hælen løftes de siste 0,5 s før foten letter: poten ruller over klørne til 0,4 rad, så vekten går over i klørne før beinet svinger */
  /* foten på tiden t: x og z for leddet når foten står (z0, og z1 der den lander neste gang), u = hvor langt i svingen (−1: står), ho = hvor langt hælen er løftet */
  const footSt = (f, t) => { const F = FT[f], iM = (F.last - F.o) / 4, x = (t - TKA[0] - F.o) / 4, i = min(iM, floor(x)), L0 = TKA[0] + F.o + 4 * i, z0 = zB(L0 + MID) + F.z;
    if (i >= iM) return { z0, z1: z0, u: -1, ho: 0, k: 1 }; const tOff = L0 + 4 - SWG, z1 = zB(L0 + 4 + MID) + F.z, k = c01((z1 - z0) / 1.5);   /* k: korte steg løftes lavere og ruller mindre */
    if (t < tOff) return { z0, z1, u: -1, ho: k * sm3((t - tOff + HO) / HO), k }; return { z0, z1, u: (t - tOff) / SWG, ho: k, k }; };
  /* fotslagene (til ringene, støvet og lydene): tiden, stedet (midten av avtrykket) og om det er et forbein */
  const FF = TKA.map((tk, k) => { const f = FN[k % 4], F = FT[f]; return { t: tk, f, x: F.x + F.cx, z: zB(tk + MID) + F.z + F.cz, fore: k % 2 === 0 }; });
  const dipF = a => a < 0 ? 0 : (1 - Math.exp(-a / 0.06)) * Math.exp(-3.4 * a) * sin(5.6 * a), dipSum = (t, fore) => { let s = 0; for (const e of FF) if (e.fore === fore && t > e.t && t < e.t + 1.6) s += dipF(t - e.t); return s; };
  const ZLF = zB(TKA[12] + MID) + FT.LF.z, SPOS = [FT.LF.x + FT.LF.cx, 0, ZLF + 0.7 + FT.LF.cz], BC = [0, 3.2, ZEND + 2.2];   /* SPOS: der stampet lander. BC: brølets sentrum */

  /* ---------- Diamanten: det ene lyset. Den slår på hvert fotslag, blusser i stampet, lader i trinn, trekker seg sammen før brølet og står etterpå. ---------- */
  const dia = t => { if (t < TKA[0]) return 0.42;
    if (t < Q.STAMP) { const x = t - TKA[0], n = min(14, floor(x)), u = x - n; return 0.42 + (n % 2 ? 0.3 : 0.5) * Math.exp(-u / 0.4) + 0.45 * hit(t, Q.EYE, 1.6); }
    if (t < Q.LAD[0]) return 0.85 + 1.6 * Math.exp(-(t - Q.STAMP) / 0.9) + 0.06 * sin(TAU * t / 3.1);
    if (t < Q.DARK) { let v = 0.85; for (let i = 0; i < 2; i++) if (t >= Q.LAD[i]) v += 0.3 + 0.45 * Math.exp(-(t - Q.LAD[i]) / 0.7); return v; }
    if (t < Q.ROAR) return mix(1.45 + 0.7 * Math.exp(-(t - Q.DARK) / 0.5), 2.8, sm5((t - Q.DARK) / 3.6));
    if (t < Q.FRZ) return 1.5 + 2.4 * Math.exp(-(t - Q.ROAR) / 0.5);
    /* runde 4: diamanten betaler. Etter brølet er den nesten slukket, og den tennes ett trinn for hvert hakk i uret (36,75 og 40,75). Bak 'dia' står den på 1,5 som før. */
    const pay = ALT('dia') ? 1.5 : t < Q.TK ? mix(1.5, 0.45, sm5((t - Q.FRZ) / 0.6)) : t < Q.NAME ? mix(0.45, 0.95, sm5((t - Q.TK) / 0.22)) : mix(0.95, 1.5, sm5((t - Q.NAME) / 0.22));
    return pay + 0.35 * Math.exp(-((t - Q.TK + 400) % 4) / 0.9) * (t >= Q.TK ? 1 : 0); };
  const diaR = t => t < Q.DARK ? 9.5 : t < Q.ROAR ? mix(9.5, 3.6, sm5((t - Q.DARK) / 3.5)) : t < Q.FRZ ? mix(30, 20, sm5((t - Q.ROAR) / 1.6)) : 20;

  /* ---------- Riggen: alle navngitte noder under figuren, dreid om akser i FIGURENS ramme i hvile (X venstre, Y opp, Z fram), med IK i to ledd for beina.
     Modellen (3DS) har beina delt i ben og vanlige noder: LThigh (ben) → LLeg (node) → LLegSub → LFootSub, og LArm (ben) → LForeArm (node) → LForeArmSub → LHandSub.
     K.figure kjenner bare benene, så riggen skriver alle nodene selv (F.late). d = dreiningen i figurens ramme, båret videre av det som er dreid lenger inne. ---------- */
  const mkRig = (T, f) => { f.late = null; f.clear(); f.apply(); f.root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), M = new T.Matrix4(), N = {}, order = [], ID = new T.Quaternion(), tq = new T.Quaternion(), tv = new T.Vector3(), V3 = () => new T.Vector3();
    const wq = o => { const p = V3(), q = new T.Quaternion(), s = V3(); M.multiplyMatrices(inv, o.matrixWorld).decompose(p, q, s); return [p, q, s.x]; };
    f.root.traverse(o => { const n = bn(o.name); if (!n || o.isMesh || o === f.root || N[n]) return; let pa = o.parent; while (pa && pa !== f.root && !N[bn(pa.name)]) pa = pa.parent;
      const w = wq(o), pw = wq(o.parent); N[n] = { o, n, par: pa && pa !== f.root ? N[bn(pa.name)] : null, p: w[0], PR: pw[1], PRi: pw[1].clone().invert(), ps: pw[2], L: o.quaternion.clone(), lp: o.position.clone(), d: new T.Quaternion(), D: new T.Quaternion(), P: w[0].clone(), off: null }; order.push(N[n]); });
    const G = { N, order,
      reset() { for (const q of order) { q.d.identity(); q.off = null; } return G; },
      rot(n, ax, ang) { const q = N[n]; if (q && ang) q.d.multiply(tq.setFromAxisAngle(ax, ang)); return G; },
      move(n, x, y, z) { const q = N[n]; if (q) q.off = (q.off || V3()).add(tv.set(x, y, z)); return G; },
      solve() { for (const q of order) { const pa = q.par; if (pa) { q.D.copy(pa.D).multiply(q.d); q.P.copy(q.p).sub(pa.p).applyQuaternion(pa.D).add(pa.P); } else { q.D.copy(q.d); q.P.copy(q.p); } if (q.off) q.P.add(tv.copy(q.off).applyQuaternion(pa ? pa.D : ID)); } return G; },
      /* IK i to ledd: up → lo → end skal nå tgt (figurens ramme). pole = retningen kneet eller albuen peker. Foten holdes som i hvile (flat), dreid med er (valgfri). */
      ik(up, lo, end, tgt, pole, er) { const U = N[up], L = N[lo], E = N[end], Dp = U.par ? U.par.D : ID, a = U.P, u0 = V3().subVectors(L.p, U.p), l0 = V3().subVectors(E.p, L.p), Lu = u0.length(), Ll = l0.length();
        const v = V3().subVectors(tgt, a); U.ext = v.length() / (Lu + Ll); const dist = min(max(v.length(), abs(Lu - Ll) + 1e-3), Lu + Ll - 1e-3), dir = v.normalize(), x = (Lu * Lu - Ll * Ll + dist * dist) / (2 * dist), y = Math.sqrt(max(Lu * Lu - x * x, 0));
        const pp = V3().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(), e = V3().copy(dir).multiplyScalar(x).addScaledVector(pp, y);   /* albuen sett fra skulderen */
        const Du = new T.Quaternion().setFromUnitVectors(V3().copy(u0).normalize().applyQuaternion(Dp), V3().copy(e).normalize()).multiply(Dp);
        const Dl = new T.Quaternion().setFromUnitVectors(V3().copy(l0).normalize().applyQuaternion(Du), V3().copy(dir).multiplyScalar(dist).sub(e).normalize()).multiply(Du);
        U.d.copy(Dp).invert().multiply(Du); L.d.copy(Du).invert().multiply(Dl); E.d.copy(Dl).invert(); if (er) E.d.multiply(er); return G; },
      write() { for (const q of order) { q.o.quaternion.copy(q.PRi).multiply(q.d).multiply(q.PR).multiply(q.L); if (q.off) q.o.position.copy(tv.copy(q.off).applyQuaternion(q.PRi).multiplyScalar(1 / q.ps)).add(q.lp); else q.o.position.copy(q.lp); } },
      /* et punkt som henger på en node (gitt i figurens ramme i hvile), slik det står nå */
      at(n, p, out) { const q = N[n]; return (out || V3()).copy(p).sub(q.p).applyQuaternion(q.D).add(q.P); } };
    f.late = () => G.write(); return G; };

  /* ---------- Skuespillet: mål som trinn i tiden, og fjærer som lager bevegelsen (lange ramper, ingen brå vending). Hver bevegelse har en grunn vi ser:
     han GÅR (hodet høyt og stødig, blikket fram) · han SER OSS og stanser (hodet ned mot oss, øyet tennes) · han LØFTER foten og setter den ned (tiden snur) ·
     han SER OPP på himmelen som åpner seg, og følger stjernene som går baklengs · hodet kommer ned i trinn mens han lader, til blikket står på oss igjen ·
     han SETTER SEG på bakbeina, STEILER og blir hengende i toppen · forbeina SLÅR ned og han brøler · han reiser seg og ser ned på oss. ---------- */
  const headT = t => t < 14.1 ? [0.03, 0] : t < Q.STAMP + 0.4 ? [0.56, 0.12] : t < 19.0 ? [-0.2, 0.02] : t < 22.0 ? [-0.42, 0.24] : t < Q.LAD[0] ? [-0.4, -0.2] : t < Q.LAD[1] ? [-0.18, -0.06] : t < Q.LAD[2] ? [0.02, 0] : t < Q.ROAR - 0.03 ? [0.24, 0.04] : t < Q.FRZ + 1.25 ? [-0.05, 0] : t < Q.NAME - 0.2 ? [0.22, -0.26] : [0.16, 0.12];
  const HSP = X.follow(headT, { f: 0.45, z: 1, t0: 0 });
  const LSP = X.follow(t => stp(t, Q.EYE + 0.12, Q.STAMP - 0.11), { f: 1.15, z: 0.9, t0: Q.EYE - 0.5 });
  const liftK = t => t < Q.STAMP - 0.11 ? LSP(t) : t < Q.STAMP ? LSP(Q.STAMP - 0.11) * (1 - ei(seg(t, Q.STAMP - 0.11, Q.STAMP))) : 0, stepZ = t => 0.7 * sm5((t - Q.EYE - 0.2) / 1.4);
  const CSP = X.follow(t => stp(t, Q.DARK + 0.3, Q.DARK + 1.7), { f: 0.85, z: 1, t0: Q.DARK }), USP = X.follow(t => stp(t, Q.DARK + 1.15, Q.ROAR + 1), { f: 0.5, z: 1, t0: Q.DARK });   /* krøken, og steilingen (langsomt opp, så henger toppen) */
  const rearK = t => t < Q.ROAR - 0.13 ? USP(t) + 0.05 * c01((t - Q.DARK - 2.6) / 1.3) : t < Q.ROAR ? (USP(Q.ROAR - 0.13) + 0.05) * (1 - ei(seg(t, Q.ROAR - 0.13, Q.ROAR))) : 0;
  const RSP = X.follow(t => stp(t, Q.ROAR - 0.03, Q.FRZ + 1.0), { f: 2.6, z: 0.55, t0: Q.ROAR - 0.5 }), JSP = X.follow(t => t >= Q.ROAR - 0.03 ? (t < Q.FRZ + 0.5 ? 1 : 0.08) : 0, { f: 6, z: 0.75, t0: Q.ROAR - 0.5 });
  const JOP = X.follow(t => t >= Q.ROAR - 0.03 ? 1 : 0, { f: 6, z: 0.75, t0: Q.ROAR - 0.5 }), jawK = t => NB5() && t < Q.TK ? JOP(t) * (1 - 0.92 * sm5((t - VID - 0.05) / 0.7)) : JSP(t);   /* runde 5: kjeven står åpen gjennom nærbildet og lukkes langsomt når han er alene i det som står */
  const UPS = X.follow(t => t < 14.7 ? 0 : 1, { f: 0.6, z: 1, t0: 14 });   /* han retter seg opp når han står */
  /* KROPPEN I RUNDE 4 (bak nøkkelen 'kropp' står runde 3). Brølet er som i spillene (bevegelseskortet 10.12: «hodet kastes opp til snuten peker nesten rett mot
     himmelen», forbeina «bredere i en stiv A», ryggfinnene spres): slaget pisker halsen fram, og så kastes hodet opp og holdes der mens brølet strømmer ut mot
     himmelen, som svarer (RUP). Bakparten tar imot: hoftene synker og skjelver gjennom hele brølet. I holdet før svaier han i toppen, kjeven åpner seg langsomt
     (innpusten), og finnene dirrer. I gangen løftes poten sakte og settes tungt (sakte først, fort til slutt, som et tre som faller), og småtingene (finnene,
     kjeven) dirrer et øyeblikk når en forpote lander (jitF), mens hofta går jevnt: massen holder farten. */
  const RUP = X.follow(t => stp(t, Q.ROAR + 0.07, Q.FRZ + 0.95), { f: 1.45, z: 0.74, t0: Q.ROAR - 0.5 });
  const jitF = t => { let s = 0; for (const e of FF) if (e.fore && t > e.t && t < e.t + 0.6) { const a = t - e.t; s += Math.exp(-a / 0.11) * sin(TAU * 11.5 * a); } const b = t - Q.STAMP; if (b > 0 && b < 0.8) s += 1.6 * Math.exp(-b / 0.14) * sin(TAU * 10 * b); const c = t - Q.ROAR; if (c > 0 && c < 1) s += 2 * Math.exp(-c / 0.16) * sin(TAU * 10 * c); return s; };
  const dipS = (t, d) => { const a = t - Q.STAMP - (d || 0); return a < 0 ? 0 : Math.exp(-4.2 * a) * sin(11 * a); }, dipR = (t, d) => { const a = t - Q.ROAR - (d || 0); return a < 0 ? 0 : Math.exp(-3.4 * a) * sin(9 * a); };
  /* vifta på ryggen: ett hakk i stampet, ett for hvert trinn i ladningen, helt åpen i steilingen og brølet */
  const fanT = t => 0.13 * (io(seg(t, Q.STAMP, Q.STAMP + 0.2)) + io(seg(t, Q.LAD[0], Q.LAD[0] + 0.2)) + io(seg(t, Q.LAD[1], Q.LAD[1] + 0.2)) + io(seg(t, Q.LAD[2], Q.LAD[2] + 0.2))) * (1 - 0.5 * sm5((t - Q.FRZ - 1) / 2)) + 0.3 * c01(rearK(t)) + 0.2 * RSP(t);
  const TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5'], NECK = ['Neck1', 'Neck2', 'Neck3', 'Head'];
  /* GANGEN I KROPPEN (runde 3: ikke stiv). En ren funksjon av tiden, så halsen og halen kan henge etter den: vekten over siden som står, skuldrene og hoftene fram med
     beinet som svinger, og kroppen synker ned på hvert bein som lander (fronten for forbeina, baken for bakbeina) og retter seg langsomt opp igjen. */
  const gait = t => { const w = wa(t), ph = (t - TKA[0]) / 4, dC = dipSum(t, true), dH = dipSum(t, false);
    return { w, ph, dC, dH, sway: 0.3 * w * cos(TAU * (ph - 0.2)), ysh: 0.07 * w * cos(TAU * (ph - 0.36)), yhp: 0.075 * w * cos(TAU * (ph - 0.12)), wp: -0.02 * w * cos(2 * TAU * ph) + 0.06 * dC - 0.045 * dH, roll: 0.035 * w * cos(TAU * (ph - 0.2)) }; };
  /* kraftslaget i brølet går fra hofta gjennom ryggen og halsen til hodet: hvert ledd får fjæra litt senere enn det som er innenfor (sekunder) */
  const RW = { Waist: -0.16, Spine1: -0.11, Spine2: -0.06, Neck1: -0.02, Neck2: 0.02, Neck3: 0.06, Head: 0.09 }, rrA = (t, k) => RSP(t - RW[k]);
  /* halsen og hodet henger etter skuldrene: de dreies og nikkes med kroppen og svinger litt etter (kjeden), og hodet synker med fronten i hvert forfotslag */
  const neckD = t => { const g = gait(t); return [0.6 * g.wp + 0.25 * g.dC + 0.22 * dipS(t, 0) + 0.35 * (rrA(t, 'Spine2') - rrA(t, 'Neck1')), 1.4 * g.ysh + 0.12 * g.w * sin(TAU * (g.ph - 0.2)), 0]; };
  const NCH = X.chain({ bones: NECK, drive: neckD, f: 0.8, fo: 0.9, z: 0.68, lim: 0.16, t0: -2 });
  /* halen: svinger mot hoftene i gangen (motvekt), hopper med bakbeina, og får skjelvet fra stampet og kraftslaget i brølet */
  const tailD = t => { const g = gait(t); return [0.16 * dipS(t, 0.1) + 0.22 * dipR(t, 0.1) - 0.3 * rrA(t, 'Waist') + 0.05 * g.w * sin(TAU * (t - TKA[0]) / 2) + 0.18 * g.dH, -0.19 * g.w * cos(TAU * (g.ph - 0.2)) + 0.03 * sin(TAU * t / 9) + 0.1 * holdK(t) * sin(TAU * (t - 29) / 2.7), 0]; };
  const TCH = X.chain({ bones: TAIL, drive: tailD, f: 0.75, fo: 0.8, z: 0.5, lim: 0.55, t0: -2 });
  /* stoppet: kroppen har fart og blir båret litt fram før den setter seg bak igjen (et tungt stopp er et skjelv, ikke en bråstans) */
  const STP = X.follow(wa, { f: 0.62, z: 0.48, t0: 10 }), stopL = t => t < 11 ? 0 : STP(t) - wa(t);
  /* HOLDET (runde 3): i toppen av steilingen står han ikke død. Han puster tungt og fortere, hodet følger med, en spenning skjelver i ryggen, og potene bøyer seg
     langsomt (fra han setter seg). Steilingen og slaget går fra hofta gjennom ryggen og halsen til hodet: hvert ledd får det litt etter leddet innenfor (RK, sekunder). */
  const holdK = t => sm5((t - Q.DARK - 0.1) / 1.2) * (1 - sm5((t - Q.ROAR + 0.16) / 0.12)), RK = { Spine1: 0.03, Spine2: 0.055, Neck1: 0.075, Neck2: 0.095, Neck3: 0.115, Head: 0.135 }, rkA = (t, k) => rearK(t - RK[k]);
  const DY0 = 0.85, DY1 = 0.92, HIP = [0.55, 1.46];   /* kroppens løft i gangen og når han står, og hoftens plass sett fra Waist (y opp, z bak): steilingen dreies om hoftene */
  const DIA0 = [0, 4.56, 3.1], EYE0 = [0.68, 9.36, 5.8];
  const pose = (S, t) => { const rg = S.rg, AX = S.AX, b = sin(TAU * t / 5.6), h = HSP(t), ph = (t - TKA[0]) / 4, w = wa(t), zb = zB(t), lf = liftK(t), cr = CSP(t) * (1 - sm5((t - Q.DARK - 1.7) / 1.3)), rk = rearK(t), rr = RSP(t), dS = dipS(t, 0), dR = dipR(t, 0),
      g = gait(t), hl = holdK(t), bh = sin(TAU * (t - 29) / 2.3), tr = 0, rs = sm5((t - Q.ROAR - 0.25) / 1.1) * (1 - sm5((t - Q.FRZ - 0.6) / 0.9)), rh2 = rs * sin(TAU * (t - Q.ROAR) / 0.62) * (0.6 + 0.4 * sm5((t - Q.ROAR - 0.25) / 0.5)), rk1 = rkA(t, 'Spine1'), rk2 = rkA(t, 'Spine2'), dC = g.dC, dH = g.dH, tl = TCH.at(t), nl = NCH.at(t), td = tailD(t), fan = fanT(t), nt = tri(clk(t)), up = UPS(t), sl = stopL(t), rW = rrA(t, 'Waist'), r1 = rrA(t, 'Spine1'), r2 = rrA(t, 'Spine2');
    const NW = !ALT('kropp'), ru = NW ? RUP(t) : 0, jt = NW ? jitF(t) : 0, rT = t - Q.ROAR, rq = NW && rT > 0 ? rs * (0.018 * sin(TAU * 8.6 * rT) + 0.012 * sin(TAU * 13.1 * rT + 1)) : 0, sgk = NW && rT > 0 ? sin(PI * c01((rT - 0.2) / 2.4)) : 0, hsw = NW ? hl * sin(TAU * (t - 29) / 3.3) : 0, inh = NW && t < Q.ROAR ? sm5((t - Q.ROAR + 1.25) / 1.0) : 0;
    const sway = g.sway, ysh = g.ysh, yhp = g.yhp, wp = g.wp + 0.05 * sl;
    const th = wp - 0.34 * rk + 0.045 * rW + 0.025 * cr - 0.02 * lf + 0.05 * dS, sT = sin(th), cT = cos(th), oy = HIP[0] * cT - HIP[1] * sT - HIP[0], oz = HIP[0] * sT + HIP[1] * cT - HIP[1];
    rg.reset();
    rg.rot('Waist', AX.X, th).rot('Waist', AX.Z, g.roll + 0.03 * lf).rot('Waist', AX.Y, 0.3 * yhp);
    rg.move('Waist', sway - 0.3 * lf + 0.1 * hsw, mix(DY0, DY1, up) + 0.04 * b + 0.06 * bh * hl - 0.2 * dC - 0.15 * dH - 0.42 * cr - 0.3 * dS + oy - 0.42 * rW + 0.14 * dR + rq - 0.14 * sgk - 0.07 * inh, oz + 0.16 * sl - 0.3 * cr - 0.12 * lf + 0.85 * rW + 0.22 * sm5((t - Q.STAMP) / 0.9) + 0.25 * sm5((t - Q.ROAR - 0.3) / 1.2) - 0.22 * sgk + 0.6 * rq);   /* vekten fram over foten han stampet med, og over forbeina etter brølet */
    /* ryggen bøyer seg med gangen (skuldrene og hoftene mot hver sin side, en myk S), og kraftslaget i brølet går gjennom den ledd for ledd */
    rg.rot('Hips', AX.Y, yhp).rot('Hips', AX.Z, -0.5 * g.roll).rot('Spine1', AX.Y, ysh * 0.55 - 0.25 * yhp).rot('Spine1', AX.X, -0.012 * b + 0.05 * dS - 0.04 * rk1 + 0.1 * r1 - 0.03 * lf + 0.02 * dC + tr).rot('Spine2', AX.Y, ysh * 0.55).rot('Spine2', AX.Z, 0.4 * g.roll).rot('Spine2', AX.X, -0.008 * b - 0.05 * rk2 + 0.08 * r2 + 0.04 * dipS(t, 0.05) + 0.025 * dC - 0.035 * bh * hl - 0.7 * tr - 0.022 * rh2).rot('Spine2', AX.Y, 0.5 * tr);
    /* halsen og hodet følger vekten: de nikker med fronten i hvert forfotslag og henger etter skuldrene (kjeden NCH), mens blikket holder retningen (hodet tar opp
       halve nikket). I steilingen går nakken bakover med brystet og krummer seg fram igjen, så blikket står på oss hele veien opp; brølet kaster hodet fram. */
    const pit = h[0] + 0.015 * b + 0.14 * dipS(t, 0.09) + 0.035 * sin(TAU * (t - 29) / 2.9 + 1) * hl, yaw = h[1] + 0.06 * sin(TAU * (t - 29) / 3.7) * hl, nk = -0.45 * wp, kn1 = rkA(t, 'Neck1'), kn2 = rkA(t, 'Neck2'), kn3 = rkA(t, 'Neck3'), kh = rkA(t, 'Head'), rn1 = rrA(t, 'Neck1'), rn2 = rrA(t, 'Neck2'), rn3 = rrA(t, 'Neck3'), rh = rrA(t, 'Head');
    rg.rot('Neck1', AX.Y, 0.25 * yaw - 0.55 * ysh + nl[0][1]).rot('Neck1', AX.X, 0.3 * pit + nk - 0.1 * kn1 + 0.24 * rn1 + nl[0][0] + 0.05 * dC + 0.1 * cr + 0.07 * rs + 0.015 * rh2).rot('Neck2', AX.Y, 0.25 * yaw + nl[1][1]).rot('Neck2', AX.X, 0.25 * pit + 0.08 * kn2 + 0.1 * rn2 + nl[1][0])
      .rot('Neck3', AX.Y, 0.2 * yaw + nl[2][1]).rot('Neck3', AX.X, 0.2 * pit + 0.17 * kn3 - 0.1 * rn3 + nl[2][0]).rot('Head', AX.Y, 0.3 * yaw + 0.5 * nl[3][1] - 0.2 * ysh).rot('Head', AX.X, 0.25 * pit + 0.26 * kh - 0.34 * rh + 0.06 * rs - 0.02 * rh2 + 0.04 * dipR(t, 0.06) + 0.5 * nl[3][0] - 0.03 * dC);
    if (NW) rg.rot('Spine2', AX.X, -0.07 * ru).rot('Neck1', AX.X, -0.04 * ru - 0.05 * inh).rot('Neck2', AX.X, -0.08 * ru - 0.04 * inh).rot('Neck3', AX.X, -0.16 * ru + 2 * rq).rot('Head', AX.X, -0.4 * ru + 0.2 * rh - 0.06 * inh + 3 * rq).rot('Neck1', AX.Z, 0.5 * rq).rot('Spine2', AX.Z, 0.02 * hsw).rot('Hips', AX.X, 0.05 * sgk + 2 * rq);   /* hodet mot himmelen i brølet; holdet svaier og puster inn */
    rg.rot('Jaw', AX.X, (NB5() && t < Q.TK ? 0.7 - 0.08 * sm5((t - VID - 0.05) / 0.7) : 0.62) * max(0, jawK(t)) + 0.012 * (1 + b) + 0.05 * rh2 + 0.16 * ru + 0.2 * inh + 0.01 * jt);
    /* halen: fjærkjeden (det som henger etter), ankeret, og i steilingen bøyes den opp så den blir liggende langs bakken som motvekt */
    const tc = max(0, -th);
    rg.rot('Tail1', AX.X, td[0] + tl[0][0] + 0.45 * tc).rot('Tail1', AX.Y, td[1] + tl[0][1] - yhp); for (let i = 1; i < 5; i++) rg.rot(TAIL[i], AX.X, tl[i][0] + (i === 1 ? 0.33 : i === 2 ? 0.2 : 0) * tc).rot(TAIL[i], AX.Y, tl[i][1]);
    /* platene: vifta på ryggen åpner seg i trinn, og alle platene klikker ett hakk på hvert slag (klokkeverket) */
    const fq = fan + 0.045 * nt + 0.22 * ru + 0.02 * jt + (NW ? 0.012 * hl * sin(TAU * 6.3 * t) * sm5((t - Q.DARK - 1.5) / 2) + 2.5 * rq : 0); rg.rot('Feeler2', AX.X, -0.05 * fan + 0.06 * dipS(t, 0.07) + 0.07 * dipR(t, 0.07) - 0.02 * nt + 0.03 * dH + 0.015 * jt);
    rg.rot('LFeelerB1', S.fanL, 0.5 * fq).rot('RFeelerB1', S.fanR, 0.5 * fq).rot('LFeelerC1', S.fanL, 0.8 * fq - 0.03 * nt).rot('RFeelerC1', S.fanR, 0.8 * fq - 0.03 * nt).rot('FeelerA1', AX.X, -0.2 * fan - 0.03 * nt);
    rg.rot('Feeler1', AX.X, 0.03 * nt - 0.1 * rr).rot('Feeler3', AX.X, -0.035 * nt - 0.12 * fan).rot('Feeler4', AX.X, 0.035 * nt - 0.12 * fan).rot('Feeler5', AX.X, -0.035 * nt - 0.12 * fan);
    /* skulderbladene glir med forbeina: fram og litt ned når foten strekker seg fram og lander, bak når den skyver av */
    for (const f of ['LF', 'RF']) { const st = footSt(f, t), F = FT[f], zf = st.u < 0 ? st.z0 : mix(st.z0, st.z1, sm3(st.u)), d = c01((zf - zb - F.z + 0.2) / 1.6) * 2 - 1, k = w * d;
      rg.move(F.x > 0 ? 'LShoulder' : 'RShoulder', 0, -0.07 * max(0, k), 0.2 * k); }
    rg.solve();
    /* beina: potene står flatt i verden (IK til leddet over poten), albuene bak og knærne fram. Venstre forfot er stampet; i steilingen henger begge forbeina foldet under brystet. */
    const P = S.pl, tg = S.tg, bl = sm5((rk - 0.1) / 0.28), zs = 0.45 * stp(t, Q.DARK + 1.4);
    for (const f of FN) { const F = FT[f], G = S.FQ[f], st = footSt(f, t), fore = F.z > 0, L = F.x > 0; let x = F.x, y = G.h, z, a = 0, lift = 0;
      if (st.u < 0) { z = st.z0; if (st.ho > 0) { a = AHO * st.ho; const o = G.roll(a); x += o.x; y += o.y; z += o.z; } }   /* står: helt stille; de siste 0,5 s ruller poten over klørne */
      else { const u = st.u, a0 = AHO * st.k, o = G.roll(a0), e = sm3(u), w = Math.pow(u, 1.15), s2 = sin(PI * u);   /* svingen: fra der hælen slapp til neste avtrykk */
        lift = F.up * (0.35 + 0.65 * st.k) * 4 * w * (1 - w); a = a0 * (1 - sm3(u)) + F.cu * st.k * s2 * s2 * (1 - u) * 1.9 - F.rc * st.k * s2 * u * u * 2;
        const e2 = NW ? sm3(Math.pow(u, 1.3)) : e; if (NW) lift = F.up * (0.35 + 0.65 * st.k) * 1.08 * Math.pow(sin(PI * Math.pow(u, 1.55)), 0.9);   /* runde 4: poten løftes sakte, henger og settes tungt */
        x = mix(F.x + o.x, F.x, e2); z = mix(st.z0 + o.z, st.z1, e2); y = max(mix(G.h + o.y, G.h, e) + lift, G.lo(a) + 0.1 * sin(PI * u)); }   /* aldri gjennom bakken: leddet står minst så høyt som poten krever */
      if (f === 'LF') { y += (2.3 + 0.15 * c01((t - Q.TOP) / 1)) * lf; z += stepZ(t) + 0.25 * lf; a += 0.55 * lf; }
      z -= zb; if (fore) { z += zs; if (NW) x += (L ? 0.75 : -0.75) * stp(t, Q.DARK + 1.4); if (bl > 0) { const q = rg.at('Spine2', L ? S.aL : S.aR, S.v1); x = mix(x, q.x, bl); y = mix(y, q.y, bl); z = mix(z, q.z, bl); a += (0.5 + 0.14 * sin(TAU * (t - 29) / 1.9 + (L ? 0 : 1.3))) * bl; } }
      tg.set(x, y, z); S.erq.setFromAxisAngle(G.lat, a).multiply(G.q);
      if (fore) rg.ik(L ? 'LArm' : 'RArm', L ? 'LForeArm' : 'RForeArm', L ? 'LHandSub' : 'RHandSub', tg, L ? P.LF : P.RF, S.erq); else rg.ik(L ? 'LThigh' : 'RThigh', L ? 'LLeg' : 'RLeg', L ? 'LFootSub' : 'RFootSub', tg, L ? P.LH : P.RH, S.erq);
      S.ft[f].set(x + F.cx, 0, z + zb + F.cz, y - G.h); }
    rg.solve(); S.f.root.position.set(0, 0, zb); rg.at('Spine2', S.d0, S.dia); S.dia.z += zb; if (G3D.gm483 && G3D.gm483[3] != null) S.g0.z = DIA0[2] + G3D.gm483[3]; rg.at('Spine2', S.g0, S.gem); S.gem.z += zb; rg.at('Head', S.e0, S.eyeP); S.eyeP.z += zb; S.headP.copy(rg.N.Head.P); S.headP.z += zb; S.zb = zb;
    rg.at('Head', S.n0, S.nose); rg.at('Head', S.n1, S.noseD); S.noseD.sub(S.nose).normalize(); S.nose.z += zb; };

  /* ---------- Stedet: Spear Pillar (c3/sp.js) med Dialgas lag oppå: natt og uvær, snø som går på verdens klokke, ringene, søylenes deler, og det brølet kaster ---------- */
  const LINE = (r, g, b) => g > 0.6 && b > 0.7 && g - r > 0.12 ? c01((g - 0.55) / 0.22) : 0, DIAM = (r, g, b) => b > 0.5 && b - r > 0.26 ? c01((b - r - 0.2) / 0.3) : 0;
  const ENV = { rim: '#8fb8f0', glow: '#000000', fog: '#151c29', glowH: 1, y: 0, ink: '#03050a' }, DC = '#3f93ff', WIND = [3.1, 0, 1.25];
  const RV = `varying vec2 vUv; varying vec3 vW; uniform float uA, uSd;
void main(){ vUv = uv; vec3 p = position; float th = uv.x * 6.2832, n = sin(th * 3. + uSd * 7.) * .5 + sin(th * 7. + uSd * 3. + uA * .8) * .3 + sin(th * 13. + uA * 1.7 + uSd) * .2;
  p.xz *= 1. + .04 * n; p.y *= 1. + .35 * sin(th * 5. + uSd * 11.) + .2 * sin(th * 11. + uSd * 5.); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const RF = `varying vec2 vUv; varying vec3 vW; uniform float uA, uK, uSd, uGl; uniform vec3 uC, uL;
${K.GLSL.COMMON}
void main(){ float n = fbm(vec2(vUv.x * 30. + uSd * 9., vUv.y * 2.6 - uA * 1.3)), n2 = fbm(vec2(vUv.x * 67. + 4. + uSd, vUv.y * 6. - uA * 2.2));
  float body = smoothstep(.2, .62, n * .62 + n2 * .38 + (1. - vUv.y) * .6 - .28), top = 1. - smoothstep(.45, 1., vUv.y + (n - .5) * .6), a = body * top * smoothstep(0., .04, vUv.y) * uK;
  vec3 col = mix(uC * .22, uC, smoothstep(.3, .8, n2)) + uL * uGl * (1. - vUv.y) * (1. - vUv.y) * (.35 + .65 * n);
  a *= (1. - .3 * fogK(vW)) * smoothstep(3., 12., length(cameraPosition - vW)); gl_FragColor = vec4(col * a, a); }`;

  /* kuppelen av lys som brølet slår ut: en kule med lysende, flakkende kant (sett gjennom), som feier over alt og slukner før tiden stopper */
  const DVS = `varying vec3 vN, vW; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const DFS = `varying vec3 vN, vW; uniform float uK, uR, uSd;
${K.GLSL.COMMON}
void main(){ vec3 V = normalize(cameraPosition - vW), N = normalize(vN); float f = 1. - abs(dot(N, V)), n = fbm(vec2(atan(N.z, N.x) * 4. + uSd, N.y * 5. - uR * .06)), n2 = fbm(vec2(atan(N.z, N.x) * 11. - uSd, N.y * 13. + uR * .1));
  float rim = pow(f, 3.5) * (.45 + .9 * n), edge = pow(f, 14.) * (.6 + .6 * n2), fill = .05 * (.4 + n) * smoothstep(-.1, .4, N.y);
  vec3 col = vec3(.3, .55, 1.) * rim * .95 + vec3(.82, .93, 1.) * edge * .55 + vec3(.16, .3, .65) * fill;
  float a = uK * (1. - .75 * fogK(vW)); gl_FragColor = vec4(col * a, a * fill * .6); }`;
  /* Søylenes deler. Hver trommel og hvert kapitel har en plass på søyla (p, r). De som mangler i ruinen (g), ligger på bakken og går hjem til plassen sin baklengs
     gjennom fallet: de spretter brått opp og setter seg mykt (t0 = når de letter). I brølet kastes alle delene utover (v, w, dl = når bølgen når dem). */
  const HERO = { '0:5': [-10.5, 12.5, 1.5], '0:6': [-8.5, 15.5, 4], '0:7': [-12.5, 9.5, 6.5], '2:4': [-11.5, 5.5, 3], '2:5': [-8, 9, 6.5], '2:6': [-6.5, 12.5, 9], '2:7': [-12.5, 3.2, 7],
    '1:4': [10, 11.5, -1], '1:5': [8.5, 14.5, 2], '1:6': [13.5, 8, -2.5], '1:7': [12.5, 13.5, 5], '3:4': [12.5, 5.5, -1], '3:5': [9, 12.5, 5.5], '3:6': [14, 10.5, 3], '3:7': [13, 4, 2] };
  const TFL = 0.82, TDK = { '1:4': TKA[0], '1:5': TKA[2], '1:6': TKA[3] };   /* søyla han går forbi, bygges på fotslagene; resten etter stampet: først den andre på alteret, så en bølge nedover skipet */
  const mkParts = (T, S) => { const P = S.P, L = S.PL = [], cy = [], bx = [], DH = SP.DH, DR = SP.DR;
    P.cols.forEach((c, ci) => { const sx = c.x < 0 ? -1 : 1, dist = Math.hypot(c.x - BC[0], c.z - BC[2]), add = o => { o.ci = ci; o.dist = dist; L.push(o); return o; };
      c.d.forEach((di, k) => add({ k, di, p: P.DL[di].p.slice(), r: (P.DL[di].r || [0, 0, 0]).slice() }));
      if (c.whole) { add({ k: 6, di: c.cap, p: P.DL[c.cap].p.slice(), r: [0, 0, 0] }); add({ k: 7, bi: c.ab, p: P.BL[c.ab].p.slice(), r: [0, 0, 0] }); return; }
      const top = c.y0 + 1.2 + 6 * DH, alt = c.y0 === 0; let j = 0;
      const gnd = (o, kind) => { const h = ci * 13 + o.k * 7 + kind * 3, rr = alt ? 3.3 + 1.9 * j + 1.2 * rnd(h, 61) : 3.6 + 1.5 * j + 2.6 * rnd(h, 61), a = alt ? (sx > 0 ? PI : 0) + (rnd(h, 62) - 0.5) * 1.5 : rnd(h, 62) * TAU;
          let gx = c.x + cos(a) * rr, gz = c.z + sin(a) * rr; if (alt) gx = sx * max(5.6, abs(gx)); else { if (abs(gx) < 6.5) gx = sx * (13 + rr); gz = max(16.5, gz); }
          return { p: [gx, c.y0 + (kind === 0 ? DR * 0.6 : kind === 1 ? 0.24 : 0.32), gz], r: kind === 0 ? [PI / 2 + 0.2 * (rnd(h, 63) - 0.5), rnd(h, 64) * TAU, 0.16 * (rnd(h, 65) - 0.5)] : [0.1 + 0.1 * rnd(h, 63), rnd(h, 64) * TAU, 0.1 * (rnd(h, 65) - 0.5)] }; };
      /* runde 4 (t0): bølgen i skipet går MOT ham. Den kommer bakfra, går forbi kameraet og opp mot alteret, så søylene foran oss reiser seg én etter én inn mot ham
         (før gikk den fra alteret og bakover, og bildet fra skipet viste søyler som alt sto). t0o = runde 3 (nøkkelen 'kam'). */
      const t0o = (k, d) => { const e = TDK[ci + ':' + k]; return (e != null ? e + 0.03 : alt ? Q.STAMP + 0.25 + 0.34 * j : Q.STAMP + 2.4 + (c.z - 20) / 30 + 0.36 * j) + (d || 0); };
      const t0 = (k, d) => { const e = TDK[ci + ':' + k]; return (e != null ? e + 0.03 : alt ? Q.STAMP + 0.25 + 0.34 * j : Q.WAVE + 0.1 + (40 - c.z) * (c.z <= 40 ? 0.08 : 0.03) + 0.26 * j) + (d || 0); };
      for (let k = c.n; k < 6; k++, j++) { const tp = 1 - 0.018 * k, o = add({ k, mi: cy.length, p: [c.x + 0.03 * (rnd(ci * 7 + k, 1) - 0.5), c.y0 + 1.2 + DH * (k + 0.5), c.z + 0.03 * (rnd(ci * 7 + k, 2) - 0.5)], r: [0, rnd(ci * 9 + k, 5) * TAU, 0], s: [DR * tp, DH, DR * tp], t0: t0(k), t0o: t0o(k) }); o.g = gnd(o, 0); cy.push(o); }
      { const o = add({ k: 6, mi: cy.length, p: [c.x, top + 0.25, c.z], r: [0, 0, 0], s: [DR * 1.25, 0.5, DR * 1.25], t0: t0(6), t0o: t0o(6) }); o.g = gnd(o, 1); cy.push(o);
        const q = add({ k: 7, mb: bx.length, p: [c.x, top + 0.85, c.z], r: [0, 0, 0], s: [3.1, 0.7, 3.1], t0: t0(6, 0.14), t0o: t0o(6, 0.14) }); q.g = gnd(q, 2); bx.push(q); c.first = L.find(e => e.ci === ci && e.g); } });
    for (const o of L) { const dx = o.p[0] - BC[0], dz = o.p[2] - BC[2], dl = Math.hypot(dx, dz) || 1, near = Math.exp(-o.dist / 30), h = o.ci * 31 + o.k * 5, sp = (3.5 + 15 * near) * (0.65 + 0.7 * rnd(h, 71)) * (0.55 + 0.11 * o.k);
      o.dl = o.dist / 55 + 0.03 * o.k; o.v = [dx / dl * sp + 2.5 * (rnd(h, 72) - 0.5), 1.5 + (4 + 7 * near) * rnd(h, 73), dz / dl * sp + 2.5 * (rnd(h, 74) - 0.5)]; o.w = [1.7 * (rnd(h, 75) - 0.5), 0.6 * (rnd(h, 76) - 0.5), 1.7 * (rnd(h, 77) - 0.5)]; o.cull = 0;
      /* de øverste delene av søylene på alteret: plassen når tiden stopper er bestemt (rundt ham, til sidene), og kastet regnes ut fra den */
      const hp = HERO[o.ci + ':' + o.k]; if (hp) { const b = AF - o.dl; o.v = [(hp[0] - o.p[0]) / b, (hp[1] - o.p[1]) / b + 0.5 * GRAV * b, (hp[2] - o.p[2]) / b]; o.w = [0.9 * (rnd(h, 75) - 0.5), 0.4 * (rnd(h, 76) - 0.5), 0.9 * (rnd(h, 77) - 0.5)]; } }
    S.pc = new T.InstancedMesh(P.geo.cyl, P.mat.col, cy.length); S.pb = new T.InstancedMesh(P.geo.box, P.mat.block, bx.length); for (const m of [S.pc, S.pb]) { m.frustumCulled = false; S.scene.add(m); } S.pm = -1; };
  const setPart = (S, o, p, r, k) => { const P = S.P; if (o.di != null) P.drum(o.di, p, r, k); else if (o.bi != null) P.block(o.bi, p, r, k); else { const m = o.mi != null ? S.pc : S.pb, i = o.mi != null ? o.mi : o.mb;
      m.setMatrixAt(i, S.M4.compose(S.v1.set(p[0], p[1], p[2]), S.Qt.setFromEuler(S.Eu.set(r[0], r[1], r[2])), S.v2.set(o.s[0] * k + 1e-6, o.s[1] * k + 1e-6, o.s[2] * k + 1e-6))); m.instanceMatrix.needsUpdate = true; } };
  const bump = x => x > 0 && x < 1 ? sin(PI * x) : 0, PP = [0, 0, 0], PR = [0, 0, 0];
  /* delene på tiden t i filmen (før brølet), eller på alderen a etter brølet (a > 0: i verdens tid; arenaen bruker bare a) */
  const parts = (S, t, a, nw, sR, tk) => { const P = S.P, post = a > 0;
    if (!post && S.pm !== 0) { for (const o of S.PL) if (!o.g) setPart(S, o, o.p, o.r, 1); }   /* de som alltid har stått: på plass */
    S.pm = post ? 1 : 0;
    for (const o of S.PL) { if (post) { if (nw) { setPart(S, o, o.p, o.r, ageI(o.dist, sR, tk) - o.dl <= 0 ? 1 : 0); continue; }   /* runde 4: når fronten når delen, tar bitene over (mkStone) */
        const b = a - o.dl; if (b <= 0) { setPart(S, o, o.p, o.r, 1); continue; }
        let bb = b, y = o.p[1] + o.v[1] * b - 0.5 * GRAV * b * b; const fl = SP.NAVE + 0.75; if (y < fl) { bb = (o.v[1] + Math.sqrt(max(0, o.v[1] * o.v[1] + 2 * GRAV * (o.p[1] - fl)))) / GRAV; y = fl; }
        PP[0] = o.p[0] + o.v[0] * bb; PP[1] = y; PP[2] = o.p[2] + o.v[2] * bb; PR[0] = o.r[0] + o.w[0] * bb; PR[1] = o.r[1] + o.w[1] * bb; PR[2] = o.r[2] + o.w[2] * bb; setPart(S, o, PP, PR, o.cull ? 0 : 1); continue; }
      if (!o.g) continue; const T0 = ALT('kam') ? o.t0o : o.t0, u = (t - T0) / TFL, g = o.g;
      if (u >= 1) { setPart(S, o, o.p, o.r, 1); continue; }
      if (u <= 0) { let hop = 0; if (t < Q.STAMP + 6) { for (const e of FF) { const d = Math.hypot(g.p[0] - e.x, g.p[2] - e.z); hop += 0.3 * Math.exp(-d / 80) * bump((t - e.t - d / 30) / 0.24); } const d = Math.hypot(g.p[0] - SPOS[0], g.p[2] - SPOS[2]); hop += 0.3 * bump((t - Q.STAMP - d / 34) / 0.3);
          const tr = c01((t - max(T0 - 0.9, T0 > Q.STAMP ? Q.STAMP : 0)) / 0.9); if (t > T0 - 0.9) hop += 0.05 * tr * abs(sin(41 * t + o.ci)); }
        PP[0] = g.p[0]; PP[1] = g.p[1] + hop; PP[2] = g.p[2]; PR[0] = g.r[0] + 0.25 * hop; PR[1] = g.r[1]; PR[2] = g.r[2]; setPart(S, o, PP, PR, 1); continue; }
      const e = 1 - (1 - u) * (1 - u), su = sm3(u); PP[0] = mix(g.p[0], o.p[0], su); PP[2] = mix(g.p[2], o.p[2], su); PP[1] = o.p[1] + (g.p[1] - o.p[1]) * (1 - u) * (1 - u) + 1.2 * sin(PI * u) * u;
      PR[0] = mix(g.r[0], o.r[0], e); PR[1] = mix(g.r[1], o.r[1], e); PR[2] = mix(g.r[2], o.r[2], e); setPart(S, o, PP, PR, 1); }
    /* den knekte toppen ligger inni den første trommelen som kommer hjem, og tas bort da */
    for (const c of P.cols) if (c.first) { const q = P.TL[c.t], on = !post && t < (ALT('kam') ? c.first.t0o : c.first.t0) + TFL * 0.92; P.top(c.t, q.p, q.r, on ? 1 : 0); } };

  /* ---------- STEINEN SOM KNUSES (runde 4; gjennomgangen 10.12, punkt 1: søylene ble «rene sylindere og skiver» som hang rundt ham i ni sekunder) ----------
     Hver trommel, hvert kapitel og hver plate er skåret i biter på forhånd: Voronoi-celler, altså konvekse biter med rette bruddflater som passer nøyaktig sammen, flest og
     minst ved et slagpunkt på siden. Når brølets front når delen, kastes den hel (som før), og litt ute i kastet (tb) sprekker den: bitene får trommelens fart og dreining
     pluss sin egen, ut fra midten. Utsiden har søylenes riller og snø (som c3/sp.js), bruddflatene er fersk, lys og ru stein. Gulvet rundt ham brytes opp i kantete biter i
     alle størrelser (før 210 like steiner). Etter hver del står en hale av støv langs banen, og der søylene sto, velter støvet opp i skyer. Alt regnes på skjermkortet som en
     ren funksjon av alderen (AGEF), så det fryser med fronten, rykker med hakkene og går baklengs i arenaens raseri. Tallene per bit ligger i en tekstur (seks piksler per bit). */
  const v3d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], v3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], v3n = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* klipper et konvekst legeme (flater: v = hjørner mot klokka sett utenfra, tag) mot halvrommet n·p ≤ d. Snittet blir en ny flate med tag 2 (bruddflate). */
  const clipF = (F, n, d) => { const out = [], cap = [];
    for (const f of F) { const v = f.v, m = v.length, nv = [];
      for (let i = 0; i < m; i++) { const a = v[i], b = v[(i + 1) % m], da = v3d(n, a) - d, db = v3d(n, b) - d; if (da <= 0) nv.push(a);
        if ((da < -1e-7 && db > 1e-7) || (da > 1e-7 && db < -1e-7)) { const k = da / (da - db), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; nv.push(p); cap.push(p); } }
      if (nv.length >= 3) out.push({ v: nv, tag: f.tag }); }
    if (cap.length >= 3) { const c = [0, 0, 0]; for (const p of cap) { c[0] += p[0] / cap.length; c[1] += p[1] / cap.length; c[2] += p[2] / cap.length; }
      const u = v3n(v3x(n, abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), w = v3x(n, u), L = cap.map(p => [Math.atan2((p[0] - c[0]) * w[0] + (p[1] - c[1]) * w[1] + (p[2] - c[2]) * w[2], (p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1] + (p[2] - c[2]) * u[2]), p]).sort((a, b) => a[0] - b[0]), vv = [];
      for (const e of L) { const l = vv[vv.length - 1]; if (!l || Math.hypot(l[0] - e[1][0], l[1] - e[1][1], l[2] - e[1][2]) > 1e-5) vv.push(e[1]); }
      if (vv.length > 2 && Math.hypot(vv[0][0] - vv[vv.length - 1][0], vv[0][1] - vv[vv.length - 1][1], vv[0][2] - vv[vv.length - 1][2]) < 1e-5) vv.pop();
      if (vv.length >= 3) out.push({ v: vv, tag: 2 }); }
    return out; };
  const solidCyl = (r, h, N) => { const F = [], top = [], bot = []; for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, x0 = cos(a0) * r, z0 = sin(a0) * r, x1 = cos(a1) * r, z1 = sin(a1) * r;
      F.push({ v: [[x0, -h / 2, z0], [x0, h / 2, z0], [x1, h / 2, z1], [x1, -h / 2, z1]], tag: 0 }); top.push([x0, h / 2, z0]); bot.push([x0, -h / 2, z0]); }
    F.push({ v: top.slice().reverse(), tag: 1 }, { v: bot, tag: 1 }); return F; };
  const solidBox = (sx, sy, sz) => { const x = sx / 2, y = sy / 2, z = sz / 2, q = (a, b, c, d) => ({ v: [a, b, c, d], tag: 1 });
    return [q([x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]), q([-x, -y, z], [-x, y, z], [-x, y, -z], [-x, -y, -z]), q([-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]), q([-x, -y, z], [-x, -y, -z], [x, -y, -z], [x, -y, z]), q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]), q([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z])]; };
  const shatter = (F0, seeds) => seeds.map((s, i) => { let F = F0; for (let j = 0; j < seeds.length && F.length; j++) if (j !== i) { const n = v3n([seeds[j][0] - s[0], seeds[j][1] - s[1], seeds[j][2] - s[2]]); F = clipF(F, n, v3d(n, [(s[0] + seeds[j][0]) / 2, (s[1] + seeds[j][1]) / 2, (s[2] + seeds[j][2]) / 2])); } return F; }).filter(F => F.length >= 4);
  /* banen i skyggerne: bitens rad i teksturen gir trommelens midte, fart, dreining, når fronten når den (dl) og når den sprekker (tb), og bitens egen midte, fart og dreining */
  const STFN = `uniform sampler2D uData; uniform float uGr;
${AGEF}
vec3 rotv(vec3 p, vec3 w, float t){ float l = length(w); if (l < 1e-5) return p; vec3 k = w / l; float a = l * t, c = cos(a), s = sin(a); return p * c + cross(k, p) * s + k * dot(k, p) * (1. - c); }
float flr(vec2 q){ return abs(q.x) < 16. && q.y < 9. && q.y > -18. ? 0. : -3.; }`;
  const STV = `attribute vec4 aU; attribute float aI; varying vec3 vW, vN, vR, vN0; varying vec4 vU;
${STFN}
void main(){ int r = int(aI + .5); vec4 d0 = texelFetch(uData, ivec2(0, r), 0), d1 = texelFetch(uData, ivec2(1, r), 0), d2 = texelFetch(uData, ivec2(2, r), 0), d3 = texelFetch(uData, ivec2(3, r), 0), d4 = texelFetch(uData, ivec2(4, r), 0), d5 = texelFetch(uData, ivec2(5, r), 0);
  float b = ageF(d4.w) - d0.w; vR = position; vN0 = normal; vU = aU; vW = position; vN = normal;
  if (b <= 0. || uFz.x <= 0. || d5.w < .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float ba = min(b, d1.w); vec3 dc = d0.xyz + d1.xyz * ba - vec3(0., .5 * uGr * ba * ba, 0.), rp = rotv(d3.xyz - d0.xyz, d2.xyz, ba), pc = dc + rp, q = rotv(position - d3.xyz, d2.xyz, ba), n = rotv(normal, d2.xyz, ba);
  if (b > d1.w) { float b2 = b - d1.w; vec3 vp = d1.xyz - vec3(0., uGr * d1.w, 0.) + cross(d2.xyz, rp) + d4.xyz;
    float fl = flr(pc.xz) + d2.w, ds = vp.y * vp.y + 2. * uGr * (pc.y - fl), tl = ds > 0. ? (vp.y + sqrt(ds)) / uGr : max(0., 2. * vp.y / uGr);
    float f2 = flr(pc.xz + vp.xz * tl) + d2.w; if (f2 != fl) { ds = vp.y * vp.y + 2. * uGr * (pc.y - f2); tl = ds > 0. ? (vp.y + sqrt(ds)) / uGr : max(0., 2. * vp.y / uGr); }
    b2 = min(b2, tl); pc += vp * b2 - vec3(0., .5 * uGr * b2 * b2, 0.); vec3 w2 = d2.xyz + d5.xyz; q = rotv(q, w2, b2); n = rotv(n, w2, b2); }
  vec3 w = pc + q; vW = w; vN = n; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const STF = `varying vec3 vW, vN, vR, vN0; varying vec4 vU; uniform vec4 uDia; uniform vec3 uDiaL, uAmbC, uKyC, uStA, uStB, uSnC, uSnD; uniform float uDiaR, uSnow;
${K.GLSL.COMMON}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 N0 = normalize(vN0);
  float n1 = vn3(vR * .23 + 3.), n2 = vn3(vR * 1.3 + 11.), n3 = vn3(vR * 5.1), tone = clamp(.5 + .7 * (n1 - .5) + .45 * (n2 - .5) + .25 * (n3 - .5), 0., 1.), dk = 0., sn = 0.;
  if (vU.w < .5) { float a = atan(vU.z, vU.x); dk = .62 * pow(.5 - .5 * cos(a * 20.), 3.) + .8 * smoothstep(.44, .5, abs(vU.y)) + .3 * smoothstep(.55, .8, vn(vec2(a * 5., vR.y * .22)));   /* utsiden: søylens riller og skjøter */
    sn = smoothstep(.62, .95, dot(N0, uSnD) + (n2 - .5) * .7 + (uSnow - .5) * .5); }
  else if (vU.w < 1.5) { dk = .35 * smoothstep(.6, .85, vn3(vR * vec3(.9, 2.6, .9) + 4.)); sn = smoothstep(.55, .85, N0.y + (n2 - .5) * .45 + (uSnow - .5) * .3); }
  else { /* bruddflaten: fersk stein, lysere enn den værbitte utsiden, ru og kornet, med mørke hakk */
    vec3 bp = vec3(vn3(vR * 5. + 1.), vn3(vR * 5. + 13.), vn3(vR * 5. + 29.)) - .5; N = normalize(N + bp * 1.1 + (vec3(n3, n2, 1. - n3) - .5) * .45);
    tone = clamp(.72 + .45 * (n2 - .5) + .35 * (n3 - .5), 0., 1.25); dk = .55 * smoothstep(.6, .78, vn3(vR * 3.1 + 2.)) + .25 * smoothstep(.7, .9, bp.x + .5); }
  vec3 alb = mix(uStA, uStB, tone) * (1. - .6 * dk); alb = mix(alb, uSnC * (.8 + .2 * n3), sn);
  vec3 L = uDia.xyz - vW; float dl = length(L), pl = max(dot(N, L / dl) * .8 + .2, 0.) * uDia.w / (1. + dl * dl / (uDiaR * uDiaR));
  vec3 col = alb * (uAmbC * (.4 + .6 * (N.y * .5 + .5)) + uKyC * max(dot(N, uKey), 0.)) + alb * uDiaL * pl;
  float rim = pow(1. - abs(dot(N, normalize(cameraPosition - vW))), 3.) * (.35 + .65 * max(dot(N, uRim), 0.)); col += alb * uRimC * rim * .3;   /* en smal, kald kant, så bitene leses mot mørket */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* støvhalen etter hver del: et bånd langs banen (det nyeste ved delen, det eldste TL sekunder bak), bredere og tynnere jo eldre støvet er */
  const TRV = `attribute float aI; attribute vec4 aT; varying vec2 vQ; varying float vA; varying vec3 vW;
${STFN}
void main(){ int r = int(aI + .5); vec4 d0 = texelFetch(uData, ivec2(0, r), 0), d1 = texelFetch(uData, ivec2(1, r), 0), d4 = texelFetch(uData, ivec2(4, r), 0), d5 = texelFetch(uData, ivec2(5, r), 0);
  float b = ageF(d4.w) - d0.w; vQ = vec2(0.); vA = 0.; vW = d0.xyz;
  if (b <= 0. || uFz.x <= 0. || d5.w < .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float TL = 1.1, bk = max(0., b - (1. - aT.x) * TL), od = b - bk; vec3 c = d0.xyz + d1.xyz * bk - vec3(0., .5 * uGr * bk * bk, 0.), tg = normalize(d1.xyz - vec3(0., uGr * bk, 0.) + 1e-4);
  c += vec3(.5, -.3, .2) * od * od; vec3 sd = normalize(cross(tg, normalize(cameraPosition - c)) + 1e-5), w = c + sd * aT.y * aT.w * (.55 + 2.6 * od);
  vA = (1. - od / TL) * smoothstep(0., .18, bk) * smoothstep(0., .2, b) * (1. - .55 * aT.x); vQ = vec2(aT.y, bk * 1.7 + aT.z * 9.); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TRF = `varying vec2 vQ; varying float vA; varying vec3 vW; uniform vec4 uDia; uniform vec3 uDiaL, uAmbC; uniform float uDiaR, uA;
${K.GLSL.COMMON}
void main(){ if (vA < .01) discard; float e = 1. - abs(vQ.x), n = fbm(vec2(vQ.x * 1.3 + 5., vQ.y * 1.1)), n2 = vn(vec2(vQ.x * 3.4 - 2., vQ.y * 2.7 + 7.)), a = pow(e, 1.3) * smoothstep(.22, .7, n * .7 + n2 * .3 + e * .35) * vA * uA;
  vec3 L = uDia.xyz - vW; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR * 3.));
  vec3 col = vec3(.62, .64, .7) * (uAmbC * 2.4 * (.5 + .5 * n2) + uDiaL * pl * .55) * (1. - .45 * e * n);   /* mørkest i kjernen */
  a *= (1. - .65 * fogK(vW)) * smoothstep(1.5, 5., length(cameraPosition - vW)); gl_FragColor = vec4(col * a, a); }`;
  /* støvskyene der søylene sto: få, store flak med mørk kjerne og en lysere side mot diamanten, som velter opp og blir stående */
  const PFV = `attribute vec4 aP, aD, aV; varying vec2 vQ; varying float vA, vB, vSd; varying vec3 vW;
${AGEF}
void main(){ float b = ageF(aD.x) - aP.w; vQ = position.xy * 2.; vA = 0.; vB = b; vSd = aD.w; vW = aP.xyz;
  if (b <= 0. || uFz.x <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float g = 1. - exp(-b * 1.5), sz = aD.y + aD.z * g; vec3 c = aP.xyz + aV.xyz * g + vec3(0., aV.w * g, 0.); vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * sz * 2.;
  vW = c; vA = smoothstep(0., .25, b); gl_Position = projectionMatrix * mv; }`;
  const PFF = `varying vec2 vQ; varying float vA, vB, vSd; varying vec3 vW; uniform vec4 uDia; uniform vec3 uDiaL, uAmbC; uniform float uDiaR, uA;
${K.GLSL.COMMON}
void main(){ float r = length(vQ); if (r > 1. || vA < .01) discard; float n = fbm(vQ * 1.5 + vSd * 13. + vec2(0., -vB * .22)), n2 = vn(vQ * 4.1 - vSd * 7. + vec2(vB * .16, 0.)) * .65 + vn(vQ * 9.3 + vSd * 3.) * .35;
  float body = smoothstep(.34, .8, n * .7 + n2 * .3 + (1. - r) * .62 - .2) * (1. - smoothstep(.55, 1., r));
  vec3 L = uDia.xyz - vW; float dl = length(L), pl = uDia.w / (1. + dl * dl / (uDiaR * uDiaR * 4.)); vec2 l2 = (mat3(viewMatrix) * L).xy; float lit = .3 + .7 * smoothstep(-.7, .9, dot(vQ, normalize(l2 + 1e-4)));
  vec3 col = vec3(.6, .62, .68) * (uAmbC * 2.5 * (.45 + .55 * n2) + uDiaL * pl * lit * .8) * (1. - .5 * body * (1. - r));
  float a = body * vA * uA * (1. - .6 * fogK(vW)) * smoothstep(2., 7., length(cameraPosition - vW)); gl_FragColor = vec4(col * a, a); }`;
  const mkStone = (T, S) => { const P = S.P, pos = [], nor = [], aU = [], aI = [], rows = [], M = new T.Matrix4(), Qt = new T.Quaternion(), E = new T.Euler(), v = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
    const tris = (F, row, s, cyl) => { for (const f of F) { let fn = [0, 1, 0]; if (f.tag || !cyl) { fn = [0, 0, 0]; for (let i = 0; i < f.v.length; i++) { const a = f.v[i], b = f.v[(i + 1) % f.v.length]; fn[0] += (a[1] - b[1]) * (a[2] + b[2]); fn[1] += (a[2] - b[2]) * (a[0] + b[0]); fn[2] += (a[0] - b[0]) * (a[1] + b[1]); } }
        for (let i = 1; i + 1 < f.v.length; i++) for (const q of [f.v[0], f.v[i], f.v[i + 1]]) { v.set(q[0], q[1], q[2]).applyMatrix4(M); pos.push(v.x, v.y, v.z); if (f.tag || !cyl) v.set(fn[0], fn[1], fn[2]); else v.set(q[0], 0, q[2]); v.normalize().applyQuaternion(Qt); nor.push(v.x, v.y, v.z); aU.push(q[0] / s[0], q[1] / s[1], q[2] / s[2], f.tag); aI.push(row); } } };
    /* søylenes deler: kind 0 = trommel eller kapitelskive (s = radius, høyde, radius), 1 = plate. k = antall biter (flest nær ham) */
    for (const o of S.PL) { const box = o.bi != null || o.mb != null, s = o.s || (o.di != null ? P.DL[o.di].s : P.BL[o.bi].s), h = o.ci * 41 + o.k * 13 + 5, flat = !box && s[1] < 1, k = box ? 4 + floor(2 * rnd(h, 1)) : flat ? 3 + floor(2 * rnd(h, 1)) : o.dist < 32 ? 7 + floor(4 * rnd(h, 1)) : o.dist < 62 ? 5 + floor(2 * rnd(h, 1)) : 3 + floor(2 * rnd(h, 1));
      const F0 = box ? solidBox(s[0], s[1], s[2]) : solidCyl(s[0], s[1], 14), seeds = [], imp = rnd(h, 2) * TAU, iy = (rnd(h, 3) - 0.5) * s[1] * 0.6;
      for (let i = 0; i < k; i++) { const near = !box && !flat && i < k * 0.55, a = near ? imp + (rnd(h + i, 4) - 0.5) * 1.5 : rnd(h + i, 4) * TAU, r = s[0] * (box ? 0.6 : near ? 0.45 + 0.5 * rnd(h + i, 5) : 0.85) * (near ? 1 : Math.sqrt(rnd(h + i, 5)));
        seeds.push([cos(a) * r, near ? iy + (rnd(h + i, 6) - 0.5) * s[1] * 0.5 : (rnd(h + i, 6) - 0.5) * s[1] * 0.9, sin(a) * r]); }
      M.compose(v.set(o.p[0], o.p[1], o.p[2]), Qt.setFromEuler(E.set(o.r[0], o.r[1], o.r[2])), ONE); o.row0 = rows.length; o.tb = 0.05 + 0.5 * rnd(h, 7) * rnd(h, 8) + (HERO[o.ci + ':' + o.k] ? 0.3 : 0);
      for (const F of shatter(F0, seeds)) { let cx = 0, cy = 0, cz = 0, n = 0, rad = 0; for (const f of F) for (const q of f.v) { cx += q[0]; cy += q[1]; cz += q[2]; n++; } cx /= n; cy /= n; cz /= n; for (const f of F) for (const q of f.v) rad = max(rad, Math.hypot(q[0] - cx, q[1] - cy, q[2] - cz));
        const row = rows.length, hh = h * 17 + row, od = Math.hypot(cx, cy, cz) || 1, pc = v.set(cx, cy, cz).applyMatrix4(M).toArray(), out = v.set(cx / od, cy / od, cz / od).applyQuaternion(Qt).toArray(), ek = (0.5 + 2.8 * rnd(hh, 9) * rnd(hh, 10)) * (rad < 0.9 ? 1.5 : 1);   /* små skår spruter fortest */
        rows.push({ o, pc, rad: rad * 0.35, e: [out[0] * ek + 0.7 * (rnd(hh, 11) - 0.5), out[1] * ek * 0.7 + 0.6 * rnd(hh, 12), out[2] * ek + 0.7 * (rnd(hh, 13) - 0.5)], s: [2.6 * (rnd(hh, 14) - 0.5), 2.6 * (rnd(hh, 15) - 0.5), 2.6 * (rnd(hh, 16) - 0.5)], sd: rnd(hh, 17) });
        tris(F, row, s, !box); }
      o.rowN = rows.length - o.row0; }
    /* gulvet rundt ham brytes opp der fronten går: kantete biter i alle størrelser, flest små (en kube med hjørnene hugget av) */
    const NR = 380; S.RB = []; M.identity(); Qt.identity();
    for (let i = 0; i < NR; i++) { const a = rnd(i, 51) * TAU, r = 3.5 + 15 * rnd(i, 52), p = [BC[0] + cos(a) * r, 0, BC[2] + sin(a) * r * 0.8], on = p[2] < SP.PZ1 + 1 && p[2] > SP.PZ0 && abs(p[0]) < SP.PX, sz = 0.14 + 1.25 * rnd(i, 55) * rnd(i, 56) * rnd(i, 57), s = [sz * (0.7 + 0.8 * rnd(i, 61)), sz * (0.4 + 0.5 * rnd(i, 62)), sz * (0.7 + 0.8 * rnd(i, 63))];
      p[1] = (on ? 0 : SP.NAVE) - 0.1; let F = solidBox(s[0], s[1], s[2]); for (let j = 0; j < 5; j++) { const n = v3n([rnd(i * 7 + j, 64) - 0.5, rnd(i * 7 + j, 65) - 0.5, rnd(i * 7 + j, 66) - 0.5]); F = clipF(F, n, (0.3 + 0.22 * rnd(i * 7 + j, 67)) * Math.hypot(s[0] * n[0], s[1] * n[1], s[2] * n[2])); }
      if (F.length < 4) continue; const dx = p[0] - BC[0], dz = p[2] - BC[2], dl = Math.hypot(dx, dz) || 1, kk = (6 + 12 * rnd(i, 54)) * (sz < 0.4 ? 1.25 : 1), row = rows.length;
      const q = { p, pc: p, rad: s[1] * 0.4, rb: 1, dist: dl, dl: r / 40 + 0.03 * (i % 5), v: [dx / dl * kk, 7 + 9 * rnd(i, 58), dz / dl * kk], w: [3 * (rnd(i, 59) - 0.5), 3 * (rnd(i, 60) - 0.5), 3 * (rnd(i, 68) - 0.5)], e: [0, 0, 0], s: [0, 0, 0], sd: rnd(i, 69), cull: 0 }; q.o = q; S.RB.push(q); rows.push(q);
      M.makeTranslation(p[0], p[1], p[2]); tris(F, row, [1, 1, 1], false); }
    /* gulvbitenes plass når stoppet har nådd dem (det samme kastet som i skyggeren), og de som ville blitt hengende rett foran et av filmens kameraer, tas bort */
    S.rbAt = (q, tk) => { const b = max(0, ageI(q.dist, 9, tk) - q.dl), fl = (on => on ? 0 : SP.NAVE)(abs(q.p[0]) < 16 && q.p[2] < 9 && q.p[2] > -18) + q.rad, ds = q.v[1] * q.v[1] + 2 * GRAV * (q.p[1] - fl), tl = ds > 0 ? (q.v[1] + Math.sqrt(ds)) / GRAV : max(0, 2 * q.v[1] / GRAV), bb = min(b, tl); return [q.p[0] + q.v[0] * bb, q.p[1] + q.v[1] * bb - 0.5 * GRAV * bb * bb, q.p[2] + q.v[2] * bb]; };
    { const CL = []; for (let i = 0; i <= 8; i++) CL.push(SH.glide(Q.TK + i * 0.5)); CL.push(SH.blast(Q.ROAR), SH.name(Q.NAME), SH.name(Q.NAME + 12));
      for (const q of S.RB) { const a = S.rbAt(q, 0), b2 = S.rbAt(q, 2 * STK); for (const c of CL) { if (Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) < 3.4 + 4 * q.rad || Math.hypot(b2[0] - c[0], b2[1] - c[1], b2[2] - c[2]) < 3.4 + 4 * q.rad) { q.cull = 1; break; } } } }
    const D = new Float32Array(rows.length * 24), tex = new T.DataTexture(D, 6, rows.length, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.generateMipmaps = false;
    S.stRows = rows; S.stFill = () => { rows.forEach((q, i) => { const o = q.o, rb = !!q.rb, vv = rb ? o.v : o.vN, k = i * 24;
        D.set([o.p[0], o.p[1], o.p[2], o.dl, vv[0], vv[1], vv[2], rb ? 0 : o.tb, o.w[0], o.w[1], o.w[2], q.rad, q.pc[0], q.pc[1], q.pc[2], q.sd, q.e[0], q.e[1], q.e[2], o.dist, q.s[0], q.s[1], q.s[2], o.cull ? 0 : 1], k); }); tex.needsUpdate = true; };
    /* de øverste delene av søylene på alteret (HERO): plassen når stoppet når dem er bestemt (rundt ham, til sidene), og kastet regnes ut fra den */
    for (const o of S.PL) { const hp = HERO[o.ci + ':' + o.k]; o.vN = o.v; if (hp) { const b = ageI(o.dist, 9, 0) - o.dl; o.vN = [(hp[0] - o.p[0]) / b, (hp[1] - o.p[1]) / b + 0.5 * GRAV * b, (hp[2] - o.p[2]) / b]; } }
    S.stFill();
    const u = P.u, lit = () => ({ uDia: u.uDia, uDiaR: u.uDiaR, uAmbC: u.uAmbC, uKyC: u.uKyC, uStA: u.uStA, uStB: u.uStB, uSnC: u.uSnC, uSnD: u.uSnD, uSnow: u.uSnow, uDiaL: S.uDiaL, uFz: S.uFz, uData: K.uv(tex), uGr: K.uv(GRAV) });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(aU, 4)); g.setAttribute('aI', new T.Float32BufferAttribute(aI, 1));
    S.stone = new T.Mesh(g, K.shader(STV, STF, lit(), { side: T.DoubleSide })); S.stone.frustumCulled = false; S.stone.visible = false; S.scene.add(S.stone); S.stN = pos.length / 9;
    /* støvhalene: ett bånd per del (og de største gulvbitene), NS ledd langs banen */
    { const NS = 10, tI = [], tT = [], ix = [], pp = []; let n = 0; const band = (row, wd, sd) => { for (let j = 0; j <= NS; j++) for (const sde of [-1, 1]) { pp.push(0, 0, 0); tI.push(row); tT.push(j / NS, sde, sd, wd); } for (let j = 0; j < NS; j++) { const a = n + j * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } n += (NS + 1) * 2; };
      for (const o of S.PL) if (o.rowN) band(o.row0, (o.bi != null || o.mb != null ? 1.5 : 1.15) * (0.8 + 0.5 * rnd(o.row0, 3)), rnd(o.row0, 4));
      S.RB.forEach((q, i) => { if (q.rad > 0.16) band(rows.indexOf(q), 0.5 + 2.2 * q.rad, rnd(i, 5)); });
      const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); tg.setAttribute('aI', new T.Float32BufferAttribute(tI, 1)); tg.setAttribute('aT', new T.Float32BufferAttribute(tT, 4)); tg.setIndex(ix);
      S.trail = new T.Mesh(tg, K.shader(TRV, TRF, Object.assign(lit(), { uA: K.uv(0.5) }), Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.trail.frustumCulled = false; S.trail.renderOrder = 6; S.trail.visible = false; S.scene.add(S.trail); }
    /* støvskyene: tre i høyden per søyle (de nederste størst), og en krans rundt ham der gulvet brytes opp */
    { const L = []; P.cols.forEach((c, ci) => { const dist = Math.hypot(c.x - BC[0], c.z - BC[2]), ox = (c.x - BC[0]) / (dist || 1), oz = (c.z - BC[2]) / (dist || 1); for (let j = 0; j < (dist < 45 ? 2 : dist < 70 ? 1 : 0); j++) { const h = ci * 5 + j; L.push({ p: [c.x, c.y0 + 2.4 + 6.5 * j, c.z], dl: dist / 55 + 0.06 * j, dist, s0: 1.2, s1: (4.3 - 1.3 * j) * (0.8 + 0.4 * rnd(h, 1)), sd: rnd(h, 2), v: [ox * (2.5 + 2 * rnd(h, 3)), 0, oz * (2.5 + 2 * rnd(h, 3))], up: 1.2 + 1.6 * rnd(h, 4) }); } });
      for (let i = 0; i < 7; i++) { const a = (i + 0.5 * rnd(i, 5)) / 7 * TAU, r = 8 + 5 * rnd(i, 6); L.push({ p: [BC[0] + cos(a) * r, 0.6, BC[2] + sin(a) * r * 0.8], dl: r / 50, dist: r, s0: 1.0, s1: 2.6 + 1.8 * rnd(i, 7), sd: rnd(i, 8), v: [cos(a) * 5, 0, sin(a) * 5], up: 1.5 + 2 * rnd(i, 9) }); }
      const pg = new T.InstancedBufferGeometry(), A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), Cc = new Float32Array(L.length * 4);
      pg.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); pg.setIndex([0, 1, 2, 2, 1, 3]);
      L.forEach((q, i) => { A.set([q.p[0], q.p[1], q.p[2], q.dl], i * 4); B.set([q.dist, q.s0, q.s1, q.sd], i * 4); Cc.set([q.v[0], q.v[1], q.v[2], q.up], i * 4); });
      pg.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); pg.setAttribute('aD', new T.InstancedBufferAttribute(B, 4)); pg.setAttribute('aV', new T.InstancedBufferAttribute(Cc, 4)); pg.instanceCount = L.length;
      S.puff = new T.Mesh(pg, K.shader(PFV, PFF, Object.assign(lit(), { uA: K.uv(0.42) }), Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.puff.frustumCulled = false; S.puff.renderOrder = 7; S.puff.visible = false; S.scene.add(S.puff); } };
  /* HELLENE FORAN LINSA (runde 5): slaget river opp kanten av alteret, og tunge heller og skår kommer veltende mot oss i det vide bildet. Plassen når stoppet når dem er valgt
     i selve bildet (px, py i 512 × 384, dybden i meter), langs kantene og aldri foran ham, så de blir rammen rundt det frosne bildet; kastet regnes ut fra den. De er bare
     tegnet i det vide bildet (S.vid), så resten av filmen står som før. */
  const FRP = [[88, 58, 10, 2.1], [56, 206, 9, 1.6], [424, 50, 10, 1.9], [462, 198, 9, 1.45], [96, 324, 8, 1.15], [420, 326, 8.5, 1.2], [158, 120, 20, 1.2], [372, 128, 18, 1.15]];
  const mkFront = (T, S) => { const pos = [], nor = [], aU = [], aI = [], rows = [], C0 = SH.blast(Q.ROAR), f = v3n([C0[3] - C0[0], C0[4] - C0[1], C0[5] - C0[2]]), r = v3n(v3x(f, [0, 1, 0])), up = v3x(r, f), tn = Math.tan(C0[6] * RAD / 2);
    const at = (px, py, d) => [0, 1, 2].map(i => C0[i] + d * (f[i] + r[i] * (px - 256) / 192 * tn + up[i] * (192 - py) / 192 * tn));
    const L = FRP.map(q => q.slice()); for (let i = 0; i < 30; i++) { const a = rnd(i, 401) * TAU, e = 0.62 + 0.5 * rnd(i, 402), d = 6 + 15 * rnd(i, 403); L.push([256 + cos(a) * 250 * e, 186 + sin(a) * 190 * e, d, 0.16 + 0.5 * rnd(i, 404) * rnd(i, 405)]); }
    L.forEach((q, i) => { const big = i < FRP.length, sz = q[3], s = [sz * (0.85 + 0.4 * rnd(i, 411)), sz * (0.24 + 0.2 * rnd(i, 412)), sz * (0.6 + 0.4 * rnd(i, 413))]; let F = solidBox(s[0], s[1], s[2]);
      for (let j = 0; j < (big ? 4 : 3); j++) { const n = v3n([rnd(i * 9 + j, 414) - 0.5, (rnd(i * 9 + j, 415) - 0.5) * 0.5, rnd(i * 9 + j, 416) - 0.5]); F = clipF(F, n, (0.27 + 0.2 * rnd(i * 9 + j, 417)) * Math.hypot(s[0] * n[0], s[1] * n[1], s[2] * n[2])); } if (F.length < 4) return;
      const hp = at(q[0], q[1], q[2]), p = [hp[0] * 0.55 + 5 * (rnd(i, 418) - 0.5), -0.2, 7.2 + 2.6 * rnd(i, 419)], dist = Math.hypot(hp[0] - BC[0], hp[2] - BC[2]), dl = 0.04 + 0.16 * rnd(i, 420), b = ageI(dist, 9, 0) - dl, row = rows.length;
      const v = [(hp[0] - p[0]) / b, (hp[1] - p[1]) / b + 0.5 * GRAV * b, (hp[2] - p[2]) / b], w = [(big ? 1.5 : 5) * (rnd(i, 421) - 0.5), (big ? 1.1 : 3) * (rnd(i, 422) - 0.5), (big ? 1.5 : 5) * (rnd(i, 423) - 0.5)];
      rows.push([p[0], p[1], p[2], dl, v[0], v[1], v[2], 0, w[0], w[1], w[2], -9, p[0], p[1], p[2], rnd(i, 424), 0, 0, 0, dist, 0, 0, 0, 1]);
      for (const g of F) { let fn = [0, 0, 0]; for (let k = 0; k < g.v.length; k++) { const a = g.v[k], c = g.v[(k + 1) % g.v.length]; fn[0] += (a[1] - c[1]) * (a[2] + c[2]); fn[1] += (a[2] - c[2]) * (a[0] + c[0]); fn[2] += (a[0] - c[0]) * (a[1] + c[1]); } fn = v3n(fn);
        for (let k = 1; k + 1 < g.v.length; k++) for (const a of [g.v[0], g.v[k], g.v[k + 1]]) { pos.push(p[0] + a[0], p[1] + a[1], p[2] + a[2]); nor.push(fn[0], fn[1], fn[2]); aU.push(a[0], a[1], a[2], g.tag); aI.push(row); } } });
    const tex = new T.DataTexture(new Float32Array(rows.flat()), 6, rows.length, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
    const u = S.P.u, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(aU, 4)); g.setAttribute('aI', new T.Float32BufferAttribute(aI, 1));
    S.front = new T.Mesh(g, K.shader(STV, STF, { uDia: u.uDia, uDiaR: u.uDiaR, uAmbC: K.uv(new T.Color()), uKyC: u.uKyC, uStA: u.uStA, uStB: u.uStB, uSnC: u.uSnC, uSnD: u.uSnD, uSnow: u.uSnow, uDiaL: S.uDiaL, uFz: S.uFz, uData: K.uv(tex), uGr: K.uv(GRAV) }, { side: T.DoubleSide })); S.front.frustumCulled = false; S.front.visible = false; S.scene.add(S.front); };
  /* steinen for hvert bilde: su = sekunder siden brølet (≤ 0: ingenting er kastet), tk = hakkene i verdens tid */
  const stoneAt = (S, su, tk, on) => { const vis = on && su > 0; S.stone.visible = S.trail.visible = S.puff.visible = vis; if (vis) S.uFz.value.set(su, FZ0, FZV, tk); else S.uFz.value.set(-1, FZ0, FZV, 0); };

  const SKYX = `
  { float ang = acos(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z), ce = max(cos(el), .05);
    /* lynene: en takket kanal fra skyen ned mot fjellene, med en grein, og skyen rundt toppen lyser i første returslag */
    if (uLy < .5) for (int i = 0; i < 3; i++) { vec4 B = uBo[i]; float sd = float(i) * 7.31 + 1.7, top = B.y, bot = B.z, s = clamp((top - el) / (top - bot), 0., 1.);
      if (B.w > 0. && el < top + .03 && el > bot - .03) { float j = (vn(vec2(s * 6., sd)) - .5) * .09 + (vn(vec2(s * 17., sd + 3.)) - .5) * .035 + (vn(vec2(s * 43., sd + 9.)) - .5) * .014;
        float da = abs(mod(az - B.x - j * (.4 + s) + 3.14159, 6.28318) - 3.14159) * ce, tp = smoothstep(0., .05, s) * (1. - smoothstep(.93, 1., s)) * step(bot - .005, el) * step(el, top + .005);
        float s0 = .38 + .2 * h21(vec2(sd, 2.)), sg = h21(vec2(sd, 5.)) < .5 ? -1. : 1., bs = clamp((s - s0) / .35, 0., 1.), jb = j + sg * bs * bs * .16 + (vn(vec2(s * 29., sd + 6.)) - .5) * .02 * bs;
        float db = abs(mod(az - B.x - jb * (.4 + s) + 3.14159, 6.28318) - 3.14159) * ce, tb = step(s0, s) * (1. - smoothstep(.55, 1., bs)) * .6;
        col += vec3(.72, .86, 1.) * B.w * (tp * (exp(-da * da / 2.6e-6) * 1.6 + exp(-da * da / 1.4e-4) * .32) + tb * (exp(-db * db / 1.6e-6) * 1.2 + exp(-db * db / 9e-5) * .2)); }
      float dt = acos(clamp(dot(d, vec3(sin(B.x) * cos(top), sin(top), -cos(B.x) * cos(top))), -1., 1.)); col += vec3(.4, .62, 1.) * uBoF[i] * exp(-dt / .22) * (.35 + .65 * cl); }
    /* runde 4: lynene er trær (uBt: seks trær tegnet én gang, kjernen i rødt, gløden i grønt og gnistene i blått). uBn = retningen, toppen, foten og styrken; uBnF =
       første returslag (det ene blinket), som også lyser skyen rundt toppen. Treet blir stående som en tynn, greinet form med gnister langs kanalen. */
    if (uLy > .5) for (int i = 0; i < 6; i++) { vec4 B = uBn[i]; if (B.w <= 0. && uBnF[i] <= 0.) continue; float s = (B.y - el) / (B.y - B.z), u = (mod(az - B.x + 3.14159, 6.28318) - 3.14159) * ce / .36 + .5;
      if (s > 0. && s < 1. && u > .01 && u < .99) { vec3 tx = textureLod(uBt, vec2((float(i) + u) / 6., 1. - s), 0.).rgb; col += vec3(.78, .92, 1.) * ((smoothstep(.78, .98, tx.r) * 1.05 + tx.r * .22) * B.w + tx.r * uBnF[i] * 1.4) + vec3(.28, .55, 1.) * tx.g * (B.w * .4 + uBnF[i] * 1.8) + vec3(.8, .92, 1.) * tx.b * B.w * .8; }   /* hele treet lyser i første returslag; så står hovedkanalen, og greinene bare svakt */
      float dd = dot(d, uBd[i]); if (dd > .78) col += vec3(.4, .62, 1.) * (uBnF[i] * exp((dd - 1.) * 22.) + B.w * .1 * exp((dd - 1.) * 60.)) * (.35 + .65 * cl); }
    /* sprekkene i tiden: et knust urglass sett nedenfra. Takkete stråler ut fra senit (ikke alle sektorer har en, og de er ulikt lange), tynne med en svak glød,
       og en het front som vandrer ut mens de sprekker opp */
    if (uCk.y > 0.) { float r0 = length(p0), th = atan(p0.y, p0.x), NS = 15., xs = th / 6.28318 * NS, xi = floor(xs), cr = 0., lw = uCk.w, hot = exp(-pow((r0 - uCk.x) / .35, 2.));
      for (int k = -1; k <= 1; k++) { float c = xi + float(k), id = mod(c, NS), h = h21(vec2(id, 3.)); if (h < .42) continue; float len = 1.2 + 3.4 * h21(vec2(id, 7.));
        float wob = (vn(vec2(r0 * 2.1, id * 1.7)) - .5) * .28 + (vn(vec2(r0 * 7.5, id * 3.1)) - .5) * .11 + (vn(vec2(r0 * 23., id * 5.3)) - .5) * .03;
        if (uLy > .5) wob = (abs(fract(r0 * .9 + id * .37) - .5) * 4. - 1.) * .1 + (abs(fract(r0 * 2.7 + id * .61) - .5) * 4. - 1.) * .045 + (abs(fract(r0 * 7.3 + id * .23) - .5) * 4. - 1.) * .014;   /* runde 4: rette stykker med knekker, som sprukket glass (ikke bølger) */
        float ca = (c + .5 + (h21(vec2(id, 11.)) - .5) * .7) / NS * 6.28318 + wob / (.6 + r0);
        float dl = abs(mod(th - ca + 3.14159, 6.28318) - 3.14159) * r0, ww = lw * (.6 + .5 * h);
        cr += exp(-dl * dl / (ww * ww)) * step(r0, min(len, uCk.x)) * (1. - smoothstep(len - .5, len, r0)) * smoothstep(.05, .25, r0); }
      col += vec3(.55, .8, 1.) * uCk.y * min(cr, 1.5) * (.8 + .25 * hot) * (.55 + .45 * (1. - cl * uSk.y)) * (1. - uLy * .3 * smoothstep(1.5, .3, r0)); }
    if (uVx.w > 0.) col += vec3(.22, .42, .9) * uVx.w * exp(-pow((ang - uIr.x) / (uIr.y * .8), 2.)) * (.15 + .85 * cl);   /* kanten av skydekket i virvelen, lyst av ladningen */
    /* sjokkringen som går ut gjennom skydekket, og kuppelens lys der den treffer skyene */
    if (uSw.z > 0.) col += vec3(.35, .6, 1.) * uSw.z * exp(-pow((ang - uSw.x) / uSw.y, 2.)) * (.2 + .8 * cl);
    if (uSw.w > 0.) col += vec3(.45, .7, 1.) * uSw.w * (exp(-ang / .06) * .9 + exp(-ang / .35) * .3 * (.3 + .7 * cl)); }
`;
  /* LYNENE SOM TRÆR (runde 4; gjennomgangen 10.12, tillegg 9: «brede, bølgete bånd med glød»). Seks trær tegnes én gang på et lerret: hovedkanalen fra skyen og ned i
     rette stykker med skarpe knekker, greiner som smalner nedover og utover, en svak glød, og gnister som blir hengende langs kanalen. Bare formen er ny, så blinkene står:
     ett første returslag per nedslag (BOLT2: to trær per nedslag, i hver sin retning, på de samme tre tidene som før). */
  const mkBoltTex = T => { const NB = 6, CW = 256, CH = 512, cv = document.createElement('canvas'); cv.width = NB * CW; cv.height = CH; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, CH); x.lineCap = 'round'; x.lineJoin = 'miter'; x.globalCompositeOperation = 'lighter';
    for (let b = 0; b < NB; b++) { const sg = []; x.save(); x.beginPath(); x.rect(b * CW + 3, 0, CW - 6, CH); x.clip();
      const walk = (x0, y0, ang, len, w, lvl, sd) => { const n = max(3, Math.round(len / (lvl ? 15 : 19))); let px = x0, py = y0, a = ang;
        for (let i = 0; i < n; i++) { const h = sd * 31 + i * 7 + lvl * 3; a = ang + (rnd(h, 1) - 0.5) * (lvl ? 1.5 : 1.15) + (a - ang) * 0.3; const sl = len / n * (0.65 + 0.7 * rnd(h, 2)), nx = px + sin(a) * sl, ny = py + cos(a) * sl, ww = w * (1 - 0.5 * i / n); sg.push([px, py, nx, ny, ww, lvl]);
          if (lvl < 2 && i > 0 && i < n - 1 && rnd(h, 3) < (lvl ? 0.26 : 0.5)) walk(nx, ny, a + (rnd(h, 4) < 0.5 ? -1 : 1) * (0.4 + 0.55 * rnd(h, 5)), len * (1 - i / n) * (0.3 + 0.45 * rnd(h, 6)), ww * 0.55, lvl + 1, sd * 3 + i + 1);
          px = nx; py = ny; } };
      walk(b * CW + CW / 2 + (rnd(b, 7) - 0.5) * 46, 3, (rnd(b, 8) - 0.5) * 0.28, CH - 26, 1.5, 0, b * 13 + 1);
      for (const [lw, col] of [[6, 'rgba(0,255,0,0.03)'], [3, 'rgba(0,255,0,0.06)']]) { x.strokeStyle = col; for (const q of sg) { if (q[5] > 1) continue; x.lineWidth = lw * (q[5] ? 0.6 : 1); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); } }
      for (const q of sg) { x.strokeStyle = 'rgba(255,0,0,' + (q[5] === 0 ? 1 : q[5] === 1 ? 0.75 : 0.5) + ')'; x.lineWidth = max(0.6, q[4]); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }
      x.fillStyle = 'rgba(0,0,255,0.9)'; sg.forEach((q, i) => { for (let j = 0; j < 2; j++) { if (rnd(i * 3 + j, 9 + b) > 0.5) continue; const k = rnd(i * 3 + j, 10), ox = (rnd(i * 3 + j, 11) - 0.5) * 16, oy = (rnd(i * 3 + j, 12) - 0.2) * 14, r = 0.5 + 0.7 * rnd(i * 3 + j, 13); x.fillRect(mix(q[0], q[2], k) + ox, mix(q[1], q[3], k) + oy, r, r); } });
      x.restore(); }
    const t = new T.CanvasTexture(cv); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return t; };
  const BOLT2 = [[0.16, 4, 0.8, 0.09], [0.16, -64, 0.62, 0.07], [0.95, -38, 0.72, 0.07], [0.95, 62, 0.66, 0.08], [1.32, 40, 0.84, 0.11], [1.32, -17, 0.58, 0.1]];   /* [når (a), retning, toppen, foten] */
  const bolt2K = (i, a) => { const b = a - BOLT2[i][0]; return b < 0 ? 0 : 0.5 + 0.3 * (1 - c01(b / 0.5)); }, bolt2F = (i, a) => ln1(a - BOLT2[i][0]);
  const skyGL = (vs, fs) => [vs, fs.replace('uniform vec4 uSk, uIr, uSt;', 'uniform vec4 uSk, uIr, uSt; uniform vec4 uVx, uSw, uCk, uBo[3], uBn[6]; uniform vec3 uBoF, uBd[6]; uniform float uBnF[6], uLy; uniform sampler2D uBt;')
    .replace('vec2 cu = d.xz / (abs(d.y) + .2) * 1.15 + vec2(', 'vec2 p0 = d.xz / (abs(d.y) + .2) * 1.15, pv = p0; if (uVx.x != 0. || uVx.z != 0.) { float va = uVx.x * exp(-length(p0) * uVx.y) + uVx.z; pv = mat2(cos(va), sin(va), -sin(va), cos(va)) * p0; } vec2 cu = pv + vec2(')
    .replace('  float mh = uSk.w *', SKYX + '  float mh = uSk.w *')];
  /* GULVET (runde 4; gjennomgangen 10.12, punkt 3: «bakken er en flat, lyseblå flate»). Lagt i stedets skygger gjennom kroken o.gl (c3/sp.js røres ikke):
     · lyset hans på steinen har sin egen farge (uDiaL: blekt og kaldt, blått bare i hendelsene), mens ringene i gulvet beholder artens farge (uDiaC)
     · snøføyke driver over hellene i lange striper med vinden, på verdens klokke (uW): den rykker med hvert fotslag, står når han står, og går baklengs i spolingen
     · sporene etter potene (uFp: xz, radius, styrke): snøen er trykket bort der han har gått, og i spolingen fylles de igjen ett for ett, bakover langs veien
     Finnes ikke tekstene i skyggeren (stedet er endret), står den som den er. */
  const stGL = (vs, fs) => { const A = 'varying vec3 vW, vN, vP; uniform vec4 uDia;', B = 'alb * uDiaC * pl;', Cc = 'dk *= 1. - sn; }'; if (fs.indexOf(A) < 0) return [vs, fs];
    let f = fs.replace(A, A + ' uniform vec3 uDiaL; uniform vec4 uDr, uFp[8]; uniform float uDrK, uW, uJg;'); const Dd = 'gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }';
    if (f.split(Dd).length === 2) f = f.replace(Dd, 'if (uJg > 0. && uKind > .5 && uKind < 1.5) col += uDiaC * smoothstep(.45, .5, abs(vP.y)) * (1. - smoothstep(.4, .7, abs(N.y))) * uJg * (.55 + .45 * sin(vW.y * 2.3 - uTime * 2.6)); ' + Dd);   /* forvarselet: lyset hans i skjøtene mellom tromlene mens han lader (uJg) */ if (f.indexOf(B) >= 0) f = f.replace(B, 'alb * uDiaL * pl;');
    if (f.split(Cc).length === 2) f = f.replace(Cc, `{ vec2 wq = vW.xz - uDr.xy * uW; float da = dot(wq, uDr.zw), db = dot(wq, vec2(-uDr.w, uDr.z)), dn = fbm(vec2(da * .04, db * .4)) * .62 + vn(vec2(da * .15 + 3., db * 1.25)) * .38;
      sn *= 1. - .55 * joint; sn = max(sn, smoothstep(.55, .72, dn) * uDrK);   /* snøen i fugene dempes: et gulv av heller, ikke et lysende rutenett */
      for (int i = 0; i < 8; i++) { if (uFp[i].w > 0.) { float fd = length(vW.xz - uFp[i].xy) / uFp[i].z; sn *= 1. - uFp[i].w * (1. - smoothstep(.7, 1., fd)); dk = max(dk, uFp[i].w * .55 * (1. - smoothstep(.85, 1.15, fd)) * smoothstep(.5, .85, fd)); } } }
    ` + Cc);
    return [vs, f]; };
  /* ---------- SNØEN (runde 4; gjennomgangen 10.12, punkt 6: «runde prikker») ---------- Som stedets snø (c3/sp.js: en boks rundt kameraet, drevet av verdens klokke uW, med
     striper i fart, fronten som blåser dem ut og suget), men med egne fnugg:
     · ujevne klumper i ulik størrelse og skarphet, og noen sekskantede krystaller. De som er nær linsa, er store, myke og svake (uskarpe), de langt unna små og skarpe
     · mørke fnugg med lys bare der lyset hans treffer (uDiaL), og glimt som følger vinkelen mellom blikket og fnugget: når tiden står og kameraet går, glimter de som henger
     · stoppet som en front: etter brølet har hvert fnugg sin egen klokke etter avstanden til ham (uW0 + uFm · ageF), så stripene blir til punkter i et skall som går utover */
  const SNV = `attribute vec3 aP; attribute vec4 aS; varying vec2 vQ; varying float vA, vSf, vSh, vRo; varying vec3 vC, vW;
uniform float uW, uW0, uFm, uFall, uStreak, uSize, uDiaR, uBlT, uSuck, uY0, uLit, uRgW, uGl; uniform vec2 uNk; uniform vec3 uBox, uWind, uCen, uDiaL, uDiaC, uAmb, uBC; uniform vec4 uDia, uBl; uniform vec4 uRg[3];
${AGEF}
vec3 flake(float w, vec3 vel){ vec3 p = aP * uBox + vel * w + vec3(sin(w * (.7 + aS.x) + aS.w * 6.28), .4 * sin(w * (.5 + aS.z) + aS.x * 9.), cos(w * (.6 + aS.w) + aS.z * 6.28)) * (.22 + .3 * aS.w); return mod(p - uCen + .5 * uBox, uBox) - .5 * uBox + uCen; }
void main(){ vec3 vel = uWind * (.65 + .7 * aS.z) + vec3(0., -uFall * (.6 + .8 * aS.x), 0.); float w = uW, rt = 1.;
  if (uFm > 0. && uFz.x > 0.) { float D = length(flake(uW0 + uFm * 1.2, vel) - uBC); w = uW0 + uFm * ageF(D); rt = rateF(D); }
  vec3 p = flake(w, vel), r = p - uBl.xyz; float d = length(r) + 1e-4, out0 = 0.;
  if (uBl.w > 0. && d < uBl.w) { float q = d / uBl.w; p = uBl.xyz + r / d * (uBl.w + uBlT * (aS.w - .15 + .5 * q)); out0 = 1.; }
  if (uSuck > 0.) { vec3 s = uDia.xyz - p; float sd = length(s) + 1e-3, k = uSuck * exp(-sd / 26.) * (.35 + .65 * aS.z), ang = k * 1.6; vec3 t = normalize(cross(vec3(0., 1., 0.), s)); p += s * min(k * .78, .93) + t * sd * sin(ang) * .35; }
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = mat3(viewMatrix) * vel; float sl = length(vv.xy); vec2 dir = sl > 1e-4 ? vv.xy / sl : vec2(0., 1.);
  float dz = max(-mv.z, .05), nr = smoothstep(4.5, .9, dz), sz = aS.y * uSize * (1. + 2.6 * nr), st = uStreak * sl * (.6 + .8 * aS.z) * rt; if (uNk.x > 0.) { sz = min(sz, dz * uNk.y); st = min(st, dz * uNk.x); }
  mv.xy += dir * position.y * (sz + st) + vec2(-dir.y, dir.x) * position.x * sz; gl_Position = projectionMatrix * mv; vQ = position.xy * 2.; vW = p; vSf = nr; vSh = step(.93, aS.x) * step(dz, 22.) * (1. - step(.02, st / sz)); vRo = aS.w * 6.28 + aS.z * 3.;
  vec3 L = uDia.xyz - p; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR));
  float rgk = 0.; for (int i = 0; i < 3; i++) { if (uRg[i].w > 0.) { float rd = abs(length(p.xz - uRg[i].xy) - uRg[i].z); rgk += exp(-rd * rd / (uRgW * uRgW * 3.)) * uRg[i].w * exp(-max(p.y + 3., 0.) / 8.); } }
  vec3 vd = normalize(p - cameraPosition); float gx = sin(dot(vd, normalize(vec3(aS.x - .5, aS.z - .5, aS.w - .5) + 1e-3)) * 46. + aS.w * 40.), gl = pow(max(gx, 0.), 26.) * uGl * (.25 + 1.6 * min(pl, 1.5));
  vC = uAmb * (.5 + .5 * aS.x) + uDiaL * (pl * uLit * (1.1 + .9 * out0) + gl) + uDiaC * rgk * .8 + vec3(.8, .9, 1.) * gl * .5;
  vA = smoothstep(.3, 1.1, dz) * (1. - .72 * nr) * sz / (sz + st * .55) * step(uY0, p.y) * (.55 + .45 * aS.w) * min(1., 3.2 / (1. + dz * .045)); }`;
  const SNF = `varying vec2 vQ; varying float vA, vSf, vSh, vRo; varying vec3 vC, vW; uniform float uA;
${K.GLSL.COMMON}
void main(){ float r2 = dot(vQ, vQ); if (r2 > 1.) discard; float r = sqrt(r2), an = atan(vQ.y, vQ.x), a;
  if (vSh > .5) { float c = cos(vRo), s = sin(vRo); vec2 p = mat2(c, s, -s, c) * vQ; float hx = max(abs(p.x) * .866 + abs(p.y) * .5, abs(p.y)); a = (1. - smoothstep(.7, .84, hx)) * (.4 + .6 * smoothstep(.3, .78, hx)); }   /* krystallen: en sekskantet plate med lysere rand */
  else { float rr = r * (1. + .2 * sin(an * 3. + vRo * 5.) + .11 * sin(an * 7. + vRo)); a = mix(1. - smoothstep(.45, 1., rr), (1. - smoothstep(.72, 1., r)) * (.5 + .5 * smoothstep(.35, .95, r)), vSf); }   /* klumpen: ujevn kant; nær linsa en uskarp skive med lysere rand */
  a *= vA * uA * (1. - .85 * fogK(vW)); gl_FragColor = vec4(vC * a, a); }`;
  const mkSnow = (T, S, o) => { const n = o.n, B = o.box || [70, 34, 70], g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 3), Sd = new Float32Array(n * 4), us = S.P.u, sd0 = o.seed || 0;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { A.set([rnd(i, 1 + sd0), rnd(i, 2 + sd0), rnd(i, 3 + sd0)], i * 3); Sd.set([rnd(i, 4 + sd0), 0.4 + 1.25 * rnd(i, 5 + sd0) * rnd(i, 6 + sd0), rnd(i, 7 + sd0), rnd(i, 8 + sd0)], i * 4); }   /* størrelsen: mange små, få store */
    g.setAttribute('aP', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4)); g.instanceCount = n;
    const u = { uW: o.uW || K.uv(0), uW0: K.uv(0), uFm: K.uv(0), uFz: S.uFz, uBC: K.uv(new T.Vector3(BC[0], BC[1], BC[2])), uDia: us.uDia, uDiaC: us.uDiaC, uDiaL: S.uDiaL, uDiaR: us.uDiaR, uBox: K.uv(new T.Vector3(B[0], B[1], B[2])), uWind: K.uv(new T.Vector3(3, 0, 1)), uFall: K.uv(0.9), uStreak: K.uv(0), uSize: K.uv(o.size || 0.075), uGl: K.uv(o.gl == null ? 1 : o.gl),
      uA: K.uv(1), uAmb: K.uv(K.u3('#56627a')), uCen: K.uv(new T.Vector3()), uBl: K.uv(new T.Vector4(0, 0, 0, 0)), uBlT: K.uv(2.5), uSuck: K.uv(0), uY0: K.uv(o.y0 == null ? -1e4 : o.y0), uLit: K.uv(o.lit == null ? 1 : o.lit), uNk: K.uv(new T.Vector2(0, 0)), uRg: us.uRg, uRgW: us.uRgW };
    const m = new T.Mesh(g, K.shader(SNV, SNF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.u = u; m.visible = false; S.scene.add(m); return m; };
  /* ---------- KORNENE (runde 4; samlenotatet 10.12: «partikler er prikker og kuler») ---------- Alt som kastes og er mindre enn en stein: snøen potene slår opp, støvet
     i stampet, isen i brølet og grusen fra søylene. Hvert korn er en liten flate som strekkes langs farten sin på skjermen (en strek i fart, en form når det henger):
     kind 0 = pudder (myk, ujevn klump), 1 = skår (kantet), 2 = iskrystall (seks armer, og glimt som følger vinkelen). Banen er et kast med luftmotstand og et gulv, regnet
     av alderen: uMd 0 = klokka uClk minus fødselen (verdens klokke eller filmens), uMd 1 = alderen etter fronten (AGEF), så kornene fryser fnugg for fnugg som steinen.
     init(i) gir { p, v, b: fødsel, l: levetid, z: størrelse, k: kind, d: avstanden til ham (fronten) }. */
  const KOV = `attribute vec4 aP, aV, aK; varying vec2 vQ; varying float vA, vKd, vRo; varying vec3 vC, vW;
uniform float uClk, uMd, uRate, uG, uDrag, uStk, uLit, uGl, uDiaR; uniform vec2 uSz, uNk; uniform vec3 uC0, uC1, uAmbC, uDiaL; uniform vec4 uDia;
${AGEF}
float flr(vec2 q){ return abs(q.x) < 16. && q.y < 9. && q.y > -18. ? 0. : -3.; }
void main(){ float age = uMd > .5 ? ageF(aK.w) - aP.w : uClk - aP.w, rt = uMd > .5 ? rateF(aK.w) : uRate; vQ = position.xy * 2.; vA = 0.; vKd = aK.z; vRo = aK.x * 37.; vC = vec3(0.); vW = aP.xyz;
  if (age <= 0. || age > aK.y || (uMd > .5 && uFz.x <= 0.)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float k = age / aK.y, e = uDrag > 0. ? (1. - exp(-uDrag * age)) / uDrag : age, dg = exp(-uDrag * age); vec3 p = aP.xyz + aV.xyz * e - vec3(0., .5 * uG * age * age * (.6 + .4 * dg), 0.), vel = aV.xyz * dg - vec3(0., uG * age * (.6 + .4 * dg), 0.);
  float fl = flr(p.xz) + .04; if (p.y < fl) { p.y = fl; vel = vec3(0.); }
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = mat3(viewMatrix) * vel; float sl = length(vv.xy); vec2 dir = sl > 1e-4 ? vv.xy / sl : vec2(0., 1.);
  float dz = max(-mv.z, .05), nr = smoothstep(3.5, .8, dz), sz = aV.w * mix(uSz.x, uSz.y, k) * (1. + 1.6 * nr * step(aK.z, .5)), st = min(uStk * sl * rt, sz * 14.); if (uNk.x > 0.) { sz = min(sz, dz * uNk.y); st = min(st, dz * uNk.x); }
  mv.xy += dir * position.y * (sz + st) + vec2(-dir.y, dir.x) * position.x * sz; gl_Position = projectionMatrix * mv; vW = p;
  vec3 L = uDia.xyz - p; float pl = uDia.w / (1. + dot(L, L) / (uDiaR * uDiaR)); vec3 vd = normalize(p - cameraPosition);
  float gl = aK.z > 1.5 ? pow(max(sin(dot(vd, normalize(vec3(aK.x - .5, fract(aK.x * 7.) - .5, fract(aK.x * 13.) - .5) + 1e-3)) * 44. + aK.x * 40.), 0.), 22.) * uGl * (.3 + 1.5 * min(pl, 1.5)) : 0.;
  vC = mix(uC0, uC1, k) * (uAmbC * 2.6 + uDiaL * pl * uLit) + vec3(.82, .92, 1.) * gl;
  vA = smoothstep(0., .06, k) * (1. - smoothstep(.72, 1., k)) * smoothstep(.3, 1., dz) * (1. - .6 * nr) * sz / (sz + st * .5); }`;
  const KOF = `varying vec2 vQ; varying float vA, vKd, vRo; varying vec3 vC, vW; uniform float uA;
${K.GLSL.COMMON}
void main(){ vec2 q = vQ; float a;
  if (vKd < .5) { float r = length(q), an = atan(q.y, q.x), rr = r * (1. + .1 * sin(an * 3. + vRo) + .06 * sin(an * 5. - vRo * 2.)); a = 1. - smoothstep(.05, 1., rr); a *= a * (.55 + .45 * fbm(q * 1.7 + vRo)); }
  else if (vKd < 1.5) { float c = cos(vRo), s = sin(vRo); vec2 p = mat2(c, s, -s, c) * q; a = 1. - smoothstep(.66, .76, abs(p.x) * (1.2 + .4 * sin(vRo * 3.)) + abs(p.y) * (.8 + .3 * cos(vRo * 5.)) + .3 * p.x * p.y); }
  else { float c = cos(vRo), s = sin(vRo); vec2 p = mat2(c, s, -s, c) * q; float hx = max(abs(p.x) * .866 + abs(p.y) * .5, abs(p.y)); a = (1. - smoothstep(.72, .84, hx)) * (.45 + .55 * smoothstep(.3, .78, hx)); }   /* iskrystallen: en liten sekskantet plate med lysere rand */
  a *= vA * uA * (1. - .8 * fogK(vW)); if (a < .004) discard; gl_FragColor = vec4(vC * a, a); }`;
  const mkKorn = (T, S, n, init, o) => { const g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 4), B = new Float32Array(n * 4), Cc = new Float32Array(n * 4), us = S.P.u;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { const q = init(i); A.set([q.p[0], q.p[1], q.p[2], q.b || 0], i * 4); B.set([q.v[0], q.v[1], q.v[2], q.z || 0.1], i * 4); Cc.set([rnd(i, 97), q.l || 1, q.k || 0, q.d || 0], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aV', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('aK', new T.InstancedBufferAttribute(Cc, 4)); g.instanceCount = n;
    const u = { uClk: K.uv(0), uMd: K.uv(o.md || 0), uRate: K.uv(1), uG: K.uv(o.g == null ? 6 : o.g), uDrag: K.uv(o.drag || 0), uStk: K.uv(o.stk == null ? 0.05 : o.stk), uLit: K.uv(o.lit == null ? 1 : o.lit), uGl: K.uv(o.gl == null ? 1 : o.gl), uSz: K.uv(new T.Vector2(o.sz0 == null ? 1 : o.sz0, o.sz1 == null ? 1 : o.sz1)), uNk: K.uv(new T.Vector2(0, 0)),
      uC0: K.uv(K.u3(o.c0 || '#b9c2d2')), uC1: K.uv(K.u3(o.c1 || o.c0 || '#b9c2d2')), uA: K.uv(o.a == null ? 1 : o.a), uAmbC: us.uAmbC, uDiaL: S.uDiaL, uDia: us.uDia, uDiaR: us.uDiaR, uFz: S.uFz };
    const m = new T.Mesh(g, K.shader(KOV, KOF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; m.u = u; S.scene.add(m); return m; };
  /* kornene i filmen: fotslagene (verdens klokke: ett sekund per steg), stampet (filmens tid: det er hans), isen (samles i ham baklengs i ladningen, og sprenges ut i
     brølet), og grusen fra søylene og gulvet i brølet */
  const mkAir = (T, S) => { const NS = 70;
    S.kSteps = mkKorn(T, S, FF.length * NS, i => { const e = FF[floor(i / NS)], j = i % NS, a = rnd(i, 1) * TAU, r = 0.4 + 1.0 * rnd(i, 2), pw = j < 26, k = (e.fore ? 3.2 : 2.4) + 5.5 * rnd(i, 3) * rnd(i, 3);
      return { p: [e.x + cos(a) * r, 0.1, e.z + sin(a) * r], v: [cos(a) * k * (pw ? 0.7 : 1), (pw ? 0.5 : 0.9) + 3.4 * rnd(i, 4) * rnd(i, 5), sin(a) * k * (pw ? 0.7 : 1)], b: floor(i / NS) + 0.04 * rnd(i, 6), l: pw ? 1.7 + 1.2 * rnd(i, 7) : 1.0 + 1.1 * rnd(i, 7), z: pw ? 0.22 + 0.34 * rnd(i, 8) : 0.03 + 0.07 * rnd(i, 8) * rnd(i, 9), k: pw ? 0 : 1 }; },
      { g: 2.2, drag: 1.5, stk: 0.045, sz0: 0.5, sz1: 1.9, c0: '#aab3c4', c1: '#7c8596', a: 0.34 });
    S.kStamp = mkKorn(T, S, 620, i => { const a = rnd(i, 1) * TAU, r = 0.5 + 1.8 * rnd(i, 2), pw = i < 230, k = 5 + 15 * rnd(i, 3) * rnd(i, 3);
      return { p: [SPOS[0] + cos(a) * r, 0.15, SPOS[2] + sin(a) * r], v: [cos(a) * k * (pw ? 0.75 : 1), (pw ? 0.6 : 1.2) + 5.5 * rnd(i, 4) * rnd(i, 5), sin(a) * k * (pw ? 0.75 : 1)], b: Q.STAMP + 0.05 * rnd(i, 6), l: pw ? 2.6 + 1.6 * rnd(i, 7) : 1.5 + 1.6 * rnd(i, 7), z: pw ? 0.35 + 0.55 * rnd(i, 8) : 0.035 + 0.09 * rnd(i, 8) * rnd(i, 9), k: pw ? 0 : 1 }; },
      { g: 2.4, drag: 1.3, stk: 0.04, sz0: 0.5, sz1: 2.2, c0: '#a4adbe', c1: '#727b8c', a: 0.36, lit: 0.55 });
    S.kIce = mkKorn(T, S, 1100, i => { const a = rnd(i, 1) * TAU, el = Math.asin(mix(-0.15, 1, rnd(i, 2))), r = 0.8 + 3.6 * rnd(i, 3), k = 7 + 26 * rnd(i, 4), cx = cos(el) * cos(a), cz = cos(el) * sin(a), sy = sin(el), cr = rnd(i, 9) < 0.55;
      return { p: [BC[0] + cx * r, 4.4 + sy * r, BC[2] + 1.5 + cz * r], v: [cx * k, sy * k * 0.8 + 1.5, cz * k], b: 0.1 * rnd(i, 6), l: 9, z: cr ? 0.045 + 0.08 * rnd(i, 7) * rnd(i, 8) : 0.025 + 0.05 * rnd(i, 7), k: cr ? 2 : 1, d: r + k * 0.5 }; },
      { g: 3.2, drag: 1.1, stk: 0.03, sz0: 1, sz1: 1, c0: '#d6e6ff', c1: '#d6e6ff', a: 0.9, lit: 1.6, gl: 1.4 });
    /* ROPET (runde 5): dampen og isen som blåses ut av kjeven i nærbildet, i støt sammen med trykkbølgene. Den går på filmens tid som pusten hans: verden stopper, den gjør det ikke.
       Munnen står på (0, 8,3, 7,6) og peker mot +z i hele brølet (målt). */
    S.kRop = mkKorn(T, S, 760, i => { const pw = i % 10 < 6, a = rnd(i, 431) * TAU, sp = Math.sqrt(rnd(i, 432)) * 0.34, k = (pw ? 9 : 14) + 17 * rnd(i, 433), st = floor(rnd(i, 434) * 6), bb = KJ - 0.42 + 0.2 * st + 0.12 * rnd(i, 435) * rnd(i, 436);
      return { p: [0.45 * cos(a) * rnd(i, 437), 8.25 + 0.3 * sin(a) * rnd(i, 437), 7.3 + 0.5 * rnd(i, 438)], v: [k * sp * cos(a), k * (sp * sin(a) - 0.1), k], b: bb, l: pw ? 0.55 + 0.5 * rnd(i, 439) : 0.6 + 0.6 * rnd(i, 439), z: pw ? 0.2 + 0.3 * rnd(i, 440) : 0.025 + 0.05 * rnd(i, 440) * rnd(i, 441), k: pw ? 0 : i % 10 < 8 ? 1 : 2 }; },
      { g: 0.6, drag: 1.5, stk: 0.03, sz0: 0.35, sz1: 3.4, c0: '#c9d6ee', c1: '#7f93b8', a: 0.3, lit: 0.85, gl: 1.2 });
    /* grusen: fra hver søyle (langs høyden) og fra gulvet rundt ham, kastet ut fra ham når fronten når den */
    const cols = S.P.cols, NG = 1700; S.kGrit = mkKorn(T, S, NG, i => { const fromCol = i % 5 < 3, c = cols[floor(rnd(i, 1) * cols.length) % cols.length], pw = rnd(i, 9) < 0.3; let px, py, pz;
        if (fromCol) { const a = rnd(i, 2) * TAU; px = c.x + cos(a) * 1.2; pz = c.z + sin(a) * 1.2; py = c.y0 + 1 + 14 * rnd(i, 3); } else { const a = rnd(i, 2) * TAU, r = 3 + 16 * rnd(i, 3); px = BC[0] + cos(a) * r; pz = BC[2] + sin(a) * r * 0.8; py = (abs(px) < SP.PX && pz < SP.PZ1 && pz > SP.PZ0 ? 0 : SP.NAVE) + 0.1; }
        const dx = px - BC[0], dz = pz - BC[2], dl = Math.hypot(dx, dz) || 1, near = Math.exp(-dl / 30), k = (4 + 16 * near) * (0.4 + 1.2 * rnd(i, 4));
        return { p: [px, py, pz], v: [dx / dl * k + 3 * (rnd(i, 5) - 0.5), (fromCol ? 1 : 5) + 9 * rnd(i, 6) * rnd(i, 7), dz / dl * k + 3 * (rnd(i, 8) - 0.5)], b: dl / 55 + 0.25 * rnd(i, 10), l: 30, z: pw ? 0.3 + 0.6 * rnd(i, 11) : 0.04 + 0.16 * rnd(i, 11) * rnd(i, 12), k: pw ? 0 : 1, d: dl }; },
      { md: 1, g: GRAV, drag: 0.5, stk: 0.035, sz0: 1, sz1: 1, c0: '#8f97a6', c1: '#8f97a6', a: 0.85 }); };
  /* PUSTEN (runde 4; gjennomgangen 10.12, tillegg 4: «det som er utenfor tiden, beveger seg»). Han puster ut damp i kulda, rolig (fire sekunder per pust, som i
     spillene), og i brølet strømmer pusten ut av kjeven som en søyle mot himmelen. Dampen går på filmens tid, ikke verdens: når alt annet står, ruller pusten hans
     fortsatt ut mellom steinene som henger. Få, store flak med ujevn kant (ett lag hver), lyst av diamanten. */
  const BRV = `attribute vec4 aP, aQ; varying vec2 vQ; varying float vA, vSd, vB; varying vec3 vW;
void main(){ vQ = position.xy * 2.; vA = aQ.x; vSd = aQ.y; vB = aQ.z; vW = aP.xyz; if (aQ.x <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; } vec4 mv = viewMatrix * vec4(aP.xyz, 1.); mv.xy += position.xy * aP.w * 2.; gl_Position = projectionMatrix * mv; }`;
  const BRF = `varying vec2 vQ; varying float vA, vSd, vB; varying vec3 vW; uniform vec4 uDia; uniform vec3 uDiaL, uAmbC; uniform float uDiaR;
${K.GLSL.COMMON}
void main(){ float r = length(vQ); if (r > 1.) discard; float n = fbm(vQ * 1.4 + vSd * 9. + vec2(0., -vB * .5)), n2 = fbm(vQ * 3.7 - vSd * 5. + vec2(vB * .3, 0.)), body = smoothstep(.38, .82, n * .68 + n2 * .32 + (1. - r) * .55 - .12) * (1. - smoothstep(.4, 1., r));
  vec3 L = uDia.xyz - vW; float pl = min(uDia.w, 1.2) / (1. + dot(L, L) / (uDiaR * uDiaR * 2.)); vec3 col = vec3(.7, .74, .82) * (uAmbC * 1.7 + uDiaL * pl * .16);   /* damp, ikke lys: nesten bare himmellyset */
  float cd = length(cameraPosition - vW), a = body * vA * (1. - .5 * fogK(vW)) * smoothstep(1., 3.5, cd) * (1. - smoothstep(16., 30., cd));   /* bare i de nære bildene: langt unna ville den blitt en dott */ gl_FragColor = vec4(col * a, a); }`;
  const NBR = 26, mkBreath = (T, S) => { const g = new T.InstancedBufferGeometry(), us = S.P.u; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const aP = new T.InstancedBufferAttribute(new Float32Array(NBR * 4), 4), aQ = new T.InstancedBufferAttribute(new Float32Array(NBR * 4), 4); aP.setUsage(T.DynamicDrawUsage); aQ.setUsage(T.DynamicDrawUsage); g.setAttribute('aP', aP); g.setAttribute('aQ', aQ); g.instanceCount = NBR;
    const m = new T.Mesh(g, K.shader(BRV, BRF, { uDia: us.uDia, uDiaR: us.uDiaR, uAmbC: us.uAmbC, uDiaL: S.uDiaL }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; m.aP = aP; m.aQ = aQ; S.scene.add(m); S.breath = m; };
  const breathAt = (S, t) => { const m = S.breath; if (!m) return; const on = !ALT('luft') && !!S.nose; m.visible = on; if (!on) return; const A = m.aP.array, B = m.aQ.array, N = S.nose, D = S.noseD, T0 = 0.17, TT = NBR * T0;
    for (let i = 0; i < NBR; i++) { const age = ((t - i * T0) % TT + TT) % TT, te = t - age, rr = te >= Q.ROAR + 0.05 && te < Q.FRZ + 0.85, ex = rr ? 1 : te >= Q.DARK + 0.5 && te < Q.ROAR + 0.05 ? 0 : max(0, sin(TAU * te / 4.0 - 1.1)), life = rr ? 1.5 : 2.7, k = age / life;
      if (k >= 1 || ex < 0.05 || te < 0.3 || (rr && t < Q.TK && NB5())) { B[i * 4] = 0; continue; }   /* runde 5: i brølet er pusten en strøm rett fra kjeven (kRop), ikke løse dotter */ const sp = rr ? 10 : 1.5, e = (1 - Math.exp(-1.4 * age)) / 1.4;
      A[i * 4] = N.x + D.x * sp * e + 0.3 * age * (rnd(i, 1) - 0.5); A[i * 4 + 1] = N.y + D.y * sp * e + 0.2 * age * age + 0.2 * age * (rnd(i, 2) - 0.5); A[i * 4 + 2] = N.z + D.z * sp * e + 0.3 * age * (rnd(i, 3) - 0.5); A[i * 4 + 3] = (rr ? 0.7 : 0.45) + (rr ? 2.2 : 1.1) * age;
      B[i * 4] = ex * (rr ? 0.2 : 0.2) * sm3(k / 0.3) * (1 - k); B[i * 4 + 1] = rnd(i, 4); B[i * 4 + 2] = age; }
    m.aP.needsUpdate = true; m.aQ.needsUpdate = true; };
  const place = (T, S) => { S.uFz = K.uv(new T.Vector4(-1, FZ0, FZV, 0)); S.uDiaL = K.uv(K.u3(DC)); S.uDrK = K.uv(0); S.uJg = K.uv(0); S.uFp = K.uv(Array.from({ length: 8 }, () => new T.Vector4()));
    { const wl = Math.hypot(WIND[0], WIND[2]); S.uDr = K.uv(new T.Vector4(WIND[0] * 1.6, WIND[2] * 1.6, WIND[0] / wl, WIND[2] / wl)); }
    const P = S.P = SP.place(T, { snow: 0.46, dia: DC, snC: '#a3acbd', gl: stGL, un: { uDiaL: S.uDiaL, uDr: S.uDr, uDrK: S.uDrK, uFp: S.uFp, uJg: S.uJg } }); S.scene.add(P.group); S.sky = SP.sky(T, { uW: K.uv(0), zen: '#0b1019', hor: '#4a5b78', cl: '#1a2130', mt: '#0b0e15', pole: [0.05, 0.45, -0.89], gl: skyGL, un: { uVx: K.uv(new T.Vector4(0, 1.2, 0, 0)), uSw: K.uv(new T.Vector4(0, 0.1, 0, 0)), uCk: K.uv(new T.Vector4(0, 0, 0, 0.035)), uBo: K.uv([0, 1, 2].map(() => new T.Vector4())), uBoF: K.uv(new T.Vector3()), uBn: K.uv([0, 1, 2, 3, 4, 5].map(() => new T.Vector4())), uBnF: K.uv([0, 0, 0, 0, 0, 0]), uBd: K.uv(BOLT2.map(B => new T.Vector3(sin(B[1] * RAD) * cos(B[2]), sin(B[2]), -cos(B[1] * RAD) * cos(B[2])))), uLy: K.uv(1), uBt: K.uv(mkBoltTex(T)) } }); S.scene.add(S.sky);
    S.snow = SP.snow(T, { n: 6000, u: P.u, uW: K.uv(0), size: 0.125 }); S.snow.u.uAmb.value.setRGB(0.6, 0.66, 0.78); S.scene.add(S.snow); S.snow.u.uWind.value.set(WIND[0], WIND[1], WIND[2]);
    S.drift = SP.snow(T, { n: 1500, u: P.u, uW: S.snow.u.uW, box: [90, 1.7, 90], size: 0.1, lit: 0.6 }); S.scene.add(S.drift); S.drift.u.uWind.value.set(WIND[0] * 2.3, 0, WIND[2] * 2.3); S.drift.u.uFall.value = 0.03; S.drift.u.uA.value = 0.8; S.drift.u.uAmb.value.setRGB(0.42, 0.48, 0.6);
    /* snøen som stiger når tiden går baklengs: et eget lag som går rett opp, på spolingens klokke */
    S.rise = SP.snow(T, { n: 2600, u: P.u, uW: K.uv(0), size: 0.15 }); S.rise.u.uAmb.value.setRGB(0.62, 0.7, 0.86); S.rise.u.uWind.value.set(-0.5, 0, -0.2); S.rise.u.uFall.value = -4.2; S.rise.u.uA.value = 0; S.scene.add(S.rise);
    /* runde 4: de nye snølagene (mkSnow) står ved siden av stedets (nøkkelen 'sno' viser de gamle): fallet, føyka langs bakken og snøen som stiger i spolingen */
    S.so = [S.snow, S.drift, S.rise]; S.sn = [mkSnow(T, S, { n: 6500, uW: S.snow.u.uW, size: 0.085 }), mkSnow(T, S, { n: 2200, uW: S.snow.u.uW, box: [90, 1.9, 90], size: 0.07, lit: 0.6, seed: 20, gl: 0.6 }), mkSnow(T, S, { n: 2600, uW: S.rise.u.uW, size: 0.1, seed: 40 })];
    S.sn[0].u.uWind.value.set(WIND[0], WIND[1], WIND[2]); S.sn[0].u.uAmb.value.setRGB(0.36, 0.38, 0.43); S.sn[1].u.uWind.value.set(WIND[0] * 2.3, 0, WIND[2] * 2.3); S.sn[1].u.uFall.value = 0.03; S.sn[1].u.uAmb.value.setRGB(0.3, 0.32, 0.37);
    S.sn[2].u.uWind.value.set(-0.5, 0, -0.2); S.sn[2].u.uFall.value = -4.2; S.sn[2].u.uAmb.value.setRGB(0.4, 0.43, 0.5); S.sn[2].u.uA.value = 0;
    S.M4 = new T.Matrix4(); S.Qt = new T.Quaternion(); S.Eu = new T.Euler(); S.v1 = new T.Vector3(); S.v2 = new T.Vector3(); S.wa = -1; S.dia = new T.Vector3(0, 5.6, ZEND + 3.1);
    /* partiklene på verdens klokke (K.pts med egen tid): snøen som slås opp av hvert fotslag, og isglitteret i brølet. Stampets støv går på filmens tid (det er hans, ikke verdens). */
    S.uWp = K.uv(0); const fp = m => { m.frustumCulled = false; m.renderOrder = 5; S.scene.add(m); return m; }, wp = m => { m.material.uniforms.uTime = S.uWp; return fp(m); }, SNC = ['#8796b0', '#5d6c86', '#3a465a'];
    const NS = 34; S.steps = wp(K.pts(FF.length * NS, i => { const e = FF[floor(i / NS)], a = rnd(i, 1) * TAU, r = 0.5 + 0.9 * rnd(i, 2), k = (e.fore ? 2.6 : 2.0) + 4.5 * rnd(i, 3) * rnd(i, 3);
      return { p: [e.x + cos(a) * r, 0.12, e.z + sin(a) * r], v: [cos(a) * k, 0.5 + 2.6 * rnd(i, 4) * rnd(i, 5), sin(a) * k], b: floor(i / NS) + 0.05 * rnd(i, 6), l: 1.1 + 1.2 * rnd(i, 7), z: 0.5 + 1.0 * rnd(i, 8) }; },
      { t0: 0, g: 1.6, drag: 1.5, px: 250, c: SNC, fade: 0.3, a: 0.22, sway: 0.2, floor: 0.02, near: 1.5, sz0: 0.4, sz1: 2.0 }));
    S.dust = fp(K.pts(360, i => { const a = rnd(i, 1) * TAU, r = 0.5 + 1.6 * rnd(i, 2), k = 4 + 12 * rnd(i, 3) * rnd(i, 3); return { p: [SPOS[0] + cos(a) * r, 0.2, SPOS[2] + sin(a) * r], v: [cos(a) * k, 0.6 + 4.5 * rnd(i, 4) * rnd(i, 5), sin(a) * k], b: 0.05 * rnd(i, 6), l: 1.6 + 2.2 * rnd(i, 7), z: 0.8 + 1.8 * rnd(i, 8) }; },
      { t0: Q.STAMP, g: 1.6, drag: 1.3, px: 260, c: ['#8493ad', '#566379', '#333d4f'], fade: 0.3, a: 0.2, sway: 0.2, floor: -3.3, near: 2, sz0: 0.45, sz1: 2.2 }));
    S.spray = wp(K.pts(900, i => { const a = rnd(i, 1) * TAU, r = 3 + 7 * rnd(i, 2), k = 8 + 22 * rnd(i, 3); return { p: [BC[0] + cos(a) * r, (rnd(i, 9) < 0.5 ? 0.3 : 2 + 8 * rnd(i, 10)), BC[2] + sin(a) * r], v: [cos(a) * k, 2 + 14 * rnd(i, 4) * rnd(i, 5), sin(a) * k], b: 0.12 * rnd(i, 6), l: 2.6 + 1.2 * rnd(i, 7), z: 0.1 + 0.3 * rnd(i, 8) * rnd(i, 11) }; },
      { t0: WR, g: 5.5, drag: 0.9, px: 250, c: ['#eaf4ff', '#8fc0ff', '#3f74d8'], fade: 0.85, a: 0.6, add: 1, near: 2.5, floor: -3.2, sz0: 1, sz1: 0.8 }));
    /* snøveggen brølet skyver foran seg: to bånd rundt ham (ett lag gjennomsiktig hver, ikke hundrevis av flak) */
    S.ring = [0, 1].map(i => { const g = new T.CylinderGeometry(1, 1, 1, 96, 6, true); g.translate(0, 0.5, 0); const m = new T.Mesh(g, K.shader(RV, RF, { uA: K.uv(0), uK: K.uv(0), uSd: K.uv(i * 0.37 + 0.2), uGl: K.uv(1), uC: K.uv(K.u3(i ? '#323d52' : '#4c5b78')), uL: K.uv(K.u3('#2f7fe6')) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })));
      m.frustumCulled = false; m.renderOrder = 6 + i; m.visible = false; S.scene.add(m); return m; });
    S.dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), K.shader(DVS, DFS, { uK: K.uv(0), uR: K.uv(1), uSd: K.uv(0.37) }, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false })));
    S.dome.frustumCulled = false; S.dome.renderOrder = 8; S.dome.visible = false; S.scene.add(S.dome);
    /* steinene: biter av gulvet rundt ham som brølet kaster. Banene er kast i verdens tid, så de blir hengende når tiden stopper. */
    const NC = 210, rock = new T.IcosahedronGeometry(0.62, 0); { const p = rock.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.round(x * 9) * 3 + Math.round(y * 9) * 7 + Math.round(z * 9) * 13, k = 0.72 + 0.56 * rnd(h, 5); p.setXYZ(i, x * k, y * k * 0.8, z * k); } rock.computeVertexNormals(); }
    S.chips = new T.InstancedMesh(rock, P.mat.block, NC); S.chips.frustumCulled = false; S.scene.add(S.chips);
    S.CH = Array.from({ length: NC }, (_, i) => { const a = rnd(i, 51) * TAU, r = 3.5 + 13 * rnd(i, 52), p = [BC[0] + cos(a) * r, -0.1, BC[2] + sin(a) * r * 0.8], dx = p[0] - BC[0], dz = p[2] - BC[2], dl = Math.hypot(dx, dz) || 1, k = 6 + 12 * rnd(i, 54), s = 0.25 + 1.15 * rnd(i, 55) * rnd(i, 56);
      return { p, v: [dx / dl * k, 7 + 9 * rnd(i, 57), dz / dl * k], w: [3 * (rnd(i, 58) - 0.5), 3 * (rnd(i, 59) - 0.5), 3 * (rnd(i, 60) - 0.5)], s: [s * (0.7 + 0.8 * rnd(i, 61)), s * (0.4 + 0.5 * rnd(i, 62)), s * (0.7 + 0.8 * rnd(i, 63))], fl: p[2] < SP.PZ1 + 1 && abs(p[0]) < SP.PX ? 0 : SP.NAVE, dl: r / 40 + 0.03 * (i % 5) }; });   /* gulvet brytes opp der kuppelens front går */
    mkParts(T, S); mkStone(T, S); mkFront(T, S); mkAir(T, S); mkBreath(T, S); S.RG = P.u.uRg.value; S.ft = { LF: new T.Vector4(), RH: new T.Vector4(), RF: new T.Vector4(), LH: new T.Vector4() }; };
  /* gulvbitene på alderen a i verdens tid (a ≤ 0: borte) */
  const debris = (S, a) => { if (S.wa === a) return; S.wa = a; const M = S.M4, Qt = S.Qt, E = S.Eu, v1 = S.v1, v2 = S.v2;
    S.CH.forEach((c, i) => { const b = max(0, a - c.dl); let y = c.p[1] + c.v[1] * b - 0.5 * GRAV * b * b, bb = b; if (a > 0 && y < c.fl + c.s[1] * 0.5 && c.v[1] - GRAV * b < 0) { bb = (c.v[1] + Math.sqrt(max(0, c.v[1] * c.v[1] + 2 * GRAV * (c.p[1] - c.fl - c.s[1] * 0.5)))) / GRAV; y = c.fl + c.s[1] * 0.5; }
      const k = a > 0 ? 1 : 0; M.compose(v1.set(c.p[0] + c.v[0] * bb, y, c.p[2] + c.v[2] * bb), Qt.setFromEuler(E.set(c.w[0] * bb + i, c.w[1] * bb + i * 2.1, c.w[2] * bb)), v2.set(c.s[0] * k + 1e-6, c.s[1] * k + 1e-6, c.s[2] * k + 1e-6)); S.chips.setMatrixAt(i, M); }); S.chips.instanceMatrix.needsUpdate = true; };
  /* ringene av lys i gulvet og snøen (høyst tre om gangen): brølets (fryser), ladningens (inn mot ham), stampets og fotslagenes */
  const ringsAt = (S, t, a, rk) => { const R = S.RG; let n = 0, wd = 1.6; const put = (x, z, r, k) => { if (k > 0.01 && n < 3) R[n++].set(x, z, r, k); };
    if (a > 0) { put(BC[0], BC[2], ringR(a) * (rk || 1), 2.2 * Math.exp(-a * 0.9)); wd = 3; }
    else { for (let i = 2; i >= 0; i--) { const u = (t - (Q.LAD[i] - 1.6)) / 1.6; if (u > 0 && u < 1.2) put(0, ZEND + 1.5, 58 * Math.pow(max(0, 1 - u), 1.4), 1.4 * sm5(u / 0.45) * (1 - sm5((u - 1) / 0.2))); }
      const s = t - Q.STAMP; if (s >= 0 && s < 4.2) { put(SPOS[0], SPOS[2], 34 * s, 2.0 * Math.exp(-s / 1.5) * (1 - sm5((s - 3.2) / 1))); wd = 2.6; }
      for (let k = FF.length - 1; k >= 0 && n < 3; k--) { const b = t - FF[k].t; if (b < 0 || b > 2.2) continue; put(FF[k].x, FF[k].z, 30 * b, (FF[k].fore ? 0.85 : 0.6) * (ALT('farge') ? 1 : 0.5) * Math.exp(-b / 1.5) * (1 - sm5((b - 1.7) / 0.5))); } }
    for (; n < 3; n++) R[n].set(0, 0, 0, 0); S.P.u.uRgW.value = wd; };

  /* ---------- Verden for hvert bilde (filmen og arenaen): klokkene, lyset, snøen, himmelen, ringene og delene ---------- */
  const world = (S, t, o) => { const U = K.U(), u = S.P.u, w = o.w, ws = o.ws, a = o.a, di = o.di, R = (a > 0 ? ringR(a) : 0) * (o.rk || 1);   /* rk: arenaen har snøveggen lenger ute, bak kameraet */
    /* HAKK I VERDENS TID (runde 4; gjennomgangen, funn 1): mens han brøler, går ikke stoffets tid jevnt. To ganger holdes det igjen, trekkes en tanke tilbake og slynges
       ut igjen (su0 → su), mens han, kameraet og alt lys (kuppelen, lynene, blusset) går jevnt fram. Det er tiden han brøler i stykker. Bak nøkkelen 'hakk' går den jevnt. */
    const su0 = o.su == null ? t - Q.ROAR : o.su, hk = x => x > 0 && x < 1 ? sin(PI * x) : 0, su = o.su != null || ALT('hakk') || su0 <= 0 ? su0 : su0 - 0.1 * hk((su0 - 0.42) / 0.26) - 0.085 * hk((su0 - 0.88) / 0.26);
    const nw = !ALT('stein'), tk = o.tk == null ? STK * tkB(t) : o.tk, nsn = !ALT('sno'), SN = nsn ? S.sn : S.so, OF = nsn ? S.so : S.sn, sa0 = o.sa == null ? 1 : o.sa; OF[0].visible = OF[1].visible = OF[2].visible = false; SN[0].visible = SN[1].visible = true;
    u.uW.value = w; S.snow.u.uW.value = ws; S.uWp.value = w; S.sky.u.uW.value = o.wk; u.uDia.value.set(S.dia.x, S.dia.y, S.dia.z + 0.6, di < 1.5 ? di : 1.5 + 0.3 * (di - 1.5)); u.uDiaR.value = o.dr;   /* steinen blir aldri hvit: over 1,5 vokser lyset på den sakte */
    /* FARGEN I VERDEN (runde 4; gjennomgangen 10.12, punkt 3: «alt har den samme mettede blåfargen», 43 % av bildet). Verden er stålgrå og kald, og fargen er hans:
       diamanten, årene, ringene i gulvet og det lyset hans treffer. cs = hvor mye farge verden selv har (0 = stålgrå, 1 = den blå natta fra runde 3): den følger tiden,
       så en verden der tiden står, er uten farge, og brølet er en flom av blått som renner ut når tiden stopper. cd = hvor blått lyset hans er på steinen og støvet. */
    { const of = ALT('farge'), cs = of ? 1 : o.cs == null ? 1 : o.cs, cd = of ? 1 : o.cd == null ? cs : o.cd, am = o.amb, su = S.sky.u;
      u.uAmbC.value.setRGB(mix(0.2, 0.15, cs) * am, mix(0.205, 0.185, cs) * am, mix(0.222, 0.26, cs) * am); u.uKyC.value.setRGB(mix(0.185, 0.13, cs) * am, mix(0.19, 0.17, cs) * am, mix(0.205, 0.26, cs) * am);
      U.uFogC.value.setRGB(mix(0.088, 0.082, cs), mix(0.094, 0.11, cs), mix(0.108, 0.16, cs)); su.uZen.value.setRGB(mix(0.04, 0.043, cs), mix(0.043, 0.063, cs), mix(0.055, 0.098, cs)); su.uHor.value.setRGB(mix(0.33, 0.29, cs), mix(0.345, 0.357, cs), mix(0.38, 0.47, cs));
      su.uCl.value.setRGB(mix(0.105, 0.102, cs), mix(0.112, 0.129, cs), mix(0.132, 0.188, cs)); su.uMt.value.setRGB(mix(0.043, 0.043, cs), mix(0.046, 0.055, cs), mix(0.056, 0.082, cs));
      S.uDiaL.value.setRGB(mix(0.56, 0.247, cd), mix(0.63, 0.576, cd), mix(0.74, 1, cd)); S.cs = cs; }
    u.uJt.value.set(0, 0, 0, 0); u.uSnow.value = o.snow == null ? 0.46 : o.snow; S.uJg.value = o.jg || 0;
    U.uKey.value.set(-0.35, 0.5, -0.8).normalize(); U.uFog.value.set(34, 230, 0.92 * (o.fog == null ? 1 : o.fog)); U.uGlow.value = 0;
    S.sky.u.uSk.value.set(0.02, 0.9, o.sky == null ? 1 : o.sky, 0.1); S.sky.u.uIr.value.set(o.ir || 0, 0.32, o.irk || 0, 0); S.sky.u.uSt.value.set(o.srot || 0, o.slen || 0, o.sk || 0, 0);
    /* snøen: etter brølet (su > 0) har hvert fnugg i den nye snøen sin egen klokke (fronten), så stripene regnes av farten før stoppet og dør fnugg for fnugg */
    const fr = nsn && su > 0, rs = fr ? 1.6 : o.rs, st = min(0.3, 0.07 * abs(rs)), fl = c01(abs(rs) / 3); SN[0].u.uStreak.value = st; SN[0].u.uSize.value = nsn ? mix(0.105, 0.085, fl) : mix(0.17, 0.13, fl); SN[1].u.uA.value = (0.5 + 0.5 * fl) * sa0 * (nsn ? 1.25 : 1);   /* snø som henger stille, er tydelige fnugg; i fart er den smale striper */
    SN[1].u.uStreak.value = st * 1.6; SN[0].u.uSuck.value = o.suck || 0; SN[1].u.uSuck.value = (o.suck || 0) * 0.6;
    SN[0].u.uBl.value.set(BC[0], BC[1], BC[2], R); SN[1].u.uBl.value.set(BC[0], BC[1], BC[2], R); SN[0].u.uA.value = sa0 * (nsn ? 1.5 + 0.3 * fl : 1.25 + 0.35 * fl);
    SN[2].visible = (o.rise || 0) > 0.01; if (SN[2].visible) { SN[2].u.uW.value = o.wr || 0; SN[2].u.uA.value = 1.5 * o.rise; SN[2].u.uStreak.value = min(0.16, 0.02 * abs(o.rs)); SN[2].u.uCen.value.copy(SN[0].u.uCen.value); }
    if (nsn) for (let i = 0; i < 2; i++) { SN[i].u.uFm.value = fr ? 1.6 : 0; SN[i].u.uW0.value = WSR; }
    { /* kornene (nøkkelen 'luft' viser de gamle partiklene) */ const nl = !ALT('luft'), flm = !S.isA, wr = w - WR; S.steps.visible = !nl && flm; S.dust.visible = !nl && flm; S.spray.visible = !nl;
      S.kSteps.visible = nl && flm && t < Q.STAMP + 1.5; if (S.kSteps.visible) { S.kSteps.u.uClk.value = w; S.kSteps.u.uRate.value = min(3, abs(o.rs)); S.kSteps.u.uA.value = 0.5 * (1 - sm5((t - Q.STAMP) / 0.8)); }
      S.kStamp.visible = nl && flm && t >= Q.STAMP && t < Q.STAMP + 5; if (S.kStamp.visible) S.kStamp.u.uClk.value = t;
      S.kIce.visible = nl && (su > 0 || (t > Q.STAMP && wr > 0 && wr < 9)); if (S.kIce.visible) { S.kIce.u.uMd.value = su > 0 ? 1 : 0; S.kIce.u.uClk.value = wr; S.kIce.u.uRate.value = min(2.5, abs(o.rs) * 0.4); S.kIce.u.uA.value = su > 0 ? 0.9 : 0.9 * sm5((5.5 - wr) / 4); }
      S.kRop.visible = nl && flm && NB5() && t >= KJ && t < VID; if (S.kRop.visible) S.kRop.u.uClk.value = t;
      S.kGrit.visible = nl && nw && su > 0; { const n5 = flm && t >= Q.ROAR && t < Q.TK && NB5(); S.kIce.u.uNk.value.set(n5 ? 0.07 : 0, n5 ? 0.013 : 0); for (const q of S.sn) q.u.uNk.value.set(n5 ? 0.1 : 0, n5 ? 0.016 : 0); } }   /* runde 5: isen og snøen tett på linsa er skår og streker, ikke lysende tallerkener (33,2–33,4) */
    S.su = su; S.tk = tk; S.nw = nw && a > 0;
    S.chips.visible = !nw; debris(S, nw ? 0 : a); parts(S, t, a, nw, su, tk); stoneAt(S, su, tk, a > 0); S.stone.visible = S.trail.visible = S.puff.visible = nw && a > 0 && su > 0; S.front.visible = S.stone.visible && !S.isA && NB5() && (t < KJ || t >= VID) && t < Q.TK; if (S.front.visible) S.front.material.uniforms.uAmbC.value.copy(u.uAmbC.value).multiplyScalar(1.6);   /* de står mot himmelen: litt mer himmellys, så steinen leses */
    ringsAt(S, t, a, o.rk); S.steps.material.uniforms.uA.value = 0.22 * (1 - sm5((t - Q.STAMP) / 0.8));
    /* brølets himmel og kuppel (runde 3): virvelen fra holdet, og på brølets alder a lynene, sprekkene, sjokkringen gjennom skydekket og kuppelen */
    { const su = S.sky.u, aa = max(0, a), on = a > 0 ? 1 : 0, vh = o.vh == null ? vxH(t) : o.vh; su.uVx.value.set(1.8 * vh + 1.3 * on * sm5(aa / 0.4), 1.1, vxRot(t, aa), (o.vg == null ? 0.2 * vh * (1 - on) : o.vg) + on * 0.7 * Math.exp(-aa * 1.6));
      su.uSw.value.set(0.12 + 1.45 * (1 - Math.exp(-aa * 1.9)), 0.1 + 0.08 * aa, on * 0.55 * Math.exp(-aa * 1.1) * sm5(aa / 0.05), on * 0.9 * sm5((aa - 0.15) / 0.35) * (1 - sm5((aa - 0.5) / 0.9)));   /* kuppelens lys i senit svulmer og dør (ikke et blink) */
      su.uCk.value.set(crackR(aa), on * 0.85 * sm5((aa - 0.3) / 0.6), on, ALT('lyn') ? 0.013 : 0.0055);   /* sprekkene kommer etter kuppelen, og lysner langsomt */
      if (on) { for (let i = 0; i < 3; i++) { const B = (o.bo && o.bo[i]) || BOLT[i]; su.uBo.value[i].set(B[1] * RAD, B[2], B[3], boltK(i, aa) * (o.bk == null ? 1 : o.bk[i])); } su.uBoF.value.set(boltF(0, aa), boltF(1, aa), boltF(2, aa)); }
      else { for (let i = 0; i < 3; i++) su.uBo.value[i].set(PRE[i][1] * RAD, PRE[i][2], 0, 0); su.uBoF.value.set(0.55 * ln1(t - PRE[0][0]), 0.45 * ln1(t - PRE[1][0]), 0); }
      { const nly = !ALT('lyn'); su.uLy.value = nly ? 1 : 0; for (let i = 0; i < 6; i++) { const B = BOLT2[i], k = on && nly ? bolt2K(i, aa) * (o.bk == null ? 1 : 0) : 0; su.uBn.value[i].set(B[1] * RAD, B[2], B[3], k); su.uBnF.value[i] = on && nly ? bolt2F(i, aa) * (o.bk == null ? 1 : 0) : 0; } }
      const dk = on * domeK(aa); S.dome.visible = dk > 0.004; if (S.dome.visible) { const r = domeR(aa); S.dome.position.set(BC[0], 0, BC[2]); S.dome.scale.set(r, r, r); S.dome.material.uniforms.uK.value = dk; S.dome.material.uniforms.uR.value = r; } }
    S.ring.forEach((m, i) => { m.visible = a > 0.02; if (!m.visible) return; const r = R + 1.2 + i * 2.6, hgt = (6 + 14 * sm5(a / 0.9)) * (i ? 0.72 : 1) * (o.rgh == null ? 1 : o.rgh); m.position.set(BC[0], SP.NAVE - 0.3, BC[2]); m.scale.set(r, hgt, r);
      const q = m.material.uniforms; q.uA.value = a; q.uK.value = sm5(a / 0.12) * (i ? 0.85 : 1); q.uGl.value = o.rgl == null ? 1 : o.rgl; }); };
  /* figurens lys: en mørk kropp med smal kant; diamanten og årene er lyset. fr = hvor langt ladningen er kommet langs kroppen (z i figurens mål) */
  const figLook = (S, t, o) => { const U = K.U(), f = S.f, di = o.di, k = o.body == null ? 1 : o.body;
    if (ALT('farge')) { U.uKeyC.value.setRGB((0.17 + 0.05 * di) * k, (0.22 + 0.07 * di) * k, (0.34 + 0.12 * di) * k); U.uShC.value.setRGB(0.04 * k, 0.052 * k, 0.085 * k); }
    else { U.uKeyC.value.setRGB((0.255 + 0.05 * di) * k, (0.275 + 0.06 * di) * k, (0.33 + 0.09 * di) * k); U.uShC.value.setRGB(0.05 * k, 0.055 * k, 0.074 * k); U.uRimC.value.setRGB(0.7, 0.77, 0.9); }   /* runde 4: nøytralt, kaldt lys, så platene er stål og det blå er hans eget */
    U.uRimK.value = o.rim == null ? 0.85 : o.rim;
    S.mD.uniforms.uCrack.value = 0.42 + 0.42 * di; S.mD.uniforms.uCrackC.value.setRGB(0.3 + 0.12 * min(di, 3), 0.62 + 0.1 * min(di, 3), 1);
    if (S.mD.uniforms.uGm) { const od = ALT('dia'), gm = G3D.gm483; if (gm) S.mD.uniforms.uGm.value.set(gm[0], gm[1], gm[2], 0);   /* gm483: prøvekrok (midten og radien); gjør ingenting i appen */ S.mD.uniforms.uGmK.value = od ? 0 : 1; S.mD.uniforms.uGm.value.w = c01((di - 0.35) / 2.3); if (!od) S.mD.uniforms.uCrack.value = 0.75 + 0.3 * min(di, 3.2); }
    S.mL.uniforms.uCrack.value = o.line; S.mL.uniforms.uCrackC.value.setRGB(0.32, 0.7, 1); if (S.mL.uniforms.uFr) S.mL.uniforms.uFr.value.set(o.fr, 1.6, o.fb, o.fp);
    f.eye(0, o.eye === 2 ? 0 : o.eye === 1 ? 0.75 : 0.5, o.eye ? 0.75 + 0.5 * (o.ek || 0) : 0); f.set('uFlK', 0); };

  /* ---------- Introen ---------- */
  const mkFig = (S, K, T) => { const gl = K.model('dialga'); if (!gl) throw new Error('dialga.glb mangler i pakken');
    const f = K.figure(gl, { glow: [[/BodyA1/, LINE], [/BodyB1/, DIAM]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.rg = mkRig(T, f);
    const mL = S.mL = f.mats.mask_BodyA1 || f.mats.mask, mD = S.mD = f.mats.mask_BodyB1 || f.mats.mask; for (const m of [mL, mD]) { m.uniforms.uCrack = { value: 0 }; m.uniforms.uCrackC = { value: new T.Color(0.4, 0.75, 1) }; }
    /* ladningen vandrer langs kroppen: årene lyser bak fronten uFr.x (z i figurens mål), med et sterkere bånd i selve fronten */
    { const a = 'uniform sampler2D map;', b = 'gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack, uId / 255.); return; }', fs = mL.fragmentShader; if (fs.indexOf(a) >= 0 && fs.indexOf(b) >= 0) { mL.uniforms.uFr = { value: new T.Vector4(99, 1.6, 1, 0) };
      mL.fragmentShader = fs.replace(a, a + ' uniform vec4 uFr;').replace(b, 'float fk = uFr.z + (1. - uFr.z) * (1. - smoothstep(uFr.x - uFr.y, uFr.x, vO.z)) + uFr.w * exp(-pow((vO.z - uFr.x) / uFr.y, 2.)); gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack * fk, uId / 255.); return; }'); mL.needsUpdate = true; } }
    /* DIAMANTEN (runde 4; gjennomgangen 10.12, punkt 2: «diamanten er en lyskule»). Flaten i brystet får fasetter tegnet i figurens eget rom (uGm = midten x og y,
       radien, ladningen): en tavle i midten og to kranser av kiler, hver med sin egen helling. En fasett lyser når den speiler blikket, i tre harde toner (dyp blå,
       cyan, nesten hvit), så glimtene flytter seg når han puster og kameraet går, og kantene mellom fasettene er tynne linjer av lys. Jo mer ladet, jo flere fasetter
       tennes. Bak nøkkelen 'dia' er den jevnt lysende som før. */
    { const b = 'gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack, uId / 255.); return; }', fs = mD.fragmentShader, a = 'uniform sampler2D map;'; if (mD !== mL && fs.indexOf(a) >= 0 && fs.indexOf(b) >= 0) { mD.uniforms.uGm = { value: new T.Vector4(DIA0[0], DIA0[1], 0.62, 0) }; mD.uniforms.uGmK = { value: 1 };
      mD.fragmentShader = fs.replace(a, a + ' uniform vec4 uGm; uniform float uGmK;').replace(b, `if (uGmK < .5) { gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack, uId / 255.); return; }
      vec2 g = (vO.xy - uGm.xy) / uGm.z; float r = length(g), th = atan(g.y, g.x) + 1.5708, sw = .628318, k5 = cos(.62832) / cos(mod(th, 1.25664) - .62832), rp = r / k5;
      float ring = rp < .38 ? 0. : rp < .74 ? 1. : 2., tho = th + (ring > 1.5 ? .5 * sw : 0.), sec = floor(tho / sw), fa = (sec + .5) * sw - 1.5708 - (ring > 1.5 ? .5 * sw : 0.), fe = abs(fract(tho / sw) - .5) * 2.;
      vec3 N = normalize(vN), V = normalize(cameraPosition - vW), T1 = normalize(cross(vec3(0., 1., 0.), N) + 1e-4), T2 = cross(N, T1), fn = normalize(N + (T1 * cos(fa) + T2 * sin(fa)) * (ring < .5 ? 0. : ring < 1.5 ? .5 : 1.05));
      float hsh = h21(vec2(sec + 3., ring * 7. + 1.)), h2 = h21(vec2(sec * 3. + 11., ring + 5.)); fn = normalize(fn + (T1 * (hsh - .5) + T2 * (h2 - .5)) * (ring < .5 ? .25 : .7));
      float s = dot(fn, normalize(V + vec3(.15, .55, .2))) + .06 * sin(uTime * (.6 + hsh) + hsh * 40.) * (.4 + uGm.w), hot = step(mix(.955, .8, uGm.w), s), mid = step(mix(.86, .62, uGm.w), s);
      float ln = max(ring > .5 ? smoothstep(.84, .97, fe) : 0., 1. - smoothstep(0., .04, min(abs(rp - .38), abs(rp - .74))));
      vec3 gc = mix(vec3(.04, .13, .5) * (.45 + .55 * hsh), vec3(.22, .6, 1.), mid); gc = mix(gc, vec3(.88, .96, 1.) * 1.25, hot); gc += vec3(.5, .78, 1.) * ln * .4; gc += vec3(.9, .97, 1.) * exp(-r * r * 70.) * (.45 + .8 * uGm.w);
      gl_FragColor = vec4(gc * uCrack, uId / 255.); return; }`); mD.needsUpdate = true; } }
    const V = (x, y, z) => new T.Vector3(x, y, z), N = S.rg.N, dA = V(0, 0, 0).subVectors(N.FeelerA2.p, N.FeelerA1.p).normalize();
    S.AX = { X: V(1, 0, 0), Y: V(0, 1, 0), Z: V(0, 0, 1) }; S.fanL = V(0, 0, 0).crossVectors(dA, V(0, 0, 0).subVectors(N.LFeelerB2.p, N.LFeelerB1.p).normalize()).normalize(); S.fanR = V(0, 0, 0).crossVectors(dA, V(0, 0, 0).subVectors(N.RFeelerB2.p, N.RFeelerB1.p).normalize()).normalize();
    /* albuene peker bak og knærne fram (litt ut), så beina bøyer seg som søyler under kroppen og aldri ut til siden */
    S.pl = { LF: V(0.22, 0.12, -1).normalize(), RF: V(-0.22, 0.12, -1).normalize(), LH: V(0.28, 0.1, 1).normalize(), RH: V(-0.28, 0.1, 1).normalize() };
    mkFeet(S, T, f);
    S.aL = V(1.9, 1.95, 4.1); S.aR = V(-1.9, 1.95, 4.1);   /* der forføttene henger i steilingen (figurens mål i hvile, festet til brystet) */
    S.tg = V(0, 0, 0); S.erq = new T.Quaternion(); S.d0 = V(DIA0[0], DIA0[1], DIA0[2]); S.g0 = V(DIA0[0], DIA0[1], DIA0[2] + 0.85); S.gem = V(0, 5.6, ZEND + 2.7); S.e0 = V(EYE0[0], EYE0[1], EYE0[2]); S.eyeP = V(0, 9, 5); S.headP = V(0, 9, 5); S.zb = ZEND; S.n0 = V(0, 8.85, 6.45); S.n1 = V(0, 8.4, 7.35); S.nose = V(0, 9, 6); S.noseD = V(0, 0, 1);
    f.set('uKf', [0.35, 0.55, 0.76]); return f; };
  /* potene: dreiningen fra hvilen til fasitens stilling (FB), høyden på leddet som legger poten og klotuppene i bakken, og rullen over klørne (hælen løftes) */
  const mkFeet = (S, T, f) => { const N = S.rg.N, V = (x, y, z) => new T.Vector3(x, y, z), inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), BO = { LF: 'LHandSub', RF: 'RHandSub', LH: 'LFootSub', RH: 'RFootSub' }, VS = {}, seen = new Set();
    f.root.updateMatrixWorld(true); for (const k in BO) VS[BO[k]] = [];
    f.root.traverse(o => { if (!o.isSkinnedMesh || seen.has(o.geometry)) return; seen.add(o.geometry); const g = o.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, B = o.skeleton.bones;
      for (let i = 0; i < P.count; i++) { let bi = -1, bw = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w > bw) { bw = w; bi = SI.getComponent(i, k); } } const n = B[bi] && bn(B[bi].name); if (!VS[n]) continue;
        const v = V(0, 0, 0).fromBufferAttribute(P, i); if (o.applyBoneTransform) o.applyBoneTransform(i, v); else o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv).sub(N[n].p); VS[n].push(v); } });
    S.FQ = {}; for (const k of FN) { const fore = FT[k].z > 0, side = FT[k].x > 0 ? 1 : -1, b = fore ? FB.fore : FB.hind, ov = G3D.fb483 && G3D.fb483[fore ? 0 : 1], th = ov ? ov[0] * RAD : b.th, ga = ov ? ov[1] * RAD : b.ga;   /* fb483: prøvekrok [[th, ga] for, [th, ga] bak] i grader; gjør ingenting i appen */
      const c = V(side * b.c[0], b.c[1], b.c[2]).normalize(), s = V(b.s[0], side * b.s[1], side * b.s[2]); s.addScaledVector(c, -s.dot(c)).normalize(); const n = V(0, 0, 0).crossVectors(c, s);
      const cp = V(side * sin(ga) * cos(th), -sin(th), cos(ga) * cos(th)), sp = V(cos(ga), 0, -side * sin(ga)), np = V(0, 0, 0).crossVectors(cp, sp);
      const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(cp, sp, np).multiply(new T.Matrix4().makeBasis(c, s, n).transpose())), VV = VS[BO[k]], qa = new T.Quaternion(), w = V(0, 0, 0);
      const lo = a => { qa.setFromAxisAngle(sp, a).multiply(q); let m = 1e9; for (const v of VV) m = min(m, w.copy(v).applyQuaternion(qa).y); return -m; }, h = lo(0), fw = V(side * sin(ga), 0, cos(ga));
      let toe = null, tv = -1e9; for (const v of VV) { w.copy(v).applyQuaternion(q); if (w.y < -h + 0.1 && w.dot(fw) > tv) { tv = w.dot(fw); toe = w.clone(); } }
      const LO = []; for (let i = 0; i <= 64; i++) LO.push(lo(-0.8 + i * 0.05)); const d = toe.clone().negate(), r = V(0, 0, 0), qr = new T.Quaternion();
      S.FQ[k] = { q, h, lat: sp, toe, lo: a => { const x = c01((a + 0.8) / 3.2) * 64, i = min(63, floor(x)); return mix(LO[i], LO[i + 1], x - i); },
        roll: a => r.copy(d).applyQuaternion(qr.setFromAxisAngle(sp, a)).sub(d) }; } };
  const setC = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(), U = K.U(); S.sky.position.copy(cp);
    for (const q of [S.so, S.sn]) { q[0].u.uCen.value.copy(cp); q[1].u.uCen.value.set(cp.x, (cp.z < SP.PZ1 + 0.5 && abs(cp.x) < SP.PX ? 0 : SP.NAVE) + 0.85, cp.z); q[1].u.uY0.value = q[1].u.uCen.value.y - 0.9; }
    const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], dl = Math.hypot(dx, dy, dz) || 1; U.uRim.value.set(dx / dl, dy / dl + 0.4, dz / dl).normalize();
    S.sky.u.uGd.value.set(dx, 0, dz).normalize(); };   /* det lyse båndet ved horisonten ligger bak det vi ser på, så kroppen står mørk mot det */
  const lv = (c, t, sd, rig) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd });
  /* ladningen: fronten langs kroppen (fra halespissen, z = −11,5, til brystet og hodet) i tre trinn */
  const frontZ = t => t < Q.LAD[0] ? -13 : t < Q.LAD[1] ? mix(-13, -4.5, sm5((t - Q.LAD[0]) / 1.5)) : t < Q.LAD[2] ? mix(-4.5, 1.2, sm5((t - Q.LAD[1]) / 1.5)) : mix(1.2, 9, sm5((t - Q.LAD[2]) / 1.3));
  const ZF6 = FF[6].z;   /* der høyre forfot lander på 6,75 */
  /* FARGEN FØLGER TIDEN (runde 4): colS = verdens egen farge (stålgrå når tiden står, den klare, blå natta når han spoler, en flom av blått i brølet som renner ut når
     tiden stopper, og et pust av farge for hvert hakk i uret), colD = hvor blått lyset hans er på steinen (blekt i ro, blått i hvert slag av diamanten) */
  const tkP = t => t >= Q.TK ? Math.exp(-((t - Q.TK) % 4) / 0.45) : 0;
  const colS = t => { const s = t - Q.STAMP; return t < 14.1 ? 0.3 : t < Q.STAMP ? mix(0.3, 0.05, sm5((t - 14.1) / 1.3)) : t < Q.DARK ? mix(0.05, 0.85, sm5(s / 2.6)) - 0.25 * sm5((t - Q.LAD[0]) / 4) : t < Q.ROAR ? mix(0.6, 0.3, sm5((t - Q.DARK) / 3)) : 1.15 * (1 - sm5((t - Q.FRZ + 0.3) / 0.4)) + 0.2 * tkP(t); };
  const colD = (t, di) => t < Q.STAMP ? 0.2 + 0.5 * c01((di - 0.42) / 0.5) : t < Q.LAD[0] ? 0.5 + 0.5 * Math.exp(-(t - Q.STAMP) / 1.2) : t < Q.ROAR ? 0.55 + 0.4 * sm5((t - Q.LAD[0]) / 4) : t < Q.FRZ - 0.3 ? 1 : mix(1, 0.2, sm5((t - Q.FRZ + 0.3) / 0.5)) + 0.5 * tkP(t);
  /* sporene etter potene: de åtte siste, og i spolingen fylles de igjen ett for ett bakover langs veien han gikk (det siste først) */
  const printsAt = (S, t) => { const A = S.uFp.value; let n = 0; if (t < Q.ROAR && !ALT('farge')) for (let k = FF.length - 1; k >= 0 && n < 8; k--) { const e = FF[k]; if (t < e.t) continue; const kk = sm3((t - e.t) / 0.08) * (t < Q.STAMP ? 1 : 1 - sm3((t - Q.STAMP - 0.5 - (14 - k) * 0.22) / 0.35)); if (kk > 0.01) A[n++].set(e.x, e.z, e.fore ? 1.25 : 1.05, 0.9 * kk); }
    for (; n < 8; n++) A[n].set(0, 0, 1, 0); };
  const SH = { nave: t => { const u = t / 4.75; return [45 - 1.5 * u, -1.45, 4 + 1.2 * u, 0, 6.9, -10 + 1.6 * u, 27]; },   /* profilen: han går bak søyleraden, og søyla nærmest vokser for hvert steg */
    foot: t => [-3.4, 0.55, ZF6 + 6, -1.7, 2.4, ZF6 - 1, 50],   /* forfra og lavt: høyre forfot lander ved en falt trommel (målestokken), og ringen kommer mot oss i gulvet */
    pass: t => { const u = (t - 8.73) / 4; return [-9.2, 1.05, 8.2, -0.8, 6.0 + 0.7 * u, -4.5, 52]; },
    eye: t => { const e = sm5((t - 14.0) / 1.6); return [2.8, -1.3, 16.5, 0.4, 8.6 - 0.9 * e, 3.4, 36]; },
    wide: t => { const u = sm5((t - Q.STAMP - 0.6) / 3.4); return [-8.5 + 1.2 * u, -1.2 + 0.5 * u, 28 - 1.5 * u, 0.8, 6.9, 0, 44]; },
    temple: t => { const u = (t - Q.WAVE) / 4; return ALT('kam') ? [-2.6 + 0.6 * u, -1.5 + 1.6 * u, 55 - 3 * u, 0, 7.5 + 0.6 * u, 0, 52] : [-3.4 + 1.6 * u, -2.25 + 1.0 * u, 51 - 13 * sm3(u * 0.92 + 0.04), 0, 6.6 + 1.3 * u, 0, 50]; },   /* runde 4: lavt i skipet, og kameraet kjører med bølgen mot ham mens søylene reiser seg foran oss */   /* nede i skipet: søylegangen reiser seg rundt oss, og stjernesporene går i buer over ham */
    track: t => { const u = (t - Q.LAD[0]) / 4; return [-11.5 + 2.4 * u, 4.2 + 0.7 * u, 13.5 + 1.6 * u, 0.6, 7.7, -2.2, 48]; },   /* ladningen kommer mot oss langs kroppen, fra halen til brystet, med stjernesporene bak ham */
    roar: t => { const u = sm5((t - Q.DARK) / 2.85); return [16 + 3 * u, 2.2, 12.5 + 3 * u, 0, 7.3 + 0.7 * u, 0.6, 47]; },
    blast: t => ALT('kam') ? [-7.5, 1.5, 25, 0.4, 7.2, -2.5, 52] : [-7.5, 0.7, 26.5, 0.4, 10.6, -2.5, 57],   /* brølet (runde 3): klippet til det vide og lave på slaget, så vi ser hva brølet gjør med verden og himmelen; kameraet står mens det virker */
    vid: t => { const c = SH.blast(t), a = t - Q.ROAR - 0.26, k = a > 0 ? 1.9 * (1 - Math.exp(-a / 0.06)) * Math.exp(-a / 0.55) : 0; c[0] -= 0.26 * k; c[1] += 0.16 * k; c[2] += 0.95 * k; c[4] += 0.5 * k; if (t >= VID) { const u = (t - VID) / 1.5; c[0] += 1.9 * u; c[1] += 0.25 * u; c[2] -= 1.3 * u; } return c; },   /* runde 5: det samme vide bildet, men kuppelen dytter kameraet bakover når den når det (32,99), og det glir tilbake. Når tiden står (fra VID), går bare kameraet: sidelengs forbi hellene som henger foran linsa, så vi ser at de henger */
    kjeft: t => { const u = 1 - Math.pow(1 - c01((t - KJ) / 0.85), 2); return [-7.1 + 0.6 * u, 1.2 + 0.3 * u, 14.8 - 1.0 * u, 0.45 - 0.2 * u, 7.95 + 0.25 * u, 3.8, 35]; },   /* tett på og nedenfra, fra den samme siden: halsen tårner, og søyla han brøler mot, knuses rett foran kjeven. Kameraet presser seg fram mens han brøler, og stopper når tiden stopper */
    glide: t => { const u = (t - Q.TK) / 4; return ALT('kam') ? [-10.5 + 2.2 * u, 1.6 + 0.5 * u, 15.5 - 3 * u, 0.2, 9.2, 3.4, 37] : [-13.6 + 4.3 * u, 1.4 + 0.6 * u, 16.2 - 0.6 * u, 0.2 + 0.3 * u, 8.9 - 0.4 * u, 3.4, 38]; },   /* runde 4: en bue sidelengs gjennom det som henger (frosset tid trenger et kamera som går, og noe nær linsa), ikke rett mot ham */
    name: t => { const u = c01((t - Q.NAME) / 24); return [8.6 - 0.4 * u, -2.0, 25.5 - 0.6 * u, 0, 7.2, 0, 42]; } };
  /* Lydsengen (verdens lyder: vinden, stegene, stampet, spolingen, kuppelen, sprekkene og tordenen) ligger i pakken (work/raids3d/dialga/lyd/bed.py). Uten den går plassholderne (CUES). */
  const BED = 'sfx/natur/dialga_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const shot = (S, name, sd, t, rig) => { const d = G3D.dp483; setC(S, d ? d.slice(0, 7) : lv(SH[name](t), t, sd, rig), t); };
  const vidS = (S, t) => { shot(S, NB5() ? 'vid' : 'blast', 23, t); S.post.vig = 0.42; S.post.sh = X.hk(S, t, Q.ROAR, 1.3, NB5() ? 2.5 : 1.9, 'b', [0, 5, 2]);
        const cp = K.camPos(), ab = BA(t), dc = Math.hypot(cp.x - BC[0], cp.z - BC[2]), k = Math.exp(-Math.pow((ringR(ab) - dc) / 2.4, 2)), kd = domeK(ab) * Math.exp(-Math.pow((domeR(ab) - Math.hypot(dc, cp.y)) / 3, 2)); S.post.fl = max(0.12 * k, 0.07 * kd); S.post.flc = '#7fa8e0'; };
  G3D.def('c3:483', { get live() { return !!G3D.dp483; }, len: Q.LEN, hold: 1, R: Q.ROAR, at: 0, fig: 2, models: ['dialga'], edge: null, env: ENV,
    mus: { song: 'Lake Caverns', get bed() { return iPakken(BED) ? BED : ''; }, auto: 64.75, bar: [16.75, 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 0.32 } },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(S, K, T); return S; },
    act(S, t, o) { pose(S, t); const a = t >= Q.ROAR ? BA(t) : 0, di = dia(t), dk = sm5((t - Q.DARK) / 3.4) * (t < Q.ROAR ? 1 : 0), rw = rateR(t), s = t - Q.STAMP, cl = t >= Q.ROAR ? sm5(a / 0.6) : 0, bf = t >= Q.ROAR ? boltF(0, a) + boltF(1, a) + boltF(2, a) : 0;
      /* spolingen tar uværet bort (snøen stiger og tynnes ut, skydekket åpner seg fra senit, stjernene trekker spor), og brølet slår alt tilbake på et øyeblikk */
      const sa = t < Q.STAMP ? 1 : t < Q.ROAR ? 1 - sm5((s - 1.6) / 5) : sm5(a / 0.22), nly = !ALT('lyn'), ir = t < Q.ROAR ? 1.85 * sm5((s - 0.5) / 7.2) - 0.85 * vxH(t) : mix(1.0, nly ? 0.6 : 0.38, cl);
      world(S, t, { w: W(t), ws: WS(t), wk: WK(t), rs: rateS(t), a, di, dr: diaR(t), amb: 1 - 0.5 * dk - (t < Q.ROAR ? 0.12 * sm5((s - 2) / 5) : 0) + (t >= Q.ROAR ? 0.5 * Math.exp(-(t - Q.ROAR) / 0.6) : 0) + 0.12 * bf, sky: 1 - 0.5 * dk, sa,
        snow: t < Q.STAMP ? (ALT('farge') ? 0.46 : 0.36) : t < Q.ROAR ? mix(ALT('farge') ? 0.46 : 0.36, 0.2, sm5((s - 1) / 7)) : mix(0.2, 0.46, sm5(a / 0.5)), fog: t < Q.STAMP ? 1 : t < Q.ROAR ? 1 - 0.45 * sm5((s - 1.5) / 6) : mix(0.55, 1, cl),
        ir, irk: t < Q.STAMP ? 0 : sm5(s / 1.2), srot: 0.012 * -IR(t) + (nly ? 0.33 : 0.036) * IB(t), slen: t < Q.ROAR ? -0.036 * rw : nly ? 0.2 * sm5(a / 0.35) : 0.3 * (1 - cl),   /* runde 4: stjernesporene snurrer opp i brølet og blir stående */ sk: t < Q.STAMP ? 0 : (0.75 + 0.5 * c01(rw / 6)) * sm5((s - 1.2) / 3.5),
        rgl: 0.3 + 0.45 * Math.exp(-max(0, t - Q.ROAR) / 0.4), rise: t < Q.ROAR ? sm5((s - 0.25) / 1.2) * (1 - sm5((s - 4.6) / 3.2)) : 0, wr: 0.55 * IR(t), cs: colS(t), cd: colD(t, di), jg: ALT('stein') ? 0 : t < Q.ROAR ? 0.8 * sm5((t - Q.DARK - 0.4) / 2.9) : 1.5 * Math.exp(-(t - Q.ROAR) / 0.22) });
      printsAt(S, t); S.uDrK.value = ALT('farge') ? 0 : 0.62 * sa; breathAt(S, t);
      FN.forEach((f, i) => { const q = S.ft[f]; S.P.u.uFt.value[i].set(q.x, q.z, 1.7, 0.55 * c01(1 - q.w / 1.4)); });
      figLook(S, t, { di, line: t < Q.STAMP ? 0.16 + 0.2 * (di - 0.42) : t < Q.ROAR ? 0.4 + 0.35 * sm5((t - Q.LAD[0]) / 4) + 0.3 * hit(t, Q.STAMP, 1.5) : 0.7 + 0.4 * Math.exp(-(t - Q.ROAR) / 0.8), fr: frontZ(t), fb: t < Q.LAD[0] ? 1 : 0.3, fp: t < Q.LAD[0] || t > Q.ROAR ? 0 : 0.6,
        eye: t < Q.EYE ? 0 : t < Q.ROAR - 0.03 ? 1 : 2, ek: t < Q.ROAR ? max(hit(t, Q.EYE, 1.4), hit(t, Q.DARK, 1.2)) : 1, body: 1 - 0.45 * dk }); if (G3D.dq483) G3D.dq483(S, K, t); },   /* dq483: prøvekrok; gjør ingenting i appen */
    shots: [[0, (S, u, a, t) => { shot(S, 'nave', 3, t); S.post.fade = 1 - sm5(t / 0.6); S.post.vig = 0.5; }],
      [4.73, (S, u, a, t) => { shot(S, 'foot', 5, t); S.post.vig = 0.55; S.post.sh = X.hk(S, t, TKA[6], 0.3, 0.5, 'f', [FF[6].x, 0, FF[6].z]); }],
      [8.73, (S, u, a, t) => { shot(S, 'pass', 7, t); S.post.vig = 0.5; S.post.sh = X.hk(S, t, TKA[10], 0.3, 0.3, 'f', [FF[10].x, 0, FF[10].z]) + X.hk(S, t, TKA[12], 0.3, 0.4, 'f', [FF[12].x, 0, FF[12].z]); }],
      [12.73, (S, u, a, t) => { shot(S, 'eye', 9, t); S.post.vig = 0.55; S.post.sh = X.hk(S, t, TKA[14], 0.3, 0.3, 'f', [FF[14].x, 0, FF[14].z]); }],
      [Q.TOP, (S, u, a, t) => { shot(S, 'wide', 11, t); S.post.vig = 0.45; S.post.sh = X.hk(S, t, Q.STAMP, 0.5, 1.0, 'f', SPOS); }],
      [Q.WAVE, (S, u, a, t) => { shot(S, 'temple', 13, t, 'kran'); S.post.vig = 0.45; }],
      [Q.LAD[0], (S, u, a, t) => { shot(S, 'track', 15, t, 'kran'); S.post.vig = 0.5; }],
      [Q.DARK, (S, u, a, t) => { shot(S, 'roar', 17, t); S.post.vig = 0.5; }],
      [Q.ROAR, (S, u, a, t) => vidS(S, t)],
      [KJ, (S, u, a, t) => { if (!NB5()) return vidS(S, t); shot(S, 'kjeft', 29, t); S.post.vig = 0.5; S.post.sh = X.hk(S, t, KJ, 0.9, 2.1 * (1 - sm5((t - Q.FRZ + 0.25) / 0.35)), 'b', [0, 8.5, 5]); }],   /* bildet rister med brølet, og står dødt stille i det tiden stopper */
      [VID, (S, u, a, t) => vidS(S, t)],
      [Q.TK, (S, u, a, t) => { shot(S, 'glide', 19, t, 'kran'); S.post.vig = 0.5; }],
      [Q.NAME, (S, u, a, t) => { shot(S, 'name', 21, t); S.post.vig = 0.5; }]] });

  /* ---------- Lydene: plassholdere av pakkens egne, med dyp bass fra tonegeneratoren (søkeordene til de riktige står i work/raids3d/dialga/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.dgvind = () => { pks('Icy Wind', 0.1, { rate: 0.5, len: 7, fade: 4 }); pks('Blizzard', 0.12, { rate: 0.5, len: 14, fade: 6 }); return [8]; };
  /* fotslaget: sekundet. Bass og et kort dunk, med urets tikk på toppen; forbeina tyngst */
  X.snd.dgsteg = k => { pks('Stomp', k ? 0.3 : 0.2, { rate: 0.5, len: 0.9, fade: 0.7 }); if (hasT()) { tone(k ? 46 : 54, 0, 0.75, k ? 0.2 : 0.13, 'sine', 28); tone(k ? 1250 : 1480, 0, 0.05, k ? 0.011 : 0.007, 'triangle', 900); noise(0, 0.16, 0.04, 320, 60); } return [k ? 26 : 14]; };
  X.snd.dgdokk = k => { if (hasT()) { tone(118 - 8 * (k || 0), 0.0, 0.16, 0.05, 'triangle', 70); noise(0, 0.07, 0.035, 1100, 240); } return [8]; };
  X.snd.dgoye = () => { pks('Mean Look', 0.16, { rate: 0.6, len: 1.6, fade: 1.2 }); if (hasT()) tone(48, 0, 1.6, 0.09, 'sine', 40); return [30, 40, 30]; };
  X.snd.dgloft = () => { pks('Iron Defense', 0.14, { rate: 0.5, len: 1.4, fade: 1 }); if (hasT()) tone(70, 0, 1.2, 0.05, 'sine', 96); return [14]; };
  X.snd.dgstamp = () => { pks('Stomp', 0.6, { rate: 0.5, len: 1.6, fade: 1.2 }); pks('Bulldoze', 0.42, { rate: 0.6, len: 2.6, fade: 2 }); if (hasT()) { tone(44, 0, 1.7, 0.3, 'sine', 24); noise(0, 0.5, 0.1, 700, 80); } return [240, 30, 140]; };
  X.snd.dgspol = () => { pks('Cosmic Power', 0.2, { rate: 0.7, len: 6, fade: 4.5 }); pks('Whirlwind', 0.2, { rate: 0.45, len: 7, fade: 5 }); if (hasT()) tone(60, 0.2, 6.5, 0.07, 'sine', 150); return [30, 30, 30, 30, 30]; };
  X.snd.dgreis = () => { pks('Rock Slide', 0.2, { rate: 0.5, len: 4.5, fade: 3.5 }); return [20, 40, 20, 40, 20]; };
  X.snd.dglad = k => { pks('Charge', 0.16 + 0.07 * (k || 0), { rate: 0.5 + 0.08 * (k || 0), len: 2.2, fade: 1.6 }); if (hasT()) tone(52 + 14 * (k || 0), 0, 1.8, 0.1 + 0.03 * (k || 0), 'sine', 60 + 20 * (k || 0)); return [20 + 14 * (k || 0), 30, 20 + 14 * (k || 0)]; };
  X.snd.dgsug = () => { pks('Cosmic Power', 0.24, { rate: 0.5, len: 3.6, fade: 0.25 }); if (hasT()) tone(34, 0, 3.5, 0.16, 'sine', 68); return [10, 20, 14, 20, 20, 20, 30, 20, 40]; };
  /* brølet: filmens sterkeste lyd, og den dypeste. Forbeina slår ned i det samme (bassen fra stampet ligger under), og suben bærer hele brølet */
  X.snd.dgbrol = () => { pks('Roar of Time', 0.75, { rate: 0.62, len: 5.2, fade: 3 }); pks('Hyper Voice', 0.3, { rate: 0.45, len: 3.6, fade: 2.4 }); pks('Bulldoze', 0.46, { rate: 0.55, len: 3, fade: 2.4 }); if (hasT()) { tone(38, 0, 3.4, 0.46, 'sine', 24); tone(48, 0, 2.0, 0.34, 'sine', 27); tone(76, 0, 2.2, 0.14, 'triangle', 52); noise(0, 1.1, 0.14, 900, 70); } return [300, 40, 300, 40, 200]; };
  X.snd.dgstein = () => { pks('Rock Slide', 0.36, { rate: 0.55, len: 1.5, fade: 0.2 }); return [40, 20, 40]; };
  X.snd.dgstopp = () => { pks('Trick Room', 0.26, { rate: 0.5, len: 2.2, fade: 1.6 }); if (hasT()) tone(180, 0, 0.9, 0.06, 'sine', 30); return [60]; };
  /* runde 3: kuppelen som slår ut (dypt smell under brølet), tordenen etter lynene (kommer etter synet: de er langt unna), og sprekkene i himmelen (sprøtt, som is) */
  X.snd.dgkuppel = () => { pks('Explosion', 0.3, { rate: 0.45, len: 2.6, fade: 2 }); if (hasT()) tone(31, 0, 1.9, 0.26, 'sine', 22); return [200, 40, 120]; };
  X.snd.dgtord = k => { pks('Thunder', 0.12 + 0.08 * (k || 0), { rate: 0.5, len: 3.2, fade: 2.6 }); if (hasT()) tone(40, 0, 2.4, 0.06 + 0.06 * (k || 0), 'sine', 28); return [30, 30, 50]; };
  X.snd.dgsprekk = () => { pks('Sheer Cold', 0.18, { rate: 0.7, len: 2.2, fade: 1.6 }); pks('Ice Shard', 0.12, { rate: 0.55, len: 1, fade: 0.6 }); return [20, 20, 40]; };
  /* med sengen: brølets lag av pakken (sub og kropp ligger i sengen; urets slag også, tårnuret) */
  X.snd.dgbrolp = () => { pks('Roar of Time', 0.75, { rate: 0.62, len: 5.2, fade: 3 }); pks('Hyper Voice', 0.3, { rate: 0.45, len: 3.6, fade: 2.4 }); return [300, 40, 300, 40, 200]; };
  /* runde 5: brølet tett på (nærbildet, 33,75): et nytt støt av det samme brølet, dypere og mørkere, med sub under, så det kjennes når vi er rett foran kjeven. Ute før tiden stopper. */
  X.snd.dgrop = () => { pks('Roar of Time', 0.34, { off: 0.35, rate: 0.5, len: 0.85, fade: 0.5 }); pks('Bulldoze', 0.26, { rate: 0.5, len: 0.8, fade: 0.55 }); if (hasT()) { tone(50, 0, 0.85, 0.2, 'sine', 30); tone(112, 0, 0.75, 0.09, 'triangle', 66); } return [200, 30, 240, 30, 160]; };
  X.snd.dgtikk = k => { if (hasT()) { tone(k ? 62 : 74, 0, 0.5, k ? 0.07 : 0.035, 'sine', 40); tone(k ? 1250 : 1480, 0, 0.05, k ? 0.012 : 0.007, 'triangle', 900); } return [k ? 22 : 9]; };
  X.sfx.push('Icy Wind', 'Mean Look', 'Blizzard', 'Whirlwind', 'Iron Defense', 'Stomp', 'Bulldoze', 'Charge', 'Cosmic Power', 'Roar of Time', 'Hyper Voice', 'Rock Slide', 'Trick Room', 'Explosion', 'Thunder', 'Sheer Cold', 'Ice Shard');
  const CUES = [[0.05 - LEAD, 'dgvind']].concat(FF.map(e => [e.t, 'dgsteg', e.fore ? 1 : 0]), Object.keys(TDK).map((k, i) => [TDK[k] + 0.03 + TFL, 'dgdokk', i % 3]),
    [[Q.EYE, 'dgoye'], [Q.EYE + 0.12, 'dgloft'], [Q.TOP, 'dgtikk', 0], [Q.STAMP, 'dgstamp'], [Q.STAMP + 0.5, 'dgspol'], [Q.STAMP + 0.9, 'dgreis'], [Q.LAD[0], 'dglad', 0], [Q.LAD[1], 'dglad', 1], [Q.LAD[2], 'dglad', 2], [Q.DARK + 0.5, 'dgsug'],
      [31.6 - LEAD, 'dgtord', 0], [Q.ROAR, 'dgbrol'], [Q.ROAR, 'cry'], [Q.ROAR + 0.03, 'dgkuppel'], [Q.ROAR + 0.25, 'dgstein'], [Q.ROAR + 0.4, 'dgsprekk'], [Q.ROAR + 0.8, 'dgtord', 1], [Q.FRZ - 0.4, 'dgstopp'], [Q.TK, 'dgtikk', 1], [Q.NAME, 'dgtikk', 1]]).map(c => [c[0] + LEAD].concat(c.slice(1))).sort((a, b) => a[0] - b[0]);   /* lydene på slagene selv (bildet ligger LEAD foran) */

  const EXP = 1.7;   /* eksponeringen: verden er bygget mørk, og løftes til forbildenes nivå (13–30 % snittlys, under 2 % lyst) */
  const SKIN = { bg: '#050912', top: '#8fc0ff', bot: '#1c3a6e', cap: '#a8c8f0', grad: ['#f4f8ff', '#9cc4ff', '#3f74d8'], lv: '#dce8ff', ink: [3, 7, 16] };
  /* skiltet: en urskive langs kanten, der ett merke lyser og rykker ett hakk i sekundet */
  const deco = (x, a, w) => { const n = floor(a + 0.25); for (let i = 0; i < 32; i++) { const xx = 4 + i * 8; if (xx > w) break; x.fillStyle = i % 4 ? 'rgba(143,192,255,.28)' : 'rgba(143,192,255,.6)'; x.fillRect(xx, 143, 1, i % 4 ? 2 : 4); if (i === n % 32) { x.fillStyle = '#eaf3ff'; x.fillRect(xx, 143, 1, 5); } } };
  const CUESB = [[Q.ROAR, 'dgbrolp'], [Q.ROAR, 'cry'], [Q.FRZ - 0.4, 'dgstopp']].map(c => [c[0] + LEAD].concat(c.slice(1))).sort((a, b) => a[0] - b[0]);
  const med5 = L => L.concat([[KJ + LEAD, 'dgrop']]).sort((a, b) => a[0] - b[0]), CUES5 = med5(CUES), CUESB5 = med5(CUESB);
  const REG = { spid: 483, skin: SKIN, get cues() { const n = NB5(); return iPakken(BED) ? (n ? CUESB5 : CUESB) : n ? CUES5 : CUES; },
    look(S, t, P, q) { const di = dia(t), pre = t < Q.ROAR ? sm5((t - Q.ROAR + 0.5) / 0.4) : 0, ex = G3D.dp483 && G3D.dp483[7];
      P.bloom = 0.34 + 0.1 * min(di, 3); P.bloomT = 0.6; P.vig = q.vig == null ? 0.5 : q.vig; P.vigc = '#010205'; P.grain = 0; P.grade = { tint: ALT('farge') ? '#eef3ff' : '#f2f4f9', sat: ALT('farge') ? 1.06 : 1.02, con: 1.05, exp: ex || EXP * (1 - 0.4 * pre + (t >= Q.ROAR ? 0.25 * Math.exp(-(t - Q.ROAR) / 0.4) : 0)) }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Dialga', skin: SKIN, deco })),
    fx(S, t, P, q) { const cp = K.camPos(), d = S.dia, di = dia(t), front = cp.z - d.z > 2 && abs(cp.x - d.x) < (cp.z - d.z) * 2.2, dd = max(2, Math.hypot(cp.x - d.x, cp.y - d.y, cp.z - d.z)), px = 384 / (2 * dd * Math.tan((S.fov || 40) * RAD / 2));
      /* diamanten: en liten, tett kjerne og en bred, svak glød (lyset er lite, fargen fyller) */
      /* det som henger mellom kameraet og et punkt (steinen i brystet, øyet): glimtene tegnes i 2D oppå bildet, så de tones bort når en del eller en gulvbit er i veien */
      const clearTo = q => { if (!S.nw) return 1; let dm = 9; const cx = cp.x, cy = cp.y, cz = cp.z, ex = q.x - cx, ey = q.y - cy, ez = q.z - cz, el = ex * ex + ey * ey + ez * ez, tst = (x, y, z, r) => { const k = c01(((x - cx) * ex + (y - cy) * ey + (z - cz) * ez) / el); if (k > 0.97 || k < 0.03) return; dm = min(dm, Math.hypot(cx + ex * k - x, cy + ey * k - y, cz + ez * k - z) - r); };
        for (const o of S.PL) { if (o.cull) continue; const b = max(0, ageI(o.dist, S.su, S.tk) - o.dl); tst(o.p[0] + o.vN[0] * b, o.p[1] + o.vN[1] * b - 0.5 * GRAV * b * b, o.p[2] + o.vN[2] * b, 1.5 + 0.9 * min(b, 1.5)); }
        for (const o of S.RB) { if (o.cull) continue; const a = S.rbAt(o, S.tk); tst(a[0], a[1], a[2], 2.6 * o.rad + 0.15); } return sm3(dm / 0.7); };
      const gk = front && !ALT('dia') ? clearTo(S.gem || d) : 1;
      if (front && !ALT('dia')) { /* runde 4: ingen kule. Lyset er fasettene selv (figLook), et lite, tett lys i steinen, og glimt: tynne streker ut fra den, lengst vannrett,
           som dreier litt med blikket og vokser med ladningen. Rundt står bare et svakt skjær av artens farge. */
        const gp = S.gem || d, p = K.proj(gp.x, gp.y, gp.z); if (p.z < 1) { const k = min(di, 3.2), g = C.g, a0 = 0.22 * Math.atan2(cp.x - d.x, cp.z - d.z) + 0.05 * sin(t * 0.7), L = min(150, max(9, px * (0.7 + 0.75 * k))), hold = t >= Q.DARK && t < Q.ROAR ? 1 + 0.5 * sm5((t - Q.DARK) / 3.3) : 1;
          g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
          for (const [da, kl, kw, ka] of [[0, 1, 1.5, 0.62], [PI / 2, 0.5, 1.2, 0.5], [PI / 4, 0.3, 1, 0.32], [-PI / 4, 0.3, 1, 0.32]]) { const an = a0 + da, dx = cos(an) * L * kl * hold, dy = sin(an) * L * kl * hold, gr = g.createLinearGradient(p.x - dx, p.y - dy, p.x + dx, p.y + dy), al = min(1, ka * (0.45 + 0.3 * k)) * gk;
            gr.addColorStop(0, 'rgba(110,180,255,0)'); gr.addColorStop(0.42, 'rgba(150,205,255,' + (al * 0.45).toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(235,246,255,' + al.toFixed(3) + ')'); gr.addColorStop(0.58, 'rgba(150,205,255,' + (al * 0.45).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(110,180,255,0)');
            g.strokeStyle = gr; g.lineWidth = kw; g.beginPath(); g.moveTo(p.x - dx, p.y - dy); g.lineTo(p.x + dx, p.y + dy); g.stroke(); }
          g.restore();
          } }
      if (front && ALT('dia')) { const p = K.proj(d.x, d.y, d.z + 0.5); if (p.z < 1) { const k = min(di, 3.2), sh = t >= Q.DARK && t < Q.ROAR ? 1 - 0.6 * sm5((t - Q.DARK) / 3.3) : 1; C.blob(p.x, p.y, max(3, 0.5 * px) * (0.8 + 0.25 * k), '#cfe6ff', 0.3 + 0.14 * k, 1); C.blob(p.x, p.y, max(8, 2.6 * px) * sh * (0.7 + 0.3 * k), '#3f93ff', 0.16 + 0.1 * k, 1);
          if (t >= Q.ROAR && t < Q.ROAR + 0.9) { const a = t - Q.ROAR, kk = 1 - a / 0.9; C.blob(p.x, p.y, 60 + 380 * a, '#5aa4ff', 0.42 * kk * kk, 1); } } }
      /* brølet (runde 3): fargene splittes et øyeblikk på slaget, og lyset fra diamanten slår ut i stråler gjennom snøen og steinene (fra slaget og jevnt ned) */
      if (t >= Q.ROAR && t < Q.ROAR + 0.45) { const k = 1 - (t - Q.ROAR) / 0.45; P.rgb = 2.4 * k * k; }
      if (t >= Q.ROAR && t < Q.ROAR + 2.4) { const p = K.proj(d.x, d.y, d.z + 0.5); if (p.z < 1 && p.x > -60 && p.x < 572 && p.y > -60 && p.y < 444) P.rays = { x: p.x, y: p.y, a: 0.45 * Math.exp(-(t - Q.ROAR) / 0.4), len: 0.92 }; }
      /* øyet: et lite rødt lys når han ser oss */
      if (t >= Q.EYE) { const e = S.eyeP, p = K.proj(e.x, e.y, e.z); if (p.z < 1 && cp.x > -2 && cp.z > e.z) { const de = max(2, Math.hypot(cp.x - e.x, cp.y - e.y, cp.z - e.z)), pe = 384 / (2 * de * Math.tan((S.fov || 40) * RAD / 2)), k = 0.45 + 0.55 * max(hit(t, Q.EYE, 1.4), hit(t, Q.DARK, 1.2)) + (t >= Q.ROAR ? 0.4 : 0); if (ALT('dia')) C.blob(p.x, p.y, max(2, 0.5 * pe), '#ff5a3c', 0.5 * k, 1); else C.blob(p.x, p.y, max(1.5, 0.17 * pe), '#ff6a48', 0.42 * k * clearTo(e), 1); } }   /* runde 4: et lite, rolig lys i øyet, aldri en maske over hodet */
      /* lufta som slår ut: ringer som bøyer bildet (stampet, og brølet som er helt fra første bilde) */
      { const sk = P.shock || (P.shock = []); for (const e of [[Q.STAMP, [SPOS[0], 0.2, SPOS[2]], 420, 15, 0.65], [Q.ROAR, [BC[0], 1, BC[2] + 2], 900, 30, 0.9], [Q.ROAR + 0.12, [BC[0], 1, BC[2] + 2], 620, 18, 0.9], [Q.ROAR + 0.3, [BC[0], 6, BC[2]], 1300, 24, 1.1]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4 || (e[0] >= Q.ROAR && t >= KJ && NB5())) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 10 + a * e[2], w: 26 + 50 * a, a: e[3] * (1 - a / e[4]) }); }
        /* runde 5: i nærbildet synes brølet i lufta: trykkbølger som går ut fra kjeven, én for hvert støt, til tiden stopper */
        if (NB5() && t >= KJ && t < VID && S.nose) { const m = K.proj(S.nose.x, S.nose.y, S.nose.z), b = t - KJ; if (m.z < 1) { for (let i = 0; i < 4; i++) { const a = b + 0.1 - 0.2 * i; if (a < 0 || a > 0.6) continue; sk.push({ x: m.x, y: m.y, r: 14 + 640 * a, w: 26 + 70 * a, a: 22 * Math.pow(1 - a / 0.6, 1.2) }); }
            P.bulge = { x: m.x, y: m.y, r: 200, a: 0.12 * Math.exp(-b / 0.12) }; P.rgb = 1.1 * Math.exp(-b / 0.16); } } } } };

  /* ---------- De gamle utgavene bak nøklene: G3D.alt[483] = 'v1' spiller v1 «Sekundet» (c3/483v1.js) og 'r2' runde 2 «Om igjen» (c3/483r2.js) i stedet; filene hentes
     bare da. De finnes også alene som 'c3:v1_483' og 'c3:r2_483'. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f483 = X.f483 || {}; X.r483 = (ver, d) => { X.f483[ver] = grab('c3:' + ver + '_483', d); };
  const altV = () => { const a = String((G3D.alt && G3D.alt[483]) || ''), m = /(^|[^a-z0-9])(v1|r2|r3)([^a-z0-9]|$)/.exec(a); return m ? m[2] : ''; }, altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f483[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '483' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 483' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:483', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_483')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f483[v]; return A && G3D.isReady('c3:' + v + '_483') ? A.draw(t, P, cur) : draw0(t, P, cur); }; }

  /* ---------- Arenaen i kampen ('c3:483a'): det frosne brølet. Alteret i mørket slik filmen sluttet: søylenes tromler og gulvbitene henger i lufta til sidene, midt
     i fallet, snøveggen står rundt, skydekket har et hull over ham med stjerner i, og sekundet står og slår: hvert sekund rykker verden ett hakk fram, og neste sekund
     ett hakk tilbake, mens diamanten slår. Han er Gen 5-bildet lyst av stedet, midt mellom søyleradene med åpen himmel bak seg. Din Pokémon står på en søylestubbe i
     skipet. Når stedet slår til, går tiden ett stort hakk; i raseriet trekkes brølet tilbake mot ham (delene vender hjem), og lyset vokser. Uten 3D: et enkelt bilde. ---------- */
  const AH = [1.5, 0, -1], ACB = [-2.5, 8.6, 47, 2, 6.2, 0, 40];   /* runde 3 (Jazz 8.12: «Pass på at Dialga faktisk står på bakken i arenaen»): kameraet står høyere, så alteret er et gulv han står på, og ikke en kant */
  if (typeof ARENA !== 'undefined') ARENA.def(483, { yh: 198, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#070a12'); gr.addColorStop(0.75, '#141c2c'); gr.addColorStop(1, '#2b3a54'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      const gf = g.createLinearGradient(0, 198, 0, 384); gf.addColorStop(0, '#1a2233'); gf.addColorStop(1, '#0a0e17'); g.fillStyle = gf; g.fillRect(0, 198, 512, 186);
      for (const q of [[120, 214, 20, 150], [236, 206, 15, 96], [470, 210, 22, 170]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#1b2334'); gp.addColorStop(1, '#0b0f18'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); }
      C.blob(377, 150, 60, '#3f93ff', 0.3 + 0.1 * sin(TAU * S.t), 1); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Roar of Time']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(483, { home: AH, foe: [377, 195.5], me: [190, 372], models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACB[6], cp: ACB.slice(0, 3), kq: 0.08, tg: ACB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.dia = new T.Vector3(AH[0], 5.9, AH[2] + 3); S.steps.visible = false; S.dust.visible = false; S.isA = 1; return S; },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: en søylestubbe i skipet (eller en plint, hvis den står på alteret) */
      const P = S.P, alt = m.z < SP.PZ1 && abs(m.x) < SP.PX, y0 = alt ? 0 : SP.NAVE, h = 0.42 - y0, d = new T.Mesh(P.geo.cyl, P.mat.col); d.scale.set(SP.DR * 1.3, h, SP.DR * 1.3); d.position.set(m.x, y0 + h / 2, m.z); d.rotation.y = 0.7; d.frustumCulled = false; S.scene.add(d);
      const b = new T.Mesh(P.geo.box, P.mat.block); b.scale.set(3.6, 0.7, 3.6); b.position.set(m.x, y0 + 0.35, m.z); b.rotation.y = 0.2; b.frustumCulled = false; S.scene.add(b); S.meG = [m.x, 0, m.z];
      /* det som ville hengt rett bak ham eller foran din Pokémon, tas bort (ingenting står bak spriten og konkurrerer med den) */
      K.cam(S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv); const hid = (p, v, dl, r) => { for (const b2 of [AF - 0.55, AF - 0.3, AF, AF + 0.35]) { const bb = max(0, b2 - dl), q = K.proj(p[0] + v[0] * bb, p[1] + v[1] * bb - 0.5 * GRAV * bb * bb, p[2] + v[2] * bb); if (q.z < 1 && ((q.x > 280 - r && q.x < 474 + r && q.y > -10 && q.y < 222 + r) || (q.x > 96 - r && q.x < 284 + r && q.y > 214 - r))) return 1; } return 0; };
      for (const c of S.CH) if (hid(c.p, c.v, c.dl, 4)) c.s = [0, 0, 0]; for (const o of S.PL) if (o.dist < 60 && o.dl < AF + 0.3 && hid(o.p, o.v, o.dl, 16)) o.cull = 1; S.wa = -1;
      /* runde 4: det samme for bitene (alderen etter fronten) og gulvbitene; så skrives teksturen på nytt */
      const zone = (q, r) => q.z < 1 && ((q.x > 280 - r && q.x < 474 + r && q.y > -10 && q.y < 222 + r) || (q.x > 96 - r && q.x < 284 + r && q.y > 214 - r));
      for (const o of S.PL) { if (o.cull) continue; for (const tk of [-0.55, -0.3, 0, 0.35]) { const b = max(0, ageI(o.dist, 9, tk) - o.dl); if (zone(K.proj(o.p[0] + o.vN[0] * b, max(SP.NAVE, o.p[1] + o.vN[1] * b - 0.5 * GRAV * b * b), o.p[2] + o.vN[2] * b), 26)) { o.cull = 1; break; } } }
      for (const q of S.RB) { if (q.cull) continue; for (const tk of [-0.55, -0.3, 0, 0.35]) { const a = S.rbAt(q, tk); if (zone(K.proj(a[0], a[1], a[2]), 8) || Math.hypot(a[0] - S.cp[0], a[1] - S.cp[1], a[2] - S.cp[2]) < 5) { q.cull = 1; break; } } }
      S.stFill(); },
    state(S, t, o, st) { const { p2, fT } = st, n = floor(t), fr = t - n, nt = n % 2 ? 1 - lur(fr / LUR) : lur(fr / LUR), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 1.5) : 0, rg = sm5(p2), a = AF - 0.5 * rg + 0.05 * nt + 0.32 * zap;
      world(S, Q.FRZ + 1, { w: WR + a, ws: WS(Q.FRZ) + 0.2 * nt + 1.3 * zap, wk: WK(Q.FRZ) + 0.6 * nt, rs: 0, a, di: 1.25 + 0.4 * Math.exp(-fr / 0.3) + 0.5 * rg + 1.3 * zap, dr: 20, amb: 1, sky: 1, ir: 0.5 + 0.03 * nt, irk: 1, srot: 0.012 * (-IR(Q.DARK) + 3 * a), slen: 0, sk: 0.9, rgl: 0.5 + 0.25 * rg + 0.6 * zap, rk: 2.05, bk: [0, 0, 0], su: 9, tk: a - AF, cs: 0.1 + 0.16 * Math.exp(-fr / 0.35) + 0.9 * zap + 0.3 * rg, cd: 0.25 + 0.3 * Math.exp(-fr / 0.35) + 0.7 * zap + 0.3 * rg });   /* runde 4: arenaen har lyset filmen slutter med: tiden står, verden er stålgrå, og hvert sekund som slår, er et pust av farge */   /* lynene står ikke i arenaen: ingenting bak spriten konkurrerer med den */
      const U = K.U(), cp = S.cp; S.sky.position.set(cp[0], cp[1], cp[2]); for (const q of [S.so, S.sn]) { q[0].u.uCen.value.set(cp[0], cp[1], cp[2]); q[1].u.uCen.value.set(cp[0], SP.NAVE + 0.85, cp[2]); q[1].u.uY0.value = SP.NAVE - 0.05; } U.uRim.value.set(0, 0.4, -1).normalize();
      for (let i = 0; i < 4; i++) S.P.u.uFt.value[i].set(0, 0, 1, 0);
      S.zap = zap; S.rg = rg; S.pu = Math.exp(-fr / 0.3); },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0, pu = S3.pu || 0, fk = As.fk || 1, dx = As.foe[0] - 6 * fk, dy = As.foe[1] - 50 * fk;
      /* diamanten slår i brystet på bildet, og lyser på ham nedenfra og på din Pokémon forfra */
      if (ALT('dia')) { C.blob(dx, dy, 46 * fk, '#3f93ff', 0.16 + 0.14 * pu + 0.2 * zap + 0.12 * rg, 1); C.blob(dx, dy, 13 * fk, '#cfe6ff', 0.2 + 0.25 * pu + 0.3 * zap, 1); }
      else { /* runde 4: ingen kule på bildet heller: glimt som i filmen, som slår med sekundet */ const g = C.g, L = 22 * fk * (0.55 + 0.5 * pu + 0.8 * zap + 0.3 * rg); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (const [da, kl, kw, ka] of [[0, 1, 1.4, 0.6], [PI / 2, 0.5, 1.1, 0.5], [PI / 4, 0.3, 1, 0.3], [-PI / 4, 0.3, 1, 0.3]]) { const ex = cos(da) * L * kl, ey = sin(da) * L * kl, gr = g.createLinearGradient(dx - ex, dy - ey, dx + ex, dy + ey), al = min(1, ka * (0.5 + 0.5 * pu + 0.6 * zap));
          gr.addColorStop(0, 'rgba(110,180,255,0)'); gr.addColorStop(0.5, 'rgba(235,246,255,' + al.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(110,180,255,0)'); g.strokeStyle = gr; g.lineWidth = kw; g.beginPath(); g.moveTo(dx - ex, dy - ey); g.lineTo(dx + ex, dy + ey); g.stroke(); }
        g.restore(); }
      C.lightSet({ amb: C.blend('#5c6c8e', '#6a78a8', rg), sat: 0.96, lift: '#04070e', lights: [{ col: '#4f9dff', a: 0.26 + 0.16 * pu + 0.3 * zap + 0.14 * rg, h: 0.5 }], rim: [{ col: '#9cc0f4', dx: 0.5, dy: -1, a: 0.55 }, { col: '#3f93ff', dx: -0.4, dy: 0.7, a: 0.25 + 0.2 * pu }],
        me: { amb: '#7482a2', sat: 1, lights: [{ col: '#5aa4ff', a: 0.2 + 0.14 * pu + 0.3 * zap, h: 0.45 }], rim: [{ col: '#a8c8f8', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0] + 2, As.foe[1] - 3, 60 * fk, { a: 0.75, col: '#01030a', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#01030a', sy: 0.2 });
      P.bloom = 0.34 + 0.15 * zap; P.bloomT = 0.6; P.vig = 0.42; P.vigc = '#010205'; P.grain = 0; P.grade = { tint: '#eef3ff', sat: 1.06, con: 1.05, exp: EXP }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
