'use strict';
/* Fokusdex – Kyurem i 3D (steg 4.11, bygget av Fable 8.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(646).
   'c3:646'  introen «Varmen». Natt i Giant Chasm. Et bål er det eneste lyset, og en trener står ved det. Kyurem er det tomme skallet som fryser alt han rører,
             og han kommer for varmen: flammen legger seg mot mørket, kulda går foran ham som en front, øynene fanger bållyset høyt over trærne, tre steg i mørket,
             og foten lander i lyset. Han bøyer hodet ned til bålet og drar flammen til seg, men munnen er frosset igjen: flammen fryser til is foran ansiktet hans.
             Det han tok, klarer han ikke å holde på. Kulda slår ut av ham (Glaciate), og han brøler.
   'c3:646a' arenaen i kampen: lysningen slik filmen sluttet, med ringen av is rundt ham og den frosne flammen i forgrunnen.
   1 enhet = 1 m. Bålet står i origo, bakken er y = 0. Kameraet i kampen ser mot −z, og han kommer fra −z. Han er rundt 21 m til hodet når han står (3 m i Pokédex): treneren er 1,75 m.
   KROPPEN: modellen (3DS) har ingen animasjoner, ingen kjeve og bare to ledd i halen. Hvilestillingen er strukket ut, så holdningen skrives her: hoftene og ryggen
   dreies om hoftepunktet, beina står med IK (lår, legg, mellomfot og tær), og nakken er fem ledd som bøyes hver for seg. Vingene følger skuldrene.
   RUNDE 10 (Fable max 11.12): stoffet i det kalde, med den felles verktøykassa (c3/fx.js; G3C.DEPS). Se «RUNDE 10» lenger ned. Runde 9 slik den ble sluppet: G3D.alt[646] = 'r9'.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/kyurem/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0, alt = () => String((G3D.alt && G3D.alt[646]) || '');
  /* Runde 10 (Fable max 11.12): KEY(k) = nøkkelen k står i G3D.alt[646]. OLD10: runde 9 slik den ble sluppet (nøkkelen r9 og de eldre, dreiebokas stillbilder, eller
     verktøykassa c3/fx.js er ikke hentet). N10(k): runde 10 er på, og delen k er ikke slått av (is9, sno9, royk9, kropp9, bal9, bev9: den delen som i runde 9). */
  const KEY = k => new RegExp('(^|[^a-z0-9])' + k + '([^a-z0-9]|$)').test(alt()), OLD10 = () => !X.fx || /(^|[^a-z0-9])(stiv|r[3-9]|db\d)([^a-z0-9]|$)/.test(alt()), N10 = k => !OLD10() && !(k && KEY(k));
  /* DISBANKEN (Fable 15.12, HALVFERDIG og AV: slås på med G3D.alt[646] = 'disbank'): kulda følger ham som en lav, bred bank av frostdis i tre lag bak ham (S.bank), i stedet for
     den runde, hvite flekken og røykballene ved beina (12,8–32,2 s). Uten nøkkelen er filmen den Jazz godkjente. Fra brølet (R10) og ut er alt som før.
     Igjen: den mørke, stiplede streken langs horisonten (work/steg7/v2/stor_b.md, «Hvor jeg slapp»). */
  const N15 = () => N10('royk9') && KEY('disbank');

  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (målt i 10 ms-steg, work/raids3d/kyurem/laata_kart.json); filmens klokke starter PRE sekunder
     før låta (def.at = −PRE): forspillet har bare verdens egne lyder. Velges en annen låt eller start, flyttes tallene her, og resten følger. ---------- */
  const PRE = 13.0, s2t = s => PRE + s;
  const SONG = { STING: 0.25, EYES: 2.1, STEP: [4.37, 6.02, 7.30], FOOT: 9.03, FOOT2: 11.56, DRAW: 12.92, FREEZE: 15.78, LEAK: 16.05, TOP: 17.62, ROAR: 19.23, NAME: 22.38 };
  const Q = { STING: s2t(SONG.STING), EYES: s2t(SONG.EYES), STEP: SONG.STEP.map(s2t), FOOT: s2t(SONG.FOOT), FOOT2: s2t(SONG.FOOT2), DRAW: s2t(SONG.DRAW), FREEZE: s2t(SONG.FREEZE),
    LEAK: s2t(SONG.LEAK), TOP: s2t(SONG.TOP), ROAR: s2t(SONG.ROAR), NAME: s2t(SONG.NAME) };
  Q.LEN = Q.NAME + 1.6;

  /* ---------- MÅLENE ---------- */
  const SC = 2.3;                        /* figurens skala: modellens 4,6 enheter til hoftene blir rundt 7,5 m */
  const NAT7 = { m: [-0.64, 0.74, -0.2, -0.45, 0.88, -0.2], out: 14, k: 1, h: 0 };
  /* runde 8: W8 = tåleddets avstand fra midtlinja i prøvekroken KYP (gangen bruker sporene fra runde 7, 4,3 m), HF8 = hvor langt hoftene (Hips) står foran tåleddene,
     OUT8 = tærne ut (grader), SOLE8M = tåleddets høyde når sålen står flatt (m), L8E = hvor strakt (mx) og hvor sammenbøyd (mn) et bein som står kan være, som andel av hele lengden */
  const W8 = 3.6, HF8 = 2.9, OUT8 = 10, SOLE8M = 0.591 * 2.3, L8E = { mx: 0.93, mn: 0.62 }, HY8 = 0.5;   /* HY8: hoftene høyere enn i runde 7 (m) */   /* runde 7: mellomfoten og kneets akse som i modellens hvilestilling, tærne 14° ut */
  const SOLE = 0.34, SOLE5 = 0.59, P05 = 28, KNEE6 = 10;   /* KNEE6: knærne peker 10° ut fra rett fram (modellen har 25° i hvile; runde 5 hadde mer, og de vippet ut til siden) */   /* SOLE5: tåleddets høyde når sålen står flatt (runde 5), målt fra huden */                     /* tåleddet står så høyt over sålen (modellens mål) */

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram), med plass og dreining regnet for hvert ben, så beina kan stå med IK. ---------- */
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, bn = s => String(s || '').replace(/_\d+$/, ''), par = {}, V3 = (x, y, z) => new T.Vector3(x, y, z);
    for (const n in B) { const p = B[n].b.parent, pn = p && p.isBone ? bn(p.name) : null; par[n] = pn && B[pn] ? pn : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = new T.Quaternion(), m4 = new T.Matrix4();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return new T.Quaternion().setFromRotationMatrix(m4); };
    const arc = (a, b) => new T.Quaternion().setFromUnitVectors(a, b);
    const P0 = B.Hips.p.clone();   /* hoftepunktet: Hips og Spine1 står på samme sted, så en dreining av begge er en dreining av hele kroppen om hoftene */
    const mkLeg = sd => { const s = sd > 0 ? 'L' : 'R', th = B[s + 'Thigh'].p, kn = B[s + 'Leg'].p, an = B[s + 'Foot'].p, bl = B[s + 'Toe'].p, a0 = kn.clone().sub(th), b0 = an.clone().sub(kn), c0 = bl.clone().sub(an);
      const tip = B[s + 'FeelerA'].p.clone().add(B[s + 'FeelerB'].p).add(B[s + 'FeelerC'].p).multiplyScalar(1 / 3), t0 = tip.sub(bl).normalize(), L1 = a0.length(), L2 = b0.length(), L3 = c0.length();
      a0.normalize(); b0.normalize(); c0.normalize(); const lat = B[s + 'FeelerC'].p.clone().sub(B[s + 'FeelerA'].p).normalize(), u0 = lat.clone().cross(t0).normalize(); if (u0.y < 0) u0.negate();
      return { s, sd, L1, L2, L3, a0, b0, c0, n0: a0.clone().cross(b0).normalize(), t0, u0 }; };
    const LEGS = [mkLeg(1), mkLeg(-1)];
    /* Runde 8 (Opus): beinet slik modellen er bygget, målt fra huden i hvilestillingen (verktoy/saale8.js). Låret, leggen og mellomfoten ligger i ett plan, mellomfoten står
       7,7° fra låret (de følger hverandre når beinet bøyes, som hos fugler og hunder), og sålen står vinkelrett på planet. S8.n og S8.f er sålens normal og retning fram i hvile
       (venstre fot; høyre er speilet), S8.h tåleddets høyde over sålen og S8.fr hvor langt fram sålen når (klørne), i modellens enheter. Rundene 4–7 la foten flat uten at
       beinets plan fulgte med, så foten ble vridd opptil 37° mot leggen og kneet. */
    const S8 = { n: [-0.5756, 0.8042, 0.148], f: [0.2883, 0.0302, 0.9571], h: 0.591, fr: 1.044 };
    for (const L of LEGS) { L.sn = V3(S8.n[0] * L.sd, S8.n[1], S8.n[2]).normalize(); L.sf = V3(S8.f[0] * L.sd, S8.f[1], S8.f[2]).normalize(); L.dl8 = Math.atan2(L.a0.clone().cross(L.c0).dot(L.n0), L.a0.dot(L.c0));
      L.P8 = Math.sqrt(L.L1 * L.L1 + L.L3 * L.L3 + 2 * L.L1 * L.L3 * cos(L.dl8)); L.bt8 = Math.atan2(L.L3 * sin(L.dl8), L.L1 + L.L3 * cos(L.dl8)); }
    const G = { R, B, P0, AX, Dabs, Pabs, LEGS,
      begin() { R.reset(); return G; },
      rot(n, ax, deg) { if (deg) R.rot(n, AX[ax], deg * RAD); return G; },
      /* et bein: tåleddet (ball, i figurens ramme), mellomfotens retning fra tåleddet opp til ankelen (m), dit tærne peker (toe) og dit kneet peker (pole) */
      /* runde 8: et bein fra tåleddet (B, figurens ramme) og sålens retning fram (fw) og normal (up). Planet går gjennom hofta og tåleddet og står så nær fotens eget plan som
         mulig; i planet er låret og mellomfoten (nesten) parallelle, så beinet løses som to ledd (lår + mellomfot, og leggen). Kneet ligger alltid foran, og ingenting vris. */
      leg8(i, B, fw, up) { const L = LEGS[i], s = L.s, H = Pabs(s + 'Thigh'), D = B.clone().sub(H), d0 = D.length(), Dn = D.clone().divideScalar(d0 || 1);
        const n = up.clone().cross(fw); n.addScaledVector(Dn, -n.dot(Dn)).normalize();
        const P = L.P8, Q = L.L2, d = max(abs(P - Q) + 0.05, min((P + Q) * 0.999, d0)), al = Math.acos(max(-1, min(1, (P * P + d * d - Q * Q) / (2 * P * d))));
        const t = Dn.clone().applyAxisAngle(n, -al - L.bt8), c = t.clone().applyAxisAngle(n, L.dl8), Bp = H.clone().addScaledVector(Dn, d), K = H.clone().addScaledVector(t, L.L1), A = Bp.clone().addScaledVector(c, -L.L3), sv = A.clone().sub(K).normalize();
        setAbs(s + 'Thigh', basis(t, n).multiply(basis(L.a0, L.n0).invert())); setAbs(s + 'Leg', basis(sv, n).multiply(basis(L.b0, L.n0).invert()));
        setAbs(s + 'Foot', basis(c, n).multiply(basis(L.c0, L.n0).invert())); setAbs(s + 'Toe', basis(fw, up).multiply(basis(L.sf, L.sn).invert())); G.k8 = G.k8 || []; G.k8[i] = d / (P + Q); return G; },
      leg(i, ball, m, toe, pole, up, ax) { const L = LEGS[i], s = L.s, H = Pabs(s + 'Thigh'), A = ball.clone().addScaledVector(m, L.L3), v = A.clone().sub(H); let d = v.length(); const dn = max(mix(abs(L.L1 - L.L2) + 0.02, Math.sqrt(L.L1 * L.L1 + L.L2 * L.L2 - 2 * L.L1 * L.L2 * cos(60 * RAD)), ax ? ax.sw || 0 : 0), min(L.L1 + L.L2 - 0.004, d));   /* runde 6: kneet foldes aldri under 60° (før helt sammen, 4°, høyt i svingen) */
        v.multiplyScalar(1 / (d || 1)); if (dn !== d) { A.copy(H).addScaledVector(v, dn); d = dn; }
        const ca = max(-1, min(1, (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d))), sa = Math.sqrt(1 - ca * ca), u = ax ? v.clone().cross(ax).normalize() : pole.clone().addScaledVector(v, -pole.dot(v)).normalize();
        const kn = H.clone().addScaledVector(v, L.L1 * ca).addScaledVector(u, L.L1 * sa), a1 = kn.clone().sub(H).normalize(), b1 = A.clone().sub(kn).normalize(), n1 = a1.clone().cross(b1).normalize();
        const Dt = basis(a1, n1).multiply(basis(L.a0, L.n0).invert()); setAbs(s + 'Thigh', Dt);
        const Dl = basis(b1, n1).multiply(basis(L.b0, L.n0).invert()); setAbs(s + 'Leg', Dl);
        const c1 = ball.clone().sub(A).normalize(), Df = up ? basis(c1, n1).multiply(basis(L.c0, L.n0).invert()) : arc(L.c0.clone().applyQuaternion(Dl), c1).multiply(Dl); setAbs(s + 'Foot', Df);
        const Dto = up ? basis(toe, up).multiply(basis(L.t0, L.u0).invert()) : arc(L.t0.clone().applyQuaternion(Df), toe).multiply(Df); setAbs(s + 'Toe', Dto); return G; },
      /* roten: hoftepunktet settes i verden (hw), med kursen psi (0 = mot +z) */
      place(hw, psi) { const c = cos(psi), s = sin(psi), x = P0.x * SC, y = P0.y * SC, z = P0.z * SC; f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(SC); f.root.position.set(hw[0] - (x * c + z * s), hw[1] - y, hw[2] - (-x * s + z * c)); G.psi = psi; G.rp = [f.root.position.x, f.root.position.y, f.root.position.z]; return G; },
      /* verden → figurens ramme, og tilbake */
      toFig(w) { const c = cos(G.psi), s = sin(G.psi), x = (w[0] - G.rp[0]) / SC, y = (w[1] - G.rp[1]) / SC, z = (w[2] - G.rp[2]) / SC; return V3(x * c - z * s, y, x * s + z * c); },
      toW(p) { const c = cos(G.psi), s = sin(G.psi); return [G.rp[0] + SC * (p.x * c + p.z * s), G.rp[1] + SC * p.y, G.rp[2] + SC * (-p.x * s + p.z * c)]; },
      at(n) { return G.toW(Pabs(n)); },
      dirFig(d) { const c = cos(G.psi), s = sin(G.psi); return V3(d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c); } };
    return G; };

  /* ---------- Holdningene: vinkler i grader per ledd, i figurens ramme. Bøy (om X): pluss = fram og ned for det som peker fram (ryggen, nakken), og opp for det som peker
     bak (bekkenet, halen). hipH = hoftenes høyde over bakken (m). tor/sp2 = ryggen (minus = brystet opp), pel = bekkenet (minus = halen ned), n = nakkens fem ledd og hodet,
     ny = nakkens gir per ledd (minus = mot høyre), w = vingene (skuldrene): opp, bak, vipp, arm = overarmen ned, overarmen fram og ned, underarmen ned, t = halens to ledd (minus = ned).
     Målt mot Sugimoris bilde, Gen 5-bildet og Jazz sine bilder: posearket i work/raids3d/kyurem/fable.md. ---------- */
  const POSE = {
    /* slik han står i spillene og på de offisielle bildene: på to tunge bein, lav og lent fram, hodet foran brystet, vingene opp og bak, armene hengende, halen rett bak */
    stand: { hipH: 7.9, tor: -34, sp2: -5, pel: -12, n: [-2, 8, 14, 14, 9, 4], ny: [0, 0, 0, 0, 0, 0], w: [38, 24, -14], arm: [35, 45, 25], t: [-12, -6] },
    /* tung gange: kroppen flatere, hodet lavt og fram som motvekt til halen, vingene lagt bak */
    walk: { hipH: 7.6, tor: -26, sp2: -4, pel: -8, n: [-2, 6, 10, 12, 8, 4], ny: [0, 0, 0, 0, 0, 0], w: [28, 30, -14], arm: [35, 50, 30], t: [-8, -4] },
    /* reist og vaktsom: brystet opp og halsen i en S, så hodet står høyt over trærne */
    tall: { hipH: 8.6, tor: -46, sp2: -8, pel: -12, n: [-26, 6, 22, 26, 20, 10], ny: [0, 0, 0, 0, 0, 0], w: [30, 20, -10], arm: [35, 40, 30], t: [-16, -10] },
    /* bøyd ned mot bålet: ryggen vannrett, halen opp som motvekt, halsen i en krok ned og til høyre */
    bow: { hipH: 6.8, tor: 2, sp2: 4, pel: 6, n: [-66, 20, 40, 50, 28, 6], ny: [-8, -9, -9, -9, -8, -7], w: [24, 32, -8], arm: [30, 50, 35], t: [2, 4] },
    /* kulda slår ut: han trekker seg sammen som en kobra før hogget (fromsoft.md 7). Halsen i en S bakover med hodet over skuldrene, vingene slått ut til sidene, klørne åpne.
       Silhuetten er bredest her, og den holdes */
    rear: { hipH: 7.8, tor: -42, sp2: -8, pel: -10, n: [-40, -28, 20, 48, 40, 14], ny: [6, 8, 6, 0, -10, -14], w: [20, -18, -28], arm: [12, 24, 70], t: [6, 10] },
    /* brølet: kastet fram og ned mot treneren, halsen strukket, vingene fram og ut */
    roar: { hipH: 6.9, tor: -26, sp2: -2, pel: -6, n: [-14, -2, 10, 14, 12, 4], ny: [-2, -3, -3, -3, -3, -2], w: [36, -12, 4], arm: [-6, 24, 34], t: [-2, 2] },
    /* til slutt: som stand, men hodet vendt ned mot treneren til venstre i bildet */
    last: { hipH: 7.8, tor: -36, sp2: -5, pel: -12, n: [-8, 6, 16, 16, 10, 4], ny: [-2, -3, -4, -4, -4, -3], w: [40, 22, -14], arm: [35, 45, 25], t: [-12, -6] } };
  const PKEY = ['hipH', 'tor', 'sp2', 'pel'], PARR = { n: 6, ny: 6, w: 3, arm: 3, t: 2 };
  /* blanding av holdninger: W = { navn: vekt } */
  const blend = (W, PT) => { PT = PT || POSE; const o = { n: [0, 0, 0, 0, 0, 0], ny: [0, 0, 0, 0, 0, 0], w: [0, 0, 0], arm: [0, 0, 0], t: [0, 0], hipH: 0, tor: 0, sp2: 0, pel: 0 }; let s = 0; for (const k in W) s += W[k];
    for (const k in W) { const p = PT[k], w = W[k] / (s || 1); if (!p || !w) continue; for (const q of PKEY) o[q] += p[q] * w; for (const q in PARR) for (let i = 0; i < PARR[q]; i++) o[q][i] += p[q][i] * w; } return o; };
  const NECK = ['Neck1', 'Neck2', 'Neck3', 'Neck4', 'Neck5', 'Head'];
  /* Setter kroppen. o = holdningen (blend), hw = hoftepunktet i verden ([x, tillegg i høyden, z]), psi = kursen, F = føttene (venstre, høyre):
     { p: [x, sålens høyde, z], lift: 0–1 hælen løftet, toe: tærnes bøy ned i grader }, og e = tillegg: yaw og nk (nakken per ledd), roll (hodet), lean (kroppen til siden),
     twist (brystet om loddlinja), wu (vingene opp, hver for seg), tl og ty (halen), raw: [[ben, akse, grader], …] */
  const setBody = (S, o, hw, psi, F, e) => { const G = S.G, T = S.T; e = e || {}; G.begin();
    G.place([hw[0], o.hipH + (hw[1] || 0), hw[2]], psi);
    G.rot('Hips', 'x', o.pel).rot('Hips', 'z', (e.lean || 0) * 0.6); G.rot('Spine1', 'y', e.twist || 0).rot('Spine1', 'z', e.lean || 0).rot('Spine1', 'x', o.tor); G.rot('Spine2', 'x', o.sp2);
    for (let i = 0; i < 6; i++) { G.rot(NECK[i], 'y', o.ny[i] + (e.yaw ? e.yaw[i] || 0 : 0)); G.rot(NECK[i], 'x', o.n[i] + (e.nk ? e.nk[i] || 0 : 0)); if (i === 5 && e.roll) G.rot('Head', 'z', e.roll); }
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', si = sd > 0 ? 0 : 1, wu = o.w[0] + (e.wu ? e.wu[si] : 0), wb = o.w[1] + (e.wb ? e.wb[si] : 0);
      G.rot(s + 'Shoulder', 'z', sd * wu).rot(s + 'Shoulder', 'y', sd * wb).rot(s + 'Shoulder', 'x', o.w[2]);
      G.rot(s + 'Arm', 'x', -o.w[2]).rot(s + 'Arm', 'y', -sd * wb).rot(s + 'Arm', 'z', -sd * wu); G.rot(s + 'Arm', 'z', -sd * o.arm[0]).rot(s + 'Arm', 'x', o.arm[1]); G.rot(s + 'ForeArm', 'x', o.arm[2]);
      if (e.ar) { const a = e.ar[si]; G.rot(s + 'Arm', 'x', a[0]).rot(s + 'ForeArm', 'x', a[1]).rot(s + 'Hand', 'x', a[2]); }
      if (e.fg) { const g = e.fg[si]; G.rot(s + 'FingerA', 'x', 40 * g).rot(s + 'FingerB', 'x', 34 * g); } }   /* fingrene: x+ griper, x− åpner (målt 8.12) */
    if (e.raw) for (const r of e.raw) G.rot(r[0], r[1], r[2]);
    G.rot('Tail1', 'x', o.t[0] + (e.tl ? e.tl[0] : 0)).rot('Tail1', 'y', e.ty ? e.ty[0] : 0); G.rot('Tail2', 'x', o.t[1] + (e.tl ? e.tl[1] : 0)).rot('Tail2', 'y', e.ty ? e.ty[1] : 0);
    if (e.l8) { const E8 = e.l8, legW = i => { const q = F[i], yaw = (q.yaw != null ? q.yaw : psi) - G.psi, pc = (q.pitch || 0) * RAD, cy = cos(yaw), sy = sin(yaw), cp = cos(pc), sp = sin(pc);
        return { B: G.toFig(q.b), fw: new T.Vector3(sy * cp, -sp, cy * cp), up: new T.Vector3(sy * sp, cp, cy * sp), q }; };   /* pitch: + = tærne ned (hælen opp) */
      for (let it = 0; it < 4; it++) { let ex = 0;   /* hofta senkes når et bein som står, er for strakt, og løftes når det er for sammenbøyd (vektet med hvor mye foten står) */
        for (let i = 0; i < 2; i++) { const v = legW(i), L = G.LEGS[i], wq = v.q.st != null ? v.q.st : 1; if (wq <= 0) continue; const d = v.B.distanceTo(G.Pabs(L.s + 'Thigh')), R8 = L.P8 + L.L2;
          if (d > R8 * E8.mx) ex = max(ex, (d - R8 * E8.mx) * wq); else if (d < R8 * E8.mn && ex <= 0) ex = Math.min(ex, (d - R8 * E8.mn) * wq); }
        if (abs(ex) <= 1e-4) break; hw = [hw[0], (hw[1] || 0) - ex * SC * 1.05, hw[2]]; G.place([hw[0], o.hipH + hw[1], hw[2]], psi); }
      for (let i = 0; i < 2; i++) { const v = legW(i); G.leg8(i, v.B, v.fw, v.up); } G.hw8 = hw; return G; }
    const legV = i => { const sd = i ? -1 : 1, q = F[i], lf = q.lift || 0, ball = G.toFig([q.p[0], q.p[1] + (e.sole != null ? e.sole : SOLE) * SC, q.p[2]]);
      const N7 = e.nat, mh = N7 ? new T.Vector3(mix(N7.m[0], N7.m[3], lf) * sd, mix(N7.m[1], N7.m[4], lf), mix(N7.m[2], N7.m[5], lf)).normalize() : new T.Vector3(-0.12 * sd, mix(0.72, 0.97, lf), mix(-0.68, -0.22, lf)).normalize(), td = ((q.toe || 0) + 9 * (1 - lf)) * RAD, toe = new T.Vector3(0.16 * sd, -sin(td), cos(td)).normalize(), pole = new T.Vector3(0.42 * sd, 0.05, 1).normalize();
      if (e.fy && q.yaw != null) { const a = q.yaw - G.psi, Y = new T.Vector3(0, 1, 0); mh.applyAxisAngle(Y, a); toe.applyAxisAngle(Y, a); pole.applyAxisAngle(Y, 0.5 * a); }   /* foten peker dit den landet, også når kroppen vris over den */
      if (e.flat) { const a = (e.fy && q.yaw != null ? q.yaw - G.psi : 0) + sd * (N7 ? N7.out : 5) * RAD, pc = ((q.pitch || 0) + (e.p0 || 0)) * RAD, fw = new T.Vector3(sin(a), 0, cos(a)); toe.copy(fw).multiplyScalar(cos(pc)).add(new T.Vector3(0, -sin(pc), 0)).normalize(); const upv = new T.Vector3(0, cos(pc), 0).addScaledVector(fw, sin(pc)).normalize(); let ax = null;
      if (e.hinge) { ax = new T.Vector3(1, 0, 0).applyQuaternion(G.Dabs('Hips')); if (N7) ax.lerp(G.LEGS[i].n0.clone().applyQuaternion(G.Dabs('Hips')), N7.k).normalize();   /* runde 7: kneets akse er modellens egen (låret ut til siden, kneet fram og ut), ikke en vannrett hengsel */
        ax.applyAxisAngle(new T.Vector3(0, 1, 0), (N7 ? N7.h * sd * RAD : sd * e.hinge * RAD) + 0.5 * (e.fy && q.yaw != null ? q.yaw - G.psi : 0)); ax.sw = q.swu != null ? sm5(q.swu / (q.hold ? 0.2 : 0.45)) * (1 - sm5((q.swu - (q.hold ? 0.9 : 0.8)) / (q.hold ? 0.1 : 0.2))) : 0; }   /* grensen for kneet kommer gradvis i svingen */
      return { ball, mh, toe, pole, up: upv, ax }; }
      return { ball, mh, toe, pole }; };
    if (e.reach) for (let it = 0; it < 3; it++) { let ex = 0;   /* et bein som står, er aldri strakt: hofta senkes heller, så foten aldri løftes av bakken */
      for (let i = 0; i < 2; i++) { const q = F[i]; if ((q.lift || 0) > 0.6 || q.p[1] > 0.3) continue; const L = G.LEGS[i], v = legV(i), A = v.ball.clone().addScaledVector(v.mh, L.L3), d = A.distanceTo(G.Pabs(L.s + 'Thigh')), mx = (L.L1 + L.L2) * e.reach, wq = e.hinge ? (1 - sm5(q.p[1] / 0.2)) * (1 - sm5(((q.lift || 0) - 0.3) / 0.3)) * (q.cw != null ? q.cw : 1) : 1;   /* runde 6: en fot som er på vei opp, teller mindre og mindre (før hoppet hofta når den sluttet å telle) */
        if (d > mx) ex = max(ex, (d - mx) * wq); if (e.hinge && ex <= 0) { const mn = 1.02 * Math.sqrt(L.L1 * L.L1 + L.L2 * L.L2 - 2 * L.L1 * L.L2 * cos(60 * RAD)); if (d < mn) ex = Math.min(ex, (d - mn) * wq); } }   /* runde 6: et bein som står, foldes heller ikke under 60°: da løftes hofta */
      if (abs(ex) <= 1e-4) break; hw = [hw[0], (hw[1] || 0) - ex * SC * 1.1, hw[2]]; G.place([hw[0], o.hipH + hw[1], hw[2]], psi); }
    for (let i = 0; i < 2; i++) { const v = legV(i); G.leg(i, v.ball, v.mh, v.toe, v.pole, v.up, v.ax); }
    return G; };

  /* ---------- STEDET: lysningen i krateret. Bålet i origo, leiren rundt, skogen i en ring med en gate mot −z der han kommer, kraterkanten og nordlyset på himmelen. ---------- */
  const LANE = 8.8, AUR = nrm([0.2, 0.26, -0.94]);   /* gata han kommer i (x), og retningen mot nordlyset (bak ham) */
  const FIREC = [1.0, 0.5, 0.17];
  /* Føttene: [tid, fot (0 venstre, 1 høyre), x, z, valg]. Mellom nedslagene står foten; svinget slutter på tiden. De tre første i låta er i mørket, FOOT er foten i lyset,
     FOOT2 den andre ved siden av, og det siste er stampet i brølet (holdt i lufta, og så ned på et øyeblikk). */
  const FF = [[-3.0, 1, 6.6, -79.5], [-1.4, 0, 11.0, -72], [3.6, 1, 6.6, -64.5], [5.4, 0, 11.0, -57], [7.2, 1, 6.6, -49.5], [9.0, 0, 11.0, -42], [10.4, 1, 6.7, -36],
    [Q.STEP[0], 0, 11.0, -28.5], [Q.STEP[1], 1, 6.4, -21], [Q.STEP[2], 0, 10.6, -13.5], [Q.FOOT, 1, 5.05, -9.6], [Q.FOOT2, 0, 9.75, -8.6], [Q.ROAR, 0, 8.6, -6.4, { hs: 3.2, ts: 1.5, hold: 1 }]];
  const FFI = [FF.filter(q => q[1] === 0), FF.filter(q => q[1] === 1)], SW = 1.28;
  /* Runde 7 (Fable): føttene står bredt, som modellen er bygget (lårene ut til siden, føttene utenfor kroppen). Før sto de rett under hoftene (2,2 m ut), og beina ble
     tynne pinner under magen med knær som så rare ut. W7 = sporvidden (m fra midten). Nøklene stiv, r3–r6 gir de gamle sporene og den gamle grafikken (OLD7). */
  const OLD7 = () => /(^|[^a-z0-9])(stiv|r[3-6])([^a-z0-9]|$)/.test(alt()), W7 = 4.3, K7 = W7 / 2.2;
  const FF7 = FF.map((q, i) => { const r = q.slice(); if (i <= 9) r[2] = LANE + (q[2] - LANE) * K7; else if (i === 10) { r[2] = 8.8 - 2.35 * K7; r[3] = -8.9 - 0.5 * K7; } else if (i === 11) { r[2] = 8.8 + 2.35 * K7; r[3] = -8.9 + 0.5 * K7; } else { r[2] = 10.45; r[3] = -4.2; } return r; });   /* de to ved bålet står 1,4 m lenger fra det enn midtlinja før (foten skal lande ved bålet, ikke på det), og stampet lander 8,4 m til venstre for den andre foten */
  const FFI7 = [FF7.filter(q => q[1] === 0), FF7.filter(q => q[1] === 1)], FFA = () => OLD7() ? FF : FF7;
  const OLD9 = () => /(^|[^a-z0-9])(stiv|r[3-8])([^a-z0-9]|$)/.test(alt());   /* runde 9 (Fable): grafikken. Nøkkelen r8 (og de eldre) gir bålet, røyken og Glaciate fra runde 8; bevegelsen er den samme */
  const footAt = (i, t) => { const L = FFI[i]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1]; if (!b) return { p: [a[2], 0, a[3]], lift: 0, toe: 0, sw: 0 };
    const o = b[4] || {}, Ts = min(o.ts || SW, b[0] - a[0] - 0.08), u = (t - (b[0] - Ts)) / Ts; if (u <= 0) return { p: [a[2], 0, a[3]], lift: 0, toe: 0, sw: 0 };
    const d = Math.hypot(b[2] - a[2], b[3] - a[3]), hs = o.hs || min(2.9, 0.9 + 0.13 * d);
    if (o.hold) { const up = sm5(u / 0.3), dn = u < 0.91 ? 0 : Math.pow((u - 0.91) / 0.09, 2), s = sm5(u / 0.5); return { p: [mix(a[2], b[2], s), hs * up * (1 - dn), mix(a[3], b[3], s)], lift: 0.7 * up * (1 - dn), toe: 30 * up * (1 - dn), sw: 1 }; }
    const s = sm5(min(1, u / 0.9)), h = hs * (u < 0.55 ? sm5(u / 0.55) : 1 - Math.pow((u - 0.55) / 0.45, 2.4));
    return { p: [mix(a[2], b[2], s), h, mix(a[3], b[3], s)], lift: 0.95 * sin(PI * min(1, u * 1.12)), toe: 42 * sin(PI * u) * (1 - 0.6 * u), sw: sin(PI * u) }; };
  const PSI1 = -12 * RAD, PSI2 = -42 * RAD, psiAt = t => PSI1 * sm5((t - Q.STEP[2] - 0.2) / (Q.FOOT2 - Q.STEP[2] - 0.2)) + (PSI2 - PSI1) * sm5((t - Q.ROAR + 1.35) / 1.5);   /* mot bålet, og så mot treneren i brølet */
  const hipRaw = t => { const a = footAt(0, t).p, b = footAt(1, t).p, ps = psiAt(t); return [(a[0] + b[0]) / 2 + 0.5 * sin(ps), 0, (a[2] + b[2]) / 2 + 0.5 * cos(ps)]; };
  const HIP = X.follow(hipRaw, { f: 0.75, z: 1, t0: -2, mf: 1 });
  /* kroppen synker når vekten kommer over på foten, og kommer sakte opp igjen */
  const bobAt = t => { let b = 0; for (const q of FF) { const a = t - q[0]; if (a > 0 && a < 1.3) b -= (q[4] ? 0.75 : 0.5) * sm5(a / 0.14) * (1 - sm5((a - 0.14) / 1.05)); } return b; };

  /* ---------- Skyggeleggerne (omgivelsene tegnes mykt) ---------- */
  /* Himmelen: natt over krateret. Nesten svart øverst, litt lysere mot kanten, få stjerner, kraterkanten som en mørk rygg hele veien rundt, og nordlyset:
     et smalt, svakt forheng lavt over kanten bak ham (uAu: styrke, uro). Ingen flate er lys. */
  const SKYF = `varying vec3 vW; uniform vec3 uAd; uniform vec4 uAu;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, az = atan(d.x, -d.z);
  vec3 c = mix(vec3(.013, .02, .036), vec3(.005, .008, .018), smoothstep(-.02, .6, h));
  { vec3 q = d * 80., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); c += vec3(.7, .8, 1.) * step(.985, r) * smoothstep(.3, .05, length(f)) * (.2 + .5 * hs(r * 91.)) * smoothstep(.1, .3, h); }
  /* nordlyset: forheng i folder rundt retningen uAd, sterkest lavt, med stråler oppover som dør ut */
  float a0 = atan(uAd.x, -uAd.z), da = az - a0; da = atan(sin(da), cos(da));
  float fold = fbm(vec2(da * 2.6 + uTime * .013, 3.)) * .22 + .05 * sin(da * 5. + uTime * .05) + uAu.y * .018 * sin(da * 9. + uTime * 7.), base = .13 + fold + uAu.w, hh = (h - base) / .3;
  float cur = smoothstep(0., .035, h - base) * exp(-max(hh, 0.) * 2.6) * exp(-da * da / 1.1);
  float ray = .55 + .45 * vn(vec2(da * 70. + fbm(vec2(da * 6., uTime * .05)) * 9., uTime * .09)), wav = .7 + .3 * vn(vec2(da * 9. - uTime * .07, 7.));
  vec3 ac = mix(vec3(.09, .5, .36), vec3(.16, .16, .44), smoothstep(0., 1.1, hh));
  c += ac * cur * ray * wav * uAu.x * (1. + uAu.y * .5 * vn(vec2(da * 14., uTime * 2.2)));
  c += vec3(.02, .1, .08) * uAu.x * exp(-pow((h - .16) / .16, 2.)) * exp(-da * da / 2.2);
  /* i brølet river nordlyset seg opp over hele himmelen: et andre forheng høyt oppe, i folder som slår (uAu.z) */
  { float f2 = fbm(vec2(az * 1.7 - uTime * .22, 9.)) * .3, b2 = .42 + f2 + .05 * sin(az * 6. + uTime * 5.), h2 = (h - b2) / .34, c2 = smoothstep(0., .05, h - b2) * exp(-max(h2, 0.) * 2.2);
    c += mix(vec3(.08, .46, .34), vec3(.2, .14, .46), smoothstep(0., 1., h2)) * c2 * (.5 + .5 * vn(vec2(az * 50. + uTime * .6, 2.))) * uAu.z * .8; }
  /* kraterkanten: en mørk rygg med snø i renner */
  float rim = .075 + .05 * fbm(vec2(az * 3.1, 1.)) + .018 * fbm(vec2(az * 13., 5.)), k = smoothstep(rim + .004, rim - .004, h);
  vec3 mc = vec3(.006, .009, .016) + vec3(.008, .011, .018) * smoothstep(.5, .9, fbm(vec2(az * 26., h * 70.))) * smoothstep(-.02, rim, h);
  c = mix(c, mc, k); c = mix(c, uFogC, smoothstep(.07, -.02, h) * .9);
  gl_FragColor = vec4(c, 1.); }`;

  /* Bakken: snøskare i skygge (mørk blågrå), bar jord der bålet har tint en ring, og frosten hans: en stjerne av rim som brer seg fra hvert steg (uFr: x, z, radius, styrke),
     med en tynn, lys kant bare mens den vokser, og Glaciate (uGl) som tar alt. Bålet er et punktlys (uFire: plass og styrke). */
  const GRF = `varying vec3 vW; uniform vec4 uFr[6]; uniform vec4 uFire, uGl, uFt, uFtK; uniform vec3 uFireC; uniform float uAur;
${CO}
float star(vec2 dv, float R, float sd, out float edge){ float L = length(dv), an = atan(dv.y, dv.x);
  float arms = pow(abs(sin(an * 3.5 + vn(vec2(L * .3, an * 1.3 + sd)) * 3.1)), 5.), reach = R * (.58 + .42 * arms) * (.8 + .4 * vn(dv * .45 + sd));
  edge = smoothstep(reach - .55, reach - .1, L) * (1. - smoothstep(reach - .1, reach + .06, L)); return 1. - smoothstep(reach - 1.6, reach, L); }
void main(){ vec2 w = vW.xz; float d0 = length(w - uFire.xz), dc = length(cameraPosition - vW), lod = 1. - smoothstep(30., 90., dc);
  float n1 = fbm(w * .16 + 3.), n2 = fbm(w * 1.1 + 11.), n3 = vn(w * 5.);
  float melt = 1. - smoothstep(1.7, 3.2, d0 + (n2 - .5) * 1.5), bare = smoothstep(.6, .7, fbm(w * .08 + 20.)) * .5 * (1. - smoothstep(30., 60., length(w)));
  float ek = max(melt, bare);
  vec3 alb = mix(mix(vec3(.5, .56, .66), vec3(.74, .8, .9), smoothstep(.3, .75, n1)) * (.82 + .3 * n2), vec3(.2, .17, .16) * (.6 + .8 * n2), ek);
  vec3 N = normalize(vec3((vn(w * .4 + vec2(.4, 0.)) - vn(w * .4 - vec2(.4, 0.))) * 1.3 + (n3 - .5) * .25 * lod, 1., (vn(w * .4 + vec2(0., .4)) - vn(w * .4 - vec2(0., .4))) * 1.3));
  { vec2 fp = w - vec2(-1.3, 1.5), fd = normalize(vec2(-.27, .96)); float fs = dot(fp, fd), fx = dot(fp, vec2(fd.y, -fd.x)), sd2 = mod(floor(fs / .72), 2.) * 2. - 1.;
    float pr = step(0., fs) * step(fs, 34.) * (1. - smoothstep(.1, .17, abs(fx - sd2 * .17))) * (1. - smoothstep(.2, .3, abs(fract(fs / .72) - .5))) * (1. - ek); alb *= 1. - .5 * pr; }   /* sporene i snøen: noen gikk herfra */
  float fr = 0., eg = 0., e1;
  for (int i = 0; i < 6; i++) { vec4 f = uFr[i]; if (f.w <= 0.) continue; float k = star(w - f.xy, f.z, f.x * .7 + f.y, e1); fr = max(fr, k * min(f.w, 1.)); eg = max(eg, e1 * max(f.w - 1., 0.)); }
  if (uGl.w > 0.) { float k = star(w - uGl.xy, uGl.z, 3.3, e1); fr = max(fr, k); eg = max(eg, e1 * uGl.w); }
  vec3 cv = voro(w * 1.3 + (vec2(vn(w * .6), vn(w * .6 + 4.)) - .5) * .8); float fe = (1. - smoothstep(0., .07, cv.y - cv.x)) * lod, fl = step(.6, cv.z);
  vec3 fa = mix(vec3(.6, .7, .82), vec3(.82, .9, .98), fl * .5 + fe * .5) * (.85 + .25 * n3);
  alb = mix(alb, fa, fr * (.55 + .4 * ek));
  float dl = max(dot(N, uKey), 0.); vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * dl);
  vec3 Lp = uFire.xyz - vW; float ll = length(Lp), lf = uFire.w / (1. + ll * ll * .02) * max(dot(N, Lp / ll) * .75 + .3, 0.);
  col += alb * uFireC * lf * (1. + .35 * fe * fr);
  col += vec3(.45, .7, .9) * eg * .3;
  col += vec3(.1, .5, .38) * uAur * .012 * smoothstep(.55, .9, fr * fe + fl * fr * .5);
  { vec2 a = (w - uFt.xy) * vec2(1., .55), b = (w - uFt.zw) * vec2(1., .55); col *= 1. - .62 * max(uFtK.x * exp(-dot(a, a) / 5.5), uFtK.y * exp(-dot(b, b) / 5.5)) - .3 * uFtK.z * exp(-dot(w - uFtK.zw * 0. - .5 * (uFt.xy + uFt.zw), w - .5 * (uFt.xy + uFt.zw)) / 70.); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Trærne: frosne graner. Hver gran sin plass, høyde og dreining (aP: x, z, høyde, frø). Snø på det som vender opp, og rimet som kommer med kulda (uRm: fronten i z, bredde,
     styrke). Vinden bøyer dem (uWd: retning og styrke), og de rister når han trår (uShk: x, z, radius, styrke). Bålet lyser de nærmeste, og nordlyset gir en smal kant. */
  const TRV = `attribute vec4 aP; attribute float aK; varying vec3 vW, vN; varying float vK, vY, vSd, vRm; uniform float uTime; uniform vec4 uWd, uShk, uRm;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya), h = aP.z; vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  p *= vec3(h * (.82 + .36 * fract(sd * 7.3)), h, h * (.82 + .36 * fract(sd * 7.3)));
  vec3 b = vec3(aP.x, 0., aP.y); float y2 = position.y * position.y, sw = sin(uTime * (1.1 + fract(sd * 3.)) + sd * 40.);
  vec2 bend = uWd.xy * uWd.z * (.75 + .25 * sw) + vec2(sw, cos(uTime * .7 + sd * 9.)) * .012;
  float ds = length(b.xz - uShk.xy), shk = uShk.w * (1. - smoothstep(uShk.z * .5, uShk.z, ds)); bend += vec2(sin(uTime * 23. + sd * 50.), cos(uTime * 19. + sd * 31.)) * shk * .03 + normalize(b.xz - uShk.xy + 1e-3) * uShk.w * .2 * (1. - smoothstep(3.5, 9., ds));
  vec3 w = b + p + vec3(bend.x, -dot(bend, bend) * .6, bend.y) * y2 * h; vW = w; vN = normalize(n); vK = aK; vY = position.y; vSd = sd;
  vRm = clamp((uRm.x - b.z + (fract(sd * 13.7) - .5) * uRm.y) / max(uRm.y, .01), 0., 1.) * uRm.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const TRF = `varying vec3 vW, vN; varying float vK, vY, vSd, vRm; uniform vec4 uFire; uniform vec3 uFireC, uAd; uniform float uAur;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * 1.7 + vW.y * 2.3 + vSd * 9.), n2 = vn(vW.xy * 5. + vW.z * 4.);
  vec3 alb = vK < .5 ? vec3(.16, .13, .11) : vec3(.07, .11, .1) * (.7 + .6 * n2);
  float snow = vK < .5 ? 0. : smoothstep(.25, .6, N.y * .6 + nz * .55 + vY * .2);
  alb = mix(alb, vec3(.62, .7, .82), snow * .85);
  float rm = smoothstep(.3, .75, vRm * (.6 + .8 * nz)); alb = mix(alb, vec3(.72, .82, .94) * (.8 + .3 * n2), rm * .8);
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.));
  vec3 Lp = uFire.xyz - vW; float ll = length(Lp), lf = uFire.w / (1. + ll * ll * .02) * max(dot(N, Lp / ll) * .6 + .4, 0.); col += alb * uFireC * lf;
  float rim = pow(1. - max(dot(N, V), 0.), 2.) * max(dot(N, uAd) * .5 + .5, 0.) * max(dot(-V, uAd) * .5 + .5, 0.); col += vec3(.1, .42, .34) * rim * uAur * (.25 + .5 * rm + .3 * snow);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Ting i leiren og steiner (mykt): én farge med korn, snø på det som vender opp (uSn), og bålet og nordlyset som på trærne. */
  const OBF = `varying vec3 vW, vN, vO; uniform vec4 uFire; uniform vec3 uFireC, uAd, uC; uniform float uAur, uSn, uEm, uRime;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nz = vn(vW.xz * 2.1 + vW.y * 1.7);
  vec3 alb = uC * (.75 + .5 * nz); alb = mix(alb, vec3(.62, .7, .82), smoothstep(.45, .7, N.y + (nz - .5) * .5) * uSn);
  { float rz = vn(vW.xz * 5.3 + vW.y * 4.1 + 7.); alb = mix(alb, vec3(.58, .7, .88) * (.8 + .35 * rz), smoothstep(1. - uRime * 1.25, 1.15 - uRime * 1.25, rz * .6 + nz * .4) * min(1., uRime * 3.)); }   /* runde 7: rimet kryper over tingene når kulda hans når dem */
  vec3 col = alb * (uShC * (.7 + .3 * N.y) + uKeyC * max(dot(N, uKey), 0.));
  vec3 Lp = uFire.xyz - vW; float ll = length(Lp), lf = uFire.w / (1. + ll * ll * .02) * max(dot(N, Lp / ll) * .7 + .3, 0.); col += alb * uFireC * lf * 1.3;
  col += uFireC * uEm * (.5 + .5 * vn(vO.xy * 9. + uTime * vec2(.4, 1.3))) * smoothstep(.3, .8, vn(vO.zy * 6. + 3.)) * uFire.w;
  float rim = pow(1. - max(dot(N, V), 0.), 2.5) * max(dot(N, uAd) * .5 + .5, 0.); col += vec3(.1, .42, .34) * rim * uAur * .3;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Is (mykt): Glaciate og den frosne flammen. Mørk blågrå kropp med mørk kjerne, og lyset er en tynn kant: nordlyset bakfra, og et glimt der flaten vender mot oss.
     Hver tagg vokser fra bakken (aD.z = når, uT = tiden): nåla først, så bredden. Kyurems egen is er kantete, skjeve kiler som vingene hans, ikke sekskantede staver. */
  const ICV = `attribute vec4 aP, aD; varying vec3 vW, vN, vO; varying float vG, vSd; uniform float uT;
float bk(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.6 * q + 1.6) + 1.; }
void main(){ float sd = aP.w, g = uT < aD.z ? 0. : bk((uT - aD.z) / .2), gw = uT < aD.z ? 0. : clamp((uT - aD.z - .03) / .3, 0., 1.), ya = aD.w, c = cos(ya), s = sin(ya);
  vec3 p = position; p.x += (fract(sd * 5.7) - .5) * .5 * p.y; p.xz *= mix(.25, 1., gw); p.xz = mat2(c, -s, s, c) * p.xz; vec3 n = normal; n.xz = mat2(c, -s, s, c) * n.xz;
  float h = aP.z * g, r = aP.z * (.11 + .07 * fract(sd * 9.1)); p = vec3(p.x * r, p.y * h, p.z * r); p.xz += aD.xy * p.y;
  vec3 w = vec3(aP.x, -.2, aP.y) + p; vW = w; vO = position; vN = normalize(vec3(n.x, n.y * .35 + .2, n.z)); vG = g; vSd = sd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const ICF = `varying vec3 vW, vN, vO; varying float vG, vSd; uniform vec4 uFire; uniform vec3 uFireC, uAd; uniform float uAur, uFl;
${CO}
void main(){ if (vG < .01) discard; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float fr = 1. - max(dot(N, V), 0.), nz = vn(vW.xz * .9 + vW.y * 1.4 + vSd * 7.);
  float fac = floor((dot(N, normalize(vec3(.4, .5, -.76))) * .5 + .5) * 3. + nz * .6) / 3.;
  vec3 col = mix(vec3(.03, .052, .085), vec3(.13, .21, .29), fac) * (.55 + .6 * vO.y);
  col *= uShC * 4. + uKeyC * 3.;
  float back = max(dot(-V, uAd) * .5 + .5, 0.);
  col += vec3(.12, .46, .4) * pow(fr, 2.2) * uAur * (.25 + .5 * back);
  col += vec3(.62, .82, .95) * smoothstep(.8, .95, fr) * (.12 + .3 * uFl);
  col += vec3(.7, .86, 1.) * step(.93, vn(vW.xy * 7. + vW.z * 5.)) * smoothstep(.2, .9, vO.y) * .1 * (1. + 3. * uFl);
  vec3 Lp = uFire.xyz - vW; float ll = length(Lp), lf = uFire.w / (1. + ll * ll * .02); col += uFireC * lf * (.2 + .8 * pow(fr, 1.5));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .9), 1.); }`;

  /* Flammen (lys oppå): tunger av støy på en flate som vender mot kameraet. uFl = (høyde, bredde, styrke, hvor blå); toppen legges mot uLn i verden (flammen heller). */
  const FLV = `varying vec2 vQ; uniform vec4 uFl; uniform vec3 uLn, uRt;
void main(){ vQ = vec2(position.x, position.y); float y = position.y; vec3 w = vec3(0., .12, 0.) + uRt * position.x * uFl.y * (1. - .45 * y) + vec3(0., 1., 0.) * y * uFl.x + uLn * y * y * uFl.x;
  w = (modelMatrix * vec4(w, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  /* Runde 9: bålet som et ekte bål. Fem tunger som slikker hver for seg (egen høyde, bredde og sving), hull av mørke mellom dem, små flammer som river seg løs i toppen,
     og lag etter varmen: hvitgul kjerne nederst i midten, gul, oransje, og rødt ytterst og øverst. Den gamle kjeglen ligger bak uV9 = 0 (nøkkelen r8). */
  const FLF = `varying vec2 vQ; uniform vec4 uFl; uniform float uV9;
${CO}
float tng(vec2 p, float sd, float h, float w, float sp){ float yy = p.y / h, t = uTime * sp + sd * 17.; if (yy > 1.25) return 0.;
  float sway = (vn(vec2(sd * 9., p.y * 2.6 - t * 1.3)) - .5) * (.2 + .95 * yy) * w * 2.4, wd = w * (1. - yy * yy * .92) * (.7 + .55 * vn(vec2(sd * 3. + p.y * 5. - t * 2.2, sd))) * smoothstep(-.02, .1, p.y);
  float d = abs(p.x - sway) / max(wd, .001), tip = 1. - smoothstep(.62, 1., yy + (vn(vec2(p.x * 6. + sd, p.y * 7. - t * 3.)) - .5) * .4); return (1. - smoothstep(.3, 1., d)) * tip; }
void main(){ float y = vQ.y, x = vQ.x * 2.;
  if (uV9 > .5) { vec2 p = vec2(x, y); float t = uTime;
    float H = tng(p - vec2(-.02, 0.), 1., .78 + .2 * vn(vec2(t * 1.9, 1.)), .3, 1.) + .9 * tng(p - vec2(-.27, 0.), 2., .5 + .26 * vn(vec2(t * 2.6, 2.)), .2, 1.25) + .9 * tng(p - vec2(.25, 0.), 3., .56 + .26 * vn(vec2(t * 2.3, 3.)), .21, 1.15)
      + .75 * tng(p - vec2(.1, 0.), 4., .92 + .14 * vn(vec2(t * 3.1, 4.)), .13, 1.5) + .7 * tng(p - vec2(-.14, 0.), 5., .68 + .22 * vn(vec2(t * 2.9, 5.)), .14, 1.4);
    H *= smoothstep(.26, .6, fbm(vec2(x * 3.2, y * 4.4 - t * 3.1)) + (1. - y) * .5);   /* hull av mørke som stiger gjennom flammen */
    { vec2 g = vec2(x * 3.4, y * 4.2 - t * 2.7); float fl = smoothstep(.7, .82, vn(g)) * smoothstep(.5, .7, y) * (1. - smoothstep(.82, 1., y)) * (1. - smoothstep(.15, .5, abs(x))); H += fl * .55; }   /* flammer som river seg løs */
    H = clamp(H, 0., 1.15); float T = H * (1. - .9 * y) * (1. - .55 * smoothstep(.04, .34, abs(x))) * smoothstep(-.02, .1, y);
    vec3 warm = mix(vec3(.62, .07, .01), vec3(1., .36, .05), smoothstep(.05, .38, T)); warm = mix(warm, vec3(1., .7, .18), smoothstep(.36, .7, T)); warm = mix(warm, vec3(1., .93, .68), smoothstep(.82, 1.05, T));
    vec3 cold = mix(vec3(.08, .26, .85), vec3(.55, .82, 1.), smoothstep(.3, .9, T));
    gl_FragColor = vec4(mix(warm, cold, uFl.w) * smoothstep(0., .22, H) * (.42 + .5 * T) * uFl.z, 0.); return; } float n = fbm(vec2(x * 1.7, y * 2.2 - uTime * 2.4)), n2 = vn(vec2(x * 5. + 3., y * 6. - uTime * 5.));
  float wd = (1. - y) * (.62 + .3 * n) * smoothstep(0., .08, y + .04), sh = 1. - smoothstep(wd * .55, wd, abs(x + (n - .5) * .5 * y + (n2 - .5) * .12));
  sh *= 1. - smoothstep(.55, 1., y + (n - .5) * .5); float core = sh * smoothstep(.75, .1, y) * (1. - smoothstep(0., wd * .5, abs(x)));
  vec3 warm = mix(vec3(1., .28, .04), vec3(1., .72, .26), core) + vec3(.6, .5, .3) * core * core, cold = mix(vec3(.1, .3, .9), vec3(.5, .8, 1.), core);
  vec3 c = mix(warm, cold, uFl.w) * sh * (.55 + .6 * core) * uFl.z; gl_FragColor = vec4(c, 0.); }`;

  /* Tråden: flammen som dras opp til ham, et bånd langs en bue fra bålet (uA) om et punkt (uB) til munnen hans (uC). uK = (hvor langt den har nådd, styrke, frosset 0–1, bredde).
     Lyset er smalt: en hvitgul kjerne i oransje. Når den fryser, blir den blek is i noen bilder. */
  const THV = `attribute float aU; varying float vU, vX; uniform vec3 uA, uB, uC; uniform vec4 uK; uniform float uTime, uFz;
vec3 bz(float u){ float v = 1. - u; return uA * v * v + uB * 2. * u * v + uC * u * u; }
void main(){ float u = aU * uK.x; vec3 p = bz(u), tg = normalize(bz(u + .01) - bz(u - .01)), sd = normalize(cross(tg, cameraPosition - p));
  float wob = sin(u * 19. - uTime * 7.) * .05 + sin(u * 7. - uTime * 3.1) * .09, w = uK.w * (.35 + .65 * (1. - aU)) * (1. + .3 * sin(u * 31. - uTime * 11.));
  p += sd * (position.x * w + wob * (1. - max(uK.z, step(uFz, aU)))) * smoothstep(0., .08, aU); vU = aU; vX = position.x; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const THF = `varying float vU, vX; uniform vec4 uK; uniform float uFz;
${CO}
void main(){ float x = abs(vX) * 2., n = vn(vec2(vU * 26. - uTime * 6., x * 2.)), core = 1. - smoothstep(0., .5, x + (n - .5) * .3), body = 1. - smoothstep(.4, 1., x + (n - .5) * .5);
  float tip = smoothstep(1., .9, vU);
  float fz = max(uK.z, smoothstep(uFz - .04, uFz + .01, vU)), tear = uK.w > 1. ? smoothstep(.2, .62, fbm(vec2(vU * 8. - uTime * 3.4, x * 1.7)) + .42 * (1. - x)) : 1.;   /* runde 10: frosten løper ned båndet fra munnen (uFz), og ilden er revet i tunger */
  vec3 warm = (vec3(1., .3, .05) * body + vec3(1., .78, .36) * core) * (.7 + .5 * n), ice = vec3(.5, .72, .9) * body + vec3(.9, .97, 1.) * core;
  gl_FragColor = vec4((mix(warm * tear, ice * (uK.w > 1. ? .5 : 1.), fz) + vec3(.6, .8, .95) * exp(-pow((vU - uFz) / .03, 2.)) * body * .6) * uK.y * tip, 0.); }`;

  /* Snøen (lys oppå): flak i en boks rundt kameraet. De flytter seg sammen (uOff er veien de har drevet, regnet fra filmens tid), så de kan henge stille i lufta,
     dras mot ham og blåses bort. Bålet farger de nærmeste. */
  const SNV = `attribute vec3 aP; attribute float aS; varying vec3 vC; varying float vA; uniform vec3 uBox, uOff, uFireC; uniform vec4 uFire, uSn; uniform float uTime;
void main(){ vec3 p = aP * uBox + uOff * (.75 + .5 * aS); p.x += sin(uTime * .9 + aS * 40.) * .12 * uSn.y; p.z += cos(uTime * .7 + aS * 23.) * .12 * uSn.y;
  p = mod(p - cameraPosition + uBox * .5, uBox) - uBox * .5 + cameraPosition; vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float dc = -mv.z;
  gl_PointSize = clamp(uSn.z * (.6 + .8 * aS) / max(dc, .3), 1., 9.);
  vec3 Lp = uFire.xyz - p; float lf = uFire.w / (1. + dot(Lp, Lp) * .05); vC = vec3(.2, .25, .33) + uFireC * lf * 1.4;
  vA = uSn.x * smoothstep(.4, 1.6, dc) * (1. - smoothstep(uBox.x * .32, uBox.x * .5, dc)) * step(0., p.y); }`;
  const SNF = `varying vec3 vC; varying float vA;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; gl_FragColor = vec4(vC * vA * (1. - r), 0.); }`;

  /* ---------- Byggeklosser ---------- */
  const merge = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0]; n += g.attributes.position.count; return [g, p[1] || 0]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Kk = new Float32Array(n); let o = 0;
    for (const [g, k] of gs) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(k, o, o + c); o += c; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('aK', new T.BufferAttribute(Kk, 1)); return out; };
  const inst = (T, g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
    for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; };
  const TRSPOT = [-3.2, 9.6], STAMP = [8.6, -6.4], GLC = [6.4, -7.4], CAMW = [-0.5, 1.35, 17.2];   /* der treneren står til slutt · stampet (midten i Glaciate) · kameraet i det vide bildet */

  /* trærne: en ring rundt lysningen, tettere utover, ingen i gata og ingen i veien for kameraene */
  const TREES = (() => { const L = []; for (let i = 0; L.length < 250 && i < 900; i++) { const a = rnd(i, 1) * TAU, r = 19 + 96 * Math.pow(rnd(i, 2), 0.72), x = cos(a) * r, z = sin(a) * r;
      if (z < -9 && abs(x - LANE) < 8.2 + 0.03 * abs(z)) continue; if (z > 6 && abs(x + 9) < 9 && z < 40) continue;   /* gata · bak kameraene */
      L.push([x, z, 8.5 + 8 * rnd(i, 3) * (0.6 + 0.4 * min(1, r / 60)), rnd(i, 4)]); }
    [[3.0, -16.5, 11.5], [5.3, -23.6, 13], [13.6, -18.5, 12.5], [14.8, -26, 14], [3.8, -31.5, 14.5], [0.6, -12.5, 9.5], [15.6, -11, 11], [0.5, -27, 13], [17.4, -34, 14.5], [1.2, -37, 12], [16.8, -44, 15], [-0.4, -50, 13.5], [17.6, -58, 14], [0.8, -66, 15], [16.6, -74, 13]].forEach((q, i) => L.push([q[0], q[1], q[2], rnd(i, 77)]));   /* langs gata */
    return L; })();

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const LU = S.LU = { uFire: K.uv(V4(0, 0.9, 0, 1)), uFireC: K.uv(V3(...FIREC)), uAd: K.uv(V3(...AUR)), uAur: K.uv(0.5) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen */
    S.SKY = { uAu: K.uv(V4(0.5, 0, 0, 0)) }; S.sky = addM(new T.SphereGeometry(300, 40, 24), sh(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* bakken */
    S.GU = { uFr: K.uv([0, 1, 2, 3, 4, 5].map(() => V4(0, 0, 0, 0))), uGl: K.uv(V4(GLC[0], GLC[1], 0, 0)), uFt: K.uv(V4(0, 0, 0, 0)), uFtK: K.uv(V4(0, 0, 0, 0)) }; S.gnd = addM(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), sh(VSD, GRF, S.GU));
    /* trærne: stamme og seks skjørt som henger */
    { const parts = [[new T.CylinderGeometry(0.012, 0.03, 1, 5).translate(0, 0.5, 0), 0]]; for (let i = 0; i < 6; i++) { const y0 = 0.2 + i * 0.128, r = 0.21 * (1 - i / 7.2), h = 0.27; parts.push([new T.ConeGeometry(r, h, 7, 1, true).translate(0, y0 + h / 2, 0), 1]); }
      const g0 = merge(T, parts), n = TREES.length, A = new Float32Array(n * 4); TREES.forEach((q, i) => A.set(q, i * 4));
      S.TU = { uWd: K.uv(V4(0.2, 1, 0.02, 0)), uShk: K.uv(V4(0, 0, 1, 0)), uRm: K.uv(V4(-200, 14, 1, 0)) }; S.trees = addM(inst(T, g0, n, { aP: [A, 4] }), sh(TRV, TRF, S.TU, { side: T.DoubleSide })); }
    /* leiren: vedkubbene, steinringen, en stokk å sitte på, sekken og teltet */
    const ob = (c, sn, em) => sh(VSD, OBF, { uC: K.uv(K.u3(c)), uSn: K.uv(sn || 0), uEm: K.uv(em || 0), uRime: K.uv(0) }, { side: T.DoubleSide });
    { const wood = ob('#2a1c14', 0, 1.3), stone = ob('#3a3c44', 0.5), bark = ob('#30241c', 0.9), cloth = ob('#5a4a34', 0.7), pack = ob('#3c5a46', 0.4); S.rime = { wood, stone, bark, cloth, pack };
      S.logs = [0, 1, 2, 3].map(i => { const m = addM(new T.CylinderGeometry(0.07, 0.085, 0.95, 6), wood, 0, 0.16, 0); m.rotation.set(PI / 2 - 0.42, i * PI / 2 + 0.4, 0, 'YXZ'); m.position.set(sin(i * PI / 2 + 0.4) * -0.16, 0.2, cos(i * PI / 2 + 0.4) * -0.16); return m; });
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, m = K.boulder(0.16 + 0.07 * rnd(i, 21), 30 + i, { d: 1, j: 0.25, sy: 0.7, mat: stone }); m.position.set(cos(a) * 0.72, 0.05, sin(a) * 0.72); m.frustumCulled = false; S.scene.add(m); }
      { const m = addM(new T.CylinderGeometry(0.17, 0.19, 1.7, 7), bark, -2.0, 0.17, 1.9); m.rotation.set(0, 0.5, PI / 2, 'YXZ'); }
      { const m = addM(new T.BoxGeometry(0.42, 0.52, 0.3), pack, -2.55, 0.26, 0.75); m.rotation.y = 0.5; }
      { const g = new T.CylinderGeometry(1.25, 1.25, 2.3, 3, 1).rotateZ(PI / 2).rotateX(PI / 6), m = addM(g, cloth, -4.6, 0.62, 8.2); m.rotation.y = -1.14; }   /* gavlen mot det siste bildets kamera, så det leses som et telt */
      for (let i = 0; i < 14; i++) { const a = rnd(i, 41) * TAU, r = 9 + 22 * rnd(i, 42), x = cos(a) * r, z = sin(a) * r; if ((abs(x - LANE) < 6 && z < -6) || (z > 4 && abs(x + 2) < 9)) continue; const m = K.boulder(0.5 + 1.2 * rnd(i, 43), 60 + i, { d: 1, j: 0.22, sy: 0.55, flat: 1, mat: stone }); m.position.set(x, 0.1, z); m.frustumCulled = false; S.scene.add(m); } }
    S.wall = addM(new T.BoxGeometry(90, 7.5, 1.4), ob('#20242c', 0.5), 4, 3.75, -13); S.wall.visible = false;
    /* flammen og tråden */
    S.FL = { uFl: K.uv(V4(1.3, 0.9, 1, 0)), uLn: K.uv(V3(0, 0, 0)), uRt: K.uv(V3(1, 0, 0)), uV9: K.uv(1) }; S.flame = addM(new T.PlaneGeometry(1, 1, 4, 12).translate(0, 0.5, 0), K.shader(FLV, FLF, S.FL, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))); S.flame.renderOrder = 6;
    { const N = 56, P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = i / N; if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I);
      S.TH = { uA: K.uv(V3(0, 1, 0)), uB: K.uv(V3(0, 4, 0)), uC: K.uv(V3(0, 8, 0)), uK: K.uv(V4(0, 0, 0, 0.5)), uFz: K.uv(9) }; S.thread = addM(g, K.shader(THV, THF, S.TH, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.thread.renderOrder = 7; }
    /* isen: en skjev kile (fem sider), brukt til Glaciate og til den frosne flammen */
    const kile = new T.LatheGeometry([[0.001, 0], [1, 0], [0.86, 0.5], [0.42, 0.87], [0.001, 1]].map(q => new T.Vector2(q[0], q[1])), 5);
    { const L = []; for (let i = 0; L.length < 270 && i < 1400; i++) { const a = rnd(i, 101) * TAU, f = Math.pow(rnd(i, 102), 0.8), r = 4.6 + 44 * f, dx = cos(a), dz = sin(a), x = GLC[0] + dx * r, z = GLC[1] + dz * r;
        const dTr = Math.hypot(x - TRSPOT[0], z - TRSPOT[1]), dFi = Math.hypot(x, z), cdx = CAMW[0] - GLC[0], cdz = CAMW[2] - GLC[1], cl = Math.hypot(cdx, cdz), toC = (dx * cdx + dz * cdz) / cl;
        if (dTr < 3.4 || dFi < 2.6 || Math.hypot(x - CAMW[0], z - CAMW[2]) < 6) continue; if ((toC < -0.35 && r < 30) || (toC > 0.55 && r > 7)) continue;   /* åpent rett bak ham sett fra kampens kamera (Jazz 8.12: ingenting bak som konkurrerer) */
        let h = mix(2.4, 13.5, sm5((r - 5) / 12)) * mix(1, 0.5, sm5((r - 24) / 22)) * (0.55 + 0.75 * rnd(i, 103)); if (toC > 0.15) h *= mix(1, 0.2, sm5((toC - 0.15) / 0.5)); if (dFi < 6) h = min(h, 1.5); if (r < 12) h *= 1.7;
        const tl = (0.22 + 0.34 * rnd(i, 104)) * (r < 8.5 ? 1.5 : 1); L.push([x, z, h, rnd(i, 105), dx * tl, dz * tl, 0.02 + r / 50 + 0.07 * rnd(i, 106), rnd(i, 107) * TAU]); }
      const n = L.length, A = new Float32Array(n * 4), D = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); D.set(q.slice(4, 8), i * 4); });
      S.IU = { uT: K.uv(-1), uFl: K.uv(0) }; S.spikes = addM(inst(T, kile, n, { aP: [A, 4], aD: [D, 4] }), sh(ICV, ICF, S.IU, { side: T.DoubleSide })); S.spikeL = L; }
    { const Lf = [[0, 0, 1.9, 0.2, 0.34, -0.3, 0, 0.3], [0.2, 0.12, 1.3, 0.5, 0.5, -0.1, 0.03, 1.2], [-0.2, 0.1, 1.05, 0.7, 0.1, -0.5, 0.05, 2.5], [0.1, -0.2, 1.5, 0.9, 0.45, -0.45, 0.02, 4], [-0.15, -0.12, 0.7, 0.3, -0.2, -0.2, 0.06, 5], [0.28, -0.05, 0.6, 0.1, 0.6, 0.1, 0.07, 0.8], [0, 0.24, 0.5, 0.6, -0.1, 0.3, 0.08, 3.3]];
      const n = Lf.length, A = new Float32Array(n * 4), D = new Float32Array(n * 4); Lf.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); D.set(q.slice(4, 8), i * 4); });
      S.FU = { uT: K.uv(-1), uFl: K.uv(0) }; S.fflame = addM(inst(T, kile, n, { aP: [A, 4], aD: [D, 4] }), sh(ICV.replace('aP.z * (.11 + .07 * fract(sd * 9.1))', 'aP.z * (.085 + .05 * fract(sd * 9.1))'), ICF, S.FU, { side: T.DoubleSide })); }
    /* snøen */
    { const n = 1100, P = new Float32Array(n * 3), A = new Float32Array(n); for (let i = 0; i < n; i++) { P.set([rnd(i, 11), rnd(i, 12), rnd(i, 13)], i * 3); A[i] = rnd(i, 14); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aP', new T.BufferAttribute(P, 3)); g.setAttribute('aS', new T.BufferAttribute(A, 1));
      S.SN = { uBox: K.uv(V3(44, 20, 44)), uOff: K.uv(V3(0, 0, 0)), uSn: K.uv(V4(0.55, 1, 150, 0)) }; S.snow = new T.Points(g, sh(SNV, SNF, S.SN, K.blend.add())); S.snow.frustumCulled = false; S.snow.renderOrder = 8; S.scene.add(S.snow); }
    /* dis, pust og snøføyke (store, myke flekker: få, så det går i 60) */
    const MC = ['#52617a', '#394558', '#1e2531'], MD = ['#34405200'.slice(0, 7), '#28313f', '#181d27'], pf = (n, init, o) => { const m = K.pts(n, init, Object.assign({ px: 180, c: MC, fade: 0.35, a: 0.42, sz0: 0.5, sz1: 1.6, shade: 1 }, o)); m.renderOrder = 4; S.scene.add(m); return m; };
    S.mAmb = pf(40, i => { const a = rnd(i, 201) * TAU, r = 6 + 34 * rnd(i, 202); return { p: [cos(a) * r - 6, 0.5 + 1.2 * rnd(i, 203), sin(a) * r - 4], v: [0.35 + 0.3 * rnd(i, 204), 0.02, 0.12], s: rnd(i, 205), b: 26 * rnd(i, 206), l: 26, z: 8 + 7 * rnd(i, 207) }; }, { loop: 1, c: MD, a: 0.3, fade: 0.5, sz0: 0.8, sz1: 1.3 });
    S.mPlume = pf(44, i => ({ p: [8.4 + 1.6 * (rnd(i, 211) - 0.5), 14.5 + 1.5 * rnd(i, 212), -27 + 1.6 * (rnd(i, 213) - 0.5)], v: [0.4 + 0.8 * rnd(i, 214), 1.2 + 1.6 * rnd(i, 215), 2.2 + 2.4 * rnd(i, 216)], s: rnd(i, 217), b: 2.2 * rnd(i, 218), l: 3.2 + 2 * rnd(i, 219), z: 0.9 + 0.9 * rnd(i, 220) }), { t0: 10.9, drag: 1.1, a: 0.26, sz0: 0.4, sz1: 2.6 });
    S.mGust = pf(64, i => ({ p: [-26 + 60 * rnd(i, 221), 0.6 + 7 * rnd(i, 222) * rnd(i, 229), -40 + 22 * rnd(i, 223)], v: [-3 + 2.4 * (rnd(i, 224) - 0.5), 0.5 * rnd(i, 225), 15 + 7 * rnd(i, 226)], s: rnd(i, 227), b: 0.5 * rnd(i, 228), l: 2.3 + 1.2 * rnd(i, 230), z: 6 + 6 * rnd(i, 231) }), { t0: Q.STING - 0.9, drag: 0.5, a: 0.26, c: MD, sz0: 0.7, sz1: 1.8 });
    S.mStep = [7, 8, 9, 10, 11].map((fi, k) => { const q = FFA()[fi], big = k >= 3; return pf(big ? 34 : 22, i => { const a = rnd(i, 240 + k) * TAU, r = 1.5 + 2.6 * rnd(i, 250 + k), sp = (big ? 7 : 5) + 5 * rnd(i, 260 + k); return { p: [q[2] + cos(a) * r, 0.3 + 0.5 * rnd(i, 270 + k), q[3] + sin(a) * r + 1.2], v: [cos(a) * sp, 1.1 + 1.6 * rnd(i, 280 + k), sin(a) * sp], s: rnd(i, 290 + k), b: 0.05 * rnd(i, 300 + k), l: 1.9 + 1.2 * rnd(i, 310 + k), z: 4 + 4 * rnd(i, 320 + k) }; }, { t0: q[0], drag: 1.5, a: 0.5, sz0: 0.5, sz1: 2.2 }); });
    S.mFall = [7, 8, 9].map((fi, k) => { const q = FF[fi]; return pf(28, i => ({ p: [q[2] + (rnd(i, 330 + k) > 0.5 ? 8.5 : -8) + 3 * (rnd(i, 331 + k) - 0.5), 7 + 5 * rnd(i, 332 + k), q[3] + 14 * (rnd(i, 333 + k) - 0.5)], v: [0.4 * (rnd(i, 334 + k) - 0.5), -0.6, 0.3], s: rnd(i, 335 + k), b: 0.1 + 0.5 * rnd(i, 336 + k), l: 1.6 + 0.6 * rnd(i, 337 + k), z: 0.7 + 0.8 * rnd(i, 338 + k) }), { t0: q[0], g: 7, a: 0.3, c: ['#6c7c94', '#4a586e', '#2a3340'], sz0: 0.7, sz1: 1.5 }); });
    S.mLeakA = pf(56, i => ({ p: [6.6 + 4.4 * (rnd(i, 341) - 0.5), 5 + 8.5 * rnd(i, 342), -7.4 + 5 * (rnd(i, 343) - 0.5)], v: [1.6 * (rnd(i, 344) - 0.5), -2.6 - 2.2 * rnd(i, 345), 1.6 * (rnd(i, 346) - 0.5)], s: rnd(i, 347), b: 3.0 * rnd(i, 348), l: 1.5 + 0.7 * rnd(i, 349), z: 4 + 3 * rnd(i, 350) }), { t0: Q.LEAK + 0.05, g: 1.5, a: 0.46, c: ['#7488a4', '#4c5c74', '#2a3442'], sz0: 0.5, sz1: 1.9, fade: 0.3 });
    S.mLeakB = pf(70, i => { const a = rnd(i, 351) * TAU, r = 1 + 3.2 * rnd(i, 352), sp = 2.6 + 3.6 * rnd(i, 353); return { p: [6.6 + cos(a) * r, 0.5 + 0.7 * rnd(i, 354), -8 + sin(a) * r], v: [cos(a) * sp, 0.08, sin(a) * sp], s: rnd(i, 355), b: 0.25 + 3.0 * rnd(i, 356), l: 3.4 + 1.4 * rnd(i, 357), z: 7 + 6 * rnd(i, 358) }; }, { t0: Q.LEAK + 0.05, drag: 0.8, a: 0.48, sz0: 0.5, sz1: 1.9, fade: 0.3 });
    S.mRoar = pf(96, i => { const a = rnd(i, 361) * TAU, r = 2 + 5 * rnd(i, 362), sp = 15 + 17 * rnd(i, 363); return { p: [GLC[0] + cos(a) * r, 0.4 + 0.9 * rnd(i, 364), GLC[1] + sin(a) * r], v: [cos(a) * sp, 0.3 + 1.0 * rnd(i, 365), sin(a) * sp], s: rnd(i, 366), b: 0.12 * rnd(i, 367), l: 1.9 + 1.3 * rnd(i, 368), z: 7 + 8 * rnd(i, 369) }; }, { t0: Q.ROAR, drag: 1.5, a: 0.24, c: ['#5c6e88', '#3c4a5e', '#20262f'], sz0: 0.5, sz1: 2.1, fade: 0.25 });
    /* glør fra bålet (lys oppå) */
    S.embers = K.pts(24, i => ({ p: [0.3 * (rnd(i, 371) - 0.5), 0.35, 0.3 * (rnd(i, 372) - 0.5)], v: [0.5 * (rnd(i, 373) - 0.5), 1.1 + 1.4 * rnd(i, 374), 0.5 * (rnd(i, 375) - 0.5)], s: rnd(i, 376), b: 2 * rnd(i, 377), l: 1.1 + 0.9 * rnd(i, 378), z: 0.5 + 0.5 * rnd(i, 379) }), { loop: 1, add: 1, px: 22, c: ['#ffd27a', '#ff8a30', '#a02a08'], sway: 0.1, fade: 0.5 }); S.embers.renderOrder = 7; S.scene.add(S.embers);
    /* ---- Runde 7 (Fable): skumlere. Frostrøyken velter av kroppen hele veien, snøen virvles opp av hvert steg, snøfokket driver langs bakken fra ham mot leiren,
       snøværet tetner når han kommer, og bakken fryser til iskrystaller der han trår (og rundt stokken, sekken og teltet når kulda når dem). Alt har ham som årsak:
       ingenting av det finnes før kulda hans når leiren. Bak nøklene r6 og eldre er alt dette borte (S.r7). ---- */
    S.r7 = [];
    { const M7 = MOT[7], F7 = FF7, CB = ['#8598b4', '#56667f', '#2a3340'];
      S.r7.push(pf(300, i => { const b = 24.2 * rnd(i, 601), h = M7.hip(12.4 + b), up = rnd(i, 602); return { p: [h[0] + 7.5 * (rnd(i, 603) - 0.5), 2.5 + 9 * up, h[2] + 7 * (rnd(i, 604) - 0.5) - 1], v: [1.6 * (rnd(i, 605) - 0.5) - 0.3, -0.9 - 1.5 * up, 0.9 * (rnd(i, 606) - 0.5)], s: rnd(i, 607), b, l: 2.6 + 1.6 * rnd(i, 608), z: 5 + 5 * rnd(i, 609) }; }, { t0: 12.4, drag: 0.9, a: 0.5, c: CB, sz0: 0.45, sz1: 2.2, fade: 0.3 }));
      S.r7.push(pf(6 * 46, i => { const k = floor(i / 46), q = F7[7 + k], a = rnd(i, 611) * TAU, r = 0.8 + 2.2 * rnd(i, 612), sp = 2.5 + 6 * rnd(i, 613), big = k >= 3 ? 1.3 : 1; return { p: [q[2] + cos(a) * r, 0.2, q[3] + 1.2 + sin(a) * r], v: [cos(a) * sp * big, (4 + 7 * rnd(i, 614)) * big, sin(a) * sp * big + 1.5], s: rnd(i, 615), b: q[0] - F7[7][0] + 0.12 * rnd(i, 616), l: 1.3 + 0.9 * rnd(i, 617), z: 0.7 + 1.1 * rnd(i, 618) }; }, { t0: F7[7][0], g: 11, drag: 0.6, a: 0.75, c: ['#c4d2e8', '#8497b3', '#46546a'], sz0: 0.8, sz1: 1.5, fade: 0.45, px: 120, floor: 0 }));
      S.r7.push(pf(150, i => ({ p: [-24 + 52 * rnd(i, 621), 0.25 + 0.9 * rnd(i, 622) * rnd(i, 623), -46 + 44 * rnd(i, 624)], v: [-1.4 + 1.2 * (rnd(i, 625) - 0.5), 0.06, 6 + 5 * rnd(i, 626)], s: rnd(i, 627), b: 23.5 * rnd(i, 628), l: 3.5 + 2 * rnd(i, 629), z: 3 + 3 * rnd(i, 630) }), { t0: 13.1, a: 0.22, c: MC, sz0: 0.9, sz1: 1.6, fade: 0.4 }));
      /* snøværet tetner: et andre, nærmere lag som følger det første (og henger stille med det når flammen fryser) */
      { const n = 900, P = new Float32Array(n * 3), A = new Float32Array(n); for (let i = 0; i < n; i++) { P.set([rnd(i, 651), rnd(i, 652), rnd(i, 653)], i * 3); A[i] = rnd(i, 654); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aP', new T.BufferAttribute(P, 3)); g.setAttribute('aS', new T.BufferAttribute(A, 1));
        S.SN2 = { uBox: K.uv(V3(30, 16, 30)), uOff: K.uv(V3(0, 0, 0)), uSn: K.uv(V4(0, 1, 230, 0)) }; S.snow2 = new T.Points(g, sh(SNV, SNF, S.SN2, K.blend.add())); S.snow2.frustumCulled = false; S.snow2.renderOrder = 8; S.scene.add(S.snow2); S.r7.push(S.snow2); }
      /* iskrystallene: en krans rundt hvert nedslag, og rundt stokken, sekken og teltet. aD.z = filmtiden den skyter opp */
      { const L = []; for (let k = 4; k <= 12; k++) { const q = F7[k], n = k >= 10 ? 13 : 10; for (let j = 0; j < n; j++) { const sd = k * 31 + j, a = (j + rnd(sd, 641)) / n * TAU, r = 1.5 + 1.3 * rnd(sd, 642), h = (0.5 + 1.1 * rnd(sd, 643)) * (k >= 10 ? 1.25 : 1); L.push([q[2] + cos(a) * r, q[3] + 1.0 + sin(a) * r * 1.25, h, rnd(sd, 644), cos(a) * 0.4, sin(a) * 0.4, q[0] + 0.05 + 0.5 * rnd(sd, 645), rnd(sd, 646) * TAU]); } }
        [[-2.0, 1.9, 1.1, 23.3, 7, 0.55], [-2.55, 0.75, 0.5, 24.4, 5, 0.6], [-4.6, 8.2, 1.7, 26.2, 9, 1.2], [0, 0, 1.0, Q.FREEZE + 0.05, 8, 0.45]].forEach((c, ci) => { for (let j = 0; j < c[4]; j++) { const sd = 900 + ci * 17 + j, a = (j + rnd(sd, 661)) / c[4] * TAU, r = c[2] * (0.7 + 0.5 * rnd(sd, 662)); L.push([c[0] + cos(a) * r, c[1] + sin(a) * r, c[5] * (0.6 + 0.8 * rnd(sd, 663)), rnd(sd, 664), cos(a) * 0.3, sin(a) * 0.3, c[3] + 1.6 * rnd(sd, 665), rnd(sd, 666) * TAU]); } });
        const n = L.length, A = new Float32Array(n * 4), D = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); D.set(q.slice(4, 8), i * 4); });
        S.FR = { uT: K.uv(-1), uFl: K.uv(0) }; S.frost = addM(inst(T, kile, n, { aP: [A, 4], aD: [D, 4] }), sh(ICV, ICF, S.FR, { side: T.DoubleSide })); S.r7.push(S.frost); } }
    /* ---- Runde 9 (Fable): tettere og kaldere. Mer frostrøyk fra kroppen (blåere, fra brystet og vingene), et lag snøfokk inne i leiren, glør som stiger høyt og dør,
       og Glaciate med mer kraft: isstøv som skytes ut langs bakken på brølet, og en tung, kald sky som velter etter og blir liggende. Borte bak nøkkelen r8 (S.r9). ---- */
    { const BV = `varying vec3 vW; varying vec2 vQ; void main(){ vQ = vec2(uv.x * 2. - 1., uv.y); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
      const BF = `varying vec3 vW; varying vec2 vQ; uniform float uA, uTb, uSd, uH, uAur; uniform vec2 uRx; uniform vec3 uHp, uCa, uCb, uFireC; uniform vec4 uFire;
${K.GLSL.COMMON}
void main(){ float x = dot(vW.xz, uRx), xh = dot(uHp.xz, uRx); vec2 p = vec2(x * .05 + uSd * 7.3 - uTb * .05, vW.y * .1 + uTb * .012), w = vec2(fbm(p * 1.2 + 3.1), fbm(p * 1.2 + vec2(9.2, 4.7))) - .5;
  float n = fbm(p * 1.5 + w * 1.7), n2 = fbm(p * vec2(3.4, 6.2) + w * 2.4 + vec2(-uTb * .07, uTb * .03));
  float top = uH * mix(.42, 1.15, vn(vec2(x * .045 + uSd * 3.7 - uTb * .02, 2.))) * mix(.42, 1., exp(-pow((x - xh + 2.) / 18., 2.))), h = vW.y / top;   /* banken er høyest der han er, og toppen er ujevn */
  float d = smoothstep(.16, .8, n * .8 + n2 * .5 + (1. - h) * .5 - .4) * (1. - smoothstep(.4, 1.05, h + (n - .5) * .7)) * smoothstep(-1.6, .5, vW.y);
  d *= mix(.2, 1., exp(-pow((x - xh) / 30., 2.))) * (1. - smoothstep(.82, 1., abs(vQ.x)));   /* bred: dør langsomt ut til sidene, aldri en skive */
  vec3 col = mix(uCb, uCa, clamp(n2 * .75 + n * .35 - .12 + .25 * (1. - h), 0., 1.)) + vec3(.03, .11, .1) * uAur * smoothstep(.15, .9, h);
  vec3 L = uFire.xyz - vW; col += uFireC * uFire.w * .05 / (1. + dot(L, L) / 90.);
  float a = d * uA; gl_FragColor = vec4(col * a, a); }`;
      S.bank = [0, 1, 2].map(i => { const g = new T.PlaneGeometry(170, 36, 1, 1); g.translate(0, 16.8, 0); const m = new T.Mesh(g, sh(BV, BF, { uA: K.uv(0), uTb: K.uv(0), uSd: K.uv(0.31 + i * 0.47), uH: K.uv([29, 32, 20][i]), uRx: K.uv(new T.Vector2(1, 0)), uHp: K.uv(V3(0, 0, 0)), uCa: K.uv(K.u3(['#8fa3c6', '#7a8db0', '#62759a'][i])), uCb: K.uv(K.u3(['#37445c', '#2e3a50', '#253044'][i])) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4 - i; m.visible = false; S.scene.add(m); return m; }); }
    S.r9 = [];
    { const M8 = MOT[8], CK = ['#93a9c9', '#5a6e8e', '#283242'];
      S.r9.push(pf(190, i => { const b = 24 * rnd(i, 701), h = M8.hip(12.6 + b), up = rnd(i, 702); return { p: [h[0] + 6 * (rnd(i, 703) - 0.5), 5 + 8.5 * up, h[2] + 6 * (rnd(i, 704) - 0.5) + 0.5], v: [1.2 * (rnd(i, 705) - 0.5) - 0.2, -1.6 - 1.6 * up, 0.8 * (rnd(i, 706) - 0.5) + 0.3], s: rnd(i, 707), b, l: 2.8 + 1.6 * rnd(i, 708), z: 4 + 4.5 * rnd(i, 709) }; }, { t0: 12.6, drag: 0.8, a: 0.4, c: CK, sz0: 0.4, sz1: 2.3, fade: 0.3 }));
      S.r9.push(pf(120, i => ({ p: [-16 + 36 * rnd(i, 711), 0.2 + 0.7 * rnd(i, 712) * rnd(i, 713), -20 + 30 * rnd(i, 714)], v: [-1.6 + 1.0 * (rnd(i, 715) - 0.5), 0.05, 2.6 + 2.4 * rnd(i, 716)], s: rnd(i, 717), b: 21 * rnd(i, 718), l: 4 + 2.5 * rnd(i, 719), z: 3.5 + 3.5 * rnd(i, 720) }), { t0: 15.5, a: 0.2, c: MC, sz0: 0.8, sz1: 1.7, fade: 0.4 }));
      S.emb9 = K.pts(64, i => ({ p: [0.42 * (rnd(i, 721) - 0.5), 0.3 + 0.5 * rnd(i, 722), 0.42 * (rnd(i, 723) - 0.5)], v: [0.7 * (rnd(i, 724) - 0.5), 1.3 + 2.3 * rnd(i, 725), 0.7 * (rnd(i, 726) - 0.5)], s: rnd(i, 727), b: 3 * rnd(i, 728), l: 1.3 + 1.6 * rnd(i, 729), z: 0.35 + 0.6 * rnd(i, 730) * rnd(i, 731) }), { loop: 1, add: 1, px: 22, c: ['#ffe9a8', '#ff7a22', '#6a1404'], sway: 0.16, fade: 0.3 }); S.emb9.renderOrder = 7; S.emb9.frustumCulled = false; S.scene.add(S.emb9);
      const dust = K.pts(170, i => { const a = rnd(i, 741) * TAU, sp = 20 + 30 * rnd(i, 742); return { p: [GLC[0] + cos(a) * 2.5, 0.3 + 2.6 * rnd(i, 743) * rnd(i, 744), GLC[1] + sin(a) * 2.5], v: [cos(a) * sp, 1 + 7 * rnd(i, 745) * rnd(i, 746), sin(a) * sp], s: rnd(i, 747), b: 0.02 + 0.1 * rnd(i, 748), l: 0.7 + 0.9 * rnd(i, 749), z: 0.7 + 1.5 * rnd(i, 750) }; }, { t0: Q.ROAR, drag: 1.3, add: 1, px: 34, c: ['#e8f6ff', '#86c4ee', '#1c4468'], fade: 0.25, a: 0.85 }); dust.renderOrder = 7; dust.frustumCulled = false; S.scene.add(dust); S.r9.push(dust);
      S.r9.push(pf(70, i => { const a = rnd(i, 751) * TAU, r = 3 + 5 * rnd(i, 752), sp = 9 + 10 * rnd(i, 753); return { p: [GLC[0] + cos(a) * r, 0.3 + 0.9 * rnd(i, 754), GLC[1] + sin(a) * r], v: [cos(a) * sp, 0.15 + 0.5 * rnd(i, 755), sin(a) * sp], s: rnd(i, 756), b: 0.25 * rnd(i, 757), l: 1.8 + 1.2 * rnd(i, 758), z: 5 + 4 * rnd(i, 759) }; }, { t0: Q.ROAR + 0.05, drag: 1.6, a: 0.26, c: ['#6c82a4', '#44546e', '#1c232e'], sz0: 0.6, sz1: 1.9, fade: 0.25 })); }   /* lavt langs bakken, så isveggen bak står fri */
    S.H = { sh, addM, kile };   /* runde 10 bygger videre med de samme hjelperne (build10) */
  };


  /* Figurene får bålet som punktlys i tre harde trinn, og rimet som brer seg over kroppen når kulda slår ut av ham (uRi: midten og radien i figurens egne mål,
     uRiK: styrke og den lyse kanten mens det vokser). Lagt inn i figurens egne materialer, ikke i motoren (teknikken fra figLights i c3/384.js). */
  const figPatch = (T, f, rimT) => { const U = { uPl: K.uv(new T.Vector4(0, 0.9, 0, 0)), uPlC: K.uv(new T.Vector3(...FIREC)), uRi: K.uv(new T.Vector4(0, 4.4, 0.4, 0)), uRiK: K.uv(new T.Vector2(0, 0)), uAuC: K.uv(new T.Vector3(0, 0, 0)), uSno: K.uv(new T.Vector2(0, 0)), uRimT: K.uv(0.56) }, a = 'vec3 col = base * lit;';   /* runde 10: uSno = snøen som ligger på det som vender opp (mengde, hvor mye som har rast av), uRimT = hvor bred kanten fra nordlyset er */
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uRi; uniform vec3 uPlC, uAuC; uniform vec2 uRiK, uSno; uniform float uRimT;\nvoid main(){').replace(a, `float sn10 = step(.5, N.y * .85 + (vn3(vO * 1.3 + 3.) - .5) * .5 + (vn3(vO * 4.7) - .5) * .16 - uSno.y) * uSno.x; vec3 b10 = mix(base, vec3(.56, .67, .84) * (.72 + .3 * lum), sn10); vec3 col = b10 * lit; col += b10 * uAuC * tn; { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .022); col += b10 * uPlC * (step(.085, lq) * .14 + step(.2, lq) * .26 + step(.42, lq) * .5);
        float rd = distance(vO, uRi.xyz) + (vn3(vO * 1.1) - .5) * 2.4, rk = step(rd, uRi.w) * (.5 + .22 * step(.5, N.y + vn3(vO * 5.) * .5)), re = step(abs(rd - uRi.w), .045) * uRiK.y * step(.001, uRi.w) * .7;
        col = mix(col, vec3(.66, .8, .95) * (.55 + .5 * lum) * (lit * 1.7 + .02), rk * uRiK.x); col = mix(col, vec3(.78, .93, 1.), re); }`);
      m.fragmentShader = m.fragmentShader.replace('float rim = step(.56, ', rimT ? 'float rim = step(' + rimT + ', ' : 'float rim = step(uRimT, ');
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const LDIR = nrm([0.22, 0, -0.975]);   /* fra bålet mot gata */
  /* bålets styrke: det blir mindre mens han drar lufta til seg, kastet slår det nesten ut, det skvetter for hvert steg, flammer opp når han drar i det, og er borte når det fryser */
  const fireI = t => { let v = 1 - 0.25 * sm5((t - 9.5) / 3.0); const g = t - Q.STING; if (g > 0) v = mix(0.16, 0.72, sm5((g - 1.1) / 0.9)) + 0.84 * max(0, 1 - g / 0.16) * 0.75;
    for (const q of Q.STEP) { const a = t - q; if (a > 0 && a < 0.7) v *= 1 - 0.28 * (1 - a / 0.7); }
    { const a = t - Q.FOOT; if (a > 0) { v *= 1 - 0.45 * Math.exp(-a * 2.2); v = mix(v, 0.86, sm5((a - 0.6) / 1.3)); } }
    { const a = t - Q.DRAW; if (a > 0) v = mix(v, 1.3, sm5(a / 1.7)); }
    if (t >= Q.FREEZE) return 0; if (t > Q.FREEZE - 0.25) v *= 1 - 0.45 * sm5((t - Q.FREEZE + 0.25) / 0.25);
    return v * (1 + 0.05 * X.noise(t, 3, 6.5) + 0.04 * X.noise(t, 7, 2.3)); };
  /* flammen heller: mot ham når han drar lufta inn, flatt bort i kastet, og mot munnen hans når han drar i den */
  const leanAt = t => { const inh = sm5((t - 9.4) / 2.6) * (1 - sm5((t - 12.75) / 0.4)), g = t - Q.STING, gu = g > 0 ? 1.5 * Math.exp(-g / 0.9) + 0.25 * (1 - sm5((g - 1.2) / 1.5)) : 0, dr = sm5((t - Q.DRAW + 0.5) / 1.2);
    return [LDIR[0] * 0.55 * inh - LDIR[0] * gu + 0.35 * dr, 0, LDIR[2] * 0.55 * inh - LDIR[2] * gu - 0.3 * dr]; };
  /* snøens fart (m/s): faller stille · dras mot gata · henger · blåses over leiren · dras mot hodet hans · henger · velter ut fra ham · blåses bort i brølet */
  const snowV = t => { let v = [0.25, -0.55, 0.1]; const inh = sm5((t - 9.3) / 2.2), still = sm5((t - 12.4) / 0.5); v = mix3(v, [0.5, -0.12, -2.3], inh); v = mul(v, 1 - still);
    const g = t - Q.STING; if (g >= 0) v = mix3([0.2, -0.5, 0.6], [-4, 0.3, 16], Math.exp(-g / 0.9));
    const dr = sm5((t - Q.DRAW) / 1.0); if (dr > 0) v = mix3(v, [1.3, 1.2, -1.5], dr);
    if (t >= Q.FREEZE) v = [0, 0, 0]; const lk = t - Q.LEAK; if (lk >= 0) v = mul([-1.3, -0.25, 2.3], sm5(lk / 0.6));
    const r = t - Q.ROAR; if (r >= 0) v = mix3([0.2, -0.5, 0.25], [-10, 1.2, 21], Math.exp(-r / 0.8)); return v; };
  const SNT = (() => { const dt = 1 / 30, n = Math.ceil((Q.LEN + 3) / dt), A = [[0, 0, 0]]; for (let i = 1; i <= n; i++) A.push(add(A[i - 1], mul(snowV((i - 0.5) * dt), dt))); return t => { const x = max(0, min(n - 1e-6, t / dt)), i = floor(x); return mix3(A[i], A[i + 1], x - i); }; })();
  /* vinden i trærne: retningen (x, z) og styrken */
  const windAt = t => { const inh = sm5((t - 9.4) / 2.4) * (1 - sm5((t - 12.6) / 0.5)), g = t - Q.STING, r = t - Q.ROAR; let d = [0.2, 1], s = 0.015 + 0.01 * sin(t * 0.7);
    if (inh > 0.01) { d = [LDIR[0], LDIR[2]]; s = 0.05 * inh; } if (g >= 0) { d = [-LDIR[0], -LDIR[2]]; s = 0.5 * Math.exp(-g / 0.8) * sm5(g / 0.12) + 0.03; }
    if (r >= 0) { d = [-0.4, 0.9]; s = 0.95 * Math.exp(-r / 0.8) * sm5(r / 0.1) + 0.03; } return [d[0], d[1], s]; };
  /* nordlyset: svakt, uroes av kastet, vokser når kulda slår ut, og flammer opp i brølet */
  const aurAt = t => { const g = t - Q.STING, r = t - Q.ROAR; return [0.42 + 0.1 * sm5((t - Q.LEAK) / 2.5) + (r > 0 ? 0.85 * Math.exp(-r / 2.6) * sm5(r / 0.2) + 0.14 : 0), (g > 0 ? Math.exp(-g / 1.5) : 0) + (r > 0 ? 2.2 * Math.exp(-r / 1.6) : 0), r > 0 ? Math.exp(-r / 3.2) * sm5(r / 0.25) : 0]; };

  /* ---------- Kyurem på tiden t: føttene, hoftene, holdningen og blikket ---------- */
  const stepK = (a, b) => t => t >= a && t < b ? 1 : 0;
  const WSLOW = X.follow(t => [t < 9.9 ? 1 : 0, t >= 9.9 && t < 16.5 ? 1 : 0, t >= 16.5 && t < Q.FOOT + 0.2 ? 1 : 0, t >= Q.FOOT + 0.2 && t < Q.FOOT2 + 0.05 ? 1 : 0, t >= Q.FOOT2 + 0.05 && t < Q.ROAR + 2.5 ? 1 : 0, t >= Q.ROAR + 2.5 ? 1 : 0], { f: 0.55, z: 1, t0: 0 });   /* walk · tall · walk · stand · bow · last */
  const WREAR = X.follow(stepK(Q.LEAK, Q.ROAR - 0.1), { f: 1.25, z: 0.72, t0: Q.LEAK - 0.2 }), WROAR = X.follow(stepK(Q.ROAR - 0.1, Q.ROAR + 2.5), { f: 2.3, z: 0.78, t0: Q.ROAR - 0.3 }), WFLN = X.follow(stepK(Q.FREEZE, Q.LEAK + 0.3), { f: 3.2, z: 0.6, t0: Q.FREEZE - 0.1 });
  const LOOKW = X.follow(t => [t >= 10.6 && t < 16.6 ? 1 : 0, t >= Q.FOOT + 0.3 && t < Q.FREEZE ? 1 : 0, t >= Q.LEAK + 0.7 ? 1 : 0], { f: 0.6, z: 1, t0: 0 });   /* mot bålet fra skogkanten · mot bålet tett på · mot treneren */
  const kyPose = (S, t) => { const ws = WSLOW(t), rr = c01(WREAR(t)), ro = max(0, WROAR(t)), fl = WFLN(t);
    let W = { walk: max(0, ws[0] + ws[2]), tall: max(0, ws[1]), stand: max(0, ws[3]), bow: max(0, ws[4]), last: max(0, ws[5]) }; const o0 = blend(W), o1 = blend({ rear: 1 }), o2 = blend({ roar: 1 }), o = {};
    for (const q of PKEY) o[q] = mix(mix(o0[q], o1[q], rr), o2[q], ro); for (const q in PARR) o[q] = o0[q].map((v, i) => mix(mix(v, o1[q][i], rr), o2[q][i], ro));
    const F = [footAt(0, t), footAt(1, t)], hp = HIP(t), psi = psiAt(t), br = sin(TAU * 0.17 * t), tr = (rr * (1 - ro)) * X.noise(t, 21, 2.3);
    /* pusten, vekten over på foten som står, og skjelvet i holdet */
    const rq = rr * (1 - ro), e = { lean: 2.6 * (F[1].sw - F[0].sw) * (1 - rr) + 0.8 * tr + 5 * rq, twist: 3 * (F[0].sw - F[1].sw) * (1 - rr) + 20 * rq - 8 * ro, wu: [1.5 * br + 3 * tr + 5 * F[0].sw * (1 - rr) + 12 * rq, 1.5 * br - 3 * tr + 5 * F[1].sw * (1 - rr) - 12 * rq], tl: [-1.2 * br + 4 * fl, -1.6 * br + 6 * fl], ty: [5 * (F[0].sw - F[1].sw) + 2 * sin(TAU * 0.11 * t), 7 * (F[0].sw - F[1].sw) + 3 * sin(TAU * 0.11 * t - 0.8)], roll: 2 * tr };
    o.sp2 += 1.1 * br; o.n = o.n.map((v, i) => v + (i === 0 ? -0.9 * br : i === 3 ? 0.9 * br : 0) + (i > 2 ? -5 * fl : 0)); o.tor -= 3 * fl;   /* et rykk bakover når flammen fryser foran ansiktet */
    return { o, hw: [hp[0], bobAt(t) + 0.3 * rr, hp[2]], psi, F, e }; };
  const TRK = [[0, -1.5, 1.2], [10.9, -1.5, 1.2], [12.3, -1.9, 1.9], [13.35, -1.9, 1.9], [14.4, -2.3, 2.7], [17.5, -2.3, 2.7], [21.6, -2.9, 3.6], [22.1, -2.9, 3.6], [23.6, -3.3, 4.7], [29.1, -3.4, 5.2], [31.0, TRSPOT[0], TRSPOT[1]], [60, TRSPOT[0], TRSPOT[1]]];
  const trPos = t => { let i = 0; while (i + 2 < TRK.length && TRK[i + 1][0] <= t) i++; const a = TRK[i], b = TRK[i + 1], k = sm5((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), 0, mix(a[2], b[2], k)]; };
  const lookTgt = (S, t) => { const w = LOOKW(t), tp = trPos(t); return { w: c01(w[0] * 0.55 + w[1] * 0.9 + w[2] * 0.85), p: w[2] > 0.5 ? [tp[0], 1.2, tp[2]] : [0, 1.1, 0] }; };
  const setKy = (S, t) => { const q = kyPose(S, t), lk = lookTgt(S, t), G = S.G, T = S.T, yw = [0, 0, 0, 0, 0, 0], nk = [0, 0, 0, 0, 0, 0], DY = [0.5, 0.8, 1.1, 1.2, 1.3, 1.1], DP = [0.3, 0.6, 1.0, 1.3, 1.5, 1.3], e2 = Object.assign({}, q.e, { yaw: yw, nk });
    for (let it = 0; it < 3 && lk.w > 0.002; it++) { setBody(S, q.o, q.hw, q.psi, q.F, e2); const hp = G.Pabs('Head'), fw = new T.Vector3(0, 0, 1).applyQuaternion(G.Dabs('Head')), d = G.toFig(lk.p).sub(hp).normalize();
      let dy = Math.atan2(d.x, d.z) - Math.atan2(fw.x, fw.z); dy = Math.atan2(sin(dy), cos(dy)); const dp = Math.asin(max(-1, min(1, fw.y))) - Math.asin(max(-1, min(1, d.y)));
      for (let i = 0; i < 6; i++) { yw[i] = max(-16, min(16, yw[i] + dy / RAD * lk.w * DY[i] / 6 * 0.8)); nk[i] = max(-18, min(18, nk[i] + dp / RAD * lk.w * DP[i] / 6 * 0.8)); } }
    setBody(S, q.o, q.hw, q.psi, q.F, e2); return q; };
  /* ---------- RUNDE 3 (Opus 8.12, «Bevegelse etter Fable»; Jazz 8.12: «ufattelig stiv og bevegelsene blir veldig robot-aktig … gangen må være mer smooth også»).
     Runde 2 (Fable) ligger bak G3D.alt[646] = 'stiv'. Det nye (work/raids3d/kyurem/bevegelse.md):
     · Hver bevegelse starter i hofta og går utover: hver gruppe av ben har sin egen fjær og kommer litt etter den innenfor (hoftene → ryggen → nakken → hodet,
       og vingene, armene og halen sist, med overskudd), så ingenting flytter seg samtidig som en stiv figur (KORT «Lederen kommer av nøklene»).
     · Gangen: hoftene går jevnt (snittet av føttene over et vindu), vekten flyttes over foten som står (hofta til siden, bekkenet ruller), kroppen synker når foten
       tar vekten og løftes over den, hælen løftes før foten slipper, og foten setter seg tungt når den lander. Halen og armene svinger med, og henger etter.
     · Hendene lever: armene svinger mot beina, henger etter kroppen, rekker mot varmen, og fingrene griper, åpnes og knyttes etter det han gjør.
     · Et tungt stopp er et skjelv som vandrer fra hofta og ut (stegene, foten i lyset, frysingen og stampet), og holdet før brølet puster og dirrer under 3 Hz.
     · Vendingen mot treneren: blikket først, brystet etter, hoftene sist. Øynene lyser likt fra de åpnes. ---------- */
  const STIV = () => /(^|[^a-z0-9])stiv([^a-z0-9]|$)/.test(alt());
  const mkMot = V => {   /* V = 3: runde 3 (bak 'r3') · V = 4: runde 4, standard */
  const POSE3 = Object.assign({}, POSE, {
    /* vaktsom over trærne, men lent fram som på de offisielle bildene (runde 2 sto rakere) */
    /* som det offisielle bildet (Jazz 8.12: «ikke rett opp»): brystet dypt og lent fram, halsen fram og ned fra brystet, hodet på høyde med skuldrene */
    stand: { hipH: 7.8, tor: -30, sp2: -4, pel: -11, n: [8, 12, 14, 12, 8, 2], ny: [0, 0, 0, 0, 0, 0], w: [38, 24, -14], arm: [35, 45, 25], t: [-12, -6] },
    walk: { hipH: 7.8, tor: -30, sp2: -4, pel: -9, n: [2, 8, 12, 12, 8, 4], ny: [0, 0, 0, 0, 0, 0], w: [28, 30, -14], arm: [35, 50, 30], t: [-8, -4] },
    last: { hipH: 7.7, tor: -32, sp2: -4, pel: -11, n: [4, 10, 16, 14, 10, 4], ny: [-2, -3, -4, -4, -4, -3], w: [40, 22, -14], arm: [35, 45, 25], t: [-12, -6] },
    tall: { hipH: 8.4, tor: -38, sp2: -6, pel: -11, n: [-20, 4, 20, 24, 18, 8], ny: [0, 0, 0, 0, 0, 0], w: [32, 22, -12], arm: [32, 42, 32], t: [-14, -8] } });
  /* fjærene per gruppe: [rolig f, z, forsinkelse, holdet f, z, forsinkelse, brølet f, z, forsinkelse, rykket f, z, forsinkelse] */
  const GRP = { H: [0.62, 1, 0, 1.0, 0.75, 0, 1.6, 0.75, 0, 3.0, 0.6, 0.06], T: [0.56, 0.95, 0.1, 0.95, 0.7, 0.05, 1.5, 0.7, 0.03, 3.0, 0.55, 0.04],
    N: [0.5, 0.9, 0.2, 0.85, 0.65, 0.1, 1.4, 0.62, 0.06, 3.4, 0.5, 0], D: [0.48, 0.85, 0.3, 0.75, 0.6, 0.16, 1.3, 0.58, 0.1, 3.0, 0.5, 0],
    W: [0.45, 0.6, 0.3, 0.7, 0.45, 0.12, 1.2, 0.45, 0.07, 3.0, 0.4, 0.05], A: [0.55, 0.55, 0.25, 0.9, 0.5, 0.1, 1.4, 0.5, 0.08, 3.5, 0.45, 0.02], L: [0.4, 0.6, 0.35, 0.6, 0.5, 0.2, 1.0, 0.5, 0.12, 2.5, 0.45, 0.1] };
  const SLOWT = t => [t < 9.9 ? 1 : 0, t >= 9.9 && t < 16.5 ? 1 : 0, t >= 16.5 && t < Q.FOOT + 0.2 ? 1 : 0, t >= Q.FOOT + 0.2 && t < Q.FOOT2 + 0.05 ? 1 : 0, t >= Q.FOOT2 + 0.05 && t < Q.ROAR + 2.5 ? 1 : 0, t >= Q.ROAR + 2.5 ? 1 : 0];
  const RT = V >= 4 ? (t => t < Q.ROAR + 2.5 ? io(c01((t - Q.LEAK + 0.15) / 2.3)) : 0) : stepK(Q.LEAK, Q.ROAR - 0.42), OT = stepK(Q.ROAR - 0.42, Q.ROAR + 2.5),   /* brølet: kastet starter i hofta før lyden, og hodet er framme rett etter den (fromsoft.md 10) */
    FT = stepK(Q.FREEZE, Q.LEAK + 0.3), GF = {};
  if (V >= 4) { const R4 = { H: [1.0, 0.95, 0], T: [0.9, 0.9, 0.15], N: [0.75, 0.85, 0.3], D: [0.7, 0.85, 0.45], W: [0.7, 0.65, 0.35], A: [0.8, 0.65, 0.25], L: [0.6, 0.65, 0.4] };
    POSE3.rear = { hipH: 7.6, tor: -36, sp2: -7, pel: -9, n: [-34, -22, 20, 44, 36, 12], ny: [6, 8, 6, 0, -10, -14], w: [20, -18, -28], arm: [12, 24, 70], t: [6, 10] }; for (const k in R4) GRP[k] = GRP[k].slice(0, 3).concat(R4[k], GRP[k].slice(6)); }
  for (const k in GRP) { const g = GRP[k]; GF[k] = [X.follow(t => SLOWT(t - g[2]), { f: g[0], z: g[1], t0: 0 }), X.follow(t => RT(t - g[5]), { f: g[3], z: g[4], t0: Q.LEAK - 0.5 }), X.follow(t => OT(t - g[8]), { f: g[6], z: g[7], t0: Q.ROAR - 0.9 }), X.follow(t => FT(t - g[11]), { f: g[9], z: g[10], t0: Q.FREEZE - 0.3 })]; }
  const gpose = (k, t) => { const F = GF[k], ws = F[0](t), rr = F[1](t), ro = F[2](t), o0 = blend({ walk: max(0, ws[0] + ws[2]), tall: max(0, ws[1]), stand: max(0, ws[3]), bow: max(0, ws[4]), last: max(0, ws[5]) }, POSE3), o1 = POSE3.rear, o2 = POSE3.roar, o = { fl: F[3](t), rr, ro };
    for (const q of PKEY) o[q] = mix(mix(o0[q], o1[q], rr), o2[q], ro); for (const q in PARR) o[q] = o0[q].map((v, i) => mix(mix(v, o1[q][i], rr), o2[q][i], ro)); return o; };
  /* føttene: som runde 2, men hælen løftes 0,35 s før foten slipper (tærne står), og foten setter seg når den lander (metatarsen faller på plass over 0,28 s) */
  const TL = 1.75, PT = u => u < 0.18 ? 28 * sm5(u / 0.18) : u < 0.5 ? mix(28, 8, sm5((u - 0.18) / 0.32)) : mix(8, -8, sm5((u - 0.5) / 0.42));   /* runde 5: tærnes vipp i svingen (+ = ned): skyver fra, henger litt ned, løftes før landingen. TL: tærnes lengde (m) */
  const RO = V >= 4 ? [0.3, 0.25] : [0.45, 0.35], KS = V >= 4 ? 0.15 : 0.25, TC = V >= 4 ? 26 : 42, SWT = V >= 4 ? 1.45 : 1.6, hdg = (L, j) => psiH(L[max(0, j)][0]);
  const footAt3 = (i, t) => { const L = (V >= 7 ? FFI7 : FFI)[i]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1], sa = t - a[0], st = sa >= 0 && sa < 0.6 ? 1 - sm5(sa / 0.28) : 0;
    const pl = V >= 5 && sa >= 0 ? -8 * (1 - sm5(sa / 0.18)) : 0;   /* landingen: hælen (tåleddet) først, så slår tærne ned på 0,18 s */
    if (!b) return { cw: V >= 6 ? sm5(sa / 0.25) : 1, p: [a[2], 0, a[3]], lift: KS * st, toe: -6 * st, sw: 0, yaw: hdg(L, k) + (V >= 5 ? 0.5 * (psiH(t) - hdg(L, k)) * sm5((t - Q.ROAR + 1.6) / 1.6) : 0), pitch: pl };   /* runde 5: når han vender seg mot treneren, dreier foten som står, med på puten (ellers sto den 35° skjevt) */
    const o = b[4] || {}, Ts = min(o.ts || SWT, b[0] - a[0] - 0.08), u = (t - (b[0] - Ts)) / Ts;
    if (u <= 0) { const rl = o.hold ? 0 : RO[0] * sm5((t - (b[0] - Ts - RO[1])) / RO[1]); return { p: [a[2], 0, a[3]], lift: max(KS * st, rl), toe: -6 * st, sw: 0, yaw: hdg(L, k), pitch: pl }; }
    const d = Math.hypot(b[2] - a[2], b[3] - a[3]), hs = V >= 6 ? (o.hold ? (V >= 7 ? 2.2 : 2.0) : min(1.7, 0.6 + 0.08 * d)) : o.hs || min(2.9, 0.9 + 0.13 * d), LM = V >= 6 ? 0.42 : 1;   /* runde 6: foten lavere og mellomfoten mindre løftet i svingen, så kneet ikke foldes */
    if (o.hold) { const up = sm5(u / 0.3), dn = u < 0.91 ? 0 : Math.pow((u - 0.91) / 0.09, 2), s2 = sm5(u / 0.5); return { p: [mix(a[2], b[2], s2), hs * up * (1 - dn), mix(a[3], b[3], s2)], lift: 0.7 * LM * up * (1 - dn) + KS * sm5((u - 0.88) / 0.12), toe: 30 * up * (1 - dn), sw: V >= 4 ? sm5(u / 0.25) : 1, hold: 1, swu: u, yaw: mix(hdg(L, k), hdg(L, k + 1), V >= 5 ? sm5(u) : s2), pitch: V >= 5 ? 14 * up * (1 - dn) - 8 * sm5((u - 0.8) / 0.2) : 0 }; }   /* runde 5: foten i stampet dreier jevnt over hele løftet, med tærne litt ned og hælen først ned */
    const s2 = V >= 4 ? sm5(c01((u - 0.12) / 0.78)) : sm5(min(1, u / 0.9)), h = hs * (u < 0.55 ? sm5(u / 0.55) : 1 - Math.pow((u - 0.55) / 0.45, 2.4));
    const pi = V >= 5 ? PT(u) : 0, hh = V >= 5 ? max(h, max(0, 0.68 * sin(pi * RAD) + 1.29 * cos(pi * RAD) - 1.3) * (1 - sm5((u - 0.2) / 0.15))) : h;   /* tærne står igjen på bakken mens foten vipper av dem */
    return { p: [mix(a[2], b[2], s2), hh, mix(a[3], b[3], s2)], lift: max(RO[0] * (1 - sm5(u / 0.3)), 0.95 * LM * sin(PI * min(1, u * 1.12)), KS * sm5((u - 0.75) / 0.25)), toe: TC * sin(PI * u) * (1 - 0.6 * u), sw: sin(PI * u), swu: u, yaw: mix(hdg(L, k), hdg(L, k + 1), s2), pitch: pi }; };
  /* Runde 8 (Opus): føttene fra bunnen. Tåleddet (B) står stille i snøen med sålen flatt mens foten bærer. Før svinget løftes hælen: foten dreies om klørne (θ opp til TH8),
     så klørne ikke glir. I svinget går foten lavt fram (løftet LH8 m, stampet høyere) og henger litt med tærne; den lander bakerst først (tærne opp, TD8) og ruller ned
     på klørne over TL8 s, dreid om sålens bakkant. Sporene er de samme som i runde 7 (FF7), så frosten, snøen og iskrystallene står der foten treffer. */
  const TH8 = 26, TD8 = -10, TR8 = 0.38, TL8 = 0.2, SW8 = 1.35, LH8 = 0.95, FR8 = 1.044 * SC, PSI8 = 8;
  const ball8 = (x, z, ya, th, piv) => { const fx = sin(ya), fz = cos(ya), c = cos(th * RAD), sn = sin(th * RAD), h = SOLE8M;   /* tåleddet for en såle som står i (x, z) med retningen ya, dreid θ om klørne (piv 1) eller bakkanten (piv 0) */
    const a = piv ? -FR8 * c + h * sn : h * sn, y = piv ? FR8 * sn + h * c : h * c, ox = piv ? FR8 : 0; return [x + ox * fx + a * fx, y, z + ox * fz + a * fz]; };
  const footAt8 = (i, t) => { const L = FFI7[i], sd = i ? -1 : 1; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1], ya = hdg(L, k) + sd * OUT8 * RAD, sa = t - a[0];
    const land = sa >= 0 && sa < TL8 ? TD8 * (1 - sm5(sa / TL8)) : 0;   /* landingen: tærne ned på klørne */
    const flat = th => ({ b: ball8(a[2], a[3], ya, th, 0), yaw: ya, pitch: th, st: 1, sw: 0, p: [a[2], 0, a[3]] });
    if (!b) return flat(land);
    const o = b[4] || {}, Ts = min(o.ts || SW8, b[0] - a[0] - TR8 - 0.12), t1 = b[0] - Ts, t0 = t1 - (o.hold ? 0.12 : TR8), yb = hdg(L, k + 1) + sd * OUT8 * RAD;
    if (t < t0) return flat(land);
    if (t < t1) { const th = (o.hold ? 10 : TH8) * sm5((t - t0) / (t1 - t0)); return { b: ball8(a[2], a[3], ya, th, 1), yaw: ya, pitch: th, st: 1 - 0.6 * sm5((t - t0) / (t1 - t0)), sw: 0, swu: 0, p: [a[2], 0, a[3]] }; }
    const u = (t - t1) / Ts, B0 = ball8(a[2], a[3], ya, o.hold ? 10 : TH8, 1), B1 = ball8(b[2], b[3], yb, TD8, 0), d = Math.hypot(b[2] - a[2], b[3] - a[3]);
    if (o.hold) { const up = sm5(u / 0.3), dn = u < 0.9 ? 0 : Math.pow((u - 0.9) / 0.1, 2), s2 = sm5(u / 0.55), lift = (o.hs ? 2.2 : 1.6) * up * (1 - dn);   /* stampet: opp, holdt i lufta, og ned på et øyeblikk */
      const th = mix(10, 18, up) * (1 - dn) + TD8 * sm5((u - 0.86) / 0.1); return { b: [mix(B0[0], B1[0], s2), mix(B0[1], B1[1], s2) + lift, mix(B0[2], B1[2], s2)], yaw: mix(ya, yb, sm5(u)), pitch: th, st: 0, sw: 1, swu: u, hold: 1, p: [mix(a[2], b[2], s2), lift, mix(a[3], b[3], s2)] }; }
    const s2 = sm5(c01((u - 0.05) / 0.9)), lift = (LH8 + 0.04 * d) * Math.pow(sin(PI * u), 0.85) * (1 - 0.15 * u), th = u < 0.45 ? mix(TH8, PSI8, sm5(u / 0.45)) : mix(PSI8, TD8, sm5((u - 0.45) / 0.42));
    return { b: [mix(B0[0], B1[0], s2), mix(B0[1], B1[1], s2) + lift, mix(B0[2], B1[2], s2)], yaw: mix(ya, yb, s2), pitch: th, st: 0, sw: sin(PI * u), swu: u, p: [mix(a[2], b[2], s2), lift, mix(a[3], b[3], s2)] }; };
  const footAtV = (i, t) => V >= 8 ? footAt8(i, t) : footAt3(i, t);
  const psiH = t => psiAt(t - 0.3), psiC = t => psiAt(t - 0.1);   /* hoftene vender sist, brystet før dem */
  /* hoftene går jevnt: snittet av føttene over et vindu på ±0,8 s (ingen bølger i farten mellom stegene) */
  const HF7 = 1.7, LAT7 = 1.25;   /* runde 7: hoftene ligger lenger foran føttene (modellens egen stilling), og vekten flyttes lenger ut over foten som står */
  const hipRaw3 = t => { let x = 0, z = 0, n = 0; for (let j = -4; j <= 4; j++) { const tt = t + j * 0.2, a = footAtV(0, tt).p, b = footAtV(1, tt).p, w = 1 - abs(j) / 5; x += w * (a[0] + b[0]) / 2; z += w * (a[2] + b[2]) / 2; n += w; } const ps = psiH(t), hf = V >= 8 ? HF8 : V >= 7 ? HF7 : 0.5; return [x / n + hf * sin(ps), 0, z / n + hf * cos(ps)]; };
  /* vekten over foten som står: hofta flyttes til siden litt før foten slipper, og henger litt etter */
  const LAT = X.follow(t => (V >= 7 ? LAT7 : 0.5) * (footAtV(1, t + 0.2).sw - footAtV(0, t + 0.2).sw), { f: 0.9, z: 0.8, t0: -2 });
  /* når foten tar vekten: kroppen synker og kommer sakte opp (1 = et vanlig steg) */
  const dipN = t => { let b = 0; for (const q of FF) { const a = t - q[0]; if (a > 0 && a < 1.6) b += (q[4] ? 1.5 : q[0] === Q.FOOT ? 1.3 : 1) * sm5(a / 0.26) * (1 - sm5((a - 0.26) / 1.1)); } return b; };
  /* skjelvet som vandrer: et dempet sving under 3 Hz fra hver tung hendelse, d sekunder senere for hver gruppe utover */
  const QK = [[Q.STEP[0], 0.3], [Q.STEP[1], 0.4], [Q.STEP[2], 0.5], [Q.FOOT, 1], [Q.FOOT2, 0.6], [Q.FREEZE, 0.6], [Q.ROAR, 1.5]];
  const wave = (t, d) => { let v = 0; for (const q of QK) { const a = t - q[0] - d; if (a > 0 && a < 2.5) v += q[1] * Math.exp(-a / 0.5) * sin(TAU * 2.6 * a) * sm5(a / 0.05); } return v; };
  const TY1 = X.follow(t => 14 * (footAtV(0, t).sw - footAtV(1, t).sw), { f: 0.8, z: 0.45, t0: -2 }), TY2 = X.follow(t => TY1(t - 0.12), { f: 0.65, z: 0.4, t0: -2 });
  const ARMS = X.follow(t => 14 * (footAtV(1, t).sw - footAtV(0, t).sw), { f: 0.9, z: 0.45, t0: -2 });
  const SWF = X.follow(t => footAtV(1, t).sw - footAtV(0, t).sw, { f: 0.9, z: 0.7, t0: -2 });   /* + = høyre fot svinger, vekten på venstre */
  const DRAWW = X.follow(stepK(Q.DRAW - 0.3, Q.FREEZE), { f: 0.7, z: 0.8, t0: Q.DRAW - 1 });
  /* fingrene: halvt bøyd i ro, åpne mot varmen, knyttet når den fryser, spredt i holdet og brølet, og litt bøyd til slutt */
  const gripT = t => t >= Q.ROAR + 2.6 ? 0.3 : t >= Q.LEAK + 0.3 ? -0.95 : t >= Q.FREEZE ? 1 : t >= Q.DRAW - 0.3 ? -0.7 : 0.35;
  const GRIP = [X.follow(gripT, { f: 1.6, z: 0.55, t0: 0 }), X.follow(t => gripT(t - 0.07), { f: 1.45, z: 0.5, t0: 0 })];
  const kyPose3 = (S, t) => { const P = {}; for (const k in GRP) P[k] = gpose(k, t);
    const o = { hipH: P.H.hipH, pel: P.H.pel, tor: P.T.tor, sp2: P.T.sp2, n: [P.N.n[0], P.N.n[1], P.N.n[2], P.D.n[3], P.D.n[4], P.D.n[5]], ny: [P.N.ny[0], P.N.ny[1], P.N.ny[2], P.D.ny[3], P.D.ny[4], P.D.ny[5]], w: P.W.w.slice(), arm: P.A.arm.slice(), t: P.L.t.slice() };
    const gk = 1 - c01(P.H.rr), sf = SWF(t) * gk, F = [footAtV(0, t), footAtV(1, t)], hp = hipRaw3(t), psi = psiH(t) + 6 * RAD * sf, c = cos(psi), sn = sin(psi), lat = LAT(t), dip = dipN(t), up = V >= 4 ? 0.12 * max(F[0].hold ? 0 : F[0].sw, F[1].hold ? 0 : F[1].sw) : 0.28 * max(F[0].sw, F[1].sw), br = sin(TAU * 0.17 * t), br2 = sin(TAU * 0.17 * t - 0.7);
    const rq = c01(P.T.rr) * (1 - c01(P.T.ro)), hb = rq * sin(TAU * 0.55 * (t - Q.LEAK)), tr = rq * X.noise(t, 21, 1.2), w1 = wave(t, 0.03), w2 = wave(t, 0.07), w3 = wave(t, 0.11), w4 = wave(t, 0.09), w5 = wave(t, 0.15);
    /* ryggen, nakken og hodet: pusten, stegene (brystet fram når foten tar vekten), skjelvet utover, og rykket når flammen fryser (hodet først) */
    o.tor += 2.2 * dipN(t - 0.04) + 1.0 * w1 - 3 * P.T.fl; o.sp2 += 1.1 * br - 2.2 * hb;
    o.ny = o.ny.map((v, i) => v - 6 * sf * [0.25, 0.25, 0.2, 0.15, 0.1, 0.05][i]); o.n = o.n.map((v, i) => v + (i === 0 ? -0.9 * br : i === 3 ? 0.9 * br : 0) + (i < 3 ? 1.3 * w2 - 2 * P.N.fl - 0.75 * dipN(t - 0.06) - 0.6 * dip : 1.0 * w3 - 5 * P.D.fl - 0.5 * dipN(t - 0.1)));
    const sw = (F[1].sw - F[0].sw) * (1 - c01(P.H.rr));
    const e = { lean: -5 * sf + 0.8 * tr + 5 * rq, twist: -5 * sf + 20 * rq - 8 * c01(P.T.ro) + (psiC(t) - psi) / RAD,
      wu: [1.5 * br + 2.5 * tr + 3 * w4 - 6 * dipN(t - 0.12) + 4 * sf + 9 * P.W.fl + 2 * hb, 1.5 * br2 - 2.5 * tr + 3 * wave(t, 0.12) - 6 * dipN(t - 0.16) - 4 * sf + 8 * P.W.fl + 2 * hb], wb: [2.5 * dipN(t - 0.15), 2.5 * dipN(t - 0.2)],
      tl: [-1.2 * br - 6 * dipN(t - 0.18) + 3 * w5 + 4 * P.L.fl, -1.6 * br - 7 * dipN(t - 0.26) + 3.5 * wave(t, 0.2) + 6 * P.L.fl], ty: [TY1(t) + 2 * sin(TAU * 0.11 * t), TY2(t) + 3 * sin(TAU * 0.11 * t - 0.8)], roll: 1.5 * tr, raw: [['Hips', 'z', 3 * sf]],
      ar: [[ARMS(t) + 12 * DRAWW(t) - 8 * P.A.fl, 5 * dipN(t - 0.12) - 18 * DRAWW(t) + 22 * P.A.fl, 6 + 4 * dipN(t - 0.16) - 10 * DRAWW(t)], [-ARMS(t) + 11 * DRAWW(t) - 7 * P.A.fl, 5 * dipN(t - 0.15) - 16 * DRAWW(t) + 20 * P.A.fl, 6 + 4 * dipN(t - 0.2) - 9 * DRAWW(t)]],
      fg: [GRIP[0](t) + 0.08 * dip + 0.12 * tr, GRIP[1](t) + 0.08 * dip - 0.12 * tr] };
    if (V >= 4) { e.reach = /noreach/.test(String(G3D.dbg646 || '')) ? 0 : 0.955; e.fy = 1; } if (V >= 5) { e.flat = 1; e.sole = SOLE5; e.p0 = P05; } if (V >= 6) e.hinge = KNEE6; if (V >= 7) e.nat = NAT7; if (V >= 8) e.l8 = L8E;   /* G3D.dbg646: feilsøking ('nolook', 'noreach') */
    return { o, hw: [hp[0] + lat * c, (V >= 6 ? 0.6 : 0) + (V >= 8 ? (typeof window !== 'undefined' && window.HY8 != null ? window.HY8 : HY8) : 0) - 0.42 * dip + up + (V >= 4 ? -0.45 * sm5((t - Q.LEAK + 0.15) / 0.35) * (1 - sm5((t - Q.LEAK - 0.2) / 0.9)) : 0.3 * c01(P.H.rr)), hp[2] - lat * sn], psi, F, e }; };   /* runde 4: et tungt oppspill ned i hofta før reisningen, ikke et løft */
  const LOOK3 = X.follow(t => [t >= 10.6 && t < 16.6 ? 1 : 0, t >= Q.FOOT + 0.1 && t < Q.FREEZE ? 1 : 0, t >= Q.LEAK + 0.6 ? 1 : 0], { f: 0.36, z: 1, t0: 0 });
  const lookTgt3 = (S, t) => { const w = LOOK3(t), tp = trPos(t); return { w: /nolook/.test(String(G3D.dbg646 || '')) ? 0 : c01(w[0] * 0.55 + w[1] * 0.9 + w[2] * 0.85), p: V >= 4 ? mix3([0, 1.1, 0], [tp[0], 1.2, tp[2]], c01(w[2] / max(1e-3, w[1] + w[2]))) : w[2] > 0.5 ? [tp[0], 1.2, tp[2]] : [0, 1.1, 0] }; };   /* runde 4: blikket glir fra bålet til treneren (før hoppet målet på ett bilde, 30,4) */
  const setKy3 = (S, t) => { const q = kyPose3(S, t); if (V >= 8 && S.p10) S.p10(q, t);   /* runde 10: brølet og holdet (p10) */ const lk = lookTgt3(S, t), G = S.G, T = S.T, yw = [0, 0, 0, 0, 0, 0], nk = [0, 0, 0, 0, 0, 0], DY = [0.5, 0.8, 1.1, 1.2, 1.3, 1.1], DP = [0.3, 0.6, 1.0, 1.3, 1.5, 1.3], e2 = Object.assign({}, q.e, { yaw: yw, nk });
    for (let it = 0; it < 3 && lk.w > 0.002; it++) { setBody(S, q.o, q.hw, q.psi, q.F, e2); const hp = G.Pabs('Head'), fw = new T.Vector3(0, 0, 1).applyQuaternion(G.Dabs('Head')), d = G.toFig(lk.p).sub(hp).normalize();
      let dy = Math.atan2(d.x, d.z) - Math.atan2(fw.x, fw.z); dy = Math.atan2(sin(dy), cos(dy)) * (V >= 4 ? sm5((Math.hypot(fw.x, fw.z) - 0.15) / 0.35) : 1); const dp = Math.asin(max(-1, min(1, fw.y))) - Math.asin(max(-1, min(1, d.y)));
      for (let i = 0; i < 6; i++) { yw[i] = max(-18, min(18, yw[i] + dy / RAD * lk.w * DY[i] / 6 * 0.8)); nk[i] = max(-18, min(18, nk[i] + dp / RAD * lk.w * DP[i] / 6 * 0.8)); } }
    setBody(S, q.o, q.hw, q.psi, q.F, e2); return q; };
  return { setKy: setKy3, POSE3, footAt: footAtV, hip: hipRaw3 }; };
  const MOT = { 3: mkMot(3), 4: mkMot(4), 5: mkMot(5), 6: mkMot(6), 7: mkMot(7), 8: mkMot(8) }, motOf = () => { const a = alt(), k = n => new RegExp('(^|[^a-z0-9])' + n + '([^a-z0-9]|$)').test(a); return MOT[k('r3') ? 3 : k('r4') ? 4 : k('r5') ? 5 : k('r6') ? 6 : k('r7') ? 7 : 8]; };
  /* punkter på hodet i verden: munnen og øynene */
  const EYE7 = [0.285, 0.275, 0.68];   /* runde 7: lyset sitter midt i modellens eget øye (før i øvre, fremre hjørne) */
  const headPt = (S, x, y, z) => { const G = S.G, p = G.Pabs('Head').add(new S.T.Vector3(x, y, z).applyQuaternion(G.Dabs('Head'))); return G.toW(p); };
  /* skårene når tråden fryser og faller (piksler, som figuren): plassene langs tråden slik den står når den fryser */
  const mkShards = (T, S) => { (STIV() ? setKy : motOf().setKy)(S, Q.FREEZE); const m = headPt(S, 0, -0.3, 1.2), ln = leanAt(Q.FREEZE), A = [ln[0] * 1.2, 1.5, ln[2] * 1.2], B = [mix(A[0], m[0], 0.2), mix(A[1], m[1], 0.78), mix(A[2], m[2], 0.2)], bz = u => { const v = 1 - u; return [A[0] * v * v + B[0] * 2 * u * v + m[0] * u * u, A[1] * v * v + B[1] * 2 * u * v + m[1] * u * u, A[2] * v * v + B[2] * 2 * u * v + m[2] * u * u]; };
    S.shards = K.shards(46, i => { const u = 0.12 + 0.86 * rnd(i, 381); return { p: bz(u), u, v: [1.4 * (rnd(i, 382) - 0.5), 0.6 * rnd(i, 383), 1.4 * (rnd(i, 384) - 0.5)], r: [5 * rnd(i, 385), 7 * rnd(i, 386), 4 * rnd(i, 387)], s: rnd(i, 388), b: 0.04 + 0.22 * (1 - u), l: 2.6, z: 0.09 + 0.12 * rnd(i, 389) }; }, { c: '#bfe2f4', id: 205, grey: 0, em: 0.25, sy: 1.5, seed: 5 }); S.scene.add(S.shards); S.shards.visible = false;
    S.burst = K.shards(90, i => { const a = rnd(i, 401) * TAU, r = 2 + 6 * rnd(i, 402), sp = 9 + 16 * rnd(i, 403); return { p: [GLC[0] + cos(a) * r, 0.4, GLC[1] + sin(a) * r], v: [cos(a) * sp, 9 + 13 * rnd(i, 404), sin(a) * sp], r: [6 * rnd(i, 405), 8 * rnd(i, 406), 5 * rnd(i, 407)], s: rnd(i, 408), b: 0.04 * rnd(i, 409) + r / 60, l: 3.2, z: 0.22 + 0.5 * rnd(i, 410) }; }, { c: '#a8d4ee', id: 206, grey: 0, em: 0.42, sy: 1.8, seed: 7 }); S.scene.add(S.burst); S.burst.visible = false; };

  /* ---------- Treneren (Brendan fra pakken: 70 ledd uten animasjoner, i T-stilling; aksene målt i c3/384.js): står ved bålet og varmer hendene, snur seg mot lyden,
     rygger når kulda kommer, kryper sammen i kastet og for hvert steg, og står til slutt liten foran ham. Mørk, med smal kant fra bålet. ---------- */
  const TRY = [[0, 128.7], [5.9, 128.7], [7.6, 152], [9.9, 152], [11.2, 165], [21.9, 165], [22.7, 146], [29.3, 146], [30.5, 147], [60, 147]];
  const trYaw = t => { let i = 0; while (i + 2 < TRY.length && TRY[i + 1][0] <= t) i++; const a = TRY[i], b = TRY[i + 1]; return mix(a[1], b[1], sm5((t - a[0]) / (b[0] - a[0]))) * RAD; };
  const trDist = (() => { const dt = 1 / 30, n = Math.ceil(64 / dt), A = [0]; for (let i = 1; i <= n; i++) { const a = trPos((i - 1) * dt), b = trPos(i * dt); A.push(A[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2])); } return t => A[max(0, min(n, Math.round(t / dt)))]; })();
  const trBrace = t => { const g = t - Q.STING, f = t - Q.FOOT, l = t - Q.LEAK, r = t - Q.ROAR - 0.1; let b = g > 0 ? sm5(g / 0.14) * (1 - sm5((g - 1.5) / 1.5)) : 0;
    for (const q of Q.STEP) b = max(b, 0.4 * hit(t, q, 0.8) * sm5((t - q) / 0.08)); if (f > 0) b = max(b, sm5(f / 0.12) * (0.95 - 0.5 * sm5((f - 1.2) / 1.6)));
    if (l > 0) b = max(b, 0.8 * sm5(l / 0.15) * (1 - 0.4 * sm5((l - 1) / 1.5))); if (r > 0) b = max(b, sm5(r / 0.1) * (1 - 0.92 * sm5((r - 1.9) / 1.3))); return b; };
  const trAct = (S, t) => { const f = S.br; if (!f) return; const p = trPos(t), yaw = trYaw(t), br = trBrace(t), k = c01((trDist(t + 0.1) - trDist(t - 0.1)) / 0.2 * 1.6), ph = trDist(t) * TAU / 0.72, sw = sin(ph);
      const wm = 1 - sm5((t - 9.6) / 1.4), lu = max(0.55 * sm5((t - Q.EYES + 0.1) / 0.7) * (1 - sm5((t - Q.STEP[0] + 0.4) / 0.6)), 0.9 * sm5((t - Q.FOOT - 0.7) / 0.9) * (1 - sm5((t - Q.FOOT2 - 0.3) / 0.8)), 0.8 * sm5((t - Q.ROAR - 2.3) / 1.2)) * (1 - 0.7 * br), wv = 0.03 * X.noise(t, 61, 0.7);
      f.root.visible = true; f.root.position.set(p[0], (0.02 * abs(sw) * k - 0.2 * br) * 1, p[2]); f.root.rotation.set(0, yaw, 0); f.root.scale.setScalar(S.brs);
      f.add({ '*ArmA': [0, 0, -1.25], RThigh: [0, 0.45 * sw * k - 0.5 * br, 0], LThigh: [0, -0.45 * sw * k - 0.5 * br, 0], RLeg: [0, 0.5 * c01(0.5 + 0.5 * cos(ph + 0.6)) * k + 0.9 * br, 0], LLeg: [0, 0.5 * c01(0.5 - 0.5 * cos(ph + 0.6)) * k + 0.9 * br, 0],
        RArmA: [0, -0.7 * wm - 0.35 * br + wv, 0], RForeArm: [0, -0.55 * wm - 0.5 * br, 0], LArmA: [0, -0.7 * wm - 1.05 * br - wv, 0.1 * br], LForeArm: [0, -0.55 * wm - 1.5 * br, 0],
        Spine1: [0, -0.08 * wm - 0.3 * br + 0.06 * lu, 0], Spine2: [0, -0.2 * br + 0.1 * lu, 0], Neck: [0, 0.2 * lu - 0.1 * br, 0], Head: [0, 0.42 * lu - 0.25 * br - 0.1 * wm, 0] }, 1); };

  /* =====================================================================================================================================================================
     RUNDE 10 (Fable 5.2 max, 11.12; gjennomgangen 10.12 og Jazz 10.–11.12: «Gjør alt bedre, og mer "epic" og tøft. Spesielt grafikk», «hver ting har sin funksjon»).
     Ideen, tidene, lydene, beina og føttene står. Det nye er STOFFET i det kalde, bygget med den felles verktøykassa (c3/fx.js, G3C.fx; S.fx) og egne skyggeleggere:
     · ISEN (nøkkelen is9 gir den gamle): Kyurems egen krystall er en PLATE, en sekskantet tavle der en side mangler (det tomme skallet). Glaciate: sprekker farer ut fra
       stampet på ett bilde, bakken brytes opp i tunge flak (F.brudd), og plater i klynger skyter opp langs sprekkene, svarte og klare med blått bare i de tykke kjernene og
       hvitt bare i kantene og bruddene. En front av snø går ut over lysningen og blir stående (F.ring), og en trykkbølge bryter bildet. Krystallene ved stegene og den
       frosne flammen har samme is; inni flammen dør gloa øy for øy.
     · SUGET (31,1–32,2): før det største slaget drar han alt til seg. Røyken, disen og snøen strømmer inn mot brystet hans, lufta blir tom, og bildet er mørkest rett før.
     · SNØEN (sno9): flak som strekkes langs farten, i to dybder (noen store og uskarpe tett på linsa), lyst av bålet, foran og bak ham. Den henger, dras og blåses som før.
     · RØYKEN (royk9): frostrøyk som slør med form (velter av kroppen, synker og blir liggende), disen langs bakken som ett teppe, kastet som en vegg av fokk, en ring av
       snø fra hvert steg, snø som drysser av trærne og rim som faller av ham, pusten som damper, og varmen han tok, som lekker ut av ham som damp før kulda slår ut.
     · KROPPEN (kropp9): snø ligger på det som vender opp (en blek overkant i mørket, som raser av når han bøyer seg), kanten fra nordlyset er bredere, og kroppen mørkere.
     · BÅLET (bal9): glørne er streker som kjøles, flammen dras opp som et bånd av ild med glør som suges inn i munnen, frosten løper ned båndet fra munnen (28,28–28,78),
       og isen faller i biter.
     · BRØLET (bev9): pust inn før kastet (silhuetten størst), hodet rister mens kroppen holder, og etterpå puster han tungt med et skjelv som vandrer. Beina er urørt.
     · NORDLYSET vokser og klatrer ett trinn for hver ting han gjør.
     Runde 9 slik den ble sluppet: G3D.alt[646] = 'r9'. Uten c3/fx.js (ikke hentet) spilles runde 9. Notatet: work/raids3d/kyurem/fable.md, «Runde 10».
     ===================================================================================================================================================================== */
  const fireI10 = t => !N10('bal9') || t < Q.FREEZE ? fireI(t) : t < Q.FREEZE + 0.25 ? fireI(Q.FREEZE - 0.01) * (1 - sm5((t - Q.FREEZE) / 0.25)) : 0;   /* runde 10: bålet brenner til frosten har løpt ned båndet (28,78–29,03) */
  const R10 = Q.ROAR, empt = t => t < R10 ? sm5((t - (R10 - 1.1)) / 0.9) : 1 - sm5((t - R10 - 0.4) / 2.4), sucK = t => t < R10 + 0.5 ? sm5((t - (R10 - 1.1)) / 0.9) : 0;   /* suget: 0 → 1 fram til stampet */
  const CAM2G = nrm([GLC[0] - CAMW[0], 8.2 - CAMW[1], GLC[1] - CAMW[2]]);
  /* snøens fart i runde 10: som før, og så suget mot ham før stampet */
  const snowV10 = t => { let v = snowV(t); const sg = t - (R10 - 1.05); if (sg >= 0 && t < R10) v = mix3(v, mul(CAM2G, 17), sm5(sg / 0.75)); return v; };
  const SNT10 = (() => { const dt = 1 / 30, n = Math.ceil((Q.LEN + 3) / dt), A = [[0, 0, 0]]; for (let i = 1; i <= n; i++) A.push(add(A[i - 1], mul(snowV10((i - 0.5) * dt), dt))); return t => { const x = max(0, min(n - 1e-6, t / dt)), i = floor(x); return mix3(A[i], A[i + 1], x - i); }; })();
  /* nordlyset som et tegn som vokser: svakt og lavt først, og ett trinn opp for pusten, kastet, hvert steg og foten i lyset. [styrke, uro, det andre forhenget, høyde] */
  const aurAt10 = t => { const a = aurAt(t), k = 0.58 + 0.07 * sm5((t - 10.9) / 1) + 0.1 * sm5((t - Q.STING) / 0.8) + 0.04 * (sm5((t - Q.STEP[0]) / 0.5) + sm5((t - Q.STEP[1]) / 0.5) + sm5((t - Q.STEP[2]) / 0.5)) + 0.09 * sm5((t - Q.FOOT) / 0.6);
    return [a[0] * min(1.06, k), a[1], a[2], 0.07 * (k - 0.58) / 0.48]; };

  /* Platen: en sekskantet tavle der en side mangler (et hakk inn mot midten), slipt som en krystall: midtflaten er hele omrisset, og de to sidene er mindre, så kantene
     er skrå fasetter. aC = hvor tykk isen er der (1 midt på siden, 0 i omrisset). Den står i xy-planet, y fra 0 til 1, og er 1 tykk (skaleres per plate). */
  const plateGeo = T => { const O = [[0, 1], [0.433, 0.75], [0.433, 0.25], [0, 0], [-0.433, 0.25], [-0.433, 0.75], [-0.09, 0.6]], cx = 0.04, cy = 0.46, k = 0.66, P = [], N = [], Cc = [];
    const tri = (a, b, c, ca, cb, cc) => { const n = nrm(cross(sub(b, a), sub(c, a))); for (const [q, cq] of [[a, ca], [b, cb], [c, cc]]) { P.push(q[0], q[1], q[2]); N.push(n[0], n[1], n[2]); Cc.push(cq); } };
    for (const sg of [1, -1]) { const z = sg * 0.5, F2 = O.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k, z]), M = O.map(q => [q[0], q[1], 0]), c = [cx, cy, z * 1.14];
      for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; tri(c, F2[i], F2[j], 1, 0.42, 0.42); tri(F2[i], M[i], M[j], 0.42, 0, 0); tri(F2[i], M[j], F2[j], 0.42, 0, 0.42); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aC', new T.BufferAttribute(new Float32Array(Cc), 1)); return g; };
  /* aP = (x, z, høyde, frø) · aD = (helling: retning ganger radianer, x og z · når den skyter opp · dreining) · aQ = (bredde, tykkelse, hvor lenge den vokser, –).
     Platen står en femdel nede i bakken, kommer opp nedenfra med et lite overskudd, og heller mer jo lenger opp den kommer. */
  const PLV = `attribute vec4 aP, aD, aQ; attribute float aC; varying vec3 vW, vN, vO; varying float vG, vSd, vC; uniform float uT;
float bk(float k){ k = clamp(k, 0., 1.); float q = k - 1.; return q * q * (2.6 * q + 1.6) + 1.; }
vec3 rAx(vec3 v, vec3 ax, float a){ float c = cos(a), s = sin(a); return v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); }
void main(){ float a = uT - aD.z, g = a < 0. ? 0. : bk(a / aQ.z), ya = aD.w, c = cos(ya), s = sin(ya), H = aP.z;
  vec3 p = vec3(position.x * aQ.x, position.y - .2 - (1. - g) * .86, position.z * aQ.y) * H, n = normalize(normal / vec3(aQ.x, 1., aQ.y));
  p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz; float th = length(aD.xy) * min(g, 1.);
  if (th > 1e-4) { vec3 ax = normalize(vec3(aD.y, 0., -aD.x)); p = rAx(p, ax, th); n = rAx(n, ax, th); }
  vec3 w = vec3(aP.x, 0., aP.y) + p; vW = w; vO = position; vN = n; vG = g; vSd = aP.w; vC = aC; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  /* Isen: svart og klar. Blått bare der den er tykk (midt i hver side), nordlyset skinner gjennom der den er tynn, hvite årer ligger dypere enn flaten, og kantene er
     hvite der den er brutt. Harde glimt per fasett mot lyset bak (av eller på, de følger vinkelen). uFl = lyset i kanter og årer idet den skyter opp, uGlL = lyset fra
     selve slaget (plass og styrke), uEmb = gloa inni den frosne flammen, som dør øy for øy. Rim og snø rundt foten der den brøt gjennom. */
  const PLF = `varying vec3 vW, vN, vO; varying float vG, vSd, vC; uniform vec4 uFire, uGlL; uniform vec3 uFireC, uAd; uniform float uAur, uFl, uEmb;
${CO}
void main(){ if (vG < .01) discard; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW); float nv = max(dot(N, V), 0.), fr = pow(1. - nv, 3.), n1 = vn3(vW * .55 + vSd * 9.), n2 = vn3(vW * 2.3 + 4.);
  float core = smoothstep(.25, .95, vC), ed = 1. - smoothstep(0., .17, vC), back = max(dot(-V, uAd) * .5 + .5, 0.);
  vec3 amb = uShC * 5.6 + min(uKeyC, vec3(.26)) * 3.4;
  vec3 col = mix(vec3(.005, .009, .017), vec3(.014, .05, .095), core * (.55 + .7 * n1)) * amb;
  col += vec3(.05, .3, .25) * uAur * (1. - core) * (.2 + .8 * back) * (.45 + .55 * n1) * .5;
  vec3 pi = vW - V * .6; float vv = abs(vn3(pi * 1.25 + vSd * 5.) - .5), vein = (1. - smoothstep(0., .03, vv)) * smoothstep(.15, .7, vC);
  col += vec3(.5, .7, .82) * vein * (amb * .16 + .012);
  col += vec3(.66, .84, .95) * ed * (amb * .2 + .02) * (.45 + .8 * n2);
  col += vec3(.45, .9, .8) * fr * uAur * .2 * (.3 + .7 * back);
  vec3 Rf = reflect(-V, N); col += vec3(.6, .95, .9) * step(.5, pow(max(dot(Rf, normalize(uAd + vec3(0., .4, 0.))), 0.), 36.)) * uAur * .45;
  col += vec3(.6, .86, 1.) * uFl * (ed * .5 + vein * .4 + fr * .2 + core * .06);
  vec3 Lp = uFire.xyz - vW; float ll = length(Lp), lf = uFire.w / (1. + ll * ll * .02); col += uFireC * lf * (.1 + .5 * fr + .6 * ed + .25 * vein);
  vec3 Lg = uGlL.xyz - vW; float lg = uGlL.w / (1. + dot(Lg, Lg) * .004); col += vec3(.5, .78, 1.) * lg * (.08 + .5 * ed + .3 * fr + .12 * max(dot(N, normalize(Lg)), 0.));
  float foot = (1. - smoothstep(.2, .4, vO.y + (n2 - .5) * .16)) * (1. - smoothstep(.3, 2.4, vW.y)); col = mix(col, vec3(.42, .52, .68) * (uShC * 2. + min(uKeyC, vec3(.2)) * 1.2 + uFireC * lf * .8), foot * .7);
  if (uEmb > 0.) { float isl = smoothstep(1.05 - uEmb, 1.3 - uEmb, vn3(vW * 4.5) + .35 * (1. - vW.y)); col += vec3(.95, .2, .03) * isl * (.25 + .5 * uEmb); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .9), 1.); }`;
  /* Snøen (laget oppå): hvert flak er en liten flate som strekkes langs farten på skjermen (lukkertiden uSn.w), så snøen er prikker når den henger og streker i kastet.
     Plassene er de samme som før (en boks rundt kameraet, flyttet med veien snøen har drevet), så den kan henge, dras og blåses. aS = (frø, størrelse). */
  const SN10V = `attribute vec3 aP; attribute vec2 aS; varying vec2 vQ; varying vec4 vI; varying vec3 vW; varying float vZ;
uniform vec3 uBox, uOff, uVel; uniform vec4 uSn; uniform vec2 uRes; uniform float uPx, uTime;
void main(){ float sd = aS.x; vec3 p = aP * uBox + uOff * (.75 + .5 * sd); p.x += sin(uTime * .9 + sd * 40.) * .14 * uSn.y; p.z += cos(uTime * .7 + sd * 23.) * .14 * uSn.y; p.y += sin(uTime * 1.3 + sd * 61.) * .05 * uSn.y;
  p = mod(p - cameraPosition + uBox * .5, uBox) - uBox * .5 + cameraPosition; gl_Position = vec4(2., 2., 2., 1.); vQ = vec2(0.); vI = vec4(0.); vW = p; vZ = 0.;
  if (p.y < 0.) return; vec3 v = uVel * (.75 + .5 * sd), pt = p - v * uSn.w; vec4 hv = viewMatrix * vec4(p, 1.), tv = viewMatrix * vec4(pt, 1.); if (hv.z > -.3 || tv.z > -.3) return;
  float r = aS.y * uSn.z, upx = projectionMatrix[1][1] * uRes.y * .5, rpx = r * upx / -hv.z, wpx = max(rpx, uPx);
  vec4 hc = projectionMatrix * hv, tc = projectionMatrix * tv; vec2 hs = hc.xy / hc.w, ts = tc.xy / tc.w, d = (hs - ts) * uRes * .5; float d0 = length(d), dl = min(d0, 64.), al = smoothstep(.4 * wpx, 1.6 * wpx, dl);
  vec2 dir = d0 > 1e-4 ? d / d0 : vec2(1., 0.); float hl = wpx + .5 * dl * al; wpx *= mix(1., .62, al); vec2 cs = mix(hs, .5 * (hs + ts), al), off = dir * position.x * hl + vec2(-dir.y, dir.x) * position.y * wpx;
  gl_Position = vec4(cs + off * 2. / uRes, hc.z / hc.w, 1.); vQ = position.xy; vec3 e = abs(p - cameraPosition) / (.5 * uBox);
  vI = vec4(sd, wpx, hl / wpx, min(1., rpx / uPx) * (1. - smoothstep(.8, 1., max(e.x, max(e.y, e.z))))); vZ = -hv.z; }`;
  const SN10F = () => `varying vec2 vQ; varying vec4 vI; varying vec3 vW; varying float vZ; uniform vec4 uFire; uniform vec3 uFireC; uniform float uA, uAur;
${CO}
${X.fx.GLSL.DEP}
${X.fx.GLSL.LYS}
void main(){ float sd = vI.x, rpx = max(vI.y, 1.), asp = max(vI.z, 1.), blur = clamp((rpx - 4.5) / 14., 0., 1.);
  vec2 p = vec2(vQ.x * asp, vQ.y); float e = asp - 1., dc = length(vec2(max(abs(p.x) - e, 0.), p.y)), an = atan(vQ.y, vQ.x), lob = 1. - .2 * blur * (.5 + .5 * cos(an * 6. + sd * 30.));
  float a = (1. - smoothstep(mix(.4, .08, blur) * lob, lob, dc)) * mix(1., .42, blur) * (1. - .75 * smoothstep(.15, 1., abs(vQ.x)) * step(1.3, asp));
  float A = a * uA * vI.w * fxSoft(vZ, .25) * smoothstep(.45, 1.5, vZ) * mix(1., smoothstep(.7, 2.2, length(vW.xz - uFire.xz) + max(vW.y - 4., 0.)), clamp(uFire.w * 3., 0., 1.)); if (A < .004) discard;   /* ingen snø i varmen rett over bålet */
  vec3 Lp = uFire.xyz - vW; float lf = uFire.w / (1. + dot(Lp, Lp) * .045);
  vec3 col = vec3(.62, .7, .84) * (uShC * 1.5 + uKeyC * 1.2) + vec3(.05, .064, .09) + uFireC * lf * .5 + fxLys(vW) * .16 + vec3(.1, .42, .34) * uAur * .03;
  col = mix(col, uFogC, fogK(vW) * .8);
  gl_FragColor = vec4(col * A, A * .8); }`;

  /* Bygger runde 10 (etter at stedet og figuren står). film = 1: introen (med verktøykassa); 0: arenaen (bare isen, uten laget oppå). */
  const build10 = (T, S, film) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), { sh, addM, kile } = S.H, x10 = S.x = {};
    const pg = plateGeo(T), mkPl = L => { const n = L.length, A = new Float32Array(n * 4), D = new Float32Array(n * 4), E = new Float32Array(n * 4); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); D.set(q.slice(4, 8), i * 4); E.set(q.slice(8, 12), i * 4); });
      const u = { uT: K.uv(-1), uFl: K.uv(0), uEmb: K.uv(0), uGlL: K.uv(V4(0, 0, 0, 0)) }, m = addM(inst(T, pg, n, { aP: [A, 4], aD: [D, 4], aQ: [E, 4] }), sh(PLV, PLF, u, { side: T.DoubleSide })); m.visible = false; return { m, u }; };
    /* Glaciate: klynger av plater i en ring rundt ham, én stor og opptil tre små som heller andre veier. Flatene vender mest mot oss (og kampens kamera), så vi ser
       tavlene og ikke kanten av dem. Åpent bak ham og mot oss, som før (Jazz 8.12: ingenting bak som konkurrerer). */
    { const L = []; for (let c = 0; L.length < 300 && c < 2400; c++) { const a = rnd(c, 801) * TAU, f = Math.pow(rnd(c, 802), 1.35), r = 5.2 + 42 * f, dx = cos(a), dz = sin(a), x = GLC[0] + dx * r, z = GLC[1] + dz * r;
        const dTr = Math.hypot(x - TRSPOT[0], z - TRSPOT[1]), dFi = Math.hypot(x, z), cdx = CAMW[0] - GLC[0], cdz = CAMW[2] - GLC[1], cl = Math.hypot(cdx, cdz), toC = (dx * cdx + dz * cdz) / cl;
        if (dTr < 3.4 || dFi < 2.8 || Math.hypot(x - CAMW[0], z - CAMW[2]) < 7) continue; if ((toC < -0.35 && r < 30) || (toC > 0.5 && r > 7.5)) continue;
        let h = mix(2.6, 15, sm5((r - 5) / 11)) * mix(1, 0.42, sm5((r - 22) / 22)) * (0.4 + 1.0 * Math.pow(rnd(c, 803), 1.4)); if (toC > 0.12) h *= mix(1, 0.2, sm5((toC - 0.12) / 0.45)); if (dFi < 6.5) h = min(h, 1.6);
        const nn = 1 + floor(rnd(c, 804) * 3.3), t0 = 0.03 + r / 44 + 0.07 * rnd(c, 805);
        for (let j = 0; j < nn; j++) { const sd = c * 7 + j, hh = j ? h * (0.28 + 0.34 * rnd(sd, 806)) : h, ox = j ? (rnd(sd, 807) - 0.5) * h * 0.9 : 0, oz = j ? (rnd(sd, 808) - 0.5) * h * 0.5 : 0, la = a + (rnd(sd, 809) - 0.5) * (j ? 2.6 : 0.8), ln = (0.14 + 0.4 * rnd(sd, 810)) * (j ? 1.35 : 1);
          L.push([x + ox, z + oz, hh, rnd(sd, 811), cos(la) * ln, sin(la) * ln, t0 + (j ? 0.05 + 0.1 * rnd(sd, 812) : 0), (rnd(sd, 813) - 0.5) * 1.5, 0.6 + 0.4 * rnd(sd, 814), 0.13 + 0.1 * rnd(sd, 815), 0.16 + 0.016 * hh, 0]); } }
      x10.glac = mkPl(L); }
    /* krystallene der han trår, og rundt stokken, sekken, teltet og bålet: de samme platene, små */
    { const L = [], F7 = FF7; for (let k = 4; k <= 12; k++) { const q = F7[k], n = k >= 10 ? 9 : 7; for (let j = 0; j < n; j++) { const sd = k * 31 + j, a = (j + rnd(sd, 641)) / n * TAU, r = 1.7 + 1.5 * rnd(sd, 642), h = (0.7 + 1.5 * rnd(sd, 643) * rnd(sd, 647)) * (k >= 10 ? 1.25 : 1), ln = 0.25 + 0.45 * rnd(sd, 648);
          L.push([q[2] + cos(a) * r, q[3] + 1.0 + sin(a) * r * 1.25, h, rnd(sd, 644), cos(a) * ln, sin(a) * ln, q[0] + 0.05 + 0.45 * rnd(sd, 645), (rnd(sd, 646) - 0.5) * 2.4, 0.6 + 0.4 * rnd(sd, 649), 0.16 + 0.1 * rnd(sd, 650), 0.14, 0]); } }
      [[-2.0, 1.9, 1.1, 23.3, 6, 0.6], [-2.55, 0.75, 0.5, 24.4, 4, 0.6], [-4.6, 8.2, 1.7, 26.2, 8, 1.3], [0, 0, 1.05, Q.FREEZE + 0.05, 7, 0.5]].forEach((c, ci) => { for (let j = 0; j < c[4]; j++) { const sd = 900 + ci * 17 + j, a = (j + rnd(sd, 661)) / c[4] * TAU, r = c[2] * (0.75 + 0.5 * rnd(sd, 662)), ln = 0.25 + 0.4 * rnd(sd, 667);
          L.push([c[0] + cos(a) * r, c[1] + sin(a) * r, c[5] * (0.7 + 0.9 * rnd(sd, 663)), rnd(sd, 664), cos(a) * ln, sin(a) * ln, c[3] + 1.6 * rnd(sd, 665), (rnd(sd, 666) - 0.5) * 2.4, 0.6 + 0.4 * rnd(sd, 668), 0.18 + 0.1 * rnd(sd, 669), 0.14, 0]); } });
      x10.frost = mkPl(L); }
    /* den frosne flammen: tungene av is som før, i den nye isen */
    { const g = S.fflame.geometry, u = { uT: K.uv(-1), uFl: K.uv(0), uEmb: K.uv(0), uGlL: K.uv(V4(0, 0, 0, 0)) }, vs = ICV.replace('aP.z * (.11 + .07 * fract(sd * 9.1))', 'aP.z * (.085 + .05 * fract(sd * 9.1))').replace('varying float vG, vSd;', 'varying float vG, vSd, vC;').replace('vG = g;', 'vG = g; vC = .3 + .55 * fract(sd * 7.3 + position.y * 1.7);');
      const m = addM(g, sh(vs, PLF, u, { side: T.DoubleSide })); m.visible = false; x10.flame = { m, u }; }
    const F = film && X.fx ? (S.fx = X.fx.kit(T, S)) : null; if (!F) return;
    const M8 = MOT[8], hipAt = M8.hip, CH = [GLC[0] + 0.4, 9.5, GLC[1] + 0.6];
    /* snøen: et fjernt og et nært lag */
    const mkSnow = (n, box, sz, seed) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
      const P = new Float32Array(n * 3), A = new Float32Array(n * 2); for (let i = 0; i < n; i++) { P.set([rnd(i, seed), rnd(i, seed + 1), rnd(i, seed + 2)], i * 3); A[i * 2] = rnd(i, seed + 3); A[i * 2 + 1] = min(3.2, Math.pow(max(rnd(i, seed + 4), 0.02), -0.45)); }
      g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 2)); g.instanceCount = n;
      const u = Object.assign({ uBox: K.uv(V3(box[0], box[1], box[2])), uOff: K.uv(V3(0, 0, 0)), uVel: K.uv(V3(0, 0, 0)), uSn: K.uv(V4(0, 1, sz, 0.045)), uPx: K.uv(1.1), uA: K.uv(0.8) }, S.LU), m = new T.Mesh(g, F.mat(SN10V, SN10F(), u, { lag: 2 })); F.inn(m, 2, 34); return { m, u }; };
    x10.sno = [mkSnow(1000, [44, 20, 44], 0.024, 11), mkSnow(240, [15, 9, 15], 0.015, 651)];
    /* disen langs bakken: ett teppe, regnet langs siktet. Bålet lyser i den */
    x10.teppe = F.teppe({ y: 0, hoyde: 0.85, farge: '#8496b4', skygge: '#222a3a', a: 0, vind: [-0.35, 0.9], frekv: 0.03, hull: 0.4, topp: 0.5, langt: 80 });   /* lavt: kameraene står over det (i 2,6 m høyde sto de inne i det, og hele bildet fikk et slør) */
    /* frostrøyken som velter av kroppen: flakene fødes langs veien hans, synker, og blir liggende og brer seg. I suget dras de inn mot brystet. (fra, til) = når de fødes */
    const roykSted = (t0b, t1b, y0a, y0b, fa, fb, sp) => (i, tau, t, q) => { const cy = t / q.life + q.ph, k = cy - floor(cy), age = k * q.life, tb = t - age; if (tb < t0b || tb > t1b) return null; if (t > R10 - 0.1 && tb < R10 + 0.5) return null;
      const h = hipAt(tb), y0 = mix(y0a, y0b, q.u), vf = mix(fa, fb, q.u2), rr = q.sz * Math.sqrt(1 + age / 3), tg = max(0, (y0 - rr * 0.45) / vf), ag = max(0, age - tg), yy = age < tg ? y0 - vf * age : rr * 0.45, e = 1 - Math.exp(-ag * 0.8), ro = 2.4 + 2.2 * q.u3;
      let p = [h[0] + cos(q.a) * (ro + sp * e) - 0.35 * ag, yy, h[2] - 1 + sin(q.a) * (ro + sp * e) + 0.6 * ag]; const s = sucK(t), s2 = s * s; if (s > 0) p = mix3(p, CH, 0.94 * s2);
      const cp = K.camPos(), hn = hipAt(t), dx = hn[0] - cp.x, dz = hn[2] - cp.z, dl = Math.hypot(dx, dz) || 1; p[0] += dx / dl * 3.4 * (1 - s2); p[2] += dz / dl * 3.4 * (1 - s2); const fr = ((p[0] - cp.x) * dx + (p[2] - cp.z) * dz) / dl < dl - 0.5 ? 1 : 0, vk = 1 - 0.92 * fr;   /* foran ham: nesten borte i alle høyder (lave dotter foran beina la seg over bålet i bildet nede ved det) */   /* foran ham og over knærne: nesten borte */
      return { p, r: rr * (1 - 0.65 * s2), rot: q.a * 3 + q.sgn * 0.3 * age, a: sm5(k / 0.1) * (1 - sm5((k - 0.45) / 0.55)) * (1 - s2 * s) * vk, k }; };
    x10.royk = F.slor('damp', { modus: 'egen', n: 96, seed: 11, liv: [5, 8.5], str: [1.5, 2.8], farge: '#c2d0e8', skygge: '#3a465c', kjerne: 0.72, alb: 1, a: 0.7, tett: 1.35, taer: 1.9, kant: 0.6, gjen: 0.3, tak: 3, myk: 0.7, sted: ((f, tynn) => (i, tau, t, q) => { const r = f(i, tau, t, q); if (r && t < R10 && N15()) { r.a *= tynn(r); } return r; })(roykSted(12.4, 1e9, 4, 13, 0.5, 1.4, 2.2), r => 0.22 * (1 - sm5((r.p[1] - 5) / 5))) });   /* fødes i kroppshøyde og synker sakte: bakteppet han leses mot */
    x10.lekk = F.slor('damp', { modus: 'egen', n: 30, seed: 12, liv: [2.4, 3.6], str: [1.3, 2.4], farge: '#c8d6ee', skygge: '#3a465c', kjerne: 0.75, alb: 1, a: 0.66, tett: 1.4, taer: 1.8, kant: 0.55, gjen: 0.3, tak: 2.4, myk: 0.7, sted: roykSted(Q.LEAK, R10 - 0.9, 7, 15, 3.2, 5.5, 6) });
    /* varmen holder ikke: det han tok fra bålet, lekker ut av ham som hvit damp (oppover) i to sekunder, mens kulda velter ned */
    x10.damp = F.slor('damp', { n: 14, seed: 13, kilde: [GLC[0] + 0.6, 11, GLC[1] + 0.4], r0: 1.7, opp: 3.4, brems: 1.5, spre: 0.3, liv: [1.5, 2.4], str: [0.8, 1.5], a: 0.4, t0: Q.FREEZE + 0.02 }).stopp(30.6);   /* fra frysingen 28,78 og gjennom hele reisingen (kontrollen 11.12) */
    /* kastet: kulda går foran ham som en vegg av fokk ned gata og gjennom leiren */
    x10.kast = F.slor('fokk', { modus: 'kast', n: 24, seed: 14, kilde: [8.6, 2.4, -30], dir: nrm([-0.16, 0.04, 1]), spre: 0.4, fart: [30, 44], drag: 0.35, opp: 0.15, liv: [2.0, 3.2], str: [2.6, 5], strekk: 2.2, a: 0.5, farge: '#b4c2da', skygge: '#3a4660', gulv: 0, tak: 2.6, t0: Q.STING - 0.9 });
    /* pusten som damper: over tretoppene, mot bålet, i nærbildet etter at flammen frøs, og tunge pust etter brølet. [når, flak, fart, størrelse] */
    S.p10 = p10;
    { const BRE = [[10.9, 14, 3.6, 2.4], [25.35, 8, 2.2, 1.3], [29.45, 8, 2.6, 1.0], [R10 + 1.5, 10, 3.2, 1.7], [R10 + 3.4, 9, 2.8, 1.5]].map(e => { M8.setKy(S, e[0]); const m = headPt(S, 0, -0.3, 1.3), f = nrm(sub(headPt(S, 0, -0.42, 2.3), m)); return { t: e[0], n: e[1], v: e[2], r: e[3], m, f }; }), bi = [];
      BRE.forEach((e, ei) => { for (let j = 0; j < e.n; j++) bi.push(ei); });
      x10.pust = F.slor('damp', { modus: 'egen', n: bi.length, seed: 15, liv: [2.2, 3.4], str: [0.32, 0.62], farge: '#c4d2e8', skygge: '#46526a', kjerne: 0.85, alb: 0.7, a: 0.3, tett: 1.3, taer: 2, kant: 0.6, gjen: 0.35, tak: 1.6,
        sted(i, tau, t, q) { const e = BRE[bi[i]], age = t - e.t - 0.5 * q.u3; if (age < 0 || age > q.life) return null; const k = age / q.life, s = e.v * (1 - Math.exp(-1.6 * age)) / 1.6 * (0.5 + q.u2), sp = 0.25 * s + 0.2;
          return { p: [e.m[0] + e.f[0] * s + cos(q.a) * sp * q.u, e.m[1] + e.f[1] * s + sin(q.a) * sp * q.u + 0.25 * age - 0.12 * age * age, e.m[2] + e.f[2] * s + sin(q.a * 1.7) * sp * q.u], r: e.r * q.sz * (0.5 + 1.1 * (1 - Math.exp(-age * 1.4))), rot: q.a * 3 + q.sgn * 0.5 * age, a: sm5(k / 0.08) * (1 - sm5((k - 0.3) / 0.7)), k }; } });
      /* snøen som raser av ryggen og halsen når han bøyer seg ned mot bålet (24,75 →) */
      M8.setKy(S, 25.0); const sA = S.G.at('Spine2'), sB = S.G.at('Head');
      x10.ras = F.korn('sno', { felt: null, n: 170, seed: 16, kilde: { p: sA, til: sB, r: 0.9, form: 'linje' }, fart: { dir: [0, -1, 0], v: [0.3, 1.8], spre: 0.7 }, g: 7, drag: 0.9, turb: [0.25, 0.4, 0.4, 0.5], gulv: 0, liv: [2.4, 3.2], str: [0.05, 0.16], b: [0, 0.9], t0: 24.75, a: 0.9 });
      /* isen som faller når båndet av ild har frosset: skår langs buen slik den sto */
      M8.setKy(S, Q.FREEZE); const m = headPt(S, 0, -0.3, 1.2), ln = leanAt(Q.FREEZE), A = [ln[0] * 1.2, 1.5, ln[2] * 1.2], B = [mix(A[0], m[0], 0.2), mix(A[1], m[1], 0.78), mix(A[2], m[2], 0.2)], bz = u => { const v = 1 - u; return [A[0] * v * v + B[0] * 2 * u * v + m[0] * u * u, A[1] * v * v + B[1] * 2 * u * v + m[1] * u * u, A[2] * v * v + B[2] * 2 * u * v + m[2] * u * u]; };
      x10.skaar = F.korn('nupper', { n: 70, seed: 7, kilde: { p: [0, 0, 0] }, init: (i, r) => { const u = 0.1 + 0.88 * r(); return { p: bz(u), v: [1.2 * (r() - 0.5), 0.5 * r(), 1.2 * (r() - 0.5)], b: 0.05 + 0.25 * (1 - u) * r() }; }, g: 9.8, drag: 0.15, gulv: 0.04, liv: [2.6, 3.4], str: [0.06, 0.2], t0: Q.FREEZE + 0.3 }); }
    /* stegene: en ring av snø som går ut fra foten og blir stående, snø som drysser av trærne langs gata, og rim som løsner fra skuldrene og faller de femten meterne */
    x10.ring = [7, 8, 9, 10, 11].map((fi, k) => { const q = FF7[fi], big = k >= 3; return F.ring('sno', { p: [q[2], 0, q[3] + 1.2], R: big ? 9.5 : 7.5, hoyde: big ? 1.5 : 1.1, tf: 0.85, n: big ? 11 : 8, nr: big ? 70 : 44, bue: [2.97, 7.33], t0: q[0], liv: [2.6, 4.2], seed: 20 + k }); });   /* buen er åpen mot kameraene (kontrollen 11.12: aldri mellom ham og linsa) */
    x10.dryss = [7, 8, 9, 10].map((fi, k) => { const q = FF7[fi]; return F.korn('sno', { felt: null, n: 150, seed: 30 + k, kilde: { p: [q[2], 9, q[3]], r: [11, 3, 7], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0.4, 2.2], spre: 0.5 }, g: 5, drag: 1.1, turb: [0.3, 0.4, 0.4, 0.5], gulv: 0, liv: [2.2, 3.4], str: [0.04, 0.12], b: [0, 0.45], t0: q[0] + 0.05, a: 0.85 }); });
    x10.rim = [7, 8, 9, 10, 11, 12].map((fi, k) => { const q = FF7[fi], h = hipAt(q[0]); return F.korn(null, { slag: 'flak', n: 26, seed: 40 + k, kilde: { p: [h[0], 12.5, h[2] - 1], r: [3.2, 2, 3.4], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0.5, 2], spre: 0.9 }, g: 4.5, drag: 0.8, turb: [0.3, 0.4, 0.4, 0.5], spinn: 3, gulv: 0, liv: [3, 4.4], str: [0.08, 0.22], farger: ['#eef6ff', '#b8cce4', '#7c94b4', '#3a4a62'], lys: 1.2, a: 0.9, b: [0.05, 0.4], t0: q[0] }); });
    /* Glaciate: sprekkene som farer ut over bakken, bakken som brytes opp, og fronten av snø som går ut og blir stående */
    x10.sprekk = [12, 11].map((fi, k) => F.lyn({ flate: { p: [FF7[fi][2], 0.05, FF7[fi][3] + 1.2], n: [0, 1, 0], r: k ? 13 : 17 }, grener: k ? 6 : 8, seed: 4 + k, bredde: 0.2, farge: '#6fbcec', kjerne: '#f2fbff', px: 1.5 }));   /* fra begge føttene (kontrollen 11.12), og de når ikke kameraet */
    x10.brudd = F.brudd({ form: [13, 0.7, 13], at: [GLC[0] + 1.5, -0.45, GLC[1] + 1.5], n: 64, seed: 6, treff: [FF7[12][2], 0, FF7[12][3]], tett: 0.55, kraft: 7, opp: 8.5, spinn: 3.2, gulv: 0, stoff: { a: '#050a12', b: '#0d1a28', f: '#8fb4d0', gloss: 0.9, is: 0.5 }, sprekkf: '#bfe6ff',
      stov: { farge: '#b2c2da', skygge: '#2c3648', a: 0.6 }, land: 0, t0: R10, tc: R10 - 0.04 });
    x10.glring = F.ring('sno', { p: [GLC[0], 0, GLC[1]], R: 22, hoyde: 4.5, tf: 0.9, n: 22, rusk: 0, bue: [2.75, 7.25], t0: R10, liv: [5, 7.5], seed: 9 });   /* kontrollen 11.12: fronten stopper før linsa (kameraet står 25 m unna) og er åpen mot oss */
    x10.lys = F.glod({ form: 'sommer', p: [GLC[0] - 0.8, 9.6, GLC[1] + 3.6], r: 2.6, farge: '#b4d6f4', n: 5, a: 0.6, seed: 3 });   /* suget ender i et hvitt lys foran brystet (bevegelseskortet: Glaciate) */   /* uten ringens egne korn: i denne størrelsen blir de halvmeters flak som legger seg foran linsa */
    x10.sprut = F.korn('sno', { felt: null, n: 300, seed: 8, kilde: { p: [GLC[0], 0.2, GLC[1]], r: [4.5, 0.2, 4.5], form: 'ring' }, fart: { dir: [0, 1, 0], v: [4, 17], spre: 0.55, ut: 22 }, g: 9.8, drag: 0.9, turb: [0.3, 0.3, 0.4, 0.5], gulv: 0, sprett: 0.2, skli: 0.6, liv: [1.5, 3.2], str: [0.05, 0.19], pot: 2.2, b: [0, 0.14], t0: R10, a: 0.9, naer: [1.5, 4] });
    /* bålet: glør som streker som kjøles, og glørne som suges opp i munnen hans når han drar i flammen */
    x10.glor = F.korn('glor', { n: 36, seed: 3, kilde: { p: [0, 0.45, 0], r: [0.26, 0.1, 0.26], form: 'skive' }, fart: { dir: [0, 1, 0], v: [0.7, 2.3], spre: 0.45 }, liv: [1.1, 2.5], str: [0.01, 0.026], strekk: 0.03, lang: 1.5 });
    x10.sug = F.korn('glor', { n: 70, seed: 5, strekk: 0.03, kilde: { p: [0, 0.6, 0], r: [0.32, 0.25, 0.32], form: 'skive' }, fart: { dir: [0, 1, 0], v: [1, 3], spre: 0.7 }, liv: [0.7, 1.5], str: [0.014, 0.038], turb: [0.25, 0.6, 0.6, 0.5], sug: { til: [0, 8, 0], k: 1.7 }, kjol: 0.6, t0: Q.DRAW - 0.1 });
    /* flammen i laget oppå, tegnet etter røyken (flammen skriver ikke dybde, så røyk bak bålet ble ellers tegnet over den), med dybden lest som resten av kassa */
    { const vs = FLV.replace('varying vec2 vQ;', 'varying vec2 vQ; varying float vZ;').replace('gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', 'vZ = -(viewMatrix * vec4(w, 1.)).z; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }');
      const fs = FLF.replace('varying vec2 vQ;', 'varying vec2 vQ; varying float vZ;').replace('float tng(', X.fx.GLSL.DEP + 'float tng(').replace('void main(){', 'void main0(){') + '\nvoid main(){ main0(); gl_FragColor.rgb *= fxSoft(vZ, .35); }';
      x10.ild = new T.Mesh(S.flame.geometry, F.mat(vs, fs, S.FL, { lag: 2, bl: 'add' })); F.inn(x10.ild, 2, 36); x10.ild.visible = false; }
    /* røyktråden som står rett opp av den frosne flammen */
    x10.traad = F.slor('royk', { n: 10, seed: 17, kilde: [0.05, 1.7, 0], r0: 0.04, opp: 1.1, brems: 3, spre: 0.05, liv: [3, 4.5], str: [0.1, 0.2], tg: 3, a: 0.5, farge: '#8a8f9c', skygge: '#20242c', t0: Q.FREEZE + 0.15 }).stopp(Q.FREEZE + 6); };

  /* Brølet og holdet (lagt oppå bevegelsen fra runde 8; beina og føttene røres ikke): pust inn før kastet, så silhuetten er størst og holdes (31,1–31,8); hodet rister
     fra side til side mens kroppen holder brølet (under 3 Hz, bevegelseskortet: SV-introen); og etterpå er han tom: tunge pust, hoftene som synker og løftes med dem,
     og et skjelv som vandrer. */
  const p10 = (q, t) => { if (!N10('bev9')) return; const a = t - R10, o = q.o, e = q.e;
    const inh = sm5((t - (R10 - 1.1)) / 0.55) * (1 - sm5((t - (R10 - 0.45)) / 0.16));
    o.sp2 -= 4 * inh; o.tor -= 3 * inh; o.n = o.n.map((v, i) => v + (i < 3 ? -5 : 3) * inh); q.hw[1] -= 0.22 * inh; e.wu = [e.wu[0] + 7 * inh, e.wu[1] + 7 * inh];
    const shk = a > 0.05 ? Math.exp(-(a - 0.05) / 0.5) * sin(TAU * 2.7 * (a - 0.05)) * sm5((a - 0.05) / 0.08) : 0;
    o.ny = o.ny.map((v, i) => v + shk * [0.5, 1, 1.5, 2, 2.2, 1.6][i]); e.roll = (e.roll || 0) + 4 * shk;
    const af = sm5((a - 0.9) / 0.9), ph = TAU * 0.52 * (a - 0.9), br = sin(ph), br2 = sin(ph - 0.9);
    o.tor += 2.4 * af * br; o.sp2 += 2.0 * af * br2; q.hw[1] += af * (-0.12 + 0.1 * br); o.n = o.n.map((v, i) => v + af * (i < 3 ? 1.2 * br2 : -1.6 * br2)); e.wu = [e.wu[0] + af * (2.5 * br2 + 1), e.wu[1] + af * (2.5 * br2 - 1)];
    e.tl = [e.tl[0] + af * 2.5 * br2, e.tl[1] + af * 3.5 * sin(ph - 1.6)];
    const tw = X.fx.hold.skjelv(t, { n: 3, hz: 2.3, a: 0.5 * af * (1 - 0.5 * sm5((a - 3) / 2)), seed: 4 }); o.n[1] += tw[0]; o.n[3] += tw[1]; o.sp2 += tw[2]; };

  /* Runde 10 for hvert bilde (kalt til slutt i stage): hva som synes, og hvor langt hver ting er kommet. ar = arenaen (bare isen, ferdig vokst). */
  const act10 = (S, t, ar) => { const x = S.x, F = S.fx, n10 = N10(), on = k => n10 && !KEY(k), ice = on('is9'), aG = ar ? 99 : t - R10, aF = ar ? 99 : t - Q.FREEZE - 0.22, I = S.I || 0;
    x.glac.m.visible = ice && aG > 0; x.glac.u.uT.value = aG; x.glac.u.uFl.value = aG > 0 ? 1.5 * Math.exp(-aG / 0.9) : 0; x.glac.u.uGlL.value.set(GLC[0], 2.5, GLC[1], !ar && aG > 0 ? 1.7 * Math.exp(-aG / 0.4) : 0);
    x.frost.m.visible = ice && !ar; x.frost.u.uT.value = t; { let la = 9; for (const q of FF7) if (q[0] <= t) la = t - q[0]; x.frost.u.uFl.value = 0.05 + 0.8 * Math.exp(-la / 0.45); }
    x.flame.m.visible = ice && aF > 0; x.flame.u.uT.value = aF; x.flame.u.uFl.value = aF > 0 ? Math.exp(-aF / 0.4) : 0; x.flame.u.uEmb.value = 0;   /* kontrollen 11.12: ingen rød glød i isflammen etter kuttet 29,05 (den siste gloa blir øyet i neste bilde) */
    if (ice) { S.spikes.visible = false; S.frost.visible = false; S.fflame.visible = false; }
    if (!F) return; const sno = on('sno9'), ryk = on('royk9'), bal = on('bal9');
    F.lys(0, [0, 0.9 + 3.2 * S.dk, 0], FIREC, 11, n10 ? 2.1 * I * (S.fl || 1) : 0); F.lys(1, [GLC[0], 3, GLC[1]], '#a8dcff', 20, n10 && aG > 0 ? 2.4 * Math.exp(-aG / 0.5) : 0);
    /* snøen */
    { const o = SNT10(t), v = snowV10(t), still = (t > 12.6 && t < Q.STING) || (t >= Q.FREEZE && t < Q.LEAK) ? 0 : 1, emp = 1 - sm5((t - (R10 - 0.5)) / 0.35) * (1 - sm5((t - R10 - 0.15) / 0.4));
      const A = [0.85 * emp, (0.55 * sm5((t - Q.STING) / 3.5) + 0.3 * sm5((t - Q.LEAK) / 1.5) + 0.12) * emp];
      x.sno.forEach((s, i) => { s.m.visible = sno; const kx = i ? 1.5 : 1, ky = i ? 1.7 : 1; s.u.uOff.value.set(o[0] * kx, o[1] * ky, o[2] * kx); s.u.uVel.value.set(v[0] * kx, v[1] * ky, v[2] * kx); s.u.uSn.value.y = still; s.u.uA.value = A[i]; }); S.snow.visible = !sno; if (sno) S.snow2.visible = false; }
    /* røyken, disen og det stegene gjør */
    for (const k of ['royk', 'lekk', 'damp', 'kast', 'pust', 'traad']) x[k].o3.visible = ryk; x.ras.o3.visible = ryk;
    for (const r of x.ring.concat([x.glring])) { r.front.o3.visible = ryk; if (r.rusk) r.rusk.o3.visible = ryk; } for (const m of x.dryss.concat(x.rim, [x.sprut])) m.o3.visible = ryk;
    { const d = (0.012 + 0.05 * sm5((t - Q.STING - 0.4) / 4) + 0.05 * sm5((t - Q.LEAK) / 1.6)) * (1 - 0.96 * empt(t)) * 1.5 * (t >= CUT[2] && t < CUT[3] ? 0.05 : 1); x.teppe.o3.visible = ryk && d > 0.001; x.teppe.u.uA.value = d; }
    for (const m of [S.mAmb, S.mPlume, S.mGust, S.mLeakA, S.mLeakB, S.mRoar].concat(S.mStep, S.mFall)) m.visible = !ryk; if (ryk) { for (const m of S.r7) if (m !== S.snow2 && m !== S.frost && m !== S.r7[0] && m !== S.r7[2]) m.visible = false; for (const m of S.r9) if (m !== S.r9[0] && m !== S.r9[1]) m.visible = false; }
    { const bk = (1 - empt(t)) * (t >= R10 ? 0.8 : 1), bl = 1 - 0.9 * sm5((t - R10) / 0.5); if (N15() && !ar && t < R10) S.r7[0].visible = S.r9[0].visible = false; S.r7[0].material.uniforms.uA.value = ryk ? 0.6 * bk : 0.5; S.r7[2].material.uniforms.uA.value = ryk ? 0.22 * (1 - empt(t)) : 0.22; if (ryk) { S.r9[0].material.uniforms.uA.value = 0.46 * bk * bl; S.r9[1].material.uniforms.uA.value = 0.2 * bl * (1 - empt(t)); } }   /* bakteppet: den myke røyken fra runde 7 og 9 står igjen BAK ham (laget bak figuren), så han leses som en svart form mot den i mørket (17–22 s); i suget tømmes den */
    /* Glaciate */
    { const b = x.brudd, vis = ice && aG > -0.05; b.o3.visible = vis; if (b.stov) b.stov.o3.visible = vis; if (b.grus) b.grus.o3.visible = vis;
      const lv = ice && aG >= 0, n = floor(aG * 30 + 1e-6); x.lys.k(ice ? (t < R10 ? sm5((t - (R10 - 0.85)) / 0.8) : 1.3 * Math.exp(-aG / 0.1)) : 0); x.lys.o3.scale.setScalar(t < R10 ? 0.9 + 1.7 * sm5((t - (R10 - 0.85)) / 0.8) : 2.6); for (const L of x.sprekk) { const u = L.u; L.o3.visible = lv; if (lv) { u.uFront.value = n < 1 ? 0.5 : 1; u.uBr.value = 1; u.uLead.value = 0; u.uCore.value = n < 2 ? 1.2 : 0.05 + 0.5 * Math.exp(-(aG - 0.07) / 0.45); u.uGlo2.value = n < 2 ? 0.8 : 0.25 * Math.exp(-aG / 0.45); u.uTrace.value = 0.1; } } }
    /* bålet */
    x.ild.visible = bal && S.flame.visible; if (bal) S.flame.visible = false;
    x.glor.o3.visible = bal && I > 0.05; x.glor.u.uA.value = min(1, I * I) * (1 - sm5((t - Q.FREEZE + 0.7) / 0.6));   /* glørne dør før frosten kommer */ { const ln = leanAt(t); x.glor.u.uWind.value.set(ln[0] * 3, 0.3, ln[2] * 3); } if (bal) { S.embers.visible = false; S.emb9.visible = false; }
    x.sug.o3.visible = bal && t > Q.DRAW - 0.1 && t < Q.FREEZE; x.skaar.o3.visible = bal && aF > 0; };

  /* ---------- Stedet for hvert bilde ---------- */
  const FRK = [[7, 9], [8, 10], [9, 11], [10, 13.5], [11, 12], [6, 7]];   /* frostens stjerner: hvilket nedslag, og hvor langt den når */
  const stage = (S, t, ar) => { if (S.fx) S.fx.bilde(t); const U = K.U(), LU = S.LU, I = ar ? 0 : fireI10(t), au = !ar && N10() ? aurAt10(t) : aurAt(t), dk = sm5((t - Q.DRAW) / 1.3) * (t < Q.FREEZE ? 1 : 0), N9 = !OLD9();
    const fl = N9 && !ar ? 1 + 0.13 * X.noise(t, 31, 6.5) + 0.07 * X.noise(t, 32, 15) : 1; S.fl = fl;   /* runde 9: lyset fra bålet flakker på snøen, steinene og ham (små, raske utslag, ikke blink) */
    U.uFog.value.set(N9 && !ar ? mix(34, 25, sm5((t - Q.STING) / 5) * (1 - sm5((t - Q.LEAK) / 1.5))) : 34, 170, 0.985);   /* runde 9: disen tetner når han kommer, og letter igjen når kulda slår ut, så isveggen i Glaciate står klar */ U.uKey.value.set(AUR[0], AUR[1] + 0.35, AUR[2]).normalize(); U.uRim.value.set(AUR[0], 0.15, AUR[2]).normalize(); U.uRimK.value = 0.85; if (!ar) { const kn = max(/gslutt/.test(alt()) ? 0 : sm5((t - Q.NAME + 1.4) / 1.4), N15() ? 0.62 * sm5((t - Q.LEAK - 0.7) / 1.0) * (1 - sm5((t - R10 + 0.45) / 0.4)) : 0);   /* disbanken: i reisingen og holdet (29,8–31,8) tar nordlyset litt i kanten, så han leses uten den hvite skiven */ U.uRimK.value = 0.85 + 1.1 * kn; if (kn > 0) { const cp = K.camPos(), q = (S.f || S.fig || {}).root, bx = q ? q.position.x - cp.x : AUR[0], bz = q ? q.position.z - cp.z : AUR[2], bl = Math.hypot(bx, bz) || 1; U.uRim.value.set(mix(AUR[0], -0.55 * bz / bl, kn), mix(0.15, 0.75, kn), mix(AUR[2], 0.55 * bx / bl, kn)).normalize(); } U.uRimC.value.setRGB(0.435 + 0.3 * kn, 0.816 + 0.5 * kn, 0.722 + 0.5 * kn); }   /* 15.12: nordlyset tar sterkere i kanten på ham i sluttbildet, så han leses på en telefon (verden er like mørk; den gamle bak 'gslutt') */
    U.uKeyC.value.setRGB(0.06 * au[0] / 0.42, 0.125 * au[0] / 0.42, 0.125 * au[0] / 0.42); U.uShC.value.setRGB(0.082, 0.1, 0.145);
    LU.uFire.value.set(0, 0.9 + 3.2 * dk, 0, I * (1 + 0.5 * dk) * fl); LU.uAur.value = au[0]; S.SKY.uAu.value.set(au[0], au[1], au[2] || 0, au[3] || 0);
    /* flammen */
    const ln = leanAt(t), h = (0.7 + 0.85 * I) * (1 + 0.5 * dk) * (N9 ? 1.25 : 1); S.flame.visible = I > 0.01; S.FL.uV9.value = N9 ? 1 : 0; S.FL.uFl.value.set(h, (N9 ? 1.5 : 1.0) * (0.75 + 0.3 * I) * (1 - 0.35 * dk), min(1.25, 0.35 + 0.95 * I), 0.55 * (1 - sm5((I - 0.16) / 0.25))); S.FL.uLn.value.set(ln[0], 0, ln[2]);
    S.embers.material.uniforms.uA.value = I; S.embers.material.uniforms.uWind.value.set(ln[0] * 3, 0, ln[2] * 3); S.embers.visible = I > 0.05;
    for (const m of S.logs) m.material.uniforms.uEm.value = 1.3;
    /* frosten */
    S.GU.uFr.value.forEach((v, k) => { const q = FFA()[FRK[k][0]], a = t - q[0]; if (a < 0 && !ar) { v.set(0, 0, 0, 0); return; } const b = ar ? 99 : a; v.set(q[2], q[3] + 1.5, FRK[k][1] * (1 - Math.exp(-b / 0.5)) + 0.25 * min(b, 8), min(1, b / 0.06) + (b < 2.6 ? 1.7 * Math.exp(-b / 0.55) : 0)); });
    { const a = ar ? 99 : t - Q.ROAR; S.GU.uGl.value.set(GLC[0], GLC[1], a < 0 ? 0 : 42 * (1 - Math.exp(-a / 0.45)) + 14 * min(a, 20), a < 0 ? 0 : 0.2 + 2.2 * Math.exp(-a / 0.7)); S.IU.uT.value = a; S.IU.uFl.value = a > 0 ? Math.exp(-a / 1.1) * (N9 && !ar ? 1.6 : 1) : 0;   /* runde 9: isen lyser sterkere i det den skyter opp */ S.spikes.visible = a > 0; }
    { const a = ar ? 99 : t - Q.FREEZE; S.FU.uT.value = a; S.FU.uFl.value = a > 0 ? Math.exp(-a / 0.45) + (t > Q.ROAR ? 0.6 * Math.exp(-(t - Q.ROAR) / 1.2) : 0) + (N9 && !ar ? 0.5 : 0) : 0; S.fflame.visible = a > 0; }   /* runde 9: den frosne flammen blir stående som blek is som synes (før sluknet den i mørket) */
    /* trærne */
    { const w = windAt(t); S.TU.uWd.value.set(w[0], w[1], w[2], 0); let sk = null; for (const q of FFA()) if (q[0] <= t) sk = q; const a = sk ? t - sk[0] : 9; S.TU.uShk.value.set(sk ? sk[2] : 0, sk ? sk[3] : 0, 26, ar ? 0 : Math.exp(-a / 0.45));
      S.TU.uRm.value.set(ar ? 500 : max(HIP(t)[2] + 9, -42 + 34 * max(0, t - Q.STING + 0.9)) + 500 * sm5((t - Q.ROAR) / 0.6), 16, OLD7() ? 1 : N10('is9') ? 1.45 - 0.6 * sm5((t - Q.ROAR) / 0.6) : 1.45, 0); }
    /* snøen */
    { const o = SNT(t), still = (t > 12.6 && t < Q.STING) || (t >= Q.FREEZE && t < Q.LEAK) ? 0 : 1; S.SN.uOff.value.set(o[0], o[1], o[2]); S.SN.uSn.value.set(0.5, still, 150, 0); }
    { const on = !ar && !OLD7(), o = SNT(t), still = (t > 12.6 && t < Q.STING) || (t >= Q.FREEZE && t < Q.LEAK) ? 0 : 1; for (const m of S.r7) m.visible = on; { const o9 = on && !OLD9(); for (const m of S.r9) m.visible = o9; { const bl = 1 - 0.9 * sm5((t - Q.ROAR) / 0.5); S.r9[0].material.uniforms.uA.value = 0.4 * bl; S.r9[1].material.uniforms.uA.value = 0.2 * bl; }   /* brølet blåser den nye røyken og fokket bort, så isveggen står klar */ S.emb9.visible = o9 && I > 0.05; S.emb9.material.uniforms.uA.value = min(1, I); const ln9 = leanAt(t); S.emb9.material.uniforms.uWind.value.set(ln9[0] * 3, 0, ln9[2] * 3); }   /* runde 7: alt det nye følger tiden, og er borte i arenaen og bak de gamle nøklene */
      S.SN2.uOff.value.set(o[0] * 1.5, o[1] * 1.7, o[2] * 1.5); S.SN2.uSn.value.set(0.5 * sm5((t - Q.STING) / 3.5) + 0.25 * sm5((t - Q.LEAK) / 1.5), still, 230, 0);
      let la = 9; for (const q of FF7) if (q[0] <= t) la = t - q[0]; S.FR.uT.value = t; S.FR.uFl.value = 0.1 + 0.6 * Math.exp(-la / 0.5);
      const rm = (a, b) => on ? sm5((t - a) / (b - a)) : ar && !OLD7() ? 1 : 0, R = S.rime; R.bark.uniforms.uRime.value = rm(22.6, 25.6); R.pack.uniforms.uRime.value = rm(23.6, 26.4); R.stone.uniforms.uRime.value = rm(24.5, 28.6); R.cloth.uniforms.uRime.value = rm(25.5, 29); R.wood.uniforms.uRime.value = rm(Q.FREEZE, Q.FREEZE + 0.5); }
    if (/lys/.test(alt())) { U.uShC.value.setRGB(0.5, 0.52, 0.58); U.uKeyC.value.setRGB(0.5, 0.5, 0.5); U.uFog.value.set(200, 900, 0.5); }
    if (ar) S.GU.uFtK.value.set(0, 0, 0, 0); else { const fa = OLD7() ? footAt : motOf().footAt, a = fa(0, t), b = fa(1, t); S.GU.uFt.value.set(a.p[0], a.p[2] + 1.2, b.p[0], b.p[2] + 1.2); S.GU.uFtK.value.set(max(0, 1 - a.p[1] / 2.5), max(0, 1 - b.p[1] / 2.5), 1, 0); }
    S.I = I; S.dk = dk; S.au = au; if (S.x) act10(S, t, ar); };

  /* ---------- Kameraene: der et menneske kunne stått, lavt, på stativ. Sju bilder på trettisju sekunder. ---------- */
  const CUT = [0, 4.4, 17.1, 21.75, 24.25, Q.LEAK];
  const SRC = [
    /* 1 leiren i krateret om natta: bålet, treneren, skogen rundt, gata og nordlyset bak */
    t => { const k = sm5(t / 4.8); return [mix(-17.2, -16.4, k), 1.5, mix(21.2, 20.4, k), 2.5, 4.4, -8, 40]; },
    /* 2 bak treneren, det lange bildet: noe går bak trærne, pusten over tretoppene, flammen legger seg mot mørket, stillheten, kastet, og øynene */
    t => { const k = sm5((t - 4.4) / 12.7); return [mix(-3.7, -3.4, k), 1.2, mix(6.0, 5.6, k), mix(3.4, 4.3, k), mix(4.4, 6.4, k), -20, 50]; },
    /* 3 lavt ved bålet, mot gata: tre steg i mørket, og frosten som kommer langs bakken */
    t => { const k = sm5((t - 17.1) / 4.6); return [-1.3, 0.42, mix(3.6, 3.3, k), mix(7.2, 6.6, k), mix(3.6, 4.4, k), -20, 52]; },
    /* 4 bak treneren: foten lander i lyset, og beinet forsvinner opp i mørket */
    t => { const k = sm5((t - Q.FOOT - 0.5) / 1.6); return [-1.4, 0.85, 8.8, 1.6, mix(3.6, motOf() === MOT[8] ? 5.6 : 4.6, k), -4.5, 58]; },   /* runde 8: hodet står høyere, så kameraet vippes litt mer opp mot slutten (øynene glimter i kanten som før) */
    /* 5 fra siden, på stativ: den andre foten, hodet som kommer ned av mørket, flammen som dras opp til ham, og hele kroppen i lyset nedenfra, én gang */
    t => { const k = sm5((t - 24.25) / 4.6); return [mix(-13.6, -13.0, k), 1.1, mix(1.7, 1.4, k), 2.5, mix(5.6, 6.2, k), -2.2, mix(61, 58, k)]; },
    /* 6 kulda slår ut av ham. Kameraet står på ham, trekkes ut til det vide bildet med treneren foran, og står stille mens han brøler og Glaciate går over bildet (Jazz 8.12).
       Det ser mot −z, som kameraet i kampen, og han vender mot treneren nede til venstre */
    t => { const z = sm5((t - Q.LEAK - 0.9) / 1.5), fv = 2 * Math.atan(Math.exp(mix(Math.log(Math.tan(17 * RAD)), Math.log(Math.tan((OLD7() ? 33 : motOf() === MOT[8] ? 38.5 : 35) * RAD)), z))) / RAD; return [CAMW[0], CAMW[1], CAMW[2], mix(6.4, 2.6, z), mix(15.5, OLD7() ? 7.6 : motOf() === MOT[8] ? 10.2 : 8.7, z), mix(-7.6, -6, z), fv]; }];   /* runde 8: kroppen står 0,5 m høyere og nærmere, så siktepunktet er løftet 1,5 m og bildet åpnet 3,5° (hele hodet og øynene i bildet i holdet) */   /* runde 7: han står bredere og litt nærmere, så det vide bildet er løftet og åpnet litt (hodet og øynene skal være i bildet i holdet) */
  const RIG = ['kran', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: i === 5 ? 5 : 1.5, z: 1, amp: i === 5 ? 0.5 : 1 }));
  const dbg = () => typeof window !== 'undefined' ? window : {};
  const late = (S, t) => { const cp = K.camPos(); S.sky.position.copy(cp); K.face(S.dum); const r = S.rt.set(1, 0, 0).applyQuaternion(S.dum.quaternion); S.FL.uRt.value.copy(r);
    /* tråden: fra flammens topp, opp i en bue, til munnen hans */
    const a = t - Q.DRAW, on = a > 0 && t < Q.FREEZE + (N10('bal9') ? 0.3 : 0.14); S.thread.visible = on; if (on) { const m = headPt(S, 0, -0.3, 1.2), ln = leanAt(t), A = [ln[0] * 1.2, 1.5, ln[2] * 1.2]; S.TH.uA.value.set(A[0], A[1], A[2]); S.TH.uC.value.set(m[0], m[1], m[2]); S.TH.uB.value.set(mix(A[0], m[0], 0.2), mix(A[1], m[1], 0.78), mix(A[2], m[2], 0.2));
      S.TH.uK.value.set(sm5(a / 1.3), min(1, a / 0.25) * (t >= Q.FREEZE ? max(0, 1 - (t - Q.FREEZE) / 0.13) : 0.85 + 0.2 * X.noise(t, 9, 5)), t >= Q.FREEZE ? 1 : 0, 0.58); const b10 = N10('bal9'); S.TH.uFz.value = !b10 || t < Q.FREEZE ? 9 : 1.06 - 1.14 * sm5((t - Q.FREEZE) / 0.25); if (b10) { S.TH.uK.value.w = 1.25; if (t >= Q.FREEZE) { S.TH.uK.value.y = 0.9; S.TH.uK.value.z = 0; } } if (S.x && S.x.sug) S.x.sug.u.uSuck.value.set(m[0], m[1], m[2], 1.7); }
    { const on15 = N15() && t > 12.4 && t < R10, A = on15 ? sm5((t - 12.8) / 2.4) * (1 - empt(t)) : 0; for (const m of S.bank) m.visible = A > 0.004;
      if (A > 0.004) { const c = S.cq, fx = c[3] - c[0], fz = c[5] - c[2], fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl, h = MOT[8].hip(t), dp = (h[0] - c[0]) * ux + (h[2] - c[2]) * uz;
        S.bank.forEach((m, i) => { const o = dp + [4.5, 11, 21][i]; m.position.set(c[0] + ux * o, 0, c[2] + uz * o); m.rotation.set(0, Math.atan2(-ux, -uz), 0); const u = m.material.uniforms; u.uRx.value.set(-uz, ux); u.uHp.value.set(h[0], h[1], h[2]); u.uTb.value = t * [1, 0.7, 0.45][i]; const hk = sm5((t - Q.LEAK - 0.4) / 1.4); u.uH.value = [29, 32, 20][i] * (1 + 0.55 * hk); u.uA.value = A * [0.74, 0.7, 0.62][i] * (1 + 0.2 * hk); }); } }
    if (S.fx && S.x && S.x.royk) { const cp = K.camPos(), h = MOT[8].hip(t), d = nrm([cp.x - h[0], 0, cp.z - h[2]]), au = S.au ? S.au[0] : 0.4, G = S.G;   /* runde 10, med bildets kamera */
      S.fx.lys(2, [h[0] + d[0] * 7, 11, h[2] + d[2] * 7], '#a4bce4', 30, N10('royk9') && t > 12 ? (0.9 + 0.5 * au) * (1 - 0.55 * sm5((t - Q.ROAR) / 0.8)) : 0);   /* et kaldt, blekt lys på kamerasiden som bare røyken, disen og kornene tar imot: røyken bak ham blir blek, og han står svart mot den */
      const c = G.at('Spine2'), e = nrm([cp.x - c[0], cp.y - c[1], cp.z - c[2]]); S.x.lys.plass([c[0] + e[0] * 4.2, c[1] - 0.8 + e[1] * 4.2, c[2] + e[2] * 4.2]); }   /* lyset foran brystet i suget står foran brystet slik det er nå */
    S.shards.at(t, Q.FREEZE, { g: 9.81, floor: 0.05 }); S.burst.at(t, Q.ROAR, { g: 16, floor: 0.05 }); if (N10('bal9')) S.shards.visible = false; if (N10('is9')) S.burst.visible = false; };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || (S.db ? S.dbc : LIVE[i](t)); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; S.cq = q; late(S, t); const P = S.post; P.vig = 0.5; if (S.db) { S.thread.visible = false; S.shards.visible = false; S.burst.visible = false; P.vig = S.db === 2 ? 0.95 : 0.5; return; }
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.9);
    if (i === 1) P.sh = X.hks(S, t, [5.4, 7.2, 9.0, 10.4], 0.5, 0.12, 'f', [9, 0, -45]) + X.hk(S, t, Q.STING + 0.08, 1.0, 0.7, 'e', [9, 3, -30]) + X.rk(S, 0.22 * hit(t, Q.STING, 2.2), 2.4);
    if (i === 2) P.sh = X.hk(S, t, Q.STEP[0], 0.7, 0.55, 'f', [11, 0, -28]) + X.hk(S, t, Q.STEP[1], 0.7, 0.8, 'f', [6.4, 0, -21]) + X.hk(S, t, Q.STEP[2], 0.8, 1.1, 'f', [10.6, 0, -13.5]);
    if (i === 3) P.sh = X.hk(S, t, Q.FOOT, 1.0, 2.1, 'f', [5.05, 0, -9.6]);
    if (i === 4) P.sh = X.hk(S, t, Q.FOOT2, 0.9, 1.2, 'f', [9.75, 0, -8.6]);
    if (i === 5) { P.sh = X.hk(S, t, Q.ROAR, 1.3, 3.3, 's', [STAMP[0], 0, STAMP[1]]) + X.hk(S, t, Q.ROAR + 0.06, 1.8, 0.9, 'b', S.mth) + X.rk(S, 0.3 * sm5((t - Q.LEAK) / 0.3) * (1 - sm5((t - Q.LEAK - 1.2) / 1.5)), 2.2); X.mouth(S, S.f, Q.ROAR, t); P.spd *= N10('royk9') ? 0 : 0.14;   /* runde 10: brølet svares av fronten i snøen, ikke av hvite streker */ P.spc = '#c4e6ff'; }
    if (W.HOOK) W.HOOK(S); }]);

  /* Dreiebokas grove stillbilder av de to andre retningene (G3D.alt[646] = 'db2' «Grotta», 'db3' «Muren»): bare til dreieboka */
  const dbStill = (S, n) => { const U = K.U(); stage(S, 0.5, 0); S.flame.visible = false; S.embers.visible = false; S.thread.visible = false; S.LU.uFire.value.w = 0; S.KL.uPl.value.w = 0; S.KL.uRi.value.w = 0; S.f.set('uMul', [0.56, 0.6, 0.66]); S.eyeK = 0.9; S.f.eye(0, 0, 0.9);
    if (n === 2) { S.trees.visible = false; S.spikes.visible = true; S.IU.uT.value = 99; S.IU.uFl.value = 0.25; S.GU.uGl.value.set(GLC[0], GLC[1], 80, 0.2); S.SKY.uAu.value.set(0.75, 0, 0, 0); S.LU.uAur.value = 0.75; U.uFog.value.set(20, 110, 0.985);
      const o = blend({ stand: 0.6, walk: 0.4 }), hw = [GLC[0], 0, GLC[1]], psi = -0.6, c = cos(psi), sn = sin(psi), ft = sd => ({ p: [hw[0] + sd * 2.2 * c - 1.4 * sn, 0, hw[2] - sd * 2.2 * sn - 1.4 * c] }); setBody(S, o, hw, psi, [ft(1), ft(-1)], { yaw: [-3, -4, -4, -4, -3, -3] });
      if (S.br) { S.br.root.position.set(-1.6, 0, 4.2); S.br.root.rotation.set(0, 2.6, 0); S.br.root.scale.setScalar(S.brs); S.br.add({ '*ArmA': [0, 0, -1.25] }, 1); S.BL.uPl.value.w = 0; } S.dbc = [-4.2, 1.25, 15.5, 3.0, 8.2, -8, 58]; }
    else { S.wall.visible = true; S.SKY.uAu.value.set(0.6, 0, 0, 0); S.LU.uAur.value = 0.6; S.LU.uFire.value.set(-1.0, 4.4, -11.8, 1.1); S.TU.uRm.value.set(-18, 10, 1, 0);
      const o = blend({ tall: 1 }), hw = [5.5, 0, -24], psi = -0.2, c = cos(psi), sn = sin(psi), ft = sd => ({ p: [hw[0] + sd * 2.2 * c - 1.4 * sn, 0, hw[2] - sd * 2.2 * sn - 1.4 * c] }); setBody(S, o, hw, psi, [ft(1), ft(-1)], { yaw: [-2, -3, -3, -3, -3, -3], nk: [0, 0, 4, 6, 6, 4] });
      if (S.br) { S.br.root.position.set(-2.2, 0, 2.4); S.br.root.rotation.set(0, 2.9, 0); S.br.root.scale.setScalar(S.brs); S.br.add({ '*ArmA': [0, 0, -1.25], Head: [0, 0.35, 0], Neck: [0, 0.15, 0] }, 1); S.BL.uPl.value.set(-1.0, 4.4, -11.8, 0.5); } S.dbc = [-3.4, 1.25, 8.6, 2.6, 6.4, -13, 54]; }
    S.mth = headPt(S, 0, -0.3, 1.2); S.eyeP = [headPt(S, 0.285, 0.33, 0.68), headPt(S, -0.285, 0.33, 0.68)]; S.rw = 0; S.I = 0; S.db = n; };
  /* ---------- Lydene: lydsengen (verdens lyder: bålet, vinden, stegene, isen, sub under brølet) ligger i pakken (work/raids3d/kyurem/lyd/bed.py) og følger filmens klokke.
     Uten den går plassholderne (CUES) av pakkens egne lyder. Tekstlinja har korte blipp i appens knappetone. ---------- */
  const BED = 'sfx/natur/kyurem_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const LINE = 'It comes at night, with the cold.', CPS = 22, LT0 = 1.1, LOUT = 4.0;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.kytekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 880 : 784, i / CPS, 0.042, 0.07, 'square'); } } return []; };
  X.snd.kysteg = k => { pks('Rock Slide', 0.2 + 0.1 * (k || 0), { rate: 0.5, len: 1.4, fade: 0.9 }); if (hasT()) tone(44, 0, 0.9, 0.12 + 0.04 * (k || 0), 'sine', 30); return [40 + 25 * (k || 0)]; };
  X.snd.kykast = () => { pks('Icy Wind', 0.4, { rate: 0.7, len: 3, fade: 2 }); return [30, 20, 30]; };
  X.snd.kyfrys = () => { pks('Ice Shard', 0.4, { rate: 0.8, len: 1, fade: 0.6 }); return [20]; };
  X.snd.kyut = () => { pks('Blizzard', 0.35, { rate: 0.6, len: 3, fade: 2 }); return [20, 20, 20]; };
  X.snd.kyglac = () => { pks('Glaciate', 0.6, { rate: 0.7, len: 3, fade: 2 }); pks('Avalanche', 0.4, { rate: 0.6, len: 3, fade: 2 }); if (hasT()) tone(36, 0, 2.4, 0.24, 'sine', 22); return [200, 40, 160]; };
  X.snd.kyglx = () => { pks('Kyurem Glaciate', dbg().GLV || 1.6, { off: 0.15, len: 2.0, fade: 0.4 }); return []; };   /* Glaciate fra Epidemic (Jazz 8.12: «3. på lydene.»; lyd/lyder.py) oppå sengen:
     i sengen druknet den under skriket (sengens topp er normalisert), så den spilles her, på stampet sammen med brølet */
  X.sfx.push('Rock Slide', 'Icy Wind', 'Ice Shard', 'Blizzard', 'Glaciate', 'Avalanche', 'Kyurem Glaciate');
  const CUES = [[Q.STING, 'kykast'], [Q.STEP[0], 'kysteg', 0], [Q.STEP[1], 'kysteg', 1], [Q.STEP[2], 'kysteg', 2], [Q.FOOT, 'kysteg', 3], [Q.FOOT2, 'kysteg', 2], [Q.FREEZE, 'kyfrys'], [Q.LEAK, 'kyut'], [Q.ROAR, 'kyglac'], [Q.ROAR, 'cry']];
  const hasBr = () => { if (!/(^|[^a-z])tr([^a-z]|$)/.test(alt())) return false; try { return BRok || (typeof PACK !== 'undefined' && !!PACK.man && PACK.man['3d'].f.indexOf('brendan.glb') >= 0); } catch (_) { return false; } };
  let BRok = false; try { if (G3D.src) Promise.resolve(G3D.src('brendan.glb')).then(u => { BRok = !!u; }, () => {}); } catch (_) {}   /* verktøysidene har ikke PACK: der spør vi motorens kilde når fila lastes */
  const ENV = { rim: '#6fd0b8', glow: '#000000', fog: '#04070d', glowH: 1, ink: '#02040a' };
  const mkFig = (K, T, S) => { const gl = K.model('kyurem'); if (!gl) throw new Error('kyurem.glb mangler i pakken');
    const f = K.figure(gl, { map: { Jaw: 'Head' } }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); S.KL = figPatch(T, f);
    const gb = K.model('brendan'); if (gb) { const fb = K.figure(gb, { id: 240 }); fb.clear(); fb.apply(); const bx = new T.Box3().setFromObject(fb.root), h = bx.max.y - bx.min.y; S.brs = 1.75 / (h > 0.1 ? h : 3.1); fb.root.scale.setScalar(S.brs); S.scene.add(fb.root); S.figs.push(fb); S.br = fb; S.BL = figPatch(T, fb, '.72'); } };

  G3D.def('c3:646', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, get models() { return hasBr() ? ['kyurem', 'brendan'] : ['kyurem']; }, edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D(), rt: new T.Vector3() }; place(T, S); mkFig(K, T, S); mkShards(T, S); build10(T, S, 1); return S; },
    act(S, t, o) { const W = dbg(), f = S.f, db = /db(\d)/.exec(alt()); S.wall.visible = false; S.trees.visible = true; S.db = 0; if (db) return dbStill(S, +db[1]); stage(S, t, 0);
      if (W.KYP) { const kp = W.KYP, po = Object.assign(blend(kp.W || { stand: 1 }, STIV() ? POSE : motOf().POSE3), kp.o || {}), hw = kp.hw || [7, 0, -6], psi = kp.psi || 0, c = cos(psi), s = sin(psi), V8 = motOf() === MOT[8], fw7 = kp.wd || (OLD7() ? 2.35 : V8 ? W8 : W7), fb7 = kp.bk != null ? kp.bk : OLD7() ? 0.5 : V8 ? HF8 : 1.7, ft = sd => { const x = hw[0] + sd * fw7 * c - fb7 * s, z = hw[2] - sd * fw7 * s - fb7 * c; return V8 ? { b: [x, SOLE8M, z], yaw: psi + sd * (kp.out != null ? kp.out : OUT8) * RAD, pitch: 0, st: 1 } : { p: [x, 0, z] }; }; setBody(S, po, hw, psi, kp.F || [ft(1), ft(-1)], kp.e || (OLD7() ? null : V8 ? { l8: L8E } : { flat: 1, sole: SOLE5, p0: P05, reach: 0.955, hinge: KNEE6, nat: NAT7 })); }
      else if (STIV()) setKy(S, t); else motOf().setKy(S, t);
      trAct(S, t);
      const a = t - Q.LEAK, I = S.I; f.set('uMul', [0.56, 0.6, 0.66]); S.KL.uPl.value.set(0, 1.0 + 4 * S.dk, 0, I * (1 + 0.9 * S.dk) * (S.fl || 1)); { const ak = (0.3 + 0.7 * sm5((t - Q.LEAK) / 1.6)) * min(1.5, S.au[0] / 0.42) * 0.8; S.KL.uAuC.value.set(0.06 * ak, 0.17 * ak, 0.19 * ak); } if (S.BL) S.BL.uAuC.value.set(0.03, 0.1, 0.09); S.KL.uRi.value.w = a < 0 ? 0 : 10.5 * sm5(a / 2.5); S.KL.uRiK.value.set(a < 0 ? 0 : 1, 0); f.set('uKf', nrm([-0.5, 0.62, -0.6])); { const k10 = N10('kropp9'); S.KL.uSno.value.set(k10 ? 1 : 0, 0.2 * sm5((t - 24.8) / 1.3)); S.KL.uRimT.value = k10 ? 0.47 : 0.56; if (k10) S.KL.uAuC.value.multiplyScalar(0.8); }   /* runde 10: snø på ryggen, bredere kant fra nordlyset og en mørkere kropp */
      if (S.br) { S.br.set('uMul', [0.5, 0.5, 0.54]); S.BL.uPl.value.set(0, 0.8, 0, I * 0.5); }
      /* øynene: de fanger bållyset (svake i mørket, tydelige når flammen kommer seg etter kastet), og lyser av seg selv når kulda slår ut */
      S.eyeK = STIV() ? max(0.05, 0.95 * sm5((t - Q.EYES + 0.12) / 0.3) * (0.55 + 0.45 * min(1, I * 1.3 + (t >= Q.FREEZE ? 1 : 0)))) : OLD7() ? max(0.05, 0.9 * sm5((t - Q.EYES + 0.12) / 0.3)) : 0.9 * sm5((t - Q.EYES + 0.15) / 0.8);   /* runde 7: øynene kommer rolig fram i mørket (0,8 s) og står helt stille etterpå */   /* runde 3: øynene lyser likt fra de åpnes (FABLE.md, «Stiv og robotaktig») */ f.eye(0, 0, 0.3 + 0.65 * S.eyeK);
      S.rw = t >= Q.ROAR - 0.03 ? c01((t - Q.ROAR + 0.03) / 0.12) * (1 - sm5((t - Q.ROAR - 2.3) / 0.7)) : 0; S.mth = headPt(S, 0, -0.3, 1.2); { const eo = W.EYEO || (OLD7() ? [0.285, 0.33, 0.68] : EYE7); S.eyeP = [headPt(S, eo[0], eo[1], eo[2]), headPt(S, -eo[0], eo[1], eo[2])]; S.eyeN = OLD7() ? null : [1, -1].map((sd, i) => { const q = headPt(S, sd * (eo[0] + 1), eo[1] + 0.12, eo[2] + 0.22), e = S.eyeP[i]; return nrm([q[0] - e[0], q[1] - e[1], q[2] - e[2]]); }); } },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const SKIN = { bg: '#060d16', top: '#9fd6ee', bot: '#1c4a66', cap: '#c8ecff', grad: ['#f4fbff', '#a6dcf4', '#4a9cc8'], lv: '#e2f4ff', ink: [4, 10, 18] };
  const EXPO = 1.08;   /* lyset måles mot referansene (lys_film.py): natta skal ligge under rundt 12 % snittlys i median */
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#dcecf6'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const REG = { spid: 646, skin: SKIN, get cues() { return (iPakken(BED) ? [[Q.ROAR, 'kyglx'], [Q.ROAR, 'cry']] : CUES).concat([[LT0, 'kytekst']]); }, roar: () => Q.ROAR,
    look(S, t, P, q) { P.bloom = 0.3; P.bloomT = 0.6; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.6; P.vigc = '#010308'; P.grain = 0.035; P.grade = { tint: '#e4ecff', sat: 0.97, con: 0.98, lift: '#04060b', exp: OLD7() ? EXPO : N10() ? 1.0 - 0.2 * sm5((t - Q.ROAR + 0.55) / 0.4) * (t < Q.ROAR ? 1 : 0) : 1.0 }; },   /* runde 10: mørkest rett før utløsningen */   /* runde 7: frostrøyken og snøen legger på lys, så bildet eksponeres litt ned (målt 12 % i median) */
    over: (x, t, o) => { if (/db\d/.test(alt())) return; lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Kyurem', skin: SKIN })); },
    fx(S, t, P, q) { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 50) * RAD / 2);
      /* bålet: en liten, tett glød rundt flammen */
      { const p = K.proj(0, 0.8, 0), d = max(1, Math.hypot(cp.x, cp.y - 0.8, cp.z)), px = 384 * zf / d, I = S.db ? 0 : S.I || 0; if (p.z < 1 && I > 0.01) { C.blob(p.x, p.y - 0.3 * px, min(14, max(3, 0.3 * px)), '#ffd89a', 0.3 * min(1, I), 1); C.blob(p.x, p.y, min(60, max(10, 1.0 * px)), '#ff8a30', 0.1 * min(1.2, I), 1); } }
      if (S.db === 3) for (let i = 0; i < 5; i++) { const p = K.proj(-19 + i * 9, 4.4 - (i % 2) * 0.3, -12.1); if (p.z < 1) { C.blob(p.x, p.y, 3, '#ffe2a8', 0.9 * (i === 2 ? 1 : 0.5 + 0.2 * i % 2), 1); C.blob(p.x, p.y, 16, '#ff9a3a', 0.25, 1); } }
      /* øynene: to små, gule punkter som sitter i hodet (regnet fra hodebenet og dette bildets kamera), med en liten, tett glød */
      if (S.eyeP) S.eyeP.forEach((e, i) => { const p = K.proj(e[0], e[1], e[2]); if (p.z >= 1) return; const d = max(1, Math.hypot(cp.x - e[0], cp.y - e[1], cp.z - e[2])), px = 384 * zf / d, k = S.eyeK || 0;
        if (!S.eyeN || S.db) { C.blob(p.x, p.y, min(3.2, max(1.4, 0.15 * px)), '#fff2a8', 0.95 * k, 1); C.blob(p.x, p.y, min(11, max(4, 0.6 * px)), '#ffc23a', 0.32 * k, 1); return; }
        /* runde 7: et rolig, blekt lys på størrelse med øyet selv (ikke en prikk med oransje glorie), og bare på den siden av hodet som vender mot kameraet */
        const n = S.eyeN[i], fc = sm5((((cp.x - e[0]) * n[0] + (cp.y - e[1]) * n[1] + (cp.z - e[2]) * n[2]) / d + 0.25) / 0.3), a = k * fc; if (a < 0.01) return;
        C.blob(p.x, p.y, min(12, max(1.7, 0.2 * px)), '#f4efb4', 0.9 * a, 1); C.blob(p.x, p.y, min(34, max(5, 0.7 * px)), '#cfc674', 0.26 * a, 1); });
      /* brølet i det vide bildet: linsebulen og de minste ringene klemmer hodet sammen (lærdom fra c3/384.js) */
      if (N10('royk9') && S.x && S.x.glring) S.x.glring.sjokk(P, 22); else { const u = t - Q.ROAR - 0.02, q2 = K.proj(GLC[0], 3, GLC[1]); if (u >= 0 && u < 0.7 && q2.z < 1) { const sk = P.shock || (P.shock = []); if (sk.length < 4) sk.push({ x: q2.x, y: q2.y, r: 60 + u * 900, w: 34 + 50 * u, a: 30 * (1 - u / 0.7) }); } }
      if (P.bulge && t >= Q.ROAR) P.bulge.a = 0; if (P.shock && t >= Q.ROAR) P.shock = P.shock.filter(e => e.r >= 60); } };
  X.reg('c3:646', REG);

  /* ---------- Arenaen i kampen ('c3:646a'): lysningen slik filmen sluttet. Natt og nordlys bak ham, ringen av is rundt (åpen mot oss, så ingenting står rett bak bildet av ham
     og konkurrerer med det), frosten over hele bakken, og den frosne flammen i forgrunnen der din Pokémon står. Han er Gen 5-bildet lyst av stedet: kaldt fra nordlyset bak.
     Når stedet slår til, går et gufs over lysningen og isen glimter. I raseriet blåser snøen hardt på tvers, nordlyset flammer opp og isen puster.
     En fusjon (Black eller White etter laget, Jazz 1.12, steg 7) kan legges på raseriet: stedet har alt det trenger (uAu styrer himmelen, uFl isen), og bare lyset på bildet byttes. ---------- */
  const AHOME = [GLC[0], 0, GLC[1]], ACAM = [-0.5, 2.6, 17.2, 2.6, 6.4, -6, 40];
  if (typeof ARENA !== 'undefined') ARENA.def(646, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#02040a'); gr.addColorStop(0.62, '#06141a'); gr.addColorStop(0.8, '#0d3a34'); gr.addColorStop(1, '#070d16'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(206,222,255,${(0.2 + 0.5 * rnd(i, 5)).toFixed(2)})`; g.fillRect(floor(512 * rnd(i, 1)), floor(150 * rnd(i, 2)), 1, 1); }
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#16202e'); gf.addColorStop(1, '#0c121c'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Icy Wind']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(646, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D(), rt: new T.Vector3() }; place(T, S); build10(T, S, 0); S.thread.visible = false; S.wall.visible = false; return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.4);
      stage(S, Q.LEN + 6, 1); S.flame.visible = false; S.embers.visible = false; S.thread.visible = false; S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
      const au = 0.62 + 0.1 * pu + 0.45 * rg + 0.35 * zap; S.LU.uAur.value = au; S.SKY.uAu.value.set(au, 0.4 * rg + zap, 0.7 * rg, 0); K.U().uKeyC.value.setRGB(0.06 * au / 0.42, 0.125 * au / 0.42, 0.125 * au / 0.42);
      S.SN.uOff.value.set(t * (0.25 - 5 * rg) - 6 * zap, -0.55 * t, t * (0.1 + 1.2 * rg)); S.SN.uSn.value.set(0.5 + 0.25 * rg, 1, 150, 0);
      S.TU.uWd.value.set(-0.9, 0.3, 0.02 + 0.12 * rg + 0.3 * zap, 0); S.IU.uFl.value = 0.12 + 0.1 * pu + 0.5 * fk + 0.8 * zap + 0.25 * rg * pu; S.FU.uFl.value = 0.2 + 0.2 * pu + 0.8 * zap; if (S.x) { S.x.glac.u.uFl.value = 0.1 + 0.1 * pu + 0.5 * fk + 0.8 * zap + 0.25 * rg * pu; S.x.flame.u.uFl.value = 0.15 + 0.2 * pu + 0.8 * zap; }
      S.GU.uGl.value.set(GLC[0], GLC[1], fa >= 0.45 ? 4 + 60 * (1 - Math.exp(-(fa - 0.45) / 0.5)) : 400, fa >= 0.45 ? 0.2 + 2 * zap : 0.2); S.zap = zap; S.fk = fk; S.rg = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, fk = S3.fk || 0, rg = S3.rg || 0, pu = S3.pu || 0;
      C.lightSet({ amb: C.blend('#5f7a9c', '#6f94b0', rg), sat: 0.96, lift: '#04080f', lights: [{ col: '#bfe6ff', a: 0.14 + 0.2 * zap, h: 0.5 }, { col: '#7fe0c0', a: 0.1 + 0.08 * pu + 0.14 * rg, h: 0.3 }], rim: [{ col: '#9fe8d4', dx: 0.3, dy: -1, a: 0.7 + 0.2 * rg }, { col: '#cfe8ff', dx: -0.6, dy: -0.4, a: 0.3 + 0.4 * fk }],
        me: { amb: '#8098bc', sat: 0.96, lights: [{ col: '#bfe6ff', a: 0.16 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#9fe8d4', dx: 0.4, dy: -1, a: 0.55 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#02040a', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03060b', sy: 0.2 });
      P.bloom = 0.26 + 0.2 * zap; P.bloomT = 0.6; P.vig = 0.3 + 0.1 * rg; P.vigc = '#010308'; P.grain = 0.03; P.grade = { tint: '#e4ecff', sat: 0.97, con: 0.98, lift: '#04060b', exp: OLD9() ? EXPO : 1.0 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
