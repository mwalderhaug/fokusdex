'use strict';
/* Fokusdex – Dialga i 3D (steg 4.7, Fable 8.12). Hentes av G3C.load(483), etter c3/sp.js (Spear Pillar, delt med Palkia: G3C.DEPS).
   'c3:483'  introen «Sekundet», på introlåta (Lake Caverns) fra 0:00. Låtas første 16,75 s er ett slag i sekundet, og det er VERDENS KLOKKE: snøen henger stille i lufta
             og rykker ett hakk for hvert slag, som en sekundviser. Han står på alteret og har stått der lenge, utenfor tiden: bare han puster jevnt, og diamanten i
             brystet er det ene lyset. Vi ser ham i biter (langt borte, foten, brystet, hodet), øyet åpnes på et slag, og når bandet kommer inn (16,75), løfter han hodet
             og slipper tiden: uværet som har stått stille, går løs. Han setter foten ned (20,75), lader i trinn fra halen til diamanten (24,75 · 26,75 · 28,75) mens
             verden mørkner og tiden går tregere, og Roar of Time (32,75) blåser snø, stein og lys ut fra ham. Midt i svaret stopper tiden (34,45): steinene, snøveggen
             og lyset blir hengende, og bare han beveger seg. Verden rykker ett hakk på de tunge slagene (36,75 og 40,75, navnet).
   'c3:483a' arenaen i kampen: det frosne brølet. Alteret i mørket med steinene hengende i lufta, og verden rykker ett hakk fram og tilbake hvert sekund.
   1 enhet = 1 m. Han står i origo på alteret (y = 0) og ser mot +z (skipet). Han er 13,6 m høy her (modellens egne mål).
   VERDENS KLOKKE W(t) (og snøens WS(t)) er rene funksjoner av filmens tid: rykk på slagene, jevn fart når tiden går, og stopp. Alt vær og alt som kastes, går på den.
   Det som er bygget og det som er åpent: work/raids3d/dialga/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, SP = X.sp, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, bn = s => String(s || '').replace(/_\d+$/, ''), stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;

  /* ---------- Tidene (låtas klokke = filmens) ---------- */
  /* LEAD: bildet ligger 20 ms foran slaget i låta, så treffet står på bildet der lyden starter (30 bilder i sekundet: bildet 0,733 kommer før lyden 0,75), aldri etter */
  const LEAD = 0.02, Q = { T0: 0.75, FOT: 4.75, BRY: 8.75, HODE: 12.25, EYE: 12.75, GO: 16.75, STAMP: 20.75, LAD: [24.75, 26.75, 28.75], DARK: 28.75, ROAR: 32.75, FRZ: 34.45, TK: 36.75, NAME: 40.75 };
  for (const k in Q) Q[k] = Array.isArray(Q[k]) ? Q[k].map(v => v - LEAD) : Q[k] - LEAD; Q.LEN = Q.NAME + 1.6;

  /* ---------- Verdens klokke ---------- */
  const TKA = Array.from({ length: 16 }, (_, i) => 0.75 + i - LEAD), ADV = 0.3, ADB = 0.07, LUR = 0.16, lur = u => { u = c01(u); return 1 - (1 - u) * (1 - u) * (1 - u); };   /* rykket: fort ut og mykt på plass, som en sekundviser */
  const rateW = t => t < Q.GO ? 0 : t < Q.DARK ? 1 + 1.4 * Math.exp(-(t - Q.GO) / 0.8) : t < Q.ROAR ? mix(1, 0.06, sm5((t - Q.DARK) / 3.5)) : t < Q.FRZ ? 1 - sm5((t - Q.FRZ + 0.45) / 0.45) : 0;
  const mkInt = fn => { const dt = 1 / 120, n = Math.ceil((Q.FRZ - Q.GO) / dt), a = new Float64Array(n + 1); for (let i = 0; i < n; i++) a[i + 1] = a[i] + dt * fn(Q.GO + (i + 0.5) * dt); return t => { const x = c01((t - Q.GO) / (n * dt)) * n, i = min(n - 1, floor(x)); return mix(a[i], a[i + 1], x - i); }; };
  const IW = mkInt(rateW), IS = mkInt(t => rateW(t) * (t < Q.ROAR ? 3.2 : 1.6));
  const tkA = t => { let s = 0; for (const k of TKA) { if (t < k) break; s += lur((t - k) / LUR); } return s; };
  /* etter stoppet: to hakk fram (36,75 og 40,75), og så står sekundet og slår fram og tilbake hvert fjerde sekund mens navnet venter */
  const tkB = t => { if (t < Q.TK) return 0; const n = floor((t - Q.TK) / 4); let s = 0; for (let i = 0; i <= n; i++) s += (i < 2 || i % 2 ? 1 : -1) * lur((t - Q.TK - 4 * i) / LUR); return s; };
  const W = t => ADV * tkA(t) + IW(t) + ADB * tkB(t), WS = t => ADV * tkA(t) + IS(t) + ADB * 3 * tkB(t), rateS = t => (WS(t + 0.012) - WS(t - 0.012)) / 0.024;
  const WGO = W(Q.GO), WST = W(Q.STAMP), WR = W(Q.ROAR), BA = t => max(0, W(t) - WR), AF = W(Q.FRZ) - WR, ringR = a => 34 * (1 - Math.exp(-a * 2.1)), GRAV = 7.5;   /* AF: brølets alder i verdens tid når tiden stopper (rundt 1,5 s) */
  /* slagene som klokkeverk (platene på ryggen klikker ett hakk): antall slag så langt, med et kort, hardt steg uten utsving */
  const clk = t => { let s = 0; for (const k of TKA) { if (t < k) break; s += c01((t - k) / 0.07); } if (t >= Q.TK) { const n = floor((t - Q.TK) / 4); for (let i = 0; i <= n; i++) s += c01((t - Q.TK - 4 * i) / 0.07); } return s; }, tri = x => 1 - abs((x % 2) - 1);

  /* ---------- Diamanten: det ene lyset. Den slår på låtas slag (sterkest hvert fjerde), blusser når tiden slipper, lader i trinn, trekker seg sammen før brølet og står etterpå. ---------- */
  const dia = t => { if (t < Q.T0) return 0.22;
    if (t < Q.GO) { const a = (t - Q.T0) % 4, b = (t - Q.T0) % 1; return 0.3 + 0.42 * Math.exp(-a / 1.2) + 0.1 * Math.exp(-b / 0.22); }
    if (t < Q.DARK) { let v = 0.55 + 0.95 * Math.exp(-(t - Q.GO) / 1.1) + 0.5 * hit(t, Q.STAMP, 0.9); for (let i = 0; i < 2; i++) if (t >= Q.LAD[i]) v += 0.2 + 0.4 * Math.exp(-(t - Q.LAD[i]) / 0.7); return v + 0.05 * sin(TAU * t / 3.1); }
    if (t < Q.ROAR) return mix(1.4 + 0.7 * Math.exp(-(t - Q.DARK) / 0.5), 2.8, sm5((t - Q.DARK) / 3.4));
    if (t < Q.FRZ) return 1.5 + 2.4 * Math.exp(-(t - Q.ROAR) / 0.5);
    return 1.5 + 0.35 * Math.exp(-((t - Q.TK + 400) % 4) / 0.9) * (t >= Q.TK ? 1 : 0); };
  const diaR = t => t < Q.DARK ? 9.5 : t < Q.ROAR ? mix(9.5, 3.6, sm5((t - Q.DARK) / 3.3)) : t < Q.FRZ ? mix(30, 20, sm5((t - Q.ROAR) / 1.6)) : 20;

  /* ---------- Riggen: alle navngitte noder under figuren, dreid om akser i FIGURENS ramme i hvile (X venstre, Y opp, Z fram), med IK i to ledd for beina.
     Modellen (3DS) har beina delt i ben og vanlige noder: LThigh (ben) → LLeg (node) → LLegSub → LFootSub, og LArm (ben) → LForeArm (node) → LForeArmSub → LHandSub.
     K.figure kjenner bare benene, så riggen skriver alle nodene selv (F.late). d = dreiningen i figurens ramme, båret videre av det som er dreid lenger inne. ---------- */
  const mkRig = (T, f) => { f.late = null; f.clear(); f.apply(); f.root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), M = new T.Matrix4(), N = {}, order = [], ID = new T.Quaternion(), tq = new T.Quaternion(), tv = new T.Vector3(), V3 = () => new T.Vector3();
    const wq = o => { const p = V3(), q = new T.Quaternion(), s = V3(); M.multiplyMatrices(inv, o.matrixWorld).decompose(p, q, s); return [p, q, s.x]; };
    f.root.traverse(o => { const n = bn(o.name); if (!n || o.isMesh || o === f.root || N[n]) return; let pa = o.parent; while (pa && pa !== f.root && !N[bn(pa.name)]) pa = pa.parent;
      const w = wq(o), pw = wq(o.parent); N[n] = { o, n, par: pa && pa !== f.root ? N[bn(pa.name)] : null, p: w[0], PR: pw[1], PRi: pw[1].clone().invert(), ps: pw[2], L: o.quaternion.clone(), lp: o.position.clone(), d: new T.Quaternion(), D: new T.Quaternion(), P: w[0].clone(), off: null }; order.push(N[n]); });
    const G = { N, order,
      reset() { for (const q of order) { q.d.identity(); q.off = null; } return G; },
      rot(n, ax, ang) { const q = N[n]; if (q && ang) q.d.multiply(tq.setFromAxisAngle(ax, ang)); return G; },
      move(n, x, y, z) { const q = N[n]; if (q) q.off = (q.off || V3()).add(tv.set(x, y, z)); return G; },
      solve() { for (const q of order) { const pa = q.par; if (pa) { q.D.copy(pa.D).multiply(q.d); q.P.copy(q.p).sub(pa.p).applyQuaternion(pa.D).add(pa.P); } else { q.D.copy(q.d); q.P.copy(q.p); } if (q.off) q.P.add(tv.copy(q.off).applyQuaternion(pa ? pa.D : ID)); } return G; },
      /* IK i to ledd: up → lo → end skal nå tgt (figurens ramme). pole = retningen kneet eller albuen peker. Foten holdes som i hvile (flat), dreid med er (valgfri). */
      ik(up, lo, end, tgt, pole, er) { const U = N[up], L = N[lo], E = N[end], Dp = U.par ? U.par.D : ID, a = U.P, u0 = V3().subVectors(L.p, U.p), l0 = V3().subVectors(E.p, L.p), Lu = u0.length(), Ll = l0.length();
        const v = V3().subVectors(tgt, a), dist = min(max(v.length(), abs(Lu - Ll) + 1e-3), Lu + Ll - 1e-3), dir = v.normalize(), x = (Lu * Lu - Ll * Ll + dist * dist) / (2 * dist), y = Math.sqrt(max(Lu * Lu - x * x, 0));
        const pp = V3().copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize(), e = V3().copy(dir).multiplyScalar(x).addScaledVector(pp, y);   /* albuen sett fra skulderen */
        const Du = new T.Quaternion().setFromUnitVectors(V3().copy(u0).normalize().applyQuaternion(Dp), V3().copy(e).normalize()).multiply(Dp);
        const Dl = new T.Quaternion().setFromUnitVectors(V3().copy(l0).normalize().applyQuaternion(Du), V3().copy(dir).multiplyScalar(dist).sub(e).normalize()).multiply(Du);
        U.d.copy(Dp).invert().multiply(Du); L.d.copy(Du).invert().multiply(Dl); E.d.copy(Dl).invert(); if (er) E.d.multiply(er); return G; },
      write() { for (const q of order) { q.o.quaternion.copy(q.PRi).multiply(q.d).multiply(q.PR).multiply(q.L); if (q.off) q.o.position.copy(tv.copy(q.off).applyQuaternion(q.PRi).multiplyScalar(1 / q.ps)).add(q.lp); else q.o.position.copy(q.lp); } },
      /* et punkt som henger på en node (gitt i figurens ramme i hvile), slik det står nå */
      at(n, p, out) { const q = N[n]; return (out || V3()).copy(p).sub(q.p).applyQuaternion(q.D).add(q.P); } };
    f.late = () => G.write(); return G; };

  /* ---------- Skuespillet: mål som trinn i tiden, og fjærer som lager bevegelsen (lange ramper, ingen brå vending). Hodet henger og hviler; øyet åpnes; han ser på
     oss; hodet løftes og tiden slipper; han ser ned på oss; foten løftes, holdes og settes ned; ladningen; oppspillet som holdes; brølet; og roen etterpå. ---------- */
  const headT = t => t < Q.EYE + 1.2 ? [0.4, 0] : t < Q.GO - 0.9 ? [0.2, 0.4] : t < Q.GO + 2.1 ? [-0.28, 0.08] : t < Q.STAMP + 1.5 ? [0.14, -0.16] : t < Q.DARK + 0.3 ? [0.03, 0] : t < Q.ROAR - 0.03 ? [-0.22, 0] : t < Q.FRZ + 1.2 ? [-0.05, 0] : [0.2, -0.26];
  const HSP = X.follow(headT, { f: 0.5, z: 0.95, t0: Q.EYE });
  const WSP = X.follow(t => stp(t, Q.DARK + 0.4, Q.ROAR - 0.03), { f: 0.42, z: 1, t0: Q.DARK }), RSP = X.follow(t => stp(t, Q.ROAR - 0.03, Q.FRZ + 1.0), { f: 2.6, z: 0.55, t0: Q.ROAR - 0.5 });
  const JSP = X.follow(t => t >= Q.ROAR - 0.03 ? (t < Q.FRZ + 0.5 ? 1 : 0.08) : 0, { f: 6, z: 0.75, t0: Q.ROAR - 0.5 });
  const LSP = X.follow(t => stp(t, Q.STAMP - 1.55, Q.STAMP - 0.12), { f: 1.25, z: 0.9, t0: Q.STAMP - 2 });
  const liftK = t => t < Q.STAMP - 0.12 ? LSP(t) : t < Q.STAMP ? LSP(Q.STAMP - 0.12) * (1 - ei(seg(t, Q.STAMP - 0.12, Q.STAMP))) : 0, stepZ = t => 0.9 * sm5((t - Q.STAMP + 1.45) / 1.3);
  const dipS = (t, d) => { const a = t - Q.STAMP - (d || 0); return a < 0 ? 0 : Math.exp(-4.2 * a) * sin(11 * a); }, dipR = (t, d) => { const a = t - Q.ROAR - (d || 0); return a < 0 ? 0 : Math.exp(-3.4 * a) * sin(9 * a); };
  const fanT = t => 0.15 * (io(seg(t, Q.LAD[0], Q.LAD[0] + 0.2)) + io(seg(t, Q.LAD[1], Q.LAD[1] + 0.2)) + io(seg(t, Q.LAD[2], Q.LAD[2] + 0.2))) * (1 - 0.5 * sm5((t - Q.FRZ - 1) / 2)) + 0.3 * WSP(t) + 0.2 * RSP(t);
  const TAIL = ['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5'];
  const tailD = t => [-0.1 * WSP(t) - 0.22 * RSP(t) + 0.16 * dipS(t, 0.1) + 0.2 * dipR(t, 0.1) - 0.05 * stp(t, Q.GO) * Math.exp(-max(0, t - Q.GO) / 3), 0.035 * sin(TAU * t / 9) + 0.1 * sm5((t - Q.GO) / 1.5) * sin(TAU * (t - Q.GO) / 6.5) * (t < Q.DARK ? 1 : Math.exp(-(t - Q.DARK) / 1.5)), 0];
  const TCH = X.chain({ bones: TAIL, drive: tailD, f: 0.8, fo: 0.82, z: 0.55, lim: 0.5, t0: 0 });
  /* målene i figurens ramme i hvile: føttene er trukket litt inn under kroppen (modellen står med beina rett ut til siden), så beina har noe å gå på */
  const FOOT = { LF: [3.3, 1.14, 3.75], RF: [-3.3, 1.14, 3.75], LH: [4.05, 1.44, -1.75], RH: [-4.05, 1.44, -1.75] }, DIA0 = [0, 4.56, 3.1], EYE0 = [0.68, 9.36, 5.8];
  const pose = (S, t) => { const rg = S.rg, T = S.T, AX = S.AX, b = sin(TAU * t / 5.6), h = HSP(t), wu = WSP(t), rr = RSP(t), lf = liftK(t), dS = dipS(t, 0), dR = dipR(t, 0), sz = stepZ(t), tl = TCH.at(t), td = tailD(t), fan = fanT(t), nt = tri(clk(t));
    rg.reset();
    /* kroppen: pusten, vekten bort fra foten som løftes, dukket i nedslaget, oppspillet (brystet opp og bak) og brølet (fram og ned) */
    rg.move('Waist', -0.34 * lf, 0.35 + 0.045 * b - 0.5 * dS - 0.05 * lf + 0.42 * wu - 0.62 * rr + 0.16 * dR, 0.28 * sz - 0.7 * wu + 1.25 * rr);
    rg.rot('Spine1', AX.X, -0.012 * b + 0.06 * dS - 0.1 * wu + 0.13 * rr - 0.04 * lf).rot('Spine1', AX.Z, 0.05 * lf).rot('Spine2', AX.X, -0.008 * b - 0.09 * wu + 0.09 * rr + 0.04 * dipS(t, 0.05));
    /* nakken og hodet: stigningen og giret fordelt på leddene; oppspillet legger nakken i en S, og brølet kaster hodet fram */
    const pit = h[0] + 0.02 * b + 0.16 * dipS(t, 0.09), yaw = h[1];
    rg.rot('Neck1', AX.Y, 0.25 * yaw).rot('Neck1', AX.X, 0.3 * pit - 0.24 * wu + 0.24 * rr).rot('Neck2', AX.Y, 0.25 * yaw).rot('Neck2', AX.X, 0.25 * pit - 0.04 * wu + 0.1 * rr)
      .rot('Neck3', AX.Y, 0.2 * yaw).rot('Neck3', AX.X, 0.2 * pit + 0.14 * wu - 0.1 * rr).rot('Head', AX.Y, 0.3 * yaw).rot('Head', AX.X, 0.25 * pit + 0.1 * wu - 0.34 * rr + 0.04 * dipR(t, 0.06));
    rg.rot('Jaw', AX.X, 0.62 * max(0, JSP(t)) + 0.012 * (1 + b));
    /* halen: fjærkjeden (det som henger etter), og ankeret */
    rg.rot('Tail1', AX.X, td[0] + tl[0][0]).rot('Tail1', AX.Y, td[1] + tl[0][1]); for (let i = 1; i < 5; i++) rg.rot(TAIL[i], AX.X, tl[i][0]).rot(TAIL[i], AX.Y, tl[i][1]);
    /* platene: vifta på ryggen åpner seg i trinn, og alle platene klikker ett hakk på hvert slag (klokkeverket) */
    const fq = fan + 0.045 * nt; rg.rot('Feeler2', AX.X, -0.05 * fan + 0.06 * dipS(t, 0.07) + 0.07 * dipR(t, 0.07) - 0.02 * nt);
    rg.rot('LFeelerB1', S.fanL, 0.5 * fq).rot('RFeelerB1', S.fanR, 0.5 * fq).rot('LFeelerC1', S.fanL, 0.8 * fq - 0.03 * nt).rot('RFeelerC1', S.fanR, 0.8 * fq - 0.03 * nt).rot('FeelerA1', AX.X, -0.2 * fan - 0.03 * nt);
    rg.rot('Feeler1', AX.X, 0.03 * nt - 0.1 * rr).rot('Feeler3', AX.X, -0.035 * nt - 0.12 * fan).rot('Feeler4', AX.X, 0.035 * nt - 0.12 * fan).rot('Feeler5', AX.X, -0.035 * nt - 0.12 * fan);
    rg.solve();
    /* beina: føttene står (IK). Venstre forfot løftes, holdes og settes ned ett skritt fram. */
    const P = S.pl, tg = S.tg; tg.set(FOOT.LF[0], FOOT.LF[1] + 2.5 * lf, FOOT.LF[2] + sz + 0.5 * lf); S.erq.setFromAxisAngle(AX.X, 0.55 * lf);
    rg.ik('LArm', 'LForeArm', 'LHandSub', tg, P.LF, S.erq).ik('RArm', 'RForeArm', 'RHandSub', tg.set(FOOT.RF[0], FOOT.RF[1], FOOT.RF[2]), P.RF)
      .ik('LThigh', 'LLeg', 'LFootSub', tg.set(FOOT.LH[0], FOOT.LH[1], FOOT.LH[2]), P.LH).ik('RThigh', 'RLeg', 'RFootSub', tg.set(FOOT.RH[0], FOOT.RH[1], FOOT.RH[2]), P.RH);
    rg.solve(); rg.at('Spine2', S.d0, S.dia); rg.at('Head', S.e0, S.eyeP); S.headP.copy(rg.N.Head.P); S.footP.copy(rg.N.LHandSub.P); };

  /* ---------- Stedet: Spear Pillar (c3/sp.js) med Dialgas lag oppå: natt og uvær, snø som går på verdens klokke, og det som brølet kaster ---------- */
  const LINE = (r, g, b) => g > 0.6 && b > 0.7 && g - r > 0.12 ? c01((g - 0.55) / 0.22) : 0, DIAM = (r, g, b) => b > 0.5 && b - r > 0.26 ? c01((b - r - 0.2) / 0.3) : 0;
  const ENV = { rim: '#8fb8f0', glow: '#000000', fog: '#151c29', glowH: 1, y: 0, ink: '#03050a' }, DC = '#3f93ff', WIND = [3.1, 0, 1.25], BC = [0, 3.2, 1.2];   /* BC: brølets sentrum */
  const RV = `varying vec2 vUv; varying vec3 vW; uniform float uA, uSd;
void main(){ vUv = uv; vec3 p = position; float th = uv.x * 6.2832, n = sin(th * 3. + uSd * 7.) * .5 + sin(th * 7. + uSd * 3. + uA * .8) * .3 + sin(th * 13. + uA * 1.7 + uSd) * .2;
  p.xz *= 1. + .04 * n; p.y *= 1. + .35 * sin(th * 5. + uSd * 11.) + .2 * sin(th * 11. + uSd * 5.); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const RF = `varying vec2 vUv; varying vec3 vW; uniform float uA, uK, uSd, uGl; uniform vec3 uC, uL;
${K.GLSL.COMMON}
void main(){ float n = fbm(vec2(vUv.x * 30. + uSd * 9., vUv.y * 2.6 - uA * 1.3)), n2 = fbm(vec2(vUv.x * 67. + 4. + uSd, vUv.y * 6. - uA * 2.2));
  float body = smoothstep(.2, .62, n * .62 + n2 * .38 + (1. - vUv.y) * .6 - .28), top = 1. - smoothstep(.45, 1., vUv.y + (n - .5) * .6), a = body * top * smoothstep(0., .04, vUv.y) * uK;
  vec3 col = mix(uC * .22, uC, smoothstep(.3, .8, n2)) + uL * uGl * (1. - vUv.y) * (1. - vUv.y) * (.35 + .65 * n);
  a *= 1. - .3 * fogK(vW); gl_FragColor = vec4(col * a, a); }`;
  const place = (T, S) => { const P = S.P = SP.place(T, { snow: 0.46, dia: DC }); S.scene.add(P.group); S.sky = SP.sky(T, { uW: P.u.uW, zen: '#0c111b', hor: '#4a5b78', cl: '#1a2130', mt: '#0b0e15' }); S.scene.add(S.sky);
    S.snow = SP.snow(T, { n: 6000, u: P.u, uW: K.uv(0), size: 0.125 }); S.snow.u.uAmb.value.setRGB(0.6, 0.66, 0.78); S.scene.add(S.snow); S.snow.u.uWind.value.set(WIND[0], WIND[1], WIND[2]);
    S.drift = SP.snow(T, { n: 1500, u: P.u, uW: S.snow.u.uW, box: [90, 1.7, 90], size: 0.1, lit: 0.6 }); S.scene.add(S.drift); S.drift.u.uWind.value.set(WIND[0] * 2.3, 0, WIND[2] * 2.3); S.drift.u.uFall.value = 0.03; S.drift.u.uA.value = 0.8; S.drift.u.uAmb.value.setRGB(0.42, 0.48, 0.6);
    /* partiklene på verdens klokke (K.pts med egen tid): snøen som blåser av ryggen og søyletoppene når tiden slipper, støvet i stampet, og spruten i brølet */
    S.uWp = K.uv(0); const wp = m => { m.material.uniforms.uTime = S.uWp; m.frustumCulled = false; m.renderOrder = 5; S.scene.add(m); return m; }, wn = [WIND[0], 0.3, WIND[2]], SNC = ['#8796b0', '#5d6c86', '#3a465a'];
    /* vindkastet idet tiden slipper: en bølge av snø som har ligget stille, ruller over alteret mot oss */
    S.gust = wp(K.pts(360, i => { const k = 13 + 10 * rnd(i, 3); return { p: [(rnd(i, 1) - 0.5) * 44, 0.2 + 2.6 * rnd(i, 2) * rnd(i, 9), -19 + 14 * rnd(i, 4)], v: [WIND[0] * 1.4 + (rnd(i, 5) - 0.5) * 3, 0.3 + 1.5 * rnd(i, 6), k], b: 0.5 * rnd(i, 7), l: 1.7 + 1.1 * rnd(i, 8), z: 1.4 + 2.4 * rnd(i, 10) }; },
      { t0: WGO, g: 0.3, drag: 0.5, px: 250, c: SNC, fade: 0.35, a: 0.14, sway: 0.4, near: 2, sz0: 0.6, sz1: 2.2 }));
    S.plume = wp(K.pts(420, i => { const top = i >= 280, c = top ? P.cols[i % P.cols.length] : null, p = top ? [c.x + (rnd(i, 1) - 0.5) * 2, c.top + 0.4, c.z + (rnd(i, 2) - 0.5) * 2] : [(rnd(i, 1) - 0.5) * 7, 6 + 6 * rnd(i, 2), -4.5 + 6 * rnd(i, 3)], k = 1.6 + 2.6 * rnd(i, 4);
      return { p, v: [wn[0] * k + (rnd(i, 5) - 0.5) * 2, 0.4 + 1.6 * rnd(i, 6), wn[2] * k + (rnd(i, 7) - 0.5) * 2], b: (top ? 1.6 : 0.8) * rnd(i, 8) * rnd(i, 8), l: 1.7 + 1.6 * rnd(i, 9), z: 1.1 + 1.6 * rnd(i, 10) }; }, { t0: WGO, g: 0.5, drag: 0.6, px: 250, c: SNC, fade: 0.2, a: 0.13, sway: 0.35, sz0: 0.5, sz1: 2.4 }));
    S.dust = wp(K.pts(420, i => { const a = rnd(i, 1) * TAU, r = 0.5 + 1.8 * rnd(i, 2), k = 4 + 13 * rnd(i, 3) * rnd(i, 3); return { p: [FOOT.LF[0] + cos(a) * r, 0.25, FOOT.LF[2] + 0.9 + sin(a) * r], v: [cos(a) * k, 0.8 + 5.5 * rnd(i, 4) * rnd(i, 5), sin(a) * k], b: 0.06 * rnd(i, 6), l: 1.8 + 2.4 * rnd(i, 7), z: 1.0 + 2.2 * rnd(i, 8) }; },
      { t0: WST, g: 2.0, drag: 1.2, px: 260, c: ['#8493ad', '#566379', '#333d4f'], fade: 0.3, a: 0.3, sway: 0.2, floor: -3.3, sz0: 0.45, sz1: 2.4 }));
    S.spray = wp(K.pts(900, i => { const a = rnd(i, 1) * TAU, r = 3 + 7 * rnd(i, 2), k = 8 + 22 * rnd(i, 3); return { p: [BC[0] + cos(a) * r, (rnd(i, 9) < 0.5 ? 0.3 : 2 + 8 * rnd(i, 10)), BC[2] + sin(a) * r], v: [cos(a) * k, 2 + 14 * rnd(i, 4) * rnd(i, 5), sin(a) * k], b: 0.12 * rnd(i, 6), l: 2.6 + 1.2 * rnd(i, 7), z: 0.1 + 0.3 * rnd(i, 8) * rnd(i, 11) }; },
      { t0: WR, g: 5.5, drag: 0.9, px: 250, c: ['#eaf4ff', '#8fc0ff', '#3f74d8'], fade: 0.85, a: 0.6, add: 1, near: 2.5, floor: -3.2, sz0: 1, sz1: 0.8 }));
    /* snøveggen brølet skyver foran seg: to bånd rundt ham (ett lag gjennomsiktig hver, ikke hundrevis av flak) */
    S.ring = [0, 1].map(i => { const g = new T.CylinderGeometry(1, 1, 1, 96, 6, true); g.translate(0, 0.5, 0); const m = new T.Mesh(g, K.shader(RV, RF, { uA: K.uv(0), uK: K.uv(0), uSd: K.uv(i * 0.37 + 0.2), uGl: K.uv(1), uC: K.uv(K.u3(i ? '#3c4a62' : '#5f7396')), uL: K.uv(K.u3('#2f7fe6')) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })));
      m.frustumCulled = false; m.renderOrder = 6 + i; m.visible = false; S.scene.add(m); return m; });
    /* steinene: biter av gulvet og søylene som kastes, og toppene på de knekte søylene nærmest. Banene er kast i verdens tid, så de blir hengende når tiden stopper. */
    const NC = 180, HERO = [[-8.07, 3.7, 8.55, 0.6], [-3.03, 5.94, 11.15, 0.8], [-5.34, 2.13, 12.58, 0.45], [-6.18, 8.58, 5.43, 1.0], [-6.46, 7.67, 8.93, 0.5], [-8.64, 4.25, 10.24, 0.3], [5, 2.6, 16, 0.7], [9.4, 5.2, 14, 0.9], [2.4, 10.5, 10, 0.9], [11, 8.5, 8, 1.2], [-11, 6.4, 13, 0.9], [9.5, 7.5, 12, 0.7], [-2.5, 12.5, 6, 1.0], [12.5, 3.4, 18, 0.7], [-12, 9.5, 2, 1.3]];
    /* steinbitene: en kantete klump (flate sider), strukket ulikt for hver bit */
    const rock = new T.IcosahedronGeometry(0.62, 0); { const p = rock.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.round(x * 9) * 3 + Math.round(y * 9) * 7 + Math.round(z * 9) * 13, k = 0.72 + 0.56 * rnd(h, 5); p.setXYZ(i, x * k, y * k * 0.8, z * k); } rock.computeVertexNormals(); }
    S.chips = new T.InstancedMesh(rock, P.mat.block, NC); S.chips.frustumCulled = false; S.scene.add(S.chips);
    S.CH = Array.from({ length: NC }, (_, i) => { if (i < HERO.length) { const h = HERO[i], dx = h[0] - BC[0], dz = h[2] - BC[2], dl = Math.hypot(dx, dz) || 1, p = [BC[0] + dx / dl * 4, -0.1, BC[2] + dz / dl * 4], s = h[3];   /* de nærmeste: plassen når tiden stopper er bestemt, og kastet regnes ut fra den */
        return { p, v: [(h[0] - p[0]) / AF, (h[1] - p[1]) / AF + 0.5 * GRAV * AF, (h[2] - p[2]) / AF], w: [1.6 * (rnd(i, 58) - 0.5), 1.6 * (rnd(i, 59) - 0.5), 1.6 * (rnd(i, 60) - 0.5)], s: [s * (0.8 + 0.5 * rnd(i, 61)), s * (0.45 + 0.3 * rnd(i, 62)), s * (0.8 + 0.5 * rnd(i, 63))], fl: -9, dl: 0 }; }
      const a = rnd(i, 51) * TAU, r = 3.5 + 9 * rnd(i, 52), col = i % 5 === 0 ? P.cols[[1, 2, 4, 5][i % 4]] : null, p = col ? [col.x, col.top - 1 - 3 * rnd(i, 53), col.z] : [BC[0] + cos(a) * r, -0.1, BC[2] + sin(a) * r * 0.8], dx = p[0] - BC[0], dz = p[2] - BC[2], dl = Math.hypot(dx, dz) || 1, k = 5 + 9 * rnd(i, 54), s = 0.3 + 1.1 * rnd(i, 55) * rnd(i, 56);
      return { p, v: [dx / dl * k, (col ? 3 : 7) + 9 * rnd(i, 57), dz / dl * k], w: [3 * (rnd(i, 58) - 0.5), 3 * (rnd(i, 59) - 0.5), 3 * (rnd(i, 60) - 0.5)], s: [s * (0.7 + 0.8 * rnd(i, 61)), s * (0.4 + 0.5 * rnd(i, 62)), s * (0.7 + 0.8 * rnd(i, 63))], fl: p[2] < SP.PZ1 + 1 && abs(p[0]) < SP.PX ? 0 : SP.NAVE, dl: 0.04 * (i % 7) }; });
    S.BRK = [1, 2, 4, 5].map((ci, j) => { const c = P.cols[ci], dx = c.x - BC[0], dz = c.z - BC[2], dl = Math.hypot(dx, dz) || 1, di = c.d[c.n - 1], q = P.DL[di], k = 3.2 + 1.6 * rnd(j, 71);
      return { di, ti: c.t, p: q.p.slice(), r: q.r.slice(), tp: P.TL[c.t].p.slice(), tr: P.TL[c.t].r.slice(), v: [dx / dl * k, 4.5 + 1.5 * rnd(j, 72), dz / dl * k], w: [0.5 * (rnd(j, 73) - 0.5), 0.2, 0.6 * (rnd(j, 74) - 0.5) + 0.35 * Math.sign(dx)] }; });
    S.M4 = new T.Matrix4(); S.Qt = new T.Quaternion(); S.Eu = new T.Euler(); S.v1 = new T.Vector3(); S.v2 = new T.Vector3(); S.wa = -1; };
  /* det som er kastet, på alderen a i verdens tid (a ≤ 0: alt står som før) */
  const debris = (S, a) => { if (S.wa === a) return; S.wa = a; const P = S.P, M = S.M4, Qt = S.Qt, E = S.Eu, v1 = S.v1, v2 = S.v2;
    S.CH.forEach((c, i) => { const b = max(0, a - c.dl); let y = c.p[1] + c.v[1] * b - 0.5 * GRAV * b * b, bb = b; if (a > 0 && y < c.fl + c.s[1] * 0.5 && c.v[1] * 1 - GRAV * b < 0) { bb = (c.v[1] + Math.sqrt(max(0, c.v[1] * c.v[1] + 2 * GRAV * (c.p[1] - c.fl - c.s[1] * 0.5)))) / GRAV; y = c.fl + c.s[1] * 0.5; }
      const k = a > 0 ? 1 : 0; M.compose(v1.set(c.p[0] + c.v[0] * bb, y, c.p[2] + c.v[2] * bb), Qt.setFromEuler(E.set(c.w[0] * bb + i, c.w[1] * bb + i * 2.1, c.w[2] * bb)), v2.set(c.s[0] * k + 1e-6, c.s[1] * k + 1e-6, c.s[2] * k + 1e-6)); S.chips.setMatrixAt(i, M); }); S.chips.instanceMatrix.needsUpdate = true;
    for (const d of S.BRK) { const b = max(0, a - 0.05), dy = d.v[1] * b - 0.5 * GRAV * b * b, o = [d.v[0] * b, dy, d.v[2] * b], r = [d.r[0] + d.w[0] * b, d.r[1] + d.w[1] * b, d.r[2] + d.w[2] * b];
      P.drum(d.di, [d.p[0] + o[0], d.p[1] + o[1], d.p[2] + o[2]], r); const th = SP.DH * 0.5; P.top(d.ti, [d.tp[0] + o[0] * 1.25 - th * (sin(r[2]) - sin(d.r[2])), d.tp[1] + o[1] + 0.6 * b, d.tp[2] + o[2] * 1.25 + th * (sin(r[0]) - sin(d.r[0]))], [d.tr[0] + d.w[0] * b * 1.6, d.tr[1], d.tr[2] + d.w[2] * b * 1.6]); } };

  /* ---------- Verden for hvert bilde (filmen og arenaen): klokkene, lyset, snøen, det som er kastet ---------- */
  const world = (S, t, o) => { const U = K.U(), u = S.P.u, w = o.w, ws = o.ws, a = o.a, di = o.di, R = (a > 0 ? ringR(a) : 0) * (o.rk || 1);   /* rk: arenaen har snøveggen lenger ute, bak kameraet */
    u.uW.value = w; S.snow.u.uW.value = ws; S.uWp.value = w; u.uDia.value.set(S.dia.x, S.dia.y, S.dia.z + 0.6, di < 1.5 ? di : 1.5 + 0.3 * (di - 1.5)); u.uDiaR.value = o.dr;   /* steinen blir aldri hvit: over 1,5 vokser lyset på den sakte */
    u.uAmbC.value.setRGB(0.15 * o.amb, 0.185 * o.amb, 0.26 * o.amb); u.uKyC.value.setRGB(0.13 * o.amb, 0.17 * o.amb, 0.26 * o.amb); u.uJt.value.set(0, 1, o.jr || 0, o.jk || 0);
    U.uKey.value.set(-0.35, 0.5, -0.8).normalize(); U.uFog.value.set(34, 230, 0.92); U.uGlow.value = 0;
    S.sky.u.uSk.value.set(0.02, 0.9, o.sky == null ? 1 : o.sky, 0.1);
    const st = min(0.3, 0.07 * abs(o.rs)), fl = c01(abs(o.rs) / 3); S.snow.u.uStreak.value = st; S.snow.u.uSize.value = mix(0.17, 0.13, fl); S.drift.u.uA.value = 0.5 + 0.5 * fl;   /* snø som henger stille, er runde og tydelige fnugg; i fart er den smale striper */ S.drift.u.uStreak.value = st * 1.6; S.snow.u.uSuck.value = o.suck || 0; S.drift.u.uSuck.value = (o.suck || 0) * 0.6;
    S.snow.u.uBl.value.set(BC[0], BC[1], BC[2], R); S.drift.u.uBl.value.set(BC[0], BC[1], BC[2], R); S.snow.u.uA.value = (o.sa == null ? 1 : o.sa) * (1.25 + 0.35 * fl);
    debris(S, a);
    S.ring.forEach((m, i) => { m.visible = a > 0.02; if (!m.visible) return; const r = R + 1.2 + i * 2.6, hgt = (6 + 14 * sm5(a / 0.9)) * (i ? 0.72 : 1); m.position.set(BC[0], SP.NAVE - 0.3, BC[2]); m.scale.set(r, hgt, r);
      const q = m.material.uniforms; q.uA.value = a; q.uK.value = sm5(a / 0.12) * (i ? 0.85 : 1); q.uGl.value = o.rgl == null ? 1 : o.rgl; }); };
  /* figurens lys: en mørk kropp med smal kant; diamanten og årene er lyset. fr = hvor langt ladningen er kommet langs kroppen (z i figurens mål) */
  const figLook = (S, t, o) => { const U = K.U(), f = S.f, di = o.di, k = o.body == null ? 1 : o.body;
    U.uKeyC.value.setRGB((0.17 + 0.05 * di) * k, (0.22 + 0.07 * di) * k, (0.34 + 0.12 * di) * k); U.uShC.value.setRGB(0.04 * k, 0.052 * k, 0.085 * k); U.uRimK.value = o.rim == null ? 0.85 : o.rim;
    S.mD.uniforms.uCrack.value = 0.42 + 0.42 * di; S.mD.uniforms.uCrackC.value.setRGB(0.3 + 0.12 * min(di, 3), 0.62 + 0.1 * min(di, 3), 1);
    S.mL.uniforms.uCrack.value = o.line; S.mL.uniforms.uCrackC.value.setRGB(0.32, 0.7, 1); if (S.mL.uniforms.uFr) S.mL.uniforms.uFr.value.set(o.fr, 1.6, o.fb, o.fp);
    f.eye(0, o.eye === 2 ? 0 : o.eye === 1 ? 0.75 : 0.5, o.eye ? 0.75 + 0.5 * (o.ek || 0) : 0); f.set('uFlK', 0); };

  /* ---------- Introen ---------- */
  const mkFig = (S, K, T) => { const gl = K.model('dialga'); if (!gl) throw new Error('dialga.glb mangler i pakken');
    const f = K.figure(gl, { glow: [[/BodyA1/, LINE], [/BodyB1/, DIAM]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; S.rg = mkRig(T, f);
    const mL = S.mL = f.mats.mask_BodyA1 || f.mats.mask, mD = S.mD = f.mats.mask_BodyB1 || f.mats.mask; for (const m of [mL, mD]) { m.uniforms.uCrack = { value: 0 }; m.uniforms.uCrackC = { value: new T.Color(0.4, 0.75, 1) }; }
    /* ladningen vandrer langs kroppen: årene lyser bak fronten uFr.x (z i figurens mål), med et sterkere bånd i selve fronten */
    { const a = 'uniform sampler2D map;', b = 'gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack, uId / 255.); return; }', fs = mL.fragmentShader; if (fs.indexOf(a) >= 0 && fs.indexOf(b) >= 0) { mL.uniforms.uFr = { value: new T.Vector4(99, 1.6, 1, 0) };
      mL.fragmentShader = fs.replace(a, a + ' uniform vec4 uFr;').replace(b, 'float fk = uFr.z + (1. - uFr.z) * (1. - smoothstep(uFr.x - uFr.y, uFr.x, vO.z)) + uFr.w * exp(-pow((vO.z - uFr.x) / uFr.y, 2.)); gl_FragColor = vec4(uCrackC * (.7 + .5 * m) * uCrack * fk, uId / 255.); return; }'); mL.needsUpdate = true; } }
    const V = (x, y, z) => new T.Vector3(x, y, z), N = S.rg.N, dA = V(0, 0, 0).subVectors(N.FeelerA2.p, N.FeelerA1.p).normalize();
    S.AX = { X: V(1, 0, 0), Y: V(0, 1, 0), Z: V(0, 0, 1) }; S.fanL = V(0, 0, 0).crossVectors(dA, V(0, 0, 0).subVectors(N.LFeelerB2.p, N.LFeelerB1.p).normalize()).normalize(); S.fanR = V(0, 0, 0).crossVectors(dA, V(0, 0, 0).subVectors(N.RFeelerB2.p, N.RFeelerB1.p).normalize()).normalize();
    S.pl = { LF: V(0.5, 0.8, -0.35).normalize(), RF: V(-0.5, 0.8, -0.35).normalize(), LH: V(0.45, 0.85, 0.2).normalize(), RH: V(-0.45, 0.85, 0.2).normalize() };
    S.tg = V(0, 0, 0); S.erq = new T.Quaternion(); S.d0 = V(DIA0[0], DIA0[1], DIA0[2]); S.e0 = V(EYE0[0], EYE0[1], EYE0[2]); S.dia = V(0, 5, 3); S.eyeP = V(0, 9, 5); S.headP = V(0, 9, 5); S.footP = V(3, 1, 4);
    f.set('uKf', [0.35, 0.55, 0.76]); return f; };
  const setC = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(), U = K.U(); S.sky.position.copy(cp); S.snow.u.uCen.value.copy(cp);
    S.drift.u.uCen.value.set(cp.x, (cp.z < SP.PZ1 + 0.5 && abs(cp.x) < SP.PX ? 0 : SP.NAVE) + 0.85, cp.z); S.drift.u.uY0.value = S.drift.u.uCen.value.y - 0.9;
    const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], dl = Math.hypot(dx, dy, dz) || 1; U.uRim.value.set(dx / dl, dy / dl + 0.4, dz / dl).normalize(); };
  const lv = (c, t, sd, rig) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd });
  /* ladningen: fronten langs kroppen (fra halespissen, z = −11,5, til brystet og hodet) i tre trinn */
  const frontZ = t => t < Q.LAD[0] ? -13 : t < Q.LAD[1] ? mix(-13, -4.5, sm5((t - Q.LAD[0]) / 1.5)) : t < Q.LAD[2] ? mix(-4.5, 1.2, sm5((t - Q.LAD[1]) / 1.5)) : mix(1.2, 9, sm5((t - Q.LAD[2]) / 1.3));
  const SH = { nave: t => { const u = (t - Q.T0) / 4; return [2.4 - 0.5 * u, -1.45, 80 - 9 * u, 0, 7.2, 0, 27]; },
    foot: t => { const u = (t - Q.FOT) / 4; return [10.4 - 1.3 * u, 0.45, 10.0 + 0.5 * u, 3.2, 1.25, 4.0, 34]; },
    chest: t => { const e = sm5((t - Q.BRY) / 2.9); return [3.6 - 0.3 * e, 1.5 + 2.5 * e, 12.2 - 0.9 * e, 0.5, 2.0 + 2.6 * e, 3.4, 36]; },
    head: t => { const u = (t - Q.HODE) / 4.5; return [5.4 - 0.25 * u, 5.2, 13.4 - 0.5 * u, 0.5, 8.1 + 0.5 * sm5((t - Q.GO + 1.2) / 1.2), 6.0, 30]; },
    wide: t => [-7.4, 0.45, 20.5, 0.6, 6.9, 1, 46],

    track: t => { const z = -12.5 + (t - 22.7) * 2.9, u = (t - 22.7) / 6.05; return [-9.8, 3.0 + 1.2 * u, z, 0.6, 4.0 + 0.6 * u, z + 2.6, 46]; },   /* kjøringen langs kroppen følger ladningen fra halen til brystet */
    roar: t => { const u = sm5((t - Q.DARK) / 2.85); return [4.6 + 1.0 * u, 0.6, 19.5 + 5.5 * u, 0, 6.6 + 0.5 * u, 0, 46]; },
    glide: t => { const u = (t - Q.TK) / 4; return [-10.5 + 2.2 * u, 1.6 + 0.5 * u, 15 - 3 * u, 0.2, 8.2, 3.6, 36]; },
    name: t => { const u = c01((t - Q.NAME) / 24); return [8.6 - 0.4 * u, -2.0, 25.5 - 0.6 * u, 0, 6.2, 0, 42]; } };
  const shot = (S, name, sd, t, rig) => { const d = G3D.dp483; setC(S, d ? d.slice(0, 7) : lv(SH[name](t), t, sd, rig), t); };
  G3D.def('c3:483', { get live() { return !!G3D.dp483; }, len: Q.LEN, hold: 1, R: Q.ROAR, at: 0, fig: 2, models: ['dialga'], edge: null, env: ENV,
    mus: { song: 'Lake Caverns', auto: 64.75, bar: [16.75, 4], next: { fade: 0.6, gap: 0.4, at: 0, hit: 0.32 } },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(S, K, T); return S; },
    act(S, t, o) { pose(S, t); const a = BA(t), di = dia(t), dk = sm5((t - Q.DARK) / 3.4) * (t < Q.ROAR ? 1 : 0), fz = t >= Q.FRZ ? 1 : 0;
      world(S, t, { w: W(t), ws: WS(t), rs: rateS(t), a, di, dr: diaR(t), amb: 1 - 0.55 * dk + (t >= Q.ROAR ? 0.5 * Math.exp(-(t - Q.ROAR) / 0.6) : 0), sky: 1 - 0.5 * dk,
        suck: t < Q.ROAR ? 0.85 * sm5((t - Q.DARK - 0.5) / 3.2) : 0, jr: t < Q.STAMP ? 0 : t < Q.ROAR ? 9 + 26 * sm5((t - Q.STAMP) / 9) : 60, jk: t < Q.STAMP ? 0 : t < Q.ROAR ? 0.12 + 0.3 * sm5((t - Q.LAD[0]) / 6) + 0.5 * hit(t, Q.STAMP, 1.2) : 0.25 + 1.2 * Math.exp(-(t - Q.ROAR) / 0.7),
        rgl: 1.1 + 0.9 * Math.exp(-max(0, t - Q.ROAR) / 0.8) });
      figLook(S, t, { di, line: t < Q.GO ? 0.16 + 0.1 * (di - 0.3) : t < Q.ROAR ? 0.5 + 0.5 * sm5((t - Q.LAD[0]) / 5) + 0.25 * hit(t, Q.GO, 1.5) : 0.8 + 0.4 * Math.exp(-(t - Q.ROAR) / 0.8), fr: frontZ(t), fb: t < Q.LAD[0] ? 1 : 0.3, fp: t < Q.LAD[0] || t > Q.ROAR ? 0 : 1.2,
        eye: t < Q.EYE ? 0 : t < Q.ROAR - 0.03 ? 1 : 2, ek: t < Q.ROAR ? hit(t, Q.EYE, 1.2) : 1, body: 1 - 0.45 * dk }); if (G3D.dq483) G3D.dq483(S, K, t); },   /* dq483: prøvekrok (dreieboka); gjør ingenting i appen */
    shots: [[0, (S, u, a, t) => { shot(S, 'nave', 3, t); S.post.fade = 1 - sm5((t - Q.T0) / 0.3); S.post.vig = 0.55; }],
      [Q.FOT, (S, u, a, t) => { shot(S, 'foot', 5, t); S.post.vig = 0.55; }],
      [Q.BRY, (S, u, a, t) => { shot(S, 'chest', 7, t, 'kran'); S.post.vig = 0.55; }],
      [Q.HODE, (S, u, a, t) => { shot(S, 'head', 9, t); S.post.vig = 0.55; }],
      [Q.GO, (S, u, a, t) => { shot(S, 'wide', 11, t); S.post.vig = 0.45; S.post.sh = X.hk(S, t, Q.STAMP, 0.45, 0.9, 'f', [3.3, 0, 4.7]); }],

      [22.7, (S, u, a, t) => { shot(S, 'track', 15, t, 'kran'); S.post.vig = 0.5; }],
      [Q.DARK, (S, u, a, t) => { shot(S, 'roar', 17, t); S.post.vig = 0.5; S.post.sh = X.hk(S, t, Q.ROAR, 1.3, 1.7, 'b', [0, 5, 2]);
        const cp = K.camPos(), dc = Math.hypot(cp.x - BC[0], cp.z - BC[2]), R = ringR(BA(t)), k = BA(t) > 0 ? Math.exp(-Math.pow((R - dc) / 2.4, 2)) : 0; S.post.fl = 0.16 * k; S.post.flc = '#7fa8e0'; }],
      [Q.TK, (S, u, a, t) => { shot(S, 'glide', 19, t, 'kran'); S.post.vig = 0.5; }],
      [Q.NAME, (S, u, a, t) => { shot(S, 'name', 21, t); S.post.vig = 0.5; }]] });

  /* ---------- Lydene: plassholdere av pakkens egne, med dyp bass fra tonegeneratoren (søkeordene til de riktige står i work/raids3d/dialga/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.dgvind = () => { pks('Icy Wind', 0.1, { rate: 0.5, len: 7, fade: 4 }); return [8]; };
  X.snd.dgtikk = k => { if (hasT()) { tone(k ? 62 : 74, 0, 0.5, k ? 0.07 : 0.035, 'sine', 40); tone(k ? 1250 : 1480, 0, 0.05, k ? 0.012 : 0.007, 'triangle', 900); } return [k ? 22 : 9]; };
  X.snd.dgoye = () => { pks('Mean Look', 0.16, { rate: 0.6, len: 1.6, fade: 1.2 }); if (hasT()) tone(48, 0, 1.6, 0.09, 'sine', 40); return [30, 40, 30]; };
  X.snd.dgsus = k => { pks('Whirlwind', 0.07 + 0.05 * (k || 0), { rate: 0.4, len: 2.2, fade: 1.6 }); return [10]; };
  X.snd.dgslipp = () => { pks('Blizzard', 0.42, { rate: 0.6, len: 6, fade: 4 }); pks('Whirlwind', 0.22, { rate: 0.5, len: 4, fade: 3 }); if (hasT()) { tone(40, 0, 2.6, 0.2, 'sine', 30); noise(0, 1.6, 0.08, 500, 90); } return [120, 40, 160]; };
  X.snd.dgloft = () => { pks('Iron Defense', 0.14, { rate: 0.5, len: 1.4, fade: 1 }); if (hasT()) tone(70, 0, 1.2, 0.05, 'sine', 96); return [14]; };
  X.snd.dgstamp = () => { pks('Stomp', 0.55, { rate: 0.55, len: 1.6, fade: 1.2 }); pks('Bulldoze', 0.4, { rate: 0.6, len: 2.6, fade: 2 }); if (hasT()) { tone(46, 0, 1.5, 0.28, 'sine', 26); noise(0, 0.5, 0.1, 700, 80); } return [220, 30, 120]; };
  X.snd.dglad = k => { pks('Charge', 0.16 + 0.07 * (k || 0), { rate: 0.5 + 0.08 * (k || 0), len: 2.2, fade: 1.6 }); if (hasT()) tone(52 + 14 * (k || 0), 0, 1.8, 0.1 + 0.03 * (k || 0), 'sine', 60 + 20 * (k || 0)); return [20 + 14 * (k || 0), 30, 20 + 14 * (k || 0)]; };
  X.snd.dgsug = () => { pks('Cosmic Power', 0.26, { rate: 0.5, len: 3.6, fade: 0.25 }); if (hasT()) tone(34, 0, 3.5, 0.16, 'sine', 68); return [10, 20, 14, 20, 20, 20, 30, 20, 40]; };
  X.snd.dgbrol = () => { pks('Roar of Time', 0.75, { rate: 0.62, len: 5.2, fade: 3 }); pks('Hyper Voice', 0.3, { rate: 0.45, len: 3.6, fade: 2.4 }); if (hasT()) { tone(38, 0, 3.4, 0.34, 'sine', 24); tone(76, 0, 2.2, 0.12, 'triangle', 52); noise(0, 1.1, 0.14, 900, 70); } return [300, 40, 300, 40, 200]; };
  X.snd.dgstein = () => { pks('Rock Slide', 0.34, { rate: 0.55, len: 1.5, fade: 0.2 }); return [40, 20, 40]; };
  X.snd.dgstopp = () => { pks('Trick Room', 0.26, { rate: 0.5, len: 2.2, fade: 1.6 }); if (hasT()) tone(180, 0, 0.9, 0.06, 'sine', 30); return [60]; };
  X.sfx.push('Icy Wind', 'Mean Look', 'Blizzard', 'Whirlwind', 'Iron Defense', 'Stomp', 'Bulldoze', 'Charge', 'Cosmic Power', 'Roar of Time', 'Hyper Voice', 'Rock Slide', 'Trick Room');
  const CUES = [[0.05 - LEAD, 'dgvind']].concat(TKA.map((k, i) => [k, 'dgtikk', i % 4 === 0 ? 1 : 0]), [[Q.EYE, 'dgoye'], [Q.EYE + 1.2, 'dgsus', 0], [Q.GO - 0.9, 'dgsus', 1], [Q.GO, 'dgslipp'], [Q.STAMP - 1.45, 'dgloft'], [Q.STAMP, 'dgstamp'], [Q.LAD[0], 'dglad', 0], [Q.LAD[1], 'dglad', 1], [Q.LAD[2], 'dglad', 2], [Q.DARK + 0.5, 'dgsug'],
    [Q.ROAR, 'dgbrol'], [Q.ROAR, 'cry'], [Q.ROAR + 0.25, 'dgstein'], [Q.FRZ - 0.4, 'dgstopp'], [Q.TK, 'dgtikk', 1], [Q.NAME, 'dgtikk', 1]]).map(c => [c[0] + LEAD].concat(c.slice(1))).sort((a, b) => a[0] - b[0]);   /* lydene på slagene selv (bildet ligger LEAD foran) */

  const EXP = 1.7;   /* eksponeringen: verden er bygget mørk, og løftes til forbildenes nivå (13–30 % snittlys, under 2 % lyst) */
  const SKIN = { bg: '#050912', top: '#8fc0ff', bot: '#1c3a6e', cap: '#a8c8f0', grad: ['#f4f8ff', '#9cc4ff', '#3f74d8'], lv: '#dce8ff', ink: [3, 7, 16] };
  /* skiltet: en urskive langs kanten, der ett merke lyser og rykker ett hakk i sekundet */
  const deco = (x, a, w) => { const n = floor(a + 0.25); for (let i = 0; i < 32; i++) { const xx = 4 + i * 8; if (xx > w) break; x.fillStyle = i % 4 ? 'rgba(143,192,255,.28)' : 'rgba(143,192,255,.6)'; x.fillRect(xx, 143, 1, i % 4 ? 2 : 4); if (i === n % 32) { x.fillStyle = '#eaf3ff'; x.fillRect(xx, 143, 1, 5); } } };
  const REG = { spid: 483, skin: SKIN, cues: CUES,
    look(S, t, P, q) { const di = dia(t), pre = t < Q.ROAR ? sm5((t - Q.ROAR + 0.5) / 0.4) : 0, ex = G3D.dp483 && G3D.dp483[7];
      P.bloom = 0.34 + 0.1 * min(di, 3); P.bloomT = 0.6; P.vig = q.vig == null ? 0.5 : q.vig; P.vigc = '#010205'; P.grain = 0; P.grade = { tint: '#eef3ff', sat: 1.06, con: 1.05, exp: ex || EXP * (1 - 0.4 * pre + (t >= Q.ROAR ? 0.25 * Math.exp(-(t - Q.ROAR) / 0.4) : 0)) }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Dialga', skin: SKIN, deco })),
    fx(S, t, P, q) { const cp = K.camPos(), d = S.dia, di = dia(t), front = cp.z - d.z > 2 && abs(cp.x - d.x) < (cp.z - d.z) * 2.2, dd = max(2, Math.hypot(cp.x - d.x, cp.y - d.y, cp.z - d.z)), px = 384 / (2 * dd * Math.tan((S.fov || 40) * RAD / 2));
      /* diamanten: en liten, tett kjerne og en bred, svak glød (lyset er lite, fargen fyller) */
      if (front) { const p = K.proj(d.x, d.y, d.z + 0.5); if (p.z < 1) { const k = min(di, 3.2), sh = t >= Q.DARK && t < Q.ROAR ? 1 - 0.6 * sm5((t - Q.DARK) / 3.3) : 1; C.blob(p.x, p.y, max(3, 0.5 * px) * (0.8 + 0.25 * k), '#cfe6ff', 0.3 + 0.14 * k, 1); C.blob(p.x, p.y, max(8, 2.6 * px) * sh * (0.7 + 0.3 * k), '#3f93ff', 0.16 + 0.1 * k, 1);
          if (t >= Q.ROAR && t < Q.ROAR + 0.9) { const a = t - Q.ROAR, kk = 1 - a / 0.9; C.blob(p.x, p.y, 60 + 520 * a, '#5aa4ff', 0.55 * kk * kk, 1); } } }
      /* øyet: et lite rødt lys når det åpnes */
      if (t >= Q.EYE) { const e = S.eyeP, p = K.proj(e.x, e.y, e.z); if (p.z < 1 && cp.x > -2) { const de = max(2, Math.hypot(cp.x - e.x, cp.y - e.y, cp.z - e.z)), pe = 384 / (2 * de * Math.tan((S.fov || 40) * RAD / 2)), k = 0.45 + 0.55 * hit(t, Q.EYE, 1.4) + (t >= Q.ROAR ? 0.4 : 0); C.blob(p.x, p.y, max(2, 0.5 * pe), '#ff5a3c', 0.5 * k, 1); } }
      /* lufta som slår ut: ringer som bøyer bildet (stampet, og brølet som er helt fra første bilde) */
      { const sk = P.shock || (P.shock = []); for (const e of [[Q.STAMP, [FOOT.LF[0], 0.2, FOOT.LF[2] + 0.9], 380, 14, 0.6], [Q.ROAR, [d.x, d.y, d.z], 900, 30, 0.9], [Q.ROAR + 0.12, [d.x, d.y, d.z], 620, 18, 0.9]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 10 + a * e[2], w: 26 + 50 * a, a: e[3] * (1 - a / e[4]) }); } } } };
  X.reg('c3:483', REG);

  /* ---------- Arenaen i kampen ('c3:483a'): det frosne brølet. Alteret i mørket slik filmen sluttet: steinene og søyletoppene henger i lufta til sidene, snøveggen står
     rundt, og sekundet står og slår: hvert sekund rykker verden ett hakk fram, og neste sekund ett hakk tilbake, mens diamanten slår. Han er Gen 5-bildet lyst av stedet,
     midt mellom søyleradene med åpen himmel bak seg. Din Pokémon står på en søylestubbe i skipet. Når stedet slår til, går tiden ett stort hakk; i raseriet trekkes
     brølet tilbake mot ham (steinene vender hjem), og lyset i fugene vokser. Uten 3D: et enkelt bilde i 2D. ---------- */
  const AH = [1.5, 0, -1], ACB = [-2.5, 3.2, 47, 2, 6.2, 0, 40];
  if (typeof ARENA !== 'undefined') ARENA.def(483, { yh: 198, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#070a12'); gr.addColorStop(0.75, '#141c2c'); gr.addColorStop(1, '#2b3a54'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      const gf = g.createLinearGradient(0, 198, 0, 384); gf.addColorStop(0, '#1a2233'); gf.addColorStop(1, '#0a0e17'); g.fillStyle = gf; g.fillRect(0, 198, 512, 186);
      for (const q of [[120, 214, 20, 150], [236, 206, 15, 96], [470, 210, 22, 170]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#1b2334'); gp.addColorStop(1, '#0b0f18'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); }
      C.blob(377, 150, 60, '#3f93ff', 0.3 + 0.1 * sin(TAU * S.t), 1); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.5, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Roar of Time']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(483, { home: AH, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACB[6], cp: ACB.slice(0, 3), kq: 0.08, tg: ACB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.dia = new T.Vector3(AH[0], 4.9, AH[2] + 3); S.plume.visible = false; S.dust.visible = false; S.gust.visible = false; return S; },
    dress(S, K, T, fig, m) { /* det din Pokémon står på: en søylestubbe i skipet (eller en plint, hvis den står på alteret) */
      const P = S.P, alt = m.z < SP.PZ1 && abs(m.x) < SP.PX, y0 = alt ? 0 : SP.NAVE, h = 0.42 - y0, d = new T.Mesh(P.geo.cyl, P.mat.col); d.scale.set(SP.DR * 1.3, h, SP.DR * 1.3); d.position.set(m.x, y0 + h / 2, m.z); d.rotation.y = 0.7; d.frustumCulled = false; S.scene.add(d);
      const b = new T.Mesh(P.geo.box, P.mat.block); b.scale.set(3.6, 0.7, 3.6); b.position.set(m.x, y0 + 0.35, m.z); b.rotation.y = 0.2; b.frustumCulled = false; S.scene.add(b); S.meG = [m.x, 0, m.z];
      /* steinene som ville hengt rett bak ham, flyttes ut til sidene (ingenting står bak spriten og konkurrerer med den) */
      K.cam(S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv); for (const c of S.CH) for (const b2 of [AF - 0.55, AF - 0.3, AF, AF + 0.35]) { const q = K.proj(c.p[0] + c.v[0] * b2, c.p[1] + c.v[1] * b2 - 0.5 * GRAV * b2 * b2, c.p[2] + c.v[2] * b2); if (q.z < 1 && q.x > 280 && q.x < 474 && q.y > -10 && q.y < 220) c.s = [0, 0, 0]; } S.wa = -1; },
    state(S, t, o, st) { const { p2, fT } = st, n = floor(t), fr = t - n, nt = n % 2 ? 1 - lur(fr / LUR) : lur(fr / LUR), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 1.5) : 0, rg = sm5(p2), a = AF - 0.5 * rg + 0.05 * nt + 0.32 * zap;
      world(S, t, { w: WR + a, ws: WS(Q.FRZ) + 0.2 * nt + 1.3 * zap, rs: 0, a, di: 1.25 + 0.4 * Math.exp(-fr / 0.3) + 0.5 * rg + 1.3 * zap, dr: 20, amb: 1, sky: 1, jr: 60, jk: 0.13 + 0.25 * rg + 1.1 * zap + 0.1 * Math.exp(-fr / 0.25), rgl: 1.1 + 0.25 * rg + 0.6 * zap, rk: 2.05 });
      const U = K.U(), cp = S.cp; S.sky.position.set(cp[0], cp[1], cp[2]); S.snow.u.uCen.value.set(cp[0], cp[1], cp[2]); S.drift.u.uCen.value.set(cp[0], SP.NAVE + 0.85, cp[2]); S.drift.u.uY0.value = SP.NAVE - 0.05; U.uRim.value.set(0, 0.4, -1).normalize();
      S.zap = zap; S.rg = rg; S.pu = Math.exp(-fr / 0.3); },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0, pu = S3.pu || 0, fk = As.fk || 1, dx = As.foe[0] - 6 * fk, dy = As.foe[1] - 50 * fk;
      /* diamanten slår i brystet på bildet, og lyser på ham nedenfra og på din Pokémon forfra */
      C.blob(dx, dy, 46 * fk, '#3f93ff', 0.16 + 0.14 * pu + 0.2 * zap + 0.12 * rg, 1); C.blob(dx, dy, 13 * fk, '#cfe6ff', 0.2 + 0.25 * pu + 0.3 * zap, 1);
      C.lightSet({ amb: C.blend('#5c6c8e', '#6a78a8', rg), sat: 0.96, lift: '#04070e', lights: [{ col: '#4f9dff', a: 0.26 + 0.16 * pu + 0.3 * zap + 0.14 * rg, h: 0.5 }], rim: [{ col: '#9cc0f4', dx: 0.5, dy: -1, a: 0.55 }, { col: '#3f93ff', dx: -0.4, dy: 0.7, a: 0.25 + 0.2 * pu }],
        me: { amb: '#7482a2', sat: 1, lights: [{ col: '#5aa4ff', a: 0.2 + 0.14 * pu + 0.3 * zap, h: 0.45 }], rim: [{ col: '#a8c8f8', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0] + 2, As.foe[1] - 3, 60 * fk, { a: 0.75, col: '#01030a', sy: 0.15 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.5, col: '#01030a', sy: 0.2 });
      P.bloom = 0.34 + 0.15 * zap; P.bloomT = 0.6; P.vig = 0.42; P.vigc = '#010205'; P.grain = 0; P.grade = { tint: '#eef3ff', sat: 1.06, con: 1.05, exp: EXP }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
