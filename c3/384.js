'use strict';
/* Fokusdex – Rayquaza i 3D (steg 4.4, bygget av Fable 2.12 uten skisse: planen i RAIDS.md nr. 44, researchen i work/raids3d/rayquaza/). Hentes av G3C.load(384).
   'c3:384'  introen «Himmelen har en eier». Filmens t = 0 er PRE sekunder før kamplåta (def.at = −PRE): et forspill med bare uværet, og så låta fra 0.
   'c3:384a' arenaen i kampen: toppen av Sky Pillar over et stille skyhav, der filmen sluttet.
   1 enhet = 2,5 m. Toppen av tårnet er y = 0 i origo (radius 15), kameraet i kampen ser mot −z. Han er 52 m lang her (7 m i Pokédex).
   KROPPEN: modellen (3DS) er en rett stang uten animasjoner. Hodet følger én bane gjennom hele filmen (PATH, en glatt kurve gjennom veipunkter), og kroppen følger
   hodets bane ledd for ledd som et tog (research/firbeinte_drager.md 22–24); i lav fart får den sin egen langsomme bølge bakover (mest loddrett, som et bånd).
   Det som er bygget og det som er åpent: work/raids3d/rayquaza/fable.md. */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K;
  const RAD = PI / 180, sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, VSD = K.GLSL.VS, CO = K.GLSL.COMMON;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], perp = (u, t) => { const d = dot(u, t); return [u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]; };

  /* ---------- Tidene (filmens klokke; låta starter på PRE) ---------- */
  const PRE = 6.0, s2t = s => PRE + s;
  const Q = { H: [0.27, 1.53, 2.76, 3.99].map(s2t), SMELL: s2t(5.20), B: [6.46, 7.67, 8.90].map(s2t), HERO: s2t(10.12), WIDE: s2t(15.0), RED: s2t(18.7), BLUE: s2t(20.0), TURN: s2t(21.23), UP: s2t(25.0), COIL: s2t(31.0),
    STAIR: [26.10, 26.71, 27.33, 27.95].map(s2t), DIVE: s2t(28.55), STOP: s2t(29.78), SETTLE: s2t(34.70), ROAR: s2t(37.16), NAME: s2t(38.39) };
  Q.LEN = Q.NAME + 1.4;

  /* ---------- Målene ---------- */
  const SC = 0.75, RP = 15, HOME = [5.5, 0, -4.5], PR = 1.0;   /* figurens skala; plattformens radius; søylen han kveiler seg rundt, og radien dens */
  const SUN = nrm([-0.12, 0.62, -0.78]), JAW = 0.95;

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

  /* ---------- Hodets bane gjennom hele filmen (merkene M: buelengden ved navngitte veipunkter) ---------- */
  const WP = [], M = {}; const wp = (p, name) => { WP.push(p); if (name) M[name] = WP.length - 1; };
  /* A: stjerneskuddet rett ned gjennom skydekket over tårnet, og tre runder utover og oppover langs veggen i øyet han åpner (radien følger øyets) */
  wp([14, 560, -50], 'sky'); wp([5, 270, -18]); wp([0.6, 96, -4]); wp([0, 44, 0]); wp([3, 24, 3], 'inn');
  { const N = 30, th0 = 121 * RAD; for (let i = 1; i <= N; i++) { const u = i / N, th = th0 + u * TAU * 3.15, r = u < 0.8 ? mix(12, 84, Math.pow(u / 0.8, 1.2)) : mix(84, 22, sm5((u - 0.8) / 0.2)), y = u < 0.8 ? mix(26, 98, sm5(u / 0.3)) : mix(98, 34, sm5((u - 0.8) / 0.2)); wp([cos(th) * r, y, sin(th) * r], i === N ? 'ring' : i === 10 ? 'r1' : i === 19 ? 'r2' : i === 27 ? 'r3' : null); } }
  /* B: ned i den åpne himmelen i en bue på tvers av bildet (første bilde av ham: hele kroppen i bredden), og så i en krok ned mot oss */
  wp([-20, 27, -4]); wp([-14.5, 20.5, -7]); wp([-6.5, 19.5, -8.5]); wp([1.5, 17, -7]); wp([7.5, 11.8, -3], 'hero'); wp([9.6, 9.6, 1]); wp([6.5, 9.8, 4.6], 'ser'); wp([2.5, 11.4, 6.6]); wp([0, 10.6, 8.6], 'naer');
  /* C: Dragon Ascent: over hodene våre og rett opp til han er en prikk, snur, stuper, og flater ut med hodet rett foran oss */
  wp([1.0, 9.7, 11.0]); wp([0.9, 11.8, 12.8]); wp([0, 24, 11], 'opp'); wp([0, 80, 6]); wp([0, 300, 0]); wp([0, 640, 0], 'prikk'); wp([12, 700, -4]); wp([28, 690, -8]); wp([27, 520, -5]); wp([13, 210, 3]); wp([3.2, 44, 7.0]); wp([1.2, 14, 5.4]); wp([0.7, 6, 6.0]); wp([0.6, 3.5, 7.9]); wp([0.5, 3.05, 9.6], 'stopp');
  /* D: forbi oss og rundt plattformen, rundt den knekte søylen, og opp i brølets stilling (en tett S over søylen) */
  wp([-1.4, 2.9, 11.5]); wp([-4.6, 2.8, 12.3]); wp([-7.6, 2.6, 9.6]); wp([-8.3, 2.4, 4]); wp([-6.4, 2.2, -2.2]); wp([-3.2, 2.0, -7.4]); wp([1.6, 1.7, -8.6]);
  { const r = PR + 0.62, N = 13, th0 = -2.3; for (let i = 0; i <= N; i++) { const u = i / N, th = th0 + u * TAU * 1.45; wp([HOME[0] + cos(th) * r, 1.5 + 3.3 * u, HOME[2] + sin(th) * r], i === 0 ? 'kveil' : null); } }
  wp([HOME[0] - 0.75, 5.9, HOME[2] + 1.05]); wp([HOME[0] - 0.35, 7.0, HOME[2] + 0.45]); wp([HOME[0] - 1.25, 7.75, HOME[2] + 1.0]); wp([HOME[0] - 2.7, 7.25, HOME[2] + 2.5], 'slutt');
  const PATH = mkPath(WP); for (const k in M) M[k] = PATH.sk[M[k]];
  /* Hodets vei langs banen: [tid, buelengde] */
  const SH = mono([[Q.SMELL - 0.45, M.sky], [Q.SMELL, M.inn], [Q.B[0], M.r1], [Q.B[1], M.r2], [Q.B[2], M.r3], [Q.HERO - 0.35, M.hero - 14], [Q.HERO + 0.5, M.hero - 2.5], [Q.HERO + 1.6, M.hero, 1.2], [Q.WIDE, M.hero + 5], [Q.TURN, M.ser], [Q.TURN + 3.0, M.naer - 1.5, 1.2], [Q.UP - 0.55, M.naer + 0.3, 0.4], [Q.UP, M.naer + 2.2],
    [Q.UP + 0.75, M.opp + 30], [Q.STAIR[3], M.prikk], [Q.DIVE, M.prikk + 150], [Q.STOP - 0.42, M.stopp - 60], [Q.STOP - 0.14, M.stopp - 9], [Q.STOP, M.stopp, 0], [Q.STOP + 1.3, M.stopp + 0.3, 1.2], [Q.SETTLE - 2.4, M.kveil - 3], [Q.SETTLE + 0.4, M.slutt - 0.5, 0.6], [Q.SETTLE + 1.4, M.slutt, 0]]);
  const speed = t => (SH(t + 0.02) - SH(t - 0.02)) / 0.04;

  /* ---------- Slangen: leddene legges på banen bak hodet, og hvert ben dreies dit neste ledd ligger ---------- */
  const CHAIN = ['Head', 'Neck2', 'Neck1', 'Spine2', 'Spine1', 'Waist', 'Hips'].concat(Array.from({ length: 15 }, (_, i) => 'Tail' + (i + 1)));
  const mkSnake = (T, f) => { const rg = X.rig(f), B = rg.B, P0 = CHAIN.map(n => B[n].p.clone()), NJ = CHAIN.length;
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
        let pu = null; for (let k = 0; k <= NJ; k++) { const t = nrm(k === 0 ? sub(J[0], J[1]) : sub(J[k - 1], J[k])), r = perp(hint, t), v = len(r), tr = pu ? nrm(perp(pu, t)) : v > 1e-3 ? mul(r, 1 / v) : nrm(perp([0, 0, 1], t));
          const w = pu ? 0.45 * sm5((v - 0.2) / 0.4) : 1; UP[k] = pu ? nrm(mix3(tr, v > 1e-3 ? mul(r, 1 / v) : tr, w)) : tr; pu = UP[k]; }
        const fw = nrm(sub(J[0], J[1])); let hd = fw; if (o.look) hd = nrm(mix3(fw, nrm(sub(o.look, J[0])), o.lookW == null ? 1 : o.lookW)); S.head = hd; S.hup = nrm(perp(UP[0], hd));
        for (let k = 0; k < NJ; k++) { const a = k === 0 ? hd : k === 5 ? nrm(sub(J[3], J[7])) : nrm(sub(J[tgt(k)], J[k])); basis(a, k === 0 ? S.hup : UP[k], D[k]).multiply(R0[k]); }
        rg.reset(); for (let k = 0; k < NJ; k++) { const p = par(k), b = B[CHAIN[k]]; b.d = p < 0 ? D[k].clone() : q0.copy(D[p]).invert().multiply(D[k]).clone(); }
        f.root.position.set(J[5][0] - SC * P0[5].x, J[5][1] - SC * P0[5].y, J[5][2] - SC * P0[5].z); f.root.rotation.set(0, 0, 0); return S; } };
    return S; };

  /* Midtlinja på tiden t: banen bak hodet, pluss kroppens egen bølge (bare i lav fart) og nakkens spill (bend) */
  const WAVE = { A: 1.5, lam: 11.5, f: 0.16 };
  const center = (t, o) => { o = o || {}; const sh = SH(t), v = abs(speed(t)), wk = (o.wave == null ? 1 : o.wave) * (0.12 + 0.88 * (1 - sm5((v - 5) / 45))), hint = o.hint || [0, 1, 0], L = 20.8;
    return s => { const p = PATH.at(sh - s), tg = PATH.dir(sh - s, 0.4); let w1 = perp(hint, tg); const l1 = len(w1); w1 = l1 > 0.05 ? mul(w1, 1 / l1) : nrm(perp([0, 0, 1], tg)); const w2 = cross(tg, w1);
      const env = sm5(s / (0.3 * L)) * (0.65 + 0.35 * s / L) * wk, ph = TAU * (s / WAVE.lam + WAVE.f * t);
      let q = [p[0] + (w1[0] * sin(ph) + w2[0] * 0.45 * cos(ph * 0.83 + 1.1)) * WAVE.A * env, p[1] + (w1[1] * sin(ph) + w2[1] * 0.45 * cos(ph * 0.83 + 1.1)) * WAVE.A * env, p[2] + (w1[2] * sin(ph) + w2[2] * 0.45 * cos(ph * 0.83 + 1.1)) * WAVE.A * env];
      if (o.bend) q = add(q, o.bend(s, t)); return q; }; };

  /* ---------- Himmelen (3D, mykt): dyp blå som mørkner mot senit (ozonlaget), en hard sol, og stjerner høyt oppe ---------- */
  const SKYF = `varying vec3 vW; uniform vec3 uSun, uZen, uMid, uHor; uniform float uStar, uExp, uVeil, uStrat;
${CO}
void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y;
  float sq = uStrat; vec3 c = mix(uHor, mix(uMid, vec3(.03, .08, .3), sq), smoothstep(-.02, mix(.26, .1, sq), h)); c = mix(c, mix(uZen, vec3(.004, .008, .03), sq), smoothstep(mix(.3, .06, sq), mix(.98, .5, sq), h));
  c += vec3(.1, .9, .6) * sq * .16 * exp(-pow((h - .07) / .03, 2.)) * (.7 + .3 * vn(vec2(atan(d.z, d.x) * 9., uTime * .15)));   /* ozonlaget skimrer */ c += uHor * exp(-abs(h) * 14.) * .16;
  float sd = max(dot(d, uSun), 0.); c += vec3(1., .96, .84) * (smoothstep(.99955, .9998, sd) * 1.6 + pow(sd, 900.) * .5 + pow(sd, 40.) * .12 + pow(sd, 4.) * .06);
  if (uStar > 0.) { vec3 q = d * 70., i = floor(q), f = fract(q) - .5; float r = hs(dot(i, vec3(1., 57., 113.))); c += vec3(.86, .92, 1.) * step(.972, r) * smoothstep(.2, .04, length(f)) * uStar * smoothstep(.15, .6, h) * (.5 + .5 * hs(r * 91.)); }
  c = mix(c * uExp, uFogC, uVeil * smoothstep(.3, .02, abs(h))); gl_FragColor = vec4(c, 1.); }`;

  /* ---------- Skydekkene (3D, mykt): én flate per dekke, løftet av støy i store former (toppen: hvite kupler med blå skygger; undersiden: mørk, lyst av lyn og av
     det røde og blå langt nede). uL = (høyde, utslag, øyets radius, hvor høyt kanten rundt øyet reiser seg) · uM = (målestokk, drift, vridning rundt tårnet, veggens bredde) ·
     uCf = Air Lock-fronten (innenfor den legger skyene seg og blir hvite) · uGA/uGB = det røde og det blå under skyene (x, z, radius, styrke) · uFl = lynets lys. ---------- */
  const CLH = `uniform vec4 uL, uM; uniform float uCf, uFlat;
float bil2(vec2 p, float k){ float x = abs(vn(p) * 2. - 1.); return 1. - mix(pow(x, 1.4), x * x, k); }
float cln(vec2 p){ float r = length(p), a = uM.z * exp(-r / 240.), c = cos(a), s = sin(a), dc = length(cameraPosition.xz - p), fp = dc * dc * .0016 / max(abs(cameraPosition.y - uL.x), 3.), l1 = 1. - smoothstep(9., 30., fp), l2 = 1. - smoothstep(3., 10., fp); vec2 q = mat2(c, -s, s, c) * p * uM.x + vec2(uTime * uM.y, uTime * uM.y * .4) + 7.; float fk = smoothstep(4., 16., fp);
  q += (vec2(vn(q * .7 + 3.), vn(q * .7 + 11.)) - .5) * .9; return .54 * bil2(q, fk) + .3 * mix(.62, bil2(q * 2.13 + 5., fk), l1) + .16 * mix(.5, vn(q * 4.7 + 9.), l2); }
float calmK(float r){ return 1. - smoothstep(uCf - 90., uCf, r); }
float rimK(float r){ return 1. - smoothstep(uL.z, uL.z + uM.w, r); }
float clh(vec2 p){ float r = length(p), ck = calmK(r); return uL.x + uL.y * (cln(p) - .5) * 2. * mix(1., uFlat, ck) - 7. * ck + uL.w * rimK(r); }`;
  const CLV = `varying vec3 vW;
${CO}
${CLH}
void main(){ vec2 p = position.xz; vW = vec3(p.x, clh(p), p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const CLF = `varying vec3 vW; uniform vec3 uSun, uLit, uShd, uUnd, uCalmL, uCalmS, uGAc, uGBc, uFlC; uniform vec4 uGA, uGB, uFl; uniform float uSunK, uGrn, uRimL;
${CO}
${CLH}
void main(){ vec2 p = vW.xz; float r = length(p), dc = length(cameraPosition - vW), e = max(1.4, dc * .014);
  float h0 = clh(p), hx = clh(p + vec2(e, 0.)), hz = clh(p + vec2(0., e)), ck = calmK(r), n = clamp((h0 - uL.x + 7. * ck - uL.w * rimK(r)) / (2. * uL.y * mix(1., uFlat, ck)) + .5, 0., 1.);
  float al = smoothstep(uL.z - 3., uL.z + 9., r + (n - .5) * 22.); if (al < .02) discard;
  vec3 N = normalize(vec3(h0 - hx, e, h0 - hz)), NS = normalize(vec3((h0 - hx) * 3.2, e, (h0 - hz) * 3.2)), V = normalize(cameraPosition - vW); bool top = cameraPosition.y > vW.y;
  float ao = smoothstep(.2, .78, n), dl = clamp(dot(NS, uSun) * .9 + .25, 0., 1.);
  vec3 lit = mix(uLit, uCalmL, ck), shd = mix(uShd, uCalmS, ck), col;
  float sv = smoothstep(.05, 1., dot(NS, uSun)), wkk = 0.;
  if (top) { col = mix(shd, lit, clamp(mix(0., .2, ck) + mix(1., .8, ck) * ao * (.5 + .5 * sv), 0., 1.) * uSunK); col += lit * .06 * pow(max(dot(-V, uSun), 0.), 6.) * uSunK * (1. - .6 * n); }
  else { col = uUnd * (.55 + .7 * n); }
  /* øyets vegg (der dekket reiser seg): en skyvegg i sola, lysest øverst og på siden sola står mot, mørk og blågrå nederst */
  { float wk = rimK(r) * (1. - rimK(r + uM.w)) * 4.; wk = clamp(wk, 0., 1.) * uRimL; float hg = clamp((vW.y - uL.x) / max(uL.w, 1.), 0., 1.), sd = dot(-normalize(p + 1e-3), normalize(uSun.xz)) * .5 + .5;
    vec3 wc = mix(vec3(.2, .23, .36), vec3(1., .97, .9), clamp((.2 + .8 * ao) * (.1 + .9 * hg * hg) * (.5 + .5 * sd) * 1.7, 0., 1.)); col = mix(col, wc, wk); wkk = wk; col += vec3(1., .96, .86) * (1. - al) * 1.6 * uRimL; }
  float thin = (1.25 - n) * (1. - .8 * wkk); vec2 da = p - uGA.xy, db = p - uGB.xy;
  col += uGAc * uGA.w * exp(-dot(da, da) / (uGA.z * uGA.z)) * thin * (top ? .55 : 1.) + uGBc * uGB.w * exp(-dot(db, db) / (uGB.z * uGB.z)) * thin * (top ? .55 : 1.);
  vec2 df = p - uFl.xy; col += uFlC * uFl.w * exp(-dot(df, df) / (uFl.z * uFl.z)) * (.35 + .65 * n);
  col += vec3(.1, .9, .45) * uGrn * exp(-r * r / 9000.) * thin * .5;
  if (top && uCf > 1. && uCf < 3000.) { float fr = (r - uCf + 20.) / 26.; col += vec3(.9, 1., .95) * .5 * exp(-fr * fr) * (.5 + .5 * n); }
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)) * al, al); }`;
  const cloudGeo = T => { const NR = 104, NS = 132, g = 1.052, a = 4200 / (Math.pow(g, NR) - 1), pos = [], idx = [];
    for (let i = 0; i <= NR; i++) { const r = a * (Math.pow(g, i) - 1) + 0.6; for (let j = 0; j < NS; j++) { const th = j / NS * TAU; pos.push(cos(th) * r, 0, sin(th) * r); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const p = i * NS + j, q = i * NS + (j + 1) % NS; idx.push(p, q, p + NS, q, q + NS, p + NS); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return geo; };
  const mkCloud = (T, S, geo, o) => { const u = { uL: K.uv(new T.Vector4(o.y, o.amp, 0, 0)), uM: K.uv(new T.Vector4(o.sc, o.drift, 0, o.wall || 60)), uCf: K.uv(0), uFlat: K.uv(0.4), uSun: K.uv(new T.Vector3(...SUN)), uSunK: K.uv(1), uGrn: K.uv(0), uRimL: K.uv(0),
      uLit: K.uv(K.u3(o.lit)), uShd: K.uv(K.u3(o.shd)), uUnd: K.uv(K.u3(o.und)), uCalmL: K.uv(K.u3('#eef2fa')), uCalmS: K.uv(K.u3('#7f9cd8')),
      uGA: K.uv(new T.Vector4(-150, -260, 230, 0)), uGAc: K.uv(K.u3('#ff3a12')), uGB: K.uv(new T.Vector4(150, -300, 230, 0)), uGBc: K.uv(K.u3('#2a6cff')), uFl: K.uv(new T.Vector4(0, 0, 120, 0)), uFlC: K.uv(K.u3('#cfd8ff')) };
    const m = new T.Mesh(geo, K.shader(CLV, CLF, u, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthWrite: true }))); m.frustumCulled = false; m.renderOrder = o.ro || 1; S.scene.add(m); m.u = u; return m; };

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

  /* ---------- Regnet (3D, mykt): dråper i en boks rundt kameraet, festet i verden. Air Lock (uRn.y: når fronten starter fra tårnet, uRn.z: farten utover) bremser
     hver dråpe til den henger stille som en perle som glitrer mot sola; uRn.w = når de slippes igjen. ---------- */
  const RNV = `attribute vec3 aP; attribute vec4 aR; varying float vA; varying vec2 vQ; varying float vHg; uniform vec3 uBox, uWindR, uSun; uniform vec4 uRn; uniform float uRa, uSz;
${CO}
void main(){ vec3 c = cameraPosition, b = aP * uBox; vec2 xz = c.xz + mod(b.xz - c.xz, uBox.xz) - .5 * uBox.xz; float r = length(xz), tS = uRn.y + r / uRn.z, V = uRn.x * (.75 + .5 * aR.x), e = uTime - tS, tau = .2;
  float fall = e < 0. ? V * uTime : V * tS + V * tau * (1. - exp(-e / tau)), sp = e < 0. ? V : V * exp(-e / tau), g = max(uTime - uRn.w - aR.w * .5, 0.); fall += 5. * g * g; sp += 10. * g;
  float y = c.y + mod(b.y - fall - c.y, uBox.y) - .5 * uBox.y; vec3 p = vec3(xz.x, y, xz.y), wd = uWindR * (e < 0. ? 1. : exp(-e / tau));
  vec3 dv = normalize(vec3(wd.x, -max(sp, .02), wd.z)); float hg0 = clamp(e / .5, 0., 1.), L = sp * .022 + uSz * (1. + 1.6 * hg0), w = uSz * (.6 + .8 * aR.y) * (1. + 1.6 * hg0);
  vec3 sd = normalize(cross(dv, c - p)), wp = p + sd * position.x * w - dv * (position.y - .5) * L; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
  float dc = length(c - p), hg = clamp(e / .5, 0., 1.), gl = pow(max(dot(normalize(p - c), uSun), 0.), 5.); vHg = hg;
  vA = uRa * (.3 + .7 * aR.z) * smoothstep(uBox.x * .5, uBox.x * .32, dc) * smoothstep(2.5, 7., dc) * smoothstep(uBox.y * .5, uBox.y * .38, abs(y - c.y)) * mix(1., .7 + 4. * gl + .8 * step(.9, aR.z), hg) * (1. - smoothstep(0., 1.3, g));
  vQ = position.xy; }`;
  const RNF = `varying float vA, vHg; varying vec2 vQ; uniform vec3 uRc;
void main(){ float x = 1. - abs(vQ.x) * 2., y = 1. - abs(vQ.y - .5) * 2., a = x * mix(1., y, vHg) * vA; gl_FragColor = vec4(mix(uRc, vec3(1., 1., .96), vHg * .8) * a, 0.); }`;
  const mkRain = (T, S, n) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const P = new Float32Array(n * 3), R = new Float32Array(n * 4); for (let i = 0; i < n; i++) { P.set([rnd(i, 1), rnd(i, 2), rnd(i, 3)], i * 3); R.set([rnd(i, 4), rnd(i, 5), rnd(i, 6), rnd(i, 7)], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aR', new T.InstancedBufferAttribute(R, 4)); g.instanceCount = n;
    const u = { uBox: K.uv(new T.Vector3(46, 40, 46)), uWindR: K.uv(new T.Vector3(7, 0, 3)), uSun: K.uv(new T.Vector3(...SUN)), uRn: K.uv(new T.Vector4(34, 1e5, 60, 1e5)), uRa: K.uv(0.5), uSz: K.uv(0.028), uRc: K.uv(K.u3('#a8b8d8')) };
    const m = new T.Mesh(g, K.shader(RNV, RNF, u, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 6; S.scene.add(m); m.u = u; return m; };

  /* ---------- Dråpene nær oss (3D, mykt): når Air Lock når dem, blir regnet hengende som blanke perler (himmelen opp ned i hver, et glimt av sola). De blåses unna
     når han bremser foran linsa (uBl: hodets plass og tiden), og faller når regnet slippes (uGo). uPxD = piksler per enhet på én enhets avstand (settes med kameraet). ---------- */
  const DRV = `attribute vec4 aD; varying float vA; uniform vec4 uBl; uniform float uGo, uPxD, uPs, uT0d;
${CO}
void main(){ vec3 p = position; float r = length(p.xz), tS = uT0d + r / 22., e = uTime - tS, ab = uTime - uBl.w; p.y += .03 * sin(uTime * .9 + aD.y * 40.) + 1.2 * exp(-max(e, 0.) * 7.);
  vec3 dv = p - uBl.xyz; float d = length(dv); if (ab > 0.) p += normalize(dv + vec3(0., .25, 0.)) * (1. - exp(-ab * 2.6)) * 16. / (1.5 + d * d * .22);
  float g = max(uTime - uGo - aD.y * .35, 0.); p.y -= 6. * g * g;
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float dc = max(-mv.z, .05); gl_PointSize = clamp(aD.x * 2. * uPxD / dc, 1.5, 46.) * uPs;
  vA = smoothstep(0., .25, e) * smoothstep(.55, 1.1, dc) * (1. - smoothstep(.2, 1., g)) * (ab > 0. ? 1. - smoothstep(.5, 1.6, ab) * step(d, 11.) : 1.); if (p.y < .02) vA = 0.; }`;
  const DRF = `varying float vA; uniform vec3 uDa, uDb;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q); if (r2 > 1. || vA < .01) discard; float z = sqrt(1. - r2), ny = -q.y;
  vec3 c = mix(uDb, uDa, smoothstep(-.5, .55, ny)) * mix(.3, 1., z); c += vec3(1., 1., .95) * (smoothstep(.2, .0, length(q - vec2(-.34, -.4))) * .95 + smoothstep(.12, 0., length(q - vec2(.3, .45))) * .35);
  float a = vA * smoothstep(1., .8, r2) * .9; gl_FragColor = vec4(c * a, a); }`;
  const mkDrops = (T, S, n) => { const P = new Float32Array(n * 3), D = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const nr = i < n * 0.45; P.set([(rnd(i, 41) - 0.5) * (nr ? 9 : 22), 0.5 + (nr ? 4.2 : 9) * rnd(i, 42), nr ? 9.4 + 4.6 * rnd(i, 43) : -6 + 21 * rnd(i, 43)], i * 3); D.set([0.028 + 0.05 * rnd(i, 44) * rnd(i, 45), rnd(i, 46), 0, 0], i * 4); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aD', new T.BufferAttribute(D, 4));
    const u = { uBl: K.uv(new T.Vector4(0, 0, 0, 1e5)), uGo: K.uv(1e5), uPxD: K.uv(400), uT0d: K.uv(1e5), uDa: K.uv(K.u3('#0c2a70')), uDb: K.uv(K.u3('#dff0ff')) };
    const m = new T.Points(g, K.shader(DRV, DRF, u, K.blend.soft())); m.frustumCulled = false; m.renderOrder = 8; S.scene.add(m); m.u = u; return m; };

  /* ---------- Halen av lys bak ham i fart (3D, mykt, lagt oppå): et bånd langs banen som alltid vender bredsiden mot kameraet ---------- */
  const TRV = `attribute vec3 aT; attribute vec2 aQ; varying vec2 vQ; uniform float uTw;
void main(){ vQ = aQ; vec3 sd = normalize(cross(aT, cameraPosition - position)); float w = uTw * (.35 + 1.5 * aQ.x) * (1. - aQ.x * .35); gl_Position = projectionMatrix * viewMatrix * vec4(position + sd * aQ.y * w, 1.); }`;
  const TRF = `varying vec2 vQ; uniform float uTa, uTm; uniform vec3 uTc;
${CO}
void main(){ float x = 1. - vQ.y * vQ.y, st = .6 + .4 * vn(vec2(vQ.x * 26. - uTime * 9., vQ.y * 2.5)), a = mix(pow(1. - vQ.x, 1.6), smoothstep(1., .8, vQ.x) * (.45 + .55 * vQ.x), uTm) * x * x * st * uTa; gl_FragColor = vec4(mix(uTc, vec3(.9, 1., .82), x * x * x * (1. - vQ.x) * .8) * a, 0.); }`;
  const TRN = 44;
  const mkTrail = (T, S) => { const g = new T.BufferGeometry(), n = (TRN + 1) * 2, q = new Float32Array(n * 2), idx = []; for (let i = 0; i <= TRN; i++) { q.set([i / TRN, -1, i / TRN, 1], i * 4); if (i < TRN) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aT', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aQ', new T.BufferAttribute(q, 2)); g.setIndex(idx);
    const u = { uTa: K.uv(0), uTw: K.uv(1), uTm: K.uv(0), uTc: K.uv(K.u3('#3cff8a')) }, m = new T.Mesh(g, K.shader(TRV, TRF, u, Object.assign(K.blend.add(), { side: T.DoubleSide }))); m.frustumCulled = false; m.renderOrder = 7; S.scene.add(m); m.u = u; return m; };
  const setTrail = (S, t) => { const asc = t > Q.UP && t < Q.DIVE, m = S.trail, v = abs(speed(t)), sh = SH(t), TL = asc ? min(640, sh - M.naer) * (1 - 0.8 * sm5((t - Q.STAIR[1]) / 1.6)) : min(170, v * 0.42), P = m.geometry.attributes.position, A = m.geometry.attributes.aT; m.visible = v > 22 || asc; if (!m.visible) return;
    for (let i = 0; i <= TRN; i++) { const s = sh + 1.5 - i / TRN * TL, p = PATH.at(s), d = PATH.dir(s, 0.6); for (let k = 0; k < 2; k++) { P.setXYZ(i * 2 + k, p[0], p[1], p[2]); A.setXYZ(i * 2 + k, d[0], d[1], d[2]); } }
    P.needsUpdate = true; A.needsUpdate = true; m.u.uTa.value = asc ? max(0.95 * sm5((v - 22) / 60), 0.7 * (1 - sm5((t - Q.STAIR[3]) / 0.5))) : 0.95 * sm5((v - 22) / 60); if (asc) m.visible = true; m.u.uTm.value = asc ? 1 : 0; m.u.uTw.value = (1.1 + min(2.6, v * 0.008)) * (t < Q.HERO ? 1 + 1.6 * sm5((t - Q.SMELL - 0.3) / 0.8) : 1); };

  /* ---------- Lynene: faste tider, faste steder (det første bildet lyser skyen, stedet og ham; så bare kanalen) ---------- */
  const LYN = [{ t: 1.15, a: [62, 46, -130], b: [48, -8, -110], c: '#9fc0ff', k: 0.7, sd: 3 }, { t: 3.5, a: [-60, 46, -120], b: [-48, -8, -100], c: '#ffb090', k: 0.7, sd: 5 },
    { t: Q.H[0], a: [-60, 44, -70], b: [-46, -6, -60], c: '#ffc0a8', k: 0.8, sd: 7 }, { t: Q.H[1], a: [52, 44, -58], b: [40, -6, -48], c: '#a8c8ff', k: 0.9, sd: 9 }, { t: Q.H[2], a: [-12, 44, -40], b: [-20, -5, -26], c: '#d8d0ff', k: 1, sd: 11 },
    { t: Q.H[3], a: [HOME[0] + 5, 44, HOME[2] - 9], b: [HOME[0], 8.6, HOME[2]], c: '#f0ecff', k: 1.5, sd: 13, near: 1 }];
  const lynAt = t => { let L = null, a = 9; for (const q of LYN) { const d = t - q.t; if (d >= -1e-4 && d < 0.2) { L = q; a = d; } } return L ? { L, a, k: L.k * (a < 0.034 ? 1 : a < 0.1 ? 0.4 : 0.12) } : null; };

  const place = (T, S) => {
    S.SKY = { uSun: K.uv(new T.Vector3(...SUN)), uZen: K.uv(K.u3('#0a2a86')), uMid: K.uv(K.u3('#2670e4')), uHor: K.uv(K.u3('#b4def8')), uStar: K.uv(0.5), uExp: K.uv(1), uVeil: K.uv(0), uStrat: K.uv(0) };
    S.sky = new T.Mesh(new T.SphereGeometry(40, 32, 20), K.shader(VSD, SKYF, S.SKY, { side: T.BackSide, depthTest: false, depthWrite: false })); S.sky.frustumCulled = false; S.sky.renderOrder = -10; S.scene.add(S.sky);
    const cg = cloudGeo(T);
    S.c1 = mkCloud(T, S, cg, { y: -9, amp: 9, sc: 0.016, drift: 0.05, lit: '#8088a4', shd: '#23222f', und: '#15141d', ro: 1 });
    S.c2 = mkCloud(T, S, cg, { y: 40, amp: 8, sc: 0.009, drift: 0.03, lit: '#c8d2ea', shd: '#3c3d52', und: '#16151f', wall: 46, ro: 2 });
    /* tårnet */
    const SU = k => ({ uA: K.uv(K.u3('#8c7a60')), uB: K.uv(K.u3('#c9b48a')), uKind: K.uv(k), uWet: K.uv(1), uGly: K.uv(0), uFlP: K.uv(new T.Vector3()), uFlC: K.uv(K.u3('#dfe6ff')), uFlK: K.uv(0), uSunC: K.uv(K.u3('#000000')), uLa: K.uv(new T.Vector4(...nrm([-0.5, -0.25, -0.83]), 0)), uLaC: K.uv(K.u3('#ff4a1c')), uLb: K.uv(new T.Vector4(...nrm([0.45, -0.2, -0.87]), 0)), uLbC: K.uv(K.u3('#3a78ff')) });
    S.st = [K.shader(VSD, STF, SU(0)), K.shader(VSD, STF, SU(2))]; const st0 = S.st[0], st2 = S.st[1], addM = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); S.scene.add(q); return q; };
    addM(new T.CylinderGeometry(RP, RP, 1.2, 64), st0, 0, -0.6, 0); addM(new T.CylinderGeometry(RP + 0.9, RP - 0.6, 1.5, 64), st0, 0, -1.95, 0);
    addM(new T.CylinderGeometry(RP - 1.6, RP + 9, 300, 64, 1, true), st0, 0, -152.7, 0); for (let i = 0; i < 9; i++) { const y = -18 - i * 30, r = RP - 1.6 + 10.6 * (-(y + 2.7) / 300) + 0.5; addM(new T.CylinderGeometry(r, r + 0.3, 1.6, 64), st0, 0, y, 0); }
    /* søylene rundt kanten: fem hele, tre knekte; og den store han kveiler seg rundt (hel til lynet tar den) */
    S.cols = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = cos(a) * 12.6, z = sin(a) * 12.6, brk = i === 1 || i === 2 || i === 4, h = brk ? 2.2 + 2.6 * rnd(i, 3) : 8.4;
      addM(new T.CylinderGeometry(0.62, 0.7, h, 12), st2, x, h / 2, z); addM(new T.CylinderGeometry(0.95, 0.95, 0.4, 12), st0, x, 0.2, z); if (!brk) { addM(new T.CylinderGeometry(0.9, 0.66, 0.5, 12), st0, x, h + 0.25, z); addM(new T.BoxGeometry(2.0, 0.34, 2.0), st0, x, h + 0.67, z); } S.cols.push([x, h, z]); }
    addM(new T.CylinderGeometry(PR, PR * 1.08, 4.4, 14), st2, HOME[0], 2.2, HOME[2]); addM(new T.CylinderGeometry(PR * 1.4, PR * 1.4, 0.5, 14), st0, HOME[0], 0.25, HOME[2]);
    S.capTop = addM(new T.CylinderGeometry(PR * 0.94, PR, 4.4, 14), st2, HOME[0], 6.6, HOME[2]);
    /* fyrfatene (menneskestørrelse: 2 m høye) */
    S.braz = [[-6.2, 9.4], [6.2, 9.4], [-10.4, 2.2], [10.4, 2.2]].map(p => { addM(new T.CylinderGeometry(0.1, 0.2, 0.62, 8), st0, p[0], 0.31, p[1]); addM(new T.CylinderGeometry(0.34, 0.14, 0.2, 10), st0, p[0], 0.72, p[1]); return [p[0], 0.86, p[1]]; });
    /* biter av søylen: slynges ut når lynet tar den */
    S.deb = K.shards(46, i => { const a = rnd(i, 21) * TAU, v = 2 + 7 * rnd(i, 22); return { p: [HOME[0] + cos(a) * 0.6, 5 + 3.4 * rnd(i, 23), HOME[2] + sin(a) * 0.6], v: [cos(a) * v, 1 + 5 * rnd(i, 24), sin(a) * v], r: [3 * rnd(i, 25), 4 * rnd(i, 26), 2 * rnd(i, 27)], s: rnd(i, 28), l: 4, z: 0.07 + 0.2 * rnd(i, 29) * rnd(i, 30) }; }, { c: '#b8a888', grey: 0.5, sy: 0.7, id: 204, seed: 4 }); S.scene.add(S.deb);
    S.rain = mkRain(T, S, 3600); S.trail = mkTrail(T, S); S.drops = mkDrops(T, S, 150);
  };

  /* Stedet på tiden t (felles for filmen og arenaen): w = { storm 0–1, eye: øyets radius, cf: Air Lock-fronten, red, blue, wet, sunK } */
  const world = (S, t, w) => { const U = K.U(), a = S.c1.u, b = S.c2.u, k = w.storm, T = S.T;
    a.uL.value.set(mix(-19, -8, k), mix(10.5, 9.5, k), 0, 0); a.uM.value.set(mix(0.021, 0.016, k), 0.05, w.tw || 0, 60); a.uCf.value = w.cf; a.uFlat.value = 1; a.uSunK.value = w.sunK; a.uGA.value.w = w.red; a.uGB.value.w = w.blue; a.uGrn.value = w.grn || 0;
    b.uL.value.set(46, 17, w.eye, 60); b.uM.value.set(0.009, 0.03, (w.tw || 0) * 1.4, 46); b.uRimL.value = min(1, w.eye / 8) * (0.55 + 0.45 * w.sunK); b.uCf.value = 0; b.uSunK.value = w.sunK; b.uGA.value.w = w.red * 0.5; b.uGB.value.w = w.blue * 0.5; b.uGrn.value = (w.grn || 0) * 1.6; S.c2.visible = w.eye < 3600;
    const ly = lynAt(t); for (const c of [a, b]) { if (ly) { c.uFl.value.set(ly.L.a[0], ly.L.a[2], 90, min(1, ly.k) * 0.8); c.uFlC.value.set(ly.L.c); } else c.uFl.value.w = 0; }
    for (const m of S.st) { const u = m.uniforms; u.uWet.value = w.wet; u.uSunC.value.setRGB(1.12 * w.sunK, 1.05 * w.sunK, 0.92 * w.sunK); u.uGly.value = w.gly || 0; u.uLa.value.w = 0.85 * w.red * k; u.uLb.value.w = 0.8 * w.blue * k; if (ly) { u.uFlP.value.set(ly.L.b[0], ly.L.b[1] + 6, ly.L.b[2]); u.uFlC.value.set(ly.L.c); u.uFlK.value = ly.k * (ly.L.near ? 1.3 : 1); } else u.uFlK.value = 0; }
    S.ly = ly;
    /* lufta: tett og mørk i uværet, klar og blå etterpå */
    const kf2 = w.fogK == null ? k : w.fogK, lf = w.lift ? 0.06 : 0, fc = [mix(0.8, 0.25 + lf, kf2), mix(0.89, 0.25 + lf, kf2), mix(0.97, 0.35 + lf * 1.4, kf2)]; { const lk2 = ly ? min(1, ly.k) : 0; U.uFogC.value.setRGB(fc[0] + lk2 * 0.05, fc[1] + lk2 * 0.05, fc[2] + lk2 * 0.07); } const fg = w.fog || [34, 300, 0.9, 0.6], fk = w.fogK == null ? k : w.fogK; U.uFog.value.set(mix(160, fg[0], fk), mix(2200, fg[1], fk), mix(0.93, fg[2], fk)); U.uDisB.value = mix(0.12, fg[3], fk);
    U.uKey.value.set(SUN[0], SUN[1], SUN[2]); const kk = w.sunK + (ly ? ly.k * 0.8 : 0); U.uKeyC.value.setRGB(mix(0.42, 1.14, w.sunK) + (ly ? ly.k : 0), mix(0.45, 1.1, w.sunK) + (ly ? ly.k : 0), mix(0.56, 0.98, w.sunK) + (ly ? ly.k * 1.1 : 0));
    U.uShC.value.setRGB(mix(0.2, 0.46, w.sunK), mix(0.21, 0.58, w.sunK), mix(0.3, 0.7, w.sunK)); U.uRim.value.set(SUN[0], SUN[1], SUN[2]); U.uRimK.value = 0.2 + 0.7 * w.sunK; U.uGlow.value = 0;
    S.SKY.uExp.value = w.eye > 0 ? 1 : 0.25; S.SKY.uStar.value = w.star == null ? 0.12 : w.star; S.SKY.uStrat.value = w.strat || 0; if (w.y1 != null) a.uL.value.x = w.y1; S.SKY.uVeil.value = k; S.wk = w;
    const tw2 = w.calm == null ? 0 : w.calm; a.uM.value.z = (w.tw || 0) * (1 - tw2); };

  const YEL = (r, g, b) => r > 0.62 && g > 0.52 && b < 0.5 && r > b * 1.5 && g > b * 1.3;
  /* Stedet i filmen på tiden t */
  const filmW = t => { const op = t - Q.SMELL, cfr = C.kf(t, [[Q.HERO, 160], [Q.WIDE, 235], [Q.RED, 335], [Q.BLUE, 425], [Q.UP, 1500], [Q.STOP, 4300]], k => k);
    const eye = t < Q.SMELL ? 0 : t < Q.HERO ? C.kf(t, [[Q.SMELL, 0], [Q.SMELL + 0.25, 9, eo], [Q.B[0], 33], [Q.B[1], 62], [Q.B[2], 88], [Q.HERO, 130]], k => k) : cfr - 30, cf = t < Q.B[1] ? 0 : t < Q.HERO ? (eye + 30) * sm5((t - Q.B[1]) / (Q.HERO - Q.B[1])) : cfr;
    const sunK = t < Q.SMELL ? 0 : 0.45 * sm5(op / 0.7) + 0.55 * sm5((t - Q.B[0]) / 3.4), storm = t < Q.B[0] ? 1 : 1 - sm5((t - Q.B[0]) / (Q.HERO + 1.5 - Q.B[0])), fogK = t < Q.SMELL ? 1 : 1 - 0.5 * sm5(op / 0.9) - 0.5 * sm5((t - Q.B[1]) / 3);
    return { storm, eye, sunK, cf, fogK, red: (0.7 + 0.3 * sin(t * 2.1) * sin(t * 0.83) + 0.7 * (hit(t, 0.7, 0.5) + hit(t, 2.5, 0.6) + hit(t, 4.4, 0.5) + hit(t, 8.2, 0.6))) * (1 - sm5((t - Q.RED + 0.3) / 0.6)), blue: (0.68 + 0.3 * sin(t * 2.7 + 1) * sin(t * 1.13) + 0.7 * (hit(t, 1.6, 0.5) + hit(t, 3.3, 0.6) + hit(t, 5.2, 0.5) + hit(t, 7.0, 0.6))) * (1 - sm5((t - Q.BLUE + 0.3) / 0.6)),
      wet: 1 - 0.75 * sm5((t - Q.HERO) / 14), tw: t < Q.SMELL ? 0.5 * sm5((t - Q.H[2]) / 3) : 0.5 + 2.6 * sm5(op / 6) - 1.6 * sm5((t - Q.WIDE) / 8), calm: sm5((t - Q.STOP) / 4), grn: t < Q.SMELL ? 0.5 * ei(seg(t, Q.H[3] + 0.3, Q.SMELL)) : 0.5 * (1 - seg(t, Q.SMELL, Q.SMELL + 1)), gly: 0.9 * sm5((t - Q.SETTLE + 1.2) / 2.2) + 0.5 * hit(t, Q.ROAR, 1.6) }; };

  /* ---------- Kameraene: hver kjøring har en tenkt rigg (helikopter i uværet, en som står på toppen, helikopter høyt over) ---------- */
  const lerpA = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), headAt = t => PATH.at(SH(t)), CB = [-3.6, 4.3, 15.2, 2.0, 4.5, -4, 36];
  const CUT = [0, PRE, Q.SMELL - 0.034, Q.HERO - 0.034, Q.TURN, Q.UP + 0.45, Q.DIVE - 0.034, Q.COIL + 1.15, Q.SETTLE - 0.034];
  const SRC = [
    t => lerpA([12, 13, 112, 0, 3, 0, 34], [6, 7, 52, 0, 4.5, 0, 38], t / PRE),
    t => lerpA([-6.4, 1.5, 11.4, 3.4, 2.9, -5, 34], [-5.3, 1.6, 10.0, 3.9, 4.6, -4.5, 33], sm5((t - PRE) / 6.4)),
    t => lerpA([0.5, 1.2, 11.5, 0, 26, 2, 62], [-2.5, 1.2, 12.4, 3, 24, -12, 52], sm5((t - Q.SMELL - 1.2) / (Q.HERO - Q.SMELL - 1.2))),
    /* heltebildet: lavt og nær til han henger der; så løfter kranen seg og viser stedet mens Air Lock går utover */
    t => { const k = sm5((t - Q.WIDE + 0.6) / 5.6), u = (t - Q.HERO) / 5; const c = lerpA(lerpA([-1.6, 1.15, 14.2, 0.6, 14.6, -9, 46], [-1.3, 1.2, 13.3, 2.0, 14, -8, 44], u), [-3.4, 8.2, 22.5, 2.0, 8.4, -6, 42], k), h = headAt(t); c[3] += 0.6 * (h[0] - 7.5) * (1 - k); return c; },
    t => { const h = headAt(t), k = (t - Q.TURN) / 4; return [mix(3.2, 2.6, k), 1.45, mix(13.2, 12.6, k), h[0] * 0.9, h[1] - 1, h[2] * 0.9 - 0.5, 36]; },
    /* stigningen: fra foten av en søyle bakerst på toppen, rett opp langs den */
    t => { const k = sm5((t - Q.UP - 0.45) / 2.6); return lerpA([3.2, 0.8, -14.3, 0.2, 24, 9, 64], [3.0, 0.8, -14.1, -0.4, 40, 6.5, 60], k); },
    /* stupet: forfra, til han stanser foran linsa */
    t => { const h = headAt(t), el = C.kf(t, [[Q.DIVE, 74], [Q.DIVE + 0.6, 72], [Q.STOP + 0.1, 28]]) * RAD, k = sm5((t - Q.STOP + 0.35) / 0.45), D = 10, c = [0.4, 1.15, 13.6];
      return [c[0], c[1], c[2], mix(0.2, h[0], k), mix(c[1] + Math.tan(el) * D, h[1] + 0.5, k), mix(c[2] - D, h[2], k), 50]; },
    t => lerpA([-3.6, 1.7, 6.4, 2.6, 3.0, -5.5, 42], [-2.6, 2.1, 5.4, 4.2, 3.9, -4.5, 40], sm5((t - Q.COIL - 1.15) / 2.6)),
    t => { const k = sm5((t - Q.SETTLE - 0.5) / 1.9), b = sm5((t - Q.NAME + 0.1) / 1.2); return lerpA(lerpA(CB, [-1.0, 2.9, 6.6, 3.0, 6.6, -2.4, 42], k), [-1.6, 3.2, 8.2, 3.1, 6.2, -2.6, 42], b); }];
  const RIG = ['storm', 'hand', 'hand', 'kran', 'hand', 'stativ', 'hand', 'hand', 'kran'];
  const LIVE = SRC.map((f, i) => X.camLiv(f, { t0: CUT[i], rig: RIG[i], seed: 3 + 7 * i, f: i === 6 ? 2.6 : 1.6 }));
  const shotOf = t => { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return i; };
  const camPos = t => SRC[shotOf(t)](t).slice(0, 3);
  const setCam = (S, i, t) => { const c = LIVE[i](t); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], c[6]); S.fov = c[6]; S.sky.position.copy(K.camPos()); if (S.drops) S.drops.u.uPxD.value = 384 / (2 * Math.tan(c[6] * RAD / 2)); };
  const SHOTS = [
    /* 1 Forspillet: uværet har slukt toppen av tårnet. Rødt under skyene på den ene siden og blått på den andre. Helikopteret går inn mot toppen. */
    [CUT[0], (S, u, a, t) => { setCam(S, 0, t); S.post.fade = 1 - seg(t, 0.05, 1.2); S.post.vig = 0.5; S.post.sh = X.rk(S, 0.25, 1.4); }],
    /* 2 Låtas fire slag: fire lyn, nærmere og nærmere; det fjerde tar den store søylen. Så holder uværet pusten. */
    [CUT[1], (S, u, a, t) => { setCam(S, 1, t); S.post.vig = 0.5; S.post.sh = X.hks(S, t, Q.H.slice(0, 3), 0.35, 0.5, 's') + X.hk(S, t, Q.H[3], 0.7, 1.9, 'e', [HOME[0], 6, HOME[2]]) + X.rk(S, 0.18 * (1 - sm5((t - Q.H[3] - 0.4) / 0.8)), 1.4);
      const ly = S.ly; if (ly) { S.post.fl = 0.22 * min(1.2, ly.k) * (ly.a < 0.034 ? 1 : 0); S.post.flc = '#e8ecff'; } }],
    /* 3 Smellet: en grønn strek ned fra himmelen, tre runder rundt tårnet, og skyene slynges ut. Himmelen åpner seg. */
    [CUT[2], (S, u, a, t) => { setCam(S, 2, t); S.post.vig = 0.4; S.post.fl = 0.75 * hit(t, Q.SMELL, 0.13); S.post.flc = '#e6fff0'; S.post.sh = X.hk(S, t, Q.SMELL, 0.9, 2.2, 'e') + X.hks(S, t, Q.B.map(b => b - 0.1), 0.4, 0.8, 's') + X.rk(S, 0.3 * (1 - sm5((t - Q.B[2]) / 1.2)), 1.6); }],
    /* 4 Første bilde av ham: hel, stor og i ro i den åpne himmelen, med regnet hengende stille rundt seg. Så løfter kranen seg: Air Lock går utover skyhavet, det røde slukner, så det blå */
    [CUT[3], (S, u, a, t) => { setCam(S, 3, t); S.post.vig = 0.35; S.post.fl = 0.3 * hit(t, Q.HERO, 0.1); S.post.flc = '#f2fff6'; }],
    /* 5 Han ser oss. Kommer ned, trekker seg sammen, og skyter opp */
    [CUT[4], (S, u, a, t) => { setCam(S, 4, t); S.post.vig = 0.35; S.post.sh = X.hk(S, t, Q.UP, 0.6, 1.3, 's'); }],
    /* 6 Dragon Ascent: en stråle av lys rett opp til han er en prikk, og glimtene på trappa */
    [CUT[5], (S, u, a, t) => { setCam(S, 5, t); S.post.vig = 0.4; }],
    /* 7 Stupet mot oss på løftet, til han stanser en armlengde unna */
    [CUT[6], (S, u, a, t) => { setCam(S, 6, t); S.post.vig = 0.35; const dv = sm5((t - Q.DIVE) / 0.5) * (1 - seg(t, Q.STOP - 0.03, Q.STOP + 0.12)), h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]);
      S.post.spx = hp.x / 2; S.post.spy = hp.y / 2; S.post.spr = 0.16; S.post.spd = 0.85 * dv; S.post.spc = '#9dffc8';
      S.post.sh = X.rk(S, 0.9 * dv, 'v') + X.hk(S, t, Q.STOP, 0.9, 2.8, 'e', h); S.post.fl = 0.5 * hit(t, Q.STOP, 0.1); S.post.flc = '#eafff2'; }],
    /* 8 Rundt den knekte søylen: tung, og tegnet i gulvet tennes */
    [CUT[7], (S, u, a, t) => { setCam(S, 7, t); S.post.vig = 0.35; S.post.sh = X.rk(S, 0.2 * sm5((t - Q.COIL - 1) / 1) * (1 - sm5((t - Q.SETTLE + 0.6) / 0.6)), 1.2); }],
    /* 9 Kampens vinkel: skyene legger seg, regnet slippes, og han brøler mot din Pokémon */
    [CUT[8], (S, u, a, t) => { setCam(S, 8, t); S.post.vig = 0.38; S.post.sh = X.hk(S, t, Q.ROAR, 1.5, 2.2, 'b', S.sn.J[0]); X.mouth(S, S.f, Q.ROAR, t); S.post.spd *= 0.45; S.post.spc = '#d8ffc8'; }]];

  G3D.def('c3:384', {
    len: Q.LEN, hold: 1, R: Q.ROAR, at: -PRE, fig: 2, models: ['rayquaza'], edge: null, env: { rim: '#d8f0ff', glow: '#000000', fog: '#9cc4ea', glowH: 1, ink: '#07140f' },
    make(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S);
      const gl = K.model('rayquaza'); if (!gl) throw new Error('rayquaza.glb mangler i pakken');
      const f = K.figure(gl, { glow: [[/BodyA1|BodyB1/, YEL]] }); f.root.scale.setScalar(SC); S.scene.add(f.root); S.figs.push(f); S.f = f; S.sn = mkSnake(T, f); f.set('uKf', nrm([-0.25, 0.82, 0.5]));   /* figurens eget nøkkellys: ovenfra og litt forfra, så ryggen tar lyset og buken skyggen (sola står bak ham og gir randen) */
      return S; },
    act(S, t, o) { const U = K.U(), f = S.f, T = S.T; K.far(9000); const w = filmW(t), si = shotOf(t); if (si === 0) { w.fog = [80, 520, 0.9, 0.12]; w.lift = 1; } w.star = si === 5 || si === 6 ? 0.12 + 0.55 * sm5((t - Q.UP - 0.6) / 1.5) * (1 - sm5((t - Q.STOP + 0.4) / 0.5)) : 0.12; world(S, t, w);
      /* regnet: faller til Air Lock når dråpen, henger, og slippes når skyene har lagt seg */
      const R = S.rain.u; R.uRn.value.set(34, Q.B[0] - 0.4, 22, Q.SETTLE); R.uRa.value = 0.55 * (1 - 0.35 * sm5((t - Q.HERO) / 6)) * (1 + 1.2 * hit(t, Q.WIDE, 0.7)); R.uWindR.value.set(8, 0, 3); S.rain.visible = t < Q.SETTLE + 2;
      { const D = S.drops.u, st = PATH.at(M.stopp); D.uT0d.value = Q.B[0] - 0.4; D.uGo.value = Q.SETTLE; D.uBl.value.set(st[0], st[1], st[2] + 0.8, Q.STOP - 0.05); S.drops.visible = t > Q.B[0] && t < Q.SETTLE + 1.6; }
      /* søylen: toppen står til lynet tar den */
      S.capTop.visible = t < Q.H[3]; S.deb.at(t, Q.H[3], { g: 9.81 * 1.3 * 1.3 / 2.5, floor: 0.05 });
      /* ham */
      const on = t >= Q.SMELL - 0.5; f.root.visible = on; setTrail(S, t); if (!on) { S.sn.rg.reset(); return; }
      const cam = add(camPos(t), t > Q.DIVE ? [-1.9, 0.4, 0] : [0, 0, 0]), lk = sm5((t - Q.TURN) / 1.4) * (1 - sm5((t - Q.UP + 0.2) / 0.4)) + sm5((t - Q.STOP + 0.5) / 0.4) * (1 - sm5((t - Q.STOP - 1.6) / 0.8));
      const sa = t - Q.STOP, stp = sa < 0 ? 0 : Math.exp(-4.5 * sa) * sin(9 * sa), fwd = PATH.dir(SH(t), 0.4), rec = sm5((t - Q.UP + 0.62) / 0.4) * (1 - sm5((t - Q.UP + 0.12) / 0.2));
      const rpre = sm5((t - Q.ROAR + 0.75) / 0.6) * (1 - sm5((t - Q.ROAR + 0.03) / 0.12)), rr = t >= Q.ROAR ? eo(c01((t - Q.ROAR) / 0.16)) * (1 - 0.35 * sm5((t - Q.ROAR - 1.6) / 1.2)) : 0;
      const bend = (s, tt) => { const nk = Math.exp(-s / 3.2), fw = fwd; let q = mul(fw, (0.9 * stp - 1.5 * rec - 1.6 * rpre + 1.3 * rr) * nk); q[1] += (0.5 * rpre - 0.2 * rr + 0.4 * rec) * nk;
        if (t > Q.SETTLE) { const sk = sm5((t - Q.SETTLE) / 1.5) * sin(PI * c01(s / 7.5)) * Math.exp(-s / 9), sx = cross(fw, [0, 1, 0]), a = (0.75 + 0.5 * rr) * sin(s * 0.75 + 0.6) + 0.07 * rr * sin(TAU * 2.4 * tt + s); q = add(q, mul(sx, a * sk)); }
        return q; };
      const l0 = sm5((t - Q.HERO - 0.4) / 1.6) * (1 - sm5((t - Q.TURN) / 1));
      S.sn.pose(center(t, { bend }), { look: lk > 0.01 ? cam : t >= Q.SETTLE ? [-9, 5.2 + 3.6 * rr - 1.2 * rpre, 6] : l0 > 0.01 ? [2, -4, 16] : null, lookW: t >= Q.SETTLE ? 0.85 * sm5((t - Q.SETTLE) / 1.2) : lk > 0.01 ? 0.9 * lk : 0.45 * l0 });
      S.rw = t >= Q.ROAR ? (1 - 0.9 * seg(t, Q.NAME - 0.4, Q.NAME)) * eo(c01((t - Q.ROAR + 0.05) / 0.12)) : 0;
      { const rg = S.sn.rg, v = abs(speed(t)), fast = sm5((v - 10) / 45), thr = hit(t, Q.STOP, 1.6), sw = 1.25 * fast + 0.3 * (1 - fast) - 0.75 * thr - 0.25 * S.rw, up = 0.12 * (1 - fast) + 0.3 * thr + 0.55 * S.rw + 0.3 * rpre, el = -0.55 * (1 - fast) - 0.35 * S.rw + 0.04 * sin(t * 0.9);
        for (const sd of [1, -1]) { const n = sd > 0 ? 'L' : 'R'; rg.rot(n + 'Arm', new T.Vector3(0, sd, 0), sw + 0.05 * sin(t * 0.7 + sd)).rot(n + 'Arm', new T.Vector3(0, 0, sd), up); rg.rot(n + 'ForeArm', new T.Vector3(0, sd, 0), el); } }
      S.sn.rg.rot('Jaw', new T.Vector3(1, 0, 0), JAW * (0.62 * S.rw + 0.16 * hit(t, Q.STOP, 1.2) + 0.03));
      /* ringene på kroppen: gull som lyser i mørket, og blusser når han bremser, stuper og brøler */
      if (f.mats.mask) { const g = 0.75 + 0.5 * w.sunK + 0.9 * hit(t, Q.STOP, 1.5) + 0.8 * S.rw + 0.6 * sm5((abs(speed(t)) - 40) / 80); f.mats.mask.uniforms.uCrack.value = g; f.mats.mask.uniforms.uCrackC.value.setRGB(0.95, 0.8 + 0.1 * S.rw, 0.26 + 0.3 * S.rw); }
      f.eye(0, t > Q.STOP + 0.5 && t < Q.STOP + 1.7 ? 0.75 : 0, 0.3 + 0.3 * w.sunK); const ly = S.ly; f.set('uFlK', ly ? 0.35 * ly.k : 0); f.set('uFlC', '#e8ecff'); },
    shots: SHOTS });

  /* ---------- Lydene: plassholdere av pakkens egne lyder (de riktige står som søkeord i work/raids3d/rayquaza/fable.md) ---------- */
  const pks = (n, v, o) => typeof c3p === 'function' && c3p(n, v, o), hasT = () => typeof tone === 'function';
  X.snd.rqregn = () => { pks('Rain Dance', 0.2, { rate: 0.8, len: 9, fade: 4 }); return [10]; };
  X.snd.rqvind = v => { pks('Hurricane', 0.12 + 0.06 * (v || 0), { rate: 0.6, len: 5, fade: 3 }); return [12]; };
  X.snd.rqlyn = k => { pks('Thunder', 0.2 + 0.1 * (k || 0), { rate: 0.8 - 0.05 * (k || 0), len: 2.2, fade: 1.4 }); if (hasT()) tone(48, 0, 0.9, 0.05 + 0.03 * (k || 0), 'sine', 30); return [40 + 30 * (k || 0), 30, 60]; };
  X.snd.rqsmell = () => { pks('Thunder', 0.5, { rate: 0.62, len: 3, fade: 1.8 }); pks('Extreme Speed', 0.4, { rate: 0.6, len: 2, fade: 1 }); if (hasT()) { tone(44, 0, 1.6, 0.16, 'sine', 28); noise(0, 0.5, 0.1, 1800, 200); } return [160, 40, 240]; };
  X.snd.rqforbi = k => { pks('Extreme Speed', 0.26, { rate: 0.7 + 0.08 * (k || 0), len: 1.2, fade: 0.8 }); return [30, 20, 50]; };
  X.snd.rqstille = () => { pks('Calm Mind', 0.14, { rate: 0.7, len: 3, fade: 2 }); return [20]; };
  X.snd.rqfront = () => { pks('Defog', 0.2, { rate: 0.55, len: 4, fade: 2.6 }); return [14]; };
  X.snd.rqopp = () => { pks('Fly', 0.34, { rate: 0.7, len: 1.8, fade: 1.2 }); return [80, 30, 40]; };
  X.snd.rqtrinn = k => { if (hasT()) tone(520 + 130 * (k || 0), 0, 0.5, 0.035, 'sine', 900 + 200 * (k || 0)); return [8]; };
  X.snd.rqstup = () => { pks('Dragon Rush', 0.5, { rate: 0.7, len: 1.6, fade: 0.5 }); return [20, 20, 40, 20, 80]; };
  X.snd.rqstopp = () => { pks('Outrage', 0.5, { rate: 0.6, len: 1.6, fade: 1 }); if (hasT()) { tone(40, 0, 1.2, 0.2, 'sine', 26); noise(0, 0.35, 0.12, 900, 120); } return [200, 40, 120]; };
  X.snd.rqkveil = () => { pks('Dragon Tail', 0.22, { rate: 0.55, len: 1.8, fade: 1.2 }); if (hasT()) noise(0.1, 1.4, 0.04, 500, 90); return [30, 60, 30]; };
  X.snd.rqdropp = () => { pks('Rain Dance', 0.18, { rate: 1.1, len: 1.6, fade: 1.2 }); return [10, 30, 10]; };
  X.sfx.push('Rain Dance', 'Hurricane', 'Thunder', 'Extreme Speed', 'Calm Mind', 'Defog', 'Fly', 'Dragon Rush', 'Outrage', 'Dragon Tail');
  const CUES = [[0.05, 'rqregn'], [0.3, 'rqvind', 0], [1.15 + 0.4, 'rqlyn', 0], [3.5 + 0.4, 'rqlyn', 0], [Q.H[0], 'rqlyn', 1], [Q.H[1], 'rqlyn', 1], [Q.H[2], 'rqlyn', 2], [Q.H[3], 'rqlyn', 3], [Q.H[3] + 0.5, 'rqvind', 1], [Q.SMELL, 'rqsmell'],
    [Q.B[0] - 0.15, 'rqforbi', 0], [Q.B[1] - 0.15, 'rqforbi', 1], [Q.B[2] - 0.15, 'rqforbi', 2], [Q.HERO, 'rqstille'], [Q.WIDE, 'rqfront'], [Q.UP, 'rqopp']].concat(Q.STAIR.map((b, i) => [b, 'rqtrinn', i]), [[Q.DIVE, 'rqstup'], [Q.STOP, 'rqstopp'], [Q.COIL + 1.2, 'rqkveil'], [Q.SETTLE, 'rqdropp'], [Q.ROAR, 'cry']]);

  const SKIN = { bg: '#04121a', top: '#7dffb4', bot: '#0d5a3c', cap: '#a8ffd0', grad: ['#f2fff6', '#6dffa6', '#1fbf74'], lv: '#dcffe8', ink: [4, 18, 14] };
  /* Vindskriften på skiltet: tynne streker som blåser gjennom båndet */
  const deco = (x, a, w) => { for (let i = 0; i < 9; i++) { const y = 143 + (i * 37 % 38), sp = 60 + 50 * rnd(i, 3), xx = ((a * sp + rnd(i, 5) * 300) % 300) - 30, l = 14 + 22 * rnd(i, 7); if (xx > w) continue; x.fillStyle = `rgba(160,255,208,${(0.1 + 0.16 * rnd(i, 9)).toFixed(3)})`; x.fillRect(Math.round(xx), y, Math.round(min(l, w - xx)), 1); } };
  X.reg('c3:384', { spid: 384, skin: SKIN, cues: CUES, roar: () => Q.ROAR,
    look(S, t, P, q) { const w = S.wk || { storm: 0, sunK: 1 }; P.bloom = mix(0.34, 0.18, w.sunK); P.bloomT = mix(0.6, 0.93, w.sunK); P.vig = q.vig == null ? 0.4 : q.vig; P.vigc = '#02060c'; P.grain = 0;
      P.grade = { tint: C.blend('#b8b4d8', '#ffffff', w.sunK), sat: mix(0.8, 1.08, w.sunK), con: mix(1.06, 1.04, w.sunK) };
      /* sola gjennom det som står (søylene, ham): stråler fra solas plass i bildet, bare når den er i bildet og himmelen er åpen */
      const sp = K.proj(K.camPos().x + SUN[0] * 1e4, K.camPos().y + SUN[1] * 1e4, K.camPos().z + SUN[2] * 1e4); const hk = t >= Q.SMELL && t < Q.HERO ? 1 - sm5((t - Q.B[2]) / 1.2) : 0, hp = K.proj(0, 52, 0);
      if (hk > 0.02 && hp.z < 1) P.rays = { x: hp.x, y: hp.y, a: 0.55 * hk * min(1, (t - Q.SMELL) / 0.3), len: 0.7 };
      else if (sp.z < 1 && w.sunK > 0.2 && sp.x > -80 && sp.x < 592 && sp.y > -120 && sp.y < 400) P.rays = { x: sp.x, y: sp.y, a: 0.4 * w.sunK * (S.rayK == null ? 1 : S.rayK), len: 0.5 }; },
    over: (x, t, o) => X.plate(x, t - Q.NAME, Object.assign({}, o, { name: 'Rayquaza', skin: SKIN, deco })),
    fx(S, t, P, q) { const g = C.g, ly = S.ly, w = S.wk || {};
      if ((w.red || 0) + (w.blue || 0) > 0.02 && t < PRE) { const a = K.proj(-150, -14, -260), b = K.proj(150, -14, -300), k = 0.35 + 0.65 * w.storm; if (a.z < 1) { C.blob(a.x, a.y, 240, '#ff3410', 0.36 * k * (w.red || 0), 1); C.blob(a.x, a.y + 10, 90, '#ffb060', 0.2 * k * (w.red || 0), 1); } if (b.z < 1) { C.blob(b.x, b.y, 240, '#2460ff', 0.4 * k * (w.blue || 0), 1); C.blob(b.x, b.y + 10, 90, '#9fd0ff', 0.2 * k * (w.blue || 0), 1); } }
      /* fyrfatene: små flammer som blafrer i vinden, og blåses ut i smellet */
      if (t < Q.SMELL + 0.2) for (let i = 0; i < 4; i++) { const b = S.braz[i], q = K.proj(b[0], b[1] + 0.12, b[2]); if (q.z >= 1) continue; const d = max(2, len(sub([K.camPos().x, K.camPos().y, K.camPos().z], b))), px = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2)), fl = 0.7 + 0.3 * sin(t * 13 + i * 2) * sin(t * 7.3 + i), ou = 1 - seg(t, Q.SMELL, Q.SMELL + 0.2);
        C.blob(q.x - 0.3 * px * fl, q.y - 0.12 * px, max(1.5, 0.3 * px), '#ffd27a', 0.9 * fl * ou, 1); C.blob(q.x, q.y, max(4, 1.5 * px), '#ff8a2a', 0.34 * fl * ou, 1); }
      /* lynet: første bilde med greiner, så bare kanalen */
      if (ly) { const a = K.proj(ly.L.a[0], ly.L.a[1], ly.L.a[2]), b = K.proj(ly.L.b[0], ly.L.b[1], ly.L.b[2]); if (a.z < 1 && b.z < 1) C.bolt(a.x, a.y, b.x, b.y, { seed: ly.L.sd, col: ly.L.c, core: '#ffffff', a: ly.a < 0.034 ? 1 : ly.a < 0.1 ? 0.55 : 0.25, w: ly.L.near ? 3 : 1.6, br: ly.a < 0.034 ? 3 : 0, jag: 0.2 }); }
      /* lyset rundt hodet i fart, og glimtene på trappa */
      const h = S.sn.J[0], hp = K.proj(h[0], h[1], h[2]), v = abs(speed(t)); if (hp.z < 1 && S.f.root.visible) { const d = max(3, len(sub([K.camPos().x, K.camPos().y, K.camPos().z], h))), px = 384 / (2 * d * Math.tan((S.fov || 40) * RAD / 2));
        const k = sm5((v - 30) / 90); if (k > 0.01) { C.blob(hp.x, hp.y, max(5, px * 2.4) * (1 + k), '#2cff80', 0.5 * k, 1); C.blob(hp.x, hp.y, max(2.5, px * 0.9), '#eaffd8', 0.75 * k, 1); }
        for (let i = 0; i < 4; i++) { const a = t - Q.STAIR[i]; if (a >= 0 && a < 0.5) { C.blob(hp.x, hp.y, 10 + 16 * i + 60 * a, '#7dffb4', 0.5 * (1 - a / 0.5), 1); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(190,255,220,${(0.6 * (1 - a / 0.5)).toFixed(3)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(hp.x, hp.y, 4 + 90 * a * (1 + 0.3 * i), 0, TAU); g.stroke(); g.restore(); } }
        if (t > Q.STAIR[3] && t < Q.DIVE + 0.3) C.blob(hp.x, hp.y, 4 + 3 * sin(t * 9), '#eaffd8', 0.9, 1);
        if (t > Q.DIVE && t < Q.STOP + 0.25) { const u = c01((t - Q.DIVE) / (Q.STOP - Q.DIVE)), o = 1 - seg(t, Q.STOP - 0.1, Q.STOP + 0.25), r = 8 + 110 * u * u * u; C.blob(hp.x, hp.y, r * 2.2, '#22e87a', 0.5 * o, 1); C.blob(hp.x, hp.y, r, '#bfffd8', 0.75 * o, 1); C.blob(hp.x, hp.y, r * 0.4, '#ffffff', 0.9 * o, 1);
          g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(200,255,225,${(0.5 * o).toFixed(3)})`; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4, L = r * 2.6; g.beginPath(); g.moveTo(hp.x - cos(a) * L, hp.y - sin(a) * L); g.lineTo(hp.x + cos(a) * L, hp.y + sin(a) * L); g.stroke(); } g.restore(); } } } });

  /* ---------- Arenaen i kampen ('c3:384a'): toppen av Sky Pillar slik filmen sluttet. Stille luft, skyhavet under, sola bak ham, og tegnet i gulvet som lyser i pulsen hans.
     Han er Gen 5-bildet lyst av stedet (motlys fra sola, fyll nedenfra fra skyene), svevende foran den knekte søylen. Stedet lever: skyhavet driver, tegnet puster, og
     når stedet slår til (Jet Stream), feier et vindkast over toppen og skyhavet reiser seg. I raseriet (Delta Stream) løftes toppen til stratosfæren: himmelen mørkner,
     stjernene kommer fram, ozonlaget skimrer grønt langs horisonten, og skyhavet ligger langt under. Uten 3D: en enkel himmel i 2D. ---------- */
  const AHOME = [HOME[0] - 0.9, 0, HOME[2] + 2.8];
  if (typeof ARENA !== 'undefined') ARENA.def(384, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 230); gr.addColorStop(0, '#0d2f8a'); gr.addColorStop(0.7, '#2b78e6'); gr.addColorStop(1, '#bfe4fa'); g.fillStyle = gr; g.fillRect(0, 0, 512, 232);
      const gc = g.createLinearGradient(0, 228, 0, 300); gc.addColorStop(0, '#f2f6fd'); gc.addColorStop(1, '#8fa8dc'); g.fillStyle = gc; g.fillRect(0, 228, 512, 80); C.blob(196, 96, 60, '#fff6e0', 0.9, 1);
      const gf = g.createLinearGradient(0, 290, 0, 384); gf.addColorStop(0, '#b8a684'); gf.addColorStop(1, '#8a7a60'); g.fillStyle = gf; g.beginPath(); g.ellipse(256, 420, 420, 140, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(214,170,74,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(256, 372, 230, 46, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(256, 372, 112, 22, 0, 0, TAU); g.stroke();
      for (const q of [[70, 300, 22, 150], [452, 296, 20, 140], [404, 262, 26, 62]]) { const gp = g.createLinearGradient(q[0] - q[2] / 2, 0, q[0] + q[2] / 2, 0); gp.addColorStop(0, '#8a7c64'); gp.addColorStop(1, '#c9b890'); g.fillStyle = gp; g.fillRect(q[0] - q[2] / 2, q[1] - q[3], q[2], q[3]); if (q[3] > 100) g.fillRect(q[0] - q[2] / 2 - 5, q[1] - q[3] - 7, q[2] + 10, 8); } },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Hurricane']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(384, { home: AHOME, foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#d8f0ff', glow: '#000000', fog: '#9cc4ea', glowH: 1, ink: '#07140f' },
    cam: () => ({ fv: CB[6], cp: CB.slice(0, 3), kq: 0.02, tg: CB.slice(3, 6) }),
    place(K, T) { const S = { scene: new T.Scene(), figs: [], T }; place(T, S); S.capTop.visible = false; S.deb.visible = false; S.trail.visible = false; S.drops.visible = false; return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT, rT } = st, fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.2) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, pu = 0.5 + 0.5 * sin(TAU * t / 6.2), rg = sm5(p2);
      K.far(9000); world(S, t, { storm: 0, eye: 1e4, cf: 1e4, sunK: 1, red: 0, blue: 0, wet: 0.2, calm: 1, tw: 0, fogK: 0, star: 0.1 + 0.85 * rg, strat: rg, y1: mix(-18, -64, rg) + 2.5 * zap, gly: 0.1 + 0.1 * pu + 0.7 * fk + 1.1 * zap + 0.25 * rg });
      S.c1.u.uL.value.y = 7.5 + 5 * zap; S.rain.visible = false; S.sky.position.set(S.cp[0], S.cp[1], S.cp[2]);
      const U = K.U(); if (rg > 0) { U.uFogC.value.setRGB(mix(0.8, 0.3, rg), mix(0.89, 0.46, rg), mix(0.97, 0.78, rg)); U.uKeyC.value.setRGB(1.14 + 0.1 * rg, 1.1 + 0.08 * rg, 0.98 + 0.14 * rg); }
      S.zap = zap; S.fk = fk; S.chg = chg; S.rg = rg; S.pu = pu; S.fa = fa; },
    scene(As, S3, sn, q) { const P = q.P, g = C.g, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, rg = S3.rg || 0, pu = S3.pu || 0, fa = S3.fa == null ? -1 : S3.fa;
      /* vindkastet når stedet slår til: tynne streker som feier fra ham mot din Pokémon (bak figurene) */
      if (fa >= 0.3 && fa < 1.5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const k = (fa - 0.3) * (1.6 + rnd(i, 3)) - rnd(i, 5) * 0.5; if (k < 0 || k > 1) continue; const y = 120 + 230 * rnd(i, 7), x = 560 - 660 * k, l = 50 + 90 * rnd(i, 9);
          g.strokeStyle = `rgba(210,255,232,${(0.5 * sin(k * PI)).toFixed(3)})`; g.lineWidth = 1 + rnd(i, 11); g.beginPath(); g.moveTo(x, y + k * 26); g.lineTo(x + l, y + k * 26 - 7); g.stroke(); } g.restore(); }
      /* Lyset på figurene: sola bak (en varm rand ovenfra og bakfra), himmelen i skyggene og hvitt fyll nedenfra fra skyene; gullet fra tegnet når det blusser */
      C.lightSet({ amb: C.blend('#e6f0fb', '#aebfe8', rg), sat: 1.04, lift: C.blend('#0c1c34', '#04081a', rg), lights: [{ col: '#fff4dc', a: 0.16, h: 0.5 }, { col: '#ffe08a', a: 0.1 * pu + 0.4 * fk + 0.4 * zap, h: 0.3 }], rim: [{ col: '#fff4d8', dx: -0.45, dy: -1, a: 0.6 + 0.2 * rg }, { col: '#bfe0ff', dx: 0.6, dy: 0.6, a: 0.22 }],
        me: { amb: C.blend('#e6f0fb', '#aebfe8', rg), sat: 1.02, lights: [{ col: '#fff4dc', a: 0.18, h: 0.6, top: 1 }, { col: '#d8ffe8', a: 0.45 * zap + 0.2 * chg, h: 0.5 }], rim: [{ col: '#fff4d8', dx: -0.4, dy: -1, a: 0.55 }] } });
      C.contact(As.foe[0] + 4, As.foe[1] + 30, 46 * As.fk, { a: 0.3, col: '#1a2030', sy: 0.16 }); C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#1a2030', sy: 0.2 });
      P.bloom = 0.18 + 0.2 * zap + 0.1 * fk; P.bloomT = 0.93; P.vig = 0.32 + 0.14 * rg; P.vigc = '#02060c'; P.grain = 0; P.grade = { tint: '#ffffff', sat: 1.06, con: 1.04 }; if (zap > 0.5) P.sh = (P.sh || 0) + 1.3 * zap; } });
})();
