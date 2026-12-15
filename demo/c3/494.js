'use strict';
/* Fokusdex – Victini i 3D (v4 «Seierssprettet», bygget av Fable 15.12 etter work/raids3d/victini/til_fable.md, bevegelseskortet og Jazz sin tilbakemelding på v3). Hentes av
   G3C.load(494).
   'c3:494'  introen. Liberty Garden i gyllen time, med fyret og en klippe ute i bukta. Victini står på en stein i gresset og spiser en makron. Den ser oss, blir glad og
             spretter: opp, en sirkel i lufta, stupet mot oss og svevet foran oss med armene ut. Saltoen bakover til steinen, vendt mot sjøen, og øynene lukkes. Så V-create: V-en på
             hodet gløder, kula, flammene i gresset, flammevingene slår ut i V bak den, hendene samles, og UTFALLET: den stuper rett over oss med V-en av ild bak seg og farer lavt
             over sjøen mot klippen. TREFFET på låtas slag: den går tvers gjennom, kjempe-V-en av ild reiser seg over kløfta, steinene regner i sjøen, og sjokket når land. Den
             kommer hjem med sot på kinnet, stanser rett foran oss, slår en salto bakover og lander i gresset, og gjør V-tegnet foran klippen den kløvde.
   'c3:494a' arenaen i kampen: gresset ved steinen slik filmen sluttet, med den kløvde klippen og sola bak.
   1 enhet = 1 m. Steinen står i origo med toppen på y = YS, gresset rundt er y ≈ 0 og havet ligger på SEA. Klippen STK er 12,5 m høy, 61 m ute. Kameraet i kampen ser mot −z.
   Victini er HT = 0,62 m fra tå til øretupp (0,4 m i Pokédex uten ørene).
   KROPPEN: 3DS-modellen har ingen animasjoner, men arkivets modell (pakkens victini_ark.glb) har spillets eget klipp på 10,9 s. Den leser dårligere (lavere oppløsning, rødere
   ører, få ansikter, ingen flamme), så filmen bruker 3DS-modellen hele veien og OVERFØRER klippet til den (mkClip). Håndlaget er bare armene med makronen, blikket opp mot oss,
   hendene samlet foran brystet og V-tegnet. Flammen på pannen (AuraSkin) og gløden i V-en (BodyB) er modellens egne flater, skjult til den lader. ØRENE: vektene i pakkens
   modell er feil i tuppene og i hele høyre øre, og rettes ved lasting (fixEars), så tuppene er rette i alle bilder. G3D.alt[494] = 'gammel' viser sprite-filmen som før.
   Det som er bygget, prinsippene, klagene og det som er åpent: work/raids3d/victini/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, FX = X.fx, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const bump = (t, a, b, c, d) => sm5((t - a) / (b - a)) * (1 - sm5((t - c) / (d - c)));
  const alt = () => String((G3D.alt && G3D.alt[494]) || ''), dbg = () => typeof window !== 'undefined' ? (window.VI || (window.VI = {})) : {};

  /* ---------- TIDENE. Filmen går på kamplåta fra 127,79 s (def.at), et taktstrek: 175 slag i minuttet, og låta går inn for fullt 10,96 s inn i filmen.
     B(k) er slag k i filmen (slag 32 = 10,96; en takt er åtte slag = 2,74 s). Hullet i låta (5,5–8,2) er roen før ladingen, oppbyggingen (8,22–10,96) er ladingen. ---------- */
  const BEAT = 60 / 175, B = k => 10.96 + (k - 32) * BEAT;
  /* v4 (Jazz 15.12: «Mer action og bedre v-create»): spranget er større og ender foran oss på slag 14, saltoen tilbake til steinen går fra slag 18 til 20 (klippet til sjøsiden midt i den), og V-create
     har fått utfallet og treffet: fra slippet (32) stormer den over sjøen med flammevingene i V, klippet kommer idet den fyller linsa (11,42), vi følger den lavt over vannet til 38, og på slag 40 (13,70, låtas slag)
     går den tvers gjennom klippen i bukta, der kjempe-V-en av ild reiser seg. Sjokket når land på slag 44, og den er tilbake og lander på 51 som før. */
  const Q = { SEE: B(8) - 0.2, CUTB: B(8), SATS: B(10) - 0.3, HOP: B(10), POSE: B(14), FLIP: B(18), CUTC: B(19), LAND2: B(20), GLOW: B(22),
    LIFT: B(24), RING: B(26), BROW: B(28), BIGV: B(30), GATHER: B(31), GO: B(32), CUTF: 11.42, CUTD: B(38), IMP: B(40), ARR: B(44), CUTE: B(48), LAND3: B(51), NAME: B(56), LEN: 21.5 };

  /* ---------- KURVER ---------- */
  const bk = s => u => K.back(u, s == null ? 1.7 : s), eo3 = u => 1 - Math.pow(1 - c01(u), 3), I5 = x => x * x * x - x * x * x * x / 2;
  /* farten som et trapes med myke ramper: a = andelen av tiden til full fart, d = andelen til stopp. Gir plassen 0–1. */
  const trap = (u, a, d) => { u = c01(u); const V = 1 / (1 - (a + d) / 2); if (u < a) return V * a * I5(u / a); if (u <= 1 - d) return V * (a / 2 + u - a); const x = (u - (1 - d)) / d; return V * (a / 2 + 1 - a - d + d * (x - I5(x))); };
  const bez = (a, b, c, d, u) => { const v = 1 - u, k0 = v * v * v, k1 = 3 * v * v * u, k2 = 3 * v * u * u, k3 = u * u * u; return [0, 1, 2].map(i => k0 * a[i] + k1 * b[i] + k2 * c[i] + k3 * d[i]); };
  const rotY = (v, a) => [v[0] * cos(a) + v[2] * sin(a), v[1], -v[0] * sin(a) + v[2] * cos(a)];
  /* En bane gjennom punkter med tider [[t, [x, y, z]], …]: kubisk Hermite med tangenter fra nabopunktene (går gjennom alle punktene, glatt fart). Gir plassen og farten. */
  const path = pts => { const n = pts.length, m = pts.map((q, i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], dt = b[0] - a[0] || 1; return [0, 1, 2].map(k => (b[1][k] - a[1][k]) / dt); });
    const at = t => { if (t <= pts[0][0]) return { p: pts[0][1].slice(), v: m[0] }; if (t >= pts[n - 1][0]) return { p: pts[n - 1][1].slice(), v: m[n - 1] }; let i = 0; while (t > pts[i + 1][0]) i++;
      const h = pts[i + 1][0] - pts[i][0], u = (t - pts[i][0]) / h, u2 = u * u, u3 = u2 * u, a = pts[i][1], b = pts[i + 1][1], p = [], v = [];
      for (let k = 0; k < 3; k++) { p.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * m[i][k] + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * h * m[i + 1][k]);
        v.push(((6 * u2 - 6 * u) * a[k] + (3 * u2 - 4 * u + 1) * h * m[i][k] + (6 * u - 6 * u2) * b[k] + (3 * u2 - 2 * u) * h * m[i + 1][k]) / h); }
      return { p, v }; }; return at; };
  const wrap = a => Math.atan2(sin(a), cos(a));

  /* ---------- MÅLENE ---------- */
  const HT = 0.62, YS = 0.4, PIV = 0.22;            /* Victini fra tå til øretupp · toppen av steinen · tyngdepunktet over sålene (det hun dreier om i lufta) */
  const ST = [0, YS, 0];                             /* der den står på steinen */
  const Y0 = 8 * RAD;                               /* den står vendt mot høyre for kameraet mens den spiser */
  const CAMA = [-0.78, 0.52, 1.62], CAMB = [0.2, 0.62, 2.55], CAMC = [0.36, 0.52, -2.3], CAMD = [1.3, 2.2, 2.9], CAME = [0.9, 0.2, 3.0];
  const PP = [0.02, 0.5, 1.4];                       /* der den stopper foran oss (føttene) */
  const L3 = [-0.15, 0, 1.2];                        /* der den lander til slutt */
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const YB = yawTo(ST, CAMB), YP = yawTo(PP, CAMB), YC = yawTo(ST, CAMC), YE = yawTo(L3, CAME);

  /* ---------- FIGUREN ---------- */
  /* ØRENE (Jazz 15.12: «øverst på tuppene så er de bøyd, det skal de ikke være»). Feilen ligger i vektene i pakkens modell, ikke i klippet: de øverste punktene i hvert øre
     (og en stripe i flammen) er vektet til roten (ben 0), og hele høyre øre er vektet til hodet alene, ikke til REar. I hvile ser ingen det, men straks hodet eller ørene dreier,
     blir tuppene stående igjen og øret knekker øverst, og høyre øre fulgte aldri spillets ørebevegelse. Her rettes vektene idet modellen lastes: punktene som hang på roten,
     får øret på sin side fullt ut, og høyre øre får vektene til punktet speilet om midten på venstre (LEar → REar). Hvert nett rettes én gang (merket i userData). */
  const fixEars = f => f.root.traverse(q => { if (!q.isSkinnedMesh || !q.geometry || q.geometry.userData.vi494) return; const g = q.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; g.userData.vi494 = 1; if (!P || !SI || !SW) return;
    const bn = q.skeleton.bones.map(b => b.name), iL = bn.indexOf('LEar'), iR = bn.indexOf('REar'), iH = bn.indexOf('Head'), n = P.count; if (iL < 0 || iR < 0 || iH < 0) return; let ch = 0;
    const wOf = (i, b) => { let w = 0; for (let c = 0; c < 4; c++) if (SI.getComponent(i, c) === b) w += SW.getComponent(i, c); return w; }, one = (i, b) => { SI.setXYZW(i, b, 0, 0, 0); SW.setXYZW(i, 1, 0, 0, 0); ch++; };
    for (let i = 0; i < n; i++) if (wOf(i, 0) > 0.5) one(i, P.getX(i) >= 0 ? iL : iR);
    const L = []; for (let i = 0; i < n; i++) if (P.getX(i) > 0.02) L.push(i);
    for (let i = 0; i < n; i++) { const x = P.getX(i); if (x > -0.02 || wOf(i, iH) < 0.999) continue; const y = P.getY(i), z = P.getZ(i); let bj = -1, bd = 9;   /* høyst 3 enheter unna (flammen er ikke helt speilet) */
      for (const j of L) { const dx = P.getX(j) + x, dy = P.getY(j) - y, dz = P.getZ(j) - z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; bj = j; } }
      if (bj < 0 || wOf(bj, iL) <= 0) continue; for (let c = 0; c < 4; c++) { const b = SI.getComponent(bj, c); SI.setComponent(i, c, b === iL ? iR : b); SW.setComponent(i, c, SW.getComponent(bj, c)); } ch++; }
    if (ch) { SI.needsUpdate = true; SW.needsUpdate = true; } });
  const mkFig = (K, T, S) => { const gl = K.model('victini'); if (!gl) throw new Error('victini.glb mangler i pakken');
    const f = K.figure(gl, { rules: [[/BodyB1/, { mask: 1 }], [/AuraEf/, { mask: 1, key: 'aura' }]] }); S.scene.add(f.root); S.figs.push(f); S.f = f; if (!dbg().ore0) fixEars(f);
    f.root.traverse(q => { if (q.isMesh) { if (q.userData.mn === 'AuraEf') S.aura = q; else if (q.userData.mn === 'BodyB1') S.vglow = q; } });
    if (S.aura) S.aura.visible = false; if (S.vglow) S.vglow.visible = false;
    /* målene i hvile: figuren skaleres så øretuppen står HT over sålen */
    f.clear(); f.apply(); f.root.updateWorldMatrix(true, true); const wp = n => f.bones[n].getWorldPosition(new T.Vector3());
    const ear = wp('EndLEar').y, toe = min(wp('EndLToe').y, wp('LToe').y, wp('LFoot').y) ; S.sc = HT / (ear - toe + 0.02 * (ear - toe)); f.root.scale.setScalar(S.sc);
    S.R = X.rig(f); S.AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    mkClip(K, T, S); S.ik = FX.fot(f, { bein: [['LThigh', 'LFoot', 'LToe'], ['RThigh', 'RFoot', 'RToe']], pol: [[0.25, 0, 1], [-0.25, 0, 1]], rig: S.R });
    { const hb = f.bones.Head, dbgS = dbg().sot || [0.08, 0.225, 0.075], mk = (pt, r) => { f.root.updateWorldMatrix(true, true); const w = f.root.localToWorld(new T.Vector3(pt[0] / S.sc, pt[1] / S.sc, pt[2] / S.sc)), c = f.root.localToWorld(new T.Vector3(0, 0.275 / S.sc, 0)), n = w.clone().sub(c).normalize();
        const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), K.shader(VSD, `varying vec3 vN, vW;
${CO}
void main(){ gl_FragColor = vec4(vec3(.3, .23, .2) * (uShC + uKeyC) * .5, 1.); }`, {})); m.layers.set(1); m.frustumCulled = false; hb.add(m);
        const inv = hb.matrixWorld.clone().invert(), bq = hb.getWorldQuaternion(new T.Quaternion()), bs = hb.getWorldScale(new T.Vector3()).x; m.position.copy(w).applyMatrix4(inv);
        m.quaternion.copy(bq.invert()).multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n)); m.scale.set(r / bs, r * 0.7 / bs, r * 0.22 / bs); m.visible = false; return m; };
      S.sot = [mk(dbgS, 0.017), mk([dbgS[0] + 0.012, dbgS[1] - 0.022, dbgS[2] - 0.006], 0.009)]; }
    /* benenes plass i hvile, i figurens ramme (skalert): til føttene, hendene og kroppens midtpunkt */
    S.B0 = {}; for (const n in S.R.B) { const p = S.R.pos(n); S.B0[n] = [p.x * S.sc, p.y * S.sc, p.z * S.sc]; }
    return f; };

  /* ---------- SPILLETS EGET KLIPP (pakkens victini_ark.glb, arkivets modell fra Pokédex 3D Pro: ett klipp på 10,9 s der den bukker og hopper opp, flyr i sirkler og ruller,
     svever, lander, hopper opp med en vri, svever med armene ut, flyr mot kameraet, holder, slår en salto tilbake og lander). Arkivmodellen selv leser dårligere enn 3DS-modellen
     (256 px tekstur, rødere ører, tre øyne og tre munner mot sju og seks, og ingen flamme- eller glødeflate), så filmen bruker 3DS-modellen hele veien, og klippet OVERFØRES til den:
     arkivets skjelett spilles usynlig med AnimationMixer, og hvert 3DS-ben får dreiningen til sitt ben i arkivet, regnet i figurens ramme:
       'd'  samme dreining fra hvilen (kroppen, hodet, føttene, vingene: de står likt i hvile i begge modellene)
       'a'  som 'd', men 3DS-benet er først stilt som arkivets hvile (armene: arkivet hviler med armene fram og ned, 3DS i T), med landemerker (leddets retning og håndens tverretning)
       'f'  retningen mellom to ledd nå mot retningen i hvile (lårene: arkivet har kne, 3DS ikke; ørene: arkivet har tre ledd, 3DS ett stivt)
     S.ck = { tau: tiden i klippet, w: { bd, hd, er, aL, aR, lg, fe } vekten per gruppe (0 = håndlaget, 1 = klippet) } settes for hvert bilde. Blandingen skrives etter riggen og før
     føttene (rig.post). S.cw(tau) gir kroppens plass i klippet (meter fra hvilen), til banene. ---------- */
  const CGR = { bd: ['Waist', 'Hips', 'Spine'], hd: ['Head'], er: ['LEar', 'REar'], aL: ['LArm', 'LForeArm', 'LHand', 'LFingerA1', 'LFingerA2', 'LFingerB1', 'LFingerB2', 'LFingerC1', 'LFingerC2'],
    aR: ['RArm', 'RForeArm', 'RHand', 'RFingerA1', 'RFingerA2', 'RFingerB1', 'RFingerB2', 'RFingerC1', 'RFingerC2'], lg: ['LThigh', 'LFoot', 'LToe', 'RThigh', 'RFoot', 'RToe'], fe: ['LFeeler1', 'LFeeler2', 'RFeeler1', 'RFeeler2'] };
  const ERMAX = 6 * RAD;                              /* så mye ørene høyst dreier mot hodet (klippet alene går til 53°, og da henger hele V-en som en bue i stupet og saltoene) */
  const mkClip = (K, T, S) => { const gl = K.model('victini_ark'); if (!gl || !(gl.animations || []).length) return null;
    const g = K.figure(gl, { rules: [[/^material$/, { eye: 1 }]] }), f = S.f, RB = S.R.B, V3 = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0), Q4 = () => new T.Quaternion(), M4 = () => new T.Matrix4(); S.g = g; g.root.visible = false;
    g.clear(); g.apply(); g.root.updateWorldMatrix(true, true); const inv = M4(), tm = M4(), ts = V3(), tp = V3();
    const ap = n => g.bones[n].getWorldPosition(V3()).applyMatrix4(inv), aq = n => { const q = Q4(); tm.multiplyMatrices(inv, g.bones[n].matrixWorld).decompose(tp, q, ts); return q; };
    inv.copy(g.root.matrixWorld).invert(); const e3 = ap('LEar3').y, toe = min(ap('LToe').y, ap('LFoot').y); S.gsc = HT / ((e3 - toe) * 1.02); g.root.scale.setScalar(S.gsc); g.root.updateWorldMatrix(true, true); inv.copy(g.root.matrixWorld).invert();
    const mx = new T.AnimationMixer(gl.scene), clip = gl.animations[0], act = mx.clipAction(clip); act.setLoop(T.LoopOnce, 1); act.clampWhenFinished = true; act.play(); S.clipLen = clip.duration;
    const setT = tau => { act.enabled = true; act.paused = false; act.setEffectiveWeight(1); act.time = min(max(tau, 0), clip.duration - 1e-3); mx.update(0);
      const Bd = mx._bindings || [], ai = mx._accuIndex; for (let i = 0, n = mx._nActiveBindings || 0; i < n; i++) { const pm = Bd[i], st = pm.valueSize; pm.binding.setValue(pm.buffer, ai * st + st); }   /* alle skrives (mixeren skriver ellers bare det som er endret) */
      g.root.updateWorldMatrix(true, true); inv.copy(g.root.matrixWorld).invert(); };
    /* hvilen i begge skjelettene, i figurens ramme */
    const A0q = {}, A0p = {}; for (const n in g.bones) { A0q[n] = aq(n); A0p[n] = ap(n); }
    const B0q = n => RB[n].PR.clone().multiply(RB[n].L), bp = n => S.R.pos(n), sub3 = (a, b) => a.clone().sub(b), mid3 = (a, b) => a.clone().add(b).multiplyScalar(0.5);
    const frame = (p, s) => { const x = p.clone().normalize(), z = V3().crossVectors(x, s).normalize(), y = V3().crossVectors(z, x); return Q4().setFromRotationMatrix(M4().makeBasis(x, y, z)); };
    const J = [];   /* [3DS-ben, f(nå) → dreiningen i figurens ramme] */
    const d = (b, a) => { const C = A0q[a].clone().invert().multiply(B0q(b)); J.push([b, () => aq(a).multiply(C)]); };
    const al = (b, a, lmA, lmB, Dfix) => { const D = Dfix || frame(...lmA(n => A0p[n])).multiply(frame(...lmB(bp)).invert()), C = A0q[a].clone().invert().multiply(D).multiply(B0q(b)); J.push([b, () => aq(a).multiply(C)]); return D; };
    const fr = (b, lmA, lmB) => { const Fa0i = frame(...lmA(n => A0p[n])).invert(), R0 = B0q(b); J.push([b, () => frame(...lmA(ap)).multiply(Fa0i).multiply(R0)]); };
    d('Waist', 'Waist'); d('Hips', 'Hips'); d('Spine', 'Spine2'); d('Head', 'Head');
    for (const s of ['L', 'R']) { const o = s === 'L' ? 'R' : 'L';
      fr(s + 'Ear', P => [sub3(P(s + 'Ear3'), P(s + 'Ear1')), sub3(P('LEar1'), P('REar1'))]);
      const acr = P => sub3(P(s + 'FingerB1'), P(s + 'FingerC1'));
      al(s + 'Arm', s + 'Arm', P => [sub3(P(s + 'ForeArm'), P(s + 'Arm')), acr(P)], P => [sub3(P(s + 'ForeArm'), P(s + 'Arm')), acr(P)]);
      al(s + 'ForeArm', s + 'ForeArm', P => [sub3(P(s + 'Hand'), P(s + 'ForeArm')), acr(P)], P => [sub3(P(s + 'Hand'), P(s + 'ForeArm')), acr(P)]);
      const Dh = al(s + 'Hand', s + 'Hand', P => [sub3(mid3(P(s + 'FingerB1'), P(s + 'FingerC1')), P(s + 'Hand')), acr(P)], P => [sub3(mid3(P(s + 'FingerB1'), P(s + 'FingerC1')), P(s + 'Hand')), acr(P)]);
      for (const fn of ['A', 'B', 'C']) { const Df = al(s + 'Finger' + fn + '1', s + 'Finger' + fn + '1', P => [sub3(P(s + 'Finger' + fn + '2'), P(s + 'Finger' + fn + '1')), acr(P)], P => [sub3(P(s + 'Finger' + fn + '2'), P(s + 'Finger' + fn + '1')), acr(P)]); al(s + 'Finger' + fn + '2', s + 'Finger' + fn + '2', null, null, Df); }
      fr(s + 'Thigh', P => [sub3(P(s + 'Foot'), P(s + 'Thigh')), sub3(P(s + 'Toe'), P(s + 'Foot'))]); d(s + 'Foot', s + 'Foot'); d(s + 'Toe', s + 'Toe'); d(s + 'Feeler1', s + 'Feeler1'); d(s + 'Feeler2', s + 'Feeler2'); }
    /* 3DS-benene i rekkefølge (foreldre først), og hvem som er forelder */
    const ord = [], par = {}; { const byB = new Map(); for (const n in RB) byB.set(RB[n].b, n); const walk = b => { const n = byB.get(b); if (n) { ord.push(n); par[n] = byB.get(b.parent) || null; } for (const c of b.children) if (c.isBone) walk(c); }; for (const n in RB) if (!byB.has(RB[n].b.parent)) walk(RB[n].b); }
    const Jm = {}; for (const q of J) Jm[q[0]] = q[1]; const W = {}, QC = S.QC = {}, GW = {}; for (const k in CGR) for (const n of CGR[k]) GW[n] = k;
    /* klippets pose for 3DS-skjelettet på tiden tau: lokale dreininger per ben (QC) */
    S.clipPose = tau => { setT(tau); for (const n of ord) { const pw = par[n] ? W[par[n]] : RB[n].PR; W[n] = Jm[n] ? Jm[n]() : pw.clone().multiply(RB[n].L); QC[n] = (QC[n] || Q4()).copy(pw).invert().multiply(W[n]); } };
    /* blandingen: etter riggen, før føttene */
    S.padd = {}; const pq = Q4();
    const QA = {}; S.R.post = () => { const ck = S.ck; if (ck && ck.tau != null) { S.clipPose(ck.tau); if (ck.tau2 != null && ck.k > 0) { for (const n of ord) QA[n] = (QA[n] || Q4()).copy(QC[n]); S.clipPose(ck.tau2); for (const n of ord) QC[n].copy(QA[n].slerp(QC[n], min(1, ck.k))); } for (const n of ord) { const k = GW[n]; let w = k ? (ck.w[k] == null ? (ck.w.all || 0) : ck.w[k]) : 0;
        if (k === 'er' && w > 0) { const a = 2 * Math.acos(min(1, abs(RB[n].b.quaternion.dot(QC[n])))), m = dbg().erMax == null ? ERMAX : dbg().erMax * RAD; if (a > 1e-4) w *= m * Math.tanh(a / m) / a; }   /* ørene er stive: klippet får bare vippe dem litt mot hodet */
        if (w > 0) RB[n].b.quaternion.slerp(QC[n], min(1, w)); } }
      for (const n in S.padd) { const dq = S.padd[n], e = RB[n]; if (dq && e) e.b.quaternion.premultiply(pq.copy(e.PRi).multiply(dq).multiply(e.PR)); } S.padd = {}; };
    /* kroppens plass i klippet (Waist, meter fra hvilen), tatt opp én gang */
    { const N = Math.ceil(clip.duration * 60) + 1, tab = new Float32Array(N * 3), w0 = A0p.Waist; for (let i = 0; i < N; i++) { setT(i / 60); const w = ap('Waist'); tab[i * 3] = (w.x - w0.x) * S.gsc; tab[i * 3 + 1] = (w.y - w0.y) * S.gsc; tab[i * 3 + 2] = (w.z - w0.z) * S.gsc; }
      S.cw = tau => { const x = min(max(tau, 0), clip.duration - 1e-3) * 60, i = min(N - 2, floor(x)), k = x - i; return [0, 1, 2].map(c => mix(tab[i * 3 + c], tab[i * 3 + 3 + c], k)); }; }
    /* legg en dreining oppå (i figurens ramme, båret av forelderen): S.pad('Head', akse, vinkel) */
    S.pad = (n, ax, ang) => { if (!ang) return; const q = Q4().setFromAxisAngle(ax, ang); S.padd[n] = S.padd[n] ? S.padd[n].multiply(q) : q; };
    return g; };

  /* Posene skrives med navn (radianer), like på begge sider:
       sp: [fram, vri, side] ryggen · hd: [nikk ned, snu mot venstre, skakke mot venstre] · hf: [fram, vri, side] hoftene (beina og vingene følger)
       aL, aR: [løft over vannrett, fram fra siden, vri (håndflaten opp)] · eL, eR: albuen bøyd fram · wL, wR: [håndleddet opp, fram]
       fL, fR: fingrene krøllet (0 = åpen hånd, 1 = knyttet) · vL, vR: V-tegnet (0–1)
       lL, lR: [låret fram, ut til siden] · kL, kR: leggen bøyd bak · tL, tR: tåa ned
       fe: [vingene løftet, spredt] */
  const POSE0 = { sp: [0, 0, 0], hd: [0, 0, 0], hf: [0, 0, 0], aL: [0, 0, 0], aR: [0, 0, 0], eL: [0, 0], eR: [0, 0], wL: [0, 0, 0], wR: [0, 0, 0], fL: 0, fR: 0, vL: 0, vR: 0, lL: [0, 0], lR: [0, 0], kL: 0, kR: 0, tL: 0, tR: 0, fe: [0, 0] };
  const CHN = Object.keys(POSE0);
  const mixC = (x, y, k) => Array.isArray(x) ? x.map((v, i) => mix(v, y[i], k)) : mix(x, y, k);
  const mixP = (a, b, k) => { const o = {}; for (const n of CHN) { const x = a[n] == null ? POSE0[n] : a[n], y = b[n] == null ? x : b[n]; o[n] = mixC(x, y, k); } return o; };
  const addP = (a, b, k) => { for (const n in b) { const x = a[n], y = b[n]; a[n] = Array.isArray(x) ? x.map((v, i) => v + (y[i] || 0) * k) : x + y * k; } return a; };
  /* speilet pose: venstre og høyre byttet, og det som går sideveis, snudd */
  const mir = P => { const o = {}; for (const n in P) { const m = /L$/.test(n) ? n.slice(0, -1) + 'R' : /R$/.test(n) ? n.slice(0, -1) + 'L' : n, v = P[n]; o[m] = (n === 'hd' || n === 'sp' || n === 'hf') ? [v[0], -v[1], -v[2]] : Array.isArray(v) ? v.slice() : v; } return o; };
  const applyPose = (S, P) => { const R = S.R, A = S.AX, g = n => P[n] == null ? POSE0[n] : P[n];
    { const h = g('hf'), sp = g('sp'), hd = g('hd'); R.rot('Hips', A.y, h[1]).rot('Hips', A.x, h[0]).rot('Hips', A.z, -h[2]);
      R.rot('Spine', A.y, sp[1]).rot('Spine', A.x, sp[0]).rot('Spine', A.z, -sp[2]); R.rot('Head', A.y, hd[1]).rot('Head', A.x, hd[0]).rot('Head', A.z, -hd[2]); }
    for (const [s, sg] of [['L', 1], ['R', -1]]) { const a = g('a' + s), e = g('e' + s), w = g('w' + s), fc = g('f' + s), vs = g('v' + s), l = g('l' + s), fe = g('fe');
      R.rot(s + 'Arm', A.y, -sg * a[1]).rot(s + 'Arm', A.z, sg * a[0]).rot(s + 'Arm', A.x, -a[2]);
      R.rot(s + 'ForeArm', A.y, -sg * e[0]).rot(s + 'ForeArm', A.z, sg * e[1]);
      R.rot(s + 'Hand', A.z, sg * w[0]).rot(s + 'Hand', A.y, -sg * w[1]).rot(s + 'Hand', A.x, -w[2]);
      /* fingrene: A er tommelen, B og C de to lange. I V-tegnet står B og C strake og spredt, og tommelen er krøllet inn */
      { const cb = fc * (1 - vs), ca = max(fc, vs); R.rot(s + 'FingerA1', A.z, -sg * 1.0 * ca).rot(s + 'FingerA2', A.z, -sg * 1.0 * ca);
        R.rot(s + 'FingerB1', A.y, -sg * 0.38 * vs).rot(s + 'FingerB1', A.z, -sg * 1.2 * cb).rot(s + 'FingerB2', A.z, -sg * 1.1 * cb);
        R.rot(s + 'FingerC1', A.y, sg * 0.38 * vs).rot(s + 'FingerC1', A.z, -sg * 1.2 * cb).rot(s + 'FingerC2', A.z, -sg * 1.1 * cb); }
      R.rot(s + 'Thigh', A.x, -l[0]).rot(s + 'Thigh', A.z, sg * l[1]); R.rot(s + 'Foot', A.x, g('k' + s)); R.rot(s + 'Toe', A.x, g('t' + s));
      R.rot(s + 'Feeler1', A.x, fe[0]).rot(s + 'Feeler1', A.y, -sg * fe[1]).rot(s + 'Feeler2', A.x, 0.5 * fe[0]); }
  };
  /* Ansiktet: øynene og munnen er ruter i hver sin tekstur (UV flyttes). */
  const EYE = { open: [0, 0], squeeze: [0, 0.25], calm: [0, 0.5], half: [0, 0.75], stern: [0.5, 0], soft: [0.5, 0.5], glad: [0.5, 0.75] };
  const MOUTH = { smile: [0, 0], flat: [0, 0.25], open: [0, 0.5], half: [0, 0.75], o: [0.5, 0], frown: [0.5, 0.75] };
  const face = (S, eye, mouth) => { const f = S.f, e = Array.isArray(eye) ? eye : EYE[eye] || EYE.open, m = Array.isArray(mouth) ? mouth : MOUTH[mouth] || MOUTH.smile; f.eye(e[0], e[1], 0.25); if (f.mats.Mouth1) f.mats.Mouth1.uniforms.uUvOff.value.set(m[0], m[1]); };

  /* ---------- STEDET: en gressknaus på Liberty Garden i gyllen time. Sola står lavt over sjøen mot −z (litt til venstre), fyret på et nes til høyre for den. ---------- */
  const SUN = nrm([-0.373, 0.105, -0.923]), SEA = -3.2, LH = [17, 0, -62];
  /* Klippen i bukta som V-create treffer (v4): en bred holme av mørk stein mellom sola og fyret sett fra land. Etter treffet står den igjen med en V skåret tvers gjennom. */
  const STK = [-13, SEA, -60], SH = 12.5, VAP = 5.0, VTAN = 0.36;      /* foten · høyden · spissen på V-kløfta over sjøen · halve åpningen (tangens) */
  const HITP = [STK[0], SEA + VAP + 1.4, STK[2]];                     /* der den går gjennom */
  const gy = (x, z) => { const r = Math.hypot(x, z), e = max(0, r - 8.5); return 0.05 * sin(x * 0.7 + 1) * cos(z * 0.6) * min(1, r / 3) - 0.045 * e * e; };
  const GYG = `float gy(vec2 p){ float r = length(p), e = max(0., r - 8.5); return .05 * sin(p.x * .7 + 1.) * cos(p.y * .6) * min(1., r / 3.) - .045 * e * e; }`;
  const V3S = a => `vec3(${a.map(v => v.toFixed(4)).join(', ')})`;
  /* himmelens farger i en retning: gull mot sola, rosa og fiolett bort fra den. Deles av himmelen og sjøen (speilingen). */
  const SKYG = `const vec3 SUN = ${V3S(SUN)};
vec3 skyHor(vec3 d){ float a = max(dot(normalize(d.xz + 1e-5), normalize(SUN.xz)), 0.); return mix(vec3(.80, .52, .60), vec3(1., .74, .42), a * a); }
vec3 skyCol(vec3 d){ float a = max(dot(normalize(d.xz + 1e-5), normalize(SUN.xz)), 0.); a *= a; vec3 zen = mix(vec3(.27, .32, .60), vec3(.25, .43, .72), a);
  vec3 c = mix(skyHor(d), zen, pow(clamp(d.y, 0., 1.), .42)); c += vec3(.26, .12, .02) * a * exp(-max(d.y, 0.) * 9.); return c; }\n`;
  /* V-EN AV ILD (v4): to armer fra en spiss. Hver arm er et bånd langs sin retning som vender seg mot kameraet, og flammen tegnes i lag i skyggeleggeren: en lys kjerne langs
     midten, oransje og rødt mot kanten, skarp på innsiden av V-en og fjæret på utsiden, tunger som rives løs mot tuppen og mørke mellomrom (ilden legges i lag, aldri sammen til
     hvitt). uGrow er hvor langt ut armene har vokst (0–1,3), uF0 takten (store flammer går saktere). Brukes til flammevingene bak Victini og til kjempe-V-en over klippen. */
  const VS_VEE = `varying vec3 vQ, vW; varying float vZ; uniform vec3 uApex, uDL, uDR; uniform float uLen, uWid;
void main(){ vec3 d = position.z < 0. ? uDL : uDR, ax = normalize(uDL + uDR), ut = d - ax * dot(d, ax); float k = position.x; vec3 c = uApex + d * (uLen * k), sd = normalize(cross(d, cameraPosition - c)); if (dot(sd, ut) < 0.) sd = -sd;
  vec3 q = c + sd * (position.y * uWid); vW = q; vQ = vec3(k, position.y, position.z); vec4 mv = viewMatrix * vec4(q, 1.); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FS_VEE = `varying vec3 vQ, vW; varying float vZ; uniform sampler2D uTex; uniform float uFxT, uA, uGrow, uF0, uSeed, uSoft; uniform vec3 uC0, uC1, uC2, uC3;
${CO}
${FX.GLSL.DEP}
void main(){ float u = vQ.x, v = vQ.y, s = vQ.z, t = uFxT * uF0 + uSeed + s * 1.7; vec2 nu = vec2(u * 1.9 - t, v * .3 + s * 3.3 + uSeed);
  float n = texture2D(uTex, nu).g, n2 = texture2D(uTex, nu * 2.3 + vec2(-t * .3, .37)).r, n3 = texture2D(uTex, vec2(u * .5 - t * .35, s * 5.1 + .2)).a, st = texture2D(uTex, vec2(u * 2.4 - t * 1.1, v * 1.5 + s * 2.1 + .6)).g;   /* st: striper av ild som strømmer utover i flammen */
  float gr = smoothstep(0., .3, uGrow - u), env = (.35 + .65 * smoothstep(0., .14, u)) * (1. - pow(u, 1.9)) * (.88 + .12 * sin(6.2832 * (u * 2.1 - t * .8))), cen = (n3 - .5) * .45 * u, up = max(v - cen, 0.), dn = max(cen - v, 0.);
  float d = env * gr * (.42 + .75 * n) - dn * 1.5 - up * (.8 + .25 * n2) - smoothstep(.45, 1., u) * (1. - n2) * .46;
  float a = smoothstep(0., .09, d), pr = clamp(d / max(env * gr * (.42 + .75 * n), .04), 0., 1.), heat = clamp(pow(pr, .6) * (1.16 - .5 * u) + (st - .5) * .55 + (n2 - .5) * .2 - .02, 0., 1.), soot = smoothstep(-.14, 0., d) * (1. - a) * smoothstep(.3, .9, u);
  vec3 col = heat < .3 ? mix(uC3 * .85, uC3, heat / .3) : heat < .62 ? mix(uC3, uC2, (heat - .3) / .32) : heat < .9 ? mix(uC2, uC1, (heat - .62) / .28) : mix(uC1, uC0, (heat - .9) / .1);
  float sf = fxSoft(vZ, uSoft) * uA * (1. - fogK(vW) * .35), A = a * sf; if (A + soot * sf < .004) discard;
  gl_FragColor = vec4(col * A * (.6 + .28 * heat), A * .88 + soot * .45 * sf); }`;
  const mkVee = (T, S, o) => { const F = S.fx, N = 26, pos = [], idx = []; for (const sg of [-1, 1]) { const b = pos.length / 3; for (let i = 0; i <= N; i++) { pos.push(i / N, -1, sg, i / N, 1, sg); if (i < N) { const q = b + i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const c3 = h => K.uv(new T.Color(h)), fc = o.farger || ['#fff0b4', '#ffc63a', '#ff6a14', '#8a1606'];
    const u = { uApex: K.uv(new T.Vector3()), uDL: K.uv(new T.Vector3(-0.5, 0.86, 0)), uDR: K.uv(new T.Vector3(0.5, 0.86, 0)), uLen: K.uv(o.len || 2), uWid: K.uv(o.wid || 0.5), uA: K.uv(0), uGrow: K.uv(1.3), uF0: K.uv(o.f0 || 1), uSeed: K.uv(o.seed || 0), uSoft: K.uv(o.soft || 0.4),
      uC0: c3(fc[0]), uC1: c3(fc[1]), uC2: c3(fc[2]), uC3: c3(fc[3]) };
    const m = new T.Mesh(g, F.mat(VS_VEE, FS_VEE, u, { lag: o.lag == null ? 2 : o.lag })); F.inn(m, o.lag == null ? 2 : o.lag, o.orden == null ? 24 : o.orden); m.visible = false;
    return { o3: m, u, sett(ap, dl, dr, len, wid, a, grow) { u.uApex.value.set(ap[0], ap[1], ap[2]); u.uDL.value.set(dl[0], dl[1], dl[2]).normalize(); u.uDR.value.set(dr[0], dr[1], dr[2]).normalize(); u.uLen.value = len; u.uWid.value = wid; u.uA.value = a; u.uGrow.value = grow == null ? 1.3 : grow; m.visible = a > 0.01; } }; };
  const place = (T, S) => { const F = S.fx, addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; }, V4 = (x, y, z, w) => new T.Vector4(x, y, z, w);
    const LU = S.LU = { uTex: F.U.uTex, uFire: K.uv(V4(0, 1, 0, 0)), uFireC: K.uv(new T.Vector3(1, 0.5, 0.16)), uShd: K.uv(V4(0, 0, 0.3, 0)), uPush: K.uv(V4(0, 0, 0, 0)), uPush2: K.uv(V4(0, 0, 0, 0)), uDim: K.uv(1), uSkyK: K.uv(0), uWake: K.uv(V4(0, 0, 0, -1)), uWakeK: K.uv(0), uRing: K.uv(V4(0, 0, 0, 0)), uGust: K.uv(new T.Vector2(0, 0)) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, LU), o);
    /* himmelen: en kule rundt kameraet. Skyer fra støyteksturen, lyst nedenfra av sola. */
    S.sky = addM(new T.SphereGeometry(900, 40, 24), sh(VSD, `varying vec3 vW; uniform sampler2D uTex; uniform float uDim, uSkyK;
${CO}
${SKYG}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y, a = max(dot(normalize(d.xz + 1e-5), normalize(SUN.xz)), 0.); a *= a; vec3 c = skyCol(d);
  vec2 q = d.xz / (max(h, 0.) + .11); float n = texture2D(uTex, q * .028 + vec2(uTime * .0012, 0.)).r * .62 + texture2D(uTex, q * .075 + vec2(0., uTime * .0017)).g * .38;
  float cl = smoothstep(.5, .74, n) * smoothstep(.01, .1, h) * (1. - smoothstep(.4, .85, h)), lit = smoothstep(.5, .9, n);
  vec3 cc = mix(mix(vec3(.5, .36, .56), vec3(.93, .56, .56), lit), mix(vec3(.86, .5, .42), vec3(1., .82, .56), lit), a); c = mix(c, cc, cl * .8);
  c *= .8; float sa = dot(d, SUN); c += vec3(1., .9, .66) * smoothstep(.99925, .9996, sa) * .55 + vec3(1., .6, .28) * pow(max(sa, 0.), 90.) * .28 + vec3(1., .5, .25) * pow(max(sa, 0.), 10.) * .07;
  if (h < 0.) c = mix(skyHor(d) * vec3(.74, .78, .86), vec3(.1, .27, .34), smoothstep(0., -.2, h));
  c = c * uDim + vec3(.95, .42, .12) * uSkyK * (.55 + .45 * (1. - clamp(h, 0., 1.)));   /* ilden lyser opp disen når V-create slipper */
  gl_FragColor = vec4(c, 1.); }`, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* sjøen: en flate med små bølger fra støyen (farten etter bølgelengden), himmelen speilet etter vinkelen, og glitter i punkter mot sola */
    S.sea = addM(new T.PlaneGeometry(4000, 4000).rotateX(-PI / 2), sh(VSD, `varying vec3 vW; uniform sampler2D uTex; uniform float uDim, uWakeK; uniform vec4 uFire, uWake, uRing; uniform vec3 uFireC;
${CO}
${SKYG}
void main(){ vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW), t = uTime; vec2 p = vW.xz;
  vec2 n1 = texture2D(uTex, p * .012 + vec2(t * .0075, t * .004)).rg - .5, n2 = texture2D(uTex, p * .047 - vec2(t * .016, -t * .009)).ba - .5, n3 = texture2D(uTex, p * .19 + vec2(t * .03, t * .021)).rg - .5;
  float att = 1. / (1. + dist * .01); vec3 N = normalize(vec3((n1.x * .6 + n2.x * .4 + n3.x * .25) * att, 1., (n1.y * .6 + n2.y * .4 + n3.y * .25) * att));
  vec3 R = reflect(-V, N); R.y = abs(R.y); float fr = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 c = mix(vec3(.03, .19, .25) + vec3(.02, .1, .1) * (n1.x + .5), skyCol(R) * .8, fr);
  float sr = max(dot(R, SUN), 0.), sp = texture2D(uTex, p * .23 + vec2(t * .06, -t * .04)).b;
  c += vec3(1., .8, .5) * (pow(sr, 120.) * 1.3 * smoothstep(.42, .7, sp) + pow(sr, 16.) * .1);
  vec3 fd = uFire.xyz - vW; float di = length(fd), fl = min(14. / (1. + di * di * .02), 1.5), spc = pow(max(dot(R, fd / di), 0.), 14.); c += uFireC * uFire.w * (fl * .22 + spc * 2.4 / (1. + di * .05)) * (.55 + .45 * smoothstep(.35, .65, sp));
  /* kjølvannet bak den som farer lavt over sjøen (en V av skum og et spor midt i), og sjokkringen som går ut fra treffet */
  vec2 wv = uWake.zw - uWake.xy; float wl = length(wv) + 1e-3; vec2 wdr = wv / wl, rp = p - uWake.zw; float al = -dot(rp, wdr), ac = abs(dot(rp, vec2(-wdr.y, wdr.x)));
  float sk = (1. - smoothstep(0., .35 + al * .05, abs(ac - al * .2))) * exp(-al / 22.) * smoothstep(0., 1.5, al) + (1. - smoothstep(0., .5 + al * .03, ac)) * exp(-al / 8.) * .55;
  sk *= step(0., al) * step(al, wl) * uWakeK * (.5 + .5 * smoothstep(.25, .6, sp));
  float rr = length(p - uRing.xy) - uRing.z, rw = 1.4 + uRing.z * .035; sk += exp(-rr * rr / (rw * rw)) * uRing.w * (.55 + .45 * smoothstep(.3, .65, sp)) + smoothstep(0., -6., rr) * smoothstep(-26., -8., rr) * uRing.w * .16 * smoothstep(.45, .7, sp);
  c = mix(c, vec3(1., .9, .76) * (.62 + .3 * (n1.x + .5)) + uFireC * uFire.w * fl * .3, clamp(sk, 0., 1.));
  float fg = 1. - exp(-dist * .0021); c = mix(c, skyHor(-V) * vec3(.72, .75, .82), fg * .92);
  gl_FragColor = vec4(c * uDim, 1.); }`, {}), 0, SEA, 0);
    /* knausen: gress i flekker, lyst lavt av sola, med skyggen under Victini og lyset fra ilden */
    { const g = new T.PlaneGeometry(60, 60, 90, 90).rotateX(-PI / 2), pp = g.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, gy(pp.getX(i), pp.getZ(i))); g.computeVertexNormals();
      S.gnd = addM(g, sh(VSD, `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec4 uFire, uShd; uniform vec3 uFireC; uniform float uDim;
${CO}
${SKYG}
void main(){ vec2 w = vW.xz; float n = texture2D(uTex, w * .05).r, n2 = texture2D(uTex, w * .31).g; vec3 base = mix(vec3(.17, .33, .09), vec3(.36, .46, .12), n) * (.75 + .5 * n2);
  base = mix(base, vec3(.3, .25, .17), smoothstep(-.6, -1.6, vW.y));
  vec3 N = normalize(vN), c = base * (vec3(.42, .44, .62) + vec3(1.25, .9, .5) * (max(dot(N, SUN), 0.) * 2.4 + .2));
  vec2 sd = w - uShd.xy; sd += normalize(SUN.xz) * clamp(dot(sd, -normalize(SUN.xz)), 0., uShd.z * 5.) * .82; c *= 1. - uShd.w * exp(-dot(sd, sd) / (uShd.z * uShd.z)) * vec3(.62, .55, .34);
  vec3 fd = uFire.xyz - vW; c += base * uFireC * uFire.w * min(7. / (1. + dot(fd, fd) * 1.3), .85);
  gl_FragColor = vec4(mix(c, skyHor(vW - cameraPosition), fogK(vW)) * uDim, 1.); }`, {})); }
    /* gresset: strå som står i bakken, svaier i vinden, lyser gjennom mot sola, og legger seg når noe farer over dem (uPush: x, z, radius, styrke) */
    { const N = 9500, r = FX.rng(494), A = new Float32Array(N * 4), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -0.55, 0.5, 0, 0.55, 0.5, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
      for (let i = 0; i < N; i++) { let x, z; do { const a = r() * TAU, d = 0.5 + 9.3 * Math.pow(r(), 0.62); x = cos(a) * d; z = sin(a) * d + (r() < 0.25 ? 1.6 : 0); } while (Math.hypot(x, z) < 0.6); A.set([x, z, 0.1 + 0.2 * r() * r() + (r() < 0.07 ? 0.16 : 0), r()], i * 4); }
      g.setAttribute('aG', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
      S.grass = addM(g, sh(`attribute vec4 aG; varying vec3 vW; varying float vH, vS; uniform vec4 uPush, uPush2; uniform vec2 uGust; uniform float uTime;
${GYG}
void main(){ vec2 b = aG.xy; float h = aG.z, y0 = gy(b); vec3 root = vec3(b.x, y0, b.y), cd = cameraPosition - root; vec3 side = normalize(vec3(cd.z, 0., -cd.x));
  h *= smoothstep(.3, .75, length(cd.xz)); float k = position.y, ph = aG.w * 6.2832, t = uTime; vec2 wind = vec2(.16 + .1 * sin(t * 1.1 + b.x * .7 + ph), .05 * sin(t * 1.7 + b.y * .9 + ph * 2.)) * (.6 + .4 * sin(t * .43 + b.x * .21 + b.y * .17));
  vec2 pd = b - uPush.xy; float pl = length(pd) + 1e-3, pk = uPush.w * exp(-pow((pl - uPush.z) / .6, 2.)); vec2 pd2 = b - uPush2.xy; float pl2 = length(pd2) + 1e-3, pk2 = uPush2.w * exp(-pl2 * pl2 / (uPush2.z * uPush2.z));
  vec2 bend = wind + pd / pl * pk + pd2 / pl2 * pk2 + uGust * (.7 + .3 * sin(ph + b.x)); float bl = min(length(bend), 1.3);
  vec3 p = root + side * position.x * .011 * (1. + h * 2.) + vec3(bend.x, 0., bend.y) * k * k * h + vec3(0., k * h * (1. - .4 * bl * bl * k), 0.);
  vW = p; vH = k; vS = aG.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `varying vec3 vW; varying float vH, vS; uniform vec4 uFire, uShd; uniform vec3 uFireC; uniform float uDim;
${CO}
${SKYG}
void main(){ vec3 V = normalize(cameraPosition - vW); vec3 base = mix(vec3(.11, .27, .06), mix(vec3(.4, .52, .13), vec3(.62, .6, .2), vS), vH);
  float back = pow(max(dot(-V, SUN), 0.), 3.); vec3 c = base * (vec3(.4, .44, .62) + vec3(1.05, .8, .45) * (.45 + .5 * vH)) + vec3(.7, .56, .1) * back * vH * .4;
  vec2 sd = vW.xz - uShd.xy; sd += normalize(SUN.xz) * clamp(dot(sd, -normalize(SUN.xz)), 0., uShd.z * 5.) * .82; c *= 1. - uShd.w * exp(-dot(sd, sd) / (uShd.z * uShd.z)) * vec3(.6, .52, .3);
  vec3 fd = uFire.xyz - vW; c += base * uFireC * uFire.w * min(9. / (1. + dot(fd, fd) * 1.3), 1.);
  gl_FragColor = vec4(mix(c, skyHor(vW - cameraPosition) * .8, fogK(vW)) * uDim, 1.); }`, {}, { side: T.DoubleSide })); }
    /* steinene: den store den står på, og noen rundt */
    S.mRock = K.rockMat({ a: '#5e564e', b: '#a39582', lv: 0, hot: 0, top: 0.25, ck: 0.55, tint: [0.32, 0.25, 0.17], str: 0.25 });
    { const m = K.boulder(0.6, 7, { d: 3, j: 0.13, sx: 1.12, sz: 0.98, cap: 0.5, mat: S.mRock }); m.position.set(0, YS - 0.5, 0); m.frustumCulled = false; S.scene.add(m); S.rock = m; }
    [[2.6, -1.9, 0.42, 1], [-2.2, -3.1, 0.6, 2], [3.9, 0.9, 0.3, 3], [-3.4, 1.4, 0.36, 4], [-5.6, -4.6, 0.9, 5], [5.5, -5.2, 0.8, 6], [1.2, -7.5, 1.1, 7], [-1.9, 4.6, 0.3, 8]].forEach(q => { const m = K.boulder(q[2], 30 + q[3], { d: 2, j: 0.2, sy: 0.62, flat: 1, mat: S.mRock }); m.position.set(q[0], gy(q[0], q[1]) + q[2] * 0.1, q[1]); m.rotation.y = q[3] * 1.9; m.frustumCulled = false; S.scene.add(m); });
    /* neset med fyret: et rundt tårn av lys stein med galleri, lykt og mørk kuppel, og noen trær (Jazz sitt bilde av øya) */
    { const hl = K.boulder(15, 11, { d: 3, j: 0.16, sy: 0.3, flat: 1, mat: S.mRock }); hl.position.set(LH[0], SEA + 0.4, LH[2]); hl.frustumCulled = false; S.scene.add(hl);
      const by = SEA + 4.6, mk = (g, c, e) => addM(g, sh(VSD, `varying vec3 vW, vN; uniform float uDim; uniform vec3 uC; uniform float uE;
${CO}
${SKYG}
void main(){ vec3 N = normalize(vN); float l = max(dot(N, SUN), 0.), band = .9 + .1 * step(.5, fract(vW.y * .42)); vec3 c = uC * band * (vec3(.36, .36, .52) + vec3(1.3, .86, .5) * (l * 1.5 + pow(1. - abs(dot(N, normalize(cameraPosition - vW))), 2.) * .5 * step(0., dot(N, SUN) + .35))) + uC * uE;
  gl_FragColor = vec4(mix(c, skyHor(vW - cameraPosition), fogK(vW) * .6) * uDim, 1.); }`, { uC: K.uv(new T.Vector3(...c)), uE: K.uv(e || 0) }), LH[0], 0, LH[2]);
      mk(new T.CylinderGeometry(1.5, 2.3, 12, 20, 1).translate(0, by + 6, 0), [0.78, 0.72, 0.66]); mk(new T.CylinderGeometry(2.1, 2.1, 0.35, 20, 1).translate(0, by + 12.1, 0), [0.4, 0.36, 0.36]);
      mk(new T.CylinderGeometry(1.15, 1.15, 1.9, 14, 1).translate(0, by + 13.2, 0), [1, 0.86, 0.5], 1.6); mk(new T.SphereGeometry(1.5, 16, 8, 0, TAU, 0, PI / 2).translate(0, by + 14.1, 0), [0.22, 0.24, 0.34]);
      mk(new T.BoxGeometry(5, 3.2, 3.6).translate(4.6, by + 1.2, 0.5), [0.66, 0.56, 0.48]);
      for (let i = 0; i < 7; i++) { const a = 1 + i * 0.9, d = 6 + 5 * rnd(i, 3), rr = 1.5 + 1.3 * rnd(i, 4); mk(new T.SphereGeometry(rr, 10, 8).scale(1, 0.9, 1).translate(cos(a) * d, by - 0.2 + rr * 0.8, sin(a) * d * 0.7), [0.2, 0.36, 0.16]); }
      S.lamp = K.light(1, '#ffdc96'); S.lamp.position.set(LH[0], by + 13.2, LH[2]); S.lamp.scale.setScalar(9); S.scene.add(S.lamp); }
    /* klippen i bukta: en ruglete holme. uCut = 1 skjærer V-en ut (punktene inne i kilen legges ned på kileflatene), og kløfta er svidd og gløder (uHot) mens den er fersk */
    { const NI = 72, NJ = 40, pos = [], idx = [], rn = FX.rng(77), bmp = []; for (let i = 0; i < 64; i++) bmp.push(rn());
      const nz = (a, y) => { const x = a / TAU * 16, i0 = floor(x) % 16, i1 = (i0 + 1) % 16, k = x - floor(x), yy = y * 0.4, j = floor(yy) & 3, q = (i, jj) => bmp[(i + (jj & 3) * 16) % 64], yk = yy - floor(yy); return mix(mix(q(i0, j), q(i1, j), k), mix(q(i0, j + 1), q(i1, j + 1), k), yk); };
      for (let j = 0; j <= NJ; j++) { const y = -2.5 + (SH + 2.5) * j / NJ, yk = c01(y / SH), cap = y > SH - 2.2 ? Math.sqrt(max(0, 1 - Math.pow((y - (SH - 2.2)) / 2.2, 2))) : 1;
        for (let i = 0; i <= NI; i++) { const a = i / NI * TAU, r = (0.8 + 0.4 * nz(a, y + 3)) * (1 + 0.05 * (((y * 0.45 + 2.5 * nz(a, 7)) % 1 + 1) % 1 < 0.3 ? 1 : 0)) * (1 - 0.07 * Math.pow(abs(sin(a * 4.5 + y * 0.12)), 8)) * cap, rx = 6.6 * (1 - 0.4 * Math.pow(yk, 1.3)), rz = 3.6 * (1 - 0.42 * yk), px = cos(a) * rx * r, pz = sin(a) * rz * r, up = sm5((y - 6) / 4) * (1.5 * sin(px * 0.95 + 1.3) * cos(pz * 0.7) + 0.7 * sin(px * 2.1 + 0.4)); pos.push(px, y + up, pz); if (j < NJ && i < NI) { const q = j * (NI + 1) + i; idx.push(q, q + NI + 1, q + 1, q + 1, q + NI + 1, q + NI + 2); } } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx);
      S.stk = addM(g, sh(`varying vec3 vW, vL; varying float vC; uniform float uCut;
void main(){ vec3 p = position; float w = max(p.y - ${VAP.toFixed(2)}, 0.) * ${VTAN.toFixed(3)}, inn = step(abs(p.x), w) * uCut; vC = inn; if (inn > .5) p.y = ${VAP.toFixed(2)} + abs(p.x) / ${VTAN.toFixed(3)}; vL = p; vec4 q = modelMatrix * vec4(p, 1.); vW = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`, `varying vec3 vW, vL; varying float vC; uniform sampler2D uTex; uniform float uDim, uHot; uniform vec4 uFire; uniform vec3 uFireC;
${CO}
${SKYG}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float n = texture2D(uTex, vL.xy * .07 + vL.z * .03).r, n2 = texture2D(uTex, vec2(vL.x + vL.z, vL.y) * .31).g;
  vec3 base = mix(vec3(.2, .17, .17), vec3(.42, .36, .31), n) * (.8 + .4 * n2) * (.86 + .14 * step(.5, fract(vL.y * .33 + n * .6)));
  base = mix(base, vec3(.1, .14, .1), smoothstep(1.9, .4, vL.y) * .7); base = mix(base, vec3(.6, .53, .45), smoothstep(8.5, 12., vL.y + n * 2.) * .45 * (1. - vC));
  float l = max(dot(N, SUN), 0.); vec3 c = base * (vec3(.36, .36, .54) + vec3(1.35, .9, .5) * (l * 1.6 + pow(1. - abs(dot(N, V)), 3.) * 1.3 * step(0., dot(N, SUN) + .5)));
  float fo = smoothstep(1.1, .25, vL.y + (n2 - .5) * .9 + .22 * sin(uTime * 1.3 + vL.x * .9)); c = mix(c, vec3(1., .9, .78) * .72, fo * .85);
  vec3 fd = uFire.xyz - vW; c += base * uFireC * uFire.w * min(100. / (dot(fd, fd) + 1.), 1.2) * 1.6;
  float hot = smoothstep(.2, .9, vC) * uHot; c = mix(c, vec3(.08, .05, .05), smoothstep(.1, .6, vC) * .75) + vec3(1., .42, .08) * hot * (.35 + .9 * n2 * n);
  gl_FragColor = vec4(mix(c, skyHor(vW - cameraPosition), min(fogK(vW) * .6 + .24, 1.)) * uDim, 1.); }`, { uCut: K.uv(0), uHot: K.uv(0) }, { side: T.DoubleSide }), STK[0], STK[1], STK[2]);
      S.skjaer = [[7.6, 2.2, 2.2, 1], [-8.2, 3.0, 1.5, 2], [5.2, -4, 1.7, 3]].map(q => { const m = K.boulder(q[2], 70 + q[3], { d: 2, j: 0.2, sy: 0.75, flat: 1, mat: S.mRock }); m.position.set(STK[0] + q[0], SEA - 0.35, STK[2] + q[1]); m.frustumCulled = false; S.scene.add(m); return m; }); }
    { const mm = c => K.shader(VSD, `varying vec3 vN; uniform vec3 uC;
${CO}
void main(){ float d = dot(normalize(vN), normalize(vec3(-.5, .6, .6))); vec3 c = uC * mix(uShC, uKeyC, step(.05, d) * .5 + step(.55, d) * .5); gl_FragColor = vec4(c, 200. / 255.); }`, { uC: K.uv(new T.Vector3(...c)) });
      const g = new T.Group(), sk = new T.SphereGeometry(0.03, 12, 6).scale(1, 0.42, 1), m1 = new T.Mesh(sk.clone().translate(0, 0.0085, 0), mm([1, 0.62, 0.74])), m2 = new T.Mesh(sk.clone().translate(0, -0.0085, 0), mm([1, 0.62, 0.74])), m3 = new T.Mesh(new T.CylinderGeometry(0.027, 0.027, 0.008, 12), mm([1, 0.95, 0.84]));
      for (const m of [m1, m2, m3]) { m.layers.set(1); m.frustumCulled = false; g.add(m); } S.scene.add(g); S.mak = g; }
    { const N = 9, A = new Float32Array(N * 4), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
      for (let i = 0; i < N; i++) A.set([rnd(i, 61), rnd(i, 62), rnd(i, 63), rnd(i, 64)], i * 4); g.setAttribute('aM', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
      S.maker = addM(g, K.shader(`attribute vec4 aM; varying vec2 vQ; varying float vF; uniform float uTime, uGo;
void main(){ float a = aM.x * 6.2832 + uTime * (.1 + .08 * aM.y) * (aM.z > .5 ? 1. : -1.), R = 9. + 16. * aM.y, sk = uGo * (.6 + .8 * aM.w);
  vec3 c = vec3(-10. + 34. * (aM.z - .5) + cos(a) * R, 3. + 7. * aM.w + 1.5 * sin(a * 2. + aM.x * 9.) + 7. * sk, -44. - 30. * aM.x + sin(a) * R * .6);
  vec3 f = normalize(vec3(-sin(a), 0., cos(a) * .6)) * (aM.z > .5 ? 1. : -1.), r = normalize(cross(f, vec3(0., 1., 0.))); float fl = sin(uTime * (5.5 + 2. * aM.w) * (1. + 1.2 * uGo) + aM.x * 20.);
  vQ = position.xy; vF = fl * (.35 + .65 * step(.4, fract(uTime * .11 + aM.w)) + uGo); vec3 w = c + r * position.x * .62 + vec3(0., 1., 0.) * position.y * .3 + f * position.y * .1; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`, `varying vec2 vQ; varying float vF; uniform float uDim;
void main(){ float x = abs(vQ.x), y = vQ.y - (vF * .55 * x - .5 * x * x * vF * .3 - .15 + .3 * (1. - x) * (1. - x) * .0), a = (1. - smoothstep(.1, .22, abs(y))) * (1. - smoothstep(.85, 1., x)); if (a < .05) discard; gl_FragColor = vec4(vec3(.2, .17, .22) * uDim, 1.); }`, { uGo: K.uv(0), uDim: LU.uDim }, { side: T.DoubleSide })); }
    /* skyggen rett under den (på steinen eller i gresset) */
    S.shd = addM(new T.CircleGeometry(1, 24).rotateX(-PI / 2), K.shader(VSD, `varying vec2 vUv; uniform float uA; void main(){ float r = length(vUv - .5) * 2.; float a = (1. - smoothstep(.25, 1., r)) * uA; gl_FragColor = vec4(vec3(.05, .04, .12) * a, a); }`, { uA: K.uv(0.5) }, Object.assign(K.blend.soft(), { polygonOffset: true, polygonOffsetFactor: -2 }))); S.shd.renderOrder = 3;
    /* ---- effektene (verktøykassa c3/fx.js) ---- */
    S.kule = addM(new T.SphereGeometry(1, 28, 18), K.shader(VSD, `varying vec3 vW, vN; uniform float uA; uniform sampler2D uTex;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = 1. - abs(dot(N, V)), n = texture2D(uTex, vec2(atan(N.x, N.z) * .3 + uTime * .11, N.y * .5 - uTime * .35)).g;
  vec3 c = mix(vec3(1., .7, .24), vec3(1., .34, .07), f) * (pow(f, 1.8) * .9 + .07 + .3 * n * f); gl_FragColor = vec4(c * uA, 0.); }`, { uA: K.uv(0), uTex: F.U.uTex }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.kule.renderOrder = 6;
    S.ring = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, x = cos(a) * 1.25, z = sin(a) * 1.25; S.ring.push(F.ild({ farger: ['#ffe39a', '#ffb02c', '#ee5a10', '#701204'], p: [x, gy(x, z), z], r: 0.16, n: 3, bredde: 0.2, hoyde: 0.62, mpu: 2.2, seed: 5 + i, royk: 0, glor: i % 3 ? 0 : { n: 22 } })); }
    /* flammevingene i V bak Victini (ladingen, slippet og flukten) og kjempe-V-en som reiser seg over klippen i treffet */
    S.vA = mkVee(T, S, { len: 2.2, wid: 0.5, f0: 0.85, seed: 0.3, soft: 0.3, orden: 21 }); S.vB = mkVee(T, S, { len: 26, wid: 5, f0: 0.42, seed: 4.1, soft: 2.5, orden: 20 });
    /* treffet: smellet (en ildkule med mørkere kjerne og lys rand som vokser og dør), bålet i kløfta, steinene som kastes ut, glørne, plaskene der steinene lander, og røyken etterpå */
    S.smell = addM(new T.PlaneGeometry(2, 2), K.shader(VSD, `varying vec2 vUv; uniform float uA, uK; uniform sampler2D uTex;
${CO}
void main(){ vec2 q = vUv * 2. - 1.; float n = texture2D(uTex, vUv * .7 + vec2(uTime * .05, -uTime * .08)).g, n2 = texture2D(uTex, vUv * 1.9 - vec2(0., uTime * .12)).r, r = length(q) + (n - .5) * .34 + (n2 - .5) * .12;
  float body = 1. - smoothstep(.78, .98, r), rim = smoothstep(.42, .84, r) * body, core = 1. - smoothstep(0., .6, r);
  vec3 c = mix(vec3(.82, .2, .04), vec3(1., .78, .3), rim) * (.55 + .45 * n2) + vec3(.35, .08, .0) * core * (1. - uK); float a = body * uA * (.5 + .5 * rim + .3 * core);
  gl_FragColor = vec4(c * a, a * .7); }`, { uA: K.uv(0), uK: K.uv(0), uTex: F.U.uTex }, K.blend.soft())); S.smell.renderOrder = 8; S.smell.visible = false;
    S.baal = F.ild({ farger: ['#fff0b4', '#ffc63a', '#ff6a14', '#8a1606'], p: [STK[0], SEA + VAP - 0.5, STK[2] + 0.6], r: 2.0, n: 5, bredde: 2.6, hoyde: 7, mpu: 1, seed: 57, royk: 0, glor: 0, lag: 0 }); S.baal.o3.visible = false;
    S.sprut = F.korn(null, { slag: 'draape', n: 190, seed: 21, loop: 1, liv: [0.4, 0.9], str: [0.035, 0.13], pot: 1.6, fart: { dir: [0, 1, 0], v: [3.5, 8], spre: 0.75, ut: 3 }, g: 9.8, drag: 0.4, kilde: { p: [0, 0, 0], r: [0.9, 0.05, 0.5] }, strekk: 0.02,
      farger: ['#fff6e6', '#ffe2bc', '#d8c8c4', '#8fa0ac'], a: 0.85, lys: 1.2, naer: [0.7, 1.6], t0: 0 }); S.sprut.o3.visible = false;
    S.skaar = F.korn(null, { slag: 'skaar', n: 46, seed: 12, pot: 1.4, liv: [3.4, 4.4], str: [0.22, 0.85], fart: { dir: [0, 1, 0.3], v: [9, 21], spre: 0.95, ut: 5 }, g: 9.8, drag: 0.04, kilde: { p: [STK[0], SEA + 8, STK[2]], r: [2.2, 3, 2] }, gulv: SEA - 1.5, sprett: 0, spinn: 5, strekk: 0.006,
      farger: ['#74675c', '#5a4f47', '#403733', '#2a2422'], a: 1, lys: 1, t0: 1e9 });
    S.gnist = F.korn('glor', { n: 110, seed: 5, liv: [1.4, 3.2], str: [0.1, 0.42], fart: { dir: [0, 1, 0.15], v: [5, 19], spre: 0.8, ut: 3 }, g: 3.2, drag: 0.5, kilde: { p: [STK[0], SEA + 7, STK[2]], r: [2.5, 3, 2] }, t0: 1e9 });
    S.plask = [[-9.5, 6.5, 0.95], [7.5, 9, 1.3], [1.5, 15, 1.62], [-15, 2, 1.85]].map((q, i) => F.vann.plask({ p: [STK[0] + q[0], SEA, STK[2] + q[1]], R: 1.5 + 0.5 * (i % 2), hoyde: 3.2, soyle: 5.5, seed: 3 + i, t0: 1e9 }));
    S.klrok = F.slor('royk', { modus: 'soyle', n: 16, liv: [3.2, 5.2], str: [1.5, 2.6], opp: 3.6, brems: 2.2, spre: 0.2, r0: 1.3, kilde: [STK[0], SEA + VAP + 2.5, STK[2]], vind: [1.6, 0, 0.4], farge: '#c9a48a', skygge: '#4a3a36', kjerne: 0.5, a: 0.6, hot: '#8a1606', hotk: 2, t0: 1e9 });
    S.glod = F.glod({ form: 'sommer', farge: '#ffb44a', r: 1.5, n: 7, kjerne: 0.2, a: 1 });
    S.spor = F.korn('glor', { n: 90, loop: 1, liv: [0.3, 0.75], str: [0.012, 0.04], fart: { dir: [0, 1, 0], v: [0.2, 1.4], spre: 3.14 }, g: 0.3, drag: 1.2, kilde: { p: [0, 0, 0], r: 0.2 }, t0: 0 });
    S.royk = F.slor('royk', { n: 9, liv: [1.0, 1.9], str: [0.03, 0.065], opp: 0.32, brems: 0.8, spre: 0.3, r0: 0.12, kilde: [L3[0], 0.5, L3[2]], vind: [0.12, 0, 0.03], farge: '#b8aca0', skygge: '#62574e', kjerne: 0.7, a: 0.42, t0: Q.LAND3 + 0.05 }); S.royk.stopp(Q.LAND3 + 1.3);
    { const N = 28, pos = new Float32Array((N + 1) * 6), uvs = new Float32Array((N + 1) * 4), idx = []; for (let i = 0; i <= N; i++) { uvs.set([i / N, 0, i / N, 1], i * 4); if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uvs, 2)); g.setIndex(idx);
      S.hale = addM(g, K.shader(VSD, `varying vec2 vUv; uniform float uA; uniform sampler2D uTex;
${CO}
void main(){ float k = vUv.x, y = abs(vUv.y * 2. - 1.), n = texture2D(uTex, vec2(k * 1.3 - uTime * 1.6, vUv.y * .7)).g; float a = (1. - k) * (1. - smoothstep(.3 + .45 * n, 1., y)) * (.5 + .7 * n);
  vec3 c = mix(vec3(1., .78, .3), vec3(.93, .24, .05), smoothstep(0., .7, k + y * .3)); gl_FragColor = vec4(c * a * uA, 0.); }`, { uA: K.uv(0), uTex: F.U.uTex }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.hale.renderOrder = 7; S.haleN = N; }
    S.sjokk = F.ring('stov', { p: [0, 0, 0], R: 3.4, hoyde: 0.3, tf: 0.5, nr: 90, t0: 1e9, farge: '#c8b490', skygge: '#5a4a3a' });
    S.stov = F.ring('stov', { p: [L3[0], 0, L3[2]], R: 0.75, hoyde: 0.12, tf: 0.45, nr: 40, t0: 1e9, seed: 9, farge: '#c8b490', skygge: '#5a4a3a' });
    S.blad = F.korn(null, { slag: 'blad', n: 70, liv: [2.2, 4.5], str: [0.012, 0.03], fart: { dir: [0, 1, 0], v: [1.5, 4.5], spre: 1.1, ut: 2.5 }, g: 1.6, drag: 1.4, turb: [0.5, 0.6, 0.6, 0.5], kilde: { p: [0, 0.1, 0], r: [1.6, 0.05, 1.6], form: 'skive' }, spinn: 5, strekk: 0.012, farger: ['#fff4f6', '#ffd0dc', '#f6a8c0', '#b86a86'], a: 1, lys: 1.2, t0: 1e9 }); };

  /* ---------- SKUESPILLET: spillets klipp styrer kroppen, med tiden i klippet (tau) som en funksjon av filmens tid, og kroppens bane lagt under.
     Hvilen (9,6–10,9) mens den spiser · glad-spranget (0,3–3,0): satsen, opp, sirkelen i lufta med rullen (i full størrelse i v4) og svevet foran oss · saltoen tilbake til
     steinen (7,95–9,45: synket, saltoen og landingen) · angrepet (4,35–9,5): oppspillet og vrien opp (ladingen), svevet med armene ut, stupet fram lent 71° med V-en først (slippet,
     utfallet over sjøen og veien hjem), saltoen tilbake og landingen i gresset. Håndlaget: armene med makronen, hodet som snur seg mot oss, hendene samlet foran brystet og
     V-tegnet. Der klippet hopper i tid, blandes de to stillingene over 0,18 s (begge er svev eller hvile). ---------- */
  const idleTau = t => 9.6 + (((t % 1.3) + 1.3) % 1.3);
  const T_FL = Q.FLIP, T_IDLE2 = 17.95;
  const TK1 = X.fly.trk([[3.05, 0.26], [Q.HOP, 0.58], [4.4, 1.95], [Q.POSE, 2.4], [5.4, 2.72], [5.96, 2.98]]);
  const TK2 = X.fly.trk([[5.96, 7.95], [T_FL, 8.2], [Q.LAND2, 9.03], [7.3, 9.45]]);
  const TK3 = X.fly.trk([[7.48, 4.35], [Q.LIFT, 4.62], [8.62, 5.1], [10.6, 5.92], [Q.GO, 6.02], [11.34, 6.55], [Q.IMP, 7.2], [16.3, 7.42], [Q.CUTE, 7.5], [16.78, 7.9], [16.95, 8.25], [Q.LAND3, 9.0], [T_IDLE2, 9.5]]);
  /* tiden i klippet, og en overblending der den hopper: { tau, tau2, k } */
  const tauAt = t => { if (t < 2.95) return { tau: idleTau(t) }; if (t < 3.05) return { tau: idleTau(t), tau2: 0.26, k: sm5((t - 2.95) / 0.1) };
    if (t < 5.86) return { tau: TK1(t) }; if (t < 6.04) return { tau: TK1(min(t, 5.96)), tau2: TK2(max(t, 5.96)), k: sm5((t - 5.86) / 0.18) };
    if (t < 7.3) return { tau: TK2(t) }; if (t < 7.48) return { tau: 9.45, tau2: 4.35, k: sm5((t - 7.3) / 0.18) }; if (t < T_IDLE2) return { tau: TK3(t) };
    const ti = idleTau(t - T_IDLE2 + 0.1); return t < T_IDLE2 + 0.15 ? { tau: 9.5, tau2: ti, k: sm5((t - T_IDLE2) / 0.15) } : { tau: ti }; };
  /* ROTEN utenom flukten. Spranget: klippets egen flytting i full størrelse (v3 hadde halve), mens grunnplassen flytter seg fra steinen og fram til oss. Saltoen tilbake:
     klippets bue (synket, opp 0,85 m og ned) lagt mellom svevet foran oss og steinen, med en halv skru så den lander vendt mot sjøen. Ladingen: opp over steinen. */
  const GXL = 1.0, GYL = 1.25, GYC = 0.8, BP = [PP[0], PP[1] + 0.05 - 0.76 * GYL, PP[2] - 0.1], FL0 = [BP[0], BP[1] + 0.795 * GYL, BP[2] - 0.04], FL1 = [ST[0], ST[1] + 0.15 * GYC, ST[2]], HOV = YS + 0.78 * GYC + 0.117;
  const yawLeap = t => t < T_FL ? mix(Y0, YP, sm5((t - Q.HOP) / 0.5)) : YP + wrap(YC - YP) * sm5((t - T_FL - 0.04) / 0.5);
  const rootAt = (S, t) => { const cwf = S.cw || (() => [0, 0, 0]);
    if (t < 5.96) { const c = t < 3.05 ? [0, 0, 0] : cwf(TK1(t)), k = sm5((t - 3.9) / 0.85), yaw = t < Q.HOP ? Y0 : yawLeap(t), o = rotY([c[0] * GXL, 0, c[2] * GXL], yaw);
      return { p: [mix(ST[0], BP[0], k) + o[0], mix(ST[1], BP[1], k) + c[1] * GYL, mix(ST[2], BP[2], k) + o[2]], yaw }; }
    if (t < Q.LAND2) { const c = cwf(TK2(t)), kz = c01((2.13 - c[2]) / 2.19), hy = c[1] - mix(1.11, 0.15, kz); return { p: [mix(FL0[0], FL1[0], kz), mix(FL0[1], FL1[1], kz) + hy * 0.8, mix(FL0[2], FL1[2], kz)], yaw: yawLeap(t) }; }
    const ta = tauAt(t), c = cwf(ta.tau2 != null && ta.k > 0.5 ? ta.tau2 : ta.tau);
    if (t < Q.GO) { const o = rotY([c[0] * 0.5, 0, c[2] * 0.5], YC); return { p: [ST[0] + o[0], ST[1] + c[1] * GYC, ST[2] + o[2]], yaw: YC }; }
    const o = rotY([c[0] * 0.42, 0, c[2] * 0.42], YE); return { p: [L3[0] + o[0], L3[1] + c[1] * 0.55, L3[2] + o[2]], yaw: YE }; };
  /* FLUKTEN: banen til kroppens midte. Slippet over steinen, stupet rett over kameraet på sjøsiden, lavt over sjøen i økende fart (20–26 m/s) mot klippen, opp og tvers gjennom
     den på slag 40, ut bak, opp i en sløyfe over kjempe-V-en, og hjem over hodene våre til den står foran oss igjen. */
  const PE = add(L3, rotY([0, 1.39 * 0.55, 2.16 * 0.42], YE));
  const FLT = path([[Q.GO, [0, HOV, 0.04]], [11.2, [0.02, HOV + 0.2, -0.35]], [11.38, [0.08, 0.95, -1.6]], [11.5, [0.12, 0.95, -2.9]], [11.65, [0, 0.8, -6.5]], [12.0, [-1.77, -0.75, -13.5]], [B(36), [-3.66, -1.6, -21]], [B(37), [-5.68, -1.7, -29]],
    [Q.CUTD, [-7.78, -1.7, -37.3]], [B(39), [-9.97, -0.7, -46]], [Q.IMP, [-12.7, 2.1, -56.8]], [13.9, [-13.1, 4.6, -64.5]], [14.15, [-13.3, 12, -66]], [14.5, [-13, 19, -61]], [14.9, [-11.5, 17, -51]], [15.35, [-8, 12.5, -34]], [15.75, [-4.2, 7.5, -18.5]],
    [16.0, [-2.2, 4.6, -9.5]], [16.2, [-0.95, 3.0, -4.5]], [Q.CUTE, [-0.1, 1.5, 0.3]], [16.62, [0.2, 0.88, 1.45]], [16.78, add(PE, [-0.02, -0.14, -0.06])], [16.95, PE]]);   /* en liten dupp før saltoen tilbake */
  const DSEA = nrm([-12.7, 0, -50.3]);                /* retningen over sjøen */
  const EAT = { aL: [-0.42, 1.02, 0.5], aR: [-0.42, 1.02, 0.5], eL: [1.5, 0.35], eR: [1.5, 0.35], wL: [0.2, 0.3, 0.6], wR: [0.2, 0.3, 0.6], fL: 0.45, fR: 0.45 };
  const GATHER = { aL: [-0.5, 1.15, 0.5], aR: [-0.5, 1.15, 0.5], eL: [1.55, 0.3], eR: [1.55, 0.3], wL: [0, 0.2, 0.3], wR: [0, 0.2, 0.3], fL: 0.7, fR: 0.7 };
  const VSIGN = { aL: [0.5, 0.34, 1.5], aR: [0.62, 0.24, 1.5], eL: [0.2, 0.8], eR: [0.2, 0.8], vL: 1, vR: 1 };
  const actFig = (S, t) => { const f = S.f, W = dbg(), R = S.R, A = S.AX; R.reset(); f.root.visible = true;
    if (W.pose || W.clip != null) { const b = W.body || { p: [0, YS, 0], yaw: 0 }; f.root.position.set(b.p[0], b.p[1], b.p[2]); f.root.rotation.set(b.pitch || 0, b.yaw || 0, b.roll || 0, 'YXZ'); applyPose(S, mixP(POSE0, W.pose || {}, 1)); face(S, W.eye || 'open', W.mouth || 'smile'); for (const m of S.sot || []) m.visible = !!W.sotOn;
      S.ck = W.clip != null ? { tau: W.clip, w: W.cw || { all: 1 } } : null; if (S.g) { const on = W.ark != null; if (on && !S.g.root.parent) S.scene.add(S.g.root); S.g.root.visible = on; if (on) { const c = W.clip != null && S.cw ? S.cw(W.clip) : [0, 0, 0]; S.g.root.position.set(b.p[0] + 0.62 - c[0], b.p[1] - c[1], b.p[2] - c[2]); S.g.root.rotation.set(0, b.yaw || 0, 0); } }   /* arkivmodellen ved siden av, uten klippets egen flytting */
      S.pos = [b.p[0], b.p[1] + 0.2, b.p[2]]; S.vel = [0, 0, 0]; S.yaw = b.yaw || 0; return; }
    const ta = tauAt(t), fly = t >= Q.GO && t < 16.95, ti = t - Q.IMP;
    let p, yaw, pitch = 0, roll = 0;
    if (fly) { const q = FLT(t), q2 = FLT(t + 0.03), v = q.v, sp = len(v); p = q.p; const hy = Math.atan2(v[0], v[2]), kk = sm5((t - Q.GO) / 0.25) * (1 - sm5((t - 16.45) / 0.45));
      yaw = t < 16.5 ? YC + wrap(hy - YC) * sm5((t - Q.GO) / 0.3) : hy + wrap(YE - hy) * sm5((t - 16.5) / 0.4); pitch = -Math.atan2(v[1], Math.hypot(v[0], v[2]) + 1e-3) * 0.85 * kk;
      const hy2 = Math.atan2(q2.v[0], q2.v[2]); roll = max(-0.9, min(0.9, -wrap(hy2 - hy) / 0.03 * 0.22)) * kk; S.spd = sp;
      f.root.rotation.set(pitch, yaw, roll, 'YXZ'); const off = new S.T.Vector3(0, 0.117, 0).applyEuler(f.root.rotation); f.root.position.set(p[0] - off.x, p[1] - off.y, p[2] - off.z); S.pos = p; S.vel = v; S.yaw = yaw;
      f.root.visible = !(ti > 0.01 && ti < 0.32); }                                                         /* inne i klippen og ilden */
    else { const r = rootAt(S, t), hv = bump(t, 4.85, 5.1, 5.7, 5.9), hc = bump(t, 8.5, 8.9, Q.GATHER - 0.1, Q.GATHER), ph = TAU * (t - Q.POSE) / (2 * BEAT); yaw = r.yaw; p = [r.p[0], r.p[1] + 0.03 * hv * sin(ph) + 0.022 * hc * sin(ph), r.p[2]];
      S.hv = hv; S.hph = ph; f.root.position.set(p[0], p[1], p[2]); f.root.rotation.set(0, yaw, 0, 'YXZ'); S.pos = [p[0], p[1] + 0.13, p[2]]; S.vel = [0, 0, 0]; S.spd = 0; S.yaw = yaw; }
    /* klippet og det håndlagde */
    const eat = 1 - sm5((t - 2.78) / 0.25), gat = bump(t, Q.GATHER - 0.05, Q.GATHER + 0.06, Q.GO - 0.02, Q.GO + 0.08), vs = sm5((t - (Q.NAME - 0.14)) / 0.14), hand = max(eat, gat, vs);
    S.ck = { tau: ta.tau, tau2: ta.tau2, k: ta.k, w: { all: 1, aL: 1 - hand, aR: 1 - hand } };
    applyPose(S, eat > 0 ? EAT : gat > 0 ? GATHER : vs > 0 ? VSIGN : POSE0);
    /* hodet: nipper til makronen i tomgangens takt, og snur seg mot oss når den hører oss (hodet først) */
    if (S.pad) { const cyc = ((t - B(1)) % (4 * BEAT) + 4 * BEAT) % (4 * BEAT), nip = t < Q.SEE ? (cyc < 0.45 ? sm5(cyc / 0.45) : cyc < 0.9 ? 1 : 1 - sm5((cyc - 0.9) / 0.4)) : 0, chew = t < Q.SEE && cyc > 0.45 && cyc < 0.95 ? sin(t * 26) * 0.02 : 0;
      S.pad('Head', A.x, (0.2 * nip + chew + 0.1) * eat); const see = K.back(c01((t - Q.SEE) / 0.12), 1.6) * (1 - sm5((t - 3.0) / 0.3)); S.pad('Head', A.y, wrap(YB - Y0) * 0.9 * see); S.pad('Head', A.x, -0.12 * see);
      const til = bump(t, Q.POSE - 0.05, Q.POSE + 0.1, 5.7, 5.9); S.pad('Head', A.z, -0.26 * til + 0.05 * (S.hv || 0) * sin((S.hph || 0) + 1));
      if (S.hv > 0.01) { const a = 0.13 * S.hv * sin(S.hph - 0.5), h = 0.25 * S.hv * sin(S.hph - 1.1); S.pad('LArm', A.z, a); S.pad('RArm', A.z, -a); S.pad('LHand', A.z, h); S.pad('RHand', A.z, -h); }
      S.pad('Head', A.x, -0.1 * gat + 0.25 * bump(t, Q.GATHER - 0.04, Q.GATHER + 0.08, Q.GO - 0.03, Q.GO + 0.05)); S.pad('Head', A.z, 0.2 * vs * (1 - 0.5 * sm5((t - Q.NAME - 1.2) / 0.6))); }
    /* ansiktet */
    let ey = 'open', mo = 'smile'; const cyc2 = ((t - B(1)) % (4 * BEAT) + 4 * BEAT) % (4 * BEAT);
    if (t < Q.SEE) { ey = 'glad'; mo = cyc2 < 0.45 ? 'o' : floor(t * 9) % 2 ? 'half' : 'smile'; } else if (t < 2.98) { ey = 'open'; mo = 'o'; } else if (t < Q.HOP) { ey = 'open'; mo = 'half'; } else if (t < Q.POSE - 0.05) { ey = 'glad'; mo = 'open'; }
    else if (t < 5.9) { ey = 'open'; mo = 'open'; } else if (t < Q.LAND2 + 0.35) { ey = 'open'; mo = 'smile'; } else if (t < Q.LAND2 + 0.47) { ey = 'half'; } else if (t < Q.GATHER) { ey = 'calm'; mo = t > Q.LIFT ? 'flat' : 'smile'; }
    else if (t < Q.GO) { ey = 'stern'; mo = 'flat'; } else if (t < Q.IMP + 0.3) { ey = 'stern'; mo = 'open'; } else if (t < 16.5) { ey = 'glad'; mo = 'open'; } else if (t < Q.LAND3 + 0.25) { ey = 'open'; mo = 'half'; } else if (t < Q.LAND3 + 0.38) { ey = 'calm'; } else if (t < 18.25) { ey = 'open'; mo = 'smile'; } else { ey = 'glad'; mo = 'open'; }
    face(S, W.eye || ey, W.mouth || mo); f.set('uMul', [1, 1, 1]); for (const m of S.sot || []) m.visible = t > Q.IMP + 0.3 || !!W.sotOn; };

  const ENV = { rim: '#ffd9a0', glow: '#000000', fog: '#f0c0a0', glowH: 1, ink: '#3a1c14' };
  const shotOf = t => t < Q.CUTB ? 0 : t < Q.CUTC ? 1 : t < Q.CUTF ? 2 : t < Q.CUTD ? 3 : t < Q.CUTE ? 4 : 5;
  /* stedet og effektene for hvert bilde */
  const stage = (S, t) => { const U = K.U(), F = S.fx, LU = S.LU, sh = shotOf(t), p = S.pos || [0, 1, 0], ti = t - Q.IMP, imp = ti >= 0 ? 1 : 0, out = sm5((ti + 0.04) / 0.1);
    U.uFog.value.set(50, 420, 0.75); U.uGlow.value = 0; U.uRimK.value = 1; U.uRim.value.set(SUN[0], 0.35, SUN[2]).normalize();
    /* ladingen: V-en gløder, kula, flammeringen, pannen og flammevingene (slår ut, faller sammen til glør mens hendene samles, og slår ut igjen i slippet); rett før slippet går
       bildet mørkere (FABLE.md, prinsipp 8). I treffet er V-create brukt opp: ilden står igjen over klippen, og Victini kommer hjem med en tynn hale av glør. */
    const glow = sm5((t - Q.GLOW) / 1.4) * (1 - 0.75 * out) * (1 - sm5((t - 15.6) / 0.8)), kule = bump(t, Q.LIFT, Q.LIFT + 0.5, Q.GATHER - 0.05, Q.GATHER + 0.1), ring = bump(t, Q.RING, Q.RING + 0.35, Q.GO + 0.05, Q.GO + 1.0), brow = sm5((t - Q.BROW) / 0.25) * (1 - out);
    const w1 = bump(t, Q.BIGV, Q.BIGV + 0.12, Q.GATHER - 0.1, Q.GATHER + 0.14), w2 = sm5((t - Q.GO + 0.03) / 0.12) * (1 - out); S.wing = [w1, w2];
    const dark = bump(t, Q.GATHER - 0.1, Q.GATHER + 0.08, Q.GO - 0.02, Q.GO + 0.12), fly = t >= Q.GO && t < 17.0 ? 1 : 0, flyF = fly * (imp ? 0.4 * sm5((ti - 0.3) / 0.3) * (1 - sm5((t - 15.9) / 0.6)) : 1);
    const veeA = imp * (1 - sm5((ti - 1.35) / 1.3)), stF = imp * (0.25 + 0.95 * Math.exp(-ti / 1.1)) * (1 - sm5((ti - 2.2) / 1.6));
    const fire = imp ? stF : max(0.25 * glow + 0.5 * kule + 0.6 * ring + 0.5 * w1, fly);
    LU.uSkyK.value = 0.2 * bump(t, Q.GO - 0.04, Q.GO + 0.1, Q.GO + 0.4, Q.GO + 0.9) + 0.1 * w1 + 0.3 * imp * Math.exp(-ti / 0.8) * sm5(ti / 0.06);
    const dim = (sh === 2 ? 0.95 : 1) * (1 - 0.22 * sm5((t - Q.LIFT) / 2.2) * (t < Q.GO + 0.4 ? 1 : 0)) * (1 - 0.3 * dark); LU.uDim.value = dim;
    const kf = sh === 2 ? [0.55, 0.45, -0.7] : [-0.55, 0.5, 0.67], lit = 1 - 0.25 * dark; U.uKeyC.value.setRGB(1.1 * lit, 0.98 * lit, 0.82 * lit); U.uShC.value.setRGB(0.64 * lit, 0.56 * lit, 0.66 * lit); S.f.set('uKf', nrm(kf));
    if (S.f.mats.mask) { const m = S.f.mats.mask.uniforms; m.uCrack.value = 1.25 * glow * (0.85 + 0.15 * sin(t * 9)); m.uCrackC.value.setRGB(1, 0.72, 0.2); } if (S.vglow) S.vglow.visible = glow > 0.01;
    if (S.aura) { S.aura.visible = brow > 0.01; const m = S.aura.material.uniforms; m.uCrack.value = 1.1 * brow; m.uCrackC.value.setRGB(1, 0.62, 0.16); m.uUvOff.value.set(0, -((t * 1.3) % 1)); }
    S.kule.visible = kule > 0.01; S.kule.position.set(p[0], p[1] + 0.12, p[2]); S.kule.scale.setScalar(0.5 + 0.05 * sin(t * TAU / BEAT / 2)); S.kule.material.uniforms.uA.value = 0.42 * kule;
    S.ring.forEach((I, i) => { const k = ring * c01((t - Q.RING - i * 0.03) / 0.3 + 0.01); I.o3.visible = k > 0.01; I.u.uA.value = 0.85 * k; I.u.uH.value = 0.8 * (0.3 + 0.7 * k) * (1 + 0.5 * w1); if (I.glor) I.glor.o3.visible = k > 0.05 && t < Q.GO + 0.2; });
    S.naer = { flyF, fly, kule }; S.spor.u.uOrg.value.set(p[0], p[1] + 0.25, p[2]); S.spor.u.uOrgV.value.set(S.vel[0], S.vel[1], S.vel[2]); S.royk.o3.visible = t > Q.LAND3 && t < Q.LAND3 + 3.4;
    S.maker.material.uniforms.uGo.value = bump(t, Q.GO, Q.GO + 0.5, Q.GO + 2.5, Q.GO + 5);
    S.sjokk.t0(Q.GO); S.stov.t0(Q.LAND3); S.blad.t0(Q.GO); S.blad.o3.visible = t >= Q.GO;
    /* treffet: kløfta skjæres, kjempe-V-en reiser seg, smellet, bålet, steinene, glørne, plaskene og røyken */
    { const su = S.stk.material.uniforms; su.uCut.value = imp; su.uHot.value = imp * (0.2 + 0.8 * Math.exp(-ti / 2.6)); }
    S.vB.sett([STK[0], SEA + VAP - 0.8, STK[2] + 0.6], [-0.44, 0.9, 0], [0.44, 0.9, 0], 29, 4.4, 0.95 * veeA, imp ? 1.3 * K.back(c01(ti / 0.3), 1.4) : 0);
    S.smell.visible = imp > 0 && ti < 1.0; if (S.smell.visible) { const r = 3 + 10 * eo3(ti / 0.35), m = S.smell.material.uniforms; S.smell.position.set(STK[0], SEA + 7.5, STK[2] + 3.6); S.smell.scale.set(r, r, 1); m.uA.value = 1 - sm5((ti - 0.2) / 0.75); m.uK.value = c01(ti / 0.6); K.face(S.smell); }
    { const k = imp * (1 - sm5((ti - 1.7) / 1.3)); S.baal.o3.visible = k > 0.01; S.baal.u.uA.value = 0.6 * k; S.baal.u.uH.value = 7 * (0.35 + 0.65 * K.back(c01(ti / 0.3), 1.3)) * (0.5 + 0.5 * k); }
    S.skaar.t0(Q.IMP); S.gnist.t0(Q.IMP); S.skaar.o3.visible = S.gnist.o3.visible = imp > 0; S.plask.forEach((P, i) => P.t0(Q.IMP + [1.95, 2.3, 2.62, 2.85][i])); S.klrok.t0(Q.IMP + 0.7); S.klrok.o3.visible = imp > 0;
    /* ringen på sjøen fra treffet (44,5 m/s: den når land på slag 44), kjølvannet bak den lavt over sjøen, og vindkastet i gresset når ringen kommer */
    LU.uRing.value.set(STK[0], STK[2], 44.5 * max(ti, 0), imp * 0.95 * Math.exp(-ti / 1.3) * sm5(ti / 0.08));
    { const low = fly && !imp ? sm5((-1.0 - p[1]) / 0.6) : 0; LU.uWake.value.set(-2.15, -15, imp ? -12.7 : p[0], imp ? -56.8 : min(p[2], -15.5)); LU.uWakeK.value = imp ? Math.exp(-ti / 1.6) : low; }
    { const g = 0.8 * bump(t, Q.ARR - 0.06, Q.ARR + 0.1, Q.ARR + 0.3, Q.ARR + 1.2); LU.uGust.value.set(0.08 * g, 0.9 * g); }
    { const fp = imp ? [STK[0], SEA + 7, STK[2] + 2] : p; LU.uFire.value.set(fp[0], fp[1], fp[2], fire); } F.lys(0, [p[0], p[1] + 0.2, p[2]], '#ff8a30', 3 + 6 * fly, 1.6 * (imp ? 0.3 * flyF : fire)); F.lys(1, [STK[0], SEA + 8, STK[2] + 3], '#ff8a30', 30, 1.6 * stF);
    /* gresset: slippet legger det flatt i en ring, og det bøyer seg under den når den farer lavt over det */
    const ga = t - Q.GO, lowG = !fly && t > Q.HOP && t < Q.LAND2 ? 0.55 * (1 - sm5((p[1] - 0.95) / 0.5)) : 0; LU.uPush.value.set(0, 0, ga > 0 ? 7 * (1 - Math.exp(-ga / 0.45)) : 0, ga > 0 ? 0.9 * Math.exp(-ga / 0.9) : 0); LU.uPush2.value.set(p[0], p[2], 1.3, fly && p[1] < 2.2 ? 0.8 : max(0.25 * kule, lowG));
    /* skyggen under den */
    const onRock = Math.hypot(p[0], p[2]) < 0.5, gyy = onRock ? YS + 0.012 : gy(p[0], p[2]) + 0.02, hh = max(0, p[1] - gyy), sa = 0.5 / (1 + hh * 1.6) * (p[1] > SEA + 4 ? 1 : 0) * (hh < 3 ? 1 : 0); S.shd.position.set(p[0], gyy, p[2]); S.shd.scale.setScalar(0.2 + 0.12 * hh); S.shd.material.uniforms.uA.value = sa;
    LU.uShd.value.set(p[0], p[2], 0.2 + 0.1 * hh, onRock ? 0 : sa * 0.9); S.lamp.material.uniforms.uA.value = 0.8 + 0.2 * sin(t * 1.3); K.face(S.lamp); };

  /* halen bak den i flukten: båndet legges langs banen de siste 0,9 s, vendt mot kameraet (kalles når kameraet for bildet er satt). Etter treffet er den tynn og dør ut på veien hjem. */
  const hale = (S, t) => { const ti = t - Q.IMP, on = t > Q.CUTF && t < 16.4 && !(ti > -0.02 && ti < 0.5); S.hale.visible = on; if (!on) return; const N = S.haleN, P = S.hale.geometry.attributes.position, cp = K.camPos(), tmin = ti > 0 ? Q.IMP + 0.32 : Q.GO;
    for (let i = 0; i <= N; i++) { const q = FLT(max(tmin, t - i / N * 0.9)), c = q.p, v = q.v, d = [c[0] - cp.x, c[1] - cp.y, c[2] - cp.z]; let sx = v[1] * d[2] - v[2] * d[1], sy = v[2] * d[0] - v[0] * d[2], sz = v[0] * d[1] - v[1] * d[0];
      const sl = Math.hypot(sx, sy, sz) || 1, w = (0.14 + 0.85 * (i / N)) * (0.5 + 0.03 * Math.hypot(d[0], d[1], d[2])) / sl; sx *= w; sy *= w; sz *= w; P.setXYZ(i * 2, c[0] + sx, c[1] + sy, c[2] + sz); P.setXYZ(i * 2 + 1, c[0] - sx, c[1] - sy, c[2] - sz); }
    P.needsUpdate = true; S.hale.material.uniforms.uA.value = ti < 0 ? (t < Q.CUTD ? 0.45 : 1.15) : 0.6 * (1 - sm5((t - 15.8) / 0.6)); };
  /* gløden rundt den og glørne etter den: etter avstanden til kameraet i dette bildet (glørne aldri tett på linsa) */
  const gloder = (S, t) => { const q = S.naer || { flyF: 0, fly: 0, kule: 0 }, p = S.pos, cp = K.camPos(), dc = Math.hypot(p[0] - cp.x, p[1] - cp.y, p[2] - cp.z), ti = t - Q.IMP;
    S.glod.k(q.flyF * (0.25 * sm5((dc - 3) / 4) + 0.5 * sm5(dc / 30)) + 0.12 * q.kule); S.glod.plass([p[0], p[1] + 0.15, p[2]]); S.glod.o3.scale.setScalar(q.fly ? 1.1 + 0.05 * dc : 0.9);
    { const low = q.fly && t >= Q.CUTD && ti < 0 ? sm5((-0.9 - p[1]) / 0.5) : 0; S.sprut.o3.visible = low > 0.02; S.sprut.u.uA.value = 0.85 * low; S.sprut.u.uOrg.value.set(p[0] - DSEA[0] * 0.5, SEA + 0.05, p[2] - DSEA[2] * 0.5); S.sprut.u.uOrgV.value.set(S.vel[0] * 0.3, 0, S.vel[2] * 0.3); }   /* vannet som rives opp under den, sett fra land (tett på linsa ligner dråpene lys) */
    S.spor.o3.visible = t > Q.BROW && t < 16.4 && !(ti > -0.03 && ti < 0.4) && !(q.fly && dc < (t > Q.CUTF ? 9 : 3.4)); };
  /* flammevingene: opp og ut bak ryggen i ladingen, feid bakover i flukten, og større jo lenger unna kameraet den er, så V-en leses over sjøen (kalles når kameraet er satt) */
  const vinger = (S, t) => { const w = S.wing || [0, 0], a = max(w[0], w[1]); if (a < 0.01) { S.vA.o3.visible = false; return; } const p = S.pos, cp = K.camPos(), dc = Math.hypot(p[0] - cp.x, p[1] - cp.y, p[2] - cp.z), k = sm5((t - Q.GO) / 0.4);
    const yw = S.yaw == null ? YC : S.yaw, f0 = [sin(yw), 0, cos(yw)], v = S.vel || [0, 0, 0], sp = len(v), fw = sp > 0.5 ? nrm(mix3(f0, mul(v, 1 / sp), k)) : f0, rt = nrm([fw[2], 0, -fw[0]]);
    const sw = mix(0.2, 0.36, k), ou = mix(0.62, 0.6, k), hi = mix(0.76, 0.72, k), dir = sg => [sg * ou * rt[0] - sw * fw[0], hi - sw * fw[1], sg * ou * rt[2] - sw * fw[2]];
    const far = 1 + 0.022 * max(0, dc - 4), L = mix(3.0 * (0.7 + 0.3 * w[0]), 3.7 * far, k), Wd = mix(0.46, 0.62 * far, k), grow = t < Q.GO - 0.03 ? 1.3 * K.back(c01((t - Q.BIGV) / 0.22), 1.5) : 1.3 * c01(0.35 + (t - Q.GO + 0.03) / 0.16);
    S.vA.sett([p[0] - fw[0] * 0.1, p[1] + 0.12, p[2] - fw[2] * 0.1], dir(-1), dir(1), L, Wd, 0.95 * a, grow); };

  const makron = (S, t) => { const on = t < 2.92; S.mak.visible = on; if (!on) return; const T = S.T, a = S.f.bones.LHand.getWorldPosition(new T.Vector3()), b = S.f.bones.RHand.getWorldPosition(new T.Vector3()), h = S.f.bones.Head.getWorldPosition(new T.Vector3());
    const bites = (t > B(1) + 0.4 ? 1 : 0) + (t > B(5) + 0.4 ? 1 : 0), k = (1 - 0.2 * bites) * (1 - sm5((t - 2.8) / 0.1)); S.mak.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.012, (a.z + b.z) / 2).lerp(h.add(new T.Vector3(0, 0.035, 0.07).applyAxisAngle(new T.Vector3(0, 1, 0), Y0)), 0.25 + 0.6 * sm5((t - 2.78) / 0.1));
    S.mak.rotation.set(1.15, Y0, 0.2, 'YXZ'); S.mak.scale.set(max(k, 0.001), max(k, 0.001), max(k, 0.001)); };

  /* ---------- KAMERAENE: seks bilder. Lavt i gresset mens den spiser · følger spranget for hånd · ladingen og slippet sett fra sjøsiden (den stuper rett over oss) · etter den
     lavt over sjøen med klippen foran · treffet og veien hjem sett fra land · landingen. ---------- */
  const SIKT = 0.15;                                 /* høyden på siktet i jakten over sjøen, målt fra kroppen */
  const TE1 = [0.13, 0.14, 1.2];                      /* der kameraet hviler i det siste bildet: Victini til venstre, sola og klippen med V-en til høyre */
  const CAMS = [
    t => { const k = sm5(t / 2.7); return [CAMA[0] + 0.06 * k, CAMA[1], CAMA[2] - 0.08 * k, 0.14, 0.75, 0, 31]; },
    (t, S) => { const q = S.fB ? S.fB(t) : [0.03, 0.8], pb = sm5((t - 4.35) / 0.45); return [CAMB[0], CAMB[1] + 0.03 * pb, CAMB[2] + 0.2 * pb, q[0], q[1], 0.3, 40]; },
    (t, S) => { const k = sm5((t - Q.LIFT + 0.1) / 1.5); const y = S.fC && t < 7.7 ? mix(S.fC(t), 0.8, sm5((t - 6.95) / 0.7)) : 0.8; return [CAMC[0], CAMC[1] + 0.05 * k, mix(-1.72, -2.62, k), 0, mix(y, 1.36, k), 0, 39]; },
    t => { const q = FLT(t).p, k = c01((t - Q.CUTF) / (Q.CUTD - Q.CUTF)), bk = 2.0 + 1.8 * sm5(k), cx = q[0] - DSEA[0] * bk + 0.45, cz = q[2] - DSEA[2] * bk; return [cx, max(q[1] + 0.95, gy(cx, cz) + 0.9), cz, q[0] + DSEA[0] * 9, q[1] + (dbg().sikt == null ? SIKT : dbg().sikt) + 0.8 * sm5((k - 0.5) / 0.5), q[2] + DSEA[2] * 9, 52]; },   /* siktet ligger lavt, så vannet under den syns */
    t => { const inn = sm5((t - Q.CUTD) / (Q.IMP - Q.CUTD)), ti = t - Q.IMP, ut = ti > 0 ? eo3(ti / 0.22) : 0; return [CAMD[0], CAMD[1], CAMD[2], STK[0] + mix(4.5, 2.6, inn) + 1.9 * ut, mix(5.6, 3.4, inn) + 2.4 * ut, STK[2], 40 - 8 * inn + 7.5 * ut]; },   /* inn mot klippen, og ut igjen i smellet */
    (t, S) => { const q = S.fE ? S.fE(t) : TE1, z = 0.18 * sm5((t - 17.6) / 3); return [CAME[0], CAME[1], CAME[2] - z, q[0], q[1], q[2], 33]; }];
  const CUT = [0, Q.CUTB, Q.CUTC, Q.CUTF, Q.CUTD, Q.CUTE], RIG = ['hand', 'hand', 'stativ', 'heli', 'stativ', 'stativ'];
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const W = dbg(); let q = W.cam || CAMS[i](t, S); if (W.rel) { const w = S.f.bones.Waist.getWorldPosition(new S.T.Vector3()), r = W.rel; q = [w.x + r[0], w.y + r[1], w.z + r[2], w.x, w.y + (r[4] || 0), w.z, r[3] || 30]; }
    q = q.slice(); if (!W.cam && !W.rel) X.liv(q, t, { fov: q[6], rig: RIG[i], seed: 3 + 7 * i, amp: i === 0 ? 0.5 : i === 1 ? 0.6 : 1 });
    K.near(0.07); K.far(2400); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.sky.position.copy(K.camPos()); hale(S, t); gloder(S, t); vinger(S, t); makron(S, t); const P = S.post; P.vig = 0.25;
    if (i === 0) P.fade = 1 - seg(t, 0.0, 0.5);
    if (i === 2) P.sh = X.hk(S, t, Q.GO, 0.5, 1.6, 'e', [0, 1, 0]) + X.rk(S, 0.25 * bump(t, Q.BIGV, Q.BIGV + 0.2, Q.GO, Q.GO + 0.2), 2.6);
    if (i === 3) P.sh = X.rk(S, 0.45, 7);
    if (i === 4) P.sh = X.hk(S, t, Q.IMP, 0.35, 0.7, 'e', [STK[0], 2, STK[2]]) + X.hk(S, t, Q.ARR, 0.6, 1.5, 'e', [STK[0], 2, STK[2]]);
    if (i === 5) P.sh = X.hk(S, t, Q.LAND3, 0.3, 0.6, 'f', [L3[0], 0, L3[2]]); }]);

  /* Lydsengen (pakkens sfx/natur/victini_intro.mp3: havet, måkene og ilden fra Epidemic, bygget av work/raids3d/victini/lyd/bed.py og mastret mot låta) følger kamplåta.
     Uten den i pakken spilles plassholderne under (pakkens angrepslyder). */
  const BED = 'sfx/natur/victini_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  G3D.def('c3:494', { get live() { return !!dbg().live; }, len: Q.LEN, hold: 1, R: Q.NAME, at: 127.79, mus: { get bed() { return iPakken(BED) ? BED : ''; } }, fig: 2, models: ['victini', 'victini_ark'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; S.fx = FX.kit(T, S); place(T, S); mkFig(K, T, S);
      /* kameraet i bilde 2 følger kroppen mykt (en fjær), som en som filmer spranget for hånd */
      S.fB = X.follow(t => { const r = rootAt(S, max(t, Q.CUTB)).p; return [max(-0.45, min(0.45, r[0])) * 0.6 + 0.02, min(1.75, r[1] + 0.36) * 0.6 + 0.3]; }, { f: 1.5, z: 0.9, t0: Q.CUTB });
      /* og i det siste bildet følger det høyden: den kommer inn fra sjøen, stanser rett foran oss, slår saltoen tilbake og lander */
      S.fC = X.follow(t => rootAt(S, max(t, Q.CUTC)).p[1] + 0.26, { f: 4.5, z: 1, t0: Q.CUTC });
      S.fE = X.follow(t => { const tt = max(t, Q.CUTE); if (tt < 16.95) { const q = FLT(tt).p; return [q[0], q[1] + 0.08, q[2]]; } const r = rootAt(S, tt).p, k = sm5((tt - Q.LAND3 - 0.05) / 0.9); return mix3([r[0], r[1] + 0.17, r[2]], TE1, k); }, { f: 5, z: 1, t0: Q.CUTE }); return S; },
    act(S, t, o) { S.fx.bilde(t); actFig(S, t); stage(S, t); },
    shots: SHOTS });

  /* ---------- LYDENE: plassholdere av pakkens egne lyder (ingen lyse pling); lista over det som mangler står i work/raids3d/victini/fable.md ---------- */
  const pks = (n, v, o) => !iPakken(BED) && typeof c3p === 'function' && c3p(n, v, o);
  X.snd.vihopp = () => { pks('Bounce', 0.25, { len: 0.6, fade: 0.3 }); return [12]; };
  X.snd.vilad = () => { pks('Flame Charge', 0.4, { len: 2.6, fade: 1.2 }); return [10, 20, 10]; };
  X.snd.viring = () => { pks('Fire Spin part1', 0.35, { len: 2, fade: 1 }); return [15]; };
  X.snd.vistorv = () => { pks('Ember', 0.4, { rate: 0.8, len: 1.2, fade: 0.6 }); return [30]; };
  X.snd.vigo = () => { pks('V create', 0.9, { len: 4.5, fade: 2 }); return [120, 40, 200]; };
  X.snd.vismell = () => { pks('Explosion', 0.6, { rate: 0.8, len: 2.4, fade: 1.4 }); return [140, 60, 180]; };
  X.snd.viland = () => { pks('Sand Attack', 0.22, { rate: 0.8, len: 0.7, fade: 0.4 }); return [25]; };
  X.sfx.push('Bounce', 'Flame Charge', 'Fire Spin part1', 'Ember', 'V create', 'Explosion', 'Sand Attack');
  const CUES = [[Q.HOP, 'vihopp'], [Q.LIFT, 'vilad'], [Q.RING, 'viring'], [Q.BIGV, 'vistorv'], [Q.GO, 'vigo'], [Q.IMP, 'vismell'], [Q.LAND3, 'viland'], [Q.NAME, 'cry']];

  const SKIN = { bg: '#2a1408', top: '#ffb44a', bot: '#a8481a', cap: '#ffd9a0', grad: ['#fff6d8', '#ffc24a', '#f0661a'], lv: '#fff0d0', ink: [40, 18, 8] };
  X.reg('c3:494', { spid: 494, skin: SKIN, cues: CUES,
    look(S, t, P, q) { const sh = shotOf(t), fire = S.LU.uFire.value.w; P.bloom = 0.16 + 0.16 * fire; P.bloomT = 0.86; P.vig = 0.18; P.vigc = '#3a1a10'; P.grain = 0.015; P.grade = { tint: '#fff2e2', sat: 1.12, con: 1.03, exp: 1 };
      if (sh !== 2) { const s = K.proj(K.camPos().x + SUN[0] * 500, K.camPos().y + SUN[1] * 500, K.camPos().z + SUN[2] * 500); if (s.z < 1 && s.x > -80 && s.x < 592) P.rays = { x: s.x, y: s.y, len: 0.45, a: 0.08 }; }
      if (S.sjokk) S.sjokk.sjokk(P, 9); },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Victini', cap: 'Mythical Pokémon', skin: SKIN })) });

  /* Den gamle utgaven bak nøkkelen: G3D.alt[494] = 'gammel' viser filmen spillerne har i dag (sprite-filmen, CINE-filmen 494) i stedet, til sammenligning. */
  { const F = CINE._.filmOf('c3:494'), old = () => CINE._.filmOf(494), isOld = () => /gammel/.test(alt()) && !!old(); if (F) { const draw0 = F.draw, pre0 = F.pre;
      F.pre = () => Promise.resolve(pre0 ? pre0() : 0).then(() => isOld() ? CINE._.need(old().use || []) : 0); F.draw = (t, P, cur) => isOld() ? old().draw(min(t, old().len - 0.02), P, cur) : draw0(t, P, cur); } }

  /* ---------- ARENAEN i kampen ('c3:494a'): gresset ved steinen slik filmen sluttet, mot sjøen, sola og fyret. Victini er Gen 5-bildet, lyst varmt bakfra av sola.
     Steinen står til siden, så ingenting står bak spriten. I raseriet reiser flammeringen seg i gresset rundt den, og når stedet slår til, blusser den opp. ---------- */
  if (typeof ARENA !== 'undefined') ARENA.def(494, { yh: 196, use: [], pose: { cz: 1.1, k: 0.84, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#4a5a9a'); gr.addColorStop(0.6, '#e8a078'); gr.addColorStop(1, '#ffcf8a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 204);
      const gf = g.createLinearGradient(0, 200, 0, 384); gf.addColorStop(0, '#5a7a2a'); gf.addColorStop(1, '#2c4a14'); g.fillStyle = gf; g.fillRect(0, 200, 512, 184); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Searing Shot']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  const ACAM = [1.0, 0.72, 6.5, 40];
  X.arena(494, { home: [0, 0, 0], foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: () => ({ fv: ACAM[3], cp: ACAM.slice(0, 3), kq: 0.005, tg: [0, 0.5, 0] }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; S.fx = FX.kit(T, S); place(T, S); S.rock.position.set(2.5, YS - 0.52, -0.9); S.sky.scale.setScalar(0.48);
      for (const o of [S.kule, S.hale, S.mak, S.shd, S.spor.o3, S.royk.o3, S.blad.o3]) o.visible = false; S.royk.t0(1e9); S.glod.k(0); for (const o of [S.vA.o3, S.vB.o3, S.smell, S.baal.o3, S.sprut.o3, S.skaar.o3, S.gnist.o3, S.klrok.o3]) o.visible = false; S.stk.material.uniforms.uCut.value = 1; S.stk.material.uniforms.uHot.value = 0.12; S.stk.position.set(-36, SEA, -48); S.stk.rotation.y = 0.59; for (const m of S.skjaer) m.visible = false; return S; },   /* klippen står igjen med V-en i, slik filmen sluttet, men til venstre for sola: ingenting bak spriten */
    state(S, t, o, st) { const U = K.U(), F = S.fx, LU = S.LU, rg = sm5(st.p2), fa = st.fT < 98 ? st.fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.2) : 0, k = min(1, 0.85 * rg + zap); F.bilde(t);
      U.uFog.value.set(50, 420, 0.75); U.uGlow.value = 0; U.uRimK.value = 1; U.uRim.value.set(SUN[0], 0.35, SUN[2]).normalize(); U.uKeyC.value.setRGB(1.1, 0.98, 0.82); U.uShC.value.setRGB(0.64, 0.56, 0.66);
      LU.uDim.value = 1 - 0.12 * rg; LU.uSkyK.value = 0.08 * zap; LU.uFire.value.set(0, 0.4, 0, 0.5 * k); LU.uShd.value.w = 0; LU.uPush.value.w = 0; LU.uPush2.value.set(0, 0, 1.2, 0.3 * zap); if (S.cp) S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
      S.maker.material.uniforms.uGo.value = 0.6 * zap; S.ring.forEach((I, i) => { I.o3.visible = k > 0.02; I.u.uA.value = 0.8 * k; I.u.uH.value = 0.5 * (0.4 + 0.6 * k) * (1 + 0.6 * zap); if (I.glor) I.glor.o3.visible = k > 0.1; }); F.lys(0, [0, 0.4, 0], '#ff8a30', 3, 1.2 * k);
      S.lamp.material.uniforms.uA.value = 0.8 + 0.2 * sin(t * 1.3); K.face(S.lamp); S.rg = rg; S.zap = zap; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, zap = S3.zap || 0;
      C.lightSet({ amb: C.blend('#f2dcc0', '#ffc890', rg), sat: 1.04, lift: '#2a1410', lights: [{ col: '#ffb060', a: 0.1 + 0.25 * rg + 0.4 * zap, h: 0.4 }], rim: [{ col: '#ffe0a8', dx: ASJ ? 0.4 : -0.4, dy: ASJ ? 1 : -1, a: 0.85 }, { col: '#ff9a40', dx: ASJ ? -0.3 : 0.3, dy: ASJ ? -0.6 : 0.6, a: 0.3 * rg + 0.5 * zap }],
        me: { amb: '#f0dcc4', sat: 1, lights: [{ col: '#ffb060', a: 0.1 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ffe0a8', dx: ASJ ? 0.35 : -0.35, dy: ASJ ? 1 : -1, a: 0.6 }] } });   /* asj (ka1): kantlyset fra sola bak ham til venstre (SUN). dx, dy er retningen lyset GÅR (K.mon i raidk.js, som pu1 i arena.js), så fortegnet er snudd: før lå kanten på undersiden */
      C.contact(As.foe[0], As.foe[1] + 30, 34 * As.fk, { a: 0.4, col: '#1a1420', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.4, col: '#1a1420', sy: 0.2 });
      P.bloom = 0.16 + 0.2 * zap; P.bloomT = 0.86; P.vig = 0.18; P.vigc = '#3a1a10'; P.grain = 0.015; P.grade = { tint: '#fff2e2', sat: 1.12, con: 1.03, exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.0 * zap; } });
})();
