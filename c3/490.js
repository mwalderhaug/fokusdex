'use strict';
/* Fokusdex – Manaphy i 3D (steg 5.7, bygget av Fable 11.12 etter work/FABLE.md, work/raids3d/research/fromsoft.md og bevegelseskortet). Hentes av G3C.load(490).
   'c3:490'  introen «Flo». Fjære sjø ved soloppgang, ytterst i skjærgården. Manaphy sover i en fjærepytt på et svaberg. Sola vekker den, den finner en liten
             hjertefisk som ligger igjen på det tørre, og kaller på havet. Havet kommer som én stor, blank bølge full av liv, deler seg rundt den lille kroppen
             og løfter alt som lå tørt. Der prinsen våkner, kommer havet hjem.
   'c3:490a' arenaen i kampen: svaberget ved flo sjø, slik filmen sluttet. Stedets hendelse (Raging Tide) er dønningen som kommer igjen.
   1 enhet = 1 m. Manaphy er 0,3 m i Pokédex og 0,62 m her (til issen; antennene er 1,2 m lange). Målestokken er jernstaken med seilingsmerke (2,6 m), fyret
   langt ute (14 m) og hvalen (16 m). Havet ligger mot −z, og sola står opp der, litt til venstre. Kampens kamera ser mot −z.
   KROPPEN: arkivets modell har ingen animasjoner, og bennavnene var uleselige (work/raids3d/manaphy/verktoy/ben_navn.js ga dem navn). Alt skrives her, i figurens
   egne akser (X.rig: X venstre, Y opp, Z fram). Antennene er to kjeder på ti ledd som pekes ledd for ledd, med etterslep fra fjærer.
   Det som er bygget, prinsippene fra researchen, klagene og det som er åpent: work/raids3d/manaphy/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const alt = () => String((G3D.alt && G3D.alt[490]) || ''), dbg = () => typeof window !== 'undefined' ? window : {};
  const pls = (t, t0, up, dn) => t < t0 ? 0 : t < t0 + up ? sm5((t - t0) / up) : Math.exp(-(t - t0 - up) / dn);   /* et slag: opp på up sekunder, og så ut med tidskonstanten dn */
  const bump = x => x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x), win = (t, a, b, r) => sm5((t - a) / (r || 0.3)) * (1 - sm5((t - b) / (r || 0.3)));

  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (målt i 10 ms-steg: work/raids3d/manaphy/dreiebok.md): fire dype dunk over en flate av strykere,
     og innsatsen på 4,82. Filmens klokke starter PRE sekunder før låta (def.at = −PRE): forspillet har bare stedets egne lyder. ---------- */
  const PRE = 7.0, s2t = s => PRE + s;
  const SONG = { D: [0.01, 1.215, 2.415, 3.62], HUSH: 4.6, HIT: 4.82, BAR: 2.4, NAME: 4.82 + 12.0 };
  /* v2 (Jazz 14.12: «Bølgene kommer alt for raskt», «Backflippen må gjøres mer smooth», «korte video litt ned»): 26,4 s i stedet for 42,6. Forspillet er 7 s, bølgen
     bruker lengre tid nær skjæret (den reiser seg i 1,3 s og bruker over tre sekunder på å gå forbi), hvalen forbi skjæret, svømmingen og spranget er tatt ut, og
     saltoen er én rolig runde fra knausen og ned på den igjen. v1 ligger i c3/490v1.js bak nøkkelen G3D.alt[490] = 'v1'. */
  const Q = { SUN: 3.6, WAKE: 3.8, YAWN: 4.05, UP: 4.75, LAND: 5.25, SHAKE: 5.33, SEE: 6.08, HOP: 6.38, CALL: PRE, D: SONG.D.map(s2t), HUSH: s2t(SONG.HUSH), HIT: s2t(SONG.HIT),
    FREE: 15.7, JOY: 16.3, FLIP: 18.1, BACK: 19.15, BREACH: 20.9, NAME: s2t(SONG.NAME), LEN: s2t(SONG.NAME) + 2.6 };

  /* ---------- MÅLENE ---------- */
  const SC = 2.05;                       /* figurens skala: modellens 0,304 til issen blir 0,62 m */
  const MID = [0, 0.15, 0];              /* tyngdepunktet i modellens mål (mellom brystet og det store hodet): kroppen dreies om det i vann og i lufta */
  const PC = [1.65, 1.35];               /* fjærepytten (x, z) */
  const KN = [0, -1.6];                  /* knausen den står på når den kaller, og i kampen */
  const FISHP = [-2.55, -4.25];          /* pytten der hjertefisken ligger igjen */
  const POLE = [-8.4, -3.4];             /* jernstaken på naboskjæret */
  const LHOUSE = [165, -410];            /* fyret */

  /* ---------- BAKKEN: svaberget og sandflatene som én høydefunksjon (brukes til nettet, til høydekartet havet leser dybden fra, og til å sette ting på berget) ---------- */
  const G2 = (x, z, cx, cz, rx, rz, p) => Math.exp(-Math.pow(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2, p || 1));
  const vnJ = (x, z, s) => { const i = floor(x), j = floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), h = (a, b) => rnd(a * 57 + b * 131, s);
    return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const rockRaw = (x, z) => { let h = -1.75 + 2.15 * G2(x, z, 0.3, 1.6, 5.2, 8.0, 1.5);          /* hovedryggen, 10 × 16 m ved fjære */
    h += 0.42 * G2(x, z, KN[0], KN[1], 1.2, 1.25, 1.6);                                          /* knausen */
    h -= 1.0 * G2(x, z, PC[0], PC[1], 1.55, 1.25, 1.7);                                          /* fjærepytten */
    h += 0.5 * G2(x, z, 1.5, 7.2, 1.9, 1.7, 1.3);                                                /* le-knausen */
    h -= 0.22 * G2(x, z, FISHP[0], FISHP[1], 0.62, 0.5, 1.4);                                    /* den lille pytten der fisken ligger */
    const n1 = -1.75 + 2.2 * G2(x, z, POLE[0], POLE[1], 2.3, 3.1, 1.4), n2 = -1.75 + 1.45 * G2(x, z, 6.8, -7.5, 1.7, 2.2, 1.3), n3 = -1.75 + 1.2 * G2(x, z, -5.2, 6.5, 1.5, 1.2, 1.2), n4 = -1.75 + 1.9 * G2(x, z, 11.5, 3.0, 2.0, 2.6, 1.4);
    h = max(h, n1, n2, n3, n4);
    return h + 0.07 * (vnJ(x * 0.9, z * 0.9, 3) - 0.5) + 0.025 * (vnJ(x * 3.1, z * 3.1, 5) - 0.5); };
  /* Y0: knausens topp er y = 0 i verden (arenaen i kampen sikter på bakken under den legendariske). Tallene i kommentarene og kameraene er «tegnede» høyder, med flomålet på −0,12. */
  const Y0 = rockRaw(KN[0], KN[1]), rockH = (x, z) => rockRaw(x, z) - Y0, sandH = (x, z) => -1.0 - Y0 + (z < 0 ? 0.013 : 0.004) * z, groundH = (x, z) => max(rockH(x, z), sandH(x, z));
  const LOW = -2.3 - Y0, HIGH = -0.12 - Y0, POOLY = 0.05 - Y0;   /* havnivået ved fjære og flo, og vannspeilet i pytten */

  /* ---------- KROPPEN: riggen i figurens egne akser. Vinkler i grader. Om X: pluss = bøyes fram (det som peker opp, tipper mot ansiktet). Om Y: pluss = dreies mot
     venstre. Om Z: pluss = venstre side opp. Høyre side speiles i setBody. ---------- */
  const ANT = s => Array.from({ length: 10 }, (_, i) => s + 'Ant' + (i + 1));
  const mkRig = (T, f) => { const R = X.rig(f), B = R.B, AX = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }, q0 = new T.Quaternion(), e0 = new T.Euler(), v0 = new T.Vector3();
    const G = { R, B, begin() { R.reset(); return G; }, rot(n, ax, deg) { if (deg) R.rot(n, AX[ax], deg * RAD); return G; },
      /* roten: punktet piv i modellens mål (føttene [0, 0, 0] når den står, tyngdepunktet når den svømmer) settes i p (verden), med kursen psi (om loddlinja,
         0 = ansiktet mot +z), stigningen th (pluss = nesen ned) og rullen ph */
      place(p, psi, th, ph, sc, piv) { e0.set(th * RAD, psi * RAD, ph * RAD, 'YXZ'); f.root.quaternion.setFromEuler(e0); f.root.scale.setScalar(sc || SC); piv = piv || [0, 0, 0];
        v0.set(piv[0], piv[1], piv[2]).multiplyScalar(sc || SC).applyQuaternion(f.root.quaternion); f.root.position.set(p[0] - v0.x, p[1] - v0.y, p[2] - v0.z); G.sc = sc || SC; return G; },
      toW(x, y, z) { v0.set(x, y, z).multiplyScalar(G.sc).applyQuaternion(f.root.quaternion).add(f.root.position); return [v0.x, v0.y, v0.z]; },
      dirF(d) { v0.set(d[0], d[1], d[2]).applyQuaternion(q0.copy(f.root.quaternion).invert()); return v0.clone(); },
      ant(s, dirs) { R.chain(ANT(s).concat([s + 'AntEnd']), dirs.concat([dirs[9]])); return G; } };
    return G; };

  /* Holdningene (grader per ledd, se setBody). Fasiten er kampbildet (work/raid/spr/490.png) og bevegelseskortet fra spillene (SV, XY, Legends: Arceus): liten og
     oppreist på to korte bein, armene alltid ut til sidene med tuppene litt opp, det store hodet, og antennene i en bue opp og bak.
     stand  i ro, som i spillene          call   kallet (Heart Swap i spillene): rak, brystet fram, armene ut og litt opp, hodet løftet
     sleep  sammenkrøpet i vannet          yawn   strekker seg: armene opp og ut, hodet bakover
     peek   nysgjerrig: lener seg fram     joy    glad (Legends: Arceus, Take Heart): armene ut og opp
     brace  mot vinden: lent fram, armene litt bak     reach  armene fram og sammen (før den skyver havet til side)
     swim   svømmer: kroppen vannrett, armene spredt som en sjøstjerne, beina samlet bak
     tuck   saltoen: knærne opp, armene inn */
  const POSE = {
    stand: { th: 4, hip: 0, ch: 2, hd: -4, thigh: 0, knee: 0, foot: 0, spl: 0, armU: 6, armF: 4, curl: 7, armT: 0 },
    call:  { th: -4, hip: -2, ch: -8, hd: -14, thigh: 0, knee: 0, foot: 0, spl: 3, armU: 20, armF: -6, curl: 9, armT: 0 },
    sleep: { th: 58, hip: -18, ch: 20, hd: 22, thigh: -62, knee: 50, foot: 10, spl: -8, armU: -34, armF: 50, curl: -12, armT: 30 },
    yawn:  { th: -12, hip: 4, ch: -14, hd: -24, thigh: 10, knee: 8, foot: 20, spl: 6, armU: 52, armF: -10, curl: 12, armT: 0 },
    peek:  { th: 24, hip: -8, ch: 10, hd: -6, thigh: -8, knee: 6, foot: 0, spl: 0, armU: -6, armF: 18, curl: 4, armT: 10 },
    joy:   { th: -6, hip: 0, ch: -8, hd: -10, thigh: 4, knee: 0, foot: 8, spl: 6, armU: 46, armF: 0, curl: 14, armT: 0 },
    brace: { th: 20, hip: -6, ch: 6, hd: -16, thigh: -6, knee: 10, foot: -6, spl: 8, armU: -8, armF: -26, curl: -6, armT: -20 },
    reach: { th: 10, hip: -4, ch: 4, hd: -8, thigh: 0, knee: 4, foot: 0, spl: 4, armU: 8, armF: 74, curl: 4, armT: 60 },
    swim:  { th: 78, hip: 6, ch: -8, hd: -42, thigh: 22, knee: 8, foot: 40, spl: -10, armU: 4, armF: -14, curl: 6, armT: 0 },
    tuck:  { th: 30, hip: -20, ch: 22, hd: 18, thigh: -70, knee: 60, foot: 10, spl: -6, armU: -20, armF: 40, curl: -10, armT: 20 } };
  const PK = ['th', 'hip', 'ch', 'hd', 'thigh', 'knee', 'foot', 'spl', 'armU', 'armF', 'curl', 'armT'];
  const blend = W => { const o = {}; let s = 0; for (const k of PK) o[k] = 0; for (const k in W) s += W[k]; for (const k in W) { const p = POSE[k], w = W[k] / (s || 1); if (!p || !w) continue; for (const q of PK) o[q] += p[q] * w; } return o; };
  /* Antennenes form: vinkelen fra «rett opp» mot «bak» for hvert ledd (lagt sammen fra roten), og spredningen ut til siden. rest er modellens egen hvile
     (lest av kilden): en bue opp og bak, og de fire ytterste leddene rett ned mot bakken. vee er Heart Swap: rett opp, delt i en V. */
  const ASH = { rest: { a: [48, 65, 99, 131, 155, 178, 180, 180, 180, 178], s: 7 }, vee: { a: [6, 3, 0, -2, -4, -5, -6, -6, -6, -6], s: 19 }, up: { a: [24, 30, 38, 46, 54, 62, 68, 72, 76, 78], s: 16 },
    back: { a: [70, 82, 90, 96, 100, 102, 104, 104, 104, 104], s: 9 }, drift: { a: [46, 52, 57, 60, 62, 63, 62, 61, 59, 57], s: 30 }, wind: { a: [28, 38, 47, 54, 60, 64, 67, 69, 70, 71], s: 15 }, perk: { a: [30, 40, 58, 80, 104, 128, 146, 158, 166, 170], s: 12 } };
  const ablend = W => { const o = { a: new Array(10).fill(0), s: 0 }; let s = 0; for (const k in W) s += W[k]; for (const k in W) { const p = ASH[k], w = W[k] / (s || 1); if (!p || !w) continue; for (let i = 0; i < 10; i++) o.a[i] += p.a[i] * w; o.s += p.s * w; } return o; };
  /* Setter kroppen. o = holdningen (blend), p = punktet i verden (føttene, eller tyngdepunktet med e.mid), psi/th/ph = kursen, stigningen (lagt til holdningens) og
     rullen, og e = tillegg: hy/hx/hz hodet (gir, nikk, skakke), cy/cz brystet (vri, helling), al/ar armene [opp, fram, krøll], ll/lr beina [lår, kne], sq = sammenpresset
     (0–1: kroppen kortere og bredere, i landinger), A = antennenes form (ablend), aw = [[dx, dy, dz] per ledd] etterslepet i VERDEN (fjærene og vinden), og
     hl = hvor mye antennene følger hodet (grader: [nikk, gir, skakke], alt forsinket av fjærene i manAt). */
  const setBody = (S, o, p, psi, th, ph, e) => { const G = S.G, T = S.T; e = e || {}; G.begin(); G.place(p, psi, o.th + (th || 0), ph || 0, e.sc, e.mid ? MID : null);
    if (e.sq) { const q = e.sq; S.f.root.scale.set(G.sc * (1 + 0.22 * q), G.sc * (1 - 0.26 * q), G.sc * (1 + 0.22 * q)); }
    G.rot('Hips', 'x', o.hip); G.rot('Chest', 'y', e.cy || 0).rot('Chest', 'z', e.cz || 0).rot('Chest', 'x', o.ch);
    G.rot('Head', 'y', e.hy || 0).rot('Head', 'x', o.hd + (e.hx || 0)).rot('Head', 'z', e.hz || 0);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', a = (sd > 0 ? e.al : e.ar) || [0, 0, 0], l = (sd > 0 ? e.ll : e.lr) || [0, 0], cu = o.curl + a[2];
      G.rot(s + 'Arm1', 'y', -sd * (o.armF + a[1])).rot(s + 'Arm1', 'z', sd * (o.armU + a[0])).rot(s + 'Arm1', 'x', o.armT);
      G.rot(s + 'Arm2', 'z', sd * cu * 0.7); G.rot(s + 'Arm3', 'z', sd * cu); G.rot(s + 'Arm4', 'z', sd * cu * 1.3);
      G.rot(s + 'Thigh', 'x', o.thigh + l[0]).rot(s + 'Thigh', 'z', sd * o.spl); G.rot(s + 'Leg', 'x', o.knee + l[1]); G.rot(s + 'Foot', 'x', o.foot); }
    /* antennene: hvert ledd peker dit formen sier, i en bæreramme som følger kursen og (forsinket) hodet, pluss etterslepet i verden */
    { const A = e.A || ASH.rest, qC = S.qC || (S.qC = new T.Quaternion()), eC = S.eC || (S.eC = new T.Euler()), qH = S.qH || (S.qH = new T.Quaternion()), d = S.vC || (S.vC = new T.Vector3()), hl = e.hl || [0, 0, 0];
      eC.set((o.th * 0.55 + (th || 0)) * RAD, psi * RAD, (ph || 0) * RAD, 'YXZ'); qC.setFromEuler(eC);
      for (const sd of [1, -1]) { const dirs = [];
        for (let i = 0; i < 10; i++) { const k = i / 9, an = A.a[i] * RAD, sp = A.s * RAD * sd * (0.35 + 0.65 * k); d.set(sin(sp) * (0.4 + 0.6 * abs(cos(an)) + 0.6 * abs(sin(an))), cos(an), -sin(an));
          eC.set(hl[0] * RAD * (1 - 0.5 * k), hl[1] * RAD * (1 - 0.6 * k), hl[2] * RAD * (1 - 0.3 * k), 'YXZ'); d.applyQuaternion(qH.setFromEuler(eC)).applyQuaternion(qC);
          if (e.aw) { const w = e.aw[sd > 0 ? 0 : 1][i]; d.x += w[0]; d.y += w[1]; d.z += w[2]; } d.normalize(); dirs.push(G.dirF([d.x, d.y, d.z])); }
        G.ant(sd > 0 ? 'L' : 'R', dirs); } }
    return G; };

  /* Ansiktet. Øynene og munnen er atlas på 2 × 4 ruter (teksturene er 128 × 256). Rutene er funnet med prøvekroken (MNP.face). face(S, eye, mouth): navnene under. */
  const EYE = { open: [0, 0], half: [0, 0.25], shut: [0, 0.5], wince: [0, 0.75], stern: [0.5, 0], glad: [0.5, 0.25] };   /* glad = buer (∩ ∩), shut = sover (∪ ∪) */
  const MTH = { smile: [0, 0], open: [0, 0.25], big: [0, 0.5], flat: [0, 0.75] };
  const face = (S, eye, mouth, raw) => { const f = S.f, e = raw ? eye : EYE[eye] || EYE.open, m = raw ? mouth : MTH[mouth] || MTH.smile; f.eye(e[0], e[1], 0); const mo = f.mats.Mouth; if (mo) mo.uniforms.uUvOff.value.set(m[0], m[1]); };

  /* Figurens skyggelegger får det filmen trenger i tillegg (lappet inn i motorens, som Kyurem og Mew gjør): vannet (uWl: det som er under vannspeilet, farges av
     vannet og får kaustikk), og kraften (uPow: antennekulene og steinen i brystet lyser rosa når den kaller). */
  const figPatch = (T, f) => { const U = { uWl: K.uv(new T.Vector4(-99, 0, 0, 0)), uWlC: K.uv(new T.Vector3(0.45, 0.9, 0.9)), uPow: K.uv(new T.Vector4(0, 0, 0, 0)), uPowC: K.uv(new T.Vector3(1, 0.42, 0.72)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uWl, uPow; uniform vec3 uWlC, uPowC;\nvoid main(){')
        .replace('vec3 base = tx.rgb;', 'vec3 base = tx.rgb;' + (k === 'Eye' ? ' if (distance(tx.rgb, vec3(.396, .753, .863)) < .07) discard;' : k === 'Mouth' ? ' if (min(tx.r, min(tx.g, tx.b)) > .34 && tx.b >= tx.r - .02) discard;' : ''))
        .replace(a, a + ` { float dw = uWl.x - vW.y; if (dw > 0.) { float kw = 1. - exp(-dw * 1.6); col = mix(col, col * uWlC, .6 + .35 * kw); col = mix(col, vec3(.16, .62, .62), .16 + .3 * kw); vec3 cv = voro(vW.xz * 2.6 + vec2(uTime * .22, -uTime * .17)); col += vec3(.9, 1., .8) * step(cv.y - cv.x, .11) * uWl.y * max(N.y, 0.) * exp(-dw * 1.2) * .5; } }
        { float tip = step(.64, vO.y) * uPow.x + step(distance(vO, vec3(0., .075, .062)), .03) * uPow.y; col = mix(col, uPowC * 1.15 + .12, min(tip, 1.) * .85); }`);
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Skyggeleggerne i stedet (omgivelsene tegnes mykt) ----------
     TIDE er havets høyde (deles av havets hjørner og av alt som kan ligge under vann): uTd = (nivået bak fronten, nivået foran, frontens z midt i, kammens høyde),
     uTd2 = (krummingen, kløften rundt skjæret: hvor langt midten holdes igjen, kammens bredde foran, bredden bak), uTd3 = (dønningen, kløftens halvbredde,
     hvor mye kammen senkes i kløften). Fronten går mot +z, og alt bak den (lavere z) er oversvømt. */
  /* v3 (Jazz 14.12: «bølgene beveger seg ikke slik bølger gjør spesielt ikke på størrelsen der»): bølgen er en dønning som reiser seg mens den går (12–15 m/s, som en
     ekte bølge på 12 m like før den brekker), med en bratt forside og en lang rygg, dønning bak (et sett), og et drag foran der vannet suges inn mot foten. Når den
     brekker (uTd4.x), kastes toppen framover og ned (seaP i havets hjørner flytter flaten også vannrett, så leppa henger over og faller).
     uTd4 = (brekket 0–1, kastet framover i m, dønningen bak 0–1, draget foran 0–1). */
  const TIDE = `uniform vec4 uTd, uTd2, uTd4; uniform vec3 uTd3;
float tdFront(float x){ return uTd.z - uTd2.x * x * x - uTd2.y * exp(-x * x / (uTd3.y * uTd3.y)); }
float tdS(vec2 p){ return p.y - tdFront(p.x); }
float tdSwell(vec2 p, float t){ return uTd3.x * (sin(p.y * .21 + p.x * .05 + t * .9) * .6 + sin(p.y * .47 - p.x * .19 + t * 1.3 + 1.7) * .3 + sin(p.x * .83 + p.y * .31 - t * 1.7) * .1); }
float tdTop(float x){ return uTd.w * (1. + .09 * sin(x * .19 + 1.3) + .05 * sin(x * .53 + 4.) + .03 * sin(x * 1.37)) * (1. - uTd3.z * exp(-x * x / (uTd3.y * uTd3.y))); }
float tdBase(float s){ return mix(uTd.y, uTd.x, 1. - smoothstep(-uTd2.w * .6, uTd2.z * .5, s)); }
float seaY(vec2 p, float t){ float s = tdS(p), w = s < 0. ? uTd2.w : uTd2.z, top = tdTop(p.x), fl = 1. - smoothstep(-uTd2.w * .6, uTd2.z * .5, s);
  float h = top * exp(-s * s / (w * w));
  h += top * uTd4.z * (.36 * exp(-pow((s + uTd2.w * 1.9) / (uTd2.w * .62), 2.)) + .2 * exp(-pow((s + uTd2.w * 3.6) / (uTd2.w * .7), 2.)));   /* dønningen bak: to lavere rygger */
  h -= uTd4.w * min(top * .1, .75) * exp(-pow((s - uTd2.z * 2.3) / (uTd2.z * 1.5), 2.));                                                     /* draget foran foten */
  return tdBase(s) + h + tdSwell(p, t) * fl; }
`;
  /* ENV er lyset og himmelen (deles av alt): uSun = retningen mot sola og hvor mye av den som er oppe (0–1), uLine = høyden skyggen har krøpet ned til i soloppgangen,
     uPool = pytten (x, z, radius, vannspeilet), uWet = hvor vått berget er etter bølgen, uGl = glitteret. */
  const ENV = `uniform vec4 uSun, uPool, uPu; uniform vec3 uSunC, uSkyZ, uSkyH, uSeaF, uAmbC; uniform float uLine, uWet, uCld;
float pulseK(vec2 p){ float dd = distance(p, uPu.xy) - uPu.z, w = 1.1 + uPu.z * .03; return exp(-dd * dd / (w * w)) * uPu.w; }
float sunLit(vec3 w){ return smoothstep(uLine - .3, uLine + .3, w.y) * uSun.w; }
float cloudK(vec3 d){ float h = max(d.y, .02); vec2 q = d.xz / (h + .16); float n = fbm(q * vec2(.42, .9) + vec2(uTime * .005, 3.)); return smoothstep(.47, .74, n) * smoothstep(.015, .11, d.y) * (1. - smoothstep(.4, .85, d.y)); }
vec3 skyBase(vec3 d){ float h = clamp(d.y, 0., 1.), cs = max(dot(d, uSun.xyz), 0.); vec3 c = mix(uSkyH, uSkyZ, pow(h, .5));
  c += uSunC * (pow(cs, 8.) * .045 + pow(cs, 48.) * .12) * (.4 + .6 * uSun.w); return c; }
vec3 skyC(vec3 d, float cl){ d = normalize(d); vec3 c = skyBase(d);
  if (cl > 0.) { float k = cloudK(d) * cl * uCld, cs = max(dot(d, uSun.xyz), 0.); vec3 lit = mix(vec3(1., .80, .78), uSunC * 1.2, .3 + .7 * pow(cs, 2.)), sh = mix(uSkyZ, vec3(.60, .52, .66), .55);
    c = mix(c, mix(sh, lit, clamp(1.5 - 1.6 * k, 0., 1.)), min(k * 1.2, .92)); }
  if (d.y < 0.) c = mix(c, uSeaF, smoothstep(0., -.015, d.y)); return c; }
vec3 skyAmb(vec3 N){ return uAmbC * (.62 + .38 * N.y); }
float caus(vec2 p, float t){ vec3 a = voro(p * 1.9 + vec2(t * .21, -t * .13)), b = voro(p * 2.7 + vec2(-t * .17, t * .19) + 7.); return smoothstep(.13, .0, a.y - a.x) * .65 + smoothstep(.1, .0, b.y - b.x) * .45; }
`;
  /* Det som kan ligge under vann (berget og sanden): farges av vannet etter dybden og får kaustikk når sola er oppe. */
  const UNDER = `float poolD(vec3 w){ vec2 q = (w.xz - uPool.xy) / vec2(uPool.z, uPool.z * .82); return dot(q, q) < 1.9 ? uPool.w - w.y : -1.; }
vec3 underW(vec3 col, vec3 w){ float d = max(seaY(w.xz, uTime) - w.y, poolD(w)); if (d <= 0.) return col; float k = 1. - exp(-d * .8);
  col = mix(col, col * vec3(.5, .9, .92), .35 + .5 * k); col = mix(col, vec3(.08, .42, .5), k * .3);
  col += uSunC * caus(w.xz, uTime) * exp(-d * .5) * smoothstep(0., .12, d) * .5 * sunLit(vec3(w.x, w.y + d, w.z)); return col; }
`;
  const SKYF = `varying vec3 vW;
${CO}
${ENV}
float isle(float az){ float m = smoothstep(.5, .72, abs(az)) * (1. - smoothstep(2.2, 2.6, abs(az))) + smoothstep(2.75, 2.95, abs(az)); return max(fbm(vec2(az * 7., 2.)) - .43, 0.) * .11 * m + max(fbm(vec2(az * 19., 5.)) - .5, 0.) * .03 * m; }
void main(){ vec3 d = normalize(vW - cameraPosition); vec3 c = skyC(d, 1.); float cs = max(dot(d, uSun.xyz), 0.);
  if (d.y > 0.) c += uSunC * (smoothstep(.99982, .99993, cs) * 1.5 + smoothstep(.9988, .99993, cs) * .2) * (1. - .7 * cloudK(d) * uCld);
  float az = atan(d.x, -d.z), ih = isle(az); if (d.y < ih && d.y > -.01) c = mix(mix(vec3(.22, .25, .33), uSkyH, .45), c, smoothstep(ih - .002, ih + .002, d.y));
  gl_FragColor = vec4(c, 1.); }`;
  /* Svaberget: glattskurt granitt, varm grå med korn og mørke årer. Under flomålet er det mørkt og vått, med rur og et belte av tang, og etter bølgen er alt vått
     og speiler himmelen. vN er nettets normal; kornet legges på i skyggeleggeren. */
  const ROCKF = `varying vec3 vW, vN;
${CO}
${TIDE}
${ENV}
${UNDER}
void main(){ vec2 p = vW.xz; float n1 = fbm(p * .8), n2 = vn(p * 7.), n3 = vn(p * 29. + vW.y * 13.), e = .06;
  vec3 N = normalize(vN + vec3(vn(p * 7. + vec2(e, 0.)) - n2, 0., vn(p * 7. + vec2(0., e)) - n2) * 1.6 + vec3(vn(p * 29. + vec2(e, 0.)) - vn(p * 29.), 0., vn(p * 29. + vec2(0., e)) - vn(p * 29.)) * .7);
  vec3 alb = mix(vec3(.47, .40, .39), vec3(.70, .61, .57), n1) * (.8 + .34 * n3);
  alb = mix(alb, vec3(.26, .22, .22), smoothstep(.07, .0, abs(fbm(p * 1.7 + 11.) - .5)) * .5);                     /* mørke årer i steinen */
  alb = mix(alb, vec3(.86, .80, .74), step(.80, vn(p * 41.)) * .3);                                                 /* lyse korn */
  float band = vW.y + ${Y0.toFixed(4)} + (n1 - .5) * .5, tide = 1. - smoothstep(-.34, -.02, band);
  alb = mix(alb, vec3(.105, .10, .09) * (.7 + .6 * n2), tide * .82);                                                /* fjærebeltet: mørkt og vått */
  alb = mix(alb, vec3(.80, .78, .70), step(.7, vn(p * 19.)) * step(.5, n3) * tide * smoothstep(-1.0, -.45, band) * .55);   /* rur */
  alb = mix(alb, vec3(.34, .25, .06) * (.6 + .8 * n2), smoothstep(.42, .62, fbm(p * 2.6 + 3.)) * (1. - smoothstep(-.62, -.3, band)) * smoothstep(-1.15, -.9, band) * .9);   /* tang nederst */
  alb = mix(alb, vec3(.78, .62, .16), smoothstep(.62, .7, fbm(p * 3.3 + 21.)) * smoothstep(.1, .3, band) * .4);     /* gul lav på toppen */
  float nl = pow(max((dot(N, uSun.xyz) + .55) / 1.55, 0.), 1.6), lit = sunLit(vW);
  vec3 col = alb * (skyAmb(N) + uSunC * nl * lit * 1.15);
  vec3 V = normalize(cameraPosition - vW), R = reflect(-V, N); float F = pow(1. - max(dot(N, V), 0.), 4.), wet = max(tide * .85, uWet * (.55 + .45 * n2));
  col = mix(col * (1. - .22 * wet), skyC(R, 0.), wet * (.05 + .42 * F)); col += uSunC * pow(max(dot(R, uSun.xyz), 0.), 70.) * wet * lit * .9;
  col = underW(col, vW); col += vec3(1., .5, .74) * pulseK(p) * .55;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Sandflatene ved fjære: våt sand med bølgeriller, pytter som ligger igjen og et tynt vannspeil som speiler himmelen på flat vinkel. Sola glitrer i rillene. */
  const SANDF = `varying vec3 vW;
${CO}
${TIDE}
${ENV}
${UNDER}
float rip(vec2 p){ float w = fbm(p * .13) * 5.; return sin(p.y * 4.6 + w + sin(p.x * .7 + w) * 1.3) * .5 + .5; }
void main(){ vec2 p = vW.xz; vec3 Vv = cameraPosition - vW; float dc = length(Vv); vec3 V = Vv / dc; float lod = 1. - smoothstep(18., 90., dc), e = .05;
  float r0 = rip(p), pud = smoothstep(.56, .66, fbm(p * .21 + 5.)) , n = vn(p * 23.);
  vec3 N = normalize(vec3((rip(p + vec2(e, 0.)) - r0) * -.5 * lod, 1., (rip(p + vec2(0., e)) - r0) * -.5 * lod)); N = normalize(mix(N, vec3(0., 1., 0.), pud));
  vec3 alb = mix(vec3(.42, .36, .30), vec3(.58, .50, .40), r0 * lod * .6 + .2) * (.86 + .28 * n); alb = mix(alb, alb * .62, pud);
  float nl = pow(max((dot(N, uSun.xyz) + .5) / 1.5, 0.), 1.5), lit = sunLit(vW);
  vec3 col = alb * (skyAmb(N) + uSunC * nl * lit * 1.0);
  vec3 R = reflect(-V, N); R.y = abs(R.y); float F = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.), film = mix(.55, 1., pud);
  col = mix(col, skyC(R, .6), clamp(F * film * 1.25, 0., .96));
  col += uSunC * (pow(max(dot(R, uSun.xyz), 0.), 220.) * 1.6 * step(.35, n) + pow(max(dot(R, uSun.xyz), 0.), 26.) * .12) * uSun.w * film;
  col = underW(col, vW); col += vec3(1., .5, .74) * pulseK(p) * (.5 + .9 * pud);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Havet (og pytten, uPm = 1): klart og grunt. Fargen følger dybden (lest fra høydekartet tGH: lys turkis over sanden, blått der det er dypt), flaten speiler
     himmelen, sola glitrer, og skummet ligger som blonder der vannet møter berget, i fronten og etter den. Bølgens vegg er tynn øverst, så sola skinner gjennom. */
  const SEAV = `varying vec3 vW, vN; varying float vS, vB; uniform float uTime, uPm; uniform vec4 uPool;
${TIDE}
/* punktet på flaten: høyden, og når bølgen brekker, kastes det øverste av veggen framover og ned (leppa). bk = hvor mye av leppa punktet er */
vec3 seaP(vec2 p, float t, out float bk){ float y = seaY(p, t), s = tdS(p), top = max(tdTop(p.x), .01), hf = clamp((y - tdBase(s)) / top, 0., 1.);
  float w = pow(smoothstep(.4, 1., hf), 1.4) * smoothstep(-uTd2.z * 1.4, uTd2.z * .1, s) * smoothstep(1., 2.2, uTd.w), b = uTd4.x, L = uTd4.y * top / max(uTd.w, .01);
  bk = b * w; return vec3(p.x, y - pow(b, 1.6) * .9 * top * w * w, p.y + b * L * w); }
void main(){ vec3 w = position; float b0 = 0., b1 = 0.;
  if (uPm > .5) { w.y = uPool.w + .006 * sin(uTime * 1.7 + w.x * 3.) * sin(uTime * 1.3 + w.z * 4.); vS = 99.; vN = vec3(0., 1., 0.); }
  else { vec2 p = position.xz; float e = .7; vec3 P0 = seaP(p, uTime, b0), Px = seaP(p + vec2(e, 0.), uTime, b1), Pz = seaP(p + vec2(0., e), uTime, b1); w = P0; vS = tdS(p); vN = normalize(cross(Pz - P0, Px - P0)); }
  vB = b0; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const SEAF = `varying vec3 vW, vN; varying float vS, vB; uniform sampler2D tGH; uniform float uPm; uniform vec4 uRg[4];
${CO}
${TIDE}
${ENV}
float gH(vec2 p){ vec2 u = p / 64. + .5; float s = ${(-1 - Y0).toFixed(4)} + (p.y < 0. ? .013 : .004) * p.y; if (u.x > .004 && u.x < .996 && u.y > .004 && u.y < .996) s = max(s, texture2D(tGH, u).r); return s; }
float lace(vec2 p, float t){ vec3 a = voro(p * 1.5 + vec2(t * .12, t * .05)), b = voro(p * 3.9 - vec2(t * .09, t * .16)); return smoothstep(.2, .02, a.y - a.x) * .75 + smoothstep(.13, .0, b.y - b.x) * .5; }
void main(){ vec2 p = vW.xz; float t = uTime; vec3 Vv = cameraPosition - vW; float dc = length(Vv); vec3 V = Vv / dc; float pm = step(.5, uPm), lod = 1. - smoothstep(25., 240., dc), lod2 = 1. - smoothstep(6., 60., dc);
  vec3 N0 = pm > .5 ? vec3(0., 1., 0.) : normalize(vN); if (dot(N0, V) < 0.) N0 = -N0;
  vec2 q1 = p * 1.7 + t * vec2(.31, .22), q2 = p * 5.3 - t * vec2(.27, .41); float r1 = vn(q1), r2 = vn(q2);
  vec2 rp = (vec2(vn(q1 + vec2(.2, 0.)) - r1, vn(q1 + vec2(0., .2)) - r1) * .9 * lod + vec2(vn(q2 + vec2(.2, 0.)) - r2, vn(q2 + vec2(0., .2)) - r2) * .5 * lod2) * mix(1., .35, pm);
  /* ringene (uRg: x, z, alder, styrke): der noe treffer vannet */
  float rgF = 0.; for (int i = 0; i < 4; i++) { vec4 q = uRg[i]; if (q.w <= 0.) continue; vec2 dv = p - q.xy; float dl = length(dv), ds = dl - 1.9 * q.z, en = exp(-ds * ds * 3.) * exp(-q.z * 1.4) * q.w; rp += dv / max(dl, .01) * sin(ds * 9.) * en * 1.6; rgF += exp(-ds * ds * 40.) * exp(-q.z * 2.2) * q.w; }
  vec3 N = normalize(N0 + vec3(-rp.x, 0., -rp.y) * (.35 + .65 * max(N0.y, 0.))), R = reflect(-V, N); R.y = abs(R.y) + .003; R = normalize(R);
  float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.), gy = gH(p), d = max(vW.y - gy, 0.), dv2 = d / max(V.y, .2);
  vec3 body = mix(vec3(.30, .84, .76), vec3(.035, .30, .50), 1. - exp(-d * .42)) * (uAmbC * 1.15 + uSunC * .5 * uSun.w);
  float a = (1. - exp(-dv2 * 1.25)) * mix(1., .42, pm); body = mix(body, vec3(.42, .86, .80) * (uAmbC * 1.1 + uSunC * .45 * uSun.w), pm * .6);
  /* veggen: tynn mot kammen, og sola skinner gjennom den */
  float top = max(tdTop(p.x), .01), upw = max(vW.y - uTd.x, 0.), wall = smoothstep(1., 2.2, uTd.w) * (1. - pm), thin = smoothstep(.06, .95, upw / top) * wall, steep = clamp((1. - N0.y) * 1.8, 0., 1.), cs = max(dot(-V, uSun.xyz), 0.);
  float strk = vn(vec2(p.x * 1.1, vW.y * .22 - t * 1.4)) * .6 + vn(vec2(p.x * 3.7, vW.y * .5 - t * 2.3)) * .4;                       /* vannet som dras opp i veggen */
  vec3 wallC = mix(vec3(.03, .30, .40), vec3(.20, .78, .66), thin) * (.8 + .4 * strk) * (uAmbC * 1.1 + uSunC * .45 * uSun.w);
  body = mix(body, wallC, wall * steep * smoothstep(.0, .12, upw / top)); body += uSunC * vec3(.6, 1., .66) * (pow(cs, 2.5) * .3 + pow(cs, 12.) * .8 + pow(cs, 90.) * 1.6) * thin * (.25 + .75 * thin) * uSun.w * wall;
  a = mix(a, mix(.9, .5, thin), wall * steep * smoothstep(.0, .12, upw / top));
  vec3 col = mix(body, skyC(R, .5), F * (1. - .55 * thin * steep));
  float rs = max(dot(R, uSun.xyz), 0.), spk = smoothstep(.62, .8, vn(p * 13. + t * vec2(1.7, 1.1))) * smoothstep(.5, .7, vn(p * 3.1 - t * .6));
  col += uSunC * (pow(rs, 400.) * 1.6 + pow(rs, 60.) * 1.5 * spk + pow(rs, 16.) * .035) * uSun.w * (1. - .6 * thin);
  /* skummet: blonder langs berget, i fronten og etter den, og en hvit leppe på kammen */
  float lc = lace(p, t), shore = smoothstep(.3, .02, d) * (.35 + .65 * lc) * smoothstep(0., .03, d);
  float fr = pm > .5 ? 0. : (vS < 0. ? (exp(vS / 46.) * .5 + exp(vS / 9.) * .5) * step(-900., uTd.z) * smoothstep(0., -3., vS) : 0.);
  float toe = wall * exp(-pow((vW.y - gy) / .5, 2.)) * step(0., vS) * .9;                                                             /* foten av veggen: skummet den skyver foran seg */
  float lip = smoothstep(.86, .985, upw / top) * wall * (.6 + .4 * lc) + smoothstep(.72, .9, upw / top) * wall * step(.62, strk) * .35;
  /* brekket: leppa blir hvit mens den faller, det koker der den lander, og ryggen som er igjen er skum */
  float lipW = smoothstep(.1, .45, vB), imp = smoothstep(.6, 1., uTd4.x) * wall * exp(-pow((vS - uTd2.z - uTd4.y * .55) / (uTd4.y * .75 + 2.), 2.)), bore = uTd4.x * uTd4.x * wall * smoothstep(.3, .85, upw / top), wwm = clamp(lipW + imp + bore, 0., 1.);
  float foam = clamp(shore * .9 + fr * lc * (1. - pm) + toe * (.5 + .5 * lc) + lip + rgF * .8, 0., 1.);
  col = mix(col, vec3(.96, .98, .97) * (uAmbC * 1.15 + uSunC * .45 * uSun.w), foam); a = max(a, foam * .95); a = max(a, F * .9);
  { float bw = fbm(p * .5 + vec2(vW.y * .4, -t * 1.2)), bw2 = vn(p * 2.1 + vec2(t * .7, vW.y * 1.6)), wk2 = smoothstep(0., .4, wwm + (bw - .5) * .4) * step(.01, wwm);
    vec3 wwC = mix(vec3(.5, .7, .8), vec3(1.), smoothstep(.22, .74, bw * .7 + bw2 * .3)) * (uAmbC * 1.02 + uSunC * .3 * uSun.w);   /* skygger i foldene, og aldri utbrent */ col = mix(col, wwC, wk2); a = max(a, wk2); }
  col += vec3(1., .5, .74) * pulseK(p) * .5; col = mix(col, uFogC, fogK(vW)); gl_FragColor = vec4(col * a, a); }`;
  /* Det som har sin egen plass i scenen (staken, fyret, steinene): uC = fargen, uC2 = fargen på båndene (uBn = antall bånd i høyden, 0 = ingen), uEm = eget lys. */
  const VSI = `varying vec3 vW, vN, vO; varying vec2 vUv;
void main(){ vUv = uv; vO = position;
  #ifdef USE_INSTANCING
  mat4 mm = modelMatrix * instanceMatrix;
  #else
  mat4 mm = modelMatrix;
  #endif
  vN = normalize(mat3(mm) * normal); vec4 w = mm * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const OBF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC, uC2; uniform float uBn, uEm, uRu;
${CO}
${TIDE}
${ENV}
${UNDER}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float n = vn(vW.xz * 6. + vW.y * 9.), n2 = vn(vW.xy * 23. + vW.z * 17.);
  vec3 alb = uC; if (uBn > 0.) alb = mix(uC, uC2, step(.5, fract(vUv.y * uBn)));
  alb *= .82 + .3 * n; alb = mix(alb, vec3(.42, .2, .1) * (.6 + .6 * n2), uRu * smoothstep(.45, .7, n * .6 + n2 * .5));   /* rust */
  float nl = pow(max((dot(N, uSun.xyz) + .55) / 1.55, 0.), 1.6), lit = sunLit(vW);
  vec3 col = alb * (skyAmb(N) + uSunC * nl * lit * 1.1) + uC * uEm;
  col = underW(col, vW);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* Dråper og sprut (instanserte streker): hver dråpe er en strek langs farten sin, aldri en prikk. aP = startpunktet (fra uOrg), aV = farten, aS = (forsinkelsen,
     levetiden, tykkelsen, frø). Banen regnes ut fra tiden (uT0 = når kastet startet), med tyngden uG og vinden uWnd. uLoop = 1: kastet går i sløyfe (føyka fra kammen). */
  const STKV = `attribute vec3 aP, aV; attribute vec4 aS; varying vec2 vQ; varying float vA, vSd; uniform float uTime, uT0, uG, uStr, uFloor, uA, uLoop; uniform vec3 uOrg, uWnd;
void main(){ float a = uTime - uT0 - aS.x; if (uLoop > .5) a = mod(a, aS.y); float on = step(0., a) * step(a, aS.y);
  vec3 v = aV + uWnd * a + vec3(0., -uG * a, 0.), p = uOrg + aP + aV * a + uWnd * a * a * .5 + vec3(0., -.5 * uG * a * a, 0.);
  if (p.y < uFloor) on = 0.;
  vec4 mv = viewMatrix * vec4(p, 1.); vec3 vv = mat3(viewMatrix) * v; float sp = length(vv.xy); vec2 dir = sp > 1e-4 ? vv.xy / sp : vec2(0., 1.);
  float nr = smoothstep(.5, 3.2, -mv.z), w = aS.z * .5 * nr, l = w + min(sp * uStr * .5, aS.z * 9.) * nr;
  mv.xy += dir * position.y * 2. * l + vec2(-dir.y, dir.x) * position.x * 2. * w;
  vQ = position.xy * 2.; vA = on * smoothstep(0., .03, a) * (1. - smoothstep(aS.y * .55, aS.y, a)) * uA; vSd = aS.w;
  gl_Position = on > .5 ? projectionMatrix * mv : vec4(2., 2., 2., 1.); }`;
  const STKF = `varying vec2 vQ; varying float vA, vSd; uniform vec3 uC, uSunC; uniform vec4 uSun;
void main(){ float k = (1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y); if (k <= 0.) discard; float a = smoothstep(0., .5, k) * vA, core = smoothstep(.5, 1., k);
  vec3 c = mix(uC, vec3(1.), core * .7) + uSunC * core * .35 * uSun.w; gl_FragColor = vec4(c * a, a); }`;
  /* Skodde og slør: få, store flak med frynset kant (støy), som vokser, driver med vinden og faller. Lyst mot sola, blåhvitt i skyggen. */
  const MSTV = `attribute vec3 aP, aV; attribute vec4 aS; varying vec2 vQ; varying float vA, vSd, vAge; uniform float uTime, uT0, uGrow, uA, uFloor; uniform vec3 uOrg, uWnd;
void main(){ float a = uTime - uT0 - aS.x, on = step(0., a) * step(a, aS.y);
  vec3 p = uOrg + aP + aV * (1. - exp(-a * 1.5)) / 1.5 + uWnd * a + vec3(0., -.3 * a * a, 0.); p.y = max(p.y, uFloor);
  float sz = aS.z * (1. + uGrow * a); vec4 mv = viewMatrix * vec4(p, 1.); mv.xy += position.xy * sz;
  vQ = position.xy * 2.; vAge = a / aS.y; vA = on * smoothstep(0., .1, vAge) * (1. - smoothstep(.4, 1., vAge)) * uA; vSd = aS.w;
  gl_Position = on > .5 ? projectionMatrix * mv : vec4(2., 2., 2., 1.); }`;
  const MSTF = `varying vec2 vQ; varying float vA, vSd, vAge; uniform vec3 uC;
${CO}
${ENV}
void main(){ float r = length(vQ); if (r > 1.) discard; float n = fbm(vQ * 1.5 + vSd * 17. + vec2(0., vAge * .9)), n2 = vn(vQ * 5. + vSd * 31.);
  float a = smoothstep(.95, .15, r + (n - .5) * 1.3) * (.35 + .65 * n2) * vA; if (a < .004) discard;
  vec3 c = uC * (uAmbC * 1.25 + uSunC * (.3 + .55 * n) * uSun.w); gl_FragColor = vec4(c * a, a); }`;
  /* Boblene i pytten: ringer med et glimt (aldri fylte kuler). aS = (start, x, z, størrelse); de stiger fra munnen til vannspeilet og sprekker der. */
  const BUBV = `attribute vec4 aS; varying vec2 vQ; varying float vA; uniform float uTime; uniform vec4 uBu;
void main(){ float a = uTime - aS.x, T = max(uBu.w - uBu.y, .02) / .42, on = step(0., a) * step(a, T);
  vec3 p = vec3(uBu.x + aS.y + sin(a * 7. + aS.x * 9.) * .02, uBu.y + a * .42, uBu.z + aS.z + cos(a * 6. + aS.x * 5.) * .02);
  vec4 mv = viewMatrix * vec4(p, 1.); mv.xy += position.xy * aS.w * (.6 + .4 * min(a / T * 2., 1.)); vQ = position.xy * 2.; vA = on;
  gl_Position = on > .5 ? projectionMatrix * mv : vec4(2., 2., 2., 1.); }`;
  const BUBF = `varying vec2 vQ; varying float vA;
void main(){ float r = length(vQ); if (r > 1.) discard; float ring = smoothstep(.6, .84, r) * smoothstep(1., .9, r), gl = smoothstep(.3, .0, length(vQ - vec2(-.38, .42))), a = (ring * .8 + gl * .9 + .07) * vA; gl_FragColor = vec4(vec3(.92, 1., 1.) * a, a); }`;
  /* Hjertefiskene: flate, rosa fisk med form som et hjerte (spissen er snuten). aS = (frø, bane, størrelse, fase). I bølgen (uFm.x = 0) svømmer de langs veggen, og
     etterpå (uFm.x = 1) kretser de om skjæret (uFm.yz) og hopper i buer (uFm.w = hvor høyt). uOne = 1: den ene som ligger igjen på det tørre (uFp = plassen og
     størrelsen, uFo = kursen, stigningen og hvor mye den ligger på siden; uFm.w = hvor mye den spreller). */
  const FSHV = `attribute vec4 aS; varying vec2 vQ; varying vec3 vW; varying float vIn, vSd; uniform float uTime, uOne, uNr; uniform vec4 uFm, uFp; uniform vec3 uFo;
${TIDE}
mat3 basis(vec3 f, vec3 n){ f = normalize(f); vec3 u = normalize(cross(n, f)); n = cross(f, u); return mat3(f, u, n); }
void main(){ float t = uTime, sz = aS.z, wig = sin(t * 11. + aS.x * 40.), inw = 0.; vec3 p, f, n;
  if (uOne > .5) { p = uFp.xyz; float c = cos(uFo.x), s = sin(uFo.x); f = vec3(s * cos(uFo.y), sin(uFo.y), c * cos(uFo.y)); n = normalize(mix(vec3(-c, 0., s), vec3(0., 1., 0.), uFo.z)); sz = uFp.w; wig = sin(t * 19.) * uFm.w; }
  else { float x0 = (aS.x * 2. - 1.) * 36., b = 2.5 + aS.y * 15., dir = aS.w > .5 ? 1. : -1., xw = x0 + dir * (t - 14.) * (1.2 + aS.y * 1.5), zw = tdFront(xw) - b;
    float top = seaY(vec2(xw, zw), t), yw = uTd.x + (top - uTd.x) * (.16 + .62 * fract(aS.x * 7.3 + aS.y * 3.1)); vec3 pw = vec3(xw, yw, zw), fw = vec3(dir, .08 * sin(t * 1.3 + aS.x * 9.), .25);
    float om = .2 + .3 * fract(aS.y * 5.7), th = aS.x * 6.2832 + om * t, r = 4.7 + 15. * aS.y + .5 * sin(t * .4 + aS.x * 20.);
    vec3 po = vec3(uFm.y + cos(th) * r, uTd.x - .22, uFm.z + sin(th) * r * 1.5), fo = vec3(-sin(th), 0., cos(th) * 1.5);
    float per = 2.3 + 2.4 * fract(aS.x * 3.7 + aS.y), ph = fract(t / per + aS.w * 3.3), ld = .34, u = ph / ld, hgt = (.4 + 1.0 * fract(aS.y * 9.1)) * uFm.w;
    if (u < 1.) { po.y += 4. * hgt * u * (1. - u) + .22 * sin(u * 3.1416); fo.y = 4. * hgt * (1. - 2. * u) / (ld * per) / (om * r + .01); }
    p = mix(pw, po, uFm.x); f = normalize(mix(fw, fo, uFm.x)); n = mix(vec3(0., 0., dir), -vec3(cos(th), 0., sin(th)), uFm.x); inw = 1. - uFm.x; sz *= smoothstep(uNr * .55, uNr, distance(cameraPosition, p)); }
  mat3 B = basis(f, n); vec3 q = vec3(position.x, position.y, 0.) * sz; q.z += wig * .16 * sz * smoothstep(.1, -1., position.x * 2.);
  vec3 w = p + B * q; vQ = position.xy * 2.; vW = w; vIn = inw; vSd = aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FSHF = `varying vec2 vQ; varying vec3 vW; varying float vIn, vSd;
${CO}
${TIDE}
${ENV}
void main(){ float hx = vQ.y * 1.22, hy = -vQ.x * 1.12 + .12, q = hx * hx + hy * hy - 1., hf = q * q * q - hx * hx * hy * hy * hy; if (hf > 0.) discard;
  float eye = smoothstep(.13, .09, distance(vQ, vec2(.44, .14))), gl = smoothstep(.05, .02, distance(vQ, vec2(.46, .17))), lip = smoothstep(.16, .08, distance(vQ, vec2(.82, -.02)));
  vec3 alb = mix(vec3(1., .47, .64), vec3(1., .72, .80), smoothstep(-.1, .6, vQ.y * .6 + vQ.x * .5)); alb = mix(alb, vec3(.80, .22, .44), smoothstep(-.22, 0., hf) * .85); alb = mix(alb, vec3(1., .30, .50), lip); alb = mix(alb, vec3(.12, .06, .16), eye); alb = mix(alb, vec3(1.), gl);
  vec3 col = alb * (uAmbC * 1.25 + uSunC * .55 * uSun.w);
  float d = seaY(vW.xz, uTime) - vW.y; if (d > 0.) { float k = 1. - exp(-d * 1.1); col = mix(col, vec3(.10, .42, .48), .25 + .6 * k); }
  col = mix(col, col * vec3(.16, .30, .36) + vec3(.02, .10, .12), vIn * .86);   /* i veggen: silhuetter mot lyset */
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .7), 1.); }`;

  /* Hvalen (v3): en knølhval på 16 m med rett kropp langs z (hodet mot −z). Halen slår opp og ned, og ryggen kan bues (uWb = halens utslag, fasen, buen). I bølgen
     (uWin) er den en skygge inne i vannet: mørk, med lyset som brytes gjennom flaten som striper over ryggen, og omrisset dirrer som bak vann. */
  const WHV = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec4 uWb; uniform float uWin, uTime;
void main(){ vec3 p = position; float u = (p.z + 8.) / 16., tl = smoothstep(.22, 1., u), ph = uWb.y - u * 2.6;
  float ang = uWb.x * tl * tl * 1.6 * cos(ph) - uWb.z * 2. * (u - .45);
  p.y += uWb.x * 6. * tl * tl * tl * sin(ph) - uWb.z * 8. * (u - .45) * (u - .45);
  vec3 n = normal; float ca = cos(ang), sa = sin(ang); n.yz = mat2(ca, sa, -sa, ca) * n.yz;
  vO = position; vUv = uv; vN = normalize(mat3(modelMatrix) * n); vec4 w = modelMatrix * vec4(p, 1.);
  w.xyz += uWin * vec3(sin(w.y * 1.9 + uTime * 2.6) * .16, sin(w.x * 1.3 + uTime * 2.1) * .12, 0.);
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const WHF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform float uWin;
${CO}
${TIDE}
${ENV}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.) N = -N; float n = vn(vO.xz * 1.7 + vO.y * 1.3), n2 = vn(vO.zy * 7.);
  float belly = smoothstep(.1, -.9, vO.y) * smoothstep(.62, .2, (vO.z + 8.) / 16.);
  vec3 alb = mix(vec3(.06, .09, .14), vec3(.13, .17, .23), n); alb = mix(alb, vec3(.72, .74, .72) * (.75 + .25 * step(.5, fract(vO.x * 2.2))), belly * .8);
  alb = mix(alb, vec3(.62, .64, .62), step(.84, vn(vO.zx * 5.3 + vO.y * 3.)) * step(.5, n2) * .35);
  float nl = pow(max((dot(N, uSun.xyz) + .55) / 1.55, 0.), 1.6); vec3 col = alb * (skyAmb(N) + uSunC * nl * uSun.w * 1.2);
  vec3 R = reflect(-V, N); float F = pow(1. - max(dot(N, V), 0.), 3.); col = mix(col, skyC(R, 0.), (.1 + .5 * F) * (1. - uWin)); col += uSunC * pow(max(dot(R, uSun.xyz), 0.), 36.) * 1.3 * uSun.w * (1. - uWin);
  float d = seaY(vW.xz, uTime) - vW.y; if (d > 0. && uWin < .5) { float k = 1. - exp(-d * .7); col = mix(col, vec3(.08, .42, .5) * (uAmbC * 1.2 + uSunC * .4 * uSun.w), .35 + .62 * k); }
  if (uWin > .5) { vec3 wc = vec3(.03, .2, .25) * (uAmbC * 1.2 + uSunC * .3 * uSun.w); col = mix(col * vec3(.25, .5, .55), wc, .55);
    col += vec3(.35, .8, .7) * caus(vW.xz * .55 + vW.y * .2, uTime) * smoothstep(-.1, .7, N.y) * .28 * uSun.w; }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Måkene (aP: x, y, z og forsinkelsen eller banens radius; aV: farten og frø; aQ: 0 = letter og flykter innover, 1 = kretser over skjæret). uBd.x = sekunder siden de lettet, uBd.y = de som kretser. */
  const BDV = `attribute vec4 aP, aV; attribute float aQ; varying float vA, vT; uniform vec4 uBd; uniform float uTime;
void main(){ vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), c0; float on = 1., fl, sz = .58 + .3 * aV.w;
  if (aQ < .5) { float a = uBd.x - aP.w; on = step(0., a) * step(a, 9.); c0 = aP.xyz + aV.xyz * a * (1. + .1 * a) + vec3(sin(a * 1.7 + aV.w * 20.), 0., cos(a * 1.3 + aV.w * 9.)) * .9; c0.y += min(a, 2.) * 1.1; fl = sin(a * (12. + 5. * aV.w) + aV.w * 40.); }
  else { float dr = aV.x > 0. ? 1. : -1., th = aV.w * 6.2832 + uTime * (.26 + .2 * aP.w) * dr, r = 7. + 11. * aP.w; c0 = vec3(aP.x + cos(th) * r, aP.y + 1.4 * sin(uTime * .4 + aV.w * 9.), aP.z + sin(th) * r * .8);
    fl = sin(uTime * (3.4 + 2. * aV.w) + aV.w * 40.) * (.3 + .7 * step(.55, sin(uTime * .5 + aV.w * 30.))); on = uBd.y; }
  vec3 w = c0 + (rt * position.x * (1. - .22 * abs(fl)) + up * (position.y + abs(position.x) * fl * .75)) * sz;
  vA = on; vT = abs(position.x); gl_Position = on > .5 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.); }`;
  const BDF = `varying float vA, vT; uniform vec3 uAmbC, uSunC; uniform vec4 uSun;
void main(){ if (vA < .5) discard; vec3 c = mix(vec3(.94, .94, .9), vec3(.2, .2, .23), smoothstep(.72, .86, vT)) * (uAmbC * 1.15 + uSunC * .5 * uSun.w); gl_FragColor = vec4(c, 1.); }`;

  /* ---------- STEDET ---------- */
  const halfF = v => { const f = new Float32Array([v]), i = new Int32Array(f.buffer)[0]; let b = (i >> 16) & 0x8000, m = (i >> 12) & 0x07ff, e = (i >> 23) & 0xff; if (e < 103) return b; if (e > 142) { b |= 0x7c00; b |= (e === 255 ? 0 : 1) && (i & 0x007fffff); return b; }
    if (e < 113) { m |= 0x0800; b |= (m >> (114 - e)) + ((m >> (113 - e)) & 1); return b; } b |= ((e - 112) << 10) | (m >> 1); b += m & 1; return b; };
  const gridGeo = (T, xs, zs, fy) => { const nx = xs.length, nz = zs.length, P = new Float32Array(nx * nz * 3), I = []; let k = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { P[k++] = xs[i]; P[k++] = fy ? fy(xs[i], zs[j]) : 0; P[k++] = zs[j]; }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); return g; };
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  /* punkter som ligger tett rundt midten og tynnes utover (havets nett: tett der bølgen står over skjæret) */
  const warp = (R, n, pw) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return Math.sign(u) * Math.pow(abs(u), pw) * R; });

  const place = (T, S) => { const V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), V3 = (x, y, z) => new T.Vector3(x, y, z), V2 = (x, y) => new T.Vector2(x, y);
    const EU = S.EU = { uTd: K.uv(V4(HIGH, LOW, -2000, 0)), uTd2: K.uv(V4(0.0018, 0, 14, 60)), uTd3: K.uv(V3(0.05, 7, 0)), uTd4: K.uv(V4(0, 0, 0, 0)),
      uSun: K.uv(V4(-0.3, 0.02, -0.95, 0)), uSunC: K.uv(V3(1, 0.8, 0.6)), uSkyZ: K.uv(V3(0.3, 0.45, 0.7)), uSkyH: K.uv(V3(1, 0.75, 0.6)), uSeaF: K.uv(V3(0.5, 0.6, 0.7)), uAmbC: K.uv(V3(0.6, 0.6, 0.7)),
      uLine: K.uv(9), uWet: K.uv(0), uCld: K.uv(1), uPool: K.uv(V4(PC[0], PC[1], 1.55, POOLY)), uPu: K.uv(V4(KN[0], KN[1], 0, 0)) };
    const sh = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, EU), o), addM = (g, m, par) => { const q = new T.Mesh(g, m); q.frustumCulled = false; (par || S.scene).add(q); return q; };
    S.sky = addM(new T.SphereGeometry(700, 40, 24), sh(VSD, SKYF, {}, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.renderOrder = -10;
    /* høydekartet (64 × 64 m rundt skjæret, 0,25 m per rute) */
    { const n = 256, A = new Uint16Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) A[j * n + i] = halfF(groundH((i + 0.5) / n * 64 - 32, (j + 0.5) / n * 64 - 32));
      const tx = new T.DataTexture(A, n, n, T.RedFormat, T.HalfFloatType); tx.magFilter = T.LinearFilter; tx.minFilter = T.LinearFilter; tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; tx.needsUpdate = true; S.tGH = tx; }
    /* berget */
    { const g = gridGeo(T, lin(-21, 21, 211), lin(-21, 21, 211), rockH); g.computeVertexNormals(); S.rock = addM(g, sh(`varying vec3 vW, vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, ROCKF, {})); }
    /* sanden */
    { const g = gridGeo(T, [-2500, 2500], [-2500, 0, 2500], sandH); S.sand = addM(g, sh(`varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, SANDF, {})); }
    /* havet: tegnes bakfra og fram (z stigende), så veggen legger seg riktig over det som er bak */
    { const xs = warp(1400, 150, 2.6), zs = warp(1, 330, 1).map((u, i, L) => { const k = i / (L.length - 1); return k < 0.24 ? mix(-2600, -160, Math.pow(k / 0.24, 0.55)) : k < 0.86 ? mix(-160, 60, (k - 0.24) / 0.62) : mix(60, 900, Math.pow((k - 0.86) / 0.14, 1.8)); });
      S.SU = { tGH: K.uv(S.tGH), uPm: K.uv(0), uRg: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))) }; S.sea = addM(gridGeo(T, xs, zs), sh(SEAV, SEAF, S.SU, Object.assign(K.blend.soft(), { depthWrite: true, side: T.DoubleSide }))); S.sea.renderOrder = 2; }
    /* pytten */
    { const g = new T.CircleGeometry(1, 40).rotateX(-PI / 2); g.scale(2.3, 1, 1.9); g.translate(PC[0], 0, PC[1]);
      S.PU = { tGH: K.uv(S.tGH), uPm: K.uv(1), uRg: K.uv([0, 1, 2, 3].map(() => V4(0, 0, 0, 0))) }; S.pool = addM(g, sh(SEAV, SEAF, S.PU, K.blend.soft())); S.pool.renderOrder = 3; }

    const inst = (g0, n, attrs) => { const g = new T.InstancedBufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); if (g0.index) g.setIndex(g0.index);
      for (const k in attrs) g.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); g.instanceCount = n; return g; }, quad = new T.PlaneGeometry(1, 1);
    /* boblene i pytten */
    { const L = []; BUBT.forEach((b, k) => { const n = k === 3 ? 7 : 3; for (let i = 0; i < n; i++) L.push([b + 0.07 * i, (rnd(k * 9 + i, 1) - 0.5) * 0.07, (rnd(k * 9 + i, 2) - 0.5) * 0.07, (k === 3 && i === 0 ? 0.075 : 0.022 + 0.03 * rnd(k * 9 + i, 3))]); });
      S.BU = { uBu: K.uv(V4(0, -1, 0, POOLY)) }; S.bub = addM(inst(quad, L.length, { aS: [new Float32Array(L.flat()), 4] }), K.shader(BUBV, BUBF, S.BU, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); S.bub.renderOrder = 4; }
    /* hjertefiskene: stimen, og den ene som ligger igjen */
    { const n = 150, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([rnd(i, 201), rnd(i, 202), 0.2 + 0.24 * rnd(i, 203) * rnd(i, 205), rnd(i, 204)], i * 4); const g0 = new T.PlaneGeometry(1, 1, 6, 1);
      S.FU1 = { uOne: K.uv(0), uNr: K.uv(4), uFm: K.uv(V4(0, 0, -1, 1)), uFp: K.uv(V4(0, 0, 0, 0.3)), uFo: K.uv(V3(0, 0, 0)) }; S.fish = addM(inst(g0, n, { aS: [A, 4] }), sh(FSHV, FSHF, S.FU1, { side: T.DoubleSide }));
      S.FU2 = { uOne: K.uv(1), uNr: K.uv(0), uFm: K.uv(V4(0, 0, -1, 1)), uFp: K.uv(V4(FISHP[0], -0.8, FISHP[1], 0.3)), uFo: K.uv(V3(0, 0, 1)) }; S.fish1 = addM(inst(g0, 1, { aS: [new Float32Array([0.5, 0.5, 0.3, 0.5]), 4] }), sh(FSHV, FSHF, S.FU2, { side: T.DoubleSide })); }
    /* kastene: dråper som streker (stk) og skodde som flak (mst). init(i) → { p, v, b: forsinkelsen, l: levetiden, z: størrelsen } */
    const stk = (n, init, o) => { o = o || {}; const P = new Float32Array(n * 3), Vv = new Float32Array(n * 3), Sx = new Float32Array(n * 4); let tmax = 0;
      for (let i = 0; i < n; i++) { const q = init(i); P.set(q.p, i * 3); Vv.set(q.v, i * 3); Sx.set([q.b || 0, q.l || 1, q.z || 0.03, rnd(i, 99)], i * 4); tmax = max(tmax, (q.b || 0) + (q.l || 1)); }
      const U = { uT0: K.uv(o.t0 == null ? -1e5 : o.t0), uG: K.uv(o.g == null ? 9.8 : o.g), uStr: K.uv(o.str == null ? 0.035 : o.str), uFloor: K.uv(o.floor == null ? -1e4 : o.floor), uA: K.uv(o.a == null ? 1 : o.a), uLoop: K.uv(o.loop ? 1 : 0), uOrg: K.uv(V3(...(o.org || [0, 0, 0]))), uWnd: K.uv(V3(...(o.wnd || [0, 0, 0]))), uC: K.uv(K.u3(o.c || '#cff6ff')), uGrow: K.uv(o.grow == null ? 0.5 : o.grow) };
      const m = addM(inst(quad, n, { aP: [P, 3], aV: [Vv, 3], aS: [Sx, 4] }), sh(o.mist ? MSTV : STKV, o.mist ? MSTF : STKF, U, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))); m.renderOrder = o.mist ? 5 : 6; m.U = U; m.t0 = o.t0; m.t1 = (o.t0 || 0) + tmax; (S.casts || (S.casts = [])).push(m); return m; };
    const rr = (i, k) => rnd(i, k), ang = (i, k) => rnd(i, k) * TAU;
    /* opp av pytten: en krone av dråper, og vannet som renner av den */
    S.spOut = stk(90, i => { const a = ang(i, 1), r = 0.5 + 1.9 * rr(i, 2); return { p: [cos(a) * 0.12, 0, sin(a) * 0.12], v: [cos(a) * r - 0.5, 2.2 + 3.2 * rr(i, 3), sin(a) * r - 0.6], b: 0.1 * rr(i, 4), l: 0.7 + 0.5 * rr(i, 5), z: 0.02 + 0.035 * rr(i, 6) }; }, { t0: Q.UP + 0.09, org: [SLP[0], POOLY, SLP[2]], floor: POOLY - 0.03 });
    /* rister seg: dråpene fyker vannrett ut fra hodet og antennene */
    S.spShake = stk(90, i => { const a = ang(i, 11), r = 2.2 + 3.6 * rr(i, 12); return { p: [cos(a) * 0.2, 0.25 * rr(i, 17), sin(a) * 0.2], v: [cos(a) * r, 0.2 + 1.8 * rr(i, 13), sin(a) * r], b: 0.55 * rr(i, 14), l: 0.45 + 0.35 * rr(i, 15), z: 0.012 + 0.022 * rr(i, 16) }; }, { t0: Q.SHAKE + 0.04, org: [RIMP[0], RIMP[1] + 0.55, RIMP[2]], str: 0.05 });
    /* føyka fra kammen før bølgen kommer (i sløyfe; uOrg følger fronten) */
    S.spWind = stk(240, i => ({ p: [(rr(i, 21) - 0.5) * 60, 1.5 + 9 * rr(i, 22), -3 + 5 * rr(i, 23)], v: [(rr(i, 24) - 0.5) * 3, -2.2 + 1.5 * rr(i, 25), 15 + 12 * rr(i, 26)], b: 1.3 * rr(i, 27), l: 0.75 + 0.5 * rr(i, 28), z: 0.022 + 0.05 * rr(i, 29) }), { loop: 1, t0: 0, g: 3, str: 0.05 });
    /* delingen: to vifter av sprut fra baugen av skjæret, og skodda som blir hengende */
    S.spBow = stk(760, i => { const sd = i % 2 ? 1 : -1, w = rr(i, 31); return { p: [sd * (0.6 + 2.4 * rr(i, 32)), 0.2 * rr(i, 38), -1.6 + 3.4 * rr(i, 33)], v: [sd * (3 + 15 * w), 4 + 12 * rr(i, 34) * (1.15 - 0.5 * w), 0.5 + 5.5 * rr(i, 35)], b: 2.4 * rr(i, 36) * (0.35 + 0.65 * rr(i, 39)), l: 1.4 + 1.5 * rr(i, 37), z: 0.03 + 0.1 * rr(i, 30) * rr(i, 40) }; }, { t0: Q.HIT + 0.02, org: [0, HIGH, -5.2], floor: HIGH - 0.05, str: 0.03 });
    S.mBow = stk(24, i => { const sd = i % 2 ? 1 : -1; return { p: [sd * (1.5 + 3.5 * rr(i, 41)), 0.4 + 1.2 * rr(i, 42), -3 + 4 * rr(i, 43)], v: [sd * (3 + 8 * rr(i, 44)), 2 + 4.5 * rr(i, 45), 1 + 5 * rr(i, 46)], b: 2.2 * rr(i, 47), l: 1.8 + 1.8 * rr(i, 48), z: 1.1 + 2.0 * rr(i, 49) }; }, { mist: 1, t0: Q.HIT + 0.02, org: [0, HIGH, -5.2], floor: HIGH + 0.3, grow: 0.5, c: '#f4fbff', a: 0.36 });
    /* fisken hopper fri */
    S.spFish = stk(46, i => { const a = ang(i, 51), r = 0.4 + 1.3 * rr(i, 52); return { p: [0, 0, 0], v: [cos(a) * r + 0.6, 1.6 + 2.6 * rr(i, 53), sin(a) * r - 0.5], b: 0.08 * rr(i, 54), l: 0.5 + 0.4 * rr(i, 55), z: 0.014 + 0.025 * rr(i, 56) }; }, { t0: Q.FREE + 0.02, org: [FISHP[0], HIGH, FISHP[1]], floor: HIGH - 0.03 });
    /* landingen etter saltoen: noen få dråper fra den våte kroppen */
    S.spLand = stk(26, i => { const a = ang(i, 91), r = 0.6 + 1.4 * rr(i, 92); return { p: [cos(a) * 0.15, 0.05, sin(a) * 0.15], v: [cos(a) * r, 0.8 + 2 * rr(i, 93), sin(a) * r], b: 0.05 * rr(i, 94), l: 0.4 + 0.4 * rr(i, 95), z: 0.012 + 0.025 * rr(i, 96) }; }, { t0: Q.BACK + 0.01, org: [FLB[0], FLB[1], FLB[2]], str: 0.05 });

    /* hvalen: rett kropp langs z (hodet mot −z), halefliker, lange brystfinner og en liten ryggfinne */
    { const NU = 46, NV = 16, P = [], I = [], rad = u => u < 0.3 ? 1.85 * Math.pow(sin(PI * 0.5 * u / 0.3), 0.62) : 1.85 * (1 - 0.93 * Math.pow((u - 0.3) / 0.7, 1.35));
      for (let i = 0; i <= NU; i++) { const u = i / NU, r = rad(u) + 0.02; for (let j = 0; j <= NV; j++) { const b = j / NV * TAU; P.push(sin(b) * r * 1.06, cos(b) * r * (cos(b) > 0 ? 0.92 : 1.0), u * 16 - 8); } }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
      const tri = (...q) => { const n = P.length / 3; for (const v of q) P.push(v[0], v[1], v[2]); for (let k = 1; k < q.length - 1; k++) I.push(n, n + k, n + k + 1); };
      for (const sd of [1, -1]) { tri([0, 0, 7.4], [sd * 0.5, 0.04, 7.8], [sd * 2.6, 0.1, 8.5], [sd * 2.3, 0.04, 9.3], [sd * 0.9, 0, 8.95], [0, 0, 8.7]);              /* halefliken */
        tri([sd * 1.55, -0.9, -3.7], [sd * 1.55, -0.9, -2.7], [sd * 4.6, -2.0, -0.4], [sd * 5.1, -2.2, -0.8], [sd * 3.7, -1.7, -2.1]); }                           /* brystfinnen */
      { const r = rad(0.66); tri([0, r * 0.92 - 0.05, 1.9], [0, r * 0.92 + 0.5, 2.85], [0, r * 0.92 - 0.05, 3.2]); }                                               /* ryggfinnen */
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      S.WU = { uWin: K.uv(0), uWb: K.uv(V4(0, 0, 0, 0)) }; S.whale = new T.Group(); S.whale.rotation.order = 'YXZ'; S.scene.add(S.whale); S.whaleM = addM(g, sh(WHV, WHF, S.WU, { side: T.DoubleSide }), S.whale); }
    /* bruddet: spruten som kastes ut til sidene der den lander, og skodda som blir hengende */
    S.mBr = stk(16, i => { const a = ang(i, 131); return { p: [cos(a) * 3.5, 0.8 + 2 * rr(i, 132), sin(a) * 3.5], v: [cos(a) * 6, 4 + 6 * rr(i, 133), sin(a) * 6], b: 0.35 * rr(i, 134), l: 2.4 + 1.8 * rr(i, 135), z: 2.6 + 3.2 * rr(i, 136) }; }, { mist: 1, t0: Q.BREACH + BRS, org: [BRL[0], HIGH, BRL[2]], floor: HIGH + 0.6, grow: 0.45, c: '#f4fbff', a: 0.42 });
    S.spBr = stk(200, i => { const a = ang(i, 121), r = 4 + 11 * rr(i, 122); return { p: [cos(a) * 3, 0, sin(a) * 3], v: [cos(a) * r + BRD[0] * 3, 5 + 11 * rr(i, 123), sin(a) * r + BRD[1] * 3], b: 0.25 * rr(i, 124), l: 1.6 + 1.2 * rr(i, 125), z: 0.14 + 0.22 * rr(i, 126) }; }, { t0: Q.BREACH + BRS, org: [BRL[0], HIGH, BRL[2]], floor: HIGH - 0.2, str: 0.04 });
    /* måkene */
    { const n = 34, Pp = new Float32Array(n * 4), Vv = new Float32Array(n * 4), Qq = new Float32Array(n);
      for (let i = 0; i < n; i++) { const fl = i < 24; if (fl) { const x = -26 + 30 * rr(i, 141), z = -44 + 34 * rr(i, 142); Pp.set([x, sandH(x, z) + 0.15, z, 0.9 * rr(i, 143)], i * 4); Vv.set([1 + 3.5 * rr(i, 144), 1.4 + 1.6 * rr(i, 145), 5 + 5 * rr(i, 146), rr(i, 147)], i * 4); }
        else { Pp.set([0, 7 + 5 * rr(i, 148), -3, rr(i, 149)], i * 4); Vv.set([rr(i, 150) - 0.4, 0, 0, rr(i, 147)], i * 4); } Qq[i] = fl ? 0 : 1; }
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 0, 0.16, 0, 0, -0.14, 0, 1, 0, 0, 0, -0.14, 0, 0, 0.16, 0]), 3));
      S.BD = { uBd: K.uv(V4(-99, 0, 0, 0)) }; S.birds = addM(inst(g0, n, { aP: [Pp, 4], aV: [Vv, 4], aQ: [Qq, 1] }), sh(BDV, BDF, S.BD, { side: T.DoubleSide })); }
    { const F = S.fx = G3C.fx ? G3C.fx.kit(T, S) : null; if (F) { const wc = { skum: '#f4fcff', kropp: '#5fc6cc' };
        S.pl = [F.vann.plask(Object.assign({ p: [SLP[0], POOLY, SLP[2]], R: 0.3, hoyde: 0.45, soyle: 0.14, seed: 2, t0: Q.UP + 0.09 }, wc)), F.vann.plask(Object.assign({ p: [BRL[0], HIGH, BRL[2]], R: 6, hoyde: 8, soyle: 12, seed: 5, t0: Q.BREACH + BRS }, wc)), F.vann.plask(Object.assign({ p: [BRW[0], HIGH, BRW[1]], R: 2.6, hoyde: 3, soyle: 0.3, seed: 6, t0: Q.BREACH + 0.12 }, wc))];
        S.pl[1].dis.t0(1e9); S.pl[2].dis.t0(1e9);
        S.pl[0].dis.t0(1e9);   /* disen fra det lille plasket ble stående som dotter: bare bruddet langt ute har den */
        S.rn = F.vann.renn({ n: 8, fall: 0.55, bredde: 0.05, skum: '#eafcff', a: 0.8 });
        const az = SUNAZ * RAD, el = 13 * RAD, mot = [PC[0], POOLY, PC[1]]; S.sj = F.sjakt({ fra: [mot[0] + sin(az) * cos(el) * 26, mot[1] + sin(el) * 26, mot[2] - cos(az) * cos(el) * 26], mot, r: 1.7, farge: '#ffd9a8', a: 0.5, pol: 0.55, bakke: POOLY, stov: 0.5, kart: 128 }); } }
    const ob = (c, o) => sh(VSI, OBF, { uC: K.uv(K.u3(c)), uC2: K.uv(K.u3((o && o.c2) || '#ffffff')), uBn: K.uv((o && o.bn) || 0), uEm: K.uv((o && o.em) || 0), uRu: K.uv((o && o.ru) || 0) }, { side: T.DoubleSide });
    /* jernstaken med seilingsmerke på naboskjæret: 2,6 m, med hvite og svarte bånd, en rusten bolt i berget og en viser som peker ut leia */
    { const G = new T.Group(), y0 = rockH(POLE[0], POLE[1]); G.position.set(POLE[0], y0 - 0.05, POLE[1]); G.rotation.set(0.03, 0.5, -0.045); S.scene.add(G); S.pole = G;
      addM(new T.CylinderGeometry(0.045, 0.06, 2.6, 8, 1).translate(0, 1.3, 0), ob('#e8e4da', { c2: '#16181c', bn: 4, ru: 0.5 }), G);
      addM(new T.CylinderGeometry(0.11, 0.14, 0.1, 8), ob('#3a2a22', { ru: 1 }), G).position.y = 0.05;
      const arm = addM(new T.BoxGeometry(0.72, 0.13, 0.025).translate(0.36, 0, 0), ob('#e8e4da', { ru: 0.35 }), G); arm.position.y = 2.42; const tip = addM(new T.ConeGeometry(0.11, 0.2, 3).rotateZ(-PI / 2), ob('#e8e4da', { ru: 0.35 }), G); tip.position.set(0.8, 2.42, 0); tip.scale.z = 0.2; }
    /* fyret langt ute på et skjær: hvitt tårn med rødt belte og rød lykt. Det viser hvor stor bølgen er */
    { const G = new T.Group(); G.position.set(LHOUSE[0], LOW - 0.4, LHOUSE[1]); S.scene.add(G); S.lh = G; const white = ob('#efeae0', { c2: '#b8322a', bn: 2.5 }), red = ob('#b8322a'), dark = ob('#2a2a30');
      const r = K.boulder(9, 61, { d: 2, j: 0.16, sy: 0.34, flat: 1, mat: ob('#4a4444') }); r.frustumCulled = false; G.add(r);
      addM(new T.CylinderGeometry(1.5, 2.3, 10.5, 14, 1).translate(0, 8, 0), white, G); addM(new T.CylinderGeometry(2.0, 2.0, 0.3, 14).translate(0, 13.4, 0), dark, G);
      S.lamp = ob('#fff0c0', { em: 1 }); addM(new T.CylinderGeometry(1.05, 1.05, 1.5, 10).translate(0, 14.3, 0), S.lamp, G); addM(new T.ConeGeometry(1.5, 1.4, 12).translate(0, 15.7, 0), red, G); }
  };

  const ENV0 = { rim: '#ffd9a0', glow: '#7fe8e0', fog: '#c9d6e6', glowH: 1.2, y: HIGH, ink: '#10203c' };
  const mkFig = (K, T, S) => { const gl = K.model('manaphy'); if (!gl) throw new Error('manaphy.glb mangler i pakken');
    const f = K.figure(gl, { rules: [[/^Mouth\.002/, { seamOn: 0 }]], hide: /Mouth\.002/ });   /* v2: lappene uten tekstur rundt munnen (hvite) er tatt bort */ S.scene.add(f.root); S.figs.push(f); S.f = f; S.FU = figPatch(T, f); S.G = mkRig(T, f); };

  /* ---------- Sola og tidevannet som rene funksjoner av tiden ---------- */
  const spl = Kk => { const n = Kk.length, D = Kk[0].length - 1; return t => { if (t <= Kk[0][0]) return Kk[0].slice(1); if (t >= Kk[n - 1][0]) return Kk[n - 1].slice(1); let i = 0; while (t > Kk[i + 1][0]) i++;
      const a = Kk[i], b = Kk[i + 1], p0 = Kk[max(0, i - 1)], p3 = Kk[min(n - 1, i + 2)], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u, o = [];
      for (let d = 1; d <= D; d++) { const m0 = (b[d] - p0[d]) / (b[0] - p0[0]), m1 = (p3[d] - a[d]) / (p3[0] - a[0]); o.push((2 * u3 - 3 * u2 + 1) * a[d] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[d] + (u3 - u2) * h * m1); } return o; }; };
  const lerpK = Kk => t => { if (t <= Kk[0][0]) return Kk[0].slice(1); const n = Kk.length; if (t >= Kk[n - 1][0]) return Kk[n - 1].slice(1); let i = 0; while (t > Kk[i + 1][0]) i++; const a = Kk[i], b = Kk[i + 1], u = (t - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => mix(v, b[j + 1], u * u * (3 - 2 * u))); };
  /* solas høyde i grader: under horisonten først, randen bryter 5,2, strålen når pytten 6,6, og så stiger den rolig */
  const SUNEL = lerpK([[0, -1.9], [2.4, -0.6], [3.2, 0.3], [4.4, 2.0], [Q.CALL, 3.6], [Q.HIT, 5.0], [Q.NAME, 8.5], [Q.LEN + 40, 11]]);
  const SUNAZ = -29;   /* grader til venstre for −z */
  /* fronten: [tid, z midt i, kammens høyde, bredden foran, bredden bak, kløften] */
  const H = Q.HIT;
  /* v3: bølgen går i ekte fart hele veien (12–15 m/s) og reiser seg mens den går: 0,4 m ved fjæra (88 m ute) når den kaller, 12 m ved skjæret på innsatsen */
  const TDK = lerpK([[7.0, -88, 0.4, 16, 40, 0], [Q.D[1], -70, 3.0, 13, 40, 0], [Q.D[2], -53, 6.0, 10, 38, 0], [Q.D[3], -36, 9.5, 7.5, 36, 0], [11.3, -25.5, 11.3, 6, 34, 0], [Q.HUSH, -21, 12, 5.5, 34, 0], [H, -18, 12.2, 5.2, 33, 0],
    [H + 0.8, -9, 11.5, 5.4, 33, 8], [H + 1.6, 1, 9.0, 6, 28, 16], [H + 2.6, 13, 5.5, 7.5, 21, 22], [H + 3.6, 25, 3.2, 9, 16, 18], [H + 5, 42, 1.8, 12, 15, 8], [H + 7, 64, 0.9, 16, 18, 0], [H + 11, 108, 0.3, 22, 30, 0], [H + 15, 150, 0.1, 30, 40, 0]]);
  const LAK = lerpK([[7.0, LOW], [Q.D[1], -1.35 - Y0], [Q.D[2], -0.95 - Y0], [Q.D[3], -0.82 - Y0], [99, -0.82 - Y0]]);   /* floa kommer først: nivået foran bølgen stiger, og vannkanten går inn over flatene */
  const BRK = lerpK([[H - 0.9, 0], [H, 0.3], [H + 0.55, 0.6], [H + 1.35, 1], [99, 1]]);                                 /* leppa: begynner å vippe, henger i holdet, og faller på 1,35 s */

  /* ---------- BANEN: punktet under kroppen (føttene når den står; i vann og i lufta dreies kroppen om tyngdepunktet 0,31 m over) ---------- */
  const HOMEY = 0, HOME = [KN[0], HOMEY, KN[1]], MH = MID[1] * SC;
  const SLP = [PC[0] + 0.05, POOLY - 0.34 - MH, PC[1] - 0.05], onR = (x, z) => [x, rockH(x, z), z], RIMP = onR(0.6, 0.12), MIDP = onR(0.28, -0.78);
  const BUBT = [2.75, 3.3, 4.2];   /* boblene fra munnen (den siste er gjespet) */
  const arc = (A, B, u, h) => [mix(A[0], B[0], u), mix(A[1], B[1], u) + 4 * h * u * (1 - u), mix(A[2], B[2], u)];
  const FLT = Q.BACK - Q.FLIP, FLB = [HOME[0], HOME[1], HOME[2] + 0.28];   /* saltoen: 1,05 s i lufta (toppen 1,35 m: vanlig tyngde), og den lander litt bak der den sto */
  const posAt = t => { if (t < Q.UP) return [SLP[0], SLP[1] + 0.1 * sm5((t - Q.YAWN) / 0.5) + 0.016 * sin(TAU * t / 2.6), SLP[2]];
    if (t < Q.LAND) return arc([SLP[0], SLP[1] + 0.1, SLP[2]], RIMP, (t - Q.UP) / (Q.LAND - Q.UP), 0.5);
    if (t < Q.HOP) return RIMP.slice(); if (t < Q.HOP + 0.26) return arc(RIMP, MIDP, (t - Q.HOP) / 0.26, 0.18); if (t < Q.HOP + 0.3) return MIDP.slice();
    if (t < Q.HOP + 0.6) return arc(MIDP, HOME, (t - Q.HOP - 0.3) / 0.3, 0.22); if (t < Q.FLIP) return HOME.slice();
    if (t < Q.BACK) return arc(HOME, FLB, (t - Q.FLIP) / FLT, 9.8 * FLT * FLT / 8);
    return FLB.slice(); };
  const velAt = t => { const a = posAt(t - 0.03), b = posAt(t + 0.03); return [(b[0] - a[0]) / 0.06, (b[1] - a[1]) / 0.06, (b[2] - a[2]) / 0.06]; };
  const VF = X.follow(velAt, { f: 2.6, z: 0.45, t0: 4 }), VS = X.follow(velAt, { f: 1.05, z: 0.34, t0: 4 });   /* farten slik antennene kjenner den: roten raskt, kulene tregt og forbi */
  const PSIK = lerpK([[0, 42], [Q.UP, 42], [Q.LAND, 100], [Q.SHAKE + 0.6, 100], [Q.SEE + 0.25, 214], [Q.HOP, 214], [Q.HOP + 0.6, 180], [15.3, 180], [15.9, 216], [17.25, 216], [17.72, 180], [Q.BACK + 0.4, 180], [Q.BACK + 1.2, 368], [21.3, 368], [21.75, 208], [23.15, 208], [23.68, 368]]);
  const AV = X.follow(t => t >= Q.CALL && t < Q.HIT ? 1 : 0, { f: 3.0, z: 0.42, t0: Q.CALL - 0.5 });          /* antennene svinger opp i V-en, litt forbi, og faller på plass */
  const SW = X.follow(t => t >= Q.HIT ? 1 : 0, { f: 4.2, z: 0.42, t0: Q.HIT - 0.3 });                          /* armene slås fra hverandre */
  const LND = X.follow(t => t >= Q.BACK && t < Q.BACK + 0.16 ? 1 : 0, { f: 2.6, z: 0.5, t0: Q.BACK - 0.4 });   /* landingen: knærne tar imot, og kroppen fjærer rolig opp igjen */
  const idleB = t => { const f = TAU * t / 1.36; return [0, 2.0 * sin(f), 0.17 * (0.5 + 0.5 * cos(f)), sin(f - 0.9)]; };   /* hvilen som i spillene (kortet): kroppen duver 4–5 % på 1,36 s med føttene på bakken: [løft, vuggen, sammenpresset, antennenes takt] */
  /* Alt om Manaphy på tiden t: punktet, kursen, stigningen, rullen, holdningen, antennene, ansiktet og kraften. */
  const manAt = t => { const p = posAt(t), v = velAt(t), vh = Math.hypot(v[0], v[2]), el = Math.atan2(v[1], max(vh, 0.4)) / RAD, W = {}, A = {}, e = { al: [0, 0, 0], ar: [0, 0, 0] }, M = { p, v, W, A, e };
    let psi = 42, th = 0, ph = 0, mid = 0, eye = 'open', mouth = 'smile', sq = 0, pow = 0, hx = 0, hy = 0, hz = 0, thAbs = null, idle = 0;
    const wk = sm5((t - Q.D[3] + 0.1) / 0.5) * (1 - sm5((t - Q.HIT - 2.6) / 1.4));   /* vinden foran bølgen og i den */
    if (t < Q.UP) { const asleep = 1 - sm5((t - Q.WAKE - 0.15) / 0.45), yawn = win(t, Q.YAWN, Q.UP - 0.1, 0.2); mid = 1; W.sleep = asleep + 0.001; W.yawn = 2.4 * yawn; W.stand = (1 - asleep) * (1 - yawn);
      psi = 42 + 5 * sin(t * 0.5); ph = 7 * sin(t * 0.7) * asleep; A.drift = asleep + 0.25; A.rest = 1 - asleep; eye = t < Q.WAKE ? 'shut' : t < Q.WAKE + 0.22 ? 'half' : yawn > 0.5 ? 'glad' : 'open'; mouth = yawn > 0.35 ? 'big' : asleep > 0.5 && sin(t * 2.4) > 0.86 ? 'open' : 'smile'; hx = -10 * yawn; }
    else if (t < Q.LAND) { const u = (t - Q.UP) / (Q.LAND - Q.UP); mid = 1; W.joy = 1; W.tuck = 0.7 * bump(u); A.back = 0.6; A.rest = 0.4; psi = mix(42, 100, sm5(u)); thAbs = mix(-16, 6, u); mouth = 'open'; }
    else if (t < Q.HOP) { const a = t - Q.SHAKE, sh = a > 0 && a < 0.75 ? 30 * Math.exp(-a * 3.4) * sm5(a / 0.05) : 0, sk = sin(TAU * 6.5 * a); W.stand = 1; A.rest = 1; psi = PSIK(t)[0]; sq = 0.9 * pls(t, Q.LAND, 0.04, 0.09);
      e.cy = sh * sk; hy = 0.7 * sh * sin(TAU * 6.5 * a - 0.9); M.whip = sh / 30; M.whipPh = TAU * 6.5 * a; if (sh > 3) eye = 'glad';
      hy += 40 * win(t, Q.SEE - 0.1, Q.SEE + 0.22, 0.1); const pk = win(t, Q.SEE + 0.1, Q.HOP - 0.04, 0.12); W.peek = 1.4 * pk; hz = 13 * pk; hx = 6 * pk; if (pk > 0.4) mouth = 'flat'; }
    else if (t < Q.CALL) { const h1 = (t - Q.HOP) / 0.26, h2 = (t - Q.HOP - 0.3) / 0.3; W.stand = 1; W.tuck = 0.5 * (bump(h1) + bump(h2)); A.rest = 1; psi = PSIK(t)[0]; sq = 0.7 * (pls(t, Q.HOP + 0.26, 0.03, 0.06) + pls(t, Q.HOP + 0.6, 0.03, 0.08)); hx = -5 * sm5((t - Q.HOP - 0.6) / 0.2); mouth = 'flat'; }
    else if (t < Q.HIT + 3.6) { const c = sm5((t - Q.CALL) / 0.22), av = AV(t), rc = win(t, Q.HUSH - 0.42, Q.HIT - 0.02, 0.16), sw = SW(t), aft = t >= Q.HIT ? 1 : 0, rel = sm5((t - Q.HIT - 2.5) / 1.0);
      psi = 180; W.call = 2.6 * c * (1 - rc) * (1 - 0.75 * aft) + 0.001; W.stand = 0.2 + rel * 3; W.brace = (aft ? 1.5 : 0.75) * wk * (1 - rc * 0.6); W.reach = 3.2 * rc; A.vee = av; A.rest = max(0, 1 - av) * (1 - aft * (1 - rel)) + 0.001; A.wind = aft * (1 - rel) * 1.2;
      for (const d of Q.D) sq += 0.22 * pls(t, d, 0.04, 0.13); pow = c * (0.8 + 0.5 * Q.D.reduce((q, d) => q + pls(t, d, 0.03, 0.25), 0)) * (aft ? Math.exp(-(t - Q.HIT) / 1.2) : 1) + rc * 0.4;
      const fl = sw * Math.exp(-max(0, t - Q.HIT - 0.9) / 1.0); e.al = e.ar = [8 * fl, -62 * fl, 4 * fl]; eye = t < Q.HIT + 2.6 ? 'stern' : 'open'; mouth = t >= Q.HIT - 0.02 && t < Q.HIT + 1.1 ? 'big' : t < Q.HIT + 2.6 ? 'flat' : 'smile'; idle = rel; }
    else if (t < Q.FLIP) { psi = PSIK(t)[0]; W.stand = 1; A.rest = 1; idle = 1;
      const lk = win(t, 15.35, Q.JOY - 0.12, 0.2); hy += 14 * lk; hx += 18 * lk; if (lk > 0.5) mouth = 'flat';
      const jy = win(t, Q.JOY - 0.1, Q.JOY + 1.0, 0.14), j1 = bump((t - Q.JOY) / 0.5), j2 = bump((t - Q.JOY - 0.56) / 0.44); W.joy = 2.6 * jy; A.perk = 1.5 * jy; p[1] += 0.22 * j1 + 0.16 * j2; sq += 0.5 * (pls(t, Q.JOY + 0.5, 0.03, 0.07) + pls(t, Q.JOY + 1.0, 0.03, 0.07)); if (jy > 0.3) { eye = 'glad'; mouth = 'big'; idle *= 1 - jy; }
      /* fart inn: den går ned i knærne og svinger armene bak (0,36 s), og strekker seg ut i satsen */
      const cr = win(t, Q.FLIP - 0.4, Q.FLIP - 0.05, 0.14); sq += 0.5 * cr; e.al = e.ar = [-10 * cr, -34 * cr, 0]; e.ll = e.lr = [-16 * cr, 26 * cr]; hx += 10 * cr; idle *= 1 - cr; if (cr > 0.3) mouth = 'open'; }
    else if (t < Q.BACK) { const u = (t - Q.FLIP) / FLT, rot = u - 0.14 * sin(TAU * u), tk = Math.pow(sin(PI * u), 2);   /* én rolig runde baklengs: sakte ut, fortest sammenkrøpet på toppen, sakte inn */
      mid = 1; psi = 180; thAbs = -360 * rot; W.stand = 1 - 0.85 * tk + 0.001; W.tuck = 2.0 * tk; W.joy = 0.9 * sm5((u - 0.72) / 0.25); A.rest = 0.5; A.back = 0.5 + 0.5 * tk; sq = -0.3 * (1 - sm5(u / 0.16)); eye = 'glad'; mouth = 'big'; }
    else { psi = PSIK(t)[0]; W.stand = 1; A.rest = 1; const ld = LND(t), up = sm5((t - Q.BACK - 0.5) / 0.5); sq = 0.55 * ld; e.ll = e.lr = [-22 * ld, 36 * ld]; e.al = e.ar = [16 * ld, 0, 6 * ld]; hx = 8 * ld; idle = up; { const wt = win(t, 21.6, 23.2, 0.2); hx -= 16 * wt; p[1] += 0.12 * bump((t - Q.BREACH - BRS + 0.02) / 0.34); }
      const nm = pls(t, Q.NAME - 0.05, 0.12, 0.7); W.joy = 1.6 * nm + 0.8 * win(t, Q.BACK + 0.15, Q.BACK + 0.8, 0.2); A.perk = nm; p[1] += 0.2 * bump((t - Q.NAME + 0.05) / 0.5); mouth = t < Q.BACK + 1.3 || t >= Q.NAME - 0.1 ? 'big' : 'smile'; eye = nm > 0.5 || t < Q.BACK + 0.5 ? 'glad' : 'open';
      const bl = (t - Q.BACK - 1.6) % 2.7; if (bl > 0 && bl < 0.12 && nm < 0.3) eye = 'shut'; }
    /* de små sprettene, vuggen og hodet fra side til side når den står i ro */
    if (idle > 0.01 && !mid) { const b = idleB(t); ph += b[1] * idle; sq += b[2] * idle; hz += 5 * sin(TAU * t / 2.05) * idle; M.sway = b[3] * idle; }
    /* antennene: etterslepet fra farten (roten kjenner den raskt, kulene sent), bølgen som alltid går i dem, vinden, og pisken når den rister seg */
    { const vf = t > 4 ? VF(t) : [0, 0, 0], vs = t > 4 ? VS(t) : [0, 0, 0], aw = [[], []], water = t < Q.UP ? 1 : 0, lx = cos(psi * RAD), lz = -sin(psi * RAD);
      for (let s = 0; s < 2; s++) for (let i = 0; i < 10; i++) { const k = i / 9, q = mix3(vf, vs, k), g = (0.03 + 0.085 * k) * (mid ? 1.5 : 1), d = [-q[0] * g, -q[1] * g * 0.8, -q[2] * g];
        const lf = (0.02 + 0.05 * k) * (1 + 3 * water); d[0] += lf * sin(t * (1.5 + 0.4 * s) - i * 0.7 + s * 2); d[2] += lf * cos(t * 1.2 - i * 0.6 + s);
        if (wk > 0) { const fl = 0.75 + 0.35 * sin(t * 21 - i * 0.9 + s * 1.7); d[2] += wk * (0.25 + 1.5 * k) * fl; d[1] += wk * 0.25 * k * sin(t * 17 - i + s); d[0] += wk * 0.22 * k * sin(t * 13 - i * 0.8 + s * 3); }
        if (M.whip) { const w = M.whip * (0.25 + 1.3 * k) * sin(M.whipPh - 1.1 - 2.6 * k); d[0] += lx * w; d[2] += lz * w; }
        if (M.sway) { const w = M.sway * 0.13 * k * (s ? -1 : 1); d[0] += lx * w; d[2] += lz * w; d[1] += abs(M.sway) * 0.05 * k; }
        aw[s].push(d); } e.aw = aw; }
    e.hx = hx; e.hy = hy; e.hz = hz; e.hl = [hx * 0.7, hy * 0.8, hz * 0.9]; e.sq = max(-0.4, min(0.95, sq)); e.mid = mid; M.psi = psi; M.th = th; M.ph = ph; M.thAbs = thAbs; M.eye = eye; M.mouth = mouth; M.pow = pow; M.wk = wk; M.mid = mid; M.el = el; return M; };

  /* ---------- Det som skjer i stedet, som rene funksjoner av tiden ---------- */
  /* hjertefisken som ligger igjen: spreller i pytten sin, løftes av floa, svømmer opp og hopper (FREE), og blir med stimen */
  const FY0 = rockH(FISHP[0], FISHP[1]) + 0.05, FLEAP = spl([[Q.HIT + 1.6, FISHP[0], FY0, FISHP[1]], [Q.FREE - 0.9, FISHP[0] - 0.1, FY0 + 0.25, FISHP[1] + 0.1], [Q.FREE - 0.15, FISHP[0] + 0.25, HIGH - 0.2, FISHP[1] - 0.3], [Q.FREE + 0.3, FISHP[0] + 0.9, HIGH + 0.85, FISHP[1] - 0.9], [Q.FREE + 0.62, FISHP[0] + 1.6, HIGH - 0.12, FISHP[1] - 1.5], [Q.FREE + 1.5, FISHP[0] + 4.5, HIGH - 0.3, FISHP[1] - 3.2]]);
  const fishAt = t => { if (t < Q.HIT + 1.6) { const fl = max(0, sin(t * 2.1)) * max(0, sin(t * 0.83 + 1)), hop = 0.06 * abs(sin(t * 9)) * fl; return { p: [FISHP[0], FY0 + 0.015 + hop, FISHP[1]], o: [1.1 + 0.25 * sin(t * 1.9), 0.25 * fl * sin(t * 12), 1 - 0.4 * fl * abs(sin(t * 6.3))], w: 0.5 + fl, on: 1 }; }
    const q = FLEAP(t), q2 = FLEAP(t + 0.05), d = sub(q2, q), up = sm5((t - Q.HIT - 1.6) / 0.7); return { p: q, o: [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]) + 1e-4), 1 - up], w: 1, on: t < Q.FREE + 1.5 ? 1 : 0 }; };

  /* hvalen (v3): i bølgen svømmer den langs veggen, inne i vannet, med rolige haleslag (0,45 Hz). Bruddet til slutt (BREACH) er et ekte hvalbrudd: den skyter ut i 62°
     med 8,5 m/s, tyngdepunktet når flaten etter 0,94 s og går videre som et kast (toppen 2,9 m over flaten etter 1,7 s), kroppen vrir seg om lengdeaksen med ryggen
     buet, og den faller på ryggen etter 2,35 s. p = tyngdepunktet, ry/rx/rz = kursen, stigningen og vridningen, wb = [halens utslag, fasen, buen]. */
  const BRW = [-54, -129.5], BRD = [-0.927, 0.375], BRV = 8.5, BRA = 62 * RAD, BRT1 = 8 / BRV, BRS = 2.35;
  const brAt = tau => { const c = cos(BRA), s = sin(BRA); if (tau < BRT1) { const d = BRV * tau - 8; return [BRW[0] + BRD[0] * c * d, HIGH + s * d, BRW[1] + BRD[1] * c * d]; } const a = tau - BRT1; return [BRW[0] + BRD[0] * c * BRV * a, HIGH + s * BRV * a - 4.9 * a * a, BRW[1] + BRD[1] * c * BRV * a]; };
  const BRL = brAt(BRS);   /* der den lander */
  const WOFF = { on: 0, p: [0, -99, 0], ry: 0, rx: 0, rz: 0, win: 0, sc: 1, wb: [0, 0, 0] };
  const whaleAt = t => { const b = t - Q.BREACH;
    if (b > -0.05 && b < 3.4) { const p = brAt(min(b, 2.9)); if (b > 2.5) p[1] -= 2.5 * (b - 2.5); return { on: 1, p, ry: Math.atan2(-BRD[0], -BRD[1]), rx: mix(62, 6, sm5((b - 0.85) / 1.5)) * RAD, rz: 160 * RAD * sm5((b - 0.45) / 1.7), win: 0, sc: 1, wb: [0.1, t * 4, -0.2 * win(b, 0.3, 2.3, 0.5)] }; }
    const q = TDK(t), Aw = q[1]; if (!(t > 9.3 && t < Q.HIT + 2.7 && Aw > 5.2)) return WOFF;
    const x = -8 - (t - 9.3) * 2 - max(0, t - Q.HIT) * 1.2; return { on: 1, p: [x, HIGH + Aw * 0.44, q[0] - 0.0016 * x * x - 7.5], ry: PI / 2, rx: 5 * RAD, rz: 0, win: 1, sc: 0.8, wb: [0.2, TAU * 0.45 * t, 0.04] }; };

  /* arena: 0 = filmen, 1 = kampen (stedet slik filmen sluttet) */
  const stage = (S, t, arena, A) => { const U = K.U(), f = S.f, EU = S.EU, M = arena ? null : manAt(t); A = A || {}; if (S.fx) S.fx.bilde(t);
    if (M && f) { const o = blend(M.W), pp = M.mid ? [M.p[0], M.p[1] + MH, M.p[2]] : M.p; setBody(S, o, pp, M.psi, M.thAbs == null ? M.th : M.thAbs - o.th, M.ph, Object.assign({ A: ablend(M.A) }, M.e)); face(S, M.eye, M.mouth); S.M = M; }
    /* sola */
    { const el = arena ? 9 : SUNEL(t)[0], az = SUNAZ * RAD, ce = cos(el * RAD), up = c01((el + 0.9) / 1.6), day = c01((el + 1) / 5), hi = c01((el - 1) / 8);
      EU.uSun.value.set(sin(az) * ce, sin(el * RAD), -cos(az) * ce, up); S.sunEl = el; S.day = day;
      EU.uSunC.value.set(1.0, mix(0.55, 0.84, hi), mix(0.34, 0.62, hi)); EU.uSkyH.value.set(mix(0.78, 0.76, day), mix(0.53, 0.62, day), mix(0.50, 0.52, day)); EU.uSkyZ.value.set(mix(0.26, 0.24, day), mix(0.34, 0.46, day), mix(0.55, 0.74, day));
      EU.uSeaF.value.set(mix(0.56, 0.60, day), mix(0.52, 0.66, day), mix(0.58, 0.72, day)); EU.uAmbC.value.set(mix(0.44, 0.52, day), mix(0.44, 0.56, day), mix(0.56, 0.68, day));
      EU.uLine.value = arena ? -9 : mix(3.2, -3.5, sm5((t - 2.9) / 1.6)) - Y0;
      if (S.fx) { const su = EU.uSun.value, sc = EU.uSunC.value; S.fx.lys(0, [su.x * 3000, su.y * 3000 + 200, su.z * 3000], [sc.x, sc.y, sc.z], 9000, 0.9 * up + 0.35); if (S.sj) { const k = arena ? 0 : win(t, 3.3, 4.85, 0.35); S.sj.o3.visible = k > 0.01; S.sj.k(0.9 * k); } } }
    /* tidevannet: floa kommer først som et tynt teppe over flatene (nivået foran stiger), så reiser bølgen seg, brekker og går forbi */
    { const fa = A.fa == null ? -1 : A.fa, q = arena ? (fa >= 0 && fa < 3.7 ? [mix(-62, 52, fa / 3.3), 2.6 * bump(c01(fa / 3.5) * 0.9 + 0.05), 6.5, 24, 15 * win(fa, 1.3, 2.5, 0.4)] : [5000, 0, 30, 90, 0]) : TDK(t), la = arena ? HIGH : LAK(t)[0], bk = arena ? 0 : BRK(t)[0];
      EU.uTd.value.set(HIGH, la, q[0], q[1]); EU.uTd2.value.set(0.0016, q[4], q[2], q[3]); EU.uTd3.value.set(arena ? 0.05 + 0.1 * (A.rg || 0) : 0.02 + 0.04 * sm5((t - Q.HIT) / 3), 5.2, 0.93 * sm5(q[4] / 6));
      EU.uTd4.value.set(bk, 0.8 * q[1], arena ? 0.5 : sm5((t - 7.4) / 2.2) * (1 - 0.7 * sm5((t - Q.HIT - 2) / 2)), arena ? 0.3 : sm5((t - 8.0) / 1.5) * (1 - sm5((t - Q.HIT - 1.2) / 1.0))); S.zf = q[0];
      S.wetK = arena ? 0.3 + 0.6 * (fa >= 1.4 ? Math.exp(-(fa - 1.4) / 4) : 0) : sm5((t - Q.HIT - 0.4) / 1.2) * (1 - 0.55 * sm5((t - Q.HIT - 8) / 14)); EU.uWet.value = S.wetK; }
    /* ringen som går ut over flatene for hvert dunk i kallet */
    { let R = 0, k = 0; if (!arena) for (const d of Q.D) { const a = t - d; if (a > 0 && a < 1.15) { R = 1.5 + 150 * Math.pow(a, 1.25); k = (1 - sm5((a - 0.55) / 0.6)) * sm5(a / 0.05); } } EU.uPu.value.set(KN[0], KN[1], R, k); }
    /* pytten: boblene, ringene der de sprekker og der den hopper ut */
    { const flooded = !arena && t > Q.HIT + 1.5; S.pool.visible = true; S.bub.visible = !arena && t < Q.UP + 0.2; const mth = M && t < Q.UP ? [M.p[0] + sin(M.psi * RAD) * 0.2, M.p[1] + MH + 0.12, M.p[2] + cos(M.psi * RAD) * 0.2] : [0, -9, 0]; S.BU.uBu.value.set(mth[0], mth[1], mth[2], POOLY);
      const rg = S.PU.uRg.value; for (let i = 0; i < 4; i++) rg[i].set(0, 0, 0, 0); if (!arena) { let k = 0; const rise = (POOLY - SLP[1] - MH - 0.12) / 0.42; for (const b of BUBT) { const a = t - b - rise; if (a > 0 && a < 2.2 && k < 3) rg[k++].set(SLP[0] + sin(42 * RAD) * 0.2, SLP[2] + cos(42 * RAD) * 0.2, a * 0.42, b === BUBT[3] ? 0.7 : 0.4); }
        const a = t - Q.UP - 0.09; if (a > 0 && a < 3) rg[3].set(SLP[0], SLP[2], a * 0.55, 1.2); if (flooded) for (let i = 0; i < 4; i++) rg[i].w = 0; } }
    /* sjøen: ringene der noe bryter flaten */
    { const rg = S.SU.uRg.value, ev = [[Q.FREE + 0.62, FISHP[0] + 1.6, FISHP[1] - 1.5, 0.7], [Q.FREE, FISHP[0] + 0.3, FISHP[1] - 0.4, 0.6], [Q.BREACH + BRS, BRL[0], BRL[2], 3]]; for (let i = 0; i < 4; i++) rg[i].set(0, 0, 0, 0); ev.forEach((q, i) => { const a = t - q[0]; rg[i].set(q[1], q[2], max(a, 0), !arena && a > 0 && a < 4 ? q[3] : 0); }); }
    /* fiskene */
    { const fm = arena ? 1 : sm5((t - Q.HIT - 1.3) / 2.2); S.FU1.uFm.value.set(fm, 0.3, 1.6, arena ? 0.6 : sm5((t - Q.HIT - 3.2) / 2.0)); S.FU1.uNr.value = arena || t > Q.BACK + 0.9 ? 9 : 4.2; S.fish.visible = arena || t > Q.D[2] - 0.2;
      const q = arena ? { on: 0, p: [0, 0, 0], o: [0, 0, 0], w: 0 } : fishAt(t); S.fish1.visible = !!q.on; S.FU2.uFp.value.set(q.p[0], q.p[1], q.p[2], 0.34); S.FU2.uFo.value.set(q.o[0], q.o[1], q.o[2]); S.FU2.uFm.value.w = q.w; }
    /* hvalen, måkene og fyrlykta */
    { const w = arena ? WOFF : whaleAt(t); S.whale.visible = !!w.on; S.whale.position.set(w.p[0], w.p[1], w.p[2]); S.whale.rotation.set(w.rx, w.ry, w.rz); S.whale.scale.setScalar(w.sc); S.WU.uWin.value = w.win; S.WU.uWb.value.set(w.wb[0], w.wb[1], w.wb[2], 0);
      S.BD.uBd.value.set(arena ? -99 : t - Q.D[1] - 0.05, arena || t > Q.HIT + 3.4 ? 1 : 0, 0, 0);
      const bl = arena ? 0 : (1 - sm5((t - 2.8) / 1.0)) * (pls(t % 2.2, 0.2, 0.05, 0.12) + pls(t % 2.2, 0.75, 0.05, 0.12)); S.lamp.uniforms.uEm.value = 0.25 + 2.2 * bl; S.lampK = bl; }
    /* kastene */
    for (const m of S.casts || []) m.visible = !arena && (m.U.uLoop.value > 0.5 || (t >= m.t0 - 0.05 && t <= m.t1 + 0.1));
    { const wk = M ? M.wk : 0, on = !arena && t > 10.4 && t < Q.HIT + 3.0; S.spWind.visible = on; S.spWind.U.uOrg.value.set(0, HIGH, S.zf); S.spWind.U.uA.value = sm5((t - 10.5) / 0.6) * (1 - sm5((t - Q.HIT - 1.8) / 1.2)) * 0.85; S.spBow.U.uWnd.value.set(0, 0, 3); S.mBow.U.uWnd.value.set(0, 0.25, 1.4); }
    /* figurens lys: morgensola bakfra som en varm kant, himmelen forfra som et mykt, lyst nøkkellys */
    { const day = S.day; U.uKeyC.value.setRGB(mix(0.80, 1.02, day), mix(0.78, 0.98, day), mix(0.90, 0.96, day)); U.uShC.value.setRGB(mix(0.42, 0.56, day), mix(0.46, 0.60, day), mix(0.62, 0.76, day)); U.uKey.value.set(0.3, 0.75, 0.6).normalize();
      U.uRimC.value.setRGB(1, mix(0.7, 0.86, day), mix(0.5, 0.62, day)); U.uRimK.value = 0.25 + 0.55 * EU.uSun.value.w; U.uRim.value.set(EU.uSun.value.x, 0.35, EU.uSun.value.z).normalize();
      U.uLavaC.value.setRGB(0.5, 0.95, 0.9); U.uGlow.value = 0.12; if (S.FU) { S.FU.uWl.value.set(arena || t > Q.UP + 0.12 ? -99 : POOLY, EU.uSun.value.w * sm5((t - 3.2) / 0.6), 0, 0); S.FU.uPow.value.set(M ? min(1, M.pow) : 0, M ? min(1, M.pow) : 0, 0, 0); } }
    U.uFog.value.set(500, 3600, 0.9); U.uDisB.value = 0.4; U.uFogC.value.setRGB(EU.uSeaF.value.x, EU.uSeaF.value.y, EU.uSeaF.value.z); };

  /* ---------- Kameraene: [start, [px, py, pz, tx, ty, tz, fov] som funksjon av tiden, riggen] ---------- */
  const CAMM = [2.2, 0.55, 9.6, -1.44, 0.86, -1.6, 22];   /* det siste bildet, og kampens vinkel */
  const CUT = [0, 2.6, 4.72, 6.3, 6.95, 8.1, 9.3, 10.5, 15.25, 17.72, 20.15];
  const SRC = [
    /* 0 stedet: fjære sjø før sola, lavt over de våte flatene. Skjæret med jernstaken, fyret langt ute */
    t => { const k = t / 2.6; return [mix(10.4, 9.5, k), mix(-0.42, -0.32, k), mix(17.3, 15.9, k), -1.5, 0.35, -6, 33]; },
    /* 1 fjærepytten ovenfra: den sover under vannspeilet, strålen kommer, den våkner */
    t => { const k = sm5((t - 2.6) / 2.1); return [mix(3.45, 3.05, k), mix(1.55, 1.3, k), mix(3.5, 3.1, k), 1.65, -0.16, 1.3, mix(30, 26, k)]; },
    /* 2 opp av pytten og ristingen: lavt over vannspeilet, mot sola */
    t => { const p = posAt(t); return [2.95, 0.56, 3.4, mix(0.62, p[0], 0.5), 0.62 + 0.25 * (p[1] - RIMP[1]), mix(0.1, p[2], 0.5), 32]; },
    /* 3 hjertefisken som ligger igjen på det tørre: tett på, ovenfra */
    t => { const k = sm5((t - 6.3) / 0.65); return [mix(-1.75, -1.9, k), mix(0.2, 0.1, k), mix(-2.95, -3.1, k), -2.55, -0.99, -4.25, 30]; },
    /* 4 kallet: forfra og nedenfra, antennene svinger opp mot himmelen */
    t => { const k = sm5((t - Q.CALL) / 1.1); return [-1.05, mix(0.34, 0.28, k), mix(-4.9, -4.7, k), 0, 1.32, -1.6, 37]; },
    /* 5 flatene ovenfra: ringen går ut mot horisonten, og måkene letter */
    t => { const k = (t - 8.1) / 1.2; return [3.4, mix(3.5, 3.9, k), mix(9.2, 9.9, k), -3, -0.6, -40, 42]; },
    /* 6 bølgen fra siden og ovenfra: den reiser seg mens den går, vannet foran dras inn mot foten, og dønningen kommer bak */
    t => { const k = (t - 9.3) / 1.2; return [mix(31, 29, k), mix(5.8, 5.2, k), mix(-10, -12, k), mix(-6, -9, k), 3.4, mix(-44, -40, k), 36]; },
    /* 7 veggen: lavt bak Manaphy. Bølgen reiser seg sakte over den fra kant til kant, og går tungt forbi på begge sider. Kameraet står hele veien */
    t => { const k = sm5((t - Q.HIT - 0.8) / 2.4); return [0.55, 0.34, 3.2, -1.3, mix(3.0, 1.5, k), -12, 46]; },
    /* 8 fisken hopper fri, og Manaphy jubler: fra sjøsiden */
    t => { const k = sm5((t - 15.25) / 2.4); return [mix(-5.1, -4.75, k), 0.42, mix(-7.9, -7.45, k), -1.2, mix(0.45, 0.62, k), -2.9, 30]; },
    /* 9 saltoen: fra siden, rolig, så hele buen og landingen står i bildet */
    t => { const k = sm5((t - 17.72) / 2.4), p = posAt(t); return [mix(4.5, 4.2, k), 0.78, mix(-2.6, -2.9, k), 0, 0.92 + Y0 + 0.3 * max(0, p[1]), -1.4, 31]; },
    /* 10 navnet: kampens vinkel */
    t => CAMM.slice()];
  const RIG = ['kran', 'kran', 'hand', 'stativ', 'kran', 'heli', 'heli', 'stativ', 'hand', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.8, z: 1, amp: i === 1 ? 0.5 : 0.8 }));
  const WETN = ['LArm4', 'RArm4', 'LAnt10', 'RAnt10', 'LArm2', 'RArm2', 'Pelvis', 'LAnt6'];
  const late = (S, t, q) => { S.sky.position.copy(K.camPos()); if (!S.rn) return; const wet = S.f && !S.db ? max(pls(t, Q.UP + 0.3, 0.1, 0.8) * (t < Q.SHAKE + 0.4 ? 1 : 0.25), pls(t, Q.HIT + 0.8, 0.5, 1.6) * 0.55) : 0; S.rn.k(wet);
    if (wet > 0.01) { const v = S.v3 || (S.v3 = new S.T.Vector3()); WETN.forEach((n, i) => { S.f.at(n, v); S.rn.feste(i, [v.x, v.y, v.z]); }); } };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { const q = S.db ? S.dbc : LIVE[i](t), dy = S.db ? 0 : Y0; K.far(4000); K.cam(q[0], q[1] - dy, q[2], q[3], q[4] - dy, q[5], q[6], 0); S.fov = q[6]; late(S, t, q); const P = S.post; P.vig = 0.3; if (S.db) return;
    if (i === 0) P.fade = 1 - seg(t, 0.1, 1.4);
    if (i === 7) P.sh = X.hk(S, t, Q.HIT, 1.4, 1.0, 'e', [0, 1, -6]) + X.rk(S, 0.35 * sm5((t - 10.6) / 0.9) * (t < Q.HIT + 0.6 ? 1 : Math.exp(-(t - Q.HIT - 0.6) / 1.3)), 2.2);
    if (i === 6) P.sh = X.rk(S, 0.2 * sm5((t - Q.D[2]) / 0.5), 2.0); }]);

  /* ---------- Prøvekroken (gjør ingenting i appen): window.MNP = { list: [{ W, A, e, psi, th, ph, cam: [az, el, avstand, fov], eye, mouth, raw, full, t, p, camW }] }.
     Filmens tid velger raden (t = 0, 1, 2 …), så et kontaktark viser holdningene side om side. full: 1 = i stedet, med stedets lys på tiden q.t. ---------- */
  const poseDbg = (S, t, P) => { const q = P.list[min(P.list.length - 1, floor(t + 1e-3))] || {}, U = K.U(), p = q.p || [0, 3, 0]; stage(S, q.t == null ? 20 : q.t, 0);
    setBody(S, Object.assign(blend(q.W || { stand: 1 }), q.o || {}), p, q.psi || 0, q.th || 0, q.ph || 0, Object.assign({ A: ablend(q.A || { rest: 1 }) }, q.e || {})); face(S, q.eye || 'open', q.mouth || 'smile', q.raw); S.FU.uPow.value.set(q.pow || 0, q.pow || 0, 0, 0);
    const c = q.cam || [35, 8, 2.6, 30], az = c[0] * RAD, el = c[1] * RAD, cy = q.cy == null ? 0.33 : q.cy; S.dbc = q.camW || [p[0] + sin(az) * cos(el) * c[2], p[1] + cy + sin(el) * c[2], p[2] + cos(az) * cos(el) * c[2], p[0], p[1] + cy, p[2], c[3] || 30]; S.db = 1;
    if (!q.full) for (const m of S.scene.children) if (m !== S.f.root && m !== S.sky) m.visible = false; };

  G3D.def('c3:490', { len: Q.LEN, hold: 1, R: Q.HIT, at: -PRE, fig: 2, models: ['manaphy'], edge: null, env: ENV0,
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); mkFig(K, T, S); return S; },
    act(S, t, o) { const W = dbg(); S.db = 0; for (const m of S.scene.children) m.visible = true; if (W.MNP) return poseDbg(S, t, W.MNP); stage(S, W.MNT != null ? W.MNT : t, 0); if (W.MNC) { S.db = 2; S.dbc = W.MNC; } if (W.MNH) for (const n of W.MNH.split(',')) if (S[n]) S[n].visible = false; if (W.MNK) W.MNK(S, t); },
    shots: SHOTS });

  /* ---------- Lydene: plassholdere fra pakken (angrepslydene) og dype toner. Lydsengen (stedets egne lyder: brenningen, måkene, vinden, bølgen) er ikke klippet ennå:
     work/raids3d/manaphy/fable.md lister det som mangler. Boblene har ingen lyd (heller ingen lyd enn en som høres feil ut). ---------- */
  const LINE = 'Where the prince wakes, the sea returns.', CPS = 24, LT0 = 0.45, LOUT = 2.45;
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.mntekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 660 : 523, i / CPS, 0.04, 0.035, 'triangle'); } } return []; };
  X.snd.mnplask = k => { pks('Splash', 0.1 + 0.05 * (k || 0), { rate: k ? 0.9 : 1.25, len: 0.9, fade: 0.5 }); return [12]; };
  X.snd.mnkall = () => { pks('Heart Swap', 0.16, { rate: 0.85, len: 1.8, fade: 1.2 }); if (hasT()) tone(196, 0, 0.9, 0.06, 'sine', 262); return [20, 30, 20]; };
  X.snd.mndunk = k => { if (hasT()) { const v = 0.14 + 0.03 * (k || 0); tone(52, 0, 0.55, v, 'sine', 36); tone(104, 0, 0.22, v * 0.3, 'triangle', 70); } return [30 + 8 * (k || 0)]; };
  X.snd.mnvind = () => { pks('Gust', 0.16, { rate: 0.7, len: 2.4, fade: 1.2 }); pks('Surf', 0.22, { rate: 0.6, len: 2.6, fade: 0.5 }); return [15, 15, 15, 15]; };
  X.snd.mnslag = () => { pks('Surf', 0.5, { rate: 0.7, len: 4.6, fade: 3.2 }); pks('Hydro Pump', 0.3, { rate: 0.7, len: 2.2, fade: 1.6 }); if (hasT()) { tone(42, 0, 2.2, 0.32, 'sine', 24); tone(84, 0, 0.9, 0.12, 'triangle', 40); } return [220, 40, 180]; };
  X.snd.mnblaas = () => { pks('Mist', 0.2, { rate: 0.6, len: 1.6, fade: 1.1 }); if (hasT()) tone(70, 0.1, 1.2, 0.1, 'sine', 48); return [40]; };
  X.snd.mnsprang = () => { pks('Waterfall', 0.2, { rate: 1.3, len: 1.1, fade: 0.7 }); return [25]; };
  X.snd.mndronn = () => { pks('Surf', 0.2, { rate: 0.5, len: 2.6, fade: 2.0 }); if (hasT()) { tone(38, 0, 1.8, 0.24, 'sine', 24); tone(76, 0, 0.6, 0.08, 'triangle', 40); } return [120, 60, 80]; };
  X.sfx.push('Splash', 'Heart Swap', 'Gust', 'Surf', 'Hydro Pump', 'Mist', 'Waterfall');
  const CUES = [[LT0, 'mntekst'], [Q.UP + 0.08, 'mnplask', 0], [Q.CALL, 'mnkall']].concat(Q.D.map((q, i) => [q, 'mndunk', i]), [[Q.D[2] + 0.1, 'mnvind'], [Q.HIT, 'mnslag'], [Q.HIT, 'cry'], [Q.FREE + 0.02, 'mnplask', 0], [Q.BACK, 'thud'], [Q.NAME - 0.05, 'mndronn']]);

  /* ---------- Filmen i CINE: lyset, det som tegnes oppå, navnet og lydene ---------- */
  const SKIN = { bg: '#071a2c', top: '#7fe6e8', bot: '#1c5a86', cap: '#bff4f2', grad: ['#f6ffff', '#8fe6f0', '#3aa6dc'], lv: '#e2fbff', ink: [6, 20, 40] };
  const lineDraw = (x, t) => { const a = t - LT0; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), Wd = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - Wd / 2);
    x.fillStyle = '#fff2e2'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 176); xx += ws[i]; } };
  const lookOf = (P, q) => { P.bloom = 0.11; P.bloomT = 0.9; P.vig = (q == null ? 0.3 : q) * 0.6; P.vigc = '#0a1830'; P.grain = 0.02; P.grade = { tint: '#fff6ea', sat: 1.1, con: 1.06, lift: '#0a1420', exp: 0.93 }; };
  /* sola i linsa (en liten, tett glød og stråler gjennom skodda) og fyrlykta */
  const glows = (S, t, P, arena) => { const su = S.EU.uSun.value, cp = K.camPos(), sp = K.proj(cp.x + su.x * 1e4, cp.y + su.y * 1e4, cp.z + su.z * 1e4), hid = arena ? 0 : win(t, Q.HIT - 0.9, Q.HIT + 0.7, 0.3) * (S.shot === 7 ? 1 : 0);
    if (sp.z < 1 && su.w > 0.05 && sp.x > -80 && sp.x < 592 && sp.y > -80 && sp.y < 464) { const k = su.w * (1 - 0.8 * hid); C.blob(sp.x, sp.y, 26, '#fff0d0', 0.22 * k, 1); C.blob(sp.x, sp.y, 120, '#ffb878', 0.05 * k, 1); P.rays = { x: sp.x, y: sp.y, a: 0.12 * k, len: 0.8 }; }
    if (!arena && S.lampK > 0.02) { const lp = K.proj(LHOUSE[0], LOW - 0.4 + 14.3, LHOUSE[1]); if (lp.z < 1) { C.blob(lp.x, lp.y, 5, '#fff2c0', 0.8 * min(1, S.lampK), 1); C.blob(lp.x, lp.y, 22, '#ffc870', 0.25 * min(1, S.lampK), 1); } } };
  const REG = { spid: 490, skin: SKIN, cues: CUES, roar: () => -99,
    look(S, t, P, q) { if (S.db === 1) { P.vig = 0; return; } lookOf(P, q.vig); },
    over: (x, t, o) => { if (dbg().MNP) return false; lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Manaphy', cap: 'Mythical Pokémon', skin: SKIN })); },
    fx(S, t, P, q) { if (S.db === 1) return; glows(S, t, P, 0);
      /* innsatsen: lufta slår ut fra den idet havet deler seg */
      { const u = t - Q.HIT, M = S.M; if (u >= 0 && u < 0.8 && M && S.shot === 7) { const p = K.proj(M.p[0], M.p[1] + 0.5, M.p[2]); if (p.z < 1) { const sk = P.shock || (P.shock = []); sk.push({ x: p.x, y: p.y, r: 16 + u * 700, w: 28 + 60 * u, a: 22 * (1 - u / 0.8) }); } P.rgb = 0.7 * (1 - u / 0.8); } } } };
  /* ---------- v1 (42,6 s, sett av Jazz 14.12) bak en nøkkel: G3D.alt[490] = 'v1' (live: &gammel=v1) spiller c3/490v1.js i stedet. Fila hentes bare da, og finnes
     også alene som 'c3:v1_490' når den er hentet. Mønsteret er Keldeos (c3/647.js). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f490 = X.f490 || {}; X.r490 = (ver, d) => { X.f490[ver] = grab('c3:' + ver + '_490', d); };
  const altV = () => { const a = alt(); return /(^|[^a-z0-9])v1([^a-z0-9]|$)/.test(a) ? 'v1' : /(^|[^a-z0-9])v2([^a-z0-9]|$)/.test(a) ? 'v2' : ''; }, altJ = {};
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f490[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '490' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 490' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:490', REG), own = { draw: F.draw, pre: F.pre, len: F.len, R: F.R, at: F.at }, old = () => { const v = altV(); return v && X.f490[v] && G3D.isReady('c3:' + v + '_490') ? X.f490[v] : null; };
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_490')) : own.pre(); };
    F.draw = (t, P, cur) => { const A = old(); return A ? A.draw(t, P, cur) : own.draw(t, P, cur); };
    for (const k of ['len', 'R', 'at']) Object.defineProperty(F, k, { get: () => { const A = old(); return A ? A[k] : own[k]; }, configurable: true });
    Object.defineProperty(F, 'cues', { get: () => { const A = old(); return A ? A.cues : REG.cues; }, configurable: true }); }

  /* ---------- Arenaen i kampen ('c3:490a'): svaberget ved flo sjø, slik filmen sluttet. Manaphy står på knausen med åpent hav og himmel bak, og din Pokémon står på en
     stein i forgrunnen. Stimen kretser og hopper, måkene seiler over. Når stedet slår til (Raging Tide: «A great wave crashes over …»), kommer dønningen igjen: den
     ruller inn fra havet, deler seg rundt knausen og vasker over steinene. I raseriet går sjøen høyere. Uten 3D (ingen pakke) er kampen som før. ---------- */
  if (typeof ARENA !== 'undefined' && G3D.src) ARENA.def(490, { yh: 196, use: [], pose: { cz: 1, k: 1.35, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#4f7ec0'); gr.addColorStop(0.7, '#e8b89a'); gr.addColorStop(1, '#f6d8b0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
      const gf = g.createLinearGradient(0, 200, 0, 384); gf.addColorStop(0, '#7fd6d8'); gf.addColorStop(1, '#1c7c9c'); g.fillStyle = gf; g.fillRect(0, 200, 512, 184); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 3.2, cues: [[0, 'rumble'], [1.5, 'hit'], [0.9, 'sfx', 'Surf']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(490, { home: [KN[0], 0, KN[1]], foe: [377, 198], me: [190, 372], models: [], edge: null, env: ENV0,
    cam: f => ({ fv: CAMM[6], cp: [CAMM[0], CAMM[1] - Y0, CAMM[2]], kq: 0.02, tg: [CAMM[3], CAMM[4] - Y0, CAMM[5]] }),
    place(K, T, fig) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); return S; },
    /* steinen din Pokémon står på: kameraet står lavere enn knausen, så punktet under den regnes her (strålen gjennom plassen dens ned til en stein som stikker 0,4 m opp av sjøen) */
    dress(S, K, T, fig, m) { const q = K.ray(190, 372, HIGH + 0.4); S.meG = [q.x, q.y, q.z]; const r = K.boulder(1.15, 77, { d: 3, j: 0.1, sy: 0.55, flat: 1, mat: S.rock.material }); r.position.set(q.x, q.y - 1.15 * 0.55, q.z); r.frustumCulled = false; S.scene.add(r); },
    state(S, t, o, st) { const { p2, fT } = st, rg = sm5(p2), fa = fT < 98 ? fT : -1; stage(S, Q.LEN + 6 + t, 1, { fa, rg }); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); S.rg = rg; S.fa = fa; S.fov = S.fv; },
    scene(As, S3, sn, q) { const P = q.P, rg = S3.rg || 0, fa = S3.fa == null ? -1 : S3.fa, zap = fa >= 1.4 ? Math.exp(-(fa - 1.4) * 1.4) : 0;
      C.lightSet({ amb: C.blend('#d8dcec', '#e6d6dc', rg), sat: 1.02, lift: '#0a1420', lights: [{ col: '#ffe2b8', a: 0.16 + 0.1 * rg, h: 0.5 }, { col: '#8fe8e4', a: 0.08 + 0.2 * zap, h: 0.3 }], rim: [{ col: '#ffd9a0', dx: -0.7, dy: -0.6, a: 0.6 + 0.2 * rg }, { col: '#bff4f2', dx: 0.5, dy: -0.5, a: 0.2 + 0.4 * zap }],
        me: { amb: '#c4cce0', sat: 1, lights: [{ col: '#ffe2b8', a: 0.16, h: 0.6, top: 1 }], rim: [{ col: '#ffd9a0', dx: -0.6, dy: -0.7, a: 0.55 }] } });
      C.contact(As.foe[0], As.foe[1] + 2, 44 * As.fk, { a: 0.45, col: '#1a2030', sy: 0.18 }); C.contact(As.me[0], As.me[1] - 3, 58 * As.mk, { a: 0.4, col: '#1a2030', sy: 0.2 });
      glows(S3, As.t, P, 1); lookOf(P, 0.3); if (zap > 0.5) P.sh = (P.sh || 0) + 0.9 * zap; } });
})();
