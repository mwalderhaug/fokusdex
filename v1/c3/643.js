'use strict';
/* Fokusdex – Reshiram i 3D (steg 4.9). Bygget helt på nytt av Fable 10.12, etter Jazz 8.12 om «Hvit i månelyset»: «Hos rashiram så skjer det for lite … Bevegelsene
   ble også rar her. og mye bevegelse hvor han bare går uten noe mening.» Hentes av G3C.load(643).
   'c3:643'  introen «Ovenfra»: tronsalen i N's Castle om natta. Han synker ned gjennom det revnede taket, lander på låtas smell, ser den tomme tronen og oss,
             og Blue Flare feier gjennom skipet og sprenger tronveggen. Brølet mellom brannene han selv har tent.
   'c3:643m' bevegelsesprøven: han alene i fullt lys, filmet 3/4 fra siden (lander, puster, ser seg om, tar to steg, slår med vingene, skyter, brøler). Til verktøyene.
   'c3:643a' arenaen i kampen: salen slik filmen slutter.
   1 enhet = 1 m. Gulvet er y = 0. Han er rundt 13 m høy (3,2 m i Pokédex).
   KROPPEN. Modellen (3DS) har ingen animasjoner. I spillene går han aldri (work/raids3d/reshiram/bevegelse_kort.md): han står, synker ned med vingene ute, reiser
   seg, slår ett stort slag, skyter og brøler. Slik er han her også. Bevegelsen skrives i tre lag:
     1. RIGGEN (mkBody, setBody): hvert ben dreies i figurens egne akser (X venstre, Y opp, Z fram), og beina står med IK (føttene glir aldri).
     2. SPILLET (mkPerf): holdninger (PO) som blandes over tiden med hvert sitt spor. Hver kroppsdel hører sporet litt senere enn den forrige (hofta først, så brystet,
        halsen, hodet, vingene, hendene, fjærene og halen), så en bevegelse vandrer gjennom kroppen. Blikket styrer hodet (hodet først, halsen etter).
     3. DET SOM HENGER ETTER: vingene går gjennom en fjær (overskudd og ro), og halen, manen og fjærplatene er kjeder av fjærer drevet av kroppen (X.chain).
   Alt er rene funksjoner av tiden. Det som er bygget, prinsippene, klagene og det åpne: work/raids3d/reshiram/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[643]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const wrap = a => Math.atan2(sin(a), cos(a)), bump = x => x <= 0 ? 0 : x * Math.exp(1 - x), bump2 = x => { const b = bump(x); return b * b; };

  /* ---------- MÅLENE ---------- */
  const SC = 1.6;        /* figurens skala: modellens 8,1 enheter til toppen av manen blir 13 m */
  const SOLE = 0.21;     /* tåleddet står så høyt over sålen (modellens mål) */
  const THY = 0.571;     /* lårets rot ligger så langt under hoftepunktet (modellens mål) */

  /* ---------- 1. RIGGEN: plass og dreining regnes for hvert ben i figurens ramme, så beina kan stå med IK og hodet kan siktes.
     Hips og Spine2 har ingen felles forelder blant benene, så hele kroppens helling ligger på roten (om hoftepunktet), og bekkenet og brystet dreies i forhold til den. ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, bn = s => String(s || '').replace(/_\d+$/, ''), par = {}, V3 = (x, y, z) => new T.Vector3(x, y, z);
    for (const n in B) { const p = B[n].b.parent, pn = p && p.isBone ? bn(p.name) : null; par[n] = pn && B[pn] ? pn : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = new T.Quaternion(), m4 = new T.Matrix4(), qr = new T.Quaternion(), qi = new T.Quaternion(), e3 = new T.Euler();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return new T.Quaternion().setFromRotationMatrix(m4); };
    const arc = (a, b) => new T.Quaternion().setFromUnitVectors(a, b);
    const P0 = B.Hips.p.clone();   /* hoftepunktet */
    const mkLeg = sd => { const s = sd > 0 ? 'L' : 'R', th = B[s + 'Thigh'].p, kn = B[s + 'Leg'].p, an = B[s + 'Foot'].p, bl = B[s + 'ToeA'].p, a0 = kn.clone().sub(th), b0 = an.clone().sub(kn), c0 = bl.clone().sub(an);
      const L1 = a0.length(), L2 = b0.length(), L3 = c0.length(); a0.normalize(); b0.normalize(); c0.normalize();
      return { s, sd, L1, L2, L3, a0, b0, c0, n0: a0.clone().cross(b0).normalize(), t0: V3(0, 0, 1) }; };
    const LEGS = [mkLeg(1), mkLeg(-1)];
    const G = { R, B, P0, AX, Dabs, Pabs, LEGS, par,
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg && B[n]) R.rot(n, AX[ax], deg * RAD); return G; },
      /* et bein: tåleddet (ball, i figurens ramme), mellomfotens retning fra tåleddet opp til ankelen (m), dit tærne peker (toe) og dit hasen peker (pole: bakover) */
      leg(i, ball, m, toe, pole) { const L = LEGS[i], s = L.s, H = Pabs(s + 'Thigh'), A = ball.clone().addScaledVector(m, L.L3), v = A.clone().sub(H); let d = v.length(); const dn = max(abs(L.L1 - L.L2) + 0.02, min(L.L1 + L.L2 - 0.004, d));
        v.multiplyScalar(1 / (d || 1)); if (dn !== d) { A.copy(H).addScaledVector(v, dn); d = dn; }
        const ca = max(-1, min(1, (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d))), sa = Math.sqrt(1 - ca * ca), u = pole.clone().addScaledVector(v, -pole.dot(v)).normalize();
        const kn = H.clone().addScaledVector(v, L.L1 * ca).addScaledVector(u, L.L1 * sa), a1 = kn.clone().sub(H).normalize(), b1 = A.clone().sub(kn).normalize(), n1 = a1.clone().cross(b1).normalize();
        const Dt = basis(a1, n1).multiply(basis(L.a0, L.n0).invert()); setAbs(s + 'Thigh', Dt);
        const Dl = basis(b1, n1).multiply(basis(L.b0, L.n0).invert()); setAbs(s + 'Leg', Dl);
        const c1 = ball.clone().sub(A).normalize(), Df = arc(L.c0.clone().applyQuaternion(Dl), c1).multiply(Dl); setAbs(s + 'Foot', Df);
        const Dto = arc(L.t0.clone().applyQuaternion(Df), toe).multiply(Df); setAbs(s + 'ToeA', Dto); return G; },
      /* roten: hoftepunktet settes i verden (hw), med kursen psi (0 = mot +z), hellingen fram (bp, grader) og krengingen (roll) */
      place(hw, psi, bp, roll) { e3.set((bp || 0) * RAD, psi, (roll || 0) * RAD, 'YXZ'); qr.setFromEuler(e3); qi.copy(qr).invert(); f.root.quaternion.copy(qr); f.root.scale.setScalar(SC);
        const o = P0.clone().multiplyScalar(SC).applyQuaternion(qr); f.root.position.set(hw[0] - o.x, hw[1] - o.y, hw[2] - o.z); G.psi = psi; G.rp = f.root.position.clone(); return G; },
      toFig(w) { return V3(w[0], w[1], w[2]).sub(G.rp).multiplyScalar(1 / SC).applyQuaternion(qi); },
      toW(p) { const v = p.clone().applyQuaternion(qr).multiplyScalar(SC).add(G.rp); return [v.x, v.y, v.z]; },
      at(n) { return G.toW(Pabs(n)); },
      /* et punkt som sitter fast i et ben (x, y, z fra benet i hvilestillingens akser), i verden */
      pt(n, x, y, z) { return G.toW(Pabs(n).add(V3(x, y, z).applyQuaternion(Dabs(n)))); },
      dirOf(n, x, y, z) { const v = V3(x, y, z).applyQuaternion(Dabs(n)).applyQuaternion(qr); return [v.x, v.y, v.z]; },
      dirFig(d) { return V3(d[0], d[1], d[2]).applyQuaternion(qi); } };
    return G; };

  const NECK = ['Neck1', 'Neck2', 'Neck3', 'Head'], TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6', 'Tail7', 'Tail8'], HAIR = [2, 3, 4, 5, 6, 7];
  const TOEOUT = 0.16, LEGK = 0.985;   /* tærne peker litt ut · beinet strekkes aldri helt (da låser leddet seg og rykker) */

  /* Setter kroppen fra en holdning P (vinkler i grader). Bøy om X: pluss = fram og ned for det som peker opp eller fram (brystet, nakken), og opp for det som peker
     bak (bekkenet, halen). Om Y: pluss = mot venstre.
     hip [x, y, z] hoftepunktet i verden · psi kursen · lean, roll · pel, tor [bøy, gir, kreng] · n[4], ny[4] nakkens tre ledd og hodet (bøy, gir) · hroll · jaw ·
     wl, wr vingen [løft, feid bak, vridd (forkanten ned), albuen, hånda, fjærene spredt, klørne krummet] · fl, fr fjærplatene [løft, feid bak] · sh skuldrene ·
     tp[8], ty[8] halen (opp, til siden) · hp[6], hy[6] manen · F føttene: { p: [x, sålens høyde, z], lift: hælen løftet 0–1, toe: tærne ned i grader, yw } */
  const setBody = (S, P) => { const G = S.G; G.begin();
    G.place(P.hip, P.psi, P.lean, P.roll || 0);
    G.rot('Hips', 'y', P.pel[1]).rot('Hips', 'z', P.pel[2]).rot('Hips', 'x', P.pel[0]); G.rot('Spine2', 'y', P.tor[1]).rot('Spine2', 'z', P.tor[2]).rot('Spine2', 'x', P.tor[0]);
    for (let i = 0; i < 4; i++) { G.rot(NECK[i], 'y', P.ny[i]); if (i === 3 && P.hroll) G.rot('Head', 'z', P.hroll); G.rot(NECK[i], 'x', P.n[i]); }
    G.rot('Jaw', 'x', P.jaw || 0);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', w = sd > 0 ? P.wl : P.wr, fe = (sd > 0 ? P.fl : P.fr) || [0, 0];
      if (P.sh) G.rot(s + 'Shoulder', 'z', sd * P.sh);
      G.rot(s + 'Arm', 'y', sd * w[1]).rot(s + 'Arm', 'z', sd * w[0]).rot(s + 'Arm', 'x', w[2]);
      G.rot(s + 'ForeArm', 'y', sd * w[3] * 0.8).rot(s + 'ForeArm', 'z', -sd * w[3] * 0.45); G.rot(s + 'Hand1', 'y', sd * w[4] * 0.6).rot(s + 'Hand1', 'z', -sd * w[4] * 0.6);
      { const fg = w[6] || 0; G.rot(s + 'Hand2', 'x', fg * 0.3); ['A', 'B', 'C', 'D'].forEach((c, i) => G.rot(s + 'Finger' + c, 'x', fg * (1 - 0.1 * i))); }   /* klørne midt på vingen: krummes og åpnes */
      for (const [c, k] of [['A', -1], ['B', 0], ['C', 1]]) { G.rot(s + 'Feeler' + c + '1', 'y', sd * (k * w[5] + fe[1])).rot(s + 'Feeler' + c + '1', 'z', sd * fe[0]); G.rot(s + 'Feeler' + c + '2', 'y', sd * (k * w[5] * 0.6 + fe[1] * 0.7)).rot(s + 'Feeler' + c + '2', 'z', sd * fe[0] * 0.7); } }
    for (let i = 0; i < 8; i++) G.rot(TAIL[i], 'y', P.ty[i]).rot(TAIL[i], 'x', P.tp[i]);
    for (const s of ['L', 'R']) for (let i = 0; i < 6; i++) G.rot(s + 'Hair' + HAIR[i], 'y', P.hy[i]).rot(s + 'Hair' + HAIR[i], 'x', P.hp[i]);
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, q = P.F[i], L = G.LEGS[i], H = G.Pabs(L.s + 'Thigh'), ball = G.toFig([q.p[0], q.p[1] + SOLE * SC, q.p[2]]);
      /* mellomfoten og tærne gis i verden (loddrett er loddrett selv om kroppen heller). Rekker ikke beinet ned, løftes hælen til det rekker: foten ruller opp på tærne av seg selv */
      const yw = q.yw + sd * TOEOUT, cy = cos(yw), sy = sin(yw), mAt = lf => { const mv = mix(0.42, 0.97, lf), mh = Math.sqrt(1 - mv * mv); return G.dirFig([-sy * mh, mv, -cy * mh]).normalize(); };
      const far = lf => ball.clone().addScaledVector(mAt(lf), L.L3).distanceTo(H) - (L.L1 + L.L2) * LEGK; let lf = c01(q.lift || 0);
      if (far(lf) > 0) { if (far(1) < 0) { let a = lf, b = 1; for (let k = 0; k < 10; k++) { const c = (a + b) / 2; if (far(c) > 0) a = c; else b = c; } lf = b; } else lf = 1; }
      const td = ((q.toe || 0) + 4 * (1 - lf)) * RAD, tW = [sy * cos(td), -sin(td), cy * cos(td)], pW = [-sy + sd * cy * 0.2, 0.1, -cy - sd * sy * 0.2];
      G.leg(i, ball, mAt(lf), G.dirFig(tW).normalize(), G.dirFig(pW).normalize()); q.lf = lf; }
    return G; };

  /* ---------- 2. SPILLET ---------- */
  /* kurver: nøkler [[tid, verdi, overgang]]. Overgangen gjelder veien INN til nøkkelen: 's' myk begge veier (standard), 'i' sakte start og fort inn, 'o' fort start og
     sakte inn (farten starter likevel i null), 'h' glatt, 'l' rett. Utenfor nøklene står kurven i den første og den siste verdien. */
  const EZ = { s: sm5, l: c01, i: k => 1 - sm5(Math.pow(1 - c01(k), 0.6)), o: k => sm5(Math.pow(c01(k), 0.6)), h: k => { k = c01(k); return k * k * (3 - 2 * k); } };
  const curve = keys => { const n = keys.length; return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; return mix(a[1], b[1], EZ[b[2] || 's']((t - a[0]) / (b[0] - a[0]))); }; };
  const mkTrack = () => { const L = [], f = t => { let v = 0; for (const c of L) v += c(t); return v; }; f.add = keys => { L.push(curve(keys)); return f; }; return f; };
  const at = (t0, keys, k) => keys.map(q => [t0 + q[0], q[1] * (k == null ? 1 : k), q[2]]);   /* et klipp flyttet til t0 (og skalert) */

  /* HOLDNINGEN HAN STÅR I (BASE), etter bevegelse_kort.md (SV- og 3DS-kampen) og Jazz 8.12 («vingene lavere og ut til sidene», bildene fra GO og UNITE): oppreist og
     litt framoverlent, halsen rett opp i en svak S med hodet over brystet, vingene ut til sidene i skulderhøyde med overarmen nesten vannrett og fjærene hengende ned
     og bak som en åpen kappe, og halen bak og ned mot bakken som motvekt. Modellens hvilestilling har armene 29° over vannrett: de senkes.
     hipH = hoftepunktets høyde (modellens mål) · sink (m ned) · fwd (m fram langs kursen) · w = vingen [løft over hvilestillingen, feid bak, vridd (forkanten ned),
     albuen bøyd, hånda bøyd, fjærene spredt, klørne krummet] · fe = fjærplatene [løft, feid bak] · tp = halens ledd (opp). */
  const BASE = { hipH: 3.02, lean: 8, roll: 0, sink: 0, fwd: 0, pel: [-3, 0, 0], tor: [-4, 0, 0], n: [-8, -3, 6, 14], jaw: 0, sh: 0,
    w: [-25, -2, -16, 24, 16, 6, 12], fe: [-24, 16], tp: [-13, -9, -4, 1, 3, 3, 2, 2] };
  /* HOLDNINGENE (bare det som skiller dem fra BASE). V-en over skuldrene kommer bare i nedstigningen, oppspillet og brølet. */
  const PO = {
    /* nedstigningen: han synker med vingene ute i en høy V uten å slå, kroppen litt bakover, blikket ned, beina hengende, halen ned bak */
    desc: { lean: -10, pel: [5, 0, 0], tor: [-7, 0, 0], n: [4, 7, 10, 20], w: [34, 12, -6, 8, 4, 14, -8], fe: [2, 4], tp: [-20, -13, -8, -4, 0, 2, 2, 2] },
    /* slippet: vingene opp og bak (silhuetten størst), og han faller det siste stykket */
    drop: { lean: 4, tor: [-3, 0, 0], n: [-4, 0, 6, 12], w: [24, 16, 2, 14, 8, -6, 4], fe: [10, 6], tp: [8, 6, 3, 1, 0, 0, 0, 0] },
    /* nedslaget: knærne tar imot, brystet og halsen går fram, vingene slås ned av farten, halen opp */
    land: { lean: 11, pel: [-5, 0, 0], tor: [7, 0, 0], n: [6, 5, 1, -10], w: [-34, 8, 14, 30, 22, 10, 28], fe: [-22, 16], tp: [9, 7, 4, 2, 0, -2, -3, -3] },
    /* oppspillet: han reiser seg bakover, brystet opp, vingene opp i V-en, halsen i en S, halen løftet */
    rise: { lean: -8, fwd: -0.5, sink: -0.12, pel: [3, 0, 0], tor: [-9, 0, 0], n: [-13, -8, 5, 12], sh: 6, w: [58, 16, -6, 10, 6, 10, -8], fe: [22, 4], tp: [10, 8, 5, 3, 2, 2, 2, 2] },
    /* pusten inn: hodet trukket tilbake og haka ned, brystet fullt */
    inhale: { lean: -5, fwd: -0.35, tor: [-6, 0, 0], n: [-10, -8, 0, 16], jaw: 5 },
    /* ilden: han kaster seg fram, halsen strakt mot målet, kjeven åpen, vingene feid bak av trykket, halen rett bak som motvekt */
    fire: { lean: 15, fwd: 0.9, sink: 0.32, pel: [-5, 0, 0], tor: [9, 0, 0], n: [14, 10, 2, -12], jaw: 33, w: [-27, 8, 8, 0, 0, 18, -16], fe: [0, 2], tp: [12, 8, 4, 0, -2, -2, -2, -2] },
    /* samlingen før brølet: ned og inn, haka mot brystet, vingene samlet */
    coil: { lean: 7, sink: 0.38, tor: [7, 0, 0], n: [8, 9, 10, 16], w: [-38, 22, -10, 44, 26, -4, 26], fe: [-34, 24], tp: [-4, -3, -2, 0, 0, 0, 0, 0] },
    /* brølet: vingene opp i V-en, hodet kastet opp og bak med vid kjeft, brystet ut, halen ned som motvekt */
    roar: { lean: -10, fwd: -0.3, sink: 0.08, pel: [4, 0, 0], tor: [-13, 0, 0], n: [-10, -12, -12, -22], jaw: 38, sh: 8, w: [52, 10, -8, 6, 4, 20, -22], fe: [22, 6], tp: [-3, -2, -1, 1, 2, 3, 3, 3] },
    /* vingeslaget: toppen (opp i V-en) og bunnen (ned og fram under vannrett) */
    wUp: { sink: 0.18, tor: [-4, 0, 0], n: [-3, -2, 0, 3], w: [66, 8, -10, 14, 8, 2, 8], fe: [26, 2] },
    wDn: { sink: -0.3, lean: 3, tor: [5, 0, 0], n: [3, 2, 0, -3], w: [-50, -14, 22, -8, -10, 22, -18], fe: [-10, -6], tp: [-5, -4, -3, -2, -1, 0, 0, 0] } };
  /* hvem hører sporet når: etterslepet i sekunder per kroppsdel (ganges med sporets lg) */
  const LAG = { hip: 0, tor: 0.05, neck: 0.1, head: 0.17, wing: 0.07, fore: 0.15, fea: 0.24, tail: 0.1 }, WG = ['wing', 'wing', 'wing', 'fore', 'fore', 'fea', 'fea'];
  const lagOf = (k, j) => k === 'tor' ? LAG.tor : k === 'n' ? (j < 3 ? LAG.neck + 0.02 * j : LAG.head) : k === 'jaw' ? LAG.head : k === 'sh' ? LAG.wing : k === 'w' ? LAG[WG[j]] : k === 'fe' ? LAG.fea : k === 'tp' ? LAG.tail + 0.035 * j : 0;
  const PLIST = {}; for (const n in PO) { const L = []; for (const k in PO[n]) { const v = PO[n][k], b = BASE[k]; if (Array.isArray(v)) v.forEach((x, j) => { if (x !== b[j]) L.push([k, j, x - b[j], lagOf(k, j)]); }); else if (v !== b) L.push([k, -1, v - b, lagOf(k, 0)]); } PLIST[n] = L; }

  /* Tidslinja: o = { t0, feet: [[x, z, kurs], [x, z, kurs]] der føttene står (venstre, høyre), tracks: { holdning eller signal: [nøkler, …] }, lg: { holdning: etterslepets
       vekt }, gaze: [[tid, varighet, punkt i verden eller null = rett fram]], steps: [{ t: nedslaget, f: fot, x, z, yw, T, h }], land: { tc: kontakten, y0: høyden han
       kommer fra, tA: når, hov: høyden han henger i før slippet, fall: fallets lengde i sekunder } }.
     Signalene (spor uten holdning): brk (pusten holdes), shake (skjelvet i brølet og ilden), blink, og gz (blikket: 0 = hodet følger kroppen).
     Gir pose(t) → holdningen til setBody. */
  const HS = BASE.hipH * SC, HTOUCH = 5.12, EXTH = [1.95, 2.52];   /* hoftehøyden stående og når tærne tar gulvet · beinets lengde ned fra lårets rot når det henger og når det strekkes (modellens mål) */
  const mkPerf = o => { const t0 = o.t0 || 0, TR = {}, tr = n => TR[n] || (TR[n] = mkTrack()), LG = o.lg || {};
    for (const n in o.tracks || {}) for (const keys of o.tracks[n]) tr(n).add(keys);
    for (const n of ['brk', 'shake', 'blink']) tr(n);
    const POSES = Object.keys(PO).filter(n => TR[n]);
    /* føttene: plantet der de står, og steg mellom plassene */
    const FFI = [0, 1].map(i => [{ t: -1e9, x: o.feet[i][0], z: o.feet[i][1], yw: o.feet[i][2] }]);
    const STEPS = (o.steps || []).slice().sort((a, b) => a.t - b.t); for (const s of STEPS) { s.T = s.T || 1.1; FFI[s.f].push(s); }
    const LD = o.land || null, tc = LD ? LD.tc : -1e9;
    /* nedstigningen: fort inn ovenfra og bremset til han henger (hov over gulvet), så slippet: fritt fall det siste stykket, og kontakten på tc */
    const GF = LD ? 2 * LD.hov / (LD.fall * LD.fall) : 0, V0 = -GF * (LD ? LD.fall : 0), tD = LD ? tc - LD.fall : 0;
    const airY = t => { if (t >= tD) { const a = t - tD; return HTOUCH + LD.hov - 0.5 * GF * a * a; } const u = c01((t - LD.tA) / (tD - LD.tA)); return HTOUCH + LD.hov + (LD.y0 - HTOUCH - LD.hov) * Math.pow(1 - u, LD.pw || 2.4) + 0.22 * sin(TAU * 0.31 * t) * sm5(u * 1.5 - 0.5) * (1 - sm5((u - 0.82) / 0.18)); };
    /* nedslaget: en dempet fjær fra kontakten (høyden og farten henger sammen med fallet), ned i knærne og opp igjen til han står */
    const WN = 4.8, ZT = 0.6, WD = WN * Math.sqrt(1 - ZT * ZT), landY = a => { const x0 = HTOUCH - HS; return HS + Math.exp(-ZT * WN * a) * (x0 * cos(WD * a) + (V0 + ZT * WN * x0) / WD * sin(WD * a)); };
    const footAt = (i, t) => { const L = FFI[i]; let k = 0; while (k + 1 < L.length && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1], since = t - max(a.t, tc);
      const q = { p: [a.x, 0, a.z], lin: [a.x, a.z], lift: since < 2 ? 0.5 * Math.exp(-since / 0.09) : 0, toe: LD && a.t < -1e8 && since < 2 ? 12 * Math.exp(-since / 0.09) : 0, sw: 0, yw: a.yw };   /* tærne lander først, og hælen synker ned når vekten kommer på */
      if (LD && t < tc) { const rk = sm5((t - (tD - 0.25)) / (LD.fall + 0.1)), ext = mix(EXTH[0], EXTH[1], rk), y = airY(t) - (THY + ext + SOLE) * SC, f = 0.85 * SC * (1 - rk);
        q.p = [a.x + f * sin(a.yw), max(0, y), a.z + f * cos(a.yw)]; q.lift = mix(0.55, 0.5, rk); q.toe = mix(34, 12, rk); q.air = 1; return q; }
      if (!b) return q; const u = (t - (b.t - b.T)) / b.T; if (u <= 0) return q; q.lin = [mix(a.x, b.x, u), mix(a.z, b.z, u)];
      const d = Math.hypot(b.x - a.x, b.z - a.z), H = b.h || min(1.0, 0.45 + 0.1 * d), R0 = 0.2; q.sw = sin(PI * u);
      if (u < R0) { q.lift = max(q.lift, 0.9 * sm5(u / R0)); return q; }
      const v = (u - R0) / (1 - R0), s = EZ.h(v); q.air = 1; q.yw = a.yw + wrap(b.yw - a.yw) * sm5(v);
      q.p = [mix(a.x, b.x, s), H * Math.pow(sin(PI * v), v < 0.5 ? 1.5 : 1), mix(a.z, b.z, s)]; q.lift = mix(0.9, 0.2, sm5(v)); q.toe = v < 0.6 ? 40 * sin(PI * v / 0.6) : -10 * sin(PI * (v - 0.6) / 0.4); return q; };
    const psiRaw = t => { const a = footAt(0, t).yw, b = footAt(1, t).yw; return a + wrap(b - a) / 2; }, PSI = X.follow(psiRaw, { f: 0.7, z: 1, t0 });
    /* hoftene: mellom føttene, over foten som står når den andre er i lufta, og de følger som en tung fjær */
    const hipRaw = t => { const A = footAt(0, t), B = footAt(1, t), ps = psiRaw(t), lat = -0.6 * (A.sw - B.sw), ho = 0.36 * SC; return [(A.lin[0] + B.lin[0]) / 2 + ho * sin(ps) + lat * cos(ps), (A.lin[1] + B.lin[1]) / 2 + ho * cos(ps) - lat * sin(ps)]; };
    const HIP = X.follow(hipRaw, { f: 0.85, z: 1, t0, mf: 1 });
    const stepK = (t, tau) => { let b = 0; for (const s of STEPS) { const a = t - s.t; if (a > 0 && a < 4) b += bump2(a / tau); } return b; };
    const strideRaw = t => { const A = footAt(0, t), B = footAt(1, t), ps = psiRaw(t); return max(-1, min(1, ((A.p[0] - B.p[0]) * sin(ps) + (A.p[2] - B.p[2]) * cos(ps)) / (2.6 * SC))); }, STRIDE = X.follow(strideRaw, { f: 1.3, z: 0.9, t0 });
    const SWAY = X.follow(t => footAt(0, t).sw - footAt(1, t).sw, { f: 1.5, z: 0.8, t0 });
    /* vekten på holdningene, hørt av hver kroppsdel med sitt etterslep */
    const wAt = (n, t, lag) => TR[n](t - lag * (LG[n] == null ? 1 : LG[n]));
    const blend = (t, keys) => { const P = {}; for (const k of keys) P[k] = Array.isArray(BASE[k]) ? BASE[k].slice() : BASE[k];
      for (const n of POSES) { const L = PLIST[n]; let lw = -1, w = 0; for (const e of L) { if (P[e[0]] === undefined) continue; if (e[3] !== lw) { lw = e[3]; w = wAt(n, t, lw); } if (!w) continue; if (e[1] < 0) P[e[0]] += w * e[2]; else P[e[0]][e[1]] += w * e[2]; } }
      return P; };
    /* pusten: inn litt fortere enn ut, rundt 3,4 s per pust (SV-kampen: vingene løftes og senkes 5–10°, og hodet står stille) */
    const brPh = t => TAU * (t / 3.4) + 0.5 * sin(TAU * t / 19) - 1.2, breath = t => { const p = brPh(t); return sin(p + 0.4 * sin(p)) * (1 - 0.85 * c01(tr('brk')(t))); };
    /* vingene gjennom en fjær (overskudd, og så ro), og fjærplatene gjennom en mykere fjær etter den */
    const wingRaw = t => { const P = blend(t, ['w', 'fe', 'sh']), b = breath(t - 0.3), lk = LD ? bump2((t - tc) / 0.2) : 0; return [P.w[0] + 3.6 * b, P.w[1] + 0.8 * b, P.w[2], P.w[3] - 1.5 * b, P.w[4], P.w[5], P.w[6], P.fe[0] + 1.5 * b, P.fe[1], P.sh + 1.2 * b]; };
    const WSP = X.follow(wingRaw, { f: 2.5, z: 0.6, t0 }), FSP = X.follow(t => { const w = WSP(t); return [w[0] + w[7], w[1] + w[8]]; }, { f: 1.25, z: 0.4, t0 });
    /* blikket: punktet glir mykt fra det forrige til det neste, hodet følger som en fjær, og halsen tregere: hodet er framme først */
    const GZ = (o.gaze || []).slice().sort((a, b) => a[0] - b[0]);
    const hipY = t => (LD && t < tc ? airY(t) : (LD ? landY(t - tc) : HS) - 0.42 * Math.pow(strideRaw(t), 2) - 0.12 * stepK(t, 0.16));
    const fwdPt = t => { const h = hipRaw(t), ps = psiRaw(t); return [h[0] + 60 * sin(ps), hipY(t) + 4.2, h[1] + 60 * cos(ps)]; };
    const gazePt = t => { let p = fwdPt(t); for (const g of GZ) { if (t <= g[0]) break; const q = g[2] || fwdPt(t); p = mix3(p, q, sm5((t - g[0]) / g[1])); } return p; };
    const aimRaw = t => { const p = gazePt(t), h = hipRaw(t), ps = psiRaw(t), hx = h[0] + 2.2 * sin(ps), hz = h[1] + 2.2 * cos(ps), dx = p[0] - hx, dy = p[1] - (hipY(t) + 5.2), dz = p[2] - hz; return [wrap(Math.atan2(dx, dz) - ps) / RAD, Math.atan2(dy, Math.hypot(dx, dz)) / RAD]; };
    const AIMH = X.follow(aimRaw, { f: 1.35, z: 0.78, t0 }), AIMN = X.follow(aimRaw, { f: 0.7, z: 0.95, t0 });
    /* kroppens egne vinkler (uten det som henger etter), til kjedene: [bøy, gir] i radianer for roten og for hodet */
    const rootAng = t => { const P = blend(t, ['lean', 'pel']); return [(P.lean + P.pel[0]) * RAD - 0.05 * (hipY(t) - HS), PSI(t) - 7 * RAD * STRIDE(t), 0]; };
    const headAng = t => { const a = AIMH(t), P = blend(t, ['n', 'tor', 'lean']); return [(P.lean + P.tor[0] + P.n[0] + P.n[1] + P.n[2] + P.n[3] - a[1]) * RAD, PSI(t) + a[0] * RAD, 0]; };
    const TCH = X.chain({ n: 8, drive: rootAng, f: 0.9, fo: 0.9, z: 0.42, lim: 0.32, t0 }), HCH = X.chain({ n: 6, drive: headAng, f: 1.1, fo: 0.88, z: 0.5, lim: 0.34, t0 });
    const SINK = X.follow(t => blend(t, ['sink', 'fwd']).sink, { f: 1.9, z: 0.8, t0 }), FWD = X.follow(t => blend(t, ['sink', 'fwd']).fwd, { f: 1.3, z: 0.85, t0 });
    const pose = t => { const A = footAt(0, t), B = footAt(1, t), hp = HIP(t), psi = PSI(t), st = STRIDE(t), sw = SWAY(t), br = breath(t), brL = breath(t - 0.3), lk = stepK(t, 0.2), air = LD && t < tc ? 1 : 0;
      const nz = (s, hz) => X.noise(t, s, hz), shk = tr('shake')(t), Q = blend(t, ['lean', 'roll', 'pel', 'tor', 'n', 'jaw', 'tp']), fw = FWD(t), idle = air ? 0 : 1;
      const ws = 0.2 * idle * nz(11, 0.13), P = { psi, F: [A, B] };   /* ws: han flytter vekten sakte fra fot til fot når han står */
      P.hip = [hp[0] + fw * sin(psi) + ws * cos(psi), hipY(t) - SINK(t) - 0.07 * br * idle, hp[1] + fw * cos(psi) - ws * sin(psi)];
      P.lean = Q.lean + 1.4 * lk + 0.5 * br; P.roll = Q.roll - 3.5 * ws;
      P.pel = [Q.pel[0] - 0.5 * br, -7 * st, -2.4 * sw]; P.tor = [Q.tor[0] - 3.4 * br - 1.0 * lk, 5 * st + 0.7 * nz(13, 0.17), 2.0 * sw + 4 * ws];   /* brystet løftes når han puster inn */
      /* halsen og hodet: holdningen, pusten (halsen gir etter så hodet står stille), og blikket */
      const ah = AIMH(t), an = AIMN(t), NW = [0.2, 0.26, 0.3];
      P.n = Q.n.map((v, i) => v + (i === 0 ? 1.7 * br : i === 1 ? 1.1 * br : i === 2 ? 0.6 * br : 0) + (i < 3 ? -NW[i] * 0.7 * an[1] : 0));
      P.ny = [0, 1, 2, 3].map(i => i < 3 ? NW[i] * an[0] : ah[0] - 0.76 * an[0]); P.n[3] += -(ah[1] - 0.532 * an[1]);
      P.hroll = 0.12 * (ah[0] - an[0]) + 1.6 * shk * nz(31, 7.5); P.aim = [ah[0] + 1.6 * shk * nz(32, 9), ah[1] + 1.1 * shk * nz(33, 8)]; P.hn3 = Q.n[3] - BASE.n[3];
      P.jaw = Q.jaw + 1.6 * shk * nz(34, 11) + 0.5 * max(0, -br);
      /* vingene: høyre et bilde etter venstre, så de aldri går helt likt; klørne lever */
      const wing = i => { const w = WSP(t - (i ? 0.05 : 0)), fq = FSP(t - (i ? 0.05 : 0));
        P[i ? 'wr' : 'wl'] = [w[0] + (i ? -1.5 : 1.5) + 1.0 * nz(41 + i, 0.19) * idle + 1.2 * shk * nz(45 + i, 6.3), w[1] + (i ? 1.5 : -1) + 2.2 * (i ? -1 : 1) * st, w[2], w[3], w[4], w[5] + 2.2 * shk * nz(47 + i, 7.1), w[6] + 4 * nz(43 + i, 0.23)];
        P[i ? 'fr' : 'fl'] = [w[7] + 0.9 * (fq[0] - w[0] - w[7]), w[8] + 0.8 * (fq[1] - w[1] - w[8])]; };
      wing(0); wing(1); P.sh = WSP(t)[9];
      /* halen: holdningen, og kjeden som henger etter kroppen; tuppen lever litt når han står */
      const tc2 = TCH.at(t), TW = [0.5, 0.7, 1, 1, 1, 1, 1, 1];
      P.tp = Q.tp.map((v, i) => v + TW[i] * tc2[i][0] / RAD + (i < 2 ? -0.4 * brL : 0)); P.ty = TW.map((w, i) => w * tc2[i][1] / RAD + (i > 1 ? 1.0 * sin(TAU * 0.11 * t - 0.5 * (i - 2)) * idle : 0));
      /* manen: henger etter hodet, og løftes og flagrer i brølet */
      const hc = HCH.at(t); P.hp = hc.map((r, i) => r[0] / RAD * 0.6 + 0.7 * sin(TAU * 0.17 * t - 0.55 * i) + shk * (1.5 + 0.9 * i + 2.2 * X.noise(t - 0.05 * i, 51, 5.5))); P.hy = hc.map((r, i) => r[1] / RAD * 0.6 + 1.6 * shk * X.noise(t - 0.05 * i, 53, 4.7));
      P.blink = tr('blink')(t); P.br = br; P.shk = shk; P.air = air; return P; };
    return { pose, steps: STEPS, footAt, hip: HIP, hipY, psi: PSI, tr, breath, gazePt, tc, V0 }; };
  /* hodet siktes: etter at kroppen er satt, måles hvor hodet faktisk peker, og resten legges på hodets eget ledd (to runder holder). Holdningens eget nikk (hn3:
     haka ned eller snuten opp) legges oppå siktet. */
  const aimHead = (S, P) => { const G = S.G, T = S.T, a = P.aim; if (!a) return; const ps = P.psi + a[0] * RAD, pt = (a[1] - (P.hn3 || 0)) * RAD, cp = cos(pt), want = G.dirFig([sin(ps) * cp, sin(pt), cos(ps) * cp]).normalize();
    for (let it = 0; it < 2; it++) { const fw = new T.Vector3(0, 0, 1).applyQuaternion(G.Dabs('Head')); const dy = wrap(Math.atan2(want.x, want.z) - Math.atan2(fw.x, fw.z)) / RAD, dp = (Math.asin(max(-1, min(1, fw.y))) - Math.asin(max(-1, min(1, want.y)))) / RAD;
      P.ny[3] = max(-40, min(40, P.ny[3] + dy * 0.9)); P.n[3] = max(-42, min(44, P.n[3] + dp * 0.9)); setBody(S, P); } };
  const setRs = (S, perf, t) => { const W = dbg(), P = perf.pose(t); if (W.RSP) W.RSP(P, t, BASE, PO); setBody(S, P); if (!W.RSNOAIM) aimHead(S, P); return P; };
  /* øynene som i spillet: blå og åpne, et blunk der sporet sier det, og et rolig lys som aldri er sterkere enn hodet rundt (huden rundt øyet ligger i øyeteksturen) */
  const eyes = (S, P, lum) => { S.f.eye(0, P.blink > 0.5 ? 0.5 : P.blink > 0.15 ? 0.75 : 0, 0.08 * (lum == null ? 1 : lum)); };
  const blinks = ts => ts.map(t => [[t - 0.05, 0], [t, 1, 'l'], [t + 0.1, 1], [t + 0.18, 0, 'l']]);
  const mkFig = (K, T, S) => { const gl = K.model('reshiram'); if (!gl) throw new Error('reshiram.glb mangler i pakken'); const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); };

  /* KLIPPENE (0 = slaget). Vingeslaget fra møtet i SV: opp i V-en, ut og ned under vannrett på et øyeblikk, og opp igjen, rundt 2 s i alt. */
  const CLIP = {
    beatUp: [[-1.7, 0], [-0.66, 1], [-0.5, 1], [-0.06, 0, 'i'], [0.3, 0], [1.3, 0.6, 'h'], [1.9, 0.5], [3.1, 0]], beatDn: [[-0.52, 0], [0.0, 1, 'i'], [0.26, 0.9], [1.15, 0, 'h']],
    /* brølet (0 = lyden): samlingen (coil), og så kastet opp og bak; kjeven åpnes på lyden, og skjelvet varer så lenge brølet varer */
    coil: [[-1.25, 0], [-0.45, 1], [-0.12, 1], [0.12, 0, 'h']], roar: [[-0.16, 0], [0.14, 1, 'o'], [2.2, 0.94, 'l'], [3.5, 0]], shake: [[-0.02, 0], [0.14, 1], [1.9, 0.8, 'l'], [2.5, 0]], brk: [[-1.2, 0], [-0.8, 1], [2.4, 1], [3.1, 0]] };

  /* ---------- BEVEGELSESPRØVEN ('c3:643m'): fullt lys, et rutenett på gulvet (to meter per rute) og en stolpe på 1,8 m som mål. ---------- */
  const LABF = `varying vec3 vW; uniform vec4 uFt; uniform vec2 uFtK;
${CO}
void main(){ vec2 w = vW.xz, g = abs(fract(w / 2. + .5) - .5) * 2.; float dc = length(cameraPosition - vW), ln = 1. - smoothstep(0., .02 + dc * .0012, min(g.x, g.y)), ch = mod(floor(w.x / 2.) + floor(w.y / 2.), 2.);
  vec3 col = mix(vec3(.2, .22, .27), vec3(.235, .255, .31), ch) * (1. - .35 * ln); vec2 a = w - uFt.xy, b = w - uFt.zw; col *= 1. - .5 * max(uFtK.x * exp(-dot(a, a) / 3.), uFtK.y * exp(-dot(b, b) / 3.));
  col = mix(col, vec3(.1, .11, .14), smoothstep(40., 130., dc)); gl_FragColor = vec4(col, 1.); }`;
  const MT = { LAND: 2.9, LOOK: [5.0, 6.5, 7.9, 9.0], STEP: [10.3, 11.4], BEAT: 14.2, RISE: 16.6, FIRE: 19.6, FEND: 22.3, ROAR: 25.6, LEN: 29.6 };
  const HF = 1.16 * SC;   /* halve avstanden mellom føttene */
  const MPERF = (() => { let p = null; return () => p || (p = mkPerf({ t0: -1, feet: [[HF, -4.4, 0], [-HF, -4.4, 0]], land: { tc: MT.LAND, y0: 26, tA: -0.6, hov: 3.0, fall: 0.78 },
    steps: [{ t: MT.STEP[0], f: 0, x: HF * 0.9 + 0.5, z: -3.3, yw: 0.42, T: 1.0 }, { t: MT.STEP[1], f: 1, x: -HF * 0.8 + 1.2, z: -3.6, yw: 0.42, T: 1.0 }],
    gaze: [[0, 0.1, [0, 0, 4]], [MT.LAND + 0.5, 1.2, null], [MT.LOOK[0], 1.1, [24, 5, 17]], [MT.LOOK[1], 1.5, [-22, 11, 22]], [MT.LOOK[2], 1.2, [10, 26, 30]], [MT.LOOK[3], 1.1, [26, 4, 20]], [MT.STEP[1] + 0.6, 1.0, null], [MT.RISE - 0.3, 1.0, [26, 7, 30]], [MT.FIRE - 0.5, 0.5, [30, 1.5, 40]], [MT.FIRE + 0.3, 2.2, [22, 10, 44]], [MT.FEND + 0.4, 1.0, null], [MT.ROAR - 1.2, 0.7, [20, 10, 45]], [MT.ROAR + 2.9, 1.0, null]],
    tracks: { desc: [[[-9, 1], [MT.LAND - 0.85, 1], [MT.LAND - 0.3, 0, 'h']]], drop: [[[MT.LAND - 0.95, 0], [MT.LAND - 0.3, 1], [MT.LAND - 0.02, 1], [MT.LAND + 0.1, 0, 'h']]], land: [[[MT.LAND - 0.03, 0], [MT.LAND + 0.2, 1, 'o'], [MT.LAND + 0.45, 0.8], [MT.LAND + 1.9, 0]]],
      wUp: [at(MT.BEAT, CLIP.beatUp)], wDn: [at(MT.BEAT, CLIP.beatDn)],
      rise: [[[MT.RISE - 0.2, 0], [MT.RISE + 1.5, 1], [MT.FIRE - 0.5, 1], [MT.FIRE + 0.05, 0, 'i']]], inhale: [[[MT.FIRE - 1.9, 0], [MT.FIRE - 0.55, 1], [MT.FIRE - 0.25, 1], [MT.FIRE + 0.05, 0, 'i']]],
      fire: [[[MT.FIRE - 0.22, 0], [MT.FIRE + 0.12, 1, 'o'], [MT.FEND, 0.92, 'l'], [MT.FEND + 1.5, 0]]],
      coil: [at(MT.ROAR, CLIP.coil)], roar: [at(MT.ROAR, CLIP.roar)],
      shake: [at(MT.ROAR, CLIP.shake), [[MT.FIRE, 0], [MT.FIRE + 0.15, 0.7], [MT.FEND - 0.2, 0.55, 'l'], [MT.FEND + 0.2, 0]]], brk: [at(MT.ROAR, CLIP.brk), [[MT.FIRE - 1.9, 0], [MT.FIRE - 1.5, 1], [MT.FEND, 1], [MT.FEND + 0.7, 0]]],
      blink: blinks([MT.LAND + 1.4, MT.LOOK[0] + 0.1, MT.LOOK[1] + 0.15, MT.LOOK[3] + 0.1, 13.0, MT.FEND + 0.8, MT.ROAR + 3.2]) } })); })();
  const ENVM = { rim: '#ffffff', glow: '#000000', fog: '#1a1c22', glowH: 1, ink: '#10131c' };
  const labLight = S => { const U = K.U(); U.uFog.value.set(300, 900, 0.2); U.uKey.value.set(0.45, 0.8, 0.4).normalize(); U.uRim.value.set(-0.3, 0.35, -1).normalize(); U.uShC.value.setRGB(0.5, 0.54, 0.64); U.uKeyC.value.setRGB(1.0, 1.0, 1.02); U.uRimK.value = 0.25;
    S.f.set('uMul', [1, 1, 1]); S.f.set('uKf', nrm([0.45, 0.8, 0.4])); };
  G3D.def('c3:643m', { len: MT.LEN, hold: 0, R: MT.ROAR, fig: 2, models: ['reshiram'], edge: null, env: ENVM,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; S.LF = { uFt: K.uv(new T.Vector4(0, 0, 0, 0)), uFtK: K.uv(new T.Vector2(0, 0)) };
      const g = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), K.shader(VSD, LABF, S.LF)); g.frustumCulled = false; S.scene.add(g);
      const bk = new T.Mesh(new T.SphereGeometry(300, 16, 8), K.shader(VSD, `varying vec3 vW; void main(){ float h = normalize(vW).y; gl_FragColor = vec4(mix(vec3(.1, .11, .14), vec3(.02, .025, .035), smoothstep(0., .5, h)), 1.); }`, {}, { side: T.BackSide, depthWrite: false })); bk.frustumCulled = false; bk.renderOrder = -10; S.scene.add(bk);
      const pole = new T.Mesh(new T.BoxGeometry(0.5, 1.8, 0.5).translate(9, 0.9, -8), K.shader(VSD, `varying vec3 vW; void main(){ gl_FragColor = vec4(vec3(.85, .45, .2) * (.6 + .4 * step(.9, vW.y)), 1.); }`, {})); pole.frustumCulled = false; S.scene.add(pole);
      mkFig(K, T, S); return S; },
    act(S, t) { const pf = MPERF(), P = setRs(S, pf, t); labLight(S); eyes(S, P); S.P = P; S.rw = c01((t - MT.ROAR + 0.03) / 0.12) * (1 - sm5((t - MT.ROAR - 2.2) / 0.5)); S.LF.uFt.value.set(P.F[0].p[0], P.F[0].p[2], P.F[1].p[0], P.F[1].p[2]); S.LF.uFtK.value.set(Math.exp(-P.F[0].p[1] * 1.4), Math.exp(-P.F[1].p[1] * 1.4)); },
    shots: [[0, (S, u, a, t) => { const W = dbg(), h = MPERF().hip(t), y = min(14, MPERF().hipY(t)), q = W.SKCAM || [25, 3.4, h[1] + 24, h[0] - 0.4, 1.8 + y, h[1] - 0.5, 31];   /* kameraet står 3/4 fra siden og følger ham rolig */ K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; if (W.HOOK) W.HOOK(S, t); }]] });
  const SKIN = { bg: '#080b12', top: '#e8f0ff', bot: '#3a4a7a', cap: '#c4d4ff', grad: ['#ffffff', '#dfe8ff', '#94b1ff'], lv: '#eef3ff', ink: [8, 10, 18] };
  X.reg('c3:643m', { spid: 643, skin: SKIN, cues: [[MT.ROAR, 'cry']], look(S, t, P) { P.bloom = 0; P.vig = 0; P.grain = 0; } });

  /* ================= FILMEN 'c3:643' «Ovenfra» (runde 2, 10.12 natt) =================
     Tronsalen i N's Castle om natta. Taket er revnet, og månen står i hullet. Vi står ved den tomme tronen. Han synker ned gjennom taket med vingene ute, lander
     på låtas smell, blåser støvet gjennom skipet med ett vingeslag, ser tronen og så oss, og lader: turbinen tennes, ilden suges inn i en kule foran munnen, og
     Blue Flare feier gjennom skipet, sprekker tronen, blåser ut det store vinduet og brenner seg inn i veggen. Veggen sprenges, hvelvet raser, og han brøler mellom
     brannene han selv har tent. Han går aldri: føttene står der han landet.
     Jazz om v1: «Gjøre rashiram mer action, blir kleint og stille også når han skal lade opp å skyte flammen. Flammene rundt må også gjøres bedre. Og blir litt for
     lenge stille.» Derfor: oppladningen er 2,5 s og bygger seg opp slag for slag, strålen står i nesten sju sekunder og gjør tre ting, og det skjer noe hele veien.
     Salen: gulvet y = 0, skipet langs z. Tronen står på en trapp mot −z (veggen bak den er ZT), og porten er langt borte i mørket mot +z. */
  /* ---------- TIDENE: én tabell. SONG er tidene i introlåta «N's Dragon» (kartet i briefen, målt); filmens klokke starter PRE sekunder før låta (def.at = −PRE). ---------- */
  const PRE = 2.4, s2t = s => PRE + s;
  const SONG = { HOLE: 3.45, BANG: 4.30, BEAT: 6.6, EYE: 10.40, B1: 11.65, B2: 12.90, FIRE: 14.15, WIN: 17.90, OFF: 18.2, GATH: 18.3, THROW: 22.72, BLAST: 23.22, CRASH: 26.93, ROAR: 29.77, NAME: 32.5, AUTO: 41.0 };
  const Q = {}; for (const k in SONG) Q[k] = s2t(SONG[k]); Q.LEN = Q.NAME + 1.8;

  /* ---------- SALEN ---------- */
  const HW = 22, HC = 30, PX = 13, ZT = -44, ZG = 64, DZ = -30, DY = 2.4, PZ = [-28, -16, -4, 8, 20, 32, 44, 56];
  const MOON = nrm([-0.15, 0.95, -0.27]), HOLE = [-3, -10, 12.5];   /* månen (retningen mot den) · hullet i hvelvet: midten (x, z) og radien */
  const LAND = [0, -4], PSI = PI - 0.3, FW = [sin(PSI), cos(PSI)], LF = [cos(PSI), -sin(PSI)];   /* der han lander, og kursen: mot tronen, litt til siden så vi ser ham 3/4 */
  const FMID = [LAND[0] - 0.36 * SC * FW[0], LAND[1] - 0.36 * SC * FW[1]], FEET = [[FMID[0] + HF * LF[0], FMID[1] + HF * LF[1], PSI], [FMID[0] - HF * LF[0], FMID[1] - HF * LF[1], PSI]];
  const THR = [0, DY, -36.5], WIN = [0, 15, ZT], US = [-4.4, 6.0, -43];   /* tronen · det store vinduet · der vi står */
  /* strålens mål over tiden (0–1 fra FIRE til OFF): gulvet foran ham, gjennom skipet til trappa, over tronen, opp veggen til vinduet (på WIN), og så ut gjennom det */
  const F0 = [LAND[0] + 9 * FW[0], 0, LAND[1] + 9 * FW[1]], S0 = [0.4, 0, DZ + 0.4];
  const BPATH = [[0, F0], [0.28, S0], [0.42, [0, 4.6, -36.3]], [0.5, [0, 6.2, ZT + 0.6]], [0.926, [0, 14.8, ZT + 0.5]], [0.95, [0.2, 15, ZT - 8]], [1, [1, 15.8, ZT - 34]]];
  const SUN0 = [LAND[0] + 2 * FW[0], 21, LAND[1] + 2 * FW[1]], SUNH = [0, 11, ZT + 3];   /* Fusion Flare: der kula samles over ham, og der den treffer */
  const beamK = t => c01((t - Q.FIRE) / (Q.OFF - Q.FIRE));
  const beamB = t => { const s = beamK(t); let i = 0; while (i < BPATH.length - 2 && s > BPATH[i + 1][0]) i++; const a = BPATH[i], b = BPATH[i + 1], k = EZ.h((s - a[0]) / (b[0] - a[0])); return mix3(a[1], b[1], k); };
  const tAtS = s => Q.FIRE + s * (Q.OFF - Q.FIRE), TB = tAtS(0.42);   /* TB: tronen sprekker */
  /* brannene: [x, y, z, bredde, høyde, tennes, varer (0 = blir stående), frø]. Bare der strålen har gått og truffet, og der glødende biter landet etter sprengningen.
     0–13 ildveggen i skipet (tett, så den står som en vegg) · 14–18 trappa og tronen · 19–21 haugene etter sprengningen · 22–24 der brennende biter landet */
  const NAVE = 14, FIRES = (() => { const L = [];
    for (let i = 0; i < NAVE; i++) { const u = (i + 0.5) / NAVE, p = mix3(F0, S0, u), keep = i === 7 || i === 2; L.push([p[0] + (rnd(i, 3) - 0.5) * 1.8, 0, p[2], keep ? 7.5 : 5.6 + 2 * rnd(i, 5), keep ? 9 : 7 + 3.5 * rnd(i, 7), tAtS(0.28 * EZ.h(u)) + 0.04, keep ? 13 : 3 + 6.5 * rnd(i, 9), rnd(i, 11)]); }
    L.push([-2.2, 1.2, -31.6, 4.8, 6, tAtS(0.3), 0, 0.31], [2.4, 1.8, -32.4, 4.4, 5.5, tAtS(0.33), 8, 0.57], [0, DY, -36.2, 7.5, 10.5, TB - 0.15, 0, 0.73], [-3.4, DY, -42.6, 5.4, 8, tAtS(0.56), 6, 0.12], [3.6, DY, -42.8, 5.8, 9, tAtS(0.58), 0, 0.44]);
    L.push([-6.5, DY, -35.5, 7, 9, Q.BLAST + 0.9, 0, 0.21], [6.2, DY, -36, 7.5, 10, Q.BLAST + 1.2, 0, 0.67], [0.5, 3.2, -41, 10, 13, Q.BLAST + 0.6, 0, 0.9]);
    L.push([-9, 0, -9, 6, 7.5, Q.BLAST + 1.9, 0, 0.38], [7.5, 0, -1, 6.5, 8.5, Q.BLAST + 1.6, 0, 0.52], [-10, 0, 2, 6, 8, Q.BLAST + 2.2, 0, 0.83]);
    /* runde 2, Fusion Flare: 25–28 ilden som bryter ut ved føttene hans mens kula samles · 29–34 ildsøylene som slår opp gjennom skipet når kula treffer */
    [[-5.4, 1.6], [5.4, 1.2], [-6.6, -2.6], [6.4, -3.0]].forEach((q, i) => { const tn = Q.GATH + 0.3 + 0.25 * i; L.push([LAND[0] + q[0], 0, LAND[1] + q[1], 3.6, 4 + 1.4 * rnd(i, 13), tn, Q.THROW - tn - 0.9, rnd(i, 15)]); });
    for (let i = 0; i < 6; i++) L.push([(i % 2 ? 1 : -1) * (3.2 + 2.2 * rnd(i, 17)), 0, -33 + 4.4 * i, 4.6, 15 + 5 * rnd(i, 19), Q.BLAST + 0.12 + 0.1 * i, 0.25, rnd(i, 21)]);
    return L; })();
  const STRM = [[25, 0.35, 0.5], [26, 0.55, 0.5], [27, 0.75, 0.46], [28, 0.95, 0.46], [2, 0.7, 0.66], [7, 1.0, 0.7], [14, 1.3, 0.72], [16, 1.6, 0.76]];   /* ildstrømmene opp i kula: [brann, forsinkelse etter GATH, bredde] */
  const fireHeat = (F, t) => { const a = t - F[5]; if (a < 0) return 0; const up = sm5(a / 0.25), cool = 1 + 0.9 * Math.exp(-a / 2.6), die = F[6] ? 1 - sm5((a - F[6]) / 1.8) : 1; return up * cool * die * (0.92 + 0.08 * sin(a * 3.1 + F[7] * 20)); };
  /* bannerne langs skipet: [x, z]. De fire nærmest tronen tar fyr nederst (gnistene fra vinduet, så sprengningen) og brenner oppover. */
  const BANN = [[-PX + 0.2, -22], [PX - 0.2, -22], [-PX + 0.2, -10], [PX - 0.2, -10], [-PX + 0.2, 2], [PX - 0.2, 2], [-PX + 0.2, 14], [PX - 0.2, 14]], BIGN = [Q.WIN + 0.4, Q.WIN + 0.9, Q.BLAST + 0.5, Q.BLAST + 0.9];
  const bannBurn = (i, t) => i > 3 ? 0 : c01((t - BIGN[i]) / 6);

  /* ---------- Skyggerne ---------- */
  /* stedets lys: det svake lyset i salen, måneskinnet gjennom hullet (med skyggen hans på gulvet), og fire lys fra ilden */
  const LG = `uniform vec3 uMoonD, uMoonC, uAmb, uL0C, uL1C, uL2C, uL3C; uniform vec4 uHole, uHole2, uSh, uShW, uL0, uL1, uL2, uL3;
float hole1(vec2 q, vec4 H){ vec2 d = q - H.xy; float a = atan(d.y, d.x), r = H.z * (1. + .16 * sin(a * 3. + 1.) + .1 * sin(a * 7. + 2.3) + .06 * sin(a * 13.)); return (1. - smoothstep(r - H.w, r + H.w, length(d))) * step(.01, H.z); }
float holeK(vec2 q){ return max(hole1(q, uHole), hole1(q, uHole2)); }
float moonK(vec3 p){ return holeK(p.xz + uMoonD.xz / uMoonD.y * (30. - p.y)) * step(p.y, 30.5); }
float shadowK(vec3 p){ vec2 d = p.xz - uSh.xy; vec2 l = vec2(d.x * uShW.z - d.y * uShW.w, d.x * uShW.w + d.y * uShW.z); float b = uSh.z, ax = abs(l.x);
  float body = 1. - smoothstep(1. - b * .12, 1. + b * .12, length(vec2(l.x / 2.4, (l.y + 2.4) / 5.8)));
  float wing = (1. - smoothstep(uShW.x - b, uShW.x + b, ax)) * (1. - smoothstep(-b, b, abs(l.y - .6 + ax * .12) - uShW.y * (1. - .55 * ax / max(uShW.x, 1.))));
  return max(body, wing) * uSh.w * step(p.y, 3.); }
vec3 pl(vec3 p, vec3 n, vec4 L, vec3 c, float R){ vec3 d = L.xyz - p; return c * L.w * max(dot(n, normalize(d)) * .7 + .3, 0.) / (1. + dot(d, d) / R); }
vec3 hallLight(vec3 p, vec3 n, vec3 alb){ float mk = moonK(p) * (1. - shadowK(p));
  vec3 c = uAmb * (.55 + .45 * n.y) + uMoonC * max(dot(n, uMoonD), 0.) * mk;
  c += pl(p, n, uL0, uL0C, 70.) + pl(p, n, uL1, uL1C, 170.) + pl(p, n, uL2, uL2C, 480.) + pl(p, n, uL3, uL3C, 120.); return alb * c; }
`;
  const RAMP = `vec3 ramp(float T){ vec3 c = mix(vec3(.25, .02, 0.), vec3(1., .42, 0.), smoothstep(.05, .4, T)); c = mix(c, vec3(1., .86, .5), smoothstep(.4, .75, T)); c = mix(c, vec3(1., .98, .92), smoothstep(.75, 1.05, T)); return mix(c, vec3(.58, .69, 1.), smoothstep(1.1, 1.6, T)); }
`;
  /* stein: blokker i forband med fuger */
  const STF = `varying vec3 vW, vN; uniform vec3 uSt;
${CO}
${LG}
void main(){ vec3 n = normalize(vN); vec2 q = abs(n.y) > .6 ? vW.xz : (abs(n.x) > .6 ? vW.zy : vW.xy); vec2 b = q / vec2(2.4, 1.2); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b);
  float mort = smoothstep(0., .05, min(min(f.x, 1. - f.x) * 2., min(f.y, 1. - f.y))), tone = .78 + .22 * h21(floor(b)), gr = fbm(q * .9);
  vec3 col = hallLight(vW, n, uSt * tone * (.75 + .5 * gr) * (.5 + .5 * mort)); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* gulvet: heller, løperen midt i skipet, sprekkene der han landet, og sporet etter strålen (svidd, med glødende rand som kjølner) */
  const FLF = `varying vec3 vW; uniform vec4 uCrk, uSc0, uPul; uniform vec3 uScK;
${CO}
${LG}
void main(){ vec2 w = vW.xz; vec2 g = w / 2.2, f = fract(g); float gap = smoothstep(0., .035, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y))), ch = mod(floor(g.x) + floor(g.y), 2.);
  float gr = fbm(w * .7), run = 1. - smoothstep(3.1, 3.3, abs(w.x));
  vec3 alb = mix(vec3(.26, .27, .32), vec3(.33, .34, .4), ch) * (.7 + .5 * gr) * (.45 + .55 * gap);
  vec3 carp = vec3(.045, .07, .2) * (.7 + .5 * fbm(w * 3.)) * (1. - .5 * smoothstep(2.6, 3., abs(w.x)) * step(abs(w.x), 3.05)); alb = mix(alb, carp, run);
  /* sprekkene i nedslaget */
  vec2 dc = w - uCrk.xy; float rc = length(dc); vec3 v = voro(w * .42 + 3.); float e = v.y - v.x, ck = (1. - smoothstep(.015, .06, e)) * (1. - smoothstep(uCrk.z * .55, uCrk.z, rc + 1.6 * (gr - .5))) * step(.01, uCrk.z);
  alb *= 1. - .8 * ck; alb *= 1. - .35 * (1. - smoothstep(0., uCrk.z * .7, rc)) * step(.01, uCrk.z);
  /* sporet etter strålen */
  vec2 pa = uSc0.xy, ba = uSc0.zw - pa; float u = clamp(dot(w - pa, ba) / dot(ba, ba), 0., 1.), ds = length(w - pa - ba * u), wd = 2.1 + 1.3 * (fbm(w * .5 + 7.) - .5) + .7 * u;
  float son = step(u, uScK.x) * step(.001, uScK.x), sc = (1. - smoothstep(wd * .7, wd, ds)) * son, rim = smoothstep(wd * .35, wd * .8, ds) * (1. - smoothstep(wd * .8, wd * 1.05, ds)) * son;
  alb = mix(alb, vec3(.012, .011, .012), sc * .92);
  vec3 col = hallLight(vW, vec3(0., 1., 0.), alb);
  float hot = uScK.y * (rim * (.5 + .5 * fbm(w * 2.3)) + sc * (1. - smoothstep(.02, .08, e)) * .8);
  col += mix(vec3(1., .3, .04), vec3(.6, .72, 1.), uScK.z) * hot * 1.3 + vec3(1., .45, .1) * ck * uCrk.w;
  { float pr = exp(-pow((rc - uPul.x) / (1.2 + .05 * uPul.x), 2.)) * uPul.y; col += mix(vec3(1., .5, .12), vec3(.55, .7, 1.), uPul.z) * pr * (.3 + .7 * (1. - gap) + ck); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* hvelvet: en flate med hullet i (måneskinnet bruker samme form), og ribber */
  const CLF = `varying vec3 vW;
${CO}
${LG}
void main(){ float h = holeK(vW.xz); if (h > .5) discard; vec2 w = vW.xz; float rib = (1. - smoothstep(.2, .5, abs(fract(w.y / 12. + .5) - .5) * 12.)) + (1. - smoothstep(.2, .5, abs(abs(w.x) - 13.)));
  vec3 alb = vec3(.2, .21, .26) * (.6 + .5 * fbm(w * .5)) * (1. + .5 * min(rib, 1.)) * (1. - .7 * smoothstep(.0, .5, h));
  vec3 col = hallLight(vW, vec3(0., -1., 0.), alb); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* natthimmelen i hullet (og i bruddet): skyer i måneskinnet, stjerner, og skjæret fra brannen nedenfra */
  const SKF = `varying vec3 vW; uniform vec3 uMoonD, uSkF;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float md = max(dot(d, uMoonD), 0.); vec2 q = d.xz / (abs(d.y) + .25) * 1.6 + vec2(uTime * .012, 0.);
  float cl = smoothstep(.4, .74, fbm(q) * .6 + fbm(q * 2.3 + 4.) * .4);
  vec3 col = vec3(.02, .028, .06) + vec3(.05, .065, .11) * pow(md, 6.) + cl * (vec3(.1, .12, .19) + vec3(.3, .34, .42) * pow(md, 3.));
  col += vec3(1., .97, .9) * smoothstep(.9990, .9995, md) + step(.9988, h21(floor(d.xz / (abs(d.y) + .3) * 210.))) * (1. - cl) * .45;
  col += uSkF * (cl * .6 + .12) * (1. - smoothstep(-.1, .95, d.y)); gl_FragColor = vec4(col, 1.); }`;
  /* tronveggen: stein, det store vinduet, sprekkene som gløder der strålen treffer, og bruddet (uBr) */
  const WLF = `varying vec3 vW, vN; uniform vec4 uHit, uBr; uniform vec3 uSt; uniform float uWn;
${CO}
${LG}
${RAMP}
void main(){ vec2 p = vW.xy, d = p - uHit.xy; float ang = atan(d.y, d.x), gr = fbm(p * .7), rag = 1. + .18 * sin(ang * 5. + 1.7) + .12 * sin(ang * 11.) + .5 * (gr - .5);
  float rr = length(d / vec2(1., 1.12)), br = max(uBr.x * rag, uBr.z * rag * smoothstep(-3., 7., d.y)); if (rr < br) discard;
  vec2 b = p / vec2(2.4, 1.2); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); float mort = smoothstep(0., .05, min(min(f.x, 1. - f.x) * 2., min(f.y, 1. - f.y)));
  vec3 alb = uSt * (.78 + .22 * h21(floor(b))) * (.75 + .5 * gr) * (.5 + .5 * mort);
  /* vinduet: en rose av stein med mørkt glass */
  vec2 wq = p - vec2(0., 15.); float wr = length(wq), wa = atan(wq.y, wq.x), spoke = 1. - smoothstep(.08, .16, abs(fract(wa / 6.2832 * 12.) - .5) * wr * .52), ring = (1. - smoothstep(.1, .3, abs(wr - 3.2))) + (1. - smoothstep(.1, .3, abs(wr - 6.)));
  float glass = step(wr, 6.) * (1. - min(1., spoke + ring)); alb = mix(alb, vec3(.03, .045, .09), glass);
  if (wr < uWn * (1. + .1 * sin(wa * 7.) + .3 * (gr - .5))) discard;
  vec3 col = hallLight(vW, vec3(0., 0., 1.), alb) + vec3(.02, .03, .06) * glass;
  vec3 v = voro(p * .5 + 2. + (vec2(fbm(p * .35), fbm(p * .35 + 9.)) - .5) * 1.6); float e = v.y - v.x, ck = (1. - smoothstep(.012, .05, e)) * smoothstep(.32, .58, fbm(p * .8 + 11.) + .25 * uHit.w), reach = 1. - smoothstep(uHit.z * .5, uHit.z, length(d) + 2. * (gr - .5));
  float hot = (ck * .9 + .25 * (1. - smoothstep(0., uHit.z * .45, length(d)))) * reach * uHit.w, edge = (1. - smoothstep(br, br + 2.2 + 1.5 * gr, rr)) * uBr.y;
  col += ramp(hot * uBr.w) * hot + ramp(edge * 1.1) * edge * (.5 + .5 * ck) + ramp(1.3) * (1. - smoothstep(uWn, uWn + 1.6, wr)) * step(.01, uWn) * min(uHit.w, 1.2) * .7;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* bannerne: tøy som henger og slår i vinden, og som brenner nedenfra og opp (uBn.x) */
  const BNV = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn; uniform float uTime;
void main(){ vQ = uv; float k = pow(1. - uv.y, 1.5), wv = .22 * sin(uTime * 1.1 + uBn.z * 6. + uv.y * 4.) + uBn.y * (.9 + .5 * sin(uTime * 7. + uv.y * 9. + uBn.z * 3.));
  vec3 p = position + normal * k * wv; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BNF = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn;
${CO}
${LG}
void main(){ float n = fbm(vec2(vQ.x * 5. + uBn.z * 9., vQ.y * 9.)), by = uBn.x * 1.2 - .12 + .12 * n; if (vQ.y < by) discard;
  float x = abs(vQ.x - .5), band = step(x, .46) * step(.4, x) + step(x, .03), sym = step(abs(length((vQ - vec2(.5, .8)) * vec2(1., 4.6)) - .22), .035);
  vec3 alb = mix(vec3(.035, .05, .15), vec3(.5, .54, .68), min(1., band + sym)) * (.8 + .4 * n);
  alb *= 1. - .85 * (1. - smoothstep(by + .02, by + .22, vQ.y)) * step(.001, uBn.x);
  vec3 col = hallLight(vW, normalize(vN) * (gl_FrontFacing ? 1. : -1.), alb) + vec3(1., .42, .06) * (1. - smoothstep(by, by + .06, vQ.y)) * step(.001, uBn.x) * 1.4;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* flammene: ett flak per brann, vendt mot kameraet, med én temperatur gjennom én rampe (oransje ytterst, hvitt, og blåhvitt bare der den er varmest). Lagt med alfa. */
  const FMV = `attribute vec4 aP, aQ; varying vec2 vQ; varying vec3 vH, vW;
void main(){ vQ = uv; vH = aQ.yzw; vec3 c = aP.xyz, tc = cameraPosition - c; tc.y = 0.; tc = normalize(tc); vec3 rt = vec3(tc.z, 0., -tc.x);
  vec3 w = c + rt * (position.x * aP.w + aQ.w * position.y * position.y * aQ.x * .35) + vec3(0., position.y * aQ.x, 0.); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FMF = `varying vec2 vQ; varying vec3 vH, vW;
${CO}
${RAMP}
void main(){ float heat = vH.x, lay = floor(vH.y + .001), sd = fract(vH.y), x = vQ.x * 2. - 1., y = vQ.y, sp = (.4 + .2 * fract(sd * 7.3)) * (1. + .2 * lay);
  vec2 q = vec2(x * (1.5 + .5 * lay) + sd * 13., y * (1.5 + .4 * lay) - uTime * sp); float n1 = fbm(q), n2 = fbm(q * 1.8 + vec2(n1 * 1.6, -uTime * sp * .4)), n3 = vn(q * 3.4 + 3.);
  float xb = x + (n1 - .5) * .9 * y + .22 * sin(y * 5. - uTime * sp * 2. + sd * 20.) * y * y, wid = 1. - .22 * lay, env = max(1. - xb * xb / (wid * wid), 0.) * pow(max(1. - y, 0.), .55 + .25 * lay);
  float T = max(env * 1.7 + (n2 - .5) * 1.0 + (n3 - .5) * .15 - .5 - y * .34, 0.) * (.5 + .5 * (1. - y) * (1. - y)) * heat * (lay < .5 ? .46 : lay < 1.5 ? .66 : .9), a = smoothstep(.04, .22, T) * smoothstep(0., .05, y);
  float sm = (lay < .5 ? 1. : 0.) * smoothstep(0., .3, env + (n1 - .5) * .6) * smoothstep(.2, .7, y) * (1. - a) * min(heat, 1.) * .88;
  vec3 col = ramp(T) * a; if (lay < .5) col *= vec3(1., .78, .55); col += vec3(.045, .03, .025) * sm * (1. + 2. * (1. - y)); float al = a * (lay > 1.5 ? .5 : .62) + sm;
  gl_FragColor = vec4(col, al) * (1. - fogK(vW) * .8); }`;
  /* skyene: ildkula (temperaturen faller med alderen, og en mørk røykkjerne tar over), støv, og mørk røyk. Alt styres av tiden, ingenting av tilstand. */
  const PFV = `attribute vec4 aA, aB, aC; varying vec2 vQ; varying vec4 vK; varying vec3 vW; uniform float uTime;
void main(){ float L = abs(aC.z), tau = uTime - aA.w; if (aC.z < 0. && tau >= 0.) tau = mod(tau, L); float k = clamp(tau / L, 0., 1.), on = step(0., tau) * step(tau, L);
  vec3 c = aA.xyz + aB.xyz * (1. - exp(-1.6 * tau)) / 1.6 + vec3(0., (aC.w < .5 ? 1.5 : aC.w < 1.5 ? .22 : 1.3) * tau * (.5 + .5 * k), 0.);
  float sz = aB.w * (1. + aC.y * sqrt(max(tau, 0.))) * on; vec3 tc = normalize(cameraPosition - c), rt = normalize(cross(vec3(0., 1., 0.), tc)), up = cross(tc, rt);
  vec3 w = c + (rt * position.x + up * position.y) * sz; vQ = uv; vK = vec4(k, aC.x, aC.w, tau); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const PFF = `varying vec2 vQ; varying vec4 vK; varying vec3 vW; uniform vec3 uPd, uPl;
${CO}
${RAMP}
void main(){ float k = vK.x, sd = vK.y, kind = vK.z; vec2 p = vQ * 2. - 1.; float ang = sd * 6.28 + (sd - .5) * vK.w * .35, ca = cos(ang), sa = sin(ang); p = mat2(ca, -sa, sa, ca) * p;
  float r = length(p), n = fbm(p * 1.7 + sd * 31. + vec2(0., -vK.w * .22)), n2 = fbm(p * 3.6 + sd * 17. + vec2(0., -vK.w * .4));
  float edge = 1. - smoothstep(.42 + .35 * n, .68 + .3 * n, r + .25 * (n2 - .5)); edge *= 1. - smoothstep(.78, .98, r); if (edge < .01) discard; vec3 col; float a, al;
  if (kind < .5) { float T = (.86 - k * 2.6) + (n2 - .5) * 3.1 + (n - .5) * 1.9 - r * .8, fire = smoothstep(0., .3, T);   /* runde 3: dypere mellomrom, så ilden har form og ikke blir en gul flate */
    float gl = max(0., .62 - k * 1.1 + (n2 - .5) * 1.3 - r * .35), low = 1. - smoothstep(-.7, .5, p.y);
    vec3 smk = vec3(.1, .08, .072) * (.4 + .9 * n) * (.45 + 1.3 * uPd) + uPl * (.55 * low + .1) * (.4 + n) + ramp(gl * .6) * .55 * smoothstep(0., .25, gl);
    col = mix(smk, ramp(clamp(T * .82, 0., 1.05)), fire); a = edge * (1. - smoothstep(.22, .62, k)); al = a * mix(.55 * (1. - .45 * r), .55, fire); }
  else if (kind < 1.5) { col = uPd * (.5 + .7 * n); a = edge * .42 * (1. - k) * smoothstep(0., .02, k); al = a; }
  else { col = vec3(.085, .07, .066) * (.4 + .9 * n) * (.5 + 1.2 * uPd) + uPl * (.42 * (1. - smoothstep(-.8, .4, p.y)) + .07) * (.4 + n); a = edge * .42 * (1. - .4 * r) * smoothstep(0., .12, k) * (1. - smoothstep(.5, 1., k)); al = a; }
  gl_FragColor = vec4(col * a, al) * (1. - fogK(vW) * .7); }`;
  /* strålen: et bånd fra munnen til målet, blått med hvit kjerne og mørke flak, som strømmer */
  const BMV = `attribute float aU; varying vec2 vQ; varying vec3 vW; uniform vec3 uBa, uBb; uniform vec4 uBk; uniform float uTime;
void main(){ vec3 c = mix(uBa, uBb, aU), ax = normalize(uBb - uBa), vd = normalize(cameraPosition - c), sd = normalize(cross(ax, vd));
  float w = mix(uBk.x, uBk.y, pow(aU, .7)) * (1. + .1 * sin(aU * 40. - uTime * 30.)); vec3 p = c + sd * position.x * w; vQ = vec2(position.x * 2., aU); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const BMF = `varying vec2 vQ; varying vec3 vW; uniform vec4 uBk;
${CO}
void main(){ float x = abs(vQ.x), u = vQ.y, n = fbm(vec2(u * 9. - uTime * 8., vQ.x * 2.2)), n2 = fbm(vec2(u * 22. - uTime * 14., vQ.x * 5.));
  float core = 1. - smoothstep(0., .3 + .04 * n, x), halo = 1. - smoothstep(.15, 1., x + .1 * (n - .5)), T = core * 1.5 + halo * (.78 + .22 * n2);
  vec3 col = mix(vec3(.14, .28, 1.), vec3(.5, .7, 1.), smoothstep(.3, .9, T)); col = mix(col, vec3(.9, .95, 1.), smoothstep(1.1, 1.7, T)); col *= 1. - .3 * smoothstep(.6, .74, n2) * (1. - core);
  float a = smoothstep(.12, .55, T) * uBk.z * smoothstep(0., .03, u); gl_FragColor = vec4(col * a, a * .6); }`;
  /* flammekappen rundt strålen: oransje ytterst, blått inn mot kjernen */
  const BMF2 = `varying vec2 vQ; varying vec3 vW; uniform vec4 uBk;
${CO}
void main(){ float x = abs(vQ.x), u = vQ.y, n = fbm(vec2(u * 7. - uTime * 2.4, vQ.x * 3. + 5.)), n2 = fbm(vec2(u * 16. - uTime * 2.8, vQ.x * 6.));
  float body = (1. - smoothstep(.25, 1., x + .35 * (n - .5))) * smoothstep(0., .06, u), T = body * (.7 + .4 * n2);
  vec3 col = mix(vec3(1., .35, .05), vec3(.35, .55, 1.), smoothstep(.25, .7, T)); float a = smoothstep(.2, .6, T) * uBk.z * .4; gl_FragColor = vec4(col * a, a * .5); }`;
  /* kula foran munnen, og blusset der strålen treffer */
  const GLF = `varying vec2 vUv; uniform vec4 uGk;
${CO}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), n = fbm(vec2(a * 2.5 + uTime * uGk.y, r * 3. - uTime * 2.));
  float core = 1. - smoothstep(0., .3, r), halo = pow(max(1. - r, 0.), 2.2), ray = pow(max(1. - r, 0.), 1.2) * smoothstep(.45, .8, n), T = core * 1.6 + halo * .8 + ray * uGk.z;
  vec3 col = mix(vec3(.18, .34, 1.), vec3(.56, .74, 1.), smoothstep(.3, .9, T)); col = mix(col, vec3(.94, .97, 1.), smoothstep(1.2, 1.9, T)); float al = clamp(T, 0., 1.) * uGk.x; gl_FragColor = vec4(col * al, al * .5); }`;

  /* Fusion Flare: kula av ild. En skive med ild som ruller, mørke flekker, og en krone av flammer utenfor */
  const SNF = `varying vec2 vUv; uniform vec4 uSn;
${CO}
${RAMP}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p) / .62, a = atan(p.y, p.x), n = fbm(p * 2.6 + vec2(uTime * .35, -uTime * .5)), n2 = fbm(p * 6. - vec2(uTime * .6, uTime * .25) + n * 1.5);
  float disc = 1. - smoothstep(.86, 1.02, r + .1 * (n - .5)), cor = pow(max(1.6 - r, 0.) / .6, 2.) * .55 * (.6 + .8 * fbm(vec2(a * 3. + uTime * .4, r * 2. - uTime * 1.2)));
  float T = disc * (.75 + .9 * (n2 - .35) + .5 * (1. - min(r, 1.))) + (1. - disc) * cor; vec3 col = ramp(T * uSn.z) * mix(1., .55, disc * (1. - smoothstep(.2, .55, n2)));
  float al = clamp(max(disc, (1. - disc) * smoothstep(.05, .4, T)), 0., 1.) * uSn.x; gl_FragColor = vec4(col * al, al * .9); }`;
  /* ildstrømmene: ilden i salen suges opp i kula. Et bånd langs en bue fra brannen (uSa) over et styrepunkt (uSc) til kula (uSb), som slynger seg og strømmer oppover.
     uSk: styrke, bredde, frø, fronten (0–1,1: hvor langt strømmen har nådd) */
  const SRV = `varying vec2 vQ; varying vec3 vW; uniform vec3 uSa, uSc, uSb; uniform vec4 uSk; uniform float uTime;
void main(){ float u = position.y, s = position.x, v = 1. - u; vec3 c = v * v * uSa + 2. * u * v * uSc + u * u * uSb, tg = normalize(2. * v * (uSc - uSa) + 2. * u * (uSb - uSc));
  vec3 vd = normalize(cameraPosition - c), sd = normalize(cross(tg, vd)); float arc = sin(u * 3.1416);
  c += (sd * (sin(u * 8. - uTime * 2.1 + uSk.z * 30.) * .55 + sin(u * 15. + uTime * 1.2 + uSk.z * 11.) * .25) + vec3(0., 1., 0.) * sin(u * 6. - uTime * 1.6 + uSk.z * 17.) * .3) * uSk.y * arc;
  vec3 w = c + sd * s * uSk.y * (.3 + 1.1 * arc) * (.55 + .45 * u); vQ = vec2(s, u); vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const SRF = `varying vec2 vQ; varying vec3 vW; uniform vec4 uSk;
${CO}
${RAMP}
void main(){ float x = abs(vQ.x), u = vQ.y, n = fbm(vec2(u * 5. - uTime * 1.5 + uSk.z * 7., vQ.x * 1.5)), n2 = fbm(vec2(u * 11. - uTime * 2.3 + uSk.z * 3., vQ.x * 3.2));
  float T = (1. - x * x) * (.5 + .95 * n) + (n2 - .5) * .75 - .22, fr = 1. - smoothstep(uSk.w - .1, uSk.w, u);
  float a = smoothstep(0., .3, T) * smoothstep(0., .1, u) * fr * uSk.x; if (a < .01) discard;
  gl_FragColor = vec4(ramp(clamp(T * 1.2, 0., 1.25)) * a, a * .4) * (1. - fogK(vW) * .5); }`;
  /* ---------- Stedet bygges ---------- */
  const place = (T, S, ar) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
    const LU = S.LU = { uMoonD: K.uv(V3(MOON[0], MOON[1], MOON[2])), uMoonC: K.uv(V3(0.85, 0.95, 1.25)), uAmb: K.uv(V3(0.036, 0.043, 0.072)), uHole: K.uv(V4(HOLE[0], HOLE[1], HOLE[2], 0.9)), uHole2: K.uv(V4(0, -38, 0, 1.4)), uSh: K.uv(V4(0, 0, 1, 0)), uShW: K.uv(V4(8, 2, 1, 0)),
      uL0: K.uv(V4(0, 5, 0, 0)), uL1: K.uv(V4(0, 5, 0, 0)), uL2: K.uv(V4(0, 5, 0, 0)), uL3: K.uv(V4(0, 5, 0, 0)), uL0C: K.uv(V3(0.32, 0.52, 1.25)), uL1C: K.uv(V3(1.2, 0.6, 0.25)), uL2C: K.uv(V3(1.2, 0.62, 0.26)), uL3C: K.uv(V3(0.5, 0.7, 1.2)) };
    const un = o => Object.assign(o, LU), stone = c => K.shader(VSD, STF, un({ uSt: K.uv(V3(c[0], c[1], c[2])) }), { side: T.DoubleSide }), ST = stone([0.36, 0.38, 0.45]), ST2 = stone([0.3, 0.31, 0.4]);
    const box = (w, h, d, x, y, z, m) => add(new T.Mesh(new T.BoxGeometry(w, h, d).translate(x, y, z), m || ST));
    /* gulvet, hvelvet og himmelen */
    S.GU = un({ uPul: K.uv(V4(-9, 0, 0, 0)), uCrk: K.uv(V4(LAND[0], LAND[1], 0, 0)), uSc0: K.uv(V4(F0[0], F0[2], S0[0], S0[2])), uScK: K.uv(V3(0, 0, 0)) });
    add(new T.Mesh(new T.PlaneGeometry(2 * HW + 4, ZG - ZT + 4).rotateX(-PI / 2).translate(0, 0, (ZG + ZT) / 2), K.shader(VSD, FLF, S.GU)));
    add(new T.Mesh(new T.PlaneGeometry(2 * HW + 4, ZG - ZT + 4).rotateX(PI / 2).translate(0, HC, (ZG + ZT) / 2), K.shader(VSD, CLF, un({}), { side: T.DoubleSide })));
    S.SK = { uMoonD: LU.uMoonD, uSkF: K.uv(V3(0, 0, 0)) }; S.sky = add(new T.Mesh(new T.SphereGeometry(420, 24, 12), K.shader(VSD, SKF, S.SK, { side: T.BackSide, depthWrite: false })), -10);
    /* veggene, porten langt borte, søylene (åttekantede, med fot og hode) */
    box(1, HC, ZG - ZT, -HW - 0.5, HC / 2, (ZG + ZT) / 2, ST2); box(1, HC, ZG - ZT, HW + 0.5, HC / 2, (ZG + ZT) / 2, ST2); box(2 * HW, HC, 1, 0, HC / 2, ZG + 0.5, ST2);
    for (const z of PZ) for (const sx of [-1, 1]) { const x = sx * PX; add(new T.Mesh(new T.CylinderGeometry(1.25, 1.4, HC - 3.6, 8).translate(x, HC / 2 - 0.2, z), ST)); box(3.6, 1.6, 3.6, x, 0.8, z); box(3.9, 1.8, 3.9, x, HC - 0.9, z); }
    for (const sx of [-1, 1]) box(1.6, 1.6, ZG - ZT, sx * PX, HC - 2.6, (ZG + ZT) / 2, ST2);
    /* trappa og tronen */
    for (let i = 0; i < 4; i++) { const fr = DZ - i; box(2 * PX - 2, 0.6, fr - ZT + 0.5, 0, 0.3 + i * 0.6, (fr + ZT - 0.5) / 2, ST); }
    { const th = S.throne = new T.Group(), m = stone([0.3, 0.31, 0.38]), bx = (w, h, d, x, y, z) => th.add(new T.Mesh(new T.BoxGeometry(w, h, d).translate(x, y, z), m));
      bx(2.8, 1.3, 2.6, 0, 0.65, 0); bx(2.8, 5.6, 0.7, 0, 2.8, -1.3); bx(0.6, 2.4, 2.4, -1.7, 1.2, 0); bx(0.6, 2.4, 2.4, 1.7, 1.2, 0); bx(0.7, 4.6, 0.8, -1.75, 2.3, -1.3); bx(0.7, 4.6, 0.8, 1.75, 2.3, -1.3); bx(0.5, 0.5, 0.5, -1.75, 4.85, -1.3); bx(0.5, 0.5, 0.5, 1.75, 4.85, -1.3); bx(4.6, 0.4, 3.8, 0, 0.2, 0.2);
      { const cr = new T.Mesh(new T.BoxGeometry(2.0, 2.0, 0.7), m); cr.rotation.z = PI / 4; cr.position.set(0, 5.8, -1.3); th.add(cr); }
      th.position.set(THR[0], THR[1], THR[2]); th.traverse(o => { o.frustumCulled = false; }); S.scene.add(th); }
    /* tronveggen */
    S.WU = un({ uWn: K.uv(0), uHit: K.uv(V4(WIN[0], WIN[1], 1, 0)), uBr: K.uv(V4(0, 0, 0, 0)), uSt: K.uv(V3(0.35, 0.36, 0.45)) });
    add(new T.Mesh(new T.PlaneGeometry(2 * HW + 2, HC).translate(0, HC / 2, ZT), K.shader(VSD, WLF, S.WU, { side: T.DoubleSide })));
    /* ruinhaugene etter sprengningen */
    S.rub = new T.Group(); for (let i = 0; i < 16; i++) { const r = 0.9 + 2.2 * rnd(i, 41), m = new T.Mesh(new T.IcosahedronGeometry(r, 0), ST); m.position.set((rnd(i, 42) - 0.5) * 18, DY + r * 0.2, -36.5 - 6.5 * rnd(i, 43)); m.rotation.set(rnd(i, 45) * 6, rnd(i, 46) * 6, rnd(i, 47) * 6); m.scale.set(1, 0.6 + 0.5 * rnd(i, 48), 1); m.frustumCulled = false; S.rub.add(m); } S.rub.visible = false; S.scene.add(S.rub);
    /* bannerne */
    S.bn = BANN.map((b, i) => { const U2 = un({ uBn: K.uv(V4(0, 0, rnd(i, 61), 0)) }), m = new T.Mesh(new T.PlaneGeometry(3.4, 15, 6, 24), K.shader(BNV, BNF, U2, { side: T.DoubleSide })); m.position.set(b[0], 14.5, b[1]); m.rotation.y = b[0] < 0 ? PI / 2 : -PI / 2; add(m); box(0.3, 0.3, 4.2, b[0], 22.1, b[1], ST2); return U2; });
    /* månesjakten: lysstriper i lufta fra hullet ned mot gulvet, og støv som svever i den */
    S.shaft = add(K.beams(9, i => { const a = i / 9 * TAU, r = HOLE[2] * (0.25 + 0.6 * rnd(i, 71)); return { p: [HOLE[0] + cos(a) * r, HC, HOLE[1] + sin(a) * r], d: [-MOON[0], -MOON[1], -MOON[2]], l: 33, w: 5 + 4 * rnd(i, 72), w1: 6 + 4 * rnd(i, 73), b: 0, s: rnd(i, 74) }; }, { c: '#7f93c8', a: 0.17, core: 0 }));
    S.motes = add(K.pts(150, i => ({ p: [1.7 + (rnd(i, 81) - 0.5) * 20, 1 + rnd(i, 82) * 22, -1.5 + (rnd(i, 83) - 0.5) * 20], v: [(rnd(i, 84) - 0.5) * 0.2, 0.05 + 0.1 * rnd(i, 85), (rnd(i, 86) - 0.5) * 0.2], b: rnd(i, 87) * 9, l: 9, z: 0.5 + rnd(i, 88) }), { loop: 1, add: 1, px: 36, sway: 0.25, c: ['#c9d6ff', '#9fb2e8', '#6f80b8'], a: 0.2 }));
    /* flammene */
    { const N = FIRES.length * 3 + 8, g = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0); g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv); g.setIndex(pg.index);
      S.fmP = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); S.fmQ = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('aP', S.fmP); g.setAttribute('aQ', S.fmQ); g.instanceCount = N; S.fmN = N;
      S.flames = add(new T.Mesh(g, K.shader(FMV, FMF, {}, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 6); }
    /* skyene: støvet i nedslaget, ildkula, støvbølgen etter sprengningen, raset, og røyken som blir stående */
    { const L = [], put = (p, t0, v, sz, sd, grow, life, kind) => L.push([p[0], p[1], p[2], t0, v[0], v[1], v[2], sz, sd, grow, life, kind]);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i, 91), sp = 9 + 9 * rnd(i, 92); put([LAND[0] + cos(a) * 2, 0.8, LAND[1] + sin(a) * 2], Q.BANG + 0.02 * rnd(i, 93), [cos(a) * sp, 1.2 + 2 * rnd(i, 94), sin(a) * sp], 2.2 + 1.4 * rnd(i, 95), rnd(i, 96), 0.8, 3.0 + 2.2 * rnd(i, 97), 1); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, sp = 4 + 3 * rnd(i, 98); put([LAND[0] + cos(a) * 3, 0.5, LAND[1] + sin(a) * 3], Q.BANG - 2.4 + 0.18 * i, [cos(a) * sp, 0.4, sin(a) * sp], 1.8, rnd(i, 99), 1.2, 2.6, 1); }
      for (let i = 0; i < 16; i++) { const a = rnd(i, 101) * TAU, r = 5 * Math.sqrt(rnd(i, 102)), sp = 9 + 12 * rnd(i, 103); put([WIN[0] + cos(a) * r, WIN[1] - 3 + sin(a) * r * 1.2, ZT + 1], Q.BLAST + 0.05 * rnd(i, 104), [cos(a) * sp * 0.6, sin(a) * sp * 0.5 + 2, sp * (0.7 + 0.6 * rnd(i, 105))], 4.2 + 3 * rnd(i, 106), rnd(i, 107), 1.25, 3.4 + 1.8 * rnd(i, 108), 0); }
      for (let i = 0; i < 12; i++) { const x = (rnd(i, 111) - 0.5) * 30; put([x, 1.2, ZT + 6], Q.BLAST + 0.25 + 0.3 * rnd(i, 112), [x * 0.25, 0.8, 15 + 9 * rnd(i, 113)], 3 + 2 * rnd(i, 114), rnd(i, 115), 0.7, 3.5 + 2 * rnd(i, 116), 1); }
      for (let i = 0; i < 7; i++) { const x = (rnd(i, 121) - 0.5) * 20; put([x, 24 + 5 * rnd(i, 122), -39 + 8 * (rnd(i, 129) - 0.5)], Q.CRASH - 0.45 + 0.6 * rnd(i, 123), [x * 0.15, -16 - 8 * rnd(i, 124), 2 + 3 * rnd(i, 125)], 3.4 + 2.6 * rnd(i, 126), rnd(i, 127), 1.2, 3.4 + 2 * rnd(i, 128), i % 3 ? 1 : 2); }
      for (let i = 0; i < 12; i++) { const x = (rnd(i, 131) - 0.5) * 22; put([x, 4 + 5 * rnd(i, 132), -36 - 6 * rnd(i, 133)], Q.BLAST + 2.6 + 6.5 * rnd(i, 134), [0.6 * (rnd(i, 135) - 0.5), 1.6 + 1.2 * rnd(i, 136), 0.5], 4.5 + 3.5 * rnd(i, 137), rnd(i, 138), 0.9, -6.5, 2); }
      /* runde 2: støvet som vingeslaget blåser gjennom skipet, støvet fra søylene i nedslaget, ilden og støvet når vinduet blåses ut, og røyken som står over brannene */
      for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, x = (rnd(i, 401) - 0.5) * 16; put([LAND[0] + x, 0.9 + 1.5 * rnd(i, 402), LAND[1] + sd * 3], Q.BEAT - 0.05 + 0.1 * rnd(i, 403), [x * 0.5, 1.2 + 1.5 * rnd(i, 404), sd * (17 + 9 * rnd(i, 405))], 2.4 + 1.6 * rnd(i, 406), rnd(i, 407), 0.9, 2.2 + 1.4 * rnd(i, 408), 1); }
      for (let i = 0; i < 8; i++) { const px = (i % 2 ? 1 : -1) * PX, pz = [-4, -16, 8, -28][i >> 1]; put([px * 0.93, 21 + 4 * rnd(i, 411), pz], Q.BANG + 0.1 + 0.3 * rnd(i, 412), [-px * 0.03, -5 - 3 * rnd(i, 413), 0], 1.6 + rnd(i, 414), rnd(i, 415), 0.6, 2.6 + rnd(i, 416), 1); }
      for (let i = 0; i < 10; i++) { const a = rnd(i, 421) * TAU, r = 4 * Math.sqrt(rnd(i, 422)); put([WIN[0] + cos(a) * r, WIN[1] + sin(a) * r, ZT + 1], Q.WIN + 0.04 * rnd(i, 423), [cos(a) * 4, sin(a) * 3 + 1, 8 + 9 * rnd(i, 424)], 2.2 + 1.6 * rnd(i, 425), rnd(i, 426), 1.0, 2.2 + 1.2 * rnd(i, 427), i % 5 ? 1 : 0); }
      for (const fi of [7, 14, 16, 18, 19, 20, 21, 22, 23, 24]) { const F = FIRES[fi]; for (let j = 0; j < 3; j++) put([F[0] + (rnd(fi + j, 431) - 0.5) * F[3] * 0.5, F[1] + F[4] * 0.55, F[2]], F[5] + 0.8 + 2.3 * j + rnd(fi + j, 432), [0.5 * (rnd(fi + j, 433) - 0.5), 2 + 1.2 * rnd(fi + j, 434), 0.3], 2.6 + 2 * rnd(fi + j, 435), rnd(fi + j, 436), 0.8, -7, 2); }
      for (let i = 0; i < 16; i++) { const a = rnd(i, 441) * TAU, r = 7 * Math.sqrt(rnd(i, 442)), sp = 14 + 16 * rnd(i, 443); put([WIN[0] + cos(a) * r, WIN[1] - 3 + sin(a) * r, ZT + 2], Q.BLAST + 0.04 * rnd(i, 444), [cos(a) * sp * 0.7, sin(a) * sp * 0.5 + 3, sp * (0.8 + 0.5 * rnd(i, 445))], 6.5 + 4.5 * rnd(i, 446), rnd(i, 447), 1.3, 2.3 + 1.4 * rnd(i, 448), 0); }   /* Fusion Flare treffer: den store ildkula */
      /* runde 2, Fusion Flare: ildfronten som ruller gjennom skipet mot oss etter treffet, og støvet og glørne når hvelvet lander på trappa */
      for (let i = 0; i < 10; i++) { const x = (rnd(i, 451) - 0.5) * 24; put([x, 1.4 + 2.2 * rnd(i, 452), ZT + 5], Q.BLAST + 0.08 + 0.22 * rnd(i, 453), [x * 0.2, 1.2, 30 + 28 * rnd(i, 454)], 3.4 + 2.4 * rnd(i, 455), rnd(i, 456), 1.15, 2.1 + 1.3 * rnd(i, 457), 0); }
      for (let i = 0; i < 16; i++) { const a = rnd(i, 461) * TAU, x = (rnd(i, 462) - 0.5) * 18, sp = 9 + 9 * rnd(i, 463); put([x, DY + 1 + 1.5 * rnd(i, 464), -38 + 4 * (rnd(i, 465) - 0.5)], Q.CRASH + 0.08 + 0.35 * rnd(i, 466), [cos(a) * sp * 0.8, 2.5 + 3 * rnd(i, 467), abs(sin(a)) * sp + 5], 3.4 + 2.2 * rnd(i, 468), rnd(i, 469), 1.15, 3 + 1.6 * rnd(i, 470), i % 4 ? 1 : 0); }
      for (let i = 0; i < 10; i++) { const x = (rnd(i, 471) - 0.5) * 17; put([x, 1.1 + 0.8 * rnd(i, 472), -33], Q.CRASH + 0.25 + 0.3 * rnd(i, 473), [x * 0.1, 0.6, 46 + 12 * rnd(i, 474)], 3.4 + 1.6 * rnd(i, 475), rnd(i, 476), 0.9, 2.6 + 0.8 * rnd(i, 477), 1); }
      const g = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(2, 2); g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv); g.setIndex(pg.index); const A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), Cc = new Float32Array(L.length * 4);
      L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set(q.slice(4, 8), i * 4); Cc.set(q.slice(8, 12), i * 4); }); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(Cc, 4)); g.instanceCount = L.length;
      S.PU = { uPd: K.uv(V3(0.3, 0.34, 0.46)), uPl: K.uv(V3(0, 0, 0)) }; S.puffs = add(new T.Mesh(g, K.shader(PFV, PFF, S.PU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 7); }
    /* strålen, kula og blusset */
    { const N = 28, P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = i / N; if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I);
      S.BU = { uBa: K.uv(V3(0, 9, 0)), uBb: K.uv(V3(0, 0, -10)), uBk: K.uv(V4(0.7, 2.6, 0, 0)) }; S.beam = add(new T.Mesh(g, K.shader(BMV, BMF, S.BU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 8); S.beam.visible = false;
      const glow = () => { const U2 = { uGk: K.uv(V4(0, 1.2, 0.9, 0)) }, m = add(new T.Mesh(new T.PlaneGeometry(2, 2), K.shader(VSD, GLF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 9); m.visible = false; m.U = U2; return m; };
      S.ball = glow(); S.flare = glow(); }
    /* gnistene der strålen treffer, glørne som stiger rundt ham i oppspillet, og glørne fra brannene */
    S.sparks = add(K.pts(110, i => { const a = rnd(i, 141) * TAU, e = rnd(i, 142) * 1.3; return { p: [0, 0, 0], v: [cos(a) * cos(e) * (6 + 9 * rnd(i, 143)), sin(e) * (7 + 8 * rnd(i, 144)), sin(a) * cos(e) * (6 + 9 * rnd(i, 143))], b: rnd(i, 145) * 0.6, l: 0.6, z: 0.6 + rnd(i, 146) }; }, { loop: 1, add: 1, px: 70, g: 14, c: ['#eaf2ff', '#8fb4ff', '#3a5ad8'], a: 0 }));
    S.emb = add(K.pts(130, i => { const a = rnd(i, 151) * TAU, r = 2 + 7 * Math.sqrt(rnd(i, 152)); return { p: [LAND[0] + cos(a) * r, 0.1, LAND[1] + sin(a) * r], v: [cos(a) * 0.3, 1.6 + 2.6 * rnd(i, 153), sin(a) * 0.3], b: rnd(i, 154) * 4, l: 4, z: 0.5 + 0.8 * rnd(i, 155) }; }, { loop: 1, add: 1, px: 64, sway: 0.5, near: 7, c: ['#ffe0a0', '#ff8a2a', '#b02a08'], a: 0 }));
    S.emb2 = add(K.pts(150, i => { const F = FIRES[NAVE + (i % (FIRES.length - NAVE))]; return { p: [F[0] + (rnd(i, 161) - 0.5) * F[3], F[1] + 1 + rnd(i, 162) * 2, F[2] + (rnd(i, 163) - 0.5) * 2], v: [(rnd(i, 164) - 0.5) * 1.5, 2.5 + 4 * rnd(i, 165), 0.6 + rnd(i, 166)], b: rnd(i, 167) * 5, l: 5, z: 0.5 + 0.9 * rnd(i, 168) }; }, { loop: 1, add: 1, px: 64, sway: 0.7, near: 8, c: ['#ffe9b0', '#ff7a1a', '#8a1a04'], a: 0 }));
    /* blokkene (piksler som figuren): veggen som går, raset, og bitene som løsner fra hvelvet i nedslaget */
    S.blk = K.shards(140, i => { const a = rnd(i, 171) * TAU, r = 7 * Math.sqrt(rnd(i, 172)), sp = 9 + 14 * rnd(i, 173); return { p: [WIN[0] + cos(a) * r, WIN[1] - 2 + sin(a) * r * 1.1, ZT + 0.5], v: [cos(a) * sp * 0.55, sin(a) * sp * 0.5 + 6, sp * (0.55 + 0.7 * rnd(i, 174))], r: [rnd(i, 175) * 4 - 2, rnd(i, 176) * 4 - 2, rnd(i, 177) * 4 - 2], s: rnd(i, 178), b: 0.06 * rnd(i, 179), l: 5, z: 0.5 + 1.7 * rnd(i, 180) * rnd(i, 181) }; }, { c: '#6c7186', grey: 0.5, seed: 5 }); add(S.blk);
S.blk2 = K.shards(120, i => { const x = (rnd(i, 185) - 0.5) * 22; return { p: [x, 26.5 + 3.5 * rnd(i, 186), -38 + 12 * (rnd(i, 187) - 0.5)], v: [x * 0.06, -8 - 6 * rnd(i, 188), 1 + 3 * rnd(i, 189)], r: [rnd(i, 190) * 3 - 1.5, rnd(i, 191) * 3 - 1.5, rnd(i, 192) * 3 - 1.5], s: rnd(i, 193), b: 0.9 * rnd(i, 194), l: 3.2, z: i % 17 ? 0.22 + 2.3 * Math.pow(rnd(i, 195), 3) : 2.5 + 1.3 * rnd(i, 196) }; }, { c: '#5a4034', grey: 0.25, em: 0.26, seed: 8 });   /* runde 3: få store blokker og mange små, mørke, i stedet for 46 like store og brune */ add(S.blk2);
    S.blk3 = K.shards(24, i => { const a = rnd(i, 197) * TAU; return { p: [HOLE[0] + cos(a) * HOLE[2] * 0.95, HC - 0.5, HOLE[1] + sin(a) * HOLE[2] * 0.95], v: [-cos(a) * 1.5, -1 - 13 * rnd(i, 204), -sin(a) * 1.5], r: [rnd(i, 198) * 3 - 1.5, rnd(i, 199) * 3, rnd(i, 200) * 3 - 1.5], s: rnd(i, 201), b: 0.05 + 0.8 * rnd(i, 202), l: 4, z: 0.35 + 1.1 * rnd(i, 203) * rnd(i, 205) }; }, { c: '#6c7186', grey: 0.5, seed: 11 }); add(S.blk3);
    S.shaft2 = add(K.beams(7, i => { const a = i / 7 * TAU, r = 6 * (0.2 + 0.7 * rnd(i, 291)); return { p: [cos(a) * r, HC, -38 + sin(a) * r], d: [-MOON[0], -MOON[1], -MOON[2]], l: 33, w: 4 + 3 * rnd(i, 292), w1: 5 + 4 * rnd(i, 293), b: 0, s: rnd(i, 294) }; }, { c: '#9fb4e8', a: 0, core: 0 }));
    /* runde 2: flammekappen på strålen, ringen rundt kula, ilden som suges inn, steinene som løftes, flisene i nedslaget, tronen som sprekker, gnistene i vinduet,
       glørne i sprengningen og glørne i virvel rundt ham i brølet */
    S.BU2 = { uBa: S.BU.uBa, uBb: S.BU.uBb, uBk: K.uv(V4(3.2, 8.5, 0, 0)) }; S.beam2 = add(new T.Mesh(S.beam.geometry, K.shader(BMV, BMF2, S.BU2, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 7); S.beam2.visible = false;
    { const U2 = { uGk: K.uv(V4(0, 1.2, 0.9, 0)) }, m = add(new T.Mesh(new T.PlaneGeometry(2, 2), K.shader(VSD, GLF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 8); m.visible = false; m.U = U2; S.halo = m; }
    { const U2 = { uGk: K.uv(V4(0, 0.12, 1.7, 0)) }, m = add(new T.Mesh(new T.PlaneGeometry(2, 2), K.shader(VSD, GLF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 2); m.visible = false; m.U = U2; m.position.set(MOON[0] * 70, 30 + MOON[1] * 70, -38 + MOON[2] * 70); m.scale.setScalar(26); S.moonG = m; }   /* månens glød i det nye hullet (raset) */
    S.gather = add(K.pts(180, i => { const a = rnd(i, 211) * TAU, e = (rnd(i, 212) - 0.25) * 1.4, r = 8 + 10 * rnd(i, 213), l = 0.75 + 0.7 * rnd(i, 214), p = [cos(a) * cos(e) * r, sin(e) * r, sin(a) * cos(e) * r]; return { p, v: [-p[0] / l, -p[1] / l, -p[2] / l], b: rnd(i, 215) * 1.5, l, z: 0.5 + 0.9 * rnd(i, 216) }; }, { loop: 1, add: 1, px: 66, sway: 0.45, near: 4, c: ['#ff8a2a', '#ffd9a0', '#bcd4ff'], a: 0 }));
    const shr = (i, sd) => [rnd(i, sd) * 4 - 2, rnd(i, sd + 1) * 4 - 2, rnd(i, sd + 2) * 4 - 2];
    S.lev = K.shards(28, i => { const a = rnd(i, 221) * TAU, r = 4 + 9 * Math.sqrt(rnd(i, 222)); return { p: [LAND[0] + cos(a) * r, 0.2, LAND[1] + sin(a) * r], v: [0, 0.5 + 0.9 * rnd(i, 223), 0], r: [rnd(i, 224) - 0.5, rnd(i, 225) - 0.5, rnd(i, 226) - 0.5], s: rnd(i, 227), b: 1.3 * rnd(i, 228), l: 6, z: 0.16 + 0.3 * rnd(i, 229) }; }, { c: '#6c7186', grey: 0.5, seed: 14 }); add(S.lev);
    S.blkL = K.shards(34, i => { const a = rnd(i, 231) * TAU, r = 2.5 + 5 * rnd(i, 232), sp = 5 + 9 * rnd(i, 233); return { p: [LAND[0] + cos(a) * r, 0.2, LAND[1] + sin(a) * r], v: [cos(a) * sp, 6 + 8 * rnd(i, 234), sin(a) * sp], r: shr(i, 235), s: rnd(i, 238), b: 0.04 * rnd(i, 239), l: 3.5, z: 0.25 + 0.7 * rnd(i, 240) * rnd(i, 241) }; }, { c: '#6c7186', grey: 0.5, seed: 17 }); add(S.blkL);
    S.blkT = K.shards(30, i => { const a = rnd(i, 245) * TAU, sp = 4 + 9 * rnd(i, 246); return { p: [THR[0] + (rnd(i, 247) - 0.5) * 3, THR[1] + 0.5 + 5.5 * rnd(i, 248), THR[2] - 0.6], v: [cos(a) * sp, 4 + 8 * rnd(i, 249), abs(sin(a)) * sp * 0.6 + 2], r: shr(i, 250), s: rnd(i, 253), b: 0.05 * rnd(i, 254), l: 4, z: 0.4 + 1.1 * rnd(i, 255) * rnd(i, 256) }; }, { c: '#7a7f96', grey: 0.5, seed: 19 }); add(S.blkT);
    S.spkW = add(K.pts(170, i => { const a = rnd(i, 261) * TAU, r = 5 * Math.sqrt(rnd(i, 262)), sp = 8 + 16 * rnd(i, 263); return { p: [WIN[0] + cos(a) * r, WIN[1] + sin(a) * r, ZT + 0.6], v: [cos(a) * sp * 0.5, sin(a) * sp * 0.4 + 3, sp * (0.4 + 0.6 * rnd(i, 264))], b: rnd(i, 265) * 0.35, l: 1.2 + 1.6 * rnd(i, 266), z: 0.6 + rnd(i, 267) }; }, { t0: Q.WIN, add: 1, px: 76, g: 10, near: 5, c: ['#f2f8ff', '#9fc4ff', '#ff8a2a'], a: 1 }));
    S.spkX = add(K.pts(230, i => { const a = rnd(i, 271) * TAU, r = 8 * Math.sqrt(rnd(i, 272)), sp = 9 + 20 * rnd(i, 273); return { p: [WIN[0] + cos(a) * r, WIN[1] - 2 + sin(a) * r, ZT + 1], v: [cos(a) * sp * 0.6, sin(a) * sp * 0.5 + 5, sp * (0.5 + 0.7 * rnd(i, 274))], b: rnd(i, 275) * 0.5, l: 2 + 2.4 * rnd(i, 276), z: 0.7 + 1.2 * rnd(i, 277) }; }, { t0: Q.BLAST, add: 1, px: 84, g: 9, near: 5, c: ['#fff2c0', '#ff9a2a', '#a02a08'], a: 1 }));
    S.vort = add(K.pts(210, i => { const a = rnd(i, 281) * TAU, r = 3 + 9 * Math.sqrt(rnd(i, 282)); return { p: [LAND[0] + cos(a) * r, 0.2 + 2 * rnd(i, 283), LAND[1] + sin(a) * r], v: [-sin(a) * 2.2, 3 + 4.5 * rnd(i, 284), cos(a) * 2.2], b: rnd(i, 285) * 4.5, l: 4.5, z: 0.5 + 0.9 * rnd(i, 286) }; }, { loop: 1, add: 1, px: 66, sway: 2.6, near: 6, c: ['#ffe9b0', '#ff7a1a', '#8a1a04'], a: 0 }));
    { const U2 = { uSn: K.uv(V4(0, 1, 1, 0)) }, m = add(new T.Mesh(new T.PlaneGeometry(2, 2), K.shader(VSD, SNF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 8); m.visible = false; m.U = U2; S.sun = m; }
    { const N = 26, P = new Float32Array((N + 1) * 6), I = []; for (let i = 0; i <= N; i++) { P.set([-1, i / N, 0, 1, i / N, 0], i * 6); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I);
      S.strm = STRM.map((q, i) => { const U2 = { uSa: K.uv(V3(0, 0, 0)), uSc: K.uv(V3(0, 5, 0)), uSb: K.uv(V3(0, 20, 0)), uSk: K.uv(V4(0, 1, rnd(i, 311), 0)) }, m = add(new T.Mesh(g, K.shader(SRV, SRF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 7); m.visible = false; m.U = U2; return m; }); }
    S.wind = add(K.pts(240, i => ({ p: [(rnd(i, 321) - 0.5) * 26, 0.4 + 12 * rnd(i, 322) * rnd(i, 323), -41 + 9 * rnd(i, 324)], v: [(rnd(i, 325) - 0.5) * 5, 1 + 3 * rnd(i, 326), 30 + 26 * rnd(i, 327)], b: 1.9 * rnd(i, 328), l: 1.1 + 1.1 * rnd(i, 329), z: 0.6 + 1.2 * rnd(i, 330) }), { t0: Q.BLAST + 0.2, add: 1, px: 84, g: -1.5, near: 4, c: ['#fff2c0', '#ff9a2a', '#a02a08'], a: 1 }));
    S.spkC = add(K.pts(170, i => { const a = rnd(i, 341) * TAU, sp = 5 + 12 * rnd(i, 342); return { p: [(rnd(i, 343) - 0.5) * 16, DY + 0.6, -38 + 5 * (rnd(i, 344) - 0.5)], v: [cos(a) * sp, 7 + 12 * rnd(i, 345), abs(sin(a)) * sp + 3], b: 0.5 * rnd(i, 346), l: 1.8 + 1.8 * rnd(i, 347), z: 0.6 + 1.1 * rnd(i, 348) }; }, { t0: Q.CRASH + 0.08, add: 1, px: 80, g: 11, near: 4, c: ['#fff2c0', '#ff9a2a', '#a02a08'], a: 1 }));
    S.gather2 = add(K.pts(280, i => { const a = rnd(i, 301) * TAU, e = -1.25 + 1.5 * rnd(i, 302), r = 12 + 17 * rnd(i, 303), l = 1.1 + 0.9 * rnd(i, 304), p = [cos(a) * cos(e) * r, sin(e) * r, sin(a) * cos(e) * r]; return { p, v: [-p[0] / l, -p[1] / l, -p[2] / l], b: rnd(i, 305) * 2, l, z: 0.6 + 1.1 * rnd(i, 306) }; }, { loop: 1, add: 1, px: 72, sway: 0.7, near: 5, c: ['#ff5a14', '#ffb040', '#fff0c0'], a: 0 }));
    /* runde 3 (Fable max 15.12): NEDSLAGET FRA FUSION FLARE. Mørk, tung røyk med ild i kjernen som kastes ut gjennom skipet, en søyle opp langs veggen, trykkbølgen langs gulvet, grus og gnister. */
    if (!ar && X.fx) { const F = S.fx = X.fx.kit(T, S), sm = { taer: 2.7, kant: 0.6, tett: 1.3, bule: 2, frekv: 0.36, kjerne: 0.07, alb: 0.6, farge: '#33251e', skygge: '#050302', a: 0.96 }, W0 = [WIN[0], WIN[1] - 3, ZT + 2];
      S.xk = F.slor('royk', Object.assign({}, sm, { n: 42, seed: 51, modus: 'kast', kilde: W0, dir: [0, 0.16, 1], spre: 1.35, fart: [8, 44], drag: 1.9, opp: 2.6, liv: [3.4, 6.4], str: [3.4, 6.4], tg: 0.42, rull: 1.2, hot: '#ff6410', hotk: 0.78, t0: Q.BLAST + 0.04, tak: 3.2 }));
      S.xs = F.slor('royk', Object.assign({}, sm, { n: 18, seed: 55, modus: 'kast', kilde: [WIN[0], 3, ZT + 4], dir: [0, 1, 0.35], spre: 0.4, fart: [22, 62], drag: 1.5, opp: 3.4, liv: [3.4, 6], str: [3, 5.4], tg: 0.5, rull: 1.2, hot: '#ff7a1c', hotk: 0.75, t0: Q.BLAST + 0.1, tak: 2 }));
      S.xr = F.ring('stov', { p: [WIN[0], 0.3, ZT + 5], R: 25, hoyde: 6, tf: 0.6, t0: Q.BLAST + 0.04, farge: '#5e4436', skygge: '#0c0604', n: 14, nr: 120, seed: 6 });
      S.xg = F.korn('grus', { n: 190, seed: 57, kilde: { p: W0, r: [6, 7, 0.6], form: 'boks' }, fart: { dir: [0, 0.25, 1], v: [12, 48], spre: 0.75, opp: 5 }, str: [0.06, 0.5], g: 13, liv: [2, 4.4], farger: ['#c89a78', '#5c4438', '#2c201a', '#0c0806'], lys: 1.5, strekk: 0.045, t0: Q.BLAST });
      S.xd = F.korn('grus', { n: 210, seed: 61, kilde: { p: [0, 27, -38], r: [10, 2.5, 6], form: 'boks' }, fart: { dir: [0, -1, 0], v: [3, 12], spre: 0.35 }, b: [0, 1.5], str: [0.04, 0.3], g: 14, gulv: null, liv: [1.6, 2.8], farger: ['#c8957a', '#5a4036', '#2a1c16', '#0c0806'], lys: 1.4, strekk: 0.05, naer: [0.6, 2.4], t0: Q.CRASH - 1.2 });
      S.xv = F.slor('royk', Object.assign({}, sm, { n: 9, seed: 63, modus: 'kast', kilde: [0, 25, -40], dir: [0, -1, -0.1], spre: 1.1, fart: [10, 30], drag: 0.9, opp: -1.5, liv: [1.6, 2.6], str: [1.8, 3.4], tg: 0.8, a: 0.34, hot: '#000000', hotk: 1, t0: Q.CRASH - 0.75, tak: 0.9 }));
      S.xn = F.korn('gnister', { n: 220, seed: 59, kilde: { p: W0, r: [5, 6, 1], form: 'boks' }, fart: { dir: [0, 0.2, 1], v: [14, 58], spre: 1.0, opp: 4 }, str: [0.03, 0.1], g: 7, liv: [0.8, 3], strekk: 0.055, glo: 1.5, t0: Q.BLAST }); }
    return S; };
  /* lysene på figuren: to punktlys (strålen og kula ved munnen; brannen ved tronen), og turbinen i halen som tennes bånd for bånd (uTb.x = hvor langt, uTb.y = på) */
  const figPatch = (T, f) => { const blk = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blk.needsUpdate = true;
    const U = { uPl: K.uv(new T.Vector4(0, 9, 0, 0)), uPlC: K.uv(new T.Vector3(0.6, 0.8, 1)), uPl2: K.uv(new T.Vector4(0, 8, ZT, 0)), uPl2C: K.uv(new T.Vector3(1, 0.62, 0.3)), tInc: K.uv(blk), uTb: K.uv(new T.Vector4(0, 0, 0, 0)),
      uTbA: K.uv(new T.Vector3(1.0, 0.42, 0.1)), uTbB: K.uv(new T.Vector3(1.0, 0.9, 0.7)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPl2, uTb; uniform vec3 uPlC, uPl2C, uTbA, uTbB; uniform sampler2D tInc;\nvoid main(){').replace(a, a + ` { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .004); col += base * uPlC * (step(.06, lq) * .14 + step(.2, lq) * .26 + step(.45, lq) * .4);
        dq = uPl2.xyz - vW; lq = max(dot(N, normalize(dq)) * .8 + .2, 0.) * uPl2.w / (1. + dot(dq, dq) * .0012); col += base * uPl2C * (step(.06, lq) * .12 + step(.2, lq) * .22 + step(.45, lq) * .34);
        float inc = texture2D(tInc, vUv).r, tz = clamp((-vO.z - 1.3) / 7.4, 0., 1.), hot = step(floor(tz * 3.) / 3. + .02, uTb.x), on = step(.3, inc) * step(1.3, -vO.z) * step(abs(vO.x), 1.7) * uTb.y * hot;
        col = mix(col, mix(uTbA, uTbB, uTb.z) * (.7 + .6 * inc), on); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; }
    try { Promise.resolve(G3D.src ? G3D.src('reshiram_inc.webp') : '').then(u => { if (!u) return; new T.TextureLoader().load(u, tx => { const m0 = f.mats.BodyB1 && f.mats.BodyB1.uniforms.map.value; if (m0) { tx.flipY = m0.flipY; tx.wrapS = m0.wrapS; tx.wrapT = m0.wrapT; } tx.colorSpace = T.NoColorSpace; tx.magFilter = T.NearestFilter; tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; U.tInc.value = tx; }); }, () => {}); } catch (_) {}
    return U; };

  /* ---------- SPILLET I FILMEN ---------- */
  PO.brace = { lean: -4, tor: [-4, 0, 0], w: [-14, 16, -4, 10, 4, 12, -8], fe: [-12, 14] };   /* trykkbølgen treffer ham: han står imot, og fjærene blåses bak */
  PLIST.brace = (() => { const L = []; for (const k in PO.brace) { const v = PO.brace[k], b = BASE[k]; if (Array.isArray(v)) v.forEach((x, j) => { if (x !== b[j]) L.push([k, j, x - b[j], lagOf(k, j)]); }); else if (v !== b) L.push([k, -1, v - b, 0]); } return L; })();
  const FPERF = (() => { let p = null; return () => p || (p = mkPerf({ t0: -2, feet: FEET, land: { tc: Q.BANG, y0: 54, tA: -1.1, hov: 3.0, fall: 0.78, pw: 1.6 },
    gaze: [[-1, 0.1, [LAND[0], 0, LAND[1] - 3]], [Q.BANG + 0.8, 1.0, null], [Q.BEAT + 1.2, 1.2, [THR[0], THR[1] + 3.5, THR[2]]], [Q.EYE - 0.5, 0.7, US], [Q.FIRE - 0.6, 0.5, F0], [Q.FIRE + 0.1, 0.9, S0], [tAtS(0.3), 0.5, [0, 4.6, -36.3]], [tAtS(0.5), 0.9, WIN], [Q.GATH - 0.1, 0.9, SUN0], [Q.THROW - 0.3, 0.3, WIN], [Q.BLAST + 2.0, 1.2, US], [Q.CRASH - 1.35, 0.45, [0, 27, -37]], [Q.CRASH - 0.2, 0.7, [0, 6, -37]], [Q.ROAR - 1.3, 0.8, [US[0] + 4, 16, US[2] - 30]], [Q.ROAR + 2.8, 1.1, US]],
    tracks: { desc: [[[-9, 1], [Q.BANG - 0.85, 1], [Q.BANG - 0.3, 0, 'h']]], drop: [[[Q.BANG - 0.95, 0], [Q.BANG - 0.3, 1], [Q.BANG - 0.02, 1], [Q.BANG + 0.1, 0, 'h']]], land: [[[Q.BANG - 0.03, 0], [Q.BANG + 0.2, 1, 'o'], [Q.BANG + 0.5, 0.8], [Q.BANG + 1.7, 0]]],
      /* vingeslaget som blåser støvet gjennom skipet (bunnen på BEAT) */
      wUp: [at(Q.BEAT, CLIP.beatUp)], wDn: [at(Q.BEAT, CLIP.beatDn)],
      /* oppladningen: opp i V-en på det første slaget, helt opp på det andre, pusten inn, og kastet */
      rise: [[[Q.B1 - 0.3, 0], [Q.B1 + 0.25, 0.5, 'o'], [Q.B2 - 0.1, 0.6], [Q.B2 + 0.3, 1, 'o'], [Q.FIRE - 0.45, 1], [Q.FIRE + 0.05, 0, 'i']], [[Q.GATH - 0.1, 0], [Q.GATH + 1.0, 1, 'o'], [Q.THROW - 0.25, 1], [Q.THROW + 0.03, 0, 'i']]], inhale: [[[Q.B2 + 0.15, 0], [Q.FIRE - 0.5, 1], [Q.FIRE - 0.2, 1], [Q.FIRE + 0.05, 0, 'i']]],
      fire: [[[Q.FIRE - 0.2, 0], [Q.FIRE + 0.12, 1, 'o'], [Q.OFF, 0.92, 'l'], [Q.OFF + 0.6, 0]], [[Q.THROW - 0.12, 0], [Q.THROW + 0.14, 1, 'o'], [Q.BLAST + 0.9, 0.8], [Q.BLAST + 2.4, 0]]], brace: [[[Q.BLAST + 0.1, 0], [Q.BLAST + 0.42, 1, 'o'], [Q.BLAST + 1.4, 0.5], [Q.BLAST + 3.3, 0]]],
      coil: [at(Q.ROAR, CLIP.coil)], roar: [at(Q.ROAR, CLIP.roar)],
      shake: [at(Q.ROAR, CLIP.shake, 0.55), [[Q.FIRE, 0], [Q.FIRE + 0.15, 0.7], [Q.OFF - 0.2, 0.6, 'l'], [Q.OFF + 0.2, 0]], [[Q.BLAST + 0.15, 0], [Q.BLAST + 0.4, 0.45], [Q.BLAST + 1.5, 0.15], [Q.BLAST + 2.6, 0]], [[Q.B2, 0], [Q.FIRE - 0.3, 0.3], [Q.FIRE - 0.05, 0]], [[Q.GATH + 1.2, 0], [Q.THROW - 0.4, 0.35], [Q.THROW, 0]]],
      brk: [at(Q.ROAR, CLIP.brk), [[Q.B1 - 0.3, 0], [Q.B1 + 0.3, 1], [Q.THROW, 1], [Q.THROW + 0.7, 0]]],
      blink: blinks([Q.BANG + 1.2, Q.BEAT + 2.0, Q.EYE - 0.62, Q.EYE + 0.95, Q.OFF + 0.8, Q.BLAST + 2.4, Q.ROAR + 3.3]) } })); })();

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const jetK = t => t < Q.FIRE ? 0 : t < Q.OFF ? sm5((t - Q.FIRE) / 0.07) * (0.93 + 0.07 * X.noise(t, 3, 9)) : max(0, 1 - (t - Q.OFF) / 0.35);   /* strålen: hel fra første bilde, og den dør ved at lyset renner ut */
  const bandK = t => sm5((t - Q.B1) / 0.14) + sm5((t - Q.B2) / 0.14) + sm5((t - Q.B2 - 0.42) / 0.14);   /* turbinen: ett bånd på det første slaget, to til på det andre */
  const ballK = t => t < Q.B2 ? 0 : t < Q.FIRE ? sm5((t - Q.B2) / 0.85) : max(0, 1 - (t - Q.FIRE) / 0.12);
  const squeeze = t => t < Q.FIRE ? sm5((t - Q.FIRE + 0.42) / 0.3) : 0;   /* kula trekker seg sammen rett før skuddet, og salen går mørk */
  const PULSE = [[Q.BANG, 1.5, 1, 24], [Q.B1, 1, 0, 20], [Q.B2, 1.5, 0, 22], [Q.B2 + 0.42, 1.3, 0.4, 24], [Q.FIRE, 2, 1, 30], [Q.GATH, 1.2, 0, 22], [Q.GATH + 1.1, 1.4, 0, 22], [Q.GATH + 2.2, 1.6, 0, 22], [Q.THROW, 2, 0, 30]];   /* ringene som løper utover gulvet: [tid, styrke, farge (0 glør, 1 blåhvitt), fart] */
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, jk = ar ? 0 : jetK(t), b = t - Q.BLAST, c = t - Q.CRASH, a = t - Q.BANG, mth = S.mth || [0, 10, -8], B = beamB(t), bk = beamK(t), sq = ar ? 0 : squeeze(t), bl = ar ? 0 : ballK(t);
    U.uFog.value.set(46, 190, 0.92); U.uFogC.value.setRGB(0.03 + (b > 0 ? 0.03 * min(1, b) : 0), 0.036 + (b > 0 ? 0.008 * min(1, b) : 0), 0.062);
    /* salen går mørkere mens han lader, helt mørk i det kula trekker seg sammen, og etterpå er det ilden som lyser */
    const dk = t < Q.FIRE ? max(0.6 * sm5((t - Q.B1) / 1.2), sq) : b < 0 ? 1 : 1 - 0.4 * sm5(b / 2), mo = c > 0 ? 1 + 0.5 * sm5(c / 1.5) : 1; LU.uMoonC.value.set(1.3, 1.45, 1.9).multiplyScalar((1 - 0.6 * dk) * mo);
    { const q = 1 - 0.45 * dk, wf = b < 0 ? 0 : min(1, 0.25 + 0.5 * sm5(b / 1.5)); LU.uAmb.value.set(0.2 * q + 0.14 * wf, 0.23 * q + 0.075 * wf, 0.38 * q + 0.04 * wf); }
    LU.uHole2.value.z = ar ? 10 : c < -1.15 ? 0 : 10 * (1 - Math.exp(-(c + 1.15) / 0.45));
    S.shaft.material.uniforms.uA.value = 0.5 * (1 - 0.6 * dk) * (ar ? 0.5 : 1); S.shaft2.material.uniforms.uA.value = ar ? 0.3 : c < -0.2 ? 0 : 0.8 * sm5((c + 0.2) / 1.1); S.motes.material.uniforms.uA.value = 0.2 * (1 - 0.7 * dk);
    /* gulvet: sprekkene i nedslaget (de gløder når han lader), ringene som løper utover, og sporet etter strålen */
    S.GU.uCrk.value.set(LAND[0] + 0.3, LAND[1], a < 0 ? 0 : 3 + 8.5 * (1 - Math.exp(-a / 0.12)), ar ? 0 : (0.7 * (bandK(t) / 3) + 0.5 * bl) * (1 - sm5((t - Q.FIRE - 0.3) / 1.5)));
    { let pr = -9, pk = 0, pc = 0, pf = 0; if (!ar) for (const [t0, k, col, sp] of PULSE) { const d = t - t0; if (d > 0 && d < 1.1) { pr = 1.5 + sp * d; pk = k * (1 - d / 1.1); pc = col; pf = max(pf, k * Math.exp(-d / 0.22)); } } S.GU.uPul.value.set(pr, pk, pc, 0); S.pf = pf; }
    const sK = c01(bk / 0.28), sH = t < Q.FIRE ? 0 : 0.25 + 1.3 * Math.exp(-max(0, t - tAtS(0.28)) / 3.5); S.GU.uScK.value.set(sK, sH, Math.exp(-max(0, t - Q.FIRE) / 1.4));
    /* veggen: sprekkene gløder der strålen brenner seg inn, vinduet blåses ut på WIN, og bruddet kommer på BLAST */
    const tw = tAtS(0.5), wk = t < tw ? 0 : b < 0 ? (t < Q.OFF ? sm5((t - tw) / 1.2) * (1.05 + 0.06 * X.noise(t, 17, 1.2)) : 1.1 + 0.4 * sm5((t - Q.OFF) / (Q.BLAST - Q.OFF)) + 0.05 * X.noise(t, 19, 1.1)) : 1.4 * Math.exp(-b / 2.5);
    S.WU.uHit.value.set(WIN[0], WIN[1], t < tw ? 1 : 3.5 + 3 * sm5((t - tw) / (Q.WIN - tw)) + 9 * sm5((t - Q.WIN) / (Q.BLAST - Q.WIN)), wk);
    S.WU.uWn.value = ar ? 0 : t < Q.WIN ? 0 : 5.7 * (1 - Math.exp(-(t - Q.WIN) / 0.08));
    S.WU.uBr.value.set(b < 0 ? 0 : 14 * (1 - Math.exp(-b / 0.13)), b < 0 ? 0 : 1.3 * Math.exp(-b / 3) + 0.25, c < 0 ? 0 : 17 * (1 - Math.exp(-c / 0.28)), b < 0 ? (t < Q.OFF ? 1.5 : mix(1.5, 0.9, sm5((t - Q.OFF) / 1.2))) : 0.8);
    S.throne.visible = !ar && t < TB; S.rub.visible = b > 0.3;
    /* bannerne: vinden fra nedslaget og vingeslaget (den går som en bølge gjennom skipet), trykket fra ilden og sprengningen, og brannen */
    S.bn.forEach((u, i) => { const dl = abs(BANN[i][1] - LAND[1]) * 0.03; u.uBn.value.x = bannBurn(i, t);
      u.uBn.value.y = 0.5 * bump2((t - Q.BANG + 1.6 - dl * 0.4) / 1.2) + 1.3 * bump2((a - dl * 0.4) / 0.5) + 1.9 * bump2((t - Q.BEAT + 0.05 - dl) / 0.45) + 0.7 * bump2((t - Q.FIRE) / 0.6) + 0.5 * jk + 1.6 * bump2((b - 0.15) / 0.5) + 0.9 * bump2((c - 0.1) / 0.6) + 0.8 * bump2((t - Q.ROAR - 0.2) / 0.7); });
    /* Fusion Flare: kula av ild som samles over ham (ilden i skipet suges opp i den), henger og pulserer, kastes, og treffer tronveggen på BLAST */
    { const g = t - Q.GATH, th = t - Q.THROW, sk = ar || g < 0 || b >= 0 ? 0 : sm5(g / 2.6) * (1 + 0.04 * sin(t * 5.5)), fk2 = th < 0 ? 0 : Math.pow(c01(th / (Q.BLAST - Q.THROW)), 1.7), sp = mix3(SUN0, SUNH, fk2), rad = 6.4 * sk * (1 - 0.15 * fk2);
      S.sun.visible = sk > 0.01; S.sun.position.set(sp[0], sp[1], sp[2]); S.sun.scale.setScalar(max(0.01, rad * 1.62)); K.face(S.sun); S.sun.U.uSn.value.set(min(1, sk * 1.4), 1, 0.6 + 0.14 * sk + 0.3 * fk2, 0);
      S.gather2.position.set(sp[0], sp[1], sp[2]); S.gather2.material.uniforms.uA.value = th > 0 ? 0 : min(1, sk * 1.6); S.sk = sk; S.sunP = sp; S.sunR = rad;
      if (sk > 0) { const A = LU.uAmb.value; A.set(A.x + 0.12 * sk, A.y + 0.06 * sk, A.z + 0.02 * sk); }
      S.strm.forEach((m, i) => { const q = STRM[i], F = FIRES[q[0]], k = sk <= 0 ? 0 : min(1, fireHeat(F, t)) * sm5((g - q[1]) / 0.4) * (1 - c01(th / 0.15)); m.visible = k > 0.01; if (!m.visible) return;
        const ax = F[0], ay = F[1] + F[4] * 0.55, az = F[2], near = q[0] >= 25, sx = near ? (ax > LAND[0] ? 4.5 : -4.5) : (i % 2 ? 3.5 : -3.5);
        m.U.uSa.value.set(ax, ay, az); m.U.uSc.value.set((ax + sp[0]) / 2 + sx, near ? sp[1] * 0.55 : max(ay, sp[1]) * 0.75 + 5, (az + sp[2]) / 2); m.U.uSb.value.set(sp[0], sp[1], sp[2]); m.U.uSk.value.set(k, q[2] * (0.8 + 0.4 * sk), m.U.uSk.value.z, c01((g - q[1]) / 0.55) * 1.1); }); }
    /* flammene: tre lag per brann (bak: bredt, rødt og med røyk · midten · kjernen), og flammene som rir på bannerne */
    { const P = S.fmP.array, Qa = S.fmQ.array, rw = t > Q.ROAR ? bump2((t - Q.ROAR) / 0.6) : 0, LW = [1.3, 1, 0.62], LH = [1.22, 1, 0.74]; let fl = 0, n = 0;
      FIRES.forEach((F, i) => { const h = ar && i !== 22 && i !== 24 ? 0 : fireHeat(F, t), big = 1 + (i > 18 ? 0.25 * sm5((t - F[5]) / 3) : 0), hh = F[4] * big * (0.62 + 0.38 * min(h, 1.6) / 1.6 + 0.1 * min(h, 1)) * (1 - 0.4 * rw) * (1 + 0.3 * S.sk);
        for (let l = 0; l < 3; l++) { P.set([F[0] + (l - 1) * 0.35, F[1], F[2] + (l - 1) * 0.3, F[3] * big * LW[l]], n * 4); Qa.set([hh * LH[l], h, l + 0.07 + 0.86 * ((F[7] + l * 0.31) % 1), (i % 2 ? 0.5 : -0.4) + 1.7 * rw], n * 4); n++; }
        if (i >= NAVE) fl += min(1, h); });
      for (let i = 0; i < 4; i++) { const k = bannBurn(i, t), y = 7 + 15 * min(1, k * 1.2 - 0.02), on = k > 0 && k < 0.86 ? sm5(k / 0.05) * (1 - sm5((k - 0.72) / 0.14)) : 0;
        for (let j = 0; j < 2; j++) { P.set([BANN[i][0] + (BANN[i][0] < 0 ? 0.3 : -0.3), y - 0.5, BANN[i][1] + (j ? 0.8 : -0.8), 3.4], n * 4); Qa.set([6, 1.15 * on, 1 + 0.07 + 0.8 * ((0.3 + 0.17 * i + 0.4 * j) % 1), 0.3], n * 4); n++; } fl += 0.5 * on; }
      S.fmP.needsUpdate = true; S.fmQ.needsUpdate = true; S.flames.visible = t > Q.FIRE - 0.1; S.FL = fl; }
    /* strålen med flammekappen, kula med ringen, blusset der strålen treffer, og ilden som suges inn */
    S.beam.visible = S.beam2.visible = jk > 0.01; S.BU.uBa.value.set(mth[0], mth[1], mth[2]); S.BU.uBb.value.set(B[0], B[1], B[2]); S.BU.uBk.value.set(1.5, 4.4, jk, 0); S.BU2.uBk.value.set(3.2, 8.5, jk, 0);
    { const r = (0.6 + 3.4 * bl) * (1 - 0.6 * sq) + 2.6 * jk; S.ball.visible = bl > 0.01 || jk > 0.01; S.ball.position.set(mth[0], mth[1], mth[2]); S.ball.scale.setScalar(r); K.face(S.ball); S.ball.U.uGk.value.set(min(1, bl * 1.3 + jk), 1.6 + 3 * sq, 0.5 + 0.6 * jk + 0.8 * sq, 0);
      S.halo.visible = bl > 0.05 && jk < 0.5; S.halo.position.set(mth[0], mth[1], mth[2]); S.halo.scale.setScalar(r * (2.3 - 0.9 * sq)); K.face(S.halo); S.halo.U.uGk.value.set(0.4 * bl * (1 - 0.5 * sq), -2.4, 1.6, 0);
      S.gather.position.set(mth[0], mth[1], mth[2]); S.gather.material.uniforms.uA.value = ar ? 0 : sm5((t - Q.B1 - 0.2) / 0.8) * (t < Q.FIRE ? 1 : 0); }
    { const far = bk > 0.93 ? 1 : 0; S.flare.visible = jk > 0.01; S.flare.position.set(far ? WIN[0] : B[0], far ? WIN[1] : B[1] + 0.4, far ? ZT + 1 : B[2] + (bk > 0.5 ? 0.8 : 0)); S.flare.scale.setScalar(3.6 + 0.45 * X.noise(t, 21, 1.1) + (far ? 1.5 : 0)); K.face(S.flare); S.flare.U.uGk.value.set(jk, 3, 1.3, 0);
      S.sparks.position.set(far ? WIN[0] : B[0], far ? WIN[1] : B[1] + 0.3, far ? ZT + 1.2 : B[2] + (bk > 0.5 ? 0.6 : 0)); S.sparks.material.uniforms.uA.value = jk; }
    S.emb.material.uniforms.uA.value = ar ? 0 : 0.95 * sm5((t - Q.B1) / 0.5) * (1 - sm5((t - Q.FIRE) / 0.8)) + 0.95 * S.sk; S.emb2.material.uniforms.uA.value = t < tAtS(0.28) ? 0 : min(1, 0.5 + 0.5 * sm5(b / 1.5)) * sm5((t - tAtS(0.28)) / 0.6);
    S.vort.material.uniforms.uA.value = ar ? 0.4 : 0.6 * sm5((t - Q.ROAR + 1.7) / 1.3) * (1 - 0.5 * sm5((t - Q.ROAR - 2.8) / 1));
    /* lysene: 0 kula og strålen ved munnen · 1 ildveggen i skipet · 2 tronveggen: gløden, vinduet, sprengningen og brannene · 3 der strålen treffer */
    const fk = 0.92 + 0.08 * X.noise(t, 5, 6) + 0.05 * X.noise(t, 9, 2.3), nave = FIRES.slice(0, NAVE).reduce((s, F) => s + min(1.6, fireHeat(F, t)), 0) / NAVE, pf = S.pf || 0;
    LU.uL0.value.set(mth[0] + (B[0] - mth[0]) * 0.12, mth[1] + (B[1] - mth[1]) * 0.12, mth[2] + (B[2] - mth[2]) * 0.12, 1.5 * bl * (1 + 0.8 * sq) + 1.7 * jk + (t < Q.FIRE ? 0.9 * pf : 0));
    if (S.sk > 0.01) { LU.uL0.value.set(S.sunP[0], S.sunP[1], S.sunP[2], 3.8 * S.sk); LU.uL0C.value.set(1.25, 0.74, 0.32); } else LU.uL0C.value.set(0.32, 0.52, 1.25);
    LU.uL1.value.set(-2.5, 4, -20.5, max(1.7 * nave, b > 1.5 ? 2.0 * sm5((b - 1.5) / 1.5) : 0) * fk); { const hk = Math.exp(-max(0, t - Q.FIRE) / 1.2); LU.uL1C.value.set(mix(1.2, 0.6, hk), mix(0.6, 0.75, hk), mix(0.25, 1.2, hk)); }
    const wb = t < Q.WIN ? 0 : 1.3 * Math.exp(-(t - Q.WIN) / 0.6), ex = b < 0 ? 0 : (3.2 * Math.exp(-b / 0.35) + 2.0 * Math.exp(-b / 2.2)) * (1 - Math.exp(-(b + 0.02) / 0.05)), fl2 = min(1, S.FL / 4) * (b < 0 ? 0.55 : 1.4 + (c > 0 ? 0.3 : 0)) * fk;
    LU.uL2.value.set(0, 7, -37, wk * 0.9 * (b < 0 ? 1 : 0) + wb + ex + fl2); { const hotk = b < 0 ? c01(wk) * 0.8 : Math.exp(-b / 0.25); LU.uL2C.value.set(mix(1.25, 0.75, hotk), mix(0.6, 0.82, hotk), mix(0.24, 1.15, hotk)); }
    if (jk > 0.01) { LU.uL3.value.set(B[0], min(B[1] + 1.5, 16), max(B[2] + 1.5, ZT + 2), 1.5 * jk); LU.uL3C.value.set(0.28, 0.48, 1.25); } else { LU.uL3.value.set(1.7, 4, -1.5, 3.2 * (1 - 0.6 * dk) * (b > 0 ? 0.6 : 1)); LU.uL3C.value.set(0.42, 0.5, 0.78); }
    S.SK.uSkF.value.set(0.5, 0.2, 0.06).multiplyScalar(b < 0 ? 0.12 * nave : min(1, 0.3 + ex * 0.2 + 0.5 * fl2));
    { const wm = b < 0 ? 0.25 * min(1, nave) : 0.35 * min(1, ex * 0.2 + fl2 * 0.4), q = 1 - 0.5 * dk; S.PU.uPd.value.set(0.3 * q + 1.0 * wm, 0.34 * q + 0.55 * wm, 0.46 * q + 0.25 * wm); } S.PU.uPl.value.set(1.0, 0.5, 0.16).multiplyScalar(b < 0 ? 0.45 * min(1.2, nave + 0.3 * S.FL) : min(1.2, 0.4 + ex * 0.25 + fl2 * 0.4));
    /* blokkene: bitene fra hvelvet, flisene i nedslaget, steinene som løftes mens han lader, tronen som sprekker, veggen og raset */
    S.blk3.at(t, 0.45, { g: 12, floor: 0.2 }); S.blkL.at(ar ? -99 : t, Q.BANG, { g: 14, floor: 0.12 }); { const lv = t < Q.FIRE + 0.05 ? Q.B1 : t > Q.GATH && t < Q.THROW + 0.1 ? Q.GATH : -1; S.lev.at(ar || lv < 0 ? -99 : t, lv < 0 ? 0 : lv, { g: -1.1, floor: 0.05 }); } S.blkT.at(ar ? -99 : t, TB, { g: 13, floor: DY });
    if (!ar && S.xk) { const F = S.fx, u = t - Q.BLAST; F.bilde(t); for (const q of [S.xk, S.xs, S.xg, S.xn]) q.o3.visible = u > 0 && u < 7; S.xr.front.o3.visible = u > 0 && u < 8; S.xd.o3.visible = S.xv.o3.visible = c > -1.25 && c < 2.2; if (c > -1.25) F.lys(2, [0, 6, -34], '#ff7a2a', 14, 0.7); if (c > -1.15) { S.xk.o3.visible = S.xs.o3.visible = c > 0.75; } if (u > 0) { F.lys(0, [WIN[0], WIN[1] - 2, ZT + 3 + 14 * min(1, u)], '#ff8a30', 15, 2 * Math.exp(-u / 0.8) + 1.5 * Math.exp(-u / 2.4)); F.lys(1, [WIN[0], 2, ZT + 8], '#ff6a1c', 12, 1.2 * Math.exp(-u / 3)); } }
    S.blk.at(t, Q.BLAST, { g: 13, floor: 0.2 }); S.blk2.at(t, Q.CRASH - 1.15, { g: 16, floor: DY + 0.2 });
    S.spkW.visible = S.spkX.visible = S.wind.visible = S.spkC.visible = !ar; { const up = t >= T_UP - 0.05 && t < T_DESC; S.moonG.visible = !ar && (up || (c > -1.15 && c < 1.2)); if (S.moonG.visible) { if (up) { const m = MOONP(UPC, 100); S.moonG.position.set(m[0], m[1], m[2]); } else S.moonG.position.set(MOON[0] * 70, 30 + MOON[1] * 70, -38 + MOON[2] * 70); S.moonG.U.uGk.value.x = up ? 1 : 0.85 * sm5((c + 1.15) / 0.5); } }
    S.jk = jk; S.bl = bl; S.B = B; S.ex = ex + wb; S.fl2 = fl2; S.wk = wk; S.nave = nave; S.dk = dk; S.sq = sq; };

  /* ---------- Kameraene: der et menneske kunne stått, lavt. Atten bilder; nedslaget, øyet, strålen, vinduet, kastet, eksplosjonen og brølet står kameraet på stativ.
     Hvert bilde: shot(start, rigg, kamera, merke). CUT, SRC og RIG leses av lista, så et nytt bilde er én linje. ---------- */
  let HDR = [LAND[0] + 2.3 * FW[0], 11.2, LAND[1] + 2.3 * FW[1]];   /* hodet, målt i hvert bilde (til nærbildene) */
  const SH = [], shot = (t0, rig, f, tag) => SH.push({ t0, rig, f, tag });
  const T_UP = 1.15, T_DESC = 2.95, T_LOW = Q.BEAT + 0.75, UPC = [4.6, 0.7, 4.3], MOONP = (p, s) => [p[0] + MOON[0] * s, p[1] + MOON[1] * s, p[2] + MOON[2] * s];   /* UPC: på gulvet, på linja fra månen gjennom der han kommer ned */
  /* forspillet: bak tronen, salen og måneflekken. Drønnet, steinene som slipper fra hullet, og skyggen av vingene som sveiper over flekken */
  shot(0, 'kran', t => { const k = io(c01(t / 1.3)); return [mix(4.7, 4.3, k), mix(8.5, 8.2, k), -43.4, -0.6, 5.0, -4, 44]; });
  /* rett opp fra gulvet: månen i hullet, og silhuetten hans som kommer ned foran den og vokser. Strålene er skyggene av vingene */
  shot(T_UP, 'hand', t => { const k = io(c01((t - T_UP) / 1.8)), m = MOONP(UPC, 40); return [UPC[0], UPC[1], UPC[2], m[0], m[1], m[2], mix(46, 35, k)]; });
  /* nedstigningen: fra gulvet, opp mot hullet. Kameraet følger ham ned */
  shot(T_DESC, 'kran', t => { const y = FPERF().hipY(t), k = io(c01((t - T_DESC) / 2.9)); return [-9.5, 1.5, mix(-23, -21.5, k), 0.2, min(27, y + 2.5), -4.5, 47]; });
  /* gulvet i nærbilde: skyggen, støvet, klørne, og nedslaget midt i bildet */
  shot(Q.HOLE, 'stativ', t => [-9.5, 0.7, -19.5, 0.2, 1.6, -4.6, 36], 'imp');
  /* det vide bildet bak tronen: han reiser seg rett inn i vingeslaget, og støvet blåses gjennom skipet */
  shot(Q.BANG + 0.7, 'kran', t => { const k = io(c01((t - Q.BANG - 0.7) / 2.4)); return [-4.4, 6.4, -43.3, 0.5, mix(6.2, 6.8, k), -4, mix(40, 37, k)]; });
  /* lavt foran ham: fra klørne i de knuste flisene og opp langs kroppen mens vingene faller til ro og støvet driver forbi. Han ser tronen bak oss */
  shot(T_LOW, 'kran', t => { const k = io(c01((t - T_LOW) / 2.6)); return [mix(-3.0, -4.2, k), mix(0.5, 1.2, k), mix(-21, -19.5, k), mix(0.2, 0.5, k), mix(1.8, 7.8, k), -4.5, mix(26, 44, k)]; });
  /* øyet: 3/4 fra siden, han ser forbi linsa mot oss ved tronen */
  shot(Q.EYE - 0.25, 'stativ', t => { const k = io(c01((t - Q.EYE + 0.25) / 1.3)); return [HDR[0] + 8.6, HDR[1] - 2.8, HDR[2] - mix(23.5, 22.6, k), HDR[0], HDR[1], HDR[2], mix(11.5, 10.5, k)]; });
  /* oppladningen: lavt og nært fra siden av skipet, og kameraet går inn. Turbinen, ringene i gulvet, ilden som suges inn, kula */
  shot(Q.EYE + 1.05, 'kran', t => { const k = io(c01((t - Q.EYE - 1.05) / 2.6)); return [mix(-11, -8.6, k), 1.3, mix(-18.5, -15.6, k), 0.4, mix(8, 9, k), -4.8, mix(57, 53, k)]; });
  /* Blue Flare i profil: fra munnen til høyre, ned i gulvet og gjennom skipet mot tronen til venstre. Kameraet glir etter den */
  shot(Q.FIRE - 0.15, 'stativ', t => { const k = io(c01((t - Q.FIRE + 0.15) / 1.3)); return [-10.6, 1.9, mix(-14.5, -18.5, k), 2.2, 4.6, mix(-13.5, -19, k), 60]; });
  /* trappa og tronen: strålen kommer, tronen blir hvitglødende og sprekker, og strålen klatrer opp veggen */
  shot(tAtS(0.28) + 0.05, 'hand', t => { const k = io(c01((t - tAtS(0.28) - 0.05) / 2.4)); return [-9, 3.0, mix(-27.2, -28.2, k), 0.3, mix(6, 10.5, k), -43.5, 46]; });
  /* vinduet blåses ut: fra skipet, på stativ. Klippet ligger på selve utblåsningen */
  shot(Q.WIN - 0.03, 'stativ', t => [-8.5, 1.7, -14, 0.4, 12, -44, 44]);
  /* Fusion Flare samles: bakfra. Krana trekker ut og opp mens kula vokser: turbinen i halen, vingene i V, ilden ved føttene og i skipet som suges opp i kula over ham */
  shot(Q.GATH + 0.45, 'kran', t => { const k = io(c01((t - Q.GATH - 0.45) / 2.0)); return [mix(6.8, 5.6, k), mix(1.6, 3.4, k), mix(17, 26.5, k), 0.3, mix(10.5, 13.6, k), -7, mix(50, 56, k)]; });
  /* han under kula: nedenfra og forfra, lyst ovenfra av sin egen ild. Kula henger og pulserer (låtas pust) */
  shot(Q.GATH + 2.55, 'kran', t => { const k = io(c01((t - Q.GATH - 2.55) / 2)); return [mix(-7.4, -6.6, k), 2.2, mix(-17.5, -16.5, k), 0.6, mix(13.5, 14.5, k), -5.6, 62]; });
  /* kastet: fra trappa. Hodet og vingene slås fram, og kula kommer mot veggen bak oss */
  shot(Q.THROW - 0.55, 'stativ', t => [-10.5, 3.2, -28, 0.5, 13.5, -6, 58]);
  /* eksplosjonen: på stativ i skipet, hele tronveggen i bildet og treffpunktet midt i. Fra kant til kant, og ildsøylene slår opp mot oss */
  shot(Q.BLAST - 0.27, 'stativ', t => [-9.5, 1.6, -8, 0.5, 11, -44, 46]);
  /* han i lyset fra sin egen ild: trykkbølgen og glørne når ham, og han ser opp når hvelvet sprekker */
  shot(Q.BLAST + 1.5, 'stativ', t => { const k = io(c01((t - Q.BLAST - 1.5) / 2.0)); return [mix(-10.6, -10.2, k), 2.6, mix(-22.5, -21.5, k), 0.2, 7.6, -4, 44]; });
  /* raset: fra foten av trappa, rett opp mot hvelvet. Blokkene slipper og faller mot oss gjennom røyken, og månen står i det nye hullet */
  shot(Q.CRASH - 0.7, 'hand', t => { const k = io(c01((t - Q.CRASH + 0.7) / 1.3)); return [mix(4.3, 3.9, k), 1.4, mix(-28.2, -28.8, k), mix(0.4, 0, k), 30, mix(-37, -38.2, k), mix(64, 60, k)]; });
  /* brølet: mellom brannene. Støvet fra raset ruller over ham, han samler seg, og kameraet trekker ut i brølet */
  shot(Q.CRASH + 0.75, 'stativ', t => { const k = eo(c01((t - Q.ROAR + 1.2) / 1.1)); return [mix(-5.2, -5.9, k), 2.0, mix(-19.8, -22.2, k), 0.6, mix(8.5, 9.1, k), -4, 49]; }, 'roar');
  const CUT = SH.map(q => q.t0), SRC = SH.map(q => q.f), RIG = SH.map(q => q.rig), I_IMP = SH.findIndex(q => q.tag === 'imp'), I_ROAR = SH.findIndex(q => q.tag === 'roar');
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: 1.5, z: 1 }));
  const SHOTS = CUT.map((c0, i) => [c0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; S.sky.position.copy(K.camPos()); for (const m of [S.ball, S.halo, S.flare, S.sun, S.moonG]) K.face(m);
    S.post.sh = X.hk(S, t, 0.45, 0.8, 1.6, 'e', [0, 40, 0]) + X.hk(S, t, Q.BANG, 0.9, i === I_IMP ? 5.5 : 3, 'f', [LAND[0], 0, LAND[1]]) + X.hk(S, t, Q.BEAT, 0.7, 1.6, 's') + X.hks(S, t, [Q.B1, Q.B2, Q.B2 + 0.42], 0.4, 1.3, 'e', [LAND[0], 0, LAND[1]]) + X.hk(S, t, Q.FIRE, 0.6, 3, 'e') + X.rk(S, 0.6 * (S.jk || 0) + 0.45 * (S.sk || 0), 2.2)
      + X.hk(S, t, TB, 0.6, 1.8, 'e', [0, 4, -36]) + X.hk(S, t, Q.WIN, 0.9, 3.2, 'e', [0, 15, ZT]) + X.hk(S, t, Q.THROW, 0.4, 2, 's') + X.hk(S, t, Q.BLAST, 1.7, 6.5, 'e', [0, 12, ZT]) + X.hk(S, t, Q.CRASH + 0.1, 1.1, 3.4, 'e', [0, 4, ZT + 6]) + X.hk(S, t, Q.ROAR, 2.2, 1.6, 'b');
    if (i === I_ROAR) { X.mouth(S, S.f, Q.ROAR, t); S.post.spd *= 0.6; }
    if (W.HOOK) W.HOOK(S, t); }]);

  /* ---------- Lydene: lydsengen (mus.bed, laget av Jazz sine naturlyder med work/raids3d/reshiram/lyd/bed2.py) bærer verden: vinden, vingene, nedslaget, turbinen som
     lades, strålen, glasset, sprengningen, raset og brannen. Signalene under er pakkens angrepslyder, lavt, så det er lyd også uten sengen. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.rsland = () => { pks('Earthquake', 0.4, { rate: 0.6, len: 2.6, fade: 1.8 }); pks('Stomp', 0.5, { rate: 0.42, len: 1.8, fade: 1.1 }); if (hasT()) tone(36, 0, 1.6, 0.3, 'sine', 22); return [160, 40, 100]; };
  X.snd.rsving = () => { pks('Hurricane', 0.3, { rate: 0.6, len: 2.2, fade: 1.4 }); return [60, 30, 60]; };
  X.snd.rsband = k => { pks('Dragon Dance', 0.16 + 0.06 * (k || 0), { rate: 0.5 + 0.14 * (k || 0), len: 1.1, fade: 0.7 }); if (hasT()) { tone(40 + 6 * (k || 0), 0, 0.9, 0.16 + 0.04 * (k || 0), 'sine', 30); tone(110 * (1 + 0.25 * (k || 0)), 0, 1.2, 0.05, 'sawtooth', 220 * (1 + 0.25 * (k || 0))); } return [50 + 20 * (k || 0)]; };
  X.snd.rsild = () => { pks('Blue Flare', 0.6, { rate: 0.8, len: 3.6, fade: 0.9 }); pks('Overheat', 0.3, { rate: 0.7, len: 3, fade: 1.2 }); if (hasT()) tone(34, 0, 3.2, 0.26, 'sine', 24); return [220, 40, 160]; };
  X.snd.rsglass = () => { pks('Explosion', 0.4, { rate: 0.9, len: 1.6, fade: 1 }); pks('Rock Slide', 0.3, { rate: 0.8, len: 2, fade: 1.4 }); return [120, 30, 80]; };
  X.snd.rsblast = () => { pks('Explosion', 0.7, { rate: 0.55, len: 4, fade: 2.6 }); pks('Rock Slide', 0.45, { rate: 0.55, len: 4, fade: 2.6 }); if (hasT()) tone(30, 0, 3.2, 0.32, 'sine', 20); return [260, 50, 200]; };
  X.snd.rskrasj = () => { pks('Rock Slide', 0.45, { rate: 0.45, len: 3, fade: 2 }); pks('Stomp', 0.4, { rate: 0.35, len: 2, fade: 1.4 }); return [120, 40, 100]; };
  X.snd.rsbrol = () => { if (hasT()) { tone(38, 0, 2.6, 0.3, 'sine', 26); tone(76, 0.05, 2.2, 0.12, 'sine', 60); } return [200, 60, 200]; };   /* brølet skal kjennes: sub og bass under skriket */
  X.snd.rssol = () => { pks('Overheat', 0.35, { rate: 0.5, len: 4.4, fade: 0.4 }); if (hasT()) { tone(34, 0, 4.4, 0.2, 'sine', 52); tone(90, 0, 4.4, 0.05, 'sawtooth', 260); } return [40, 40, 40]; };
  X.snd.rskast = () => { pks('Hurricane', 0.35, { rate: 0.9, len: 0.9, fade: 0.5 }); return [80]; };
  X.sfx.push('Earthquake', 'Stomp', 'Hurricane', 'Dragon Dance', 'Blue Flare', 'Overheat', 'Explosion', 'Rock Slide');
  const CUES = [[Q.BANG, 'rsland'], [Q.BEAT - 0.3, 'rsving'], [Q.B1, 'rsband', 0], [Q.B2, 'rsband', 1], [Q.B2 + 0.42, 'rsband', 2], [Q.FIRE, 'rsild'], [Q.WIN, 'rsglass'], [Q.GATH, 'rssol'], [Q.THROW, 'rskast'], [Q.BLAST, 'rsblast'], [Q.CRASH, 'rskrasj'], [Q.ROAR, 'cry'], [Q.ROAR, 'rsbrol']];
  const ENV = { rim: '#dfe8ff', glow: '#000000', fog: '#04050a', glowH: 1, ink: '#0a0d18' };
  /* lyset på ham: han er hvit i hvert bilde. Måneskinnet er nøkkellyset (ovenfra og forfra), skyggesiden er lys og blå, og kanten er hvit. Kula og strålen lyser ham
     nedenfra og forfra, og etter sprengningen lyser ilden ham forfra. */
  const figLight = (S, t, ar) => { const U = K.U(), f = S.f, KL = S.KL, b = t - Q.BLAST, jk = S.jk || 0, bl = S.bl || 0, fl = ar ? 1 : min(1, (S.fl2 || 0) / 1.5 + (S.ex || 0) / 6), tf = nrm([0 - LAND[0], 1.2, -38 - LAND[1]]), kf = max(0.6 * jk, 0.7 * fl), kd = nrm(mix3(MOON, tf, kf));
    U.uKey.value.set(kd[0], kd[1], kd[2]); f.set('uKf', kd); U.uRim.value.set(MOON[0], MOON[1] * 0.6, MOON[2]).normalize(); U.uRimC.value.setRGB(0.9, 0.95, 1.1); U.uRimK.value = 0.8;
    const dk = S.dk || 0, kc = b < 0 ? [0.84, 0.93, 1.12] : [1.0, 0.97, 0.93], m = 1 - 0.28 * dk * (1 - jk);
    U.uKeyC.value.setRGB(mix(0.95 * m, kc[0], kf), mix(0.98 * m, kc[1], kf), mix(1.06 * m, kc[2], kf)); U.uShC.value.setRGB(mix(0.46, 0.5, fl) * (1 - 0.3 * dk), mix(0.52, 0.47, fl) * (1 - 0.3 * dk), mix(0.7, 0.56, fl) * (1 - 0.16 * dk));
    { const sk = ar ? 0 : (S.sk || 0); if (sk > 0.01) { const ku = nrm(mix3(kd, [0.1, 1, -0.25], 0.8 * sk)), kc2 = U.uKeyC.value; U.uKey.value.set(ku[0], ku[1], ku[2]); f.set('uKf', ku); kc2.setRGB(mix(kc2.r, 1.12, sk), mix(kc2.g, 0.99, sk), mix(kc2.b, 0.82, sk)); } }
    f.set('uMul', !ar && t >= T_UP - 0.05 && t < T_DESC ? [0.4, 0.46, 0.62] : [1, 1, 1]); const mth = S.mth, B = S.B || [0, 0, 0];   /* rett opp mot månen er han en mørk silhuett */
    KL.uPl.value.set(mth[0] + (B[0] - mth[0]) * 0.08, mth[1] - 1.2 + (B[1] - mth[1]) * 0.08, mth[2] + (B[2] - mth[2]) * 0.08, ar ? 0 : 1.1 * bl * (1 + 0.6 * (S.sq || 0)) + 1.5 * jk + 0.5 * (S.pf || 0) * (t < Q.FIRE ? 1 : 0));
    KL.uPl2.value.set(0, 6, -37, ar ? 0.3 : 0.6 * min(0.9, (S.wk || 0) * (b < 0 ? 0.5 : 0) + (S.ex || 0) * 0.3 + (S.fl2 || 0) * 0.45)); { const hotk = b < 0 ? 0.8 : Math.exp(-b / 0.25); KL.uPl2C.value.set(mix(1, 0.7, hotk), 0.8, mix(0.6, 1.1, hotk)); }
    const tb = ar ? 0 : bandK(t), on = t < Q.B1 ? 0 : t < Q.BLAST ? 1 : max(0, 1 - (t - Q.BLAST) / 1.5); KL.uTb.value.set(tb / 3 + 0.01, ar ? 0 : on, c01((t - Q.B2) / (Q.FIRE - Q.B2)) * 0.6 + 0.4 * jk, 0); };
  G3D.def('c3:643', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'N.s Dragon', auto: Q.AUTO, bed: 'sfx/natur/reshiram_intro.mp3', next: { fade: 0.6, gap: 0.4, at: 0.2, hit: 2.4 } }, fig: 2, models: ['reshiram'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); S.KL = figPatch(T, S.f); return S; },
    act(S, t, o) { const pf = FPERF(), P = setRs(S, pf, t), G = S.G, lys = /lys/.test(alt()); S.P = P; S.mth = G.pt('Head', 0, 0.35, 1.05); HDR = G.pt('Head', 0, 0.3, 0.35); stage(S, t, 0); figLight(S, t, 0);
      /* skyggen hans i måneskinnet: der kroppen står mellom månen og gulvet. Høyt oppe er den myk og langt unna, og den blir skarp når han lander */
      { const hy = P.hip[1], LU = S.LU, lift = (P.wl[0] + P.wr[0]) / 2, span = 1.6 + 9.2 * SC / 1.6 * max(0.25, cos((29 + lift) * RAD)), ps = P.psi;
        LU.uSh.value.set(P.hip[0] - MOON[0] / MOON[1] * hy * 0.9, P.hip[2] - MOON[2] / MOON[1] * hy * 0.9, 0.5 + 0.12 * max(0, hy - 4.8), 0.85); LU.uShW.value.set(span, 2.3, cos(ps), sin(ps));
        if (t < T_UP) { const u = c01((t - 0.4) / 0.6); LU.uSh.value.set(mix(-13, 15, u), mix(-10, 4, u), 1.3, 0.9 * Math.sqrt(max(0, sin(PI * u)))); LU.uShW.value.set(12.5, 2.6, cos(0.5), sin(0.5)); } }
      eyes(S, P, 0.9 + 0.5 * (S.jk || 0)); S.rw = c01((t - Q.ROAR + 0.03) / 0.12) * (1 - sm5((t - Q.ROAR - 2.2) / 0.5));
      if (lys) { const U = K.U(); U.uShC.value.setRGB(0.5, 0.54, 0.64); U.uKeyC.value.setRGB(1, 1, 1.02); S.LU.uAmb.value.set(0.3, 0.32, 0.36); } },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const REG = { spid: 643, skin: SKIN, cues: CUES, roar: () => Q.ROAR,
    look(S, t, P, q) { const lys = /lys/.test(alt()), b = t - Q.BLAST; P.bloom = b < 0 ? 0.28 : 0.24; P.bloomT = b < 0 ? 0.66 : 0.72; P.vig = lys ? 0 : 0.62; P.vigc = '#010205'; P.grain = 0.03;
      P.grade = { tint: '#eef2ff', sat: 1.0, con: 1.04, lift: '#020306', exp: 1 };
      if (!lys && b >= 0 && b < 0.4) { P.fl = max(P.fl || 0, 0.1 * Math.exp(-b / 0.07)); P.fc = '#ffe9c8'; }   /* et kort, varmt glimt i bruddet: aldri et hvitt bilde */
      if (!lys && t >= T_UP && t < T_DESC) { const cp = K.camPos(), m = K.proj(cp.x + MOON[0] * 500, cp.y + MOON[1] * 500, cp.z + MOON[2] * 500); if (m.z < 1) P.rays = { x: m.x, y: m.y, a: 0.6 * sm5((t - T_UP) / 0.3), len: 0.92 }; }   /* rett opp: strålene er skyggene av vingene */
      if (!lys && t > Q.CRASH - 1.1 && t < Q.CRASH + 0.75) { const cp = K.camPos(), m = K.proj(cp.x + MOON[0] * 500, cp.y + MOON[1] * 500, cp.z + MOON[2] * 500);   /* raset: månelyset stråler inn mellom blokkene */
        if (m.z < 1 && m.x > -60 && m.x < 572 && m.y > -60 && m.y < 444) P.rays = { x: m.x, y: m.y, a: 0.55 * sm5((t - Q.CRASH + 1.1) / 0.5) * (1 - sm5((t - Q.CRASH - 0.35) / 0.4)), len: 0.9 }; }
      if (!lys && t > Q.B1) { P.heat = t < Q.FIRE ? 0.1 + 0.2 * sm5((t - Q.B1) / 2) : 0.2 + 0.2 * sm5(b / 1) + 0.25 * (S.sk || 0); P.heatY = 250; P.heatUp = 110; P.heatDn = 60; } },
    over: (x, t, o) => { if (/lys/.test(alt())) return; return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Reshiram', skin: SKIN })); },
    fx(S, t, P, q) { if (/lys/.test(alt())) return; const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 50) * RAD / 2), jk = S.jk || 0, bl = S.bl || 0;
      const blob = (m, r, col, a, add) => { const p = K.proj(m[0], m[1], m[2]); if (p.z >= 1) return; const d = max(1, Math.hypot(cp.x - m[0], cp.y - m[1], cp.z - m[2])); C.blob(p.x, p.y, min(260, max(4, r * 384 * zf / d)), col, a, add); };
      /* gløden rundt kula og der strålen treffer (myke lys, ikke hvite flater) */
      if ((jk > 0.02 || bl > 0.02) && S.mth) { blob(S.mth, 2.6, '#bcd8ff', 0.3 * max(jk, bl * 0.8), 1); if (jk > 0.02) blob(S.B, 6, '#9cc4ff', 0.24 * jk, 1); }
      if ((S.sk || 0) > 0.02 && S.sunP) blob(S.sunP, (S.sunR || 6) * 2.4, '#ffb060', 0.28 * S.sk, 1);
      /* trykkringene: lufta bøyes der noe stort slår til (nedslaget, vingeslaget, skuddet, vinduet, sprengningen) */
      if (t >= Q.ROAR && P.shock) { const a = t - Q.ROAR; for (const q of P.shock) { const ph = (q.r - 14) / 300, i = Math.round(((((ph - a / 0.72) % 1) + 1) % 1) * 3) % 3; q.a *= i === 0 ? 0.8 : 0.25; } }
      { const sk = P.shock || (P.shock = []), ring = (m, t0, d, big, amp) => { const u = (t - t0) / d; if (u <= 0 || u >= 1) return; const p = K.proj(m[0], m[1], m[2]); if (p.z >= 1) return; const dd = max(4, Math.hypot(cp.x - m[0], cp.y - m[1], cp.z - m[2])); sk.push({ x: p.x, y: p.y, r: 10 + u * big * 384 * zf / dd, w: 28, a: (amp || 26) * (1 - u) }); };
        ring([LAND[0], 0.5, LAND[1]], Q.BANG, 0.7, 26); ring([LAND[0], 7, LAND[1]], Q.BEAT, 0.8, 30); if (S.mth) ring(S.mth, Q.FIRE, 0.5, 16); ring([WIN[0], WIN[1], ZT + 1], Q.WIN, 0.6, 22); ring(SUN0, Q.THROW, 0.45, 20, 16); ring([WIN[0], WIN[1] - 2, ZT + 1], Q.BLAST, 0.9, 52, 12); }
      if (P.bulge && t >= Q.ROAR) P.bulge.a *= 0.6; } };
  /* ---------- Den gamle filmen bak en nøkkel: G3D.alt[643] = 'gammel' (live: &gammel=gammel) spiller runde 2 (c3/643r2.js) i stedet. Fila hentes bare da. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.g643 = X.g643 || {}; X.r643 = (ver, d) => { X.g643[ver] = grab('c3:' + ver + '_643', d); };
  const altV = () => /gammel|r2/.test(alt()) ? 'r2' : '', altJ = {}, altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.g643[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '643' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 643' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:643', REG), draw0 = F.draw, pre0 = F.pre, old = () => { const v = altV(); return v && X.g643[v] && G3D.isReady('c3:' + v + '_643') ? X.g643[v] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_643')) : pre0(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues : CUES; }, configurable: true }); }

  /* ---------- Arenaen i kampen ('c3:643a'): salen slik filmen sluttet. Tronveggen bak deg er sprengt og brenner (lyset kommer derfra), det brenner i to hauger i skipet
     til sidene for ham (aldri bak bildet av ham), og månesjakten står i røyken. Han er Gen 5-bildet lyst av stedet. Når stedet slår til, blusser brannene opp. ---------- */
  const AHOME = [LAND[0], 0, LAND[1]], ACAM = [-3.4, 2.6, -27, LAND[0], 6.5, LAND[1], 60], TA = Q.LEN + 6;
  if (typeof ARENA !== 'undefined') ARENA.def(643, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#03040a'); gr.addColorStop(0.5, '#0a0c16'); gr.addColorStop(0.8, '#2a1a14'); gr.addColorStop(1, '#0a0c14'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1c26'); gf.addColorStop(1, '#0c0d14'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Heat Wave']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(643, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    /* kameraet ser mot +z her (vi står ved tronen), og verktøykassas innsikting regner med −z: siktet løses her, så den ikke har noe å rette */
    cam: f => { const cp = ACAM.slice(0, 3), tg = ACAM.slice(3, 6), fv = ACAM[6]; for (let i = 0; i < 18; i++) { K.cam(cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], fv); const q = K.proj(AHOME[0], 0, AHOME[2]); tg[0] += (377 - q.x) * 0.02; tg[1] += (198 - q.y) * 0.02; } return { fv, cp, kq: 0, tg }; },
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S, 1); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.4), LU = S.LU;
      K.U().uTime.value = TA + (t % 600); stage(S, TA, 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
      LU.uL1.value.w *= 1 + 0.12 * pu + 0.4 * rg + 1.0 * zap; LU.uL2.value.w = 0.8 * (1 + 0.1 * pu + 0.4 * rg + 0.8 * zap); LU.uSh.value.w = 0; S.emb2.material.uniforms.uA.value = 0.6 + 0.4 * rg; S.zap = zap; S.rg = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#b2bad6', '#c0b6bc', rg), sat: 0.96, lift: '#03040a', lights: [{ col: '#ffd0a0', a: 0.16 + 0.2 * zap + 0.08 * rg, h: 0.45 }, { col: '#dfe8ff', a: 0.1, h: 0.3 }], rim: [{ col: '#e8eeff', dx: 0.4, dy: 0.8, a: 0.6 }, { col: '#ffc08a', dx: -0.4, dy: -0.7, a: 0.3 + 0.25 * rg + 0.3 * zap }],
        me: { amb: '#6a7290', sat: 0.96, lights: [{ col: '#ffd0a0', a: 0.12 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#e8eeff', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#020308', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03040a', sy: 0.2 });
      P.bloom = 0.3 + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.32 + 0.1 * rg; P.vigc = '#010205'; P.grain = 0.03; P.grade = { tint: '#eef2ff', sat: 0.98, con: 1.02, lift: '#020306', exp: 1 }; P.heat = 0.18 + 0.25 * rg + 0.4 * zap; P.heatY = 250; P.heatUp = 110; P.heatDn = 60; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
  X.f643 = { mkBody, setBody, mkPerf, BASE, PO, PLIST, lagOf, CLIP, at, blinks, SC, HF, SONG, PRE, place, stage, LG, RAMP };
})();
