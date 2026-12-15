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
   RUNDE 3 (Fable max 15.12, Jazz: «zekrom sin fusion bolt … eksplosjoner mye tøffere og voldsommere»): Fusion Bolt er bygget på nytt fra oppspillet til brølet. Strømmen
   starter i generatoren, kryper over hele kroppen og står som et skall av lyn rundt ham (mkCoat). Kula lukker seg med ham som svart silhuett, skytes opp gjennom skyene, og
   han bryter ut i stormens øye. Uværet slår inn i ham, han tipper og stuper ned på tårnet kledd i lyn. Nedslaget har mørk røyk med strøm i, en trykkbølge og tunge steiner.
   Forrige film ligger hel i c3/644r2.js bak G3D.alt[644] = 'gammel'.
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
    gath: { hipH: 2.75, lean: 20, sp: [15, 16], nk: 10, hd: -12, tail: -14, a: [66, -4, 74, 2], w: [-8, 30, -4] },            /* runde 3: han samler seg om strømmen, krummet og tung */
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
  /* ---------- STRØMMEN PÅ KROPPEN (runde 3) ---------- To kopier av flaten på det samme skjelettet. (1) I figurens piksler (lag 1): årer av lyn som kryper over skinnet og skifter form
     tolv ganger i sekundet (formen skifter, ikke lyset). (2) I laget oppå (lag 2): et skall utenfor kroppen med tunger av strøm som slår bakover fra farten.
     S.ct = { k: styrke, fr: fronten fra generatoren (figurens mål), w: retningen tungene slår i verden, l: lengden på tungene }. ---------- */
  const SKV = `#include <common>
#include <skinning_pars_vertex>
attribute vec3 aSm; varying vec3 vW, vN, vO; varying float vZ, vT; uniform float uTime, uEx; uniform vec4 uWd; uniform mat3 uOm; uniform vec3 uOo;
void main(){ vO = uOm * position + uOo; vec3 objectNormal = aSm;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.); vN = normalize(mat3(modelMatrix) * objectNormal);
  float n = .5 + .5 * sin(vO.x * 2.3 + uTime * 11.) * sin(vO.y * 1.9 - uTime * 14.) * sin(vO.z * 2.1 + uTime * 9.); vT = n;
  w.xyz += vN * uEx * (.35 + .65 * n) + uWd.xyz * uWd.w * n * n * (.35 + .65 * max(dot(vN, uWd.xyz), 0.)); vW = w.xyz; vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const SKF1 = `varying vec3 vW, vN, vO; varying float vZ, vT; uniform vec4 uCt;
${CO}
void main(){ float nv = abs(dot(normalize(vN), normalize(cameraPosition - vW))), st = floor(uTime * 12.), sd = fract(st * .618) * 23.;
  vec3 p = vO * 1.15; p += (vec3(vn3(p * 2.6 + sd), vn3(p * 2.6 + 7. + sd), vn3(p * 2.6 + 13. + sd)) - .5) * .95;
  float a = abs(vn3(p * vec3(1., .62, 1.) + sd) - .5), mk = smoothstep(.5, .74, vn3(vO * .8 + vec3(uTime * .9, -uTime * 2.1, sd * .21))), mk2 = smoothstep(.56, .8, vn3(vO * 1.1 + vec3(-uTime * 1.7, sd * .37, 4.)));
  float b = abs(vn3(vO * 2.4 + vec3(0., uTime * 1.4, sd * .5)) - .5), l1 = (1. - smoothstep(.0, .026, a)) * mk, l2 = (1. - smoothstep(.0, .022, b)) * mk2, hz = (1. - smoothstep(.02, .13, a)) * .4 * mk;
  float fr = 1. - smoothstep(uCt.y - 1.6, uCt.y, distance(vO, vec3(0., 2.2, -4.2)) + (vn3(vO * 1.4) - .5) * 2.4), edge = exp(-abs(distance(vO, vec3(0., 2.2, -4.2)) - uCt.y + .8) * 1.1) * step(uCt.y, 13.);
  float rim = pow(1. - nv, 3.2), k = uCt.x * fr; vec3 col = vec3(.05, .2, .9) * (hz + rim * .8) + vec3(.5, .8, 1.35) * (l1 + l2 * .6) + vec3(.55, .62, .5) * l1 * l1 + vec3(.2, .5, 1.1) * edge * .8;
  gl_FragColor = vec4(col * k, 0.); }`;
  const SKF2 = `varying vec3 vW, vN, vO; varying float vZ, vT; uniform vec4 uCt;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float nv = abs(dot(normalize(vN), normalize(cameraPosition - vW))), dh = fxScene() - vZ; if (dh < 0.) discard;
  float n = vn3(vO * 1.5 + vec3(0., -uTime * 7., 0.)), n2 = vn3(vO * 4.2 + vec3(5., -uTime * 12., uTime * 3.)), inn = 1. - smoothstep(.5, 3.2, dh);
  float fr = 1. - smoothstep(uCt.y - 1.2, uCt.y, distance(vO, vec3(0., 2.2, -4.2)));
  float T = smoothstep(.04, .62, nv) * (.2 + 1.5 * n * n2 + .5 * smoothstep(.55, .8, n)), a = clamp(T, 0., 1.) * mix(.9, .05, inn) * min(uCt.x, 1.15) * fr * smoothstep(1.5, 5., vZ);
  vec3 col = mix(vec3(.03, .14, .85), vec3(.25, .62, 1.15), smoothstep(.15, .7, T)); col = mix(col, vec3(.85, .95, 1.1), smoothstep(.75, 1.25, T)); gl_FragColor = vec4(col * a, a * .3); }`;
  const mkCoat = (T, S) => { if (!X.fx) return; const L = []; S.f.root.updateMatrixWorld(true); S.f.root.traverse(q => { if (q.isSkinnedMesh && q.visible && !/Eye|Mask/i.test(q.userData.mn || '') && q.material.uniforms && q.material.uniforms.uMask && q.material.uniforms.uMask.value < 0.5) L.push(q); });
    const un = { uCt: K.uv(new T.Vector4(0, 0, 0, 0)), uWd: K.uv(new T.Vector4(0, 1, 0, 0.8)) }; S.CU = un; S.cts = [];
    for (const q of L) { const g = q.geometry, P = g.attributes.position, N = g.attributes.normal; if (!g.attributes.aSm) { const M = new Map(), A = new Float32Array(P.count * 3), ky = i => Math.round(P.getX(i) * 40) + '|' + Math.round(P.getY(i) * 40) + '|' + Math.round(P.getZ(i) * 40);
        for (let i = 0; i < P.count; i++) { const k = ky(i), v = M.get(k) || [0, 0, 0]; v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); M.set(k, v); } for (let i = 0; i < P.count; i++) { const v = nrm(M.get(ky(i))); A.set(v, i * 3); } g.setAttribute('aSm', new T.BufferAttribute(A, 3)); }
      const own = ex => Object.assign({ uEx: K.uv(ex), uOm: q.material.uniforms.uOm, uOo: q.material.uniforms.uOo }, un), add = (mt, lag, ord) => { const s2 = new T.SkinnedMesh(g, mt); s2.bindMode = q.bindMode; s2.bind(q.skeleton, q.bindMatrix); s2.layers.set(lag); s2.frustumCulled = false; s2.renderOrder = ord; s2.visible = false; q.add(s2); S.cts.push(s2); return s2; };
      add(K.shader(SKV, SKF1, Object.assign(own(0.015), { uWd: K.uv(new T.Vector4(0, 1, 0, 0)) }), Object.assign(K.blend.add(), { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })), 1, 6);
      add(S.fx.mat(SKV, SKF2, own(0.34), { lag: 2, mo: { side: T.FrontSide } }), 2, 26); } };
  const coat = (S, k, fr, w, l) => { if (!S.CU) return; S.CU.uCt.value.set(k, fr, 0, 0); S.CU.uWd.value.set(w[0], w[1], w[2], l); for (const m of S.cts) m.visible = k > 0.01 && S.f.root.visible; };
  const setZk = (S, pf, t, at) => { const W = dbg(), P = pf.pose(t); P.hip0 = at; if (W.ZKP) W.ZKP(P, t, BASE, PO); setBody(S, P); return P; };
  /* runde 3: kroppen i lufta. q = { p: hoftene i verden, psi, bp: hellingen (0 oppreist, 170 hodet ned), roll, o: vinger og armer ut (0–1), k: pakket sammen i stupet (0–1), u: strukket på vei opp (0–1) } */
  const setFly = (S, q, t) => { const G = S.G, o = q.o, k = q.k, u = q.u, nz = (s2, hz) => X.noise(t, s2, hz); G.begin(); G.place(q.p, q.psi, q.bp, q.roll || 0);
    const m3 = (a, b, c) => a + (b - a) * k + (c - a) * u;   /* åpen/rolig → stup → opp */
    G.rot('Hips', 'x', -4); G.rot('Tail', 'x', m3(-34 + 6 * o, -58, -62) + 2 * nz(21, 3));
    G.rot('Spine1', 'x', m3(4 - 10 * o, -3, -3)); G.rot('Spine2', 'x', m3(4 - 12 * o, -4, -4)); G.rot('Neck', 'x', m3(2 - 8 * o, -16, -22)); G.rot('Head', 'x', m3(-18 - 8 * o, -38, -40)); G.rot('Jaw', 'x', 14 * o * (1 - k) + 18 * k);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', a0 = m3(16 - 22 * o, -64, -58), a1 = m3(10 + 58 * o, -2, -4), a2 = m3(44 + 14 * o, 14, 16);
      G.rot(s + 'Arm', 'z', sd * a1).rot(s + 'Arm', 'x', -a0 + 2 * nz(23 + sd, 5)); G.rot(s + 'ForeArm', 'y', -sd * a2 * 0.5).rot(s + 'ForeArm', 'x', -a2 * 0.75); G.rot(s + 'Hand', 'x', -12);
      for (const c of ['A', 'B', 'C']) { const h = m3(12 + 22 * o, 4, 4); G.rot(s + 'UpperFinger' + c, 'x', -h); G.rot(s + 'LowerFinger' + c, 'x', h * 0.8); }
      const w0 = m3(6 + 24 * o, -30, -26) + 3 * nz(25 + sd, 6) * (k + u), w1 = m3(6 - 14 * o, 46, 42), w2 = m3(4 + 14 * o, -8, -6);
      G.rot(s + 'Feeler1', 'y', sd * w1).rot(s + 'Feeler1', 'z', sd * w0); G.rot(s + 'Feeler2', 'z', sd * w0 * 0.5); G.rot(s + 'FeelerA', 'z', sd * w2); G.rot(s + 'FeelerC', 'z', -sd * w2); }
    for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1, L = G.LEGS[i], H = G.Pabs(L.s + 'Thigh'), Lt = L.L1 + L.L2 + L.L3, V = (x, y, z) => new S.T.Vector3(x, y, z), f2 = sd > 0 ? 1 : 0.82;
      const ball = V(H.x + sd * m3(0.5, 0.2, 0.2), H.y - Lt * m3(0.74 * f2, 0.92, 0.93), H.z + m3(0.55 * f2, -0.75, -0.7)), toe = V(sd * 0.12, m3(-0.75, -1, -1), m3(0.66, -0.12, -0.1)).normalize(), m = V(0, 1, m3(-0.35, 0.12, 0.1)).normalize();
      G.leg(i, ball, m, toe, V(sd * 0.3, 0.1, 1).normalize()); }
    return G; };
  const snapB = S => { const G = S.G, o = {}; for (const n in G.B) o[n] = G.B[n].d ? G.B[n].d.clone() : new S.T.Quaternion(); return { o, p: S.f.root.position.clone(), q: S.f.root.quaternion.clone() }; };
  const mixB = (S, a, k) => { const G = S.G; for (const n in G.B) { const d = G.B[n].d || new S.T.Quaternion(); G.B[n].d = a.o[n].clone().slerp(d, k); } S.f.root.position.lerpVectors(a.p, S.f.root.position, k); S.f.root.quaternion.copy(a.q.clone().slerp(S.f.root.quaternion, k)); G.rp = S.f.root.position.clone(); };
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
  let TU = [0, 3, -4], HD = [0, 7.4, 4.2];   /* hodet, målt i hvert bilde (til nærbildet av øynene) */
  const FPERF = (() => { let p = null; return () => p || (p = mkPerf({ at: HOME, psi: PSI,
    tracks: { sky: [[2.6, 0], [5.6, 1], [Q.BANG + 1.2, 1], [Q.BANG + 3.2, 0]], low: [[Q.BANG + 2.6, 0], [Q.BANG + 4.6, 1], [Q.REAR - 0.4, 1], [Q.REAR + 0.8, 0]],
      gath: [[Q.REAR - 0.3, 0], [Q.REAR + 0.8, 1], [Q.REAR + 1.75, 1], [Q.REAR + 2.35, 0, 'o']], rear: [[Q.REAR + 1.7, 0], [Q.REAR + 2.5, 1, 'o'], [Q.GO + 0.3, 1], [Q.GO + 1, 0]], squat: [[Q.STRIKE - 1, 0], [Q.STRIKE - 0.5, 1], [Q.BURST - 0.35, 1], [Q.BURST + 0.2, 0, 'i']],
      wide: [[Q.BURST - 0.3, 0], [Q.BURST + 0.15, 1, 'o'], [Q.ROAR - 0.9, 0.7], [Q.ROAR - 0.1, 0]], roar: [[Q.ROAR - 0.5, 0], [Q.ROAR + 0.14, 1, 'o'], [Q.ROAR + 2.2, 0.95, 'l'], [Q.ROAR + 3.4, 0.35]] },
    gaze: [[Q.BANG + 2.8, 1.6, [6, 6.5, 14]], [Q.REAR - 0.2, 1, null], [Q.BURST + 0.2, 1, [7, 3, 12]], [Q.ROAR - 0.8, 0.6, null], [Q.ROAR + 2.6, 1, [11, 3, 17]]],
    shake: [[Q.REAR + 0.6, 0], [Q.REAR + 2.2, 0.35], [Q.GO - 0.3, 0.9], [Q.GO, 0], [Q.ROAR, 0], [Q.ROAR + 0.16, 1], [Q.ROAR + 2, 0.8, 'l'], [Q.ROAR + 2.6, 0]], blink: [1.2, Q.BANG + 2.2, Q.S2 + 0.5, Q.BURST + 1.5, Q.ROAR + 3.2] })); })();

  /* ---------- Det som skjer, som rene funksjoner av tiden ---------- */
  const ringK = t => t < Q.HOLE ? sm5((t - 3.4) / 0.2) + sm5((t - 4.4) / 0.2) + sm5((t - 5.4) / 0.2) : t < Q.BANG ? 3 * (1 - sm5((t - Q.HOLE) / 0.25)) * 0.25 : 3;   /* generatoren: tre ringer, mørk i låtas hull */
  const upT = t => t - Q.GO, upY = t => { const a = upT(t); return a < 0 ? 0 : 6 + 4 * a + 70 * a * a; };   /* kula på vei opp */
  const away = t => t > Q.GO + 0.12 && t < Q.STRIKE;   /* han er borte i skyene */
  /* runde 3, flukten: gjennom skyene (EY.IN), opp til toppen i stormens øye (EY.TOP), tipper (EY.TIP), stupet (EY.GO) og ned i tårnet (Q.STRIKE) */
  const EY = { IN: Q.GO + 1.36, TOP: Q.GO + 3.2, TIP: Q.STRIKE - 1.34, GO: Q.STRIKE - 1.02, FL: Q.STRIKE - 0.24 }, YT = 226;
  const fallU = t => c01((t - EY.GO) / (Q.STRIKE - EY.GO)), fallY = t => YT - (YT - 3) * Math.pow(fallU(t), 1.9);
  const flyY = t => t < EY.IN ? upY(t) : t < EY.GO ? YT - 85 * Math.pow(1 - c01((t - EY.IN) / (EY.TOP - EY.IN)), 2.6) + 0.9 * sin((t - EY.TOP) * 1.7) * sm5((t - EY.TOP) / 0.6) * (1 - sm5((t - EY.TIP) / 0.3)) : fallY(t);
  const inEye = t => t >= EY.IN && t < EY.FL, flyP = curve([[EY.IN, -4], [EY.IN + 1.2, -14], [EY.TOP, -6], [EY.TIP, -20], [EY.GO, 92, 'i'], [EY.GO + 0.24, 168, 'o']]), flyO = curve([[EY.IN + 0.35, 0], [EY.IN + 1.0, 1, 'o'], [EY.TIP - 0.25, 1], [EY.TIP + 0.2, 0]]), flyT = curve([[EY.TIP, 0], [EY.GO + 0.1, 1]]), flyUp = curve([[EY.IN + 0.2, 1], [EY.IN + 0.95, 0]]);
  const coatK = curve([[Q.REAR + 0.1, 0], [Q.REAR + 1.6, 0.6], [Q.REAR + 2.5, 0.8], [Q.GO - 0.2, 1.25], [EY.IN, 1.1], [EY.IN + 1.1, 0.75], [EY.TOP + 0.2, 0.8], [EY.GO, 0.9], [Q.STRIKE, 0.9], [Q.STRIKE + 0.04, 0.3], [Q.STRIKE + 0.7, 0.35], [Q.STRIKE + 1.5, 0.95], [Q.STRIKE + 1.9, 0.85], [Q.BURST - 0.2, 1.1], [Q.BURST + 0.2, 1.2], [Q.BURST + 1.5, 0.42], [Q.ROAR - 0.2, 0.36], [Q.ROAR + 0.12, 1.15, 'o'], [Q.ROAR + 2, 0.8], [Q.ROAR + 3.4, 0.3], [Q.LEN + 2, 0.26]]);   /* strømmen på kroppen */
  const coatF = curve([[Q.REAR + 0.1, 0], [Q.REAR + 2.5, 13.5]]);   /* fronten: hvor langt fra generatoren strømmen har krøpet (figurens mål) */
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
    col = mix(smk, rampB(clamp(T * .56, 0., .7)), fire); a = edge * (1. - smoothstep(.22, .62, k)); al = a * mix(.55 * (1. - .45 * r), .5, fire); }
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
  const SKF = `varying vec3 vW; uniform vec4 uSk, uGw, uWv; uniform vec3 uVo;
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
  /* runde 3: trykkbølgen fra nedslaget går utover i skyene: en lys kant, og mørk, revet himmel bak den */
  if (uWv.y > 0.) { float wr = (rr - uWv.x) / .34, rv = smoothstep(0., -1.6, wr) * uWv.y; col *= 1. - .55 * rv; col += vec3(.2, .45, .95) * exp(-wr * wr * 2.) * uWv.y * (.35 + 1.1 * cl) * smoothstep(-.02, .2, up); }
  if (up < .02) { float hz = fbm(vec2(ra * 6., 1.7)) * .09 + fbm(vec2(ra * 23., 4.)) * .025, m = smoothstep(-hz - .005, -hz + .005, up - .02 + .11);   /* fjellene langt under */
    vec3 gnd = vec3(.006, .008, .012) + vec3(.05, .09, .15) * uSk.w * (.5 + .5 * fbm(vec2(ra * 40., up * 60.))); col = mix(gnd, col, m); }
  gl_FragColor = vec4(col, 1.); }`;
  /* lynet: rette stykker med skarpe knekker, en tynn blåhvit kjerne og en smal glød. Lagt oppå som lys. */
  const BOV = `attribute vec2 aK; varying vec2 vK; void main(){ vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
  const BOF = `varying vec2 vK; void main(){ float x = abs(vK.x), core = 1. - smoothstep(.05, .2, x), halo = pow(max(1. - x, 0.), 2.8); vec3 col = vec3(.1, .34, 1.1) * halo * .85 + vec3(.8, .93, 1.1) * core * 1.35; gl_FragColor = vec4(col * vK.y, 0.); }`;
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

  /* runde 3: KULA. Et skall av strøm rundt ham: mørkt og gjennomsiktig i midten, så han står som svart silhuett, og tett av lyn mot kanten. Årene skifter form, ikke lys. */
  const KUV = `varying vec3 vO, vN, vW; varying float vZ; uniform float uTime; uniform vec4 uKu;
void main(){ vO = position; float n = sin(position.x * 5. + uTime * 13.) * sin(position.y * 6. - uTime * 17.) * sin(position.z * 5.5 + uTime * 11.); vec4 w = modelMatrix * vec4(position * (1. + uKu.y * n), 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * position); vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const KUF = `varying vec3 vO, vN, vW; varying float vZ; uniform vec4 uKu;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
void main(){ float nv = abs(dot(normalize(vN), normalize(cameraPosition - vW))), st = floor(uTime * 10.), sd = fract(st * .618) * 19.; vec3 d = normalize(vO);
  vec3 p = d * uKu.z; p += (vec3(vn3(p * 2.2 + sd), vn3(p * 2.2 + 7. + sd), vn3(p * 2.2 + 13. + sd)) - .5) * 1.1;
  float a = abs(vn3(p + sd) - .5), b = abs(vn3(d * uKu.z * 1.7 + vec3(0., uTime * 2.2, 3.)) - .5), mk = smoothstep(.42, .66, vn3(d * 2.6 + vec3(uTime * .8, -uTime * 1.3, sd * .2))), l = (1. - smoothstep(.0, .022, a)) * mk, l2 = (1. - smoothstep(0., .02, b)) * (1. - mk) * .8, hz = (1. - smoothstep(.02, .16, a)) * mk;
  float rim = pow(1. - nv, 1.7), T = rim * .95 + hz * (.08 + .34 * rim) + (l + .6 * l2) * (.5 + .6 * rim), out_ = smoothstep(0., .22, nv);
  vec3 col = mix(vec3(.02, .09, .6), vec3(.16, .5, 1.1), smoothstep(.12, .7, T)); col = mix(col, vec3(.86, .96, 1.12), smoothstep(.8, 1.35, T)); float al = clamp(T, 0., 1.) * out_ * uKu.x * fxSoft(vZ, .8) * smoothstep(.5, 2.5, vZ); gl_FragColor = vec4(col * al, al * .5); }`;
  /* runde 3: KOMETEN. Luften foran ham lyser og rives bakover i striper (flukten opp og stupet). Et omdreiningsskall langs farten: nesa foran, åpent bak. */
  const KOV = `attribute float aU; varying vec3 vW, vN; varying vec2 vQ; varying float vZ; uniform float uTime;
void main(){ vQ = vec2(atan(position.x, position.z) / 6.2832, aU); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vec4 mv = viewMatrix * w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const KOF = `varying vec3 vW, vN; varying vec2 vQ; varying float vZ; uniform vec4 uKo;
${CO}
${X.fx ? X.fx.GLSL.DEP : ''}
uniform sampler2D uTex;
void main(){ float nv = abs(dot(normalize(vN), normalize(cameraPosition - vW))), u = vQ.y; vec4 a = texture2D(uTex, vec2(vQ.x * 5., u * .35 - uTime * 1.7)), b = texture2D(uTex, vec2(vQ.x * 11. + .3, u * .5 - uTime * 2.6));
  float st = smoothstep(.42, .85, a.r * .6 + b.b * .5), T = (1. - smoothstep(0., .25, u)) * .6 + .22 + st * (.5 - .3 * u) + pow(1. - nv, 2.) * .3, al = clamp(T, 0., 1.) * uKo.x * smoothstep(0., .3, nv) * (1. - smoothstep(.35, 1., u)) * fxSoft(vZ, 1.2) * smoothstep(1., 6., vZ);
  vec3 col = mix(vec3(.03, .13, .8), vec3(.22, .58, 1.1), smoothstep(.2, .75, T)); col = mix(col, vec3(.88, .96, 1.1), smoothstep(.85, 1.4, T)); gl_FragColor = vec4(col * al, al * .35); }`;
  /* runde 3: STORMENS ØYE. Skyveggen rundt ham, bygget i etasjer som et stadion, med relieff fra lyset i midten og glimt inne i skyene. Over kanten: natt og stjerner. uEy = (tid, lyset i midten, høyden, 0) · uEg = glimtene (vinkel 0–1, høyde, styrke) */
  const EYF = `varying vec3 vW; uniform vec4 uEy, uEg[3]; uniform sampler2D uTex;
${CO}
float hh(vec2 q){ return texture2D(uTex, q).r * .56 + texture2D(uTex, q * vec2(2., 2.2) + .31).r * .28 + texture2D(uTex, q * vec2(5., 5.) + .57).g * .16; }
void main(){ float a = atan(vW.x, vW.z) / 6.2832, y = (vW.y - 70.) / 330.; vec2 q = vec2(a * 2. - uEy.x * .03 + y * .34, y * .62);
  float h = hh(q), hu = hh(q + vec2(0., .018)), hs2 = hh(q + vec2(.012, 0.)), rel = clamp(.45 + (h - hu) * 8. + (h - hs2) * 4., 0., 1.25), top = .8 + .34 * (texture2D(uTex, vec2(a * 2. - uEy.x * .02, .3)).r - .5) + .1 * (h - .5);
  float al = (1. - smoothstep(top - .05, top, y)) * smoothstep(.0, .16, y + .22 * (h - .5)); if (al < .01) discard;
  float et = .72 + .28 * sin(y * 22. + a * 12.566 + h * 5.); vec3 col = mix(vec3(.01, .016, .036), vec3(.085, .13, .25), smoothstep(.25, .78, h)) * (.35 + 1.1 * rel) * et; float dy = (vW.y - uEy.z) / 70.; col += vec3(.06, .15, .38) * uEy.y * rel * smoothstep(.25, .85, h) * exp(-dy * dy) * et;
  for (int i = 0; i < 3; i++) { float da = abs(fract(a - uEg[i].x + .5) - .5) * 6.2832, d2 = da * da * 7. + pow((y - uEg[i].y) * 4., 2.); col += vec3(.28, .52, 1.05) * uEg[i].z * exp(-d2) * (.15 + 1.1 * h * h * 1.6); }
  gl_FragColor = vec4(col * al, al); }`;
  const NAF = `varying vec3 vW; uniform vec4 uEy;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float up = d.y; vec3 col = mix(vec3(.012, .02, .048), vec3(.004, .006, .018), smoothstep(0., .7, up)); if (up < .02) col = vec3(.003, .004, .009);
  vec2 q = d.xz / (abs(d.y) + .35) * 26., c = floor(q), f = fract(q) - .5; float r = h21(c), s2 = step(.93, r) * smoothstep(.16, .0, length(f - (h22(c + 3.) - .5) * .6)) * smoothstep(.05, .3, up); col += vec3(.6, .75, 1.) * s2 * (.25 + .75 * h21(c + 9.)); gl_FragColor = vec4(col, 1.); }`;

  /* ---------- Lynene: en liste for bildet, bygget som bånd mot kameraet (i kameraet, etter at det er satt) ---------- */
  const NSEG = 2800;
  /* runde 3: kanalen brytes midtpunkt for midtpunkt i flere størrelser (store sleng og små knekker), og greinene smalner mot tuppen */
  const path = (a, b, n, jag, sd) => { let P = [a, b], am = jag, lv = 0; while (P.length - 1 < n) { const N = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], h = sd * 7.31 + lv * 53 + i, k = 0.36 + 0.28 * rnd(h, 4); N.push([mix(p[0], q[0], k) + (rnd(h, 1) - 0.5) * am, mix(p[1], q[1], k) + (rnd(h, 2) - 0.5) * am * 0.7, mix(p[2], q[2], k) + (rnd(h, 3) - 0.5) * am], q); } P = N; am *= 0.54; lv++; } return P; };
  const bolt = (L, a, b, o) => { const n = o.n || 14, sd = o.sd || 1, dl0 = len([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), P = path(a, b, n, o.jag == null ? dl0 * 0.2 : o.jag * 1.9, sd), N = P.length; L.push({ P, w: o.w || 0.5, k: o.k, tp: o.tp, fat: o.fat });
    for (let j = 0; j < (o.br || 0); j++) { const i = 1 + floor(rnd(j, sd + 7) * (N - 4)), p = P[i], dl = dl0 * (0.16 + 0.24 * rnd(j, sd + 9)), an = rnd(j, sd + 11) * TAU, q = [p[0] + cos(an) * dl * 0.8 + (b[0] - a[0]) * 0.12, p[1] + (b[1] - a[1]) * (0.1 + 0.22 * rnd(j, sd + 13)), p[2] + sin(an) * dl * 0.8 + (b[2] - a[2]) * 0.12], B2 = path(p, q, 8, dl * 0.34, sd + 20 + j); L.push({ P: B2, w: (o.w || 0.5) * 0.5, k: o.k * 0.6, tp: 1 });
      if (dl0 > 30) { const i2 = 3 + floor(rnd(j, sd + 15) * 4), p2 = B2[i2], q2 = [p2[0] + (q[0] - p[0]) * 0.3 + (rnd(j, sd + 16) - 0.5) * dl * 0.5, p2[1] + (q[1] - p[1]) * 0.5, p2[2] + (q[2] - p[2]) * 0.3 + (rnd(j, sd + 17) - 0.5) * dl * 0.5]; L.push({ P: path(p2, q2, 4, dl * 0.14, sd + 40 + j), w: (o.w || 0.5) * 0.28, k: o.k * 0.4, tp: 1 }); } } };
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
    /* runde 3: buene over kroppen mens strømmen står på ham (fra ledd til ledd, ny form ti ganger i sekundet) */
    { const k = S.ck || 0, J = S.jnt; if (J && k > 0.05 && S.f.root.visible) { const f2 = floor(t * 10), nA = k > 0.7 ? 9 : k > 0.35 ? 5 : 3; for (let j = 0; j < nA; j++) { const h = f2 * 3 + j * 11, a = J[floor(rnd(h, 401) * J.length)], c = J[floor(rnd(h, 402) * J.length)], d = len([a[0] - c[0], a[1] - c[1], a[2] - c[2]]); if (d < 1.2 || d > 9) continue; const ou = 0.9 + rnd(h, 403), m = [(a[0] + c[0]) / 2 + (rnd(h, 404) - 0.5) * 3 * ou, (a[1] + c[1]) / 2 + (rnd(h, 405) - 0.3) * 3 * ou, (a[2] + c[2]) / 2 + (rnd(h, 406) - 0.5) * 3 * ou];
          L.push({ P: path(a, m, 4, 0.8, h).concat(path(m, c, 4, 0.8, h + 5).slice(1)), w: 0.085 + 0.05 * rnd(h, 407), k: min(1.2, 0.55 + 0.7 * k) * (0.5 + 0.5 * rnd(h, 408)) }); } } }
    /* ladingen: uværet slår i tindene og går inn i generatoren, og buene slikker gulvet rundt ham */
    { const a = t - Q.REAR, p = S.tur || [0, 3, -4]; if (a > 0.3 && t < Q.GO + 0.06) { const g = sm5((a - 0.3) / 2.6), f3 = floor(t * 7); for (let j = 0; j < 5; j++) { const h = floor(t * 3 + j * 0.37) + j * 17; if (rnd(j, 421) > 0.15 + 0.9 * g) continue; const m = MER[(floor(rnd(j, 422) * NM) + (h % 2)) % NM]; bolt(L, [m[0], WH + 3.2, m[1]], [p[0], p[1], p[2]], { n: 16, sd: 500 + h, jag: 2.6, w: 0.16 + 0.12 * g, k: 0.5 + 0.5 * g, br: 1 }); }
        for (let j = 0; j < 6; j++) { const h = floor(t * 9 + j * 0.37) + j * 29; if (rnd(h, 431) > 0.25 + 0.7 * g) continue; const an = rnd(h, 432) * TAU, r1 = 3 + 2 * rnd(h, 433), r2 = r1 + 4 + 7 * rnd(h, 434), an2 = an + (rnd(h, 435) - 0.5) * 0.9; bolt(L, [cos(an) * r1, 0.15, sin(an) * r1], [cos(an2) * r2, 0.15, sin(an2) * r2], { n: 8, sd: 540 + h, jag: 0.9, w: 0.1, k: 0.5 + 0.4 * g, tp: 1 }); } } }
    /* kula på vei opp: en søyle av lyn under den */
    { const a = upT(t); if (a > 0 && a < 1.5) for (let j = 0; j < 2; j++) bolt(L, [0, 0.2, 0], [0, upY(t) - 3, 0], { n: 32, sd: 140 + floor(t * 5 + j * 0.5) + 60 * j, jag: 2.6 + 3 * a, w: j ? 0.35 : 0.8, k: (j ? 0.7 : 1.1) * (1 - a / 1.5), br: 3 }); }
    /* stormens øye: uværet slår inn i ham fra skyveggen rundt, oftere og oftere */
    { const a = t - EY.TOP + 0.3; if (inEye(t) && a > 0 && t < EY.GO + 0.1) { const g = sm5(a / 1.0), c = S.hipW || [0, YT, 0]; for (let j = 0; j < 7; j++) { const h = floor(t * 2.6 + j * 0.41) + j * 23; if (rnd(j, 441) > 0.2 + 0.85 * g) continue; const an = rnd(j, 442) * TAU + 0.6 * rnd(h, 443), y = YT - 50 + 120 * rnd(h, 444); bolt(L, [sin(an) * 118, y, cos(an) * 118], [c[0], c[1] + 1 + 3 * rnd(h, 445), c[2]], { n: 32, sd: 600 + h, w: 0.26, k: (0.5 + 0.4 * g) * (1 - sm5((t - EY.GO + 0.12) / 0.2)), br: 2 }); } } }
    /* stupet: en hale av lyn etter ham, opp til skyene */
    { const u = fallU(t); if (u > 0.02 && t < Q.STRIKE) { const y = fallY(t); for (let j = 0; j < 3; j++) { const h = 7 + 31 * j;   /* én form i hele stupet: bytter den plass, blinker feltet bak ham */ bolt(L, [(rnd(h, 451) - 0.5) * 3, y + 5, (rnd(h, 452) - 0.5) * 3], [(rnd(h, 453) - 0.5) * 26, min(YT + 10, y + 40 + 130 * u), (rnd(h, 454) - 0.5) * 26], { n: 16, sd: 640 + h, jag: 5, w: j ? 0.14 : 0.24, k: (j ? 0.4 : 0.55) * sm5((u - 0.4) / 0.2), br: 1 }); } } }
    /* det store lynet, og nettet som løper over gulvet til hver tind, opp i den og videre opp i skyene */
    { const a = t - Q.STRIKE, k = chanK(t, Q.STRIKE, 0.8); if (k > 0) bolt(L, [4, 150, -6], [0, 0.3, 0], { n: 32, sd: 160, br: 7, fat: 2.6, jag: 13, w: 1.7, k: 1.35 * k });
      const k1 = chanK(t, Q.STRIKE, 1.1), k2 = chanK(t, Q.STRIKE, 2.1); if (a > 0 && (k1 > 0 || k2 > 0)) for (let j = 0; j < NM; j++) { const m = MER[j], sd = 230 + 11 * j + floor(a / 0.8);
        if (k1 > 0) { bolt(L, [0, 0.35, 0], [m[0] * 0.93, 0.35, m[1] * 0.93], { n: 16, sd, jag: 3.2, w: 0.3, k: 0.85 * k1, br: 1 }); L.push({ P: path([m[0] * 0.93, 0.35, m[1] * 0.93], [m[0], WH + 3.4, m[1]], 4, 0.8, sd), w: 0.3, k: 0.8 * k1 }); }
        if (k2 > 0) bolt(L, [m[0], WH + 3.4, m[1]], [m[0] * 1.7 + (rnd(sd, 6) - 0.5) * 34, 150, m[1] * 1.7 + (rnd(sd, 7) - 0.5) * 34], { n: 32, sd: sd + 3, w: 0.5, k: 0.95 * k2, br: 2 }); } }
    /* etterklangen: strømmen som er igjen, slår mellom krateret, steinene og røyken, og legger seg. Når han sprenger den, går den ut over hele gulvet */
    { const a = t - Q.STRIKE; if (a > 1.2 && t < Q.BURST + 0.1) { const g = 1 - 0.55 * sm5((a - 1.2) / 1.4) + 0.75 * sm5((t - Q.BURST + 0.75) / 0.7); for (let j = 0; j < 9; j++) { const h = floor(t * 5 + j * 0.31) + 37 * j; if (rnd(h, 461) > 0.62 * g) continue; const an = rnd(h, 462) * TAU, r = 7 + 6 * rnd(h, 463), an2 = an + (rnd(h, 464) - 0.5) * 1.8, r2 = 4 + 9 * rnd(h, 465); bolt(L, [cos(an) * r, 0.2, sin(an) * r], [cos(an2) * r2, 0.4 + 8.5 * rnd(h, 466), sin(an2) * r2], { n: 16, sd: 680 + h, jag: 2.4, w: 0.16, k: 0.75, br: 1, tp: 1 }); } }
      const b2 = t - Q.BURST, k = chanK(t, Q.BURST, 0.75); if (b2 > 0 && k > 0) for (let j = 0; j < 14; j++) { const an = (j + 0.6 * rnd(j, 471)) / 14 * TAU, sd = 720 + j * 7 + floor(b2 / 0.3), r = min(RT * 0.95, 6 + 70 * b2); bolt(L, [cos(an) * 3, 0.3, sin(an) * 3], [cos(an) * r, 0.3 + 2.5 * rnd(j, 472), sin(an) * r], { n: 16, sd, jag: 3, w: 0.26, k: 0.95 * k, br: 1, tp: 1 }); } }
    /* brølet: uværet svarer og slår ned i tindene bak ham (formen skifter, ikke lyset) */
    { const a = t - Q.ROAR; if (a > 0 && a < 2.7) { const kr = 1 - sm5((a - 1.7) / 1); [6, 5, 7, 4, 8].forEach((m, j) => { const on = a - [0, 0.12, 0.3, 0.55, 0.8][j]; if (on < 0) return; const h = 760 + 13 * j + floor(a * 2.5 + j * 0.4); bolt(L, [MER[m][0] * 1.5 + (rnd(h, 1) - 0.5) * 20, 150, MER[m][1] * 2.2], [MER[m][0], WH + 4.4, MER[m][1]], { n: 32, sd: h, w: 0.75, k: 0.8 * kr, br: 3 }); }); } }
    /* skriv båndene */
    const g = S.bg, P = g.attributes.position.array, A = g.attributes.aK.array, cp = K.camPos(); let n = 0;
    for (const q of L) { const pts = q.P, N = pts.length; let px = 0, py = 0, pz = 0; const E = [];
      for (let i = 0; i < N; i++) { const a = pts[max(0, i - 1)], c = pts[min(N - 1, i + 1)], o = pts[i], ax = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], vd = [cp.x - o[0], cp.y - o[1], cp.z - o[2]], dv = len(vd); let sx = ax[1] * vd[2] - ax[2] * vd[1], sy = ax[2] * vd[0] - ax[0] * vd[2], sz = ax[0] * vd[1] - ax[1] * vd[0]; const sl = Math.hypot(sx, sy, sz) || 1, tp = q.tp ? 1 - 0.88 * i / (N - 1) : 1, w = min(q.w * 1.9 * tp * (0.82 + 0.36 * rnd(i, 5)) * (1 + dv * 0.012), dv * 0.022 * (q.fat || 1)) / sl;
        sx *= w; sy *= w; sz *= w; if (sx * px + sy * py + sz * pz < 0) { sx = -sx; sy = -sy; sz = -sz; } px = sx; py = sy; pz = sz; E.push([o, sx, sy, sz, q.k * (0.55 + 0.45 * tp)]); }
      for (let i = 0; i < N - 1 && n < NSEG; i++) { const A0 = E[i], B0 = E[i + 1], a = A0[0], c = B0[0], o = n * 12, o2 = n * 8; P[o] = a[0] - A0[1]; P[o + 1] = a[1] - A0[2]; P[o + 2] = a[2] - A0[3]; P[o + 3] = a[0] + A0[1]; P[o + 4] = a[1] + A0[2]; P[o + 5] = a[2] + A0[3]; P[o + 6] = c[0] - B0[1]; P[o + 7] = c[1] - B0[2]; P[o + 8] = c[2] - B0[3]; P[o + 9] = c[0] + B0[1]; P[o + 10] = c[1] + B0[2]; P[o + 11] = c[2] + B0[3];
        A[o2] = -1; A[o2 + 1] = A0[4]; A[o2 + 2] = 1; A[o2 + 3] = A0[4]; A[o2 + 4] = -1; A[o2 + 5] = B0[4]; A[o2 + 6] = 1; A[o2 + 7] = B0[4]; n++; } }
    g.attributes.position.needsUpdate = true; g.attributes.aK.needsUpdate = true; g.setDrawRange(0, n * 6); S.bm.visible = n > 0; };

  /* ---------- Stedet bygges ---------- */
  const place = (T, S, ar) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
    const LU = S.LU = { uAmb: K.uv(V3(0.05, 0.06, 0.1)), uFl: K.uv(V4(0, 80, 0, 0)), uFlC: K.uv(V3(0.7, 0.85, 1.25)), uTu: K.uv(V4(0, 3, -4, 0)), uTuC: K.uv(V3(0.3, 0.6, 1.2)), uB2: K.uv(V4(0, 5, 0, 0)) }, un = o => Object.assign(o, LU);
    S.GU = un({ uPu: K.uv(V4(0, 0, 0, 0)), uCr: K.uv(V4(0, 0, 0, 0)) }); add(new T.Mesh(new T.PlaneGeometry(2 * RT + 2, 2 * RT + 2).rotateX(-PI / 2), K.shader(VSD, FLF, S.GU)));
    S.SU = un({ uHot: { value: [V4(0, 0, 0, 0), V4(0, 0, 0, 0), V4(0, 0, 0, 0)] } }); const ST = K.shader(VSD, STF, S.SU, { side: T.DoubleSide });
    add(new T.Mesh(new T.CylinderGeometry(RT + 0.9, RT + 0.9, WH, 64, 1, true).translate(0, WH / 2, 0), ST)); add(new T.Mesh(new T.CylinderGeometry(RT + 1.6, RT + 2.4, 60, 64, 1, true).translate(0, -30 + WH, 0), ST)); add(new T.Mesh(new T.RingGeometry(RT - 0.2, RT + 1.6, 64, 1).rotateX(-PI / 2).translate(0, WH, 0), ST));
    for (const m of MER) { const b = new T.Mesh(new T.BoxGeometry(3.4, 3.4, 2.4), ST); b.position.set(m[0] * 1.03, WH + 1.7, m[1] * 1.03); b.rotation.y = m[2]; add(b); const h = new T.Mesh(new T.BoxGeometry(2.0, 1.6, 3.4), ST); h.position.set(m[0] * 0.99, WH + 3.6, m[1] * 0.99); h.rotation.y = m[2]; h.rotation.x = 0.0; add(h); }
    S.SK = { uSk: K.uv(V4(0, 0, 0, 0)), uGw: K.uv(V4(0.6, 0.3, 0, 0)), uVo: K.uv(V3(0, 0, 0)), uWv: K.uv(V4(0, 0, 0, 0)) }; S.sky = add(new T.Mesh(new T.SphereGeometry(420, 32, 16), K.shader(VSD, SKF, S.SK, { side: T.BackSide, depthWrite: false })), -10);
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
      for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + rnd(i, 361), sp = 16 + 18 * rnd(i, 362); put([cos(a) * 2, 1.4 + 2 * rnd(i, 363), sin(a) * 2], Q.STRIKE + 0.04 * rnd(i, 364), [cos(a) * sp, 4 + 8 * rnd(i, 365), sin(a) * sp], 2.6 + 2 * rnd(i, 366), rnd(i, 367), 1.1, 1.3 + 0.8 * rnd(i, 368), 0); }
      for (let i = 0; i < 9; i++) { const a = rnd(i, 371) * TAU; put([cos(a) * 1.5, 2 + i * 0.4, sin(a) * 1.5], Q.STRIKE + 0.03 * i, [cos(a) * 3, 20 + 22 * rnd(i, 372), sin(a) * 3], 3.6 + 2 * rnd(i, 373), rnd(i, 374), 1.1, 1.5 + 0.8 * rnd(i, 375), 0); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put([cos(a) * 2, 0.8, sin(a) * 2], Q.GO + 0.02 * i, [cos(a) * 13, 3, sin(a) * 13], 2.4, rnd(i, 381), 1, 1.6, 0); }
      const g = new T.InstancedBufferGeometry(), pg = new T.PlaneGeometry(2, 2); g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv); g.setIndex(pg.index); const A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), Cc = new Float32Array(L.length * 4);
      L.forEach((q, i) => { A.set(q.slice(0, 4), i * 4); B.set(q.slice(4, 8), i * 4); Cc.set(q.slice(8, 12), i * 4); }); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(Cc, 4)); g.instanceCount = L.length;
      S.PU = { uPd: K.uv(V3(0.1, 0.12, 0.17)), uPl: K.uv(V3(0, 0, 0)) }; S.puffs = add(new T.Mesh(g, K.shader(PFV, PFF, S.PU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 7); }
    /* flisene som løftes i det store nedslaget (piksler som figuren) */
    S.blk = K.shards(150, i => { const a = rnd(i, 350) * TAU, r = 3 + 7 * rnd(i, 351), sp = (8 + 15 * rnd(i, 352)) * (cos(a - 2.24) > 0.8 ? 0.35 : 1); return { p: [cos(a) * r, 0.3, sin(a) * r], v: [cos(a) * sp * 1.25, 10 + 26 * rnd(i, 353), sin(a) * sp * 1.25], r: [rnd(i, 354) * 4 - 2, rnd(i, 355) * 4 - 2, rnd(i, 356) * 4 - 2], s: rnd(i, 357), b: 0.05 * rnd(i, 358), l: 4, z: 0.3 + 1.5 * rnd(i, 359) * rnd(i, 360) * rnd(i, 361) + (i % 19 ? 0 : 1.5) }; }, { c: '#1c2434', grey: 0.5, em: 0, seed: 5 }); add(S.blk);
    if (!ar && X.fx) { const F = S.fx = X.fx.kit(T, S), P2 = a => V3(a[0], a[1], a[2]);
      /* kula: to skall, det indre med grovere årer */
      S.kul = [0, 1].map(i => { const u = { uKu: K.uv(V4(0, 0.035, i ? 3.1 : 4.6, 0)) }, m = new T.Mesh(new T.SphereGeometry(1, 56, 36), F.mat(KUV, KUF, u, { lag: 2, mo: { side: i ? T.BackSide : T.FrontSide } })); F.inn(m, 2, i ? 24 : 28); m.U = u; m.visible = false; return m; });
      /* kometen: r = 5,4 · √u ut fra nesa, 44 lang */
      { const N = 30, M = 18, pos = [], us = [], id = []; for (let j = 0; j <= M; j++) { const u = Math.pow(j / M, 1.5), r = 6.4 * Math.sqrt(min(1, u * 5)) * (1 + 0.5 * u); for (let i = 0; i <= N; i++) { const a = i / N * TAU; pos.push(sin(a) * r, -44 * u, cos(a) * r); us.push(u); if (i < N && j < M) { const b = j * (N + 1) + i, c = b + N + 1; id.push(b, b + 1, c, c, b + 1, c + 1); } } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(us, 1)); g.setIndex(id); g.computeVertexNormals(); const u = { uKo: K.uv(V4(0, 0, 0, 0)) }, m = new T.Mesh(g, F.mat(KOV, KOF, u, { lag: 2 })); F.inn(m, 2, 27); m.U = u; m.visible = false; S.kom = m; }
      /* stormens øye */
      S.EU = { uEy: K.uv(V4(0, 0, YT, 0)), uEg: { value: [0, 1, 2].map(() => V4(0, 0.5, 0, 0)) }, uTex: F.U.uTex }; { const g = new T.CylinderGeometry(250, 74, 330, 72, 1, true).translate(0, 235, 0); S.eyw = add(new T.Mesh(g, K.shader(VSD, EYF, S.EU, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), -8); S.ngt = add(new T.Mesh(new T.SphereGeometry(420, 24, 16), K.shader(VSD, NAF, S.EU, { side: T.BackSide, depthWrite: false })), -10); S.eyw.visible = S.ngt.visible = false; }
      /* ladingen: grus som løftes fra flisene, og støv som suges inn mot ham */
      S.grl = F.korn({ slag: 'skaar', n: 90, seed: 4, liv: [2.2, 3.4], str: [0.05, 0.3], pot: 1.8, kilde: { p: [0, 0.1, 0], r: [12, 0.05, 12], form: 'skive' }, fart: { dir: [0, 1, 0], v: [0.4, 2.6], spre: 0.25 }, b: [0, 1.4], g: -1.1, drag: 0.3, strekk: 0.02, spinn: 3, farger: ['#8ea6c8', '#5a6a84', '#2e3646', '#10131a'], a: 1, lys: 1.5, t0: Q.REAR + 1.5 });
      S.sug = F.korn({ slag: 'gnist', n: 120, seed: 6, loop: 1, liv: [0.9, 1.6], str: [0.03, 0.08], kilde: { p: [0, 2.5, 0], r: [17, 3, 17], form: 'ring' }, fart: { dir: [0, 1, 0], v: [0.2, 1.2], spre: 0.8 }, strekk: 0.06, lang: 2, sug: { til: [0, 6, -1], k: 2.4 }, farger: ['#eaf6ff', '#7cc0ff', '#2a62d8', '#0a1c50'], glo: 1.2, kjol: 0.7, dekk: 0.1 });
      /* skyene han river med seg når han bryter opp i øyet */
      S.brk = F.slor('stov', { taer: 2.7, kant: 0.62, tett: 1.25, bule: 2, frekv: 0.36, n: 18, seed: 12, modus: 'kast', kilde: [0, 128, 0], dir: [0, 1, 0], spre: 1.0, fart: [26, 74], drag: 1.5, opp: 1, liv: [2.2, 3.6], str: [6, 11], tg: 0.5, farge: '#33415f', skygge: '#080c18', kjerne: 0.3, alb: 0.5, a: 0.6, t0: EY.IN - 0.12, tak: 1.6 });
      /* NEDSLAGET: mørk røyk med strøm i (kastet opp og ut), en søyle som stiger, trykkbølgen langs gulvet over muren, stein og gnister */
      S.ek = F.slor('royk', { taer: 2.7, kant: 0.62, tett: 1.25, bule: 2, frekv: 0.36, n: 30, seed: 21, modus: 'kast', kilde: [0, 2, 0], dir: [0, 1, 0], spre: 1.35, fart: [12, 46], drag: 2.1, opp: 1.7, liv: [3.4, 6.4], str: [2.6, 4.8], tg: 0.42, rull: 1.3, farge: '#39445c', skygge: '#04060c', kjerne: 0.08, alb: 0.55, hot: '#2a74e0', hotk: 1.5, a: 0.96, t0: Q.STRIKE, tak: 2.6 });
      S.es = F.slor('royk', { taer: 2.7, kant: 0.62, tett: 1.25, bule: 2, frekv: 0.36, n: 20, seed: 25, modus: 'kast', kilde: [0, 3, 0], dir: [0, 1, 0], spre: 0.22, fart: [40, 98], drag: 1.5, opp: 3.2, liv: [3.4, 6], str: [3.4, 6], tg: 0.5, rull: 1.2, farge: '#364158', skygge: '#04060c', kjerne: 0.08, alb: 0.55, hot: '#2f7ce8', hotk: 1.15, a: 0.96, t0: Q.STRIKE + 0.03, tak: 2.2 });
      S.er = F.ring('stov', { p: [0, 0.3, 0], R: 31, hoyde: 8.5, tf: 0.62, t0: Q.STRIKE + 0.02, farge: '#55617a', skygge: '#090c14', n: 20, nr: 110, seed: 5 });
      S.egr = F.korn('grus', { n: 170, seed: 31, kilde: { p: [0, 0.6, 0], r: [5, 0.6, 5], form: 'skive' }, fart: { dir: [0, 1, 0], v: [10, 34], spre: 1.1, opp: 6 }, str: [0.06, 0.42], g: 13, liv: [2, 4.4], farger: ['#9fb8d8', '#4a566c', '#262c3a', '#0c0e14'], lys: 1.6, strekk: 0.045, t0: Q.STRIKE + 0.02 });
      S.egn = F.korn('gnister', { n: 190, seed: 33, kilde: { p: [0, 1.2, 0], r: [3, 1, 3] }, fart: { dir: [0, 1, 0], v: [14, 46], spre: 1.35, opp: 4 }, str: [0.03, 0.09], g: 10, liv: [0.7, 2.6], strekk: 0.055, farger: ['#f4fbff', '#8ecbff', '#2f6cf0', '#0a1c5c'], glo: 1.2, t0: Q.STRIKE });
      /* etterklangen: røyken som står igjen i krateret og lyses av strømmen inni, og støvet som blåses ut når han sprenger den */
      S.esm = F.slor('royk', { taer: 2.7, kant: 0.62, tett: 1.25, bule: 2, frekv: 0.36, n: 24, seed: 41, modus: 'soyle', kilde: [0, 0.4, -3], r0: 9, opp: 2.1, brems: 2.2, spre: 0.16, liv: [2.6, 4.4], str: [2.2, 3.8], tg: 1.1, farge: '#2c3549', skygge: '#04060c', kjerne: 0.14, alb: 0.6, a: 0.8, t0: Q.STRIKE + 0.9, tak: 1.8, vind: [0.7, 0, -0.3] });
      S.bb = F.ring('stov', { p: [0, 0.2, 0], R: 27, hoyde: 5, tf: 0.5, t0: Q.BURST, farge: '#4a566e', skygge: '#090c14', n: 14, nr: 70, seed: 9 }); }
    return S; };

  const stage = (S, t, ar) => { const U = K.U(), LU = S.LU, b = t - Q.BANG, st = t - Q.STRIKE, bu = t - Q.BURST, ro = t - Q.ROAR, tur = S.tur || [0, 3, -4], gone = !ar && away(t), eye = !ar && inEye(t), hw = S.hipW || [0, 6, 0], ck = S.ck || 0;
    if (eye) U.uFog.value.set(240, 1200, 0.7); else U.uFog.value.set(60, 320, 0.85); U.uFogC.value.setRGB(0.012, 0.016, 0.028);
    /* lynene som blink: ett per lyn (det første returslaget), og mellom dem er det bare skyene og generatoren som lyser */
    let fl = 0, fp = [0, 90, 0]; const one = (t0, p, k, d) => { const v = k * flashK(t, t0, d); if (v > fl) { fl = v; fp = p; } };
    if (!ar) { one(Q.BANG, [2, 70, -3], 1.5, 0.11); HITS.forEach(([m, t0]) => one(t0, [MER[m][0], 30, MER[m][1]], 1.0, 0.09)); one(Q.STRIKE, [0.5, 40, -1.5], 0.95, 0.34); one(Q.BURST, [0, 8, 0], 0.7, 0.1); }
    const dk = t < Q.BANG ? sm5((t - Q.HOLE) / 0.3) : 0, vx = ar ? 1 : sm5(b / 2.5), rg = ringK(t) / 3;
    LU.uAmb.value.set(0.11, 0.135, 0.22).multiplyScalar((1 - 0.6 * dk) * (0.55 + 0.45 * vx) * (ar ? 1.25 : 1)); LU.uFl.value.set(fp[0], fp[1], fp[2], 2.6 * fl);
    const tk = ar ? 0.9 : gone ? 0 : t < Q.BANG ? 0.55 * rg * (0.75 + 0.25 * sin(t * 5.2)) : 0.75 + 0.25 * sin(t * 6) + (st > 0 ? 0.9 * Math.exp(-st / 2) : 0); LU.uTu.value.set(tur[0], tur[1], tur[2], 1.4 * tk); S.tk = tk;
    { const a = upT(t), up = a > 0 && a < 3 ? 1 : 0, fu = (t - EY.FL) / (Q.STRIKE - EY.FL), fall = !ar && fu > 0 && fu < 1, dome = st > 0.1 && bu < 0.25 ? (bu < 0 ? 1 : 1 - bu / 0.25) : 0, ex = ar || st < 0 ? 0 : 2.2 * Math.exp(-st / 0.6) * (1 - Math.exp(-(st + 0.02) / 0.05));   /* ex: lyset fra den blå eksplosjonen (anslag på tre bilder, så det ikke blir et blink) */
      LU.uB2.value.set(0, fall ? fallY(t) : up ? upY(t) : 7, 0, fall ? 2.2 * fu * fu : up ? 4.5 * Math.exp(-a / 0.6) : 0.9 * ck * (st < 0 ? 1 : 1) + ex * 1.5 + (ar ? 0 : 1.2 * (1 - sm5((ro - 1.8) / 0.8)) * (ro > 0 ? 1 : 0))); S.ex = ex; }
    /* runde 2, Fusion Bolt: trykkskallet som går ut over muren, og kuppelen av plasma som står over krateret til han sprenger den */
    { const e1 = st > 0 && st < 0.5 ? st / 0.5 : -1; S.dm1.visible = !ar && e1 >= 0; if (S.dm1.visible) { const r = 3 + 15 * (1 - Math.pow(1 - e1, 2.2)); S.dm1.scale.set(r, r * 0.8, r); S.dm1.U.uDm.value.set(r, (S.fx ? 0.26 : 0.6) * (1 - e1) * (1 - e1), 1.2, 0); }
      S.dm2.visible = false; }
    if (!ar && S.kul) { const F = S.fx, a = upT(t); F.bilde(t);
      /* kula: lukker seg om ham før lettingen, bærer ham opp, sprekker i stormens øye, tett og liten i stupet, og kuppelen av lyn over krateret til han sprenger den */
      let r = 0, k = 0, core = 0, c = [hw[0], hw[1] + 1.6, hw[2]]; const op = t - EY.IN - 0.3;
      if (t > Q.GO - 0.62 && t < EY.IN + 0.8) { const g = sm5((t - Q.GO + 0.62) / 0.5); r = 12 - 3.6 * g - 0.8 * bump((t - Q.GO + 0.12) / 0.1) * (a < 0 ? 1 : 0) + (op > 0 ? 34 * op : 0); k = g * (op > 0 ? max(0, 1 - op / 0.4) : 1) * 1.05; core = a < -0.1 ? 0.35 * g : 1.1 * Math.exp(-Math.max(0, a) / 0.5) + 0.25 * k; }
      else if (t > EY.GO - 0.1 && t < Q.STRIKE) { const g = sm5((t - EY.GO + 0.1) / 0.3); r = 7.4; k = (t > EY.FL ? 0.1 : 0.16) * g; core = 0.16 * g; }
      else if (st > 0.04 && bu < 0.4) { const g = sm5((st - 0.5) / 0.22), s1 = sm5((st - 0.95) / 1.0); r = mix(6 + 21 * (1 - Math.exp(-st / 0.28)), 11.6, s1) + (bu > 0 ? 70 * bu : 0.35 * sin(t * 2.1)); k = g * (bu > 0 ? 1 - bu / 0.4 : mix(0.62, 0.5, s1) + 0.35 * sm5((bu + 0.7) / 0.6)); c = [0, 0.6, 0]; core = 0; }
      S.kul.forEach((m, i) => { m.visible = k > 0.01 && !(i && st > 0 && st < 0.72); m.position.set(c[0], c[1], c[2]); m.scale.setScalar(r * (i ? 0.97 : 1)); m.rotation.set(0.3 * i, t * (i ? -1.1 : 0.8), 0); m.U.uKu.value.set(k * (i ? 0.75 : 1), 0.03, i ? 3.1 : 4.6, 0); }); S.kuc = c; S.kucore = core;
      /* kometen: opp, og i stupet */
      const kv = a > 0.04 && t < EY.IN + 0.6 ? sm5(a / 0.25) * (1 - sm5((t - EY.IN - 0.1) / 0.45)) : t > EY.GO + 0.04 && t < Q.STRIKE ? sm5((t - EY.GO - 0.04) / 0.22) : 0, ned = t > EY.TOP; S.kom.visible = kv > 0.01; S.kom.position.set(hw[0], hw[1] + (ned ? -9.5 : 10.5), hw[2]); S.kom.rotation.set(ned ? PI : 0, t * 2.2, 0); S.kom.U.uKo.value.set(kv * (ned ? (t > EY.FL ? 0.3 : 0.46) : 0.95), 0, 0, 0);
      S.eyw.visible = S.ngt.visible = eye; S.sky.visible = !eye; if (eye) { const gl = [0, 0, 0]; [[0.1, 0], [0.95, 1], [1.55, 2], [2.05, 0], [2.5, 1], [2.85, 2]].forEach(([d, j]) => { const u = t - EY.IN - d; if (u > 0) gl[j] = max(gl[j], bump(u / 0.07) * Math.exp(-u / 0.3)); }); const ga = [[0.44, 0.42], [0.58, 0.62], [0.5, 0.3]]; S.EU.uEy.value.set(t, 0.35 + 0.5 * ck, hw[1], 0); gl.forEach((v, j) => S.EU.uEg.value[j].set(ga[j][0], ga[j][1], 1.7 * v + 0.2, 0)); S.ngt.position.copy(K.camPos()); }
      S.grl.o3.visible = t > Q.REAR && t < Q.GO + 0.5; S.sug.o3.visible = t > Q.REAR + 0.5 && t < Q.GO; S.sug.sett({ a: sm5((t - Q.REAR - 0.5) / 1) }); S.brk.o3.visible = eye && t < EY.GO; for (const q of [S.ek, S.es, S.egr, S.egn]) q.o3.visible = st > 0 && st < 8; S.er.front.o3.visible = st > 0 && st < 9; S.bb.front.o3.visible = bu > 0; S.esm.o3.visible = st > 0.9 && st < 9; S.esm.stopp(Q.BURST - 0.15);
      const h2 = floor(t * 2.5), tw = rnd(h2, 801); F.lys(0, c, '#5aa8ff', 9, 0.8 * ck + 1.5 * k); if (st > 0) { F.lys(1, [0, 4 + 9 * min(1, st), 0], '#6cb4ff', 15, 2.6 * Math.exp(-st / 0.6) + 1.5 * Math.exp(-st / 1.5)); F.lys(2, [6 * sin(h2 * 2.4), 3.5, 6 * cos(h2 * 2.4) - 4], '#3a8cff', 6, (0.25 + 0.5 * tw) * (bu < 0 ? 1 : Math.exp(-bu / 0.6))); } else if (t > Q.REAR) F.lys(1, [tur[0], tur[1], tur[2]], '#6ab8ff', 8, 1.4 * ck); }
    /* gulvet: strømmen i rillene. Hver ring i generatoren sender et lys utover; etter smellet står gløden */
    { let fr = -9, k = 0; for (const [t0, kk, sp] of [[3.4, 1, 16], [4.4, 1, 16], [5.4, 1, 16], [Q.S1, 1, 16], [Q.S2, 1, 16], [Q.S3, 1, 16], [Q.GO, 1.6, 22], [Q.QUIET + 0.15, 1, 16], [Q.QUIET + 0.95, 1, 16], [Q.QUIET + 1.7, 1, 16], [Q.STRIKE, 3.2, 30], [Q.BURST, 2.2, 16]]) { const a = t - t0; if (a > 0 && a < 2) { fr = 2 + sp * a; k = max(k, (1 - a / 2) * kk); } }
      if (!ar && t > Q.REAR + 0.4 && t < Q.GO) { const u = ((t - Q.REAR - 0.4) * mix(0.9, 1.7, sm5((t - Q.REAR) / 3))) % 1; fr = 24 * (1 - u) * (1 - u * 0.3); k = 0.5 + 1.1 * sm5((t - Q.REAR) / 3); }   /* runde 3: rillene tømmes inn i ham */
      S.GU.uPu.value.set(fr, k, ar ? 0.3 : t < Q.BANG ? 0.1 * rg * (1 - dk) : gone ? 0.3 : 0.22 + 0.4 * sm5((t - Q.REAR) / 3) * (t < Q.GO ? 1 : 0) + (st > 0 ? 0.5 * Math.exp(-st / 3) : 0), 0);
      S.GU.uCr.value.set(ar ? 9 : st < 0 ? 0 : 2 + 10.5 * (1 - Math.exp(-st / 0.12)), ar ? 0.25 : st < 0 ? 0 : 0.4 + 2.4 * Math.exp(-st / 2.2), 0, 0); }
    HITS.forEach(([m, t0], j) => { const a = t - t0; S.SU.uHot.value[j].set(MER[m][0], WH + 2.6, MER[m][1], ar ? 0.35 : a < 0 ? 0 : 0.35 + 1.8 * Math.exp(-a / 1.6)); });
    /* himmelen: glimtene inne i skyene, blinket, og virvelen som starter på smellet */
    S.SK.uSk.value.set(fp[0] / 160, fp[2] / 160, 0, fl * 1.6); { const gq = gone ? (t > EY.GO ? 0.7 : 1.5) : 1; S.SK.uGw.value.set(0.9 * sin(t * 0.21), 0.7 * cos(t * 0.17), gq * (0.3 + 0.3 * max(0, X.noise(t, 3, 1.3))), gq * (0.25 + 0.3 * max(0, X.noise(t, 7, 0.9)))); }
    { const u = t - Q.STRIKE; S.SK.uWv.value.set(ar || u < 0 ? 0 : 0.1 + 2.7 * (1 - Math.exp(-u / 0.75)), ar || u < 0 ? 0 : Math.exp(-u / 1.5), 0, 0); }   /* trykkbølgen i skyene */
    S.SK.uVo.value.set(ar ? t * 0.25 : max(0, b) * 0.32, vx, ar ? 0.5 : gone ? (t > EY.GO ? 0.34 : 0.5 + 0.5 * sm5((t - Q.GO - 0.9) / 0.4)) + 0.25 * sm5((t - Q.STRIKE + 0.9) / 0.9) : 0.35 * vx + (st > 0 ? 1.5 * Math.exp(-st / 1.3) : 0));
    /* kula som pakker ham inn og går opp, og gløden der lynene slår ned */
    { const cr = ar ? 0 : S.kucore || 0, kc = S.kuc || [0, 7, 0], tk2 = !ar && t > Q.REAR && t < Q.GO ? 0.5 * ck : 0; S.ball.visible = cr > 0.02 || tk2 > 0.02; if (cr > 0.02) { S.ball.position.set(kc[0], kc[1], kc[2]); S.ball.scale.setScalar(13 + 5 * min(1, cr)); } else { S.ball.position.set(tur[0], tur[1], tur[2]); S.ball.scale.setScalar(3 + 1.6 * ck); } K.face(S.ball); S.ball.U.uGk.value.set(min(1, max(cr, tk2)), 2.2, 1.2, 0);
      let hk = 0, hp = [0, 1, 0], hs = 5; HITS.forEach(([m, t0]) => { const v = flashK(t, t0, 0.25); if (v > hk) { hk = v; hp = [MER[m][0], WH + 3.2, MER[m][1]]; hs = 6; } }); { const u = t - Q.STRIKE, v = max(0.75 * flashK(t, Q.STRIKE, 0.22), u > 0 ? 0.5 * Math.exp(-max(0, u - 0.7) / 0.55) : 0); if (v > hk) { hk = v; hp = [0, 2.5 + 6 * c01(u), 0]; hs = 13 + 9 * sm5((u - 0.3) / 0.4); } }
      S.hitg.visible = !ar && hk > 0.02; S.hitg.position.set(hp[0], hp[1], hp[2]); S.hitg.scale.setScalar(hs); K.face(S.hitg); S.hitg.U.uGk.value.set(hk, 3, 1.3, 0); }
    S.spk.forEach(m => { m.visible = !ar; }); S.spk2.visible = !ar && !S.fx; S.spk3.visible = !ar && (!S.fx || st > 1.1); S.spkG.visible = !ar; S.puffs.visible = !ar; S.PU.uPd.value.set(0.1, 0.12, 0.17).multiplyScalar(1 + 3 * fl + (st > 0 ? 1.5 * Math.exp(-st / 1.5) : 0)); S.PU.uPl.value.set(0.16, 0.4, 0.95).multiplyScalar(ar ? 0 : st < 0 ? 0.7 : 0.15 + 0.9 * Math.exp(-st / 0.7)); S.blk.at(ar ? -99 : t, Q.STRIKE, { g: 13, floor: 0.15 });
    S.fl = fl; S.gone = false; S.vx = vx; };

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
  /* runde 3. Ladingen: tett på generatoren i halen. Uværet slår inn i den, og strømmen kryper opp over ryggen */
  shot(Q.REAR - 0.1, 'kran', t => { const k = io(c01((t - Q.REAR + 0.1) / 1.7)); return [TU[0] - mix(8.5, 7.2, k), mix(1.5, 1.9, k), TU[2] - mix(8, 6.4, k), TU[0] + 0.9, TU[1] + mix(1.2, 2.2, k), TU[2] + 2.5, 46]; });
  /* forfra og lavt: strømmen står over hele kroppen, steinene løftes, og han åpner seg */
  shot(Q.REAR + 1.6, 'kran', t => { const k = io(c01((t - Q.REAR - 1.6) / 1.6)); return [mix(7.6, 6.2, k), 1.2, mix(14.8, 12.4, k), 0, mix(6.8, 7.7, k), 0, 52]; });
  /* kula lukker seg, og lettingen: kameraet følger ham opp i skyene */
  shot(Q.GO - 0.52, 'kran', t => { const y = min(150, upY(t)); return [-15, 1.5, 13, 0, max(7.4, 5 + y * 0.82), 0, 56]; });
  /* stormens øye: han bryter opp gjennom skyene, kula sprekker, og han står i lufta med vingene ute */
  shot(EY.IN - 0.02, 'drone', t => { const k = io(c01((t - EY.IN) / 1.7)), y = flyY(t); return [mix(13, 10.5, k), mix(190, 218, k), mix(24, 21, k), 0, min(y + 3, mix(162, 227.5, sm5((t - EY.IN + 0.1) / 1.0))), 0, 52]; });
  /* tett på: uværet slår inn i ham, så vipper han */
  shot(EY.TOP - 0.28, 'drone', t => { const k = io(c01((t - EY.TOP + 0.28) / 1.2)); return [mix(-8.5, -7.5, k), mix(222, 221, k), mix(19.5, 17, k), 0, mix(229, 228.5, k), 0, 46]; });
  /* stupet: bak og over ham, med tårnet langt under */
  shot(EY.GO - 0.1, 'stativ', t => { const y = flyY(t), u = fallU(t); return [3.5 - 2 * u, y + 17 + 5 * u, 9 - 4 * u, 0, y - 22, -1.5, mix(60, 78, u)]; });
  /* fra gulvet: stjernen som faller */
  shot(EY.FL, 'stativ', t => [-13, 1.6, 14.5, 0, max(9, fallY(t) * 0.72), 0, 64]);
  /* NEDSLAGET: klippet ligger på selve treffet. På stativ, lavt ved muren */
  shot(Q.STRIKE - 0.02, 'stativ', t => [-13.5, 2.1, 17, 0, 11, 0, 64]);
  /* hele tårnet utenfra: søylen, trykkbølgen over muren og gjennom skyene, og kronen av lyn */
  shot(Q.STRIKE + 0.72, 'heli', t => { const k = io(c01((t - Q.STRIKE - 0.72) / 1.4)); return [mix(-33, -31, k), mix(15, 20, k), mix(44, 41, k), 0, mix(17, 12, k), 0, 60]; });
  /* etterklangen: han i krateret, svart mot røyken som lyser av strømmen inni, og han reiser seg */
  shot(Q.STRIKE + 2.15, 'kran', t => { const k = io(c01((t - Q.STRIKE - 2.15) / 1.6)); return [mix(-9.8, -8.6, k), 1.5, mix(14, 12.2, k), 0, mix(5.8, 6.6, k), 0, 50]; });
  /* kuppelen sprenges: nærmere, forfra */
  shot(Q.BURST - 0.15, 'stativ', t => { const k = io(c01((t - Q.BURST + 0.15) / 1.6)); return [mix(8, 7.2, k), 1.9, mix(13.5, 12.5, k), 0, 7.2, 0, 50]; });
  /* brølet: trukket ut til det vide */
  shot(Q.ROAR - 1.2, 'stativ', t => { const k = eo(c01((t - Q.ROAR + 1.2) / 1.1)); return [mix(10.5, 12.5, k), 2.1, mix(16, 19.5, k), 0, mix(8.6, 9.4, k), -1, 50]; }, 'roar');
  const CUT = SH.map(q => q.t0), SRC = SH.map(q => q.f), RIG = SH.map(q => q.rig), I_ROAR = SH.findIndex(q => q.tag === 'roar');
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.5, z: 1 }));
  const SHOTS = CUT.map((c0, i) => [c0, (S, u, a, t) => { const W = dbg(), q = W.SKCAM || LIVE[i](t); K.cam(q[0], q[1], q[2], q[3], q[4], q[5], q[6]); S.fov = q[6]; S.sky.position.copy(K.camPos()); for (const m of [S.ball, S.hitg]) K.face(m); bolts(S, t);
    S.post.sh = X.hk(S, t, Q.BANG, 1.0, 3.2, 'e', [0, 40, 0]) + X.hks(S, t, [Q.S1, Q.S2, Q.S3], 0.7, 2.2, 'e') + X.hk(S, t, Q.GO, 0.5, 2, 'e', [0, 0, 0]) + X.hk(S, t, EY.IN + 0.05, 0.6, 3, 'e', [0, 150, 0]) + X.hk(S, t, Q.STRIKE, 2.2, 9, 'e', [0, 0, 0]) + X.hk(S, t, Q.BURST, 0.9, 2.6, 'e', [0, 3, 0]) + X.hk(S, t, Q.ROAR, 2.2, 1.8, 'b');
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
  X.snd.zkbryt = () => { pks('Thunder', 0.75, { rate: 0.55, len: 3, fade: 2 }); pks('Fly', 0.4, { rate: 0.45, len: 1.6, fade: 1 }); if (hasT()) tone(40, 0, 1.4, 0.16, 'sine', 24); return [90, 30, 60]; };   /* runde 3: han bryter opp gjennom skyene · uværet slår inn i ham */
  X.snd.zkinn = () => { pks('Thunderbolt', 0.45, { rate: 0.6, len: 1.3, fade: 0.8 }); pks('Charge', 0.4, { rate: 0.5, len: 1.2, fade: 0.3 }); return [40, 20, 40]; };
  X.snd.zkfall = () => { pks('Fly', 0.5, { rate: 1.3, len: 0.9, fade: 0.3 }); pks('Charge', 0.4, { rate: 1.1, len: 0.9, fade: 0.2 }); return [30, 30]; };   /* runde 2: kula kommer ned, og den blå eksplosjonen */
  X.snd.zkbom = () => { pks('Explosion', 0.95, { rate: 0.62, len: 4, fade: 3 }); pks('Discharge', 0.6, { rate: 0.55, len: 3, fade: 2.2 }); if (hasT()) { tone(30, 0, 2.8, 0.26, 'sine', 20); tone(70, 0, 1.2, 0.08, 'sawtooth', 28); } return [300, 60, 200]; };
  X.sfx.push('Gust', 'Charge', 'Thunder', 'Explosion', 'Thunderbolt', 'Bolt Strike', 'Fly', 'Discharge');
  const CUES = [[0.1, 'zkvind'], [3.4, 'zkring', 0], [4.4, 'zkring', 1], [5.4, 'zkring', 2], [Q.BANG, 'zksmell', 0], [Q.S1, 'zklyn'], [Q.S2, 'zklyn'], [Q.S3, 'zklyn'], [Q.REAR + 0.4, 'zklad'], [Q.GO, 'zkopp'], [EY.IN, 'zkbryt'], [EY.TOP - 0.2, 'zkinn'], [EY.TOP + 0.4, 'zkinn'], [EY.GO - 0.05, 'zkfall'], [Q.STRIKE, 'zksmell', 1], [Q.STRIKE, 'zkbom'], [Q.BURST, 'zkut'], [Q.ROAR, 'cry']];
  const ENV = { rim: '#7fc8ff', glow: '#000000', fog: '#03040a', glowH: 1, ink: '#03050a' };
  /* lyset på ham: nesten svart, med en smal kant av blått lys, de røde øynene og generatoren. Bare i et blink er han lys. */
  const figLight = (S, t, P, ar) => { const U = K.U(), f = S.f, fl = S.fl || 0, a = upT(t), st = t - Q.STRIKE, ck = ar ? 0 : S.ck || 0, eye = !ar && inEye(t) ? 1 : 0, body = ar ? 0 : st > 0 ? 0.35 * Math.exp(-st / 0.3) : 0, kd = nrm([-0.3, 0.75, 0.6]);
    U.uKey.value.set(kd[0], kd[1], kd[2]); f.set('uKf', kd); U.uRim.value.set(0.2, 0.5, -1).normalize(); U.uRimC.value.setRGB(0.42 + 0.8 * fl + 0.25 * ck, 0.72 + 0.6 * fl + 0.45 * ck, 1.3 + 0.3 * fl + 0.4 * ck); U.uRimK.value = 1;
    const k0 = 0.34 + 0.22 * (S.vx || 0) + (t > Q.STRIKE ? 0.3 : 0) + 1.5 * fl + 1.6 * body + 0.12 * (S.ex || 0) + 0.4 * ck + 0.5 * eye; U.uKeyC.value.setRGB(0.5 * k0, 0.62 * k0, 0.9 * k0 + 0.3 * body); U.uShC.value.setRGB(0.05 + 0.25 * fl + 0.5 * body, 0.065 + 0.32 * fl + 0.7 * body, 0.115 + 0.45 * fl + 1.0 * body);
    f.set('uMul', [0.55, 0.6, 0.66]); f.set('uCrack', min(1.9, 0.15 + (S.tk || 0) + 0.9 * ck) * (ar ? 0.8 : 1)); f.set('uCrackC', '#86d6ff'); f.root.visible = !S.gone && (ar || st < 0 || st > 0.1); };
  G3D.def('c3:644', { len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, mus: { song: 'N.s Dragon', auto: Q.AUTO, bed: 'sfx/natur/zekrom_intro.mp3', next: { fade: 0.6, gap: 0.4, at: 0.2, hit: 2.4 } }, fig: 2, models: ['zekrom'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); mkCoat(T, S); return S; },
    act(S, t, o) { const fly = t >= Q.GO + 0.03 && t < Q.STRIKE; let P; if (fly) { const lk = sm5((t - Q.GO) / 0.34); let sn = null; if (lk < 1) { setZk(S, FPERF(), t, HOME); sn = snapB(S); } P = { blink: 0, hip: [0, flyY(t) + (t < EY.IN ? 1.2 : 0), 0] }; const G0 = setFly(S, { p: P.hip, psi: t < EY.IN ? -0.7 : mix(0.35, -0.2, sm5((t - EY.IN) / 2.4)), bp: t < EY.IN ? -4 : flyP(t), roll: 0, o: flyO(t), k: flyT(t), u: t < EY.IN ? 1 : flyUp(t) }, t); if (sn) mixB(S, sn, lk); P.hip = G0.toW(G0.Pabs('Spine1')); } else P = setZk(S, FPERF(), t, HOME);
      const G = S.G; S.P = P; S.hipW = P.hip; S.ck = coatK(t); S.jnt = ['Tail', 'Hips', 'Spine2', 'Neck', 'Head', 'LArm', 'RArm', 'LForeArm', 'RForeArm', 'LHand', 'RHand', 'LLeg', 'RLeg', 'LFeeler2', 'RFeeler2'].map(n => G.at(n)); coat(S, S.ck, coatF(t), fly ? (t > EY.GO ? [0, 1, 0] : t < EY.IN + 0.6 ? [0, -1, 0] : [0, 1, 0]) : [0, 1, 0], fly && (t > EY.GO || t < EY.IN + 0.6) ? 2.6 : 0.9); S.tur = G.pt('Tail', 0, -0.2, -2.6); TU = S.tur; S.spc = '#8fd0ff'; S.crest = G.pt('Head', 0, 1.2, 0.4); HD = G.pt('Head', 0, 0.35, 0.5); stage(S, t, 0); figLight(S, t, P, 0); eyes(S, P, 1 + 0.6 * (S.fl || 0));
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
      ring([0, 3, 0], Q.GO, 0.5, 18, 12); if (inEye(t)) ring([0, 150, 0], EY.IN + 0.05, 0.6, 46, 11); if (S.er) { S.er.sjokk(P, 16); S.bb.sjokk(P, 10); } ring([0, 2, 0], Q.STRIKE, 0.9, 60, 14); ring([0, 4, 0], Q.BURST, 0.7, 40, 10);
      if (st > 0 && st < 1.6) { const p = K.proj(0, 3, 0); if (p.z < 1) { const d = max(4, Math.hypot(cp.x, cp.y - 3, cp.z)); C.blob(p.x, p.y, min(240, 16 * 384 * zf / d), '#6cb0ff', 0.16 * Math.exp(-st / 0.4) * (1 - Math.exp(-(st + 0.02) / 0.05)), 1); } } } };
  /* ---------- Den gamle filmen bak en nøkkel: G3D.alt[644] = 'gammel' (live: &gammel=gammel) spiller runde 2 (c3/644r2.js) i stedet. Fila hentes bare da. ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f644 = X.f644 || {}; X.r644 = (ver, d) => { X.f644[ver] = grab('c3:' + ver + '_644', d); };
  const altV = () => /gammel|r2/.test(alt()) ? 'r2' : '', altJ = {}, altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f644[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '644' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 644' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:644', REG), draw0 = F.draw, pre0 = F.pre, old = () => { const v = altV(); return v && X.f644[v] && G3D.isReady('c3:' + v + '_644') ? X.f644[v] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_644')) : pre0(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(t, P, cur) : draw0(t, P, cur); };
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues : CUES; }, configurable: true }); }

  /* ---------- Arenaen i kampen ('c3:644a'): tårntoppen slik filmen slutter. Krateret gløder under ham, rillene i gulvet lyser svakt, virvelen går over tårnet, og
     tindene som ble truffet, gløder ennå. Ingenting står bak ham: bare himmelen og muren langt bak. Når stedet slår til, blusser rillene og skyene. ---------- */
  const AHOME = [0, 0, 0], ACAM = [3.4, 2.5, 21, 0, 6.5, 0, 60];
  if (typeof ARENA !== 'undefined') ARENA.def(644, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.6, '#070b18'); gr.addColorStop(1, '#0a1020'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      const gf = g.createLinearGradient(0, 236, 0, 384); gf.addColorStop(0, '#1a1810'); gf.addColorStop(1, '#0a0a08'); g.fillStyle = gf; g.fillRect(0, 236, 512, 148); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Thunder']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(644, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV,
    cam: f => ({ fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S, 1); return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2) : 0; stage(S, Q.LEN + 4 + (t % 600), 1); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.bm.visible = false;
      S.GU.uPu.value.z = 0.3 + 0.25 * rg + 0.9 * zap; S.GU.uCr.value.y = 0.25 + 0.3 * rg + 0.8 * zap; S.SK.uSk.value.set(0, -0.3, 0, 0.5 * zap); S.LU.uFl.value.set(0, 60, -30, 1.2 * zap); S.zap = zap; S.rg = rg; },
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, rg = S3.rg || 0;
      C.lightSet({ amb: C.blend('#7a8ab8', '#8896c6', rg), sat: 0.95, lift: '#04060e', lights: [{ col: '#9fd8ff', a: 0.5 + 0.3 * zap + 0.08 * rg, h: 0.4 }],   /* rf1: nøkkellyset forfra (før a 0,14, amb #5a6a94) */ rim: [{ col: '#9fdcff', dx: 0.4, dy: 0.8, a: 0.7 }, { col: '#6ab8ff', dx: -0.4, dy: -0.7, a: 0.3 + 0.25 * rg + 0.3 * zap }],
        me: { amb: '#56648c', sat: 0.96, lights: [{ col: '#8fd0ff', a: 0.12 + 0.3 * zap, h: 0.6, top: 1 }], rim: [{ col: '#bfe6ff', dx: 0.4, dy: -1, a: 0.5 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 58 * As.fk, { a: 0.6, col: '#010206', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#020308', sy: 0.2 });
      P.bloom = 0.32 + 0.2 * zap; P.bloomT = 0.62; P.vig = 0.4 + 0.1 * rg; P.vigc = '#010204'; P.grain = 0.03; P.grade = { tint: '#e6f0ff', sat: 1.0, con: 1.03, lift: '#010307', exp: 1 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.2 * zap; } });
})();
