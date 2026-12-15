'use strict';
/* Fokusdex – NIGHTFALL: arenaen i trenerkampene i Nightfall (arenaløftet, bolk C, bygget av Fable 15.12 etter work/raids3d/arena_fable_C.md og work/FABLE.md).
   Hentes av G3C.tLoad (kroken tarn1) med c3/fx.js foran. Nøklene: 't:nf1'–'t:nf4' (trenerne i akt 1–4) og 't:nf:0'–'t:nf:3' (vokterne Skoll, Mani, Mara og Dag).

   STEDET er ett og det samme hele natta: VARDEHEIA, en gammel vaktpost på en høyde. Vi står på det runde steingulvet og ser mot ØST: bak kanten av høyden faller
   landet ned i en dal med en fjord, og bak den ligger fjellene. Stien går fra gulvet forbi vardene, ned i søkket og opp til den gamle PORTEN på neste høyde, og videre
   mot skaret i fjellene. Rundt gulvet står bautaer, og heia er lyng og tørt gress som går i vinden.
   NATTKLOKKA n går fra 0 til 4 gjennom de 16 kampene (akt − 1 + kampen / 4), og litt videre mens kampen varer, så ingen kamper er like og spilleren kjenner at natta går:
     akt 1, skumring   sola går ned BAK deg: varmt lys forfra, lange skygger som samler seg mot porten, så Venus-beltet og jordskyggen, og de første stjernene
     Skoll             det siste røde lyset klatrer opp bautaene og fjellene bak ham og slukner (ulven som jager sola)
     akt 2, midnatt    stjerner, Melkeveien og nordlys i nord, og et lysskjær i øst der månen er på vei
     Mani              månen stiger stor bak ham, og skyggene faller mot deg
     akt 3, småtimene  tåka fyller dalen og kryper over heia, månen står høyere med ring, og en kronhjort kommer gående langs kanten, stanser, beiter og går videre
     Mara              tåka står tett, verden krymper, og mara (en tung, mørk hest med bleke øyne) står i skodda, nærmere for hver gang den letter
     akt 4, daggry     det første kalde lyset i skaret, så varmt, og tåka ligger igjen i søkkene
     Dag               sola bryter fram gjennom porten: stråler, lange skygger mot deg, gull i gresset, og fuglene letter
   Plasseringen er Black/White-oppstillingen (g5): motstanderen på (377, 198), din egen nede til venstre. Ingenting står rett bak motstanderen (bare dal, fjell og himmel).
   1 enhet ≈ 0,3 m. Motstanderen står i origo, bakken er y = 0, kameraet ser mot −z (øst), +x er sør. Uten 3D (ingen pakke, ingen WebGL 2) tegnes samme sted enkelt i 2D.
   Det som er bygget og valgene: work/raids3d/arena_fable_C_status.md. */
(() => {
  if (typeof CINE === 'undefined' || typeof ARENA === 'undefined' || !CINE.kit) return;
  const C = CINE.kit, X = typeof G3C !== 'undefined' ? G3C : null, K3 = typeof G3D !== 'undefined' ? G3D.K : null;
  const { sin, cos, PI, abs, max, min, floor } = Math, TAU = PI * 2, c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => c01((t - a) / (b - a));
  const sm5 = k => { k = c01(k); return k * k * k * (k * (k * 6 - 15) + 10); }, eo = k => 1 - Math.pow(1 - c01(k), 3);
  const rnd = (i, s) => { const x = sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - floor(x); };
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const hx = c => '#' + [0, 1, 2].map(i => ('0' + Math.round(c01(c[i]) * 255).toString(16)).slice(-2)).join('');
  const cmul = (a, b, k) => [a[0] * b[0] * (k || 1), a[1] * b[1] * (k || 1), a[2] * b[2] * (k || 1)], cadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cmix = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

  /* ---------- Stedet i tall ---------- */
  const CAM = { cp: [-5.4, 2.18, 23.4], tg: [-5.4, 0.19, -1.6], fv: 40, kq: 0.03 }, AIM = [377, 198], ME = [137, 399], FPX = 192 / Math.tan(CAM.fv * PI / 360), PITCH = 0.0794;
  const at = (xs, D) => { const a = Math.atan((xs - 256) / FPX); return [CAM.cp[0] + D * sin(a), CAM.cp[2] - D * cos(a)]; };   /* (x i bildet, avstand langs bakken) → [x, z] */
  const ely = e => 192 - FPX * Math.tan(e + PITCH), azx = a => 256 + FPX * Math.tan(a);   /* høyde og retning på himmelen → y og x i bildet (til 2D-reserven og strålene) */
  const GATE = 0.0227;   /* retningen til porten og skaret: der skyggene samles i skumringen, og der sola står opp */
  const FL = [-2.2, 7.5, 17.5], HC = [-2, 4], R0 = 27, KN = at(268, 128), KNH = 12.8, KNS = [30, 26];
  const vn2 = (x, z) => { const xi = floor(x), zi = floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), h = (a, b) => rnd(a * 57 + b * 131, 7); return mix(mix(h(xi, zi), h(xi + 1, zi), u), mix(h(xi, zi + 1), h(xi + 1, zi + 1), u), v); };
  /* Bakken: flat rundt gulvet, så runder høyden av og faller (kanten ligger rundt 47 enheter fra kameraet), og bak søkket reiser neste høyde seg med porten på toppen. */
  const hgt = (x, z) => { const r = Math.hypot(x - HC[0], z - HC[1]), s = max(0, r - R0), b = r > 14 ? (vn2(x * 0.11, z * 0.11) - 0.5) * min(1, (r - 14) / 10) * 0.8 : 0;
    const kx = x - KN[0], kz = z - KN[1], rk = Math.hypot(kx, kz), kn = -9 + KNH * Math.exp(-(kx * kx / (KNS[0] * KNS[0]) + kz * kz / (KNS[1] * KNS[1]))) - 0.02 * Math.pow(max(0, rk - 62), 2);
    return max(-0.012 * s * s, kn) + b; };
  const P1 = at(292, 33), P2 = at(277, 47);   /* vardene langs stien */
  const STONES = [[at(207, 45), 7.4, 0.05, 11], [at(470, 41), 6.6, -0.09, 23]];   /* bautaene: [plass, høyde, helling, frø] */

  /* ---------- Natta: nøkkelbildene ---------- Hvert felt glir til neste nøkkelbilde (farger og tall). Et bilde arver alt det ikke nevner fra bildet før.
     zen, mid, hor, band (+ bandK): himmelen · star, mw, aur: stjerner, Melkeveien, nordlys · g*: lysskjæret ved horisonten · m*: månen · s*: sola (foran, ved daggry)
     cl*: skyene · rdg, hz, alp*: fjellene, disen og det siste (eller første) lyset på dem · val, fj, gl: dalen, fjorden og glitteret · sea*: tåkehavet i dalen
     key (retningen MOT lyset), keyC, keyK, shC, fogC, fog, term, wr, ldK, cs: lyset i 3D · tp*, bank: skodda over heia · wind, leaf, mote, bird: livet
     amb, lift, topC/A, rimC/A/D, meAmb: lyset på de to figurene · sh*: skyggen til motstanderen når lyset står bak · bloom, vig, vigC, con, sat2: etterbehandlingen. */
  const KF = [
    { n: 0, zen: '#35569a', mid: '#7f9bc8', hor: '#ecc9a0', band: '#e2a29a', bandK: 0.2, star: 0, mw: 0, aur: 0, gAz: 0.15, gW: 0.35, gH: 0.05, gK: 0, gC: '#8aa0d0',
      mAz: 0.1, mEl: -0.4, mR: 0.115, mB: 0, mH: 0, mC: '#f4e6cc', sAz: GATE, sEl: -0.5, sB: 0, sG: 0, sC: '#ffb050',
      cl: 0.5, clL: '#ffe2bc', clD: '#9c8ca4', clK: 0.9, clH: 0.1, rdg: '#5c5560', hz: '#dcc4ac', alpC: '#ffb070', alpK: 0.55, alpY: -0.2, val: '#6f6c4c', fj: 0.7, gl: 0,
      sea: 0, seaT: -0.1, seaC: '#c8ccd8', seaD: '#6a7088', key: [-GATE, 0.14, 0.99], keyC: '#ffcf96', keyK: 1.25, shC: '#5a5f88', fogC: '#d8c2a8', fog: [330, 0.5], term: -99, wr: [0.6, 0.7, 0.25, 0],
      ldK: 0.62, cs: 0.5, tp: 0, tpH: 11, tpC: '#c8ccd8', tpD: '#5a6078', bank: 0, wind: 0.34, leaf: 1, mote: 0.5, bird: 1,
      amb: '#fff0dc', lift: '#2a2440', topC: '#ffd9a0', topA: 0.22, rimC: '#ffe2b0', rimA: 0.45, meAmb: '#f6e6d2', shA: 0, shL: 0.6, shS: 0, sdC: '#161230', bloom: 0.16, vig: 0.12, vigC: '#1a1020', con: 1.03, sat2: 1.05 },
    { n: 0.25, zen: '#2b4a8e', mid: '#7286ba', hor: '#e3b08c', band: '#e58f92', bandK: 0.5, clL: '#ffbe94', clD: '#8c7c9c', alpC: '#ff9858', alpK: 0.7, hz: '#d4b09a', val: '#6a6044',
      key: [-GATE, 0.055, 0.998], keyC: '#ff9c58', keyK: 1.1, shC: '#4c4e7e', fogC: '#cfa992', wr: [0.5, 0.8, 0.3, 0], ldK: 0.7, cs: 0.35, amb: '#ffe2c4', topC: '#ffb070', topA: 0.28, rimC: '#ffc890', rimA: 0.5, wind: 0.3, mote: 0.6, bloom: 0.2, vig: 0.16 },
    { n: 0.5, zen: '#233f7e', mid: '#5a6ba6', hor: '#6c7699', band: '#e2819c', bandK: 0.95, star: 0.1, clL: '#ff8c84', clD: '#4c4c74', clK: 0.8, rdg: '#454a66', hz: '#7c84a4', alpC: '#ff7a5c', alpK: 0.85, alpY: 0.024, val: '#3c4254', fj: 0.75,
      key: [-0.1, 0.55, 0.83], keyC: '#9684a8', keyK: 0.5, shC: '#3a436e', fogC: '#6c7494', fog: [280, 0.55], wr: [0.5, 0.5, 0, 0], ldK: 0, cs: 0, amb: '#c9c5e4', lift: '#20204a', topC: '#ffb4a4', topA: 0.1, rimC: '#ffc4b4', rimA: 0.28, meAmb: '#bcb8d8',
      wind: 0.26, mote: 0, bird: 0.6, leaf: 0.7, bloom: 0.14, vig: 0.2, vigC: '#0c0c24' },
    { n: 0.75, zen: '#152758', mid: '#33417e', hor: '#3a4572', band: '#b4526c', bandK: 0.5, star: 0.4, mw: 0.1, cl: 0.45, clL: '#c2425c', clD: '#2a2b54', clK: 0.6, rdg: '#272c4c', hz: '#444e7c', alpC: '#ff4a2a', alpK: 1, alpY: 0.03, val: '#1e2440', fj: 0.7,
      key: [-GATE, 0.06, 0.998], keyC: '#ff5a30', keyK: 0.95, shC: '#252e5c', fogC: '#3a436e', fog: [260, 0.6], term: 1.2, wr: [0.3, 0.7, 0, 0], amb: '#aaa6d2', lift: '#181a44', topC: '#ff6a3a', topA: 0.34, rimC: '#ff7a4a', rimA: 0.5, meAmb: '#9a96c4',
      wind: 0.22, leaf: 0.5, bird: 0, bloom: 0.18, vig: 0.26, vigC: '#0a0820' },
    { n: 1, zen: '#050a1e', mid: '#0a1430', hor: '#17234c', band: '#17234c', bandK: 0, star: 1, mw: 0.85, aur: 0.65, gK: 0.12, cl: 0.25, clL: '#1c2850', clD: '#080c20', clK: 0.3, rdg: '#0a1026', hz: '#17234c', alpK: 0, alpY: 0.2, val: '#070c1c', fj: 0.55,
      key: [-0.3, 0.85, 0.4], keyC: '#4a5e96', keyK: 0.42, shC: '#141c44', fogC: '#111b3e', fog: [240, 0.7], term: -99, wr: [0.5, 0.5, 0, 0], amb: '#8c98cc', lift: '#10143a', topC: '#6aa8c8', topA: 0.1, rimC: '#8ab4ff', rimA: 0.5, meAmb: '#7884ba',
      wind: 0.2, leaf: 0.3, bloom: 0.1, vig: 0.3, vigC: '#02030c', con: 1.04, sat2: 1 },
    { n: 1.25, gK: 0.4, gC: '#a8b8e2', hor: '#1c2a58', aur: 0.75, star: 0.95 },
    { n: 1.5, gK: 0.7, gC: '#c8d2f0', mEl: -0.075, mB: 1, mH: 0.7, aur: 0.4, star: 0.85, hor: '#22306a', key: [0.1, 0.06, -0.995], keyC: '#7c94cc', keyK: 0.25, wr: [0.4, 0.6, 0.5, 0.25], ldK: 0.25, rimC: '#c8d8ff', rimA: 0.45, shA: 0.12, shL: 0.9, shS: -0.1 },
    { n: 1.62, mEl: -0.045, mH: 0.85, gK: 0.8, key: [0.1, 0.08, -0.99], keyK: 0.34, ldK: 0.35, shA: 0.2, aur: 0.3, star: 0.75 },
    { n: 1.75, mAz: 0.11, mEl: 0.125, mH: 1, mC: '#eaf0ff', zen: '#070e28', mid: '#13214c', hor: '#2c3d72', star: 0.55, mw: 0.3, aur: 0.08, gK: 0.5, gAz: 0.11, gC: '#b8c8f0', rdg: '#0c1430', hz: '#2a3a6c', val: '#0a1228', fj: 0.8, gl: 0.9,
      sea: 0.22, seaT: -0.012, seaC: '#8fa2d0', seaD: '#27325c', key: [0.11, 0.125, -0.986], keyC: '#a0b6ee', keyK: 0.6, shC: '#0e1638', fogC: '#1c2a58', fog: [230, 0.7], wr: [0.3, 0.7, 0.9, 1], ldK: 0.55, tp: 0.012, tpC: '#9fb0dc', tpD: '#2a3660',
      amb: '#8e9ace', lift: '#0c1238', topC: '#b8c8ff', topA: 0.18, rimC: '#e0e8ff', rimA: 0.75, meAmb: '#7f8cc2', shA: 0.42, shL: 0.75, shS: -0.35, sdC: '#050a20', bloom: 0.22 },
    { n: 2, mAz: 0.31, mEl: 0.15, mR: 0.04, mB: 0.95, mH: 0.8, star: 0.7, mw: 0.4, aur: 0, gK: 0.1, zen: '#060c24', mid: '#0f1a40', hor: '#243260', sea: 0.5, seaT: 0, tp: 0.05, bank: 0.16, key: [0.31, 0.3, -0.9], keyC: '#90a6e0', keyK: 0.45, ldK: 0.4, wr: [0.4, 0.6, 0.6, 0.35],
      amb: '#8892c8', rimC: '#d0dcff', rimA: 0.5, shA: 0.28, shL: 0.4, shS: 0.18, fog: [200, 0.75], fj: 0.5, gl: 0.3 },
    { n: 2.25, sea: 0.65, seaT: 0.012, tp: 0.09, bank: 0.3, star: 0.5, mH: 1, mB: 0.75, fog: [150, 0.8], fogC: '#1a2650', hor: '#263464', keyK: 0.4, shA: 0.2, vig: 0.34 },
    { n: 2.5, sea: 0.82, seaT: 0.04, tp: 0.14, bank: 0.45, star: 0.3, mB: 0.55, mH: 1.1, fog: [100, 0.85], fogC: '#202c58', zen: '#080e26', mid: '#141f48', hor: '#2a3868', keyK: 0.34, shA: 0.12, amb: '#8a90c6', rimA: 0.4, vig: 0.4 },
    { n: 2.75, sea: 1, seaT: 0.26, seaC: '#6a64a4', seaD: '#17143a', tp: 0.2, tpH: 15, tpC: '#a498dc', tpD: '#231e4a', bank: 0.7, star: 0, mw: 0, mB: 0.3, mH: 0.9, mC: '#cfc0ff', fog: [58, 0.94], fogC: '#3c3672', zen: '#0a0920', mid: '#191640', hor: '#2b2658',
      key: [0.3, 0.5, -0.8], keyC: '#8f84d8', keyK: 0.3, shC: '#141033', wr: [0.5, 0.5, 0.3, 0.1], ldK: 0, amb: '#8c84c4', lift: '#1a1440', topC: '#b29cff', topA: 0.12, rimC: '#c8b4ff', rimA: 0.42, meAmb: '#7c74b4', shA: 0, bloom: 0.14, vig: 0.5, vigC: '#06041a', wind: 0.1, sat2: 0.92 },
    { n: 3, zen: '#0a1230', mid: '#1b2d5c', hor: '#40608e', band: '#40608e', star: 0.5, mw: 0.15, gAz: GATE, gW: 0.3, gH: 0.07, gK: 0.35, gC: '#6c9ccc', mAz: 0.36, mEl: 0.17, mR: 0.036, mB: 0.6, mH: 0.4, mC: '#dfe6ff', sea: 0.7, seaT: 0.02, seaC: '#8a98c0', seaD: '#283458',
      tp: 0.07, tpH: 11, tpC: '#a8b4d4', tpD: '#2c3658', bank: 0.3, fog: [110, 0.8], fogC: '#27365e', rdg: '#101a38', hz: '#324876', val: '#0c1428', key: [0.02, 0.5, -0.86], keyC: '#6c8cc0', keyK: 0.35, shC: '#131c40', amb: '#8c98c8', lift: '#10163a', topC: '#7ca4d0', topA: 0.1,
      rimC: '#a8c4f0', rimA: 0.35, meAmb: '#7e8aba', vig: 0.32, vigC: '#040818', wind: 0.14, sat2: 1, bloom: 0.12, cl: 0.4, clL: '#3c5484', clD: '#101830', clK: 0.4 },
    { n: 3.25, zen: '#162654', mid: '#37548e', hor: '#8e9cb4', band: '#e2a284', bandK: 0.55, star: 0.2, mw: 0, gK: 0.65, gC: '#ffb488', gH: 0.06, mB: 0.4, mH: 0.2, sea: 0.55, seaC: '#c2a8bc', seaD: '#3c4266', tp: 0.05, tpC: '#c8b4c4', bank: 0.2, fog: [150, 0.7], fogC: '#4a5680',
      rdg: '#1c2648', hz: '#6e7c9c', val: '#1a2238', cl: 0.5, clL: '#ff9c7e', clD: '#2c3458', clK: 0.7, key: [GATE, 0.4, -0.92], keyC: '#b09ab8', keyK: 0.4, shC: '#273258', amb: '#a8a8d0', lift: '#181c44', topC: '#ffb49c', rimC: '#ffc0a8', rimA: 0.4, meAmb: '#9896c0', vig: 0.24, wind: 0.18, bird: 0.3 },
    { n: 3.5, zen: '#2a4486', mid: '#6c88c2', hor: '#f6c08c', band: '#ff9c72', bandK: 0.7, star: 0.03, gK: 0.7, gC: '#ffb264', gH: 0.07, gW: 0.28, mB: 0.25, mH: 0.05, sea: 0.42, seaC: '#ffcfa8', seaD: '#6a6484', tp: 0.035, tpC: '#f0c8a8', tpD: '#5a5672', bank: 0.12, fog: [220, 0.6], fogC: '#8a86a0',
      rdg: '#34385e', hz: '#c2a8a0', val: '#2c3048', fj: 0.8, cl: 0.55, clL: '#ffb27c', clD: '#4c4a70', clK: 1, key: [GATE, 0.3, -0.95], keyC: '#ffc4a0', keyK: 0.5, shC: '#454f80', wr: [0.45, 0.55, 0.6, 0.3], amb: '#d2c8dc', lift: '#20204a', topC: '#ffc8a0', topA: 0.12, rimC: '#ffd8b0', rimA: 0.55, meAmb: '#bdb4cc',
      vig: 0.16, vigC: '#141028', wind: 0.24, bird: 0.6, leaf: 0.5, sat2: 1.04, bloom: 0.18 },
    { n: 3.62, sEl: -0.05, sG: 0.6, gK: 0.75 },
    { n: 3.75, zen: '#3a5aa2', mid: '#8ca8d6', hor: '#f6cf9c', band: '#ffb07a', bandK: 0.5, star: 0, gK: 0.4, gC: '#ffc070', sEl: 0.05, sB: 1, sG: 1, sC: '#ffc45a', mB: 0.12, sea: 0.3, seaC: '#ffe0b0', seaD: '#8a7c90', tp: 0.03, tpC: '#ffdcae', tpD: '#7a6c80', bank: 0.08, fog: [300, 0.5], fogC: '#e2c4a2',
      rdg: '#4a4868', hz: '#e0c0a4', val: '#4a4a54', fj: 0.85, gl: 1, cl: 0.5, clL: '#ffd9a4', clD: '#6c6484', key: [GATE, 0.07, -0.997], keyC: '#ffcf8c', keyK: 1.05, shC: '#58628e', wr: [0.3, 0.7, 1.1, 0.4], ldK: 0.6, amb: '#ffe8cc', lift: '#2a2848', topC: '#ffd488', topA: 0.22, rimC: '#ffeab0', rimA: 0.85, meAmb: '#f0dcc4',
      shA: 0.45, shL: 1, shS: -0.5, sdC: '#1c1630', vig: 0.1, vigC: '#1a1020', wind: 0.3, bird: 1, leaf: 1, mote: 0.7, bloom: 0.15, sat2: 1.06 },
    { n: 4, sEl: 0.11, zen: '#4268b0', mid: '#98b4de', hor: '#f8dcb4', gK: 0.3, sC: '#ffe08c', keyC: '#ffdca0', keyK: 1.15, key: [GATE, 0.12, -0.99], shL: 0.7, sea: 0.15, tp: 0.01, bandK: 0.2 }];
  for (let i = 0; i < KF.length; i++) { const q = KF[i] = Object.assign({}, i ? KF[i - 1] : null, KF[i]); if (!i) continue; }
  for (const q of KF) for (const k in q) if (typeof q[k] === 'string') q[k] = hex(q[k]);
  const lookAt = n => { n = max(0, min(4, n)); let i = 0; while (i < KF.length - 2 && KF[i + 1].n <= n) i++; const a = KF[i], b = KF[i + 1], k = c01((n - a.n) / (b.n - a.n)), L = {};
    for (const f in a) { const u = a[f], v = b[f]; L[f] = typeof u === 'number' ? mix(u, v, k) : u.map((q, j) => mix(q, v[j], k)); } L.n = n; return L; };

  /* ---------- Variantene og klokka ---------- V = { key, act, wd (vokteren) }. look(V, t): nøkkelbildet for dette øyeblikket i denne kampen, med vokterens eget forløp.
     G3C.nfDbg = { n, w, T } overstyrer klokka (til testene og arkene): n = nattklokka, w = kampen i akten (0–2), T = sekunder lagt til kampens tid. */
  const VAR = {}; for (let a = 1; a <= 4; a++) { VAR['t:nf' + a] = { key: 't:nf' + a, act: a, wd: 0 }; VAR['t:nf:' + (a - 1)] = { key: 't:nf:' + (a - 1), act: a, wd: 1 }; }
  const look = (V, t) => { const dbg = (X && X.nfDbg) || {}, B = typeof BT !== 'undefined' ? BT.B : null;
    if (B !== V.B) { V.B = B; V.w = V.wd ? 3 : B && B.mode === 'fac' ? min(2, B.w | 0) : 0; }
    const T = max(0, t - 100) + (dbg.T || 0), w = dbg.w != null && !V.wd ? dbg.w : V.w; let n = V.act - 1 + w / 4, L;
    if (dbg.n != null) L = lookAt(dbg.n);
    else if (!V.wd) L = lookAt(n + 0.12 * (1 - Math.exp(-T / 100)));
    else if (V.act === 1) { /* Skoll: det siste røde lyset klatrer og slukner */
      const k = sm5(seg(T, 0, 85)); L = lookAt(0.75 + 0.2 * k); L.term = mix(1.2, 17, sm5(seg(T, 3, 60))); L.alpY = mix(0.028, 0.09, sm5(seg(T, 0, 75))); const out = 1 - sm5(seg(T, 10, 70));
      L.keyK = 0.95 * (0.25 + 0.75 * out); L.topA = 0.36 * out; L.rimA = 0.2 + 0.32 * out; }
    else if (V.act === 2) { /* Mani: månen stiger stor bak ham */
      const el = min(0.16, -0.1 + 0.225 * eo(seg(T, -1, 15)) + 0.00035 * max(0, T - 15)), vis = c01((el + 0.115 - 0.03) / 0.21); L = lookAt(1.62 + 0.13 * sm5(vis)); L.mEl = el; L.mAz = 0.11; L.mR = 0.115;
      L.key = [0.11, max(0.05, el), -0.986]; L.keyK *= 0.35 + 0.65 * vis; L.shA = 0.42 * sm5(seg(vis, 0.35, 0.9)); L.gl = 0.9 * vis; L.vis = vis; }
    else if (V.act === 3) { /* Mara: tåka puster, og verden krymper */
      L = lookAt(2.75); const br = 0.5 + 0.5 * sin(T * 0.42 - 1.2); L.tp *= 0.85 + 0.3 * br; L.vig = 0.44 + 0.12 * br; L.fog = [mix(64, 50, br), 0.94]; L.br = br; }
    else { /* Dag: sola bryter fram gjennom porten */
      const el = min(0.1, -0.05 + 0.11 * sm5(seg(T, -2, 14)) + 0.0006 * max(0, T - 14)), vis = c01((el + 0.03 - 0.012) / 0.06); L = lookAt(3.62 + 0.13 * sm5(vis)); L.sEl = el; L.sB = 1; L.sG = 0.55 + 0.45 * vis;
      L.key = [GATE, max(0.05, el + 0.01), -0.997]; L.shA = 0.45 * sm5(seg(vis, 0.3, 0.9)); L.ldK = 0.6 * vis; L.vis = vis; }
    L.T = T; L.wd = V.wd; L.act = V.act; V.L = L; if (X) X.nfT = T - (dbg.T || 0); return L; };   /* nfT: kampens egen tid, til verktøyene */
  /* Det gamle bakgrunnsshowet (lysbånd og gnister i typens farge, bfx.js) hører ikke hjemme på et sted: det stoppes, og lerretet tømmes (styrken står, så treffene er som før). */
  const noShow = () => { try { const c = document.getElementById('bgc'); if (!c || c === noShow.c || typeof FX === 'undefined') return; noShow.c = c; const lv = FX.intensity; if (!lv) return; FX.show(null); FX.intensity = lv; c.getContext('2d').clearRect(0, 0, c.width, c.height); } catch (_) {} };
  /* Lyset på de to figurene, og kontaktskyggene.
     asj (arenasjekken 15.12): kantlyset (dx > 0 lyser venstre kant) kommer fra den siden lyset (L.key, retningen MOT lyset) står i bildet: bak motstanderen gjelder hvor det
     ses på himmelen, foran (bak kameraet) siden det kommer fra. I akt 3 og hos Mara står månen bak og til høyre for motstanderen, så der lyses høyre kant (før alltid
     venstre). Skiftet ligger mellom kampene (klokka n ≈ 1,88 og 2,85), aldri midt i en. */
  const dress2 = (S, L) => { const kd = L.key, dx = ASJ && kd ? ((kd[2] < 0 ? 256 + FPX * kd[0] / -kd[2] < AIM[0] : kd[0] < 0) ? 1 : -1) : 1;
    C.lightSet({ amb: hx(L.amb), sat: 1, lift: hx(L.lift), lights: L.topA > 0.01 ? [{ col: hx(L.topC), a: L.topA, h: 0.6, top: 1 }] : [], rim: [{ col: hx(L.rimC), dx, dy: 1, a: L.rimA }],
      me: { amb: hx(L.meAmb), lights: [], rim: [{ col: hx(L.rimC), dx, dy: 1, a: L.rimA * 0.7 }] } });
    if (L.shA > 0.02 && C.cur && C.cur.sp) C.monShadow(S.foe[0], S.foe[1] + 1, 1.6 * S.fk, { box: 1, ft: S.ft, len: L.shL, skew: L.shS, a: L.shA, col: hx(L.sdC) });
    C.contact(S.foe[0], S.foe[1] + 2, 54 * S.fk, { a: 0.5, col: hx(L.sdC), sy: 0.16 }); };
  const post2 = (P, L) => { P.bloom = L.bloom; P.bloomT = 0.7; P.vig = L.vig; P.vigc = hx(L.vigC); P.grain = 0.018; P.grade = { sat: L.sat2, con: L.con, exp: 1 }; };

  /* ---------- Reserven i 2D ---------- Samme sted og samme natt, tegnet enkelt: himmelen, fjellene, dalen, porten på høyden, kanten, bautaene og gulvet. */
  const scene2 = (V, S) => { const g = C.g, L = look(V, S.t), t = S.t, YH = 150, GX = azx(GATE), kd = L.key, back = kd[2] > 0, lit = (a, k) => hx(cadd(cmul(a, L.shC, 1.7), cmul(a, L.keyC, 1), L.keyK * (k == null ? 0.6 : k))); noShow();
    /* himmelen: fargene etter klokka, beltet, lysskjæret, stjernene, nordlyset, månen eller sola, og skyene */
    const gr = g.createLinearGradient(0, 0, 0, YH); gr.addColorStop(0, hx(cmix(L.mid, L.zen, 0.62))); gr.addColorStop(0.6, hx(L.mid)); gr.addColorStop(1, hx(L.hor)); g.fillStyle = gr; g.fillRect(0, 0, 512, YH + 2);
    if (L.bandK > 0.02) { const b = g.createLinearGradient(0, YH - 84, 0, YH - 8), bc = hx(L.band); b.addColorStop(0, bc + '00'); b.addColorStop(0.5, bc); b.addColorStop(1, bc + '00'); g.globalAlpha = 0.7 * L.bandK; g.fillStyle = b; g.fillRect(0, YH - 84, 512, 76); g.globalAlpha = 1; }
    if (L.gK > 0.02) C.blob(azx(L.gAz), YH, 200, hx(L.gC), 0.5 * min(1, L.gK), 1, 0.42);
    if (L.star > 0.02) { g.fillStyle = '#e8eeff'; for (let i = 0; i < 110; i++) { const m = Math.pow(rnd(i, 3), 4), y = floor(rnd(i, 2) * (YH - 14)); g.globalAlpha = L.star * (0.28 + 0.72 * m) * (1 - 0.25 * m * (0.5 + 0.5 * sin(t * (1 + 2 * rnd(i, 4)) + i))) * c01(1.4 - y / YH); g.fillRect(floor(rnd(i, 1) * 512), y, m > 0.45 ? 2 : 1, m > 0.45 ? 2 : 1); } g.globalAlpha = 1; }
    if (L.aur > 0.02) for (let i = 0; i < 7; i++) C.blob(30 + i * 36 + 14 * sin(t * 0.2 + i), 78 + 12 * sin(t * 0.13 + i * 2) - 4 * i, 44, i % 2 ? '#58e8a0' : '#6a70e0', 0.1 * L.aur, 1, 1.9);
    if (L.mB > 0.02) { const mx = azx(L.mAz), my = ely(L.mEl), mr = L.mR * FPX; C.blob(mx, my, mr * 2.6, hx(L.mC), 0.3 * L.mH * L.mB, 1); g.save(); g.beginPath(); g.rect(0, 0, 512, YH - 6); g.clip(); g.fillStyle = hx(cmix(L.mid, L.mC, L.mB)); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.globalAlpha = 0.16; g.fillStyle = '#3a4466'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(mx + mr * (rnd(i, 41) - 0.5) * 1.1, my + mr * (rnd(i, 42) - 0.5) * 1.1, mr * (0.16 + 0.2 * rnd(i, 43)), 0, TAU); g.fill(); } g.restore(); }
    if (L.sB > 0.02 || L.sG > 0.02) { const sx = azx(L.sAz), sy = ely(L.sEl); C.blob(sx, min(sy, YH), 150, hx(L.sC), 0.5 * L.sG, 1); if (sy < YH + 16) { g.save(); g.beginPath(); g.rect(0, 0, 512, YH - 4); g.clip(); g.fillStyle = hx(cmix(L.sC, [1, 1, 1], 0.35)); g.beginPath(); g.arc(sx, sy, 0.03 * FPX, 0, TAU); g.fill(); g.restore(); } }
    if (L.cl > 0.05) for (let i = 0; i < 7; i++) { const x = ((rnd(i, 51) * 700 + t * (1.2 + 1.5 * rnd(i, 52))) % 700) - 90, y = YH - 26 - 46 * rnd(i, 53), w = 70 + 60 * rnd(i, 54); C.blob(x, y + 5, w, hx(L.clD), 0.5 * L.cl, 0, 0.2); C.blob(x, y + 9, w * 0.85, hx(cmix(L.clD, L.clL, L.clK)), 0.5 * L.cl, 0, 0.12); }
    /* fjellene (med skaret mot porten og det siste lyset på toppene), dalen, fjorden og tåkehavet */
    for (let j = 0; j < 2; j++) { const c0 = cmix(L.rdg, L.hz, j ? 0.45 : 0.72), top = x => { const pass = 1 - 0.72 * Math.exp(-Math.pow((x - GX) / 42, 2)); return YH - (j ? 3 + 20 * C.fbm1(x * 0.011, 63, 3) : (8 + 36 * C.fbm1(x * 0.007, 21, 3)) * pass); };
      g.fillStyle = hx(c0); g.beginPath(); g.moveTo(-10, YH + 2); for (let x = -10; x <= 522; x += 6) g.lineTo(x, top(x)); g.lineTo(522, YH + 2); g.closePath(); g.fill();
      if (!j && L.alpK > 0.05) { const ay = ely(L.alpY); g.save(); g.beginPath(); g.moveTo(-10, YH + 2); for (let x = -10; x <= 522; x += 6) g.lineTo(x, top(x)); g.lineTo(522, YH + 2); g.closePath(); g.clip(); const ag = g.createLinearGradient(0, ay - 8, 0, ay + 6); ag.addColorStop(0, hx(L.alpC)); ag.addColorStop(1, hx(L.alpC) + '00'); g.globalAlpha = 0.55 * L.alpK; g.fillStyle = ag; g.fillRect(0, 0, 512, ay + 6); g.restore(); } }
    g.fillStyle = hx(cmix(L.val, L.hz, 0.4)); g.fillRect(0, YH, 512, 30); g.fillStyle = hx(cmix(cmul(L.val, [1, 1, 1], 0.6), cmix(L.hor, L.mid, 0.5), L.fj)); g.beginPath(); g.ellipse(250, YH + 7, 150, 2.6, -0.01, 0, TAU); g.fill();
    if (L.gl > 0.05) C.blob(azx(L.sB > 0.5 ? L.sAz : L.mAz), YH + 7, 26, '#fff6e0', 0.5 * L.gl, 1, 0.12);
    if (L.sea > 0.02) { g.globalAlpha = min(1, L.sea * 1.1); g.fillStyle = hx(cmix(L.seaD, L.seaC, 0.6)); g.fillRect(0, ely(L.seaT), 512, 384); g.globalAlpha = 1; C.fogBand(ely(L.seaT), { h: 26, n: 8, seed: 5, col: hx(L.seaC), a: 0.5 * L.sea, spd: 3 }); }
    /* neste høyde med porten (to stolper og en bue der steiner mangler), og vår egen høyde med kanten */
    const kc = hx(cmix(hex(lit([0.3, 0.26, 0.24], 0.5)), L.fogC, 0.35 * L.fog[1])), pc = hx(cmix(hex(lit([0.36, 0.35, 0.36], back ? 0.7 : 0.15)), L.fogC, 0.3 * L.fog[1]));
    g.fillStyle = kc; g.beginPath(); g.ellipse(268, 188, 136, 46, 0, PI, TAU); g.fill(); g.fillStyle = pc; for (const [x, w, h] of [[249, 10, 40], [277, 10, 40], [236, 13, 17], [224, 9, 9], [291, 12, 12], [301, 8, 6]]) g.fillRect(x, 143 - h, w, h + 2);
    g.beginPath(); g.arc(268, 104, 19, PI, PI * 1.56); g.arc(268, 104, 10, PI * 1.56, PI, true); g.fill(); g.beginPath(); g.arc(268, 104, 19, PI * 1.72, TAU); g.arc(268, 104, 10, TAU, PI * 1.72, true); g.fill();
    const gg = g.createLinearGradient(0, 174, 0, 384); gg.addColorStop(0, lit([0.3, 0.24, 0.24], 0.5)); gg.addColorStop(1, lit([0.4, 0.34, 0.24], 0.7)); g.fillStyle = gg; g.beginPath(); g.moveTo(-10, 384); g.lineTo(-10, 180); for (let x = -10; x <= 522; x += 10) g.lineTo(x, 175 + 3 * C.fbm1(x * 0.02, 9, 2)); g.lineTo(522, 384); g.closePath(); g.fill();
    /* gulvet: heller i ringer, sett flatt; fugene som ringer og stråler */
    g.fillStyle = lit([0.42, 0.41, 0.42], 0.7); g.beginPath(); g.ellipse(300, 266, 258, 78, 0, 0, TAU); g.fill(); g.strokeStyle = lit([0.18, 0.19, 0.15], 0.35); g.lineWidth = 1.2; for (const k of [0.2, 0.4, 0.6, 0.8]) { g.beginPath(); g.ellipse(300, 266, 258 * k, 78 * k, 0, 0, TAU); g.stroke(); }
    g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + 0.1; g.moveTo(300 + 258 * 0.2 * cos(a), 266 + 78 * 0.2 * sin(a)); g.lineTo(300 + 258 * cos(a), 266 + 78 * sin(a)); } g.stroke();
    /* de lange skyggene i skumringen: to striper som samles mot porten */
    if (L.ldK > 0.05 && back) { g.fillStyle = hx(cmul(L.shC, [1, 1, 1], 0.5)); g.globalAlpha = 0.5 * L.ldK; for (const [x0, w] of [[250, 46], [470, 50]]) { g.beginPath(); g.moveTo(x0 - w, 384); g.lineTo(x0 + w, 384); g.lineTo(GX + (x0 - GX) * 0.12 + 3, 178); g.lineTo(GX + (x0 - GX) * 0.12 - 3, 178); g.closePath(); g.fill(); } g.globalAlpha = 1; }
    if (!back && L.wr[3] > 0.05) C.blob(azx(L.sB > 0.5 ? L.sAz : L.mAz) + 20, 236, 130, hx(L.keyC), 0.22 * L.wr[3] * L.keyK, 1, 0.3);   /* lyset bakfra speiler seg i hellene */
    /* bautaene og vardene, og gresset langs kanten som går i vinden */
    g.fillStyle = lit([0.3, 0.29, 0.31], back ? 0.7 : 0.12); for (const [x, y, w, h] of [[207, 177, 9, 72], [470, 180, 10, 76], [292, 186, 8, 16], [277, 177, 6, 11]]) { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * 0.6, y - h); g.lineTo(x + w * 0.5, y - h * 0.94); g.lineTo(x + w, y); g.closePath(); g.fill(); }
    g.strokeStyle = lit([0.5, 0.42, 0.22], back ? 0.8 : 0.3); g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 150; i++) { const x = rnd(i, 71) * 512, y = 176 + rnd(i, 72) * 6, w = sin(t * 1.6 + x * 0.05) * 2.5 * (0.4 + L.wind) + 1.5 * (0.4 + L.wind); g.moveTo(x, y); g.lineTo(x + w, y - 5 - 7 * rnd(i, 73)); } g.stroke();
    if (L.tp > 0.02) C.fogBand(182, { h: 30, n: 7, seed: 11, col: hx(cmix(L.tpD, L.tpC, 0.6)), a: min(0.8, L.tp * 6), spd: 5 });
    dress2(S, L); post2(C.P, L); };
  /* Mellom de to: skodda som ligger over føttene til motstanderen (småtimene). */
  const mid2 = (V, S) => { const L = V.L; if (!L || L.tp < 0.02) return; const a = min(0.7, L.tp * 4.5) * (L.br == null ? 1 : 0.85 + 0.3 * L.br), col = hx(cmul(cmix(L.tpD, L.tpC, 0.55), cadd(L.shC, L.keyC, 0.5 * L.keyK), 1.5));
    C.fogBand(S.foe[1] + 6, { h: 22, n: 6, seed: 31, col, a: a * 0.6, spd: 4 }); };
  /* Foran figurene (ligger fast i bildet): skodde nær linsa, og for Mara mørket som presser på fra kantene. */
  const front2 = (V, S) => { const L = V.L; if (!L) return; const g = C.g;
    if (L.tp > 0.04) { const col = hx(cmul(cmix(L.tpD, L.tpC, 0.5), cadd(L.shC, L.keyC, 0.5 * L.keyK), 1.5)); C.fogBand(250, { h: 70, n: 5, seed: 41, col, a: min(0.34, L.tp * 2.2), spd: 7 }); }
    if (L.wd && L.act === 3) { const br = L.br || 0, a = 0.3 + 0.22 * br; for (let i = 0; i < 7; i++) { const s = i < 4 ? 0 : 1, y = s ? 30 + 80 * (i - 4) : 20 + 70 * i, r = 90 + 30 * sin(S.t * 0.21 + i * 1.7); C.blob(s ? 512 + 26 - 34 * br : -26 + 34 * br, y + 10 * sin(S.t * 0.17 + i), r, '#06041a', a, 0, 1.25); } C.blob(256, -30 + 14 * br, 300, '#06041a', a * 0.8, 0, 0.3); } };
  for (const k in VAR) { const V = VAR[k]; ARENA.def(k, { yh: 150, use: [], pose: { cz: 1.1, k: 1, km: 1.9 }, scene: S => scene2(V, S), mid: S => mid2(V, S), front: S => front2(V, S), ev: {} }); }
  if (!X || !X.arena || !X.fx || !K3 || !K3.shader) return;

  /* ================= Stedet i 3D ================= */
  const K = K3, CO = K.GLSL.COMMON;
  /* Himmelen og det fjerne (én kule rundt kameraet): himmelen etter klokka, stjernene, Melkeveien, nordlyset, månen med fase og hav, sola, skyene, tre fjellrygger med
     snø og det siste lyset, dalen med fjorden som speiler himmelen, og tåkehavet som fyller dalen og stiger. Alt er retninger (az = mot høyre fra øst, el = opp). */
  const FS_SKY = `varying vec3 vW; uniform sampler2D uTex;
uniform vec3 uZen, uMid, uHor, uBand, uGlC, uMoon, uMnC, uSunD, uSnC, uClL, uClD, uRdg, uHz, uAlpC, uVal, uSeaC, uSeaD;
uniform vec4 uSk, uGl, uMn, uSn, uCl, uAlp, uFj, uSea; uniform float uNt;
${CO}
vec3 skyGrad(float az, float el){ float e = max(el, 0.); vec3 c = mix(uHor, uMid, smoothstep(0., .11, e)); c = mix(c, uZen, smoothstep(.07, .42, e));
  c = mix(c, uBand, uSk.x * exp(-pow((e - .085) / .045, 2.))); float ga = (az - uGl.x) / uGl.y; c += uGlC * uGl.w * exp(-ga * ga) * exp(-e / uGl.z); return c; }
float stars(vec2 uv){ float s = 0.; for (int k = 0; k < 2; k++) { float sc = k == 0 ? 24. : 58., dens = k == 0 ? .42 : .30; vec2 p = uv * sc + float(k) * 17.3, i = floor(p), f = fract(p) - .5; float h = h21(i + .37);
    if (h < dens) { vec2 o = (h22(i + 7.3) - .5) * .72; float m = pow(h / dens, 5.), r = k == 0 ? mix(.055, .135, m) : mix(.075, .12, m), d = length(f - o), tw = 1. - .3 * m * (.5 + .5 * sin(uTime * (1.1 + 2.3 * h21(i + 3.1)) + h * 43.));
      s += ((1. - smoothstep(r * .3, r, d)) * (k == 0 ? .46 + .54 * m : .24 + .26 * m) + exp(-d * d / (r * r * 5.)) * .22 * m) * tw; } } return s; }
float prof(float az, float sc, float sd){ return texture2D(uTex, vec2(az * sc + sd, sd * .37 + .11)).r * .62 + texture2D(uTex, vec2(az * sc * 2.7 + sd * 1.3, .53)).g * .28 + texture2D(uTex, vec2(az * sc * 7.3, sd)).b * .10; }
void main(){ vec3 d = normalize(vW - cameraPosition); float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z); vec3 col = skyGrad(az, el);
  /* månen: skiva med fase (den lyse siden ned mot venstre, dit sola står under horisonten), hav og randmørkning; ringen rundt */
  float md = acos(clamp(dot(d, uMoon), -1., 1.)), mr = uMn.x, disc = 0.; vec3 mcol = vec3(0.);
  if (uMn.y > .002 && md < mr * 1.05) { vec3 rt = normalize(cross(uMoon, vec3(0., 1., 0.))), up = cross(rt, uMoon); vec2 p = vec2(dot(d, rt), dot(d, up)) / mr; float rr = dot(p, p), nz = sqrt(max(1. - rr, 0.));
    float lit = smoothstep(-.04, .10, dot(vec3(p, nz), normalize(vec3(-.78 * sin(uMn.w), -.62 * sin(uMn.w), cos(uMn.w)))));
    float ma = texture2D(uTex, p * .21 + vec2(.42, .17)).r, mb = texture2D(uTex, p * .6 + .3).g, alb = mix(.56, 1., smoothstep(.36, .62, ma * .75 + mb * .25)) * (.78 + .22 * nz);
    disc = (1. - smoothstep(.93, 1., sqrt(rr))) * lit; mcol = uMnC * alb * uMn.y; }
  /* stjernene, Melkeveien og nordlyset (bak skyene) */
  float e0 = max(el, 0.), ext = smoothstep(.005, .10, e0) * (1. - disc) * (1. - .7 * uMn.y * uMn.z * exp(-md / (mr * 2.5 + .1)));
  if (uSk.y > .004) { vec2 su = vec2(az + uNt * .09, el + uNt * .05); col += vec3(.86, .92, 1.) * stars(su) * uSk.y * ext;
    vec2 q = vec2(az - .05, el - .11); q = vec2(q.x * .82 + q.y * .57, -q.x * .57 + q.y * .82); float mwn = texture2D(uTex, q * vec2(.9, 2.2) + .3).r, mwd = texture2D(uTex, q * vec2(2.3, 5.) + .7).g;
    col += vec3(.50, .58, .85) * uSk.z * uSk.y * ext * exp(-pow(q.y / .085, 2.)) * (.10 + .30 * smoothstep(.35, .8, mwn)) * (.5 + .5 * smoothstep(.3, .6, mwd)); }
  if (uSk.w > .004) { float ax = az * 2.4 + .9, t = uTime * .05, w1 = texture2D(uTex, vec2(ax * .21 + t * .3, .31 + t * .11)).r, eb = .075 + .07 * w1 + .012 * sin(ax * 5. + uTime * .23), up = el - eb;
    float ray = texture2D(uTex, vec2(ax * 1.9 + w1 * .35 - t * .5, .62)).b, cur = smoothstep(-.006, .004, up) * exp(-max(up, 0.) * mix(9., 20., ray));
    float msk = (1. - smoothstep(-.3, .26, az)) * (.45 + .55 * smoothstep(.3, .7, texture2D(uTex, vec2(ax * .13 - t * .2, .8)).g));
    col += mix(vec3(.22, .95, .52), vec3(.42, .34, .95), smoothstep(0., .1, up)) * cur * msk * uSk.w * (.22 + .5 * ray) * (1. - disc); }
  /* sola (foran, ved daggry): skiva og skjæret rundt */
  float sd = acos(clamp(dot(d, uSunD), -1., 1.)), sr = uSn.x; col += uSnC * uSn.z * (exp(-sd / (sr * 1.6)) * .42 + exp(-sd / .16) * .16 + exp(-sd / .5) * .05);
  col = mix(col, mix(uSnC, vec3(1., .98, .9), .45) * uSn.y, (1. - smoothstep(sr * .8, sr, sd)) * step(.002, uSn.y));
  /* skyene: et lavt dekke i bånd, lyst nedenfra når sola står under horisonten */
  float cu = az * 1.05 + uCl.y, n1 = texture2D(uTex, vec2(cu * .33, el * 2.1 + .13)).r, n2 = texture2D(uTex, vec2(cu * 1.07 + n1 * .21, el * 6.3 + uCl.y * .4)).g, n3 = texture2D(uTex, vec2(cu * 2.9, el * 14.)).b;
  float cl = smoothstep(.50, .72, n1 * .68 + n2 * .40 + (uCl.x - .5) * .5) * exp(-pow((el - uCl.w) / .075, 2.)) * smoothstep(.0, .03, el) * step(.002, uCl.x);
  col = mix(col, mix(uClD, uClL, clamp(.35 + 1.6 * (n2 - .5) - (el - uCl.w) * 6., 0., 1.) * uCl.z) * (.92 + .16 * n3), cl * .88);
  /* månen står foran skyene (de demper den litt), og er aldri mørkere enn himmelen bak (en blek dagmåne) */
  if (uMn.y > .002) { col += uMnC * uMn.z * uMn.y * (exp(-md / (mr * .5 + .01)) * .40 + exp(-md / (mr * 2.2 + .06)) * .20) * (1. - .4 * cl); col = mix(col, max(mcol, col + mcol * .3), disc * (1. - .45 * cl)); }
  /* fjellene: tre rygger med skaret mot porten; snø og det siste lyset på de bakerste */
  float pass = 1. - .72 * exp(-pow((az - ${GATE.toFixed(4)}) / .075, 2.)), h1 = (.018 + .075 * (prof(az, .55, .21) - .25)) * pass, h2 = .004 + .042 * (prof(az, .9, .63) - .3), h3 = -.035 + .05 * (prof(az, 1.4, .87) - .3);
  float nA = texture2D(uTex, vec2(az * 3.1, el * 30.)).g, nB = texture2D(uTex, vec2(az * 4.1 + .3, el * 22.)).r, sn = smoothstep(.028, .046, el + .018 * (nA - .5));
  vec3 c1 = mix(uRdg, uHz, .72); c1 = mix(c1, mix(uHz, vec3(1.), .22), sn * .55); c1 += uAlpC * uAlp.x * smoothstep(uAlp.w - .006, uAlp.w + .008, el) * (.45 + .55 * nB) * (.5 + .7 * sn);
  col = mix(col, c1, 1. - smoothstep(h1 - .0012, h1 + .0012, el));
  vec3 c2 = mix(uRdg, uHz, .45) + uAlpC * uAlp.x * .45 * smoothstep(uAlp.w - .004, uAlp.w + .01, el) * nB; col = mix(col, c2, 1. - smoothstep(h2 - .0012, h2 + .0012, el));
  /* dalen og fjorden */
  if (el < h2) { vec3 vc = mix(uVal, uHz, exp(el * 22.) * .75); float ce = -.011 - .006 * sin(az * 2.3 + 1.), wf = (.0052 + .003 * cos(az * 1.7)) * (1. - smoothstep(.25, .62, abs(az - .02)));
    float wat = 1. - smoothstep(wf - .0012, wf + .0012, abs(el - ce)); vec3 rf = skyGrad(az, .03 + (ce - el) * 6. + .03);
    float gz = (az - uFj.z) / .035, gli = exp(-gz * gz) * uFj.y * (.45 + .55 * texture2D(uTex, vec2(az * 9., el * 90. + uTime * .05)).b);
    vc = mix(vc, mix(uVal * .6, rf, uFj.x) + uFj.w * vec3(1., .96, .9) * gli, wat); col = mix(col, vc, 1. - smoothstep(-.0012, .0012, el - min(h2, 0.))); }
  vec3 c3 = mix(uRdg, uHz, .16) * .9; col = mix(col, c3, 1. - smoothstep(h3 - .0015, h3 + .0015, el));
  /* tåkehavet */
  if (uSea.x > .004) { float dr = uSea.z, s1 = texture2D(uTex, vec2(az * .8 + dr, .27)).r, s2 = texture2D(uTex, vec2(az * 3. + dr * 1.7, el * 9. + .5)).g, top = mix(-.12, uSea.y, uSea.x) + .022 * (s1 - .5) + .008 * (s2 - .5);
    float b1 = texture2D(uTex, vec2(az * .55 + dr * .6, el * 1.4 + dr * .2)).r, b2 = texture2D(uTex, vec2(az * 1.3 - dr, el * 3.1 + .4)).g, m = (1. - smoothstep(top - .012, top + .014, el)) * min(1., uSea.x * 1.3);
    vec3 fc = mix(uSeaD, uSeaC, clamp(.42 + (b1 - .5) * .7 + (b2 - .5) * .35 + (el - top + .06) * 3., 0., 1.)) + uMnC * uSea.w * (exp(-md / .16) * .5 + exp(-md / .45) * .22);   /* månen bak tåka: et lyst felt uten skive */
    col = mix(col, fc, m); }
  vec3 hi = max(col - .7, 0.); col = col - hi + hi / (1. + hi * 2.2);   /* det lyseste rundes av i stedet for å klippes til hvitt */
  gl_FragColor = vec4(min(col, vec3(1.)), 1.); }`;
  const VS_W = `varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
  /* Skyggene på bakken: lange striper fra bautaene, vardene og de to figurene (uOc: x, z, radius, høyde) bort fra lyset (uLd: retningen, lengde per høyde, styrke),
     og skyggene av skyene som driver (uCs). 1 = i lyset. */
  const SHD = `uniform vec4 uOc[7], uLd, uCs, uWr; uniform float uTermY;
float occSh(vec2 p){ float s = 0.; for (int i = 0; i < 7; i++) { vec2 q = p - uOc[i].xy; float al = dot(q, uLd.xy), ac = abs(dot(q, vec2(-uLd.y, uLd.x))), L = uOc[i].w * uLd.z, w = uOc[i].z, so = .12 + max(al, 0.) * .02;
    s = max(s, smoothstep(-w, w * .4, al) * (1. - smoothstep(L * .75, L, al)) * (1. - smoothstep(w - so, w + so, ac))); } return s * uLd.w; }
float sunSh(vec2 p){ return (1. - occSh(p)) * mix(1., smoothstep(.30, .62, texture2D(uTex, p * .0045 + uCs.xy).r * .65 + texture2D(uTex, p * .012 + uCs.xy * 2.1).g * .35), uCs.z); }`;
  /* Bakken: lyng, tørt gress, mose og berg, stien til porten, og det runde gulvet av heller i ringer (noen mangler, og det gror i fugene). */
  const FS_GND = `varying vec3 vW, vN; uniform sampler2D uTex; uniform vec4 uFl, uPa, uPb;
${CO}
${SHD}
float segD(vec2 p, vec2 a, vec2 b){ vec2 ab = b - a; return length(p - a - ab * clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.)); }
void main(){ vec2 p = vW.xz; float n1 = texture2D(uTex, p * .021).r, n2 = texture2D(uTex, p * .083 + .3).g, n3 = texture2D(uTex, p * .37).b, n4 = texture2D(uTex, p * .009 + .6).a;
  vec3 hea = mix(vec3(.20, .15, .19), vec3(.34, .22, .30), n2), grs = mix(vec3(.36, .33, .17), vec3(.56, .48, .25), n3), mos = mix(vec3(.17, .23, .11), vec3(.28, .34, .15), n2);
  vec3 alb = mix(hea, grs, smoothstep(.42, .62, n1 + .25 * (n3 - .5))); alb = mix(alb, mos, smoothstep(.55, .75, n4) * .7); alb = mix(alb, vec3(.30, .28, .27) * (.8 + .4 * n3), smoothstep(.72, .86, n2 * .6 + n1 * .5) * .8);
  float dp = min(min(segD(p, uPa.xy, uPa.zw), segD(p, uPa.zw, uPb.xy)), segD(p, uPb.xy, uPb.zw)) + (n2 - .5) * 1.6 - 1.5; alb = mix(alb, mix(vec3(.34, .29, .23), vec3(.47, .41, .33), n3), (1. - smoothstep(0., 1.2, dp)) * .85);
  vec2 fq = p - uFl.xy; float r = length(fq), fl = 1. - smoothstep(uFl.z - .5, uFl.z + .5, r + (n2 - .5) * 2.2), gloss = 0.;
  if (fl > .001) { float RW = 3.3, ri = floor(r / RW), fr = fract(r / RW), cnt = ri < .5 ? 1. : 5. + ri * 5., an = atan(fq.y, fq.x) / 6.2832 + .5 + ri * .137, ci = floor(an * cnt), fa = fract(an * cnt);
    float dr = min(fr, 1. - fr) * RW, da = ri < .5 ? 9. : min(fa, 1. - fa) * 6.2832 * r / cnt, id = h21(vec2(ri * 7.1 + 3., ci * 3.7 + ri)), joint = 1. - smoothstep(.05, .17, min(dr, da) + (n3 - .5) * .07);
    vec3 st = mix(vec3(.40, .39, .40), vec3(.58, .56, .54), id) * (.82 + .30 * n3); st = mix(st, vec3(.27, .26, .29), smoothstep(.6, .8, n2) * .5); st = mix(st, mos * .9, smoothstep(.35, .7, n2 + .3 * id - .2) * .35);
    float gone = step(.84, id) * step(1.5, ri); vec3 flc = mix(st, mix(vec3(.16, .17, .11), mos, n3) * .8, joint * .9); flc = mix(flc, alb, gone); alb = mix(alb, flc, fl); gloss = fl * (1. - gone) * (1. - joint); }
  float sh = sunSh(p), term = smoothstep(uTermY - .7, uTermY + .7, vW.y); vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float sp = pow(max(dot(normalize(N + vec3(n3 - .5, 0., n2 - .5) * .55), normalize(uKey + V)), 0.), 10.) * uWr.w * (.25 + .75 * gloss);
  vec3 col = alb * (uShC + uKeyC * (uWr.x + uWr.y * max(dot(N, uKey), 0.)) * sh * term) + uKeyC * sp * sh * term;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Gresset og lyngen: tuster som går i bølger i vinden (uWd), og en ring går gjennom dem når noen blir truffet (uGu). aP = (x, y, z, frø), aQ = (bredde, høyde). */
  const VS_GRS = `attribute vec4 aP; attribute vec2 aQ; varying vec3 vW; varying vec4 vI; uniform vec4 uWd, uGu[2];
uniform float uTime;
void main(){ float sd = aP.w, ya = sd * 6.2832, c = cos(ya), s = sin(ya); vec3 p = position; p.xz = mat2(c, -s, s, c) * p.xz * aQ.x; vec2 b = aP.xz; float h = position.y, H = aQ.y;
  float wv = sin(dot(b, uWd.xy) * .21 - uTime * 1.7 + sin(b.y * .09 + uTime * .23) * 2.) * .5 + .5, sw = sin(uTime * (1.4 + fract(sd * 3.)) + sd * 40.); vec2 bend = uWd.xy * uWd.z * (.30 + .9 * wv + .14 * sw);
  for (int i = 0; i < 2; i++) { vec2 q = b - uGu[i].xy; float r = length(q); bend += q / max(r, .01) * uGu[i].w * exp(-pow((r - uGu[i].z) / (2.5 + r * .06), 2.)); }
  vec3 w = aP.xyz + p * vec3(1., H, 1.) + vec3(bend.x, -dot(bend, bend) * .3, bend.y) * h * h * H; vW = w; vI = vec4(h, sd, wv, aQ.x); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
  const FS_GRS = `varying vec3 vW; varying vec4 vI; uniform sampler2D uTex;
${CO}
${SHD}
void main(){ float h = vI.x, sd = vI.y, kd = fract(sd * 7.3);
  vec3 a0 = kd < .55 ? mix(vec3(.36, .32, .16), vec3(.72, .62, .32), smoothstep(0., .9, h)) : kd < .85 ? mix(vec3(.26, .19, .24), vec3(.52, .33, .46), smoothstep(.2, 1., h)) : mix(vec3(.20, .26, .12), vec3(.38, .46, .20), h); a0 *= .8 + .35 * fract(sd * 9.1);
  float sh = sunSh(vW.xz), term = smoothstep(uTermY - .7, uTermY + .7, vW.y); vec3 V = normalize(vW - cameraPosition);
  vec3 col = a0 * (uShC * (.55 + .45 * h) + uKeyC * (uWr.x + uWr.y * .5) * (.6 + .3 * vI.z) * sh * term) + a0 * uKeyC * pow(max(dot(V, uKey), 0.), 4.) * h * h * uWr.z * 1.6 * sh;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Steinen (bautaene, vardene, porten): grått berg med lav og mose på toppen. Lyset har en grense i høyden (uTermY: det siste lyset klatrer), og en kant mot lyset bak. */
  const FS_ROCK = `varying vec3 vW, vN; uniform sampler2D uTex; uniform float uTermY;
${CO}
void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float n1 = texture2D(uTex, vW.xz * .13 + vW.y * .21).g, n2 = texture2D(uTex, vec2(vW.x + vW.z, vW.y * 1.7) * .31).b, n3 = texture2D(uTex, vec2(vW.x - vW.z, vW.y) * .07).r;
  vec3 alb = mix(vec3(.30, .29, .31), vec3(.50, .48, .47), n1) * (.8 + .4 * n2); alb = mix(alb, vec3(.44, .42, .30), smoothstep(.55, .75, n3) * .5); alb = mix(alb, vec3(.20, .26, .12), smoothstep(.5, .9, N.y) * smoothstep(.35, .6, n1) * .7);
  float term = smoothstep(uTermY - .7, uTermY + .7, vW.y); vec3 V = normalize(cameraPosition - vW); float rim = pow(1. - max(dot(N, V), 0.), 3.) * max(dot(-V, uKey) * .6 + .4, 0.);
  vec3 col = alb * (uShC * (.75 + .25 * N.y) + uKeyC * max(dot(N, uKey), 0.) * 1.15 * term) + alb * uKeyC * rim * uRimK * term;
  gl_FragColor = vec4(mix(col, uFogC, fogK(vW)), 1.); }`;
  /* Det som går i skodda: kronhjorten (uCr.y = 0) eller mara, en tung mørk hest (1), som en silhuett bygget av avstandsfelt, med ordentlig anatomi (bog, manke, kryss,
     albue, forkne, hase, kode og hov) og bein som settes i bakken med to knokler hver. uCr = (gangfasen i steg, arten, hodet: −1 beiter … 1 løftet, alfa),
     uCw = (hvor mye den går, tida, det bleke øyet, pusten), uCs = (bakbeinet på den andre sida trer opp når dyret stanser: hvor langt, og løftet). */
  const VS_CR = `varying vec2 vQ; varying vec3 vW; void main(){ vQ = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const CREA = `uniform vec4 uCr, uCw; uniform vec3 uCrC, uEyeC, uRimD, uRimL; uniform vec2 uCs; vec2 gEye, gMz, gHv;
#define CRX0 -1.6
#define CRX1 2.0
#define CRY0 -.1
#define CRY1 3.5
float cap(vec2 p, vec2 a, vec2 b, float ra, float rb){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(ra, rb, h); }
float ell(vec2 p, vec2 c, vec2 r, float an){ vec2 q = p - c; float cs = cos(an), sn = sin(an); q = vec2(cs * q.x + sn * q.y, cs * q.y - sn * q.x); float k0 = length(q / r), k1 = length(q / (r * r)); return k0 * (k0 - 1.) / max(k1, 1e-3); }
float smn(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
vec2 dir(float a){ return vec2(cos(a), sin(a)); }
/* to knokler fra A til B (B trekkes inn hvis den er utenfor rekkevidde); svaret er leddet, som bøyer til sida s */
vec2 ik(vec2 A, inout vec2 B, float a, float b, float s){ vec2 d = B - A; float L = length(d), m = a + b - .003; if (L > m) { B = A + d * (m / L); d = B - A; L = m; }
  float x = (a * a - b * b + L * L) / (2. * L), h = sqrt(max(a * a - x * x, 0.)); vec2 n = d / L; return A + n * x + s * h * vec2(-n.y, n.x); }
/* ett bein i skrittgangen: u = beinets fase (0–1), dt = andelen av steget foten står i bakken. x = foten foran (1) eller bak (−1) festet, y = løftet.
   Svingen starter og lander med bakkens fart (Hermite), så foten ikke rykker idet den letter og settes ned */
vec2 gait(float u, float dt){ if (u < dt) return vec2(1. - 2. * u / dt, 0.); float v = (u - dt) / (1. - dt), m = -2. * (1. - dt) / dt, v2 = v * v, v3 = v2 * v;
  return vec2(-(2. * v3 - 3. * v2 + 1.) + (v3 - 2. * v2 + v) * m + (3. * v2 - 2. * v3) + (v3 - v2) * m, pow(max(sin(3.14159 * v), 0.), 1.25)); }
/* et bein fra roten R (albuen, eller kneet oppe ved flanken) til kodeleddet F: la og lb er knoklene, sd veien leddet bøyer (1 fram: forkneet, −1 bak: hasen),
   th = (tykkelsen øverst, ved leddet, pipa, hovens lengde), lf = løftet (tåa henger i lufta), fz = hovskjegget. x = beinet, y = håret */
vec2 leg(vec2 p, vec2 R, vec2 F, float la, float lb, float sd, vec4 th, float lf, float fz){ vec2 J = ik(R, F, la, lb, sd);
  float d = cap(p, R, J, th.x, th.y); d = smn(d, length(p - J + vec2(.014 * sd, 0.)) - th.y * 1.08, .03); d = smn(d, cap(p, J, F, th.z * 1.1, th.z), .02); d = smn(d, length(p - F) - th.z * 1.22, .02);
  vec2 hd = normalize(vec2(.7 - 1.3 * lf, -1.)), T = F + hd * th.w; d = min(d, max(cap(p, F, T, th.z * 1.02, th.z * 1.55), -p.y));
  float h = fz > 0. ? max(cap(p, F + vec2(-.012, .07), F + vec2(-.05 - .05 * lf, -.10), .042 * fz, .085 * fz), -p.y) : 1e3; return vec2(d, h); }

/* MARA: en tung hest sett fra siden, nesa mot +x, bakken i y = 0 og manken i 1,5. ph = gangfasen (steg), wk = hvor mye den går (0 står), lk = hodet (−1 beiter, 0 rolig, 1 løftet), t = tida.
   x = kroppen og beina på vår side, y = beina på den andre sida, z = håret (man, pannelugg, hale, hovskjegg) */
vec3 mare(vec2 p, float ph, float wk, float lk, float t){ const float DT = .75, A = .36;
  float br = sin(t * 1.3), w2 = ph * 12.5664; p.y -= wk * .012 * sin(w2 + 1.);
  float d = ell(p, vec2(.17, 1.125), vec2(.53, .325 + .006 * br), -.09);                                   /* brystkassa og buken */
  d = smn(d, ell(p, vec2(-.42, 1.18), vec2(.345, .31), .3), .17);                                        /* krysset */
  d = smn(d, length(p - vec2(.555, 1.15)) - .235, .12);                                                    /* bogen og brystet */
  d = smn(d, ell(p, vec2(.34, 1.43), vec2(.21, .10), -.14), .09);                                         /* manken */
  /* halsen og hodet */
  float lo = clamp(-lk, 0., 1.), hi = clamp(lk, 0., 1.), nod = wk * sin(w2 + 2.4);
  float na = mix(mix(.70, -.80, lo), 1.02, hi) + .045 * nod + .012 * br, nl = mix(.80, .93, lo), ha = mix(mix(-.98, -1.36, lo), -.66, hi) + .03 * nod;
  vec2 N0 = vec2(.50, 1.27), nd = dir(na), nn = vec2(-nd.y, nd.x), P = N0 + nd * nl, hv = dir(ha), hn = vec2(hv.y, -hv.x);
  d = smn(d, cap(p, N0, P - nd * .06, .275, .125), .10); d = smn(d, cap(p, mix(N0, P, .28) + nn * .06, mix(N0, P, .74) + nn * .05, .21, .145), .07);
  float dh = length(p - (P + hv * .17 + hn * .07)) - .142; dh = smn(dh, cap(p, P + hv * .05 - hn * .005, P + hv * .54 + hn * .0, .125, .066), .075); dh = smn(dh, cap(p, P + hv * .53 + hn * .022, P + hv * .60 + hn * .03, .074, .07), .03);
  d = smn(d, dh, .05); gEye = P + hv * .2 - hn * .04; gMz = P + hv * .66 + hn * .0; gHv = hv;
  float fl = .25 * smoothstep(.93, 1., sin(t * .37 + 1.)) * sin(t * 9.);                                  /* øret som slår */
  vec2 Pe = P - hv * .045 - hn * .095; float ea = atan(-hn.y, -hn.x) + .3; d = min(d, cap(p, Pe, Pe + dir(ea + fl) * .15, .05, .012)); d = min(d, cap(p, Pe + hv * .07 + hn * .0, Pe + hv * .07 + dir(ea - .42) * .14, .046, .012));
  /* håret: mana som en ragget kam langs nakken, luggen, og halen */
  float h = cap(p, P - hn * .10 + hv * .06, P + hv * .25 - hn * .108, .035, .02);
  for (int i = 0; i < 9; i++) { float fi = float(i), k = (fi + .3) / 9., r = mix(.14, .25, k); vec2 c = mix(P - nd * .04, vec2(.36, 1.43), k) + nn * (r - .05) * mix(1., .5, k * k);
    float sw = .10 * sin(t * .9 - fi * .6) + .1 * nod; h = min(h, cap(p, c, c + dir(mix(na, .7, .5 * lo) + 2.72 + sw * .6 + .12 * sin(fi * 2.3)) * mix(.12, .19, fract(fi * .618 + .3)) * (1. - .4 * lo), .066, .028)); }
  float sw = wk * sin(w2 + .5);
  vec2 D = vec2(-.66, 1.33), T0 = D; float r0 = .055;
  for (int i = 1; i <= 7; i++) { float k = float(i) / 7., swk = k * k * (.07 * sin(t * .8 - k * 2.2) + .08 * sw); vec2 T1 = D + vec2(-.25 * sin(min(k * 3.2, 1.5708)) + .10 * k * k - .05 * sin(k * 6.) * k + swk, .03 * sin(k * 9.4) * (1. - k) - 1.16 * k * (.45 + .55 * k)); float r1 = mix(.055, .125, smoothstep(0., .45, k)) * (1. - smoothstep(.5, 1.05, k) * .9);
    h = min(h, cap(p, T0, T1, r0, r1)); T0 = T1; r0 = r1; }
  /* beina: venstre bak, venstre foran, høyre bak, høyre foran, et kvart steg etter hverandre (skrittgang) */
  float d2 = 1e3; for (int i = 0; i < 4; i++) { float fi = float(i), fr = mod(fi, 2.), oth = step(1.5, fi); vec2 g = gait(fract(ph + fi * .25), DT) * wk; if (i == 2) g += vec2(uCs.x * 1.12, uCs.y); float s = g.x * A, so = mix(0., mix(.105, -.085, fr), oth) * (1. - wk); vec2 q;
    if (fr > .5) { vec2 R = vec2(.43 + .4 * s + so * .3, .855 - .05 * s * s), F = vec2(.45 + s + so, .125 + .16 * g.y); q = leg(p, R, F, .377, .353, 1., vec4(.108, .068, .052, .11), g.y, 1.); q.x = smn(q.x, cap(p, vec2(.52, 1.13), R, .22, .125), .06); }
    else { vec2 R = vec2(-.35 + .38 * s + so * .3, .90 - .03 * s * s), F = vec2(-.62 + s + so, .14 + .13 * g.y); q = leg(p, R, F, .45, .42, -1., vec4(.145, .072, .055, .11), g.y, 1.); q.x = smn(q.x, cap(p, vec2(-.47, 1.15), R, .27, .16), .06); }
    if (oth > .5) d2 = min(d2, q.x); else d = smn(d, q.x, .03); h = min(h, q.y); }
  return vec3(d, d2, h); }

/* HJORTEN: en kronhjort sett fra siden, som mara: slankere, lange tynne bein, halsen reist, store ører og et gevir med øyentagg, istagg, mellomtagg og krone.
   Geviret på den andre sida ligger i y, så de to leses hver for seg */
float antler(vec2 p, vec2 B, vec2 v, vec2 u, float k){ vec2 b1 = B + (v * -.17 + u * .19) * k, b2 = B + (v * -.31 + u * .45) * k, b3 = B + (v * -.31 + u * .74) * k, b4 = B + (v * -.17 + u * .99) * k;
  float d = min(min(cap(p, B, b1, .03, .026), cap(p, b1, b2, .026, .022)), min(cap(p, b2, b3, .022, .018), cap(p, b3, b4, .018, .007)));
  vec2 t0 = B + (v * -.03 + u * .04) * k, t1 = B + (v * .17 + u * .07) * k; d = min(d, min(cap(p, t0, t1, .021, .015), cap(p, t1, B + (v * .25 + u * .2) * k, .015, .005)));   /* øyentaggen */
  d = min(d, min(cap(p, b1, b1 + (v * .16 + u * .05) * k, .018, .012), cap(p, b1 + (v * .16 + u * .05) * k, b1 + (v * .23 + u * .19) * k, .012, .005)));                      /* istaggen */
  d = min(d, min(cap(p, b2, b2 + (v * .17 + u * .08) * k, .017, .011), cap(p, b2 + (v * .17 + u * .08) * k, b2 + (v * .23 + u * .24) * k, .011, .005)));                        /* mellomtaggen */
  d = min(d, cap(p, b3, b3 + (v * -.13 + u * .2) * k, .016, .005)); d = min(d, cap(p, mix(b3, b4, .3), mix(b3, b4, .3) + (v * .17 + u * .17) * k, .015, .005)); d = min(d, cap(p, mix(b3, b4, .7), mix(b3, b4, .7) + (v * .14 + u * .12) * k, .012, .005)); return d; }   /* krona */
vec3 stag(vec2 p, float ph, float wk, float lk, float t){ const float DT = .75, A = .34;
  float br = sin(t * 1.7), w2 = ph * 12.5664; p.y -= wk * .012 * sin(w2 + 1.);
  float d = ell(p, vec2(.15, 1.10), vec2(.50, .262 + .005 * br), -.05); d = smn(d, ell(p, vec2(-.40, 1.15), vec2(.31, .265), .25), .15); d = smn(d, length(p - vec2(.50, 1.13)) - .21, .10); d = smn(d, ell(p, vec2(.36, 1.35), vec2(.18, .075), -.1), .08);
  float lo = clamp(-lk, 0., 1.), hi = clamp(lk, 0., 1.), nod = wk * sin(w2 + 2.4);
  float nib = lo * lo * sin(t * 4.1) * (.5 + .5 * sin(t * .9)), na = mix(mix(.92, -.85, lo), 1.22, hi) + .06 * nod + .012 * nib, nl = mix(mix(.62, .88, lo), .68, hi), ha = mix(mix(-.5, -1.3, lo), -.22, hi) + .04 * nod + .05 * nib;
  vec2 N0 = vec2(.54, 1.26), nd = dir(na), nn = vec2(-nd.y, nd.x), P = N0 + nd * nl, hv = dir(ha), hn = vec2(hv.y, -hv.x);
  d = smn(d, cap(p, N0, P - nd * .05, .225, .115), .09); d = smn(d, cap(p, N0 + vec2(.11, -.10), P - nd * .15 - nn * .05, .17, .115), .06);   /* halsen, med ragget under */
  float dh = length(p - (P + hv * .11 + hn * .04)) - .108; dh = smn(dh, cap(p, P + hv * .03, P + hv * .36 + hn * .005, .096, .048), .05); dh = smn(dh, length(p - (P + hv * .39 + hn * .012)) - .05, .03);
  d = smn(d, dh, .04); gEye = P + hv * .14 - hn * .035; gMz = P + hv * .45; gHv = hv;
  float fl = .3 * smoothstep(.9, 1., sin(t * .43 + 2.)) * sin(t * 10.); vec2 Pe = P - hv * .07 - hn * .05; float ea = atan(-hn.y, -hn.x) + .85;
  d = min(d, cap(p, Pe, Pe + dir(ea + fl) * .19, .05, .012)); float d2 = cap(p, Pe + hv * .05, Pe + hv * .05 + dir(ea - .55) * .18, .045, .012);
  vec2 B = P + hv * .005 - hn * .085, au = dir(atan(-hn.y, -hn.x) + .08), av = vec2(au.y, -au.x); d = min(d, antler(p, B, av, au, 1.)); d2 = min(d2, antler(p, B + hv * .06, dir(atan(av.y, av.x) + .3), dir(atan(au.y, au.x) + .3), .96));
  float h = cap(p, vec2(-.685, 1.27), vec2(-.745, 1.12), .045, .02);
  for (int i = 0; i < 4; i++) { float fi = float(i), fr = mod(fi, 2.), oth = step(1.5, fi); vec2 g = gait(fract(ph + fi * .25), DT) * wk; if (i == 2) g += vec2(uCs.x * 1.12, uCs.y); float s = g.x * A, so = mix(0., mix(.09, -.075, fr), oth) * (1. - wk); vec2 q;
    if (fr > .5) { vec2 R = vec2(.40 + .4 * s + so * .3, .845 - .05 * s * s), F = vec2(.41 + s + so, .10 + .17 * g.y); q = leg(p, R, F, .388, .362, 1., vec4(.07, .04, .027, .072), g.y, 0.); q.x = smn(q.x, cap(p, vec2(.48, 1.12), R, .19, .085), .05); }
    else { vec2 R = vec2(-.33 + .38 * s + so * .3, .88 - .03 * s * s), F = vec2(-.58 + s + so, .105 + .14 * g.y); q = leg(p, R, F, .44, .42, -1., vec4(.105, .043, .029, .072), g.y, 0.); q.x = smn(q.x, cap(p, vec2(-.43, 1.12), R, .225, .115), .06); }
    if (oth > .5) d2 = min(d2, q.x); else d = smn(d, q.x, .03); }
  return vec3(d, d2, h); }

vec3 crea(vec2 p){ return uCr.y > .5 ? mare(p, fract(uCr.x), uCw.x, uCr.z, uCw.y) : stag(p, fract(uCr.x), uCw.x, uCr.z, uCw.y); }
/* fargen: silhuetten i to toner (det på den andre sida ligger litt inn i tåka), en smal lys rand mot lyset, det bleke øyet (uCw.z) som blunker, og pusten i kulda (uCw.w) */
vec4 creCol(vec2 p, vec3 fogC, float fg){ float aa = fwidth(p.y) * 1.2 + .004; if (p.y > (uCr.y > .5 ? 2.45 : 3.1) || p.y < -.04 || p.x < -1.3) return vec4(0.);   /* utenfor dyret: ingenting å regne */
  vec3 d = crea(p); float a1 = max(1. - smoothstep(-aa, aa, d.x), 1. - smoothstep(-aa * 1.5, aa * 2.5, d.z)), a2 = 1. - smoothstep(-aa, aa, d.y), a = max(a1, a2 * .9);
  float rim = 0., t = uCw.y; if (a1 > .003) { vec3 dr = crea(p + uRimD.xy * .055); rim = (smoothstep(0., .03, min(dr.x, dr.z)) * .85 + .15 * smoothstep(-.16, 0., min(d.x, d.z))) * uRimD.z * a1; }
  vec3 col = mix(mix(uCrC, fogC, .32), uCrC, a1); col = mix(col, uRimL, rim); col = mix(col, fogC, fg);
  vec2 e = p - gEye; float bl = 1. - smoothstep(.975, .995, sin(t * .83 + 1.3)), ey = (exp(-dot(e, e) / .0005) + .28 * exp(-dot(e, e) / .005)) * uCw.z * bl;
  float b = fract(t * .207 + .2), pf = uCw.w * smoothstep(0., .1, b) * (1. - b) * (1. - b); vec2 s0 = p - gMz - (gHv * .6 + vec2(.25, .5 * b)) * (.06 + .34 * b); float st = pf * exp(-dot(s0, s0) / (.004 + .05 * b * b)) * .5;
  col = mix(col, uEyeC, clamp(ey, 0., 1.)); vec4 o = vec4(col * a, a) * uCr.w; o += vec4(uEyeC * ey, ey) * uCr.w * (1. - a) * .9; o += vec4(uRimL * 1.3 * st, st) * uCr.w * (1. - o.a); return o; }`;
  const FS_CR = `varying vec2 vQ; varying vec3 vW;
${CO}
${CREA}
void main(){ vec4 c = creCol(vec2(mix(CRX0, CRX1, vQ.x), mix(CRY0, CRY1, vQ.y)), uFogC, fogK(vW) * .66); if (c.a < .004) discard; gl_FragColor = c; }`;
  /* Fuglene: en flokk små V-er som slår med vingene, langt borte. aS = (frø, plass på tvers, plass langs, høyde). uBd = (x, y, z, størrelse), uBv = (retning x, z, slag, alfa). */
  const VS_BD = `attribute vec4 aS; varying vec2 vQ; varying float vF; uniform vec4 uBd, uBv; uniform float uTime;
void main(){ vQ = position.xy; float sd = aS.x; vec3 c = uBd.xyz + vec3(uBv.x * aS.z - uBv.y * aS.y, aS.w + .8 * sin(uTime * .7 + sd * 20.), uBv.y * aS.z + uBv.x * aS.y); vF = sin(uTime * (5.2 + 1.6 * sd) * uBv.z + sd * 30.);
  vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * uBd.w * (.8 + .4 * sd); gl_Position = projectionMatrix * mv; }`;
  const FS_BD = `varying vec2 vQ; varying float vF; uniform vec4 uBv; uniform vec3 uBdC;
float sg(vec2 p, vec2 b){ float h = clamp(dot(p, b) / dot(b, b), 0., 1.); return length(p - b * h); }
void main(){ vec2 p = vQ; float w = .15 + .5 * vF, d = min(sg(p, vec2(-.95, w)), sg(p, vec2(.95, w))) - .13 * (1. - abs(p.x) * .75); float a = (1. - smoothstep(-.05, .05, d)) * uBv.w; if (a < .01) discard; gl_FragColor = vec4(uBdC * a, a); }`;

  /* ---------- Byggeklosser ---------- */
  /* Steinblokker samlet til én geometri: [midten, størrelsen, [rx, ry, rz]], hver dyttet litt ut av lodd med frøet. */
  const blocks = (T, L, seed) => { const P = [], N = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), c = new T.Vector3();
    L.forEach(([ct, sz, rot], i) => { const j = (a, k) => (rnd(i * 7 + a, seed) - 0.5) * k; e.set((rot ? rot[0] : 0) + j(1, 0.07), (rot ? rot[1] : 0) + j(2, 0.12), (rot ? rot[2] : 0) + j(3, 0.07), 'YXZ'); q.setFromEuler(e); c.set(ct[0] + j(4, 0.12), ct[1], ct[2] + j(5, 0.12)); m.compose(c, q, one);
      const g = new T.BoxGeometry(sz[0], sz[1], sz[2]).applyMatrix4(m).toNonIndexed(); for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); g.dispose(); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); return g; };
  /* En bauta: en høy, flat stein som smalner og er ujevn i kantene, med skrå topp. */
  const bauta = (T, w, h, d, seed) => { const g = new T.BoxGeometry(w, h, d, 3, 6, 2).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.round(x * 7.1) * 3 + Math.round(y * 5.3) * 7 + Math.round(z * 9.7) * 13, k = y / h;
      p.setXYZ(i, x * (1 - 0.34 * k * k) + (rnd(q, seed) - 0.5) * w * 0.2, y + (rnd(q, seed + 1) - 0.5) * h * 0.06 * k + (k > 0.99 ? x * 0.35 : 0), z * (1 - 0.3 * k) + (rnd(q, seed + 2) - 0.5) * d * 0.3); } g.computeVertexNormals(); return g; };
  const tuft = T => { const P = [], blade = (a, lean, hh) => { const c = cos(a), s = sin(a), q = [[-0.07, 0], [0.07, 0], [-0.05, 0.5 * hh], [0.05, 0.5 * hh], [0, hh]].map(v => [c * v[0] + s * lean * v[1] * v[1], v[1], -s * v[0] + c * lean * v[1] * v[1]]);
      for (const t of [[0, 1, 2], [2, 1, 3], [2, 3, 4]]) for (const i of t) P.push(q[i][0], q[i][1], q[i][2]); };
    blade(0, 0.12, 1); blade(2.1, 0.2, 0.82); blade(4.2, 0.16, 0.92); blade(1.1, 0.3, 0.6);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); return g; };
  const dirOf = (az, el) => [sin(az) * cos(el), sin(el), -cos(az) * cos(el)];

  const arena3 = V => ({ home: [0, 0, 0], foe: AIM, me: ME, models: [], edge: null, env: { rim: '#c8d8ff', glow: '#000000', fog: '#17234c', glowH: 1, ink: '#0c0c1c' },
    cam: () => ({ fv: CAM.fv, cp: CAM.cp.slice(), kq: CAM.kq, tg: CAM.tg.slice() }),
    place(K_, T) { const S = { scene: new T.Scene(), figs: [], T }, F = S.fx = X.fx.kit(T, S), V3 = (x, y, z) => new T.Vector3(x, y, z), V4 = (x, y, z, w) => new T.Vector4(x, y, z, w), uv = K.uv;
      const add = (m, ro) => { m.frustumCulled = false; if (ro != null) m.renderOrder = ro; S.scene.add(m); return m; };
      /* himmelen */
      const SU = S.SU = { uTex: F.U.uTex, uNt: uv(0) }; for (const k of ['uZen', 'uMid', 'uHor', 'uBand', 'uGlC', 'uMoon', 'uMnC', 'uSunD', 'uSnC', 'uClL', 'uClD', 'uRdg', 'uHz', 'uAlpC', 'uVal', 'uSeaC', 'uSeaD']) SU[k] = uv(V3(0, 0, 0)); for (const k of ['uSk', 'uGl', 'uMn', 'uSn', 'uCl', 'uAlp', 'uFj', 'uSea']) SU[k] = uv(V4(0, 0, 0, 0));
      S.sky = add(new T.Mesh(new T.SphereGeometry(800, 48, 28), K.shader(VS_W, FS_SKY, SU, { side: T.BackSide, depthTest: false, depthWrite: false })), -10);
      /* det som er felles for bakken, gresset og steinen: skyggene og lysets grense */
      const CU = S.CU = { uTex: F.U.uTex, uOc: uv([0, 1, 2, 3, 4, 5, 6].map(() => V4(0, 0, 0, 0))), uLd: uv(V4(0, -1, 1, 0)), uCs: uv(V4(0, 0, 0, 0)), uWr: uv(V4(0.5, 0.5, 0, 0)), uTermY: uv(-99) };
      /* bakken */
      { const g = new T.PlaneGeometry(460, 460, 150, 150).rotateX(-PI / 2).translate(0, 0, -70), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i))); g.computeVertexNormals();
        const pk = [KN[0] + 3, KN[1] + 44], pm = [P2[0] - 1.5, P2[1] - 9];
        S.gnd = add(new T.Mesh(g, K.shader(VS_W, FS_GND, Object.assign({ uFl: uv(V4(FL[0], FL[1], FL[2], 0)), uPa: uv(V4(FL[0] + 1.5, FL[1] - FL[2] + 1, P1[0] - 2.2, P1[1])), uPb: uv(V4(pm[0], pm[1], KN[0], KN[1] + 3)) }, CU)))); S.pk = pk; }
      /* bautaene, vardene og porten */
      S.rockM = K.shader(VS_W, FS_ROCK, { uTex: F.U.uTex, uTermY: CU.uTermY }, { side: T.DoubleSide });
      for (const [p, h, tilt, sd] of STONES) { const m = add(new T.Mesh(bauta(T, h * 0.34 + 0.5, h, h * 0.13 + 0.5, sd), S.rockM)); m.position.set(p[0], hgt(p[0], p[1]) - 0.3, p[1]); m.rotation.set(0.04 * (rnd(sd, 3) - 0.5), rnd(sd, 4) * 0.9 - 0.3, tilt); }
      { const L = [], cairn = (p, s, sd) => { const y0 = hgt(p[0], p[1]) - 0.1; let y = 0; for (let i = 0; i < 6; i++) { const w = s * (1.5 - i * 0.21), hh = s * (0.42 - i * 0.02); L.push([[p[0] + (rnd(i, sd) - 0.5) * 0.25 * s, y0 + y + hh / 2, p[1] + (rnd(i, sd + 1) - 0.5) * 0.25 * s], [w, hh, w * (0.8 + 0.3 * rnd(i, sd + 2))], [0, rnd(i, sd + 3) * 3, 0]]); y += hh * 0.92; } };
        cairn(P1, 1.05, 3); cairn(P2, 1.0, 17); for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.47 + rnd(i, 5) * 0.2, r = FL[2] + 0.4 + rnd(i, 6) * 0.8, x = FL[0] + cos(a + PI) * r, z = FL[1] + sin(a + PI) * r * 1; if (rnd(i, 7) < 0.25) continue; L.push([[x, 0.25, z], [1.5 + rnd(i, 8), 0.6 + 0.5 * rnd(i, 9), 1.1], [0, a, 0]]); }
        add(new T.Mesh(blocks(T, L, 5), S.rockM)); }
      { const L = [], gy = hgt(KN[0], KN[1]) - 0.6, W = 3.6, PW = 2.5, PH = 9.4, TH = 2.3, R = W + PW / 2;   /* porten: to stolper, en bue der noen steiner har falt, og murrester til sidene */
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) L.push([[s * R, gy + PH * (i + 0.5) / 5, 0], [PW * (1 - 0.03 * i), PH / 5 + 0.02, TH], null]);
        for (let i = 0; i < 9; i++) { if (i === 5 || i === 6) continue; const a = PI * (i + 0.5) / 9; L.push([[cos(a) * R, gy + PH + sin(a) * R * 0.92, 0], [1.95, PW * 0.9, TH * 0.96], [0, 0, a - PI / 2]]); }
        for (const [x, w, h] of [[-R - 3.4, 4.6, 6.2], [-R - 7.4, 3.8, 3.4], [-R - 10.6, 2.8, 1.6], [R + 3.2, 4.2, 4.4], [R + 6.6, 3.2, 2.2], [R + 1.6, 1.4, 8.2]]) L.push([[x, gy + h / 2, 0.1], [w, h, TH * 0.86], null]);
        for (let i = 0; i < 6; i++) L.push([[(rnd(i, 61) - 0.3) * 13, gy + 0.5, 2 + rnd(i, 62) * 3.5], [1.6 + rnd(i, 63), 1 + 0.6 * rnd(i, 64), 1.4], [rnd(i, 65), rnd(i, 66) * 3, rnd(i, 67) * 0.6]]);
        S.gate = add(new T.Mesh(blocks(T, L, 9), S.rockM)); S.gate.position.set(KN[0], 0, KN[1]); S.gate.rotation.y = 0.1; S.gy = gy; }
      /* gresset og lyngen: tette og små nær oss, større og glisnere langt unna; ikke på hellene (bare i sprekkene) eller på stien */
      { const A = [], Q = []; let n = 0; const NMAX = 6400, on = (x, z) => { const r = Math.hypot(x - FL[0], z - FL[1]); return r < FL[2] - 0.6 ? rnd(n, 91) < 0.05 : true; };
        for (let D = 5, r = 0; D < 190 && n < NMAX; r++) { const sp = 0.62 * (1 + D / 34), wd = 0.6 * (1 + D / 40), x1 = 10 + D * 0.56;
          for (let xs = -x1 + rnd(r, 1) * wd; xs < x1 && n < NMAX; xs += wd * (0.7 + 0.6 * rnd(n, 2))) { const x = CAM.cp[0] + xs + (rnd(n, 3) - 0.5) * 0.4, z = CAM.cp[2] - D + (rnd(n, 4) - 0.5) * sp; n++;
            if (!on(x, z)) continue; const y = hgt(x, z); if (y < -8.6) continue; const dz = Math.hypot(x - HC[0], z - HC[1]), brow = Math.exp(-Math.pow((dz - R0 - 3) / 6, 2));
            A.push(x, y - 0.05, z, rnd(n, 6)); Q.push(0.8 + D / 36, (0.6 + 0.6 * rnd(n, 5)) * (1 + D / 140) * (1 + 0.25 * brow)); }
          D += sp; }
        const g = tuft(T), cnt = A.length / 4; g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(new Float32Array(Q), 2)); g.instanceCount = cnt;
        S.GU = Object.assign({ uWd: uv(V4(0.95, 0.3, 0.3, 0)), uGu: uv([0, 1].map(() => V4(0, 0, 0, 0))) }, CU); S.grass = add(new T.Mesh(g, K.shader(VS_GRS, FS_GRS, S.GU, { side: T.DoubleSide }))); }
      /* det som går i skodda, og fuglene */
      S.CR = { uCr: uv(V4(0, 0, 0, 0)), uCw: uv(V4(0, 0, 0, 0)), uCs: uv(new T.Vector2(0, 0)), uCrC: uv(V3(0.02, 0.02, 0.05)), uEyeC: uv(V3(0.91, 0.86, 1)), uRimD: uv(V3(0.6, 0.8, 0)), uRimL: uv(V3(0.5, 0.55, 0.7)) };   /* flata under: dyrets midte (x = 0 i tegningen) ligger i origo, så det snur om seg selv */
      S.cre = add(new T.Mesh(new T.PlaneGeometry(1, 1).translate(0.5 - 1.6 / 3.6, 0.5, 0), K.shader(VS_CR, FS_CR, S.CR, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))), 5); S.cre.visible = false;
      { const NB = 11, g = new T.InstancedBufferGeometry(), A = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
        for (let i = 0; i < NB; i++) { const k = Math.ceil(i / 2), s = i % 2 ? 1 : -1; A.push(rnd(i, 81), s * k * 5.5 + (rnd(i, 82) - 0.5) * 3, -k * 6 + (rnd(i, 83) - 0.5) * 4, (rnd(i, 84) - 0.5) * 5); }
        g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = NB; S.BU = { uBd: uv(V4(0, 0, 0, 3)), uBv: uv(V4(-1, 0, 1, 0)), uBdC: uv(V3(0.05, 0.05, 0.08)) };
        S.birds = add(new T.Mesh(g, K.shader(VS_BD, FS_BD, S.BU, Object.assign(K.blend.soft(), { side: T.DoubleSide, depthTest: true }))), 6); S.birds.visible = false; }
      /* lufta: skodda som ligger over heia og i søkket, banker som driver, blader og frø i vinden, og støv i det lave lyset */
      S.tp = F.teppe({ y: -10, hoyde: 11, farge: '#c8ccd8', skygge: '#5a6078', a: 0, vind: [0.5, 0.16], frekv: 0.022, hull: 0.4, topp: 1.6, langt: 150 });
      S.bank = F.slor('skodde', { n: 16, seed: 5, midt: [4, 1.2, -26], boks: [150, 5, 70], str: [9, 17], liv: [11, 19], vind: [1.5, 0, 0.35], farge: '#c8ccd8', skygge: '#4a5270', a: 0, naer: [6, 20] });
      S.leaves = F.korn('blader', { n: 34, seed: 3, kilde: { p: [-40, 4, -6], r: [6, 4, 30], form: 'boks' }, fart: { dir: [1, 0.08, 0.15], v: [4, 9], spre: 0.35 }, liv: [7, 12], str: [0.1, 0.22], g: 0.45, gulv: 0.05, farger: ['#e8c070', '#b07a2c', '#7a4a20', '#2c1808'], vind: [2.6, 0, 0.7], t0: -40 });
      S.motes = F.korn('stov', { n: 80, seed: 7, kilde: { p: [0, 3.5, 4], r: [22, 3.5, 18], form: 'boks' }, str: [0.03, 0.07], farger: ['#fff2d0', '#f0c880', '#c89850', '#6a4a24'], a: 0, lys: 0.4, glo: 0.6, t0: -30 });
      return S; },
    dress(S, K_, T, fig, m) { S.mp = [m.x, m.z]; },
    state(S, t, o, st) { const F = S.fx, U = K.U(), SU = S.SU, CU = S.CU, c = CAM.cp, L = look(V, t), T2 = L.T; noShow();
      F.bilde(t); K.far(2000); S.sky.position.set(c[0], c[1], c[2]);
      const set3 = (u, a, k) => u.value.set(a[0] * (k == null ? 1 : k), a[1] * (k == null ? 1 : k), a[2] * (k == null ? 1 : k));
      /* himmelen */
      for (const [k, f] of [['uZen', 'zen'], ['uMid', 'mid'], ['uHor', 'hor'], ['uBand', 'band'], ['uGlC', 'gC'], ['uMnC', 'mC'], ['uSnC', 'sC'], ['uClL', 'clL'], ['uClD', 'clD'], ['uRdg', 'rdg'], ['uHz', 'hz'], ['uAlpC', 'alpC'], ['uVal', 'val'], ['uSeaC', 'seaC'], ['uSeaD', 'seaD']]) set3(SU[k], L[f]);
      const md = dirOf(L.mAz, L.mEl), sdr = dirOf(L.sAz, L.sEl), fogv = L.sea * (L.wd && L.act === 3 ? 1 : 0.6);
      SU.uMoon.value.set(md[0], md[1], md[2]); SU.uSunD.value.set(sdr[0], sdr[1], sdr[2]); SU.uNt.value = L.n; SU.uSk.value.set(L.bandK, L.star, L.mw, L.aur); SU.uGl.value.set(L.gAz, L.gW, L.gH, L.gK);
      SU.uMn.value.set(L.mR, L.mB, L.mH * (1 + 0.8 * fogv), 0.95); SU.uSn.value.set(0.03, L.sB, L.sG, 0); SU.uCl.value.set(L.cl, t * 0.0016, L.clK, L.clH); SU.uAlp.value.set(L.alpK, 0, 0, L.alpY);
      SU.uFj.value.set(L.fj, L.gl, L.sB > 0.5 ? L.sAz : L.mAz, L.gl > 0.01 ? 0.8 * (L.sB > 0.5 ? 1 : L.mB) : 0); SU.uSea.value.set(L.sea, L.seaT, t * 0.004, L.wd && L.act === 3 ? 0.9 : 0);
      /* lyset i 3D */
      const kl = Math.hypot(L.key[0], L.key[1], L.key[2]) || 1, kd = L.key.map(q => q / kl), hz = Math.hypot(kd[0], kd[2]) || 1e-3;
      U.uKey.value.set(kd[0], kd[1], kd[2]); set3(U.uKeyC, L.keyC, L.keyK); set3(U.uShC, L.shC); U.uRim.value.set(kd[0], 0.2, kd[2]).normalize(); U.uRimK.value = kd[2] < 0 ? 1.1 : 0.25; U.uGlow.value = 0;
      U.uFog.value.set(L.fog[0], L.fog[0] * 4, L.fog[1]); set3(U.uFogC, L.fogC);
      CU.uLd.value.set(-kd[0] / hz, -kd[2] / hz, min(40, hz / max(kd[1], 0.02)), L.ldK); CU.uCs.value.set(t * 0.006, t * 0.002, L.cs, 0); CU.uWr.value.set(L.wr[0], L.wr[1], L.wr[2], L.wr[3]); CU.uTermY.value = L.term;
      /* det som kaster skygge: to bautaer bak oss (stripene som samler seg mot porten), bautaene ved kanten, den nærmeste varden og de to figurene */
      const oc = CU.uOc.value, fk = (o && o.fk) || 1; oc[0].set(-4.96, 37.7, 0.5, 9.5); oc[1].set(-2.03, 38.3, 0.5, 8.6); oc[2].set(STONES[0][0][0], STONES[0][0][1], 1.2, STONES[0][1]); oc[3].set(STONES[1][0][0], STONES[1][0][1], 1.1, STONES[1][1]);
      oc[4].set(P1[0], P1[1], 0.8, 2.4); oc[5].set(0, 0, 1.4, 4.6); oc[6].set(S.mp[0], S.mp[1], 1.7, 5.2);
      /* vinden i gresset, og ringen etter et treff */
      const gust = 0.5 + 0.5 * sin(t * 0.43) * sin(t * 0.17 + 1), h = o.hit, hk = h && h[2] >= 0 && h[2] < 1.6 ? 1 : 0; S.GU.uWd.value.set(0.95, 0.3, L.wind * (0.7 + 0.6 * gust), 0);
      S.GU.uGu.value[0].set(h ? h[0] : 0, h ? h[1] : 0, hk ? 1.5 + 22 * h[2] : 0, hk ? 0.8 * (1 - h[2] / 1.6) : 0);
      /* skodda og lufta */
      const tk = cadd(L.shC, L.keyC, 0.5 * L.keyK); S.tp.o3.visible = L.tp > 0.004; S.tp.sett({ a: L.tp, h: L.tpH, liC: hx(L.tpC), skC: hx(L.tpD), hull: mix(0.46, 0.3, c01(L.tp * 7)) });
      S.bank.o3.visible = L.bank > 0.01; S.bank.sett({ a: 0.6 * L.bank, liC: hx(L.tpC), skC: hx(L.tpD) });
      S.leaves.o3.visible = L.leaf > 0.05; S.leaves.sett({ a: L.leaf }); S.motes.o3.visible = L.mote > 0.03; S.motes.sett({ a: 0.5 * L.mote });
      const lp = L.sB > 0.5 ? sdr : md, lc = L.sB > 0.5 ? L.sC : L.mC, lk = L.sB > 0.5 ? L.sG : L.mB * (L.mEl > -0.12 ? 1 : 0); F.lys(0, [c[0] + lp[0] * 300, 20 + lp[1] * 300, c[2] + lp[2] * 300], hx(lc), 500, 1.3 * lk);
      /* det som går i skodda: kronhjorten i småtimene (kommer gående langs kanten, stanser, løfter hodet, beiter, ser opp og går videre inn i skodda) og mara hos
         vokteren (nærmere for hver gang tåka letter: står og ser, kommer gående og stanser, og står til slutt tett innpå). Gangen er låst til veien (ett steg per
         steglengde, så ingen fot glir), dyret stanser på et kvart steg med alle fire i bakken, og bakbeinet som står igjen, trer opp (uCs). */
      let cv = 0; const trap = (x, a, b, r) => { const d = b - a, v = 1 / (d - r), q = x - a; return q <= 0 ? 0 : q < r ? v * q * q / (2 * r) : q < d - r ? v * (q - r / 2) : q < d ? 1 - v * (d - q) * (d - q) / (2 * r) : 1; }, io = k => k * k * (3 - 2 * k);
      const put = (k, x, z, face, ph, wk, lk, a, eye, pf, q, ql) => { const sc = 3.6 * k; S.cre.position.set(x, hgt(x, z) - sc * (0.1 / 3.6) - 0.06 * k, z); S.cre.scale.set(sc * face, sc, 1); S.cre.rotation.y = 0;
        S.CR.uCr.value.set(ph, L.wd ? 1 : 0, lk, a); S.CR.uCw.value.set(wk, T2, eye, pf); S.CR.uCs.value.set(q, ql); S.CR.uRimD.value.set(0.6 * face, 0.8, S.CR.uRimD.value.z); };
      if (!L.wd && L.n >= 2.05 && L.n < 2.9) { const k = 2.8, LW = 2 * 0.34 / 0.75 * k, cy = (T2 + 22) % 52, N1 = 3.25, ph = N1 * trap(cy, 4, 10.4, 1.3) + 3 * trap(cy, 26, 31.6, 1.3), p0 = at(94, 40.2), p1 = at(330, 39.4), dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), s = ph * LW / dl, x = mix(p0[0], p1[0], s), z = mix(p0[1], p1[1], s);
        const qs = seg(cy, 10.7, 11.8), q = min(io(qs), 1 - io(c01((ph - N1) / 0.25))), lk = sm5(seg(cy, 11.6, 12.9)) - 2 * sm5(seg(cy, 15.6, 17.8)) + 2 * sm5(seg(cy, 21.6, 22.6)) - sm5(seg(cy, 25.2, 26.6));
        cv = sm5(seg(cy, 4, 7.5)) * (1 - sm5(seg(cy, 27.5, 30.6))) * c01((L.n - 2.05) * 8); put(k, x, z, 1, ph, 1, lk, cv, 0, 0.5, q, 0.55 * sin(PI * qs) * (cy < 20 ? 1 : 0)); S.CR.uRimD.value.z = 1; set3(S.CR.uRimL, L.mC, 0.8 * L.mB); set3(S.CR.uCrC, cmul(L.shC, [1, 1, 1], 0.42)); }
      else if (L.wd && L.act === 3) { const k = 3.7, LW = 2 * 0.36 / 0.75 * k, cy = (T2 + 9) % 15, i = floor((T2 + 9) / 15) % 4, sp = [[244, 47.5, 1, -0.3, 0.4, 0], [300, 42.5, -1, 0.1, 0.75, 0], [124, 40, 1, 0.05, 0.7, 2.25], [226, 36.5, 1, 0.45, 1, 0]][i], N1 = sp[5];
        const ph = N1 * trap(cy, 2.6, 7.6, 1.3) + 0.25 * (N1 ? 0 : 1), p = at(sp[0], sp[1]), x = p[0] + ph * LW * (N1 ? 1 : 0), qs = seg(cy, 7.8, 9), lk = mix(sp[3], sp[4], sm5(seg(cy, N1 ? 8.2 : 5.5, N1 ? 10.2 : 9)));
        cv = sm5(seg(cy, 2.5, 6)) * (1 - sm5(seg(cy, 10.8, 13.6))); put(k, x, p[1], sp[2], ph, N1 ? 1 : 0, lk, cv, 0.75 + 0.12 * sin(T2 * 1.1), 1, N1 ? io(qs) : 0, N1 ? 0.5 * sin(PI * qs) : 0); S.CR.uRimD.value.z = 0.7; S.CR.uRimL.value.set(0.34, 0.3, 0.55); set3(S.CR.uCrC, cmul(L.shC, [1, 1, 1], 0.3)); }
      S.cre.visible = cv > 0.01;
      /* fuglene: en flokk på vei hjem i skumringen og ut igjen ved daggry; hos Dag letter de fra heia når sola bryter fram */
      let bv = 0;
      if (L.bird > 0.05) { const dag = L.wd && L.act === 4, cy = dag ? T2 - 5 : (T2 + 31) % 44, k = cy / (dag ? 26 : 30), dir = L.n < 2 ? -1 : 1;
        if (k > 0 && k < 1) { bv = sm5(seg(k, 0, 0.12)) * (1 - sm5(seg(k, 0.8, 1))) * L.bird; const x = dag ? mix(60, -90, k) : dir * mix(-190, 190, k), y = dag ? mix(2, 64, eo(k)) : 46 + 14 * sin(k * 3), z = dag ? mix(-70, -260, k) : -330 - 40 * k;
          S.BU.uBd.value.set(x, y, z, dag ? mix(1.6, 2.6, k) : 3.1); S.BU.uBv.value.set(dag ? -0.5 : dir, dag ? -0.87 : -0.12, 1, bv * 0.85); set3(S.BU.uBdC, cmix(cmul(L.shC, [1, 1, 1], 0.4), L.hz, 0.25)); } }
      S.birds.visible = bv > 0.01; S.L = L; },
    scene(As, S3, sn, q) { const P = q.P, L = S3.L || V.L; if (!L) return; dress2(As, L); post2(P, L);
      /* strålene: fra sola gjennom porten (det mørke foran lyset blir eker), og et svakt slør fra månen når den står lavt */
      if (L.sB > 0.5 && L.vis != null) P.rays = { x: azx(L.sAz), y: ely(L.sEl), a: 0.34 * sm5(L.vis) + 0.1, len: 0.9 };
      else if (L.wd && L.act === 2 && L.vis > 0.2) P.rays = { x: azx(L.mAz), y: ely(L.mEl), a: 0.16 * L.vis, len: 0.6 }; } });
  for (const k in VAR) X.arena(k, arena3(VAR[k]));
})();
