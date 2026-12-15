'use strict';
/* Fokusdex – personen i introene i 3D: Brendan fra ORAS (pack/3d/brendan.glb), en standard flere arter kan bruke (del 3 Rayquaza, Opus 8.12). Jazz 8.12: «det arbeidet opus gjør med
   karakter med tanke på bevegelser [er] standard bevegelser som blir bygget på av andre modeller der det er passellig med en karakter i introen. Ikke alle skal ha karakteren der.»
   Hentes av G3C.load foran artens egen fil (G3C.DEPS i raid3c.js: 384 → 'br'). En art som vil ha ham, legges i G3C.DEPS med 'br' og bruker X.br i make og act (oppskriften: work/RAIDS3D.md, «Bevegelse»).
     X.br.has()                    pakken har brendan.glb (i verktøysidene uten PACK spør fila motorens kilde når den lastes); da legges 'brendan' i filmens models
     X.br.figure(K, T, S, o)  → f  modellen som figur i figurstilen, lagt i scenen og i S.figs, med en smal lyskant; f.brs er skalaen. o = { height (1,12), id (240), rim (0,74) }
     X.br.path(W)  → P             en glatt sti gjennom punktene W på bakken (P.at(s), P.dir(s, h), P.L = lengden)
     X.br.mono(keys)  → s(t)       hvor langt han har gått: en voksende funksjon gjennom [t, s, (fart)], der farten aldri snur (Fritsch–Carlson)
     X.br.make(T, f, o)  → B       bevegelsen. B.act(S, t, w) kalles i artens act hvert bilde (w = { wet: 0–1 }: i regnet går han med hodet ned og skuldrene opp). B.E, B.footAt: til verktøyene.
   o = {
     path, s       stien og s(t). Han går i gangfart så lenge s vokser og stopper når den står. Står han stille hele filmen: en sti med to punkter og s = t => 0.
     height        høyden i verden (1,12). Farten, steget, sporvidden og blikket skaleres med den.
     gait          { v0, d0 }: gangfarten og steget ved den (standard for 1,12: 0,72 og 0,39, 1,8 steg i sekundet). Raskere går med lengre og raskere steg, saktere med kortere.
     turn          en vending når han har stoppet (radianer, minus = til høyre), med to steg rett etter det siste skrittet (foten på den siden først). Retningen etter den er «fram» for alt under.
     steps         stegene etter stoppet: [fot (0 venstre, 1 høyre), løft, ned, fram, ut, hælen ned (grader: + tåa opp, − tåa først), hælen opp ved løftet (grader)], der fram og ut er
                   regnet fra stoppunktet (et skritt bak: fram negativ)
     shift         hofta flyttes fram (+) eller bak (−) etter stoppet: [[tid, varighet, enheter], …], så den står mellom føttene når de flytter seg
     act           skuespillet som nivåer i tiden, [[t, verdi], …] (verdien gjelder fra t, 0 før den første), og fjærene gir bevegelsen:
                     crouch 0–1 (kryper sammen) · guard 0–1 (armen foran ansiktet; 0,4 = halvt oppe) · flinch [t, …] (korte rykk: skuldrene opp, hodet ned) ·
                     lampUp, lampIn, lampLow 0–1 (lykta løftet fram, inntil kroppen, nede langs siden; bare med lamp)
                   Et tredje tall i en nøkkel (valgfritt): [t, verdi, sekunder] glir over til verdien på de sekundene, i stedet for et trinn.
     gaze          blikket: [[t, mål, overgang i s (0,5), vekt (1)], …]. Fra t går blikket mot målet over overgangen. Målet er [x, y, z] i verden, en funksjon t → [x, y, z],
                   'fram' (langs stien, litt ned) eller 'bort' (ned og til venstre for ham: ansiktet vekk fra det som er foran). Uten gaze ser han fram hele tiden.
     lamp          { G: gruppa (lykta), at: [x, y, z] hanken i gruppas rom, scale, len: pendelens lengde i verden }: henger i høyre hånd som en pendel. Uten lamp svinger begge armene.
     Valgfrie felt fra Giratina runde 2 (Opus 8.12; Jazz: «animasjonene til karakteren som er alt for stiv når han står»). Uten dem er alt som før:
     yaw           t → en ekstra dreining av kroppen (radianer, + = til venstre): vendinger på stedet, flere etter hverandre. Føttene flyttes med steps, der et åttende tall
                   er fotens retning i grader fra retningen ved stoppet (uten det: turn).
     lean          t → [til siden, fram] i verdens enheter: hofta over den ene foten (+ = venstre) og fram eller bak mellom føttene. Hofta senker seg på siden uten vekt.
     breath        t → [fase (radianer), dybde (1 = rolig pust)]: brystet løftes og skuldrene går opp når han puster inn. Fasen er integralet av takten, så takten kan skifte.
     act.tense     0–1: redd og spent: skuldrene opp, brystet litt fram, albuene bøyd og hendene knyttet inn mot kroppen.
     act.bal       0–1: armene ut til sidene for å holde balansen, med åpne hender (den armen som dekker ansiktet, beholder det).
     act.sink      0–1: dypere ned i knærne enn crouch (kastet ned, nesten på kne).
   }
   Bevegelsen (Jazz: vekten fra fot til fot, hofta og skuldrene mot hverandre, armen svinger, føttene fast med hæl og tå, hodet ser dit han går; «Det må være mening i bevegelser og hendelser»):
   fotavtrykkene planlegges én gang langs stien, og føttene står fast fra hælen treffer til tåa slipper. Foten ruller over hælen, står flat og løfter hælen over tåballen; beina er IK.
   Hofta synker når beina står langt fra hverandre, går til siden over foten som bærer, vrir seg med beinet som svinger og synker på svingsiden, og brystet vrir mot den.
   Armene svinger mot beina, hodet ser dit han går eller dit blikket sier og står stødig mens kroppen går under, og brystet følger en tredel av blikket.
   Skjelettet er ORAS-trenerens (Waist, Hips, Spine1–3, L/R Shoulder, ArmA, ForeArm, Hand, FingerB–D 1–3, Thigh, Leg, Foot, Toe, Neck, Head). Aksene i X.rig: X venstre, Y opp, Z fram.
   ANDRE MENNESKER (championene, Opus 15.12): BR.figure(K, T, S, { model: 'cynthia', map, unit, armRest }) og BR.has('cynthia'). Rollene er Brendans bennavn (over);
     BR.map(bennavn, map) finner modellens ben for hver rolle: først map (rolle → ben), så nøyaktig samme navn, så de vanlige navnene andre ripper bruker (left_arm_01,
     UpperArm_L, LeftForeArm, Spine/Chest, Pelvis …, uten hensyn til store bokstaver og skilletegn). f.brMiss lister rollene som ikke ble funnet; make() stopper
     med en tydelig feil hvis en nødvendig rolle mangler. unit: modellens enheter delt på Brendans (standard: hvilehøyden / 3,1; Brendan 1), så hælen, tåballen og
     armenes mål følger modellen. armRest: 'x' = armene rett ut langs ±X i hvile (T-stilling, Brendan), 'measured' (standard for andre) = retningen måles fra
     ArmA → ForeArm → Hand, så en modell i A-stilling virker. Står ryggen (Spine1) eller låret under hofta (Hips), får de hoftas dreining som forelder.
     Krav som står igjen: tre ledd i ryggen, skuldrene og nakken under Spine3, hodet langs +Z og foten flat langs +Z i hvile. Hår, frakk og hestehale styres ikke her
     (X.chain på modellens egne ben). */
(() => {
  if (typeof G3C === 'undefined' || typeof G3D === 'undefined' || !G3D.K) return;
  const X = G3C, { sin, cos, PI, abs, max, min, floor, c01, mix } = G3D.K, RAD = PI / 180;
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], perp = (u, t) => { const d = dot(u, t); return [u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]; };
  const BR = X.br = {};

  /* ---------- Stien (sentripetal Catmull–Rom med oppslag etter buelengden) og farten langs den ---------- */
  BR.path = W => { const n = W.length, P = [sub(mul(W[0], 2), W[1])].concat(W, [sub(mul(W[n - 1], 2), W[n - 2])]), SUB = 14, tab = [0], sk = [0];
    const ev = (i, u) => { const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3], t0 = 0, t1 = t0 + Math.sqrt(len(sub(p1, p0))) + 1e-6, t2 = t1 + Math.sqrt(len(sub(p2, p1))) + 1e-6, t3 = t2 + Math.sqrt(len(sub(p3, p2))) + 1e-6, t = mix(t1, t2, u);
      const L = (a, b, ta, tb) => { const k = (t - ta) / (tb - ta); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
      const a1 = L(p0, p1, t0, t1), a2 = L(p1, p2, t1, t2), a3 = L(p2, p3, t2, t3), b1 = L(a1, a2, t0, t2), b2 = L(a2, a3, t1, t3); return L(b1, b2, t1, t2); };
    let prev = W[0], Lt = 0; for (let i = 0; i < n - 1; i++) { for (let j = 1; j <= SUB; j++) { const q = ev(i, j / SUB); Lt += len(sub(q, prev)); tab.push(Lt); prev = q; } sk.push(Lt); }
    const d0 = nrm(sub(ev(0, 0.02), W[0])), d1 = nrm(sub(W[n - 1], ev(n - 2, 0.98)));
    const at = s => { if (s <= 0) return add(W[0], mul(d0, s)); if (s >= Lt) return add(W[n - 1], mul(d1, s - Lt));
      let lo = 0, hi = tab.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m] <= s) lo = m; else hi = m; }
      const g = lo + (s - tab[lo]) / (tab[hi] - tab[lo]), i = min(n - 2, floor(g / SUB)); return ev(i, (g - i * SUB) / SUB); };
    return { at, L: Lt, sk, dir: (s, h) => nrm(sub(at(s + (h || 0.25)), at(s - (h || 0.25)))) }; };
  BR.mono = keys => { const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
    for (let i = 0; i < n; i++) m.push(keys[i][2] != null ? keys[i][2] : i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return t => { if (t <= keys[0][0]) return keys[0][1] + m[0] * (t - keys[0][0]); if (t >= keys[n - 1][0]) return keys[n - 1][1] + m[n - 1] * (t - keys[n - 1][0]);
      let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };

  /* ---------- Modellen ---------- */
  const probe = {}, ask = m => { if (m in probe) return; probe[m] = false; try { if (G3D.src) Promise.resolve(G3D.src(m + '.glb')).then(u => { probe[m] = !!u; }, () => {}); } catch (_) {} };
  ask('brendan');
  BR.has = m => { m = m || 'brendan'; ask(m); try { return probe[m] || (typeof PACK !== 'undefined' && !!PACK.man && PACK.man['3d'].f.indexOf(m + '.glb') >= 0); } catch (_) { return false; } };
  /* rollene → modellens ben (se hodet). REQ må finnes; resten (tærne, fingrene) hoppes over når de mangler. */
  const REQ = ['Hips', 'Spine1', 'Spine2', 'Spine3', 'Neck', 'Head'].concat(...['L', 'R'].map(s => ['Shoulder', 'ArmA', 'ForeArm', 'Hand', 'Thigh', 'Leg', 'Foot'].map(b => s + b)));
  const ROLES = REQ.concat(...['L', 'R'].map(s => ['Toe'].concat(...['B', 'C', 'D'].map(g => [1, 2, 3].map(k => 'Finger' + g + k))).map(b => s + b)));
  const ALI = { Hips: ['hips', 'pelvis', 'hip'], Spine1: ['spine1', 'spine01', 'spine'], Spine2: ['spine2', 'spine02', 'chest'], Spine3: ['spine3', 'spine03', 'upperchest', 'chest2'], Neck: ['neck', 'neck1', 'neck01'], Head: ['head'],
    Shoulder: ['shoulder', 'clavicle', 'collar'], ArmA: ['arma', 'upperarm', 'arm01', 'arm1', 'arm'], ForeArm: ['forearm', 'lowerarm', 'arm02', 'arm2', 'elbow'], Hand: ['hand', 'wrist'],
    Thigh: ['thigh', 'upleg', 'upperleg', 'leg01', 'leg1'], Leg: ['calf', 'lowerleg', 'shin', 'leg02', 'leg2', 'leg', 'knee'], Foot: ['foot', 'ankle'], Toe: ['toe', 'toebase', 'toes', 'ball'] };
  const low = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^(mixamorig|bip001|bip01)(?=[a-z])/, '');
  BR.map = (names, over) => { over = over || {}; const has = new Set(names), idx = {}; for (const n of names) if (!(low(n) in idx)) idx[low(n)] = n; const M = {}, miss = [];
    for (const r of ROLES) { let b = over[r] && has.has(over[r]) ? over[r] : has.has(r) ? r : idx[low(r)] || null;
      if (!b) { const m = /^([LR])(.+)$/.exec(r), s = m && /^(Shoulder|ArmA|ForeArm|Hand|Thigh|Leg|Foot|Toe)$/.test(m[2]) ? m[1].toLowerCase() : '', base = s ? m[2] : r, al = ALI[base] || [];
        const sd = s ? (s === 'l' ? ['l', 'left'] : ['r', 'right']) : [''];
        outer: for (const a of al) for (const p of sd) for (const c of s ? [p + a, a + p] : [a]) if (idx[c]) { b = idx[c]; break outer; } }
      if (b) M[r] = b; else if (REQ.indexOf(r) >= 0) miss.push(r); }
    /* Spine, Spine1, Spine2 (Mixamo og Unity): tre ledd med navnene forskjøvet én plass, så de flyttes til rollene Spine1–3 */
    if (!over.Spine1 && !has.has('Spine1') && idx.spine && idx.spine1 && idx.spine2 && !idx.spine3) { M.Spine1 = idx.spine; M.Spine2 = idx.spine1; M.Spine3 = idx.spine2; for (const r of ['Spine3']) { const k = miss.indexOf(r); if (k >= 0) miss.splice(k, 1); } }
    M.miss = miss; return M; };
  BR.figure = (K, T, S, o) => { o = o || {}; const mdl = o.model || 'brendan', gb = K.model(mdl); if (!gb) return null;
    const f = K.figure(gb, { id: o.id || 240 }); f.clear(); f.apply(); const bx = new T.Box3().setFromObject(f.root), h = bx.max.y - bx.min.y; f.brs = (o.height || 1.12) / (h > 0.1 ? h : 3.1); f.root.scale.setScalar(f.brs); S.scene.add(f.root); S.figs.push(f);
    f.brMdl = mdl; f.brU = o.unit || (mdl === 'brendan' ? 1 : (h > 0.1 ? h : 3.1) / 3.1); f.brArm = o.armRest || (mdl === 'brendan' ? 'x' : 'measured');
    if (mdl !== 'brendan' || o.map) { f.brMap = BR.map(Object.keys(f.bones || {}), o.map); f.brMiss = f.brMap.miss; if (f.brMiss.length) console.warn('br.js: ' + mdl + ' mangler ' + f.brMiss.join(', ')); }
    /* en smal lyskant: på en liten figur dekket motorens kantlys (terskel 0,56) nesten hele kroppen, så fargene forsvant i måneskinnet */
    for (const k in f.mats) { const m = f.mats[k], a1 = 'float rim = step(.56, ', a2 = 'rim * uRimK * (1. - .3 * st)'; if (m.fragmentShader.indexOf(a1) < 0 || m.fragmentShader.indexOf(a2) < 0) continue;
      m.fragmentShader = m.fragmentShader.replace(a1, 'float rim = step(' + (o.rim || 0.74).toFixed(2) + ', ').replace(a2, 'rim * uRimK * .8 * (1. - .3 * st)'); m.needsUpdate = true; }
    return f; };

  /* ---------- Bevegelsen ---------- */
  BR.make = (T, f, o) => {
    o = o || {}; const H = o.height || 1.12, kH = H / 1.12, BRS = f.brs || H / 3.1, WP = o.path || BR.path([[0, 0, 0], [0, 0, 1]]), WSH = o.s || (() => 0), WSL = WP.L, gt = o.gait || {}, act = o.act || {};
    const V0 = gt.v0 || 0.72 * kH, D0 = gt.d0 || 0.39 * kH, WW = 0.05 * kH, TOE = 6 * RAD, LEAD = 0.45, CLR = 0.05 * kH, HS0 = 14 * RAD, LO0 = 34 * RAD, TU = o.turn || 0, LP = o.lamp || null;
    const YW = o.yaw || null, LN = o.lean || null, BT = o.breath || null;   /* valgfrie (Giratina runde 2): vendinger på stedet, vekten og pusten */
    const RG = X.rig(f), BB = RG.B, MP = f.brMap || {}, nm = n => MP[n] || n, U = f.brU || 1, P0 = n => { const b = BB[nm(n)]; return [b.p.x, b.p.y, b.p.z]; };
    { const miss = REQ.filter(r => !BB[nm(r)]); if (miss.length) throw new Error('br.js: ' + (f.brMdl || 'modellen') + ' mangler ben for ' + miss.join(', ') + ' (gi o.map i BR.figure)'); }
    const par = (a, b) => BB[nm(a)].b.parent === BB[nm(b)].b, SPH = par('Spine1', 'Hips');   /* ryggen under hofta (ikke ved siden av, som hos Brendan): da får den hoftas dreining */
    const LEG = [['LThigh', 'LLeg', 'LFoot', 'LToe'], ['RThigh', 'RLeg', 'RFoot', 'RToe']], ARM = [['LShoulder', 'LArmA', 'LForeArm', 'LHand'], ['RShoulder', 'RArmA', 'RForeArm', 'RHand']], FING = [['LFingerB', 'LFingerC', 'LFingerD'], ['RFingerB', 'RFingerC', 'RFingerD']];
    const PH = P0('Hips'), PS = ['Spine1', 'Spine2', 'Spine3'].map(P0), PN = P0('Neck'), PD = P0('Head');
    const TH = LEG.map(l => P0(l[0])), KN = LEG.map(l => P0(l[1])), AN = LEG.map(l => P0(l[2])), LA = len(sub(KN[0], TH[0])), LB = len(sub(AN[0], KN[0])), AY = AN[0][1];
    const CL = ARM.map(l => P0(l[0])), SHO = ARM.map(l => P0(l[1])), UA = len(sub(P0('LForeArm'), SHO[0])), FA = len(sub(P0('LHand'), P0('LForeArm')));
    const THH = LEG.map(l => par(l[0], 'Hips')), AXA = ARM.map((l, i) => f.brArm === 'x' ? [[i ? -1 : 1, 0, 0], [i ? -1 : 1, 0, 0]] : [nrm(sub(P0(l[2]), P0(l[1]))), nrm(sub(P0(l[3]), P0(l[2])))]);   /* armenes retning i hvile (overarm, underarm) */
    const HEEL = -0.11 * U - AN[0][2], BALL = 0.21 * U - AN[0][2];   /* hælen og tåballen fra ankelen langs foten (målt på flaten: hælen −0,14, tåballen 0,21, tåspissen 0,38) */
    /* kvaternionene: frame() er dreiningen som tar to retninger i hvile (a0, og b0 vinkelrett på den) til to nye; put() skriver benets egen dreining når forelderens samlede er Dp */
    const Qn = () => new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), M0 = new T.Matrix4(), M1 = new T.Matrix4(), I0 = new T.Quaternion();
    const qAx = (ax, an) => Qn().setFromAxisAngle(va.set(ax[0], ax[1], ax[2]).normalize(), an), rv = (q, a) => { va.set(a[0], a[1], a[2]).applyQuaternion(q); return [va.x, va.y, va.z]; };
    const frame = (a0, b0, a1, b1) => { b0 = nrm(perp(b0, a0)); b1 = nrm(perp(b1, a1)); const c0 = cross(a0, b0), c1 = cross(a1, b1);
      M0.makeBasis(va.set(a0[0], a0[1], a0[2]), vb.set(b0[0], b0[1], b0[2]), vc.set(c0[0], c0[1], c0[2])); M1.makeBasis(va.set(a1[0], a1[1], a1[2]), vb.set(b1[0], b1[1], b1[2]), vc.set(c1[0], c1[1], c1[2]));
      return Qn().setFromRotationMatrix(M1.multiply(M0.transpose())); };
    const put = (n, Dp, Db) => { const b = BB[nm(n)]; if (b) b.d = Dp ? Dp.clone().invert().multiply(Db) : Db.clone(); };
    /* to ledd (lår og legg, overarm og underarm) til et mål, med kneet eller albuen mot pole; utenfor rekkevidde strekkes leddet mot målet */
    const ik = (Hp, A, pole, a, b) => { let d = sub(A, Hp), c = len(d); const cm = (a + b) * 0.9995; if (c > cm) { d = mul(d, cm / c); c = cm; } c = max(c, abs(a - b) + 1e-3);
      const u = nrm(d), ca = (a * a + c * c - b * b) / (2 * a * c), sa = Math.sqrt(max(0, 1 - ca * ca)), w = nrm(perp(pole, u)); return { K: add(Hp, add(mul(u, a * ca), mul(w, a * sa))), W: add(Hp, mul(u, c)), w }; };
    /* ---- planen: fotavtrykkene i verden, regnet én gang ---- */
    const vAt = t => (WSH(t + 0.004) - WSH(t - 0.004)) / 0.008, stepL = v => D0 * Math.pow(max(v, 0.02 * kH) / V0, 0.55);
    const yawS = s => { const d = WP.dir(min(s, WSL - 0.4 * kH), 0.4 * kH); return Math.atan2(d[0], d[2]); };
    const fpAt = (x, z, y, sd, fw, ut) => { const g = sd ? -1 : 1; return { x: x + sin(y) * fw + cos(y) * ut * g, z: z + cos(y) * fw - sin(y) * ut * g, y: y + g * TOE }; };
    let tStop = 0; for (let t = 0; t < 120; t += 1 / 240) if (vAt(t) > 1e-3) tStop = t;   /* når han står */
    const E = [[], []], C0 = WP.at(min(WSH(tStop + 1), WSL)), Y0 = yawS(WSH(tStop + 1)), Y1 = Y0 + TU, ST = (o.steps || []).map(b => [b[0], b[1], b[2], b[7] != null ? b[7] : TU / RAD, b[3], b[4], b[5], b[6]]);
    { const pl = [null, null], tp = [0, 0], T0 = -3, DT = 1 / 240; let sw = null;
      { const v = vAt(T0), d = stepL(v), s = WSH(T0); [[0, LEAD * d, T0], [1, LEAD * d - d, T0 - 0.28]].forEach(([sd, ds, tl]) => { const p = WP.at(s + ds), q = fpAt(p[0], p[2], yawS(s + ds), sd, 0, WW); q.s = s + ds; pl[sd] = q; tp[sd] = tl; E[sd].push({ t0: tl - 1, t1: tl, fr: q, to: q, hs: HS0, lo: LO0 }); }); }
      for (let t = T0; t < tStop + 0.3; t += DT) {
        if (sw) { if (t < sw.t1) continue; pl[sw.sd] = sw.to; tp[sw.sd] = sw.t1; sw = null; }
        const v = vAt(t); if (v < 0.07 * kH) continue;
        const j = pl[0].s <= pl[1].s ? 0 : 1, d = stepL(v), per = d / max(v, 0.2 * kH), tsw = min(0.5, max(0.36, 0.78 * per)), tds = max(0.07, per - tsw);
        if (t - tp[1 - j] < tds) continue;
        const t1 = t + tsw, s1 = WSH(t1) + LEAD * stepL(vAt(t1)), p = WP.at(s1), q = fpAt(p[0], p[2], yawS(s1), j, 0, WW); q.s = s1;
        sw = { sd: j, t0: t, t1, fr: pl[j], to: q, hs: HS0 * c01(v / (0.35 * kH)), lo: LO0 * c01(0.25 + v / V0) }; E[j].push(sw); pl[j] = null; }
      /* vendingen starter når det siste skrittet har landet (og den foten har stått litt): foten på siden han snur mot først, så den andre */
      if (TU) { const f1 = TU < 0 ? 1 : 0, last = [E[0][E[0].length - 1].t1, E[1][E[1].length - 1].t1], a0 = max(tStop + 0.14, last[f1] + 0.22, max(last[0], last[1]) + 0.1), b0 = a0 + 0.46;
        ST.unshift([f1, a0, a0 + 0.42, TU / RAD * 36 / 70, 0.02 * kH, 0.055 * kH, 4, 8], [1 - f1, b0, b0 + 0.44, TU / RAD, 0.05 * kH, 0.06 * kH, 6, 10]); } }
    for (const b of ST) E[b[0]].push({ t0: b[1], t1: b[2], to: fpAt(C0[0], C0[2], Y0 + b[3] * RAD, b[0], b[4], b[5]), hs: b[6] * RAD, lo: b[7] * RAD });
    for (const e of E) { e.sort((p, q) => p.t0 - q.t0); for (let k = 1; k < e.length; k++) e[k].fr = e[k - 1].to; }
    const HS = []; E.forEach((e, sd) => e.forEach(s => HS.push([s.t1, sd]))); HS.sort((p, q) => p[0] - q[0]);
    const TURN = TU ? [ST[0][1] - 0.08, ST[1][2] - ST[0][1] + 0.12] : [1e9, 1];   /* kroppen dreies mens føttene setter seg */
    /* ---- foten på tiden t: ankelen i verden, retningen, foten (θ: + tåa opp) og tærne ---- */
    const angMix = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
    const ankW = (q, th) => { const pv = th >= 0 ? HEEL : BALL, fw = (-pv * cos(th) - AY * sin(th) + pv) * BRS, up = (-pv * sin(th) + AY * cos(th)) * BRS; return [q.x + sin(q.y) * fw, up, q.z + cos(q.y) * fw]; };
    const footAt = (sd, t) => { const e = E[sd]; let k = 0; while (k + 1 < e.length && e[k + 1].t0 <= t) k++; const s = e[k], n = e[k + 1];
      if (t < s.t1) { const u = c01((t - s.t0) / (s.t1 - s.t0)), a0 = ankW(s.fr, -s.lo), a1 = ankW(s.to, s.hs), h = sm5(u), th = mix(-s.lo, s.hs, sm5((u - 0.1) / 0.8)), cl = CLR * min(1, (s.t1 - s.t0) / 0.32) * sin(PI * Math.pow(u, 0.8));
        return { p: [mix(a0[0], a1[0], h), mix(a0[1], a1[1], h) + cl, mix(a0[2], a1[2], h)], y: angMix(s.fr.y, s.to.y, h), th, toe: th, sw: 1 }; }
      const tl = t - s.t1, rl = s.hs * (1 - sm5(tl / (s.hs >= 0 ? 0.12 : 0.09))), hr = n ? max(s.t1 + 0.55 * (n.t0 - s.t1), n.t0 - 0.3) : 1e9, up = n && t > hr ? n.lo * Math.pow(c01((t - hr) / (n.t0 - hr)), 1.5) : 0, th = rl - up;
      return { p: ankW(s.to, th), y: s.to.y, th, toe: max(0, th), sw: 0 }; };
    /* ---- hofta: stedet (stien, så stoppunktet og flyttene), retningen og gangens fase (u fra en landing til den neste, og hvilken fot som bærer) ---- */
    const SH = o.shift || [], shiftAt = t => SH.reduce((n, k) => n + k[2] * sm5((t - k[0]) / k[1]), 0);
    const center = t => { const p = WP.at(WSH(t)), sh = shiftAt(t); return [p[0] + sin(Y1) * sh, p[2] + cos(Y1) * sh]; };
    const bodyYaw = t => yawS(WSH(t)) + TU * sm5((t - TURN[0]) / TURN[1]) + (YW ? YW(t) : 0);
    const gaitAt = t => { let i = 0; while (i + 1 < HS.length && HS[i + 1][0] <= t) i++; const a = HS[i], b = HS[i + 1]; return { u: b ? c01((t - a[0]) / max(0.05, b[0] - a[0])) : 1, sd: a[1] }; };
    /* ---- skuespillet: nivåer i tiden, og fjærene gir bevegelsen ---- */
    const lv = keys => t => { let v = 0; for (const k of keys || []) { if (t < k[0]) break; v = k[2] ? mix(v, k[1], sm5((t - k[0]) / k[2])) : k[1]; } return v; }, t0Of = keys => keys && keys.length ? keys[0][0] - 0.5 : -2;   /* [t, verdi, (overgang i s: valgfri, Giratina runde 2)] */
    const spring = (keys, f, z) => X.follow(lv(keys), { f, z, t0: t0Of(keys) });
    const crouch = spring(act.crouch, 1.5, 0.75), guard = spring(act.guard, 2.0, 0.8), FL = act.flinch || [], flinch = X.follow(t => FL.reduce((n, q) => n + stp(t, q, q + 0.2), 0), { f: 3.4, z: 0.5, t0: FL.length ? FL[0] - 0.5 : -2 });
    const lu = spring(act.lampUp, 1.2, 0.85), li = spring(act.lampIn, 2.4, 0.7), ll = spring(act.lampLow, 0.9, 0.9);
    const tense = act.tense ? spring(act.tense, 1.6, 0.8) : null, bal = act.bal ? spring(act.bal, 2.2, 0.7) : null, sink = act.sink ? spring(act.sink, 1.8, 0.72) : null;   /* valgfrie (Giratina runde 2) */
    /* blikket: en rekke mål, og en fjær som lar hodet finne dem (blikket leder, brystet følger en tredel) */
    const GZ = (o.gaze || [[-99, 'fram']]).slice().sort((p, q) => p[0] - q[0]);
    const tgt = (m, t) => { if (typeof m === 'function') return m(t); if (Array.isArray(m)) return m;
      if (m === 'bort') { const c = center(t), y = bodyYaw(t); return [c[0] + (cos(y) * 1.3 + sin(y) * 0.4) * kH, 0.15 * kH, c[1] + (-sin(y) * 1.3 + cos(y) * 0.4) * kH]; }
      const a = WP.at(min(WSL + kH, WSH(t) + 1.9 * kH)); return [a[0], 0.5 * kH, a[2]]; };
    const gaze = X.follow(t => { let g = tgt(GZ[0][1], t); for (let i = 1; i < GZ.length && GZ[i][0] <= t; i++) g = mix3(g, tgt(GZ[i][1], t), (GZ[i][3] == null ? 1 : GZ[i][3]) * sm5((t - GZ[i][0]) / max(1e-3, GZ[i][2] || 0.5))); return g; }, { f: 2.0, z: 0.9, t0: -2 });
    /* lykta: en fjær på hånda med målets fart (så den henger rett i jevn fart) gir pendelen: utslaget = −akselerasjonen · ℓ / g */
    const handAp = t => { const c = center(t), y = bodyYaw(t), g = gaitAt(t), sw = (g.sd ? -1 : 1) * 0.012 * kH * min(1.3, vAt(t) / V0) * sin(PI * g.u), L = lu(t), Li = li(t), fo = (0.11 + 0.12 * L - 0.05 * Li) * kH, ut = -0.07 * kH + sw;
      return [c[0] + sin(y) * fo + cos(y) * ut, (0.56 + 0.17 * L - 0.05 * ll(t)) * kH, c[1] + cos(y) * fo - sin(y) * ut]; };
    const lamp = LP ? X.follow(handAp, { f: 1.0, z: 0.18, t0: -2, mf: 1 }) : null;
    const step = (S, t, w) => {
      RG.reset(); w = w || {}; const v = vAt(t), gk = min(1.3, v / V0), g = gaitAt(t), sg = g.sd ? -1 : 1, pu = PI * g.u, g2 = gaitAt(t - 0.08), aw = -(g2.sd ? -1 : 1) * cos(PI * g2.u) * gk, wd = w.wet || 0;   /* aw: venstre arm fram (+) når høyre bein er fram, litt etter */
      let al = -sg * 5.5 * RAD * gk * cos(pu), be = sg * 3.2 * RAD * gk * sin(pu), sway = sg * 0.012 * kH * gk * sin(pu);   /* hofta: vrir med beinet som svinger, synker på svingsiden og går mot foten som bærer */
      const tn = tense ? c01(tense(t)) : 0, bl = bal ? c01(bal(t)) : 0, sk = sink ? c01(sink(t)) : 0, bv = BT ? BT(t) : null, bp = bv ? bv[0] : 0, bd = bv ? bv[1] : 0, ln = LN ? LN(t) : null;   /* valgfrie (Giratina runde 2) */
      if (ln) { sway += ln[0]; be += ln[0] / (0.04 * kH) * 3 * RAD; }   /* vekten på den ene foten: hofta over den, og den andre siden senker seg */
      let cr = c01(crouch(t)), fl = flinch(t), gd = c01(guard(t)), psi = bodyYaw(t), c = center(t), cy = cos(psi), sy = sin(psi), rx = c[0] + cy * sway, rz = c[1] - sy * sway;
      if (ln) { rx += sy * ln[1]; rz += cy * ln[1]; }
      const Dh = qAx([0, 1, 0], al).multiply(qAx([0, 0, 1], be)).multiply(qAx([1, 0, 0], (3 + 12 * cr + 14 * sk) * RAD)), HJ = TH.map(h => add(PH, rv(Dh, sub(h, PH))));
      /* hoftas høyde: stående med litt bøyde knær (lavere når han kryper sammen), men aldri høyere enn beina rekker til føttene (en myk minste verdi): da synker hofta i dobbeltstøtten */
      const F = [footAt(0, t), footAt(1, t)], Lm = 0.993 * (LA + LB) * BRS, cs = [-(0.01 + 0.006 * min(1, gk) + 0.15 * cr) * BRS];
      if (sk) cs[0] -= 0.34 * sk * BRS;   /* dypere ned (valgfri) */
      for (let i = 0; i < 2; i++) { const h = HJ[i], hx = rx + (h[0] * cy + h[2] * sy) * BRS, hz = rz + (-h[0] * sy + h[2] * cy) * BRS, a = F[i].p, dx = Math.hypot(a[0] - hx, a[2] - hz); cs.push(a[1] + Math.sqrt(max(0, Lm * Lm - dx * dx)) - h[1] * BRS); }
      const mn = min(...cs), ry = mn - 0.004 * kH * Math.log(cs.reduce((n, x) => n + Math.exp(-(x - mn) / (0.004 * kH)), 0));
      f.root.position.set(rx, ry, rz); f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(BRS);
      const loc = a => { const x = (a[0] - rx) / BRS, y = (a[1] - ry) / BRS, z = (a[2] - rz) / BRS; return [x * cy - z * sy, y, x * sy + z * cy]; };
      for (let i = 0; i < 2; i++) { const n = LEG[i], ft = F[i], yr = ft.y - psi, r = ik(HJ[i], loc(ft.p), [sin(yr) + (i ? -0.12 : 0.12), 0, cos(yr)], LA, LB);
        const Dt = frame(nrm(sub(KN[i], TH[i])), [0, 0, 1], nrm(sub(r.K, HJ[i])), r.w), Dl = frame(nrm(sub(AN[i], KN[i])), [0, 0, 1], nrm(sub(r.W, r.K)), r.w);
        const Df = qAx([0, 1, 0], yr).multiply(qAx([1, 0, 0], -ft.th)), Dtt = qAx([0, 1, 0], yr).multiply(qAx([1, 0, 0], -ft.toe)); put(n[0], THH[i] ? Dh : null, Dt); put(n[1], Dt, Dl); put(n[2], Dl, Df); put(n[3], Df, Dtt); }
      put('Hips', null, Dh);
      /* blikket (i figurens ramme): dreiningen og høyden, mykt begrenset; hodet ned i regnet, når han kryper sammen og når han rykker til */
      const gz = loc(gaze(t)), gl = nrm(sub(gz, PD)); let gy = Math.atan2(gl[0], gl[2]), gp = Math.atan2(gl[1], Math.hypot(gl[0], gl[2])); gy = 1.7 * Math.tanh(gy / 1.7); gp = 1.05 * Math.tanh(gp / 1.05) - (12 * wd + 14 * cr + 10 * fl) * RAD * (1 - 0.6 * gd);
      const ty = -0.55 * al + 0.3 * gy, tx = (3 + 2 * min(1, gk) + 10 * wd + 22 * cr + 8 * fl + 12 * sk + 7 * tn - 1.8 * bd * sin(bp)) * RAD - 0.25 * max(0, gp - 0.35), tz = -0.45 * be;   /* brystet: mot hofta, en tredel etter blikket, fram i regnet og når han kryper sammen, bakover når han ser høyt opp */
      const Ds = qAx([0, 1, 0], ty).multiply(qAx([1, 0, 0], tx)).multiply(qAx([0, 0, 1], tz)), Ds1 = I0.clone().slerp(Ds, 0.35), Ds2 = I0.clone().slerp(Ds, 0.7), Ds3 = Ds;
      put('Spine1', SPH ? Dh : null, Ds1); put('Spine2', Ds1, Ds2); put('Spine3', Ds2, Ds3);
      const gd3 = [cos(gp) * sin(gy), sin(gp), cos(gp) * cos(gy)], Dhd = frame([0, 0, 1], [0, 1, 0], gd3, nrm(mix3([0, 1, 0], rv(Ds3, [0, 1, 0]), 0.5))), Dn = Ds3.clone().slerp(Dhd, 0.42); put('Neck', Ds3, Dn); put('Head', Dn, Dhd);
      /* armene: skuldrene trekkes opp i regnet og når han rykker til; venstre svinger eller holdes opp foran ansiktet; høyre holder lykta (fram, løftet, inntil kroppen eller nede),
         eller svinger som venstre og kommer halvt opp foran brystet når han dekker seg */
      const p2 = add(PS[0], rv(Ds1, sub(PS[1], PS[0]))), p3 = add(p2, rv(Ds2, sub(PS[2], PS[1]))), hd = add(add(p3, rv(Ds3, sub(PN, PS[2]))), rv(Dn, sub(PD, PN))), shr = 0.06 + 0.1 * wd + 0.28 * fl + 0.12 * gd + 0.16 * tn + 0.04 * bd * (0.5 + 0.5 * sin(bp));
      for (let i = 0; i < 2; i++) { const n = ARM[i], gs = i ? -1 : 1, Dc = Ds3.clone().multiply(qAx([0, 0, 1], gs * shr)), sh = add(add(p3, rv(Ds3, sub(CL[i], PS[2]))), rv(Dc, sub(SHO[i], CL[i]))); let W, pole, curl;
        if (!i || !LP) { const ax = i ? -aw : aw, ph = 20 * RAD * ax, ab = 9 * RAD, ua = [gs * sin(ab), -cos(ab) * cos(ph), cos(ab) * sin(ph)], ep = (10 + 16 * max(0, ax)) * RAD, fa = add(mul(ua, cos(ep)), mul(nrm(perp([0, 0, 1], ua)), sin(ep)));
          const Wsw = add(sh, rv(Ds3, add(mul(ua, UA), mul(fa, FA)))), Whf = add(sh, rv(Ds3, mul([-0.1 * gs, -0.36, 0.36], U))), Wgd = add(hd, rv(Ds3, mul([-0.05 * gs, -0.06, 0.3], U))), gi = i ? 0.5 * gd : gd;
          W = gi < 0.5 ? mix3(Wsw, Whf, gi * 2) : mix3(Whf, Wgd, gi * 2 - 1); pole = rv(Ds3, nrm(mix3([0.3 * gs, 0, -1], [gs, -0.5, -0.15], c01(gi * 1.5)))); curl = mix(0.22, 0.12, gi); }
        else { const L = max(0, lu(t)), Li = max(0, li(t)), Ll = max(0, ll(t)), wb = max(0, 1 - L - Li - Ll), sm = wb + L + Li + Ll, sw2 = -0.03 * aw, ws = [wb / sm, L / sm, Li / sm, Ll / sm];
          const PT = [[0.02, -0.64, 0.3 + sw2], [0.04, -0.18, 0.66], [0.08, -0.5, 0.18], [-0.06, -0.76, 0.12]], PP = [[-0.7, -0.25, -0.65], [-0.6, -0.7, -0.3], [-0.8, -0.4, -0.4], [-0.3, 0, -1]];
          W = add(sh, rv(Ds3, mul(PT.reduce((s, q, k) => add(s, mul(q, ws[k])), [0, 0, 0]), U))); pole = rv(Ds3, nrm(PP.reduce((s, q, k) => add(s, mul(q, ws[k])), [0, 0, 0]))); curl = 0.9; }
        if ((tn || bl) && (!i || !LP)) { /* valgfrie (Giratina runde 2): spent (hendene inn mot kroppen, knyttet) og balansen (armene ut, åpne hender), der armen ikke dekker ansiktet */
          const fr = 1 - sm5((i ? 0.5 : 1) * gd * 1.6), Wtn = add(sh, rv(Ds3, mul([0.11 * gs, -0.6, 0.17], U))), Wbl = add(sh, rv(Ds3, mul([0.6 * gs, -0.36, 0.16], U))), kt = tn * fr * (1 - bl), kb = bl * fr;
          W = mix3(mix3(W, Wtn, kt), Wbl, kb); pole = nrm(mix3(pole, rv(Ds3, nrm([0.5 * gs, -0.5, -0.7])), max(kt, kb))); curl = mix(curl, kb > kt ? 0.06 : 0.45, max(kt, kb)); }
        const r = ik(sh, W, pole, UA, FA), Du = frame(AXA[i][0], [0, 0, -1], nrm(sub(r.K, sh)), r.w), Dfo = frame(AXA[i][1], [0, 0, -1], nrm(sub(r.W, r.K)), r.w), Dw = Dfo.clone().multiply(qAx([0, 0, 1], -gs * 0.25));
        put(n[0], Ds3, Dc); put(n[1], Dc, Du); put(n[2], Du, Dfo); put(n[3], Dfo, Dw);
        for (const fn of FING[i]) { let Dp = Dw, a = 0; for (let k = 1; k <= 3; k++) { a += curl * [0.9, 1.1, 0.7][k - 1]; const Dk = Dw.clone().multiply(qAx([0, 0, 1], -gs * a)); put(fn + k, Dp, Dk); Dp = Dk; } } }
      f.apply();
      /* lykta henger fra knokene: pendelen dreier den om hanken, og hanken står i hånda */
      if (LP && LP.G) { const G = LP.G, at = LP.at || [0, 0, 0], sc = LP.scale || 1, hp = f.at(BB[nm('RFingerB1')] ? nm('RFingerB1') : nm('RHand')), e = sub(lamp(t), handAp(t)), pq = Qn().setFromUnitVectors(va.set(0, -1, 0), vb.set(e[0], -(LP.len || 0.1 * kH), e[2]).normalize()), gq = pq.multiply(qAx([0, 1, 0], psi));
        G.quaternion.copy(gq); G.scale.setScalar(sc); vc.set(at[0] * sc, at[1] * sc, at[2] * sc).applyQuaternion(gq); G.position.set(hp.x - vc.x, hp.y - vc.y, hp.z - vc.z); }
      return psi; };
    return { act: step, E, HS, TURN, footAt, tStop, rig: RG }; };   /* rig (Mewtwo 4.6): til en gest oppå bevegelsen (kastet) */
})();
