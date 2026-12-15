'use strict';
/* Fokusdex – Keldeo i 3D (steg 5.6, bygget av Fable 11.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(647).
   'c3:647'  introen «Det fjerde sverdet». Natt og regn på Moor of Icirrus. Langt ute går en rekke sprut langs horisonten: den yngste av sverdene trener for seg selv.
             Han stopper. Han har sett oss. Så kommer han: vannet dirrer i takt med hovslagene, og på slaget i låta farer han forbi linsa med en vegg av vann etter seg,
             går i en bue rundt oss og sklir til stopp. Han står urolig i det grunne vannet og ser på oss. Så snur han seg mot skodda, bladet vokser ut av hornet,
             og med ett hugg kløyver han vannet og skoddebanken helt til horisonten. Månen står i hugget. Han kommer tilbake langs lysstripa, steiler og skriker.
   'c3:647a' arenaen i kampen: myra slik filmen sluttet, med skodda kløyvd og månen lavt i kløfta.
   1 enhet = 1 m. Vannflaten er y = 0. Kameraet i kampen ser mot −z (nord), og hugget går mot nord. Keldeo er 2,4 m til toppen av manken (1,4 m i Pokédex): målestokken er
   sivet (1,5–2 m), pælene etter en brygge og en robåt på fire meter.
   KROPPEN: modellen (3DS) har ingen animasjoner. Alt skrives her: roten settes fra hoftepunktet, beina står med IK (bak: lår, legg og mellomfot som en pantograf,
   foran: to ledd med kneet fram), galoppen er en klokke med fast fase per bein på låtas slag (0,348 s), og manken, halen og ørene henger etter på fjærer.
   Dette er v2 (lysere: uværsnatt lyst bakfra, skydekket revner langs hugget, klar måne, de tre på holmen), som Jazz valgte 11.12 («Keldeo ble bedre, den er veldig godkjent»).
   v1 (den mørke) ligger bak nøkkelen G3D.alt[647] = 'mørk' (c3/647v1.js).
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/keldeo/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], len3 = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const alt = () => String((G3D.alt && G3D.alt[647]) || ''), has = k => new RegExp('(^|[^a-z0-9])' + k + '([^a-z0-9]|$)').test(alt()), dbg = () => typeof window !== 'undefined' ? window : {};
  const fr = x => x - floor(x), bump = (t, a, b, c, d) => sm5((t - a) / (b - a)) * (1 - sm5((t - c) / (d - c)));   /* opp fra a til b, ned fra c til d */

  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (målt med work/raids3d/keldeo/verktoy/laat.py); filmens klokke starter PRE sekunder før låta
     (def.at = −PRE): forspillet har bare verdens egne lyder. Slagene i låta kommer hvert BEAT sekund, og galoppen går med ett sprang per slag. ---------- */
  const PRE = 9.0, BEAT = 0.3483, s2t = s => PRE + s;
  const SONG = { PULSE: [0.36, 0.71, 1.06, 1.39, 1.74], HIT: 2.08, STOP: 4.49, EYE: 6.91, TURN: 10.36, BLADE: 12.42, SWELL: 13.5, FULL: 16.22, CUT: 19.32, SPLIT: 21.40, MOON: 24.50, DIVE: 30.36, CRY: 31.39, LAND: 32.43 };
  const Q = {}; for (const k in SONG) Q[k] = Array.isArray(SONG[k]) ? SONG[k].map(s2t) : s2t(SONG[k]);
  Q.GO = Q.CUT - 6 * BEAT; Q.OFF = Q.CUT - BEAT; Q.NAME = Q.LAND + 0.04; Q.LEN = Q.LAND + 1.7;   /* GO: første sprang i løpet mot hugget (seks sprang), OFF: satsen */
  const beatAt = k => Q.HIT + k * BEAT;

  /* ---------- MÅLENE ---------- */
  const SC = 0.68;                       /* figurens skala: modellens 3,54 enheter blir 2,4 m til toppen av manken, og 1,0 m til ryggen */
  const DEPTH = 0.13;                    /* så dypt står hovene når han står stille i myra (m) */
  const CUTD = nrm([-0.12, 0, -1]);      /* huggets retning over myra (mot månen) */
  const MOOND = nrm([-0.12, 0.13, -1]); /* månen: lavt over horisonten, rett i hugget */

  /* ---------- LØYPA: hvor kroppen er, som en ren funksjon av tiden. Knutene er [tid, x, z, kurs i grader eller null (= dit han løper)]. Mellom dem en glatt kurve
     (kubisk Hermite med farten fra naboene), så farten og kursen er jevne. Kursen 0 er mot +z (mot oss), 180 mot nord. ---------- */
  const FAR = [-30, -79], STAND = [2.6, -4.6], CUTP = [-0.5, -30.4], END = [1.2, -0.6];
  const KN = [
    [-3.0, 118, -90, null], [0.0, 58, -88, null], [2.2, 14, -84, null], [3.9, -22, -80, null], [4.55, FAR[0], FAR[1], -75], [6.3, FAR[0], FAR[1], -32],
    [7.0, -36, -72, null], [8.2, -43, -47, null], [9.3, -38, -18, null], [10.2, -24, 3.5, null], [10.75, -9.5, 10.6, null], [Q.HIT, 0.5, 11.7, null], [11.5, 7.6, 9.8, null], [12.05, 12.6, 5.6, null],
    [12.6, 13.2, -1.6, null], [13.1, 9.2, -6.6, null], [Q.STOP, 5.4, -6.2, -60], [14.05, STAND[0], STAND[1], 14], [19.15, STAND[0], STAND[1], 14], [20.35, STAND[0], STAND[1], 187], [Q.GO - 0.02, STAND[0], STAND[1], 187],
    [Q.GO + 2 * BEAT, STAND[0] + CUTD[0] * 3.4, STAND[1] + CUTD[2] * 3.4, null], [Q.GO + 4 * BEAT, STAND[0] + CUTD[0] * 10.4, STAND[1] + CUTD[2] * 10.4, null], [Q.OFF, STAND[0] + CUTD[0] * 16.2, STAND[1] + CUTD[2] * 16.2, null],
    [Q.CUT, STAND[0] + CUTD[0] * 21.2, STAND[1] + CUTD[2] * 21.2, null], [Q.CUT + 0.42, CUTP[0] - CUTD[0] * 1.6, CUTP[1] - CUTD[2] * 1.6, 187], [Q.CUT + 0.95, CUTP[0], CUTP[1], 187], [Q.MOON - 0.2, CUTP[0], CUTP[1], 187], [Q.MOON + 0.95, CUTP[0], CUTP[1], 8],
    [Q.MOON + 1.7, -0.1, -27.2, null], [Q.MOON + 3.0, 0.9, -17.2, null], [Q.MOON + 4.3, 1.5, -7.2, null], [Q.DIVE - 0.2, END[0], END[1], -38], [Q.LEN + 30, END[0], END[1], -38]];
  { /* kursen der den står som null: retningen mellom naboene (uten sprang over ±180°) */
    for (let i = 0; i < KN.length; i++) if (KN[i][3] == null) { const a = KN[max(0, i - 1)], b = KN[min(KN.length - 1, i + 1)]; KN[i][3] = Math.atan2(b[1] - a[1], b[2] - a[2]) / RAD; }
    for (let i = 1; i < KN.length; i++) { let d = KN[i][3] - KN[i - 1][3]; while (d > 180) d -= 360; while (d < -180) d += 360; KN[i][3] = KN[i - 1][3] + d; } }
  const herm = (i, t, c) => { const a = KN[i], b = KN[i + 1], h = b[0] - a[0], s = (t - a[0]) / h, p = KN[max(0, i - 1)], n = KN[min(KN.length - 1, i + 2)];
    const st = (q, r) => q[c] === r[c] && q[1] === r[1] && q[2] === r[2], m0 = st(a, b) || st(p, a) ? 0 : (b[c] - p[c]) / (b[0] - p[0]), m1 = st(a, b) || st(b, n) ? 0 : (n[c] - a[c]) / (n[0] - a[0]), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * m0 + (3 * s2 - 2 * s3) * b[c] + (s3 - s2) * h * m1; };
  const knot = t => { let i = 0; while (i + 2 < KN.length && KN[i + 1][0] <= t) i++; return i; };
  const posAt = t => { t = max(KN[0][0], min(KN[KN.length - 1][0], t)); const i = knot(t); return [herm(i, t, 1), herm(i, t, 2)]; };
  const psiAt = t => { t = max(KN[0][0], min(KN[KN.length - 1][0], t)); return herm(knot(t), t, 3) * RAD; };
  const velAt = t => { const a = posAt(t - 0.02), b = posAt(t + 0.02); return [(b[0] - a[0]) / 0.04, (b[1] - a[1]) / 0.04]; }, spdAt = t => { const v = velAt(t); return Math.hypot(v[0], v[1]); };

  /* ---------- SKUESPILLET i tall: glatte spor gjennom nøkler (monoton kubisk, X.fly.trk), og vekter for hva beina gjør. ---------- */
  const trk = P => X.fly.trk(P);
  /* løper (1) eller står (0): beina går i galoppens klokke når han løper */
  const runW = t => max(bump(t, -9, -8, 4.2, 4.6), bump(t, 6.3, 6.6, Q.STOP - 0.2, Q.STOP - 0.02), bump(t, Q.GO - 0.03, Q.GO + 0.12, Q.OFF + 0.02, Q.OFF + 0.12), bump(t, Q.MOON + 1.0, Q.MOON + 1.3, Q.DIVE - 0.75, Q.DIVE - 0.45));
  /* sklir (1): bakbeina under seg og forbeina stivt fram */
  const slideW = t => max(bump(t, Q.STOP - 0.14, Q.STOP + 0.02, 13.8, 14.1), bump(t, 4.3, 4.5, 4.62, 4.8), bump(t, Q.CUT + 0.5, Q.CUT + 0.62, Q.CUT + 0.9, Q.CUT + 1.15));
  /* i lufta (1): spranget i hugget, beina trukket inn */
  const leapW = t => bump(t, Q.OFF + 0.03, Q.OFF + 0.14, Q.CUT + 0.36, Q.CUT + 0.52);
  /* forbeina i lufta (1): vendingen på bakbeina og steilingen */
  const foreUp = t => max(bump(t, 19.42, 19.62, 20.12, 20.33), bump(t, Q.DIVE + 0.26, Q.DIVE + 0.5, Q.LAND - 0.2, Q.LAND - 0.02));
  /* kroppens stigning (grader, pluss = brystet opp) og hoftenes senking (m) */
  const PITCH = trk([[0, 0], [4.3, 0], [4.5, 7], [4.85, 0], [Q.STOP - 0.2, 0], [Q.STOP + 0.06, 11], [13.75, 6], [14.2, -1.5], [14.6, 0], [19.3, 0], [19.42, -4], [19.8, 24], [20.1, 17], [20.36, -3], [20.7, 0],
    [Q.GO - 0.5, 0], [Q.GO - 0.12, -5], [Q.GO + 0.16, 9], [Q.GO + 0.5, 0], [Q.OFF - 0.1, 0], [Q.OFF + 0.12, 26], [Q.CUT, 4], [Q.CUT + 0.3, -17], [Q.CUT + 0.62, 8], [Q.CUT + 1.0, -1], [Q.CUT + 1.4, 0],
    [Q.DIVE - 0.5, 0], [Q.DIVE - 0.25, 5], [Q.DIVE + 0.2, -7], [Q.CRY - 0.26, 56], [Q.CRY + 0.08, 67], [Q.CRY + 0.36, 61], [Q.CRY + 0.62, 65], [Q.LAND - 0.3, 57], [Q.LAND, -3], [Q.LAND + 0.22, 3.5], [Q.LAND + 0.6, 0], [Q.LEN + 30, 0]]);
  const DROP = trk([[0, 0], [4.35, 0], [4.55, 0.09], [5.0, 0], [Q.STOP - 0.15, 0], [Q.STOP + 0.12, 0.2], [13.85, 0.12], [14.3, -0.02], [14.7, 0], [19.3, 0], [19.45, 0.1], [19.85, 0.13], [20.2, 0.1], [20.4, 0.05], [20.8, 0],
    [Q.GO - 0.55, 0], [Q.GO - 0.1, 0.16], [Q.GO + 0.2, 0], [Q.OFF - 0.14, 0.03], [Q.OFF, 0.12], [Q.OFF + 0.14, 0], [Q.CUT + 0.42, 0], [Q.CUT + 0.6, 0.17], [Q.CUT + 0.95, 0.1], [Q.CUT + 1.4, 0],
    [Q.DIVE - 0.4, 0], [Q.DIVE + 0.18, 0.13], [Q.CRY - 0.2, 0.08], [Q.LAND - 0.3, 0.06], [Q.LAND + 0.08, 0.15], [Q.LAND + 0.4, -0.02], [Q.LAND + 0.8, 0], [Q.LEN + 30, 0]]);
  /* spranget i hugget: hoftenes høyde over vannet i tillegg (m) */
  const leapY = t => { const u = (t - Q.OFF) / (Q.CUT + 0.42 - Q.OFF); return u <= 0 || u >= 1 ? 0 : 2.5 * 4 * u * (1 - u); };
  /* hvor dypt hovene står: 0 på flaten (han løper på vannet han blåser fra hovene), 1 på bunnen */
  const sinkAt = t => 1 - c01(max(runW(t), sm5((spdAt(t) - 0.4) / 2.5), leapW(t)));

  /* Galoppens klokke: tverrgalopp som en hest (firbeinte_drager.md 3–5): bak, bak, fram, fram og én sveving. Fasen 0 er nedslaget til det første bakbeinet, og
     bakbeinas skyv (fase HB) ligger på låtas slag. LAND = når hvert bein lander (venstre bak, høyre bak, venstre fram, høyre fram: høyre galopp), DF = andelen foten står. */
  const LAND = [0.0, 0.1, 0.34, 0.46], DF = 0.24, HB = 0.06, phiAt = t => fr((t - Q.HIT) / BEAT + HB);
  /* Hovens plass i galoppen, i forhold til hvilestillingen (modellens enheter): [fram, opp]. e = hvor langt han strekker ut (0–1). */
  const cyc = (leg, ph, e) => { const p = fr(ph - LAND[leg]), fore = leg >= 2, af = (fore ? 0.62 : 0.74) * (0.55 + 0.45 * e), ab = (fore ? 0.6 : 0.5) * (0.55 + 0.45 * e), lf = (fore ? 0.62 : 0.4) * (0.7 + 0.3 * e);
    if (p < DF) { const u = p / DF; return [mix(af, -ab, u), 0.03 * sin(PI * u) * -1]; }
    const u = (p - DF) / (1 - DF), s = fore ? sm5(u * 0.92 + 0.02) : sm5(u * 1.02), up = Math.pow(sin(PI * Math.pow(u, fore ? 0.72 : 0.85)), 1.25);
    return [mix(-ab, af, s) + (fore ? -0.12 : 0.1) * sin(PI * u), lf * up + 0.06 * sin(PI * u)]; };

  /* Der hovene står når han står (verden): [tid foten lander, bein (0 vb, 1 hb, 2 vf, 3 hf), x, z, kurs i grader, { hs: løftet i steget (m), ts: stegets tid (s) }].
     Lages fra kroppens plass og kurs: OFF er hovenes plass i forhold til hoftepunktet (til venstre, fram), i meter. */
  const HOME = [[0.16, -0.15], [-0.16, -0.15], [0.16, 0.66], [-0.16, 0.66]];   /* fylles med modellens mål i mkBody */
  const spot = (c, psi, leg, dx, dz) => { const o = HOME[leg], x = o[0] + (dx || 0), z = o[1] + (dz || 0), cs = cos(psi), sn = sin(psi); return [c[0] + x * cs + z * sn, c[1] - x * sn + z * cs]; };
  const PL = [[], [], [], []], plant = (t, leg, c, psiDeg, dx, dz, o) => { const p = spot(c, psiDeg * RAD, leg, dx, dz); PL[leg].push([t, p[0], p[1], psiDeg, o || {}]); };
  const mkPlants = () => { for (const L of PL) L.length = 0;
    /* langt ute (før han ser oss) */
    for (let i = 0; i < 4; i++) plant(-9, i, FAR, -75, 0, 0);
    plant(4.72, 0, FAR, -75, 0, 0.3); plant(4.78, 1, FAR, -75, 0, 0.12); plant(4.66, 2, FAR, -75, 0, 0.22); plant(4.7, 3, FAR, -75, 0, 0.05);
    plant(5.6, 2, FAR, -40, 0.05, 0.02, { hs: 0.14, ts: 0.3 }); plant(5.85, 3, FAR, -40, 0, -0.04, { hs: 0.12, ts: 0.26 });
    /* etter skliet: bakbeina langt under ham, forbeina stivt fram. Så samler han seg, ett bein om gangen */
    plant(13.86, 0, STAND, 14, 0.02, 0.42); plant(13.9, 1, STAND, 14, -0.02, 0.3); plant(13.8, 2, STAND, 14, 0.03, 0.3); plant(13.84, 3, STAND, 14, -0.03, 0.14);
    plant(14.5, 1, STAND, 14, 0, -0.15, { hs: 0.1, ts: 0.26 }); plant(14.72, 0, STAND, 14, 0, -0.02, { hs: 0.1, ts: 0.26 }); plant(14.95, 3, STAND, 14, -0.02, -0.05, { hs: 0.16, ts: 0.3 }); plant(15.3, 2, STAND, 14, 0.02, 0.13, { hs: 0.13, ts: 0.28 });
    /* urolig: skraper i vannet med høyre forbein (to tak), og flytter vekten */
    plant(16.62, 3, STAND, 14, -0.03, 0.16, { hs: 0.3, ts: 0.34, paw: 1 }); plant(17.02, 3, STAND, 14, -0.03, -0.1, { hs: 0.05, ts: 0.3, drag: 1 }); plant(17.5, 3, STAND, 14, -0.03, 0.14, { hs: 0.28, ts: 0.32, paw: 1 }); plant(17.9, 3, STAND, 14, -0.02, -0.06, { hs: 0.05, ts: 0.3, drag: 1 });
    plant(18.5, 0, STAND, 14, 0.01, -0.04, { hs: 0.09, ts: 0.24 });
    /* vendingen på bakbeina mot skodda: bakhovene tripper rundt, forbeina svinger i lufta og lander */
    const tr = [[19.56, 0, 50], [19.66, 1, 68], [19.82, 0, 108], [19.92, 1, 128], [20.1, 0, 162], [20.2, 1, 187]]; for (const q of tr) plant(q[0], q[1], STAND, q[2], 0, 0.04, { hs: 0.1, ts: 0.11 });
    plant(20.33, 2, STAND, 187, 0.02, 0.1, { hs: 0.2, ts: 0.2 }); plant(20.4, 3, STAND, 187, -0.02, -0.04, { hs: 0.2, ts: 0.2 }); plant(20.9, 0, STAND, 187, 0, -0.08, { hs: 0.08, ts: 0.24 });
    /* ladningen: han skraper én gang til og setter bakbeina under seg før han setter av */
    plant(23.2, 2, STAND, 187, 0.03, 0.18, { hs: 0.3, ts: 0.34, paw: 1 }); plant(23.62, 2, STAND, 187, 0.03, -0.08, { hs: 0.05, ts: 0.3, drag: 1 }); plant(Q.GO - 0.5, 1, STAND, 187, -0.01, 0.16, { hs: 0.09, ts: 0.22 }); plant(Q.GO - 0.3, 0, STAND, 187, 0.01, 0.2, { hs: 0.09, ts: 0.2 });
    /* etter hugget */
    plant(Q.CUT + 0.98, 0, CUTP, 187, 0.02, 0.4); plant(Q.CUT + 1.02, 1, CUTP, 187, -0.02, 0.28); plant(Q.CUT + 0.92, 2, CUTP, 187, 0.03, 0.28); plant(Q.CUT + 0.96, 3, CUTP, 187, -0.03, 0.12);
    plant(Q.CUT + 1.7, 1, CUTP, 187, 0, -0.05, { hs: 0.1, ts: 0.26 }); plant(Q.CUT + 1.95, 0, CUTP, 187, 0, 0.04, { hs: 0.1, ts: 0.26 }); plant(Q.CUT + 2.2, 3, CUTP, 187, 0, 0, { hs: 0.14, ts: 0.28 });
    /* han snur seg tilbake mot oss */
    const t2 = Q.MOON - 0.1, tb = [[0.22, 0, 140], [0.3, 1, 120], [0.46, 0, 84], [0.54, 1, 62], [0.72, 0, 26], [0.8, 1, 8]]; for (const q of tb) plant(t2 + q[0], q[1], CUTP, q[2], 0, 0.04, { hs: 0.1, ts: 0.11 });
    plant(t2 + 0.3, 2, CUTP, 120, 0, 0.05, { hs: 0.24, ts: 0.2 }); plant(t2 + 0.38, 3, CUTP, 104, 0, 0, { hs: 0.24, ts: 0.2 }); plant(t2 + 0.62, 2, CUTP, 50, 0, 0.05, { hs: 0.24, ts: 0.2 }); plant(t2 + 0.7, 3, CUTP, 34, 0, 0, { hs: 0.24, ts: 0.2 }); plant(t2 + 0.94, 2, CUTP, 8, 0, 0.08, { hs: 0.2, ts: 0.2 }); plant(t2 + 1.0, 3, CUTP, 8, 0, 0, { hs: 0.2, ts: 0.2 });
    /* framme hos oss: stopper, steiler, og forhovene slår ned */
    plant(Q.DIVE - 0.38, 0, END, -38, 0.02, 0.16); plant(Q.DIVE - 0.3, 1, END, -38, -0.02, 0.05); plant(Q.DIVE - 0.48, 2, END, -38, 0.02, 0.12); plant(Q.DIVE - 0.42, 3, END, -38, -0.02, -0.02);
    plant(Q.LAND, 2, END, -38, 0.04, 0.16, { hs: 0.2, ts: 0.2 }); plant(Q.LAND + 0.015, 3, END, -38, -0.04, 0.05, { hs: 0.2, ts: 0.2 });
    for (const L of PL) L.sort((a, b) => a[0] - b[0]); };
  /* hoven på tiden t: { p: [x, opp, z], yaw, sw: 0–1 i svinget, o } */
  const plantAt = (leg, t) => { const L = PL[leg]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1]; if (!b) return { p: [a[1], 0, a[2]], yaw: a[3] * RAD, sw: 0, o: a[4] };
    const o = b[4], Ts = min(o.ts || 0.24, b[0] - a[0] - 0.02), u = (t - (b[0] - Ts)) / Ts; if (u <= 0) return { p: [a[1], 0, a[2]], yaw: a[3] * RAD, sw: 0, o: a[4] };
    const s = o.drag ? sm5(u) : sm5(min(1, u / 0.92)), h = (o.hs == null ? 0.1 : o.hs) * (o.paw ? Math.pow(sin(PI * min(1, u * 1.05)), 0.8) : sin(PI * u));
    return { p: [mix(a[1], b[1], s), h, mix(a[2], b[2], s)], yaw: mix(a[3], b[3], s) * RAD, sw: sin(PI * u), o, u }; };

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram), med plass og dreining regnet for hvert ben, så beina kan stå med IK. ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, par = {}, V3 = (x, y, z) => new T.Vector3(x, y, z), Q4 = () => new T.Quaternion();
    for (const n in B) { const p = B[n].b.parent, pn = p && p.isBone ? String(p.name).replace(/_\d+$/, '') : null; par[n] = pn && B[pn] ? pn : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = Q4(), m4 = new T.Matrix4();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return Q4().setFromRotationMatrix(m4); };
    const P0 = B.Hips.p.clone(), N0 = V3(1, 0, 0);
    /* bakbeinet: lår (L1), legg (L2) og mellomfot (L3). Låret og mellomfoten følger hverandre (dl = vinkelen mellom dem i hvile), så beinet løses som to ledd */
    const hind = sd => { const s = sd > 0 ? 'L' : 'R', H = B[s + 'Thigh'].p, Kn = B[s + 'Leg'].p, A = B[s + 'Foot'].p, F = B[s + 'Toe'].p, a0 = Kn.clone().sub(H), b0 = A.clone().sub(Kn), c0 = F.clone().sub(A), L1 = a0.length(), L2 = b0.length(), L3 = c0.length(); a0.normalize(); b0.normalize(); c0.normalize();
      const dl = Math.atan2(a0.clone().cross(c0).dot(N0), a0.dot(c0)), P = Math.sqrt(L1 * L1 + L3 * L3 + 2 * L1 * L3 * cos(dl)), bt = Math.atan2(L3 * sin(dl), L1 + L3 * cos(dl));
      return { s, sd, hind: 1, j: [s + 'Thigh', s + 'Leg', s + 'Foot', s + 'Toe'], a0, b0, c0, L1, L2, L3, dl, P, bt, F0: F.clone(), len: P + L2 }; };
    /* forbeinet: underarm (L1) og mellomfot (L2), kneet fram */
    const fore = sd => { const s = sd > 0 ? 'L' : 'R', E = B[s + 'Arm'].p, Cn = B[s + 'ForeArm'].p, F = B[s + 'Hand'].p, a0 = Cn.clone().sub(E), b0 = F.clone().sub(Cn), L1 = a0.length(), L2 = b0.length(); a0.normalize(); b0.normalize();
      return { s, sd, hind: 0, j: [s + 'Arm', s + 'ForeArm', s + 'Hand'], a0, b0, L1, L2, F0: F.clone(), len: L1 + L2 }; };
    const LEGS = [hind(1), hind(-1), fore(1), fore(-1)];
    LEGS.forEach((L, i) => { HOME[i] = [(L.F0.x - P0.x) * SC, (L.F0.z - P0.z) * SC]; });
    const SOLE = LEGS[0].F0.y;   /* kodeleddets høyde over sålen i hvile (modellens enheter) */
    const G = { R, B, P0, AX, Dabs, Pabs, LEGS, SOLE, qr: Q4(), qi: Q4(), rp: V3(0, 0, 0),
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg && B[n]) R.rot(n, AX[ax], deg * RAD); return G; },
      /* roten: hoftepunktet i verden (hw), kursen psi, stigningen th (pluss = brystet opp) og krengingen ro (pluss = mot høyre) */
      place(hw, psi, th, ro) { const e = new T.Euler(-(th || 0), psi, ro || 0, 'YXZ'); G.qr.setFromEuler(e); G.qi.copy(G.qr).invert(); f.root.quaternion.copy(G.qr); f.root.scale.setScalar(SC);
        const o = P0.clone().multiplyScalar(SC).applyQuaternion(G.qr); f.root.position.set(hw[0] - o.x, hw[1] - o.y, hw[2] - o.z); G.rp.copy(f.root.position); G.psi = psi; return G; },
      toFig(w) { return V3(w[0], w[1], w[2]).sub(G.rp).applyQuaternion(G.qi).multiplyScalar(1 / SC); },
      toW(p) { const v = p.clone().multiplyScalar(SC).applyQuaternion(G.qr).add(G.rp); return [v.x, v.y, v.z]; },
      at(n) { return G.toW(Pabs(n)); },
      /* hovens dreining: kursen yaw i verden og vippen pt (pluss = tåa ned), gjort om til figurens ramme */
      hoofQ(yaw, pt) { return G.qi.clone().multiply(Q4().setFromEuler(new T.Euler(pt || 0, yaw, 0, 'YXZ'))); },
      /* et bein til kodeleddet Bt (figurens ramme). ax = beinets plan (normalen), hq = hovens dreining */
      leg(i, Bt, hq, ax) { const L = LEGS[i], H = Pabs(L.j[0]), D = Bt.clone().sub(H), d0 = D.length(), Dn = D.clone().divideScalar(d0 || 1), n = (ax || N0).clone(); n.addScaledVector(Dn, -n.dot(Dn)).normalize();
        if (L.hind) { const P = L.P, Qq = L.L2, d = max(abs(P - Qq) + 0.03, min((P + Qq) * 0.998, d0)), al = Math.acos(max(-1, min(1, (P * P + d * d - Qq * Qq) / (2 * P * d))));
          const t = Dn.clone().applyAxisAngle(n, -al - L.bt), c = t.clone().applyAxisAngle(n, L.dl), Bp = H.clone().addScaledVector(Dn, d), Kp = H.clone().addScaledVector(t, L.L1), Ap = Bp.clone().addScaledVector(c, -L.L3), sv = Ap.clone().sub(Kp).normalize();
          setAbs(L.j[0], basis(t, n).multiply(basis(L.a0, N0).invert())); setAbs(L.j[1], basis(sv, n).multiply(basis(L.b0, N0).invert())); setAbs(L.j[2], basis(c, n).multiply(basis(L.c0, N0).invert())); setAbs(L.j[3], hq); L.k = d / (P + Qq); }
        else { const d = max(abs(L.L1 - L.L2) + 0.03, min((L.L1 + L.L2) * 0.998, d0)), al = Math.acos(max(-1, min(1, (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d))));
          const t = Dn.clone().applyAxisAngle(n, -al), Kp = H.clone().addScaledVector(t, L.L1), Bp = H.clone().addScaledVector(Dn, d), sv = Bp.clone().sub(Kp).normalize();
          setAbs(L.j[0], basis(t, n).multiply(basis(L.a0, N0).invert())); setAbs(L.j[1], basis(sv, n).multiply(basis(L.b0, N0).invert())); setAbs(L.j[2], hq); L.k = d / (L.L1 + L.L2); }
        return G; } };
    return G; };

  /* ---------- Det som henger etter: manken, halen og ørene på fjærer (X.chain). Ankeret er kroppens og hodets egen bevegelse, og farten legger dem bakover. ---------- */
  const MANE = ['Hair1', 'Hair2', 'Hair3', 'Hair4', 'Hair5', 'Hair6'], TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6'];
  const headPitch = t => HEADP(t), headYaw = t => HEADY(t);
  /* hodet: stigningen (grader, pluss = nesen ned) og giret (pluss = mot venstre for ham), som spor. Hodedykket før steilingen og vendingen (kortet: 0,2 s). */
  const HEADP0 = trk([[0, 0], [4.5, -6], [4.9, 4], [5.4, -4], [6.2, -2], [6.6, 8], [Q.STOP - 0.3, 8], [Q.STOP + 0.1, -16], [13.9, -4], [14.4, 9], [14.9, -2], [15.4, 0], [16.4, 0], [16.7, 10], [17.2, 7], [17.6, 11], [18.1, 2], [18.45, -12], [18.75, 6], [19.1, 0], [19.3, 2], [19.44, 16], [19.8, -8], [20.3, 2], [20.6, 0],
    [21.0, 0], [21.3, 20], [Q.BLADE - 0.1, 26], [Q.BLADE + 0.25, 6], [Q.SWELL, 0], [Q.SWELL + 1.0, -14], [Q.FULL, -20], [Q.GO - 0.3, -16], [Q.GO, 10], [Q.OFF - 0.1, 12], [Q.OFF + 0.15, -22], [Q.CUT - 0.06, -30], [Q.CUT + 0.14, 34], [Q.CUT + 0.6, 4], [Q.CUT + 1.2, -6], [Q.CUT + 2.0, -10], [Q.MOON - 0.4, -10], [Q.MOON + 1.0, 0],
    [Q.MOON + 1.4, 8], [Q.DIVE - 0.5, 8], [Q.DIVE - 0.2, -4], [Q.DIVE + 0.2, 24], [Q.CRY - 0.2, 30], [Q.CRY + 0.1, 20], [Q.CRY + 0.55, 26], [Q.LAND - 0.25, 32], [Q.LAND + 0.06, 24], [Q.LAND + 0.5, 12], [Q.LAND + 1.0, 14], [Q.LEN + 30, 14]]);
  const HEADY0 = trk([[0, 0], [4.6, 0], [5.0, -32], [5.6, -40], [6.2, -34], [6.5, 0], [Q.STOP + 0.2, 0], [14.6, 0], [15.2, 5], [16.3, -3], [18.0, 0], [18.4, -18], [18.8, 14], [19.2, 0], [Q.CUT + 1.4, 0], [Q.CUT + 2.2, 14], [Q.SPLIT + 0.6, -10], [Q.MOON - 0.6, 30], [Q.MOON - 0.1, 36], [Q.MOON + 0.9, 0], [Q.LEN + 30, 0]]);
  const HEADP = X.follow(t => HEADP0(t), { f: 3.2, z: 0.5, t0: -3 }), HEADY = X.follow(t => HEADY0(t), { f: 2.4, z: 0.55, t0: -3 });
  /* farten i kroppens retning (m/s), glattet: det som legger manken og halen bakover */
  const SPDF = X.follow(t => spdAt(t), { f: 2.2, z: 0.9, t0: -3 });
  const bodyP = t => PITCH(t) + (runW(t) > 0 ? 5.5 * cos(TAU * (phiAt(t) - 0.03)) * runW(t) : 0);
  const CHM = X.chain({ n: 6, f: 2.6, fo: 0.86, z: 0.3, lim: 0.9, t0: -3, drive: t => [(bodyP(t) * -1 + headPitch(t)) * RAD, (psiAt(t) + headYaw(t) * RAD), 0], pose: (t, i) => [-(0.07 + 0.012 * i) * min(1, SPDF(t) / 12), 0, 0] });
  const CHT = X.chain({ n: 6, f: 2.2, fo: 0.84, z: 0.28, lim: 1.0, t0: -3, drive: t => [bodyP(t) * RAD, psiAt(t), 0], pose: (t, i) => [(i < 2 ? 0.1 : 0.05) * min(1, SPDF(t) / 12), 0, 0] });
  const CHE = X.chain({ n: 3, f: 4.2, fo: 0.8, z: 0.35, lim: 0.6, t0: -3, drive: t => [(headPitch(t) - bodyP(t)) * RAD, psiAt(t) + headYaw(t) * RAD, 0], pose: (t, i) => [-0.05 * min(1, SPDF(t) / 12), 0, 0] });

  /* Setter kroppen på tiden t. Gir det effektene trenger: hoftepunktet, hovene i verden og hornet. */
  const setKel = (S, t) => { const G = S.G, T = S.T, run = runW(t), sl = slideW(t), lp = leapW(t), fu = foreUp(t), ph = phiAt(t), v = SPDF(t), e = c01((v - 5) / 12), p = posAt(t), psi = psiAt(t), sink = sinkAt(t);
    const vel = velAt(t), acc = (spdAt(t + 0.05) - spdAt(t - 0.05)) / 0.1, yawR = (psiAt(t + 0.04) - psiAt(t - 0.04)) / 0.08, bank = max(-0.5, min(0.5, -yawR * v / 9.81 * 0.55)) * c01(v / 4);
    const br = sin(TAU * t / 1.5), br2 = sin(TAU * t / 1.5 - 0.9), rest = 1 - max(run, sl, lp), idle = rest * (1 - fu);
    /* hoftenes høyde: hvile, minus dypet han står i, galoppens gynging, senkingen og spranget */
    const gy = run * (0.07 * cos(TAU * (ph - 0.86)) + 0.03) * SC * 1.4, th = (bodyP(t) + 1.2 * br * idle) * RAD;
    const hipY = G.P0.y * SC - DEPTH * sink + gy - DROP(t) + leapY(t) - 0.05 * run - 0.035 * rest;
    G.begin().place([p[0], hipY, p[1]], psi, th, bank * (1 - lp) + (lp > 0 ? 0.5 * bump(t, Q.CUT - 0.12, Q.CUT + 0.02, Q.CUT + 0.1, Q.CUT + 0.36) : 0));
    /* ryggen: bekkenet trekkes under i den samlede svevingen og i skliet, brystet følger. Pusten når han står. */
    const tuck = run * (9 * cos(TAU * (ph - 0.88)) + 3) + 16 * sl + 14 * lp * bump(t, Q.OFF, Q.OFF + 0.2, Q.CUT + 0.1, Q.CUT + 0.4) + 10 * fu;
    G.rot('Hips', 'x', -tuck); G.rot('Spine1', 'x', -0.35 * tuck * 0.4 + 0.6 * br * idle); G.rot('Spine2', 'x', 0.8 * br2 * idle - 3 * fu); G.rot('Spine3', 'x', -4 * fu);
    G.rot('Spine1', 'y', -bank / RAD * 0.25); G.rot('Spine2', 'y', -bank / RAD * 0.2);
    /* nakken og hodet: hodet står stødig i rommet når han løper (nakken tar gyngingen), og sporene oppå */
    const hp = headPitch(t), hy = headYaw(t), gp = run * 5.5 * cos(TAU * (ph - 0.03));
    const slash = bump(t, Q.CUT - 0.13, Q.CUT - 0.02, Q.CUT + 0.12, Q.CUT + 0.4), tw = (t < Q.CUT ? -1 : 1) * 34 * slash * (t < Q.CUT ? 1 : 0.6);
    G.rot('Neck', 'y', 0.55 * hy + 0.5 * tw).rot('Neck', 'x', 0.55 * hp + 0.75 * gp + 10 * run * e - 8 * sl + 0.5 * br * idle - 13 * rest).rot('Neck', 'z', 0.3 * tw);
    G.rot('Head', 'y', 0.45 * hy + 0.5 * tw).rot('Head', 'x', 0.45 * hp + 0.2 * gp - 6 * run * e + 0.4 * br2 * idle + 9 * rest).rot('Head', 'z', 0.5 * tw);
    G.rot('Spine3', 'y', 0.4 * tw); G.rot('Spine2', 'z', 0.25 * tw);
    G.rot('Jaw', 'x', 22 * (S.rw || 0));
    /* manken, halen, ørene og dusken på brystet */
    { const m = CHM.at(t), tl = CHT.at(t), er = CHE.at(t), DG = 1 / RAD;
      const stm = min(1, v / 11); for (let i = 0; i < 6; i++) { G.rot(MANE[i], 'x', max(-40, min(40, m[i][0] * DG * 0.5)) + 1.2 * br * idle - (i < 3 ? 13 : 6) * stm).rot(MANE[i], 'y', max(-36, min(36, m[i][1] * DG * 0.6))); G.rot(TAIL[i], 'x', max(-34, min(34, -tl[i][0] * DG * 0.5)) + (i < 3 ? 1.5 * br2 * idle : 0) - (i < 2 ? 14 : i < 4 ? 7 : 3) * stm).rot(TAIL[i], 'y', max(-40, min(40, tl[i][1] * DG * 0.7)) + (i > 0 ? 5 * sin(TAU * t / 2.7 + i * 0.5) * idle : 0)); }
      for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; for (let i = 0; i < 3; i++) G.rot(s + 'EarC' + (i + 1), 'x', max(-30, min(30, er[i][0] * DG * 0.6))).rot(s + 'EarC' + (i + 1), 'y', max(-25, min(25, er[i][1] * DG * 0.5)) + sg * 2 * br * idle); G.rot(s + 'EarA', 'x', -8 * run * e); G.rot(s + 'EarB', 'x', -8 * run * e); }
      for (const n of ['HairA', 'HairB', 'HairC', 'HairD']) G.rot(n, 'x', max(-30, min(30, m[1][0] * DG * 0.4)) - 10 * run * e);
      G.rot('TailA', 'x', max(-30, min(30, -tl[2][0] * DG * 0.4))); G.rot('TailB1', 'y', max(-30, min(30, tl[5][1] * DG * 0.4))); G.rot('TailC1', 'y', max(-30, min(30, tl[5][1] * DG * 0.5)));
      G.rot('Feeler1', 'x', 3 * br * idle - 8 * run * e); }
    /* beina: hvert bein er en blanding av klokka (løper), skliet, spranget, lufta (forbeina) og der hoven står */
    const hoofW = [], cs = cos(psi), sn = sin(psi), wpt = (ox, oy, oz) => [p[0] + ox * cs + oz * sn, oy, p[1] - ox * sn + oz * cs];   /* (til venstre, opp, fram) fra hoftepunktet, i meter → verden */
    for (let i = 0; i < 4; i++) { const L = G.LEGS[i], foreL = i >= 2, sd = L.sd, F0 = L.F0;
      const q = plantAt(i, t), pw = [q.p[0], q.p[1] + G.SOLE * SC - DEPTH * sink * (1 - c01(q.sw * 3)), q.p[2]];
      let tg = G.toFig(pw), ht = 0, yaw = q.yaw, wP = 1;
      if (q.o && q.o.paw && q.u != null) ht = 0.9 * sin(PI * q.u);
      if (run > 0) { const c = cyc(i, ph, e), r = G.toFig(wpt((F0.x - G.P0.x) * 0.82 * SC, (G.SOLE + c[1]) * SC, (F0.z - G.P0.z + c[0] + (foreL ? 0.08 : 0.1)) * SC)); const pp = fr(ph - LAND[i]); tg.lerp(r, run); ht = mix(ht, pp < DF ? 0 : (foreL ? 1.5 : 0.9) * sin(PI * (pp - DF) / (1 - DF)), run); yaw = mix(yaw, psi, run); wP *= 1 - run; }
      if (sl > 0) { const r = G.toFig(wpt((F0.x - G.P0.x) * (foreL ? 1.15 : 1.25) * SC, (G.SOLE + 0.02) * SC - DEPTH * sink * 0.6, (F0.z - G.P0.z + (foreL ? 0.5 : 0.62)) * SC)); tg.lerp(r, sl); yaw = mix(yaw, psi, sl); ht = mix(ht, foreL ? -0.25 : 0, sl); }
      if (lp > 0) { const u = (t - Q.OFF) / (Q.CUT + 0.42 - Q.OFF), ex = sm5((u - 0.7) / 0.3), r = foreL ? new T.Vector3(F0.x * 0.9, F0.y + mix(0.62, 0.12, ex), F0.z + mix(0.22, 0.62, ex)) : new T.Vector3(F0.x * 0.9, F0.y + mix(0.5, 0.2, ex) - 0.3 * sm5(u / 0.25) * (1 - sm5((u - 0.25) / 0.3)), F0.z + mix(0.15, 0.3, ex) - 0.5 * (1 - sm5(u / 0.35)));
        tg.lerp(r, lp); yaw = mix(yaw, psi, lp); ht = mix(ht, foreL ? 1.3 * (1 - ex) : 0.6 * (1 - ex), lp); }
      if (foreL && fu > 0) { const pd = 0.05 * sin(TAU * 2.4 * t + (i === 2 ? 0 : 2.2)), r = new T.Vector3(F0.x * 0.9, F0.y + 0.52 + pd + (i === 2 ? 0.07 : 0), F0.z + 0.3 + (i === 2 ? 0.06 : -0.03) + 0.6 * pd); tg.lerp(r, fu); ht = mix(ht, 1.35, fu); yaw = mix(yaw, psi, fu); }
      const hq = G.hoofQ(yaw + 0 * sd, ht + (foreL ? 0 : 0)); G.leg(i, tg, hq, null); const w = G.toW(G.Pabs(L.j[L.j.length - 1])); hoofW.push(w); }
    S.hoof = hoofW; S.kin = { p, psi, v, run, sl, lp, fu, ph, sink, hipY, th };
    return S.kin; };
  const mkBodyPre = () => { if (!PL[0].length) mkPlants(); };
  const hornPt = (S, k) => { const G = S.G, hd = G.Pabs('Head'), q = G.Dabs('Head'), a = new S.T.Vector3(0, 0.62, 0.48).applyQuaternion(q).add(hd), b = new S.T.Vector3(0, 1.25, 1.02).applyQuaternion(q).add(hd); return k ? [G.toW(a), G.toW(b)] : G.toW(b); };
  const headPt = (S, x, y, z) => { const G = S.G; return G.toW(G.Pabs('Head').add(new S.T.Vector3(x, y, z).applyQuaternion(G.Dabs('Head')))); };

  /* ---------- STEDET: myra om natta. Alt som er mykt (himmelen, vannet, sivet, skodda) tegnes i omgivelsenes oppløsning; alt som er gjennomsiktig og skal kunne ligge
     foran ham (regnet, spruten, vannveggene, bladet) ligger i over-laget (lag 2, K.over) og skjuler seg selv bak figuren og stedet. ---------- */
  const VF = 250;   /* huggets fart over myra (m/s): det når skoddebanken (520 m) på låtas aksent 21,40 */
  /* Himmelen (delt av himmelkula og speilingen i vannet): natt og lavt skydekke, en skoddebank langs horisonten, og kløfta hugget lager: uGap = (retningen, halve bredden,
     hvor åpen 0–1, hvor høyt skyene revner 0–1). Bak banken: tynn dis i måneskinn og månen lavt (uMk = skiva, disen, lyset i bankens revne kanter, 0). */
  const SKYG = `uniform vec3 uMoonD; uniform vec4 uGap, uMk, uFl, uRf; uniform vec2 uRfD; vec3 skyO;
vec3 skyC(vec3 d){ float h = d.y, az = atan(d.x, -d.z), da = az - uGap.x; da = atan(sin(da), cos(da)); float md = acos(clamp(dot(d, uMoonD), -1., 1.));
  vec2 P = skyO.xz + d.xz * (220. - skyO.y) / max(h, .025); float cl = fbm(P * .0055 + vec2(uTime * .012, 0.)), cl2 = fbm(P * .019 - vec2(uTime * .018, 3.)), dens = clamp(.3 + .9 * cl * (.45 + cl2), 0., 1.);
  vec3 c = mix(vec3(.115, .15, .21), vec3(.034, .048, .08), smoothstep(-.02, .55, h)) * (.5 + .8 * dens) + vec3(.2, .26, .35) * exp(-md * md / .2) * (1.1 - dens);
  { float fa = az - uFl.y; fa = atan(sin(fa), cos(fa)); c += vec3(.3, .36, .48) * uFl.x * exp(-fa * fa / .3) * smoothstep(-.01, .1, h) * (1. - smoothstep(.1, .6, h)) * (.3 + 1.1 * dens); }
  vec3 far = mix(vec3(.09, .15, .27), vec3(.028, .052, .12), smoothstep(0., .8, h)) + vec3(.26, .32, .42) * exp(-md * md / .03) + vec3(.09, .11, .16) * exp(-md / .22);
  { vec3 q = d * 150., qi = floor(q); float r = hs(dot(qi, vec3(1., 57., 113.))); far += vec3(.8, .86, 1.) * step(.9955, r) * smoothstep(.34, .1, length(fract(q) - .5)) * (.35 + .65 * hs(r * 91.)) * smoothstep(.08, .25, h); }
  float disc = smoothstep(.034, .0318, md); vec3 mc = vec3(.94, .96, .98) * (.62 + .38 * fbm(d.xy * 70. + 4.)) * (1. - .22 * md * md / .0011); far = mix(far, mc, disc);
  float rf = 0., ed = 0.; if (uRf.z > 1. && h > .004) { float s = dot(P - uRf.xy, uRfD), cc = dot(P - uRf.xy, vec2(-uRfD.y, uRfD.x)), w = uRf.z * (1. - exp(-max(uRf.w - s, 0.) / 260.)) * smoothstep(-70., 50., s), n = (cl - .5) * 90. + (cl2 - .5) * 12.;
    rf = 1. - smoothstep(w * .42, w * 1.18 + 24., abs(cc) + n); ed = (1. - smoothstep(w * .9, w * 2.4 + 80., abs(cc) + n)) - rf; }
  c += vec3(.13, .16, .21) * max(ed, 0.) * (.3 + .7 * exp(-md / .7)) * (1.25 - dens) * (.5 + cl2) * uMk.y; c = mix(c, far, rf);
  float wob = (fbm(vec2(h * 11. + 3., az * 3.)) - .5) * .06, wg = uGap.y * uGap.z * (.3 + .7 * smoothstep(-.01, .15, h));
  float top = .07 + .05 * fbm(vec2(az * 3.3, 2.)) + .02 * fbm(vec2(az * 11. + uTime * .01, 5.)), bk = smoothstep(top + .014, top - .022, h), bgap = 1. - smoothstep(wg * .8, wg * 1.3 + .006, abs(da) + wob * 1.5);
  vec3 bc = vec3(.13, .165, .22) * (.62 + .7 * fbm(vec2(az * 9. + uTime * .004, h * 30.))) + vec3(.1, .13, .17) * exp(-md * md / .25);
  float edge = smoothstep(wg * 2.4 + .06, wg, abs(da) + wob * 1.5) * (1. - bgap) * uGap.z; bc += vec3(.26, .3, .37) * edge * uMk.z * exp(-md / .32);
  return mix(c, mix(bc, far, bgap), bk); }`;
  const SKYF = `varying vec3 vW;
${CO}
${SKYG}
void main(){ skyO = cameraPosition; gl_FragColor = vec4(skyC(normalize(vW - cameraPosition)), 1.); }`;
  /* Vannet: en svart speilflate. Regnringer (uRn.x), krusninger (uRn.y), ringene etter hovslagene (uHoof: x, z, når, styrke) som sprer seg etter bølgelengden,
     de lange først (vann.md 11), skummet der vannet er blåst opp, ringene rundt beina når han står (uLeg), lysringen fra hornet (uRing), rennen etter hugget (uCut)
     og speilbildet av ham og sivet (tMir). Fresnel: 2 % rett ned og mye mot horisonten (vann.md 16). Bladet (uBl) og månen speiles som striper. */
  const WATF = `varying vec3 vW; uniform sampler2D tMir; uniform float uPs; uniform vec4 uHoof[10], uLeg[4], uPu[3], uCut, uBl, uRn, uRing; uniform vec3 uBlC; uniform vec2 uCutD;
${CO}
${SKYG}
vec3 rings(vec2 p, float sc, float rate, float sd){ vec2 g = p / sc, i = floor(g), f = fract(g) - .5; float r0 = h21(i + sd), ph = fract(uTime * rate * (.7 + .6 * r0) + h21(i + sd + 3.1)); vec2 c = (h22(i + sd + 7.7) - .5) * .5, d = f - c;
  float r = length(d), w = (r - ph * .42) * 24., e = exp(-w * w) * (1. - ph) * (1. - ph) * step(.3, r0); return vec3(d / max(r, 1e-3) * e * cos(w * 1.8), e); }
void main(){ skyO = vW; vec2 p = vW.xz; vec3 V = normalize(cameraPosition - vW); float dc = length(cameraPosition - vW), lod = 1. - smoothstep(22., 75., dc), lod2 = 1. - smoothstep(70., 260., dc);
  vec2 g = vec2(0.); float fo = 0.;
  for (int i = 0; i < 10; i++) { vec4 hq = uHoof[i]; float a = uTime - hq.z; if (hq.w <= 0. || a < 0. || a > 8.) continue; vec2 d = p - hq.xy; float r = length(d) + 1e-3, k2 = 9.81 * a * a / (4. * r * r), lam = 6.2832 / max(k2, 1e-3), ex = 1.2 + 2.4 * a;
    float env = hq.w * exp(-a * .5) * exp(-r * r / (ex * ex)) * smoothstep(.05, .3, lam) / (1. + .45 * r); g += d / r * sin(k2 * r) * env * min(k2, 12.) * .11;
    fo = max(fo, hq.w * exp(-a * .9) * (1. - smoothstep(.3, 1.1 + 1.1 * a, r))); }
  for (int i = 0; i < 3; i++) { vec4 hq = uPu[i]; float a = uTime - hq.z; if (hq.w <= 0. || a < 0. || a > 3.) continue; vec2 d = p - hq.xy; float r = length(d) + 1e-3, k2 = 9.81 * a * a / (4. * r * r), lam = 6.2832 / max(k2, 1e-3), ex = .5 + 2.2 * a;
    g += d / r * sin(k2 * r) * hq.w * exp(-a * 1.1) * exp(-r * r / (ex * ex)) * smoothstep(.04, .2, lam) * min(k2, 14.) * .1; }
  for (int i = 0; i < 4; i++) { vec4 l = uLeg[i]; if (l.z <= 0.) continue; vec2 d = p - l.xy; float r = length(d) + 1e-3; g += d / r * sin(r * 30. - uTime * 6.5 + l.w) * exp(-r * 2.6) * l.z * .3; fo = max(fo, l.z * .55 * (1. - smoothstep(.04, .15, r))); }
  vec3 r1 = rings(p, .5, 1.5, 0.), r2 = rings(p + 3.3, .86, 1.1, 5.); g += (r1.xy * .6 + r2.xy * .55) * uRn.x * lod; float pip = (r1.z + r2.z) * uRn.x * lod;
  vec2 q = p * .33 + vec2(uTime * .05, uTime * .035); g += (vec2(vn(q + vec2(.7, 0.)) - vn(q - vec2(.7, 0.)), vn(q + vec2(0., .7)) - vn(q - vec2(0., .7))) * .12 + (vec2(vn(p * 2.3 + uTime * .3), vn(p * 2.3 + 7. - uTime * .25)) - .5) * .06 * lod) * uRn.y;
  float gold = 0.;
  if (uCut.w > 0.) { float s = dot(p - uCut.xy, uCutD), cc = dot(p - uCut.xy, vec2(-uCutD.y, uCutD.x)), as = uCut.w - s / ${VF.toFixed(1)}; if (s > -3. && as > 0.) { float ac = abs(cc), wv = .7 + 1.6 * min(as, 5.), fr2 = 2.6 * as;
      fo = max(fo, exp(-ac * ac / (wv * wv)) * exp(-as * .3) * smoothstep(3., 9., s)); g += vec2(-uCutD.y, uCutD.x) * sign(cc) * sin((ac - fr2) * 1.7) * exp(-(ac - fr2) * (ac - fr2) / (4. + as * 3.)) * .3 * exp(-as * .25);
      gold = exp(-as * 5.) * exp(-ac * ac / 3.); } }
  if (uRing.w > 0.) { float r = length(p - uRing.xy), w = (r - uRing.z) / (.12 + uRing.z * .02); gold += uRing.w * exp(-w * w); g += (p - uRing.xy) / max(r, .01) * exp(-w * w * .3) * uRing.w * .2; }
  vec3 N = normalize(vec3(-g.x, 1., -g.y)); float cz = max(dot(N, V), 0.), F = .02 + .98 * pow(1. - cz, 5.);
  vec3 Rr = reflect(-V, N); Rr.y = abs(Rr.y) + .003; Rr = normalize(Rr); vec3 sky = skyC(Rr);
  { float mdz = atan(Rr.x, -Rr.z) - atan(uMoonD.x, -uMoonD.z); mdz = atan(sin(mdz), cos(mdz)); float mel = Rr.y - uMoonD.y; sky += vec3(.6, .66, .74) * exp(-(mdz * mdz * 60. + mel * mel * 9.) / .03) * uMk.x * (.5 + 1.0 * vn(p * 3.1 + uTime * 1.3) * lod2 + .4 * pip); }
  vec2 suv = gl_FragCoord.xy / (vec2(512., 384.) * uPs); vec4 m = texture2D(tMir, vec2(suv.x, 1. - suv.y) + N.xz * vec2(.05, .09)); sky = mix(sky, m.rgb * .9, m.a * uRn.w);
  vec3 col = sky * F + vec3(.01, .017, .028) * (1. - F) + vec3(.05, .06, .075) * pip * .5;
  vec3 tl = uBl.xyz - vW; float dl = length(tl); vec3 Ng = normalize(vec3(-g.x * 2.4 - (vn(p * 6.1 + uTime) - .5) * .2 * lod, 1., -g.y * 2.4 - (vn(p * 6.1 + 4. - uTime) - .5) * .2 * lod));
  float bl = uBl.w / (1. + dl * dl * .016); col += uBlC * (pow(max(dot(reflect(-V, Ng), tl / dl), 0.), 26.) * 1.5 + .03) * bl + uBlC * gold * .9;
  float ft = fo * smoothstep(.25, .75, fbm(p * 2.6 + uTime * .12) * .7 + voro(p * 3.3).x * .5); col = mix(col, vec3(.2, .25, .31) + vec3(.3, .34, .4) * uMk.x * .6 + uBlC * bl * .5, clamp(ft, 0., 1.) * .85);
  { vec3 Ns = normalize(vec3(-g.x * 3. - (vn(p * 9.3 + uTime * 1.7) - .5) * .5 * lod2, 1., -g.y * 3. - (vn(p * 9.3 + 5. - uTime * 1.5) - .5) * .5 * lod2)); col += vec3(.9, .95, 1.) * pow(max(dot(reflect(-V, Ns), uMoonD), 0.), 420.) * uMk.x * 1.6; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Sivet: tynne strå i klynger. Vinden bøyer dem (uWd), og de legger seg bort fra ham når han farer forbi (uGu: x, z, radius, styrke). Mørke, med en smal kant i måneskinnet. */
  const RDV = `attribute vec4 aP; varying vec3 vW; varying float vY, vSd; uniform float uTime; uniform vec4 uWd, uGu;
void main(){ float sd = aP.w, h = aP.z, ya = sd * 37., y = position.y, w = .03 * (1. - y * .8) * (.6 + sd); vec2 fx = vec2(cos(ya), sin(ya)); vec3 b = vec3(aP.x, -.15, aP.y);
  float sway = sin(uTime * (1.3 + sd) + sd * 20. + aP.x * .3) * .5 + .5; vec2 bend = uWd.xy * uWd.z * (.5 + .7 * sway) + fx.yx * .07 * (sd - .5);
  vec2 dg = b.xz - uGu.xy; float dgl = length(dg); bend += dg / max(dgl, .01) * uGu.w * (1. - smoothstep(0., uGu.z, dgl));
  vec3 wp = b + vec3(fx.x * position.x * w, y * h, fx.y * position.x * w) + vec3(bend.x, -dot(bend, bend) * .35, bend.y) * y * y * h; vW = wp; vY = y; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`;
  const RDF = `varying vec3 vW; varying float vY, vSd; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW); vec3 col = vec3(.014, .02, .02) * (.6 + .8 * vSd) * (.5 + vY) * uAb;
  col += vec3(.12, .14, .17) * uMk.x * pow(vY, 1.4) * (.25 + .75 * pow(max(dot(-V, uMoonD), 0.), 3.));
  vec3 tl = uBl.xyz - vW; col += uBlC * uBl.w / (1. + dot(tl, tl) * .03) * .16 * (.4 + vY);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Pælene og båten (mykt): mørkt, vått tre */
  const OBF = `varying vec3 vW, vN; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * 6. + vW.y * 9.);
  vec3 col = (vec3(.02, .022, .026) * (.6 + .8 * nz) * (.6 + .4 * N.y) + vec3(.05, .06, .075) * pow(1. - max(dot(N, V), 0.), 3.)) * uAb;
  col += vec3(.2, .23, .28) * uMk.x * pow(1. - max(dot(N, V), 0.), 2.) * max(dot(N, uMoonD) * .5 + .5, 0.);
  vec3 tl = uBl.xyz - vW; col += uBlC * uBl.w / (1. + dot(tl, tl) * .03) * .2 * max(dot(N, normalize(tl)) * .6 + .4, 0.);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Skodda: få, store slør som driver lavt over vannet. Tykt i midten (mørk kjerne), tynt i kantene, og kantene tar lyset. Hugget skyver dem til side (uCut). */
  const VEV = `attribute vec4 aP, aD; varying vec2 vQ; varying vec3 vW; varying float vSd, vA; uniform float uTime; uniform vec4 uCut, uVe; uniform vec2 uCutD;
void main(){ vec3 c = aP.xyz; c.x += mod(uTime * aD.z + aD.y * 90., 180.) - 90.; float al = 1.;
  if (uCut.w > 0.) { float s = dot(c.xz - uCut.xy, uCutD), cc = dot(c.xz - uCut.xy, vec2(-uCutD.y, uCutD.x)), as = uCut.w - s / ${VF.toFixed(1)}; if (s > -8. && as > 0.) { float k = exp(-abs(cc) / 34.), pu = 30. * (1. - exp(-as * .7)) * k; c.xz += vec2(-uCutD.y, uCutD.x) * sign(cc + .01) * pu; al = 1. - .8 * k * (1. - exp(-as * 1.2)); } }
  vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * aP.w * vec2(aD.x, 1.); vQ = position.xy; vSd = aD.y; vW = (inverse(viewMatrix) * mv).xyz; vA = al * uVe.x * aD.w * smoothstep(2., 9., -mv.z); gl_Position = projectionMatrix * mv; }`;
  const VEF = `varying vec2 vQ; varying vec3 vW; varying float vSd, vA; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
void main(){ float r = length(vQ * vec2(1., 1.25)) * 2., n = fbm(vQ * vec2(3.2, 2.1) + vSd * 17. + vec2(uTime * .02, 0.)), n2 = fbm(vQ * 6.5 + vSd * 5. - vec2(uTime * .035, uTime * .01));
  float a = smoothstep(1., .2, r) * smoothstep(.3, .78, n * .72 + n2 * .5) * vA * smoothstep(-.05, .5, vW.y); if (a < .004) discard;
  vec3 V = normalize(cameraPosition - vW); float thin = 1. - smoothstep(.05, .6, a), fw = pow(max(dot(-V, uMoonD), 0.), 2.5);
  vec3 c = mix(vec3(.03, .038, .05), vec3(.07, .086, .11), thin) * uAb + vec3(.3, .34, .4) * uMk.y * (.15 + .85 * fw) * (.3 + .7 * thin);
  vec3 tl = uBl.xyz - vW; c += uBlC * uBl.w / (1. + dot(tl, tl) * .02) * .22;
  c = mix(c, uFogC, fogK(vW) * .6); gl_FragColor = vec4(c * a, a); }`;
  /* Over-laget: dybden til stedet og figuren (K.over), så det som ligger bak dem, skjules, og det som går ned i vannet, tones mykt ut. */
  const OVG = `uniform sampler2D tOE, tOF; uniform vec2 uONF, uORes; uniform float uOK;
float linZ(float z){ return 2. * uONF.x * uONF.y / (uONF.y + uONF.x - (z * 2. - 1.) * (uONF.y - uONF.x)); }
float ovis(float soft){ vec2 uv = gl_FragCoord.xy / uORes; float zs = min(linZ(texture2D(tOE, uv).x), linZ(texture2D(tOF, uv).x)); return smoothstep(0., soft, zs - linZ(gl_FragCoord.z)) * uOK; }`;
  /* Regnet: streker som faller over hele myra, i en boks som følger kameraet. Det er vær: det følger aldri ham. uRa = (hvor mye 0–1, lengden, styrken, 0) */
  const RAV = `attribute vec4 aP; varying float vA; varying vec2 vQ; varying vec3 vW; uniform float uTime; uniform vec4 uRa; uniform vec3 uRv;
void main(){ vec3 box = vec3(44., 26., 44.), vel = uRv * (.8 + .4 * aP.w), c = mod(aP.xyz * box + vel * uTime - cameraPosition + box * .5, box) - box * .5 + cameraPosition, dir = normalize(vel);
  float L = uRa.y * (.7 + .6 * fract(aP.w * 3.7)), dist = length(c - cameraPosition), w = max(.007, dist * .0011); vec3 side = normalize(cross(dir, c - cameraPosition));
  vec3 wp = c + dir * (position.y - .5) * L + side * position.x * w; vW = wp; vQ = position.xy; vA = step(fract(aP.w * 7.31), uRa.x) * uRa.z * smoothstep(1., 3., dist) * (1. - smoothstep(30., 44., dist)); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`;
  const RAF = `varying float vA; varying vec2 vQ; varying vec3 vW; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${OVG}
void main(){ float a = (1. - abs(vQ.x) * 2.) * sin(3.1416 * clamp(vQ.y, 0., 1.)) * vA * ovis(.3); if (a < .004) discard; vec3 V = normalize(cameraPosition - vW);
  vec3 c = vec3(.13, .155, .2) * uAb + vec3(.4, .44, .52) * uMk.x * pow(max(dot(-V, uMoonD), 0.), 6.); vec3 tl = uBl.xyz - vW; c += uBlC * uBl.w / (1. + dot(tl, tl) * .05) * 1.2; gl_FragColor = vec4(c * a, a); }`;
  /* Spruten fra hovene: vannet blåses opp som en krone, et flak som rives opp fra toppen i fingre og faller. aE = (x, z, når, styrke), aF = (retningen han løper, frø, slag:
     0 galopp: kastet bakover · 1 rundt · 2 skliet: kastet framover som en baugbølge · 3 ringen fra forhovene: lav og vid). Mørkt vann med lys kant: aldri en hvit sky. */
  const CRV = `attribute vec4 aE, aF; varying vec2 vUv; varying float vAge, vSd, vS; varying vec3 vW; uniform float uT;
void main(){ float a = uT - aE.z, s = aE.w, sd = aF.z, life = (1.05 + .5 * s) * (aF.w > 1.5 && aF.w < 2.5 ? .7 : 1.); vUv = uv; vAge = a; vSd = sd; vS = s; if (a < 0. || a > life || s <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float th = uv.x * 6.2832, v = uv.y; vec2 dir = vec2(cos(th), sin(th)), back = -aF.xy; float bk = dot(dir, back), kd = aF.w;
  float dw = kd < .5 ? mix(.4, 1., pow(max(bk, 0.), 1.5)) + .15 * max(-bk, 0.) : kd < 1.5 ? 1. : kd < 2.5 ? mix(.25, 1.25, pow(max(-bk, 0.), 1.2)) : 1.;
  float jag = .82 + .36 * fract(sin(floor(uv.x * 24. + .5) * 12.9898 + sd * 78.2) * 43758.5);
  float vy = (3.6 + 3.2 * s) * dw * jag * (kd > 2.5 ? .4 : kd > 1.5 ? .62 : 1.), vr = (1.5 + 2.4 * s) * (kd > 2.5 ? 3.6 : 1.) * (.7 + .3 * dw);
  float hgt = max(v * (vy * a - 4.9 * a * a * (.35 + .65 * v)), 0.), rad = .16 * s + vr * a * (.35 + .65 * v) * (1. - .25 * a / life), dr = kd < .5 ? 1.3 * a * v : kd > 1.5 && kd < 2.5 ? -2.2 * a * v : 0.;
  vec3 w = vec3(aE.x + dir.x * rad + back.x * dr, hgt, aE.y + dir.y * rad + back.y * dr); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const CRF = `varying vec2 vUv; varying float vAge, vSd, vS; varying vec3 vW; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
${OVG}
void main(){ float life = 1.05 + .5 * vS, k = vAge / life, st = vn(vec2(vUv.x * 34. + vSd * 9., vUv.y * 3. - vAge * 2.2)), st2 = vn(vec2(vUv.x * 90. + vSd * 31., vUv.y * 7. - vAge * 4.));
  float e = vUv.y + (st - .5) * .55 + k * .55 - (.2 + .5 * k), al = (1. - smoothstep(0., .22, e)) * smoothstep(0., .06, vUv.y) * (.5 + .5 * st2) * (1. - smoothstep(.55, 1., k)) * ovis(.22); if (al < .012) discard;
  float rim = exp(-e * e / .012) + .35 * smoothstep(.7, .95, st2); vec3 V = normalize(cameraPosition - vW);
  vec3 c = (vec3(.028, .04, .056) * (.5 + .8 * st2) + vec3(.16, .2, .26) * rim) * uAb + vec3(.3, .34, .4) * uMk.x * rim * (.25 + .75 * pow(max(dot(-V, uMoonD), 0.), 2.));
  vec3 tl = uBl.xyz - vW; c += uBlC * min(uBl.w / (1. + dot(tl, tl) * .05), .8) * (.12 + .4 * rim); gl_FragColor = vec4(c * al, al * .8); }`;
  /* Dråpene: streker langs farten, kastet ut fra kronens kant. aE som over, aV = (fart x, y, z, frø) */
  const DRV = `attribute vec4 aE, aV; varying float vA; varying vec2 vQ; varying vec3 vW; uniform float uT;
void main(){ float a = uT - aE.z, life = .9 + .8 * fract(aV.w * 5.3); vQ = position.xy; if (a < 0. || a > life || aE.w <= 0.) { gl_Position = vec4(2., 2., 2., 1.); vA = 0.; return; }
  vec3 v0 = aV.xyz, c = vec3(aE.x, .05, aE.y) + v0 * a * (1. - .18 * a) + vec3(0., -4.9 * a * a, 0.), vel = v0 * (1. - .36 * a) + vec3(0., -9.81 * a, 0.); float sp = length(vel); vec3 dir = vel / max(sp, .01);
  float dist = length(c - cameraPosition), w = max(.016 + .03 * fract(aV.w * 9.1), dist * .0016), L = max(.1, sp * .04); vec3 side = normalize(cross(dir, c - cameraPosition));
  vec3 wp = c + dir * (position.y - .5) * L + side * position.x * w; vW = wp; vA = (1. - smoothstep(.6, 1., a / life)) * step(0., c.y) * smoothstep(.6, 2., dist); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`;
  const DRF = `varying float vA; varying vec2 vQ; varying vec3 vW; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${OVG}
void main(){ float a = (1. - abs(vQ.x) * 2.) * sin(3.1416 * clamp(vQ.y, 0., 1.)) * vA * ovis(.15); if (a < .01) discard; vec3 V = normalize(cameraPosition - vW);
  vec3 c = vec3(.17, .21, .27) * uAb + vec3(.5, .55, .64) * uMk.x * (.2 + .8 * pow(max(dot(-V, uMoonD), 0.), 3.)); vec3 tl = uBl.xyz - vW; c += uBlC * min(uBl.w / (1. + dot(tl, tl) * .06), .8) * .6; gl_FragColor = vec4(c * a, a); }`;
  /* Veggene etter hugget: to flak av vann langs hele linja til horisonten. De reises der fronten har passert (på et øyeblikk), blir hengende, rives opp og faller som regn. */
  const WLV = `attribute float aSd; varying vec2 vUv; varying float vAs, vS; varying vec3 vW; uniform vec4 uCut; uniform vec2 uCutD;
void main(){ float s = pow(uv.x, 1.7) * 540., as = uCut.w - s / ${VF.toFixed(1)}, v = uv.y; vUv = uv; vAs = as; vS = s + aSd * 13.; if (uCut.w <= 0. || as <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float H = mix(24., 12., smoothstep(40., 420., s)) * (.9 + .12 * sin(s * .13 + aSd * 2.) * sin(s * .031 + 1.)) * smoothstep(7., 17., s), rise = 1. - exp(-as / .22), fall = smoothstep(1.9, 5.6, as);
  float hgt = v * H * rise * (1. - .6 * fall * (.3 + .7 * v)), off = .6 + (1.3 + 5.5 * v * v) * (1. - exp(-as * .8)) * (1. + .2 * as) + 1.3 * v * sin(s * .21 + as * 1.3 + aSd);
  vec2 p = uCut.xy + uCutD * s + vec2(-uCutD.y, uCutD.x) * aSd * off; vec3 w = vec3(p.x, hgt, p.y); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const WLF = `varying vec2 vUv; varying float vAs, vS; varying vec3 vW; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
${OVG}
void main(){ float k = smoothstep(1.4, 5.8, vAs), y = vUv.y, st = vn(vec2(vS * 1.1, y * 4. + vAs * 2.2)), st2 = vn(vec2(vS * 3.7 + 7., y * 11. + vAs * 4.4)), big = vn(vec2(vS * .09, y * 1.3 - vAs * .25)), crest = vn(vec2(vS * .8, vAs * .7 + 3.)) * .65 + vn(vec2(vS * 3.3, vAs * 1.3)) * .35;
  float grp = vn(vec2(vS * .23, 5.)), topv = .76 + .16 * crest + .14 * pow(vn(vec2(vS * .17 + 9., vAs * .4)), 3.) - .5 * k, e = y + ((st - .5) * .13 + (st2 - .5) * .05) * (.4 + y) * (.35 + 1.3 * grp) - topv, edge = 1. - smoothstep(-.02, .1, e), holes = mix(1., smoothstep(.3, .62, st * .55 + big * .65 + (1. - y) * .25), k);
  float al = edge * holes * mix(1., .62, y) * (.72 + .28 * st2) * smoothstep(0., .02, y) * (1. - smoothstep(4.8, 6.2, vAs)) * ovis(.5); if (al < .012) discard;
  float rim = exp(-e * e / .02) * .55 + .3 * smoothstep(.75, .96, st2) + .5 * (1. - smoothstep(0., .07, y)); vec3 V = normalize(cameraPosition - vW);
  vec3 c = (vec3(.075, .105, .15) * (.5 + .9 * st2) + vec3(.12, .15, .19) * smoothstep(.55, .9, st) + vec3(.26, .32, .4) * rim) * uAb + vec3(.4, .45, .54) * uMk.y * (rim * .45 + .12) * (.2 + .8 * pow(max(dot(-V, uMoonD), 0.), 2.));
  c += uBlC * exp(-vAs * 3.) * exp(-abs(vS) / 30.) * (.25 + .6 * rim); c = mix(c, uFogC, fogK(vW) * .75); gl_FragColor = vec4(c * al, al * .96); }`;
  /* Røyken av vann langs hugget: få, store slør som stiger der fronten har passert, blir hengende og driver av. aP = (hvor langt ute, side, størrelse, frø), aD = (hvor høyt, hvor langt ut, forsinkelse, styrke) */
  const SPV = `attribute vec4 aP, aD; varying vec2 vQ; varying vec3 vW; varying float vSd, vA; uniform vec4 uCut; uniform vec2 uCutD;
void main(){ float as = uCut.w - aP.x / ${VF.toFixed(1)} - aD.z; vQ = position.xy; vSd = aP.w; if (uCut.w <= 0. || as <= 0. || as > 10.) { gl_Position = vec4(2., 2., 2., 1.); vA = 0.; return; }
  float gr = 1. - exp(-as / .8), sz = aP.z * (.35 + .65 * gr) * (1. + .05 * as); vec2 p = uCut.xy + uCutD * aP.x + vec2(-uCutD.y, uCutD.x) * aP.y * (1.5 + aD.y * gr + .5 * as + 1.1 * max(as - 2., 0.) * max(as - 2., 0.));
  vec3 c = vec3(p.x + .9 * as, aD.x * gr * (1. - .045 * as) + sz * .2, p.y); vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * sz * vec2(1.3, 1.); vW = (inverse(viewMatrix) * mv).xyz;
  vA = aD.w * smoothstep(0., .4, as) * (1. - smoothstep(3.6, 7.6, as)) * smoothstep(2., 7., -mv.z); gl_Position = projectionMatrix * mv; }`;
  const SPF = `varying vec2 vQ; varying vec3 vW; varying float vSd, vA; uniform vec4 uBl, uMk; uniform vec3 uBlC, uMoonD, uAb;
${CO}
${OVG}
void main(){ float r = length(vQ) * 2., n = fbm(vQ * 2.6 + vSd * 17. + vec2(0., -uTime * .05)), n2 = fbm(vQ * 6. + vSd * 5. + vec2(uTime * .03, uTime * .06));
  float a = smoothstep(1., .25, r) * smoothstep(.25, .8, n * .75 + n2 * .5) * vA * ovis(1.2); if (a < .004) discard; vec3 V = normalize(cameraPosition - vW); float thin = 1. - smoothstep(.05, .55, a), fw = pow(max(dot(-V, uMoonD), 0.), 2.);
  vec3 c = mix(vec3(.06, .08, .11), vec3(.12, .15, .19), thin) * uAb + vec3(.5, .56, .66) * uMk.y * (.25 + .75 * fw) * (.4 + .6 * thin); c = mix(c, uFogC, fogK(vW) * .6); gl_FragColor = vec4(c * a, a); }`;
  /* Bladet: sverdet som vokser ut av hornet. To flater i kors langs hornets akse. Mørk kjerne i rav, en smal, lys egg, og lys som renner langs eggen. uB = (lengden 0–1, styrken, slukker 0–1, 0) */
  const BLV = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BLF = `varying vec2 vUv; varying vec3 vW; uniform vec4 uB; uniform float uTime;
${OVG}
float hsh(float q){ return fract(sin(q * 91.7) * 43758.5); }
void main(){ float u = vUv.y, q = abs(vUv.x * 2. - 1.), wd = pow(max(1. - u, 0.), .55) * (.55 + .45 * smoothstep(0., .12, u)), x = q / max(wd, .001); if (x > 1.) discard;
  float edge = smoothstep(.55, .98, x), run = .6 + .4 * sin(u * 46. - uTime * 15.) * sin(u * 13. - uTime * 6.), die = step(uB.z, 1. - u + hsh(floor(u * 60.)) * .1);
  vec3 c = mix(vec3(.42, .15, .02), vec3(1., .8, .38), edge) * (.6 + .65 * edge * run) + vec3(1., .95, .8) * smoothstep(.88, 1., x) * .5; float a = (.82 + .18 * edge) * uB.y * die * ovis(.05); gl_FragColor = vec4(c * a, a * .9); }`;
  const GLF = `varying vec2 vUv; varying vec3 vW; uniform vec4 uB;
${OVG}
void main(){ float u = vUv.y, q = abs(vUv.x * 2. - 1.), a = (1. - q) * (1. - q) * smoothstep(0., .1, u) * (1. - smoothstep(.75, 1., u)) * uB.y * (1. - uB.z) * .34 * ovis(.3); gl_FragColor = vec4(vec3(1., .66, .24) * a, 0.); }`;
  /* Vannveggen over linsa på slaget: han farer forbi, og vannet han blåser opp, slår over kameraet. Et mørkt flak med lyse striper som går over bildet, og dråper som blir igjen. uL = (hvor langt 0–1, styrken, dråpene, 0) */
  const LNF = `varying vec2 vUv; uniform vec4 uL; uniform float uOK;
${CO}
void main(){ vec2 q = vUv; float x = q.x + (vn(vec2(q.y * 5., 3.)) - .5) * .4 + (vn(vec2(q.y * 23., 9.)) - .5) * .12, fr2 = uL.x * 1.9 - .35, sh = 1. - smoothstep(fr2 - .22, fr2 + .06, x);
  float st = vn(vec2(q.y * 46. + q.x * 9., q.x * 3. - uL.x * 9.)), st2 = vn(vec2(q.y * 150., q.x * 7. - uL.x * 15.)), a = sh * (.55 + .45 * st) * uL.y;
  vec3 c = vec3(.014, .022, .032) + vec3(.13, .16, .21) * smoothstep(.66, .97, st2) * st + vec3(.07, .09, .12) * exp(-pow((x - fr2) / .05, 2.));
  vec2 gq = q * vec2(9., 7.), gi = floor(gq), gf = fract(gq) - .5; float dr = h21(gi + 3.), dd = length(gf - (h22(gi) - .5) * .5 + vec2(0., uL.z * .2 * dr)), dp = smoothstep(.16 * dr, .16 * dr - .05, dd) * step(.55, dr) * uL.z;
  a *= uOK; gl_FragColor = vec4(c * a, a); }`;

  /* Hendelsene: hvert hovslag som blåser vann, regnet ut én gang fra løypa. [når, x, z, styrke, retning x, retning z, slag] */
  const EV = [];
  const mkEvents = () => { EV.length = 0; const add = (t, k, s, o, kd) => { const p = posAt(t), ps = psiAt(t), dx = sin(ps), dz = cos(ps); EV.push([t, p[0] + dx * (o || 0), p[1] + dz * (o || 0), s, dx, dz, kd || 0]); };
    for (let k = -40; k < 110; k++) { const t = beatAt(k); if (t < -2.5 || t > Q.LEN) continue; const r = runW(t); if (r < 0.5 || leapW(t) > 0.3) continue; const v = spdAt(t), s = (0.5 + 0.6 * c01(v / 18)) * (t < 6.2 ? 1.5 : 1);
      add(t, k, s, -0.3, 0); add(t + 0.36 * BEAT, k, s * 0.55, 0.55, 0); }
    add(4.5, 0, 0.9, 0.7, 2); add(Q.STOP, 0, 1.5, 0.8, 2); add(Q.STOP + 0.16, 0, 1.1, 0.9, 2); add(Q.STOP + 0.34, 0, 0.7, 0.9, 2);
    add(16.62 + 0.3, 0, 0.3, 0.75, 1); add(17.5 + 0.28, 0, 0.3, 0.75, 1); add(20.33, 0, 0.55, 0.6, 1); add(23.2 + 0.3, 0, 0.3, 0.75, 1);
    add(Q.GO, 0, 1.2, -0.3, 0); add(Q.OFF, 0, 1.5, -0.3, 0); add(Q.CUT + 0.44, 0, 1.2, 0.6, 2); add(Q.CUT + 0.62, 0, 0.9, 0.8, 2);
    add(Q.DIVE - 0.44, 0, 0.6, 0.7, 2); add(Q.LAND, 0, 1.25, 0.62, 3); add(Q.LAND, 0, 0.45, 0.62, 1);
    EV.sort((a, b) => a[0] - b[0]); };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), V2 = (x, y) => new T.Vector2(x, y), OV = S.OV = (() => { const u = K.postU(); return { tOE: u.tED, tOF: u.tFD, uONF: u.uNF, uORes: u.uRes, uOK: K.uv(1) }; })();   /* laget oppå (runde 0 i raid3d.js: S.over og K.postU): dybden til stedet og figuren, og vår egen uOK (1 − virvelen ut) */
    /* felles lys: månen, kløfta og bladet */
    const LU = S.LU = { uMoonD: K.uv(V3(...MOOND)), uGap: K.uv(V4(Math.atan2(CUTD[0], -CUTD[2]), 0.17, 0, 0)), uMk: K.uv(V4(0, 0, 0, 0)), uFl: K.uv(V4(0, -0.25, 0, 0)), uRf: K.uv(V4(0, 0, 0, 0)), uRfD: K.uv(V2(CUTD[0], CUTD[2])), uAb: K.uv(V3(2, 2.1, 2.2)), uBl: K.uv(V4(0, 2, 0, 0)), uBlC: K.uv(V3(1.0, 0.7, 0.27)), uCut: K.uv(V4(0, 0, 0, 0)), uCutD: K.uv(V2(CUTD[0], CUTD[2])) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), ovr = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU, OV), Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: false }, o || {}));
    const addM = (g, m, l) => { const q = new T.Mesh(g, m); q.frustumCulled = false; if (l != null) q.layers.set(l); S.scene.add(q); return q; };
    S.over = 1;
    S.sky = addM(new T.SphereGeometry(700, 48, 28), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* speilbildet: figuren (lag 1) og det som står i vannet (lag 3) tegnet fra et speilet kamera */
    S.mir = K.rt(512, 384); S.mcam = new T.PerspectiveCamera(40, 4 / 3, 0.3, 900);
    S.WU = { tMir: K.uv(S.mir.texture), uHoof: K.uv(Array.from({ length: 10 }, () => V4(0, 0, 0, 0))), uLeg: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uPu: K.uv([0, 1, 2].map(() => V4(0, 0, 0, 0))), uRn: K.uv(V4(1, 1, 0, 1)), uRing: K.uv(V4(0, 0, 0, 0)) };
    S.water = addM(new T.PlaneGeometry(3600, 3600).rotateX(-PI / 2), sh(VSD, WATF, S.WU));
    /* sivet: klynger ved bredden der vi står, og holmer av siv utover myra (aldri i løypa hans eller i huggets linje) */
    { const L = [], clump = (cx, cz, r, n, h, sd) => { for (let i = 0; i < n; i++) { const a = rnd(i, sd) * TAU, q = r * Math.sqrt(rnd(i, sd + 1)); L.push([cx + cos(a) * q, cz + sin(a) * q * 0.7, h * (0.55 + 0.6 * rnd(i, sd + 2)), rnd(i, sd + 3)]); } };
      clump(4.4, 13.6, 1.5, 150, 1.9, 11); clump(-0.9, 14.6, 1.3, 120, 1.8, 21); clump(9.6, 10.6, 1.7, 130, 2.0, 31); clump(-4.6, 12.4, 2.0, 150, 1.9, 41); clump(9.5, 15.5, 2.4, 150, 2.1, 51); clump(-9.0, 16.5, 2.8, 150, 2.1, 61);
      clump(-7.2, 6.2, 1.6, 90, 1.7, 71); clump(11.8, 7.8, 1.5, 80, 1.7, 81); clump(-13, 1.5, 2.2, 100, 1.8, 91); clump(21, -2, 2.6, 110, 1.9, 101); clump(-19, -14, 3.2, 120, 1.9, 111); clump(24, -22, 3.5, 120, 2.0, 121);
      clump(-30, -34, 4.5, 130, 2.0, 131); clump(34, -48, 5, 130, 2.0, 141); clump(-52, -64, 6, 120, 2.1, 151); clump(58, -70, 7, 120, 2.1, 161); clump(-78, -110, 9, 110, 2.2, 171); clump(30, -120, 8, 100, 2.2, 181); clump(-18, -150, 9, 90, 2.2, 191); clump(ISLE[0] - 6.5, ISLE[1] + 1.5, 2.6, 70, 1.7, 201); clump(ISLE[0] + 7, ISLE[1] - 0.5, 2.4, 60, 1.6, 211);
      const n = L.length, A = new Float32Array(n * 4); L.forEach((q, i) => A.set(q, i * 4));
      S.RU = { uWd: K.uv(V4(0.8, 0.5, 0.05, 0)), uGu: K.uv(V4(0, 0, 1, 0)) }; S.reeds = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 5).translate(0, 0.5, 0), n, { aP: [A, 4] }), sh(RDV, RDF, S.RU, { side: T.DoubleSide })); S.reeds.layers.enable(3); }
    /* pælene etter en brygge, og robåten som ligger halvt sunket (målestokken: 4 m) */
    { const wood = sh(VSD, OBF, {}, { side: T.DoubleSide }), post = (x, z, h, tl) => { const m = addM(new T.CylinderGeometry(0.075, 0.09, h + 0.5, 7).translate(0, (h - 0.5) / 2, 0), wood); m.position.set(x, 0, z); m.rotation.set(tl * 0.6, x, tl); m.layers.enable(3); return m; };
      [[5.6, 12.2, 1.0, 0.05], [6.1, 10.4, 0.8, -0.1], [6.5, 8.5, 1.1, 0.04], [7.0, 6.5, 0.7, 0.16], [7.5, 4.4, 0.9, -0.07], [8.0, 2.2, 0.5, 0.2], [4.5, 12.5, 0.9, -0.06], [5.0, 10.6, 0.6, 0.12], [5.5, 8.7, 0.95, -0.03]].forEach(q => post(q[0], q[1], q[2], q[3]));
      const g = new T.BoxGeometry(1.25, 0.5, 4.0, 6, 2, 14), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 - Math.pow(abs(z) / 2, 2.2), yb = (y + 0.25) / 0.5; P.setXYZ(i, x * (0.25 + 0.75 * k) * (0.55 + 0.45 * yb), y + 0.16 * Math.pow(abs(z) / 2, 2), z); } g.computeVertexNormals();
      const b = addM(g, wood); b.position.set(-7.8, -0.02, 5.2); b.rotation.set(0.05, -0.8, -0.3); b.layers.enable(3);
      const isl = addM(new T.SphereGeometry(1, 22, 10).scale(9.5, 0.6, 7), wood); isl.position.set(ISLE[0], -0.05, ISLE[1]); isl.layers.enable(3); }   /* holmen de tre står på */
    /* skodda */
    { const n = 34, A = new Float32Array(n * 4), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const far = i >= 14, z = far ? -40 - 220 * rnd(i, 301) : 8 - 46 * rnd(i, 302), sz = far ? 16 + 20 * rnd(i, 303) : 5 + 7 * rnd(i, 304);
        A.set([-90 + 180 * rnd(i, 305), sz * 0.22 + 0.3 * rnd(i, 306), z, sz], i * 4); D.set([2.4 + 1.6 * rnd(i, 307), rnd(i, 308), (0.25 + 0.5 * rnd(i, 309)) * (rnd(i, 310) > 0.5 ? 1 : 0.6), 0.5 + 0.5 * rnd(i, 311)], i * 4); }
      S.VU = { uVe: K.uv(V4(1, 0, 0, 0)) }; S.veil = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [A, 4], aD: [D, 4] }), sh(VEV, VEF, S.VU, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))); S.veil.renderOrder = 4; }
    /* regnet */
    { const n = 1700, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([rnd(i, 401), rnd(i, 402), rnd(i, 403), rnd(i, 404)], i * 4);
      S.RA = { uRa: K.uv(V4(1, 0.8, 0.3, 0)), uRv: K.uv(V3(1.6, -10.5, 0.8)) }; S.rain = addM(inst(T, new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), n, { aP: [A, 4] }), ovr(RAV, RAF, S.RA), 2); S.rain.renderOrder = 20; }
    /* spruten */
    mkEvents();
    { const n = EV.length, E = new Float32Array(n * 4), F = new Float32Array(n * 4); EV.forEach((q, i) => { E.set([q[1], q[2], q[0], q[3]], i * 4); F.set([q[4], q[5], rnd(i, 501), q[6]], i * 4); });
      S.CU = { uT: K.uv(0) }; S.crown = addM(inst(T, new T.PlaneGeometry(1, 1, 24, 6).translate(0.5, 0.5, 0), n, { aE: [E, 4], aF: [F, 4] }), ovr(CRV, CRF, S.CU), 2); S.crown.renderOrder = 12;
      const M = 16, m = n * M, E2 = new Float32Array(m * 4), V = new Float32Array(m * 4); EV.forEach((q, i) => { for (let j = 0; j < M; j++) { const k = i * M + j, a = rnd(k, 511) * TAU, kd = q[6], bx = -q[4], bz = -q[5], dx = cos(a), dz = sin(a), bk = dx * bx + dz * bz;
          const dw = kd === 0 ? 0.4 + 0.8 * Math.pow(max(bk, 0), 1.5) : kd === 2 ? 0.3 + 1.0 * Math.pow(max(-bk, 0), 1.2) : 1, sp = (1.6 + 3.4 * rnd(k, 512)) * (0.6 + 0.7 * q[3]) * (kd === 3 ? 2.2 : 1), up = (3.2 + 5.5 * rnd(k, 513)) * (0.5 + 0.6 * q[3]) * dw * (kd === 3 ? 0.5 : 1);
          E2.set([q[1] + dx * 0.2, q[2] + dz * 0.2, q[0] + 0.05 * rnd(k, 514), q[3]], k * 4); V.set([dx * sp + (kd === 0 ? bx * 1.5 : kd === 2 ? -bx * 2.6 : 0), up, dz * sp + (kd === 0 ? bz * 1.5 : kd === 2 ? -bz * 2.6 : 0), rnd(k, 515)], k * 4); } });
      S.drops = addM(inst(T, new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), m, { aE: [E2, 4], aV: [V, 4] }), ovr(DRV, DRF, S.CU), 2); S.drops.renderOrder = 13; }
    /* veggene etter hugget */
    { const g0 = new T.PlaneGeometry(1, 1, 140, 10).translate(0.5, 0.5, 0), n0 = g0.attributes.position.count, g = new T.BufferGeometry(), P = new Float32Array(n0 * 6), Uu = new Float32Array(n0 * 4), Sd = new Float32Array(n0 * 2), I = [];
      for (let k = 0; k < 2; k++) { P.set(g0.attributes.position.array, k * n0 * 3); Uu.set(g0.attributes.uv.array, k * n0 * 2); for (let i = 0; i < n0; i++) Sd[k * n0 + i] = k ? 1 : -1; for (const i of g0.index.array) I.push(i + k * n0); }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(Uu, 2)); g.setAttribute('aSd', new T.BufferAttribute(Sd, 1)); g.setIndex(I);
      S.walls = addM(g, ovr(WLV, WLF, {}), 2); S.walls.renderOrder = 10; }
    { const n = 46, A = new Float32Array(n * 4), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const j = floor(i / 2), sd = i % 2 ? 1 : -1, sa = 10 + 520 * Math.pow(j / 22, 1.8);
        A.set([sa, sd, 9 + 0.03 * sa + 5 * rnd(i, 601), rnd(i, 602)], i * 4); D.set([5 + 6 * rnd(i, 603), 4 + 5 * rnd(i, 604), 0.1 + 0.5 * rnd(i, 605), 0.5 + 0.25 * rnd(i, 606)], i * 4); }
      S.spray = addM(inst(T, new T.PlaneGeometry(1, 1), n, { aP: [A, 4], aD: [D, 4] }), ovr(SPV, SPF, {}), 2); S.spray.renderOrder = 11; }
    /* bladet: to flater i kors (lengden langs y), og gløden rundt som har bladets form */
    { const g = new T.BufferGeometry(), a = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), b = a.clone().rotateY(PI / 2), P = new Float32Array(24), Uu = new Float32Array(16); P.set(a.attributes.position.array, 0); P.set(b.attributes.position.array, 12); Uu.set(a.attributes.uv.array, 0); Uu.set(b.attributes.uv.array, 8);
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(Uu, 2)); g.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]);
      S.BU = { uB: K.uv(V4(0, 0, 0, 0)) }; S.blade = addM(g, ovr(BLV, BLF, S.BU), 2); S.blade.renderOrder = 15; S.bglow = addM(g, ovr(BLV, GLF, S.BU, K.blend.add()), 2); S.bglow.renderOrder = 14; }
    /* vannveggen over linsa */
    S.LN = { uL: K.uv(V4(0, 0, 0, 0)) }; S.lens = addM(new T.PlaneGeometry(2, 2), K.shader('varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', LNF, Object.assign(S.LN, { uOK: OV.uOK }), Object.assign(K.blend.soft(), { depthTest: false })), 2); S.lens.renderOrder = 30; };

  /* figuren får bladets lys som et punktlys i tre harde trinn (stilen er låst: tre toner) */
  const figPatch = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 2, 0, 0)), uPlC: K.uv(new T.Vector3(1.0, 0.7, 0.27)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl; uniform vec3 uPlC;\nvoid main(){').replace(a, a + ' { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)) * .8 + .2, 0.) * uPl.w / (1. + dot(dq, dq) * .05); col += base * uPlC * (step(.08, lq) * .18 + step(.22, lq) * .3 + step(.5, lq) * .5); }');
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Stedet for hvert bilde ---------- */
  const bladeLen = t => t < Q.BLADE ? 0 : (0.3 * (1 - Math.exp(-(t - Q.BLADE) / 0.12)) + 0.7 * sm5((t - Q.SWELL + 0.2) / 2.4)) * (1 + 0.05 * sin(TAU * 1.1 * t));
  const bladeOn = t => t < Q.BLADE - 0.02 ? 0 : t < Q.CUT + 0.1 ? 1 : max(0, 1 - (t - Q.CUT - 0.1) / 0.5);
  const FLASH = [2.4, 5.6], flashAt = t => { let v = 0; for (const q of FLASH) { const a = t - q; if (a > 0 && a < 3) v += Math.exp(-a / 0.2) + 0.4 * Math.exp(-a / 0.8); } return v; };
  const gapAt = t => sm5((t - Q.SPLIT + 0.25) / 3.0), moonAt = t => sm5((t - Q.MOON + 1.0) / 1.6), hazeAt = t => sm5((t - Q.SPLIT + 0.1) / 2.2);
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, mo = ar ? 1 : moonAt(t), gp = ar ? 1 : gapAt(t), hz = ar ? 1 : hazeAt(t), cut = ar ? 99 : t - Q.CUT, rfT = ar ? 30 : t - Q.CUT - 0.3;
    /* lyset: en uværsnatt der skyene lyses bakfra av månen vi ikke ser, og så månen selv når skydekket revner (Jazz 11.12: bare de mest intense skal være så mørke) */
    U.uFog.value.set(mix(46, 80, gp), mix(340, 600, gp), mix(0.95, 0.86, gp)); U.uKey.value.set(-0.25, 0.8, 0.5).normalize(); U.uRim.value.set(MOOND[0], 0.3, MOOND[2]).normalize(); U.uRimK.value = mix(0.7, 1, mo);
    U.uKeyC.value.setRGB(mix(0.56, 0.7, mo), mix(0.63, 0.78, mo), mix(0.76, 0.94, mo)); U.uShC.value.setRGB(mix(0.19, 0.24, mo), mix(0.23, 0.29, mo), mix(0.32, 0.4, mo)); U.uRimC.value.setRGB(mix(0.5, 0.92, mo), mix(0.6, 0.97, mo), mix(0.76, 1.0, mo));
    U.uFogC.value.setRGB(mix(0.105, 0.115, hz), mix(0.135, 0.15, hz), mix(0.185, 0.205, hz));
    if (has('plys')) { U.uKeyC.value.setRGB(1, 1, 1); U.uShC.value.setRGB(0.5, 0.52, 0.56); }
    LU.uGap.value.z = gp; LU.uGap.value.w = gp * 0.8; LU.uMk.value.set(mo, hz, hz, 0); LU.uAb.value.set(mix(2.0, 2.2, mo), mix(2.1, 2.3, mo), mix(2.25, 2.45, mo));
    LU.uRf.value.set(S.cutO[0], S.cutO[1], rfT > 0 ? 170 * sm5(rfT / 6.5) : 0, rfT > 0 ? 420 * rfT : 0);
    { const fl = ar ? 0 : flashAt(t); LU.uFl.value.x = fl; if (fl > 0) { U.uRimC.value.multiplyScalar(1 + 0.8 * fl); U.uFogC.value.multiplyScalar(1 + 0.4 * fl); } }
    LU.uCut.value.set(S.cutO[0], S.cutO[1], 0, cut > 0 ? cut : 0);
    /* regnet: tungt først, og etter hugget faller veggene som regn før det letner */
    const rb = ar ? 0.14 : mix(1, 0.12, sm5((t - Q.MOON + 1.5) / 4.5)) + 0.5 * bump(t, Q.CUT + 1.4, Q.CUT + 2.6, Q.CUT + 4.5, Q.CUT + 7), wind = 1.6 + 0.5 * sin(t * 0.21);
    S.RA.uRa.value.set(min(1, rb), 0.75 + 0.3 * bump(t, Q.CUT + 1.2, Q.CUT + 2.4, Q.CUT + 4.5, Q.CUT + 7), 0.4, 0); S.RA.uRv.value.set(wind, -10.5, 0.8);
    S.WU.uRn.value.set(min(1, rb), 1, 0, has('nomir') ? 0 : 1); S.RU.uWd.value.set(0.85, 0.5, 0.05 + 0.015 * sin(t * 0.7), 0);
    S.VU.uVe.value.x = 1; S.CU.uT.value = ar ? 999 : t;
    /* ringene etter hovslagene: de ti siste */
    { let k = 0; const A = S.WU.uHoof.value; if (!ar) for (let i = EV.length - 1; i >= 0 && k < 10; i--) { const q = EV[i]; if (q[0] > t) continue; if (t - q[0] > 8) break; A[k++].set(q[1], q[2], q[0], q[3]); } for (; k < 10; k++) A[k].set(0, 0, 0, 0); }
    { let pt = -9; for (const q of Q.PULSE) if (q <= t) pt = q; const PP = [[-0.7, 12.3], [-2.0, 13.2], [0.1, 11.4]]; S.WU.uPu.value.forEach((v, i) => v.set(PP[i][0], PP[i][1], pt + 0.03 * i, ar || t > Q.HIT ? 0 : 0.4 + 0.12 * Q.PULSE.indexOf(pt))); }
    S.OV.uOK.value = 1 - c01((G3D.out || 0) * 1.25);
    S.t = t; };
  /* det som leses av figuren og kameraet (etter at benene er satt og kameraet står): speilbildet, bladet på hornet, lyset fra det, ringene rundt beina */
  const late = (S, t, cq, ar) => { const T = S.T, cp = K.camPos(); S.sky.position.copy(cp);
    const mc = S.mcam; mc.fov = cq[6]; mc.position.set(cq[0], -cq[1], cq[2]); mc.up.set(0, 1, 0); mc.lookAt(cq[3], -cq[4], cq[5]); mc.updateProjectionMatrix();
    S.blade.visible = S.bglow.visible = false; if (ar) { K.draw(S.mir, S.scene, mc, [3]); return; }
    K.draw(S.mir, S.scene, mc, [1, 3]);
    const k = S.kin, L = S.WU.uLeg.value; for (let i = 0; i < 4; i++) { const h = S.hoof[i]; L[i].set(h[0], h[2], k.sink * (h[1] < 0.2 ? 1 : 0) * (0.35 + 0.65 * c01(1 - k.v / 2)), i * 1.7); }
    S.RU.uGu.value.set(k.p[0], k.p[1], 5.5, 0.5 * c01(k.v / 14));
    const on = bladeOn(t), bl = bladeLen(t), hn = hornPt(S, 1), A = hn[0], B = hn[1], ax = new T.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), Lm = 0.55 + 4.6 * bl;
    const fl = 1 + 0.08 * X.noise(t, 5, 7), bli = t < Q.BLADE - 0.5 ? 0 : t < Q.BLADE ? 0.5 * bump(t, Q.BLADE - 0.5, Q.BLADE - 0.36, Q.BLADE - 0.2, Q.BLADE - 0.02) : on * (0.5 + 0.6 * bl) * fl + 1.6 * hit(t, Q.CUT, 0.35);
    S.LU.uBl.value.set(A[0] + ax.x * Lm * 0.5, A[1] + ax.y * Lm * 0.5, A[2] + ax.z * Lm * 0.5, bli); S.PL.uPl.value.copy(S.LU.uBl.value); S.PL.uPl.value.w = bli * 1.3;
    if (on > 0 && bl > 0.01) { for (const m of [S.blade, S.bglow]) { m.visible = true; m.position.set(A[0], A[1], A[2]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), ax); } S.blade.scale.set(0.1 + 0.05 * bl, Lm, 0.1 + 0.05 * bl); S.bglow.scale.set(0.9 + 0.6 * bl, Lm * 1.1, 0.9 + 0.6 * bl);
      S.BU.uB.value.set(bl, min(1, on * 1.5) * fl, 1 - on, 0); }
    /* lysringen over vannet når hornet blinker (kortet: en ring av lys vokser ut rundt hodet) */
    { const a = t - (Q.BLADE - 0.45); S.WU.uRing.value.set(k.p[0], k.p[1], a > 0 ? 0.6 + 9 * a : 0, a > 0 && a < 1.6 ? (1 - a / 1.6) * 0.9 : 0); }
    S.horn = hn; };

  const TRN = ['cobalion', 'terrakion', 'virizion'], TRIO = [[0.56, 0, 0, 16], [0.7, -4.4, 1.5, 31], [0.67, 4.1, 1.1, 3]], ISLE = [CUTP[0] + CUTD[0] * 95 + CUTD[2] * 16, CUTP[1] + CUTD[2] * 95 - CUTD[0] * 16];
  let TRok = false; try { if (G3D.src) Promise.all(TRN.map(n => Promise.resolve(G3D.src(n + '.glb')))).then(u => { TRok = u.every(Boolean); }, () => {}); } catch (_) {}   /* verktøysidene har ikke PACK: der spør vi motorens kilde */
  const hasTrio = () => { if (has('alene')) return false; try { return TRok || (typeof PACK !== 'undefined' && !!PACK.man && TRN.every(n => PACK.man['3d'].f.indexOf(n + '.glb') >= 0)); } catch (_) { return false; } };
  const ENV = { rim: '#5a7090', glow: '#000000', fog: '#0a0e15', glowH: 1, ink: '#020409' };
  const mkFig = (K, T, S) => { const gl = K.model('keldeo'); if (!gl) throw new Error('keldeo.glb mangler i pakken');
    const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); S.PL = figPatch(T, f); mkPlants();
    S.trio = []; TRN.forEach((n, i) => { const g = K.model(n); if (!g) return; const q = TRIO[i], t3 = K.figure(g, { id: 240 + i }); t3.root.scale.setScalar(q[0]); t3.root.position.set(ISLE[0] + q[1], 0.46, ISLE[1] + q[2]); t3.root.rotation.y = q[3] * RAD; S.scene.add(t3.root); S.figs.push(t3); S.trio.push(t3); }); };

  /* ---------- Kameraene: der et menneske kunne stått, lavt, mest på stativ. ---------- */
  const kp = t => { const p = posAt(t); return [p[0], 1.0, p[1]]; }, KF = X.follow(t => kp(t), { f: 2.2, z: 0.9, t0: -1, mf: 1 });
  const CUT = [0, 4.2, 8.0, Q.HIT + 0.13, 13.9, 15.25, 17.45, 19.4, 21.15, 23.2, Q.GO + 4 * BEAT - 0.04, Q.MOON, Q.MOON + 2.6, Q.DIVE - 0.2];
  const SRC = [
    /* 1 myra om natta: regnet, sivet, pælene, og langt ute en rekke sprut langs horisonten */
    t => { const k = sm5(t / 4.6); return [mix(-4.6, -4.2, k), 1.7, mix(22.2, 21.6, k), 4, 3.0, -60, 40]; },
    /* 2 lang linse: han stopper, og ser hit */
    t => { const f = KF(min(t, 7.6)); return [3, 1.6, 20, f[0], 1.35, f[2], 6.2]; },
    /* 3 lavt i sivet: vannet dirrer, og han kommer fra siden og farer forbi linsa på slaget */
    t => { const f = KF(t), k = sm5((t - 9.4) / 1.5); return [1.2, 0.45, 13.4, mix(-24, f[0], 0.3 + 0.5 * k), 1.0, mix(3.5, f[2], 0.3 + 0.5 * k), 47]; },
    /* 4 vi snur oss etter ham: buen rundt oss, og skliet */
    t => { const f = KF(t); return [0.3, 1.6, 15.6, f[0], 1.0, f[2], 42]; },
    /* 5 han står i det grunne vannet og ser på oss */
    t => { const k = sm5((t - 13.9) / 1.4); return [mix(1.0, 1.2, k), 1.2, mix(5.2, 4.8, k), 2.6, 1.0, -4.6, 31]; },
    /* 6 øyet */
    t => { const k = sm5((t - 15.25) / 2.2); return [mix(5.5, 5.35, k), 1.36, mix(-2.35, -2.5, k), 2.9, 1.5, -3.86, 23]; },
    /* 7 urolig: skraper i vannet, kaster med hodet, og snur seg */
    t => [-1.6, 1.05, 4.6, 2.5, 0.95, -4.6, 35],
    /* 8 bak ham: han har snudd seg mot skodda */
    t => { const k = sm5((t - 19.4) / 1.8); return [mix(6.4, 6.0, k), 0.75, mix(0.9, 0.5, k), 2.3, 1.25, -6.2, 40]; },
    /* 9 bladet vokser ut av hornet */
    t => { const k = sm5((t - 21.15) / 2.1); return [mix(5.5, 5.2, k), 1.3, mix(-7.9, -7.6, k), 2.45, 1.9 + 0.35 * k, -5.8, 31]; },
    /* 10 lavt bak ham: det lange bladet, og han setter bakbeina under seg */
    t => { const k = sm5((t - 23.2) / 2.8); return [mix(5.6, 5.2, k), 0.6, mix(2.6, 2.2, k), 2.0, mix(1.8, 2.3, k), -9, 42]; },
    /* 11 det store bildet: kameraet står lavt og stille. Løpet, spranget, hugget, veggene som reises til horisonten, blir hengende og faller, og skodda som kløyves */
    t => { const k = sm5((t - Q.CUT - 1.2) / 3.6), o = [STAND[0] + CUTD[0] * 21.2, STAND[1] + CUTD[2] * 21.2], px = -CUTD[2], pz = CUTD[0], a = mix(8, 120, k); return [o[0] + px * 22 - CUTD[0] * 16, 0.7, o[1] + pz * 22 - CUTD[2] * 16, o[0] + CUTD[0] * a, mix(5.2, 9.5, k), o[1] + CUTD[2] * a, 46]; },
    /* 12 månen i kløfta, lyset over vannet, og han som snur seg langt der ute */
    t => { const k = sm5((t - Q.MOON) / 2.6); return [mix(3.4, 3.1, k), 1.25, mix(4.2, 3.7, k), -1.6, mix(4.6, 3.9, k), -60, 25]; },
    /* 13 han kommer tilbake langs lysstripa */
    t => { const f = KF(t); return [2.3, 0.6, 7.6, mix(0.4, f[0], 0.7), 1.25, mix(-12, f[2], 0.7), 33]; },
    /* 14 trukket ut før skriket: han steiler i motlyset, og forhovene slår ned */
    t => { const k = sm5((t - Q.DIVE + 0.2) / 2.4); return [0.5, mix(1.2, 1.25, k), mix(9.6, 9.3, k), 0.9, 1.85, -0.6, 35]; }];
  const RIG = ['kran', 'stativ', 'stativ', 'hand', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ'], S0 = {};
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 5 * i, f: i === 3 ? 3.2 : 1.6, z: 1, amp: i === 10 || i === 13 ? 0.5 : 1 }));
  const lensAt = t => { const a = t - (Q.HIT - 0.04); return a < 0 || a > 0.9 ? [0, 0, 0] : [min(1, a / 0.2), a < 0.3 ? 1 : 1 - sm5((a - 0.3) / 0.55), 0]; };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), k = S.kin; let q = LIVE[i](t);
    if (has('side')) { const p = k.p, d = +(W.KELD || 6.5), ps = has('fast') ? 0 : k.psi, sd = has('front') ? 0 : 1; q = [p[0] + d * cos(ps) * sd + d * sin(ps) * (1 - sd), k.hipY + 0.2, p[1] - d * sin(ps) * sd + d * cos(ps) * (1 - sd), p[0], k.hipY + 0.05, p[1], 30]; }
    if (W.SKCAM) q = W.SKCAM; K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t, q, 0); S0.head = headPt(S, 0, 0.35, 0.5); S0.hornA = S.horn[1];
    const P = S.post, ln = lensAt(t); S.LN.uL.value.set(ln[0], ln[1], ln[2], 0); S.lens.visible = ln[1] > 0 || ln[2] > 0; P.vig = 0.55;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.8);
    if (i === 2) P.sh = X.hks(S, t, Q.PULSE, 0.3, 0.16, 'f') + X.hk(S, t, Q.HIT, 0.7, 1.5, 's');
    if (i === 3) P.sh = X.hk(S, t, Q.STOP, 0.6, 0.5, 's', [5.4, 0, -6.2]);
    if (i === 9) P.sh = X.hk(S, t, Q.GO, 0.6, 0.6, 's', [STAND[0], 0, STAND[1]]); if (i === 10) P.sh = X.hk(S, t, Q.CUT, 1.4, 2.2, 'e', [0, 2, -26]) + X.rk(S, 0.22 * bump(t, Q.CUT, Q.CUT + 0.3, Q.CUT + 2.2, Q.CUT + 4.2), 2.2);
    if (i === 13) { P.sh = X.hk(S, t, Q.LAND, 0.8, 1.6, 'f', [END[0], 0, END[1]]); S.mth = headPt(S, 0, 0.1, 0.95); }
    if (W.HOOK) W.HOOK(S); }]);

  const BED = 'sfx/natur/keldeo_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  G3D.def('c3:647', { len: Q.LEN, hold: 1, R: Q.CRY, at: -PRE, mus: { get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, get models() { return hasTrio() ? ['keldeo'].concat(TRN) : ['keldeo']; }, edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T, cutO: [STAND[0] + CUTD[0] * 21.2, STAND[1] + CUTD[2] * 21.2] }; mkBodyPre(); place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { stage(S, t, 0); S.rw = bump(t, Q.CRY - 0.08, Q.CRY + 0.06, Q.CRY + 0.75, Q.CRY + 1.0); setKel(S, t); { const k = 1 - sm5((t - Q.SPLIT - 0.2) / 2.6), fc = K.U().uFogC.value; for (const q of S.trio) { q.root.visible = t >= Q.SPLIT + 0.2; q.set('uFlK', k); q.set('uFlC', [fc.r, fc.g, fc.b]); } } const bk = (t % 4.3 < 0.11) || (t > 15.5 && t < 15.62) ? 0.5 : 0; S.f.eye(0, bk, 0.32); },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, teksten, navnet og lydene ---------- */
  const SKIN = { bg: '#05090f', top: '#9cc4e8', bot: '#1c3a5c', cap: '#c4dcf4', grad: ['#f6fbff', '#a8d0f0', '#4a86c0'], lv: '#e0f0ff', ink: [4, 8, 16] };
  const LINE = 'The youngest sword trains alone.', CPS = 22, LT0 = 1.0, LOUT = 4.0;
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#d6e6f4'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.keltekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 880 : 784, i / CPS, 0.042, 0.07, 'square'); } } return []; };
  X.snd.kelhov = k => { if (hasT()) tone(70 + 14 * (k || 0), 0, 0.16, 0.05 + 0.03 * (k || 0), 'sine', 40); return [10 + 6 * (k || 0)]; };
  X.snd.kelpass = () => { pks('Hydro Pump', 0.5, { rate: 0.8, len: 1.8, fade: 1.2 }); pks('Aqua Jet', 0.4, { rate: 0.9, len: 1.2, fade: 0.8 }); return [60, 30]; };
  X.snd.kelstop = () => { pks('Surf', 0.35, { rate: 1.1, len: 1.4, fade: 1.0 }); return [30]; };
  X.snd.kelblad = () => { pks('Sacred Sword', 0.4, { rate: 0.8, len: 1.6, fade: 1.2 }); return [20]; };
  X.snd.kelhugg = () => { pks('Secret Sword', 0.75, { rate: 0.85, len: 2.6, fade: 1.6 }); pks('Hydro Pump', 0.5, { rate: 0.55, len: 3.2, fade: 2.4 }); if (hasT()) tone(38, 0, 2.6, 0.24, 'sine', 24); return [220, 60, 160]; };
  X.snd.kelfall = () => { pks('Surf', 0.5, { rate: 0.6, len: 4, fade: 3 }); return [40, 40]; };
  X.snd.kelned = () => { pks('Aqua Jet', 0.55, { rate: 0.7, len: 1.6, fade: 1.1 }); if (hasT()) tone(46, 0, 0.9, 0.2, 'sine', 30); return [120]; };
  X.sfx.push('Hydro Pump', 'Aqua Jet', 'Surf', 'Sacred Sword', 'Secret Sword');
  const CUES = [].concat(Q.PULSE.map((q, i) => [q, 'kelhov', i]), [[Q.HIT, 'kelpass'], [Q.STOP, 'kelstop'], [Q.BLADE, 'kelblad'], [Q.CUT, 'kelhugg'], [Q.CUT + 1.9, 'kelfall'], [Q.CRY, 'cry'], [Q.LAND, 'kelned']]);
  const REG = { spid: 647, skin: SKIN, get cues() { return iPakken(BED) ? [[Q.CRY, 'cry']] : CUES; }, roar: () => Q.CRY,
    look(S, t, P, q) { const mo = moonAt(t); P.bloom = 0.3 + 0.14 * bladeOn(t); P.bloomT = 0.55; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.55; P.vigc = '#020510'; P.grain = 0.03; P.grade = { tint: '#e4eeff', sat: 1.06, con: 1.0, lift: '#04070d', exp: +(dbg().KEXP || 1) };
      if (mo > 0.05 && !has('side')) { const m = K.proj(K.camPos().x + MOOND[0] * 600, K.camPos().y + MOOND[1] * 600, K.camPos().z + MOOND[2] * 600); if (m.z < 1 && m.x > -80 && m.x < 592) P.rays = { x: m.x / 512, y: m.y / 384, a: 0.2 * mo, len: 0.7 }; } },
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Keldeo', skin: SKIN })); },
    fx(S, t, P, q) { if (P.bulge) P.bulge.a = 0; { const u = t - Q.LAND, p = K.proj(END[0], 0.3, END[1]); if (u >= 0 && u < 0.6 && p.z < 1) (P.shock || (P.shock = [])).push({ x: p.x, y: p.y, r: 30 + u * 520, w: 26 + 40 * u, a: 16 * (1 - u / 0.6) }); } } };
  /* ---------- v1 (den mørke, godkjent 11.12 før v2) bak en nøkkel: G3D.alt[647] = 'mørk' (eller 'mork', 'v1'; live: &gammel=mørk) spiller c3/647v1.js i stedet.
     Fila hentes bare da, og finnes også alene som 'c3:v1_647' når den er hentet. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f647 = X.f647 || {}; X.r647 = (ver, d) => { X.f647[ver] = grab('c3:' + ver + '_647', d); };
  const altV = () => has('mørk') || has('mork') || has('v1') ? 'v1' : '', altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f647[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '647' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 647' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:647', REG), draw0 = F.draw, pre0 = F.pre, old = () => { const v = altV(); return v && X.f647[v] && G3D.isReady('c3:' + v + '_647') ? X.f647[v] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_647')) : pre0(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues : REG.cues; }, configurable: true }); }


  /* ---------- Arenaen i kampen ('c3:647a'): myra slik filmen sluttet. Skodda er kløyvd, månen står lavt i kløfta til venstre for ham, lyset ligger som en stripe over det
     svarte vannet, og det regner lett. Han er Gen 5-bildet lyst av stedet: kaldt kantlys fra månen. Når stedet slår til (Raging Tide), går en ring over vannet. ---------- */
  const AHOME = [END[0], 0, END[1]], ACAM = [0.4, 1.5, 10.4, 0.4, 1.5, -2, 36];   /* månen står til venstre for ham, ikke bak ham (ingenting bak bildet av ham som konkurrerer) */
  if (typeof ARENA !== 'undefined') ARENA.def(647, { yh: 196, use: [], pose: { cz: 1, k: 1.06, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#04070d'); gr.addColorStop(0.7, '#0a1018'); gr.addColorStop(1, '#10161f'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#0c1219'); gf.addColorStop(1, '#04070c'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(647, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T, cutO: [STAND[0] + CUTD[0] * 21.2, STAND[1] + CUTD[2] * 21.2] }; mkBodyPre(); place(T, S); S.lens.visible = false; S.crown.visible = false; S.drops.visible = false; S.walls.visible = false; S.spray.visible = false; return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1; stage(S, Q.LEN + 8, 1); S.LU.uBl.value.w = 0; S.LU.uCut.value.w = 0;
      S.WU.uHoof.value[0].set(AHOME[0], AHOME[2], fa >= 0.45 ? K.U().uTime.value - (fa - 0.45) : 0, fa >= 0.45 ? 1.6 : 0); S.WU.uLeg.value.forEach((l, i) => l.set(AHOME[0] + (i % 2 ? -0.11 : 0.11), AHOME[2] + (i < 2 ? -0.1 : 0.45), 0.8, i * 1.7));
      S.RA.uRa.value.set(0.14 + 0.7 * rg, 0.75, 0.4, 0); S.RA.uRv.value.set(1.6 + 5 * rg, -10.5, 0.8); S.WU.uRn.value.set(0.14 + 0.7 * rg, 1 + rg, 0, 1); S.rg = rg; S.fa = fa; late(S, t, [S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv], 1); },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, zap = S3.fa >= 0.45 ? Math.exp(-(S3.fa - 0.45) * 2) : 0;
      C.lightSet({ amb: '#7c8cac', sat: 0.97, lift: '#03060b', lights: [{ col: '#cfe2ff', a: 0.16 + 0.2 * zap, h: 0.5 }], rim: [{ col: '#dcecff', dx: ASJ ? 0.5 : -0.5, dy: ASJ ? 1 : -1, a: 0.45 }, { col: '#9cc0e8', dx: ASJ ? -0.6 : 0.6, dy: ASJ ? 0.4 : -0.4, a: 0.12 }],
        me: { amb: '#6c7c98', sat: 0.94, lights: [{ col: '#cfe2ff', a: 0.16, h: 0.6, top: 1 }], rim: [{ col: '#dcecff', dx: ASJ ? 0.4 : -0.4, dy: ASJ ? 1 : -1, a: 0.6 }] } });   /* asj (ka1): kantlyset fra månen oppe til venstre for ham (MOOND). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      if (C.cur.sp) C.monRefl(As.foe[0], As.foe[1] + 1, 1.6 * As.fk, { box: 1, ft: As.ft, a: 0.28, len: 0.75, hq: 1 });   /* rf1: speilbildet i vannet */
      C.contact(As.foe[0], As.foe[1] + 2, 44 * As.fk, { a: 0.5, col: '#010306', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 56 * As.mk, { a: 0.4, col: '#010306', sy: 0.2 });
      P.bloom = 0.3; P.bloomT = 0.55; P.vig = 0.3 + 0.1 * rg; P.vigc = '#020510'; P.grain = 0.03; P.grade = { tint: '#e4eeff', sat: 1.06, con: 1.0, lift: '#04070d', exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.0 * zap; } });
})();
