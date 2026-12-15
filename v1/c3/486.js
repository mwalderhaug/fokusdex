'use strict';
/* Fokusdex – Regigigas i 3D (v5, Fable 15.12). Hentes av G3C.load(486), med verktøykassa c3/fx.js foran (G3C.DEPS).
   'c3:486'  introen «Fjellet som våkner» (29,3 s til navnet, låta War Lord fra 0; briefen work/raids3d/regigigas/til_fable_v5.md): en dal i blått daggry, sett gjennom
             en gammel steinport. Det vi tror er en ås, er Regigigas, som har sovet i tusen år. Hver prikk som tennes, svir mosen av brystet. De tre søylene
             svarer, og lyset renner i rillene i bakken inn til den. En hånd bryter opp foran oss og slår ned, og den skyver seg opp med skogen på skuldrene.
             Den står, og brøler som i spillet på droppet: skogen blåses av den, og sola bryter gjennom bak den. Fire tunge steg mot oss, ett nytt bilde for hvert.
             Den stanser, ser ned på oss, og Crush Grip: armen trekkes bak, og en hånd av lys (dens egen hånd, forstørret) griper porten foran oss og knuser den.
   'c3:486m' bevegelsesprøven: figuren alene i fullt lys på filmens tid. Til verktøyene (posearket, løkskinnet, fartskurvene).
   'c3:486a' arenaen i kampen: dalen slik filmen slutter, med sola like bak den.
   G3D.alt[486] = 'gammel' (live: &gammel=gammel) spiller v4 (c3/486v4.js), som hentes bare da.
   1 enhet = 1 m. Bakken er y = 0, den står i origo og vender mot +Z, og den er 28 m høy (3,7 m i Pokédex), så bevegelsene går rundt 2,6 ganger så sakte som i spillet.
   KROPPEN (work/raids3d/regigigas/bevegelse_kort.md): bredt mellom beina med knærne ut, lent litt fram, armene ned og ut med hendene i knehøyde og fingrene krummet.
   Holdninger (PO) legges lag på lag over tiden, hver kroppsdel hører sporet litt senere enn den forrige, og alt går gjennom tunge fjærer. Føttene står med IK (FX.fot),
   og hendene har egne mål i verden når de tar tak i bakken og når den kaster hånda fram.
   Alt er rene funksjoner av tiden. Det som er bygget, målt og åpent: work/raids3d/regigigas/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, FX = X.fx, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd, hex } = K;
  if (!FX) { console.warn('c3/486.js: c3/fx.js mangler'); return; }
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const alt = () => String((G3D.alt && G3D.alt[486]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], bump = x => x <= 0 ? 0 : x * Math.exp(1 - x), nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const HGT = 28, KS = HGT / 25;   /* høyden i meter (1 enhet = 1 m). Lengdene i posene er skrevet for 25 m og ganges med KS. */

  /* ================= TIDENE ================= Filmens tid = låtas tid (War Lord, 117,6 bpm, slag 0,5102 s). Målt i klippet (bass og diskant hvert 20. ms): droppet 13,00, og
     låtas tunge enere hver 4,08 s etterpå: 17,10 · 21,18 · 25,27 · 29,35. Alt som treffer, ligger på bildet der lyden starter, aldri etter (fr: rundet ned til 1/30 s). */
  const BT = 0.5102, B0 = 13.02, fr = t => floor(t * 30 + 0.25) / 30, beat = n => fr(B0 + BT * n);
  const Q = { D: [1.0, 2.6, 3.4, 4.3, 4.95, 5.5],    /* prikkene: fortere og fortere, den fjerde på låtas andre dype slag (4,3) */
    PULS: 6.0, SVAR: 6.45,                           /* alle seks sammen · søylene svarer, og lyset når inn til den */
    BUL: 6.85, HAND: 7.36, TAK: 8.95, OPP: 9.1, STAAR: 11.24,   /* bakken buler · hånda bryter gjennom (oppbyggingen i låta) · slaget · den skyver seg opp · den står */
    ROAR: beat(0), FLAMME: beat(0) + 0.36,           /* brølet: armene i V på droppet 13,0, og vannrett 0,36 s etter (prikkene flammer, ringen går, sola bryter gjennom) */
    STEG: [beat(8), beat(12), beat(16), beat(20)],   /* fire tunge steg: 17,10 · 19,13 · 21,17 · 23,20 (hvert fjerde slag, og annethvert på låtas ener) */
    SER: 23.9, GREP: beat(24), KAST: 26.5, NEVE: beat(29), NAVN: beat(32) };   /* den ser ned på oss · armen bak fra 25,27 · kastet · den knuser 27,8 · navnet 29,33 */
  Q.LEN = Q.NAVN + 1.85;
  /* klippene: hvert nytt bilde har en grunn (cut) */
  const CT = { NAER: 2.4, VID: 5.95, HAND: 6.85, OPP: 9.08, ANS: 11.3, BROL: 12.3, FOT1: 15.45, SIDE: 17.95, UNDER: 20.05, MOT: 22.2, GRIP: Q.GREP - 1 / 30, SLUTT: 28.72 };

  /* ================= KROPPEN ================= (work/raids3d/regigigas/bevegelse_kort.md, målt i spillene)
     Riggen (X.rig) dreier benene om akser i figurens egen ramme (X venstre, Y opp, Z fram); hvilen i fila er en T-pose. Beina løses av FX.fot etter posene: ankelen der
     filmen sier, kneet ut og fram, mosen flatt i bakken. En holdning er et sett kanaler (grader og meter for 25 m):
       hx, hy, hz  hofta fra standplassen (til siden, ned er minus, fram) · lean (hele overkroppen fram) · sp (ryggens tre ledd fram) · tw (vridning: pluss = dens venstre
       skulder bak) · bank (helling til dens venstre) · shr [v, h] (skuldrene opp)
       aL, aR = [ned, fram, vri, albue, håndledd, krum, sprik]: armen ned fra vannrett (48 = henger ned og ut, 0 = rett ut, minus = opp), fram, vridd om sin egen akse
       (0 = albuen bøyes ned og inn, −90 = fram, 180 = opp), albuen, håndleddet (med albuen), fingrene krummet inn mot hverandre (90 = knyttet) og sprikt ut. */
  const CH = { hx: 0, hy: -0.9, hz: 0, lean: 7, sp: [2, 3, 2], tw: 0, bank: 0, shr: [0, 0], aL: [47, 8, -28, 42, 4, 30, 0], aR: [47, 8, -28, 42, 4, 30, 0] };
  const PO = {
    /* brølet (BDSP, 4:24,5–4:27,1): hendene til skuldrene med håndflatene fram · V over hodet med bøyde albuer · vannrett · senket 35° */
    brA: { hy: -1.5, lean: 10, sp: [3, 4, 3], shr: [6, 6], aL: [22, 14, -150, 118, -10, 16, 0], aR: [22, 14, -150, 118, -10, 16, 0] },
    brV: { hy: -0.2, lean: -5, sp: [-3, -4, -4], shr: [14, 14], aL: [-47, -4, 180, 34, 0, 0, 20], aR: [-47, -4, 180, 34, 0, 0, 20] },
    brT: { hy: -0.5, lean: -8, sp: [-4, -5, -5], shr: [5, 5], aL: [1, -10, 150, 9, 0, 0, 28], aR: [1, -10, 150, 9, 0, 0, 28] },
    brD: { hy: -0.8, lean: 2, sp: [0, 0, 0], shr: [0, 0], aL: [35, 0, 40, 18, 0, 12, 10], aR: [35, 0, 40, 18, 0, 12, 10] },
    /* Crush Grip (SwSh 0:03,3–0:03,8, GO 1:23,5): kroppen vrir seg og høyre arm trekkes bak · armen skyves fram mot oss med åpen hånd · neven */
    grB: { hy: -1.7, hz: -0.8, lean: 6, sp: [2, 2, 2], tw: -34, bank: -4, shr: [0, 8], aL: [52, 10, -40, 46, 0, 30, 0], aR: [20, -58, -95, 96, 0, 8, 24] },
    grF: { hy: -1.9, hz: 1.4, lean: 15, sp: [4, 5, 4], tw: 26, bank: 3, shr: [0, 4], aL: [56, -22, -20, 46, 0, 34, 0], aR: [9, 74, -100, 14, -8, 0, 30] },
    nev: { aR: [null, null, null, null, null, 86, 0] },
    /* den stanser og ser ned på oss: hele overkroppen bøyes fram over porten, skuldrene opp og armene litt ut · og til slutt: reist opp igjen med neven foran brystet */
    se: { hy: -1.9, hz: 1.2, lean: 19, sp: [6, 7, 6], tw: 0, bank: 0, shr: [8, 8], aL: [46, 24, -44, 46, 0, 22, 10], aR: [46, 24, -44, 46, 0, 22, 10] },
    hero: { hy: -0.8, hz: 0.2, lean: 6, sp: [2, 3, 2], tw: 0, bank: 0, shr: [3, 3], aL: [40, 10, -26, 44, 4, 40, 4], aR: [40, 10, -26, 44, 4, 84, 0] },
    /* søvnen under åsen: dypt på huk, foldet fram, armene ned i jorda · og reisningen: høyre hånd tar tak og skyver */
    sov: { hy: -9.1, hz: -2.6, lean: 9, sp: [4, 5, 3], aL: [64, 10, -30, 28, 6, 40, 0], aR: [64, 10, -30, 28, 6, 40, 0] },
    haR: { aR: [34, 96, -92, 58, -20, 4, 34] },          /* høyre hånd opp av jorda: armen fram og opp, fingrene sprikt */
    tak: { aR: [57, 80, -80, 34, 18, 50, 0] },           /* hånda ned i bakken foran, fingrene tar tak */
    haL: { aL: [50, 84, -84, 40, 12, 46, 0] },           /* venstre hånd i bakken */
    dytt: { hy: -6.2, hz: 1.2, lean: 31, sp: [9, 8, 6], shr: [10, 10] } };
  const KEYS = Object.keys(CH), flat = P => { const v = []; for (const k of KEYS) { const x = P[k]; if (Array.isArray(x)) v.push(...x); else v.push(x); } return v; }, C0 = flat(CH), NC = C0.length;
  const unflat = v => { const P = {}; let i = 0; for (const k of KEYS) { if (Array.isArray(CH[k])) { P[k] = v.slice(i, i + CH[k].length); i += CH[k].length; } else P[k] = v[i++]; } return P; };
  /* hver kanal hører sporet litt senere enn den forrige (kraften starter i hofta og ryggen og vandrer ut i armene og fingrene), og tre fjærer gir tyngden */
  const LAGS = flat({ hx: 0, hy: 0, hz: 0, lean: 0.04, sp: [0.08, 0.13, 0.18], tw: 0.06, bank: 0.05, shr: [0.16, 0.16], aL: [0.2, 0.2, 0.24, 0.3, 0.38, 0.46, 0.42], aR: [0.2, 0.2, 0.24, 0.3, 0.38, 0.46, 0.42] });
  const GRP = flat({ hx: 0, hy: 0, hz: 0, lean: 0, sp: [0, 0, 0], tw: 0, bank: 0, shr: [1, 1], aL: [1, 1, 1, 1, 2, 2, 2], aR: [1, 1, 1, 1, 2, 2, 2] }), SPRING = [[0.8, 0.95], [1.05, 0.8], [1.7, 0.72]];   /* kropp · armer · hender: [Hz, demping] */
  /* Holdningene legges lag på lag i rekkefølgen under (en senere holdning tar over kanalene den styrer, etter vekten sin): en holdning tones inn over den forrige,
     og den forrige kan slippes når den nye står. null = kanalen styres ikke av holdningen. */
  const ORD = ['sov', 'dytt', 'haR', 'tak', 'haL', 'brA', 'brV', 'brT', 'brD', 'se', 'grB', 'grF', 'nev', 'hero'];
  const PV = {}; for (const n of ORD) { const v = [], m = []; for (const k of KEYS) { const x = PO[n][k], c = CH[k]; if (Array.isArray(c)) c.forEach((_, j) => { const y = x == null ? null : x[j]; v.push(y == null ? 0 : y); m.push(y == null ? 0 : 1); }); else { v.push(x == null ? 0 : x); m.push(x == null ? 0 : 1); } } PV[n] = { v, m }; }
  const EZ = { s: sm5, l: c01, i: k => 1 - sm5(Math.pow(1 - c01(k), 0.6)), o: k => sm5(Math.pow(c01(k), 0.6)), h: io, q: k => { k = c01(k); return k * k; } };
  const curve = keys => { const n = keys.length; return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; return mix(a[1], b[1], EZ[b[2] || 's']((t - a[0]) / (b[0] - a[0]))); }; };

  /* Stegene (GO: 0,8 s per steg for 3,7 m; her ett for hvert fjerde slag, 2,04 s): høyre først, så den ender med venstre fot framme og høyre arm fri til Crush Grip.
     Avtrykkene er verdens plasser (meter); foten som kommer fram, lander nærmere midtlinja enn i hvilen. */
  const WIDE = 6.59 * KS * 1.06, FZ0 = 1.83 * KS, SL = 6.1 * KS, HOME = [0, 0, 0];
  const FOTSPOR = Q.STEG.map((t, i) => ({ t, fot: (i + 1) % 2, p: [(i % 2 ? 1 : -1) * WIDE * 0.84, 0, FZ0 + SL * (i + 1)], sving: 1.5, loft: 3.0 * KS, dypp: 1.15 * KS }));
  const ZEND = SL * 3.5;   /* der hofta står til slutt: mellom føttene */

  /* Kroppens skuespill: pose(t) → kanalene, og føttene. o = { tracks: { holdning: nøkler }, gang: 1 } */
  const mkPerf = o => { const t0 = -1, TR = {}; for (const n in o.tracks) TR[n] = curve(o.tracks[n]);
    const raw = g => t => { const v = []; for (let i = 0; i < NC; i++) { if (GRP[i] !== g) continue; let x = C0[i]; for (const n of ORD) { const q = PV[n]; if (!q.m[i] || !TR[n]) continue; const w = TR[n](t + LEAD[g] - LAGS[i]); if (w > 0) x = mix(x, q.v[i], w); } v.push(x); } return v; };
    const LEAD = [0.3, 0.68, 0.72], SP = SPRING.map((q, g) => X.follow(raw(g), { f: q[0], z: q[1], t0 })), IDX = [0, 1, 2].map(g => GRP.map((x, i) => x === g ? i : -1).filter(i => i >= 0));
    const chan = t => { const v = new Array(NC), W = dbg(); for (let g = 0; g < 3; g++) { const s = W.RGSTIV ? raw(g)(t - LEAD[g]) : SP[g](t); IDX[g].forEach((i, j) => { v[i] = s[j]; }); } return v; };
    return { chan, TR }; };

  /* Setter kroppen i verden. P = kanalene, G = { at: [x, z] hoftas standplass, psi, fot: [[x, y, z], [x, y, z]] anklene, rull } */
  const mkBody = (T, S) => { const f = S.f, R = S.R, V3 = (x, y, z) => new T.Vector3(x, y, z), AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) };
    S.ik = FX.fot(f, { bein: [['LThigh', 'LLeg', 'LFoot'], ['RThigh', 'RLeg', 'RFoot']], pol: [[0.85, 0, 1], [-0.85, 0, 1]], rig: R });
    S.sole = S.ik.saale(0);
    /* fingrene: hver krummes om aksen som fører tuppen inn mot håndas midtlinje (r × d, målt i hvilen) */
    const FIN = {}; for (const s of ['L', 'R']) { const c = V3(0, 0, 0); for (const q of ['A', 'B', 'C']) c.add(R.pos(s + 'Finger' + q + '1')); c.multiplyScalar(1 / 3); const d = V3(s === 'L' ? 1 : -1, 0, 0);
      for (const q of ['A', 'B', 'C']) { const r = R.pos(s + 'Finger' + q + '1').sub(c); r.x = 0; r.normalize(); FIN[s + q] = r.clone().cross(d).normalize(); } }
    /* ARMENE MED MÅL (hånda som bryter opp, tar tak og skyver, og neven mot oss): to ledd løst mot et punkt i verden, albuen mot en pol, og hånda dreid dit fingrene skal
       peke. Løsningen blandes med posen etter vekten (dreiningene, ikke målet, så albuen ikke hopper når vekten er liten). Fingrene krummes av posen som før. */
    const q = new T.Quaternion(), qp = new T.Quaternion(), qt = new T.Quaternion(), qa = new T.Quaternion(), M = new T.Matrix4(), sc = new T.Vector3(), A = V3(0, 0, 0), Bk = V3(0, 0, 0), Cw = V3(0, 0, 0), D = V3(0, 0, 0), Pl = V3(0, 0, 0), Kn = V3(0, 0, 0), Tg = V3(0, 0, 0), u0 = V3(0, 0, 0), u1 = V3(0, 0, 0), e1 = V3(0, 0, 0), e2 = V3(0, 0, 0), e3 = V3(0, 0, 0);
    const basisQ = (fw, up, out) => { e1.copy(fw).normalize(); e2.copy(up).addScaledVector(e1, -up.dot(e1)); if (e2.lengthSq() < 1e-8) e2.set(0, 1, 0).addScaledVector(e1, -e1.y); e2.normalize(); e3.crossVectors(e1, e2); return out.setFromRotationMatrix(M.makeBasis(e1, e2, e3)); };
    const ARMS = ['L', 'R'].map(s => { const pa = R.pos(s + 'Arm'), pb = R.pos(s + 'ForeArm'), ph = R.pos(s + 'Hand'), c = V3(0, 0, 0); for (const k of ['A', 'B', 'C']) c.add(R.pos(s + 'Finger' + k + '1')); c.multiplyScalar(1 / 3);
      const fw = c.clone().sub(ph), up = R.pos(s + 'FingerB1').sub(c), qh = R.B[s + 'Hand'].PR.clone().multiply(R.B[s + 'Hand'].L);
      return { A: f.bones[s + 'Arm'], B: f.bones[s + 'ForeArm'], H: f.bones[s + 'Hand'], l1: pa.distanceTo(pb), l2: pb.distanceTo(ph), hl: c.distanceTo(ph), K: basisQ(fw, up, new T.Quaternion()).invert().multiply(qh) }; });
    const AG = [0, 1].map(() => ({ on: false, w: 0, p: V3(0, 0, 0), pol: V3(0, 0, -1), fw: V3(0, 0, 1), up: V3(0, 1, 0), hw: 0 }));
    const setW = (b, qn) => { b.parent.getWorldQuaternion(qp); b.quaternion.copy(qp.invert().multiply(qn)); b.updateWorldMatrix(false, true); };
    const armSolve = () => { if (!AG.some(g => g.on)) return; f.root.updateWorldMatrix(true, true); f.root.matrixWorld.decompose(D, qt, sc); const s = sc.x;
      for (let i = 0; i < 2; i++) { const g = AG[i]; if (!g.on) continue; g.on = false; const a = ARMS[i], l1 = a.l1 * s, l2 = a.l2 * s, w = c01(g.w);
        if (w > 0) { a.A.getWorldPosition(A); a.B.getWorldPosition(Bk); D.subVectors(g.p, A); let d = D.length(); if (d > 1e-6) { D.multiplyScalar(1 / d); d = min(max(d, abs(l1 - l2) + 1e-4 * s), (l1 + l2) * 0.9995);
            Pl.copy(g.pol).addScaledVector(D, -g.pol.dot(D)); if (Pl.lengthSq() < 1e-8) Pl.set(0, -1, 0).addScaledVector(D, D.y); Pl.normalize();
            const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(max(0, l1 * l1 - x * x)); Kn.copy(A).addScaledVector(D, x).addScaledVector(Pl, h); Tg.copy(A).addScaledVector(D, d);
            u0.subVectors(Bk, A).normalize(); u1.subVectors(Kn, A).normalize(); q.setFromUnitVectors(u0, u1); a.A.getWorldQuaternion(qa); q.multiply(qa); setW(a.A, qa.slerp(q, w));
            a.B.getWorldPosition(Bk); a.H.getWorldPosition(Cw); u0.subVectors(Cw, Bk).normalize(); a.A.getWorldPosition(A); a.B.getWorldQuaternion(qa);
            /* underarmen: mot målet slik det ligger med overarmen fullt løst; blandet etter vekten */
            u1.subVectors(Tg, Kn).normalize(); if (w < 1) { u1.lerp(u0, 1 - w).normalize(); } q.setFromUnitVectors(u0, u1); setW(a.B, q.multiply(qa)); } }
        const hw = c01(g.hw); if (hw > 0) { basisQ(g.fw, g.up, q).multiply(a.K); a.H.getWorldQuaternion(qa); setW(a.H, qa.slerp(q, hw)); } } };
    { const p1 = R.post; R.post = () => { if (p1) p1(); armSolve(); }; }
    S.armSett = (i, o) => { const g = AG[i]; g.on = true; g.w = o.w == null ? 1 : o.w; g.hw = o.hw == null ? g.w : o.hw; g.p.set(o.p[0], o.p[1], o.p[2]); if (o.pol) g.pol.set(o.pol[0], o.pol[1], o.pol[2]); if (o.fw) g.fw.set(o.fw[0], o.fw[1], o.fw[2]); if (o.up) g.up.set(o.up[0], o.up[1], o.up[2]); };
    S.armLen = i => { f.root.matrixWorld.decompose(D, qt, sc); return [ARMS[i].l1 * sc.x, ARMS[i].l2 * sc.x, ARMS[i].hl * sc.x]; };
    const rot = (n, ax, deg) => { if (deg) R.rot(n, ax, deg * RAD); };
    S.setBody = (P, G) => { R.reset(); const psi = G.psi || 0, cy = cos(psi), sy = sin(psi), hx = P.hx * KS, hz = P.hz * KS;
      f.root.position.set(G.at[0] + hx * cy + hz * sy, P.hy * KS + (G.dy || 0), G.at[1] - hx * sy + hz * cy); f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(S.sc0);
      rot('Waist', AX.z, P.bank * 0.5); rot('Waist', AX.x, P.lean); rot('Waist', AX.y, P.tw * 0.3);
      rot('Spine1', AX.z, P.bank * 0.5); rot('Spine1', AX.y, P.tw * 0.3); rot('Spine1', AX.x, P.sp[0]); rot('Spine2', AX.y, P.tw * 0.4); rot('Spine2', AX.x, P.sp[1]); rot('Spine3', AX.x, P.sp[2]);
      for (const [s, sd, a, sh] of [['L', 1, P.aL, P.shr[0]], ['R', -1, P.aR, P.shr[1]]]) {
        rot(s + 'Shoulder', AX.z, sd * sh);
        rot(s + 'Arm', AX.z, -sd * a[0]); rot(s + 'Arm', AX.y, -sd * a[1]); rot(s + 'Arm', AX.x, a[2]);
        rot(s + 'ForeArm', AX.z, -sd * a[3]); rot(s + 'Hand', AX.z, -sd * a[4]);
        for (const q of ['A', 'B', 'C']) { const ax = FIN[s + q], w = q === 'B' ? 1 : 0.92; rot(s + 'Finger' + q + '1', ax, (a[5] - a[6]) * 0.9 * w); rot(s + 'Finger' + q + '2', ax, a[5] * 1.0 * w); rot(s + 'Finger' + q + '3', ax, a[5] * 0.85 * w); } }
      S.goal = G; S.sett(); };
    S.sett = () => { const G = S.goal; for (let i = 0; i < 2; i++) { S.ik.sett(i, G.fot[i], { rull: (G.rull && G.rull[i]) || 0, flat: 1 }); const a = G.arm && G.arm[i]; if (a && (a.w > 0 || a.hw > 0)) S.armSett(i, a); } };
    /* benene i verden etter posen (hendene, brystet, føttene): figuren stilles én gang her i act, og målene til føttene settes på nytt for motorens egen runde */
    const tv = V3(0, 0, 0);
    S.solve = () => { f.apply(); S.sett(); };
    S.bp = n => { f.bones[n].getWorldPosition(tv); return [tv.x, tv.y, tv.z]; };
    S.bpt = (n, x, y, z) => { tv.set(x, y, z).applyMatrix4(f.bones[n].matrixWorld); return [tv.x, tv.y, tv.z]; };   /* et punkt i benets eget rom (modellens enheter) */
    return S; };

  /* Filmens skuespill. Sporene er vektene til holdningene over tiden; hver nøkkel er [tid, vekt, kurve]. */
  const FILM = (() => { let p = null; return () => p || (p = mkPerf({ tracks: {
    sov: [[0, 1], [Q.OPP - 0.1, 1], [Q.OPP + 0.9, 0.84, 'q'], [Q.STAAR - 0.45, 0.1, 's'], [Q.STAAR + 0.15, 0, 'o']],
    dytt: [[Q.OPP - 0.2, 0], [Q.OPP + 0.85, 0.9], [Q.STAAR - 0.85, 0.5], [Q.STAAR + 0.1, 0]],
    haR: [[Q.HAND + 0.34, 0], [Q.HAND + 0.62, 1, 'o'], [Q.TAK + 0.1, 1], [Q.TAK + 0.12, 0]],
    tak: [[Q.TAK - 0.42, 0], [Q.TAK - 0.02, 1, 'i'], [Q.STAAR - 1.1, 1], [Q.STAAR - 0.1, 0]],
    haL: [[Q.OPP - 0.4, 0], [Q.OPP + 0.5, 1], [Q.STAAR - 1.1, 1], [Q.STAAR - 0.1, 0]],
    brA: [[Q.STAAR + 0.5, 0], [Q.ROAR - 0.5, 1], [Q.ROAR + 0.1, 1], [Q.ROAR + 0.12, 0]],
    brV: [[Q.ROAR - 0.16, 0], [Q.ROAR + 0.04, 1, 'i'], [Q.FLAMME + 0.02, 1], [Q.FLAMME + 0.04, 0]],
    brT: [[Q.FLAMME - 0.2, 0], [Q.FLAMME - 0.02, 1, 'i'], [Q.FLAMME + 2.3, 1], [Q.FLAMME + 2.32, 0]],
    brD: [[Q.FLAMME + 0.9, 0], [Q.FLAMME + 2.2, 1], [Q.STEG[0] - 1.5, 1], [Q.STEG[0] - 0.5, 0]],
    se: [[Q.SER - 0.75, 0], [Q.SER + 0.45, 1], [Q.GREP - 0.3, 1], [Q.GREP + 0.5, 0]],
    grB: [[Q.GREP - 0.3, 0], [Q.GREP + 0.85, 1], [Q.KAST + 0.25, 1], [Q.KAST + 0.27, 0]],
    grF: [[Q.KAST - 0.1, 0], [Q.KAST + 0.24, 1, 'i'], [CT.SLUTT + 0.4, 1], [CT.SLUTT + 0.42, 0]],
    nev: [[Q.NEVE - 0.36, 0], [Q.NEVE - 0.01, 1, 'i'], [Q.LEN + 9, 1]],
    hero: [[CT.SLUTT - 0.4, 0], [CT.SLUTT + 0.35, 1], [Q.LEN + 9, 1]] } })); })();
  const GANG = (() => { let g = null; return () => g || (g = FX.gang({ start: [[WIDE, 0, FZ0], [-WIDE, 0, FZ0]], steg: FOTSPOR, tung: 1, dypp: 1.15 * KS, dyppT: 1.0, rull: 0 })); })();
  /* Fotens bane (min egen, i stedet for FX.gang sin): foten slipper bakken mykt (farten starter i null, ingen rykk), bæres høyt og fram, og settes ned tungt og
     flatt: den siste meteren faller den som en masse, så nedslaget er et slag. Kroppens dypp og vekten henter jeg fortsatt fra FX.gang. */
  const PER = [0, 1].map(i => [{ t: -1e9, p: [i ? -WIDE : WIDE, 0, FZ0] }].concat(FOTSPOR.filter(f => f.fot === i)));
  const fotBane = (i, t) => { const l = PER[i]; let k = 0; while (k + 1 < l.length && l[k + 1].t <= t) k++; const nx = l[k + 1]; if (!nx || t < nx.t - nx.sving) return { p: l[k].p.slice(), luft: 0 };
    const u = c01((t - (nx.t - nx.sving)) / nx.sving), a = l[k].p, b = nx.p, e = sm5(Math.pow(u, 1.12)), v = u * u * (1.9 - 0.9 * u); return { p: [mix(a[0], b[0], e), mix(a[1], b[1], e) + nx.loft * sin(PI * v), mix(a[2], b[2], e)], luft: u }; };
  /* hofta følger føttene som en tung fjær: fram mellom dem, og over foten som bærer */
  const ROTZ = (() => { let f = null; return () => f || (f = X.follow(t => { const G = GANG(); return 0.5 * (fotBane(0, t + 0.35).p[2] + fotBane(1, t + 0.35).p[2]) - FZ0; }, { f: 0.5, z: 1, t0: Q.STEG[0] - 3 })); })();
  const ROTX = (() => { let f = null; return () => f || (f = X.follow(t => { const G = GANG(), k = G.kropp(t + 0.3); return (0.5 - k.side) * 2 * (t > Q.STEG[0] - 1.6 && t < Q.STEG[3] + 0.6 ? 1 : 0); }, { f: 0.55, z: 1, t0: Q.STEG[0] - 3 })); })();
  /* HENDENE MED MÅL (håndleddets plass i verden; armen når 16 m fra skulderen). Høyre hånd (til venstre i bildet) bryter opp av enga foran oss med fingrene først, åpner
     seg over kameraet og slår ned; venstre kommer opp og tar tak i det den skyver. Begge står fast i bakken mens kroppen løftes (de glir ikke), og slipper når armene er
     strake. I Crush Grip kastes høyre hånd mot porten (GATE), og den knyttes der. */
  const GATE = [-15, 0, 47];   /* steinporten: filmens første bilde går gjennom den, og hånda av lys knuser den */
  const HR0 = [-16.6, -4, 10.6], HR1 = [-18.6, 9.6, 12.2], HRO = [-17.4, 11.4, 13.2], HR2 = [-15.0, 3.7, 11.9], HL0 = [15 * KS, -5, 7 * KS], HL2 = [14.5 * KS, 2.0 * KS, 10.5 * KS], SLIPP = [Q.STAAR - 1.9, Q.STAAR - 0.8];
  const NEV = [-12.4, 15.6, ZEND + 15.2], FWN = nrm([GATE[0] - NEV[0], 7 - NEV[1], GATE[2] - NEV[2]]);
  const haand = (i, t) => { if (i === 1 && t > Q.KAST - 0.1) { const w = sm5(seg(t, Q.KAST - 0.08, Q.KAST + 0.22)) * (1 - sm5(seg(t, CT.SLUTT - 0.35, CT.SLUTT + 0.3))), a = eo(seg(t, Q.KAST - 0.05, Q.KAST + 0.38)); if (w <= 0) return null;
        return { w, hw: w, p: mix3([-11, 18, ZEND + 3], NEV, a), pol: [-1, -0.3, -0.4], fw: FWN, up: [0, 1, 0.3] }; }
    if (t < Q.HAND - 0.5 || t > SLIPP[1] + 0.05) return null; const ut = 1 - sm5(seg(t, SLIPP[0], SLIPP[1]));
    if (i === 1) { const a = eo(seg(t, Q.HAND - 0.07, Q.HAND + 0.42)), o = sm5(seg(t, Q.HAND + 0.3, Q.TAK - 0.48)), b = ei(seg(t, Q.TAK - 0.4, Q.TAK)), w = sm5(seg(t, Q.HAND - 0.11, Q.HAND + 0.1)) * ut, sv = 1 - b;   /* under bakken til smellet: hånda ligger i søvnens holdning, og skyter opp gjennom haugen */
      const p = mix3(mix3(mix3(HR0, HR1, a), HRO, o), HR2, b); p[0] += 0.35 * sin((t - Q.HAND) * 2.3) * a * sv; p[1] += 0.3 * sin((t - Q.HAND) * 3.1) * o * sv;
      /* fingrene først rett opp, så åpner hånda seg mot oss (ringen og de tre fingrene forfra), og til slutt ned i bakken */
      const kf = sm5(seg(t, Q.HAND + 0.22, Q.TAK - 0.42)), fw = mix3(mix3([0.1, 1, 0.12], [0.02, -0.34, 0.94], kf), [0.14, -0.52, 0.84], b), up = mix3([0.5, 0, -1], [0, 1, 0.45], kf);
      return { w, hw: w, p, pol: [-1, 0.15, -0.7], fw, up }; }
    const a = sm5(seg(t, Q.OPP - 0.6, Q.OPP + 0.3)), w = sm5(seg(t, Q.OPP - 0.6, Q.OPP - 0.1)) * ut; return { w, hw: w, p: mix3(HL0, HL2, a), pol: [1, 0.15, -0.7], fw: [-0.2, -0.42, 0.9], up: [0, 1, 0.45] }; };
  /* Kroppen på filmens tid t. Gir P (kanalene) og G (plassen og føttene). */
  const kropp = (S, t) => { const W = dbg(), pf = FILM(), G = GANG(), v = pf.chan(t), P = unflat(v), sole = S.sole;
    if (W.RGW) { const u = C0.slice(); for (const n of ORD) { const w = W.RGW[n], q = PV[n]; if (w) for (let i = 0; i < NC; i++) if (q.m[i]) u[i] = mix(u[i], q.v[i], w); } Object.assign(P, unflat(u)); }
    const f0 = fotBane(0, t), f1 = fotBane(1, t), kp = G.kropp(t), zr = ROTZ()(t), sx = ROTX()(t), gait = t > Q.STEG[0] - 1.6 ? 1 : 0;
    /* pusten og den svake gyngingen i ro (PLA 0:32,7–0:33,9): nesten stille */
    const br = sin(TAU * t / 7.3 - 1), sway = sin(TAU * t / 11 + 0.6); P.sp = [P.sp[0] - 0.5 * br, P.sp[1] - 0.8 * br, P.sp[2] - 0.5 * br]; P.hy += 0.05 * br; P.hx += 0.1 * sway; P.bank += 0.35 * sway;
    P.aL = P.aL.slice(); P.aR = P.aR.slice(); P.aL[0] -= 0.6 * br; P.aR[0] -= 0.6 * br; P.aL[5] += 2.5 * sin(TAU * t / 5.1); P.aR[5] += 2.5 * sin(TAU * t / 6.3 + 2);
    /* gangen: vekten over foten som bærer, overkroppen lener seg over den og vrir seg lite, armene henger og pendler litt etter */
    if (gait) { const ph = sx; P.hx += 1.5 * ph; P.bank += 4.0 * ph; P.tw += 4.4 * ph; P.aL[1] += 4.5 * ph; P.aR[1] -= 4.5 * ph; P.aL[0] -= 1.6 * ph; P.aR[0] += 1.6 * ph; const dp = c01(-kp.dypp / (1.05 * KS)), dpL = c01(-G.kropp(t - 0.22).dypp / (1.05 * KS)); P.lean += 2.2 * dp; P.sp[1] += 1.4 * dpL; P.shr = [P.shr[0] - 3 * dp, P.shr[1] - 3 * dp];
      /* hendene lever: håndleddet gir etter og fingrene spriker litt i hvert nedslag, og faller til ro etterpå (litt etter kroppen) */
      P.aL[4] += 7 * dpL - 3 * ph; P.aR[4] += 7 * dpL + 3 * ph; P.aL[5] -= 9 * dpL; P.aR[5] -= 9 * dpL; P.aL[3] += 4 * dpL; P.aR[3] += 4 * dpL; }
    const Gm = { at: [HOME[0], HOME[2] + zr], psi: 0, dy: kp.dypp, fot: [[f0.p[0], f0.p[1] + sole, f0.p[2]], [f1.p[0], f1.p[1] + sole, f1.p[2]]], rull: [0, 0], arm: W.RGW ? null : [haand(0, t), haand(1, t)] };
    if (W.RGP) W.RGP(P, Gm, t); return { P, G: Gm, kp, f0, f1 }; };

  /* ================= STEDET ================= En dal i daggry: en eng med ung gran, tett granskog rundt, dalsider og fjell, og sola bak fjellet i øst (−Z). Kjempen sover i
     origo og vender mot +Z, der vi står ved steinporten. Alt stedet tegner, deler lyset og lufta under (WU): himmelens lys ovenfra, sola (når den kommer), lyset fra prikkene,
     ett lys til (uLx: hånda av lys og smellet), og en dis som er tettest nede i dalen og lyser varmt mot sola. */
  const SUN = nrm([0.2, 0.285, -1]);   /* sola: 15,6° over horisonten, litt til høyre bak den */
  const WCH = `uniform vec3 uSunD, uSunL, uAmb, uAmbG, uFgC, uFgW, uSunC, uGemC, uLxC; uniform vec4 uAtm, uGem, uSk, uLx; uniform float uWt, uDg;
vec3 fogCol(vec3 v){ float s = max(dot(v, uSunD), 0.); return mix(uFgC, uFgW, pow(s, 2.5) * uAtm.z) + uSunC * pow(s, 20.) * uAtm.z * .5; }
float fogAmt(vec3 w){ vec3 r = w - cameraPosition; float d = length(r), hm = max(.5 * (w.y + cameraPosition.y), 0.); return 1. - exp(-d * uAtm.x * (exp(-hm / uAtm.y) + uAtm.w * exp(-hm / 5.))); }
vec3 atmo(vec3 col, vec3 w){ return mix(col, fogCol(normalize(w - cameraPosition)), fogAmt(w)); }
vec3 wlit(vec3 N, vec3 w, float sh){ vec3 L = mix(uAmbG, uAmb, N.y * .5 + .5) + uSunL * max(dot(N, uSunD), 0.) * sh; vec3 d = uGem.xyz - w; float dl = length(d);
  L += uGemC * (max(dot(N, d / max(dl, .01)), 0.) * .7 + .3) / (1. + dl * dl / (uGem.w * uGem.w));
  if (uLx.w > 0.) { d = uLx.xyz - w; dl = length(d); L += uLxC * (max(dot(N, d / max(dl, .01)), 0.) * .8 + .2) / (1. + dl * dl / (uLx.w * uLx.w)); } return L; }
`;
  /* himmelen: natt som går mot dag (uSk.x), skyer i bånd som åpner seg rundt sola (uSk.y), stjerner som blekner (uSk.z), morgengryet i øst (uDg: kaldt blågrønt → fersken →
     gull), stråler ut fra sola mellom skyene, og tre fjellrygger */
  const SKYF = `varying vec3 vW;
${CO}
${WCH}
float ridge(float az, float f, float sd){ return fbm(vec2(az * f + sd, sd * 1.7)) + .5 * abs(fbm(vec2(az * f * 2.3 + sd * 3., 2.)) - .5); }
void main(){ vec3 d = normalize(vW - cameraPosition); float el = d.y, az = atan(d.x, -d.z), s = max(dot(d, uSunD), 0.), day = uSk.x, ep = max(el, 0.);
  float ost = pow(max(dot(normalize(vec2(d.x, d.z) + 1e-5), normalize(uSunD.xz)), 0.), 2.2);
  vec3 zen = mix(vec3(.011, .024, .062), vec3(.03, .075, .18), day), hor = mix(vec3(.12, .2, .29), vec3(.2, .25, .31), day), col = mix(hor, zen, pow(clamp(el * 1.1, 0., 1.), .46));
  /* morgengryet: båndet i øst */
  vec3 gry = mix(vec3(.12, .25, .34), mix(vec3(.55, .25, .2), vec3(1., .56, .24), exp(-ep * 5.5)), uDg); col += gry * exp(-ep * mix(4.4, 3.6, uDg)) * (.18 + .82 * ost) * mix(.95, .95, uDg);
  col += uSunC * (pow(s, 5.) * .26 + pow(s, 26.) * .4) * day;
  { vec2 g = vec2(az * 220., el * 220.), ci = floor(g), cf = fract(g) - .5; float h = h21(ci), st = step(.992, h) * (1. - smoothstep(.02, .17, length(cf + (h22(ci) - .5) * .5))); col += vec3(.6, .7, .9) * st * uSk.z * smoothstep(.12, .35, el) * (.5 + .5 * sin(uWt * 1.5 + h * 60.)); }
  vec2 q = d.xz / (el + .16); float c1 = fbm(q * .8 + vec2(uWt * .02, 0.)), c2 = fbm(q * 2.1 + c1 * 1.6 - vec2(0., uWt * .014)), cl = c1 * .68 + c2 * .32;
  float cov = smoothstep(.4, .68, cl) * smoothstep(-.01, .1, el) * (1. - smoothstep(.5, .9, el)), ang = acos(clamp(dot(d, uSunD), -1., 1.));
  cov *= 1. - uSk.y * exp(-pow(ang / (.16 + .6 * uSk.y), 2.));
  /* skyene: mørke buker, og lyset fra øst tar dem nedenfra */
  vec3 cc = mix(vec3(.03, .045, .075), vec3(.1, .135, .18), c2) * (1. + 1.2 * day); cc += gry * (.12 + .5 * smoothstep(.45, .2, el)) * (.3 + .7 * ost) * uDg * (1.2 - cl) + uSunC * (pow(s, 4.) * .6 + .06) * day * (1.15 - cl);
  col = mix(col, cc, cov * .88);
  /* sola: en glød, ikke en skive, og stråler ut mellom skyene */
  { vec3 e1 = normalize(cross(uSunD, vec3(0., 1., 0.))), e2 = cross(e1, uSunD); float a = atan(dot(d, e2), dot(d, e1)); float r1 = vn(vec2(a * 3.2 + 20., uWt * .07)), r2 = vn(vec2(a * 8.5 + 60., uWt * .11 + 7.)), ry = smoothstep(.42, .85, r1 * .6 + r2 * .4);
    col += uSunC * uSk.y * (ry * exp(-ang * 2.3) * .62 * smoothstep(.02, .16, ang) + exp(-ang * ang * 90.) * .75 + exp(-ang * ang * 700.) * 1.1); }
  /* fjellene: tre rygger bak hverandre, lysere jo lenger unna, med et tynt lys i kammen mot sola */
  for (int i = 0; i < 3; i++) { float fi = float(i), e0 = (.115 - .033 * fi) * (.55 + .9 * ridge(az, 1.6 + fi * 1.1, 3. + fi * 7.)) - .012 * fi;
    float m = smoothstep(e0 + .003, e0 - .003, el); vec3 rc = mix(fogCol(d), vec3(.012, .02, .03) * (1. + .6 * day), .34 + .26 * fi);
    rc += (uSunC * day * .5 + gry * uDg * .16 * ost) * smoothstep(e0 - .014, e0, el) * (.2 + pow(s, 6.)); col = mix(col, rc, m); }
  col = mix(col, fogCol(d), smoothstep(.05, -.03, el));
  gl_FragColor = vec4(col, 1.); }`;
  /* RILLENE: fra hver av de tre søylene går en rille i bakken inn til åsen, i rette vinkler som mønstrene til Regi-trioen. Når søylene svarer, renner lyset i dem. */
  const PIL = [{ p: [-30, 0, 12], h: 15, r: 2.3, c: '#ff5a2a', rot: 0.25 }, { p: [33.5, 0, -3], h: 16, r: 2.3, c: '#5ad8ff', rot: -0.2 }, { p: [25, 0, 23.5], h: 11, r: 2.2, c: '#dfe8f0', rot: 0.1 }];
  const RILL = [[[-30, 15], [-30, 23], [-17, 23], [-17, 11]], [[33.5, 1], [33.5, 15], [15, 15], [15, 7]], [[25, 26.5], [25, 33], [2, 33], [2, 8]]], RSEG = [];
  RILL.forEach((L, k) => { let l0 = 0; for (let i = 0; i + 1 < L.length; i++) { const l = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]); RSEG.push({ a: L[i], b: L[i + 1], l0, l, k }); l0 += l; } RILL[k].len = l0; });
  /* bakken: eng med mose og jord, hull og rotvelt der den lå, fotspor som presser jorda ned, rillene, striper av sol mellom trærnes skygger, og skyggen av kjempen.
     bk() er flaten (farge og normal), delt med haugen som buler opp der hånda kommer. */
  const BK = `uniform vec4 uFp[8], uHole, uRs[9]; uniform vec2 uRo[9]; uniform vec4 uRf; uniform vec3 uRc[3];
vec3 gExt;
vec3 bk(vec2 w, float dc, out vec3 N){ float n1 = fbm(w * .045), n2 = fbm(w * .31 + 5.), n3 = vn(w * 2.3) * (1. - smoothstep(20., 60., dc)), n4 = vn(w * 9.) * (1. - smoothstep(6., 22., dc));
  vec3 grass = mix(vec3(.03, .058, .036), vec3(.07, .112, .052), n2), earth = vec3(.056, .046, .036) * (.55 + .7 * n3), moss = vec3(.04, .09, .042);
  vec3 alb = mix(earth, grass, smoothstep(.34, .58, n1 * .55 + n2 * .45)); alb = mix(alb, moss, smoothstep(.55, .75, fbm(w * .12 + 20.)) * .7); alb *= .74 + .34 * n3 + .26 * n4;
  N = normalize(vec3((n2 - .5) * 1.1 + (n3 - .5) * .6, 1., (fbm(w * .31 + 11.) - .5) * 1.1 + (n4 - .5) * .5)); gExt = vec3(0.);
  /* hullet der den lå: rå jord i klumper, mørkest innerst */
  { float d = length(w - uHole.xy), k = (1. - smoothstep(uHole.z * .72, uHole.z * (1.05 + .25 * (n2 - .5)), d)) * uHole.w; if (k > 0.) { vec3 v = voro(w * .55 + n2 * 2.); float cl = smoothstep(.04, .2, v.y - v.x);
    alb = mix(alb, vec3(.052, .04, .031) * (.45 + .75 * cl) * (.6 + .5 * v.z), k); N = normalize(mix(N, vec3((v.z - .5) * 1.4, 1., (n3 - .5) * 1.4), k * .8)); } }
  /* fotsporene: en flate presset ned, mørk kant mot sola, sprekker utover */
  for (int i = 0; i < 8; i++) { vec4 f = uFp[i]; if (f.w <= 0.) continue; vec2 dv = w - f.xy; float d = length(dv) / f.z; if (d > 3.2) continue; float ins = 1. - smoothstep(.82, 1.02 + .12 * (n2 - .5), d);
    vec3 v = voro(w * .34 + 3.); float ck = (1. - smoothstep(.02, .08, v.y - v.x)) * (1. - smoothstep(1., 3.1, d)) * smoothstep(.9, 1.1, d);
    alb = mix(alb, vec3(.042, .034, .027) * (.7 + .5 * n3), ins * f.w * .9); alb *= 1. - .75 * ck * f.w; float rimk = smoothstep(.75, 1., d) * (1. - smoothstep(1., 1.35, d)) * f.w; N = normalize(N + vec3(dv.x, 0., dv.y) / max(length(dv), .01) * rimk * 1.5); }
  /* rillene: hugget stein i enga, og lyset som renner i dem (uRf = hvor langt fronten er kommet, per søyle) */
  for (int i = 0; i < 9; i++) { vec4 q = uRs[i]; vec2 ab = q.zw - q.xy, ap = w - q.xy; float l2 = dot(ab, ab), h = clamp(dot(ap, ab) / l2, 0., 1.), d = length(ap - ab * h); if (d > 5.) continue; int k = int(uRo[i].y + .5); float s = uRo[i].x + h * sqrt(l2), fr = k == 0 ? uRf.x : k == 1 ? uRf.y : uRf.z;
    float st = (1. - smoothstep(.75, 1.15, d + .5 * (n3 - .5))) * smoothstep(.2, .5, n2 + .25), gr = 1. - smoothstep(.16, .34, d); alb = mix(alb, vec3(.1, .105, .11) * (.6 + .6 * n3), st * .8); alb *= 1. - .85 * gr * st;
    float on = smoothstep(0., 1.6, fr - s) * uRf.w, hd = exp(-pow((fr - s - .8) / 1.8, 2.)) * uRf.w; gExt += uRc[k] * (gr * (1.8 * on + 2. * hd) + exp(-d * d * .6) * (.26 * on + .7 * hd)); }
  return alb; }
`;
  const GNDF = `varying vec3 vW; uniform vec4 uShd; uniform vec3 uShd2;
${CO}
${WCH}
${BK}
void main(){ vec2 w = vW.xz; float dc = length(cameraPosition - vW); vec3 N, alb = bk(w, dc, N); float n4 = vn(w * 9.);
  /* sola: striper av lys mellom trærnes lange skygger, og skyggen av kjempen (kroppen, og armene når de løftes) */
  vec2 sd = normalize(uSunD.xz), pr = vec2(-sd.y, sd.x); float ac = dot(w, pr), al = dot(w, sd), st = smoothstep(.36, .6, fbm(vec2(ac * .2, al * .018) + 3.)) * (.55 + .45 * smoothstep(.3, .6, fbm(vec2(ac * .55, al * .05))));
  float sh = st; { vec2 g = w - uShd.xy; float sA = -dot(g, sd), a = dot(g, pr), tn = uSunD.y / max(length(uSunD.xz), 1e-3), h = sA * tn, pen = .6 + sA * .035;
    float bw = uShd.z * (h < uShd2.x ? .92 : 1.) * (1. - smoothstep(uShd2.y * .82, uShd2.y, h)), body = (1. - smoothstep(bw - pen, bw + pen, abs(a))) * step(0., sA) * step(h, uShd2.y);
    float arm = (1. - smoothstep(uShd.w - pen, uShd.w + pen, abs(a))) * (1. - smoothstep(1.6 + pen * .5, 2.6 + pen, abs(h - uShd2.z))) * step(0., sA); sh *= 1. - max(body, arm) * .92; }
  vec3 col = alb * wlit(N, vW, sh) + gExt;
  col += uSunL * pow(max(dot(reflect(normalize(vW - cameraPosition), N), uSunD), 0.), 18.) * .06 * sh * (.3 + n4);   /* dugg som blinker mot sola */
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* HAUGEN der hånda kommer: bakken buler opp, sprekker, og blir et krater med en voll av jord når den bryter gjennom (uB = [hvor høyt den buler, krateret 0–1]) */
  const BULV = `varying vec3 vW; varying vec2 vB; uniform vec2 uB;
${CO}
float bh(vec2 p){ float r = length(p), n = fbm(p * .55 + 3.), n2 = vn(p * 1.7); float dome = uB.x * exp(-r * r / 15.) * (.8 + .5 * n), voll = uB.y * (1.7 * exp(-pow((r - 4.7 - 1.2 * (n - .5)) / 1.5, 2.)) + .45 * n2 * exp(-r * r / 40.)); return (dome * (1. - uB.y) + voll) * (1. - smoothstep(7.2, 9., r)); }
void main(){ vB = position.xz; float h = bh(position.xz), e = .25; vec4 w = modelMatrix * vec4(position.x, h + .02 - .3 * smoothstep(8.4, 9.2, length(position.xz)), position.z, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BULF = `varying vec3 vW; varying vec2 vB; uniform vec2 uB;
${CO}
${WCH}
${BK}
void main(){ float dc = length(cameraPosition - vW); vec3 Ng, alb = bk(vW.xz, dc, Ng), N = normalize(cross(dFdx(vW), dFdy(vW))); if (N.y < 0.) N = -N; N = normalize(N + (Ng - vec3(0., 1., 0.)) * .6); float r = length(vB), n3 = vn(vB * 2.6);
  vec3 v = voro(vB * .52 + 2.); float ck = (1. - smoothstep(.03, .13, v.y - v.x)) * smoothstep(.15, .9, uB.x) * (1. - smoothstep(4., 7., r)) * (1. - uB.y); vec3 rj = vec3(.07, .052, .038) * (.5 + .8 * n3) * (.6 + .6 * v.z);
  alb = mix(alb, rj, max(uB.y * (1. - smoothstep(5.4, 7.2, r + 1.5 * (n3 - .5))), smoothstep(.9, 2.4, uB.x) * .35)); alb *= 1. - .9 * ck; alb *= 1. - .75 * uB.y * (1. - smoothstep(1.5, 4.2, r));
  gl_FragColor = vec4(atmo(alb * wlit(N, vW, .5) + gExt * (1. - uB.y), vW), 1.); }`;
  /* dalsidene: skog som mønster (tretopper i rader oppover lia), berg øverst */
  const HILLF = `varying vec3 vW, vN;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN); float az = atan(vW.x, -vW.z), rr = length(vW.xz); vec2 q = vec2(az * rr * .09, vW.y * .16 + rr * .03);
  float t1 = vn(q * vec2(1., .55)), t2 = vn(q * 2.7 + 7.), saw = fract(q.y * 1.1 + t1 * 2.), tree = smoothstep(.0, .5, saw) * (.6 + .4 * t2);
  vec3 alb = mix(vec3(.012, .026, .02), vec3(.04, .075, .05), tree * t1); alb = mix(alb, vec3(.07, .07, .075), smoothstep(.55, .8, fbm(q * .12) + vW.y * .003 - .1) * .6);
  vec3 col = alb * wlit(normalize(N + vec3(0., .4, 0.) * (t2 - .5)), vW, 1.); gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* granene: én form, mange trær. Hvert tre svaier i vinden, bøyer seg når en ring (hjerteslaget, brølet, et steg) går over det, og kan knekke eller veltes (aJ: når, hvilken
     vei, hvor høyt oppe bruddet er). Alt regnes i hjørneskyggeren fra tiden. EVB er bøyen, delt med gresset. */
  const EVB = `uniform vec4 uEv[8], uEvR[8]; uniform float uWt, uWind, uTime;
vec2 evBend(vec2 xz, float sd){ vec2 b = vec2(0.); for (int i = 0; i < 8; i++) { vec4 e = uEv[i]; if (e.w <= 0.) continue; vec2 dv = xz - e.xy; float d = length(dv), RR = uEvR[i].x, tf = uEvR[i].y; if (d > RR * .985) continue;
    float ta = uTime - e.z + tf * log(1. - d / RR); if (ta > 0.) b += dv / max(d, 1.) * e.w * (1. - .7 * d / RR) * (1. - exp(-ta * 7.)) * exp(-ta * uEvR[i].z) * cos(ta * uEvR[i].w + .3 * sd); } return b; }
`;
  const TREV = `attribute vec4 aI, aJ; attribute vec2 aV; varying vec3 vW, vN; varying vec4 vK;
${EVB}
vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rAx(vec3 v, vec3 ax, float a){ float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); }
void main(){ float h = aI.z, y01 = position.y; vec3 p = rY(position * h, aI.w), n = rY(normal, aI.w), base = vec3(aI.x, 0., aI.y);
  float ph = uWt * (.8 + .4 * aJ.x) + base.x * .045 + base.z * .037; vec2 bend = vec2(sin(ph) + .45 * sin(ph * 2.3 + 1.), cos(ph * .8 + 2.)) * .016 * uWind + evBend(base.xz, aJ.x);
  float y2 = y01 * y01; p.xz += bend * y2 * h; p.y -= dot(bend, bend) * y2 * h * .5;
  float tau = uTime - aJ.y; if (tau > 0.) { float br = max(aJ.w, 0.), T = 1.15 + .09 * h, u = tau / T, ang = u < 1. ? 1.47 * u * u : 1.47 - .09 * exp(-3.5 * (u - 1.)) * abs(sin(7. * (u - 1.)));
    if (aJ.w > 1.5) { ang = min(ang, (aJ.w - 2.) * 1.5); br = 0.; }   /* bare lagt på skrå */
    vec3 ax = vec3(cos(aJ.z), 0., sin(aJ.z)), pv = vec3(0., br * h, 0.); if (y01 > br - .001) { p = pv + rAx(p - pv, ax, ang); n = rAx(n, ax, ang); } }
  vec3 w = base + p; vW = w; vN = n; vK = vec4(y01, aV.x, aJ.x, aV.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TREF = `varying vec3 vW, vN; varying vec4 vK;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N; float tip = vK.y, n = vn(vW.xz * 1.9 + vW.y * 2.7 + vK.z * 30.), n2 = vn(vec2(atan(N.x, N.z) * 9., vW.y * 5.) + vK.z * 9.);
  vec3 alb = vK.w > .5 ? vec3(.06, .045, .034) * (.6 + .7 * n) : mix(vec3(.011, .027, .022), vec3(.045, .095, .058), tip * (.5 + .5 * n)) * (.7 + .5 * vK.z) * (.7 + .5 * n2);
  float back = pow(max(dot(-V, uSunD), 0.), 5.) * tip;
  vec3 col = alb * wlit(N, vW, .8) + uSunL * vec3(.18, .2, .06) * back * (.4 + .6 * n) * .3;   /* lyset gjennom nålene mot sola */
  col += fogCol(-V) * pow(1. - abs(dot(N, V)), 2.2) * tip * (.25 + .5 * n) * (.3 + .9 * uSk.w);   /* himmelens lys i kanten av greinene */
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* GRESSET: strå nær kameraet, på et rutenett som følger med det (stedet til hvert strå står fast i verden). Det svaier, legger seg når ringene går over, og lyser i tuppene mot sola. */
  const GRSV = `attribute vec4 aG; varying vec3 vW; varying vec3 vK; uniform vec4 uHole, uGc; uniform vec4 uFp[8];
${EVB}
float hG(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vG(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hG(i), hG(i + vec2(1., 0.)), f.x), mix(hG(i + vec2(0., 1.)), hG(i + vec2(1., 1.)), f.x), f.y); }
void main(){ float L = uGc.z; vec2 c = uGc.xy, w = aG.xy * L; w += L * floor((c - w) / L + .5); vec2 r = (w - c) / (L * .5); float ed = 1. - smoothstep(.72, 1., max(abs(r.x), abs(r.y)));
  float dn = smoothstep(.3, .55, vG(w * .14 + 3.) * .6 + vG(w * .5) * .4), hh = (.28 + .62 * aG.z * aG.z + .25 * aG.w) * (.35 + .65 * dn) * ed * uGc.w; hh *= 1. - (1. - smoothstep(uHole.z * .8, uHole.z * 1.1, length(w - uHole.xy))) * uHole.w;
  for (int i = 0; i < 8; i++) { if (uFp[i].w > 0.) hh *= 1. - .94 * uFp[i].w * (1. - smoothstep(.9, 1.2, length(w - uFp[i].xy) / uFp[i].z)); }
  if (hh < .04) { gl_Position = vec4(2., 2., 2., 1.); vW = vec3(0.); vK = vec3(0.); return; }
  float a = aG.w * 40., y = position.y, ph = uWt * (1.5 + aG.z) + w.x * .35 + w.y * .28; vec2 bd = vec2(sin(ph) + .4 * sin(ph * 2.1), cos(ph * .9)) * .12 * uWind + vec2(cos(a * 3.), sin(a * 3.)) * .28 + clamp(evBend(w, aG.z) * 2.6, -1.3, 1.3);
  float bl = length(bd), ba = min(bl, 1.35), s = sin(ba * y), cs = cos(ba * y * .6); vec2 bn = bd / max(bl, 1e-4);
  vec3 p = vec3(w.x, 0., w.y) + vec3(bn.x * s, y * cs, bn.y * s) * hh + vec3(cos(a), 0., sin(a)) * position.x * (.022 + .016 * aG.z) * (1. - y * y);
  vW = p; vK = vec3(y, aG.z, dn); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const GRSF = `varying vec3 vW; varying vec3 vK;
${CO}
${WCH}
void main(){ vec3 V = normalize(cameraPosition - vW); float y = vK.x; vec3 alb = mix(vec3(.02, .036, .022), mix(vec3(.065, .12, .052), vec3(.13, .135, .06), vK.y * vK.y), y) * (.7 + .5 * vK.y);
  float back = pow(max(dot(-V, uSunD), 0.), 3.); vec3 col = alb * wlit(vec3(0., 1., 0.), vW, .7) * (.35 + .75 * y) + uSunL * vec3(.3, .28, .08) * back * y * y * .35 + fogCol(-V) * y * y * (.05 + .1 * uSk.w);
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* ruinene: stein med mose oppå og på nordsida, og (søylene) et mønster av prikker hugget inn, som lyser når søylen svarer */
  const STOF = `varying vec3 vW, vN, vO; uniform vec3 uDot[7]; uniform vec4 uDk; uniform vec3 uDc;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN), an = abs(N); vec2 sp = an.y > .6 ? vW.xz : an.x > an.z ? vW.zy : vW.xy; float n1 = fbm(sp * .7), n2 = vn(sp * 4.3), n3 = vn(sp * 13.);
  vec2 b = sp / vec2(1.9, .95); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); float mort = smoothstep(0., .07, min(min(f.x, 1. - f.x) * 2., min(f.y, 1. - f.y))), ve = abs(fbm(sp * .9 + 4.) - .5);
  vec3 alb = vec3(.105, .11, .112) * (.6 + .6 * n1) * (.8 + .3 * n2) * (.5 + .5 * mix(1., mort, step(an.y, .6))) * (.9 + .2 * n3) * (1. - .55 * (1. - smoothstep(.008, .03, ve)));
  float ms = smoothstep(.45, .7, N.y * .6 + n1 * .7 + (1. - smoothstep(0., 4., vW.y)) * .3); alb = mix(alb, vec3(.045, .095, .04) * (.5 + .8 * n2), ms * .85);
  vec3 V = normalize(cameraPosition - vW), Nb = normalize(N + vec3(n2 - .5, (n3 - .5) * .6, n1 - .5) * .5), col = alb * wlit(Nb, vW, 1.); col += fogCol(-V) * pow(1. - max(dot(N, V), 0.), 3.) * .22;
  if (uDk.w > 0.) { float a = atan(vO.x, vO.z), tot = 0., cut = 0.; for (int k = 0; k < 2; k++) { float aa = a - uDk.y - float(k) * 3.14159; aa = atan(sin(aa), cos(aa)); vec2 q = vec2(aa * uDk.w, vO.y - uDk.z);
      for (int i = 0; i < 7; i++) { vec3 dt = uDot[i]; if (dt.z < .5) continue; float d = length(q - dt.xy * uDk.w * .31); cut = max(cut, 1. - smoothstep(.2, .26, d / uDk.w * 3.2)); tot += exp(-d * d / (uDk.w * uDk.w * .03)); } }
    col = mix(col, vec3(.004, .005, .006), cut * (1. - min(uDk.x, 1.))); col += uDc * (cut * 1.7 + tot * .24) * uDk.x; }
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* en gran: sju skjørt av greiner som henger i spisser, og en stamme. aV = (hvor langt ute på greina, 1 for stammen) */
  const spruce = T => { const pos = [], nor = [], av = [], idx = [], NS = 12, tiers = 7; let vi = 0;
    const ring = (y, r, tip, trunk, tg) => { for (let i = 0; i <= NS; i++) { const a = i / NS * TAU, k = tg ? (i % 2 ? 0.66 : 1.06) : 1; pos.push(cos(a) * r * k, y + (tg ? (i % 2 ? 0.012 : -0.014) : 0), sin(a) * r * k); nor.push(cos(a), 0.45, sin(a)); av.push(tip * (tg && i % 2 ? 0.55 : 1), trunk); } return (vi += NS + 1) - NS - 1; };
    const band = (a, b) => { for (let i = 0; i < NS; i++) idx.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); };
    band(ring(0, 0.022, 0, 1), ring(0.34, 0.012, 0, 1));
    for (let k = 0; k < tiers; k++) { const u = k / tiers, y0 = 0.13 + 0.81 * u, r0 = 0.235 * (1 - u * 0.86) + 0.012, y1 = y0 + 0.87 / tiers * 1.8, a = ring(y0 - 0.04 * (1 - u), r0, 1, 0, 1), b = ring(y0 + 0.028, r0 * 0.56, 0.4, 0), c = ring(min(1, y1), r0 * 0.09, 0, 0); band(a, b); band(b, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('aV', new T.BufferAttribute(new Float32Array(av), 2)); g.setIndex(idx); return g; };
  /* Prikkmønstrene til de tre (punktskrift, som i den gamle filmen: raidf.js REGD): Regirock, Regice, Registeel */
  const REGD = [[[-2, 0], [-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1], [2, 0]], [[-1.5, 1], [-0.5, 1], [0.5, 1], [1.5, 1], [0, 0], [-1, -1], [1, -1]], [[0, 1.3], [-1.2, 0.5], [1.2, 0.5], [0, 0], [-1.2, -0.8], [1.2, -0.8], [0, -1.5]]];
  /* KAMERAENE (verdens plasser, m): her, så trærne vet hvor de ikke kan stå ([kamera x, z, mål x, z, hvor langt fri sikt, halv bredde]) */
  const CAM = { PORT: [-19.6, 2.1, 59.5], VID: [1.5, 8.5, 67], NAER: [-6.5, 1.5, 27], HAND: [-15.5, 1.25, 29.5], OPP: [3.2, 1.3, 37], BROL: [-8.3, 1.9, 43.5], MOT: [-1.5, 1.9, 69], GRIP: [-7, 1.7, 71] };
  const SIKT = [[-19.6, 62, 0, 0, 62, 4.5], [1.5, 70, 0, 6, 34, 5], [-6.5, 30, 0, 4, 30, 9], [-15.5, 33, -16, 8, 30, 9], [3.2, 40, 0, 2, 40, 12], [-8.3, 46, 0, 0, 46, 8], [-1.5, 72, 0, 24, 50, 7], [-7, 74, -7, 24, 52, 9], [-2.4, 25, -6, 8, 20, 9], [13.5, -20, 0, 8, 26, 9], [0, 46, 0, 8, 40, 9]];
  const klar = (x, z, h) => { for (const q of SIKT) { const dx = q[2] - q[0], dz = q[3] - q[1], L = Math.hypot(dx, dz), sA = ((x - q[0]) * dx + (z - q[1]) * dz) / L; if (sA < -2 || sA > q[4]) continue; const d = abs((x - q[0]) * dz - (z - q[1]) * dx) / L; if (d < q[5] * (h > 6 ? 1 : 0.6)) return false; } return true; };
  const vnz = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const fbz = (x, y, s) => 0.5 * vnz(x, y, s) + 0.28 * vnz(x * 2.1 + 3, y * 2.1 + 7, s + 1) + 0.15 * vnz(x * 4.3 + 11, y * 4.3 + 5, s + 2) + 0.07 * vnz(x * 8.7, y * 8.7, s + 3);
  /* trærne: [x, z, høyde, dreining, frø]. Enga rundt åsen har spredt ung gran, skogen rundt er tett og høy. Ingen står i siktlinjene eller inntil ruinene og rillene. */
  const naerRill = (x, z, r) => RSEG.some(q => { const ax = q.b[0] - q.a[0], az = q.b[1] - q.a[1], h = c01(((x - q.a[0]) * ax + (z - q.a[1]) * az) / (q.l * q.l)); return Math.hypot(x - q.a[0] - ax * h, z - q.a[1] - az * h) < r; });
  const TRAER = (() => { let L = null; return () => { if (L) return L; L = []; const st = 6.4;
    for (let gx = -31; gx <= 31; gx++) for (let gz = -30; gz <= 20; gz++) { const i = gx * 97 + gz * 13 + 5000, x = gx * st + (rnd(i, 1) - 0.5) * st * 0.9, z = gz * st + (rnd(i, 2) - 0.5) * st * 0.9 - 6, r = Math.hypot(x, z), an = Math.atan2(x, z);
      if (r > 196 || aasH(x, z) > 0.3 || (r < 30 && z > -2)) continue; const rc = (46 + 14 * fbz(an * 1.3 + 9, 1.5, 7)) * (z < 4 ? 0.52 + 0.4 * c01((z + 30) / 34) : 1.08), eng = r < rc, kant = c01((r - rc) / 14);
      if (z > 20 && abs(x) < 24 + (z - 20) * 0.1) continue; if (Math.hypot(x - GATE[0], z - GATE[2]) < 11 || naerRill(x, z, 3)) continue; if (PIL.some(q => Math.hypot(x - q.p[0], z - q.p[2]) < 5.5)) continue;
      const keep = eng ? 0.14 : 0.5 + 0.38 * kant; if (rnd(i, 3) > keep) continue;
      const h0 = eng ? 9 : 14; if (!klar(x, z, h0)) continue;
      const h = eng ? 4.2 + 5.6 * rnd(i, 4) * rnd(i, 6) + 1.5 * rnd(i, 7) : (8.5 + 8 * rnd(i, 4)) * (0.75 + 0.3 * kant) + (rnd(i, 6) > 0.9 ? 4 : 0); L.push([x, z, h, rnd(i, 5) * TAU, rnd(i, 8)]); }
    return L; }; })();
  /* Trærne som knekker: der en fot settes ned, knekkes de som står under den (lavt brudd, ut til sidene), og de som står like ved, legges på skrå. Holtet av ung gran står i
     veien for stegene. [når, vinkel, brudd] per tre; brudd > 2 = bare lagt på skrå (brudd − 2 = hvor mye). */
  const HOLT = (() => { const L = []; for (let i = 0; i < 64; i++) { const x = (rnd(i, 41) - 0.5) * 42, z = 8 + 27 * rnd(i, 42); if (z < 12 && abs(x) < 20) { if (rnd(i, 46) > 0.4 || z < 9) continue; } if (Math.hypot(x - HR0[0], z - HR0[2]) < 10 || naerRill(x, z, 2)) continue; if (x > -13 && x < 3 && z < 34) continue; const midt = abs(x) < 13 && z < 32, h = midt ? 1.5 + 1.1 * rnd(i, 43) : 3.2 + 3.6 * rnd(i, 43); if (!midt && !klar(x, z, h)) continue; if (L.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.6)) continue; L.push([x, z, h, rnd(i, 44) * TAU, rnd(i, 45)]); } return L; })();
  const FOTR = 3.7 * KS;
  const fall = (x, z, i) => { let best = [1e9, 0, 0];
    const dh = Math.hypot(x - HR2[0], z - HR2[2] - 3); if (dh < 9) return [Q.TAK + 0.01 + dh * 0.015, Math.atan2(z - HR2[2] - 3, -(x - HR2[0])) + (rnd(i, 57) - 0.5) * 0.5, dh < 6 ? 0.06 : 2.75];
    for (const f of FOTSPOR) { const dx = x - f.p[0], dz = z - f.p[2], d = Math.hypot(dx, dz);   /* aksen: tverrs på retningen bort fra foten */
      if (d < FOTR * 1.15) { if (f.t < best[0]) best = [f.t - 0.1 + 0.08 * rnd(i, 51), Math.atan2(dz, -dx) + (rnd(i, 52) - 0.5) * 0.5, 0.05 + 0.16 * rnd(i, 53)]; }
      else if (d < FOTR * 2.4 && best[0] > 1e8) best = [f.t + 0.03 + 0.2 * rnd(i, 54), Math.atan2(dz, -dx) + (rnd(i, 55) - 0.5) * 0.4, 2 + (0.2 + 0.45 * rnd(i, 56)) * (1 - (d - FOTR) / (FOTR * 1.5))]; }
    return best; };

  /* ================= ÅSEN ================= Det vi tror er en ås med mose og småskog, er jord og stein som har lagt seg over den i tusen år. Flaten er delt i biter på forhånd.
     Der en prikk tennes, svis mosen bort i et hull, så brystet under synes. Når hånda slår ned, velter flakene foran brystet utover. Bitene på skuldrene og ryggen henger fast i
     kroppen (de følger benet de ligger på), med trærne på, og glir av én etter én; de siste blåses av i brølet. Banene regnes her (mkBiter), og skyggeleggeren får plassen og
     dreiningen til hver bit. Trærne og gresstustene på åsen står i hver sin bit og følger den. */
  const MZ = 0.5, MRX = 23.5, MRF = 6.6, MRB = 23.5, MH = 19.2, MTYKK = 2.3, NB = 54;
  /* Åsens form: en naturlig ås, ikke en kuppel. Foten er ujevn, to pukler ligger der skulderkuppene er under mosen (den venstre i bildet høyest), med et søkk imellom der hodet
     er, og ryggen går slakt ut bak mot skogen. Forsiden er bratt: der ligger brystet og prikkene like under mosen. */
  const aasH = (x, z) => { const an = Math.atan2(x, z - MZ), rk = 1 + 0.2 * (fbz(an * 1.1 + 5, 2.2, 27) - 0.5) * (z > MZ ? 0.5 : 1) + (z < MZ ? 0.16 * c01(x / MRX) + 0.08 * c01(-x / MRX) : 0);
      const u = x / (MRX * rk), v = (z - MZ) / ((z > MZ ? MRF : MRB * (1 + 0.22 * c01(x / MRX))) * rk), d = Math.hypot(u, v); if (d >= 1) return 0;
      const pf = Math.pow(1 - d * d * d * d, 0.62), fk = c01(v * 1.4), prof = mix(Math.pow(1 - d * d, 0.8), pf, fk);
      const pukl = 1.0 * Math.exp(-Math.pow((x - 11.6) / 6.9, 2)) + 1.3 * Math.exp(-Math.pow((x + 11.4) / 7.4, 2)), bak = Math.exp(-Math.pow((z - MZ + 2.5) / 11.2, 2));
      return max(0, (MH + 7.2 * pukl * bak) * prof * (0.94 + 0.13 * fbz(x * 0.085 + 3, z * 0.085 + 1, 21)) + ((3.0 * fbz(x * 0.26, z * 0.26, 23) - 1.3) + 1.6 * (fbz(x * 0.7, z * 0.7, 29) - 0.5)) * (1 - d * d)); };
  const BITV = `uniform vec4 uBq[${NB}], uBp[${NB}]; attribute float aN; attribute vec3 aC;
vec3 rq(vec3 v, vec4 q){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void bit(inout vec3 p, inout vec3 n){ int k = int(aN + .5); p = uBp[k].xyz + rq(p - aC, uBq[k]) * uBp[k].w; n = rq(n, uBq[k]); }
`;
  const AASV = `attribute float aK; varying vec3 vW, vN, vO; varying float vCut;
${BITV}
void main(){ vec3 p = position, n = normal; bit(p, n); vW = p; vN = n; vO = position; vCut = aK; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const AASF = `varying vec3 vW, vN, vO; varying float vCut; uniform vec4 uGm[6]; uniform vec3 uGc2[6]; uniform float uSv;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec2 sp = vO.xz + vO.y * .6, xy = vO.xy;
  /* hullene prikkene svir i mosen: en ujevn kant som gløder i prikkens farge */
  vec3 gl = vec3(0.); float hk = 0.; { float nz = fbm(xy * .55 + 3.) * .62 + vn(xy * 1.9) * .26 + vn(xy * 5.1) * .12, m = 9.; for (int i = 0; i < 6; i++) { vec4 g = uGm[i]; if (g.w <= 0.) continue; vec2 dv = (xy - g.xy) * vec2(1., .92); float d = length(dv), e = d - g.z * (.35 + 1.25 * nz);
      m = min(m, e); gl += uGc2[i] * g.w * (exp(-max(e, 0.) * 2.6) * 1.5 + exp(-d * d / 22.) * .34 + exp(-d * d / 90.) * .1); }
    if (m < 0. && vO.z > .5) discard; hk = 1. - smoothstep(0., .55, m); }
  float n0 = fbm(sp * .05 + 3.), n1 = fbm(sp * .16), n2 = vn(sp * 1.3), n3 = vn(sp * 4.7), n5 = vn(vec2(xy.x * 2.2, xy.y * 5.) + vO.z), bratt = 1. - smoothstep(.45, .8, N.y);
  vec3 moss = mix(vec3(.026, .06, .032), vec3(.085, .17, .055), smoothstep(.3, .7, n0 * .6 + n1 * .5)) * (.5 + .8 * n2) * (.7 + .6 * n5), lyng = vec3(.06, .07, .035), rock = vec3(.115, .12, .125) * (.5 + .8 * n3), earth = vec3(.095, .072, .052) * (.45 + .9 * n3) * (.7 + .5 * n2);
  vec3 alb = mix(moss, lyng, smoothstep(.55, .75, n2) * .5); alb = mix(alb, rock, smoothstep(.54, .74, n1 * .45 + n2 * .35 + bratt * .36) * .8); alb *= 1. - .45 * smoothstep(.62, .8, vn(sp * .8 + 11.));   /* mørke flekker av kratt */
  alb = mix(alb, earth, max(vCut, hk * .7));
  vec3 Nb = normalize(N + vec3(n2 - .5, (n5 - .5) * .8, n3 - .5) * .85), V = normalize(cameraPosition - vW), col = alb * wlit(Nb, vW, 1.);
  col += fogCol(-V) * pow(1. - max(dot(N, V), 0.), 3.) * .5 * (1. - .6 * vCut);   /* himmelens lys i kanten av åsen og bitene */
  col += gl * (alb * 5. + hk * .8) * smoothstep(-.35, .4, N.z) * (1. - vCut * .5) * uSv; col += alb * (uAmb * .9 + uFgC * .8) * (1. - uSv);   /* prikkenes lys på mosen rundt, sterkest i brannkanten */
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  const ATREV = `attribute vec4 aI, aJ; attribute vec2 aV; varying vec3 vW, vN; varying vec4 vK; uniform float uWind, uWt;
${BITV}
vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
void main(){ float h = aI.z, y01 = position.y; vec3 p = rY(position * h, aI.w), n = rY(normal, aI.w); float ph = uWt * (.9 + .5 * aJ.x) + aI.x * .05; p.xz += vec2(sin(ph), cos(ph * .8)) * .02 * uWind * y01 * y01 * h;
  p += vec3(aI.x, aJ.y, aI.y); bit(p, n); vW = p; vN = n; vK = vec4(y01, aV.x, aJ.x, aV.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  /* tustene på åsen: gress og bregner i biten sin, tettest på forsiden der kameraet er nær */
  const TUSV = `attribute vec4 aI; attribute vec3 aU; varying vec3 vW; varying vec3 vK; uniform float uWind, uWt; uniform vec4 uGm[6];
${BITV}
void main(){ float nzr = 1.; for (int i = 0; i < 6; i++) { vec4 g = uGm[i]; if (g.w > 0.) nzr = min(nzr, smoothstep(g.z * .85, g.z * 1.3 + .4, length(aI.xy - g.xy))); } float s = aI.w * nzr; vec3 up = normalize(aU), e1 = normalize(cross(up, vec3(.31, .2, .93))), e2 = cross(up, e1); float y = position.y, ph = uWt * 1.7 + aI.x * .5 + aI.y * .3;
  vec3 o = (e1 * (position.x + sin(ph) * .1 * uWind * y * y) + e2 * position.z + up * y) * s; o.y -= y * y * .22 * s; vec3 p = aI.xyz + o, n = up; bit(p, n); if (s < .05) p = vec3(0., -50., 0.); vW = p; vK = vec3(y, fract(aI.x * 7.3 + aI.y * 3.1), 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  /* delingen: rutenettet (tettere der forsiden er bratt), frøene og hvilken bit hver rute hører til. De FV første bitene er flakene foran brystet. */
  const FV = 9;
  const AAS = (() => { let A = null; return () => { if (A) return A; const NX = 56, x0 = -MRX * 1.3, dx = 2.6 * MRX / NX, ZJ = []; { const za = MZ - MRB * 1.45, zb = 1.5, zc = MZ + MRF * 1.14; for (let j = 0; j < 33; j++) ZJ.push(mix(za, zb, j / 33)); for (let j = 0; j <= 20; j++) ZJ.push(mix(zb, zc, j / 20)); } const NZ = ZJ.length - 1, seeds = [];
    for (let i = 0; i < FV; i++) seeds.push([(i - (FV - 1) / 2) * 4.6 + (rnd(i, 99) - 0.5) * 1.6, 5.2 + (rnd(i, 98) - 0.5) * 0.8]);
    for (let i = FV; i < NB; i++) { const a = rnd(i, 101) * TAU, r = Math.sqrt(rnd(i, 102)) * 0.97; seeds.push([cos(a) * r * MRX * 1.1, min(2.6, MZ + sin(a) * r * (sin(a) > 0 ? 3 : MRB * 1.2))]); }
    const cell = (x, z) => { const fr = z > 2.9 + 1.1 * sin(x * 0.7); let b = 0, bd = 1e9; for (let k = fr ? 0 : FV; k < (fr ? FV : NB); k++) { const d = (x - seeds[k][0]) * (x - seeds[k][0]) + (z - seeds[k][1]) * (z - seeds[k][1]) * (fr ? 0.3 : 1.5) + 1.4 * (vnz(x * 0.9, z * 0.9, 33) - 0.5); if (d < bd) { bd = d; b = k; } } return b; };
    const own = [], ch = Array.from({ length: NB }, () => ({ n: 0, c: [0, 0, 0], r: 0, y0: 1e9, y1: 0, z1: -1e9, q: [] }));
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const xa = x0 + i * dx, xb = xa + dx, za = ZJ[j], zb = ZJ[j + 1], hm = max(aasH(xa, za), aasH(xb, za), aasH(xa, zb), aasH(xb, zb)); if (hm < 0.2) { own.push(-1); continue; }
      const x = (xa + xb) / 2, z = (za + zb) / 2, k = cell(x, z), y = aasH(x, z), c = ch[k], w = zb - za; own.push(k); c.n += w; c.c[0] += x * w; c.c[1] += y * w; c.c[2] += z * w; c.y0 = min(c.y0, y); c.y1 = max(c.y1, hm); c.z1 = max(c.z1, zb); c.q.push([x, z]); }
    for (const c of ch) { if (!c.n) continue; c.c = c.c.map(v => v / c.n); c.c[1] = max(0.4, c.c[1] - MTYKK * 0.5); for (const [x, z] of c.q) c.r = max(c.r, Math.hypot(x - c.c[0], z - c.c[2]) + dx * 0.6); }
    A = { NX, NZ, x0, dx, ZJ, own, ch, cell }; return A; }; })();
  /* BITENES BANER. Hver bit hører til et ben (venstre eller høyre skulder, øverst i ryggen) eller til bakken (−1). Før den slipper (ts), følger den benets flytting fra søvnen.
     Etterpå er den et kast (fart v, spinn om ax), lander, legger seg flatt og blir liggende. Flakene foran brystet velter om foten sin. Rene funksjoner av tiden: plassen der
     hver bit slipper, regnes én gang når filmen bygges. */
  const BEN = ['LShoulder', 'RShoulder', 'Spine3'];
  const mkBiter = (T, S) => { const A = AAS(), B = [], M0 = BEN.map(() => new T.Matrix4()), D = BEN.map(() => new T.Matrix4()), V3 = (x, y, z) => new T.Vector3(x, y, z), Y = V3(0, 1, 0), tmp = V3(), q0 = new T.Quaternion(), s0 = V3(), p0 = V3();
    const pose = t => { const k = kropp(S, t); S.k = k; S.setBody(k.P, k.G); S.solve(); }, delta = out => BEN.forEach((n, i) => out[i].multiplyMatrices(S.f.bones[n].matrixWorld, M0[i]));
    pose(0); BEN.forEach((n, i) => M0[i].copy(S.f.bones[n].matrixWorld).invert());
    A.ch.forEach((c, k) => { if (!c.n) { B.push(null); return; } const [cx, cy, cz] = c.c, ol = Math.hypot(cx, cz) || 1, o = [cx / ol, cz / ol], r1 = rnd(k, 111), r2 = rnd(k, 112), r3 = rnd(k, 113), b = { c: c.c, r: c.r, ben: -1, ts: 1e9, v: [0, 0, 0], ax: V3(o[1], 0, -o[0]), w: 0, velt: 0 };
      if (k < FV) { b.velt = 1; b.pv = [cx, 0, c.z1]; b.ts = cx < -11 ? Q.HAND - 0.1 + 0.15 * r1 : Q.TAK + 0.02 + 0.006 * abs(cx - HR2[0]) + 0.12 * r1; b.T = 0.62 + 0.16 * r2; b.sd = (r3 - 0.5) * 0.5; }
      else if (cy > 9.5 && cz > -12) { b.ben = cx > 5 ? 0 : cx < -5 ? 1 : 2; const brol = false, fram = cz > -4;
        if (brol) { b.ts = Q.FLAMME + 0.02 + 0.1 * r2; const f = 11 + 9 * r3, zz = cz > -3 ? -0.25 : o[1]; b.v = [(cx >= 0 ? 1 : -1) * f * (0.7 + 0.3 * abs(o[0])), 6 + 6 * r2, zz * f * 0.8]; b.w = (1.1 + 1.4 * r1) * (cx >= 0 ? -1 : 1); b.ax = V3(0.25 * (r2 - 0.5), 0, 1).normalize(); b.brol = 1; }
        else { b.ts = Q.OPP - 0.1 + (fram ? 0.12 : 0.45) * r2; const sd = abs(cx) > 1.5 ? Math.sign(cx) : r3 > 0.5 ? 1 : -1; b.v = [sd * (fram ? 15 + 6 * r3 : 7 + 5 * r3), 3.5 + 2.5 * r3, fram ? -3 : -7 - 4 * r3]; b.sm = fram ? 0.75 : 0.4; b.w = 0.7 + 0.9 * r1; b.ax = V3(b.v[2], 0, -b.v[0]).normalize(); } }
      else { const naer = Math.hypot(cx - HR0[0], cz - HR0[2]) < 11; b.ts = naer ? Q.HAND + 0.05 * r1 : Q.OPP + 0.05 + 0.75 * r1; const f = naer ? 5 : 1.6 + 2.6 * r2; b.v = [o[0] * f - (naer ? 4 : 0), naer ? 6 : 1.2 + 2 * r3, o[1] * f]; b.w = (0.35 + 0.5 * r3) * (cy > 5 ? 1 : 0.5); b.ax = V3(o[1], 0, -o[0]).normalize(); }
      B.push(b); });
    /* der hver bit slipper (benets flytting på den tiden, og farten benet hadde) */
    const g = 9.81;
    B.forEach(b => { if (!b) return; b.ps = V3(...b.c); b.qs = new T.Quaternion(); if (b.velt) return; if (b.ben >= 0) { pose(b.ts - 1 / 60); delta(D); tmp.set(...b.c).applyMatrix4(D[b.ben]); const pp = tmp.clone(); pose(b.ts); delta(D); D[b.ben].decompose(p0, b.qs, s0); b.ps.set(...b.c).applyMatrix4(D[b.ben]); if (!b.brol) for (const [j, n] of [[0, 'x'], [1, 'y'], [2, 'z']]) b.v[j] += (b.ps[n] - pp[n]) * 60 * 0.8; }
      b.fl = 0.9 + 0.1 * b.r; const h0 = max(b.ps.y - b.fl, 0); b.t1 = (b.v[1] + Math.sqrt(b.v[1] * b.v[1] + 2 * g * h0)) / g; b.q1 = q0.setFromAxisAngle(b.ax, b.w * b.t1).clone().multiply(b.qs); const u = Y.clone().applyQuaternion(b.q1), sg = u.y >= 0 ? 1 : -1; b.qf = new T.Quaternion().setFromUnitVectors(u, V3(0, sg, 0)).multiply(b.q1); b.land = [b.ts + b.t1, b.ps.x + b.v[0] * b.t1, b.ps.z + b.v[2] * b.t1]; });
    const P = Array.from({ length: NB }, () => new T.Vector4(0, -60, 0, 1)), Qt = Array.from({ length: NB }, () => new T.Vector4(0, 0, 0, 1)), q = new T.Quaternion();
    const sett = t => { delta(D); B.forEach((b, k) => { if (!b) return; const tau = t - b.ts;
      if (b.velt) { const u = max(tau, 0) / b.T, a = u < 1 ? 1.5 * u * u * (0.25 + 0.75 * u) : 1.5 - 0.1 * Math.exp(-4 * (u - 1)) * abs(sin(6 * (u - 1))), ca = cos(a), sa = sin(a), y = b.c[1], z = b.c[2] - b.pv[2]; const sm = 1 - 0.88 * sm5(u / 1.25); P[k].set(b.c[0] + b.sd * a * 2, max(y * ca - z * sa, 0.35) * sm, b.pv[2] + (y * sa * 0.9 + z * ca) * (0.45 + 0.55 * sm), sm); q.setFromAxisAngle(tmp.set(1, 0, b.sd * 0.4).normalize(), a); }
      else if (tau <= 0) { if (b.ben < 0) { P[k].set(b.c[0], b.c[1], b.c[2], 1); q.identity(); } else { tmp.set(...b.c).applyMatrix4(D[b.ben]); P[k].set(tmp.x, tmp.y, tmp.z, 1); D[b.ben].decompose(p0, q, s0); } }
      else if (tau < b.t1) { P[k].set(b.ps.x + b.v[0] * tau, b.ps.y + b.v[1] * tau - 0.5 * g * tau * tau, b.ps.z + b.v[2] * tau, 1 - (b.sm || 0) * sm5(tau / min(b.t1, 1.4))); q.setFromAxisAngle(b.ax, b.w * tau).multiply(b.qs); }
      else { const s = tau - b.t1, sk = 0.32 * (1 - Math.exp(-2.6 * s)) / 2.6, hp = s < 0.55 ? 0.5 * sin(PI * s / 0.55) * (b.brol ? 1.6 : 0.7) : 0; const s1 = 1 - (b.sm || 0), sm = mix(s1, min(s1, b.land[2] > 6 ? 0.12 : 0.24), sm5(s / 0.65)); P[k].set(b.land[1] + b.v[0] * sk * 2, (b.fl + hp) * (0.25 + 0.75 * sm), b.land[2] + b.v[2] * sk * 2, sm); q.copy(b.q1).slerp(b.qf, 1 - Math.exp(-4.5 * s)); }
      Qt[k].set(q.x, q.y, q.z, q.w); }); };
    return { B, P, Qt, sett }; };
  const mkAas = (T, S, un, add) => { const A = AAS(), { NX, NZ, x0, dx, ZJ, own, ch } = A, pos = [], nor = [], aC = [], aN = [], aK = [], P = (i, j) => { const x = x0 + i * dx, z = ZJ[j]; return [x, aasH(x, z), z]; };
    S.bit = mkBiter(T, S); const BU = { uBq: { value: S.bit.Qt }, uBp: { value: S.bit.P } };
    const nAt = (x, z) => { const e = 0.45, hx = (aasH(x + e, z) - aasH(x - e, z)) / (2 * e), hz = (aasH(x, z + e) - aasH(x, z - e)) / (2 * e), l = Math.hypot(hx, 1, hz); return [-hx / l, 1 / l, -hz / l]; }, nrmAt = (i, j) => nAt(x0 + i * dx, ZJ[j]);
    const put = (p, n, k, cut) => { const c = ch[k]; pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); aC.push(c.c[0], c.c[1], c.c[2]); aN.push(k); aK.push(cut); };
    const tri = (a, b, c, na, nb, nc, k, cut) => { put(a, na, k, cut); put(b, nb, k, cut); put(c, nc, k, cut); }, low = p => [p[0], max(-0.5, p[1] - MTYKK - 1.3 * rnd(Math.round(p[0] * 7 + p[2] * 13), 120)), p[2] - (p[2] > 2 ? 0.9 : 0)];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = own[j * NX + i]; if (k < 0) continue; const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1), na = nrmAt(i, j), nb = nrmAt(i + 1, j), nc = nrmAt(i, j + 1), nd = nrmAt(i + 1, j + 1), dn = [0, -1, 0];
      tri(a, c, b, na, nc, nb, k, 0); tri(b, c, d, nb, nc, nd, k, 0); tri(low(a), low(b), low(c), dn, dn, dn, k, 1); tri(low(b), low(d), low(c), dn, dn, dn, k, 1);
      const wall = (p, q, n, ii, jj) => { const o = ii < 0 || jj < 0 || ii >= NX || jj >= NZ ? -1 : own[jj * NX + ii]; if (o === k) return; tri(p, q, low(p), n, n, n, k, 1); tri(q, low(q), low(p), n, n, n, k, 1); };
      wall(a, b, [0, 0, -1], i, j - 1); wall(d, c, [0, 0, 1], i, j + 1); wall(c, a, [-1, 0, 0], i - 1, j); wall(b, d, [1, 0, 0], i + 1, j); }
    const g = new T.BufferGeometry(), fa = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', fa(pos, 3)); g.setAttribute('normal', fa(nor, 3)); g.setAttribute('aC', fa(aC, 3)); g.setAttribute('aN', fa(aN, 1)); g.setAttribute('aK', fa(aK, 1));
    S.MU = un(Object.assign({ uSv: K.uv(1), uGm: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uGc2: { value: GEMC.map(c => new T.Vector3(c[0], c[1], c[2])) } }, BU)); S.aas = add(new T.Mesh(g, K.shader(AASV, AASF, S.MU, { side: T.DoubleSide })));
    const inst = (geo, L, at) => { const g2 = new T.InstancedBufferGeometry(); for (const n in geo.attributes) g2.setAttribute(n, geo.attributes[n]); g2.setIndex(geo.index); for (const n in at) g2.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(L.flatMap(at[n][1])), at[n][0])); g2.instanceCount = L.length; return g2; };
    const eier = (x, z) => { const i = floor((x - x0) / dx); let j = 0; while (j < NZ && ZJ[j + 1] < z) j++; return i >= 0 && i < NX && j < NZ ? own[j * NX + i] : -1; };
    /* småskogen på åsen */
    { const L = []; for (let i = 0; i < 620 && L.length < 92; i++) { const x = (rnd(i, 131) * 2 - 1) * MRX * 1.15, z = MZ + (rnd(i, 132) * 2 - 1.25) * MRB * 0.72, y = aasH(x, z), k = eier(x, z); if (k < 0 || y < 2.5 || (z > MZ + 1 && abs(x) < 13 && y < 19) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.7)) continue; L.push([x, z, 3 + 5.2 * rnd(i, 133) * rnd(i, 135) + 1.6 * rnd(i, 136) + (z < MZ - 6 ? 1.5 : 0), rnd(i, 134) * TAU, rnd(i, 137), y - 0.3, k]); }
      S.MTU = un(Object.assign({ uWind: K.uv(1) }, BU)); S.aasM = add(new T.Mesh(inst(spruce(T), L, { aI: [4, q => [q[0], q[1], q[2], q[3]]], aJ: [4, q => [q[4], q[5], 0, 0]], aC: [3, q => ch[q[6]].c], aN: [1, q => [q[6]]] }), K.shader(ATREV, TREF, S.MTU, { side: T.DoubleSide }))); S.aasTre = L; }
    /* tustene: fem strå i en vifte */
    { const p = [], ix = []; for (let b = 0; b < 6; b++) { const a = b / 6 * TAU + 0.3, l = 0.65 + 0.35 * rnd(b, 5), s = p.length / 3, dxz = [cos(a), sin(a)]; p.push(-dxz[1] * 0.07, 0, dxz[0] * 0.07, dxz[1] * 0.07, 0, -dxz[0] * 0.07, dxz[0] * 0.28 * l - dxz[1] * 0.05, 0.55 * l, dxz[1] * 0.28 * l + dxz[0] * 0.05, dxz[0] * 0.28 * l + dxz[1] * 0.05, 0.55 * l, dxz[1] * 0.28 * l - dxz[0] * 0.05, dxz[0] * 0.7 * l, 0.95 * l, dxz[1] * 0.7 * l); ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4); }
      const gt = new T.BufferGeometry(); gt.setAttribute('position', fa(p, 3)); gt.setIndex(ix); const L = []; for (let i = 0; i < 2600 && L.length < 1300; i++) { const fr = i % 3 !== 0, x = (rnd(i, 141) * 2 - 1) * (fr ? 19 : MRX), z = fr ? 1 + 6.6 * rnd(i, 142) : MZ - rnd(i, 142) * MRB * 0.9, y = aasH(x, z), k = eier(x, z); if (k < 0 || y < 0.3) continue; const n = nAt(x, z); L.push([x, y - 0.05, z, 0.45 + 0.85 * rnd(i, 143) * rnd(i, 144) + 0.25 * rnd(i, 145), n[0] * 0.8, n[1] * 0.5 + 0.35, n[2] * 0.8, k]); }
      S.tust = add(new T.Mesh(inst(gt, L, { aI: [4, q => [q[0], q[1], q[2], q[3]]], aU: [3, q => [q[4], q[5], q[6]]], aC: [3, q => ch[q[7]].c], aN: [1, q => [q[7]]] }), K.shader(TUSV, GRSF, un(Object.assign({ uWind: S.MTU.uWind, uGm: S.MU.uGm }, BU)), { side: T.DoubleSide }))); } };
  /* prikkene: [ben, plass i benets eget rom, farge], målt i modellen (pm0486: de to nederste følger Spine1, de midterste Spine2, de øverste Spine3). Rekkefølgen er
     den de tennes i: nedenfra og opp, høyre og venstre annenhver. */
  const GEMS = [['Spine1', [-43.23, 13.76, 59.36]], ['Spine1', [43.23, 13.76, 59.36]], ['Spine2', [-48.25, 15.2, 61.77]], ['Spine2', [48.25, 15.2, 61.77]], ['Spine3', [13.42, 51.97, 61.24]], ['Spine3', [13.42, -51.97, 61.24]]];
  const GEMC = [[0.82, 0.9, 1.0], [0.82, 0.9, 1.0], [0.16, 0.9, 1.0], [0.16, 0.9, 1.0], [1.0, 0.24, 0.1], [1.0, 0.24, 0.1]];
  const GEMR = [[-3.4, 3.1, 1.8], [3.4, 3.1, 1.8], [-3.8, 5.2, 2.6], [3.8, 5.2, 2.6], [-4.1, 7.4, 3.3], [4.1, 7.4, 3.3]];   /* plassen deres i verden mens den sover */
  /* Fuglene: få og store. De letter når noe skjer (det første slaget, pulsen, hånda, brølet, stegene) og flyr bort fra det. Hver har to ledd i vingen, og banen er en ren
     funksjon av tiden. */
  const FUGV = `attribute vec4 aP, aD; varying vec3 vW; uniform float uWt;
void main(){ float tau = uWt - aP.w, sd = aD.w, on = step(0., tau) * (1. - step(14., tau)); vec2 dir = normalize(aD.xy); float sp = aD.z, up = 6. + 8. * fract(sd * 7.3);
  vec3 c = aP.xyz + vec3(dir.x, 0., dir.y) * sp * (tau + .5 * (exp(-tau * 1.8) - 1.)) + vec3(0., up * (1. - exp(-tau * .6)) + .7 * tau + .5 * sin(tau * 1.1 + sd * 20.), 0.) + vec3(-dir.y, 0., dir.x) * sin(tau * .6 + sd * 30.) * 2.4;
  float gl = smoothstep(.2, .8, sin(tau * .9 + sd * 17.)), ph = tau * (7. + 2.5 * fract(sd * 3.1)) + sd * 40., fl = mix(sin(ph), .25, gl * smoothstep(1.5, 2.5, tau)), f2 = mix(sin(ph - .9), .1, gl * smoothstep(1.5, 2.5, tau)), sz = (.95 + .55 * fract(sd * 5.7)) * on; vec3 side = vec3(-dir.y, 0., dir.x), fw = vec3(dir.x, 0., dir.y);
  float ax = abs(position.x), y = min(ax, .5) * fl * .9 + max(ax - .5, 0.) * f2 * 1.1; vec3 p = c + fw * position.z * sz + side * position.x * sz + vec3(0., y * sz, 0.); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FUGF = `varying vec3 vW;
${CO}
${WCH}
void main(){ gl_FragColor = vec4(atmo(vec3(.012, .014, .018) + uSunL * .012, vW), 1.); }`;
  const mkFugl = (T, S, un, add) => { const L = [], tre = TRAER(), put = (p, t0, dx, dz, sp, sd) => L.push([p[0], p[1], p[2], t0, dx, dz, sp, sd]), R = (i, k) => rnd(i, 200 + k), aas = S.aasTre || [];
    for (let i = 0; i < 9 && aas.length; i++) { const q = aas[(i * 7) % aas.length]; put([q[0], q[5] + q[2] * 0.8, q[1]], 0.16 + 0.5 * R(i, 1), q[0] > 0 ? 1 : -1, 0.5 * (R(i, 2) - 0.2), 7 + 3 * R(i, 3), R(i, 4)); }
    for (let i = 0; i < 12 && aas.length; i++) { const q = aas[(i * 5 + 3) % aas.length]; put([q[0], q[5] + q[2] * 0.8, q[1]], Q.PULS + 0.03 + 0.4 * R(i, 5), (R(i, 6) - 0.5) * 2, 0.3 + R(i, 7), 8 + 4 * R(i, 8), R(i, 9)); }
    for (let i = 0; i < 6; i++) { const a = -0.4 + 0.5 * i; put([HR0[0] - 3 + 2 * i, 5 + 2 * R(i, 10), HR0[2] + 6 + 3 * R(i, 11)], Q.HAND - 0.1 + 0.25 * R(i, 12), sin(a) - 0.5, 0.5, 9 + 4 * R(i, 13), R(i, 14)); }
    let n1 = 0; tre.forEach((q, i) => { const r = Math.hypot(q[0], q[1]); if (r < 24 || r > 90 || n1 > 26 || R(i, 15) > 0.2 || (q[1] > 20 && abs(q[0]) < 26)) return; n1++; put([q[0], q[2] * 0.85, q[1]], Q.FLAMME + 0.06 + r / 75 + 0.2 * R(i, 16), q[0] / r, q[1] / r * 0.6 - 0.2, 11 + 6 * R(i, 17), R(i, 18)); });
    FOTSPOR.forEach((f, k) => { for (let i = 0; i < 4; i++) put([f.p[0] * (2.2 + R(i + 9 * k, 19)), 5, f.p[2] + 4 * (R(i + 9 * k, 20) - 0.5)], f.t + 0.05 + 0.3 * R(i + 9 * k, 21), f.p[0] > 0 ? 1 : -1, 0.5 * (R(i + 9 * k, 22) - 0.5), 9 + 4 * R(i + 9 * k, 23), R(i + 9 * k, 24)); });
    const n = L.length, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.42, 0, 0, -0.5, 0.5, 0, 0.12, -0.5, 0, 0.12, 0.5, 0, -0.2, -0.5, 0, -0.2, 1.15, 0, -0.16, -1.15, 0, -0.16]), 3)); g.setIndex([0, 1, 2, 0, 3, 1, 1, 4, 2, 1, 3, 5, 2, 4, 6, 3, 7, 5]);
    const A = new Float32Array(n * 4), Dd = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); Dd.set(q.slice(4, 8), i * 4); }); g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(Dd, 4)); g.instanceCount = n;
    S.fugl = add(new T.Mesh(g, K.shader(FUGV, FUGF, un({}), { side: T.DoubleSide }))); };
  /* LYSET SOM STIGER AV RILLENE: lave bånd av lys over hver rille, med fronten som løper innover mot åsen (uRf som i bakken) */
  const BANV = `attribute vec3 aR; varying vec3 vR; varying float vZ; void main(){ vR = aR; vec4 mv = viewMatrix * vec4(position, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const BANF = `varying vec3 vR; varying float vZ; uniform vec4 uRf; uniform vec3 uRc[3];
${CO}
${FX.GLSL.DEP}
void main(){ int k = int(vR.z + .5); float s = vR.x, y = vR.y, fr = k == 0 ? uRf.x : k == 1 ? uRf.y : uRf.z, on = smoothstep(0., 2.2, fr - s), hd = exp(-pow((fr - s - 1.) / 1.6, 2.)), fl = .6 + .6 * vn(vec2(s * .7 - uTime * 2.2, y * 1.3 - uTime * 1.6));
  float I = uRf.w * fxSoft(vZ, .8) * (on * .55 * exp(-y * 2.6) * fl + hd * 1.5 * exp(-y * 1.3)); if (I < .004) discard; gl_FragColor = vec4(uRc[k] * I, I * .25); }`;

  /* HÅNDA AV LYS (Crush Grip): Regigigas sin egen høyre hånd, tegnet én gang til, forstørret og laget av lys. Flatene er hentet ut av modellen (ringen, håndflata og de tre
     fingrene), og den henger på det samme skjelettet, så den gjør nøyaktig det hånda gjør: åpner seg, griper og knyttes. uGh flytter den fra hånda og bort til porten. */
  const HLV = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vW, vN, vO; varying float vZ; uniform mat4 uGh;
void main(){ vO = position;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w = uGh * (modelMatrix * vec4(transformed, 1.)); vW = w.xyz; vN = normalize(mat3(uGh) * (mat3(modelMatrix) * objectNormal)); vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const HLF = `varying vec3 vW, vN, vO; varying float vZ; uniform vec4 uHl; uniform vec3 uHa, uHb;
${CO}
${FX.GLSL.DEP}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float nv = abs(dot(N, V)), fr = pow(1. - nv, 1.7), n = vn3(vW * .55 + vec3(0., -uTime * 1.6, uTime * .5)) * .6 + vn3(vW * 1.5 - vec3(0., uTime * 2.6, 0.)) * .4;
  /* den løses opp i korn når den slipper (uHl.y: 0 hel – 1 borte), og er mørkere i kjernen enn i kanten */
  if (n * .8 + .1 < uHl.y * 1.15) discard; float kant = 1. - smoothstep(0., .09, n * .8 + .1 - uHl.y * 1.15), ar = smoothstep(.54, .6, n) * (1. - smoothstep(.6, .68, n));
  float A = clamp(uHl.x * (.52 + .45 * fr + .25 * ar), 0., .94) * fxSoft(vZ, 1.2); vec3 col = mix(uHa, uHb, clamp(fr * 1.15 + ar * .5 + uHl.z * .5, 0., 1.)) * (.5 + .62 * fr + .5 * ar + uHl.z * .5) + uHb * kant * step(.01, uHl.y) * 1.4;
  if (A < .004) discard; gl_FragColor = vec4(col * A, A); }`;
  const mkLysHand = (T, S) => { const f = S.f, U = S.HL = { uGh: K.uv(new T.Matrix4()), uHl: K.uv(new T.Vector4(0, 0, 0, 0)), uHa: K.uv(new T.Vector3(1, 0.5, 0.12)), uHb: K.uv(new T.Vector3(1, 0.93, 0.68)) }, PU = K.postU(), dep = { uOver: K.uv(1), tED: PU.tED, tFD: PU.tFD, uNF: PU.uNF, uRes: PU.uRes, uFig: PU.uFig }, L = []; f.root.traverse(q => { if (q.isSkinnedMesh && !q.userData.lys) L.push(q); }); S.lysH = [];
    const mD = K.shader(HLV, 'void main(){ gl_FragColor = vec4(0.); }', { uGh: U.uGh }, { side: T.DoubleSide, colorWrite: false, depthWrite: true, depthTest: true }), mL = K.shader(HLV, HLF, Object.assign({}, U, dep), Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true, depthWrite: false, depthFunc: T.LessEqualDepth }));
    for (const q of L) { const g = q.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = q.skeleton.bones.map(b => /^R(Hand|Finger)/.test(String(b.name).replace(/_\d+$/, ''))), ix = g.index, n = ix ? ix.count : g.attributes.position.count, out = [], vx = i => ix ? ix.getX(i) : i;
      const hit1 = v => { let b = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(v, j); if (w > bw) { bw = w; b = si.getComponent(v, j); } } return bn[b]; };
      for (let t = 0; t < n; t += 3) { const a = vx(t), b = vx(t + 1), c = vx(t + 2); if (hit1(a) && hit1(b) && hit1(c)) out.push(a, b, c); } if (!out.length) continue;
      const g2 = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g2.setAttribute(k, g.attributes[k]); g2.setIndex(out);
      for (const [m, o] of [[mD, 40], [mL, 41]]) { const s = new T.SkinnedMesh(g2, m); s.bindMode = q.bindMode; s.bind(q.skeleton, q.bindMatrix); s.layers.set(2); s.frustumCulled = false; s.renderOrder = o; s.userData.lys = 1; s.visible = false; q.add(s); S.lysH.push(s); } } };

  const place = (T, S, ar) => { const V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
    const WU = S.WU = { uSunD: K.uv(V3(SUN[0], SUN[1], SUN[2])), uSunL: K.uv(V3(0, 0, 0)), uAmb: K.uv(V3(0.1, 0.15, 0.24)), uAmbG: K.uv(V3(0.03, 0.04, 0.05)), uFgC: K.uv(V3(0.05, 0.08, 0.1)), uFgW: K.uv(V3(0.8, 0.5, 0.25)), uSunC: K.uv(V3(1, 0.62, 0.3)), uGemC: K.uv(V3(0, 0, 0)), uLxC: K.uv(V3(0, 0, 0)),
      uAtm: K.uv(V4(0.0045, 55, 0, 1)), uGem: K.uv(V4(0, 8, 8, 12)), uLx: K.uv(V4(0, 0, 0, 0)), uSk: K.uv(V4(0, 0, 1, 0)), uWt: K.uv(0), uDg: K.uv(0) }, un = o => Object.assign(o, WU);
    S.sky = add(new T.Mesh(new T.SphereGeometry(1700, 48, 24), K.shader(VSD, SKYF, un({}), { side: T.BackSide, depthWrite: false })), -10);
    const BU = S.BU = { uFp: { value: Array.from({ length: 8 }, () => V4(0, 0, 1, 0)) }, uHole: K.uv(V4(0, 0, 25, 0)), uRs: { value: RSEG.map(q => V4(q.a[0], q.a[1], q.b[0], q.b[1])) }, uRo: { value: RSEG.map(q => new T.Vector2(q.l0, q.k)) }, uRf: K.uv(V4(0, 0, 0, 0)), uRc: { value: PIL.map(q => V3(...hex(q.c))) } };
    S.GU = un(Object.assign({ uShd: K.uv(V4(0, 0, 7.5 * KS, 0)), uShd2: K.uv(V3(9 * KS, HGT, 20 * KS)) }, BU));
    add(new T.Mesh(new T.PlaneGeometry(1700, 1700).rotateX(-PI / 2), K.shader(VSD, GNDF, S.GU)));
    const EV = S.EV = { uEv: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, 0)) }, uEvR: { value: Array.from({ length: 8 }, () => V4(100, 1, 1, 4)) }, uWind: K.uv(1) };
    if (!ar) { S.BLU = un(Object.assign({ uB: K.uv(new T.Vector2(0, 0)) }, BU)); S.bul = add(new T.Mesh(new T.CircleGeometry(9.2, 56, 0, TAU).rotateX(-PI / 2), K.shader(BULV, BULF, S.BLU, { side: T.DoubleSide }))); S.bul.position.set(HR0[0] - 0.2, 0, HR0[2] + 0.6);
      { const g = new T.BufferGeometry(), N = 34, M = 64, p = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const r = 9.2 * Math.pow(j / N, 0.85), a = i / M * TAU; p.push(cos(a) * r, 0, sin(a) * r); if (j < N && i < M) { const q = j * (M + 1) + i; ix.push(q, q + 1, q + M + 1, q + M + 1, q + 1, q + M + 2); } } g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix); S.bul.geometry = g; } }
    /* dalsidene: en ring som stiger utover, lavest i øst der sola kommer */
    { const NA = 132, NR = 11, pos = [], idx = []; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const az = i / NA * TAU, u = j / NR, r = 188 + 640 * u, e = 1 - 0.62 * Math.exp(-Math.pow(Math.atan2(sin(az), cos(az)) / 0.55, 2));
        const H = (48 + 120 * fbz(cos(az) * 1.7 + 4, sin(az) * 1.7 + 4, 11)) * e, y = H * Math.pow(u, 1.25) * (0.75 + 0.5 * fbz(cos(az) * 5 + 9, sin(az) * 5 + u * 3, 17)) - 1.5; pos.push(sin(az) * r, y, -cos(az) * r); }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); add(new T.Mesh(g, K.shader(VSD, HILLF, un({}), { side: T.DoubleSide }))); }
    /* granene */
    { const L = TRAER().concat(HOLT), n = L.length, g0 = spruce(T), g = new T.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); g.setAttribute('aV', g0.attributes.aV); g.setIndex(g0.index);
      const A = new Float32Array(n * 4), J = new Float32Array(n * 4); L.forEach((q, i) => { const fl = fall(q[0], q[1], i); A.set([q[0], q[1], q[2], q[3]], i * 4); J.set([q[4], ar ? (fl[0] < 1e8 ? -50 : 1e9) : fl[0], fl[1], fl[2]], i * 4); });
      g.setAttribute('aI', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aJ', new T.InstancedBufferAttribute(J, 4)); g.instanceCount = n;
      S.TU = un(Object.assign({}, EV)); S.trees = add(new T.Mesh(g, K.shader(TREV, TREF, S.TU, { side: T.DoubleSide }))); S.nTre = n; }
    /* gresset */
    { const n = Math.round(5200 * FX.Q), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -0.95, 0.35, 0, 0.95, 0.35, 0, -0.7, 0.7, 0, 0.7, 0.7, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([rnd(i, 301), rnd(i, 302), rnd(i, 303), rnd(i, 304)], i * 4);
      g.setAttribute('aG', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n; S.GRU = un(Object.assign({ uGc: K.uv(V4(0, 0, 26, 1)), uHole: BU.uHole, uFp: BU.uFp }, EV)); S.gress = add(new T.Mesh(g, K.shader(GRSV, GRSF, S.GRU, { side: T.DoubleSide }))); }
    if (!ar) { mkAas(T, S, un, add); mkFugl(T, S, un, add); }
    /* ruinene: de tre søylene med hvert sitt mønster, og steinporten vi ser gjennom */
    const stone = o => K.shader(VSD, STOF, un(Object.assign({ uDot: { value: Array.from({ length: 7 }, () => V3(0, 0, 0)) }, uDk: K.uv(V4(0, 0, 0, 0)), uDc: K.uv(V3(1, 1, 1)) }, o || {})));
    S.pil = PIL.map((q, k) => { const r = q.r * KS, h = q.h * KS, g = new T.CylinderGeometry(r * 0.9, r * 1.04, h, 8, 7).translate(0, h / 2, 0), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)); if (y > h - 0.01) P.setY(i, h - (0.6 + 2.6 * rnd(Math.round(a * 5), 60 + k)) * KS); else if (y > 0.01) { const j = 1 + 0.035 * (rnd(Math.round(y * 3) + Math.round(a * 5) * 7, 70 + k) - 0.5); P.setX(i, P.getX(i) * j); P.setZ(i, P.getZ(i) * j); } } g.computeVertexNormals();
      const m = stone({ uDk: K.uv(V4(0, 0, h * 0.6, r)), uDc: K.uv(V3(...hex(q.c))) }); REGD[k].forEach((d, i) => m.uniforms.uDot.value[i].set(d[0], d[1], 1));
      const me = add(new T.Mesh(g, m)); me.position.set(q.p[0], 0, q.p[2]); me.rotation.set(0.02 * (k - 1), q.rot, 0.035 * (1 - k)); me.U = m.uniforms; return me; });
    { const m = stone(), [gx, , gz] = GATE, bx = (w, h, d, x, y, z, ry, rz, rx) => { const b = add(new T.Mesh(new T.BoxGeometry(w, h, d, 3, 6, 3), m)), P = b.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const s = Math.round(P.getX(i) * 9) + Math.round(P.getY(i) * 7) * 13 + Math.round(P.getZ(i) * 11) * 31; P.setXYZ(i, P.getX(i) + 0.16 * (rnd(s, 91) - 0.5), P.getY(i) + 0.14 * (rnd(s, 92) - 0.5), P.getZ(i) + 0.16 * (rnd(s, 93) - 0.5)); } b.geometry.computeVertexNormals(); b.position.set(x, y, z); b.rotation.set(rx || 0, ry || 0, rz || 0); return b; };
      /* porten: to pilarer av to steiner og en overligger som har seget (PORT: de samme blokkene deles i biter når hånda knuser dem) */
      S.port = PORT.map(q => bx(q.s[0], q.s[1], q.s[2], gx + q.p[0], q.p[1], gz + q.p[2], q.r[1], q.r[2], q.r[0]));
      for (let i = 0; i < 4; i++) bx(8.6 - 0.3 * i, 0.34, 1.5, gx + 0.2 * (rnd(i, 81) - 0.5), 0.12 - 0.07 * i, gz + 2.6 + 1.2 * i, 0.02 * (rnd(i, 82) - 0.5));   /* trinnene foran porten */
      for (let i = 0; i < 15; i++) { const r = 0.45 + 1.3 * rnd(i, 83) * rnd(i, 84), x = gx + (rnd(i, 85) - 0.5) * 34, z = gz + 12 - 30 * rnd(i, 86); if (Math.hypot(x - gx, z - gz) < 4.5 || abs(x - gx - (z - gz) * 0.33) < 2.6) continue; const b = K.boulder(r, 90 + i, { flat: 1, sy: 0.6, j: 0.25, mat: m }); b.position.set(x, r * 0.15, z); b.rotation.y = rnd(i, 87) * 6; add(b); } }
    /* båndene av lys over rillene */
    { const p = [], r = [], ix = []; for (const q of RSEG) { const n = Math.ceil(q.l / 2.5); for (let i = 0; i < n; i++) { const s = p.length / 3; for (const [u, y] of [[i / n, 0], [(i + 1) / n, 0], [i / n, 2.6], [(i + 1) / n, 2.6]]) { p.push(mix(q.a[0], q.b[0], u), y, mix(q.a[1], q.b[1], u)); r.push(q.l0 + q.l * u, y, q.k); } ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aR', new T.BufferAttribute(new Float32Array(r), 3)); g.setIndex(ix); const PU = K.postU(); S.baand = add(new T.Mesh(g, K.shader(BANV, BANF, { uOver: K.uv(1), tED: PU.tED, tFD: PU.tFD, uNF: PU.uNF, uRes: PU.uRes, uFig: PU.uFig, uRf: BU.uRf, uRc: BU.uRc }, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: false }))), 16); S.baand.layers.set(2); }
    return S; };
  /* blokkene i porten: [bredde, høyde, dybde], plassen i forhold til porten, dreiningen */
  const PORT = [{ s: [2.1, 4.6, 2.1], p: [-3.9, 2.2, 0], r: [0, 0.08, 0.02] }, { s: [1.9, 3.9, 1.9], p: [-3.8, 6.3, 0.05], r: [0, -0.06, -0.025] }, { s: [2.1, 4.8, 2.1], p: [3.9, 2.3, 0], r: [0, -0.1, -0.02] }, { s: [1.9, 3.5, 1.9], p: [3.95, 6.35, -0.05], r: [0, 0.12, 0.03] }, { s: [11.2, 1.7, 2.3], p: [0.1, 9.0, 0], r: [0, 0.015, -0.03] }];

  /* Prikkenes lys over tiden (0 = slukket): tennes én og én, alle sammen i pulsen, bygger seg opp mot brølet (mørkest i pusten før), flammer når armene står vannrett,
     blusser når den ser på oss, og når neven lukkes. */
  const gemK = (i, t, ar) => { if (ar) return 0.78 + 0.08 * sin(t * 1.3 + i); const a = t - Q.D[i]; if (a < 0) return 0; const fl = t - Q.FLAMME, fn = t - Q.NEVE, pu = t - Q.PULS, se = t - Q.SER - 0.35, v = t - Q.ROAR;
    let k = (0.72 + 0.06 * sin(TAU * t / 2.04 + i * 0.9)) * (1 - Math.exp(-a / 0.05)) + 0.75 * Math.exp(-a / 0.45) + (pu > 0 ? 0.9 * bump(pu / 0.12) + 0.2 * sm5(pu / 0.5) : 0);
    k *= 1 - 0.5 * sm5(seg(t, Q.STAAR + 0.2, Q.STAAR + 0.9)) * (1 - sm5(seg(t, Q.ROAR - 0.5, Q.ROAR)));
    return k + (v > 0 ? 0.6 * (1 - Math.exp(-v / 0.04)) * Math.exp(-max(v - 0.4, 0) / 0.5) : 0) + (fl > 0 ? 1.15 * (1 - Math.exp(-fl / 0.04)) * Math.exp(-fl / 1.2) : 0) + (se > 0 ? 0.5 * sm5(se / 0.5) * (1 - 0.5 * sm5(seg(t, Q.GREP, Q.KAST))) * (1 - sm5(seg(t, Q.NEVE + 0.4, Q.NEVE + 1.4)) * 0.6) : 0) + (fn > 0 ? 0.9 * (1 - Math.exp(-fn / 0.04)) * Math.exp(-fn / 0.8) : 0); };
  /* Verktøykassas effekter (c3/fx.js), på filmens klokke */
  const JORD = ['#8a7458', '#54463a', '#322a22', '#14100c'], GRONT = ['#b8c47a', '#5c8a3c', '#2c4a26', '#0e1a0e'], hx2 = c => '#' + c.map(v => Math.round(c01(v) * 255).toString(16).padStart(2, '0')).join('');
  FX.RING.rg = { sl: { farge: '#9a8872', skygge: '#5c4a3a', kjerne: 0.95, alb: 0.6, a: 0.5, gjen: 0.6, kant: 1, taer: 2.5, tett: 1.0, bule: 0.6, myk: 1.2 }, ko: Object.assign({}, FX.KORN.grus, { farger: JORD, spinn: 7 }) };   /* støvet her: lyst helt inn i kjernen og mykt i kanten, så flakene ikke ser ut som kampesteiner */
  const fxMake = (T, S, ar) => { const F = S.fx = FX.kit(T, S), E = S.E = {};
    E.teppe = F.teppe({ farge: '#93abc0', skygge: '#1e2c38', a: 0.07, y: 0, hoyde: 4.0, topp: 0.9, langt: 280, vind: [0.9, 0.25], frekv: 0.02 });
    E.skodde = F.slor('skodde', { n: 12, boks: [150, 3.5, 110], midt: [0, 2.4, 26], str: [9, 19], a: 0.2, farge: '#93aabf', skygge: '#26323e', liv: [12, 20], vind: [1.1, 0, 0.3], tak: 2 });
    if (ar) return;
    E.gl = GEMS.map((g, i) => F.glod({ form: 'fasett', r: 2.5 * KS, farge: hx2(GEMC[i]), kjerne: 0, a: 1 })); E.gs = GEMS.map((g, i) => F.glod({ form: 'stripe', r: 9, farge: hx2(GEMC[i]), kjerne: 0, a: 1, orden: 29 }));
    /* prikkene svir mosen: jord og mose som drysser ut av hvert hull */
    E.svi = GEMR.map((g, i) => ({ k: F.korn('grus', { n: 46, seed: 40 + i, kilde: { p: [g[0], g[1], 6.2], r: [1.4, 1.2, 0.6] }, fart: { dir: [0, 0.25, 1], v: [0.8, 4], spre: 0.9, opp: 1.2 }, gulv: 0, str: [0.07, 0.34], liv: [1.2, 2.6], t0: Q.D[i], b: [0, 0.5], farger: GRONT }), g: F.korn('glor', { n: 34, seed: 50 + i, loop: 0, kilde: { p: [g[0], g[1], 6.4], r: [1.6, 1.4, 0.5] }, fart: { dir: [0, 0.6, 1], v: [0.5, 2.4], spre: 1.0 }, g: -0.5, t0: Q.D[i], b: [0, 0.7], liv: [0.9, 2.2], str: [0.03, 0.09], farger: ['#ffffff', hx2(GEMC[i]), hx2(GEMC[i].map(v => v * 0.55)), hx2(GEMC[i].map(v => v * 0.2))] }) }));
    E.puls = F.ring('dis', { p: [0, 0, 8], R: 46, hoyde: 5, tf: 1.1, t0: Q.PULS + 0.5, seed: 10, farge: '#9ab4cc', skygge: '#2c3c4c', bue: [-0.4, PI + 0.4] });
    /* hånda: jordspruten, støvet, og jorda som renner av den */
    const hp = [HR0[0] - 0.6, 0, HR0[2] + 0.8];
    E.hR = F.ring('rg', { p: hp, R: 15, hoyde: 3.6, tf: 0.8, t0: Q.HAND - 0.02, nr: 110, seed: 11, farge: '#8a7a68', skygge: '#5a4838' });
    E.hK = F.korn('grus', { n: 260, seed: 12, kilde: { p: [hp[0], 0.8, hp[2]], r: [3, 0.6, 3] }, fart: { dir: [0, 1, 0.12], v: [8, 22], spre: 0.75, opp: 5, ut: 2 }, str: [0.14, 0.95], liv: [2.4, 4.5], t0: Q.HAND - 0.02, gulv: 0, farger: JORD, naer: [1.2, 3.5] });
    E.hB = F.brudd({ form: [8.5, 1.6, 8], at: [hp[0], 0.7, hp[2]], n: 26, seed: 5, treff: [hp[0], -3, hp[2]], kraft: 13, opp: 9, spinn: 4, t0: Q.HAND - 0.02, stoff: { a: '#2e4a26', b: '#4a6e34', f: '#5a4634', gloss: 0 }, stov: 0, grus: 0, land: 0 }); E.hB.o3.visible = false;
    E.hS = F.slor('stov', { modus: 'kast', n: 15, seed: 13, kilde: [hp[0], 1, hp[2]], dir: [-0.1, 1, 0.1], spre: 0.9, fart: [5, 13], str: [2.4, 5], liv: [2.6, 4.2], t0: Q.HAND - 0.02, farge: '#8a7c6c', skygge: '#5a4838', a: 0.6, naer: [3, 9] });
    E.hD = F.korn('grus', { n: 170, seed: 14, loop: 1, kilde: { p: [0, 0, 0], r: [3.4, 1, 3] }, fart: { dir: [0, -1, 0], v: [0, 2.5], spre: 1.1 }, gulv: 0, sprett: 0.2, str: [0.07, 0.5], liv: [1.1, 2], t0: Q.HAND, farger: JORD, naer: [1.5, 4] });
    /* slaget i bakken foran oss */
    const tp = [HR2[0] + 0.4, 0, HR2[2] + 5];
    E.tak = F.ring('rg', { p: tp, R: 26, hoyde: 5.5, tf: 0.75, t0: Q.TAK, nr: 190, seed: 15, farge: '#93836f', skygge: '#5a4838' });
    E.tK = F.korn('grus', { n: 240, seed: 16, kilde: { p: [tp[0], 0.3, tp[2]], r: [5, 0.3, 4], form: 'ring' }, fart: { dir: [0, 1, 0.35], v: [5, 17], spre: 0.7, ut: 8, opp: 5 }, str: [0.12, 0.8], liv: [1.8, 3.6], gulv: 0, t0: Q.TAK, farger: JORD, naer: [1, 3] });
    /* den skyver seg opp: støvet der flakene lander, og jorda som renner av skuldrene */
    E.opp = F.ring('rg', { rusk: 0, p: [0, 0, 5], R: 40, hoyde: 7.5, tf: 1.9, t0: Q.OPP + 0.45, n: 24, nr: 160, seed: 17, farge: '#8c7c6a', skygge: '#5a4838' });
    E.renn = F.korn('grus', { n: 320, seed: 18, loop: 1, kilde: { p: [0, 0, 0], r: [12, 1.6, 4.5], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0, 3], spre: 1.2 }, g: 9.8, drag: 0.12, gulv: 0, sprett: 0.2, skli: 1, str: [0.08, 0.46], liv: [1.7, 2.9], farger: JORD, t0: Q.OPP });
    E.land = F.slor('stov', { modus: 'egen', n: 22, seed: 19, t0: 0, liv: [1.8, 3.2], str: [1, 2], a: 0.3, kant: 1, taer: 2.5, tett: 1, kjerne: 0.95, bule: 0.6, farge: '#9a8872', skygge: '#5c4a3a', tak: 1.6, naer: [5, 14],
      sted(i, tau, t, q) { const L = S.bit.B.filter(b => b && b.land && b.ts < 60).sort((a, b) => a.land[0] - b.land[0]); if (!L.length) return null; const b = L[(i * 7) % L.length], a = t - b.land[0] - 0.04 * (i % 3); if (a < 0 || a > q.life) return null; const k = a / q.life, rr = b.r * (0.8 + 1.2 * (1 - Math.exp(-a * 2))) * (0.8 + 0.5 * q.u); return { p: [b.land[1] + cos(q.a) * b.r * 0.7, rr * 0.5 + 0.4 * a, b.land[2] + sin(q.a) * b.r * 0.7], r: rr, rot: q.a * 3 + q.sgn * 0.5 * Math.log(1 + a * 2), a: sm5(k / 0.05) * (1 - sm5((k - 0.25) / 0.75)), k }; } });
    E.staar = F.ring('rg', { p: [0, 0, FZ0], R: 27, hoyde: 4.4, tf: 1.1, t0: Q.STAAR - 0.02, nr: 120, seed: 20, farge: '#94836f', skygge: '#5a4838' });
    /* brølet: ringen av støv over dalen, mosen og jorda som blåses av kroppen, og løvet */
    E.brolK = F.korn('grus', { n: 260, seed: 26, kilde: { p: [0, 0.3, 4], r: [12, 0.3, 10], form: 'ring' }, fart: { dir: [0, 1, 0], v: [3, 12], spre: 0.6, ut: 24, opp: 5 }, str: [0.08, 0.42], liv: [1.6, 3.4], gulv: 0, t0: Q.FLAMME, farger: JORD, naer: [2, 6] });
    E.brol = F.ring('rg', { rusk: 0, p: [0, 0, 2], R: 37, hoyde: 5.2, tf: 0.95, t0: Q.FLAMME, n: 30, seed: 21, farge: '#c09a72', skygge: '#5a4838' });
    E.av = F.korn('grus', { n: 340, seed: 22, loop: 0, kilde: { p: [0, 19, 0], r: [11, 7, 3] }, fart: { dir: [0, 0.35, 1], v: [3, 13], spre: 1.25, ut: 15, opp: 5 }, g: 9.8, drag: 0.55, gulv: 0, str: [0.1, 0.6], liv: [1.6, 3.6], t0: Q.ROAR + 0.1, b: [0, 0.3], farger: GRONT });
    E.avS = F.slor('stov', { modus: 'kast', n: 16, seed: 23, kilde: [0, 18, 2], dir: [0, 0.3, 0.6], spre: 1.5, fart: [7, 20], drag: 1.9, str: [3, 6], liv: [1.0, 2.0], t0: Q.ROAR + 0.12, farge: '#b09676', skygge: '#6a543e', a: 0.2, kant: 1 });
    E.blad = F.korn('blader', { n: 300, seed: 24, loop: 0, kilde: { p: [0, 3, 8], r: [34, 5, 26], form: 'boks' }, fart: { dir: [0, 1, 0], v: [2, 9], spre: 1.1, ut: 26 }, liv: [3, 6], str: [0.09, 0.24], drag: 0.5, g: 1.6, t0: Q.FLAMME + 0.1, b: [0, 0.8], farger: ['#f0c070', '#a08a44', '#4a5a2c', '#141c0e'], naer: [5, 12] });
    /* stegene: støvet, jorda og de små bitene av enga */
    E.steg = FOTSPOR.map((f, i) => ({ r: F.ring('rg', { p: [f.p[0], 0, f.p[2]], R: 19, hoyde: 4.6, tf: 0.85, t0: f.t, nr: 130, seed: 31 + i, farge: '#c8a078', skygge: '#5a4838' }),
      k: F.korn('grus', { n: 150, seed: 41 + i, kilde: { p: [f.p[0], 0.3, f.p[2]], r: [FOTR, 0.3, FOTR], form: 'ring' }, fart: { dir: [0, 1, 0], v: [3, 13], spre: 0.7, ut: 8, opp: 4 }, str: [0.1, 0.75], liv: [1.6, 3.4], gulv: 0, t0: f.t, farger: JORD, naer: [0.8, 2.6] }) }));
    /* støvet som blir hengende i sollyset mens den går */
    E.heng = F.slor('skodde', { n: 10, seed: 61, boks: [70, 9, 46], midt: [0, 6, 22], str: [7, 13], a: 0.26, farge: '#d2a87c', skygge: '#4a362a', liv: [8, 13], vind: [0.9, 0.2, 0.5], tak: 1.6, naer: [5, 16] });
    E.gull = F.korn('stov', { n: 150, seed: 62, loop: 1, kilde: { p: [0, 5, 34], r: [30, 6, 26], form: 'boks' }, str: [0.03, 0.09], liv: [4, 8], farger: ['#ffe6b0', '#e8b870', '#a87848', '#4a3424'], a: 0.75, t0: Q.FLAMME });
    /* Crush Grip: lyset som suges inn i hånda, porten som knuses, smellet og gnistene */
    E.sug = F.korn('glor', { n: 190, seed: 71, loop: 1, kilde: { p: [0, 0, 0], r: [11, 9, 9] }, fart: { v: [0, 1], spre: 3 }, g: 0, drag: 0.5, liv: [0.5, 1.1], str: [0.06, 0.2], sug: { til: [0, 0, 0], k: 2.0 }, strekk: 0.06, farger: ['#fffbe8', '#ffdf90', '#ffa83a', '#8a3a0a'], glo: 1.6 });
    E.hl = F.glod({ form: 'sommer', r: 10, farge: '#ffa840', n: 8, kjerne: 0, a: 1, orden: 42 }); E.hg = F.glod({ form: 'fasett', r: 7, farge: '#ff9a38', n: 8, kjerne: 0, a: 1, orden: 42 });
    const gp = [GATE[0], 5.5, GATE[2]]; E.knus = PORT.map((q, i) => F.brudd({ form: q.s, at: [GATE[0] + q.p[0], q.p[1], GATE[2] + q.p[2]], rot: q.r, n: i === 4 ? 22 : 13, seed: 81 + i, treff: [gp[0] + q.p[0] * 0.35, gp[1], gp[2] - 1], kraft: 8, opp: 3.4, spinn: 6, t0: Q.NEVE, stoff: { a: '#3a3e3c', b: '#5c625c', f: '#8a847a', gloss: 0.03 }, stov: i === 4 ? { n: 10, fart: [4, 12], str: [2.2, 4.4], farge: '#c8a988', skygge: '#5a4838', liv: [2.4, 4] } : 0, grus: { n: i === 4 ? 160 : 40, farger: ['#b8ac9c', '#7c746a', '#46403a', '#16120e'], naer: [0.8, 2.4] } }));
    E.sm = F.korn('gnister', { n: 320, seed: 91, kilde: { p: gp, r: 2.6 }, fart: { dir: [0, 0.5, 0.25], v: [10, 38], spre: 2.2, opp: 6 }, liv: [0.6, 2.2], str: [0.05, 0.18], drag: 0.9, gulv: 0, strekk: 0.06, t0: Q.NEVE, farger: ['#fffbe0', '#ffd060', '#ff8420', '#8a2408'], glo: 2, naer: [0.8, 2.4] });
    E.sR = F.ring('rg', { rusk: 0, p: [gp[0], 0, gp[2]], R: 30, hoyde: 4.6, tf: 0.6, t0: Q.NEVE, nr: 220, seed: 92, farge: '#d0a67c', skygge: '#5a4838' });
    E.glo = F.korn('glor', { n: 130, seed: 93, loop: 0, kilde: { p: [gp[0], 6, gp[2]], r: [9, 6, 8] }, fart: { dir: [0, 1, 0], v: [1, 5], spre: 1.1 }, g: -0.6, drag: 0.8, liv: [1.6, 4], str: [0.04, 0.13], b: [0, 0.9], t0: Q.NEVE + 0.1, farger: ['#fff4c8', '#ffc050', '#f07020', '#5a1c08'], glo: 1.6 }); };

  /* Stedet på filmens tid: lyset, lufta, himmelen, åsen, prikkene og det bakken husker. ar = arenaen. */
  const stage = (S, t, ar) => { const U = K.U(), WU = S.WU, fl = t - Q.FLAMME, F = S.fx, E = S.E, T = S.T, BU = S.BU, EV = S.EV;
    /* dagen: blått til jorda revner, gryet i øst vokser mens den reiser seg (silhuetten), skyene åpner seg og sola når fram i brølet, og lyset trekkes ned igjen mens hånda
       samler det i Crush Grip (mørkest rett før den knuser) */
    const grip = ar ? 0 : sm5(seg(t, Q.GREP, Q.KAST + 0.5)) * (1 - sm5(seg(t, Q.NEVE - 0.03, Q.NEVE + 0.5))), gry = ar ? 1 : 0.1 * sm5(seg(t, 0, Q.HAND)) + 0.22 * sm5(seg(t, Q.HAND, Q.STAAR)) + 0.68 * (fl > 0 ? 1 - Math.exp(-fl / 0.4) : 0), dg = ar ? 1 : 0.14 + 0.22 * sm5(seg(t, 4, Q.TAK)) + 0.4 * sm5(seg(t, Q.TAK, Q.STAAR)) + 0.24 * (fl > 0 ? 1 - Math.exp(-fl / 0.4) : 0);
    const slaa = fl > 0 ? 1 - Math.exp(-fl / 0.32) : 0, aapen = ar ? 1 : slaa, sol = (ar ? 1 : slaa) * (1 - 0.62 * grip), pb = ar ? 0 : 1 - 0.5 * sm5(seg(t, Q.HAND, Q.STAAR));   /* sola når fram · forspillets blå daggry */
    WU.uWt.value = ar ? 200 + t : t; WU.uDg.value = dg * (1 - 0.4 * grip); WU.uSk.value.set(gry * (1 - 0.4 * grip), aapen * (1 - 0.35 * grip), 1 - 0.9 * gry, pb * (1 - sol));
    WU.uSunL.value.set(2.5, 1.5, 0.72).multiplyScalar(sol); WU.uSunC.value.set(1.0, 0.6, 0.28);
    const am = (0.95 + 0.3 * gry) * (1 + 1.15 * pb * (1 - sol)) * (1 - 0.45 * grip); WU.uAmb.value.set(mix(0.13, 0.2, gry), mix(0.2, 0.2, gry), mix(0.32, 0.25, gry)).multiplyScalar(am); WU.uAmbG.value.set(mix(0.03, 0.055, gry), mix(0.04, 0.045, gry), mix(0.055, 0.045, gry)).multiplyScalar(am);
    WU.uFgC.value.set(mix(0.11, 0.15, gry), mix(0.17, 0.145, gry), mix(0.235, 0.165, gry)).multiplyScalar((1 + 1.0 * pb * (1 - sol)) * (1 - 0.4 * grip)); WU.uFgW.value.set(0.6, 0.34, 0.155);
    WU.uAtm.value.set(mix(0.005, 0.0034, sol), 46, 0.95 * sol, mix(1.5, 0.75, sol)); U.uFog.value.set(mix(50, 80, sol), mix(520, 720, sol), mix(0.82, 0.6, sol));
    S.gry = gry; S.sol = sol; S.aapen = aapen; S.dg = dg; S.grip = grip; F.bilde(ar ? 200 + t : t);
    F.lys(1, [SUN[0] * 700, SUN[1] * 700, SUN[2] * 700], '#ffb05c', 800, 1.15 * sol);   /* sola bak støvet: lys kant, mørk kjerne */
    { const lett = ar ? 0.35 : 1 - 0.72 * sm5(seg(fl, 0.1, 2)); E.teppe.u.uA.value = 0.07 * lett; E.skodde.u.uA.value = 0.2 * lett; F.lys(2, [-30, 26, -230], '#86b8e4', 260, ar ? 0 : 1.1 * pb * (1 - sol)); }   /* tåka fanger det kalde lyset fra øst */
    for (let i = 0; i < 4; i++) { const f = FOTSPOR[i]; BU.uFp.value[i].set(f.p[0], f.p[2], FOTR, ar ? 1 : sm5(seg(t, f.t - 0.02, f.t + 0.08))); }
    BU.uFp.value[4].set(WIDE, FZ0, FOTR, ar ? 1 : sm5(seg(t, Q.STAAR - 0.4, Q.STAAR))); BU.uFp.value[5].set(-WIDE, FZ0, FOTR, ar ? 1 : sm5(seg(t, Q.STAAR - 0.4, Q.STAAR))); BU.uFp.value[6].set(HR2[0] + 0.3, HR2[2] + 2.6, 5.2, ar ? 1 : sm5(seg(t, Q.TAK - 0.02, Q.TAK + 0.06)));
    BU.uHole.value.set(0, -1, 23, ar ? 1 : sm5(seg(t, Q.OPP + 0.3, Q.STAAR)));
    /* rillene: lyset løper inn fra søylene, når åsen i Q.SVAR, og ligger igjen som et svakt lys; det blusser i brølet og suges ut i Crush Grip */
    { const sv = t - Q.PULS - 0.06, L = RILL.map(r => r.len), k = sm5(sv / (Q.SVAR - Q.PULS + 0.25)); BU.uRf.value.set(sv < 0 && !ar ? -9 : (L[0] + 2) * k, sv < 0 && !ar ? -9 : (L[1] + 2) * k, sv < 0 && !ar ? -9 : (L[2] + 2) * k, ar ? 0.3 : sv < 0 ? 0 : (0.42 + 0.9 * Math.exp(-max(sv - 0.5, 0) / 0.7) + (fl > 0 ? 0.9 * Math.exp(-fl / 1.2) : 0)) * (1 - 0.6 * sm5(seg(t, Q.STEG[0], Q.STEG[2])))); if (ar) BU.uRf.value.set(99, 99, 99, 0.3); }
    /* ringene som bøyer trærne og gresset: det første slaget i låta, pulsen, hånda, slaget i bakken, brølet og stegene. Åtte plasser: de som er over, gir plassen sin videre. */
    { const ev = [[0, 4, 0.12, 0.3, 120, 1.6, 1.3, 5], [0, 4, Q.PULS + 0.45, 0.34, 120, 1.5, 1.2, 5], [HR0[0], HR0[2], Q.HAND, 0.3, 50, 0.8, 1.7, 6.5], [HR2[0], HR2[2], Q.TAK, 0.42, 64, 0.8, 1.6, 6.5], [0, FZ0, Q.STAAR, 0.26, 60, 1.2, 1.5, 6], [0, 2, Q.FLAMME, 0.95, 140, 1.35, 0.75, 4.2]].concat(FOTSPOR.map(f => [f.p[0], f.p[2], f.t, 0.36, 52, 0.9, 1.6, 6.5]), [[GATE[0], GATE[2], Q.NEVE, 0.8, 90, 0.8, 1.2, 5.5]]);
      const act = ar ? [] : ev.filter(e => t > e[2] - 0.02 && t < e[2] + 7).slice(-8); for (let i = 0; i < 8; i++) { const e = act[i]; if (!e) { EV.uEv.value[i].set(0, 0, 0, 0); continue; } EV.uEv.value[i].set(e[0], e[1], e[2], e[3]); EV.uEvR.value[i].set(e[4], e[5], e[6], e[7]); } EV.uWind.value = ar ? 1 : 1 + 0.7 * sm5(seg(t, Q.TAK, Q.STAAR)) + 2.2 * (fl > 0 ? Math.exp(-fl / 1.6) : 0) + 0.8 * grip; if (S.MTU) S.MTU.uWind.value = EV.uWind.value * 1.5; }
    S.pil.forEach((m, k) => { const a = t - (Q.PULS + 0.06 + 0.1 * k); m.U.uDk.value.x = ar ? 0.5 : a < 0 ? 0 : (0.75 + 1.3 * Math.exp(-a / 0.5) + (fl > 0 ? 1.4 * Math.exp(-fl / 1.5) : 0)) * (1 - Math.exp(-a / 0.04)); });
    if (ar) { WU.uGemC.value.set(0, 0, 0); S.GU.uShd.value.set(0, 0, 0, 0); return; }
    /* åsen og bitene: plassen til hver bit, hullene prikkene svir, og haugen som buler der hånda kommer */
    S.bit.sett(t); for (let i = 0; i < 6; i++) { const a = t - Q.D[i], al = t - Q.PULS; S.MU.uGm.value[i].set(GEMR[i][0], GEMR[i][1], a < 0 ? 0 : 2.5 * (1 - Math.exp(-a / 0.55)) + 0.12 * min(a, 4) + 3.2 * sm5(seg(al, -0.15, 0.55)), a < 0 ? 0 : gemK(i, t, 0)); }
    S.MU.uSv.value = 1 - 0.92 * sm5(seg(t, Q.TAK - 0.1, Q.OPP + 0.2)); S.aas.visible = S.aasM.visible = true; S.tust.visible = t < Q.STAAR + 0.5; { const b = t - Q.BUL; S.BLU.uB.value.set(b < 0 ? 0 : 2.7 * sm5(b / 0.5) * (1 + 0.1 * sin(b * 40) * (1 - sm5(b / 0.6))), sm5(seg(t, Q.HAND - 0.02, Q.HAND + 0.22)) * (1 - 0.62 * sm5(seg(t, Q.STAAR - 0.6, Q.STAAR + 0.4)))); S.bul.visible = b > -0.1; }
    /* prikkene: plassen måles på figuren, lyset går til kroppen rundt dem, gløden i lufta, bakken og trærne, og støvet */
    const gc = [0, 0, 0], gp = [0, 0, 0], cp = K.camPos(); let gs = 0; for (let i = 0; i < 6; i++) { const g = GEMS[i], p = S.bpt(g[0], g[1][0], g[1][1], g[1][2]), k = gemK(i, t, 0); S.gk[i] = k; S.gp[i] = p; S.FU.uGp.value[i].set(p[0], p[1], p[2] + 0.8, k);
      E.gl[i].plass([p[0], p[1], p[2] + 0.9]); E.gl[i].k(0.34 * min(k, 1.5)); const st = c01((k - 1.1) / 1.2); E.gs[i].plass([p[0], p[1], p[2] + 1.1]); E.gs[i].k(0.34 * st); E.gs[i].o3.scale.set(5 + 9 * st, 3.5, 1); for (let c = 0; c < 3; c++) { gc[c] += GEMC[i][c] * k; gp[c] += p[c]; } gs += k; }
    const up = t < Q.OPP ? 5.5 : 4.5; WU.uGem.value.set(gp[0] / 6, gp[1] / 6, gp[2] / 6 + up, 13 + 3 * min(gs / 6, 2)); WU.uGemC.value.set(gc[0], gc[1], gc[2]).multiplyScalar(0.15); F.lys(0, [gp[0] / 6, gp[1] / 6, gp[2] / 6 + 5], [c01(gc[0] / 6), c01(gc[1] / 6), c01(gc[2] / 6)], 14, min(gs / 4, 1.8));
    if (S.gkU) for (let i = 0; i < 6; i++) S.gkU.value[i] = S.gk[i]; else S.f.mats.BodyD1 && (S.f.mats.BodyD1.uniforms.uEmis.value = c01(gs / 6));
    /* jorda som renner av hånda og av skuldrene, og skyggen den kaster mot oss */
    const hr = S.bp('RHand'), hl = S.bp('LHand'); { const a = sm5(seg(t, Q.HAND, Q.HAND + 0.2)) * (1 - sm5(seg(t, Q.TAK + 0.1, Q.TAK + 0.8))); E.hD.u.uOrg.value.set(hr[0], max(hr[1] + 0.5, 0.3), hr[2]); E.hD.u.uA.value = a; E.hD.o3.visible = a > 0.01; E.hB.o3.visible = t >= Q.HAND - 0.03 && t < Q.STAAR; }
    { const sp = S.bp('Spine3'), a = sm5(seg(t, Q.OPP, Q.OPP + 0.4)) * (1 - 0.75 * sm5(seg(t, Q.STAAR, Q.STAAR + 0.7))) * (1 - sm5(seg(t, Q.ROAR + 0.6, Q.ROAR + 1.8))); E.renn.u.uOrg.value.set(sp[0], sp[1] + 3, sp[2] + 1); E.renn.u.uA.value = a; E.renn.o3.visible = a > 0.01;
      const u2 = c01((min(hl[1], hr[1]) - 15 * KS) / (4 * KS)); S.GU.uShd.value.set(S.f.root.position.x, S.f.root.position.z, 7.6 * KS, u2 * max(abs(hl[0]), abs(hr[0]))); S.GU.uShd2.value.set(9 * KS, sp[1] + 8.5 * KS, 0.5 * (hl[1] + hr[1])); }
    E.heng.u.uA.value = 0.26 * sm5(seg(t, Q.FLAMME + 0.8, Q.STEG[0] + 1)) * (1 - 0.5 * grip); E.heng.o3.visible = t > Q.FLAMME + 0.7; E.gull.o3.visible = t > Q.FLAMME; E.gull.u.uA.value = 0.75 * sol;
    grep(S, t, hr); };
  /* CRUSH GRIP: lyset suges inn i hånda mens armen trekkes bak, hånda av lys løsner fra den i kastet, vokser på veien ned over porten, står åpen, lukker seg og knuser. */
  const grep = (S, t, hr) => { const E = S.E, T = S.T, a = t - Q.KAST, n = t - Q.NEVE, HL = S.HL, WU = S.WU, on = a > 0.1 && n < 1.15; for (const m of S.lysH) m.visible = on; const sg = sm5(seg(t, Q.GREP + 0.1, Q.GREP + 0.8)) * (1 - sm5(seg(t, Q.KAST + 0.25, Q.KAST + 0.6)));
    E.sug.o3.visible = sg > 0.01; E.sug.u.uA.value = sg; E.sug.u.uOrg.value.set(hr[0], hr[1], hr[2]); E.sug.u.uSuck.value.set(hr[0], hr[1], hr[2], 2.0);
    /* plassen: fra hånda, ut og opp i en bue, og ned over porten; størrelsen fra 1 til 1,75 ganger (ringen blir like bred som porten) */
    const k = sm5(seg(a, 0.1, 0.68)), kl = sm5(seg(t, Q.NEVE - 0.34, Q.NEVE)), sc = mix(0.95, 1.85, k) * (1 - 0.1 * kl), P = mix3(hr, [GATE[0] - 0.4, 6.6 - 1.2 * kl, GATE[2] - 7.2 + 1.2 * kl], k); P[1] += 11 * sin(PI * Math.pow(k, 0.8)) * (1 - k * 0.3);
    const M = S.tM || (S.tM = { a: new T.Matrix4(), b: new T.Matrix4(), q: new T.Quaternion(), v: new T.Vector3(), s: new T.Vector3(), f0: new T.Vector3(FWN[0], FWN[1], FWN[2]), f1: new T.Vector3(0.3, -0.06, 0.95).normalize(), qi: new T.Quaternion() }); M.q.setFromUnitVectors(M.f0, M.f1); M.q.slerp(M.qi, 1 - k); M.a.compose(M.v.set(P[0], P[1], P[2]), M.q, M.s.set(sc, sc, sc)); M.b.makeTranslation(-hr[0], -hr[1], -hr[2]); HL.uGh.value.copy(M.a).multiply(M.b);
    const sty = sm5(seg(a, 0.1, 0.4)) * (1 - 0.15 * kl), los = n > 0.1 ? sm5((n - 0.1) / 0.95) : 0, lad = n > 0 ? Math.exp(-n / 0.22) : 0.75 * kl; HL.uHl.value.set(sty, los, lad, 0); HL.uHa.value.set(1, mix(0.62, 0.4, kl), mix(0.26, 0.06, kl)); HL.uHb.value.set(1, mix(0.96, 0.82, kl), mix(0.76, 0.42, kl));
    /* lyset den gir: på bakken, ruinene og trærne, og smellet når porten knuses */
    const smell = n > 0 ? Math.exp(-n / 0.42) : 0, li = on || n > 0 ? max(0.9 * sty * (1 - los), 0) + 1.5 * smell : sg * 0.5, Lp = on || n > 0 ? [P[0], max(P[1] - 2, 3), P[2] + 2] : hr; WU.uLx.value.set(Lp[0], Lp[1], Lp[2], li > 0.01 ? 11 + 12 * smell : 0); WU.uLxC.value.set(1.0, 0.62, 0.26).multiplyScalar(li); if (li > 0.02 && t > Q.GREP) S.fx.lys(2, Lp, '#ffb050', 16 + 10 * smell, li * 0.8);
    S.smell = smell; S.lysP = Lp; E.hl.plass([GATE[0], 5.5, GATE[2] + 3.5]); E.hl.k(n > 0 ? 0.6 * Math.exp(-n / 0.2) : 0); E.hl.o3.scale.setScalar(8 + 26 * eo(c01(n / 0.35))); E.hg.plass(n < 0 ? [hr[0], hr[1], hr[2] + 1] : [GATE[0], 5.5, GATE[2] + 3.5]); E.hg.k(n > 0 ? 0.34 * Math.exp(-n / 0.3) : 0.6 * sg); E.hg.o3.scale.setScalar(n > 0 ? 7 + 12 * eo(c01(n / 0.4)) : 4 + 2 * sg);
    const hel = n < 0; for (const b of S.port) b.visible = hel; for (const q of E.knus) q.o3.visible = !hel; };
  /* motorens egen dis (figuren og verktøykassa) får fargen lufta har mot kjempen; settes når bildets kamera står */
  const fogSet = S => { const U = K.U(), WU = S.WU, cp = K.camPos(), g = S.k ? S.k.G.at : [0, 0], dx = g[0] - cp.x, dy = 12 - cp.y, dz = g[1] - cp.z, dl = Math.hypot(dx, dy, dz) || 1, s = max(0, (dx * SUN[0] + dy * SUN[1] + dz * SUN[2]) / dl), k = Math.pow(s, 2.5) * (S.sol || 0);
    U.uFogC.value.setRGB(mix(WU.uFgC.value.x, 0.5, k), mix(WU.uFgC.value.y, 0.32, k), mix(WU.uFgC.value.z, 0.19, k)); };
  /* LYSET PÅ FIGUREN har egne verdier (FU), så kroppen kan stå lysere eller mørkere enn røyken rundt: himmelens lys (nøkkel og skygge), sola som en egen, varm flate på alt
     som vender mot den (uSoC, harde trinn), og prikkenes lys på kroppen rundt dem. Verktøykassa bruker motorens uKeyC og uShC. */
  const figLight = (S, t, ar) => { const U = K.U(), f = S.f, sol = S.sol || 0, gry = S.gry || 0, grip = S.grip || 0, kd = nrm([-0.35, 0.8, 0.45]);
    U.uKey.value.set(kd[0], kd[1], kd[2]); U.uRim.value.set(SUN[0], SUN[1] + 0.25, SUN[2]).normalize();
    U.uKeyC.value.setRGB(mix(0.34, 0.42, gry), mix(0.45, 0.4, gry), mix(0.62, 0.42, gry)); U.uShC.value.setRGB(mix(0.06, 0.09, gry), mix(0.08, 0.085, gry), mix(0.115, 0.1, gry)); { const r = sm5(seg(t, Q.TAK, Q.OPP + 0.6)) * (1 - (S.sol || 0)); if (!ar) { U.uKeyC.value.multiplyScalar(1 + 0.7 * r); U.uShC.value.multiplyScalar(1 + 1.1 * r); } }
    U.uRimC.value.setRGB(mix(0.34, 1.9, sol), mix(0.48, 1.2, sol), mix(0.62, 0.56, sol)); U.uRimK.value = mix(0.7, 1.3, sol); U.uGlow.value = 0; if (!f || ar) return;
    const FU = S.FU, hk = sm5(seg(t, Q.HAND - 0.1, Q.HAND + 0.1)) * (1 - 0.62 * sm5(seg(t, Q.STAAR - 0.9, Q.STAAR + 0.1))) * (1 - S.sol), bak = t >= CT.SIDE && t < CT.UNDER ? 1 : 0; f.set('uKf', kd);
    FU.uKeyC.value.setRGB(mix(0.46, 0.62, gry) + 0.34 * hk, mix(0.58, 0.58, gry) + 0.4 * hk, mix(0.78, 0.6, gry) + 0.44 * hk).multiplyScalar((1 - 0.35 * grip) * (1 - 0.42 * bak)); FU.uShC.value.setRGB(mix(0.12, 0.22, gry) + 0.06 * hk, mix(0.155, 0.2, gry) + 0.08 * hk, mix(0.225, 0.25, gry) + 0.1 * hk).multiplyScalar(1 - 0.35 * grip);
    FU.uSoD.value.set(SUN[0], SUN[1], SUN[2]); FU.uSoC.value.set(1.5, 0.95, 0.46).multiplyScalar(sol * (1 - 0.6 * bak)); FU.uHx.value.copy(S.WU.uLx.value); FU.uHxC.value.copy(S.WU.uLxC.value).multiplyScalar(0.55);
    f.root.visible = true; f.set('uStone', mix(mix(0.44, 0.34, hk), 0.0, sm5(seg(t, Q.ROAR + 0.05, Q.FLAMME + 0.5)))); f.set('uStoneC', [0.2, 0.33, 0.13]); if (f.mats.BodyD1) f.mats.BodyD1.uniforms.uStone.value = 0; };   /* mosen og jorda som sitter igjen på den, blåses av i brølet */
  /* Materialene: egne lysverdier (FU), lyset fra prikkene og sola i harde trinn, og prikkene som lyser hver for seg (BodyD1 får en vekt per prikk, lest av hvor i teksturen
     flaten ligger). Finnes ikke ankeret i motorens skyggelegger lenger, står figuren med motorens vanlige lys. */
  const figMat = (T, S) => { const AN = 'col = mix(col, uFlC, uFlK);', FU = S.FU = { uKeyC: K.uv(new T.Color()), uShC: K.uv(new T.Color()), uGp: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uGpC: { value: GEMC.map(c => new T.Vector3(c[0], c[1], c[2])) }, uSoD: K.uv(new T.Vector3(0, 0, -1)), uSoC: K.uv(new T.Vector3(0, 0, 0)), uHx: K.uv(new T.Vector4(0, 0, 0, 0)), uHxC: K.uv(new T.Vector3(0, 0, 0)) }; S.gk = [0, 0, 0, 0, 0, 0]; S.gp = GEMR.map(g => g.slice());
    for (const n in S.f.mats) { const m = S.f.mats[n]; if (!m || m.fragmentShader.indexOf(AN) < 0) continue; const gem = n === 'BodyD1';
      let add = '{ vec3 gl = vec3(0.); for (int i = 0; i < 6; i++) { if (uGp[i].w <= 0.) continue; vec3 dv = uGp[i].xyz - vW; gl += uGpC[i] * floor(uGp[i].w / (1. + dot(dv, dv) / 3.6) * 8. + .5) / 8.; }\n    float sd = dot(N, uSoD), hx = 0.; if (uHx.w > 0.) { vec3 dv = uHx.xyz - vW; float dl = length(dv); hx = floor((max(dot(N, dv / dl), 0.) * .85 + .15) / (1. + dl * dl / (uHx.w * uHx.w)) * 6. + .5) / 6.; }\n    gl = gl / (1. + .8 * gl); col += base * (gl * .16 + uSoC * (step(.1, sd) * .55 + step(.45, sd) * .45) + uHxC * hx); }\n  ';
      if (gem) { m.uniforms.uGk = { value: [0, 0, 0, 0, 0, 0] }; S.gkU = m.uniforms.uGk; add = '{ float gu = fract(vUv.x), gv = fract(vUv.y); int gi = gv < .5 ? (gu < .5 ? 0 : 1) : (gu < .25 ? 4 : gu < .5 ? 2 : gu < .75 ? 3 : 5); float gk = uGk[gi]; col = mix(col * .32, base * (.92 + .3 * gk) + vec3(1., .97, .9) * smoothstep(.6, .92, lum) * .3 * gk, clamp(gk, 0., 1.)); }\n  '; }
      m.fragmentShader = m.fragmentShader.replace('step(vn3(vO * .42) * .8 + vn3(vO * 1.7) * .2, uStone * 1.3 - .15)', 'step(vn3(vO * .085) * .66 + vn3(vO * .3) * .34 - max(N.y, 0.) * .14 + .05, uStone * 1.3 - .15)');
      m.fragmentShader = (gem ? 'uniform float uGk[6];\n' : '') + 'uniform vec4 uGp[6], uHx; uniform vec3 uGpC[6], uSoD, uSoC, uHxC;\n' + m.fragmentShader.replace(AN, add + AN); Object.assign(m.uniforms, FU); m.needsUpdate = true; } };

  /* ================= FILMEN 'c3:486' «Fjellet som våkner» ================= Kameraene står lavt, der et menneske kunne stått. I de store slagene står kameraet og rister. */
  const SH = [], shot = (t0, rig, f, o) => SH.push(Object.assign({ t0, rig, f, d: 26, gr: 1 }, o || {}));
  /* 1 gjennom steinporten: kameraet går inn mot åsen, og den første prikken tennes */
  shot(0, 'kran', t => { const k = sm5(c01((t + 0.4) / 3.4)); return [mix(-19.4, -16.6, k), mix(2.0, 2.5, k), mix(58.5, 51.2, k), mix(-2.2, -0.6, k), mix(8.6, 9.6, k), 0, mix(50, 47, k)]; });
  /* 2 lavt i enga, tett på: mosen svis av brystet, prikk for prikk */
  shot(CT.NAER, 'kran', t => { const k = sm5(c01((t - CT.NAER) / 4.2)); return [mix(-8.2, -3.0, k), mix(1.5, 1.9, k), mix(27.5, 20.0, k), 0, mix(7.4, 8.2, k), 4, 50]; });
  /* 3 det vide: pulsen, søylene svarer, og lyset løper inn i rillene */
  shot(CT.VID, 'kran', t => { const k = sm5(c01((t - CT.VID) / 1.4)); return [1.5, mix(9.6, 8.6, k), mix(64, 60.5, k), 0.5, mix(6.8, 7.6, k), 4, 56]; }, { d: 34 });
  /* 4 hånda bryter opp av enga, åpner seg over oss og slår ned foran kameraet */
  shot(CT.HAND, 'hand', t => { const up = sm5(seg(t, Q.HAND - 0.12, Q.HAND + 0.62)), ned = sm5(seg(t, Q.TAK - 0.5, Q.TAK - 0.02)); return [mix(-13.4, -14.2, up), 1.25, mix(30.5, 29.6, up), mix(mix(-16.6, -17.2, up), -15.2, ned), mix(mix(2.4, 11.6, up), 5.0, ned), 12.5, 60]; });
  /* 5 den skyver seg opp mellom de to hendene, med skogen på skuldrene */
  shot(CT.OPP, 'kran', t => { const k = sm5(c01((t - CT.OPP - 0.1) / 2.0)); return [mix(4.5, 2.8, k), 1.35, mix(34.5, 37.5, k), 0, mix(6.6, 16.2, k), 4, mix(56, 60, k)]; });
  /* 6 pusten: ansiktet av prikker, tett på, med trærne på skuldrene og jorda som renner */
  shot(CT.ANS, 'kran', t => { const k = sm5(c01((t - CT.ANS + 0.2) / 1.5)); return [mix(-7.5, -5.2, k), mix(11.5, 12.6, k), mix(23.5, 21.8, k), mix(-0.6, 0.2, k), mix(19.2, 20.4, k), 2, 46]; });
  /* 7 brølet: lavt, på stativ, med sola rett bak brystet */
  shot(CT.BROL, 'stativ', t => { const k = sm5(c01((t - CT.BROL) / 0.8)); return [-8.3, 1.9, mix(41, 43.5, k), mix(-0.4, 0, k), mix(14.6, 15.0, k), 0, mix(49, 51, k)]; });
  /* 8 det første steget: foten settes ned foran oss og knekker granene */
  shot(CT.FOT1, 'hand', t => { const k = sm5(seg(t, CT.FOT1, Q.STEG[0] - 0.1)); return [-2.4, 1.0, 22.5, mix(-5.6, -6.2, k), mix(9.4, 6.4, k), 6, 58]; });
  /* 9 bakfra, lavt ved hælen: ryggen i morgensola, og porten liten der framme */
  shot(CT.SIDE, 'drone', t => { const k = (t - CT.SIDE) / 2.1; return [13.5 - 1.5 * k, 1.8, -17 + 5.5 * k, -2.5, 11.4, 14 + 4 * k, 60]; });
  /* 10 under den: foten går over oss og lander ved siden av kameraet, med sola mellom beina */
  shot(CT.UNDER, 'hand', t => { const k = sm5(seg(t, CT.UNDER, Q.STEG[2])); return [1.2, 1.0, 31.5, mix(-0.5, -2.2, k), mix(11.5, 8.2, k), 10, 66]; });
  /* 11 rett mot oss: det siste steget. Den stanser, bøyer seg fram og ser ned */
  shot(CT.MOT, 'stativ', t => { const k = sm5(seg(t, Q.SER - 0.4, Q.SER + 0.9)); return [-1.5, 1.9, mix(64.5, 62.0, k), 0, mix(14.2, 15.4, k), ZEND, mix(48, 44, k)]; });
  /* 12 Crush Grip, sett fra målet: porten foran oss, armen bak, kastet, og hånda av lys som griper */
  shot(CT.GRIP, 'stativ', t => { const k = sm5(seg(t, Q.KAST, Q.NEVE)); return [mix(-6.4, -7.0, k), 1.7, mix(71.5, 70.0, k), mix(-5.6, -7.0, k), mix(12.6, 11.4, k), 30, 52]; });
  /* 13 sluttbildet: den reiser seg i støvet og sola */
  shot(CT.SLUTT, 'kran', t => { const k = sm5(c01((t - CT.SLUTT) / 2.6)); return [mix(-8.6, -8.0, k), 1.7, mix(63.5, 65.5, k), mix(0.2, 0, k), mix(11.6, 11.0, k), ZEND, 45]; });
  const CUT = SH.map(q => q.t0), LIVE = SH.map((q, i) => X.camLiv(q.f, { t0: q.t0, rig: q.rig, seed: 5 + 7 * i, f: 1.8, z: 1 }));
  const SHOTS = CUT.map((c0, i) => [c0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); K.far(2600); S.fov = q[6]; S.sky.position.copy(K.camPos()); fogSet(S);
    { const d = SH[i].d, dx = q[3] - q[0], dz = q[5] - q[2], l = Math.hypot(dx, dz) || 1; S.GRU.uGc.value.set(q[0] + dx / l * d * 0.46, q[2] + dz / l * d * 0.46, d, SH[i].gr); }
    S.post.sh = X.hk(S, t, 0.12, 1.0, 1.4, 'p') + X.hks(S, t, Q.D.slice(1), 0.5, 0.7, 'p') + X.hk(S, t, Q.PULS, 0.9, 2.0, 'e') + X.rk(S, 0.9 * sm5(seg(t, Q.BUL, Q.HAND)) * (1 - sm5(seg(t, Q.HAND, Q.HAND + 0.4))), 5) + X.hk(S, t, Q.HAND, 0.9, 3.4, 'e', HR0) + X.hk(S, t, Q.TAK, 0.9, 4.2, 'f', HR2)
      + X.rk(S, 0.55 * sm5(seg(t, Q.TAK, Q.OPP + 0.5)) * (1 - sm5(seg(t, Q.STAAR - 0.3, Q.STAAR + 0.2))), 2.2) + X.hk(S, t, Q.STAAR, 0.9, 3.6, 'f', [0, 0, 0]) + X.hk(S, t, Q.ROAR, 0.8, 2.6, 'b') + X.hk(S, t, Q.FLAMME, 1.9, 4.0, 'b') + X.rk(S, 1.0 * sm5(seg(t, Q.ROAR, Q.FLAMME)) * (1 - sm5(seg(t, Q.FLAMME + 0.9, Q.FLAMME + 2.1))), 7)
      + X.hk(S, t, Q.STEG[0], 0.8, 3.6, 'f') + X.hk(S, t, Q.STEG[1], 0.8, 3.0, 'f') + X.hk(S, t, Q.STEG[2], 0.8, 3.8, 'f') + X.hk(S, t, Q.STEG[3], 0.8, 3.0, 'f') + X.rk(S, 0.7 * sm5(seg(t, Q.KAST + 0.2, Q.NEVE - 0.1)) * (1 - seg(t, Q.NEVE, Q.NEVE + 0.1)), 6) + X.hk(S, t, Q.NEVE, 1.2, 5.0, 'e', [GATE[0], 5, GATE[2]]);
    if (W.HOOK) W.HOOK(S, t); }]);

  /* ================= LYDENE ================= Alt som er ekte opptak, ligger i lydsengen på filmens klokke (def.mus.bed, work/raids3d/regigigas/lyd/bed.py og laat_ab.py). Bare tekstlinjas
     blipp, søylenes dype tone, de dype tonene under slagene og ropet spilles som signaler. Mangler sengen i pakken, spilles plassholderne (pks). */
  const BED = 'sfx/natur/regigigas_intro_warlord.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const pks = (n, v, o) => !iPakken(BED) && typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function', seng = () => iPakken(BED);
  const LINE = 'Some mountains|are only sleeping.', CPS = 22, LT0 = 0.4, LOUT = 3.5;
  X.snd.rgtekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ' || LINE[i] === '|') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 698 : 622, i / CPS, 0.042, 0.06, 'square'); } } return []; };   /* som i Kyurem, en tone dypere */
  X.snd.rgvind = () => { pks('Whirlwind', 0.14, { rate: 0.35, len: 9, fade: 5 }); return [10]; };
  X.snd.rgdunk = k => { if (hasT() && !seng()) { tone(38 + 2 * (k || 0), 0, 0.9, 0.2, 'sine', 26); tone(76 + 4 * (k || 0), 0, 0.25, 0.05, 'sine', 50); } pks('Stomp', 0.22, { rate: 0.5, len: 0.6, fade: 0.4 }); return [40]; };
  X.snd.rgpil = k => { if (hasT()) { tone(55 + 14 * (k || 0), 0, 0.8, 0.08, 'triangle', 50 + 14 * (k || 0)); tone(110 + 28 * (k || 0), 0, 0.3, 0.025, 'sine', 100 + 28 * (k || 0)); } return [20]; };   /* en søyle svarer: en dyp tone, ingen lyse pling */
  X.snd.rghand = () => { pks('Rock Slide', 0.8, { rate: 0.6, len: 2.6, fade: 1.6 }); pks('Fissure', 0.55, { rate: 0.7, len: 2, fade: 1.2 }); if (hasT()) tone(34, 0, 1.2, 0.14, 'sine', 22); return [200, 40, 120]; };
  X.snd.rgtak = () => { pks('Rock Tomb', 0.7, { rate: 0.6, len: 1.6, fade: 1 }); pks('Heavy Slam', 0.6, { rate: 0.6, len: 1.4, fade: 0.9 }); if (hasT()) tone(40, 0, 0.9, 0.16, 'sine', 24); return [160, 40, 100]; };
  X.snd.rgopp = () => { pks('Rock Slide', 0.7, { rate: 0.45, len: 4, fade: 2.5 }); pks('Bulldoze', 0.5, { rate: 0.5, len: 3.6, fade: 2 }); pks('Sandstorm', 0.28, { rate: 0.5, len: 4, fade: 2.5 }); return [40, 30, 40, 30, 60]; };
  X.snd.rgstaar = () => { pks('Giga Impact', 0.7, { rate: 0.55, len: 2, fade: 1.4 }); if (hasT()) tone(31, 0, 1.4, 0.16, 'sine', 20); return [220, 40, 160]; };
  X.snd.rgbrol = () => { pks('Hyper Voice', 0.5, { rate: 0.4, len: 4, fade: 3 }); pks('Earthquake', 0.6, { rate: 0.5, len: 4.5, fade: 3 }); if (hasT()) { tone(36, 0, 1.6, 0.11, 'sine', 24); tone(54, 0, 1.3, 0.045, 'sawtooth', 30); tone(108, 0.02, 1.0, 0.02, 'sawtooth', 60); } return [300, 60, 300, 60, 200]; };
  X.snd.rgsteg = k => { pks('Stomp', 0.9, { rate: 0.42, len: 1.6, fade: 1.2 }); pks('Earthquake', 0.4, { rate: 0.75, len: 1.5, fade: 1 }); if (hasT()) tone(36 - (k || 0), 0, 0.9, 0.15, 'sine', 22); return [160, 40, 60]; };
  X.snd.rgarm = () => { pks('Superpower', 0.4, { rate: 0.5, len: 2, fade: 1 }); return [20, 20, 20]; };
  X.snd.rgneve = () => { pks('Crush Grip', 0.9, { rate: 0.7, len: 2, fade: 1.3 }); pks('Giga Impact', 0.6, { rate: 0.6, len: 1.8, fade: 1.2 }); if (hasT()) tone(33, 0, 1.6, 0.17, 'sine', 21); return [260, 40, 200]; };
  X.sfx.push('Whirlwind', 'Stomp', 'Earthquake', 'Rock Slide', 'Fissure', 'Rock Tomb', 'Heavy Slam', 'Bulldoze', 'Sandstorm', 'Giga Impact', 'Hyper Voice', 'Superpower', 'Crush Grip');
  const CUES = [[0.05, 'rgvind'], [LT0, 'rgtekst']].concat(Q.D.map((t, i) => [t, 'rgdunk', i]), [[Q.PULS, 'rgdunk', 6], [Q.PULS + 0.06, 'rgpil', 0], [Q.PULS + 0.16, 'rgpil', 1], [Q.PULS + 0.26, 'rgpil', 2], [Q.HAND - 0.03, 'rghand'], [Q.TAK, 'rgtak'], [Q.OPP, 'rgopp'], [Q.STAAR, 'rgstaar'], [Q.ROAR, 'cry'], [Q.ROAR, 'rgbrol']],
    Q.STEG.map((t, i) => [t, 'rgsteg', i]), [[Q.GREP + 0.1, 'rgarm'], [Q.NEVE, 'rgneve']]).sort((a, b) => a[0] - b[0]);
  const ENV = { rim: '#ffb060', glow: '#000000', fog: '#0a1016', glowH: 1, ink: '#05080a' };
  /* låta er et klipp på 38 s med uttoning fra 36,5: venter ikke spilleren, går det videre av seg selv på takten før (auto) */
  G3D.def('c3:486', { get live() { return !!dbg().RGLIVE; }, len: Q.LEN, hold: 1, R: Q.ROAR, at: 0, mus: { song: 'Regigigas War Lord', get bed() { return iPakken(BED) ? BED : ''; }, auto: B0 + BT * 44, bar: [B0, BT * 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 1.0 } }, fig: 2, models: ['regigigas'], edge: null, env: ENV,
    make(K_, T) { const S = { scene: new T.Scene(), figs: [], T }; mkFig(K_, T, S); figMat(T, S); place(T, S, 0); mkLysHand(T, S); fxMake(T, S, 0); return S; },
    act(S, t, o) { const k = kropp(S, t); S.k = k; S.setBody(k.P, k.G); S.solve(); stage(S, t, 0); figLight(S, t, 0); },
    shots: SHOTS });
  const SKIN = { bg: '#0c0a08', top: '#f2c84a', bot: '#5a3a1a', cap: '#e8d8b0', grad: ['#fff6d0', '#f2c84a', '#b07a1a'], lv: '#f6ecc8', ink: [10, 8, 6] };
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    /* to linjer midtstilt, så teksten får plass også der en smal telefon kutter sidene (x 32–224) */
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; x.fillStyle = '#e4eef2'; let i0 = 0; LINE.split('|').forEach((q, r) => { const ws = [...q].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, v) => p + v, 0) - 1; let xx = Math.round(128 - Wd / 2); for (let j = 0; j < q.length; j++) { const i = i0 + j; if (i >= n0 && i < n) x.fillText(q[j], xx, 162 + 15 * r); xx += ws[j]; } i0 += q.length + 1; }); };
  const FILMREG = { spid: 486, skin: SKIN, cues: CUES, roar: () => -99,
    look(S, t, P, q) { const sol = S.sol || 0, E = S.E, grip = S.grip || 0, fl = t - Q.FLAMME, n = t - Q.NEVE; const glans = fl > 0 ? Math.exp(-fl / 0.9) : 0;
      P.bloom = 0.32 + 0.16 * glans + 0.1 * grip + 0.1 * (S.smell || 0); P.bloomT = 0.68; P.vig = 0.54 + 0.14 * grip + 0.1 * sol; P.vigc = '#020406'; P.grain = 0.03;
      P.grade = { tint: sol > 0.5 ? '#f6f0e6' : '#e8f1f6', sat: 1.08, con: 1.1, lift: '#010305', exp: (1 + 0.06 * glans) * (1 - 0.2 * sm5(seg(t, Q.ROAR - 0.75, Q.ROAR - 0.1)) * (1 - sm5(seg(t, Q.ROAR - 0.02, Q.ROAR + 0.25)))) * (1 - 0.16 * grip) * (1 - 0.2 * sol) };   /* mørkest rett før utløsningen */
      const cp = K.camPos(), sp = K.proj(cp.x + SUN[0] * 900, cp.y + SUN[1] * 900, cp.z + SUN[2] * 900); if (sp.z < 1 && sol > 0.02) P.rays = { x: sp.x, y: sp.y, a: (0.5 + 0.5 * glans) * sol, len: 0.85 };   /* strålene fra sola, med kjempen som skygge i dem */
      if (n > -0.45 && n < 1.1 && S.lysP) { const p = K.proj(GATE[0], 6.5, GATE[2]); if (p.z < 1) P.rays = { x: p.x, y: p.y, a: n < 0 ? 0.4 * sm5((n + 0.45) / 0.4) : 0.6 * Math.exp(-n / 0.35), len: 0.8 }; }
      E.hR.sjokk(P, 8); E.tak.sjokk(P, 14); E.staar.sjokk(P, 9); E.brol.sjokk(P, 24); for (const s of E.steg) s.r.sjokk(P, 12); E.sR.sjokk(P, 22); E.puls.sjokk(P, 8); },
    fx(S, t, P, q) { const sk = P.shock || (P.shock = []), ring = (m, t0, d, big, amp, w) => { const u = (t - t0) / d; if (u <= 0 || u >= 1) return; const p = K.proj(m[0], m[1], m[2]); if (p.z < 1) sk.unshift({ x: p.x, y: p.y, r: 14 + big * eo(u), w: w || 30, a: amp * (1 - u) * (1 - u) }); };
      /* trykket i lufta: pulsen, brølet (to ringer, i V-en og i vannrett) og smellet når porten knuses */
      const c = S.gp && S.gp[2] ? [0, (S.gp[2][1] + S.gp[4][1]) / 2, S.gp[2][2]] : [0, 8, 4]; ring(c, Q.PULS, 0.7, 260, 12); ring(c, Q.ROAR, 0.55, 300, 12); ring(c, Q.FLAMME, 0.95, 460, 26, 40); ring(c, Q.FLAMME + 0.35, 0.95, 420, 12, 34); ring([GATE[0], 6, GATE[2]], Q.NEVE, 0.7, 420, 28, 36); if (sk.length > 4) sk.length = 4; },
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAVN, Object.assign({}, o, { name: 'Regigigas', skin: SKIN })); } };
  /* ---------- Den gamle filmen bak en nøkkel: G3D.alt[486] = 'gammel' (live: &gammel=gammel) spiller v4 (c3/486v4.js) i stedet, med sin egen låt, seng og lengde. Fila hentes
     bare da. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f486 = X.f486 || {}; X.r486 = (ver, d) => { X.f486[ver] = grab('c3:' + ver + '_486', d); };
  const altV = () => /gammel|v4/.test(alt()) ? 'v4' : '', altJ = {}, altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f486[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '486' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 486' + v)); }; document.head.appendChild(s); }));
  { const Fm = grab('c3:486', FILMREG), draw0 = Fm.draw, pre0 = Fm.pre, old = () => { const v = altV(); return v && X.f486[v] ? X.f486[v] : null; }, klar_ = () => { const v = altV(); return v && X.f486[v] && G3D.isReady('c3:' + v + '_486') ? X.f486[v] : null; };
    Fm.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_486')) : pre0(); };
    Fm.draw = (t, P, cur) => { const A = klar_(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    for (const n of ['len', 'R', 'at', 'mus', 'cues']) { const v0 = Fm[n]; Object.defineProperty(Fm, n, { get: () => { const A = old(); return A ? A[n] : v0; }, configurable: true, enumerable: true }); }
    if (altV()) altLoad(altV()).catch(() => 0); }

  /* ---------- Arenaen i kampen ('c3:486a'): dalen slik filmen slutter. Sola er oppe, hullet den reiste seg av, ligger bak den, fotsporene går mot oss, og lyset ligger igjen
     i rillene og søylene. Kameraet ser på skrå forbi sola, så ingenting står bak den legendariske: bare himmelen og skogen langt bak. ---------- */
  const AHOME = [0, 0, 6], ACAM = [-11.9, 2.6, 47.3, 0, 7, 6, 58];   /* sola står like til venstre bak den, som i filmens siste bilder */
  if (typeof ARENA !== 'undefined') ARENA.def(486, { yh: 196, use: [], pose: { cz: 1, k: 1.3, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#0c1626'); gr.addColorStop(0.6, '#3a4654'); gr.addColorStop(1, '#a07848'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1c1a10'); gf.addColorStop(1, '#0a0c08'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Earthquake']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(486, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K_, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S, 1); fxMake(T, S, 1); for (const b of S.port) b.visible = false; return S; },
    dress(S, K_, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0; S.k = null; stage(S, t, 1); figLight(S, t, 1); K.far(2600); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.zap = zap; S.rg = sm5(p2);
      S.GRU.uGc.value.set(S.cp[0] + 3, S.cp[2] - 14, 30, 0.8); S.BU.uRf.value.w = 0.3 + 0.35 * S.rg + 1.0 * zap; const U = K.U(); U.uFogC.value.setRGB(0.34, 0.27, 0.2); S.pil.forEach(m => { m.U.uDk.value.x = 0.5 + 0.5 * S.rg + 1.2 * zap; }); },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#6a6a70', '#786e68', rg), sat: 0.96, lift: '#040506', lights: [{ col: '#ffb468', a: 0.16 + 0.2 * zap + 0.08 * rg, h: 0.4 }], rim: [{ col: '#ffc070', dx: -0.5, dy: 0.7, a: 0.75 }, { col: '#8fb4d8', dx: 0.5, dy: -0.6, a: 0.25 }],
        me: { amb: '#6a6a72', sat: 0.96, lights: [{ col: '#ffb468', a: 0.14 + 0.25 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ffd090', dx: -0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 60 * As.fk, { a: 0.55, col: '#020304', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#030405', sy: 0.2 });
      P.bloom = 0.34 + 0.15 * zap; P.bloomT = 0.66; P.vig = 0.45 + 0.1 * rg; P.vigc = '#020406'; P.grain = 0.03; P.grade = { tint: '#f4efe6', sat: 1.03, con: 1.06, lift: '#010305', exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });

  /* ---------- BEVEGELSESPRØVEN ('c3:486m'): figuren alene i fullt lys på filmens tid, til verktøyene (posearket, løkskinnet og fartskurvene) ---------- */
  const LABF = `varying vec3 vW;
${CO}
void main(){ vec2 w = vW.xz, g = abs(fract(w / 5. + .5) - .5) * 2.; float dc = length(cameraPosition - vW), ln = 1. - smoothstep(0., .02 + dc * .0012, min(g.x, g.y)), ch = mod(floor(w.x / 5.) + floor(w.y / 5.), 2.);
  vec3 col = mix(vec3(.3, .32, .37), vec3(.35, .37, .43), ch) * (1. - .35 * ln); col = mix(col, vec3(.16, .17, .2), smoothstep(80., 260., dc)); gl_FragColor = vec4(col, 1.); }`;
  const ENVM = { rim: '#ffffff', glow: '#000000', fog: '#1a1c22', glowH: 1, ink: '#101018' };
  const mkFig = (K_, T, S) => { const gl = K.model('regigigas'); if (!gl) throw new Error('regigigas.glb mangler i pakken'); const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f;
    const sz = new T.Box3().setFromObject(f.root).getSize(new T.Vector3()); S.sc0 = HGT / sz.y; f.root.scale.setScalar(S.sc0); S.R = X.rig(f); mkBody(T, S); return f; };
  G3D.def('c3:486m', { get live() { return !!dbg().RGLIVE; }, len: Q.LEN, hold: 0, R: Q.ROAR, fig: 2, models: ['regigigas'], edge: null, env: ENVM,
    make(K_, T) { const S = { scene: new T.Scene(), figs: [], T }; const g = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), K.shader(VSD, LABF, {})); g.frustumCulled = false; S.scene.add(g);
      const bk = new T.Mesh(new T.SphereGeometry(600, 16, 8), K.shader(VSD, `varying vec3 vW; void main(){ float h = normalize(vW).y; gl_FragColor = vec4(mix(vec3(.2, .21, .25), vec3(.08, .09, .11), smoothstep(0., .5, h)), 1.); }`, {}, { side: T.BackSide, depthWrite: false })); bk.frustumCulled = false; bk.renderOrder = -10; S.scene.add(bk); mkFig(K_, T, S); return S; },
    act(S, t) { const U = K.U(); U.uFog.value.set(600, 1800, 0.2); U.uKey.value.set(0.45, 0.8, 0.4).normalize(); U.uRim.value.set(-0.3, 0.35, -1).normalize(); U.uShC.value.setRGB(0.42, 0.46, 0.56); U.uKeyC.value.setRGB(1.25, 1.25, 1.3); U.uRimK.value = 0.4;
      const k = kropp(S, t); S.setBody(k.P, k.G); S.k = k; },
    shots: [[0, (S, u, a, t) => { const W = dbg(), z = S.k ? S.k.G.at[1] : 0, q = W.SKCAM || [34, 13, z + 62, 0, 12.5, z, 40]; K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); K.far(2400); S.fov = q[6]; }]] });
  X.reg('c3:486m', { spid: 486, cues: [], look(S, t, P) { P.bloom = 0; P.vig = 0; P.grain = 0; } });
})();
