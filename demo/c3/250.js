'use strict';
/* Fokusdex – Ho-Oh (250): cutscenen i 3D før raidet ('c3:250') og arenaen i kampen ('c3:250a': stedet fra et fast kamera, Ho-Oh som Gen 5-bilde lyst av stedet).
   Hentes først når et raid med Ho-Oh viser seg (G3C.load i raid3c.js). Motoren og stilen: raid3d.js. Verktøykassa og flyriggen (X.fly): raid3c.js.
   Bygget av Fable 1.12 (steg 4.2) fra skisse A i sparringen, «Klokkene ved daggry» (work/raids3d/ho-oh/): rekkefølgen og tidene i låta er skissens, og resten er
   bygget etter researchen (work/raids3d/research/hellig_lys.md, REGLER.md). Dance of Ecruteak fra 0:44,0 helt ut; filmens t = låtas tid − 44,0:
     0,0 Ecruteak før soloppgang, rett etter regnet · 3,6 klokkene under takskjegget ringer av seg selv på dansens slag · 6,73 etasjene tennes nedenfra, én per slag ·
     12,0 bak tårnet mot øst: himmelen lysner, solkanten på klangen 14,7, strålene i svellet 15,2 · 17,5 («Ho-Oh Appears») første bilde: han kommer ut av sola,
     hele silhuetten i en lang linse · 21,25 motsatt vinkel med sola i ryggen: han tegner regnbuen selv · 24,8 over toppen av buen, rett over tårnet, sett fra sola:
     skyggen hans på tåka over byen med en glorie rundt · 27,59 ned over takene i en krenget sving: trærne blir gylne der skyggen har gått · 29,84 lavt på plassen ·
     31,44 bremsen (låtas sterkeste slag): ett stort vingeslag og bølgen av blader · 35,1 ansiktet · 36,0 pusten · 36,9 brølet (påfuglvisningen) · 38,3 navnet.
   1 enhet = 1 m (vingespennet rundt 14,5 m: SC). −Z er vest (dit kampens kamera ser), +Z øst (der sola står opp), +X nord.
   Regnbuen er ekte (hellig_lys.md 1–3, 13–15, 36): den regnes per bildepunkt fra vinkelen mot motsolpunktet (AS), står alltid 42° fra det, har ingen parallakse og
   legges til som lys. Han tegner den ved å fly langs 42°-kjeglen rundt motsolpunktet sett fra plassen (RING), så buen kommer fram rett bak ham; tårnet står under
   toppen av buen. Sola står derfor bak kampens kamera, og den er 14,5° oppe når buen tegnes (toppen av buen 27,5° over horisonten, inne i kampens bilde).
   Bryterne (G3D.alt[250], ord med mellomrom): 'gkontur' = den mørke konturen hel i første bilde (uten: solas glød spiser den, REGLER del 4 «Ho-Oh, ut av sola»). */
(() => {
  const K = G3D.K, C = CINE.kit, X = G3C, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, hit, rnd } = K, kf = C.kf;
  const VSD = K.GLSL.VS, CO = K.GLSL.COMMON, RAD = PI / 180, hyp = Math.hypot;
  const altv = () => String((G3D.alt && G3D.alt[250]) || ''), ord = w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(altv()), GM = w => ord('gammel') || ord('g' + w);
  const sm5 = x => { x = c01(x); return x * x * x * (x * (6 * x - 15) + 10); };
  const Q = { open: 0, bell: 3.6, floor: 6.73, quiet: 12.0, klang: 14.7, swell: 15.2, see: 17.5, draw: 21.25, top: 24.8, low: 27.59, plaza: 29.84, brake: 31.44, face: 35.1, breath: 36.0, roar: 36.9, name: 38.3 };
  const LEN = Q.name + 3.4, BEAT = 0.743, SC = 0.8, GR = 9.81;
  const wrap = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
  const hx = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const mixc = (a, b, k) => { const p = hx(a), q = hx(b); k = c01(k); return '#' + [0, 1, 2].map(i => Math.round(255 * mix(p[i], q[i], k))).map(v => (v < 16 ? '0' : '') + v.toString(16)).join(''); };
  const rgba = (h, a) => { const c = hx(h); return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${c01(a).toFixed(3)})`; };

  /* ---------- Sola, motsolpunktet og kjeglen han tegner buen langs ----------
     Retninger: az 0 = mot −Z, pluss mot +X (som G3D.view). Sola står opp i SUNAZ (øst, litt nord), og motsolpunktet AZA ligger rett over tårnet sett fra plassen. */
  const AZA = -13 * RAD, SUNAZ = AZA + PI, HS = 14.5 * RAD, CONE = 42 * RAD;
  const dirOf = (az, el) => [sin(az) * cos(el), sin(el), -cos(az) * cos(el)];
  const AS = dirOf(AZA, -HS);                                                         /* motsolretningen når buen tegnes og i kampen */
  const CB = [-4.5, 4.4, 19], CD = [-4.5, 2.2, 19], DR = 142;                         /* kampens kamera, kameraet han tegner for, og avstanden til disen han legger igjen */
  const UU = (() => { const l = hyp(AS[2], AS[0]); return [-AS[2] / l, 0, AS[0] / l]; })();   /* høyre, sett langs AS */
  const WW = [UU[1] * AS[2] - UU[2] * AS[1], UU[2] * AS[0] - UU[0] * AS[2], UU[0] * AS[1] - UU[1] * AS[0]];   /* opp, vinkelrett på AS */
  const RC = [0, 1, 2].map(j => CD[j] + DR * cos(CONE) * AS[j]), RR = DR * sin(CONE);
  const ring = ph => [0, 1, 2].map(j => RC[j] + RR * (cos(ph) * UU[j] + sin(ph) * WW[j]));   /* et punkt på kjeglen: ph 0 = høyre fot, 90° = toppen, 180° = venstre fot */
  const TW = (() => { const p = ring(PI / 2); return [Math.round(p[0]), 0, Math.round(p[2])]; })();   /* tårnet står rett under toppen av buen */
  const H = [2.6, 11.3, -12.2], HYAW = -0.42;                                             /* der han står i lufta til slutt (kampens plass), vendt mot din Pokémon */
  const sunEl = t => t >= Q.draw ? HS : kf(t, [[0, -4.4 * RAD], [Q.quiet, -2.2 * RAD], [Q.klang, 0.3 * RAD, io], [Q.see, 1.2 * RAD, io], [Q.draw, 1.38 * RAD]]);
  const sunDir = t => dirOf(SUNAZ, sunEl(t));
  /* Runde 2 (Fable 11.12; Jazz om lyset: «La være, eller juster litt»): soloppgangen 14,7–17,5 s lå på 61 % lys med 27 % av bildet hvitt, så han kom ut av en hvit flate.
     Dagen holdes igjen til «Ho-Oh Appears» (det mørkeste rett før tenningen, video_monsterverse.md 1), og de flate kilene rundt sola er borte. 'gsol' gir den gamle. */
  const dawnK = t => t >= Q.draw ? 1 : GM('sol') || t >= Q.see ? kf(t, [[0, 0], [Q.quiet - 1, 0.05], [Q.klang, 0.3, io], [Q.see, 0.6, io], [Q.draw, 0.68]]) : kf(t, [[0, 0], [Q.quiet - 1, 0.05], [Q.klang, 0.2, io], [Q.see, 0.34, io]]);   /* 0 natt, 1 dag */

  /* ---------- Tårnet (målene brukes av kameraene også) ---------- */
  const NT = 9, TB = 3, TH = 5.0, BODY = 3.3, tierW = i => 16.5 - 1.05 * i, tierY = i => TB + i * TH, roofHW = i => tierW(i) / 2 + 3.0, TOPY = tierY(NT - 1) + BODY + 1.5;
  const floorT = i => Q.floor + i * BEAT;                                             /* etasjene tennes nedenfra, én på hvert slag */
  /* Klokkene: små skjelv på dansens slag fra Q.bell (de ringer av seg selv), klangen, og når han flyr over tårnet. Ingen klokker på slutten (Jazz 23.11). */
  const ringK = (t, j) => { let a = 0; const b0 = Q.bell + j * 0.11;
    if (t > b0 && t < Q.quiet + 0.6) { const ph = ((t - b0) % BEAT) / BEAT; a = max(a, (0.3 + 0.7 * c01((t - b0) / 4)) * Math.exp(-ph * 3.2) * (1 - seg(t, Q.quiet - 0.4, Q.quiet + 0.6))); }
    for (const [q, s] of [[Q.klang, 0.9], [NB() ? 25.2 : Q.top + 0.15, 1]]) if (t > q) a = max(a, s * Math.exp(-(t - q) * 1.2));
    return a; };

  /* ---------- Banen ----------
     Første bilde (til Q.draw): langt borte foran sola, sett fra toppen av tårnet i en lang linse (hellig_lys.md 21: «ut av sola» bæres av lyset, ikke av at han vokser).
     Fra Q.draw: en naturlig kubisk spline gjennom knutene (farten og akselerasjonen henger sammen, så krengingen kan regnes fra løftet). Han kommer inn lavt ved
     venstre fot, følger kjeglen over toppen (rett over tårnet) og ned på høyre side, svinger krenget rundt lavt over trærne og kommer mot oss til plassen H. */
  const C5 = [TW[0] + 1.5, TOPY + 6, TW[2] + 4];                                      /* kameraet i første bilde: toppen av tårnet */
  /* Han henger i toppen av en stigning foran sola: kroppen nesten loddrett, buken mot oss og vingene helt ut og stille, så hele silhuetten står i solskiva (en fugl som
     flyr rett mot kameraet, er to streker). Farten dør i toppen (tyngden bremser ham), han tipper fram over nesen mot oss og glir ned mot byen med to tunge vingeslag.
     FARO gir stillingen (stigningen i radianer); plassen er apex + farten lagt sammen. */
  const TC = [-sin(SUNAZ), 0, cos(SUNAZ) * -1], APT = Q.see + 0.9;                    /* retningen fra sola mot kameraet, og når han henger øverst */
  const farPitch = t => mix(80, 6, sm5((t - (APT + 0.5)) / 1.85)) * RAD;
  const FAR = (() => { const d0 = dirOf(SUNAZ, sunEl(Q.see) + 0.03 * RAD), dt = 0.02, t0 = Q.see - 1.2, L = [];
    const vel = t => { const vz = 21 * sm5((t - APT - 0.8) / 2.0), vy = t < APT ? 3.4 * (APT - t) : -4.2 * sm5((t - APT - 0.5) / 1.6); return [TC[0] * vz, vy, TC[2] * vz]; };
    let p = [C5[0] + d0[0] * 1000, C5[1] + d0[1] * 1000, C5[2] + d0[2] * 1000]; { let q = p.slice(); for (let t = APT; t > t0; t -= dt) { const v = vel(t - dt / 2); q = [q[0] - v[0] * dt, q[1] - v[1] * dt, q[2] - v[2] * dt]; } p = q; }
    for (let i = 0; i < 400; i++) { L.push(p); const v = vel(t0 + (i + 0.5) * dt); p = [p[0] + v[0] * dt, p[1] + v[1] * dt, p[2] + v[2] * dt]; }
    return { L, t0, dt }; })();
  const farP = t => { const x = max(0, min(FAR.L.length - 1.001, (t - FAR.t0) / FAR.dt)), i = floor(x), f = x - i, a = FAR.L[i], b = FAR.L[i + 1]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]; };
  const PH0 = 158 * RAD, PH1 = 40 * RAD, TR1 = 27.3, phAt = t => mix(PH0, PH1, (t - Q.draw) / (TR1 - Q.draw));   /* på kjeglen: toppen (90°) ved 24,75 */
  const KN = [];
  for (let i = 0; i <= 8; i++) { const t = mix(Q.draw, TR1, i / 8), p = ring(phAt(t)); KN.push([t, p[0], p[1], p[2]]); }
  KN.push([28.0, 62, 21, -104], [28.8, 72, 12.5, -84], [29.6, 62, 10.5, -62], [30.4, 42.4, 10.6, -45.5], [31.2, 22.8, 11.0, -29.1], [32.7, H[0], H[1], H[2]]);
  const cspl = (TS, ys) => { const n = TS.length, h = [], A = [0], B = [1], Cc = [0], D = [0];
    for (let i = 0; i < n - 1; i++) h.push(TS[i + 1] - TS[i]);
    for (let i = 1; i < n - 1; i++) { A[i] = h[i - 1]; B[i] = 2 * (h[i - 1] + h[i]); Cc[i] = h[i]; D[i] = 6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]); }
    A[n - 1] = h[n - 2]; B[n - 1] = 2 * h[n - 2]; Cc[n - 1] = 0; D[n - 1] = 6 * (0 - (ys[n - 1] - ys[n - 2]) / h[n - 2]);   /* enden: farten null (han står i lufta) */
    for (let i = 1; i < n; i++) { const m = A[i] / B[i - 1]; B[i] -= m * Cc[i - 1]; D[i] -= m * D[i - 1]; }
    const M = new Array(n); M[n - 1] = D[n - 1] / B[n - 1]; for (let i = n - 2; i >= 0; i--) M[i] = (D[i] - Cc[i] * M[i + 1]) / B[i]; return M; };
  const TS = KN.map(k => k[0]), NK = TS.length, TE = TS[NK - 1], YS = [1, 2, 3].map(j => KN.map(k => k[j])), MS = YS.map(y => cspl(TS, y));
  const splP = s => { if (s >= TE) return H.slice(); const s0 = max(s, TS[0]); let i = 0; while (i < NK - 2 && s0 > TS[i + 1]) i++; const h = TS[i + 1] - TS[i], b = (s0 - TS[i]) / h, a = 1 - b, p = [];
    for (let j = 0; j < 3; j++) { const y0 = YS[j][i], y1 = YS[j][i + 1], m0 = MS[j][i], m1 = MS[j][i + 1]; p[j] = a * y0 + b * y1 + ((a * a * a - a) * m0 + (b * b * b - b) * m1) * h * h / 6;
      if (s < TS[0]) p[j] += ((y1 - y0) / h - h * m0 / 3 - h * m1 / 6) * (s - TS[0]); }   /* før første knute: rett fram med startfarten */
    return p; };
  const path = t => t < Q.draw ? farP(t) : NB() ? pathN(t) : splP(t);
  /* Glattet fart og akselerasjon (sentrerte differanser over ±0,22 s), så kroppens retning ikke knekker i knutene. Hver del for seg: klippet på Q.draw er et sprang. */
  const SH = 0.22, sva = (t, far) => { const f = far ? farP : splP, a = f(t - SH), b = f(t), c = f(t + SH), v = [], ac = []; for (let j = 0; j < 3; j++) { v.push((c[j] - a[j]) / (2 * SH)); ac.push((c[j] - 2 * b[j] + a[j]) / (SH * SH)); } return { v, a: ac }; };
  const smax = (x, m) => 0.5 * (x + m + Math.sqrt((x - m) * (x - m) + 4));
  const UF = t => sm5(seg(t, Q.brake - 0.95, Q.brake + 0.4));                         /* 0 i flukt, 1 når han står oppreist i lufta */
  /* ---------- Runde 2 (Fable 11.12): banens tyngde ('gbane' gir den gamle banen og de gamle slagene) ----------
     Gjennomgangen 10.12 («Flukten»): farten sto på 32 m/s gjennom 53 m stigning, svingen ga 3–4 g på 1,6 vingespenn, og bremsen ble hardere og hardere til han sto.
     Geometrien står (buen over tårnet, svingen, plassen), men han flyr den med en fart som koster: fort inn lavt (41 m/s), tyngden tar farten i stigningen (20 m/s ved
     toppen), sakte over tårnet (18), fart igjen ned høyre side (31), svingen i 23–25 m/s (rundt 2 g), inn mot plassen i 27, og bremsen tar mest i det store slaget
     (25 → 9 m/s på 0,8 s) mens han stiger 2,4 m og setter seg. Banen er for lang til å flys så sakte på låtas tider, så klippene hopper fram langs den (42 m i klippet
     27,59 og 31 m i 29,84): hvert klipp har sin egen fartsprofil (PCS), og sg = SIG(t) er stedet på banen (den gamle banens tid), som manøveren, svingen og buen følger. */
  const NB = () => !STIV() && !GM('bane');
  const ARC = (() => { const dt = 0.004, n = Math.ceil((TE - Q.draw) / dt), S = new Float64Array(n + 1); let p = splP(Q.draw);
    for (let i = 1; i <= n; i++) { const q = splP(min(TE, Q.draw + i * dt)); S[i] = S[i - 1] + hyp(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return { S, dt, n, L: S[n] }; })();
  const sigS = s => { const S = ARC.S; if (s <= 0) return Q.draw; if (s >= ARC.L) return TE; let a = 0, b = ARC.n; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } return min(TE, Q.draw + (a + (s - S[a]) / max(1e-9, S[b] - S[a])) * ARC.dt); };
  const sAt = sg => { const x = c01((sg - Q.draw) / (ARC.n * ARC.dt)) * ARC.n, i = min(ARC.n - 1, floor(x)); return mix(ARC.S[i], ARC.S[i + 1], x - i); };
  /* Ett klipp: fra ta til tb, fra buelengden s0, med farten vf (m/s, nøkler); sEnd: farten skaleres så han ender der. Farten står utenfor nøklene, så differansene rundt klippet er glatte. */
  const mkPiece = (ta, tb, s0, keys, sEnd) => { const vf = X.fly.trk(keys), dt = 1 / 120, t0 = ta - 0.7, n = Math.ceil((tb + 0.7 - t0) / dt), A = new Float64Array(n + 1);
    for (let i = 1; i <= n; i++) A[i] = A[i - 1] + 0.5 * (vf(t0 + (i - 1) * dt) + vf(t0 + i * dt)) * dt;
    const at = t => { const x = max(0, min(n - 1e-6, (t - t0) / dt)), i = floor(x); return mix(A[i], A[i + 1], x - i); }, a0 = at(ta), k = sEnd == null ? 1 : (sEnd - s0) / (at(tb) - a0);
    return { ta, tb, s: t => s0 + (at(t) - a0) * k }; };
  const PCS = [mkPiece(Q.draw, Q.top, 0, [[21.25, 41], [22.25, 36], [23.25, 29], [24.25, 22], [24.8, 20]])];
  PCS.push(mkPiece(Q.top, Q.low, PCS[0].s(Q.top), [[24.8, 20], [25.3, 18], [26.0, 20], [27.0, 27], [27.59, 31]]));
  PCS.push(mkPiece(Q.low, Q.plaza, 212, [[27.59, 30], [28.3, 25], [29.0, 23], [29.84, 25]]));
  PCS.push(mkPiece(Q.plaza, TE, 301.5, [[29.84, 27], [30.5, 27], [31.05, 25], [31.45, 16.5], [31.85, 9], [32.3, 3.2], [32.7, 0]], ARC.L));
  const pcOf = t => t < Q.top ? 0 : t < Q.low ? 1 : t < Q.plaza ? 2 : 3;
  const SIG = (t, k) => t < Q.draw ? t : sigS(PCS[k == null ? pcOf(t) : k].s(t));
  /* Bremsen har en bue: han kommer inn 2,4 m lavere og stiger gjennom det store slaget (haukens landing: farten byttes i høyde), med et lite overskudd før han setter seg. */
  const DIP = t => -2.4 * (1 - sm5(seg(t, 31.0, 32.05))) + 0.45 * Math.pow(sin(PI * seg(t, 31.7, 32.9)), 2);
  const pathN = (t, k) => { const kk = k == null ? pcOf(t) : k, p = splP(SIG(t, kk)); if (kk === 3) p[1] += DIP(t); return p; };
  const svaN = (t, k) => { const a = pathN(t - SH, k), b = pathN(t, k), c = pathN(t + SH, k), v = [], ac = []; for (let j = 0; j < 3; j++) { v.push((c[j] - a[j]) / (2 * SH)); ac.push((c[j] - 2 * b[j] + a[j]) / (SH * SH)); } return { v, a: ac }; };
  const svaX = (t, far, tp) => !far && NB() ? svaN(t, pcOf(tp == null ? t : tp)) : sva(t, far);
  const pathK = (t, k) => t >= Q.draw && NB() ? pathN(t, k) : path(t);
  const SGT = t => NB() ? SIG(t) : t;                                                 /* stedet på banen (den gamle banens tid) */
  /* Når han er på stedet sg (filmens tid); det klippene hopper over, får klippets tid. */
  let TOUT = 0;
  const TSG = sg => { const s = sAt(sg); for (const P of PCS) { const s0 = P.s(P.ta), s1 = P.s(P.tb); if (s <= s0) return P.ta; if (s < s1) { let a = P.ta, b = P.tb; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (P.s(m) < s) a = m; else b = m; } return (a + b) / 2; } } return TE; };
  /* Kroppen på tiden t: midtpunktet, hodets og ryggens retning, farten. I flukt fram langs farten og opp langs løftet (akselerasjonen litt fram i tid pluss tyngden),
     så han krenger inn i svingene av seg selv, og kroppen ruller 0,25 s før banen bøyer av. Oppreist: brystet opp og mot din Pokémon, med et overskudd idet han reiser seg. */
  const perf = (t, T, o) => { const V = (x, y, z) => new T.Vector3(x, y, z), far = t < Q.draw, nb = !far && !!o && NB(), kp = nb ? pcOf(t) : 0, p = nb ? pathN(t, kp) : far ? farP(t) : splP(t), g = nb ? svaN(t, kp) : sva(t, far), sp = hyp(g.v[0], g.v[1], g.v[2]), uf = o ? o.uf : UF(t), Y = V(0, 1, 0);   /* o = { th, uf, E }: den nye bevegelsen (perf2) */
    if (far) { const th = o ? o.th : farPitch(t), rl = -0.14 * sm5((t - APT - 0.6) / 2), f = V(TC[0] * cos(th), sin(th), TC[2] * cos(th)), u = V(-TC[0] * sin(th), cos(th), -TC[2] * sin(th)).applyAxisAngle(f, rl); return { P: V(p[0], p[1], p[2]), f, u, sp, uf: 0, v: g.v, a: g.a }; }
    const gb = nb ? svaN(t + 0.25 * (1 - uf), kp) : sva(t + 0.25 * (1 - uf), far), fh = V(sin(HYAW), 0, cos(HYAW)), wv = io(c01((sp - 0.5) / 2.5)), f = V(g.v[0], g.v[1], g.v[2]).multiplyScalar(wv / max(sp, 1e-3)).addScaledVector(fh, 1 - wv).normalize();
    const lf = V(gb.a[0], smax(gb.a[1] + GR, 3), gb.a[2]);
    if (o && o.lw != null && o.lw < 1) { const sd = V(0, 0, 0).crossVectors(Y, f); if (sd.length() > 1e-3) { sd.normalize(); lf.addScaledVector(sd, -(1 - o.lw) * (gb.a[0] * sd.x + gb.a[2] * sd.z)); } }   /* den nye: utrullingen før bremsen uten krenging motsatt vei (LWB) */
    lf.addScaledVector(f, -lf.dot(f)); if (lf.length() < 0.5) lf.copy(Y).addScaledVector(f, -f.y); const u = lf.normalize();
    /* Runde 2 (Fable 11.12, gjennomgangen 10.12 «Flukten»): han rullet rundt på ryggen 25,93–26,47 s. Banen bremser der 8–13 m/s² langs farten mens den krummer ned, og
       projeksjonen over lot bremsingen lekke inn i løftets loddrette del, så ryggen pekte ned. Løftet står vinkelrett på farten: det regnes nå i fartens eget plan (opp y0 og
       side sd), bremsing langs banen teller ikke, den loddrette delen er aldri under 3 m/s² (ryggen peker aldri ned), og krengingen bøyes mykt av mot 72°. 'grull' gir den gamle. */
    if (o && !GM('rull')) { const y0 = Y.clone().addScaledVector(f, -f.y);
      if (y0.length() > 0.05) { y0.normalize(); const sd = V(0, 0, 0).crossVectors(y0, f).normalize(), av = V(gb.a[0], gb.a[1], gb.a[2]), Ln = smax(av.dot(y0) + GR * Math.sqrt(max(0, 1 - f.y * f.y)), 3);
        const Lm = Ln * Math.tan(72 * RAD), x = av.dot(sd) * (o.lw != null ? o.lw : 1) / Lm, Ls = Lm * x / Math.pow(1 + x * x * x * x, 0.25);
        u.copy(y0).multiplyScalar(Ln).addScaledVector(sd, Ls).normalize(); } }
    const left = V(0, 0, 0).crossVectors(u, f), aoa = 0.03 + 5 / (sp * sp + 30); f.applyAxisAngle(left, -aoa); u.applyAxisAngle(left, -aoa);
    const E = o ? o.E : 1.02 + 0.3 * Math.pow(sin(PI * c01((t - (Q.brake - 0.25)) / 1.25)), 2) - 0.1 * sm5(seg(t, Q.roar + 0.1, Q.roar + 0.7)) * (1 - sm5(seg(t, Q.name + 1.2, Q.name + 2.4)));
    const hf = V(sin(HYAW) * cos(E), sin(E), cos(HYAW) * cos(E)), hu = V(-sin(HYAW) * sin(E), cos(E), -cos(HYAW) * sin(E));
    if (uf > 0) { const m = new T.Matrix4(), qa = new T.Quaternion().setFromRotationMatrix(m.makeBasis(V(0, 0, 0).crossVectors(u, f), u, f)), qb = new T.Quaternion().setFromRotationMatrix(m.makeBasis(V(0, 0, 0).crossVectors(hu, hf), hu, hf));
      qa.slerp(qb, uf); f.set(0, 0, 1).applyQuaternion(qa); u.set(0, 1, 0).applyQuaternion(qa); }
    return { P: V(p[0], p[1], p[2]), f, u, sp, uf, v: g.v, a: g.a }; };

  /* ---------- Flyriggens tall for Ho-Oh (målt på modellen: den ligger vannrett i hvile, i glid med vingene ut; hodet mot +Z, ryggen mot +Y) ----------
     Vingen har fem ledd (Shoulder, Arm, ForeArm, Hand, Finger) og ni fjærbunter (FeelerA–I). Halen er fire fjærbunter (TailA opp, B venstre, C ned, D høyre) på Tail.
     Nakken er lang (Neck1–4, 2,1 m), så hodet kan stå nesten helt i ro mens kroppen gynger (hold.g lav). Beina henger i hvile og strekkes bak inntil halen i flukt. */
  const WING = ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'Finger'];
  const BIRD = { fwd: [0, 0, 1], up: [0, 1, 0], mid: [0, 3.5, 0.9], wing: WING, tail: [],
    neck: [['Neck1', 0.16, 0.1], ['Neck2', 0.2, 0.15], ['Neck3', 0.22, 0.2], ['Neck4', 0.2, 0.25], ['Head', 0.22, 0.3]], keep: [],
    leg: [['Thigh', 62], ['Leg', 22], ['Foot', 30]],
    poses: {},
    fly: { foldMax: 1.45, hold: { neck: 'Neck1', head: 'Head', tip: 'Jaw2', max: 0.3, g: 0.2 },
      form: { fly: [0, 7, 3], up: [0, -6, 0], hi: 32, knee: 10, hb: 60, hbk: 20 },
      /* Fordelingen langs de fem leddene: foldingen i oppslaget (albuen og håndleddet), manøveren (M-formen) og lasten ytterst. */
      dist: { el: [0.55, 1, 1, 1, 1], sw: [0.5, 1, 1, 1, 1], tw: [0.15, 0.35, 0.6, 0.85, 1], cu: [0, 0.1, 0.35, 0.75, 1], lg: [0, 0.15, 0.45, 0.8, 1], sl: [0, 0, 0.3, 0.7, 1], sx: [0, 0.2, 0.55, 0.9, 1],
        ff: [0, -22, 16, -34, -46], fd: [0, 2, 6, -6, -14], fq: [0, 0, -5, -10, -14],
        mf: [-6, -30, 20, -40, -52], md: [0, 3, 8, 0, -8], mq: [0, 0, 0, 2, 4], mo: [0.4, 0.8, 1, 1, 1], rq: [0, 0.3, 0.55, 0.8, 1] },
      man: { t: 0.36, r: 0.2, f: 10, q: 12 } } };
  X.birds = X.birds || {}; X.birds[250] = BIRD; BIRD.path = t => ({ p: path(t) }); BIRD.perf = (t, T) => STIV() ? perf(t, T) : perf2(t, T);
  /* Slagsettene: en fugl på 14,5 m slår sakte (f ∝ 1/√størrelse) og stort bare i kraft; bremsen og svevingen har de største slagene (Jazz om Articuno: «bremser med store slag»). */
  const FSETS = X.fly.sets({ c: { el: 24, lag: 0.14, tw: 16, fold: 0.9, curl: 24, slot: 12, sw: 9 }, p: { el: 50, em: 8, lag: 0.16, tw: 24, curl: 38, slot: 20, hv: 0.5, pt: 3 },
    h: { el: 46, em: 8, hv: 0.55, fold: 0.9, pt: 5, lag: 0.15, tw: 22, curl: 30, slot: 26, sw: 22, sp: 0.25, ax: 0.62, spr: 20 } });
  /* Slagene talt fra en bunn (v): hele tall der bunnen av nedslaget skal ligge. To tunge slag i klatringen opp venstre side av buen (på låtas slag 65,62 og 67,09),
     glid over toppen og ned, ingen slag i svingen, to slag inn mot plassen, bremseslaget på 75,44 (Q.brake), og så de langsomme slagene mens han står (77,48 og 79,35). */
  const VB = X.fly.trk([[17.3, -3.4], [19.0, -2.75], [19.95, -2], [20.85, -1], [21.64, 0], [23.09, 1], [25.0, 1.6], [28.6, 2.2], [29.86, 3], [30.66, 4], [Q.brake, 5], [33.44, 6], [35.33, 7], [37.3, 7.6], [39.2, 8], [41.1, 9], [43.0, 10], [44.9, 11], [46.8, 12], [48.7, 13], [60, 19]]);
  /* Styrken: 0 glid, 1 svakt, 2 marsj, 3 kraft. Det første slaget etter et glid er sterkest. */
  const KK = X.fly.trk([[17, 0], [19.2, 0], [19.7, 2.4], [20.9, 2.3], [21.3, 2.9], [22.4, 2.8], [23.5, 2.4], [24.1, 0], [29.3, 0], [29.7, 2.4], [30.7, 2.6], [31.0, 3], [32.0, 3], [32.6, 2.5], [35.7, 2.4], [36.2, 0], [38.8, 0], [39.6, 2.2], [60, 2.2]]);
  /* Runde 2: én familie av takter (0,53–0,69 Hz) med dype slag og glid imellom. Tre tunge slag i stigningen (bunnene 21,64, 23,09 og 24,54: annethvert slag i dansen),
     glid over toppen, ned og gjennom svingen, glid inn mot plassen (de to raske marsjslagene 29,86 og 30,66 på 1,36 Hz er borte: de leste som en mindre fugl), oppslaget
     inn i bremsens oppspill, bremseslaget på 31,44, og de langsomme slagene mens han står. Brølet: U-en holdes rundt 1,2 s (BDSP), han synker, og ett dypt slag fanger ham (bunnen 39,0). */
  const VBN = X.fly.trk([[17.3, -3.4], [19.0, -2.75], [19.95, -2], [20.85, -1], [21.64, 0], [23.09, 1], [24.54, 2], [26.2, 2.5], [30.2, 3.15], [Q.brake, 4], [33.44, 5], [35.33, 6], [36.6, 6.5], [38.2, 6.5], [39.0, 7], [40.9, 8], [42.8, 9], [44.7, 10], [46.6, 11], [48.5, 12], [60, 18]]);
  const KKN = X.fly.trk([[17, 0], [19.2, 0], [19.7, 2.4], [20.9, 2.3], [21.3, 2.9], [22.4, 2.85], [23.6, 2.75], [24.6, 2.6], [25.2, 0], [30.3, 0], [30.7, 2.6], [31.0, 3], [32.0, 3], [32.6, 2.5], [35.7, 2.4], [36.2, 0], [38.15, 0], [38.5, 2.7], [39.3, 2.6], [40.2, 2.2], [60, 2.2]]);
  const LD = X.fly.trk([[30.9, 0], [31.3, 1], [32.4, 0.8], [33.2, 0.2], [35.6, 0.2], [36.3, 0], [36.8, 0], [37.1, 0.9], [38.6, 0.7], [39.6, 0.2]]);   /* lasten: spissene opp og fjærene åpne i bremsen og brølet */
  const KBR = t => sm5(seg(t, 30.95, 31.3)) * (1 - sm5(seg(t, 32.5, 33.4)));            /* bremsens vekt: vingene fram og helt ut */
  const MANT = t => sm5(seg(t, 30.45, 30.95)) * (1 - sm5(seg(t, 31.12, 31.36)));        /* forvarselet: han kommer inn med vingene opp */
  const BRE = t => sm5(seg(t, Q.breath - 0.25, Q.breath + 0.5)) * (1 - sm5(seg(t, Q.roar - 0.1, Q.roar + 0.07)));   /* pusten: vingene samles og løftes før brølet */
  const opn = x => x <= 0 ? 0 : x >= 1 ? 1 : sm5(min(1, x / 0.6)) + (x > 0.45 ? 0.1 * Math.pow(sin(PI * (x - 0.45) / 0.55), 2) : 0);
  const OPEN = t => t < Q.roar - 0.005 ? 0 : t < Q.roar + 0.3 ? opn((t - (Q.roar - 0.005)) / 0.2) : 1 - sm5(seg(t, Q.name + 1.3, Q.name + 2.6));   /* påfuglvisningen: vingene høyt i en U, med et overskudd */
  const RR2 = t => t < Q.roar - 0.05 ? 0 : kf(t, [[Q.roar - 0.05, 0], [Q.roar + 0.17, 1, sm5], [Q.name + 0.5, 1], [Q.name + 1.6, 0, io]]);   /* kjeven og hodet: halvannet bilde før skriket */
  /* Halen i visningen: vifta lukkes i pusten (forvarselet) og slås ut på brølet, litt etter vingene (kroppen og halen sist), med et overskudd. */
  const TFAN = X.follow(t => t < Q.roar + 0.07 ? 0 : t < Q.name + 1.3 ? 1 : 0, { f: 2.4, z: 0.5, t0: Q.roar - 0.5 });
  const MAN = X.fly.trk([[21.25, 0], [24.3, 0], [25.3, 0.22], [27.2, 0.3], [28.0, 0.62], [29.3, 0.55], [29.9, 0], [60, 0]]);   /* manøveren: vingene delvis foldet ned høyre side og i svingen */
  const MANN = X.fly.trk([[21.25, 0], [25.0, 0], [26.2, 0.12], [27.2, 0.3], [28.0, 0.62], [29.3, 0.55], [29.9, 0], [60, 0]]);   /* runde 2 (på stedet sg): over toppen i sakte fart er vingene helt ute */
  const TRN = t => 1.0 * Math.pow(sin(PI * c01((t - 27.1) / 2.9)), 2);                   /* den krengede svingen mot høyre: den indre vingen bøyes mest */
  const GUST = [[25.6, 'høyre', 0.45], [26.5, 'kast', 0.5]];       /* sjeldne rettelser i glidet */
  const VING = t => ({ cuu: 0.4, fbl: 0.5, fbw: [0.30, 0.84], asf: 0.04 + 0.02 * X.noise(t, 31, 0.21), asa: 0.07 * X.noise(t, 37, 0.17), asb: 0.1 * X.noise(t, 41, 0.19), asd: 2 * X.noise(t, 43, 0.13) });   /* vingene er aldri like (Jazz sine forbilder) */

  /* Ho-Oh på tiden t: riggen, vingene, nakken, beina, halen, kammen og nebbet. Gir brølets vekt (til kameraet). */
  const poseHo = (S, t) => { const T = S.T, g = S.gr, bd = S.bd, q = perf(t, T), uf = q.uf, far = t < Q.draw, DG = RAD;
    const kb = KBR(t), mt = MANT(t), br = BRE(t), op = OPEN(t), rr = RR2(t), k = KK(t);
    const st = Object.assign({ v: VB(t), k, hov: uf, spd: q.sp, load: LD(t), gust: X.fly.gust(t, { ev: GUST, dur: 0.9 }), S: FSETS, man: MAN(t) * (1 - uf) + 0.8 * br, trn: TRN(t) * (1 - uf) }, VING(t));
    const sw = 0.2 * sm5(c01((q.sp - 16) / 22)) * (1 - uf);                              /* glidet feies inn med farten */
    st.w = { rest: max(0, 1 - kb - mt - br - op), brake: kb * (1 - op), mant: mt, breath: br * (1 - op), open: op };
    st.ex = { fw: -sw * 0.6, di: far ? 26 * DG * (1 - sm5((t - (Q.see - 0.25)) / 1.6)) : 0, tw: 0 };   /* første bilde: vingene åpnes fra en V til fullt spenn */
    bd.begin(); const b = bd.body(st), lf = new T.Vector3().crossVectors(q.u, q.f);
    /* kroppen gynger mot slaget (løftes gjennom nedslaget), og når han står, går midtpunktet i en ellipse (ikke rett opp og ned) */
    const P = q.P.clone().addScaledVector(q.u, b.hv * (1 - 0.5 * uf)).addScaledVector(q.f, b.sg + uf * b.hv * 0.9).add(new T.Vector3(0, uf * 0.55 * b.hv, 0));
    const fq = q.f.clone().applyAxisAngle(lf, -b.pt), uq = q.u.clone().applyAxisAngle(lf, -b.pt);
    bd.place(P, fq, uq, SC); bd.wings(bd.beat(st, 0), bd.beat(st, 1));
    /* Nakken og hodet. I flukt ligger nakken fram (modellens egen linje), og hodet ser inn i svingen. Oppreist: nakken bøyes fram i en S, så hodet ser ned på din Pokémon,
       og i brølet løftes hodet høyst 12° mens brystet tar bøyen (KORT §4). */
    const look = far ? 0 : 0.3 * Math.tanh((sva(t + 0.45, far).a[0] * lf.x + sva(t + 0.45, far).a[2] * lf.z) / 18) * (1 - uf);
    const np = -uf * (0.9 - 0.2 * rr + 0.16 * br) + 0.05 * (1 - uf), ny = look + uf * (-0.12 + 0.1 * sm5(seg(t, Q.face - 0.4, Q.face + 0.3)) + 0.06 * X.noise(t, 9, 0.21));
    bd.neck2(np, 0, 0, uf, 1 - rr); for (const [bn, , wy] of BIRD.neck) bd.rig.rot(bn, bd.U0, ny * wy); bd.hold(b, null, SC, uf * 0.7); bd.nlim();
    /* Beina: strukket bak inntil halen i flukt, fram og ned i bremsen, og hengende lett når han står. */
    bd.legs(1 - uf * 0.75 - 0.25 * kb + 0.2 * op);
    /* Halen: vifta er lukket i fart, spres i sakte flukt, i svingen og i bremsen, og i brølet slås den opp bak ryggen som en påfugl (glorien bak kroppen). */
    const R = bd.rig, L0 = bd.L0, U0 = bd.U0, F0 = bd.F0, lift = 0, fan = TFAN(t), spread = min(1.45, c01(0.18 + 0.5 * c01((30 - q.sp) / 22) + 0.5 * abs(TRN(t)) * (1 - uf) + 0.9 * kb + 0.65 * uf) * (1 - 0.8 * br) + 0.7 * fan), beat = uf * 0.1 * cos(TAU * b.u);
    const sway = 0.05 * sin(TAU * t / 3.7) + 0.03 * sin(TAU * t / 2.3 + 1), bank = far ? 0 : Math.atan2(-q.u.dot(new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), q.f).normalize()), q.u.y) * (1 - uf);
    R.rot('Tail', L0, 0.28 * fan - 0.3 * kb - 0.12 * uf + beat + 0.12 * br); R.rot('Tail', U0, 0.35 * bank + sway * (1 - lift));   /* roten: opp i visningen, ned i bremsen, og som ror i svingen */
    R.rot('TailA1', L0, 0.28 * spread * (1 - lift) - 0.32 * lift); R.rot('TailC1', L0, -0.5 * spread * (1 - lift) + 0.62 * lift);
    R.rot('TailB1', U0, -(0.62 * spread + 0.3 * lift)); R.rot('TailD1', U0, 0.62 * spread + 0.3 * lift);
    
    for (const [n, a] of [['TailA2', 0.12], ['TailC2', -0.14]]) R.rot(n, L0, a * spread + 0.04 * sin(TAU * t / 1.9 + a * 30));
    for (const [n, a] of [['TailB2', -0.16], ['TailD2', 0.16]]) R.rot(n, U0, a * spread + 0.04 * sin(TAU * t / 2.1 + a * 20));
    /* Kammen henger etter hodet, og nebbet åpnes i brølet (kjeven først). */
    R.rot('Hair1', L0, 0.2 * (1 - uf) - 0.35 * rr + 0.05 * sin(TAU * t / 1.3)); R.rot('Hair2', L0, 0.12 * (1 - uf) - 0.3 * rr + 0.06 * sin(TAU * t / 1.3 - 0.8));
    g.add({ Jaw1: [0, -0.62 * rr - 0.05 * br, 0] }, 1);
    g.eye(0, 0, 0.12);
    S.q = q; S.bq = b; return rr; };

  /* ---------- BEVEGELSEN (Opus 2.12, «Bevegelse» etter Fable; reglene: work/RAIDS3D.md «Bevegelse» og «Fugleflukt», KORT «Bevegelse»; posene: work/raids3d/ho-oh/bevegelse/) ----------
     De tre bevegelsene som betyr mest, er bygget på nytt som poser og fjærer: avsløringen ut av sola (17,5–21,25), bremsen (30,6–33,5) og brølet (35,7–39,9). Posene er
     nøkler (spillets modell har ingen klipp, så de bygger på referansene i fanart/ho-oh), og motoren lager bevegelsen mellom dem: målet for hver gruppe glir mellom nøklene
     (sm5), gruppenes nøkler er forskjøvet (lederen kommer av nøklene: roten eller hodet først, så skuldrene, armene og hendene ett bilde hver utover, beina og halen sist),
     og en fjær per gruppe gir tyngden, etterslepet og overskuddet (stiv i kastet, myk ellers: followV). Halen og kammen henger etter kroppen og hodet. I bremseslaget går
     vingenes og løftets tid sakte i bunnen av slaget og tar seg igjen etterpå (TWB; KORT: Kyogres valg, et stopp i lufta før kontakten hakket), mens banen, halen og
     kameraet går på t. Utenfor de tre er bevegelsen Fables. Fables (v2) ligger bak bryteren 'stiv'. G3D.dbgKey = 1: posene uten fjærene (posearket). */
  const STIV = () => ord('stiv') || ord('gammel');
  /* Nøklene [[tid, tall eller vektor, (kurve inn til nøkkelen)], …]: målet glir mellom dem (sm5) og står før den første og etter den siste. */
  const keyAt = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const a = L[i - 1], b = L[i], u = (b[2] || sm5)((t - a[0]) / (b[0] - a[0]));
      return typeof a[1] === 'number' ? a[1] + (b[1] - a[1]) * u : a[1].map((x, j) => x + (b[1][j] - x) * u); } return L[L.length - 1][1]; };
  /* En fjær der stivheten glir med tiden (fz(t) → [f, z]), som Groudons: ren funksjon av tiden (faste steg på 1/240 s fra t0, tilstanden lagret hvert kvarte sekund). */
  const followV = (src, fz, t0) => { const dt = 1 / 240, M = 60, n = src(t0).length, marks = [], s = new Float64Array(2 * n); let at = -1;
    const st = k => { if (at < 0 || at > k) { if (!marks.length) { const v = src(t0), s0 = new Float64Array(2 * n); for (let j = 0; j < n; j++) s0[j] = v[j]; marks.push(s0); } const m = min(floor(k / M), marks.length - 1); s.set(marks[m]); at = m * M; }
      while (at < k) { const tt = t0 + at * dt, v = src(tt), q = fz(tt), w = TAU * q[0], z = q[1]; for (let j = 0; j < n; j++) { s[n + j] += (w * w * (v[j] - s[j]) - 2 * z * w * s[n + j]) * dt; s[j] += s[n + j] * dt; }
        at++; if (at % M === 0 && at / M === marks.length) marks.push(Float64Array.from(s)); } return s; };
    return t => t <= t0 ? Array.from(src(t)) : Array.from(st(max(0, Math.round((t - t0) / dt))).subarray(0, n)); };
  /* Én kanal: nøklene følges av en fjær (f i Hz: lavere = tyngre; z: 0,45 = tydelig overskudd, 0,75 = lite). o.dk: nøklene så mange sekunder senere (gruppens plass i rekka),
     o.kast(t) (0–1): stivheten glir fra f mot o.f2 der kastet er (skiftes der målet står stille). Med G3D.dbgKey: målet selv. Fjærene starter i det svarte før han synes. */
  const T0B = 16.4;
  const fj = (L, f, z, o) => { o = o || {}; const dk = o.dk || 0, one = typeof L[0][1] === 'number', src = t => { const v = keyAt(L, t - dk); return one ? [v] : v; };
    const sp = followV(src, o.kast ? (t => [mix(f, o.f2, o.kast(t)), z]) : (() => [f, z]), o.t0 == null ? T0B : o.t0);
    return t => { const v = G3D.dbgKey ? src(t) : sp(t); return one ? v[0] : v; }; };
  /* Brølets kast: stive fjærer fra rett før skriket til etter toppen (glir inn i krøket og ut i holdet, der målene står stille). */
  const KAST = t => sm5(seg(t, 36.7, 36.84)) * (1 - sm5(seg(t, 37.3, 37.75)));
  /* Stavelsene i skriket (kjeven lukkes litt i takt, pust-formen, 0,72 s) og kroppens rull i krøket og kastet (buer, ikke streker). */
  const SYL = t => { if (t < 37.25 || t > 38.75) return 0; const u = ((t - 37.25) / 0.72) % 1, a = 0.35, e = sm5(seg(t, 37.25, 37.5)) * (1 - sm5(seg(t, 38.4, 38.75))); return e * (u < a ? sm5(u / a) : 1 - sm5((u - a) / (1 - a))); };
  /* Vifta: myk metning i begge ender (et klipp i 0 eller 1 sto stille og startet med et rykk). */
  const sp8 = x => x > 6 ? x : Math.log(1 + Math.exp(8 * x)) / 8, soft01 = x => { const y = sp8(x); return y - sp8(y - 1); };   /* glatt i alle ledd (softplus) */

  /* AVSLØRINGEN (17,5–21,25; P1–P6 på arket): ett stort, langsomt vingeslag ut av sola, med toppen på klippet (17,5) og bunnen på slaget i låta 18,46, så henger han med hele
     spennet og vifta åpen (18,95), hodet leder ned mot byen (19,05, 0,3 s før kroppen), kroppen tipper etter og akselererer som noe tungt (19,1–20,75), et nedslag i dykket
     (bunnen på slaget i låta 20,22) og glidet inn i neste klipp. Kroppen står nesten loddrett, så slaget er svevesettets (vingene går opp og ned i bildet), som i bremsen.
     v og k går over i Fables slag fra Q.draw (v + 2: samme fase). */
  /* Fasen er integralet av en jevn takt (slag per sekund), så farten i vingen ikke knekker der dykkets oppslag starter; bunnen av dykkets nedslag ligger på 20,22 (v = 1). */
  const RVV = (() => { const rt = X.fly.trk([[16.9, 0.25], [19.35, 0.25], [19.72, 1.1], [20.3, 1.05], [20.8, 0.7], [Q.draw, 0.6]]), dt = 1 / 240, t0 = 16.9, n = Math.ceil((Q.draw - t0) / dt) + 2, A = new Float64Array(n);
    for (let i = 1; i < n; i++) A[i] = A[i - 1] + 0.5 * (rt(t0 + (i - 1) * dt) + rt(t0 + i * dt)) * dt;
    const at = t => { const x = max(0, min(n - 1.001, (t - t0) / dt)), i = floor(x); return mix(A[i], A[i + 1], x - i); }, off = 1 - at(20.22); return t => at(t) + off; })();
  const RV = { v: RVV,
    k: fj([[16.4, 0], [19.45, 0], [19.8, 2.2], [20.15, 2.8], [20.6, 1.5], [Q.draw, KK(Q.draw)]], 2.0, 0.8),   /* det første slaget og hengingen er stillinger (hiU → loW → hang), ikke riggens slag */
    hov: fj([[16.4, 0.5], [19.55, 0.5], [19.95, 0.1], [20.4, 0], [Q.draw, 0]], 2.0, 0.8),
    lift: fj([[16.4, 0], [17.6, 0], [18.5, 0.75], [19.0, 0.8], [19.5, 0.55], [20.3, 0]], 1.4, 0.6),   /* slaget løfter kroppen (m) */
    fwd: fj([[16.4, 0], [17.6, 0], [17.85, -0.15], [18.35, 0.3], [18.8, 0]], 1.4, 0.6),   /* og fram mot oss midt i slaget, så kroppen går i en bue (svevingens ellipse) */
    th: fj([[16.4, 82], [17.6, 82], [18.35, 86], [18.85, 80], [19.12, 78], [20.75, 7, x => sm5(Math.pow(c01(x), 1.3))], [21.4, 6]].map(k => [k[0], k[1] * RAD, k[2]]), 1.0, 0.75),
    np: fj([[16.4, 0.22], [17.6, 0.24], [18.1, 0.34], [18.55, 0.1], [18.85, 0.14], [19.15, -0.85], [19.65, -0.75], [20.5, -0.15], [21.2, 0.04]], 1.7, 0.6),
    fan: fj([[16.4, -0.1], [17.6, -0.1], [18.3, 0.18], [18.95, 0.12], [19.5, 0.05], [20.3, -0.2], [21.0, -0.3]], 1.6, 0.5),   /* vifta åpnes med slaget og lukkes i dykket */
    tail: fj([[16.4, 0], [17.6, 0], [18.1, -0.08], [18.6, 0.05], [19.1, -0.02], [19.6, 0]], 1.3, 0.5) };   /* halen svinger med løftet i slaget */

  /* BREMSEN (30,6–33,5; B1–B6): roten leder (kroppen reises fra 30,6, bratt mot loddrett innen 31,25), vingene føres opp og bakover med fingrene åpne (oppspillet, toppen 31,0),
     bremseslaget fram og ned med hele spennet (bunnen 31,44, låtas sterkeste slag), brystet kastes bakover av slaget og kommer tilbake (E2), spissene krølles fram etter (kuppet),
     beina kommer fram etter kroppen, og halen svinger fram og ned som en pendel og tilbake; så svevingen (bunnen 33,44). */
  const UF2 = fj([[29.9, 0], [30.6, 0], [31.25, 0.86, x => sm5(Math.pow(c01(x), 0.85))], [31.6, 1], [42, 1]], 1.3, 0.85), ufc = t => c01(UF2(t));
  /* Kroppens helning når han står (rad over vannrett, som E i perf): bremseslaget kaster brystet bakover, pusten løfter det, krøket legger ham fram, brølet kaster det bakover. */
  const E2 = fj([[29.9, 1.02], [31.1, 1.08], [31.5, 1.34], [32.15, 1.1], [33.1, 1.04], [35.9, 1.02], [36.5, 1.07], [36.8, 0.88], [37.02, 1.16], [37.6, 1.1], [38.9, 1.07], [39.9, 1.02]], 1.3, 0.5, { kast: KAST, f2: 2.8 });
  /* Vingenes og løftets tid: sakte i bunnen av bremseslaget (farten ned mot 0,2 rundt 31,46) og tatt igjen til 32,3 (høyst 1,2). */
  const KBs = fj([[29.9, 2.45], [30.55, 2.5], [31.05, 1.1], [31.9, 1.1], [32.5, 2.3], [33.4, 2.4]], 1.6, 0.8), KBw = t => sm5(seg(t, 30.25, 30.5)) * (1 - sm5(seg(t, 32.9, 33.3)));
  const KB = t => mix(KK(t), KBs(t), KBw(t));   /* riggens slag i bremsen: svakt mens stillingene bærer slaget, glir inn og ut */
  const TWB = t => X.freeze(t, [Q.brake], 3, 0.3);   /* tre frosne bilder i vingene og løftet i bremseslaget (KORT: et tungt slag i lufta) */
  /* Utrullingen før bremsen (Jazz 2.12: «Rar kroppsjustering her»): banens sideakselerasjon tones ut 29,05–30,15, så kroppen ruller mykt fra svingens 57° til vannrett og blir der
     (før: −22° motsatt vei 30,2 uten at han svingte), og tones inn igjen når han står (31,2–31,6, uf er da nesten 1). */
  const LWB = t => 1 - sm5(seg(SGT(t), 29.05, 30.15)) * (1 - sm5(seg(t, 31.2, 31.6)));
  TOUT = TSG(TR1);   /* når han forlater kjeglen (klippet 27,59) */
  const perf2 = (t, T) => perf(t, T, { th: t < Q.draw ? RV.th(t) : 0, uf: ufc(t), E: E2(t), lw: LWB(t) });

  /* BRØLET (35,7–39,9; R1–R6): pusten løfter brystet og hodet og samler vingene fram rundt kroppen (36,0–36,5), krøket trekker hodet inn og ned og legger kroppen fram (36,8),
     så kastet på skriket (36,9): kjeven og hodet først (1,5 bilde før), skuldrene, armene, underarmene, hendene og fingrene ett bilde hver ut i den høye U-en, brystet bakover,
     beina og halen sist (vifta slås opp bak ryggen), et overskudd og et hold som dirrer svakt (under 3 Hz), og ned i svevingen etter navnet. */
  const NPR = fj([[29.9, 0], [31.45, 0], [31.62, -0.08], [32.1, 0], [36.0, 0], [36.5, 0.12], [36.8, -0.26], [37.0, 0.22], [37.5, 0.14], [37.95, 0.19], [38.4, 0.11], [38.8, 0.12], [39.9, 0]], 1.5, 0.55, { kast: KAST, f2: 3.4 });
  /* Runde 2 ('gbrol' gir det gamle brølet): som i spillene (BDSP, SV: bevegelse_kort.md) strekkes halsen rett opp og hodet kastes bak til nebbet peker mot himmelen, vidt åpent,
     i rundt 1,2 s, og senkes så med nebbet fortsatt åpent. U-en holdes like lenge (før 1,9 s uten støtte): han synker 0,9 m i den, og ett dypt slag fanger ham (bunnen 39,0). */
  const NPR2 = fj([[29.9, 0], [31.45, 0], [31.62, -0.08], [32.1, 0], [36.0, 0], [36.5, 0.12], [36.8, -0.28], [37.02, 1.02], [37.5, 0.94], [38.1, 0.9], [38.55, 0.34], [38.95, 0.1], [39.9, 0]], 1.5, 0.55, { kast: KAST, f2: 3.4 });
  const BRN = () => NB() && !GM('brol'), NPRx = t => BRN() ? NPR2(t) : NPR(t);
  const GAZE = fj([[29.9, 0], [33.4, 0], [34.0, 0.07], [34.9, 0.09], [35.5, 0.02], [36.3, 0.05], [36.6, 0.04], [36.72, -0.14], [36.85, 0.0], [37.05, 0.02], [37.7, 0.05], [38.3, -0.02], [38.9, 0], [39.6, 0.04]], 1.4, 0.75);   /* små blikk mens han svever */
  const JAW = fj([[29.9, 0], [36.82, 0], [36.99, 1], [38.8, 1], [39.9, 0]], 3.2, 0.6), kj = x => x >= 0.04 ? x : 0.04 * Math.exp((x - 0.04) / 0.04);   /* kjeven aldri forbi lukket (mykt stopp) */
  /* Vingene: vekten til hver stilling per ledd (skulderen, armen, underarmen, hånda, fingeren). Nøklene er skulderens; hvert ledd utover kommer ett bilde senere (pisken
     utover), og fjærene blir lettere utover. Stillingene er definert i make (bd.poses). */
  const WK = { hiU: [[16.4, 1], [17.6, 1], [18.38, 0]], loW: [[16.4, 0], [17.6, 0], [18.4, 1], [18.62, 1], [19.0, 0]], hang: [[16.4, 0], [18.6, 0], [19.0, 1], [19.45, 1], [19.85, 0]],
    brkUp: [[16.4, 0], [30.62, 0], [30.98, 1], [31.2, 0.2], [31.32, 0]],
    brake2: [[16.4, 0], [30.98, 0], [31.3, 1], [31.5, 1], [32.25, 0.35], [33.3, 0]],
    cup: [[16.4, 0], [31.4, 0], [31.62, 0.85], [31.95, 0.25], [32.45, 0]],
    breath2: [[16.4, 0], [35.75, 0], [36.45, 0.75], [36.8, 1], [36.86, 1], [37.04, 0]],
    open2: [[16.4, 0], [36.86, 0], [37.04, 1], [38.7, 1], [39.9, 0]],
    open3: [[16.4, 0], [36.86, 0], [37.04, 1], [38.2, 1], [38.72, 0]] };   /* runde 2: U-en holdes 1,2 s (BDSP) */
  const WF = [2.6, 2.4, 2.2, 2.0, 1.8], WSP = Object.keys(WK).map(nm => [nm, WF.map((f, i) => fj(WK[nm], f, i < 3 ? 0.5 : 0.56, { dk: i * 0.025, kast: KAST, f2: f * (i < 3 ? 1.3 : 1.12) }))]);
  const WJ = t => { const skip = BRN() ? 'open2' : 'open3'; return [0, 1, 2, 3, 4].map(i => { const w = {}; let s = 0; for (const [nm, F] of WSP) { if (nm === skip) continue; const x = F[i](t); w[nm === 'open3' ? 'open2' : nm] = x; s += x; } w.rest = 1 - s; return w; }); };
  /* Beina: inne langs halen i flukt, fram mot bakken i bremsen (etter kroppen), hengende når han står, og litt ut i brølet. */
  const LEG = fj([[16.4, 1], [30.85, 1], [31.42, 0.08], [31.9, 0.22], [33.0, 0.25], [36.6, 0.3], [36.86, 0.2], [37.12, 0.48], [38.8, 0.42], [39.9, 0.25]], 1.3, 0.42);
  /* Halen: roten fram og ned i bremsen, ned i krøket og opp bak ryggen i brølet (sist), vifta åpen i bremsen og lukket i krøket, og slått ut sist i brølet. I tillegg svinger roten
     som en pendel etter kroppens helning (Ho-Ohs halefjær er tunge og stive: REGLER, pendel i bremsen). Kammen henger etter hodet. */
  const TROOT = fj([[16.4, 0], [30.8, 0], [31.15, -0.12], [31.5, -0.4], [32.1, -0.12], [33.0, -0.08], [36.55, -0.08], [36.85, -0.2], [37.15, 0.32], [38.7, 0.28], [39.9, 0]], 1.5, 0.45, { dk: 0.11, kast: KAST, f2: 2.4 });
  const TFAN2 = fj([[16.4, 0], [36.95, 0], [37.12, 1], [38.7, 1], [39.9, 0]], 2.2, 0.42, { dk: 0.07 });
  const TSPB = fj([[16.4, 0], [30.75, 0], [31.3, 0.25], [31.8, 0.35], [32.6, 0.1], [33.5, 0], [36.4, -0.05], [36.8, -0.45], [36.95, -0.45], [37.3, -0.1], [42, -0.1]], 1.6, 0.5);
  const ROL = fj([[29.9, 0], [36.6, 0], [36.72, 0.06], [36.85, 0.01], [37.0, -0.05], [37.5, -0.01], [38.6, 0]], 1.6, 0.6);   /* kroppens rull (rad) i krøket og kastet */
  const PB2 = t => { const g = svaX(t, false); return mix(Math.atan2(g.v[1], hyp(g.v[0], g.v[2]) + 1e-3), E2(t), ufc(t)); };   /* kroppens helning (rad) fra bremsen, til pendelen */
  const PBF1 = X.follow(t => RV.th(t), { f: 1.1, z: 0.4, t0: T0B }), PBF2 = X.follow(PB2, { f: 1.1, z: 0.4, t0: 29.4 });
  const CRV = X.follow(t => RV.np(t), { f: 1.5, z: 0.35, t0: T0B }), CRR = X.follow(t => NPR(t), { f: 1.5, z: 0.35, t0: 29.4 }), CRR2 = X.follow(t => NPR2(t), { f: 1.5, z: 0.35, t0: 29.4 });

  const FEEL = [['A', 3, 1.5, 1], ['B', 3, 1.0, 0.6], ['C', 3, 1.0, 0.6], ['D', 2, 1.3, 0.6], ['E', 2, 0.8, 0.35], ['F', 2, 0.8, 0.35], ['G', 1, 1.0, 0.25], ['H', 1, 0.6, 0.1], ['I', 1, 0.6, 0.1]];   /* bunten, leddet den sitter på (1 overarm, 2 underarm, 3 hånd), etterslepet og andelen av spredningen */
  /* Ho-Oh på tiden t med den nye bevegelsen (samme rigg og rekkefølge som poseHo; det nye er kanalene over). */
  const poseHo2 = (S, t) => { const T = S.T, g = S.gr, bd = S.bd, far = t < Q.draw, DG = RAD, tw = TWB(t), dbg = G3D.dbgKey ? 0 : 1;
    const nb = NB(), KKx = nb ? KKN : KK, VBx = nb ? VBN : VB, sgw = nb ? SIG(tw) : tw;
    const q = perf2(t, T), uf = q.uf, qw = tw === t ? q : perf2(tw, T), ufw = qw.uf, k = far ? RV.k(tw) : tw > 30.25 && tw < 33.3 ? mix(KKx(tw), KBs(tw), KBw(tw)) : KKx(tw), WJt = WJ(tw), rr = kj(JAW(t)) * (1 - 0.22 * SYL(t)), brw = WJt[0].breath2;
    const st = Object.assign({ v: far ? RV.v(tw) : VBx(tw) + 2, k, hov: far ? RV.hov(tw) : ufw, spd: qw.sp, load: LD(tw), gust: X.fly.gust(nb ? SIG(t) : t, { ev: GUST, dur: 0.9 }), S: FSETS,
      man: (nb ? MANN(sgw) : MAN(tw)) * (1 - ufw) + 0.6 * max(0, brw), trn: TRN(sgw) * (1 - ufw) }, VING(t));
    const sw = 0.2 * sm5(c01((qw.sp - 16) / 22)) * (1 - ufw);
    st.ex = { fw: -sw * 0.6, di: 0, tw: 0 };
    bd.begin(); const b = bd.body(st), lf = new T.Vector3().crossVectors(q.u, q.f);
    const P = q.P.clone().addScaledVector(q.u, (nb ? b.hv * (1 - uf) - 0.55 * uf * b.hvAt(0.25) : b.hv * (1 - 0.5 * uf))).addScaledVector(q.f, b.sg + uf * b.hv * 0.9).add(new T.Vector3(0, uf * 0.55 * b.hv + (far ? RV.lift(tw) : 0) + (BRN() ? -0.9 * sm5(seg(t, 37.15, 38.3)) * (1 - sm5(seg(t, 38.5, 39.3))) : 0.1 * sm5(seg(t, 37.3, 37.8)) * (1 - sm5(seg(t, 38.6, 39.4))) * sin(TAU * 0.33 * (t - 37.3))), 0)).addScaledVector(q.u, far ? -RV.fwd(tw) : 0);
    const fq = q.f.clone().applyAxisAngle(lf, -b.pt), uq = q.u.clone().applyAxisAngle(lf, -b.pt).applyAxisAngle(q.f, ROL(t));
    bd.place(P, fq, uq, SC);
    /* vingene ledd for ledd (hvert ledd med sine egne vekter: pisken utover), og dirren i brølets hold (under 3 Hz, mest ytterst) */
    const wingAt = (sx, WJx, tx) => { const trm = sm5(seg(tx, 37.25, 37.6)) * (1 - sm5(seg(tx, 38.5, 39.2))), Pq = [{ fw: [], di: [], tw: [] }, { fw: [], di: [], tw: [] }]; bd.phase(sx);
      for (let i = 0; i < 5; i++) { const ex = { fw: sx.ex.fw + trm * 1.4 * DG * sin(TAU * 0.42 * tx + i * 0.3), di: trm * [0, 0.6, 1.3, 2.6, 3.6][i] * DG * (0.7 * sin(TAU * 2.3 * tx + i * 0.5) + 0.3 * sin(TAU * 1.7 * tx + 1.3 + i * 0.4)), tw: 0 };
        const s = Object.assign({}, sx, { w: WJx[i], ex }); for (let kk = 0; kk < 2; kk++) { const r = bd.beat(s, kk); Pq[kk].fw.push(r.fw[i]); Pq[kk].di.push(r.di[i]); Pq[kk].tw.push(r.tw[i]); } } return Pq; };
    const fj2 = !GM('fjaer'); if (fj2 && !far) st.fold = 1 + 0.45 * c01((k - 1.4) / 1.2) * (1 - ufw);   /* runde 2: vingen foldes tydelig i oppslaget i kraftslagene (rekkevidden var 0,90–0,99) */
    const Pw = wingAt(st, WJt, t);
    bd.wings(Pw[0], Pw[1]);
    /* Runde 2 ('gfjaer' gir vingen uten): fjærbuntene (FeelerA–I, tre på hånda, tre på underarmen og tre på overarmen) er tatt i bruk. Hver bunt henger etter leddet sitt:
       vinkelen er leddets løft 0,13 s før minus løftet nå, så bakkanten står igjen oppe gjennom nedslaget og nede gjennom oppslaget, og når vingene fryser i bremseslaget,
       svinger fjærene ferdig (skjelvet vandrer utover). Buntene spres utover under last (bunnen av nedslaget, bremsen, U-en i brølet) og samles i fart. */
    if (fj2 && S.fax) { const t2 = t - 0.13, tw2 = TWB(t2), dbf = G3D.dbg250 && G3D.dbg250.fx; let P2 = Pw;
      if (tw2 >= Q.draw === !far && t2 > Q.see - 0.4) { const far2 = tw2 < Q.draw, sg2 = nb ? SIG(tw2) : tw2, uf2 = far2 ? 0 : ufc(tw2), W2 = WJ(tw2);
        const s2 = Object.assign({}, st, { v: far2 ? RV.v(tw2) : VBx(tw2) + 2, k: far2 ? RV.k(tw2) : tw2 > 30.25 && tw2 < 33.3 ? mix(KKx(tw2), KBs(tw2), KBw(tw2)) : KKx(tw2), hov: far2 ? RV.hov(tw2) : uf2, load: LD(tw2), man: (nb ? MANN(sg2) : MAN(tw2)) * (1 - uf2) + 0.6 * max(0, W2[0].breath2), trn: TRN(sg2) * (1 - uf2) }); delete s2.u; delete s2.ds;
        P2 = wingAt(s2, W2, t2); }
      const ldn = max(0, X.fly.ld2(st.u, 0.4)) * c01(k / 2.5), sprd = dbf ? dbf[1] : 0.04 + 0.26 * ldn + 0.3 * LD(tw) + 0.22 * soft01(WJt[0].open2) - 0.08 * c01((qw.sp - 22) / 14) * (1 - ufw);
      for (const [nm, j, gf, gs] of FEEL) for (let kk = 0; kk < 2; kk++) { const fl = dbf ? dbf[0] : 0.8 * Math.tanh(gf * (P2[kk].di[j] - Pw[kk].di[j]) / 0.8), bn = (kk ? 'R' : 'L') + 'Feeler' + nm;
        bd.rig.rot(bn, S.fax[kk][j], fl); bd.rig.rot(bn, bd.U0, (kk ? 1 : -1) * gs * sprd); } }
    if (G3D.dbg250 && G3D.dbg250.rot) for (const [n, ax, an] of G3D.dbg250.rot) bd.rig.rot(n, new T.Vector3(ax[0], ax[1], ax[2]), an);   /* prøvekroken: et ben dreid for hånd (gjør ingenting i appen) */
    /* Nakken og hodet: i avsløringen leder hodet tippingen; når han står, holder hodet blikket på din Pokémon mens kroppen reises (nakken tar det), og brølets hode (NPR). */
    const la = far ? null : nb ? svaN(t + 0.45, pcOf(t)).a : sva(t + 0.45, far).a, look = far ? 0 : 0.3 * Math.tanh((la[0] * lf.x + la[2] * lf.z) / 18) * (1 - uf) * LWB(t + 0.2);
    const np = far ? RV.np(t) : -0.9 * ufc(t - 0.03) + 0.05 * (1 - uf) + NPRx(t), ny = look + uf * (-0.12 + GAZE(t)) * (1 - 0.8 * c01(NPRx(t) / 0.8));
    bd.neck2(np, 0, 0, uf, 1 - c01(rr)); for (const [bn, , wy] of BIRD.neck) bd.rig.rot(bn, bd.U0, ny * wy); bd.hold(b, null, SC, uf * 0.7); bd.nlim();
    bd.legs(LEG(t));
    const R = bd.rig, L0 = bd.L0, U0 = bd.U0, fan2 = TFAN2(t), op2 = soft01(WJt[0].open2), beat = uf * 0.1 * cos(TAU * b.u);
    const pend = dbg * (far ? -0.6 * (PBF1(t) - RV.th(t)) : -0.6 * (PBF2(t) - PB2(t)) * sm5(seg(t, 29.9, 30.3)));
    const spread = 1.5 - sp8(1.5 - soft01((nb ? 0.06 : 0.18) + (nb ? 0.6 : 0.5) * c01((30 - q.sp) / 22) + 0.5 * abs(TRN(nb ? SIG(t) : t)) * (1 - uf) + (nb ? 0.34 : 0.65) * uf + (far ? RV.fan(t) : TSPB(t)) - (nb ? 0.26 : 0.18) * uf * (1 - op2) * cos(TAU * b.u)) - 0.75 * fan2);   /* når han står: spredt i hvert nedslag, samlet i oppslaget */
    const sway = 0.05 * sin(TAU * t / 3.7) + 0.03 * sin(TAU * t / 2.3 + 1), bank = far ? 0 : Math.atan2(-q.u.dot(new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), q.f).normalize()), q.u.y) * (1 - uf);
    R.rot('Tail', L0, TROOT(t) - 0.12 * uf + beat + pend + (far ? RV.tail(t) : 0)); R.rot('Tail', U0, 0.35 * bank + sway);
    R.rot('TailA1', L0, 0.28 * spread + 0.025 * sin(TAU * t / 2.7)); R.rot('TailA1', U0, 0.14 * sm5(seg(t, 36.98, 37.13)) * (1 - sm5(seg(t, 37.13, 37.42)))); R.rot('TailC1', L0, -0.5 * spread + 0.02 * sin(TAU * t / 3.1 + 2)); R.rot('TailB1', U0, -0.62 * spread); R.rot('TailD1', U0, 0.62 * spread);
    for (const [n, a] of [['TailA2', 0.12], ['TailC2', -0.14]]) R.rot(n, L0, a * spread + 0.04 * sin(TAU * t / 1.9 + a * 30));
    for (const [n, a] of [['TailB2', -0.16], ['TailD2', 0.16]]) R.rot(n, U0, a * spread + 0.04 * sin(TAU * t / 2.1 + a * 20));
    /* Kammen henger etter hodet (en fjær på hodets helning), og nebbet åpnes i brølet (kjeven først). */
    const cl = dbg * (far ? CRV(t) - RV.np(t) : BRN() ? CRR2(t) - NPR2(t) : CRR(t) - NPR(t));
    R.rot('Hair1', L0, 0.2 * (1 - uf) - 0.35 * rr - 0.5 * cl + 0.03 * sin(TAU * t / 2.1)); R.rot('Hair2', L0, 0.12 * (1 - uf) - 0.3 * rr - 0.8 * cl + 0.04 * sin(TAU * t / 2.1 - 0.9));
    g.add({ Jaw1: [0, -0.62 * rr - 0.05 * max(0, brw), 0] }, 1);
    g.eye(0, 0, 0.12);
    S.q = q; S.bq = b; return rr; };

  /* ---------- Materialene ---------- */
  const LITF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC, uEC; uniform float uE, uFlat;
${CO}
void main(){ vec3 N = normalize(mix(vN, normalize(cross(dFdx(vW), dFdy(vW))), uFlat)); float tn = tone3(dot(N, uKey), -.15, .42); vec3 lit = mix(uShC * 1.25 + .04, uKeyC, tn);
  vec3 c = uC * lit + uEC * uE; gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* Runde 2 ('gby' gir det gamle): husene i byen og trestammene er instanser, men ble tegnet med en skyggelegger som ikke leste instansmatrisen, så alle 170 husene lå som
     én kloss på 1 m i origo (midt på plassen), og trærne hadde ingen stammer. VSI leser den. */
  const VSI = VSD.replace('modelMatrix * vec4(position, 1.)', 'modelMatrix * instanceMatrix * vec4(position, 1.)').replace('mat3(modelMatrix) * normal', 'mat3(modelMatrix) * mat3(instanceMatrix) * normal');
  const lit = (col, o) => { o = o || {}; return K.shader(o.inst && !GM('by') ? VSI : VSD, LITF, { uC: K.uv(K.u3(col)), uEC: K.uv(K.u3(o.ec || '#000000')), uE: K.uv(o.e || 0), uFlat: K.uv(o.flat || 0) }); };
  /* Husene (runde 2): bindingsverk på veggene (mørke stolper og en bjelke, lys puss over og mørkt treverk nederst) og små mørke gluggar, tegnet i veggens egne mål (vO: −0,5…0,5). */
  const HOUSEF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC;
${CO}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); float tn = tone3(dot(N, uKey), -.15, .42); vec3 lit = mix(uShC * 1.25 + .04, uKeyC, tn);
  float u = abs(N.x) > abs(N.z) ? vO.z : vO.x, v = vO.y, side = step(abs(N.y), .5);
  float post = step(.46, abs(u)) + step(abs(abs(u) - .17), .018), beam = step(abs(v - .2), .035) + step(.44, v);
  vec3 c = mix(uC, uC * vec3(.42, .34, .3), step(v, -.12));                                   /* treverket nederst */
  c = mix(c, vec3(.16, .11, .09), clamp(post + beam, 0., 1.));                                  /* stolper og bjelker */
  c = mix(c, vec3(.07, .07, .09), step(abs(abs(u) - .31), .07) * step(abs(v - .02), .1));       /* gluggene */
  c = mix(uC * .8, c, side) * lit;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* Gull er en speiling med farge, ikke gul maling (hellig_lys.md 12): tre toner (brunoliven, rav, blek gull), himmelen speilet i det som vender opp, og en blek kant. */
  const GOLDF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uSky;
${CO}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float d = dot(N, uKey), tn = tone3(d, -.1, .5);
  vec3 g = mix(vec3(.3, .2, .06), vec3(.88, .58, .17), step(.25, tn)); g = mix(g, vec3(1., .88, .58), step(.75, tn));
  vec3 c = g * mix(uShC * 1.3 + .05, uKeyC, .3 + .7 * tn);
  float fr = pow(1. - max(dot(N, V), 0.), 4.); c = mix(c, uSky * vec3(1., .88, .66), .16 + .16 * max(N.y, 0.) + .55 * fr);
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  const GLOWF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec3 uC; uniform float uA;
${CO}
void main(){ float u = abs(vN.z) > .5 ? vO.x : vO.z, f = (.35 + .65 * step(.13, fract(u * .78 + .07))) * (.5 + .5 * step(.1, abs(fract(vO.y * .58 + .1) - .5))) * (.85 + .15 * sin(u * 2.3 + vO.y)); gl_FragColor = vec4(uC * uA * f * (1. - fogK(vW) * .6), 1.); }`;
  /* Livet som kommer tilbake (hellig_lys.md 33: en bølge som bruker tid, ikke en farge som tones inn): punkter på bakken (x, z, når, hvor langt) der skyggen hans
     har gått og der han flyr lavt, og ringen fra bremsen. Fronten går 22 m/s utover og har en lys kant. */
  const NL = 44;
  const LIFE = `uniform vec4 uLp[${NL}]; uniform vec4 uLR; uniform float uAll;
vec2 lifeK(vec2 w){ float b = 0., e = 0.;
  for (int i = 0; i < ${NL}; i++) { vec4 s = uLp[i]; float a = uTime - s.z; if (a > 0.) { float r = min(s.w, a * 22.) - length(w - s.xy); b = max(b, clamp(r / 7., 0., 1.)); if (a * 22. < s.w + 8.) e = max(e, (1. - smoothstep(0., 5., abs(r - 2.))) * step(0., r + 3.)); } }
  if (uLR.w > 0.) { float a = uTime - uLR.z; if (a > 0.) { float r = a * uLR.w - length(w - uLR.xy); b = max(b, clamp(r / 9., 0., 1.)); e = max(e, (1. - smoothstep(0., 6., abs(r - 2.))) * exp(-a * .5)); } }
  return vec2(max(b, uAll), e * (1. - uAll)); }
`;
  const GRF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform vec2 uTw; uniform vec4 uPa, uSh, uFi; uniform float uWet, uPl, uLan;
${CO}
${LIFE}
void main(){ vec2 w = vW.xz; float n = fbm(w * .05), n2 = vn(w * .8), n3 = vn(w * 3.1);
  vec2 L = lifeK(w + (n - .5) * 14.);
  vec3 dead = mix(vec3(.25, .27, .26), vec3(.36, .36, .33), n) * (.82 + .3 * n2), live = mix(vec3(.5, .42, .14), vec3(.74, .6, .2), n) * (.8 + .34 * n2);
  live = mix(live, vec3(.86, .34, .1), step(.72, vn(w * .11 + 3.)) * .5);   /* røde flekker av lønneblader */
  vec3 c = mix(dead, live, L.x) + vec3(1., .86, .45) * L.y * .16;
  /* steinveien fra plassen til tårnet, plassen og tunet rundt tårnet: heller med fuger, våte etter regnet */
  vec2 d = w - uTw, qp = w - uPa.xy; float al = dot(qp, uPa.zw), pth = (1. - smoothstep(5.2, 6.2, abs(dot(qp, vec2(-uPa.w, uPa.z))))) * step(-40., al) * step(al, uPl);
  float court = 1. - smoothstep(25., 27., max(abs(d.x), abs(d.y))), plaza = 1. - smoothstep(26., 29., length(w - vec2(-2., 12.)));
  vec2 sl = w * .42; float fug = smoothstep(.04, .1, min(fract(sl.x + step(.5, fract(sl.y * .5)) * .5), fract(sl.y)));
  vec3 stone = mix(vec3(.3, .31, .34), vec3(.44, .43, .42), vn(floor(sl) + 7.)) * (.62 + .38 * fug) * (.9 + .15 * n3);
  float st = max(max(pth, court), plaza); c = mix(c, stone, st);
  float lt = .5 + .5 * clamp(uKey.y * 2.2, 0., 1.); vec3 li = mix(uShC * 1.3 + .06, uKeyC, lt); c *= li;
  c += uFogC * uWet * st * .22 * (.5 + .5 * n2);   /* våt stein speiler himmelen svakt */
  if (uFi.w > 0.) { vec2 df = (w - uFi.xy) / uFi.z; c += vec3(1., .56, .16) * uFi.w * exp(-dot(df, df) * 2.2) * (.45 + .4 * st); }   /* lyspølen fra Sacred Fire på den våte steinen */
  if (uSh.w > 0.) { vec2 ds = (w - uSh.xy) / uSh.z; c *= 1. - uSh.w * exp(-dot(ds, ds) * vec2(.8, 1.).x); }   /* skyggen hans */
  /* lyspølene under steinlyktene (hver 9,5 m langs veien, 6,8 m ut): varmt lys som den våte steinen tar imot */
  float lu = (al - 30.) / 9.5, du = (fract(lu + .5) - .5) * 9.5, dv = abs(dot(qp, vec2(-uPa.w, uPa.z))) - 6.8;
  c += vec3(1., .6, .24) * exp(-(du * du + dv * dv) / 7.) * step(25.2, al) * step(al, 110.8) * uLan * (.3 + .55 * st * (.6 + .4 * n3));
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* Trærne (ginkgo og lønn, kroner i flere lag) svaier litt hele tiden (Jazz 23.11), toppen mer enn bunnen; uSway er styrken (kast i bremsen). */
  const TREEV = `attribute vec2 aK; uniform float uSway; varying vec3 vW, vC; varying vec2 vK;
uniform float uTime;
void main(){ vK = aK; vec4 c = modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.); vC = c.xyz; vec3 p = position; float ph = c.x * .37 + c.z * .29 + aK.y * 6.28, h = clamp(p.y * .5 + .5, 0., 1.);
  p.x += (sin(uTime * 1.25 + ph) * .55 + sin(uTime * 2.7 + ph * 1.7) * .22) * .08 * h * uSway; p.z += (cos(uTime * 1.05 + ph * 1.3) * .5) * .06 * h * uSway;
  vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const TREEF = `varying vec3 vW, vC; varying vec2 vK;
${CO}
${LIFE}
void main(){ vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); float hh = (vW.y - vC.y) * .22, tn = tone3(dot(N, uKey) * .55 + N.y * .5 + hh, -.18, .42); vec3 lt = mix(uShC * 1.25 + .04, uKeyC, tn);
  vec2 L = lifeK(vC.xz); float j = vK.y;
  vec3 dead = mix(vec3(.25, .24, .24), vec3(.35, .33, .33), j);
  vec3 live = vK.x < .5 ? mix(vec3(.86, .6, .08), vec3(.98, .78, .2), j) : mix(vec3(.74, .17, .07), vec3(.92, .4, .1), j);
  live *= mix(.62, 1., tn);   /* skyggetonen dypere, så kronene ikke blir flate flater */
  vec3 c = mix(dead, live, L.x) * lt + vec3(1., .9, .55) * L.y * .5;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* Runde 2 ('gtre' gir klumpene): trærne har løv. Hver krone er en mørk kjerne (greinene) med lag av løvkort rundt: kvadrater som står mot kameraet, klippet i løvform
     (celler: ett blad per celle, hvert med sin egen tone) og skyggelagt med kronas kulenormal i tre toner, mørkere innover og nedover, og med lys gjennom bladene mot sola.
     Før han har vært der, er trærne visne: grå og glisne (bare annethvert blad henger igjen). Livet kommer blad for blad, med en lys front (lifeK regnes per kort). */
  const CARDV = `attribute vec3 aP, aN; attribute vec4 aS; attribute vec2 aT; uniform float uSway; varying vec2 vUv, vL; varying vec3 vW, vNn; varying vec4 vS;
uniform float uTime;
${LIFE}
void main(){ vS = aS; vNn = aN; float ph = aT.x * .37 + aT.y * .29 + aS.y * 6.28, h = clamp((aP.y - 2.) / 9., 0., 1.); vec3 c = aP;
  c.x += (sin(uTime * 1.25 + ph) * .55 + sin(uTime * 2.7 + ph * 1.7) * .22) * .09 * (.4 + 1.6 * h) * uSway; c.z += cos(uTime * 1.05 + ph * 1.3) * .5 * .07 * (.4 + 1.6 * h) * uSway;
  vL = lifeK(aT + (vec2(fract(sin(aS.y * 17.3) * 43758.5), fract(sin(aS.y * 41.7) * 43758.5)) - .5) * 13.);
  float ang = aS.y * 6.283 + sin(uTime * 2.3 + aS.y * 40.) * .1 * uSway; vec2 q = position.xy; q = vec2(q.x * cos(ang) - q.y * sin(ang), q.x * sin(ang) + q.y * cos(ang));
  vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += q * aS.x * (1. + .12 * vL.y); vUv = position.xy * 2.; vW = c; gl_Position = projectionMatrix * mv; }`;
  const CARDF = `varying vec2 vUv, vL; varying vec3 vW, vNn; varying vec4 vS;
${CO}
vec4 vor2(vec2 p){ vec2 i = floor(p), f = fract(p), rb = vec2(0.); float a = 8., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + h22(i + g) - f; float d = dot(r, r); if (d < a) { a = d; rb = r; id = h21(i + g + 3.7); } }
  return vec4(rb, id, sqrt(a)); }
void main(){ vec4 v = vor2(vUv * 2.7 + vec2(vS.y * 37., vS.y * 91.)); float id = v.z, r = length(vUv) + (id - .5) * .42;
  float born = step(id * .7 + .12, vL.x);                                   /* bladet har fått liv */
  /* bladets form i sin egen ramme (la langs stilken, lb på tvers): ginkgo er en vifte, lønn en stjerne med fem fliker */
  float th = id * 6.283 + vS.y * 3.; vec2 dr = vec2(cos(th), sin(th)); float la = dot(-v.xy, dr), lb = dot(-v.xy, vec2(-dr.y, dr.x)), leaf;
  if (vS.z < .5) leaf = step(-.3, la) * step(la, .36 - lb * lb * 1.3) * step(abs(lb), .09 + .7 * (la + .3)); else leaf = step(v.w, .5 * (.5 + .5 * abs(cos(2.5 * atan(lb, la)))));
  if (r > .96 || leaf < .5 || (born < .5 && fract(id * 7.31) > .52)) discard;   /* løvform i kanten, luft mellom bladene, og glisne kroner før livet kommer */
  vec3 N = normalize(vNn + vec3(0., .35, 0.) + (vec3(fract(id * 3.7), fract(id * 5.3), fract(id * 9.1)) - .5) * .7);
  float tn = tone3(dot(N, uKey) * .6 + N.y * .45 + (vS.w - .9) * 1.4, -.2, .4); vec3 lt = mix(uShC * 1.25 + .04, uKeyC, tn);
  vec3 dead = mix(vec3(.17, .17, .19), vec3(.33, .3, .29), id);
  vec3 live = vS.z < .5 ? mix(vec3(.78, .5, .05), vec3(1., .82, .24), id) : mix(vec3(.55, .1, .05), vec3(.95, .4, .1), id);
  live *= mix(.6, 1., tn);
  vec3 c = mix(dead, live, born) * lt * mix(.5, 1., smoothstep(.66, 1.02, vS.w)) * (.8 + .2 * smoothstep(.42, .1, v.w));
  float thru = pow(max(dot(normalize(vW - cameraPosition), normalize(uKey)), 0.), 3.); c += live * uKeyC * thru * .55 * born;   /* lyset gjennom bladene mot sola */
  c = mix(c, vec3(1., .74, .26), vL.y * (.3 + .45 * fract(id * 13.3)));         /* fronten: lys innenfra (gull, ikke hvitt) */
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  const COREF = `varying vec3 vW, vC; varying vec2 vK;
${CO}
${LIFE}
void main(){ if (vn3(vW * 1.9) < .44) discard;   /* kjernen er greiner, ikke en klump */
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); float tn = tone3(dot(N, uKey) * .55 + N.y * .5, -.18, .42); vec2 L = lifeK(vC.xz);
  vec3 c = mix(vec3(.11, .1, .11), vec3(.19, .17, .17), vK.y); c = mix(c, (vK.x < .5 ? vec3(.3, .19, .04) : vec3(.26, .07, .04)), L.x * .8) * mix(uShC * 1.25 + .04, uKeyC, tn * .7);
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)), 1.); }`;
  /* Tåka i dalen (et flatt lag med hull): lyst av himmelen før soloppgang, gyllent i sola. */
  /* Runde 2 ('gtaake' gir den hvite): tåka er blågrå med varme topper (ikke hvit bomull), den åpner seg under ham der han har fløyet (nedslaget fra vingene skyver den
     unna, og åpningen gror sakte igjen), og lyset hans ligger som gull i kanten av åpningen (uTr: åtte steder under ham, de eldste svakest). */
  const MISTF = `varying vec3 vW, vN, vO; varying vec2 vUv; uniform float uMA, uNy; uniform vec4 uTr[8];
${CO}
void main(){ vec2 w = vW.xz; float n = fbm(w * .011 + vec2(uTime * .012, 0.)) * .7 + fbm(w * .04 - vec2(0., uTime * .02)) * .3;
  float a = smoothstep(.36, .66, n) * uMA; float d = length(cameraPosition - vW); a *= smoothstep(6., 40., d) * (1. - smoothstep(520., 760., d));
  vec3 c = mix(uShC * 1.5 + .12, mix(uKeyC, vec3(1., .97, .9), .45) * .98 + .04, .6 + .3 * n);
  if (uNy > .5) { float hole = 0., rim = 0.;
    for (int i = 0; i < 8; i++) { vec4 q = uTr[i]; if (q.w <= 0.) continue; float r = length(w - q.xy + (n - .5) * 9.) / q.z; hole = max(hole, q.w * (1. - smoothstep(.55, 1., r))); rim = max(rim, q.w * (1. - smoothstep(.0, .5, abs(r - 1.05)))); }
    c = mix(uShC * 1.25 + .07, uKeyC * .74 + .05, .2 + .5 * n); c = mix(c, vec3(1., .78, .36) * (.6 + .4 * uKeyC.r), rim * .7);   /* blågrå, varm i toppene, og gull der han åpner den */
    a = a * (1. - .94 * hole); }
  gl_FragColor = vec4(c * a, a); }`;
  /* Regnbuen: lys lagt til, regnet per bildepunkt fra vinkelen mot motsolpunktet (hellig_lys.md 36). Primærbuen: R, G og B som normalkurver rundt 41,9°, 41,2° og
     40,7° (rødt ytterst), lysere inni, mørkt mellom buene, og en svak, speilvendt sekundærbue på 51°. Den kommer fram der disen ligger: fra uPh.x (der han startet)
     til uPh.y (der han er), med en ujevn, myk front (ikke en visker), sterkest der disen er fersk. Kula følger kameraet, så buen har ingen parallakse. */
  const BOWV = `varying vec3 vD; void main(){ vD = position; vec4 w = modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * w; }`;
  const BOWF = `varying vec3 vD; uniform vec3 uAS, uBU, uBW; uniform vec4 uPh; uniform float uBA, uNy;
${CO}
float gs(float x, float m, float s){ float d = (x - m) / s; return exp(-.5 * d * d); }
void main(){ vec3 r = normalize(vD); float th = degrees(acos(clamp(dot(r, uAS), -1., 1.))); if (th < 30. || th > 56.) discard;
  float ph = degrees(atan(dot(r, uBW), dot(r, uBU)));   /* 0 = høyre fot, 90 = toppen, 180 = venstre fot */
  float nz = fbm(vec2(ph * .11, th * .35)) - .5, e = uPh.y + nz * 9.;
  float on = smoothstep(e - 5., e + 3., ph) * (1. - smoothstep(uPh.x - 2., uPh.x + 2., ph));
  float fresh = exp(-max(ph - e, 0.) / 26.) * uPh.z;   /* disen like bak ham er fersk og tett */
  vec3 pri = vec3(gs(th, 41.9, .46), gs(th, 41.2, .46) * .9, gs(th, 40.72, .46) * .9) + vec3(.34, .04, .5) * gs(th, 40.3, .3);
  float ins = smoothstep(40.6, 39.8, th) * exp(-(40.4 - th) / 5.5) * .1;
  vec3 sec = vec3(gs(th, 50.6, .8), gs(th, 51.6, .8) * .9, gs(th, 52.6, .8) * .95) * .22;
  float low = smoothstep(-.02, .05, r.y);   /* under horisonten: ingen bue (føttene står i disen foran åsene) */
  vec3 c = (pri * (1. + .9 * fresh) + ins + sec * (.6 + .8 * fresh)) * on * low * uBA;
  /* Runde 2 ('gbue' gir det tykke båndet): buen står i disen han legger igjen, så den er smal og klar rett bak ham og eldes bakover (blekere og bredere, hellig_lys.md 16),
     varm fordi sola står lavt (rødt og gull bærer, det blå er svakt, hellig_lys.md 14), og stripete som regn og dis, ikke et jevnt bånd. */
  if (uNy > .5) { float age = clamp((ph - e) / 55., 0., 1.) * (1. - uPh.w), sg = mix(.3, .58, age);
    float wsp = .66 + .34 * fbm(vec2(ph * .09 + th * .5, th * 1.1 - ph * .05)), str = 1.;
    pri = vec3(gs(th, 41.85, sg) * 1.06, gs(th, 41.25, sg) * .88, gs(th, 40.75, sg) * .8) + vec3(.3, .03, .42) * gs(th, 40.35, .26) * (1. - age);
    ins = smoothstep(40.7, 39.9, th) * exp(-(40.5 - th) / 5.) * .07;
    sec = vec3(gs(th, 50.7, .8), gs(th, 51.6, .8) * .85, gs(th, 52.5, .8) * .8) * .14;
    c = (mix(pri, vec3(dot(pri, vec3(.4))), .3 * age) * (.62 + .75 * fresh) * (1. - .42 * age) * wsp * str + ins + sec * (.5 + .6 * fresh)) * on * low * uBA; }
  gl_FragColor = vec4(c, 1.); }`;
  /* Bladene: ekte blader (ginkgo-vifter) som tumler, ikke prikker. Banen regnes fra tiden: farten dør i lufta (uDrag), de daler med en fast fart og slingrer. */
  const LEAFV = `attribute vec3 aP, aV; attribute vec4 aS; uniform float uT0, uG, uDrag, uLoop; varying vec3 vW; varying float vS, vA; varying vec3 vNn;
uniform float uTime;
mat3 rot(vec3 a, float x){ float c = cos(x), s = sin(x), o = 1. - c; return mat3(o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s, o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s, o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c); }
void main(){ float a = uTime - uT0 - aS.y; if (uLoop > .5) a = mod(a, aS.z); vS = aS.x; vA = 0.;
  if (a < 0. || a > aS.z) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float k = (1. - exp(-uDrag * a)) / uDrag; vec3 c = aP + aV * k; c.y -= uG * (a - k) / uDrag;
  float sl = min(a, 1.2) / 1.2; c.x += sin(a * (2.1 + aS.x * 2.3) + aS.x * 40.) * .4 * sl; c.z += cos(a * (1.6 + aS.x * 1.7) + aS.x * 17.) * .35 * sl;
  float gnd = .05 + aS.x * .06, dn = step(c.y, gnd); c.y = max(c.y, gnd);
  vec3 ax = normalize(vec3(sin(aS.x * 91.), .4 + cos(aS.x * 53.), sin(aS.x * 17. + 1.))); float sp = (2.5 + 7. * fract(aS.x * 7.3));
  mat3 R = rot(ax, a * sp + aS.x * 6.28); vec3 p = mix(R * position, vec3(position.x, 0., position.y), dn) * aS.w; vNn = mix(R * vec3(0., 0., 1.), vec3(0., 1., 0.), dn);
  vec4 w = vec4(c + p, 1.); vW = w.xyz; vA = smoothstep(0., .15, a) * (1. - smoothstep(aS.z - 1.2, aS.z, a));
  gl_Position = projectionMatrix * viewMatrix * w; }`;
  const LEAFF = `varying vec3 vW, vNn; varying float vS, vA; uniform float uLA;
${CO}
void main(){ float q = fract(vS * 13.7); vec3 col = q < .5 ? mix(vec3(.98, .74, .12), vec3(1., .88, .34), fract(vS * 5.1)) : q < .8 ? vec3(.95, .5, .12) : vec3(.84, .22, .09);
  float f = abs(dot(normalize(vNn), uKey)); vec3 c = col * mix(uShC * 1.4 + .1, uKeyC, step(.35, f) * .6 + .4);
  float nr = smoothstep(.9, 2.2, length(cameraPosition - vW)); float a = vA * uLA * nr; if (a < .02) discard;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)) * a, a); }`;

  /* Runde 2 ('gblad' gir konfettien): bladene i lufta er små blader med form (vifte eller stjerne, klippet i kortet), to sider (lys overside, blek underside, lys gjennom
     bladet mot sola), og de strekkes langs farten mens de går fort (uskarphet i bevegelsen) og tumler når farten dør. Banen som før: farten dør i lufta, de daler og slingrer. */
  const LEAF2V = `attribute vec3 aP, aV; attribute vec4 aS; uniform float uT0, uG, uDrag, uLoop; varying vec3 vW, vNn; varying float vS, vA; varying vec2 vUv;
uniform float uTime;
mat3 rot(vec3 a, float x){ float c = cos(x), s = sin(x), o = 1. - c; return mat3(o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s, o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s, o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c); }
void main(){ float a = uTime - uT0 - aS.y; if (uLoop > .5) a = mod(a, aS.z); vS = aS.x; vA = 0.; vUv = position.xy * 2.;
  if (a < 0. || a > aS.z) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float e = exp(-uDrag * a), k = (1. - e) / uDrag; vec3 c = aP + aV * k; c.y -= uG * (a - k) / uDrag; vec3 vel = aV * e - vec3(0., uG * (1. - e) / uDrag, 0.);
  float sl = min(a, 1.2) / 1.2; c.x += sin(a * (2.1 + aS.x * 2.3) + aS.x * 40.) * .4 * sl; c.z += cos(a * (1.6 + aS.x * 1.7) + aS.x * 17.) * .35 * sl;
  float gnd = .04 + aS.x * .05, dn = step(c.y, gnd); c.y = max(c.y, gnd);
  vec3 ax = normalize(vec3(sin(aS.x * 91.), .4 + cos(aS.x * 53.), sin(aS.x * 17. + 1.))); float sp = 2.5 + 7. * fract(aS.x * 7.3), spd = length(vel) * (1. - dn);
  mat3 R = rot(ax, a * sp + aS.x * 6.28); vec3 p = mix(R * vec3(position.xy, 0.), vec3(position.x, 0., position.y), dn) * aS.w; vNn = mix(R * vec3(0., 0., 1.), vec3(0., 1., 0.), dn);
  float st = smoothstep(5., 16., spd); p += normalize(vel + vec3(0., 1e-4, 0.)) * position.y * min(spd * .022, 1.1) * st;   /* strukket langs farten */
  vec4 w = vec4(c + p, 1.); vW = w.xyz; vA = smoothstep(0., .12, a) * (1. - smoothstep(aS.z - 1.4, aS.z, a)) * (1. - .45 * st);
  gl_Position = projectionMatrix * viewMatrix * w; }`;
  const LEAF2F = `varying vec3 vW, vNn; varying float vS, vA; varying vec2 vUv; uniform float uLA;
${CO}
void main(){ float q = fract(vS * 13.7), la = vUv.y, lb = vUv.x, leaf;
  if (q < .62) leaf = step(-.85, la) * step(la, .9 - lb * lb * .9) * step(abs(lb), .12 + .5 * (la + .85)); else leaf = step(length(vUv), .95 * (.5 + .5 * abs(cos(2.5 * atan(lb, la + .1)))));
  if (leaf < .5) discard;
  vec3 col = q < .45 ? mix(vec3(.86, .6, .08), vec3(1., .84, .28), fract(vS * 5.1)) : q < .62 ? vec3(.7, .52, .16) : q < .86 ? mix(vec3(.6, .13, .05), vec3(.94, .42, .1), fract(vS * 3.3)) : vec3(.36, .24, .13);
  vec3 N = normalize(vNn), V = normalize(cameraPosition - vW); float side = dot(N, V) < 0. ? -1. : 1., f = dot(N * side, normalize(uKey));
  vec3 c = col * mix(uShC * 1.3 + .08, uKeyC, step(.1, f) * .7 + .3) * (.78 + .22 * smoothstep(.95, .3, abs(lb)));
  c += col * uKeyC * .5 * pow(max(dot(-V, normalize(uKey)), 0.), 2.) * step(f, .1);   /* lyset gjennom bladet */
  float nr = smoothstep(.5, 1.6, length(cameraPosition - vW)); float a = vA * uLA * nr; if (a < .03) discard;
  gl_FragColor = vec4(mix(c, uFogC, fogK(vW)) * a, a); }`;

  /* Runde 2 ('gild' gir filmen uten ild): Ho-Oh er en ildfugl, og ilden vises bare der han bruker kraften og kilden synes (Jazz 8.12: «Flamme dersom han skyter flamme»).
     GLØR: avlange streker langs farten som kjøles fra gult til rødt og slokner (ild_royk.md 19–22), sluppet fra vingene i kraftslagene og fra Sacred Fire. Banen regnes
     fra tiden (farten dør i lufta, så daler de). FLAMMER: tunger med form og mørke mellomrom (støy i kortet), gull i kjernen, oransje og dyp rød ytterst, lagt i lag. */
  const EMBV = `attribute vec3 aP, aV; attribute vec4 aS; uniform float uG, uDrag, uLen; varying float vA, vK; varying vec2 vUv;
uniform float uTime;
void main(){ float a = uTime - aS.y; vUv = position.xy * 2.; vA = 0.; vK = 0.; if (a < 0. || a > aS.z) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float e = exp(-uDrag * a), k = (1. - e) / uDrag; vec3 c = aP + aV * k; c.y -= uG * (a - k) / uDrag; vec3 vel = aV * e - vec3(0., uG * (1. - e) / uDrag, 0.);
  float sl = min(a, 1.); c.x += sin(a * 3.1 + aS.x * 40.) * .22 * sl; c.z += cos(a * 2.3 + aS.x * 17.) * .22 * sl;
  vec4 mv = viewMatrix * vec4(c, 1.); vec3 vv = mat3(viewMatrix) * vel; vec2 d = normalize(vv.xy + vec2(1e-4, 2e-4)); vK = a / aS.z; float sz = aS.w * (1. - .55 * vK), ln = sz * (1. + min(length(vv.xy) * uLen, 9.));
  mv.xy += d * position.y * ln + vec2(-d.y, d.x) * position.x * sz; vA = smoothstep(0., .04, a) * (1. - smoothstep(.7, 1., vK)); gl_Position = projectionMatrix * mv; }`;
  const EMBF = `varying float vA, vK; varying vec2 vUv; uniform float uA;
void main(){ float d = length(vUv), core = smoothstep(1., .15, d); vec3 c = mix(vec3(1., .9, .55), vec3(1., .52, .1), smoothstep(0., .3, vK)); c = mix(c, vec3(.62, .1, .03), smoothstep(.3, .85, vK));
  gl_FragColor = vec4(c * core * vA * uA, 1.); }`;
  const FLAV = `attribute vec3 aP, aV; attribute vec4 aS; uniform float uDrag; varying float vA, vK, vSd; varying vec2 vUv;
uniform float uTime;
void main(){ float a = uTime - aS.y; vUv = position.xy * 2.; vA = 0.; vK = 0.; vSd = aS.x; if (a < 0. || a > aS.z) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float e = exp(-uDrag * a), k = (1. - e) / uDrag; vec3 c = aP + aV * k; c.y += .9 * a * a; vK = a / aS.z;
  vec4 mv = viewMatrix * vec4(c, 1.); vec3 vv = mat3(viewMatrix) * (aV * e + vec3(0., 1.8 * a, 0.)); vec2 d = normalize(vv.xy + vec2(1e-4, 2e-4)); float sz = aS.w * (.5 + 1.15 * vK);
  mv.xy += d * position.y * sz * 1.5 + vec2(-d.y, d.x) * position.x * sz; vA = smoothstep(0., .08, vK) * (1. - smoothstep(.55, 1., vK)); gl_Position = projectionMatrix * mv; }`;
  const FLAF = `varying float vA, vK, vSd; varying vec2 vUv; uniform float uA;
${CO}
void main(){ float n = fbm(vUv * 1.6 + vec2(vSd * 31., vSd * 17. - uTime * 2.2)), r = length(vUv * vec2(1.25, .85)) + (n - .5) * .9; if (r > .95) discard;
  float h = 1. - smoothstep(.0, .95, r), hot = h * (1. - vK * .8); vec3 c = mix(vec3(.62, .12, .03), vec3(1., .46, .07), smoothstep(.08, .45, hot)); c = mix(c, vec3(1., .88, .42), smoothstep(.45, .85, hot));
  float a = vA * uA * smoothstep(.95, .55, r) * (1. - .5 * vK); gl_FragColor = vec4(c * a, a * (.25 + .5 * vK)); }`;

  /* ---------- Tårnet: sokkel, ni etasjer med brede takskjegg, gullkanter og oppbøyde hjørner, klokker under takskjeggene, lyset i hver etasje, og spiret ---------- */
  const tower = (T, S) => { const G = new T.Group(); G.position.set(TW[0], 0, TW[2]); S.scene.add(G);
    const wood = lit('#5a1e16'), dark = lit('#2e1712'), plaster = lit('#b8a590'), tile = lit('#23262e', { flat: 1 }), stone = lit('#57545a', { flat: 1 });
    const gold = S.gold = K.shader(VSD, GOLDF, { uSky: K.uv(K.u3('#2a3050')) });
    const pod = new T.Mesh(new T.BoxGeometry(36, TB, 36), stone); pod.position.y = TB / 2; G.add(pod);
    for (let k = 0; k < 5; k++) { const st = new T.Mesh(new T.BoxGeometry(13, 0.6, 2.2), stone); st.position.set(0, k * 0.6 + 0.3, 18 + 4.4 - k * 0.9); G.add(st); }
    S.lamp = []; S.bells = [];
    for (let i = 0; i < NT; i++) { const w = tierW(i), y = tierY(i), hw = roofHW(i);
      const b = new T.Mesh(new T.BoxGeometry(w, BODY, w), i % 2 ? wood : plaster); b.position.y = y + BODY / 2; G.add(b);
      for (const [cx, cz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const pl = new T.Mesh(new T.BoxGeometry(0.6, BODY, 0.6), dark); pl.position.set(cx * (w / 2 - 0.1), y + BODY / 2, cz * (w / 2 - 0.1)); G.add(pl); }
      const rail = new T.Mesh(new T.BoxGeometry(w + 2.2, 0.35, w + 2.2), dark); rail.position.y = y + 0.18; G.add(rail);
      const gm = K.shader(VSD, GLOWF, { uC: K.uv(K.u3('#ffbe5c')), uA: K.uv(0) }, K.blend.add()), lb = new T.Mesh(new T.BoxGeometry(w + 0.14, 1.7, w + 0.14), gm); lb.position.y = y + 1.55; G.add(lb); S.lamp.push(gm);
      const rf = new T.Mesh(new T.CylinderGeometry(hw * 0.46 * Math.SQRT2, hw * Math.SQRT2, 1.6, 4, 1), tile); rf.rotation.y = PI / 4; rf.position.y = y + BODY + 0.8; G.add(rf);
      const tr = new T.Mesh(new T.CylinderGeometry(hw * Math.SQRT2 + 0.14, hw * Math.SQRT2 + 0.24, 0.3, 4, 1, true), gold); tr.rotation.y = PI / 4; tr.position.y = y + BODY + 0.1; G.add(tr);
      for (const [cx, cz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const hn = new T.Mesh(new T.ConeGeometry(0.34, 2.6, 5), gold); hn.position.set(cx * (hw + 0.5), y + BODY + 0.65, cz * (hw + 0.5)); hn.rotation.set(cz * 0.95, 0, -cx * 0.95); G.add(hn);
        const bg = new T.Group(); bg.position.set(cx * (hw - 0.2), y + BODY - 0.05, cz * (hw - 0.2)); const rod = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.8, 4), dark); rod.position.y = -0.4; bg.add(rod);
        const bl = new T.Mesh(new T.SphereGeometry(0.36, 10, 8), gold); bl.position.y = -0.95; bg.add(bl); G.add(bg); S.bells.push({ g: bg, j: i * 4 + (cx + 1) + (cz + 1) / 2, top: i === NT - 1 }); } }
    /* Klokkerekka under det øverste takskjegget på sørsiden (nærbildet ser østover langs den, mot daggryet): bronseklokker med kolv og en papirremse som fanger lufta. */
    const yt = tierY(NT - 1) + BODY, hwt = roofHW(NT - 1); S.cluster = []; S.bellY = yt; S.bellX = TW[0] - hwt + 0.55;
    for (let k = 0; k < 6; k++) { const bg = new T.Group(), ln = 0.55 + 0.3 * (k % 2) + 0.12 * rnd(k, 3); bg.position.set(-hwt + 0.55, yt - 0.02, -2.6 + k * 1.25);
      const rod = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, ln, 4), dark); rod.position.y = -ln / 2; bg.add(rod);
      const bl = new T.Mesh(new T.CylinderGeometry(0.12, 0.3, 0.46, 10, 1), gold); bl.position.y = -ln - 0.23; bg.add(bl);
      const cap = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), gold); cap.position.y = -ln - 0.02; bg.add(cap);
      const cl = new T.Group(); cl.position.y = -ln - 0.2; const cr = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.62, 4), dark); cr.position.y = -0.31; cl.add(cr);
      const pp = new T.Mesh(new T.PlaneGeometry(0.2, 0.62), lit('#e8dcc0')); pp.material.side = T.DoubleSide; pp.position.y = -0.92; pp.rotation.y = 0.5 + k; cl.add(pp); bg.add(cl); G.add(bg); S.cluster.push({ g: bg, cl }); }
    const pole = new T.Mesh(new T.CylinderGeometry(0.22, 0.34, 11, 8), gold); pole.position.y = TOPY + 5.5; G.add(pole);
    for (let k = 0; k < 9; k++) { const r = new T.Mesh(new T.TorusGeometry(1.0 - k * 0.06, 0.13, 6, 16), gold); r.rotation.x = PI / 2; r.position.y = TOPY + 1.3 + k * 0.9; G.add(r); }
    const ju = new T.Mesh(new T.SphereGeometry(0.62, 12, 10), gold); ju.position.y = TOPY + 11.4; G.add(ju);
    return G; };

  /* ---------- Byen (hus med valmtak), steinlyktene langs veien, trærne og åsene ---------- */
  const clear = (x, z) => { const dx = x - TW[0], dz = z - TW[2]; if (max(abs(dx), abs(dz)) < 34) return true;   /* tunet rundt tårnet */
    const px = TW[0] - CB[0], pz = TW[2] - CB[2], l = hyp(px, pz), u = ((x - CB[0]) * px + (z - CB[2]) * pz) / l, v = abs((x - CB[0]) * pz - (z - CB[2]) * px) / l; if (u > -45 && u < l && v < 11) return true;   /* veien */
    return hyp(x + 2, z - 12) < 33; };                                                 /* plassen */
  /* Åpent der kameraene på plassen ser: ingenting høyt nærmere enn 70 m i kampens bilde (og aldri noe smalt og loddrett rett under ham), og fritt der han kommer inn. */
  const open = (x, z) => { const dx = x - CB[0], dz = CB[2] - z, d = hyp(dx, dz), az = Math.atan2(dx, dz); if (d < 24) return true; if (dz > 0 && d < 74 && az > -68 * RAD && az < 52 * RAD) return true;
    return hyp(x - 44, z + 47) < 20 || hyp(x - 24, z + 30) < 20; };
  const town = (T, S) => { const n = 170, wall = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), GM('by') ? lit('#8a8078', { flat: 1 }) : K.shader(VSI, HOUSEF, { uC: K.uv(K.u3('#a39a8c')) }), n), roof = new T.InstancedMesh(new T.ConeGeometry(0.8, 1, 4), lit('#22252e', { flat: 1, inst: 1 }), n), base = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), lit('#3a2620', { flat: 1, inst: 1 }), n), o = new T.Object3D(); let k = 0;
    for (let i = 0; k < n && i < 1400; i++) { const x = (rnd(i, 71) - 0.5) * 640, z = -520 + rnd(i, 72) * 640, w = 7 + rnd(i, 73) * 7, h = 3.2 + rnd(i, 74) * 2.6;
      if (clear(x, z) || open(x, z) || hyp(x - H[0], z - H[2]) < 40) continue;
      const ry = floor(rnd(i, 75) * 2) * PI / 2 + (rnd(i, 76) - 0.5) * 0.2; o.position.set(x, h / 2, z); o.rotation.set(0, ry, 0); o.scale.set(w, h, w * 0.72); o.updateMatrix(); wall.setMatrixAt(k, o.matrix);
      o.position.set(x, 0.5, z); o.scale.set(w * 1.02, 1, w * 0.74); o.updateMatrix(); base.setMatrixAt(k, o.matrix);
      o.position.set(x, h + 1.5, z); o.rotation.set(0, ry + PI / 4, 0); o.scale.set(w * 1.0, 3.0, w * 0.82); o.updateMatrix(); roof.setMatrixAt(k, o.matrix); k++; }
    wall.count = roof.count = base.count = k; wall.frustumCulled = roof.frustumCulled = base.frustumCulled = false; S.scene.add(wall); S.scene.add(roof); S.scene.add(base);
    /* steinlyktene langs veien (i menneskestørrelse, 2 m) */
    const st = lit('#6a6870', { flat: 1 }), px = TW[0] - CB[0], pz = TW[2] - CB[2], l = hyp(px, pz), ux = px / l, uz = pz / l;
    S.lanM = K.shader(VSD, GLOWF, { uC: K.uv(K.u3('#ffb45a')), uA: K.uv(0) }, K.blend.add());   /* lyset i lyktene (små flammer står nesten rolig) */
    for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const u = 30 + i * 9.5, x = CB[0] + ux * u - uz * sd * 6.8, z = CB[2] + uz * u + ux * sd * 6.8, G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = Math.atan2(ux, uz);
      const a = new T.Mesh(new T.BoxGeometry(0.34, 1.3, 0.34), st); a.position.y = 0.65; G.add(a); const c = new T.Mesh(new T.BoxGeometry(0.72, 0.5, 0.72), st); c.position.y = 1.5; G.add(c);
      const r = new T.Mesh(new T.ConeGeometry(0.72, 0.42, 4), st); r.rotation.y = PI / 4; r.position.y = 1.96; G.add(r); const lg = new T.Mesh(new T.BoxGeometry(0.8, 0.34, 0.8), S.lanM); lg.position.y = 1.5; G.add(lg); const f = new T.Mesh(new T.BoxGeometry(0.6, 0.16, 0.6), st); f.position.y = 0.08; G.add(f); S.scene.add(G); }
    /* åsene rundt: store former i dis */
    const mm = K.rockMat({ a: '#272b42', b: '#585a78', lv: 0, hot: 0, far: 1, top: 0.6, tint: [0.2, 0.2, 0.3], sm: 0.8 });
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + (rnd(i, 81) - 0.5) * 0.2, r = 720 + rnd(i, 82) * 260, R = 80 + rnd(i, 83) * 80, mt = K.boulder(R, 100 + i, { sy: 0.42 + rnd(i, 84) * 0.34, j: 0.35, mat: mm }); mt.position.set(sin(a) * r, -R * 0.4, cos(a) * r); S.scene.add(mt); } };
  const trees = (T, S, lifeU) => { const L = [];
    /* alleen langs veien (ginkgo, lave nær plassen), lunden rundt tunet, og resten av dalen */
    const px = TW[0] - CB[0], pz = TW[2] - CB[2], l = hyp(px, pz), ux = px / l, uz = pz / l;
    for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const u = 52 + i * 8.5 + rnd(i, sd + 5) * 2, v = sd * (15 + rnd(i, sd + 3) * 4); if (u > l - 30) continue; L.push([CB[0] + ux * u - uz * v, CB[2] + uz * u + ux * v, i % 4 === 0 ? 1 : 0, 8.5 + rnd(i, sd + 7) * 3]); }
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 42 + rnd(i, 9) * 9, x = TW[0] + cos(a) * r, z = TW[2] + sin(a) * r; if (clear(x, z)) continue; L.push([x, z, i % 3 === 1 ? 1 : 0, 11 + rnd(i, 10) * 5]); }
    for (let i = 0; i < 620; i++) { const x = (rnd(i, 21) - 0.5) * 700, z = -560 + rnd(i, 22) * 690; if (clear(x, z) || open(x, z)) continue; L.push([x, z, rnd(i, 23) < 0.24 ? 1 : 0, 7 + rnd(i, 24) * 7]); }
    const NQ = 3, lov = !GM('tre'), cm = K.shader(TREEV, lov ? COREF : TREEF, lifeU), crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), cm, L.length * NQ), trunks = new T.InstancedMesh(new T.CylinderGeometry(lov ? 0.2 : 0.22, lov ? 0.5 : 0.42, 1, 5), lit('#241a16', { inst: 1 }), L.length), o = new T.Object3D();
    const aK = new Float32Array(L.length * NQ * 2), CP = [], CN = [], CS = [], CT = [], ck = lov ? 0.52 : 1;
    L.forEach(([x, z, kind, h], i) => { o.position.set(x, h * 0.28, z); o.rotation.set(0, 0, 0); o.scale.set(1, h * 0.56, 1); o.updateMatrix(); trunks.setMatrixAt(i, o.matrix);
      const near = hyp(x - CB[0], z - CB[2]) < 210 || hyp(x - 60, z + 84) < 125, nc = near ? 18 : 7;   /* løvkort per klump: tett der kameraene står nær, få og store langt unna */
      for (let q = 0; q < NQ; q++) { const s = (kind ? h * 0.4 : h * 0.3) * (q === 2 ? 0.72 : 1), a = rnd(i, 40 + q) * TAU, r = q ? h * (kind ? 0.2 : 0.1) : 0;
        const cx = x + cos(a) * r, cy = h * (kind ? 0.66 : 0.6) + (q === 1 ? h * (kind ? 0.1 : 0.24) : q === 2 ? -h * 0.03 : 0), cz = z + sin(a) * r, rx = s * (kind ? 1.05 : 0.82), ry = s * (kind ? 0.78 : 1.3 - q * 0.3);
        o.position.set(cx, cy, cz); o.rotation.set(rnd(i, 31 + q), rnd(i, 32 + q) * 3, 0);
        o.scale.set(rx * ck, ry * ck, rx * ck); o.updateMatrix(); crowns.setMatrixAt(i * NQ + q, o.matrix); aK.set([kind, rnd(i, 33 + q)], (i * NQ + q) * 2);
        if (lov) for (let c = 0; c < nc; c++) { const sd = i * 131 + q * 17 + c, u1 = rnd(sd, 61) * 1.72 - 0.72, ph = rnd(sd, 62) * TAU, rr = Math.sqrt(max(0, 1 - u1 * u1)), d = [rr * cos(ph), u1, rr * sin(ph)], ro = 0.7 + 0.36 * rnd(sd, 63);
          CP.push(cx + d[0] * rx * ro, cy + d[1] * ry * ro, cz + d[2] * rx * ro); CN.push(d[0], d[1], d[2]); CS.push((near ? 0.62 : 1.0) * s * (0.8 + 0.4 * rnd(sd, 64)), rnd(sd, 65), kind, ro); CT.push(x, z); } } });
    crowns.geometry.setAttribute('aK', new T.InstancedBufferAttribute(aK, 2)); crowns.frustumCulled = trunks.frustumCulled = false; S.scene.add(crowns); S.scene.add(trunks);
    if (lov) { const g = new T.PlaneGeometry(1, 1), n = CS.length / 4; g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(CP), 3)); g.setAttribute('aN', new T.InstancedBufferAttribute(new Float32Array(CN), 3));
      g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(CS), 4)); g.setAttribute('aT', new T.InstancedBufferAttribute(new Float32Array(CT), 2));
      const m = new T.InstancedMesh(g, K.shader(CARDV, CARDF, lifeU), n); m.frustumCulled = false; S.scene.add(m); S.cards = m; }
    return L; };
  /* Bladene som et sett: n blader med init(i) → { p, v, s (frø), b (forsinkelse), l (levetid), z (størrelse) }. */
  const leaves = (T, n, init, o) => { const sh = [0, 0, 0.5, 0.5, 0.42, 1, 0, 0, 0.42, 1, -0.42, 1, 0, 0, -0.42, 1, -0.5, 0.5], pos = []; for (let i = 0; i < 9; i++) pos.push(sh[i * 2], sh[i * 2 + 1] - 0.5, 0);   /* en ginkgo-vifte */
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    const P = new Float32Array(n * 3), V = new Float32Array(n * 3), Sd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const q = init(i); P.set(q.p, i * 3); V.set(q.v, i * 3); Sd.set([q.s == null ? rnd(i, 77) : q.s, q.b || 0, q.l || 4, q.z || 0.3], i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4));
    if (!GM('blad')) { const g2 = new T.PlaneGeometry(1, 1); g2.setAttribute('aP', g.getAttribute('aP')); g2.setAttribute('aV', g.getAttribute('aV')); g2.setAttribute('aS', g.getAttribute('aS'));
      const m2 = new T.InstancedMesh(g2, K.shader(LEAF2V, LEAF2F, { uT0: K.uv(o.t0 == null ? 0 : o.t0), uG: K.uv(o.g == null ? 1.6 : o.g), uDrag: K.uv(o.drag || 1.1), uLoop: K.uv(o.loop ? 1 : 0), uLA: K.uv(o.a == null ? 1 : o.a) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })), n); m2.frustumCulled = false; return m2; }
    const m = new T.InstancedMesh(g, K.shader(LEAFV, LEAFF, { uT0: K.uv(o.t0 == null ? 0 : o.t0), uG: K.uv(o.g == null ? 1.6 : o.g), uDrag: K.uv(o.drag || 1.1), uLoop: K.uv(o.loop ? 1 : 0), uLA: K.uv(o.a == null ? 1 : o.a) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })), n);
    m.frustumCulled = false; return m; };

  const SF = { t0: 33.5, t1: 34.3, t2: 34.62, tg: [-6, 0.4, -3] };   /* Sacred Fire: lyset vokser, kula går, og nedslaget (stedet er der din Pokémon står i kampen) */
  const SFE = t => sm5(seg(t, SF.t2, SF.t2 + 0.16)) * (1 - sm5(seg(t, SF.t2 + 1.1, SF.t2 + 1.9)));   /* ilden på plassen: opp på 0,16 s, står, og lyset renner ut */
  const sparks = (T, L, o) => { const n = L.length, g = new T.PlaneGeometry(1, 1), P = new Float32Array(n * 3), V = new Float32Array(n * 3), Sd = new Float32Array(n * 4);
    L.forEach((q, i) => { P.set(q.p, i * 3); V.set(q.v, i * 3); Sd.set([rnd(i, 177), q.b, q.l, q.z], i * 4); });
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('aV', new T.InstancedBufferAttribute(V, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(Sd, 4));
    const m = new T.InstancedMesh(g, o.flame ? K.shader(FLAV, FLAF, { uDrag: K.uv(o.drag || 1.6), uA: K.uv(1) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })) : K.shader(EMBV, EMBF, { uG: K.uv(o.g == null ? 2.2 : o.g), uDrag: K.uv(o.drag || 2.4), uLen: K.uv(o.len == null ? 0.05 : o.len), uA: K.uv(1) }, Object.assign(K.blend.add(), { side: T.DoubleSide })), n);
    m.frustumCulled = false; m.renderOrder = 4; return m; };
  /* Skyggen hans på bakken og tåka (langs solstrålen), og sporet livet følger. */
  const shadowAt = t => { const p = path(t), l = max(0, p[1] - 6) / -AS[1]; return [p[0] + AS[0] * l, p[2] + AS[2] * l]; };
  const lifePts = T => { const L = [];
    const nb = NB(), at = sg => nb ? splP(sg) : path(sg), sh = sg => { const p = at(sg), l = max(0, p[1] - 6) / -AS[1]; return [p[0] + AS[0] * l, p[2] + AS[2] * l]; }, tm = sg => nb ? TSG(sg) : sg;   /* sg: stedet på banen */
    for (let i = 0; i < 26; i++) { const t = mix(Q.draw + 0.8, 28.3, i / 25), s = sh(t); L.push(new T.Vector4(s[0], s[1], tm(t) + 0.05, 46)); }     /* der skyggen har gått */
    for (let i = 0; i < 18; i++) { const t = mix(27.4, 31.2, i / 17), p = at(t); L.push(new T.Vector4(p[0], p[2], tm(t) + 0.1, 30)); }                   /* der han flyr lavt */
    return L; };

  /* ---------- Stedet (filmen og arenaen bygger det samme): bakken, tårnet, byen, trærne, tåka i dalen og kula regnbuen tegnes på ---------- */
  const stage = (K, T, all) => { const S = { scene: new T.Scene(), figs: [] }; S.T = T;
    S.lifeU = { uLp: K.uv(lifePts(T)), uLR: K.uv(new T.Vector4(H[0], H[2] + 4, Q.brake, 0)), uSway: K.uv(0.3), uAll: K.uv(all ? 1 : 0) };
    { const px = TW[0] - CB[0], pz = TW[2] - CB[2], l = hyp(px, pz); S.grU = Object.assign({ uTw: K.uv(new T.Vector2(TW[0], TW[2])), uPa: K.uv(new T.Vector4(CB[0], CB[2], px / l, pz / l)), uPl: K.uv(l), uWet: K.uv(1), uLan: K.uv(0), uSh: K.uv(new T.Vector4(0, 0, 8, 0)), uFi: K.uv(new T.Vector4(0, 0, 9, 0)) }, S.lifeU); }
    const gr = new T.Mesh(new T.PlaneGeometry(3000, 3000, 1, 1).rotateX(-PI / 2), K.shader(VSD, GRF, S.grU)); S.scene.add(gr);
    tower(T, S); town(T, S); S.treeL = trees(T, S, S.lifeU);
    S.mistM = K.shader(VSD, MISTF, { uMA: K.uv(0.8), uNy: K.uv(GM('taake') ? 0 : 1), uTr: K.uv([0, 1, 2, 3, 4, 5, 6, 7].map(() => new T.Vector4(0, 0, 1, 0))) }, Object.assign(K.blend.soft(), { side: T.DoubleSide })); const mp = new T.Mesh(new T.PlaneGeometry(1600, 1600, 1, 1).rotateX(-PI / 2), S.mistM); mp.position.set(TW[0], 6, TW[2] - 60); mp.renderOrder = 3; S.scene.add(mp);
    S.bowU = { uAS: K.uv(new T.Vector3(AS[0], AS[1], AS[2])), uBU: K.uv(new T.Vector3(UU[0], UU[1], UU[2])), uBW: K.uv(new T.Vector3(WW[0], WW[1], WW[2])), uPh: K.uv(new T.Vector4(400, 400, 0, 0)), uBA: K.uv(0), uNy: K.uv(GM('bue') ? 0 : 1) };
    S.bow = new T.Mesh(new T.SphereGeometry(330, 64, 32), K.shader(BOWV, BOWF, S.bowU, Object.assign(K.blend.add(), { side: T.DoubleSide }))); S.bow.frustumCulled = false; S.bow.renderOrder = 2; S.scene.add(S.bow);
    S.fall = leaves(T, 500, i => { const tr = S.treeL[floor(rnd(i, 51) * min(S.treeL.length, 120))], a = rnd(i, 52) * TAU, r = rnd(i, 53) * tr[3] * 0.35; return { p: [tr[0] + cos(a) * r, tr[3] * (0.5 + 0.4 * rnd(i, 54)), tr[1] + sin(a) * r], v: [0.5 + rnd(i, 55) * 0.8, -0.2, 0.3 + rnd(i, 56) * 0.5], b: rnd(i, 57) * 9, l: 9, z: GM('blad') ? 0.3 + rnd(i, 58) * 0.2 : 0.2 + rnd(i, 58) * 0.16 }; }, { t0: 0, g: 1.5, drag: 1.2, loop: 1, a: 0 }); S.scene.add(S.fall);
    return S; };
  /* Lyset på stedet: k = 0 natt (blått og grått), 1 dag (gyllen time: varm nøkkel, blåfiolette skygger; hellig_lys.md 27). sd = retningen mot sola. */
  const light = (S, k, sd, day) => { const U = K.U();
    U.uKey.value.set(sd[0], max(sd[1], 0.18) + mix(0.5, 0.12, k), sd[2]).normalize();
    U.uKeyC.value.setRGB(mix(0.36, 1.06, k), mix(0.44, 0.86, k), mix(0.66, 0.58, k)); U.uShC.value.setRGB(mix(0.09, 0.3, k), mix(0.11, 0.27, k), mix(0.2, 0.42, k));
    U.uRim.value.set(sd[0], 0.25, sd[2]).normalize(); U.uRimC.value.setRGB(1, mix(0.72, 0.86, k), mix(0.6, 0.5, k)); U.uRimK.value = 0.35 + 0.65 * k; U.uGlow.value = 0;
    U.uFog.value.set(70, mix(520, 1000, k), mix(0.86, 0.6, k)); U.uFogC.value.setRGB(mix(0.2, 0.86, k), mix(0.24, 0.72, k), mix(0.36, 0.66, k));
    if (day) U.uFogC.value.setRGB(0.66, 0.68, 0.8);
    S.gold.uniforms.uSky.value.setRGB(mix(0.14, 1.0, k), mix(0.18, 0.84, k), mix(0.34, 0.62, k)); };

  /* ---------- Filmen ---------- */
  /* Til verktøyene (gjør ingenting i appen): G3D.dbg250 = { cam: [dx, dy, dz, fov] } er et kamera som følger ham i verdens akser, { rel: [fram, opp, side, fov] } i kroppens. */
  const dbgCam = (S, t) => { const d = G3D.dbg250, q = S.q; if (!d || !q) return; const P = q.P, r = d.rel, l = new S.T.Vector3().crossVectors(q.u, q.f);
    const c = r ? [P.x + q.f.x * r[0] + q.u.x * r[1] + l.x * r[2], P.y + q.f.y * r[0] + q.u.y * r[1] + l.y * r[2], P.z + q.f.z * r[0] + q.u.z * r[1] + l.z * r[2]] : [P.x + d.cam[0], P.y + d.cam[1], P.z + d.cam[2]];
    K.cam(c[0], c[1], c[2], P.x, P.y, P.z, (r || d.cam)[3] || 30); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0; S.post.ink = 1; };
  const wrapShots = L => L.map(([t0, fn]) => [t0, (S, u, a, t) => { fn(S, u, a, t); dbgCam(S, t); }]);
  const CAM8 = X.follow(t => { const p = pathK(t + 0.2, 2); return [1 + 0.8 * (t - Q.low), 2.6, 8, p[0], p[1] - 2.2, p[2]]; }, { f: 1.5, z: 0.85, t0: Q.low, mf: 1 });   /* siktet følger ham med en fjær (målfart) */
  /* Runde 2, klipp 6 ('gtele' gir det gamle, vide bildet der han var 19–31 px): en lang linse fra plassen følger ham opp kjeglen, så de tunge slagene i stigningen leses
     (spennet rundt 180 px), og buen vokser fram rett bak ham (den har ingen parallakse). Mot toppen zoomer linsa ut til det gamle sluttbildet: buen han har tegnet, over tårnet. */
  const C6T = X.follow(t => pathK(t + 0.15, 0), { f: 1.3, z: 0.9, t0: Q.draw, mf: 1 });
  const F7 = 30;   /* linsa i bildet fra sola */
  const ZOOM = X.follow(x => x < Q.roar ? 0 : 1, { f: 1.4, z: 0.55, t0: Q.roar - 0.5 });   /* linsa dytter inn i brølet (rundt 6 %) */
  const BED = 'sfx/natur/hooh_intro.mp3', iPakken = f => { try { const m = typeof PACK !== 'undefined' && PACK.man; return !!(m && m.sfx) && Object.values(m.sfx).indexOf(f) >= 0; } catch (_) { return false; } };
  G3D.def('c3:250', {
    len: LEN, hold: 1, R: Q.roar, at: 44.0, mus: { song: 'Dance of Ecruteak', auto: 43.4, next: { fade: 0.6, gap: 0.4, at: 0, hit: 0.9 }, get bed() { return !GM('lyd') && iPakken(BED) ? BED : ''; } },   /* runde 2: lydsengen (work/raids3d/ho-oh/lyd/bed.py; 'glyd' gir filmen uten) */
    fig: 2, models: ['hooh'], edge: null, env: { rim: '#ffd890', glow: '#000000', fog: '#8a8fae', glowH: 1, ink: '#2a1208' },
    make(K, T) { const S = stage(K, T, 0);
      const gl = K.model('hooh'); if (!gl) throw new Error('hooh.glb mangler i pakken');
      const g = S.gr = K.figure(gl, { map: { Jaw: 'Jaw1' } }); g.root.scale.setScalar(SC);
      /* Glansen i fjærene: strukturfarge fra tynne lag (d 300 nm, n 1,56: oransje rett forfra, grønt ved 60°, cyan ved 80°), regnet fra N · H, så den følger sola og kameraet
         og skifter når vingene dreier (aldri på en klokke). Den erstatter bare lys- og mellomtonen (tonene står), ligger på vingene og halen og aldri i hodet, og har et
         retningsbestemt blink (uIri.y). Artens egne materialer: figurens skyggelegger får et ledd til her, ikke i motoren. */
      S.iri = K.uv(new T.Vector3(0, 0, 0));
      for (const k in g.mats) { const m = g.mats[k]; if (!m.fragmentShader || m.fragmentShader.indexOf('vec3 col = base * lit;') < 0) continue; m.uniforms.uIri = S.iri;
        m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec3 uIri;\nvoid main(){').replace('vec3 col = base * lit;', `vec3 col = base * lit;
  if (uIri.x > 0.) { vec3 Hh = normalize(normalize(uKey) + V); float ci = abs(dot(N, Hh)), ct = sqrt(1. - (1. - ci * ci) / 2.4336), dd = 300. * (1. + .09 * sin(vO.x * 5.3 + vO.z * 3.7));
    vec3 tf = .5 - .5 * cos(12.566 * 1.56 * dd * ct / vec3(650., 530., 450.));
    float fm = clamp(max(smoothstep(1.1, 2.2, abs(vO.x)), smoothstep(-1.3, -2.4, vO.z)) * (1. - smoothstep(3.3, 3.9, vO.z)), 0., 1.) * step(.5, tn);
    col = mix(col, (tf * .85 + .2 * base) * lit, fm * uIri.x * (.55 + .45 * step(.75, tn)));
    col += tf * pow(ci, 28.) * fm * uIri.y; }`); m.needsUpdate = true; } S.scene.add(g.root); S.figs.push(g); const bd = S.bd = X.fly(g, BIRD);
      /* Stillingene (per ledd, radianer: fw fram i vingeplanet, di over det, tw vridning), fra modellens eget glid (rest). */
      { const R0 = bd.poses.rest, mk = (fw, di, tw) => ({ fw: R0.fw.map((v, i) => v + fw[i] * RAD), di: R0.di.map((v, i) => v + di[i] * RAD), tw: (tw || [0, 0, 0, 0, 0]).map(v => v * RAD) });
        bd.poses.brake = mk([16, 20, 14, 8, 4], [10, 8, 2, -4, -6], [0, 3, 6, 9, 12]);          /* bremsen: vingene ført fram og spredt helt ut, litt kuppet */
        bd.poses.mant = mk([-8, -12, -6, -10, -14], [26, 34, 40, 40, 36], [0, -4, -8, -10, -12]);   /* forvarselet: vingene opp og litt bak */
        bd.poses.breath = mk([4, 10, 10, 4, 0], [-8, -16, -22, -24, -22], [0, 3, 6, 9, 10]);   /* pusten: vingene samles ned og fram rundt kroppen (forvarselet) */
        bd.poses.open = mk([0, 4, 6, 4, 0], [-8, 14, 34, 62, 76], [0, -2, -4, -6, -8]);             /* visningen: vingene i en høy, vid V */
        /* Bevegelsen (Opus 2.12): de nye stillingene fra referansene i fanart/ho-oh (posearket: work/raids3d/ho-oh/bevegelse/) */
        bd.poses.hiU = mk([8, 18, 36, 46, 40], [6, 8, 10, 6, 2], [0, -6, -10, -14, -18]);            /* toppen av det første slaget: vingene høyt i en U, fingrene ut (fanart/ho-oh) */
        bd.poses.loW = mk([-12, -38, -44, -52, -46], [-8, -15, -20, -22, -20], [0, 8, 12, 16, 18]);  /* bunnen av slaget: vingene under vannrett og litt fram, forkanten ned */
        bd.poses.hang = mk([0, -10, -8, -8, 0], [-2, -4, -5, -6, -4], [0, 0, -2, -4, -6]);          /* han henger: hele spennet, spissene litt opp */
        bd.poses.brkUp = mk([0, 6, 10, 8, 4], [12, 26, 32, 34, 30], [0, -6, -10, -14, -18]);       /* oppspillet til bremsen: vingene opp og bak, spredt, fjærene åpne */
        bd.poses.brake2 = mk([-4, -16, -18, -22, -20], [-10, -18, -22, -24, -20], [0, 6, 10, 14, 16]);  /* bremseslaget: hele spennet fram mot farten, forkanten ned */
        bd.poses.cup = mk([-8, -22, -26, -30, -26], [-14, -26, -32, -38, -42], [0, 6, 12, 16, 20]);  /* etter slaget: spissene krøllet fram */
        bd.poses.breath2 = mk([-6, -30, -40, -46, -44], [-16, -32, -40, -44, -40], [0, 4, 8, 12, 14]);  /* pusten og krøket: vingene samlet fram rundt kroppen */
        bd.poses.open2 = mk([10, 30, 45, 55, 40], [10, 18, 22, 18, 12], [0, -4, -8, -12, -14]); }   /* brølet: vingene høyt i en U over hodet, fingrene ut (fanart/ho-oh) */
      { const R = bd.rig, ax = (a, b, sg) => R.seg(a, b).multiplyScalar(sg); S.fax = [[null, ax('LArm', 'LForeArm', 1), ax('LForeArm', 'LHand', 1), ax('LHand', 'LFinger', 1)], [null, ax('RArm', 'RForeArm', -1), ax('RForeArm', 'RHand', -1), ax('RHand', 'RFinger', -1)]]; }   /* fjærbuntenes hengsler: vingens egen akse i hvile, pekende mot venstre på begge sider */
      try { poseHo2(S, Q.face + 0.6); g.apply(); const v = g.at('Head'); S.hfix = [v.x, v.y, v.z]; } catch (e) { S.hfix = [H[0], H[1] + 3, H[2]]; }   /* hodet i nærbildet (Opus 2.12) */
      /* SACRED FIRE (runde 2, bygget som i spillene: bevegelse_kort.md og kontrollen 11.12): i svevet, med vingene oppe, vokser et lys foran brystet (33,5–34,3) mens glør trekkes
         inn mot det, en ildkule går fra brystet til plassen foran oss (34,3–34,62), og der står ilden i 1,6 s (kassas fx.ild: tunger med mørke mellomrom) før lyset renner ut.
         Glørne kommer bare fra ilden (ingen glør fra vingene: «Flamme dersom han skyter flamme»), og de regner ned lenge etterpå. Ilden lyser ham nedenfra i nærbildet. */
      /* Jazz 14.12 om runde 2: «Fjern flammene fra ho-oh, ellers er alt godkjent der.» Sacred Fire (lyset, ildkula, bålet på plassen og glørne) er derfor av, og står bare bak nøkkelen 'ild'. */
      if (ord('ild')) { const V3 = (a, b, c) => new T.Vector3(a, b, c), CH = [];
        for (let t = SF.t0 - 0.2; t <= SF.t1 + 0.11; t += 0.05) { poseHo2(S, t); g.apply(); g.root.updateMatrixWorld(true); const n1 = g.at('Neck1'), q = S.q; CH.push([n1.x - q.u.x * 1.5, n1.y - q.u.y * 1.5 - 0.9, n1.z - q.u.z * 1.5]); }
        const ch = t => { const x = c01((t - (SF.t0 - 0.2)) / (SF.t1 + 0.1 - (SF.t0 - 0.2))) * (CH.length - 1), i = min(CH.length - 2, floor(x)), f = x - i; return CH[i].map((v, k) => mix(v, CH[i + 1][k], f)); };
        const c1 = ch(SF.t1), TGp = SF.tg, dl = hyp(TGp[0] - c1[0], TGp[1] - c1[1], TGp[2] - c1[2]), dr = [0, 1, 2].map(j => (TGp[j] - c1[j]) / dl), LE = [], LF = [];
        /* lyset foran brystet: en liten flamme som vokser, og glør som trekkes inn mot den */
        for (let i = 0; i < 80; i++) { const tf = SF.t0 + (SF.t1 - SF.t0) * Math.sqrt(rnd(i, 51)), c = ch(tf), k = (tf - SF.t0) / (SF.t1 - SF.t0); LF.push({ p: [c[0] + (rnd(i, 52) - 0.5) * 0.4, c[1], c[2] + (rnd(i, 54) - 0.5) * 0.4], v: [rnd(i, 55) - 0.5, 1 + 1.4 * rnd(i, 53), rnd(i, 56) - 0.5], b: tf, l: 0.26 + 0.2 * rnd(i, 57), z: 0.35 + 1.1 * k }); }
        for (let i = 0; i < 80; i++) { const ta = SF.t0 + 0.1 + (SF.t1 - SF.t0 - 0.1) * rnd(i, 21), c = ch(ta), dur = 0.35 + 0.3 * rnd(i, 22), a = rnd(i, 23) * TAU, el = (rnd(i, 24) - 0.4) * 1.8, R = 2.4 + 3.4 * rnd(i, 25), o = [cos(a) * cos(el) * R, sin(el) * R, sin(a) * cos(el) * R];
          LE.push({ p: [c[0] + o[0], c[1] + o[1], c[2] + o[2]], v: [-o[0] / dur, -o[1] / dur, -o[2] / dur], b: ta - dur, l: dur, z: 0.05 + 0.05 * rnd(i, 26) }); }
        S.inh = sparks(T, LE, { g: 0, drag: 0.02, len: 0.045 }); S.scene.add(S.inh);
        /* ildkula: flammer født langs veien idet den passerer (en komet med hale), og glør som slippes etter den */
        const LB = [];
        for (let i = 0; i < 90; i++) { const u = rnd(i, 31), tb = SF.t1 + (SF.t2 - SF.t1) * u, pp = [0, 1, 2].map(j => c1[j] + dr[j] * dl * u + (rnd(i, 32 + j) - 0.5) * 0.7); LF.push({ p: pp, v: [dr[0] * 7 + rnd(i, 36) - 0.5, dr[1] * 7 + 1.5 * rnd(i, 37), dr[2] * 7 + rnd(i, 38) - 0.5], b: tb, l: 0.2 + 0.22 * rnd(i, 39), z: 0.9 + 0.8 * rnd(i, 40) });
          if (i < 60) LB.push({ p: pp, v: [dr[0] * 9 + (rnd(i, 41) - 0.5) * 8, dr[1] * 9 + 4 * rnd(i, 42), dr[2] * 9 + (rnd(i, 43) - 0.5) * 8], b: tb, l: 0.8 + 1.1 * rnd(i, 44), z: 0.08 + 0.1 * rnd(i, 45) }); }
        /* nedslaget: et kort kast av flammer utover, og glørne som stiger og regner ned lenge (svaret varer lenger enn slaget) */
        for (let i = 0; i < 70; i++) { const a = rnd(i, 61) * TAU, sp = 5 + 9 * rnd(i, 62); LF.push({ p: [TGp[0] + cos(a) * 0.6, 0.3, TGp[2] + sin(a) * 0.6], v: [cos(a) * sp, 3 + 9 * rnd(i, 63), sin(a) * sp], b: SF.t2 + 0.08 * rnd(i, 64), l: 0.35 + 0.35 * rnd(i, 65), z: 1.0 + 1.2 * rnd(i, 66) }); }
        for (let i = 0; i < 320; i++) { const a = rnd(i, 71) * TAU, late = i >= 180, tb = late ? SF.t2 + 0.2 + 1.5 * rnd(i, 76) : SF.t2 + 0.1 * rnd(i, 76), sp = late ? 1.5 * rnd(i, 72) : 4 + 10 * rnd(i, 72), rr = late ? 2.2 * Math.sqrt(rnd(i, 77)) : 0.5;
          LB.push({ p: [TGp[0] + cos(a) * rr, 0.4 + (late ? 2.5 * rnd(i, 78) : 0), TGp[2] + sin(a) * rr], v: [cos(a) * sp, (late ? 5 : 7) + 11 * rnd(i, 73), sin(a) * sp], b: tb, l: 1.6 + 2.8 * rnd(i, 74), z: 0.08 + 0.12 * rnd(i, 75) }); }
        S.fire = sparks(T, LF, { flame: 1, drag: 1.7 }); S.scene.add(S.fire); S.rain = sparks(T, LB, { g: 2.6, drag: 1.5, len: 0.05 }); S.scene.add(S.rain);
        /* ilden som står på plassen: kassas tunger (c3/fx.js, hentet med G3C.DEPS). Uten kassa står bare kastet og glørne. */
        if (X.fx && X.fx.kit) { try { const F = S.fx = X.fx.kit(T, S); S.sf = F.ild({ p: [TGp[0], 0.05, TGp[2]], r: 2.5, n: 14, bredde: 1.5, hoyde: 5.4, glor: 0, royk: 0, seed: 5, farger: ['#ffe9a0', '#ffb830', '#f2600f', '#7e1405'] }); S.sfH = 5.4; } catch (e) { S.fx = S.sf = null; } } }
      if (!GM('blad')) { const TN = S.treeL.map(tr => [tr, hyp(tr[0] - H[0], tr[1] - H[2])]).filter(q => q[1] < 170 && q[1] > 20);
        S.ring = leaves(T, 1700, i => { const q = TN[floor(rnd(i, 61) * TN.length)], tr = q[0], d = q[1], a = rnd(i, 62) * TAU, r = rnd(i, 63) * tr[3] * 0.34, ux = (tr[0] - H[0]) / d, uz = (tr[1] - H[2]) / d, sp = (7 + 10 * rnd(i, 64)) * (1.2 - d / 400);
          return { p: [tr[0] + cos(a) * r, tr[3] * (0.5 + 0.45 * rnd(i, 65)), tr[1] + sin(a) * r], v: [ux * sp + (rnd(i, 66) - 0.5) * 4, 1 + 4 * rnd(i, 67), uz * sp + (rnd(i, 68) - 0.5) * 4], b: d / 62 + rnd(i, 69) * 0.5, l: 4 + rnd(i, 70) * 3, z: 0.15 + rnd(i, 71) * 0.12 }; }, { t0: Q.roar + 0.12, g: 1.5, drag: 1.0, a: 1 }); S.scene.add(S.ring);
        S.ring2 = leaves(T, 900, i => { const a = rnd(i, 72) * TAU, r = 3 + 30 * rnd(i, 73), sp = (12 + 14 * rnd(i, 74)) * (1.2 - r / 80), up = rnd(i, 75);
          return { p: [H[0] + sin(a) * r, 0.06, H[2] + 6 + cos(a) * r], v: [sin(a) * sp, 1.5 + 6 * up * up, cos(a) * sp], b: r / 46 + rnd(i, 76) * 0.15, l: 3.5 + rnd(i, 77) * 3, z: 0.14 + rnd(i, 78) * 0.1 }; }, { t0: Q.roar + 0.2, g: 1.9, drag: 0.95, a: 1 }); S.scene.add(S.ring2); }
      /* tåka som damper av takene, dryppene fra takskjeggene etter regnet, og bladene */
      S.drip = K.pts(260, i => { const ti = floor(rnd(i, 11) * NT), hw = roofHW(ti), sd = floor(rnd(i, 12) * 4), u = rnd(i, 13) * 2 - 1, x = sd < 2 ? (sd ? 1 : -1) * hw : u * hw, z = sd < 2 ? u * hw : (sd === 2 ? 1 : -1) * hw;
        return { p: [TW[0] + x, tierY(ti) + BODY, TW[2] + z], v: [0, -0.5, 0], b: rnd(i, 14) * 3, l: 1.7, z: 0.2 + rnd(i, 15) * 0.14 }; },
        { loop: 1, g: 9.8, px: 30, c: ['#d8e8ff', '#b8d0f0', '#ffffff'], fade: 0.9, a: 0.8 }); S.scene.add(S.drip);
      /* bølgen av blader fra bremsen: fra bakken og trærne rundt ham, mot oss */
      const hx0 = 13, hz0 = -21;
      /* Runde 2: nedslaget fra bremseslaget treffer plassen under ham og går utover som en ring (sterkest 1,7–1,8 halve spenn ut, så dør den): bladene som ligger der, feies
         lavt utover i en front på 26 m/s, noen få kastes høyt, de som går mot oss, passerer linsa (et par store og mørke tett på), og alle daler lenge etterpå. */
      if (!GM('blad')) { const bx = 10, bz = -18.5, ca = Math.atan2(CB[0] - bx, CB[2] - bz);
        S.wave = leaves(T, 4400, i => { const big = rnd(i, 30) < 0.04, tw = rnd(i, 29) < 0.55, a = tw ? ca + (rnd(i, 31) - 0.5) * 1.7 : rnd(i, 31) * TAU, r = 2.5 + 27 * Math.pow(rnd(i, 32), 0.8);
          const up = rnd(i, 36), sp = (10 + 16 * rnd(i, 33)) * (1.25 - r / 70), sw = (rnd(i, 35) - 0.5) * 8, vy = 1.6 + 7.5 * up * up + (up > 0.9 ? 6 + 5 * rnd(i, 34) : 0);
          return { p: [bx + sin(a) * r, 0.06, bz + cos(a) * r], v: [sin(a) * sp + cos(a) * sw, vy, cos(a) * sp - sin(a) * sw], b: (r - 2.5) / 26 + rnd(i, 37) * 0.2, l: 4.2 + rnd(i, 38) * 4, z: big ? 0.36 + rnd(i, 39) * 0.26 : 0.14 + rnd(i, 39) * 0.11 }; }, { t0: 31.5, g: 1.9, drag: 0.95, a: 1 }); S.scene.add(S.wave);
        /* og kastet river blader av trærne rundt plassen: de blåser bort fra ham og daler */
        const TN = S.treeL.map(tr => [tr, hyp(tr[0] - bx, tr[1] - bz)]).filter(q => q[1] < 95).sort((u, v) => u[1] - v[1]).slice(0, 46);
        S.torn = leaves(T, 1500, i => { const q = TN[floor(rnd(i, 41) * TN.length)], tr = q[0], d = q[1], a = rnd(i, 42) * TAU, r = rnd(i, 43) * tr[3] * 0.34, ux = (tr[0] - bx) / d, uz = (tr[1] - bz) / d, sp = 5 + 9 * rnd(i, 44);
          return { p: [tr[0] + cos(a) * r, tr[3] * (0.5 + 0.45 * rnd(i, 45)), tr[1] + sin(a) * r], v: [ux * sp + (rnd(i, 46) - 0.5) * 4, 0.5 + 3 * rnd(i, 47), uz * sp + (rnd(i, 48) - 0.5) * 4], b: d / 26 + rnd(i, 49) * 0.9, l: 5 + rnd(i, 50) * 4, z: 0.15 + rnd(i, 51) * 0.12 }; }, { t0: 31.5, g: 1.5, drag: 1.0, a: 1 }); S.scene.add(S.torn); }
      else S.wave = leaves(T, 1500, i => { const a = rnd(i, 31) * TAU, r = 2 + rnd(i, 32) * 26, x = hx0 + cos(a) * r, z = hz0 + sin(a) * r * 0.7, dx = CB[0] - x + (rnd(i, 35) - 0.5) * 50, dz = CB[2] + 8 - z, dl = hyp(dx, dz), sp = 15 + rnd(i, 33) * 26;
        return { p: [x, 0.3 + rnd(i, 34) * rnd(i, 30) * 11, z], v: [dx / dl * sp, 2.5 + rnd(i, 36) * 9, dz / dl * sp], b: 0.02 + r * 0.012 + rnd(i, 37) * 0.25, l: 2.3 + rnd(i, 38) * 2.0, z: 0.26 + rnd(i, 39) * 0.3 }; }, { t0: Q.brake, g: 1.7, drag: 0.85, a: 1 }); if (GM('blad')) S.scene.add(S.wave);
      /* fersk dis etter ham: lyse dotter som blir hengende der han har fløyet */
      S.trail = K.pts(420, i => { const t = mix(Q.draw, 30.6, i / 419), p = path(t); return { p: [p[0] + (rnd(i, 61) - 0.5) * 5, p[1] + (rnd(i, 62) - 0.5) * 4, p[2] + (rnd(i, 63) - 0.5) * 5], v: [0.4 * (rnd(i, 64) - 0.5), -0.25, 0.4 * (rnd(i, 65) - 0.5)], b: t - 0.05 + rnd(i, 66) * 0.15, l: 5.5 + rnd(i, 67) * 3, z: 5 + rnd(i, 68) * 6 }; },
        { t0: 0, px: 70, sz0: 0.6, sz1: 1.8, c: ['#fff6e2', '#ffeccc', '#f6e2e6'], fade: 0.8, a: 0.2, add: 1 }); S.trail.visible = false; S.scene.add(S.trail);
      return S; },
    act(S, t, o) { const U = K.U(), k = dawnK(t), sd = sunDir(t), day = t >= Q.draw ? 1 : 0;
      K.far(t >= Q.see && t < Q.draw ? 2400 : 1500);
      light(S, k, sd, day);
      S.grU.uWet.value = 1 - 0.6 * seg(t, Q.draw, Q.brake);
      { const ln = GM('start') ? 0 : mix(1, 0.1, sm5(seg(t, Q.klang, Q.draw))) * (0.92 + 0.08 * X.noise(t, 71, 1.3)); S.lanM.uniforms.uA.value = 1.5 * ln; S.grU.uLan.value = ln; }   /* lyktene brenner til dagen kommer */
      /* etasjene tennes nedenfra (ett slag hver), og lyset blekner i dagslyset */
      S.lamp.forEach((m, i) => { const ft = floorT(i); m.uniforms.uA.value = t < ft ? 0 : 0.9 * eo(c01((t - ft) / 0.25)) * (1 - 0.45 * k) + 0.45 * hit(t, ft, 0.35); });
      /* klokkene svinger av seg selv */
      S.bells.forEach(b => { const a = ringK(t, b.j % 7) * (b.top ? 1.1 : 0.7); b.g.rotation.set(a * 0.45 * sin(t * 13 + b.j), 0, a * 0.45 * cos(t * 11 + b.j * 1.7)); });
      S.cluster.forEach((b, j) => { const a = ringK(t, j); b.g.rotation.set(a * 0.3 * sin(t * 11.5 + j * 1.9), 0, a * 0.26 * cos(t * 9.5 + j)); b.cl.rotation.set(a * 0.55 * sin(t * 14 + j * 2.3 + 1), 0, a * 0.5 * cos(t * 12.5 + j * 1.3)); });
      S.rw = t > Q.see - 0.6 ? (STIV() ? poseHo : poseHo2)(S, t) : 0; S.spc = '#ffe9a0';
      /* glansen: svak i flukt i sola, og et blink gjennom vingene og vifta idet de slås ut i brølet */
      S.iri.value.set(t < Q.draw ? 0 : 0.22 + (BRN() ? 0.3 * sm5(seg(t, Q.roar, Q.roar + 0.5)) * (1 - sm5(seg(t, Q.roar + 1.2, Q.roar + 2.2))) : 0.5 * hit(t, Q.roar + 0.1, 1.6)) + 0.25 * hit(t, Q.brake, 1.2), (BRN() ? 0 : 0.9 * hit(t, Q.roar + 0.12, 0.9)) + 0.3 * hit(t, Q.brake + 0.05, 0.6), 0);
      S.gr.root.visible = t > Q.see - 0.05;
      /* første bilde: han er mørk mot sola, med lyse fjærkanter; så får han stedets lys */
      if (t >= Q.see && t < Q.draw) { U.uFog.value.set(900, 4000, 0.25); U.uDisB.value = 0.05; U.uKeyC.value.setRGB(0.5, 0.26, 0.12); U.uShC.value.setRGB(0.2, 0.08, 0.05); U.uRimC.value.setRGB(1, 0.9, 0.6); U.uRimK.value = 1; U.uRim.value.set(sd[0], sd[1] + 0.1, sd[2]).normalize(); }
      /* livet: ringen fra bremsen, og vinden i trærne */
      S.lifeU.uLR.value.w = t > Q.brake ? 30 : 0; S.lifeU.uSway.value = 0.3 + 0.5 * k + 3.0 * hit(t, Q.brake + 0.2, 2.0) + (BRN() ? 3.4 * hit(t, Q.roar + 0.3, 2.6) : 1.3 * hit(t, Q.roar, 1.5));
      /* runde 2: Sacred Fire brenner på plassen under ham, og lyser ham nedenfra (lyset har en grunn): en varm kant forfra og nedenfra, og i nærbildet blir verden bak kald dis */
      const sfe = S.fire ? SFE(t) : 0; if (S.fx) { S.fx.bilde(t); if (S.sf) { S.sf.o3.visible = sfe > 0.01; S.sf.u.uA.value = 0.88 * sfe; S.sf.u.uH.value = S.sfH * (0.45 + 0.55 * sfe); } }
      if (S.grU.uFi) S.grU.uFi.value.set(SF.tg[0], SF.tg[2], 9, sfe * (0.85 + 0.15 * sin(t * 23)));
      { const chg = S.fire && t < SF.t2 ? sm5(seg(t, SF.t0, SF.t1)) * (1 - sm5(seg(t, SF.t1 + 0.05, SF.t2))) : 0;   /* lyset foran brystet lyser ham forfra mens det vokser */
        if (chg > 0.01) { U.uRim.value.set(-0.3, -0.25, 0.92).normalize(); U.uRimC.value.setRGB(1 + 0.6 * chg, 0.86, 0.5 - 0.2 * chg); U.uRimK.value = 1 + 0.6 * chg; }
        else if (sfe > 0.01 && t < Q.face) { U.uRim.value.set(-0.25, -0.7, 0.66).normalize(); U.uRimC.value.setRGB(1.5, 0.84, 0.3); U.uRimK.value = 1 + 0.5 * sfe; } }
      if (BRN() && t >= Q.face && t < Q.roar - 0.07) { const ch = S.fire ? sfe : 0; U.uKeyC.value.multiplyScalar(1 - 0.1 * ch);
        U.uRim.value.set(0.42, -0.4, 0.82).normalize(); U.uRimC.value.setRGB(mix(1, 1.6, ch), mix(0.86, 0.9, ch), mix(0.5, 0.32, ch)); U.uRimK.value = 1 + 0.8 * ch; U.uFog.value.set(mix(70, 14, ch), mix(1000, 170, ch), mix(0.6, 0.92, ch)); U.uFogC.value.setRGB(mix(0.66, 0.3, ch), mix(0.68, 0.33, ch), mix(0.8, 0.47, ch)); U.uDisB.value = mix(1, 0.1, ch); }
      /* skyggen hans på bakken (vekten synes i verden: den går over veien og plassen før han kommer, og står under ham når han henger) */
      if (S.grU.uSh) { const p = t >= Q.draw && !GM('skygge') ? path(t) : null, l = p ? p[1] / -AS[1] : 0; if (p) S.grU.uSh.value.set(p[0] + AS[0] * l, p[2] + AS[2] * l, 6.5 + p[1] * 0.1, 0.42 * c01(1.15 - p[1] / 70) * seg(t, Q.draw, Q.draw + 0.5)); else S.grU.uSh.value.w = 0; }
      S.mistM.uniforms.uMA.value = t < Q.draw ? 0.8 : t < Q.top ? 0.6 : mix(0.95, 0.16, sm5(seg(t, Q.low - 0.1, Q.low + 0.1)));
      S.drip.material.uniforms.uA.value = 0.8 * (1 - seg(t, Q.quiet, Q.see));
      /* tåka åpner seg under ham: der han er nå og sju steder bak ham langs banen (0,45 s mellom), større og svakere jo eldre */
      { const TR = S.mistM.uniforms.uTr.value, on = t >= Q.draw && t < Q.low + 0.3 ? 1 : 0, sg = SGT(t);
        for (let i = 0; i < 8; i++) { const sgi = sg - i * 0.42, p = on && sgi > Q.draw ? splP(sgi) : null; if (p) TR[i].set(p[0], p[2], 15 + 5.5 * i, c01((p[1] - 9) / 14) * (1 - i / 9)); else TR[i].w = 0; } }
      S.fall.material.uniforms.uLA.value = 0.85 * seg(t, Q.low, Q.brake + 1); if (S.ring) S.ring.visible = S.ring2.visible = BRN();
      /* regnbuen: fra der han kom inn på kjeglen til der han er; etter ham renner den ned til høyre fot */
      const sgb = SGT(t), tOut = NB() ? TOUT : TR1, ph = t < Q.draw ? 400 : sgb < TR1 ? phAt(sgb) / RAD : mix(PH1 / RAD, -8, sm5(seg(t, tOut, tOut + 2.6)));
      S.bowU.uPh.value.set(PH0 / RAD + 3 + 30 * seg(t, Q.draw + 1.5, Q.draw + 4), ph, t < Q.draw ? 0 : 1 - 0.75 * seg(t, tOut + 1, tOut + 5), 0); S.bowU.uBA.value = t < Q.draw ? 0 : GM('gbue15') ? 0.85 : t >= Q.low && t < Q.plaza ? 0.46 : mix(0.4, 0.85, sm5(seg(t, Q.draw + 2.2, Q.draw + 3.1))); },   /* 15.12: svakere i den lange linsa, så fargene ikke klipper til en hvit stripe midt i buen (hellig_lys.md 29–30; den gamle bak 'gbue15') */
    shots: wrapShots([
      /* 1 Ecruteak før soloppgang, rett etter regnet: tårnet i blått og grått, tåke i dalen, drypp fra takene. En kran som senker seg langsomt innover. */
      [Q.open, (S, u, a, t) => { const c = X.liv([mix(-1.5, -3.5, u), mix(8.5, 6.4, io(u)), mix(40, 27, u), TW[0], mix(31, 27, u), TW[2]], t, { fov: 38, rig: 'kran', seed: 3 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 38); S.bow.position.set(c[0], c[1], c[2]); S.post.fade = 1 - seg(t, 0, 1.1); S.post.vig = 0.55; }],
      /* 2 Klokkene under det øverste takskjegget henger stille, og så skjelver de og ringer av seg selv på dansens slag. Vi ser østover langs rekka, mot det første lyset. */
      [Q.bell, (S, u, a, t) => { const x = S.bellX, y = S.bellY, c = X.liv([x - 1.3 + 0.25 * u, y - 0.75, TW[2] - 6.6 + 0.9 * u, x + 0.5, y - 0.95, TW[2] + 3.5], t, { fov: 30, rig: 'stativ', seed: 5 }); K.near(0.2); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 30); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.55; }],
      /* 3 Fra foten av tårnet: etasjene tennes nedenfra, én på hvert slag. En steinlykt i forgrunnen gir målestokken. */
      [Q.floor, (S, u, a, t) => { const c = X.liv([TW[0] + 9 - 2.5 * u, 1.7, TW[2] + 31, TW[0] - 1, mix(21, 36, io(u)), TW[2]], t, { fov: 60, rig: 'hand', seed: 7, amp: 0.6 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 60); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.5; }],
      /* 4 Bak tårnet mot øst: tårnet som silhuett med lys i vinduene, himmelen lysner, solkanten på klangen, og strålene forbi tårnet og trærne i svellet. */
      [Q.quiet, (S, u, a, t) => { const yw = SUNAZ - 7 * RAD, p = [TW[0] - 46 - 2 * u, 27 + 1.5 * u, TW[2] - 78], c = X.liv([p[0], p[1], p[2], p[0] + sin(yw) * 100, p[1] + 5, p[2] - cos(yw) * 100], t, { fov: 40, rig: 'kran', seed: 9 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 40); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.45; }],
      /* 5 Første bilde: hele silhuetten hans foran sola i en lang linse fra toppen av tårnet. Vingene står stille. Sola glir fram bak ham idet han krenger. */
      [Q.see, (S, u, a, t) => { const tg = STIV() ? TG5(t) : TG5F(t), fv = mix(1.95, 1.62, sm5(u)), c = X.liv([C5[0], C5[1], C5[2], tg[0], tg[1], tg[2]], t, { fov: fv, rig: 'stativ', seed: 11, amp: 3 });
        K.cam(c[0], c[1], c[2], c[3], c[4], c[5], fv); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3; S.post.ink = GM('kontur') ? 1 : 0.22; S.post.fl = 0.5 * hit(t, Q.see, 0.14); S.post.flc = '#fff0cc'; }],
      /* 6 Motsatt vinkel, med sola i ryggen: kameraet står nesten stille på plassen, og han tegner regnbuen selv langs 42°-kjeglen. Buen kommer fram rett bak ham. */
      [Q.draw, (S, u, a, t) => { let fv, c;
        if (NB() && !GM('tele')) { const b = C6T(t), kz = sm5(seg(t, 23.2, 24.5)), ye = AZA + 3 * RAD, pe = 18 * RAD, de = [sin(ye) * cos(pe), sin(pe), -cos(ye) * cos(pe)], d = [b[0] - CD[0], b[1] - CD[1], b[2] - CD[2]], dl = hyp(d[0], d[1], d[2]);
          const dr = [0, 1, 2].map(j => mix(d[j] / dl, de[j], kz)); fv = 2 * Math.atan(Math.tan(4.7 * RAD) * Math.pow(Math.tan(28 * RAD) / Math.tan(4.7 * RAD), kz)) / RAD;
          c = X.liv([CD[0], CD[1], CD[2], CD[0] + dr[0] * 100, CD[1] + dr[1] * 100, CD[2] + dr[2] * 100], t, { fov: fv, rig: 'stativ', seed: 13, amp: 3 }); }
        else { const yw = AZA + mix(-9, 3, sm5(u)) * RAD, pt = mix(15, 18, sm5(u)) * RAD; fv = mix(60, 56, u); c = X.liv([CD[0], CD[1], CD[2], CD[0] + sin(yw) * cos(pt) * 100, CD[1] + sin(pt) * 100, CD[2] - cos(yw) * cos(pt) * 100], t, { fov: fv, rig: 'stativ', seed: 13, amp: 4 }); }
        K.cam(c[0], c[1], c[2], c[3], c[4], c[5], fv); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3; S.post.fl = 0.3 * hit(t, Q.draw, 0.12); S.post.flc = '#fff6e0'; }],
      /* 7 Over toppen av buen, rett over tårnet, sett fra sola: kameraet følger ham langs solstrålen, så skyggen hans ligger på tåka over byen med en glorie rundt. */
      [Q.top, (S, u, a, t) => { const p = path(t), up = [WW[0], WW[1], WW[2]], cp = [0, 1, 2].map(j => p[j] - AS[j] * 80 + up[j] * 10), c = X.liv([cp[0], cp[1], cp[2], cp[0] + AS[0] * 100, cp[1] + AS[1] * 100, cp[2] + AS[2] * 100], t, { fov: F7, rig: 'heli', seed: 15, amp: 0.6 });
        K.cam(c[0], c[1], c[2], c[3], c[4], c[5], F7); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3; }],
      /* 8 Ned over takene: en krenget sving lavt over trærne, sett fra et tak ved plassen. Trærne blir gylne der skyggen har gått og der han flyr. */
      [Q.low, (S, u, a, t) => { const cc = CAM8(t), fv = mix(21, 25, u), c = X.liv(cc, t, { fov: fv, rig: 'kran', seed: 17 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], fv); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3; }],
      /* 9 Lavt på plassen: han kommer mot oss med vingene opp, bremsen sender bladene forbi kameraet, og vi glir inn i kampens vinkel. */
      [Q.plaza, (S, u, a, t) => { const p = path(t), k = sm5(seg(t, Q.brake + 0.7, Q.face - 0.5)), tg = [mix(p[0], CBT[0], k), mix(p[1] - 1.5, CBT[1], k), mix(p[2], CBT[2], k)];
        const c = STIV() ? X.liv([mix(-1.5, CB[0], k), mix(1.4, CB[1], k), mix(9, CB[2], k), tg[0], tg[1], tg[2]], t, { fov: mix(50, 42, k), rig: 'hand', seed: 19, amp: 1 - 0.5 * k }).concat([mix(50, 42, k)]) : C9L(t), fv = c[6];
        K.cam(c[0], c[1], c[2], c[3], c[4], c[5], fv); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3;
        S.post.sh = X.hk(S, t, Q.brake, 0.8, 2.2, 's', [H[0], H[1], H[2]]); S.post.fl = 0.22 * hit(t, Q.brake, 0.12); S.post.flc = '#fff2d0'; }],
      /* 10 Ansiktet: han ser ned på din Pokémon, og puster inn. */
      [Q.face, (S, u, a, t) => { const h0 = S.gr.at('Head'), h = STIV() || !S.hfix ? h0 : { x: mix(S.hfix[0], h0.x, 0.35), y: mix(S.hfix[1], h0.y, 0.35), z: mix(S.hfix[2], h0.z, 0.35) }, cp = [h.x + 5.2 - 0.5 * u, h.y + 1.3, h.z + 6.6 - 0.5 * u], c = X.liv([cp[0], cp[1], cp[2], h.x - 0.5, h.y + 0.25, h.z + 0.3], t, { fov: 17, rig: 'drone', seed: 21 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 17); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.38; }],
      /* 11 Brølet i kampens vinkel: påfuglvisningen, navnet, og han blir stående. */
      [Q.roar - 0.07, (S, u, a, t) => { if (BRN()) {   /* runde 2 (Jazz 8.12: «zoomes kamera utover og så brøler han (ser effekt av brølet)»): klippet går til et videre bilde fra kampens plass, kameraet står mens brølet virker, og linsa går rolig inn til kampens bilde under navnet */
          const kw = 1 - sm5(seg(t, Q.name + 0.55, Q.name + 2.5)), fv = mix(42, 53, kw), el = mix(8, 14.5, kw) * RAD, c = X.liv([CB[0], CB[1], CB[2], CB[0], CB[1] + 100 * Math.tan(el), CB[2] - 100], t, { fov: fv, rig: 'stativ', seed: 23, amp: 1.2 });
          K.cam(c[0], c[1], c[2], c[3], c[4], c[5], fv); S.bow.position.set(c[0], c[1], c[2]); S.post.vig = 0.3; S.post.sh = X.hk(S, t, Q.roar, 1.0, 1.0, 'b', [H[0], H[1], H[2]]); return; }
        const z = 1 - 0.06 * ZOOM(t) * (1 - sm5(seg(t, Q.name + 0.6, Q.name + 2.4)));
        const c = X.liv([CB[0], CB[1], CB[2], CBT[0], CBT[1], CBT[2]], t, { fov: 42, rig: 'stativ', seed: 23, amp: 2 }); K.cam(c[0], c[1], c[2], c[3], c[4], c[5], 42 * z); S.bow.position.set(c[0], c[1], c[2]);
        if (t > Q.roar - 0.2) X.mouth(S, S.gr, Q.roar, t); S.post.vig = 0.3; S.post.sh = X.hk(S, t, Q.roar, 1.2, 2.0, 'b', [H[0], H[1], H[2]]); S.post.fl = 0.25 * hit(t, Q.roar, 0.1); S.post.flc = '#fff6dc'; }],
    ]) });
  /* Kampens kamera: det står fast og ser 8° opp (kq 0: siktet stilles ikke inn), så toppen av buen er inne i bildet over tårnet. */
  const CBT = [CB[0], CB[1] + 100 * Math.tan(8 * RAD), CB[2] - 100];
  /* Kameraene med liv i den nye bevegelsen (Opus 2.12): i første bilde følger siktet ham med en fjær (operatøren henger litt etter når han tipper og dykker), og på plassen
     følger kameraet banen med en fjær med målfart (X.camLiv) og får et dytt bakover og opp av vinden fra bremseslaget. Bak 'stiv': som før. */
  const TG5 = t => { const p = farP(t), sd = sunDir(t), k = 0.72 * sm5(seg(t, APT + 0.3, Q.draw)); return [0, 1, 2].map(j => mix(C5[j] + sd[j] * 1000, p[j], k)); };
  const TG5F = X.follow(TG5, { f: 0.9, z: 0.85, t0: Q.see, mf: 1 });
  const C9 = t => { const p = pathK(t, 3), k = sm5(seg(t, Q.brake + 0.7, Q.face - 0.5)), gb = sm5(seg(t, 31.45, 31.62)) * (1 - sm5(seg(t, 31.62, 32.7)));
    return [mix(-1.5, CB[0], k), mix(1.4, CB[1], k) + 0.18 * gb, mix(9, CB[2], k) + 0.55 * gb, mix(p[0], CBT[0], k), mix(p[1] - 1.5, CBT[1], k), mix(p[2], CBT[2], k), mix(50, 42, k)]; };
  const C9L = X.camLiv(C9, { t0: Q.plaza, f: 1.5, z: 0.8, tEnd: Q.face, ut: 1.4, rig: 'hand', seed: 19, amp: 0.8 });

  /* ---------- Himmelen (2D bak 3D-bildet) ----------
     Mot øst lysner det og sola står opp over fjellene; mot vest står jordskyggen mørk under Venusbeltet før soloppgang (hellig_lys.md 5), og regnet som nettopp har
     gått, henger som mørke skyer der (buen er mettet mot mørke skyer). Sola har sin ekte størrelse (0,53°), flattrykt og oransje ved horisonten (21). */
  const ridge = (az, s) => 0.0052 + 0.0042 * (0.5 + 0.5 * sin(az * 3.1 + s)) + 0.003 * sin(az * 9.7 + s * 2.1) + 0.0016 * sin(az * 31 + s * 3.3) + 0.0007 * sin(az * 97 + s) + 0.00035 * sin(az * 411 + s * 5.) * (0.5 + 0.5 * sin(az * 57));
  const cloud = (cx, cy, w, sy, col, a) => { const g = C.g; g.save(); g.globalAlpha = c01(a); g.translate(cx, cy); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, w), c = hx(col).map(v => Math.round(v * 255)).join(',');
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.55, `rgba(${c},.6)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); };
  const back = (S, t) => { const g = C.g, v = G3D.view(), y = v.y, ppr = v.ppr, k = dawnK(t), W = 512, Hh = 384, day = t >= Q.draw;
    const ew = 0.5 + 0.5 * cos(wrap(v.yaw - SUNAZ)), el = sunEl(t), sk = c01((el / RAD + 1.5) / 3);   /* ew: 1 mot sola, 0 mot motsolpunktet */
    const E = [['#060a1c', '#2c3f7c', '#3d5fa6'], ['#161c3c', '#93719a', '#7a9ccc'], ['#2a2c48', '#f29a72', '#c9c6c2'], ['#3b3a50', '#ffcf8c', '#f6dca8']];   /* øst: senit … horisont, natt / soloppgang / dag */
    const Wc = [['#04071a', '#1f2c5c', '#2b4478'], ['#0b1026', '#3c4474', '#3e5488'], ['#151a36', '#7a5c8c', '#5a6890'], ['#1e2238', '#39405e', '#565c7c']];   /* vest */
    const pick = (A, i) => { const a = A[i]; return day ? a[2] : k < 0.5 ? mixc(a[0], a[1], k * 2) : mixc(a[1], a[2], (k - 0.5) * 0.6); };
    const tele = ppr > 3000, gr = tele ? g.createLinearGradient(0, y - 0.05 * ppr, 0, y) : g.createLinearGradient(0, y - ppr * 1.1, 0, y + 6);
    if (tele) { gr.addColorStop(0, '#eda06c'); gr.addColorStop(0.55, '#ea8a52'); gr.addColorStop(1, '#d9663c'); } else [0, 0.5, 0.82, 1].forEach((s, i) => gr.addColorStop(s, mixc(pick(Wc, i), pick(E, i), ew)));
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    /* stjernene før daggry (få og tydelige) */
    if (k < 0.5) for (let i = 0; i < 46; i++) { const sx = v.x + wrap(rnd(i, 1) * TAU - v.yaw) * ppr, sy = y - (0.12 + rnd(i, 2) * 0.9) * ppr; if (sx > 0 && sx < W && sy > 0 && sy < Hh) { g.globalAlpha = (0.3 + 0.6 * rnd(i, 3)) * (1 - k * 2); g.fillStyle = '#fff'; g.fillRect(sx, sy, 1.4, 1.4); } }
    g.globalAlpha = 1;
    /* Venusbeltet og jordskyggen mot vest før sola er oppe */
    if (!day && ew < 0.6) { const a = (1 - ew / 0.6) * c01((GM('start') ? 0 : 0.6) + k * 3) * (1 - seg(t, Q.klang, Q.see)); const b = g.createLinearGradient(0, y - 0.36 * ppr, 0, y); b.addColorStop(0, 'rgba(214,128,150,0)'); b.addColorStop(0.42, `rgba(214,128,150,${(0.5 * a).toFixed(3)})`); b.addColorStop(0.7, `rgba(60,70,112,${(0.65 * a).toFixed(3)})`); b.addColorStop(1, `rgba(40,48,84,${(0.8 * a).toFixed(3)})`); g.fillStyle = b; g.fillRect(0, y - 0.36 * ppr, W, 0.36 * ppr + 2); }
    /* skyene: lange bånd. Mot øst lyses de nedenfra når sola kommer; mot vest er de regnskyene som trekker bort. */
    const sx = v.x + wrap(SUNAZ - v.yaw) * ppr, sy = y - el * ppr, R = 0.00463 * ppr, vis = sx > -R * 8 && sx < W + R * 8 && sy < Hh + R * 4 && abs(wrap(SUNAZ - v.yaw)) < 1.3;
    for (let i = 0; i < 16; i++) { const az = rnd(i, 41) * TAU, dx = wrap(az - v.yaw); if (abs(dx) > 1.5) continue; const e = 0.035 + rnd(i, 42) * 0.26, cx = v.x + dx * ppr, cy = y - e * ppr, w = (0.2 + rnd(i, 43) * 0.36) * ppr, we = 0.5 + 0.5 * cos(wrap(az - SUNAZ));
      const lt = (GM('sol') || day ? c01(k * 1.6) : max(c01(k * 1.6), 0.85 * seg(t, Q.klang - 0.6, Q.see - 0.3))) * we * c01(1.4 - e * 3), col = we > 0.5 ? mixc('#23273c', day ? '#fff0d6' : '#ffb07a', lt) : mixc('#161a2e', day ? '#3b4160' : '#4a4868', k); cloud(cx, cy, w, 0.085 + 0.05 * rnd(i, 44), col, we > 0.5 ? 0.7 : 0.9); }
    /* regnet i vest: et mørkt slør med skrå striper */
    if (ew < 0.5) { const a = (1 - ew / 0.5) * (day ? 0.5 : 0.35); for (let i = 0; i < 5; i++) { const az = AZA + (i - 2) * 0.33 + 0.1 * sin(i * 7), cx = v.x + wrap(az - v.yaw) * ppr; cloud(cx, y - 0.1 * ppr, 0.3 * ppr, 0.42, day ? '#2c3250' : '#11152a', a); } }
    /* sola: skiva (flattrykt ved horisonten), en liten glød, og fjellene foran */
    if (vis) { const lo = c01(1 - el / (6 * RAD)), dc = mixc('#fff6dc', '#ff8a3c', lo * 0.85), fl = mix(1, 0.84, lo), a = c01((el / RAD + 0.6) / 0.5);
      const dmp = !tele && !day && !GM('sol') ? 0.55 : 1;   /* runde 2: gløden rundt sola dempet før han kommer (ingen hvit flate) */
      C.glow(sx, sy, tele ? R * 3.2 : max(R * 9, 26), mixc('#ffd9a0', '#ff9a58', lo), (tele ? 0.24 : 0.3 + 0.25 * sk) * a * dmp, 1); if (!tele) C.glow(sx, sy, max(R * 3.2, 9), '#fff1cf', 0.55 * a * dmp, 1);
      g.save(); g.translate(sx, sy); g.scale(1, fl); const dg = g.createRadialGradient(0, 0, 0, 0, 0, R); dg.addColorStop(0, mixc(dc, '#fff6d0', tele ? 0.8 : 0.55)); dg.addColorStop(0.72, tele ? '#ffd27a' : dc); dg.addColorStop(1, mixc(dc, '#f4762a', (tele ? 0.9 : 0.5) * lo)); g.fillStyle = dg; g.globalAlpha = a;
      if (R > 20) { for (let yy = -R; yy < R; yy += 2) { const hw2 = Math.sqrt(max(0, R * R - yy * yy)), wob = yy > -R * 0.2 ? 1.6 * sin(yy * 0.55 + t * 5.3) * c01((yy + R * 0.2) / R) : 0; g.fillRect(-hw2 + wob, yy, hw2 * 2, 2.2); } }   /* luftspeiling i den nedre kanten (lang linse) */
      else { g.beginPath(); g.arc(0, 0, max(R, 1.6), 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1;
      if (!tele && !GM('straler') && GM('sol') && t >= Q.klang - 0.1 && t < Q.see) C.rays(sx, sy, { n: 13, rot: 0.41, col: '#ffe4b0', a: 0.1 * seg(t, Q.klang, Q.swell + 0.9), r1: min(ppr * 1.3, 640), wid: 0.13 });
      /* første bilde: tynne skystriper foran solskiva */
      if (tele && !GM('fjell')) for (const [da, de, w, h, al] of [[-0.004, 0.0036, 0.021, 0.0009, 0.5], [0.0065, -0.0021, 0.027, 0.0011, 0.55], [0.0012, 0.0009, 0.013, 0.0006, 0.4], [-0.013, 0.0088, 0.032, 0.0012, 0.3], [0.016, 0.0125, 0.03, 0.001, 0.26]]) cloud(sx + da * ppr, sy - de * ppr, w * ppr, h / w, '#b24e36', al); }
    /* fjellene i det fjerne, hele veien rundt (to rygger i dis) */
    /* første bilde (lang linse): fjellene i tre lag i dis, det nærmeste med furuer og en pagode i silhuett (noe med kjent størrelse) */
    const tm = tele && !GM('fjell');
    if (tm) { const pine = az => { const pz = az * 1500, ce = floor(pz), f = pz - ce; return rnd(ce, 6) < 0.78 ? (0.00055 + 0.0008 * rnd(ce, 5)) * max(0, 1 - abs(f - 0.5) * 2.4) : 0; };
      for (const [e0, sd, c0, c1, pn] of [[1.6, 4.0, '#bd6468', '#d98866', 0], [1.1, 5.6, '#8f4a5c', '#b06a62', 0], [0.6, 5.1, '#452843', '#6e3f54', 1]]) { let top = Hh; g.beginPath(); g.moveTo(-2, Hh + 2);
        for (let x = -2; x <= W + 2; x += pn ? 1 : 2) { const az = v.yaw + (x - v.x) / ppr, yy = y - (ridge(az, sd) * e0 + (pn ? pine(az) : 0)) * ppr; top = min(top, yy); g.lineTo(x, yy); } g.lineTo(W + 2, Hh + 2); g.closePath();
        const gg = g.createLinearGradient(0, top, 0, Hh); gg.addColorStop(0, c0); gg.addColorStop(1, c1); g.fillStyle = gg; g.fill();
        if (pn) { const az0 = SUNAZ + 0.0092, px0 = v.x + wrap(az0 - v.yaw) * ppr, yb = y - ridge(az0, sd) * e0 * ppr + 2; g.fillStyle = c0; for (let i = 0; i < 5; i++) { const w2 = 9 - i * 1.1, yy = yb - i * 7; g.fillRect(px0 - w2 * 0.62, yy - 6, w2 * 1.24, 6); g.beginPath(); g.moveTo(px0 - w2 - 4, yy - 5); g.lineTo(px0 + w2 + 4, yy - 5); g.lineTo(px0 + w2 * 0.6, yy - 8.5); g.lineTo(px0 - w2 * 0.6, yy - 8.5); g.closePath(); g.fill(); } g.fillRect(px0 - 0.8, yb - 47, 1.6, 12); } } }
    for (let L = 0; L < 2 && !tm; L++) { const far = L === 0, e0 = far ? 1 : 0.62; g.beginPath(); g.moveTo(-2, Hh + 2);
      for (let x = -2; x <= W + 2; x += 2) { const az = v.yaw + (x - v.x) / ppr; g.lineTo(x, y - ridge(az, far ? 0 : 2.7) * e0 * ppr); } g.lineTo(W + 2, Hh + 2); g.closePath();
      const c0 = far ? mixc(mixc('#1b2140', '#6e74a0', k), mixc('#2a2c4c', day ? '#9aa0c4' : '#b0788c', k), ew) : mixc(mixc('#141a34', '#4c547e', k), mixc('#1e2140', day ? '#7c84ac' : '#7e5c78', k), ew); g.fillStyle = c0; g.fill(); }
    if (BRN() && t > Q.roar && t < Q.roar + 2.6) { const a = t - Q.roar, q = K.proj(H[0], H[1] + 5, H[2]), e = sm5(seg(a, 0, 0.3)) * (1 - sm5(seg(a, 0.7, 2.6))), rr = (60 + 260 * (1 - Math.exp(-a * 1.6))) * ppr / 520;
      if (q.z < 1) { C.glow(q.x, q.y, rr * 1.25, '#ffb860', 0.5 * e, 1); const gr2 = g.createRadialGradient(q.x, q.y, rr * 0.35, q.x, q.y, rr * 1.2); gr2.addColorStop(0, 'rgba(255,214,140,0)'); gr2.addColorStop(0.55, `rgba(255,206,130,${(0.13 * e).toFixed(3)})`); gr2.addColorStop(1, 'rgba(255,170,90,0)');
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr2; g.beginPath(); g.arc(q.x, q.y, rr * 1.2, 0, TAU); g.fill(); g.restore(); } }
    return { x: sx, y: sy, vis, hz: y, r: R, el }; };

  /* ---------- Det som legges oppå (2D) ---------- */
  const fx = (S, t, P, q, sn) => { if (!S || !S.gr) return; const g = C.g;
    /* første bilde: solas glød spiser kantene hans (hellig_lys.md 22), og én svak linserefleks idet sola glir fram bak vingen (23) */
    if (t >= Q.see - 0.02 && t < Q.draw && sn && sn.vis) { const a = 1 - 0.35 * sm5(seg(t, Q.see + 1.5, Q.draw)); if (!GM('kontur')) C.glow(sn.x, sn.y, sn.r * 1.5, '#fff0c4', 0.2 * a, 1);
      const fk = hit(t, Q.see + 2.3, 1.3) * 0.5; if (fk > 0.01) { const dx = 256 - sn.x, dy = 192 - sn.y; for (const [u, r, c] of [[0.6, 9, '#ffd0a0'], [1.5, 16, '#c8e0ff'], [2.1, 7, '#ffe8b0']]) C.glow(sn.x + dx * u, sn.y + dy * u, r, c, 0.22 * fk, 1); } }
    if (t >= Q.draw && t < Q.top) { const p = path(t), q = K.proj(p[0], p[1], p[2]), a = seg(t, Q.draw, Q.draw + 0.3); if (q.z < 1) { C.glow(q.x, q.y, 20, '#ffe9b4', 0.2 * a, 1); C.glow(q.x, q.y, 7, '#fff6e0', 0.2 * a, 1); } }
    /* glorien rundt skyggen hans på tåka (hellig_lys.md 6): fargede ringer rundt motsolpunktet, og skyggen selv */
    if (t >= Q.top && t < Q.low) { const cp = K.camPos(), c = K.proj(cp.x + AS[0] * 1000, cp.y + AS[1] * 1000, cp.z + AS[2] * 1000), ppd = 384 / F7, a = seg(t, Q.top, Q.top + 0.25) * (1 - seg(t, Q.low - 0.2, Q.low));
      g.save(); g.globalCompositeOperation = 'lighter';
      const core = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, 3.4 * ppd); core.addColorStop(0, `rgba(255,250,236,${(0.3 * a).toFixed(3)})`); core.addColorStop(0.55, `rgba(255,236,190,${(0.12 * a).toFixed(3)})`); core.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = core; g.fillRect(c.x - 40, c.y - 40, 80, 80);
      for (const [r0, wd, k] of [[3.9, 1.5, 1], [7.2, 2.2, 0.42], [10.8, 3.0, 0.16]]) { const r1 = (r0 + wd) * ppd, q = g.createRadialGradient(c.x, c.y, (r0 - wd) * ppd, c.x, c.y, r1), al = v => (v * k * a).toFixed(3);
        q.addColorStop(0, 'rgba(90,130,255,0)'); q.addColorStop(0.22, `rgba(90,140,255,${al(0.2)})`); q.addColorStop(0.42, `rgba(110,225,130,${al(0.24)})`); q.addColorStop(0.6, `rgba(255,205,70,${al(0.32)})`); q.addColorStop(0.8, `rgba(255,80,50,${al(0.3)})`); q.addColorStop(1, 'rgba(255,60,40,0)');
        g.fillStyle = q; g.beginPath(); g.arc(c.x, c.y, r1, 0, TAU); g.fill(); }
      g.restore();
      const p = path(t), l = max(0, p[1] - 6) / -AS[1], s = K.proj(p[0] + AS[0] * l, 6, p[2] + AS[2] * l), d = hyp(p[0] + AS[0] * l - cp.x, 6 - cp.y, p[2] + AS[2] * l - cp.z), sz = 14.5 / d / (F7 * RAD) * 384;
      if (s.z < 1) { g.save(); g.translate(s.x, s.y); g.fillStyle = `rgba(26,24,44,${(0.62 * a).toFixed(3)})`; g.beginPath(); g.moveTo(-sz / 2, -sz * 0.03); g.quadraticCurveTo(-sz * 0.2, -sz * 0.12, 0, -sz * 0.05); g.quadraticCurveTo(sz * 0.2, -sz * 0.12, sz / 2, -sz * 0.03); g.quadraticCurveTo(sz * 0.2, sz * 0.03, sz * 0.05, sz * 0.05); g.lineTo(sz * 0.03, sz * 0.2); g.lineTo(-sz * 0.03, sz * 0.2); g.lineTo(-sz * 0.05, sz * 0.05); g.quadraticCurveTo(-sz * 0.2, sz * 0.03, -sz / 2, -sz * 0.03); g.fill(); g.restore(); } } };

  const SKIN = { bg: '#1a1006', top: '#ffd870', bot: '#7a4a0c', cap: '#ffe2a0', grad: ['#fffbe0', '#ffd24a', '#e08a1a'], lv: '#fff0c8', ink: [24, 14, 4] };
  X.reg('c3:250', { spid: 250, skin: SKIN, back, cues: [[Q.roar, 'cry']], roar: () => Q.roar,
    look(S, t, P, q, sn) { const k = dawnK(t);
      if (!GM('farge')) { const g = BRN() ? hit(t, Q.roar + 0.15, 2.6) : 0, sat = t < Q.see ? 0.86 : t < Q.draw ? 1 : mix(0.9, 1.04, sm5(seg(t, Q.plaza, Q.brake + 0.4))) + 0.3 * g;   /* runde 2 (hellig_lys.md 34): kaldt og dempet til han kommer, og full metning først i brølet */
        P.grade = { sat, tint: mixc('#ffffff', '#ffd596', 0.75 * g), exp: 1 - 0.1 * g }; } P.bloom = t >= Q.see && t < Q.draw ? 0.26 : 0.3; P.bloomT = t >= Q.see && t < Q.draw ? 0.9 : t >= Q.klang - 0.3 && t < Q.see && GM('sol') ? mix(0.78, 0.7, seg(t, Q.klang - 0.3, Q.swell + 0.6)) : 0.78; P.grain = 0.025;
      if (sn && sn.vis && t >= Q.klang - 0.2 && t < Q.see) P.rays = { x: sn.x, y: sn.y, a: (GM('straler') ? 0.45 : GM('sol') ? 0.24 : 0.6) * seg(t, Q.klang, Q.swell + 1.0), len: 0.95 };
      if (sn && sn.vis && t >= Q.see && t < Q.draw) P.rays = { x: sn.x, y: sn.y, a: 0.5 * (1 - 0.6 * hit(t, Q.see, 0.3)), len: 0.7 }; },   /* strålene er skyggene av vingene (hellig_lys.md 19) */
    over: (x, t, o) => X.plate(x, t - Q.name, Object.assign({ name: 'Ho-Oh', lv: 70, skin: SKIN }, o, { skin: SKIN })),
    fx });

  /* ---------- Arenaen i kampen ('c3:250a'): plassen foran Klokketårnet om høsten, slik filmen sluttet ----------
     Kameraet står fast og ser 8° opp, så Ho-Oh (Gen 5-bildet, lyst av stedet) står i lufta oppe til høyre med regnbuen bak seg og toppen av buen over tårnet, og din
     Pokémon står på steinhellene på plassen. Sola står bak kameraet (gyllent lys forfra, blåfiolette skygger). Stedet lever: trærne svaier, blader daler, klokkene ringer
     når han blir truffet, og når stedet slår til (Sacred Fire), reiser en søyle av gyllen ild seg rundt din Pokémon. I raseriet blir lyset rødere, buen sterkere, og glør stiger. */
  const ADAY = dirOf(SUNAZ, HS), TDAY = Q.name + 2;
  if (typeof ARENA !== 'undefined') ARENA.def(250, { yh: 196, use: [], pose: { cz: 1, k: 1, km: 1.9 },
    scene: S => { const g = C.g, gr = g.createLinearGradient(0, 0, 0, 262); gr.addColorStop(0, '#3d5fa6'); gr.addColorStop(0.6, '#7a9ccc'); gr.addColorStop(1, '#f0dcb4'); g.fillStyle = gr; g.fillRect(0, 0, 512, 262);
      const gd = g.createLinearGradient(0, 262, 0, 384); gd.addColorStop(0, '#c89a3a'); gd.addColorStop(1, '#6a6258'); g.fillStyle = gd; g.fillRect(0, 262, 512, 122); C.blob(140, 150, 150, '#fff0c8', 0.18, 1); C.blob(377, 150, 170, '#ffd890', 0.2, 1); },
    ev: { enter: { len: 0.6, cues: [[0, 'tick']] }, field: { len: 1.6, cues: [[0, 'rumble'], [0.45, 'hit'], [0.45, 'sfx', 'Sacred Fire']] }, rage: { len: 1.5, cues: [[0, 'rumble'], [0.5, 'cry']] } } });
  X.arena(250, {
    home: [H[0], 0, H[2]], foe: [377, 198], me: [190, 372], models: [], edge: null, env: { rim: '#ffd890', glow: '#000000', fog: '#8a8fae', glowH: 1, ink: '#2a1208' },
    cam: () => ({ fv: 42, cp: CB.slice(), kq: 0, tg: CBT.slice() }),
    place(K, T) { const S = stage(K, T, 1);
      /* Sacred Fire: en søyle av gyllen ild (lave, brede tunger nederst, smalere oppover; ild_royk.md 8), og glørne i raseriet (avlange, følger strømmen) */
      S.fire = K.pts(170, i => { const a = rnd(i, 501) * TAU, r = 0.25 + 1.2 * Math.sqrt(rnd(i, 502)); return { p: [cos(a) * r, 0.1, sin(a) * r * 0.7], v: [-cos(a) * r * 0.5, 7 + 9 * rnd(i, 503), -sin(a) * r * 0.35], b: 0.5 * rnd(i, 504), l: 0.7 + 0.6 * rnd(i, 505), z: 0.9 + 1.5 * rnd(i, 506) }; },
        { t0: -1e5, drag: 0.5, px: 120, sz0: 1, sz1: 0.3, c: ['#ffe9a8', '#ffb238', '#e8541a'], fade: 0.5, a: 0.32, add: 1 }); S.scene.add(S.fire);
      S.emb = K.pts(110, i => ({ p: [-40 + 80 * rnd(i, 511), 0.2 + 2 * rnd(i, 512), -60 + 70 * rnd(i, 513)], v: [0.5 * (rnd(i, 514) - 0.5), 1.2 + 1.6 * rnd(i, 515), 0.3], b: 6 * rnd(i, 516), l: 5 + 3 * rnd(i, 517), z: 0.16 + 0.2 * rnd(i, 518) }),
        { loop: 1, px: 60, sway: 0.8, c: ['#ffe9a0', '#ffb040', '#e0541c'], fade: 0.6, a: 0, add: 1 }); S.scene.add(S.emb);
      return S; },
    dress(S, K, T, fig, m) { S.meG = [m.x, 0, m.z]; },
    state(S, t, o, st) { const { p2, fT, pk } = st, fa = fT < 98 ? fT : -1, chg = fa >= 0 && fa < 0.45 ? fa / 0.45 : 0, zap = fa >= 0.45 ? Math.exp(-(fa - 0.45) * 2.4) : 0, fh = o.fh == null ? 99 : o.fh, fk = fh < 3 ? Math.exp(-fh * 2.6) : 0, rg = max(p2 * 0.7, pk), U = K.U();
      K.far(1500); light(S, 1, ADAY, 1); U.uKeyC.value.setRGB(1.06 + 0.06 * rg, 0.86 - 0.08 * rg - 0.2 * chg, 0.58 - 0.12 * rg - 0.2 * chg); if (rg > 0) U.uFogC.value.setRGB(0.66 + 0.16 * rg, 0.68 - 0.06 * rg, 0.8 - 0.22 * rg);
      S.lamp.forEach(m => { m.uniforms.uA.value = 0.5; }); S.grU.uWet.value = 0.3; S.mistM.uniforms.uMA.value = 0.14; S.fall.material.uniforms.uLA.value = 0.85;
      const rk = max(zap, fk); S.bells.forEach(b => { const a = rk * (b.top ? 1.1 : 0.7); b.g.rotation.set(a * 0.45 * sin(t * 13 + b.j), 0, a * 0.45 * cos(t * 11 + b.j * 1.7)); }); S.cluster.forEach((b, j) => { b.g.rotation.set(rk * 0.3 * sin(t * 11.5 + j * 1.9), 0, rk * 0.26 * cos(t * 9.5 + j)); });
      S.lifeU.uLR.value.w = 0; S.lifeU.uSway.value = 0.8 + 1.8 * fk + 2.6 * zap + 0.6 * rg;
      /* buen står hel; sterkere og med fersk dis når stedet slår til og i raseriet */
      S.bowU.uPh.value.set(400, -8, 0.15 + 0.5 * rg + 0.7 * zap, 0); S.bowU.uBA.value = 0.8 + 0.25 * rg + 0.3 * zap; S.bow.position.set(CB[0], CB[1], CB[2]);
      S.fire.visible = fa >= 0.4 && fa < 2.6; if (S.fire.visible) { const g = S.meG || [-7, 0, 0]; S.fire.position.set(g[0], 0, g[2] - 0.6); S.fire.material.uniforms.uT0.value = t - (fa - 0.45); }
      S.emb.material.uniforms.uA.value = 0.85 * rg; S.zap = zap; S.fk = fk; S.chg = chg; S.rg = rg; },
    back: (S, t) => back(S, TDAY),
    scene(As, S3, sn, q) { const P = q.P, zap = S3.zap || 0, fk = S3.fk || 0, chg = S3.chg || 0, rg = S3.rg || 0;
      /* Lyset på figurene: sola forfra (varmt), himmelen i skyggene, og en kjølig rand ovenfra; ilden lyser din Pokémon nedenfra når stedet slår til */
      C.lightSet({ amb: C.blend('#fff3e2', '#ffd6b0', rg), sat: 1.04, lift: '#241c30', lights: [{ col: C.blend('#ffe6a8', '#ffb070', rg), a: 0.14 + 0.3 * fk, h: 0.5 }], rim: [{ col: '#cfe0ff', dx: -0.5, dy: -1, a: 0.3 }],
        me: { amb: C.blend('#fff1e0', '#b8a898', 0.5 * chg), sat: 1.02, lights: [{ col: '#fff0b0', a: 0.08 + 0.6 * zap, h: 0.6, top: 1 }], rim: [{ col: '#ffd890', dx: 0.6, dy: -1, a: 0.3 + 0.45 * zap }] } });
      C.contact(As.me[0], As.me[1] - 3, 60 * As.mk, { a: 0.42, col: '#1a1428', sy: 0.2 });
      P.bloom = 0.3 + 0.22 * zap + 0.06 * rg; P.bloomT = 0.78; P.vig = 0.3 + 0.15 * chg; P.grain = 0.025; if (zap > 0.5) P.sh = (P.sh || 0) + 1.4 * zap; },
  });
})();
