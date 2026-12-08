'use strict';
/* Fokusdex – Rayquaza i 3D (steg 4.4, bygget helt på nytt av Fable 8.12 etter FromSoftware-researchen: work/FABLE.md og work/raids3d/research/fromsoft.md). Hentes av G3C.load(384).
   'c3:384'  introen «Stormens øye». Natt og uvær på toppen av Sky Pillar. En vandrer med lykt kommer opp i regnet, og midt på toppen står det stille: ikke en dråpe faller
             rundt den store søylen. Det som ligger kveilet rundt foten av søylen, er ham. Han sover i sitt eget stille rom (Air Lock) mens uværet går rundt.
             Ringene på kroppen tennes på låtas smell, han skrur seg opp rundt søylen og av toppen, og regnet slår ned der han var. Høyt oppe henger han og lader,
             og Dragon Ascent kommer ned på ett bilde, som en søyle fra himmel til bakke. Søylen hans er knust, dampen står, og uværet er slutt.
   'c3:384a' arenaen i kampen: toppen slik filmen sluttet (natt, stjerner, den knuste søylen), og stratosfæren om natta i raseriet.
   'c3:384p' Mega ved raseriet.
   De gamle utgavene ligger bak nøkler i G3D.alt[384]: 'v3' = «Kjølvannet» med arenaen og Mega v1 (c3/384v3.js), 'v2' og 'v1' de eldre (hentes bare da).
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
  const PRE = 10.0, s2t = s => PRE + s;
  const SONG = { H: [0.27, 1.53, 2.76, 3.99], SMELL: 5.20, B: [6.46, 7.67, 8.90], HERO: 10.12, A1: 15.0, A2: 18.7, A3: 20.0, TOP: 25.0, STAIR: [26.10, 26.71, 27.33, 27.95], LIFT: 28.55, HIT2: 29.78, SETTLE: 34.70, ROAR: 37.16, NAME: 38.39 };
  const Q = { IN: 5.6,                                   /* forspillet (bare verdens lyder): 0–IN ute i regnet, IN–PRE inn i det stille */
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
  /* klippene */
  const CUT = [0, Q.IN, PRE + 0.1, Q.SMELL - 0.65, Q.HERO - 0.22, Q.A1 - 0.04, Q.STAIR[0] - 0.5, Q.LIFT - 0.34, Q.SETTLE - 0.9];

  /* ---------- MÅLENE ---------- */
  const SC = 2.8, RB = 0.46 * SC, LCH = 24.59 * SC, LHD = 2.9 * SC;   /* figurens skala; kroppens radius; lengden fra hodeleddet til halespissen; hodets lengde foran leddet */
  const RP = 15, PCX = 0.5, PCZ = -8.5, RPIL = 2.6, HPIL = 31, RC = RPIL + RB + 0.06, PITCH = 3.1, HST = 5.4;   /* plattformen; den store søylen (midten, radius, høyde); kveilens radius og stigning; stumpens høyde */
  const DOMR = 21.5, JAW = 0.95, GRAV = 9.81 / 2.5;
  const MOON = nrm([-0.34, 0.8, -0.5]);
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
  [[4.4, 4.3, 3.2], [8.4, 6.0, 4.8], [12.0, 8.4, 1.4], [12.6, 10.8, -5.2], [9.8, 13.0, -11.6], [4.4, 15.0, -15.2], [-2.2, 16.8, -14.8], [-5.8, 18.6, -10.2], [-4.7, 20.4, -5.0], [0.2, 22.2, -3.0], [4.8, 24.0, -5.4], [5.9, 25.8, -9.6],
    [2.8, 27.6, -13.4], [-2.0, 29.4, -12.9], [-4.4, 31.2, -8.8], [-2.2, 33.2, -4.4], [2.6, 35.6, -4.0]].forEach(p => wa(p)); MA.top = WA.length - 3;
  { let th = Math.atan2(-4.0 - PCZ, 2.6 - PCX) / RAD; for (let k = 1; k <= 22; k++) { const a = th - 40 * k, r = 5.0 + 39 * sm5(k / 13) * (1 - sm5((k - 15) / 7)) + 0.2, y = 35.6 + 250 * Math.pow(k / 22, 1.25); wa(pil(a, r, y), k === 6 ? 'cl' : k === 14 ? 'ring' : k === 22 ? 'hole' : null); } }
  [[PCX + 2.2, 420, PCZ - 1.2], [PCX + 0.6, 700, PCZ], [PCX, 1100, PCZ]].forEach(p => wa(p)); wa([PCX, 1500, PCZ], 'apex'); wa([PCX, 1560, PCZ]);
  const PA = mkPath(WA), M = {}; for (const k in MA) M[k] = PA.sk[MA[k]];
  /* farten: hviler til det andre tunge taket, glir tungt i gang, og er lynrask derfra. Halespissen slipper toppen av søylen på A1. */
  const SH = mono([[0, M.rest, 0], [Q.B[1], M.rest, 0], [Q.B[2], M.rest + 6.5], [Q.HERO, M.rest + 30], [Q.A1, M.top + LCH + 2], [Q.A2, M.ring - 20], [Q.A3, M.hole + 30], [Q.A3 + 2.2, M.apex - 260], [Q.TOP, M.apex, 0], [Q.LEN + 2, M.apex, 0]]);
  const speed = t => (SH(t + 0.02) - SH(t - 0.02)) / 0.04, headAt = t => PA.at(SH(t));

  /* ---------- PB: kveilen rundt stumpen etter nedslaget. Halen på gulvet foran til høyre, to runder rundt stumpen, og nakken reiser seg i en S over toppen. ---------- */
  const WB = [], MB = {}; const wb = (p, name) => { WB.push(p); if (name) MB[name] = WB.length - 1; };
  [[10.6, 0.6, 5.2], [11.2, 0.8, 2.0], [10.0, 1.05, -1.4], [7.8, RB, -3.8], [5.9, RB, -5.8]].forEach(p => wb(p));
  for (let a = 5; a >= -430; a -= 15) { const u = 5 - a, r = mix(4.7, RC, sm5(u / 220)), y = a > -265 ? RB : a > -350 ? mix(RB, RB + PITCH, sm5((-265 - a) / 85)) : RB + PITCH; wb(pil(a, r, y)); }
  [[PCX - 3.3, 5.4, PCZ + 3.2], [PCX - 2.0, 7.6, PCZ + 5.0], [PCX + 0.6, 10.2, PCZ + 5.0], [PCX + 1.6, 12.6, PCZ + 3.2]].forEach(p => wb(p)); wb([PCX + 0.9, 14.2, PCZ + 4.4], 'rest'); wb([PCX + 0.3, 14.0, PCZ + 7.6]); wb([PCX, 13.2, PCZ + 10.4]);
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
  vec3 nt = mix(vec3(.014, .022, .052), vec3(.004, .006, .02), smoothstep(-.1, .7, h));
  { vec3 q = d * 90., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); nt += vec3(.8, .86, 1.) * step(.975, r) * smoothstep(.24, .03, length(f)) * uStar * (.3 + .7 * hs(r * 91.)); }
  float md = max(dot(d, uMoon), 0.); nt += vec3(.86, .9, 1.) * (smoothstep(.99935, .9997, md) * .85 + pow(md, 260.) * .22 + pow(md, 22.) * .05);
  nt += vec3(.03, .2, .13) * uStrat * exp(-pow((h - .03) / .025, 2.)) * (.6 + .4 * vn(vec2(atan(d.z, d.x) * 9., uTime * .15)));   /* ozonlaget skimrer i randen */
  vec2 q = d.xz / (abs(h) + .16), w = q * .42 + vec2(uTime * .011, uTime * .006) + (h < 0. ? 31. : 0.);
  float den = cden(w), thr = mix(.2, 1.02, uClr), hz = 1. - smoothstep(0., .5, abs(h));
  float cov = smoothstep(thr, thr + .2, den + .28 * hz) * mix(1., step(h, 0.) * smoothstep(0., -.06, h), uStrat);
  vec3 cl = mix(vec3(.04, .05, .078), vec3(.2, .235, .32), smoothstep(.34, .84, den)) * (h < 0. ? .6 : 1.);
  cl += vec3(.09, .11, .16) * exp(-abs(h) * 4.) * (.6 + .4 * vn(vec2(atan(d.z, d.x) * 5., uTime * .4)));   /* et skjær i horisonten: uværet langt unna */
  { vec2 cq = floor(w * 1.6); float fk = step(.992, h21(cq + floor(uTime * 7.) * 13.7)) * step(abs(h), .32); cl += vec3(.3, .36, .55) * fk * (1. - smoothstep(.3, .8, den)); }   /* fjerne blink i skyene */
  for (int i = 0; i < 4; i++) { vec4 L = uLd[i]; if (L.w <= 0.) continue; float g = pow(max(dot(d, normalize(L.xyz)), 0.), 9.); float gs = fbm(w * 2.3 + L.x * 7.); cl += vec3(.6, .7, 1.) * L.w * (g * g * smoothstep(.25, .75, gs) * (.5 + 1.1 * smoothstep(.85, .3, den)) + .2 * g * (.4 + gs) + .03); }
  float ha = acos(clamp(dot(d, normalize(uHole.xyz)), -1., 1.)), he = ha + (fbm(w * 3.1 + 2.) - .5) * .34 * (uHole.w + .12);
  float open = (1. - smoothstep(uHole.w - .03, uHole.w + .05, he)) * step(.001, uHole.w);
  cl += vec3(.3, .35, .47) * smoothstep(uHole.w + .2, uHole.w, he) * step(.001, uHole.w) * (.5 + .5 * den);   /* månen lyser kanten av hullet */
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
  if (wet > 0.) { float fr = pow(1. - max(dot(N, V), 0.), 3.), pud = floorK ? smoothstep(.42, .66, fbm(vW.xz * .9 + 9.)) : .25; col += (uFogC * 1.2 + uLaC * uLa.w * .7 + uLbC * uLb.w * .6) * fr * pud * wet; }
  vec3 dfl = uFlP - vW; float lf = max(dot(N, normalize(dfl)), 0.) * uFlK / (1. + dot(dfl, dfl) * .3); col += base * uFlC * lf * lf * 2.;
  /* tegnet i gulvet: to ringer og fire ovaler (som mønsteret på kroppen hans), innfelt i gull */
  if (floorK) { float g1 = smoothstep(.11, .04, abs(rr - 6.4)), g2 = smoothstep(.09, .03, abs(rr - 3.1)), a4 = mod(ang + .7854, 1.5708) - .7854; vec2 q = vec2(rr - 4.75, a4 * rr); float ov = smoothstep(.13, .04, abs(length(q / vec2(1.1, .52)) - 1.) * .52);
    float gl = max(max(g1, g2), ov); col = mix(col, vec3(.6, .45, .2) * (uShC * 1.2 + uKeyC * (dl + .2)), gl * .6); col += vec3(1., .78, .28) * gl * uGly * (.9 + .4 * vn(vW.xz * 3. + uTime * .6)); }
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
  const mkWanderer = (T, S) => { const G = new T.Group(), u = { uWd: K.uv(new T.Vector4(0, 0, 0, 0)), uLp: K.uv(new T.Vector3()), uLc: K.uv(new T.Vector3(1.5, 0.95, 0.45)) };
    const mat = (c, id, em) => K.shader(WNV, WNF, Object.assign({ uC: K.uv(K.u3(c)), uId: K.uv(id), uEm: K.uv(em || 0) }, u), { side: T.DoubleSide }), add1 = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.layers.set(1); q.frustumCulled = false; G.add(q); return q; };
    const cl = [[0.2, 0], [0.19, 0.06], [0.155, 0.26], [0.125, 0.44], [0.105, 0.535], [0.07, 0.575], [0.078, 0.61], [0.086, 0.66], [0.07, 0.705], [0.03, 0.728], [0.001, 0.732]];
    add1(new T.LatheGeometry(cl.map(q => new T.Vector2(q[0], q[1])), 14), mat('#5a5560', 200));
    G.staff = add1(new T.BoxGeometry(0.024, 0.86, 0.024), mat('#4a3a30', 201), 0.2, 0.43, 0.06);
    G.lamp = add1(new T.BoxGeometry(0.062, 0.08, 0.062), mat('#ffc060', 202, 1), 0.2, 0.74, 0.13); add1(new T.BoxGeometry(0.026, 0.026, 0.1), mat('#4a3a30', 201), 0.2, 0.83, 0.09);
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
  float g = (uRa.x + uRa.y * lit + uRa.z * kam + uRb.y) * fl; if (g < .02) discard;
  vec3 c = mix(uRc, uRg, smoothstep(uRb.x - .9, uRb.x + .9, s)); c = mix(c, vec3(1., 1., .9), clamp(uRa.z * kam * .5 + max(g - 1.6, 0.) * .5, 0., .85));
  gl_FragColor = vec4(c * (.7 + .5 * m) * min(g, 2.6), uId / 255.); }`;
  const mkRings = (T, f) => { const U = { uRa: K.uv(new T.Vector4(0, 0, 0, 30)), uRb: K.uv(new T.Vector4(40, 0, 0, 0)), uRc: K.uv(new T.Vector3(1, 0.72, 0.2)), uRg: K.uv(new T.Vector3(0.45, 1, 0.6)) }, made = new Map();
    f.root.traverse(q => { if (!q.isMesh) return; const m0 = q.material, isM = m0 && m0.uniforms && m0.uniforms.uMask && m0.uniforms.uMask.value > 0.5; if (!isM) return;
      let m = made.get(m0); if (!m) { m = K.shader(RGV, RGF, Object.assign({ map: m0.uniforms.map, uId: m0.uniforms.uId, uOm: m0.uniforms.uOm, uOo: m0.uniforms.uOo }, U), Object.assign(K.blend.add(), { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); made.set(m0, m); } q.material = m; });
    return U; };

  /* Figuren får to punktlys i to harde trinn (lykta, og lyset fra hans egen kraft): lagt inn i denne figurens egne materialer, ikke i motoren. */
  const figLights = (T, f) => { const U = { uPl: K.uv(new T.Vector4(0, 0, 0, 0)), uPlC: K.uv(new T.Vector3(1.4, 0.8, 0.36)), uPm: K.uv(new T.Vector4(0, 0, 0, 0)), uPmC: K.uv(new T.Vector3(0.4, 1.2, 0.7)) }, a = 'vec3 col = base * lit;';
    for (const k in f.mats) { const m = f.mats[k]; if (m.uniforms.uMask.value > 0.5 || m.fragmentShader.indexOf(a) < 0 || m.fragmentShader.indexOf('void main(){') < 0) continue;
      m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec4 uPl, uPm; uniform vec3 uPlC, uPmC;\nvoid main(){').replace(a, a + ' { vec3 dq = uPl.xyz - vW; float lq = max(dot(N, normalize(dq)), 0.) * uPl.w / (1. + dot(dq, dq) * .3); col += base * uPlC * (step(.1, lq) * .35 + step(.3, lq) * .65); dq = uPm.xyz - vW; lq = max(dot(N, normalize(dq)), 0.) * uPm.w / (1. + dot(dq, dq) * .004); col += base * uPmC * (step(.1, lq) * .4 + step(.32, lq) * .6); }');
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
    for (let i = 0; i < 3; i++) addM(new T.BoxGeometry(4.4, 0.42, 1.0), st0, 5.0, -0.21 - 0.42 * i, RP - 1.7 + 1.0 * i + 0.5);   /* de siste trinnene opp */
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
    S.rain = mkRain(T, S, 3400);
    S.dome = new T.Mesh(new T.SphereGeometry(1, 48, 24), K.shader(VSD, DMF, { uDa: K.uv(0.1), uDc: K.uv(new T.Vector3(0.5, 0.6, 0.85)) }, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.dome.frustumCulled = false; S.dome.renderOrder = 7; S.scene.add(S.dome);
    S.wn = mkWanderer(T, S);
  };

  /* ---------- LYNET: [tid, styrke, retning (dit det lyser fra), slag] – ett blink per lyn (det første returslaget lyser, resten dør ut), og godt under tre i sekundet ---------- */
  const lyn1 = a => a < 0 ? 0 : a < 0.034 ? 1 : a < 0.067 ? 0.42 : max(0, 1 - (a - 0.067) / 0.2) * 0.2;
  const LYN = [[1.9, 0.7, [-0.3, 0.5, 0.9]], [4.3, 1.0, [1, 0.26, -0.3]], [7.5, 0.75, [0.3, 0.3, 1]]].concat(Q.H.map((b, i) => [b, 0.62 + 0.13 * i, [[0.75, 0.4, -0.6], [0.2, 0.45, -0.9], [0.9, 0.5, -0.3], [0.5, 0.42, -0.8]][i]]));
  const flashAt = t => { let k = 0, d = null; for (const q of LYN) { const v = lyn1(t - q[0]) * q[1]; if (v > k) { k = v; d = q[2]; } } return [k, d ? nrm(d) : [0, 1, 0]]; };

  /* Vandreren: hvor den står og hvor mye vinden tar kappen. Går inn fra trappa, stanser foran hodet. */
  const WP = mkPath([[5.0, 0, 15.6], [4.6, 0, 13.0], [3.4, 0, 10.4], [1.6, 0, 8.4], [0.2, 0, 7.2], [-0.6, 0, 6.6]]), WSH = mono([[0, 1.0], [Q.IN, 4.6], [PRE - 0.3, WP.L - 0.6, 0.5], [PRE + 2.2, WP.L, 0], [Q.LEN, WP.L, 0]]);
  const wnAt = t => { const s = WSH(t), p = WP.at(s), d = WP.dir(s, 0.3), v = (WSH(t + 0.05) - WSH(t - 0.05)) / 0.1; return { p, d, v }; };
  const domeAt = t => { const h = headAt(t), k = sm5((SH(t) - M.rest - 4) / 60); return [mix(PCX, h[0], k), mix(0, h[1], k), mix(PCZ, h[2], k), DOMR]; };

  /* Stedet på tiden t: lyset, været og det stille rommet. Rene funksjoner av tiden. */
  const stage = (S, t, ar) => { const U = K.U(), T = S.T, sk = S.SKY, fl = flashAt(t), F = fl[0], fd = fl[1], dm = ar ? [PCX, 0, PCZ, 400] : domeAt(t);
    K.far(4000); U.uFog.value.set(40, 380, 0.9); U.uFogC.value.setRGB(0.075 + 0.1 * F, 0.09 + 0.12 * F, 0.13 + 0.17 * F); U.uGlow.value = 0;
    U.uKey.value.set(mix(0.1, fd[0], min(1, F * 2)), mix(1, fd[1], min(1, F * 2)), mix(0.2, fd[2], min(1, F * 2))).normalize();
    U.uKeyC.value.setRGB(0.115 + 0.2 * F, 0.14 + 0.23 * F, 0.2 + 0.3 * F); U.uShC.value.setRGB(0.04 + 0.03 * F, 0.05 + 0.035 * F, 0.078 + 0.05 * F);
    U.uRim.value.set(fd[0], fd[1] * 0.5, fd[2]).normalize(); U.uRimC.value.setRGB(0.62, 0.72, 1); U.uRimK.value = 0.14 + 0.86 * min(1, F * 1.5);
    for (let i = 0; i < 4; i++) sk.uLd.value[i].set(0, 1, 0, 0); if (F > 0.01) sk.uLd.value[0].set(fd[0], fd[1], fd[2], 0.5 * F);
    for (const m of S.st) { const q = m.uniforms; q.uLa.value.set(fd[0], fd[1], fd[2], 0.62 * F); q.uDm.value.set(dm[0], dm[1], dm[2], dm[3]); q.uGly.value = S.gly || 0; }
    const r = S.rain.u; r.uDm.value.set(dm[0], dm[1], dm[2], dm[3]); r.uRc.value.set(0.34 + 1.5 * F, 0.4 + 1.7 * F, 0.55 + 2.1 * F);
    S.dome.position.set(dm[0], dm[1], dm[2]); S.dome.scale.setScalar(dm[3]); S.dome.material.uniforms.uDa.value = 0.025 + 0.3 * F;
    S.F = F; S.fd = fd; S.dm = dm; };

  /* Vandreren og lykta */
  const wander = (S, t) => { const G = S.wn, w = wnAt(t), bob = 0.016 * sin(t * 6.6) * c01(w.v * 2), inD = len(sub([w.p[0], 0.4, w.p[2]], S.dm.slice(0, 3))) < S.dm[3] ? 1 : 0, wd = 1 - sm5((S.dm[3] - len(sub([w.p[0], 0.4, w.p[2]], S.dm.slice(0, 3))) + 0.6) / 1.6);
    G.position.set(w.p[0], bob, w.p[2]); G.rotation.set(0.06 * c01(w.v * 2) + 0.05 * wd, Math.atan2(w.d[0], w.d[2]), 0);
    G.u.uWd.value.set(0.11, 0, 0.05, 0.35 + 1.0 * wd); const lp = new S.T.Vector3(0.2, 0.74, 0.13).applyMatrix4(G.matrixWorld.identity().compose(G.position, G.quaternion.setFromEuler(G.rotation), G.scale));
    const fk = 0.8 + 0.2 * X.noise(t, 5, 1.3) - wd * 0.3 * (0.5 + 0.5 * X.noise(t, 9, 7)); S.lp = [lp.x, lp.y, lp.z]; S.lk = fk; G.u.uLp.value.copy(lp); G.u.uLc.value.set(1.5 * fk, 0.95 * fk, 0.45 * fk);
    for (const m of S.st) { m.uniforms.uFlP.value.copy(lp); m.uniforms.uFlK.value = 0.62 * fk; } if (S.FL) { S.FL.uPl.value.set(lp.x, lp.y, lp.z, 1.0 * fk); } S.inD = inD; S.wd = wd; };

  /* ---------- Skuespillet ---------- */
  const TGT = { lift: t => stp(t, Q.B[0]), eye: t => stp(t, Q.EYE) };
  const SPG = { lift: X.follow(TGT.lift, { f: 0.5, z: 0.95, t0: Q.B[0] - 0.2 }), look: X.follow(TGT.lift, { f: 0.75, z: 0.85, t0: Q.B[0] - 0.2 }) };
  const upCoil = p => { const dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, k = (1 - sm5((r - 5.5) / 3)) * (1 - sm5((p[1] - 34) / 6)); return nrm([dx / r * 0.75 * k, 1 - 0.4 * k, dz / r * 0.75 * k]); };
  const actA = (S, t) => { const f = S.f, sh = SH(t), mv = sm5((sh - M.rest) / 16), lf = SPG.lift(t) * (1 - mv), lk = SPG.look(t) * (1 - mv), w = wnAt(t), fw = PA.dir(sh, 0.6), br = 0.14 * (1 - mv);
    const cl = s => { const u = sh - s, p = PA.at(u), dx = p[0] - PCX, dz = p[2] - PCZ, r = Math.hypot(dx, dz) || 1, onC = (1 - sm5((r - 5.2) / 2)) * c01(s / 6), b = br * onC * sin(TAU * 0.21 * t - s * 0.045);
      const nk = Math.exp(-s * s / 150), nk2 = Math.exp(-(s - 13) * (s - 13) / 40); return [p[0] + dx / r * b - fw[0] * (2.6 * lf * nk2) + fw[0] * 1.2 * lf * nk, p[1] + 8.6 * lf * nk + 0.5 * lf * nk2, p[2] + dz / r * b - fw[2] * (2.6 * lf * nk2) + fw[2] * 1.2 * lf * nk]; };
    const eye = [w.p[0], 0.9, w.p[2]];
    S.sn.pose(cl, { upAt: upCoil, upW: 0.5, look: eye, lookW: 0.8 * lk, hup: [0, 1, 0] });
    S.sn.rg.rot('Jaw', new S.T.Vector3(1, 0, 0), JAW * 0.04);
    f.eye(0, t < Q.EYE ? 0.5 : t < Q.EYE + 0.1 ? 0.75 : 0, t < Q.EYE ? 0.1 : 0.95); };

  const lerpA = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
  const SRC = [
    /* 1 fra siden, utenfor det stille rommet: toppen i profil i regnet, søylen ut av bildet, og et lite lys som kommer inn fra høyre */
    t => { const k = sm5(t / Q.IN); return [mix(-36.5, -35.4, k), 0.4, mix(13.6, 13.0, k), 0.5, mix(7.0, 7.6, k), -3.0, 38]; },
    /* 2 inne i det stille: vandreren kommer gjennom regnveggen mot oss, forbi halen */
    t => { const w = wnAt(t), k = sm5((t - Q.IN) / (PRE - Q.IN)); return [mix(-2.2, -2.6, k), 0.36, mix(4.6, 4.0, k), w.p[0] * 0.7 + 1.2, mix(0.95, 1.05, k), w.p[2] * 0.7 + 3.6, 40]; },
    /* 3 langs kroppen: over skulderen på vandreren, fra nakken og kveilen til det lukkede øyet */
    t => { const k = sm5((t - PRE - 0.1) / (Q.SMELL - 0.75 - PRE)); return [mix(-3.9, -3.3, k), mix(0.45, 0.7, k), mix(10.4, 9.9, k), mix(2.4, 2.7, k), mix(2.6, 4.3, k), mix(1.0, 2.0, k), mix(44, 38, k)]; },
    /* 4 det vide bildet: ringene tennes fra halen og inn til hodet, øyet, hodet løftes, kroppen begynner å gli */
    t => { const k = sm5((t - Q.SMELL) / 4.6); return [-4.6, 0.46, 13.6, mix(4.6, 4.2, k), mix(4.4, 7.6, k), mix(-1.2, -2.2, k), 56]; },
    t => [-4.6, 0.46, 13.6, 4.2, 7.6, -2.2, 56], t => [-4.6, 0.46, 13.6, 4.2, 7.6, -2.2, 56], t => [-4.6, 0.46, 13.6, 4.2, 7.6, -2.2, 56], t => [-4.6, 0.46, 13.6, 4.2, 7.6, -2.2, 56], t => [-4.6, 0.46, 13.6, 4.2, 7.6, -2.2, 56]];
  const RIG = ['stativ', 'stativ', 'kran', 'stativ', 'stativ', 'kran', 'heli', 'stativ', 'stativ'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: 1.4, z: 0.9, amp: i === 0 ? 0.6 : 1 }));
  const shotOf = t => { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return i; };
  const setCam = (S, i, t) => { const c = LIVE[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; const cp = K.camPos(); S.sky.position.copy(cp); };
  const SHOTS = CUT.map((c, i) => [c, (S, u, a, t) => { if (/db\d/.test(alt()) && S.dbc) { const c = S.dbc; K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); S.post.vig = 0.5; return; } setCam(S, i, t); S.post.vig = 0.5; if (i === 0) S.post.fade = 1 - seg(t, 0.05, 1.6); }]);

  const dbStill = (S, n) => { const U = K.U(); stage(S, n === 2 ? 4.3 : 3.0, 0); S.pil.visible = false; const G = S.wn; G.position.set(-0.4, 0, 6.2); G.rotation.set(0, PI, 0); G.updateMatrixWorld(true); S.lp = [-0.6, 0.74, 6.07]; S.lk = 0.9; G.u.uLp.value.set(-0.6, 0.74, 6.07); for (const m of S.st) { m.uniforms.uFlP.value.set(-0.6, 0.74, 6.07); m.uniforms.uFlK.value = 0.6; m.uniforms.uDm.value.set(0, -900, 0, 1); }
    S.rain.u.uDm.value.set(0, -900, 0, 1); S.dome.visible = false; S.f.eye(0, 0, 0.9); S.f.set('uFlK', 0);
    if (n === 2) { U.uFog.value.set(16, 105, 0.97); S.sn.pose(s => [-5 + 0.62 * s * cos(0.5 + s * 0.018) + 3 * sin(s * 0.1), 15 + 0.36 * s + 2.4 * sin(s * 0.12 + 1), 0.5 - 0.72 * s], { look: [-0.4, 0.8, 6.2], lookW: 0.7 }); S.f.set('uMul', [0.3, 0.36, 0.42]); S.RG.uRa.value.set(0.5, 0, 0, 30); S.RG.uRb.value.set(60, 0, 0.1, 0); G.u.uWd.value.set(0.11, 0, 0.05, 1.2);
      S.SKY.uLd.value[0].set(-0.25, 0.75, -0.6, 0.55); U.uRim.value.set(-0.25, 0.4, -0.6).normalize(); U.uRimK.value = 1; K.far(4000); S.dbc = [-2.3, 0.38, 10.6, -3.0, 6.6, -2, 70]; }
    else { S.rain.visible = false; U.uFog.value.set(8, 80, 0.97); U.uFogC.value.setRGB(0.4, 0.43, 0.48); S.SKY.uExp.value = 3.0; S.SKY.uLd.value[0].set(0, 1, 0, 0); U.uKeyC.value.setRGB(0.3, 0.33, 0.4); U.uShC.value.setRGB(0.16, 0.18, 0.22); U.uRimK.value = 0; G.u.uWd.value.set(0, 0, 0, 0);
      S.sn.pose(s => [0.4 + 6.5 * sin(s * 0.075), 11.5 + 0.56 * s, -3.5 - 5 * (1 - cos(s * 0.075)) - 0.1 * s], { look: [-0.4, 0.8, 6.2], lookW: 0.85 }); S.f.set('uMul', [0.1, 0.11, 0.12]); S.RG.uRa.value.set(0.22, 0, 0, 30); S.RG.uRb.value.set(60, 0, 0, 0); S.dbc = [-0.4, 0.38, 11.4, 0.4, 8.6, -3, 70]; } };
  const YEL = (r, g, b) => r > 0.62 && g > 0.52 && b < 0.5 && r > b * 1.5 && g > b * 1.3;
  G3D.def('c3:384', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, fig: 2, models: ['rayquaza'], edge: null, env: { rim: '#9fb8ff', glow: '#000000', fog: '#0d1018', glowH: 1, ink: '#020406' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S);
      const gl = K.model('rayquaza'); if (!gl) throw new Error('rayquaza.glb mangler i pakken');
      const f = K.figure(gl, { glow: [[/BodyA1|BodyB1/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.sn = mkSnake(T, f, null, SC); S.RG = mkRings(T, f); S.FL = figLights(T, f); f.set('uKf', nrm([-0.3, 0.8, 0.5]));
      return S; },
    act(S, t, o) { const db = /db(\d)/.exec(alt()); if (db) return dbStill(S, +db[1]); stage(S, t, 0); wander(S, t); actA(S, t);
      const a = t - Q.SMELL, fr = a < 0 ? 30 : mix(26, -4, sm5(a / 0.72)), R = S.RG, pulse = LYN.reduce((m, q) => max(m, 0.55 * q[1] * Math.exp(-max(0, t - q[0]) / 0.5) * stp(t, q[0])), 0) * (a < 0 ? 1 : 0);
      R.uRa.value.set(0, a < 0 ? 0 : 1.15, a < 0 ? 0 : 1.6 * (1 - sm5((a - 0.5) / 0.5)), fr); R.uRb.value.set(60, pulse, 0.12, 0);
      S.f.set('uFlK', 0); S.f.set('uMul', [0.4, 0.48, 0.54]); },
    shots: SHOTS });

  const SKIN = { bg: '#04121a', top: '#7dffb4', bot: '#0d5a3c', cap: '#a8ffd0', grad: ['#f2fff6', '#6dffa6', '#1fbf74'], lv: '#dcffe8', ink: [4, 18, 14] };
  const REG = { spid: 384, skin: SKIN, cues: [[Q.ROAR, 'cry']], roar: () => Q.ROAR,
    look(S, t, P, q) { P.bloom = 0.32; P.bloomT = 0.62; P.vig = q.vig == null ? 0.5 : q.vig; P.vigc = '#010204'; P.grain = 0.04; P.grade = { tint: '#dfe6ff', sat: 0.94, con: 1.08 }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Rayquaza', skin: SKIN })),
    fx(S, t, P, q) { if (/db3/.test(alt())) { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, 'rgba(176,184,196,.5)'); gr.addColorStop(1, 'rgba(120,128,140,.4)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); } const lp = S.lp, p = lp && K.proj(lp[0], lp[1], lp[2]); if (p && p.z < 1) { const cp = K.camPos(), d = max(0.6, len(sub([cp.x, cp.y, cp.z], lp))), px = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2)); C.blob(p.x, p.y, max(3, 0.16 * px), '#ffe2a0', 0.9 * S.lk, 1); C.blob(p.x, p.y, max(8, 0.9 * px), '#ff9a3a', 0.34 * S.lk, 1); } } };
  X.reg('c3:384', REG);
  X.rq384 = { Q, PA, PB, M, SH, place, stage, mkSnake, mkRings, SC };
})();
