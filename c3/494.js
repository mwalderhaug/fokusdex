'use strict';
/* Fokusdex – Victini i 3D (v3 «Seierssprettet», bygget av Fable 15.12 etter work/raids3d/victini/til_fable.md og bevegelseskortet). Hentes av G3C.load(494).
   'c3:494'  introen. Liberty Garden i gyllen time. Victini står på en stein i gresset og spiser en makron. Den ser oss, blir glad, hopper, flyr bort til oss og
             slår ut armene. Så svever den tilbake til steinen, lukker øynene, og V-en på hodet begynner å gløde: V-create. Den lader i en glødende kule, flammer
             reiser seg i en ring i gresset, kjempe-V-en slår ut, og den stormer ut over sjøen inne i V-en av ild, går i en bue foran sola og kommer tilbake
             over hodene våre. Til slutt daler den ned i gresset foran oss med sot på kinnet og gjør V-tegnet.
   'c3:494a' arenaen i kampen: gresset ved steinen slik filmen sluttet, med fyret og sola bak.
   1 enhet = 1 m. Steinen står i origo med toppen på y = YS, gresset rundt er y ≈ 0 og havet ligger på SEA. Kameraet i kampen ser mot −z (mot sjøen og sola).
   Victini er HT = 0,62 m fra tå til øretupp (0,4 m i Pokédex uten ørene).
   KROPPEN: modellen (3DS) har ingen animasjoner og står i T-pose. Alt skrives her fra tallene i bevegelseskortet (work/raids3d/victini/bevegelse_kort.md, runde 2):
   den går aldri, den svever og hopper; tomgangen er «sett seg – hvil – sprett opp» på 1,33 s; hoppene går raskt opp og daler ned uten klem; hodet leder med 2–3 bilder;
   ørene er stive (det er hodet som vipper). Flammen på pannen (AuraSkin) og gløden i V-en (BodyB) er modellens egne flater, skjult til den lader.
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
  const Q = { SEE: B(8) - 0.2, CUTB: B(8), SATS: B(10) - 0.3, HOP: B(10), LAND1: B(13), FLY: B(13) + 0.16, POSE: B(16), BACK: B(18), CUTC: B(20), LAND2: B(21), EYES: B(21) + 0.3, GLOW: B(22),
    LIFT: B(24), RING: B(26), BROW: B(28), BIGV: B(30), GATHER: B(31), GO: B(32), CUTD: B(35), APEX: B(40), CUTE: B(48), LAND3: B(51), NAME: B(56), LEN: 21.5 };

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
  const Y0 = 50 * RAD;                               /* den står vendt mot høyre for kameraet mens den spiser */
  const CAMA = [-0.95, 0.5, 1.55], CAMB = [0.22, 0.46, 3.05], CAMC = [0.42, 0.5, -3.0], CAMD = [1.3, 0.62, 2.6], CAME = [0.38, 0.2, 3.25];
  const PP = [0.1, 0.5, 1.55];                       /* der den stopper foran oss (føttene) */
  const L3 = [-0.15, 0, 1.2];                        /* der den lander til slutt */
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  const YB = yawTo(ST, CAMB), YP = yawTo(PP, CAMB), YC = yawTo(ST, CAMC), YE = yawTo(L3, CAME);

  /* ---------- FIGUREN ---------- */
  const mkFig = (K, T, S) => { const gl = K.model('victini'); if (!gl) throw new Error('victini.glb mangler i pakken');
    const f = K.figure(gl, {}); S.scene.add(f.root); S.figs.push(f); S.f = f;
    f.root.traverse(q => { if (q.isMesh) { if (q.userData.mn === 'AuraEf') S.aura = q; else if (q.userData.mn === 'BodyB1') S.vglow = q; } });
    if (S.aura) S.aura.visible = false; if (S.vglow) S.vglow.visible = false;
    /* målene i hvile: figuren skaleres så øretuppen står HT over sålen */
    f.clear(); f.apply(); f.root.updateWorldMatrix(true, true); const wp = n => f.bones[n].getWorldPosition(new T.Vector3());
    const ear = wp('EndLEar').y, toe = min(wp('EndLToe').y, wp('LToe').y, wp('LFoot').y) ; S.sc = HT / (ear - toe + 0.02 * (ear - toe)); f.root.scale.setScalar(S.sc);
    S.R = X.rig(f); S.ik = FX.fot(f, { bein: [['LThigh', 'LFoot', 'LToe'], ['RThigh', 'RFoot', 'RToe']], pol: [[0.25, 0, 1], [-0.25, 0, 1]], rig: S.R });
    S.AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    /* benenes plass i hvile, i figurens ramme (skalert): til føttene, hendene og kroppens midtpunkt */
    S.B0 = {}; for (const n in S.R.B) { const p = S.R.pos(n); S.B0[n] = [p.x * S.sc, p.y * S.sc, p.z * S.sc]; }
    return f; };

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

  /* ---------- STEDET (midlertidig: flat bakke, steinen og en enkel himmel; det ekte stedet kommer under) ---------- */
  const place = (T, S) => { const addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; S.scene.add(q); return q; };
    S.sky = addM(new T.SphereGeometry(400, 32, 20), K.shader(VSD, `varying vec3 vW; void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y; vec3 c = mix(vec3(.98, .78, .55), vec3(.42, .55, .82), smoothstep(-.02, .5, h)); if (h < 0.) c = vec3(.16, .34, .4); gl_FragColor = vec4(c, 1.); }`, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    S.gnd = addM(new T.PlaneGeometry(200, 200).rotateX(-PI / 2), K.shader(VSD, `varying vec3 vW; ${CO} void main(){ vec3 c = mix(vec3(.3, .46, .16), vec3(.42, .56, .2), vn(vW.xz * 3.)); gl_FragColor = vec4(mix(c * (uShC + uKeyC * .7), uFogC, fogK(vW)), 1.); }`, {}));
    S.mRock = K.rockMat({ a: '#6a6258', b: '#9a9080', lv: 0, hot: 0, top: 0.2, ck: 0.6, tint: [0.3, 0.26, 0.2], str: 0.25 });
    { const m = K.boulder(0.62, 7, { d: 3, j: 0.14, sx: 1.1, sz: 0.95, cap: 0.5, mat: S.mRock }); m.position.set(0, YS - 0.5, 0); m.frustumCulled = false; S.scene.add(m); S.rock = m; } };

  /* ---------- SKUESPILLET ---------- */
  const STAND = { aL: [-0.72, 0.18, 0], aR: [-0.72, 0.18, 0], eL: [0.25, 0], eR: [0.25, 0], wL: [0.25, 0, 0], wR: [0.25, 0, 0], fL: 0.1, fR: 0.1 };
  const actFig = (S, t) => { const f = S.f, W = dbg(); S.R.reset();
    const b = W.body || { p: [0, YS, 0], yaw: 0, pitch: 0, roll: 0 }; f.root.position.set(b.p[0], b.p[1], b.p[2]); f.root.rotation.set(b.pitch || 0, b.yaw || 0, b.roll || 0, 'YXZ');
    const P = W.pose ? mixP(POSE0, W.pose, 1) : mixP(POSE0, STAND, 1); applyPose(S, P); face(S, W.eye || 'open', W.mouth || 'smile');
    f.set('uMul', [1, 1, 1]); };

  const ENV = { rim: '#ffd9a0', glow: '#000000', fog: '#f0c8a0', glowH: 1, ink: '#3a1c14' };
  const stage = (S, t) => { const U = K.U(); U.uFog.value.set(60, 400, 0.6); U.uKeyC.value.setRGB(1.06, 0.98, 0.86); U.uShC.value.setRGB(0.6, 0.56, 0.66); U.uKey.value.set(-0.5, 0.6, 0.6).normalize(); U.uRim.value.set(-0.37, 0.25, -0.92).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; };

  G3D.def('c3:494', { get live() { return !!dbg().live; }, len: Q.LEN, hold: 1, R: Q.NAME, at: 127.79, fig: 2, models: ['victini'], edge: null, env: ENV,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; S.fx = FX.kit(T, S); place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { S.fx.bilde(t); stage(S, t); actFig(S, t); },
    shots: [[0, (S, u, a, t) => { const W = dbg(), c = W.cam || [0.9, 0.85, 2.0, 0, 0.72, 0, 30]; K.near(0.08); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.sky.position.copy(K.camPos()); S.post.vig = 0.2; }]] });
  X.reg('c3:494', { spid: 494, cues: [], look(S, t, P, q) { P.bloom = 0.25; P.bloomT = 0.75; P.vig = 0.15; P.grade = { tint: '#fff4e6', sat: 1.08, con: 1.02, exp: 1 }; } });
})();
