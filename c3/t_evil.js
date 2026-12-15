'use strict';
/* LAGET FRA c3/t_gym.js MED work/tools/hallfam.py (SKURKELAGENE, familien 'evil'): IKKE REDIGER DENNE FILA. Rediger c3/t_gym.js og kjør verktøyet på nytt. */
/* Fokusdex – GYM-HALLENE: arenaen i kampene mot gym-lederne (arenaløftet, bolk C, bygget av Fable 15.12 etter work/raids3d/arena_fable_C.md og work/FABLE.md).
   Hentes av G3C.tLoad (kroken tarn1) med c3/fx.js foran. Nøklene: 't:gym:<type>' for alle typene (0–17), så hver leder får hallen til typen sin.

   HALLEN er én bygning satt sammen av deler, og typen er det som lever i den: en høy steinhall sett innover, med ribber i veggene, og i bakveggen et rundt
   ROSEVINDU med typens tegn i glasset. Vinduet er hallens ene lys: det kaster en sjakt ned mot banen, speiler seg i gulvet og gir figurene kantlys.
   Gulvet er banen (linjene fra spillene) i typens materiale. Ingenting står rett bak motstanderen: der er veggen mørk og rolig.
     vann (10)       banen er to runde steinøyer i et basseng: krusninger, speilbildet av vinduet, kaustikk som danser på veggene, og en foss fra bakveggen
     elektrisk (12)  stålgulv med lysrenner, og master som slår buer mellom seg: lynet lyser hallen i ett bilde og blir stående som form
     de andre        hallen i typens farger og materiale, med typens luft: glør (ild), støv som drysser (stein, bakke), blader (gress, insekt), dis (is, gift, spøkelse), snø (is)
   Plasseringen er Black/White-oppstillingen (g5): motstanderen på (377, 198), din egen nede til venstre.
   1 enhet ≈ 0,3 m. Motstanderen står i origo, gulvet er y = 0, kameraet ser mot −z (bakveggen står i z = −46). Uten 3D tegnes samme hall enkelt i 2D.
   Det som er bygget og valgene: work/raids3d/arena_fable_C_status.md. */
(() => {
  if (typeof CINE === 'undefined' || typeof ARENA === 'undefined' || !CINE.kit) return;
  const C = CINE.kit, X = typeof G3C !== 'undefined' ? G3C : null, K3 = typeof G3D !== 'undefined' ? G3D.K : null;
  const { sin, cos, PI, abs, max, min, floor } = Math, TAU = PI * 2, c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => c01((t - a) / (b - a));
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); };
  const rnd = (i, s) => { const x = sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - floor(x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hx = c => '#' + [0, 1, 2].map(i => ('0' + Math.round(c01(c[i]) * 255).toString(16)).slice(-2)).join('');
  const cmul = (a, b, k) => [a[0] * b[0] * (k || 1), a[1] * b[1] * (k || 1), a[2] * b[2] * (k || 1)], cadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cmix = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

  /* ---------- Hallen i tall ---------- */
  const CAM = { cp: [-5.4, 2.18, 23.4], tg: [-5.4, 0.19, -1.6], fv: 40, kq: 0.03 }, AIM = [377, 198], ME = [137, 399], FPX = 192 / Math.tan(CAM.fv * PI / 360), PITCH = 0.0794;
  const at = (xs, D) => { const a = Math.atan((xs - 256) / FPX); return [CAM.cp[0] + D * sin(a), CAM.cp[2] - D * cos(a)]; };
  const XL = -27, XR = 24, ZB = -46, HW = 46, ROSE = [-1.5, 12.5, 7.6], CT = [-14, -17, 11, 32];   /* veggene, rosevinduet (x, y, radius) og banen (x0, z0, x1, z1) */
  const ISL = [[0, 1.2, 8.6], [-6.4, 20.4, 9.6]], STEP = [[-2.3, 8.1, 1.5], [-3.5, 11.2, 1.7]];   /* vannhallen: øyene til de to, og steinene mellom dem */
  const PY = [at(236, 50), at(302, 57), at(474, 46)];   /* den elektriske hallen: mastene (aldri bak motstanderen) */

  /* ---------- Typene ---------- wa, wb, tr: veggen og ribbene · gw, gw2: glasset i rosevinduet (og hallens lys) · fa, fb, fj, ln: gulvet, fugene og banelinjene
     fm: [flisstørrelse, blankhet, fugebredde, ruhet] · amb, lift, rim: lyset på figurene · el: det som lever (pool, arcs, ember, dust, leaf, mist, snow) · sh: skyggefarge/lysnivå i hallen */
  const T0 = { wa: '#23242c', wb: '#34363f', tr: '#15161c', gw: '#ffe2a8', gw2: '#ff9a5a', fa: '#4a4b52', fb: '#62636a', fj: '#1c1d22', ln: '#d8d4c8', fm: [3.2, 0.55, 0.07, 0.1], amb: '#d8d4d0', lift: '#1c1a24', rim: '#ffe2b0', shC: '#2c2d38', keyC: '#8a8478', el: [], fog: '#191a22', rose: 0.85 };
  const TY = {
    0: { n: 'normal', gw: '#fff0d0', gw2: '#e8b070', wa: '#2a2824', wb: '#3d3a34', fa: '#6a5a44', fb: '#806c50', fj: '#2a2218', fm: [2.4, 0.45, 0.05, 0.14], el: ['dust', 'crowd'] },
    1: { n: 'kamp', gw: '#ffb070', gw2: '#d85030', wa: '#2c2420', wb: '#40342c', tr: '#1a1210', fa: '#7a5a38', fb: '#946c40', fj: '#2c1c10', fm: [1.6, 0.5, 0.05, 0.16], amb: '#e4d4c4', rim: '#ffc890', el: ['dust', 'banner'] },
    2: { n: 'flyvende', gw: '#d8f0ff', gw2: '#8ac0f0', wa: '#262c38', wb: '#3a4252', fa: '#5a6474', fb: '#727e90', fj: '#20242e', amb: '#d4dcec', rim: '#e0f0ff', shC: '#2c3444', sl: 0.85, el: ['leaf'] },
    3: { n: 'gift', gw: '#d0a0ff', gw2: '#8a4ad0', wa: '#221c2c', wb: '#322840', tr: '#120e1a', fa: '#3c3448', fb: '#4e4460', fj: '#161020', amb: '#cbbfe0', rim: '#d8b0ff', shC: '#2a2238', fog: '#1e1630', el: ['mist'], mist: ['#7a52b0', '#2a1a48', 0.03] },
    4: { n: 'bakke', gw: '#ffd890', gw2: '#d89848', wa: '#2e2820', wb: '#443a2c', fa: '#8a7048', fb: '#a48858', fj: '#5a4830', ln: '#f0e4c8', fm: [7, 0.05, 0.02, 0.5], amb: '#e8dcc8', rim: '#ffdca0', el: ['dust'] },
    5: { n: 'stein', gw: '#f0dcb8', gw2: '#b89868', wa: '#2a2824', wb: '#423e36', tr: '#161410', fa: '#585450', fb: '#74706a', fj: '#201e1a', fm: [4.2, 0.2, 0.1, 0.3], el: ['dust', 'rock'] },
    6: { n: 'insekt', gw: '#d8f08a', gw2: '#7ab83a', wa: '#20281c', wb: '#30402a', tr: '#101810', fa: '#4a5438', fb: '#5e6c46', fj: '#1a2012', amb: '#d4e0c4', rim: '#e0f4a0', shC: '#26301e', el: ['leaf', 'plants'] },
    7: { n: 'spøkelse', gw: '#b8a8ff', gw2: '#5a48c0', wa: '#1c1a2a', wb: '#2a2840', tr: '#0e0c1a', fa: '#34304a', fb: '#454064', fj: '#100e1c', amb: '#c0bce0', rim: '#c8c0ff', shC: '#221f38', fog: '#1a1830', el: ['mist', 'fire'], flame: ['#f0f6ff', '#9ac0ff', '#4a5ad8', '#161a60'], mist: ['#7a72b8', '#1e1a40', 0.028] },
    8: { n: 'stål', gw: '#dce8f4', gw2: '#8aa0b8', wa: '#252a30', wb: '#394048', fa: '#586068', fb: '#70787f', fj: '#181c20', fm: [4, 0.7, 0.05, 0.05], amb: '#d0d8e0', rim: '#e4f0ff', el: ['dust', 'gears'] },
    9: { n: 'ild', gw: '#ffb060', gw2: '#ff5a20', wa: '#2a1c18', wb: '#402a22', tr: '#160c0a', fa: '#3a2e2c', fb: '#4c3c38', fj: '#120a08', ln: '#ffb070', amb: '#f0d8c8', rim: '#ffb878', shC: '#33201c', fog: '#24120e', el: ['ember', 'fire'], neon: ['#ff6a20', 0.9] },
    10: { n: 'vann', gw: '#a8ecff', gw2: '#3a9ad8', wa: '#1c2a36', wb: '#2a3e4e', tr: '#0e1820', fa: '#6a8494', fb: '#88a2b0', fj: '#2a3c48', ln: '#e8f8ff', fm: [1.9, 0.5, 0.06, 0.08], amb: '#cfe0ea', lift: '#14202e', rim: '#c8f0ff', shC: '#22343f', keyC: '#7a98a8', fog: '#14222e', el: ['pool'] },
    11: { n: 'gress', gw: '#e0ffa8', gw2: '#6ac850', wa: '#1e2a20', wb: '#2e4030', tr: '#0e1810', fa: '#5a6044', fb: '#707650', fj: '#2a3420', fm: [2.6, 0.25, 0.09, 0.25], amb: '#d8e6cc', rim: '#e4ffb0', shC: '#26342a', el: ['leaf', 'plants'] },
    12: { n: 'elektrisk', gw: '#fff09a', gw2: '#ffc02a', wa: '#20222a', wb: '#30343e', tr: '#101218', fa: '#3c4048', fb: '#4c5058', fj: '#0c0e12', ln: '#ffe680', fm: [4.4, 0.7, 0.06, 0.05], amb: '#d6d8e0', rim: '#fff0a0', shC: '#262a36', el: ['arcs'], neon: ['#ffd640', 0.6] },
    13: { n: 'psykisk', gw: '#ffb0e8', gw2: '#c858c0', wa: '#281c2c', wb: '#3c2a42', tr: '#160e1a', fa: '#4c3c54', fb: '#62506c', fj: '#1a1020', fm: [3, 0.7, 0.05, 0.06], amb: '#e0cce0', rim: '#ffc0f0', shC: '#30223a', el: ['dust', 'tiles'] },
    14: { n: 'is', gw: '#e0f8ff', gw2: '#8ad0f0', wa: '#1e2c38', wb: '#30445a', tr: '#101c26', fa: '#5a84a0', fb: '#7aa4be', fj: '#3e6c88', ln: '#ffffff', fm: [5.5, 0.55, 0.03, 0.04], amb: '#d4e4f0', lift: '#162434', rim: '#e8f8ff', shC: '#26384a', fog: '#182838', el: ['mist', 'snow'], mist: ['#9cbcd0', '#3a5a74', 0.016] },
    15: { n: 'drage', gw: '#b8a0ff', gw2: '#5a3ad0', wa: '#221c30', wb: '#342a48', tr: '#120e1c', fa: '#3e3654', fb: '#52486c', fj: '#141022', amb: '#ccc4e4', rim: '#c8b0ff', shC: '#28203c', el: ['ember', 'fire'], flame: ['#f4ecff', '#c0a0ff', '#6a3ae0', '#1c1060'], neon: ['#7a5aff', 0.5] },
    16: { n: 'mørk', gw: '#c0b0d0', gw2: '#5a4a78', wa: '#1a1820', wb: '#282530', tr: '#0c0a10', fa: '#302c38', fb: '#403a4a', fj: '#0e0c12', amb: '#c0bccc', rim: '#d0c0e8', shC: '#201c2a', el: ['mist'], mist: ['#5a4a78', '#12101c', 0.028] },
    17: { n: 'fe', gw: '#ffd0f0', gw2: '#f088c8', wa: '#2c2230', wb: '#423248', fa: '#6a5670', fb: '#846c8a', fj: '#241a2a', amb: '#ecd8ec', rim: '#ffd8f4', shC: '#33283a', el: ['dust'] } };
  for (const k in TY) { const q = TY[k] = Object.assign({}, T0, TY[k]); for (const f in q) if (typeof q[f] === 'string' && q[f][0] === '#') q[f] = hex(q[f]); q.ty = +k; }
  const FAM = 'evil';   /* familien fila gjelder: 'gym', 'e4' eller 'evil'. c3/t_e4.js og c3/t_evil.js LAGES fra denne fila (work/tools/hallfam.py): rediger bare c3/t_gym.js */
  /* ELITE FOUR (t:e4:<type>): samme hall, større: et stort vindu med to høye vinduer ved siden, en løper inn til plassen deres, bannere og krystaller i typens farge.
     SKURKELAGENE (t:<bilde>): basen, med lagets merke i vinduet. Fotfolket står ytterst (kasser, lite lys), admin dypere inne, og sjefen i sitt eget rom (stort merke, løper og krystaller).
     keys = bildene til [fotfolket, admin, sjefen]. ev = [fotfolket, admin, sjefen] (asj, arenasjekken 15.12): lyset på figurene (amb ganges med dette), så de følger rommet
     (målt mot Elite Four-hallene, der figuren blir mørkere jo mørkere hallen er; før sto figuren like lys i alle tre rommene, også hos fotfolket med «lite lys»). */
  const AIR = ['ember', 'dust', 'leaf', 'mist', 'snow'];
  const TEAM = {
    rocket: { emb: 'R', keys: [['rocketgrunt'], ['archer', 'ariana', 'petrel', 'proton'], ['giovanni']], ev: [0.9, 0.92, 0.94], gw: '#ff6a5a', gw2: '#b01c24', wa: '#201e24', wb: '#302d36', tr: '#0e0c12', fa: '#3c3c44', fb: '#4c4c56', fj: '#101014', ln: '#d04848', fm: [4.6, 0.6, 0.05, 0.06], amb: '#dcd0d4', rim: '#ff9a90', shC: '#2a242c', fog: '#170f14', el: ['dust', 'mon'] },
    aqua: { emb: 'A', keys: [['aquagrunt'], ['shelly', 'matt'], ['archie-gen3']], gw: '#8ae0ff', gw2: '#2a6ec8', wa: '#1a2634', wb: '#28384a', tr: '#0c161e', fa: '#5a7488', fb: '#7690a4', fj: '#223440', ln: '#e0f4ff', fm: [2.2, 0.5, 0.06, 0.08], amb: '#cfe0ea', lift: '#14202e', rim: '#c0ecff', shC: '#20323e', keyC: '#7a98a8', fog: '#12202c', el: ['pool', 'mon'] },
    magma: { emb: 'M', keys: [['magmagrunt'], ['tabitha', 'courtney'], ['maxie-gen3']], ev: [0.85, 0.9, 0.95], gw: '#ffa050', gw2: '#d83a18', wa: '#2a1c1a', wb: '#3e2a26', tr: '#160c0a', fa: '#3a2c2a', fb: '#4a3a36', fj: '#120a08', ln: '#ff9a60', amb: '#f0d8c8', rim: '#ffb080', shC: '#33201c', fog: '#22100c', el: ['ember', 'fire'], neon: ['#ff5a18', 1] },
    galactic: { emb: 'G', keys: [['galacticgrunt'], ['mars', 'jupiter', 'saturn'], ['cyrus']], ev: [0.92, 0.96, 0.98], gw: '#c0f0ff', gw2: '#5a86e0', wa: '#1e222c', wb: '#2e3442', tr: '#0e1118', fa: '#464c58', fb: '#565e6c', fj: '#0c0e14', ln: '#a8e0ff', fm: [4.4, 0.7, 0.05, 0.05], amb: '#d2d8e4', rim: '#c8ecff', shC: '#242a38', fog: '#10141e', el: ['arcs', 'mon'], neon: ['#6ac8ff', 0.5] },
    plasma: { emb: 'P', keys: [['plasmagrunt', 'plasmagrunt-gen5bw2'], ['zinzolin', 'shadowtriad'], []], ev: [0.94, 0.96], gw: '#dcecff', gw2: '#5a80d8', wa: '#262a36', wb: '#3a4052', tr: '#12141c', fa: '#585e70', fb: '#70788c', fj: '#1c2028', ln: '#e8f0ff', fm: [3.6, 0.6, 0.06, 0.08], amb: '#d6dcec', rim: '#dce8ff', shC: '#2a3042', fog: '#141826', el: ['dust', 'banner', 'mist'], mist: ['#8a9cc8', '#1e2436', 0.02] } };
  const LIST = [], GR = { grand: 1, rx: -4.5, ry: 14.5, rr: 9.6 };
  if (FAM === 'gym') for (const k in TY) LIST.push(['t:gym:' + k, TY[k]]);
  if (FAM === 'e4') for (const k in TY) LIST.push(['t:e4:' + k, Object.assign({}, TY[k], GR, { sl: 0.75, rose: 0.9, el: TY[k].el.filter(e => AIR.indexOf(e) >= 0 || e === 'fire').concat(['carpet', 'banner', 'cryst']) })]);
  if (FAM === 'evil') for (const tn in TEAM) { const B0 = Object.assign({}, T0, TEAM[tn]); for (const f in B0) if (typeof B0[f] === 'string' && B0[f][0] === '#') B0[f] = hex(B0[f]); B0.ty = 'lag:' + tn;
    B0.keys.forEach((ks, rank) => ks.forEach(key => LIST.push(['t:' + key, Object.assign({}, B0, ASJ ? { amb: cmul(B0.amb, [1, 1, 1], (B0.ev || [])[rank] || 1) } : null, rank === 0 ? { rr: 6.2, rose: 0.6, el: B0.el.concat(['crates']) } : rank === 1 ? { rose: 0.8 } : Object.assign({ sl: 0.6, rose: 0.9, el: B0.el.concat(['carpet', 'cryst']) }, GR))]))); }
  /* Typens tegn i glasset (256 × 256): lyst tegn på dempet glass, med blyinnfatning (mørk strek) rundt. */
  const emblem = Q => { const ty = Q.ty, c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), P = (pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close !== 0) g.closePath(); };
    g.fillStyle = '#5c5c5c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#000'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 190 * cos(i * PI / 3 + 0.26), 128 + 190 * sin(i * PI / 3 + 0.26)); g.stroke(); }
    g.fillStyle = '#fff'; g.lineWidth = 9; g.lineJoin = 'round'; const fin = () => { g.stroke(); g.fill(); };
    if (Q.emb) { const ft = px => { g.font = 'bold ' + px + 'px Georgia, "Times New Roman", serif'; }; ft(196); const w = g.measureText(Q.emb).width; if (w > 164) ft(Math.floor(196 * 164 / w)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(Q.emb, 128, 138); g.fillText(Q.emb, 128, 138); }
    else if (ty === 10) { g.beginPath(); g.moveTo(128, 34); g.bezierCurveTo(150, 86, 196, 118, 196, 158); g.arc(128, 158, 68, 0, PI); g.bezierCurveTo(60, 118, 106, 86, 128, 34); fin(); }
    else if (ty === 12) { P([[150, 26], [72, 142], [122, 142], [100, 232], [188, 106], [136, 106]]); fin(); }
    else if (ty === 9) { g.beginPath(); g.moveTo(128, 26); g.bezierCurveTo(140, 80, 200, 104, 190, 170); g.bezierCurveTo(184, 214, 150, 232, 128, 232); g.bezierCurveTo(98, 232, 66, 212, 66, 168); g.bezierCurveTo(66, 138, 86, 126, 92, 100); g.bezierCurveTo(108, 116, 112, 130, 112, 140); g.bezierCurveTo(128, 110, 132, 70, 128, 26); fin(); }
    else if (ty === 11 || ty === 6) { g.beginPath(); g.moveTo(128, 28); g.bezierCurveTo(210, 80, 206, 180, 128, 230); g.bezierCurveTo(50, 180, 46, 80, 128, 28); fin(); g.strokeStyle = '#000'; g.lineWidth = 6; P([[128, 50], [128, 226]], 0); g.stroke(); for (const y of [100, 140, 180]) { P([[128, y], [164, y - 26]], 0); g.stroke(); P([[128, y], [92, y - 26]], 0); g.stroke(); } }
    else if (ty === 14) { g.strokeStyle = '#000'; g.lineWidth = 26; g.lineCap = 'round'; for (let pass = 0; pass < 2; pass++) { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + PI / 2; P([[128 + 96 * cos(a), 128 + 96 * sin(a)], [128 - 96 * cos(a), 128 - 96 * sin(a)]], 0); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 13; } }
    else if (ty === 5 || ty === 4) { P([[128, 30], [206, 110], [184, 214], [72, 214], [50, 110]]); fin(); g.strokeStyle = '#000'; g.lineWidth = 6; P([[128, 30], [128, 120], [50, 110]], 0); g.stroke(); P([[128, 120], [206, 110]], 0); g.stroke(); P([[128, 120], [116, 214]], 0); g.stroke(); }
    else if (ty === 2) { g.beginPath(); g.moveTo(40, 150); g.bezierCurveTo(70, 60, 170, 40, 222, 60); g.bezierCurveTo(196, 86, 190, 96, 170, 104); g.bezierCurveTo(186, 108, 192, 112, 200, 118); g.bezierCurveTo(170, 140, 150, 146, 128, 146); g.bezierCurveTo(140, 152, 146, 158, 150, 166); g.bezierCurveTo(110, 186, 70, 176, 40, 150); fin(); }
    else if (ty === 1) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8 - PI / 2, r = i % 2 ? 54 : 104; g.lineTo(128 + r * cos(a), 128 + r * sin(a)); } g.closePath(); fin(); }
    else if (ty === 3) { g.beginPath(); g.moveTo(128, 40); g.bezierCurveTo(148, 86, 186, 112, 186, 150); g.arc(128, 150, 58, 0, PI); g.bezierCurveTo(70, 112, 108, 86, 128, 40); fin(); g.fillStyle = '#000'; for (const [x, y, r] of [[110, 150, 13], [146, 150, 13], [128, 178, 7]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
    else if (ty === 7) { g.beginPath(); g.arc(128, 112, 70, PI, 0); g.lineTo(198, 214); g.lineTo(174, 190); g.lineTo(151, 214); g.lineTo(128, 190); g.lineTo(105, 214); g.lineTo(82, 190); g.lineTo(58, 214); g.closePath(); fin(); g.fillStyle = '#000'; for (const x of [102, 154]) { g.beginPath(); g.ellipse(x, 112, 13, 19, 0, 0, TAU); g.fill(); } }
    else if (ty === 8) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(128 + 100 * cos(i * PI / 3), 128 + 100 * sin(i * PI / 3)); g.closePath(); fin(); g.fillStyle = '#5c5c5c'; g.beginPath(); g.arc(128, 128, 42, 0, TAU); g.fill(); g.stroke(); }
    else if (ty === 13) { g.beginPath(); g.moveTo(26, 128); g.bezierCurveTo(80, 50, 176, 50, 230, 128); g.bezierCurveTo(176, 206, 80, 206, 26, 128); fin(); g.fillStyle = '#5c5c5c'; g.beginPath(); g.arc(128, 128, 40, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 15, 0, TAU); g.fill(); }
    else if (ty === 15) { for (const dx of [-56, 0, 56]) { g.beginPath(); g.moveTo(104 + dx, 36); g.bezierCurveTo(150 + dx, 90, 150 + dx, 160, 122 + dx, 224); g.bezierCurveTo(128 + dx, 160, 122 + dx, 96, 104 + dx, 36); fin(); } }
    else if (ty === 16) { g.beginPath(); g.arc(128, 128, 96, 0.6, TAU - 0.6); g.arc(176, 128, 70, TAU - 1.0, 1.0, true); g.closePath(); fin(); }
    else if (ty === 17) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, r = i % 2 ? 30 : 104; g.lineTo(128 + r * cos(a), 128 + r * sin(a)); } g.closePath(); fin(); }
    else { g.beginPath(); g.arc(128, 128, 92, 0, TAU); fin(); g.fillStyle = '#5c5c5c'; g.beginPath(); g.arc(128, 128, 50, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 20, 0, TAU); g.fill(); }
    return c; };
  /* Det gamle bakgrunnsshowet (lysbånd og gnister, bfx.js) stoppes når hallen står (som i c3/t_nf.js). */
  const noShow = () => { try { const c = document.getElementById('bgc'); if (!c || c === noShow.c || typeof FX === 'undefined') return; noShow.c = c; const lv = FX.intensity; if (!lv) return; FX.show(null); FX.intensity = lv; c.getContext('2d').clearRect(0, 0, c.width, c.height); } catch (_) {} };
  /* Lyset på de to figurene: hallens lys er vinduet bak til venstre, så de får kantlys derfra, og skyggen faller mot kameraet.
     asj (arenasjekken 15.12): vinduet står bak motstanderen, oppe til venstre for den i bildet, men oppe til HØYRE for din egen (x 263–286 mot rundt 104), så din egen får
     kantlyset derfra (dx −1; før dx 1, bort fra vinduet). Blankt gulv speiler også motstanderen, svakt og rett under føttene: styrken følger blankheten (fm[1]) minus
     ruheten (fm[3]), og ikke med løperen (Elite Four og sjefene). Silhuetten og speilbildet legges der bildet står (S.foeG, arena.js) og speiles om bakkelinja, også når
     GIF-en har tomme rader under føttene (gd = de radene); før lå silhuetten i A.FOE, 3–8 px under føttene og opptil 32 px ved siden av dem. */
  const dress2 = (S, Q, fl) => { const rim = hx(cmix(Q.rim, [1, 1, 1], 0.5 * (fl || 0))), G = ASJ && S.foeG ? S.foeG : S.foe, gd = max(0, G[1] - S.foe[1]);
    C.lightSet({ amb: hx(Q.amb), sat: 1, lift: hx(Q.lift), lights: fl > 0.02 ? [{ col: '#e8f4ff', a: 0.3 * fl, h: 0.7, top: 1 }] : [], rim: [{ col: rim, dx: 1, dy: 1, a: 0.55 + 0.4 * (fl || 0) }], me: { amb: hx(cmul(Q.amb, [1, 1, 1], 0.94)), lights: [], rim: [{ col: rim, dx: ASJ ? -1 : 1, dy: 1, a: 0.4 }] } });
    if (ASJ) { const gl = Q.el.indexOf('carpet') >= 0 ? 0 : Q.fm[1] * c01(1 - 2.5 * Q.fm[3]); if (C.cur && C.cur.sp && gl > 0.08) C.monRefl(G[0], S.foe[1] + 1 - 0.8 * gd, 1.6 * S.fk, { box: 1, ft: S.ft, a: 0.32 * gl, len: 0.8, hq: 1 }); }
    if (C.cur && C.cur.sp) C.monShadow(G[0] - 0.3 * gd, S.foe[1] + 1 - 0.42 * gd, 1.6 * S.fk, { box: 1, ft: S.ft, len: 0.42, skew: -0.3, a: 0.3, col: hx(cmul(Q.shC, [1, 1, 1], 0.3)) });
    C.contact(S.foe[0], S.foe[1] + 2, 54 * S.fk, { a: 0.55, col: hx(cmul(Q.shC, [1, 1, 1], 0.25)), sy: 0.16 }); };
  const post2 = (P, Q) => { P.bloom = 0.2; P.bloomT = 0.66; P.vig = 0.3; P.vigc = hx(cmul(Q.shC, [1, 1, 1], 0.2)); P.grain = 0.016; P.grade = { sat: 1.04, con: 1.04, exp: 1 }; };

  /* ---------- Reserven i 2D ---------- Samme hall, tegnet enkelt: bakveggen med ribber, rosevinduet, gulvet med banelinjene og speilbildet av vinduet.
     asj (arenasjekken 15.12): den bakre banelinja står i y = 180 som i 3D, bak føttene til motstanderen (196), ikke gjennom dem (før 190); sidelinjene følger med. */
  const embC = {}, scene2 = (Q, S) => { const g = C.g, YF = 167, rr = (Q.rr || ROSE[2]) * 7.4, rx = 286 + ((Q.rx == null ? ROSE[0] : Q.rx) - ROSE[0]) * 7.6, ry = 167 - (Q.ry || ROSE[1]) * 7.6, wl = (a, k) => hx(cadd(cmul(a, Q.shC, 2.2), cmul(a, Q.gw, 1), k == null ? 0.35 : k)); noShow();
    const gr = g.createLinearGradient(0, 0, 0, YF); gr.addColorStop(0, wl(Q.wa, 0.15)); gr.addColorStop(1, wl(Q.wb, 0.3)); g.fillStyle = gr; g.fillRect(0, 0, 512, YF);
    g.fillStyle = wl(Q.tr, 0.1); for (let x = 12; x < 512; x += 68) g.fillRect(x, 0, 8, YF); g.fillRect(0, YF - 40, 512, 3);
    C.blob(rx, ry, rr * 2.4, hx(Q.gw), 0.3, 1); g.save(); g.beginPath(); g.arc(rx, ry, rr, 0, TAU); g.clip(); g.fillStyle = hx(cmul(Q.gw2, [1, 1, 1], 0.55)); g.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
    if (!embC[Q.ty]) embC[Q.ty] = emblem(Q); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.8; g.drawImage(embC[Q.ty], rx - rr * 0.7, ry - rr * 0.7, rr * 1.4, rr * 1.4); g.restore();
    g.strokeStyle = wl(Q.tr, 0.05); g.lineWidth = 4; g.beginPath(); g.arc(rx, ry, rr, 0, TAU); g.stroke(); g.beginPath(); g.arc(rx, ry, rr * 0.7, 0, TAU); g.stroke();
    const pool = Q.el.indexOf('pool') >= 0, gf = g.createLinearGradient(0, YF, 0, 384); gf.addColorStop(0, wl(pool ? cmix(Q.gw2, Q.wa, 0.6) : Q.fa, 0.3)); gf.addColorStop(1, wl(pool ? cmix(Q.gw2, Q.wa, 0.75) : Q.fb, 0.5)); g.fillStyle = gf; g.fillRect(0, YF, 512, 384 - YF);
    C.blob(rx, YF + 40, 120, hx(Q.gw), 0.28, 1, 0.5);
    if (pool) { g.fillStyle = wl(Q.fb, 0.5); g.beginPath(); g.ellipse(377, 204, 118, 26, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(150, 372, 250, 70, 0, 0, TAU); g.fill(); g.strokeStyle = hx(Q.gw); g.globalAlpha = 0.25; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const k = ((S.t * 0.25 + i / 5) % 1); g.beginPath(); g.ellipse(377, 206, 118 + 60 * k, 26 + 14 * k, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    else { const BL = ASJ ? [103, 465, 180] : [96, 470, 190]; g.strokeStyle = hx(cmul(Q.ln, [1, 1, 1], 0.7)); g.lineWidth = 2; g.beginPath(); g.moveTo(BL[0], BL[2]); g.lineTo(BL[1], BL[2]); g.lineTo(560, 384); g.moveTo(BL[0], BL[2]); g.lineTo(-40, 384); g.moveTo(30, 262); g.lineTo(520, 262); g.stroke(); g.beginPath(); g.ellipse(290, 262, 80, 22, 0, 0, TAU); g.stroke(); }
    dress2(S, Q, 0); post2(C.P, Q); };
  for (const [k, Q] of LIST) { ARENA.def(k, { yh: 150, use: [], pose: { cz: 1.1, k: 1, km: 1.9 }, scene: S => scene2(Q, S), ev: {} }); }
  if (!X || !X.arena || !X.fx || !K3 || !K3.shader) return;

  /* ================= Hallen i 3D ================= */
  const K = K3, CO = K.GLSL.COMMON, ZBs = ZB.toFixed(1);
  /* Lyset i bakveggen (felles for veggen og for speilbildene i gulvet og vannet): rosevinduet (tegnet i midten, en krans av glass rundt, blyinnfatning mellom) og
     tre smale lysspalter ytterst. uRose = (x, y, radius, styrke), uSl.x = spaltene. q = (x, y) på bakveggen. */
  const WALLFN = `uniform sampler2D uEmb; uniform vec3 uGw, uGw2; uniform vec4 uRose, uSl;
vec3 rosePat(vec2 d){ float r = length(d), a = atan(d.y, d.x) / 6.2832; if (r >= 1.) return vec3(0.);
  float emb = texture2D(uEmb, d / 1.36 * .5 + .5).r, inner = 1. - smoothstep(.64, .68, r), ring = smoothstep(.71, .75, r) * (1. - smoothstep(.93, .97, r)), spoke = smoothstep(0., .05, abs(fract(a * 12.) - .5) - .08);
  return mix(uGw, uGw2, inner > .5 ? 1. - emb : .35 + .5 * mod(floor(a * 12.), 2.)) * (inner * emb + ring * spoke); }
vec3 wallEm(vec2 q){ vec2 d = (q - uRose.xy) / uRose.z; vec3 e = rosePat(d) * uRose.w * (.72 + .28 * texture2D(uTex, d * .37 + .3).r);
  for (int i = 0; i < 3; i++) { float sx = i == 0 ? -21.5 : i == 1 ? -13. : 21., w = 1. - smoothstep(.5, .78, abs(q.x - sx)); e += uGw * w * smoothstep(9., 11., q.y) * (1. - smoothstep(31., 35., q.y)) * uSl.x * (.55 + .45 * texture2D(uTex, vec2(q.x * .3, q.y * .05)).g); }
  return e; }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Det hallen har av eget lys utenom vinduet: glimtet fra buene (uFk: plass og styrke, uFkC) og kaustikken fra vannet (uCa: styrke, fart, målestokk). */
  const ROOMU = `uniform sampler2D uTex; uniform vec4 uFk, uCa, uLp, uGr, uMn; uniform vec3 uFkC, uCaC, uMnC;
float gear(vec2 q, vec2 c, float R, float n, float rot){ vec2 d = q - c; float r = length(d), a = atan(d.y, d.x) + rot, rg = R * (1. + .11 * smoothstep(-.25, .25, sin(a * n))); return (1. - smoothstep(rg - .1, rg + .1, r)) * smoothstep(R * .2, R * .24, r) * (.62 + .38 * smoothstep(.0, .1, abs(r - R * .72) - .1)); }
vec3 flick(vec3 w, vec3 N){ vec3 d = uFk.xyz - w; float r2 = dot(d, d); return uFkC * uFk.w * max(dot(N, normalize(d)) * .7 + .3, 0.) * 160. / (160. + r2); }
float caus(vec2 q){ float t = uTime * uCa.y; vec2 cq = q * uCa.z; float c1 = texture2D(uTex, cq + vec2(t, t * .6)).b, c2 = texture2D(uTex, cq * 1.7 - vec2(t * .8, -t * .5) + .37).b; return pow(1. - abs(c1 - c2), 9.); }`;
  /* Veggene og søylene: stein i lag, ribber for hver niende enhet og en mørk fot. Bakveggen har lyset (wallEm), sideveggene og søylene tar imot det. */
  const FS_WALL = `varying vec3 vW, vN; uniform vec3 uWa, uWb, uTr;
${CO}
${ROOMU}
${WALLFN}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; bool back = abs(N.z) > .7 && vW.z < ${ZBs} + .6; vec2 q = abs(N.z) > .7 ? vW.xy : vec2(vW.z, vW.y); float n1 = texture2D(uTex, q * .035).r, n2 = texture2D(uTex, q * .13 + .4).g;
  float rib = 1. - smoothstep(0., .5, abs(fract(q.x / 9. + .5) - .5) * 9. - .6), course = 1. - smoothstep(0., .12, abs(fract(q.y / 3.2) - .5) * 3.2 - 1.5);
  vec3 alb = mix(uWa, uWb, n1 * .6 + .4 * n2) * (1. - .28 * course); alb = mix(alb, uTr, rib * .8) * (.85 + .3 * n2); alb = mix(alb, uTr * .9, (1. - smoothstep(4.6, 5., q.y)) * .6);
  vec3 rp = vec3(uRose.x, uRose.y, ${ZBs}), Lr = normalize(rp + vec3(0., 0., 1.5) - vW); float dr = length(rp - vW), halo = back ? exp(-pow(length(vW.xy - uRose.xy) / (uRose.z * 2.1), 2.)) * .5 : 0.;
  vec3 col = alb * (uShC * (1.5 + .4 * N.y) + uKeyC * max(dot(N, uKey), 0.) + uGw * uRose.w * (max(dot(N, Lr), 0.) * 30. / (22. + dr) + halo)) + alb * flick(vW, N);
  if (back && uGr.x > .5) { float t = uTime * uGr.y, g = max(max(gear(q, vec2(-19.2, 14.5), 5.6, 14., t), gear(q, vec2(-12.3, 8.6), 3.1, 8., -t * 1.75 + .39)), gear(q, vec2(21.2, 13.5), 4.6, 12., -t * .8)); col = mix(col, (uTr * 2.4 + .05) * (uShC * 2. + uGw * uRose.w * .5) * (.8 + .4 * n2), g); }
  if (back && uMn.x > .5) { vec2 mq = vec2(q.x, q.y - 6.) / vec2(2.6, 1.9), mi = floor(mq), mf = fract(mq); float reg = (step(-25., q.x) * step(q.x, -14.6) + step(17.4, q.x) * step(q.x, 23.6)) * step(6., q.y) * step(q.y, 17.3), hs = h21(mi + 7.);
    float scr = smoothstep(.08, .14, mf.x) * (1. - smoothstep(.86, .92, mf.x)) * smoothstep(.1, .18, mf.y) * (1. - smoothstep(.82, .9, mf.y)) * reg, flk = .7 + .3 * sin(uTime * (1. + 3. * hs) + hs * 40.), bar = .75 + .25 * sin(mf.y * 40. + uTime * 3. * (hs - .5));
    col = mix(col, uMnC * (.2 + .65 * step(.25, hs) * flk) * bar * (.5 + .5 * texture2D(uTex, mf * .3 + hs).g), scr); }   /* skjermene i basen: de fleste står på og flimrer svakt */
  if (uMn.y > .5 && q.y > 10. && (!back || abs(q.x - uRose.x) > uRose.z + 3.5)) { vec2 cg = q / vec2(1.7, 1.5), ci = floor(cg), cf = fract(cg) - .5; float hs = h21(ci + 11.), d = length(cf - (h22(ci + 2.) - .5) * .5);
    col += mix(uGw, vec3(1., .95, .85), .4) * step(.5, hs) * (1. - smoothstep(.04, .15, d)) * (.5 + .3 * sin(uTime * (.4 + hs) + hs * 30.)) * smoothstep(10., 14., q.y) * .75; }   /* publikumslys: rolige små lys oppover veggene */
  if (back) col += wallEm(vW.xy);
  if (uCa.x > .001) col += uCaC * caus(q) * uCa.x * (1. - smoothstep(2., 20., q.y)) * (.45 + .55 * n1);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gulvet: fliser eller plater i typens materiale, banelinjene, lysrennene (uNe), lyset fra sjakta (uLp) og speilbildet av bakveggens lys (blankheten uFm.y).
     ISL = 1: toppen av en øy i vannhallen (ringer i stedet for banen). */
  const fsFloor = isl => `varying vec3 vW, vN; uniform vec3 uFa, uFb, uFj, uLn, uNeC; uniform vec4 uFm, uCt, uNe, uIs[4], uCp;
${CO}
${ROOMU}
${WALLFN}
void main(){ vec2 p = vW.xz; float n2 = texture2D(uTex, p * .11 + .3).g, n3 = texture2D(uTex, p * .41).b, ts = uFm.x;
  ${isl ? `float rc = 1e3, rr = 1.; vec2 pc = p; for (int i = 0; i < 4; i++) { float d = length(p - uIs[i].xy); if (d - uIs[i].z < rc) { rc = d - uIs[i].z; rr = uIs[i].z; pc = p - uIs[i].xy; } }
  float rad = length(pc), an = atan(pc.y, pc.x) / 6.2832 + .5, ri = floor(rad / ts), cnt = max(1., floor(6.2832 * (ri + .5))), fa = fract(an * cnt + ri * .37), jd = min(min(fract(rad / ts), 1. - fract(rad / ts)) * ts, ri < .5 ? 9. : min(fa, 1. - fa) * 6.2832 * rad / cnt), id = h21(vec2(ri * 5.3 + rr, floor(an * cnt + ri * .37)));
  float ln = (1. - smoothstep(.12, .22, abs(rc + .9))) * step(3., rr), em = 0.;` : `vec2 gq = p / ts, gf = fract(gq); float id = h21(floor(gq) + 3.1), jd = min(min(gf.x, 1. - gf.x), min(gf.y, 1. - gf.y)) * ts;
  vec2 c = (uCt.xy + uCt.zw) * .5, hs = (uCt.zw - uCt.xy) * .5 - 1.6, dq = abs(p - c) - hs; float db = max(dq.x, dq.y), rc0 = length(p - vec2(c.x, 7.5));
  float ln = 1. - smoothstep(.15, .25, abs(db)); ln = max(ln, (1. - smoothstep(.15, .25, abs(p.y - 7.5))) * step(db, 0.)); ln = max(ln, 1. - smoothstep(.15, .25, abs(rc0 - 4.8))); ln = max(ln, 1. - smoothstep(.15, .25, abs(rc0 - 1.3)));
  float em = (1. - smoothstep(.1, .34, abs(db - 1.6))) + (1. - smoothstep(.1, .3, abs(db + 3.2))) * .6;`}
  float joint = 1. - smoothstep(uFm.z, uFm.z + .09, jd); vec3 alb = mix(uFa, uFb, id * .7 + .3 * n2) * (.86 + .28 * n3); alb = mix(alb, uFj, joint); alb = mix(alb, uLn, ln * .8 * (.75 + .25 * n2));
  float cw = abs(p.x${ASJ ? '' : ' + 3.'}), cp = (1. - smoothstep(3.3, 3.5, cw)) * uCp.w * ${isl ? '0.' : '1.'}; alb = mix(alb, uCp.rgb * (.72 + .4 * n3), cp); alb = mix(alb, vec3(.78, .62, .28), (1. - smoothstep(.1, .2, abs(cw - 2.75))) * cp * .8); joint *= 1. - cp;   /* løperen (Elite Four og sjefene); asj: midt under motstanderen (x = 0), før x = -3, så motstanderen sto på kanten og gullstripa */
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), Np = normalize(N + vec3(n3 - .5, 0., n2 - .5) * uFm.w), R = reflect(-V, Np), rf = vec3(0.);
  if (R.z < -.01) { vec3 h = vW + R * ((${ZBs} - vW.z) / R.z); rf = wallEm(h.xy) * step(0., h.y) + uGw * uRose.w * exp(-pow(length(h.xy - uRose.xy) / (uRose.z * 2.4), 2.)) * .22; }
  float fr = pow(1. - max(dot(V, Np), 0.), 3.) * .85 + .15, pulse = uNe.x * (uNe.y + uNe.z); vec2 dl = vec2(p.x - uLp.x, uLp.y - p.y) / vec2(uLp.z, uLp.z * 1.7);
  vec3 lp = (rosePat(dl) * 1.5 + uGw * exp(-dot(dl, dl) * .7) * .45) * uLp.w;   /* vinduets glass som farget lys på gulvet mellom de to (aldri under motstanderen) */
  vec3 col = alb * (uShC + uKeyC * max(dot(N, uKey), 0.) + lp) + alb * flick(vW, N) + rf * fr * uFm.y * .75 * (1. - .6 * joint) * (1. - .85 * cp) + uNeC * em * pulse * (1. - cp);
  if (uCa.x > .001) col += uCaC * caus(p * 1.3) * uCa.x * .6;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Vannet i bassenget: krusninger som driver, ringer etter treff og drypp (uRi: x, z, radius, styrke), speilbildet av bakveggens lys, bunnen med kaustikk, og skum rundt øyene. */
  const FS_WAT = `varying vec3 vW, vN; uniform vec3 uWc, uWd; uniform vec4 uRi[3], uIs[4];
${CO}
${ROOMU}
${WALLFN}
void main(){ vec2 p = vW.xz; float t = uTime; vec2 w1 = texture2D(uTex, p * .05 + vec2(t * .011, t * .007)).rg - .5, w2 = texture2D(uTex, p * .13 - vec2(t * .017, -t * .012) + .4).gb - .5, sl = w1 * .9 + w2 * .55;
  for (int i = 0; i < 3; i++) { vec2 q = p - uRi[i].xy; float d = length(q), ph = d - uRi[i].z; sl += q / max(d, .01) * sin(ph * 2.4) * exp(-ph * ph * .4) * uRi[i].w; }
  float edge = 1e3; for (int i = 0; i < 4; i++) edge = min(edge, length(p - uIs[i].xy) - uIs[i].z);
  sl += vec2(sin(edge * 3.2 - t * 1.6), 0.) * .12 * exp(-max(edge, 0.) * .5);   /* bølgene som slår mot øyene */
  vec3 N = normalize(vec3(sl.x * .55, 1., sl.y * .55)), V = normalize(cameraPosition - vW), R = reflect(-V, N), rf = uShC * .7;
  if (R.z < -.01) { vec3 h = vW + R * ((${ZBs} - vW.z) / R.z); rf += wallEm(h.xy) * step(0., h.y) + uGw * uRose.w * exp(-pow(length(h.xy - uRose.xy) / (uRose.z * 2.6), 2.)) * .3; }
  float fr = .08 + .92 * pow(1. - max(dot(V, N), 0.), 4.), ca = caus(p * 1.6 + sl * 2.), tile = 1. - smoothstep(.04, .1, min(fract(p.x / 2.4 + sl.x * .3), fract(p.y / 2.4 + sl.y * .3)));
  vec3 bot = mix(uWd, uWc, .25 + .5 * ca) * (1. - .3 * tile) * (uShC * 1.6 + uGw * .35), col = mix(bot, rf, fr);
  float foam = (1. - smoothstep(0., .55, edge + (texture2D(uTex, p * .5 + t * .03).g - .5) * .5)) * .55; col = mix(col, vec3(.86, .95, 1.) * (uShC * 1.4 + uGw * .5), foam);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Fossen: en hinne av vann ned bakveggen, i striper som renner, lyst av vinduet. Sjakta: lyset fra rosevinduet ned mot banen, med støv som driver i det. */
  const VS_PL = `attribute vec4 aP; attribute vec2 aQ; varying vec3 vW; varying vec2 vI; uniform float uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ.x; float h = position.y, sw = sin(uTime * (.7 + fract(sd * 3.)) + sd * 40.) * .07;
  vec3 w = aP.xyz + p * vec3(1., aQ.y, 1.) + vec3(sw, 0., sw * .6) * h * h * aQ.y; vW = w; vI = vec2(h, sd); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_PL = `varying vec3 vW; varying vec2 vI; uniform vec3 uGw; uniform vec4 uRose;
${CO}
void main(){ float h = vI.x, sd = vI.y; vec3 a0 = mix(vec3(.08, .18, .07), vec3(.26, .46, .17), h) * (.75 + .5 * fract(sd * 9.1)); float dr = length(vec3(uRose.x, uRose.y, ${ZBs}) - vW);
  vec3 col = a0 * (uShC * 2.2 + uGw * uRose.w * 17. / (20. + dr) * (.5 + .5 * h)); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const VS_BN = `varying vec2 vQ; varying vec3 vW; uniform float uTime; void main(){ vQ = uv; vec3 p = position; p.z += sin(uTime * .8 + position.y * .45 + position.x * 1.3) * .14 * (1. - uv.y); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_BN = `varying vec2 vQ; varying vec3 vW; uniform sampler2D uEmb; uniform vec3 uGw, uGw2; uniform vec4 uRose;
${CO}
void main(){ if (vQ.y + .1 < abs(vQ.x - .5) * .85) discard; float fold = .8 + .2 * sin(vQ.x * 19. + sin(vQ.y * 7. + uTime * .9) * .8); vec2 e = (vQ - vec2(.5, .64)) * vec2(1., 3.57) + .5;
  float emb = step(0., e.x) * step(e.x, 1.) * step(0., e.y) * step(e.y, 1.) * texture2D(uEmb, e).r, edge = smoothstep(.0, .06, vQ.x) * (1. - smoothstep(.94, 1., vQ.x));
  vec3 col = mix(uGw2 * .42, uGw * .8, smoothstep(.5, .9, emb)) * fold * (.6 + .4 * edge) * (uShC * 2.6 + uGw * uRose.w * .3); gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  const VS_UV = `varying vec2 vQ; varying vec3 vW; void main(){ vQ = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const FS_FALL = `varying vec2 vQ; varying vec3 vW; uniform sampler2D uTex; uniform vec3 uGw; uniform float uA;
${CO}
void main(){ float t = uTime, x = vQ.x, y = vQ.y, s1 = texture2D(uTex, vec2(x * .9, y * .22 + t * .55)).r, s2 = texture2D(uTex, vec2(x * 2.6 + .3, y * .5 + t * .95)).g, s3 = texture2D(uTex, vec2(x * 6., y * 1.1 + t * 1.5)).b;
  float a = smoothstep(.34, .72, s1 * .55 + s2 * .4 + s3 * .2) * (1. - pow(abs(x * 2. - 1.), 3.)) * smoothstep(0., .04, 1. - y) * uA; vec3 col = mix(vec3(.55, .78, .9), vec3(.92, .98, 1.), s2) * (uShC * 1.5 + uGw * .7);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW) * .6) * a, a); }`;
  const VS_BEAM = `varying vec2 vQ; uniform vec3 uA0, uB0; uniform vec2 uWd2; void main(){ vQ = uv; vec3 ax = mix(uA0, uB0, uv.y), side = normalize(cross(uB0 - uA0, cameraPosition - ax)); vec3 w = ax + side * (uv.x - .5) * 2. * mix(uWd2.x, uWd2.y, uv.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_BEAM = `varying vec2 vQ; uniform sampler2D uTex; uniform vec3 uGw; uniform float uA, uTime;
void main(){ float x = vQ.x * 2. - 1., n = texture2D(uTex, vec2(vQ.x * .7 + uTime * .004, vQ.y * .25 - uTime * .006)).r, s = texture2D(uTex, vec2(vQ.x * 3.1, vQ.y * .08 + .2)).g;
  float a = pow(max(1. - x * x, 0.), 1.6) * (.45 + .55 * n) * (.6 + .4 * s) * smoothstep(0., .1, vQ.y) * (1. - smoothstep(.72, 1., vQ.y)) * uA; gl_FragColor = vec4(uGw * a, 0.); }`;
  /* Mastene og annet av metall: mørkt stål med en blank kant mot vinduet og glimtet fra buene; toppen gløder svakt (uTop). */
  const FS_MET = `varying vec3 vW, vN; uniform vec3 uMc, uTopC; uniform float uTop;
${CO}
${ROOMU}
uniform vec3 uGw; uniform vec4 uRose;
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW), rp = vec3(uRose.x, uRose.y, ${ZBs}), Lr = normalize(rp - vW); float n = texture2D(uTex, vec2(vW.x + vW.z, vW.y) * .2).g;
  float spec = pow(max(dot(reflect(-V, N), Lr), 0.), 18.), rim = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 col = uMc * (.8 + .3 * n) * (uShC * 1.2 + uGw * uRose.w * (max(dot(N, Lr), 0.) * .5 + spec * 1.6 + rim * .25)) + uMc * flick(vW, N) * 1.6 + uTopC * uTop * smoothstep(9.2, 10.4, vW.y);
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;

  const hall3 = Q => ({ home: [0, 0, 0], foe: AIM, me: ME, models: [], edge: null, env: { rim: hx(Q.rim), glow: '#000000', fog: hx(Q.fog), glowH: 1, ink: '#0c0c14' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), uv = K.uv, c3 = a => V3(a[0], a[1], a[2]);
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; }, has = e => Q.el.indexOf(e) >= 0, pool = has('pool'), arcs = has('arcs');
      const RS = [Q.rx == null ? ROSE[0] : Q.rx, Q.ry || ROSE[1], Q.rr || ROSE[2]], et = new T.CanvasTexture(emblem(Q)); et.minFilter = T.LinearFilter; et.generateMipmaps = false;
      /* felles for alle flatene i hallen: støyen, vinduet, glimtet, kaustikken og lyset fra sjakta */
      const RU = S.RU = { uTex: F.U.uTex, uEmb: uv(et), uGw: uv(c3(Q.gw)), uGw2: uv(c3(Q.gw2)), uRose: uv(V4(RS[0], RS[1], RS[2], Q.rose)), uSl: uv(V4(Q.sl || 0.34, 0, 0, 0)), uMn: uv(V4(has('mon') ? 1 : 0, has('crowd') ? 1 : 0, 0, 0)), uMnC: uv(c3(cmix(Q.gw, [0.35, 0.9, 0.8], 0.55))), uFk: uv(V4(0, 8, 0, 0)), uFkC: uv(V3(0.8, 0.92, 1)),
        uCa: uv(V4(pool ? 0.2 : 0, 0.02, 0.034, 0)), uCaC: uv(c3(cmix(Q.gw, [1, 1, 1], 0.4))), uLp: uv(V4(-5.4, 10.5, 6.6, 0.42)), uGr: uv(V4(has('gears') ? 1 : 0, 0.22, 0, 0)) }, mat = (vs, fs, u, o) => K.shader(vs, fs, Object.assign(u || {}, RU), o);
      /* veggene: bakveggen, de to sideveggene og søylene langs dem */
      { const WU = { uWa: uv(c3(Q.wa)), uWb: uv(c3(Q.wb)), uTr: uv(c3(Q.tr)) }; S.wallM = mat(VS_W, FS_WALL, WU, { side: T.DoubleSide });
        const bw = add(new T.Mesh(new T.PlaneGeometry(XR - XL, HW), S.wallM)); bw.position.set((XL + XR) / 2, HW / 2, ZB);
        for (const [x, ry] of [[XL, PI / 2], [XR, -PI / 2]]) { const m = add(new T.Mesh(new T.PlaneGeometry(90, HW), S.wallM)); m.position.set(x, HW / 2, ZB + 45); m.rotation.y = ry; }
        for (const [x, z] of [[XL + 2.2, -36], [XL + 2.2, -20], [XL + 2.2, -4], [XR - 2.2, -36], [XR - 2.2, -20]]) { const m = add(new T.Mesh(new T.BoxGeometry(3.2, HW, 3.2), S.wallM)); m.position.set(x, HW / 2, z); } }
      /* gulvet: banen i typens materiale, eller bassenget med øyene */
      const FU = () => ({ uFa: uv(c3(Q.fa)), uFb: uv(c3(Q.fb)), uFj: uv(c3(Q.fj)), uLn: uv(c3(Q.ln)), uFm: uv(V4(Q.fm[0], Q.fm[1], Q.fm[2], Q.fm[3])), uCt: uv(V4(CT[0], CT[1], CT[2], CT[3])), uNe: S.NE, uNeC: uv(c3(Q.neon ? hex(Q.neon[0]) : [0, 0, 0])), uIs: S.IS, uCp: uv(V4(...cmul(Q.gw2, [1, 1, 1], 0.5), has('carpet') ? 1 : 0)) });
      S.NE = uv(V4(Q.neon ? Q.neon[1] : 0, 0.7, 0, 0)); S.IS = uv([ISL[0], ISL[1], STEP[0], STEP[1]].map(q => V4(q[0], q[1], q[2], 0)));
      if (pool) { S.RI = uv([0, 1, 2].map(() => V4(0, 0, 0, 0)));
        S.water = add(new T.Mesh(new T.PlaneGeometry(XR - XL, 96).rotateX(-PI / 2), mat(VS_W, FS_WAT, { uWc: uv(c3(cmix(Q.gw2, [1, 1, 1], 0.35))), uWd: uv(c3(cmul(Q.gw2, [1, 1, 1], 0.28))), uRi: S.RI, uIs: S.IS }))); S.water.position.set((XL + XR) / 2, -0.8, ZB + 48);
        const top = mat(VS_W, fsFloor(1), FU()), sideM = mat(VS_W, FS_WALL, { uWa: uv(c3(cmul(Q.fa, [1, 1, 1], 0.7))), uWb: uv(c3(cmul(Q.fb, [1, 1, 1], 0.7))), uTr: uv(c3(Q.fj)) });
        for (const q of [ISL[0], ISL[1], STEP[0], STEP[1]]) { const m = add(new T.Mesh(new T.CylinderGeometry(q[2], q[2] * 1.03, 1.5, 44), [sideM, top, top])); m.position.set(q[0], -0.75, q[1]); }
        /* fossen fra bakveggen (til venstre for motstanderen), med damp der den slår ned */
        S.fall = add(new T.Mesh(new T.PlaneGeometry(5.6, 17.5), mat(VS_UV, FS_FALL, { uA: uv(0.9) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 4); S.fall.position.set(-12.6, 8, ZB + 0.25);
        S.fall2 = add(new T.Mesh(new T.PlaneGeometry(3.4, 17.5), mat(VS_UV, FS_FALL, { uA: uv(0.8) }, Object.assign(K.blend.soft(), { side: T.DoubleSide }))), 4); S.fall2.position.set(21.6, 8, ZB + 0.25);
        S.spray = F.slor('damp', { n: 12, seed: 3, kilde: [-12.6, -0.2, ZB + 2.5], r0: 2.4, opp: 1.5, brems: 1.4, spre: 0.5, liv: [2.6, 4.6], str: [2.2, 3.8], vind: [0.5, 0, 0.9], farge: hx(cmix(Q.gw, [1, 1, 1], 0.5)), skygge: hx(cmul(Q.gw2, [1, 1, 1], 0.4)), a: 0.34 });
        S.drops = F.korn(null, { slag: 'draape', n: 60, seed: 7, loop: 1, kilde: { p: [-12.6, 0.2, ZB + 1.6], r: [2.6, 0.2, 0.8], form: 'boks' }, fart: { dir: [0, 1, 0.5], v: [3, 8], spre: 0.9 }, liv: [0.7, 1.5], str: [0.05, 0.12], g: 16, strekk: 0.03, farger: ['#ffffff', '#c8ecff', '#8ac8e8', '#3a6a8a'], a: 0.8, lys: 1.4, vri: 6.28 }); }
      else { S.floor = add(new T.Mesh(new T.PlaneGeometry(XR - XL, 96).rotateX(-PI / 2), mat(VS_W, fsFloor(0), FU()))); S.floor.position.set((XL + XR) / 2, 0, ZB + 48); }
      /* sjakta fra rosevinduet, og støvet som driver i den */
      S.beam = add(new T.Mesh(new T.PlaneGeometry(1, 1, 1, 1), K.shader(VS_BEAM, FS_BEAM, { uTex: F.U.uTex, uGw: RU.uGw, uA: uv(0.3), uA0: uv(V3(RS[0], RS[1], ZB + 0.6)), uB0: uv(V3(-3, -0.5, 7)), uWd2: uv(new T.Vector2(RS[2] * 0.95, 11)) }, Object.assign(K.blend.add(), { side: T.DoubleSide, depthTest: true }))), 6);
      S.motes = F.korn('stov', { n: 70, seed: 7, kilde: { p: [-1.5, 6, -16], r: [8, 6, 22], form: 'boks' }, str: [0.03, 0.07], farger: ['#ffffff', hx(Q.gw), hx(cmul(Q.gw, [1, 1, 1], 0.6)), hx(cmul(Q.gw2, [1, 1, 1], 0.3))], a: 0.45, lys: 0.5, glo: 0.5, t0: -30 });
      /* typens luft */
      if (has('ember')) S.ember = F.korn('glor', { n: 46, seed: 5, kilde: { p: [-1.5, 0.1, 2], r: [13, 0.1, 17], form: 'boks' }, fart: { dir: [0, 1, 0], v: [0.6, 1.8], spre: 0.5 }, liv: [3, 6], farger: Q.ty === 15 ? ['#e8dcff', '#a88aff', '#5a3ad0', '#1a1040'] : ['#fff0b8', '#ffb23a', '#f0521a', '#5a1006'] });
      if (has('dust')) S.dust = F.korn(null, { slag: 'stov', n: 60, seed: 9, loop: 1, kilde: { p: [-1.5, 30, -18], r: [22, 2, 24], form: 'boks' }, fart: { dir: [0, -1, 0], v: [0.5, 1.4], spre: 0.2 }, liv: [14, 24], str: [0.04, 0.1], g: 0.3, drag: 0.8, turb: [0.4, 0.2, 0.2, 0.5], farger: ['#ffffff', hx(Q.gw), hx(cmul(Q.gw, [1, 1, 1], 0.6)), '#3a3632'], a: 0.5, lys: 0.8, glo: 0.3, vri: 6.28 });
      if (has('leaf')) S.leaf = F.korn('blader', { n: 30, seed: 3, kilde: { p: [-30, 16, -14], r: [6, 10, 26], form: 'boks' }, fart: { dir: [1, -0.25, 0.1], v: [2.5, 6], spre: 0.4 }, liv: [8, 13], str: [0.1, 0.22], g: 0.5, gulv: 0.05, farger: Q.ty === 2 ? ['#ffffff', '#dce8f4', '#a8b8cc', '#5a6474'] : ['#d8f08a', '#8ac850', '#4a8a30', '#1c3a14'], vind: [2.2, 0, 0.4], t0: -40 });
      if (has('snow')) S.snow = F.korn('sno', { n: 150, seed: 5, felt: [44, 26, 44], a: 0.7 });
      if (has('mist')) S.mist = F.teppe({ y: 0, hoyde: 3.4, farge: hx(hex(Q.mist[0])), skygge: hx(hex(Q.mist[1])), a: Q.mist[2], vind: [0.35, 0.1], frekv: 0.03, hull: 0.42, topp: 1.2, langt: 70 });
      if (has('fire')) { /* fyrfatene: to skåler på stolper, med flammer og glør; flammen flakker i sin egen takt og lyser hallen */
        const mm = mat(VS_W, FS_MET, { uMc: uv(V3(0.2, 0.17, 0.15)), uTopC: uv(V3(0, 0, 0)), uTop: uv(0) }); S.fire = [at(230, 46), at(478, 42)].map((p, i) => { const st = add(new T.Mesh(new T.CylinderGeometry(0.34, 0.5, 3.4, 10), mm)); st.position.set(p[0], 1.7, p[1]); const b = add(new T.Mesh(new T.CylinderGeometry(1.45, 0.6, 1, 14), mm)); b.position.set(p[0], 3.7, p[1]);
          const I = F.ild(Object.assign({ p: [p[0], 4.1, p[1]], r: 0.95, n: 6, bredde: 0.5, hoyde: 3.1, mpu: 0.3, royk: 0, seed: 5 + i * 7 }, Q.flame ? { farger: Q.flame, glor: 0 } : null)); I.pp = [p[0], 5.4, p[1]]; return I; }); }
      if (has('rock')) { /* stein: falne blokker og brukne søyler langs sidene */
        for (const [xs, D, w, h, ry, rz] of [[222, 41, 4.2, 2.6, 0.5, 0.12], [206, 47, 3.2, 3.6, 1.1, -0.2], [236, 50, 2.6, 1.8, 0.2, 0.3], [480, 38, 4, 3, -0.4, 0.15], [468, 45, 2.8, 2, 0.9, -0.25]]) { const p = at(xs, D), m = add(new T.Mesh(new T.BoxGeometry(w, h, w * 0.8), S.wallM)); m.position.set(p[0], h * 0.42, p[1]); m.rotation.set(0.1, ry, rz); }
        for (const [xs, D, r, h] of [[248, 54, 1.7, 6.5], [490, 50, 1.6, 9]]) { const p = at(xs, D), m = add(new T.Mesh(new T.CylinderGeometry(r * 0.92, r, h, 12), S.wallM)); m.position.set(p[0], h / 2, p[1]); } }
      if (has('plants')) { /* drivhuset: to bed langs sidene med høye blader som rører seg svakt */
        const P = [], blade = (a, lean, hh) => { const c = cos(a), s2 = sin(a), q = [[-0.16, 0], [0.16, 0], [-0.13, 0.5 * hh], [0.13, 0.5 * hh], [0, hh]].map(v => [c * v[0] + s2 * lean * v[1] * v[1], v[1], -s2 * v[0] + c * lean * v[1] * v[1]]); for (const tr of [[0, 1, 2], [2, 1, 3], [2, 3, 4]]) for (const i of tr) P.push(q[i][0], q[i][1], q[i][2]); };
        blade(0, 0.3, 1); blade(1.6, 0.45, 0.8); blade(3.1, 0.35, 0.92); blade(4.7, 0.5, 0.7); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); const A = [], Qq = []; let n = 0;
        for (const [x0, x1, z0, z1, cnt] of [[XL + 3.4, -17.5, -42, -6, 300], [14.5, XR - 3, -42, -12, 220]]) { const bx = add(new T.Mesh(new T.BoxGeometry(x1 - x0 + 1, 1.2, z1 - z0 + 1), S.wallM)); bx.position.set((x0 + x1) / 2, 0.6, (z0 + z1) / 2);
          for (let i = 0; i < cnt; i++, n++) { A.push(mix(x0, x1, rnd(n, 1)), 1.1, mix(z0, z1, rnd(n, 2)), rnd(n, 3)); Qq.push(0.9 + 0.8 * rnd(n, 4), 2 + 3.4 * rnd(n, 5) * rnd(n, 6)); } }
        g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Qq), 2)); g.instanceCount = n; add(new T.Mesh(g, mat(VS_PL, FS_PL, {}, { side: T.DoubleSide }))); }
      if (has('tiles')) { /* psykisk: fliser som svever og dreier langsomt */
        const mm = mat(VS_W, FS_MET, { uMc: uv(c3(cmix(Q.fb, Q.gw, 0.3))), uTopC: uv(V3(0, 0, 0)), uTop: uv(0) }); S.tiles = [[214, 40, 3.2], [240, 52, 6.4], [268, 60, 9.2], [300, 47, 4.6], [226, 58, 8.2], [472, 40, 3.8], [486, 50, 7.2], [460, 56, 9.6]].map(([xs, D, y], i) => { const p = at(xs, D), m = add(new T.Mesh(new T.BoxGeometry(2.6, 0.3, 2.6), mm)); m.position.set(p[0], y, p[1]); return { m, y, i }; }); }
      if (has('banner')) { /* bannere på bakveggen (aldri bak motstanderen), med tegnet på og en svak bevegelse */
        const bm = mat(VS_BN, FS_BN, {}, { side: T.DoubleSide }); for (const x of [-21.4, -16.6, 21.6]) { const m = add(new T.Mesh(new T.PlaneGeometry(3.5, 12.5, 4, 12), bm)); m.position.set(x, 17.5, ZB + 0.45); } }
      if (has('cryst')) { /* krystaller i typens farge på sokler langs sidene: de svever og dreier langsomt. asj (arenasjekken 15.12): med fyrfat (ild, spøkelse, drage, Magma-sjefen)
                             står bare den midterste: fatene står der de to ytre ville stått (230/46 og 478/42 mot 224/42 og 480/40), og flammene ble skjult inni dem */
        const km = F.krystall({ a: hx(cmul(Q.gw2, [1, 1, 1], 0.32)), b: hx(cmul(Q.gw, [1, 1, 1], 0.55)), inni: hx(cmul(Q.gw, [1, 1, 1], 0.8)), lys: 0.22, glimt: 0.7 });
        S.crys = [[224, 42, 5.6], [300, 57, 6.6], [480, 40, 5.2]].map(([xs, D, h], i) => { if (ASJ && S.fire && i !== 1) return null; const p = at(xs, D), pl = add(new T.Mesh(new T.CylinderGeometry(1.25, 1.5, 1.3, 10), S.wallM)); pl.position.set(p[0], 0.65, p[1]); const m = add(new T.Mesh(F.krystallform(h, 1.05, 11 + i * 7), km)); m.position.set(p[0], 2.2, p[1]); return { m, i }; }).filter(Boolean); }
      if (has('crates')) { /* kassene ytterst i basen */
        const cm = mat(VS_W, FS_MET, { uMc: uv(V3(0.3, 0.27, 0.24)), uTopC: uv(V3(0, 0, 0)), uTop: uv(0) }); for (const [xs, D, w, ry, up] of [[212, 39, 3.2, 0.3, 0], [212, 39, 2.5, 0.8, 3.2], [238, 49, 3, -0.2, 0], [482, 37, 3.4, 0.5, 0], [484, 37, 2.4, -0.3, 3.4], [464, 46, 2.8, 0.1, 0]]) { const p = at(xs, D), m = add(new T.Mesh(new T.BoxGeometry(w, w, w), cm)); m.position.set(p[0], w / 2 + up, p[1]); m.rotation.y = ry; } }
      if (arcs) { /* mastene: en søyle med isolatorskiver og en kule på toppen; buene slår mellom de to til venstre og fra den til høyre mot veggen */
        S.MU = { uMc: uv(V3(0.2, 0.21, 0.24)), uTopC: uv(c3(Q.gw)), uTop: uv(0.5) }; const mm = mat(VS_W, FS_MET, S.MU);
        for (const p of PY) { const col = add(new T.Mesh(new T.CylinderGeometry(0.42, 0.62, 9.4, 12), mm)); col.position.set(p[0], 4.7, p[1]); const b = add(new T.Mesh(new T.CylinderGeometry(1.5, 1.8, 0.9, 12), mm)); b.position.set(p[0], 0.45, p[1]);
          for (let i = 0; i < 4; i++) { const d = add(new T.Mesh(new T.CylinderGeometry(1.05 - i * 0.08, 1.05 - i * 0.08, 0.24, 16), mm)); d.position.set(p[0], 5.4 + i * 0.95, p[1]); } const s = add(new T.Mesh(new T.SphereGeometry(0.95, 16, 12), mm)); s.position.set(p[0], 10, p[1]); }
        const tA = [PY[0][0], 10.3, PY[0][1]], tB = [PY[1][0], 10.3, PY[1][1]], tC = [PY[2][0], 10.3, PY[2][1]], wC = [XR - 0.4, 15, PY[2][1] - 9];
        S.arcA = F.lyn({ fra: tA, til: tB, seed: 3, grener: 3, ujevn: 0.13, bredde: 0.55, farge: '#6ac8ff', kjerne: '#ffffff', ned: [0, -1, 0] }); S.arcB = F.lyn({ fra: tC, til: wC, seed: 9, grener: 3, ujevn: 0.12, bredde: 0.5, farge: '#6ac8ff', kjerne: '#ffffff', ned: [0, -1, 0] });
        S.arcA2 = F.lyn({ fra: tB, til: tA, seed: 17, grener: 4, ujevn: 0.16, bredde: 0.55, farge: '#6ac8ff', kjerne: '#ffffff', ned: [0, -1, 0] });
        S.spA = F.korn('gnister', { n: 60, seed: 5, kilde: { p: tB, r: 0.5 }, gulv: 0, str: [0.02, 0.06] }); S.spB = F.korn('gnister', { n: 50, seed: 8, kilde: { p: tC, r: 0.5 }, gulv: 0, str: [0.02, 0.06] }); S.tA = tA; S.tB = tB; S.tC = tC; }
      return S; },
    dress(S, K_, T, fig, m) { S.mp = [m.x, m.z]; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), RU = S.RU, T2 = max(0, t - 100); noShow(); F.bilde(t); K.far(900);
      const set3 = (u, a, k) => u.value.set(a[0] * (k == null ? 1 : k), a[1] * (k == null ? 1 : k), a[2] * (k == null ? 1 : k)), br = 0.92 + 0.08 * sin(T2 * 0.31) * sin(T2 * 0.13 + 1);   /* lyset utenfor vinduet lever litt (skyer som går forbi) */
      U.uKey.value.set(0.1, 0.9, -0.42).normalize(); set3(U.uKeyC, Q.keyC, 0.55); set3(U.uShC, Q.shC); U.uRim.value.set(0, 0.3, -1).normalize(); U.uRimK.value = 1; U.uGlow.value = 0; U.uFog.value.set(150, 600, 0.6); set3(U.uFogC, Q.fog);
      RU.uRose.value.w = Q.rose * br; S.beam.material.uniforms.uA.value = 0.3 * br;
      let fl = 0, fp = [0, 8, 0];
      if (S.arcA) { /* buene: et slag for hver fjerde til sjette sekund per par, aldri to på samme bilde; glimtet lyser hallen én gang, og sporet blir stående */
        const ev = (P, off, sd) => { const i = floor((T2 + off) / P), t0 = i * P - off + 0.4 + rnd(i, sd) * (P - 1.6); return [t0, i]; }, a = ev(4.3, 1.1, 3), b = ev(5.7, 3.2, 7), ua = a[1] % 2;
        const la = ua ? S.arcA2 : S.arcA, lo = ua ? S.arcA : S.arcA2; lo.o3.visible = false; const ba = la.slag(T2, a[0], { spor: 0.5 }), bb = S.arcB.slag(T2, b[0], { spor: 0.5 });
        S.spA.t0(100 + a[0]); S.spB.t0(100 + b[0]); fl = max(ba, bb); fp = ba >= bb ? S.tB : S.tC;
        const aa = T2 - a[0], ab = T2 - b[0], glow = max(aa > 0 ? Math.exp(-aa * 2.2) : 0, ab > 0 ? Math.exp(-ab * 2.2) : 0); S.NE.value.z = 0.9 * glow; S.NE.value.y = 0.55 + 0.15 * sin(T2 * 2.1); S.MU.uTop.value = 0.35 + 0.25 * sin(T2 * 1.7) + 1.2 * glow;
        F.lys(1, fp, '#bfe8ff', 26, 2.4 * fl); }
      else if (Q.neon) S.NE.value.y = 0.6 + 0.25 * sin(T2 * 0.9) * sin(T2 * 0.37 + 2);
      if (S.fire) { const k = S.fire[0].lys(T2); fl = 0; fp = S.fire[0].pp; const fc = Q.flame ? hex(Q.flame[1]) : [1, 0.56, 0.24], fh = hx(fc); RU.uFkC.value.set(fc[0], fc[1], fc[2]); RU.uFk.value.set(fp[0], fp[1], fp[2], 0.55 * k); F.lys(1, fp, fh, 22, 1.6 * k); F.lys(2, S.fire[1].pp, fh, 22, 1.6 * S.fire[1].lys(T2)); S.NE.value.y = 0.5 + 0.2 * (k - 1) * 3; }
      else RU.uFk.value.set(fp[0], fp[1], fp[2], 1.5 * fl);
      if (S.crys) for (const q of S.crys) { q.m.position.y = 2.3 + 0.35 * sin(T2 * 0.5 + q.i * 2.1); q.m.rotation.y = T2 * 0.16 * (q.i % 2 ? 1 : -1) + q.i; }
      if (S.tiles) for (const q of S.tiles) { q.m.position.y = q.y + 0.45 * sin(T2 * 0.55 + q.i * 1.7); q.m.rotation.set(0.12 * sin(T2 * 0.4 + q.i), T2 * 0.12 * (q.i % 2 ? 1 : -1) + q.i, 0.1 * sin(T2 * 0.33 + q.i * 2)); }
      S.fl = fl;
      if (S.RI) { /* ringene i vannet: etter et treff, og drypp fra taket innimellom */
        const h = o.hit, hk = h && h[2] >= 0 && h[2] < 2.4 ? 1 : 0; S.RI.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1 + 9 * h[2] : 0, hk ? 0.9 * (1 - h[2] / 2.4) : 0);
        for (let j = 1; j < 3; j++) { const P = j === 1 ? 5.3 : 7.1, i = floor(T2 / P + j * 0.37), a = T2 - (i - j * 0.37) * P, x = -16 + 34 * rnd(i, 21 + j), z = -30 + 34 * rnd(i, 31 + j); S.RI.value[j].set(x, z, 0.5 + 5 * a, a < 3.4 ? 0.5 * (1 - a / 3.4) : 0); } }
      F.lys(0, [ROSE[0], ROSE[1], ZB + 3], hx(Q.gw), 60, (S.mist ? 0.45 : 1.5) * br); },
    scene(As, S3, sn, q) { dress2(As, Q, S3.fl || 0); post2(q.P, Q); } });
  for (const [k, Q] of LIST) X.arena(k, hall3(Q));
})();
