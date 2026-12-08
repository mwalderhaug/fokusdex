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
  /* klippene */
  const CUT = [0, Q.IN, FOR, Q.SMELL - 0.5, Q.HERO - 0.22, Q.A1 - 0.04, Q.UP, Q.LIFT - 0.34, Q.LIFT + 1.56, Q.BACK];   /* ti bilder (runde 10: brølet har ikke eget bilde lenger; kameraet trekkes ut i det samme bildet). Inn i det stille når musikken faller (7,4), det vide bildet på slaget 16,04, og etter nedslaget klipper vi til vandreren og tilbake (Jazz 8.12) */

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
    const S = { rg, f, sig, L: sig[NJ], J, UP, head: [0, 0, 1], hup: [0, 1, 0],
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
        f.root.position.set(J[5][0] - S0 * P0[5].x, J[5][1] - S0 * P0[5].y, J[5][2] - S0 * P0[5].z); f.root.rotation.set(0, 0, 0); return S; } };
    return S; };

  /* ---------- Himmelen (3D, mykt): natt og uvær. Et skydekke over oss og et under (uværet rundt tårnet), lyn inne i skyene (uLd: retning og styrke), hullet han slår
     i dekket (uHole: retning og vinkelradius) med stjerner og måne bak, årene av grønt lys som brer seg i skyene fra hullet (uVn: front, styrke, bredde), og uClr:
     skyene tynnes ut til de er borte. uStrat = 1: over alt vær (bare stjerner, måne og uværet langt under). Ingen flate er lys lenger enn et glimt. ---------- */
  const SKYF = `varying vec3 vW; uniform vec4 uLd[4]; uniform vec4 uHole, uVn; uniform vec3 uMoon, uVnC; uniform float uClr, uExp, uStrat, uStar;
${CO}
float cden(vec2 w){ return fbm(w + .7 * vec2(vn(w * .6 + 3.), vn(w * .6 + 11.))) * .72 + fbm(w * 2.9 + 7.) * .28; }
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y;
  vec3 nt = mix(vec3(.04, .058, .115), vec3(.014, .022, .056), smoothstep(-.1, .75, h));
  { vec3 q = d * 90., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); nt += vec3(.8, .86, 1.) * step(.97, r) * smoothstep(.3, .04, length(f)) * uStar * (.35 + .65 * hs(r * 91.)); }
  float md = max(dot(d, uMoon), 0.); nt += vec3(.86, .9, 1.) * (smoothstep(.9988, .9993, md) * .8 + pow(md, 160.) * .25 + pow(md, 22.) * .13 + pow(md, 5.) * .05);
  nt += vec3(.03, .2, .13) * uStrat * exp(-pow((h - .03) / .025, 2.)) * (.6 + .4 * vn(vec2(atan(d.z, d.x) * 9., uTime * .15)));   /* ozonlaget skimrer i randen */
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

  /* Figuren får to punktlys i to harde trinn (lykta, og lyset fra hans egen kraft): lagt inn i denne figurens egne materialer, ikke i motoren. */
  const figLights = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 0, 0, 0)), uPlC: K.uv(new T.Vector3(1.4, 0.8, 0.36)), uPm: K.uv(new T.Vector4(0, 0, 0, 0)), uPmC: K.uv(new T.Vector3(0.4, 1.2, 0.7)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPm; uniform vec3 uPlC, uPmC;\nvoid main(){').replace(a, a + ' { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .3); col += base * uPlC * (step(.1, lq) * .35 + step(.3, lq) * .65); dq = uPm.xyz - vW; lq = max(dot(N, normalize(dq)), 0.) * uPm.w / (1. + dot(dq, dq) * .012); col += base * uPmC * (step(.1, lq) * .4 + step(.32, lq) * .6); }');
      Object.assign(m.uniforms, U); m.needsUpdate = true; } return U; };

  /* ---------- Stedet ---------- */
  const COLS = [[-11.2, 5.6, 0], [-12.4, -1.2, 0], [-9.6, -8.4, 1], [11.6, -6.2, 0], [12.6, 0.6, 1], [-9.4, 10.2, 1], [-2.6, -13.6, 0], [5.6, -13.0, 0]];   /* søylegangen: x, z, knekt */
  const place = (T, S) => {
    S.SKY = { uLd: K.uv([0, 1, 2, 3].map(() => new T.Vector4(0, 1, 0, 0))), uHole: K.uv(new T.Vector4(0, 1, 0, 0)), uVn: K.uv(new T.Vector4(0, 0, 0.03, 0)), uVnC: K.uv(new T.Vector3(0.35, 1, 0.6)), uMoon: K.uv(new T.Vector3(...MOON)), uClr: K.uv(0), uExp: K.uv(1), uStrat: K.uv(0), uStar: K.uv(1) };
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
    S.dust = K.pts(420, i => { const b = 7.4 * rnd(i, 81), a = rnd(i, 82) * TAU, y = 1.5 + 30 * Math.pow(b / 7.4, 1.1) * (0.6 + 0.4 * rnd(i, 83)), v = 0.5 + 1.4 * rnd(i, 84); return { p: [PCX + cos(a) * (RPIL + 0.4), y, PCZ + sin(a) * (RPIL + 0.4)], v: [cos(a) * v, -1.5, sin(a) * v], b, l: 1.8 + 1.4 * rnd(i, 85), z: 0.25 + 0.6 * rnd(i, 86) * rnd(i, 87) }; },
      { t0: Q.B[1], g: 9, drag: 0.3, px: 150, c: ['#a8a294', '#7a766c', '#4a4844'], fade: 0.5, a: 0.6, sz0: 0.8, sz1: 1.4 }); S.scene.add(S.dust);
    S.steam = K.pts(150, i => { const a = rnd(i, 91) * TAU, r0 = 2.5 + 3 * rnd(i, 92), v = 7 + 20 * rnd(i, 93) * (0.5 + 0.5 * rnd(i, 99)), up = rnd(i, 94); return { p: [PCX + cos(a) * r0, 0.6 + 3.2 * up, PCZ + sin(a) * r0], v: [cos(a) * v, 0.6 + 3.5 * up * up, sin(a) * v], b: 0.25 * rnd(i, 95) * rnd(i, 96), l: 4.5 + 4.5 * rnd(i, 97), z: 6 + 9 * rnd(i, 98) }; },
      { t0: Q.LIFT, g: -0.35, drag: 1.15, px: 150, c: ['#3c6a5c', '#5e6c84', '#465066'], fade: 0.35, a: 0.58, sz0: 0.5, sz1: 1.7, shade: 1, near: 2.2 }); S.scene.add(S.steam);
    S.plume = K.pts(70, i => { const a = rnd(i, 101) * TAU, r0 = 2.2 * rnd(i, 102); return { p: [PCX + cos(a) * r0, HST - 1 + 2 * rnd(i, 103), PCZ + sin(a) * r0], v: [0.5 * cos(a) + 0.5, 1.6 + 2.4 * rnd(i, 104), 0.5 * sin(a)], b: 0.2 + 9.5 * rnd(i, 105), l: 4 + 3 * rnd(i, 106), z: 3.5 + 4.5 * rnd(i, 107) }; },
      { t0: Q.LIFT, g: -0.2, drag: 0.5, px: 150, c: ['#7486a0', '#566278', '#3a4252'], fade: 0.3, a: 0.42, sz0: 0.6, sz1: 2.2, shade: 1 }); S.scene.add(S.plume);
    S.gust = K.pts(190, i => { const b = 3.4 * rnd(i, 131); return { p: [-0.6 + 8 * (rnd(i, 132) - 0.5), 0.08 + 1.7 * rnd(i, 133) * rnd(i, 134), 2.6 - 4.5 * rnd(i, 135)], v: [1.6 * (rnd(i, 136) - 0.5), 0.5 * rnd(i, 137), 7 + 7 * rnd(i, 138)], b, l: 0.8 + 0.9 * rnd(i, 139), z: 0.35 + 1.7 * rnd(i, 140) * rnd(i, 141) }; },
      { t0: Q.LIFT + 1.2, g: -0.3, drag: 0.25, px: 150, c: ['#9aa6ba', '#6e788c', '#4c5466'], fade: 0.45, a: 0.5, sz0: 0.7, sz1: 1.8, near: 0.9 }); S.scene.add(S.gust);
    /* rusket som renner av hodet og nakken når han reiser seg (Jazz 8.12: lyd og bevegelse av en stor kropp): faller med ekte tyngde, så høyden synes */
    S.shed = K.pts(520, i => { const tb = Q.B[0] + 0.25 + 3.3 * Math.pow(rnd(i, 151), 0.8), sq = -2.6 + 21 * rnd(i, 152) * rnd(i, 159), q = neckAt(sq, tb), a = rnd(i, 153) * TAU;
      return { p: [q[0] + cos(a) * RB * 0.75, q[1] - RB * 0.5 * rnd(i, 154), q[2] + sin(a) * RB * 0.75], v: [0.4 * cos(a), -0.2 - 0.8 * rnd(i, 155), 0.4 * sin(a)], b: tb - Q.B[0], l: 1.8 + 1.4 * rnd(i, 156), z: 0.14 + 0.36 * rnd(i, 158) * rnd(i, 150) }; },
      { t0: Q.B[0], g: GRAV * 1.25, drag: 0.08, px: 150, pix: 1, c: ['#4a4b50', '#37383d', '#26272b'], fade: 0.8, floor: 0.03, id: 206 }); S.scene.add(S.shed);
    S.shedD = K.pts(120, i => { const tb = Q.B[0] + 0.3 + 3.2 * Math.pow(rnd(i, 251), 0.8), sq = -2 + 18 * rnd(i, 252) * rnd(i, 259), q = neckAt(sq, tb), a = rnd(i, 253) * TAU;
      return { p: [q[0] + cos(a) * RB * 0.6, q[1] - RB * 0.6, q[2] + sin(a) * RB * 0.6], v: [0.5 * cos(a) + 0.3, -1.0 - 1.2 * rnd(i, 255), 0.5 * sin(a)], b: tb - Q.B[0], l: 1.6 + 1.2 * rnd(i, 256), z: 0.7 + 1.1 * rnd(i, 258) }; },
      { t0: Q.B[0], g: 1.2, drag: 0.5, px: 150, c: ['#59606e', '#474d5a', '#343945'], fade: 0.35, a: 0.3, sz0: 0.5, sz1: 1.9, shade: 1 }); S.scene.add(S.shedD);
    /* ankomsten (Jazz 8.12: «mer støv som fyker og dekker en del av rayquaza … Det blir litt for plutselig at han står der»): store banker av støv og damp som driver på tvers mellom oss og ham */
    S.veil = K.pts(130, i => ({ p: [-16 + 19 * rnd(i, 162), 2 + 19 * rnd(i, 163), -4 + 13 * rnd(i, 164)], v: [6 + 5 * rnd(i, 165), 0.2 + 1.0 * rnd(i, 166), 0.5 + 2.0 * rnd(i, 167)], b: 4 * rnd(i, 161), l: 2.2 + 1.5 * rnd(i, 168), z: 4 + 5.5 * rnd(i, 169) }),
      { loop: 1, g: -0.12, drag: 0.3, px: 150, c: ['#4c566c', '#3a4256', '#292f3e'], fade: 0.45, a: 0.6, sz0: 0.2, sz1: 1.5, shade: 1, near: 2.6 }); S.scene.add(S.veil);
    /* brølet synes i verden (Jazz 8.12: «så brøler han (ser effekt av brølet)»): det som er igjen av støv og damp, blåses utover langs gulvet, og en ring går over steinen */
    S.blow = K.pts(330, i => { const a = rnd(i, 171) * TAU, r0 = 3.2 + 5 * rnd(i, 172), v = 17 + 24 * rnd(i, 173), up = rnd(i, 174) * rnd(i, 175); return { p: [PCX + cos(a) * r0, 0.25 + 11 * up, PCZ + sin(a) * r0 + 1.5], v: [cos(a) * v, 0.3 + 3.0 * up, sin(a) * v], b: 0.02 + 0.34 * rnd(i, 176), l: 1.0 + 1.0 * rnd(i, 177), z: 1.6 + 3.2 * rnd(i, 178) }; },
      { t0: Q.ROAR, g: -0.2, drag: 0.85, px: 150, c: ['#74809a', '#56607a', '#383f52'], fade: 0.3, a: 0.52, sz0: 0.5, sz1: 1.7, shade: 1, near: 4.5 }); S.scene.add(S.blow);
    S.rring = K.light(0, '#b4c2e0'); S.rring.visible = false; S.scene.add(S.rring);
    S.shards = K.shards(64, i => { const a = rnd(i, 111) * TAU, y = 4 + 26 * rnd(i, 112), v = 5 + 17 * rnd(i, 113); return { p: [PCX + cos(a) * RPIL, y, PCZ + sin(a) * RPIL], v: [cos(a) * v, 3 + 9 * rnd(i, 114), sin(a) * v], r: [3 * rnd(i, 115), 4 * rnd(i, 116), 2 * rnd(i, 117)], s: rnd(i, 118), b: 0.12 * rnd(i, 119), l: 4.5, z: 0.5 + 1.3 * rnd(i, 120) * rnd(i, 121) }; }, { c: '#8f8676', grey: 0.5, seed: 12 }); S.shards.visible = false; S.scene.add(S.shards);
  };
  const fxStage = (S, t) => { const a = t - Q.LIFT, u = m => m.material.uniforms;
    const rb = t - Q.ROAR, zk = t >= Q.BACK ? min(2.3, 0.554 / Math.tan((S.fov || 58) * RAD / 2)) : 1;   /* zk: punktene følger zoomen, så støvet er like stort i verden når kameraet er tett på */
    S.dust.visible = t > Q.B[1] && t < Q.A1 + 3.5; S.steam.visible = a >= 0 && a < 9.5; S.plume.visible = a >= 0; u(S.steam).uA.value = 0.6 * (1 - 0.92 * sm5((rb - 0.08) / 0.5));
    S.shed.visible = S.shedD.visible = t > Q.B[0] && t < Q.B[0] + 7;
    S.veil.visible = t >= Q.BACK - 0.05 && rb < 0.7; if (S.veil.visible) u(S.veil).uA.value = 0.7 * (1 - 0.6 * sm5((t - Q.BACK - 0.3) / 3.2)) * (1 - sm5((rb - 0.06) / 0.42));
    S.blow.visible = rb >= 0 && rb < 2.2; for (const m of [S.steam, S.plume, S.veil, S.blow]) u(m).uPx.value = 300 * zk;
    S.rring.visible = rb >= 0.04 && rb < 1.0; if (S.rring.visible) { const r = 4 + 44 * (rb - 0.04); S.rring.position.set(PCX, 0.07, PCZ + 1.5); S.rring.scale.set(r, 1, r); u(S.rring).uA.value = 0.55 * (1 - (rb - 0.04) / 0.96); }
    S.gust.visible = a >= 1.2 && a < 5.6; S.beam.visible = a >= 0 && a < 0.8; if (S.beam.visible) u(S.beam).uBm.value.set(mix(11, 6.5, sm5(a / 0.25)), 2600, mix(2700, -80, sm5((a - 0.42) / 0.34)), 1);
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
  const flashAt = t => { let k = 0, d = null, hit = 0; for (const q of LYN) { const v = lyn1(t - q[0]) * q[1]; if (v > k) { k = v; d = q[2]; hit = q[2] ? 0 : 1; } } return [k, d ? nrm(d) : k > 0 ? nrm(sub(headAt(t), camPos(t))) : [0, 1, 0], hit]; };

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
    const up = ar ? 0 : sm5((t - Q.UP) / 0.01) * (1 - sm5((t - Q.LIFT + 0.34) / 0.01)), grn = post && !ar ? Math.exp(-a / 0.42) : 0, stm = post && !ar ? sm5(a / 0.5) * (1 - sm5((a - 1.6) / 4.4)) : 0, stm1 = post && !ar ? sm5(a / 0.6) * (1 - sm5((a - 2.0) / 2.6)) : 0, mo = post ? sm5((a - 0.5) / 2.6) : 0, rbl = ar ? 1 : sm5((t - Q.ROAR - 0.04) / 1.25), clr = ar ? 0.84 : post ? 0.58 * sm5((a - 0.6) / 5.5) + 0.26 * rbl : 0, arr = !ar && t >= Q.BACK - 1e-6 ? 1 - c01((t - Q.BACK - 0.15) / 2.8) : 0;   /* rbl: brølet blåser bort det siste av skydekket · arr: støvet står tett når kameraet kommer tilbake */
    K.far(6000); U.uGlow.value = 0;
    if (up || rg > 0.5) { U.uFog.value.set(900, 6000, 0.3); U.uDisB.value = 1 - max(up, rg); } else U.uFog.value.set(mix(mix(mix(40, 60, mo), 5, stm), 1.5, stm1), mix(mix(mix(380, 700, mo), 44, stm), 17, stm1), mix(0.9, 0.97, stm));
    if (arr > 0) { U.uFogC.value.multiplyScalar(1 - 0.6 * sm5(arr * 1.3));   /* støvet er mørkt (natt): første forsøk målte 34 % snittlys i ankomsten, mot 23 % i forrige utgave */ U.uFog.value.x = mix(U.uFog.value.x, 3, sm5(arr * 1.6)); U.uFog.value.y = min(U.uFog.value.y, 25 * Math.exp(2.0 * (1 - arr) * (1 - arr) + 0.9 * (1 - arr))); }   /* tåkas ytterkant vokser jevnt fra 25 enheter (han står 23 unna) */
    U.uFogC.value.setRGB(0.075 + 0.1 * F + 0.04 * grn + 0.07 * stm * mo + 0.05 * mo, 0.09 + 0.12 * F + 0.26 * grn + 0.085 * stm * mo + 0.06 * mo, 0.13 + 0.17 * F + 0.12 * grn + 0.1 * stm * mo + 0.085 * mo);
    const kd = post || up ? MOON : [0.1, 1, 0.2], kk = min(1, F * 2); U.uKey.value.set(mix(kd[0], fd[0], kk), mix(kd[1], fd[1], kk), mix(kd[2], fd[2], kk)).normalize();
    U.uKeyC.value.setRGB(0.115 + 0.2 * F + 0.2 * mo + 0.2 * up, 0.14 + 0.23 * F + 0.24 * mo + 0.24 * up, 0.2 + 0.3 * F + 0.34 * mo + 0.36 * up); U.uShC.value.setRGB(0.04 + 0.03 * F + 0.03 * mo, 0.05 + 0.035 * F + 0.03 * grn + 0.036 * mo, 0.078 + 0.05 * F + 0.05 * mo);
    const rd = post || up ? MOON : fd; U.uRim.value.set(rd[0], rd[1] * 0.5, rd[2]).normalize(); U.uRimC.value.setRGB(0.62, 0.72, 1); U.uRimK.value = max(0.14 + 0.86 * min(1, F * 1.5), 0.95 * mo, 0.95 * up);
    /* himmelen: lynet i skyene, hullet han slår i dekket (A3), årene av grønt fra nedslaget, og skyene som tynnes ut */
    for (let i = 0; i < 4; i++) sk.uLd.value[i].set(0, 1, 0, 0); if (F > 0.01) sk.uLd.value[0].set(fd[0], fd[1], fd[2], (fl[2] ? 0.44 : 0.36) * F);
    const ho = ar ? 0.6 : t < Q.A3 ? 0 : 0.2 * sm5((t - Q.A3) / 0.4) + 0.14 * sm5((t - Q.A3) / 5) + (post ? 0.2 * sm5(a / 6) + 0.62 * rbl : 0), hp = [PCX, 300, PCZ], cp = camPos(t), hd = up || ar ? [0.05, 1, 0.02] : nrm(sub(hp, cp));
    sk.uHole.value.set(hd[0], hd[1], hd[2], ho); sk.uClr.value = clr; sk.uStrat.value = max(up, rg); sk.uStar.value = 1; sk.uExp.value = 1 + 0.5 * grn;
    sk.uVn.value.set(post && !ar ? 0.15 + 3.4 * sm5(a / 0.85) : 0, post && !ar ? 1.5 * (1 - sm5((a - 0.5) / 2.2)) : 0, 0.035, 0);
    for (const m of S.st) { const q = m.uniforms; q.uLa.value.set(mix(fd[0], MOON[0], mo), mix(fd[1], MOON[1], mo), mix(fd[2], MOON[2], mo), 0.62 * F + 0.62 * mo); q.uDm.value.set(dm[0], dm[1], dm[2], dm[3]); q.uGly.value = S.gly || 0; q.uLb.value.set(0, 0.5, -0.86, 1.5 * grn); q.uHot.value.set(PCX, 0, PCZ, post && !ar ? 1.6 * Math.exp(-a / 5) + 0.25 : 0); q.uWet.value = ar ? 0.35 : 1; }
    const r = S.rain.u, rk = ar ? 0 : post ? 1 - sm5(a / 0.7) : 1 + 0.45 * (1 - sm5((t - Q.IN) / 3)); S.rain.visible = rk > 0.01 && !up; r.uDm.value.set(dm[0], dm[1], dm[2], post ? -9 : dm[3]); r.uBl.value.set(PCX, 4, PCZ, post ? 4 + 130 * a : -9); r.uRn.value.w = rk; r.uRc.value.set(0.24 + 0.6 * F, 0.28 + 0.68 * F, 0.4 + 0.85 * F);
    S.dome.visible = !post && !up && !ar; S.dome.position.set(dm[0], dm[1], dm[2]); S.dome.scale.setScalar(dm[3]); S.dome.material.uniforms.uDa.value = 0.02 + 0.1 * F;
    if (/lys/.test(alt())) { U.uKeyC.value.setRGB(0.95, 0.95, 0.95); U.uShC.value.setRGB(0.4, 0.42, 0.46); U.uFog.value.set(900, 6000, 0.2); }
    { const md = ar ? AMOON : MOON; sk.uMoon.value.set(md[0], md[1], md[2]); }
    S.pil.visible = !post; S.stump.visible = post && !ar;   /* i kampen står ikke stumpen bak ham (Jazz 8.12: «fjern pilaren bak») */ S.stm = stm; S.F = F; S.fd = fd; S.dm = dm; S.post1 = post; S.up = up; S.grn = grn; S.mo = mo; S.arr = arr; };


  /* ---------- Brendan: gangen og skuespillet (del 3, Opus 8.12) ----------
     Jazz 8.12: «Ta en runde med opus som fikser på bevegelsene og brendan sine animasjoner slik at gangen og alt blir bedre.» og «Det må være mening i bevegelser og hendelser.»
     Modellen står i T-stilling uten klipp, så alt lages her med X.rig (dreiningene i figurens ramme: X venstre, Y opp, Z fram; modellens enheter, 3,1 høy):
     · fotavtrykkene planlegges én gang: en fot løftes når den andre har båret en stund, og settes ned foran hofta der hofta er når den lander, så føttene står fast fra hælen
       treffer til tåa slipper. Steglengden og takten følger farten (1,8 steg i sekundet ved 0,72 enheter/s, kortere og langsommere steg når han går sakte).
     · foten ruller over hælen (tåa 14° opp når den treffer), står flat, og løfter hælen over tåballen til tåa slipper (34°); tærne ligger flate mens hælen er oppe. Beina er IK, kneet mot foten.
     · hofta synker når beina står langt fra hverandre (de rekker ikke lenger), går til siden over foten som bærer, vrir seg med beinet som svinger og synker på svingsiden;
       brystet vrir mot hofta, og venstre arm (den uten lykt) svinger mot høyre bein, litt etter det.
     · hodet ser dit han går og etter det som skjer, og holder blikket stødig mens kroppen går under; lykta henger som en pendel fra hånda (den svinger av hånda som akselererer).
     Skuespillet, en grunn for hver bevegelse: skynder seg i regnet med hodet ned · går roligere og retter seg opp når regnet stopper · ser bort på halen han går forbi · går saktere og
     løfter lykta når han ser hodet · stopper og snur seg mot det · rykker til og tar et skritt bak når ringene tennes · stivner når øyet åpnes · rygger mens hodet reises over ham og
     holder armen opp · følger ham med blikket opp i himmelen · snur ansiktet bort og dekker det i smellet, og trykket dytter ham et skritt bak · senker armen og ser opp mot ham ·
     kryper sammen og tar et skritt bak når brølet treffer. */
  const BRW = { v0: 0.72, d0: 0.39, w: 0.05, toe: 6 * RAD, lead: 0.45, clr: 0.05, hs: 14 * RAD, lo: 34 * RAD };
  /* stegene etter at han har stoppet: [fot (0 venstre, 1 høyre), løft, ned, kroppens retning fra stoppet (grader, minus = til høyre), fram, ut (fra stoppunktet, i kroppens ramme), hælen
     (grader ned i landingen: + tåa opp, − tåa først), hælen opp ved løftet (grader)]. De to første er vendingen mot hodet, og tidene deres flyttes til etter det siste skrittet i gangen. */
  /* hendelsene han svarer på (Q): ringene tennes, øyet åpnes, hodet reises, han er borte, nedslaget, trykket når ham, lykta dør, kameraet er tilbake, brølet når ham, og navnet */
  const BRE = { rg: Q.SMELL + 0.12, ey: Q.EYE + 0.04, up: Q.B[0] + 0.42, gone: Q.B[2] + 0.3, sky: Q.B[2] + 1.0, hit: Q.LIFT + 0.03, push: Q.HIT2 + 0.02, calm: Q.LIFT + 2.39, back: Q.BACK - 0.39, roar: Q.ROAR + 0.3, roar2: Q.ROAR + 1.9, name: Q.NAME + 0.5 };
  const BSTEP = [[1, 13.44, 13.86, -36, 0.02, 0.055, 4, 8], [0, 13.9, 14.34, -70, 0.05, 0.06, 6, 10], [1, BRE.rg + 0.04, BRE.rg + 0.32, -70, -0.15, 0.065, -6, 6], [0, BRE.up + 0.03, BRE.up + 0.53, -70, -0.17, 0.065, 8, 12],
    [1, BRE.push + 0.02, BRE.push + 0.28, -70, -0.29, 0.07, -6, 6], [0, BRE.roar + 0.03, BRE.roar + 0.3, -70, -0.35, 0.07, -6, 6]];
  const BTURN = -70 * RAD, BSH = [[BRE.rg, 0.42, -0.08], [BRE.up, 0.62, -0.08], [BRE.push, 0.36, -0.08], [BRE.roar, 0.34, -0.07]];   /* hodet ligger 70° til høyre for stien når han stopper · hofta flyttes bakover med stegene (tid, varighet, enheter) */
  const mkBrendan = (T, f) => {
    const RG = X.rig(f), BB = RG.B, P0 = n => [BB[n].p.x, BB[n].p.y, BB[n].p.z];
    const LEG = [['LThigh', 'LLeg', 'LFoot', 'LToe'], ['RThigh', 'RLeg', 'RFoot', 'RToe']], ARM = [['LShoulder', 'LArmA', 'LForeArm', 'LHand'], ['RShoulder', 'RArmA', 'RForeArm', 'RHand']], FING = [['LFingerB', 'LFingerC', 'LFingerD'], ['RFingerB', 'RFingerC', 'RFingerD']];
    const PH = P0('Hips'), PS = ['Spine1', 'Spine2', 'Spine3'].map(P0), PN = P0('Neck'), PD = P0('Head');
    const TH = LEG.map(l => P0(l[0])), KN = LEG.map(l => P0(l[1])), AN = LEG.map(l => P0(l[2])), LA = len(sub(KN[0], TH[0])), LB = len(sub(AN[0], KN[0])), AY = AN[0][1];
    const CL = ARM.map(l => P0(l[0])), SHO = ARM.map(l => P0(l[1])), UA = len(sub(P0('LForeArm'), SHO[0])), FA = len(sub(P0('LHand'), P0('LForeArm')));
    const HEEL = -0.11 - AN[0][2], BALL = 0.21 - AN[0][2];   /* hælen og tåballen fra ankelen langs foten (målt på flaten: hælen −0,14, tåballen 0,21, tåspissen 0,38) */
    /* kvaternionene: frame() er dreiningen som tar to retninger i hvile (a0, og b0 vinkelrett på den) til to nye; put() skriver benets egen dreining når forelderens samlede er Dp */
    const Qn = () => new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), M0 = new T.Matrix4(), M1 = new T.Matrix4(), I0 = new T.Quaternion();
    const qAx = (ax, an) => Qn().setFromAxisAngle(va.set(ax[0], ax[1], ax[2]).normalize(), an), rv = (q, a) => { va.set(a[0], a[1], a[2]).applyQuaternion(q); return [va.x, va.y, va.z]; };
    const frame = (a0, b0, a1, b1) => { b0 = nrm(perp(b0, a0)); b1 = nrm(perp(b1, a1)); const c0 = cross(a0, b0), c1 = cross(a1, b1);
      M0.makeBasis(va.set(a0[0], a0[1], a0[2]), vb.set(b0[0], b0[1], b0[2]), vc.set(c0[0], c0[1], c0[2])); M1.makeBasis(va.set(a1[0], a1[1], a1[2]), vb.set(b1[0], b1[1], b1[2]), vc.set(c1[0], c1[1], c1[2]));
      return Qn().setFromRotationMatrix(M1.multiply(M0.transpose())); };
    const put = (n, Dp, Db) => { if (BB[n]) BB[n].d = Dp ? Dp.clone().invert().multiply(Db) : Db.clone(); };
    /* to ledd (lår og legg, overarm og underarm) til et mål, med kneet eller albuen mot pole; utenfor rekkevidde strekkes leddet mot målet */
    const ik = (H, A, pole, a, b) => { let d = sub(A, H), c = len(d); const cm = (a + b) * 0.9995; if (c > cm) { d = mul(d, cm / c); c = cm; } c = max(c, abs(a - b) + 1e-3);
      const u = nrm(d), ca = (a * a + c * c - b * b) / (2 * a * c), sa = Math.sqrt(max(0, 1 - ca * ca)), w = nrm(perp(pole, u)); return { K: add(H, add(mul(u, a * ca), mul(w, a * sa))), W: add(H, mul(u, c)), w }; };
    /* ---- planen: fotavtrykkene langs stien (i verden), regnet én gang ---- */
    const vAt = t => (WSH(t + 0.004) - WSH(t - 0.004)) / 0.008, stepL = v => BRW.d0 * Math.pow(max(v, 0.02) / BRW.v0, 0.55);
    const yawS = s => { const d = WP.dir(min(s, WSL - 0.4), 0.4); return Math.atan2(d[0], d[2]); };
    const fpAt = (x, z, y, sd, fw, ut) => { const g = sd ? -1 : 1; return { x: x + sin(y) * fw + cos(y) * ut * g, z: z + cos(y) * fw - sin(y) * ut * g, y: y + g * BRW.toe }; };
    const E = [[], []], C0 = WP.at(WSL), Y0 = yawS(WSL), Y1 = Y0 + BTURN, ST = BSTEP.map(b => b.slice());
    { const pl = [null, null], tp = [0, 0], T0 = -3, DT = 1 / 240; let sw = null;
      { const v = vAt(T0), d = stepL(v), s = WSH(T0); [[0, BRW.lead * d, T0], [1, BRW.lead * d - d, T0 - 0.28]].forEach(([sd, ds, tl]) => { const p = WP.at(s + ds), q = fpAt(p[0], p[2], yawS(s + ds), sd, 0, BRW.w); q.s = s + ds; pl[sd] = q; tp[sd] = tl; E[sd].push({ t0: tl - 1, t1: tl, fr: q, to: q, hs: BRW.hs, lo: BRW.lo }); }); }
      for (let t = T0; t < 13.6; t += DT) {
        if (sw) { if (t < sw.t1) continue; pl[sw.sd] = sw.to; tp[sw.sd] = sw.t1; sw = null; }
        const v = vAt(t); if (v < 0.07) continue;
        const j = pl[0].s <= pl[1].s ? 0 : 1, d = stepL(v), per = d / max(v, 0.2), tsw = min(0.5, max(0.36, 0.78 * per)), tds = max(0.07, per - tsw);
        if (t - tp[1 - j] < tds) continue;
        const t1 = t + tsw, s1 = WSH(t1) + BRW.lead * stepL(vAt(t1)), p = WP.at(s1), q = fpAt(p[0], p[2], yawS(s1), j, 0, BRW.w); q.s = s1;
        sw = { sd: j, t0: t, t1, fr: pl[j], to: q, hs: BRW.hs * c01(v / 0.35), lo: BRW.lo * c01(0.25 + v / BRW.v0) }; E[j].push(sw); pl[j] = null; }
      /* vendingen starter når det siste skrittet har landet (og den foten har stått litt) */
      const last = [E[0][E[0].length - 1].t1, E[1][E[1].length - 1].t1], a0 = max(ST[0][1], last[1] + 0.22, max(last[0], last[1]) + 0.1), b0 = max(ST[1][1], a0 + 0.46);
      ST[0][2] += a0 - ST[0][1]; ST[0][1] = a0; ST[1][2] += b0 - ST[1][1]; ST[1][1] = b0; }
    for (const b of ST) E[b[0]].push({ t0: b[1], t1: b[2], to: fpAt(C0[0], C0[2], Y0 + b[3] * RAD, b[0], b[4], b[5]), hs: b[6] * RAD, lo: b[7] * RAD });
    for (const e of E) { e.sort((p, q) => p.t0 - q.t0); for (let k = 1; k < e.length; k++) e[k].fr = e[k - 1].to; }
    const HS = []; E.forEach((e, sd) => e.forEach(s => HS.push([s.t1, sd]))); HS.sort((p, q) => p[0] - q[0]);
    const TURN = [ST[0][1] - 0.08, ST[1][2] - ST[0][1] + 0.12];   /* kroppen dreies mens føttene setter seg */
    /* ---- foten på tiden t: ankelen i verden, retningen, foten (θ: + tåa opp) og tærne ---- */
    const angMix = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
    const ankW = (q, th) => { const pv = th >= 0 ? HEEL : BALL, fw = (-pv * cos(th) - AY * sin(th) + pv) * BRS, up = (-pv * sin(th) + AY * cos(th)) * BRS; return [q.x + sin(q.y) * fw, up, q.z + cos(q.y) * fw]; };
    const footAt = (sd, t) => { const e = E[sd]; let k = 0; while (k + 1 < e.length && e[k + 1].t0 <= t) k++; const s = e[k], n = e[k + 1];
      if (t < s.t1) { const u = c01((t - s.t0) / (s.t1 - s.t0)), a0 = ankW(s.fr, -s.lo), a1 = ankW(s.to, s.hs), h = sm5(u), th = mix(-s.lo, s.hs, sm5((u - 0.1) / 0.8)), cl = BRW.clr * min(1, (s.t1 - s.t0) / 0.32) * sin(PI * Math.pow(u, 0.8));
        return { p: [mix(a0[0], a1[0], h), mix(a0[1], a1[1], h) + cl, mix(a0[2], a1[2], h)], y: angMix(s.fr.y, s.to.y, h), th, toe: th, sw: 1 }; }
      const tl = t - s.t1, rl = s.hs * (1 - sm5(tl / (s.hs >= 0 ? 0.12 : 0.09))), hr = n ? max(s.t1 + 0.55 * (n.t0 - s.t1), n.t0 - 0.3) : 1e9, up = n && t > hr ? n.lo * Math.pow(c01((t - hr) / (n.t0 - hr)), 1.5) : 0, th = rl - up;
      return { p: ankW(s.to, th), y: s.to.y, th, toe: max(0, th), sw: 0 }; };
    /* ---- hofta: stedet (stien, så stoppunktet med stegene bakover), retningen og gangens fase (u fra en landing til den neste, og hvilken fot som bærer) ---- */
    const shiftAt = t => BSH.reduce((n, k) => n + k[2] * sm5((t - k[0]) / k[1]), 0);
    const center = t => { const p = WP.at(WSH(t)), sh = shiftAt(t); return [p[0] + sin(Y1) * sh, p[2] + cos(Y1) * sh]; };
    const bodyYaw = t => yawS(WSH(t)) + BTURN * sm5((t - TURN[0]) / TURN[1]);
    const gaitAt = t => { let i = 0; while (i + 1 < HS.length && HS[i + 1][0] <= t) i++; const a = HS[i], b = HS[i + 1]; return { u: b ? c01((t - a[0]) / max(0.05, b[0] - a[0])) : 1, sd: a[1] }; };
    /* ---- skuespillet: målene er trinn i tiden med en grunn hver (over), og fjærene gir bevegelsen ---- */
    const crouch = X.follow(t => 0.3 * stp(t, BRE.rg, BRE.ey) + 0.14 * stp(t, BRE.ey, BRE.sky) + 0.05 * stp(t, BRE.sky, BRE.hit) + 0.5 * stp(t, BRE.hit, BRE.push) + 0.78 * stp(t, BRE.push, BRE.calm) + 0.24 * stp(t, BRE.calm, BRE.back) + 0.12 * stp(t, BRE.back, BRE.roar) + 0.62 * stp(t, BRE.roar, BRE.roar2) + 0.42 * stp(t, BRE.roar2, 99), { f: 1.5, z: 0.75, t0: 12 });
    const flinch = X.follow(t => [BRE.rg, BRE.hit, BRE.push, BRE.roar].reduce((n, q) => n + stp(t, q, q + 0.2), 0), { f: 3.4, z: 0.5, t0: 12 });
    const guard = X.follow(t => 0.4 * stp(t, BRE.up, BRE.gone) + stp(t, BRE.hit + 0.04, BRE.calm) + stp(t, BRE.roar + 0.02, 99) * (1 - 0.3 * stp(t, BRE.name, 99)), { f: 2.0, z: 0.8, t0: 12 });
    const lu = X.follow(t => 0.6 * stp(t, 11.0, BRE.rg), { f: 1.2, z: 0.85, t0: 9 }), li = X.follow(t => 0.8 * stp(t, BRE.rg, BRE.rg + 0.94) + 0.45 * stp(t, BRE.rg + 0.94, BRE.gone) + stp(t, BRE.hit, BRE.calm) + 0.8 * stp(t, BRE.roar, 99), { f: 2.4, z: 0.7, t0: 12 });
    const ll = X.follow(t => 0.75 * stp(t, BRE.gone, BRE.hit) + 0.9 * stp(t, BRE.calm, BRE.roar), { f: 0.9, z: 0.9, t0: 18 });
    /* blikket: et punkt i verden, og en fjær som lar hodet finne det (blikket leder, brystet følger en tredel) */
    const TAIL = [8.6, 1.0, 6.4], SCAN = [PCX - 1, 6, PCZ + 3], RING = [PCX + 4, 2, PCZ + 7], RQH = t => t < Q.LIFT ? neckAt(0, t) : RHEAD;
    const gaze = X.follow(t => { const a = WP.at(min(WSL + 1, WSH(t) + 1.9)), c = center(t); let g = [a[0], 0.5, a[2]];
      g = mix3(g, TAIL, 0.8 * sm5((t - 8.3) / 0.5) * (1 - sm5((t - 9.4) / 0.5)));
      g = mix3(g, RQH(t), sm5((t - 10.4) / 0.9) * (1 - sm5((t - BRE.hit + 0.02) / 0.1)) + sm5((t - BRE.calm + 0.02) / 0.5) * (1 - sm5((t - BRE.roar) / 0.1)) + 0.6 * sm5((t - BRE.name) / 0.6));
      g = mix3(g, SCAN, 0.7 * sm5((t - 13.95) / 0.45) * (1 - sm5((t - 14.85) / 0.5)));
      g = mix3(g, RING, 0.6 * sm5((t - BRE.rg + 0.06) / 0.15) * (1 - sm5((t - BRE.rg - 0.39) / 0.3)));
      const away = [c[0] + cos(Y1) * 1.3 + sin(Y1) * 0.4, 0.15, c[1] - sin(Y1) * 1.3 + cos(Y1) * 0.4];   /* bort og ned, til venstre for ham, når smellet og brølet kommer */
      return mix3(g, away, max(sm5((t - BRE.hit + 0.02) / 0.12) * (1 - sm5((t - BRE.calm + 0.02) / 0.5)), sm5((t - BRE.roar) / 0.12) * (1 - sm5((t - BRE.name) / 0.6)))); }, { f: 2.0, z: 0.9, t0: -2 });
    /* lykta: en fjær på hånda med målets fart (så den henger rett i jevn fart) gir pendelen: utslaget = −akselerasjonen · ℓ / g */
    const handAp = t => { const c = center(t), y = bodyYaw(t), g = gaitAt(t), sw = (g.sd ? -1 : 1) * 0.012 * min(1.3, vAt(t) / BRW.v0) * sin(PI * g.u), L = lu(t), Li = li(t), fo = 0.11 + 0.12 * L - 0.05 * Li, ut = -0.07 + sw;
      return [c[0] + sin(y) * fo + cos(y) * ut, 0.56 + 0.17 * L - 0.05 * ll(t), c[1] + cos(y) * fo - sin(y) * ut]; };
    const lamp = X.follow(handAp, { f: 1.0, z: 0.18, t0: -2, mf: 1 });
    const act = (S, t, o) => {
      RG.reset(); const v = vAt(t), gk = min(1.3, v / BRW.v0), g = gaitAt(t), sg = g.sd ? -1 : 1, pu = PI * g.u, g2 = gaitAt(t - 0.08), aw = -(g2.sd ? -1 : 1) * cos(PI * g2.u) * gk, wd = o.wd || 0;   /* aw: venstre arm fram (+) når høyre bein er fram, litt etter */
      const al = -sg * 5.5 * RAD * gk * cos(pu), be = sg * 3.2 * RAD * gk * sin(pu), sway = sg * 0.012 * gk * sin(pu);   /* hofta: vrir med beinet som svinger, synker på svingsiden og går mot foten som bærer */
      const cr = c01(crouch(t)), fl = flinch(t), gd = c01(guard(t)), psi = bodyYaw(t), c = center(t), cy = cos(psi), sy = sin(psi), rx = c[0] + cy * sway, rz = c[1] - sy * sway;
      const Dh = qAx([0, 1, 0], al).multiply(qAx([0, 0, 1], be)).multiply(qAx([1, 0, 0], (3 + 12 * cr) * RAD)), HJ = TH.map(h => add(PH, rv(Dh, sub(h, PH))));
      /* hoftas høyde: stående med litt bøyde knær (lavere når han kryper sammen), men aldri høyere enn beina rekker til føttene (en myk minste verdi): da synker hofta i dobbeltstøtten */
      const F = [footAt(0, t), footAt(1, t)], Lm = 0.993 * (LA + LB) * BRS, cs = [-(0.01 + 0.006 * min(1, gk) + 0.15 * cr) * BRS];
      for (let i = 0; i < 2; i++) { const h = HJ[i], hx = rx + (h[0] * cy + h[2] * sy) * BRS, hz = rz + (-h[0] * sy + h[2] * cy) * BRS, a = F[i].p, dx = Math.hypot(a[0] - hx, a[2] - hz); cs.push(a[1] + Math.sqrt(max(0, Lm * Lm - dx * dx)) - h[1] * BRS); }
      const mn = min(...cs), ry = mn - 0.004 * Math.log(cs.reduce((n, x) => n + Math.exp(-(x - mn) / 0.004), 0));
      f.root.position.set(rx, ry, rz); f.root.rotation.set(0, psi, 0); f.root.scale.setScalar(BRS);
      const loc = a => { const x = (a[0] - rx) / BRS, y = (a[1] - ry) / BRS, z = (a[2] - rz) / BRS; return [x * cy - z * sy, y, x * sy + z * cy]; };
      for (let i = 0; i < 2; i++) { const n = LEG[i], ft = F[i], yr = ft.y - psi, r = ik(HJ[i], loc(ft.p), [sin(yr) + (i ? -0.12 : 0.12), 0, cos(yr)], LA, LB);
        const Dt = frame(nrm(sub(KN[i], TH[i])), [0, 0, 1], nrm(sub(r.K, HJ[i])), r.w), Dl = frame(nrm(sub(AN[i], KN[i])), [0, 0, 1], nrm(sub(r.W, r.K)), r.w);
        const Df = qAx([0, 1, 0], yr).multiply(qAx([1, 0, 0], -ft.th)), Dtt = qAx([0, 1, 0], yr).multiply(qAx([1, 0, 0], -ft.toe)); put(n[0], Dh, Dt); put(n[1], Dt, Dl); put(n[2], Dl, Df); put(n[3], Df, Dtt); }
      put('Hips', null, Dh);
      /* blikket (i figurens ramme): dreiningen og høyden, mykt begrenset; hodet ned i regnet, når han kryper sammen og når han rykker til */
      const gz = loc(gaze(t)), gl = nrm(sub(gz, PD)); let gy = Math.atan2(gl[0], gl[2]), gp = Math.atan2(gl[1], Math.hypot(gl[0], gl[2])); gy = 1.7 * Math.tanh(gy / 1.7); gp = 1.05 * Math.tanh(gp / 1.05) - (12 * wd + 14 * cr + 10 * fl) * RAD * (1 - 0.6 * gd);
      const ty = -0.55 * al + 0.3 * gy, tx = (3 + 2 * min(1, gk) + 10 * wd + 22 * cr + 8 * fl) * RAD - 0.25 * max(0, gp - 0.35), tz = -0.45 * be;   /* brystet: mot hofta, en tredel etter blikket, fram i regnet og når han kryper sammen, bakover når han ser høyt opp */
      const Ds = qAx([0, 1, 0], ty).multiply(qAx([1, 0, 0], tx)).multiply(qAx([0, 0, 1], tz)), Ds1 = I0.clone().slerp(Ds, 0.35), Ds2 = I0.clone().slerp(Ds, 0.7), Ds3 = Ds;
      put('Spine1', null, Ds1); put('Spine2', Ds1, Ds2); put('Spine3', Ds2, Ds3);
      const gd3 = [cos(gp) * sin(gy), sin(gp), cos(gp) * cos(gy)], Dhd = frame([0, 0, 1], [0, 1, 0], gd3, nrm(mix3([0, 1, 0], rv(Ds3, [0, 1, 0]), 0.5))), Dn = Ds3.clone().slerp(Dhd, 0.42); put('Neck', Ds3, Dn); put('Head', Dn, Dhd);
      /* armene: skuldrene trekkes opp i regnet og når han rykker til; venstre svinger eller holdes opp foran ansiktet, høyre holder lykta (fram, løftet, inntil kroppen eller nede) */
      const p2 = add(PS[0], rv(Ds1, sub(PS[1], PS[0]))), p3 = add(p2, rv(Ds2, sub(PS[2], PS[1]))), hd = add(add(p3, rv(Ds3, sub(PN, PS[2]))), rv(Dn, sub(PD, PN))), shr = 0.06 + 0.1 * wd + 0.28 * fl + 0.12 * gd;
      for (let i = 0; i < 2; i++) { const n = ARM[i], gs = i ? -1 : 1, Dc = Ds3.clone().multiply(qAx([0, 0, 1], gs * shr)), sh = add(add(p3, rv(Ds3, sub(CL[i], PS[2]))), rv(Dc, sub(SHO[i], CL[i]))); let W, pole, curl;
        if (!i) { const ph = 20 * RAD * aw, ab = 9 * RAD, ua = [sin(ab), -cos(ab) * cos(ph), cos(ab) * sin(ph)], ep = (10 + 16 * max(0, aw)) * RAD, fa = add(mul(ua, cos(ep)), mul(nrm(perp([0, 0, 1], ua)), sin(ep)));
          const Wsw = add(sh, rv(Ds3, add(mul(ua, UA), mul(fa, FA)))), Whf = add(sh, rv(Ds3, [-0.1, -0.36, 0.36])), Wgd = add(hd, rv(Ds3, [-0.05, -0.06, 0.3]));
          W = gd < 0.5 ? mix3(Wsw, Whf, gd * 2) : mix3(Whf, Wgd, gd * 2 - 1); pole = rv(Ds3, nrm(mix3([0.3, 0, -1], [1, -0.5, -0.15], c01(gd * 1.5)))); curl = mix(0.22, 0.12, gd); }
        else { const L = max(0, lu(t)), Li = max(0, li(t)), Ll = max(0, ll(t)), wb = max(0, 1 - L - Li - Ll), sm = wb + L + Li + Ll, sw2 = -0.03 * aw, ws = [wb / sm, L / sm, Li / sm, Ll / sm];
          const PT = [[0.02, -0.64, 0.3 + sw2], [0.04, -0.18, 0.66], [0.08, -0.5, 0.18], [-0.06, -0.76, 0.12]], PP = [[-0.7, -0.25, -0.65], [-0.6, -0.7, -0.3], [-0.8, -0.4, -0.4], [-0.3, 0, -1]];
          W = add(sh, rv(Ds3, PT.reduce((s, q, k) => add(s, mul(q, ws[k])), [0, 0, 0]))); pole = rv(Ds3, nrm(PP.reduce((s, q, k) => add(s, mul(q, ws[k])), [0, 0, 0]))); curl = 0.9; }
        const r = ik(sh, W, pole, UA, FA), Du = frame([gs, 0, 0], [0, 0, -1], nrm(sub(r.K, sh)), r.w), Dfo = frame([gs, 0, 0], [0, 0, -1], nrm(sub(r.W, r.K)), r.w), Dw = Dfo.clone().multiply(qAx([0, 0, 1], -gs * 0.25));
        put(n[0], Ds3, Dc); put(n[1], Dc, Du); put(n[2], Du, Dfo); put(n[3], Dfo, Dw);
        for (const fn of FING[i]) { let Dp = Dw, a = 0; for (let k = 1; k <= 3; k++) { a += curl * [0.9, 1.1, 0.7][k - 1]; const Dk = Dw.clone().multiply(qAx([0, 0, 1], -gs * a)); put(fn + k, Dp, Dk); Dp = Dk; } } }
      f.apply();
      /* lykta henger fra knokene: pendelen (lamp) dreier den om hanken, og hanken står i hånda */
      const G = o.G, hp = f.at(BB.RFingerB1 ? 'RFingerB1' : 'RHand'), e = sub(lamp(t), handAp(t)), pq = Qn().setFromUnitVectors(va.set(0, -1, 0), vb.set(e[0], -0.0975, e[2]).normalize()), gq = pq.multiply(qAx([0, 1, 0], psi));
      G.quaternion.copy(gq); G.scale.setScalar(LSC); vc.set(0.128 * LSC, 0.375 * LSC, 0.15 * LSC).applyQuaternion(gq); G.position.set(hp.x - vc.x, hp.y - vc.y, hp.z - vc.z);
      return { psi, plan: E }; };
    return { act, E, HS, TURN, footAt }; };   /* E, HS, footAt: til verktøyene (raids3d/rayquaza/verktoy/brgang.js) */

  /* Vandreren og lykta */
  const wander = (S, t) => { const G = S.wn, w = wnAt(t), bob = 0.016 * sin(t * 6.6) * c01(w.v * 2), dd = len(sub([w.p[0], 0.4, w.p[2]], S.dm.slice(0, 3))), a = t - Q.LIFT, wd = S.post1 ? Math.exp(-max(0, a - 1.3) / 1.2) * sm5(a / 0.12) : 1 - sm5((S.dm[3] - dd + 0.6) / 1.6);
    const lookUp = sm5((t - Q.HERO) / 1.2) * (1 - sm5((t - Q.LIFT + 0.1) / 0.2)), rhit = hit(t, Q.ROAR + 0.3, 1.5) * sm5((t - Q.ROAR - 0.3) / 0.12), brace = S.post1 ? max(sm5(a / 0.15) * (1 - 0.6 * sm5((a - 3.5) / 3)), 0.4 + 0.5 * rhit) : 0;
    G.visible = !S.up; const yaw = Math.atan2(w.d[0], w.d[2]);
    if (S.br) { /* Brendan (del 3): gangen og skuespillet i mkBrendan (over); her bare lykta og fargene */
      const f = S.br; f.root.visible = !S.up; S.bk.act(S, t, { G, wd, a });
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
    roar: X.follow(TGT.roar, { f: 1.6, z: 0.95, t0: Q.ROAR - 0.5 }), neck: X.follow(TGT.roar, { f: 1.0, z: 1, t0: Q.ROAR - 0.5 }), jaw: X.follow(TGT.jaw, { f: 4, z: 0.9, t0: Q.B[0] }) };
  /* Jazz 8.12: «Så må den våkningen se litt mer langsom når han reiser hodet.» Hodet løftes over LIFTD sekunder (før: en fjær på rundt 1,2 s), og blikket finner oss etterpå */
  const LIFTD = 3.3, liftAt = t => sm5((t - Q.B[0] + 0.2) / LIFTD), lookAt = t => sm5((t - Q.B[0] - 0.5) / 2.0);
  const neckAt = (s, t) => { const sh = SH(t), mv = sm5((sh - M.rest) / 13), lf = liftAt(t) * (1 - mv), fw = PA.dir(sh, 0.6), q = PA.at(sh - max(0, s)), nk = Math.exp(-s * s / 150), nk2 = Math.exp(-(s - 13) * (s - 13) / 40), k = lf * (1.2 * nk - 2.6 * nk2) + max(0, -s);
    return [q[0] + fw[0] * k, q[1] + lf * (8.6 * nk + 0.5 * nk2), q[2] + fw[2] * k]; };   /* nakkens plass i løftet (til rusket som renner av); s < 0 = foran hodeleddet */
  const upCoil = p => { const dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, k = (1 - sm5((r - 5.5) / 3)) * (1 - sm5((p[1] - 34) / 6)); return nrm([dx / r * 0.75 * k, 1 - 0.4 * k, dz / r * 0.75 * k]); };
  /* armene: hviler langs kroppen, ut fra kroppen når hodet løftes, lagt bakover i fart, åpne i oppspillet og i brølet. Hver arm sin egen fjær. */
  const armT = t => { const v = abs(speed(t)), fast = sm5((v - 6) / 30), sl = t < Q.B[0] ? 1 : 0, lift = t >= Q.B[0] && t < Q.LIFT ? 1 : 0, top = stp(t, Q.UP - 1, Q.LIFT), post = t >= Q.LIFT ? 1 : 0, ro = t >= Q.ROAR ? 1 : 0, wu = stp(t, Q.ROAR - 1.6, Q.ROAR), cq = top * Q.STAIR.reduce((n, q) => n + (t >= q ? 0.25 : 0), 0), dr = 0.04 * X.noise(t, 31, 0.3);   /* cq: armene trekkes inn for hvert ladetrinn høyt oppe */
    return [1.2 * fast * (1 - top) + 0.5 * (1 - lift) * (1 - post) + 0.45 * post - 0.2 * top + dr, 0.25 * lift * (1 - fast) - 0.7 * sl - 0.5 * top * (1 - fast) - 0.95 * post - 0.2 * wu + 0.55 * ro * post - 0.35 * cq, -0.4 * (1 - fast) * (1 - post) - 0.75 * post - 0.25 * wu + 0.45 * ro * post - 0.4 * cq - dr]; };   /* del 3: armene trekkes inn i oppspillet og slås ut med klørne i brølet */
  const ARM = [X.follow(armT, { f: 1.6, z: 0.6, t0: 0 }), X.follow(armT, { f: 1.3, z: 0.65, t0: 0 })];
  const arms = (S, sn, t) => { const rg = sn.rg, T = S.T; [1, -1].forEach((sd, i) => { const n = sd > 0 ? 'L' : 'R', a = ARM[i](t); rg.rot(n + 'Arm', new T.Vector3(0, sd, 0), a[0]).rot(n + 'Arm', new T.Vector3(0, 0, sd), a[1]); rg.rot(n + 'ForeArm', new T.Vector3(0, sd, 0), a[2]); }); };
  /* Del 1 (til nedslaget): hvilen, løftet, toget rundt søylen og opp, og oppspillet høyt oppe. Kroppen ligger på PA bak hodet. I hvilen puster kveilen; i fart er
     kroppen på banen (ingen bølger: den er en pil); når han henger, går en langsom bølge bakover, og halen lever. */
  const actA = (S, t) => { const f = S.f, sh = SH(t), mv = sm5((sh - M.rest) / 13), lf = liftAt(t) * (1 - mv), lk = lookAt(t) * (1 - mv), w = wnAt(t), fw = PA.dir(sh, 0.6), br = 0.045 * (1 - mv), hg = sm5((t - Q.TOP + 1.2) / 1.4), cg = t > Q.STAIR[0] - 0.2 ? SPG.chg(t) : 0, dv = 1 - sm5((t - Q.LIFT + 0.72) / 0.3);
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
    let lookP = eye, lookW = 0.75 * sm5((t - Q.STAIR[0] + 0.4) / 1.0); if (t <= Q.TOP - 1) { const p0 = cl(0), fe = nrm(sub(p0, cl(S.sn.sig[1]))), ld = nrm(sub(eye, p0)), k = 0.5 * lk * (1 - sm5((t - Q.B[2] + 1.1) / 1.8)), slr = (a, b, w) => { const om = Math.acos(max(-1, min(1, dot(a, b)))); return om < 1e-3 || w < 1e-4 ? a : nrm(add(mul(a, sin((1 - w) * om)), mul(b, sin(w * om)))); };
      /* hodet leder inn i svingen når han glir i gang og skrur seg opp (del 3): det ser 7 enheter fram langs banen, så vendingen starter før kroppen svinger (før: 130–280 grader/s rett etter hvilen) */
      const wA = 0.6 * sm5((sh - M.rest - 2) / 8) * (1 - sm5((t - Q.A1 + 1) / 1.5)), la = nrm(sub(PA.at(sh + 7), p0)), d2 = slr(slr(fe, la, wA), ld, k);
      if (k > 1e-4 || wA > 1e-4) { lookP = add(p0, mul(d2, 12)); lookW = 1; } else lookW = 0; }   /* uten blikk: hodet langs banen */
    S.sn.pose(cl, { upAt: upCoil, upW: 0.5, look: lookP, lookW, hup: t > Q.TOP - 1 ? null : [0, 1, 0] }); arms(S, S.sn, t);
    S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * (0.04 + 0.6 * max(0, SPG.jaw(t))));
    f.eye(0, t < Q.EYE ? 0.5 : t < Q.EYE + 0.1 ? 0.75 : 0, t < Q.EYE ? 0.1 : 0.95); };
  /* Del 2 (etter nedslaget): kveilet rundt stumpen, nakken i en S over toppen. Han legger seg til rette mens dampen står, bøyer seg ned mot oss, trekker seg tilbake
     (oppspillet: silhuetten blir større og holdes) og brøler. */
  const SHB = t => MBs.rest;   /* han ligger i ro når kameraet er tilbake */
  const RDIR = nrm([0.94, 0, 0.34]);
  const actB = (S, t) => { const f = S.f, sh = SHB(t), w = wnAt(t), h0 = PB.at(sh), to = nrm([w.p[0] - h0[0], 0, w.p[2] - h0[2]]), le = SPG.lean(t), pre = SPG.pre(t), rr = SPG.roar(t), nkR = SPG.neck(t), br = 0.12;
    const cl = s => { const u = sh - s, p = PB.at(u), dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, onC = (1 - sm5((r - 5.2) / 2)) * c01(s / 6), b = br * onC * sin(TAU * 0.2 * t - s * 0.045), nk = Math.exp(-s * s / 170), nh = Math.exp(-s * s / 50), nk2 = Math.exp(-(s - 14) * (s - 14) / 50);
      /* del 3 (Opus 8.12; Jazz: «Rett før brølet blir det også veldig unaturlig, og plutselig rare bevegelser til høyre»): svaien til siden er borte (den hadde ingen grunn). Han puster tungt etter
         stupet (rolig og dypt, og roligere etter hvert), nikker ned mot treneren når ringene tennes, og spiller opp stort: brystet løftes, nakken trekkes bak og opp i en høy S (hodet 3,5 opp og
         2,5 tilbake), holdes med et sakte innpust, og brølet kaster hodet fram og litt ned mot oss. Et skjelv går ned gjennom kroppen når brølet starter. */
      const bp = 0.32 * Math.exp(-max(0, t - Q.BACK) / 2.2) * (1 - c01(pre)) * sin(PI * 0.4 * (t - Q.BACK)) ** 2, sk = 0.25 * sm5((t - Q.ROAR) / 0.05) * Math.exp(-max(0, t - Q.ROAR) / 0.7) * sin(TAU * (5 * (t - Q.ROAR) - s / 22)) * c01((s - 6) / 10);
      const fwd = 1.0 * le * nk - pre * (1.0 * nk + 1.5 * nh) + rr * (3.0 * nh + 1.2 * (nk - nh)) + 0.6 * nkR * (nk - nh), dwn = 1.4 * le * nk - pre * (2.0 * nk + 1.5 * nh) - bp * nk + rr * 1.2 * nh - 0.4 * nkR * (nk - nh) + sk;
      return [p[0] + dx / r * b + to[0] * fwd, p[1] - dwn, p[2] + dz / r * b + to[2] * fwd]; };
    const lk = mix3([w.p[0], 1.2, w.p[2]], [-4.7, 4.5, 14.5], c01(0.2 * pre + 0.8 * c01(nkR)));   /* blikket: ned på treneren, og så løftet mot oss i brølet, så gapet synes fra kameraet i det vide bildet */
    S.sn.pose(cl, { upAt: upCoil, upW: 0.5, look: lk, lookW: 0.9, hup: [0, 1, 0] }); arms(S, S.sn, t);
    S.rw = t >= Q.ROAR - 0.045 ? c01(SPG.jaw(t)) : 0; S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * (0.04 + 0.8 * max(0, SPG.jaw(t))));
    f.eye(0, 0, 0.95); };

  /* ---------- Kameraene: der et menneske kunne stått, lavt, og stille i de store øyeblikkene (stativ). Ni bilder på femti sekunder. ---------- */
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
    /* 7 høyt oppe, under ham: hele silhuetten mot månen, og ladningen som går gjennom kroppen */
    t => { const k = sm5((t - Q.UP) / 4.6), c = [PCX + 15, 1492, PCZ + 3.5], d = mix(74, 68, k); return [c[0] - MOON[0] * d + 2 - 2 * k, c[1] - MOON[1] * d, c[2] - MOON[2] * d, c[0], c[1], c[2], 44]; },
    /* 8 tilbake på toppen: nedslaget, uten klipp på treffet */
    t => [-3.4, 0.45, 13.4, 0.9, 8.4, -7.5, 56],
    /* 9 vandreren, tett på: trykket og dampen går forbi, steinen faller, lykta dør. Nedreisen og landingen ser vi ikke */
    t => { const w = wnAt(t), k = sm5((t - Q.LIFT - 1.56) / 1.8); return [w.p[0] + 0.9 - 0.15 * k, 0.34, w.p[2] - 2.7 + 0.2 * k, w.p[0] - 0.1, 0.62 * WSC, w.p[2], 40]; },
    /* 10 kameraet er tilbake, tett på hodet i støvet som fyker forbi. Ringene tennes, kameraet trekkes ut (ZOOM → WIDE) til hele toppen med treneren foran, og så står det stille mens han brøler
       og brølet virker (Jazz 8.12: «kamera er på han så zoomes kamera utover og så brøler han (ser effekt av brølet)»). Ett bilde, ett stativ: en zoom og et lite tilt */
    t => { const z = sm5((t - Q.ZOOM) / (Q.WIDE - Q.ZOOM)), dr = 0.5 * sm5((t - Q.BACK) / (Q.ZOOM - Q.BACK + 0.4)), fv = 2 * Math.atan(Math.exp(mix(Math.log(Math.tan(15.5 * RAD)), Math.log(Math.tan(31 * RAD)), z))) / RAD;
      return [-4.7, 0.45, 14.5, mix(1.5 - dr * 0.4, 0.5, z), mix(12.9 + dr * 0.5, 10.3, z), mix(-2.6, -5.5, z), fv]; }];
  camPos = t => SRC[shotOf(t)](t).slice(0, 3);
  const RIG = ['stativ', 'stativ', 'kran', 'stativ', 'hand', 'stativ', 'heli', 'stativ', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: i === 9 ? 6 : 1.4, z: i === 9 ? 1 : 0.9, amp: i === 4 ? 0.5 : i === 6 ? 0.4 : 1 }));
  function shotOf(t) { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return i; }
  const setCam = (S, i, t) => { const c = LIVE[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(); S.sky.position.copy(cp); if (S.xl) K.face(S.xl); };
  const dbCam = S => { if (G3D.dbc384) S.dbc = G3D.dbc384; if (!(G3D.dbc384 || /db\d/.test(alt())) || !S.dbc) return 0; const c = S.dbc; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.post.vig = 0.5; return 1; };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { if (dbCam(S)) return; setCam(S, i, t); const P = S.post; P.vig = 0.5;
    if (i === 0) P.fade = 1 - seg(t, 0.05, 1.6);
    if (i === 3) P.sh = X.hk(S, t, Q.B[0], 0.5, 0.35, 'f') + X.hk(S, t, Q.B[1], 0.7, 0.5, 'f') + X.hk(S, t, Q.B[2], 0.6, 0.6, 's') + X.rk(S, 0.25 * sm5((t - Q.B[1]) / 1.2), 1.6);
    if (i === 4) P.sh = X.rk(S, 0.4, 1.8) + X.hk(S, t, Q.HERO, 0.6, 0.8, 's');
    if (i === 5) P.sh = X.hks(S, t, STRIKE, 0.4, 0.5, 's') + X.rk(S, 0.25 * (1 - sm5((t - Q.A3 - 1) / 3)), 1.6);
    if (i === 6) { P.vig = 0.42; P.fade = 0.4 * sm5((t - Q.LIFT + 0.4) / 0.06); }
    if (i === 7) { const b = t - Q.LIFT; P.fade = max(0, 0.55 * (1 - sm5((t - CUT[7]) / 0.1))); P.fl = b < 0.03 ? 0 : 0.3 * max(0, 1 - (b - 0.03) / 0.3); P.flc = '#66f0a4';
      P.sh = X.hk(S, t, Q.LIFT, 1.3, 3.4, 'e', [PCX, 6, PCZ]) + X.hk(S, t, Q.HIT2, 1.0, 1.6, 's') + X.rk(S, 0.8 * sm5(b / 0.1) * (1 - sm5((b - 0.8) / 2.6)), 2.2); }
    if (i === 8) P.sh = X.rk(S, 0.5 * (1 - sm5((t - Q.LIFT - 1.56) / 1.6)), 2.0);
    if (i === 9) { P.sh = X.hk(S, t, Q.ROAR, 1.3, 1.1, 'b', S.sn.J[0]) + X.hk(S, t, Q.SETTLE, 0.5, 0.3, 'f'); X.mouth(S, S.f, Q.ROAR, t); P.spd *= 0.4; P.spc = '#c8ffd8'; } }]);   /* brølet rister lite: kameraet står, og det er verden som svarer */

  /* Personen er Brendan (ORAS-treneren, pack/3d/brendan.glb: 70 ledd uten animasjoner, i T-stilling) når pakken har ham; ellers figuren som er bygget i motoren (mkWanderer).
     BRS: høyden i filmen (1,12 enheter; den bygde figuren var 0,87) delt på modellens høyde (settes i make). LSC: lyktas størrelse. Aksene er målt med akser.js: ArmA z senker armen (speilet),
     y− fører arm, underarm og lår fram, y+ bøyer kneet, og y+ på rygg, nakke og hode bøyer bakover (ser opp). */
  let BRS = 0.32; const BRH = 1.12, LSC = 1.3, hasBr = () => { if (/nobr/.test(alt())) return false; try { return BRok || (typeof PACK !== 'undefined' && !!PACK.man && PACK.man['3d'].f.indexOf('brendan.glb') >= 0); } catch (_) { return false; } };
  let BRok = false; try { if (G3D.src) Promise.resolve(G3D.src('brendan.glb')).then(u => { BRok = !!u; }, () => {}); } catch (_) {}   /* verktøysidene har ikke PACK: der spør vi motorens kilde når fila lastes */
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
    R.uRa.value.set(0, a < 0 ? 0 : 1.05 + min(0.7, 0.6 * zap) + 0.35 * chg, kam, a < 0 ? 30 : mix(26, -4, sm5(a / 0.72))); R.uRb.value.set(gf, pulse, 0.12 + 0.2 * chg, kg); S.chg = chg; };

  G3D.def('c3:384', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: 0, mus: { get song() { return hasSong() ? 'Sky Pillar' : undefined; }, get bed() { return iPakken(BED) ? BED : ''; }, auto: 57.4, next: { fade: 0.6, gap: 0.3, at: 2.7, hit: 5.2 } },   /* introlåta «Sky Pillar» på filmens klokke, og kamplåta etter Continue (inn på 2,7 s, smellet 5,20 avslutter virvelen) */
      /* lydsengen følger filmens klokke (work/raids3d/rayquaza/lyd/bed.py) */
    fig: 2, get models() { return hasBr() ? ['rayquaza', 'brendan'] : ['rayquaza']; }, edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); fxPlace(T, S);
      const gl = K.model('rayquaza'); if (!gl) throw new Error('rayquaza.glb mangler i pakken');
      const f = K.figure(gl, { glow: [[/BodyA1|BodyB1/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.sn = mkSnake(T, f, null, SC); S.RG = mkRings(T, f); S.FL = figLights(T, f); f.set('uKf', nrm([-0.3, 0.8, 0.5]));
      { const gb = K.model('brendan'); if (gb) { const fb = K.figure(gb, { id: 240 }); fb.clear(); fb.apply(); const bx = new T.Box3().setFromObject(fb.root), h = bx.max.y - bx.min.y; BRS = BRH / (h > 0.1 ? h : 3.1); fb.root.scale.setScalar(BRS); S.scene.add(fb.root); S.figs.push(fb); S.br = fb; S.BL = figLights(T, fb);
        /* en smal lyskant: på en liten figur dekket motorens kantlys (terskel 0,56) nesten hele kroppen, så fargene forsvant i måneskinnet */
        for (const k in fb.mats) { const m = fb.mats[k], a1 = 'float rim = step(.56, ', a2 = 'rim * uRimK * (1. - .3 * st)'; if (m.fragmentShader.indexOf(a1) < 0 || m.fragmentShader.indexOf(a2) < 0) continue; m.fragmentShader = m.fragmentShader.replace(a1, 'float rim = step(.74, ').replace(a2, 'rim * uRimK * .8 * (1. - .3 * st)'); m.needsUpdate = true; }
        try { S.bk = mkBrendan(T, fb); } catch (e) { S.scene.remove(fb.root); S.figs.pop(); S.br = null; S.BL = null; } } }   /* gangen og skuespillet (del 3); uten den: den bygde figuren */
      return S; },
    act(S, t, o) { const db = /db(\d)/.exec(alt()); if (db) return dbStill(S, +db[1]); const f = S.f, a = t - Q.LIFT;
      S.rw = 0; S.gly = t < Q.SMELL ? 0 : t < Q.LIFT ? 0.35 * hit(t, Q.SMELL, 2.5) + 0.12 : 0.45 + 0.6 * sm5((t - Q.SETTLE) / 1.5) + 0.5 * hit(t, Q.ROAR, 1.6) + 1.2 * Math.exp(-a / 0.8);
      stage(S, t, 0); ringsAt(S, t); f.root.visible = a < 0 || t >= Q.BACK - 0.02;
      if (a < 0) actA(S, t); else actB(S, t);
      wander(S, t); fxStage(S, t); if (G3D.dbg384) for (const k of String(G3D.dbg384).split(',')) if (S[k]) S[k].visible = false;   /* feilsøking: G3D.dbg384 = 'rain,dome' skjuler deler av stedet */
      f.set('uFlK', 0); f.set('uMul', S.up ? [0.5, 0.58, 0.62] : a > 0 ? [0.4 + 0.22 * S.mo, 0.48 + 0.24 * S.mo, 0.54 + 0.24 * S.mo] : [0.4, 0.48, 0.54]); f.set('uKf', S.post1 || S.up ? MOON : S.F > 0.05 ? S.fd : nrm([-0.3, 0.8, 0.5]));
      if (S.grn > 0.02) { S.FL.uPm.value.set(PCX, 9, PCZ, 2.2 * S.grn); S.FL.uPmC.value.set(0.4, 1.2, 0.7); } else { S.FL.uPm.value.set(-0.4, 0.3, 3.4, a > 0 ? 0.8 * S.gly : 0); S.FL.uPmC.value.set(1.25, 0.86, 0.34); } },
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
  const EXPO = 1.6;   /* lyset er målt mot referansene (lys_film.py): natta ligger på 13–18 % snittlys, ikke under */
  const REG = { spid: 384, skin: SKIN, get cues() { return (iPakken(BED) ? [[Q.ROAR, 'cry']] : CUES).concat([[Q.TXT, 'rytekst']]); }, roar: () => Q.ROAR,
    look(S, t, P, q) { const a = t - Q.LIFT; P.bloom = 0.32 + 0.12 * (S.grn || 0); P.bloomT = 0.62; P.vig = (q.vig == null ? 0.5 : q.vig) * 0.62; P.vigc = '#020308'; P.grain = 0.04; P.grade = { tint: '#dfe6ff', sat: 0.94, con: 0.98, lift: '#04060b', exp: EXPO * (t > Q.STAIR[3] + 0.25 && a < 0 ? 0.72 : 1) * (0.85 + 0.15 * sm5((t - Q.SMELL + 1.2) / 2.2)) * (1 - 0.34 * sm5((S.arr || 0) * 1.25)) };   /* ankomsten: mørkt i støvet når kameraet er tilbake, og bildet lysner mens han kommer fram */   /* rett før slaget går bildet mørkere, ikke lysere */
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
      /* oppspillet: lyset samler seg ved hodet på det siste trinnet */
      if (S.up) { const h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]), c = S.chg || 0; if (hp.z < 1 && c > 0.76) { C.blob(hp.x, hp.y, 60, '#2cff90', 0.3 * (c - 0.75) * 4, 1); C.blob(hp.x, hp.y, 14, '#eafff0', 0.8 * (c - 0.75) * 4, 1); } }
      /* nedslaget: lyn langs søylen av lys (bare det første returslaget), og lufta som slår ut */
      { const b = t - Q.LIFT; if (b >= 0 && b < 0.3) { const k = b < 0.034 ? 1 : 0.5 * (1 - b / 0.3); for (let i = 0; i < 3; i++) bolt2([PCX + (i - 1) * 9, 160, PCZ + (i - 1) * 3], [PCX + (i - 1) * 1.6, 0.5, PCZ + 2], { seed: 71 + i * 5, w: 2.2, col: '#7dffb0', core: '#f2fff4', a: k, br: b < 0.07 ? 2 : 0, jag: 0.22, depth: 5 }); }
        const sk = P.shock || (P.shock = []); for (const e of [[Q.LIFT, [PCX, 2, PCZ], 620, 34, 0.8], [Q.HIT2, [PCX, 2, PCZ + 8], 700, 14, 0.6]]) { const u = t - e[0]; if (u < 0 || u > e[4] || sk.length >= 4) continue; const q2 = K.proj(e[1][0], e[1][1], e[1][2]); if (q2.z < 1) sk.push({ x: q2.x, y: q2.y, r: 10 + u * e[2], w: 30 + 40 * u, a: e[3] * (1 - u / e[4]) }); } }
      /* brølet: en trykkbølge i lufta som går ut fra gapet over hele bildet (kameraet står) */
      if (P.bulge && t >= Q.ROAR) P.bulge.a = 0;   /* linsebulen fra X.roarFx er laget for nærbilder: i det vide bildet blåste den opp hele hodet */
      { const u = t - Q.ROAR - 0.03, m = S.mouth; if (u >= 0 && u < 0.75 && m && m.z < 1) { const sk = P.shock || (P.shock = []); if (sk.length < 4) sk.push({ x: m.x, y: m.y, r: 12 + u * 640, w: 28 + 40 * u, a: 26 * (1 - u / 0.75) }); } }
      if (P.shock && t >= Q.ROAR) P.shock = P.shock.filter(e => e.r >= 58);   /* ringene bryter lyset: så lenge de er mindre enn hodet i det vide bildet, klemte de hodet sammen i noen bilder (også ringene fra X.roarFx) */
      /* øynene i dampen: det første vi ser av ham når kameraet er tilbake */
      if (t > Q.LIFT + 1.5 && S.f.root.visible) { const e = S.f.at('Head'), hp = K.proj(e.x, e.y, e.z), k = sm5((t - Q.LIFT - 2.6) / 1.2), ar2 = S.arr || 0; if (hp.z < 1) { C.blob(hp.x, hp.y, 26 + 30 * ar2, '#ffd870', (0.16 + 0.2 * ar2) * k, 1); if (ar2 > 0.02) C.blob(hp.x, hp.y, 7, '#fff0c0', 0.5 * ar2, 1); } }
      /* støvet nær linsa i ankomsten: store, myke banker som fyker forbi fra venstre, tettest når kameraet kommer tilbake */
      { const dA = t >= Q.BACK ? 0.8 * (1 - sm5((t - Q.BACK - 0.2) / 3.1)) * (1 - sm5((t - Q.ROAR - 0.05) / 0.4)) : 0, zf = 0.554 / Math.tan((S.fov || 58) * RAD / 2);
        if (dA > 0.01) for (let i = 0; i < 11; i++) { const c = rnd(i, 183), sp = (300 + 420 * c) * zf, x = ((rnd(i, 181) * 1200 + (t - Q.BACK + 3) * sp) % 1200) - 340, y = 30 + 330 * rnd(i, 182) - 12 * (t - Q.BACK); C.glow(x, y, (110 + 140 * rnd(i, 184)) * min(1.7, zf), i % 3 ? '#2e3648' : '#202634', dA * (0.45 + 0.55 * c)); } } } };

  /* ---------- De gamle utgavene bak nøkler: G3D.alt[384] = 'v3' («Kjølvannet»), 'v2' eller 'v1' (live: &gammel=v3) spiller den gamle filmen i stedet, i takt med låta.
     Filene (c3/384v3.js, c3/384v2.js, c3/384v1.js) hentes bare da. De gamle finnes også alene som 'c3:v3_384', 'c3:v2_384' og 'c3:v1_384' (til verktøyene). ---------- */
  const grab = (id, d) => { const f0 = C.film; let cap = null; C.film = (i, o) => { cap = o; return f0(i, o); }; try { X.reg(id, d); } finally { C.film = f0; } return cap; };
  X.f384 = X.f384 || {}; X.fp384 = X.fp384 || {}; X.r384 = (ver, d) => { X.f384[ver] = grab('c3:' + ver + '_384', d); }; X.rp384 = (ver, d) => { X.fp384[ver] = grab('c3:' + ver + '_384p', d); };
  const altV = () => { const m = /(^|[^a-z0-9])(v[123]|r1|r9|stiv)([^a-z0-9]|$)/.exec(alt()); return m ? m[2] : ''; }, altJ = {}, OPRE = { v1: 0, v2: 0, v3: 0, r1: 0, r9: 0, stiv: 0 };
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
    const WM = [[60, 520, -110], [44, 300, -84], [30, 160, -54], [22, 90, -26], [17, 52, -6], [14, 34, 6], [6, 26, 13], [-6, 22, 11], [-12, 20, 1], [-9, 19.5, -9], [0, 20, -12.5], [9, 20.5, -8], [10, 20, 1], [5, 18.5, 8.5], [1.5, 17, 10.5]].map(q => [PCX + q[0], q[1], PCZ + q[2]]),
      PM = mkPath(WM), mE = PM.sk[WM.length - 1], SHM = mono([[PIN - 0.4, PM.sk[1]], [PIN + 0.5, PM.sk[4]], [PIN + 1.5, mE - 12, 22], [PIN + 2.0, mE, 0]]);
    const roarK = t => sm5((t - PRO + 0.05) / 0.12) * (1 - 0.75 * sm5((t - PRO - 1.3) / 0.6)), stK = t => sm5((t - PUP - 0.05) / 1.5), flip = t => lyn1(t - PST);
    const camA = t => { const k = sm5((t - PUP + 0.05) / 1.0); return [-3.6, 2.6, 15.2, mix(1.2, 0.8, k), mix(9.5, 60, k), mix(-3.5, -6, k), mix(46, 58, k)]; };
    const camB = t => { const k = sm5((t - PIN - 0.9) / 1.6); return [mix(-6.5, -4.2, k), 2.4, mix(26, 17.5, k), mix(1.5, 1.6, k), mix(19, 16.5, k), mix(-4, -1, k), 54]; };
    const setC = (S, c, t) => { K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.post.vig = 0.42; S.post.fl = max(0.5 * flip(t), sm5((t - PL + 0.42) / 0.36)); S.post.flc = t > PL - 1 ? '#ffffff' : '#ffe9a0'; };
    G3D.def('c3:384p', { len: PL, R: PRO, fig: 2, models: ['rayquaza', 'rayquaza_mega'], edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
      make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.wn.visible = false;
        const g0 = K.model('rayquaza'), g1 = K.model('rayquaza_mega'); if (!g0 || !g1) throw new Error('rayquaza_mega.glb mangler i pakken');
        const f = K.figure(g0, { glow: [[/BodyA1|BodyB1/, YEL]] }), fm = K.figure(g1, { glow: [[/Body/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.scene.add(fm.root); S.figs.push(f, fm); S.f = f; S.fm = fm; f.set('uKf', MOON); fm.set('uKf', MOON);
        S.sn = mkSnake(T, f, null, SC); S.RG = mkRings(T, f); S.FL = figLights(T, f); const k = 31 * SC / mkSnake(T, fm, CHM, 1).L; fm.root.scale.setScalar(k); S.sm = mkSnake(T, fm, CHM, k);
        S.fe = Object.keys(S.sm.rg.B).map(n => { const m = /^([LR])Feeler([A-D])(\d*)/.exec(n); return m ? { n, sd: m[1] === 'L' ? 1 : -1, g: 'ABCD'.indexOf(m[2]), i: +m[3] || 1 } : null; }).filter(Boolean); S.jw = bkey(S.sm.rg.B, 'Jaw'); return S; },
      act(S, t, o) { const T = S.T, f = S.f, fm = S.fm, U = K.U(), st = stK(t), rr = roarK(t), ch = max(0.5 * hit(t, 0.15, 0.3), 0.75 * hit(t, 0.45, 0.3), hit(t, 0.75, 0.6)), fp = flip(t);
        S.gly = 0.3 + 0.9 * ch + 0.9 * hit(t, PUP, 1.2) + 0.9 * hit(t, PRO, 1.6); S.arF = 0.8 * fp; S.arD = [0.05, 1, -0.1]; stage(S, t, 1, st);
        f.root.visible = t < PST; fm.root.visible = t >= PST;
        if (f.root.visible) { const sh = SHE(t), ant = sm5(t / 0.9) * (1 - sm5((t - PUP + 0.12) / 0.14)), fw = PE.dir(sh, 0.5);
          S.sn.pose(s => { const q = PE.at(sh - s), nk = Math.exp(-s * s / 150); return [q[0] - fw[0] * 2.4 * ant * nk, q[1] - 1.6 * ant * nk, q[2] - fw[2] * 2.4 * ant * nk]; }, { upAt: upCoil, upW: 0.5 });
          S.RG.uRa.value.set(0, 0.9 + 0.5 * ch + 0.4 * sm5((t - 0.9) / 0.4), 0, -4); S.RG.uRb.value.set(60, 0, 0.14, 0); f.eye(0, 0, 0.95); f.set('uFlK', 0); f.set('uMul', [0.4, 0.48, 0.54]); S.FL.uPl.value.w = 0; S.FL.uPm.value.set(-0.4, 0.3, 3.4, 0.6 * S.gly); S.FL.uPmC.value.set(1.25, 0.86, 0.34); }
        if (fm.root.visible) { const sh = SHM(t), hp = PM.at(sh);
          S.sm.pose(s => { const q = PM.at(sh - s), nk = Math.exp(-s * s / 200); return [q[0], q[1] + 2.2 * rr * nk, q[2]]; }, { look: [hp[0] + 16, hp[1] + 5 + 4 * rr, hp[2] + 8], lookW: 0.7 * sm5((t - PIN - 1.5) / 0.7) });
          const rg = S.sm.rg, ax = new T.Vector3(0, 1, 0), az = new T.Vector3(1, 0, 0), v = abs((SHM(t + 0.02) - SHM(t - 0.02)) / 0.04), wv = 0.05 + 0.05 * sm5(v / 60) + 0.05 * rr;
          for (const e of S.fe) { const ph = TAU * 0.8 * t - e.i * 0.44 + e.g * 1.7; rg.rot(e.n, ax, e.sd * wv * sin(ph)).rot(e.n, az, 0.7 * wv * sin(ph * 0.83 + 1.3)); }
          if (S.jw) rg.rot(S.jw, az, JAW * (0.7 * rr + 0.03));
          if (fm.mats.mask) { fm.mats.mask.uniforms.uCrack.value = 0.5 + 0.22 * rr + 0.4 * Math.exp(-max(0, t - PST) / 0.5); fm.mats.mask.uniforms.uCrackC.value.setRGB(1, 0.7, 0.16 + 0.1 * rr); } fm.eye(0, 0, 0.95); fm.set('uFlK', 0); fm.set('uMul', [0.55, 0.6, 0.62]); } },
      shots: [[0, (S, u, a, t) => { setC(S, camA(t), t); S.post.sh = X.hk(S, t, PUP, 1.1, 1.6, 's'); }],
        [PIN - 0.1, (S, u, a, t) => { setC(S, camB(t), t); const h = S.sm.J[0], hp = K.proj(h[0], h[1], h[2]); S.post.sh = X.hk(S, t, PRO, 1.5, 2.2, 'b', h); S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.26; S.post.spd = 0.5 * roarK(t); S.post.spc = '#ffe9a0'; }]] });
    X.snd.rygull = () => { pks('Dragon Dance', 0.4, { rate: 0.7, len: 1.6, fade: 1 }); pks('Thunder', 0.4, { rate: 0.6, len: 2.4, fade: 1.6 }); if (hasT()) tone(880, 0, 0.9, 0.05, 'sine', 1320); return [30, 30, 80]; };
    const REGP = { spid: 384, swirl: 0, skin: SKIN, roar: () => PRO, look: REG.look, cues: [[0.15, 'rytrinn', 0], [0.45, 'rytrinn', 1], [0.75, 'rytrinn', 2], [PUP, 'rysus'], [PST, 'rygull'], [PRO, 'cry']],
      fx(S, t, P, q) { const sk = P.shock || (P.shock = []);
        for (const e of [[PUP, [PCX + 1, 12, PCZ + 6], 600, 22, 0.7], [PRO, S.sm.J[0], 620, 22, 0.8]]) { const a = t - e[0]; if (a < 0 || a > e[4] || sk.length >= 4) continue; const p = K.proj(e[1][0], e[1][1], e[1][2]); if (p.z < 1) sk.push({ x: p.x, y: p.y, r: 12 + a * e[2], w: 30 + 40 * a, a: e[3] * (1 - a / e[4]) }); }
        /* gullperlene opp (han er en strek), og det gylne glimtet der fargen vipper */
        if (t > PUP && t < PST) { const J = S.sn.J, cp = K.camPos(); for (let k = 0; k < J.length; k += 2) { const q2 = K.proj(J[k][0], J[k][1], J[k][2]), d = len(sub([cp.x, cp.y, cp.z], J[k])); if (q2.z < 1 && d > 50) { C.blob(q2.x, q2.y, max(1.3, 380 / d) * 2.4, '#ffb030', 0.4, 1); C.blob(q2.x, q2.y, max(1, 266 / d), '#fff0c0', 0.8, 1); } } }
        { const a = t - PST; if (a > -0.2 && a < 1.1) { const sp = t < PIN - 0.1 ? K.proj(PCX, 760, PCZ) : K.proj(WM[1][0], WM[1][1], WM[1][2]), k = a < 0 ? sm5(1 + a / 0.2) : 1 - sm5(a / 1.1); if (sp.z < 1) { C.blob(sp.x, sp.y, 20 + 50 * k, '#fff6d8', 0.9 * k, 1); C.blob(sp.x, sp.y, 90 + 80 * k, '#ffc94a', 0.35 * k, 1); } } } } };
    { const F = grab('c3:384p', REGP), draw0 = F.draw, pre0 = F.pre;
      F.pre = () => { const v = altV(); return v === 'v3' ? altLoad(v).then(() => G3D.ready('c3:v3_384p')) : pre0(); };
      F.draw = (t, P, cur) => { const A = altV() === 'v3' && X.fp384.v3; return A && G3D.isReady('c3:v3_384p') ? A.draw(t, P, cur) : draw0(t, P, cur); }; } }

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
      S.gly = 0.3 + 0.14 * pu + 0.7 * fk + 1.1 * zap + 0.25 * rg; S.arF = fa >= 0.45 ? 0.7 * lyn1(fa - 0.45) : 0.16 * lyn1((t % 7.3) - 3.1) + 0.12 * lyn1((t % 11.7) - 8.2); S.arD = fa >= 0.45 ? [0.5, 0.12, -0.86] : [sin(floor(t / 7.3) * 2.4), 0.06, -cos(floor(t / 7.3) * 2.4) * 0.8 - 0.4];
      stage(S, t, 1, rg); S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]); for (const m of S.st) { m.uniforms.uFlK.value = 0; }
      S.zap = zap; S.fk = fk; S.chg = chg; S.rg = rg; S.pu = pu; S.fa = fa; },
    scene(As, S3, sn, q) { if (S3.old) return S3.old.scene(As, S3, sn, q); const P = q.P, g = C.g, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, rg = S3.rg || 0, pu = S3.pu || 0, fa = S3.fa == null ? -1 : S3.fa;
      if (fa >= 0.3 && fa < 1.5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = (fa - 0.3) * (1.6 + rnd(i, 3)) - rnd(i, 5) * 0.5; if (k < 0 || k > 1) continue; const y = 120 + 230 * rnd(i, 7), x = 560 - 660 * k, l = 50 + 90 * rnd(i, 9);
          g.strokeStyle = `rgba(190,214,255,${(0.4 * sin(k * PI)).toFixed(3)})`; g.lineWidth = 1 + rnd(i, 11); g.beginPath(); g.moveTo(x, y + k * 26); g.lineTo(x + l, y + k * 26 - 7); g.stroke(); } g.restore(); }
      C.lightSet({ amb: C.blend('#8fa2cc', '#7c8cc0', rg), sat: 0.98, lift: C.blend('#070b16', '#03050c', rg), lights: [{ col: '#cfdcff', a: 0.16, h: 0.5 }, { col: '#ffd27a', a: 0.14 * pu + 0.4 * fk + 0.4 * zap, h: 0.3 }], rim: [{ col: '#e4ecff', dx: 0.5, dy: -1, a: 0.7 + 0.15 * rg }, { col: '#ffcf70', dx: -0.2, dy: 1, a: 0.16 + 0.1 * pu }],
        me: { amb: C.blend('#8fa2cc', '#7c8cc0', rg), sat: 0.98, lights: [{ col: '#cfdcff', a: 0.16, h: 0.6, top: 1 }, { col: '#ffd890', a: 0.3 * zap + 0.2 * chg + 0.08 * pu, h: 0.5 }], rim: [{ col: '#e4ecff', dx: 0.45, dy: -1, a: 0.6 }] } });
      C.contact(As.foe[0] + 4, As.foe[1] + 30, 46 * As.fk, { a: 0.3, col: '#05070c', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#05070c', sy: 0.2 });
      P.bloom = 0.26 + 0.2 * zap + 0.1 * fk; P.bloomT = 0.62; P.vig = 0.3 + 0.1 * rg; P.vigc = '#020308'; P.grain = 0.03; P.grade = { tint: '#dfe6ff', sat: 0.96, con: 0.98, lift: '#04060b', exp: EXPO * 1.08 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.3 * zap; } });
  X.rq384 = { Q, PA, PB, M, SH, place, stage, mkSnake, mkRings, SC };
})();
