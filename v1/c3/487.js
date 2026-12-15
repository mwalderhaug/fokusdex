'use strict';
/* Fokusdex – Giratina i 3D (steg 4.5, helt ny fra 8.12, Fable max: «Ned er hans»). Hentes av G3C.load(487).
   'c3:487'  introen på «Interference». Filmens t = låtas t + PRE (et forspill på PRE sekunder med bare stedets lyder), og kamplåta kommer fra smellet sitt.
   'c3:487a' arenaen i kampen: samme sted slik filmen sluttet. Arten er Gen 5-bildet lyst av stedet.
   STEDET er den andre siden (Distortion World), mørk: en helle som svever i et fiolett-svart tomrom, med rusten dis langt nede. Rett over hella er revnen vi kom
   inn gjennom, og gjennom den faller en stripe kaldt måneskinn fra vår verden: det ene lyset, og grunnen til at han kommer. Her er «ned» hans: grus og støv
   faller oppover, og alt løst følger ham.
   1 enhet = 1 m. Hellas topp er y = 0 i origo. Kameraet ser mest mot −z. Giratina er SC ganger modellens mål (rundt 40 m lang, tentaklene rundt 30 m).
   RIGGEN (ny her): modellen (3DS) er en rett stang uten animasjoner. Kroppen legges ledd for ledd på en kurve i rommet (cl: meter bak snuten → punkt), med
   ryggens retning fra et felt (up), og hver tentakel er en kurve fra roten gjennom to punkter som følger kroppen med hver sin fjær (midten og tuppen, i verden),
   så de henger etter når han flytter seg og slår forbi når han stanser. Benene skrives som retninger i verden (F.late), ikke som Euler-vinkler.
   NØKLENE i G3D.alt[487]: v3 = «Skyggen kom først» (c3/487v3.js), v2 = runde 2 av «Speilvendt» (c3/487v2.js; 'v2 gammel' = v1). Filene hentes bare med nøkkelen.
   Runde 2 av «Ned er hans» (Opus 8.12): 'stiv' = treneren fra runde 1 (stiv, og ikke festet til steinen) · 'g1' = klørne fra runde 1 (gjennom steinen, ikke på den).
   Runde 3 (Opus 8.12): 'r2' = runde 2 (klørne som tapper forsiktig, og lydene fra spillenes angrep). Hele runde 1: 'stiv g1 r2'.
   Prøvekroken G3D.dbg487 gjør ingenting i appen. Det som er bygget og det som er åpent: work/raids3d/giratina/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, hit, rnd } = K;
  const altv = () => String((G3D.alt && G3D.alt[487]) || ''), ord = w => new RegExp('(^|[^a-z0-9])' + w + '([^a-z0-9]|$)').test(altv());
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, sm3 = k => { k = c01(k); return k * k * (3 - 2 * k); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const dbg = () => G3D.dbg487 || null;
  /* vektorer som lister */
  const va = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], vs = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vm = (a, k) => [a[0] * k, a[1] * k, a[2] * k], vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vl = a => Math.hypot(a[0], a[1], a[2]), vn = a => { const l = vl(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vmix = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], vma = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const vrot = (v, ax, an) => { const c = cos(an), s = sin(an), d = vd(ax, v) * (1 - c), x = vx(ax, v); return [v[0] * c + x[0] * s + ax[0] * d, v[1] * c + x[1] * s + ax[1] * d, v[2] * c + x[2] * s + ax[2] * d]; };
  const perp = (u, d) => vn(vma(u, d, -vd(u, d)));   /* u gjort vinkelrett på d */
  const lc = (u, a, b, k) => { const x = K.hex(a), y = K.hex(b), v = u.value; (v.setRGB || v.set).call(v, mix(x[0], y[0], k), mix(x[1], y[1], k), mix(x[2], y[2], k)); };
  /* et rykk: en dempet fjær fra 0 mot 1 (a = sekunder siden, f = Hz, z = demping) */
  const spr = (a, f, z) => a <= 0 ? 0 : 1 - Math.exp(-z * TAU * f * a) * (cos(TAU * f * Math.sqrt(1 - z * z) * a) + z / Math.sqrt(1 - z * z) * sin(TAU * f * Math.sqrt(1 - z * z) * a));

  /* ---------- Tidene (kartet over låta: work/raids3d/giratina/laata_kart.json). q(x): låtas tid → filmens tid. ---------- */
  const PRE = 5.0, SONG = 34.10, q = x => x + PRE;
  const Q = { H1: q(0.36), H2: q(2.11), UP: [5.90, 6.22, 6.56, 6.77].map(q), S2: q(6.77), BASS: [13.17, 14.36, 14.77].map(q), ROLL: [15.17, 15.37, 15.57, 15.77, 15.97].map(q), S4: q(15.97), B21: q(21.16),
    CRASH: q(25.76), LIFT: q(28.0), ACC: q(29.16), HIT: q(30.77), TOP: q(32.7), ROAR: q(33.96), BANG: q(34.36), NAME: q(35.4) };
  Q.LEN = Q.NAME + 1.6;
  /* runde 4: ladningen før brølet (0–1): den røde gløden kryper fra halekrøllen opp buken til strupen, disen pulser, og så brølet */
  const CHG = t => sm3(seg(t, Q.ROAR - 1.15, Q.ROAR - 0.15)) * (1 - sm3(seg(t, Q.ROAR + 0.1, Q.ROAR + 1.2)));

  /* ---------- Stedet ---------- */
  const TEAR = [-2.5, 84, -7], AX = [-0.6, -2.2];   /* revnen, og der lysstripa treffer hella (x, z) */
  const TRN = [0.5, 0, 2.6];   /* der treneren står */

  /* ---------- Kurver: en glatt bane gjennom punkter i rommet (Catmull–Rom), målt i buelengde ---------- */
  const mkPath = pts => { const E = [vma(pts[0], vs(pts[1], pts[0]), -1)].concat(pts, [vma(pts[pts.length - 1], vs(pts[pts.length - 2], pts[pts.length - 1]), -1)]);
    const cr = (a, b, c, d, u) => [0, 1, 2].map(j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u * u * u));
    const tab = [], N = 40; let L = 0, pv = null;
    for (let i = 0; i < E.length - 3; i++) for (let k = 0; k <= N; k++) { if (i && !k) continue; const p = cr(E[i], E[i + 1], E[i + 2], E[i + 3], k / N); if (pv) L += vl(vs(p, pv)); tab.push([L, p]); pv = p; }
    const n = tab.length, d0 = vn(vs(tab[1][1], tab[0][1])), d1 = vn(vs(tab[n - 1][1], tab[n - 2][1]));
    const at = s => { if (s <= 0) return vma(tab[0][1], d0, s); if (s >= L) return vma(tab[n - 1][1], d1, s - L);
      let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m][0] < s) lo = m; else hi = m; }
      return vmix(tab[lo][1], tab[hi][1], (s - tab[lo][0]) / ((tab[hi][0] - tab[lo][0]) || 1)); };
    /* buelengden ved hvert av punktene (til å legge tider på dem) */
    const sAt = pts.map((_, i) => tab[min(n - 1, i * N)][0]);
    return { at, L, sAt }; };

  /* ---------- Riggen ---------- (hvilestillingen: figuren ser mot +Z, ryggen er +Y, venstre +X; tallene er modellens egne mål, målt med verktoy/ben.js) */
  const MODEL = 'giratina_origin', SC = 2.2;
  const ZJ = { Tail5: -9.2054, Tail4: -7.6572, Tail3: -6.2842, Tail2: -4.9152, Tail1: -3.5486, Hips: -2.1538, Spine1: -2.1538, Spine2: -0.0031, Spine3: 1.9971, Spine4: 3.3039, Spine5: 4.2474, Neck: 5.1976, Head: 6.0148 };
  const NOSE = 7.45, TIP = -10.78, ZW = -2.1538, LB = (NOSE - TIP) * SC, sOf = z => (NOSE - z) * SC;
  const FRONT = ['Spine1', 'Spine2', 'Spine3', 'Spine4', 'Spine5', 'Neck', 'Head'], BACK = ['Hips', 'Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5'];
  /* tentaklene: A sitter på Spine5 (fremst), B på Spine4, C på Spine3. Roten i hvile, og leddenes høyde over ryggen (y) */
  const TB = { A: { sp: 'Spine5', x: 0.4282, z: 4.7816, y: [1.4256, 2.274, 3.5235, 4.777, 6.0321, 7.3102, 8.557, 9.8348, 11.0921, 12.3977, 13.627, 14.4962, 16.18] },
    B: { sp: 'Spine4', x: 0.5683, z: 3.8381, y: [1.4256, 2.2134, 3.3736, 4.5376, 5.7031, 6.8898, 8.0476, 9.2341, 10.4016, 11.6139, 12.7555, 13.5626, 15.1] },
    C: { sp: 'Spine3', x: 0.7542, z: 2.8969, y: [1.4256, 2.1528, 3.2238, 4.2982, 5.374, 6.4695, 7.5382, 8.6334, 9.7111, 10.8302, 11.8839, 12.629, 14.1] } };
  const TS = []; for (const s of ['L', 'R']) for (const g of ['A', 'B', 'C']) { const b = TB[g], len = []; for (let i = 0; i < 12; i++) len.push((b.y[i + 1] - b.y[i]) * SC); const L = (b.y[12] - b.y[0]) * SC, cum = [0]; for (let i = 0; i < 12; i++) cum.push(cum[i] + len[i] / L);
    TS.push({ s, g, sg: s === 'L' ? 1 : -1, gi: 'ABC'.indexOf(g), k: TS.length, sp: b.sp, off: [(s === 'L' ? 1 : -1) * b.x, b.y[0], b.z - ZJ[b.sp]], len, L, cum, n: i => s + 'Feeler' + g + i }); }

  /* Kroppen på en kurve. cl(s): punktet s meter bak snuten (0 … LB) · uw: hvor ryggen vender ved midjen (et hint som ikke er parallelt med kroppen der); ryggens
     retning føres så ledd for ledd langs kroppen, så en kropp som reiser seg, får ryggen bakover · roll(s): en vridning om kroppens egen akse (radianer) ·
     look: retningen hodet ser (eller null: langs kroppen), lk: hvor mye (0–1; nakken tar 40 %). Hvert ledd legges i riktig avstand fra leddet før (stive ledd),
     så kroppen ikke strekkes i svingene. Gir { J: leddenes plass, D: retningen til hvert ben, U: ryggens retning, W: midjen, nose, tip }. */
  const fit = (cl, P, s, L, sg) => { let x = s + sg * L; for (let i = 0; i < 4; i++) { const d = vl(vs(cl(x), P)); x += sg * (L - d); } return x; };
  const bodyAt = (cl, uw, roll, look, lk, lvl) => { const o = { J: {}, D: {}, U: {} }; let s = sOf(ZW), P = cl(s), u0 = null, u; o.W = P;
    for (let j = 0; j < FRONT.length; j++) { const n = FRONT[j], zn = j + 1 < FRONT.length ? ZJ[FRONT[j + 1]] : NOSE, L = (zn - ZJ[n]) * SC, s2 = fit(cl, P, s, L, -1); let d = vn(vs(cl(s2), P));
      if (look && lk > 0 && j >= FRONT.length - 2) d = vn(vmix(d, look, lk * (n === 'Head' ? 1 : 0.4)));
      u = perp(j ? u : uw, d); if (lvl > 0 && j >= FRONT.length - 2) u = perp(vn(vmix(u, [0, 1, 0], lvl * (n === 'Head' ? 1 : 0.5))), d);   /* runde 4: hodet holdes vannrett */
      if (!j) u0 = u; o.J[n] = P; o.D[n] = d; o.U[n] = roll ? vrot(u, d, roll(s - L / 2)) : u; P = vma(P, d, L); s = s2; }
    o.nose = P; s = sOf(ZW); P = o.W; u = u0;
    for (let j = 0; j < BACK.length; j++) { const n = BACK[j], zn = j + 1 < BACK.length ? ZJ[BACK[j + 1]] : TIP, L = (ZJ[n] - zn) * SC, s2 = fit(cl, P, s, L, 1), d = vn(vs(cl(s2), P)), f = vm(d, -1);
      u = perp(u, f); o.J[n] = P; o.D[n] = d; o.U[n] = roll ? vrot(u, f, roll(s + L / 2)) : u; P = vma(P, d, L); s = s2; }
    o.tip = P; return o; };
  /* Roten til en tentakel i verden, og rammen der: T mot hodet, U ut av ryggen, S ut til siden (bort fra midten). */
  const tentBase = (B, Tn) => { const d = B.D[Tn.sp], u = B.U[Tn.sp], l = vx(u, d), p = va(B.J[Tn.sp], va(va(vm(l, Tn.off[0] * SC), vm(u, Tn.off[1] * SC)), vm(d, Tn.off[2] * SC))); return { p, T: d, U: u, S: vm(l, Tn.sg) }; };
  /* Tentakelens kurve: fra roten p (ut langs r0) gjennom midten M til tuppen E, og retningen til hvert av de tolv leddene langs den (jevnt i buelengde).
     wave(i, u) legger en liten bølge på tvers (i ledd nr., u 0–1 fra roten). */
  const tentDirs = (Tn, p, r0, M, E, wave, hk) => { const a = vl(vs(M, p)), m0 = vm(r0, a * 1.5), m1 = vm(vs(E, p), 0.5), m2 = hk ? va(vm(vs(E, M), 0.7), hk) : vs(E, M), N = 16, pts = [p], cum = [0];
    const hm = (A, ma, Bp, mb, u) => { const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2; return [0, 1, 2].map(j => h00 * A[j] + h10 * ma[j] + h01 * Bp[j] + h11 * mb[j]); };
    for (let i = 1; i <= N; i++) pts.push(hm(p, m0, M, m1, i / N)); for (let i = 1; i <= N; i++) pts.push(hm(M, m1, E, m2, i / N));
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + vl(vs(pts[i], pts[i - 1]))); const Lc = cum[cum.length - 1] || 1;
    const at = f => { const s = f * Lc; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; return vmix(pts[i - 1], pts[i], (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); };
    const D = []; let pv = p; for (let i = 0; i < 12; i++) { const nx = at(Tn.cum[i + 1]); let d = vn(vs(nx, pv)); if (wave) { const w = wave(i, (i + 0.5) / 12, d); if (w) d = vn(va(d, w)); } D.push(d); pv = nx; }
    return D; };

  /* En klo som griper, skal treffe (runde 2): kurven må være like lang som tentakelen, ellers fortsetter spissen gjennom målet (kurven for kort) eller når ikke fram
     (for lang). Er den for kort, bøyes den ut: midten løftes ut fra ryggen og opp til lengden stemmer, som en arm som bøyer albuen. Samme kurve som i tentDirs. */
  const curveLen = (p, r0, M, E) => { const a = vl(vs(M, p)), m0 = vm(r0, a * 1.5), m1 = vm(vs(E, p), 0.5), m2 = vs(E, M), N = 12; let L = 0, pv = p;
    const hm = (A, ma, Bp, mb, u) => { const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2; return [0, 1, 2].map(j => h00 * A[j] + h10 * ma[j] + h01 * Bp[j] + h11 * mb[j]); };
    for (let i = 1; i <= N; i++) { const q = hm(p, m0, M, m1, i / N); L += vl(vs(q, pv)); pv = q; } for (let i = 1; i <= N; i++) { const q = hm(M, m1, E, m2, i / N); L += vl(vs(q, pv)); pv = q; } return L; };
  const bowFit = (Tn, F, r0, M, E, Lt, st) => { const L = Lt || (Tn.Lm || Tn.L) * 0.995; if (curveLen(F.p, r0, M, E) >= L) { if (!st) return M;
      const C = vmix(F.p, E, 0.5); if (curveLen(F.p, r0, C, E) >= L) return C; let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const b = (lo + hi) / 2; if (curveLen(F.p, r0, vmix(M, C, b), E) > L) lo = b; else hi = b; } return vmix(M, C, (lo + hi) / 2); } const n = perp(vn(va(va(F.U, [0, 0.6, 0]), vm(F.S, 0.5))), vn(vs(E, F.p)));
    let lo = 0, hi = Tn.L; for (let i = 0; i < 14; i++) { const b = (lo + hi) / 2; if (curveLen(F.p, r0, vma(M, n, b), E) < L) lo = b; else hi = b; } return vma(M, n, (lo + hi) / 2); };
  /* Runde 4 (Fable max 11.12): forrige utgave (runde 3, sluppet 8.12) ligger hel i c3/487r3.js bak 'r3' (og 'gammel'). Nøklene fra runde 1–3 ('stiv', 'g1', 'r2') hører til den fila. */
  const OLD3 = () => ord('r3') || ord('gammel') || ord('stiv') || ord('g1') || ord('r2'), G1 = () => false, OR2 = () => false;
  /* tentaklenes virkelige lengde (runde 2): leddene i hvile, og kloa (det skinnede punktet lengst ut langs ben 12), i verdens mål (SC). Tn.Lm = alt, Tn.Lc = kloa. */
  const measureTents = (T, g) => { g.clear(); g.apply(); g.root.updateMatrixWorld(true); const meshes = [], v = new T.Vector3(); g.root.traverse(m => { if (m.isSkinnedMesh) meshes.push(m); });
    const P3 = n => { const a = g.at(n); return [a.x, a.y, a.z]; };
    for (const Tn of TS) { let L = 0; for (let i = 1; i < 12; i++) L += vl(vs(P3(Tn.n(i + 1)), P3(Tn.n(i)))); const b12 = P3(Tn.n(12)), d = vn(vs(b12, P3(Tn.n(11)))); let c = 0;
      for (const m of meshes) { const bi = m.skeleton.bones.findIndex(b => b.name.replace(/_\d+$/, '') === Tn.n(12)); if (bi < 0) continue; m.skeleton.update(); const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
        for (let i = 0; i < si.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (si.getComponent(i, j) === bi) w += sw.getComponent(i, j); if (w < 0.5) continue; m.getVertexPosition(i, v); m.localToWorld(v); c = max(c, (v.x - b12[0]) * d[0] + (v.y - b12[1]) * d[1] + (v.z - b12[2]) * d[2]); } }
      const k = SC / (g.root.scale.x || 1); Tn.Lc = c * k; Tn.Lm = (L + c) * k; } };
  /* én tentakel stilt på nytt (samme som i poseFig) */
  const setTent = (S, B, Tn, D) => { const R = S.rig; let u = B.D[Tn.sp]; for (let i = 0; i < 12; i++) { u = perp(u, D[i]); R.set(Tn.n(i + 1), D[i], u, 't'); } };
  /* spissen av kloa i den stilte riggen (g.apply og updateMatrixWorld først) */
  const clawTip = (g, Tn) => { const a = g.at(Tn.n(12)), b = g.at(Tn.n(11)), d = vn([a.x - b.x, a.y - b.y, a.z - b.z]); return vma([a.x, a.y, a.z], d, Tn.Lc || 0); };
  /* klørne som skal treffe: mål spissen, og rett kurvens lengde langs kloa til den lander på målet */
  const fixTips = (S, G) => { const g = S.gr, B = G.P.B, L = G.ten.filter(q => q.hw > 0.02); if (!L.length || !TS[0].Lc) return; for (const q of L) q.A = q.E.slice();
    for (let it = 0; it < 5; it++) { g.apply(); g.root.updateMatrixWorld(true); let mx = 0;
      for (const q of L) { const tip = clawTip(g, q.Tn), er = vs(q.E, tip), e = vl(er); q.err = e; mx = max(mx, e); if (e < 0.015 || it === 4) continue;
        q.A = va(q.A, vm(er, q.hw)); q.M = bowFit(q.Tn, q.F, q.r0, va(q.M0, vm(vs(q.A, q.E), 0.5)), q.A, q.Tn.Lm * 0.995, 1); setTent(S, B, q.Tn, tentDirs(q.Tn, q.F.p, q.r0, q.M, q.A, q.wv, q.hk)); }
      if (mx < 0.015) break; } S.tipErr = L.map(q => [q.Tn.k, q.err]); };

  /* Skriver benene fra retningene (kalles av figurens apply, F.late). Hvert ben får figurens hvilestilling dreid slik at benets retning og rygg blir de vi ba om:
     Rd = Δ · R0, og benets egen dreining er forelderens Rd⁻¹ · Rd. Roten står udreid, så figurens ramme er verdens. */
  const mkRig = (T, g) => { g.late = null; g.clear(); g.root.position.set(0, 0, 0); g.root.quaternion.identity(); g.root.scale.setScalar(1); g.apply(); g.root.updateMatrixWorld(true);
    const R0 = {}, PR0 = {}, par = {}, q = () => new T.Quaternion(), m4 = new T.Matrix4(), X3 = new T.Vector3(), Y3 = new T.Vector3(), Z3 = new T.Vector3();
    for (const n in g.bones) { const b = g.bones[n]; R0[n] = b.getWorldQuaternion(q()); PR0[n] = b.parent.getWorldQuaternion(q()); par[n] = b.parent.isBone ? b.parent.name.replace(/_\d+$/, '') : null; }
    const basis = (d, u) => { const s = vx(u, d); X3.set(s[0], s[1], s[2]); Y3.set(u[0], u[1], u[2]); Z3.set(d[0], d[1], d[2]); return q().setFromRotationMatrix(m4.makeBasis(X3, Y3, Z3)); };
    const Q0 = { f: basis([0, 0, 1], [0, 1, 0]).invert(), b: basis([0, 0, -1], [0, 1, 0]).invert(), t: basis([0, 1, 0], [0, 0, 1]).invert() }, Rd = {}, tq = q();
    const R = { set(n, d, u, kind) { Rd[n] = basis(d, u).multiply(Q0[kind]).multiply(R0[n]); },
      write() { for (const n in Rd) { const p = par[n], pr = p && Rd[p] ? Rd[p] : PR0[n]; g.bones[n].quaternion.copy(tq.copy(pr).invert()).multiply(Rd[n]); } },
      clear() { for (const n in Rd) delete Rd[n]; } };
    g.late = () => R.write(); return R; };

  /* Stiller figuren: kroppen (B fra bodyAt) og tentaklene (TD[k] = tolv retninger). */
  const poseFig = (S, B, TD) => { const g = S.gr, R = S.rig; R.clear();
    for (const n of FRONT) R.set(n, B.D[n], B.U[n], 'f'); for (const n of BACK) R.set(n, B.D[n], B.U[n], 'b');
    for (const Tn of TS) { const D = TD[Tn.k]; let u = B.D[Tn.sp]; for (let i = 0; i < 12; i++) { u = perp(u, D[i]); R.set(Tn.n(i + 1), D[i], u, 't'); } }
    g.root.quaternion.identity(); g.root.scale.setScalar(SC); g.root.position.set(B.W[0], B.W[1], B.W[2] - ZW * SC); };

  /* ---------- Tentaklenes former ----------
     En form gir, for hvert par (A fremst, B, C), midten (m) og tuppen (e) fra roten, i tentakellengder: [T mot hodet, U ut av ryggen, S ut til siden, Y mot
     tyngden (opp i verden, eller dit hans «ned» ikke er)], r = hvor roten peker, og h = hvor mye tuppen henger (krøllen ytterst). Høyre er aldri en kopi av venstre. */
  const SHP = {
    /* krona: slik han bærer dem i spillene. De stiger fra ryggen som flammer og faller utover, med tuppene hengende */
    krone: { m: [[0.04, 0.16, 0.1, 0.44], [0, 0.2, 0.24, 0.38], [-0.04, 0.22, 0.36, 0.28]], e: [[0.1, 0.26, 0.36, 0.7], [0, 0.4, 0.68, 0.46], [-0.1, 0.46, 0.84, 0.16]], r: [[0.1, 0.5, 0.05, 0.8], [0, 0.5, 0.2, 0.7], [-0.1, 0.5, 0.35, 0.6]], h: 0.5 },
    /* slepet: når han glir, ligger de etter ham som bånd */
    slep: { m: [[-0.42, 0.16, 0.06, 0], [-0.43, 0.12, 0.14, 0], [-0.44, 0.07, 0.2, 0]], e: [[-0.95, 0.12, 0.1, 0], [-0.95, 0.05, 0.22, 0], [-0.94, -0.03, 0.32, 0]], r: [[-0.6, 1, 0.05, 0], [-0.7, 1, 0.1, 0], [-0.8, 1, 0.15, 0]], h: 0.04 },
    /* henget: han henger ovenfra, og de driver som tang etter ham (mot tyngden) */
    heng: { m: [[-0.3, 0.2, 0.14, 0.12], [-0.3, 0.24, 0.26, 0.08], [-0.28, 0.26, 0.36, 0.04]], e: [[-0.7, 0.34, 0.34, 0.22], [-0.66, 0.42, 0.56, 0.12], [-0.58, 0.44, 0.74, 0.02]], r: [[-0.3, 1, 0.1, 0], [-0.3, 1, 0.25, 0], [-0.3, 1, 0.4, 0]], h: 0.12 },
    /* sløret: han henger ovenfra med ryggen mot oss. Det fremste paret henger ned forbi masken, på hver side av den han ser på; de andre driver ut og opp */
    slor: { m: [[0.04, 0.12, 0.3, 0], [-0.08, 0.15, 0.36, 0], [-0.26, 0.12, 0.38, 0]], e: [[0.12, 0.1, 0.62, 0], [-0.14, 0.16, 0.84, 0], [-0.6, 0.1, 0.74, 0]], r: [[0.1, 0.7, 0.5, 0], [0, 0.7, 0.6, 0], [-0.3, 0.6, 0.7, 0]], h: 0 },   /* runde 4: alle seks brer seg ut til sidene som en krans rundt masken, og noen krysser lyset bak ham (før: ut av ryggen, mot kameraet) */
    /* spennet: oppspillet, størst mulig omriss */
    spenn: { m: [[0.06, 0.2, 0.2, 0.42], [0, 0.22, 0.42, 0.26], [-0.06, 0.2, 0.52, 0.06]], e: [[0.12, 0.3, 0.5, 0.86], [0, 0.34, 0.94, 0.42], [-0.12, 0.3, 1.0, -0.08]], r: [[0.1, 0.5, 0.2, 0.8], [0, 0.5, 0.5, 0.5], [-0.1, 0.5, 0.8, 0.2]], h: 0.1 },
    /* vifta (runde 4): oppspillet til brølet. Ut til sidene som en vifte, fra skrått opp til skrått ned, så omrisset fyller bildet i kampens vinkel */
    vifte: { m: [[0.1, 0.16, 0.34, 0.04], [0.02, 0.18, 0.46, -0.04], [-0.06, 0.16, 0.5, -0.16]], e: [[0.2, 0.2, 0.74, 0.05], [0.05, 0.22, 0.96, -0.15], [-0.15, 0.2, 0.9, -0.45]], r: [[0.1, 0.5, 0.5, 0.2], [0, 0.5, 0.7, 0], [-0.1, 0.5, 0.8, -0.2]], h: 0.06 },
    /* samlet: trukket inn langs ryggen før et slag */
    samle: { m: [[-0.3, 0.26, 0.08, 0.1], [-0.32, 0.24, 0.14, 0.06], [-0.34, 0.2, 0.18, 0.02]], e: [[-0.62, 0.5, 0.12, 0.16], [-0.66, 0.44, 0.2, 0.08], [-0.7, 0.36, 0.26, 0]], r: [[-0.4, 1, 0.05, 0.2], [-0.5, 1, 0.1, 0.1], [-0.6, 1, 0.15, 0]], h: 0.1 },
    /* brølet: kastet bakover og ut */
    brol: { m: [[-0.08, 0.26, 0.3, 0.4], [-0.14, 0.3, 0.5, 0.16], [-0.2, 0.26, 0.54, -0.08]], e: [[-0.2, 0.5, 0.64, 0.8], [-0.3, 0.56, 1.0, 0.3], [-0.42, 0.5, 1.04, -0.22]], r: [[-0.1, 0.7, 0.3, 0.6], [-0.2, 0.7, 0.6, 0.3], [-0.3, 0.7, 0.8, 0]], h: 0 } };
  const shpAt = (W, Tn) => { let m = [0, 0, 0, 0], e = [0, 0, 0, 0], r = [0, 0, 0, 0], h = 0; for (const n in W) { const w = W[n], s = SHP[n]; if (!w || !s) continue; for (let j = 0; j < 4; j++) { m[j] += s.m[Tn.gi][j] * w; e[j] += s.e[Tn.gi][j] * w; r[j] += s.r[Tn.gi][j] * w; } h += w * (s.h || 0); }
    const a = Tn.sg < 0 ? 1 : 0, b = 1 - a; m[0] += 0.05 * b - 0.03 * a; m[1] += 0.06 * a; m[3] += 0.03 * b - 0.05 * a * (1 - Tn.gi); e[0] += 0.12 * b - 0.1 * a; e[1] += 0.12 * a - 0.04 * b; e[3] += 0.07 * b * (Tn.gi === 1 ? 1.2 : 0.4) - 0.1 * a * (Tn.gi === 1 ? 1.4 : 0.5); e[2] *= 1 - 0.14 * a * (Tn.gi - 1) + 0.08 * b * (Tn.gi - 1); return { m, e, r, h }; };
  /* fra formens tall til verden: F = rammen ved roten (tentBase), gd = tyngdens retning (dit ting faller) */
  const toW = (F, v, L, gd) => [0, 1, 2].map(j => F.p[j] + L * (F.T[j] * v[0] + F.U[j] * v[1] + F.S[j] * v[2] - gd[j] * v[3]));
  const toD = (F, v, gd) => vn([0, 1, 2].map(j => F.T[j] * v[0] + F.U[j] * v[1] + F.S[j] * v[2] - gd[j] * v[3]));

  /* ---------- FIGURENS STOFF ---------- (Målet, prinsipp 1 og 8: en mørk kropp, og det lyse er kanten, årene og glørne.)
     Motorens figurmateriale tegner tre harde toner av teksturen; her byttes fargen før blinket: kroppen er nesten svart i tre toner (uBodA–uBodB) med en smal kant
     fra stedets lys (uRimC); tentaklene er svartest (Jazz 2.12: «sånn svarte»), og bare kloa er rød; gullet (masken, ribbene, piggene) er mørk bronse der bare
     kantene i teksturen tennes (uIg: 0 = slukket, 1 = tent, over 1 = hvitglødende), og tenningen kan vandre fra hodet og bakover (uIgZ: alt foran denne z-en i
     hvilestillingen er tent); det røde (stripene, klørne, gapet) er glør (uEmb). uBlk: helt svart med bare kanten.
     aAl = hvor langt ut på en tentakel punktet sitter (0 = kroppen). */
  const WP = u => u > 0.93 ? 0.66 : mix(0.76, 0.46, sm3(seg(u, 0.15, 0.9)));   /* runde 4: rundt en tredel tynnere (før 1,0 → 0,7 og kloa 0,86): Jazz 2.12 «Tentaklene er alt for tykke» */   /* tykkelsen langs tentakelen (1 = modellens rør): smalere mot kloa, og kloa selv litt større enn røret den sitter på */
  const dark = (K, T, S, g) => { for (const Tn of TS) { let py = 1, pz = 1; for (let i = 1; i <= 12; i++) { const w = WP((i - 0.5) / 12), b = g.bones[Tn.n(i)]; if (!b) continue; b.scale.set(1, w / py, w / pz); py = w; pz = w; } }
    S.FU = { uIg: K.uv(0), uIgZ: K.uv(-99), uEmb: K.uv(0.3), uEmK: K.uv(0), uEmZ: K.uv(-99), uBlk: K.uv(0), uBk: K.uv(0), uBkC: K.uv(K.u3('#56689c')), uTr: K.uv(new T.Vector3(TEAR[0], TEAR[1], TEAR[2])), uMoonF: K.uv(new T.Vector3(0.2, 0.26, 0.42)), uAxS: K.uv(new T.Vector4(AX[0], AX[1], 4.6, 1)), uGlP: K.uv(new T.Vector3(0, -7, 0)), uGlF: K.uv(new T.Vector3(0, 0, 0)), uUndF: K.uv(new T.Vector3(0.05, 0.016, 0.012)), uBodA: K.uv(K.u3('#030306')), uBodB: K.uv(K.u3('#12131c')) };
    const meshes = []; g.root.traverse(m => { if (m.isSkinnedMesh && !/Eye/.test(m.userData.mn || '')) meshes.push(m); });
    for (const m of meshes) { const geo = m.geometry, sk = m.skeleton, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, n = geo.attributes.position.count, al = new Float32Array(n);
      const num = sk.bones.map(b => { const r = /Feeler[ABC](\d+)/.exec(b.name); return r ? +r[1] : 0; });
      for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let j = 0; j < 4; j++) { const k = num[si.getComponent(i, j)], ww = sw.getComponent(i, j); if (k) { a += ww * (k - 0.5) / 12; w += ww; } } al[i] = w > 0.5 ? max(0.05, a / w) : 0; }
      geo.setAttribute('aAl', new T.BufferAttribute(al, 1));
      const om = m.material, fm = K.figMat(om.uniforms.map.value, { id: 250, seamOn: 0 }); fm.uniforms.uOm.value.copy(om.uniforms.uOm.value); fm.uniforms.uOo.value.copy(om.uniforms.uOo.value); Object.assign(fm.uniforms, S.FU);
      fm.vertexShader = fm.vertexShader.replace('void main(){', 'attribute float aAl; varying float vAl;\nvoid main(){ vAl = aAl;'); if (fm.vertexShader.indexOf('vAl = aAl') < 0) throw new Error('487: figur-VS');
      const mark = 'col = mix(col, uFlC, uFlK);'; if (fm.fragmentShader.indexOf(mark) < 0) throw new Error('487: figur-FS');
      fm.fragmentShader = 'varying float vAl; uniform float uIg, uIgZ, uEmb, uBlk, uBk, uEmK, uEmZ; uniform vec3 uBodA, uBodB, uBkC, uTr, uMoonF, uGlP, uGlF, uUndF; uniform vec4 uAxS;\n' + fm.fragmentShader.replace(mark, `{ float rd = step(.16, base.r - max(base.g, base.b)) * step(.4, base.r), gd = step(.1, min(base.r, base.g) - base.b) * step(.42, base.g) * (1. - rd), tt = step(.02, vAl);
    /* kantene i teksturen: der det røde møter det mørke, og der gullet slutter. Det er de som lyser: tynne linjer, ikke flater. */
    float er = 0., eg = 0.; for (int i = 0; i < 4; i++) { vec2 o2 = (i == 0 ? vec2(1., 0.) : i == 1 ? vec2(-1., 0.) : i == 2 ? vec2(0., 1.) : vec2(0., -1.)) * uTx * 1.1; vec3 b2 = texture2D(map, vUv + o2).rgb;
      float r2 = step(.16, b2.r - max(b2.g, b2.b)) * step(.4, b2.r), g2 = step(.1, min(b2.r, b2.g) - b2.b) * step(.42, b2.g) * (1. - r2); er = max(er, abs(r2 - rd)); eg = max(eg, abs(g2 - gd)); }
    float rm = step(.74, (1. - max(dot(N, V), 0.)) * (dot(N, uRim) * .5 + .5));   /* en smalere kant enn motorens (rim): han er en mørk form med en tynn strek av lys */
    vec3 dk = mix(uBodA, uBodB, tn) * (.55 + .95 * lum); dk = mix(dk, dk * .45, tt);
    /* lyset i stripa fra revnen (uTr = revnen, uAxS = der stripa treffer hella, radius og styrke): rett ovenfra inne i stripa, og et spredt skjær rundt den */
    vec3 a0 = vec3(uAxS.x, 0., uAxS.y), ad = normalize(uTr - a0), rl = vW - a0; float hh = dot(rl, ad); vec3 pr = rl - ad * hh; float da = length(pr), rr = uAxS.z * (1. - .6 * clamp(hh / length(uTr - a0), 0., 1.));
    float inS = (1. - smoothstep(rr * .8, rr * 1.7, da)) * step(-1., hh), sct = 1. / (1. + da * da * .0045);
    float ml = inS * (.3 + .7 * max(dot(N, normalize(uTr - vW)), 0.)) + .8 * sct * max(dot(N, normalize(vec3(-pr.x, .45 * da + 2., -pr.z))), 0.);
    dk += uMoonF * (.35 + .65 * lum) * floor(clamp(ml * uAxS.w, 0., 1.) * 3. + .5) / 3. * mix(1., .55, tt);
    /* lyset fra den andre siden: fra et punkt (uGlP, under hella: uGlF) og fra disen langt nede (uUndF, alt som vender ned). Rust, i harde trinn. */
    vec3 g2 = uGlP - vW; float gl = floor(clamp(max(dot(N, normalize(g2)), 0.) / (1. + dot(g2, g2) * .0016), 0., 1.) * 3. + .5) / 3., ud = floor(max(-N.y, 0.) * 2. + .6) / 2.;
    dk += (uGlF * gl + uUndF * ud) * (.4 + .6 * lum) * mix(1., .6, tt);
    dk = mix(dk, uRimC * (.5 + .5 * lum), rm * uRimK);
    /* motlyset (uBk): hele omrisset får en smal, kald kant når lyset står bak ham */
    float bk = step(.66, 1. - max(dot(N, V), 0.)) * uBk; dk = mix(dk, uBkC * (.6 + .4 * lum), bk);
    /* gullet er mørk bronse; det som tennes, er kantene: en gyllen strek, og hvitgull når det er varmest. Aldri en lys flate. */
    float igk = uIg * step(uIgZ + 1.6 * (vn3(vO * 1.3) - .5), vO.z) * (1. - tt), ln = max(eg, rm * .8), on = step(.5, igk);
    vec3 bz = mix(vec3(.02, .013, .006), vec3(.07, .046, .015), tn); bz = mix(bz, mix(vec3(.05, .03, .009), vec3(.2, .125, .034), tn) * (.6 + .6 * lum), on); bz += vec3(.34, .24, .1) * uMoonF * floor(clamp(ml * uAxS.w, 0., 1.) * 3. + .5) / 3. + (uGlF * gl + uUndF * ud) * vec3(1., .7, .4); bz = mix(bz, uRimC * vec3(.9, .7, .34), rm * uRimK * (1. - on)); bz = mix(bz, uBkC * vec3(1., .8, .45), bk);
    vec3 go = mix(bz, mix(vec3(.82, .5, .12), vec3(1., .84, .46), step(1.25, igk)), step(.5, igk * ln));
    /* det røde er glør i fire trinn. Stripene på kroppen lyser bare i kantene (tynne linjer); kloa ytterst på en tentakel er rød i seg selv */
    float pu = .5 + .5 * sin(vAl * 30. - uTime * 2.2), eh = (uEmb + uEmK * step(vO.z + 1.3 * (vn3(vO * 1.1) - .5), uEmZ) * step(-2.6, vO.z) * (1. - tt)) * (.55 + .65 * mix(1., pu, tt)), el = max(er, tt), lv = max(floor(clamp(eh, 0., .99) * 4.), tt);
    vec3 ec = lv < .5 ? vec3(.05, .006, .008) : lv < 1.5 ? vec3(.2, .018, .018) : lv < 2.5 ? vec3(.5, .045, .04) : mix(vec3(1., .27, .1), vec3(.86, .13, .06), tt);
    vec3 em = mix(vec3(.035, .004, .006), ec, el);
    vec3 c2 = mix(dk, go, gd); c2 = mix(c2, em, rd); col = mix(c2, uRimC * .7 * rm * uRimK, uBlk); }
  ` + mark); fm.needsUpdate = true; m.material = fm; g.mats['d' + meshes.indexOf(m)] = fm; } };

  /* ---------- GLSL: stedet ---------- */
  /* Tomrommet (en kule som følger kameraet): fiolett-svart oppe, og langt nede en rusten dis med en langsom virvel. uHz: disens styrke · uRev: den andre
     siden tar over (rødere og dypere, etter det store slaget). */
  const SKYF = `varying vec3 vW, vN, vO; varying vec2 vUv;
uniform vec3 uTop, uLow, uHaze, uHaze2; uniform float uHz, uRev; uniform vec4 uWv, uWvA;
${CO}
void main(){ vec3 d = normalize(vO); float y = d.y, az = atan(d.x, -d.z);
  vec3 c = mix(uLow, uTop, smoothstep(-.15, .6, y));
  float hz = smoothstep(.22 + .5 * uRev, -.5, y), band = fbm(vec2(az * 1.6 + uTime * .004, y * 5. + 2.));
  vec2 p = d.xz / max(.3 - y, .12); float r = length(p), a = atan(p.y, p.x);
  float sp = fbm(vec2(a * 1.3 + r * 1.7 - uTime * .02, r * 2.6 - uTime * .012 + 4.)), arms = smoothstep(.42, .8, sp) * smoothstep(.1, -.55, y);
  c += uHaze * hz * (.35 + .65 * band) * uHz + uHaze2 * arms * uHz * (.6 + .8 * uRev);
  c += uHaze * .5 * smoothstep(.0, -.9, y) * uHz;
  float wa = acos(clamp(dot(d, uWv.xyz), -1., 1.)), wr = exp(-pow((wa - uWv.w) / uWvA.y, 2.)); c += uHaze2 * wr * uWvA.x; c *= 1. - .35 * uWvA.x * exp(-pow((wa - uWv.w + 2.2 * uWvA.y) / (1.4 * uWvA.y), 2.));
  gl_FragColor = vec4(c, 1.);
}`;
  /* Stein (hella, blokkene og øyene): flate toner og store former. Lyset: disen nedenfra (uUnd, bare på det som vender ned), måneskinnet i stripa (uAx = aksen,
     uPool = radius og styrke; bare det som vender opp og ligger nær aksen), hans eget lys (uHp, uHpC), lyset fra den andre siden under hella (uGl = x, y, z og
     styrke, uGlC), og en svak kant mot tomrommet. uSh = (x, z, radius, styrke): det av kroppen hans som står i stripa over oss, skygger for lyset.
     Bitene av hella (CHUNK) har vE = hvor nær kanten av biten punktet ligger: der gløder sprekkene når fronten (uCrk = x, z, radius, styrke) har nådd dem. */
  /* RUNDE 4. Lyset fra revnen med hans egen skygge: omrisset av ham sett fra revnen (tSh, tatt for hvert bilde i setCam; uSM = lyskameraets matrise). Bare det som
     ligger under ham (uShTop), er i skyggen. shd(w, r): 0 = lys, 1 = skygge (r = hvor myk kanten er, i skyggekartets mål). */
  const LYS4 = `uniform sampler2D tSh; uniform mat4 uSM; uniform float uShTop, uShK;
float shd1(vec2 s){ return (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) ? 0. : step(.5, texture2D(tSh, s).a); }
float shd(vec3 w, float r){ if (uShK < .01 || w.y > uShTop) return 0.; vec4 q = uSM * vec4(w, 1.); if (q.w <= 0.) return 0.; vec2 s = q.xy / q.w * .5 + .5; float a = shd1(s);
  for (int i = 1; i < 5; i++) { float an = float(i) * 1.5708 + 7. * s.x; a += shd1(s + vec2(cos(an), sin(an)) * r); } return a / 5. * uShK; }
`;
  /* Runde 4: bruddflatene (det som ikke vender opp) er lagdelt stein; lyset fra den andre siden kommer nedenfra på undersiden og bruddflatene, sterkest der han er, og
     i sprekkene er det en tynn, ujevn stripe helt i kanten (før: en jevn neonstrek rundt hver bit, og en rød vask over alt). */
  const STF = `varying vec3 vW, vN, vO; varying vec2 vUv;
#ifdef CHUNK
varying float vE;
#endif
uniform vec3 uCa, uCb, uUnd, uMoonC, uHp, uHpC, uRimV, uGlC, uCrkC; uniform vec4 uPool, uSh, uCrk, uGl; uniform vec2 uAx; uniform float uSc, uTopK;
${CO}
${LYS4}
void main(){
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW);
  float n = vn3(vO * uSc), n2 = vn3(vO * uSc * 3.7 + 7.);
  float side = 1. - smoothstep(.3, .75, abs(N.y)), lay = vn(vec2(vO.y * 2.3 + 1.6 * n, dot(vO.xz, vec2(.31, .27)))), band = smoothstep(.4, .5, lay) * .55 + smoothstep(.66, .74, lay) * .45;
  vec3 base = mix(uCa, uCb, smoothstep(.35, .65, n)) * (.8 + .4 * n2) * mix(1., .55 + .7 * band, side);
  vec3 col = base * uUnd * (floor(max(-N.y, 0.) * 3. + .7) / 3.) * 2.2 + base * vec3(.1, .075, .11);
  float da = distance(vW.xz, uAx) + 1.1 * (vn(vW.xz * .7) - .5), pool = (1. - smoothstep(uPool.x * .5, uPool.x, da)) * uPool.y * smoothstep(0., .35, N.y);
  float sh = max((1. - smoothstep(uSh.z * .55, uSh.z, distance(vW.xz, uSh.xy))) * uSh.w, shd(vW, .006));
  col += base * uMoonC * pool * (1. - sh) * (.7 + .5 * n2) * uTopK;
  col += base * uMoonC * .08 * uPool.y * (1. - sh) * smoothstep(.1, .8, N.y) / (1. + da * da * .012) * uTopK;
  vec3 hv = uHp - vW; col += base * uHpC * (.3 + .7 * max(dot(N, normalize(hv)), 0.)) / (1. + dot(hv, hv) * .004);
  vec3 gv = uGl.xyz - vW; float dn = 1. - smoothstep(.2, .6, N.y), gF = max(dot(N, normalize(gv)), 0.) * dn, gA = uGl.w / (1. + dot(gv, gv) * .006);
  col += base * uGlC * gA * (.08 * dn + 1.1 * gF) * (.75 + .5 * band);
#ifdef CHUNK
  float dc = distance(vO.xz, uCrk.xy) + 1.6 * (vn(vO.xz * .8) - .5), fr = step(dc, uCrk.z), top = step(.5, N.y);
  float hot = vn(vO.xz * 1.9 + vec2(uTime * .23, -uTime * .17)), nearG = 1. / (1. + dot(gv.xz, gv.xz) * .03);
  float ck = smoothstep(.94, .995, vE) * fr * uCrk.w * (.2 + 1.1 * nearG) * smoothstep(.3, .7, hot);
  col = mix(col, uCrkC * (.45 + .65 * hot), min(ck, 1.) * top);
  col += uCrkC * fr * uCrk.w * (1. - top) * side * (.06 + .5 * nearG) * smoothstep(.3, -4., vO.y) * (.45 + .8 * band);
  float fl = fr * (1. - smoothstep(0., 2.6, uCrk.z - dc)) * step(uCrk.z, 29.) * smoothstep(.88, .98, vE) * top;
  col += (uCrkC + vec3(.3, .25, .2)) * fl * 1.2 * min(uCrk.w, 1.);
#endif
  col += uRimV * pow(1. - max(dot(N, V), 0.), 3.) * (.4 + .6 * max(-N.y, 0.));
  col = mix(col, uFogC, fogK(vW));
  gl_FragColor = vec4(col, 1.);
}`;
  /* RUNDE 4. Søylen av måneskinn: lyset fra revnen som støvet i lufta sprer mot øyet, fra revnen til hella. Det han dekker, blir sjakter av skygge i den (skyggekartet):
     masken blir et svart hull i lyset, og kroppen kutter søylen når den går over. En sylinder rundt lysets akse (innsiden tegnes), og langs synsstrålen gjennom den
     samles lyset i fjorten steg. uPil = (radius ved hella, aksens lengde, styrke, 0) · uB0 = der aksen treffer hella · uAxD = aksens retning (opp mot revnen). */
  const PILV = `varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
  const PILF = `varying vec3 vL; uniform vec3 uB0, uAxD, uPilC, uOff; uniform vec4 uPil;
${CO}
${LYS4}
void main(){ vec3 ro = cameraPosition - uOff, rd = vL - ro; float tb = length(rd); rd /= tb;
  vec3 oc = ro - uB0; float ha = dot(oc, uAxD), hd = dot(rd, uAxD); vec3 pp = oc - uAxD * ha, pd = rd - uAxD * hd;
  float Rb = uPil.x * 1.3, A = dot(pd, pd), Bq = dot(pp, pd), Cq = dot(pp, pp) - Rb * Rb, disc = Bq * Bq - A * Cq; if (disc <= 0. || A < 1e-6) discard;
  float sq = sqrt(disc), t0 = max((-Bq - sq) / A, 0.), t1 = min((-Bq + sq) / A, tb); if (t1 <= t0) discard;
  float j = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))), s = 0.;
  for (int i = 0; i < 14; i++) { float t = mix(t0, t1, (float(i) + j) / 14.); vec3 p = ro + rd * t; float h = dot(p - uB0, uAxD); if (h < 0. || h > uPil.y) continue;
    float rr = uPil.x * (1. - .6 * h / uPil.y), da = length(p - uB0 - uAxD * h), k = 1. - smoothstep(rr * .5, rr * 1.15, da); if (k <= 0.) continue;
    vec3 w = p + uOff; float dust = .5 + 1.1 * vn3(vec3(w.x * .45, w.y * .2 - uTime * .11, w.z * .45)) * vn3(vec3(w.x * 1.6, w.y * .7 - uTime * .3, w.z * 1.6));
    float lit = 1.; if (uShK > .01 && w.y < uShTop) { vec4 q = uSM * vec4(w, 1.); lit = 1. - shd1(q.xy / q.w * .5 + .5) * uShK; }
    s += k * dust * lit * mix(1., .4, smoothstep(0., 45., h)); }
  float ph = pow(max(dot(rd, normalize(uB0 + uAxD * uPil.y - ro)), 0.), 3.), a = s / 14. * (t1 - t0) * mix(.55, 1.5, ph) * .085; a = (1. - exp(-1.6 * a)) * .21 * uPil.z;
  gl_FragColor = vec4(uPilC * a * (1. - fogK(ro + rd * t0 + uOff)), 0.);
}`;
  const VSC = `attribute vec3 aR; attribute float aE; varying vec3 vW, vN, vO; varying vec2 vUv; varying float vE;
void main(){ vUv = uv; vO = aR; vE = aE; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vec4 w = m * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Det som lyser selv (revnen, og lyset fra den andre siden under hella): farge, eller en myk skive (uSoft). */
  const EMF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uSoft, uA; ${CO}
void main(){ float a = uA; if (uSoft > .5) { float r = length(vUv * 2. - 1.); a *= (1. - smoothstep(.0, 1., r)) * (.6 + .6 * fbm(vUv * 5. + uTime * .13)); } gl_FragColor = vec4(uC * a, uSoft > .5 ? 0. : 1.); }`;

  /* runde 4: revnen er en åpning: lysest innerst, med mørkere blå lepper mot kanten, og lyset flakker svakt (før: en flat, hvit flis) */
  const TEARF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uSoft, uA; ${CO}
void main(){ float w = .25 + 1.1 * sin(3.1416 * clamp(vO.x / 17. + .5, 0., 1.)), d = abs(vO.y) / max(w, .05), core = 1. - smoothstep(0., .9, d), fl = .82 + .18 * vn(vec2(vO.x * .9 + uTime * .5, uTime * .3));
  vec3 c = mix(vec3(.13, .18, .36), uC, core * core) * fl + vec3(.3, .32, .34) * pow(core, 6.); gl_FragColor = vec4(c * uA, 1.); }`;
  /* ---------- Hella i biter ---------- Omrisset deles i celler rundt frøene (den nærmeste vinner), så hver bit er en egen stein som kan løsne. Biten med treneren
     (0) er den vi står på hele filmen, og biten han stuper gjennom (1), knuses. Hver bit: [frøet x, z]. */
  const SEED = [[0.6, 1.4], [-1.6, -4.4], [-3.9, 1.9], [4.7, 2.4], [2.7, -3.0], [-5.6, -2.6], [6.3, -1.5], [-6.6, 1.4], [1.9, 5.2], [-2.7, 5.3], [5.9, 4.9], [-5.9, 4.9], [1.6, -6.2], [-4.6, -5.6], [5.2, -5.2]];
  const CELLS = (() => { const NV = 34, out = []; for (let i = 0; i < NV; i++) { const a = i / NV * TAU, r = 1 + 0.07 * sin(a * 3 + 2.3) + 0.045 * sin(a * 5 + 1.1) + 0.03 * sin(a * 9 + 0.7); out.push([cos(a) * 8.8 * r, sin(a) * 7.4 * r]); }
    const clip = (P, n, c) => { const R = []; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], da = n[0] * A[0] + n[1] * A[1] - c, db = n[0] * B[0] + n[1] * B[1] - c; if (da <= 0) R.push(A); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const k = da / (da - db); R.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]); } } return R; };
    return SEED.map((s, i) => { let P = out; SEED.forEach((q, j) => { if (j !== i) P = clip(P, [q[0] - s[0], q[1] - s[1]], (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2); });
      let cx = 0, cz = 0; for (const v of P) { cx += v[0]; cz += v[1]; } return { i, P, c: [cx / P.length, cz / P.length], h: 2.2 + 3.6 * rnd(i, 81) * (1 - Math.hypot(s[0], s[1]) / 12) }; }); })();
  /* Runde 4: bruddflater. Kantene på bitene er takkete (punktene langs hver kant forskyves med en funksjon av stedet, så naboene passer i hverandre til hella brekker), og
     sidene er bruddflater i tre bånd med ujevne hyller ned mot kjølen. vnj er definert under (brukes først når bitene bygges). */
  const edgePts = (A, B) => { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, n = max(1, Math.round(L / 0.6)), out = []; let nx = -dz / L, nz = dx / L; if (nx < -1e-6 || (abs(nx) <= 1e-6 && nz < 0)) { nx = -nx; nz = -nz; }
    for (let k = 0; k < n; k++) { const u = k / n, x = A[0] + dx * u, z = A[1] + dz * u, w = sin(PI * u), d = k ? w * (0.6 * (vnj(x * 1.7 + 3.1, z * 1.7, 71) - 0.5) + 0.22 * (vnj(x * 5.9, z * 5.9 + 1.7, 72) - 0.5)) : 0; out.push([x + nx * d, z + nz * d]); } return out; };
  const chunkGeo = (T, cell) => { const pos = [], aR = [], aE = [], c = cell.c, h = cell.h, P = []; cell.P.forEach((A, j) => { for (const q of edgePts(A, cell.P[(j + 1) % cell.P.length])) P.push(q); });
    const n = P.length, put = (v, e) => { pos.push(v[0] - c[0], v[1], v[2] - c[1]); aR.push(v[0], v[1], v[2]); aE.push(e); }, tri = (a, b, d, e) => { put(a, e); put(b, 1); put(d, 1); };
    const ring = (k, y0, y1, sd) => P.map(v => { const kk = k * (0.88 + 0.24 * vnj(v[0] * 0.9 + sd, v[1] * 0.9, 73 + cell.i)); return [c[0] + (v[0] - c[0]) * kk, -h * (y0 + (y1 - y0) * vnj(v[0] * 0.7, v[1] * 0.7 + sd, 74 + cell.i)), c[1] + (v[1] - c[1]) * kk]; });
    const R0 = P.map(v => [v[0], 0, v[1]]), R1 = ring(0.95, 0.08, 0.22, 1.7), R2 = ring(0.8, 0.3, 0.55, 4.3), R3 = ring(0.5, 0.6, 1.05, 8.9), kl = [c[0] + 0.6 * (rnd(cell.i, 86) - 0.5), -h * 1.7, c[1] + 0.6 * (rnd(cell.i, 87) - 0.5)], ct = [c[0], 0, c[1]];
    for (let j = 0; j < n; j++) { const k = (j + 1) % n; tri(ct, R0[k], R0[j], 0);
      for (const [U, D] of [[R0, R1], [R1, R2], [R2, R3]]) { tri(U[j], U[k], D[k], 1); tri(U[j], D[k], D[j], 1); }
      tri(R3[j], R3[k], kl, 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aR', new T.Float32BufferAttribute(aR, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(aE, 1)); g.computeVertexNormals(); return g; };
  const D0 = [CELLS[1].c[0], 0, CELLS[1].c[1]];   /* der han stuper gjennom hella */
  const EDG = (() => { const L = [], seen = {}; for (const c of CELLS) c.P.forEach((A, j) => { const B = c.P[(j + 1) % c.P.length], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], k = Math.round(m[0] * 4) + ':' + Math.round(m[1] * 4); if (seen[k]) L.push(m); seen[k] = 1; });
    return L.sort((a, b) => Math.hypot(a[0] - D0[0], a[1] - D0[2]) - Math.hypot(b[0] - D0[0], b[1] - D0[2])); })();   /* runde 4: sprekkene (kantene to biter deler), nærmest hullet først */

  /* ---------- RUNDE 4: KORN ---------- Partikler med form i stedet for runde prikker (gjennomgangen 10.12: «partiklene er prikker og kuler»). Hvert korn er en liten
     firkant som vender mot kameraet: i fart strekkes den langs farten i bildet (en strek), i ro er den et kantet flak som dreier sakte. Stein er ugjennomsiktig og har
     dybde, så den også kan ligge foran figuren: mørk overalt, og lys bare der lyset er, i søylen av måneskinn og over det røde under hella. Glør (o.emb) er streker
     som kjøles fra hvitgult til rødt og dør. init(i) gir { p, v, s: frø, b: start, l: hengetid eller omløp, z: størrelse i meter, g: akselerasjon opp, r: spinn, d: levetid }.
     o.mode 0: ut, brems og heng (her faller ingenting ned), så driv sakte opp · 1: løsne og akselerer opp (o.loop: i omløp). uPull = (punkt, hvor mye) drar alt mot et punkt,
     uPush = (punkt, meter) dytter alt bort fra et punkt, og uRoar = (punkt, sekunder siden brølet) er trykkbølgen som går ut. Alt er rene funksjoner av tiden. */
  const KORNV = `attribute vec3 aP, aV; attribute vec4 aS, aR; uniform float uTime, uT0, uLoop, uMode, uStr, uMin, uSway; uniform vec4 uPull, uPush, uRoar; varying vec2 vQ; varying vec3 vW; varying float vK, vSd, vSt;
vec3 pAt(float tau){ vec3 p; if (uMode < .5) { float u = min(tau, aS.z), tr = u * (1. - .5 * u / aS.z); p = aP + aV * tr + vec3(0., aR.x * (max(tau - aS.z, 0.) + .15 * tau), 0.); } else p = aP + aV * tau + vec3(0., .5 * aR.x * tau * tau, 0.);
  float sw = uSway * min(tau, 1.5); p.x += sin(tau * 1.3 + aS.x * 40.) * sw; p.z += cos(tau * 1.1 + aS.x * 23.) * sw;
  p += (uPull.xyz - p) * uPull.w * (.25 + .5 * fract(aS.x * 7.31));
  vec3 dp = p - uPush.xyz; float ld = length(dp); p += dp / max(ld, .01) * uPush.w * (.5 + fract(aS.x * 3.17)) / (1. + ld * .03);
  dp = p - uRoar.xyz; ld = length(dp); float b = uRoar.w - ld / 95.; if (b > 0.) p += dp / max(ld, .01) * 4. * (1. - exp(-5. * b)) * (.5 + fract(aS.x * 5.71)) / (1. + ld * .012); return p; }
void main(){ float tau = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = tau / (uLoop > .5 ? aS.z : aR.w); vK = k; vSd = aS.x;
  vec3 p0 = pAt(tau), p1 = pAt(tau - .0333); vec4 m0 = viewMatrix * modelMatrix * vec4(p0, 1.), m1 = viewMatrix * modelMatrix * vec4(p1, 1.); vW = (modelMatrix * vec4(p0, 1.)).xyz;
  vec2 dv = m0.xy - m1.xy; float sp = length(dv), sz = aS.w, w = smoothstep(.35 * sz, 1.4 * sz, sp * uStr), ang = aS.x * 6.2832 + tau * aR.y; vSt = w;
  vec2 dir = normalize(mix(vec2(cos(ang), sin(ang)), dv / max(sp, 1e-5), w) + vec2(1e-5, 0.)), pr = vec2(-dir.y, dir.x);
  float sn = sz * projectionMatrix[1][1] / max(-m0.z, .1), sc = max(1., uMin / max(sn, 1e-6)), hl = .5 * sz * sc + .5 * sp * uStr * w, hw = .5 * sz * sc * mix(1., .55, w);
  vQ = position.xy * 2.; vec2 off = dir * position.y * 2. * hl + pr * position.x * 2. * hw;
  gl_Position = projectionMatrix * vec4(m0.xy + off, m0.z, 1.);
  if (k < 0. || k > 1.) gl_Position = vec4(2., 2., 2., 1.); }`;
  /* lysets kjegle (søylen): 1 inne i stripa, 0 utenfor. Deles av korn og slør. */
  const KJEGLE = `uniform vec3 uB0, uAxD, uOff; uniform vec4 uPil;
float cone(vec3 w){ vec3 rl = w - uOff - uB0; float h = dot(rl, uAxD), da = length(rl - uAxD * h), rr = uPil.x * (1. - .6 * clamp(h / uPil.y, 0., 1.)); return (1. - smoothstep(rr * .7, rr * 1.2, da)) * step(-1., h) * uPil.z; }
`;
  const KORNF = `varying vec2 vQ; varying vec3 vW; varying float vK, vSd, vSt; uniform vec3 uC0, uC1, uMoonC, uGlC; uniform vec4 uGl; uniform float uLit;
${CO}
${LYS4}
${KJEGLE}
void main(){ float d = -1.;
  for (int i = 0; i < 5; i++) { float fi = float(i), an = fi * 1.2566 + vSd * 6.2832 + .9 * (hs(vSd * 91. + fi * 7.3) - .5), r = .6 + .38 * hs(vSd * 57. + fi * 3.1); d = max(d, dot(vQ, vec2(cos(an), sin(an))) - r); }
  if (d > 0.) discard;
  float fa = (1. - smoothstep(.82, 1., vK)) * smoothstep(0., .03, vK); if (fa < bayer(gl_FragCoord.xy)) discard;
  float fac = step(0., dot(vQ, vec2(cos(vSd * 50.), sin(vSd * 50.))) + .3 * (hs(vSd * 13.) - .5));
  vec3 base = mix(uC0, uC1, hs(vSd * 31.)) * mix(.7, 1.2, fac), gv = uGl.xyz - vW; float gA = uGl.w / (1. + dot(gv, gv) * .006);
  vec3 col = base * vec3(.1, .075, .11) + base * uMoonC * cone(vW) * (1. - shd(vW, .004)) * mix(.45, 1.15, fac) * uLit + base * uGlC * gA * mix(1.1, .3, fac);
  col = mix(col, uFogC, fogK(vW)); gl_FragColor = vec4(col, 1.); }`;
  const EMBF = `varying vec2 vQ; varying vec3 vW; varying float vK, vSd, vSt; uniform float uA;
${CO}
void main(){ float x = abs(vQ.x), y = vQ.y, body = (1. - smoothstep(.15, 1., x)) * smoothstep(-1., -.1, y) * (1. - smoothstep(.55, 1., y));
  float heat = clamp(1.15 - vK * 1.25, 0., 1.) * (.75 + .25 * sin(uTime * (9. + 7. * vSd) + vSd * 40.));
  vec3 c = heat > .7 ? mix(vec3(1., .5, .14), vec3(1., .86, .5), (heat - .7) / .3) : heat > .35 ? mix(vec3(.75, .12, .04), vec3(1., .5, .14), (heat - .35) / .35) : mix(vec3(.12, .01, .01), vec3(.75, .12, .04), heat / .35);
  float a = body * uA * smoothstep(0., .03, vK) * (.25 + .75 * heat) * (1. - fogK(vW));
  gl_FragColor = vec4(c * a, 0.); }`;
  const korn = (T, S, n, init, o) => { o = o || {}; const g = new T.InstancedBufferGeometry(), Pp = new Float32Array(n * 3), V = new Float32Array(n * 3), A = new Float32Array(n * 4), R = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { const q = init(i); Pp.set(q.p, i * 3); V.set(q.v || [0, 0, 0], i * 3); A.set([q.s == null ? rnd(i, 77) : q.s, q.b || 0, q.l || 1, q.z || 0.05], i * 4); R.set([q.g || 0, q.r || 0, 0, q.d || 20], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(Pp, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(R, 4)); g.instanceCount = n;
    const c = o.c || ['#34303c', '#4e4858'], u = { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uLoop: K.uv(o.loop ? 1 : 0), uMode: K.uv(o.mode || 0), uStr: K.uv(o.str == null ? 1 : o.str), uMin: K.uv((o.min || 1.2) / 192), uSway: K.uv(o.sway || 0), uPull: S.KU.uPull, uPush: o.loop ? K.uv(new T.Vector4(0, 0, 0, 0)) : S.KU.uPush, uRoar: o.loop ? K.uv(new T.Vector4(0, 0, 0, -1)) : S.KU.uRoar,
      uC0: K.uv(K.u3(c[0])), uC1: K.uv(K.u3(c[1])), uLit: K.uv(o.lit == null ? 1 : o.lit), uA: K.uv(o.a == null ? 1 : o.a), uMoonC: S.LU.uMoonC, uGlC: S.LU.uGlC, uGl: S.LU.uGl, uB0: S.pilU.uB0, uAxD: S.pilU.uAxD, uOff: S.pilU.uOff, uPil: S.pilU.uPil, tSh: S.LU.tSh, uSM: S.LU.uSM, uShTop: S.LU.uShTop, uShK: S.LU.uShK };
    const m = new T.Mesh(g, K.shader(KORNV, o.emb ? EMBF : KORNF, u, o.emb ? Object.assign(K.blend.add(), { side: T.DoubleSide }) : { side: T.DoubleSide })); m.frustumCulled = false; m.U = u; S.scene.add(m); return m; };

  /* ---------- RUNDE 4: SLØR ---------- Støv bak figuren som få, store flak (gjennomgangen: «røyk er bomull»): en ujevn sky med mørk kjerne og kant mot lyset (det røde
     nedenfra, og litt av måneskinnet), som spises opp innenfra når den blir gammel, så den rives i tråder i stedet for å tone jevnt ut. Den farer ut, bremser, og stiger
     (her faller støvet oppover). init(i) gir { p, v, s, b, l: levetid, z: størrelse, g0: hvor stor den er når den fødes (0–1), up: stigning, r: spinn, st: bremsetid }.
     Gjennomsiktige flak kan ikke dekke figuren (motoren legger figuren over omgivelsene etter dybden): støv FORAN ham tegnes i 2D etterpå (puff, under). */
  const SLORV = `attribute vec3 aP, aV; attribute vec4 aS, aR; uniform float uTime, uT0; varying vec2 vQ; varying vec3 vW; varying float vK, vSd, vNr;
void main(){ float tau = uTime - uT0 - aS.y, k = tau / aS.z; vK = k; vSd = aS.x; float u = min(tau, aR.w), tr = u * (1. - .5 * u / aR.w);
  vec3 p = aP + aV * tr + vec3(0., aR.y * tau, 0.); vec4 m0 = viewMatrix * modelMatrix * vec4(p, 1.); vW = (modelMatrix * vec4(p, 1.)).xyz;
  float e = 1. - clamp(k * 1.6, 0., 1.), sz = aS.w * (aR.x + (1. - aR.x) * (1. - e * e)), an = aS.x * 6.2832 + tau * aR.z, c = cos(an), s = sin(an);
  vQ = position.xy * 2.; vec2 off = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * sz; vNr = smoothstep(.8, 2.2, -m0.z / max(sz, .1));
  gl_Position = projectionMatrix * vec4(m0.xy + off, m0.z, 1.); if (k < 0. || k > 1.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const SLORF = `varying vec2 vQ; varying vec3 vW; varying float vK, vSd, vNr; uniform vec3 uCd, uCl, uGlC, uMoonC; uniform vec4 uGl; uniform float uA;
${CO}
${KJEGLE}
float n2(vec2 q){ return .62 * vn(q) + .38 * vn(q * 2.3 + 7.); }
void main(){ float r = length(vQ); if (r > 1.) discard;
  float n = n2(vQ * 1.5 + vSd * 17. + vec2(0., uTime * .06)), nb = n2(vQ * 3.4 + vSd * 31. - vec2(0., uTime * .09));
  float dens = 1.35 * n - 1.15 * r * r - .22 - (.05 + .75 * vK * vK) * (.3 + .9 * nb), a = smoothstep(0., .3, dens) * uA * smoothstep(0., .06, vK) * (1. - smoothstep(.85, 1., vK)) * vNr;
  float thick = smoothstep(.1, .55, dens); vec3 gv = uGl.xyz - vW; float gA = uGl.w / (1. + dot(gv, gv) * .004);
  vec3 col = mix(uCl, uCd, thick) + uGlC * gA * (.2 + .8 * (1. - thick)) * .5 + uMoonC * cone(vW) * .12 * (1. - thick);
  a *= 1. - fogK(vW); gl_FragColor = vec4(col * a, a); }`;
  const slor = (T, S, n, init, o) => { o = o || {}; const g = new T.InstancedBufferGeometry(), Pp = new Float32Array(n * 3), V = new Float32Array(n * 3), A = new Float32Array(n * 4), R = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { const q = init(i); Pp.set(q.p, i * 3); V.set(q.v || [0, 0, 0], i * 3); A.set([q.s == null ? rnd(i, 78) : q.s, q.b || 0, q.l || 4, q.z || 3], i * 4); R.set([q.g0 == null ? 0.3 : q.g0, q.up || 0, q.r || 0, q.st || 1.5], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(Pp, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(R, 4)); g.instanceCount = n;
    const u = { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uA: K.uv(o.a == null ? 0.5 : o.a), uCd: K.uv(K.u3(o.cd || '#0c080c')), uCl: K.uv(K.u3(o.cl || '#2a1a20')), uMoonC: S.LU.uMoonC, uGlC: S.LU.uGlC, uGl: S.LU.uGl, uB0: S.pilU.uB0, uAxD: S.pilU.uAxD, uOff: S.pilU.uOff, uPil: S.pilU.uPil };
    const m = new T.Mesh(g, K.shader(SLORV, SLORF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 4; m.U = u; S.scene.add(m); return m; };
  /* Støv FORAN figuren: ferdigtegnede dotter i 2D (tre former i tre farger: m mørk, r rust, k kald), lagt på bildet etter at 3D er tegnet (REG.fx). */
  let PUF = null; const puffs = () => { if (PUF) return PUF; PUF = {}; const mk = (col, sd) => { const N = 96, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N), d = im.data, c = K.hex(col);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, r2 = u * u + v * v; let n = 0, a = 0.5, f = 2.2; for (let o = 0; o < 4; o++) { n += a * vnj(u * f + 9 + sd, v * f + 4, sd + o); a *= 0.5; f *= 2.05; }
        const dens = 1.5 * n - 1.2 * r2 - 0.3, al = dens <= 0 ? 0 : min(1, dens / 0.34), q = (j * N + i) * 4, sh = 0.7 + 0.6 * n; d[q] = min(255, c[0] * 255 * sh); d[q + 1] = min(255, c[1] * 255 * sh); d[q + 2] = min(255, c[2] * 255 * sh); d[q + 3] = 255 * al * al * (3 - 2 * al); }
      x.putImageData(im, 0, 0); return cv; };
    for (const [n, c] of [['m', '#150c10'], ['r', '#42180f'], ['k', '#161a2a']]) PUF[n] = [mk(c, 11), mk(c, 23), mk(c, 37)]; return PUF; };
  const puff = (kind, i, x, y, r, a, rot) => { if (a <= 0.004 || r < 2 || x < -r || x > 512 + r || y < -r || y > 384 + r) return; const g = C.g, im = puffs()[kind][i % 3]; g.save(); g.globalAlpha = min(1, a); g.translate(x, y); g.rotate(rot || 0); g.scale(1.35, 0.8); g.drawImage(im, -r, -r, 2 * r, 2 * r); g.restore(); };

  /* ---------- Scenen ---------- */
  const vnj = (x, y, s) => { const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), h = (a, b) => rnd(a * 57 + b * 131, s); return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  /* En øy: flat, ujevn topp og tagger under (radius 1; skaleres). */
  const islGeo = (T, sd, deep) => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = min(1, Math.hypot(x, z)), rim = 1 + 0.16 * sin(a * 3 + sd) + 0.1 * sin(a * 7 + sd * 2.1) + 0.06 * sin(a * 13 + sd * 0.7);
      const ny = y >= 0 ? 0.035 * vnj(x * 5 + sd, z * 5, sd) * (1 - rr * rr) : -Math.pow(1 - rr * rr, 0.6) * (0.25 + (deep || 1.4) * Math.pow(vnj(x * 4.2 + sd, z * 4.2 + 7, sd + 1), 2.2)) - 0.03;
      p.setXYZ(i, x * rim, ny, z * rim); }
    g.computeVertexNormals(); return g; };
  /* Blokkene som svever rundt hella: [x, y, z, størrelse]. De nærmeste er satt for hånd (de står i bildene), resten strødd. */
  const BLK = (() => { const L = [[-13, 8.5, -19, 2.6], [9, 9, -20, 1.8], [-20, -3, -6, 3.4], [16, -1.5, -9, 2.2], [-7, 9, -19, 1.2], [21, 9, -24, 4.4], [-26, 12, -30, 5.2], [3, -6, -16, 2.0], [12, 13, 6, 1.5], [-14, 7, 9, 2.4], [-10, 16, -4, 1.1], [7, 19, -12, 1.4]];
    for (let i = 0; i < 26; i++) { const a = rnd(i, 3) * TAU, r = 30 + 80 * Math.pow(rnd(i, 4), 1.3); L.push([cos(a) * r, -30 + 80 * rnd(i, 8), sin(a) * r, 1.2 + 5 * rnd(i, 5) * rnd(i, 6) + (i % 6 === 0 ? 5 : 0)]); } return L.map((b, i) => ({ p: b, s: b[3], i })); })();
  /* Stein som sprenges løs (i omgivelsenes lag: mørke former mot det røde lyset). init(i) gir { p, v, r: spinn, b: forsinkelse, l: tiden til den står, z: størrelse }.
     En bit farer ut, bremser og blir hengende (her faller ingenting ned), og driver sakte videre. rocksAt(m, a, push): a = sekunder siden; push(q) = et ekstra dytt (brølet). */
  const mkRocks = (T, S, n, sd, init) => { const m = new T.InstancedMesh(K.boulder(1, sd, { d: 0, j: 0.38, sy: 0.72 }).geometry, S.rockI, n); m.frustumCulled = false; m.L = []; for (let i = 0; i < n; i++) m.L.push(init(i)); m.dm = new T.Object3D(); m.visible = false; S.scene.add(m); return m; };
  const rocksAt = (m, a, push, pull) => { const d = m.dm; m.visible = a > 0; if (a <= 0) return; m.L.forEach((q, i) => { const b = a - q.b, u = b <= 0 ? 0 : min(b, q.l), tr = u * (1 - 0.5 * u / q.l), k = push ? push(q) : 0, dl = Math.hypot(q.v[0], q.v[2]) || 1;
      d.position.set(q.p[0] + q.v[0] * (tr + k / dl * 3), q.p[1] + q.v[1] * tr + 0.1 * max(0, b - q.l) + 0.4 * k, q.p[2] + q.v[2] * (tr + k / dl * 3)); d.rotation.set(q.r[0] * (tr + k) + i, q.r[1] * tr, q.r[2] * (tr + k) + 2 * i); d.scale.setScalar(b <= 0 ? 1e-5 : q.z);
      if (pull && pull[3] > 0) { const w = pull[3] * (0.25 + 0.5 * rnd(i, 7)); d.position.x += (pull[0] - d.position.x) * w; d.position.y += (pull[1] - d.position.y) * w; d.position.z += (pull[2] - d.position.z) * w; }   /* runde 4: tyngden peker på ham */
      d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; };
  let BRok = false; try { if (G3D.src) Promise.resolve(G3D.src('brendan.glb')).then(u => { BRok = !!u; }, () => {}); } catch (_) {}   /* verktøysidene har ikke PACK: der spør vi motorens kilde når fila lastes */
  const hasBr = () => { if (ord('nobr')) return false; try { return BRok || (typeof PACK !== 'undefined' && !!PACK.man && PACK.man['3d'].f.indexOf('brendan.glb') >= 0); } catch (_) { return false; } };
  const BRH = 2.0;   /* trenerens høyde (litt over en voksen, så han leses på en telefon) */
  const build = (K, T, ar) => { const S = { scene: new T.Scene(), figs: [], T, ar: !!ar }, V3 = (a, b, c) => new T.Vector3(a, b, c), V4 = (a, b, c, d) => new T.Vector4(a, b, c, d);
    /* felles lys for all stein (LU) */
    S.LU = { uUnd: K.uv(K.u3('#3a1410')), uMoonC: K.uv(V3(0.62, 0.74, 1.0)), uAx: K.uv(new T.Vector2(AX[0], AX[1])), uPool: K.uv(V4(4.6, 1, 0, 0)), uSh: K.uv(V4(0, 0, 3, 0)), uHp: K.uv(V3(0, 10, 0)), uHpC: K.uv(V3(0, 0, 0)), uRimV: K.uv(K.u3('#0b0810')), uTopK: K.uv(1),
      uGl: K.uv(V4(0, -9, 0, 0)), uGlC: K.uv(K.u3('#d8402a')), uCrk: K.uv(V4(D0[0], D0[2], 0, 0)), uCrkC: K.uv(K.u3('#ff6a3a')) };
    /* runde 4: skyggekartet (omrisset hans sett fra revnen). Lyskameraet står i revnen og ser ned langs stripa; det står stille, så matrisen settes én gang. */
    { S.sh = K.rt(512, 512); const c = S.lcam = new T.PerspectiveCamera(21, 1, 2, 150); c.position.set(TEAR[0], TEAR[1], TEAR[2]); c.up.set(0, 0, -1); c.lookAt(AX[0], 0, AX[1]); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      Object.assign(S.LU, { tSh: K.uv(S.sh.texture), uSM: K.uv(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), uShTop: K.uv(-1), uShK: K.uv(0) }); }
    const stone = (o, vs, def) => K.shader(vs || VSD, (def || '') + STF, Object.assign({ uCa: K.uv(K.u3(o.a)), uCb: K.uv(K.u3(o.b)), uSc: K.uv(o.sc || 0.3) }, S.LU));
    /* tomrommet */
    { const u = S.SU = { uTop: K.uv(K.u3('#17101f')), uLow: K.uv(K.u3('#2a1826')), uHaze: K.uv(K.u3('#521d14')), uHaze2: K.uv(K.u3('#4a1a12')), uHz: K.uv(1), uRev: K.uv(0), uWv: K.uv(new T.Vector4(0, 0, -1, 0)), uWvA: K.uv(new T.Vector4(0, 0.06, 0, 0)) };
      const m = S.sky = new T.Mesh(new T.SphereGeometry(1, 48, 32), K.shader(VSD, SKYF, u, { side: T.BackSide, depthWrite: false })); m.scale.setScalar(2000); m.frustumCulled = false; m.renderOrder = -20; S.scene.add(m); }
    /* hella i biter */
    S.rockM = stone({ a: '#34303c', b: '#4e4858', sc: 0.5 }); S.rockI = stone({ a: '#34303c', b: '#4e4858', sc: 0.9 }, VSI); S.chM = stone({ a: '#34303c', b: '#4e4858', sc: 0.5 }, VSC, '#define CHUNK\n');
    S.ch = CELLS.map(c => { const m = new T.Mesh(chunkGeo(T, c), S.chM); m.position.set(c.c[0], 0, c.c[1]); m.frustumCulled = false; m.C = c; S.scene.add(m); return m; });
    /* blokkene som svever rundt, og øyene langt borte */
    S.blk = BLK.map(b => { const m = K.boulder(1, 60 + b.i, { d: 1, j: 0.3, sy: 0.6 + 0.5 * rnd(b.i, 7), mat: S.rockM }); m.scale.setScalar(b.s); m.position.set(b.p[0], b.p[1], b.p[2]); m.rotation.set(rnd(b.i, 9) * 6, rnd(b.i, 10) * 6, rnd(b.i, 11) * 6); m.frustumCulled = false; m.B = b; S.scene.add(m); return m; });
    { const geos = [islGeo(T, 1.3), islGeo(T, 4.1), islGeo(T, 7.7)], L = [[-120, 10, -210, 40, 0.1, 0.3, -0.16], [150, 44, -260, 52, -0.08, 1.2, 0.3], [-40, -42, -150, 26, 0.3, 2.0, 0.5], [60, 70, -180, 22, PI * 0.9, 0.4, 0.1], [-210, 60, -120, 46, -0.2, 2.6, 1.2], [230, -30, -110, 34, 0.1, 0, 1.4], [20, 130, -330, 70, PI, 0.7, 0.05], [-90, -70, 60, 30, 0.2, 1.1, -0.3]];
      S.isl = L.map((p, i) => { const m = new T.Mesh(geos[i % 3], S.rockM); m.position.set(p[0], p[1], p[2]); m.scale.set(p[3], p[3] * 0.9, p[3]); m.rotation.set(p[4], p[5], p[6]); m.frustumCulled = false; m.P = p; S.scene.add(m); return m; }); }
    /* revnen (et lysende, taggete sår rett over oss), gløden rundt den, og stripa av måneskinn ned til hella */
    { const sh = new T.Shape(), n = 14, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([(u - 0.5) * 17 + 0.8 * (rnd(i, 21) - 0.5), (0.25 + 1.1 * sin(PI * u) * (0.6 + 0.8 * rnd(i, 22)))]); }
      pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); for (let i = n; i >= 0; i--) sh.lineTo(pts[i][0] + 0.3 * (rnd(i, 23) - 0.5), -pts[i][1] * (0.5 + 0.9 * rnd(i, 24)));
      S.tearU = { uC: K.uv(K.u3('#aebfe8')), uSoft: K.uv(0), uA: K.uv(1) }; const m = S.tear = new T.Mesh(new T.ShapeGeometry(sh), K.shader(VSD, TEARF, S.tearU, { side: T.DoubleSide })); m.rotation.set(PI / 2, 0, 0.5); m.position.set(TEAR[0], TEAR[1], TEAR[2]); m.frustumCulled = false; S.scene.add(m);
      S.haloU = { uC: K.uv(K.u3('#3c4c7c')), uSoft: K.uv(1), uA: K.uv(0.55) }; const h = S.halo = new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(VSD, EMF, S.haloU, Object.assign(K.blend.add(), { side: T.DoubleSide }))); h.scale.setScalar(120); h.rotation.x = PI / 2; h.position.set(TEAR[0], TEAR[1] + 1, TEAR[2]); h.frustumCulled = false; S.scene.add(h);
      S.beam = K.beams(5, i => ({ p: [TEAR[0] + (rnd(i, 31) - 0.5) * 5, TEAR[1], TEAR[2] + (rnd(i, 32) - 0.5) * 1.6], d: [AX[0] - TEAR[0] + (rnd(i, 33) - 0.5) * 2.4, -TEAR[1], AX[1] - TEAR[2] + (rnd(i, 34) - 0.5) * 2.4], l: TEAR[1] + 2, w: 0.7 + rnd(i, 35), w1: 4.5 + 3 * rnd(i, 36), b: 0, s: rnd(i, 37) }), { c: '#6f86c0', a: 0.11, core: 0.1, rise: 0.01 }); S.scene.add(S.beam); }
    /* runde 4: de seks kuttene. Seks øyer rundt ham som brølet deler i to: trykkbølgen når dem (95 m/s), halvdelene glir fra hverandre langs et snitt som peker mot ham, og det
       gløder i snittet og blir stående. I kampen står de delt. [x, y, z, størrelse] */
    S.kut = KUT.map((q, i) => { const g = new T.Group(), r = vn([q[0] - HOME[0], 0, q[2] - HOME[2]]), mk = sg => { const m = K.boulder(1, 300 + i * 2 + (sg > 0 ? 1 : 0), { d: 1, j: 0.34, sy: 0.8, mat: S.rockM }); m.scale.set(q[3], q[3] * 0.8, q[3] * 0.55); m.frustumCulled = false; g.add(m); return m; };
      const a = mk(-1), b = mk(1), sm = new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(VSD, EMF, { uC: K.uv(K.u3('#ff5a2a')), uSoft: K.uv(1), uA: K.uv(0) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); sm.scale.set(q[3] * 3.0, q[3] * 2.6, 1); sm.frustumCulled = false; g.add(sm);
      g.position.set(q[0], q[1], q[2]); g.lookAt(q[0] - r[2], q[1] + 0.2 * (rnd(i, 331) - 0.5), q[2] + r[0]); g.K = { a, b, sm, q, d: Math.hypot(q[0] - HOME[0], q[1] - 12, q[2] - HOME[2]) }; S.scene.add(g); return g; });
    /* runde 4: søylen av måneskinn (se PILF) */
    { const b0 = [AX[0], 0, AX[1]], ax = vs(TEAR, b0), Lc = vl(ax), ad = vn(ax), ge = new T.CylinderGeometry(6.2, 6.2, Lc, 24, 1, false); ge.translate(0, Lc / 2, 0); ge.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(ad[0], ad[1], ad[2]))); ge.translate(b0[0], b0[1], b0[2]);
      S.pilU = { uB0: K.uv(V3(b0[0], b0[1], b0[2])), uAxD: K.uv(V3(ad[0], ad[1], ad[2])), uPilC: K.uv(V3(0.5, 0.62, 0.95)), uOff: K.uv(V3(0, 0, 0)), uPil: K.uv(V4(4.6, Lc, 1, 0)), tSh: S.LU.tSh, uSM: S.LU.uSM, uShTop: S.LU.uShTop, uShK: S.LU.uShK };
      const m = S.pil = new T.Mesh(ge, K.shader(PILV, PILF, S.pilU, Object.assign(K.blend.add(), { side: T.BackSide }))); m.frustumCulled = false; m.renderOrder = 3; S.scene.add(m); }
    /* lyset fra den andre siden under hella (synes gjennom hullet og sprekkene) */
    { S.glowU = { uC: K.uv(K.u3('#c0301c')), uSoft: K.uv(1), uA: K.uv(0) }; const m = S.glow = new T.Mesh(new T.PlaneGeometry(1, 1), K.shader(VSD, EMF, S.glowU, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.scale.setScalar(46); m.rotation.x = -PI / 2; m.position.set(0, -7, -1); m.frustumCulled = false; S.scene.add(m); }
    S.beam2 = K.beams(6, i => ({ p: [D0[0] + (rnd(i, 131) - 0.5) * 2.2, -2, D0[2] + (rnd(i, 132) - 0.5) * 2.2], d: [0.12 * (rnd(i, 133) - 0.5), 1, 0.12 * (rnd(i, 134) - 0.5)], l: 46 + 20 * rnd(i, 135), w: 0.9 + rnd(i, 136), w1: 5 + 4 * rnd(i, 137), b: 0, s: rnd(i, 138) }), { c: '#c8341c', a: 0, core: 0.05, rise: 0.01 }); S.scene.add(S.beam2);
    /* runde 4: kornene (se KORN). Støvet i søylen (stiger sakte og fanger lyset), og gruset som løsner fra hella og akselererer opp: her er «ned» hans */
    S.KU = { uPull: K.uv(V4(0, 0, 0, 0)), uPush: K.uv(V4(0, 0, 0, 0)), uRoar: K.uv(V4(0, 0, 0, -1)) };
    S.mote = korn(T, S, 190, i => { const a = rnd(i, 41) * TAU, r = 4.4 * Math.sqrt(rnd(i, 42)), y = 30 * rnd(i, 43) * rnd(i, 40); return { p: [AX[0] + cos(a) * r + (TEAR[0] - AX[0]) * y / TEAR[1], y, AX[1] + sin(a) * r + (TEAR[2] - AX[1]) * y / TEAR[1]], v: [0.04 * (rnd(i, 44) - 0.5), 0.18 + 0.3 * rnd(i, 45), 0.04 * (rnd(i, 46) - 0.5)], b: 30 * rnd(i, 47), l: 14 + 12 * rnd(i, 48), z: 0.012 + 0.03 * rnd(i, 49) * rnd(i, 39), g: 0.02, r: 0.6 * (rnd(i, 38) - 0.5) }; },
      { loop: 1, mode: 1, c: ['#77809c', '#9aa6c8'], sway: 0.22, min: 1.1, lit: 1.6 });
    S.peb = korn(T, S, 130, i => { const a = rnd(i, 51) * TAU, r = 8.3 * Math.sqrt(rnd(i, 52)), big = i % 11 === 0; return { p: [cos(a) * r, 0.03, sin(a) * r * 0.82], v: [0.03 * (rnd(i, 53) - 0.5), 0.02, 0.03 * (rnd(i, 55) - 0.5)], b: 40 * rnd(i, 56), l: 6 + 7 * rnd(i, 57), z: big ? 0.14 + 0.16 * rnd(i, 58) : 0.03 + 0.07 * rnd(i, 58), g: 0.25 + 0.6 * rnd(i, 54), r: 1.5 * (rnd(i, 59) - 0.5) }; },
      { loop: 1, mode: 1, sway: 0.05, min: 1.3 });
    /* stupet (Q.CRASH): steinen som sprenges opp av hullet og blir hengende, støvet som velter ut av hullet, og støvet som står opp av sprekkene idet de løper ut */
    S.bur = korn(T, S, 360, i => { const a = rnd(i, 61) * TAU, r = 1.9 * Math.sqrt(rnd(i, 62)), sp = 3 + 10 * rnd(i, 63), big = i % 9 === 0; return { p: [D0[0] + cos(a) * r, 0.1, D0[2] + sin(a) * r], v: [cos(a) * sp * (0.3 + rnd(i, 64)), 6 + 24 * rnd(i, 65) * rnd(i, 66), sin(a) * sp * (0.3 + rnd(i, 64))], b: 0.22 * rnd(i, 67), l: 1.1 + 1.9 * rnd(i, 68), z: big ? 0.2 + 0.25 * rnd(i, 69) : 0.035 + 0.11 * rnd(i, 69) * rnd(i, 60), g: 0.05 + 0.12 * rnd(i, 70), r: 5 * (rnd(i, 59) - 0.5), d: 16 }; },
      { t0: Q.CRASH, mode: 0, c: ['#3a3040', '#5a4650'], str: 0.9, min: 1.3 });
    S.dus = slor(T, S, 22, i => { const a = rnd(i, 71) * TAU, r = 0.6 + 3.2 * rnd(i, 72), sp = 2 + 6 * rnd(i, 73); return { p: [D0[0] + cos(a) * r, 0.3 + 0.8 * rnd(i, 74), D0[2] + sin(a) * r], v: [cos(a) * sp, 2 + 9 * rnd(i, 75), sin(a) * sp], b: 0.35 * rnd(i, 76), l: 5.5 + 4 * rnd(i, 77), z: 3.5 + 4.5 * rnd(i, 78), g0: 0.3, up: 0.5 + 0.6 * rnd(i, 79), r: 0.12 * (rnd(i, 80) - 0.5), st: 1.6 + 1.5 * rnd(i, 81) }; }, { t0: Q.CRASH, a: 0.5 });
    S.cd = slor(T, S, 24, i => { const e = EDG[i % EDG.length], d = Math.hypot(e[0] - D0[0], e[1] - D0[2]); return { p: [e[0], 0.2, e[1]], v: [0.4 * (rnd(i, 261) - 0.5), 3 + 4 * rnd(i, 262), 0.4 * (rnd(i, 263) - 0.5)], b: 0.55 * Math.pow(d / 30, 1.43) + 0.05 * rnd(i, 264), l: 4.5 + 3 * rnd(i, 265), z: 1.6 + 1.6 * rnd(i, 266), g0: 0.25, up: 0.35 + 0.4 * rnd(i, 267), r: 0.1 * (rnd(i, 268) - 0.5), st: 2.2 + rnd(i, 269) }; }, { t0: Q.CRASH, a: 0.42, cl: '#241820' });
    /* slaget (Q.HIT): hella rives fra hverandre: stein og støv */
    S.bu2 = korn(T, S, 460, i => { const a = rnd(i, 91) * TAU, r = 9 * Math.sqrt(rnd(i, 92)), sp = 4 + 14 * rnd(i, 93), big = i % 8 === 0; return { p: [cos(a) * r, -0.5 + rnd(i, 94), sin(a) * r * 0.85 - 1], v: [cos(a) * sp * (0.4 + rnd(i, 95)), 5 + 30 * rnd(i, 96) * rnd(i, 97), sin(a) * sp * (0.4 + rnd(i, 95)) - 2], b: 0.3 * rnd(i, 98), l: 1.3 + 2.2 * rnd(i, 99), z: big ? 0.22 + 0.3 * rnd(i, 90) : 0.04 + 0.12 * rnd(i, 90) * rnd(i, 89), g: 0.05 + 0.12 * rnd(i, 88), r: 5 * (rnd(i, 87) - 0.5), d: 16 }; },
      { t0: Q.HIT, mode: 0, c: ['#3a3040', '#6a4c50'], str: 0.9, min: 1.3 });
    S.du2 = slor(T, S, 24, i => { const a = rnd(i, 101) * TAU, r = 3 + 8 * rnd(i, 102), sp = 2 + 8 * rnd(i, 103); return { p: [cos(a) * r, -1 + 2 * rnd(i, 104), sin(a) * r * 0.85 - 2], v: [cos(a) * sp, 2 + 8 * rnd(i, 105), sin(a) * sp], b: 0.5 * rnd(i, 106), l: 7 + 5 * rnd(i, 107), z: 4.5 + 6 * rnd(i, 108), g0: 0.3, up: 0.5 + 0.7 * rnd(i, 109), r: 0.1 * (rnd(i, 110) - 0.5), st: 1.8 + 1.6 * rnd(i, 100) }; }, { t0: Q.HIT, a: 0.5, cl: '#2e181c' });
    /* glørne: streker som stiger fra hullet og fra sprekkene, og kjøles (bare der stein har brukket; før: runde, myke kuler over hele bildet) */
    S.emb = korn(T, S, 150, i => { const c = CELLS[1 + (i % (CELLS.length - 1))], a = rnd(i, 111) * TAU, e = c.P[i % c.P.length], p0 = i % 3 === 0 ? [D0[0] + 2.4 * cos(a) * rnd(i, 112), -0.5, D0[2] + 2.4 * sin(a) * rnd(i, 112)] : [e[0] + 0.3 * (rnd(i, 113) - 0.5), -0.3, e[1] + 0.3 * (rnd(i, 114) - 0.5)];
        return { p: p0, v: [0.5 * (rnd(i, 114) - 0.5), 1.5 + 3.5 * rnd(i, 115), 0.5 * (rnd(i, 116) - 0.5)], b: 7 * rnd(i, 117), l: 2.2 + 2.6 * rnd(i, 118), z: 0.03 + 0.05 * rnd(i, 119), g: 1.2 + 2.5 * rnd(i, 110) }; },
      { loop: 1, mode: 1, emb: 1, str: 1.4, sway: 0.25, min: 1.2 });
    S.rk1 = mkRocks(T, S, 60, 201, i => { const big = i < 8, a = rnd(i, 141) * TAU, sp = big ? 1 + 4 * rnd(i, 142) : 2 + 9 * rnd(i, 142), up = big ? 5 + 11 * rnd(i, 143) : 7 + 26 * rnd(i, 143) * rnd(i, 144), rk = big ? 1 : 3; return { p: [D0[0] + cos(a) * 1.2 * rnd(i, 145), 0.2, D0[2] + sin(a) * 1.2 * rnd(i, 146)], v: [cos(a) * sp, up, sin(a) * sp], r: [rk * (rnd(i, 147) - 0.5), rk * (rnd(i, 148) - 0.5), rk * (rnd(i, 149) - 0.5)], b: 0.02 + 0.22 * rnd(i, 150), l: (big ? 2.2 : 1.5) + 1.8 * rnd(i, 151), z: big ? 0.9 + 1.4 * rnd(i, 152) : 0.22 + 1.1 * rnd(i, 152) * rnd(i, 153) }; });   /* runde 4: de åtte første er tunge stykker av biten han traff */
    S.rk2 = mkRocks(T, S, 96, 202, i => { const big = i < 7, a0 = rnd(i, 161) * TAU, r = 9 * Math.sqrt(rnd(i, 162)), a = Math.hypot(cos(a0) * r + 3.2, sin(a0) * r * 0.84 - 0.6 - 7.4) < (big ? 9 : 4.5) ? PI + rnd(i, 166) * PI : a0, sp = big ? 2 + 7 * rnd(i, 163) : 3 + 15 * rnd(i, 163), up = big ? 5 + 14 * rnd(i, 164) : 5 + 30 * rnd(i, 164) * rnd(i, 165), rk = big ? 1 : 3; return { p: [cos(a) * r, -0.6, sin(a) * r * 0.84 - 0.6], v: [cos(a) * sp, up, sin(a) * sp * 0.9 - 2], r: [rk * (rnd(i, 167) - 0.5), rk * (rnd(i, 168) - 0.5), rk * (rnd(i, 169) - 0.5)], b: 0.3 * rnd(i, 170), l: (big ? 2.8 : 2) + 2.4 * rnd(i, 171), z: big ? 0.9 + 1.1 * rnd(i, 172) : 0.28 + 1.5 * rnd(i, 172) * rnd(i, 173) }; });
    /* slaget: den andre sidens lys skyter opp gjennom alle sprekkene */
    /* runde 2: grus spruter opp der kloa slår (Q.ROLL) og der klørne griper kanten (Q.ACC), og blir hengende (her faller ingenting ned) */
    S.tap = K.pts(60, i => { const j = floor(i / 12), a = rnd(i, 191) * TAU, sp = 0.7 + 2.2 * rnd(i, 192); return { p: [-0.3 + 0.14 * cos(a), 0.05, -2.0 + 0.14 * sin(a)], v: [cos(a) * sp, 1.0 + 3.0 * rnd(i, 193), sin(a) * sp], b: Q.ROLL[j] - Q.ROLL[0] + 0.012 * rnd(i, 194), l: 0.6 + 0.8 * rnd(i, 195), z: 0.5 + 1.0 * rnd(i, 196) }; },
      { t0: Q.ROLL[0], drag: 2.4, px: 26, min: 1.3, c: ['#8a7c92', '#6c6880', '#4a4458'], fade: 0.7, a: 1 }); S.scene.add(S.tap);
    S.rimG = korn(T, S, 72, i => { const j = floor(i / 12), q = rimAt(j, Q.ACC + 0.19 * j), a = rnd(i, 201) * TAU, sp = 0.8 + 2.4 * rnd(i, 202); return { p: [q[0] + 0.2 * cos(a), q[1] + 0.05, q[2] + 0.2 * sin(a)], v: [cos(a) * sp, 1.2 + 3.4 * rnd(i, 203), sin(a) * sp], b: 0.19 * j + 0.015 * rnd(i, 204), l: 0.5 + 0.7 * rnd(i, 205), z: 0.03 + 0.06 * rnd(i, 206), g: 0.1, r: 6 * (rnd(i, 207) - 0.5), d: 6 }; }, { t0: Q.ACC, mode: 0, str: 0.9 });
    /* runde 3: der klørne slår og drar: grus som spruter (og drysser opp: her faller ingenting ned), mørkt støv, og flis av stein */
    S.kg = korn(T, S, 8 * 24 + 2 * 30, i => { if (i < 192) { const e = KEV[floor(i / 24)], a = rnd(i, 211) * TAU, sp = (0.8 + 3.2 * rnd(i, 212)) * e[2]; return { p: [e[1][0] + 0.18 * cos(a), 0.06, e[1][2] + 0.18 * sin(a)], v: [cos(a) * sp, (1.5 + 4.5 * rnd(i, 213)) * e[2], sin(a) * sp], b: e[0] - KT0 + 0.01 * rnd(i, 214), l: 0.45 + 0.7 * rnd(i, 215), z: 0.025 + 0.07 * rnd(i, 216), g: 0.08, r: 6 * (rnd(i, 217) - 0.5), d: 9 }; }
      const j = i - 192, d = KTR[floor(j / 30)], u = (j % 30) / 30, q = vmix(d[2], d[3], sm3(u)), a = rnd(j, 221) * TAU, sp = 0.5 + 1.6 * rnd(j, 222); return { p: [q[0] + 0.12 * cos(a), 0.05, q[2] + 0.12 * sin(a)], v: [cos(a) * sp, 0.8 + 2.4 * rnd(j, 223), sin(a) * sp], b: d[0] + u * d[1] - KT0, l: 0.4 + 0.6 * rnd(j, 224), z: 0.02 + 0.05 * rnd(j, 225), g: 0.08, r: 6 * (rnd(j, 226) - 0.5), d: 9 }; },
      { t0: KT0, mode: 0, str: 0.9 });
    S.kd = K.pts(8 * 4, i => { const e = KEV[floor(i / 4)], a = rnd(i, 231) * TAU, sp = (0.6 + 1.4 * rnd(i, 232)) * e[2]; return { p: [e[1][0] + 0.3 * cos(a), 0.3 + 0.3 * rnd(i, 233), e[1][2] + 0.3 * sin(a)], v: [cos(a) * sp, 0.8 + 1.5 * rnd(i, 234), sin(a) * sp], b: e[0] - KT0 + 0.03 * rnd(i, 235), l: 1.6 + 1.4 * rnd(i, 236), z: 4 + 4 * rnd(i, 237) }; },
      { t0: KT0, drag: 1.6, px: 160, c: ['#3a3040', '#2a2430', '#1c1820'], fade: 0.4, a: 0.14, sz0: 0.4, sz1: 1.4, near: 6 }); S.scene.add(S.kd);
    S.kc = mkRocks(T, S, 8 * 5, 241, i => { const e = KEV[floor(i / 5)], a = rnd(i, 242) * TAU, sp = (1.2 + 3.5 * rnd(i, 243)) * e[2]; return { p: [e[1][0], 0.08, e[1][2]], v: [cos(a) * sp, (2.5 + 5 * rnd(i, 244)) * e[2], sin(a) * sp], r: [6 * (rnd(i, 245) - 0.5), 6 * (rnd(i, 246) - 0.5), 6 * (rnd(i, 247) - 0.5)], b: e[0] - KT0 + 0.01 * rnd(i, 248), l: 0.5 + 0.6 * rnd(i, 249), z: 0.05 + 0.13 * rnd(i, 250) * rnd(i, 251) }; });
    S.beam3 = K.beams(16, i => { const c = CELLS[1 + (i % (CELLS.length - 1))], a = rnd(i, 181) * TAU; return { p: [c.c[0] + cos(a) * 1.6, -2.5, c.c[1] + sin(a) * 1.4], d: [0.3 * c.c[0] / 9 + 0.15 * (rnd(i, 182) - 0.5), 1, 0.3 * c.c[1] / 9 + 0.15 * (rnd(i, 183) - 0.5)], l: 30 + 34 * rnd(i, 184), w: 0.5 + 0.8 * rnd(i, 185), w1: 3 + 5 * rnd(i, 186), b: 0.12 * rnd(i, 187), s: rnd(i, 188) }; }, { c: '#c8341c', a: 0, core: 0.04, rise: 0.12, t0: Q.HIT }); S.scene.add(S.beam3);
    if (ar) return S;
    /* figurene */
    const gl = K.model(MODEL), g = S.gr = K.figure(gl, { id: 250 }); S.scene.add(g.root); S.figs.push(g); dark(K, T, S, g); S.rig = mkRig(T, g); try { measureTents(T, g); } catch (e) { if (dbg()) console.error(e); }
    const fb0 = X.br && X.br.figure && hasBr() ? X.br.figure(K, T, S, { height: BRH, id: 240 }) : null;   /* runde 2: Brendan-standarden (c3/br.js), og bevegelsen i mkTrainer */
    if (fb0) { S.br = fb0; S.brs = fb0.brs; try { S.bk = mkTrainer(T, fb0, S); S.bkLate = fb0.late; } catch (e) { S.bk = null; fb0.late = null; if (dbg()) console.error(e); } }
    else { const gb = K.model('brendan'); if (gb) { const fb = K.figure(gb, { id: 240 }); fb.clear(); fb.apply(); const bx = new T.Box3().setFromObject(fb.root), h = bx.max.y - bx.min.y; S.brs = BRH / (h > 0.1 ? h : 3.1); fb.root.scale.setScalar(S.brs); S.scene.add(fb.root); S.figs.push(fb); S.br = fb;
        /* en smal lyskant: på en liten figur dekker motorens kantlys (terskel 0,56) nesten hele kroppen */
        for (const k in fb.mats) { const m = fb.mats[k], a1 = 'float rim = step(.56, ', a2 = 'rim * uRimK * (1. - .3 * st)'; if (m.fragmentShader.indexOf(a1) < 0 || m.fragmentShader.indexOf(a2) < 0) continue; m.fragmentShader = m.fragmentShader.replace(a1, 'float rim = step(.74, ').replace(a2, 'rim * uRimK * .8 * (1. - .3 * st)'); m.needsUpdate = true; } } }
    return S; };

  /* ---------- Holdningen ---------- slik han svever i spillene: forkroppen reist på skrå, hodet framover og litt ned, buken i en bue og halen opp i en krøll bak.
     Punktene går fra halen til snuten, [fram, opp, til siden] i meter fra midjen, i hans egen ramme (fram = dit han vender). */
  const HOLD = [[-19, 3.4, 4.6], [-16.4, 0.3, 3.7], [-12, -1.8, 1.9], [-6.5, -2.5, 0.2], [-1.2, -1.3, -0.5], [2.6, 2.4, -0.3], [4.8, 7.4, 0.2], [5.6, 12.4, 0.5], [7.6, 15.8, 0.5], [10.8, 15.1, 0.3]];
  const frameOf = yaw => ({ F: [sin(yaw), 0, cos(yaw)], S: [cos(yaw), 0, -sin(yaw)] });
  const holdPts = (A, yaw, k) => { const f = frameOf(yaw); return HOLD.map(p => [A[0] + f.F[0] * p[0] + f.S[0] * p[2] * (k == null ? 1 : k), A[1] + p[1], A[2] + f.F[2] * p[0] + f.S[2] * p[2] * (k == null ? 1 : k)]); };

  /* ---------- Skuespillet: fem tagninger ----------
     Hver tagning er én sammenhengende bevegelse (klippene mellom dem skjuler at han flytter seg): kurven kroppen ligger på (cl), hvor ryggen vender (uw), hvor
     hodet ser (look, lk), tentaklenes form (W: vekter på SHP) og tyngdens retning for dem (gd), og klørne som griper et punkt i verden (claw). Alt er rene
     funksjoner av tiden. Tentaklene følger målene sine med fjærer i verden (én fjær for midten og én for tuppen av hver), regnet per tagning fra litt før klippet. */
  const HOME = [14, 2.0, -44], FYAW = Math.atan2(2.0 - HOME[0], 9.6 - HOME[2]) - 0.95, FH = frameOf(FYAW), EH = [HOME[0] + 5 * FH.F[0], 0, HOME[2] + 5 * FH.F[2]], E0 = [4, 0, -19];   /* der han svever til slutt (midjen), vendt mot oss; søylen i holdningen (brystet); og der han stiger opp av dypet, nær hella */
  const HV = [-0.6, 5.4, -5.2], EYE0 = [TRN[0], 1.8, TRN[2]];   /* der masken henger over oss, og trenerens hode */
  const GA = mkPath([[80, 26, -26], [48, 23, -14], [22, 21, -4], [1, 20, 3.3], [-20, 19.5, 10], [-46, 19, 20], [-74, 17, 40], [-96, 13, 66]]);
  const GB = mkPath([[-70, 12, 30], [-56, 7, 6], [-36, 4.2, -8.5], [-8, 3.2, -13.5], [20, 3.4, -12], [44, 6, -2], [58, 12, 16], [62, 20, 40]]);
  const GC = mkPath([[30, 24, 42], [20, 18, 32], [10, 14, 21], [4, 11.8, 13], [1.0, 11, 8.5]]);
  const GD = mkPath([[19, 128, -27], [14, 80, -18], [10, 46, -12], [6.4, 25, -8.6], [2.8, 13, -6.6], HV, [D0[0], 0, D0[2]], [-1.9, -26, -5.6], [-2.2, -80, -7]]);
  const GH = mkPath(holdPts(HOME, FYAW));
  /* runde 4: oppspillet og brølet. Han bøyer seg fram over avgrunnen og senker hodet mot oss, så ansiktet og tentaklene fyller bildet i kampens vinkel mens kroppen står der den sto */
  const ROARP = [[-19, 0, 4.6], [-16, 3, 3.7], [-11.5, 7, 1.9], [-6, 9, 0.4], [-0.5, 8.6, -0.4], [4.8, 6.4, -0.3], [9.4, 3.4, 0.2], [13.4, 1, 0.5], [17, -0.6, 0.5], [20.4, -1.4, 0.3]], RYAW = FYAW + 0.5;   /* kampens vinkel har ikke plass over ham: han senker hodet mot oss (midt i bildet), med kroppen i en bue bak og over seg */
  const GR = mkPath((() => { const f = frameOf(RYAW); return ROARP.map(q => [HOME[0] + f.F[0] * q[0] + f.S[0] * q[2], HOME[1] + q[1], HOME[2] + f.F[2] * q[0] + f.S[2] * q[2]]); })());
  /* runde 4: lyset hans under hella vandrer (før sto det nesten stille): fra hullet, inn under biten treneren står på, og ut mot kanten der klørne kommer opp */
  const GPK = [[Q.CRASH, [D0[0], -6, D0[2]]], [Q.CRASH + 1.2, [-3.6, -7, -1.2]], [Q.LIFT + 0.1, [-2.2, -6, 2.4]], [Q.LIFT + 0.75, [1.6, -5.5, 2.6]], [Q.ACC + 0.1, [4.4, -6.5, -1.8]], [Q.ACC + 1.0, [3.2, -8, -7.5]], [Q.HIT, [E0[0], -9, E0[2] + 6]]];
  const gpAt = t => { let q = GPK[GPK.length - 1][1]; if (t <= GPK[0][0]) q = GPK[0][1]; else for (let i = 1; i < GPK.length; i++) if (t < GPK[i][0]) { q = vmix(GPK[i - 1][1], GPK[i][1], sm3((t - GPK[i - 1][0]) / (GPK[i][0] - GPK[i - 1][0]))); break; } return [q[0] + 0.5 * sin(t * 1.9), q[1], q[2] + 0.5 * cos(t * 1.9)]; };
  const sWhere = (P, f, s0, s1) => { let b = s0, bd = 1e9; for (let i = 0; i <= 400; i++) { const s = s0 + (s1 - s0) * i / 400, d = abs(f(P.at(s))); if (d < bd) { bd = d; b = s; } } return b; };
  const SA = sWhere(GA, p => p[0] - 1, 40, 140), SB = sWhere(GB, p => p[0] + 13, 20, 110), SHV = GD.sAt[5], SD0 = GD.sAt[6];
  const upY = [0, 1, 0], GDN = [0, -1, 0];
  /* klørne i tagning 3: tre feier over hella på bassen, og den tredje blir hengende foran oss og banker fem ganger på virvelen. [fra, til, punktene tuppen går gjennom] */
  const kf3 = (t, L) => { if (t <= L[0][0]) return L[0].slice(1); for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const a = L[i - 1], b = L[i], k = sm3((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]; } return L[L.length - 1].slice(1); };
  const TAPY = t => { let y = 1.15; for (let i = 0; i < 5; i++) { const a = t - Q.ROLL[i]; if (a > -0.09 && a < 0.11) y = min(y, a < 0 ? mix(1.15, 0.04, sm3((a + 0.09) / 0.09)) : mix(0.04, 0.7 + 0.45 * (i < 4 ? 1 : 0), sm3(a / 0.11))); } return y; };
  const CL3 = [{ k: 1, a: Q.BASS[0] - 0.5, b: Q.BASS[0] + 0.9, p: t => kf3(t, [[Q.BASS[0] - 0.5, 9, 7, 9], [Q.BASS[0] - 0.06, 5.2, 1.3, 2.6], [Q.BASS[0] + 0.3, -1.5, 1.0, -1.2], [Q.BASS[0] + 0.9, -8, 5, -6]]) },
    { k: 4, a: Q.BASS[1] - 0.5, b: Q.BASS[1] + 0.8, p: t => kf3(t, [[Q.BASS[1] - 0.5, -10, 7, 8], [Q.BASS[1] - 0.06, -5.6, 1.2, 0.4], [Q.BASS[1] + 0.3, 1.4, 0.9, -3.6], [Q.BASS[1] + 0.8, 8, 4.5, -8]]) },
    { k: 0, a: Q.BASS[2] - 0.55, b: Q.S4 + 0.6, h: t => sm3(seg(t, Q.BASS[2] - 0.05, Q.BASS[2] + 0.2)) * (1 - sm3(seg(t, Q.S4 - 0.02, Q.S4 + 0.25))), p: t => { const p = kf3(t, [[Q.BASS[2] - 0.55, 0.5, 12, 6], [Q.BASS[2] + 0.02, -0.3, 1.6, -1.9], [Q.BASS[2] + 0.3, -0.3, 1.15, -2.0], [Q.S4 - 0.05, -0.3, 1.15, -2.0], [Q.S4 + 0.6, -0.8, 12, 1]]); if (t > Q.BASS[2] + 0.3 && t < Q.S4) p[1] = TAPY(t); return p; } }];
  /* runde 3: klørne slår ned i hella og drar i den. Han kjenner seg fram: to klør slår ned på hver side av treneren på bassen, graver seg inn og drar seg ut mot kanten
     (g1 → g1b, g2 → g2b); den tredje går over hodet hans, slår ned foran ham (g3) og river seg fire tak nærmere ham på virvelen (st per tak), og rives opp idet masken
     kommer (KRIP, rett før klippet). Hvert slag akselererer ned (u² bortover, u³ ned) og stopper brått i steinen; så synker den litt inn (den er tung). */
  const KG = { a1: [4.6, 4.2, 0.9], g1: [3.6, -0.05, -0.4], g1b: [6.0, -0.04, -1.6], l1: [8.6, 3.6, -3.2], a2: [-4.3, 4.4, 0.6], g2: [-3.4, -0.05, -0.8], g2b: [-5.9, -0.04, -1.9], l2: [-8.6, 3.8, -3.4],
    a3: [0.25, 4.4, 1.0], g3: [0.05, -0.06, -1.3], st: 0.36 }, KRIP = Q.ROLL[4] - 0.12;
  const kStrike = (t, ts, A, G, d) => { const u = c01((t - (ts - d)) / d); return [mix(A[0], G[0], u * u), mix(A[1], G[1], u * u * u), mix(A[2], G[2], u * u)]; };
  const kDig = (G, t, ts) => [G[0], G[1] - 0.05 * Math.exp(-max(0, t - ts) * 16) * c01((t - ts) * 40), G[2]];   /* den synker inn rett etter slaget og kommer litt opp */
  const kP3 = i => [KG.g3[0] + 0.05 * sin(i * 2.1), KG.g3[1], KG.g3[2] + KG.st * i];   /* der kloa står etter hvert tak */
  const kSide = (ts, A, G, Gb, Lf) => t => { if (t < ts - 0.26) return A; if (t < ts) return kStrike(t, ts, A, G, 0.26); if (t < ts + 0.2) return kDig(G, t, ts);
    if (t < ts + 0.85) { const u = sm3((t - ts - 0.2) / 0.65), q = vmix(G, Gb, u); q[1] += 0.03 * sin(u * 23); return q; } const u = c01((t - ts - 0.85) / 0.45); return vmix(Gb, Lf, 1 - (1 - u) * (1 - u)); };
  const CL3N = [{ k: 1, a: Q.BASS[0] - 0.7, b: Q.BASS[0] + 1.35, p: kSide(Q.BASS[0], KG.a1, KG.g1, KG.g1b, KG.l1), w: t => sm3(seg(t, Q.BASS[0] - 0.7, Q.BASS[0] - 0.35)) * (1 - sm3(seg(t, Q.BASS[0] + 1.0, Q.BASS[0] + 1.35))), h: t => sm3((t - Q.BASS[0] + 0.32) / 0.1) * (1 - sm3((t - Q.BASS[0] - 0.85) / 0.12)) },
    { k: 4, a: Q.BASS[1] - 0.7, b: Q.BASS[1] + 1.35, p: kSide(Q.BASS[1], KG.a2, KG.g2, KG.g2b, KG.l2), w: t => sm3(seg(t, Q.BASS[1] - 0.7, Q.BASS[1] - 0.35)) * (1 - sm3(seg(t, Q.BASS[1] + 1.0, Q.BASS[1] + 1.35))), h: t => sm3((t - Q.BASS[1] + 0.32) / 0.1) * (1 - sm3((t - Q.BASS[1] - 0.85) / 0.12)) },
    { k: 0, a: Q.BASS[2] - 0.6, b: KRIP + 0.75, w: t => sm3(seg(t, Q.BASS[2] - 0.6, Q.BASS[2] - 0.3)) * (1 - sm3(seg(t, KRIP + 0.35, KRIP + 0.75))), h: t => sm3((t - Q.BASS[2] + 0.32) / 0.1) * (1 - sm3((t - KRIP - 0.3) / 0.12)),
      p: t => { const ts = Q.BASS[2], RL = Q.ROLL; if (t < ts - 0.24) return KG.a3; if (t < ts) return kStrike(t, ts, KG.a3, KG.g3, 0.24);
        for (let i = 0; i < 4; i++) { const a = RL[i] - 0.17; if (t < a) return i ? kP3(i) : kDig(kP3(0), t, ts); if (t < RL[i]) { const u = (t - a) / 0.17, q = vmix(kP3(i), kP3(i + 1), sm3(u)); q[1] += 0.24 * sin(PI * Math.pow(u, 0.75)); return q; } }
        if (t < KRIP) return kDig(kP3(4), t, RL[3]); const u = c01((t - KRIP) / 0.5); return vmix(kP3(4), [-0.8, 12, 1], 1 - Math.pow(1 - u, 3)); } }];
  /* der det slår (tid, punkt, styrke) og der det drar (start, varighet, fra, til): til grusen, støvet og steinflisene */
  const KEV = [[Q.BASS[0], KG.g1, 1], [Q.BASS[1], KG.g2, 1], [Q.BASS[2], KG.g3, 1.3]].concat([0, 1, 2, 3].map(i => [Q.ROLL[i], kP3(i + 1), 0.7]), [[KRIP + 0.03, kP3(4), 1.15]]), KTR = [[Q.BASS[0] + 0.2, 0.65, KG.g1, KG.g1b], [Q.BASS[1] + 0.2, 0.65, KG.g2, KG.g2b]], KT0 = Q.BASS[0] - 0.05;
  /* klørne i tagning 4, oppspillet: de seks står i en bue rundt og over treneren, som en hånd som skal lukke seg. [tentakel, tuppen, midten av buen] */
  const CAGE = [[0, [6.8, 1.6, -0.4], [9.5, 8.5, -3]], [1, [6.0, 4.9, -2.2], [9, 11.5, -4.5]], [2, [4.3, 7.6, -3.6], [7, 14, -5.5]], [3, [-6.0, 1.8, -0.5], [-9.5, 8.5, -3]], [4, [-5.1, 5.1, -2.2], [-9, 11.5, -4.5]], [5, [-3.3, 7.8, -3.6], [-7.5, 14, -5.5]]];
  /* klørne i tagning 5: de seks hektes over kanten av hella (Q.ACC, én etter én), holder, og river den fra hverandre (Q.HIT) */
  /* runde 2: punktene ligger på ekte biter nær kanten (bitens ytterste hjørne, 0,42 inn mot midten), og følger biten (rimAt) */
  const RIMA = [280, 250, 305, 228, 330, 205], RIM0 = RIMA.map(d => { const a = d * RAD, r = 1 + 0.07 * sin(a * 3 + 2.3) + 0.045 * sin(a * 5 + 1.1) + 0.03 * sin(a * 9 + 0.7), x = cos(a) * 8.8 * r, z = sin(a) * 7.4 * r, l = Math.hypot(x, z); return [x - 0.45 * x / l, 0.1, z - 0.45 * z / l]; });
  const RIMC = RIM0.map(p => { let b = 0, bd = 1e9; SEED.forEach((s, i) => { const d = Math.hypot(p[0] - s[0], p[2] - s[1]); if (d < bd) { bd = d; b = i; } }); return b; });   /* biten hvert punkt ligger på */
  const rimAt = (j, t) => { const c = CELLS[RIMC[j]], o = chunkAt(c, t), p = RIM0[j], v = rotXZ([p[0] - c.c[0], p[1], p[2] - c.c[1]], o[3], o[4]); return [v[0] + c.c[0] + o[0], v[1] + o[1], v[2] + c.c[1] + o[2]]; };
  const RIM = [[1.6, 0.25, -6.7], [-2.2, 0.25, -6.6], [5.0, 0.25, -5.0], [-5.6, 0.25, -4.8], [7.6, 0.25, -2.0], [-7.9, 0.25, -1.6]], RIMK = [2, 5, 1, 4, 0, 3];   /* punktene på kanten, og hvilken tentakel som tar hvert */
  const VIFT = [[25, 13, -14], [50, 12, -18], [75, 11, -16], [155, 13, -13], [130, 12, -19], [105, 11, -17]];   /* runde 4, krona i oppspillet: for hver tentakel vinkelen i bildet (grader, 0 = høyre, 90 = opp), hvor langt ut fra skuldrene (m) og hvor langt mot kameraet (minus = bakover). Opp og bak i ujevne buer, som flammer, aldri ut til sidene eller ned (kontrollen 11.12, bevegelseskortet) */
  const TAKE = [
    { id: 'over', a: 0, b: Q.S2, st(t) { const sH = SA + 10.5 * (t - Q.H2); return { cl: s => GA.at(sH - s), uw: upY, look: vn(vs(TEAR, GA.at(sH))), lk: 0.35 * sm3(seg(t, Q.H1, Q.H2)) * (1 - sm3(seg(t, Q.H2 + 0.6, Q.H2 + 2.4))), W: { slep: 0.88, krone: 0.12 }, gd: GDN }; } },
    { id: 'forbi', a: Q.S2, b: Q.BASS[0], st(t) { const sH = SB + 9.5 * (t - Q.S2 - 0.15), h = GB.at(sH); return { cl: s => { const p = GB.at(sH - s), w = 0.5 * sin(TAU * (s / 26 - t / 5.2)) * c01(s / 14); return [p[0], p[1] + w, p[2]]; }, uw: upY, look: vn(vs([AX[0], 1.5, AX[1]], h)), lk: 0.5 * sm3(seg(t, Q.S2 + 0.6, Q.S2 + 1.8)) * (1 - sm3(seg(t, Q.S2 + 3.4, Q.S2 + 5))), W: { slep: 0.8, krone: 0.2 }, gd: GDN }; } },
    { id: 'klo', a: Q.BASS[0], b: Q.S4, st(t) { const k = sm3(seg(t, Q.BASS[0] - 2.5, Q.BASS[0] + 0.3)), sH = GC.L - 14 * (1 - k) + 1.2 * seg(t, Q.BASS[0], Q.S4) - 6 * sm3(seg(t, Q.S4 - 0.1, Q.S4 + 1.2));
        return { cl: s => GC.at(sH - s), uw: upY, look: vn(vs([AX[0], 0, AX[1]], GC.at(sH))), lk: 0.8, W: { krone: 0.55, heng: 0.45 }, gd: GDN, claw: (t, Tn) => { for (const c of (G1() || OR2() ? CL3 : CL3N)) if (c.k === Tn.k && t > c.a && t < c.b) return { p: c.p(t), hit: c.h ? c.h(t) : 0, w: c.w ? c.w(t) : sm3(seg(t, c.a, c.a + 0.3)) * (1 - sm3(seg(t, c.b - 0.3, c.b))), lift: 0.1 }; return null; }, fk: 2.4 }; } },
    { id: 'maske', a: Q.S4, b: Q.LIFT, st(t) { const dn = sm5(seg(t, Q.S4 - 2.4, Q.S4 + 3.4)), back = sm3(seg(t, Q.CRASH - 1.25, Q.CRASH - 0.5)) * (1 - seg(t, Q.CRASH - 0.15, Q.CRASH - 0.1)), a = t - Q.CRASH + 0.12, dive = a <= 0 ? 0 : a < 0.14 ? 12 * Math.pow(a / 0.14, 2.2) : 12 + 40 * (a - 0.14);
        const sH = SHV - 34 * (1 - dn) + 0.35 * sin(TAU * t / 6.1) * dn - 2.6 * back + dive, h = GD.at(sH), spn = 0;
        return { cl: s => GD.at(sH - s), uw: (dbg() && dbg().uw3) || [-0.12, 0, 1], look: vn(vs(EYE0, h)), lk: 0.9 * sm3(seg(t, Q.S4 + 0.8, Q.S4 + 3.2)) * (1 - sm3(seg(a, -0.12, 0.02))), W: { slor: 1 - spn, spenn: spn }, gd: [0, 1 - 2 * sm3(seg(a, 0, 0.3)), 0], roll: s => 0.3 * sm3(seg(t, Q.B21 + 0.08, Q.B21 + 0.32)) * (1 - sm3(seg(t, Q.B21 + 1.4, Q.B21 + 2.6))) * Math.exp(-s / 9) - 0.5 * back * c01(1 - s / 30) + PI * sm5(seg(a - s / 70, -0.2, 0.42)),
          claw: (t, Tn) => { const c = CAGE[Tn.k], t0 = Q.CRASH - 1.3 + 0.09 * ((Tn.k % 3) * 2 + (Tn.k > 2 ? 1 : 0)); return t > t0 && a < 0.2 ? { p: c[1], mid: c[2], w: sm3(seg(t, t0, t0 + 0.55)) * (1 - sm3(seg(a, -0.04, 0.1))) } : null; } }; } },
    { id: 'opp', a: Q.LIFT, b: 1e9, st(t) { const a = t - Q.HIT, YN = HOME[1] + 16, yN = a < 0 ? (G1() ? mix(-38, -9, sm3(seg(t, Q.ACC - 0.5, Q.HIT - 0.2))) : mix(-38, -15, sm3(seg(t, Q.ACC - 1.5, Q.ACC + 0.15))) + 6 * sm3(seg(t, Q.ACC + 0.15, Q.HIT - 0.2))) : -9 + (YN + 9) * spr(a, 0.62, 0.72), mk = s => sm5((a - 0.45 - 0.02 * s) / 1.1), bk = sm5(seg(a, 0.55, 2.15));
        /* runde 4: svakt før sterkt. Etter reisningen siger han (sag: hodet henger, tentaklene slipper, stripene slukner). Så fyller han brystet (inh: brystet og hodet opp og
           bak, tentaklene ut til det største omrisset), holder, og brøler: brystet først (rundt 9 m bak snuten), hodet 0,085 s etter, og en bølge bakover gjennom kroppen. */
        const env = 1 - 0.6 * sm3(seg(t, Q.NAME - 0.2, Q.NAME + 1.2)), rkS = s => t < Q.ROAR ? 0 : spr(t - Q.ROAR + 0.02 - (s < 9 ? 0.085 * (1 - s / 9) : 0.012 * (s - 9)), 1.5, 0.6) * env, rk = rkS(9);
        const sag = sm3(seg(a, 1.0, 1.7)) * (1 - sm3(seg(t, Q.ROAR - 1.2, Q.ROAR - 0.7))), inh = sm3(seg(t, Q.ROAR - 1.15, Q.ROAR - 0.3)) * (1 - sm3(seg(t, Q.ROAR - 0.02, Q.ROAR + 0.1))), bob = 0.4 * sin(TAU * t / 8.2);
        const trm = inh * 0.1 * sin(TAU * 2.6 * t), wv = t < Q.ROAR ? 0 : 0.4 * Math.exp(-1.6 * (t - Q.ROAR));
        const cx = mix(E0[0], EH[0], bk), cz = mix(E0[2], EH[2], bk), ox = HOME[0] + 5 * FH.F[0] - cx, oz = HOME[2] + 5 * FH.F[2] - cz;
        const S1 = 15, dy = yN - YN, pS = GH.at(GH.L - S1), sw = 1.3 * (1 - sm3(seg(a, 0.6, 2.4)));
        const up4 = t < Q.ROAR ? sm3(seg(a, 1.0, 1.9)) : 1 - (ord('gslutt') ? 1 : 0.34) * sm3(seg(t, Q.ROAR + 0.8, Q.NAME + 0.9));   /* hvor mye han er bøyd fram mot oss (GR): fra han siger, gjennom oppspillet og brølet. 15.12: han retter seg bare en tredel etterpå, så hodet står i bildet mens navnet står (før steg det ut øverst; den gamle slutten bak 'gslutt') */
        const cl = s => { const p = up4 > 0 ? vmix(GH.at(GH.L - s), GR.at(GR.L - s), up4) : GH.at(GH.L - s), k = mk(s), sv = sw * sin(s / 7.5 - 3.2 * a) * c01(s / 10), c = s <= S1 ? [p[0] - ox, p[1] + dy, p[2] - oz] : [pS[0] - ox + sv * FH.S[0], pS[1] + dy - (s - S1), pS[2] - oz + sv * FH.S[2]];
          const r = rkS(s), f = (5.0 * r - 2.6 * inh + 0.9 * sag) * c01(1 - s / 20), up = (1.0 * r + 0.6 * inh - 2.8 * sag) * c01(1 - s / 16), sd = trm * c01(1 - s / 14) + wv * sin(TAU * 6.5 * (t - Q.ROAR) - 0.55 * s) * c01(s / 5) * c01(1 - s / 34);
          return [mix(c[0], p[0] - ox, k) + FH.F[0] * f + FH.S[0] * sd, mix(c[1], p[1] + bob * bk, k) + up, mix(c[2], p[2] - oz, k) + FH.F[2] * f + FH.S[2] * sd]; };
        const h = cl(0), rk0 = rkS(0), spn = sm3(seg(a, -0.05, 0.25)) * (1 - sm3(seg(a, 0.9, 2.0))), kr = sm3(seg(a, 0.9, 2.0)) * (1 - 0.85 * sag) * (1 - inh) * (1 - rk), hg = 0.85 * sag * (1 - inh) * sm3(seg(a, 0.9, 2.0));
        return { cl, sag, lvl: 0.95 * up4, uw: vn([-FH.F[0], 1, -FH.F[2]]), look: vn(va(vn(vs([EYE0[0], EYE0[1] + 3, EYE0[2]], h)), [0, 0.9 * rk0 + 0.4 * inh - 0.8 * sag, 0])), lk: 0.85 * sm3(seg(a, 0.5, 1.6)), W: { slep: max(0, 1 - spn - kr - hg - inh - rk), spenn: spn, vifte: inh * (1 - rk) + 0.45 * rk, krone: kr, heng: hg, brol: 0.55 * rk }, gd: GDN, rw: rk, jaw: 0.35 * hit(t, Q.HIT + 0.1, 1.2) + rk0 + 0.2 * inh,
          claw: (t, Tn) => { const j = RIMK.indexOf(Tn.k), t0 = Q.ACC + 0.19 * j, o = G1();
            /* runde 4: vifta. I oppspillet og brølet står de seks tuppene i en vifte rundt hodet, i bildets plan sett fra kampens kamera: omrisset går fra kant til kant */
            if (t > Q.ROAR - 1.0) { const wF = sm3(seg(t, Q.ROAR - 1.0, Q.ROAR - 0.35)) * (1 - sm3(seg(t, Q.ROAR + 1.0, Q.NAME + 0.6))), th = VIFT[Tn.k][0] * RAD + 0.07 * sin(TAU * 0.9 * t + 1.7 * Tn.k), ro = VIFT[Tn.k][1] * (1 + 0.16 * rk + 0.05 * sin(TAU * 1.4 * t + Tn.k)), c = cl(9);
              return wF > 0 ? { p: [c[0] + (cos(th) * 0.993 - sin(th) * 0.007) * ro - 0.08 * VIFT[Tn.k][2], c[1] + sin(th) * 0.9965 * ro - 0.084 * VIFT[Tn.k][2], c[2] + (cos(th) * 0.08 + sin(th) * 0.084) * ro + 0.993 * VIFT[Tn.k][2]], w: wF, lift: 0.04 } : null; }
            if (!(t > t0 - 0.5 && a < (o ? 0.2 : 0.45))) return null;
            const w = sm3(seg(t, t0 - 0.5, t0)) * (1 - (o ? sm3(seg(a, -0.03, 0.12)) : sm3(seg(a, 0.2, 0.42)))); return { p: o ? RIM[j] : rimAt(j, t), w, hit: o ? 0 : w, lift: 0.22 }; }, fk: 1.5 }; } }];
  const takeAt = t => { let i = 0; for (let j = 0; j < TAKE.length; j++) if (t >= TAKE[j].a) i = j; if (i === 1 && t >= Q.BASS[0] - 0.3 && !G1() && !OR2()) i = 2; return i; };   /* runde 3: tagning 3 fra 0,3 s før bassen */
  /* Stillingen på tidspunktet t i tagning i: kroppen, og målene til tentaklene (midten og tuppen i verden). Husker de siste, for fjærene spør mange ganger. */
  const memo = new Map();
  const poseOf = (i, t) => { const key = i + ':' + Math.round(t * 960) + (G1() ? 'g' : '') + (OR2() ? 'r' : ''); let o = memo.get(key); if (o) return o; const st = TAKE[i].st(t), B = bodyAt(st.cl, st.uw, st.roll, st.look, st.lk, st.lvl), M = [], E = [], Fm = [];
    for (const Tn of TS) { const F = tentBase(B, Tn), sh = shpAt(st.W, Tn), ph = TAU * t / 8.2 + Tn.gi * 2.1 + (Tn.sg < 0 ? 0.9 : 0); let m = toW(F, sh.m, Tn.L, st.gd), e = toW(F, sh.e, Tn.L, st.gd);
      /* livet: de driver sakte, som under vann (parene etter hverandre) */
      const dr = 0.05 * Tn.L; m = vma(m, F.S, dr * 0.5 * sin(ph)); e = va(vma(e, F.S, dr * sin(ph - 1.1)), vm(F.T, dr * 0.7 * sin(ph * 0.6 + Tn.k)));
      const c = st.claw ? st.claw(t, Tn) : null; if (c && c.w > 0) { e = vmix(e, c.p, c.w); let mid = c.mid; if (!mid) { mid = vmix(F.p, c.p, 0.52); mid[1] += c.lift * Tn.L; } m = vmix(m, mid, c.w); }
      M.push(m); E.push(e); Fm.push({ F, sh, cw: c ? c.w : 0, hw: c && c.hit ? c.hit : 0 }); }
    o = { st, B, M, E, Fm }; if (memo.size > 300) memo.clear(); memo.set(key, o); return o; };
  const FOL = TAKE.map((tk, i) => { const t0 = tk.a - 2.2, flat = A => [].concat(...A); return { m: X.follow(t => flat(poseOf(i, t).M), { f: 0.95, z: 0.72, t0 }), e: X.follow(t => flat(poseOf(i, t).E), { f: 0.6, z: 0.6, t0 }), m2: X.follow(t => flat(poseOf(i, t).M), { f: 2.4, z: 0.8, t0 }), e2: X.follow(t => flat(poseOf(i, t).E), { f: 2.0, z: 0.72, t0 }) }; });
  /* Hele figuren på tidspunktet t: stillingen, og tentaklene etter fjærene. En klo som griper, følger målet sitt med en raskere fjær (m2, e2). */
  const figAt = t => { const i = takeAt(t), P = poseOf(i, t), f = FOL[i], m = f.m(t), e = f.e(t), m2 = f.m2(t), e2 = f.e2(t), TD = [], tips = [], ten = [];
    for (const Tn of TS) { const q = Tn.k * 3, Fm = P.Fm[Tn.k], F = Fm.F, w = Fm.cw, o1 = G1(), hw = o1 ? 0 : Fm.hw || 0; let M = [0, 1, 2].map(j => mix(m[q + j], m2[q + j], w)), E = [0, 1, 2].map(j => mix(e[q + j], e2[q + j], w));
      if (hw > 0) { E = vmix(E, P.E[Tn.k], hw); M = vmix(M, P.M[Tn.k], hw); }   /* runde 2: der kloa treffer, er den der målet er, uten etterslep */
      const r0 = toD(F, Fm.sh.r, P.st.gd), M0 = M; if (w > 0 && !o1) M = vmix(M, bowFit(Tn, F, r0, M, E), w); const ph = TAU * t / 8.2 + Tn.gi * 2.1 + (Tn.sg < 0 ? 0.9 : 0);
      const wf = (j, u) => { const wv = (0.07 + 0.16 * (P.st.W.slep || 0)) * u * (1 - 0.8 * w); return va(vm(F.S, wv * sin(ph * 1.7 - 5.5 * u)), vm(F.U, 0.7 * wv * sin(ph * 1.3 - 4.2 * u + Tn.k))); }, hk = vm(P.st.gd, Fm.sh.h * Tn.L * (1 - w));
      TD.push(tentDirs(Tn, F.p, r0, M, E, wf, hk)); tips.push(E); ten.push({ Tn, F, r0, M, M0, E, wv: wf, hk, hw, w }); }
    return { i, P, TD, tips, ten }; };

  /* Bitene av hella over tid: de står til han stuper (rykk og en bølge ut fra hullet), løsner og driver fra hverandre (Q.LIFT), og rives ut og opp (Q.HIT).
     Biten vi står på (0), kastes ikke: den krenger og faller til ro. Gir [dx, dy, dz, rx, rz, synlig]. */
  const chunkAt = (c, t) => { const i = c.i, dx = c.c[0] - D0[0], dz = c.c[1] - D0[2], d = Math.hypot(dx, dz) || 1, a = t - Q.CRASH, a2 = t - Q.HIT, o = [0, 0, 0, 0, 0, 1]; if (a < 0) return o;
    if (i === 1) { o[5] = 0; return o; }
    const ar = a - d / 45, jl = ar > 0 ? Math.exp(-3.2 * ar) * sin(TAU * 2.6 * ar) : 0; o[1] += 0.5 * jl / (1 + d * 0.12); o[3] += 0.07 * jl * dz / d; o[4] -= 0.07 * jl * dx / d;   /* runde 4: 0,22 og 0,03 før */
    const sp = sm3(seg(t, Q.LIFT - 0.4, Q.ACC + 0.6)), rr = Math.hypot(c.c[0], c.c[1]) || 1, k0 = i === 0 ? 0.15 : 1; o[0] += k0 * sp * 0.7 * c.c[0] / rr * (0.5 + rnd(i, 121)); o[2] += k0 * sp * 0.7 * c.c[1] / rr * (0.5 + rnd(i, 122)); o[1] += k0 * sp * (0.5 * rnd(i, 123) - 0.1); o[3] += k0 * sp * 0.12 * (rnd(i, 124) - 0.5); o[4] += k0 * sp * 0.12 * (rnd(i, 125) - 0.5);
    if (a2 > 0) { if (i === 0) { const w = Math.exp(-1.7 * a2) * sin(TAU * 0.9 * a2); o[1] += 0.5 * w; o[3] += 0.1 * w; o[4] += 0.05 * w; }
      else { const L = 3.2 + 2 * rnd(i, 126), u = min(a2, L), tr = u * (1 - 0.5 * u / L), near = c.c[1] > 1.5 ? 0.3 : 1, sp2 = (4 + 9 * rnd(i, 127)) * near, kam = Math.hypot(c.c[0] + 3.2, c.c[1] - 7.4) < 4.8;   /* runde 4 (kam): bitene ved kameraet synker i stedet for å stige foran linsa */
        o[0] += c.c[0] / rr * sp2 * tr; o[2] += c.c[1] / rr * sp2 * tr; o[1] += kam ? -0.9 * tr + 0.1 * sin(t * 0.5 + i) : (2 + 10 * rnd(i, 128)) * near * tr + 0.25 * sin(t * 0.5 + i); o[3] += (rnd(i, 129) - 0.5) * 1.2 * tr * near * near; o[4] += (rnd(i, 130) - 0.5) * 1.2 * tr * near * near; } }
    return o; };

  /* ---------- Treneren (runde 2, Opus 8.12): Brendan-standarden (c3/br.js, G3C.br) med Giratinas tider ----------
     Jazz 8.12: «animasjonene til karakteren som er alt for stiv når han står. Han må også stå på steinene og reagere på det som skjer under han på bakken … Han må treffe
     steinene også.» Han står aldri stivt: han puster (takten følger frykten), vekten går fra fot til fot, hodet leter, og skuldrene trekkes opp når han er redd. Føttene
     står på biten av hella han står på (bit 0): G3C.br regner ham i hellas ro, og biten tar ham med når den rister, krenger og hives. Han holder seg på den hele filmen.
     Hva han gjør, og hvorfor: går inn i lyset og stanser når grusen letter rundt føttene · ser opp langs lyset · følger det som glir over revnen, og snur seg etter det ·
     følger kroppen som glir forbi, med små skritt · dukker for klørne som feier over hella, og for den som går over hodet hans · kjenner hvert slag kloa gjør i steinen ·
     holder pusten og vender seg mot masken · rygger to skritt når øynene åpnes · krymper seg i buret av klør · kastes bakover og tar seg inn når han stuper gjennom
     hella · ser ned på lyset som vandrer under steinen han står på · rykker til når klørne griper kanten · kastes ned i knærne og holder balansen med armene når hella
     rives fra hverandre · reiser seg og ser opp på ham · dekker seg og skyves bakover av brølet · senker armen og ser på ham igjen. Nøkkelen 'stiv' gir runde 1. */
  const BRP = [0.45, 0, 2.0], BY0 = PI, C0C = CELLS[0].c;   /* der han stopper (på bit 0), og retningen han ser da (mot −z) */
  /* bit 0: fra hellas ro til der biten er nå, og tilbake (rotasjonen som three.js sin Euler XYZ med y = 0: først z, så x) */
  const rotXZ = (v, ax, az, inv) => { let x = v[0], y = v[1], z = v[2], c, s, w;
    if (!inv) { c = cos(az); s = sin(az); w = x * c - y * s; y = x * s + y * c; x = w; c = cos(ax); s = sin(ax); w = y * c - z * s; z = y * s + z * c; y = w; }
    else { c = cos(-ax); s = sin(-ax); w = y * c - z * s; z = y * s + z * c; y = w; c = cos(-az); s = sin(-az); w = x * c - y * s; y = x * s + y * c; x = w; } return [x, y, z]; };
  const w2r = (p, t) => { const o = chunkAt(CELLS[0], t); if (!o[0] && !o[1] && !o[2] && !o[3] && !o[4]) return p; const v = rotXZ([p[0] - C0C[0] - o[0], p[1] - o[1], p[2] - C0C[1] - o[2]], o[3], o[4], 1); return [v[0] + C0C[0], v[1], v[2] + C0C[1]]; };
  const mkTrainer = (T, f, S) => {
    const kH = BRH / 1.12, R0 = fn => t => w2r(typeof fn === 'function' ? fn(t) : fn, t);   /* blikkets mål er i verden; G3C.br regner i hellas ro */
    const gEye = t => { const B = poseOf(takeAt(t), t).B; return vma(vma(B.J.Head, B.D.Head, 2.3), B.U.Head, 0.5); }, gTip = k => t => poseOf(takeAt(t), t).E[k];
    const gGlow = t => { const q = gpAt(t); return [q[0], 0, q[2]]; };   /* lyset under hella (gp i act), sett på steinen over det */
    /* vendingene på stedet: [start, varighet, radianer (+ = til venstre)] */
    const TURNS = [[7.35, 1.2, 0.55], [13.25, 1.1, -0.45], [15.55, 1.1, -0.55], [20.2, 1.0, 0.55], [35.95, 0.9, -0.3]], yawAt = t => TURNS.reduce((n, k) => n + k[2] * sm5((t - k[0]) / k[1]), 0);
    /* hofta fram og bak (skjer også i G3C.br som shift): [start, varighet, enheter fram] */
    const SHF = [[18.3, 0.5, -0.12], [22.36, 0.45, -0.15], [27.95, 0.72, -0.3], [39.5, 0.4, -0.12]], shAt = t => SHF.reduce((n, k) => n + k[2] * sm5((t - k[0]) / k[1]), 0);
    /* skrittene: [fot (0 venstre), løft, ned, retning (rad), fram og ut fra der hofta står da, hælen, tåa] → G3C.br sine tall fra stoppunktet */
    const STP = [[1, 3.05, 3.4, 0, -0.04, 0.12, 4, 8],
      [0, 7.4, 7.8, 0.3, 0.03, 0.13, 6, 10], [1, 7.85, 8.3, 0.55, -0.02, 0.12, 6, 10],
      [1, 13.3, 13.7, 0.32, 0, 0.13, 6, 10], [0, 13.75, 14.2, 0.1, 0.03, 0.12, 6, 10],
      [1, 15.6, 16.0, -0.2, 0, 0.14, 6, 10], [0, 16.05, 16.5, -0.45, 0.04, 0.12, 6, 10],
      [0, 18.3, 18.58, -0.45, -0.16, 0.15, -6, 6],
      [0, 20.25, 20.6, -0.15, -0.08, 0.15, 4, 8], [1, 20.65, 21.05, 0.1, 0.02, 0.15, 4, 8],
      [1, 22.38, 22.72, 0.1, -0.12, 0.14, -6, 6],
      [0, 27.97, 28.27, 0.1, -0.1, 0.15, -6, 6], [1, 28.3, 28.62, 0.12, -0.04, 0.16, -6, 6],
      [0, 29.7, 29.95, 0.12, -0.02, 0.2, 2, 6],
      [0, 30.86, 31.1, 0.18, -0.08, 0.27, -4, 6], [1, 31.14, 31.4, 0.14, 0, 0.2, -4, 6],
      [1, 33.25, 33.55, 0.12, 0.04, 0.24, 2, 6],
      [0, 35.35, 35.6, 0.1, 0, 0.24, 2, 6],
      [1, 35.88, 36.12, -0.05, 0.06, 0.3, -4, 6], [0, 36.18, 36.46, -0.18, -0.04, 0.24, -4, 6],
      [1, 37.6, 37.95, -0.2, -0.04, 0.18, 4, 8],
      [1, 39.5, 39.78, -0.22, -0.14, 0.2, -6, 6], [0, 39.85, 40.15, -0.2, -0.05, 0.2, -6, 6]];
    const steps = STP.map(s => { const y = BY0 + s[3], g = s[0] ? -1 : 1, sh = shAt(s[2]), C = [BRP[0] + sin(BY0) * sh, BRP[2] + cos(BY0) * sh], Pf = [C[0] + sin(y) * s[4] + cos(y) * g * s[5], C[1] + cos(y) * s[4] - sin(y) * g * s[5]], d = [Pf[0] - BRP[0], Pf[1] - BRP[2]];
      return [s[0], s[1], s[2], d[0] * sin(y) + d[1] * cos(y), g * (d[0] * cos(y) - d[1] * sin(y)), s[6], s[7], s[3] / RAD]; });
    /* vekten: et sakte skifte fra fot til fot (nervøst og raskere når han er redd), og over på foten som står mens den andre tar et skritt; fram når han ser ned, bak når han viker */
    const bmp = (t, a, b, r) => sm3((t - a) / r) * (1 - sm3((t - b) / r)), lvl = keys => t => { let v = 0; for (const k of keys) if (t >= k[0]) v = k[1]; return v; };
    const FWK = X.follow(lvl([[0, 0], [18.1, -0.03], [21.5, -0.02], [27.9, -0.045], [29.5, -0.03], [32.9, 0.035], [34.15, -0.02], [36.9, 0], [39.0, -0.05], [40.5, -0.02]]), { f: 1.1, z: 0.8, t0: -2 });
    const leanAt = t => { let sd = 0.045 * sin(TAU * t / 6.8 + 0.6) * (1 - 0.55 * sm3(seg(t, 17, 19))) + 0.012 * sin(TAU * t / 2.7 + 1.3) * sm3(seg(t, 20.5, 22.5));
      for (const s of STP) sd += (s[0] ? 1 : -1) * 0.045 * bmp(t, s[1] - 0.22, s[2] - 0.04, 0.16);
      return [sd * kH / 1.786, FWK(t)]; };
    /* pusten: takten (Hz) og dybden i nivåer; fasen er integralet av takten */
    const rampK = (K2, d) => t => K2.reduce((n, k, i) => i ? n + (k[1] - K2[i - 1][1]) * sm3((t - k[0]) / d) : k[1], 0);
    const BRR = rampK([[0, 0.27], [5.6, 0.34], [7.2, 0.42], [10, 0.33], [18.1, 0.55], [21.5, 0.6], [24, 0.62], [27.9, 0.5], [29.4, 0.5], [30.8, 0.62], [33, 0.55], [36, 0.6], [38.5, 0.5], [41, 0.45]], 0.6);
    const BRD = rampK([[0, 0.8], [5.6, 0.9], [7.2, 1.15], [10, 0.95], [18.1, 1.4], [21.5, 0.3], [23.4, 0.8], [27.9, 1.5], [29.4, 0.2], [30.8, 1.6], [33, 1.2], [35.8, 1.6], [38.9, 0.4], [39.5, 1.5], [41, 1.2]], 0.35);
    const PH0 = -3, PDT = 1 / 120, PH = [0]; for (let i = 1, tt = PH0; tt < Q.LEN + 3; i++, tt += PDT) PH.push(PH[i - 1] + TAU * BRR(tt) * PDT);
    const brAt = t => { const x = (t - PH0) / PDT, i = max(0, min(PH.length - 2, floor(x))); return [mix(PH[i], PH[i + 1], c01(x - i)), BRD(t)]; };
    const UPL = [-1.3, 26, -3.9], HOLE = [D0[0], 1.4, D0[2]];
    return X.br.make(T, f, { path: X.br.path([[BRP[0], 0, BRP[2] + 2.0], [BRP[0], 0, BRP[2]]]), s: X.br.mono([[0, 0, 1.0], [1.55, 1.42], [2.35, 1.9], [2.8, 2.0, 0]]), height: BRH,
      steps, shift: SHF, yaw: yawAt, lean: leanAt, breath: brAt,
      act: { crouch: [[1.3, 0.12, 0.6], [2.9, 0, 0.8], [7.0, 0.08, 0.6], [18.1, 0.55], [19.3, 0.5, 0.3], [19.52, 0.85], [20.3, 0.6, 0.5], [21.2, 0.4, 0.8], [22.4, 0.3, 0.6], [27.9, 0.45], [29.5, 0.55, 0.3], [30.78, 0.75], [31.6, 0.5, 0.8], [33.0, 0.55, 0.5], [34.2, 0.5], [35.3, 0.6, 0.3], [35.8, 0.9], [36.9, 0.45, 1.0], [38.0, 0.35, 0.8], [39.02, 0.7], [40.5, 0.45, 1.0]],
        sink: [[19.52, 0.3], [20.2, 0, 0.6], [30.8, 0.35], [31.4, 0, 0.6], [35.8, 1.0], [36.5, 0.5, 0.5], [37.2, 0.1, 0.6], [37.9, 0, 0.5], [39.45, 0.25], [40.0, 0, 0.6]],
        guard: [[18.12, 0.8], [18.75, 0.1, 0.5], [19.38, 0.6], [19.55, 1.0], [20.35, 0.3, 0.5], [21.2, 0, 0.6], [27.92, 0.7], [28.8, 0.2, 0.5], [29.6, 0.45, 0.3], [30.78, 1.0], [31.8, 0.2, 0.6], [32.6, 0, 0.5], [34.2, 0.35], [34.9, 0.1, 0.4], [35.82, 0.2], [36.4, 0.8, 0.35], [37.4, 0.12, 0.6], [39.0, 1.0], [40.9, 0.5, 0.8]],
        flinch: [7.2, 18.14, 19.38, 19.58, 20.19, 20.59, 26.24, 27.92, 29.5, 30.78, 34.2, 34.58, 35.8, 39.0, 39.48],
        tense: [[0, 0.05], [5.6, 0.25, 0.6], [7.15, 0.45], [9.5, 0.3, 1.0], [18.1, 0.8], [21.0, 0.85, 0.3], [24.0, 0.7, 0.8], [27.9, 1.0], [31.6, 0.85, 0.6], [33.0, 0.7, 0.6], [34.2, 0.95], [36.9, 0.8, 0.6], [38.5, 0.75, 0.5], [39.0, 1.0], [40.6, 0.85, 0.8]],
        bal: [[30.85, 0.5], [31.5, 0, 0.5], [33.2, 0.35, 0.2], [33.7, 0, 0.4], [35.3, 0.3, 0.2], [35.8, 1.0], [36.45, 0.2, 0.4], [37.0, 0, 0.5]] },
      gaze: [[-99, 'fram'], [1.25, R0(t => [-0.35, 0.12 + 0.22 * c01(t - 1.25), BRP[2] - 0.55]), 0.6, 0.9], [2.55, R0(t => [1.3, 0.25 + 0.2 * c01(t - 2.5), BRP[2] - 0.8]), 0.5, 0.9], [3.3, R0(UPL), 0.9],
        [5.55, R0(gEye), 0.6], [18.05, R0(t => (OR2() || G1() ? gTip(0) : gTip(1))(t)), 0.18], [19.25, R0(gTip(4)), 0.18], [19.53, 'bort', 0.16], [19.85, R0(gTip(0)), 0.25], [21.45, R0(gEye), 0.8],
        [29.48, R0(gTip(0)), 0.2, 0.9], [29.76, R0(gTip(3)), 0.2, 0.9], [30.06, R0(gEye), 0.3], [30.77, 'bort', 0.16], [31.55, R0(HOLE), 0.5], [32.9, R0(gGlow), 0.5],
        [34.18, R0(gTip(RIMK[0])), 0.18, 0.9], [34.4, R0(gTip(RIMK[1])), 0.18, 0.9], [34.8, R0(gTip(RIMK[3])), 0.2, 0.8], [35.2, R0(t => [BRP[0] - 0.2, 0, BRP[2] - 1.4]), 0.3],
        [35.79, 'bort', 0.16], [36.55, R0(gEye), 0.6], [39.03, 'bort', 0.18], [40.6, R0(gEye), 0.6, 0.7]] }); };
  /* treneren i runde 2: G3C.br i hellas ro, så biten han står på tar ham med */
  const trnNew = (S, t) => { const f = S.br, T = S.T; f.late = S.bkLate; f.root.visible = true; S.bk.act(S, t);
    const o = chunkAt(CELLS[0], t);
    if (o[0] || o[1] || o[2] || o[3] || o[4]) { const q = S.qc || (S.qc = new T.Quaternion()), e = S.ec || (S.ec = new T.Euler()), p = f.root.position, v = rotXZ([p.x - C0C[0], p.y, p.z - C0C[1]], o[3], o[4]);
      p.set(v[0] + C0C[0] + o[0], v[1] + o[1], v[2] + C0C[1] + o[2]); f.root.quaternion.premultiply(q.setFromEuler(e.set(o[3], 0, o[4], 'XYZ'))); }
    S.trn = [f.root.position.x, f.root.position.y, f.root.position.z]; f.set('uMul', [0.9, 0.92, 1.0]); f.set('uKf', [0.05, 0.96, -0.25]); };
  /* treneren i runde 1 (nøkkelen 'stiv'): står i lyset, ser seg om, følger ham med blikket, viker, og krøker seg i trykket */
  const trnOld = (S, t) => { const a1 = t - Q.CRASH, a2 = t - Q.HIT; S.br.late = null;
    { const f = S.br, c0 = chunkAt(CELLS[0], t), look = sm3(seg(t, 3.3, 4.6)) * (1 - sm3(seg(t, Q.S2 - 0.3, Q.S2 + 0.4))) + 0.75 * sm3(seg(t, Q.S4 + 1.6, Q.S4 + 3)) * (1 - sm3(seg(a1, -0.1, 0.3))) + 0.8 * sm3(seg(a2, 0.5, 1.5));
      const yw = PI + 0.5 * sm3(seg(t, 1.0, 2.4)) * (1 - sm3(seg(t, 2.6, 3.6))) + (t >= Q.S2 && t < Q.BASS[0] ? mix(0.75, -0.6, sm3(seg(t, Q.S2 + 0.4, Q.BASS[0] - 0.6))) : 0) - 0.12 * sm3(seg(a2, 0.3, 1.2));
      const back = 0.9 * sm3(seg(t, Q.B21, Q.B21 + 0.5)) + 0.5 * sm3(seg(a1, 0, 0.25)), br = max(sm3(seg(a1, -0.02, 0.2)) * (1 - sm3(seg(a1, 1.2, 2.4))), sm3(seg(a2, -0.02, 0.2)) * (1 - sm3(seg(a2, 0.7, 1.6))), t >= Q.ROAR ? sm3(seg(t, Q.ROAR, Q.ROAR + 0.25)) * (1 - 0.7 * sm3(seg(t, Q.ROAR + 1.3, Q.ROAR + 2.4))) : 0, hit(t, Q.BASS[2], 0.9) * 0.5);
      const stp = sm3(seg(t, Q.B21, Q.B21 + 0.5)) * (1 - sm3(seg(t, Q.B21 + 0.5, Q.B21 + 0.7))), p = [TRN[0] + c0[0], c0[1] - 0.05 * br * S.brs, TRN[2] + c0[2] + back]; S.trn = p;
      f.root.visible = true; f.root.position.set(p[0], p[1] + 0.04 * sin(PI * stp), p[2]); f.root.rotation.set(c0[3], yw, c0[4]); f.root.scale.setScalar(S.brs);
      f.add({ '*ArmA': [0, 0, -1.25], RThigh: [0, -0.4 * stp - 0.5 * br, 0], LThigh: [0, 0.25 * stp - 0.5 * br, 0], RLeg: [0, 0.5 * stp + 0.9 * br, 0], LLeg: [0, 0.9 * br, 0], RArmA: [0, -0.1 - 0.25 * br, 0], RForeArm: [0, -0.2 - 0.3 * br, 0], LArmA: [0, -1.0 * br, 0.1], LForeArm: [0, -0.15 - 1.5 * br, 0],
        Spine1: [0, -0.3 * br + 0.06 * look, 0], Spine2: [0, -0.2 * br + 0.1 * look, 0], Neck: [0, 0.22 * look - 0.1 * br, 0], Head: [0, 0.45 * look - 0.25 * br, 0] }, 1);
      f.set('uMul', [0.9, 0.92, 1.0]); f.set('uKf', [0.05, 0.96, -0.25]); } };
  const act = (S, t) => { const T = S.T, D = dbg(), g = S.gr, U = K.U(), L = S.LU, A = S.SU; K.far(2600);
    const a1 = t - Q.CRASH, a2 = t - Q.HIT, rv = S.ar ? 1 : max(0.5 * sm3(seg(a1, 0.25, 2.2)), sm3(seg(a2, 0.1, 1.4))),   /* runde 4: rusten tar halve bildet alt etter stupet, nedenfra */
      AO = S.ar ? S.AO || { p2: 0, fa: -1, fk: 0 } : null, p2 = AO ? AO.p2 : 0, ff = AO && AO.fa >= 0 ? Math.exp(-1.4 * AO.fa) : 0;
    U.uFog.value.set(90, 700, 0.92); U.uDisB.value = 0.5; U.uFogC.value.setRGB(mix(0.13, 0.12, rv), mix(0.072, 0.05, rv), mix(0.105, 0.055, rv));
    { const fl = S.ar ? 0 : a2 > 0 ? Math.exp(-0.7 * a2) : 0, fl1 = S.ar || a1 <= 0 ? 0 : Math.exp(-a1 / 0.4), chg = S.ar ? 0 : CHG(t);   /* fl1: i stupet lyser den andre siden opp bak ham et øyeblikk (han og hella svarte mot rødt) */
      A.uRev.value = S.ar ? 0.6 : max(rv * (0.55 + 0.45 * fl), 0.7 * fl1); A.uHz.value = S.ar ? (0.78 + 0.25 * p2 + 0.2 * ff) * 0.8 : mix(1, 0.78, c01(rv * 2)) + 0.5 * fl + 1.1 * fl1 + 0.3 * chg; lc(A.uHaze, '#521d14', p2 > 0.5 ? '#7a1c0c' : '#64200f', rv); }
    /* lyset i stripa: kveles i oppspillet før stupet, og kommer svakere tilbake når støvet har lagt seg */
    const choke = S.ar ? 0 : sm3(seg(t, Q.CRASH - 1.0, Q.CRASH - 0.35)) * (1 - 0.6 * sm3(seg(a1, 0.5, 2.5))), pl = (1 - 0.88 * choke) * (1 - 0.3 * rv) * (1 - p2);
    /* runde 4: revnen gror igjen etter stupet: stripa av måneskinn smalner til en tråd (slik står den i navnebildet og i kampen, og den slukner først i raseriet) */
    const tk = S.ar ? 1 : sm3(seg(t, Q.CRASH + 0.4, Q.HIT + 1.2)), PR = 4.6 * (1 - 0.8 * tk), fw = S.ar ? 0 : sm3(seg(t, Q.CRASH - 1.1, Q.CRASH - 0.2));   /* fw: forvarselet før stupet */
    L.uPool.value.set(PR, pl, 0, 0); S.beam.material.uniforms.uA.value = 0.1 * pl * (1 - tk); if (S.pil) { S.pilU.uPil.value.x = PR; S.pilU.uPil.value.z = pl * Math.pow(4.6 / PR, 1.3); S.pilU.uOff.value.copy(S.pil.position); } if (S.FU) S.FU.uAxS.value.z = PR; S.tearU.uA.value = 1; S.haloU.uA.value = 0.55 * (0.4 + 0.6 * pl);
    /* sprekkene og lyset under hella */
    const ck = S.ar ? 0.45 + 0.5 * p2 + 1.2 * ff + 0.4 * AO.fk : a1 < 0 ? 0 : 1.0 * Math.exp(-1.2 * a1) + 0.4 + 0.5 * sm3(seg(t, Q.LIFT, Q.ACC)) + (a2 > 0 ? 1.3 * Math.exp(-0.9 * a2) : 0.5 * sm3(seg(t, Q.ACC, Q.HIT)));
    L.uCrk.value.set(D0[0], D0[2], S.ar ? 99 : a1 < 0 ? 5.5 * fw : 30 * Math.pow(c01(a1 / 0.55), 0.7), a1 < 0 && !S.ar ? 0.3 * fw : ck);   /* runde 4: hårfine røde sprekker under ham før stupet (forvarselet) */
    const gk = S.ar ? 0.4 + 0.5 * p2 + 0.8 * ff : a1 < 0 ? 0.15 * fw : 0.9 * Math.exp(-a1 / 0.5) + 0.55 * sm3(seg(a1, 0.05, 0.4)) + 0.35 * sm3(seg(t, Q.LIFT, Q.ACC)) + (a2 > 0 ? 1.5 * Math.exp(-0.8 * a2) + 0.25 : 0.4 * sm3(seg(t, Q.ACC, Q.HIT))), gp = S.ar ? [1.5 * sin(t * 1.9), -6, -1 + 1.5 * cos(t * 1.9)] : gpAt(t);
    L.uGl.value.set(gp[0], gp[1], gp[2], gk * 0.75); S.glowU.uA.value = 0.22 * gk;   /* runde 4: den myke skiva under hella er dempet (0,5 før): lyset ligger på bruddflatene */ S.glow.position.set(gp[0], -7, gp[2]);
    S.beam2.material.uniforms.uA.value = S.ar ? 0.04 + 0.05 * p2 + 0.2 * ff : a1 < 0 ? 0 : 0.25 * Math.exp(-1.5 * a1) * sm3(seg(a1, 0.02, 0.16)) + 0.55 * sm3(seg(a1, 0.75, 1.25)) * (1 - 0.6 * sm3(seg(t, Q.LIFT, Q.HIT))) + 0.08 + (a2 > 0 ? 0.3 * Math.exp(-1.2 * a2) : 0); S.beam2.visible = S.ar || a1 > 0;   /* runde 4: når halen er gjennom (0,9 s), står lyset fra hans side opp der måneskinnet falt ned */
    S.beam3.material.uniforms.uA.value = S.ar ? 0.03 + 0.06 * p2 + 0.25 * ff : a2 < 0 ? 0 : 0.8 * Math.exp(-0.75 * a2) + 0.07; S.beam3.visible = S.ar || a2 > 0;
    { const ra = t - Q.ROAR, pu = q => { const d = Math.hypot(q.p[0] + q.v[0] * q.l * 0.5 - HOME[0], q.p[2] + q.v[2] * q.l * 0.5 - HOME[2]), b = ra - d / 95; return S.ar ? (AO.fa >= 0 ? 0.5 * sin(min(AO.fa, 1.8) / 1.8 * PI) : 0) + 0.5 * p2 * (0.6 + 0.4 * sin(t * 0.3 + q.z * 9)) : b <= 0 ? 0 : (1 - Math.exp(-5 * b)) * (0.5 + 0.5 * Math.exp(-0.5 * b)); };
      /* runde 4: tyngden peker på ham. Et halvt sekund før slaget faller alt som henger, mot ham, og så slynges det ut */
      const pw = S.ar ? 0 : a2 < 0 ? 0.5 * Math.pow(seg(t, Q.HIT - 0.6, Q.HIT), 3) : 0.5 * Math.exp(-9 * a2), fl2 = S.ar || a2 <= 0 ? 0 : 1 - Math.exp(-3 * a2);
      S.KU.uPull.value.set(E0[0], -8, E0[2], pw); S.KU.uPush.value.set(E0[0], -4, E0[2], 6 * fl2); { const h = S.B ? S.B.J.Head : HOME; S.KU.uRoar.value.set(h[0], h[1], h[2], S.ar || ra < 0 ? -1 : ra); }
      rocksAt(S.rk1, S.ar ? 40 : a1, q => pu(q) + fl2, [E0[0], -8, E0[2], pw]); rocksAt(S.rk2, S.ar ? 40 : a2, pu); }
    S.ch.forEach(m => { const o = chunkAt(m.C, S.ar ? Q.NAME + 3 : t); m.visible = !!o[5]; m.position.set(m.C.c[0] + o[0], o[1], m.C.c[1] + o[2]); m.rotation.set(o[3], 0, o[4]); });
    S.blk.forEach(m => { const b = m.B; m.position.set(b.p[0] + 0.5 * sin(t * 0.11 + b.i), b.p[1] + 0.6 * sin(t * 0.17 + b.i * 1.7), b.p[2]); m.rotation.y = rnd(b.i, 10) * 6 + t * 0.01 * (b.i % 2 ? 1 : -1); });
    S.tap.visible = !S.ar && !G1() && OR2() && t > Q.ROLL[0] - 0.05 && t < Q.S4 + 2;
    { const on = !S.ar && t > KT0 && t < Q.CRASH; S.kg.visible = on; S.kd.visible = on && t < Q.S4 + 5; rocksAt(S.kc, on ? t - KT0 : -1); } S.rimG.visible = !S.ar && t > Q.ACC - 0.05 && t < Q.HIT + 5;
    S.bur.visible = S.dus.visible = S.cd.visible = !S.ar && a1 > 0; S.bu2.visible = S.du2.visible = !S.ar && a2 > 0; S.emb.visible = S.ar || a1 > 0.2;
    /* runde 4: de seks kuttene (se build), og bryterne for det som koster mest: 'nosoyle' (søylen og skyggen fra revnen), 'noslor' (støvflakene), 'nokutt' (øyene deles ikke) */
    { const ra = t - Q.ROAR, nk = ord('nokutt'); S.kut.forEach((g, i) => { const k = g.K, tau = nk ? -1 : S.ar ? 30 : ra - k.d / 95, o = tau > 0 ? 1 - Math.exp(-0.8 * tau) : 0, s = k.q[3], z0 = 0.24 * s, gap = tau > 0 ? s * (0.04 + 0.2 * o) + 0.04 * min(tau, 8) : 0;
        k.a.position.set(0, 0.06 * o * s, -(z0 + gap)); k.b.position.set(0, -0.04 * o * s, z0 + gap); k.a.rotation.x = -0.14 * o; k.b.rotation.x = 0.14 * o; g.position.y = k.q[1] + 0.8 * sin(t * 0.13 + i * 1.7);
        k.sm.material.uniforms.uA.value = tau > 0 ? (1.4 * Math.exp(-2.4 * tau) + 0.6) * min(1, tau * 10) : 0; }); }
    if (ord('nosoyle')) { S.pil.visible = false; L.uShK.value = 0; } else S.pil.visible = true; if (ord('noslor')) S.dus.visible = S.cd.visible = S.du2.visible = false;
    S.sky.position.copy(K.camPos());
    if (D && D.bg) { lc(A.uTop, D.bg, D.bg, 0); lc(A.uLow, D.bg, D.bg, 0); A.uHz.value = 0; U.uFog.value.set(900, 4000, 0); U.uDisB.value = 0; for (const m of S.scene.children) if (m !== S.sky && m !== (g && g.root)) m.visible = false; }
    L.uSh.value.set(0, 0, 3, 0); L.uHpC.value.set(0, 0, 0); L.uShK.value = 0;
    if (S.ar || !g) return;
    /* figuren */
    U.uGlow.value = 0; U.uShC.value.setRGB(0.045, 0.055, 0.09); U.uKeyC.value.setRGB(0.7 * pl + 0.07, 0.82 * pl + 0.07, 1.08 * pl + 0.09); U.uRimC.value.setRGB(0.36, 0.44, 0.66); U.uRimK.value = 0.9;
    const tt = D && D.t != null ? D.t : t, G = D && D.lab ? null : figAt(tt), F = S.FU;
    if (G) { const B = G.P.B, st = G.P.st; poseFig(S, B, G.TD); if (!G1()) fixTips(S, G); S.B = B; S.tips = G.tips; S.tk = G.i; S.tipW = k => clawTip(g, TS[k]);
      { const fl = (st.W.brol || 0) + 0.5 * (st.W.spenn || 0); for (const [n, sw, dn] of [['A', 0.5, 0.3], ['B', 0.62, 0.34], ['C', 0.75, 0.3]]) g.add({ ['LThigh' + n]: [0, sw * (1 - 0.9 * fl), -dn * (1 - 1.4 * fl)], ['RThigh' + n]: [0, -sw * (1 - 0.9 * fl), dn * (1 - 1.4 * fl)] }, 1); }
      if (st.jaw) g.add({ Jaw: [0, -1.05 * st.jaw, 0] }, 1);
      /* kantlyset på ham kommer fra revnen (kaldt), og fra den andre siden når den har tatt over (rust) */
      const hd = B.J.Head, tr = vn(vs(TEAR, hd)); U.uRim.value.set(tr[0] * 0.6 - 0.5, tr[1] * 0.6 + 0.25, tr[2] * 0.6 - 0.4).normalize(); U.uKey.value.set(0.1, 0.95, 0.2).normalize();
      const rc = [mix(0.36, 0.78, rv), mix(0.44, 0.5, rv), mix(0.66, 0.46, rv)]; U.uRimC.value.setRGB(rc[0], rc[1], rc[2]);   /* runde 4: kanten blir blek og litt varm, ikke rust (0,9 · 0,42 · 0,2 før): det røde står der det lyser selv */
      /* runde 4: treneren står i skyggen hans når kroppen er mellom ham og revnen (strålen fra hodet hans mot revnen mot hvert ledd) */
      { const H = [BRP[0], 1.7, BRP[2]], d = vn(vs(TEAR, H)); let s = 0; for (const n in B.J) { const r = vs(B.J[n], H), al = vd(r, d); if (al < 3) continue; s = max(s, 1 - sm3(seg(vl(vs(r, vm(d, al))), 1.5, 3.8))); }
        S.trSh = s; const kl = pl * (1 - 0.85 * s); U.uKeyC.value.setRGB(mix(0.7 * kl + 0.07, 0.46, tk), mix(0.82 * kl + 0.07, 0.17, tk), mix(1.08 * kl + 0.09, 0.13, tk)); U.uKey.value.set(0.1, mix(0.95, -0.7, tk), 0.2).normalize(); }   /* når tråden er alt som er igjen, lyses han og treneren nedenfra av det røde */
      /* skyggen hans i stripa: det leddet som står nærmest lysets akse over hella */
      { let bd = 1e9, bp = null; for (const n in B.J) { const p = B.J[n]; if (p[1] < 2) continue; const k = p[1] / TEAR[1], ax = AX[0] + (TEAR[0] - AX[0]) * k, az = AX[1] + (TEAR[2] - AX[1]) * k, d = Math.hypot(p[0] - ax, p[2] - az); if (d < bd) { bd = d; bp = [p[0] - (ax - AX[0]), p[2] - (az - AX[1])]; } }
        S.shade = bp ? 1 - sm3(seg(bd, 3, 9)) : 0;
        /* runde 4: skyggen er omrisset hans (skyggekartet, tatt i setCam). uShTop: det øverste av ham som står i lyset; alt under det kan ligge i skyggen. */
        let top = -1; const inL = q => { const k = c01(q[1] / TEAR[1]), d = Math.hypot(q[0] - (AX[0] + (TEAR[0] - AX[0]) * k), q[2] - (AX[1] + (TEAR[2] - AX[1]) * k)); if (d < 20 * (1 - k) + 5) top = max(top, q[1] + 2.5); };
        for (const n in B.J) inL(B.J[n]); for (const q of G.tips) inL(q); L.uShTop.value = top; L.uShK.value = top > 0 && g.root.visible ? 1 : 0; }
      /* gullet og glørne. Før han ser oss: slukket, med et glimt i masken når den går gjennom lyset (Q.H2). Når han ser oss, kryper gullet fra masken og bakover. */
      const see = sm3(seg(t, Q.B21 + 1.6, Q.B21 + 2.1)), igz = t < Q.CRASH - 2.6 ? 99 : mix(8, -12, sm3(seg(t, Q.CRASH - 2.6, Q.CRASH - 0.9)));
      const gl1 = hit(t, Q.H2 - 0.25, 0.9) * (t >= Q.H2 - 0.25 ? 1 : 0);
      F.uIgZ.value = t < Q.H2 + 2 ? 4.6 : igz; F.uIg.value = t < Q.H2 + 2 ? 0.9 * sm3(c01(gl1 * 2)) : (t >= Q.CRASH - 2.6 ? 1 : 0) + (a1 > 0 ? 0.9 * Math.exp(-1.6 * a1) : 0) + (a2 > 0 ? 1.0 * Math.exp(-0.9 * a2) : 0) + (st.rw ? 0.6 * st.rw : 0) + 0.5 * CHG(t);
      F.uAxS.value.w = pl; F.uGlP.value.set(gp[0], -7, gp[2]); F.uGlF.value.set(0.55 * gk, 0.12 * gk, 0.07 * gk);
      { const cg = CHG(t); if (cg > 0) { const c = vma(vma(hd, B.D.Head, 7), [0, -1, 0], 7), q = F.uGlP.value; q.set(mix(q.x, c[0], cg), mix(q.y, c[1], cg), mix(q.z, c[2], cg)); F.uGlF.value.set(mix(0.55 * gk, 0.8, cg), mix(0.12 * gk, 0.13, cg), mix(0.07 * gk, 0.08, cg)); } }   /* runde 4: ladningen lyser ansiktet nedenfra og forfra */ { const k = (0.4 + 0.6 * rv) * (1 + 1.6 * CHG(t)); F.uUndF.value.set(0.13 * k, 0.04 * k, 0.03 * k); }
      F.uBk.value = G.i === 0 ? 0.9 : G.i === 3 ? 0.8 * (1 - sm3(seg(a1, 0, 0.3))) : G.i === 4 ? 0.9 * sm3(seg(a2, 0.8, 1.8)) : 0; lc(F.uBkC, '#56689c', '#a488a0', G.i === 4 ? 1 : 0);   /* runde 4: en blek kant rundt hele omrisset når han står i det røde (tentaklene leses mot mørket) */   /* runde 4: masken har en tydeligere kald kant mot lyset (0,5 før) */
      { const sg = st.sag || 0; F.uEmb.value = (0.12 + 0.6 * see) * (1 - 0.8 * sg) + (a1 > 0 ? 0.6 * Math.exp(-1.2 * a1) : 0) + (a2 > 0 ? 0.9 * Math.exp(-0.8 * a2) + 0.15 * (1 - sg) : 0) + (st.rw ? 0.7 * st.rw : 0);
        F.uEmK.value = 1.3 * CHG(t); F.uEmZ.value = mix(-2.6, 6.8, sm3(seg(t, Q.ROAR - 1.15, Q.ROAR - 0.15))); F.uBlk.value = 0; }   /* runde 4: han slukner når han siger, og ladningen kryper fra buken til strupen som én rampe som holder (ingen glød i halen) */
      const op = t >= Q.B21 + 1.7 ? 1 : 0; g.eye(0, op ? 0 : 0.75, op ? 0.9 + 0.3 * see : 0.25); S.eyeK = op ? 1 : 0.25;
      g.set('uKf', [0, 0, 0]);
      const hk = F.uIg.value * 0.5; L.uHp.value.set(hd[0], hd[1], hd[2]); L.uHpC.value.set(1.5 * hk, 0.78 * hk, 0.24 * hk);
      g.root.visible = !(t > Q.CRASH + 2.2 && t < Q.ACC - 0.6); S.rw = st.rw != null ? st.rw : st.W.brol ? st.W.brol : 0;
    } else { /* poseverkstedet: holdningen i ro */
      const PA = D.pts ? mkPath(D.pts) : mkPath(holdPts(D.at || [0, 12, 0], D.yaw || 0)), sH = D.sH == null ? PA.L : D.sH, cl = s => PA.at(sH - s), B = bodyAt(cl, D.uw || [0, 1, -1], null, D.look ? vn(vs(D.look, cl(0))) : null, D.look ? (D.lk == null ? 0.8 : D.lk) : 0), W = (D && D.shape) || { krone: 1 }, TD = [];
      for (const Tn of TS) { const Fr = tentBase(B, Tn), sh = shpAt(W, Tn); TD.push(tentDirs(Tn, Fr.p, toD(Fr, sh.r, GDN), toW(Fr, sh.m, Tn.L, GDN), toW(Fr, sh.e, Tn.L, GDN), null, vm(GDN, sh.h * Tn.L))); }
      poseFig(S, B, TD); for (const [n, sw, dn] of [['A', 0.5, 0.3], ['B', 0.62, 0.34], ['C', 0.75, 0.3]]) g.add({ ['LThigh' + n]: [0, sw, -dn], ['RThigh' + n]: [0, -sw, dn] }, 1);
      g.eye(0, 0, 0.6); g.root.visible = true; F.uIg.value = D.ig != null ? D.ig : 1; F.uIgZ.value = -99; F.uEmb.value = D.emb != null ? D.emb : 0.6; F.uBlk.value = 0; U.uRim.value.set(-0.25, 0.85, -0.45).normalize(); U.uRimC.value.setRGB(0.42, 0.5, 0.72); }
    /* treneren: runde 2 (Brendan-standarden, på steinen), eller runde 1 med nøkkelen 'stiv' */
    if (S.br) { if (S.bk) trnNew(S, t); else trnOld(S, t); }
    if (D && D.act) D.act(S, t, G); };

  /* ---------- Kameraene ---------- */
  const setCam = (S, c, t) => { const D = dbg(); if (D && D.cam) c = D.cam;
    if (!S.ar && S.gr && S.sh && S.LU.uShK.value > 0 && !ord('nosoyle')) { const b = S.br && S.br.root, v = b && b.visible; if (b) b.visible = false; K.snap(S.sh, S.scene, S.lcam, 1); if (b) b.visible = v; }   /* runde 4: omrisset hans sett fra revnen (treneren er ikke med) */
    K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.sky.updateMatrixWorld(true); if (S.halo) S.halo.lookAt(K.camPos());
    { const ra = t - Q.ROAR, cp = K.camPos(), h = S.B ? S.B.J.Head : HOME, v = vn([h[0] - cp.x, h[1] - cp.y, h[2] - cp.z]); S.SU.uWv.value.set(v[0], v[1], v[2], ra > 0 ? 0.04 + 1.5 * (1 - Math.exp(-1.6 * ra)) : 0); S.SU.uWvA.value.set(ra > 0 && !S.ar && ord('ring') ? 1.6 * Math.exp(-1.5 * ra) : 0, 0.05 + 0.05 * max(ra, 0), 0, 0); } };
  const dcam = (c, t, sd, rig, amp) => X.liv(c, t, { fov: c[6], rig: rig || 'stativ', seed: sd || 1, amp: amp == null ? 1 : amp });
  const post = (S, t) => { const D = dbg(); if (D && D.post) D.post(S, t); };
  const LOCK = [3.6, 0.9, 6.5, -0.4, 4.5, -2.2, 56];   /* det låste bildet: lavt bak treneren, opp mot der masken kommer ned */
  const CB = [2.0, 1.8, 9.6], CBT0 = [6, 6, -40], CBF = 42, KQ = 0.14, AFOE = [377, 198], HOMEG = [HOME[0], 0, HOME[2]];   /* kampens vinkel */
  const aimB = S => { if (S.cbt) return S.cbt; const tg = CBT0.slice(); for (let i = 0; i < 14; i++) { K.cam(CB[0], CB[1], CB[2], tg[0], tg[1], tg[2], CBF); const p = K.proj(HOMEG[0], HOMEG[1], HOMEG[2]); tg[0] -= (AFOE[0] - p.x) * KQ; tg[1] += (AFOE[1] - p.y) * KQ; } return (S.cbt = tg); };
  const KUT = [[-22, 12.7, -86.2, 7.8], [8, -7.7, -68.2, 6], [32, -5.3, -74.2, 7.2], [-41.2, 28.3, -110.2, 9], [-6.4, 24.7, -122.2, 9.6], [21.2, -17.3, -98.2, 8.4]];
  const KW = [-17.5, 1.7, 3.5, -0.5, 3.2, -3.6, 50];   /* runde 4: det vide bildet av krasjet, fra siden */
  const camB = (S, t, d, amp) => { const g = aimB(S); setCam(S, dcam([g[0] + (CB[0] - g[0]) * d, g[1] + (CB[1] - g[1]) * d, g[2] + (CB[2] - g[2]) * d, g[0], g[1], g[2], CBF], t, 19, 'stativ', amp), t); };
  const shots = [
    /* 1 Forspillet: lavt bak treneren i lysstripa. Grusen letter. Han ser opp, og kameraet følger blikket hans opp langs lyset. */
    [0, (S, u, a, t) => { const k = sm5(seg(t, 3.5, 5.0)); setCam(S, dcam([mix(2.6, 2.0, k), mix(1.25, 1.1, k), mix(8.6, 6.4, k), mix(-0.4, -1.3, k), mix(2.2, 30, k), mix(-2, -4.6, k), mix(46, 50, k)], t, 3, 'kran', 0.5), t); S.post.fade = 1 - sm3(seg(t, 0.2, 2.2)); post(S, t); }],
    /* 2 Opp langs lyset: noe enormt glir over revnen, mellom oss og lyset. Masken tar lyset et øyeblikk (2,11), og klørne går sist (opptakten). */
    [q(0.0), (S, u, a, t) => { setCam(S, dcam([2.0, 1.1, 6.4, -1.3, 30, -4.6, 50], t, 5, 'stativ', 2), t); post(S, t); }],
    /* 3 I høyde med hella: kroppen glir forbi bak blokkene, og treneren følger den med blikket. */
    [Q.S2, (S, u, a, t) => { if (t >= Q.BASS[0] - 0.3 && !G1() && !OR2()) { setCam(S, dcam([3.0, 0.5, 5.6, -1.4, 1.5, -3.6, 60], t, 9, 'stativ', 2), t); S.post.sh = X.hks(S, t, Q.BASS, 0.3, 0.6, 's'); post(S, t); return; }   /* runde 3: bilde 4 fra 0,3 s før bassen */
      const k = seg(t, Q.S2, Q.BASS[0]); setCam(S, dcam([5.4 - 0.4 * k, 1.5, 9.2, -1.6 + 1.6 * k, 3.1, -12, 44], t, 7, 'stativ', 2), t); post(S, t); }],
    /* 4 Lavt på hella: tre tentakler feier over oss på bassen, og den tredje kloa blir hengende foran treneren og banker i steinen. */
    [Q.BASS[0], (S, u, a, t) => { setCam(S, dcam([3.0, 0.5, 5.6, -1.4, 1.5, -3.6, 60], t, 9, 'stativ', 2), t); S.post.sh = X.hks(S, t, Q.BASS, 0.3, 0.6, 's') + X.hks(S, t, OR2() || G1() ? Q.ROLL : Q.ROLL.slice(0, 4), OR2() || G1() ? 0.12 : 0.2, 0.25, 'f'); post(S, t); }],
    /* 5 Det låste bildet: masken kommer ned ovenfra, opp ned, og blir hengende over ham. */
    [Q.S4, (S, u, a, t) => { setCam(S, dcam(LOCK.slice(), t, 11, 'stativ'), t); post(S, t); }],
    /* 6 Øyet, med lang linse fra der vi står: han har sett oss. */
    [Q.B21 + 1.5, (S, u, a, t) => { const B = S.B, h = B ? vma(vma(B.J.Head, B.D.Head, 2.3), B.U.Head, 0.5) : HV, k = seg(t, Q.B21 + 1.5, Q.CRASH - 1.3); setCam(S, dcam([TRN[0] + 0.9, 1.5, TRN[2] + 1.6, h[0], h[1], h[2], 30 - 2 * k], t, 13, 'stativ', 3), t); post(S, t); }],
    /* 7 Det låste bildet igjen: oppspillet holdes, lyset kveles, og sprekkene under ham begynner å gløde. */
    [Q.CRASH - 1.3, (S, u, a, t) => { setCam(S, dcam(LOCK.slice(), t, 11, 'stativ'), t); post(S, t); }],
    /* 7b (runde 4) KRASJET: klipp på treffet til et vidt bilde fra siden, på stativ. Vi ser hva stupet gjør: kroppen renner gjennom hella og ut under den, hella knekker i en
       ring ut fra hullet, stykkene kastes opp og blir hengende, sprekkene løper ut, og støvet står opp av dem. (Før: kroppen tett på linsa, og så to sekunder mørke.) */
    [Q.CRASH, (S, u, a, t) => { setCam(S, dcam(KW.slice(), t, 12, 'stativ', 2), t); S.post.sh = X.hk(S, t, Q.CRASH, 0.9, 2.4, 'e', D0); post(S, t); }],
    /* 8 (runde 4) Lavt ved treneren: lyset vandrer under sprekkene han står på, og vi ser forbi ham mot hullet. (Før: hella rett ovenfra, som en modell.) */
    [Q.LIFT, (S, u, a, t) => { const k = seg(t, Q.LIFT, Q.ACC); setCam(S, dcam([3.0 - 0.3 * k, 0.6, 5.0, -1.6, 0.9, -3.4, 46], t, 15, 'stativ', 2), t); S.post.sh = X.rk(S, 0.3, 2.2); post(S, t); }],
    /* 9 Lavt igjen: klørne kommer over kanten, én etter én, og holder. På låtas sterkeste slag river han hella fra hverandre og stiger. */
    [Q.ACC, (S, u, a, t) => { setCam(S, dcam([-3.2, 0.95, 7.4, 3.4, 5.2, -16, 56], t, 17, 'stativ', 2), t); S.post.sh = X.hks(S, t, RIM.map((_, j) => Q.ACC + 0.19 * j), 0.16, 0.4, 'f') + X.hk(S, t, Q.HIT, 1.0, 2.6, 'e', [E0[0], 0, E0[2]]); post(S, t); }],
    /* 10 Kampens vinkel: han står over det som er igjen, og siger. Kameraet trekker seg ut. */
    [Q.HIT + 1.15, (S, u, a, t) => { camB(S, t, 0.86 + 0.14 * sm5(seg(t, Q.HIT + 1.15, Q.ROAR - 0.95)), 2); post(S, t); }],
    /* 10b (runde 4) Ansiktet, én gang, rett vei: lang linse fra der treneren står. Ladningen kryper opp stripene og lyser masken nedenfra, og brystet fylles. */
    [Q.ROAR - 0.95, (S, u, a, t) => { if (!S.fc) { const B = poseOf(4, Q.ROAR - 0.4).B, h = vma(B.J.Head, B.D.Head, 2.2), q = vma(vma(h, B.D.Head, 15), [0, -1, 0], 2.4); S.fc = [q[0], q[1], q[2], h[0], h[1] + 0.4, h[2]]; }
      const k = seg(t, Q.ROAR - 0.95, Q.ROAR); setCam(S, dcam(S.fc.concat([29 - 3 * k]), t, 21, 'stativ', 2), t); S.post.fade = 0.2 * sm3(seg(t, Q.ROAR - 0.4, Q.ROAR - 0.1)); S.post.fadec = '#000000'; post(S, t); }],   /* bildet går ett trinn mørkere i holdet, rett før brølet */
    /* 10c (runde 4) Det vide tablået, klippet inn PÅ brølet: kameraet står, og vi ser krona og hva brølet gjør med verden. */
    [Q.ROAR, (S, u, a, t) => { camB(S, t, 1, 0);
      S.post.sh = X.hk(S, t, Q.ROAR, 1.5, 1.9, 'b', HOME) + X.hk(S, t, Q.BANG, 0.4, 0.9, 's'); if (S.gr) X.mouth(S, S.gr, Q.ROAR, t, 1.4); S.post.spd *= 0.14; S.post.spc = '#ffb070'; post(S, t); }]
  ];
  G3D.def('c3:487', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -(PRE + SONG), mus: { seq: [['Interference', PRE, [PRE + SONG, PRE + SONG + 0.7]]] },   /* låta går jevnt hele filmen: hullene i miksen før stupet og før slaget er tatt bort (del 7d og 7e: Jazz hørte låta dukkes og komme tilbake) */
    fig: 2, get models() { return hasBr() ? [MODEL, 'brendan'] : [MODEL]; }, edge: null, env: { rim: '#aab8e0', glow: '#000000', fog: '#050308', glowH: 1, ink: '#020207' }, make: (K, T) => build(K, T), act, shots });

  /* ---------- 2D oppå 3D-bildet ---------- */
  /* Øynene: lyset sitter i øyet selv (F.eye), og en liten, tett glød følger hodebenet (øynene ligger 40 fram, ±18 til siden og 3,6 opp i hodets eget rom). */
  const eyeGlow = (S, t) => { const k = S.eyeK || 0; if (k <= 0 || !S.gr || !S.gr.root.visible) return; const hb = S.gr.bones.Head, T = S.T, v = new T.Vector3(), c = new T.Vector3(), cp = K.camPos(), RAD2 = RAD;
    c.set(20, 0, 3.6).applyMatrix4(hb.matrixWorld); for (const sg of [-1, 1]) { v.set(40, sg * 18, 3.6).applyMatrix4(hb.matrixWorld); const fx = v.x - c.x, fy = v.y - c.y, fz = v.z - c.z, dx = cp.x - v.x, dy = cp.y - v.y, dz = cp.z - v.z, d = Math.hypot(dx, dy, dz), face = c01(((fx * dx + fy * dy + fz * dz) / (Math.hypot(fx, fy, fz) * d) + 0.1) * 2.5);
      const p = K.proj(v.x, v.y, v.z); if (!(p.z < 1) || face <= 0) continue; const ppm = 384 / (2 * d * Math.tan((S.fov || 40) * RAD2 / 2)), r = max(1.4, 0.3 * ppm); C.blob(p.x, p.y, r * 1.25, '#ff1a2a', 0.26 * k * face, 1); C.blob(p.x, p.y, r * 0.6, '#ff6a50', 0.4 * k * face, 1); } };   /* runde 4: en liten, tett glød (2,2 r og 0,4 før: røde lyskuler større enn øyet) */

  /* runde 4: støvet FORAN figuren (2D, etter 3D-bildet; se puff). pjS: et punkt i verden → bildet, og piksler per meter der. */
  const pjS = (S, q) => { const v = K.proj(q[0], q[1], q[2]), cp = K.camPos(), d = Math.hypot(q[0] - cp.x, q[1] - cp.y, q[2] - cp.z); return { x: v.x, y: v.y, ok: v.z < 1, ppm: 384 / (2 * max(d, 0.5) * Math.tan((S.fov || 45) * RAD / 2)) }; };
  /* stupet: støv velter opp rundt hullet og driver oppover (her faller støvet opp) */
  const crashFx = (S, t) => { const a = t - Q.CRASH; if (a < 0.08 || a > 2.6 || S.ar || S.shot !== 7) return;
    for (let i = 0; i < 16; i++) { const b = a - 0.5 * rnd(i, 301); if (b <= 0) continue; const an = rnd(i, 302) * TAU, r = 1.5 + 5.5 * rnd(i, 303) * (1 - Math.exp(-1.2 * b)), y = 0.5 + (2 + 7 * rnd(i, 304)) * (1 - Math.exp(-0.9 * b)) + 0.5 * b, q = pjS(S, [D0[0] + cos(an) * r, y, D0[2] + sin(an) * r]); if (!q.ok) continue;
      puff(i % 3 === 0 ? 'r' : 'm', i, q.x, q.y, (1.4 + 3.4 * rnd(i, 305) * rnd(i, 307)) * (0.5 + 0.5 * min(1, b * 1.4)) * q.ppm, 0.26 * min(1, b * 3) * (1 - sm3(seg(a, 1.5, 2.6))), rnd(i, 306) * 6 + 0.2 * b); } };
  /* slaget: en vegg av støv går ut over bildet fra der han bryter opp, og tung dis renner av kroppen hans mens han reiser seg */
  const hitFx = (S, t) => { const a = t - Q.HIT; if (a < 0.06 || a > 3.0 || S.ar || S.shot < 9 || S.shot > 10) return; const c = pjS(S, [E0[0], 2, E0[2]]), out = 1 - sm3(seg(a, 1.6, 3.0));
    if (c.ok) for (let i = 0; i < 16; i++) { const b = a - 0.35 * rnd(i, 311); if (b <= 0) continue; const th = rnd(i, 312) * TAU, R = 70 + (60 + 400 * rnd(i, 313)) * (1 - Math.exp(-1.5 * b));   /* veggen går ut fra ham: midten, der han reiser seg i det røde, står åpen */
      puff(i % 2 ? 'r' : 'm', i, c.x + cos(th) * R, c.y + sin(th) * R * 0.7 - 26 * b, (36 + 90 * rnd(i, 314)) * (0.4 + 0.6 * min(1, b * 1.2)), 0.17 * min(1, b * 4) * Math.exp(-0.75 * b) * out, rnd(i, 315) * 6 + 0.25 * b); }
    const B = S.B; if (B && S.gr && S.gr.root.visible) { const J = FRONT.concat(BACK); for (let i = 0; i < 26; i++) { const j = B.J[J[i % J.length]], b = a - 0.2 - 0.06 * (i % J.length) - 0.5 * floor(i / J.length); if (b <= 0 || b > 1.7) continue;
        const q = pjS(S, [j[0] + 1.6 * (rnd(i, 321) - 0.5), j[1] - 1 - 5.5 * b, j[2] + 1.6 * (rnd(i, 322) - 0.5)]); if (!q.ok) continue; puff(i % 3 ? 'm' : 'r', i, q.x, q.y, (1.6 + 2.2 * rnd(i, 323)) * (0.6 + 0.7 * b) * q.ppm, 0.22 * min(1, b * 5) * (1 - b / 1.7) * out, rnd(i, 324) * 6); } } };
  /* runde 4: brølets svar er seks blad av skygge, ett fra hver tentakkeltupp ut til øya det deler (KUT). Mørke, med en smal, lys rand, og borte når de har truffet.
     (Kontrollen 11.12: bladene er brølets ene svar, så ringen i disen er tatt ut; den ligger bak nøkkelen 'ring'.) */
  const bladeFx = (S, t) => { const ra = t - Q.ROAR; if (ra <= 0 || ra > 2.8 || S.ar || S.shot !== 12 || ord('nokutt') || !S.tips) return; const g = C.g;
    S.kut.forEach((G, i) => { const k = G.K, f = ra / (k.d / 95); if (f > 1.25) return; const a0 = K.proj(S.tips[i][0], S.tips[i][1], S.tips[i][2]), b0 = K.proj(k.q[0], k.q[1], k.q[2]); if (!(a0.z < 1) || !(b0.z < 1)) return;
      const u1 = min(1, f), u0 = max(0, f - 0.4), x0 = mix(a0.x, b0.x, u0), y0 = mix(a0.y, b0.y, u0), x1 = mix(a0.x, b0.x, u1), y1 = mix(a0.y, b0.y, u1), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, w = 3.5 + 5.5 * (1 - u1), al = f > 1 ? 1 - (f - 1) / 0.25 : 1;
      g.save(); g.globalAlpha = 0.9 * al; g.fillStyle = '#06030a'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + nx * w, y1 + ny * w); g.lineTo(x1 - nx * w, y1 - ny * w); g.closePath(); g.fill();
      g.globalAlpha = 0.55 * al; g.strokeStyle = '#d2502c'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + nx * w, y1 + ny * w); g.stroke(); g.restore(); }); };
  const roarDust = (S, t) => { const a = t - Q.ROAR; if (a <= 0.04 || a > 1.7 || S.ar || !S.B) return; const h = S.B.J.Head, p = K.proj(h[0], h[1], h[2]); if (!(p.z < 1)) return; const k = 1 - sm3(seg(a, 0.9, 1.7));
    for (let i = 0; i < 46; i++) { const th = rnd(i, 191) * TAU, sp = 240 + 420 * rnd(i, 192), r = 14 + sp * (1 - Math.exp(-1.5 * max(0, a - 0.1 * rnd(i, 193)))), x = p.x + cos(th) * r, y = p.y + sin(th) * r * 0.8 + 30 * a; if (x < -90 || x > 600 || y < -90 || y > 470) continue;
      puff(i % 3 ? 'm' : 'r', i, x, y, 20 + 0.22 * r * (0.6 + rnd(i, 194)), (0.22 + 0.24 * rnd(i, 195)) * k * c01(r / 90), th + 0.4 * a); } };   /* runde 4: dotter med form (før: runde kuler) */
  /* ---------- Lydene: plassholdere av pakkens lyder (dype og langsomme), lagt lavt under låta. Det som mangler, står i work/raids3d/giratina/fable.md. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.g5vind = () => { pks('Ominous Wind', 0.2, { rate: 0.5, len: 9, fade: 3 }); return [6]; };   /* tomrommet: en lav vind */
  X.snd.g5over = () => { pks('Whirlwind', 0.2, { rate: 0.4, len: 5.5, fade: 2.5 }); if (hasT() && typeof swell === 'function') swell(38, 0, 5.5, 0.1, 'sine', 31, 0.5); return [12, 80, 12]; };   /* noe enormt glir over oss: et langt, dypt sus */
  X.snd.g5glimt = () => { if (hasT()) tone(1180, 0, 0.7, 0.018, 'sine', 590); return [10]; };   /* gullet tar lyset et øyeblikk */
  X.snd.g5forbi = () => { pks('Dragon Breath', 0.16, { rate: 0.45, len: 5.5, fade: 2.5 }); if (hasT() && typeof swell === 'function') swell(44, 0, 5.5, 0.09, 'sine', 36, 0.5); return [10, 120, 10]; };   /* kroppen går forbi i høyde med oss */
  X.snd.g5feie = k => { pks('Shadow Sneak', 0.24 + 0.04 * (k || 0), { rate: 0.6, len: 0.9, fade: 0.5 }); if (hasT()) tone(52 - 4 * (k || 0), 0, 0.5, 0.12, 'sine', 32); return [40 + 15 * (k || 0)]; };   /* en tentakel feier ned */
  X.snd.g5bank = k => { pks('Rock Blast 1hit', 0.1 + 0.03 * (k || 0), { rate: 0.7, len: 0.12, fade: 0.08, trim: 1 }); if (hasT()) tone(48, 0, 0.14, 0.09 + 0.02 * (k || 0), 'sine', 36); return [12]; };   /* kloa banker i steinen */
  X.snd.g5ned = () => { pks('Dark Pulse', 0.26, { rate: 0.45, len: 7, fade: 3 }); if (hasT()) tone(36, 0, 6.5, 0.06, 'sine', 48); return [20, 200, 30]; };   /* masken senkes */
  X.snd.g5vik = () => { pks('Rock Throw', 0.1, { rate: 0.9, len: 0.3, fade: 0.2 }); return [10]; };   /* treneren viker, og en stein skrangler */
  X.snd.g5oye = () => { pks('Mean Look', 0.26, { rate: 0.7, len: 1.2, fade: 0.7 }); return [50, 30, 90]; };
  X.snd.g5gull = () => { pks('Hex', 0.24, { rate: 0.8, len: 1.6, fade: 1.0 }); return [20, 40, 20, 40, 30]; };
  X.snd.g5spenn = () => { pks('Gravity', 0.28, { rate: 0.8, len: 0.72, fade: 0.2 }); return [10, 30, 10, 30, 20, 30, 40]; };   /* slutter før hullet i låta */
  X.snd.g5stup = () => { pks('Rock Smash', 0.5, { rate: 0.7, len: 1.4, fade: 0.7 }); pks('Fissure', 0.4, { rate: 0.75, len: 2.2, fade: 1.3 }); pks('Shadow Force', 0.36, { len: 1.6, fade: 0.8 }); if (hasT()) { noise(0, 0.6, 0.18, 700, 60); tone(64, 0, 1.3, 0.26, 'sine', 26); } return [220, 40, 320]; };
  X.snd.g5under = () => { pks('Magnitude', 0.26, { rate: 0.6, len: 3.2, fade: 1.6, trim: 1 }); if (hasT()) tone(40, 0, 2.8, 0.1, 'sine', 33); return [20, 60, 20, 60, 20, 60, 20]; };   /* han er under oss */
  X.snd.g5grep = k => { pks('Rock Blast 1hit', 0.16, { rate: 0.6, len: 0.16, fade: 0.1, trim: 1 }); if (hasT()) tone(56 - 2 * (k || 0), 0, 0.2, 0.12, 'sine', 38); return [18]; };   /* en klo hektes over kanten */
  X.snd.g5slag = () => { pks('Rock Wrecker', 0.5, { rate: 0.7, len: 2.2, fade: 1.2 }); pks('Earthquake', 0.4, { rate: 0.7, len: 2.4, fade: 1.4 }); pks('Shadow Force', 0.5, { len: 1.8, fade: 0.8 }); if (hasT()) { noise(0, 0.8, 0.22, 600, 50); tone(60, 0, 1.6, 0.3, 'sine', 24); } return [260, 40, 400]; };
  /* Brølet (Jazz 8.12: «desto større pokemons og kraftigere de er, desto mer skal brølet føles»): under artens eget skrik ligger et stort, dypt brøl og et drønn
     (pakkens lyder, lagt ned i tonehøyde), en ren sub (30–41 Hz) og overtoner i 100–260 Hz, så bassen også høres i telefonhøyttaleren. Filmens sterkeste lyd. */
  X.snd.g5brol = () => { pks('Roar of Time part2', 0.9, { rate: 0.6, len: 3.0, fade: 1.7 }); pks('Fissure', 0.85, { rate: 0.72, len: 2.7, fade: 1.6 });
    if (hasT()) { tone(41, 0, 2.9, 0.26, 'sine', 30); tone(58, 0, 2.3, 0.18, 'sine', 43); tone(88, 0, 2.6, 0.28, 'sine', 64); tone(176, 0, 2.4, 0.3, 'triangle', 128); tone(264, 0, 2.0, 0.16, 'triangle', 190); noise(0, 2.2, 0.2, 620, 170);
      if (typeof swell === 'function') { swell(36, 0.08, 2.4, 0.22, 'sine', 29, 0.5); swell(76, 0.05, 2.4, 0.2, 'sine', 60, 0.5); swell(132, 0, 2.3, 0.36, 'triangle', 96, 0.3); } }
    return [260, 40, 400, 60, 300]; };
  X.sfx.push('Ominous Wind', 'Whirlwind', 'Dragon Breath', 'Shadow Sneak', 'Rock Blast 1hit', 'Dark Pulse', 'Rock Throw', 'Mean Look', 'Hex', 'Gravity', 'Rock Smash', 'Fissure', 'Shadow Force', 'Magnitude', 'Rock Wrecker', 'Earthquake', 'Roar of Time part2');
  /* Runde 3: lydsengen av naturbiblioteket (pack/sfx/natur/giratina_*.mp3; hva hver er, og hvorfor: work/raids3d/giratina/fable.md, «Runde 3»). Stein er dypere (rate) og
     har bass under (tonene), så den passer den store, stiliserte figuren; sub-tonene er rene og glir ikke (ingenting som høres ut som vann eller bobler). */
  X.snd.g6vind = () => { pks('Giratina Wind', 0.35, { rate: 0.85, len: 9, fade: 3 }); return [6]; };   /* tomrommet: kald vind */
  X.snd.g6over = () => { pks('Giratina Whoosh', 0.55, { off: 9.9, rate: 0.5, len: 5.0, fade: 2.6 }); if (hasT() && typeof swell === 'function') swell(38, 0, 5.5, 0.1, 'sine', 31, 0.5); return [12, 80, 12]; };   /* noe enormt glir over revnen: et langt, dypt sus som er sterkest rett over oss */
  X.snd.g6forbi = () => { pks('Giratina Whoosh', 0.5, { off: 3.35, rate: 0.5, len: 4.6, fade: 2.4 }); if (hasT() && typeof swell === 'function') swell(44, 0, 5.5, 0.09, 'sine', 36, 0.5); return [10, 120, 10]; };   /* kroppen glir forbi i høyde med oss: et tungt sus */
  X.snd.g6feie = k => { pks('Giratina Whoosh', 0.34, { off: [6.4, 0.1, 13.0][k || 0], rate: 0.8, len: 0.9, fade: 0.35 }); return [20]; };   /* kloa svinges ned (suset er sterkest der den slår) */
  X.snd.g6klo = k => { const s = 1; pks('Giratina Scrape', 0.5 * s, { off: [8.3, 5.0, 2.68][k || 0], rate: 0.72, len: 0.9, fade: 0.4 }); pks('Giratina Slam', 0.4 * s, { off: [2.78, 0.42, 6.65][k || 0], rate: 0.7, len: 0.9, fade: 0.45 });
    pks('Giratina Gravel', 0.2 * s, { off: [4.0, 2.1, 6.4][k || 0], rate: 0.9, len: 0.9, fade: 0.45, at: 0.1 }); if (k === 2) pks('Giratina Boom', 0.22, { rate: 0.9, len: 0.9, fade: 0.5 }); if (hasT()) tone(46 - 3 * (k || 0), 0, 0.35, 0.16 * s, 'sine', 30); return [60 + 20 * (k || 0)]; };   /* kloa slår ned i steinen: dypt dunk, steinsmell, grus */
  X.snd.g6dra = k => { pks('Giratina Scrape', 0.32, { off: [5.4, 5.0][k || 0], rate: 0.8, len: 0.7, fade: 0.3 }); pks('Giratina Gravel', 0.14, { off: 9.0, rate: 0.9, len: 0.7, fade: 0.3 }); return [30]; };   /* kloa drar seg over steinen mot kanten */
  X.snd.g6riv = i => { pks('Giratina Scrape', 0.28, { off: [3.12, 5.42, 8.15, 2.7][i || 0], rate: 0.78, len: 0.42, fade: 0.2 }); pks('Giratina Gravel', 0.11, { off: [0.6, 2.15, 4.05, 9.3][i || 0], rate: 0.95, len: 0.5, fade: 0.25, at: 0.04 }); if (hasT()) tone(52, 0, 0.18, 0.08, 'sine', 34); return [25]; };   /* et tak nærmere: skrap og dunk */
  X.snd.g6ut = () => { pks('Giratina Slam', 0.5, { off: 6.65, rate: 0.72, len: 1.4, fade: 0.6 }); pks('Giratina Gravel', 0.3, { off: 6.3, rate: 0.9, len: 2.0, fade: 1.0, at: 0.08 }); if (hasT()) tone(42, 0, 0.4, 0.14, 'sine', 30); return [60]; };   /* kloa rives opp av steinen */
  X.snd.g6ned = () => { pks('Giratina Rumble', 0.45, { off: 0.2, rate: 0.7, len: 6.5, fade: 3 }); if (hasT()) tone(36, 0, 6.5, 0.06, 'sine', 48); return [20, 200, 30]; };   /* masken senkes: en dyp rumling */
  X.snd.g6vik = () => { pks('Giratina Gravel', 0.22, { off: 0.55, rate: 1.0, len: 0.6, fade: 0.3 }); return [10]; };   /* treneren viker, og grus skrangler under føttene hans */
  X.snd.g6hjerte = () => { pks('Giratina Heart', 0.55, { off: 0.15, rate: 1.0, len: 2.6, fade: 0.25 }); return [30, 300, 30, 300, 30]; };   /* øynene åpnes: trenerens hjerte, fortere, inn i stillheten før stupet */
  X.snd.g6spenn = () => { [[0.1, 0], [3.35, 0.18], [6.4, 0.36]].forEach(([o, a]) => pks('Giratina Whoosh', 0.26, { off: o, rate: 0.9, len: 0.8, fade: 0.3, at: a })); if (typeof swellN === 'function') swellN(0.2, 1.10, 0.45, 150, 1200); return [10, 30, 10, 30, 10]; };   /* klørne lukker seg rundt ham: tre sus */
  X.snd.g6stup = () => { pks('Giratina Slam', 0.8, { off: 6.2, rate: 0.6, len: 2.0, fade: 1.0 }); pks('Giratina Rockfall', 0.6, { off: 1.4, rate: 0.7, len: 3.0, fade: 1.4 }); pks('Giratina Boom', 0.7, { rate: 0.85, len: 3.0, fade: 1.5 });
    if (hasT()) { noise(0, 0.6, 0.18, 700, 60); tone(64, 0, 1.3, 0.26, 'sine', 26); } return [220, 40, 320]; };   /* han stuper gjennom hella: steinen knuses, steiner ruller, et dypt bom */
  X.snd.g6under = () => { pks('Giratina Rumble', 0.5, { off: 3.9, rate: 0.65, len: 2.8, fade: 1.3 }); pks('Giratina Crush', 0.3, { off: 0.5, rate: 0.8, len: 2.6, fade: 1.2 }); if (hasT()) tone(40, 0, 2.8, 0.1, 'sine', 33); return [20, 60, 20, 60, 20, 60, 20]; };   /* han er under oss: rumling som flytter seg */
  X.snd.g6grep = k => { pks('Giratina Scrape', 0.4, { off: [2.72, 5.02, 8.18, 3.15, 6.05, 8.42][k || 0], rate: 0.75, len: 0.5, fade: 0.25 }); pks('Giratina Gravel', 0.14, { off: [0.6, 2.15, 4.05, 9.3, 1.35, 9.7][k || 0], rate: 0.95, len: 0.5, fade: 0.25, at: 0.05 });
    if (hasT()) tone(56 - 2 * (k || 0), 0, 0.2, 0.12, 'sine', 38); return [18]; };   /* en klo hektes over kanten: dunk og skrap i steinen */
  X.snd.g6slag = () => { pks('Giratina Rockfall', 0.6, { off: 0.3, rate: 0.65, len: 0.8, fade: 0.6 }); pks('Giratina Slam', 0.7, { off: 2.78, rate: 0.6, len: 0.7, fade: 0.5 }); pks('Giratina Crush', 0.525, { off: 0.5, rate: 0.75, len: 0.8, fade: 0.6 }); pks('Giratina Boom', 0.6, { rate: 0.8, len: 1.0, fade: 0.8 });
    pks('Giratina Rockfall', 0.2, { off: 0.3, rate: 0.65, len: 1.8, fade: 1.4 }); pks('Giratina Crush', 0.175, { off: 0.5, rate: 0.75, len: 1.8, fade: 1.4 });   /* halen: et jevnt lag som dør ut, så nivået ikke faller etter slaget (7c) */
    if (hasT()) { noise(0, 0.5, 0.22, 600, 50); tone(60, 0, 0.6, 0.3, 'sine', 24); } return [260, 40, 400]; };   /* hella rives fra hverandre: steiner som brytes løs, knus og bom */
  X.snd.g7ned = () => { pks('Giratina Rumble', 0.3, { off: 1.2, rate: 0.75, len: 1.3, fade: 0.7 }); return [15, 90, 15]; };   /* runde 4: han bøyer seg ned mot oss: en lav rumling */
  X.snd.g7lad = () => { pks('Giratina Rumble', 0.26, { off: 0.2, rate: 0.9, len: 1.1, fade: 0.25 }); if (typeof swellN === 'function') swellN(0.05, 1.05, 0.4, 140, 1100); return [10, 30, 10, 30, 10, 30, 20]; };   /* runde 4: ladningen: et sug som stiger inn i brølet */
  const BROLK = [0.2, 0.4];   /* del 7 (lydnivået): lagene under skriket løftet, så brølet står minst 6 dB over låta i sekundene før */
  /* brølet: under skriket et dypt bom og et superlavt knus (i stedet for angrepslydene), og de rene tonene (sub, bass og overtoner) som før */
  X.snd.g6brol = () => { const L = BROLK[1], B = BROLK[0]; pks('Giratina Boom', 0.9 * B, { rate: 0.7, len: 3.4, fade: 1.6 }); pks('Giratina Crush', 0.8 * L, { off: 0.4, rate: 0.7, len: 3.2, fade: 1.6 });
    if (hasT()) { tone(41, 0, 2.9, 0.26 * B, 'sine', 30); tone(58, 0, 2.3, 0.18 * B, 'sine', 43); tone(88, 0, 2.6, 0.28 * B, 'sine', 64); tone(176, 0, 2.4, 0.3 * L, 'triangle', 128); tone(264, 0, 2.0, 0.16 * L, 'triangle', 190); noise(0, 2.2, 0.2 * L, 620, 170);
      if (typeof swell === 'function') { swell(36, 0.08, 2.4, 0.22 * B, 'sine', 29, 0.5); swell(76, 0.05, 2.4, 0.2 * B, 'sine', 60, 0.5); swell(132, 0, 2.3, 0.36 * L, 'triangle', 96, 0.3); } }
    return [260, 40, 400, 60, 300]; };
  X.sfx.push('Giratina Wind', 'Giratina Whoosh', 'Giratina Slam', 'Giratina Scrape', 'Giratina Gravel', 'Giratina Rumble', 'Giratina Boom', 'Giratina Heart', 'Giratina Rockfall', 'Giratina Crush');
  const CUES3 = [[0.3, 'g6vind'], [Q.H2 - 1.6, 'g6over'], [Q.S2 + 0.85, 'g6forbi']].concat(Q.BASS.map((b, i) => [b - 0.75, 'g6feie', i]), Q.BASS.map((b, i) => [b, 'g6klo', i]), [[Q.BASS[0] + 0.2, 'g6dra', 0], [Q.BASS[1] + 0.2, 'g6dra', 1]],
    Q.ROLL.slice(0, 4).map((b, i) => [b, 'g6riv', i]), [[KRIP, 'g6ut'], [Q.S4 + 0.4, 'g6ned'], [Q.B21, 'g6vik'], [Q.B21 + 1.75, 'g6hjerte'], [Q.CRASH - 1.3, 'g6spenn'], [Q.CRASH, 'g6stup'], [Q.LIFT, 'g6under']],
    RIM.map((_, j) => [Q.ACC + 0.19 * j, 'g6grep', j]), [[Q.HIT, 'g6slag'], [Q.HIT + 1.0, 'g7ned'], [Q.ROAR - 1.15, 'g7lad'], [Q.ROAR, 'g6brol'], [Q.ROAR, 'cry']]);
  /* runde 2 (nøkkelen 'r2'): angrepslydene fra spillene */
  const CUES = [[0.3, 'g5vind'], [Q.H1 - 0.3, 'g5over'], [Q.H2, 'g5glimt'], [Q.S2 + 0.1, 'g5forbi']].concat(Q.BASS.map((b, i) => [b - 0.12, 'g5feie', i]), Q.ROLL.map((b, i) => [b, 'g5bank', i]),
    [[Q.S4 + 0.4, 'g5ned'], [Q.B21, 'g5vik'], [Q.B21 + 1.7, 'g5oye'], [Q.CRASH - 2.5, 'g5gull'], [Q.CRASH - 1.3, 'g5spenn'], [Q.CRASH, 'g5stup'], [Q.LIFT, 'g5under']], RIM.map((_, j) => [Q.ACC + 0.19 * j, 'g5grep', j]), [[Q.HIT, 'g5slag'], [Q.ROAR, 'g5brol'], [Q.ROAR, 'cry']]);
  const SKIN = { bg: '#07050b', top: '#e8b050', bot: '#5a1810', cap: '#e07a50', grad: ['#fff0c8', '#f0b848', '#c8402a'], lv: '#ffe2b8', ink: [10, 6, 12] };
  const REG = { spid: 10007, skin: SKIN, cues: CUES, roar: () => Q.ROAR, back: () => { const g = C.g; g.fillStyle = '#010104'; g.fillRect(0, 0, 512, 384); return null; },
    look(S, t, P, p) { P.bloom = 0.16; P.bloomT = 0.78; P.grade = { con: 1.06, sat: 1.0 }; P.vig = 0.3; P.vigc = '#000104'; P.grain = 0.014; const D = dbg(); if (D && D.bg) { P.bloom = 0; P.vig = 0; P.fade = 0; P.grain = 0; } },
    over: (x, t, o) => { const a = t - Q.NAME; if (a < 0) return; X.plate(x, a, Object.assign({}, o, { name: 'Giratina', skin: SKIN })); },
    fx(S, t, P, p) { eyeGlow(S, t); crashFx(S, t); hitFx(S, t); bladeFx(S, t); roarDust(S, t); const D = dbg(); if (D && D.fx) D.fx(S, t, P, C); } };

  /* ---------- Arenaen i kampen ('c3:487a'): stedet slik filmen sluttet, fra filmens siste kamera. Hella er revet fra hverandre, og bitene henger i mørket over
     den rustne disen, med sprekkene som glør. Din Pokémon står på biten vi sto på, i stripa av måneskinn fra revnen: det siste lyset fra vår side. Han svever over
     avgrunnen bak det som er igjen, og bak ham er det ingenting annet enn disen (Jazz 8.12: ingenting bak spriten). Når stedet slår til, slipper tyngden taket et
     øyeblikk: alt som henger, løftes, og sprekkene flammer opp. I raseriet dør måneskinnet, disen blir rødere, og alt stiger. Uten 3D: et enkelt bilde i 2D.
     Med nøkkelen v3 (og fila hentet) er arenaen den gamle (X.a487.v3). ---------- */
  const AV3 = () => ord('v3') && X.a487 && X.a487.v3 ? X.a487.v3 : !ord('v3') && !ord('v2') && OLD3() && X.a487 && X.a487.r3 ? X.a487.r3 : null, AHOME = [HOME[0], 0, HOME[2]], AENV = { rim: '#d8a888', glow: '#000000', fog: '#0c0810', glowH: 1, ink: '#020207' };
  if (typeof ARENA !== 'undefined') ARENA.def(487, { yh: 190, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0b0713'); gr.addColorStop(0.5, '#1c0f1a'); gr.addColorStop(1, '#3a140e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
      C.blob(190, 380, 150, '#0a0810', 0.9, 0, 0.3); C.blob(120, 40, 60, '#6f86c0', 0.16, 1); for (let i = 0; i < 9; i++) C.blob(40 + 56 * i + 20 * rnd(i, 3), 250 + 80 * rnd(i, 4), 10 + 16 * rnd(i, 5), '#060409', 0.9, 0, 0.6); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.4, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Shadow Force']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(487, { home: AHOME, foe: AFOE.slice(), me: [190, 372], models: [], edge: null, env: AENV,
    cam: () => { const V = AV3(); return V ? V.cam() : { fv: CBF, cp: CB.slice(), kq: KQ, tg: CBT0.slice() }; },
    place(K, T) { const V = AV3(); if (V) { AHOME[0] = V.home[0]; AHOME[1] = V.home[1]; AHOME[2] = V.home[2]; Object.assign(AENV, V.env); const S = V.place(K, T); S.v3 = V; return S; } return build(K, T, 1); },
    dress(S, K, T, fig, m) { if (S.v3) return S.v3.dress(S, K, T, fig, m);
      /* biten din Pokémon står på, flyttes dit kampens plass er, og stripa av måneskinn og revnen følger med. Det som ville stått bak spriten i bildet, tas bort. */
      const dx = m.x - TRN[0], dz = m.z - TRN[2]; S.off = [dx, dz]; S.keep = p => { const q = K.proj(p[0], p[1], p[2]); return !(q.z < 1 && q.x > 262 && q.x < 500 && q.y > 30 && q.y < 250); }; },
    state(S, t, o, st) { if (S.v3) return S.v3.state(S, t, o, st); const fa = st.fT < 98 ? st.fT : -1, fh = o.fh == null ? 99 : o.fh; S.AO = { p2: st.p2, fa, fk: fh < 3 ? Math.exp(-fh * 2.4) : 0 }; act(S, t);
      /* stedet flyttes så biten vi sto på, ligger under din Pokémon; det som står bak ham i bildet, skjules */
      const dx = S.off ? S.off[0] : 0, dz = S.off ? S.off[1] : 0; K.cam(S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv);
      for (const m of S.ch) { m.position.x += dx; m.position.z += dz; if (m.visible && m.C.i && S.keep) m.visible = S.keep([m.position.x, m.position.y, m.position.z]); }
      for (const m of S.blk) if (S.keep) m.visible = S.keep([m.position.x, m.position.y, m.position.z]); for (const g of S.kut) if (S.keep) g.visible = S.keep([g.position.x, g.position.y, g.position.z]);
      for (const m of [S.rk1, S.rk2, S.beam2, S.beam3, S.emb, S.peb, S.mote, S.beam, S.tear, S.halo, S.pil]) { const tr = m === S.tear || m === S.halo; m.position.x = dx + (tr ? TEAR[0] : 0); m.position.z = dz + (tr ? TEAR[2] : 0); } S.glow.position.x += dx; S.glow.position.z += dz; S.pilU.uOff.value.copy(S.pil.position);
      S.LU.uAx.value.set(AX[0] + dx, AX[1] + dz); S.LU.uCrk.value.x = D0[0] + dx; S.LU.uCrk.value.y = D0[2] + dz; S.LU.uGl.value.x += dx; S.LU.uGl.value.z += dz;
      setCam(S, [S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv], t); },
    scene(As, S3, sn, p) { if (S3.v3) return S3.v3.scene(As, S3, sn, p); const P = p.P, AO = S3.AO || { p2: 0, fa: -1, fk: 0 }, p2 = As.p2, pu = 0.5 + 0.5 * sin(TAU * As.t / 8.2), up = AO.fa >= 0 ? Math.exp(-AO.fa * 1.4) : 0, rust = C.blend('#c8603a', '#e0402a', p2), cold = C.blend('#7f96d0', '#6a5070', p2);
      /* lyset på figurene: han er lyst nedenfra av den andre siden (rust) med en kald kant fra revnen; din Pokémon står i måneskinnet (kaldt ovenfra) med rust i kanten */
      C.lightSet({ amb: '#6c5c6a', sat: 0.95, lift: '#060308', lights: [{ col: rust, a: 0.2 + 0.06 * pu + 0.3 * AO.fk + 0.3 * up, h: 0.3 }, { col: cold, a: 0.14 * (1 - p2), h: 0.75, top: 1 }], rim: [{ col: rust, dx: 0.2, dy: 1, a: 0.6 }, { col: cold, dx: -0.6, dy: -0.7, a: 0.4 * (1 - p2) }],
        me: { amb: '#6a6478', sat: 1, lights: [{ col: cold, a: 0.34 * (1 - 0.75 * p2), h: 0.7, top: 1 }, { col: rust, a: 0.16 + 0.2 * p2, h: 0.3 }], rim: [{ col: cold, dx: -0.3, dy: -1, a: 0.7 * (1 - 0.7 * p2) }, { col: rust, dx: 0.6, dy: 0.6, a: 0.4 }] } });
      C.contact(As.me[0] + 6, As.me[1] - 3, 56 * As.mk, { a: 0.55, col: '#000000', sy: 0.18 });
      P.bloom = 0.18 + 0.1 * AO.fk + 0.14 * up; P.bloomT = 0.78; P.grade = { con: 1.06, sat: 1.04 }; P.vig = 0.34; P.vigc = '#030106'; P.grain = 0.014; if (up > 0.5) P.sh = (P.sh || 0) + 1.2 * up; } });

  /* ---------- De gamle utgavene bak en nøkkel: G3D.alt[487] = 'v3' eller 'v2' (live: &gammel=v3) spiller den gamle filmen i stedet, i takt med låta.
     Filene (c3/487v3.js, c3/487v2.js) hentes bare da. De finnes også alene som 'c3:v3_487' og 'c3:v2_487' når fila er hentet (til verktøyene). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f487 = X.f487 || {}; X.r487 = (ver, d) => { X.f487[ver] = grab('c3:' + ver + '_487', d); };
  const OLDPRE = { v3: 5.0, v2: 0, r3: 5.0 }, altV = () => ord('v3') ? 'v3' : ord('v2') ? 'v2' : OLD3() ? 'r3' : '', altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f487[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '487' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 487' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:487', REG), draw0 = F.draw, pre0 = F.pre, old = () => { const v = altV(); return v && X.f487[v] && G3D.isReady('c3:' + v + '_487') ? [X.f487[v], PRE - OLDPRE[v]] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_487')) : pre0(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A[0].draw(max(0, t - A[1]), P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A[0].cues.map(c => [c[0] + A[1]].concat(c.slice(1))) : OR2() ? CUES : CUES3; }, configurable: true }); }
})();
