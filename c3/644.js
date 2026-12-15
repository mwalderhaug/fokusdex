'use strict';
/* Fokusdex – Zekrom i 3D (steg 4.10, Fable 10.12). Hentes av G3C.load(644).
   'c3:644'  introen «Han er uværet»: toppen av Dragonspiral Tower om natta, under skyene. Han står der alt, svart og krumbøyd, og generatoren i halen lader tårnet
             (lyset løper i rillene i gulvet). På låtas smell skyter han lynet opp i skyene, og uværet tennes og går i virvel over ham. Han ser oss. Tre lyn slår ned i
             muren rundt ham, han reiser seg, pakkes inn i en kule av strøm og skytes opp i skyene. Tårnet står tomt. Så kommer han ned igjen som det store lynet,
             står i krateret under en kuppel av lyn, sprenger kuppelen og brøler.
   'c3:644m' bevegelsesprøven: han alene i fullt lys. Til verktøyene.
   'c3:644a' arenaen i kampen: tårntoppen slik filmen slutter.
   1 enhet = 1 m. Gulvet er y = 0. Han er rundt 12 m høy (2,9 m i Pokédex).
   KROPPEN (work/raids3d/zekrom/bevegelse_kort.md): tung og krumbøyd, overkroppen lent 30–40° fram, hodet lavt og fram, armene foran og ut med bøyde albuer og store
   åpne hender, beina bredt med knærne fram, den tykke halen ned bak, vingene som stive blader opp og bak. Han flakser aldri og går aldri. Holdninger (PO) blandes over
   tiden, hver kroppsdel hører sporet litt senere enn den forrige, og alt går gjennom en tung fjær. Beina står med IK.
   Ikke Reshiram i svart: Reshiram kommer ovenfra og brenner tronen; Zekrom er der alt, og det er han som går opp i uværet og kommer ned som lynet.
   Alt er rene funksjoner av tiden. Det som er bygget, prinsippene, klagene og det åpne: work/raids3d/zekrom/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[644]) || ''), dbg = () => typeof window !== 'undefined' ? window : {}, wrap = a => Math.atan2(sin(a), cos(a)), bump = x => x <= 0 ? 0 : x * Math.exp(1 - x), bump2 = x => { const b = bump(x); return b * b; };
  const SC = 1.5, SOLE = 0.18;
  const mkBody = (T, f) => { const R = X.rig(f), B = R.B, bn = s => String(s || '').replace(/_\d+$/, ''), par = {}, V3 = (x, y, z) => new T.Vector3(x, y, z);
    for (const n in B) { const p = B[n].b.parent, pn = p && p.isBone ? bn(p.name) : null; par[n] = pn && B[pn] ? pn : null; }
    const AX = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) }, ID = new T.Quaternion(), m4 = new T.Matrix4(), qr = new T.Quaternion(), qi = new T.Quaternion(), e3 = new T.Euler();
    const Dabs = n => { const q = B[n].d || ID; return par[n] ? Dabs(par[n]).multiply(q) : q.clone(); };
    const Pabs = n => { const p = par[n]; return p ? Pabs(p).add(B[n].p.clone().sub(B[p].p).applyQuaternion(Dabs(p))) : B[n].p.clone(); };
    const setAbs = (n, Dn) => { const p = par[n]; B[n].d = p ? Dabs(p).invert().multiply(Dn) : Dn.clone(); };
    const basis = (a, n) => { const c = a.clone().cross(n).normalize(), n2 = c.clone().cross(a).normalize(); m4.makeBasis(a, n2, c); return new T.Quaternion().setFromRotationMatrix(m4); };
    const arc = (a, b) => new T.Quaternion().setFromUnitVectors(a, b);
    const P0 = B.Hips.p.clone();   /* hoftepunktet */
    const mkLeg = sd => { const s = sd > 0 ? 'L' : 'R', th = B[s + 'Thigh'].p, kn = B[s + 'Leg'].p, an = B[s + 'Foot'].p, bl = B[s + 'Toe'].p, a0 = kn.clone().sub(th), b0 = an.clone().sub(kn), c0 = bl.clone().sub(an);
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
        const Dto = arc(L.t0.clone().applyQuaternion(Df), toe).multiply(Df); setAbs(s + 'Toe', Dto); return G; },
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
  const EZ = { s: sm5, l: c01, i: k => 1 - sm5(Math.pow(1 - c01(k), 0.6)), o: k => sm5(Math.pow(c01(k), 0.6)), h: k => { k = c01(k); return k * k * (3 - 2 * k); } };
  const curve = keys => { const n = keys.length; return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; return mix(a[1], b[1], EZ[b[2] || 's']((t - a[0]) / (b[0] - a[0]))); }; };

  /* ---------- HOLDNINGENE (vinkler i grader; bøy om X: pluss = fram og ned). hipH = hoftepunktets høyde (modellens mål) · lean = hele kroppen fram · sp = ryggens to
     ledd · nk, hd = nakken og hodet · tail (pluss = opp) · a = armen [fram, ut, albuen, hånda åpen] · w = vingen [opp, bak, spredt] · jaw. ---------- */
  const BASE = { hipH: 3.4, lean: 12, sp: [10, 12], nk: 6, hd: -30, tail: -30, a: [38, 6, 46, 10], w: [0, 14, 0], jaw: 0, fw: 0 };
  const PO = {
    sky: { lean: 4, sp: [2, 2], nk: -14, hd: -52, a: [22, 10, 38, 20], tail: -26 },                     /* hodet mot himmelen: han kaller på uværet */
    low: { lean: 16, sp: [13, 14], nk: 12, hd: -26, a: [44, 4, 50, 6] },                                   /* hodet lavt: han stirrer */
    rear: { hipH: 3.4, lean: -6, sp: [-6, -8], nk: -6, hd: -22, tail: -16, a: [-48, 22, 62, 24], w: [22, -10, 10], fw: -0.4 },   /* oppspillet: armene dratt bak, brystet ut, vingene opp */
    squat: { hipH: 2.15, lean: 22, sp: [14, 12], nk: 8, hd: -20, tail: -20, a: [58, 16, 36, 22], w: [-6, 24, 0] },            /* dyp huk i krateret */
    wide: { hipH: 3.35, lean: 0, sp: [-4, -6], nk: -4, hd: -28, tail: -24, a: [4, 58, 64, 30], w: [20, -6, 14] },             /* armene ut til sidene i en bred W */
    roar: { hipH: 3.4, lean: -4, sp: [-8, -10], nk: -20, hd: -44, tail: -20, a: [2, 64, 70, 34], w: [28, -12, 18], jaw: 34 } };   /* brølet: hodet kastet opp, kjeften åpen, armene i W, vingene opp */
  const KEYS = Object.keys(BASE), flat = P => { const v = []; for (const k of KEYS) { const x = P[k]; if (Array.isArray(x)) v.push(...x); else v.push(x); } return v; }, B0 = flat(BASE);
  const LAGS = (() => { const L = { hipH: 0, lean: 0, sp: [0.06, 0.1], nk: 0.16, hd: 0.22, tail: 0.12, a: [0.12, 0.14, 0.2, 0.28], w: [0.16, 0.18, 0.26], jaw: 0.24, fw: 0 }; return flat(L); })();
  const PD = {}; for (const n in PO) { const full = Object.assign({}, BASE, PO[n]); PD[n] = flat(full).map((v, i) => v - B0[i]); }
  const unflat = v => { const P = {}; let i = 0; for (const k of KEYS) { if (Array.isArray(BASE[k])) { P[k] = v.slice(i, i + BASE[k].length); i += BASE[k].length; } else P[k] = v[i++]; } return P; };
  /* Tidslinja: o = { at: [x, z], psi, tracks: { holdning: nøkler }, gaze: [[tid, varighet, punkt eller null]], shake: nøkler }. pose(t) → holdningen til setBody. */
  const mkPerf = o => { const t0 = o.t0 || -1, TR = {}; for (const n in o.tracks) TR[n] = curve(o.tracks[n]); const SHK = curve(o.shake || [[0, 0]]), BLK = o.blink || [];
    const raw = t => { const v = B0.slice(); for (const n in TR) { const d = PD[n]; for (let i = 0; i < v.length; i++) if (d[i]) v[i] += d[i] * TR[n](t - LAGS[i]); } return v; };
    const SP = X.follow(raw, { f: 1.5, z: 0.72, t0 }), GZ = (o.gaze || []).slice().sort((a, b) => a[0] - b[0]), hx = o.at[0], hz = o.at[1], ps = o.psi || 0;
    const fwd = () => [hx + 60 * sin(ps), 6, hz + 60 * cos(ps)], gazePt = t => { let p = fwd(); for (const g of GZ) { if (t <= g[0]) break; p = mix3(p, g[2] || fwd(), sm5((t - g[0]) / g[1])); } return p; };
    const aimRaw = t => { const p = gazePt(t), dx = p[0] - hx, dy = p[1] - 9, dz = p[2] - hz; return [wrap(Math.atan2(dx, dz) - ps) / RAD, Math.atan2(dy, Math.hypot(dx, dz)) / RAD]; }, AIM = X.follow(aimRaw, { f: 0.9, z: 0.85, t0 });
    const breath = t => { const p = TAU * t / 4.2 - 1; return sin(p + 0.4 * sin(p)); };
    const pose = t => { const P = unflat(SP(t)), br = breath(t), a = AIM(t), sh = SHK(t), nz = (s, hz2) => X.noise(t, s, hz2);
      P.hip = [hx + P.fw * sin(ps), P.hipH * SC - 0.1 * br, hz + P.fw * cos(ps)]; P.psi = ps; P.lean += 0.8 * br; P.sp = [P.sp[0] - 1.6 * br, P.sp[1] - 2.2 * br]; P.nk += 1.4 * br; P.hd += 1.2 * br + 1.5 * sh * nz(3, 8);
      P.yaw = max(-60, min(60, a[0])); P.pit = a[1]; P.a = [P.a[0] - 2 * br, P.a[1] + 1.5 * br + 2 * sh * nz(5, 7), P.a[2], P.a[3]]; P.w = [P.w[0] + 2.4 * breath(t - 0.4), P.w[1], P.w[2]]; P.jaw += 1.5 * sh * nz(7, 11); P.tail += 0.8 * breath(t - 0.5);
      P.blink = BLK.some(b => t > b && t < b + 0.14) ? 1 : 0; P.shk = sh; return P; };
    return { pose, breath, gazePt }; };
  /* Setter kroppen. Føttene står plantet (IK): bredt, med tærne ut og knærne fram og ut. */
  const HF = 1.15 * SC;
  const setBody = (S, P) => { const G = S.G, T = S.T; G.begin(); G.place(P.hip, P.psi, P.lean, 0);
    G.rot('Hips', 'x', -4); G.rot('Tail', 'x', P.tail);
    G.rot('Spine1', 'x', P.sp[0]); G.rot('Spine2', 'y', 0.3 * P.yaw).rot('Spine2', 'x', P.sp[1]); G.rot('Neck', 'y', 0.3 * P.yaw).rot('Neck', 'x', P.nk - 0.3 * P.pit); G.rot('Head', 'y', 0.4 * P.yaw).rot('Head', 'x', P.hd - 0.7 * P.pit); G.rot('Jaw', 'x', P.jaw);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R';
      G.rot(s + 'Arm', 'z', sd * P.a[1]).rot(s + 'Arm', 'x', -P.a[0]); G.rot(s + 'ForeArm', 'y', -sd * P.a[2] * 0.5).rot(s + 'ForeArm', 'x', -P.a[2] * 0.75); G.rot(s + 'Hand', 'x', -12);
      for (const c of ['A', 'B', 'C']) { G.rot(s + 'UpperFinger' + c, 'x', -P.a[3]); G.rot(s + 'LowerFinger' + c, 'x', P.a[3] * 0.8); }
      G.rot(s + 'Feeler1', 'y', sd * P.w[1]).rot(s + 'Feeler1', 'z', sd * P.w[0]); G.rot(s + 'Feeler2', 'z', sd * P.w[0] * 0.5); G.rot(s + 'FeelerA', 'z', sd * P.w[2]); G.rot(s + 'FeelerC', 'z', -sd * P.w[2]); }
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, L = G.LEGS[i], yw = P.psi + sd * 0.34, cy = cos(yw), sy = sin(yw), fx = P.hip0[0] + sd * HF * cos(P.psi) + 0.5 * sin(P.psi), fz = P.hip0[1] - sd * HF * sin(P.psi) + 0.5 * cos(P.psi);
      const ball = G.toFig([fx, SOLE * SC, fz]), m = G.dirFig([-sy * 0.84, 0.54, -cy * 0.84]).normalize(), toe = G.dirFig([sy, 0, cy]).normalize(), pole = G.dirFig([sy * 0.9 + sd * cy * 0.45, 0.2, cy * 0.9 - sd * sy * 0.45]).normalize();
      G.leg(i, ball, m, toe, pole); }
    return G; };
  const mkFig = (K, T, S) => { const gl = K.model('zekrom'); if (!gl) throw new Error('zekrom.glb mangler i pakken'); const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f; S.G = mkBody(T, f); };
  const setZk = (S, pf, t, at) => { const W = dbg(), P = pf.pose(t); P.hip0 = at; if (W.ZKP) W.ZKP(P, t, BASE, PO); setBody(S, P); return P; };
  /* øynene som i spillet: røde, med et rolig lys */
  const eyes = (S, P, lum) => { S.f.eye(0, P.blink ? 0.5 : 0, min(1, 0.85 * (lum == null ? 1 : lum))); };

  /* ---------- BEVEGELSESPRØVEN ('c3:644m') ---------- */
  const LABF = `varying vec3 vW;
${CO}
void main(){ vec2 w = vW.xz, g = abs(fract(w / 2. + .5) - .5) * 2.; float dc = length(cameraPosition - vW), ln = 1. - smoothstep(0., .02 + dc * .0012, min(g.x, g.y)), ch = mod(floor(w.x / 2.) + floor(w.y / 2.), 2.);
  vec3 col = mix(vec3(.3, .32, .37), vec3(.35, .37, .43), ch) * (1. - .35 * ln); col = mix(col, vec3(.16, .17, .2), smoothstep(40., 130., dc)); gl_FragColor = vec4(col, 1.); }`;
  const MPERF = (() => { let p = null; return () => p || (p = mkPerf({ at: [0, 0], psi: 0.5, tracks: { sky: [[1.5, 0], [3.2, 1], [5, 1], [6.4, 0]], low: [[6.6, 0], [8, 1], [9.6, 1], [10.6, 0]], rear: [[10.8, 0], [12.4, 1], [13.6, 1], [14.0, 0, 'i']], squat: [[14.0, 0], [14.3, 1, 'o'], [16, 1], [17.3, 0]], wide: [[16.4, 0], [17.4, 1, 'o'], [18.6, 1], [19.4, 0]], roar: [[19.1, 0], [19.5, 1, 'o'], [21.6, 0.95, 'l'], [23, 0]] },
    gaze: [[6.6, 1.4, [14, 4, 16]], [10.4, 1, null]], shake: [[19.4, 0], [19.6, 1], [21.4, 0.8, 'l'], [22, 0]], blink: [4, 9, 16.8] })); })();
  const ENVM = { rim: '#ffffff', glow: '#000000', fog: '#1a1c22', glowH: 1, ink: '#101018' };
  G3D.def('c3:644m', { len: 24, hold: 0, R: 19.5, fig: 2, models: ['zekrom'], edge: null, env: ENVM,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; const g = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), K.shader(VSD, LABF, {})); g.frustumCulled = false; S.scene.add(g);
      const bk = new T.Mesh(new T.SphereGeometry(300, 16, 8), K.shader(VSD, `varying vec3 vW; void main(){ float h = normalize(vW).y; gl_FragColor = vec4(mix(vec3(.2, .21, .25), vec3(.08, .09, .11), smoothstep(0., .5, h)), 1.); }`, {}, { side: T.BackSide, depthWrite: false })); bk.frustumCulled = false; bk.renderOrder = -10; S.scene.add(bk); mkFig(K, T, S); return S; },
    act(S, t) { const P = setZk(S, MPERF(), t, [0, 0]), U = K.U(); U.uFog.value.set(300, 900, 0.2); U.uKey.value.set(0.45, 0.8, 0.4).normalize(); U.uRim.value.set(-0.3, 0.35, -1).normalize(); U.uShC.value.setRGB(0.42, 0.46, 0.56); U.uKeyC.value.setRGB(1.25, 1.25, 1.3); U.uRimK.value = 0.4; S.f.set('uMul', [1, 1, 1]); S.f.set('uKf', nrm([0.45, 0.8, 0.4])); S.f.set('uCrack', 0.6); S.f.set('uCrackC', '#7fd0ff'); eyes(S, P, 1); S.rw = c01((t - 19.5) / 0.12) * (1 - sm5((t - 21.7) / 0.5)); },
    shots: [[0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || [17, 4, 20, 0, 6, 0, 34]; K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; if (W.HOOK) W.HOOK(S, t); }]] });
  const SKIN = { bg: '#05070c', top: '#8fd8ff', bot: '#1a3a6a', cap: '#9fdcff', grad: ['#ffffff', '#a8e4ff', '#3aa0f0'], lv: '#d8f2ff', ink: [4, 8, 16] };
  X.reg('c3:644m', { spid: 644, skin: SKIN, cues: [[19.5, 'cry']], look(S, t, P) { P.bloom = 0; P.vig = 0; P.grain = 0; } });

  /* ================= FILMEN 'c3:644' «Han er uværet» ================= */
  /* TIDENE. SONG er tidene i introlåta «N's Dragon» (den samme som Reshirams), brukt til andre ting: smellet er utladningen opp i skyene (hos Reshiram nedslaget),
     10,40–12,90 er de tre lynene i muren (hos Reshiram øyet og turbinen), 17,90 er lettingen (Blue Flare), og løftet 23,22 er det store lynet (sprengningen). */
  const PRE = 3.0, s2t = s => PRE + s;
  const SONG = { HOLE: 3.45, BANG: 4.30, S1: 10.40, S2: 11.65, S3: 12.90, REAR: 14.15, GO: 17.90, QUIET: 21.0, STRIKE: 23.22, BURST: 26.93, ROAR: 29.77, NAME: 32.5, AUTO: 41.0 };
  const Q = {}; for (const k in SONG) Q[k] = s2t(SONG[k]); Q.LEN = Q.NAME + 1.8;
  const RT = 24, WH = 3.2, HOME = [0, 0], PSI = 0, CREST = [0, 11.4, 1.6], NM = 12;   /* tårntoppens radius · murens høyde · der han står · kursen · toppen av hodet (der lynet går ut) · tinder på muren */
  const MER = Array.from({ length: NM }, (_, i) => { const a = (i + 0.5) / NM * TAU; return [sin(a) * RT, cos(a) * RT, a]; }), HITS = [[2, Q.S1], [9, Q.S2], [6, Q.S3]];   /* tindene lynet slår ned i, og når */
  let HD = [0, 7.4, 4.2];   /* hodet, målt i hvert bilde (til nærbildet av øynene) */
  const FPERF = (() => { let p = null; return () => p || (p = mkPerf({ at: HOME, psi: PSI,
    tracks: { sky: [[2.6, 0], [5.6, 1], [Q.BANG + 1.2, 1], [Q.BANG + 3.2, 0]], low: [[Q.BANG + 2.6, 0], [Q.BANG + 4.6, 1], [Q.REAR - 0.4, 1], [Q.REAR + 0.8, 0]],
      rear: [[Q.REAR - 0.2, 0], [Q.REAR + 1.6, 1], [Q.GO + 0.3, 1], [Q.GO + 1, 0]], squat: [[Q.STRIKE - 1, 0], [Q.STRIKE - 0.5, 1], [Q.BURST - 0.35, 1], [Q.BURST + 0.2, 0, 'i']],
      wide: [[Q.BURST - 0.3, 0], [Q.BURST + 0.15, 1, 'o'], [Q.ROAR - 0.9, 0.7], [Q.ROAR - 0.1, 0]], roar: [[Q.ROAR - 0.5, 0], [Q.ROAR + 0.14, 1, 'o'], [Q.ROAR + 2.2, 0.95, 'l'], [Q.ROAR + 3.4, 0.35]] },
    gaze: [[Q.BANG + 2.8, 1.6, [6, 6.5, 14]], [Q.REAR - 0.2, 1, null], [Q.BURST + 0.2, 1, [7, 3, 12]], [Q.ROAR - 0.8, 0.6, null], [Q.ROAR + 2.6, 1, [11, 3, 17]]],
    shake: [[Q.ROAR, 0], [Q.ROAR + 0.16, 1], [Q.ROAR + 2, 0.8, 'l'], [Q.ROAR + 2.6, 0]], blink: [1.2, Q.BANG + 2.2, Q.S2 + 0.5, Q.BURST + 1.5, Q.ROAR + 3.2] })); })();

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const ringK = t => t < Q.HOLE ? sm5((t - 3.4) / 0.2) + sm5((t - 4.4) / 0.2) + sm5((t - 5.4) / 0.2) : t < Q.BANG ? 3 * (1 - sm5((t - Q.HOLE) / 0.25)) * 0.25 : 3;   /* generatoren: tre ringer, mørk i låtas hull */
  const upT = t => t - Q.GO, upY = t => { const a = upT(t); return a < 0 ? 0 : 6 + 4 * a + 70 * a * a; };   /* kula på vei opp */
  const away = t => t > Q.GO + 0.12 && t < Q.STRIKE;   /* han er borte i skyene */
  const fallY = t => { const u = c01((t - Q.STRIKE + 0.9) / 0.9); return 3 + 147 * Math.pow(1 - u, 1.3); };   /* runde 2, Fusion Bolt: kula på vei ned igjen, fra øyet i virvelen til tårnet */
  /* et lyn som blink: bare det første returslaget lyser bildet (ett blink), og kanalen står igjen som form i et halvt sekund */
  const flashK = (t, t0, d) => { const a = t - t0; return a < 0 ? 0 : Math.exp(-a / (d || 0.09)); }, chanK = (t, t0, d) => { const a = t - t0; return a < 0 || a > (d || 0.55) ? 0 : Math.pow(1 - a / (d || 0.55), 1.3); };

  /* ---------- Skyggerne ---------- */
  const RAMP = `vec3 ramp(float T){ vec3 c = mix(vec3(.25, .02, 0.), vec3(1., .42, 0.), smoothstep(.05, .4, T)); c = mix(c, vec3(1., .86, .5), smoothstep(.4, .75, T)); c = mix(c, vec3(1., .98, .92), smoothstep(.75, 1.05, T)); return mix(c, vec3(.58, .69, 1.), smoothstep(1.1, 1.6, T)); }
vec3 rampB(float T){ vec3 c = mix(vec3(0., .02, .14), vec3(.05, .3, 1.), smoothstep(.05, .4, T)); c = mix(c, vec3(.42, .78, 1.), smoothstep(.4, .75, T)); return mix(c, vec3(.94, .98, 1.), smoothstep(.75, 1.05, T)); }
`;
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
  if (kind < .5) { float T = (1.05 - k * 2.9) + (n2 - .5) * 1.7 + (n - .5) * .9 - r * .75, fire = smoothstep(0., .3, T);   /* runde 2: blå plasma som kjølner til røyk med glør i */
    float gl = max(0., .6 - k * 1.1 + (n2 - .5) * 1.3 - r * .35), low = 1. - smoothstep(-.7, .5, p.y);
    vec3 smk = vec3(.07, .08, .1) * (.4 + .9 * n) * (.45 + 1.3 * uPd) + uPl * (.55 * low + .1) * (.4 + n) + rampB(gl * .6) * .6 * smoothstep(0., .25, gl);
    col = mix(smk, rampB(clamp(T * .88, 0., 1.05)), fire); a = edge * (1. - smoothstep(.22, .62, k)); al = a * mix(.55 * (1. - .45 * r), .5, fire); }
  else if (kind < 1.5) { col = uPd * (.5 + .7 * n); a = edge * .42 * (1. - k) * smoothstep(0., .02, k); al = a; }
  else { col = vec3(.03, .028, .03) * (.6 + .8 * n) + uPl * .25 * (1. - smoothstep(-.8, .4, p.y)); a = edge * .6 * smoothstep(0., .12, k) * (1. - smoothstep(.55, 1., k)); al = a; }
  gl_FragColor = vec4(col * a, al) * (1. - fogK(vW) * .7); }`;
  const LG = `uniform vec3 uAmb, uFlC, uTuC; uniform vec4 uFl, uTu, uB2;
vec3 lit(vec3 p, vec3 n, vec3 alb){ vec3 c = uAmb * (.6 + .4 * n.y); vec3 d = uFl.xyz - p; c += uFlC * uFl.w * max(dot(n, normalize(d)) * .6 + .4, 0.) / (1. + dot(d, d) / 9000.);
  d = uTu.xyz - p; c += uTuC * uTu.w * max(dot(n, normalize(d)) * .7 + .3, 0.) / (1. + dot(d, d) / 60.); d = uB2.xyz - p; c += uFlC * uB2.w * max(dot(n, normalize(d)) * .7 + .3, 0.) / (1. + dot(d, d) / 160.); return alb * c; }
`;
  /* gulvet: gule fliser i ringer, rillene (en spiral og ringer) som strømmen løper i, og krateret */
  const FLF = `varying vec3 vW; uniform vec4 uPu, uCr;
${CO}
${LG}
void main(){ vec2 w = vW.xz; float r = length(w), a = atan(w.x, w.y); if (r > ${RT.toFixed(1)}) discard;
  float ring = floor(r / 2.2), seg = floor((a / 6.2832 + .5) * (6. + ring * 5.) + .5 * mod(ring, 2.)), gr = fbm(w * .8), fr = fract(r / 2.2), fa = fract((a / 6.2832 + .5) * (6. + ring * 5.) + .5 * mod(ring, 2.));
  float gap = smoothstep(0., .05, min(min(fr, 1. - fr), min(fa, 1. - fa) * (1. + ring * .6)));
  vec3 alb = vec3(.36, .3, .15) * (.7 + .3 * h21(vec2(ring, seg))) * (.7 + .5 * gr) * (.45 + .55 * gap);
  /* rillene: spiralen fra midten og tre ringer */
  float sp = abs(fract((a / 6.2832 + r * .085) * 3.) - .5) * 2., gl = (1. - smoothstep(.04, .1, sp * (.5 + r * .04))) * step(2.5, r) + (1. - smoothstep(.06, .16, abs(r - 8.))) + (1. - smoothstep(.06, .16, abs(r - 15.))) + (1. - smoothstep(.08, .2, abs(r - 22.3)));
  gl = min(gl, 1.); alb *= 1. - .5 * gl;
  /* krateret */
  vec3 v = voro(w * .45 + 5.); float e = v.y - v.x, ck = (1. - smoothstep(.015, .06, e)) * (1. - smoothstep(uCr.x * .5, uCr.x, r + 1.5 * (gr - .5))) * step(.01, uCr.x), sc = (1. - smoothstep(uCr.x * .25, uCr.x * .6, r)) * step(.01, uCr.x);
  alb = mix(alb, vec3(.02, .02, .025), sc * .85) * (1. - .7 * ck);
  vec3 col = lit(vW, vec3(0., 1., 0.), alb);
  /* strømmen i rillene: et lys som løper utover fra ham (uPu.x = fronten, uPu.y = styrken), og gløden som står (uPu.z) */
  float pu = exp(-pow((r - uPu.x) / 2.2, 2.)) * uPu.y + uPu.z * (.6 + .4 * sin(r * 1.3 - uTime * 3.));
  col += vec3(.35, .7, 1.25) * gl * pu + vec3(.5, .8, 1.3) * ck * uCr.y;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* muren og tindene (stein med relieff) */
  const STF = `varying vec3 vW, vN; uniform vec4 uHot[3];
${CO}
${LG}
void main(){ vec3 n = normalize(vN); vec2 q = vec2(atan(vW.x, vW.z) * ${RT.toFixed(1)}, vW.y); vec2 b = q / vec2(2.2, 1.1); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b);
  float mort = smoothstep(0., .06, min(min(f.x, 1. - f.x) * 2., min(f.y, 1. - f.y))), gr = fbm(q * .7), rel = smoothstep(.45, .55, fbm(q * vec2(.5, 1.4) + 3.)) * step(${WH.toFixed(1)}, vW.y);
  vec3 alb = vec3(.3, .27, .2) * (.75 + .25 * h21(floor(b))) * (.7 + .5 * gr) * (.5 + .5 * mort) * (1. - .3 * rel);
  vec3 col = lit(vW, n, alb);
  for (int i = 0; i < 3; i++) { float d = length(vW - uHot[i].xyz); col += vec3(.45, .8, 1.3) * uHot[i].w * exp(-d * d / 9.) * (.4 + .6 * (1. - mort) + rel); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* himmelen: tordenskyer som ruller, glimt inne i skyene, og virvelen over tårnet etter utladningen. Under horisonten: fjell og skog som bare synes i glimtene. */
  const SKF = `varying vec3 vW; uniform vec4 uSk, uGw; uniform vec3 uVo;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float up = d.y; vec2 q = d.xz / (abs(up) + .22);
  float ra = atan(q.x, q.y), rr = length(q); vec2 qs = vec2(rr * cos(ra + uVo.x * 1.6 / (1. + rr * 1.2)), rr * sin(ra + uVo.x * 1.6 / (1. + rr * 1.2))); q = mix(q, qs, uVo.y);
  float c1 = fbm(q * 1.3 + vec2(uTime * .03, uTime * .012)), c2 = fbm(q * 3.1 - vec2(uTime * .05, 0.) + c1), cl = c1 * .65 + c2 * .35;
  vec3 col = vec3(.022, .032, .06) + vec3(.075, .105, .18) * smoothstep(.25, .8, cl) + vec3(.035, .055, .1) * (1. - smoothstep(0., .4, up));
  /* glimtene inne i skyene: to som vandrer, og blinket fra et lyn (uSk.w) */
  col += vec3(.25, .45, .85) * (uGw.z * exp(-dot(q - uGw.xy, q - uGw.xy) * 2.2) + uGw.w * exp(-dot(q + uGw.yx, q + uGw.yx) * 3.)) * (.4 + cl);
  col += vec3(.5, .72, 1.1) * uSk.w * (.25 + .75 * cl) * exp(-length(q - uSk.xy) * .9);
  /* øyet i virvelen */
  { float eye = uVo.z * (exp(-rr * rr * 5.) + .35 * exp(-rr * rr * .8)); col += vec3(.3, .55, 1.) * (1. - exp(-eye * 2.)) / 2. * (.5 + cl); }
  if (up < .02) { float hz = fbm(vec2(ra * 6., 1.7)) * .09 + fbm(vec2(ra * 23., 4.)) * .025, m = smoothstep(-hz - .005, -hz + .005, up - .02 + .11);   /* fjellene langt under */
    vec3 gnd = vec3(.006, .008, .012) + vec3(.05, .09, .15) * uSk.w * (.5 + .5 * fbm(vec2(ra * 40., up * 60.))); col = mix(gnd, col, m); }
  gl_FragColor = vec4(col, 1.); }`;
  /* lynet: rette stykker med skarpe knekker, en tynn blåhvit kjerne og en smal glød. Lagt oppå som lys. */
  const BOV = `attribute vec2 aK; varying vec2 vK; void main(){ vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
  const BOF = `varying vec2 vK; void main(){ float x = abs(vK.x), core = 1. - smoothstep(.0, .22, x), halo = pow(max(1. - x, 0.), 2.4); vec3 col = vec3(.25, .5, 1.) * halo * .8 + vec3(.85, .93, 1.) * core * 1.4; gl_FragColor = vec4(col * vK.y, 0.); }`;
  /* runde 2, Fusion Bolt: kuppelen av plasma. Et halvkuleskall som lyser i kanten (der vi ser langs det), med årer av strøm som vandrer sakte. uDm: radius, styrke, kantens skarphet */
  const DMF = `varying vec3 vW, vN; uniform vec4 uDm;
${CO}
void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float fr = 1. - abs(dot(n, v)); vec2 q = vec2(atan(vW.x, vW.z) * 2.5, vW.y * 2.2 / max(uDm.x, 4.));
  float nz = fbm(q * 1.4 + vec2(uTime * .12, -uTime * .5)), vein = 1. - smoothstep(0., .07, abs(fbm(q * 2.1 + 7. + vec2(0., uTime * .22)) - .5));
  float T = pow(fr, uDm.z) * 1.35 + vein * .75 * (.25 + fr) + nz * .22, a = clamp(T, 0., 1.) * uDm.y * smoothstep(0., .4, vW.y) * smoothstep(3., 13., length(cameraPosition - vW));
  vec3 col = mix(vec3(.04, .16, .9), vec3(.32, .72, 1.), smoothstep(.2, .8, T)); col = mix(col, vec3(.93, .97, 1.), smoothstep(.95, 1.5, T)); gl_FragColor = vec4(col * a, a * .22); }`;
  const GLF = `varying vec2 vUv; uniform vec4 uGk;
${CO}
void main(){ vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), n = fbm(vec2(a * 2.5 + uTime * uGk.y, r * 3. - uTime * 2.));
  float core = 1. - smoothstep(0., .3, r), halo = pow(max(1. - r, 0.), 2.2), ray = pow(max(1. - r, 0.), 1.2) * smoothstep(.45, .8, n), T = core * 1.6 + halo * .8 + ray * uGk.z;
  vec3 col = mix(vec3(.12, .3, 1.), vec3(.5, .78, 1.), smoothstep(.3, .9, T)); col = mix(col, vec3(.94, .98, 1.), smoothstep(1.2, 1.9, T)); float al = clamp(T, 0., 1.) * uGk.x; gl_FragColor = vec4(col * al, al * .4); }`;

  /* ---------- Lynene: en liste for bildet, bygget som bånd mot kameraet (i kameraet, etter at det er satt) ---------- */
  const NSEG = 1000;
  const path = (a, b, n, jag, sd) => { const P = [a]; for (let i = 1; i < n; i++) { const k = i / n, w = jag * sin(PI * k) * 1.2 + jag * 0.25; P.push([mix(a[0], b[0], k) + (rnd(i, sd) - 0.5) * w, mix(a[1], b[1], k) + (rnd(i, sd + 1) - 0.5) * w, mix(a[2], b[2], k) + (rnd(i, sd + 2) - 0.5) * w]); } P.push(b); return P; };
  const bolt = (L, a, b, o) => { const n = o.n || 14, sd = o.sd || 1, P = path(a, b, n, o.jag == null ? len([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) * 0.09 : o.jag, sd); L.push({ P, w: o.w || 0.5, k: o.k });
    for (let j = 0; j < (o.br || 0); j++) { const i = 2 + floor(rnd(j, sd + 7) * (n - 4)), p = P[i], dl = len([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) * (0.18 + 0.22 * rnd(j, sd + 9)), an = rnd(j, sd + 11) * TAU, q = [p[0] + cos(an) * dl * 0.8, p[1] + (b[1] - a[1]) / (n) * 4 * (0.3 + rnd(j, sd + 13)), p[2] + sin(an) * dl * 0.8]; L.push({ P: path(p, q, 6, dl * 0.16, sd + 20 + j), w: (o.w || 0.5) * 0.5, k: o.k * 0.55 }); } };
  const bolts = (S, t) => { const L = [], f = floor(t * 4), b = t - Q.BANG, hd = S.crest || CREST;
    /* utladningen på smellet: fra hodet og opp i skyene */
    { const k = chanK(t, Q.BANG, 0.7); if (k > 0) bolt(L, hd, [hd[0] + 3, 150, hd[2] - 6], { n: 22, sd: 31 + floor(b / 0.3), br: floor(b / 0.3) ? 0 : 5, w: 1.3, k: 1.3 * k }); }
    /* de tre lynene i muren */
    HITS.forEach(([m, t0], j) => { const k = chanK(t, t0, 0.6), a = t - t0; if (k > 0) bolt(L, [MER[m][0] * 1.6, 150, MER[m][1] * 1.6], [MER[m][0], WH + 3.2, MER[m][1]], { n: 20, sd: 50 + 9 * j + floor(a / 0.3), br: floor(a / 0.3) ? 0 : 4, w: 1.0, k: 1.2 * k }); });
    /* buene langs muren mellom tindene som er truffet, og inn mot ham i oppspillet */
    for (let j = 0; j < 3; j++) { const [m, t0] = HITS[j]; if (t > t0 + 0.3 && t < Q.GO + 0.2) { const m2 = HITS[(j + 1) % 3][0], on = (t > HITS[(j + 1) % 3][1] ? 1 : 0) * (0.5 + 0.5 * rnd(f, 70 + j)); if (on > 0.1) { const a1 = MER[m][2], a2 = a1 + wrap(MER[m2][2] - a1), P = []; for (let i = 0; i <= 16; i++) { const an = mix(a1, a2, i / 16), jj = i && i < 16 ? 1 : 0; P.push([sin(an) * RT + jj * (rnd(i, 80 + 5 * j + f) - 0.5) * 1.6, WH + 2.6 + jj * (rnd(i, 81 + 5 * j + f) - 0.2) * 2.4, cos(an) * RT + jj * (rnd(i, 82 + 5 * j + f) - 0.5) * 1.6]); } L.push({ P, w: 0.22, k: 0.45 * on }); } }
      if (t > Q.REAR + 0.5 && t < Q.GO + 0.1 && rnd(f, 90 + j) > 0.5) bolt(L, [MER[m][0], WH + 2.6, MER[m][1]], S.tur || [0, 3, -4], { n: 16, sd: 100 + 5 * j + f, jag: 2.2, w: 0.26, k: 0.7 * sm5((t - Q.REAR - 0.5) / 1.5) }); }
    /* småbuer over ryggen når generatoren lader */
    if (t < Q.GO && !away(t)) for (let j = 0; j < 2; j++) if (rnd(f, 110 + j) > 0.72 - 0.08 * ringK(t)) { const p = S.tur || [0, 3, -4]; bolt(L, p, [p[0] + (rnd(f, 112 + j) - 0.5) * 5, p[1] + 2 + 3 * rnd(f, 114 + j), p[2] + (rnd(f, 116 + j)) * 4], { n: 6, sd: 120 + f + j, jag: 0.9, w: 0.14, k: 0.5 }); }
    /* halen av lyn under kula på vei opp */
    { const a = upT(t); if (a > 0 && a < 1.6) bolt(L, [0, 0.2, 0], [0, upY(t), 0], { n: 16, sd: 140 + floor(t * 3), jag: 1.6 + 2 * a, w: 0.7, k: 1.0 * (1 - a / 1.6), br: 2 }); }
    /* det store lynet: søylen som står, med grener, og så kuppelen av lyn over krateret */
    { const a = t - Q.STRIKE, k = chanK(t, Q.STRIKE, 0.9); if (k > 0) { bolt(L, [1, 150, -3], [0, 0.3, 0], { n: 24, sd: 160 + floor(a / 0.45), br: floor(a / 0.45) ? 2 : 7, w: 2.2, k: 1.4 * k }); }
      if (a > 0.1 && t < Q.BURST + 0.25) { const fd = t < Q.BURST ? 1 : 1 - (t - Q.BURST) / 0.25, R0 = 10.5 + (t > Q.BURST ? 60 * (t - Q.BURST) : 0); for (let j = 0; j < 7; j++) { const an = j / 7 * PI + rnd(floor(t * 2.5), 170 + j) * 0.5, c = cos(an), s = sin(an), sd = 180 + 7 * j + floor(t * 2.5 + j * 0.37), top = [(rnd(sd, 1) - 0.5) * 3, 9.4 + rnd(sd, 2) * 1.2, (rnd(sd, 3) - 0.5) * 3];
          bolt(L, [c * R0, 0.2, s * R0], top, { n: 9, sd, jag: 1.6, w: 0.24, k: 0.46 * fd }); bolt(L, top, [-c * R0, 0.2, -s * R0], { n: 9, sd: sd + 3, jag: 1.6, w: 0.24, k: 0.46 * fd }); } } }
    /* runde 2, Fusion Bolt: kula kommer ned med en hale av lyn. I nedslaget løper lynet utover gulvet til hver tind og opp i den, og fra tindene står en krone av lyn opp i skyene */
    { const u = (t - Q.STRIKE + 0.9) / 0.9; if (u > 0 && u < 1) bolt(L, [0.5, 150, -1.5], [0, fallY(t), 0], { n: 18, sd: 220 + floor(t * 2.5), jag: 2.0, w: 1.9, k: 1.25 * min(1, u * 3), br: 2 }); }
    { const a = t - Q.STRIKE, k = chanK(t, Q.STRIKE, 1.0), k2 = chanK(t, Q.STRIKE, 2.0); if (a > 0 && (k > 0 || k2 > 0)) for (let j = 0; j < NM; j++) { const m = MER[j], sd = 230 + 11 * j + floor(a / 0.4 + j * 0.29);
        if (k > 0) { bolt(L, [0, 0.35, 0], [m[0] * 0.93, 0.35, m[1] * 0.93], { n: 9, sd, jag: 2.0, w: 0.3, k: 0.75 * k }); L.push({ P: [[m[0] * 0.93, 0.35, m[1] * 0.93], [m[0] * 0.96, WH * 0.6 + (rnd(sd, 5) - 0.5), m[1] * 0.96], [m[0], WH + 3.4, m[1]]], w: 0.3, k: 0.75 * k }); }
        if (k2 > 0) bolt(L, [m[0], WH + 3.4, m[1]], [m[0] * 1.7 + (rnd(sd, 6) - 0.5) * 20, 150, m[1] * 1.7 + (rnd(sd, 7) - 0.5) * 20], { n: 12, sd: sd + 3, w: 0.55, k: 0.95 * k2, br: 1 }); } }
    /* kronen i brølet: fra generatoren opp i virvelen (bare formen skifter) */
    { const a = t - Q.ROAR; if (a > 0 && a < 2.6) for (let j = 0; j < 3; j++) bolt(L, S.tur || [0, 3, -4], [(j - 1) * 30 + (rnd(f, 200 + j) - 0.5) * 8, 150, -20 + (rnd(f, 203 + j) - 0.5) * 16], { n: 18, sd: 210 + 9 * j + floor(t * 2.5 + j * 0.4), w: 0.6, k: 0.5 * (1 - sm5((a - 1.8) / 0.8)), br: 1 }); }
    /* skriv båndene */
    const g = S.bg, P = g.attributes.position.array, A = g.attributes.aK.array, cp = K.camPos(); let n = 0;
    for (const q of L) { const pts = q.P; for (let i = 0; i < pts.length - 1 && n < NSEG; i++) { const a = pts[i], c = pts[i + 1], ax = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], vd = [cp.x - a[0], cp.y - a[1], cp.z - a[2]], dv = len(vd);
        let sx = ax[1] * vd[2] - ax[2] * vd[1], sy = ax[2] * vd[0] - ax[0] * vd[2], sz = ax[0] * vd[1] - ax[1] * vd[0]; const sl = Math.hypot(sx, sy, sz) || 1, w = q.w * 1.5 * (1 + dv * 0.014); sx *= w / sl; sy *= w / sl; sz *= w / sl;
        const o = n * 12; P[o] = a[0] - sx; P[o + 1] = a[1] - sy; P[o + 2] = a[2] - sz; P[o + 3] = a[0] + sx; P[o + 4] = a[1] + sy; P[o + 5] = a[2] + sz; P[o + 6] = c[0] - sx; P[o + 7] = c[1] - sy; P[o + 8] = c[2] - sz; P[o + 9] = c[0] + sx; P[o + 10] = c[1] + sy; P[o + 11] = c[2] + sz;
        const o2 = n * 8; A[o2] = -1; A[o2 + 1] = q.k; A[o2 + 2] = 1; A[o2 + 3] = q.k; A[o2 + 4] = -1; A[o2 + 5] = q.k; A[o2 + 6] = 1; A[o2 + 7] = q.k; n++; } }
    g.attributes.position.needsUpdate = true; g.attributes.aK.needsUpdate = true; g.setDrawRange(0, n * 6); S.bm.visible = n > 0; };

  /* ---------- Stedet bygges ---------- */
  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
    const LU = S.LU = { uAmb: K.uv(V3(0.05, 0.06, 0.1)), uFl: K.uv(V4(0, 80, 0, 0)), uFlC: K.uv(V3(0.7, 0.85, 1.25)), uTu: K.uv(V4(0, 3, -4, 0)), uTuC: K.uv(V3(0.3, 0.6, 1.2)), uB2: K.uv(V4(0, 5, 0, 0)) }, un = o => Object.assign(o, LU);
    S.GU = un({ uPu: K.uv(V4(0, 0, 0, 0)), uCr: K.uv(V4(0, 0, 0, 0)) }); add(new T.Mesh(new T.PlaneGeometry(2 * RT + 2, 2 * RT + 2).rotateX(-PI / 2), K.shader(VSD, FLF, S.GU)));
    S.SU = un({ uHot: { value: [V4(0, 0, 0, 0), V4(0, 0, 0, 0), V4(0, 0, 0, 0)] } }); const ST = K.shader(VSD, STF, S.SU, { side: T.DoubleSide });
    add(new T.Mesh(new T.CylinderGeometry(RT + 0.9, RT + 0.9, WH, 64, 1, true).translate(0, WH / 2, 0), ST)); add(new T.Mesh(new T.CylinderGeometry(RT + 1.6, RT + 2.4, 60, 64, 1, true).translate(0, -30 + WH, 0), ST)); add(new T.Mesh(new T.RingGeometry(RT - 0.2, RT + 1.6, 64, 1).rotateX(-PI / 2).translate(0, WH, 0), ST));
    for (const m of MER) { const b = new T.Mesh(new T.BoxGeometry(3.4, 3.4, 2.4), ST); b.position.set(m[0] * 1.03, WH + 1.7, m[1] * 1.03); b.rotation.y = m[2]; add(b); const h = new T.Mesh(new T.BoxGeometry(2.0, 1.6, 3.4), ST); h.position.set(m[0] * 0.99, WH + 3.6, m[1] * 0.99); h.rotation.y = m[2]; h.rotation.x = 0.0; add(h); }
    S.SK = { uSk: K.uv(V4(0, 0, 0, 0)), uGw: K.uv(V4(0.6, 0.3, 0, 0)), uVo: K.uv(V3(0, 0, 0)) }; S.sky = add(new T.Mesh(new T.SphereGeometry(420, 32, 16), K.shader(VSD, SKF, S.SK, { side: T.BackSide, depthWrite: false })), -10);
    /* lynene */
    { const g = S.bg = new T.BufferGeometry(), I = []; for (let i = 0; i < NSEG; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NSEG * 12), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(NSEG * 8), 2)); g.setIndex(I);
      S.bm = add(new T.Mesh(g, K.shader(BOV, BOF, {}, Object.assign(K.blend.add(), { side: T.DoubleSide }))), 9); }
    const glow = () => { const U2 = { uGk: K.uv(V4(0, 1.2, 0.9, 0)) }, m = add(new T.Mesh(new T.PlaneGeometry(2, 2), K.shader(VSD, GLF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 8); m.visible = false; m.U = U2; return m; };
    S.ball = glow(); S.hitg = glow();
    { const dome = () => { const U2 = { uDm: K.uv(V4(1, 0, 2.2, 0)) }, m = add(new T.Mesh(new T.SphereGeometry(1, 40, 14, 0, TAU, 0, PI / 2), K.shader(VSD, DMF, U2, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: false }))), 6); m.visible = false; m.U = U2; return m; }; S.dm1 = dome(); S.dm2 = dome(); }   /* trykkskallet og kuppelen som står */
    /* gnistene: der lynene slår ned i muren, og ringen i det store nedslaget */
    S.spk = HITS.map(([m, t0], j) => add(K.pts(90, i => { const a = rnd(i, 300 + j) * TAU, e = rnd(i, 301 + j) * 1.4; return { p: [MER[m][0], WH + 3.4, MER[m][1]], v: [cos(a) * cos(e) * (5 + 9 * rnd(i, 302)), sin(e) * (6 + 9 * rnd(i, 303)), sin(a) * cos(e) * (5 + 9 * rnd(i, 302))], b: rnd(i, 304) * 0.25, l: 0.7 + 1.1 * rnd(i, 305), z: 0.5 + rnd(i, 306) }; }, { t0, add: 1, px: 70, g: 13, near: 5, c: ['#f2f8ff', '#8fc8ff', '#2a5ad8'], a: 1 })));
    S.spk2 = add(K.pts(380, i => { const a = rnd(i, 310) * TAU, e = rnd(i, 311) * 1.2, sp = 10 + 26 * rnd(i, 312); return { p: [cos(a) * 2, 0.4, sin(a) * 2], v: [cos(a) * cos(e) * sp, sin(e) * sp * 0.8, sin(a) * cos(e) * sp], b: rnd(i, 313) * 0.3, l: 0.9 + 1.4 * rnd(i, 314), z: 0.5 + rnd(i, 315) }; }, { t0: Q.STRIKE, add: 1, px: 70, g: 12, near: 5, c: ['#f2f8ff', '#8fc8ff', '#2a5ad8'], a: 1 }));
    /* runde 2: gnistene som blir hengende over krateret og stiger sakte, og gnistene i lettingen */
    S.spk3 = add(K.pts(260, i => { const a = rnd(i, 391) * TAU, r = 11 * Math.sqrt(rnd(i, 392)); return { p: [cos(a) * r, 0.3 + 2 * rnd(i, 393), sin(a) * r], v: [(rnd(i, 394) - 0.5) * 1.5, 1.2 + 3.2 * rnd(i, 395), (rnd(i, 396) - 0.5) * 1.5], b: 0.2 + 2.6 * rnd(i, 397), l: 1.6 + 2.2 * rnd(i, 398), z: 0.5 + 0.9 * rnd(i, 399) }; }, { t0: Q.STRIKE + 0.1, add: 1, px: 64, g: -0.6, sway: 0.5, near: 4, c: ['#f2f8ff', '#8fc8ff', '#2a5ad8'], a: 1 }));
    S.spkG = add(K.pts(140, i => { const a = rnd(i, 401) * TAU, sp = 8 + 12 * rnd(i, 402); return { p: [cos(a) * 1.5, 0.5, sin(a) * 1.5], v: [cos(a) * sp, 3 + 9 * rnd(i, 403), sin(a) * sp], b: rnd(i, 404) * 0.12, l: 0.6 + 0.8 * rnd(i, 405), z: 0.5 + rnd(i, 406) }; }, { t0: Q.GO, add: 1, px: 70, g: 12, near: 5, c: ['#f2f8ff', '#8fc8ff', '#2a5ad8'], a: 1 }));
    /* skyene: støvet i det store nedslaget, og støvet som blåses ut når kuppelen sprenges */
    { const L = [], put = (p, t0, v, sz, sd, grow, life, kind) => L.push([p[0], p[1], p[2], t0, v[0], v[1], v[2], sz, sd, grow, life, kind]);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + rnd(i, 320), sp = 9 + 9 * rnd(i, 321); put([cos(a) * 3, 0.8, sin(a) * 3], Q.STRIKE + 0.03 * rnd(i, 322), [cos(a) * sp, 1.5 + 2 * rnd(i, 323), sin(a) * sp], 2.2 + 1.6 * rnd(i, 324), rnd(i, 325), 0.8, 3 + 2.4 * rnd(i, 326), 1); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + rnd(i, 330), sp = 14 + 8 * rnd(i, 331); put([cos(a) * 7, 0.7, sin(a) * 7], Q.BURST + 0.02 * rnd(i, 332), [cos(a) * sp, 1, sin(a) * sp], 2 + 1.2 * rnd(i, 333), rnd(i, 334), 0.7, 2.4 + 1.6 * rnd(i, 335), 1); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put([cos(a) * 2, 0.6, sin(a) * 2], Q.GO + 0.02 * i, [cos(a) * 9, 1.2, sin(a) * 9], 1.8, rnd(i, 340), 0.8, 2.6, 1); }
      /* runde 2, Fusion Bolt: den blå eksplosjonen. Plasmakuler som ruller ut over hele tårntoppen, en søyle som stiger, og et lite utbrudd når han letter */
      for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + rnd(i, 361), sp = 16 + 18 * rnd(i, 362); put([cos(a) * 2, 1.4 + 2 * rnd(i, 363), sin(a) * 2], Q.STRIKE + 0.04 * rnd(i, 364), [cos(a) * sp, 4 + 8 * rnd(i, 365), sin(a) * sp], 3.4 + 2.6 * rnd(i, 366), rnd(i, 367), 1.25, 2.6 + 1.6 * rnd(i, 368), 0); }
      for (let i = 0; i < 9; i++) { const a = rnd(i, 371) * TAU; put([cos(a) * 1.5, 2 + i * 0.4, sin(a) * 1.5], Q.STRIKE + 0.03 * i, [cos(a) * 3, 20 + 22 * rnd(i, 372), sin(a) * 3], 4.6 + 2.6 * rnd(i, 373), rnd(i, 374), 1.2, 3 + 1.5 * rnd(i, 375), 0); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put([cos(a) * 2, 0.8, sin(a) * 2], Q.GO + 0.02 * i, [cos(a) * 13, 3, sin(a) * 13], 2.4, rnd(i, 381), 1, 1.6, 0); }
      const g = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(2, 2); g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv); g.setIndex(pg.index); const A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), Cc = new Float32Array(L.length * 4);
      L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set(q.slice(4, 8), i * 4); Cc.set(q.slice(8, 12), i * 4); }); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(Cc, 4)); g.instanceCount = L.length;
      S.PU = { uPd: K.uv(V3(0.1, 0.12, 0.17)), uPl: K.uv(V3(0, 0, 0)) }; S.puffs = add(new T.Mesh(g, K.shader(PFV, PFF, S.PU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 7); }
    /* flisene som løftes i det store nedslaget (piksler som figuren) */
    S.blk = K.shards(90, i => { const a = rnd(i, 350) * TAU, r = 3 + 7 * rnd(i, 351), sp = (8 + 15 * rnd(i, 352)) * (cos(a - 2.24) > 0.8 ? 0.35 : 1); return { p: [cos(a) * r, 0.3, sin(a) * r], v: [cos(a) * sp, 9 + 16 * rnd(i, 353), sin(a) * sp], r: [rnd(i, 354) * 4 - 2, rnd(i, 355) * 4 - 2, rnd(i, 356) * 4 - 2], s: rnd(i, 357), b: 0.05 * rnd(i, 358), l: 4, z: 0.35 + 1.15 * rnd(i, 359) * rnd(i, 360) }; }, { c: '#a9c9ee', grey: 0.3, em: 0.75, seed: 5 }); add(S.blk);
    return S; };

  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, b = t - Q.BANG, st = t - Q.STRIKE, bu = t - Q.BURST, ro = t - Q.ROAR, tur = S.tur || [0, 3, -4], gone = !ar && away(t);
    U.uFog.value.set(60, 320, 0.85); U.uFogC.value.setRGB(0.012, 0.016, 0.028);
    /* lynene som blink: ett per lyn (det første returslaget), og mellom dem er det bare skyene og generatoren som lyser */
    let fl = 0, fp = [0, 90, 0]; const one = (t0, p, k, d) => { const v = k * flashK(t, t0, d); if (v > fl) { fl = v; fp = p; } };
    if (!ar) { one(Q.BANG, [2, 70, -3], 1.5, 0.11); HITS.forEach(([m, t0]) => one(t0, [MER[m][0], 30, MER[m][1]], 1.0, 0.09)); one(Q.STRIKE, [0.5, 40, -1.5], 1.9, 0.42); one(Q.BURST, [0, 8, 0], 0.7, 0.1); }
    const dk = t < Q.BANG ? sm5((t - Q.HOLE) / 0.3) : 0, vx = ar ? 1 : sm5(b / 2.5), rg = ringK(t) / 3;
    LU.uAmb.value.set(0.11, 0.135, 0.22).multiplyScalar((1 - 0.6 * dk) * (0.55 + 0.45 * vx) * (ar ? 1.25 : 1)); LU.uFl.value.set(fp[0], fp[1], fp[2], 2.6 * fl);
    const tk = ar ? 0.9 : gone ? 0 : t < Q.BANG ? 0.55 * rg * (0.75 + 0.25 * sin(t * 5.2)) : 0.75 + 0.25 * sin(t * 6) + (st > 0 ? 0.9 * Math.exp(-st / 2) : 0); LU.uTu.value.set(tur[0], tur[1], tur[2], 1.4 * tk); S.tk = tk;
    { const a = upT(t), up = a > 0 && a < 3 ? 1 : 0, fu = (t - Q.STRIKE + 0.9) / 0.9, fall = !ar && fu > 0 && fu < 1, dome = st > 0.1 && bu < 0.25 ? (bu < 0 ? 1 : 1 - bu / 0.25) : 0, ex = ar || st < 0 ? 0 : 4.2 * Math.exp(-st / 0.9) * (1 - Math.exp(-(st + 0.02) / 0.05));   /* ex: lyset fra den blå eksplosjonen (anslag på tre bilder, så det ikke blir et blink) */
      LU.uB2.value.set(0, fall ? fallY(t) : up ? upY(t) : 7, 0, fall ? 2.6 * fu : up ? 3.5 * Math.exp(-a / 0.8) : 1.5 * dome + ex + (ar ? 0 : 1.2 * (1 - sm5((ro - 1.8) / 0.8)) * (ro > 0 ? 1 : 0))); S.ex = ex; }
    /* runde 2, Fusion Bolt: trykkskallet som går ut over muren, og kuppelen av plasma som står over krateret til han sprenger den */
    { const e1 = st > 0 && st < 0.5 ? st / 0.5 : -1; S.dm1.visible = !ar && e1 >= 0; if (S.dm1.visible) { const r = 3 + 15 * (1 - Math.pow(1 - e1, 2.2)); S.dm1.scale.set(r, r * 0.8, r); S.dm1.U.uDm.value.set(r, 0.6 * (1 - e1) * (1 - e1), 1.2, 0); }
      const on = !ar && st > 0.05 && bu < 0.32; S.dm2.visible = on; if (on) { const r = bu < 0 ? 10.8 * (1 - Math.exp(-st / 0.1)) : 10.8 + 110 * bu, a2 = bu < 0 ? 0.62 + 0.06 * sin(t * 2.6) : 0.62 * (1 - bu / 0.32); S.dm2.scale.set(r, r * 0.92, r); S.dm2.U.uDm.value.set(r, a2, 2.4, 1); } }
    /* gulvet: strømmen i rillene. Hver ring i generatoren sender et lys utover; etter smellet står gløden */
    { let fr = -9, k = 0; for (const [t0, kk, sp] of [[3.4, 1, 16], [4.4, 1, 16], [5.4, 1, 16], [Q.S1, 1, 16], [Q.S2, 1, 16], [Q.S3, 1, 16], [Q.GO, 1.6, 22], [Q.QUIET + 0.15, 1, 16], [Q.QUIET + 0.95, 1, 16], [Q.QUIET + 1.7, 1, 16], [Q.STRIKE, 3.2, 30], [Q.BURST, 2.2, 16]]) { const a = t - t0; if (a > 0 && a < 2) { fr = 2 + sp * a; k = max(k, (1 - a / 2) * kk); } }
      S.GU.uPu.value.set(fr, k, ar ? 0.3 : t < Q.BANG ? 0.1 * rg * (1 - dk) : gone ? 0.3 : 0.22 + 0.4 * sm5((t - Q.REAR) / 3) * (t < Q.GO ? 1 : 0) + (st > 0 ? 0.5 * Math.exp(-st / 3) : 0), 0);
      S.GU.uCr.value.set(ar ? 9 : st < 0 ? 0 : 2 + 10.5 * (1 - Math.exp(-st / 0.12)), ar ? 0.25 : st < 0 ? 0 : 0.4 + 2.4 * Math.exp(-st / 2.2), 0, 0); }
    HITS.forEach(([m, t0], j) => { const a = t - t0; S.SU.uHot.value[j].set(MER[m][0], WH + 2.6, MER[m][1], ar ? 0.35 : a < 0 ? 0 : 0.35 + 1.8 * Math.exp(-a / 1.6)); });
    /* himmelen: glimtene inne i skyene, blinket, og virvelen som starter på smellet */
    S.SK.uSk.value.set(fp[0] / 160, fp[2] / 160, 0, fl * 1.6); { const gq = gone ? 2.2 : 1; S.SK.uGw.value.set(0.9 * sin(t * 0.21), 0.7 * cos(t * 0.17), gq * (0.3 + 0.3 * max(0, X.noise(t, 3, 1.3))), gq * (0.25 + 0.3 * max(0, X.noise(t, 7, 0.9)))); }
    S.SK.uVo.value.set(ar ? t * 0.25 : max(0, b) * 0.32, vx, ar ? 0.5 : gone ? 0.5 + 0.9 * sm5((t - Q.GO - 0.9) / 1.2) * (0.7 + 0.3 * sin(t * 4)) + 1.2 * sm5((t - Q.STRIKE + 0.9) / 0.9) : 0.35 * vx + (st > 0 ? 1.5 * Math.exp(-st / 1.3) : 0));
    /* kula som pakker ham inn og går opp, og gløden der lynene slår ned */
    { const a = upT(t), fu = (t - Q.STRIKE + 0.9) / 0.9, fall = !ar && fu > 0 && fu < 1, wrapK = fall ? min(1, fu * 4) : t > Q.GO - 0.45 && a < 2.4 ? (a < 0 ? sm5((t - Q.GO + 0.45) / 0.4) : 1 - sm5((a - 1.4) / 1)) : 0; S.ball.visible = !ar && wrapK > 0.01; S.ball.position.set(0, fall ? fallY(t) : a < 0 ? 6.5 : upY(t), 0); S.ball.scale.setScalar(fall ? 8 + 5 * fu : a < 0 ? 4 + 3.5 * wrapK : 7.5 + 1.2 * a); K.face(S.ball); S.ball.U.uGk.value.set(wrapK, 2.2, fall ? 1.5 : 1.1, 0);
      let hk = 0, hp = [0, 1, 0], hs = 5; HITS.forEach(([m, t0]) => { const v = flashK(t, t0, 0.25); if (v > hk) { hk = v; hp = [MER[m][0], WH + 3.2, MER[m][1]]; hs = 6; } }); { const v = flashK(t, Q.STRIKE, 0.6); if (v > hk) { hk = v; hp = [0, 2.5, 0]; hs = 16; } }
      S.hitg.visible = !ar && hk > 0.02; S.hitg.position.set(hp[0], hp[1], hp[2]); S.hitg.scale.setScalar(hs); K.face(S.hitg); S.hitg.U.uGk.value.set(hk, 3, 1.3, 0); }
    S.spk.forEach(m => { m.visible = !ar; }); S.spk2.visible = S.spk3.visible = S.spkG.visible = !ar; S.puffs.visible = !ar; S.PU.uPd.value.set(0.1, 0.12, 0.17).multiplyScalar(1 + 3 * fl + (st > 0 ? 1.5 * Math.exp(-st / 1.5) : 0)); S.PU.uPl.value.set(0.22, 0.5, 1.05).multiplyScalar(ar ? 0 : st < 0 ? 0.7 : 0.3 + 1.1 * Math.exp(-st / 1.4)); S.blk.at(ar ? -99 : t, Q.STRIKE, { g: 13, floor: 0.15 });
    S.fl = fl; S.gone = gone; S.vx = vx; };

  /* ---------- Kameraene: lavt, der et menneske kunne stått ved muren. De store slagene står kameraet på stativ.
     Hvert bilde: shot(start, rigg, kamera, merke). CUT, SRC og RIG leses av lista. ---------- */
  const SH = [], shot = (t0, rig, f, tag) => SH.push({ t0, rig, f, tag });
  /* bak ham: den svarte ryggen og generatoren som tennes ring for ring. Kameraet går sakte inn */
  shot(0, 'kran', t => { const k = io(c01(t / 6.4)); return [mix(-13.5, -11.5, k), 1.8, mix(-19, -16.5, k), 0.5, mix(6.2, 6.8, k), 0, 46]; });
  /* utladningen: fra muren, hele tårntoppen og himmelen over. På stativ */
  shot(Q.HOLE, 'stativ', t => [-13, 1.8, -10, 0, 13, 0, 62]);
  /* foran ham: han senker hodet mot oss */
  shot(Q.BANG + 2.3, 'kran', t => { const k = io(c01((t - Q.BANG - 2.3) / 2.2)); return [mix(10, 9, k), 1.8, mix(16, 14.5, k), 0, mix(7.6, 7.2, k), 1, 44]; });
  /* øynene */
  shot(Q.BANG + 4.5, 'stativ', t => { const k = io(c01((t - Q.BANG - 4.5) / 1.9)); return [HD[0] + 4.2, HD[1] + 0.2, HD[2] + mix(10.5, 9.8, k), HD[0], HD[1] + 0.1, HD[2], mix(15, 13.5, k)]; });
  /* de tre lynene i muren rundt ham */
  shot(Q.S1 - 0.25, 'kran', t => { const k = io(c01((t - Q.S1 + 0.25) / 4)); return [mix(15.5, 14.5, k), 2.2, mix(17, 16, k), -1, 8.5, -3, 56]; });
  /* oppspillet: lavt forfra, buene fra muren inn i ham */
  shot(Q.REAR - 0.1, 'kran', t => { const k = io(c01((t - Q.REAR + 0.1) / 3.8)); return [mix(7.5, 6.5, k), 1.3, mix(14.5, 13, k), 0, mix(7.8, 8.6, k), 0, 52]; });
  /* lettingen: kameraet følger kula opp */
  shot(Q.GO - 0.15, 'kran', t => { const y = min(46, upY(t)); return [-17, 1.6, 14, 0, max(7, 5 + y * 0.8), 0, 56]; });
  /* tårnet står tomt: det svidde gulvet der han sto, gløden som samler seg i skyene, så opp mot øyet i virvelen der kula kommer ut, og kameraet følger den ned til tårnet */
  shot(Q.QUIET, 'kran', t => { const k = io(c01((t - Q.QUIET) / 1.4)), k2 = io(c01((t - Q.STRIKE + 1.2) / 0.55)); return [12, 2, -16, 0, min(mix(mix(3, 13, k), 46, k2), fallY(t) * 0.85 + 4), 0, mix(54, 62, k2)]; });
  /* Fusion Bolt: klippet ligger på selve nedslaget. På stativ, og den blå eksplosjonen går fra kant til kant */
  shot(Q.STRIKE - 0.02, 'stativ', t => [-13.5, 2.1, 17, 0, 12, 0, 62]);
  /* hele tårntoppen utenfra og ovenfra: kuppelen av plasma, lynet som løper ut til tindene, og kronen av lyn som står fra tindene opp i skyene */
  shot(Q.STRIKE + 0.8, 'heli', t => { const k = io(c01((t - Q.STRIKE - 0.8) / 1.2)); return [mix(-27, -25, k), mix(20, 23, k), mix(33, 30, k), 0, mix(7, 5.5, k), 0, 52]; });
  /* han inne i kuppelen: svart mot det blå, og han reiser seg */
  shot(Q.STRIKE + 1.85, 'kran', t => { const k = io(c01((t - Q.STRIKE - 1.85) / 1.9)); return [mix(-9.5, -8.5, k), 1.7, mix(13.5, 12, k), 0, mix(6.2, 6.8, k), 0, 50]; });
  /* kuppelen sprenges: nærmere, forfra */
  shot(Q.BURST - 0.15, 'stativ', t => { const k = io(c01((t - Q.BURST + 0.15) / 1.6)); return [mix(8, 7.2, k), 1.9, mix(13.5, 12.5, k), 0, 7.2, 0, 50]; });
  /* brølet: trukket ut til det vide */
  shot(Q.ROAR - 1.2, 'stativ', t => { const k = eo(c01((t - Q.ROAR + 1.2) / 1.1)); return [mix(10.5, 12.5, k), 2.1, mix(16, 19.5, k), 0, mix(8.6, 9.4, k), -1, 50]; }, 'roar');
  const CUT = SH.map(q => q.t0), SRC = SH.map(q => q.f), RIG = SH.map(q => q.rig), I_ROAR = SH.findIndex(q => q.tag === 'roar');
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.5, z: 1 }));
  const SHOTS = CUT.map((c0, i) => [c0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; S.sky.position.copy(K.camPos()); for (const m of [S.ball, S.hitg]) K.face(m); bolts(S, t);
    S.post.sh = X.hk(S, t, Q.BANG, 1.0, 3.2, 'e', [0, 40, 0]) + X.hks(S, t, [Q.S1, Q.S2, Q.S3], 0.7, 2.2, 'e') + X.hk(S, t, Q.GO, 0.5, 2, 'e', [0, 0, 0]) + X.hk(S, t, Q.STRIKE, 1.6, 7, 'e', [0, 0, 0]) + X.hk(S, t, Q.BURST, 0.9, 2.6, 'e', [0, 3, 0]) + X.hk(S, t, Q.ROAR, 2.2, 1.8, 'b');
    if (i === I_ROAR) X.mouth(S, S.f, Q.ROAR, t); if (W.HOOK) W.HOOK(S, t); }]);

  /* ---------- Lydene: lydsengen (mus.bed, laget av Jazz sine naturlyder med work/raids3d/zekrom/lyd/bed.py) bærer verden: vinden, generatoren, tordenen og plasmaet.
     Stikkordene under er pakkens angrepslyder på tidene der bildet treffer, og spiller oppå. ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.zkvind = () => { pks('Gust', 0.2, { rate: 0.4, len: 6, fade: 4 }); return [10]; };
  X.snd.zkring = k => { pks('Charge', 0.22 + 0.06 * (k || 0), { rate: 0.6 + 0.12 * (k || 0), len: 1, fade: 0.7 }); if (hasT()) tone(52 + 7 * (k || 0), 0, 0.6, 0.07, 'sine', 30); return [20]; };
  X.snd.zksmell = k => { pks('Thunder', 0.7 + 0.25 * (k || 0), { rate: 0.6, len: 3.2, fade: 2.2 }); pks('Explosion', 0.35 + 0.3 * (k || 0), { rate: 0.45, len: 3, fade: 2.2 }); if (hasT()) tone(32, 0, 2.2, 0.2 + 0.1 * (k || 0), 'sine', 22); return [200, 40, 160]; };
  X.snd.zklyn = () => { pks('Thunderbolt', 0.55, { rate: 0.8, len: 1.6, fade: 1 }); pks('Thunder', 0.4, { rate: 0.8, len: 2, fade: 1.4 }); return [90, 30, 60]; };
  X.snd.zklad = () => { pks('Charge', 0.4, { rate: 0.45, len: 3.6, fade: 0.4 }); return [20, 20, 20]; };
  X.snd.zkopp = () => { pks('Bolt Strike', 0.7, { rate: 0.8, len: 2.6, fade: 1.6 }); pks('Fly', 0.4, { rate: 0.6, len: 2, fade: 1.2 }); return [120, 40, 100]; };
  X.snd.zkut = () => { pks('Discharge', 0.7, { rate: 0.7, len: 2.2, fade: 1.4 }); if (hasT()) tone(36, 0, 1.4, 0.2, 'sine', 24); return [120, 40, 100]; };
  X.snd.zkfall = () => { pks('Fly', 0.5, { rate: 1.3, len: 0.9, fade: 0.3 }); pks('Charge', 0.4, { rate: 1.1, len: 0.9, fade: 0.2 }); return [30, 30]; };   /* runde 2: kula kommer ned, og den blå eksplosjonen */
  X.snd.zkbom = () => { pks('Explosion', 0.95, { rate: 0.62, len: 4, fade: 3 }); pks('Discharge', 0.6, { rate: 0.55, len: 3, fade: 2.2 }); if (hasT()) { tone(30, 0, 2.8, 0.26, 'sine', 20); tone(70, 0, 1.2, 0.08, 'sawtooth', 28); } return [300, 60, 200]; };
  X.sfx.push('Gust', 'Charge', 'Thunder', 'Explosion', 'Thunderbolt', 'Bolt Strike', 'Fly', 'Discharge');
  const CUES = [[0.1, 'zkvind'], [3.4, 'zkring', 0], [4.4, 'zkring', 1], [5.4, 'zkring', 2], [Q.BANG, 'zksmell', 0], [Q.S1, 'zklyn'], [Q.S2, 'zklyn'], [Q.S3, 'zklyn'], [Q.REAR + 0.4, 'zklad'], [Q.GO, 'zkopp'], [Q.STRIKE - 0.9, 'zkfall'], [Q.STRIKE, 'zksmell', 1], [Q.STRIKE, 'zkbom'], [Q.BURST, 'zkut'], [Q.ROAR, 'cry']];
  const ENV = { rim: '#7fc8ff', glow: '#000000', fog: '#03040a', glowH: 1, ink: '#03050a' };
  /* lyset på ham: nesten svart, med en smal kant av blått lys, de røde øynene og generatoren. Bare i et blink er han lys. */
  const figLight = (S, t, P, ar) => { const U = K.U(), f = S.f, fl = S.fl || 0, a = upT(t), st = t - Q.STRIKE, body = ar ? 0 : max(t > Q.GO - 0.4 && a < 0.2 ? sm5((t - Q.GO + 0.4) / 0.3) : 0, st > 0 ? Math.exp(-st / 0.45) : 0), kd = nrm([-0.3, 0.75, 0.6]);
    U.uKey.value.set(kd[0], kd[1], kd[2]); f.set('uKf', kd); U.uRim.value.set(0.2, 0.5, -1).normalize(); U.uRimC.value.setRGB(0.42 + 0.8 * fl, 0.72 + 0.6 * fl, 1.3 + 0.3 * fl); U.uRimK.value = 1;
    const k0 = 0.34 + 0.22 * (S.vx || 0) + (t > Q.STRIKE ? 0.3 : 0) + 1.5 * fl + 1.6 * body + 0.12 * (S.ex || 0); U.uKeyC.value.setRGB(0.5 * k0, 0.62 * k0, 0.9 * k0 + 0.3 * body); U.uShC.value.setRGB(0.05 + 0.25 * fl + 0.5 * body, 0.065 + 0.32 * fl + 0.7 * body, 0.115 + 0.45 * fl + 1.0 * body);
    f.set('uMul', [0.55, 0.6, 0.66]); f.set('uCrack', min(1.4, 0.15 + (S.tk || 0)) * (ar ? 0.8 : 1)); f.set('uCrackC', '#86d6ff'); f.root.visible = !S.gone && (ar || st < 0 || st > 0.1); };
  G3D.def('c3:644', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'N.s Dragon', auto: Q.AUTO, bed: 'sfx/natur/zekrom_intro.mp3', next: { fade: 0.6, gap: 0.4, at: 0.2, hit: 2.4 } }, fig: 2, models: ['zekrom'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const P = setZk(S, FPERF(), t, HOME), G = S.G; S.P = P; S.tur = G.pt('Tail', 0, -0.2, -2.6); S.crest = G.pt('Head', 0, 1.2, 0.4); HD = G.pt('Head', 0, 0.35, 0.5); stage(S, t, 0); figLight(S, t, P, 0); eyes(S, P, 1 + 0.6 * (S.fl || 0));
      S.rw = c01((t - Q.ROAR + 0.03) / 0.12) * (1 - sm5((t - Q.ROAR - 2.2) / 0.5));
      if (/lys/.test(alt())) { const U = K.U(); U.uShC.value.setRGB(0.4, 0.44, 0.54); U.uKeyC.value.setRGB(1.2, 1.2, 1.25); S.LU.uAmb.value.set(0.4, 0.42, 0.46); S.f.set('uMul', [1, 1, 1]); } },
    shots: SHOTS });
  const REG = { spid: 644, skin: SKIN, cues: CUES, roar: () => Q.ROAR,
    look(S, t, P, q) { const lys = /lys/.test(alt()); P.bloom = 0.3; P.bloomT = 0.66; P.vig = lys ? 0 : 0.66; P.vigc = '#010204'; P.grain = 0.03; P.grade = { tint: '#e6f0ff', sat: 1.0, con: 1.04, lift: '#010307', exp: 1 }; },
    over: (x, t, o) => { if (/lys/.test(alt())) return; return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Zekrom', skin: SKIN })); },
    fx(S, t, P, q) { if (P.bulge && t >= Q.ROAR) P.bulge.a *= 0.6; if (/lys/.test(alt())) return;
      /* runde 2: trykkringene (lettingen, nedslaget og kuppelen som sprenges) og gløden i nedslaget */
      const cp = K.camPos(), zf = 0.5 / Math.tan((S.fov || 50) * RAD / 2), sk = P.shock || (P.shock = []), st = t - Q.STRIKE;
      const ring = (m, t0, d, big, amp) => { const u = (t - t0) / d; if (u <= 0 || u >= 1) return; const p = K.proj(m[0], m[1], m[2]); if (p.z >= 1) return; const dd = max(4, Math.hypot(cp.x - m[0], cp.y - m[1], cp.z - m[2])); sk.push({ x: p.x, y: p.y, r: 10 + u * big * 384 * zf / dd, w: 28, a: amp * (1 - u) }); };
      ring([0, 3, 0], Q.GO, 0.5, 18, 12); ring([0, 2, 0], Q.STRIKE, 0.9, 60, 14); ring([0, 4, 0], Q.BURST, 0.7, 40, 10);
      if (st > 0 && st < 1.6) { const p = K.proj(0, 3, 0); if (p.z < 1) { const d = max(4, Math.hypot(cp.x, cp.y - 3, cp.z)); C.blob(p.x, p.y, min(240, 16 * 384 * zf / d), '#8cc4ff', 0.22 * Math.exp(-st / 0.5) * (1 - Math.exp(-(st + 0.02) / 0.05)), 1); } } } };
  X.reg('c3:644', REG);

  /* ---------- Arenaen i kampen ('c3:644a'): tårntoppen slik filmen slutter. Krateret gløder under ham, rillene i gulvet lyser svakt, virvelen går over tårnet, og
     tindene som ble truffet, gløder ennå. Ingenting står bak ham: bare himmelen og muren langt bak. Når stedet slår til, blusser rillene og skyene. ---------- */
  const AHOME = [0, 0, 0], ACAM = [3.4, 2.5, 21, 0, 6.5, 0, 60];
  if (typeof ARENA !== 'undefined') ARENA.def(644, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.6, '#070b18'); gr.addColorStop(1, '#0a1020'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1810'); gf.addColorStop(1, '#0a0a08'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Thunder']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(644, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0; stage(S, Q.LEN + 4 + (t % 600), 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.bm.visible = false;
      S.GU.uPu.value.z = 0.3 + 0.25 * rg + 0.9 * zap; S.GU.uCr.value.y = 0.25 + 0.3 * rg + 0.8 * zap; S.SK.uSk.value.set(0, -0.3, 0, 0.5 * zap); S.LU.uFl.value.set(0, 60, -30, 1.2 * zap); S.zap = zap; S.rg = rg; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#7a8ab8', '#8896c6', rg), sat: 0.95, lift: '#04060e', lights: [{ col: '#9fd8ff', a: 0.5 + 0.3 * zap + 0.08 * rg, h: 0.4 }],   /* rf1: nøkkellyset forfra (før a 0,14, amb #5a6a94) */ rim: [{ col: '#9fdcff', dx: 0.4, dy: 0.8, a: 0.7 }, { col: '#6ab8ff', dx: -0.4, dy: -0.7, a: 0.3 + 0.25 * rg + 0.3 * zap }],
        me: { amb: '#56648c', sat: 0.96, lights: [{ col: '#8fd0ff', a: 0.12 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#bfe6ff', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#010206', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#020308', sy: 0.2 });
      P.bloom = 0.32 + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.4 + 0.1 * rg; P.vigc = '#010204'; P.grain = 0.03; P.grade = { tint: '#e6f0ff', sat: 1.0, con: 1.03, lift: '#010307', exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
