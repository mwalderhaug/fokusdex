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
  const MOOND = nrm([-0.12, 0.085, -1]); /* månen: lavt over horisonten, rett i hugget */

  /* ---------- LØYPA: hvor kroppen er, som en ren funksjon av tiden. Knutene er [tid, x, z, kurs i grader eller null (= dit han løper)]. Mellom dem en glatt kurve
     (kubisk Hermite med farten fra naboene), så farten og kursen er jevne. Kursen 0 er mot +z (mot oss), 180 mot nord. ---------- */
  const FAR = [-30, -79], STAND = [2.6, -4.6], CUTP = [-0.5, -30.4], END = [1.2, -0.6];
  const KN = [
    [-3.0, 118, -90, null], [0.0, 58, -88, null], [2.2, 14, -84, null], [3.9, -22, -80, null], [4.55, FAR[0], FAR[1], -75], [6.3, FAR[0], FAR[1], -32],
    [7.0, -36, -72, null], [8.2, -43, -47, null], [9.3, -38, -18, null], [10.2, -24, 3.5, null], [10.75, -9.5, 10.6, null], [Q.HIT, 0.5, 11.7, null], [11.5, 8.2, 9.6, null], [12.1, 15.5, 4.2, null],
    [12.65, 16.6, -4.2, null], [13.15, 10.6, -8.6, null], [Q.STOP, 5.6, -6.4, -58], [14.05, STAND[0], STAND[1], 14], [19.15, STAND[0], STAND[1], 14], [20.35, STAND[0], STAND[1], 187], [Q.GO - 0.02, STAND[0], STAND[1], 187],
    [Q.GO + 2 * BEAT, STAND[0] + CUTD[0] * 3.4, STAND[1] + CUTD[2] * 3.4, null], [Q.GO + 4 * BEAT, STAND[0] + CUTD[0] * 10.4, STAND[1] + CUTD[2] * 10.4, null], [Q.OFF, STAND[0] + CUTD[0] * 16.2, STAND[1] + CUTD[2] * 16.2, null],
    [Q.CUT, STAND[0] + CUTD[0] * 21.2, STAND[1] + CUTD[2] * 21.2, null], [Q.CUT + 0.42, CUTP[0] - CUTD[0] * 1.6, CUTP[1] - CUTD[2] * 1.6, 187], [Q.CUT + 0.95, CUTP[0], CUTP[1], 187], [Q.MOON - 0.2, CUTP[0], CUTP[1], 187], [Q.MOON + 0.95, CUTP[0], CUTP[1], 8],
    [Q.MOON + 1.7, -0.1, -27.2, null], [Q.MOON + 3.0, 0.9, -17.2, null], [Q.MOON + 4.3, 1.5, -7.2, null], [Q.DIVE - 0.2, END[0], END[1], 6], [Q.LEN + 30, END[0], END[1], 6]];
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
    [Q.DIVE - 0.5, 0], [Q.DIVE - 0.25, 5], [Q.DIVE + 0.2, -7], [Q.CRY - 0.26, 58], [Q.CRY + 0.1, 66], [Q.CRY + 0.5, 62], [Q.LAND - 0.3, 56], [Q.LAND, -3], [Q.LAND + 0.22, 3.5], [Q.LAND + 0.6, 0], [Q.LEN + 30, 0]]);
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
    plant(14.5, 1, STAND, 14, 0, -0.06, { hs: 0.1, ts: 0.26 }); plant(14.72, 0, STAND, 14, 0, 0.05, { hs: 0.1, ts: 0.26 }); plant(14.95, 3, STAND, 14, -0.02, -0.05, { hs: 0.16, ts: 0.3 }); plant(15.3, 2, STAND, 14, 0.02, 0.07, { hs: 0.13, ts: 0.28 });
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
    plant(Q.DIVE - 0.38, 0, END, 6, 0.02, 0.16); plant(Q.DIVE - 0.3, 1, END, 6, -0.02, 0.05); plant(Q.DIVE - 0.48, 2, END, 6, 0.02, 0.12); plant(Q.DIVE - 0.42, 3, END, 6, -0.02, -0.02);
    plant(Q.LAND, 2, END, 6, 0.04, 0.16, { hs: 0.2, ts: 0.2 }); plant(Q.LAND + 0.015, 3, END, 6, -0.04, 0.05, { hs: 0.2, ts: 0.2 });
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
    const hipY = G.P0.y * SC - DEPTH * sink + gy - DROP(t) + leapY(t) - 0.05 * run;
    G.begin().place([p[0], hipY, p[1]], psi, th, bank * (1 - lp) + (lp > 0 ? 0.5 * bump(t, Q.CUT - 0.12, Q.CUT + 0.02, Q.CUT + 0.1, Q.CUT + 0.36) : 0));
    /* ryggen: bekkenet trekkes under i den samlede svevingen og i skliet, brystet følger. Pusten når han står. */
    const tuck = run * (9 * cos(TAU * (ph - 0.88)) + 3) + 16 * sl + 14 * lp * bump(t, Q.OFF, Q.OFF + 0.2, Q.CUT + 0.1, Q.CUT + 0.4) + 10 * fu;
    G.rot('Hips', 'x', -tuck); G.rot('Spine1', 'x', -0.35 * tuck * 0.4 + 0.6 * br * idle); G.rot('Spine2', 'x', 0.8 * br2 * idle - 3 * fu); G.rot('Spine3', 'x', -4 * fu);
    G.rot('Spine1', 'y', -bank / RAD * 0.25); G.rot('Spine2', 'y', -bank / RAD * 0.2);
    /* nakken og hodet: hodet står stødig i rommet når han løper (nakken tar gyngingen), og sporene oppå */
    const hp = headPitch(t), hy = headYaw(t), gp = run * 5.5 * cos(TAU * (ph - 0.03));
    const slash = bump(t, Q.CUT - 0.13, Q.CUT - 0.02, Q.CUT + 0.12, Q.CUT + 0.4), tw = (t < Q.CUT ? -1 : 1) * 34 * slash * (t < Q.CUT ? 1 : 0.6);
    G.rot('Neck', 'y', 0.55 * hy + 0.5 * tw).rot('Neck', 'x', 0.55 * hp + 0.75 * gp + 10 * run * e - 8 * sl + 0.5 * br * idle).rot('Neck', 'z', 0.3 * tw);
    G.rot('Head', 'y', 0.45 * hy + 0.5 * tw).rot('Head', 'x', 0.45 * hp + 0.2 * gp - 6 * run * e + 0.4 * br2 * idle).rot('Head', 'z', 0.5 * tw);
    G.rot('Spine3', 'y', 0.4 * tw); G.rot('Spine2', 'z', 0.25 * tw);
    G.rot('Jaw', 'x', 22 * (S.rw || 0));
    /* manken, halen, ørene og dusken på brystet */
    { const m = CHM.at(t), tl = CHT.at(t), er = CHE.at(t), DG = 1 / RAD;
      for (let i = 0; i < 6; i++) { G.rot(MANE[i], 'x', max(-40, min(40, m[i][0] * DG * 0.5)) + 1.2 * br * idle).rot(MANE[i], 'y', max(-36, min(36, m[i][1] * DG * 0.6))); G.rot(TAIL[i], 'x', max(-34, min(34, -tl[i][0] * DG * 0.5)) + (i < 3 ? 1.5 * br2 * idle : 0)).rot(TAIL[i], 'y', max(-40, min(40, tl[i][1] * DG * 0.7)) + (i > 0 ? 5 * sin(TAU * t / 2.7 + i * 0.5) * idle : 0)); }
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
  const hornPt = (S, k) => { const G = S.G, hd = G.Pabs('Head'), q = G.Dabs('Head'), a = new S.T.Vector3(0, 0.62, 0.48).applyQuaternion(q).add(hd), b = new S.T.Vector3(0, 1.25, 1.02).applyQuaternion(q).add(hd); return k ? [G.toW(a), G.toW(b)] : G.toW(b); };
  const headPt = (S, x, y, z) => { const G = S.G; return G.toW(G.Pabs('Head').add(new S.T.Vector3(x, y, z).applyQuaternion(G.Dabs('Head')))); };

  /* ---------- STEDET (første utgave: flate og himmel, så kroppen kan ses; resten kommer under) ---------- */
  const SKYF = `varying vec3 vW;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y; vec3 c = mix(vec3(.06, .075, .10), vec3(.015, .02, .035), smoothstep(-.02, .5, h)); gl_FragColor = vec4(c, 1.); }`;
  const WATF = `varying vec3 vW;
${CO}
void main(){ vec2 w = vW.xz; float g = step(.96, fract(w.x)) + step(.96, fract(w.y)); vec3 c = vec3(.03, .04, .055) + .03 * g; gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  const place = (T, S) => { const addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    S.sky = addM(new T.SphereGeometry(600, 40, 24), K.shader(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.water = addM(new T.PlaneGeometry(3000, 3000).rotateX(-PI / 2), K.shader(VSD, WATF, {})); };
  const stage = (S, t, ar) => { const U = K.U(); U.uFog.value.set(60, 420, 0.9); U.uKey.value.set(-0.3, 0.75, 0.55).normalize(); U.uRim.value.set(MOOND[0], 0.25, MOOND[2]).normalize(); U.uRimK.value = 0.8;
    U.uKeyC.value.setRGB(0.5, 0.56, 0.66); U.uShC.value.setRGB(0.16, 0.19, 0.26); if (has('lys')) { U.uKeyC.value.setRGB(1.0, 1.0, 1.0); U.uShC.value.setRGB(0.5, 0.52, 0.56); } };

  const ENV = { rim: '#8fb4d8', glow: '#000000', fog: '#0a0e16', glowH: 1, ink: '#03050a' };
  const mkFig = (K, T, S) => { const gl = K.model('keldeo'); if (!gl) throw new Error('keldeo.glb mangler i pakken');
    const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); mkPlants(); };

  /* ---------- Kameraene ---------- */
  const CUTS = [0];
  const SHOTS = [[0, (S, u, a, t) => { const W = dbg(), k = S.kin, p = k.p, sd = has('front') ? 0 : 1, d = +(W.KELD || 6.5), ps = has('fast') ? 0 : k.psi; let q = [p[0] + d * cos(ps) * sd + d * sin(ps) * (1 - sd), 1.0, p[1] - d * sin(ps) * sd + d * cos(ps) * (1 - sd), p[0], 0.85, p[1], 30];
      if (W.SKCAM) q = W.SKCAM; K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.sky.position.copy(K.camPos()); S.post.vig = 0.3; }]];

  G3D.def('c3:647', { len: Q.LEN, hold: 1, R: Q.CRY, at: -PRE, fig: 2, models: ['keldeo'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { stage(S, t, 0); S.rw = bump(t, Q.CRY - 0.08, Q.CRY + 0.06, Q.CRY + 0.75, Q.CRY + 1.0); setKel(S, t); S.f.eye(0, 0, 0.4); },
    shots: SHOTS });
  const SKIN = { bg: '#05090f', top: '#9cc4e8', bot: '#1c3a5c', cap: '#c4dcf4', grad: ['#f6fbff', '#a8d0f0', '#4a86c0'], lv: '#e0f0ff', ink: [4, 8, 16] };
  X.reg('c3:647', { spid: 647, skin: SKIN, cues: [], roar: () => Q.CRY,
    look(S, t, P, q) { P.bloom = 0.2; P.bloomT = 0.6; P.vig = 0.3; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Keldeo', skin: SKIN })) });
})();
