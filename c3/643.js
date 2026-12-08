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
     w = vingen: [løft over hvilestillingen, feid bak, vridd (forkanten ned), albuen bøyd, hånda bøyd, fjærene spredt, klørne krummet] · tp = halens ledd (opp). */
  const STAND = { hipH: 3.0, lean: 24, pel: -19, tor: -5, n: [-18, -12, 2, 14], w: [30, 32, 4, 14, 10, 0, 20], fe: 4, tp: [3, 3, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5], hoff: 0.45, half: 1.16 };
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
    beat: { sink: [[-1.7, 0], [-0.51, 0.28], [0.05, -0.18, 'h'], [1.02, 0.1], [3.06, 0]], lean: [[-1.7, 0], [-0.51, -4], [0.1, 5, 'h'], [1.36, 1], [3.4, 0]], torP: [[-1.7, 0], [-0.51, -6], [0.05, 5, 'h'], [1.7, 0]],
      n0: [[-1.53, 0], [-0.51, -4], [0.17, 4, 'h'], [2.04, 0]],
      wLift: [[-1.7, 0], [-0.51, 13], [0, -38, 'h'], [0.94, 7, 'h'], [2.04, -3], [3.74, 0]], wSweep: [[-1.7, 0], [-0.51, 6], [0, -14, 'h'], [1.02, 10], [2.72, 0]],
      wTwist: [[-1.7, 0], [-0.54, -6], [-0.05, -32, 'h'], [0.85, -10], [2.38, 0]], wElbow: [[-1.7, 0], [-0.58, 16], [-0.07, -12, 'h'], [0.77, 26], [1.87, 8], [3.74, 0]],
      wWrist: [[-1.7, 0], [-0.51, 10], [0.07, -14, 'h'], [0.85, 26], [2.04, 6], [3.74, 0]], wSpread: [[-1.7, 0], [-0.51, -6], [-0.03, 20, 'h'], [1.02, -4], [2.72, 0]],
      fing: [[-1.7, 0], [-0.51, 22], [0, -22, 'h'], [1.36, -6], [3.4, 0]], tail: [[-1.7, 0], [-0.51, 1.2], [0.1, -2.0, 'h'], [1.19, 0.8], [3.06, 0]], sh: [[-1.7, 0], [-0.51, 6], [0, -6, 'h'], [2.04, 0]] },
    /* Brølet: han synker ned og bak, halsen trekkes inn i en S med haka mot brystet og vingene samles (holdet), og så kaster han seg fram: hofta først, brystet, halsen strekkes,
       og kjeven åpnes sist, på lyden. Vingene slår opp og ut i en større V, klørne spriker, halen løftes som motvekt. Mens brølet varer, skjelver hodet og kjeven. */
    roar: { sink: [[-1.3, 0], [-0.52, 0.42], [0.1, 0.2, 'o'], [2.3, 0.26], [3.5, 0]], lean: [[-1.3, 0], [-0.54, -7], [0.12, 12, 'o'], [2.3, 15, 'l'], [3.7, 0]], pelP: [[-1.3, 0], [-0.54, 4], [0.12, -4, 'o'], [2.3, -4], [3.6, 0]],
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
    for (const k of ['sink', 'lean', 'pelP', 'torP', 'n0', 'n1', 'n2', 'n3', 'jaw', 'shake', 'wLift', 'wSweep', 'wTwist', 'wElbow', 'wWrist', 'wSpread', 'fing', 'tail', 'sh', 'brk', 'wLiftL', 'wLiftR', 'wSweepL', 'wSweepR', 'wElbowL', 'wElbowR', 'wWristL', 'wWristR', 'fingL', 'fingR', 'blink']) tr(k);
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
      if (b.stomp) { const up = sm5(v / 0.34), dn = v < 0.9 ? 0 : Math.pow((v - 0.9) / 0.1, 2.2), s = sm5(v / 0.6); q.p = [mix(a.x, b.x, s), H * up * (1 - dn), mix(a.z, b.z, s)]; q.lift = mix(0.9, 0.3, sm5(v / 0.5)) * (1 - dn) + 0.2 * dn; q.toe = 30 * sin(PI * min(1, v / 0.5)) * (1 - dn); return q; }
      const s = EZ.h(v); q.p = [mix(a.x, b.x, s), H * Math.pow(sin(PI * v), v < 0.5 ? 1.5 : 1), mix(a.z, b.z, s)];   /* opp mykt, og ned med fart: foten settes ned, den svever ikke ned */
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
    const TAILUP = X.follow(t => tr('tail')(t), { f: 1.1, z: 0.6, t0 }), SINK = X.follow(t => tr('sink')(t), { f: 2.0, z: 0.85, t0 });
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
      const wing = i => { const L = i ? 'R' : 'L', W = STAND.w, sd = i ? -1 : 1, lg = i ? 0.05 : 0, b2 = breath(t - 0.3 - lg), lk2 = landS(t - 0.05 - lg, 0.24);
        return [W[0] + WF.wLift[i](t - lg) + 3.6 * b2 - 4.5 * lk2 + 1.2 * nz(41 + i, 0.19) + 1.3 * shk * nz(45 + i, 6.3), W[1] + WF.wSweep[i](t - lg) + 2.5 * sd * st + 1.0 * b2, W[2] + WF.wTwist[i](t - lg), W[3] + WF.wElbow[i](t - lg) - 1.5 * b2 + 4 * lk2, W[4] + WF.wWrist[i](t - 0.06 - lg) + 2 * lk2, W[5] + WF.wSpread[i](t - 0.1 - lg) + 2.5 * shk * nz(47 + i, 7.1),
          W[6] + tr('fing')(t - 0.12 - lg) + tr('fing' + L)(t) + 5 * nz(43 + i, 0.23) + 4 * lk2]; };
      P.wl = wing(0); P.wr = wing(1); P.sh = tr('sh')(t - 0.04) + 1.6 * brL;
      for (const i of [0, 1]) { const fv = FEA[i](t), dl = fv[0] - WF.wLift[i](t), ds = fv[1] - WF.wSweep[i](t); P[i ? 'fr' : 'fl'] = [0.7 * dl, 0.6 * ds]; } P.fs = STAND.fe;   /* fe: fjærene ligger bakover fra hånda, som på fasiten */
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
})();
