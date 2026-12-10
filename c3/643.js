'use strict';
/* Fokusdex – Reshiram i 3D (steg 4.9, bygget helt på nytt av Fable 8.12 etter Jazz: «Dette var så dårlig at vi nesten må ta en ny runde for scratch»). Hentes av G3C.load(643).
   'c3:643'  introen (kommer under: STEDET, FILMEN).
   'c3:643m' bevegelsesprøven: han alene i fullt lys, filmet 3/4 fra siden. Han puster, ser seg om, tar steg, slår med vingene og brøler. Til verktøyene, ikke i appen.
   'c3:643a' arenaen i kampen.
   Den gamle filmen «Regnet når ikke ned» (v3) ligger bak nøkkelen 'v3' i G3D.alt[643] (c3/643v3.js, hentes bare da).
   1 enhet = 1 m. Gulvet er y = 0. Han er rundt 13 m høy (3,2 m i Pokédex).
   KROPPEN: modellen (3DS) har ingen animasjoner, og hvilestillingen er en T. All bevegelse skrives her, i tre lag:
     1. RIGGEN (mkBody, setBody): hvert ben dreies i figurens egne akser (X venstre, Y opp, Z fram), beina står med IK på nedslagene, og hælen løftes av seg selv når beinet strekkes.
     2. SPILLET (mkPerf): en tidslinje med steg, blikk og handlinger (vingeslag, brøl, pust inn, ild). Hver handling er kurver per kroppsdel med hver sin tid, så en bevegelse
        starter i hofta og brystet og vandrer ut i halsen, vingene og halen. Hoftene følger føttene, hodet følger blikket (hodet først, halsen etter).
     3. DET SOM HENGER ETTER: halen, manen og fjærene er kjeder av fjærer som drives av kroppen (X.chain), så de svinger etter og faller til ro.
   Alt er rene funksjoner av tiden. Det som er bygget, prinsippene, klagene og det åpne: work/raids3d/reshiram/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[643]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const wrap = a => Math.atan2(sin(a), cos(a)), bump = x => x <= 0 ? 0 : x * Math.exp(1 - x), bump2 = x => { const b = bump(x); return b * b; };   /* bump: opp til 1 ved x = 1, og så sakte ned (bump2 starter mykt: det som bare følger med i et støt) */

  /* ---------- MÅLENE ---------- */
  const SC = 1.6;                        /* figurens skala: modellens 8,1 enheter til toppen av manen blir 13 m */
  const SOLE = 0.21;                     /* tåleddet står så høyt over sålen (modellens mål) */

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
      /* verden → figurens ramme, og tilbake */
      toFig(w) { return V3(w[0], w[1], w[2]).sub(G.rp).multiplyScalar(1 / SC).applyQuaternion(qi); },
      toW(p) { const v = p.clone().applyQuaternion(qr).multiplyScalar(SC).add(G.rp); return [v.x, v.y, v.z]; },
      at(n) { return G.toW(Pabs(n)); },
      /* et punkt som sitter fast i et ben (x, y, z fra benet i hvilestillingens akser), i verden */
      pt(n, x, y, z) { return G.toW(Pabs(n).add(V3(x, y, z).applyQuaternion(Dabs(n)))); },
      dirOf(n, x, y, z) { const v = V3(x, y, z).applyQuaternion(Dabs(n)).applyQuaternion(qr); return [v.x, v.y, v.z]; },
      dirW(d) { const v = d.clone().applyQuaternion(qr); return [v.x, v.y, v.z]; },
      dirFig(d) { return V3(d[0], d[1], d[2]).applyQuaternion(qi); } };
    return G; };

  /* Holdningen han står i (STAND), målt mot Sugimoris bilde, HOME-modellen og Gen 5-bildet (posearket): på to bein under hoftene, kroppen lent fram, halsen opp i en S
     med hodet vannrett, vingene (armene) løftet opp og bak i en V med fjærene bakover, halen vannrett bak som motvekt. Vinkler i grader.
     Bøy om X: pluss = fram og ned for det som peker fram (brystet, nakken), og opp for det som peker bak (bekkenet, halen). Om Y: pluss = mot venstre.
     hipH = hoftenes høyde over bakken (modellens mål; × SC) · lean = hele kroppens helling fram · pel = bekkenet og halen · tor = brystet · n = nakkens tre ledd og hodet ·
     w = vingen: [løft over hvilestillingen, feid bak, vridd (forkanten ned), albuen bøyd, hånda bøyd, fjærene spredt, klørne krummet] · tp = halens ledd (opp).
     Vingene hviler lavt og bredt (w): ut til sidene og litt bak, med bøyd albue og fjærene hengende, som i GO og UNITE (Jazz 8.12: «Rashiram sine vinger kan også lengre ned.
     Ikke rett opp hele tiden.»). De løftes opp og bak i V-en (wHi) bare når en handling ber om det (sporet wUp: vingeslaget, oppspillet til ilden, brølet, stampet). fd = fjærene henger i ro. */
  const STAND = { hipH: 3.0, lean: 24, pel: -19, tor: -5, n: [-18, -12, 2, 14], w: [-18, 25, -32, 32, 20, 8, 14], wHi: [30, 32, 4, 14, 10, 0, 20], fd: [-9, 12], fe: 4, tp: [3, 3, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5], hoff: 0.45, half: 1.16 };
  const NECK = ['Neck1', 'Neck2', 'Neck3', 'Head'], TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6', 'Tail7', 'Tail8'], HAIR = [2, 3, 4, 5, 6, 7];
  const TOEOUT = 0.14, LEGK = 0.985;   /* tærne peker litt ut · beinet strekkes aldri helt (da låser kneet seg og rykker) */

  /* Setter kroppen fra en holdning P:
     hw [x, tillegg i høyden, z] hoftepunktet i verden · hipH · psi kursen · lean, roll · pel [bøy, gir, kreng] · tor [bøy, gir, kreng] · n[4], ny[4] nakken og hodet (bøy, gir) ·
     hroll hodets kreng · jaw · wl, wr vingene [løft, feid, vridd, albue, hånd, spredt, klør] · fl, fr fjærene som henger etter [opp, bak] · sh skuldrene løftet ·
     tp[8], ty[8] halen (opp, til siden) · hp[6], hy[6] manen (løft, til siden) · F føttene [venstre, høyre]: { p: [x, sålens høyde, z], lift: hælen løftet 0–1, toe: tærne ned i grader, yw } */
  const setBody = (S, P) => { const G = S.G; G.begin();
    G.place([P.hw[0], P.hipH * SC + (P.hw[1] || 0), P.hw[2]], P.psi, P.lean, P.roll || 0);
    G.rot('Hips', 'y', P.pel[1]).rot('Hips', 'z', P.pel[2]).rot('Hips', 'x', P.pel[0]); G.rot('Spine2', 'y', P.tor[1]).rot('Spine2', 'z', P.tor[2]).rot('Spine2', 'x', P.tor[0]);
    for (let i = 0; i < 4; i++) { G.rot(NECK[i], 'y', P.ny[i]); if (i === 3 && P.hroll) G.rot('Head', 'z', P.hroll); G.rot(NECK[i], 'x', P.n[i]); }
    G.rot('Jaw', 'x', P.jaw || 0);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', w = sd > 0 ? P.wl : P.wr, fe = (sd > 0 ? P.fl : P.fr) || [0, 0];
      if (P.sh) G.rot(s + 'Shoulder', 'z', sd * P.sh);
      G.rot(s + 'Arm', 'y', sd * w[1]).rot(s + 'Arm', 'z', sd * w[0]).rot(s + 'Arm', 'x', w[2]);
      G.rot(s + 'ForeArm', 'y', sd * w[3]); G.rot(s + 'Hand1', 'y', sd * w[4] * 0.6).rot(s + 'Hand1', 'z', -sd * w[4] * 0.5);
      { const fg = w[6] || 0; G.rot(s + 'Hand2', 'x', fg * 0.3); ['A', 'B', 'C', 'D'].forEach((c, i) => G.rot(s + 'Finger' + c, 'x', fg * (1 - 0.1 * i))); }   /* klørne midt på vingen: krummes og åpnes */
      for (const [c, k] of [['A', -1], ['B', 0], ['C', 1]]) { G.rot(s + 'Feeler' + c + '1', 'y', sd * (k * w[5] + fe[1] + (P.fs || 0))).rot(s + 'Feeler' + c + '1', 'z', sd * fe[0]); G.rot(s + 'Feeler' + c + '2', 'y', sd * (k * w[5] * 0.6 + fe[1] * 0.8 + (P.fs || 0) * 0.3)).rot(s + 'Feeler' + c + '2', 'z', sd * fe[0] * 0.8); } }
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
  /* kurver: nøkler [[tid, verdi, overgang]]. Overgangen gjelder veien INN til nøkkelen: 's' myk begge veier (standard), 'i' sakte start og fort inn, 'o' fort start og sakte inn, 'l' rett. */
  const EZ = { s: sm5, l: c01, i: k => 1 - sm5(Math.pow(1 - c01(k), 0.6)), o: k => sm5(Math.pow(c01(k), 0.6)),   /* 'o': farten er størst tidlig, men starter i null (ingen rykk); 'i' er speilbildet */ h: k => { k = c01(k); return k * k * (3 - 2 * k); } };
  const curve = keys => { const n = keys.length; return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; return mix(a[1], b[1], EZ[b[2] || 's']((t - a[0]) / (b[0] - a[0]))); }; };
  /* et spor: summen av klipp (hver handling legger sine nøkler, som starter og slutter i 0) */
  const mkTrack = () => { const L = [], f = t => { let v = 0; for (const c of L) if (t > c.a && t < c.b) v += c.f(t); return v; }; f.add = (t0, keys, k) => { const kk = keys.map(q => [t0 + q[0], q[1] * (k == null ? 1 : k), q[2]]); L.push({ a: kk[0][0], b: kk[kk.length - 1][0], f: curve(kk) }); return f; }; return f; };

  /* HANDLINGENE: hver er en tabell { spor: nøkler } med tiden regnet fra handlingens slag (0 = der lyden eller kraften treffer).
     Sporene: sink (m ned), lean, pelP, torP, n0–n3 (nakken og hodet, bøy), jaw, wLift, wSweep, wTwist, wElbow, wWrist, wSpread, fing (klørne), tail (halen opp, per ledd),
     shake (skjelvet i brølet), sh (skuldrene), brk (pusten holdes: 1 = helt), og med L eller R etter navnet bare den ene vingen. */
  const ACTS = {
    /* Vingeslaget (0 = bunnen av nedslaget, der lufta treffer gulvet): han synker litt og løfter vingene høyt med samlede fjær (silhuetten vokser), slår dem ned på et øyeblikk
       med strake albuer og spredte fjær, og løfter dem straks opp igjen med bøyde albuer og hender som henger etter. Vingene står aldri stille vannrett: bunnen er et øyeblikk
       de passerer. Kroppen løftes av slaget (hoftene opp, brystet opp), og halen går ned som motvekt. */
    beat: { wUp: [[-2.5, 0], [-0.95, 1], [1.3, 1], [3.9, 0]], sink: [[-1.7, 0], [-0.51, 0.28], [0.05, -0.18, 'h'], [1.02, 0.1], [3.06, 0]], lean: [[-1.7, 0], [-0.51, -4], [0.1, 5, 'h'], [1.36, 1], [3.4, 0]], torP: [[-1.7, 0], [-0.51, -6], [0.05, 5, 'h'], [1.7, 0]],
      n0: [[-1.53, 0], [-0.51, -4], [0.17, 4, 'h'], [2.04, 0]],
      wLift: [[-1.7, 0], [-0.51, 13], [0, -28, 'h'], [0.94, 7, 'h'], [2.04, -3], [3.74, 0]], wSweep: [[-1.7, 0], [-0.51, 6], [0, -44, 'h'], [1.02, 10], [2.72, 0]],
      wTwist: [[-1.7, 0], [-0.54, -6], [-0.05, -32, 'h'], [0.85, -10], [2.38, 0]], wElbow: [[-1.7, 0], [-0.58, 16], [-0.07, -12, 'h'], [0.77, 26], [1.87, 8], [3.74, 0]],
      wWrist: [[-1.7, 0], [-0.51, 10], [0.07, -14, 'h'], [0.85, 26], [2.04, 6], [3.74, 0]], wSpread: [[-1.7, 0], [-0.51, -6], [-0.03, 20, 'h'], [1.02, -4], [2.72, 0]],
      fing: [[-1.7, 0], [-0.51, 22], [0, -22, 'h'], [1.36, -6], [3.4, 0]], tail: [[-1.7, 0], [-0.51, 1.2], [0.1, -2.0, 'h'], [1.19, 0.8], [3.06, 0]], sh: [[-1.7, 0], [-0.51, 6], [0, -6, 'h'], [2.04, 0]] },
    /* Brølet: han synker ned og bak, halsen trekkes inn i en S med haka mot brystet og vingene samles (holdet), og så kaster han seg fram: hofta først, brystet, halsen strekkes,
       og kjeven åpnes sist, på lyden. Vingene slår opp og ut i en større V, klørne spriker, halen løftes som motvekt. Mens brølet varer, skjelver hodet og kjeven. */
    roar: { wUp: [[-1.5, 0], [-0.5, 1], [2.5, 1], [4.4, 0]], sink: [[-1.3, 0], [-0.52, 0.42], [0.1, 0.2, 'o'], [2.3, 0.26], [3.5, 0]], lean: [[-1.3, 0], [-0.54, -7], [0.12, 12, 'o'], [2.3, 15, 'l'], [3.7, 0]], pelP: [[-1.3, 0], [-0.54, 4], [0.12, -4, 'o'], [2.3, -4], [3.6, 0]],
      torP: [[-1.25, 0], [-0.52, -9], [0.13, 5, 'o'], [2.3, 6], [3.5, 0]],
      n0: [[-1.2, 0], [-0.5, -13], [0.15, 7, 'o'], [2.3, 8], [3.3, 0]], n1: [[-1.16, 0], [-0.48, -9], [0.17, 3, 'o'], [2.3, 4], [3.35, 0]],
      n2: [[-1.12, 0], [-0.46, 12], [0.19, -7, 'o'], [2.3, -7], [3.4, 0]], n3: [[-1.1, 0], [-0.44, 18], [0.2, -22, 'o'], [2.3, -19], [3.0, 6], [3.8, 0]],
      jaw: [[-0.3, 0], [-0.05, 7, 'i'], [0.1, 35, 'o'], [2.2, 31, 'l'], [2.6, 0, 'h']], shake: [[-0.02, 0], [0.14, 1], [1.9, 0.8, 'l'], [2.5, 0]],
      wLift: [[-1.3, 0], [-0.4, 8], [0.2, 21, 'o'], [2.3, 17], [3.8, 0]], wSweep: [[-1.3, 0], [-0.4, 12], [0.2, -7, 'o'], [2.3, -4], [3.8, 0]], wElbow: [[-1.3, 0], [-0.4, 20], [0.22, -9, 'o'], [2.3, -6], [3.8, 0]],
      wSpread: [[-0.4, 0], [0.3, 20, 'o'], [2.3, 18], [3.5, 0]], wTwist: [[-0.4, 0], [0.25, -8, 'o'], [2.3, -6], [3.6, 0]], fing: [[-1.3, 0], [-0.4, 26], [0.15, -24, 'o'], [2.3, -16], [3.4, 0]],
      tail: [[-1.3, 0], [-0.4, -1.4], [0.25, 2.6, 'o'], [2.3, 2.1], [3.9, 0]], sh: [[-1.3, 0], [-0.4, -4], [0.2, 7, 'o'], [2.3, 5], [3.6, 0]], brk: [[-1.3, 0], [-0.9, 1], [2.5, 1], [3.2, 0]] } };

  /* Tidslinja: o = { at: [x, z] der han står først, psi: kursen, steps: [{ t: nedslaget, f: fot (0 venstre, 1 høyre), x, z, yw, T: svingets lengde, h: løftet, stomp }],
       gaze: [[tid, varighet, punkt i verden eller null = rett fram]], acts: [[navn, tid, styrke]], t0 }. Gir pose(t) → holdningen til setBody, og signalene filmen trenger. */
  const mkPerf = o => { const t0 = o.t0 || 0, psi0 = o.psi || 0, at = o.at || [0, 0], hf = STAND.half * SC, c0 = cos(psi0), s0 = sin(psi0);
    const TR = {}, tr = n => TR[n] || (TR[n] = mkTrack());
    for (const a of o.acts || []) { const A = ACTS[a[0]]; for (const k in A) tr(k).add(a[1], A[k], a[2]); }
    for (const k of ['wUp', 'sink', 'lean', 'pelP', 'torP', 'n0', 'n1', 'n2', 'n3', 'jaw', 'shake', 'wLift', 'wSweep', 'wTwist', 'wElbow', 'wWrist', 'wSpread', 'fing', 'tail', 'sh', 'brk', 'wLiftL', 'wLiftR', 'wSweepL', 'wSweepR', 'wElbowL', 'wElbowR', 'wWristL', 'wWristR', 'fingL', 'fingR', 'blink']) tr(k);
    if (o.tracks) for (const k in o.tracks) for (const c of o.tracks[k]) tr(k).add(c[0], c[1], c[2]);
    /* føttene */
    const sg = o.stag || 0, FFI = [[{ t: -1e9, x: at[0] + hf * c0 + sg * s0, z: at[1] - hf * s0 + sg * c0, yw: psi0 }], [{ t: -1e9, x: at[0] - hf * c0 - sg * s0, z: at[1] + hf * s0 - sg * c0, yw: psi0 }]];   /* stag: venstre fot så langt foran høyre */
    const STEPS = (o.steps || []).slice().sort((a, b) => a.t - b.t); for (const s of STEPS) { s.T = s.T || 1.1; s.yw = s.yw == null ? psi0 : s.yw; FFI[s.f].push(s); }
    const footAt = (i, t) => { const L = FFI[i]; let k = 0; while (k + 1 < L.length && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1], since = t - a.t;
      const q = { p: [a.x, 0, a.z], lin: [a.x, a.z], lift: since < 2 ? 0.2 * Math.exp(-since / 0.13) : 0, toe: 0, sw: 0, yw: a.yw, air: 0 };   /* tærne lander først, og hælen synker ned når vekten kommer på */
      if (!b) return q; const u = (t - (b.t - b.T)) / b.T; if (u <= 0) return q; q.lin = [mix(a.x, b.x, u), mix(a.z, b.z, u)];   /* lin: der foten ville vært i jevn fart (hoftene følger den, så kroppen går jevnt framover mens foten selv starter og lander mykt) */
      const d = Math.hypot(b.x - a.x, b.z - a.z), H = b.h || min(1.05, 0.5 + 0.1 * d), R0 = 0.2;   /* de første 20 %: hælen løftes mens tærne står */
      q.sw = sin(PI * u);
      if (u < R0) { q.lift = max(q.lift, 0.9 * sm5(u / R0)); return q; }
      const v = (u - R0) / (1 - R0); q.air = 1; q.yw = a.yw + wrap(b.yw - a.yw) * sm5(v);
      const bw = b.bow ? [-(b.z - a.z) / (d || 1) * b.bow, (b.x - a.x) / (d || 1) * b.bow] : [0, 0];   /* bow: foten svinger i en bue utenom (vendingen) */
      if (b.stomp) { const up = sm5(v / 0.34), dn = v < 0.78 ? 0 : Math.pow((v - 0.78) / 0.22, 2.4), s = sm5(v / 0.6), bk = sin(PI * s); q.p = [mix(a.x, b.x, s) + bw[0] * bk, H * up * (1 - dn), mix(a.z, b.z, s) + bw[1] * bk]; q.lift = mix(0.9, 0.3, sm5(v / 0.5)) * (1 - dn) + 0.2 * dn; q.toe = 30 * sin(PI * min(1, v / 0.5)) * (1 - dn); return q; }
      const s = EZ.h(v), bk = sin(PI * s); q.p = [mix(a.x, b.x, s) + bw[0] * bk, H * Math.pow(sin(PI * v), v < 0.5 ? 1.5 : 1), mix(a.z, b.z, s) + bw[1] * bk];   /* opp mykt, og ned med fart: foten settes ned, den svever ikke ned */
      q.lift = mix(0.9, 0.2, sm5(v)); q.toe = v < 0.6 ? 42 * sin(PI * v / 0.6) : -10 * sin(PI * (v - 0.6) / 0.4); return q; };
    /* kursen: midt mellom føttene, tregt */
    const psiRaw = t => { const a = footAt(0, t).yw, b = footAt(1, t).yw; return a + wrap(b - a) / 2; }, PSI = X.follow(psiRaw, { f: 0.7, z: 1, t0 });
    /* hoftene: over foten som står (vekten flyttes dit mens den andre er i lufta), litt foran føttene, og de følger som en tung fjær */
    const hipRaw = t => { const A = footAt(0, t), B = footAt(1, t), ps = psiRaw(t), lat = -0.62 * (A.sw - B.sw), ho = STAND.hoff * SC;   /* lat: vekten til siden, over foten som står (pluss = mot venstre) */
      return [(A.lin[0] + B.lin[0]) / 2 + ho * sin(ps) + lat * cos(ps), (A.lin[1] + B.lin[1]) / 2 + ho * cos(ps) - lat * sin(ps)]; }, HIP = X.follow(hipRaw, { f: 0.85, z: 1, t0, mf: 1 });
    /* nedslagene: kroppen synker når vekten kommer på foten, og kommer sakte opp igjen */
    const landK = (t, tau, k2) => { let b = 0; for (const s of STEPS) { const a = t - s.t; if (a > 0 && a < 3) b += (s.stomp ? k2 || 1.5 : 1) * bump(a / tau) * Math.exp(-max(0, a - tau) * 1.2); } return b; };
    const landS = (t, tau, k2) => { let b = 0; for (const s of STEPS) { const a = t - s.t; if (a > 0 && a < 4) b += (s.stomp ? k2 || 1.5 : 1) * bump2(a / tau); } return b; };   /* det samme støtet slik resten av kroppen kjenner det: det starter mykt og kommer litt etter */
    /* høyden: beina er stive stenger, så hoftene er høyest når føttene står under ham og lavest når de står lengst fra hverandre (skrittet i annen), pluss støtet i nedslaget */
    const strideRaw = t => { const A = footAt(0, t), B = footAt(1, t), ps = psiRaw(t); return max(-1, min(1, ((A.p[0] - B.p[0]) * sin(ps) + (A.p[2] - B.p[2]) * cos(ps)) / (2.6 * SC))); };
    const bobAt = t => { const st = strideRaw(t); return -0.46 * st * st - 0.14 * landK(t, 0.16); };
    const BOB = X.follow(bobAt, { f: 2.4, z: 0.85, t0 });
    /* skrittet: +1 når venstre fot er framme, −1 når høyre er det (bekkenet dreies etter det, og brystet mot) */
    const STRIDE = X.follow(strideRaw, { f: 1.3, z: 0.9, t0 });
    const swayAt = t => footAt(0, t).sw - footAt(1, t).sw, SWAY = X.follow(swayAt, { f: 1.5, z: 0.8, t0 });
    const WALK = X.follow(t => footAt(0, t).sw + footAt(1, t).sw > 0.01 ? 1 : 0, { f: 0.55, z: 1, t0 });   /* går han? (mykt av og på: det som lever når han står, tones ut når han går) */
    /* blikket: punktet glir mykt fra det forrige til det neste, og hodet følger som en fjær (et lite overskudd), halsen tregere: hodet er framme først */
    const GZ = (o.gaze || []).slice().sort((a, b) => a[0] - b[0]);
    const fwdPt = t => { const h = hipRaw(t), ps = psiRaw(t); return [h[0] + 60 * sin(ps), 9.5, h[1] + 60 * cos(ps)]; };
    const gazePt = t => { let p = fwdPt(t); for (const g of GZ) { if (t <= g[0]) break; const q = g[2] || fwdPt(t); p = mix3(p, q, sm5((t - g[0]) / g[1])); } return p; };
    const aimRaw = t => { const p = gazePt(t), h = hipRaw(t), ps = psiRaw(t), hx = h[0] + 2.6 * sin(ps), hz = h[1] + 2.6 * cos(ps), dx = p[0] - hx, dy = p[1] - 10.2, dz = p[2] - hz; return [wrap(Math.atan2(dx, dz) - ps) / RAD, Math.atan2(dy, Math.hypot(dx, dz)) / RAD]; };
    const AIMH = X.follow(aimRaw, { f: 1.5, z: 0.72, t0 }), AIMN = X.follow(aimRaw, { f: 0.75, z: 0.95, t0 });
    /* pusten: inn litt fortere enn ut, og aldri helt jevn */
    const brPh = t => TAU * (t / 4.7) + 0.5 * sin(TAU * t / 23) - 1.2, breath = t => { const p = brPh(t); return sin(p + 0.4 * sin(p)); };
    /* sporene med etterslep: brystet først, så halsen, vingene, hendene og halen (og høyre vinge et bilde etter venstre, så de aldri går helt likt) */
    const WF = {}; for (const k of ['wLift', 'wSweep', 'wElbow', 'wWrist', 'wTwist', 'wSpread']) WF[k] = [0, 1].map(i => X.follow(t => tr(k)(t) + tr(k + (i ? 'R' : 'L'))(t), { f: 2.6, z: 0.62, t0 }));
    const WUP = X.follow(t => tr('wUp')(t), { f: 1.5, z: 0.8, t0 }), TAILUP = X.follow(t => tr('tail')(t), { f: 1.1, z: 0.6, t0 }), SINK = X.follow(t => tr('sink')(t), { f: 2.0, z: 0.85, t0 });
    /* kroppens egne vinkler (uten det som henger etter), til kjedene: [bøy, gir] i radianer for roten og for hodet */
    const rootAng = t => { const st = STRIDE(t); return [(STAND.lean + STAND.pel + tr('lean')(t) + tr('pelP')(t) + 1.6 * landS(t, 0.2)) * RAD, PSI(t) - 7 * RAD * st + 0.05 * SWAY(t), 0]; };
    const headAng = t => { const a = AIMH(t); return [-(a[1] - tr('n3')(t - 0.12)) * RAD, PSI(t) + a[0] * RAD, 0]; };
    /* 3. DET SOM HENGER ETTER: halen (åtte ledd), manen (seks ledd) */
    const TCH = X.chain({ n: 8, drive: rootAng, f: 0.95, fo: 0.9, z: 0.42, lim: 0.3, t0 }), HCH = X.chain({ n: 6, drive: headAng, f: 1.15, fo: 0.88, z: 0.55, lim: 0.32, t0 });
    const FEA = [0, 1].map(i => X.follow(t => [WF.wLift[i](t), WF.wSweep[i](t)], { f: 1.9, z: 0.35, t0 }));   /* fjærplatene: en mykere fjær etter vingen */
    const pose = t => { const A = footAt(0, t), B = footAt(1, t), hp = HIP(t), psi = PSI(t), st = STRIDE(t), sw = SWAY(t), br = breath(t) * (1 - 0.85 * c01(tr('brk')(t))), brL = breath(t - 0.3), lk = landS(t, 0.2), sink = SINK(t);
      const nz = (s, hz) => X.noise(t, s, hz), idle = 1 - c01(WALK(t) * 1.3), shk = tr('shake')(t);
      const ws = 0.24 * idle * nz(11, 0.16), P = { hw: [hp[0] + ws * cos(psi), BOB(t) - sink - 0.09 * br, hp[1] - ws * sin(psi)], hipH: STAND.hipH, psi, F: [A, B] };   /* ws: han flytter vekten sakte fra fot til fot når han står */
      P.lean = STAND.lean + tr('lean')(t) + 1.6 * lk + 0.6 * br; P.roll = -4 * ws;
      P.pel = [STAND.pel + tr('pelP')(t) - 0.6 * br, -7 * st, -2.6 * sw];   /* bekkenet: hofta på svingsiden går fram, og den synker litt */
      P.tor = [STAND.tor + tr('torP')(t - 0.05) - 4.2 * br - 1.2 * lk, 5 * st + 0.8 * nz(13, 0.17), 2.2 * sw + 5 * ws];   /* brystet dreier mot bekkenet, og løftes når han puster inn */
      /* halsen og hodet: holdningen, handlingene (hvert ledd litt senere enn det forrige), pusten (halsen gir etter så hodet står stille), og blikket */
      const ah = AIMH(t), an = AIMN(t), NP = [tr('n0')(t - 0.04), tr('n1')(t - 0.07), tr('n2')(t - 0.1), tr('n3')(t - 0.12)], NW = [0.2, 0.26, 0.3];
      P.n = STAND.n.map((v, i) => v + NP[i] + (i === 0 ? 2.0 * br : i === 1 ? 1.3 * br : 0) + (i < 3 ? -NW[i] * 0.7 * an[1] + 0.5 * lk : 0));
      P.ny = [0, 1, 2, 3].map(i => i < 3 ? NW[i] * an[0] : ah[0] - 0.76 * an[0]); P.n[3] += -(ah[1] - 0.532 * an[1]);   /* hodets eget spor (n3: haka ned eller snuten opp) legges i siktet, så blikket og handlingen virker sammen */
      P.hroll = 0.12 * (ah[0] - an[0]) + 1.6 * shk * nz(31, 7.5); P.aim = [ah[0] + 1.8 * shk * nz(32, 9), ah[1] - NP[3] + 1.2 * shk * nz(33, 8)];
      P.jaw = tr('jaw')(t) + 1.6 * shk * nz(34, 11) + 0.6 * max(0, -br);
      /* vingene: holdningen, handlingene gjennom en fjær (overskudd og ro), pusten, stegene (de gir etter i nedslaget), og klørne som lever */
      const wing = i => { const L = i ? 'R' : 'L', up = c01(WUP(t - (i ? 0.07 : 0))), W = STAND.w.map((v, j) => mix(v, STAND.wHi[j], up)), sd = i ? -1 : 1, lg = i ? 0.05 : 0, b2 = breath(t - 0.3 - lg), lk2 = landS(t - 0.05 - lg, 0.24);
        return [W[0] + (i ? -3 : 3) + WF.wLift[i](t - lg) + 3.6 * b2 - 4.5 * lk2 + 1.2 * nz(41 + i, 0.19) + 1.3 * shk * nz(45 + i, 6.3), W[1] + (i ? 4 : -2) + WF.wSweep[i](t - lg) + 2.5 * sd * st + 1.0 * b2, W[2] + WF.wTwist[i](t - lg), W[3] + WF.wElbow[i](t - lg) - 1.5 * b2 + 4 * lk2, W[4] + WF.wWrist[i](t - 0.06 - lg) + 2 * lk2, W[5] + WF.wSpread[i](t - 0.1 - lg) + 2.5 * shk * nz(47 + i, 7.1),
          W[6] + tr('fing')(t - 0.12 - lg) + tr('fing' + L)(t) + 5 * nz(43 + i, 0.23) + 4 * lk2]; };
      P.wl = wing(0); P.wr = wing(1); P.sh = tr('sh')(t - 0.04) + 1.6 * brL;
      for (const i of [0, 1]) { const fv = FEA[i](t), dl = fv[0] - WF.wLift[i](t), ds = fv[1] - WF.wSweep[i](t); const up = c01(WUP(t - (i ? 0.07 : 0))); P[i ? 'fr' : 'fl'] = [0.7 * dl + STAND.fd[0] * (1 - up), 0.6 * ds + STAND.fd[1] * (1 - up)]; } P.fs = STAND.fe;   /* fe: fjærene ligger bakover fra hånda, som på fasiten */
      /* halen: holdningen, løftet fra handlingene (roten først), og kjeden som henger etter kroppen */
      const tc = TCH.at(t), tu = TAILUP(t), TW = [0.5, 0.7, 1, 1, 1, 1, 1, 1];
      P.tp = STAND.tp.map((v, i) => v + tu * TW[i] * (i < 2 ? 1.6 : 1) + TW[i] * tc[i][0] / RAD + (i < 2 ? -0.5 * brL : 0)); P.ty = TW.map((w, i) => w * tc[i][1] / RAD + (i > 1 ? 1.1 * sin(TAU * 0.13 * t - 0.5 * (i - 2)) * idle : 0));
      /* manen: henger etter hodet, og løftes litt av pusten */
      const hc = HCH.at(t); P.hp = hc.map((r, i) => r[0] / RAD * 0.6 + 0.8 * sin(TAU * 0.17 * t - 0.55 * i) + shk * (1.5 + 0.9 * i + 2.2 * X.noise(t - 0.05 * i, 51, 5.5))); P.hy = hc.map((r, i) => r[1] / RAD * 0.6 + 1.6 * shk * X.noise(t - 0.05 * i, 53, 4.7));   /* i brølet løftes manen og flagrer */
      P.blink = tr('blink')(t); P.br = br; P.lk = lk; P.st = st; P.sw = sw; return P; };
    /* nedslagene som liste (til støvet, ristingen og lydene) */
    return { pose, steps: STEPS, footAt, hip: HIP, psi: PSI, tr, landK, breath, gazePt }; };
  /* hodet siktes: etter at kroppen er satt, måles hvor hodet faktisk peker, og resten legges på hodets eget ledd (to runder holder) */
  const aimHead = (S, P) => { const G = S.G, T = S.T, a = P.aim; if (!a) return; const ps = P.psi + a[0] * RAD, cp = cos(a[1] * RAD), want = G.dirFig([sin(ps) * cp, sin(a[1] * RAD), cos(ps) * cp]).normalize();
    for (let it = 0; it < 2; it++) { const fw = new T.Vector3(0, 0, 1).applyQuaternion(G.Dabs('Head')); let dy = wrap(Math.atan2(want.x, want.z) - Math.atan2(fw.x, fw.z)) / RAD, dp = (Math.asin(max(-1, min(1, fw.y))) - Math.asin(max(-1, min(1, want.y)))) / RAD;
      P.ny[3] = max(-38, min(38, P.ny[3] + dy * 0.9)); P.n[3] = max(-34, min(40, P.n[3] + dp * 0.9)); setBody(S, P); } };
  const setRs = (S, perf, t) => { const W = dbg(), P = perf.pose(t); if (W.RSP) W.RSP(P, t, STAND); setBody(S, P); if (!W.RSNOAIM) aimHead(S, P); return P; };
  /* øynene: åpne, og et blunk (lukket i tre bilder) der sporet 'blink' sier det. Lyset i øyet er svakt og rolig: huden rundt øyet ligger i samme tekstur, så øyet lyses aldri sterkere enn hodet */
  const eyes = (S, P, lum) => { S.f.eye(0, P.blink > 0.5 ? 0.5 : P.blink > 0.15 ? 0.75 : 0, 0.1 * (lum == null ? 1 : lum)); };
  const blinkAt = ts => ts.map(t => [t, [[-0.05, 0], [0, 1, 'l'], [0.1, 1], [0.18, 0, 'l']]]);

  /* ---------- BEVEGELSESPRØVEN ('c3:643m'): fullt lys, et rutenett på gulvet (to meter per rute) og en stolpe på 1,8 m som mål. Kameraet står 3/4 fra siden og følger rolig. ---------- */
  const LABF = `varying vec3 vW; uniform vec4 uFt; uniform vec2 uFtK;
${CO}
void main(){ vec2 w = vW.xz, g = abs(fract(w / 2. + .5) - .5) * 2.; float dc = length(cameraPosition - vW), ln = 1. - smoothstep(0., .02 + dc * .0012, min(g.x, g.y)), ch = mod(floor(w.x / 2.) + floor(w.y / 2.), 2.);
  vec3 col = mix(vec3(.2, .22, .27), vec3(.235, .255, .31), ch) * (1. - .35 * ln); vec2 a = w - uFt.xy, b = w - uFt.zw; col *= 1. - .5 * max(uFtK.x * exp(-dot(a, a) / 3.), uFtK.y * exp(-dot(b, b) / 3.));
  col = mix(col, vec3(.1, .11, .14), smoothstep(40., 130., dc)); gl_FragColor = vec4(col, 1.); }`;
  const MT = { LOOK: [3.2, 4.9, 6.3, 7.3], STEP0: 8.95, DT: 1.15, BEAT: 14.7, ROAR: 18.5, LEN: 22.6 };
  const MPERF = (() => { let p = null; return () => p || (p = mkPerf({ at: [0, -5], psi: 0, stag: 0.4,
    steps: [0, 1, 2, 3].map(k => ({ t: MT.STEP0 + k * MT.DT, f: k % 2 ? 0 : 1, x: (k % 2 ? 1 : -1) * [1.6, 1.6, 1.6, STAND.half * SC][k] * (k === 3 ? 1 : 1), z: -5 + [3.3, 6.6, 9.9, 9.9][k], T: MT.DT })),
    gaze: [[0.7, 1.3, [8, 7.5, 40]], [2.1, 1.0, null], [MT.LOOK[0], 1.1, [24, 5, 17]], [MT.LOOK[1], 1.5, [-22, 11, 22]], [MT.LOOK[2], 1.2, [10, 26, 30]], [MT.LOOK[3], 1.1, null], [MT.BEAT + 0.9, 1.0, [26, 5, 30]], [MT.ROAR - 1.2, 0.7, [24, 10.2, 45]], [MT.ROAR + 0.3, 2.0, [-6, 10.2, 60]], [MT.ROAR + 2.9, 1.0, null]],
    acts: [['beat', MT.BEAT], ['roar', MT.ROAR]], tracks: { blink: blinkAt([1.6, MT.LOOK[0] + 0.1, MT.LOOK[1] + 0.15, MT.LOOK[3] + 0.1, 13.2, MT.ROAR + 3.1]) } })); })();
  const ENVM = { rim: '#ffffff', glow: '#000000', fog: '#1a1c22', glowH: 1, ink: '#10131c' };
  const mkFig = (K, T, S) => { const gl = K.model('reshiram'); if (!gl) throw new Error('reshiram.glb mangler i pakken'); const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); };
  const labLight = (S, P) => { const U = K.U(); U.uFog.value.set(300, 900, 0.2); U.uKey.value.set(0.45, 0.8, 0.4).normalize(); U.uRim.value.set(-0.3, 0.35, -1).normalize(); U.uShC.value.setRGB(0.46, 0.5, 0.6); U.uKeyC.value.setRGB(1.0, 1.0, 1.02); U.uRimK.value = 0.25;
    S.f.set('uMul', [1, 1, 1]); S.f.set('uKf', nrm([0.45, 0.8, 0.4])); };
  G3D.def('c3:643m', { len: MT.LEN, hold: 0, R: MT.ROAR, fig: 2, models: ['reshiram'], edge: null, env: ENVM,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; S.LF = { uFt: K.uv(new T.Vector4(0, 0, 0, 0)), uFtK: K.uv(new T.Vector2(0, 0)) };
      const g = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), K.shader(VSD, LABF, S.LF)); g.frustumCulled = false; S.scene.add(g);
      const bk = new T.Mesh(new T.SphereGeometry(300, 16, 8), K.shader(VSD, `varying vec3 vW; void main(){ float h = normalize(vW).y; gl_FragColor = vec4(mix(vec3(.1, .11, .14), vec3(.02, .025, .035), smoothstep(0., .5, h)), 1.); }`, {}, { side: T.BackSide, depthWrite: false })); bk.frustumCulled = false; bk.renderOrder = -10; S.scene.add(bk);
      const pole = new T.Mesh(new T.BoxGeometry(0.5, 1.8, 0.5).translate(9, 0.9, -12), K.shader(VSD, `varying vec3 vW; void main(){ gl_FragColor = vec4(vec3(.85, .45, .2) * (.6 + .4 * step(.9, vW.y)), 1.); }`, {})); pole.frustumCulled = false; S.scene.add(pole);
      mkFig(K, T, S); return S; },
    act(S, t) { const pf = MPERF(), P = setRs(S, pf, t); labLight(S, P); eyes(S, P); S.P = P; S.rw = c01((t - MT.ROAR + 0.03) / 0.12) * (1 - sm5((t - MT.ROAR - 2.2) / 0.5)); S.LF.uFt.value.set(P.F[0].p[0], P.F[0].p[2], P.F[1].p[0], P.F[1].p[2]); S.LF.uFtK.value.set(Math.exp(-P.F[0].p[1] * 1.4), Math.exp(-P.F[1].p[1] * 1.4)); },
    shots: [[0, (S, u, a, t) => { const W = dbg(), h = MPERF().hip(t), q = W.SKCAM || [27, 3.4, h[1] + 23, h[0] - 0.6, 8.4, h[1] - 0.5, 29];   /* kameraet følger ham på skinner, 3/4 fra siden */ K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; if (W.HOOK) W.HOOK(S, t); }]] });
  const SKIN = { bg: '#080b12', top: '#e8f0ff', bot: '#3a4a7a', cap: '#c4d4ff', grad: ['#ffffff', '#dfe8ff', '#94b1ff'], lv: '#eef3ff', ink: [8, 10, 18] };
  X.reg('c3:643m', { spid: 643, skin: SKIN, cues: [[MT.ROAR, 'cry']], look(S, t, P) { P.bloom = 0; P.vig = 0; P.grain = 0; } });

  /* ================= FILMEN 'c3:643' «Hvit i månelyset» =================
     Tronsalen i N's Castle om natta. Det eneste lyset er måneskinnet gjennom det sprukne taket, i skrå sjakter med støv i. Han står der allerede, hvit i lyset, med ryggen
     halvt mot oss, og ser opp. Hodet over skulderen, øyet, og på låtas smell svinger han rundt og setter foten ned. Han ser på oss, går fem tunge steg ned gjennom skipet,
     slår med vingene én gang, trekker pusten (turbinen i halen gløder som forvarsel), og Blue Flare går fra munnen ned gjennom salen og sprenger portveggen.
     Det brenner bare der ilden traff. Brølet i det vide bildet, lyst av brannen han selv har tent.
     Salen: gulvet y = 0, skipet langs z. Tronen står på en trapp mot −z, porten er veggen ved z = ZG, og kameraet står for det meste i skipet og ser mot −z. */
  /* ---------- TIDENE: én tabell. SONG er tidene i introlåta «N's Dragon» (kartet i briefen, målt); filmens klokke starter PRE sekunder før låta (def.at = −PRE).
     Zekrom bruker den samme låta: tidene står her, så han kan velge andre. ---------- */
  const PRE = 3.0, s2t = s => PRE + s;
  const SONG = { HOLE: 3.45, BANG: 4.30, STEP: [10.40, 11.65, 12.90, 14.15, 15.40], BEAT: 17.90, IN: 21.0, FIRE: 23.22, BLAST: 24.47, CRASH: 26.93, ROAR: 29.77, NAME: 32.5, AUTO: 41.0 };
  const Q = {}; for (const k in SONG) Q[k] = Array.isArray(SONG[k]) ? SONG[k].map(s2t) : s2t(SONG[k]);
  Q.LEN = Q.NAME + 1.8; Q.JEND = Q.FIRE + 2.9;   /* JEND: strålen slukner */

  /* ---------- SALEN ---------- */
  const HW = 24, HC = 30, PX = 15, ZG = 50, ZB = -40, DAIS = [0, -30], PZ = [-30, -18, -6, 6, 18, 30, 42];
  const MOON = nrm([-0.22, 0.8, -0.56]), MN = [-1.2, 6.5, 34], IMP0 = [0, 10];   /* månen (retningen mot den) · lysstripa på gulvet: midten, halve bredden, slutten · der strålen treffer porten */
  /* ---------- SPILLET I FILMEN ---------- */
  const PSI0 = -1.75, PSI1 = 0.2, C0 = [-0.5, -8], C1 = [-1.0, -6.6], HF = STAND.half * SC, FW1 = [sin(PSI1), cos(PSI1)], LF1 = [cos(PSI1), -sin(PSI1)];
  const along = d => [C1[0] + FW1[0] * d, C1[1] + FW1[1] * d], ftAt = (d, sd, w) => { const c = along(d); return { x: c[0] + sd * LF1[0] * w, z: c[1] + sd * LF1[1] * w }; };
  const CAMS = { s2: [-10, 2.2, 0], s4: [-12.4, 1.3, 2.6], s6: [-14, 1.4, 27], s9: [-12.2, 1.4, 23] }, GATE = [IMP0[0], IMP0[1], ZG];
  ACTS.flare = { wUp: [[-0.9, 0], [0.1, 1, 'o'], [1.5, 1], [3.8, 0]], wLift: [[-0.9, 0], [-0.1, 10], [0.25, 16, 'o'], [1.6, 6], [3.2, 0]], wSpread: [[-0.5, 0], [0.2, 18, 'o'], [1.8, 6], [3.2, 0]], wSweep: [[-0.9, 0], [0.2, -8, 'o'], [2.0, 0]],
    wElbow: [[-0.9, 0], [-0.1, 10], [0.25, -8, 'o'], [2.2, 0]], fing: [[-0.6, 0], [0.15, -20, 'o'], [2.4, 0]], sink: [[-0.1, 0], [0.2, 0.34, 'o'], [1.3, 0.05], [2.2, 0]], lean: [[-0.5, 0], [0.2, 6, 'o'], [1.6, 0]],
    tail: [[-0.6, 0], [0.3, 1.6, 'o'], [2.5, 0]], jaw: [[-0.2, 0], [0.2, 11, 'o'], [1.2, 4], [2.0, 0]] };
  /* Ilden (0 = strålen starter): han setter seg bak på hasene og trekker pusten lenge (brystet opp, halsen inn i en S, haka ned, vingene samlet, halen løftet), og kaster så
     hodet fram med åpen kjeve. Mens strålen står, dytter den ham bakover (vingene feies bak), og hodet og kjeven skjelver. Kjeven lukkes når lyset renner ut. */
  ACTS.fire = { wUp: [[-2.3, 0], [-0.8, 1], [3.0, 1], [4.8, 0]], sink: [[-2.2, 0], [-0.5, 0.28], [0.1, 0.15, 'o'], [2.9, 0.18], [4.2, 0]], lean: [[-2.2, 0], [-0.45, -9], [0.12, 8, 'o'], [1.0, 6], [2.9, 5], [4.3, 0]], pelP: [[-2.2, 0], [-0.45, 4], [0.12, -3, 'o'], [2.9, -3], [4.2, 0]],
    torP: [[-2.2, 0], [-0.45, -11], [0.13, 3, 'o'], [2.9, 3], [4.2, 0]], n0: [[-2.1, 0], [-0.42, -12], [0.15, 10, 'o'], [2.9, 10], [4.0, 0]], n1: [[-2.05, 0], [-0.4, -10], [0.17, 6, 'o'], [2.9, 6], [4.0, 0]],
    n2: [[-2.0, 0], [-0.38, 8], [0.19, -3, 'o'], [2.9, -3], [4.0, 0]], n3: [[-2.0, 0], [-0.36, 14], [0.2, 0, 'o'], [2.9, 0], [4.0, 0]],
    jaw: [[-0.6, 0], [-0.25, 5], [0.08, 32, 'o'], [2.75, 29, 'l'], [3.1, 0, 'h']], shake: [[-0.02, 0], [0.15, 0.75], [2.6, 0.6, 'l'], [3.0, 0]],
    wLift: [[-2.2, 0], [-0.45, 11], [0.2, 5, 'o'], [2.9, 4], [4.4, 0]], wSweep: [[-2.2, 0], [-0.45, 12], [0.2, 18, 'o'], [2.9, 15], [4.4, 0]], wElbow: [[-2.2, 0], [-0.45, 16], [0.22, 8, 'o'], [2.9, 8], [4.4, 0]],
    wSpread: [[-2.2, 0], [-0.45, -6], [0.25, 8, 'o'], [2.9, 6], [4.2, 0]], fing: [[-2.2, 0], [-0.45, 24], [0.15, -10, 'o'], [2.9, -6], [4.0, 0]], tail: [[-2.2, 0], [-0.5, 2.2], [0.25, 1.2, 'o'], [2.9, 1.0], [4.4, 0]],
    sh: [[-2.2, 0], [-0.45, 6], [0.2, -2, 'o'], [4.0, 0]], brk: [[-2.2, 0], [-1.8, 1], [3.0, 1], [3.8, 0]] };
  const FSTEPS = [
    /* vendingen: venstre fot åpner, høyre svinger rundt foran ham og settes ned på smellet (holdt i lufta, og så ned på et øyeblikk), venstre følger */
    { t: Q.BANG - 0.9, f: 0, x: 0.2, z: -5.6, yw: -0.9, T: 0.8 }, { t: Q.BANG, f: 1, x: C1[0] - LF1[0] * HF, z: C1[1] - LF1[1] * HF, yw: PSI1, T: 0.9, h: 2.0, bow: 1.0, stomp: 1 }, { t: Q.BANG + 1.15, f: 0, x: C1[0] + LF1[0] * HF, z: C1[1] + LF1[1] * HF, yw: PSI1, T: 0.85 },
    /* fem steg ned gjennom skipet på låtas slag, det siste samler føttene */
    Object.assign({ t: Q.STEP[0], f: 1, yw: PSI1, T: 1.2 }, ftAt(2.2, -1, 1.6)), Object.assign({ t: Q.STEP[1], f: 0, yw: PSI1, T: 1.25 }, ftAt(5.5, 1, 1.6)), Object.assign({ t: Q.STEP[2], f: 1, yw: PSI1, T: 1.25 }, ftAt(8.8, -1, 1.6)),
    Object.assign({ t: Q.STEP[3], f: 0, yw: PSI1, T: 1.25 }, ftAt(12.1, 1, 1.7)), Object.assign({ t: Q.STEP[4], f: 1, yw: PSI1, T: 1.25 }, ftAt(12.5, -1, HF)) ];
  const HOME = along(12.3);   /* der han står fra det siste steget */
  const FPERF = (() => { let p = null; return () => p || (p = mkPerf({ at: C0, psi: PSI0, stag: 0.35, steps: FSTEPS.map(s => Object.assign({}, s)),
    gaze: [[-5, 1, [C0[0] - 16, 27, C0[1] - 12]], [Q.HOLE - 2.3, 2.1, CAMS.s2], [Q.BANG + 0.2, 1.2, [CAMS.s4[0], 2.2, CAMS.s4[2]]], [Q.STEP[0] - 1.6, 1.3, [-3, 6, 40]], [Q.BEAT - 1.7, 1.0, [-3, 10, 46]], [Q.BEAT + 1.3, 1.3, [CAMS.s6[0], 2.5, CAMS.s6[2]]],
      [Q.IN - 0.2, 1.1, GATE], [Q.JEND + 0.5, 1.1, [CAMS.s9[0], 2.5, CAMS.s9[2]]], [Q.ROAR - 1.0, 0.7, [-12, 12.5, 45]], [Q.ROAR + 0.3, 2.0, [3, 12.5, 45]], [Q.ROAR + 2.8, 1.0, [CAMS.s9[0], 3, CAMS.s9[2] + 3]]],
    acts: [['flare', Q.BANG], ['beat', Q.BEAT], ['fire', Q.FIRE], ['roar', Q.ROAR]],
    tracks: { blink: blinkAt([1.9, Q.HOLE - 1.6, Q.BANG + 1.6, 10.4, Q.STEP[0] - 1.4, Q.BEAT + 1.5, Q.IN + 0.3, Q.JEND + 0.7, Q.ROAR + 3.0]),
      /* han senker hodet og ser på oss før han går: nysgjerrig før han er farlig */
      lean: [[Q.BANG + 2.2, [[0, 0], [1.5, 7], [3.0, 7], [4.1, 0]]]], n0: [[Q.BANG + 2.3, [[0, 0], [1.5, 9], [2.9, 9], [4.0, 0]]]], n1: [[Q.BANG + 2.4, [[0, 0], [1.5, 6], [2.8, 6], [3.9, 0]]]], sink: [[Q.BANG + 2.2, [[0, 0], [1.5, 0.16], [3.0, 0.16], [4.1, 0]]]] } })); })();

  /* Lyset i salen (felles for gulvet, steinen, taket, bannerne og lysstrålene): måneskinnet (et mønster på gulvet: en fliset stripe langs skipet med skygger av takbjelkene,
     ført opp langs lysets retning, så hullet i taket, sjaktene i lufta og lyset på gulvet er det samme), tre punktlys (uF0 munnen, uF1 brannen i porten, uF2 brannene i skipet)
     og strålen som et lys langs en linje (uJa–uJb). */
  const LG = `uniform vec3 uMoon, uMoonC, uAmb, uF0C, uF1C, uF2C, uJa, uJb, uJC; uniform vec4 uMn, uF0, uF1, uF2; uniform float uJk;
float moonPat(vec2 q){ float e = abs(q.x - uMn.x) + (fbm(q * .16) - .5) * 5.; float bz = abs(fract(q.y / 11. + .5) - .5) * 11.;
  return (1. - smoothstep(uMn.y - 1.4, uMn.y + .4, e)) * smoothstep(1.5, 2.3, bz + (vn(q * .5) - .5) * .8) * smoothstep(-38., -33., q.y) * (1. - smoothstep(uMn.z - 6., uMn.z, q.y)); }
float moonAt(vec3 P){ return moonPat(P.xz - uMoon.xz * (P.y / uMoon.y)); }
vec3 ptL(vec3 P, vec3 N, vec4 F, vec3 C, float wrap){ if (F.w <= 0.) return vec3(0.); vec3 d = F.xyz - P; float l = length(d); return C * F.w / (1. + l * l * .004) * max(dot(N, d / l) * (1. - wrap) + wrap, 0.); }
vec3 jetP(vec3 P){ vec3 ab = uJb - uJa; return uJa + ab * clamp(dot(P - uJa, ab) / dot(ab, ab), 0., 1.); }
vec3 lightAt(vec3 P, vec3 N, float wrap){ vec3 c = uAmb * (.6 + .4 * N.y) + uMoonC * uMn.w * moonAt(P) * max(dot(N, uMoon), 0.);
  c += ptL(P, N, uF0, uF0C, wrap) + ptL(P, N, uF1, uF1C, wrap) + ptL(P, N, uF2, uF2C, wrap);
  if (uJk > 0.) { vec3 d = jetP(P) - P; float l = length(d); c += uJC * uJk / (1. + l * l * .012) * max(dot(N, d / l) * .7 + .3, 0.); }
  return c; }`;
  const VORO = `float crk(vec2 p){ vec2 i = floor(p), f = fract(p); float m1 = 8., m2 = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + h22(i + g) - f); if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d; } return m2 - m1; }`;
  /* Gulvet: marmor i ruter med det blå teppet langs skipet, blankt nok til at ilden speiler seg. uStp = nedslagene (x, z, radius, styrke): hellene sprekker under ham.
     uFt = føttene, uBody = kroppens lange skygge i måneskinnet (x, z, lengde, styrke). */
  const FLF = `varying vec3 vW; uniform vec4 uStp[8], uFt, uBody; uniform vec2 uFtK;
${CO}
${LG}
${VORO}
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); float dc = length(cameraPosition - vW), lod = 1. - smoothstep(40., 110., dc);
  vec2 tq = w / 2.4, ti = floor(tq), tf = fract(tq); float ch = mod(ti.x + ti.y, 2.), jd = min(min(tf.x, 1. - tf.x), min(tf.y, 1. - tf.y)), joint = mix(1., smoothstep(0., .03, jd), lod);
  float vein = fbm(w * .5 + ti * 3.1), n2 = vn(w * 2.3);
  vec3 alb = mix(vec3(.25, .27, .32), vec3(.5, .52, .58), ch) * (.78 + .44 * vein) * mix(.45, 1., joint);
  float cx = abs(w.x + 1.2), car = step(cx, 3.4);
  alb = mix(alb, mix(vec3(.05, .08, .27), vec3(.55, .42, .14), step(2.95, cx) * step(cx, 3.15)) * (.8 + .3 * n2), car);
  float ck = 0.; for (int i = 0; i < 8; i++) { vec4 s = uStp[i]; if (s.w <= 0.) continue; ck = max(ck, (1. - smoothstep(s.z * .45, s.z, length(w - s.xy) + (vn(w * 1.3) - .5) * 1.4)) * s.w); }
  float cr = (1. - smoothstep(0., .06, crk(w * .7))) * ck * lod; alb *= (1. - .8 * cr) * (1. - .22 * ck);
  vec3 N = vec3(0., 1., 0.), col = alb * lightAt(vW, N, 0.);
  vec3 R = reflect(-V, normalize(vec3((vn(w * 1.7) - .5) * .06, 1., (vn(w * 1.7 + 4.) - .5) * .06))); float fres = (.03 + .97 * pow(1. - max(V.y, 0.), 4.)) * (.5 + .5 * ch) * (1. - .7 * ck);
  if (uF1.w > 0.) { vec3 d = uF1.xyz - vW; float l = length(d); col += uF1C * uF1.w * pow(max(dot(R, d / l), 0.), 50.) * 5. / (1. + l * l * .0015) * fres; }
  if (uJk > 0.) { vec3 d = jetP(vW + R * 12.) - vW; float l = length(d); col += uJC * uJk * pow(max(dot(R, d / l), 0.), 30.) * 2.2 * fres; }
  { vec2 a = w - uFt.xy, b = w - uFt.zw; col *= 1. - .6 * max(uFtK.x * exp(-dot(a, a) / 4.), uFtK.y * exp(-dot(b, b) / 4.));
    vec2 l2 = -normalize(uMoon.xz), d = w - uBody.xy; float al = dot(d, l2), ac = dot(d, vec2(-l2.y, l2.x)); col *= 1. - uBody.w * exp(-(al * al / (uBody.z * uBody.z) + ac * ac / 14.)) * moonAt(vW) * .8; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Steinen: aK = hva: 0 lys marmor, 1 mørk veggstein, 2 gull, 3 blått stoff, 4 søyleskaft (aC = søylens midte), 5 portveggen, 6 det som har falt ned.
     Portveggen: uImp = (x, y der strålen treffer, sprekkfrontens radius, gløden), uSp = (flammeskiven på veggen: radius, styrke), uBr = (bruddets radius, gløden i kanten). */
  const STV = `attribute float aK; attribute vec2 aC; varying vec3 vW, vN; varying float vK; varying vec2 vC;
void main(){ vK = aK; vC = aC; vN = normal; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const STF = `varying vec3 vW, vN; varying float vK; varying vec2 vC; uniform vec4 uImp, uSp, uBr;
${CO}
${LG}
${VORO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW), em = vec3(0.);
  float nz = fbm(vec2(vW.x + vW.z * .7, vW.y) * .55), n2 = vn(vec2(vW.x * 3. + vW.z * 2., vW.y * 3.));
  vec3 alb = vK < .5 ? vec3(.52, .54, .6) : vK < 1.5 ? vec3(.24, .25, .3) : vK < 2.5 ? vec3(.42, .3, .09) : vK < 3.5 ? vec3(.06, .09, .26) : vK < 4.5 ? vec3(.52, .54, .6) : vK < 5.5 ? vec3(.27, .28, .33) : vec3(.2, .2, .23);
  alb *= .78 + .4 * nz;
  if (vK > 3.5 && vK < 4.5) { float an = atan(vW.z - vC.y, vW.x - vC.x), fl = cos(an * 20.); N = normalize(N + vec3(-sin(an), 0., cos(an)) * fl * .45); alb *= .82 + .18 * fl; }
  if (vK < 1.5 || vK > 4.5) { vec2 bq = vec2((vW.x + vW.z) / 3.2 + floor(vW.y / 1.6) * .5, vW.y / 1.6); float bj = min(abs(fract(bq.x) - .5), abs(fract(bq.y) - .5)); alb *= .6 + .4 * smoothstep(.44, .5, .5 - bj + .44); }
  if (vK > 4.5 && vK < 5.5) { vec2 q = vW.xy - uImp.xy; float r = length(q) + (fbm(vW.xy * .3) - .5) * 5.; if (r < uBr.x) discard;
    float gx = abs(vW.x), arch = step(gx, 5.2) * step(vW.y, 15. - gx * gx * .13), band = step(abs(fract(vW.y / 3.4 + .2) - .5), .07) + step(abs(gx - .1), .12);
    alb = mix(alb, mix(vec3(.17, .13, .09) * (.7 + .5 * vn(vec2(vW.x * 5., vW.y * .6))), vec3(.42, .3, .09), min(band, 1.)), arch);
    vec2 wq = vW.xy + (vec2(vn(vW.xy * .4), vn(vW.xy * .4 + 9.)) - .5) * 2.2; float ce = (1. - smoothstep(0., .05, crk(wq * .34))) * step(r, uImp.z), ce2 = (1. - smoothstep(0., .045, crk(wq * .95 + 7.))) * step(r, uImp.z * .55);
    float fr = smoothstep(uImp.z - 3.5, uImp.z, r), hot = max(ce, ce2 * .7) * uImp.w * (.25 + .75 * fr + .6 * (1. - smoothstep(0., uSp.x + 2., r))) * (1. - .55 * smoothstep(4., 16., r));
    em += mix(vec3(1., .42, .1), vec3(.82, .9, 1.), smoothstep(.5, 1.1, hot)) * hot;
    float rr = length(q), an = atan(q.y, q.x), sw = fbm(vec2(an * 3., rr * .5 - uTime * 5.)), sw2 = vn(vec2(an * 11., rr * .9 - uTime * 9.)), disc = (1. - smoothstep(uSp.x * .3, uSp.x, rr + (sw - .5) * uSp.x * .9 + (sw2 - .5) * uSp.x * .35)) * uSp.y;
    em += mix(mix(vec3(.1, .3, 1.), vec3(.55, .8, 1.), smoothstep(.15, .75, disc)), vec3(1.), smoothstep(.9, 1., disc) * (1. - smoothstep(uSp.x * .12, uSp.x * .3, rr))) * disc * (1.25 - .45 * smoothstep(.3, .8, sw2) * smoothstep(uSp.x * .25, uSp.x * .6, rr));
    float rim = (1. - smoothstep(uBr.x, uBr.x + 5., r)) * uBr.y; em += mix(vec3(1., .4, .08), vec3(1., .85, .6), smoothstep(.6, 1., rim * (.6 + .6 * n2))) * rim * (.5 + .5 * vn(vW.xy * 1.1 + uTime * 1.3)); alb *= 1. - .7 * rim; }
  vec3 col = alb * lightAt(vW, N, .12);
  if (vK > 1.5 && vK < 2.5) { vec3 d = uF1.xyz - vW; float l = length(d); float s = pow(max(dot(reflect(-d / l, N), V), 0.), 14.) * uF1.w / (1. + l * l * .004); d = jetP(vW) - vW; l = length(d); s += pow(max(dot(reflect(-d / l, N), V), 0.), 14.) * uJk / (1. + l * l * .01); col += vec3(1., .78, .34) * s * (.6 + .6 * n2); }
  gl_FragColor = vec4(mix(col + em, uFogC, fogK(vW) * (1. - min(dot(em, vec3(.4)), 1.))), 1.); }`;
  /* Taket: flatt og mørkt med kassetter. Der måneskinnet går gjennom, er det borte (det samme mønsteret som på gulvet, ført opp langs lyset), og kanten rundt hullet er lys. */
  const CLF = `varying vec3 vW;
${CO}
${LG}
void main(){ float m = moonPat(vW.xz - uMoon.xz * (vW.y / uMoon.y)); if (m > .5) discard; vec2 q = fract(vW.xz / 6.) - .5; float cof = smoothstep(.34, .42, max(abs(q.x), abs(q.y)));
  vec3 col = vec3(.13, .14, .17) * (.6 + .4 * cof) * (lightAt(vW, vec3(0., -1., 0.), .3) + uMoonC * uMn.w * .5 * smoothstep(.02, .5, m)); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Himmelen (gjennom taket og gjennom bruddet i porten): natt, månen bak et tynt skylag, stjerner. uSk = (gløden fra brannen nederst, –, –, –). */
  const SKF = `varying vec3 vW; uniform vec4 uSk; uniform vec3 uMoonD;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float cl = fbm(d.xz / (abs(d.y) + .25) * 1.4 + uTime * .006), md = dot(d, uMoonD);
  vec3 c = mix(vec3(.02, .03, .065), vec3(.006, .011, .03), smoothstep(0., .7, d.y)); c += vec3(.1, .13, .2) * smoothstep(.35, .8, cl) * (.25 + .9 * pow(max(md, 0.), 6.));
  c += vec3(.8, .86, 1.) * (smoothstep(.9992, .9996, md) + .35 * pow(max(md, 0.), 90.) + .1 * pow(max(md, 0.), 12.));
  { vec3 p = d * 80., i = floor(p), f = fract(p) - .5; float h = hs(dot(i, vec3(1., 57., 113.))); c += vec3(.7, .8, 1.) * step(.992, h) * smoothstep(.3, .05, length(f)) * .5 * (1. - smoothstep(.3, .7, cl)); }
  c += vec3(1., .45, .15) * uSk.x * exp(-max(d.y, 0.) * 5.) * (.5 + .5 * cl); gl_FragColor = vec4(c, 1.); }`;
  /* Lysstrålene i lufta: flak langs lysets retning, ett sett i hvert felt mellom takbjelkene. Styrken følger det samme mønsteret, og støvet driver i dem. */
  const SHV = `varying vec3 vW; varying vec2 vQ; void main(){ vQ = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const SHF = `varying vec3 vW; varying vec2 vQ; uniform vec3 uShN; uniform float uShA;
${CO}
${LG}
void main(){ vec3 V = cameraPosition - vW; float dc = length(V); float m = moonAt(vW), du = fbm(vec2(vW.x * .22 + vW.y * .1, vW.y * .16 - uTime * .05 + vW.z * .13)), du2 = vn(vec2(vW.x * 1.1 + uTime * .08, vW.y * .7));
  float a = m * (.3 + .9 * du) * (.8 + .4 * du2) * smoothstep(0., 2.5, vW.y) * smoothstep(1., .82, vQ.y) * smoothstep(2., 9., dc) * abs(dot(uShN, V / dc)) * uShA; gl_FragColor = vec4(uMoonC * a, 0.); }`;
  /* Bannerne: tungt, blått stoff med gull. De henger stille, løftes av vinden (uBn.y) og brenner nedenfra (uBn.x). */
  const BNV = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn; uniform float uTime;
void main(){ vQ = uv; float h = 1. - uv.y; vec3 p = position; p.z += sin(uTime * 1.3 + h * 5. + position.x) * .16 * h * (uBn.y * .4 + .2) + (sin(uTime * 3.7 + h * 9.) * .25 + 1.) * uBn.y * h * h * 1.5; p.y += uBn.y * h * h * .8;
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BNF = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn;
${CO}
${LG}
void main(){ float h = vQ.y, bn = uBn.x * 1.25 - h + (fbm(vec2(vQ.x * 6., h * 5. + 2.)) - .5) * .28; if (bn > 0. || (h < .06 && abs(fract(vQ.x * 3.) - .5) > .5 * (h / .06))) discard;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float bx = abs(vQ.x - .5), emb = step(abs(length((vQ - vec2(.5, .62)) * vec2(1., 2.6)) - .2), .03) + step(bx, .03) * step(.2, h) * step(h, .5);
  vec3 alb = mix(vec3(.04, .065, .21), vec3(.5, .38, .12), max(step(.42, bx), emb)) * (.75 + .4 * vn(vQ * vec2(30., 90.))); alb *= 1. - .85 * smoothstep(-.3, -.02, bn);
  vec3 col = alb * lightAt(vW, N, .35); col += mix(vec3(1., .45, .12), vec3(1., .9, .7), smoothstep(-.025, 0., bn)) * smoothstep(-.07, 0., bn) * step(.001, uBn.x);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Ilden. Strålen (Blue Flare): et bånd langs en bue fra munnen til veggen, som alltid vender mot kameraet. uK = (–, styrke, bredden ved roten og ytterst), uCut = (hvor langt
     fra roten den er sluppet: lyset renner ut fra munnen og inn i veggen, hvor langt den når), uFq = (farten, målestokken langs, hvor fliset kanten er, røyken rundt).
     Lagene legges over hverandre med alfa (aldri lagt sammen til hvitt): mørk røyk ytterst, dyp blå, lys blå, hvit kjerne, og mørke flak i flammen (FABLE.md, prinsipp 8). */
  const FIRE = `vec4 fire(float x, float yy, float rag, float smk, vec3 cF, vec3 cB, vec3 cC){ float ax = abs(x), n = fbm(vec2(x * 1.6, yy)), n2 = fbm(vec2(x * 3.7 + 5., yy * 2.1)), n3 = vn(vec2(x * 9., yy * 5.));
  float edge = ax + (n - .5) * rag + (n2 - .5) * rag * .5, body = 1. - smoothstep(.5, .74, edge), fringe = 1. - smoothstep(.7, .98, edge);
  float smoke = (1. - smoothstep(.78, 1.12, ax + (n - .5) * .5)) * smk, core = 1. - smoothstep(0., .42, ax + (n2 - .5) * .3), dark = smoothstep(.56, .8, n3 * .6 + n2 * .6) * .38;
  vec3 c = vec3(.02, .025, .04); float a = smoke * .6; c = mix(c, cF, fringe * .92); a = max(a, fringe * .8); c = mix(c, cB, body); a = max(a, body * .97); c = mix(c, cC, core * .75); c = mix(c, cF * .22, dark * body * (1. - core * .8));
  return vec4(c, a); }`;
  const FRV = `attribute float aU; varying float vU, vX; uniform vec3 uA, uB, uC; uniform vec4 uK;
vec3 bz(float u){ float v = 1. - u; return uA * v * v + uB * 2. * u * v + uC * u * u; }
void main(){ vec3 p = bz(aU), tg = normalize(bz(aU + .01) - bz(aU - .01)), sd = normalize(cross(tg, cameraPosition - p)); p += sd * position.x * mix(uK.z, uK.w, pow(aU, .6)); vU = aU; vX = position.x * 2.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FRF = `varying float vU, vX; uniform vec4 uK, uFq; uniform vec2 uCut; uniform vec3 uCa, uCb, uCc;
${CO}
${FIRE}
void main(){ float tp = smoothstep(uCut.x, uCut.x + .05, vU) * (1. - smoothstep(uCut.y - .04, uCut.y, vU)) * smoothstep(0., .02, vU); if (tp < .003) discard;
  vec4 f = fire(vX, vU * uFq.y - uTime * uFq.x, uFq.z, uFq.w, uCa, uCb, uCc); float a = f.a * uK.y * tp; gl_FragColor = vec4(f.rgb * a, a); }`;
  /* Brannene: få og store, bare der ilden hans har truffet (Jazz 8.12). aP = plass og størrelse, aS = (frø, når den tar fyr, hvilken vei den legges flat). uFf = (tiden, styrke,
     flat: brølet legger flammene ned, skala). Oransje ytterst, gulhvit i kroppen og et blekt, blått hjerte nederst, med mørk røyk som slipper i toppen. */
  const FLAME2 = `vec4 flame2(float x, float y, float sd, float sp){ float n = fbm(vec2(x * 1.8 + sd * 13., y * 2.2 - uTime * sp)), n2 = vn(vec2(x * 5. + sd * 7., y * 6. - uTime * sp * 2.));
  float w = (1. - y) * (.55 + .5 * n), sh = 1. - smoothstep(w * .6, w, abs(x + (n - .5) * .7 * y + (n2 - .5) * .2)); sh *= 1. - smoothstep(.5, 1., y + (n - .5) * .6);
  float core = sh * smoothstep(.8, .15, y) * (1. - smoothstep(0., w * .55, abs(x)));
  float ht = sh * (1.15 - y); vec3 c = mix(vec3(.7, .11, .02), vec3(1., .4, .06), smoothstep(.05, .35, ht)); c = mix(c, vec3(1., .72, .24), smoothstep(.35, .7, ht)); c = mix(c, vec3(1., .94, .76), smoothstep(.78, 1.08, ht) * .8);
  c = mix(c, vec3(.7, .82, 1.), core * .5 * smoothstep(.35, 0., y)); return vec4(c, sh); }`;
  const FFV = `attribute vec4 aP; attribute vec3 aS; varying vec2 vQ; varying float vS, vB; uniform vec4 uFf; uniform vec3 uRt;
void main(){ vQ = position.xy; vS = aS.x; vB = clamp((uFf.x - aS.y) / 1.3, 0., 1.); float sz = aP.w * (.3 + .7 * vB) * uFf.w, h = sz * 1.9 * (1. - .5 * uFf.z);
  vec3 p = aP.xyz + uRt * (position.x * sz * 1.5 + position.y * position.y * uFf.z * sz * 1.6 * aS.z) + vec3(0., position.y * h, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FFF = `varying vec2 vQ; varying float vS, vB; uniform vec4 uFf;
${CO}
${FLAME2}
void main(){ if (vB < .01) discard; float y = vQ.y, x = vQ.x * 2.; vec4 f = flame2(x * 1.7 + .5, y, vS, 1.5 + vS * .6), g = flame2(x * 1.7 - .45, y * 1.2, vS + 5., 1.9 + vS * .6), h = flame2(x * 2.2, y * 1.5, vS + 9., 2.3);
  float a = max(max(f.a, g.a), h.a * .9); vec3 c = f.a >= g.a ? f.rgb : g.rgb; c = mix(c, h.rgb, step(max(f.a, g.a), h.a * .9)); float base = (1. - smoothstep(0., .2, y)) * (1. - smoothstep(.4, .95, abs(x))); c = mix(c, vec3(1., .8, .42), base * .5); a = max(a, base * .85);
  float smk = (1. - a) * smoothstep(.25, .75, y) * (1. - smoothstep(.75, 1., y)) * smoothstep(.35, .7, fbm(vec2(x * 1.5 + vS * 3., y * 2. - uTime * .9))) * (1. - smoothstep(.55, 1., abs(x))) * .55;
  a *= uFf.y * vB; smk *= vB; gl_FragColor = vec4(c * a + vec3(.02, .018, .02) * smk, a + smk); }`;

  /* ---------- Byggeklosser ---------- */
  const merge = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0]; n += g.attributes.position.count; return [g, p[1] || 0, p[2] || [0, 0]]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Kk = new Float32Array(n), Cc = new Float32Array(n * 2); let o = 0;
    for (const [g, k, c] of gs) { const cnt = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(k, o, o + cnt); for (let i = 0; i < cnt; i++) { Cc[(o + i) * 2] = c[0]; Cc[(o + i) * 2 + 1] = c[1]; } o += cnt; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('aK', new T.BufferAttribute(Kk, 1)); out.setAttribute('aC', new T.BufferAttribute(Cc, 2)); return out; };
  const ribbon = (T, N) => { const P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = i / N; if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I); return g; };
  const quadsOf = (T, L) => { const P = [], Uv = [], I = []; L.forEach((q, k) => { for (const c of q) P.push(c[0], c[1], c[2]); Uv.push(0, 0, 1, 0, 0, 1, 1, 1); I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4 + 2, k * 4 + 1, k * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(Uv), 2)); g.setIndex(I); return g; };
  /* måneskinnet i et punkt, regnet her som i skyggeleggerne (uten den flisete kanten): til lyset på figuren og på støvet */
  const moonJS = (x, y, z) => { const qx = x - MOON[0] * y / MOON[1], qz = z - MOON[2] * y / MOON[1], bz = abs(((qz / 11 + 0.5) % 1 + 1) % 1 - 0.5) * 11; return (1 - c01((abs(qx - MN[0]) - MN[1] + 1.4) / 1.8)) * c01((bz - 1.5) / 0.8) * c01((qz + 38) / 5) * (1 - c01((qz - MN[2] + 6) / 6)); };
  /* brannene: [x, y, z, størrelse, tar fyr så lenge etter bruddet, hvilken vei den legges flat] */
  const FLS = [[IMP0[0] - 8.5, 2.2, ZG - 1.2, 5.6, 0.1, -1], [IMP0[0] + 9, 2.8, ZG - 1.2, 5.2, 0.25, 1], [IMP0[0] - 3, 0.4, ZG - 3, 4.6, 0.5, -1], [IMP0[0] + 4.5, 0.3, ZG - 2.5, 4.2, 0.4, 1], [IMP0[0] - 2.5, 19.5, ZG - 0.8, 4.2, 0.2, -1], [IMP0[0] + 6.5, 17, ZG - 0.8, 3.6, 0.35, 1],
    [-10, 0.4, 39, 4.4, 1.1, -1], [8, 0.4, 36, 4.8, 1.3, 1], [-8.5, 0.3, 8, 3.7, 1.9, -1], [9, 0.3, 10.5, 3.9, 2.1, 1], [-13, 9.5, 42, 3.6, 0.5, -1], [13, 10, 42, 3.4, 0.6, 1], [-13, 10.5, 30, 3.2, 1.2, -1], [13, 11, 30, 3.0, 1.4, 1]];
  const NVF = [[-8.5, 8], [9, 10.5], [-10, 39], [8, 36]];   /* brannene i skipet (der glødende biter landet) */

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uMoon: K.uv(V3(MOON[0], MOON[1], MOON[2])), uMoonC: K.uv(V3(0.6, 0.72, 1.0)), uAmb: K.uv(V3(0.011, 0.014, 0.024)), uMn: K.uv(V4(MN[0], MN[1], MN[2], 1)),
      uF0: K.uv(V4(0, 9, 0, 0)), uF0C: K.uv(V3(0.6, 0.8, 1)), uF1: K.uv(V4(IMP0[0], IMP0[1], ZG - 4, 0)), uF1C: K.uv(V3(1, 0.6, 0.3)), uF2: K.uv(V4(0, 3.5, 11, 0)), uF2C: K.uv(V3(1, 0.55, 0.25)),
      uJa: K.uv(V3(0, 9, 0)), uJb: K.uv(V3(0, 9, 40)), uJC: K.uv(V3(0.5, 0.72, 1)), uJk: K.uv(0) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    S.SKY = { uSk: K.uv(V4(0, 0, 0, 0)), uMoonD: K.uv(V3(MOON[0], MOON[1], MOON[2])) }; S.sky = addM(new T.SphereGeometry(500, 32, 16), K.shader(VSD, SKF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.GU = { uStp: K.uv([0, 1, 2, 3, 4, 5, 6, 7].map(() => V4(0, 0, 0, 0))), uFt: K.uv(V4(0, 0, 0, 0)), uFtK: K.uv(new T.Vector2(0, 0)), uBody: K.uv(V4(0, 0, 7, 0)) }; S.gnd = addM(new T.PlaneGeometry(300, 300).rotateX(-PI / 2), sh(VSD, FLF, S.GU));
    S.ST = { uImp: K.uv(V4(IMP0[0], IMP0[1], 0, 0)), uSp: K.uv(V4(0, 0, 0, 0)), uBr: K.uv(V4(0, 0, 0, 0)) };
    { const parts = [], ph = HC - 3;
      for (const z of PZ) for (const sx of [1, -1]) { const x = sx * PX, c = [x, z]; parts.push([new T.CylinderGeometry(1.45, 1.6, ph, 24, 1, true).translate(x, 1.5 + ph / 2, z), 4, c]); parts.push([new T.BoxGeometry(4.2, 1.5, 4.2).translate(x, 0.75, z), 0]); parts.push([new T.BoxGeometry(4.4, 1.5, 4.4).translate(x, HC - 0.75, z), 0]);
        parts.push([new T.CylinderGeometry(1.74, 1.74, 0.4, 24, 1, true).translate(x, 1.9, z), 2]); parts.push([new T.CylinderGeometry(1.6, 1.6, 0.4, 24, 1, true).translate(x, HC - 1.9, z), 2]); }
      const zl = ZG - ZB, zm = (ZG + ZB) / 2; parts.push([new T.PlaneGeometry(zl, HC).rotateY(-PI / 2).translate(HW, HC / 2, zm), 1]); parts.push([new T.PlaneGeometry(zl, HC).rotateY(PI / 2).translate(-HW, HC / 2, zm), 1]); parts.push([new T.PlaneGeometry(HW * 2, HC).translate(0, HC / 2, ZB), 1]);
      parts.push([new T.PlaneGeometry(HW * 2, HC, 48, 30).rotateY(PI).translate(0, HC / 2, ZG), 5]);
      for (let i = 0; i < 12; i++) { const r = 10.5 - i * 0.5; parts.push([new T.CylinderGeometry(r, r, 0.2, 48).translate(DAIS[0], 0.1 + i * 0.2, DAIS[1]), 0]); }
      parts.push([new T.CylinderGeometry(5.02, 5.02, 0.24, 48, 1, true).translate(DAIS[0], 2.3, DAIS[1]), 2]);
      const tz = DAIS[1] - 1.4; parts.push([new T.BoxGeometry(2.0, 1.0, 1.8).translate(0, 2.9, tz), 0]); parts.push([new T.BoxGeometry(1.6, 0.2, 1.4).translate(0, 3.5, tz + 0.1), 3]); parts.push([new T.BoxGeometry(2.0, 4.6, 0.45).translate(0, 4.7, tz - 1.0), 0]);
      for (const sx of [1, -1]) parts.push([new T.BoxGeometry(0.35, 0.9, 1.8).translate(sx * 0.95, 3.75, tz), 0]);
      parts.push([new T.BoxGeometry(2.3, 0.18, 0.55).translate(0, 7.05, tz - 1.0), 2]); parts.push([new T.ConeGeometry(0.55, 1.5, 4).translate(0, 7.9, tz - 1.0), 2]);
      S.stone = addM(merge(T, parts), sh(STV, STF, S.ST, { side: T.DoubleSide }));
      /* det som har falt ned: blokker og heller foran bruddet (de står der når røyken letter) */
      const rb = []; for (let i = 0; i < 26; i++) { const a = rnd(i, 701) * TAU, r = 2 + 15 * Math.pow(rnd(i, 702), 0.7), x = IMP0[0] + cos(a) * r * 0.9, z = ZG - 1.5 - abs(sin(a)) * r * 0.75, s = 0.7 + 2.2 * rnd(i, 703) * (1 - r / 22);
        const g = new T.BoxGeometry(s * 1.5, s, s * 1.2); g.rotateY(rnd(i, 704) * 3).rotateZ((rnd(i, 705) - 0.5) * 0.9).translate(x, s * 0.4, z); rb.push([g, 6]); }
      S.rub = addM(merge(T, rb), sh(STV, STF, S.ST, { side: T.DoubleSide })); S.rub.visible = false; }
    S.ceil = addM(new T.PlaneGeometry(300, 300).rotateX(PI / 2), sh(VSD, CLF, {}, { side: T.DoubleSide }), 0, HC, 0);
    /* lysstrålene: tre flak på tvers i hvert felt mellom bjelkene, og tre langs skipet (til bildene fra siden) */
    { const kx = MOON[0] / MOON[1] * HC, kz = MOON[2] / MOON[1] * HC, A = [], B = []; for (const zb of [-27.5, -16.5, -5.5, 5.5, 16.5, 27.5]) for (const dz of [-3, 0, 3]) { const z = zb + dz; A.push([[MN[0] - 8.5, 0, z], [MN[0] + 8.5, 0, z], [MN[0] - 8.5 + kx, HC, z + kz], [MN[0] + 8.5 + kx, HC, z + kz]]); }
      for (const dx of [-4, 0, 4]) B.push([[MN[0] + dx, 0, -36], [MN[0] + dx, 0, MN[2]], [MN[0] + dx + kx, HC, -36 + kz], [MN[0] + dx + kx, HC, MN[2] + kz]]);
      const n1 = nrm([0, -MOON[2], MOON[1]]), n2 = nrm([MOON[1], -MOON[0], 0]), o = () => Object.assign(K.blend.add(), { side: T.DoubleSide, depthWrite: false });
      S.SH = { uShN: K.uv(V3(n1[0], n1[1], n1[2])), uShA: K.uv(0.5) }; S.shA = addM(quadsOf(T, A), sh(SHV, SHF, S.SH, o())); S.shA.renderOrder = 3;
      S.SH2 = { uShN: K.uv(V3(n2[0], n2[1], n2[2])), uShA: K.uv(0.3) }; S.shB = addM(quadsOf(T, B), sh(SHV, SHF, S.SH2, o())); S.shB.renderOrder = 3; }
    /* støvet i lyset */
    S.motes = K.pts(170, i => { const h = 0.5 + 24 * rnd(i, 801), x = MN[0] + 12 * (rnd(i, 802) - 0.5), z = -34 + 62 * rnd(i, 803); return { p: [x + MOON[0] / MOON[1] * h, h, z + MOON[2] / MOON[1] * h], v: [0.12 * (rnd(i, 804) - 0.5), 0.05 - 0.12 * rnd(i, 805), 0.12 * (rnd(i, 806) - 0.5)], s: rnd(i, 807), b: 9 * rnd(i, 808), l: 9, z: 0.5 + 0.7 * rnd(i, 809) }; }, { loop: 1, add: 1, px: 13, c: ['#e6eeff', '#a9bdf0', '#6276a8'], sway: 0.5, fade: 0.5, a: 0.5 }); S.motes.renderOrder = 4; S.scene.add(S.motes);
    /* bannerne: på søylene mot skipet, og det store bak tronen */
    S.BN = []; S.bnL = []; const bn = (x, y, z, ry, w, h) => { const U = { uBn: K.uv(V4(0, 0, 0, 0)) }, m = addM(new T.PlaneGeometry(w, h, 6, 18).translate(0, -h / 2, 0), sh(BNV, BNF, U, { side: T.DoubleSide }), x, y, z); m.rotation.y = ry; S.BN.push(U); S.bnL.push([x, z]); return m; };
    for (const z of [-6, 6, 18, 30, 42]) { bn(13.3, 23, z, -PI / 2, 3.4, 12); bn(-13.3, 23, z, PI / 2, 3.4, 12); } bn(0, 26, ZB + 0.4, 0, 8, 16);
    /* strålen: flammen og kjernen */
    const jetM = ro => { const U = { uA: K.uv(V3(0, 9, 0)), uB: K.uv(V3(0, 9, 20)), uC: K.uv(V3(0, 9, 40)), uK: K.uv(V4(1, 0, 1, 2)), uFq: K.uv(V4(8, 12, 0.6, 0.6)), uCut: K.uv(new T.Vector2(0, 1)), uCa: K.uv(V3(0.1, 0.34, 1.0)), uCb: K.uv(V3(0.62, 0.84, 1.0)), uCc: K.uv(V3(1, 1, 1)) },
      m = addM(ribbon(T, 64), K.shader(FRV, FRF, U, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = ro; m.visible = false; return [m, U]; };
    { const a = jetM(6), b = jetM(7); S.jet = a[0]; S.JU = a[1]; S.jet2 = b[0]; S.JU2 = b[1]; }
    /* brannene */
    { const L = []; FLS.forEach((q, i) => { L.push(q); L.push([q[0] - 0.75 * q[3], q[1], q[2] - 0.5, q[3] * 0.72, q[4] + 0.25, q[5]]); L.push([q[0] + 0.8 * q[3], q[1], q[2] + 0.4, q[3] * 0.62, q[4] + 0.4, q[5]]); });
      const n = L.length, A = new Float32Array(n * 4), B = new Float32Array(n * 3); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set([rnd(i, 811), Q.BLAST + q[4], q[5]], i * 3); });
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aS', new T.InstancedBufferAttribute(B, 3)); g.instanceCount = n;
      S.FF = { uFf: K.uv(V4(0, 1, 0, 1)), uRt: K.uv(V3(1, 0, 0)) }; S.ffl = addM(g, K.shader(FFV, FFF, S.FF, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))); S.ffl.renderOrder = 5; S.ffl.visible = false; }
    /* støv og røyk (store, myke flekker; få, så det går i 60). Fargen settes for hvert bilde etter lyset der de er. */
    const DC = ['#aab6d0', '#66718c', '#2c3342'], SMC = ['#8a8480', '#45413f', '#151414'], pf = (n, init, o, ctr) => { const m = K.pts(n, init, Object.assign({ px: 180, c: DC, fade: 0.35, a: 0.4, sz0: 0.5, sz1: 1.8, shade: 1 }, o)); m.renderOrder = 4; m.ctr = ctr || [0, 3, 0]; m.a0 = (o && o.a) || 0.4; S.scene.add(m); (S.smk = S.smk || []).push(m); return m; };
    const puff = (x, z, t0, n, k, sd) => pf(n, i => { const a = rnd(i, sd) * TAU, r = (0.6 + 1.6 * rnd(i, sd + 1)) * k, sp = (3 + 6 * rnd(i, sd + 2)) * k; return { p: [x + cos(a) * r, 0.3 + 0.5 * rnd(i, sd + 3), z + sin(a) * r], v: [cos(a) * sp, 0.6 + 1.8 * rnd(i, sd + 4) * k, sin(a) * sp], s: rnd(i, sd + 5), b: 0.05 * rnd(i, sd + 6), l: 2.2 + 1.6 * rnd(i, sd + 7), z: (2.2 + 2.6 * rnd(i, sd + 8)) * k }; }, { t0, drag: 1.5, a: 0.42, sz0: 0.4, sz1: 2.3, fade: 0.25 }, [x, 1.5, z]);
    S.stSteps = FSTEPS.map((s, k) => puff(s.x, s.z, s.t, s.stomp ? 60 : 18, s.stomp ? 2.3 : k < 3 ? 0.8 : 1, 820 + 10 * k));
    /* pusten: han er varm, og salen er kald. Når han puster ut, står det damp fra neseborene (følger hodet; vises bare når hodet er i ro) */
    S.stBr = pf(16, i => ({ p: [0.5 * (rnd(i, 881) - 0.5), 0.2 * rnd(i, 882), 0.4 * rnd(i, 883)], v: [0.5 * (rnd(i, 884) - 0.5), 0.5 + 0.7 * rnd(i, 885), 1.6 + 1.2 * rnd(i, 886)], s: rnd(i, 887), b: 1.6 * rnd(i, 888), l: 1.6, z: 1.0 + 0.9 * rnd(i, 889) }), { loop: 1, drag: 1.1, a: 0.3, c: ['#e4eaf8', '#b4bfd8', '#8792b0'], sz0: 0.3, sz1: 2.4, fade: 0.3 }, [0, 10, 0]); S.stBr.vap = 1;
    /* stampet rister salen: støv og småstein drysser fra kanten av hullet i taket, gjennom lyset */
    S.stFall = pf(46, i => { const x = MN[0] + (rnd(i, 891) < 0.5 ? -1 : 1) * (5 + 2 * rnd(i, 892)) + MOON[0] / MOON[1] * HC, z = -30 + 50 * rnd(i, 893); return { p: [x, HC - 0.5, z + MOON[2] / MOON[1] * HC * 0.2], v: [0.3 * (rnd(i, 894) - 0.5), -2 - 3 * rnd(i, 895), 0.3 * (rnd(i, 896) - 0.5)], s: rnd(i, 897), b: 2.2 * rnd(i, 898), l: 3.2 + 1.5 * rnd(i, 899), z: 1.2 + 1.6 * rnd(i, 900) }; }, { t0: Q.BANG + 0.25, g: 7, drag: 0.5, a: 0.34, sz0: 0.5, sz1: 1.6, fade: 0.3 }, [MN[0], 16, -6]);
    /* vingeslaget: en vegg av støv som jages ned gjennom skipet og forbi kameraet */
    S.stGust = pf(70, i => { const x = HOME[0] + 20 * (rnd(i, 901) - 0.5), sp = 13 + 10 * rnd(i, 902); return { p: [x, 0.4 + 2.5 * rnd(i, 903), HOME[1] + 2 + 5 * rnd(i, 904)], v: [(x - HOME[0]) * 0.35, 0.8 + 2.4 * rnd(i, 905), sp], s: rnd(i, 906), b: 0.25 * rnd(i, 907), l: 3 + 1.5 * rnd(i, 908), z: 3.5 + 4 * rnd(i, 909) }; }, { t0: Q.BEAT, drag: 0.55, a: 0.36, sz0: 0.4, sz1: 2.2, fade: 0.25 }, [HOME[0], 3, HOME[1] + 14]);
    /* pusten inn: støvet foran ham suges mot munnen */
    S.stIn = pf(34, i => { const a = (rnd(i, 911) - 0.5) * 2.2, r = 8 + 10 * rnd(i, 912), p = [HOME[0] + sin(a) * r, 0.5 + 5 * rnd(i, 913), HOME[1] + 3 + cos(a) * r], tg = [HOME[0] - 0.3, 10.5, HOME[1] + 3.5], l = 1.5 + 0.5 * rnd(i, 914); return { p, v: mul(sub(tg, p), 0.62 / l), s: rnd(i, 915), b: 1.4 * rnd(i, 916), l, z: 1.6 + 1.6 * rnd(i, 917) }; }, { t0: Q.IN + 0.2, drag: -0.5, a: 0.3, sz0: 1.3, sz1: 0.4, fade: 0.3 }, [HOME[0], 5, HOME[1] + 9]);
    /* bruddet: røyken som velter inn i salen langs gulvet (mørk kjerne), søylen som står opp av bruddet, og støvet som blir hengende */
    S.stBlast = pf(90, i => { const a = (rnd(i, 921) - 0.5) * 2.6, sp = 9 + 17 * rnd(i, 922), r = 9 * rnd(i, 923); return { p: [IMP0[0] + sin(a) * r, 1 + 9 * rnd(i, 924) * rnd(i, 925), ZG - 2], v: [sin(a) * sp * 0.7, 0.5 + 3.5 * rnd(i, 926), -cos(a) * sp], s: rnd(i, 927), b: 0.7 * rnd(i, 928) * rnd(i, 929), l: 6 + 3 * rnd(i, 930), z: 7 + 8 * rnd(i, 931) }; }, { t0: Q.BLAST, drag: 0.75, a: 0.62, c: SMC, sz0: 0.35, sz1: 2.0, fade: 0.3 }, [IMP0[0], 5, ZG - 12]);
    S.stBall = pf(40, i => { const a = rnd(i, 941) * TAU, r = 7 * Math.sqrt(rnd(i, 942)); return { p: [IMP0[0] + cos(a) * r, IMP0[1] + sin(a) * r, ZG - 1.5], v: [cos(a) * 5, 5 + 7 * rnd(i, 943), -3 - 7 * rnd(i, 944)], s: rnd(i, 945), b: 0.3 * rnd(i, 946), l: 4 + 2 * rnd(i, 947), z: 6 + 6 * rnd(i, 948) }; }, { t0: Q.BLAST + 0.05, drag: 0.9, a: 0.6, c: SMC, sz0: 0.4, sz1: 2.1, fade: 0.3 }, [IMP0[0], 14, ZG - 5]);
    S.stCol = pf(44, i => { const f = FLS[i % FLS.length]; return { p: [f[0] + 1.5 * (rnd(i, 951) - 0.5), f[1] + f[3] * 1.3, f[2] - 0.5], v: [0.5 * (rnd(i, 952) - 0.5), 2.2 + 2 * rnd(i, 953), -0.4 - 0.6 * rnd(i, 954)], s: rnd(i, 955), b: 5 * rnd(i, 956), l: 5, z: 3 + 3 * rnd(i, 957) }; }, { loop: 1, drag: 0.25, a: 0.5, c: SMC, sz0: 0.5, sz1: 2.2, fade: 0.35 }, [0, 14, 34]);
    S.stHaze = pf(30, i => ({ p: [-20 + 40 * rnd(i, 961), 1.5 + 9 * rnd(i, 962), 2 + 44 * rnd(i, 963)], v: [0.5 * (rnd(i, 964) - 0.5), 0.3 + 0.5 * rnd(i, 965), -0.6 * rnd(i, 966)], s: rnd(i, 967), b: 8 * rnd(i, 968), l: 8, z: 9 + 8 * rnd(i, 969) }), { loop: 1, drag: 0.2, a: 0.2, c: SMC, sz0: 0.7, sz1: 1.5, fade: 0.4 }, [0, 6, 24]);
    /* brølet: røyken og støvet rundt ham jages ut */
    S.stRoar = pf(70, i => { const a = (rnd(i, 971) - 0.5) * 3.6, r = 3 + 5 * rnd(i, 972), sp = 14 + 15 * rnd(i, 973); return { p: [HOME[0] + sin(a) * r, 0.4 + 3 * rnd(i, 974), HOME[1] + 3 + cos(a) * r], v: [sin(a) * sp, 0.3 + 1.6 * rnd(i, 975), cos(a) * sp], s: rnd(i, 976), b: 0.16 * rnd(i, 977), l: 2 + 1.4 * rnd(i, 978), z: 5 + 6 * rnd(i, 979) }; }, { t0: Q.ROAR, drag: 1.4, a: 0.34, c: SMC, sz0: 0.5, sz1: 2.1, fade: 0.25 }, [HOME[0], 2.5, HOME[1] + 14]);
    /* gnister og glør: der strålen treffer, og glørne som driver etter bruddet */
    const GC = ['#f4f7ff', '#8fc0ff', '#2a5ad0'], EC = ['#fff4e0', '#ffb060', '#a83a10'];
    S.spk = K.pts(70, i => { const a = rnd(i, 981) * TAU, sp = 8 + 16 * rnd(i, 982); return { p: [IMP0[0], IMP0[1], ZG - 0.6], v: [cos(a) * sp, sin(a) * sp + 3, -2 - 9 * rnd(i, 983)], s: rnd(i, 984), b: 0.8 * rnd(i, 985), l: 0.5 + 0.5 * rnd(i, 986), z: 0.6 + 0.7 * rnd(i, 987) }; }, { loop: 1, add: 1, px: 26, c: GC, g: 9, fade: 0.4 }); S.spk.renderOrder = 7; S.scene.add(S.spk); S.spk.visible = false;
    S.emb = K.pts(130, i => { const a = rnd(i, 991) * TAU, r = 22 * Math.sqrt(rnd(i, 992)); return { p: [cos(a) * r, 0.3 + 12 * rnd(i, 993), ZG - 26 + sin(a) * r], v: [0.9 * (rnd(i, 994) - 0.5), 0.5 + 1.6 * rnd(i, 995), -0.3 - 1.2 * rnd(i, 996)], s: rnd(i, 997), b: 5 * rnd(i, 998), l: 3 + 2 * rnd(i, 999), z: 0.45 + 0.55 * rnd(i, 1000) }; }, { loop: 1, add: 1, px: 26, c: EC, sway: 0.5, fade: 0.5 }); S.emb.renderOrder = 7; S.scene.add(S.emb); S.emb.visible = false;
    /* veggen som går: tunge blokker (piksler, som figuren), glødende biter, og buen som faller til slutt */
    const blk = (n, sd, o, f) => { const m = K.shards(n, i => f(i, sd), o); S.scene.add(m); m.visible = false; return m; };
    S.deb = blk(64, 1010, { c: '#77747e', id: 207, grey: 0.6, sy: 0.75, seed: 5 }, (i, sd) => { const a = rnd(i, sd) * TAU, r = 9 * Math.sqrt(rnd(i, sd + 1)), sp = 3 + 7 * rnd(i, sd + 2), late = rnd(i, sd + 3) < 0.3; return { p: [IMP0[0] + cos(a) * r, max(1.5, IMP0[1] + sin(a) * r), ZG - 0.8], v: late ? [cos(a) * 1.5, 1, -1.5 - 3 * rnd(i, sd + 4)] : [cos(a) * sp, 3 + sin(a) * sp + 5 * rnd(i, sd + 5), -5 - 17 * rnd(i, sd + 4)], r: [2.2 * rnd(i, sd + 6), 3 * rnd(i, sd + 7), 2 * rnd(i, sd + 8)], s: rnd(i, sd + 9), b: late ? 0.6 + 1.8 * rnd(i, sd + 10) : 0.25 * rnd(i, sd + 10), l: 8, z: 0.9 + 2.3 * rnd(i, sd + 11) * rnd(i, sd + 12) }; });
    S.debH = blk(46, 1030, { c: '#ff9a3c', id: 208, grey: 0.05, em: 0.9, sy: 0.8, seed: 3 }, (i, sd) => { const a = rnd(i, sd) * TAU, sp = 6 + 12 * rnd(i, sd + 2); return { p: [IMP0[0] + cos(a) * 4, IMP0[1] + sin(a) * 4, ZG - 1], v: [cos(a) * sp * 0.8, 4 + sin(a) * sp * 0.6 + 6 * rnd(i, sd + 5), -8 - 20 * rnd(i, sd + 4)], r: [5 * rnd(i, sd + 6), 6 * rnd(i, sd + 7), 4 * rnd(i, sd + 8)], s: rnd(i, sd + 9), b: 0.2 * rnd(i, sd + 10), l: 6, z: 0.35 + 0.6 * rnd(i, sd + 11) }; });
    S.slab = blk(10, 1050, { c: '#6c6a74', id: 209, grey: 0.6, sy: 0.6, seed: 8 }, (i, sd) => ({ p: [IMP0[0] - 7 + 14 * rnd(i, sd), 19.5 + 3 * rnd(i, sd + 1), ZG - 1 - 1.5 * rnd(i, sd + 2)], v: [0.8 * (rnd(i, sd + 3) - 0.5), -0.5, -1 - 2.5 * rnd(i, sd + 4)], r: [0.9 * rnd(i, sd + 6), 0.5 * rnd(i, sd + 7), 0.8 * rnd(i, sd + 8)], s: rnd(i, sd + 9), b: 0.3 * rnd(i, sd + 10), l: 6, z: 2.4 + 1.8 * rnd(i, sd + 11) }));
    S.stCrash = pf(36, i => { const a = (rnd(i, 1061) - 0.5) * 3.4, sp = 5 + 9 * rnd(i, 1062); return { p: [IMP0[0] - 7 + 14 * rnd(i, 1063), 0.5 + rnd(i, 1064), ZG - 3], v: [sin(a) * sp, 1 + 3 * rnd(i, 1065), -cos(a) * sp * 0.9], s: rnd(i, 1066), b: 0.2 * rnd(i, 1067), l: 4 + 2 * rnd(i, 1068), z: 5 + 5 * rnd(i, 1069) }; }, { t0: Q.CRASH, drag: 1.0, a: 0.5, c: SMC, sz0: 0.4, sz1: 2.0, fade: 0.3 }, [IMP0[0], 3, ZG - 8]);
  };

  /* Lyset på figuren: ildens to punktlys i harde trinn (uPl strålen ved munnen, uPl2 brannen i porten), gløden nedenfra fra brannene på gulvet (uUp), og haleturbinen:
     modellens egen glødemaske (reshiram_inc.webp i pakken) lyser i åtte bånd fra roten og ut (uTb = bånd som er hvitglødende 0–1, masken på 0–1, gløden i de andre).
     Lagt inn i figurens egne materialer, ikke i motoren. Turbinen gløder bare som forvarsel rett før ilden (Jazz 8.12: «flamme dersom han skyter flamme»). */
  const figPatch = (T, f) => { const blk = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blk.needsUpdate = true;
    const U = { uPl: K.uv(new T.Vector4(0, 9, 0, 0)), uPlC: K.uv(new T.Vector3(0.6, 0.8, 1)), uPl2: K.uv(new T.Vector4(0, 8, ZG, 0)), uPl2C: K.uv(new T.Vector3(1, 0.62, 0.3)), tInc: K.uv(blk), uTb: K.uv(new T.Vector4(0, 0, 0, 0)),
      uTbA: K.uv(new T.Vector3(0.3, 0.5, 1.0)), uTbB: K.uv(new T.Vector3(0.86, 0.93, 1)), uUp: K.uv(new T.Vector4(0, 0.08, 0, 0)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPl2, uTb, uUp; uniform vec3 uPlC, uPl2C, uTbA, uTbB; uniform sampler2D tInc;\nvoid main(){').replace(a, a + ` { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .004); col += base * uPlC * (step(.06, lq) * .14 + step(.2, lq) * .26 + step(.45, lq) * .4);
        dq = uPl2.xyz - vW; lq = max(dot(N, normalize(dq)) * .8 + .2, 0.) * uPl2.w / (1. + dot(dq, dq) * .0012); col += base * uPl2C * (step(.06, lq) * .12 + step(.2, lq) * .22 + step(.45, lq) * .34);
        col += base * vec3(1., .7, .45) * uUp.x * (step(N.y, .2) * .1 + step(N.y, -.25) * .14) * exp(-max(vW.y, 0.) * uUp.y);
        float inc = texture2D(tInc, vUv).r, tz = clamp((-vO.z - 1.3) / 7.4, 0., 1.), hot = step(floor(tz * 8.) / 8. + .06, uTb.x), on = step(.3, inc) * step(1.3, -vO.z) * step(abs(vO.x), 1.7) * uTb.y;
        col = mix(col, mix(uTbA, uTbB, hot) * (.7 + .6 * inc) * mix(uTb.z, 1.4, hot), on); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; }
    try { Promise.resolve(G3D.src ? G3D.src('reshiram_inc.webp') : '').then(u => { if (!u) return; new T.TextureLoader().load(u, tx => { const m0 = f.mats.BodyB1 && f.mats.BodyB1.uniforms.map.value; if (m0) { tx.flipY = m0.flipY; tx.wrapS = m0.wrapS; tx.wrapT = m0.wrapT; } tx.colorSpace = T.NoColorSpace; tx.magFilter = T.NearestFilter; tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; U.tInc.value = tx; }); }, () => {}); } catch (_) {}
    return U; };

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const jetK = t => t < Q.FIRE ? 0 : t < Q.JEND ? sm5((t - Q.FIRE) / 0.07) * (0.93 + 0.07 * X.noise(t, 3, 9)) : max(0, 1 - (t - Q.JEND) / 0.4);   /* strålen: hel fra første bilde, og den dør ved at lyset renner ut */
  const breach = t => { const a = t - Q.BLAST, c = t - Q.CRASH; return a < 0 ? 0 : 9.2 * (1 - Math.exp(-a / 0.16)) + (c > 0 ? 1.6 * (1 - Math.exp(-c / 0.2)) : 0); };
  const fireI = t => { const a = t - Q.BLAST; return a < 0 ? 0 : (0.95 + 2.6 * Math.exp(-a / 0.35)) * (1 + 0.07 * X.noise(t, 5, 6) + 0.05 * X.noise(t, 9, 2.3)) + (t > Q.ROAR ? 0.5 * Math.exp(-(t - Q.ROAR) / 0.7) : 0); };
  const gust = (t, t0, tau) => bump2((t - t0) / tau);
  /* Stedet for hvert bilde. ar = arenaen (salen slik filmen sluttet). */
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, jk = ar ? 0 : jetK(t), FI = fireI(t), a = t - Q.FIRE, b = t - Q.BLAST, mth = S.mth || [HOME[0], 10.5, HOME[1] + 3];
    U.uFog.value.set(55, 230, 0.9);
    S.ST.uImp.value.set(IMP0[0], IMP0[1], a < 0.08 ? 0 : 2 + 14 * (1 - Math.exp(-(a - 0.08) / 0.7)), a < 0 ? 0 : b < 0 ? 1.2 : 0.3 + 0.9 * Math.exp(-b / 2.5));
    S.ST.uSp.value.set(2 + 6.5 * (1 - Math.exp(-max(0, a) / 0.35)), jk * (b < 0 ? 1 : 0.4), 0, 0); S.ST.uBr.value.set(breach(t), b < 0 ? 0 : 0.75 + 0.6 * Math.exp(-b / 1.5), 0, 0);
    { const e = b < 0 ? [IMP0[0], IMP0[1], ZG - 0.4] : [IMP0[0] + (IMP0[0] - mth[0]) * 0.5, IMP0[1] + (IMP0[1] - mth[1]) * 0.5, ZG + 22]; S.jend = e; LU.uJa.value.set(mth[0], mth[1], mth[2]); LU.uJb.value.set(e[0], e[1], min(e[2], ZG)); LU.uJk.value = jk * 1.5; }
    LU.uF0.value.set(mth[0], mth[1], mth[2] + 1.5, jk * 0.9);
    { const k = c01(b / 0.25); LU.uF1.value.set(IMP0[0], IMP0[1] - 2.5, ZG - 4, b < 0 ? jk * 1.7 : FI); LU.uF1C.value.set(mix(0.5, 1, k), mix(0.72, 0.6, k), mix(1, 0.3, k)); }
    LU.uF2.value.w = b < 1.2 ? 0 : 0.75 * sm5((b - 1.2) / 1.5) * (1 + 0.08 * X.noise(t, 15, 5));
    S.SH.uShA.value = 0.075 + 0.03 * sm5((b - 1) / 3); S.SH2.uShA.value = 0.085; S.SKY.uSk.value.x = b < 0 ? 0 : 0.35 + 0.5 * Math.exp(-b / 1.2);
    FSTEPS.forEach((s, k) => { const q = t - s.t, v = S.GU.uStp.value[k]; if (q < 0) v.set(0, 0, 0, 0); else v.set(s.x, s.z, (s.stomp ? 6.5 : k < 3 ? 2.6 : 3.4) * (0.55 + 0.45 * (1 - Math.exp(-q / 0.12))), (s.stomp ? 1 : 0.75) * min(1, q / 0.04)); });
    S.BN.forEach((u, k) => { const dz = S.bnL[k][1]; let w = 0.15 + 0.1 * X.noise(t + k * 3, 40 + k, 0.3);
      if (!ar) w += 0.5 * gust(t, Q.BANG + abs(dz - C1[1]) / 40, 0.35) + 1.3 * gust(t, Q.BEAT + max(0, dz - HOME[1]) / 16, 0.5) * (dz > HOME[1] - 8 ? 1 : 0.2) + 0.5 * jk * (dz > HOME[1] ? 1 : 0.2) + 2.0 * gust(t, Q.BLAST + (ZG - dz) / 55, 0.3) + 1.0 * gust(t, Q.ROAR + abs(dz - HOME[1]) / 40, 0.5);
      u.uBn.value.set(k >= 8 && k < 10 ? 0.9 * sm5((b - 0.5) / 3.5) : k >= 6 && k < 8 ? 0.8 * sm5((b - 1.2) / 4) : 0, w, 0, 0); });
    /* støvet og røyken: styrken per sky, og fargen etter lyset der den er */
    if (S.mth && !ar) { const d = S.jdir || [0, 0, 1], hv = S.hv || 0, ex = c01(-(S.brd || 0) * 11); S.stBr.position.set(mth[0], mth[1] + 0.25, mth[2]); S.stBr.rotation.y = Math.atan2(d[0], d[2]); S.stBr.material.uniforms.uA.value = 0.5 * ex * (1 - c01(hv / 2.5)) * (t < Q.IN ? 1 : 0); S.stBr.ctr = [mth[0], mth[1], mth[2]]; S.stBr.visible = t < Q.IN; } else S.stBr.visible = false;
    S.stCol.visible = b > 0.3; S.stCol.material.uniforms.uA.value = 0.5 * sm5((b - 0.3) / 1.5); S.stHaze.visible = b > 1; S.stHaze.material.uniforms.uA.value = 0.2 * sm5((b - 1) / 3);
    for (const m of S.smk) { const u = m.material.uniforms, c = m.ctr, base = m.base || (m.base = [u.uC0.value.clone(), u.uC1.value.clone(), u.uC2.value.clone()]);
      const mo = m.vap ? 0.8 : 0.12 + 0.6 * moonJS(c[0], c[1], c[2]), d1 = (IMP0[0] - c[0]) ** 2 + (IMP0[1] - c[1]) ** 2 + (ZG - 4 - c[2]) ** 2, lf = (b < 0 ? jk * 1.2 : FI) / (1 + d1 * 0.004) + LU.uF2.value.w * 0.5, fc = LU.uF1C.value;
      [u.uC0, u.uC1, u.uC2].forEach((q, j) => { const lj = lf * [1.15, 0.5, 0.16][j]; q.value.setRGB(base[j].r * (mo * 0.62 + lj * fc.x), base[j].g * (mo * 0.74 + lj * fc.y), base[j].b * (mo + lj * fc.z)); }); }   /* mørk kjerne: ilden lyser opp kanten av røyken, ikke det tette i midten */
    /* ilden, gnistene, glørne og veggen som går */
    S.jet.visible = S.jet2.visible = jk > 0.01; if (jk > 0.01) { const e = S.jend, d = S.jdir || [0, 0, 1], L = Math.hypot(e[0] - mth[0], e[1] - mth[1], e[2] - mth[2]), cut = [t > Q.JEND ? (t - Q.JEND) / 0.38 : 0, min(1, 0.2 + a / 0.1)];
      for (const [u, w0, w1, fq] of [[S.JU, 1.0, 3.8, [8, 13, 0.62, 0.7]], [S.JU2, 0.36, 1.5, [11, 17, 0.4, 0]]]) { u.uA.value.set(mth[0], mth[1], mth[2]); u.uB.value.set(mth[0] + d[0] * L * 0.5, mth[1] + d[1] * L * 0.5, mth[2] + d[2] * L * 0.5); u.uC.value.set(e[0], e[1], e[2]); u.uK.value.set(1, min(1, jk * 1.1), w0, w1); u.uFq.value.set(fq[0], fq[1], fq[2], fq[3]); u.uCut.value.set(cut[0], cut[1]); }
      S.JU2.uCa.value.set(0.42, 0.68, 1); S.JU2.uCb.value.set(0.9, 0.96, 1); }
    S.ffl.visible = b > 0.05; S.FF.uFf.value.set(ar ? Q.BLAST + 99 : t, 0.95, ar ? 0 : 0.8 * sm5((t - Q.ROAR) / 0.2) * (1 - sm5((t - Q.ROAR - 1.6) / 1.2)), 1 + (t > Q.ROAR && !ar ? 0.3 * Math.exp(-(t - Q.ROAR) / 0.6) : 0));
    S.spk.visible = !ar && a > 0.05 && t < Q.JEND + 0.2; S.spk.material.uniforms.uA.value = jk; S.emb.visible = b > 0.2; S.emb.material.uniforms.uA.value = 0.9 * min(1, b / 1.5);
    if (ar) { S.deb.visible = S.debH.visible = S.slab.visible = false; } else { S.deb.at(t, Q.BLAST, { g: 15, floor: 0.3 }); S.debH.at(t, Q.BLAST, { g: 13, floor: 0.2 }); S.slab.at(t, Q.CRASH - 1.5, { g: 15, floor: 0.7 }); }
    S.rub.visible = b > 1.0; S.jk = jk; S.FI = FI; };

  /* ---------- Kameraene: der et menneske kunne stått, lavt. Ni bilder; det store øyeblikket (veggen som går) og brølet står kameraet på stativ. ---------- */
  const CUT = [0, 4.35, Q.HOLE, Q.BANG - 0.3, Q.STEP[0] - 0.5, Q.BEAT - 1.5, Q.IN - 0.1, Q.FIRE + 0.68, Q.FIRE + 4.4];
  const SRC = [
    /* 1 salen: månesjaktene, støvet, og den hvite skikkelsen langt inne som ser opp */
    t => { const k = sm5(t / 4.8); return [-5.5, 1.3, mix(32, 27.5, k), -0.8, 6.9, -8, 36]; },
    /* 2 nærmere, 3/4 bakfra: han puster, og hodet dreies sakte over skulderen */
    t => { const k = sm5((t - 4.35) / 2.4); return [mix(-10.8, -10.1, k), 2.2, mix(0.9, 0.2, k), -1.6, 8.7, -8.2, 48]; },
    /* 3 øyet */
    (t, S) => { const h = (S && S.headP) || [-1.5, 11, -9]; return [-9.4, 3.4, -0.7, h[0], h[1] - 0.25, h[2], 24]; },
    /* 4 det vide bildet, på stativ: han svinger rundt, foten ned på smellet, støvringen, og han ser på oss */
    t => [-12.4, 1.3, 2.6, -0.8, 7.0, -6.6, 54],
    /* 5 fra sideskipet, lavt, mellom to søyler, på stativ: fem steg, tvers gjennom bildet */
    t => [-21, 2.6, 0.5, 0.2, 6.3, 0, 52],
    /* 6 forfra, på stativ: vingeslaget, og støvet som jages mot oss */
    t => [-14, 1.4, 27, HOME[0], 7.2, HOME[1], 40],
    /* 7 tett på fra siden: han trekker pusten, turbinen gløder, og strålen går */
    t => { const k = sm5((t - CUT[6]) / 2.6); return [mix(-12.6, -12, k), 2.2, mix(21.5, 21, k), HOME[0], 9.4, HOME[1] + 0.8, 44]; },
    /* 8 porten, på stativ: strålen over oss, sprekkene, og veggen som går */
    t => [-10, 1.6, 21, 0.5, 10.5, ZG, 48],
    /* 9 brølet: kameraet trekker seg ut før det, og står */
    t => { const k = sm5((t - CUT[8]) / 1.9); return [-12.2, 1.4, mix(21, 24, k), HOME[0] - 0.4, mix(7.2, 7.6, k), HOME[1], mix(42, 46, k)]; }];
  const RIG = ['kran', 'kran', 'stativ', 'stativ', 'stativ', 'stativ', 'kran', 'stativ', 'kran'];
  const LIVE = SRC.map((f, i) => i === 2 ? null : X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: 1.5, z: 1 }));
  const late = (S, t) => { const cp = K.camPos(); S.sky.position.copy(cp); K.face(S.dum); S.FF.uRt.value.set(1, 0, 0).applyQuaternion(S.dum.quaternion); };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || (LIVE[i] ? LIVE[i](t) : SRC[i](t, S)); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); const P = S.post, st = FSTEPS;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.8);
    if (i === 3) P.sh = X.hk(S, t, Q.BANG, 1.2, 1.7, 'f', [st[1].x, 0, st[1].z]) + X.hk(S, t, st[2].t, 0.6, 0.5, 'f', [st[2].x, 0, st[2].z]);
    if (i === 4) P.sh = X.hks(S, t, Q.STEP, 0.8, 0.9, 'f');
    if (i === 5) P.sh = X.hk(S, t, Q.BEAT + 0.9, 1.4, 0.7, 'p') + X.rk(S, 0.12 * gust(t, Q.BEAT + 1.0, 0.6), 2.4);
    if (i === 6) P.sh = X.hk(S, t, Q.FIRE, 1.0, 1.2, 'e', S.mth) + X.rk(S, 0.14 * S.jk, 2.6);
    if (i === 7) P.sh = X.hk(S, t, Q.BLAST, 1.6, 2.1, 'e', [IMP0[0], IMP0[1], ZG]) + X.hk(S, t, Q.CRASH, 1.0, 1.3, 'f', [IMP0[0], 0, ZG - 3]) + X.rk(S, 0.16 * S.jk, 2.6);
    if (i === 8) { P.sh = X.hk(S, t, Q.ROAR + 0.05, 1.8, 1.5, 'b', S.mth); X.mouth(S, S.f, Q.ROAR, t); P.spd *= 0.14; P.spc = '#ffe9c8'; }
    if (W.HOOK) W.HOOK(S, t); }]);

  /* ---------- Lydene: plassholdere av pakkens egne lyder, på tidene der bildet treffer (kontakten og lydstarten på samme bilde). Det som mangler, står i fable.md. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.rsstomp = () => { pks('Earthquake', 0.5, { rate: 0.6, len: 2.4, fade: 1.6 }); pks('Stomp', 0.6, { rate: 0.45, len: 1.6, fade: 1 }); if (hasT()) tone(38, 0, 1.4, 0.24, 'sine', 24); return [140, 40, 90]; };
  X.snd.rssteg = k => { pks('Stomp', 0.26 + 0.05 * (k || 0), { rate: 0.5, len: 1.3, fade: 0.9 }); if (hasT()) tone(44, 0, 0.8, 0.1 + 0.02 * (k || 0), 'sine', 30); return [40 + 12 * (k || 0)]; };
  X.snd.rsving = () => { pks('Hurricane', 0.5, { rate: 0.6, len: 2.6, fade: 1.8 }); pks('Gust', 0.4, { rate: 0.5, len: 2, fade: 1.2 }); return [60, 30, 60]; };
  X.snd.rsinn = () => { pks('Dragon Dance', 0.28, { rate: 0.55, len: 2.2, fade: 0.3 }); return [20, 20, 20]; };
  X.snd.rsild = () => { pks('Blue Flare', 0.75, { rate: 0.8, len: 3.4, fade: 1.2 }); pks('Overheat', 0.4, { rate: 0.7, len: 3, fade: 1.5 }); if (hasT()) tone(34, 0, 2.8, 0.24, 'sine', 24); return [200, 40, 160]; };
  X.snd.rsblast = () => { pks('Explosion', 0.9, { rate: 0.55, len: 4, fade: 2.6 }); pks('Rock Slide', 0.6, { rate: 0.55, len: 4, fade: 2.6 }); if (hasT()) tone(30, 0, 3.2, 0.3, 'sine', 20); return [260, 50, 200]; };
  X.snd.rskrasj = () => { pks('Rock Slide', 0.55, { rate: 0.45, len: 3, fade: 2 }); pks('Stomp', 0.5, { rate: 0.35, len: 2, fade: 1.4 }); return [120, 40, 100]; };
  X.sfx.push('Earthquake', 'Stomp', 'Hurricane', 'Gust', 'Dragon Dance', 'Blue Flare', 'Overheat', 'Explosion', 'Rock Slide');
  const CUES = [[FSTEPS[0].t, 'rssteg', 0], [Q.BANG, 'rsstomp'], [FSTEPS[2].t, 'rssteg', 0], [Q.STEP[0], 'rssteg', 1], [Q.STEP[1], 'rssteg', 2], [Q.STEP[2], 'rssteg', 2], [Q.STEP[3], 'rssteg', 2], [Q.STEP[4], 'rssteg', 1], [Q.BEAT - 0.25, 'rsving'], [Q.IN + 0.2, 'rsinn'], [Q.FIRE, 'rsild'], [Q.BLAST, 'rsblast'], [Q.CRASH, 'rskrasj'], [Q.ROAR, 'cry']];
  const ENV = { rim: '#dfe8ff', glow: '#000000', fog: '#04050a', glowH: 1, ink: '#0a0d18' };
  const MOONK = nrm([-0.45, 0.68, 0.45]);   /* nøkkellyset på ham: måneskinnet som faller inn fra siden foran (kantlyset er månen bak ham) */
  G3D.def('c3:643', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'N.s Dragon', auto: Q.AUTO, next: { fade: 0.6, gap: 0.4, at: 0.2, hit: 2.4 } }, fig: 2, models: ['reshiram'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D() }; place(T, S); mkFig(K, T, S); S.KL = figPatch(T, S.f); return S; },
    act(S, t, o) { const U = K.U(), f = S.f, KL = S.KL, G = S.G, pf = FPERF(), P = setRs(S, pf, t), lys = /lys/.test(alt()), b = t - Q.BLAST;
      { const m0 = S.mth0, m1 = G.pt('Head', 0, 0.35, 1.05); S.hv = m0 && abs(t - S.t0) < 0.1 && t !== S.t0 ? Math.hypot(m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]) / abs(t - S.t0) : 0; S.mth0 = m1; S.t0 = t; S.brd = pf.breath(t + 0.05) - pf.breath(t - 0.05); }
      S.P = P; S.mth = G.pt('Head', 0, 0.35, 1.05); S.jdir = nrm(G.dirOf('Head', 0, 0.02, 1)); S.headP = G.pt('Head', 0, 0.55, 0.5); stage(S, t, 0);
      const jk = S.jk, FI = S.FI, hp = pf.hip(t), mk = moonJS(hp[0], 8, hp[1]), kf = b < 0 ? 0.7 * jk : 0.72 * min(1, FI / 0.95), tf = nrm([IMP0[0] - hp[0], b < 0 ? 4 : 1.5, ZG - hp[1]]), kd = nrm(mix3(MOONK, tf, kf));
      /* han er hvit i hvert bilde: måneskinnet er nøkkellyset (bakfra og ovenfra), skyggesiden er lys og blå, og kanten mot månen er hvit. Når ilden kommer, tar den over forfra */
      U.uKey.value.set(kd[0], kd[1], kd[2]); f.set('uKf', kd); U.uRim.value.set(MOON[0], MOON[1] * 0.6, MOON[2]).normalize(); U.uRimC.value.setRGB(0.9, 0.95, 1.1); U.uRimK.value = 0.8;
      { const mc = 0.86 + 0.14 * mk, kc = b < 0 ? [0.82, 0.93, 1.12] : [0.95, 0.85, 0.71], k2 = b < 0 ? 0 : min(1, FI / 1.2) * 0.5; U.uKeyC.value.setRGB(mix(0.94 * mc, kc[0], kf), mix(0.97 * mc, kc[1], kf), mix(1.05 * mc, kc[2], kf)); U.uShC.value.setRGB(mix(0.5, 0.42, k2), mix(0.56, 0.4, k2), mix(0.72, 0.5, k2)); }
      f.set('uMul', [1, 1, 1]);
      KL.uPl.value.set(S.mth[0] + S.jdir[0] * 6, S.mth[1] + S.jdir[1] * 6, S.mth[2] + S.jdir[2] * 6, jk * 1.3); KL.uPl2.value.set(IMP0[0], 5, ZG - 6, b < 0 ? jk * 0.9 : FI * 0.42); KL.uPl2C.value.copy(S.LU.uF1C.value); KL.uUp.value.set(b < 1.2 ? 0 : 0.5 * sm5((b - 1.2) / 1.5), 0.08, 0, 0);
      { const a2 = t - Q.IN - 0.7, on = a2 < 0 ? 0 : t < Q.FIRE + 0.5 ? min(1, a2 / 0.3) : max(0, 1 - (t - Q.FIRE - 0.5) / 0.9); KL.uTb.value.set(c01(a2 / 1.3), on, 0.45 + 0.45 * c01(a2 / 1.3), 0); }
      eyes(S, P, 0.8 + 0.4 * kf); S.rw = c01((t - Q.ROAR + 0.03) / 0.12) * (1 - sm5((t - Q.ROAR - 2.2) / 0.5));
      S.GU.uFt.value.set(P.F[0].p[0], P.F[0].p[2], P.F[1].p[0], P.F[1].p[2]); S.GU.uFtK.value.set(Math.exp(-P.F[0].p[1] * 1.4), Math.exp(-P.F[1].p[1] * 1.4));
      { const l2 = nrm([-MOON[0], 0, -MOON[2]]); S.GU.uBody.value.set(hp[0] + l2[0] * 6, hp[1] + l2[2] * 6, 7.5, 0.8); }
      if (lys) { U.uShC.value.setRGB(0.46, 0.5, 0.6); U.uKeyC.value.setRGB(1, 1, 1.02); const kk = nrm([0.45, 0.8, 0.4]); U.uKey.value.set(kk[0], kk[1], kk[2]); f.set('uKf', kk); S.LU.uAmb.value.set(0.3, 0.32, 0.36); } },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const EXPO = 1.0;
  const REG = { spid: 643, skin: SKIN, cues: CUES, roar: () => Q.ROAR,
    look(S, t, P, q) { const lys = /lys/.test(alt()), b = t - Q.BLAST; P.bloom = b < 0 ? 0.24 : 0.2; P.bloomT = b < 0 ? 0.7 : 0.76; P.vig = lys ? 0 : 0.6; P.vigc = '#010205'; P.grain = 0.03;
      /* rett før ilden går bildet mørkere (prinsipp 8), og på strålens første bilde er lyset tilbake */
      const dk = t < Q.FIRE ? sm5((t - Q.FIRE + 1.3) / 1.0) : 0; P.grade = { tint: '#eef2ff', sat: 0.98, con: 1.02, lift: '#020306', exp: lys ? 1 : EXPO * (1 - 0.34 * dk) };
      if (!lys && b >= 0 && b < 0.4) { P.fl = max(P.fl || 0, 0.3 * Math.exp(-b / 0.08)); P.fc = '#ffe9c8'; }
      if (!lys && t > Q.FIRE) { P.heat = 0.18 + 0.2 * sm5(b / 1); P.heatY = 250; P.heatUp = 110; P.heatDn = 60; } },
    over: (x, t, o) => { if (/lys/.test(alt())) return; return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Reshiram', skin: SKIN })); },
    fx(S, t, P, q) { if (/lys/.test(alt())) return; const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 50) * RAD / 2), jk = S.jk || 0, glow = (m, r, col, a) => { const p = K.proj(m[0], m[1], m[2]); if (p.z >= 1) return; const d = max(1, Math.hypot(cp.x - m[0], cp.y - m[1], cp.z - m[2])); C.blob(p.x, p.y, min(150, max(4, r * 384 * zf / d)), col, a, 1); };
      /* gløden der strålen forlater munnen og der den treffer (to myke lys, ikke hvite flater) */
      if (jk > 0.02 && S.mth) { glow(S.mth, 2.2, '#bcd8ff', 0.32 * jk); if (t < Q.BLAST + 0.3) glow([IMP0[0], IMP0[1], ZG - 0.5], 7, '#9cc4ff', 0.3 * jk); }
      if (P.bulge && t >= Q.ROAR) P.bulge.a = 0; if (P.shock && t >= Q.ROAR) { P.shock = P.shock.filter(e => e.r >= 60); for (const e of P.shock) e.a *= 0.4; } } };
  /* den gamle filmen (v3) bak nøkkelen 'v3' i G3D.alt[643] (live: &gammel=v3): c3/643v3.js hentes bare da, og spilles i takt med låta. Den finnes også alene som 'c3:v3_643'. */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f643 = X.f643 || {}; X.r643 = (ver, d) => { X.f643[ver] = grab('c3:' + ver + '_643', d); };
  const altV = () => /(^|[^a-z0-9])v3([^a-z0-9]|$)/.test(alt()) ? 'v3' : '', altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f643[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '643' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 643' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:643', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_643')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f643[v]; return A && G3D.isReady('c3:' + v + '_643') ? A.draw(t + 8.4 - PRE, P, cur) : draw0(t, P, cur); }; }

  /* ---------- Arenaen i kampen ('c3:643a'): salen slik filmen sluttet. Porten bak deg er sprengt og brenner (lyset kommer derfra), det brenner i haugene langs skipet til
     sidene (aldri bak bildet av ham), og månesjaktene står i røyken bak ham. Han er Gen 5-bildet lyst av stedet. Når stedet slår til, blusser brannene opp. ---------- */
  const AHOME = [HOME[0], 0, HOME[1]], ACAM = [-4, 2.4, 38, HOME[0], 6.5, HOME[1], 64], TA = Q.LEN + 6;
  if (typeof ARENA !== 'undefined') ARENA.def(643, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#03040a'); gr.addColorStop(0.5, '#0a0c16'); gr.addColorStop(0.8, '#2a1a14'); gr.addColorStop(1, '#0a0c14'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1c26'); gf.addColorStop(1, '#0c0d14'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Heat Wave']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(643, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D() }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.4), LU = S.LU;
      stage(S, TA, 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); K.face(S.dum); S.FF.uRt.value.set(1, 0, 0).applyQuaternion(S.dum.quaternion);
      for (const m of S.smk) m.visible = m === S.stHaze || m === S.stCol; S.jet.visible = S.jet2.visible = false;
      LU.uF1.value.w = 1.2 + 0.12 * pu + 0.4 * rg + 1.0 * zap; LU.uF2.value.w = 0.7 + 0.1 * pu + 0.4 * rg + 0.8 * zap; S.FF.uFf.value.y = 0.9 + 0.1 * rg; S.FF.uFf.value.w = 1 + 0.25 * rg + 0.5 * zap; S.emb.material.uniforms.uA.value = 0.6 + 0.4 * rg;
      S.GU.uBody.value.w = 0; S.GU.uFtK.value.set(0, 0); S.SH.uShA.value = 0.03; S.SH2.uShA.value = 0.02; S.zap = zap; S.rg = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0, pu = S3.pu || 0;
      C.lightSet({ amb: C.blend('#b2bad6', '#c0b6bc', rg), sat: 0.96, lift: '#03040a', lights: [{ col: '#ffd0a0', a: 0.16 + 0.2 * zap + 0.08 * rg, h: 0.45 }, { col: '#dfe8ff', a: 0.1, h: 0.3 }], rim: [{ col: '#e8eeff', dx: 0.4, dy: 0.8, a: 0.6 }, { col: '#ffc08a', dx: -0.4, dy: -0.7, a: 0.3 + 0.25 * rg + 0.3 * zap }],
        me: { amb: '#6a7290', sat: 0.96, lights: [{ col: '#ffd0a0', a: 0.12 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#e8eeff', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#020308', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03040a', sy: 0.2 });
      P.bloom = 0.3 + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.32 + 0.1 * rg; P.vigc = '#010205'; P.grain = 0.03; P.grade = { tint: '#eef2ff', sat: 0.98, con: 1.02, lift: '#020306', exp: EXPO }; P.heat = 0.18 + 0.25 * rg + 0.4 * zap; P.heatY = 250; P.heatUp = 110; P.heatDn = 60; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
