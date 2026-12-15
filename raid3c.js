'use strict';
/* Fokusdex – cutscenene i 3D: verktøykassa alle artene bygger på (G3C). Motoren og stilen står i raid3d.js; hver art har sin egen fil i c3/ (c3/383.js er Groudon),
   og den hentes først når et raid med arten viser seg (G3C.load), så appen ikke leser 47 arters cutscener ved oppstart.
   En art er ett sted bygget i 3D, ett sammenhengende skuespill (act) og kameraer som klipper mellom bilder av det (shots), og den gir:
     'c3:<art>'   introen før raidet: ender i brølet med navnet og nivået, venter på Continue, og går ut i virvel og hvitt blink rett inn i kampen
     'c3:<art>p'  forvandlingen ved raseriet (Primal, Mega), hvis arten har en: kort, kan hoppes over, og ender i et hvitt blink tilbake til kampen
     'c3:<art>a'  arenaen i kampen: samme sted fra et fast kamera, med den legendariske som Gen 5-bilde lyst av stedet
     'c3:<art>b'  arenaen med den legendariske som 3D-figur i spritekorn (bare Groudon og Kyogre)
   Koblingen i appen (bui.js: legendIntro, primalCut, drawBattle; arena.js) er skrevet med disse navnene og finner en ny art selv.
   Det arten selv må lage, og det verktøykassa gjør for den, står i work/RAIDS3D.md («Oppskriften for en ny art»).
   Tyngden i bevegelsene: forvarsel (trekker seg sammen før den slår ut), overskudd (back: forbi målet og tilbake), en dempet fjær etter hvert nedslag (sq). */
const G3C = (() => {
  /* ARTS: artene som har en fil i c3/. Legg til nummeret når fila finnes (og fila i FILES i sw.js). */
  const X = { ARTS: [383, 382, 144, 493, 150, 491, 249, 250, 386, 384, 487, 483, 484, 646, 643, 644, 649, 385, 647, 492, 648, 251, 494, 486], NOI: [], snd: {}, sfx: [], base: 'c3/' }, jobs = {};   /* NOI: fila finnes, men arten selv har ingen intro i 3D ennå (150: bare Shadow Mewtwo, 'c3:dk150') */
  const ok = typeof G3D !== 'undefined' && typeof CINE !== 'undefined';
  X.has = id => ok && X.ARTS.indexOf(+id) >= 0 && X.NOI.indexOf(+id) < 0; X.hasDk = () => ok && X.ARTS.indexOf(150) >= 0;
  /* arn1 (arenaløftet 15.12): arter med en fil i c3/ som bare har KAMPARENAEN (introen er sprite-filmen som før). ARN_A og ARN_B er de to Fable-bolkene
     (dev/raids3d/arena_fable_A.md og _B.md): legg nummeret på din egen linje når fila finnes (og fila i FILES i sw.js). X.arn(id): arten har en slik fil. */
  X.ARN_A = [378, 480, 482, 377, 379, 481];
  X.ARN_B = [145, 645, 641, 642, 485, 146];
  X.ARN_D = [243, 244, 245, 380, 381, 488, 638, 639, 640];   /* arn3: bolk D */
  X.arn = id => ok && !X.has(id) && (X.ARN_A.indexOf(+id) >= 0 || X.ARN_B.indexOf(+id) >= 0 || X.ARN_D.indexOf(+id) >= 0);
  /* tarn1 (arenaløftet 15.12, bolk C): ARENAER I TRENERKAMPENE, én fil per familie (c3/t_<familie>.js; dev/raids3d/arena_fable_C.md). TARN_C = familiene som har en fil.
     tFam(tr): familien til en trener. tKey(tr): den første nøkkelen ARENA har ('t:<bilde>' (rocketgrunt, brock, nf:1 …), 't:<navn>', 't:<klasse>:<type>', 't:<klasse>', 't:<tr.arena>'), ellers ''. */
  X.TARN_C = ['nf', 'gym', 'e4', 'evil', 'rival', 'field', 'brain'];
  X.tFam = tr => !tr || tr.wild ? '' : tr.gd ? 'gym' : tr.nf || tr.kind === 'warden' ? 'nf' : tr.kind === 'trainer' ? 'field' : /^evil/.test(tr.kind) ? 'evil' : ['gym', 'e4', 'rival', 'brain'].indexOf(tr.kind) >= 0 ? tr.kind : '';
  X.tHas = tr => ok && !!X.tFam(tr) && X.TARN_C.indexOf(X.tFam(tr)) >= 0;
  X.tKey = tr => { if (!tr || tr.wild || typeof ARENA === 'undefined') return ''; if (tr.gd && ARENA.has('t:gym:' + tr.gd.ty)) return 't:gym:' + tr.gd.ty;   /* gd1: Gym Leader i hallen til typen din */ for (const k of ['t:' + String(tr.img || '').split('|')[0], 't:' + tr.n, 't:' + tr.kind + ':' + tr.ty, 't:' + tr.kind, 't:' + tr.arena]) if (ARENA.has(k)) return k; return ''; };
  { const tj = {}, src = n => tj[n] || (tj[n] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = X.base + n + '.js'; s.onload = () => res(true); s.onerror = () => { tj[n] = null; s.remove(); rej(new Error('c3 ' + n)); }; document.head.appendChild(s); }));
    X.tLoad = tr => X.tHas(tr) ? ((X.fx || !G3D.K) ? Promise.resolve() : src('fx').catch(() => 0)).then(() => src('t_' + X.tFam(tr))) : Promise.reject(new Error('no t')); }
  /* Henter artens fil (én gang). Feiler den (ikke nett, ikke mellomlagret), kan den prøves igjen senere, og sprite-introen spilles i mellomtiden. */
  X.load = id => { id = +id; if (!ok || (X.ARTS.indexOf(id) < 0 && !X.arn(id))) return Promise.reject(new Error('no c3 ' + id));
    return jobs[id] || (jobs[id] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = X.base + id + '.js'; s.onload = () => res(true); s.onerror = () => { jobs[id] = null; s.remove(); rej(new Error('c3 ' + id)); }; document.head.appendChild(s); })); };
  /* Til bakgrunnen (raidvarselet, raidkortet): artens fil, motoren og modellene til introen og kampen hentes, uten at noe bygges eller tegnes. */
  X.warm = id => X.load(id).then(() => G3D.warm('c3:' + id)).then(() => G3D.has('c3:' + id + 'b') ? G3D.warm('c3:' + id + 'b').catch(() => 0) : 0).then(() => true);
  /* DEPS (4.7 Dialga): filer i c3/ som flere arter deler (Spear Pillar, c3/sp.js: Dialga og Palkia). De hentes én gang, foran artens egen fil. */
  X.DEPS = { 483: ['sp'], 484: ['sp'], 493: ['fx'], 144: ['fx'], 250: ['fx'], 644: ['fx'], 643: ['fx'] }; { const load0 = X.load, dj = {}, dep = n => dj[n] || (dj[n] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = X.base + n + '.js'; s.onload = () => res(true); s.onerror = () => { dj[n] = null; s.remove(); rej(new Error('c3 ' + n)); }; document.head.appendChild(s); }));
    X.load = id => { const d = ok && (X.DEPS[+id] || (X.arn(id) ? ['fx'] : null)); return d ? Promise.all(d.map(dep)).then(() => load0(id)) : load0(id); }; }
  if (!ok) return X;
  const K = G3D.K, C = CINE.kit, { sin, cos, PI, TAU, abs, max, min, floor, c01, mix, seg, io, eo, ei, back, hit, rnd, hex } = K, kf = C.kf;
  X.DEPS[487] = ['br'];   /* Giratina runde 2 (Opus 8.12): treneren er Brendan-standarden */
  X.DEPS[150] = ['br'];   /* Mewtwo 4.6: treneren på hylla */
  X.DEPS[383] = ['fx'];   /* Groudon runde 11.12: flammene fra den felles verktøykassa (c3/fx.js) */
  X.DEPS[384] = ['fx', 'br'];   /* Brendan, personen i introen (c3/br.js, G3C.br; Rayquaza del 3, Opus 8.12). En art som vil ha ham, legges til her med 'br' */
  X.DEPS[646] = ['fx'];   /* Kyurem runde 10 (Fable 11.12): den felles verktøykassa for effekter (c3/fx.js, G3C.fx) */
  X.DEPS[386] = ['fx'];   /* Deoxys (v2-stor-a 15.12): nedslaget på månen med verktøykassa */
  X.DEPS[494] = ['fx'];   /* Victini v3 (Fable 15.12): den felles verktøykassa for effekter (c3/fx.js) */
  X.DEPS[486] = ['fx'];   /* Regigigas (c3/486.js, v5): den felles verktøykassa for effekter (c3/fx.js: korn, slør, ringen, føttene og stegene) */

  /* ---------- Småting alle bruker ---------- */
  X.lerpC = (u, a, b, k) => { const x = hex(a), y = hex(b); u.value.setRGB(mix(x[0], y[0], k), mix(x[1], y[1], k), mix(x[2], y[2], k)); };
  X.col3 = (u, k, a, b, c) => { if (k < 0.5) X.lerpC(u, a, b, k * 2); else X.lerpC(u, b, c, k * 2 - 2 + 1); };
  X.sq = (t, t0, f, d) => { const a = t - t0; return a < 0 ? 0 : Math.exp(-(d || 6) * a) * cos((f || 13) * a); };   /* fjæringen etter et nedslag */

  /* ---------- Fjærene: det som henger etter, og tyngden (Bevegelse, 24.11) ----------
     Haler, tentakler, finner, vingefjær og kapper følger roten eller hodet med fjærfysikk (en dempet fjær per ledd), ikke med fast forsinkelse per ledd.
     Alt er en ren funksjon av tiden, som resten av motoren: fjærene regnes fra t0 i faste steg (1/240 s) med en lagret tilstand hvert kvarte sekund, så bildet
     på tiden t er det samme om filmen spilles, spoles eller hoppes i (og regnes på høyst et kvart sekund når den spoles bakover). Målene (src, drive, pose)
     må også være rene funksjoner av tiden (de samme formlene som i act), aldri lest av figuren. Ingen bibliotek. Reglene: work/RAIDS3D.md, «Bevegelse».
     X.follow(src, o) → f(t): følger målet src(t) (et tall eller en liste: en vekt, vinkler, kameraets plass) som en dempet fjær. Et sprang i målet blir en myk
       start (farten starter i null), en bevegelse dit og et lite overskudd før den faller på plass. o = { f: egenfrekvensen i Hz (1,2; lavere = tyngre og tregere),
       z: dempingen (0,45 = et tydelig overskudd, 0,7 = et lite, 1 = ingen), t0: fra når (før t0 står den i målet), dt }.
       Eksempel: const v = X.follow(t => t < Q.ROAR ? 0 : 1, { f: 1.1, z: 0.5, t0: Q.ROAR - 1 }); g.add(ROAR, v(t)).
       Hodet leder: samme mål med høyere f for hodet (1,6) enn for kroppen (0,9), så hodet er framme først og kroppen kommer etter.
     X.chain(o) → kjeden: o = { bones: ledd fra roten og ut (roller som i posene), drive: t → [rx, ry, rz] (ankeret: roten eller hodet, i posenes rom),
       pose: (t, i) → [rx, ry, rz] (leddets egen stive pose; valgfri), f: Hz i leddet innerst (1,6), fo: frekvensen ganges med dette per ledd utover (0,8: tuppen er
       tregest og pisker mest), z (0,35), lim: høyeste avvik per ledd i radianer (mykt tak; valgfri), t0, dt }. Hvert ledd følger leddet innenfor seg (det innerste
       følger ankeret), så tuppen henger mest etter og slår forbi når ankeret stanser. at(t) → avviket fra den stive posen per ledd ([[rx, ry, rz], …], legges oppå
       posen); add(f, t, w) legger det på figuren f. Flytting av roten tas med som en vinkel i drive (halen henger etter når kroppen løftes: [0, −k · høyden(t), 0]).
     X.freeze(t, list, n, cu) → figurens tid: de n bildene (1/30 s; standard 3) fra hvert nedslag i list står stille, og så tar figuren igjen tiden i løpet av cu
       sekunder (0,3) uten sprang. Bare for figurens skuespill; låta, kameraet og effektene går som før. Store arter: 2–4 bilder ved nedslag.
     X.noise(t, seed, hz) → jevn støy i −1..1 (verdistøy i to lag, femtegradskurve mellom punktene).
     X.handheld(src, o) → f(t): kameraet som holdes av en hånd: src(t) = [px, py, pz, tx, ty, tz] (banen) med kameraets liv i grader (X.camLiv, under; fjæra med målfart).
       o = { f (1,6), z (0,8), amp: [plassen, siktet] i enheter (forholdet til standarden 0,025 i siktet beholdes), seed, t0, rig, fov }. Ett per klipp med t0 = klippets
       start, så kameraet ikke fjærer fra forrige klipp. Gir [px, py, pz, tx, ty, tz] til K.cam. */
  const SPR = { dt: 1 / 240, mark: 60 };   /* steget, og hvor mange steg mellom hver lagrede tilstand (60 · 1/240 = et kvart sekund) */
  /* Kjernen: n frihetsgrader (plass og fart i én liste), init(s) gir starttilstanden i t0, step(s, t, dt) ett steg. Gir st(t): tilstanden på steget nærmest t
     (st.tk = stegets tid). Går filmen framover, regnes det videre derfra; spoles den bakover, startes det fra den lagrede tilstanden før t. */
  const springSim = (n, init, step, o) => {
    const dt = o.dt || SPR.dt, t0 = o.t0 || 0, M = SPR.mark, marks = [], s = new Float64Array(2 * n); let at = -1;
    const st = t => { const k = max(0, Math.round((t - t0) / dt));
      if (at < 0 || at > k) { if (!marks.length) { const s0 = new Float64Array(2 * n); init(s0); marks.push(s0); } const m = min(floor(k / M), marks.length - 1); s.set(marks[m]); at = m * M; }
      while (at < k) { step(s, t0 + at * dt, dt); at++; if (at % M === 0 && at / M === marks.length) marks.push(Float64Array.from(s)); }
      st.tk = t0 + at * dt; return s; };
    return st; };
  const vec = (v, n) => typeof v === 'number' ? [v] : v || new Array(n).fill(0);
  X.follow = (src, o) => { o = o || {}; const t0 = o.t0 || 0, w = TAU * (o.f || 1.2), z = o.z == null ? 0.45 : o.z, one = typeof src(t0) === 'number', n = vec(src(t0)).length;
    /* o.mf (målfart, REGLER del 4 «Kameraets liv»): fjæra får også målets fart (bakoverdifferanse over 1/240 s), så etterslepet ligger på endringene i farten,
       ikke på den jevne farten (et mål i jevn fart følges uten etterslep; feilen drives av målets akselerasjon). Uten mf som før, tall for tall. */
    const mf = !!o.mf, hv = 1 / 240, vel = (t, v) => { const u = vec(src(t - hv), n), d = []; for (let j = 0; j < n; j++) d.push((v[j] - u[j]) / hv); return d; };
    const st = springSim(n, s => { const v = vec(src(t0), n), d = mf ? vel(t0, v) : null; for (let j = 0; j < n; j++) { s[j] = v[j]; s[n + j] = d ? d[j] : 0; } }, mf
      ? (s, t, dt) => { const v = vec(src(t), n), d = vel(t, v); for (let j = 0; j < n; j++) { s[n + j] += (w * w * (v[j] - s[j]) + 2 * z * w * (d[j] - s[n + j])) * dt; s[j] += s[n + j] * dt; } }
      : (s, t, dt) => { const v = vec(src(t), n); for (let j = 0; j < n; j++) { s[n + j] += (w * w * (v[j] - s[j]) - 2 * z * w * s[n + j]) * dt; s[j] += s[n + j] * dt; } }, o);
    return t => { if (t <= t0) { const v = src(t); return one ? v : Array.from(v); } const s = st(t); return one ? s[0] : Array.from(s.subarray(0, n)); }; };
  X.chain = o => {
    const B = o.bones || [], n = o.n || B.length, t0 = o.t0 || 0, f0 = o.f || 1.6, fo = o.fo == null ? 0.8 : o.fo, z = o.z == null ? 0.35 : o.z, lim = o.lim || 0;
    const W = Array.from({ length: n }, (_, i) => TAU * f0 * Math.pow(fo, i)), Z3 = [0, 0, 0], drv = t => o.drive ? o.drive(t) : Z3, pz = (t, i) => o.pose ? o.pose(t, i) || Z3 : Z3, N = 3 * n;
    /* s[3i + c] = leddets vinkel i kjedens rom (ankeret pluss alle leddene innenfor), s[N + 3i + c] = farten. Målet for et ledd er leddet innenfor pluss leddets egen pose. */
    const st = springSim(N, s => { const a = drv(t0); for (let c = 0; c < 3; c++) { let p = a[c] || 0; for (let i = 0; i < n; i++) { p += pz(t0, i)[c] || 0; s[3 * i + c] = p; s[N + 3 * i + c] = 0; } } },
      (s, t, dt) => { const a = drv(t); for (let i = 0; i < n; i++) { const p = pz(t, i), w = W[i];
        for (let c = 0; c < 3; c++) { const q = 3 * i + c, tg = (i ? s[q - 3] : a[c] || 0) + (p[c] || 0); s[N + q] += (w * w * (tg - s[q]) - 2 * z * w * s[N + q]) * dt; s[q] += s[N + q] * dt; } } }, o);
    const C = { bones: B, n,
      at(t) { const out = []; if (t <= t0) { for (let i = 0; i < n; i++) out.push([0, 0, 0]); return out; } const s = st(t), tk = st.tk, a = drv(tk);
        for (let i = 0; i < n; i++) { const p = pz(tk, i), r = [0, 0, 0];
          for (let c = 0; c < 3; c++) { const q = 3 * i + c; let d = s[q] - (i ? s[q - 3] : a[c] || 0) - (p[c] || 0); if (lim) d = lim * Math.tanh(d / lim); r[c] = d; } out.push(r); }
        return out; },
      add(f, t, w) { const r = C.at(t); w = w == null ? 1 : w; for (let i = 0; i < n && i < B.length; i++) f.add({ [B[i]]: r[i] }, w); return r; } };
    return C; };
  X.freeze = (t, list, n, cu, big) => { if (big) return X.frysStor(t, list, cu);   /* filmens største slag (big): 7 bilder og skjelvet i bildet (X.frysStor, under) */ const d = (n == null ? 3 : n) / 30; cu = cu || 0.3;
    for (const h of list || []) { if (t < h) continue; if (t < h + d) return h; if (t < h + d + cu) return t - d * (1 - io((t - h - d) / cu)); }
    return t; };
  const nz1 = (x, s) => { const i = floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return mix(rnd(i, s), rnd(i + 1, s), u) * 2 - 1; };
  X.noise = (t, seed, hz) => { const x = t * (hz || 0.6), s = seed || 0; return 0.72 * nz1(x, s) + 0.28 * nz1(x * 2.17 + 3.1, s + 11); };
  X.handheld = (src, o) => { o = o || {}; let ny = null; return t => { ny = ny || X.camLiv(src, { t0: o.t0, f: o.f, z: o.z, dt: o.dt, amp: o.amp, seed: o.seed, rig: o.rig, fov: o.fov }); return ny(t).slice(0, 6); }; };

  /* De felles fra REGLER del 4 «Alle filmer» (steg 0 mandag 30.11) er faste fra v108 (af10): kameraets liv i grader (under), det største nedslaget (X.frysStor) og disen
     fra null (raid3d.js). De gamle utgavene og bryterne G3D.alt.kam, .frys og .dis er slettet (git show 180d240:raid3c.js). */

  /* ---------- Kameraets liv i grader (REGLER del 4 «Kameraets liv»; research/risting.md 1–6 og 21, rask_bevegelse.md 1–4, kjemper.md strid 3) ----------
     Livet er dreining, ikke forflytning: tre lag i grader ganget med linsa (fov/45, så utslaget i bildet blir likt i en vid og en lang linse; i dag er skjelvet i enheter
     og 13 × sterkere tett på enn langt unna), det største utslaget i det tregeste laget, stampen større enn giringen (0,7 ×), ingen rull og ingen flytting av kameraet.
     Synlig fra steg 0 mandag 30.11 (af5; Jazz 26.11: «La nesten ikke merke til noen forskjell»): rundt tre ganger så store vinkler som i af1 (hand 1,2° på 0,09 Hz, før 0,3°
     på 0,12), og lagene under 0,2 Hz er én oktav glatt støy (X.noise har et lag på 2,17 ×, som la 0,12 Hz-laget på 0,26 Hz, midt i kvalmebåndet 0,2–0,4 Hz). Fjæra har målfart (X.follow mf), så etterslepet ligger på endringene i farten og ikke spiser rommet foran.
     X.LIV: lagene per tenkt rigg, [[grader, Hz], …]: hand (en operatør på bakken), kran, heli og drone (glir), stativ (nesten ingenting).
     X.liv(c, t, o): dreier siktet i c = [px, py, pz, tx, ty, tz] om kameraets plass; o = { fov, rig (navn eller lagene), seed, w (0–1), amp (ganger) }.
     X.camLiv(src, o): ett klipp med liv, som filmenes camLive: src(t) → [px, py, pz, tx, ty, tz, fov, (rull)] (uten fov: o.fov, tall eller funksjon av t);
       o = { t0, f (1,6), z (0,8), tIn (livet tones inn over 0,6 s), tEnd og ut (etterslepet og livet tones ut, så kameraet står på banen fra tEnd), rig, seed,
       amp (et tall, eller filmens gamle [plass, sikt] i enheter: forholdet til standarden 0,025 i siktet beholdes, så et rolig klipp er rolig også i grader) }. */
  X.LIV = { hand: [[1.2, 0.09], [0.45, 0.75], [0.15, 1.8]], kran: [[0.9, 0.07], [0.18, 0.45], [0.03, 1.6]], heli: [[0.8, 0.08], [0.2, 0.5], [0.12, 2.2]], drone: [[0.7, 0.07], [0.12, 0.45]], stativ: [[0.06, 0.1], [0.02, 0.8]],
    storm: [[1.2, 0.08], [0.3, 0.5], [0.18, 2.2]] };   /* storm: helikopteret i en storm (heli × 1,5; Kyogre, af8) */   /* af5 (før, af1: hand [[0.3, 0.12], [0.12, 0.7], [0.04, 1.8]], kran [[0.2, 0.1], [0.06, 0.6], [0.02, 1.6]], heli [[0.25, 0.1], [0.08, 0.5], [0.02, 1.4]], drone [[0.22, 0.1], [0.06, 0.45]]) */
  X.KAMK = 4;   /* Kyogres båt (camLive): vinklene ganger 4 (af8; af5 hadde 3, og ny − v98 ble 4,3 px rms i Kyogre, under 6) */
  X.noiseL = (t, s, hz) => hz < 0.2 ? nz1(t * hz, s) : X.noise(t, s, hz);   /* som X.noise, men under 0,2 Hz én oktav (ingenting i kvalmebåndet 0,2–0,4 Hz; af8) */
  X.liv = (c, t, o) => { o = o || {}; const L = Array.isArray(o.rig) ? o.rig : X.LIV[o.rig || 'hand'] || X.LIV.hand, sd = o.seed || 1, k = (o.fov || 45) / 45 * PI / 180 * (o.w == null ? 1 : o.w) * (o.amp == null ? 1 : o.amp);
    const nz = (s, hz) => hz < 0.2 ? nz1(t * hz, s) : X.noise(t, s, hz);   /* under 0,2 Hz: én oktav (ingenting i kvalmebåndet 0,2–0,4 Hz) */
    if (!(k > 0)) return c; let yw = 0, pt = 0; L.forEach(([a, hz], i) => { pt += a * nz(sd + 7 * i, hz); yw += 0.7 * a * nz(sd + 40 + 7 * i, 0.9 * hz); });
    const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], d = Math.hypot(dx, dy, dz) || 1, hh = Math.hypot(dx, dz) || 1, sy = Math.tan(yw * k * (1 - io(seg(abs(dy) / d, 0.6, 0.95)))) * d;   /* et kamera som ser nesten rett ned eller opp (over 37°), får ikke giring: siktet sideveis snur retningen rundt loddlinja, og bildet ruller (Kyogres bilde ovenfra, −83°: 2–4° rull; af8) */
    c[3] -= dz / hh * sy; c[4] += Math.tan(pt * k) * d; c[5] += dx / hh * sy; return c; };
  X.camLiv = (src, o) => { o = o || {}; const lag = X.follow(t => src(t).slice(0, 6), { f: o.f || 1.6, z: o.z == null ? 0.8 : o.z, t0: o.t0, dt: o.dt, mf: 1 }), ut = o.ut || 1;
    const am = Array.isArray(o.amp) ? o.amp[1] / 0.025 : o.amp == null ? 1 : o.amp;
    return t => { const v = src(t), c = G3D.dbgKey ? v.slice(0, 6) : lag(t), e = o.tEnd != null ? 1 - io(seg(t, o.tEnd - ut, o.tEnd)) : 1, w = (o.tIn != null ? io(seg(t, o.tIn, o.tIn + 0.6)) : 1) * e;
      for (let i = 0; i < 6; i++) c[i] = v[i] + (c[i] - v[i]) * e;
      X.liv(c, t, { fov: v.length > 6 ? v[6] : typeof o.fov === 'function' ? o.fov(t) : o.fov || 45, rig: o.rig, seed: o.seed, w, amp: am });
      return v.length > 6 ? c.concat([v[6], v[7] || 0]) : c; }; };

  /* ---------- Det største nedslaget (REGLER del 4; research/filmatiske_oyeblikk.md 20 og strid 1, kjemper.md strid 1; steg 0, fast fra v108) ----------
     Bare filmens største slag (big i X.freeze) står 7 bilder (0,23 s; Smash fryser 0,25–0,5 s på et tungt slag, og 3 bilder er det letteste), med litt restfart (6 %:
     den som slår, rører seg nesten umerkelig) og et skjelv i BILDET (af5, steg 0 mandag 30.11): 7,5 Hz, to bilder hver vei i 30 bilder/s, avtar som (1 − u)² over de
     7 bildene, mest loddrett, lagt som hendelsen 'z' i ristingen (raid.js). Før (af1–af3) lå en vibrasjon på 0–0,02 s i figurens tid, og den
     synte ikke (figuren står nesten stille i slaget). Så tar figuren igjen tiden på cu sekunder uten sprang. Låta, ristingen, kameraet og effektene går på t som før. */
  const FZA = 5, FZD = 7 / 30;   /* skjelvet: styrken i S.post.sh-tall (2 · 5 · 0,71 ≈ 7 px i første bilde av 384, rundt 5 punkter på en telefon; af6: 3 ga 4 px, som ikke syntes) og lengden */
  X.frysStor = (t, list, cu) => { const d = FZD, r = 0.06; cu = cu || 0.3;
    for (const h of list || []) { if (t < h) continue; const a = t - h;
      if (a < d) { const S = G3D.curS; if (S && S.post && !S.post.fz) { S.post.fz = 1; skA(S, ['z', a, FZA, d]); } return h + r * a; }   /* skjelvet i bildet: én gang per bilde (G3D.curS: scenen som stilles nå) */
      if (a < d + cu) return t - d * (1 - r) * (1 - io((a - d) / cu)); }
    return t; };

  /* ---------- Ristingen som hendelser (oppdrag_risting.md, 26.11 natt) ----------
     Filmene skriver ristingen i S.post.sh som før (tallet: det som ikke er pakket inn, rister som en jevn rumling), men hvert ledd pakkes inn, så ristingen
     (raid.js, «Ristingen») vet hva det er.
       X.hk(S, t, t0, d, a, ty, dir) = a · hit(t, t0, d): et slag på t0 med styrken a (t er tiden leddet bruker, også en forskjøvet tid som Articunos s).
       X.hks(S, t, [t0, …], d, a, ty, dir) = a · (hit(t, t0, d) + …) · X.rk(S, v, hz) = v: et nivå som varer (rumling på hz, standard 1,8; 'v' = fart).
       X.ev(S, ty, alder, a, dir, d) og X.rv(S, v, hz): en hendelse og et nivå uten tall i dag · X.tatt(S, v) = v: et tall i dag som hendelsene står for.
     ty: 's' slag (standard), 'e' eksplosjon, 'f' fotsteg eller søyle, 'b' brøl, 'p' et tog av små støt eller en lang rumling. dir: hvor bildet sparkes, i grader
     (0 = høyre, 90 = ned), eller kildens plass i verden [x, y, z] (X.skDir); uten den nesten loddrett ned, og fotsteg rett opp (kameraet dupper ned). Det som ikke
     er pakket inn, rister som en jevn rumling etter tallet. */
  const skA = (S, e) => { const p = S.post; (p.sk || (p.sk = [])).push(e); }, skV = (S, v) => { S.post.skv = (S.post.skv || 0) + v; return v; };
  /* Kildens plass i verden → retningen bildet sparkes (gjøres om i X.reg når kameraet for bildet er satt): kameraet dyttes bort fra kilden, så bildet sparkes mot
     den, fra midten av bildet mot der kilden er (kontrollen 26.11; risting.md 8–9). Nær midten (under 30 px) og bak kameraet loddrett ned som uten kilde; 30–120 px glir over. */
  X.skDir = p => { const q = K.proj(p[0], p[1], p[2]); if (!(q.z < 1)) return 90; const dx = q.x - 256, dy = q.y - 192, r = Math.hypot(dx, dy) || 1, w = c01((r - 30) / 90);
    return Math.atan2(w * dy / r + (1 - w), w * dx / r) * 180 / PI; };
  X.hk = (S, t, t0, d, a, ty, dir) => { skA(S, [ty || 's', t - t0, a, d, dir]); return skV(S, a * hit(t, t0, d)); };
  X.hks = (S, t, L, d, a, ty, dir) => { let s = 0; for (const t0 of L) { s += hit(t, t0, d); skA(S, [ty || 's', t - t0, a, d, dir]); } return skV(S, a * s); };
  X.rk = (S, v, hz) => { skA(S, ['r', v, hz]); return skV(S, v); };
  X.ev = (S, ty, u, a, dir, d) => { skA(S, [ty || 's', u, a, d, dir]); };
  X.rv = (S, v, hz) => { skA(S, ['r', v, hz]); };
  X.tatt = (S, v) => skV(S, v);

  /* ---------- Brølet ---------- (Jazz 18.11: «ikke tykke streker»): tynne gnister ut fra kjeften, lydbølger som brer seg fra den (forvrengningsringer i fxgl.js) og
     et rykk i bildet. mouth(S, f, t0, t) i kameraet som filmer brølet: f = figuren, t0 = når brølet startet, S.rw = hvor åpent (0–1). Kjeften er rollen 'Jaw'. */
  X.mouth = (S, f, t0, t, len) => { const j = f.at('Jaw'), m = K.proj(j.x, j.y, j.z); S.post.spx = m.x / 2; S.post.spy = m.y / 2; S.post.spr = 0.1; S.post.spd = 0.9 * S.rw * hit(t, t0, len || 2.4); S.mouth = m; if (S.spc) S.post.spc = S.spc; };   /* S.spc: stedets farge på gnistene (standard oransje) */
  X.roarFx = (S, t, P, t0) => { const a = t - t0, m = S.mouth; if (a < 0 || a > 2.9 || !m || m.z >= 1 || !(S.rw > 0.05)) return; const sk = P.shock || (P.shock = []);
    for (let i = 0; i < 3; i++) { const ph = (a / 0.72 + i / 3) % 1; if (a - ph * 0.72 < -0.01) continue; sk.push({ x: m.x, y: m.y, r: 14 + ph * 300, w: 26, a: 20 * (1 - ph) * S.rw }); }
    P.bulge = { x: m.x, y: m.y, r: 210, a: 0.2 * hit(t, t0, 0.3) }; };

  /* ---------- Navneskiltet ---------- Navnet og nivået, i figurens oppløsning (256 × 192 ganger def.fig). Det viktige ligger innenfor x 32–224, som er det en
     smal skjerm viser. a = sekunder siden skiltet startet. o = { name, cap, lv, sign: tegnet i stedet for nivået (forvandlingen), skin, deco(x, a, w, sk) }.
     Skiltet er i stedets materiale (RAIDS.md regel 3): skin er et av SKIN (lava, sea, ice) eller artens eget { bg, top, bot, cap, grad: [lys, midt, mørk], lv, ink }.
     ink er fargen på kanten rundt teksten (G3D.text), og sendes med av reg. Lange navn krympes så de får plass foran nivået. */
  X.SKIN = { lava: { bg: '#170709', top: '#ff8a1a', bot: '#7a1c0a', cap: '#ffb060', grad: ['#fff2b0', '#ffa828', '#f0541a'], lv: '#ffe8c0', ink: [22, 8, 10] },
    sea: { bg: '#061320', top: '#58c8ff', bot: '#0c3a66', cap: '#8fd4ff', grad: ['#f2fbff', '#7cc8ff', '#2a7fd8'], lv: '#d8f0ff', ink: [5, 14, 28] },
    ice: { bg: '#0d1422', top: '#cfeeff', bot: '#3d5c8a', cap: '#b8dcff', grad: ['#ffffff', '#cfe9ff', '#8ab4ea'], lv: '#eaf6ff', ink: [10, 16, 34] } };
  const skinOf = s => typeof s === 'string' ? X.SKIN[s] || X.SKIN.lava : s || X.SKIN.lava;
  X.plate = (x, a, o) => {
    if (a < 0) return false;
    const sk = skinOf(o.skin), f = C.fontN(), nm = String(o.name || '').toUpperCase(), k = eo(c01(a / 0.2)), w = Math.round(256 * k), jolt = a < 0.3 ? Math.round(2 * (1 - a / 0.3) * (floor(a * 60) % 2 ? 1 : -1)) : 0;
    x.fillStyle = sk.bg; x.fillRect(0, 141, w, 42); x.fillStyle = sk.top; x.fillRect(0, 140, w, 1); x.fillStyle = sk.bot; x.fillRect(0, 183, w, 1);
    if (o.deco) o.deco(x, a, w, sk);
    if (a < 0.1) return true;
    x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `${f[1]}8px ${f[0]}`; x.fillStyle = sk.cap; x.fillText(String(o.cap || 'Legendary Pokémon').toUpperCase(), 36, 151 + jolt);
    const gr = x.createLinearGradient(0, 157, 0, 179); gr.addColorStop(0, sk.grad[0]); gr.addColorStop(0.42, sk.grad[0]); gr.addColorStop(0.43, sk.grad[1]); gr.addColorStop(0.74, sk.grad[1]); gr.addColorStop(0.75, sk.grad[2]); gr.addColorStop(1, sk.grad[2]);
    /* Navnet får plass mellom x 35 og nivået (eller tegnet): lengre navn krympes til de passer (ROOM piksler; Groudon og Kyogre står i full størrelse). */
    let px = 32; x.font = `${f[1]}${px}px ${f[0]}`; while (px > 16 && x.measureText(nm).width > X.ROOM) { px -= 2; x.font = `${f[1]}${px}px ${f[0]}`; }
    x.fillStyle = a < 0.16 ? '#ffffff' : gr; x.fillText(nm, 35, 179 + jolt); x.font = `${f[1]}16px ${f[0]}`;
    if (o.sign) { if (a > 0.42) o.sign(x, 206, 162, 15, a < 0.5 ? 0.6 : 1); }
    else if (o.lv && a > 0.42) { x.textAlign = 'right'; x.fillStyle = a < 0.5 ? '#ffffff' : sk.lv; x.fillText('Lv.' + o.lv, 222, 178); }
    return true;
  };
  X.ROOM = 146;
  /* Tegnene ved forvandlingen, tegnet med tre streker oppå hverandre (mørk kant, farge, lys kjerne): Ω (Groudon) og α (Kyogre). k = hvor sterkt det lyser (0–1).
     cols = [kant, svak, sterk, kjerne]. Tegnes i figurens oppløsning (på krystallen og på skiltet). */
  const stroke3 = (x, r, k, cols, path) => { const one = (w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'miter'; x.lineCap = 'butt'; x.beginPath(); path(); x.stroke(); };
    one(r * 0.36, cols[0]); one(r * 0.25, k > 0.5 ? cols[2] : cols[1]); if (k > 0.75) one(r * 0.09, cols[3]); };
  X.omega = (x, cx, cy, r, k, cols) => { const R = r * 0.62, c = -r * 0.14, a0 = 0.66, ex = R * sin(a0), ey = c + R * cos(a0), fy = r * 0.66, f0 = r * 0.2, f1 = r * 0.84;
    stroke3(x, r, k, cols || ['#c4480a', '#f08a14', '#ffc81e', '#fff4a8'], () => { x.moveTo(cx - f1, cy + fy); x.lineTo(cx - f0, cy + fy); x.lineTo(cx - ex, cy + ey); x.arc(cx, cy + c, R, PI / 2 + a0, PI / 2 - a0 + TAU); x.lineTo(cx + f0, cy + fy); x.lineTo(cx + f1, cy + fy); }); };
  X.alpha = (x, cx, cy, r, k, cols) => { stroke3(x, r, k, cols || ['#0a3a9c', '#2a8ae8', '#58c8ff', '#eafaff'], () => { x.moveTo(cx + r * 0.86, cy - r * 0.62); x.bezierCurveTo(cx + r * 0.3, cy + r * 0.95, cx - r * 0.98, cy + r * 0.8, cx - r * 0.92, cy); x.bezierCurveTo(cx - r * 0.98, cy - r * 0.8, cx + r * 0.3, cy - r * 0.95, cx + r * 0.86, cy + r * 0.62); }); };

  /* ---------- Filmene i CINE ---------- Samme grensesnitt som sprite-filmene (CINE.still, CINE.play), så verktøyene og avspilleren virker likt. gl: 1 = bildet
     går gjennom etterbehandlingen i fxgl.js (glød, varmeflimmer, lysstråler, fargetone, vignett), som filmene og arenaene fra steg 2.
     d = { spid, swirl (0 = ingen virvel ut: forvandlingen), cues, skin (skiltets kant, se plate),
           back(S, t) → sn: bakteppet i 2D bak 3D-bildet (himmel, fjernt landskap), tegnet med raidk.js og festet til kameraet med G3D.view,
           over(x, t, o): navnet og tegn i figurens oppløsning,
           look(S, t, P, q, sn): stedets etterbehandling (P.bloom, P.heat, P.vig, P.grade, P.rays …); q = det kameraet ba om (S.post),
           roar: t → tidspunktet brølet startet (gnister og lydbølger), fx(S, t, P, q, sn): cutscenens egne tillegg }. */
  X.reg = (id, d) => { const inf = G3D.info(id), ink = d.skin ? skinOf(d.skin).ink : null; C.film(id, { len: inf.len, R: inf.R, at: inf.at, hold: inf.hold, mus: inf.mus, c3: 1, gl: 1, spid: d.spid, swirl: d.swirl, outc: '#ffffff', cues: d.cues, pre: () => G3D.ready(id),
    draw(t, P, cur) { const g = C.g, c = G3D.isReady(id) ? G3D.frame(id, t, cur, CINE._.rs()) : null; if (!c) { CINE.err = 'g3d: ' + (G3D.err || 'not ready'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 384); return; } if (G3D.err) CINE.err = G3D.err;
      const S = G3D.S(id), q = G3D.post(id), sn = d.back ? d.back(S, t) : null;
      g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, 512, 384);
      if (d.over && !(G3D.out > 0.3)) { g.imageSmoothingEnabled = false; g.drawImage(G3D.text(x => d.over(x, t, cur), inf.fig, ink), 0, 0, 512, 384); g.imageSmoothingEnabled = true; }
      P.sh = q.sh * 2; P.fl = q.fl; P.fc = q.flc; P.fade = q.fade; P.fadec = q.fadec; P.sk = q.sk || null; if (P.sk) for (const e of P.sk) if (e[0] !== 'r' && Array.isArray(e[4])) e[4] = X.skDir(e[4]); P.skv = q.skv || 0; P.tq = q.tq;   /* ristingen: hendelsene og filmbildets tid */
      if (d.look) d.look(S, t, P, q, sn);
      if (d.roar) X.roarFx(S, t, P, d.roar(t));
      if (d.fx) d.fx(S, t, P, q, sn); } }); };

  /* ---------- Arenaen i kampen: samme sted som cutscenen ---------- (Jazz 18.11, runde 5: arenaen «må ha samme layout som introen».)
     X.arena(art, A) lager 'c3:<art>a' (stedet fra et fast kamera, den legendariske som Gen 5-bilde lyst av stedet) og, når A.fig finnes, 'c3:<art>b' (den legendariske
     som 3D-figur i spritekorn), og kobler dem på arenaen fra steg 2 (ARENA.defs[art], som er reserven uten 3D). Verktøykassa gjør kameraet, plassene, hendelsene
     fra kampen, skuespillet i kampen og koblingen; arten gir stedet og det som er dens eget:
     A = { home: [x, y, z]    der den legendariske står i stedet (y = føttene i forhold til bakken)
           foe: [x, y], me: [x, y]   plassene i arenaens piksler uten 3D-figur (den legendariskes fot- eller vannlinje, og føttene til din egen)
           env, edge          stedets lys og kanten mot bakken (som i G3D.def)
           cam(fig) → { fv, cp: [x, y, z], kq, tg: [x, y, z] }   kameraet: synsvinkel, plass, og hvor fort siktet rettes inn (enheter per piksel). Siktet (tg) dreies
                              til home treffer plassen i bildet.
           place(K, T, fig) → S     stedet (S.scene, S.figs = []), bygget som i cutscenen
           dress(S, K, T, fig, m)   det kampen har i tillegg: det din Pokémon står på (m = punktet under den), bobler, røyk
           state(S, t, o, st)       stedet for hvert bilde. st = hendelsene (X.state under), o = det rå fra kampskjermen
           back(S, t) → sn          bakteppet i 2D (som i reg)
           scene(As, S, sn, q)      etter at 3D-bildet er tegnet: lyset på figurene (C.lightSet), skygger, det stedet gjør når det slår til, og etterbehandlingen.
                                    As = arenaens tilstand (ARENA), S = 3D-scenen, q = { P, fig (3D-figuren er med), fT, pT, id }
           mid(As, mid0)            mellom figurene uten 3D-figur (bakken over føttene på Gen 5-bildet); mid0 = den fra steg 2
           fig: { models, at: [x, y], me: [x, y]   plassene med 3D-figuren (oppstillingen fra Black/White: din egen nede til venstre, kuttet av kanten)
                  turn                hvor mye den dreies forbi din Pokémon (0,36 = trekvart forfra)
                  make(S, K, T)       figurene: S.figs og S.forms = [vanlig, forvandlet]
                  form(S, pr) → { f, y, stand: [pose, vekt], duck, roar, rk }   formen som står nå (pr = forvandlet): figuren, høyden, kampstillingen, «dukket»,
                                      brølets pose og hvor mye av den et utfall bruker
                  idle(f, t)          pusten og det som lever mens den står
                  glow(S, f, t, st, pr)   artens eget lys på figuren (årer, mønstre)
                  after(S, K, T, m)   til slutt i byggingen (rydd rundt føttene)
                  sink, ink2(S) } }
     Hendelsen 'primal' betyr «forvandlingen er over» (også for Mega): arenaen står fra da av slik cutscenen sluttet. */
  const SINCE = ['eT', 'fT', 'rT', 'pT', 'fh', 'aT', 'dT', 'sT', 'mT'];
  /* o fra kampskjermen: p2 (raseriet, 0–1), eT, fT, rT, pT (sekunder siden kampen startet, stedet slo til, raseriet, forvandlingen var over), hit: [x, z, alder]
     (ringen i bakken), fh (sekunder siden den legendariske ble truffet), aT og ak (angrep, og hvor hardt: 0,5 for angrep på seg selv), dT (besvimte), sT og sv
     (stat opp +1 eller ned −1), mT (lysringen uten cutscene), away (borte: Fly, Dig). pk = hvor langt stedet er kommet i tilstanden etter forvandlingen (0–1). */
  X.state = o => { const pT = o.pT == null ? 1e9 : o.pT, pr = pT < 1e8; return { p2: o.p2 || 0, eT: o.eT == null ? 99 : o.eT, fT: o.fT == null ? 99 : o.fT, rT: o.rT == null ? 99 : o.rT, pT, pr, pk: pr ? eo(c01((pT + 2) / 3)) : 0 }; };
  /* Skuespillet i kampen (runde 20), i trinn og hele piksler: den legendariske puster og ser seg om (idle), blunker, rykker til når den blir truffet (to hele piksler
     til siden annethvert trinn), går til angrep (dukker 0,2 s, så et utfall med overskudd mot din Pokémon), får stat opp og ned (farget blink), forvandles uten
     cutscene (hvit til formen byttes), besvimer (hodet synker, øynene går igjen, og den synker i bakken) og er borte (Fly, Dig). Den brøler IKKE i kampen.
     Roten står fast (ellers kryper pikslene); S.fo = hvor mange hele piksler figuren flyttes på skjermen. */
  X.actor = (S, t, o, st, G, home) => {
    const pr = st.pr, F = G.form(S, pr), f = F.f, fh = o.fh == null ? 99 : o.fh, fl = Math.exp(-5 * fh) * (fh < 99 ? 1 : 0);
    const aT = o.aT == null ? 99 : o.aT, ak = o.ak == null ? 1 : o.ak, dT = o.dT == null ? 99 : o.dT, sT = o.sT == null ? 99 : o.sT, mT = o.mT == null ? 99 : o.mT;
    const wd = aT < 98 ? kf(aT, [[0, 0], [0.2, 1, io], [0.3, 0, eo]]) : 0, th = aT < 98 ? back(seg(aT, 0.26, 0.44), 2.4) * (1 - io(seg(aT, 0.62, 1.05))) * ak : 0, dn = dT < 98 ? io(seg(dT, 0.1, 0.95)) : 0, gone = !!o.away || (dT >= 1 && dT < 98);
    for (const q of S.forms) q.root.visible = q === f && !gone;
    const stp = floor(t * 12.5 + 1e-6); f.root.position.set(home[0], F.y - (G.sink || 9.5) * dn, home[2]); f.root.rotation.y = S.face + 0.05 * sin(t * 0.37);
    S.fo = [(fl > 0.25 ? (stp % 2 ? 2 : -2) : 0) + (th > 0.5 ? -2 : 0), (fh < 99 ? Math.round(3.2 * X.sq(fh, 0, 13, 5)) : 0) + (th > 0.5 ? 1 : 0)];   /* utfallet: to hele piksler mot din Pokémon */
    f.add(F.stand[0], F.stand[1]); G.idle(f, t);
    f.add(F.duck, 0.8 * fl + 0.7 * wd + 1.2 * dn); f.add(F.roar, F.rk * th);
    f.eye(0, dn > 0.3 || t % 4.6 < 0.12 ? 0.5 : fl > 0.3 || th > 0.2 ? 0.75 : 0, 0.5);
    /* Blinkene følger trinnene: treffet hvitt, stat opp varmt og ned kaldt (annethvert trinn i 0,45 s), og lysringen uten cutscene: hvit til formen byttes, så ut av det hvite. */
    const sf = sT < 0.45 && stp % 2 ? 0.5 : 0, mw = mT < 98 ? (pr ? 1 - seg(st.pT, 0, 0.6) : io(seg(mT, 0, 0.7))) : 0, hf = fl > 0.25 && stp % 2 ? 0.55 : 0;
    f.set('uStone', 0); f.set('uFlK', max(hf, sf, mw)); f.set('uFlC', mw > 0 || hf >= sf ? '#ffffff' : o.sv < 0 ? '#5a86e0' : '#ffd27a');
    if (G.glow) G.glow(S, f, t, st, pr);
  };
  /* ---------- STEDSLYSET (lys1–lys2, stor_arena 15.12; Jazz 15.12: «sprites slik at det passer arena med tanke på belysning etc.») ----------
     Ett system for den legendariske som Gen 5-bilde i arenaen. Etter at arten har satt lyset sitt (C.lightSet i A.scene), legges dette på:
       tone   { col, k }  fargetonen fra arenaens lys: amb dras mot stedets farge med andelen k; ev ganger styrken (under 1 mørkere), sat tar ned metningen
       key    { dx, dy, col, a, sh, as }  nøkkellyset fra lyskilden over kroppen: lyset går i retningen (dx, dy) på skjermen; siden det kommer fra, lyses i col (a),
              og den andre siden går mot skyggefargen sh (as). Det er det som gjør at figuren får samme retning på lyset som stedet.
       rim    { col, dx, dy, a }  kantlys fra lyskilden (legges foran artens egne kanter); rimK ganger artens egne kanter
       rt     vakt mot prikkekant: en kant tegnes bare der kroppen er minst rt piksler tykk bak den (Mega Rayquazas tråder og Giratinas tentakler fikk prikker)
       rageK  raseriets kantlys i artens farge (pu1, arena.js) ganges med denne (standard 0,7), og tegnes bare der kroppen er minst 3 piksler tykk (lys4)
       ri     kantlyset innenfor konturen (standard 1, lys3): på den andre pikselen fra kanten og blandet som lys, så den mørke konturen står (0: som før, konturen farges)
       bounce { col, a, h }  lyset fra bakken nedenfra (vann, lava, lys i gulvet)
       haze   { col, a }  litt dis i dybden: hele bildet dras mot luftas farge, til slutt (ikke på din egen, som står nærmest kameraet)
       skygge { a, w, dx, dy, sy, col }  en myk kontaktskygge der føttene står (bredden målt fra føttene i bildet, w ganger den), forskjøvet med lyset;
              artens egen skygge under den legendariske tegnes da ikke (K.contactSkip)
     X.LYS[art] er standardverdiene, satt fra arkene på 390 px (dev/steg7/v2/stor_arena.md); p2: { … } er det fase 2 går mot (glir med raseriet, As.p2).
     A.lys i artens X.arena (samme form) overstyrer feltene den har. Din egen Pokémon får artens eget lys som før. 3D-figuren (Groudon, Kyogre, Darkrai) har motorens lys,
     så systemet gjelder bildet deres bare når 3D-figuren ikke står der.
     NØKKELEN: localStorage 'fokusdex.lys' = 'alle=0' eller '484=0,487=0', G3D.alt[art] med 'glys', eller G3D.alt.lys = 'gammel': lyset som før (&gammel=glys i _live.html). */
  X.LYS = {
    150: { key: { dx: 0.2, dy: 1, col: '#e8f6ff', a: 0.18, sh: '#303a58', as: 0.42 }, bounce: { col: '#cfeeff', a: 0.22, h: 0.4 }, haze: { col: '#8fb4d4', a: 0.08 }, rt: 2, skygge: { a: 0.62 },
      p2: { key: { col: '#efe6ff', sh: '#3a2e5c' }, bounce: { col: '#e2d4ff' }, haze: { col: '#a898cc', a: 0.1 } } },
    249: { ev: 0.95, key: { dx: 0.3, dy: 1, col: '#e0f0ff', a: 0.18, sh: '#1c2a44', as: 0.48 }, bounce: { col: '#bcd8ee', a: 0.2, h: 0.35 }, haze: { col: '#5d7590', a: 0.15 }, rt: 2,
      p2: { key: { a: 0.08, as: 0.52 }, haze: { col: '#4a5a70', a: 0.17 } } },
    250: { tone: { col: '#ffe6c8', k: 0.22 }, sat: 0.95, key: { dx: 0.7, dy: -0.35, col: '#ffd9a8', a: 0.22, sh: '#3a3a66', as: 0.36 }, haze: { col: '#8890b8', a: 0.08 }, rt: 2, rim: { col: '#cfe0ff', dx: 0.2, dy: 1, a: 0.35 },
      p2: { tone: { col: '#ffcfa8' }, key: { col: '#ffb47a', a: 0.26 }, haze: { col: '#9a7f9a', a: 0.08 } } },
    382: { haze: { col: '#2c3a48', a: 0.15 }, rt: 2 },
    383: { haze: { col: '#5a2a18', a: 0.08 }, rt: 2 },
    384: { key: { dx: 0.1, dy: 1, col: '#e4ecff', a: 0.16, sh: '#101628', as: 0.5 }, rim: { col: '#eef4ff', dx: 0.2, dy: 1, a: 0.5 }, rimK: 0.6, haze: { col: '#2a3450', a: 0.1 }, rt: 2, rageK: 0.5,
      p2: { haze: { col: '#1e4a48', a: 0.1 }, rim: { col: '#d8fff0' } } },
    386: { key: { dx: 1, dy: 0.3, col: '#fff4e4', a: 0.24, sh: '#140f1a', as: 0.55 }, rt: 2, rimK: 0.7, skygge: { a: 0.7, sy: 0.13 } },
    483: { key: { dx: ASJ ? 0.4 : -0.4, dy: 0.9, col: '#cfe0ff', a: 0.16, sh: '#141c36', as: 0.42 }, haze: { col: '#5a72a0', a: 0.11 }, rt: 2, skygge: { a: 0.7, sy: 0.15 } },   /* asj (ar1): nøkkellyset fra venstre ovenfra, som nøkkellyset i 3D-scenen (uKey −0,35, 0,5, −0,8) og tabellen i stor_arena.md (før dx −0,4: fra høyre); kontaktskyggen forskyves bort fra lyset */
    484: { ev: 0.92, key: { dx: 0.7, dy: 0.7, col: '#ffc6ee', a: 0.16, sh: '#261a40', as: 0.45 }, haze: { col: '#4c4474', a: 0.15 }, rt: 2, skygge: { a: 0.5, sy: 0.15, dy: -2 } },
    487: { key: { dx: 0.6, dy: 0.8, col: '#cfd8ff', a: 0.14, sh: '#1a0a12', as: 0.36 }, bounce: { col: '#c0503a', a: 0.15, h: 0.35 }, haze: { col: '#5a3038', a: 0.12 }, rt: 2, rimK: 0.55, rageK: 0.45,
      p2: { key: { a: 0.04 }, haze: { col: '#6a2a2a', a: 0.15 } } },
    491: { haze: { col: '#1a2030', a: 0.1 }, rt: 2 },
    493: { key: { dx: 0.3, dy: 1, col: '#fff6e2', a: 0.12, sh: '#1e1a38', as: 0.3 }, haze: { col: '#2a2848', a: 0.05 }, rt: 2 },
    643: { ev: 0.92, key: { dx: -1, dy: 0.2, col: '#ffc890', a: 0.18, sh: '#1c1e36', as: 0.3 }, haze: { col: '#3a3448', a: 0.1 }, rt: 2, skygge: { a: 0.65, sy: 0.17 } },
    644: { key: { dx: 0, dy: 1, col: '#cfe6ff', a: 0.16, sh: '#05070f', as: 0.3 }, haze: { col: '#1a2a44', a: 0.08 }, rt: 2, rimK: 0.85, rageK: 0.5, skygge: { a: 0.65, sy: 0.17 } },
    646: { key: { dx: 0.2, dy: 1, col: '#d8f0ff', a: 0.14, sh: '#122030', as: 0.38 }, haze: { col: '#2c4458', a: 0.12 }, rt: 2, rimK: 0.85, skygge: { a: 0.65, sy: 0.17 } },
  };
  const lysQ = (() => { const o = {}; try { const q = typeof localStorage !== 'undefined' ? localStorage.getItem('fokusdex.lys') : ''; if (q) q.split(',').forEach(p => { const [a, b] = p.split('='); if (a) o[a.trim()] = +b; }); } catch (_) {} return o; })();
  X.lysOn = id => { const a = (typeof G3D !== 'undefined' && G3D.alt) || {}; return !(a.lys === 'gammel' || /(^|[^a-z0-9])glys([^a-z0-9]|$)/.test(String(a[id] || '')) || lysQ.alle === 0 || lysQ[id] === 0); };
  /* Verdiene akkurat nå: standarden, A.lys oppå, og fase 2 (p2) blandet inn med raseriet. Tall og farger glir; et felt som bare finnes i p2, kommer med p2 > 0,5. */
  const lysMix = (a, b, k) => { if (b == null) return a; if (a == null) return k > 0.5 ? b : a; if (typeof b === 'number') return mix(a, b, k); if (typeof b === 'string') return /^#/.test(b) && /^#/.test(String(a)) ? C.blend(a, b, k) : k > 0.5 ? b : a;
    if (typeof b === 'object') { const o = Object.assign({}, a); for (const n in b) o[n] = lysMix(a[n], b[n], k); return o; } return a; };
  const lysOf = (id, A, S) => { const d = A.lys || X.LYS[id]; if (!d || !X.lysOn(id)) return null; const b = A.lys && X.LYS[id] ? Object.assign({}, X.LYS[id], A.lys) : d, p = b.p2, k = c01(S.p2 || 0);
    if (!p || k <= 0) return b; const o = lysMix(b, p, k); delete o.p2; return o; };
  /* Føttene i bildet (én gang per bilde): venstre og høyre kant av de nederste radene og hvor bunnen står, i bildets piksler fra ankeret (der føttene skal stå). */
  const fotOf = sp => { if (!sp) return null; if (sp.lysFot !== undefined) return sp.lysFot; let r = null;
    try { const A = sp.ani, n = A ? A.n : 1, cv = document.createElement('canvas'), sw = A ? A.cw : sp.bw, sh = A ? A.ch : sp.bh; cv.width = sw; cv.height = sh; const x = cv.getContext('2d', { willReadFrequently: true }), ax = A ? A.m + A.gw / 2 - A.x0 : sw / 2, ay = A ? A.m + A.gh - A.y0 : sh, q = [];
      for (const fi of [0, floor(n / 4), floor(n / 2), floor(3 * n / 4)]) { x.clearRect(0, 0, sw, sh); if (A) x.drawImage(A.sheet, (fi % A.cols) * A.cw, floor(fi / A.cols) * A.ch, sw, sh, 0, 0, sw, sh); else x.drawImage(sp.cv, sp.bx, sp.by, sw, sh, 0, 0, sw, sh);
        const d = x.getImageData(0, 0, sw, sh).data; let yb = -1; for (let y = sh - 1; y >= 0 && yb < 0; y--) for (let xx = 0; xx < sw; xx++) if (d[(y * sw + xx) * 4 + 3] > 40) { yb = y; break; }
        if (yb < 0) continue; let x0 = sw, x1 = -1; const bd = max(2, Math.round(sh * 0.07)); for (let y = max(0, yb - bd); y <= yb; y++) for (let xx = 0; xx < sw; xx++) if (d[(y * sw + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
        q.push([x0 - ax, x1 + 1 - ax, yb + 1 - ay]); }
      if (q.length) r = { l: q.reduce((s, v) => s + v[0], 0) / q.length, r: q.reduce((s, v) => s + v[1], 0) / q.length, b: q.reduce((s, v) => s + v[2], 0) / q.length }; } catch (_) { r = null; }
    return (sp.lysFot = r); };
  /* Før artens scene: skal systemet tegne skyggen, hoppes artens egen kontaktskygge under den legendariske over (den nær plassen hennes); din egen står. */
  let lysF = null;
  const lysPre = (Y, S) => { lysF = Y.skygge ? S.foe : null; if (lysF && !C.contactSkip) C.contactSkip = (x, y, w, o) => !!(lysF && !(o && o.lys) && abs(x - lysF[0]) < 48 && y > lysF[1] - 40); };
  const lysPost = (Y, S) => {
    lysF = null; const L0 = C.P.light; if (!L0) return;
    const L = Object.assign({}, L0), me = Object.assign({ amb: L0.amb, sat: L0.sat, lights: L0.lights, rim: L0.rim, lift: L0.lift }, L0.me || {}, { haze: null, key: null, rt: 0, ri: 0, rageK: null });   /* din egen: artens lys som før */
    if (Y.tone && Y.tone.col) L.amb = C.blend(L.amb || '#ffffff', Y.tone.col, Y.tone.k == null ? 0.3 : Y.tone.k);
    if (Y.ev != null && Y.ev !== 1) L.amb = Y.ev < 1 ? C.blend(L.amb || '#ffffff', '#000000', 1 - Y.ev) : C.blend(L.amb || '#ffffff', '#ffffff', Y.ev - 1);
    if (Y.sat != null) L.sat = min(L.sat == null ? 1 : L.sat, Y.sat);
    if (Y.bounce && Y.bounce.a > 0.004) L.lights = (L.lights || []).concat([Y.bounce]);
    if (Y.rimK != null || Y.rim) L.rim = (Y.rim ? [Y.rim] : []).concat((L.rim || []).map(r => Object.assign({}, r, { a: (r.a == null ? 0.9 : r.a) * (Y.rimK == null ? 1 : Y.rimK) })));
    L.key = Y.key || null; L.haze = Y.haze || null; L.rt = Y.rt || 0; L.ri = Y.ri == null ? 1 : Y.ri; L.rageK = Y.rageK == null ? 0.7 : Y.rageK; L.me = me;   /* ri: kantlyset innenfor konturen (lys3) */
    C.lightSet(L);
    /* Kontaktskyggen: under føttene (bredden fra føttene i bildet), myk, forskjøvet med lyset, og svakere jo høyere bunnen av bildet står over bakken. */
    if (Y.skygge && C.cur.sp) { const q = Y.skygge, ft = fotOf(C.cur.sp), s = 1.6 * (S.fk || 1), l = ft ? ft.l * s : -30, r = ft ? ft.r * s : 30, up = ft ? max(0, -ft.b * s) : 0, w = max(24, r - l) * (q.w || 1),
        kd = Y.key ? (Y.key.dx || 0) / (Math.hypot(Y.key.dx || 0, Y.key.dy || 0) || 1) : 0;
      C.contact(S.foe[0] + (l + r) / 2 + (q.dx || 0) + kd * w * 0.12, S.foe[1] + (q.dy == null ? 2 : q.dy), w * 0.62, { a: (q.a == null ? 0.6 : q.a) * Math.exp(-up / 40), col: q.col || '#000000', sy: q.sy || 0.16, lys: 1 }); }
  };
  X.arena = (id, A) => {
    const AID = 'c3:' + id + 'a', AIDF = 'c3:' + id + 'b', FG = A.fig || null, home = A.home;
    const def = fig => ({ len: 1e9, models: fig ? FG.models : A.models || [], env: A.env, edge: A.edge,
      /* Jazz 18.11 (runde 8): bevegelsene i kampen i trinn (12–15 bilder i sekundet) mens arenaen og effektene går jevnt, og figuren står alltid på hele piksler. */
      spr: fig ? { fps: 12.5, since: SINCE } : null,
      make(K, T) {
        const S = A.place(K, T, fig), c = A.cam(fig), aim = fig ? FG.at : A.foe, cp = c.cp, tg = c.tg.slice();
        /* Kameraet står fast: siktet dreies til plassen hennes (home) treffer aim i bildet. Det din Pokémon står på, legges der strålen gjennom plassen dens treffer. */
        for (let i = 0; i < 14; i++) { K.cam(cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], c.fv); const q = K.proj(home[0], 0, home[2]); tg[0] -= (aim[0] - q.x) * c.kq; tg[1] += (aim[1] - q.y) * c.kq; }
        S.cp = cp; S.tg = tg; S.fv = c.fv; K.cam(cp[0], cp[1], cp[2], tg[0], tg[1], tg[2], c.fv); const am = fig ? FG.me : A.me, m = K.ray(am[0], am[1], 0.5); S.me = [m.x, 0.5, m.z];
        if (A.dress) A.dress(S, K, T, fig, m);
        if (fig) { FG.make(S, K, T); S.face = Math.atan2(m.x - home[0], m.z - home[2]) - (FG.turn == null ? 0.36 : FG.turn);   /* trekvart forfra, dreid mot din Pokémon (som motstanderne i Black/White) */
          /* Runde 12 («lyset forfra»): nøkkellyset på figuren kommer fra den retningen den vender (mot din Pokémon), 38° opp, så forsiden er lyst opp. Stedet har lyset sitt som før. */
          for (const f of S.forms) f.set('uKf', [Math.sin(S.face) * 0.785, 0.62, Math.cos(S.face) * 0.785]);
          if (FG.after) FG.after(S, K, T, m); }
        return S; },
      act(S, t, o) { const st = X.state(o); A.state(S, t, o, st); if (fig) X.actor(S, t, o, st, FG, home); },
      shots: [[0, S => { K.cam(S.cp[0], S.cp[1], S.cp[2], S.tg[0], S.tg[1], S.tg[2], S.fv); S.post.vig = 0; if (fig) { S.post.ink2 = FG.ink2 ? FG.ink2(S) : 0.9; S.post.inkz = 0.16;   /* runde 12: strekene inni (FS_SPR trekker fra hellingen, så terskelen er lav og lik for formene) */ } }]] });
    G3D.def(AID, def(0)); if (FG) { G3D.def(AIDF, def(1)); G3D.meF = FG.me; }   /* G3D.meF: filmverkstedet flytter din Pokémon hit når 3D-figuren står i arenaen */
    const d = typeof ARENA !== 'undefined' ? ARENA.defs[id] : null; if (!d) return;
    const sc0 = d.scene, mid0 = d.mid, fr0 = d.front; let on3 = false, lastT = 1e18;
    /* 3D-figuren velges per kamp (S.fig3 fra ARENA.run, satt av kampskjermen når 'b' er klar); G3D.fig3 er bryteren til filmverkstedet. */
    const aid = S => FG && ((S && S.fig3) || G3D.fig3) && G3D.isReady(AIDF) ? AIDF : AID;
    if (FG) d.fig3 = { foe: FG.at, me: FG.me, ok: () => G3D.isReady(AIDF) };
    const scene3 = S => {
      const g = C.g, P = C.P, t = S.t, i3 = aid(S), V = S.val || {}, pT = S.since('primal'), fT = S.since('field'), A3 = G3D.S(i3), fh = G3D.fhAt != null ? (t >= G3D.fhAt ? t - G3D.fhAt : 99) : S.hits.filter(q => q.side !== 'me').map(q => t - q.t).filter(q => q >= 0).sort((a, b) => a - b)[0];   /* G3D.fhAt: filmverkstedet setter tidspunktet for et treff */
      const hs = S.hits.length ? S.hits[S.hits.length - 1] : null, hit3 = hs && A3 ? (hs.side === 'me' ? [A3.me[0], A3.me[2] - 3, t - hs.t] : [home[0], home[2] + 3, t - hs.t]) : null;
      const sk = { mkT: S.since('mek'), mk: V.mek || '', wx: V.wx || '', wxT: S.since('wx'), pr: V.pr || 0, dw: V.dw || 0, dwT: S.since('dw'), slp: V.slp || 0, slpT: S.since('slp'), fmT: S.since('form'), fm: V.form || 0, p3: V.p3 || 0, p3T: S.since('p3'), slow: V.slow == null ? -1 : V.slow, slowT: S.since('slow'), hold: V.hold || 0, holdT: S.since('hold') };   /* sak1: kampens hendelser til artens state (o.mk …) */
      const c = G3D.frame(i3, t, { ...sk, p2: S.p2, eT: S.since('enter'), fT, rT: S.since('rage'), pT, hit: hit3, fh, aT: S.since('atk'), ak: V.atk, dT: S.since('faint'), sT: S.since('stat'), sv: V.stat, mT: S.since('mega'), away: V.away }, CINE._.rs()); if (!c) return sc0(S);
      const sn = A.back ? A.back(A3, t) : null; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, 512, 384);
      if (i3 === AIDF) C.cur.sp = null;   /* figuren er 3D-figuren, så Gen 5-bildet tegnes ikke */
      C.cur.fig3 = i3 === AIDF ? G3D.sprite(i3) : null;   /* 3D-figuren som sprite: arena.js legger den oppå etter etterbehandlingen (A.fig3) */
      const LY = i3 === AIDF ? null : lysOf(id, A, S); if (LY) lysPre(LY, S);   /* lys2: stedslyset på bildet (ikke på 3D-figuren) */
      try { A.scene(S, A3, sn, { P, fig: i3 === AIDF, fT, pT, id: i3 }); } finally { lysF = null; }
      if (LY) lysPost(LY, S);
    };
    d.scene = S => { if (S.film) return sc0(S); if (S.t < lastT || !on3) on3 = G3D.isReady(aid(S)); lastT = S.t; return on3 ? scene3(S) : sc0(S); };
    d.ev = d.ev || {}; d.ev.primal = { len: 0.1, cues: [] };
    d.mid = S => !on3 || S.film ? (mid0 ? mid0(S) : null) : aid(S) === AIDF ? null : A.mid ? A.mid(S, mid0) : mid0 ? mid0(S) : null; d.front = S => fr0 ? fr0(S) : null;
  };

  /* ---------- Riggen i dyrets egne akser (2b.4, Fable) ----------
     Posene i K.figure legges på benenes Euler-vinkler, og hva x, y og z gjør, er ulikt i hvert ben og hver modell (på Articunos skulder gjør x og z nesten det samme).
     X.rig(f) måler hvilestillingen én gang og lar skuespillet dreie et ben om en akse gitt i FIGURENS ramme i hvile (X venstre, Y opp, Z fram for modellene fra
     conv.js), uansett hvordan benet selv ligger. En dreining bæres videre av det som er dreid lenger inne i kjeden, så «løft vingen, fei den bakover, vri den»
     skrives i den rekkefølgen og betyr det samme i alle modeller. Benene riggen har rørt, skrives som kvaternioner etter posene (F.late i raid3d.js); resten står.
       rot(ben, akse, vinkel)   dreier benet (og alt utenfor det) om aksen; flere kall på samme ben: det første er ytterst, de neste følger med det
       chain(navn, retninger, vridning)   en kjede (halen) pekes ledd for ledd dit retningene sier (i figurens ramme): den korteste dreiningen for hvert ledd,
                                og så vris leddet om sin egen akse til vridningen (radianer fra roten, per ledd), så et flatt bånd kan vri seg langs lengden
       seg(a, b), pos(n)        retningen fra ben a til ben b, og plassen til et ben, i hvile
       reset()                  nullstiller dreiningene (først i hvert bilde: X.bird.begin gjør det) */
  const bn0 = s => String(s || '').replace(/_\d+$/, '');
  X.rig = f => { const T = G3D.T(), B = {}, tq = new T.Quaternion(), M = new T.Matrix4(), sc = new T.Vector3();
    f.late = null; f.clear(); f.apply(); f.root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(f.root.matrixWorld).invert(), wq = o => { const p = new T.Vector3(), q = new T.Quaternion(); M.multiplyMatrices(inv, o.matrixWorld).decompose(p, q, sc); return [p, q]; };
    for (const n in f.bones) { const b = f.bones[n], w = wq(b), pw = wq(b.parent); B[n] = { b, p: w[0], PR: pw[1], PRi: pw[1].clone().invert(), L: b.quaternion.clone(), d: null }; }
    const G = { B, pos: n => B[n].p.clone(), seg: (a, b) => B[b].p.clone().sub(B[a].p).normalize(),
      rot(n, ax, ang) { const q = B[n]; if (!q || !ang) return G; tq.setFromAxisAngle(ax, ang); if (q.d) q.d.multiply(tq); else q.d = tq.clone(); return G; },
      chain(names, dirs, tw) { const Dc = new T.Quaternion(), e = new T.Quaternion(), c = new T.Vector3(), N = names.length; let v = null, pt = 0;
        for (let k = 0; k < N; k++) { if (!B[names[k]]) continue; if (k < N - 1 && B[names[k + 1]]) v = G.seg(names[k], names[k + 1]); if (!v || !dirs[k]) continue;
          c.copy(v).applyQuaternion(Dc); e.setFromUnitVectors(c, dirs[k]); const Dk = e.clone().multiply(Dc);
          if (tw) { const dt = (tw[k] || 0) - pt; pt = tw[k] || 0; if (dt) Dk.premultiply(tq.setFromAxisAngle(dirs[k], dt)); }   /* vridningen om leddets egen akse (et bånd som vrir seg) */
          B[names[k]].d = Dc.clone().invert().multiply(Dk); Dc.copy(Dk); } return G; },
      write() { for (const n in B) { const q = B[n]; if (!q.d) continue; q.b.quaternion.copy(q.PRi).multiply(q.d).multiply(q.PR).multiply(q.L); } if (G.post) G.post(); },   /* post (valgfri): det som settes etter dreiningene (flyriggens slank, ar35) */
      reset() { for (const n in B) B[n].d = null; return G; } };   /* dreiningene står til reset(), så apply() kan kalles flere ganger i samme bilde */
    f.late = () => G.write(); return G; };

  /* ---------- Flyriggen: én felles for alle som flyr (2b.4, Fable; Jazz 23.11: «se mye på animasjon på flyvinger og bevegelighet») ----------
     X.bird(f, o) bygger på X.rig. o = { fwd, up: kroppens akser i hvile (mot hodet, og ut av ryggen; standard [0, 1, 0] og [0, 0, −1]: en modell som står oppreist),
       mid: kroppens midtpunkt i hvile (roten dreies om det), wing: leddene i en vinge innenfra og ut uten L/R, tail: halekjeden, neck: [[ben, andel, andel av giret]]
       (uten det tredje tallet er giret fordelt som stigningen),
       keep: [[ben, andel]] det som henger på nakkens ben, men skal bli liggende inntil kroppen når nakken bøyes (Articunos brystfjær, Jazz 24.11: «magen stikker ut»),
       leg: [[ben, vinkel når beina er trukket inn]], poses: { navn: { fw, di, tw } }, og vingeslagets tall per ledd (grader) }.
     En VINGE beskrives per segment (fra et ledd til det neste) med tre vinkler, i kroppens egne mål: fw = hvor langt fram segmentet peker i vingeplanet (0 = rett ut,
     minus = feid bakover), di = hvor høyt over vingeplanet (opp av ryggen), tw = vridningen (pluss = forkanten ned). Stillingene (glid, sammenlagt, oppreist) er slike
     tabeller, og 'rest' er modellens egen hvilestilling. Riggen regner om til dreininger i leddene, likt for begge sider.
     VINGESLAGET (pose) legges oppå stillingene, og er det som gjør at den flyr som en fugl:
       · bølgen går utover: hvert ledd følger skulderen litt forsinket (lag), og utslaget vokser utover (fa), så spissen henger igjen og pisker etter
       · oppslaget: vingen bøyes i albuen og håndleddet (fold: ff feier, fd senker hånda, fq vrir forkanten opp), og er strukket ut igjen før nedslaget starter
       · nedslaget går ned og fram, oppslaget opp og bakover (fs), og forkanten vris ned i nedslaget (ft)
       · u er slaget (0 = toppen, 0,5 = bunnen, 1 = toppen igjen); X.bird.warp gjør nedslaget lengre enn oppslaget
     KROPPEN (place) settes med hodet langs fw og ryggen langs up om midtpunktet; heave gir løftet (kroppen løftes gjennom nedslaget og synker i oppslaget),
     neck holder hodet (stigning, rull og gir, fordelt på nakkeleddene), legs trekker beina inn, og tail peker halekjeden (og vrir den).
     HALEN er artens egen (c3/<art>.js): Articunos er et langt, flatt bånd som bølger, vrir seg og henger etter (Jazz 24.11: «Halen må være bevegelig slik som den er ment å være»). */
  X.bird = (f, o) => { const T = G3D.T(), R = X.rig(f), V3 = a => new T.Vector3(a[0], a[1], a[2]), DG = PI / 180, W = o.wing, n = W.length;
    const F0 = V3(o.fwd || [0, 1, 0]).normalize(), U0 = V3(o.up || [0, 0, -1]).normalize(), L0 = new T.Vector3().crossVectors(U0, F0).normalize(), Z0 = U0.clone().negate(), MID = V3(o.mid || [0, 2.3, 0]);
    const side = s => { const pre = s > 0 ? 'L' : 'R', J = [];
      for (let i = 0; i < n; i++) { const a = i < n - 1 ? R.seg(pre + W[i], pre + W[i + 1]) : J[i - 1].a.clone();
        J.push({ n: pre + W[i], a, c: new T.Vector3().crossVectors(a, U0).normalize(), al: Math.atan2(a.dot(F0), a.dot(L0) * s), be: Math.asin(max(-1, min(1, a.dot(U0)))) }); }
      return { s, J, us: U0.clone().multiplyScalar(s) }; };
    const SD = [side(1), side(-1)], deg = (a, d) => (a || d || new Array(n).fill(0)).map(v => v * DG), zero = new Array(n).fill(0);
    const PO = { rest: { fw: SD[0].J.map(j => j.al), di: SD[0].J.map(j => j.be), tw: zero } };
    for (const k in o.poses || {}) PO[k] = { fw: deg(o.poses[k].fw), di: deg(o.poses[k].di), tw: deg(o.poses[k].tw) };
    const lag = o.lag || zero, FA = o.fa || zero, FM = o.fm || zero, FS = o.fs || zero, FT = o.ft || zero, FF = deg(o.ff), FD = deg(o.fd), FQ = deg(o.fq), HA = o.ha || zero, HD = o.hd || zero, HT = o.ht || zero;
    const bump = x => x <= 0 || x >= 1 ? 0 : Math.pow(sin(PI * Math.pow(x, 0.8)), 1.5);   /* foldingen i oppslaget: mest tidlig, og strukket ut igjen før toppen */
    const m0 = new T.Matrix4().makeBasis(L0, U0, F0).transpose(), m1 = new T.Matrix4(), vx = new T.Vector3(), vy = new T.Vector3(), vz = new T.Vector3(), qi = new T.Quaternion();
    const B = { rig: R, F0, U0, L0, n, poses: PO, begin() { R.reset(); return B; },   /* kalles først i hvert bilde */
      /* Stillingen til én vinge (k: 0 venstre, 1 høyre). st = { u, A: utslaget i radianer (opp og ned), Ah: slaget i den oppreiste stillingen (langs kroppen),
         fold: hvor mye den bøyes i oppslaget (0–1), w: { stilling: vekt }, asym: det ytre vingeslaget dypere i en sving (−1…1), ex: { fw, di, tw } lagt til alle ledd } */
      pose(st, k) { const P = { fw: [], di: [], tw: [] }, w = st.w || { rest: 1 }, A = st.A || 0, Ah = st.Ah || 0, fo = st.fold || 0, as = 1 + (k ? 1 : -1) * (st.asym || 0), ex = st.ex || {}, u0 = st.u || 0;
        for (let i = 0; i < n; i++) { let fw = ex.fw || 0, di = ex.di || 0, tw = ex.tw || 0;
          for (const key in w) { const q = PO[key], x = w[key]; if (!q || !x) continue; fw += q.fw[i] * x; di += q.di[i] * x; tw += q.tw[i] * x; }
          const u = u0 - lag[i], c = cos(TAU * u), s1 = sin(TAU * u), fb = bump((((u % 1) + 1) % 1 - 0.5) / 0.47);
          di += A * as * (FA[i] * c + FM[i]) + fo * fb * FD[i] + Ah * HD[i] * c;
          fw += -A * FS[i] * cos(TAU * (u0 - lag[0])) + fo * fb * FF[i] + Ah * HA[i] * c;
          tw += A * FT[i] * s1 + fo * fb * FQ[i] + Ah * HT[i] * s1;
          P.fw.push(fw); P.di.push(di); P.tw.push(tw); }
        return P; },
      /* Setter begge vingene fra en stilling per side (eller samme på begge). */
      wings(Pl, Pr) { for (let k = 0; k < 2; k++) { const S = SD[k], Q = k ? Pr || Pl : Pl; let pc = 0, pd = 0, pt = 0;
          for (let i = 0; i < n; i++) { const j = S.J[i], cs = j.al - Q.fw[i], cd = Q.di[i] - j.be, ct = Q.tw[i] * S.s; R.rot(j.n, j.c, cd - pd); R.rot(j.n, S.us, cs - pc); R.rot(j.n, j.a, ct - pt); pc = cs; pd = cd; pt = ct; } } return B; },
      flap(st) { return B.wings(B.pose(st, 0), B.pose(st, 1)); },
      /* Kroppens midtpunkt i p (verden), hodet mot fw, ryggen mot up (rettes vinkelrett på fw). sc = figurens skala. */
      place(p, fw, up, sc) { vz.copy(fw).normalize(); vx.crossVectors(up, vz).normalize(); vy.crossVectors(vz, vx); m1.makeBasis(vx, vy, vz).multiply(m0); f.root.quaternion.setFromRotationMatrix(m1);
        f.root.position.copy(MID).multiplyScalar(sc || f.root.scale.x).applyQuaternion(f.root.quaternion).negate().add(p); return B; },
      /* En retning i verden → figurens ramme (til tail og look). */
      local(v) { return v.clone().applyQuaternion(qi.copy(f.root.quaternion).invert()); },
      /* Løftet i vingeslaget (−1…1): lavest like etter toppen, stiger gjennom nedslaget, høyest like etter bunnen. */
      heave(u) { return -cos(TAU * (u - 0.12)); },
      /* Nakken: pitch = hodet løftes mot kroppens framretning (radianer; rundt 1,4 når kroppen ligger vannrett og hodet skal se fram), roll = hodet rulles om nebbets
         akse (holder hodet vannrett i en sving), yaw = til siden. Fordelt på leddene i o.neck. */
      neck(pitch, roll, yaw) { for (const [bn, w, wy] of o.neck || []) { R.rot(bn, L0, -pitch * w); if (yaw) R.rot(bn, F0, yaw * (wy == null ? w : wy)); } const h = o.neck && o.neck[o.neck.length - 1][0]; if (h && roll) R.rot(h, Z0, roll);
        for (const [bn, w] of o.keep || []) R.rot(bn, L0, pitch * w); return B; },   /* o.keep: det som henger på nakken, men skal ligge inntil kroppen (brystfjærene): dreies tilbake med andelen w av nakkens stigning */
      legs(k) { for (const [bn, a] of o.leg || []) { R.rot('L' + bn, L0, a * DG * k); R.rot('R' + bn, L0, a * DG * k); } return B; },
      tail(dirs, tw) { R.chain(o.tail, dirs, tw); return B; } };
    return B; };
  /* Nedslaget tar lengre tid enn oppslaget: ph (0–1, jevnt i tid, 0 = toppen) → u (0,5 = bunnen etter andelen ds av slaget). */
  X.bird.warp = (ph, ds) => { ph = ((ph % 1) + 1) % 1; ds = ds || 0.56; return ph < ds ? 0.5 * ph / ds : 0.5 + 0.5 * (ph - ds) / (1 - ds); };

  /* ---------- Flyriggen 2: flukten etter ekte fugler (Articuno del 1, Opus 25.11) ----------
     X.fly(f, o) er X.bird(f, o) med et nytt vingeslag i tillegg. Det X.bird har (pose, flap, wings, place, neck, legs, tail, heave), er urørt, så alt som bruker X.bird, er likt.
     Reglene og kildene: work/RAIDS3D.md, «Bevegelse for alle» (Fugleflukt). I korte trekk:
     · Skulderen lager slaget: opp–ned, fram–bak (spissen går i en sløyfe sett fra siden) og vridningen (forkanten ned i nedslaget). Albue og håndledd folder vingen i oppslaget
       (én fold-parameter, mest 40 % inn i oppslaget, strukket før toppen) og vifter aldri selv. Etterslepet utover er noen prosent av slaget, ikke en gummipisk: pisken kommer av
       foldingen og av lasten, som bøyer spissene opp og litt bakover i nedslaget, og fjærene åpnes i oppslaget (hånda vris forkant opp, som en persienne).
     · Styrken k velger mellom slagsett med hver sin form (0 glid, 1 svakt, 2 marsj, 3 kraft; hov blander inn svevingen): et sterkt slag er ikke et svakt slag ganget opp. Hver
       vinge kan få sin egen styrke (asym > 0: den høyre slår hardere; den ytre vingen slår hardere inn i en sving, den indre ut av den).
     · Nedslagets andel ds følger oppgaven (rundt 0,5 i marsj, 0,56 i kraft, 0,6 når den står i lufta), og bunnen av nedslaget ligger på hele tall i v (slag talt fra en bunn),
       så et slag på musikken står der det sto. Vendingene er korte og myke (ingen stillstand i toppen og bunnen), og alt er glatt når k, hov og ds glir.
     · Kroppen gynger mot slaget (body: løftes gjennom nedslaget, nesen litt ned først), og hodet står i verden: nakken tar gyngingen (hold).
     · Små rettelser i glid er sjeldne hendelser (X.fly.gust): vingene felles under kroppen, et vindkast løfter dem, eller ett rykk i én vinge.
     Bruk (i hvert bilde): const st = { v, k, hov, spd, w, ex, asym, load, gust, cup }; bd.begin().place(…); bd.phase(st); bd.wings(bd.beat(st, 0), bd.beat(st, 1)); … bd.neck(…); bd.hold(…).
     cup = en fast fold uten slag (0–1, som kuppet i et stup). asym > 0: den høyre vingen slår hardest (ruller fuglen mot høyre inn i en sving, er venstre den ytre: asym < 0).
     Manøveren (ar33; Jazz 25.11: «ikke vanlig at vingene er helt ute ved barrel roll hos fugler eller når de snur rundt sånn»): man (0–1) bøyer begge vingene i albuen og håndleddet,
     så hånda trekkes inn og bakover og spennet blir kortere (D.mf, md, mq: full bøy per ledd); trn (−1…1, + = svinger mot høyre) bøyer den indre vingen mer og strekker den ytre ut og
     litt fram; rol (−1…1, + = ruller mot høyre, som rulleakselerasjonen: X.fly.ail) vrir den ene hånda forkant opp og den andre ned og bøyer den som skal løfte minst. Glatte kurver inn og ut.
     o.fly = { sets: { w, c, p, h } (endringer i slagsettene, i grader), dist: { fordelingene langs vingen }, foldMax, hold: { neck, head, max, lim, g, lag },
       man: { t, r, f, q } (manøveren: den indre vingens ekstra bøy i en sving, bøyen i en rull, den ytre vingen fram i grader, rullens vridning i grader),
       slank: { bryst: { ben, rot, dy, dz, s, c }, ledd: [[ben uten L/R, grader, akse]] } (kroppen slank i flukt: fjærene inntil og beina inne, bd.slank; ar35),
       linje: { akse, k, ving, bein } (kroppens akse langs farten i flukt, bd.linje; ar36) }. */
  X.fly = (f, o) => { const B = X.bird(f, o), n = B.n, R = B.rig, DG = PI / 180, F = o.fly || {}, PO = B.poses, L0 = B.L0;
    /* Fordelingen langs vingen (fra skulderen og ut): hvor mye av slaget, feiingen, vridningen, lasten, etterslepet og spalteåpningen hvert ledd tar, og foldingen (grader ved full fold). */
    const D = Object.assign({ el: [0.5, 1, 1, 1, 1, 1], sw: [0.5, 1, 1, 1, 1, 1], tw: [0.1, 0.3, 0.45, 0.6, 0.8, 1], cu: [0, 0, 0.1, 0.3, 0.65, 1], lg: [0, 0, 0.3, 0.55, 0.8, 1], sl: [0, 0, 0, 0.2, 0.6, 1], sx: [0, 0, 0.25, 0.55, 0.9, 1],
      ff: [0, -18, 14, -30, -48, -58], fd: [0, 2, 4, -8, -18, -24], fq: [0, 0, -4, -8, -14, -18],
      mf: [-4, -26, 22, -34, -48, -54], md: [0, 2, 5, 2, -4, -8], mq: [0, 0, 0, 1, 2, 3], mo: [0.4, 0.8, 1, 1, 1, 1], rq: [0, 0.3, 0.5, 0.7, 0.9, 1] }, F.dist || {});   /* ar33: manøveren (full bøy: sveip, løft og vridning i grader), den ytre vingen fram, og rullens vridning */
    const sh = (a, i) => { if (!a) return 0; if (a.length === n) return a[i]; const x = n > 1 ? i / (n - 1) * (a.length - 1) : 0, j = min(a.length - 2, floor(x)); return mix(a[j], a[j + 1], x - j); };
    const SETS = X.fly.sets(F.sets), FMAX = F.foldMax == null ? 1 : F.foldMax, HO = F.hold || {}, NB = HO.neck || 'Neck', HB = HO.head || 'Head', HT = HO.tip || 'Jaw';
    const MA = Object.assign({ t: 0.3, r: 0.18, f: 9, q: 10 }, F.man || {});   /* ar33: manøveren (st.man, trn, rol) */
    const MID = new (G3D.T().Vector3)(...(o.mid || [0, 2.3, 0])), dN = R.B[NB] && R.B[HB] ? R.pos(HB).distanceTo(R.pos(NB)) : 0, xN = R.B[NB] ? R.pos(NB).sub(MID).dot(B.F0) : 0, HMAX = HO.max || 0.3;
    B.sets = SETS;
    /* Slagets fase for bildet: st.u (0 = toppen, 0,5 = bunnen) fra st.v (slag talt fra en bunn) og ds; regnes én gang per bilde og deles av vingene og kroppen. */
    B.phase = st => X.fly.phase(st, st.S || SETS);   /* st.S: egne slagsett for dette bildet (Articuno del 2: større slag i bremsen og svevingen), ellers artens */
    /* Én vinge (k: 0 venstre, 1 høyre) som { fw, di, tw } per ledd (radianer), til bd.wings. Stillingene (w) som i X.bird.pose, og slaget, foldingen, lasten og spaltene oppå. */
    let DL0 = null, DL = null;   /* mandag 1.12 (ar38): st.D slått sammen med artens fordeling, regnet én gang per nytt objekt */
    B.beat = (st, k) => { const P = { fw: [], di: [], tw: [] }, w = st.w || { glide: 1 }, ex = st.ex || {}, k0 = st.k || 0, as = st.asym || 0, s1 = k ? 1 : -1;
      const u = B.phase(st) + (st.asf ? s1 * st.asf / 2 : 0), Dx = st.D ? (st.D === DL0 ? DL : (DL0 = st.D, DL = Object.assign({}, D, st.D))) : D;   /* ar38: vingene ute av fase, og fordelingen for bildet */
      const kw = max(0, k0 + (k ? as : -as) * min(1, k0)), M = X.fly.mix(kw, st.hov || 0, st.S || SETS, st.spd), g = st.gust, jk = g ? (k ? g.jr : g.jl) : 0;
      const sf = st.spd == null ? 1 : 1.15 - 0.55 * c01((st.spd - 12) / 20), fo = min(FMAX, M.fold * sf * (st.fold == null ? 1 : st.fold)) * (st.asb ? 1 + s1 * st.asb : 1), fb = X.fly.fb(u) * fo, up = X.fly.up(u), ld0 = st.load || 0;
      const tr = st.trn || 0, rl = st.rol || 0, sk = k ? 1 : -1, mk = (st.man || 0) + (MA.t * tr + MA.r * rl) * sk;   /* ar33: manøveren: hvor mye denne vingen bøyes (den indre i en sving, den som skal løfte minst i en rull) */
      for (let i = 0; i < n; i++) { let fw = ex.fw || 0, di = ex.di || 0, tw = ex.tw || 0;
        for (const key in w) { const q = PO[key], x = w[key]; if (!q || !x) continue; fw += q.fw[i] * x; di += q.di[i] * x; tw += q.tw[i] * x; }
        const ui = u - M.lag * sh(Dx.lg, i), E = X.fly.E(ui, M.rv), ld = st.cuu == null ? X.fly.ld(ui) : X.fly.ld2(ui, st.cuu), cu = sh(Dx.cu, i);
        const el = (M.el * (st.asa ? 1 + s1 * st.asa : 1) * E + M.em + (st.asd ? s1 * st.asd : 0)) * sh(Dx.el, i) * DG, swp = -M.sw * sh(Dx.sw, i) * cos(TAU * (ui + M.sp)) * DG;   /* slaget og feiingen fra skulderen; ax = 1: slaget langs kroppen (står oppreist) */
        di += el * (1 - M.ax) + swp * M.ax; fw += swp * (1 - M.ax) + el * M.ax;
        tw += M.tw * sh(Dx.tw, i) * sin(TAU * ui) * DG;                                                 /* forkanten ned i nedslaget, opp i oppslaget */
        const uf = st.fbl ? u - st.fbl * M.lag * sh(Dx.lg, i) : u, fbi = st.fbl || st.fbw ? (st.fbw ? X.fly.fbw(uf, st.fbw) : X.fly.fb(uf)) * fo : fb, upi = st.fbl ? X.fly.up(uf) : up;   /* ar48: foldingen og fjærene med leddets egen fase (st.fbl) og foldingens vindu (st.fbw) */
        fw += fbi * sh(Dx.ff, i) * DG; di += fbi * sh(Dx.fd, i) * DG; tw += fbi * sh(Dx.fq, i) * DG;           /* foldingen i oppslaget */
        fw += M.spr * ld * sh(Dx.sx, i) * DG;                                                           /* ar32: hånda strekkes helt ut i nedslaget (spennet størst midt i nedslaget), og litt inn i oppslaget */
        if (st.cup) { fw += st.cup * sh(Dx.ff, i) * DG; di += st.cup * sh(Dx.fd, i) * DG; tw += st.cup * sh(Dx.fq, i) * DG; }   /* kuppet: en fast fold uten slag (stupet) */
        if (mk || tr || rl) { fw += (mk * sh(Dx.mf, i) - sk * tr * MA.f * sh(Dx.mo, i)) * DG; di += mk * sh(Dx.md, i) * DG; tw += (mk * sh(Dx.mq, i) + sk * rl * MA.q * sh(Dx.rq, i)) * DG; }   /* ar33: manøveren: bøyen, den ytre vingen fram, og vridningen som driver rullen */
        di += (M.curl * ld + 6 * ld0) * cu * DG; fw -= (M.cb * ld + 3 * ld0) * cu * DG;                  /* lasten bøyer spissene opp og litt bakover */
        tw -= (M.slot * upi + 8 * ld0 * (1 - upi)) * sh(Dx.sl, i) * DG;                                    /* fjærene åpnes i oppslaget (og når den bremser) */
        if (g) { const s0 = sh(Dx.sw, i); tw += (24 * g.tk - 7 * g.lt - 9 * jk) * s0 * DG; di += (-9 * g.tk + 11 * g.lf + 8 * jk) * s0 * DG; }   /* rettelsene i glid, om skulderen */
        P.fw.push(fw); P.di.push(di); P.tw.push(tw); }
      return P; };
    B.fly = st => B.wings(B.beat(st, 0), B.beat(st, 1));
    /* Kroppen i slaget: hv = løftet langs ryggen (m: lavest like etter toppen, høyest like etter bunnen), pt = stigningen (rad, nesen ned til rundt 35 % av slaget, så opp),
       sg = et lite rykk fram i nedslaget. Legges på før place. hvAt(du): løftet du slag før (til hodet, som henger rundt 0,23 slag etter). */
    B.body = st => X.fly.body(st, st.S || SETS);
    /* Hodet står i verden, og nakken er fjæra: etter neck() løftes nakken mot kroppens gynging og vippen (hodet følger bare g av gyngingen, lag slag etter), og hodet dreies
       tilbake, så vinkelen står. b fra body; pk = andelen av kroppens vipp b.pt som er lagt på i place (standard 1), px = vipp i tillegg (rad, et vindkast); g = 0,25–0,31 og
       lag 0,23 slag (sangsvanen; hold.g, hold.lag); up: oppreist (nakken står loddrett og kan ikke ta et løft opp–ned); sc = figurens skala. Armen er nakkens lengde (Neck → Head):
       hodet holder vinkelen, så det flytter seg med Head-benet.
       Rettet etter kontrollen 25.11: (1) nakken tåler høyst hold.max (rad), og en kort nakke kan ikke holde hodet i ro: utslaget i slaget (en sinus i u, regnet fra settene)
       skaleres mykt ned mot hold.lim · hold.max (0,7), så nakken svinger jevnt, og hodet følger resten av gyngingen. En grense på selve vinkelen (tanh) gjorde nakken til en
       firkantbølge: den sto i ytterpunktene og smakk 25° fram og tilbake på 3–4 bilder, to ganger i hvert slag (rykk i hodet og nakken). (2) Motdreiningen legges i hodets egen
       ramme, som om den kom før hodets stigning, gir og rull fra neck(): da står hodet likt i verden også når fuglen krenger (om kroppens akse etter rullen vred den hodet
       sideveis, opptil 8° og 190 °/s). Hodets retning i verden er da den samme som uten holdet og vippen. */
    const ANC = [], TQ = G3D.T().Quaternion, qA = new TQ(), qX = new TQ(), qT = new TQ(), qD = new TQ(), vA = new (G3D.T().Vector3)();
    if (R.B[HB]) { const byB = new Map(); for (const nm in R.B) byB.set(R.B[nm].b, nm); for (let x = R.B[HB].b.parent; x && byB.has(x); x = x.parent) ANC.unshift(byB.get(x)); }   /* benene fra roten til nakken */
    /* Legger dreiningen Q ytterst i benets egen d (R.rot legger til innerst): d · (d⁻¹ · Q · d) = Q · d. */
    const outer = (bn, Q) => { const e = R.B[bn]; if (!e) return; qD.copy(e.d || qT.identity()); qT.copy(qD).invert().multiply(Q).multiply(qD); if (qT.w < 0) { qT.x = -qT.x; qT.y = -qT.y; qT.z = -qT.z; qT.w = -qT.w; }
      const sn = Math.hypot(qT.x, qT.y, qT.z); if (sn > 1e-9) R.rot(bn, vA.set(qT.x / sn, qT.y / sn, qT.z / sn), 2 * Math.atan2(sn, qT.w)); };
    B.hold = (b, g, sc, up, pk, px) => { if (!dN || !b) return B; const s = sc || f.root.scale.x, gg = g == null ? (HO.g == null ? 0.3 : HO.g) : g, lg = HO.lag == null ? 0.23 : HO.lag, k = 1 - c01(up || 0);
      const M = b.M || {}, pq = pk == null ? 1 : pk, xx = px || 0, ar = k / (dN * s), HL = (HO.lim == null ? 0.7 : HO.lim) * HMAX, P = xN * s * pq * (M.pt || 0) * DG, hv = M.hv || 0;
      /* fasoren til utslaget (løftet lag slag før ganget med g, løftet og vippen er cosinuser i u: X · cos(2π(u − φ)) = Re(X · e^(−2πiφ) · e^(2πiu))) */
      const c1 = cos(TAU * 0.12), s1 = sin(TAU * 0.12), c2 = cos(TAU * (lg + 0.12)), s2 = sin(TAU * (lg + 0.12)), c3 = cos(TAU * 0.85), s3 = sin(TAU * 0.85);
      const zr = ar * (-gg * hv * c2 + hv * c1 - P * c3), zi = ar * (gg * hv * s2 - hv * s1 + P * s3);
      const rp = ar * (gg * b.hvAt(lg) - b.hv - xN * s * pq * b.pt), rn = -ar * xN * s * xx, a = (rp + rn) / Math.sqrt(1 + (zr * zr + zi * zi + rn * rn) / (HL * HL));
      const pt = pq * b.pt + xx; qA.identity(); for (const nm of ANC) if (R.B[nm].d) qA.multiply(R.B[nm].d);   /* A: roten til nakken, før holdet */
      R.rot(NB, L0, -a);
      qX.copy(qA).invert().multiply(qT.setFromAxisAngle(L0, pt)).multiply(qA).premultiply(qT.setFromAxisAngle(L0, a)); outer(HB, qX);   /* hodet: R(a) · A⁻¹ · R(pt) · A ytterst */
      qX.setFromAxisAngle(L0, a); for (const [bn] of o.keep || []) outer(bn, qX); return B; };   /* det som henger på nakken (brystfjærene) blir liggende som før holdet */
    /* Nakkens form og grense (ar32, Opus 25.11 natt; Jazz 25.11 om del 2: «Nakken på articuno er også bøyd alt for mye bakover»). Målt fra siden med den nære vingen skjult:
       neck() løfter ryggleddet foran nakken (Spine2) 13° mot ryggen for å løfte hodet, nakken (Neck → Head) står 15° mot ryggen i flukt og 17–28° når den står oppreist
       (modellens hvilestilling har nakken 23° bakover og hodet oppå brystet), og nebbet peker 10–17° over vannrett: hodet sitter oppå brystet, og ryggen synker i en dal bak
       hodet. Ekte store fugler (og Articuno i Let's Go og Pokémon 2000) har nakken fram, hodet i linje med kroppen og nebbet vannrett eller litt ned, også når kroppen heller.
       neck2(pitch, roll, yaw, uf, kb): som neck(), og så artens form oppå: o.fly.form.fly og .up = [ryggleddet, nakken, nebbet] i grader (+ = fram og ned mot buken), blandet
       med uf (0 i flukt, 1 oppreist). Ryggleddet foran nakken og nakken bøyes fram om sine egne ledd, mens vingene (de andre barna til ryggleddet), brystfjærene (o.keep) og
       hodet holder stillingen sin i verden, så slaget og blikket er som før; til slutt nikker hodet ned med det tredje tallet (ganget med kb: 0 når hodet sikter på noe).
       Stigningen (pitch) er fortsatt hele hodets stigning, så siktet og brølet virker som før.
       nlim(): grensen, sist i hvert bilde (etter hold): nakken peker aldri mer enn form.hi (grader) mot ryggen fra kroppens akse, og hodets akse (Head → o.fly.hold.tip) bøyes
       aldri mer enn form.hb bakover fra nakken. Myk: fra hi − knee bøyes verdien inn mot hi i en glatt kurve (x / √(1 + x²): ingen knekk, og den står aldri i grensen), så
       den virker bare der nakken ellers ville knekt bakover. Nakken dreies da fram om sitt eget ledd og hodet holder blikket; et hode som bøyes for langt bakover, nikker
       fram (blikket gir etter, nakken knekker ikke). Formen alene holder nakken langt innenfor grensen (Articuno: 20–30° foran grensen), så grensen er et sikkerhetsnett. */
    const FM = Object.assign({ hi: 25, knee: 10, hb: 80, hbk: 20 }, F.form || {}), PAR = {};
    { const byB = new Map(); for (const nm in R.B) byB.set(R.B[nm].b, nm); for (const nm in R.B) { const pb = R.B[nm].b.parent; PAR[nm] = pb && byB.has(pb) ? byB.get(pb) : null; } }
    const chainQ = (nm, q) => { q.identity(); const L = []; for (let x = nm; x; x = PAR[x]) L.unshift(x); for (const a of L) if (R.B[a].d) q.multiply(R.B[a].d); return q; };   /* hele dreiningen til benet (figurens ramme) */
    const SPN = R.B[NB] ? PAR[NB] : null, KIDS = SPN ? Object.keys(R.B).filter(nm => PAR[nm] === SPN && nm !== NB) : [], KEEP = (o.keep || []).map(k => k[0]).filter(nm => R.B[nm] && PAR[nm] === NB);
    const qP1 = new TQ(), qQ = new TQ(), qR = new TQ(), V3 = G3D.T().Vector3, vN = new V3(), vH = new V3(), SEGN = R.B[NB] && R.B[HB] ? R.seg(NB, HB) : null, SEGH = R.B[HB] && R.B[HT] ? R.seg(HB, HT) : null;
    const elv = v => Math.atan2(v.dot(B.U0), v.dot(B.F0));   /* mot ryggen fra kroppens akse (rad) */
    const soft = (x, hi, kn) => { const a = hi - kn; if (x <= a) return x; const y = (x - a) / kn; return a + kn * y / Math.sqrt(1 + y * y); };
    /* Benene i W holder stillingen sin i verden: d' = P1⁻¹ · P0 · d ytterst (P0 = foreldrenes dreining før endringen, P1 etter). */
    const keepW = (W, P0) => W.forEach((nm, i) => { chainQ(PAR[nm], qP1); qQ.copy(qP1).invert().multiply(P0[i]); outer(nm, qQ); });
    B.form = FM;
    B.neck2 = (pitch, roll, yaw, uf, kb) => { B.neck(pitch - (B.la || 0), roll, yaw); const lk = B.kv && FM.lin ? c01((B.la || 0) / B.kv) : 0, fl = lk ? FM.fly.map((v, i) => mix(v, FM.lin[i], lk)) : FM.fly, us = FM.up || fl; if (!fl || !R.B[NB]) return B;   /* ar36: linje (kroppen langs farten) trekkes fra hodets stigning, og nakkens form for den (form.lin) blandes inn */
      const k = c01(uf || 0), sp = mix(fl[0], us[0], k) * DG, nk = mix(fl[1], us[1], k) * DG, hd = mix(fl[2], us[2], k) * DG * (kb == null ? 1 : kb);
      const W = KIDS.concat(KEEP, R.B[HB] ? [HB] : []), P0 = W.map(nm => chainQ(PAR[nm], new TQ()));
      if (SPN && sp) R.rot(SPN, L0, sp); if (nk) R.rot(NB, L0, nk); keepW(W, P0); if (hd && R.B[HB]) R.rot(HB, L0, hd); return B; };
    B.nlim = () => { if (!SEGN) return B;
      chainQ(NB, qP1); vN.copy(SEGN).applyQuaternion(qP1); const e = elv(vN) + (B.la || 0), dn = soft(e, FM.hi * DG, FM.knee * DG) - e;   /* ar36: fra kroppens akse (langs farten etter linje) */
      if (dn < -1e-7) { const W = KEEP.concat([HB]), P0 = W.map(nm => chainQ(PAR[nm], new TQ())), A = chainQ(SPN, new TQ());   /* nakken fram i kroppens ramme: A⁻¹ · R(L0, −dn) · A ytterst */
        qQ.copy(A).invert().multiply(qR.setFromAxisAngle(L0, -dn)).multiply(A); outer(NB, qQ); keepW(W, P0); B.nlimN = dn; } else B.nlimN = 0;
      B.nlimH = 0; if (SEGH) { chainQ(NB, qP1); vN.copy(SEGN).applyQuaternion(qP1); chainQ(HB, qQ); vH.copy(SEGH).applyQuaternion(qQ);
        let b = elv(vH) - elv(vN); b = Math.atan2(sin(b), cos(b)); const db = soft(b, FM.hb * DG, FM.hbk * DG) - b;
        if (db < -1e-7) { qQ.copy(qP1).invert().multiply(qR.setFromAxisAngle(L0, -db)).multiply(qP1); outer(HB, qQ); B.nlimH = db; } }   /* hodet nikker fram om sitt eget ledd */
      return B; };
    /* Slank i flukt (ar35, Opus 26.11; Jazz om v3: «Skal magen være sånn til articuno?»). Modellene står oppreist i hvile. Det som henger foran brystet (Articunos
       brystfjær, FeelerB1–3: en tykk pute 0,35–0,4 m utenpå kroppen) og beina under det, henger som en rund mage under kroppen når den legges vannrett, og nakkens form
       (neck2) drar det som henger på nakken bakover og ned (Articuno: 0,29 m bak og 0,09 m ned). Ekte fugler i flukt har fjærene glatt inntil kroppen og beina trukket inn
       eller strukket bak langs halen, så linja er hel fra nebbet til halen (REGLER «Fugler og vinger»: «beina inne, og linja hel fra nesetipp til halespiss»).
       o.fly.slank = { bryst: { ben, rot, dy, dz, s, c }, ledd: [[ben uten L/R, grader, akse]] }:
       · bryst: benet (standard det første i o.keep som henger på nakken) med barna holdes fast i kroppen (bindposens plass i figurens ramme, ikke nakkens), dreid rot grader
         om sitt eget ledd (+ = den bakre enden opp mot ryggen), flyttet dy fram og dz opp mot ryggen (meter) og skalert s likt i alle akser om c ([x, y, z] i figurens ramme;
         standard leddet). Matrisen settes etter riggens dreininger (R.post) og blandes med k (slerp og lerp), så k = 0 gir det samme som uten.
       · ledd: dreininger som legges til i flukt (grader; aksen er sideaksen L0 når den mangler, ellers [x, y, z] i figurens ramme for venstre side; høyre side er speilet),
         med vekten kl: beina trukket opp langs halen og tærne samlet.
       Bruk (i hvert bilde, etter nlim og legs): bd.slank(k, kl), k = 0 når den står oppreist. */
    const SL = F.slank || null, SLB = SL && SL.bryst ? Object.assign({ ben: KEEP[0] || ((o.keep || [])[0] || [])[0], rot: 0, dy: 0, dz: 0, s: 1 }, SL.bryst) : null;
    B.sk = 0; { const b0 = B.begin; B.begin = () => { B.sk = 0; return b0(); }; }   /* k gjelder bildet det er satt i */
    if (SLB && R.B[SLB.ben]) { const pb = R.B[SLB.ben].b, M4 = G3D.T().Matrix4, mI = new M4(), mP = new M4(), mC = new M4(), mL = new M4();
      f.root.updateMatrixWorld(true); const MR = new M4().copy(f.root.matrixWorld).invert().multiply(pb.matrixWorld), o0 = new V3().setFromMatrixPosition(MR), s00 = pb.scale.clone();   /* bindposen (riggen har nettopp nullstilt figuren) */
      const cc = SLB.c ? new V3(SLB.c[0], SLB.c[1], SLB.c[2]) : o0.clone(), mv = B.F0.clone().multiplyScalar(SLB.dy).addScaledVector(B.U0, SLB.dz), ms = SLB.s;
      const MD = new M4().makeTranslation(mv.x + cc.x, mv.y + cc.y, mv.z + cc.z).multiply(new M4().makeScale(ms, ms, ms)).multiply(new M4().makeTranslation(o0.x - cc.x, o0.y - cc.y, o0.z - cc.z))
        .multiply(new M4().makeRotationAxis(L0, SLB.rot * DG)).multiply(new M4().makeTranslation(-o0.x, -o0.y, -o0.z)).multiply(MR);   /* flytt · skaler om c · dreid om leddet · bindposen */
      const p0 = new V3(), p1 = new V3(), q0 = new TQ(), q1 = new TQ(), s0 = new V3(), s1 = new V3(); MD.decompose(p1, q1, s1);
      R.post = () => { const k = B.sk || 0; pb.scale.copy(s00); if (!(k > 0)) return;
        pb.parent.updateWorldMatrix(true, false); mI.copy(f.root.matrixWorld).invert(); mP.multiplyMatrices(mI, pb.parent.matrixWorld); pb.updateMatrix(); mC.multiplyMatrices(mP, pb.matrix);
        mC.decompose(p0, q0, s0); p0.lerp(p1, k); q0.slerp(q1, k); s0.lerp(s1, k); mC.compose(p0, q0, s0); mL.copy(mP).invert().multiply(mC); mL.decompose(pb.position, pb.quaternion, pb.scale); }; }
    const SLL = (SL && SL.ledd || []).map(([bn, dg, ax]) => { const a = ax ? new V3(ax[0], ax[1], ax[2]).normalize() : L0.clone(); return [bn, dg * DG, a, a.clone().addScaledVector(L0, -2 * a.dot(L0))]; });   /* høyre side: aksen speilet om kroppens midtplan og vinkelen snudd */
    B.slank = (k, kl) => { B.sk = SLB ? c01(k || 0) : 0; const w = kl == null ? c01(k || 0) : c01(kl);
      if (w > 0) for (const [bn, an, a, m] of SLL) { R.rot('L' + bn, a, an * w); R.rot('R' + bn, m, -an * w); } return B; };
    /* Holdningen i flukt (ar36, Opus 26.11; Jazz om magevideoen: «Sjekke her, altså Articunos posture. Mulig å få en sånn justering? så ser også flyvningen og holdningen, men også
       hode mer naturlig ut», med en havørn og en fugl i motlys som forbilder og en tegning: i dag en V, ny en lang, nesten vannrett strek med hodet fram og litt ned).
       Modellene står oppreist i hvile med kroppen lent fram (Articuno: hofta → ryggleddet 16,6° mot buken fra o.fwd). Legges o.fwd langs farten, heller kroppen med nesen ned,
       brystet blir lavest, halens rot sitter høyt på ryggen, og nakken går ned fra brystet før hodet vendes opp: en V sett fra siden (målt i verden med g3d/scripts/holdningsark.js;
       Articuno 0:12,5: kroppen −14°, nakken −30°, halens rot 26° opp). Ekte fugler i marsj og glid har kroppen vannrett, nakken strukket fram i linje med kroppen, hodet fram og
       litt ned med nebbet fram og litt ned, beina bak langs halen og halen som en forlengelse av kroppen (REGLER «Fugler og vinger»: «linja hel fra nesetipp til halespiss»).
       o.fly.linje = { akse: [fra, til] (kroppens akse i hvile; standard ['Hips', 'Spine2']), k (andelen av helningen som rettes; standard 1), ving og bein (hvor mye vingene og
       beina holder stillingen i verden; standard 1) }, og o.fly.form.lin = [ryggleddet, nakken, nebbet] (nakkens form når kroppen ligger langs farten; ellers form.fly).
       bd.linje(k) rett etter place: hele figuren dreies k · helningen med nesen opp om midtpunktet, så kroppens akse ligger langs farten; vingene og beina dreies like mye tilbake
       ytterst i skulderen og låret (de holder stillingen i verden og slår som før), neck2 trekker det samme fra hodets stigning (blikket står) og blander inn form.lin med k, og
       nlim regner nakkens grense fra kroppens akse. k = 0 (oppreist: bremsen, svevingen, brølet) gir det samme som uten. */
    const LN = F.linje || null, LNA = (LN && LN.akse) || ['Hips', 'Spine2'], qL = new TQ(), vL = new V3(), vM = new V3();
    B.kv = 0; if (LN && R.B[LNA[0]] && R.B[LNA[1]]) { const v = R.seg(LNA[0], LNA[1]); B.kv = -Math.atan2(v.dot(B.U0), v.dot(B.F0)) * (LN.k == null ? 1 : LN.k); }   /* + = kroppen heller mot buken i hvile (nesen ned i flukt) */
    B.la = 0; { const b1 = B.begin; B.begin = () => { B.la = 0; return b1(); }; }   /* gjelder bildet det er satt i */
    const LW = LN ? [[o.wing[0], LN.ving == null ? 1 : LN.ving], [((o.leg || [])[0] || [])[0], LN.bein == null ? 1 : LN.bein]].filter(x => x[0] && x[1]) : [];
    B.linje = k => { const a = c01(k || 0) * B.kv; B.la = a; if (!a) return B; const r = f.root, s = r.scale.x;
      vM.copy(MID).multiplyScalar(s).applyQuaternion(r.quaternion).add(r.position);                          /* midtpunktet, der place satte det */
      vL.copy(B.L0).applyQuaternion(r.quaternion); r.quaternion.premultiply(qL.setFromAxisAngle(vL, -a));    /* nesen opp om sideaksen */
      r.position.copy(MID).multiplyScalar(s).applyQuaternion(r.quaternion).negate().add(vM);
      for (const [bn, w] of LW) { R.rot('L' + bn, B.L0, a * w); R.rot('R' + bn, B.L0, a * w); }            /* ytterst (først i bildet): vingene og beina holder stillingen i verden */
      return B; };
    return B; };
  /* Slagsettene (grader og meter, for en stor fugl på rundt 10 m): el = slagets halve utslag i skulderen, em = midten (pluss = over ryggen), sw/sp = feiingen fram–bak og hvor
     mye den leder (0 = en strek fram i bunnen, 0,25 = en ring der oppslaget går bak nedslaget), tw = vridningen i skulderen, fold = foldingen i oppslaget, curl/cb = lasten
     (spissene opp og bakover i nedslaget), slot = fjærene åpnes i oppslaget, rv = korte vendinger (0 = cosinus), ds = nedslagets andel, lag = spissens etterslep (slag), hv/pt/sg =
     kroppen (løft m, stigning grader, rykk fram m), ax = 1: slaget langs kroppen (oppreist), spr = hånda strekkes ut i nedslaget (grader, mest ytterst; ar32). w svakt, c marsj,
     p kraft, h sveving. Kildene: RAIDS3D «Fugleflukt». ar32 (Jazz 25.11 om del 2: «ser ikke forskjell»): foldingen, lasten og spalten større (marsj 0,45 → 0,75, kraft 0,85 → 1),
     og spr nytt, så vingen foldes tydelig i oppslaget og spres helt ut i nedslaget også på en telefon. */
  X.fly.SETS = {
    w: { el: 10, em: 1, sw: 2, sp: 0.1, tw: 4, fold: 0.2, curl: 4, cb: 1, slot: 2, rv: 0, ds: 0.5, lag: 0.015, hv: 0.05, pt: 0.4, sg: 0.03, ax: 0, spr: 4 },
    c: { el: 22, em: 2, sw: 8, sp: 0.22, tw: 8, fold: 0.75, curl: 18, cb: 5, slot: 8, rv: 0.15, ds: 0.5, lag: 0.025, hv: 0.15, pt: 1.0, sg: 0.1, ax: 0, spr: 14 },
    p: { el: 44, em: 6, sw: 16, sp: 0.24, tw: 14, fold: 1.0, curl: 30, cb: 9, slot: 16, rv: 0.25, ds: 0.56, lag: 0.035, hv: 0.34, pt: 2.5, sg: 0.24, ax: 0, spr: 20 },
    h: { el: 25, em: 0, sw: 8, sp: 0.22, tw: 14, fold: 0.75, curl: 12, cb: 4, slot: 18, rv: 0.1, ds: 0.6, lag: 0.03, hv: 0.22, pt: 3, sg: 0, ax: 1, spr: 14 } };
  X.fly.KEYS = ['el', 'em', 'sw', 'sp', 'tw', 'fold', 'curl', 'cb', 'slot', 'rv', 'ds', 'lag', 'hv', 'pt', 'sg', 'ax', 'spr'];
  /* Fasen og kroppen uten riggen (rene funksjoner, til skuespillet og effektene som må vite hvor vingene er): phase(st, S) setter st.ds og st.u én gang per bilde. */
  X.fly.phase = (st, S) => { if (st.u == null) { const M = X.fly.mix(st.k || 0, st.hov || 0, S, st.spd); if (st.ds == null) st.ds = M.ds; st.u = X.fly.u((st.v || 0) + st.ds, st.ds); } return st.u; };
  X.fly.body = (st, S) => { const u = X.fly.phase(st, S), M = X.fly.mix(st.k || 0, st.hov || 0, S, st.spd), DG = PI / 180;
    return { hv: -M.hv * cos(TAU * (u - 0.12)), pt: M.pt * DG * cos(TAU * (u - 0.85)), sg: M.sg * sin(TAU * (u - 0.3)), hvAt: du => -M.hv * cos(TAU * (u - du - 0.12)), M, u }; };
  X.fly.sets = ch => { const S = {}; for (const k in X.fly.SETS) S[k] = Object.assign({}, X.fly.SETS[k], ch && ch[k] || {}); return S; };
  /* Settene blandet for styrken k (0–1: det svake slaget vokser fra glid; 1–2 svakt → marsj; 2–3 marsj → kraft) og svevingen hov (0–1). spd (m/s): nedslaget litt kortere i fart.
     Svevesettet vokser mykt med styrken (sm5 over k = 0–3; rettet etter kontrollen 25.11: det var fullt fra k = 1 og lineært under, og knekken ga et sprang i farten
     når styrken gikk gjennom 1 i en brems eller sveving; med sm5 over 0–2 sank kroppen for brått når styrken falt fra 2,6 til 0 på 0,3 s før forvarselet). */
  X.fly.mix = (k, hov, S, spd) => { S = S || X.fly.SETS; const KY = X.fly.KEYS, M = {}, kk = max(0, min(3, k || 0)), h = c01(hov || 0), MAG = { el: 1, em: 1, sw: 1, tw: 1, fold: 1, curl: 1, cb: 1, slot: 1, hv: 1, pt: 1, sg: 1, spr: 1 };
    const xh = c01(kk / 3), fh = xh * xh * xh * (xh * (6 * xh - 15) + 10), i = min(2, floor(kk)), x = kk - i;   /* en glatt kurve gjennom settene (Catmull–Rom over k = 0, 1, 2, 3): ingen knekk i farten når styrken går gjennom et sett */
    for (const key of KY) { const Q = [MAG[key] ? 0 : S.w[key], S.w[key], S.c[key], S.p[key]], p0 = Q[i], p1 = Q[i + 1], m0 = i ? (Q[i + 1] - Q[i - 1]) / 2 : Q[1] - Q[0], m1 = i < 2 ? (Q[i + 2] - Q[i]) / 2 : Q[3] - Q[2];
      const x2 = x * x, x3 = x2 * x, v = (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * m0 + (3 * x2 - 2 * x3) * p1 + (x3 - x2) * m1;
      M[key] = mix(v, S.h[key] * (MAG[key] ? fh : 1), h); }
    if (spd != null) M.ds = max(0.45, M.ds - 0.002 * max(0, spd - 20) * (1 - h));
    return M; };
  /* Fasen: x = andelen av slaget fra toppen (jevn i tid) → u (0,5 = bunnen etter andelen ds). Hver halvdel går med sin egen jevne fart, så farten i vingen er størst midt i
     slaget også når nedslaget er langt (en sinus-warp flatet den ut: «flatt» i selvsjekken); farten skifter mykt (sm5) i de ytterste 6 % av nedslaget, der vingen nesten står
     i vendingen, så akselerasjonen ikke hopper. u(ds) = 0,5 og u(1) = 1. */
  X.fly.u = (ph, ds) => { const x = ((ph % 1) + 1) % 1, d = ds == null ? 0.5 : ds, e = 0.06, au = 0.5 / (1 - d), ad = au + (1 - au) / (d - e), P = t => t * t * t * t * (t * (t - 3) + 2.5);
    const I = x <= e ? e * P(x / e) : x <= d - e ? x - 0.5 * e : x <= d ? d - e - e * P((d - x) / e) : d - e; return au * x + (ad - au) * I; };
  /* Slagets form: cosinus med kortere vendinger (rv > 0: litt mot en trekant, toppen av farten bredere), 1 i toppen og −1 i bunnen. */
  X.fly.E = (u, rv) => { const th = TAU * u, r = rv || 0; return (cos(th) + r * cos(3 * th) / 9) / (1 + r / 9); };
  /* Foldingen i oppslaget (0–1): null gjennom nedslaget, mest rundt 40 % inn i oppslaget, ute igjen før toppen (en glatt betakurve). Rettet i Articuno del 2 (Opus 25.11 natt):
     den starter litt før bunnen (u 0,46, håndleddet begynner å bøyes mens nedslaget slutter) og vokser roligere (eksponent 2,6 og toppen på u 0,72), så underarmen og hånda
     ikke får en spiss i farten i starten av hvert oppslag (selvsjekken: rykk i alle flyutsnitt; største akselerasjon i folden 44 % lavere, største fart 23 % lavere). */
  X.fly.fb = u => { const y = ((((u % 1) + 1) % 1) - 0.46) / 0.52; return y <= 0 || y >= 1 ? 0 : Math.pow(y / 0.5, 2.6) * Math.pow((1 - y) / 0.5, 2.6); };
  /* ar48b: samme form i et eget vindu w = [u0, W] (fra u0, W av slaget, også over toppen): st.fbw i B.beat. Bredere vindu = like stor folding med mindre akselerasjon. */
  X.fly.fbw = (u, w) => { const y = ((((u - w[0]) % 1) + 1) % 1) / w[1]; return y <= 0 || y >= 1 ? 0 : Math.pow(y / 0.5, 2.6) * Math.pow((1 - y) / 0.5, 2.6); };
  /* Rullens vridning (ar33; som rulleakselerasjonen, men null fart i begge ender): x = rullens fremdrift (0–1) → −1…1, pluss i første halvdel (setter rullen i gang) og minus i andre
     (stopper den). Til st.rol: la den ligge litt foran rullen (vingene vris først, så ruller kroppen), og la kroppen rulle etter X.fly.rull. */
  X.fly.ail = x => x <= 0 || x >= 1 ? 0 : sin(TAU * x) * Math.pow(sin(PI * x), 2) / 0.65;
  /* Rullens fremdrift (0–1 → 0–1): farten som x^2,5 · (1 − x)^2,5 (en beta-kurve), så rykket starter og slutter i null og er lavest av de glatte: en full rull på 0,77 s har
     høyst 33 000 °/s³ (sm5: 48 000 og et sprang i første og siste bilde; sm7: 42 000) og 950 °/s på det raskeste (sm5: 877). Lukket form: x = sin²(u/2), ∫ sin⁶. */
  X.fly.rull = x => { const u = 2 * Math.asin(Math.sqrt(c01(x))); return (5 * u / 16 - 15 * sin(2 * u) / 64 + 3 * sin(4 * u) / 64 - sin(6 * u) / 192) / (5 * PI / 16); };
  /* Lasten (−0,3…1): sin² av slaget, positiv i nedslaget og svakere motsatt vei i oppslaget (vingen er foldet og fjærene åpne). up: oppslaget alene (0–1). */
  const sgn = u => Math.tanh(6 * sin(TAU * u)) / Math.tanh(6);
  X.fly.ld = u => { const s = sin(TAU * u); return s * s * (0.35 + 0.65 * sgn(u)); };
  /* ar38: som ld, men c er andelen i oppslaget (0,35 er ld): c = 0,06 (Articuno) bøyer spissene nesten like mye ned i oppslaget som opp i nedslaget, så de henger etter i begge
     (dua i Jazz sine forbilder: «feather tips lag behind main motion»). */
  X.fly.ld2 = (u, c) => { const s = sin(TAU * u); return (1 - c) * s + c * s * s; };   /* ar48b: en sinus med samme utslag (+1 i nedslaget, c − 1 i oppslaget); s² · tanh (ar38c) var 2,3 × så bratt og ga hånda en knekk i hvert slag */
  X.fly.up = u => { const s = sin(TAU * u); return s * s * 0.5 * (1 - sgn(u)); };
  /* Rettelsene i glid (Reynolds m.fl. 2014, Cheney m.fl. 2020): sjeldne hendelser, en ren funksjon av tiden. o = { rate (i minuttet, 2,7), dur (s, 0,35 for en ørn; √størrelse), seed, ev (faste hendelser i stedet) }.
     Gir { tk: vingene felles under kroppen (forkanten ned om skulderen), lf: begge løftes av et vindkast, lt: vridningen etter løftet, jl/jr: ett rykk i én vinge, nose: nesen ned }. */
  X.fly.gust = (t, o) => { o = o || {}; const L = 60 / (o.rate || 2.7), d = o.dur || 0.35, sd = o.seed || 7, r = { tk: 0, lf: 0, lt: 0, jl: 0, jr: 0, nose: 0 };
    const sm = x => x * x * x * (x * (6 * x - 15) + 10), env = x => x <= 0 || x >= 1 ? 0 : x < 0.3 ? sm(x / 0.3) : x < 0.55 ? 1 : sm((1 - x) / 0.45);
    const one = (a, ty, am, sd2) => { if (a < 0 || a > 1.6 * d) return; const e = env(a / d) * am;
      if (ty < 0.45) { r.tk += e; r.nose += e; } else if (ty < 0.8) { r.lf += e; r.lt += env(a / d - 0.35) * am; } else if (sd2 < 0.5) r.jl += e; else r.jr += e; };
    if (o.ev) { for (const [t0, ty, am] of o.ev) one(t - t0, ty === 'tuck' ? 0 : ty === 'kast' ? 0.6 : 0.9, am == null ? 1 : am, ty === 'venstre' ? 0 : 1); return r; }   /* faste hendelser: [[t, 'tuck' | 'kast' | 'venstre' | 'høyre', styrke]] */
    const k0 = floor(t / L); for (let k = k0 - 2; k <= k0 + 1; k++) one(t - (k + 0.15 + 0.7 * rnd(k, sd)) * L, rnd(k, sd + 1), 0.6 + 0.4 * rnd(k, sd + 3), rnd(k, sd + 2));
    return r; };
  /* En glatt kurve gjennom nøkler [[t, v], …] uten overskudd mellom dem (monoton kubisk, Fritsch–Carlson): til styrken, foldingen og svevingen, som skal gå gjennom nøklene. */
  X.fly.trk = P => { const n = P.length, d = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 1; i < n - 1; i++) { const h0 = P[i][0] - P[i - 1][0], h1 = P[i + 1][0] - P[i][0]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]); }
    return t => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (t > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0], s = (t - P[i][0]) / h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * P[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * P[i + 1][1] + (s3 - s2) * h * m[i + 1]; }; };
  return X;
})();
