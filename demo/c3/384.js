'use strict';
/* Fokusdex – Rayquaza i 3D (steg 4.4, bygget helt på nytt av Fable 8.12 etter FromSoftware-researchen: work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(384).
   'c3:384'  introen «Stormens øye». Natt og uvær på toppen av Sky Pillar. En vandrer med lykt kommer opp i regnet, og midt på toppen står det stille: ikke en dråpe faller
             rundt den store søylen. Det som ligger kveilet rundt foten av søylen, er ham. Han sover i sitt eget stille rom (Air Lock) mens uværet går rundt.
             Ringene på kroppen tennes på låtas smell, han skrur seg opp rundt søylen og av toppen, og regnet slår ned der han var. Høyt oppe henger han og lader,
             og Dragon Ascent kommer ned på ett bilde, som en søyle fra himmel til bakke. Søylen hans er knust, dampen står, og uværet er slutt.
   'c3:384a' arenaen i kampen: toppen slik filmen sluttet (natt, stjerner, den knuste søylen), og stratosfæren om natta i raseriet.
   'c3:384p' Mega ved raseriet.
   De gamle utgavene ligger bak nøkler i G3D.alt[384]: 'stiv' = runde 11 (Fables bevegelse og Brendan før del 3, c3/384stiv.js), 'r9' = runde 9 (før runde 10, c3/384r9.js), 'r1' = runde 2, 'v3' = «Kjølvannet» med arenaen og Mega v1 (c3/384v3.js), 'v2' og 'v1' de eldre (hentes bare da).
   1 enhet = 2,5 m. Toppen av tårnet er y = 0 i origo (radius 15). Kameraet i kampen ser mot −z. Han er 190 m lang her (SC), og hodet er 20 m: vandreren er 1,75 m.
   KROPPEN: modellen (3DS) er en rett stang uten animasjoner. Kroppen ligger på én bane (PA), og hodeleddet står i buelengden SH(t): når han drar, sklir hele kroppen
   langs den samme banen, som et tog. Skuespillet (nakken, blikket, kjeven, armene) er fjærer lagt oppå.
   Det som er bygget, prinsippene fra researchen og det som er åpent: work/raids3d/rayquaza/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], perp = (u, t) => { const d = dot(u, t); return [u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]; };
  const stp = (t, a, b) => t >= a && (b == null || t < b) ? 1 : 0, alt = () => String((G3D.alt && G3D.alt[384]) || '');

  /* ---------- TIDENE: én tabell. SONG er tidene i kamplåta (laata_kart.json); filmens klokke starter PRE sekunder før låta (def.at = −PRE).
     Velger Jazz en annen låt («Sky Pillar»), flyttes tallene her, og resten følger. ---------- */
  const PRE = 0, FOR = 11.6, s2t = s => PRE + s;   /* fra 8.12: introlåta «Sky Pillar» (Jazz), filmens klokke = låtas. FOR: forspillet slutter (klippet inn mot hodet) */
  const SONG = { H: [12.04, 13.04, 14.04, 15.04], SMELL: 16.54, B: [17.53, 19.02, 20.50], HERO: 22.06, A1: 26.0, S1: 27.46, S2: 28.46, A2: 29.93, A3: 31.66, TOP: 36.2, STAIR: [39.83, 40.33, 40.83, 41.33], LIFT: 42.33, HIT2: 43.32, SETTLE: 47.53, ROAR: 50.0, NAME: 51.6 };   /* «Sky Pillar» (59,4 s, 120 slag/min): sterk åpning 0–7,5 · stille 7,5–16 · slagene 16,04–17,53 · pause 24–26 · sterkt 26–33,5 · stille 33,5–41,5 · det sterkeste slaget 42,33 · hull 50–51,5 */
  const Q = { IN: 7.4, UP: 37.3,                                   /* forspillet (bare verdens lyder): 0–IN ute i regnet, IN–PRE inn i det stille */
    H: SONG.H.map(s2t),                                  /* de fire slagene som dør ut: fire lyn, og en bit av ham i hvert */
    SMELL: s2t(SONG.SMELL),                              /* smellet: ringene tennes */
    EYE: s2t(SONG.SMELL) + 0.72,                         /* øyet åpnes når lyset har nådd hodet */
    B: SONG.B.map(s2t),                                  /* de tunge takene: hodet løftes · kroppen begynner å gli · halen slipper gulvet */
    HERO: s2t(SONG.HERO),                                /* temaet: han skrur seg opp rundt søylen */
    A1: s2t(SONG.A1),                                    /* halen slipper toppen av søylen: gnisten */
    A2: s2t(SONG.A2), A3: s2t(SONG.A3),                  /* i skyene · gjennom skydekket (hullet) */
    TOP: s2t(SONG.TOP),                                  /* han henger: en prikk */
    STAIR: SONG.STAIR.map(s2t),                          /* bassen ute: fire trinn, ladningen går gjennom kroppen */
    LIFT: s2t(SONG.LIFT),                                /* løftet: Dragon Ascent slår ned */
    HIT2: s2t(SONG.HIT2),                                /* trykket og dampen når oss */
    SETTLE: s2t(SONG.SETTLE),                            /* ringene tennes igjen i dampen, og han bøyer seg ned */
    ROAR: s2t(SONG.ROAR), NAME: s2t(SONG.NAME) };
  Q.LEN = Q.NAME + 1.5;
  /* runde 10 (Jazz 8.12): BACK kameraet er tilbake hos ham, tett på, i støvet · ZOOM kameraet trekkes ut · WIDE det står stille i det vide bildet, og brølet virker · TXT tekstlinja når øyet åpnes */
  Q.BACK = Q.LIFT + 3.56; Q.ZOOM = Q.SETTLE - 0.15; Q.WIDE = Q.ROAR - 0.5; Q.TXT = Q.EYE + 0.12;
  /* runde 14: OVER klippet opp over uværet · BRK hodet bryter skydekket. NYF: den nye flukten (nøkkelen 'prikk' gir den gamle) */
  Q.OVER = Q.A3 + 0.3; Q.BRK = Q.OVER + 0.4;
  const NYF = () => !/prikk/.test(alt()), UPT = () => (NYF() ? Q.OVER : Q.UP);
  /* klippene */
  const CUT = [0, Q.IN, FOR, Q.SMELL - 0.5, Q.HERO - 0.22, Q.A1 - 0.04, Q.A3 + 0.3, Q.UP, Q.LIFT - 0.34, Q.LIFT + 1.56, Q.BACK];   /* runde 14: Q.A3 + 0,3 (= Q.OVER) er klippet opp over uværet */   /* ti bilder (runde 10: brølet har ikke eget bilde lenger; kameraet trekkes ut i det samme bildet). Inn i det stille når musikken faller (7,4), det vide bildet på slaget 16,04, og etter nedslaget klipper vi til vandreren og tilbake (Jazz 8.12) */

  /* ---------- MÅLENE ---------- */
  const SC = 2.8, RB = 0.46 * SC, LCH = 24.59 * SC, LHD = 2.9 * SC;   /* figurens skala; kroppens radius; lengden fra hodeleddet til halespissen; hodets lengde foran leddet */
  const RP = 15, PCX = 0.5, PCZ = -8.5, RPIL = 2.6, HPIL = 31, RC = RPIL + RB + 0.06, PITCH = 3.1, HST = 5.4;   /* plattformen; den store søylen (midten, radius, høyde); kveilens radius og stigning; stumpens høyde */
  const DOMR = 21.5, JAW = 0.95, GRAV = 9.81 / 2.5;
  const MOON = nrm([0.3, 0.42, -0.86]), AMOON = nrm([0.2, 0.17, -0.96]);   /* månen i filmen, og lavt bak stumpen i kampens bilde */
  const pil = (deg, r, y) => [PCX + r * cos(deg * RAD), y, PCZ + r * sin(deg * RAD)];
  const shaftR = y => 13.4 + 16.6 * c01((-2.7 - y) / 517);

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
  /* En voksende funksjon gjennom nøklene [t, v, (fart)] (Fritsch–Carlson): farten går gjennom hver nøkkel og snur aldri */
  const mono = keys => { const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
    for (let i = 0; i < n; i++) m.push(keys[i][2] != null ? keys[i][2] : i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return t => { if (t <= keys[0][0]) return keys[0][1] + m[0] * (t - keys[0][0]); if (t >= keys[n - 1][0]) return keys[n - 1][1] + m[n - 1] * (t - keys[n - 1][0]);
      let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };

  /* ---------- PA: banen fra hvilen til toppen av himmelen. Halen ligger på gulvet langs høyre side, kroppen går to ganger rundt foten av søylen (andre runde oppå den
     første), nakken forlater kveilen foran til venstre, og hodet ligger på gulvet og peker mot oss. Videre («ut»): rundt utsiden av sin egen kveil og opp rundt
     søylen, av toppen, i en voksende skrue inn i skyene, og så en skrue som snevres inn til en loddrett strek. M: buelengden ved navngitte punkter. ---------- */
  const WA = [], MA = {}; const wa = (p, name) => { WA.push(p); if (name) MA[name] = WA.length - 1; };
  [[6.0, 0.6, 13.0], [7.5, 0.75, 10.4], [9.3, 0.95, 7.4], [10.2, 1.15, 3.6], [9.3, RB, -0.2], [7.3, RB, -3.0], [5.8, RB, -5.6]].forEach((p, i) => wa(p, i ? null : 'tip'));
  for (let a = 5; a >= -565; a -= 15) { const u = 5 - a, r = mix(4.7, RC, sm5(u / 220)), y = a > -265 ? RB : a > -350 ? mix(RB, RB + PITCH, sm5((-265 - a) / 85)) : RB + PITCH; wa(pil(a, r, y)); }
  { const L0 = pil(-577, RC, RB + PITCH), dv = [0.6, 0, 0.8]; wa(L0, 'leave'); wa([L0[0] + dv[0] * 2.4, RB + PITCH - 0.12, L0[2] + dv[2] * 2.4]); wa([L0[0] + dv[0] * 4.8, RB + PITCH - 0.42, L0[2] + dv[2] * 4.8]); wa([L0[0] + dv[0] * 7.0, 3.62, L0[2] + dv[2] * 7.0], 'rest'); }
  [[3.9, 7.4, 2.4], [7.6, 11.0, 4.4], [11.4, 12.6, 1.2], [12.4, 13.6, -5.2], [9.8, 14.8, -11.6], [4.4, 16.2, -15.2], [-2.2, 17.6, -14.8], [-5.8, 19.0, -10.2], [-4.7, 20.6, -5.0], [0.2, 22.2, -3.0], [4.8, 24.0, -5.4], [5.9, 25.8, -9.6],
    [2.8, 27.6, -13.4], [-2.0, 29.4, -12.9], [-4.4, 31.2, -8.8], [-2.2, 33.2, -4.4], [2.6, 35.6, -4.0]].forEach(p => wa(p)); MA.top = WA.length - 3;
  { let th = Math.atan2(-4.0 - PCZ, 2.6 - PCX) / RAD; for (let k = 1; k <= 22; k++) { const a = th - 40 * k, r = 5.0 + 39 * sm5(k / 13) * (1 - sm5((k - 15) / 7)) + 0.2, y = 35.6 + 250 * Math.pow(k / 22, 1.25); wa(pil(a, r, y), k === 6 ? 'cl' : k === 14 ? 'ring' : k === 22 ? 'hole' : null); } }
  [[PCX + 2.2, 420, PCZ - 1.2], [PCX + 0.6, 700, PCZ], [PCX - 5, 1100, PCZ + 1], [PCX + 1.5, 1380, PCZ], [PCX, 1450, PCZ]].forEach(p => wa(p)); wa([PCX, 1472, PCZ], 'apex');
  [[3, 1504, 0.6], [10, 1513, 1.4], [19, 1515, 2.4], [26, 1510, 3.3], [29, 1501, 4.1], [27, 1492, 4.9], [21, 1486, 5.6], [13, 1483, 6.2], [8, 1477, 6.6]].forEach(q => wa([PCX + q[0], q[1], PCZ + q[2]])); wa([PCX + 5, 1468, PCZ + 6.8], 'hang'); [[4, 1450, 6.6], [2, 1410, 5], [0.5, 1340, 2]].forEach(q => wa([PCX + q[0], q[1], PCZ + q[2]]));   /* høyt oppe: en slynge foran månen (opp, over toppen, ned og inn under seg selv), og så stupet. Jazz 8.12: bevegelsen i lufta var unaturlig */
  const PA = mkPath(WA), M = {}; for (const k in MA) M[k] = PA.sk[MA[k]];
  /* farten: hviler til det andre tunge taket, glir tungt i gang, og er lynrask derfra. Halespissen slipper toppen av søylen på A1. */
  const SHK = [[Q.A1, M.top + LCH + 2], [Q.A2, M.ring - 20], [Q.A3, M.hole + 30], [Q.A3 + 2.4, M.apex - 300], [Q.TOP, M.hang - 80, 16], [Q.LIFT - 0.5, M.hang + 2, 8], [Q.LIFT - 0.34, M.hang + 60, 420], [Q.LIFT, M.hang + 200], [Q.LEN + 2, M.hang + 205, 0]], SH0 = mono([[0, M.rest, 0], [Q.B[1], M.rest, 0], [Q.B[2], M.rest + 6.5], [Q.HERO, M.rest + 30]].concat(SHK));   /* farten slik den var til og med runde 9 */
  /* GL (runde 10): kroppen glir i gang 0,45 s senere, så det langsomme hodeløftet er ferdig før han drar. Fra HERO er farten nøyaktig som før (samme fart i nøkkelen), så skruen og blinkene er uendret */
  const D1 = 23.5 / (Q.HERO - Q.B[2]), D2 = (M.top + LCH + 2 - M.rest - 30) / (Q.A1 - Q.HERO), MH = 2 * D1 * D2 / (D1 + D2);   /* farten i HERO slik mono regnet den før */
  const GL = Q.B[1] + 0.45, SH = mono([[0, M.rest, 0], [GL, M.rest, 0], [Q.B[2] + 0.2, M.rest + 6.5], [Q.HERO, M.rest + 30, MH]].concat(SHK));   /* høyt oppe glir han sakte videre langs kroken (aldri helt stille), og stuper et halvt sekund før nedslaget */
  const speed = t => (SH(t + 0.02) - SH(t - 0.02)) / 0.04, headAt = t => PA.at(SH(t));

  /* ---------- PB: kveilen rundt stumpen etter nedslaget. Halen på gulvet foran til høyre, to runder rundt stumpen, og nakken reiser seg i en S over toppen. ---------- */
  const WB = [], MB = {}; const wb = (p, name) => { WB.push(p); if (name) MB[name] = WB.length - 1; };
  [[10.6, 0.6, 5.2], [11.2, 0.8, 2.0], [10.0, 1.05, -1.4], [7.8, RB, -3.8], [5.9, RB, -5.8]].forEach(p => wb(p));
  for (let a = 5; a >= -450; a -= 15) { const u = 5 - a, r = mix(4.7, RC, sm5(u / 220)), y = a > -265 ? RB : a > -350 ? mix(RB, RB + PITCH, sm5((-265 - a) / 85)) : RB + PITCH; wb(pil(a, r, y)); }
  [[PCX - 4.6, 6.6, PCZ - 4.8], [PCX - 7.4, 10.0, PCZ - 1.2], [PCX - 6.4, 13.4, PCZ + 2.6], [PCX - 3.0, 15.6, PCZ + 5.2]].forEach(p => wb(p)); wb([PCX + 0.8, 15.2, PCZ + 6.2], 'rest'); wb([PCX + 3.6, 13.6, PCZ + 7.6]); wb([PCX + 5.8, 11.6, PCZ + 8.4]);   /* hodet står over stumpen, ikke framme hos oss (Jazz 8.12) */
  const PB = mkPath(WB), MBs = {}; for (const k in MB) MBs[k] = PB.sk[MB[k]];

  /* ---------- Slangen: leddene legges på midtlinja bak hodet, og hvert ben dreies dit neste ledd ligger. Ryggen bæres fra ledd til ledd (ingen vridning), og dras mot
     «opp» (o.upAt eller o.hint) der det gir mening. ---------- */
  const CHAIN0 = ['Head', 'Neck2', 'Neck1', 'Spine2', 'Spine1', 'Waist', 'Hips'].concat(Array.from({ length: 15 }, (_, i) => 'Tail' + (i + 1)));
  const bkey = (B, n) => B[n] ? n : Object.keys(B).find(k => k.replace(/_\d+$/, '') === n);   /* Switch-modellene har løpenummer bak navnet (Head_053) */
  const mkSnake = (T, f, CH, scl) => { const rg = X.rig(f), B = rg.B, S0 = scl || 1, CHAIN = (CH || CHAIN0).map(n => bkey(B, n)), P0 = CHAIN.map(n => B[n].p.clone()), NJ = CHAIN.length;
    P0.push(P0[NJ - 1].clone().add(P0[NJ - 1].clone().sub(P0[NJ - 2])));   /* en tenkt halespiss */
    const sig = [0]; for (let k = 0; k < NJ; k++) sig.push(sig[k] + P0[k].distanceTo(P0[k + 1]) * S0);
    const J = Array.from({ length: NJ + 1 }, () => [0, 0, 0]), UP = Array.from({ length: NJ + 1 }, () => [0, 1, 0]), D = Array.from({ length: NJ }, () => new T.Quaternion());
    const m4 = new T.Matrix4(), q0 = new T.Quaternion(), vs = new T.Vector3(), vu = new T.Vector3(), vt = new T.Vector3();
    const basis = (t, u, q) => { const uu = nrm(perp(u, t)), s = cross(uu, t); m4.makeBasis(vs.set(s[0], s[1], s[2]), vu.set(uu[0], uu[1], uu[2]), vt.set(t[0], t[1], t[2])); return q.setFromRotationMatrix(m4); };
    const v3 = v => [v.x, v.y, v.z], U0 = [0, 1, 0];
    /* hvilestillingens ramme per ben (hvor benet peker: mot hodet foran midjen, mot halen bak), snudd én gang */
    const tgt = k => k === 0 ? null : k <= 5 ? k - 1 : k + 1, R0 = CHAIN.map((_, k) => { const a = k === 5 ? v3(P0[3].clone().sub(P0[7])) : k === 0 ? v3(P0[0].clone().sub(P0[1])) : v3(P0[tgt(k)].clone().sub(P0[k])); return basis(nrm(a), U0, new T.Quaternion()).invert(); });
    const par = k => k === 5 ? -1 : k < 5 ? k + 1 : k === 6 ? 5 : k - 1;
    const S = { rg, f, sig, CH: CHAIN, L0: sig[NJ] / S0, L: sig[NJ], J, UP, head: [0, 0, 1], hup: [0, 1, 0],
      /* cl(σ) → plassen på midtlinja σ bak hodeleddet; o = { hint, upAt(p, k), upW, look: dit hodet ser (ellers langs banen), lookW, roll(σ) } */
      pose(cl, o) { o = o || {}; const hint = o.hint || U0;
        J[0] = cl(0); let s = 0; for (let k = 1; k <= NJ; k++) { const d = sig[k] - sig[k - 1]; s += d; for (let it = 0; it < 3; it++) s += d - len(sub(cl(s), J[k - 1])); J[k] = cl(s); }
        const TG = []; for (let k = 0; k <= NJ; k++) { const d = k === 0 ? sub(J[0], J[1]) : sub(J[k - 1], J[k]), l = len(d); TG.push(l > 1e-4 ? mul(d, 1 / l) : TG[k - 1] || [0, 0, 1]); }
        let pu = null;
        for (let k = 0; k <= NJ; k++) { const t = TG[k], h = o.upAt ? o.upAt(J[k], k) : hint, r = perp(h, t), v = len(r), tr = pu ? nrm(perp(pu, t)) : v > 1e-3 ? mul(r, 1 / v) : nrm(perp([0, 0, 1], t));
          const w = pu ? (o.upW == null ? 0.45 : o.upW) * sm5((v - 0.2) / 0.4) : 1; UP[k] = pu ? nrm(mix3(tr, v > 1e-3 ? mul(r, 1 / v) : tr, w)) : tr; pu = UP[k]; }
        if (o.roll) for (let k = 0; k <= NJ; k++) { const an = o.roll(sig[min(k, NJ)]); if (!an) continue; const t = TG[k], u = UP[k], c = cross(t, u), ca = cos(an), sa = sin(an); UP[k] = nrm([u[0] * ca + c[0] * sa, u[1] * ca + c[1] * sa, u[2] * ca + c[2] * sa]); }
        const fw = nrm(sub(J[0], J[1])); let hd = fw; if (o.look) hd = nrm(mix3(fw, nrm(sub(o.look, J[0])), o.lookW == null ? 1 : o.lookW)); S.head = hd; S.hup = nrm(perp(o.hup || UP[0], hd));
        for (let k = 0; k < NJ; k++) { const a = k === 0 ? hd : k === 5 ? nrm(sub(J[3], J[7])) : nrm(sub(J[tgt(k)], J[k])); basis(a, k === 0 ? S.hup : UP[k], D[k]).multiply(R0[k]); }
        rg.reset(); for (let k = 0; k < NJ; k++) { const p = par(k), b = B[CHAIN[k]]; b.d = p < 0 ? D[k].clone() : q0.copy(D[p]).invert().multiply(D[k]).clone(); }
        f.root.position.set(J[5][0] - S0 * P0[5].x, J[5][1] - S0 * P0[5].y, J[5][2] - S0 * P0[5].z); f.root.rotation.set(0, 0, 0); if (S.smooth) S.smooth.update(cl, o); return S; } };
    return S; };

  /* ---------- GLATT KROPP (runde 14, Fable 11.12; gjennomgangen 10.12, punkt 1: «kroppen i lufta er en kjede av stive klosser», og Jazz 8.12: «i lufta så er bevegelsene veldig unaturlig og rar»).
     Modellen har 20 stive ledd på 7–11 m, så hver sving ble en mangekant (37–56° knekk rundt søylen, 18–27° foran månen). Nå bøyes kroppen i punktene, som en slange (research:
     fromsoft_bevegelse.md «Hoder, halser, haler og slanger»): NS frie ben ligger tett (under én enhet) langs den SAMME midtlinja som før (cl), i riktig buelengde, og hvert punkt i
     kroppen henger på de to nærmeste. Hodet, kjeven og armene er på sine gamle ben. Figurens stil (piksler, tre toner, kontur) er urørt: bare vektene og skjelettet i denne figurens
     egen kopi av modellen er byttet, ikke noe i motoren. Nøkkelen 'klosser' i G3D.alt[384] gir de stive leddene tilbake. ---------- */
  const BODYB = /^(Neck[12]|Spine[12]|Waist|Hips|Tail\d+)$/;
  /* MEGA (runde 15): den glatte kroppen fra runde 14 målte plassen langs kroppen med uOm, som peker en annen vei i Mega-modellen, så halsen og armene havnet på ben midt på halen, og resten sto som
     en stiv stang. Bindstillingen er rett langs +y, men Waist_04 har identitetsmatrise som IBM (bindpunkt 0,0,0, og ingen hjørner er vektet til den). Leses IBM-ene som plasser langs kroppen, får
     midtlinja en hårnål Spine1 → origo → Hips, og ringene på hver side av den sto motsatt vei, så røret vrengte seg (flatene fikk kantlysets himmelfarge: Jazz 15.12: «Mega rayqauza sin var rar»).
     nyBinding legger hele modellen i hvilestillingen sin og binder alle benene der, uten å lese IBM-en til Waist som en plass: da gjelder mkSmooth som for vanlig Rayquaza. */
  const nyBinding = (T, f, meshes, sk0, Mom) => { f.root.updateMatrixWorld(true); const Ri = f.root.matrixWorld.clone().invert(), Mr = sk0.bones.map(b => Ri.clone().multiply(b.matrixWorld)), BM = meshes[0].bindMatrix, Mi = Mom.clone().invert(), A = Mr.map((m, i) => Mi.clone().multiply(m).multiply(sk0.boneInverses[i]).multiply(BM)), ny = new Map(), v = new T.Vector3(), w3 = new T.Vector3(), o = new T.Vector3();
    for (const q of meshes) { const g0 = q.geometry; if (!ny.has(g0)) { const g = g0.clone(), P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
        for (let i = 0; i < P.count; i++) { for (const [X0, rot] of [[P, 0], [N, 1]]) { v.fromBufferAttribute(X0, i); o.set(0, 0, 0); let ws = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w <= 0) continue; ws += w; const m = A[SI.getComponent(i, k)]; w3.copy(v); if (rot) { const e = m.elements; w3.set(e[0] * v.x + e[4] * v.y + e[8] * v.z, e[1] * v.x + e[5] * v.y + e[9] * v.z, e[2] * v.x + e[6] * v.y + e[10] * v.z); } else w3.applyMatrix4(m); o.addScaledVector(w3, w); } if (ws > 0) { if (rot) o.normalize(); else o.multiplyScalar(1 / ws); X0.setXYZ(i, o.x, o.y, o.z); } } }
        ny.set(g0, g); } q.geometry = ny.get(g0); }
    return Mr.map(m => m.clone().invert().multiply(Mom)); };
  const delOpp = (T, g, sOf, maks) => { const at = g.attributes, names = Object.keys(at), n0 = at.position.count, A = {}; for (const n of names) { const a = at[n], w = []; for (let i = 0; i < n0; i++) for (let k = 0; k < a.itemSize; k++) w.push(a.getComponent(i, k)); A[n] = w; }
    let idx = g.index ? Array.from(g.index.array) : Array.from({ length: n0 }, (_, i) => i), s = []; for (let i = 0; i < n0; i++) s.push(sOf(i)); let n = n0; const mid = new Map();
    const half = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; if (mid.has(key)) return mid.get(key); for (const nm of names) { const z = at[nm].itemSize, w = A[nm]; if (/skin/i.test(nm)) { const r = s[a] == null ? b : a; for (let k = 0; k < z; k++) w.push(w[r * z + k]); } else for (let k = 0; k < z; k++) w.push((w[a * z + k] + w[b * z + k]) / 2); } s.push(s[a] == null || s[b] == null ? null : (s[a] + s[b]) / 2); mid.set(key, n); return n++; };
    for (let it = 0; it < 5; it++) { const out = []; let cut = 0; mid.clear(); for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]], e = [0, 1, 2].map(k => { const a = s[t[k]], b = s[t[(k + 1) % 3]]; return a != null && b != null && abs(a - b) > maks; }), c = e.filter(Boolean).length; if (!c) { out.push(...t); continue; } cut++;
        const m = e.map((v, k) => v ? half(t[k], t[(k + 1) % 3]) : -1);
        if (c === 3) out.push(t[0], m[0], m[2], m[0], t[1], m[1], m[2], m[1], t[2], m[0], m[1], m[2]);
        else if (c === 1) { const k = e.indexOf(true); out.push(t[k], m[k], t[(k + 2) % 3], m[k], t[(k + 1) % 3], t[(k + 2) % 3]); }
        else { const k = e.indexOf(false), a = t[k], b = t[(k + 1) % 3], q = t[(k + 2) % 3], m1 = m[(k + 1) % 3], m2 = m[(k + 2) % 3]; out.push(a, b, m1, a, m1, m2, m2, m1, q); } } idx = out; if (!cut) break; }
    const G = new T.BufferGeometry(); for (const nm of names) { const a = at[nm], C = a.isInterleavedBufferAttribute ? Float32Array : a.array.constructor; G.setAttribute(nm, new T.BufferAttribute(/skinIndex/.test(nm) ? new Uint16Array(A[nm]) : /position|normal|uv|skinWeight|color|tangent/.test(nm) ? new Float32Array(A[nm]) : new C(A[nm]), a.itemSize)); }
    G.setIndex(idx); G.boundingSphere = g.boundingSphere; G.userData.sl = s; return G; };   /* sl: plassen langs kroppen (verden), null = ikke bare kropp */
  const mkSmooth = (T, f, sn, scl, bent) => { const rg = sn.rg, B = rg.B, meshes = []; f.root.traverse(q => { if (q.isSkinnedMesh) meshes.push(q); }); if (!meshes.length) return null;
    const sk0 = meshes[0].skeleton, nb0 = sk0.bones.length, isB = sk0.bones.map(b => BODYB.test(b.name.replace(/_\d+$/, ''))), um = meshes[0].material.uniforms; if (!um.uOm || meshes.some(q => q.skeleton !== sk0)) return null;
    const Mom = new T.Matrix4().setFromMatrix3(um.uOm.value); Mom.setPosition(um.uOo ? um.uOo.value : new T.Vector3());   /* flaten → figurens eget rom i hvile (z langs kroppen, y ut av ryggen) */
    const zh = B[bkey(B, 'Head')].p.z, v = new T.Vector3(), geos = []; let zmin = zh, BI = sk0.boneInverses;
    if (bent) { BI = nyBinding(T, f, meshes, sk0, Mom); const ny = new Map(), m3 = Mom.clone(); for (const q of meshes) { const g = q.geometry; if (!ny.has(g)) { const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; ny.set(g, delOpp(T, g, i => { let wb = 0, wa = 0; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); wa += w; if (isB[SI.getComponent(i, k)]) wb += w; } return wa > 0 && wb > 0.999 * wa ? (zh - v.fromBufferAttribute(P, i).applyMatrix4(m3).z) * scl : null; }, 1.5)); } q.geometry = ny.get(g); } }
    for (const q of meshes) if (geos.indexOf(q.geometry) < 0) geos.push(q.geometry);
    for (const g of geos) { const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; for (let i = 0; i < P.count; i++) { let wb = 0; for (let k = 0; k < 4; k++) if (isB[SI.getComponent(i, k)]) wb += SW.getComponent(i, k); if (wb > 0.01) zmin = min(zmin, v.fromBufferAttribute(P, i).applyMatrix4(Mom).z); } }
    const Lt = (zh - zmin) * scl, NS = Math.ceil(Lt / 0.9) + 1, ds = Lt / (NS - 1), grp = new T.Group(), NB = [], INV = [];
    for (let i = 0; i < NS; i++) { const b = new T.Bone(); b.name = 'Glatt' + i; b.scale.setScalar(scl); grp.add(b); NB.push(b); INV.push(new T.Matrix4().makeTranslation(0, 0, -(zh - i * ds / scl)).multiply(Mom)); }
    for (const g of geos) { const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
      for (let i = 0; i < P.count; i++) { let wb = 0; const keep = []; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k), b = SI.getComponent(i, k); if (w <= 0) continue; if (isB[b]) wb += w; else keep.push([b, w]); } if (wb <= 1e-4) continue;
        const s = max(0, (zh - v.fromBufferAttribute(P, i).applyMatrix4(Mom).z) * scl) / ds, a = min(NS - 2, floor(s)), u = min(1, s - a); keep.push([nb0 + a, wb * (1 - u)], [nb0 + a + 1, wb * u]); keep.sort((x, y) => y[1] - x[1]); keep.length = min(4, keep.length);
        const sum = keep.reduce((n, e) => n + e[1], 0) || 1; for (let k = 0; k < 4; k++) { SI.setComponent(i, k, keep[k] ? keep[k][0] : 0); SW.setComponent(i, k, keep[k] ? keep[k][1] / sum : 0); } }
      SI.needsUpdate = true; SW.needsUpdate = true; }
    const sk = new T.Skeleton(sk0.bones.concat(NB), BI.concat(INV)); for (const q of meshes) q.bind(sk, bent ? new T.Matrix4() : q.bindMatrix); f.root.parent && f.root.parent.add(grp);
    const MS = NS * 2 + 6, PT = [], LA = new Float32Array(MS), CP = Array.from({ length: NS }, () => [0, 0, 0]), TG = Array.from({ length: NS }, () => [0, 0, 1]), UP = Array.from({ length: NS }, () => [0, 1, 0]), m4 = new T.Matrix4(), vs = new T.Vector3(), vu = new T.Vector3(), vt = new T.Vector3(), U0 = [0, 1, 0];
    /* armene sitter på det gamle (stive) ryggbenet: flytt skuldrene dit den glatte kroppen er, ellers flyter eller synker de i trange svinger */
    const ARMS = ['LArm', 'RArm'].map(n => bkey(B, n)).filter(Boolean).map(n => ({ b: B[n].b, p: B[n].p.clone(), s: (zh - B[n].p.z) * scl }));
    const frame = sg => { const x = max(0, min(NS - 1.001, sg / ds)), a = floor(x), u = x - a; return { p: mix3(CP[a], CP[a + 1], u), t: nrm(mix3(TG[a], TG[a + 1], u)), u: nrm(mix3(UP[a], UP[a + 1], u)) }; };
    const SM = { NS, ds, L: Lt, grp, CP, TG, UP, frame,
      /* cl(σ): midtlinja σ bak hodeleddet (den samme funksjonen som pose får); o som i pose (hint, upAt, upW, roll) */
      update(cl, o) { o = o || {}; const hint = o.hint || U0, dm = Lt * 1.04 / (MS - 1); let acc = 0; for (let j = 0; j < MS; j++) { const p = cl(j * dm); if (j) acc += len(sub(p, PT[j - 1])); PT[j] = p; LA[j] = acc; }
        let j = 0; for (let i = 0; i < NS; i++) { const sg = i * ds; while (j < MS - 2 && LA[j + 1] < sg) j++; CP[i] = i ? cl((j + c01((sg - LA[j]) / max(1e-6, LA[j + 1] - LA[j]))) * dm) : PT[0]; }   /* i riktig buelengde, så kroppen aldri strekkes når midtlinja bølger */
        for (let i = 0; i < NS; i++) TG[i] = nrm(sub(CP[max(0, i - 1)], CP[min(NS - 1, i + 1)]));
        const wst = 1 - Math.pow(1 - (o.upW == null ? 0.45 : o.upW), ds / 3.25); let pu = null;
        for (let i = 0; i < NS; i++) { const t = TG[i], h = o.upAt ? o.upAt(CP[i], i) : hint, r = perp(h, t), l = len(r), tr = pu ? nrm(perp(pu, t)) : l > 1e-3 ? mul(r, 1 / l) : nrm(perp([0, 0, 1], t)); UP[i] = pu ? nrm(mix3(tr, l > 1e-3 ? mul(r, 1 / l) : tr, wst * sm5((l - 0.2) / 0.4))) : tr; pu = UP[i]; }
        if (o.roll) for (let i = 0; i < NS; i++) { const an = o.roll(i * ds); if (!an) continue; const t = TG[i], u = UP[i], c = cross(t, u), ca = cos(an), sa = sin(an); UP[i] = nrm([u[0] * ca + c[0] * sa, u[1] * ca + c[1] * sa, u[2] * ca + c[2] * sa]); }
        for (let i = 0; i < NS; i++) { const t = TG[i], u = UP[i], s = cross(u, t), b = NB[i]; m4.makeBasis(vs.set(s[0], s[1], s[2]), vu.set(u[0], u[1], u[2]), vt.set(t[0], t[1], t[2])); b.quaternion.setFromRotationMatrix(m4); b.position.set(CP[i][0], CP[i][1], CP[i][2]); }
        grp.updateMatrixWorld(true); SM.live = 1; } };
    rg.post = () => { if (!SM.live || !ARMS.length) return; f.root.updateMatrixWorld(true); for (const a of ARMS) { const fr = frame(a.s), sd = cross(fr.u, fr.t), x = a.p.x * scl, y = a.p.y * scl; v.set(fr.p[0] + sd[0] * x + fr.u[0] * y, fr.p[1] + sd[1] * x + fr.u[1] * y, fr.p[2] + sd[2] * x + fr.u[2] * y); a.b.parent.worldToLocal(v); a.b.position.copy(v); } };
    return SM; };

  /* ---------- FINNENE (runde 14; gjennomgangen: «finnene står som muttere på en streng» og «finnene lever ikke: de kan legge seg i fart og reise seg i brems og brøl»).
     Modellen har tre kors av fire stive plater på halen og en ryggfinne i nakken, rett ut fra kroppen: i silhuett ble de klosser. Nå er hver plate hengslet i roten og legges
     bakover med vinkelen phi (0 = rett ut som modellen, 1,1 = flatt langs kroppen): flate i fart, halvt ute i ro, og reist i bremsen, ladningen og brølet. fl: et lite flimmer
     per kors (ute av takt). Bare punktenes plass i denne figurens kopi av modellen flyttes. ---------- */
  const mkFins = (T, f) => { let q0 = null; f.root.traverse(q => { if (!q0 && q.isSkinnedMesh && q.userData.mn === 'BodyC1') q0 = q; }); if (!q0 || !q0.material.uniforms.uOm) return null;
    const g = q0.geometry, P = g.attributes.position, n = P.count, M = new T.Matrix4().setFromMatrix3(q0.material.uniforms.uOm.value), Mi = M.clone().invert(), R = new Float32Array(n * 3), v = new T.Vector3(), R0 = 0.46;
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); R.set([v.x, v.y, v.z], i * 3); }
    return { set(phi, t, fl) { for (let i = 0; i < n; i++) { const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2], r = Math.hypot(x, y), dr = r - R0; if (dr <= 0.01) continue;
          const a = phi + (fl || 0) * sin(TAU * 0.31 * t + Math.round(z / 5.1) * 1.9), k = (R0 + dr * cos(a)) / r; v.set(x * k, y * k, z - dr * sin(a)).applyMatrix4(Mi); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; } }; };

  /* ---------- Himmelen (3D, mykt): natt og uvær. Et skydekke over oss og et under (uværet rundt tårnet), lyn inne i skyene (uLd: retning og styrke), hullet han slår
     i dekket (uHole: retning og vinkelradius) med stjerner og måne bak, årene av grønt lys som brer seg i skyene fra hullet (uVn: front, styrke, bredde), og uClr:
     skyene tynnes ut til de er borte. uStrat = 1: over alt vær (bare stjerner, måne og uværet langt under). Ingen flate er lys lenger enn et glimt. ---------- */
  const SKYF = `varying vec3 vW; uniform vec4 uLd[4]; uniform vec4 uHole, uVn; uniform vec3 uMoon, uVnC; uniform float uClr, uExp, uStrat, uStar, uOz;
${CO}
float cden(vec2 w){ return fbm(w + .7 * vec2(vn(w * .6 + 3.), vn(w * .6 + 11.))) * .72 + fbm(w * 2.9 + 7.) * .28; }
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y;
  vec3 nt = mix(vec3(.04, .058, .115), vec3(.014, .022, .056), smoothstep(-.1, .75, h));
  { vec3 q = d * 90., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); nt += vec3(.8, .86, 1.) * step(.97, r) * smoothstep(.3, .04, length(f)) * uStar * (.35 + .65 * hs(r * 91.)); }
  float md = max(dot(d, uMoon), 0.); nt += vec3(.86, .9, 1.) * (smoothstep(.9988, .9993, md) * .8 + pow(md, 160.) * .25 + pow(md, 22.) * .13 + pow(md, 5.) * .05);
  nt += vec3(.03, .2, .13) * uStrat * uOz * exp(-pow((h - .03) / .025, 2.)) * (.6 + .4 * vn(vec2(atan(d.z, d.x) * 9., uTime * .15)));   /* ozonlaget skimrer i randen */
  vec2 q = d.xz / (abs(h) + .16), w = q * .42 + vec2(uTime * .011, uTime * .006) + (h < 0. ? 31. : 0.);
  float den = cden(w), thr = mix(.2, 1.02, uClr), hz = 1. - smoothstep(0., .5, abs(h));
  float cov = smoothstep(thr, thr + .2, den + .28 * hz) * mix(1., step(h, 0.) * smoothstep(0., -.06, h), uStrat);
  vec3 cl = mix(vec3(.04, .05, .078), vec3(.2, .235, .32), smoothstep(.34, .84, den)) * (h < 0. ? .6 : 1.);
  cl += vec3(.09, .11, .16) * exp(-abs(h) * 4.) * (.6 + .4 * vn(vec2(atan(d.z, d.x) * 5., uTime * .4)));   /* et skjær i horisonten: uværet langt unna */
  { vec2 cw = w * 1.6, cq = floor(cw); float fk = step(.992, h21(cq + floor(uTime * 7.) * 13.7)) * step(abs(h), .32) * smoothstep(.5, .06, length(fract(cw) - .5)); cl += vec3(.3, .36, .55) * fk * (1. - smoothstep(.3, .8, den)); }   /* fjerne blink i skyene. Runde 10: mykt mot kanten av ruta (før lyste hele ruta, og nær horisonten ble den en stor blå kile med harde kanter i ett bilde) */
  for (int i = 0; i < 4; i++) { vec4 L = uLd[i]; if (L.w <= 0.) continue; float g = pow(max(dot(d, normalize(L.xyz)), 0.), 9.); float gs = fbm(w * 2.3 + L.x * 7.); cl += vec3(.6, .7, 1.) * L.w * (g * g * smoothstep(.25, .75, gs) * (.5 + 1.1 * smoothstep(.85, .3, den)) + .2 * g * (.4 + gs) + .03); }
  cl += vec3(.1, .118, .16) * uClr * smoothstep(.35, .9, den) * (.6 + .8 * pow(md, 3.));   /* månen lyser det som er igjen av skyene */
  vec3 hz3 = normalize(uHole.xyz), hbx = normalize(cross(hz3, vec3(.3, .2, 1.))), hby = cross(hz3, hbx); vec2 hq = vec2(dot(d, hbx), dot(d, hby));
  float ha = acos(clamp(dot(d, hz3), -1., 1.)), he = ha + (fbm(hq * 5. + 3.) - .5) * (1.5 * uHole.w + .06) + (fbm(hq * 15. + 9.) - .5) * .5 * uHole.w;
  float open = (1. - smoothstep(uHole.w - .03, uHole.w + .05, he)) * step(.001, uHole.w);
  cl += vec3(.26, .3, .42) * smoothstep(uHole.w + .13, uHole.w, he) * step(.001, uHole.w) * (.25 + .75 * den) * (.4 + .6 * smoothstep(-.3, .6, dot(normalize(d.xz + 1e-4), normalize(uMoon.xz))));   /* månen lyser kanten av hullet */
  if (uVn.y > 0.) { float v1 = 1. - smoothstep(0., uVn.z, abs(fbm(w * 1.7 + 21.) - .5)), v2 = 1. - smoothstep(0., uVn.z * .7, abs(fbm(w * 4.1 + 5.) - .5));
    float vk = step(ha, uVn.x) * (.3 + .7 * smoothstep(uVn.x - .8, uVn.x, ha)); cl += uVnC * max(v1, .55 * v2) * vk * uVn.y; cl += uVnC * .12 * vk * uVn.y * smoothstep(uVn.x - .25, uVn.x, ha); }
  cov *= 1. - open;
  vec3 c = mix(nt, cl, cov) * uExp;
  gl_FragColor = vec4(c, 1.); }`;

  /* ---------- Steinen (3D, mykt): heller i ringer på gulvet (uKind 0), skift i veggen, tromler i søylene (2) og den store søylen med et hugget spor i skrue (3).
     Lyset: nattas (uKeyC/uShC), lynet (uLa: retning og styrke, uLaC), et lys til (uLb: det grønne), lykta (uFlP: et punktlys) og tegnet i gulvet (uGly).
     Vått utenfor det stille rommet (uDm: midten og radien), tørt inni. uHot: grønne glør i sprekkene rundt nedslaget. ---------- */
  const STF = `varying vec3 vW, vN, vO; uniform vec3 uA, uB, uFlP, uFlC, uLaC, uLbC, uHotC; uniform vec4 uLa, uLb, uDm, uHot; uniform float uKind, uWet, uGly, uFlK;
${CO}
void main(){ vec3 N = normalize(vN); float ang = atan(vW.z, vW.x), rr = length(vW.xz), jt = 1., id = .5, grv = 0.; bool floorK = N.y > .7 && uKind < 1.5;
  if (uKind > 2.5) { float aa = atan(vO.z, vO.x) / 6.2832; vec2 c = vec2(aa * 14., vO.y / 2.3); c.x += mod(floor(c.y), 2.) * .5; vec2 f = fract(c); jt = min(min(f.y, 1. - f.y) * 2.3, min(f.x, 1. - f.x) * 1.15); id = h21(floor(c));
    float sp = fract(aa - vO.y / 8.4); grv = smoothstep(0., .035, sp) * smoothstep(.2, .15, sp); }
  else if (uKind > 1.5) { vec2 c = vec2(atan(vO.z, vO.x) / 6.2832 * 7., vO.y / .62); vec2 f = fract(c); jt = min(f.y, 1. - f.y) * .62; id = h21(vec2(floor(c.y), 3.)); jt = min(jt, .1 + abs(fract(c.x) - .5) * .25); }
  else if (floorK) { float cr = rr / 1.05, ring = floor(cr), n = max(5., floor(ring * 5.5 + 4.)), ca = (ang / 6.2832 + .5) * n + mod(ring, 2.) * .5; vec2 f = vec2(fract(ca), fract(cr));
    jt = min(min(f.x, 1. - f.x) * (6.2832 * rr / n), min(f.y, 1. - f.y) * 1.05); id = h21(vec2(floor(ca), ring)); }
  else { float cy = vW.y / .8, row = floor(cy), cx = ang * max(rr, 1.) / 1.9 + mod(row, 2.) * .5; vec2 f = vec2(fract(cx), fract(cy)); jt = min(min(f.x, 1. - f.x) * 1.9, min(f.y, 1. - f.y) * .8); id = h21(vec2(floor(cx), row)); }
  float j = smoothstep(.012, .07, jt), grain = fbm(vec2(ang * rr, vW.y) * 1.3 + vW.xz * 1.1), str = vn(vec2(ang * rr * 1.7, vW.y * .12 + 3.));
  vec3 base = mix(uA, uB, id * .55 + .45 * grain) * (.82 + .3 * grain); if (!floorK) base *= .72 + .4 * smoothstep(.25, .7, str); base *= mix(.45, 1., j); base *= 1. - .42 * grv;
  float moss = smoothstep(.62, .8, fbm(vW.xz * .23 + vW.y * .11 + 4.)) * (floorK ? .5 : .8); base = mix(base, vec3(.16, .24, .2) * (.7 + .5 * grain), moss * .5);
  float wet = uWet * smoothstep(uDm.w - 1.6, uDm.w + .4, length(vW - uDm.xyz)); base *= 1. - .34 * wet;
  float dl = max(dot(N, uKey), 0.); vec3 col = base * (uShC * (1.05 + .35 * N.y) + uKeyC * (dl + .22) + uLaC * uLa.w * pow(max(dot(N, uLa.xyz) * .6 + .4, 0.), 2.) + uLbC * uLb.w * pow(max(dot(N, uLb.xyz) * .6 + .4, 0.), 2.));
  vec3 V = normalize(cameraPosition - vW);
  if (wet > 0.) { float fr = pow(1. - max(dot(N, V), 0.), 5.), pud = floorK ? smoothstep(.42, .66, fbm(vW.xz * .9 + 9.)) : .08; col += (uFogC * .5 + uLaC * uLa.w * .5 + uLbC * uLb.w * .4) * fr * pud * wet; }
  vec3 dfl = uFlP - vW; float lf = max(dot(N, normalize(dfl)), 0.) * uFlK / (1. + dot(dfl, dfl) * .3); col += base * uFlC * lf * lf * 2.;
  /* tegnet i gulvet: to ringer og fire ovaler (som mønsteret på kroppen hans), innfelt i gull */
  if (floorK) { float g1 = smoothstep(.11, .04, abs(rr - 6.4)), g2 = smoothstep(.09, .03, abs(rr - 3.1)), a4 = mod(ang + .7854, 1.5708) - .7854; vec2 q = vec2(rr - 4.75, a4 * rr); float ov = smoothstep(.13, .04, abs(length(q / vec2(1.1, .52)) - 1.) * .52);
    float gl = max(max(g1, g2), ov); col = mix(col, vec3(.6, .45, .2) * (uShC * 1.2 + uKeyC * (dl + .2)), gl * .6); col += vec3(1., .74, .24) * gl * min(uGly, 1.15) * .62 * (.9 + .4 * vn(vW.xz * 3. + uTime * .6)); }
  if (uHot.w > 0.) { float dh = length(vW - uHot.xyz), ck = (1. - j) + smoothstep(.55, .75, fbm(vW.xz * 1.7 + vW.y)) * .5; col += uHotC * uHot.w * ck * exp(-dh * dh / 60.) * (.6 + .4 * vn(vW.xz * 2. + uTime)); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  /* ---------- Regnet (3D, mykt, lagt oppå): striper som faller på skrå i en boks rundt kameraet. Inne i det stille rommet (uDm) finnes det ikke: der dør dråpene.
     uBl: trykket fra nedslaget blåser regnet bort (en kule som vokser). Lynet lyser stripene (uRc). ---------- */
  const RNV = `attribute vec3 aP; attribute float aS; varying float vA; varying vec2 vQ; uniform float uTime; uniform vec3 uBox, uWnd; uniform vec4 uRn, uDm, uBl;
void main(){ float sp = uRn.x * (.8 + .4 * aS); vec3 dir = normalize(vec3(uWnd.x, -1., uWnd.z)), p = aP * uBox + dir * (uTime * sp);
  p = mod(p - cameraPosition + uBox * .5, uBox) - uBox * .5 + cameraPosition;
  vec3 c = p + dir * (position.y - .5) * uRn.y * (.7 + .6 * aS), sd = normalize(cross(dir, cameraPosition - c)), w = c + sd * position.x * uRn.z;
  float a = smoothstep(uDm.w - .2, uDm.w + 1.4, length(p - uDm.xyz)) * smoothstep(uBl.w, uBl.w + 3., length(p - uBl.xyz)), dc = length(cameraPosition - p);
  a *= smoothstep(.5, 2.4, dc) * (1. - smoothstep(uBox.x * .3, uBox.x * .5, dc));
  vA = a * uRn.w * (.55 + .45 * aS); vQ = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const RNF = `varying float vA; varying vec2 vQ; uniform vec3 uRc;
void main(){ float x = 1. - abs(vQ.x) * 2., y = 1. - abs(vQ.y - .5) * 2.; gl_FragColor = vec4(uRc * vA * x * (.35 + .65 * y), 0.); }`;
  const mkRain = (T, S, n) => { const g = new T.InstancedBufferGeometry(), P = new Float32Array(n * 3), A = new Float32Array(n);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { P.set([rnd(i, 11), rnd(i, 12), rnd(i, 13)], i * 3); A[i] = rnd(i, 14); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 1)); g.instanceCount = n;
    const u = { uBox: K.uv(new T.Vector3(34, 24, 34)), uWnd: K.uv(new T.Vector3(0.22, 0, 0.1)), uRn: K.uv(new T.Vector4(22, 1.25, 0.06, 1)), uDm: K.uv(new T.Vector4(PCX, 0, PCZ, DOMR)), uBl: K.uv(new T.Vector4(0, 0, 0, -9)), uRc: K.uv(new T.Vector3(0.3, 0.36, 0.5)) };
    const m = new T.Mesh(g, K.shader(RNV, RNF, u, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 8; S.scene.add(m); m.u = u; return m; };

  /* ---------- Hinna (3D, mykt, lagt oppå): der regnet dør mot det stille rommet, står en tynn dis. Sterkest der vi ser langs flaten, og når lynet lyser den. ---------- */
  const DMF = `varying vec3 vW, vN; uniform float uDa; uniform vec3 uDc;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW), N = normalize(vN); float fr = pow(1. - abs(dot(N, V)), 2.2), az = atan(vN.z, vN.x);
  float st = vn(vec2(az * 46., vN.y * 7. + uTime * 1.6)) * .6 + vn(vec2(az * 17. + 3., vN.y * 3. + uTime * .7)) * .4, sp = step(.93, h21(floor(vec2(az * 70., vN.y * 40. + uTime * 5.))));
  float a = (fr * (.35 + .65 * st) + sp * .25 * (.3 + .7 * fr)) * uDa * smoothstep(-.12, .12, vN.y); gl_FragColor = vec4(uDc * a, 0.); }`;

  /* ---------- Vandreren (piksler, som figuren): en kappe med hette, en stav og en lykt. Tre harde toner, og lykta lyser kappen i to trinn. Kappen slår i vinden (uWd). ---------- */
  const WNV = `varying vec3 vW, vN; uniform float uTime; uniform vec4 uWd;
void main(){ vec3 p = position; float hk = smoothstep(.56, .0, p.y) * uWd.w; p.x += uWd.x * hk * (.5 + .5 * sin(uTime * 9. + p.y * 21. + p.z * 13.)); p.z += uWd.z * hk * (.5 + .5 * sin(uTime * 7.3 + p.y * 17. + p.x * 11.));
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const WNF = `varying vec3 vW, vN; uniform vec3 uC, uLp, uLc; uniform float uId, uEm;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 lit = mix(uShC, uKeyC, tone3(dot(N, uKey), -.1, .45));
  vec3 dl = uLp - vW; float ll = max(dot(N, normalize(dl)), 0.) / (1. + dot(dl, dl) * 14.); lit += uLc * (step(.1, ll) * .45 + step(.34, ll) * .55);
  float rim = step(.56, (1. - max(dot(N, normalize(cameraPosition - vW)), 0.)) * (dot(N, uRim) * .5 + .5)); vec3 col = uC * lit; col = mix(col, uRimC * .7, rim * uRimK);
  col = mix(col, uC, uEm); gl_FragColor = vec4(col, uId / 255.); }`;
  const mkWanderer = (T, S) => { const G = new T.Group(), z4 = K.uv(new T.Vector4(0, 0, 0, 0)), u = { uWd: K.uv(new T.Vector4(0, 0, 0, 0)), uLp: K.uv(new T.Vector3()), uLc: K.uv(new T.Vector3(1.5, 0.95, 0.45)) };
    const mat = (c, id, em) => K.shader(WNV, WNF, { uC: K.uv(K.u3(c)), uId: K.uv(id), uEm: K.uv(em || 0), uWd: z4, uLp: u.uLp, uLc: u.uLc }, { side: T.DoubleSide }), add1 = (P, g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.layers.set(1); q.frustumCulled = false; P.add(q); return q; };
    const RED = mat('#d6482a', 200), BLK = mat('#24262e', 201), SKIN = mat('#e6b48c', 203), WHT = mat('#f0f0ec', 204), GRN = mat('#3c8c58', 205), piv = (x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); G.add(q); return q; };
    G.legs = [piv(-0.048, 0.27, 0), piv(0.048, 0.27, 0)]; G.legs.forEach(q => { add1(q, new T.BoxGeometry(0.075, 0.14, 0.09), BLK, 0, -0.07, 0); add1(q, new T.BoxGeometry(0.06, 0.13, 0.07), SKIN, 0, -0.2, 0); add1(q, new T.BoxGeometry(0.07, 0.04, 0.11), RED, 0, -0.25, 0.015); });
    { const q = add1(G, new T.CylinderGeometry(0.11, 0.088, 0.2, 8), RED, 0, 0.365, 0); q.scale.z = 0.62; } add1(G, new T.CylinderGeometry(0.036, 0.042, 0.05, 6), SKIN, 0, 0.482, 0); add1(G, new T.BoxGeometry(0.12, 0.018, 0.07), WHT, 0, 0.592, 0.09);   /* overkropp med skuldre, hals og skygge på lua. Personen er én gruppe (S.wn med legs, arm, lamp og u): byttes en 3D-modell inn, er det denne funksjonen og WSC som endres */ add1(G, new T.BoxGeometry(0.205, 0.07, 0.125), BLK, 0, 0.3, 0); add1(G, new T.BoxGeometry(0.15, 0.17, 0.08), GRN, 0, 0.37, -0.1);
    G.arm = piv(-0.128, 0.45, 0); add1(G.arm, new T.BoxGeometry(0.055, 0.1, 0.065), RED, 0, -0.05, 0); add1(G.arm, new T.BoxGeometry(0.048, 0.11, 0.055), SKIN, 0, -0.15, 0);
    add1(G, new T.BoxGeometry(0.055, 0.1, 0.065), RED, 0.128, 0.4, 0.01); add1(G, new T.BoxGeometry(0.048, 0.055, 0.13), SKIN, 0.128, 0.345, 0.07);   /* høyre arm holder lykta fram */
    add1(G, new T.SphereGeometry(0.085, 10, 8), SKIN, 0, 0.555, 0.005); add1(G, new T.BoxGeometry(0.15, 0.09, 0.07), BLK, 0, 0.535, -0.055);
    add1(G, new T.SphereGeometry(0.096, 10, 8, 0, TAU, 0, PI * 0.55), WHT, 0, 0.575, 0); add1(G, new T.CylinderGeometry(0.097, 0.097, 0.028, 12), RED, 0, 0.577, 0);
    G.lamp = add1(G, new T.BoxGeometry(0.055, 0.07, 0.055), mat('#ffc060', 202, 1), 0.128, 0.3, 0.15); G.lampH = add1(G, new T.BoxGeometry(0.02, 0.05, 0.02), BLK, 0.128, 0.345, 0.15);
    G.u = u; S.scene.add(G); return G; };

  /* ---------- Ringene på kroppen (piksler, lagt oppå figuren): gullet som lyser. Linjemasken er figurens egen (K.figure, o.glow), men lyset styres langs kroppen:
     uRa = (grunnlys, tent, kam, fronten) der fronten er avstanden fra hodeleddet i modellens mål (halen 24,6 → hodet −3): alt bak fronten er tent, og kammen er
     lyset i selve fronten. uRb = (grønn front, pust, flimmer, 0): bak den grønne fronten er lyset grønt (ladningen). ---------- */
  const RGV = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vO; varying vec2 vUv; uniform mat3 uOm; uniform vec3 uOo;
void main(){ vUv = uv; vO = uOm * position + uOo;
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(transformed, 1.); }`;
  const RGF = `varying vec3 vO; varying vec2 vUv; uniform sampler2D map; uniform float uId, uTime; uniform vec4 uRa, uRb; uniform vec3 uRc, uRg;
float hs1(float q){ return fract(sin(q) * 43758.5453); }
void main(){ vec4 tx = texture2D(map, vUv); float m = max(tx.r, max(tx.g, tx.b)); if (m < .35) discard; float s = 16.59 - vO.z;
  float lit = smoothstep(uRa.w - .9, uRa.w + .9, s), kam = exp(-pow((s - uRa.w) / 1.5, 2.)), fl = 1. + uRb.z * (hs1(floor(s * 1.3) + floor(uTime * 12.) * 7.) - .5);
  float kg = exp(-pow((s - uRb.x) / 1.5, 2.)) * uRb.w; float g = (uRa.x + uRa.y * lit + uRa.z * kam + kg + uRb.y) * fl; if (g < .02) discard;
  vec3 c = mix(uRc, uRg, smoothstep(uRb.x - .9, uRb.x + .9, s)); c = mix(c, vec3(1., 1., .9), clamp(uRa.z * kam * .5 + kg * .35 + max(g - 2.2, 0.) * .3, 0., .7));
  gl_FragColor = vec4(c * (.7 + .5 * m) * min(g, 1.9), uId / 255.); }`;
  const mkRings = (T, f) => { const U = { uRa: K.uv(new T.Vector4(0, 0, 0, 30)), uRb: K.uv(new T.Vector4(40, 0, 0, 0)), uRc: K.uv(new T.Vector3(1, 0.72, 0.2)), uRg: K.uv(new T.Vector3(0.16, 1, 0.46)) }, made = new Map();
    f.root.traverse(q => { if (!q.isMesh) return; const m0 = q.material, isM = m0 && m0.uniforms && m0.uniforms.uMask && m0.uniforms.uMask.value > 0.5; if (!isM) return;
      let m = made.get(m0); if (!m) { m = K.shader(RGV, RGF, Object.assign({ map: m0.uniforms.map, uId: m0.uniforms.uId, uOm: m0.uniforms.uOm, uOo: m0.uniforms.uOo }, U), Object.assign(K.blend.add(), { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); made.set(m0, m); } q.material = m; });
    return U; };

  /* Megas gull (runde 14; gjennomgangen 10.12, punkt 5: «gullet er flate gule flater uten form»): det gule er nå mørkt rav med bånd av lys som strømmer langs kroppen og ut i følehornene
     (uGa = grunnlys, båndenes styrke, farten), så flatene har form og liv og en mørk kjerne. Lagt i denne figurens egne materialer, som ringene. */
  const GDF = `varying vec3 vO; varying vec2 vUv; uniform sampler2D map; uniform float uId, uTime; uniform vec4 uGa; uniform vec3 uGc;
void main(){ vec4 tx = texture2D(map, vUv); float m = max(tx.r, max(tx.g, tx.b)); if (m < .35) discard;
  float s = vO.z * .9 + .35 * sin(vO.x * 2.3 + vO.y * 1.7), b1 = pow(.5 + .5 * sin(s * 3.1 - uTime * uGa.z), 12.), b2 = pow(.5 + .5 * sin(s * 7.7 + 1.3 - uTime * uGa.z * 1.6), 20.), g = uGa.x + uGa.y * (b1 + .5 * b2);
  vec3 c = mix(uGc * vec3(.42, .26, .1), uGc, clamp(g, 0., 1.)) * (.24 + .8 * min(g, 1.1)); c = mix(c, vec3(1., .95, .76), clamp(g - 1.2, 0., .3));
  gl_FragColor = vec4(c * (.75 + .4 * m), uId / 255.); }`;
  const mkGold = (T, f) => { if (/megaflat|r13/.test(alt())) return null; const U = { uGa: K.uv(new T.Vector4(0.12, 0.9, -5, 0)), uGc: K.uv(new T.Vector3(1, 0.72, 0.2)) }, made = new Map(); let n = 0;
    f.root.traverse(q => { if (!q.isMesh) return; const m0 = q.material, isM = m0 && m0.uniforms && m0.uniforms.uMask && m0.uniforms.uMask.value > 0.5; if (!isM) return;
      let m = made.get(m0); if (!m) { m = K.shader(RGV, GDF, Object.assign({ map: m0.uniforms.map, uId: m0.uniforms.uId, uOm: m0.uniforms.uOm, uOo: m0.uniforms.uOo }, U), { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); made.set(m0, m); } q.material = m; n++; });
    return n ? U : null; };

  /* Figuren får to punktlys i to harde trinn (lykta, og lyset fra hans egen kraft): lagt inn i denne figurens egne materialer, ikke i motoren. */
  const figLights = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 0, 0, 0)), uPlC: K.uv(new T.Vector3(1.4, 0.8, 0.36)), uPm: K.uv(new T.Vector4(0, 0, 0, 0)), uPmC: K.uv(new T.Vector3(0.4, 1.2, 0.7)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPm; uniform vec3 uPlC, uPmC;\nvoid main(){').replace(a, a + ' { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .3); col += base * uPlC * (step(.1, lq) * .35 + step(.3, lq) * .65); dq = uPm.xyz - vW; lq = max(dot(N, normalize(dq)), 0.) * uPm.w / (1. + dot(dq, dq) * .012); col += base * uPmC * (step(.1, lq) * .4 + step(.32, lq) * .6); }');
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Stedet ---------- */
  const COLS = [[-11.2, 5.6, 0], [-12.4, -1.2, 0], [-9.6, -8.4, 1], [11.6, -6.2, 0], [12.6, 0.6, 1], [-9.4, 10.2, 1], [-2.6, -13.6, 0], [5.6, -13.0, 0]];   /* søylegangen: x, z, knekt */
  const place = (T, S) => {
    S.SKY = { uLd: K.uv([0, 1, 2, 3].map(() => new T.Vector4(0, 1, 0, 0))), uHole: K.uv(new T.Vector4(0, 1, 0, 0)), uVn: K.uv(new T.Vector4(0, 0, 0.03, 0)), uVnC: K.uv(new T.Vector3(0.35, 1, 0.6)), uMoon: K.uv(new T.Vector3(...MOON)), uClr: K.uv(0), uExp: K.uv(1), uStrat: K.uv(0), uStar: K.uv(1), uOz: K.uv(1) };
    S.sky = new T.Mesh(new T.SphereGeometry(40, 32, 20), K.shader(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.frustumCulled = false; S.sky.renderOrder = -10; S.scene.add(S.sky);
    /* steinen: gulvet og skaftet (0), søylegangen (2) og den store søylen (3) */
    const SU = k => ({ uA: K.uv(K.u3('#7c7264')), uB: K.uv(K.u3('#b0a48c')), uKind: K.uv(k), uWet: K.uv(1), uGly: K.uv(0), uFlP: K.uv(new T.Vector3()), uFlC: K.uv(K.u3('#ffb060')), uFlK: K.uv(0), uDm: K.uv(new T.Vector4(PCX, 0, PCZ, DOMR)),
      uLa: K.uv(new T.Vector4(0, 1, 0, 0)), uLaC: K.uv(K.u3('#aebfff')), uLb: K.uv(new T.Vector4(0, 1, 0, 0)), uLbC: K.uv(K.u3('#5cff9a')), uHot: K.uv(new T.Vector4(PCX, 0, PCZ, 0)), uHotC: K.uv(K.u3('#3cff8a')) });
    S.st = [K.shader(VSD, STF, SU(0)), K.shader(VSD, STF, SU(2)), K.shader(VSD, STF, SU(3))]; const st0 = S.st[0], st2 = S.st[1], st3 = S.st[2], addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); S.scene.add(q); return q; };
    addM(new T.CylinderGeometry(RP, RP, 1.2, 72), st0, 0, -0.6, 0); addM(new T.CylinderGeometry(RP + 0.9, RP - 0.6, 1.5, 72), st0, 0, -1.95, 0);
    addM(new T.CylinderGeometry(13.4, 30, 517, 64, 1, true), st0, 0, -261.2, 0); for (let i = 0; i < 5; i++) { const y = -20 - i * 42, r = shaftR(y) + 0.5; addM(new T.CylinderGeometry(r, r + 0.3, 1.8, 64), st0, 0, y, 0); }
    COLS.forEach((q, i) => { const h = q[2] ? 1.2 + 1.5 * rnd(i, 3) : 4.3, x = q[0], z = q[1]; addM(new T.CylinderGeometry(0.3, 0.34, h, 12), st2, x, h / 2, z); addM(new T.CylinderGeometry(0.46, 0.46, 0.2, 12), st0, x, 0.1, z);
      if (!q[2]) { addM(new T.CylinderGeometry(0.44, 0.31, 0.24, 12), st0, x, h + 0.12, z); addM(new T.BoxGeometry(0.98, 0.17, 0.98), st0, x, h + 0.32, z); } else addM(K.boulder(0.34, 30 + i, { mat: st0, sy: 0.6 }).geometry, st0, x + 0.9, 0.16, z + 0.5); });
    /* den store søylen: hel til nedslaget, og stumpen etterpå */
    S.pil = new T.Group(); S.scene.add(S.pil); const addP = (g, m, y) => { const q = new T.Mesh(g, m); q.position.set(PCX, y, PCZ); S.pil.add(q); return q; };
    addP(new T.CylinderGeometry(RPIL - 0.16, RPIL, HPIL, 40, 1), st3, HPIL / 2); addP(new T.CylinderGeometry(RPIL + 0.7, RPIL - 0.1, 1.1, 40), st0, HPIL + 0.55); addP(new T.CylinderGeometry(RPIL + 1.0, RPIL + 1.0, 0.7, 40), st0, HPIL + 1.45);
    addM(new T.CylinderGeometry(RPIL + 0.5, RPIL + 0.9, 0.5, 40), st0, PCX, 0.25, PCZ);
    S.stump = new T.Group(); S.scene.add(S.stump); S.stump.visible = false;
    { const NS = 40, g = new T.CylinderGeometry(RPIL - 0.03, RPIL, HST, NS, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > HST / 2 - 0.01) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + 2.6 * (rnd(Math.round(a * 6), 5) - 0.35) + 1.2 * sin(a * 2 + 1)); } } g.computeVertexNormals();
      const q = new T.Mesh(g, st3); q.position.set(PCX, HST / 2, PCZ); q.material.side = T.DoubleSide; S.stump.add(q); const cap = new T.Mesh(new T.CylinderGeometry(RPIL - 0.1, RPIL - 0.1, 0.3, 24), st0); cap.position.set(PCX, HST - 1.7, PCZ); S.stump.add(cap);
      for (let i = 0; i < 16; i++) { const a = rnd(i, 61) * TAU, r = 5.4 + 8.5 * rnd(i, 62), sz = 0.5 + 1.5 * rnd(i, 63) * rnd(i, 64), b = K.boulder(sz, 70 + i, { mat: st0, sy: 0.62, j: 0.28, d: 1 }); b.position.set(PCX + cos(a) * r, sz * 0.3, PCZ + sin(a) * r * 0.9 + 2); b.rotation.set(rnd(i, 65) * 3, rnd(i, 66) * 3, rnd(i, 67)); if (Math.hypot(b.position.x, b.position.z) < RP - 1 && !(abs(b.position.x + 0.6) < 2.6 && b.position.z > 0)) S.stump.add(b); } }
    S.rain = mkRain(T, S, 5600);
    S.dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), K.shader(VSD, DMF, { uDa: K.uv(0.1), uDc: K.uv(new T.Vector3(0.5, 0.6, 0.85)) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.dome.frustumCulled = false; S.dome.renderOrder = 7; S.scene.add(S.dome);
    S.wn = mkWanderer(T, S);
  };

  /* ---------- Søylen av lys (Dragon Ascent; 3D, mykt): i lag og ikke lagt sammen til hvitt. En hvit kjerne, et mørkere bånd rundt den og en grønn, ujevn kappe.
     Den står i hele lengden fra første bilde (uBm.y), og den dør ved at lyset renner ut ovenfra (uBm.z = høyden lyset har rent ned til). ---------- */
  const BMV = `varying vec2 vQ; varying vec3 vW; uniform vec4 uBm;
void main(){ vec3 c = vec3(${PCX.toFixed(2)}, position.y * uBm.y, ${PCZ.toFixed(2)}), sd = normalize(cross(vec3(0., 1., 0.), cameraPosition - c)), w = c + sd * position.x * uBm.x; vW = w; vQ = vec2(position.x * 2., position.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const BMF = `varying vec2 vQ; varying vec3 vW; uniform vec4 uBm; uniform vec3 uBc;
${CO}
void main(){ float x = abs(vQ.x), n = fbm(vec2(vQ.x * 3., vW.y * .05 + uTime * 4.)), n2 = vn(vec2(vQ.x * 9. + 3., vW.y * .22 + uTime * 7.));
  float edge = 1. - smoothstep(.5 + .32 * n, 1., x), core = 1. - smoothstep(0., .2 + .1 * n2, x), dark = smoothstep(.22, .38, x) * (1. - smoothstep(.5, .72, x)) * (.45 + .55 * n2);
  float a = edge * uBm.w * (1. - smoothstep(uBm.z - 70., uBm.z, vW.y)); vec3 col = mix(uBc * (.5 + .55 * n), vec3(.93, 1., .92), core) * (1. - .6 * dark);
  gl_FragColor = vec4(col * a, a * (.3 + .7 * max(core, edge * .85))); }`;
  /* Effektene i stedet: søylen av lys, støvet som raser der kroppen skraper søylen, dampen og steinen fra nedslaget, og røyken over stumpen. */
  const fxPlace = (T, S) => {
    S.beam = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 30).translate(0, 0.5, 0), K.shader(BMV, BMF, { uBm: K.uv(new T.Vector4(8, 2600, 2700, 0)), uBc: K.uv(new T.Vector3(0.2, 0.92, 0.5)) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); S.beam.frustumCulled = false; S.beam.renderOrder = 9; S.beam.visible = false; S.scene.add(S.beam);
    S.xl = K.light(1, '#7dffb0', { depth: false }); S.xl.visible = false; S.xl.renderOrder = 6; S.scene.add(S.xl);
    S.ring = K.light(0, '#9fffc8'); S.ring.visible = false; S.scene.add(S.ring);
    S.dust = ptsV(T, 420, i => { const b = 7.4 * rnd(i, 81), a = rnd(i, 82) * TAU, y = 1.5 + 30 * Math.pow(b / 7.4, 1.1) * (0.6 + 0.4 * rnd(i, 83)), v = 0.5 + 1.4 * rnd(i, 84); return { p: [PCX + cos(a) * (RPIL + 0.4), y, PCZ + sin(a) * (RPIL + 0.4)], v: [cos(a) * v, -1.5, sin(a) * v], b, l: 1.8 + 1.4 * rnd(i, 85), z: 0.25 + 0.6 * rnd(i, 86) * rnd(i, 87) }; },
      { t0: Q.B[1], g: 9, drag: 0.3, px: 150, c: ['#a8a294', '#7a766c', '#4a4844'], fade: 0.5, a: 0.6, sz0: 0.8, sz1: 1.4 }, { step: 4, k: 1.5, asp: i => 1.6 + 1.2 * rnd(i, 913), rot: i => (rnd(i, 914) - 0.5) * 0.5, rs: 0.1 }); S.scene.add(S.dust);
    S.steam = ptsV(T, 150, i => { const a = rnd(i, 91) * TAU, r0 = 2.5 + 3 * rnd(i, 92), v = 7 + 20 * rnd(i, 93) * (0.5 + 0.5 * rnd(i, 99)), up = rnd(i, 94); return { p: [PCX + cos(a) * r0, 0.6 + 3.2 * up, PCZ + sin(a) * r0], v: [cos(a) * v, 0.6 + 3.5 * up * up, sin(a) * v], b: 0.25 * rnd(i, 95) * rnd(i, 96), l: 4.5 + 4.5 * rnd(i, 97), z: 6 + 9 * rnd(i, 98) }; },
      { t0: Q.LIFT, g: -0.35, drag: 1.15, px: 150, c: ['#5e6c84', '#5e6c84', '#2c3a40'], fade: 0.35, a: 0.58, sz0: 0.5, sz1: 1.7, shade: 1, near: 2.2 }, { step: 3, k: 0.62, asp: i => 0.7 + 0.5 * rnd(i, 915) }); S.scene.add(S.steam);
    S.plume = ptsV(T, 70, i => { const a = rnd(i, 101) * TAU, r0 = 2.2 * rnd(i, 102); return { p: [PCX + cos(a) * r0, HST - 1 + 2 * rnd(i, 103), PCZ + sin(a) * r0], v: [0.5 * cos(a) + 0.5, 1.6 + 2.4 * rnd(i, 104), 0.5 * sin(a)], b: 0.2 + 9.5 * rnd(i, 105), l: 4 + 3 * rnd(i, 106), z: 3.5 + 4.5 * rnd(i, 107) }; },
      { t0: Q.LIFT, g: -0.2, drag: 0.5, px: 150, c: ['#7486a0', '#566278', '#3a4252'], fade: 0.3, a: 0.42, sz0: 0.6, sz1: 2.2, shade: 1 }, { step: 2, k: 0.6, asp: i => 1.2 + 0.6 * rnd(i, 916), rs: 0.25 }); S.scene.add(S.plume);
    S.gust = ptsV(T, 190, i => { const b = 3.4 * rnd(i, 131); return { p: [-0.6 + 8 * (rnd(i, 132) - 0.5), 0.08 + 1.7 * rnd(i, 133) * rnd(i, 134), 2.6 - 4.5 * rnd(i, 135)], v: [1.6 * (rnd(i, 136) - 0.5), 0.5 * rnd(i, 137), 7 + 7 * rnd(i, 138)], b, l: 0.8 + 0.9 * rnd(i, 139), z: 0.35 + 1.7 * rnd(i, 140) * rnd(i, 141) }; },
      { t0: Q.LIFT + 1.2, g: -0.3, drag: 0.25, px: 150, c: ['#9aa6ba', '#6e788c', '#4c5466'], fade: 0.45, a: 0.5, sz0: 0.7, sz1: 1.8, near: 0.9 }, { step: 3, k: 0.95, asp: i => 0.4 + 0.25 * rnd(i, 917), rot: i => (rnd(i, 918) - 0.5) * 0.4, rs: 0.15 }); S.scene.add(S.gust);
    /* rusket som renner av hodet og nakken når han reiser seg (Jazz 8.12: lyd og bevegelse av en stor kropp): faller med ekte tyngde, så høyden synes */
    S.shed = K.pts(KUL() ? 520 : 300, i => { const tb = Q.B[0] + 0.25 + 3.3 * Math.pow(rnd(i, 151), 0.8), sq = -2.6 + 21 * rnd(i, 152) * rnd(i, 159), q = neckAt(sq, tb), a = rnd(i, 153) * TAU;
      return { p: [q[0] + cos(a) * RB * 0.75, q[1] - RB * 0.5 * rnd(i, 154), q[2] + sin(a) * RB * 0.75], v: [0.4 * cos(a), -0.2 - 0.8 * rnd(i, 155), 0.4 * sin(a)], b: tb - Q.B[0], l: 1.8 + 1.4 * rnd(i, 156), z: (0.14 + 0.36 * rnd(i, 158) * rnd(i, 150)) * (KUL() ? 1 : 0.6) }; },
      { t0: Q.B[0], g: GRAV * 1.25, drag: 0.08, px: 150, pix: 1, c: ['#4a4b50', '#37383d', '#26272b'], fade: 0.8, floor: 0.03, id: 206 }); S.scene.add(S.shed);
    if (!KUL()) { S.shedS = K.shards(44, i => { const tb = Q.B[0] + 0.3 + 3.2 * Math.pow(rnd(i, 351), 0.8), sq = -2.4 + 20 * rnd(i, 352) * rnd(i, 359), q = neckAt(sq, tb), a = rnd(i, 353) * TAU;
        return { p: [q[0] + cos(a) * RB * 0.8, q[1] - RB * 0.4 * rnd(i, 354), q[2] + sin(a) * RB * 0.8], v: [0.7 * cos(a), -0.3 * rnd(i, 355), 0.7 * sin(a)], r: [2 * rnd(i, 356), 3 * rnd(i, 357), 1.5 * rnd(i, 358)], s: rnd(i, 360), b: tb - Q.B[0], l: 3.2, z: 0.1 + 0.3 * rnd(i, 361) * rnd(i, 362) }; }, { c: '#4c4a48', grey: 0.6, seed: 31 }); S.shedS.visible = false; S.scene.add(S.shedS); }
    S.shedD = ptsV(T, 120, i => { const tb = Q.B[0] + 0.3 + 3.2 * Math.pow(rnd(i, 251), 0.8), sq = -2 + 18 * rnd(i, 252) * rnd(i, 259), q = neckAt(sq, tb), a = rnd(i, 253) * TAU;
      return { p: [q[0] + cos(a) * RB * 0.6, q[1] - RB * 0.6, q[2] + sin(a) * RB * 0.6], v: [0.5 * cos(a) + 0.3, -1.0 - 1.2 * rnd(i, 255), 0.5 * sin(a)], b: tb - Q.B[0], l: 1.6 + 1.2 * rnd(i, 256), z: 0.7 + 1.1 * rnd(i, 258) }; },
      { t0: Q.B[0], g: 1.2, drag: 0.5, px: 150, c: ['#59606e', '#474d5a', '#343945'], fade: 0.35, a: 0.3, sz0: 0.5, sz1: 1.9, shade: 1 }, { step: 3, k: 0.75, asp: i => 1.5 + 0.8 * rnd(i, 919), rot: i => (rnd(i, 920) - 0.5) * 0.4, rs: 0.1 }); S.scene.add(S.shedD);
    /* ankomsten (Jazz 8.12: «mer støv som fyker og dekker en del av rayquaza … Det blir litt for plutselig at han står der»): store banker av støv og damp som driver på tvers mellom oss og ham */
    S.veil = ptsV(T, 130, i => ({ p: [-16 + 19 * rnd(i, 162), 2 + 19 * rnd(i, 163), -4 + 13 * rnd(i, 164)], v: [6 + 5 * rnd(i, 165), 0.2 + 1.0 * rnd(i, 166), 0.5 + 2.0 * rnd(i, 167)], b: 4 * rnd(i, 161), l: 2.2 + 1.5 * rnd(i, 168), z: 4 + 5.5 * rnd(i, 169) }),
      { loop: 1, g: -0.12, drag: 0.3, px: 150, c: ['#4c566c', '#3a4256', '#292f3e'], fade: 0.45, a: 0.6, sz0: 0.2, sz1: 1.5, shade: 1, near: 2.6 }, { step: 3, k: 0.72, asp: i => 0.45 + 0.3 * rnd(i, 921), rot: i => (rnd(i, 922) - 0.5) * 0.5, rs: 0.12 }); S.scene.add(S.veil);
    /* brølet synes i verden (Jazz 8.12: «så brøler han (ser effekt av brølet)»): det som er igjen av støv og damp, blåses utover langs gulvet, og en ring går over steinen */
    S.blow = ptsV(T, 330, i => { const a = rnd(i, 171) * TAU, r0 = 3.2 + 5 * rnd(i, 172), v = 17 + 24 * rnd(i, 173), up = rnd(i, 174) * rnd(i, 175); return { p: [PCX + cos(a) * r0, 0.25 + 11 * up, PCZ + sin(a) * r0 + 1.5], v: [cos(a) * v, 0.3 + 3.0 * up, sin(a) * v], b: 0.02 + 0.34 * rnd(i, 176), l: 1.0 + 1.0 * rnd(i, 177), z: 1.6 + 3.2 * rnd(i, 178) }; },
      { t0: Q.ROAR, g: -0.2, drag: 0.85, px: 150, c: ['#8e9ab6', '#56607a', '#383f52'], fade: 0.3, a: 0.52, sz0: 0.5, sz1: 1.7, shade: 1, near: 4.5 }, { step: 2, k: 0.8, a: 1.7, dk: 0.6, asp: i => 0.5 + 0.35 * rnd(i, 923), rot: i => (rnd(i, 924) - 0.5) * 0.6 }); S.scene.add(S.blow);   /* svaret på brølet skal synes: flere og lysere flak enn de andre slørene (FABLE «For lite») */
    S.rring = K.light(0, '#b4c2e0'); S.rring.visible = false; S.scene.add(S.rring);
    S.shards = K.shards(64, i => { const a = rnd(i, 111) * TAU, y = 4 + 26 * rnd(i, 112), v = 5 + 17 * rnd(i, 113); return { p: [PCX + cos(a) * RPIL, y, PCZ + sin(a) * RPIL], v: [cos(a) * v, 3 + 9 * rnd(i, 114), sin(a) * v], r: [3 * rnd(i, 115), 4 * rnd(i, 116), 2 * rnd(i, 117)], s: rnd(i, 118), b: 0.12 * rnd(i, 119), l: 4.5, z: 0.5 + 1.3 * rnd(i, 120) * rnd(i, 121) }; }, { c: '#8f8676', grey: 0.5, seed: 12 }); S.shards.visible = false; S.scene.add(S.shards);
  };
  /* ---------- RUNDE 15 (Fable 15.12; Jazz: «Rett Rayquaza eksplosjon ned og mer støv og liker ikke helt siste kameradel»): NEDSLAGET.
     Før: 64 flate steinskår som seilte ut mot linsa, og en blå dis. Nå går kraften NED: søylen hans knuses ovenfra og rett ned i gulvet (S.pb: den ekte søylen i celler), gulvet rundt
     brytes og kastes opp og faller tilbake, en vegg av støv ruller over toppen, og støvsøylen reiser seg og blir hengende til brølet blåser den bort (det felles smellet, F.smell i c3/fx.js). ---------- */
  const LF = Q.LIFT;
  const WPE = [-0.6, 0, 6.6];   /* der treneren står */
  const smellPlace = (T, S) => { const F = S.fx, G = 8.2, ST = { a: '#33302b', b: '#524c43', f: '#5c564b', gloss: 0.01, is: 0 };
    S.sm = F.smell('natt', { p: [PCX, 0, PCZ], t0: LF, R: 19, H: 31, V: 10.5, g: G, tf: 0.8, lys: '#86ffb4', li: 2, lysk: 9, soyle: { n: 46, a: 0.92, farge: '#b2b9c6', tak: 7 }, ring: { hoyde: 8.5, farge: '#a8afbd' }, seed: 4, vind: [0.16, 0, 0.05], blokk: 52, blokkf: [12.6, 1.25], stoff: ST, liv: [10, 16],
      gnist: { farger: ['#f4fff6', '#8dffb8', '#2fd27a', '#04140c'] }, sprekk: { farge: '#4dff9a', bredde: 0.22 } });
    S.pb = F.brudd({ form: { r: RPIL - 0.06, h: HPIL - HST + 1.2, kanter: 13 }, at: [PCX, HST - 0.6 + (HPIL - HST + 1.2) / 2, PCZ], n: 70, seed: 9, treff: [PCX, HPIL - 2, PCZ], tett: 0.3, kraft: 8.5, opp: -15, spinn: 2.8, g: G * 1.3, gulv: 0, sprett: 0.22, ut: 0.5, stoff: ST, stov: 0, grus: 0, t0: LF });
    S.rb = F.ring('stov', { p: [PCX, 0, PCZ + 1.5], R: 27, hoyde: 4.6, tf: 0.55, n: 24, nr: 150, seed: 21, farge: '#8c93a2', skygge: '#151821', liv: [3.5, 6], t0: Q.ROAR });
    /* bildet av treneren fra siden: støvveggen kommer fra søylen (høyre) og slår inn over ham, tynnes, og lykta er det siste vi ser */
    S.sv = F.slor('fokk', { modus: 'egen', n: 58, seed: 33, liv: [1.5, 2.6], str: [0.9, 1.6], farge: '#6a7182', skygge: '#1b1f2a', kjerne: 0.65, a: 0.66, tett: 1.25, taer: 2.1, kant: 0.95, vri: 1.2, bule: 0.45, gjen: 0.2, strekk: 1.1, myk: 1, tak: 6, naer: [0.5, 1.8], orden: 22,
      sted(i, tau, t, q) { const b = 0.1 + 1.35 * q.u3 * q.u3, a = tau - b; if (a < 0 || a > q.life) return null; const k = a / q.life, r = (0.75 + 1.5 * q.u) * q.sz * (0.7 + 0.5 * k), v = 11 - 4 * q.u2;
        return { p: [WPE[0] + 1.6 - 7.5 * q.u2, r * 0.45 + 3.4 * q.u * q.s, WPE[2] - 8.5 + (v * (1 - Math.exp(-0.55 * a)) / 0.55)], r, rot: q.a * 3 - 1.1 * a, a: sm5(k / 0.08) * (1 - sm5((k - 0.35) / 0.65)), k }; } }); S.sv.t0(LF + 1.12);
    S.svg = F.korn('grus', { n: 170, seed: 35, kilde: { p: [WPE[0] - 1, 1.2, WPE[2] - 7], r: [4, 1.2, 0.5], form: 'boks' }, fart: { dir: [0, 0.12, 1], v: [8, 17], spre: 0.25 }, b: [0, 1.5], g: GRAV, drag: 0.25, gulv: 0, str: [0.015, 0.09], pot: 2, liv: [0.8, 1.8], strekk: 0.05, t0: LF + 1.4 }); };
  const fxSky = (T, S) => {
    S.deck = new T.Mesh(new T.CircleGeometry(5200, 64).rotateX(-PI / 2), K.shader(VSD, DKF, { uLg: K.uv([0, 1, 2, 3].map(() => new T.Vector4(0, 0, 1, 0))), uHl: K.uv(new T.Vector4(HC[0], HC[2], 0, 1)), uRw: K.uv(new T.Vector4(0, 10, 0, 0)), uGd: K.uv(new T.Vector4(HC[0], HC[2], 30, 0)), uMoon: K.uv(new T.Vector3(...MOON)), uJc: K.uv(new T.Vector3(0.5, 0.62, 0.95)), uDk: K.uv(1) }));
    S.deck.position.y = YD; S.deck.frustumCulled = false; S.deck.visible = false; S.scene.add(S.deck);
    /* kjølvannet: skyen han drar med seg opp av dekket. Den følger ham, fortsetter forbi når han bremser, og blir stående som en søyle som synker sakte */
    S.wake = mkVeil(T, 96, i => { const u = rnd(i, 401), wisp = i % 5 === 0, y = YD - 8 + (wisp ? 100 : 70) * Math.pow(u, 0.85), a = rnd(i, 402) * TAU + y * 0.09, r = 1.5 + 6.5 * rnd(i, 403) * rnd(i, 413), vr = 1.5 + 5.5 * rnd(i, 404);
      return { p: [HC[0] + cos(a) * r, y, HC[2] + sin(a) * r], v: [cos(a) * vr, (wisp ? 46 : 24 + 22 * rnd(i, 405)) * (1 - 0.4 * u), sin(a) * vr], b: (y - YD) / 76 + 0.08 + 0.55 * rnd(i, 406), l: (wisp ? 3.6 : 5.2) + 3 * rnd(i, 407), z: (wisp ? 2.4 : 3.2) + 5.5 * rnd(i, 408) * rnd(i, 414), rot: (rnd(i, 412) - 0.5) * 0.9, rs: (rnd(i, 409) - 0.5) * 0.16, asp: 1.5 + 1.3 * rnd(i, 410), lift: -1.6 - 2.4 * rnd(i, 411) }; },
      { t0: Q.BRK, drag: 1.15, sz0: 0.5, sz1: 1.9, a: 0.66, fd: 0.34, c0: '#7888aa', c1: '#090d17' }); S.wake.visible = false; S.scene.add(S.wake);
    /* skytoppene rundt: kupler i en skive rundt øyet (ikke i hullet) */
    { const NH = 190, geo = new T.IcosahedronGeometry(1, 4), du = S.deck.material.uniforms, hm = new T.InstancedMesh(geo, K.shader(HMV, HMF, { uLg: du.uLg, uMoon: du.uMoon, uJc: du.uJc, uDk: du.uDk }), NH), d = new T.Object3D();
      for (let i = 0; i < NH; i++) { const a = rnd(i, 441) * TAU, rr = 46 + 1450 * Math.pow(rnd(i, 442), 1.5), r = (20 + 34 * rnd(i, 443)) * (1 + rr / 700); d.position.set(HC[0] + cos(a) * rr, YD - r * 0.1, HC[2] + sin(a) * rr); { const qx = cos(a) * rr, qz = sin(a) * rr, nq = -(qx * MOH[0] + qz * MOH[2]), eq = qx * ME[0] + qz * ME[2]; if (nq > -10 && nq < 200 && abs(eq) < 30 + r * 0.6) d.position.y = YD - r * 3; }   /* sunket under dekket: fri sikt fra kameraet til hullet */ d.scale.set(r, r * (0.36 + 0.26 * rnd(i, 444)), r * (0.75 + 0.5 * rnd(i, 445))); d.rotation.set(0, rnd(i, 446) * TAU, 0); d.updateMatrix(); hm.setMatrixAt(i, d.matrix); }
      hm.instanceMatrix.needsUpdate = true; hm.frustumCulled = false; hm.visible = false; S.humps = hm; S.scene.add(hm); }
    /* kronen: skytoppene som slås ut og opp rundt hullet */
    S.crown = mkVeil(T, 30, i => { const a = rnd(i, 421) * TAU, r = 6 + 7 * rnd(i, 422), vr = 16 + 26 * rnd(i, 423); return { p: [HC[0] + cos(a) * r, YD + 1 + 3 * rnd(i, 424), HC[2] + sin(a) * r], v: [cos(a) * vr, 7 + 20 * rnd(i, 425), sin(a) * vr], b: 0.28 * rnd(i, 426), l: 4.5 + 3 * rnd(i, 427), z: 8 + 8 * rnd(i, 428), rs: (rnd(i, 429) - 0.5) * 0.3, asp: 0.8 + 0.4 * rnd(i, 430), lift: -1.6 }; },
      { t0: Q.BRK, drag: 1.7, sz0: 0.45, sz1: 1.8, a: 0.7, fd: 0.36, c0: '#7888aa', c1: '#090d17' }); S.crown.visible = false; S.scene.add(S.crown); };
  const fxStage = (S, t) => { fxStage0(S, t); if (S.sm) nedslag(S, t); };
  /* runde 15: det gamle støvet og de flate skårene er borte; brølet blåser støvsøylen bort */
  const nedslag = (S, t) => { const a = t - Q.LIFT, rb = t - Q.ROAR; for (const k of ['steam', 'plume', 'gust', 'veil', 'blow', 'shards']) S[k].visible = false; S.xl.visible = false;
    S.beam.material.depthTest = false; S.pb.o3.visible = t >= LF; if (S.pb.land) S.pb.land.o3.visible = a >= 0; const bort = 1 - 0.94 * sm5((rb - 0.04) / 0.55), D = S.sm.deler, s9 = t >= Q.LIFT + 1.56 - 1e-3 && t < Q.BACK - 1e-3; S.sv.o3.visible = S.svg.o3.visible = s9; if (s9) { D.ring.vegg.u.uA.value = 0; D.krage.o3.visible = D.ring.front.o3.visible = false; } { const m = 1 - 0.62 * sm5((t - Q.BACK + 0.6) / 1.6); D.soyle.u.uLiC.value.set(0.635 * m, 0.663 * m, 0.722 * m); D.krage.u.uLiC.value.copy(D.soyle.u.uLiC.value); } for (const q of [D.soyle, D.krage, D.ring.front]) q.st.k = bort; for (const q of [S.rb.front, S.rb.rusk]) q.o3.visible = rb >= 0 && rb < 6; if (rb < 0) S.rb.vegg.o3.visible = false; };
  const fxStage0 = (S, t) => { const a = t - Q.LIFT, u = m => m.material.uniforms; if (S.wake) S.wake.visible = S.crown.visible = !!S.up && NYF() && t > Q.BRK - 0.05;
    const rb = t - Q.ROAR, zk = t >= Q.BACK ? min(2.3, 0.554 / Math.tan((S.fov || 58) * RAD / 2)) : 1;   /* zk: punktene følger zoomen, så støvet er like stort i verden når kameraet er tett på */
    S.dust.visible = t > Q.B[1] && t < Q.A1 + 3.5; S.steam.visible = a >= 0 && a < 9.5; S.plume.visible = a >= 0; u(S.steam).uA.value = 0.6 * (1 - 0.92 * sm5((rb - 0.08) / 0.5));
    S.shed.visible = S.shedD.visible = t > Q.B[0] && t < Q.B[0] + 7; if (S.shedS) { if (t > Q.B[0] && t < Q.B[0] + 7.5) S.shedS.at(t, Q.B[0], { g: GRAV * 1.25, floor: 0.04 }); else S.shedS.visible = false; }
    S.veil.visible = t >= Q.BACK - 0.05 && rb < 0.7; if (S.veil.visible) u(S.veil).uA.value = 0.7 * (1 - 0.6 * sm5((t - Q.BACK - 0.3) / 3.2)) * (1 - sm5((rb - 0.06) / 0.42));
    S.blow.visible = rb >= 0 && rb < 2.2; for (const m of [S.steam, S.plume, S.veil, S.blow]) u(m).uPx.value = 300 * zk;
    S.rring.visible = rb >= 0.04 && rb < 1.0; if (S.rring.visible) { const r = 4 + 44 * (rb - 0.04); S.rring.position.set(PCX, 0.07, PCZ + 1.5); S.rring.scale.set(r, 1, r); u(S.rring).uA.value = 0.55 * (1 - (rb - 0.04) / 0.96); }
    S.gust.visible = a >= 1.2 && a < 5.6; { const aL = S.sm ? t - LF : a; S.beam.visible = aL >= 0 && aL < 0.8; } if (S.beam.visible) u(S.beam).uBm.value.set(mix(11, 6.5, sm5(a / 0.25)), 2600, mix(2700, -80, sm5((a - 0.42) / 0.34)), 1);
    S.xl.visible = a >= 0 && a < 1.3; if (S.xl.visible) { S.xl.position.set(PCX, 6, PCZ); S.xl.scale.setScalar(50 + 60 * a); u(S.xl).uA.value = 0.28 * Math.exp(-a * 3.4); }
    S.ring.visible = a >= 0 && a < 1.1; if (S.ring.visible) { S.ring.position.set(PCX, 0.08, PCZ); const r = 3 + 34 * a; S.ring.scale.set(r, 1, r); u(S.ring).uA.value = 0.7 * (1 - a / 1.1); }
    if (a >= 0 && a < 5) S.shards.at(t, Q.LIFT, { g: 15, floor: 0.1 }); else S.shards.visible = false; };

  /* ---------- LYNET: [tid, styrke, retning (dit det lyser fra; null = der han er)]. Ett blink per lyn (det første returslaget lyser, resten dør ut), godt under tre i sekundet.
     Lynet er hans: i forspillet og på de fire slagene lyser det bak ham, og når han har dratt, slår det i ham (og lader ringene). Etter A3 har han tatt alt: det dør. ---------- */
  const lyn1 = a => a < 0 ? 0 : a < 0.034 ? 1 : a < 0.067 ? 0.42 : max(0, 1 - (a - 0.067) / 0.2) * 0.2;
  const BAR = 1.0, LYN = [[1.92, 0.7, [-0.3, 0.5, 0.9]], [4.14, 1.0, [1, 0.26, -0.3]], [9.4, 0.75, [0.3, 0.3, 1]]].concat(Q.H.map((b, i) => [b, 0.62 + 0.13 * i, [[0.75, 0.4, -0.6], [0.2, 0.45, -0.9], [0.9, 0.5, -0.3], [0.5, 0.42, -0.8]][i]]),
    [[Q.HERO + BAR, 0.6, [0.3, 0.8, -0.5]], [Q.HERO + 2 * BAR, 0.7, [-0.4, 0.8, -0.4]], [Q.HERO + 3 * BAR, 0.8, [0.2, 0.85, -0.5]], [Q.A1, 1.0, null], [SONG.S1, 0.75, null], [SONG.S2, 0.85, null], [Q.A2, 1.0, null], [Q.A3, 1.0, null], [Q.A3 + 1.37, 0.5, null], [Q.A3 + 2.7, 0.3, null]]);
  const STRIKE = [Q.A1, SONG.S1, SONG.S2, Q.A2, Q.A3];   /* lynene som slår i ham */
  let camPos = t => [0, 1, 20];
  const flashAt = t => { let k = 0, d = null, hit = 0; const ny = NYF(); for (const q of LYN) { if (ny && q[0] > Q.A3 + 0.2) continue; const v = lyn1(t - q[0]) * q[1]; if (v > k) { k = v; d = q[2]; hit = q[2] ? 0 : 1; } } return [k, d ? nrm(d) : k > 0 ? nrm(sub(headAt(t), camPos(t))) : [0, 1, 0], hit]; };

  /* Vandreren: går inn fra trappa og stanser foran hodet. Ser opp når han drar, og kryper sammen i nedslaget. */
  /* farten (del 3, Opus 8.12): han går i gangfart hele veien. Før gikk han 0,5 enheter/s i det første bildet og opptil 2,1 i det andre, som er løping for en figur på 1,12.
     Nå skynder han seg i regnet (0,95), går roligere når regnet stopper (0,72 fra 4,6 s), saktere når han ser hodet (fra 10,8), og står på 13,3, samme sted som før. */
  const WP = mkPath([[5.0, 0, 15.6], [4.6, 0, 13.0], [3.4, 0, 10.4], [1.6, 0, 8.4], [0.2, 0, 7.2], [-0.6, 0, 6.6]]), WSL = WP.L, WS0 = WSL - 1.0 - (0.72 * 6.2 + 1.17 + 3.04);
  const WSH = mono([[0, WS0, 0.95], [3.2, WS0 + 3.04, 0.95], [4.6, WS0 + 4.21, 0.72], [10.8, WSL - 1.0, 0.72], [12.6, WSL - 0.12, 0.35], [13.3, WSL, 0], [Q.LEN, WSL, 0]]);
  const wnAt = t => { const s = WSH(t), p = WP.at(s), d = WP.dir(s, 0.3), v = (WSH(t + 0.05) - WSH(t - 0.05)) / 0.1; return { p, d, v }; };
  /* Det stille rommet følger ham: når han drar, løftes det av toppen, og regnet slår ned. Nedslaget blåser regnet bort (uBl), og så er uværet slutt. */
  const domeAt = t => { const h = headAt(t), k = sm5((SH(t) - M.rest - 4) / 60); return [mix(PCX, h[0], k), mix(0, h[1], k), mix(PCZ, h[2], k), DOMR]; };

  /* Stedet på tiden t: lyset, været og det stille rommet. Rene funksjoner av tiden. ar = arenaen (1) eller raseriet (2). */
  const stage = (S, t, ar, rg) => { rg = rg || 0; const U = K.U(), sk = S.SKY, fl = ar ? [S.arF || 0, nrm(S.arD || [0.3, 0.2, -0.9]), 0] : flashAt(t), F = fl[0], fd = fl[1], a = ar ? 60 : t - Q.LIFT, post = a >= 0, dm = ar ? [PCX, 0, PCZ, 900] : post ? [PCX, 0, PCZ, 900] : domeAt(t);
    const up = ar ? 0 : sm5((t - UPT()) / 0.01) * (1 - sm5((t - Q.LIFT + 0.34) / 0.01)), grn = post && !ar ? Math.exp(-a / 0.42) : 0, nyS = S.sm ? 1 : 0, stm = post && !ar ? (nyS ? 0.16 : 1) * sm5(a / 0.5) * (1 - sm5((a - 1.6) / 4.4)) : 0, stm1 = post && !ar && !nyS ? sm5(a / 0.6) * (1 - sm5((a - 2.0) / 2.6)) : 0, mo = post ? sm5((a - 0.5) / 2.6) : 0, rbl = ar ? 1 : S.sm ? sm5((t - Q.ROAR - 0.75) / 1.9) : sm5((t - Q.ROAR - 0.04) / 1.25), clr = ar ? 0.84 : post ? 0.58 * sm5((a - 0.6) / 5.5) + 0.26 * rbl : 0, arr = !ar && t >= Q.BACK - 1e-6 ? (nyS ? 0.5 : 1) * (1 - c01((t - Q.BACK - 0.15) / 2.8)) : 0, ed = EDK() * (ar ? 1 : post ? sm5((t - Q.BACK - 0.6) / 2.4) : 0), md = 1 - 0.5 * ed;   /* ed (runde 13): slutten og arenaen mørkere, md: det som er igjen av månen */   /* rbl: brølet blåser bort det siste av skydekket · arr: støvet står tett når kameraet kommer tilbake */
    const pg = !ar && NYF() && t < Q.LIFT ? sm5((t - Q.LIFT + 0.36) / 0.34) : 0; S.pg = pg;   /* runde 14: lyset ovenfra rett før nedslaget */
    K.far(6000); U.uGlow.value = 0;
    if (up || rg > 0.5) { U.uFog.value.set(900, 6000, 0.3); U.uDisB.value = 1 - max(up, rg); } else U.uFog.value.set(mix(mix(mix(40, 60, mo), 5, stm), 1.5, stm1), mix(mix(mix(380, 700, mo), 44, stm), 17, stm1), mix(0.9, 0.97, stm));
    if (arr > 0) { U.uFogC.value.multiplyScalar(1 - 0.6 * sm5(arr * 1.3));   /* støvet er mørkt (natt): første forsøk målte 34 % snittlys i ankomsten, mot 23 % i forrige utgave */ U.uFog.value.x = mix(U.uFog.value.x, 3, sm5(arr * 1.6)); U.uFog.value.y = min(U.uFog.value.y, 25 * Math.exp(2.0 * (1 - arr) * (1 - arr) + 0.9 * (1 - arr))); }   /* tåkas ytterkant vokser jevnt fra 25 enheter (han står 23 unna) */
    U.uFogC.value.setRGB((0.075 + 0.1 * F + 0.04 * grn + (0.07 * stm * mo + 0.05 * mo) * md) * (1 - 0.25 * ed), (0.09 + 0.12 * F + 0.26 * grn + (0.085 * stm * mo + 0.06 * mo) * md) * (1 - 0.25 * ed), (0.13 + 0.17 * F + 0.12 * grn + (0.1 * stm * mo + 0.085 * mo) * md) * (1 - 0.25 * ed));
    const kd = post || up ? MOON : [0.1, 1, 0.2], kk = min(1, F * 2); U.uKey.value.set(mix(kd[0], fd[0], kk), mix(kd[1], fd[1], kk), mix(kd[2], fd[2], kk)).normalize();
    U.uKeyC.value.setRGB(0.115 + 0.2 * F + 0.2 * mo * md + 0.2 * up, 0.14 + 0.23 * F + 0.24 * mo * md + 0.24 * up, 0.2 + 0.3 * F + 0.34 * mo * md + 0.36 * up); U.uShC.value.setRGB(0.04 + 0.03 * F + 0.03 * mo * md, 0.05 + 0.035 * F + 0.03 * grn + 0.036 * mo * md, 0.078 + 0.05 * F + 0.05 * mo * md);
    const rd = post || up ? MOON : fd; U.uRim.value.set(rd[0], rd[1] * 0.5, rd[2]).normalize(); U.uRimC.value.setRGB(0.62, 0.72, 1); U.uRimK.value = max(0.14 + 0.86 * min(1, F * 1.5), 0.95 * mo, 0.95 * up);
    /* himmelen: lynet i skyene, hullet han slår i dekket (A3), årene av grønt fra nedslaget, og skyene som tynnes ut */
    for (let i = 0; i < 4; i++) sk.uLd.value[i].set(0, 1, 0, 0); if (F > 0.01) sk.uLd.value[0].set(fd[0], fd[1], fd[2], (fl[2] ? 0.44 : 0.36) * F);
    const ho = ar ? 0.6 : t < Q.A3 ? 0 : 0.2 * sm5((t - Q.A3) / 0.4) + 0.14 * sm5((t - Q.A3) / 5) + (post ? 0.2 * sm5(a / 6) + 0.62 * rbl : 0), hp = [PCX, 300, PCZ], cp = camPos(t), hd = up || ar ? [0.05, 1, 0.02] : nrm(sub(hp, cp));
    sk.uHole.value.set(hd[0], hd[1], hd[2], ho); sk.uClr.value = clr; sk.uStrat.value = max(up, rg); sk.uStar.value = 1; sk.uExp.value = (1 + 0.5 * grn) * (1 - 0.22 * ed);   /* runde 13: himmelen mørkere i slutten og i arenaen */
    sk.uVn.value.set(post && !ar ? 0.15 + 3.4 * sm5(a / 0.85) : 0, post && !ar ? (KUL() ? 1.5 : 0.1) * (1 - sm5((a - 0.5) / 2.2)) : 0, 0.035, 0);
    for (const m of S.st) { const q = m.uniforms; q.uLa.value.set(mix(fd[0], MOON[0], mo), mix(fd[1], MOON[1], mo), mix(fd[2], MOON[2], mo), 0.62 * F + 0.62 * mo * (1 - 0.6 * ed)); q.uDm.value.set(dm[0], dm[1], dm[2], dm[3]); q.uGly.value = S.gly || 0; q.uLb.value.set(0, pg > 0 ? 1 : 0.5, pg > 0 ? 0 : -0.86, 1.5 * grn + 0.28 * pg); q.uHot.value.set(PCX, 0, PCZ, post && !ar ? 1.6 * Math.exp(-a / 5) + 0.25 : 0); q.uWet.value = ar ? 0.35 : 1; }
    const r = S.rain.u, rk = ar ? 0 : post ? 1 - sm5(a / 0.7) : 1 + 0.45 * (1 - sm5((t - Q.IN) / 3)); S.rain.visible = rk > 0.01 && !up; r.uDm.value.set(dm[0], dm[1], dm[2], post ? -9 : dm[3]); r.uBl.value.set(PCX, 4, PCZ, post ? 4 + 130 * a : -9); r.uRn.value.w = rk; r.uRc.value.set(0.24 + 0.6 * F, 0.28 + 0.68 * F, 0.4 + 0.85 * F);
    S.dome.visible = !post && !up && !ar; S.dome.position.set(dm[0], dm[1], dm[2]); S.dome.scale.setScalar(dm[3]); S.dome.material.uniforms.uDa.value = 0.02 + 0.1 * F;
    if (/lys/.test(alt())) { U.uKeyC.value.setRGB(0.95, 0.95, 0.95); U.uShC.value.setRGB(0.4, 0.42, 0.46); U.uFog.value.set(900, 6000, 0.2); }
    { const md = ar ? AMOON : MOON; sk.uMoon.value.set(md[0], md[1], md[2]); }
    sk.uOz.value = up > 0.5 && NYF() ? 0.16 : 1;
    if (S.deck) { const nu = up > 0.5 && NYF(); S.deck.visible = nu; if (S.humps) S.humps.visible = nu; if (nu) { const du = S.deck.material.uniforms, L = deckL(t), b = t - Q.BRK; for (let i = 0; i < 4; i++) du.uLg.value[i].set(L[i][0], L[i][1], L[i][2], L[i][3]);
        du.uHl.value.set(HC[0], HC[2], b < -0.05 ? 0 : 13 * sm5((b + 0.05) / 0.4) * (1 - 0.3 * sm5((b - 1) / 7)), 1); du.uRw.value.set(12 + 125 * (1 - Math.exp(-max(0, b) / 1.6)), 9 + 16 * sm5(b / 2.5), b < 0 ? 0 : 1 - sm5(b / 3.4), 0);
        du.uGd.value.set(HC[0], HC[2], 24, 0.8 * sm5((t - Q.OVER + 0.05) / 0.3) * (1 - sm5((b - 0.1) / 0.5))); } }
    S.pil.visible = !post; S.stump.visible = post && !ar;   /* i kampen står ikke stumpen bak ham (Jazz 8.12: «fjern pilaren bak») */ S.stm = stm; S.F = F; S.fd = fd; S.dm = dm; S.post1 = post; S.up = up; S.grn = grn; S.mo = mo; S.arr = arr; S.ed = ed; };


  /* ---------- Brendan (del 3, Opus 8.12): standarden i c3/br.js (G3C.br, hentet med G3C.DEPS) med Rayquazas sti og tider. Jazz 8.12: «Ta en runde med opus som fikser på bevegelsene og
     brendan sine animasjoner slik at gangen og alt blir bedre.» og «Det må være mening i bevegelser og hendelser.» Hva han gjør og hvorfor: work/raids3d/rayquaza/bevegelse.md.
     Skynder seg i regnet med hodet ned · går roligere når regnet stopper · ser bort på halen han går forbi · går saktere og løfter lykta når han ser hodet · stopper og snur seg mot det ·
     rykker til og tar et skritt bak når ringene tennes · stivner når øyet åpnes · rygger mens hodet reises over ham og holder armen opp · følger ham med blikket opp i himmelen · snur
     ansiktet bort og dekker det i smellet, og trykket dytter ham et skritt bak · senker armen og ser opp mot ham · kryper sammen og tar et skritt bak når brølet treffer.
     Tidene henger på hendelsene i Q (BRE: ringene, øyet, hodet, han er borte, nedslaget, trykket, lykta dør, kameraet er tilbake, brølet, navnet), så de flytter seg med dem. ---------- */
  const BRE = { rg: Q.SMELL + 0.12, ey: Q.EYE + 0.04, up: Q.B[0] + 0.42, gone: Q.B[2] + 0.3, sky: Q.B[2] + 1.0, hit: Q.LIFT + 0.03, push: Q.HIT2 + 0.02, calm: Q.LIFT + 2.39, back: Q.BACK - 0.39, roar: Q.ROAR + 0.3, roar2: Q.ROAR + 1.9, name: Q.NAME + 0.5 };
  const mkBrendan = (T, f, S) => { const TAIL = [8.6, 1.0, 6.4], SCAN = [PCX - 1, 6, PCZ + 3], RING = [PCX + 4, 2, PCZ + 7], RQH = t => t < Q.LIFT ? neckAt(0, t) : RHEAD;   /* halen, kveilen opp mot søylen, ringene og hodet hans */
    return X.br.make(T, f, { path: WP, s: WSH, height: BRH, turn: -70 * RAD,   /* hodet ligger 70° til høyre for stien når han stopper */
      steps: [[1, BRE.rg + 0.04, BRE.rg + 0.32, -0.15, 0.065, -6, 6], [0, BRE.up + 0.03, BRE.up + 0.53, -0.17, 0.065, 8, 12], [1, BRE.push + 0.02, BRE.push + 0.28, -0.29, 0.07, -6, 6], [0, BRE.roar + 0.03, BRE.roar + 0.3, -0.35, 0.07, -6, 6]],
      shift: [[BRE.rg, 0.42, -0.08], [BRE.up, 0.62, -0.08], [BRE.push, 0.36, -0.08], [BRE.roar, 0.34, -0.07]],
      act: { crouch: [[BRE.rg, 0.3], [BRE.ey, 0.14], [BRE.sky, 0.05], [BRE.hit, 0.5], [BRE.push, 0.78], [BRE.calm, 0.24], [BRE.back, 0.12], [BRE.roar, 0.62], [BRE.roar2, 0.42]],
        guard: [[BRE.up, 0.4], [BRE.gone, 0], [BRE.hit + 0.04, 1], [BRE.calm, 0], [BRE.roar + 0.02, 1], [BRE.name, 0.7]], flinch: [BRE.rg, BRE.hit, BRE.push, BRE.roar],
        lampUp: [[11.0, 0.6], [BRE.rg, 0]], lampIn: [[BRE.rg, 0.8], [BRE.rg + 0.94, 0.45], [BRE.gone, 0], [BRE.hit, 1], [BRE.calm, 0], [BRE.roar, 0.8]], lampLow: [[BRE.gone, 0.75], [BRE.hit, 0], [BRE.calm, 0.9], [BRE.roar, 0]] },
      gaze: [[-99, 'fram'], [8.3, TAIL, 0.5, 0.8], [9.4, 'fram', 0.5], [10.4, RQH, 0.9], [13.95, SCAN, 0.45, 0.7], [14.85, RQH, 0.5], [BRE.rg - 0.06, RING, 0.15, 0.6], [BRE.rg + 0.39, RQH, 0.3],
        [BRE.hit - 0.02, 'bort', 0.12], [BRE.calm - 0.02, RQH, 0.5], [BRE.roar, 'bort', 0.12], [BRE.name, RQH, 0.6, 0.6]],
      lamp: { G: S.wn, at: [0.128, 0.375, 0.15], scale: LSC, len: 0.0975 } }); };
  /* Vandreren og lykta */
  const wander = (S, t) => { const G = S.wn, w = wnAt(t), bob = 0.016 * sin(t * 6.6) * c01(w.v * 2), dd = len(sub([w.p[0], 0.4, w.p[2]], S.dm.slice(0, 3))), a = t - Q.LIFT, wd = S.post1 ? Math.exp(-max(0, a - 1.3) / 1.2) * sm5(a / 0.12) : 1 - sm5((S.dm[3] - dd + 0.6) / 1.6);
    const lookUp = sm5((t - Q.HERO) / 1.2) * (1 - sm5((t - Q.LIFT + 0.1) / 0.2)), rhit = hit(t, Q.ROAR + 0.3, 1.5) * sm5((t - Q.ROAR - 0.3) / 0.12), brace = S.post1 ? max(sm5(a / 0.15) * (1 - 0.6 * sm5((a - 3.5) / 3)), 0.4 + 0.5 * rhit) : 0;
    G.visible = !S.up; const yaw = Math.atan2(w.d[0], w.d[2]);
    if (S.br) { /* Brendan (del 3): gangen og skuespillet i mkBrendan (over); her bare lykta og fargene */
      const f = S.br; f.root.visible = !S.up; S.bk.act(S, t, { wet: wd });
      for (const c of G.children) c.visible = c === G.lamp || c === G.lampH;
      f.set('uMul', [0.5, 0.52, 0.56]);   /* mørk også i måneskinnet etter nedslaget: silhuett og lyskant mot dampen */ f.set('uKf', S.post1 ? MOON : S.F > 0.05 ? S.fd : nrm([-0.3, 0.8, 0.5])); }
    else { G.position.set(w.p[0], bob - 0.05 * brace, w.p[2]); G.rotation.set(0.06 * c01(w.v * 2) + 0.05 * wd - 0.16 * lookUp + 0.34 * brace, yaw, 0); G.scale.set(WSC, WSC * (1 - 0.14 * brace), WSC); }
    G.u.uWd.value.set(0.11, 0, S.post1 ? 0.16 : 0.05, 0.35 + 1.0 * wd + 0.9 * (S.rw || 0) + 1.2 * rhit); { const ph = WSH(t) * TAU / 0.52, k = c01(w.v * 2.5); G.legs[0].rotation.x = 0.55 * sin(ph) * k; G.legs[1].rotation.x = -0.55 * sin(ph) * k; G.arm.rotation.x = 0.45 * sin(ph) * k; }
    G.updateMatrix(); const lp = new S.T.Vector3(0.128, 0.3, 0.15).applyMatrix4(G.matrix);
    const out = S.post1 ? 0.12 + 0.88 * Math.exp(-max(0, t - Q.LIFT - 2.3) / 0.12) : 1, fk = (0.8 + 0.2 * X.noise(t, 5, 1.3) - wd * 0.3 * (0.5 + 0.5 * X.noise(t, 9, 7))) * out; S.lp = [lp.x, lp.y, lp.z]; S.lk = fk; G.u.uLp.value.copy(lp); G.u.uLc.value.set(1.5 * fk, 0.95 * fk, 0.45 * fk);
    for (const m of S.st) { m.uniforms.uFlP.value.copy(lp); m.uniforms.uFlK.value = 0.62 * fk; } if (S.FL) S.FL.uPl.value.set(lp.x, lp.y, lp.z, 1.0 * fk); if (S.BL) S.BL.uPl.value.set(lp.x, lp.y, lp.z, 0.2 * fk);   /* lykta lyser bare det som vender mot den, i ett trinn: med full styrke ble hele figuren oransje */ S.wd = wd; S.wp = w.p; };

  /* ---------- Skuespillet: målene er rene trinn i tiden med en grunn hver, og fjærene (X.follow) lager bevegelsen. Hodet leder, nakken følger. ---------- */
  const TGT = { lift: t => stp(t, Q.B[0]), lean: t => stp(t, Q.SETTLE + 0.25, Q.ROAR - 1.6), pre: t => stp(t, Q.ROAR - 1.6, Q.ROAR - 0.04), roar: t => t >= Q.ROAR ? (t < Q.NAME + 0.4 ? 1 : 0.7) : 0,
    jaw: t => t >= Q.ROAR - 0.045 ? (t < Q.NAME + 0.2 ? 1 : 0.16) : 0.3 * stp(t, Q.STAIR[3], Q.LIFT) + 0.1 * stp(t, Q.B[0] + 0.5, Q.B[1] + 1) };
  const SPG = { chg: X.follow(t => Q.STAIR.reduce((n, q) => n + (t >= q ? 0.25 : 0), 0), { f: 1.1, z: 0.9, t0: Q.STAIR[0] - 0.2 }), lift: X.follow(TGT.lift, { f: 0.5, z: 0.95, t0: Q.B[0] - 0.2 }), look: X.follow(TGT.lift, { f: 0.75, z: 0.85, t0: Q.B[0] - 0.2 }), lean: X.follow(TGT.lean, { f: 0.4, z: 1, t0: Q.SETTLE }), pre: X.follow(TGT.pre, { f: 0.7, z: 1, t0: Q.ROAR - 2.2 }),
    roar: X.follow(TGT.roar, { f: 1.6, z: 0.95, t0: Q.ROAR - 0.5 }), roar2: X.follow(TGT.roar, { f: 1.5, z: 0.42, t0: Q.ROAR - 0.5 }), neck: X.follow(TGT.roar, { f: 1.0, z: 1, t0: Q.ROAR - 0.5 }), jaw: X.follow(TGT.jaw, { f: 4, z: 0.9, t0: Q.B[0] }) };
  /* Jazz 8.12: «Så må den våkningen se litt mer langsom når han reiser hodet.» Hodet løftes over LIFTD sekunder (før: en fjær på rundt 1,2 s), og blikket finner oss etterpå */
  const LIFTD = 3.3, liftAt = t => sm5((t - Q.B[0] + 0.2) / LIFTD), lookAt = t => sm5((t - Q.B[0] - 0.5) / 2.0);
  const neckAt = (s, t) => { const sh = SH(t), mv = sm5((sh - M.rest) / 13), lf = liftAt(t) * (1 - mv), fw = PA.dir(sh, 0.6), q = PA.at(sh - max(0, s)), nk = Math.exp(-s * s / 150), nk2 = Math.exp(-(s - 13) * (s - 13) / 40), k = lf * (1.2 * nk - 2.6 * nk2) + max(0, -s);
    return [q[0] + fw[0] * k, q[1] + lf * (8.6 * nk + 0.5 * nk2), q[2] + fw[2] * k]; };   /* nakkens plass i løftet (til rusket som renner av); s < 0 = foran hodeleddet */
  const upCoil = p => { const dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, k = (1 - sm5((r - 5.5) / 3)) * (1 - sm5((p[1] - 34) / 6)); return nrm([dx / r * 0.75 * k, 1 - 0.4 * k, dz / r * 0.75 * k]); };
  /* armene: hviler langs kroppen, ut fra kroppen når hodet løftes, lagt bakover i fart, åpne i oppspillet og i brølet. Hver arm sin egen fjær. */
  const armT = t => { if (t >= Q.LIFT && !BLK()) { const wu = sm5((t - Q.ROAR + 1.6) / 0.9), dr = 0.04 * X.noise(t, 31, 0.3); return t >= Q.ROAR ? (t < Q.NAME + 0.4 ? [-0.2, 0.4, 0.3] : [0.1, 0.3, 0.6]) : mix3([0.3 + dr, 0.15, 0.9 - dr], [0.42, 0.05, 1.35], wu); }
    if (NYF() && t >= Q.OVER && t < Q.LIFT) { const fa = sm5((abs(spdU(t)) - 10) / 40), cq = Q.STAIR.reduce((n, q) => n + (t >= q ? 0.25 : 0), 0), dr = 0.05 * X.noise(t, 31, 0.3); return mix3(mix3([0.3 + dr, 0.15, 0.9 - dr], [0.45, 0.1, 1.45], cq), [1.25, -0.1, 0.1], fa); }
    const v = abs(speed(t)), fast = sm5((v - 6) / 30), sl = t < Q.B[0] ? 1 : 0, lift = t >= Q.B[0] && t < Q.LIFT ? 1 : 0, top = stp(t, Q.UP - 1, Q.LIFT), post = t >= Q.LIFT ? 1 : 0, ro = t >= Q.ROAR ? 1 : 0, wu = stp(t, Q.ROAR - 1.6, Q.ROAR), cq = top * Q.STAIR.reduce((n, q) => n + (t >= q ? 0.25 : 0), 0), dr = 0.04 * X.noise(t, 31, 0.3);   /* cq: armene trekkes inn for hvert ladetrinn høyt oppe */
    return [1.2 * fast * (1 - top) + 0.5 * (1 - lift) * (1 - post) + 0.45 * post - 0.2 * top + dr, 0.25 * lift * (1 - fast) - 0.7 * sl - 0.5 * top * (1 - fast) - 0.95 * post - 0.2 * wu + 0.55 * ro * post - 0.35 * cq, -0.4 * (1 - fast) * (1 - post) - 0.75 * post - 0.25 * wu + 0.45 * ro * post - 0.4 * cq - dr]; };   /* del 3: armene trekkes inn i oppspillet og slås ut med klørne i brølet */
  const ARM = [X.follow(armT, { f: 1.6, z: 0.6, t0: 0 }), X.follow(armT, { f: 1.3, z: 0.65, t0: 0 })];
  /* finnene: flate når han sover og i fart · halvt ute når han våkner og i henget · reist som luftbrems når han bremser over uværet · ett trinn ut for hvert ladetrinn (silhuetten blir større) ·
     flate i stupet · halvt ute i støvet · lagt inn i innpusten og slått helt ut i brølet */
  const finT = t => { if (t < Q.B[0]) return 1.0; if (t < Q.LIFT) { if (NYF() && t >= Q.OVER) { const v = abs(spdU(t)), cq = Q.STAIR.reduce((n, q) => n + (t >= q ? 0.25 : 0), 0); return t > Q.LIFT - 0.55 ? 1.2 : v > 55 ? 1.2 : t < Q.BRK + 3.7 ? 0.62 : mix(0.95, 0.4, cq); } return mix(0.75, 1.2, sm5((abs(speed(t)) - 6) / 30)); }
    return t < Q.ROAR - 1.6 ? 0.85 : t < Q.ROAR - 0.04 ? 1.05 : t < Q.NAME + 0.4 ? 0.12 : 0.5; };
  const FIN = X.follow(finT, { f: 1.5, z: 0.62, t0: 0 });
  const arms = (S, sn, t) => { const rg = sn.rg, T = S.T; [1, -1].forEach((sd, i) => { const n = sd > 0 ? 'L' : 'R', a = G3D.dbArm384 ? G3D.dbArm384(t, i) : ARM[i](t);   /* G3D.dbArm384 = (t, arm) => [3 vinkler]: feilsøking av armene */ rg.rot(n + 'Arm', new T.Vector3(0, sd, 0), a[0]).rot(n + 'Arm', new T.Vector3(0, 0, sd), a[1]); rg.rot(n + 'ForeArm', new T.Vector3(0, sd, 0), a[2]); }); };
  /* Del 1 (til nedslaget): hvilen, løftet, toget rundt søylen og opp, og oppspillet høyt oppe. Kroppen ligger på PA bak hodet. I hvilen puster kveilen; i fart er
     kroppen på banen (ingen bølger: den er en pil); når han henger, går en langsom bølge bakover, og halen lever. */
  const actA = (S, t) => { if (NYF() && t >= Q.OVER) return actU(S, t); const f = S.f, sh = SH(t), mv = sm5((sh - M.rest) / 13), lf = liftAt(t) * (1 - mv), lk = lookAt(t) * (1 - mv), w = wnAt(t), fw = PA.dir(sh, 0.6), br = 0.045 * (1 - mv), hg = sm5((t - Q.TOP + 1.2) / 1.4), cg = t > Q.STAIR[0] - 0.2 ? SPG.chg(t) : 0, dv = 1 - sm5((t - Q.LIFT + 0.72) / 0.3);
    const cl = s => { const u = sh - s, p = PA.at(u), dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, onC = (1 - sm5((r - 5.2) / 2)) * c01(s / 6), b = br * onC * sin(TAU * 0.21 * t - s * 0.045);
      const nk = Math.exp(-s * s / 150), nk2 = Math.exp(-(s - 13) * (s - 13) / 40), tl = (0.5 + 0.5 * sin(TAU * 0.11 * t + 1)) * 0.05 * (1 - mv) * sm5((s - LCH + 14) / 12);
      let q = [p[0] + dx / r * b - fw[0] * (2.6 * lf * nk2) + fw[0] * 1.2 * lf * nk - tl * 1.2, p[1] + 8.6 * lf * nk + 0.5 * lf * nk2, p[2] + dz / r * b - fw[2] * (2.6 * lf * nk2) + fw[2] * 1.2 * lf * nk + tl * 0.6];
      if (hg > 0) { /* høyt oppe (del 3, Opus 8.12; Jazz: «i lufta så er bevegelsene veldig unaturlig og rar»): han svømmer i lufta som en ål. Bølgen ligger i sløyfas plan (før lå den mest langs kameraets
           blikk og syntes ikke), vandrer fra hodet mot halen og vokser bakover (research: A = 0,069 L ved halen, hodet 6 %, λ = 0,6 L; 0,18 Hz, forsterket fra √L). Ladningen strammer kroppen trinn for trinn
           (bølgen dør), og nakken trekkes inn i en S med hodet tilbake (oppspillet: 7 enheter, holdt og strammet litt til), som slippes når han stuper. */
        const tg = PA.dir(u, 0.6), wl = nrm(cross(tg, [0, 0, 1])), e = hg * dv * (1 - 0.85 * cg), A = 1.4 * 0.069 * LCH * Math.exp(2.76 * (s / LCH - 1)) * e, b1 = A * sin(TAU * (s / (0.6 * LCH) - 0.18 * t));   /* 1,4 ganger researchens utslag: med det fysiske tallet syntes bølgen for lite på telefonen */
        const nn = hg * (cg + 0.15 * sm5((t - Q.STAIR[3]) / 0.5)) * (1 - sm5((t - Q.LIFT + 0.53) / 0.12)) * 9, k1 = nn * Math.exp(-s * s / 120), k2 = nn * 0.8 * sin(PI * s / 20) * Math.exp(-s * s / 500);
        q = [q[0] + wl[0] * (b1 + k2) - fw[0] * k1, q[1] + wl[1] * (b1 + k2) - fw[1] * k1, q[2] + wl[2] * (b1 + k2) - fw[2] * k1]; }
      return q; };
    const eye = t > Q.TOP - 1 ? [PCX, 0, PCZ] : [w.p[0], 0.9, w.p[2]];
    /* blikket mot treneren i løftet dreies som en vinkel (ikke en blanding av to retninger, som slo over på et øyeblikk når de sto langt fra hverandre) */
    let lookP = eye, lookW = 0.75 * sm5((t - Q.STAIR[0] + 0.4) / 1.0); if (t <= Q.TOP - 1) { const p0 = cl(0), fe = nrm(sub(p0, cl(S.sn.sig[1]))), ld = nrm(sub(eye, p0)), k = HD() ? (0.5 + 0.12 * sm5((t - Q.B[1] - 1.3) / 1.0)) * lk * (1 - sm5((t - Q.B[2] + 0.9) / 2.4)) : 0.5 * lk * (1 - sm5((t - Q.B[2] + 1.1) / 1.8)), slr = (a, b, w) => { const om = Math.acos(max(-1, min(1, dot(a, b)))); return om < 1e-3 || w < 1e-4 ? a : nrm(add(mul(a, sin((1 - w) * om)), mul(b, sin(w * om)))); };
      /* hodet leder inn i svingen når han glir i gang og skrur seg opp (del 3): det ser 7 enheter fram langs banen, så vendingen starter før kroppen svinger (før: 130–280 grader/s rett etter hvilen) */
      const wA = 0.6 * sm5((sh - M.rest - 2) / 8) * (1 - sm5((t - Q.A1 + 1) / 1.5)), la = nrm(sub(PA.at(sh + 7), p0)), d2 = slr(slr(fe, la, wA), ld, k);
      if (k > 1e-4 || wA > 1e-4) { lookP = add(p0, mul(d2, 12)); lookW = 1; } else lookW = 0; }   /* uten blikk: hodet langs banen */
    S.sn.pose(cl, { upAt: upCoil, upW: 0.5, look: lookP, lookW, hup: t > Q.TOP - 1 ? null : [0, 1, 0] }); arms(S, S.sn, t);
    S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * (0.04 + 0.6 * max(0, SPG.jaw(t))));
    f.eye(0, t < Q.EYE ? 0.5 : t < Q.EYE + 0.1 ? 0.75 : 0, t < Q.EYE ? 0.1 : 0.95); };
  /* Del 2 (etter nedslaget): kveilet rundt stumpen, nakken i en S over toppen. Han legger seg til rette mens dampen står, bøyer seg ned mot oss, trekker seg tilbake
     (oppspillet: silhuetten blir større og holdes) og brøler. */
  const REIS = t => X.fx ? 1 - sm5((t - Q.BACK - 0.15) / 3.0) : 0;   /* runde 15: 1 = hodet nede i støvet, 0 = reist */
  const SHB = t => MBs.rest - (X.fx ? 4.5 * (1 - sm5((t - Q.BACK + 1.4) / 3.6)) : 0);   /* han ligger i ro når kameraet er tilbake */
  const RDIR = nrm([0.94, 0, 0.34]);
  const BLK = () => /blokk/.test(alt());
  /* sa32 (Jazz 15.12: «Rayquaza sitt hode må se mer nedover. Set rart ut å se undersiden»): blikket går lavere i løftet, i brølet og i Mega-ringen, så vi ser ansiktet og ikke haka. 'ghode' gir vinklene fra før */
  const HD = () => !/ghode/.test(alt());
  const actB = (S, t) => { const ny = !BLK(), f = S.f, sh = SHB(t), w = wnAt(t), h0 = PB.at(sh), to = nrm([w.p[0] - h0[0], 0, w.p[2] - h0[2]]), le = SPG.lean(t), pre = SPG.pre(t), rr = ny ? SPG.roar2(t) : SPG.roar(t), nkR = SPG.neck(t), br = ny ? 0.12 + 0.2 * c01(pre) * (1 - c01(nkR)) : 0.12, ra = t - Q.ROAR;   /* innpusten: kveilen fylles før brølet */
    const cl = s => { const u = sh - s, p = PB.at(u), dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, onC = (1 - sm5((r - 5.2) / 2)) * c01(s / 6), b = br * onC * sin(TAU * 0.2 * t - s * 0.045), nk = Math.exp(-s * s / 170), nh = Math.exp(-s * s / 50), nk2 = Math.exp(-(s - 14) * (s - 14) / 50);
      /* del 3 (Opus 8.12; Jazz: «Rett før brølet blir det også veldig unaturlig, og plutselig rare bevegelser til høyre»): svaien til siden er borte (den hadde ingen grunn). Han puster tungt etter
         stupet (rolig og dypt, og roligere etter hvert), nikker ned mot treneren når ringene tennes, og spiller opp stort: brystet løftes, nakken trekkes bak og opp i en høy S (hodet 3,5 opp og
         2,5 tilbake), holdes med et sakte innpust, og brølet kaster hodet fram og litt ned mot oss. Et skjelv går ned gjennom kroppen når brølet starter. */
      const bp = 0.32 * Math.exp(-max(0, t - Q.BACK) / 2.2) * (1 - c01(pre)) * sin(PI * 0.4 * (t - Q.BACK)) ** 2;
      /* runde 14: brølet går som en bølge bakover gjennom kroppen (48 enheter/s, så halen svarer over et sekund etter hodet), svulmer kveilen og dør ut over et par sekunder. Før: et skjelv som startet i hele kroppen på samme bilde.
         I holdet skjelver nakken svakt (under 3 Hz), og halen på gulvet krummer seg sakte: holdet lever. */
      const wa = ra - s / 48, wv = ny ? (wa > 0 ? 0.62 * Math.exp(-wa / 0.85) * sin(TAU * 1.25 * wa) * c01((s - 5) / 9) * (1 - sm5((s - 24) / 14)) : 0) : 0, sk = ny ? -0.5 * wv + 0.07 * c01(pre) * (1 - c01(nkR)) * sin(TAU * 2.6 * t) * nh : 0.25 * sm5(ra / 0.05) * Math.exp(-max(0, ra) / 0.7) * sin(TAU * (5 * ra - s / 22)) * c01((s - 6) / 10);
      const tlK = ny ? sm5((s - LCH + 16) / 12) * (0.5 * c01(pre) * (1 - c01(nkR)) * sin(TAU * 0.32 * t) + 0.9 * (wa > 0 ? Math.exp(-wa / 0.6) * sin(TAU * 1.6 * wa) : 0)) : 0;
      const rs = REIS(t), fwd = -1.6 * rs * nk + 1.0 * le * nk - pre * (1.0 * nk + 1.5 * nh) + rr * (3.0 * nh + 1.2 * (nk - nh)) + 0.6 * nkR * (nk - nh), dwn = rs * (7.4 * nk + 1.2 * nk2) + 1.4 * le * nk - pre * (2.0 * nk + 1.5 * nh) - bp * nk + rr * 1.2 * nh - 0.4 * nkR * (nk - nh) + sk;
      return [p[0] + dx / r * b + to[0] * fwd + RDIR[0] * tlK, p[1] - dwn, p[2] + dz / r * b + to[2] * fwd + RDIR[2] * tlK]; };
    const lk = mix3([w.p[0], 1.2, w.p[2]], HD() ? [-4.3, -4, 13] : [-4.7, 4.5, 14.5], c01(0.2 * pre + 0.8 * c01(nkR)));   /* blikket: ned på treneren, og så løftet mot oss i brølet, så gapet synes fra kameraet i det vide bildet */
    S.sn.pose(cl, { upAt: upCoil, upW: 0.5, look: lk, lookW: 0.9, hup: [0, 1, 0] }); arms(S, S.sn, t);
    S.rw = t >= Q.ROAR - 0.045 ? c01(SPG.jaw(t)) : 0; S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * (0.04 + 0.8 * max(0, SPG.jaw(t))));
    f.eye(0, 0, 0.95); };


  /* ================= RUNDE 14 (Fable 11.12): FLUKTEN OVER UVÆRET =================
     Gjennomgangen 10.12, punkt 2 og «Flukten»: i elleve sekunder var han en prikk sett nedenfra, og høyt oppe gled han i en vannrett krok der bølgen ikke rakk å bli en bølge.
     Nå klipper vi opp til ham idet han går gjennom dekket (Q.OVER): kameraet står på et stativ over skyhavet, i måneskinnet, stedet ingen ser fra bakken. Uværet lyser innenfra
     under oss, han bryter dekket rett foran månen (Q.BRK) med en søyle av sky etter seg, bremser, og trer seg inn i en loddrett S, slik han står i lufta i spillene
     (bevegelse_kort.md: «den samme loddrette S-en, men halen henger fritt»). Der HENGER han mens verden lever (Placidusax), og en bølge vandrer bakover gjennom kroppen
     (0,42 Hz: minst halvannen svingning før ladningen). Halen leter på egen hånd til første ladetrinn, da låser den seg. For hvert av låtas fire trinn kryper lyn fra
     skydekket opp i halen, og ringene går fra gull til grønt ett trinn: han trekker uværet opp i seg, og det er DET han slår ned med (derfor er uværet slutt etterpå).
     Nakken trekkes opp og tilbake i en S over fire–fem ledd og holdes med et skjelv (kobraen, fromsoft_bevegelse.md 11), og han stuper ut av bildet.
     Nøkkelen 'prikk' i G3D.alt[384] gir flukten slik den var (ett bilde rett opp til 37,3, og kroken foran månen). */
  const YD = 330, HC = [PCX, YD + 130, PCZ], MOH = nrm([MOON[0], 0, MOON[2]]), ME = [-MOH[2], 0, MOH[0]];   /* toppen av skydekket · midten av henget (rett over tårnet) · mot månen langs bakken · tvers på (høyre i bildet når vi ser mot månen) */
  const hp = (e, y, n) => [HC[0] + ME[0] * e - MOH[0] * (n || 0), HC[1] + y, HC[2] + ME[2] * e - MOH[2] * (n || 0)];   /* e: til høyre i bildet · y: opp · n: mot kameraet */
  /* PU: rett opp gjennom dekket, og inn i S-en: halen nederst, to buer, og hodet øverst, bøyd fram og ned mot oss. Etter henget: stupet, fram over og rett ned i øyet. */
  const WU = [], MU = {}; const wu = (q, name) => { WU.push(hp(q[0], q[1], q[2])); if (name) MU[name] = WU.length - 1; };
  [[0, -330], [0.2, -230]].forEach(q => wu(q)); wu([0.3, -130], 'deck'); [[0.8, -100], [0, -72], [-3, -57], [-6.5, -44], [-4, -33], [4.5, -23], [9, -12], [5, -1], [-4.5, 8], [-8, 18], [-3, 26], [2, 28.5, 5]].forEach(q => wu(q)); wu([3.5, 26.5, 9], 'hang');
  [[4, 21, 12.5], [3.4, 8, 15], [2, -30, 14.5], [0.6, -130, 10], [0, -330, 4], [0, -480, 0]].forEach(q => wu(q));
  const PU = mkPath(WU), sDK = PU.sk[MU.deck], sHG = PU.sk[MU.hang], DU = sHG - sDK;
  /* farten: 80 enheter/s gjennom dekket (190 m kropp bruker et snaut sekund på å komme opp), og så bremsen, som er det tunge (fromsoft_bevegelse.md «Drager og vinger»). Han henger fra rundt 36,5. */
  const SHU = mono([[Q.OVER, sDK - 32, 80], [Q.BRK, sDK, 80], [Q.BRK + 1.05, sDK + 0.39 * DU], [Q.BRK + 2.05, sDK + 0.69 * DU], [Q.BRK + 3.05, sDK + 0.905 * DU], [Q.BRK + 4.05, sHG - 3, 7], [Q.BRK + 5.0, sHG - 0.4, 0.7], [Q.STAIR[0], sHG, 0], [Q.LIFT - 0.72, sHG, 0], [Q.LIFT - 0.5, sHG + 0.8, 10], [Q.LIFT - 0.34, sHG + 62, 430], [Q.LIFT, sHG + 205], [Q.LEN + 2, sHG + 210, 0]]);
  const spdU = t => (SHU(t + 0.02) - SHU(t - 0.02)) / 0.04;
  /* lynet som kryper fra dekket opp i ham, per ladetrinn: hvor i dekket det starter (foran kameraet i henget, bak ham), og hvilket ledd det når */
  const JET = Q.STAIR.map((q, i) => Array.from({ length: 2 }, (_, j) => { const sd = j === 2 ? 0.2 : (i + j) % 2 ? 1 : -1, d = 380 + 300 * rnd(i * 3 + j, 502), s = sd * (100 + 230 * rnd(i * 3 + j, 503)); return { o: [HC[0] + MOH[0] * d + ME[0] * s, YD + 2, HC[2] + MOH[2] * d + ME[2] * s], j: 1 + 2 * j + (i % 2) }; }));
  const stepK = t => { let k = 0, n = -1; Q.STAIR.forEach((q, i) => { const a = t - q; if (a >= 0) { k = a < 0.034 ? 1 : 0.55 * Math.exp(-(a - 0.034) / 0.3); n = i; } }); return [k, n]; };
  /* lynet inne i dekket: fire myke felt [x, z, radius, styrke]. To flakker sakte et sted i skyhavet (under ett blink i sekundet per felt), og to er der ladetrinnets lyn starter. Uværet tappes for hvert trinn. */
  const deckL = t => { const out = [], dry = 1 - 0.88 * sm5((t - Q.STAIR[0]) / (Q.STAIR[3] - Q.STAIR[0] + 0.4)), st = stepK(t);
    for (let i = 0; i < 2; i++) { const T0 = [2.3, 3.1][i], n = floor((t + 7.3 * i) / T0), a = (t + 7.3 * i) - n * T0, d = 280 + 800 * rnd(n, 300 + i), s = (rnd(n, 310 + i) - 0.5) * 900, k = a < 0.08 ? a / 0.08 : Math.exp(-(a - 0.08) / 0.5);
      out.push([HC[0] + MOH[0] * d + ME[0] * s, HC[2] + MOH[2] * d + ME[2] * s, 110 + 150 * rnd(n, 320 + i), 0.26 * k * dry * (0.45 + 0.55 * rnd(n, 330 + i))]); }
    for (let j = 0; j < 2; j++) { const q = st[1] >= 0 ? JET[st[1]][j] : null; out.push(q ? [q.o[0], q.o[2], 120, 0.6 * st[0]] : [0, 0, 1, 0]); } return out; };
  /* Skydekket sett ovenfra (3D, mykt): et hav av skytopper i måneskinnet, mørke daler, og uværet som lyser innenfra (uLg) med årer som kryper (edderkopplyn). uHl: hullet han kom gjennom
     (stormens øye sett ovenfra: mørkt ned), uRw: ringen som går ut i skytoppene fra gjennombruddet (radius, bredde, styrke), uGd: gullet fra ringene hans under dekket rett før han bryter det. */
  const DKF = `varying vec3 vW; uniform vec4 uLg[4]; uniform vec4 uHl, uRw, uGd; uniform vec3 uMoon, uJc; uniform float uDk;
${CO}
float dh(vec2 w){ return fbm(w + .8 * vec2(vn(w * .5 + 3.), vn(w * .5 + 11.))); }
void main(){ vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW); vec2 w0 = vW.xz * .0042 + vec2(uTime * .0016, uTime * .0009);
  float h0 = dh(w0); vec2 w = w0 + V.xz / max(V.y, .16) * .03 * (h0 - .5);   /* toppene skyves mot oss: litt dybde i en flat flate */
  float h = dh(w), hx = dh(w + vec2(.03, 0.)), hz = dh(w + vec2(0., .03)); vec3 N = normalize(vec3((h - hx) * 9., 1., (h - hz) * 9.));
  float dl = max(dot(N, uMoon), 0.), bil = smoothstep(.28, .7, h), fine = fbm(w * 5.5 + 3.), back = max(dot(normalize(uMoon.xz), -normalize(V.xz)), 0.);
  vec3 col = mix(vec3(.011, .016, .034), vec3(.046, .058, .1), bil) * (.78 + .44 * fine);
  col += vec3(.24, .29, .43) * pow(dl, 1.3) * (.25 + .75 * bil) * uDk;
  col += vec3(.4, .48, .7) * pow(1. - max(dot(N, V), 0.), 2.5) * back * .22 * bil * uDk;   /* motlyset: toppene får en kant når vi ser mot månen */
  for (int i = 0; i < 4; i++) { vec4 L = uLg[i]; if (L.w <= 0.) continue; float d = length(vW.xz - L.xy) / L.z, g = exp(-d * d), vein = 1. - smoothstep(0., .07, abs(fbm(vW.xz * .028 + float(i) * 7.3) - .5));
    col += uJc * L.w * (g * (.3 + .7 * (1. - bil)) + vein * exp(-d * d * .35) * .55); }
  float dq = length(vW.xz - uHl.xy);
  col += vec3(.95, .62, .2) * uGd.w * exp(-pow(length(vW.xz - uGd.xy) / uGd.z, 2.)) * (.15 + .85 * (1. - bil)) * (.5 + fine);
  if (uHl.z > .01) { float hn = (fbm(vW.xz * .1 + 5.) - .5) * uHl.z * .7, ho = 1. - smoothstep(uHl.z * .5 + hn, uHl.z + hn, dq);
    col += vec3(.3, .36, .5) * uDk * (1. - smoothstep(uHl.z, uHl.z * 1.7, dq)) * (1. - ho) * .55; col = mix(col, vec3(.003, .005, .012), ho * uHl.w); }
  float rw = exp(-pow((dq - uRw.x) / uRw.y, 2.)) * uRw.z; col += vec3(.16, .2, .3) * rw * uDk * (.4 + .9 * fine); col *= 1. - .5 * exp(-pow((dq - uRw.x + uRw.y * 1.7) / uRw.y, 2.)) * uRw.z;
  col = mix(col, vec3(.05, .064, .11) * (1. + 1.1 * back * uDk), smoothstep(260., 2700., dist) * .93);   /* disen: skyhavet går over i en myk, månelys rand mot horisonten, ingen hard strek */
  gl_FragColor = vec4(col, 1.); }`;
  /* Skytoppene (3D, mykt): ekte kupler som stikker opp av dekket, så skyhavet har omriss og dybde og ikke leses som en vannflate. Mørke med en sølvkant mot månen. */
  const HMV = `varying vec3 vW, vN;
float hs3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vq(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hs3(i), hs3(i + vec3(1., 0., 0.)), f.x), mix(hs3(i + vec3(0., 1., 0.)), hs3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hs3(i + vec3(0., 0., 1.)), hs3(i + vec3(1., 0., 1.)), f.x), mix(hs3(i + vec3(0., 1., 1.)), hs3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
void main(){ vec3 sd = vec3(instanceMatrix[3].x, 0., instanceMatrix[3].z) * .017, n0 = normalize(position); float b = vq(n0 * 1.9 + sd) * .62 + vq(n0 * 4.3 + sd * 2.) * .3; vec3 p = n0 * (.72 + .56 * b);
  vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * n0); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const HMF = `varying vec3 vW, vN; uniform vec4 uLg[4]; uniform vec3 uMoon, uJc; uniform float uDk;
${CO}
void main(){ vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW), n = fbm(vW.xz * .05 + vW.y * .04), fine = fbm(vW.xz * .17 + vW.y * .1 + 7.);
  vec3 N = normalize(normalize(vN) + .55 * vec3(n - .5, .2 * (fine - .5), fine - .5)); float dl = max(dot(N, uMoon), 0.), top = smoothstep(-.25, .85, N.y), back = max(dot(normalize(uMoon.xz), -normalize(V.xz)), 0.);
  vec3 col = mix(vec3(.011, .016, .034), vec3(.04, .05, .088), top) * (.8 + .4 * fine);
  col += vec3(.17, .21, .32) * pow(dl, 1.5) * uDk; col += vec3(.44, .53, .78) * pow(1. - max(dot(N, V), 0.), 4.) * (1. - .8 * N.y * N.y) * back * .55 * uDk;   /* sølvkanten: bare i randen av kuplene, ikke på de flate toppene */
  for (int i = 0; i < 4; i++) { vec4 L = uLg[i]; if (L.w <= 0.) continue; float d = length(vW.xz - L.xy) / L.z; col += uJc * L.w * exp(-d * d) * (.75 - .45 * N.y); }
  vec3 hzc = vec3(.05, .064, .11) * (1. + 1.1 * back * uDk); col = mix(col, hzc * .8, .5 * pow(1. - max(dot(normalize(vN), V), 0.), 3.));   /* omrisset går mot disen bak: mykere kant */
  col = mix(col, hzc, smoothstep(260., 2700., dist) * .93);
  gl_FragColor = vec4(col, 1.); }`;
  /* ---------- SLØR (3D, mykt): sky, damp og støv som få, store flak med form i stedet for runde dotter (gjennomgangen: «røyk og plask som bomull»). Hvert flak er revet i kanten av støy,
     har en mørk kjerne og lyser mot lyset (uLt) og i den tynne kanten, ruller sakte og vokser. Banen er en ren funksjon av tiden: fart som dør (uDrag), løft eller synk (aR.w), tyngde og vind.
     init(i) gir { p, v, b: fødsel, l: levetid, z: størrelse, rot, rs: rulling, asp: høyde mot bredde, lift }. Farget i lag med forhåndsganget alfa, aldri lagt sammen til hvitt. ---------- */
  const VLV = `attribute vec3 aP, aV; attribute vec4 aS, aR; varying vec2 vQ, vL; varying vec4 vK; varying vec3 vW; varying float vBk; uniform float uTime, uT0, uG, uDrag, uA, uFd, uNear, uLoop, uPm; uniform vec2 uSz; uniform vec3 uLt, uWind;
void main(){ float tau = uLoop > .5 ? mod(uTime + aS.y, aS.z) : uTime - uT0 - aS.y, k = tau / aS.z, tp = max(tau, 0.), e = uDrag > 0. ? (1. - exp(-uDrag * tp)) / uDrag : tp;
  vec3 p = uPm > .5 ? aP + aV * tau * (1. - uDrag * clamp(k, 0., 1.) * .5) + vec3(0., -.5 * uG * tau * tau, 0.) + uWind * tau * tau : aP + aV * e + vec3(0., aR.w * tp - .5 * uG * tp * tp, 0.) + uWind * tp; vW = p; vec4 mv = viewMatrix * vec4(p, 1.);
  float sz = aS.w * mix(uSz.x, uSz.y, clamp(k, 0., 1.)), an = aR.x + aR.y * tp, c = cos(an), s = sin(an); vec2 q = position.xy * 2., r = vec2(q.x * c - q.y * s, q.x * s + q.y * c) * vec2(1., aR.z);
  mv.xy += r * sz; gl_Position = projectionMatrix * mv; vQ = q; vec3 lv = mat3(viewMatrix) * uLt; vec2 l2 = normalize(lv.xy + vec2(1e-4)); vL = vec2(l2.x * c + l2.y * s, -l2.x * s + l2.y * c); vBk = max(-lv.z, 0.);
  float nr = uNear > 0. ? smoothstep(uNear, uNear * 2., -mv.z) : 1.; vK = vec4(k, aS.x, smoothstep(0., .1, k) * (1. - smoothstep(uFd, 1., k)) * uA * nr, tp);
  if (k < 0. || k > 1.) gl_Position = vec4(2., 2., 2., 1.); }`;
  const VLF = `varying vec2 vQ, vL; varying vec4 vK; varying vec3 vW; varying float vBk; uniform vec3 uC0, uC1;
${CO}
void main(){ float r2 = dot(vQ, vQ); if (r2 > 1.) discard; vec2 w = vQ * 1.35 + vK.y * 37.;
  float n = fbm(w + vec2(0., vK.w * .05)), n2 = vn(w * 3.3 + 5. - vK.w * .08), d = (1. - r2) * (.22 + 1.5 * n) - .42 * n2 * (.3 + .7 * r2), a = smoothstep(.26, .64, d); if (a < .004) discard;
  float lit = clamp(.5 + .8 * dot(vQ, vL), 0., 1.), core = smoothstep(.42, 1.05, d);
  float thin = 1. - smoothstep(.26, .56, d); vec3 c = mix(uC1, uC0, clamp(lit * (1. - .6 * core) * (1. - .7 * vBk) + thin * (.3 + .6 * vBk), 0., 1.)); a *= vK.z;   /* mot lyset (vBk): mørk kropp, og lyset slipper gjennom i den tynne kanten */
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)) * a, a); }`;
  const mkVeil = (T, n, init, o) => { o = o || {}; const g = new T.InstancedBufferGeometry(), P = new Float32Array(n * 3), V = new Float32Array(n * 3), A = new Float32Array(n * 4), R = new Float32Array(n * 4);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (let i = 0; i < n; i++) { const q = init(i); P.set(q.p, i * 3); V.set(q.v || [0, 0, 0], i * 3); A.set([q.s == null ? rnd(i, 77) : q.s, q.b || 0, q.l || 3, q.z || 4], i * 4); R.set([q.rot == null ? rnd(i, 78) * TAU : q.rot, q.rs || 0, q.asp || 1, q.lift || 0], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(R, 4)); g.instanceCount = n;
    const u = { uT0: K.uv(o.t0 || 0), uPm: K.uv(o.pm ? 1 : 0), uPx: K.uv(0), uLoop: K.uv(o.loop ? 1 : 0), uG: K.uv(o.g || 0), uDrag: K.uv(o.drag || 0), uA: K.uv(o.a == null ? 1 : o.a), uFd: K.uv(o.fd == null ? 0.5 : o.fd), uNear: K.uv(o.near || 0), uSz: K.uv(new T.Vector2(o.sz0 == null ? 1 : o.sz0, o.sz1 == null ? 1 : o.sz1)),
      uLt: K.uv(new T.Vector3(...(o.lt || MOON))), uWind: K.uv(new T.Vector3(...(o.wind || [0, 0, 0]))), uC0: K.uv(K.u3(o.c0 || '#8c9ab8')), uC1: K.uv(K.u3(o.c1 || '#1a2030')) }; if (o.dk) u.uC1.value.multiplyScalar(o.dk);
    const m = new T.Mesh(g, K.shader(VLV, VLF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = o.order == null ? 6 : o.order; m.u = u; return m; };
  /* ptsV: et av de gamle røyksystemene (K.pts: runde, myke dotter) som slør i stedet, med de samme banene og tidene. q = { step: hver n-te, k: størrelsen, asp(i), rot(i), rs, a }.
     Gjennomgangen 10.12, punkt 3: «støvet … er store, myke kuler». Nøkkelen 'kuler' i G3D.alt[384] gir dottene, krusedullene på himmelen og de hvite strekene i brølet tilbake. */
  const KUL = () => /kuler/.test(alt());
  const ptsV = (T, n, init, o, q) => { if (KUL()) return K.pts(n, init, o); q = q || {}; const st = q.step || 3;
    return mkVeil(T, Math.ceil(n / st), i => { const e = init(i * st); return { p: e.p, v: e.v, s: e.s, b: e.b, l: e.l, z: (e.z || 1) * (q.k || 0.6), rs: (rnd(i, 911) - 0.5) * (q.rs == null ? 0.5 : q.rs), asp: q.asp ? q.asp(i) : 0.8 + 0.5 * rnd(i, 912), rot: q.rot ? q.rot(i) : null }; },
      { t0: o.t0 == null ? -1e5 : o.t0, loop: o.loop, g: o.g, drag: o.drag, pm: 1, a: min(1, (o.a == null ? 1 : o.a) * (q.a || 1.2)), fd: o.fade == null ? 0.7 : o.fade, near: o.near, sz0: o.sz0, sz1: o.sz1, c0: o.c[0], c1: o.c[2], dk: q.dk == null ? 0.4 : q.dk, order: 6 }); };
  /* Lyn med form (research is_sno_vind_lyn.md 24–26): kanalen er rette stykker med knekk på 16° ± 11,5°, bare det første slaget har grener, og kanalen blir stående som form mens gløden dør.
     Samme frø gir samme lyn i hvert bilde. lyn2 tar to punkter i verden, så lynet står i rommet når kameraet flytter seg. */
  const lynPts = (x0, y0, x1, y1, seed, sg) => { const L = Math.hypot(x1 - x0, y1 - y0), n = max(3, Math.round(L / (sg || 16))), pts = [[x0, y0]]; let x = x0, y = y0;
    for (let i = 1; i < n; i++) { const rem = n - i, tx = Math.atan2(y1 - y, x1 - x), dv = (16 + 13.8 * (rnd(i, seed) * 2 - 1)) * RAD * (rnd(i, seed + 1) < 0.5 ? -1 : 1) * min(1, rem / 2.2), st = Math.hypot(x1 - x, y1 - y) / rem * (0.7 + 0.6 * rnd(i, seed + 2)); x += cos(tx + dv) * st; y += sin(tx + dv) * st; pts.push([x, y]); }
    pts.push([x1, y1]); return pts; };
  const lynDraw = (pts, w, col, core, a, gl) => { const g = C.g; if (a <= 0.01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'miter'; g.lineCap = 'butt'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    if (gl > 0) { g.strokeStyle = col; g.globalAlpha = c01(a * 0.2 * gl); g.lineWidth = w * 6; g.stroke(); g.globalAlpha = c01(a * 0.5 * gl); g.lineWidth = w * 2.4; g.stroke(); } g.strokeStyle = core; g.globalAlpha = c01(a); g.lineWidth = w; g.stroke(); g.restore(); };
  const lyn2 = (p0, p1, o) => { const A = K.proj(p0[0], p0[1], p0[2]), B = K.proj(p1[0], p1[1], p1[2]); if (A.z >= 1 || B.z >= 1) return; const age = o.age || 0, sf = o.soft, k = (sf ? sm5(age / 0.2) * (1 - sm5((age - 0.45) / (o.tau || 0.35) / 2.4)) * 0.6 : age < 0.034 ? 1 : age < 0.1 ? 0.6 : 0.5 * Math.exp(-(age - 0.1) / (o.tau || 0.35))) * (o.a == null ? 1 : o.a), gl = sf ? 0.45 : age < 0.1 ? 1 : 0.3;   /* soft: ingen glimt, lynet vokser fram (grow) og dør jevnt */
    let pts = lynPts(A.x, A.y, B.x, B.y, o.seed, o.seg); if (o.grow != null) pts = pts.slice(0, max(2, Math.ceil(pts.length * c01(o.grow)))); lynDraw(pts, o.w || 1.6, o.col, o.core, k, gl); if (age > (sf ? 0.9 : 0.25)) return;
    for (let b = 0; b < (o.br || 0); b++) { const i = 1 + floor(rnd(b, o.seed + 31) * (pts.length - 2)), q = pts[i], pq = pts[i - 1], an = Math.atan2(q[1] - pq[1], q[0] - pq[0]) + (0.35 + 0.45 * rnd(b, o.seed + 33)) * (rnd(b, o.seed + 35) < 0.5 ? -1 : 1), L = Math.hypot(B.x - A.x, B.y - A.y) * (0.1 + 0.2 * rnd(b, o.seed + 37));
      lynDraw(lynPts(q[0], q[1], q[0] + cos(an) * L, q[1] + sin(an) * L, o.seed + 41 + 7 * b, (o.seg || 16) * 0.7), (o.w || 1.6) * 0.55, o.col, o.core, k * 0.7, gl * 0.6); } };
  /* Kroppen over uværet: toget på PU, og livet i henget lagt oppå (se toppen av avsnittet). */
  const actU = (S, t) => { const f = S.f, sh = SHU(t), hgK = sm5((t - Q.BRK - 3.1) / 1.7), cg = t > Q.STAIR[0] - 0.2 ? SPG.chg(t) : 0, dv = 1 - sm5((t - Q.LIFT + 0.62) / 0.14), lock = sm5((t - Q.STAIR[0] + 0.1) / 0.5);
    const nn = (0.3 * cg + 0.7 * sm5((t - Q.STAIR[3] - 0.02) / 0.42)) * dv, trem = nn * 0.1 * sin(TAU * 2.7 * t);
    const cl = s => { const u = sh - s, p = PU.at(u); if (hgK < 1e-3 && nn < 1e-3) return p;
      const tg = PU.dir(u, 0.6), wl = nrm(cross(tg, MOH)), sl = s / LCH, A = 5.4 * Math.exp(2.76 * (sl - 1)) * hgK * dv * (1 - 0.78 * cg), ph = TAU * (s / (0.62 * LCH) - 0.42 * t);
      const b1 = A * sin(ph), b2 = 0.3 * A * sin(2 * ph + 1.3), tw = sm5((sl - 0.58) / 0.42) * hgK * dv * (1 - 0.85 * lock), te = 3.4 * tw * X.noise(t, 41, 0.33) + 2.2 * tw * tw * sin(TAU * 0.19 * t + 2), tn = 2.6 * tw * X.noise(t, 43, 0.27);
      const bob = 0.4 * hgK * dv * sin(TAU * 0.23 * t - s * 0.02), gy = -0.1 * cg * hgK * (p[1] - HC[1] - 4), ge = 0.22 * cg * hgK * dot(sub(p, HC), ME) * c01(s / 14);
      const g1 = Math.exp(-s * s / 170), g2 = Math.exp(-(s - 19) * (s - 19) / 110), up1 = (5.2 * g1 - 1.6 * g2) * nn + trem * g1, bk = (2.6 * g1 - 2.2 * g2) * nn, m = b2 - tn + bk;
      return [p[0] + wl[0] * b1 + ME[0] * (te + ge) + MOH[0] * m, p[1] + wl[1] * b1 + bob + gy + up1, p[2] + wl[2] * b1 + ME[2] * (te + ge) + MOH[2] * m]; };
    /* blikket: i fart langs banen · i henget ut over uværet (det han er herre over) · fra første ladetrinn låst på målet rett under ham */
    const scan = hp(-80 + 45 * X.noise(t, 51, 0.12), -110 + 22 * X.noise(t, 53, 0.1), 70), lk = mix3(scan, [PCX, 0, PCZ], lock);
    S.sn.pose(cl, { hint: MOH, upW: 0.5, look: lk, lookW: 0.85 * hgK, hup: hgK > 0.5 ? mul(MOH, -1) : null }); arms(S, S.sn, t);
    S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * (0.04 + 0.6 * max(0, SPG.jaw(t)))); f.eye(0, 0, 0.95); };

  /* ---------- Kameraene: der et menneske kunne stått, lavt, og stille i de store øyeblikkene (stativ). Elleve bilder på femti sekunder (runde 14: bildet over uværet). ---------- */
  const NYS = () => !!X.fx;   /* runde 15: verktøykassa er hentet (G3C.DEPS) */
  const HANG = PA.at(M.hang), RHEAD = [PCX + 0.8, 15.4, PCZ + 6.2], WSC = 1.4;   /* WSC: personens størrelse i filmen (Jazz 8.12: «bittelitt større») */
  const SRC = [
    /* 1 fra siden, utenfor det stille rommet: toppen i profil i regnet, søylen ut av bildet, og et lite lys som kommer inn fra høyre */
    t => { const k = sm5(t / Q.IN); return [mix(-36.5, -35.4, k), 0.4, mix(13.6, 13.0, k), 0.5, mix(7.0, 7.6, k), -3.0, 38]; },
    /* 2 inne i det stille: vandreren kommer gjennom regnveggen mot oss, forbi halen */
    t => { const w = wnAt(t), k = sm5((t - Q.IN) / (FOR - Q.IN)); return [mix(-2.2, -2.6, k), 0.36, mix(4.6, 4.0, k), w.p[0] * 0.7 + 1.2, mix(0.95, 1.05, k), w.p[2] * 0.7 + 3.6, 40]; },
    /* 3 langs kroppen: over skulderen på vandreren, fra nakken og kveilen til det lukkede øyet */
    t => { const k = sm5((t - FOR) / (Q.SMELL - 0.6 - FOR)); return [mix(-3.9, -3.5, k), mix(0.45, 0.6, k), mix(10.4, 10.1, k), mix(2.4, 2.6, k), mix(2.6, 3.7, k), mix(1.0, 1.6, k), mix(44, 41, k)]; },
    /* 4 det vide bildet: ringene tennes fra halen og inn til hodet, øyet, hodet løftes, kroppen begynner å gli */
    t => { const k = sm5((t - Q.SMELL) / 4.6); return [-4.6, 0.46, 13.6, mix(4.6, 4.2, k), mix(4.4, 7.6, k), mix(-1.2, -2.2, k), 56]; },
    /* 5 ved foten av søylen: han skrur seg opp rundt den, over oss, og regnet kommer */
    t => { const k = sm5((t - Q.HERO + 0.22) / 5.1); return [mix(-5.6, -5.2, k), 0.5, mix(6.6, 6.0, k), mix(2.6, 0.8, k), mix(11.5, 22, k), mix(-5.5, -8.0, k), 60]; },
    /* 6 rett opp: halen slipper toppen, lynet slår i ham i skyene, hullet, og prikken */
    t => { const k = sm5((t - Q.A1) / 4.2); return [-3.4, 0.5, 14.2, mix(-0.6, 0.2, k), mix(32, 96, k), mix(-7.8, -8.2, k), 58]; },
    /* 7 (runde 14) over uværet, på stativ: skyhavet i måneskinnet, gjennombruddet rett foran månen, bremsen, og S-en som trer seg inn. Med 'prikk': det gamle bildet rett opp fortsetter */
    t => { if (!NYF()) return SRC[5](t); const k = sm5((t - Q.BRK - 0.5) / 4.2); return [HC[0] - MOH[0] * 185, YD + 45, HC[2] - MOH[2] * 185, HC[0], YD + 45 + 185 * Math.tan(mix(8.5, 19.5, k) * RAD), HC[2], 2 * Math.atan(Math.exp(mix(Math.log(Math.tan(29 * RAD)), Math.log(Math.tan(20 * RAD)), k))) / RAD]; },
    /* 8 henget: nærmere på samme akse, lavt. Hodet foran månen, kroppen ned foran skyhavet, og lynet som kryper opp i ham for hvert ladetrinn */
    t => { if (!NYF()) { const k = sm5((t - Q.UP) / 4.6), c = [PCX + 15, 1492, PCZ + 3.5], d = mix(74, 68, k); return [c[0] - MOON[0] * d + 2 - 2 * k, c[1] - MOON[1] * d, c[2] - MOON[2] * d, c[0], c[1], c[2], 44]; }
      const k = sm5((t - Q.UP) / 4.7), d = mix(72, 66, k); return [HC[0] - MOH[0] * d + ME[0] * (3 - 3 * k), HC[1] - 6 + 1.5 * k, HC[2] - MOH[2] * d + ME[2] * (3 - 3 * k), HC[0], HC[1] + 1.5, HC[2], 52]; },
    /* 8 tilbake på toppen: nedslaget, uten klipp på treffet */
    t => [-3.4, 0.45, 13.4, 0.9, 8.4, -7.5, 56],
    /* 9 vandreren, tett på: trykket og dampen går forbi, steinen faller, lykta dør. Nedreisen og landingen ser vi ikke */
    t => { const w = wnAt(t), k = sm5((t - Q.LIFT - 1.56) / 1.8); if (NYS()) return [w.p[0] + 4.7 - 0.5 * k, 0.5, w.p[2] + 1.5, w.p[0] - 1.2, 1.55, w.p[2] - 1.7, 46]; return [w.p[0] + 0.9 - 0.15 * k, 0.34, w.p[2] - 2.7 + 0.2 * k, w.p[0] - 0.1, 0.62 * WSC, w.p[2], 40]; },
    /* 10 kameraet er tilbake, tett på hodet i støvet som fyker forbi. Ringene tennes, kameraet trekkes ut (ZOOM → WIDE) til hele toppen med treneren foran, og så står det stille mens han brøler
       og brølet virker (Jazz 8.12: «kamera er på han så zoomes kamera utover og så brøler han (ser effekt av brølet)»). Ett bilde, ett stativ: en zoom og et lite tilt */
    t => { if (NYS()) { const b = sm5((t - Q.BACK - 1.0) / 2.75), p = sm5((t - Q.ROAR - 0.85) / 2.9), rr = t - Q.ROAR, sp = rr > 0 ? (1 - Math.exp(-rr / 0.07)) * Math.exp(-rr / 0.55) : 0, hld = 0.35 * sm5((t - Q.ROAR + 1.1) / 1.1) * (rr < 0 ? 1 : Math.exp(-rr / 0.12)), m = (a, c, d) => mix(mix(a, c, b), d, p);
        return [m(-2.5, -4.9, -3.7), m(0.62, 0.5, 0.75), m(10.4, 14.2, 11.6) + 0.95 * sp - hld, m(0.7, 0.5, 0.9), m(6.8, 9.5, 11.3) + 0.5 * sp, m(-3.5, -5.5, -3.4), m(56, 60, 53) + 5 * sp]; }
      const z = sm5((t - Q.ZOOM) / (Q.WIDE - Q.ZOOM)), dr = 0.5 * sm5((t - Q.BACK) / (Q.ZOOM - Q.BACK + 0.4)), fv = 2 * Math.atan(Math.exp(mix(Math.log(Math.tan(15.5 * RAD)), Math.log(Math.tan(31 * RAD)), z))) / RAD;
      return [-4.7, 0.45, 14.5, mix(1.5 - dr * 0.4, 0.5, z), mix(12.9 + dr * 0.5, 10.3, z), mix(-2.6, -5.5, z), fv]; }];
  camPos = t => SRC[shotOf(t)](t).slice(0, 3);
  const RIG = ['stativ', 'stativ', 'kran', 'stativ', 'hand', 'stativ', 'stativ', 'heli', 'stativ', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * (i > 6 ? i - 1 : i === 6 ? 11 : i), f: i === 10 ? 6 : 1.4, z: i === 10 ? 1 : 0.9, amp: i === 4 ? 0.5 : i === 7 ? 0.4 : 1 }));
  function shotOf(t) { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return i; }
  const setCam = (S, i, t) => { const c = LIVE[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(); S.sky.position.copy(cp); if (S.xl) K.face(S.xl); };
  const dbCam = S => { if (G3D.dbc384) S.dbc = G3D.dbc384; if (!(G3D.dbc384 || /db\d/.test(alt())) || !S.dbc) return 0; const c = S.dbc; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.post.vig = 0.5; return 1; };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { if (dbCam(S)) return; setCam(S, i, t); const P = S.post; P.vig = 0.5;
    if (i === 0) P.fade = 1 - seg(t, 0.05, 1.6);
    if (i === 3) P.sh = X.hk(S, t, Q.B[0], 0.5, 0.35, 'f') + X.hk(S, t, Q.B[1], 0.7, 0.5, 'f') + X.hk(S, t, Q.B[2], 0.6, 0.6, 's') + X.rk(S, 0.25 * sm5((t - Q.B[1]) / 1.2), 1.6);
    if (i === 4) P.sh = X.rk(S, 0.4, 1.8) + X.hk(S, t, Q.HERO, 0.6, 0.8, 's');
    if (i === 5) P.sh = X.hks(S, t, STRIKE, 0.4, 0.5, 's') + X.rk(S, 0.25 * (1 - sm5((t - Q.A3 - 1) / 3)), 1.6);
    if (i === 6 && NYF()) P.vig = 0.44;
    if (i === 7) { P.vig = 0.42; P.fade = 0.4 * sm5((t - Q.LIFT + 0.4) / 0.06); }
    if (i === 8) { const b = t - Q.LIFT; P.fade = max(0, 0.55 * (1 - sm5((t - CUT[8]) / 0.1))); P.fl = b < 0.03 ? 0 : 0.3 * max(0, 1 - (b - 0.03) / 0.3); P.flc = '#66f0a4';
      P.sh = S.sm ? S.sm.rist(S, t, 1.25) : X.hk(S, t, Q.LIFT, 1.3, 3.4, 'e', [PCX, 6, PCZ]) + X.hk(S, t, Q.HIT2, 1.0, 1.6, 's') + X.rk(S, 0.8 * sm5(b / 0.1) * (1 - sm5((b - 0.8) / 2.6)), 2.2); if (S.sm) P.fl = b < 0.03 ? 0 : 0.16 * max(0, 1 - (b - 0.03) / 0.16); }
    if (i === 9) P.sh = X.rk(S, 0.5 * (1 - sm5((t - Q.LIFT - 1.56) / 1.6)), 2.0);
    if (i === 10) { P.sh = X.hk(S, t, Q.ROAR, NYS() ? 1.0 : 1.6, NYS() ? 2.1 : 1.1, 'b', S.sn.J[0]) + X.hk(S, t, Q.SETTLE, 0.5, 0.3, 'f') + (NYS() ? X.rk(S, 0.5 * sm5((t - Q.ROAR) / 0.1) * (1 - sm5((t - Q.ROAR - 0.35) / 0.75)), 2.4) : 0); X.mouth(S, S.f, Q.ROAR, t); P.spd *= KUL() ? 0.4 : 0.1; P.spc = '#c8ffd8'; } }]);   /* runde 14: de hvite strekene ut fra gapet er nesten borte: svaret på brølet er støvet som blåses ut langs gulvet */   /* brølet rister lite: kameraet står, og det er verden som svarer */

  /* Personen er Brendan (ORAS-treneren, pack/3d/brendan.glb: 70 ledd uten animasjoner, i T-stilling) når pakken har ham; ellers figuren som er bygget i motoren (mkWanderer).
     BRS: høyden i filmen (1,12 enheter; den bygde figuren var 0,87) delt på modellens høyde (settes i make). LSC: lyktas størrelse. Aksene er målt med akser.js: ArmA z senker armen (speilet),
     y− fører arm, underarm og lår fram, y+ bøyer kneet, og y+ på rygg, nakke og hode bøyer bakover (ser opp). */
  let BRS = 0.32; const BRH = 1.12, LSC = 1.3, hasBr = () => !/nobr/.test(alt()) && !!X.br && X.br.has();   /* Brendan og bevegelsen hans: c3/br.js (G3C.br, hentet med G3C.DEPS); uten den, eller med nøkkelen 'nobr': den bygde figuren */
  const YEL = (r, g, b) => r > 0.62 && g > 0.52 && b < 0.5 && r > b * 1.5 && g > b * 1.3;
  /* Lydsengen (verdens lyder: regnet, vinden, tordenen, nedslaget) ligger i pakken. Uten den går plassholderne (CUES) av pakkens egne lyder. */
  const hasSong = () => { try { return typeof PACK !== 'undefined' && !!PACK.special(/Sky Pillar/); } catch (_) { return false; } };
  const BED = 'sfx/natur/rayquaza_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  /* Dreiebokas grove stillbilder av de to andre retningene (G3D.alt[384] = 'db2' eller 'db3'): bare til dreieboka */
  const dbStill = (S, n) => { const U = K.U(); stage(S, n === 2 ? 4.3 : 3.0, 0); S.pil.visible = false; const G = S.wn; G.position.set(-0.4, 0, 6.2); G.rotation.set(0, PI, 0); G.scale.set(1, 1, 1); G.updateMatrixWorld(true); S.lp = [-0.6, 0.74, 6.07]; S.lk = 0.9; G.u.uLp.value.set(-0.6, 0.74, 6.07); for (const m of S.st) { m.uniforms.uFlP.value.set(-0.6, 0.74, 6.07); m.uniforms.uFlK.value = 0.6; m.uniforms.uDm.value.set(0, -900, 0, 1); }
    S.rain.u.uDm.value.set(0, -900, 0, 1); S.dome.visible = false; S.f.root.visible = true; S.f.eye(0, 0, 0.9); S.f.set('uFlK', 0);
    if (n === 2) { U.uFog.value.set(16, 105, 0.97); S.sn.pose(s => [-5 + 0.62 * s * cos(0.5 + s * 0.018) + 3 * sin(s * 0.1), 15 + 0.36 * s + 2.4 * sin(s * 0.12 + 1), 0.5 - 0.72 * s], { look: [-0.4, 0.8, 6.2], lookW: 0.7 }); S.f.set('uMul', [0.3, 0.36, 0.42]); S.RG.uRa.value.set(0.5, 0, 0, 30); S.RG.uRb.value.set(60, 0, 0.1, 0); G.u.uWd.value.set(0.11, 0, 0.05, 1.2);
      S.SKY.uLd.value[0].set(-0.25, 0.75, -0.6, 0.55); U.uRim.value.set(-0.25, 0.4, -0.6).normalize(); U.uRimK.value = 1; K.far(4000); S.dbc = [-2.3, 0.38, 10.6, -3.0, 6.6, -2, 70]; }
    else { S.rain.visible = false; U.uFog.value.set(8, 80, 0.97); U.uFogC.value.setRGB(0.4, 0.43, 0.48); S.SKY.uExp.value = 3.0; S.SKY.uLd.value[0].set(0, 1, 0, 0); U.uKeyC.value.setRGB(0.3, 0.33, 0.4); U.uShC.value.setRGB(0.16, 0.18, 0.22); U.uRimK.value = 0; G.u.uWd.value.set(0, 0, 0, 0);
      S.sn.pose(s => [0.4 + 6.5 * sin(s * 0.075), 11.5 + 0.56 * s, -3.5 - 5 * (1 - cos(s * 0.075)) - 0.1 * s], { look: [-0.4, 0.8, 6.2], lookW: 0.85 }); S.f.set('uMul', [0.1, 0.11, 0.12]); S.RG.uRa.value.set(0.22, 0, 0, 30); S.RG.uRb.value.set(60, 0, 0, 0); S.dbc = [-0.4, 0.38, 11.4, 0.4, 8.6, -3, 70]; } };

  /* Ringene på tiden t: mørke i hvilen (lynet etterlater et skjær), tent fra halen til hodet på smellet, sterkere for hvert lyn som slår i ham, grønne i fire trinn
     i oppspillet (halen → hodet), og tent på nytt i dampen (rolig, fra halen). */
  const ringsAt = (S, t) => { const R = S.RG, a = t - Q.SMELL, b = t - Q.SETTLE;
    if (t >= Q.LIFT) { const k = sm5(b / 1.2); R.uRa.value.set(0.06, b < 0 ? 0 : 1.0 + 0.5 * (S.rw || 0), b < 0 ? 0 : 1.2 * (1 - sm5((b - 0.9) / 0.6)), b < 0 ? 30 : mix(26, -4, k)); R.uRb.value.set(60, 0.25 * hit(t, Q.ROAR, 1.5), 0.1, 0); S.chg = 0; return; }
    const pulse = a < 0 ? LYN.reduce((m, q) => max(m, 0.95 * q[1] * Math.exp(-max(0, t - q[0]) / 0.7) * stp(t, q[0])), 0) : 0, zap = STRIKE.reduce((m, q) => m + (t >= q ? 0.22 + 0.6 * Math.exp(-(t - q) / 0.35) : 0), 0);
    let gf = 60, kam = a < 0 ? 0 : 1.6 * (1 - sm5((a - 0.5) / 0.5)), chg = 0, kg = 0; Q.STAIR.forEach((q, i) => { if (t >= q) { const u = sm5((t - q) / 0.14); gf = mix(i ? [19, 12.5, 6][i - 1] : 27, [19, 12.5, 6, -4][i], u); chg = (i + u) / 4; kg = 1.8 * Math.exp(-(t - q) / 0.25); } });
    const nearK = 1 - 0.5 * sm5((t - Q.HERO + 0.3) / 0.4) * (1 - sm5((t - Q.A1 + 0.3) / 0.4));   /* kontrollen 11.12: ringene er dempet tett på */
    R.uRa.value.set(0, a < 0 ? 0 : (1.05 + min(0.7, 0.6 * zap) + 0.35 * chg) * nearK, kam, a < 0 ? 30 : mix(26, -4, sm5(a / 0.72))); R.uRb.value.set(gf, pulse, 0.12 + 0.2 * chg, kg); S.chg = chg; };

  G3D.def('c3:384', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: 0, mus: { get song() { return hasSong() ? 'Sky Pillar' : undefined; }, get bed() { return iPakken(BED) ? BED : ''; }, auto: 57.4, next: { fade: 0.6, gap: 0.3, at: 2.7, hit: 5.2 } },   /* introlåta «Sky Pillar» på filmens klokke, og kamplåta etter Continue (inn på 2,7 s, smellet 5,20 avslutter virvelen) */
      /* lydsengen følger filmens klokke (work/raids3d/rayquaza/lyd/bed.py) */
    fig: 2, get models() { return hasBr() ? ['rayquaza', 'brendan'] : ['rayquaza']; }, edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); fxPlace(T, S); fxSky(T, S); if (X.fx) { S.fx = X.fx.kit(T, S); smellPlace(T, S); }
      const gl = K.model('rayquaza'); if (!gl) throw new Error('rayquaza.glb mangler i pakken');
      const f = K.figure(gl, { glow: [[/BodyA1|BodyB1/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.sn = mkSnake(T, f, null, SC); S.RG = mkRings(T, f); S.FL = figLights(T, f); f.set('uKf', nrm([-0.3, 0.8, 0.5])); if (!/klosser/.test(alt())) { S.sn.smooth = mkSmooth(T, f, S.sn, SC); S.fins = mkFins(T, f); }
      { const fb = hasBr() && X.br.figure(K, T, S, { height: BRH, id: 240 }); if (fb) { BRS = fb.brs; S.br = fb; S.BL = figLights(T, fb);   /* Brendan i figurstilen, mørk med en smal lyskant (c3/br.js) */
        try { S.bk = mkBrendan(T, fb, S); } catch (e) { S.scene.remove(fb.root); S.figs.pop(); S.br = null; S.BL = null; } } }   /* gangen og skuespillet (del 3); uten den: den bygde figuren */
      window.__S384 = S; return S; },
    act(S, t, o) { const db = /db(\d)/.exec(alt()); if (db) return dbStill(S, +db[1]); if (S.fx) S.fx.bilde(t); const f = S.f, a = t - Q.LIFT;
      S.rw = 0; S.gly = t < Q.SMELL ? 0 : t < Q.LIFT ? 0.35 * hit(t, Q.SMELL, 2.5) + 0.12 : 0.45 + 0.6 * sm5((t - Q.SETTLE) / 1.5) + 0.5 * hit(t, Q.ROAR, 1.6) + 1.2 * Math.exp(-a / 0.8);
      stage(S, t, 0); ringsAt(S, t); f.root.visible = a < 0 || t >= Q.BACK - 0.02;
      if (a < 0) actA(S, t); else actB(S, t);
      if (S.fins) S.fins.set(max(-0.12, FIN(t)), t, a < 0 && t < Q.B[0] ? 0 : S.up ? 0.07 : 0.03);
      wander(S, t); fxStage(S, t); if (G3D.dbg384) for (const k of String(G3D.dbg384).split(',')) if (S[k]) S[k].visible = false;   /* feilsøking: G3D.dbg384 = 'rain,dome' skjuler deler av stedet */
      f.set('uFlK', 0); f.set('uMul', S.up ? [0.5, 0.58, 0.62] : a > 0 ? [0.4 + 0.22 * S.mo * (1 - S.ed) - 0.05 * S.ed, 0.48 + 0.24 * S.mo * (1 - S.ed) - 0.05 * S.ed, 0.54 + 0.24 * S.mo * (1 - S.ed) - 0.04 * S.ed] : [0.4, 0.48, 0.54]); f.set('uKf', S.post1 || S.up ? MOON : S.F > 0.05 ? S.fd : nrm([-0.3, 0.8, 0.5]));
      if (S.grn > 0.02) { S.FL.uPm.value.set(PCX, 9, PCZ, 2.2 * S.grn); S.FL.uPmC.value.set(0.4, 1.2, 0.7); } else { S.FL.uPm.value.set(-0.4, 0.3, 3.4, a > 0 ? 0.8 * S.gly * (1 - 0.75 * (S.ed || 0)) : 0); S.FL.uPmC.value.set(1.25, 0.86, 0.34); }
      if (S.BL) { const g2 = max(S.pg || 0, S.grn || 0); S.BL.uPm.value.set(S.pg > 0 ? S.wp[0] : PCX, S.pg > 0 ? 10 : 9, S.pg > 0 ? S.wp[2] : PCZ, 1.8 * g2); S.BL.uPmC.value.set(0.4, 1.2, 0.7); }   /* treneren får kanten av det grønne: ovenfra før nedslaget, og fra søylen etterpå */
      /* runde 13: han er en silhuett med kant i slutten, så gapet gløder i gull mens han brøler, og øynene gløder (før lyste månen og gullet nedenfra opp hele kroppen) */
      if ((S.ed || 0) > 0.01) { f.eye(0, 0, 0.95 + 0.75 * S.ed); if (S.rw > 0.01) { const j = f.at('Jaw'), h = S.sn.head; S.FL.uPl.value.set(j.x + h[0] * 2.6, j.y + h[1] * 2.6 - 0.4, j.z + h[2] * 2.6, 1.6 * S.rw * S.ed); S.FL.uPlC.value.set(1.35, 0.95, 0.42); } else S.FL.uPlC.value.set(1.4, 0.8, 0.36); } else S.FL.uPlC.value.set(1.4, 0.8, 0.36); },
    shots: SHOTS });

  /* ---------- Lydene: plassholdere av pakkens egne (det som mangler, med søkeord: work/raids3d/rayquaza/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.ryregn = k => { pks('Rain Dance', k ? 0.1 : 0.3, { rate: 0.8, len: k ? 9 : 5.8, fade: k ? 3 : 1.2 }); return [8]; };
  X.snd.rytorden = k => { pks('Thunder', 0.3 + 0.12 * (k || 0), { rate: 0.5, len: 3, fade: 2 }); return [30, 60, 20]; };
  X.snd.rytenn = () => { pks('Dragon Dance', 0.42, { rate: 0.6, len: 1.6, fade: 1 }); if (hasT()) tone(660, 0, 0.8, 0.05, 'sine', 990); return [60, 30, 60]; };
  X.snd.rytung = k => { pks('Rock Slide', 0.2 + 0.06 * (k || 0), { rate: 0.5, len: 1.4, fade: 0.9 }); if (hasT()) tone(46, 0, 0.9, 0.12, 'sine', 30); return [40 + 20 * (k || 0)]; };
  X.snd.rysus = () => { pks('Hurricane', 0.3, { rate: 0.6, len: 5, fade: 2.5 }); return [20, 20, 20]; };
  X.snd.ryslag = k => { pks('Thunderbolt', 0.4 + 0.05 * (k || 0), { rate: 0.7, len: 1.2, fade: 0.8 }); return [60, 30, 40]; };
  X.snd.rystille = () => { pks('Calm Mind', 0.14, { rate: 0.6, len: 3, fade: 2 }); return [10]; };
  X.snd.rytrinn = k => { pks('Charge', 0.18 + 0.05 * (k || 0), { rate: 0.8 + 0.12 * (k || 0), len: 0.6, fade: 0.4 }); if (hasT()) tone(420 + 110 * (k || 0), 0, 0.5, 0.04, 'sine', 700 + 200 * (k || 0)); return [10 + 6 * (k || 0)]; };
  X.snd.rysmell = () => { pks('Outrage', 0.6, { rate: 0.6, len: 2, fade: 1 }); pks('Thunder', 0.6, { rate: 0.45, len: 4, fade: 2.6 }); if (hasT()) { tone(34, 0, 2.6, 0.26, 'sine', 20); noise(0, 0.9, 0.18, 1400, 80); } return [300, 40, 220, 30, 120]; };
  X.snd.rytrykk = () => { pks('Explosion', 0.3, { rate: 0.5, len: 2.6, fade: 2 }); return [140, 40, 80]; };
  X.snd.rystein = () => { pks('Rock Slide', 0.3, { rate: 0.6, len: 2.4, fade: 1.8 }); return [30, 30, 30, 30, 30]; };
  X.snd.rydamp = () => { pks('Scald', 0.16, { rate: 0.6, len: 5, fade: 3.5 }); return [10]; };
  X.sfx.push('Rain Dance', 'Thunder', 'Dragon Dance', 'Rock Slide', 'Hurricane', 'Thunderbolt', 'Calm Mind', 'Charge', 'Outrage', 'Explosion', 'Scald');
  /* Jazz 8.12: «"Rayquaza has awaken" eller "disturbed his sleep" eller noe når han åpner øynene som tekst (med tekst lyden)». Linja skrives fram bokstav for bokstav når øyet åpnes,
     med korte blipp i appens egen knappetone (sfx.tap i ui.js er den samme firkantbølgen), og viskes ut før han drar. */
  const LINE = 'You have disturbed its sleep.', CPS = 26, LOUT = Q.B[2] - 0.15;
  X.snd.rytekst = () => { if (hasT()) { let k = 0; for (let i = 0; i < LINE.length; i++) { if (LINE[i] === ' ') continue; if (k++ % 2 === 0) tone(i % 5 === 0 ? 1047 : 988, i / CPS, 0.042, 0.085, 'square'); } } return []; };
  const lineDraw = (x, t) => { const a = t - Q.TXT; if (a < 0 || t > LOUT + 0.4) return; const f = C.fontN(), n = min(LINE.length, floor(a * CPS) + 1), n0 = t > LOUT ? floor((t - LOUT) / 0.4 * LINE.length) : 0; if (n0 >= n) return;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}12px ${f[0]}`; const ws = [...LINE].map(c => x.measureText(c).width + 1), W = ws.reduce((p, q) => p + q, 0) - 1; let xx = Math.round(128 - W / 2);
    x.fillStyle = '#e4f6ea'; for (let i = 0; i < n; i++) { if (i >= n0) x.fillText(LINE[i], xx, 175); xx += ws[i]; } };
  const CUES = [[0.05, 'ryregn', 0], [1.9 + 0.7, 'rytorden', 0], [4.3 + 0.6, 'rytorden', 1], [Q.IN, 'ryregn', 1], [7.5 + 0.7, 'rytorden', 0]].concat([[Q.SMELL, 'rytenn'], [Q.B[0], 'rytung', 0], [Q.B[1], 'rytung', 1], [Q.B[2], 'rytung', 2], [Q.HERO, 'rysus'], [Q.HERO + 1.6, 'ryregn', 0]],
    STRIKE.map((b, i) => [b, 'ryslag', i]), [[Q.TOP - 0.4, 'rystille']], Q.STAIR.map((b, i) => [b, 'rytrinn', i]), [[Q.LIFT, 'rysmell'], [Q.LIFT + 0.3, 'rystein'], [Q.HIT2, 'rytrykk'], [Q.HIT2 + 0.4, 'rydamp'], [Q.SETTLE, 'rytenn'], [Q.ROAR, 'cry']]);

  const SKIN = { bg: '#04121a', top: '#7dffb4', bot: '#0d5a3c', cap: '#a8ffd0', grad: ['#f2fff6', '#6dffa6', '#1fbf74'], lv: '#dcffe8', ink: [4, 18, 14] };
  const deco = (x, a, w) => { for (let i = 0; i < 9; i++) { const y = 143 + (i * 37 % 38), sp = 60 + 50 * rnd(i, 3), xx = ((a * sp + rnd(i, 5) * 300) % 300) - 30, l = 14 + 22 * rnd(i, 7); if (xx > w) continue; x.fillStyle = `rgba(160,255,208,${(0.1 + 0.16 * rnd(i, 9)).toFixed(3)})`; x.fillRect(Math.round(xx), y, Math.round(min(l, w - xx)), 1); } };
  const bolt2 = (p0, p1, o) => { const a = K.proj(p0[0], p0[1], p0[2]), b = K.proj(p1[0], p1[1], p1[2]); if (a.z < 1 && b.z < 1) C.bolt(a.x, a.y, b.x, b.y, o); };
  const EXPO = 1.6, EDK = () => /portrett/.test(alt()) ? 0 : 1;   /* EDK (runde 13): den mørke slutten og arenaen; nøkkelen 'portrett' gir lyset slik det var (runde 12) */   /* lyset er målt mot referansene (lys_film.py): natta ligger på 13–18 % snittlys, ikke under */
  const REG = { spid: 384, skin: SKIN, get cues() { return (iPakken(BED) ? [[Q.ROAR, 'cry']] : CUES).concat([[Q.TXT, 'rytekst']]); }, roar: () => Q.ROAR,
    look(S, t, P, q) { const a = t - Q.LIFT; P.bloom = 0.32 + 0.12 * (S.grn || 0); P.bloomT = 0.62; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.62; P.vigc = '#020308'; P.grain = 0.04; P.grade = { tint: '#dfe6ff', sat: 0.94, con: 0.98, lift: '#04060b', exp: EXPO * (t > Q.STAIR[3] + 0.25 && a < 0 ? 0.72 : 1) * (0.85 + 0.15 * sm5((t - Q.SMELL + 1.2) / 2.2)) * (1 - 0.34 * sm5((S.arr || 0) * 1.25)) * (1 - 0.12 * (S.ed || 0)) };   /* ankomsten: mørkt i støvet når kameraet er tilbake, og bildet lysner mens han kommer fram */   /* rett før slaget går bildet mørkere, ikke lysere */
      /* månen gjennom hullet: stråler ned gjennom regnet og dampen */
      if (t > Q.A3 + 0.3 && !S.up) { const cp = K.camPos(), hp = K.proj(PCX, cp.y + 300, PCZ); if (hp.z < 1 && hp.x > -100 && hp.x < 612 && hp.y > -260 && hp.y < 300) P.rays = { x: hp.x, y: max(hp.y, -40), a: 0.35 * sm5((t - Q.A3 - 0.3) / 1.2) * (a < 0 ? 1 : 0.5 + 0.5 * (S.mo || 0)), len: 0.8 }; } },
    over: (x, t, o) => { lineDraw(x, t); return X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Rayquaza', skin: SKIN, deco })); },
    fx(S, t, P, q) { const g = C.g; if (/db3/.test(alt())) { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, 'rgba(176,184,196,.5)'); gr.addColorStop(1, 'rgba(120,128,140,.4)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); }
      /* lykta */
      const lp = S.lp, p = lp && S.wn.visible && K.proj(lp[0], lp[1], lp[2]), cp = K.camPos(); if (p && p.z < 1) { const d = max(0.6, len(sub([cp.x, cp.y, cp.z], lp))), px = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2)); C.blob(p.x, p.y, max(3, 0.16 * px), '#ffe2a0', 0.9 * S.lk, 1); C.blob(p.x, p.y, max(8, 0.9 * px), '#ff9a3a', 0.34 * S.lk, 1); }
      if (/db\d/.test(alt())) return;
      /* lynet som er hans: gnisten fra toppen av søylen til halen (A1), og slagene i ham i skyene: kanalen står igjen som form etter blinket */
      for (let i = 0; i < STRIKE.length; i++) { const b = t - STRIKE[i]; if (b < 0 || b > 0.32) continue; const k = b < 0.034 ? 1 : b < 0.1 ? 0.6 : 0.6 * (1 - (b - 0.1) / 0.22), J = S.sn.J, h = J[0];
        if (i === 0) bolt2([PCX, HPIL + 1.8, PCZ], J[J.length - 1], { seed: 11, w: 2.2, col: '#9fd0ff', core: '#f4fbff', a: k, br: b < 0.07 ? 3 : 0, jag: 0.3, depth: 5 });
        else { const o = [[60, 50, -30], [-70, 40, 20], [40, 70, 40], [-30, 90, -50]][i - 1]; bolt2(add(h, o), h, { seed: 21 + 7 * i, w: 2.0, col: '#9fd0ff', core: '#f4fbff', a: k, br: b < 0.07 ? 3 : 0, jag: 0.32, depth: 5 }); if (i > 2) bolt2(add(J[9], [-o[0], o[1] * 0.6, o[2]]), J[9], { seed: 51 + 7 * i, w: 1.5, col: '#9fd0ff', core: '#f4fbff', a: k * 0.8, br: 0, jag: 0.34, depth: 4 }); } }
      if (t > Q.HERO && !S.up && !S.post1) { const J = S.sn.J, lit = S.RG.uRa.value.y; for (let k = 0; k < J.length; k += 2) { const q2 = K.proj(J[k][0], J[k][1], J[k][2]); if (q2.z >= 1) continue; const d = len(sub([cp.x, cp.y, cp.z], J[k])), w = c01((d - 50) / 60); if (w <= 0) continue; const r = max(1.3, 380 / d);
          C.blob(q2.x, q2.y, r * 2.4, '#ffb030', min(0.5, 0.22 * lit) * w, 1); C.blob(q2.x, q2.y, max(1, r * 0.7), '#fff0c0', min(0.9, 0.42 * lit) * w, 1); } }
      /* over uværet (runde 14): gullet i ringene når han er langt unna, og lynet som kryper fra dekket opp i halen for hvert ladetrinn (kanalen står som form, bare første slag har grener) */
      if (S.up && NYF()) { const J = S.sn.J, dc = len(sub([cp.x, cp.y, cp.z], J[0])), lit = S.RG.uRa.value.y;
        if (t < Q.UP) { const hq = K.proj(HC[0], YD + 0.5, HC[2]), la = 0.55 * sm5((t - Q.BRK - 1.0) / 0.9) * (0.85 + 0.15 * X.noise(t, 61, 3)); if (hq.z < 1 && la > 0.01) { C.blob(hq.x, hq.y, 3.4, '#ffc27a', la, 1); C.blob(hq.x, hq.y, 9, '#ff9a3a', 0.22 * la, 1); } }   /* lykta på toppen av tårnet, dypt nede i øyet han slo: det menneskelige målet sett ovenfra */
        if (dc > 110) for (let k = 1; k < J.length; k += 2) { const q2 = K.proj(J[k][0], J[k][1], J[k][2]); if (q2.z < 1 && J[k][1] > YD) C.blob(q2.x, q2.y, 2.6, '#ffc050', min(0.5, 0.22 * lit), 1); }
        for (let i = 0; i < Q.STAIR.length; i++) { const age = t - Q.STAIR[i]; if (age < 0 || age > 1.0) continue; JET[i].forEach((q, j) => lyn2(q.o, J[J.length - q.j], { seed: 600 + 17 * i + 5 * j, age, w: 1.7 - 0.25 * j, col: '#7fd4ff', core: '#eefcff', br: 3, seg: 13, tau: 0.3 })); } }
      /* oppspillet: lyset samler seg ved hodet på det siste trinnet */
      if (S.up) { const h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]), c = S.chg || 0; if (hp.z < 1 && c > 0.76) { C.blob(hp.x, hp.y, 60, '#2cff90', 0.3 * (c - 0.75) * 4, 1); C.blob(hp.x, hp.y, 14, '#eafff0', 0.8 * (c - 0.75) * 4, 1); } }
      /* nedslaget: lyn langs søylen av lys (bare det første returslaget), og lufta som slår ut */
      { const b = t - Q.LIFT; if (b >= 0 && b < 0.3) { const k = b < 0.034 ? 1 : 0.5 * (1 - b / 0.3); for (let i = 0; i < 3; i++) bolt2([PCX + (i - 1) * 9, 160, PCZ + (i - 1) * 3], [PCX + (i - 1) * 1.6, 0.5, PCZ + 2], { seed: 71 + i * 5, w: 2.2, col: '#7dffb0', core: '#f2fff4', a: k, br: b < 0.07 ? 2 : 0, jag: 0.22, depth: 5 }); }
        if (S.sm) { S.sm.sjokk(P, 1.1); if (t >= Q.ROAR) S.rb.sjokk(P, 16);
          /* de to bildene før: han kommer ned ovenfra som en strek av lys, så vi ser at slaget går NED */
          if (b < 0 && b > -0.075) { const k = b < -0.04 ? 0 : 1, A = K.proj(PCX, 240, PCZ), B = K.proj(PCX, k ? HPIL + 3 : 58, PCZ); if (A.z < 1 && B.z < 1) { lynDraw([[A.x, A.y], [B.x, B.y]], k ? 7 : 4, '#5dffa4', '#f2fff6', k ? 0.95 : 0.7, 1); C.blob(B.x, B.y, k ? 40 : 22, '#8dffb8', 0.8, 1); } } }
        const sk = P.shock || (P.shock = []); for (const e of [[Q.LIFT, [PCX, 2, PCZ], 620, 34, 0.8], [Q.HIT2, [PCX, 2, PCZ + 8], 700, 14, 0.6]]) { const u = t - e[0]; if (u < 0 || u > e[4] || sk.length >= 4 || (S.sm && e[0] === Q.LIFT)) continue; const q2 = K.proj(e[1][0], e[1][1], e[1][2]); if (q2.z < 1) sk.push({ x: q2.x, y: q2.y, r: 10 + u * e[2], w: 30 + 40 * u, a: e[3] * (1 - u / e[4]) }); } }
      /* runde 14: lynet kryper ut i skydekket fra der han slo gjennom (edderkopplyn): greinede kanaler som står som form og dør, i stedet for krusedullene */
      if (!KUL()) { const b = t - Q.LIFT; if (b >= 0.12 && b < 2.8 && !S.up) for (let i = 0; i < 7; i++) { const age = b - 0.12 - 0.07 * i - (i > 3 ? 0.35 : 0); if (age < 0 || age > 1.9) continue; const an = TAU * (i / 7 + 0.13 * rnd(i, 701)), r = 190 + 230 * rnd(i, 702);
          lyn2([PCX + 8 * cos(an), 255, PCZ + 8 * sin(an)], [PCX + cos(an) * r, 232 + 30 * rnd(i, 703), PCZ + sin(an) * r], { seed: 710 + 13 * i, age, w: 1.5, col: '#63f0a8', core: '#c8ffe0', br: 3, seg: 15, tau: 0.5, a: 0.8, soft: 1, grow: age / 0.55 }); } }
      /* brølet: en trykkbølge i lufta som går ut fra gapet over hele bildet (kameraet står) */
      if (P.bulge && t >= Q.ROAR) P.bulge.a = 0;   /* linsebulen fra X.roarFx er laget for nærbilder: i det vide bildet blåste den opp hele hodet */
      { const u = t - Q.ROAR - 0.03, m = S.mouth; if (u >= 0 && u < 0.75 && m && m.z < 1) { const sk = P.shock || (P.shock = []); if (sk.length < 4) sk.push({ x: m.x, y: m.y, r: 12 + u * 640, w: 28 + 40 * u, a: 26 * (1 - u / 0.75) }); } }
      if (P.shock && t >= Q.ROAR) P.shock = P.shock.filter(e => e.r >= 58 && (!S.sm || t < Q.ROAR + 0.5));   /* ringene bryter lyset: så lenge de er mindre enn hodet i det vide bildet, klemte de hodet sammen i noen bilder (også ringene fra X.roarFx) */
      /* øynene i dampen: det første vi ser av ham når kameraet er tilbake */
      if (t > Q.LIFT + 1.5 && S.f.root.visible && !S.sm) { const e = S.f.at('Head'), hp = K.proj(e.x, e.y, e.z), k = sm5((t - Q.LIFT - 2.6) / 1.2), ar2 = S.arr || 0; if (hp.z < 1) { C.blob(hp.x, hp.y, 26 + 30 * ar2, '#ffd870', (0.16 + 0.2 * ar2) * k, 1); if (ar2 > 0.02) C.blob(hp.x, hp.y, 7, '#fff0c0', 0.5 * ar2, 1); } }
      /* støvet nær linsa i ankomsten: store, myke banker som fyker forbi fra venstre, tettest når kameraet kommer tilbake */
      if (!S.sm) { const dA = t >= Q.BACK ? 0.8 * (1 - sm5((t - Q.BACK - 0.2) / 3.1)) * (1 - sm5((t - Q.ROAR - 0.05) / 0.4)) : 0, zf = 0.554 / Math.tan((S.fov || 58) * RAD / 2);
        if (dA > 0.01) for (let i = 0; i < 11; i++) { const c = rnd(i, 183), sp = (300 + 420 * c) * zf, x = ((rnd(i, 181) * 1200 + (t - Q.BACK + 3) * sp) % 1200) - 340, y = 30 + 330 * rnd(i, 182) - 12 * (t - Q.BACK); C.glow(x, y, (110 + 140 * rnd(i, 184)) * min(1.7, zf), i % 3 ? '#2e3648' : '#202634', dA * (0.45 + 0.55 * c)); } } } };

  /* ---------- De gamle utgavene bak nøkler: G3D.alt[384] = 'v3' («Kjølvannet»), 'v2' eller 'v1' (live: &gammel=v3) spiller den gamle filmen i stedet, i takt med låta.
     Filene (c3/384v3.js, c3/384v2.js, c3/384v1.js) hentes bare da. De gamle finnes også alene som 'c3:v3_384', 'c3:v2_384' og 'c3:v1_384' (til verktøyene). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f384 = X.f384 || {}; X.fp384 = X.fp384 || {}; X.r384 = (ver, d) => { X.f384[ver] = grab('c3:' + ver + '_384', d); }; X.rp384 = (ver, d) => { X.fp384[ver] = grab('c3:' + ver + '_384p', d); };
  const altV = () => { const m = /(^|[^a-z0-9])(v[123]|r13|r14|gammel|r1|r9|stiv)([^a-z0-9]|$)/.exec(alt()); return m ? (m[2] === 'gammel' ? 'r14' : m[2]) : ''; }, altJ = {}, OPRE = { v1: 0, v2: 0, v3: 0, r1: 0, r9: 0, stiv: 0, r13: 0, r14: 0 };
  const altLoad = v => altJ[v] || (altJ[v] = new Promise((res, rej) => { if (X.f384[v]) return res(true); const s = document.createElement('script'); s.src = X.base + '384' + v + '.js'; s.onload = () => res(true); s.onerror = () => { altJ[v] = null; rej(new Error('c3 384' + v)); }; document.head.appendChild(s); }));
  { const F = grab('c3:384', REG), draw0 = F.draw, pre0 = F.pre;
    F.pre = () => { const v = altV(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_384')) : pre0(); };
    F.draw = (t, P, cur) => { const v = altV(), A = v && X.f384[v]; return A && G3D.isReady('c3:' + v + '_384') ? A.draw(max(0, t + OPRE[v] - PRE), P, cur) : draw0(t, P, cur); }; }

  /* ---------- Mega ved raseriet ('c3:384p', spilles av primalCut i bui.js når pakken har rayquaza_mega.glb; ellers går lysringen som før). Kort, på egen klokke, om natta:
     han ligger på stumpen som filmen sluttet, ringene lades i tre trinn, han skyter rett opp og arenaen løftes til stratosfæren (stjerner, uværet langt under).
     Fargen vipper ÉN gang, som et slag: et gyllent glimt der han ble borte, og det som kommer ned i en skrue rundt stumpen, er Mega Rayquaza. Brølet mot månen. ---------- */
  { const PL = 7.6, PRO = 5.2, PUP = 1.25, PST = 2.7, PIN = 3.0;
    const CHM = ['Head', 'Neck2', 'Neck1', 'Spine2', 'Spine1', 'Waist', 'Hips'].concat(Array.from({ length: 11 }, (_, i) => 'Tail' + String(i + 1).padStart(2, '0')));
    const PE = mkPath(WB.slice(0, MB.rest + 1).concat([[PCX + 3.6, 17.5, PCZ + 9.4], [PCX + 4.6, 25, PCZ + 8], [PCX + 3, 42, PCZ + 4], [PCX, 95, PCZ], [PCX, 300, PCZ], [PCX, 760, PCZ]])), e0 = PE.sk[MB.rest];
    const SHE = mono([[0, e0, 0], [0.95, e0 + 1.2, 2.2], [PUP, e0 + 6, 40], [PUP + 0.5, e0 + 150], [PST, PE.L - 4]]);
    const MGF = () => /megaflat/.test(alt());   /* nøkkelen 'megaflat': Mega slik den var (hele filmen fra c3/384r13.js) */
    const WM = [[70, 560, -150], [52, 380, -120], [36, 230, -88], [22, 130, -58], [10, 70, -36], [0, 40, -18], [-8, 28, -6], [-10, 22, 3], [-5, 18.5, 9], [1.5, 17, 10.5]].map(q => [PCX + q[0], q[1], PCZ + q[2]]),
      MCE = [PCX + 1.0, 15.2, PCZ + 1], mp = (e, y, n) => [MCE[0] + 0.966 * e - 0.257 * n, MCE[1] + y, MCE[2] + 0.257 * e + 0.966 * n],   /* e: til høyre i bildet · y: opp · n: mot kameraet */
      /* han kommer ned fra himmelen bak, går ned på venstre side, under månen, opp på høyre side, over toppen og legger hodet fram til venstre mot spilleren: kroppen blir stående som en ring, som på spriten i kampen */
      WR = X.fx ? [[95, 420, -330], [72, 250, -230], [46, 128, -140], [22, 60, -72], [2, 30, -34], [-11, 19, -16], [-16.5, 10.5, -8], [-17.5, 3, -5], [-14.5, -4, -2], [-8.5, -8.6, 0.5], [-1, -10, 1.5], [6.5, -8.4, 0.5], [12, -3.6, -1.5], [13.8, 2.6, -3], [11.6, 8.6, -2.5], [6, 11.6, -0.5], [0, 10.4, 2], [-4.2, 6.6, 4.5], [-6.6, 2.4, 7], [-8.2, -1.0, 9.6]].map(q => mp(q[0], q[1], q[2])) : null,
      PM = mkPath(WR || WM), mE = PM.sk[(WR || WM).length - (WR ? 2 : 1)], SHM = WR ? mono([[PIN - 0.4, PM.sk[1]], [PIN + 0.35, PM.sk[4]], [PIN + 0.95, mE - 46, 62], [PIN + 1.6, mE - 14, 26], [PIN + 2.3, mE - 2.2, 4], [PL, mE, 0.5]]) : mono([[PIN - 0.4, PM.sk[1]], [PIN + 0.5, PM.sk[4]], [PIN + 1.5, mE - 12, 22], [PIN + 2.0, mE, 0]]);
    const roarK = t => sm5((t - PRO + 0.05) / 0.12) * (1 - 0.75 * sm5((t - PRO - 1.3) / 0.6)), stK = t => sm5((t - PUP - 0.05) / 1.5), flip = t => lyn1(t - PST);
    const camA = t => { const k = sm5((t - PUP + 0.05) / 1.0); return [-3.6, 2.6, 15.2, mix(1.2, 0.8, k), mix(9.5, 60, k), mix(-3.5, -6, k), mix(46, 58, k)]; };
    const camB = t => { const k = sm5((t - PIN - 0.9) / 1.6); if (MGF()) return [mix(-6.5, -4.2, k), 2.4, mix(26, 17.5, k), mix(1.5, 1.6, k), mix(19, 16.5, k), mix(-4, -1, k), 54]; if (WR) { const r2 = t - PRO, sp = r2 > 0 ? (1 - Math.exp(-r2 / 0.07)) * Math.exp(-r2 / 0.5) : 0, p = sm5((t - PRO - 0.7) / 1.8); return [mix(-7.4, -7.8, k) + 0.5 * p, 1.4, mix(27, 28.5, k) + 1.4 * sp - 3.4 * p, mix(2.5, 1.2, k) - 0.8 * p, mix(21, 15.4, k) + 0.5 * p, mix(-9, -8, k), mix(62, 58, k) + 4 * sp - 5 * p]; } return [mix(-7.5, -6, k), 2.4, mix(33, 29, k), 1.8, mix(24, 20.5, k), mix(-4, -1.5, k), 52]; };   /* runde 14: kameraet står lenger unna, så hodet, nakken og kroppen opp mot himmelen er i bildet (Jazz 8.12: «Likte ikke såååå godt at han kom så langt frem») */
    const nkM = s => Math.exp(-s * s / 200);
    const setC = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.post.vig = 0.42; S.post.fl = max((WR ? 0.36 : 0.5) * flip(t), WR ? 0.8 * sm5((t - PL + 0.7) / 0.66) : sm5((t - PL + 0.42) / 0.36)); S.post.flc = t > PL - 1 ? (WR ? '#d09c48' : '#ffffff') : '#ffe9a0'; };   /* runde 15: aldri et hvitt bilde */
    G3D.def('c3:384p', { len: PL, R: PRO, fig: 2, models: ['rayquaza', 'rayquaza_mega'], edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
      make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.wn.visible = false;
        const g0 = K.model('rayquaza'), g1 = K.model('rayquaza_mega'); if (!g0 || !g1) throw new Error('rayquaza_mega.glb mangler i pakken');
        const f = K.figure(g0, { glow: [[/BodyA1|BodyB1/, YEL]] }), fm = K.figure(g1, { glow: [[/Body/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.scene.add(fm.root); S.figs.push(f, fm); S.f = f; S.fm = fm; f.set('uKf', MOON); fm.set('uKf', MOON);
        S.sn = mkSnake(T, f, null, SC); S.RG = mkRings(T, f); S.FL = figLights(T, f); const k = 31 * SC / mkSnake(T, fm, CHM, 1).L; fm.root.scale.setScalar(k); S.sm = mkSnake(T, fm, CHM, k);
        if (!/klosser/.test(alt())) { S.sn.smooth = mkSmooth(T, f, S.sn, SC); S.fins = mkFins(T, f); if (S.fins) S.fins.set(1.0, 0, 0); S.sm.smooth = mkSmooth(T, fm, S.sm, k, !/mgstang/.test(alt())); } S.GD = mkGold(T, fm); if (WR) { for (const n in fm.mats) { const m = fm.mats[n], a1 = 'float rim = step(.56, '; if (m.fragmentShader.indexOf(a1) >= 0) { m.fragmentShader = m.fragmentShader.replace(a1, 'float rim = step(.74, '); m.needsUpdate = true; } m.uniforms.uRimK = S.mRim || (S.mRim = { value: 0 }); } S.ML = figLights(T, fm); }
        S.fe = Object.keys(S.sm.rg.B).map(n => { const m = /^([LR])Feeler([A-D])(\d*)/.exec(n); return m ? { n, sd: m[1] === 'L' ? 1 : -1, g: 'ABCD'.indexOf(m[2]), i: +m[3] || 1 } : null; }).filter(Boolean); S.jw = bkey(S.sm.rg.B, 'Jaw'); window.__S384p = S;
        if (WR) { const F = S.fx = X.fx.kit(T, S); /* kraften synes på toppen: kastet når han skyter opp, vinden når han bremser over oss (Delta Stream), og brølet */ S.vr = [[PUP, 17, 5], [PIN + 1.25, 22, 4], [PRO + 0.03, 26, 4.6]].map((q, i) => F.ring('stov', { p: [PCX, 0, PCZ + 1], R: q[1], hoyde: q[2], tf: 0.6, n: 18, rusk: 0, seed: 5 + i, farge: '#8c93a2', skygge: '#151821', liv: [2.5, 4.5], t0: q[0] })); } return S; },
      act(S, t, o) { if (S.fx) S.fx.bilde(t); const T = S.T, f = S.f, fm = S.fm, U = K.U(), st = stK(t), rr = roarK(t), ch = max(0.5 * hit(t, 0.15, 0.3), 0.75 * hit(t, 0.45, 0.3), hit(t, 0.75, 0.6)), fp = flip(t);
        S.gly = 0.3 + 0.9 * ch + 0.9 * hit(t, PUP, 1.2) + 0.9 * hit(t, PRO, 1.6); S.arF = 0.8 * fp; S.arD = [0.05, 1, -0.1]; stage(S, t, 1, st);
        f.root.visible = t < PST; fm.root.visible = t >= PST;
        if (f.root.visible) { const sh = SHE(t), ant = sm5(t / 0.9) * (1 - sm5((t - PUP + 0.12) / 0.14)), fw = PE.dir(sh, 0.5);
          S.sn.pose(s => { const q = PE.at(sh - s), nk = Math.exp(-s * s / 150); return [q[0] - fw[0] * 2.4 * ant * nk, q[1] - 1.6 * ant * nk, q[2] - fw[2] * 2.4 * ant * nk]; }, { upAt: upCoil, upW: 0.5 });
          S.RG.uRa.value.set(0, 0.9 + 0.5 * ch + 0.4 * sm5((t - 0.9) / 0.4), 0, -4); S.RG.uRb.value.set(60, 0, 0.14, 0); f.eye(0, 0, 0.95); f.set('uFlK', 0); f.set('uMul', [0.4, 0.48, 0.54]); S.FL.uPl.value.w = 0; S.FL.uPm.value.set(-0.4, 0.3, 3.4, 0.6 * S.gly); S.FL.uPmC.value.set(1.25, 0.86, 0.34); }
        if (S.mRim) S.mRim.value = 0.8 * U.uRimK.value;   /* bare Mega: stedet beholder kantlyset sitt */
        if (fm.root.visible) { const sh = SHM(t), hp = PM.at(sh);
          const oa = t - PIN - 2.0, ov = oa > 0 ? 2.4 * Math.exp(-oa / 0.45) * sin(TAU * 0.85 * oa) : 0, fwm = PM.dir(sh, 0.5);   /* bremsen: hodet og nakken går litt forbi og legger seg (før: full stopp fra ett bilde til det neste) */
          if (WR) { const lv = sm5((t - PIN - 1.2) / 1.2), LM = S.sm.L, pre = sm5((t - PRO + 0.75) / 0.6) * (1 - sm5((t - PRO + 0.04) / 0.14)), ra = t - PRO, ov2 = ra > 0 ? Math.exp(-ra / 0.6) * sin(TAU * 1.3 * ra) : 0;
            S.sm.pose(s => { const u = sh - s, q = PM.at(u), tg = PM.dir(u, 0.8), w1 = nrm(cross(tg, [0, 0.3, 1])), sl = s / LM, A = (0.5 + 3.6 * Math.pow(sl, 1.4)) * lv * sm5(s / 10), ph = TAU * (s / (0.55 * LM) - 0.36 * t), b1 = A * sin(ph), wa = ra - s / 60, rl = wa > 0 ? 1.1 * Math.exp(-wa / 0.6) * sin(TAU * 1.4 * wa) * c01((s - 4) / 10) : 0, n1 = Math.exp(-s * s / 150), bob = 0.55 * lv * sin(TAU * 0.24 * t - s * 0.03);
                return [q[0] + w1[0] * (b1 + rl) - fwm[0] * 2.6 * pre * n1 + fwm[0] * (3.4 * rr + 0.7 * ov2) * n1 - 1.6 * pre * n1, q[1] + w1[1] * (b1 + rl) + bob + 2.6 * pre * n1 - 0.8 * rr * n1 + fwm[1] * ov * nkM(s), q[2] + w1[2] * (b1 + rl) - fwm[2] * 2.6 * pre * n1 + fwm[2] * (3.4 * rr + 0.7 * ov2) * n1]; },
              { look: HD() ? (/gmhode/.test(alt()) ? [-13, -7, 27] : [-12.2, -10.5, 25.5]) : [-19, 3.5 + 3 * rr, 30], lookW: (HD() ? 0.95 : 0.85) * sm5((t - PIN - 1.35) / 0.9), hup: t > PIN + 1.6 ? [0, 1, 0] : null }); }
          else S.sm.pose(s => { const q = PM.at(sh - s), nk = Math.exp(-s * s / 200); return [q[0] + fwm[0] * ov * nk, q[1] + 2.2 * rr * nk + fwm[1] * ov * nk, q[2] + fwm[2] * ov * nk]; }, { look: [hp[0] + 16, hp[1] + 5 + 4 * rr, hp[2] + 8], lookW: 0.7 * sm5((t - PIN - 1.5) / 0.7) });
          const rg = S.sm.rg, ax = new T.Vector3(0, 1, 0), az = new T.Vector3(1, 0, 0), v = abs((SHM(t + 0.02) - SHM(t - 0.02)) / 0.04), wv = 0.05 + 0.05 * sm5(v / 60) + 0.05 * rr, ts = PIN + 1.75;
          /* følehornene (gjennomgangen: en sinus på 0,8 Hz per ledd, «tjue ganger for fort» for en kjede på 200 m): strake bak ham i fart, og når han bremser, svinger de forbi og bruker sekunder på å falle til ro.
             Svingen starter ved roten og vandrer utover (0,035 s per ledd), og et sakte liv (0,2 Hz) ligger under. */
          if (WR) for (const e of S.fe) { /* båndene (Delta Stream-følehornene): strake bak ham i fart, i lange buer når han står, og en bølge som vandrer ut mot tuppen; i brølet slår de ut */
              const a = t - ts - 0.04 * e.i, fa = sm5(v / 55), W = a > 0 ? Math.exp(-a / 1.6) * sin(TAU * 0.4 * a) : 0, bu = (1 - fa) * (0.018 + 0.012 * (e.g % 2)), bl = (0.012 + 0.0016 * e.i) * (1 - 0.6 * fa) * sin(TAU * 0.34 * t - 0.5 * e.i + e.g * 1.9 + (e.sd > 0 ? 0 : 0.8));
              rg.rot(e.n, az, (e.g < 2 ? -1 : 1) * bu * 0.75 + bl - 0.03 * W - 0.012 * rr).rot(e.n, ax, e.sd * (bu * 0.9 + 0.7 * bl + 0.02 * rr + 0.022 * W)); }
          else if (S.GD) for (const e of S.fe) { const a = t - ts - 0.035 * e.i, W = a > 0 ? Math.exp(-a / 1.5) * sin(TAU * 0.42 * a) : 0, amp = 0.03 * (1 + 0.05 * e.i), idle = 0.011 * (1 - sm5(v / 40)) * sin(TAU * 0.2 * t - 0.33 * e.i + e.g * 1.7);
              rg.rot(e.n, az, -amp * W + idle).rot(e.n, ax, e.sd * (0.4 * amp * W + 0.6 * idle)); }
          else for (const e of S.fe) { const ph = TAU * 0.8 * t - e.i * 0.44 + e.g * 1.7; rg.rot(e.n, ax, e.sd * wv * sin(ph)).rot(e.n, az, 0.7 * wv * sin(ph * 0.83 + 1.3)); }
          if (S.GD) { S.GD.uGa.value.set(0.4 + 0.16 * rr + 0.5 * Math.exp(-max(0, t - PST) / 0.35), 0.72 + 0.35 * rr, -4.6 - 5 * sm5(v / 80), 0); S.GD.uGc.value.set(1, 0.72, 0.17 + 0.1 * rr); }
          if (S.jw) rg.rot(S.jw, az, JAW * (0.7 * rr + 0.03));
          if (fm.mats.mask && !S.GD) { fm.mats.mask.uniforms.uCrack.value = 0.5 + 0.22 * rr + 0.4 * Math.exp(-max(0, t - PST) / 0.5); fm.mats.mask.uniforms.uCrackC.value.setRGB(1, 0.7, 0.16 + 0.1 * rr); } fm.eye(0, 0, WR ? 1.25 : 0.95); fm.set('uFlK', 0); fm.set('uMul', WR ? [0.78, 0.8, 0.78] : [0.55, 0.6, 0.62]); if (S.ML) { const g2 = Math.exp(-max(0, t - PST) / 0.6); S.ML.uPm.value.set(-16, 13, 24, 6.5 * sm5((t - PIN - 0.3) / 0.9)); S.ML.uPmC.value.set(0.5, 0.58, 0.68); S.ML.uPl.value.set(-2 + 4 * rr, 4, 9, (1.6 + 2.4 * rr) * sm5((t - PIN - 0.9) / 0.8)); S.ML.uPlC.value.set(0.9, 0.66, 0.3); } } },
      shots: [[0, (S, u, a, t) => { setC(S, camA(t), t); S.post.sh = X.hk(S, t, PUP, 1.1, 1.6, 's'); }],
        [PIN - 0.1, (S, u, a, t) => { setC(S, camB(t), t); const h = S.sm.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.sh = X.hk(S, t, PRO, 1.5, 2.2, 'b', h); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.26; S.post.spd = (S.GD ? 0.14 : 0.5) * roarK(t); S.post.spc = '#ffe9a0'; }]] });
    X.snd.rygull = () => { pks('Dragon Dance', 0.4, { rate: 0.7, len: 1.6, fade: 1 }); pks('Thunder', 0.4, { rate: 0.6, len: 2.4, fade: 1.6 }); if (hasT()) tone(880, 0, 0.9, 0.05, 'sine', 1320); return [30, 30, 80]; };
    const REGP = { spid: 384, swirl: 0, skin: SKIN, roar: () => PRO, look: REG.look, cues: [[0.15, 'rytrinn', 0], [0.45, 'rytrinn', 1], [0.75, 'rytrinn', 2], [PUP, 'rysus'], [PST, 'rygull'], [PRO, 'cry']],
      fx(S, t, P, q) { const sk = P.shock || (P.shock = []);
        for (const e of [[PUP, [PCX + 1, 12, PCZ + 6], 600, 22, 0.7], [PRO, S.sm.J[0], 620, 22, 0.8]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 12 + a * e[2], w: 30 + 40 * a, a: e[3] * (1 - a / e[4]) }); }
        /* gullperlene opp (han er en strek), og det gylne glimtet der fargen vipper */
        if (t > PUP && t < PST) { const J = S.sn.J, cp = K.camPos(); for (let k = 0; k < J.length; k += 2) { const q2 = K.proj(J[k][0], J[k][1], J[k][2]), d = len(sub([cp.x, cp.y, cp.z], J[k])); if (q2.z < 1 && d > 50) { C.blob(q2.x, q2.y, max(1.3, 380 / d) * 2.4, '#ffb030', 0.4, 1); C.blob(q2.x, q2.y, max(1, 266 / d), '#fff0c0', 0.8, 1); } } }
        { const a = t - PST; if (a > -0.2 && a < 1.1) { const sp = t < PIN - 0.1 ? K.proj(PCX, 760, PCZ) : K.proj((WR || WM)[1][0], (WR || WM)[1][1], (WR || WM)[1][2]), k = a < 0 ? sm5(1 + a / 0.2) : 1 - sm5(a / 1.1); if (sp.z < 1) { C.blob(sp.x, sp.y, 20 + 50 * k, '#fff6d8', 0.9 * k, 1); C.blob(sp.x, sp.y, 90 + 80 * k, '#ffc94a', 0.35 * k, 1); } } } } };
    { const F = grab('c3:384p', REGP), draw0 = F.draw, pre0 = F.pre;
      const mv = () => { const v = altV(); return v === 'v3' || v === 'r13' || v === 'r14' ? v : MGF() ? 'r13' : ''; };
      F.pre = () => { const v = mv(); return v ? altLoad(v).then(() => G3D.ready('c3:' + v + '_384p')) : pre0(); };
      F.draw = (t, P, cur) => { const v = mv(), A = v && X.fp384[v]; return A && G3D.isReady('c3:' + v + '_384p') ? A.draw(t, P, cur) : draw0(t, P, cur); }; } }

  /* ---------- Arenaen i kampen ('c3:384a'): toppen slik filmen sluttet. Natt, stjerner og måne bak stumpen av søylen hans, uværet langt unna i horisonten (det blinker
     stille), steinen fra søylen på gulvet, og tegnet som puster i gull. Han er Gen 5-bildet lyst av stedet (måne bakfra, gull nedenfra). Når stedet slår til, feier et
     vindkast over toppen og det lyner langt borte. I raseriet (Delta Stream) løftes toppen til stratosfæren om natta: bare stjerner, og ozonlaget som skimrer grønt.
     Med nøkkelen 'v3' i G3D.alt[384] bygges den gamle arenaen (klarvær), når fila er hentet. ---------- */
  const AHOME = [0.25, 0, -2.9], ACAM = [-3.6, 2.6, 15.2, 2.0, 5.4, -4, 38];
  if (typeof ARENA !== 'undefined') ARENA.def(384, { yh: 196, use: [], pose: { cz: 1, k: 1.22, km: 1.9 },   /* litt større i kampen (Jazz 8.12: «så dramatisk stor forskjell mellom intro og kamparena») */
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, '#04070f'); gr.addColorStop(0.7, '#0c1428'); gr.addColorStop(1, '#1a2440'); g.fillStyle = gr; g.fillRect(0, 0, 512, 244);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(214,226,255,${(0.25 + 0.6 * rnd(i, 5)).toFixed(2)})`; g.fillRect(floor(512 * rnd(i, 1)), floor(210 * rnd(i, 2)), 1, 1); } C.blob(396, 86, 26, '#eef2ff', 0.9, 1); C.blob(396, 86, 90, '#8fa4d8', 0.25, 1);
      const gc = g.createLinearGradient(0, 228, 0, 300); gc.addColorStop(0, '#1c2438'); gc.addColorStop(1, '#0c111c'); g.fillStyle = gc; g.fillRect(0, 228, 512, 80);
      const gf = g.createLinearGradient(0, 290, 0, 384); gf.addColorStop(0, '#2a2e3a'); gf.addColorStop(1, '#1a1c26'); g.fillStyle = gf; g.beginPath(); g.ellipse(256, 420, 420, 140, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(214,170,74,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(256, 372, 230, 46, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(256, 372, 112, 22, 0, 0, TAU); g.stroke(); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Hurricane']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  const AOLD = () => altV() === 'v3' && X.a384v3 ? X.a384v3 : null;
  X.arena(384, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
    cam: f => { const o = AOLD(); return o ? o.cam(f) : { fv: ACAM[6], cp: ACAM.slice(0, 3), kq: 0.02, tg: ACAM.slice(3, 6) }; },
    place(K, T, fig) { const o = AOLD(); if (o) { const S = o.place(K, T, fig); S.old = o; return S; } const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.wn.visible = false; S.rain.visible = false; S.dome.visible = false;
      S.plume = K.pts(46, i => { const a = rnd(i, 101) * TAU, r0 = 2.0 * rnd(i, 102); return { p: [PCX + cos(a) * r0, HST - 1 + 2 * rnd(i, 103), PCZ + sin(a) * r0], v: [0.4 * cos(a) + 0.5, 1.2 + 1.6 * rnd(i, 104), 0.4 * sin(a)], s: rnd(i, 108), b: 9 * rnd(i, 105), l: 9, z: 3 + 4 * rnd(i, 107) }; },
        { loop: 1, g: -0.15, drag: 0.5, px: 150, c: ['#4c5c70', '#343c4a', '#1c2028'], fade: 0.25, a: 0.3, sz0: 0.6, sz1: 2.4, shade: 1 }); return S; },
    dress(S, K, T, fig, m) { if (S.old) return S.old.dress(S, K, T, fig, m); S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { if (S.old) return S.old.state(S, t, o, st); const { p2, fT } = st, fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.2) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.2), rg = sm5(p2);
      S.gly = 0.3 + 0.14 * pu + 0.7 * fk + 1.1 * zap + 0.08 * rg;   /* ry1: svakere i fase 2 (før 0,25 · rg) */ S.arF = fa >= 0.45 ? 0.7 * lyn1(fa - 0.45) : 0.16 * lyn1((t % 7.3) - 3.1) + 0.12 * lyn1((t % 11.7) - 8.2); S.arD = fa >= 0.45 ? [0.5, 0.12, -0.86] : [sin(floor(t / 7.3) * 2.4), 0.06, -cos(floor(t / 7.3) * 2.4) * 0.8 - 0.4];
      stage(S, t, 1, rg); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); for (const m of S.st) { m.uniforms.uFlK.value = 0; }
      S.zap = zap; S.fk = fk; S.chg = chg; S.rg = rg; S.pu = pu; S.fa = fa; },
    scene(As, S3, sn, q) { if (S3.old) return S3.old.scene(As, S3, sn, q); const P = q.P, g = C.g, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, rg = S3.rg || 0, pu = S3.pu || 0, fa = S3.fa == null ? -1 : S3.fa;
      if (fa >= 0.3 && fa < 1.5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = (fa - 0.3) * (1.6 + rnd(i, 3)) - rnd(i, 5) * 0.5; if (k < 0 || k > 1) continue; const y = 120 + 230 * rnd(i, 7), x = 560 - 660 * k, l = 50 + 90 * rnd(i, 9);
          g.strokeStyle = `rgba(190,214,255,${(0.4 * sin(k * PI)).toFixed(3)})`; g.lineWidth = 1 + rnd(i, 11); g.beginPath(); g.moveTo(x, y + k * 26); g.lineTo(x + l, y + k * 26 - 7); g.stroke(); } g.restore(); }
      C.lightSet({ amb: EDK() ? C.blend('#74849f', '#687698', rg) : C.blend('#8fa2cc', '#7c8cc0', rg), sat: 0.98, lift: C.blend('#070b16', '#03050c', rg), lights: [{ col: '#cfdcff', a: 0.16, h: 0.5 }, { col: '#ffd27a', a: 0.14 * pu + 0.4 * fk + 0.4 * zap, h: 0.3 }], rim: [{ col: '#e4ecff', dx: 0.5, dy: -1, a: 0.45 + 0.1 * rg }, { col: '#ffcf70', dx: -0.2, dy: 1, a: 0.16 + 0.1 * pu }],
        me: { amb: C.blend('#8fa2cc', '#7c8cc0', rg), sat: 0.98, lights: [{ col: '#cfdcff', a: 0.16, h: 0.6, top: 1 }, { col: '#ffd890', a: 0.3 * zap + 0.2 * chg + 0.08 * pu, h: 0.5 }], rim: [{ col: '#e4ecff', dx: 0.45, dy: -1, a: 0.6 }] } });
      C.contact(As.foe[0] + 4, As.foe[1] + 30, 46 * As.fk, { a: 0.3, col: '#05070c', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#05070c', sy: 0.2 });
      P.bloom = 0.26 + 0.2 * zap + 0.1 * fk; P.bloomT = 0.62; P.vig = 0.3 + 0.1 * rg; P.vigc = '#020308'; P.grain = 0.03; P.grade = { tint: '#dfe6ff', sat: 0.96, con: 0.98, lift: '#04060b', exp: EXPO * (EDK() ? 0.88 : 1.08) };   /* runde 13: arenaen har lyset filmen slutter med (før 8 % mer, runde 2) */ if (zap > 0.5) P.sh = (P.sh || 0) + 1.3 * zap; } });
  X.rq384 = { Q, PA, PB, M, SH, place, stage, mkSnake, mkRings, SC };
})();
