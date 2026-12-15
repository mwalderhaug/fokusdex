'use strict';
/* Fokusdex – Genesect i 3D (steg 5.2, bygget av Fable 10.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(649).
   'c3:649'  introen «Avtrykket». Natt i P2-laboratoriet: bakveggen har rast ut mot havet, bregner vokser i betongen, én skjerm lever. Genesect står ved steinen den
             ble skåret ut av og legger kloa i sitt eget avtrykk. Så hører den oss: hodet dreier, den røde viften leser rommet, laget ditt står fram som lysbilder på
             skanneplata, den prøver de fire skuffene mot dem, velger, går til skuddplassen, lader og skyter Techno Blast gjennom lysbildene og ut over havet.
   'c3:649a' arenaen i kampen: rommet slik filmen sluttet, med havet og arret etter skuddet bak.
   1 enhet = 1 m. Gulvet er y = 0. Kameraet i kampen ser mot −z, der veggen har rast og havet ligger. Genesect er rundt 2,1 m til toppen av kanonen (1,5 m i Pokédex).
   KROPPEN: modellen (3DS) har ingen animasjoner og står i en T. Holdningen skrives her etter spillets eget bilde: ludende fram på bøyde bein, hodeskiva lavt, kanonen
   langs ryggen over hodet, armene bøyd med klørne framme. Beina står med IK, og hodeskiva, armene og kanonen henger etter på fjærer (maskinen stopper presist, massen svinger).
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/genesect/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len3 = a => Math.hypot(a[0], a[1], a[2]), nrm3 = a => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[649]) || ''), has = k => new RegExp('(^|[^a-z0-9])' + k + '([^a-z0-9]|$)').test(alt()), dbg = () => typeof window !== 'undefined' ? window : {};

  /* ---------- MÅLENE ---------- */
  const SC = 0.55;      /* figurens skala: modellens 3,98 enheter blir rundt 2,2 m i T-stillingen og rundt 2,0 m i holdningen */

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram). Plass og dreining regnes for hvert ben, så beina kan stå med IK.
     Bennene henger sammen gjennom noder som ikke er ben (Neck1 mellom Spine og Neck2), så forelderen er nærmeste BEN oppover. ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, V3 = (x, y, z) => new T.Vector3(x, y, z), Q4 = T.Quaternion, byO = new Map(), par = {};
    for (const n in B) byO.set(B[n].b, n);
    for (const n in B) { let p = B[n].b.parent; while (p && !byO.has(p)) p = p.parent; par[n] = p ? byO.get(p) : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = new Q4(), m4 = new T.Matrix4();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return new Q4().setFromRotationMatrix(m4); };
    const P0 = B.Hips.p.clone();   /* hoftepunktet: Hips og Spine står på samme sted (beina henger på Hips, overkroppen på Spine) */
    /* Et bein: låret (Thigh → Leg) og leggen (Leg → Foot). I hvile er beinet strakt rett ned, så kneets akse er figurens X-akse. */
    const mkLeg = s => { const th = B[s + 'Thigh'].p, kn = B[s + 'Leg'].p, an = B[s + 'Foot'].p, a0 = kn.clone().sub(th), b0 = an.clone().sub(kn), L1 = a0.length(), L2 = b0.length(); a0.normalize(); b0.normalize();
      return { s, L1, L2, qa: basis(a0, AX.x).invert(), qb: basis(b0, AX.x).invert(), ank: an.y }; };
    const LEGS = [mkLeg('L'), mkLeg('R')];
    const G = { R, B, P0, AX, par, Dabs, Pabs, LEGS, psi: 0, rp: [0, 0, 0],
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg) R.rot(n, AX[ax], deg * RAD); return G; },
      /* roten: hoftepunktet settes i verden (hw), med kursen psi (0 = mot +z) */
      place(hw, psi) { const c = cos(psi), s = sin(psi), x = P0.x * SC, y = P0.y * SC, z = P0.z * SC; f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(SC);
        f.root.position.set(hw[0] - (x * c + z * s), hw[1] - y, hw[2] - (-x * s + z * c)); G.psi = psi; G.rp = [f.root.position.x, f.root.position.y, f.root.position.z]; return G; },
      toFig(w) { const c = cos(G.psi), s = sin(G.psi), x = (w[0] - G.rp[0]) / SC, y = (w[1] - G.rp[1]) / SC, z = (w[2] - G.rp[2]) / SC; return V3(x * c - z * s, y, x * s + z * c); },
      toW(p) { const c = cos(G.psi), s = sin(G.psi); return [G.rp[0] + SC * (p.x * c + p.z * s), G.rp[1] + SC * p.y, G.rp[2] + SC * (-p.x * s + p.z * c)]; },
      at(n) { return G.toW(Pabs(n)); },
      /* et punkt som sitter fast i et ben: (x, y, z) fra leddet, i figurens akser i hvile */
      pt(n, x, y, z) { return G.toW(Pabs(n).add(V3(x, y, z).applyQuaternion(Dabs(n)))); },
      dir(n, x, y, z) { const v = V3(x, y, z).applyQuaternion(Dabs(n)), c = cos(G.psi), s = sin(G.psi); return [v.x * c + v.z * s, v.y, -v.x * s + v.z * c]; },
      /* Beinet med IK: ankelen i A (figurens ramme), kneet mot pole, og foten dreid yaw om loddlinja og pitch om sin egen tverrakse (+ = tærne ned). Gir hvor strakt beinet er (0–1). */
      leg(i, A, pole, yaw, pitch) { const L = LEGS[i], s = L.s, H = Pabs(s + 'Thigh'), v = A.clone().sub(H), d0 = v.length(), d = max(abs(L.L1 - L.L2) + 0.02, min((L.L1 + L.L2) * 0.997, d0)); v.normalize();
        const ca = max(-1, min(1, (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d))), sa = Math.sqrt(1 - ca * ca), u = pole.clone().addScaledVector(v, -pole.dot(v)).normalize();
        const Kn = H.clone().addScaledVector(v, L.L1 * ca).addScaledVector(u, L.L1 * sa), A2 = H.clone().addScaledVector(v, d), a1 = Kn.clone().sub(H).normalize(), b1 = A2.sub(Kn).normalize(), n1 = a1.clone().cross(b1);
        if (n1.lengthSq() < 1e-8) n1.copy(AX.x); n1.normalize();
        setAbs(s + 'Thigh', basis(a1, n1).multiply(L.qa)); setAbs(s + 'Leg', basis(b1, n1).multiply(L.qb));
        setAbs(s + 'Foot', new Q4().setFromAxisAngle(AX.y, yaw || 0).multiply(new Q4().setFromAxisAngle(AX.x, pitch || 0))); return d0 / (L.L1 + L.L2); },
      /* Armen med IK: klospissen i P (figurens ramme), albuen mot pole, blandet med posen med vekten w. Overarmen (Arm → ForeArm) og underarmen med kloa (ForeArm → spissen). */
      arm(i, P, pole, w) { const A = ARMS[i], s = A.s, H = Pabs(s + 'Arm'), v = P.clone().sub(H), d = max(abs(A.L1 - A.L2) + 0.03, min((A.L1 + A.L2) * 0.995, v.length())); v.normalize();
        const ca = max(-1, min(1, (A.L1 * A.L1 + d * d - A.L2 * A.L2) / (2 * A.L1 * d))), sa = Math.sqrt(1 - ca * ca), u = pole.clone().addScaledVector(v, -pole.dot(v)).normalize();
        const E = H.clone().addScaledVector(v, A.L1 * ca).addScaledVector(u, A.L1 * sa), T2 = H.clone().addScaledVector(v, d), a1 = E.clone().sub(H).normalize(), b1 = T2.sub(E).normalize(), n1 = a1.clone().cross(b1).normalize();
        const qa = basis(a1, n1).multiply(A.qa), qb = basis(b1, n1).multiply(A.qb); setAbs(s + 'Arm', Dabs(s + 'Arm').slerp(qa, w)); setAbs(s + 'ForeArm', Dabs(s + 'ForeArm').slerp(qb, w)); return G; } };
    const mkArm = s => { const sh = B[s + 'Arm'].p, el = B[s + 'ForeArm'].p, hd = B[s + 'Hand'].p, a0 = el.clone().sub(sh), b0 = hd.clone().sub(el), L1 = a0.length(), L2 = b0.length() + CLAW; a0.normalize(); b0.normalize(); const n0 = a0.clone().cross(b0).normalize();
      return { s, L1, L2, qa: basis(a0, n0).invert(), qb: basis(b0, n0).invert() }; };
    const ARMS = [mkArm('L'), mkArm('R')];
    return G; };

  /* ---------- Holdningene: vinkler i grader, i figurens ramme. Om X: + = fram og ned. Om Y: + = mot venstre. Om Z: + = venstre side opp.
     hipH = hoftepunktets høyde over gulvet (m). pel = bekkenet, sp = overkroppen (Spine), nk og hd = halsen og hodeskiva, can = kanonen ([A1 x, A2 x, munningen D x, lokket B x]).
     aL og aR = armene: [skulder x y z, overarm x y z, underarm x y z, klo x y z], skrevet som for venstre arm (høyre speiles).
     Målt mot spillets eget bilde (posearket, utenfor repoet). ---------- */
  const POSE = {
    /* slik den står i spillene: ludende fram, hodet lavt og fram, kanonen langs ryggen, armene bøyd med klørne framme, knærne bøyd */
    stand: { hipH: 0.96, pel: [-6, 0, 0], sp: [28, 0, 0], nk: [-4, 0, 0], hd: [-12, 0, 0], can: [-24, -4, 0, 0],
      aL: [0, 0, 0, -12, 6, -60, 36, 0, 0, 8, 0, 0], aR: [0, 0, 0, -24, 10, -62, 28, 0, 0, 10, 0, 0] } };
  const PK3 = ['pel', 'sp', 'nk', 'hd'], blend = W => { const o = { hipH: 0, pel: [0, 0, 0], sp: [0, 0, 0], nk: [0, 0, 0], hd: [0, 0, 0], can: [0, 0, 0, 0], aL: new Array(12).fill(0), aR: new Array(12).fill(0) }; let s = 0; for (const k in W) s += W[k];
    for (const k in W) { const p = POSE[k], w = W[k] / (s || 1); if (!p || !w) continue; o.hipH += p.hipH * w; for (const q of PK3) for (let i = 0; i < 3; i++) o[q][i] += p[q][i] * w; for (let i = 0; i < 4; i++) o.can[i] += p.can[i] * w; for (let i = 0; i < 12; i++) { o.aL[i] += p.aL[i] * w; o.aR[i] += p.aR[i] * w; } } return o; };
  const ARMB = ['Shoulder', 'Arm', 'ForeArm', 'Hand'];
  /* Setter kroppen. o = holdningen (blend), hw = hoftepunktet i verden ([x, tillegg i høyden, z]), psi = kursen, F = føttene [venstre, høyre]:
     { p: [x, sålens høyde, z], yaw: fotens kurs i verden (standard psi), pitch: tærne ned i grader (hælen løftet), out: kneet ut i grader }. */
  const CLAW = 0.42;    /* klospissen ligger så langt foran håndleddet (modellens enheter) */
  const ANK = 0.2, TOE = 0.2;   /* ankelens høyde over sålen, og hvor langt foran ankelen foten ruller (modellens enheter) */
  const setBody = (S, o, hw, psi, F, e) => { const G = S.G, T = S.T; e = e || {}; G.begin();
    G.place([hw[0], o.hipH + (hw[1] || 0), hw[2]], psi);
    G.rot('Hips', 'y', o.pel[1]).rot('Hips', 'z', o.pel[2]).rot('Hips', 'x', o.pel[0]);
    G.rot('Spine', 'y', o.sp[1]).rot('Spine', 'z', o.sp[2]).rot('Spine', 'x', o.sp[0]);
    G.rot('Neck2', 'y', o.nk[1]).rot('Neck2', 'z', o.nk[2]).rot('Neck2', 'x', o.nk[0]); G.rot('Head', 'y', o.hd[1]).rot('Head', 'z', o.hd[2]).rot('Head', 'x', o.hd[0]);
    G.rot('FeelerA1', 'x', o.can[0]).rot('FeelerA2', 'x', o.can[1]).rot('FeelerD', 'x', o.can[2]).rot('FeelerB', 'x', o.can[3]);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', a = sd > 0 ? o.aL : o.aR; for (let j = 0; j < 4; j++) G.rot(s + ARMB[j], 'y', sd * a[j * 3 + 1]).rot(s + ARMB[j], 'z', sd * a[j * 3 + 2]).rot(s + ARMB[j], 'x', a[j * 3]); }
    if (e.raw) for (const r of e.raw) G.rot(r[0], r[1], r[2]);
    S.str = [0, 0];
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, q = F[i], yw = (q.yaw == null ? psi : q.yaw) - psi, pc = (q.pitch || 0) * RAD, out = (q.out == null ? 24 : q.out) * RAD;
      /* tåballen står i p; ankelen ligger ANK over og TOE bak den, dreid med foten */
      const tb = G.toFig([q.p[0], q.p[1], q.p[2]]), off = new T.Vector3(0, ANK, -TOE).applyAxisAngle(G.AX.x, pc).applyAxisAngle(G.AX.y, yw), A = tb.add(off);
      const pole = new T.Vector3(sin(yw + sd * out), 0.1, cos(yw + sd * out)); S.str[i] = G.leg(i, A, pole, yw, pc); }
    return G; };


  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (målt med audio/onsets.py: 2,30 bassen inn, 12,79 det sterkeste tidlige slaget, 29,35 droppet, 32,30 og 34,60
     de tyngste slagene); filmens klokke starter PRE sekunder før låta (def.at = −PRE): forspillet har bare stedets egne lyder. ---------- */
  const PRE = 9.0, s2t = s => PRE + s;
  const SONG = { BASS: 2.30, SCAN: 4.92, HOLO: 7.87, SWEEP: 10.19, DRIVE: 12.79, WALK: 15.41, PLANT: 20.66, CHG: 22.0, HOLE: 29.05, BLAST: 29.35, OUT: 30.0, DRAIN: 31.35, STAGE: 32.30, TURN: 33.3, NAME: 34.60 };
  const Q = { CLAW: 5.0, PING: PRE }; for (const k in SONG) Q[k] = s2t(SONG[k]); Q.LEN = Q.NAME + 1.6;
  const BEAT = 0.65;

  /* ---------- STEDET: P2-laboratoriet. Rommet er x −9…9 og z −12…10, gulvet y = 0 og taket 5,2. Bakveggen (z = −12) har rast ut mot havet, som ligger 14 m under.
     Steinen står på riggen sin ved G0, skanneplata i STG, og skuddplassen er HOME: derfra går siktet tvers over plata og ut gjennom den raste veggen. ---------- */
  const G0 = [6.2, -2.4], STONE = [6.2, -4.35], HOME = [3.94, -4.66], SEA = -14, CEIL = 5.2, MOON = nrm3([-0.42, 0.3, -0.85]);
  const AIMD = nrm3([HOME[0] - G0[0], 0, HOME[1] - G0[1]]), PSI0 = PI, PSIA = Math.atan2(AIMD[0], AIMD[2]), PAD0 = 2.3, PADD = 0.85;   /* platene: den første så langt foran skuddplassen, og avstanden mellom dem */
  const padAt = k => [HOME[0] + AIMD[0] * (PAD0 + PADD * k), HOME[1] + AIMD[2] * (PAD0 + PADD * k)], STG = [HOME[0] + AIMD[0] * (PAD0 + PADD * 2.5), HOME[1] + AIMD[2] * (PAD0 + PADD * 2.5)], VPER = [AIMD[2], -AIMD[0]];   /* STG: midt i rekka · VPER: tvers på siktet, mot rommet */
  const CAMB = [3.5, 1.45, 2.6, 4.0, 1.0, -4.5, 40], FOE = [377, 204];   /* kampens kamera: plass, sikte (dreies til Genesect står på FOE i bildet), synsvinkel */
  /* Skuffene: typen i TYN (league.js DRIVES = [9, 14, 10, 12]), navnet, fargene (kjerne, glød, mørk) og ordet i linja. */
  const DRV = { burn: { ty: 9, nm: 'BURN DRIVE', tn: 'Fire', c: [1.0, 0.86, 0.6], g: [1.0, 0.34, 0.06], d: [0.3, 0.04, 0.01], hex: '#ff6a1c' },
    chill: { ty: 14, nm: 'CHILL DRIVE', tn: 'Ice', c: [0.92, 0.98, 1.0], g: [0.42, 0.78, 1.0], d: [0.03, 0.12, 0.28], hex: '#9fdcff' },
    douse: { ty: 10, nm: 'DOUSE DRIVE', tn: 'Water', c: [0.8, 0.92, 1.0], g: [0.1, 0.4, 1.0], d: [0.01, 0.05, 0.3], hex: '#3a86ff' },
    shock: { ty: 12, nm: 'SHOCK DRIVE', tn: 'Electric', c: [1.0, 0.98, 0.78], g: [1.0, 0.82, 0.14], d: [0.28, 0.18, 0.01], hex: '#ffd42a' } };
  const DKEYS = ['burn', 'chill', 'douse', 'shock'], DIX = { burn: 0, chill: 1, douse: 2, shock: 3 };
  const TH0 = -4.6 * RAD, TH1 = 0.9 * RAD, BLEN = 2.0, THOLD = 0.5, TRATE = 1.6, MZH = 15.5;   /* strålen: siktet ned gjennom lysbildene; den holder et halvt sekund, så klatrer munningen i rekylen. MZH = munningens høyde over havet */

  /* ---------- Skyggeleggerne (omgivelsene tegnes mykt) ---------- */
  /* Lyset i rommet, felles for alt: månelyset gjennom den raste veggen (uKey, uKeyC), nattens bunnlys (uShC), fire punktlys (uL0–uL3: terminalen ved steinen, skjermveggen,
     øyet/munningen og skanneplata), strålen som et linjelys (uBm), og skanneviften: en tynn strek der viftens plan skjærer flaten (uScn: planet, uScnO: øyet og styrken,
     uScnF: viftens midtretning og cosinus til halve åpningen). */
  const LGT = `uniform vec4 uL0, uL1, uL2, uL3, uBmA, uBmB, uScn, uScnO, uScnF; uniform vec3 uL0c, uL1c, uL2c, uL3c, uBmC, uScnC;
float pl(vec4 L, vec3 P, vec3 N, float wr){ vec3 d = L.xyz - P; float r2 = dot(d, d); return L.w * max(dot(N, d * inversesqrt(r2 + 1e-4)) * (1. - wr) + wr, 0.) / (1. + r2 * .12); }
float moonV(vec3 P){ float s = (P.z + 12.) / max(-uKey.z, .05); if (s <= 0. || abs(P.x) > 9.45 || P.y > 5.45) return 1.; vec3 q = P + uKey * s;
  return smoothstep(-8., -7., q.x) * (1. - smoothstep(8., 9., q.x)) * (1. - smoothstep(4.3, 5.3, q.y)) * smoothstep(.1, 1.1, q.y + (fract(q.x * 1.7) - .5) * .8); }
vec3 lgt(vec3 P, vec3 N, float wr){ vec3 c = uShC * (.6 + .4 * N.y) + uKeyC * max(dot(N, uKey) * (1. - wr * .5) + wr * .5, 0.) * moonV(P);
  c += uL0c * pl(uL0, P, N, wr) + uL1c * pl(uL1, P, N, wr) + uL2c * pl(uL2, P, N, wr) + uL3c * pl(uL3, P, N, wr);
  if (uBmA.w > 0.) { float tt = clamp(dot(P - uBmA.xyz, uBmB.xyz), 0., uBmB.w); vec3 d = uBmA.xyz + uBmB.xyz * tt - P; float r2 = dot(d, d); c += uBmC * uBmA.w * max(dot(N, d * inversesqrt(r2 + 1e-4)) * .5 + .5, 0.) / (1. + r2 * .045); }
  return c; }
float scanK(vec3 P){ if (uScnO.w <= 0.) return 0.; vec3 q = P - uScnO.xyz; float dd = length(q), s0 = dot(uScn.xyz, P) + uScn.w, s = abs(s0), w = max(fwidth(s0), 1e-4);
  return uScnO.w * (1. - smoothstep(w * .7, w * 2.1, s)) * .85 * (1. - smoothstep(16., 30., dd)) * smoothstep(uScnF.w - .03, uScnF.w + .03, dot(q / max(dd, 1e-3), uScnF.xyz)); }
`;
  /* Himmelen: natt over havet. Skyer med månen bak (en blek skive som skimtes, og lyse kanter), få stjerner i hullene, lyn langt ute som lyser skyene innenfra (uLt:
     retning og styrke), og skuffens farge som henger igjen i skyene der strålen gikk (uEs: retning, styrke). Ingen flate er lys. */
  const SKYF = `varying vec3 vW; uniform vec4 uLt, uEs; uniform vec3 uMoon, uElC;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, az = atan(d.x, -d.z);
  vec3 c = mix(vec3(.06, .085, .13), vec3(.006, .009, .02), smoothstep(-.04, .42, h));
  vec2 cp = d.xz / (abs(h) + .2) * 1.5 + vec2(uTime * .005, uTime * .002); float cl = fbm(cp) * .7 + fbm(cp * 2.7 + 4.) * .3, cm = smoothstep(.4, .68, cl);
  float mo = max(dot(d, uMoon), 0.);
  { vec3 q = d * 90., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); c += vec3(.6, .7, .9) * step(.988, r) * smoothstep(.3, .05, length(f)) * (.15 + .4 * hs(r * 91.)) * smoothstep(.12, .3, h) * (1. - cm); }
  c += vec3(.5, .56, .66) * (smoothstep(.99955, .9998, mo) * .85 * (1. - .8 * cm) + pow(mo, 40.) * .1 + pow(mo, 7.) * .06 + pow(mo, 2.5) * .03);
  c = mix(c, vec3(.018, .025, .04) + vec3(.16, .18, .22) * pow(mo, 5.) * (1.2 - cm) * 1.5 + vec3(.07, .08, .1) * pow(mo, 2.) * (cl - .3), cm * .85);
  { float la = az - uLt.x; la = atan(sin(la), cos(la)); c += vec3(.42, .5, .72) * uLt.w * exp(-la * la / .09) * exp(-pow((h - .09) / .11, 2.)) * (.3 + .7 * smoothstep(.3, .7, cl)); }
  { float la = az - uEs.x; la = atan(sin(la), cos(la)); c += uElC * uEs.w * exp(-la * la / max(uEs.y, .001)) * exp(-pow((h - .04) / uEs.z, 2.)) * (.45 + .55 * cl); }
  c = mix(c, uFogC, smoothstep(.07, -.01, h) * .92);
  gl_FragColor = vec4(c, 1.); }`;
  /* Gulvet: støpt betong i plater med fuger, sprekker og fuktskjolder, mose der det er vått, og pytter som speiler natta, lysene og strålen, med ringer etter dryppene (uDrp).
     Skuffens kraft under føttene (uFt: x, z, alder, styrke; uElm.x = hvilken): rim som en stjerne (chill), en svidd flekk med glør i kanten (burn), vann som kryper (douse)
     og gnister langs sprekkene (shock). uElm.y = hvor mye av kraften som ligger i hele rommet. Utenfor rommet (z under −12,4) er det berg og jord. */
  const FLF = `varying vec3 vW; uniform vec4 uFt[4], uDrp[5], uElm; uniform vec3 uElC, uSkyR;
${CO}
${LGT}
float star(vec2 dv, float R, float sd){ float L = length(dv), an = atan(dv.y, dv.x), arms = pow(abs(sin(an * 3.5 + vn(vec2(L * 1.3, an * 1.3 + sd)) * 3.1)), 4.), reach = R * (.55 + .45 * arms) * (.8 + .4 * vn(dv * 2. + sd)); return 1. - smoothstep(reach * .55, reach, L); }
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); float dc = length(cameraPosition - vW), lod = 1. - smoothstep(14., 40., dc), out2 = smoothstep(-12.3, -12.7, w.y);
  float n1 = fbm(w * .7 + 3.), n2 = fbm(w * 3.1 + 11.), n3 = vn(w * 14.);
  vec2 tf = abs(fract(w / 3. + .5) - .5); float seam = (1. - smoothstep(.487, .497, max(tf.x, tf.y))) * (1. - out2);
  vec3 v1 = voro(w * .5 + fbm(w * .3) * 1.4); float ck = (1. - smoothstep(0., .03 + .02 * (1. - lod), v1.y - v1.x)) * smoothstep(.4, .62, fbm(w * .21 + 7.)) * (1. - out2);
  vec3 alb = mix(vec3(.15, .16, .175), vec3(.27, .285, .3), n1) * (.78 + .34 * n2) * (.94 + .1 * n3 * lod); alb *= 1. - .6 * max(seam * .8, ck);
  float damp = smoothstep(.42, .7, fbm(w * .27 + 20.)); alb *= 1. - .3 * damp;
  float moss = smoothstep(.55, .8, fbm(w * .45 + 31.) + .3 * ck + .15 * damp); alb = mix(alb, vec3(.045, .09, .05) * (.7 + .7 * n2), moss * .75);
  alb = mix(alb, vec3(.06, .065, .06) * (.7 + .7 * n2) + vec3(.02, .05, .025) * smoothstep(.4, .7, n1), out2);
  float pd = smoothstep(.57, .615, fbm(w * .3 + vec2(4., 9.)) + .05 * n2) * (1. - out2) * (1. - moss * .6);
  vec3 N = normalize(vec3((n2 - .5) * .5 * lod, 1., (fbm(w * 3.1 + 17.) - .5) * .5 * lod)), Np = vec3(0., 1., 0.);
  for (int i = 0; i < 5; i++) { vec4 q = uDrp[i]; if (q.z <= 0.) continue; float a = mod(uTime + q.w, q.z), d = length(w - q.xy), r = a * .55; if (a < 1.6) { float k = (1. - a / 1.6) * exp(-pow((d - r) / .05, 2.)); Np.xz += normalize(w - q.xy + 1e-4) * k * .5; } }
  Np.xz += (vec2(vn(w * 3. + uTime * .2), vn(w * 3. - uTime * .17 + 5.)) - .5) * .05; Np = normalize(Np);
  /* skuffens kraft under føttene */
  float fz = 0., hot = 0., wet = 0., arc = 0.;
  for (int i = 0; i < 4; i++) { vec4 f = uFt[i]; if (f.w <= 0.) continue; vec2 dv = w - f.xy; float L = length(dv), g = 1. - exp(-f.z * 2.2);
    if (uElm.x < .5) { float R = .25 + 1.0 * g; hot = max(hot, f.w * (1. - smoothstep(R * .5, R, L + (n2 - .5) * .4)) * exp(-f.z * .45)); fz = max(fz, f.w * (1. - smoothstep(R * .6, R * 1.05, L + (n2 - .5) * .3))); }
    else if (uElm.x < 1.5) fz = max(fz, f.w * star(dv, .3 + 1.5 * g, f.x * .7 + f.y));
    else if (uElm.x < 2.5) wet = max(wet, f.w * (1. - smoothstep(.2 + 1.3 * g, .5 + 1.6 * g, L + (n1 - .5) * .8)));
    else arc = max(arc, f.w * exp(-f.z * 1.6) * (1. - smoothstep(0., .035, v1.y - v1.x + .02 * sin(uTime * 14. + L * 9.))) * (1. - smoothstep(.3 + 2.4 * g, .6 + 2.6 * g, L))); }
  if (uElm.x > .5 && uElm.x < 1.5) { float fr = max(fz, uElm.y * smoothstep(.45, .7, fbm(w * .6 + 40.) + .2 * ck)); vec3 cv = voro(w * 5. + n2); alb = mix(alb, vec3(.5, .62, .74) * (.7 + .4 * step(.5, cv.z)) * (.8 + .3 * n3), fr * .8); pd *= 1. - fr * .7; }
  if (uElm.x < .5) alb *= 1. - .7 * fz;
  pd = max(pd, wet * .9);
  vec3 col = alb * lgt(vW, N, .15) * (1. - .4 * pd);
  /* pyttene: natta speilet, og lysene som blanke flekker */
  { vec3 R = reflect(-V, Np); float fr = .06 + .94 * pow(1. - max(dot(Np, V), 0.), 4.); vec3 rf = uSkyR * (.4 + .9 * smoothstep(0., .5, R.y)) * (1. - .6 * smoothstep(-13., -6., vW.z + R.z / max(R.y, .05) * 5.));
    vec3 d0 = normalize(uL0.xyz - vW), d1 = normalize(uL1.xyz - vW), d2 = normalize(uL2.xyz - vW), d3 = normalize(uL3.xyz - vW);
    rf += uL0c * uL0.w * pow(max(dot(R, d0), 0.), 40.) * 1.3 + uL1c * uL1.w * pow(max(dot(R, d1), 0.), 24.) * 1.3 + uL2c * uL2.w * pow(max(dot(R, d2), 0.), 60.) * 2. + uL3c * uL3.w * pow(max(dot(R, d3), 0.), 20.) * 1.2;
    if (uBmA.w > 0.) { float tt = clamp(dot(vW - uBmA.xyz, uBmB.xyz), 0., uBmB.w); vec3 bd = normalize(uBmA.xyz + uBmB.xyz * tt - vW); rf += uBmC * uBmA.w * pow(max(dot(R, bd), 0.), 30.) * 2.5; }
    col = mix(col, rf, pd * min(1., fr * 2.2)); }
  col += vec3(1., .4, .08) * hot * (.55 + .45 * n3) * smoothstep(.3, .7, n2 + ck) * 1.1 + uElC * arc * 1.6;
  col += uScnC * scanK(vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Betong (vegger, tak, søyler og ras): forskalingsstriper, skjolder som renner, sprekker og mose nederst. uC = fargen, uGr = hvor mye mose. */
  const WLF = `varying vec3 vW, vN; uniform vec3 uC; uniform float uGr;
${CO}
${LGT}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 an = abs(N); vec2 s = an.y > .6 ? vW.xz : an.x > an.z ? vW.zy : vW.xy;
  float n1 = fbm(s * .6 + 2.), n2 = fbm(s * 2.7 + 9.), str = fbm(vec2(s.x * 2.2, s.y * .22 + 5.)), form = 1. - smoothstep(.0, .03, abs(fract(s.y / 1.2) - .5) - .47) * step(an.y, .6);
  vec3 v1 = voro(s * .7 + n1 * 1.2); float ck = (1. - smoothstep(0., .035, v1.y - v1.x)) * smoothstep(.45, .66, fbm(s * .19 + 3.));
  vec3 alb = uC * (.7 + .5 * n1) * (.82 + .3 * n2); alb *= 1. - .35 * smoothstep(.5, .78, str) * step(an.y, .6); alb *= .8 + .2 * form; alb *= 1. - .6 * ck;
  float moss = smoothstep(.5, .78, fbm(s * .5 + 13.) + .5 * (1. - smoothstep(0., 1.6, vW.y)) * step(an.y, .6) + .25 * ck) * uGr; alb = mix(alb, vec3(.04, .085, .045) * (.7 + .7 * n2), moss * .8);
  vec3 col = alb * lgt(vW, N, .2) + uScnC * scanK(vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Ting (mykt): én farge med korn, og et blankt skjær (uSp) på stål og plast. uEm = eget lys (lampene på stativene). */
  const OBF = `varying vec3 vW, vN, vO; uniform vec3 uC, uEmC; uniform float uSp, uEm;
${CO}
${LGT}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * 3.1 + vW.y * 2.3), n2 = vn(vW.xy * 9. + vW.z * 7.);
  vec3 alb = uC * (.75 + .4 * nz) * (.92 + .16 * n2), col = alb * lgt(vW, N, .2);
  vec3 R = reflect(-V, N); col += (uL0c * uL0.w * pow(max(dot(R, normalize(uL0.xyz - vW)), 0.), 18.) + uL1c * uL1.w * pow(max(dot(R, normalize(uL1.xyz - vW)), 0.), 18.) + uL2c * uL2.w * pow(max(dot(R, normalize(uL2.xyz - vW)), 0.), 18.) + uKeyC * pow(max(dot(R, uKey), 0.), 24.) * 2.) * uSp;
  col += uEmC * uEm + uScnC * scanK(vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Steinen: en blokk lys kalkstein med avtrykket av insektet slik det var (uten kanon): hodeskiva, den tynne kroppen, armene med klør og beina, presset ned i flaten.
     vO er blokkas egne mål: forsiden er z = +, x −0,85…0,85 og y 0…2,1. Avtrykket er mørkere, med en lys kant nederst (dybden) og ribber på tvers. */
  const STF = `varying vec3 vW, vN, vO;
${CO}
${LGT}
float cap(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(r0, r1, h); }
float imp(vec2 p){ p.x = abs(p.x); float d = length((p - vec2(0., 1.56)) / vec2(.42, .15)) - 1.; d = min(d * .15, cap(p, vec2(0., 1.42), vec2(0., 1.16), .1, .075));
  d = min(d, cap(p, vec2(0., 1.16), vec2(0., .84), .1, .03)); d = min(d, cap(p, vec2(.1, 1.34), vec2(.4, 1.2), .035, .03)); d = min(d, cap(p, vec2(.4, 1.2), vec2(.52, .84), .06, .008));
  d = min(d, cap(p, vec2(.07, .9), vec2(.27, .62), .06, .035)); d = min(d, cap(p, vec2(.27, .62), vec2(.21, .27), .035, .02)); d = min(d, cap(p, vec2(.21, .27), vec2(.31, .2), .02, .004)); return d; }
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float fr = step(.5, N.z * 0. + step(.155, vO.z));
  vec2 p = vO.xy; float n1 = fbm(p * 2.3 + 5.), n2 = fbm(p * 9. + 1.), lay = fbm(vec2(p.x * .6, p.y * 7.));
  vec3 alb = mix(vec3(.3, .29, .26), vec3(.46, .45, .41), n1) * (.8 + .3 * n2) * (.86 + .22 * lay);
  float d = imp(p + (vec2(n2, fbm(p * 9. + 7.)) - .5) * .02), in1 = (1. - smoothstep(-.012, .008, d)) * fr, e = .012, dy = imp(p + vec2(0., e)) - d;
  float rib = .5 + .5 * sin(p.y * 90. + n1 * 5.), lip = (1. - smoothstep(0., .028, abs(d))) * fr;
  alb = mix(alb, alb * (.34 + .16 * rib), in1); alb += vec3(.2, .19, .17) * lip * max(-dy / e, 0.) * .5; alb *= 1. - lip * max(dy / e, 0.) * .45;
  float tool = (1. - smoothstep(0., .01, abs(fract((p.x + p.y * .3) * 7.) - .5) - .47)) * (1. - in1) * step(.6, fbm(p * 1.3 + 9.)) * fr; alb *= 1. - .2 * tool;
  vec3 col = alb * lgt(vW, N, .25) + uScnC * scanK(vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Skanneplatene: lave stålskiver med ringer og merker, og en ring av lys når de er på (uRg: styrke, puls) i fargen uRgC. vO.xz er skivas egne mål. */
  const SGF = `varying vec3 vW, vN, vO; uniform vec4 uRg; uniform vec3 uRgC;
${CO}
${LGT}
void main(){ vec3 N = normalize(vN); float r = length(vO.xz), an = atan(vO.z, vO.x), top = step(.5, N.y), nz = vn(vW.xz * 6.);
  float ring = (1. - smoothstep(0., .012, abs(r - .37) - .022)), grv = 1. - smoothstep(0., .01, abs(fract(r * 13.) - .5) - .44), tick = step(.85, fract(an * 12. / 6.2832)) * step(.41, r) * step(r, .455);
  vec3 alb = vec3(.085, .09, .1) * (.8 + .3 * nz) * (1. - .45 * grv * top) + vec3(.05) * tick * top; vec3 col = alb * lgt(vW, N, .15);
  float lit = ring * top * uRg.x * (.75 + .25 * sin(an * 3. - uTime * uRg.y)); col += uRgC * lit * .9 + uRgC * top * uRg.x * .06 * (1. - smoothstep(0., .36, r));
  col += uScnC * scanK(vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Skjermene: eget lys. uS = (på 0–1, modus, frø, flimmer). Modus 0: en logg som står (rader med tekst og en markør som blinker), 1: tegn som regner (hackingen),
     2: skuffens farge med striper som teller opp. Skannelinjer og mørke kanter som på et bilderør. Aldri sterkere enn at flaten er en liten lys ting i et mørkt rom. */
  const SCF = `varying vec2 vUv; uniform vec4 uS; uniform vec3 uSc;
${CO}
void main(){ vec2 uv = vUv; float on = uS.x; vec3 c = vec3(.006, .008, .01);
  if (on > 0.) { vec2 g = vec2(26., 15.), ce = floor(uv * g), f = fract(uv * g); float cs = h21(vec2(ce.x, uS.z)), bx = step(.14, f.x) * step(f.x, .86) * step(.16, f.y) * step(f.y, .84), I = 0.;
    if (uS.y < .5) { float ln = h21(vec2(ce.y, uS.z + 3.)), row = step(ce.x, 2. + floor(ln * 20.)) * step(.22, ln) * step(.3, h21(ce + uS.z)); I = row * bx * .5; float cur = step(abs(ce.y - 2.), .1) * step(abs(ce.x - 3. - floor(ln * 4.)), .1) * step(.5, fract(uTime * 1.1)); I += cur * .9; }
    else if (uS.y < 1.5) { float sp = .1 + .25 * cs, head = fract(uTime * sp + cs * 7.), yy = 1. - uv.y, dist = fract(head - yy + 1.), tail = pow(1. - dist, 5.);
      float gl = step(.32, h21(ce + floor(uTime * (4. + 7. * cs)) * .17)); I = gl * bx * (tail * 1.1 + .05) * step(.2, cs); I += gl * bx * step(dist, .03) * .6; }
    else { float bar = step(uv.y, .12 + .76 * fract(cs * 3.7 + floor(uTime * 2. + cs * 4.) * .21)) * step(.2, f.x) * step(f.x, .8); I = bar * .55 * step(.5, fract(ce.x * .5)) + .12; I += step(abs(uv.y - .5), .06) * .5; }
    float sl = .75 + .25 * step(.5, fract(uv.y * g.y * 3.)), vg = smoothstep(0., .12, uv.x) * smoothstep(0., .12, 1. - uv.x) * smoothstep(0., .14, uv.y) * smoothstep(0., .14, 1. - uv.y);
    float fl = 1. - uS.w * step(.6, vn(vec2(uTime * 9., uS.z))) * .6 - uS.w * .25 * step(.93, vn(vec2(uTime * 23., uS.z + 4.)));
    c += uSc * (I + .035) * sl * (.3 + .7 * vg) * on * fl; }
  gl_FragColor = vec4(c, 1.); }`;
  /* Bregner og gress: hver vifte er et bånd som bøyes i en bue (aS: lengde, helling, krøll, slag: 0 bregne, 1 strå), med småblader skåret ut i kanten. Vinden vugger dem
     (uWnd: retning x z, styrke, kast), de bøyer seg unna der noe trår (uPush: x, z, radius, styrke) og legges flate av trykket (uShk: x, z, radius til fronten, styrke). */
  const FRV = `attribute vec4 aP, aS; varying vec3 vW; varying vec2 vQ; varying float vK, vSd; uniform float uTime; uniform vec4 uPush, uWnd, uShk;
void main(){ float v = position.y, sd = aP.w, L = aS.x; vec3 base = vec3(aP.x, 0., aP.y); vec2 dir = vec2(sin(aP.z), cos(aP.z));
  float sway = sin(uTime * (1.1 + sd) + sd * 40. + v * 1.4) * .05 + sin(uTime * .5 + aP.x * .3 + aP.y * .2) * .05;
  float a = aS.y + sway * uWnd.z * 5., b = aS.z + sway * 2. + 1e-3, rx = (cos(a) - cos(a + b * v)) / b, ry = (sin(a + b * v) - sin(a)) / b;
  vec3 p = base + vec3(dir.x * rx, ry, dir.y * rx) * L; float wd = aS.w > .5 ? .014 : .15 * L; p += vec3(dir.y, 0., -dir.x) * position.x * wd * 2.;
  vec2 dp = base.xz - uPush.xy; float dk = (1. - smoothstep(uPush.z * .35, uPush.z, length(dp))) * uPush.w; p.xz += normalize(dp + 1e-3) * dk * v * v * L * .9; p.y -= dk * v * v * L * .45;
  vec2 ds = base.xz - uShk.xy; float dl = length(ds), sk = uShk.w * exp(-pow((dl - uShk.z) / 2.2, 2.)) + uWnd.w; vec2 sdr = normalize(ds + 1e-3) * (uShk.w > 0. ? 1. : 0.) + uWnd.xy * uWnd.w;
  p.xz += sdr * sk * v * v * L * .7; p.y -= min(sk, 1.) * v * v * L * .5;
  vW = p; vQ = vec2(position.x * 2., v); vK = aS.w; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FRF = `varying vec3 vW; varying vec2 vQ; varying float vK, vSd; uniform vec4 uElm; uniform vec3 uElC;
${CO}
${LGT}
void main(){ float x = abs(vQ.x), v = vQ.y;
  if (vK < .5) { float lf = abs(sin(v * 34. + vSd * 6.)), w = (1. - v * .85) * (.22 + .78 * lf) * smoothstep(0., .1, v); if (x > max(w, .08)) discard; } else if (x > 1. - v * .92) discard;
  vec3 N = normalize(vec3(0., 1., .35)); float tn = fract(vSd * 7.3);
  vec3 alb = mix(vec3(.018, .04, .022), vec3(.05, .11, .05), v) * (.6 + .8 * tn);
  if (uElm.x > .5 && uElm.x < 1.5) alb = mix(alb, vec3(.42, .55, .66), uElm.y * smoothstep(.2, .7, v + (tn - .5) * .6) * .8);
  if (uElm.x < .5) alb = mix(alb, vec3(.03, .018, .012), uElm.y * smoothstep(.3, .8, v + (tn - .5) * .5) * .7);
  vec3 col = alb * lgt(vW, N, .6) * 1.5 + uScnC * scanK(vW) * 1.3;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Skanneviften (lys oppå): et tynt ark fra øyet, sterkest i kantene og nær øyet, med støv som driver i det. */
  const FNF = `varying vec3 vW; varying vec2 vUv; uniform vec4 uFn; uniform vec3 uFnC;
${CO}
void main(){ float a = abs(vUv.x), r = vUv.y, dust = .45 + .9 * vn(vW.xz * 2.2 + vW.y * 1.7 + uTime * .35) * vn(vW.xz * 7. - uTime * .6);
  float k = (.16 + .84 * smoothstep(.9, 1., a)) * (1. - smoothstep(.55, 1., r)) * smoothstep(0., .03, r) / (1. + r * 5.);
  gl_FragColor = vec4(uFnC * k * dust * uFn.x, 0.); }`;
  /* Lysbildene av laget ditt: hvert er et rutenett av små flater som vender mot kameraet og viser bildet av arten som skannelinjer av lys. De bygges nedenfra (uHs.z),
     rader forskyves mens de bygges (uHs.w), de blinker til når en type de er svake for prøves (uFl), og når strålen treffer (uBk.x = sekunder siden) rives rutene løs
     og slynges med strålen, i to farger (det er her bildet «glitcher», og årsaken er strålen), før de daler ned som gnister. */
  const HOV = `attribute vec4 aC; varying vec2 vUv; varying float vR, vY, vB; uniform vec4 uHp, uHs, uUV, uBk; uniform vec3 uBd; uniform vec2 uCell; uniform float uTime;
void main(){ vec3 cr = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])), up = vec3(0., 1., 0.); vec2 qc = aC.xy;
  float jit = step(.9, fract(sin(floor(qc.y * 17.) * 91.7 + floor(uTime * 11.) * 7.3) * 43758.5)) * uHs.w;
  vec3 pc = uHp.xyz + cr * ((qc.x - .5 + jit * .1) * uHs.x) + up * (qc.y * uHs.y); float sz = 1.;
  if (uBk.x >= 0.) { float a = max(uBk.x - aC.z * .06, 0.), k = 1. - exp(-a * 2.2); vec3 dv = uBd * (3.5 + 10. * aC.z) + vec3((aC.w - .5) * 5., 1. + 4.5 * aC.z * aC.w, (fract(aC.w * 7.3) - .5) * 5.);
    pc += dv * k / 2.2 + vec3(0., -(.5 + 1.3 * aC.w) * max(a - .35, 0.), 0.); pc.y = max(pc.y, .05 + .1 * aC.w); sz = mix(1., .45, smoothstep(0., .5, a)); }
  vec3 p = pc + cr * position.x * uCell.x * uHs.x * sz + up * position.y * uCell.y * uHs.y * sz;
  vUv = uUV.xy + (qc + position.xy * uCell) * uUV.zw; vR = aC.z; vY = qc.y + position.y * uCell.y; vB = aC.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const HOF = `varying vec2 vUv; varying float vR, vY, vB; uniform sampler2D uTex; uniform vec3 uHc; uniform vec4 uHs, uBk, uHp; uniform float uFl;
${CO}
void main(){ vec4 tx = texture2D(uTex, vUv); if (tx.a < .5 || vY > uHs.z) discard; float lum = dot(tx.rgb, vec3(.3, .59, .11));
  float edge = (1. - smoothstep(0., .06, uHs.z - vY)) * step(uHs.z, 1.05), sl = .5 + .5 * step(.5, fract(gl_FragCoord.y * .25)), fl = .84 + .16 * sin(uTime * 31. + vR * 20.);
  vec3 c = (uHc * (.12 + .5 * lum) * sl * fl * (1. + 1.9 * uFl) + uHc * edge * .9 + vec3(1.) * uFl * lum * .14) * .5;
  if (uBk.x >= 0.) { float a = uBk.x; c = mix(c, (vB > .5 ? vec3(1., .12, .22) : vec3(.1, .85, 1.)) * (.35 + lum), .7) * (1.6 * exp(-a * 1.5) + .25 * exp(-a * .45)) * step(.12 * a, .3 + vR); }
  gl_FragColor = vec4(c * uHp.w, 0.); }`;
  /* Strålen: et bånd fra uA til uB som vender bredsiden mot kameraet. uBk = (styrke, bredde i m, hvor mye lyset har rent ut 0–1, lag: 0 lys, 1 mørk kappe).
     En smal, nesten hvit kjerne i skuffens farge, striper som farer utover, og en mørk kappe rundt (eget lag, lagt under), så kjernen leses også mot damp og tåke. */
  const BMV = `attribute float aU; varying float vU, vX, vD; uniform vec3 uA, uB; uniform vec4 uBk;
void main(){ vec3 p = mix(uA, uB, aU), d = normalize(uB - uA), sd = normalize(cross(d, cameraPosition - p)); float dc = length(cameraPosition - p), w = uBk.y * (1. + min(dc, 260.) * .009) * (1. - .75 * uBk.z);
  p += sd * position.x * w; vU = aU * length(uB - uA); vX = position.x * 2.; vD = dc; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const BMF = `varying float vU, vX, vD; uniform vec4 uBk; uniform vec3 uBc, uBg, uBd2;
${CO}
void main(){ float x = abs(vX), st = vn(vec2(vU * .5 - uTime * 46., x * 3.)) * .6 + vn(vec2(vU * 2.3 - uTime * 90., x * 7. + 3.)) * .4, nr = smoothstep(0., 1.2, vU);
  if (uBk.w > .5) { float a = exp(-x * x * 2.6) * .62 * uBk.x * nr * (1. - uBk.z); gl_FragColor = vec4(uBd2 * a, a); return; }
  float core = 1. - smoothstep(.04, .17 + .05 * st, x), glow = exp(-x * x * 5.5) * (.55 + .7 * st), out2 = exp(-x * x * 1.5) * .16;
  vec3 c = uBc * core * 1.25 + uBg * (glow + out2) * (1. - .55 * core); gl_FragColor = vec4(c * uBk.x * nr * (1. - uBk.z * uBk.z), 0.); }`;

  /* Sporet på havet: et bånd langs linja strålen raker (D = avstanden fra skuddplassen), som kommer fram der fronten har vært (uTk.x = sekunder siden skuddet).
     Hver skuff har sitt: en vei av is med sprekker (chill), kokende skum med glød som kjølner (burn), en renne med skumkanter (douse) og et nett av lyn (shock). */
  const TBF = `float tbf(float D){ float pt = -atan(${MZH.toFixed(2)} / D), fr = (pt - (${TH0.toFixed(5)})) / ${(TH1 - TH0).toFixed(5)}; return fr <= 0. ? 0. : ${THOLD.toFixed(2)} - log(max(1. - fr, 1e-3)) / ${TRATE.toFixed(2)}; }`;
  const TKV = `attribute float aU; varying float vD, vX; varying vec3 vW; uniform vec4 uTr;
void main(){ float D = aU, w = (7. + D * .02) * position.x; vec3 p = vec3(uTr.x + uTr.z * D - uTr.w * w, ${(SEA + 0.85).toFixed(2)}, uTr.y + uTr.w * D + uTr.z * w); vD = D; vX = position.x * 2.; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const TKF = `varying float vD, vX; varying vec3 vW; uniform vec4 uTk, uElm; uniform vec3 uElC;
${CO}
${TBF}
void main(){ float age = uTk.x - tbf(vD); if (age < 0.) discard; float x = abs(vX), nz = fbm(vec2(vD * .07, vX * 1.7)), ed = 1. - smoothstep(.5, 1., x + (nz - .5) * .6), in1 = min(1., age * 7.);
  vec2 q = vec2(vD * .2, vX * 3.2); vec3 v = voro(q + fbm(q * .5) * .7); float ck = 1. - smoothstep(0., .09, v.y - v.x), n2 = fbm(q * 2.3 + 3.); vec3 lt = uKeyC * .55 + uShC * 3.5 + uElC * uTk.y * .5, col; float al;
  if (uElm.x < .5) { float gl = exp(-age * .7) * (.4 + .6 * fbm(q * 2. - uTime * .7)); col = vec3(.55, .57, .6) * lt * (.6 + .5 * n2) + mix(vec3(1., .38, .06), vec3(1., .8, .45), exp(-age * 3.)) * gl * 2.4; al = ed * in1 * (.3 + .7 * exp(-age * .22)) * (.5 + .5 * n2); }
  else if (uElm.x < 1.5) { col = mix(vec3(.42, .56, .72), vec3(.8, .9, 1.), step(.5, v.z)) * (.6 + .4 * n2) * lt * 1.5 * (1. - .65 * ck) + uElC * exp(-age * 1.6) * .7; al = ed * in1; }
  else if (uElm.x < 2.5) { col = vec3(.72, .82, .92) * lt * 1.4 * (.6 + .4 * fbm(q * 3. + uTime * .4)); al = ed * in1 * (.25 + .75 * smoothstep(.08, .5, x)) * exp(-age * .3) * (.5 + .5 * n2); }
  else { float web = ck * step(.42, fract(v.z * 7. + floor(uTime * 2.6) * .37)), fd = exp(-max(age - .3, 0.) * 1.2) * (uTk.y * .7 + .3 * exp(-max(uTk.x - 2.4, 0.) * 1.4)); col = uElC * web * 2.2 * fd + uElC * .25 * fd * (1. - x); al = min(1., (web * .9 + .2 * (1. - x)) * fd) * ed * in1; }
  al *= uTk.w * (1. - fogK(vW) * .5); gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .6) * al, al); }`;
  /* Isen (chill): skjeve kiler som skyter opp langs sporet idet fronten går forbi, og blir stående. aP = (x, z, høyde, frø), aD = (helling x, z, avstanden D, dreining). */
  const ISV = `attribute vec4 aP, aD; varying vec3 vW, vN, vO; varying float vG, vSd; uniform vec4 uTk;
${TBF}
float bk(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.6 * q + 1.6) + 1.; }
void main(){ float sd = aP.w, t0 = tbf(aD.z) + .04 * fract(sd * 9.), g = uTk.x < t0 ? 0. : bk((uTk.x - t0) / .22), c = cos(aD.w), s = sin(aD.w);
  vec3 p = position; p.x += (fract(sd * 5.7) - .5) * .5 * p.y; p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  float h = aP.z * g, r = aP.z * (.13 + .08 * fract(sd * 9.1)); p = vec3(p.x * r, p.y * h, p.z * r); p.xz += aD.xy * p.y;
  vec3 w = vec3(aP.x, ${(SEA + 0.2).toFixed(2)}, aP.y) + p; vW = w; vO = position; vN = normalize(vec3(n.x, n.y * .35 + .2, n.z)); vG = g; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const ISF = `varying vec3 vW, vN, vO; varying float vG, vSd; uniform vec4 uTk; uniform vec3 uElC;
${CO}
void main(){ if (vG < .01) discard; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float fr = 1. - max(dot(N, V), 0.), nz = vn(vW.xz * .5 + vW.y * .8 + vSd * 7.);
  float fac = floor((dot(N, uKey) * .5 + .5) * 3. + nz * .6) / 3.; vec3 col = mix(vec3(.035, .055, .09), vec3(.26, .34, .44), fac) * (.45 + .6 * vO.y) * (uKeyC * 1.3 + uShC * 4.);
  col += vec3(.5, .68, .86) * pow(fr, 2.2) * (uKeyC.b * .5 + .04) + mix(uElC, vec3(.8, .9, 1.), .5) * uTk.y * .2 * (.25 + .75 * pow(fr, 1.5));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .85), 1.); }`;

  /* ---------- Byggingen ---------- */
  const merge = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p.index ? p.toNonIndexed() : p; n += g.attributes.position.count; return g; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of gs) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); return out; };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  const HOLE = (x, z) => Math.pow((x + 0.3) / 5.4, 2) + Math.pow((z + 8.0) / 4.4, 2);   /* det store hullet i taket, over skanneplata */
  const SCRS = [];   /* skjermene: [x, y, z, kursen (normalen), bredde, høyde] fylles i place */
  const place = (T, S) => { const sc = S.scene, V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), u4 = () => K.uv(V4(0, 0, 0, 0)), u3 = (x, y, z) => K.uv(V3(x == null ? 1 : x, y == null ? 1 : y, z == null ? 1 : z));
    const LU = S.LU = { uL0: u4(), uL1: u4(), uL2: u4(), uL3: u4(), uL0c: u3(), uL1c: u3(), uL2c: u3(), uL3c: u3(), uBmA: u4(), uBmB: K.uv(V4(0, 0, -1, 1)), uBmC: u3(), uScn: K.uv(V4(0, 1, 0, 0)), uScnO: u4(), uScnF: K.uv(V4(0, 0, 1, 0)), uScnC: u3(1, 0.1, 0.06),
      uElm: K.uv(V4(1, 0, 0, 0)), uElC: u3(), uSkyR: u3(0.05, 0.065, 0.09) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; sc.add(q); return q; };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d), at = (g, x, y, z, ry, rx, rz) => { if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
    /* himmelen og havet */
    S.SKY = { uLt: u4(), uEs: K.uv(V4(0, 0.05, 0.1, 0)), uMoon: K.uv(V3(...MOON)) }; S.sky = addM(new T.SphereGeometry(800, 40, 24), sh(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.sea = K.sea({ size: 1700, seg: 180, swell: 0.5, chop: 1, foam: 0.3, wind: [0.35, 1, 0.8], deep: '#020810', shal: '#0a2630', skyA: '#3a4a60', skyB: '#0a1018', foamC: '#9fb4c6' }); S.sea.position.y = SEA; S.sea.frustumCulled = false; sc.add(S.sea);
    /* klippen: en bred kolle av berg med flat topp (gulvet ligger oppå) */
    { const g = new T.CylinderGeometry(25, 33, 44, 28, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 21.9) continue; const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.16 * sin(a * 5 + y * 0.3) + 0.1 * sin(a * 11 - y * 0.5) + 0.07 * (rnd(i, 3) - 0.5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
      g.computeVertexNormals(); S.cliff = addM(g, K.rockMat({ a: '#0b0c10', b: '#191b21', lv: 0, hot: 0, rough: 1, sc: 0.5, tint: [0.08, 0.09, 0.11] }), 0, -22.05, 8); }
    S.FL = { uFt: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))), uDrp: K.uv(DRIPS.map(q => V4(q[0], q[1], q[2], q[3] - 1.02))) }; S.floor = addM(new T.CircleGeometry(24.6, 48).rotateX(-PI / 2), sh(VSD, FLF, S.FL), 0, 0, 8);
    /* betongen: sideveggene, veggen bak kameraet, restene av bakveggen (søyler av blokker, lave der den har rast), taket med hullene, bjelkene og søylene */
    const conc = (c, gr) => sh(VSD, WLF, { uC: K.uv(K.u3(c)), uGr: K.uv(gr == null ? 1 : gr) }, { side: T.DoubleSide });
    { const P = [at(box(0.5, CEIL, 22.5), -9.25, CEIL / 2, -1), at(box(0.5, CEIL, 22.5), 9.25, CEIL / 2, -1), at(box(19, CEIL, 0.5), 0, CEIL / 2, 10.25)];
      for (let i = 0; i < 52; i++) { const x = -9.1 + i * 0.36, dd = min(x + 7.5, 8.55 - x), h = dd <= 0 ? CEIL : max(0.1 + 0.55 * rnd(i, 3) * rnd(i, 4), CEIL * Math.pow(max(0, 1 - dd / 1.7), 1.5) * (0.7 + 0.5 * rnd(i, 5))); if (h > 0.25 || rnd(i, 6) > 0.4) P.push(at(box(0.37, h, 0.42 + 0.1 * rnd(i, 7)), x, h / 2, -12 + 0.08 * (rnd(i, 8) - 0.5))); }
      for (let ix = 0; ix < 12; ix++) for (let iz = 0; iz < 15; iz++) { const x = -8.25 + ix * 1.5, z = -11.25 + iz * 1.5, hk = HOLE(x, z) + 0.35 * (rnd(ix * 17 + iz, 9) - 0.5); if (hk < 1 || (z < -10.4 && abs(x) < 7.2) || Math.hypot(x - 4.6, z - 3) < 1.5) continue; P.push(at(box(1.5, 0.3, 1.5), x, CEIL + 0.15 - (hk < 1.35 ? 0.12 * rnd(ix + iz * 13, 10) : 0), z, 0, 0, hk < 1.35 ? 0.07 * (rnd(ix * 3 + iz, 11) - 0.5) : 0)); }
      for (const [x, z] of [[-8.75, -11.6], [8.8, -11.6], [-8.75, 3.5], [8.75, 3.5], [-5.6, -10.6]]) P.push(at(box(0.55, CEIL, 0.55), x, CEIL / 2, z));
      P.push(at(box(18, 0.4, 0.26), 0, CEIL - 0.2, -9.6), at(box(18, 0.4, 0.26), 0, CEIL - 0.2, -5.4), at(box(7.5, 0.36, 0.24), -2.2, 3.5, -7.3, 0.5, 0, -0.42));
      S.conc = addM(merge(T, P), conc('#30333a', 1)); }
    { const m = conc('#2a2d33', 0.6); for (let i = 0; i < 30; i++) { const x = -7.2 + 15.4 * rnd(i, 21), z = -13.3 + 2.6 * rnd(i, 22), lane = abs(x + 3.4) < 1.5 || abs(x - 6.2) < 1.6, r = (0.2 + 0.5 * rnd(i, 23) * rnd(i, 24)) * (lane ? 0.5 : 1); const b = K.boulder(r, 40 + i, { d: 1, j: 0.3, sy: 0.6, flat: 1, mat: m }); b.position.set(x, r * 0.25, z); b.rotation.y = rnd(i, 25) * 6; b.frustumCulled = false; sc.add(b); } }
    /* tingene: stål, plast og gummi */
    const ob = (c, sp, em, ec) => sh(VSD, OBF, { uC: K.uv(K.u3(c)), uSp: K.uv(sp || 0), uEm: K.uv(em || 0), uEmC: K.uv(K.u3(ec || '#000000')) }, { side: T.DoubleSide });
    const steel = ob('#23262c', 0.5), plast = ob('#15161a', 0.25), rub = ob('#0c0c0e', 0.1);
    /* skjermveggen langs venstre vegg, to skjermer som har falt ned, og terminalen ved steinen (den eneste som lever fra starten) */
    const scrM = [], scr = (x, y, z, ry, w, h, tilt) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(tilt || 0, ry, 0, 'YXZ'); const u = { uS: K.uv(V4(0, 0, 10 * rnd(scrM.length, 31), 0)), uSc: u3(0.3, 1, 0.5) };
      const cs = new T.Mesh(box(w + 0.1, h + 0.1, 0.42).translate(0, 0, -0.22), plast), sm = new T.Mesh(new T.PlaneGeometry(w, h), K.shader(VSD, SCF, u)); cs.frustumCulled = sm.frustumCulled = false; g.add(cs, sm); sc.add(g);
      const n = [sin(ry) * cos(tilt || 0), -sin(tilt || 0), cos(ry) * cos(tilt || 0)]; scrM.push({ u, p: [x + n[0] * 0.3, y + n[1] * 0.3, z + n[2] * 0.3], n, w, h }); return u; };
    { const P = [at(box(1.0, 0.78, 8.6), -8.5, 0.39, -2.0), at(box(0.75, 2.1, 0.95), -8.55, 1.05, -8.0), at(box(0.75, 2.1, 0.95), -8.55, 1.05, -9.1), at(box(0.75, 2.1, 0.95), -6.9, 0.4, -10.4, 0.5, 0, PI / 2 - 0.08)]; addM(merge(T, P), plast);
      for (let i = 0; i < 7; i++) { const w = 0.74 + 0.3 * rnd(i, 32), h = 0.5 + 0.18 * rnd(i, 33); scr(-8.42 + 0.12 * rnd(i, 34), 0.8 + h / 2 + (i === 2 ? 0.62 : 0), -5.7 + i * 1.22, PI / 2 + 0.3 * (rnd(i, 35) - 0.5), w, h, -0.06); }
      scr(-6.5, 0.3, 1.9, 1.9, 0.8, 0.56, -1.1); scr(-3.6, 0.26, -5.2, 0.9, 0.7, 0.5, -1.25);
      const ty = Math.atan2(G0[0] - 7.6, G0[1] + 3.25); addM(merge(T, [at(box(0.07, 1.0, 0.07), 7.6, 0.5, -3.25), at(box(0.5, 0.05, 0.5), 7.6, 0.03, -3.25)]), steel); S.term = scr(7.6, 1.26, -3.25, ty, 0.58, 0.42, -0.12); }
    S.scr = scrM;
    /* kontorstolen som ligger veltet (noe med kjent størrelse) */
    { const P = [at(box(0.5, 0.08, 0.5), 0, 0.46, 0), at(box(0.5, 0.62, 0.07), 0, 0.8, -0.24, 0, -0.12), at(new T.CylinderGeometry(0.035, 0.035, 0.42, 6), 0, 0.22, 0)]; for (let i = 0; i < 5; i++) P.push(at(box(0.06, 0.05, 0.34), 0, 0.03, 0.17, i * TAU / 5));
      const m = addM(merge(T, P), plast, -5.5, 0.27, 0.7); m.rotation.set(0.2, 0.9, PI / 2 - 0.12); }
    /* steinen i riggen: blokka (lent bakover), vugga, klemmene, galgen med skjærehodet og en lampe på stativ som er død */
    { const g = new T.Group(); g.position.set(STONE[0], 0.34, STONE[1]); g.rotation.x = -0.2; sc.add(g); const slab = new T.Mesh(box(1.7, 2.1, 0.32).translate(0, 1.05, 0), sh(VSD, STF, {})); slab.frustumCulled = false; g.add(slab); S.slab = g;
      const P = [at(box(2.3, 0.34, 1.0), STONE[0], 0.17, STONE[1] - 0.1), at(box(0.12, 2.3, 0.12), STONE[0] - 0.7, 1.2, STONE[1] - 0.75, 0, 0.35), at(box(0.12, 2.3, 0.12), STONE[0] + 0.7, 1.2, STONE[1] - 0.75, 0, 0.35),
        at(box(0.2, 0.16, 0.5), STONE[0] - 0.95, 1.42, STONE[1] - 0.2), at(box(0.2, 0.16, 0.5), STONE[0] + 0.95, 1.42, STONE[1] - 0.2), at(box(0.14, 3.3, 0.14), STONE[0] + 1.45, 1.65, STONE[1] - 0.5), at(box(1.6, 0.12, 0.12), STONE[0] + 0.7, 3.24, STONE[1] - 0.5),
        at(box(0.1, 0.1, 0.9), STONE[0] + 0.05, 3.2, STONE[1] - 0.1, 0, -0.3), at(new T.CylinderGeometry(0.07, 0.03, 0.5, 7), STONE[0] + 0.05, 2.85, STONE[1] + 0.32, 0, 0.5),
        ].concat(S.noLamp ? [] : [at(new T.CylinderGeometry(0.02, 0.02, 1.7, 5), STONE[0] - 1.75, 0.85, STONE[1] + 0.5), at(box(0.3, 0.2, 0.16), STONE[0] - 1.75, 1.76, STONE[1] + 0.56, 0.5, 0.3)]); addM(merge(T, P), steel); }   /* gs1: arenaen uten den døde lampa (S.noLamp), som sto rett bak ham */
    /* skanneplatene: seks på rad langs siktet */
    { const g = new T.CylinderGeometry(0.46, 0.5, 0.09, 28).translate(0, 0.045, 0); S.pads = [0, 1, 2, 3, 4, 5].map(k => { const u = { uRg: u4(), uRgC: u3(1, 0.1, 0.06) }, p = padAt(k), m = addM(g, sh(VSD, SGF, u), p[0], 0, p[1]); return { m, u, p }; }); }
    /* kablene: buer fra taket, og løse ender som henger */
    { const P = []; const cab = (a, b, sag, r) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V3(mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u))); } P.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, r || 0.025, 5)); };
      cab([-8.9, 4.9, -6], [-3.5, 5.0, -3.6], 1.5); cab([-8.9, 4.6, -1], [-2, 5.1, 1.5], 1.3); cab([8.9, 4.8, -5.5], [STONE[0] + 1.45, 3.3, STONE[1] - 0.5], 0.5); cab([8.9, 4.7, 0], [3, 5.1, 3.2], 1.6, 0.03);
      cab([-4.6, 5.0, -5.4], [-4.3, 1.5, -5.9], -0.15); cab([2.6, 5.0, -5.4], [2.9, 2.6, -5.0], -0.1); cab([-8.6, 0.8, -4], [padAt(5)[0] - 0.3, 0.04, padAt(5)[1] + 0.3], 0.15, 0.03); cab([padAt(5)[0], 0.05, padAt(5)[1]], [padAt(0)[0], 0.05, padAt(0)[1]], 0.02, 0.022); cab([-8.6, 0.8, 0], [padAt(0)[0] - 0.4, 0.04, padAt(0)[1] + 0.4], 0.2, 0.03); cab([7.6, 0.06, -3.25], [8.9, 0.6, 1.5], 0.1);
      addM(merge(T, P), rub); }
    /* bregnene og gresset */
    { const L = [], open = (x, z) => { const ax = G0[0], az = G0[1], bx = padAt(5.6)[0], bz = padAt(5.6)[1], u = c01(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (Math.pow(bx - ax, 2) + Math.pow(bz - az, 2))); return Math.hypot(x - ax - (bx - ax) * u, z - az - (bz - az) * u) < 1.05 || Math.hypot(x - STONE[0], z - STONE[1]) < 1.5 || (abs(x - 7.6) < 0.4 && abs(z + 3.25) < 0.4) || (x < -7.9 && z < 2.4 && z > -10.5); };
      const fern = (x, z, s, n) => { const a0 = rnd(L.length, 51) * TAU; for (let k = 0; k < n; k++) L.push([x, z, a0 + k * TAU / n + 0.5 * (rnd(L.length, 52) - 0.5), rnd(L.length, 53), s * (0.6 + 0.5 * rnd(L.length, 54)), 0.4 + 0.5 * rnd(L.length, 55), 1.0 + 0.8 * rnd(L.length, 56), 0]); };
      const tuft = (x, z, s) => { for (let k = 0; k < 5; k++) L.push([x + 0.12 * (rnd(L.length, 57) - 0.5), z + 0.12 * (rnd(L.length, 58) - 0.5), rnd(L.length, 59) * TAU, rnd(L.length, 60), s * (0.5 + 0.7 * rnd(L.length, 61)), 0.05 + 0.4 * rnd(L.length, 62), 0.4 + 0.8 * rnd(L.length, 63), 1]); };
      for (let i = 0; i < 520; i++) { const k = rnd(i, 71); let x, z, s = 0.6 + 0.45 * rnd(i, 72);
        if (k < 0.26) { x = (rnd(i, 73) > 0.5 ? 1 : -1) * (7.4 + 1.5 * rnd(i, 74)); z = -11.5 + 21 * rnd(i, 75); s *= 1.2; } else if (k < 0.52) { x = -8.6 + 17.2 * rnd(i, 73); z = -13.6 + 3.6 * rnd(i, 74); s *= 1.15; }
        else if (k < 0.68) { x = -8.4 + 16.8 * rnd(i, 73); z = 4.2 + 5.6 * rnd(i, 74); s *= 1.1; } else if (k < 0.84) { x = -8 + 16 * rnd(i, 73); z = -10.5 + 14 * rnd(i, 74); s *= 0.8; } else { x = -16 + 32 * rnd(i, 73); z = -17.4 + 5 * rnd(i, 74); }
        if (open(x, z)) continue; if (rnd(i, 76) < 0.36) fern(x, z, s, 6 + floor(3 * rnd(i, 77))); else tuft(x, z, s * 0.75); }
      fern(-4.3, 7.7, 1.45, 8); fern(-0.6, 8.0, 1.3, 8); fern(-6.4, 6.3, 1.2, 7); fern(1.9, 7.1, 1.0, 7); fern(4.9, -9.9, 1.2, 8); fern(-6.2, -9.4, 1.3, 8);
      const n = L.length, A = new Float32Array(n * 4), B2 = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B2.set(q.slice(4, 8), i * 4); });
      S.VG = { uPush: u4(), uWnd: K.uv(V4(0.35, 1, 0.6, 0)), uShk: u4() }; S.veg = addM(inst(T, new T.PlaneGeometry(1, 1, 1, 7).translate(0, 0.5, 0), n, { aP: [A, 4], aS: [B2, 4] }), sh(FRV, FRF, S.VG, { side: T.DoubleSide })); }
    /* lufta: månelyset i striper gjennom hullet i taket og den raste veggen, støv i lyset, drypp, møll ved terminalen og dis over havet */
    { const md = [-MOON[0], -MOON[1], -MOON[2]]; S.shaft = K.beams(9, i => { const r = i < 5; return { p: r ? [-3.8 + 1.9 * i + 0.5 * rnd(i, 81), CEIL, -9.6 + 2.2 * rnd(i, 82)] : [-6.5 + 3.6 * (i - 5), 3.4 + 1.2 * rnd(i, 83), -12], d: md, l: 15 + 4 * rnd(i, 84), w: 0.5 + 0.7 * rnd(i, 85), w1: 1.7 + 1.5 * rnd(i, 86), s: rnd(i, 87) }; }, { c: '#7f97bd', a: 0.07, core: 0 }); S.shaft.renderOrder = 3; sc.add(S.shaft); }
    const pf = (n, init, o) => { const m = K.pts(n, init, o); m.renderOrder = 4; sc.add(m); return m; };
    S.dust = pf(90, i => ({ p: [-4 + 7.5 * rnd(i, 91), 0.3 + 4.6 * rnd(i, 92), -9.5 + 8 * rnd(i, 93)], v: [0.05 * (rnd(i, 94) - 0.5), 0.03 * (rnd(i, 95) - 0.3), 0.05], s: rnd(i, 96), b: 14 * rnd(i, 97), l: 14, z: 0.05 + 0.06 * rnd(i, 98) }), { loop: 1, add: 1, c: ['#93a6c4', '#93a6c4', '#93a6c4'], a: 0.22, px: 150, sway: 0.12, fade: 0.6, min: 1 });
    S.drip = pf(DRIPS.length + 10, i => { const q = i < DRIPS.length ? DRIPS[i] : [-4.6 + 9 * rnd(i, 101), -11.4 + 6.4 * rnd(i, 102), 1.7 + 2.6 * rnd(i, 103), 5 * rnd(i, 104)]; return { p: [q[0], CEIL - 0.1, q[1]], v: [0, -0.3, 0], s: rnd(i, 105), b: q[3], l: q[2], z: 0.05 }; }, { loop: 1, add: 1, g: 9.8, floor: 0.02, c: ['#9fb4cc', '#9fb4cc', '#9fb4cc'], a: 0.5, px: 150, fade: 1, min: 1.5 });
    S.moth = pf(7, i => ({ p: [7.3 + 0.5 * (rnd(i, 111) - 0.5), 1.3 + 0.5 * (rnd(i, 112) - 0.4), -3.0 + 0.5 * (rnd(i, 113) - 0.5)], v: [0, 0, 0], s: rnd(i, 114), b: 9 * rnd(i, 115), l: 9, z: 0.035 }), { loop: 1, add: 1, c: ['#cfd8c8', '#cfd8c8', '#cfd8c8'], a: 0.5, px: 150, sway: 0.24, fade: 0.9, min: 1.5 });
    S.mist = pf(26, i => ({ p: [-70 + 140 * rnd(i, 121), SEA + 2 + 8 * rnd(i, 122), -24 - 60 * rnd(i, 123)], v: [0.5 + 0.4 * rnd(i, 124), 0.02, 0.05], s: rnd(i, 125), b: 40 * rnd(i, 126), l: 40, z: 9 + 9 * rnd(i, 127) }), { loop: 1, c: ['#1c2634', '#18202c', '#141a24'], a: 0.3, px: 180, fade: 0.5, sz0: 0.9, sz1: 1.3, shade: 1 });
    /* skanneviften */
    { const N = 28, P = [0, 0, 0], Uu = [0, 0], I = [], ph = 0.62; for (let i = 0; i <= N; i++) { const a = -ph + 2 * ph * i / N; P.push(sin(a), 0, cos(a)); Uu.push(2 * i / N - 1, 1); if (i < N) I.push(0, i + 1, i + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Uu, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((v, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
      S.FN = { uFn: u4(), uFnC: u3(1, 0.1, 0.06) }; S.fan = addM(g, K.shader(VSD, FNF, S.FN, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.fan.renderOrder = 6; S.fanPh = ph; }
    /* lysbildene (seks plasser på plata) */
    { const NC = 14, n = NC * NC, A = new Float32Array(n * 4); for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) A.set([(i + 0.5) / NC, (j + 0.5) / NC, rnd(i * 31 + j, 131), rnd(i + j * 37, 132)], (j * NC + i) * 4);
      const g0 = new T.PlaneGeometry(1, 1), blank = new T.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); blank.needsUpdate = true; S.blank = blank; S.holo = [];
      for (let k = 0; k < 6; k++) { const u = { uTex: K.uv(blank), uHp: u4(), uHs: K.uv(V4(1, 1.6, 0, 0)), uUV: K.uv(V4(0, 0, 1, 1)), uBk: K.uv(V4(-1, 0, 0, 0)), uBd: u3(AIMD[0], 0, AIMD[2]), uCell: K.uv(new T.Vector2(1 / NC, 1 / NC)), uHc: u3(1, 0.12, 0.08), uFl: K.uv(0) };
        const m = addM(inst(T, g0, n, { aC: [A, 4] }), K.shader(HOV, HOF, u, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.renderOrder = 7; S.holo.push({ m, u }); } }
    /* strålen: den mørke kappa under, lyset oppå */
    { const N = 40, P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = Math.pow(i / N, 2.2); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I);
      const BU = S.BU = { uA: u3(0, 0, 0), uB: u3(0, 0, -1), uBc: u3(), uBg: u3(), uBd2: u3(0, 0, 0) }, mk = (lay, bl) => { const u = Object.assign({ uBk: K.uv(V4(0, 0.3, 0, lay)) }, BU), m = addM(g, K.shader(BMV, BMF, u, Object.assign(bl, { side: T.DoubleSide }))); m.renderOrder = 8 + (lay ? 0 : 1); m.visible = false; return { m, u }; };
      S.beamD = mk(1, K.blend.soft()); S.beam = mk(0, K.blend.add()); S.sight = mk(0, K.blend.add()); S.sight.u.uA = u3(0, 0, 0); S.sight.u.uB = u3(0, 0, -1); S.sight.u.uBc = u3(1, 0.2, 0.15); S.sight.u.uBg = u3(1, 0.06, 0.04); }
  };
  const DRIPS = [[-1.2, -6.9, 2.9, 0.4], [1.9, -9.3, 3.7, 1.9], [-2.9, -9.0, 2.3, 1.1], [4.4, 2.5, 4.1, 2.6], [0.3, -5.6, 3.3, 0.2]];   /* x, z, takten (s), fasen */

  /* ---------- Figuren: rommets lys på figuren i harde trinn (de samme punktlysene og strålen som omgivelsene har), og ladingen: ringer av lys som teller seg oppover
     kroppen ledd for ledd (uChg: hvor langt 0–1, styrke), ikke lys i sprekkene (det er Dialga sitt). ---------- */
  const figPatch = (T, f, LU) => { const U = { uChg: K.uv(new T.Vector4(0, 0, 0, 0)), uChgC: K.uv(new T.Vector3(1, 1, 1)) }, a = 'vec3 col = base * lit;';
    for (const n of ['uL0', 'uL1', 'uL2', 'uL3', 'uL0c', 'uL1c', 'uL2c', 'uL3c', 'uBmA', 'uBmB', 'uBmC']) U[n] = LU[n];
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', `uniform vec4 uL0, uL1, uL2, uL3, uBmA, uBmB, uChg; uniform vec3 uL0c, uL1c, uL2c, uL3c, uBmC, uChgC;
float plq(vec4 L, vec3 P, vec3 N){ vec3 d = L.xyz - P; float r2 = dot(d, d), q = L.w * max(dot(N, d * inversesqrt(r2 + 1e-4)), 0.) / (1. + r2 * .12); return step(.05, q) * .2 + step(.14, q) * .3 + step(.34, q) * .5; }
void main(){`).replace(a, a + ` col += base * (uL0c * plq(uL0, vW, N) + uL1c * plq(uL1, vW, N) + uL2c * plq(uL2, vW, N) + uL3c * plq(uL3, vW, N)) * 1.25;
  if (uBmA.w > 0.) { float tt = clamp(dot(vW - uBmA.xyz, uBmB.xyz), 0., uBmB.w); vec3 dq = uBmA.xyz + uBmB.xyz * tt - vW; float r2 = dot(dq, dq), q = uBmA.w * max(dot(N, dq * inversesqrt(r2 + 1e-4)) * .7 + .3, 0.) / (1. + r2 * .05); col += base * uBmC * (step(.06, q) * .25 + step(.2, q) * .4 + step(.5, q) * .6); }
  if (uChg.y > 0.) { float bh = vO.y / .3, lv = uChg.x * 13.5, on = step(floor(bh) + .5, lv), ln = step(fract(bh), .22), hd = step(abs(floor(bh) + 1. - floor(lv + .5)), .5); col = mix(col, uChgC * (.6 + .4 * hd), on * ln * uChg.y * (.55 + .45 * hd)); col += base * uChgC * on * (1. - ln) * .14 * uChg.y; }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };
  const mkFig = (K, T, S) => { const gl = K.model('genesect'); if (!gl) throw new Error('genesect.glb mangler i pakken');
    const f = K.figure(gl, { hide: has('bena') ? /LegsB/ : /LegsA/, rules: [[/BodyAEnv/, { eye: 1, atlas: 0, mul: '#ff3a26' }]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); S.FU = figPatch(T, f, S.LU);
    /* skuffene: fem små flater på samme plass i kanonen. Alle beholdes, og én vises. */
    S.drv = {}; f.root.traverse(q => { if (q.isMesh) { const m = /Drive([A-Za-z]+)/.exec(q.name || ''); if (m) S.drv[m[1].toLowerCase()] = q; } });
    /* øyet og munningen måles på modellen i hvile (riggen har nettopp nullstilt figuren): øyets midtpunkt (venstre) fra hodeleddet, og kanonens fremste punkt fra FeelerD */
    { f.root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), v = new T.Vector3(), M = new T.Matrix4(), e = new T.Vector3(); let en = 0, mz = -1e9, my = 0, dv = new T.Vector3(), dn = 0;
      f.root.traverse(q => { if (!q.isMesh || !q.geometry || !q.geometry.attributes.position) return; const P = q.geometry.attributes.position, isE = /BodyAEnv/.test(q.userData.mn || ''), isD = /DriveBlank/.test(q.name || ''); M.multiplyMatrices(inv, q.matrixWorld);
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); if (isE) { if (v.x > 0) { e.add(v); en++; } } else if (isD) { dv.add(v); dn++; } else if (v.y > 3.0 && abs(v.x) < 0.25 && v.z > mz) { mz = v.z; my = v.y; } } });
      const B = S.G.B; if (en) { e.multiplyScalar(1 / en); S.EYE = [e.x - B.Head.p.x, e.y - B.Head.p.y, e.z - B.Head.p.z]; S.EYN = nrm3([e.x, 0.12, e.z - B.Head.p.z + 0.45]); } else { S.EYE = [0.46, -0.2, 0.33]; S.EYN = [0.7, 0, 0.7]; }
      S.MUZ = mz > -1e8 ? [0, my - B.FeelerD.p.y - 0.12, mz - B.FeelerD.p.z] : [0, -0.06, 1.05]; if (dn) { dv.multiplyScalar(1 / dn); S.DRO = [dv.x - B.FeelerB.p.x, dv.y - B.FeelerB.p.y, dv.z - B.FeelerB.p.z]; } else S.DRO = [0, 0.05, 0];
      dbg().GNM = { EYE: S.EYE, MUZ: S.MUZ, DRO: S.DRO, head: B.Head.p.toArray(), fd: B.FeelerD.p.toArray(), fb: B.FeelerB.p.toArray() }; } };
  const setDrive = (S, k) => { for (const n in S.drv) S.drv[n].visible = n === k; };

  /* ---------- Laget ditt. I kampen kommer det fra bui.js (o.x.gn = { drive: typen, team: [{ id, e: [ild, is, vann, elektrisk] }] }, e = hvor hardt typen treffer).
     Uten kamp (Sandbox, _live.html, verktøyene) brukes et fast prøvelag, og G3D.alt[649] = 'burn' | 'chill' | 'douse' | 'shock' velger skuffen. ---------- */
  const DEMO = [[149, [0.5, 4, 0.5, 1]], [6, [0.5, 1, 2, 2]], [448, [2, 0.5, 1, 1]], [384, [0.5, 4, 0.5, 1]], [381, [0.5, 2, 0.5, 0.5]], [145, [1, 2, 1, 1]]];   /* Dragonite, Charizard, Lucario, Rayquaza, Latios, Zapdos */
  const teamOf = o => { const x = o && o.x && o.x.gn, team = x && x.team && x.team.length ? x.team.slice(0, 6) : DEMO.map(q => ({ id: q[0], e: q[1] }));
    const sum = DKEYS.map((_, j) => team.reduce((s, m) => s + min(2, m.e[j]), 0)); let dk = x && x.drive != null ? DKEYS.find(k => DRV[k].ty === x.drive) : null; for (const k of DKEYS) if (has(k)) dk = k;
    if (!dk) dk = DKEYS[sum.indexOf(Math.max(...sum))]; const j = DIX[dk], n2 = team.filter(m => m.e[j] >= 2).length, n0 = team.filter(m => m.e[j] < 1).length, N = team.length, D = DRV[dk];
    const why = n2 > 0 ? (N === 1 ? `Your Pokémon is weak to ${D.tn}.` : n2 === N ? `All ${N} of yours are weak to ${D.tn}.` : `${n2} of your ${N} ${n2 === 1 ? 'is' : 'are'} weak to ${D.tn}.`) : n0 === 0 ? (N === 1 ? `Your Pokémon does not resist ${D.tn}.` : `None of your ${N} resist ${D.tn}.`) : `${D.tn} hits your team hardest.`;
    return { team, dk, j, why, cnt: DKEYS.map((_, q) => team.filter(m => m.e[q] >= 2).length), key: team.map(m => m.id).join(',') + '|' + dk }; };
  /* Plassene: én plate hver, på rad langs siktet, så strålen går tvers gjennom alle. */
  const holoAt = (k, N) => { const p = padAt(k); return [p[0], 0.16, p[1]]; };
  const setTeam = (S, o) => { const TM = teamOf(o), T = S.T; if (S.TM && S.TM.key === TM.key && S.tmOk) return S.TM; S.TM = TM; let ok = true;
    S.holo.forEach((h, k) => { const m = TM.team[k]; h.m.visible = !!m; if (!m) return; const sp = o && o.sps && o.sps[m.id], p = holoAt(k, TM.team.length); h.p = p; h.e = m.e;
      if (sp && sp.cv) { if (h.sp !== sp) { const tx = new T.CanvasTexture(sp.cv); tx.magFilter = tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; h.u.uTex.value = tx; h.sp = sp; }
        const W = sp.cv.width, H = sp.cv.height, s = 1.2 / max(sp.bw, sp.bh * 0.9); h.u.uUV.value.set(sp.bx / W, 1 - (sp.by + sp.bh) / H, sp.bw / W, sp.bh / H); h.u.uHs.value.x = sp.bw * s; h.u.uHs.value.y = sp.bh * s; }
      else { ok = false; if (!S.ghost) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#ccc'; x.beginPath(); x.ellipse(16, 20, 9, 11, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(16, 8, 6, 0, TAU); x.fill(); S.ghost = new T.CanvasTexture(c); }
        h.u.uTex.value = S.ghost; h.sp = null; h.u.uUV.value.set(0, 0, 1, 1); h.u.uHs.value.x = 1.2; h.u.uHs.value.y = 1.5; }
      h.u.uHp.value.set(p[0], p[1], p[2], 1); }); S.tmOk = ok; return TM; };

  /* ---------- Bevegelsen: føttene, hoftene og kursen som rene funksjoner av tiden ---------- */
  const DG = 180 / PI, hdg = p => [sin(p), cos(p)], lft = p => [cos(p), -sin(p)], PSIF = 312 * RAD, SLIDE = 0.8;
  const stance = (c, psi, w, st) => { const f = hdg(psi), l = lft(psi); return [[c[0] + l[0] * w + f[0] * st, c[1] + l[1] * w + f[1] * st, psi + 12 * RAD], [c[0] - l[0] * w - f[0] * st, c[1] - l[1] * w - f[1] * st, psi - 12 * RAD]]; };
  const walkP = (s, sd) => { const l = lft(PSIA); return [G0[0] + AIMD[0] * s + l[0] * sd * 0.17, G0[1] + AIMD[2] * s + l[1] * sd * 0.17, PSIA + sd * 9 * RAD]; };
  const HOME2 = [HOME[0] - AIMD[0] * SLIDE, HOME[1] - AIMD[2] * SLIDE];   /* etter rekylen */
  const ST0 = stance(G0, PSI0, 0.2, 0.03), ST1 = stance(G0, PSIA, 0.21, 0.07), STH = stance(HOME, PSIA, 0.28, 0.12), STE = stance(HOME2, PSIF, 0.23, 0.08);
  /* [tid, fot, x, z, kursen, valg] */
  const FF = [[-9, 0, ...ST0[0]], [-9, 1, ...ST0[1]], [Q.SCAN + 1.0, 0, ...ST1[0]], [Q.SCAN + 1.6, 1, ...ST1[1]],
    [Q.WALK + 0.54, 1, ...walkP(0.55, -1)], [Q.WALK + 1.19, 0, ...walkP(1.15, 1)], [Q.WALK + 1.84, 1, ...walkP(1.75, -1)], [Q.WALK + 2.49, 0, ...walkP(2.35, 1)], [Q.WALK + 3.14, 1, ...walkP(2.9, -1)], [Q.WALK + 3.79, 0, ...STH[0]], [Q.PLANT, 1, ...STH[1], { stomp: 1 }],
    [Q.TURN + 0.5, 0, ...STE[0]], [Q.TURN + 0.95, 1, ...STE[1]]];
  const FFI = [FF.filter(q => q[1] === 0), FF.filter(q => q[1] === 1)];
  const recoil = t => t < Q.BLAST ? 0 : SLIDE * (1 - Math.exp(-(t - Q.BLAST) * 4.2));
  const awrap = a => Math.atan2(sin(a), cos(a)), amix = (a, b, k) => a + awrap(b - a) * k;
  const footAt = (i, t) => { const L = FFI[i]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1], rc = recoil(t), ra = a[0] <= Q.BLAST ? rc : 0, o = (b && b[5]) || {};
      const A = [a[2] - AIMD[0] * ra, a[3] - AIMD[2] * ra]; if (!b) return { p: [A[0], 0, A[1]], yaw: a[4], pitch: 0, sw: 0 };
      const Ts = min(o.stomp ? 0.75 : 0.44, b[0] - a[0] - 0.04), u = (t - (b[0] - Ts)) / Ts; if (u <= 0) return { p: [A[0], 0, A[1]], yaw: a[4], pitch: 0, sw: 0 };
      const d = Math.hypot(b[2] - A[0], b[3] - A[1]);
      if (o.stomp) { const up = sm5(u / 0.4), dn = u < 0.88 ? 0 : Math.pow((u - 0.88) / 0.12, 2), s = sm5(u / 0.7); return { p: [mix(A[0], b[2], s), 0.24 * up * (1 - dn), mix(A[1], b[3], s)], yaw: amix(a[4], b[4], s), pitch: 16 * up * (1 - dn), sw: 1 }; }
      const s = sm5(min(1, u * 1.06)), h = (0.07 + 0.09 * min(1, d)) * (u < 0.5 ? sm5(u / 0.5) : 1 - Math.pow((u - 0.5) / 0.5, 2.2));
      return { p: [mix(A[0], b[2], s), h, mix(A[1], b[3], s)], yaw: amix(a[4], b[4], s), pitch: 26 * sin(PI * min(1, u * 1.7)) * (u < 0.59 ? 1 : 0) - 9 * sin(PI * c01((u - 0.6) / 0.4)), sw: sin(PI * u) }; };
  const psiAt = t => amix(amix(PSI0, PSIA, sm5((t - Q.SCAN - 0.55) / 1.25)), PSIF, sm5((t - Q.TURN - 0.25) / 0.9));
  const hipRaw = t => { const a = footAt(0, t).p, b = footAt(1, t).p, f = hdg(psiAt(t)); return [(a[0] + b[0]) / 2 + f[0] * 0.02, 0, (a[2] + b[2]) / 2 + f[1] * 0.02]; };
  const HIP = X.follow(hipRaw, { f: 2.0, z: 0.9, t0: -1, mf: 1 });
  /* kroppen synker når vekten kommer over på foten, og kommer opp igjen */
  const bobAt = t => { let b = 0; for (const q of FF) { const a = t - q[0]; if (a > 0 && a < 0.7) b -= (q[5] ? 0.085 : 0.03) * sm5(a / 0.07) * (1 - sm5((a - 0.07) / 0.6)); } return b; };
  /* Hodet er rettet i verden: mot steinen, mot oss (over skulderen), mot plata, og til slutt mot kampens kamera. Maskinen dreier presist (korte ramper). */
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), HW_US = yawTo(G0, [3.4, 2.4]), HW_ST = yawTo(G0, STG), HW_END = yawTo(HOME2, [CAMB[0], CAMB[2]]) ;
  const headYaw = t => { let a = amix(PSI0, HW_US, sm5((t - Q.BASS) / 0.34)); a = amix(a, HW_ST, sm5((t - Q.SCAN - 1.75) / 0.4)); a = amix(a, PSIA, sm5((t - Q.WALK + 0.3) / 0.5)); return amix(a, HW_END, sm5((t - Q.TURN + 0.15) / 0.36)); };
  const headPit = t => { let a = mix(24, 6, sm5((t - Q.BASS) / 0.34)); a = mix(a, 13, sm5((t - Q.SCAN - 1.75) / 0.4)); a = mix(a, 0, sm5((t - Q.WALK + 0.3) / 0.5)); return mix(a, 7, sm5((t - Q.TURN + 0.15) / 0.36)); };
  /* massen henger etter: skallet og kanonen følger hodets og kroppens dreining som en dempet fjær (maskinen stopper presist, massen svinger) */
  const relYaw = t => awrap(headYaw(t) - psiAt(t)), LAGY = X.follow(t => relYaw(t), { f: 1.5, z: 0.32, t0: -1 }), LAGH = X.follow(t => bobAt(t) * 30, { f: 2.6, z: 0.3, t0: -1 });
  const stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0, UPT = Q.TURN + 0.75, upAt = t => sm5((t - UPT) / 0.5) * (1 - sm5((t - Q.NAME - 0.6) / 0.6));   /* kanonen opp: 0,5 s opp, holdes over navnet, og ned i huken */

  Object.assign(POSE, {
    /* ved steinen: rakere og stille, hodet bøyd mot avtrykket, armene hengende */
    stone: { hipH: 1.0, pel: [-3, 0, 0], sp: [20, 0, 0], nk: [6, 0, 0], hd: [0, 0, 0], can: [-8, -2, 0, 0], aL: [0, 0, 0, 10, 0, -70, 26, 0, 0, 10, 0, 0], aR: [0, 0, 0, 10, 0, -70, 26, 0, 0, 10, 0, 0] },
    /* gangen: lent fram, klørne trukket opp foran brystet */
    walk: { hipH: 0.95, pel: [-6, 0, 0], sp: [33, 0, 0], nk: [-6, 0, 0], hd: [-10, 0, 0], can: [-18, -4, 0, 0], aL: [0, 0, 0, 12, 6, -66, -32, 0, 0, 0, 0, 0], aR: [0, 0, 0, 12, 6, -66, -32, 0, 0, 0, 0, 0] },
    /* skuddstillingen: lav og bred, kroppen lagt fram så kanonen ligger vannrett over hodet, armene ut som støtter */
    aim: { hipH: 0.9, pel: [-10, 0, 0], sp: [44, 0, 0], nk: [-12, 0, 0], hd: [-26, 0, 0], can: [-37, -3, 0, 0], aL: [0, 0, 0, 22, -8, -38, 34, 0, 0, -8, 0, 0], aR: [0, 0, 0, 22, -8, -38, 34, 0, 0, -8, 0, 0] },
    /* toppen av oppspillet: trukket sammen, hoftene bak og lavt */
    coil: { hipH: 0.85, pel: [-14, 0, 0], sp: [50, 0, 0], nk: [-14, 0, 0], hd: [-30, 0, 0], can: [-42, -3, 0, 0], aL: [0, 0, 0, 26, -10, -30, 44, 0, 0, -14, 0, 0], aR: [0, 0, 0, 26, -10, -30, 44, 0, 0, -14, 0, 0] },
    /* kanonen opp: slik han truer i spillene (bevegelseskortet): han reiser seg, og hodet og kanonen vippes opp mot himmelen */
    up: { hipH: 1.07, pel: [-2, 0, 0], sp: [5, 0, 0], nk: [-18, 0, 0], hd: [-34, 0, 0], can: [-58, -14, 0, 0], aL: [0, 0, 0, 4, 0, -50, 42, 0, 0, -18, 0, 0], aR: [0, 0, 0, 4, 0, -50, 42, 0, 0, -18, 0, 0] },
    /* rekylen: brystet kastet bakover og opp, munningen klatrer */
    kick: { hipH: 0.94, pel: [-4, 0, 0], sp: [30, 0, 0], nk: [-6, 0, 0], hd: [-16, 0, 0], can: [-33, -3, 0, 0], aL: [0, 0, 0, 30, -4, -30, 20, 0, 0, 0, 0, 0], aR: [0, 0, 0, 30, -4, -30, 20, 0, 0, 0, 0, 0] } });

  /* Kroppen for tiden t. */
  const setGn = (S, t) => { const G = S.G, T = S.T, psi = psiAt(t), hp = HIP(t), F = [footAt(0, t), footAt(1, t)];
    /* holdningene blandes over tid */
    const wk = sm5((t - Q.WALK - 0.1) / 0.5) * (1 - sm5((t - Q.WALK - 3.85) / 0.6)), am = sm5((t - Q.PLANT + 0.55) / 0.7), co = sm5((t - Q.CHG - 1) / 5.5) * 0.75 + 0.25 * sm5((t - Q.HOLE + 0.5) / 0.45), kk = t < Q.BLAST ? 0 : Math.exp(-(t - Q.BLAST) * 1.1) * sm5((t - Q.BLAST) / 0.07),
      en = sm5((t - Q.DRAIN - 0.2) / 1.6), st = sm5((t - Q.SCAN - 0.6) / 1.2), up = upAt(t);
    const W = { stone: (1 - st), stand: (st * (1 - wk) * (1 - am) + en) * (1 - up), up: up, walk: wk * (1 - am), aim: am * (1 - co) * (1 - en) * (1 - kk), coil: am * co * (1 - en) * (1 - kk), kick: am * kk * (1 - en) };
    const o = blend(W), ry = relYaw(t), lag = LAGY(t) - ry, br = sin(t * 1.9) * 0.5 + sin(t * 0.83 + 1) * 0.5, tw = t > Q.CHG ? sm5((t - Q.CHG) / 6.5) * (1 - stp(t, Q.BLAST)) : 0, trem = tw * tw * sin(t * 71) * 0.5;
    const ryc = max(-2.5, min(2.5, ry)); o.sp[1] += ryc * DG * 0.27; o.nk[1] += ryc * DG * 0.3; o.hd[1] += ryc * DG * 0.4; o.pel[1] += ryc * DG * 0.03;
    const hp2 = headPit(t) * (1 - am) * (1 - up); o.nk[0] += hp2 * 0.4; o.hd[0] += hp2 * 0.6; o.hd[2] += ryc * DG * 0.06;
    o.sp[0] += br * 0.7 + trem; o.can[0] += -br * 0.5 + LAGH(t) * 0.6 + trem * 0.6; o.hipH += bobAt(t) + br * 0.004;
    /* munningen klatrer i rekylen mens strålen står */
    const a = t - Q.BLAST; if (a > 0) { const cl = (1 - Math.exp(-a * 1.3)) * (1 - sm5((t - Q.DRAIN - 0.2) / 1.2)); o.can[0] -= 7.5 * cl; o.sp[0] -= 3 * cl; }
    /* skuffen slår inn: et rykk i kanonen og kroppen */
    const dj = X.sq(t, Q.DRIVE, 15, 5.5); o.can[0] += 7 * dj; o.sp[0] += 2.2 * dj; o.can[3] += 30 * sm5((t - Q.DRIVE + 0.5) / 0.38) * (1 - sm5((t - Q.DRIVE) / 0.06));
    /* armene lever: klørne åpner og lukker seg, underarmene puster */
    for (const A of [o.aL, o.aR]) { A[9] += 7 * sin(t * 1.3 + (A === o.aL ? 0 : 1.7)) + 5 * sin(t * 2.9 + (A === o.aL ? 2 : 0.4)); A[6] += 2.5 * br + LAGH(t) * 0.8; A[5] -= abs(lag) * DG * 0.12; }
    const e = { raw: [['FeelerA1', 'y', lag * DG * 0.55], ['FeelerA1', 'z', lag * DG * 0.12]] };
    setBody(S, o, [hp[0], 0, hp[2]], psi, F.map(q => ({ p: q.p, yaw: q.yaw, pitch: q.pitch })), e);
    /* kloa i avtrykket: høyre klo legges i avtrykket av kloa, holdes, og trekkes tilbake når den hører oss */
    const rk = sm5((t - Q.CLAW) / 1.7) * (1 - sm5((t - Q.PING - 0.5) / 1.1)); if (rk > 0.001) { const tp = S.slab.localToWorld(new T.Vector3(0.5, 0.86 + 0.02 * sin(t * 0.9), 0.2 + 0.25 * (1 - sm5((t - Q.CLAW - 0.5) / 1.4)))); G.arm(1, G.toFig([tp.x, tp.y, tp.z]), new T.Vector3(-0.5, -0.8, -0.3), rk); G.rot('RHand', 'x', -18 * rk); }
    { const EYE = S.EYE, MUZ = S.MUZ, EN = S.EYN; S.eyeM = G.pt('Head', 0, EYE[1], EYE[2] + 0.15); S.eyeP = [G.pt('Head', EYE[0], EYE[1], EYE[2]), G.pt('Head', -EYE[0], EYE[1], EYE[2])]; S.eyeN = [G.dir('Head', EN[0], EN[1], EN[2]), G.dir('Head', -EN[0], EN[1], EN[2])]; S.muz = G.pt('FeelerD', 0, MUZ[1], MUZ[2]); S.bdir = G.dir('FeelerD', 0, 0, 1); S.drvP = G.pt('FeelerB', S.DRO[0], S.DRO[1], S.DRO[2]); } S.hipP = [hp[0], o.hipH, hp[2]]; S.F = F; S.psi = psi; };

  /* ---------- Scenen for tiden t: lysene, skjermene, viften, lysbildene, strålen og det verden svarer ---------- */
  const pitAt = a => TH0 + (TH1 - TH0) * (1 - Math.exp(-max(a - THOLD, 0) * TRATE));
  const tbOf = D => { const pt = -Math.atan(MZH / D), fr = (pt - TH0) / (TH1 - TH0); return fr <= 0 ? 0 : fr >= 0.999 ? 9 : THOLD - Math.log(1 - fr) / TRATE; };   /* når fronten på havet når avstanden D (s etter skuddet) */
  const D0 = MZH / Math.tan(-TH0);   /* første treff i havet (m fra skuddplassen) */
  const trk = (D, w) => [HOME[0] + AIMD[0] * D + AIMD[2] * (w || 0), HOME[1] + AIMD[2] * D - AIMD[0] * (w || 0)];
  const setFan = (S, eye, yaw, pit, k, col) => { const LU = S.LU, T = S.T; if (!(k > 0.002)) { S.fan.visible = false; LU.uScnO.value.w = 0; return; }
    const f = [sin(yaw) * cos(pit), sin(pit), cos(yaw) * cos(pit)], a = [cos(yaw), 0, -sin(yaw)], n = [f[1] * a[2] - f[2] * a[1], f[2] * a[0] - f[0] * a[2], f[0] * a[1] - f[1] * a[0]];
    LU.uScn.value.set(n[0], n[1], n[2], -(n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2])); LU.uScnO.value.set(eye[0], eye[1], eye[2], k); LU.uScnF.value.set(f[0], f[1], f[2], cos(S.fanPh)); LU.uScnC.value.set(col[0], col[1], col[2]);
    S.fan.visible = true; S.fan.position.set(eye[0], eye[1], eye[2]); S.fan.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...a), new T.Vector3(...n), new T.Vector3(...f))); S.fan.scale.setScalar(26); S.FN.uFn.value.x = k; S.FN.uFnC.value.set(col[0], col[1], col[2]); };
  const RED = [1, 0.1, 0.06], HACK = [0.25, 1, 0.45], SCORD = [3, 5, 1, 6, 0, 4, 2, 8, 7];   /* rekkefølgen skjermene våkner i */
  const stage = (S, t, ar) => { const LU = S.LU, U = K.U(), TM = S.TM, D = DRV[TM.dk], N = TM.team.length, a = t - Q.BLAST;
    U.uKey.value.set(MOON[0], MOON[1], MOON[2]); U.uGlow.value = 0; if (t >= Q.OUT && t < Q.STAGE && !ar) U.uFog.value.set(260, 1700, 0.75); else U.uFog.value.set(46, 640, 0.9); U.uRimK.value = 0.75;
    const dark = sm5((t - Q.CHG - 0.4) / 6.2) * (1 - stp(t, Q.BLAST)), mk = 1 - 0.62 * dark; { const lx = has('lys') ? 7 : 1; U.uKeyC.value.setRGB(0.5 * mk * lx, 0.62 * mk * lx, 0.86 * mk * lx); U.uShC.value.setRGB(0.042 * mk * lx, 0.056 * mk * lx, 0.086 * mk * lx); }
    const drvOn = stp(t, Q.DRIVE), dc = drvOn ? D.g : RED;
    /* skjermene: terminalen ved steinen lever fra starten; de andre våkner når viften har lest rommet, viser skuffens farge fra valget, og dør én etter én når den tar strømmen */
    let bank = 0; S.scr.forEach((q, i) => { const u = q.u, term = i === S.scr.length - 1;
      if (term) { const on = 1 - sm5((t - Q.WALK - 0.3) / 0.25); u.uS.value.set(on, 0, u.uS.value.z, 0.7); u.uSc.value.set(0.55, 0.95, 0.72); return; }
      const tw = Q.SCAN + 1.5 + 0.17 * SCORD[i], to = Q.WALK + 0.8 + 1.05 * SCORD[i], on = sm5((t - tw) / 0.12) * (1 - sm5((t - to) / 0.1)), wk = t < tw + 0.5 || t > to - 0.5 ? 1 : 0.15;
      u.uS.value.set(ar ? 0.5 : on, drvOn ? 2 : 1, u.uS.value.z, ar ? 0.2 : wk); const c = drvOn ? D.g : HACK; u.uSc.value.set(c[0], c[1], c[2]); bank += ar ? 0.5 : on; });
    const tOn = S.scr[S.scr.length - 1].u.uS.value.x, tp = S.scr[S.scr.length - 1].p, fl = 0.75 + 0.25 * X.noise(t, 3, 7);
    LU.uL0.value.set(tp[0], tp[1], tp[2], 0.42 * tOn * fl); LU.uL0c.value.set(0.55, 0.95, 0.72);
    const bc = drvOn ? D.g : HACK; LU.uL1.value.set(-7.9, 1.35, -2.0, 0.085 * bank * (0.9 + 0.1 * X.noise(t, 5, 5))); LU.uL1c.value.set(bc[0], bc[1], bc[2]);
    /* øyet, skuffen og munningen: ett lite lys som flytter seg fra øyet til skuffen og ut i munningen mens den lader */
    const ch = sm5((t - Q.CHG) / 6.6), cg = t < Q.BLAST ? ch : 0, e0 = S.eyeM, d0 = S.drvP, m0 = S.muz, lp = drvOn ? mix3(d0, m0, sm5((t - Q.CHG) / 5)) : e0;
    const ls = !drvOn ? 0.16 : a < 0 ? 0.42 + 0.9 * ch * ch + 0.5 * X.sq(t, Q.DRIVE, 9, 3) : 0.5 + 4.5 * Math.exp(-a * 5) + (a < BLEN ? 1.2 : 1.2 * Math.exp(-(a - BLEN) * 4));
    LU.uL2.value.set(lp[0], lp[1], lp[2], ls); LU.uL2c.value.set(dc[0], dc[1], dc[2]);
    /* lysbildene: ett på hver plate. De bygges etter tur, og når en farge feier langs rekka, blinker de som er svake for typen idet streken går over dem */
    const tsw = j => Q.SWEEP + j * BEAT, jn = t < Q.SWEEP ? -1 : min(3, floor((t - Q.SWEEP) / BEAT)), hc = drvOn ? D.g : jn >= 0 ? DRV[DKEYS[jn]].g : RED, dim = 1 - 0.55 * dark, gone = a < 0 ? 1 : Math.exp(-a * 2.2); let built = 0, flS = 0;
    const dPad = k => 3.2 + PAD0 + PADD * k, dA = dPad(0) - 0.7, dB = dPad(max(N - 1, 0)) + 0.8;
    S.holo.forEach((h, k) => { const pu = S.pads[k].u; if (!h.m.visible) { pu.uRg.value.x = 0; return; } const tb = Q.HOLO + k * 1.95 / N, bu = c01((t - tb) / 0.5), u = h.u; built += bu; let f = 0;
      for (let j = 0; j < 4; j++) { const w = h.e[j] >= 2 ? (h.e[j] >= 4 ? 1 : 0.72) : 0, x = (t - tsw(j) - 0.5 * (dPad(k) - dA) / (dB - dA)) / 0.3; if (w && x > 0 && x < 1) f = max(f, w * sin(PI * x)); }
      if (drvOn) f = max(f, (h.e[TM.j] >= 2 ? 0.3 : 0) + (h.e[TM.j] >= 2 ? 0.8 : 0.2) * Math.exp(-(t - Q.DRIVE) * 2.5)); flS += f;
      u.uHs.value.z = ar ? 0 : bu * 1.13; u.uHs.value.w = bu < 1 ? 1 : 0.1 + 0.5 * dark; u.uHc.value.set(hc[0], hc[1], hc[2]); u.uFl.value = f; u.uHp.value.y = h.p[1] + 0.14 + 0.025 * sin(t * 1.7 + k);
      u.uHp.value.w = (drvOn && h.e[TM.j] < 1 ? 0.5 : 1) * dim * (0.9 + 0.1 * X.noise(t, 20 + k, 9)); u.uBk.value.x = a >= 0.03 * k ? a - 0.03 * k : -1; u.uBd.value.set(AIMD[0], -0.06, AIMD[2]);
      pu.uRg.value.set(ar ? 0 : (0.25 + 0.75 * bu) * sm5((t - tb + 0.25) / 0.2) * dim * gone + 0.6 * f, 2.2, 0, 0); pu.uRgC.value.set(hc[0], hc[1], hc[2]); });
    const hg = N ? built / N : 0; LU.uL3.value.set(STG[0], 1.1, STG[1], (0.3 * hg * dim + 0.2 * flS) * gone + (a >= 0 ? 0.5 * Math.exp(-a * 3) : 0)); LU.uL3c.value.set(hc[0], hc[1], hc[2]);
    /* viften: først leser den rommet (fra gulvet ved føttene, over linsa og opp); så står streken på plata som bygges; så feier den langs rekka i de fire skuffenes farger */
    { let yw = headYaw(t), pt = 0, k = 0, col = RED; const u0 = (t - Q.SCAN) / 1.7, eye = S.eyeM, ys = PSIA, pd = d => -Math.atan2(eye[1] - 0.1, d);
      if (u0 > 0 && u0 < 1) { pt = mix(-62, 24, u0) * RAD; k = sm5(u0 / 0.08) * (1 - sm5((u0 - 0.9) / 0.1)); }
      else if (t > Q.HOLO - 0.35 && t < Q.SWEEP - 0.1) { yw = ys; pt = pd(dPad(max(0, min(N - 1, (t - Q.HOLO) * N / 1.95))) + 0.45 * sin(t * 9)); k = 0.6 * sm5((t - Q.HOLO + 0.35) / 0.3) * (1 - sm5((t - Q.SWEEP + 0.4) / 0.3)); }
      else if (jn >= 0 && t < Q.DRIVE) { const x = (t - tsw(jn)) / 0.5; yw = ys; pt = pd(mix(dA, dB, c01(x))); k = sm5(x / 0.08) * (1 - sm5((x - 0.9) / 0.14)); col = DRV[DKEYS[jn]].g; }
      setFan(S, eye, yw, pt, ar ? 0 : k, col); S.fanK = k; S.fanC = col; }
    /* skuffens kraft i rommet og under føttene */
    LU.uElm.value.set(TM.j, drvOn ? (0.12 * sm5((t - Q.DRIVE) / 2) + 0.4 * ch + (a > 0 ? 0.35 : 0)) : 0, 0, 0); LU.uElC.value.set(D.g[0], D.g[1], D.g[2]);
    { const L = FF.filter(q => q[0] > Q.DRIVE && q[0] <= t).slice(-4), fu = S.FL.uFt.value; for (let i = 0; i < 4; i++) { const q = L[i]; if (q) { const rc = q[0] <= Q.BLAST ? recoil(t) : 0; fu[i].set(q[2] - AIMD[0] * rc * 0, q[3], t - q[0], q[5] ? 1.3 : 1); } else fu[i].set(0, 0, 0, 0); } }
    /* bregnene: de bøyer seg unna kroppen, og legges flate av trykket fra skuddet */
    S.VG.uPush.value.set(S.hipP[0], S.hipP[2], 1.0, 0.85); S.VG.uShk.value.set(m0[0], m0[2], max(a, 0) * 24, a >= 0 ? 1.5 * Math.exp(-a * 1.1) : 0); S.VG.uWnd.value.w = 0.05 * (1 + X.noise(t, 9, 0.3));
    /* siktet: en tynn rød strek gjennom lysbildene mens den lader */
    const pit = pitAt(a), bd = [AIMD[0] * cos(pit), sin(pit), AIMD[2] * cos(pit)];
    { const k = ar ? 0 : sm5((t - Q.PLANT - 0.9) / 0.8) * (1 - sm5((t - Q.HOLE + 0.1) / 0.2)) * (a < 0 ? 1 : 0), u = S.sight.u; S.sight.m.visible = k > 0.01; if (k > 0.01) { u.uA.value.set(m0[0], m0[1], m0[2]); u.uB.value.set(m0[0] + bd[0] * 70, m0[1] + bd[1] * 70, m0[2] + bd[2] * 70); u.uBk.value.set(0.5 * k * (0.8 + 0.2 * X.noise(t, 31, 6)), 0.028, 0, 0); } }
    /* strålen: hel fra første bilde, og den slukner ved at lyset renner ut */
    { const on = a >= 0 && a < BLEN + 0.4, die = c01((a - BLEN) / 0.36), k = on ? (0.82 + 0.18 * X.noise(t, 41, 13)) : 0, Ds = pit < -0.0015 ? (m0[1] - SEA) / Math.tan(-pit) : 1e9, len = min(Ds / cos(pit), 900), B = [m0[0] + bd[0] * len, m0[1] + bd[1] * len, m0[2] + bd[2] * len];
      S.beam.m.visible = S.beamD.m.visible = on; S.BU.uA.value.set(m0[0], m0[1], m0[2]); S.BU.uB.value.set(B[0], B[1], B[2]); S.BU.uBc.value.set(D.c[0], D.c[1], D.c[2]); S.BU.uBg.value.set(D.g[0], D.g[1], D.g[2]); S.BU.uBd2.value.set(D.d[0] * 0.25, D.d[1] * 0.25, D.d[2] * 0.25);
      const bw = t >= Q.OUT && t < Q.STAGE ? 1.9 : 0.46; S.beam.u.uBk.value.set(k * 1.15, bw, die, 0); S.beamD.u.uBk.value.set(k, bw * 3.2, die, 1);
      LU.uBmA.value.set(m0[0], m0[1], m0[2], on ? 3.1 * (0.95 + 0.05 * X.noise(t, 43, 1.5)) * (1 - die) : 0);   /* lyset fra strålen står jevnt (flimret på 13 Hz ga tre blink per felt på gulvet); bare selve strålen flimrer */ LU.uBmB.value.set(bd[0], bd[1], bd[2], len); LU.uBmC.value.set(D.g[0], D.g[1], D.g[2]); S.bEnd = B; S.Ds = Ds; S.bOn = on ? k * (1 - die) : 0; S.bdirN = bd; }
    /* himmelen: lyn langt ute, og skuffens farge som henger i skyene der strålen gikk */
    { let lt = 0, la = 0; for (const [t0, az, w] of LYN) { const x = t - t0; if (x > 0 && x < 0.7) { const e = x < 0.07 ? x / 0.07 : Math.exp(-(x - 0.07) * 6); if (e * w > lt) { lt = e * w; la = az; } } } S.SKY.uLt.value.set(la, 0, 0, lt * (1 - 0.6 * dark)); S.lyn = lt;
      const az = Math.atan2(AIMD[0], -AIMD[2]); S.SKY.uEs.value.set(az, 0.5, 0.12, a >= 0 ? 0.5 * (1 - Math.exp(-a * 3)) * Math.exp(-max(a - BLEN, 0) * 0.35) : 0); }
    /* havet: lyset under flaten der strålen treffer, og ringbølgen fra første treff */
    { const su = S.sea.material.uniforms, Dn = min(S.Ds, 880), p = trk(Dn); su.uGlo.value.set(p[0], p[1], 30 + Dn * 0.06, S.bOn * 1.1); su.uGloC.value.set(D.g[0], D.g[1], D.g[2]);
      const p0 = trk(D0); su.uRH.value[0].set(p0[0], p0[1], max(a, 0) * 26, a > 0 ? 1.8 * Math.exp(-a * 0.5) : 0); }
    /* det havet svarer (partiklene langs sporet) */
    if (S.ans) { const A = ANS[TM.dk], au = S.ans.material.uniforms, su = S.spk.material.uniforms; au.uC0.value.setRGB(...A.c[0]); au.uC1.value.setRGB(...A.c[1]); au.uC2.value.setRGB(...A.c[2]); au.uG.value = A.g; au.uPx.value = A.px * 2; au.uA.value = A.a;
      su.uC0.value.setRGB(...A.sc[0]); su.uC1.value.setRGB(...A.sc[1]); su.uC2.value.setRGB(...A.sc[2]); su.uA.value = A.sa; { const gu = S.glit.material.uniforms; gu.uC0.value.setRGB(...D.g); gu.uC1.value.setRGB(...D.g); gu.uC2.value.setRGB(...D.c); S.glit.visible = !ar && a < 0.1; S.vent.visible = !ar; } S.ans.visible = S.spk.visible = a >= 0 && !ar; }
    { const on = a >= 0 || ar; S.track.visible = !!on; S.ice.visible = !!on && TM.dk === 'chill'; S.TK.uTk.value.set(ar ? 60 : a, S.bOn, 0, 1); }
    S.dark = dark; S.a = a; S.D = D; S.drvOn = drvOn; S.ch = cg; S.hc = hc; S.hg = hg; S.jn = jn;
    /* figurens egne lys: øyet rolig og rødt hele veien, skuffen i sin farge, ladingen ledd for ledd */
    CURJ = TM.j; CURN = N; const f = S.f; if (!f) return; f.eye(0, 0, 0.62); for (const k in f.mats) if (k !== 'BodyAEnv') f.mats[k].uniforms.uMul.value.setRGB(0.72, 0.72, 0.78); S.FU.uChg.value.set(a < 0 ? c01((t - Q.CHG) / 6.2) : 1, a < 0 ? sm5((t - Q.CHG) / 0.5) : Math.exp(-max(a - BLEN + 0.2, 0) * 2.5), 0, 0); S.FU.uChgC.value.set(D.g[0], D.g[1], D.g[2]);
    setDrive(S, drvOn ? TM.dk : 'blank'); { const m = f.mats.BodyC1; if (m) m.uniforms.uEmis.value = drvOn ? 0.75 : 0.15; } };
  let CURJ = 1, CURN = 6, LASTDK = null;   /* skuffen og laget i filmen som går (til lydene), og skuffen sist film viste (til arenaen) */
  const LYN = [[2.5, -0.5, 0.8], [7.3, 0.35, 0.5], [19.4, -0.2, 0.7], [27.7, 0.5, 0.45], [33.6, -0.65, 0.6]];   /* [tid, retning, styrke] */
  /* det havet svarer, per skuff: skyene (størrelse, styrke, tyngde: minus = stiger, og fargene fra fødsel til død) og gnistene oppå (lys) */
  const ANS = { burn: { px: 330, a: 0.78, g: -2.4, c: [[1.0, 0.56, 0.26], [0.46, 0.4, 0.4], [0.2, 0.2, 0.23]], sc: [[1.0, 0.8, 0.4], [1.0, 0.4, 0.08], [0.5, 0.08, 0.02]], sa: 0.9 },
    chill: { px: 170, a: 0.5, g: 1.6, c: [[0.8, 0.92, 1.0], [0.5, 0.66, 0.82], [0.24, 0.32, 0.42]], sc: [[0.9, 0.97, 1.0], [0.6, 0.82, 1.0], [0.3, 0.5, 0.8]], sa: 0.7 },
    douse: { px: 300, a: 0.72, g: 8.5, c: [[0.78, 0.86, 0.94], [0.46, 0.58, 0.72], [0.2, 0.28, 0.38]], sc: [[0.85, 0.93, 1.0], [0.5, 0.7, 1.0], [0.2, 0.36, 0.7]], sa: 0.55 },
    shock: { px: 230, a: 0.5, g: 0.4, c: [[0.9, 0.86, 0.6], [0.44, 0.44, 0.42], [0.2, 0.21, 0.24]], sc: [[1.0, 1.0, 0.85], [1.0, 0.85, 0.2], [0.6, 0.4, 0.05]], sa: 1.0 } };

  const mkTrack = (T, S) => { const N = 150, P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = D0 - 30 + (930 - D0) * Math.pow(i / N, 1.5); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I);
    S.TK = { uTk: K.uv(new T.Vector4(-1, 0, 0, 1)), uTr: K.uv(new T.Vector4(HOME[0], HOME[1], AIMD[0], AIMD[2])), uElm: S.LU.uElm, uElC: S.LU.uElC }; S.track = new T.Mesh(g, K.shader(TKV, TKF, S.TK, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.track.frustumCulled = false; S.track.renderOrder = 2; S.track.visible = false; S.scene.add(S.track);
    const kile = new T.LatheGeometry([[0.001, 0], [1, 0], [0.86, 0.5], [0.42, 0.87], [0.001, 1]].map(q => new T.Vector2(q[0], q[1])), 5), n = 190, A = new Float32Array(n * 4), B2 = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const D = D0 - 14 + (900 - D0) * Math.pow(rnd(i, 151), 1.35), sd = rnd(i, 152) > 0.5 ? 1 : -1, w = sd * (1.5 + (5 + D * 0.016) * rnd(i, 153)), p = trk(D, w), h = (5 + 16 * rnd(i, 154) * rnd(i, 155)) * (1 + D * 0.0022) * (abs(w) < 4 ? 1.25 : 0.8), tl = 0.25 + 0.35 * rnd(i, 156);
      A.set([p[0], p[1], h, rnd(i, 157)], i * 4); B2.set([AIMD[0] * tl + AIMD[2] * sd * 0.22, AIMD[2] * tl - AIMD[0] * sd * 0.22, D, rnd(i, 158) * TAU], i * 4); }
    S.ice = new T.Mesh(inst(T, kile, n, { aP: [A, 4], aD: [B2, 4] }), K.shader(ISV, ISF, { uTk: S.TK.uTk, uElC: S.LU.uElC }, { side: T.DoubleSide })); S.ice.frustumCulled = false; S.ice.visible = false; S.scene.add(S.ice); };
  const MZ0 = [HOME[0] + AIMD[0] * 1.18, 1.51, HOME[1] + AIMD[2] * 1.18];   /* munningen i skuddstillingen (målt) */
  const mkAns = (T, S) => { mkTrack(T, S);
    S.glit = K.pts(90, i => { const a = rnd(i, 191) * TAU, e = (rnd(i, 192) - 0.35) * 1.6, r = 1.0 + 2.2 * rnd(i, 193), l = 0.45 + 0.6 * rnd(i, 194), o = [cos(a) * cos(e) * r - AIMD[0] * 0.6 * r, sin(e) * r * 0.7, sin(a) * cos(e) * r - AIMD[2] * 0.6 * r]; return { p: [MZ0[0] + o[0], max(0.1, MZ0[1] + o[1]), MZ0[2] + o[2]], v: [-o[0] / l, -o[1] / l, -o[2] / l], s: rnd(i, 195), b: 1.75 * rnd(i, 196), l, z: 0.05 + 0.06 * rnd(i, 197) }; },
      { t0: Q.BLAST - 1.9, add: 1, a: 0.9, px: 170, sz0: 0.5, sz1: 1.2, fade: 0.95, min: 1.5 }); S.glit.renderOrder = 9; S.scene.add(S.glit);
    S.vent = K.pts(40, i => { const a = rnd(i, 201) * TAU; return { p: [HOME2[0] + 0.25 * cos(a), 2.2 + 0.5 * rnd(i, 202), HOME2[1] + 0.25 * sin(a)], v: [0.5 * cos(a), 1.6 + 2.2 * rnd(i, 203), 0.5 * sin(a)], s: rnd(i, 204), b: 0.9 * rnd(i, 205) * rnd(i, 206), l: 1.4 + 1.2 * rnd(i, 207), z: 0.5 + 0.6 * rnd(i, 208) }; },
      { t0: UPT + 0.3, drag: 1.4, a: 0.4, px: 180, sz0: 0.4, sz1: 2.0, fade: 0.3, shade: 1, c: ['#9fb4cc', '#5a6a80', '#2a3442'] }); S.vent.renderOrder = 5; S.scene.add(S.vent); const n = 240; S.ans = K.pts(n, i => { const first = i < 70, D = first ? D0 + 14 * (rnd(i, 149) - 0.5) : D0 * Math.pow(4.5, (i - 70) / (n - 70)), p = trk(D, (rnd(i, 141) - 0.5) * (first ? 16 : 6 + D * 0.02)), s = D / 200; return { p: [p[0], SEA + 0.5, p[1]], v: [(rnd(i, 142) - 0.5) * (first ? 16 : 6 * s), (first ? 10 + 26 * rnd(i, 143) : (7 + 14 * rnd(i, 143)) * Math.sqrt(s)), (rnd(i, 144) - 0.5) * (first ? 16 : 6 * s)], s: rnd(i, 145), b: first ? 0.02 + 0.5 * rnd(i, 146) * rnd(i, 150) : tbOf(D) + 0.05 * rnd(i, 146), l: 4.5 + 3.5 * rnd(i, 147), z: first ? 7 + 9 * rnd(i, 148) : (5 + 6 * rnd(i, 148)) * s }; },
      { t0: Q.BLAST, drag: 1.5, a: 0.62, px: 180, sz0: 0.45, sz1: 2.2, fade: 0.35, shade: 1 }); S.ans.renderOrder = 5; S.ans.visible = false; S.scene.add(S.ans);
    const m = 300; S.spk = K.pts(m, i => { const D = D0 * Math.pow(4.5, Math.pow(rnd(i, 161), 0.8)), p = trk(D, (rnd(i, 162) - 0.5) * (6 + D * 0.02)), s2 = Math.sqrt(D / 200); return { p: [p[0], SEA + 0.6, p[1]], v: [(rnd(i, 163) - 0.5) * 22 * s2, (9 + 30 * rnd(i, 164)) * s2, (rnd(i, 165) - 0.5) * 22 * s2], s: rnd(i, 166), b: tbOf(D) + 0.5 * rnd(i, 167) * rnd(i, 168), l: 1.3 + 1.8 * rnd(i, 169), z: (0.5 + 0.9 * rnd(i, 170)) * s2 * s2 }; },
      { t0: Q.BLAST, add: 1, g: 11, drag: 0.8, a: 0.9, px: 170, sz0: 1, sz1: 0.4, fade: 0.5, min: 1.5 }); S.spk.renderOrder = 6; S.spk.visible = false; S.scene.add(S.spk); };

  /* ---------- Posearket: G3D.alt[649] = 'pose'. Tiden velger vinkelen: t = 0, 1, 2 … dreier kameraet 45° om gangen. window.GNP gir holdningen. ---------- */
  const poseStill = (S, t) => { const W = dbg().GNP || {}, o = Object.assign(blend(W.W || { stand: 1 }), W.o || {}), psi = W.psi || 0, hw = W.hw || [0, 0, 30], c = cos(psi), s = sin(psi), wd = W.wd == null ? 0.2 : W.wd, fb = W.fb || [-0.09, 0.11];
      const ft = (sd, k) => ({ p: [hw[0] + sd * wd * c + fb[k] * s, 0, hw[2] - sd * wd * s + fb[k] * c], yaw: psi + sd * (W.toe == null ? 12 : W.toe) * RAD, out: W.out });
      setBody(S, o, hw, psi, W.F || [ft(1, 0), ft(-1, 1)], W.e); setDrive(S, W.drv || 'blank'); S.f.eye(0, 0, W.eye == null ? 0.62 : W.eye); for (const k in S.f.mats) if (k !== 'BodyAEnv') S.f.mats[k].uniforms.uMul.value.setRGB(1, 1, 1); S.FU.uChg.value.set(0, 0, 0, 0);
      const U = K.U(), LU = S.LU; U.uKeyC.value.setRGB(1.0, 0.98, 0.95); U.uShC.value.setRGB(0.42, 0.4, 0.5); U.uKey.value.set(0.35, 0.75, 0.55).normalize(); U.uFog.value.set(60, 300, 0); U.uGlow.value = 0; U.uRimK.value = 0.4;
      for (const k of ['uL0', 'uL1', 'uL2', 'uL3', 'uBmA', 'uScnO']) LU[k].value.w = 0; S.fan.visible = S.beam.m.visible = S.beamD.m.visible = S.sight.m.visible = false; for (const h of S.holo) h.m.visible = false; S.veg.visible = S.conc.visible = false; };
  const ENV = { rim: '#8fb0dc', glow: '#000000', fog: '#0b1320', glowH: 1, ink: '#05040a' };
  const CAM = (S, c, t, rig, seed) => { const q = c.slice(0, 6); if (rig) X.liv(q, t, { fov: c[6], rig, seed: seed || 1 }); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], c[6]); S.sky.position.set(q[0], q[1], q[2]); S.fov = c[6]; S.camP = q; };
  const lerpC = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const SHOTS = [
    /* 1: laboratoriet, sett lavt fra bregnene ved inngangen. Den står langt inne med ryggen til. */
    [0, (S, u, tau, t) => CAM(S, lerpC([4.9, 0.6, 9.0, 1.8, 1.55, -7, 38], [4.75, 0.6, 8.5, 1.8, 1.55, -7, 38], sm5(tau / 5)), t, 'stativ', 1)],
    /* 2: ovenfra og bak skulderen: steinen med avtrykket, og kloa som legges i det */
    [4.4, (S, u, tau, t) => CAM(S, lerpC([7.5, 2.62, -0.75, 6.0, 1.2, -4.35, 40], [7.32, 2.5, -1.1, 6.05, 1.2, -4.35, 40], sm5(tau / 7)), t, 'stativ', 2)],
    /* 3: hodet dreier mot oss, og øyet holdes */
    [Q.BASS - 0.12, (S, u, tau, t) => CAM(S, lerpC([3.95, 1.32, 0.2, 6.12, 1.7, -2.42, 27], [4.2, 1.36, -0.1, 6.12, 1.72, -2.42, 25], sm5(tau / 2.8)), t, 'stativ', 3)],
    /* 4: viften leser rommet og går over linsa; skjermene våkner */
    [Q.SCAN, (S, u, tau, t) => CAM(S, [2.0, 0.5, 7.0, 4.6, 1.3, -4.4, 38], t, 'stativ', 4)],
    /* 5: fra siden, på skinner: kameraet følger streken nedover rekka mens lysbildene av laget ditt bygges ett etter ett */
    [Q.HOLO - 0.25, (S, u, tau, t) => CAM(S, SIDE(mix(2.0, 7.5, sm5((tau - 0.15) / 2.1)), 6.2, 1.15, 1.0, 44), t, 'kran', 5)],
    /* 6: hele rekka: de fire fargene feier over dem, og de som er svake, blinker */
    [Q.SWEEP - 0.12, (S, u, tau, t) => CAM(S, SIDE(7.6, 6.4, 1.1, 0.95, 42), t, 'stativ', 6)],
    /* 7: skuffen slår inn */
    [Q.DRIVE - 0.45, (S, u, tau, t) => { const d = S.drvP, h = hdg(S.psi), l = lft(S.psi); CAM(S, [d[0] - h[0] * 1.55 + l[0] * 0.6, d[1] + 0.5, d[2] - h[1] * 1.55 + l[1] * 0.6, d[0] + h[0] * 0.5, d[1] - 0.16, d[2] + h[1] * 0.5, 32], t, 'stativ', 7); }],
    /* 8: gangen til skuddplassen, fra siden: den går mot rekka */
    [Q.WALK, (S, u, tau, t) => CAM(S, SIDE(2.6, 6.6, 0.72, 0.95, 40), t, 'stativ', 8)],
    /* 9: den planter beina og lader: lavt forfra, sakte inn */
    [Q.PLANT - 0.5, (S, u, tau, t) => { const c = SIDE(6.9, 1.9, 0.42, 1.2, 38), k = sm5(tau / 6.4); CAM(S, [c[0] - AIMD[0] * 0.55 * k, c[1] + 0.05 * k, c[2] - AIMD[2] * 0.55 * k, HOME[0] + AIMD[0] * 0.3, 1.18, HOME[1] + AIMD[2] * 0.3, 38], t, 'stativ', 9); }],
    /* 10: fra siden: siktet gjennom lysbildene, hullet i lyden og skuddet. Kameraet står. */
    [Q.BLAST - 2.85, (S, u, tau, t) => CAM(S, SIDE(6.0, 8.8, 1.2, 1.05, 48), t, 'stativ', 10)],
    /* 11: utenfra: strålen over havet, og havet som svarer langs hele linja */
    [Q.OUT, (S, u, tau, t) => { const c = trk(345, 30), g = trk(120, -14); CAM(S, [c[0], SEA + 4.5, c[1], g[0], SEA + 13, g[1], 50], t, 'heli', 11); }],
    /* 12: platene: bitene av lysbildene daler ned, og havet bak har arret */
    [Q.STAGE, (S, u, tau, t) => { const c = SIDE(4.0, 0.75, 1.05, 0.6, 42), g = padAt(9); CAM(S, [c[0], c[1], c[2], g[0], 0.55, g[1], 42], t, 'stativ', 12); }],
    /* 13: kampens kamera: den retter seg opp og snur hodet mot oss. Navnet. */
    [Q.TURN, (S, u, tau, t) => CAM(S, camB(), t, 'stativ', 13)]];
  let CB = null; const camB = () => { if (CB) return CB; const tg = CAMB.slice(3, 6); for (let i = 0; i < 14; i++) { K.cam(CAMB[0], CAMB[1], CAMB[2], tg[0], tg[1], tg[2], CAMB[6]); const q = K.proj(HOME2[0], 0, HOME2[1]); tg[0] -= (FOE[0] - q.x) * 0.02; tg[1] += (FOE[1] - q.y) * 0.02; } return (CB = CAMB.slice(0, 3).concat(tg, [CAMB[6]])); };
  /* kameraet fra siden: sc = hvor langt langs siktet fra steinen (G0), dist = hvor langt ut i rommet */
  function SIDE(sc, dist, h, ty, fov) { const c = [G0[0] + AIMD[0] * sc, G0[1] + AIMD[2] * sc]; return [c[0] + VPER[0] * dist, h, c[1] + VPER[1] * dist, c[0], ty, c[1], fov]; }

  G3D.def('c3:649', { len: Q.LEN, hold: 1, R: UPT + 0.45, at: -PRE, mus: { get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, models: ['genesect'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); mkAns(T, S); return S; },
    act(S, t, o) { S.o = o; if (has('pose')) return poseStill(S, t); LASTDK = setTeam(S, o).dk; S.veg.visible = S.conc.visible = true; setGn(S, t); stage(S, t, 0); },
    shots: [[0, (S, u, tau, t) => { if (has('pose')) { const W = dbg().GNP || {}, az = (W.az == null ? 35 : W.az) * RAD + floor(t + 1e-6) * PI / 4, d = W.d || 4.6, h = W.h == null ? 0.9 : W.h; CAM(S, [sin(az) * d, h, 30 + cos(az) * d, 0, W.ty == null ? 0.95 : W.ty, 30, W.fov || 34]); S.post.vig = 0; return; }
      { const GC = dbg().GNC; if (GC) { const h = S.hipP; S.shotN = -1; CAM(S, [h[0] + GC[0], GC[1], h[2] + GC[2], h[0], GC[3] == null ? 0.9 : GC[3], h[2], GC[4] || 30]); S.post.vig = 0; return; } }   /* feilsøking: window.GNC = [dx, y, dz, siktets høyde, synsvinkel] følger hoftene */
      let si = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0] - 1e-6) si = i; S.shotN = si; SHOTS[si][1](S, 0, t - SHOTS[si][0], t); S.post.vig = 0.5; }]] });

  const LINE = 'It slept in stone for 300 million years.', CPS = 22, LT0 = 0.9, LOUT = 4.5;
  /* ---------- Lydene: lydsengen (stedets lyder: havet, vinden, dryppene, torden langt ute, ladingen, skuddet og sub under) ligger i pakken (work/raids3d/genesect/lyd/bed.py)
     og følger filmens klokke. Oppå den, og alene uten den, går plassholderne av pakkens egne lyder og korte toner (CUES). Det havet svarer, følger skuffen. ---------- */
  const BED = 'sfx/natur/genesect_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.gntekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 880 : 784, i / CPS, 0.042, 0.06, 'square'); } } return []; };
  X.snd.gnping = () => { if (hasT()) for (let i = 0; i < 3; i++) tone(1568, i * BEAT, 0.05, 0.03, 'sine'); return []; };   /* sensoren har hørt oss: tre lyse pip i takt med opptakten */
  X.snd.gnskann = () => { pks('Lock On', 0.22, { rate: 0.7, len: 1.5, fade: 0.8 }); if (hasT()) tone(220, 0, 1.5, 0.04, 'sawtooth', 660); return [15]; };
  X.snd.gnholo = k => { if ((k || 0) < CURN && hasT()) tone(660 + 110 * (k || 0), 0, 0.09, 0.05, 'square'); return [8]; };
  X.snd.gnfarge = j => { if (hasT()) tone([392, 523, 440, 587][j || 0], 0, 0.3, 0.05, 'triangle'); return [10]; };
  X.snd.gnskuff = b => { pks('Shift Gear', 0.5, { rate: 0.8, len: 1.2, fade: 0.6 }); if (!b) { pks('Metal Sound', 0.2, { rate: 0.6, len: 0.6, fade: 0.4 }); if (hasT()) tone(55, 0, 0.7, 0.2, 'sine', 36); } return [60, 30, 40]; };
  X.snd.gnsteg = () => { if (hasT()) { tone(70, 0, 0.16, 0.12, 'sine', 48); tone(2100, 0, 0.03, 0.02, 'square'); } return [18]; };
  X.snd.gnplant = () => { pks('Metal Claw', 0.3, { rate: 0.6, len: 0.8, fade: 0.5 }); if (hasT()) tone(48, 0, 0.9, 0.24, 'sine', 30); return [70]; };
  X.snd.gnlad = () => { pks('Charge Beam', 0.35, { rate: 0.6, len: 5, fade: 3 }); return []; };
  X.snd.gnskudd = b => { pks('Techno Blast', b ? 0.6 : 0.9, { len: 3, fade: 1.5 }); if (!b && hasT()) tone(40, 0, 2.6, 0.3, 'sine', 26); return [300, 60, 200, 60, 200]; };
  /* det havet svarer: Jazz sine egne naturlyder, én fil per skuff (work/raids3d/genesect/lyd/svar.py); uten dem går angrepslyden som plassholder */
  const SVV = { burn: 1.25, chill: 2.0, douse: 0.56, shock: 1.0 };
  X.snd.gnsvar = () => { const k = DKEYS[CURJ] || 'chill'; if (iPakken('sfx/natur/genesect_svar_' + k + '.mp3')) pks('Genesect ' + k[0].toUpperCase() + k.slice(1), SVV[k], { len: 6.5, fade: 1.5 }); else pks(['Fire Blast', 'Blizzard', 'Hydro Pump', 'Thunder'][CURJ] || 'Blizzard', 0.6, { rate: 0.7, len: 3.5, fade: 2.2 }); return [120, 40, 120]; };
  X.sfx.push('Genesect Burn', 'Genesect Chill', 'Genesect Douse', 'Genesect Shock');
  X.sfx.push('Lock On', 'Shift Gear', 'Metal Sound', 'Metal Claw', 'Charge Beam', 'Techno Blast', 'Fire Blast', 'Blizzard', 'Hydro Pump', 'Thunder');
  const CUE0 = [[LT0, 'gntekst'], [Q.PING, 'gnping']].concat([0, 1, 2, 3, 4, 5].map(k => [Q.HOLO + k * 0.325, 'gnholo', k]), [0, 1, 2, 3].map(j => [Q.SWEEP + j * BEAT, 'gnfarge', j]), [[Q.BLAST + 0.55, 'gnsvar'], [UPT + 0.45, 'cry']]);
  const CUES = CUE0.concat([[Q.SCAN, 'gnskann'], [Q.DRIVE, 'gnskuff'], [Q.PLANT, 'gnplant'], [Q.CHG, 'gnlad'], [Q.BLAST, 'gnskudd']], FF.filter(q => q[0] > Q.WALK && q[0] < Q.PLANT).map(q => [q[0], 'gnsteg']));
  const CUEB = CUE0.concat([[Q.DRIVE, 'gnskuff', 1], [Q.BLAST, 'gnskudd', 1]]);   /* med sengen: den har støtene, stegene, ladingen og skuddet selv */

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, teksten og navnet ---------- */
  const SKIN = { bg: '#0a0710', top: '#b48cff', bot: '#3a2260', cap: '#d8c4ff', grad: ['#f6f0ff', '#c4a4f6', '#7a54c8'], lv: '#ece2ff', ink: [8, 5, 14] };
  const css = c => `rgb(${Math.round(255 * c01(c[0]))},${Math.round(255 * c01(c[1]))},${Math.round(255 * c01(c[2]))})`;
  X.reg('c3:649', { spid: 649, skin: SKIN, get cues() { return iPakken(BED) ? CUEB : CUES; }, roar: () => 1e9,
    look(S, t, P, q) { P.bloom = 0.34; P.bloomT = 0.5; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.7; P.vigc = '#010206'; P.grain = 0.03; P.grade = { tint: '#dfe8ff', sat: 1.02, con: 1.02, lift: '#020308', exp: 1 }; },
    over: (x, t, o) => { if (has('pose')) return false; const TM = teamOf(o), D = DRV[TM.dk], f = C.fontN(), N = TM.team.length; x.textBaseline = 'alphabetic';
      const put = (str, px, y, sz, col, n, al) => { x.font = `${f[1]}${sz}px ${f[0]}`; x.textAlign = 'left'; x.fillStyle = col; const s2 = n == null ? str : str.slice(0, max(0, n)), w = x.measureText(str).width; x.fillText(s2, Math.round(al ? px - w / 2 : px), y); };
      /* forspillet: én linje */
      { const a = t - LT0; if (a >= 0 && t < LOUT + 0.4) { const n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 < n) { x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2); x.textAlign = 'left'; x.fillStyle = '#cfd8e6'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } } } }
      /* skanningen: laget telles, og hver type får sitt tall idet fargen har feid over rekka */
      if (t >= Q.HOLO && t < Q.DRIVE) { const hd = `> SCANNING PARTY... ${min(N, max(0, floor((t - Q.HOLO) * N / 1.95) + 1))}`; if (t < Q.SWEEP) put(hd, 36, 178, 8, '#ff7a66', floor((t - Q.HOLO) * 30) + 1, 0);
        else for (let j = 0; j < 4; j++) { const a = t - (Q.SWEEP + j * BEAT) - 0.42; if (a < 0) continue; const Dj = DRV[DKEYS[j]]; put(`${Dj.tn.toUpperCase()} ${TM.cnt[j]}/${N}`, j % 2 ? 132 : 36, j < 2 ? 168 : 179, 8, a < 0.08 ? '#ffffff' : Dj.hex, null, 0); } }
      /* dommen: skuffen og hvorfor */
      { const a = t - Q.DRIVE; if (a >= 0 && a < 3.5) { put(D.nm, 128, 164, 16, a < 0.1 ? '#ffffff' : D.hex, null, 1); const w = TM.why; x.font = `${f[1]}8px ${f[0]}`; const ww = x.measureText(w).width; put(w, Math.round(128 - ww / 2), 178, 8, '#e6ecf6', floor((a - 0.25) * 40), 0); } }
      return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Genesect', skin: SKIN })); },
    fx(S, t, P, q) { if (has('pose')) return; const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 40) * RAD / 2);
      /* glitchen, alltid med en årsak vi ser: viften som går over linsa (den leser oss), og lysbildene som rives av strålen. Bare i filmens bilde. */
      { const LU = S.LU, n = LU.uScn.value, o = LU.uScnO.value, sd = n.x * cp.x + n.y * cp.y + n.z * cp.z + n.w, g = o.w > 0.05 ? max(0, 1 - abs(sd) / 0.22) * min(1, o.w * 1.5) : 0, b = S.a >= 0 && S.a < 0.26 && S.shotN === 9 ? 1 - S.a / 0.26 : 0, k = max(g, b);
        /* blokkene forskyves bare i to bilder ved skuddet (blinkgrensen per felt); fargesplitten og linjene toner ut jevnt etterpå, og lysbildene som rives, bærer resten */
        if (k > 0.01) { P.rgb = 3.5 * k; P.gl = b > g ? (S.a < 0.067 ? 0.4 : 0) : 0.5 * k; P.scan = 0.25 * k; } if (g > 0.01) { P.fl = max(P.fl || 0, 0.07 * g); P.fc = '#ff2a18'; } }
      const glow = (p, r, col, a) => { const s = K.proj(p[0], p[1], p[2]); if (s.z >= 1) return; const d = max(0.5, Math.hypot(cp.x - p[0], cp.y - p[1], cp.z - p[2])), px = 384 * zf / d; C.blob(s.x, s.y, max(1.5, r * px), col, a, 1); };
      /* øynene: et rolig rødt lys på størrelse med øyet selv */
      if (S.eyeP) S.eyeP.forEach((e, i) => { const n = S.eyeN[i], d = Math.hypot(cp.x - e[0], cp.y - e[1], cp.z - e[2]) || 1, fc = sm5((((cp.x - e[0]) * n[0] + (cp.y - e[1]) * n[1] + (cp.z - e[2]) * n[2]) / d - 0.12) / 0.3); if (fc > 0.01) { glow(e, 0.09, '#ff5a3a', 0.45 * fc); glow(e, 0.3, '#ff2a14', 0.14 * fc); } });
      if (S.drvOn && S.a < BLEN + 1) { const c = css(S.D.g); glow(S.drvP, 0.12, c, 0.55); glow(S.drvP, 0.5, c, 0.14); }
      if (S.shotN === 10 && S.bOn > 0) { glow(S.muz, 5, css(S.D.g), 0.5 * S.bOn); glow(S.muz, 16, css(S.D.g), 0.16 * S.bOn); }
      if (S.TM.dk === 'shock' && S.a >= THOLD && S.a < BLEN + 1.5) { const a = S.a, per = 0.38, n = floor(a / per), u = (a / per) % 1, en = sin(PI * Math.pow(u, 0.6)) * (a < BLEN ? 1 : Math.exp(-(a - BLEN) * 2)), Df = min(S.Ds || 900, 880), m = S.muz, bd = S.bdirN;
        for (let k = 0; k < 4; k++) { const Dk = D0 + (Df - D0) * (0.25 + 0.75 * rnd(n * 5 + k, 181)), w = (rnd(n * 5 + k, 182) - 0.5) * (10 + Dk * 0.03), g2 = trk(Dk, w), top = a < BLEN && k < 3 ? [m[0] + bd[0] * Dk * 0.985, m[1] + bd[1] * Dk * 0.985, m[2] + bd[2] * Dk * 0.985] : [g2[0] + (rnd(n + k, 183) - 0.5) * 60, SEA + 1, g2[1] + (rnd(n + k, 184) - 0.5) * 60];
          const A = K.proj(top[0], top[1], top[2]), B = K.proj(g2[0], SEA + 0.5, g2[1]); if (A.z < 1 && B.z < 1) C.bolt(A.x, A.y, B.x, B.y, { seed: n * 13 + k * 7, w: 1.4, col: '#ffe37a', core: '#fffbe0', jag: 0.3, depth: 5, br: 2, a: 0.9 * en }); } }
      if (S.ch > 0 || (S.a >= 0 && S.a < BLEN + 0.4)) { const c = css(S.D.g), k = S.a >= 0 ? S.bOn : S.ch * S.ch; glow(S.muz, 0.1 + 0.16 * k, css(S.D.c), 0.85 * k); glow(S.muz, 0.5 + 0.9 * k, c, 0.3 * k); } } });
  try { CINE.FILM['c3:649'].sps = DEMO.map(q => q[0]); } catch (_) {}

  /* ---------- Arenaen i kampen ('c3:649a'): rommet slik filmen sluttet. Natt, månelys gjennom den raste veggen, skjermene i skuffens farge, platene mørke, og havet bak med
     arret etter skuddet (isveien blir stående; de andre skuffene har lagt sitt på gulvet og bregnene). Genesect er Gen 5-bildet lyst av stedet, med åpent hav bak.
     Når stedet slår til, feier viften over gulvet i skuffens farge. I raseriet flimrer skjermene, og lynet langt ute kommer oftere. ---------- */
  const drvNow = () => { try { const d = typeof BT !== 'undefined' && BT.B && BT.B.foe && BT.B.foe[0] && BT.B.foe[0].src ? BT.B.foe[0].src.drive : null, k = d != null ? DKEYS.find(q => DRV[q].ty === d) : null; if (k) return k; } catch (_) {} for (const k of DKEYS) if (has(k)) return k; return LASTDK || 'chill'; };
  if (typeof ARENA !== 'undefined') ARENA.def(649, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.6, '#0a1422'); gr.addColorStop(0.86, '#182a40'); gr.addColorStop(1, '#070b12'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(190,206,240,${(0.15 + 0.4 * rnd(i, 5)).toFixed(2)})`; g.fillRect(floor(512 * rnd(i, 1)), floor(130 * rnd(i, 2)), 1, 1); }
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#141a24'); gf.addColorStop(1, '#0a0d14'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Lock On']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(649, { home: [HOME2[0], 0, HOME2[1]], foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: CAMB[6], cp: CAMB.slice(0, 3), kq: 0.02, tg: CAMB.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T, noLamp: 1 }; place(T, S); mkAns(T, S); return S; },   /* gs1: uten lampa i kampen */
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, dk = drvNow(), j = DIX[dk], D = DRV[dk];
      S.TM = { team: [], dk, j, why: '', cnt: [0, 0, 0, 0], key: 'a|' + dk }; for (const h of S.holo) h.m.visible = false; const hp = [HOME2[0], 1.5, HOME2[1]]; S.eyeM = S.drvP = S.muz = hp; S.hipP = [HOME2[0], 1, HOME2[1]];
      stage(S, Q.LEN + 6 + (t % 600), 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
      /* skjermene puster i skuffens farge, og flimrer i raseriet */
      const pu = 0.5 + 0.5 * sin(TAU * t / 5.2), LU = S.LU; S.scr.forEach((q, i) => { if (i === S.scr.length - 1) { q.u.uS.value.x = 0; return; } q.u.uS.value.set(0.4 + 0.15 * pu + 0.3 * rg, 2, q.u.uS.value.z, 0.15 + 0.6 * rg); });
      LU.uL0.value.w = 0; LU.uL1.value.w = 0.3 + 0.1 * pu + 0.3 * rg; LU.uL2.value.set(hp[0], hp[1] + 0.3, hp[2], 0.5 + 0.15 * pu + 0.4 * rg); LU.uL2c.value.set(D.g[0], D.g[1], D.g[2]); LU.uL3.value.w = 0;
      /* stedet slår til: viften feier over gulvet mot din Pokémon */
      if (fa >= 0 && fa < 1.4 && S.meG) { const u = fa / 1.4, yw = Math.atan2(S.meG[0] - hp[0], S.meG[2] - hp[2]); setFan(S, hp, yw, mix(-70, 4, u) * RAD, sm5(u / 0.1) * (1 - sm5((u - 0.85) / 0.15)), D.g); } else setFan(S, hp, 0, 0, 0, RED);
      { let lt = 0; const per = mix(9, 3.4, rg), n = floor(t / per), x = t - n * per - per * 0.3 * rnd(n, 7); if (x > 0 && x < 0.7) lt = (x < 0.07 ? x / 0.07 : Math.exp(-(x - 0.07) * 6)) * (0.5 + 0.4 * rnd(n, 8)); S.SKY.uLt.value.set(-0.6 + 1.2 * rnd(n, 9), 0, 0, lt); S.lyn = lt; }
      S.rg = rg; S.pu = pu; S.zap = fa >= 0 && fa < 1.4 ? sin(PI * fa / 1.4) : 0; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, pu = S3.pu || 0, zap = S3.zap || 0, D = DRV[S3.TM ? S3.TM.dk : 'chill'];
      C.lightSet({ amb: C.blend('#56688c', '#6a78a0', rg), sat: 0.98, lift: '#04060c', lights: [{ col: D.hex, a: 0.1 + 0.06 * pu + 0.16 * rg + 0.2 * zap, h: 0.5 }, { col: '#9fb8e6', a: 0.1, h: 0.3 }], rim: [{ col: '#a8c4f0', dx: ASJ ? 0.45 : -0.45, dy: ASJ ? 1 : -1, a: 0.7 }, { col: D.hex, dx: ASJ ? -0.6 : 0.6, dy: ASJ ? 0.3 : -0.3, a: 0.25 + 0.3 * rg + 0.4 * zap }],
        me: { amb: '#7486a8', sat: 0.98, lights: [{ col: D.hex, a: 0.1 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#a8c4f0', dx: ASJ ? 0.4 : -0.4, dy: ASJ ? 1 : -1, a: 0.55 }] } });   /* asj (ka1): kantlyset fra månen bak ham oppe til venstre (MOON, gjennom den raste veggen). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.foe[0], As.foe[1] + 2, 52 * As.fk, { a: 0.55, col: '#02030a', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03050b', sy: 0.2 });
      P.bloom = 0.3 + 0.15 * zap; P.bloomT = 0.5; P.vig = 0.32 + 0.08 * rg; P.vigc = '#010206'; P.grain = 0.03; P.grade = { tint: '#dfe8ff', sat: 1.02, con: 1.02, lift: '#020308', exp: 1 }; } });
})();
