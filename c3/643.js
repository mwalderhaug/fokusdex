'use strict';
/* Fokusdex – Reshiram i 3D (steg 4.9, bygget av Fable 8.12 etter work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(643).
   'c3:643'  introen «Regnet når ikke ned». Natt i tronsalen i N's Castle. Kuppelen er sprukket, og det regner inn, men midt i salen lander ikke regnet: det blir damp i lufta
             over noe stort som sitter og våker. Varmen hans er med i hele filmen: dampen, det tørre gulvet som brer seg, haleturbinen som tennes, og til slutt søylen av hvit
             ild som går gjennom kuppelen og brenner uværet bort (Pokédex: når halen brenner, endrer varmen været i verden).
   'c3:643a' arenaen i kampen: salen slik filmen sluttet, med åpen himmel der kuppelen var.
   1 enhet = 1 m. Gulvet er y = 0, kuppelens akse går gjennom origo, skipet går mot +z (der kameraet står) og tronen står på en trapp mot −z. Kameraet i kampen ser mot −z.
   Han er rundt 13 m høy når han står (3,2 m i Pokédex): tronen bak ham er 4 m.
   KROPPEN: modellen (3DS) har ingen animasjoner, og hvilestillingen er en T med vingene rett ut. Holdningen skrives her (POSE), målt mot de offisielle bildene: kroppen lent
   fram, halsen opp, vingene løftet opp og bak, halen bak som motvekt. Beina står med IK (lår, legg, mellomfot og tær) på faste nedslag, så føttene er plantet.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/reshiram/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[643]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};

  /* ---------- TIDENE: én tabell. SONG er tidene i introlåta «N's Dragon» (målt i 10 ms-steg, work/raids3d/reshiram/fable.md); filmens klokke starter PRE sekunder
     før låta (def.at = −PRE): forspillet har bare verdens egne lyder. Zekrom bruker den samme låta: tidene står her, så han kan velge andre. ---------- */
  const PRE = 8.4, s2t = s => PRE + s;
  const SONG = { HOLE: 3.45, IGN: 4.30, EYES: 10.40, STEP: [12.98, 14.47, 15.76, 17.63], SETTLE: 17.90, PULSE: [20.76, 21.08, 21.38, 21.70, 22.01, 22.33, 22.64, 22.96], FLARE: 23.22, DOME: 23.76, WHITE: 24.78, BACK: 25.40, CRASH: 26.93, ROAR: 29.77, NAME: 31.65, AUTO: 41.0 };
  const Q = {}; for (const k in SONG) Q[k] = Array.isArray(SONG[k]) ? SONG[k].map(s2t) : s2t(SONG[k]);
  Q.LEN = Q.NAME + 1.6;

  /* ---------- MÅLENE ---------- */
  const SC = 1.6;                        /* figurens skala: modellens 8,1 enheter til toppen av manen blir 13 m */
  const SOLE = 0.21;                     /* tåleddet står så høyt over sålen (modellens mål) */

  /* ---------- Kroppen: riggen i figurens egne akser (X venstre, Y opp, Z fram), med plass og dreining regnet for hvert ben, så beina kan stå med IK.
     Hips og Spine2 har ingen felles forelder blant benene, så hele kroppens helling legges på roten (om hoftepunktet), og bekkenet og ryggen dreies i forhold til den. ---------- */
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
        const Dto = arc(L.t0.clone().applyQuaternion(Df), toe).multiply(Df); setAbs(s + 'ToeA', Dto); G.ank = G.ank || [null, null]; G.ank[i] = A; return G; },
      /* roten: hoftepunktet settes i verden (hw), med kursen psi (0 = mot +z), hellingen fram (bp, grader) og krengingen (roll) */
      place(hw, psi, bp, roll) { e3.set((bp || 0) * RAD, psi, (roll || 0) * RAD, 'YXZ'); qr.setFromEuler(e3); qi.copy(qr).invert(); f.root.quaternion.copy(qr); f.root.scale.setScalar(SC);
        const o = P0.clone().multiplyScalar(SC).applyQuaternion(qr); f.root.position.set(hw[0] - o.x, hw[1] - o.y, hw[2] - o.z); G.psi = psi; G.rp = f.root.position.clone(); return G; },
      /* verden → figurens ramme, og tilbake */
      toFig(w) { return V3(w[0], w[1], w[2]).sub(G.rp).multiplyScalar(1 / SC).applyQuaternion(qi); },
      toW(p) { const v = p.clone().applyQuaternion(qr).multiplyScalar(SC).add(G.rp); return [v.x, v.y, v.z]; },
      at(n) { return G.toW(Pabs(n)); },
      dirW(d) { const v = d.clone().applyQuaternion(qr); return [v.x, v.y, v.z]; },
      dirFig(d) { return V3(d[0], d[1], d[2]).applyQuaternion(qi); } };
    return G; };

  /* ---------- Holdningene: vinkler i grader per ledd, i figurens ramme. Bøy (om X): pluss = fram og ned for det som peker fram (ryggen, nakken), og opp for det som peker
     bak (bekkenet, halen). hipH = hoftenes høyde over bakken (modellens mål; × SC), bp = hele kroppens helling fram, pel = bekkenet og halen (pluss = halen opp),
     tor = ryggen (minus = brystet opp), n = nakkens tre ledd og hodet, ny = nakkens gir per ledd (pluss = mot venstre), jaw = kjeven,
     w = vingene: [løft over hvilestillingen, feid bak, vridd (forkanten ned), albuen bøyd, hånda bøyd, fjærene spredt], t = halens to rotledd og krummingen per ledd videre ut.
     Målt mot Sugimoris bilde, HOME-modellen og Gen 5-bildet: posearket i work/raids3d/reshiram/fable.md. ---------- */
  const POSE = {
    /* slik han står i spillene og på de offisielle bildene: på to bein rett under hoftene, kroppen lent godt fram, halsen rett opp med hodet fram,
       vingene løftet opp og bak i en V, halen vannrett bak som motvekt */
    stand: { hipH: 3.06, bp: 22, pel: -17, tor: -6, n: [-16, -10, 0, 10], ny: [0, 0, 0, 0], jaw: 0, w: [26, 30, 8, 12, 8, 0], t: [3, 3, 1.5], fg: 18 },
    /* han sitter og våker: sunket tungt ned på hasene, ryggen krum, hodet lavt foran brystet, vingene foldet bakover langs sidene, klørne krummet, og halen lagt i en bue langs gulvet */
    vigil: { hipH: 1.86, bp: 40, pel: -37, tor: 18, n: [4, 8, 9, 7], ny: [0, 0, 0, 0], jaw: 0, w: [-66, 98, 28, 40, 20, -12], t: [-8, -6, -1.5], fg: 46 },
    /* på vei opp: hoftene først, ryggen ennå krum, hodet løftes sist */
    rise: { hipH: 2.7, bp: 30, pel: -24, tor: 6, n: [-8, -2, 4, 8], ny: [0, 0, 0, 0], jaw: 0, w: [-5, 70, 14, 16, 10, -5], t: [0, 0, 0], fg: 30 },
    /* tung gange: kroppen flatere, hodet fram og lavt som motvekt til halen, vingene halvt lagt */
    walk: { hipH: 2.94, bp: 28, pel: -22, tor: -2, n: [-8, -4, 4, 12], ny: [0, 0, 0, 0], jaw: 0, w: [8, 34, 10, 22, 12, 0], t: [2, 2, 1], fg: 22 },
    /* turbinen lades: føttene bredt, hoftene lavt, halen løftet høyt bak ham, vingene halvt ut for balansen, hodet lavt og rolig mot oss */
    charge: { hipH: 2.72, bp: 30, pel: -10, tor: -4, n: [-12, -8, 2, 10], ny: [0, 0, 0, 0], jaw: 0, w: [10, 22, 6, 20, 10, 6], t: [10, 8, 2], fg: 32 },
    /* pusten inn før ilden: brystet opp, halsen i en S bakover, vingene trukket opp og inn mot kroppen med bøyde albuer (aldri rett ut), halen rett opp */
    hold: { hipH: 2.86, bp: 8, pel: 14, tor: -14, n: [-22, -16, 6, 22], ny: [0, 0, 0, 0], jaw: 0, w: [38, 44, 14, 48, 26, -8], t: [14, 12, 2], fg: 52 },
    /* brølet: kastet fram, halsen strukket og kjeven åpen, vingene slått ut og fram, halen rett opp i søylen */
    roar: { hipH: 2.64, bp: 36, pel: -4, tor: -2, n: [-16, -10, -4, -6], ny: [0, 0, 0, 0], jaw: 26, w: [10, -10, -8, 6, -4, 16], t: [12, 10, 2], fg: -14 },
    /* utbruddet: halen opp i søylen, vingene slått helt ut, brystet opp og blikket opp langs ilden */
    flare: { hipH: 2.78, bp: 16, pel: 2, tor: -10, n: [-18, -12, -2, 6], ny: [0, 0, 0, 0], jaw: 6, w: [14, 4, -4, 8, 0, 14], t: [14, 12, 2], fg: -10 },
    /* til slutt: som stand, men vendt ned mot deg til venstre i bildet, den nære vingen løftet og den fjerne fram (som på Sugimoris bilde) */
    last: { hipH: 3.02, bp: 24, pel: -15, tor: -6, n: [-12, -6, 4, 16], ny: [0, 0, 0, 0], jaw: 0, w: [28, 28, 8, 12, 8, 2], t: [6, 5, 2], fg: 16 } };
  const PKEY = ['hipH', 'bp', 'pel', 'tor', 'jaw', 'fg'], PARR = { n: 4, ny: 4, w: 6, t: 3 };
  /* blanding av holdninger: W = { navn: vekt } */
  const blend = W => { const o = { n: [0, 0, 0, 0], ny: [0, 0, 0, 0], w: [0, 0, 0, 0, 0, 0], t: [0, 0, 0], hipH: 0, bp: 0, pel: 0, tor: 0, jaw: 0, fg: 0 }; let s = 0; for (const k in W) s += max(0, W[k]);
    for (const k in W) { const p = POSE[k], w = max(0, W[k]) / (s || 1); if (!p || !w) continue; for (const q of PKEY) o[q] += p[q] * w; for (const q in PARR) for (let i = 0; i < PARR[q]; i++) o[q][i] += p[q][i] * w; } return o; };
  const NECK = ['Neck1', 'Neck2', 'Neck3', 'Head'], TAILS = ['Tail3', 'Tail4', 'Tail5', 'Tail6', 'Tail7', 'Tail8'];
  /* Setter kroppen. o = holdningen (blend), hw = hoftepunktet i verden ([x, bakkens høyde under ham + tillegg, z]), psi = kursen, F = føttene (venstre, høyre):
     { p: [x, sålens høyde, z], lift: 0–1 hælen løftet, toe: tærnes bøy ned i grader }, og e = tillegg: yaw og nk (nakken per ledd), roll (hodet), lean (kroppen til siden),
     twist (brystet om loddlinja), wl og wr (vingene hver for seg: tillegg til o.w), tl (halen opp per ledd) og ty (halen til siden per ledd), hair (manens løft), raw: [[ben, akse, grader], …] */
  const setBody = (S, o, hw, psi, F, e) => { const G = S.G, T = S.T; e = e || {}; G.begin();
    G.place([hw[0], o.hipH * SC + (hw[1] || 0), hw[2]], psi, o.bp, e.lean || 0);
    G.rot('Hips', 'y', e.hipYaw || 0).rot('Hips', 'x', o.pel); G.rot('Spine2', 'y', e.twist || 0).rot('Spine2', 'x', o.tor);
    for (let i = 0; i < 4; i++) { G.rot(NECK[i], 'y', o.ny[i] + (e.yaw ? e.yaw[i] || 0 : 0) + (e.yaw0 || 0)); G.rot(NECK[i], 'x', o.n[i] + (e.nk ? e.nk[i] || 0 : 0)); if (i === 3 && e.roll) G.rot('Head', 'z', e.roll); }
    G.rot('Jaw', 'x', o.jaw + (e.jaw || 0));
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', x = sd > 0 ? e.wl : e.wr, w = x ? o.w.map((v, i) => v + (x[i] || 0)) : o.w;
      G.rot(s + 'Arm', 'y', sd * w[1]).rot(s + 'Arm', 'z', sd * w[0]).rot(s + 'Arm', 'x', w[2]);
      G.rot(s + 'ForeArm', 'y', sd * w[3]); G.rot(s + 'Hand1', 'y', sd * w[4] * 0.6).rot(s + 'Hand1', 'z', -sd * w[4] * 0.5);
      { const fg = (o.fg || 0) + (x ? x[6] || 0 : 0); G.rot(s + 'Hand2', 'x', fg * 0.3); ['A', 'B', 'C', 'D'].forEach((c, i) => G.rot(s + 'Finger' + c, 'x', fg * (1 - 0.1 * i))); }   /* klørne midt på vingen: krummes og åpnes */
      G.rot(s + 'FeelerA1', 'y', -sd * w[5]).rot(s + 'FeelerC1', 'y', sd * w[5]).rot(s + 'FeelerA2', 'y', -sd * w[5] * 0.6).rot(s + 'FeelerC2', 'y', sd * w[5] * 0.6); }
    if (e.raw) for (const r of e.raw) G.rot(r[0], r[1], r[2]);
    G.rot('Tail1', 'x', o.t[0] + (e.tl ? e.tl[0] || 0 : 0)).rot('Tail1', 'y', e.ty ? e.ty[0] || 0 : 0); G.rot('Tail2', 'x', o.t[1] + (e.tl ? e.tl[1] || 0 : 0)).rot('Tail2', 'y', e.ty ? e.ty[1] || 0 : 0);
    for (let i = 0; i < 6; i++) G.rot(TAILS[i], 'x', o.t[2] + (e.tl ? e.tl[2 + i] || 0 : 0)).rot(TAILS[i], 'y', e.ty ? e.ty[2 + i] || 0 : 0);
    { const hp = max(0, o.bp + o.tor + o.n[0] + o.n[1] + o.n[2] + o.n[3] + (e.nk ? e.nk[0] + e.nk[1] + e.nk[2] + e.nk[3] : 0)), HS = [0.42, 0.3, 0.18, 0.1, 0, 0];   /* manen henger: når hodet bøyes ned, faller den langs nakken */
      for (const s of ['L', 'R']) for (let i = 2; i <= 7; i++) G.rot(s + 'Hair' + i, 'x', -hp * HS[i - 2] + (e.hair ? e.hair[i - 2] || 0 : 0)); }
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, q = F[i], lf = q.lift || 0, ball = G.toFig([q.p[0], q.p[1] + SOLE * SC, q.p[2]]);
      /* mellomfoten og tærne gis i verden (loddrett er loddrett selv om kroppen heller), og gjøres om til figurens ramme */
      const yw = (q.yw == null ? psi : q.yw) + sd * 0.16, cy = cos(yw), sy = sin(yw), mv = mix(0.42, 0.95, lf), mh = Math.sqrt(1 - mv * mv), td = ((q.toe || 0) + 4 * (1 - lf)) * RAD;
      const mW = [-sy * mh, mv, -cy * mh], tW = [sy * cos(td), -sin(td), cy * cos(td)], pW = [-sy + sd * cy * 0.22, 0.1, -cy - sd * sy * 0.22];
      G.leg(i, ball, G.dirFig(mW).normalize(), G.dirFig(tW).normalize(), G.dirFig(pW).normalize()); }
    return G; };

  /* ---------- STEDET: tronsalen i N's Castle om natta. Skipet går mot +z, kuppelen står over origo, og tronen står på en rund trapp mot −z. Alt er mørkt:
     lyset er regnlyset gjennom den sprukne kuppelen, gløden i halen hans, og senere ilden. ---------- */
  const HC = 24, RD = 15, DAIS = [0, -26], HOME = [2.5, 11.3];
  const PILS = (() => { const L = []; for (const z of [18, 30, 42, 54, 66, -18, -30]) for (const sx of [1, -1]) L.push([sx * 13, z, 1.6]); return L; })();

  /* Lyset i salen (felles for gulvet, steinen, kuppelen og bannerne): ilden hans som punktlys (uFire), søylen av ild som et loddrett lys (uCol: x, z, bunnen, styrke),
     regnlyset gjennom kuppelen (uSkyL: styrke, radius ved gulvet, –, hvor mye regn), og skyggene søylene kaster fra de to lysene (uPil: x, z, radius). */
  const LG = `uniform vec4 uFire, uCol, uSkyL, uDry, uDry2, uHot; uniform vec3 uFireC, uColC, uSkyC; uniform vec3 uPil[16];
float pilSh(vec3 P, vec3 L){ float s = 1.; vec2 a = L.xz, ab = P.xz - a; float l2 = max(dot(ab, ab), 1e-3);
  for (int i = 0; i < 16; i++) { vec3 q = uPil[i]; if (q.z <= 0.) continue; float h = dot(q.xy - a, ab) / l2; if (h < .02 || h > .985) continue; s *= smoothstep(q.z * .8, q.z * 1.35, length(a + ab * h - q.xy)); }
  return s; }
vec3 lightAt(vec3 P, vec3 N, float wrap, float ps){ vec3 c = vec3(0.), d = uFire.xyz - P; float l = length(d);
  if (uFire.w > 0.) c += uFireC * uFire.w / (1. + l * l * .0045) * max(dot(N, d / l) * (1. - wrap) + wrap, 0.) * (ps > .5 ? pilSh(P, uFire.xyz) : 1.);
  if (uCol.w > 0.) { vec3 q = vec3(uCol.x, clamp(P.y + 8., uCol.z, uCol.z + 50.), uCol.y); d = q - P; l = length(d); c += uColC * uCol.w / (1. + l * l * .0035) * max(dot(N, d / l) * (1. - wrap) + wrap, 0.) * (ps > .5 ? pilSh(P, q) : 1.); }
  c += uSkyC * uSkyL.x * smoothstep(uSkyL.y * 1.4, uSkyL.y * .4, length(P.xz)) * max(N.y * .85 + .15, 0.);
  c += vec3(.8, .86, 1.) * uHot.w * .1 * (.75 - .35 * N.y) * smoothstep(uHot.z, uHot.z * .3, length(P.xz - uHot.xy)) * exp(-max(P.y, 0.) * .07);
  d = vec3(0., 13., 0.) - P; l = length(d); c += uSkyC * uSkyL.x * .9 / (1. + l * l * .004) * max(dot(N, d / l) * .8 + .2, 0.) * (ps > .5 ? pilSh(P, vec3(0., 13., 0.)) : 1.);
  return c; }`;

  /* Gulvet: marmor i ruter med det blå teppet langs skipet. Vått (mørkt og blankt, med ilden som en lang stripe i vannet) overalt der varmen hans ikke har tørket det:
     uDry (der han satt) og uDry2 (der han står) er tørre ringer med en ujevn kant som koker mens den flytter seg (w), uStp er flekkene etter stegene.
     Der regnet lander, slår det ringer. Der ilden har vært, gløder fugene og årene i steinen (uHot). */
  const FLF = `varying vec3 vW; uniform vec4 uStp[5], uFt, uFtK; uniform float uWet;
${CO}
${LG}
vec2 ripple(vec2 w){ vec2 g = vec2(0.); for (int k = 0; k < 2; k++) { vec2 c = w / 1.7 + float(k) * 7.3, i = floor(c), f = fract(c) - .5, o = (h22(i + float(k) * 3.1) - .5) * .6, d = f - o;
    float ph = fract(uTime * (.9 + .5 * h21(i)) + h21(i + 9.)), r = length(d), q = (r - ph * .55); g += d / max(r, 1e-3) * sin(q * 40.) * exp(-q * q * 81.) * (1. - ph); } return g; }
void main(){ vec2 w = vW.xz; vec3 V = normalize(cameraPosition - vW); float dc = length(cameraPosition - vW), lod = 1. - smoothstep(40., 110., dc);
  vec2 tq = w / 2.4, ti = floor(tq), tf = fract(tq); float ch = mod(ti.x + ti.y, 2.), jd = min(min(tf.x, 1. - tf.x), min(tf.y, 1. - tf.y)), joint = mix(1., smoothstep(0., .03, jd), lod);
  float vein = fbm(w * .5 + ti * 3.1), n2 = vn(w * 2.3);
  vec3 alb = mix(vec3(.3, .32, .37), vec3(.6, .62, .67), ch) * (.78 + .44 * vein) * mix(.45, 1., joint);
  float cx = abs(w.x), car = step(cx, 3.2) * step(-14.6, w.y);
  alb = mix(alb, mix(vec3(.045, .075, .24), vec3(.6, .46, .15), step(2.75, cx) * step(cx, 2.95)) * (.8 + .3 * n2), car);
  float rag = (fbm(w * .33 + 3.) - .5) * 3.2, d1 = length(w - uDry.xy) + rag, d2 = length(w - uDry2.xy) + rag;
  float dry = max(1. - smoothstep(uDry.z - 1.2, uDry.z, d1), 1. - smoothstep(uDry2.z - 1.2, uDry2.z, d2));
  float rimE = smoothstep(uDry.z - 1.7, uDry.z - .5, d1) * (1. - smoothstep(uDry.z - .5, uDry.z + .2, d1)) * uDry.w + smoothstep(uDry2.z - 1.7, uDry2.z - .5, d2) * (1. - smoothstep(uDry2.z - .5, uDry2.z + .2, d2)) * uDry2.w;
  for (int i = 0; i < 5; i++) { vec4 s = uStp[i]; if (s.z <= 0.) continue; float ds = length(w - s.xy) + rag * .5; dry = max(dry, 1. - smoothstep(s.z - .8, s.z, ds)); rimE += smoothstep(s.z - 1.2, s.z - .3, ds) * (1. - smoothstep(s.z - .3, s.z + .2, ds)) * s.w; }
  float pud = smoothstep(.4, .6, fbm(w * .19 + 7.)), wet = (1. - dry) * uWet, mir = wet * mix(.3, 1., pud);
  float shaft = smoothstep(uSkyL.y + 2., uSkyL.y - 1., length(w)) * uSkyL.w;
  vec2 g = (vec2(vn(w * 1.3 + uTime * .2), vn(w * 1.3 + 5. - uTime * .17)) - .5) * .05 + ripple(w) * .25 * shaft * lod;
  vec3 N = normalize(vec3(g.x * mir, 1., g.y * mir));
  vec3 col = alb * (uShC + lightAt(vW, vec3(0., 1., 0.), 0., 1.)) * mix(1., .5, wet);
  vec3 R = reflect(-V, N), sp = vec3(0.); float fres = .05 + .95 * pow(1. - max(V.y, 0.), 3.);
  if (uFire.w > 0.) { vec3 d = uFire.xyz - vW; float l = length(d); sp += uFireC * uFire.w * pow(max(dot(R, d / l), 0.), 90.) * 9. / (1. + l * l * .003); }
  if (uCol.w > 0.) { vec2 dv = uCol.xy - vW.xz, rh = R.xz; float s = dot(dv, rh) / max(dot(rh, rh), 1e-4), m = length(dv - rh * s), yh = vW.y + s * R.y;
    sp += uColC * uCol.w * exp(-m * m / 5.) * step(0., s) * smoothstep(uCol.z - 2., uCol.z + 2., yh) * (1. - smoothstep(60., 90., yh)) * .6; }
  col += sp * fres * mir;
  col += vec3(.7, .76, .88) * rimE * (.45 + .55 * vn(w * 3. + uTime * 5.)) * (.2 + uFire.w * .45 + uCol.w * .3);
  { float dh = length(w - uHot.xy) + rag, hk = (1. - smoothstep(uHot.z - 3., uHot.z, dh)) * uHot.w, hl = (1. - joint) + smoothstep(.62, .7, vein) * .6;
    col += mix(vec3(1., .42, .1), vec3(.8, .88, 1.), smoothstep(.5, 1.2, hk * (.6 + .6 * n2))) * hl * hk * (.6 + .4 * vn(w * 1.7 + uTime * .8)) * (1. - car); }
  { vec2 a = w - uFt.xy, b = w - uFt.zw; col *= 1. - .6 * max(uFtK.x * exp(-dot(a, a) / 5.), uFtK.y * exp(-dot(b, b) / 5.)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Steinen: søyler (riller), vegger, trappa, tronen og gullet. aK = hva: 0 lys marmor, 1 mørk stein, 2 gull, 3 blått stoff, 4 søyleskaft (aC = søylens midte). */
  const STV = `attribute float aK; attribute vec2 aC; varying vec3 vW, vN; varying float vK; varying vec2 vC;
void main(){ vK = aK; vC = aC; vN = normal; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const STF = `varying vec3 vW, vN; varying float vK; varying vec2 vC;
${CO}
${LG}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  float nz = fbm(vec2(vW.x + vW.z * .7, vW.y) * .55), n2 = vn(vec2(vW.x * 3. + vW.z * 2., vW.y * 3.)), ps = 1.;
  vec3 alb = vK < .5 ? vec3(.58, .6, .64) : vK < 1.5 ? vec3(.3, .31, .36) : vK < 2.5 ? vec3(.42, .3, .09) : vK < 3.5 ? vec3(.06, .09, .26) : vec3(.58, .6, .64);
  alb *= .78 + .4 * nz;
  if (vK > 3.5) { float an = atan(vW.z - vC.y, vW.x - vC.x), fl = cos(an * 20.); N = normalize(N + vec3(-sin(an), 0., cos(an)) * fl * .45); alb *= .82 + .18 * fl; ps = 0.; }
  alb *= 1. - .28 * smoothstep(.55, .8, vn(vec2((vW.x + vW.z) * 1.3, vW.y * .08))) * step(vK, 1.5);
  vec3 col = alb * (uShC * (.55 + .45 * N.y) + lightAt(vW, N, .1, ps));
  if (vK > 1.5 && vK < 2.5) { vec3 d = uFire.xyz - vW; float l = length(d), s = pow(max(dot(reflect(-d / l, N), V), 0.), 14.) * uFire.w / (1. + l * l * .006);
    vec3 q = vec3(uCol.x, clamp(vW.y + 8., uCol.z, uCol.z + 50.), uCol.y); d = q - vW; l = length(d); s += pow(max(dot(reflect(-d / l, N), V), 0.), 14.) * uCol.w / (1. + l * l * .002);
    col += vec3(1., .78, .34) * s * (.6 + .6 * n2); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Kuppelen sett innenfra: et mørkt skall med ribber av gull. Rundt toppen er skallet falt ut (uDm.x: hvor stort hullet er), og bare noen av ribbene står igjen som et bur. */
  const DMF = `varying vec3 vW, vN; uniform vec4 uDm;
${CO}
${LG}
void main(){ vec3 d = normalize(vW - vec3(0., ${HC.toFixed(1)}, 0.)), V = normalize(cameraPosition - vW); float el = d.y, az = atan(d.z, d.x);
  float hole = el + (fbm(vec2(az * 2.3 + 1., el * 3.)) - .5) * .3 - (1. - uDm.x);
  float mer = abs(fract(az * 12. / 6.2832) - .5) * 6.2832 / 12. * ${RD.toFixed(1)} * sqrt(max(1. - el * el, 0.)), ring = min(abs(el - .42), abs(el - .78)) * ${RD.toFixed(1)};
  float rib = 1. - smoothstep(.2, .34, min(mer, ring));
  if (hole > 0. && (rib < .5 || fbm(vec2(az * 5. + 3., el * 7.)) > .56)) discard;
  vec3 N = -d, alb = mix(vec3(.13, .14, .17) * (.7 + .6 * fbm(vec2(az * 9., el * 12.))), vec3(.42, .3, .09), rib);
  vec3 col = alb * (uShC * .5 + lightAt(vW, N, .2, 0.));
  { vec3 q = vec3(uCol.x, clamp(vW.y, uCol.z, uCol.z + 50.), uCol.y), dd = q - vW; float l = length(dd); col += vec3(1., .78, .34) * rib * pow(max(dot(reflect(-dd / l, N), V), 0.), 6.) * uCol.w * 1.2 / (1. + l * l * .004);
    dd = uFire.xyz - vW; l = length(dd); col += vec3(1., .78, .34) * rib * pow(max(dot(reflect(-dd / l, N), V), 0.), 8.) * uFire.w * 3. / (1. + l * l * .004); }
  col += uSkyC * uSkyL.x * rib * .25 * smoothstep(-.05, .1, hole);
  gl_FragColor = vec4(col, 1.); }`;
  /* Taket over skipet: flatt og mørkt, med det runde hullet der kuppelen står (uCe: radius, hvor ujevn kanten er). */
  const CLF = `varying vec3 vW; uniform vec4 uCe;
${CO}
${LG}
void main(){ float r = length(vW.xz) + (fbm(vW.xz * .25) - .5) * uCe.y; if (r < uCe.x) discard; vec2 q = fract(vW.xz / 6.) - .5; float cof = smoothstep(.34, .42, max(abs(q.x), abs(q.y)));
  vec3 alb = vec3(.15, .16, .19) * (.6 + .4 * cof); vec3 col = alb * (uShC * .4 + lightAt(vW, vec3(0., -1., 0.), .25, 0.)); col += vec3(1., .5, .2) * smoothstep(uCe.x + 2.5, uCe.x, r) * uCe.z * (.4 + .6 * vn(vW.xz * 1.3 + uTime));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Himmelen (sett gjennom kuppelen, og over hele salen når kuppelen er borte): et tungt skydekke i natta. uSk = (lyset nedenfra fra ilden, hvor langt uværet er revet opp,
     gløden i kanten av riften, virvelen rundt søylen). Skyene ligger i et lag 300 m over salen, så riften står over kuppelens akse uansett hvor kameraet står. */
  const SKF = `varying vec3 vW; uniform vec4 uSk; uniform vec3 uSkC;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float dy = max(d.y, .04); vec2 q = (cameraPosition.xz + d.xz * (300. - cameraPosition.y) / dy) / 300.; float r = length(q);
  float ang = uSk.w * 1.7 / (.35 + r * 2.); vec2 qs = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
  float cl = fbm(qs * 2.6 + vec2(uTime * .02, uTime * .013)), cl2 = fbm(qs * 7.1 - uTime * .03), dens = smoothstep(.3, .72, cl * .7 + cl2 * .3);
  vec3 c = mix(vec3(.011, .014, .022), vec3(.04, .048, .066), dens);
  c += uSkC * uSk.x * exp(-r * r * 9.) * (.25 + .75 * dens);
  float tr = uSk.y * 1.1, e = r - tr + (cl - .5) * .55 * min(uSk.y * 3., 1.), ins = (1. - smoothstep(-.06, .02, e)) * step(.001, uSk.y);
  vec3 night = vec3(.004, .007, .018); { vec3 p = d * 70., i = floor(p), f = fract(p) - .5; float h = hs(dot(i, vec3(1., 57., 113.))); night += vec3(.75, .82, 1.) * step(.988, h) * smoothstep(.32, .05, length(f)) * (.25 + .6 * hs(h * 91.)); }
  c = mix(c, night, ins);
  float ek = exp(-abs(e) * 14.) * step(.001, uSk.y), ek2 = exp(-max(e, 0.) * 4.5) * (1. - ins) * step(.001, uSk.y);
  c += mix(vec3(1., .5, .16), vec3(.82, .88, 1.), smoothstep(.02, -.05, e)) * ek * uSk.z * (.45 + .9 * cl2);
  c += vec3(.9, .42, .14) * ek2 * uSk.z * .22 * (.3 + .7 * smoothstep(.35, .7, fbm(vec2(atan(q.y, q.x) * 6., r * 9. - uTime * .7))));
  gl_FragColor = vec4(c, 1.); }`;

  /* Regnet: streker som faller gjennom hullet i kuppelen. Dråper som når varmen rundt ham (uHeat: midten og radien), er borte: regnet har et hull der han er.
     uRn = (radien på sjakten, høyden det faller fra, styrke, slagregn). Hver strek er et smalt bånd som vender mot kameraet og lyses av himmelen og ilden. */
  const RNV = `attribute vec4 aP; varying float vA; varying vec3 vC; uniform vec4 uRn, uHeat, uFire; uniform vec3 uFireC, uSkyC; uniform float uTime;
void main(){ float sd = aP.w, H = uRn.y, sp = 24. + 12. * fract(sd * 7.3), y = H - mod(uTime * sp + aP.z * H, H);
  vec3 dir = normalize(vec3(uRn.w * .22, -1., uRn.w * .08)), c = vec3(aP.x, y, aP.y) + vec3(dir.x, 0., dir.z) * (H - y);
  float L = .7 + .8 * fract(sd * 3.1); vec3 p = c + dir * L * position.y, vd = cameraPosition - c; float dc = length(vd); vec3 sv = normalize(cross(dir, vd));
  p += sv * position.x * max(.02, dc * .0011);
  vec2 hx = c.xz - uHeat.xz; float rr = uHeat.w * uHeat.w - dot(hx, hx), top = uHeat.y + sqrt(max(rr, 0.)), live = rr > 0. ? smoothstep(top - .4, top + 1.2, c.y) : 1.;
  vec3 dq = uFire.xyz - c; float lf = uFire.w / (1. + dot(dq, dq) * .02);
  vC = uSkyC * 2.2 + uFireC * lf * 1.6; vA = uRn.z * live * (.5 + .5 * fract(sd * 11.)) * smoothstep(.6, 2.5, dc) * smoothstep(.0, 1.5, y);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const RNF = `varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC * vA, 0.); }`;

  /* Ilden: et bånd langs en bue (fra haleturbinen, først rett bak og så opp), som alltid vender mot kameraet. uK = (hvor langt den når, styrke, bredden ved roten og ytterst),
     uFq = (farten oppover, målestokken langs, hvor fliset kanten er, røyken rundt). Tungene er nesten hvite, lys blå innerst og oransje ytterst, med røyk og mørke i og rundt
     (FABLE.md prinsipp 8): lagene legges over hverandre med alfa, aldri lagt sammen til hvitt. */
  const FRV = `attribute float aU; varying float vU, vX; uniform vec3 uA, uB, uC; uniform vec4 uK;
vec3 bz(float u){ float v = 1. - u; return uA * v * v + uB * 2. * u * v + uC * u * u; }
void main(){ float u = aU * uK.x; vec3 p = bz(u), tg = normalize(bz(u + .01) - bz(u - .01)), sd = normalize(cross(tg, cameraPosition - p));
  p += sd * position.x * mix(uK.z, uK.w, pow(aU, .7)); vU = aU; vX = position.x * 2.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FIRE = `vec4 fire(float x, float yy, float tip, float rag, float smk){ float ax = abs(x), n = fbm(vec2(x * 1.6, yy)), n2 = fbm(vec2(x * 3.7 + 5., yy * 2.1)), n3 = vn(vec2(x * 9., yy * 5.));
  float edge = ax + (n - .5) * rag + (n2 - .5) * rag * .5, body = 1. - smoothstep(.5, .74, edge), fringe = 1. - smoothstep(.7, .98, edge);
  float smoke = (1. - smoothstep(.78, 1.12, ax + (n - .5) * .5)) * smk, core = 1. - smoothstep(0., .42, ax + (n2 - .5) * .3), dark = smoothstep(.56, .8, n3 * .6 + n2 * .6) * .38;
  vec3 c = vec3(.028, .028, .036); float a = smoke * .6;
  c = mix(c, vec3(1., .5, .15), fringe * .92); a = max(a, fringe * .8);
  c = mix(c, vec3(1., .98, .95), body); a = max(a, body * .97);
  c = mix(c, vec3(.6, .71, 1.), core * .5);
  c = mix(c, vec3(.16, .1, .07), dark * body * (1. - core * .8));
  return vec4(c, a * tip); }`;
  const FRF = `varying float vU, vX; uniform vec4 uK, uFq;
${CO}
${FIRE}
void main(){ float tp = smoothstep(1., .55, vU + (vn(vec2(vX * 2., vU * uFq.y * 1.3 - uTime * uFq.x * 1.2)) - .5) * .5) * smoothstep(0., .05, vU); vec4 f = fire(vX, vU * uFq.y - uTime * uFq.x, tp, uFq.z, uFq.w); float a = f.a * uK.y; gl_FragColor = vec4(f.rgb * a, a); }`;
  /* Veggen av ild som ruller ut over gulvet (en ring som vokser), og flammene som står igjen på gulvet etterpå (Turboblaze): samme ild, sett fra siden. */
  const RGV = `varying vec2 vQ; uniform vec4 uRg; void main(){ vQ = uv; vec3 p = vec3(position.x * uRg.z, position.y * uRg.w, position.z * uRg.z) + vec3(uRg.x, 0., uRg.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FLAME2 = `vec4 flame2(float x, float y, float sd, float sp){ float n = fbm(vec2(x * 1.8 + sd * 13., y * 2.2 - uTime * sp)), n2 = vn(vec2(x * 5. + sd * 7., y * 6. - uTime * sp * 2.));
  float w = (1. - y) * (.55 + .5 * n), sh = 1. - smoothstep(w * .6, w, abs(x + (n - .5) * .7 * y + (n2 - .5) * .2)); sh *= 1. - smoothstep(.5, 1., y + (n - .5) * .6);
  float core = sh * smoothstep(.8, .15, y) * (1. - smoothstep(0., w * .55, abs(x)));
  vec3 c = mix(vec3(1., .48, .13), vec3(1., .97, .93), smoothstep(.15, .6, sh * (1.2 - y))); c = mix(c, vec3(.62, .73, 1.), core * .6 * smoothstep(.5, 0., y)); return vec4(c, sh); }`;
  const RGF = `varying vec2 vQ; uniform vec4 uRg, uRk;
${CO}
${FLAME2}
void main(){ float arc = vQ.x * 6.2832 * uRg.z, v = vQ.y, cell = arc / 3.4, sd = hs(floor(cell) * 1.7 + 3.), h = .55 + .45 * fbm(vec2(arc * .21, uTime * .5));
  vec4 f = flame2((fract(cell) - .5) * 2.2, v / h, sd, 1.3), g = flame2((fract(cell + .5) - .5) * 2.2, v / (h * .8), sd + 3., 1.6); float a = max(f.a, g.a * .9), base = 1. - smoothstep(.1, .5, v);
  vec3 c = mix(g.rgb, f.rgb, step(g.a * .9, f.a)); c = mix(c, vec3(.95, .97, 1.), max(base * .8, uRk.y)); a = max(max(a, base * .9), uRk.y) * uRk.x;
  float smk = (1. - smoothstep(.5, 1., v)) * .35 * (1. - a) * uRk.x; gl_FragColor = vec4(c * a + vec3(.03, .03, .04) * smk, a + smk); }`;
  const FFV = `attribute vec4 aP; varying vec2 vQ; varying float vS, vB; uniform vec4 uFf; uniform vec3 uRt;
void main(){ vQ = position.xy; vS = aP.w; float born = uFf.x - length(aP.xy) / 34. - fract(aP.w * 7.) * .5; vB = clamp(born / .5, 0., 1.) * (1. - uFf.z * step(fract(aP.w * 3.7), uFf.z));
  float sz = aP.z * (.6 + .4 * vB) * uFf.w; vec3 p = vec3(aP.x, 0., aP.y) + uRt * position.x * sz * 1.7 + vec3(0., position.y * sz * (.8 + .8 * fract(aP.w * 5.3)), 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  const FFF = `varying vec2 vQ; varying float vS, vB; uniform vec4 uFf;
${CO}
${FLAME2}
void main(){ if (vB < .01) discard; float y = vQ.y, x = vQ.x * 2.; vec4 f = flame2(x * 1.9 + .55, y, vS, 2.2 + vS), g = flame2(x * 1.9 - .5, y * 1.25, vS + 5., 2.7 + vS), h = flame2(x * 2.4, y * 1.6, vS + 9., 3.1);
  float a = max(max(f.a, g.a), h.a * .9); vec3 c = f.a >= g.a ? f.rgb : g.rgb; c = mix(c, h.rgb, step(max(f.a, g.a), h.a * .9)); a *= uFf.y * vB; gl_FragColor = vec4(c * a, a); }`;

  /* Brannen i bygget (Jazz 8.12: «det kan brenne rundt i bygget … flamme dersom han skyter flamme»): flammer som tar tak der ilden hans har truffet, og bare da.
     aP = plass og størrelse, aS = (frø, når den tar fyr etter at kuppelen sprenges, gruppe: 2 = bak tronen, skjult i kampen). Samme flammer som på gulvet. */
  const BFV = `attribute vec4 aP; attribute vec3 aS; varying vec2 vQ; varying float vS, vB; uniform vec4 uFf; uniform vec3 uRt;
void main(){ vQ = position.xy; vS = aS.x; vB = clamp((uFf.x - aS.y) / .8, 0., 1.) * (uFf.z > .5 && aS.z > 1.5 ? 0. : 1.);
  float sz = aP.w * (.5 + .5 * vB) * uFf.w; vec3 p = aP.xyz + uRt * position.x * sz * 1.6 + vec3(0., position.y * sz * 1.5, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
  /* Bannerne: tungt, blått stoff med gull. De henger stille i regnlufta, løftes av varmen, og svir nedenfra når ilden kommer (uBn: brent så langt 0–1, vinden, varmeløftet). */
  const BNV = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn; uniform float uTime;
void main(){ vQ = uv; float h = 1. - uv.y; vec3 p = position; float wv = sin(uTime * 1.3 + h * 5. + position.x) * .18 * h * (uBn.y + .25) + sin(uTime * 3.1 + h * 11.) * .1 * h * uBn.z; p.z += wv + uBn.z * h * h * 1.2; p.y += uBn.z * h * h * .7;
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BNF = `varying vec3 vW, vN; varying vec2 vQ; uniform vec4 uBn;
${CO}
${LG}
void main(){ float h = vQ.y, bn = uBn.x * 1.25 - h + (fbm(vec2(vQ.x * 6., h * 5. + 2.)) - .5) * .28; if (bn > 0. || (h < .06 && abs(fract(vQ.x * 3.) - .5) > .5 * (h / .06))) discard;
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float bx = abs(vQ.x - .5), em = step(abs(length((vQ - vec2(.5, .62)) * vec2(1., 2.6)) - .2), .03) + step(bx, .03) * step(.2, h) * step(h, .5);
  vec3 alb = mix(vec3(.04, .065, .2), vec3(.5, .38, .12), max(step(.42, bx), em)) * (.75 + .4 * vn(vQ * vec2(30., 90.)));
  alb *= 1. - .85 * smoothstep(-.3, -.02, bn);
  vec3 col = alb * (uShC + lightAt(vW, N, .35, 0.)); col += mix(vec3(1., .45, .12), vec3(.9, .95, 1.), smoothstep(-.025, 0., bn)) * smoothstep(-.07, 0., bn) * step(.001, uBn.x);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Byggeklosser ---------- */
  const merge = (T, parts) => { let n = 0; const gs = parts.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0]; n += g.attributes.position.count; return [g, p[1] || 0, p[2] || [0, 0]]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Kk = new Float32Array(n), Cc = new Float32Array(n * 2); let o = 0;
    for (const [g, k, c] of gs) { const cnt = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Kk.fill(k, o, o + cnt); for (let i = 0; i < cnt; i++) { Cc[(o + i) * 2] = c[0]; Cc[(o + i) * 2 + 1] = c[1]; } o += cnt; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('aK', new T.BufferAttribute(Kk, 1)); out.setAttribute('aC', new T.BufferAttribute(Cc, 2)); return out; };
  const ribbon = (T, N) => { const P = new Float32Array((N + 1) * 6), Uu = new Float32Array((N + 1) * 2), I = []; for (let i = 0; i <= N; i++) { P.set([-0.5, 0, 0, 0.5, 0, 0], i * 6); Uu[i * 2] = Uu[i * 2 + 1] = i / N; if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aU', new T.BufferAttribute(Uu, 1)); g.setIndex(I); return g; };
  const quadI = (T, n, A) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n; return g; };
  /* føttene: [tid, fot (0 venstre, 1 høyre), x, z, valg]. Mellom nedslagene står foten; svinget slutter på tiden. Fire steg ned i skipet på låtas slag,
     og det siste er stampet som utløser ilden (holdt i lufta, og så ned på et øyeblikk). */
  const FF = [[-9, 0, 2.08, 0.3], [-9, 1, -2.08, 0.3], [Q.STEP[0], 1, -1.2, 3.9], [Q.STEP[1], 0, 2.9, 7.6], [Q.STEP[2], 1, 0.5, 11.1], [Q.STEP[3], 0, 4.5, 11.7], [Q.FLARE, 1, 0.35, 11.5, { hs: 2.4, ts: 1.5, hold: 1 }]];

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const pil = []; for (let i = 0; i < 16; i++) pil.push(i < PILS.length ? V3(PILS[i][0], PILS[i][1], PILS[i][2]) : V3(0, 0, 0));
    const LU = S.LU = { uFire: K.uv(V4(0, 4, -4, 0.1)), uFireC: K.uv(V3(1, 0.55, 0.3)), uCol: K.uv(V4(0, 0, 10, 0)), uColC: K.uv(V3(0.95, 0.97, 1)), uSkyL: K.uv(V4(0.05, 11.5, 0, 1)), uSkyC: K.uv(V3(0.5, 0.6, 0.8)),
      uDry: K.uv(V4(0, 0, 6.2, 0)), uDry2: K.uv(V4(HOME[0], HOME[1], 0, 0)), uHot: K.uv(V4(0, 0, 0, 0)), uPil: K.uv(pil) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o), addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    /* himmelen */
    S.SKY = { uSk: K.uv(V4(0.02, 0, 0, 0)), uSkC: K.uv(V3(0.8, 0.85, 1)) }; S.sky = addM(new T.SphereGeometry(500, 32, 16), K.shader(VSD, SKF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* gulvet */
    S.GU = { uStp: K.uv([0, 1, 2, 3, 4].map(() => V4(0, 0, 0, 0))), uFt: K.uv(V4(0, 0, 0, 0)), uFtK: K.uv(V4(0, 0, 0, 0)), uWet: K.uv(1) }; S.gnd = addM(new T.PlaneGeometry(240, 240).rotateX(-PI / 2), sh(VSD, FLF, S.GU));
    /* steinen: søylene, veggene, trappa og tronen i ett */
    { const parts = [];
      for (const q of PILS) { const c = [q[0], q[1]]; parts.push([new T.CylinderGeometry(1.45, 1.6, 21, 24, 1, true).translate(q[0], 12, q[1]), 4, c]);
        parts.push([new T.BoxGeometry(4.2, 1.5, 4.2).translate(q[0], 0.75, q[1]), 0]); parts.push([new T.BoxGeometry(4.4, 1.5, 4.4).translate(q[0], 23.25, q[1]), 0]);
        parts.push([new T.CylinderGeometry(1.74, 1.74, 0.4, 24, 1, true).translate(q[0], 1.9, q[1]), 2]); parts.push([new T.CylinderGeometry(1.6, 1.6, 0.4, 24, 1, true).translate(q[0], 22.1, q[1]), 2]); }
      parts.push([new T.PlaneGeometry(120, HC).rotateY(-PI / 2).translate(22, HC / 2, 20), 1]); parts.push([new T.PlaneGeometry(120, HC).rotateY(PI / 2).translate(-22, HC / 2, 20), 1]); parts.push([new T.PlaneGeometry(44, HC).translate(0, HC / 2, -40), 1]);
      for (let i = 0; i < 12; i++) { const r = 11.5 - i * 0.5; parts.push([new T.CylinderGeometry(r, r, 0.2, 48).translate(DAIS[0], 0.1 + i * 0.2, DAIS[1]), 0]); }
      parts.push([new T.CylinderGeometry(6.02, 6.02, 0.24, 48, 1, true).translate(DAIS[0], 2.3, DAIS[1]), 2]);
      const tz = DAIS[1] - 1.4; parts.push([new T.BoxGeometry(2.0, 1.0, 1.8).translate(0, 2.9, tz), 0]); parts.push([new T.BoxGeometry(1.6, 0.2, 1.4).translate(0, 3.5, tz + 0.1), 3]); parts.push([new T.BoxGeometry(2.0, 4.6, 0.45).translate(0, 4.7, tz - 1.0), 0]);
      for (const sx of [1, -1]) parts.push([new T.BoxGeometry(0.35, 0.9, 1.8).translate(sx * 0.95, 3.75, tz), 0]);
      parts.push([new T.BoxGeometry(2.3, 0.18, 0.55).translate(0, 7.05, tz - 1.0), 2]); parts.push([new T.ConeGeometry(0.55, 1.5, 4).translate(0, 7.9, tz - 1.0), 2]);
      S.stone = addM(merge(T, parts), sh(STV, STF, {}, { side: T.DoubleSide })); }
    S.CE = { uCe: K.uv(V4(RD, 0, 0, 0)) }; S.ceil = addM(new T.PlaneGeometry(260, 260).rotateX(PI / 2), sh(VSD, CLF, S.CE, { side: T.DoubleSide }), 0, HC, 0);
    S.DM = { uDm: K.uv(V4(0.36, 0, 0, 0)) }; S.dome = addM(new T.SphereGeometry(RD, 48, 16, 0, TAU, 0, PI / 2), sh(VSD, DMF, S.DM, { side: T.BackSide }), 0, HC, 0);
    /* bannerne: det store bak tronen og fire på søylene i skipet */
    S.BN = []; const bn = (x, y, z, ry, w, h) => { const U = { uBn: K.uv(V4(0, 0.3, 0, 0)) }, m = addM(new T.PlaneGeometry(w, h, 6, 18).translate(0, -h / 2, 0), sh(BNV, BNF, U, { side: T.DoubleSide }), x, y, z); m.rotation.y = ry; S.BN.push(U); (S.bnM = S.bnM || []).push(m); return m; };
    bn(0, 21.5, -39.6, 0, 7, 15); for (const z of [18, 30]) { bn(11.2, 20.5, z, -PI / 2, 3.2, 11); bn(-11.2, 20.5, z, PI / 2, 3.2, 11); }
    /* regnet */
    { const n = 2400, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = rnd(i, 501) * TAU, r = 12.6 * Math.sqrt(rnd(i, 502)) * (0.86 + 0.14 * sin(a * 3 + 1)); A.set([cos(a) * r * 0.9, sin(a) * r * 0.9 - 3.2, rnd(i, 503), rnd(i, 504)], i * 4); }
      S.RN = { uRn: K.uv(V4(8.5, 38, 0.5, 0.3)), uHeat: K.uv(V4(0, 4.5, 0, 7)) }; S.rain = addM(quadI(T, n, A), sh(RNV, RNF, S.RN, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.rain.renderOrder = 8; }
    /* ilden: strålen fra halen, søylen, ringen over gulvet og flammene som står igjen */
    const flameM = () => { const U = { uA: K.uv(V3(0, 1, 0)), uB: K.uv(V3(0, 4, 0)), uC: K.uv(V3(0, 8, 0)), uK: K.uv(V4(1, 0, 1, 2)), uFq: K.uv(V4(2.4, 3, 0.5, 1)) }, m = addM(ribbon(T, 48), K.shader(FRV, FRF, U, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.renderOrder = 6; m.visible = false; return [m, U]; };
    { const a = flameM(), b = flameM(); S.jet = a[0]; S.JU = a[1]; S.pil = b[0]; S.PU = b[1]; S.pil.renderOrder = 5; }
    S.RG = { uRg: K.uv(V4(0, 0, 1, 6)), uRk: K.uv(V4(0, 0, 0, 0)) }; S.ring = addM(new T.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, 0.5, 0), K.shader(RGV, RGF, S.RG, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.ring.renderOrder = 6; S.ring.visible = false;
    { const L = []; for (let i = 0; L.length < 62 && i < 700; i++) { const a = rnd(i, 601) * TAU, r = 6 + 34 * Math.pow(rnd(i, 602), 0.8), x = HOME[0] + cos(a) * r, z = 4 + sin(a) * r; if (abs(x) > 20.5 || z < -13 || z > 52) continue; if (Math.hypot(x - HOME[0], z - HOME[1]) < 6.5) continue; if (abs(x - HOME[0]) < 5 && z < HOME[1]) continue; if (z > 13 && abs(x - mix(HOME[0], -5.2, (z - HOME[1]) / 26)) < 4.5) continue; if (Math.hypot(x + 5.2, z - 37) < 13) continue; L.push([x, z, 0.9 + 1.3 * rnd(i, 603), rnd(i, 604)]); }
      const A = new Float32Array(L.length * 4); L.forEach((q, i) => A.set(q, i * 4)); S.FF = { uFf: K.uv(V4(-1, 0, 0, 1)), uRt: K.uv(V3(1, 0, 0)) }; S.ffl = addM(quadI(T, L.length, A), K.shader(FFV, FFF, S.FF, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.ffl.renderOrder = 5; S.ffl.visible = false; }
    { const L = []; for (let i = 0; i < 14; i++) { const a = (i + 0.6 * rnd(i, 611)) / 14 * TAU, r = 18.4 + 1.0 * rnd(i, 612); L.push([cos(a) * r, 22.9, sin(a) * r, 1.8 + 1.5 * rnd(i, 613), rnd(i, 614), 0.25 + 0.8 * rnd(i, 615), 1]); }
      for (const z of [18, 30]) for (const sx of [1, -1]) for (let k = 0; k < 2; k++) { const i = L.length; L.push([sx * 11.0, 10.5 + 3.5 * rnd(i, 616), z + (k ? 0.9 : -0.9), 1.3 + 0.9 * rnd(i, 617), rnd(i, 618), 0.9 + 1.8 * rnd(i, 619), 1]); }
      for (let k = 0; k < 3; k++) { const i = L.length; L.push([-2.2 + 2.2 * k, 9 + 3 * rnd(i, 620), -39.2, 2.0 + 0.8 * rnd(i, 621), rnd(i, 622), 2.8 + 1.4 * rnd(i, 623), 2]); }
      const n = L.length, A = new Float32Array(n * 4), B = new Float32Array(n * 3); L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set(q.slice(4, 7), i * 3); }); const g = quadI(T, n, A); g.setAttribute('aS', new T.InstancedBufferAttribute(B, 3));
      S.BF = { uFf: K.uv(V4(-1, 0.9, 0, 1)), uRt: S.FF.uRt }; S.bfl = addM(g, K.shader(BFV, FFF, S.BF, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.bfl.renderOrder = 5; S.bfl.visible = false; }
    /* dampen og røyken (store, myke flekker: få, så det går i 60). Fargen settes for hvert bilde etter lyset der de er (steamLit). */
    const MC = ['#8f9cb4', '#5d6880', '#2c3340'], pf = (n, init, o, ctr) => { const m = K.pts(n, init, Object.assign({ px: 180, c: MC, fade: 0.35, a: 0.4, sz0: 0.5, sz1: 1.7, shade: 1 }, o)); m.renderOrder = 4; m.ctr = ctr || [0, 5, 0]; S.scene.add(m); (S.steam = S.steam || []).push(m); return m; };
    /* pusten: dampen som står over ham mens han sitter (regnet som koker bort over ryggen og vingene) */
    S.stBreath = pf(44, i => { const a = rnd(i, 201) * TAU, r = 1 + 5.5 * Math.sqrt(rnd(i, 202)); return { p: [cos(a) * r, 4.5 + 3 * rnd(i, 203) - 0.25 * r, sin(a) * r * 1.3 - 1.5], v: [0.3 * (rnd(i, 204) - 0.5), 1.1 + 1.3 * rnd(i, 205), 0.3 * (rnd(i, 206) - 0.5)], s: rnd(i, 207), b: 4.6 * rnd(i, 208), l: 4.6, z: 3.2 + 3.4 * rnd(i, 209) }; }, { loop: 1, drag: 0.7, a: 0.34, sz0: 0.7, sz1: 2.6, fade: 0.3 }, [0, 7, 0]);
    /* skallet: der regnet møter varmen over ham, står dampen som en kuppel (det er dette som viser hullet i regnet) */
    S.stShell = pf(40, i => { const a = rnd(i, 421) * TAU, th = (12 + 70 * rnd(i, 422)) * RAD, r = 7.0; return { p: [cos(a) * sin(th) * r, 5.2 + cos(th) * r, sin(a) * sin(th) * r - 1], v: [cos(a) * 0.35, 0.7 + 0.9 * rnd(i, 423), sin(a) * 0.35], s: rnd(i, 424), b: 3.4 * rnd(i, 425), l: 3.4, z: 2.4 + 2.6 * rnd(i, 426) }; }, { loop: 1, drag: 0.5, a: 0.4, sz0: 0.5, sz1: 2.0, fade: 0.3 }, [0, 9, -1]);
    /* tenningen: en ring av damp som jages ut over gulvet, og regnet i sjakten som blir damp på vei opp */
    S.stIgn = pf(84, i => { const a = rnd(i, 211) * TAU, r = 5 + 2.5 * rnd(i, 212), sp = 8 + 9 * rnd(i, 213); return { p: [cos(a) * r, 0.4 + 0.9 * rnd(i, 214), sin(a) * r], v: [cos(a) * sp, 0.25 + 0.8 * rnd(i, 215), sin(a) * sp], s: rnd(i, 216), b: 0.12 * rnd(i, 217), l: 2.6 + 1.6 * rnd(i, 218), z: 4.5 + 5 * rnd(i, 219) }; }, { t0: Q.IGN, drag: 1.5, a: 0.46, sz0: 0.4, sz1: 2.2, fade: 0.25 }, [0, 1.5, 12]);
    S.stUp = pf(46, i => { const a = rnd(i, 221) * TAU, r = 7 * Math.sqrt(rnd(i, 222)); return { p: [cos(a) * r, 8 + 7 * rnd(i, 223), sin(a) * r], v: [0.6 * (rnd(i, 224) - 0.5), 5 + 6 * rnd(i, 225), 0.6 * (rnd(i, 226) - 0.5)], s: rnd(i, 227), b: 0.5 * rnd(i, 228), l: 2.8 + 1.6 * rnd(i, 229), z: 5 + 5 * rnd(i, 230) }; }, { t0: Q.IGN, drag: 1.2, a: 0.36, sz0: 0.5, sz1: 2.2, fade: 0.25 }, [0, 16, 0]);
    /* søylen av damp som står der regnet møter varmen, fra tenningen til ilden tar alt */
    S.stCol = pf(40, i => { const a = rnd(i, 231) * TAU, r = 6.5 * Math.sqrt(rnd(i, 232)); return { p: [cos(a) * r + 1, 9 + 5 * rnd(i, 233), sin(a) * r + 2], v: [0.4 * (rnd(i, 234) - 0.5), 2.2 + 2.4 * rnd(i, 235), 0.4 * (rnd(i, 236) - 0.5)], s: rnd(i, 237), b: 4 * rnd(i, 238), l: 4, z: 4 + 4.5 * rnd(i, 239) }; }, { loop: 1, drag: 0.6, a: 0.3, sz0: 0.5, sz1: 1.9, fade: 0.3 }, [1, 14, 2]);
    /* stegene: vannet under foten blir damp */
    S.stStep = [2, 3, 4, 5].map((fi, k) => { const q = FF[fi]; return pf(26, i => { const a = rnd(i, 240 + k) * TAU, r = 0.8 + 1.6 * rnd(i, 250 + k), sp = 4 + 6 * rnd(i, 260 + k); return { p: [q[2] + cos(a) * r, 0.3 + 0.5 * rnd(i, 270 + k), q[3] + sin(a) * r], v: [cos(a) * sp, 0.9 + 2.2 * rnd(i, 280 + k), sin(a) * sp], s: rnd(i, 290 + k), b: 0.05 * rnd(i, 300 + k), l: 1.7 + 1.2 * rnd(i, 310 + k), z: 2.6 + 3 * rnd(i, 320 + k) }; }, { t0: q[0], drag: 1.5, a: 0.5, sz0: 0.4, sz1: 2.3, fade: 0.25 }, [q[2], 1.5, q[3]]); });
    /* halen i regnet mens turbinen lades: dampen ryker av den */
    S.stTail = pf(30, i => ({ p: [HOME[0] + 2.4 * (rnd(i, 331) - 0.5), 6 + 9 * rnd(i, 332), HOME[1] - 3 - 9 * rnd(i, 333)], v: [0.5 * (rnd(i, 334) - 0.5), 2.4 + 2 * rnd(i, 335), -0.6 * rnd(i, 336)], s: rnd(i, 337), b: 2.4 * rnd(i, 338), l: 2.4, z: 2.2 + 2.6 * rnd(i, 339) }), { loop: 1, drag: 0.6, a: 0.3, sz0: 0.4, sz1: 2.0, fade: 0.3 }, [HOME[0], 12, HOME[1] - 7]);
    /* utbruddet: røyken som velter ut langs gulvet foran ildveggen, og brølet som blåser alt bort */
    S.stFlare = pf(90, i => { const a = rnd(i, 341) * TAU, r = 3 + 4 * rnd(i, 342), sp = 16 + 16 * rnd(i, 343); return { p: [HOME[0] + cos(a) * r, 0.5 + 1.4 * rnd(i, 344), HOME[1] - 4 + sin(a) * r], v: [cos(a) * sp, 0.6 + 2.6 * rnd(i, 345), sin(a) * sp], s: rnd(i, 346), b: 0.3 * rnd(i, 347), l: 2.4 + 1.4 * rnd(i, 348), z: 6 + 7 * rnd(i, 349) }; }, { t0: Q.DOME, drag: 1.4, a: 0.4, c: ['#b8b0a8', '#5a5450', '#221f1e'], sz0: 0.4, sz1: 2.2, fade: 0.25 }, [HOME[0], 3, 26]);
    S.stRoar = pf(80, i => { const a = rnd(i, 351) * TAU, r = 3 + 5 * rnd(i, 352), sp = 15 + 16 * rnd(i, 353); return { p: [HOME[0] + cos(a) * r, 0.4 + 1.2 * rnd(i, 354), HOME[1] + 2 + sin(a) * r], v: [cos(a) * sp, 0.3 + 1.2 * rnd(i, 355), sin(a) * sp], s: rnd(i, 356), b: 0.14 * rnd(i, 357), l: 1.9 + 1.3 * rnd(i, 358), z: 5 + 7 * rnd(i, 359) }; }, { t0: Q.ROAR, drag: 1.5, a: 0.3, c: ['#a8a4a0', '#55504c', '#1e1c1b'], sz0: 0.5, sz1: 2.1, fade: 0.25 }, [HOME[0], 2, 24]);
    /* røyken som står igjen under taket etter ilden */
    S.stAfter = pf(34, i => ({ p: [-18 + 36 * rnd(i, 361), 10 + 10 * rnd(i, 362), -8 + 40 * rnd(i, 363)], v: [0.8 * (rnd(i, 364) - 0.5), 0.9 + 0.8 * rnd(i, 365), 0.5 * (rnd(i, 366) - 0.5)], s: rnd(i, 367), b: 7 * rnd(i, 368), l: 7, z: 7 + 7 * rnd(i, 369) }), { loop: 1, drag: 0.3, a: 0.22, c: ['#4a4644', '#2c2a29', '#141313'], sz0: 0.6, sz1: 1.6, fade: 0.35 }, [0, 15, 12]);
    /* glør: fra halen når den brenner, og regnet av glør etter utbruddet */
    const GC = ['#f4f7ff', '#ffb060', '#a83a10'];
    S.emb = K.pts(40, i => ({ p: [0.8 * (rnd(i, 371) - 0.5), 0, 0.8 * (rnd(i, 372) - 0.5)], v: [1.6 * (rnd(i, 373) - 0.5), 1.6 + 2.6 * rnd(i, 374), 1.6 * (rnd(i, 375) - 0.5)], s: rnd(i, 376), b: 2.4 * rnd(i, 377), l: 1.4 + 1.2 * rnd(i, 378), z: 0.5 + 0.6 * rnd(i, 379) }), { loop: 1, add: 1, px: 26, c: GC, sway: 0.25, fade: 0.5 }); S.emb.renderOrder = 7; S.scene.add(S.emb);
    S.emb2 = K.pts(150, i => { const a = rnd(i, 381) * TAU, r = 20 * Math.sqrt(rnd(i, 382)); return { p: [cos(a) * r, 20 + 16 * rnd(i, 383), sin(a) * r + 4], v: [3 * (rnd(i, 384) - 0.5), -1.5 - 3.5 * rnd(i, 385), 3 * (rnd(i, 386) - 0.5)], s: rnd(i, 387), b: 5 * rnd(i, 388), l: 5 + 3 * rnd(i, 389), z: 0.5 + 0.7 * rnd(i, 390) }; }, { t0: Q.DOME + 0.2, add: 1, px: 30, c: GC, sway: 0.5, fade: 0.6, g: 0.6 }); S.emb2.renderOrder = 7; S.scene.add(S.emb2);
    S.emb3 = K.pts(70, i => { const a = rnd(i, 391) * TAU, r = 24 * Math.sqrt(rnd(i, 392)); return { p: [cos(a) * r, 0.2, sin(a) * r + 8], v: [0.8 * (rnd(i, 393) - 0.5), 0.9 + 1.8 * rnd(i, 394), 0.8 * (rnd(i, 395) - 0.5)], s: rnd(i, 396), b: 4 * rnd(i, 397), l: 2.6 + 1.6 * rnd(i, 398), z: 0.45 + 0.5 * rnd(i, 399) }; }, { loop: 1, add: 1, px: 26, c: GC, sway: 0.4, fade: 0.5 }); S.emb3.renderOrder = 7; S.scene.add(S.emb3);
    /* kuppelen som sprenges: biter av gull og stein (piksler, som figuren) */
    S.debris = K.shards(84, i => { const a = rnd(i, 401) * TAU, el = 0.5 + 0.45 * rnd(i, 402), ce = Math.sqrt(1 - el * el), sp = 7 + 12 * rnd(i, 403); return { p: [cos(a) * ce * RD, HC + el * RD, sin(a) * ce * RD], v: [cos(a) * sp, 6 + 10 * rnd(i, 404), sin(a) * sp * 0.8 + 3], r: [5 * rnd(i, 405), 7 * rnd(i, 406), 4 * rnd(i, 407)], s: rnd(i, 408), b: 0.25 * rnd(i, 409), l: 6, z: 0.45 + 1.1 * rnd(i, 410) }; }, { c: '#b08a34', id: 207, grey: 0.2, em: 0.22, sy: 0.5, seed: 7 }); S.scene.add(S.debris); S.debris.visible = false;
  };

  /* Figuren får ilden som punktlys i tre harde trinn (uPl: halen, uPl2: søylen), regnlyset ovenfra (uSkL), og haleturbinen: modellens egen glødemaske (BodyBInc, lagt i pakken
     som reshiram_inc.webp) lyser i halen. Turbinen har åtte bånd fra roten og ut: uTb = (hvor mange bånd som er hvitglødende 0–1, masken på, gløden i de andre).
     Lagt inn i figurens egne materialer, ikke i motoren (teknikken fra figLights i c3/384.js). */
  const figPatch = (T, f) => { const blk = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blk.needsUpdate = true;
    const U = { uPl: K.uv(new T.Vector4(0, 4, -4, 0)), uPlC: K.uv(new T.Vector3(1, 0.6, 0.3)), uPl2: K.uv(new T.Vector4(0, 10, 0, 0)), uPl2C: K.uv(new T.Vector3(0.95, 0.97, 1)), tInc: K.uv(blk), uTb: K.uv(new T.Vector4(0, 1, 0.3, 0)),
      uTbA: K.uv(new T.Vector3(1, 0.4, 0.1)), uTbB: K.uv(new T.Vector3(0.86, 0.92, 1)), uSkL: K.uv(new T.Vector4(0, 8.5, 0, 0)), uSkLC: K.uv(new T.Vector3(0.5, 0.6, 0.8)), uUp: K.uv(new T.Vector4(0, 0, 0, 0)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPl2, uTb, uSkL, uUp; uniform vec3 uPlC, uPl2C, uTbA, uTbB, uSkLC; uniform sampler2D tInc;\nvoid main(){').replace(a, a + ` { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .0045); col += base * uPlC * (step(.06, lq) * .12 + step(.18, lq) * .26 + step(.42, lq) * .5);
        dq = vec3(uPl2.x, clamp(vW.y + 6., uPl2.y, uPl2.y + 50.), uPl2.z) - vW; lq = max(dot(N, normalize(dq)), 0.) * uPl2.w / (1. + dot(dq, dq) * .006); col += base * uPl2C * (step(.06, lq) * .12 + step(.18, lq) * .26 + step(.42, lq) * .5);
        col += base * uSkLC * uSkL.x * step(.3, N.y) * smoothstep(uSkL.y * 1.4, uSkL.y * .5, length(vW.xz));
        { float lq = dot(N, normalize(vec3(-.15, -.45, .88))); col += base * vec3(.9, .93, 1.) * uUp.x * (step(N.y, .3) * .14 + step(N.y, -.1) * .18 + step(N.y, -.5) * .2 + step(.35, lq) * .2 + step(.7, lq) * .26) * exp(-max(vW.y, 0.) * uUp.y); }   /* ilden på gulvet rundt og foran ham: hvitt nederst, mørkere oppover (aldri et jevnt lys forfra) */
        { float r2 = step(.4, (1. - max(dot(N, V), 0.)) * (dot(N, uRim) * .5 + .5)); col = mix(col, base * vec3(.93, .95, 1.), r2 * uUp.w); }
        float inc = texture2D(tInc, vUv).r, tz = clamp((-vO.z - 1.3) / 7.4, 0., 1.), hot = step(floor(tz * 8.) / 8. + .06, uTb.x), on = step(.3, inc) * step(1.3, -vO.z) * step(abs(vO.x), 1.7) * uTb.y;
        col = mix(col, mix(uTbA, uTbB, hot) * (.7 + .6 * inc) * mix(uTb.z, 1.45, hot), on); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; }
    try { Promise.resolve(G3D.src ? G3D.src('reshiram_inc.webp') : '').then(u => { if (!u) return; new T.TextureLoader().load(u, tx => { const m0 = f.mats.BodyB1 && f.mats.BodyB1.uniforms.map.value; if (m0) { tx.flipY = m0.flipY; tx.wrapS = m0.wrapS; tx.wrapT = m0.wrapT; } tx.colorSpace = T.NoColorSpace; tx.magFilter = T.NearestFilter; tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true; U.tInc.value = tx; }); }, () => {}); } catch (_) {}
    return U; };

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;
  const breath = t => sin(TAU * 0.14 * t - 1.0);
  const pulseN = t => { let n = 0; for (const p of Q.PULSE) if (t >= p) n++; return n; }, pulseK = t => { let k = 0; for (const p of Q.PULSE) { const a = t - p; if (a >= 0) k = max(k, Math.exp(-a / 0.12)); } return k; };
  /* ilden i halen (lyset): gløden som puster · mørket i låtas hull · tenningen på smellet · flammen som står · den suges inn mens turbinen lades · utbruddet · brølet */
  const fireI = t => { if (t < Q.HOLE) return 0.085 + 0.035 * (0.5 + 0.5 * breath(t)) + 0.03 * sm5((t - PRE) / 1.5);
    if (t < Q.IGN) return mix(0.14, 0.02, sm5((t - Q.HOLE) / 0.5));
    let v = (0.62 + 2.3 * Math.exp(-(t - Q.IGN) / 0.3)) * (1 + 0.05 * X.noise(t, 3, 5.5) + 0.04 * X.noise(t, 7, 2.1));
    if (t > Q.PULSE[0] - 0.4) v = mix(v, 0.1, sm5((t - Q.PULSE[0] + 0.4) / 1.6));
    if (t >= Q.FLARE) { v = 1.5 + 1.0 * Math.exp(-(t - Q.FLARE) / 0.4); if (t > Q.BACK) v = mix(v, 0.75, sm5((t - Q.BACK) / 1.6)); const r = t - Q.ROAR; if (r > 0) v += 1.1 * Math.exp(-r / 0.9) * sm5(r / 0.1); }
    return v; };
  /* søylen av ild (lyset): hel fra første bilde, og den dør ved at lyset renner ut */
  const colI = t => { const a = t - Q.FLARE; if (a < 0) return 0; let v = 3.2 * sm5((a + 0.02) / 0.06); if (t > Q.WHITE) v *= 1 - 0.55 * sm5((t - Q.WHITE) / 0.6); if (t > Q.BACK) v *= 1 - sm5((t - Q.BACK - 0.2) / 2.4); return v; };
  /* varmen rundt ham: radien der regnet blir damp */
  const heatR = t => { if (t < Q.IGN) return 7.4 + 0.45 * breath(t); let r = mix(7.6, 10.5, sm5((t - Q.IGN) / 0.35)) + 3.5 * sm5((t - Q.PULSE[0]) / 2.2); if (t >= Q.FLARE) r += 60 * sm5((t - Q.FLARE) / 0.7); return r; };
  /* himmelen: [lyset nedenfra, riften (i hundre meter), gløden i kanten, virvelen] */
  const skyAt = t => { let glow = 0.03 * fireI(t) + 0.5 * colI(t) / 3.2, tear = 0, edge = 0, swirl = 0; const b = t - Q.FLARE, d = t - Q.DOME, r = t - Q.ROAR;
    if (b > 0) swirl = 1 - Math.exp(-b / 2.5); if (d > 0) { tear = 0.75 * (1 - Math.exp(-d / 0.9)) + 0.06 * d; edge = 0.9 + 0.9 * Math.exp(-d / 1.2); }
    if (r > 0) { tear += 0.6 * (1 - Math.exp(-r / 0.6)); edge += 1.3 * Math.exp(-r / 1.4) * sm5(r / 0.15); swirl += 0.5 * (1 - Math.exp(-r / 1.2)); glow += 0.25 * Math.exp(-r / 0.8); }
    return [glow, tear, edge, swirl]; };

  /* ---------- Reshiram på tiden t: føttene, hoftene, holdningen og blikket ---------- */
  const PSI0 = 0.32, PSI1 = -0.38, psiAt = t => mix(PSI0, -0.06, sm5((t - Q.IGN - 2.6) / 2.6)) + (PSI1 + 0.06) * sm5((t - Q.STEP[0] + 0.6) / (Q.STEP[3] - Q.STEP[0] + 0.6));
  for (const q of FF) q[5] = q[0] < 0 ? PSI0 * 0.5 : psiAt(q[0]);   /* foten står slik kroppen vendte da den ble satt ned */
  const FFI = [FF.filter(q => q[1] === 0), FF.filter(q => q[1] === 1)], SW = 1.15;
  const footAt = (i, t) => { const L = FFI[i]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= t) k++; const a = L[k], b = L[k + 1]; if (!b) return { p: [a[2], 0, a[3]], lift: 0, toe: 0, sw: 0, yw: a[5] };
    const o = b[4] || {}, Ts = min(o.ts || SW, b[0] - a[0] - 0.08), u = (t - (b[0] - Ts)) / Ts; if (u <= 0) return { p: [a[2], 0, a[3]], lift: 0, toe: 0, sw: 0, yw: a[5] };
    const d = Math.hypot(b[2] - a[2], b[3] - a[3]), hs = o.hs || min(2.2, 0.8 + 0.2 * d), yw = mix(a[5], b[5], sm5(u));
    if (o.hold) { const up = sm5(u / 0.3), dn = u < 0.91 ? 0 : Math.pow((u - 0.91) / 0.09, 2), s = sm5(u / 0.5); return { p: [mix(a[2], b[2], s), hs * up * (1 - dn), mix(a[3], b[3], s)], lift: 0.6 * up * (1 - dn), toe: 26 * up * (1 - dn), sw: 1, yw }; }
    const s = sm5(min(1, u / 0.9)), h = hs * (u < 0.55 ? sm5(u / 0.55) : 1 - Math.pow((u - 0.55) / 0.45, 2.4));
    return { p: [mix(a[2], b[2], s), h, mix(a[3], b[3], s)], lift: 0.9 * sin(PI * min(1, u * 1.12)), toe: 36 * sin(PI * u) * (1 - 0.6 * u), sw: sin(PI * u), yw }; };
  const hipRaw = t => { const A = footAt(0, t), B = footAt(1, t), a = A.p, b = B.p, ps = psiAt(t), sh = 0.5 * (B.sw - A.sw); return [(a[0] + b[0]) / 2 + 0.35 * sin(ps) + sh * cos(ps), 0, (a[2] + b[2]) / 2 + 0.35 * cos(ps) - sh * sin(ps)]; };   /* vekten flyttes over foten som står */
  const HIP = X.follow(hipRaw, { f: 0.8, z: 1, t0: 0, mf: 1 });
  /* kroppen synker når vekten kommer over på foten, og kommer sakte opp igjen */
  const bobAt = t => { let b = 0; for (const q of FF) { const a = t - q[0]; if (q[0] > 0 && a > 0 && a < 1.3) b -= (q[4] ? 0.6 : 0.42) * sm5(a / 0.12) * (1 - sm5((a - 0.12) / 1.05)); } return b; };
  const W1 = X.follow(t => [stp(t, -9, Q.IGN + 0.5), stp(t, Q.IGN + 0.5, Q.IGN + 3.3), stp(t, Q.IGN + 3.3, Q.STEP[0] - 1.0), stp(t, Q.STEP[0] - 1.0, Q.STEP[3] + 0.15), stp(t, Q.STEP[3] + 0.15, Q.BACK + 0.5), stp(t, Q.BACK + 0.5)], { f: 0.5, z: 1, t0: 0 });   /* vigil · rise · stand · walk · charge · last */
  const WHOLD = X.follow(t => stp(t, Q.PULSE[0] - 0.35, Q.FLARE - 0.1) + 0.7 * stp(t, Q.ROAR - 1.5, Q.ROAR - 0.32), { f: 0.8, z: 0.9, t0: Q.PULSE[0] - 1 });
  const WFLARE = X.follow(t => stp(t, Q.FLARE - 0.1, Q.BACK + 0.5), { f: 2.0, z: 0.7, t0: Q.FLARE - 0.5 }), WROAR = X.follow(t => stp(t, Q.ROAR - 0.32, Q.ROAR + 2.4), { f: 2.3, z: 0.78, t0: Q.ROAR - 0.8 });   /* kastet starter i hofta 0,32 s før skriket, så hodet og kjeven (som kommer sist) er framme på lyden */
  /* manen: henger etter når hodet flytter seg (en fjær på hodets helling), løftes av varmen fra halen, og står bakover i brølet */
  const PSUM = {}; for (const k in POSE) PSUM[k] = POSE[k].bp + POSE[k].tor + POSE[k].n[0] + POSE[k].n[1] + POSE[k].n[2] + POSE[k].n[3];
  const headPitchAt = t => { const w = W1(t).map(v => max(0, v)), wh = c01(WHOLD(t)), wf = max(0, WFLARE(t)), wr = max(0, WROAR(t)), ws = w[0] + w[1] + w[2] + w[3] + w[4] + w[5] || 1;
    return mix(mix(mix((w[0] * PSUM.vigil + w[1] * PSUM.rise + w[2] * PSUM.stand + w[3] * PSUM.walk + w[4] * PSUM.charge + w[5] * PSUM.last) / ws, PSUM.hold, wh), PSUM.flare, wf), PSUM.roar, wr); };
  const HAIRL = X.follow(headPitchAt, { f: 0.65, z: 0.4, t0: 0 });
  /* blikket: mot oss i skipet · opp langs søylen · ned mot deg */
  const US = [-4.6, 2.4, 19], UP = [0, 40, 0], ME = [-7, 1.2, 34];
  const LOOKW = X.follow(t => [stp(t, Q.EYES - 0.7, Q.PULSE[0] - 0.2), stp(t, Q.FLARE + 0.15, Q.WHITE), stp(t, Q.BACK - 0.2)], { f: 0.7, z: 1, t0: 0 });
  /* Holdningen på tiden t (blandingen alene). Kroppen settes ikke fra ett øyeblikk: hofta og bekkenet går først, så ryggen, halsen, hodet, vingene, klørne og til sist halen
     (hver del leser blandingen litt senere), så en bevegelse vandrer gjennom kroppen i stedet for at alt flytter seg på likt (Jazz 8.12: «ufattelig stiv … robot-aktig»). */
  const poseMix = t => { const w = W1(t), wh = c01(WHOLD(t)), wf = max(0, WFLARE(t)), wr = max(0, WROAR(t)), o0 = blend({ vigil: w[0], rise: w[1], stand: w[2], walk: w[3], charge: w[4], last: w[5] }), oh = POSE.hold, of = POSE.flare, or = POSE.roar, o = { wh, wr, wv: c01(w[0]) };
    for (const q of PKEY) o[q] = mix(mix(mix(o0[q], oh[q], wh), of[q], wf), or[q], wr); for (const q in PARR) o[q] = o0[q].map((v, i) => mix(mix(mix(v, oh[q][i], wh), of[q][i], wf), or[q][i], wr)); return o; };
  const LAG = { tor: 0.1, n0: 0.2, n1: 0.32, wl: 0.18, wr: 0.26, fg: 0.34, t: 0.4 };
  /* halen og vingene henger etter: halen svinger mot stegene som en fjær (roten først, spissen sist), og vingene gir etter når kroppen synker i nedslaget */
  const swayRaw = t => footAt(0, t).sw - footAt(1, t).sw;
  const TAILA = X.follow(swayRaw, { f: 1.0, z: 0.5, t0: 0 }), TAILB = X.follow(swayRaw, { f: 0.55, z: 0.45, t0: 0 }), BOBL = X.follow(bobAt, { f: 1.3, z: 0.4, t0: 0 });
  const rsPose = (S, t) => { const A = poseMix(t), B = poseMix(t - LAG.tor), N0 = poseMix(t - LAG.n0), N1 = poseMix(t - LAG.n1), WL = poseMix(t - LAG.wl), WR = poseMix(t - LAG.wr), FG = poseMix(t - LAG.fg), TL = poseMix(t - LAG.t), wh = A.wh, wr = A.wr;
    const o = { hipH: A.hipH, bp: A.bp, pel: A.pel, tor: B.tor, n: [N0.n[0], N0.n[1], N1.n[2], N1.n[3]], ny: A.ny, jaw: N1.jaw, w: WL.w, t: TL.t, fg: FG.fg };
    const F = [footAt(0, t), footAt(1, t)], hp = HIP(t), psi = psiAt(t), slow = A.wv, br = mix(sin(TAU * 0.21 * t), breath(t) * 0.6, slow), tr = wh * (1 - wr) * X.noise(t, 21, 2.3);
    let sq = 0; for (const q of FF) if (q[0] > 0) sq += X.sq(t, q[0], 9, 3.5);
    const jolt = X.sq(t, Q.IGN, 8, 3), sway = F[0].sw - F[1].sw, ta = TAILA(t), tb = TAILB(t), wb = (BOBL(t) - bobAt(t)) * 9, pk = pulseK(t) * stp(t, Q.PULSE[0], Q.FLARE), idle = (1 - slow) * (1 - c01(abs(sway) * 3)), sw2 = sin(TAU * 0.09 * t + 1);
    const wx = [1.2 * br - 3 * sq + 2.5 * tr + wb, 2 * sq, 0, -4 * sq - 1.5 * wb, 0, 0], fgl = 4 * sin(TAU * 0.23 * t) + 7 * sq + 9 * pk, fgr = 4 * sin(TAU * 0.23 * t + 1.7) + 7 * sq + 9 * pk;
    const e = { lean: -2.6 * sway + 0.6 * tr + 0.7 * idle * sw2, twist: 4.2 * sway + 1.2 * idle * sin(TAU * 0.07 * t), hipYaw: -3.5 * sway, yaw0: -1.3 * sway, roll: 1.5 * tr,
      wl: [wx[0] + 4 * F[0].sw, wx[1] + 3 * sway, 0, wx[3], 0, 0, fgl], wr: [wx[0] + 4 * F[1].sw, wx[1] - 3 * sway, 0, wx[3], 0, 0].map((v, i) => v + WR.w[i] - WL.w[i]).concat([fgr]),
      tl: [-0.8 * br - 2 * sq, -1 * br - 2 * sq, -0.5 * sq, -0.4 * sq, 0.4 * wb, 0.6 * wb, 0.8 * wb, wb],
      ty: [0, 1, 2, 3, 4, 5, 6, 7].map(i => 6.5 * mix(ta, tb, i / 7) * (0.5 + 0.12 * i) + (i > 1 ? 1.4 * sin(TAU * 0.13 * t - 0.45 * (i - 2)) : 0) + slow * [5, 6, 8, 8, 8, 7, 6, 5][i]) };
    { const hl = headPitchAt(t) - HAIRL(t), heat = t < Q.IGN ? 0 : min(1, fireI(t)), fl = X.noise(t, 51, 2.6); e.hair = [0.5, 0.45, 0.4, 0.3, 0.2, 0.1].map((k, i) => hl * k + heat * (1.5 + 1.2 * i) * (0.6 + 0.4 * fl) + 9 * wr * (i / 5) + 1.2 * sin(TAU * 0.19 * t - i * 0.6)); }
    o.tor += 0.9 * br; o.bp += 2.5 * jolt; o.n = o.n.map((v, i) => v + (i === 0 ? -0.7 * br : i === 2 ? 0.7 * br : 0) - 2.5 * jolt * (i > 1 ? 1 : 0));
    return { o, hw: [hp[0], bobAt(t), hp[2]], psi, F, e }; };
  const lookTgt = t => { const w = LOOKW(t), a = c01(w[0]) * 0.9, b = c01(w[1]) * 0.55, c = c01(w[2]) * 0.85, s = a + b + c; if (s < 1e-3) return { w: 0, p: US };
    return { w: max(a, b, c), p: [(US[0] * a + UP[0] * b + ME[0] * c) / s, (US[1] * a + UP[1] * b + ME[1] * c) / s, (US[2] * a + UP[2] * b + ME[2] * c) / s] }; };
  const setRs = (S, t) => { const q = rsPose(S, t), lk = lookTgt(t), G = S.G, T = S.T, yw = [0, 0, 0, 0], nk = [0, 0, 0, 0], DY = [0.7, 1, 1.2, 1.1], DP = [0.5, 0.9, 1.2, 1.4], e2 = Object.assign({}, q.e, { yaw: yw, nk });
    for (let it = 0; it < 3 && lk.w > 0.002; it++) { setBody(S, q.o, q.hw, q.psi, q.F, e2); const hp = G.Pabs('Head'), fw = new T.Vector3(0, 0, 1).applyQuaternion(G.Dabs('Head')), d = G.toFig(lk.p).sub(hp).normalize();
      let dy = Math.atan2(d.x, d.z) - Math.atan2(fw.x, fw.z); dy = Math.atan2(sin(dy), cos(dy)); const dp = Math.asin(max(-1, min(1, fw.y))) - Math.asin(max(-1, min(1, d.y)));
      for (let i = 0; i < 4; i++) { yw[i] = max(-24, min(24, yw[i] + dy / RAD * lk.w * DY[i] / 4 * 0.8)); nk[i] = max(-20, min(20, nk[i] + dp / RAD * lk.w * DP[i] / 4 * 0.8)); } }
    setBody(S, q.o, q.hw, q.psi, q.F, e2); return q; };
  /* punkter på hodet i verden: munnen og øynene */
  const headPt = (S, x, y, z) => { const G = S.G, p = G.Pabs('Head').add(new S.T.Vector3(x, y, z).applyQuaternion(G.Dabs('Head'))); return G.toW(p); };
  const tailPt = S => { const G = S.G, a = G.Pabs('Tail7'), b = G.Pabs('Tail8'), d = b.clone().sub(a).normalize(), p = b.clone().addScaledVector(d, 0.8); return { p: G.toW(p), d: nrm(G.dirW(d)), m: G.toW(G.Pabs('Tail4')) }; };

  /* ---------- Stedet for hvert bilde. ar = arenaen (salen slik filmen sluttet). ---------- */
  const lightCol = (v, t) => { const k = sm5((t - Q.IGN) / 0.08); v.set(mix(1.0, 0.88, k), mix(0.5, 0.92, k), mix(0.24, 1.0, k)); };
  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, I = fireI(t), CI = colI(t), sk = skyAt(t), TP = S.tp, d = t - Q.DOME, b = t - Q.FLARE, open = d > 0.06 ? 1 : 0;
    U.uFog.value.set(46, 190, 0.96); U.uKey.value.set(0.12, 0.95, -0.2).normalize(); U.uRim.value.set(0.1, 0.35, -1).normalize();
    const skl = (0.2 + 0.02 * breath(t)) * (1 - open) + open * (0.1 + 0.05 * sk[2]);
    U.uShC.value.setRGB(0.03, 0.036, 0.055); U.uKeyC.value.setRGB(0.05, 0.06, 0.085); U.uRimK.value = 0.2 + 0.6 * min(1, I + CI);
    LU.uFire.value.set(TP.p[0] + TP.d[0] * 2, TP.p[1] + TP.d[1] * 2 + 0.5, TP.p[2] + TP.d[2] * 2, I); lightCol(LU.uFireC.value, t);
    LU.uCol.value.set(TP.p[0] + TP.d[0] * 5, TP.p[2] + TP.d[2] * 5, TP.p[1] + 3, CI);
    LU.uSkyL.value.set(skl, open ? 19 : 11.5, 0, 1 - sm5(b / 0.6)); LU.uSkyC.value.set(mix(0.5, 0.75, open * 0.5), mix(0.6, 0.72, open * 0.5), mix(0.8, 0.8, open));
    /* det tørre gulvet: der han satt (tenningen jager kanten utover), der han står (ring for ring mens turbinen lades, og så alt), og flekkene etter stegene */
    { const a = t - Q.IGN; LU.uDry.value.set(0, 0, a < 0 ? 6.2 + 0.25 * breath(t) : 6.2 + 8 * (1 - Math.exp(-a / 0.45)), a < 0 ? 0.3 + 0.2 * breath(t) : 0.3 + 2.4 * Math.exp(-a / 0.5));
      const s3 = t - Q.STEP[3], n = pulseN(t); let r2 = s3 < 0 ? 0 : 5.2 * sm5(s3 / 1.2), w2 = s3 < 0 ? 0 : 0.5 * Math.exp(-s3 / 0.8); if (n > 0) { r2 += 1.5 * (n - 1 + sm5((t - Q.PULSE[n - 1]) / 0.16)); w2 += 2.2 * pulseK(t); } if (b > 0) { r2 += 90 * (1 - Math.exp(-b / 0.9)); w2 = 1.5 * Math.exp(-b / 0.6); }
      LU.uDry2.value.set(HOME[0], HOME[1] - 0.5, r2, w2);
      S.GU.uStp.value.forEach((v, k) => { if (k > 3) return v.set(0, 0, 0, 0); const q = FF[2 + k], a2 = t - q[0]; if (a2 < 0) v.set(0, 0, 0, 0); else v.set(q[2], q[3] + 0.6, 4.2 * (1 - Math.exp(-a2 / 0.35)), 1.7 * Math.exp(-a2 / 0.5)); });
      LU.uHot.value.set(HOME[0], HOME[1] - 3, b < 0 ? 0 : 50 * (1 - Math.exp(-b / 0.9)), b < 0 ? 0 : 0.55 + 0.75 * Math.exp(-b / 3)); }
    /* regnet og varmen */
    { const hp = HIP(t); S.RN.uHeat.value.set(hp[0], 5.2, hp[2] - 1, heatR(t)); S.RN.uRn.value.set(11.5, 38, 0.42 * (1 - sm5(b / 0.6)), 0.3 + 0.15 * X.noise(t, 31, 0.3)); S.rain.visible = b < 0.7; }
    /* himmelen, kuppelen og taket */
    S.SKY.uSk.value.set(sk[0], sk[1], sk[2], sk[3]); S.dome.visible = !open; S.CE.uCe.value.set(open ? mix(RD, 19.5, sm5(d / 0.3)) : RD, open ? 5 * sm5(d / 0.3) : 0, d > 0 ? 0.4 + 1.3 * Math.exp(-d / 2.2) : 0, 0);
    /* bannerne: løftes av varmen, og svir nedenfra når ilden kommer */
    S.BN.forEach((u, k) => { const far = k === 0, bu = b < 0 ? 0 : far ? 0.5 * sm5((b - 0.4) / 5) : 0.82 * sm5((b - 0.2 - 0.15 * k) / 3.2); u.uBn.value.set(bu, 0.3 + 0.5 * X.noise(t + k * 3, 40 + k, 0.4), far ? 0 : 0.5 * sm5((t - Q.STEP[3]) / 3) + 0.6 * sm5(b / 0.3), 0); });
    /* dampen: styrken per sky, og fargen etter lyset der den er */
    { const sl = sm5((t - Q.IGN) / 0.3), wk = sm5((t - Q.STEP[0]) / 2.5), pre = 0.75 + 0.25 * breath(t), gone = 1 - sm5(b / 0.5), A = [[S.stBreath, 0.5 * mix(pre, 0.6, sl) * (1 - wk)], [S.stShell, 0.42 * pre * (1 - sl)], [S.stIgn, 0.46], [S.stUp, 0.36], [S.stCol, 0.3 * sl * gone], [S.stTail, 0.3 * sm5((t - Q.STEP[3]) / 1.5) * gone], [S.stFlare, 0.4], [S.stRoar, 0.3], [S.stAfter, 0.22 * sm5((t - Q.BACK) / 2)]];
      for (const k of [0, 1, 2, 3]) A.push([S.stStep[k], 0.5]);
      const F3 = LU.uFire.value, FC = LU.uFireC.value, SC3 = LU.uSkyC.value;
      for (const [m, a] of A) { const u = m.material.uniforms, c = m.ctr, dq = (F3.x - c[0]) ** 2 + (F3.y - c[1]) ** 2 + (F3.z - c[2]) ** 2, amb = 0.05 + skl * 2.2 / (1 + (c[0] * c[0] + c[2] * c[2]) * 0.006), lf = min(1.1, I / (1 + dq * 0.0045) * 1.5 + CI / (1 + ((LU.uCol.value.x - c[0]) ** 2 + (LU.uCol.value.y - c[2]) ** 2) * 0.004) * 0.3), base = m.base || (m.base = [u.uC0.value.clone(), u.uC1.value.clone(), u.uC2.value.clone()]);
        u.uA.value = a; m.visible = a > 0.004; [u.uC0, u.uC1, u.uC2].forEach((q, j) => q.value.setRGB(base[j].r * (amb * SC3.x * 1.5 + lf * FC.x), base[j].g * (amb * SC3.y * 1.5 + lf * FC.y), base[j].b * (amb * SC3.z * 1.5 + lf * FC.z))); } }
    S.I = I; S.CI = CI; S.sk = sk; S.open = open; };

  /* ---------- Kameraene: der et menneske kunne stått, lavt, på stativ. Åtte bilder på førtito sekunder. ---------- */
  const CUT = [0, 5.0, Q.HOLE + 0.3, Q.EYES, Q.EYES + 2.2, Q.STEP[3] + 0.27, Q.FLARE - 0.42, Q.WHITE + 0.05];
  const SRC = [
    /* 1 skipet om natta: søylene, regnet gjennom kuppelen langt framme, og hullet i regnet der noe sitter */
    t => { const k = sm5(t / 5.4); return [mix(-2.7, -2.3, k), 1.5, mix(60, 55.5, k), 0.5, 7.4, 0, 36]; },
    /* 2 tett på, lavt fra siden: regnet som blir damp over ryggen hans, gløden i halen, den tomme tronen bak */
    t => { const k = sm5((t - 5.0) / 7.2); return [mix(-9.8, -9.2, k), 1.15, mix(15.4, 14.4, k), 0.4, mix(3.7, 4.1, k), -2.5, 44]; },
    /* 3 fra skipet, på stativ: tenningen på smellet, dampen som jages ut over gulvet, og han reiser seg mot sin egen ild */
    t => [3.2, 1.3, 36, 0, 6.4, 1, 40],
    /* 4 øynene */
    t => { const k = sm5((t - Q.EYES) / 2.2); return [-4.6, 3.0, mix(17.4, 17, k), 0.25, mix(10.2, 10.5, k), 2.9, 17]; },
    /* 5 lavt ved gulvet: fire steg ned i skipet, og vannet som blir damp under føttene */
    t => { const k = sm5((t - Q.EYES - 2.2) / 5.3); return [-8.5, 0.45, mix(23.6, 23, k), 1.4, mix(4.0, 4.6, k), 8, 50]; },
    /* 6 bakfra og fra siden, på stativ (som Godzillas ryggplater): halen løftes, turbinen lades i åtte bånd fra roten og ut, gulvet foran ham tørker ring for ring, og han trekker pusten */
    t => [19, 2.0, 6.4, 5.2, 9.4, 6.2, 54],
    /* 7 det vide bildet: stampet og utbruddet, søylen gjennom kuppelen, og veggen av ild som kommer */
    t => [-4.5, 1.4, 38, 1.5, 9.5, 2, 52],
    /* 8 etter det hvite: salen under åpen himmel, riften i uværet, og brølet. Kameraet står */
    t => [-5.2, 1.25, 37, 1.8, 10.5, 3, 56]];
  const RIG = ['kran', 'kran', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 5 + 7 * i, f: 1.5, z: 1, amp: i === 3 ? 0.4 : 1 }));
  const late = (S, t) => { const T = S.T, cp = K.camPos(), TP = S.tp, I = S.I, b = t - Q.FLARE, d = t - Q.DOME; S.sky.position.copy(cp); K.face(S.dum); S.FF.uRt.value.set(1, 0, 0).applyQuaternion(S.dum.quaternion);
    /* strålen fra halen: fra tenningen til den suges inn, og igjen etter utbruddet */
    const jk = t < Q.IGN ? 0 : b < 0 ? min(1.2, I / 0.62) * (1 - sm5((t - Q.PULSE[0] + 0.4) / 1.6)) : t > Q.BACK ? sm5((t - Q.BACK) / 1.2) * min(1.6, I / 0.75) : 0, L = (6 + 9 * Math.exp(-max(0, t - Q.IGN) / 0.35) + (t > Q.ROAR ? 14 * Math.exp(-(t - Q.ROAR) / 0.8) : 0)) * (0.9 + 0.1 * X.noise(t, 13, 3));
    S.jet.visible = jk > 0.01; if (S.jet.visible) { const A = TP.p, u = S.JU; u.uA.value.set(A[0], A[1], A[2]); u.uB.value.set(A[0] + TP.d[0] * L * 0.55, A[1] + TP.d[1] * L * 0.55 + L * 0.08, A[2] + TP.d[2] * L * 0.55); u.uC.value.set(A[0] + TP.d[0] * L * 0.8, A[1] + TP.d[1] * L * 0.8 + L * 0.6, A[2] + TP.d[2] * L * 0.8); u.uK.value.set(1, min(1, jk), 2.5, 1.0); u.uFq.value.set(4.2, 5.5, 0.85, 0.5); }
    /* søylen */
    S.pil.visible = b >= 0 && S.CI > 0.03; if (S.pil.visible) { const A = TP.p, u = S.PU, k = min(1, S.CI / 1.4); u.uA.value.set(A[0], A[1], A[2]); u.uB.value.set(A[0] + TP.d[0] * 9, A[1] + TP.d[1] * 9 + 3, A[2] + TP.d[2] * 9); u.uC.value.set(A[0] + TP.d[0] * 7, 96, A[2] + TP.d[2] * 7); u.uK.value.set(1, k, 3.4 * (0.5 + 0.5 * k), 15 * (0.4 + 0.6 * k)); u.uFq.value.set(2.6, 11, 0.6, 1); }
    /* ringen av ild over gulvet, fra kuppelen sprenges til den er forbi oss */
    S.ring.visible = d > 0 && t < Q.WHITE + 0.12; if (S.ring.visible) { const dc = Math.hypot(cp.x - HOME[0], cp.z - HOME[1] + 3), R = 4 + (dc - 4) * Math.pow(min(1.1, d / (Q.WHITE - Q.DOME)), 0.9); S.RG.uRg.value.set(HOME[0], HOME[1] - 3, R, 5 + 5 * sm5(d / 0.5)); S.RG.uRk.value.set(min(1, d / 0.08), sm5((R - dc + 12) / 9), 0, 0); }   /* veggen når kameraet på det hvite bildet, og de siste meterne er den en hel, hvit front (ingen tunger som flimrer tett på linsa) */
    /* flammene som står igjen på gulvet (Turboblaze) */
    { const a = t - Q.WHITE - 0.1, r = t - Q.ROAR; S.ffl.visible = a > 0; if (a > 0) S.FF.uFf.value.set(a + 0.6, 0.8 - 0.2 * sm5(a / 5), r > 0 ? 0.5 * sm5(r / 0.25) * (1 - sm5((r - 1.2) / 2)) : 0, 1 + (r > 0 ? 0.35 * Math.exp(-r / 0.7) : 0)); }
    S.bfl.visible = d > 0.2; if (d > 0.2) S.BF.uFf.value.set(d, 0.9, 0, 1 + (t > Q.ROAR ? 0.3 * Math.exp(-(t - Q.ROAR) / 0.8) : 0));
    /* glørne */
    S.emb.position.set(TP.p[0], TP.p[1], TP.p[2]); S.emb.material.uniforms.uA.value = t < Q.IGN ? 0 : min(1, I); S.emb.visible = t >= Q.IGN; S.emb3.visible = t > Q.WHITE; S.emb3.material.uniforms.uA.value = 0.8;
    S.debris.at(t, Q.DOME + 0.04, { g: 14, floor: 0.1 }); };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; late(S, t); const P = S.post; P.vig = 0.5;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 2.0);
    if (i === 2) P.sh = X.hk(S, t, Q.IGN, 1.1, 1.5, 'e', [0, 3, -4]) + X.rk(S, 0.2 * hit(t, Q.IGN, 2.4), 2.2);
    if (i === 4) P.sh = X.hk(S, t, Q.STEP[0], 0.7, 0.7, 'f', [FF[2][2], 0, FF[2][3]]) + X.hk(S, t, Q.STEP[1], 0.8, 1.0, 'f', [FF[3][2], 0, FF[3][3]]) + X.hk(S, t, Q.STEP[2], 0.9, 1.4, 'f', [FF[4][2], 0, FF[4][3]]) + X.hk(S, t, Q.STEP[3], 0.9, 1.2, 'f', [FF[5][2], 0, FF[5][3]]);
    if (i === 5) P.sh = X.rk(S, 0.12 * pulseK(t) + 0.1 * sm5((t - Q.PULSE[0]) / 2), 2.6);
    if (i === 6) P.sh = X.hk(S, t, Q.FLARE, 1.2, 1.6, 'f', [FF[6][2], 0, FF[6][3]]) + X.hk(S, t, Q.DOME, 1.0, 0.8, 'e', [0, 30, 0]) + X.rk(S, 0.18 * sm5((t - Q.FLARE) / 0.2), 2.4);   /* lite risting: kameraet står i det store øyeblikket (prinsipp 6), og en lys søyle som rister, blir blink i feltene rundt den */
    if (i === 7) { P.sh = X.hk(S, t, Q.CRASH, 0.9, 0.9, 'e', [-9, 0, 20]) + X.hk(S, t, Q.ROAR + 0.05, 1.8, 1.6, 'b', S.mth) + X.rk(S, 0.25 * (1 - sm5((t - Q.BACK) / 1.5)), 2.2); X.mouth(S, S.f, Q.ROAR, t); P.spd *= 0.14; P.spc = '#e8f0ff'; }
    if (W.HOOK) W.HOOK(S); }]);

  /* ---------- Lydene: lydsengen (verdens lyder: regnet, dampen, turbinen, stegene, utbruddet, sub under brølet) ligger i pakken (work/raids3d/reshiram/lyd/bed.py) og følger
     filmens klokke. Uten den går plassholderne (CUES) av pakkens egne lyder. Tekstlinja har korte blipp i appens knappetone. ---------- */
  const BED = 'sfx/natur/reshiram_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  const LINE = 'Where it waits, the rain never lands.', CPS = 22, LT0 = 1.3, LOUT = 4.5;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.rstekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 880 : 784, i / CPS, 0.042, 0.07, 'square'); } } return []; };
  X.snd.rstenn = () => { pks('Overheat', 0.5, { rate: 0.7, len: 3, fade: 2 }); if (hasT()) tone(40, 0, 1.6, 0.2, 'sine', 26); return [120, 40, 80]; };
  X.snd.rssteg = k => { pks('Stomp', 0.3 + 0.08 * (k || 0), { rate: 0.5, len: 1.4, fade: 0.9 }); if (hasT()) tone(44, 0, 0.9, 0.12 + 0.03 * (k || 0), 'sine', 30); return [40 + 20 * (k || 0)]; };
  X.snd.rslad = () => { pks('Dragon Dance', 0.3, { rate: 0.6, len: 3, fade: 0.4 }); return [20, 20, 20]; };
  X.snd.rsild = () => { pks('Blue Flare', 0.7, { rate: 0.8, len: 4, fade: 2.5 }); pks('Eruption', 0.4, { rate: 0.6, len: 3, fade: 2 }); if (hasT()) tone(34, 0, 2.6, 0.26, 'sine', 22); return [220, 40, 180]; };
  X.snd.rskuppel = () => { pks('Rock Slide', 0.5, { rate: 0.6, len: 3, fade: 2 }); return [90, 30, 90]; };
  X.sfx.push('Overheat', 'Stomp', 'Dragon Dance', 'Blue Flare', 'Eruption', 'Rock Slide');
  const CUES = [[Q.IGN, 'rstenn'], [Q.STEP[0], 'rssteg', 0], [Q.STEP[1], 'rssteg', 1], [Q.STEP[2], 'rssteg', 2], [Q.STEP[3], 'rssteg', 2], [Q.PULSE[0], 'rslad'], [Q.FLARE, 'rsild'], [Q.DOME, 'rskuppel'], [Q.ROAR, 'cry']];
  const ENV = { rim: '#dfe8ff', glow: '#000000', fog: '#030407', glowH: 1, ink: '#080b14' };
  const stand2 = (hw, psi, w) => { const c = cos(psi), s = sin(psi), hx = 1.13 * SC * (w || 1.1), ft = sd => ({ p: [hw[0] + sd * hx * c + 0.25 * s, hw[1] || 0, hw[2] - sd * hx * s + 0.25 * c], yw: psi }); return [ft(1), ft(-1)]; };
  const mkFig = (K, T, S) => { const gl = K.model('reshiram'); if (!gl) throw new Error('reshiram.glb mangler i pakken'); const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); S.KL = figPatch(T, f); };
  G3D.def('c3:643', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'N.s Dragon', auto: Q.AUTO, next: { fade: 0.6, gap: 0.4, at: 0.2, hit: 2.4 }, get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, models: ['reshiram'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D() }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const W = dbg(), U = K.U(), f = S.f, KL = S.KL, lys = /lys/.test(alt());
      if (W.RSP) { const kp = W.RSP, po = Object.assign(blend(kp.W || { stand: 1 }), kp.o || {}), hw = kp.hw || [0, 0, 0], psi = kp.psi || 0; setBody(S, po, hw, psi, kp.F || stand2(hw, psi, kp.fw), kp.e); }
      else setRs(S, t);
      S.tp = tailPt(S); stage(S, t, 0);
      const I = S.I, CI = S.CI, F3 = S.LU.uFire.value, b = t - Q.FLARE, n = pulseN(t);
      KL.uPl.value.set(F3.x, F3.y, F3.z, I * 1.25); KL.uPlC.value.copy(S.LU.uFireC.value); KL.uPl2.value.set(S.LU.uCol.value.x, S.LU.uCol.value.z, S.LU.uCol.value.y, CI * 0.9); KL.uSkL.value.set(S.LU.uSkyL.value.x * 2.4, S.LU.uSkyL.value.y, 0, 0); KL.uUp.value.set(t < Q.DOME ? 0 : t < Q.WHITE ? 1.3 * sm5((t - Q.DOME) / 0.3) : 1.5 + 0.5 * Math.exp(-max(0, t - Q.ROAR) / 0.8) * stp(t, Q.ROAR), 0.075, 0, t < Q.IGN ? 0 : b < 0 ? 0.42 * min(1, I / 0.62) : t < Q.BACK ? 0.95 : 0.85);   /* nedenfra fra ilden på gulvet, og kanten bakfra fra strålen og søylen: det er hans egen ild som viser at han er hvit */
      /* turbinen: gløden som puster · tent · åtte bånd, ett for hver puls · hvit i ilden */
      KL.uTb.value.set(t < Q.IGN ? 0 : b >= 0 ? 1 : max(0.14, n / 8), 1, t < Q.HOLE ? 0.62 + 0.2 * breath(t) : t < Q.IGN ? mix(0.7, 0.16, sm5((t - Q.HOLE) / 0.5)) : 0.95, 0);
      f.set('uMul', [0.9, 0.92, 0.97]); f.set('uKf', nrm([0.1, 0.9, -0.3]));
      /* øynene: lukket mens han våker, og de åpnes på slaget */
      { const a = t - Q.EYES + 0.1; S.eyeK = a < 0 ? 0 : min(1, a / 0.25); f.eye(0, a < 0 ? 0.5 : a < 0.07 ? 0.25 : 0, 0.25 + 0.7 * S.eyeK); }
      S.rw = t >= Q.ROAR - 0.03 ? c01((t - Q.ROAR + 0.03) / 0.12) * (1 - sm5((t - Q.ROAR - 2.2) / 0.7)) : 0; S.mth = headPt(S, 0, 0.3, 1.1); S.eyeP = [headPt(S, 0.3, 0.62, 0.62), headPt(S, -0.3, 0.62, 0.62)];
      if (lys) { U.uShC.value.setRGB(0.42, 0.45, 0.52); U.uKeyC.value.setRGB(0.95, 0.96, 1.0); U.uKey.value.set(0.5, 0.75, 0.45).normalize(); U.uFog.value.set(300, 900, 0.3); KL.uPl.value.w = 0; KL.uPl2.value.w = 0; KL.uUp.value.x = 0; S.rain.visible = false; for (const m of S.steam) m.visible = false; }
      { const bare = lys && !!W.RSP; S.stone.visible = !bare; S.ceil.visible = !bare; if (bare) S.dome.visible = false; for (const m of S.bnM) m.visible = !bare; } },
    shots: SHOTS });

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const SKIN = { bg: '#080b12', top: '#e8f0ff', bot: '#3a4a7a', cap: '#c4d4ff', grad: ['#ffffff', '#dfe8ff', '#94b1ff'], lv: '#eef3ff', ink: [8, 10, 18] };
  const EXPO = 1.0;   /* lyset måles mot referansene (lys_film.py): natta skal ligge under rundt 12 % snittlys i median */
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#dce4f6'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const REG = { spid: 643, skin: SKIN, get cues() { return (iPakken(BED) ? [[Q.ROAR, 'cry']] : CUES).concat([[LT0, 'rstekst']]); }, roar: () => Q.ROAR,
    look(S, t, P, q) { const lys = /lys/.test(alt()), d = t - Q.DOME, w = t - Q.WHITE; P.bloom = 0.32; P.bloomT = 0.62; P.vig = lys ? 0 : (q.vig == null ? 0.5 : q.vig) * 0.7; P.vigc = '#010205'; P.grain = 0.03;
      /* veien til hvitt: fargene mister metningen i et sekund, rent hvitt står i tre bilder, og så trer salen fram igjen */
      const wk = lys ? 0 : w < 0 ? sm5((t - Q.DOME - 0.15) / (Q.WHITE - Q.DOME - 0.15)) : 1 - sm5((w - 0.1) / (Q.BACK - Q.WHITE - 0.1));
      P.grade = { tint: '#eef2ff', sat: mix(0.96, 0.12, wk), con: 1.0, lift: '#020306', exp: lys ? 1 : EXPO * (1 + 0.5 * wk) };
      if (!lys && d > 0) { const fl = w < -0.7 ? 0 : w < 0 ? Math.pow(1 + w / 0.7, 2.2) : w < 0.1 ? 1 : 1 - sm5((w - 0.1) / 0.45); if (fl > 0.004) { P.fl = max(P.fl || 0, fl); P.fc = '#ffffff'; } }
      if (!lys && t > Q.IGN) { P.heat = 0.22 + 0.25 * sm5((t - Q.PULSE[0]) / 2) + 0.2 * sm5((t - Q.FLARE) / 0.5); P.heatY = 250; P.heatUp = 110; P.heatDn = 60; } },
    over: (x, t, o) => { if (/lys/.test(alt())) return; lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Reshiram', skin: SKIN })); },
    fx(S, t, P, q) { const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 50) * RAD / 2); if (/lys/.test(alt())) return;
      /* øynene: to små, blå punkter som sitter i hodet, med en liten, tett glød */
      if (S.eyeP && S.eyeK > 0.01) for (const e of S.eyeP) { const p = K.proj(e[0], e[1], e[2]); if (p.z >= 1) continue; const d = max(1, Math.hypot(cp.x - e[0], cp.y - e[1], cp.z - e[2])), px = 384 * zf / d, k = S.eyeK; C.blob(p.x, p.y, min(9, max(2.2, 0.5 * px)), '#7fb6ff', 0.3 * k, 1); }
      if (S.tp) { const m = t < Q.IGN ? S.tp.m : S.tp.p, p = K.proj(m[0], m[1], m[2]), d = max(1, Math.hypot(cp.x - m[0], cp.y - m[1], cp.z - m[2])), px = 384 * zf / d; if (p.z < 1) { if (t < Q.IGN) C.blob(p.x, p.y, min(70, max(8, 4.5 * px)), '#ff7a30', 0.16 * (S.I / 0.12), 1); else if (S.I > 0.05 && S.CI < 0.2) C.blob(p.x, p.y, min(40, max(5, 2.2 * px)), '#cfdcff', 0.22 * min(1.3, S.I), 1); } }
      /* brølet i det vide bildet: de minste ringene og linsebulen klemmer hodet sammen (lærdom fra c3/384.js) */
      if (P.bulge && t >= Q.ROAR) P.bulge.a = 0; if (P.shock && t >= Q.ROAR) { P.shock = P.shock.filter(e => e.r >= 60); for (const e of P.shock) e.a *= 0.35; } } };   /* ringene dempet: tre i sekundet over den lyse kroppen og flammene ble blink i feltet ved føttene */
  X.reg('c3:643', REG);

  /* ---------- Arenaen i kampen ('c3:643a'): salen slik filmen sluttet. Kuppelen er borte, og over den bakre delen av salen står natta åpen med den glødende kanten av uværet.
     Gulvet er tørt og gløder i fugene, og hvit ild brenner lavt rundt ham (ikke rett bak bildet av ham, og ikke mellom dere). Han er Gen 5-bildet lyst av stedet: nedenfra
     og bakfra av ilden, med forsiden i skygge, som filmen slutter. Når stedet slår til (Turboblaze), flammer gulvet opp. I raseriet brer ilden seg, og himmelen gløder sterkere. ---------- */
  const AHOME = [HOME[0], 0, HOME[1]], ACAM = [-4.5, 2.4, 44, 1.5, 6.5, 6, 64], TA = Q.LEN + 6, ATP = { p: [7.0, 10.5, 2.0], d: nrm([0.3, 0.75, -0.6]), m: [5.5, 8, 4] };
  if (typeof ARENA !== 'undefined') ARENA.def(643, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#03040a'); gr.addColorStop(0.5, '#0a0c16'); gr.addColorStop(0.8, '#3a2014'); gr.addColorStop(1, '#0a0c14'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1c26'); gf.addColorStop(1, '#0c0d14'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Heat Wave']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(643, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T, dum: new T.Object3D() }; place(T, S); S.tp = ATP; return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.4), LU = S.LU;
      S.tp = ATP; stage(S, TA, 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); K.face(S.dum); S.FF.uRt.value.set(1, 0, 0).applyQuaternion(S.dum.quaternion);
      for (const m of S.steam) m.visible = m === S.stAfter; S.emb.visible = false; S.emb2.visible = false; S.jet.visible = false; S.pil.visible = false; S.ring.visible = false; S.debris.visible = false; S.rain.visible = false;
      LU.uFire.value.w = 0.6 + 0.1 * pu + 0.3 * rg + 0.9 * zap; LU.uHot.value.w = 0.55 + 0.1 * pu + 0.45 * rg + 0.9 * zap; LU.uCol.value.w = 0;
      S.ffl.visible = true; S.FF.uFf.value.set(99, 0.72 + 0.2 * rg + 0.2 * zap, 0, 1 + 0.5 * rg + 0.7 * zap); S.bfl.visible = true; S.BF.uFf.value.set(99, 0.8 + 0.15 * rg, 1, 0.8 + 0.3 * rg + 0.3 * zap); S.emb3.visible = true; S.emb3.material.uniforms.uA.value = 0.6 + 0.4 * rg;
      S.SKY.uSk.value.set(0.03 + 0.08 * zap + 0.04 * rg, 1.5, 0.32 + 0.1 * pu + 0.4 * rg + 0.4 * zap, 1 + 0.4 * rg); S.CE.uCe.value.set(22, 5, 0.25 + 0.3 * rg, 0); S.zap = zap; S.rg = rg; S.pu = pu; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0, pu = S3.pu || 0;
      C.lightSet({ amb: C.blend('#586080', '#66667e', rg), sat: 0.95, lift: '#03040a', lights: [{ col: '#e6ecff', a: 0.16 + 0.24 * zap + 0.08 * rg, h: 0.45 }, { col: '#ffb070', a: 0.05 + 0.05 * pu + 0.1 * rg, h: 0.3 }], rim: [{ col: '#e8eeff', dx: 0.5, dy: 0.7, a: 0.6 + 0.3 * zap }, { col: '#ffc08a', dx: -0.4, dy: -0.8, a: 0.3 + 0.25 * rg }],
        me: { amb: '#6a7290', sat: 0.96, lights: [{ col: '#e6ecff', a: 0.14 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#e8eeff', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#020308', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#03040a', sy: 0.2 });
      P.bloom = 0.3 + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.32 + 0.1 * rg; P.vigc = '#010205'; P.grain = 0.03; P.grade = { tint: '#eef2ff', sat: 0.96, con: 1.0, lift: '#020306', exp: EXPO }; P.heat = 0.2 + 0.25 * rg + 0.4 * zap; P.heatY = 250; P.heatUp = 110; P.heatDn = 60; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
