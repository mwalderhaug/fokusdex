'use strict';
/* Fokusdex – Regigigas i 3D (v2, Fable 15.12). Hentes av G3C.load(486), med verktøykassa c3/fx.js foran (G3C.DEPS).
   'c3:486'  introen «Fjellet som våkner» (rundt 35 s til navnet, briefen work/raids3d/regigigas/til_fable.md): en dal i blått daggry. Det vi tror er en ås med mose og
             skog, er Regigigas, som har sovet under jorda i tusen år. Prikkene tennes én og én gjennom mosen, og de tre søylene svarer. En hånd bryter opp av åsens
             flanke, tar tak, og den skyver seg opp mens åsen sprekker i biter som faller med trærne på. Den står, og brøler som i spillet (armene i V og ut til
             vannrett): prikkene flammer, en ring av støv og løv går ut over dalen, og sola bryter gjennom bak den. Fem tunge steg mot oss, og Crush Grip: neven mot oss.
             Slow Start er formen: låta og verden går i halv fart og kommer i gang mens den reiser seg (wt).
   'c3:486m' bevegelsesprøven: figuren alene i fullt lys på filmens tid. Til verktøyene (posearket, løkskinnet, fartskurvene).
   'c3:486a' arenaen i kampen: dalen slik filmen slutter, med sola like bak den.
   1 enhet = 1 m. Bakken er y = 0, den står i origo og vender mot +Z, og den er 28 m høy (3,7 m i Pokédex), så bevegelsene går rundt 2,6 ganger så sakte som i spillet.
   KROPPEN (work/raids3d/regigigas/bevegelse_kort.md): bredt mellom beina med knærne ut, lent litt fram, armene ned og ut med hendene i knehøyde og fingrene krummet.
   Holdninger (PO) legges lag på lag over tiden, hver kroppsdel hører sporet litt senere enn den forrige, og alt går gjennom tunge fjærer. Føttene står med IK (FX.fot),
   og hendene har egne mål i verden når de tar tak i bakken og når neven kommer mot oss.
   Alt er rene funksjoner av tiden. Det som er bygget, målt og åpent: work/raids3d/regigigas/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, FX = X.fx, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd, hex } = K;
  if (!FX) { console.warn('c3/486.js: c3/fx.js mangler'); return; }
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const alt = () => String((G3D.alt && G3D.alt[486]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], bump = x => x <= 0 ? 0 : x * Math.exp(1 - x);
  const HGT = 28, KS = HGT / 25;   /* høyden i meter (1 enhet = 1 m). Lengdene under er skrevet for 25 m og ganges med KS. */

  /* ================= TIDENE ================= Filmens tid. Låta («Regigigas Slow Start») starter PRE = 4,0 s inn: halv fart og en oktav ned til 11,24, spinner opp til
     15,24, og går så i full fart (117,5 bpm: slag hver 0,511 s, bassen hver 1,022 s fra 15,95; målt med spektral fluks, work/raids3d/regigigas/fable.md). */
  const PRE = 4.0, BT = 0.5106, B0 = 15.95, beat = n => B0 + BT * n;
  const Q = { D: [4.44, 5.46, 6.48, 7.51, 8.53, 9.55],   /* prikkene, én for hvert dype slag i halv fart (1,022 s) */
    PULS: 10.57, SVAR: 11.0,           /* alle seks sammen · søylene svarer (aksenten i låta) */
    SPIN: 11.24, HAND: 11.62, TAK: 12.95, OPP: 13.15, STAAR: 15.24,   /* låta spinner opp: bakken sprekker · hånda ut av jorda · fingrene tar tak · den skyver seg opp · den står (full fart) */
    ROAR: beat(2), FLAMME: beat(2) + 0.36,   /* brølet: armene i V på bassen 16,97, og vannrett 0,36 s etter (prikkene flammer, ringen går) */
    STEG: [beat(9), beat(13), beat(17), beat(21), beat(25)],   /* fem tunge steg, ett for hvert fjerde slag: 20,55 · 22,59 · 24,63 · 26,68 · 28,72 */
    GREP: 29.5, NEVE: beat(31) - 0.07, NAVN: beat(34) };   /* Crush Grip: armen bak fra 29,5, neven lukkes på 31,72 (låtas slag), og navnet på bassen 33,31 */
  Q.LEN = Q.NAVN + 1.8;
  /* VERDENS TID (Slow Start er filmens form): verden går i halv fart som låta, og kommer i gang mens den reiser seg. wt(t) = verdens klokke på filmens tid t
     (farten 0,5 til 11,24, så 0,5 + 0,5 · smoothstep til 15,24, så 1; samme kurve som audio/sakte_start.py, målt mot tabellen i regigigas_slow_start.json). */
  const wt = t => { const s = t - PRE; if (s < 7.24) return 0.5 * s; if (s < 11.24) { const u = (s - 7.24) / 4; return 3.62 + 0.5 * (s - 7.24) + 2 * (u * u * u - u * u * u * u / 2); } return 6.62 + (s - 11.24); };
  const wr = t => { const s = t - PRE; return s < 7.24 ? 0.5 : s < 11.24 ? 0.5 + 0.5 * io((s - 7.24) / 4) : 1; };   /* verdens fart */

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
  const ORD = ['sov', 'dytt', 'haR', 'tak', 'haL', 'brA', 'brV', 'brT', 'brD', 'grB', 'grF', 'nev'];
  const PV = {}; for (const n of ORD) { const v = [], m = []; for (const k of KEYS) { const x = PO[n][k], c = CH[k]; if (Array.isArray(c)) c.forEach((_, j) => { const y = x == null ? null : x[j]; v.push(y == null ? 0 : y); m.push(y == null ? 0 : 1); }); else { v.push(x == null ? 0 : x); m.push(x == null ? 0 : 1); } } PV[n] = { v, m }; }
  const EZ = { s: sm5, l: c01, i: k => 1 - sm5(Math.pow(1 - c01(k), 0.6)), o: k => sm5(Math.pow(c01(k), 0.6)), h: io, q: k => { k = c01(k); return k * k; } };
  const curve = keys => { const n = keys.length; return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; return mix(a[1], b[1], EZ[b[2] || 's']((t - a[0]) / (b[0] - a[0]))); }; };

  /* Stegene (GO: 0,8 s per steg for 3,7 m; her ett for hvert fjerde slag, 2,04 s): venstre først, så den ender med venstre fot framme og høyre arm fri til Crush Grip.
     Avtrykkene er verdens plasser (meter); foten som kommer fram, lander nærmere midtlinja enn i hvilen. */
  const WIDE = 6.59 * KS * 1.06, FZ0 = 1.83 * KS, SL = 6.1 * KS, HOME = [0, 0, 0];
  const FOTSPOR = Q.STEG.map((t, i) => ({ t, fot: i % 2, p: [(i % 2 ? -1 : 1) * WIDE * 0.84, 0, FZ0 + SL * (i + 1)], sving: 1.5, loft: 2.5 * KS, dypp: 1.05 * KS }));
  const ZEND = SL * 4.5;   /* der hofta står til slutt: mellom føttene */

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
    sov: [[0, 1], [Q.OPP - 0.1, 1], [Q.OPP + 0.9, 0.86, 'q'], [Q.STAAR - 0.5, 0.1, 's'], [Q.STAAR + 0.15, 0, 'o']],
    dytt: [[Q.OPP - 0.2, 0], [Q.OPP + 0.9, 0.9], [Q.STAAR - 0.9, 0.5], [Q.STAAR + 0.1, 0]],
    haR: [[Q.HAND - 0.25, 0], [Q.HAND + 0.5, 1, 'o'], [Q.TAK + 0.1, 1], [Q.TAK + 0.12, 0]],
    tak: [[Q.TAK - 0.5, 0], [Q.TAK - 0.02, 1, 'i'], [Q.STAAR - 1.1, 1], [Q.STAAR - 0.1, 0]],
    haL: [[Q.OPP - 0.4, 0], [Q.OPP + 0.5, 1], [Q.STAAR - 1.1, 1], [Q.STAAR - 0.1, 0]],
    brA: [[Q.STAAR + 0.35, 0], [Q.ROAR - 0.5, 1], [Q.ROAR + 0.1, 1], [Q.ROAR + 0.12, 0]],
    brV: [[Q.ROAR - 0.16, 0], [Q.ROAR + 0.04, 1, 'i'], [Q.FLAMME + 0.02, 1], [Q.FLAMME + 0.04, 0]],
    brT: [[Q.FLAMME - 0.2, 0], [Q.FLAMME - 0.02, 1, 'i'], [Q.FLAMME + 2.3, 1], [Q.FLAMME + 2.32, 0]],
    brD: [[Q.FLAMME + 0.9, 0], [Q.FLAMME + 2.2, 1], [Q.STEG[0] - 1.5, 1], [Q.STEG[0] - 0.5, 0]],
    grB: [[Q.GREP - 0.1, 0], [Q.GREP + 1.15, 1], [Q.NEVE - 0.3, 1], [Q.NEVE - 0.28, 0]],
    grF: [[Q.NEVE - 0.62, 0], [Q.NEVE - 0.36, 1, 'i'], [Q.LEN + 9, 1]],
    nev: [[Q.NEVE - 0.2, 0], [Q.NEVE + 0.0, 1, 'i'], [Q.LEN + 9, 1]] } })); })();
  const GANG = (() => { let g = null; return () => g || (g = FX.gang({ start: [[WIDE, 0, FZ0], [-WIDE, 0, FZ0]], steg: FOTSPOR, tung: 1, dypp: 1.05 * KS, dyppT: 1.0, rull: 0 })); })();
  /* Fotens bane (min egen, i stedet for FX.gang sin): foten slipper bakken mykt (farten starter i null, ingen rykk), bæres høyt og fram, og settes ned tungt og
     flatt: den siste meteren faller den som en masse, så nedslaget er et slag. Kroppens dypp og vekten henter jeg fortsatt fra FX.gang. */
  const PER = [0, 1].map(i => [{ t: -1e9, p: [i ? -WIDE : WIDE, 0, FZ0] }].concat(FOTSPOR.filter(f => f.fot === i)));
  const fotBane = (i, t) => { const l = PER[i]; let k = 0; while (k + 1 < l.length && l[k + 1].t <= t) k++; const nx = l[k + 1]; if (!nx || t < nx.t - nx.sving) return { p: l[k].p.slice(), luft: 0 };
    const u = c01((t - (nx.t - nx.sving)) / nx.sving), a = l[k].p, b = nx.p, e = sm5(Math.pow(u, 1.12)), v = u * u * (1.9 - 0.9 * u); return { p: [mix(a[0], b[0], e), mix(a[1], b[1], e) + nx.loft * sin(PI * v), mix(a[2], b[2], e)], luft: u }; };
  /* hofta følger føttene som en tung fjær: fram mellom dem, og over foten som bærer */
  const ROTZ = (() => { let f = null; return () => f || (f = X.follow(t => { const G = GANG(); return 0.5 * (fotBane(0, t + 0.35).p[2] + fotBane(1, t + 0.35).p[2]) - FZ0; }, { f: 0.5, z: 1, t0: Q.STEG[0] - 3 })); })();
  const ROTX = (() => { let f = null; return () => f || (f = X.follow(t => { const G = GANG(), k = G.kropp(t + 0.3); return (0.5 - k.side) * 2 * (t > Q.STEG[0] - 1.6 && t < Q.STEG[4] + 0.6 ? 1 : 0); }, { f: 0.55, z: 1, t0: Q.STEG[0] - 3 })); })();
  /* HENDENE I REISNINGEN (mål i verden). Høyre hånd (til venstre i bildet) bryter opp av jorda ved siden av åsen, strekker seg opp med sprikende fingre, slår ned
     foran og tar tak; venstre kommer opp og tar tak i det den skyver. Begge står fast i bakken mens kroppen løftes (hendene glir ikke), og slipper når armene er strake. */
  const HR0 = [-15.5 * KS, -5, 8 * KS], HR1 = [-18.5 * KS, 13 * KS, 10.5 * KS], HR2 = [-14.5 * KS, 2.0 * KS, 12.5 * KS], HL0 = [15 * KS, -5, 7 * KS], HL2 = [14.5 * KS, 2.0 * KS, 10.5 * KS], SLIPP = [Q.STAAR - 1.9, Q.STAAR - 0.8];
  const NEV = [-5.2 * KS, 13.2 * KS, ZEND + 15.5 * KS];   /* der neven står mot oss i Crush Grip */
  const haand = (i, t) => { if (i === 1 && t > Q.NEVE - 0.7) { const w = sm5(seg(t, Q.NEVE - 0.62, Q.NEVE - 0.3)), a = eo(seg(t, Q.NEVE - 0.6, Q.NEVE - 0.12)); return { w, hw: w, p: mix3([-9 * KS, 15 * KS, ZEND + 4], NEV, a), pol: [-1, -0.25, -0.5], fw: [0.22, -0.02, 1], up: [0, 1, 0] }; }
    if (t < Q.HAND - 0.4 || t > SLIPP[1] + 0.05) return null; const ut = 1 - sm5(seg(t, SLIPP[0], SLIPP[1]));
    if (i === 1) { const a = eo(seg(t, Q.HAND - 0.3, Q.HAND + 0.5)), b = ei(seg(t, Q.TAK - 0.4, Q.TAK)), w = sm5(seg(t, Q.HAND - 0.4, Q.HAND - 0.2)) * ut, sv = 1 - b;
      const p = mix3(mix3(HR0, HR1, a), HR2, b); p[0] += 0.5 * KS * sin((t - Q.HAND) * 2.3) * a * sv; p[2] += 0.4 * KS * sin((t - Q.HAND) * 1.7 + 1) * a * sv;
      const fw = mix3([0.12, 1, 0.1], [0.2, -0.42, 0.9], sm5(seg(t, Q.TAK - 0.55, Q.TAK - 0.03))), up = mix3([0.5, 0, -1], [0, 1, 0.45], sm5(seg(t, Q.TAK - 0.55, Q.TAK - 0.03)));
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
    if (gait) { const ph = sx; P.hx += 0.95 * ph; P.bank += 2.4 * ph; P.tw += 3.2 * ph; P.aL[1] += 4.5 * ph; P.aR[1] -= 4.5 * ph; P.aL[0] -= 1.6 * ph; P.aR[0] += 1.6 * ph; const dp = c01(-kp.dypp / (1.05 * KS)), dpL = c01(-G.kropp(t - 0.22).dypp / (1.05 * KS)); P.lean += 2.2 * dp; P.sp[1] += 1.4 * dpL; P.shr = [P.shr[0] - 3 * dp, P.shr[1] - 3 * dp];
      /* hendene lever: håndleddet gir etter og fingrene spriker litt i hvert nedslag, og faller til ro etterpå (litt etter kroppen) */
      P.aL[4] += 7 * dpL - 3 * ph; P.aR[4] += 7 * dpL + 3 * ph; P.aL[5] -= 9 * dpL; P.aR[5] -= 9 * dpL; P.aL[3] += 4 * dpL; P.aR[3] += 4 * dpL; }
    const Gm = { at: [HOME[0], HOME[2] + zr], psi: 0, dy: kp.dypp, fot: [[f0.p[0], f0.p[1] + sole, f0.p[2]], [f1.p[0], f1.p[1] + sole, f1.p[2]]], rull: [0, 0], arm: W.RGW ? null : [haand(0, t), haand(1, t)] };
    if (W.RGP) W.RGP(P, Gm, t); return { P, G: Gm, kp, f0, f1 }; };

  /* ================= STEDET ================= En dal i blått daggry: en eng med ung gran, tett granskog rundt, dalsider og fjell, og sola bak fjellet i øst (−Z).
     Kjempen står i origo og vender mot +Z, der vi står på en ruintrapp. 1 enhet = 1 m. Alt stedet tegner, deler lyset og lufta under (WU): himmelens lys ovenfra, sola
     (når den kommer), lyset fra prikkene, og en dis som er tettest nede i dalen og lyser varmt mot sola (ikke én tåkefarge: det som står mot sola, forsvinner i lys). */
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const SUN = nrm([0.2, 0.275, -1]);   /* sola: 15° over horisonten, litt til høyre bak den */
  const WCH = `uniform vec3 uSunD, uSunL, uAmb, uAmbG, uFgC, uFgW, uSunC, uGemC; uniform vec4 uAtm, uGem, uSk; uniform float uWt;
vec3 fogCol(vec3 v){ float s = max(dot(v, uSunD), 0.); return mix(uFgC, uFgW, pow(s, 2.5) * uAtm.z) + uSunC * pow(s, 20.) * uAtm.z * .5; }
float fogAmt(vec3 w){ vec3 r = w - cameraPosition; float d = length(r), hm = max(.5 * (w.y + cameraPosition.y), 0.); return 1. - exp(-d * uAtm.x * (exp(-hm / uAtm.y) + uAtm.w * exp(-hm / 5.))); }
vec3 atmo(vec3 col, vec3 w){ return mix(col, fogCol(normalize(w - cameraPosition)), fogAmt(w)); }
vec3 wlit(vec3 N, vec3 w, float sh){ vec3 L = mix(uAmbG, uAmb, N.y * .5 + .5) + uSunL * max(dot(N, uSunD), 0.) * sh; vec3 d = uGem.xyz - w; float dl = length(d);
  L += uGemC * (max(dot(N, d / max(dl, .01)), 0.) * .7 + .3) / (1. + dl * dl / (uGem.w * uGem.w)); return L; }
`;
  /* himmelen: natt som går mot dag (uSk.x), skyer i bånd som åpner seg rundt sola (uSk.y), stjerner som blekner (uSk.z), og tre fjellrygger */
  const SKYF = `varying vec3 vW;
${CO}
${WCH}
float ridge(float az, float f, float sd){ return fbm(vec2(az * f + sd, sd * 1.7)) + .5 * abs(fbm(vec2(az * f * 2.3 + sd * 3., 2.)) - .5); }
void main(){ vec3 d = normalize(vW - cameraPosition); float el = d.y, az = atan(d.x, -d.z), s = max(dot(d, uSunD), 0.), day = uSk.x;
  vec3 zen = mix(vec3(.008, .016, .04) * (1. + 2.2 * uSk.w), vec3(.035, .075, .16), day), hor = mix(vec3(.075, .125, .175) * (1. + 1.5 * uSk.w), vec3(.22, .25, .27), day), col = mix(hor, zen, pow(clamp(el, 0., 1.), .42));
  col += mix(vec3(.1, .18, .24) * (1. + 1.3 * uSk.w), uSunC * .9, day) * (pow(s, mix(3., 6., day)) * mix(.4, .42, day) + pow(s, 40.) * .6 * day);   /* det kalde båndet i øst før sola, og gløden rundt den */
  { vec2 g = vec2(az * 220., el * 220.), ci = floor(g), cf = fract(g) - .5; float h = h21(ci), st = step(.993, h) * (1. - smoothstep(.02, .17, length(cf + (h22(ci) - .5) * .5))); col += vec3(.6, .7, .9) * st * uSk.z * smoothstep(.1, .35, el) * (.5 + .5 * sin(uWt * 1.5 + h * 60.)); }
  vec2 q = d.xz / (el + .16); float c1 = fbm(q * .8 + vec2(uWt * .012, 0.)), c2 = fbm(q * 2.1 + c1 * 1.6 - vec2(0., uWt * .008)), cl = c1 * .68 + c2 * .32;
  float cov = smoothstep(.4, .68, cl) * smoothstep(-.01, .1, el) * (1. - smoothstep(.45, .85, el)), ang = acos(clamp(dot(d, uSunD), -1., 1.));
  cov *= 1. - uSk.y * exp(-pow(ang / (.2 + .55 * uSk.y), 2.));
  vec3 cc = mix(vec3(.022, .033, .055), vec3(.075, .1, .135), c2) * (1. + 1.5 * day + 1.6 * uSk.w); cc += uSunC * (pow(s, 4.) * .55 + .08) * day * (1.15 - cl);   /* skyene: mørke buker, lys i kanten mot sola */
  col = mix(col, cc, cov * .9);
  col += vec3(1., .86, .62) * smoothstep(.99972, .99986, dot(d, uSunD)) * uSk.y * uSk.y * (1. - cov) * 2.6;   /* solskiva */
  /* fjellene: tre rygger bak hverandre, lysere jo lenger unna (luft imellom), med et tynt lys i kammen mot sola */
  for (int i = 0; i < 3; i++) { float fi = float(i), e0 = (.115 - .033 * fi) * (.55 + .9 * ridge(az, 1.6 + fi * 1.1, 3. + fi * 7.)) - .012 * fi; 
    float m = smoothstep(e0 + .003, e0 - .003, el); vec3 rc = mix(fogCol(d), vec3(.012, .02, .028) * (1. + .6 * day), .34 + .26 * fi);
    rc += uSunC * day * .5 * smoothstep(e0 - .012, e0, el) * pow(s, 6.); col = mix(col, rc, m); }
  col = mix(col, fogCol(d), smoothstep(.05, -.03, el));
  gl_FragColor = vec4(col, 1.); }`;
  /* bakken: eng med mose og jord, hull og rotvelt der den lå, fotspor som presser jorda ned, striper av sol mellom trærnes skygger, og skyggen av kjempen */
  const GNDF = `varying vec3 vW; uniform vec4 uFp[8], uHole, uShd; uniform vec3 uShd2;
${CO}
${WCH}
void main(){ vec2 w = vW.xz; float dc = length(cameraPosition - vW), n1 = fbm(w * .045), n2 = fbm(w * .31 + 5.), n3 = vn(w * 2.3) * (1. - smoothstep(20., 60., dc)), n4 = vn(w * 9.) * (1. - smoothstep(6., 22., dc));
  vec3 grass = mix(vec3(.03, .055, .036), vec3(.062, .1, .05), n2), earth = vec3(.05, .042, .034) * (.55 + .7 * n3), moss = vec3(.04, .085, .04);
  vec3 alb = mix(earth, grass, smoothstep(.36, .6, n1 * .55 + n2 * .45)); alb = mix(alb, moss, smoothstep(.55, .75, fbm(w * .12 + 20.)) * .7); alb *= .78 + .3 * n3 + .2 * n4;
  vec3 N = normalize(vec3((n2 - .5) * .9 + (n3 - .5) * .5, 1., (fbm(w * .31 + 11.) - .5) * .9 + (n4 - .5) * .4));
  /* hullet der den lå: rå jord i klumper, mørkest innerst */
  { float d = length(w - uHole.xy), k = (1. - smoothstep(uHole.z * .72, uHole.z * (1.05 + .25 * (n2 - .5)), d)) * uHole.w; vec3 v = voro(w * .55 + n2 * 2.); float cl = smoothstep(.04, .2, v.y - v.x);
    alb = mix(alb, vec3(.04, .031, .024) * (.45 + .75 * cl) * (.6 + .5 * v.z), k); N = normalize(mix(N, vec3((v.z - .5) * 1.4, 1., (n3 - .5) * 1.4), k * .8)); }
  /* fotsporene: en flate presset ned, mørk kant mot sola, sprekker utover */
  for (int i = 0; i < 8; i++) { vec4 f = uFp[i]; if (f.w <= 0.) continue; vec2 dv = w - f.xy; float d = length(dv) / f.z, ins = 1. - smoothstep(.82, 1.02 + .12 * (n2 - .5), d);
    vec3 v = voro(w * .3 + 3.); float ck = (1. - smoothstep(.02, .07, v.y - v.x)) * (1. - smoothstep(1., 2.6, d)) * smoothstep(.9, 1.1, d);
    alb = mix(alb, vec3(.036, .029, .023) * (.7 + .5 * n3), ins * f.w * .9); alb *= 1. - .6 * ck * f.w; float rimk = smoothstep(.75, 1., d) * (1. - smoothstep(1., 1.3, d)) * f.w; N = normalize(N + vec3(dv.x, 0., dv.y) / max(length(dv), .01) * rimk * 1.2); }
  /* sola: striper av lys mellom trærnes lange skygger, og skyggen av kjempen (kroppen, og armene når de løftes) */
  vec2 sd = normalize(uSunD.xz), pr = vec2(-sd.y, sd.x); float ac = dot(w, pr), al = dot(w, sd), st = smoothstep(.38, .62, fbm(vec2(ac * .2, al * .018) + 3.)) * (.55 + .45 * smoothstep(.3, .6, fbm(vec2(ac * .55, al * .05))));
  float sh = st; { vec2 g = w - uShd.xy; float sA = -dot(g, sd), a = dot(g, pr), tn = uSunD.y / max(length(uSunD.xz), 1e-3), h = sA * tn, pen = .6 + sA * .035;
    float bw = uShd.z * (h < uShd2.x ? .92 : 1.) * (1. - smoothstep(uShd2.y * .82, uShd2.y, h)), body = (1. - smoothstep(bw - pen, bw + pen, abs(a))) * step(0., sA) * step(h, uShd2.y);
    float arm = (1. - smoothstep(uShd.w - pen, uShd.w + pen, abs(a))) * (1. - smoothstep(1.6 + pen * .5, 2.6 + pen, abs(h - uShd2.z))) * step(0., sA); sh *= 1. - max(body, arm) * .92; }
  vec3 col = alb * wlit(N, vW, sh);
  col += uSunL * pow(max(dot(reflect(normalize(vW - cameraPosition), N), uSunD), 0.), 18.) * .05 * sh * (.3 + n4);   /* dugg som blinker mot sola */
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* dalsidene: skog som mønster (tretopper i rader oppover lia), berg øverst */
  const HILLF = `varying vec3 vW, vN;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN); float az = atan(vW.x, -vW.z), rr = length(vW.xz); vec2 q = vec2(az * rr * .09, vW.y * .16 + rr * .03);
  float t1 = vn(q * vec2(1., .55)), t2 = vn(q * 2.7 + 7.), saw = fract(q.y * 1.1 + t1 * 2.), tree = smoothstep(.0, .5, saw) * (.6 + .4 * t2);
  vec3 alb = mix(vec3(.012, .026, .02), vec3(.04, .075, .05), tree * t1); alb = mix(alb, vec3(.07, .07, .075), smoothstep(.55, .8, fbm(q * .12) + vW.y * .003 - .1) * .6);
  vec3 col = alb * wlit(normalize(N + vec3(0., .4, 0.) * (t2 - .5)), vW, 1.); gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* granene: én form, mange trær. Hvert tre svaier i vinden, bøyer seg når en ring (brølet, et steg) går over det, og kan knekke eller veltes (aJ: når, hvilken vei, hvor
     høyt oppe bruddet er). Alt regnes i hjørneskyggeren fra tiden. */
  const TREV = `attribute vec4 aI, aJ; attribute vec2 aV; varying vec3 vW, vN; varying vec4 vK; uniform vec4 uEv[8], uEvR[8]; uniform float uWt, uWind, uTime;
vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rAx(vec3 v, vec3 ax, float a){ float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); }
void main(){ float h = aI.z, y01 = position.y; vec3 p = rY(position * h, aI.w), n = rY(normal, aI.w), base = vec3(aI.x, aJ.w < -.5 ? -aJ.w - 1. : 0., aI.y);
  float ph = uWt * (.5 + .25 * aJ.x) + base.x * .045 + base.z * .037; vec2 bend = vec2(sin(ph) + .45 * sin(ph * 2.3 + 1.), cos(ph * .8 + 2.)) * .014 * uWind;
  for (int i = 0; i < 8; i++) { vec4 e = uEv[i]; if (e.w <= 0.) continue; vec2 dv = base.xz - e.xy; float d = length(dv), RR = uEvR[i].x, tf = uEvR[i].y; if (d > RR * .985) continue;
    float ta = uTime - e.z + tf * log(1. - d / RR); if (ta > 0.) bend += dv / max(d, 1.) * e.w * (1. - .75 * d / RR) * (1. - exp(-ta * 7.)) * exp(-ta * uEvR[i].z) * cos(ta * uEvR[i].w + .3 * aJ.x); }
  float y2 = y01 * y01; p.xz += bend * y2 * h; p.y -= dot(bend, bend) * y2 * h * .5;
  float tau = uTime - aJ.y; if (tau > 0.) { float br = max(aJ.w, 0.), T = 1.5 + .11 * h, u = tau / T, ang = u < 1. ? 1.47 * u * u : 1.47 - .09 * exp(-3.5 * (u - 1.)) * abs(sin(7. * (u - 1.)));
    if (aJ.w > 1.5) { ang = min(ang, (aJ.w - 2.) * 1.5); br = 0.; }   /* bare lagt på skrå */
    vec3 ax = vec3(cos(aJ.z), 0., sin(aJ.z)), pv = vec3(0., br * h, 0.); if (y01 > br - .001) { p = pv + rAx(p - pv, ax, ang); n = rAx(n, ax, ang); } }
  vec3 w = base + p; vW = w; vN = n; vK = vec4(y01, aV.x, aJ.x, aV.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TREF = `varying vec3 vW, vN; varying vec4 vK;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (!gl_FrontFacing) N = -N; float tip = vK.y, n = vn(vW.xz * 1.9 + vW.y * 2.7 + vK.z * 30.);
  vec3 alb = vK.w > .5 ? vec3(.045, .034, .026) : mix(vec3(.012, .028, .022), vec3(.04, .085, .052), tip * (.55 + .45 * n)) * (.75 + .5 * vK.z);
  float back = pow(max(dot(-V, uSunD), 0.), 5.) * tip;
  vec3 col = alb * wlit(N, vW, .8) + uSunL * vec3(.16, .2, .06) * back * (.4 + .6 * n) * .22;   /* lyset gjennom nålene mot sola */
  col += fogCol(-V) * pow(1. - abs(dot(N, V)), 2.2) * tip * (.25 + .5 * n) * (.3 + .9 * uSk.w);   /* himmelens lys i kanten av greinene */
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* ruinene: stein med mose oppå og på nordsida, og (søylene) et mønster av prikker hugget inn, som lyser når søylen svarer */
  const STOF = `varying vec3 vW, vN, vO; uniform vec3 uDot[7]; uniform vec4 uDk; uniform vec3 uDc;
${CO}
${WCH}
void main(){ vec3 N = normalize(vN), an = abs(N); vec2 sp = an.y > .6 ? vW.xz : an.x > an.z ? vW.zy : vW.xy; float n1 = fbm(sp * .7), n2 = vn(sp * 4.3), n3 = vn(sp * 13.);
  vec2 b = sp / vec2(1.9, .95); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); float mort = smoothstep(0., .07, min(min(f.x, 1. - f.x) * 2., min(f.y, 1. - f.y))) ;
  vec3 alb = vec3(.085, .09, .092) * (.6 + .6 * n1) * (.8 + .3 * n2) * (.55 + .45 * mix(1., mort, step(an.y, .6))) * (.9 + .2 * n3);
  float ms = smoothstep(.45, .7, N.y * .6 + n1 * .7 + (1. - smoothstep(0., 4., vW.y)) * .3); alb = mix(alb, vec3(.035, .075, .035) * (.6 + .7 * n2), ms * .85);
  vec3 col = alb * wlit(N, vW, 1.);
  if (uDk.w > 0.) { float a = atan(vO.x, vO.z), tot = 0., cut = 0.; for (int k = 0; k < 2; k++) { float aa = a - uDk.y - float(k) * 3.14159; aa = atan(sin(aa), cos(aa)); vec2 q = vec2(aa * uDk.w, vO.y - uDk.z);
      for (int i = 0; i < 7; i++) { vec3 dt = uDot[i]; if (dt.z < .5) continue; float d = length(q - dt.xy * uDk.w * .31); cut = max(cut, 1. - smoothstep(.2, .26, d / uDk.w * 3.2)); tot += exp(-d * d / (uDk.w * uDk.w * .02)); } }
    col = mix(col, vec3(.004, .005, .006), cut * (1. - min(uDk.x, 1.))); col += uDc * (cut * 1.6 + tot * .16) * uDk.x; }
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  /* en gran: seks skjørt av greiner som henger, og en stamme. aV = (hvor langt ute på greina, 1 for stammen) */
  const spruce = T => { const pos = [], nor = [], av = [], idx = [], NS = 7, tiers = 6; let vi = 0;
    const ring = (y, r, tip, trunk) => { for (let i = 0; i <= NS; i++) { const a = i / NS * TAU; pos.push(cos(a) * r, y, sin(a) * r); nor.push(cos(a), 0.45, sin(a)); av.push(tip, trunk); } return (vi += NS + 1) - NS - 1; };
    const band = (a, b) => { for (let i = 0; i < NS; i++) idx.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); };
    band(ring(0, 0.022, 0, 1), ring(0.34, 0.012, 0, 1));
    for (let k = 0; k < tiers; k++) { const u = k / tiers, y0 = 0.14 + 0.8 * u, r0 = 0.235 * (1 - u * 0.86) + 0.012, y1 = y0 + 0.86 / tiers * 1.75, a = ring(y0 - 0.035 * (1 - u), r0, 1, 0), b = ring(y0 + 0.03, r0 * 0.62, 0.45, 0), c = ring(min(1, y1), r0 * 0.1, 0, 0); band(a, b); band(b, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('aV', new T.BufferAttribute(new Float32Array(av), 2)); g.setIndex(idx); return g; };
  /* Prikkmønstrene til de tre (punktskrift, som i den gamle filmen: raidf.js REGD): Regirock, Regice, Registeel */
  const REGD = [[[-2, 0], [-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1], [2, 0]], [[-1.5, 1], [-0.5, 1], [0.5, 1], [1.5, 1], [0, 0], [-1, -1], [1, -1]], [[0, 1.3], [-1.2, 0.5], [1.2, 0.5], [0, 0], [-1.2, -0.8], [1.2, -0.8], [0, -1.5]]];
  const PIL = [{ p: [-33 * KS, 0, 15 * KS], h: 15, r: 2.3, c: '#ff5a2a', rot: 0.25 }, { p: [34 * KS, 0, 9 * KS], h: 13.5, r: 2.3, c: '#5ad8ff', rot: -0.2 }, { p: [20 * KS, 0, 41 * KS], h: 11, r: 2.3, c: '#dfe8f0', rot: 0.1 }];
  const TRAPP = [-1.5, 0, 77], EYE = [TRAPP[0], 1.5 + 1.7, TRAPP[2] + 4.2];
  /* siktlinjene: der kameraene står og ser, står det ingen trær i veien de første 36 meterne ([kamera x, z, mål x, z]) */
  const SIKT = [[-7.3, 46, 0, 8], [-41.5, 35, -18, 11], [6.7, 49.5, 0, 6], [-8, 72, -1, 24], [5.5, 70, -3, 32], [EYE[0], EYE[2], 0, 10], [EYE[0] + 3, EYE[2] - 5, 0, 10]];
  const klar = (x, z, h) => { for (const q of SIKT) { const dx = q[2] - q[0], dz = q[3] - q[1], L = Math.hypot(dx, dz), sA = ((x - q[0]) * dx + (z - q[1]) * dz) / L; if (sA < -3 || sA > 40) continue; const d = abs((x - q[0]) * dz - (z - q[1]) * dx) / L; if (d < 3.2 + 0.2 * max(sA, 0) * (h > 6 ? 1 : 0.5)) return false; } return true; };   /* ruintrappa og øyet til den som står der */
  const vnz = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  const fbz = (x, y, s) => 0.5 * vnz(x, y, s) + 0.28 * vnz(x * 2.1 + 3, y * 2.1 + 7, s + 1) + 0.15 * vnz(x * 4.3 + 11, y * 4.3 + 5, s + 2) + 0.07 * vnz(x * 8.7, y * 8.7, s + 3);
  /* trærne: [x, z, høyde, dreining, frø]. Enga rundt åsen har spredt ung gran, skogen rundt er tett og høy. Ingen står i siktlinja fra trappa eller inntil ruinene. */
  const TRAER = (() => { let L = null; return () => { if (L) return L; L = []; const st = 6.4;
    for (let gx = -31; gx <= 31; gx++) for (let gz = -30; gz <= 17; gz++) { const i = gx * 97 + gz * 13 + 5000, x = gx * st + (rnd(i, 1) - 0.5) * st * 0.9, z = gz * st + (rnd(i, 2) - 0.5) * st * 0.9 - 6, r = Math.hypot(x, z), an = Math.atan2(x, z);
      if (r > 196 || aasH(x, z) > 0.3 || (r < 27 * KS && z > -2)) continue; const rc = (41 + 13 * fbz(an * 1.3 + 9, 1.5, 7)) * KS * (z < 4 ? 0.52 + 0.4 * c01((z + 30) / 34) : 1), eng = r < rc, kant = c01((r - rc) / 14);
      if (z > 20 && abs(x - TRAPP[0]) < 7 + (z - 20) * 0.13) continue; if (Math.hypot(x - TRAPP[0], z - TRAPP[2]) < 13) continue; if (PIL.some(q => Math.hypot(x - q.p[0], z - q.p[2]) < 5.5)) continue;
      const keep = eng ? 0.13 : 0.5 + 0.38 * kant; if (rnd(i, 3) > keep) continue;
      const h0 = eng ? 9 : 14; if (!klar(x, z, h0)) continue;
      const h = eng ? 4.2 + 5.6 * rnd(i, 4) * rnd(i, 6) + 1.5 * rnd(i, 7) : (8.5 + 8 * rnd(i, 4)) * (0.75 + 0.3 * kant) + (rnd(i, 6) > 0.9 ? 4 : 0); L.push([x, z, h, rnd(i, 5) * TAU, rnd(i, 8)]); }
    return L; }; })();
  /* ================= ÅSEN ================= Det vi tror er en ås med mose og småskog, er jord og stein som har lagt seg over den i tusen år. Flaten er delt i biter på
     forhånd. Når den reiser seg, løftes bitene med kroppen og vipper utover (uRise), og så slipper de én etter én, faller, lander og blir liggende som urd. Trærne på åsen
     står i hver sin bit og følger den. Fallet går på verdens klokke (uWt), så de første bitene henger i lufta i halv fart og resten kommer i gang med låta. */
  const MZ = 0.5 * KS, MRX = 21 * KS, MRF = 7.2 * KS, MRB = 21 * KS, MH = 17.4 * KS, MTYKK = 2.4;
  /* Åsens form: en naturlig ås, ikke en kuppel. Foten er ujevn, to pukler ligger der skulderkuppene er under mosen (den venstre i bildet høyest), med et søkk
     imellom der hodet er, og ryggen går slakt ut bak mot skogen. Forsiden er bratt: der ligger brystet og prikkene like under mosen. */
  const aasH = (x, z) => { const an = Math.atan2(x, z - MZ), rk = 1 + 0.2 * (fbz(an * 1.1 + 5, 2.2, 27) - 0.5) + (z < MZ ? 0.16 * c01(x / MRX) + 0.08 * c01(-x / MRX) : 0);
      const u = x / (MRX * rk), v = (z - MZ) / ((z > MZ ? MRF : MRB * (1 + 0.22 * c01(x / MRX))) * rk), d = Math.hypot(u, v); if (d >= 1) return 0;
      const pf = Math.pow(1 - d * d * d * d, 0.62), fr = c01(v * 1.4), prof = mix(Math.pow(1 - d * d, 0.8), pf, fr);
      const pukl = 1.0 * Math.exp(-Math.pow((x - 10.4 * KS) / (6.2 * KS), 2)) + 1.3 * Math.exp(-Math.pow((x + 10.2 * KS) / (6.6 * KS), 2)), bak = Math.exp(-Math.pow((z - MZ + 2.5) / (10 * KS), 2));
      return max(0, (MH * 0.98 + 6.6 * KS * pukl * bak) * prof * (0.93 + 0.14 * fbz(x * 0.085 + 3, z * 0.085 + 1, 21)) + ((3.0 * fbz(x * 0.26, z * 0.26, 23) - 1.3) + 1.5 * (fbz(x * 0.7, z * 0.7, 29) - 0.5)) * (1 - d * d)); };
  const CHK = `uniform float uWt, uRise;
vec3 rAx(vec3 v, vec3 ax, float a){ float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); }
void chunk(inout vec3 p, inout vec3 n, vec4 aC, vec4 aM, vec4 aB){ vec3 c = aC.xyz, loc = p - c, o3 = normalize(vec3(c.x, 0., c.z - ${MZ.toFixed(2)}) + vec3(1e-4, 0., 0.)), ax = normalize(cross(vec3(0., 1., 0.), o3));
  float hoy = step(5., aM.y), vp = aM.y - 10. * hoy, tau = uWt - aM.z, r = tau > 0. ? aM.w : uRise, ang = vp * r; vec3 off = vec3(0., aM.x * r, 0.) + o3 * aM.x * r * .22;
  if (tau > 0.) { vec3 v = aB.xyz; float g = 9.81, fl = aC.w * mix(.42, .3, hoy), h0 = max(c.y + off.y - fl, 0.), t1 = (v.y + sqrt(v.y * v.y + 2. * g * h0)) / g;
    if (tau < t1) { off += v * tau; off.y -= .5 * g * tau * tau; ang += aB.w * tau; }
    else { float s = tau - t1; off += v * t1 + vec3(v.x, 0., v.z) * .35 * (1. - exp(-3. * s)); off.y = fl - c.y + abs(sin(min(s * 5., 3.1416))) * exp(-s * 3.) * .5; ang += aB.w * (t1 + .25 * (1. - exp(-3. * s))); ang = mix(ang, floor(ang / 3.14159 - .5 * hoy + .5) * 3.14159 + 1.5708 * hoy, 1. - exp(-4. * s)); } }   /* biten legger seg flatt når den har landet */
  p = c + off + rAx(loc, ax, ang); n = rAx(n, ax, ang); }
`;
  const AASV = `attribute vec4 aC, aM, aB; attribute float aK; varying vec3 vW, vN, vO; varying float vCut, vFast;
${CHK}
void main(){ vec3 p = position, n = normal; chunk(p, n, aC, aM, aB); vW = p; vN = n; vO = position; vCut = aK; vFast = (1. - smoothstep(-.15, .25, uWt - aM.z)) * (1. - .6 * uRise); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const AASF = `varying vec3 vW, vN, vO; varying float vCut, vFast; uniform vec4 uGm[6]; uniform vec3 uGc[6];
${CO}
${WCH}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec2 sp = vO.xz + vO.y * .6; float n0 = fbm(sp * .05 + 3.), n1 = fbm(sp * .16), n2 = vn(sp * 1.3), n3 = vn(sp * 4.7), bratt = 1. - smoothstep(.45, .8, N.y);
  vec3 moss = mix(vec3(.022, .05, .028), vec3(.075, .15, .05), smoothstep(.3, .7, n0 * .6 + n1 * .5)) * (.65 + .6 * n2), lyng = vec3(.05, .06, .03), rock = vec3(.1, .105, .112) * (.55 + .7 * n3), earth = vec3(.05, .04, .03) * (.5 + .8 * n3) * (.7 + .5 * n2);
  vec3 alb = mix(moss, lyng, smoothstep(.55, .75, n2) * .5); alb = mix(alb, rock, smoothstep(.5, .72, n1 * .45 + n2 * .35 + bratt * .45) * .85); alb *= 1. - .45 * smoothstep(.62, .8, vn(sp * .8 + 11.));   /* mørke flekker av kratt */
  alb = mix(alb, earth, vCut);
  vec3 col = alb * wlit(normalize(N + vec3(n2 - .5, 0., n3 - .5) * .7), vW, 1.);
  col += fogCol(normalize(vW - cameraPosition)) * pow(1. - max(dot(N, normalize(cameraPosition - vW)), 0.), 3.) * .55 * (1. - vCut);   /* himmelens lys i kanten av åsen */
  /* prikkene lyser gjennom mosen: lyset siver ut i årer der mosen er tynn, med en tett kjerne */
  { float th = vn(vO.xy * 2.4 + 7.) * .6 + vn(vO.xy * 6.5) * .4, vein = smoothstep(.38, .7, th); for (int i = 0; i < 6; i++) { vec4 g = uGm[i]; if (g.w <= 0.) continue; float d = length(vO.xy - g.xy);
      float k = (exp(-d * d / 1.5) * 1.5 + exp(-d * d / 13.) * .5 * vein + exp(-d * d / 60.) * .07) * g.w * (1. - vCut) * smoothstep(-.1, .35, N.z) * vFast; col += uGc[i] * k; } }
  gl_FragColor = vec4(atmo(col, vW), 1.); }`;
  const ATREV = `attribute vec4 aI, aJ, aC, aM, aB; attribute vec2 aV; varying vec3 vW, vN; varying vec4 vK; uniform float uWind;
${CHK}
vec3 rY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
void main(){ float h = aI.z, y01 = position.y; vec3 p = rY(position * h, aI.w), n = rY(normal, aI.w); float ph = uWt * (.5 + .25 * aJ.x) + aI.x * .05; p.xz += vec2(sin(ph), cos(ph * .8)) * .014 * uWind * y01 * y01 * h;
  p += vec3(aI.x, aJ.y, aI.y); chunk(p, n, aC, aM, aB); vW = p; vN = n; vK = vec4(y01, aV.x, aJ.x, aV.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  /* bitene: [senter, radius, løft, vipp, slipp (filmens tid), fart, spinn] og flatens ruter per bit */
  const AAS = (() => { let A = null; return () => { if (A) return A; const NX = 54, NZ = 46, x0 = -MRX * 1.3, z0 = MZ - MRB * 1.45, dx = 2.6 * MRX / NX, dz = (MRB * 1.45 + MRF * 1.2) / NZ, NS = 50, seeds = [];
    for (let i = 0; i < NS; i++) { const a = rnd(i, 101) * TAU, r = Math.sqrt(rnd(i, 102)) * 0.97; seeds.push([cos(a) * r * MRX * 1.1, MZ + sin(a) * r * (sin(a) > 0 ? MRF : MRB * 1.2)]); }
    const cell = (x, z) => { let b = 0, bd = 1e9; for (let k = 0; k < NS; k++) { const d = (x - seeds[k][0]) * (x - seeds[k][0]) + (z - seeds[k][1]) * (z - seeds[k][1]) * 1.5; if (d < bd) { bd = d; b = k; } } return b; };
    const H = (i, j) => aasH(x0 + i * dx, z0 + j * dz), own = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const hm = max(H(i, j), H(i + 1, j), H(i, j + 1), H(i + 1, j + 1)); own.push(hm < 0.25 ? -1 : cell(x0 + (i + 0.5) * dx, z0 + (j + 0.5) * dz)); }
    const ch = Array.from({ length: NS }, () => ({ n: 0, c: [0, 0, 0], r: 0, q: [] })); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = own[j * NX + i]; if (k < 0) continue; const c = ch[k], x = x0 + (i + 0.5) * dx, z = z0 + (j + 0.5) * dz, y = aasH(x, z); c.n++; c.c[0] += x; c.c[1] += y; c.c[2] += z; c.q.push([i, j]); c.y0 = min(c.y0 == null ? 1e9 : c.y0, y); c.y1 = max(c.y1 || 0, y); }
    for (const c of ch) { if (!c.n) continue; c.c = c.c.map(v => v / c.n); c.c[1] = max(0.4, c.c[1] - MTYKK * 0.5); for (const [i, j] of c.q) c.r = max(c.r, Math.hypot(x0 + (i + 0.5) * dx - c.c[0], z0 + (j + 0.5) * dz - c.c[2]) + dx * 0.6); }
    A = { NX, NZ, x0, z0, dx, dz, own, ch, H }; return A; }; })();
  const riseAt = t => c01((unflat(FILM().chan(t)).hy + 9.1) / 8.2);   /* hvor langt kroppen har reist seg (0–1) */
  const aasPar = (c, k) => { const hf = c01(c.c[1] / (MH * 0.9)), ox = c.c[0], oz = c.c[2] - MZ, ol = Math.hypot(ox, oz) || 1, o = [ox / ol, oz / ol], front = c01(oz / MRF), nearH = Math.hypot(c.c[0] - HR0[0], c.c[2] - HR0[2]) < 9.5 * KS && c.c[1] < 9 * KS;
    const loft = 11.2 * KS * Math.pow(hf, 1.6), vipp = 0.22 + 0.5 * (1 - hf) + 0.2 * rnd(k, 111);
    const slipp = nearH ? Q.HAND - 0.12 + 0.2 * rnd(k, 112) : Q.OPP + 0.3 + (Q.STAAR - Q.OPP - 0.2) * (0.12 + 0.88 * Math.pow(hf, 0.85)) * (0.82 + 0.2 * rnd(k, 113)) - 0.5 * front * (1 - hf);
    const sp = nearH ? 7 + 5 * rnd(k, 114) : 2.5 + 6 * rnd(k, 114) * (1 - 0.5 * hf), up = nearH ? 7 + 6 * rnd(k, 115) : 0.5 + 3 * rnd(k, 115), sx = hf > 0.6 ? (c.c[0] >= 0 ? 1 : -1) * 3.5 : 0;
    return { loft, vipp: vipp + (c.y1 - c.y0 > 1.15 * c.r ? 10 : 0), slipp, v: [o[0] * sp + sx + (nearH ? -4 : 0), up, o[1] * sp + (nearH ? 3 : 0)], spin: (0.4 + 1.3 * rnd(k, 116)) * (rnd(k, 117) > 0.25 ? 1 : -0.6) }; };
  const mkAas = (T, S, un, add) => { const A = AAS(), { NX, NZ, x0, z0, dx, dz, own, ch, H } = A, pos = [], nor = [], aC = [], aM = [], aB = [], aK = [], P = (i, j) => [x0 + i * dx, H(i, j), z0 + j * dz];
    const par = ch.map((c, k) => c.n ? aasPar(c, k) : null); S.aasPar = par; S.aasCh = ch;
    const nrmAt = (i, j) => { const hx = (H(i + 1, j) - H(i - 1, j)) / (2 * dx), hz = (H(i, j + 1) - H(i, j - 1)) / (2 * dz), l = Math.hypot(hx, 1, hz); return [-hx / l, 1 / l, -hz / l]; };
    const put = (p, n, k, cut) => { const c = ch[k], q = par[k]; pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); aC.push(c.c[0], c.c[1], c.c[2], c.r); aM.push(q.loft, q.vipp, wt(q.slipp), riseAt(q.slipp)); aB.push(q.v[0], q.v[1], q.v[2], q.spin); aK.push(cut); };
    const tri = (a, b, c, na, nb, nc, k, cut) => { put(a, na, k, cut); put(b, nb, k, cut); put(c, nc, k, cut); }, low = p => [p[0], max(-0.5, p[1] - MTYKK - 1.2 * rnd(Math.round(p[0] * 7 + p[2] * 13), 120)), p[2]];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = own[j * NX + i]; if (k < 0) continue; const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1), na = nrmAt(i, j), nb = nrmAt(i + 1, j), nc = nrmAt(i, j + 1), nd = nrmAt(i + 1, j + 1), dn = [0, -1, 0];
      tri(a, c, b, na, nc, nb, k, 0); tri(b, c, d, nb, nc, nd, k, 0); tri(low(a), low(b), low(c), dn, dn, dn, k, 1); tri(low(b), low(d), low(c), dn, dn, dn, k, 1);
      const wall = (p, q, n, ii, jj) => { const o = ii < 0 || jj < 0 || ii >= NX || jj >= NZ ? -1 : own[jj * NX + ii]; if (o === k) return; tri(p, q, low(p), n, n, n, k, 1); tri(q, low(q), low(p), n, n, n, k, 1); };
      wall(a, b, [0, 0, -1], i, j - 1); wall(d, c, [0, 0, 1], i, j + 1); wall(c, a, [-1, 0, 0], i - 1, j); wall(b, d, [1, 0, 0], i + 1, j); }
    const g = new T.BufferGeometry(), fa = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', fa(pos, 3)); g.setAttribute('normal', fa(nor, 3)); g.setAttribute('aC', fa(aC, 4)); g.setAttribute('aM', fa(aM, 4)); g.setAttribute('aB', fa(aB, 4)); g.setAttribute('aK', fa(aK, 1));
    S.MU = un({ uRise: K.uv(0), uGm: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uGc: { value: GEMC.map(c => new T.Vector3(c[0], c[1], c[2])) } }); S.aas = add(new T.Mesh(g, K.shader(AASV, AASF, S.MU, { side: T.DoubleSide })));
    /* småskogen på åsen: hvert tre står i biten sin */
    { const L = []; for (let i = 0; i < 520 && L.length < 86; i++) { const x = (rnd(i, 131) * 2 - 1) * MRX * 1.15, z = MZ + (rnd(i, 132) * 2 - 1.25) * MRB * 0.72, y = aasH(x, z), gi = floor((x - x0) / dx), gj = floor((z - z0) / dz), k = gi >= 0 && gj >= 0 && gi < NX && gj < NZ ? own[gj * NX + gi] : -1;
        if (k < 0 || y < 2.5 || (z > MZ + 1 && abs(x) < 12 * KS && y < 17 * KS) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.9)) continue; L.push([x, z, 3 + 5.2 * rnd(i, 133) * rnd(i, 135) + 1.6 * rnd(i, 136) + (z < MZ - 6 ? 1.5 : 0), rnd(i, 134) * TAU, rnd(i, 137), y - 0.3, k]); }
      const n = L.length, g0 = spruce(T), g2 = new T.InstancedBufferGeometry(); g2.setAttribute('position', g0.attributes.position); g2.setAttribute('normal', g0.attributes.normal); g2.setAttribute('aV', g0.attributes.aV); g2.setIndex(g0.index);
      const I = new Float32Array(n * 4), J = new Float32Array(n * 4), C4 = new Float32Array(n * 4), M4 = new Float32Array(n * 4), B4 = new Float32Array(n * 4);
      L.forEach((q, i) => { const c = ch[q[6]], pr = par[q[6]]; I.set([q[0], q[1], q[2], q[3]], i * 4); J.set([q[4], q[5], 0, 0], i * 4); C4.set([c.c[0], c.c[1], c.c[2], c.r], i * 4); M4.set([pr.loft, pr.vipp, wt(pr.slipp), riseAt(pr.slipp)], i * 4); B4.set([pr.v[0], pr.v[1], pr.v[2], pr.spin], i * 4); });
      for (const [nm, arr] of [['aI', I], ['aJ', J], ['aC', C4], ['aM', M4], ['aB', B4]]) g2.setAttribute(nm, new T.InstancedBufferAttribute(arr, 4)); g2.instanceCount = n;
      S.MTU = un({ uRise: S.MU.uRise, uWind: K.uv(1) }); S.aasM = add(new T.Mesh(g2, K.shader(ATREV, TREF, S.MTU, { side: T.DoubleSide }))); S.aasTre = L; } };
  /* prikkene: [ben, plass i benets eget rom, farge], målt i modellen (pm0486: de to nederste følger Spine1, de midterste Spine2, de øverste Spine3). Rekkefølgen er
     den de tennes i: nedenfra og opp, høyre og venstre annenhver. */
  const GEMS = [['Spine1', [-43.23, 13.76, 59.36]], ['Spine1', [43.23, 13.76, 59.36]], ['Spine2', [-48.25, 15.2, 61.77]], ['Spine2', [48.25, 15.2, 61.77]], ['Spine3', [13.42, 51.97, 61.24]], ['Spine3', [13.42, -51.97, 61.24]]];
  const GEMC = [[0.82, 0.9, 1.0], [0.82, 0.9, 1.0], [0.2, 0.95, 1.0], [0.2, 0.95, 1.0], [1.0, 0.24, 0.12], [1.0, 0.24, 0.12]];
  /* Fuglene: de sitter i trærne og letter når noe skjer (prikkene som pulserer, hånda, brølet). Hver er to vinger som slår, og banen er en ren funksjon av verdens tid. */
  const FUGV = `attribute vec4 aP, aD; varying vec3 vW; uniform float uWt;
void main(){ float tau = uWt - aP.w, sd = aD.w, on = step(0., tau); vec2 dir = normalize(aD.xy); float sp = aD.z, up = 4.5 + 5. * fract(sd * 7.3);
  vec3 c = aP.xyz + vec3(dir.x, 0., dir.y) * sp * (tau + .6 * (exp(-tau * 1.6) - 1.)) + vec3(0., up * (1. - exp(-tau * .55)) + .6 * sin(tau * 1.3 + sd * 20.), 0.) + vec3(-dir.y, 0., dir.x) * sin(tau * .7 + sd * 30.) * 2.2;
  float fl = sin(tau * (9. + 4. * fract(sd * 3.1)) + sd * 40.), sz = (.5 + .35 * fract(sd * 5.7)) * on; vec3 side = vec3(-dir.y, 0., dir.x), fw = vec3(dir.x, 0., dir.y);
  vec3 p = c + fw * position.z * sz + side * position.x * sz + vec3(0., abs(position.x) * fl * .75 * sz, 0.); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FUGF = `varying vec3 vW;
${CO}
${WCH}
void main(){ gl_FragColor = vec4(atmo(vec3(.012, .014, .018), vW), 1.); }`;
  const mkFugl = (T, S, un, add) => { const L = [], tre = TRAER(), put = (p, t0, dx, dz, sp, sd) => L.push([p[0], p[1], p[2], wt(t0), dx, dz, sp, sd]);
    (S.aasTre || []).forEach((q, i) => { for (let j = 0; j < 2; j++) { const a = rnd(i * 3 + j, 201) * TAU; put([q[0], q[5] + q[2] * 0.8, q[1]], Q.PULS + 0.05 + 0.5 * rnd(i * 3 + j, 202), sin(a), abs(cos(a)) * 0.8 + 0.2, 5 + 4 * rnd(i * 3 + j, 203), rnd(i * 3 + j, 204)); } });
    tre.forEach((q, i) => { const r = Math.hypot(q[0], q[1]); if (r > 125 || rnd(i, 211) > 0.16) return; const ut = r || 1, tA = Q.FLAMME - 2.3 * Math.log(max(0.02, 1 - r / 125)) - 0.15;
      put([q[0], q[2] * 0.85, q[1]], min(tA, Q.FLAMME + 5) + 0.4 * rnd(i, 212), q[0] / ut + (rnd(i, 213) - 0.5) * 0.8, q[1] / ut + (rnd(i, 214) - 0.5) * 0.8, 7 + 6 * rnd(i, 215), rnd(i, 216)); });
    tre.forEach((q, i) => { const d = Math.hypot(q[0] - HR0[0], q[1] - HR0[2]); if (d > 60 || rnd(i, 221) > 0.3) return; put([q[0], q[2] * 0.85, q[1]], Q.HAND + 0.1 + d / 90 + 0.3 * rnd(i, 222), (q[0] - HR0[0]) / d, (q[1] - HR0[2]) / d, 6 + 5 * rnd(i, 223), rnd(i, 224)); });
    const n = L.length, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.35, 0, 0, -0.3, 1, 0, -0.05, -1, 0, -0.05]), 3)); g.setIndex([0, 1, 2, 0, 3, 1]);
    const A = new Float32Array(n * 4), D = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); D.set(q.slice(4, 8), i * 4); }); g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(D, 4)); g.instanceCount = n;
    S.fugl = add(new T.Mesh(g, K.shader(FUGV, FUGF, un({}), { side: T.DoubleSide }))); S.nFugl = n; };
  /* Trærne som knekker: der en fot settes ned, knekkes de som står under den (lavt brudd, ut til sidene), og de som står like ved, legges på skrå. Holtet av ung gran
     midt i enga står i veien for stegene. [når, vinkel, brudd] per tre; brudd > 2 = bare lagt på skrå (brudd − 2 = hvor mye). */
  const HOLT = (() => { const L = []; for (let i = 0; i < 46; i++) { const x = (rnd(i, 41) - 0.5) * 34 * KS, z = (7 + 39 * rnd(i, 42)) * KS; if (Math.hypot(x, z) < 26 * KS && z < 15 * KS) continue; const h = abs(x) < 11 * KS ? 3.4 + 2.6 * rnd(i, 43) : 4.6 + 4.6 * rnd(i, 43); if (!klar(x, z, h + 3)) continue; L.push([x, z, h, rnd(i, 44) * TAU, rnd(i, 45)]); } return L; })();
  const FOTR = 3.6 * KS;
  const fall = (x, z, i) => { let best = [1e9, 0, 0];
    for (const f of FOTSPOR) { const dx = x - f.p[0], dz = z - f.p[2], d = Math.hypot(dx, dz), an = Math.atan2(dx, -dz);   /* aksen: tverrs på retningen bort fra foten */
      if (d < FOTR * 1.15) { if (f.t < best[0]) best = [f.t - 0.12 + 0.1 * rnd(i, 51), Math.atan2(dz, -dx) + (rnd(i, 52) - 0.5) * 0.5, 0.05 + 0.16 * rnd(i, 53)]; }
      else if (d < FOTR * 2.3 && best[0] > 1e8) best = [f.t + 0.05 + 0.25 * rnd(i, 54), Math.atan2(dz, -dx) + (rnd(i, 55) - 0.5) * 0.4, 2 + (0.12 + 0.3 * rnd(i, 56)) * (1 - (d - FOTR) / (FOTR * 1.4))]; }
    return best; };

  const place = (T, S) => { const V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
    const WU = S.WU = { uSunD: K.uv(V3(SUN[0], SUN[1], SUN[2])), uSunL: K.uv(V3(0, 0, 0)), uAmb: K.uv(V3(0.1, 0.15, 0.24)), uAmbG: K.uv(V3(0.03, 0.04, 0.05)), uFgC: K.uv(V3(0.05, 0.08, 0.1)), uFgW: K.uv(V3(0.8, 0.5, 0.25)), uSunC: K.uv(V3(1, 0.62, 0.3)), uGemC: K.uv(V3(0, 0, 0)),
      uAtm: K.uv(V4(0.0045, 55, 0, 1)), uGem: K.uv(V4(0, 8, 8, 12)), uSk: K.uv(V4(0, 0, 1, 0)), uWt: K.uv(0) }, un = o => Object.assign(o, WU);
    S.sky = add(new T.Mesh(new T.SphereGeometry(1700, 48, 24), K.shader(VSD, SKYF, un({}), { side: T.BackSide, depthWrite: false })), -10);
    S.GU = un({ uFp: { value: Array.from({ length: 8 }, () => V4(0, 0, 1, 0)) }, uHole: K.uv(V4(0, 0, 25 * KS, 0)), uShd: K.uv(V4(0, 0, 7.5 * KS, 0)), uShd2: K.uv(V3(9 * KS, HGT, 20 * KS)) });
    add(new T.Mesh(new T.PlaneGeometry(1700, 1700).rotateX(-PI / 2), K.shader(VSD, GNDF, S.GU)));
    /* dalsidene: en ring som stiger utover, lavest i øst der sola kommer */
    { const NA = 132, NR = 11, pos = [], idx = []; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const az = i / NA * TAU, u = j / NR, r = 188 + 640 * u, e = 1 - 0.62 * Math.exp(-Math.pow(Math.atan2(sin(az), cos(az)) / 0.55, 2));
        const H = (48 + 120 * fbz(cos(az) * 1.7 + 4, sin(az) * 1.7 + 4, 11)) * e, y = H * Math.pow(u, 1.25) * (0.75 + 0.5 * fbz(cos(az) * 5 + 9, sin(az) * 5 + u * 3, 17)) - 1.5; pos.push(sin(az) * r, y, -cos(az) * r); }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); add(new T.Mesh(g, K.shader(VSD, HILLF, un({}), { side: T.DoubleSide }))); }
    /* granene */
    { const L = TRAER().concat(HOLT), n = L.length, g0 = spruce(T), g = new T.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); g.setAttribute('aV', g0.attributes.aV); g.setIndex(g0.index);
      const A = new Float32Array(n * 4), J = new Float32Array(n * 4); L.forEach((q, i) => { const fl = fall(q[0], q[1], i); A.set([q[0], q[1], q[2], q[3]], i * 4); J.set([q[4], fl[0], fl[1], fl[2]], i * 4); });
      g.setAttribute('aI', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aJ', new T.InstancedBufferAttribute(J, 4)); g.instanceCount = n;
      S.TU = un({ uEv: { value: Array.from({ length: 8 }, () => V4(0, 0, 0, 0)) }, uEvR: { value: Array.from({ length: 8 }, () => V4(100, 1, 1, 4)) }, uWind: K.uv(1) }); S.trees = add(new T.Mesh(g, K.shader(TREV, TREF, S.TU, { side: T.DoubleSide }))); S.nTre = n; }
    mkAas(T, S, un, add); mkFugl(T, S, un, add);
    /* ruinene: de tre søylene med hvert sitt mønster, og trappa vi står på */
    const stone = o => K.shader(VSD, STOF, un(Object.assign({ uDot: { value: Array.from({ length: 7 }, () => V3(0, 0, 0)) }, uDk: K.uv(V4(0, 0, 0, 0)), uDc: K.uv(V3(1, 1, 1)) }, o || {})));
    S.pil = PIL.map((q, k) => { const r = q.r * KS, h = q.h * KS, g = new T.CylinderGeometry(r * 0.9, r * 1.04, h, 8, 7).translate(0, h / 2, 0), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)); if (y > h - 0.01) P.setY(i, h - (0.6 + 2.6 * rnd(Math.round(a * 5), 60 + k)) * KS); else if (y > 0.01) { const j = 1 + 0.035 * (rnd(Math.round(y * 3) + Math.round(a * 5) * 7, 70 + k) - 0.5); P.setX(i, P.getX(i) * j); P.setZ(i, P.getZ(i) * j); } } g.computeVertexNormals();
      const m = stone({ uDk: K.uv(V4(0, 0, h * 0.6, r)), uDc: K.uv(V3(...hex(q.c))) }); REGD[k].forEach((d, i) => m.uniforms.uDot.value[i].set(d[0], d[1], 1));
      const me = add(new T.Mesh(g, m)); me.position.set(q.p[0], 0, q.p[2]); me.rotation.set(0.02 * (k - 1), q.rot, 0.035 * (1 - k)); me.U = m.uniforms; return me; });
    { const m = stone(), bx = (w, h, d, x, y, z, ry) => { const b = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); b.rotation.y = ry || 0; return b; }, tx = TRAPP[0], tz = TRAPP[2];
      for (let i = 0; i < 6; i++) bx(6.4 - 0.12 * i, 0.26, 2.4 - 0.02 * i, tx + 0.05 * (rnd(i, 81) - 0.5), 1.5 - 0.25 * i - 0.13, tz - 2.9 - 0.62 * i + 1.0, 0.012 * (rnd(i, 82) - 0.5));   /* trinnene ned mot enga */
      bx(7.4, 1.5, 7, tx, 0.75, tz + 3.2, 0);   /* avsatsen */
      bx(1.0, 2.3, 1.0, tx - 3.9, 1.15, tz - 2.6, 0.2); bx(0.9, 1.3, 0.9, tx + 3.9, 0.65, tz - 2.3, -0.15); bx(1.0, 0.9, 2.6, tx + 4.3, 0.42, tz - 5.6, 0.5);   /* stolpene ved trappa, den ene veltet */
      for (let i = 0; i < 9; i++) { const r = 0.5 + 1.2 * rnd(i, 83) * rnd(i, 84), b = K.boulder(r, 90 + i, { flat: 1, sy: 0.6, j: 0.25, mat: m }); b.position.set(tx + (rnd(i, 85) - 0.5) * 26, r * 0.15, tz - 9 - 16 * rnd(i, 86)); b.rotation.y = rnd(i, 87) * 6; add(b); } }
    return S; };

  /* Prikkenes lys over tiden (0 = slukket): tennes én og én på slagene, alle sammen på det sjuende, flammer opp når armene står vannrett i brølet, og når neven lukkes. */
  const gemK = (i, t, ar) => { if (ar) return 0.78 + 0.08 * sin(t * 1.3 + i); const a = t - Q.D[i]; if (a < 0) return 0; const fl = t - Q.FLAMME, fn = t - Q.NEVE, pu = t - Q.PULS;
    return (0.7 + 0.07 * sin(TAU * t / 2.04 + i * 0.9)) * (1 - Math.exp(-a / 0.06)) + 0.65 * Math.exp(-a / 0.4) + (pu > 0 ? 0.6 * bump(pu / 0.14) : 0) + (fl > 0 ? 1.5 * (1 - Math.exp(-fl / 0.05)) * Math.exp(-fl / 1.4) : 0) + (fn > 0 ? 1.0 * (1 - Math.exp(-fn / 0.04)) * Math.exp(-fn / 0.9) : 0); };
  /* Verktøykassas effekter (c3/fx.js). Alle går på verdens klokke (F.bilde(wt(t))), så tidene gis som wt(filmens tid). */
  const JORD = ['#6a5a48', '#3a3028', '#241e18', '#0c0a08'], hx2 = c => '#' + c.map(v => Math.round(c01(v) * 255).toString(16).padStart(2, '0')).join('');
  const fxMake = (T, S, ar) => { const F = S.fx = FX.kit(T, S), E = S.E = {}, w = wt;
    E.teppe = F.teppe({ farge: '#8a9fb0', skygge: '#1e2a34', a: 0.075, y: 0, hoyde: 4.2, topp: 0.7, langt: 280, vind: [0.3, 0.08], frekv: 0.02 });
    E.skodde = F.slor('skodde', { n: 14, boks: [180, 3.5, 140], midt: [0, 2.2, 24], str: [11, 22], a: 0.17, farge: '#8ea2b4', skygge: '#26323e', liv: [14, 24] });
    if (ar) return;
    E.gl = GEMS.map((g, i) => F.glod({ form: 'fasett', r: 2.3 * KS, farge: hx2(GEMC[i]), kjerne: 0, a: 1 }));
    E.hR = F.ring('stov', { p: [HR0[0], 0, HR0[2]], R: 17, hoyde: 5, tf: 1.0, t0: w(Q.HAND - 0.05), nr: 150, seed: 11 });
    E.hK = F.korn('grus', { n: 240, seed: 12, kilde: { p: [HR0[0], 1, HR0[2]], r: 3 }, fart: { dir: [-0.25, 1, 0.25], v: [9, 26], spre: 0.85, opp: 4 }, str: [0.14, 0.75], liv: [3, 5.5], t0: w(Q.HAND - 0.03), farger: JORD });
    E.hS = F.slor('stov', { modus: 'kast', n: 14, seed: 13, kilde: [HR0[0], 1, HR0[2]], dir: [-0.2, 1, 0.2], spre: 0.8, fart: [5, 15], str: [3, 6.5], liv: [5, 9], t0: w(Q.HAND - 0.03), farge: '#6c6258', skygge: '#1c1814' });
    E.tak = F.ring('stov', { p: [HR2[0], 0, HR2[2]], R: 13, hoyde: 3.5, tf: 0.8, t0: w(Q.TAK), nr: 120, seed: 14 });
    E.opp = F.ring('stov', { p: [0, 0, MZ + 2], R: 42, hoyde: 8.5, tf: 2.8, t0: w(Q.OPP + 0.35), n: 30, nr: 220, seed: 15 });
    E.renn = F.korn('grus', { n: 280, seed: 16, loop: 1, kilde: { p: [0, 0, 0], r: [11 * KS, 1.5, 4], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0, 3], spre: 1.2 }, g: 9.8, drag: 0.15, gulv: 0, sprett: 0.2, skli: 1, str: [0.08, 0.36], liv: [1.7, 3], farger: JORD, t0: w(Q.OPP) });
    E.staar = F.ring('stov', { p: [0, 0, FZ0], R: 24, hoyde: 4.2, tf: 1.3, t0: w(Q.STAAR - 0.05), nr: 130, seed: 17 });
    E.brol = F.ring('stov', { p: [0, 0, 2], R: 78, hoyde: 6, tf: 2.0, t0: w(Q.FLAMME), n: 36, nr: 300, seed: 18 });
    const tynn = (r, kh, ka) => { const s0 = r.vegg.sett2; r.vegg.sett2 = (rad, h, a, age) => s0(rad, h * kh, a * ka, age); }; tynn(E.brol, 0.8, 0.5);
    E.blad = F.korn('blader', { n: 280, seed: 19, loop: 0, kilde: { p: [0, 2.5, 4], r: [26, 3, 26], form: 'boks' }, fart: { dir: [0, 1, 0], v: [2, 9], spre: 1.1, ut: 34 }, liv: [3.5, 7], str: [0.12, 0.34], drag: 0.45, g: 1.4, t0: w(Q.FLAMME + 0.05), farger: ['#c8b86a', '#5a7a3a', '#2a4424', '#0c1a0c'] });
    E.steg = FOTSPOR.map((f, i) => ({ r: F.ring('stov', { p: [f.p[0], 0, f.p[2]], R: 14 * KS, hoyde: 3.4, tf: 1.15, t0: w(f.t), nr: 120, seed: 21 + i }),
      k: F.korn('grus', { n: 110, seed: 31 + i, kilde: { p: [f.p[0], 0.3, f.p[2]], r: [FOTR, 0.3, FOTR], form: 'ring' }, fart: { dir: [0, 1, 0], v: [3, 11], spre: 0.7, ut: 6, opp: 3 }, str: [0.1, 0.5], liv: [2, 4], t0: w(f.t), farger: JORD }) })); };
  /* Stedet på filmens tid: lyset, lufta, himmelen, åsen, prikkene og det bakken husker. ar = arenaen. */
  const stage = (S, t, ar) => { const U = K.U(), WU = S.WU, W = ar ? 200 + t : wt(t), fl = t - Q.FLAMME, F = S.fx, E = S.E, T = S.T;
    const gry = ar ? 1 : 0.16 * sm5(seg(t, 0, Q.SPIN)) + 0.2 * sm5(seg(t, Q.SPIN, Q.STAAR)) + 0.64 * sm5(seg(fl, 0.5, 3.4)), aapen = ar ? 1 : sm5(seg(fl, 0.25, 2.8)), sol = ar ? 1 : sm5(seg(fl, 0.4, 2.5));   /* dagen gryr · skyene åpner seg · sola når fram */
    const pb = ar ? 0 : 1 - 0.62 * sm5(seg(t, Q.SPIN, Q.OPP + 0.1));   /* forspillets blå daggry: lysest før jorda revner, så legger støvet seg over */
    WU.uWt.value = W; WU.uSk.value.set(gry, aapen, 1 - 0.85 * gry, pb * (1 - sol));
    WU.uSunL.value.set(1.9, 1.15, 0.55).multiplyScalar(sol); WU.uAmb.value.set(0.125, 0.185, 0.29).multiplyScalar((0.9 + 0.35 * gry) * (1 + 0.75 * pb * (1 - sol))); WU.uAmbG.value.set(0.026, 0.035, 0.045).multiplyScalar((0.85 + 0.85 * gry) * (1 + 0.9 * pb * (1 - sol)));
    WU.uFgC.value.set(mix(0.1, 0.085, gry), mix(0.15, 0.11, gry), mix(0.2, 0.14, gry)).multiplyScalar(1 + 0.85 * pb * (1 - sol)); WU.uFgW.value.set(0.56, 0.35, 0.19); WU.uSunC.value.set(0.9, 0.55, 0.27);
    WU.uAtm.value.set(mix(0.0058, 0.0027, sol), 52, 0.85 * sol, mix(1.6, 0.5, sol)); U.uFog.value.set(mix(50, 90, sol), mix(520, 800, sol), mix(0.82, 0.55, sol));
    S.gry = gry; S.sol = sol; S.aapen = aapen; S.W = W; F.bilde(W);
    F.lys(1, [SUN[0] * 700, SUN[1] * 700, SUN[2] * 700], '#ffb468', 800, 0.75 * sol);   /* sola bak støvet: lys kant, mørk kjerne */
    { const lett = ar ? 0.35 : 1 - 0.7 * sm5(seg(fl, 0.4, 3)); E.teppe.u.uA.value = 0.075 * lett * (1 + 0.15 * pb); E.skodde.u.uA.value = 0.17 * lett * (1 + 0.3 * pb); F.lys(2, [-30, 26, -230], '#86b8e4', 260, ar ? 0 : 1.0 * pb * (1 - sol)); }   /* tåka fanger det kalde lyset fra øst */
    S.MU.uRise.value = ar ? 1 : c01((S.k.P.hy + 9.1) / 8.2); S.GU.uHole.value.w = ar ? 1 : sm5(seg(t, Q.OPP + 0.3, Q.STAAR));
    for (let i = 0; i < 5; i++) { const f = FOTSPOR[i]; S.GU.uFp.value[i].set(f.p[0], f.p[2], FOTR, ar ? 1 : sm5(seg(t, f.t - 0.02, f.t + 0.1))); }
    S.GU.uFp.value[5].set(WIDE, FZ0, FOTR, ar ? 1 : sm5(seg(t, Q.STAAR - 0.4, Q.STAAR))); S.GU.uFp.value[6].set(-WIDE, FZ0, FOTR, ar ? 1 : sm5(seg(t, Q.STAAR - 0.4, Q.STAAR)));
    /* ringene som bøyer trærne: brølet, og hvert steg */
    S.TU.uEv.value[0].set(0, 2, Q.FLAMME, ar ? 0 : 0.55); S.TU.uEvR.value[0].set(125, 2.3, 0.9, 4.2); FOTSPOR.forEach((f, i) => { S.TU.uEv.value[1 + i].set(f.p[0], f.p[2], f.t, ar ? 0 : 0.2); S.TU.uEvR.value[1 + i].set(40, 1.15, 1.7, 6.5); });
    S.TU.uEv.value[6].set(HR2[0], HR2[2], Q.TAK, ar ? 0 : 0.14); S.TU.uEvR.value[6].set(40, 0.9, 1.7, 6.5); S.TU.uEv.value[7].set(0, FZ0, Q.STAAR, ar ? 0 : 0.2); S.TU.uEvR.value[7].set(50, 1.3, 1.5, 6);
    S.pil.forEach((m, k) => { const a = t - (Q.SVAR - 0.24 + 0.12 * k); m.U.uDk.value.x = ar ? 0.5 : a < 0 ? 0 : (0.75 + 0.5 * Math.exp(-a / 0.5) + (fl > 0 ? 1.2 * Math.exp(-fl / 1.5) : 0)) * (1 - Math.exp(-a / 0.05)); });
    if (ar) { WU.uGemC.value.set(0, 0, 0); S.GU.uShd.value.set(0, 0, 0, 0); return; }
    /* prikkene: plassen måles på figuren, lyset går til åsen (gjennom mosen), til gløden i lufta, til bakken og trærne, og til støvet */
    const gc = [0, 0, 0], gp = [0, 0, 0]; let gs = 0; for (let i = 0; i < 6; i++) { const g = GEMS[i], p = S.bpt(g[0], g[1][0], g[1][1], g[1][2]), k = gemK(i, t, 0); S.gk[i] = k; S.MU.uGm.value[i].set(p[0], p[1], 0, k * 1.15);
      E.gl[i].plass([p[0], p[1], p[2] + 0.9]); E.gl[i].k(0.55 * k); E.gl[i].o3.visible = k > 0.01 && S.f.root.visible; for (let c = 0; c < 3; c++) { gc[c] += GEMC[i][c] * k; gp[c] += p[c]; } gs += k; }
    WU.uGem.value.set(gp[0] / 6, gp[1] / 6, gp[2] / 6 + (t < Q.OPP ? 9 : 5), 13); WU.uGemC.value.set(gc[0], gc[1], gc[2]).multiplyScalar(0.11); F.lys(0, [gp[0] / 6, gp[1] / 6, gp[2] / 6 + 5], [c01(gc[0] / 6), c01(gc[1] / 6), c01(gc[2] / 6)], 14, 0.9 * min(gs / 4, 1.5));
    if (S.gkU) for (let i = 0; i < 6; i++) S.gkU.value[i] = S.gk[i]; else S.f.mats.BodyD1 && (S.f.mats.BodyD1.uniforms.uEmis.value = c01(gs / 6));
    /* jorda som renner av skuldrene mens den reiser seg, og skyggen den kaster mot oss */
    { const sp = S.bp('Spine3'), a = sm5(seg(t, Q.OPP, Q.OPP + 0.5)) * (1 - sm5(seg(t, Q.STAAR + 1.2, Q.STAAR + 3.6))); E.renn.u.uOrg.value.set(sp[0], sp[1] + 1, sp[2]); E.renn.u.uA.value = a; E.renn.o3.visible = a > 0.01;
      const hl = S.bp('LHand'), hr = S.bp('RHand'), up = c01((min(hl[1], hr[1]) - 15 * KS) / (4 * KS)); S.GU.uShd.value.set(S.f.root.position.x, S.f.root.position.z, 7.6 * KS, up * max(abs(hl[0]), abs(hr[0]))); S.GU.uShd2.value.set(9 * KS, sp[1] + 8.5 * KS, 0.5 * (hl[1] + hr[1])); } };
  /* motorens egen dis (figuren og verktøykassa) får fargen lufta har mot kjempen; settes når bildets kamera står */
  const fogSet = S => { const U = K.U(), WU = S.WU, cp = K.camPos(), g = S.k ? S.k.G.at : [0, 0], dx = g[0] - cp.x, dy = 12 - cp.y, dz = g[1] - cp.z, dl = Math.hypot(dx, dy, dz) || 1, s = max(0, (dx * SUN[0] + dy * SUN[1] + dz * SUN[2]) / dl), k = Math.pow(s, 2.5) * (S.sol || 0);
    U.uFogC.value.setRGB(mix(WU.uFgC.value.x, 0.42, k), mix(WU.uFgC.value.y, 0.28, k), mix(WU.uFgC.value.z, 0.17, k)); };
  /* Lyset på figuren: mørk, med en smal kant mot himmelen i øst, og varm når sola kommer. Prikkene er dens eget lys. */
  const figLight = (S, t, ar) => { const U = K.U(), f = S.f, sol = S.sol || 0, gry = S.gry || 0, kd = nrm([-0.35, 0.8, 0.45]);
    U.uKey.value.set(kd[0], kd[1], kd[2]); if (f) f.set('uKf', kd); U.uRim.value.set(SUN[0], SUN[1] + 0.25, SUN[2]).normalize();
    U.uKeyC.value.setRGB(mix(0.3, 0.36, gry), mix(0.4, 0.38, gry), mix(0.56, 0.44, gry)); U.uShC.value.setRGB(mix(0.05, 0.075, gry), mix(0.07, 0.082, gry), mix(0.1, 0.105, gry));
    U.uRimC.value.setRGB(mix(0.3, 1.7, sol), mix(0.42, 1.12, sol), mix(0.55, 0.55, sol)); U.uRimK.value = mix(0.6, 1.25, sol); U.uGlow.value = 0; if (f && !ar) { f.root.visible = t > Q.HAND - 0.45;
      /* mosen og jorda som sitter igjen på den: mest når den bryter opp, mindre etter brølet (figurens steinlag i grønt, i piksler som resten av den) */
      f.set('uStone', mix(0.6, 0.24, sm5(seg(t, Q.STAAR - 0.8, Q.FLAMME + 1.6)))); f.set('uStoneC', [0.15, 0.27, 0.1]); if (f.mats.BodyD1) f.mats.BodyD1.uniforms.uStone.value = 0; } };
  /* Prikkene på figuren lyser hver for seg: materialet deres (BodyD1) får en vekt per prikk, lest av hvor i teksturen flaten ligger. Finnes ikke ankeret i motorens
     skyggelegger lenger, brukes materialets eget lys (uEmis) for alle seks sammen. */
  const gemMat = S => { const m = S.f.mats.BodyD1, AN = 'col = mix(col, uFlC, uFlK);'; S.gk = [0, 0, 0, 0, 0, 0]; if (!m || m.fragmentShader.indexOf(AN) < 0) return;
    m.fragmentShader = 'uniform float uGk[6];\n' + m.fragmentShader.replace(AN, '{ float gu = fract(vUv.x), gv = fract(vUv.y); int gi = gv < .5 ? (gu < .5 ? 0 : 1) : (gu < .25 ? 4 : gu < .5 ? 2 : gu < .75 ? 3 : 5); float gk = uGk[gi]; col = mix(col * .32, base * (.92 + .3 * gk) + vec3(1., .97, .9) * smoothstep(.6, .92, lum) * .3 * gk, clamp(gk, 0., 1.)); }\n  ' + AN);
    S.gkU = m.uniforms.uGk = { value: [0, 0, 0, 0, 0, 0] }; m.needsUpdate = true; };

  /* ================= FILMEN 'c3:486' «Fjellet som våkner» ================= Kameraene står lavt, der et menneske kunne stått. De store slagene står kameraet på stativ. */
  const SH = [], shot = (t0, rig, f, tag) => SH.push({ t0, rig, f, tag });
  /* 1 dalen fra ruintrappa: åsen midt i bildet, søylene rundt, trinnene foran oss */
  shot(0, 'kran', t => { const k = io(c01(t / 4.6)); return [EYE[0], EYE[1], EYE[2] - 1.0 * k, 0, mix(5.2, 5.6, k), 0, 46]; });
  /* 2 prikkene tennes gjennom mosen: nærmere, lavt i enga, og kameraet går sakte inn */
  shot(Q.D[0] - 0.14, 'kran', t => { const k = io(c01((t - Q.D[0]) / 6.2)); return [-6.5 * KS, 1.7, mix(41, 36, k) * KS, 0, mix(8.4, 8.8, k) * KS, 7, 44]; });
  /* alle seks, og søylene svarer: det vide igjen */
  shot(Q.PULS - 0.22, 'stativ', t => [EYE[0] + 3, EYE[1], EYE[2] - 5, 0, 7.5, 0, 52]);
  /* 3 hånda bryter opp av jorda ved siden av åsen: lavt fra venstre */
  shot(Q.SPIN, 'hand', t => { const k = io(c01((t - Q.SPIN) / 1.7)); return [-37 * KS, 1.5, 31 * KS, mix(-14, -16, k) * KS, mix(5.5, 10.5, k) * KS, 10 * KS, 56]; });
  /* den skyver seg opp: forfra og nedenfra, kameraet vipper opp og kuppelen får ikke plass */
  shot(Q.OPP - 0.05, 'kran', t => { const k = sm5(c01((t - Q.OPP) / 2.15)); return [6 * KS, 1.6, 44 * KS, 0, mix(7, 20, k) * KS, 2, 58]; });
  /* 4 den står, og brølet: fra trappa. Kameraet trekker seg ut før brølet og står så på stativ */
  shot(Q.STAAR + 0.3, 'stativ', t => { const k = io(c01((t - Q.STAAR - 0.3) / 1.3)); return [EYE[0], EYE[1], EYE[2], 0, mix(15.5, 13.5, k), 0, mix(38, 48, k)]; }, 'roar');
  /* 5 stegene mot oss: lavt i enga, på stativ */
  shot(Q.STEG[0] - 0.55, 'stativ', t => [-8, 1.25, 72, -1, 13, 22, 54]);
  /* 6 Crush Grip: tett og lavt, neven mot oss */
  shot(Q.GREP - 0.1, 'kran', t => { const k = io(c01((t - Q.GREP) / 3.2)); return [5.5, mix(2.4, 2.0, k), ZEND + mix(41, 39, k), -3.5, mix(14.5, 15.2, k) * KS, ZEND, 60]; });
  const CUT = SH.map(q => q.t0), LIVE = SH.map((q, i) => X.camLiv(q.f, { t0: q.t0, rig: q.rig, seed: 5 + 7 * i, f: 1.4, z: 1 }));
  const SHOTS = CUT.map((c0, i) => [c0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); K.far(2600); S.fov = q[6]; S.sky.position.copy(K.camPos()); fogSet(S);
    S.post.sh = X.hk(S, t, Q.HAND, 0.9, 2.6, 'e', HR0) + X.hk(S, t, Q.TAK, 0.7, 2.6, 'f', HR2) + X.rk(S, 0.5 * sm5(seg(t, Q.SPIN, Q.OPP + 0.5)) * (1 - sm5(seg(t, Q.STAAR - 0.3, Q.STAAR + 0.2))), 2.2) + X.hk(S, t, Q.STAAR, 0.9, 3.2, 'f', [0, 0, 0])
      + X.hk(S, t, Q.FLAMME, 1.8, 3.4, 'b') + X.hks(S, t, Q.STEG, 0.8, 3.0, 'f') + X.hk(S, t, Q.NEVE, 0.6, 2.4, 'e');
    if (W.HOOK) W.HOOK(S, t); }]);
  /* Lydene: plassholdere fra pakken og dype toner, på bildet der det skjer. Vinden, steinen som gnisser og jorda som renner bør byttes med ekte opptak (fable.md). */
  const BED = 'sfx/natur/regigigas_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  /* LYDSENGEN (def.mus.bed, work/raids3d/regigigas/lyd/bed.py og audio/bedmaster.py): opptakene fra Epidemic på filmens klokke, mastret under låta: vinden og skogen,
     de sju dunkene, jorda som revner, hånda, slaget i bakken, steinen og grusen, det dype brølet under ropet, stegene, trærne som faller og neven. Er sengen i pakken,
     tier plassholderne under (pks), og bare de dype tonene (sub og bass under 100 Hz i brølet og stegene), søylenes tone og ropet spilles som signaler. */
  const pks = (n, v, o) => !iPakken(BED) && typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function', seng = () => iPakken(BED);
  X.snd.rgvind = () => { pks('Whirlwind', 0.14, { rate: 0.35, len: 9, fade: 5 }); return [10]; };
  X.snd.rgdunk = k => { if (hasT() && !seng()) { tone(38 + 2 * (k || 0), 0, 0.9, 0.2, 'sine', 26); tone(76 + 4 * (k || 0), 0, 0.25, 0.05, 'sine', 50); } pks('Stomp', 0.22, { rate: 0.5, len: 0.6, fade: 0.4 }); return [40]; };
  X.snd.rgpil = k => { if (hasT()) { tone(55 + 14 * (k || 0), 0, 0.8, 0.1, 'triangle', 50 + 14 * (k || 0)); tone(110 + 28 * (k || 0), 0, 0.3, 0.03, 'sine', 100 + 28 * (k || 0)); } return [20]; };   /* en søyle svarer: en dyp tone, ingen lyse pling */
  X.snd.rgskjelv = () => { pks('Earthquake', 0.5, { rate: 0.6, len: 4.2, fade: 2 }); pks('Magnitude', 0.32, { rate: 0.6, len: 4, fade: 2 }); return [30, 30, 30, 30]; };
  X.snd.rghand = () => { pks('Rock Slide', 0.8, { rate: 0.6, len: 2.6, fade: 1.6 }); pks('Fissure', 0.55, { rate: 0.7, len: 2, fade: 1.2 }); if (hasT()) tone(34, 0, 1.4, 0.24, 'sine', 22); return [200, 40, 120]; };
  X.snd.rgtak = () => { pks('Rock Tomb', 0.7, { rate: 0.6, len: 1.6, fade: 1 }); pks('Heavy Slam', 0.6, { rate: 0.6, len: 1.4, fade: 0.9 }); if (hasT()) tone(40, 0, 1.0, 0.24, 'sine', 24); return [160, 40, 100]; };
  X.snd.rgopp = () => { pks('Rock Slide', 0.7, { rate: 0.45, len: 4, fade: 2.5 }); pks('Bulldoze', 0.5, { rate: 0.5, len: 3.6, fade: 2 }); pks('Sandstorm', 0.28, { rate: 0.5, len: 4, fade: 2.5 }); return [40, 30, 40, 30, 60]; };
  X.snd.rgstaar = () => { pks('Giga Impact', 0.7, { rate: 0.55, len: 2, fade: 1.4 }); if (hasT()) tone(31, 0, 1.8, 0.28, 'sine', 20); return [220, 40, 160]; };
  X.snd.rgsug = () => { pks('Whirlwind', 0.28, { rate: 0.7, len: 1.2, fade: 0.2 }); return [20, 20]; };
  X.snd.rgbrol = () => { pks('Hyper Voice', 0.5, { rate: 0.4, len: 4, fade: 3 }); pks('Earthquake', 0.6, { rate: 0.5, len: 4.5, fade: 3 }); if (hasT()) { tone(36, 0, 3.4, 0.3, 'sine', 24); tone(54, 0, 2.6, 0.16, 'sawtooth', 30); tone(108, 0.02, 1.8, 0.07, 'sawtooth', 60); tone(162, 0.02, 1.4, 0.04, 'triangle', 100); } return [300, 60, 300, 60, 200]; };
  X.snd.rgsteg = k => { pks('Stomp', 0.9, { rate: 0.42, len: 1.6, fade: 1.2 }); pks('Earthquake', 0.4, { rate: 0.75, len: 1.5, fade: 1 }); pks('Rock Smash', 0.35, { rate: 0.6, len: 0.9, fade: 0.6 }); if (hasT()) tone(36 - (k || 0), 0, 1.2, 0.3, 'sine', 22); return [160, 40, 60]; };
  X.snd.rgarm = () => { pks('Superpower', 0.4, { rate: 0.5, len: 2, fade: 1 }); return [20, 20, 20]; };
  X.snd.rgneve = () => { pks('Crush Grip', 0.9, { rate: 0.7, len: 2, fade: 1.3 }); pks('Giga Impact', 0.6, { rate: 0.6, len: 1.8, fade: 1.2 }); if (hasT()) { tone(33, 0, 2, 0.3, 'sine', 21); tone(99, 0, 0.6, 0.08, 'sawtooth', 50); } return [260, 40, 200]; };
  X.sfx.push('Whirlwind', 'Stomp', 'Earthquake', 'Magnitude', 'Rock Slide', 'Fissure', 'Rock Tomb', 'Heavy Slam', 'Bulldoze', 'Sandstorm', 'Giga Impact', 'Hyper Voice', 'Rock Smash', 'Superpower', 'Crush Grip');
  const CUES = [[0.05, 'rgvind']].concat(Q.D.map((t, i) => [t, 'rgdunk', i]), [[Q.PULS, 'rgdunk', 6], [Q.SVAR - 0.24, 'rgpil', 0], [Q.SVAR - 0.12, 'rgpil', 1], [Q.SVAR, 'rgpil', 2], [Q.SPIN, 'rgskjelv'], [Q.HAND - 0.04, 'rghand'], [Q.TAK, 'rgtak'], [Q.OPP, 'rgopp'], [Q.STAAR, 'rgstaar'], [Q.ROAR - 0.45, 'rgsug'], [Q.ROAR, 'cry'], [Q.ROAR, 'rgbrol']],
    Q.STEG.map((t, i) => [t, 'rgsteg', i]), [[Q.GREP + 0.2, 'rgarm'], [Q.NEVE, 'rgneve']]);
  const ENV = { rim: '#ffb060', glow: '#000000', fog: '#0a1016', glowH: 1, ink: '#05080a' };
  G3D.def('c3:486', { get live() { return !!dbg().RGLIVE; }, len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'Regigigas Slow Start', get bed() { return iPakken(BED) ? BED : ''; }, auto: Q.NAVN + 14, bar: [B0, BT * 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 1.0 } }, fig: 2, models: ['regigigas'], edge: null, env: ENV,
    make(K_, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K_, T, S); gemMat(S); fxMake(T, S, 0); return S; },
    act(S, t, o) { const k = kropp(S, t); S.k = k; S.setBody(k.P, k.G); figLight(S, t, 0); S.solve(); stage(S, t, 0); },
    shots: SHOTS });
  const SKIN = { bg: '#070b0c', top: '#f2c84a', bot: '#3a4a3a', cap: '#c8d8c0', grad: ['#fff6d0', '#f2c84a', '#b07a1a'], lv: '#f6ecc8', ink: [6, 10, 10] };
  const FILMREG = { spid: 486, skin: SKIN, cues: CUES, roar: () => -99,
    look(S, t, P, q) { const sol = S.sol || 0, E = S.E; P.bloom = 0.3; P.bloomT = 0.7; P.vig = 0.58; P.vigc = '#020406'; P.grain = 0.03; P.grade = { tint: '#eaf2f4', sat: 1.02, con: 1.06, lift: '#010305', exp: 1 };
      const cp = K.camPos(), sp = K.proj(cp.x + SUN[0] * 900, cp.y + SUN[1] * 900, cp.z + SUN[2] * 900); if (sp.z < 1 && sol > 0.02) P.rays = { x: sp.x, y: sp.y, a: 0.42 * sol, len: 0.8 };   /* strålene fra sola, med kjempen som skygge i dem */
      if (E.brol) { E.hR.sjokk(P, 8); E.tak.sjokk(P, 7); E.staar.sjokk(P, 8); E.brol.sjokk(P, 18); for (const s of E.steg) s.r.sjokk(P, 9); } },
    fx(S, t, P, q) { const a = t - Q.NEVE; if (a > 0 && a < 0.7) { const h = S.bp('RHand'), p = K.proj(h[0], h[1], h[2]); if (p.z < 1) (P.shock || (P.shock = [])).push({ x: p.x, y: p.y, r: 20 + 420 * a, w: 30, a: 14 * (1 - a / 0.7) }); } },
    over: (x, t, o) => X.plate(x, t - Q.NAVN, Object.assign({}, o, { name: 'Regigigas', skin: SKIN })) };

  /* ---------- v5 bak en nøkkel: G3D.alt[486] = 'v5' (live: &gammel=v5) spiller c3/486v5.js i stedet, med sin egen låt, seng og lengde. Fila hentes bare da. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, q) => { cap = q; return f0(i, q); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f486 = X.f486 || {}; X.r486 = (ver, d) => { X.f486[ver] = grab('c3:' + ver + '_486', d); };
  const altV = () => /(^|[^a-z0-9])v5([^a-z0-9]|$)/.test(alt()) ? 'v5' : '', altJ = {}, altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f486[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '486' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 486' + v)); }; document.head.appendChild(s); }));
  { const Fm = grab('c3:486', FILMREG), draw0 = Fm.draw, pre0 = Fm.pre, ny = () => { const v = altV(); return v && X.f486[v] ? X.f486[v] : null; }, klar = () => { const A = ny(); return A && G3D.isReady('c3:' + altV() + '_486') ? A : null; };
    Fm.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_486')) : pre0(); };
    Fm.draw = (t, P, cur) => { const A = klar(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    for (const n of ['len', 'R', 'at', 'mus', 'cues']) { const v0 = Fm[n]; Object.defineProperty(Fm, n, { get: () => { const A = ny(); return A ? A[n] : v0; }, configurable: true, enumerable: true }); }
    if (altV()) altLoad(altV()).catch(() => 0); }

  /* ---------- Arenaen i kampen ('c3:486a'): dalen slik filmen slutter. Sola er oppe, åsen ligger som urd rundt hullet den reiste seg av, og fotsporene går mot oss.
     Kameraet ser på skrå forbi sola, så ingenting står bak den legendariske: bare himmelen og skogen langt bak. ---------- */
  const AHOME = [0, 0, 6], ACAM = [-11.9, 2.6, 47.3, 0, 7, 6, 58];   /* sola står like til venstre bak den, som i filmens siste bilder */
  if (typeof ARENA !== 'undefined') ARENA.def(486, { yh: 196, use: [], pose: { cz: 1, k: 1.3, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#0c1626'); gr.addColorStop(0.6, '#3a4654'); gr.addColorStop(1, '#a07848'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1c1a10'); gf.addColorStop(1, '#0a0c08'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Earthquake']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(486, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K_, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); fxMake(T, S, 1); S.aas.visible = false; if (S.aasM) S.aasM.visible = false; if (S.fugl) S.fugl.visible = false; return S; },
    dress(S, K_, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0; S.k = null; stage(S, t, 1); figLight(S, t, 1); K.far(2600); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.zap = zap; S.rg = sm5(p2);
      const U = K.U(); U.uFogC.value.setRGB(0.3, 0.26, 0.2); S.pil.forEach(m => { m.U.uDk.value.x = 0.5 + 0.5 * S.rg + 1.2 * zap; }); },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#6a6a70', '#786e68', rg), sat: 0.96, lift: '#040506', lights: [{ col: '#ffb468', a: 0.16 + 0.2 * zap + 0.08 * rg, h: 0.4 }], rim: [{ col: '#ffc070', dx: -0.5, dy: 0.7, a: 0.75 }, { col: '#8fb4d8', dx: 0.5, dy: -0.6, a: 0.25 }],
        me: { amb: '#6a6a72', sat: 0.96, lights: [{ col: '#ffb468', a: 0.14 + 0.25 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ffd090', dx: -0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 60 * As.fk, { a: 0.55, col: '#020304', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#030405', sy: 0.2 });
      P.bloom = 0.34 + 0.15 * zap; P.bloomT = 0.66; P.vig = 0.45 + 0.1 * rg; P.vigc = '#020406'; P.grain = 0.03; P.grade = { tint: '#eaf2f4', sat: 1.02, con: 1.05, lift: '#010305', exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });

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
