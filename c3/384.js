'use strict';
/* Fokusdex – Rayquaza i 3D (steg 4.4, Fable 2.12; tredje utgave, etter Jazz: «Ja, start på nytt», og work/FABLE.md). Hentes av G3C.load(384).
   'c3:384'  introen «Kjølvannet»: en flyfilm. Filmens t = 0 er PRE sekunder før kamplåta (def.at = −PRE). Noe spretter mot oss over skyhavet som en stein på vann (låtas fire
             slag), og går over toppen av tårnet i smellet. Så flyr vi med ham: han pløyer skyhavet, legger seg i en bue med hele kroppen i bredden, går gjennom en skykløft
             med en rull, opp langs et skytårn og helt opp der himmelen er svart. Der henger han vektløs, og stuper: nedslaget blåser skyhavet bort i en stor ring rundt tårnet,
             så havet langt under synes. Han kommer opp langs tårnet fra dypet og brøler på toppen.
   'c3:384a' arenaen i kampen: toppen av tårnet i klar luft, med skyveggen i det fjerne og havet langt under.
   De gamle utgavene (uværet, Air Lock, strålen opp, stupet mot linsa) ligger bak nøklene 'v1' og 'v2' i G3D.alt[384] (c3/384v1.js og c3/384v2.js, hentes bare da).
   1 enhet = 2,5 m. Toppen av tårnet er y = 0 i origo (radius 15), skyhavet ligger rundt y = −18, havet på −520. Kameraet i kampen ser mot −z. Han er 61 m lang her.
   KROPPEN: modellen (3DS) er en rett stang uten animasjoner. Hodet følger én bane gjennom hele filmen (PATH), og kroppen legges ledd for ledd på banen bak hodet. Den
   slynger seg langs banen (bølgen står i rommet), halen slenger ut i svingene, ryggen krenger, og skuespillet (blikket, nakken, armene, kjeven) er fjærer.
   Det som er bygget og det som er åpent: work/raids3d/rayquaza/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], perp = (u, t) => { const d = dot(u, t); return [u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]; };

  /* ---------- Tidene (filmens klokke; kamplåta starter på PRE) ---------- */
  const PRE = 3.0, s2t = s => PRE + s;
  const Q = { H: [0.27, 1.53, 2.76, 3.99].map(s2t), SMELL: s2t(5.20), B: [6.46, 7.67, 8.90].map(s2t), HERO: s2t(10.12), CAN: s2t(15.0), ROLL: s2t(18.7), CLIMB: s2t(20.0), TOP: s2t(25.0),
    STAIR: [26.10, 26.71, 27.33, 27.95].map(s2t), DIVE: s2t(28.55), HIT: s2t(29.78), RISE: s2t(31.0), SETTLE: s2t(34.70), ROAR: s2t(37.16), NAME: s2t(38.39) };
  Q.LEN = Q.NAME + 1.4;

  /* ---------- Målene ---------- */
  const SC = 1.0, RP = 15, CY = -18, SEAY = -520, GRAV = 9.81 / 2.5, JAW = 0.95;   /* figurens skala; plattformens radius; skyhavets midthøyde; havet langt under; tyngden i enheter */
  const SUN = nrm([0.42, 0.52, -0.74]), D0 = [0.64, 0.77], I0 = [58, -175], APX = [34, 1500, -150];   /* sola; retningen han kommer i (x, z); der stupet slår ned i skyhavet; toppen av stigningen */
  const shaftR = y => 13.4 + 16.6 * c01((-2.7 - y) / 517);   /* tårnets radius i høyden y */
  /* skytårnene han flyr mellom og opp langs: [x, z, radius, høyde over skyhavet] */
  const TWR = [[-391, 324, 150, 250], [-686, 649, 170, 300], [-838, 523, 180, 330], [-640, -70, 230, 560], [120, 1150, 240, 380]];

  /* ---------- Banen: en glatt kurve (sentripetal Catmull–Rom) gjennom veipunkter, med oppslag etter buelengden ---------- */
  const mkPath = W => { const n = W.length, P = [sub(mul(W[0], 2), W[1])].concat(W, [sub(mul(W[n - 1], 2), W[n - 2])]), SUB = 14, tab = [0], sk = [0];
    const ev = (i, u) => { const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3], t0 = 0, t1 = t0 + Math.sqrt(len(sub(p1, p0))) + 1e-6, t2 = t1 + Math.sqrt(len(sub(p2, p1))) + 1e-6, t3 = t2 + Math.sqrt(len(sub(p3, p2))) + 1e-6, t = mix(t1, t2, u);
      const L = (a, b, ta, tb) => { const k = (t - ta) / (tb - ta); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
      const a1 = L(p0, p1, t0, t1), a2 = L(p1, p2, t1, t2), a3 = L(p2, p3, t2, t3), b1 = L(a1, a2, t0, t2), b2 = L(a2, a3, t1, t3); return L(b1, b2, t1, t2); };
    let prev = W[0], Lt = 0; for (let i = 0; i < n - 1; i++) { for (let j = 1; j <= SUB; j++) { const q = ev(i, j / SUB); Lt += len(sub(q, prev)); tab.push(Lt); prev = q; } sk.push(Lt); }
    const d0 = nrm(sub(ev(0, 0.02), W[0])), d1 = nrm(sub(W[n - 1], ev(n - 2, 0.98)));
    const at = s => { if (s <= 0) return add(W[0], mul(d0, s)); if (s >= Lt) return add(W[n - 1], mul(d1, s - Lt));
      let lo = 0, hi = tab.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m] <= s) lo = m; else hi = m; }
      const g = lo + (s - tab[lo]) / (tab[hi] - tab[lo]), i = min(n - 2, floor(g / SUB)); return ev(i, (g - i * SUB) / SUB); };
    return { at, L: Lt, sk, dir: (s, h) => nrm(sub(at(s + (h || 0.25)), at(s - (h || 0.25)))) }; };
  /* En voksende funksjon gjennom nøklene [t, v] (Fritsch–Carlson): farten går gjennom hver nøkkel og snur aldri */
  const mono = keys => { const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
    for (let i = 0; i < n; i++) m.push(keys[i][2] != null ? keys[i][2] : i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return t => { if (t <= keys[0][0]) return keys[0][1] + m[0] * (t - keys[0][0]); if (t >= keys[n - 1][0]) return keys[n - 1][1] + m[n - 1] * (t - keys[n - 1][0]);
      let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };

  /* ---------- Hodets bane gjennom hele filmen (M: buelengden ved navngitte veipunkter) ---------- */
  const WP = [], M = {}; const wp = (p, name) => { WP.push(p); if (name) M[name] = WP.length - 1; };
  const on0 = (d, y) => [-0.6 - D0[0] * d, y, 0.5 - D0[1] * d];   /* et punkt på linja han kommer langs, d enheter før tårnet */
  /* A: steinspretten. Fire nedslag i skyhavet, nærmere og nærmere, og så rett over toppen av tårnet */
  wp(on0(2900, 520)); wp(on0(2350, 230)); wp(on0(2050, 60)); wp(on0(1900, -13), 'i1'); wp(on0(1795, 56)); wp(on0(1662, 90)); wp(on0(1530, 56)); wp(on0(1425, -13), 'i2'); wp(on0(1320, 50)); wp(on0(1187, 80)); wp(on0(1055, 50));
  wp(on0(950, -13), 'i3'); wp(on0(845, 44)); wp(on0(712, 70)); wp(on0(580, 44)); wp(on0(475, -13), 'i4'); wp(on0(385, 26)); wp(on0(265, 42)); wp(on0(140, 25)); wp(on0(50, 8.5)); wp(on0(0, 4.3), 'pass'); wp(on0(-24, 4.8)); wp(on0(-60, 1)); wp(on0(-100, -7));
  /* B: han pløyer skyhavet: tre stup gjennom skyryggene på taktslagene */
  wp(on0(-128, -12)); wp(on0(-160, -17), 'p1'); wp(on0(-198, -9)); wp(on0(-238, -5)); wp(on0(-280, -11)); wp(on0(-315, -17), 'p2'); wp(on0(-352, -9)); wp(on0(-392, -5)); wp(on0(-435, -11)); wp(on0(-470, -17), 'p3'); wp(on0(-510, -9));
  /* C: i en bue rundt tårnet (venstresving): opp av skyene med hele kroppen i bredden, og inn mellom skytårnene */
  { const ring = (deg, r, y, name) => wp([cos(deg * RAD) * r, y, sin(deg * RAD) * r], name);
    ring(56.5, 556, 4); ring(62, 600, 17, 'her'); ring(70, 652, 27); ring(80, 700, 30); ring(90, 724, 29); ring(100, 728, 25); ring(110, 722, 16); ring(120, 716, 6, 'can'); ring(129, 712, 2); ring(138, 716, 5); ring(146, 730, 10, 'rol'); ring(153, 760, 8); ring(160, 790, 4); ring(167, 800, 6, 'cli'); }
  /* D: opp langs det største skytårnet, ut gjennom toppen, og i en bue helt opp der himmelen er svart */
  wp([-744, 40, 118]); wp([-730, 150, 92]); wp([-711, 330, 58]); wp([-676, 590, -4]); wp([-628, 800, -62], 'ut'); wp([-500, 1060, -112]); wp([-330, 1290, -138], 'hi'); wp([-170, 1430, -147]); wp([-60, 1488, -150]); wp(APX, 'apx'); wp([43.5, 1498, -153]); wp([50, 1491, -157]); wp([53.6, 1479.5, -161]); wp([55.6, 1461, -165]);
  /* E: stupet. Rett ned i skyhavet bak tårnet, dypt under, og så i en spiral opp rundt tårnet og over kanten */
  wp([57, 1380, -169]); wp([58.5, 1150, -172]); wp([58.5, 600, -174]); wp([58, 120, -175]); wp([I0[0], -14, I0[1]], 'imp'); wp([58, -130, -175]); wp([62.5, -179.7, -166.2]); wp([75.2, -221.9, -141]); wp([94.3, -250.1, -103.4]); wp([116.7, -260, -59], 'dyp');
  const SPA = -26.85 * RAD, SPT = 1.8607;   /* spiralen: starter der uttrekket slutter, og ender bak tårnet (270 grader) */
  { const N = 21; for (let i = 1; i <= N; i++) { const u = i / N, a = SPA + u * TAU * SPT, y = mix(-260, -3, Math.pow(u, 0.9)), r = mix(131, shaftR(y) + 3.4, sm5(u / 0.45)); wp([cos(a) * r, y, sin(a) * r], i === 9 ? 'spi' : i === N ? 'rim' : null); } }
  [[7.4, 0.2, -14.4], [9.4, 2.0, -11.6], [9.2, 3.0, -7.9], [8.6, 3.2, -3.2], [7.2, 3.1, 1.6], [3.6, 3.0, 5.2], [-1.8, 3.1, 6.0], [-5.8, 3.5, 3.2], [-6.6, 4.4, -1.4], [-4.2, 5.8, -4.6], [-0.4, 7.4, -4.4], [1.8, 8.7, -2.0], [1.6, 9.3, 0.4]].forEach(q => wp(q)); wp([0.6, 9.4, 2.0], 'slutt');
  const PATH = mkPath(WP); for (const k in M) M[k] = PATH.sk[M[k]];
  const SH = mono([[0, M.i1 - 1250], [Q.H[0], M.i1], [Q.H[1], M.i2], [Q.H[2], M.i3], [Q.H[3], M.i4], [Q.SMELL, M.pass], [Q.B[0], M.p1], [Q.B[1], M.p2], [Q.B[2], M.p3], [Q.HERO, M.her], [Q.CAN, M.can], [Q.ROLL, M.rol], [Q.CLIMB, M.cli], [Q.TOP, M.hi],
    [Q.STAIR[0], M.apx - 40], [Q.STAIR[1], M.apx - 15], [Q.STAIR[2], M.apx + 2], [Q.STAIR[3], M.apx + 14], [Q.DIVE - 0.1, M.apx + 24, 14], [Q.HIT, M.imp], [Q.HIT + 0.7, M.dyp], [Q.RISE + 0.5, M.spi], [Q.SETTLE - 0.05, M.rim], [Q.ROAR - 0.9, M.slutt - 1.2, 2.2], [Q.ROAR - 0.3, M.slutt, 0]]);
  const speed = t => (SH(t + 0.02) - SH(t - 0.02)) / 0.04, headAt = t => PATH.at(SH(t));

  /* ---------- Midtlinja på tiden t: banen bak hodet, og kroppens egen bølge. Bølgen går bakover langs KROPPEN (ikke i rommet: da vugget hodet sju ganger i sekundet i
     fart), null ved hodet og størst mot halen, langsom når han henger stille og raskere i fart. Halen slenger ut i svingene. ---------- */
  const LB = 24.4, WV = { lam: 19, lam2: 27 };
  const sliK = u => (1 - 0.75 * sm5((u - M.i1 + 500) / 300) * (1 - sm5((u - M.pass - 40) / 60))) * (1 - 0.85 * sm5((u - M.apx - 20) / 60) * (1 - sm5((u - M.dyp) / 60))) * (1 - 0.8 * sm5((u - M.rim + 4) / 14));   /* lite i steinspretten og i stupet (en pil), og der han legger seg til rette */
  /* bølgens fase er et integral av takten (0,16 Hz i ro, 0,7 Hz i fart), så den aldri hopper når farten skifter */
  const PHT = (() => { const dt = 1 / 30, n = Math.ceil((Q.LEN + 3) / dt), a = new Float64Array(n + 1); for (let i = 0; i < n; i++) { const v = abs((SH((i + 0.5) * dt + 0.02) - SH((i + 0.5) * dt - 0.02)) / 0.04); a[i + 1] = a[i] + dt * mix(0.16, 0.7, sm5(v / 70)); } return t => { const x = c01(t / (n * dt)) * n, i = min(n - 1, floor(x)); return mix(a[i], a[i + 1], x - i); }; })();
  const center = (t, o) => { o = o || {}; const sh = SH(t), v = abs(speed(t)), amp = mix(1.9, 1.25, sm5(v / 70)) * (1 - 0.45 * sm5((v - 250) / 500)), hint = o.hint || [0, 1, 0], sl = min(1, v * v * 0.00012), ph0 = TAU * PHT(t);
    return s => { const u = sh - s, p = PATH.at(u), tg = PATH.dir(u, 0.5); let w1 = perp(hint, tg); const l1 = len(w1); w1 = l1 > 0.05 ? mul(w1, 1 / l1) : nrm(perp([0, 0, 1], tg)); const w2 = cross(tg, w1);
      const env = sm5((s - 1.2) / (0.42 * LB)) * (0.62 + 0.38 * s / LB) * amp * sliK(u), b1 = env * sin(TAU * s / WV.lam - ph0), b2 = env * 0.5 * sin(TAU * s / WV.lam2 - ph0 * 0.83 + 1.1);
      let q = [p[0] + w1[0] * b1 + w2[0] * b2, p[1] + w1[1] * b1 + w2[1] * b2, p[2] + w1[2] * b1 + w2[2] * b2];
      /* halen slenger ut i svingene (overskuddet): bort fra svingens sentrum, mest ytterst */
      if (s > 2 && sl > 0.02) { const ta = PATH.dir(u + 3, 0.5), tb = PATH.dir(u - 3, 0.5), cv = mul(sub(ta, tb), 1 / 6), cl = len(cv), k = min(3.2, cl * 240) * sl * (s / LB) * (s / LB); if (cl > 1e-5) q = add(q, mul(cv, -k / cl)); }
      if (o.bend) q = add(q, o.bend(s, t)); return q; }; };

  /* ---------- Skuespillet som fjærer: målene er rene trinn i tiden med en grunn hver, og fjærene (X.follow) lager bevegelsen. Blikket leder, nakken følger, armene sist. ---------- */
  const stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0;
  const TGT = { cam: t => stp(t, Q.HERO + 1.5, Q.HERO + 3.3) + stp(t, Q.SETTLE + 0.2, Q.ROAR - 0.9),   /* et blikk bort på oss som flyr ved siden av; og når han har lagt seg til rette */
    ned: t => stp(t, Q.STAIR[0] + 0.2, Q.DIVE - 0.2),                                              /* helt oppe: han ser ned på tårnet */
    home: t => stp(t, Q.ROAR - 0.9),                                                               /* mot din Pokémon */
    rpre: t => stp(t, Q.ROAR - 0.85, Q.ROAR - 0.03), roar: t => t >= Q.ROAR ? (t < Q.NAME + 0.5 ? 1 : 0.65) : 0,
    jaw: t => t >= Q.ROAR - 0.045 ? (t < Q.NAME - 0.3 ? 1 : 0.14) : 0.55 * stp(t, Q.SMELL - 0.5, Q.SMELL + 0.25) + 0.2 * stp(t, Q.DIVE + 0.3, Q.HIT) };
  const SPG = { cam: X.follow(TGT.cam, { f: 1.0, z: 0.85, t0: Q.HERO }), cam2: X.follow(TGT.cam, { f: 0.6, z: 0.85, t0: Q.HERO }), ned: X.follow(TGT.ned, { f: 0.8, z: 0.9, t0: Q.TOP }), ned2: X.follow(TGT.ned, { f: 0.5, z: 0.9, t0: Q.TOP }),
    home: X.follow(TGT.home, { f: 1.2, z: 0.75, t0: Q.SETTLE }), home2: X.follow(TGT.home, { f: 0.7, z: 0.8, t0: Q.SETTLE }), rpre: X.follow(TGT.rpre, { f: 2.0, z: 0.8, t0: Q.ROAR - 1.6 }),
    roar: X.follow(TGT.roar, { f: 3.6, z: 0.42, t0: Q.ROAR - 0.5 }), neck: X.follow(TGT.roar, { f: 2.1, z: 0.5, t0: Q.ROAR - 0.5 }), jaw: X.follow(TGT.jaw, { f: 7, z: 0.7, t0: Q.SMELL - 1 }) };
  /* armene: lagt bakover i fart, åpne og vektløse helt oppe, tett inntil i stupet, ut i brølet; hver arm sin egen fjær */
  const armT = t => { const v = abs(speed(t)), fast = sm5((v - 12) / 50), top = stp(t, Q.STAIR[0] - 0.3, Q.DIVE - 0.1), ro = t >= Q.ROAR ? 1 : 0, pre = TGT.rpre(t), dr = 0.07 * X.noise(t, 31, 0.3);
    return [1.3 * fast * (1 - top) + 0.25 * (1 - fast) - 0.35 * top - 0.25 * ro + dr, 0.1 * (1 - fast) + 0.4 * top + 0.55 * ro + 0.3 * pre, -0.5 * (1 - fast) - 0.3 * top - 0.35 * ro - dr]; };
  const ARM = [X.follow(armT, { f: 2.2, z: 0.5, t0: 0 }), X.follow(armT, { f: 1.8, z: 0.56, t0: 0 })];
  /* rullen i skykløfta (én hel omdreining om sin egen bane, som en korketrekker: hodet først, halen sist) */
  const rollAt = (t, s) => TAU * sm5((t - s * 0.012 - Q.ROLL + 0.25) / 1.15);

  /* ---------- Skyhavet (3D, mykt): én flate løftet av støy i store kupler, med skytårn (uTw), ringer fra nedslag (uRg), kjølvannet hans (uWk: en renne med valker),
     skyggen hans (uSh) og hullet stupet slår (uEc, uL.z = radien, uL.w = hvor høyt veggen rundt reiser seg). Flaten følger kameraet (uCen), så den er fin der vi er. ---------- */
  const CLH = `uniform vec4 uL, uM; uniform vec3 uEc; uniform vec4 uTw[5]; uniform vec4 uRg[5]; uniform vec4 uWk[12]; uniform float uWkOn, uTwOn;
float bil2(vec2 p, float k){ float x = abs(vn(p) * 2. - 1.); return 1. - mix(pow(x, 1.4), x * x, k); }
float cln(vec2 p){ float dc = length(cameraPosition.xz - p), fp = dc * dc * .0016 / max(abs(cameraPosition.y - uL.x), 3.), l1 = 1. - smoothstep(9., 30., fp), l2 = 1. - smoothstep(3., 10., fp), fk = smoothstep(4., 16., fp); vec2 q = p * uM.x + vec2(uTime * uM.y, uTime * uM.y * .4) + 7.;
  q += (vec2(vn(q * .7 + 3.), vn(q * .7 + 11.)) - .5) * .9; return .54 * bil2(q, fk) + .3 * mix(.62, bil2(q * 2.13 + 5., fk), l1) + .16 * mix(.5, vn(q * 4.7 + 9.), l2); }
float twr(vec2 p){ if (uTwOn < .5) return 0.; float h = 0.; for (int i = 0; i < 5; i++) { vec4 t = uTw[i]; float d = length(p - t.xy); if (d > t.z * 1.6) continue; float e = d + (vn(p * .011 + float(i) * 7.3) - .5) * t.z * .55 + (vn(p * .037 + 3.) - .5) * t.z * .2; h = max(h, t.w * (1. - smoothstep(t.z * .28, t.z, e))); } return h; }
float rgs(vec2 p){ float h = 0.; for (int i = 0; i < 5; i++) { vec4 g = uRg[i]; if (g.w <= 0.) continue; float d = length(p - g.xy), w = 9. + g.z * .07, q = (d - g.z) / w; h += g.w * exp(-q * q); } return h; }
vec2 wkk(vec2 p){ if (uWkOn < .5) return vec2(0.); float tr = 0., rm = 0.; for (int i = 0; i < 11; i++) { vec4 a = uWk[i], b = uWk[i + 1]; vec2 ab = b.xy - a.xy, ap = p - a.xy; float u = clamp(dot(ap, ab) / max(dot(ab, ab), .01), 0., 1.), d = length(ap - ab * u), dp = mix(a.z, b.z, u), q = d / max(mix(a.w, b.w, u), .2); tr = max(tr, dp * exp(-q * q)); rm = max(rm, dp * .42 * exp(-(q - 1.7) * (q - 1.7))); } return vec2(tr, rm); }
float eyK(vec2 p){ return 1. - smoothstep(uL.z, uL.z + uM.w, length(p - uEc.xy)); }
float clh(vec2 p){ vec2 w = wkk(p); float tw = twr(p); return uL.x + uL.y * (cln(p) - .5) * 2. * (1. + tw * .006) + tw + rgs(p) + uL.w * eyK(p) * step(.5, uL.z) - w.x + w.y; }`;
  const CLV = `varying vec3 vW; uniform vec2 uCen;
${CO}
${CLH}
void main(){ vec2 p = position.xz + uCen; vW = vec3(p.x, clh(p), p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const CLF = `varying vec3 vW; uniform vec3 uSun, uLit, uMidC, uShd; uniform vec4 uSh[6]; uniform float uShOn, uLimb, uBl, uBlur;
${CO}
${CLH}
void main(){ vec2 p = vW.xz; float dc = length(cameraPosition - vW), hk = smoothstep(60., 500., cameraPosition.y - uL.x), e = max(1.4, dc * mix(.014, .03, hk));
  float h0 = clh(p), hx = clh(p + vec2(e, 0.)), hz = clh(p + vec2(0., e)), n = cln(p), al = 1.;
  if (uL.z > .5) { al = smoothstep(uL.z - 3., uL.z + 9., length(p - uEc.xy) + (n - .5) * 22.); if (al < .02) discard; }
  vec3 N = normalize(vec3(h0 - hx, e, h0 - hz)), NS = normalize(vec3((h0 - hx) * mix(3.2, 1.1, hk), e, (h0 - hz) * mix(3.2, 1.1, hk))), V = normalize(cameraPosition - vW);
  float steep = 1. - smoothstep(.45, .88, N.y), sv = smoothstep(.05, 1., dot(mix(NS, N, steep), uSun)), ao = mix(smoothstep(.2, .78, n), .72, hk * .75);
  float lit = mix(.05 + .95 * ao * (.32 + .68 * sv), .3 + .7 * sv, steep);
  if (steep > .01) lit *= mix(1., .62 + .38 * bil2(p * .045 + vW.y * .03, 0.) + .2 * bil2(p * .11 + 3. + vW.y * .05, 0.), steep);
  float ek = uL.z > .5 ? eyK(p) : 0.; lit = mix(lit, .52 + .34 * bil2(p * .05 + vW.y * .03, 0.) + .2 * bil2(p * .13 + 3. + vW.y * .05, 0.), ek * .85); float nb = uBlur * (1. - smoothstep(140., 380., dc)); lit = max(mix(lit, .66, uBlur * (1. - smoothstep(25., 120., dc))), .56 * nb);   /* blomkålen i veggene på skytårnene */
  float lk = clamp(lit, 0., 1.); vec3 col = lk < .5 ? mix(uShd, uMidC, lk * 2.) : mix(uMidC, uLit, lk * 2. - 1.);
  col += vec3(.7, 1., .86) * uBl * ek;
  vec2 wk = wkk(p); col = mix(col, mix(uShd * .92, uMidC, nb * .85), clamp(wk.x * .16, 0., .6)); col += uLit * .1 * clamp(wk.y, 0., 2.);
  if (uShOn > .5) { float s = 0.; for (int i = 0; i < 6; i++) { vec2 d = p - uSh[i].xy; s = max(s, uSh[i].w * exp(-dot(d, d) / (uSh[i].z * uSh[i].z))); } col = mix(col, uShd * .86, .42 * s * (1. - .7 * nb)); }
  col += uLit * .1 * pow(max(dot(-V, uSun), 0.), 6.) * (1. - .6 * n);
  if (cameraPosition.y < vW.y - 2.) col = mix(uShd * .75, uLit * .9, .25 + .5 * n);
  if (uLimb > .02) al *= smoothstep(-uLimb + .004, -uLimb - .05, normalize(vW - cameraPosition).y);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)) * al, al); }`;
  const cloudGeo = T => { const NR = 112, NS = 140, g = 1.05, a = 5200 / (Math.pow(g, NR) - 1), pos = [], idx = [];
    for (let i = 0; i <= NR; i++) { const r = a * (Math.pow(g, i) - 1) + 0.5; for (let j = 0; j < NS; j++) { const th = j / NS * TAU; pos.push(cos(th) * r, 0, sin(th) * r); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const p = i * NS + j, q = i * NS + (j + 1) % NS; idx.push(p, q, p + NS, q, q + NS, p + NS); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return geo; };
  const mkCloud = (T, S) => { const V4 = n => Array.from({ length: n }, () => new T.Vector4()), u = { uL: K.uv(new T.Vector4(CY, 10.5, 0, 0)), uM: K.uv(new T.Vector4(0.021, 0.035, 0, 60)), uEc: K.uv(new T.Vector3(I0[0], I0[1], 0)), uCen: K.uv(new T.Vector2()),
      uTw: K.uv(TWR.map(q => new T.Vector4(q[0], q[1], q[2], q[3]))), uTwOn: K.uv(0), uRg: K.uv(V4(5)), uWk: K.uv(V4(12)), uWkOn: K.uv(0), uSh: K.uv(V4(6)), uShOn: K.uv(0), uSun: K.uv(new T.Vector3(...SUN)), uLit: K.uv(K.u3('#fffaf0')), uMidC: K.uv(K.u3('#c6d7f6')), uShd: K.uv(K.u3('#6f8dd6')), uLimb: K.uv(0), uBl: K.uv(0), uBlur: K.uv(0) };
    const m = new T.Mesh(cloudGeo(T), K.shader(CLV, CLF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: true }))); m.frustumCulled = false; m.renderOrder = 1; S.scene.add(m); m.u = u; return m; };
  /* ---------- Skyfjellene (3D, mykt): egne kropper av blomkål, ikke en del av skyflaten. En kule trukket ut til et tårn og løftet av valker i tre størrelser (støy i 3D);
     normalen regnes av formen selv, og de minste valkene lyses langs sola i fragmentet. uTp = x, z, grunnradius, høyde · uTq = formen, valkenes andel av radien, frø ---------- */
  const TW3 = `float rqh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float rqn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mix(mix(rqh(i), rqh(i + vec3(1., 0., 0.)), f.x), mix(rqh(i + vec3(0., 1., 0.)), rqh(i + vec3(1., 1., 0.)), f.x), f.y), b = mix(mix(rqh(i + vec3(0., 0., 1.)), rqh(i + vec3(1., 0., 1.)), f.x), mix(rqh(i + vec3(0., 1., 1.)), rqh(i + vec3(1., 1., 1.)), f.x), f.y); return mix(a, b, f.z); }
float rqb(vec3 p){ return 1. - abs(rqn(p) * 2. - 1.); }`;
  const TWV = `varying vec3 vW, vN; varying float vH; uniform vec4 uTp, uTq;
${TW3}
vec3 twp(vec3 d){ float yn = d.y, ro = pow(max(1. - yn * yn, 0.), uTq.x); vec2 rd = normalize(d.xz + vec2(1e-5, 0.)); vec3 b = vec3(rd.x * ro * uTp.z, yn * uTp.w, rd.y * ro * uTp.z); b.xz += uTp.z * uTq.w * max(yn, 0.) * vec2(sin(yn * 3.1 + uTq.z), cos(yn * 2.3 + uTq.z * 1.7)); vec3 q = b / uTp.z + uTq.z; q += .4 * (vec3(rqn(q * .6 + 17.), rqn(q * .6 + 31.), rqn(q * .6 + 47.)) - .5);
  vec3 n0 = normalize(vec3(rd.x * ro * uTp.w, yn * uTp.z + 1e-3, rd.y * ro * uTp.w)); float lp = .5 * rqb(q * .9) + .3 * rqb(q * 2.1 + 5.) + .2 * rqb(q * 4.7 + 11.); return b + n0 * lp * uTq.y * uTp.z; }
void main(){ vec3 d = normalize(position), t1 = normalize(cross(d, abs(d.y) > .98 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), t2 = cross(d, t1);
  vec3 p0 = twp(d), p1 = twp(normalize(d + t1 * .035)), p2 = twp(normalize(d + t2 * .035)), n = normalize(cross(p1 - p0, p2 - p0)); if (dot(n, p0 * vec3(1., uTp.z / uTp.w, 1.)) < 0.) n = -n;
  vW = p0 + vec3(uTp.x, ${(CY - 14).toFixed(1)}, uTp.y); vN = n; vH = d.y; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const TWF = `varying vec3 vW, vN; varying float vH; uniform vec4 uTp, uTq; uniform vec3 uSun, uLit, uMidC, uShd; uniform float uBlur;
${CO}
${TW3}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW), q = (vW - vec3(uTp.x, ${(CY - 14).toFixed(1)}, uTp.y)) / uTp.z + uTq.z, sq = uSun * .08;
  float b1 = rqb(q * 4.7 + 11.), b1s = rqb((q + sq) * 4.7 + 11.), b2 = rqb(q * 9.5 + 3.), b2s = rqb((q + sq * .5) * 9.5 + 3.);
  float sv = dot(N, uSun) + .8 * (b1 - b1s) + .28 * (b2 - b2s), lit = smoothstep(-.35, .8, sv) * (.55 + .45 * smoothstep(-.1, .45, vH)) * (.8 + .2 * b1); { float dq = length(cameraPosition - vW); lit = max(mix(lit, .62, uBlur * (1. - smoothstep(30., 150., dq))), .56 * uBlur * (1. - smoothstep(120., 340., dq))); }
  vec3 col = lit < .5 ? mix(uShd, uMidC, lit * 2.) : mix(uMidC, uLit, lit * 2. - 1.);
  float rim = pow(1. - max(dot(N, V), 0.), 2.5); col += uLit * rim * (.1 + .7 * pow(max(dot(-V, uSun), 0.), 3.));
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* x, z, største radius, høyde, form. Det første er det han klatrer langs; de seks neste er kløfta (to vegger); så bakteppene. Ingen står i banen hans eller der hullet kommer (sjekk avstanden til banen før et nytt settes ut) */
  const TWRS = [[-640, -70, 135, 650, 0.5], [-339, 429, 125, 320, 0.55], [-493, 280, 135, 400, 0.6], [-467, 744, 130, 360, 0.55], [-644, 606, 135, 440, 0.62], [-786, 469, 125, 350, 0.55], [-936, 250, 130, 320, 0.52],
    [120, 1150, 200, 440, 0.55], [-1500, -1150, 330, 620, 0.58], [-640, -1900, 380, 760, 0.6], [700, -1500, 340, 560, 0.56], [1500, 300, 360, 640, 0.58], [-1900, 500, 380, 700, 0.6], [-1750, -1420, 220, 380, 0.5], [1050, -1250, 240, 330, 0.5]];
  const mkTowers = (T, S) => { const NJ = 72, NS = 64, pos = [], idx = []; for (let j = 0; j <= NJ; j++) { const yn = 1 - 1.32 * j / NJ, ro = Math.sqrt(max(0, 1 - yn * yn)); for (let i = 0; i < NS; i++) { const a = i / NS * TAU; pos.push(cos(a) * ro, yn, sin(a) * ro); } }
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NS; i++) { const a = j * NS + i, b = j * NS + (i + 1) % NS; idx.push(a, a + NS, b, b, a + NS, b + NS); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    return TWRS.map((q, i) => { const m = new T.Mesh(geo, K.shader(TWV, TWF, { uTp: K.uv(new T.Vector4(q[0], q[1], q[2] / 1.45, q[3])), uTq: K.uv(new T.Vector4(q[4], 0.45, 3.7 * i + 1.3, i ? 0.3 : 0)), uSun: K.uv(new T.Vector3(...SUN)), uLit: K.uv(K.u3('#fffaf0')), uMidC: K.uv(K.u3('#c6d7f6')), uShd: K.uv(K.u3('#86a0de')), uBlur: K.uv(0) }, { side: T.DoubleSide }));
      m.frustumCulled = false; S.scene.add(m); return m; }); };
  /* Havet langt under (synes i hullet stupet slår): dypblått med solglitter, og disen tar det */
  const SEAF = `varying vec3 vW; uniform vec3 uSun; uniform float uLimb;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW); vec2 p = vW.xz * .006; float n = fbm(p + uTime * .01); vec3 N = normalize(vec3((fbm(p * 5. + 1. + uTime * .03) - .5) * .5, 1., (fbm(p * 5. + 7. - uTime * .02) - .5) * .5));
  float sp = pow(max(dot(reflect(-V, N), uSun), 0.), 40.), d = length(cameraPosition - vW); vec3 c = mix(vec3(.02, .13, .34), vec3(.05, .3, .52), n) + vec3(1., .95, .8) * sp * .9;
  { float rr = length(vW.xz); c = mix(c, vec3(.86, .93, 1.), smoothstep(54., 30., rr) * (.45 + .55 * fbm(vW.xz * .09 - uTime * .05)) * .85); }
  if (uLimb > .02 && V.y < uLimb + .03) discard;
  gl_FragColor = vec4(mix(c, uFogC, (1. - exp(-d / 3000.)) * .85), 1.); }`;
  /* ---------- Slangen: leddene legges på banen bak hodet, og hvert ben dreies dit neste ledd ligger ---------- */
  const CHAIN0 = ['Head', 'Neck2', 'Neck1', 'Spine2', 'Spine1', 'Waist', 'Hips'].concat(Array.from({ length: 15 }, (_, i) => 'Tail' + (i + 1)));
  const bkey = (B, n) => B[n] ? n : Object.keys(B).find(k => k.replace(/_\d+$/, '') === n);   /* Switch-modellene har løpenummer bak navnet (Head_053) */
  const mkSnake = (T, f, CH, scl) => { const rg = X.rig(f), B = rg.B, SC = scl || 1, CHAIN = (CH || CHAIN0).map(n => bkey(B, n)), P0 = CHAIN.map(n => B[n].p.clone()), NJ = CHAIN.length;
    P0.push(P0[NJ - 1].clone().add(P0[NJ - 1].clone().sub(P0[NJ - 2])));   /* en tenkt halespiss */
    const sig = [0]; for (let k = 0; k < NJ; k++) sig.push(sig[k] + P0[k].distanceTo(P0[k + 1]) * SC);
    const J = Array.from({ length: NJ + 1 }, () => [0, 0, 0]), UP = Array.from({ length: NJ + 1 }, () => [0, 1, 0]), D = Array.from({ length: NJ }, () => new T.Quaternion());
    const m4 = new T.Matrix4(), q0 = new T.Quaternion(), vs = new T.Vector3(), vu = new T.Vector3(), vt = new T.Vector3();
    const basis = (t, u, q) => { const uu = nrm(perp(u, t)), s = cross(uu, t); m4.makeBasis(vs.set(s[0], s[1], s[2]), vu.set(uu[0], uu[1], uu[2]), vt.set(t[0], t[1], t[2])); return q.setFromRotationMatrix(m4); };
    const v3 = v => [v.x, v.y, v.z], U0 = [0, 1, 0];
    /* hvilestillingens ramme per ben (hvor benet peker: mot hodet foran midjen, mot halen bak), snudd én gang */
    const tgt = k => k === 0 ? null : k <= 5 ? k - 1 : k + 1, R0 = CHAIN.map((_, k) => { const a = k === 5 ? v3(P0[3].clone().sub(P0[7])) : k === 0 ? v3(P0[0].clone().sub(P0[1])) : v3(P0[tgt(k)].clone().sub(P0[k])); return basis(nrm(a), U0, new T.Quaternion()).invert(); });
    const par = k => k === 5 ? -1 : k < 5 ? k + 1 : k === 6 ? 5 : k - 1;
    const S = { rg, f, sig, L: sig[NJ], J, UP, head: [0, 0, 1], hup: [0, 1, 0],
      /* cl(σ) → plassen på midtlinja σ bak hodeleddet; o = { hint: opp-retningen, look: dit hodet ser (ellers langs banen), lookW } */
      pose(cl, o) { o = o || {}; const hint = o.hint || U0;
        J[0] = cl(0); let s = 0; for (let k = 1; k <= NJ; k++) { const d = sig[k] - sig[k - 1]; s += d; for (let it = 0; it < 3; it++) s += d - len(sub(cl(s), J[k - 1])); J[k] = cl(s); }
        /* ryggen: opp der det gir mening, ellers båret videre fra leddet foran (ingen vridning gjennom loddrette strekk) */
        const TG = []; for (let k = 0; k <= NJ; k++) { const d = k === 0 ? sub(J[0], J[1]) : sub(J[k - 1], J[k]), l = len(d); TG.push(l > 1e-4 ? mul(d, 1 / l) : TG[k - 1] || [0, 0, 1]); }
        const bk = (o.v || 0) * (o.v || 0) / GRAV; let pu = null;
        for (let k = 0; k <= NJ; k++) { const t = TG[k], a = TG[max(0, k - 2)], b = TG[min(NJ, k + 2)], ds = max(0.6, sig[min(NJ, k + 2)] - sig[max(0, k - 2)]), cv = mul(sub(a, b), 1 / ds), cl = len(cv), ln = cl > 1e-5 ? mul(cv, min(0.4 * bk, 0.7 / cl)) : [0, 0, 0];   /* cv peker mot svingens sentrum; krengingen følger v² · krumningen / g, men dempet og høyst rundt 35° (en slange legger seg ikke over som et fly) */
          const r = perp(add(hint, ln), t), v = len(r), tr = pu ? nrm(perp(pu, t)) : v > 1e-3 ? mul(r, 1 / v) : nrm(perp([0, 0, 1], t));
          const w = pu ? 0.45 * sm5((v - 0.2) / 0.4) : 1; UP[k] = pu ? nrm(mix3(tr, v > 1e-3 ? mul(r, 1 / v) : tr, w)) : tr; pu = UP[k]; }
        if (o.roll) for (let k = 0; k <= NJ; k++) { const an = o.roll(sig[min(k, NJ)]); if (!an) continue; const t = TG[k], u = UP[k], c = cross(t, u), ca = cos(an), sa = sin(an); UP[k] = nrm([u[0] * ca + c[0] * sa, u[1] * ca + c[1] * sa, u[2] * ca + c[2] * sa]); }   /* rullen: ryggen dreies om banen, ledd for ledd */
        const fw = nrm(sub(J[0], J[1])); let hd = fw; if (o.look) hd = nrm(mix3(fw, nrm(sub(o.look, J[0])), o.lookW == null ? 1 : o.lookW)); S.head = hd; S.hup = nrm(perp(UP[0], hd));
        for (let k = 0; k < NJ; k++) { const a = k === 0 ? hd : k === 5 ? nrm(sub(J[3], J[7])) : nrm(sub(J[tgt(k)], J[k])); basis(a, k === 0 ? S.hup : UP[k], D[k]).multiply(R0[k]); }
        rg.reset(); for (let k = 0; k < NJ; k++) { const p = par(k), b = B[CHAIN[k]]; b.d = p < 0 ? D[k].clone() : q0.copy(D[p]).invert().multiply(D[k]).clone(); }
        f.root.position.set(J[5][0] - SC * P0[5].x, J[5][1] - SC * P0[5].y, J[5][2] - SC * P0[5].z); f.root.rotation.set(0, 0, 0); return S; } };
    return S; };

  /* ---------- Himmelen (3D, mykt): dyp blå som mørkner mot senit (ozonlaget), en hard sol, og stjerner høyt oppe ---------- */
  const SKYF = `varying vec3 vW; uniform vec3 uSun, uZen, uMid, uHor; uniform float uStar, uExp, uVeil, uStrat, uLimb;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y + uLimb;
  float sq = uStrat; vec3 c = mix(uHor, mix(uMid, vec3(.03, .08, .3), sq), smoothstep(-.02, mix(.26, .1, sq), h)); c = mix(c, mix(uZen, vec3(.004, .008, .03), sq), smoothstep(mix(.3, .06, sq), mix(.98, .5, sq), h));
  c += vec3(.1, .9, .6) * sq * .16 * exp(-pow((h - .07) / .03, 2.)) * (.7 + .3 * vn(vec2(atan(d.z, d.x) * 9., uTime * .15)));   /* ozonlaget skimrer */ c += uHor * exp(-abs(h) * 14.) * .16;
  { vec2 cq = d.xz / (abs(d.y) + .22) * vec2(1.1, 2.6) + vec2(3., 1.); float ci = smoothstep(.5, .86, fbm(cq + .5 * vec2(vn(cq * .6), vn(cq * .6 + 5.)))) * smoothstep(.04, .3, h) * (1. - uStrat); c = mix(c, vec3(.9, .95, 1.), ci * .26); }
  if (uLimb > .02 && h < 0.) { vec2 pq = d.xz / max(-d.y, .08) * 1.1; vec3 pl = mix(vec3(.64, .77, .97), vec3(.93, .96, 1.), smoothstep(.25, .8, fbm(pq + 2.))); pl = mix(pl, vec3(.62, .86, 1.), exp(h * 16.)); c = mix(c, pl, smoothstep(0., -.014, h)); }
  float sd = max(dot(d, uSun), 0.); c += vec3(1., .96, .84) * (smoothstep(.99955, .9998, sd) * 1.6 + pow(sd, 900.) * .5 + pow(sd, 40.) * .12 + pow(sd, 4.) * .06);
  if (uStar > 0.) { vec3 q = d * 70., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); c += vec3(.86, .92, 1.) * step(.972, r) * smoothstep(.2, .04, length(f)) * uStar * smoothstep(.15, .6, h) * (.5 + .5 * hs(r * 91.)); }
  c = mix(c * uExp, uFogC, uVeil * smoothstep(.3, .02, abs(h))); gl_FragColor = vec4(c, 1.); }`;

  /* ---------- Steinen i tårnet (3D, mykt): skift av blokker i veggen, heller i ringer på gulvet, tromler i søylene; våt i uværet, og tegnet i gulvet som lyser når han er her ---------- */
  const STF = `varying vec3 vW, vN, vO; uniform vec3 uA, uB, uFlP, uFlC, uSunC, uLaC, uLbC; uniform vec4 uLa, uLb; uniform float uKind, uWet, uGly, uFlK;
${CO}
void main(){ vec3 N = normalize(vN); float ang = atan(vW.z, vW.x), rr = length(vW.xz), jt = 1., id = .5; bool floorK = N.y > .7 && uKind < 1.5;
  if (uKind > 1.5) { vec2 c = vec2(atan(vO.z, vO.x) / 6.2832 * 9., vO.y / 1.25); vec2 f = fract(c); jt = min(f.y, 1. - f.y) * 1.25; id = h21(vec2(floor(c.y), 3.)); jt = min(jt, .2 + abs(fract(c.x) - .5) * .5); }
  else if (floorK) { float cr = rr / 2.1, ring = floor(cr), n = max(5., floor(ring * 5.5 + 4.)), ca = (ang / 6.2832 + .5) * n + mod(ring, 2.) * .5; vec2 f = vec2(fract(ca), fract(cr));
    jt = min(min(f.x, 1. - f.x) * (6.2832 * rr / n), min(f.y, 1. - f.y) * 2.1); id = h21(vec2(floor(ca), ring)); }
  else { float cy = vW.y / 1.05, row = floor(cy), cx = ang * max(rr, 1.) / 2.5 + mod(row, 2.) * .5; vec2 f = vec2(fract(cx), fract(cy)); jt = min(min(f.x, 1. - f.x) * 2.5, min(f.y, 1. - f.y) * 1.05); id = h21(vec2(floor(cx), row)); }
  float j = smoothstep(.015, .09, jt), grain = fbm(vec2(ang * rr, vW.y) * .9 + vW.xz * .7), str = vn(vec2(ang * rr * 1.7, vW.y * .12 + 3.));
  vec3 base = mix(uA, uB, id * .55 + .45 * grain) * (.82 + .3 * grain); if (!floorK) base *= .72 + .4 * smoothstep(.25, .7, str); base *= mix(.5, 1., j);
  float moss = smoothstep(.62, .8, fbm(vW.xz * .23 + vW.y * .11 + 4.)) * (floorK ? .5 : .8); base = mix(base, vec3(.2, .3, .2) * (.7 + .5 * grain), moss * .5);
  base *= 1. - .3 * uWet;
  float dl = max(dot(N, uKey), 0.); vec3 col = base * (uShC * (1.05 + .35 * N.y) + uSunC * (dl + .32 * (.6 - .4 * N.y)) + uLaC * uLa.w * pow(max(dot(N, uLa.xyz) * .6 + .4, 0.), 2.) + uLbC * uLb.w * pow(max(dot(N, uLb.xyz) * .6 + .4, 0.), 2.));
  /* vått: himmelen og lynet speiler seg i gulvet (bare et skjær, i flekker) */
  if (uWet > 0.) { vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(N, V), 0.), 3.), pud = floorK ? smoothstep(.5, .7, fbm(vW.xz * .45 + 9.)) : .25; col += (uFogC * 1.1 + uLaC * uLa.w * .5 + uLbC * uLb.w * .5 + uFlC * uFlK * 1.5) * fr * pud * uWet; }
  vec3 dfl = uFlP - vW; float lf = max(dot(N, normalize(dfl)), 0.) * uFlK * 34. / (20. + dot(dfl, dfl) * .02); col += base * uFlC * lf;
  /* tegnet i gulvet: to ringer og fire ovaler (som mønsteret på kroppen hans), innfelt i gull */
  if (floorK) { float g1 = smoothstep(.11, .04, abs(rr - 6.4)), g2 = smoothstep(.09, .03, abs(rr - 3.1)), a4 = mod(ang + .7854, 1.5708) - .7854; vec2 q = vec2(rr - 4.75, a4 * rr); float ov = smoothstep(.13, .04, abs(length(q / vec2(1.1, .52)) - 1.) * .52);
    float gl = max(max(g1, g2), ov); col = mix(col, vec3(.6, .45, .2) * (uShC * 1.2 + uSunC * dl), gl * .6); col += vec3(1., .78, .28) * gl * uGly * (.9 + .4 * vn(vW.xz * 3. + uTime * .6)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Halen av lys bak ham i fart (3D, mykt, lagt oppå): et bånd langs banen som alltid vender bredsiden mot kameraet ---------- */
  const TRV = `attribute vec3 aT; attribute vec2 aQ; varying vec2 vQ; uniform float uTw;
void main(){ vQ = aQ; vec3 sd = normalize(cross(aT, cameraPosition - position)); float w = uTw * (.35 + 1.5 * aQ.x) * (1. - aQ.x * .35); gl_Position = projectionMatrix * viewMatrix * vec4(position + sd * aQ.y * w, 1.); }`;
  const TRF = `varying vec2 vQ; uniform float uTa, uTm; uniform vec3 uTc;
${CO}
void main(){ float x = 1. - vQ.y * vQ.y, st = .6 + .4 * vn(vec2(vQ.x * 26. - uTime * 9., vQ.y * 2.5)), a = mix(pow(1. - vQ.x, 1.6), smoothstep(1., .8, vQ.x) * (.45 + .55 * vQ.x), uTm) * x * x * st * uTa; gl_FragColor = vec4(mix(uTc, vec3(.94, 1., .9), max(x * x * x * (1. - vQ.x) * .8, uTm * x * x * x * x)) * a * (1. + .6 * uTm), 0.); }`;
  const TRN = 44;
  const mkTrail = (T, S) => { const g = new T.BufferGeometry(), n = (TRN + 1) * 2, q = new Float32Array(n * 2), idx = []; for (let i = 0; i <= TRN; i++) { q.set([i / TRN, -1, i / TRN, 1], i * 4); if (i < TRN) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aT', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aQ', new T.BufferAttribute(q, 2)); g.setIndex(idx);
    const u = { uTa: K.uv(0), uTw: K.uv(1), uTm: K.uv(0), uTc: K.uv(K.u3('#3cff8a')) }, m = new T.Mesh(g, K.shader(TRV, TRF, u, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 7; S.scene.add(m); m.u = u; return m; };
  const IMP = [on0(1900, -13), on0(1425, -13), on0(950, -13), on0(475, -13)], PLK = [2.3, 2.0, 1.8, 1.6];   /* nedslagene i steinspretten, og hvor store sprutene må være for å synes derfra */
  const place = (T, S) => {
    S.SKY = { uSun: K.uv(new T.Vector3(...SUN)), uZen: K.uv(K.u3('#0a2a86')), uMid: K.uv(K.u3('#2670e4')), uHor: K.uv(K.u3('#b4def8')), uStar: K.uv(0.08), uExp: K.uv(1), uVeil: K.uv(0), uStrat: K.uv(0), uLimb: K.uv(0) };
    S.sky = new T.Mesh(new T.SphereGeometry(40, 32, 20), K.shader(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.frustumCulled = false; S.sky.renderOrder = -10; S.scene.add(S.sky);
    S.c1 = mkCloud(T, S); S.tw = mkTowers(T, S);
    S.sea = new T.Mesh(new T.PlaneGeometry(30000, 30000).rotateX(-PI / 2), K.shader(VSD, SEAF, { uSun: K.uv(new T.Vector3(...SUN)), uLimb: K.uv(0) })); S.sea.position.y = SEAY; S.sea.frustumCulled = false; S.scene.add(S.sea);
    /* tårnet: toppen med hellene og tegnet, og skaftet helt ned til havet */
    const SU = k => ({ uA: K.uv(K.u3('#8c7a60')), uB: K.uv(K.u3('#c9b48a')), uKind: K.uv(k), uWet: K.uv(0.12), uGly: K.uv(0), uFlP: K.uv(new T.Vector3()), uFlC: K.uv(K.u3('#dfe6ff')), uFlK: K.uv(0), uSunC: K.uv(K.u3('#fff6e6')),
      uLa: K.uv(new T.Vector4(0, -1, 0, 0)), uLaC: K.uv(K.u3('#000000')), uLb: K.uv(new T.Vector4(0, -1, 0, 0)), uLbC: K.uv(K.u3('#000000')) });
    S.st = [K.shader(VSD, STF, SU(0)), K.shader(VSD, STF, SU(2))]; const st0 = S.st[0], st2 = S.st[1], addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); S.scene.add(q); return q; };
    addM(new T.CylinderGeometry(RP, RP, 1.2, 64), st0, 0, -0.6, 0); addM(new T.CylinderGeometry(RP + 0.9, RP - 0.6, 1.5, 64), st0, 0, -1.95, 0);
    addM(new T.CylinderGeometry(13.4, 30, 517, 64, 1, true), st0, 0, -261.2, 0); for (let i = 0; i < 12; i++) { const y = -20 - i * 42, r = shaftR(y) + 0.5; addM(new T.CylinderGeometry(r, r + 0.3, 1.8, 64), st0, 0, y, 0); }
    for (let i = 0; i < 8; i++) { if (i === 1 || i === 2) continue;   /* åpent mot oss: der står kameraene og din Pokémon */ const a = (i + 0.5) / 8 * TAU, x = cos(a) * 12.6, z = sin(a) * 12.6, brk = i === 0 || i === 4 || i === 6, h = brk ? 2.2 + 2.6 * rnd(i, 3) : 8.4;
      addM(new T.CylinderGeometry(0.62, 0.7, h, 12), st2, x, h / 2, z); addM(new T.CylinderGeometry(0.95, 0.95, 0.4, 12), st0, x, 0.2, z); if (!brk) { addM(new T.CylinderGeometry(0.9, 0.66, 0.5, 12), st0, x, h + 0.25, z); addM(new T.BoxGeometry(2.0, 0.34, 2.0), st0, x, h + 0.67, z); } }
    S.braz = [[-6.2, 9.4], [6.2, 9.4], [-10.4, 2.2], [10.4, 2.2]].map(p => { addM(new T.CylinderGeometry(0.1, 0.2, 0.62, 8), st0, p[0], 0.31, p[1]); addM(new T.CylinderGeometry(0.34, 0.14, 0.2, 10), st0, p[0], 0.72, p[1]); return [p[0], 0.86, p[1]]; });
    S.trail = mkTrail(T, S);
    /* det som spruter: skyene der han slår ned i steinspretten, kjølvannet han pløyer, og den store kronen der stupet treffer */
    const puff = (n, sd, o, f) => { const m = K.pts(n, f, Object.assign({ t0: -1e5, px: 320, c: ['#ffffff', '#f2f6fd', '#dbe5f7'], fade: 0.55, a: 0.8, sz0: 0.7, sz1: 1.9, shade: 1, near: 46 }, o)); S.scene.add(m); return m; };
    S.pl = IMP.map((p, k) => { const m = puff(110, 0, { t0: Q.H[k], g: 16 * PLK[k], drag: 0.6 }, i => { const a = rnd(i, 200 + k) * TAU, e = (40 + 45 * rnd(i, 210 + k)) * RAD, v = (26 + 60 * rnd(i, 220 + k)) * PLK[k]; return { p: [cos(a) * 6 * PLK[k], 0, sin(a) * 6 * PLK[k]], v: [cos(a) * cos(e) * v * 0.5 + D0[0] * 30 * PLK[k], sin(e) * v, sin(a) * cos(e) * v * 0.5 + D0[1] * 30 * PLK[k]], b: 0.12 * rnd(i, 230), l: 2.2 + 1.6 * rnd(i, 240), z: (9 + 18 * rnd(i, 250)) * PLK[k] }; }); m.position.set(p[0], -10, p[2]); return m; });
    S.spray = puff(540, 1, { t0: 0, g: 13, drag: 0.5, a: 0.6, shade: 0 }, i => { const b = Q.SMELL + 0.1 + (i / 540) * (Q.B[2] + 1.1 - Q.SMELL), u = SH(b), q = PATH.at(u), tg = PATH.dir(u, 1), sd = nrm([-tg[2], 0, tg[0]]), w = (rnd(i, 301) < 0.5 ? -1 : 1) * (5 + 20 * rnd(i, 302)), dp = c01((-5 - q[1]) / 8);
      return { p: [q[0] + sd[0] * 2 * Math.sign(w), max(q[1], -15) + 1, q[2] + sd[2] * 2 * Math.sign(w)], v: [sd[0] * w + tg[0] * 46, (5 + 16 * rnd(i, 303)) * (0.4 + dp), sd[2] * w + tg[2] * 46], b, l: 1.3 + 1.2 * rnd(i, 304), z: (2.6 + 5 * rnd(i, 305)) * (0.5 + dp) }; });
    S.crown = puff(380, 2, { t0: Q.HIT, g: 30, drag: 0.45, a: 0.7, px: 360, shade: 0 }, i => { const a = rnd(i, 401) * TAU, e = (36 + 36 * rnd(i, 402)) * RAD, v = 80 + 170 * rnd(i, 403), r0 = 24 + 44 * rnd(i, 405); return { p: [cos(a) * r0, 0, sin(a) * r0], v: [cos(a) * cos(e) * v, sin(e) * v * 1.15, sin(a) * cos(e) * v], b: 0.25 * rnd(i, 406) * rnd(i, 407), l: 2.0 + 1.8 * rnd(i, 408), z: 18 + 30 * rnd(i, 409) }; });
    S.jet = puff(170, 3, { t0: Q.HIT, g: 34, drag: 0.35, a: 0.8, px: 360, shade: 0 }, i => { const a = rnd(i, 421) * TAU, r0 = 14 * rnd(i, 422), w = 36 * rnd(i, 423), v = 150 + 290 * rnd(i, 424); return { p: [cos(a) * r0, 0, sin(a) * r0], v: [cos(a) * w, v, sin(a) * w], b: 0.3 * rnd(i, 425) * rnd(i, 426), l: 2.2 + 2.0 * rnd(i, 427), z: 20 + 38 * rnd(i, 428) }; });
    S.crown.position.set(I0[0], -12, I0[1]); S.jet.position.set(I0[0], -12, I0[1]);
    S.dust = K.pts(240, i => { const a = rnd(i, 51) * TAU, v = 5 + 11 * rnd(i, 52), r0 = 0.4 + 0.9 * rnd(i, 53); return { p: [cos(a) * r0, 0.12, sin(a) * r0], v: [cos(a) * v, 0.4 + 2.4 * rnd(i, 54), sin(a) * v], b: 0.12 * rnd(i, 55), l: 1.3 + 1.2 * rnd(i, 56), z: 1.4 + 2.4 * rnd(i, 57) }; },
      { t0: -1e5, g: 1.6, drag: 1.1, px: 70, c: ['#ffffff', '#dcd6c4', '#a8a290'], fade: 0.45, a: 0.5, sz0: 0.6, sz1: 2.4, floor: 0 }); S.scene.add(S.dust);
    /* lydmuren: to ringer av damp rundt nakken i stor fart; og lyset i nedslaget (bak ham og bak skyene som kastes opp) */
    S.cone = [0, 1].map(() => { const m = K.light(0, '#eaf6ff'); m.visible = false; S.scene.add(m); return m; });
    S.xl = K.light(1, '#b8ffd8', { depth: false }); S.xl.visible = false; S.xl.renderOrder = -5; S.scene.add(S.xl);
  };

  /* Halen av damp og lys bak ham */
  const setTrail = (S, t) => { const m = S.trail, v = abs(speed(t)), sh = SH(t), dv = t > Q.DIVE - 0.1 && t < Q.HIT + 0.1, TL = min(dv ? 420 : 240, v * 0.5), P = m.geometry.attributes.position, A = m.geometry.attributes.aT; m.visible = v > 45; if (!m.visible) return;
    for (let i = 0; i <= TRN; i++) { const s = sh + 1 - i / TRN * TL, p = PATH.at(s), d = PATH.dir(s, 1); for (let k = 0; k < 2; k++) { P.setXYZ(i * 2 + k, p[0], p[1], p[2]); A.setXYZ(i * 2 + k, d[0], d[1], d[2]); } }
    P.needsUpdate = true; A.needsUpdate = true; m.u.uTa.value = (dv ? 1 : 0.42) * sm5((v - 45) / 80); m.u.uTw.value = dv ? 9 : 1.5 + min(2.5, v * 0.006); m.u.uTm.value = 0; m.u.uTc.value.setRGB(dv ? 0.3 : 0.75, 1, dv ? 0.55 : 0.9); };

  /* Stedet og effektene på tiden t (rene funksjoner av tiden). Det som følger kameraet (lufta, himmelen, hvor skyflaten er fin), settes i setCam. */
  const GEV = [[Q.SMELL, [0, 0, 1], 16], [Q.HIT + 0.55, [0, 0, 0], 17], [Q.ROAR, [0.6, 0, 0.4], 14]];
  const stage = (S, t, ar) => { const U = K.U(), c = S.c1.u, u = v => v.material.uniforms; K.far(40000);
    U.uGlow.value = ar ? 0 : Q.STAIR.reduce((g, q, k) => g + (0.4 + 0.22 * k) * hit(t, q, 0.55), 0) + 1.1 * seg(t, Q.DIVE - 0.1, Q.DIVE + 0.15) * (1 - sm5((t - Q.HIT) / 0.4)); U.uKey.value.set(SUN[0], SUN[1], SUN[2]); U.uKeyC.value.setRGB(1.14, 1.1, 0.98); U.uShC.value.setRGB(0.46, 0.58, 0.7); U.uRim.value.set(SUN[0], SUN[1], SUN[2]); U.uRimK.value = 0.9;
    const a = ar ? 99 : t - Q.HIT, eye = a < 0 ? 0 : 24 + 536 * (1 - Math.exp(-a / 1.45)); c.uL.value.set(CY, 10.5, eye, a < 0 ? 0 : 10 + 34 * Math.exp(-a / 1.3)); c.uM.value.set(0.021, 0.035, 0, 40); c.uBl.value = a >= 0 && !ar ? 0.7 * Math.exp(-a / 0.3) : 0; c.uEc.value.set(I0[0], I0[1], 0);
    for (let i = 0; i < 4; i++) { const b = ar ? -1 : t - Q.H[i], g = c.uRg.value[i]; if (b >= 0 && b < 4.5) g.set(IMP[i][0], IMP[i][2], 18 + 150 * b * (1 + 0.3 * (3 - i)), [17, 14, 10, 8][i] * Math.exp(-b / 1.3) * min(1, b / 0.12)); else g.set(0, 0, 0, 0); }
    if (a >= 0 && a < 8) c.uRg.value[4].set(I0[0], I0[1], 40 + 300 * a, 14 * Math.exp(-a / 1.6)); else c.uRg.value[4].set(0, 0, 0, 0);
    for (const m of S.st) { const q = m.uniforms; q.uWet.value = 0.12; q.uGly.value = S.gly || 0; q.uFlK.value = 0; }
    if (ar) return;
    /* kjølvannet: en renne i skyhavet der han har gått, grunnere og bredere bakover */
    const sk = t > Q.SMELL - 0.3 && t < Q.HERO + 2.6, sh = SH(t); c.uWkOn.value = sk ? 1 : 0;
    if (sk) for (let i = 0; i < 12; i++) { const d = i * 12, p = PATH.at(sh - d - 2); c.uWk.value[i].set(p[0], p[2], 7 * c01((-4 - p[1]) / 8) * (1 - 0.055 * i), 3.4 + 0.06 * d); }
    /* skyggen hans på skyene (nær dem) */
    const J = S.sn.J, hy = J[0][1], so = hy < 320 && t > Q.H[3]; c.uShOn.value = so ? 1 : 0;
    if (so) [0, 4, 9, 13, 17, 21].forEach((k, i) => { const p = J[k], h = max(0, p[1] + 12), k2 = h / SUN[1]; c.uSh.value[i].set(p[0] - SUN[0] * k2, p[2] - SUN[2] * k2, 2.4 + 0.035 * h, 1 - sm5(h / 260)); });
    /* sprut, støv og lys */
    S.pl.forEach((m, k) => { m.visible = t >= Q.H[k] && t < Q.H[k] + 4.2; }); S.spray.visible = t >= Q.SMELL && t < Q.HERO + 1.5; S.crown.visible = S.jet.visible = a >= 0 && a < 3.4;
    let ev = null; for (const e of GEV) if (t >= e[0]) ev = e; const ga = ev ? t - ev[0] : 9; S.dust.visible = ga < 2.8; if (S.dust.visible) { S.dust.position.set(ev[1][0], 0, ev[1][2]); u(S.dust).uT0.value = ev[0]; }
    S.xl.visible = a >= 0 && a < 1.5; if (S.xl.visible) { S.xl.position.set(I0[0], 24, I0[1]); S.xl.scale.setScalar(230 + 280 * a); u(S.xl).uA.value = 0.9 * Math.exp(-a * 3.2); }
    /* lydmuren rundt nakken */
    const v = abs(speed(t)), ck = sm5((v - 170) / 160) * (1 - sm5((v - 900) / 300)); S.cone.forEach((m, i) => { m.visible = ck > 0.02; if (!m.visible) return; const us = sh - 2.5 - 5 * i, p = PATH.at(us), tg = PATH.dir(us, 0.6), r = (3.2 + 2.6 * i) * (1 + 0.08 * X.noise(t, 9 + i, 2.2));
      m.position.set(p[0], p[1], p[2]); m.quaternion.setFromUnitVectors(new S.T.Vector3(0, 1, 0), new S.T.Vector3(tg[0], tg[1], tg[2])); m.scale.set(r, 1, r); u(m).uA.value = (0.5 - 0.2 * i) * ck; });
    setTrail(S, t); };
  /* Lufta etter hvor høyt kameraet er: dyp blå himmel nede, svart med stjerner og en tynn blå rand helt oppe */
  const air = (S, st) => { const U = K.U(); S.SKY.uStrat.value = st; S.SKY.uStar.value = 0.06 + 0.9 * st; U.uFog.value.set(mix(170, 1200, st), mix(2600, 14000, st), mix(0.93, 0.62, st)); U.uFogC.value.setRGB(mix(0.8, 0.2, st), mix(0.89, 0.36, st), mix(0.97, 0.72, st)); U.uDisB.value = mix(0.12, 0.02, st); };

  /* ---------- Kameraene: vi flyr med ham (jagerfly ved siden av en drage), og står på toppen av tårnet når han kommer og når han lander ---------- */
  const lerpA = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), CB = [-3.6, 4.3, 15.2, 2.0, 4.5, -4, 36], CW = [-3.6, 5.2, 21.5, 0.4, 4.4, -3, 40];
  const fr = (u, h) => { const p = PATH.at(u), tg = PATH.dir(u, h || 3), l = nrm([tg[2], 0, -tg[0]]); return { p, tg, l }; };   /* banens ramme: plass, retning, og venstre for retningen */
  const CUT = [0, Q.SMELL + 0.07, Q.HERO - 0.034, Q.CAN - 0.034, Q.CLIMB, Q.TOP + 0.3, Q.DIVE - 0.034, Q.HIT - 0.6, Q.RISE + 0.7, Q.SETTLE - 0.45];
  const SRC = [
    /* 1 på toppen av tårnet: noe spretter mot oss over skyhavet */
    t => { const far = on0(520, -40), h = headAt(t), k = 0.6 * sm5((t - Q.H[3] - 0.1) / 0.9), g = mix3(far, h, k), dk = sm5((t - Q.H[3] - 0.15) / 0.95); return [mix(6.8, 5.2, dk), mix(8.6, 1.9, dk), mix(8.4, 7.6, dk), g[0], g[1], g[2], 44]; },
    /* 2 rett bak ham, lavt over skyene: han pløyer skyhavet */
    t => { const sh = SH(t), a = fr(sh - 37, 8), b = fr(sh - 6, 6); return [a.p[0] + a.l[0] * 8, 6 + 0.2 * (a.p[1] + 10), a.p[2] + a.l[2] * 8, b.p[0], b.p[1] * 0.6 - 1, b.p[2], 54]; },
    /* 3 ved siden av ham: første bilde, hele kroppen i bredden mot et skyfjell */
    t => { const sh = SH(t), k = c01((t - Q.HERO) / (Q.CAN - Q.HERO)), a = fr(sh - 9, 8), sd = mix(36, 25, k), fw = mix(-3, 15, k); return [a.p[0] + a.l[0] * sd + a.tg[0] * fw, a.p[1] + mix(1, 5, k), a.p[2] + a.l[2] * sd + a.tg[2] * fw, a.p[0], a.p[1] + 0.6, a.p[2], mix(37, 31, k)]; },
    /* 4 foran ham, baklengs gjennom skykløfta */
    t => { const sh = SH(t), k = c01((t - Q.CAN) / (Q.CLIMB - Q.CAN)), a = fr(sh + mix(22, 13, k), 8), b = fr(sh - 5, 4), sd = mix(10, 6, k); return [a.p[0] - a.l[0] * sd, a.p[1] - 1.2, a.p[2] - a.l[2] * sd, b.p[0], b.p[1] + 0.6, b.p[2], 50]; },
    /* 5 etter ham opp langs skytårnet og ut gjennom toppen */
    t => { const sh = SH(t), a = fr(sh - 27, 10), b = fr(sh + 5, 6); return [a.p[0] - 0.48 * 12, a.p[1] - 3, a.p[2] + 0.87 * 12, b.p[0], b.p[1], b.p[2], 52]; },
    /* 6 helt oppe: han henger vektløs mot det svarte, sola bak */
    t => { const k = sm5((t - Q.STAIR[0]) / 2.6), h = headAt(t), w = sm5((t - Q.STAIR[0] - 0.2) / 1.7), fx = [APX[0] + 3 + 3 * k, APX[1] - 5, APX[2]], g = mix3(mix3(h, fx, 0.25), fx, w); return [APX[0] - 7 + 4 * k, APX[1] + 10, APX[2] + 37 - 3 * k, g[0], g[1], g[2], 44]; },
    /* 7 etter ham ned i stupet */
    t => { const sh = SH(t), a = fr(sh - 30, 10), b = fr(sh + 60, 10); return [a.p[0] + 7, a.p[1], a.p[2] + 11, b.p[0], b.p[1], b.p[2], 60]; },
    /* 8 fra toppen av tårnet: nedslaget i skyhavet, og bølgen som kommer */
    t => { const a = t - Q.HIT, k = sm5((a - 0.3) / 1.7), ty = mix(mix(34, -10, sm5((a + 0.5) / 0.62)), -46, k); return [mix(-30, -24, k), mix(92, 60, k), mix(70, 58, k), mix(36, 30, k), ty, mix(-110, -80, k), mix(58, 54, k)]; },
    /* 9 over kanten: han kommer opp langs tårnet fra dypet */
    t => { const h = headAt(t), k = sm5((t - Q.RISE - 0.7) / 2.5), cy = mix(-80, -24, k); return [33, cy, 40, 0.35 * h[0], mix(cy - 6, h[1], 0.5), 0.35 * h[2], 50]; },
    /* 10 kampens vinkel, og inn mot hodet i brølet */
    t => { const k = sm5((t - Q.SETTLE - 0.9) / 1.7), b = sm5((t - Q.NAME + 0.1) / 1.2); return lerpA(lerpA(CW, [-3.4, 2.5, 13.6, 0.9, 8.9, 0, 46], k), [-3.6, 2.9, 14.8, 0.9, 8.6, -0.2, 46], b); }];
  const RIG = ['kran', 'heli', 'heli', 'heli', 'heli', 'stativ', 'heli', 'heli', 'heli', 'kran'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: i === 0 ? 2.2 : i === 9 ? 1.6 : i === 5 ? 2.6 : 1.3, z: 0.85 }));
  const shotOf = t => { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return i; };
  const camPos = t => SRC[shotOf(t)](t).slice(0, 3);
  const setCam = (S, i, t) => { const c = LIVE[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(); S.sky.position.copy(cp); S.c1.u.uCen.value.set(cp.x, cp.z); S.sea.position.set(cp.x, SEAY, cp.z); { const p0 = SRC[i](t - 0.02), p1 = SRC[i](t + 0.02), bl = sm5((Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 0.04 - 40) / 110); S.c1.u.uBlur.value = bl; for (const m of S.tw) m.material.uniforms.uBlur.value = bl; }
    { const st = sm5((cp.y - 260) / 1000), lb = Math.sin(0.52 * st); air(S, st); S.SKY.uLimb.value = lb; S.c1.u.uLimb.value = lb; S.sea.material.uniforms.uLimb.value = lb; } };
  const SHOTS = [
    [CUT[0], (S, u, a, t) => { setCam(S, 0, t); S.post.fade = 1 - seg(t, 0.05, 1.3); S.post.vig = 0.4; S.post.sh = X.hks(S, t, Q.H.slice(2), 0.5, 0.3, 's') + X.rk(S, 0.6 * sm5((t - Q.H[3] - 0.5) / 0.7), 2.2); S.post.fl = 0.5 * seg(t, Q.SMELL + 0.02, Q.SMELL + 0.07) ** 2; S.post.flc = '#eafff2'; }],
    [CUT[1], (S, u, a, t) => { setCam(S, 1, t); S.post.vig = 0.35; S.post.fl = 0.9 * (1 - sm5((t - Q.SMELL) / 0.4)); S.post.flc = '#eafff2'; const h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.3; S.post.spd = 0.13; S.post.spc = '#f2fbff';
      S.post.sh = X.rk(S, 0.35, 'v') + X.hks(S, t, Q.B, 0.45, 1.0, 's'); }],
    [CUT[2], (S, u, a, t) => { setCam(S, 2, t); S.post.vig = 0.3; S.post.sh = X.rk(S, 0.15, 'v'); }],
    [CUT[3], (S, u, a, t) => { setCam(S, 3, t); S.post.vig = 0.35; S.post.sh = X.rk(S, 0.25, 'v') + X.hk(S, t, Q.ROLL, 0.5, 0.7, 's'); }],
    [CUT[4], (S, u, a, t) => { setCam(S, 4, t); S.post.vig = 0.38; S.post.sh = X.rk(S, 0.4 * (1 - sm5((t - Q.TOP) / 1.2)), 'v') + X.hk(S, t, Q.CLIMB, 0.6, 1.2, 's'); const h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.3; S.post.spd = 0.13 * (1 - sm5((t - Q.TOP + 1) / 1.5)); S.post.spc = '#f2fbff'; }],
    [CUT[5], (S, u, a, t) => { setCam(S, 5, t); S.post.vig = 0.45; }],
    [CUT[6], (S, u, a, t) => { setCam(S, 6, t); S.post.vig = 0.35; const dv = sm5((t - Q.DIVE) / 0.35), h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.2; S.post.spd = 0.8 * dv; S.post.spc = '#b8ffd8'; S.post.sh = X.rk(S, 1.0 * dv, 'v'); }],
    [CUT[7], (S, u, a, t) => { setCam(S, 7, t); S.post.vig = 0.35; const b = t - Q.HIT; S.post.fl = b < 0 ? 0.45 * seg(t, Q.HIT - 0.06, Q.HIT) ** 2 : 0.55 * (1 - sm5(b / 0.22)); S.post.flc = '#f0fff6';
      S.post.sh = X.hk(S, t, Q.HIT, 0.7, 1.0, 's') + X.hk(S, t, Q.HIT + 0.55, 1.4, 3.4, 'e', [I0[0], 0, I0[1]]) + X.rk(S, 0.5 * seg(t, Q.HIT, Q.HIT + 0.55) * (1 - sm5((t - Q.HIT - 0.6) / 1.5)), 2.0); X.freeze(t, [Q.HIT + 0.55], 3, 0.3, 1); K.face(S.xl); }],
    [CUT[8], (S, u, a, t) => { setCam(S, 8, t); S.post.vig = 0.4; S.post.sh = X.rk(S, 0.2, 1.4); }],
    [CUT[9], (S, u, a, t) => { setCam(S, 9, t); S.post.vig = 0.38; S.post.sh = X.hk(S, t, Q.ROAR, 1.5, 2.2, 'b', S.sn.J[0]); X.mouth(S, S.f, Q.ROAR, t); S.post.spd *= 0.45; S.post.spc = '#d8ffc8'; }]];

  const YEL = (r, g, b) => r > 0.62 && g > 0.52 && b < 0.5 && r > b * 1.5 && g > b * 1.3;
  G3D.def('c3:384', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, fig: 2, models: ['rayquaza'], edge: null, env: { rim: '#e6f6ff', glow: '#000000', fog: '#cfe3f7', glowH: 1, ink: '#07140f' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S);
      const gl = K.model('rayquaza'); if (!gl) throw new Error('rayquaza.glb mangler i pakken');
      const f = K.figure(gl, { glow: [[/BodyA1|BodyB1/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.sn = mkSnake(T, f); f.set('uKf', nrm([-0.2, 0.86, 0.46]));   /* figurens eget nøkkellys: ovenfra og litt forfra (sola gir randen) */
      return S; },
    act(S, t, o) { const f = S.f, T = S.T, sh = SH(t), hp0 = PATH.at(sh), fwd = PATH.dir(sh, 0.5), vv = abs(speed(t));
      /* blikket: retningene veies sammen; hodet leder, og nakken bøyer seg etter med de tregere fjærene */
      const cam = camPos(t), dTo = p => nrm(sub(p, hp0)), rpre = SPG.rpre(t), rr = SPG.roar(t), nkR = SPG.neck(t), aim = [-9, 5.2 + 3.6 * rr - 1.2 * rpre, 6];
      const wc = 0.7 * SPG.cam(t), wn = 0.6 * SPG.ned(t), wh = 0.85 * SPG.home(t), gz = add(add(mul(dTo(cam), wc), mul(dTo([0, 0, 0]), wn)), mul(dTo(aim), wh)), gw = min(0.92, wc + wn + wh);
      const g2 = add(add(mul(dTo(cam), 0.7 * SPG.cam2(t)), mul(dTo([0, 0, 0]), 0.6 * SPG.ned2(t))), mul(dTo(aim), 0.85 * SPG.home2(t))), w2 = min(1, len(g2)), nb = w2 > 1e-3 ? perp(mul(g2, 1 / max(w2, 1e-3)), fwd) : [0, 0, 0];
      const bend = (s, tt) => { const nk = Math.exp(-s * s / 60), nh = Math.exp(-s * s / 22); let q = mul(fwd, -1.5 * rpre * nk + 1.2 * (rr * nh + nkR * (nk - nh))); q[1] += (0.5 * rpre - 0.2 * nkR) * nk; q = add(q, mul(nb, 0.5 * w2 * s * Math.exp(-s * s / 40)));
        if (t > Q.SETTLE) { const sk = sm5((t - Q.SETTLE - 0.6) / 1.5) * sin(PI * c01(s / 10)) * Math.exp(-s / 12), sx = cross(fwd, [0, 1, 0]), a = (0.9 + 0.5 * nkR) * sin(s * 0.6 + 0.6) + 0.07 * nkR * X.noise(tt - s * 0.05, 7, 2.4); q = add(q, mul(sx, a * sk)); }
        return q; };
      const ah = PATH.dir(sh + 5, 2), gk = sm5(gw / 0.5), ld = nrm(add(mul(ah, 1 - gk), mul(gz, gk / max(len(gz), 1e-3))));
      S.sn.pose(center(t, { bend }), { look: add(hp0, mul(ld, 10)), lookW: mix(0.5, gw, gk), v: vv, roll: t > Q.ROLL - 0.3 && t < Q.ROLL + 1.6 ? s => rollAt(t, s) : null });
      S.rw = t >= Q.ROAR - 0.045 ? c01(SPG.jaw(t)) * (1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME)) : 0;
      { const rg = S.sn.rg; [1, -1].forEach((sd, i) => { const n = sd > 0 ? 'L' : 'R', a = ARM[i](t); rg.rot(n + 'Arm', new T.Vector3(0, sd, 0), a[0]).rot(n + 'Arm', new T.Vector3(0, 0, sd), a[1]); rg.rot(n + 'ForeArm', new T.Vector3(0, sd, 0), a[2]); }); }
      S.sn.rg.rot('Jaw', new T.Vector3(1, 0, 0), JAW * (0.62 * max(0, SPG.jaw(t)) + 0.03));
      S.gly = 0.12 + 0.8 * sm5((t - Q.SETTLE) / 1.6) + 0.5 * hit(t, Q.ROAR, 1.6) + 0.5 * hit(t, Q.SMELL, 0.8); stage(S, t, 0);
      /* ringene på kroppen: gull som blusser på trappa helt oppe, i stupet og i brølet */
      if (f.mats.mask) { const st = Q.STAIR.reduce((m, b) => max(m, hit(t, b, 0.5)), 0), g = 1.15 + 1.1 * st + 0.9 * sm5((t - Q.DIVE) / 0.4) * (t < Q.HIT ? 1 : 0) + 0.8 * S.rw + 0.4 * sm5((vv - 150) / 200); f.mats.mask.uniforms.uCrack.value = g; f.mats.mask.uniforms.uCrackC.value.setRGB(0.97, 0.82 + 0.12 * st, 0.28 + 0.4 * st + 0.3 * S.rw); }
      f.eye(0, 0, 0.55); f.set('uFlK', 0); },
    shots: SHOTS });

  /* ---------- Lydene: plassholdere av pakkens egne (søkeordene til de riktige står i work/raids3d/rayquaza/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.rqvind = v => { pks('Tailwind', 0.12 + 0.06 * (v || 0), { rate: 0.6, len: 6, fade: 3 }); return [10]; };
  X.snd.rqsprett = k => { pks('Bounce', 0.14 + 0.07 * (k || 0), { rate: 0.55 + 0.05 * (k || 0), len: 1.6, fade: 1.2 }); if (hasT()) tone(54 + 6 * (k || 0), 0, 0.6, 0.03 + 0.02 * (k || 0), 'sine', 34); return [10 + 12 * (k || 0)]; };
  X.snd.rqboom = () => { pks('Extreme Speed', 0.5, { rate: 0.6, len: 2.2, fade: 1.2 }); pks('Thunder', 0.4, { rate: 0.6, len: 2.6, fade: 1.8 }); if (hasT()) { tone(44, 0, 1.4, 0.18, 'sine', 28); noise(0, 0.5, 0.12, 1800, 200); } return [200, 40, 200]; };
  X.snd.rqsus = () => { pks('Hurricane', 0.2, { rate: 0.7, len: 9, fade: 4 }); return [12]; };
  X.snd.rqdyk = k => { pks('Gust', 0.22, { rate: 0.7 + 0.06 * (k || 0), len: 1.2, fade: 0.8 }); return [30, 20, 30]; };
  X.snd.rqrull = () => { pks('Air Slash', 0.24, { rate: 0.7, len: 1.4, fade: 0.9 }); return [20, 20, 20, 20, 20]; };
  X.snd.rqopp = () => { pks('Fly', 0.34, { rate: 0.7, len: 2.4, fade: 1.6 }); return [80, 30, 40]; };
  X.snd.rqstille = () => { pks('Calm Mind', 0.16, { rate: 0.6, len: 3.4, fade: 2.2 }); return [16]; };
  X.snd.rqtrinn = k => { if (hasT()) tone(520 + 130 * (k || 0), 0, 0.5, 0.035, 'sine', 900 + 200 * (k || 0)); return [8]; };
  X.snd.rqstup = () => { pks('Dragon Rush', 0.5, { rate: 0.7, len: 1.6, fade: 0.5 }); return [20, 20, 40, 20, 80]; };
  X.snd.rqsmell = () => { pks('Outrage', 0.55, { rate: 0.6, len: 2, fade: 1.2 }); pks('Thunder', 0.5, { rate: 0.5, len: 3.2, fade: 2 }); if (hasT()) { tone(36, 0, 2.2, 0.24, 'sine', 22); noise(0, 0.7, 0.16, 1200, 90); } return [260, 40, 200, 30, 100]; };
  X.snd.rqbolge = () => { pks('Hurricane', 0.3, { rate: 0.5, len: 3, fade: 2 }); if (hasT()) noise(0, 0.9, 0.1, 600, 80); return [120, 40, 80]; };
  X.snd.rqstig = () => { pks('Whirlwind', 0.22, { rate: 0.6, len: 3.2, fade: 2 }); return [20, 40, 20, 40]; };
  X.sfx.push('Tailwind', 'Bounce', 'Extreme Speed', 'Thunder', 'Hurricane', 'Gust', 'Air Slash', 'Fly', 'Calm Mind', 'Dragon Rush', 'Outrage', 'Whirlwind');
  const CUES = [[0.05, 'rqvind', 0]].concat(Q.H.map((b, i) => [b, 'rqsprett', i]), [[Q.SMELL, 'rqboom'], [Q.SMELL + 0.3, 'rqsus']], Q.B.map((b, i) => [b, 'rqdyk', i]), [[Q.ROLL, 'rqrull'], [Q.CLIMB, 'rqopp'], [Q.STAIR[0] - 0.3, 'rqstille']], Q.STAIR.map((b, i) => [b, 'rqtrinn', i]),
    [[Q.DIVE, 'rqstup'], [Q.HIT, 'rqsmell'], [Q.HIT + 0.55, 'rqbolge'], [Q.RISE + 0.6, 'rqstig'], [Q.SETTLE - 0.05, 'rqdyk', 2], [Q.ROAR, 'cry']]);

  const SKIN = { bg: '#04121a', top: '#7dffb4', bot: '#0d5a3c', cap: '#a8ffd0', grad: ['#f2fff6', '#6dffa6', '#1fbf74'], lv: '#dcffe8', ink: [4, 18, 14] };
  const deco = (x, a, w) => { for (let i = 0; i < 9; i++) { const y = 143 + (i * 37 % 38), sp = 60 + 50 * rnd(i, 3), xx = ((a * sp + rnd(i, 5) * 300) % 300) - 30, l = 14 + 22 * rnd(i, 7); if (xx > w) continue; x.fillStyle = `rgba(160,255,208,${(0.1 + 0.16 * rnd(i, 9)).toFixed(3)})`; x.fillRect(Math.round(xx), y, Math.round(min(l, w - xx)), 1); } };
  const REG = { spid: 384, skin: SKIN, cues: CUES, roar: () => Q.ROAR,
    look(S, t, P, q) { const st = S.SKY.uStrat.value; P.bloom = 0.2; P.bloomT = 0.92; P.vig = q.vig == null ? 0.4 : q.vig; P.vigc = '#02060c'; P.grain = 0; P.grade = { tint: '#ffffff', sat: 1.08, con: 1.05 };
      const cp = K.camPos(), sp = K.proj(cp.x + SUN[0] * 1e4, cp.y + SUN[1] * 1e4, cp.z + SUN[2] * 1e4); if (sp.z < 1 && sp.x > -80 && sp.x < 592 && sp.y > -120 && sp.y < 400) P.rays = { x: sp.x, y: sp.y, a: 0.3 + 0.25 * st, len: 0.5 }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Rayquaza', skin: SKIN, deco })),
    fx(S, t, P, q) { const g = C.g, h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]), cp = K.camPos(), d = max(3, len(sub([cp.x, cp.y, cp.z], h))), si = shotOf(t);
      /* steinspretten: et grønt glimt langt ute (han er for liten til å synes), og et blink i hvert nedslag */
      if (si === 0 && hp.z < 1) { const k = c01((d - 60) / 200); C.blob(hp.x, hp.y, 3 + 5 * k, '#b8ffd8', 0.9 * k, 1); C.blob(hp.x, hp.y, 9 + 9 * k, '#2cff80', 0.4 * k, 1);
        for (let i = 0; i < 4; i++) { const a = t - Q.H[i]; if (a >= 0 && a < 0.3) { const p = K.proj(IMP[i][0], -8, IMP[i][2]); if (p.z < 1) C.blob(p.x, p.y, (12 + 10 * i) * (1 + 2 * a), '#eafff2', 0.8 * (1 - a / 0.3), 1); } } }
      /* lufta som slår ut: ringer som bøyer bildet (lydmuren over tårnet, nedslaget, og når bølgen når oss) */
      { const sk = P.shock || (P.shock = []); for (const e of [[Q.SMELL, [0, 3, 0], 700, 30, 0.7], [Q.HIT, [I0[0], 0, I0[1]], 420, 26, 1.1], [Q.HIT + 0.55, [0, 2, -6], 800, 12, 0.6]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 12 + a * e[2], w: 30 + 40 * a, a: e[3] * (1 - a / e[4]) }); } }
      if (si === 7) { const a = t - Q.HIT, ip = K.proj(I0[0], -6, I0[1]); if (a < 0 && hp.z < 1) { C.blob(hp.x, hp.y, 26, '#22e87a', 0.5, 1); C.blob(hp.x, hp.y, 9, '#f2fff0', 0.9, 1); }
        if (a >= 0 && a < 0.4 && ip.z < 1) { const k = 1 - a / 0.4; C.blob(ip.x, ip.y, 40 + 260 * a, '#f2fff4', 0.85 * k * k, 1); C.blob(ip.x, ip.y, 110 + 420 * a, '#2cff80', 0.3 * k, 1); } }
      /* stupet: lyset rundt hodet vokser, sett bakfra */
      if (si === 6 && hp.z < 1) { const u = c01((t - Q.DIVE) / (Q.HIT - Q.DIVE)), r = 10 + 46 * u; C.blob(hp.x, hp.y, r * 2.2, '#22e87a', 0.45, 1); C.blob(hp.x, hp.y, r * 0.8, '#eaffd8', 0.7, 1); }
      /* og sett fra tårnet: en strek av lys ned gjennom himmelen */
      if (si === 7 && t < Q.HIT && hp.z < 1) { const t2 = PATH.at(SH(t) - 160), q2 = K.proj(t2[0], t2[1], t2[2]); if (q2.z < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(hp.x, hp.y, q2.x, q2.y); gr.addColorStop(0, 'rgba(220,255,235,.95)'); gr.addColorStop(1, 'rgba(60,255,150,0)'); g.strokeStyle = gr; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x, hp.y); g.lineTo(q2.x, q2.y); g.stroke(); g.restore(); } C.blob(hp.x, hp.y, 16, '#eaffd8', 0.9, 1); C.blob(hp.x, hp.y, 44, '#22e87a', 0.5, 1); }
      /* helt oppe: sola som en stjerne med stråler, og et gyllent skjær på trappa */
      if (si === 5) { const sp = K.proj(cp.x + SUN[0] * 1e4, cp.y + SUN[1] * 1e4, cp.z + SUN[2] * 1e4); if (sp.z < 1) { C.blob(sp.x, sp.y, 60, '#ffffff', 0.35, 1); C.rays(sp.x, sp.y, { n: 6, rot: 0.3, r0: 4, r1: 230, col: '#dfeaff', a: 0.16, wid: 0.12 }); }
        const st = Q.STAIR.reduce((m, b) => max(m, hit(t, b, 0.5)), 0), c = S.sn.J[9], p = K.proj(c[0], c[1], c[2]); if (st > 0.02 && p.z < 1) C.blob(p.x, p.y, 120, '#ffd66a', 0.16 * st, 1); }
      /* fyrfatene på toppen */
      if (si === 0 || si >= 7) for (let i = 0; i < 4; i++) { const b = S.braz[i], p = K.proj(b[0], b[1] + 0.12, b[2]); if (p.z >= 1) continue; const dd = max(2, len(sub([cp.x, cp.y, cp.z], b))), px = 384 / (2 * dd * Math.tan((S.fov || 40) * RAD / 2)), fl = (0.7 + 0.3 * sin(t * 13 + i * 2) * sin(t * 7.3 + i)) * (t < Q.SMELL ? 1 : 0.55 + 0.45 * sm5((t - Q.SETTLE) / 2));
        if (t >= Q.SMELL && t < Q.HIT) continue; C.blob(p.x, p.y - 0.12 * px, max(1.5, 0.3 * px), '#ffd27a', 0.9 * fl, 1); C.blob(p.x, p.y, max(4, 1.5 * px), '#ff8a2a', 0.3 * fl, 1); } } };

  /* ---------- De gamle utgavene bak nøkler: G3D.alt[384] = 'v1' eller 'v2' (live: &gammel=v2) spiller den gamle filmen i stedet, i takt med låta.
     Filene (c3/384v1.js, c3/384v2.js) hentes bare da. De gamle filmene finnes også alene som 'c3:v1_384' og 'c3:v2_384' (til verktøyene). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f384 = X.f384 || {}; X.r384 = (ver, d) => { X.f384[ver] = grab('c3:' + ver + '_384', d); };
  const altV = () => { const a = String((G3D.alt && G3D.alt[384]) || ''), m = /(^|[^a-z0-9])(v[12])([^a-z0-9]|$)/.exec(a); return m ? m[2] : ''; }, altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f384[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '384' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 384' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:384', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_384')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f384[v]; return A && G3D.isReady('c3:' + v + '_384') ? A.draw(t + 6 - PRE, P, cur) : draw0(t, P, cur); }; }

  /* ---------- Mega ved raseriet ('c3:384p', spilles av primalCut i bui.js når pakken har rayquaza_mega.glb; ellers går lysringen som før). Kort, på egen klokke:
     ringene på kroppen tennes i tre trinn, han skyter rett opp og himmelen mørkner til stratosfæren (raseriets arena), et gyllent glimt der han ble borte, og
     Mega Rayquaza kommer ned i en skrue rundt toppen med gullbåndene etter seg og brøler mot din Pokémon. ---------- */
  { const PL = 7.6, PRO = 5.2, PUP = 1.25, PST = 2.7, PIN = 3.0, KF = nrm([-0.2, 0.86, 0.46]);
    const CHM = ['Head', 'Neck2', 'Neck1', 'Spine2', 'Spine1', 'Waist', 'Hips'].concat(Array.from({ length: 11 }, (_, i) => 'Tail' + String(i + 1).padStart(2, '0')));
    const WB = [[8.6, 3.2, -3.2], [7.2, 3.1, 1.6], [3.6, 3.0, 5.2], [-1.8, 3.1, 6.0], [-5.8, 3.5, 3.2], [-6.6, 4.4, -1.4], [-4.2, 5.8, -4.6], [-0.4, 7.4, -4.4], [1.8, 8.7, -2.0], [1.6, 9.3, 0.4], [0.6, 9.4, 2.0],
      [-0.5, 10.1, 3.5], [-1.5, 12.4, 4.3], [-1.4, 17, 3.6], [-0.7, 27, 2.2], [0, 60, 0.6], [0, 200, -8], [0, 560, -20]], PB = mkPath(WB), s0 = PB.sk[10], sE = PB.sk[WB.length - 1] - 2;
    const SHB = mono([[0, s0], [0.95, s0 + 0.5, 1.2], [PUP, s0 + 3.2, 30], [PUP + 0.45, s0 + 62], [PST, sE]]);
    const WM = [[60, 520, -110], [44, 300, -84], [30, 160, -54], [20, 80, -26], [14, 40, -8], [11, 23, 1], [4, 15, 6], [-5, 11.4, 4.5], [-8, 10.2, -0.5], [-5.6, 10.4, -5.2], [0, 11.2, -6.4], [3.8, 12.2, -3.4], [3.4, 12.9, 0.2], [1.2, 12.8, 2.4]],
      PM = mkPath(WM), mE = PM.sk[13], SHM = mono([[PIN - 0.4, PM.sk[1]], [PIN + 0.5, PM.sk[4]], [PIN + 1.45, mE - 5, 9], [PIN + 2.0, mE, 0]]);
    const roarK = t => sm5((t - PRO + 0.05) / 0.12) * (1 - 0.75 * sm5((t - PRO - 1.3) / 0.6)), stK = t => sm5((t - PUP - 0.05) / 1.5);
    const camA = t => { const k = sm5((t - PUP + 0.05) / 1.0); return [mix(-3.4, -3.0, k), mix(2.5, 2.2, k), mix(13.6, 12.6, k), mix(0.9, 0.2, k), mix(8.9, 46, k), mix(0, 1.5, k), mix(46, 56, k)]; };
    const camB = t => { const k = sm5((t - PIN - 0.9) / 1.6); return [mix(-6.5, -4.0, k), mix(4.6, 2.9, k), mix(27, 15.6, k), mix(1.5, 1.0, k), mix(13.5, 11.9, k), mix(0, 0.6, k), mix(50, 46, k)]; };
    const setC = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(); S.sky.position.copy(cp); S.sea.position.set(cp.x, SEAY, cp.z); S.c1.u.uCen.value.set(cp.x, cp.z); air(S, stK(t));
      S.post.vig = 0.4; S.post.fl = max(t >= PST ? 0.2 * (1 - sm5((t - PST) / 0.32)) : 0, sm5((t - PL + 0.42) / 0.36)); S.post.flc = t > PL - 1 ? '#ffffff' : '#fff0b8'; };
    G3D.def('c3:384p', { len: PL, R: PRO, fig: 2, models: ['rayquaza', 'rayquaza_mega'], edge: null, env: { rim: '#e6f6ff', glow: '#000000', fog: '#cfe3f7', glowH: 1, ink: '#07140f' },
      make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); for (const m of [S.trail, S.spray, S.crown, S.jet, S.xl].concat(S.pl, S.cone)) m.visible = false;
        const g0 = K.model('rayquaza'), g1 = K.model('rayquaza_mega'); if (!g0 || !g1) throw new Error('rayquaza_mega.glb mangler i pakken');
        const f = K.figure(g0, { glow: [[/BodyA1|BodyB1/, YEL]] }), fm = K.figure(g1, { glow: [[/Body/, YEL]] }); S.scene.add(f.root); S.scene.add(fm.root); S.figs.push(f, fm); S.f = f; S.fm = fm; f.set('uKf', KF); fm.set('uKf', KF);
        S.sn = mkSnake(T, f); const k = 31 / mkSnake(T, fm, CHM, 1).L; fm.root.scale.setScalar(k); S.sm = mkSnake(T, fm, CHM, k);
        S.fe = Object.keys(S.sm.rg.B).map(n => { const m = /^([LR])Feeler([A-D])(\d*)/.exec(n); return m ? { n, sd: m[1] === 'L' ? 1 : -1, g: 'ABCD'.indexOf(m[2]), i: +m[3] || 1 } : null; }).filter(Boolean); S.jw = bkey(S.sm.rg.B, 'Jaw'); return S; },
      act(S, t, o) { const T = S.T, f = S.f, fm = S.fm, U = K.U(), st = stK(t), rr = roarK(t), ch = max(0.5 * hit(t, 0.15, 0.3), 0.75 * hit(t, 0.45, 0.3), hit(t, 0.75, 0.6));
        S.gly = 0.3 + 0.9 * ch + 0.9 * hit(t, PUP, 1.2) + 0.9 * hit(t, PRO, 1.6); stage(S, t, 1); const c = S.c1.u; c.uL.value.set(mix(CY, CY - 60, st), 10.5, 560, 14); c.uWkOn.value = 0; c.uShOn.value = 0;
        U.uGlow.value = t < PST ? 0.9 * ch + 0.8 * sm5((t - 0.9) / 0.4) : 0.06 + 0.1 * rr;
        U.uShC.value.setRGB(mix(0.46, 0.72, st), mix(0.58, 0.84, st), mix(0.7, 0.92, st)); U.uRimK.value = 0.9 + 0.8 * st; U.uKeyC.value.setRGB(1.14 + 0.25 * st, 1.1 + 0.25 * st, 0.98 + 0.25 * st);   /* mot svart himmel må figuren lyses opp, ellers er den mørk mot mørk */
        S.dust.visible = t >= PUP && t < PUP + 2.6; if (S.dust.visible) { S.dust.position.set(0.6, 0, 1); S.dust.material.uniforms.uT0.value = PUP; }
        f.root.visible = t < PST; fm.root.visible = t >= PIN - 0.35;
        if (f.root.visible) { const sh = SHB(t), ant = sm5(t / 0.9) * (1 - sm5((t - PUP + 0.12) / 0.14)), fw = PB.dir(sh, 0.5), v = abs((SHB(t + 0.02) - SHB(t - 0.02)) / 0.04);
          S.sn.pose(s => { const q = PB.at(sh - s), nk = Math.exp(-s * s / 46); return [q[0] - fw[0] * 1.3 * ant * nk, q[1] - 0.7 * ant * nk, q[2] - fw[2] * 1.3 * ant * nk]; }, { v });
          if (f.mats.mask) { f.mats.mask.uniforms.uCrack.value = 1.15 + 1.5 * ch + 1.2 * sm5((t - 0.9) / 0.4); f.mats.mask.uniforms.uCrackC.value.setRGB(0.97, 0.86, 0.36 + 0.4 * ch); } f.eye(0, 0, 0.55); f.set('uFlK', 0); }
        if (fm.root.visible) { const sh = SHM(t), v = abs((SHM(t + 0.02) - SHM(t - 0.02)) / 0.04), hp = PM.at(sh), lw = 0.62 * sm5((t - PIN - 1.5) / 0.7);
          S.sm.pose(s => { const q = PM.at(sh - s), nk = Math.exp(-s * s / 34); return [q[0], q[1] + 0.9 * rr * nk, q[2]]; }, { v, look: [-9, 8.5 + 3 * rr, 9], lookW: lw });
          const rg = S.sm.rg, ax = new T.Vector3(0, 1, 0), az = new T.Vector3(1, 0, 0), wv = 0.05 + 0.05 * sm5(v / 60) + 0.05 * rr;
          for (const e of S.fe) { const ph = TAU * 0.8 * t - e.i * 0.44 + e.g * 1.7; rg.rot(e.n, ax, e.sd * wv * sin(ph)).rot(e.n, az, 0.7 * wv * sin(ph * 0.83 + 1.3)); }
          if (S.jw) rg.rot(S.jw, az, JAW * (0.6 * rr + 0.03));
          if (fm.mats.mask) { fm.mats.mask.uniforms.uCrack.value = 1.1 + 0.35 * rr + 0.3 * hit(t, PIN + 0.3, 1.2); fm.mats.mask.uniforms.uCrackC.value.setRGB(1, 0.8, 0.22 + 0.2 * rr); } fm.eye(0, 0, 0.55); fm.set('uFlK', 0); } },
      shots: [[0, (S, u, a, t) => { setC(S, camA(t), t); S.post.sh = X.hk(S, t, PUP, 1.1, 1.6, 's'); }],
        [PIN - 0.1, (S, u, a, t) => { setC(S, camB(t), t); const h = S.sm.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.sh = X.hk(S, t, PRO, 1.5, 2.2, 'b', h); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.26; S.post.spd = 0.5 * roarK(t); S.post.spc = '#ffe9a0'; }]] });
    X.snd.rqgull = () => { pks('Dragon Dance', 0.4, { rate: 0.7, len: 1.6, fade: 1 }); if (hasT()) tone(880, 0, 0.9, 0.05, 'sine', 1320); return [30, 30, 80]; };
    X.reg('c3:384p', { spid: 384, swirl: 0, skin: SKIN, roar: () => PRO, look: REG.look, cues: [[0.15, 'rqtrinn', 0], [0.45, 'rqtrinn', 1], [0.75, 'rqtrinn', 2], [PUP, 'rqopp'], [PST, 'rqgull'], [PIN + 0.2, 'rqstig'], [PRO, 'cry']],
      fx(S, t, P, q) { const g = C.g, sk = P.shock || (P.shock = []);
        for (const e of [[PUP, [0.6, 3, 1], 600, 22, 0.7], [PRO, S.sm.J[0], 620, 22, 0.8]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 12 + a * e[2], w: 30 + 40 * a, a: e[3] * (1 - a / e[4]) }); }
        /* streken opp, og det gylne glimtet der han ble borte */
        if (t > PUP && t < PST) { const h = S.sn.J[0], a = K.proj(h[0], h[1], h[2]), b = K.proj(0.3, 10, 2.6); if (a.z < 1 && b.z < 1) { const k = 1 - sm5((t - PST + 0.5) / 0.5); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(a.x, a.y, b.x, b.y); gr.addColorStop(0, `rgba(225,255,236,${(0.9 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(60,255,150,0)'); g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.restore(); } }
        { const a = t - PST; if (a > -0.25 && a < 1.3) { const sp = t < PIN - 0.1 ? K.proj(0, 560, -20) : K.proj(WM[1][0], WM[1][1], WM[1][2]), k = a < 0 ? sm5(1 + a / 0.25) : 1 - sm5(a / 1.3); if (sp.z < 1) { C.blob(sp.x, sp.y, 26 + 60 * k, '#fff6d8', 0.9 * k, 1); C.blob(sp.x, sp.y, 110 + 90 * k, '#ffc94a', 0.4 * k, 1); C.rays(sp.x, sp.y, { n: 6, rot: 0.3 + 0.4 * a, r0: 4, r1: 200 * k, col: '#ffe9a0', a: 0.5 * k, wid: 0.12 }); } } }
        /* brølet: gull bak hodet */
        { const rr = roarK(t); if (rr > 0.02) { const h = S.sm.J[0], p = K.proj(h[0], h[1], h[2]); if (p.z < 1) C.blob(p.x, p.y, 120, '#ffd66a', 0.22 * rr, 1); } } } }); }

  /* ---------- Arenaen i kampen ('c3:384a'): toppen av tårnet slik filmen sluttet. Stupet har blåst skyhavet bort i en stor ring rundt tårnet: klar luft, havet langt
     under, skyveggen i det fjerne, og tegnet i gulvet som puster. Han er Gen 5-bildet lyst av stedet, svevende over hellene med åpen himmel bak og under seg («Ikke bein!»).
     Når stedet slår til (Jet Stream), feier et vindkast over toppen. I raseriet (Delta Stream) løftes toppen til stratosfæren: svart himmel, stjerner, ozonlaget grønt. ---------- */
  const AHOME = [0.25, 0, -2.9];   /* sett fra kampens kamera: 12° til høyre, midt i den åpne kilen mellom søylene bak */
  if (typeof ARENA !== 'undefined') ARENA.def(384, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#0d2f8a'); gr.addColorStop(0.7, '#2b78e6'); gr.addColorStop(1, '#bfe4fa'); g.fillStyle = gr; g.fillRect(0, 0, 512, 232);
      const gc = g.createLinearGradient(0, 228, 0, 300); gc.addColorStop(0, '#f2f6fd'); gc.addColorStop(1, '#8fa8dc'); g.fillStyle = gc; g.fillRect(0, 228, 512, 80); C.blob(330, 96, 60, '#fff6e0', 0.9, 1);
      const gf = g.createLinearGradient(0, 290, 0, 384); gf.addColorStop(0, '#b8a684'); gf.addColorStop(1, '#8a7a60'); g.fillStyle = gf; g.beginPath(); g.ellipse(256, 420, 420, 140, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(214,170,74,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(256, 372, 230, 46, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(256, 372, 112, 22, 0, 0, TAU); g.stroke();
      for (const q of [[70, 300, 22, 150], [452, 296, 20, 140]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#8a7c64'); gp.addColorStop(1, '#c9b890'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); g.fillRect(q[0] - q[2] / 2 - 5, q[1] - q[3] - 7, q[2] + 10, 8); } },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Hurricane']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(384, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#e6f6ff', glow: '#000000', fog: '#cfe3f7', glowH: 1, ink: '#07140f' },
    cam: () => ({ fv: CB[6], cp: CB.slice(0, 3), kq: 0.02, tg: CB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); for (const m of [S.trail, S.spray, S.crown, S.jet, S.dust, S.xl].concat(S.pl, S.cone)) m.visible = false; return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT } = st, fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.2) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.2), rg = sm5(p2);
      S.gly = 0.1 + 0.1 * pu + 0.7 * fk + 1.1 * zap + 0.25 * rg; stage(S, t, 1); const c = S.c1.u; c.uL.value.set(mix(CY, CY - 60, rg), 10.5 + 5 * zap, 560, 14); c.uWkOn.value = 0; c.uShOn.value = 0; c.uCen.value.set(S.cp[0], S.cp[2]);
      S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.sea.position.set(S.cp[0], SEAY, S.cp[2]); air(S, rg);
      S.zap = zap; S.fk = fk; S.chg = chg; S.rg = rg; S.pu = pu; S.fa = fa; },
    scene(As, S3, sn, q) { const P = q.P, g = C.g, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, rg = S3.rg || 0, pu = S3.pu || 0, fa = S3.fa == null ? -1 : S3.fa;
      if (fa >= 0.3 && fa < 1.5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = (fa - 0.3) * (1.6 + rnd(i, 3)) - rnd(i, 5) * 0.5; if (k < 0 || k > 1) continue; const y = 120 + 230 * rnd(i, 7), x = 560 - 660 * k, l = 50 + 90 * rnd(i, 9);
          g.strokeStyle = `rgba(210,255,232,${(0.5 * sin(k * PI)).toFixed(3)})`; g.lineWidth = 1 + rnd(i, 11); g.beginPath(); g.moveTo(x, y + k * 26); g.lineTo(x + l, y + k * 26 - 7); g.stroke(); } g.restore(); }
      C.lightSet({ amb: C.blend('#e6f0fb', '#aebfe8', rg), sat: 1.04, lift: C.blend('#0c1c34', '#04081a', rg), lights: [{ col: '#fff4dc', a: 0.16, h: 0.5 }, { col: '#ffe08a', a: 0.1 * pu + 0.4 * fk + 0.4 * zap, h: 0.3 }], rim: [{ col: '#fff4d8', dx: 0.5, dy: -1, a: 0.6 + 0.2 * rg }, { col: '#bfe0ff', dx: -0.6, dy: 0.6, a: 0.22 }],
        me: { amb: C.blend('#e6f0fb', '#aebfe8', rg), sat: 1.02, lights: [{ col: '#fff4dc', a: 0.18, h: 0.6, top: 1 }, { col: '#d8ffe8', a: 0.45 * zap + 0.2 * chg, h: 0.5 }], rim: [{ col: '#fff4d8', dx: 0.45, dy: -1, a: 0.55 }] } });
      C.contact(As.foe[0] + 4, As.foe[1] + 30, 46 * As.fk, { a: 0.3, col: '#1a2030', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#1a2030', sy: 0.2 });
      P.bloom = 0.18 + 0.2 * zap + 0.1 * fk; P.bloomT = 0.93; P.vig = 0.32 + 0.14 * rg; P.vigc = '#02060c'; P.grain = 0; P.grade = { tint: '#ffffff', sat: 1.06, con: 1.04 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.3 * zap; } });
})();
