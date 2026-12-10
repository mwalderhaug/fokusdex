/* ---------- LIGAEN PÅ SKJERMEN (steg 7, område 6: lig1) ----------
   Jazz 8.12: «Det må også være tydelig at det er ligasystem, og at vise enkelt at beløninnger øker desto høyere man kommer opp i systemet (mye dopamin og
   ønske om å ta seg øverst).» Jazz 10.12: «Gjør alt bedre, og mer "epic" og tøft. Spesielt grafikk.»
   Fila eier alt ligaen viser: merkene (smidd metall, tegnet i kode), ligakortet på forsiden, stigen som et sted (tårnet), seremonien ved opprykk (smia),
   nedrykket, stjernene og skjoldet, og premiene (mandagskista, mesterens ess, rekordene og ligapakken som vokser). Reglene står i league.js og røres ikke her.
   Lastes etter bui.js og før ui.js: funksjonene i bui.js pakkes inn nederst (ligHook), og ingenting her leser ui.js før noe tegnes.
   UTSEENDET ER LETT Å BYTTE (LIGSKINS): et skin har fargene, formspråket til merkene og maleren til tårnet. Alt annet spør skinnet. Remakens runde 2 viser
   Jazz retninger for ligaen; valget hans tas inn som et nytt skin (eller som endringer i «spire») uten at reglene, krokene eller seremoniene må skrives om.
   Grensene: alt tegnes i kode, høyst tre blink i sekundet (ligFlash holder tellingen), calm() gir stillbilder, 320 px skal holde, og tårnet og seremoniene
   er mørk sone (som kampene og filmene). Forklaringer går gjennom tl() med norsk i LNO; navn og knapper står på engelsk. */
const LIG = { uid: 0, skin: 'spire', emb: {}, w: null, c: null, fl: [] };

/* ---------- Farger ---------- */
const ligHex = c => { c = String(c).replace('#', ''); if (c.length === 3) c = c.replace(/./g, x => x + x); const n = parseInt(c.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const ligRgb = a => '#' + a.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const ligMix = (a, b, t) => { const A = ligHex(a), B = ligHex(b); return ligRgb([0, 1, 2].map(i => A[i] + (B[i] - A[i]) * t)); };
const ligLum = c => { const [r, g, b] = ligHex(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
const ligGray = (c, t) => { const l = ligLum(c); return ligMix(c, ligRgb([l, l, l]), t); };
/* Mer metning (k > 1) eller mindre: fargen skyves bort fra sin egen gråtone. Divisjonsfargene i DIVS er dempet for kortene; metallet og lyset tåler mer. */
const ligSat = (c, k) => { const l = ligLum(c); return ligRgb(ligHex(c).map(x => l + (x - l) * k)); };
const ligA = (c, a) => { const [r, g, b] = ligHex(c); return `rgba(${r},${g},${b},${a})`; };

/* ---------- Skinnet ----------
   col(i) = metallet i divisjon i (1–15; 16 = «The Final Four»), gem(i) = steinen midt i merket, glow(i) = lyset divisjonen kaster i tårnet og seremonien.
   shape(i) = formspråket: plate (A–E), fjær i vingene, takker i krona og stråler bak. world = fargene i tårnets himmel, nedenfra og opp. */
const LIGG4 = 16;
const LIGSKINS = {
  spire: {
    n: 'The Spire',
    col: i => i >= LIGG4 ? '#fff0c2' : ligSat(DIVS[i].c, i === 3 || i === 11 ? 1.05 : 1.28),
    gem: i => ['', '#e6f7c4', '#ffd49a', '#f6faff', '#ff6a5e', '#56e2c6', '#dff8ff', '#ffd76a', '#7ef0ff', '#fff2f8', '#ff5a5a', '#bfe3ff', '#ff8be0', '#ffe9a8', '#ffffff', '#ffffff', '#ffffff'][i] || '#ffffff',
    glow: i => i >= LIGG4 ? '#ffe9a8' : ligSat(DIVS[i].c, 1.5),
    shape: i => i >= LIGG4 ? { plate: 'F', wing: 0, crown: 0, rays: 16, gem: 'four' }
      : { plate: 'ABCDE'[Math.floor((i - 1) / 3)], wing: i < 4 ? 0 : Math.min(7, i - 2), up: i >= 13, crown: i < 7 ? 0 : i < 9 ? 3 : 5, jewel: i >= 8, rays: i < 13 ? 0 : [12, 16, 20][i - 13], gem: i < 4 ? 'round' : i < 7 ? 'cut' : i < 13 ? 'hex' : 'star', chev: (i - 1) % 3 + 1, rainbow: i === 15 },
    world: { sky: [[0, '#2b1f3a'], [0.06, '#241c3c'], [0.22, '#181838'], [0.5, '#0e1230'], [0.78, '#080a22'], [1, '#03040d']], horizon: '#c98a6a', haze: '#6a4f86', star: '#dfe6ff', aurora: ['#5fe3b0', '#8a7bff', '#ff8be0'] }
  }
};
const ligSkin = () => LIGSKINS[LIG.skin] || LIGSKINS.spire;
const ligCol = i => ligSkin().col(i), ligGlow = i => ligSkin().glow(i);
const ligName = i => i >= LIGG4 ? 'The Final Four' : DIVS[i].n;

/* ---------- Merket ----------
   ligEmblem(i) = lagene i merket, bakfra og fram, i et rutenett på 100 × 100: { d (sti), m (materiale), s (strek i stedet for fyll: bredden), tf ([cx, cy, k]:
   skalert om et punkt), clip (klippes av plata), a (alfa) }. Stiene er vanlige SVG-stier, så de samme lagene tegnes som SVG (ligBadge) og på lerret
   (ligBadgeCv, Path2D) – seremonien trenger lerretet for å kunne gløde, kjøles og sprekke. Formspråket trappes opp for hvert trinn: plata skifter for hver
   tredje divisjon, vingene får én fjær til per trinn fra Gold, krona kommer i Master, og de tre øverste har stråler bak. Jo høyere, jo mer. */
const LIGPL = {
  A: 'M30,28 Q50,21 70,28 L70,52 Q70,72 50,83 Q30,72 30,52 Z',
  B: 'M28,27 L39,30 L50,23 L61,30 L72,27 L72,51 Q72,71 50,86 Q28,71 28,51 Z',
  C: 'M50,20 L73,31 L73,57 Q73,70 50,87 Q27,70 27,57 L27,31 Z',
  D: 'M50,19 L62,26 L77,23 L75,52 Q72,71 50,89 Q28,71 25,52 L23,23 L38,26 Z',
  E: (() => { const p = []; for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8, r = k % 2 ? 26.5 : (k === 8 ? 38 : 34); p.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (53 + Math.sin(a) * r).toFixed(1)); } return 'M' + p.join(' L') + ' Z'; })(),
  F: 'M50,14 L62,40 L88,52 L62,64 L50,90 L38,64 L12,52 L38,40 Z'
};
const ligN = x => (Math.round(x * 10) / 10).toString();
/* Én fjær: fra roten (bx, by) i retningen ang (grader), len lang og w bred ved roten, med buen på oversiden. flip = speilet (venstre vinge). */
function ligFeather(bx, by, ang, len, w, flip) {
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, X = x => ligN(flip ? 100 - x : x), Y = ligN;
  const u = [bx - nx * w, by - ny * w], l = [bx + nx * w, by + ny * w], t = [bx + dx * len, by + dy * len], c1 = [bx + dx * len * 0.55 - nx * w * 2.1, by + dy * len * 0.55 - ny * w * 2.1], c2 = [bx + dx * len * 0.5 + nx * w * 0.9, by + dy * len * 0.5 + ny * w * 0.9];
  return `M${X(u[0])},${Y(u[1])} Q${X(c1[0])},${Y(c1[1])} ${X(t[0])},${Y(t[1])} Q${X(c2[0])},${Y(c2[1])} ${X(l[0])},${Y(l[1])} Z`;
}
function ligEmblem(i) {
  if (LIG.emb[LIG.skin + i]) return LIG.emb[LIG.skin + i];
  const Sh = ligSkin().shape(i), L = [], plate = LIGPL[Sh.plate], cy = Sh.plate === 'E' ? 53 : Sh.plate === 'F' ? 52 : 52;
  /* Strålene bak (de tre øverste og «de fire»): en stjernekrans med annenhver lang og kort tagg. */
  if (Sh.rays) { const p = [], n = Sh.rays * 2; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / n, r = k % 2 ? 29 : (k % 4 ? 42 : 48); p.push(ligN(50 + Math.cos(a) * r) + ',' + ligN(cy + Math.sin(a) * r)); } L.push({ d: 'M' + p.join(' L') + ' Z', m: 'rays' }); }
  /* Vingene: n fjær på hver side, den øverste lengst. De tre øverste divisjonene løfter vingene (up). */
  if (Sh.wing) { const n = Sh.wing, E5 = Sh.plate === 'E', a0 = Sh.up ? -72 : -58, a1 = Sh.up ? 2 : 36, len = E5 ? 19 : Math.min(29, 19 + n * 1.6), px = E5 ? 79 : (Sh.plate === 'D' ? 73 : 70) - 2;
    for (const flip of [0, 1]) for (let k = n - 1; k >= 0; k--) { const f = n > 1 ? k / (n - 1) : 0.3; L.push({ d: ligFeather(px, (Sh.up ? 49 : 42) + f * 11, a0 + (a1 - a0) * f, len * (1 - 0.4 * f), 3.7 - 1 * f, flip), m: 'wing', e: 1 }); } }
  /* Plata med faset kant, og feltet innenfor (senket). */
  L.push({ d: plate, m: 'plate' }, { d: plate, m: 'rim', s: 3.2 }, { d: plate, m: 'edge', s: 0.9 });
  L.push({ d: plate, m: 'field', tf: [50, cy + 1, 0.74] }, { d: plate, m: 'edge', s: 1.1, tf: [50, cy + 1, 0.74], a: 0.55 });
  L.push({ d: 'M0,0 H50 V100 H0 Z', m: 'shine', clip: plate });
  /* Vinklene under steinen: én, to eller tre (plassen i gruppa på tre). */
  if (Sh.chev) { const y0 = Sh.gem === 'round' ? 61 : Sh.gem === 'cut' ? 67.5 : Sh.gem === 'hex' ? 66.5 : 70, hw = Sh.gem === 'round' ? 6 : 5; for (let k = 0; k < Sh.chev; k++) { const y = y0 + k * 4.1, w = hw - k * 0.9; L.push({ d: `M${ligN(50 - w)},${ligN(y)} L50,${ligN(y + 3.2)} L${ligN(50 + w)},${ligN(y)}`, m: 'chev', s: 1.9 }); } }
  /* Steinen. */
  const gy = Sh.gem === 'round' ? 49 : Sh.gem === 'cut' ? 50 : 51;
  if (Sh.gem === 'round') L.push({ d: `M50,${gy - 7.5} A7.5,7.5 0 1 1 49.99,${gy - 7.5} Z`, m: 'gem' }, { d: `M50,${gy - 7.5} A7.5,7.5 0 1 1 49.99,${gy - 7.5} Z`, m: 'edge', s: 0.9 }, { d: `M46.2,${gy - 3.6} A4.6,4.6 0 0 1 50.4,${gy - 5.4}`, m: 'spark', s: 1.3 });
  else if (Sh.gem === 'cut') L.push({ d: `M50,${gy - 12} L60.5,${gy} L50,${gy + 14} L39.500,${gy} Z`, m: 'gem' }, { d: `M39.500,${gy} H60.500 M50,${gy - 12} L45.400,${gy} L50,${gy + 14} M50,${gy - 12} L54.600,${gy} L50,${gy + 14}`, m: 'facet', s: 0.7 }, { d: `M50,${gy - 12} L60.5,${gy} L50,${gy + 14} L39.500,${gy} Z`, m: 'edge', s: 0.9 });
  else if (Sh.gem === 'hex') { const h = (r, o) => Array.from({ length: 6 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 3 + (o || 0); return ligN(50 + Math.cos(a) * r) + ',' + ligN(gy + Math.sin(a) * r); }), o = h(12), n = h(6.2);
    L.push({ d: 'M' + o.join(' L') + ' Z', m: 'gem' }, { d: 'M' + n.join(' L') + ' Z ' + o.map((p, k) => `M${p} L${n[k]}`).join(' '), m: 'facet', s: 0.7 }, { d: 'M' + o.join(' L') + ' Z', m: 'edge', s: 0.9 }); }
  else if (Sh.gem === 'star') L.push({ d: `M50,${gy - 17} Q52.5,${gy - 2.5} 67,${gy} Q52.5,${gy + 2.5} 50,${gy + 17} Q47.500,${gy + 2.5} 33,${gy} Q47.500,${gy - 2.5} 50,${gy - 17} Z`, m: 'gem' }, { d: `M50,${gy - 7} L57,${gy} L50,${gy + 7} L43,${gy} Z`, m: 'facet', s: 0.7 }, { d: `M50,${gy - 17} Q52.5,${gy - 2.5} 67,${gy} Q52.5,${gy + 2.5} 50,${gy + 17} Q47.500,${gy + 2.5} 33,${gy} Q47.500,${gy - 2.5} 50,${gy - 17} Z`, m: 'edge', s: 0.8 });
  else if (Sh.gem === 'four') { for (const [x, y] of [[50, 33], [69, 52], [50, 71], [31, 52]]) L.push({ d: `M${x},${y - 5.5} L${x + 4.5},${y} L${x},${y + 5.5} L${x - 4.5},${y} Z`, m: 'gem' }, { d: `M${x},${y - 5.5} L${x + 4.5},${y} L${x},${y + 5.5} L${x - 4.5},${y} Z`, m: 'edge', s: 0.7 }); L.push({ d: 'M50,45 L57,52 L50,59 L43,52 Z', m: 'crown' }, { d: 'M50,45 L57,52 L50,59 L43,52 Z', m: 'edge', s: 0.8 }); }
  /* Krona: tre takker i Master og Ultra, fem fra Elite, med steiner på taggene fra Ultra. */
  if (Sh.crown) { const top = Sh.plate === 'E' ? 4 : 0, c3 = `M38,${24 - top} L35.500,${10.5 - top} L43,${17 - top} L50,${5.5 - top} L57,${17 - top} L64.5,${10.5 - top} L62,${24 - top} Q50,${20 - top} 38,${24 - top} Z`, c5 = `M33.5,${25 - top} L30.500,${11.5 - top} L38.5,${17.5 - top} L43.5,${6.5 - top} L50,${15.5 - top} L56.5,${6.5 - top} L61.500,${17.5 - top} L69.5,${11.5 - top} L66.5,${25 - top} Q50,${20.5 - top} 33.5,${25 - top} Z`;
    L.push({ d: Sh.crown === 3 ? c3 : c5, m: 'crown' }, { d: Sh.crown === 3 ? c3 : c5, m: 'edge', s: 0.9 });
    if (Sh.jewel) for (const [x, y] of (Sh.crown === 3 ? [[35.5, 10.5], [50, 5.5], [64.5, 10.5]] : [[30.5, 11.5], [43.5, 6.5], [56.5, 6.5], [69.5, 11.5]])) L.push({ d: `M${x},${y - top - 2.1} A2.1,2.1 0 1 1 ${x - 0.01},${y - top - 2.1} Z`, m: 'jewel' }); }
  return (LIG.emb[LIG.skin + i] = { L, plate, cy, Sh });
}
/* Fargene til merket i divisjon i. o.lock = ikke nådd (mørkt stål med et skjær av fargen), o.gray = 0–1 (fargene tappet: nedrykket), o.heat = 0–1 (glødende:
   smia; 1 = hvitglødende, 0 = kaldt metall), o.dim = 0–1 (mørkere, for det som står i skyggen). */
const LIGHEAT = { hi: '#fffbe6', mid: '#ffc24a', lo: '#f0661e', deep: '#8a1f0a', edge: '#5a1206' };
function ligPal(i, o = {}) {
  const sk = ligSkin(), c = sk.col(i), gm = sk.gem(i), rb = sk.shape(i).rainbow;
  let P = { hi: ligMix(c, '#ffffff', rb ? 0.86 : 0.64), mid: rb ? ligMix(c, '#ffffff', 0.35) : c, lo: ligMix(c, '#120a1e', 0.42), deep: ligMix(c, '#0b0716', 0.7), edge: ligMix(c, '#05030a', 0.8),
    g1: ligMix(gm, '#ffffff', 0.72), g2: gm, g3: ligMix(gm, '#0b0716', 0.5), k1: '#fff3b8', k2: '#f2c14a', k3: '#8f5c14', sh: '#ffffff', ch: ligMix(c, '#ffffff', 0.78), ray1: ligMix(c, '#ffffff', 0.5), ray2: c };
  const each = f => { for (const k in P) P[k] = f(P[k], k); };
  if (o.lock) each((x, k) => k === 'g1' || k === 'g2' ? ligMix(x, '#1d2036', 0.3) : k === 'g3' ? ligMix(x, '#1d2036', 0.5) : ligMix(ligGray(x, 0.62), '#1d2036', k === 'hi' || k === 'k1' || k === 'sh' ? 0.5 : 0.66));
  if (o.gray) each(x => ligMix(ligGray(x, o.gray), '#3a3848', o.gray * 0.32));
  if (o.heat) each((x, k) => ligMix(x, LIGHEAT[k === 'hi' || k === 'g1' || k === 'k1' || k === 'sh' || k === 'ch' || k === 'ray1' ? 'hi' : k === 'mid' || k === 'g2' || k === 'k2' || k === 'ray2' ? 'mid' : k === 'lo' || k === 'g3' || k === 'k3' ? 'lo' : k === 'deep' ? 'deep' : 'edge'], o.heat));
  if (o.dim) each(x => ligMix(x, '#05040c', o.dim));
  P.rb = rb && !o.lock && !o.gray && !(o.heat > 0.4);
  return P;
}
/* Materialene: [x1, y1, x2, y2, [[stopp, farge, alfa?], …]] i merkets rutenett (r = radiell: [cx, cy, r0, r1, …]). */
function ligMats(P, cy) {
  return {
    rays: { r: [50, cy, 22, 48], st: [[0, P.ray1, 0.95], [0.7, P.ray2, 0.8], [1, P.ray2, 0.25]] },
    wing: { l: [50, 20, 50, 70], st: [[0, P.hi], [0.5, P.mid], [1, P.lo]] },
    plate: { l: [34, 16, 66, 90], st: [[0, P.hi], [0.42, P.mid], [1, P.lo]] },
    rim: P.rb ? { l: [22, 20, 78, 86], st: [[0, '#ff9a9a'], [0.22, '#ffe08a'], [0.44, '#a6f0b0'], [0.66, '#8fd4ff'], [0.86, '#c9a6ff'], [1, '#ff9ad8']] } : { l: [50, 14, 50, 92], st: [[0, P.sh, 0.95], [0.25, P.hi], [0.7, P.lo], [1, P.deep]] },
    edge: { c: P.edge },
    field: { l: [50, 24, 50, 84], st: [[0, P.deep], [0.6, P.lo], [1, P.mid]] },
    shine: { c: P.sh, a: 0.13 },
    chev: { c: P.ch, a: 0.9 },
    gem: { l: [42, 36, 60, 68], st: [[0, P.g1], [0.45, P.g2], [1, P.g3]] },
    facet: { c: P.sh, a: 0.55 }, spark: { c: P.sh, a: 0.9 },
    crown: { l: [50, 4, 50, 26], st: [[0, P.k1], [0.5, P.k2], [1, P.k3]] },
    jewel: { c: P.g1 }
  };
}
/* Merket som SVG. o.s = størrelsen i px (standard 28), o.lock/gray/heat/dim som i ligPal, o.cls = ekstra klasser. --dc er lyset rundt (drop-shadow i CSS). */
function ligBadge(i, o = {}) {
  i = Math.max(1, Math.min(LIGG4, i | 0 || 1));
  const E = ligEmblem(i), P = ligPal(i, o), M = ligMats(P, E.cy), id = 'lg' + (++LIG.uid) + '-', defs = [], used = {};
  const paint = m => { const q = M[m]; if (q.c) return q.c; if (!used[m]) { used[m] = 1; const st = q.st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('');
      defs.push(q.r ? `<radialGradient id="${id}${m}" gradientUnits="userSpaceOnUse" cx="${q.r[0]}" cy="${q.r[1]}" fr="${q.r[2]}" r="${q.r[3]}">${st}</radialGradient>` : `<linearGradient id="${id}${m}" gradientUnits="userSpaceOnUse" x1="${q.l[0]}" y1="${q.l[1]}" x2="${q.l[2]}" y2="${q.l[3]}">${st}</linearGradient>`); }
    return `url(#${id}${m})`; };
  let clipN = 0;
  const body = E.L.map(l => { const q = M[l.m], op = (l.a != null ? l.a : 1) * (q.a != null ? q.a : 1), tf = l.tf ? ` transform="translate(${l.tf[0]} ${l.tf[1]}) scale(${l.tf[2]}) translate(${-l.tf[0]} ${-l.tf[1]})"` : '';
    let cp = ''; if (l.clip) { const cid = id + 'c' + (clipN++); defs.push(`<clipPath id="${cid}"><path d="${l.clip}"/></clipPath>`); cp = ` clip-path="url(#${cid})"`; }
    return l.s ? `<path d="${l.d}" fill="none" stroke="${paint(l.m)}" stroke-width="${l.s}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}${tf}${cp}/>`
      : `<path d="${l.d}" fill="${paint(l.m)}"${l.e ? ` stroke="${P.edge}" stroke-width=".7" stroke-linejoin="round"` : ''}${op < 1 ? ` opacity="${op}"` : ''}${tf}${cp}/>`; }).join('');
  return `<span class="lgb${o.lock ? ' lk' : ''}${o.cls ? ' ' + o.cls : ''}" style="--dc:${o.lock ? ligA(ligGlow(i), 0.35) : ligGlow(i)};--s:${o.s || 28}px" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><defs>${defs.join('')}</defs>${body}</svg></span>`;
}
/* Det samme merket på et lerret: midten i (x, y), s px bredt. o som i ligPal, pluss o.a (alfa) og o.rot (radianer). */
const LIGP2 = {};
const ligPath = d => LIGP2[d] || (LIGP2[d] = new Path2D(d));
function ligBadgeCv(g, i, x, y, s, o = {}) {
  i = Math.max(1, Math.min(LIGG4, i | 0 || 1));
  const E = ligEmblem(i), P = ligPal(i, o), M = ligMats(P, E.cy), k = s / 100;
  const paint = m => { const q = M[m]; if (q.c) return q.c; const gr = q.r ? g.createRadialGradient(q.r[0], q.r[1], q.r[2], q.r[0], q.r[1], q.r[3]) : g.createLinearGradient(q.l[0], q.l[1], q.l[2], q.l[3]); for (const st of q.st) gr.addColorStop(st[0], st[2] != null ? ligA(st[1], st[2]) : st[1]); return gr; };
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(k, k); g.translate(-50, -50); g.lineJoin = 'round'; g.lineCap = 'round';
  const A = o.a == null ? 1 : o.a;
  for (const l of E.L) { const q = M[l.m]; g.save(); g.globalAlpha = A * (l.a != null ? l.a : 1) * (q.a != null ? q.a : 1);
    if (l.clip) g.clip(ligPath(l.clip));
    if (l.tf) { g.translate(l.tf[0], l.tf[1]); g.scale(l.tf[2], l.tf[2]); g.translate(-l.tf[0], -l.tf[1]); }
    const p = ligPath(l.d);
    if (l.s) { g.strokeStyle = paint(l.m); g.lineWidth = l.s; g.stroke(p); } else { g.fillStyle = paint(l.m); g.fill(p); if (l.e) { g.strokeStyle = P.edge; g.lineWidth = 0.7; g.stroke(p); } }
    g.restore(); }
  g.restore();
}
/* Stjernene og skjoldet (samme klasser som før, så alt som teller .dvs i.on og .dvsh, holder). o.lg = store. */
const ligStars = (n, d, o) => { const k = dvUpN(d); return `<span class="dvs lgs${o && o.lg ? ' lg' : ''}" role="img" aria-label="${Math.min(n, k)} of ${k} ${k > 1 ? 'stars' : 'star'}">${Array.from({ length: k }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</span>`; };
const ligShield = o => `<span class="dvsh lgsh${o && o.lg ? ' lg' : ''}" role="img" aria-label="A shield: your next loss at zero stars is free"></span>`;

/* ---------- Tallene på stigen ----------
   Det hvert trinn gir, hentet fra reglene i league.js (ingen egne tall her): kveldspremien med dagens fokus (som stigen alltid har vist), premien første gang
   du rykker opp, mandagskista, ligapakken i divisjonen, og hva Battle Frontier betaler (facDv: fra Platinum). x = kveldspremien målt mot din egen divisjon. */
function ligTier(i) {
  const D0 = DIVS[i], sm = smFor('league'), pk = divPackDef(i), cur = divN(), p0 = Math.max(1, Math.round(DVPURSE * divRef(cur) * sm)), purse = Math.round(DVPURSE * divRef(i) * sm);
  return { i, D0, n: D0.n, c: ligGlow(i), lv: (i <= 1 ? `up to Lv ${D0.hi}` : D0.lo === D0.hi ? `Lv ${D0.lo}` : `Lv ${D0.lo}–${D0.hi}`) + (D0.xl ? ` +${D0.xl[0]}–${D0.xl[1]}` : ''),
    purse, x: purse / p0, promo: Math.round(DVPROMO * DVPURSE * divRef(i)), pcandy: 2 * i, chest: Math.round(DVCHEST * DVPURSE * divRef(i)), ccandy: i + 1,
    cards: pk.slots.length, leg: pk.slots[pk.slots.length - 1].leg || 0, shm: pk.shm, ace: !!pk.ace, fac: Math.max(1, dvCoin(i) / dvCoin(FACDV0)),
    nw: (typeof DVNEW !== 'undefined' && DVNEW[i]) || '', opens: typeof divLegNew === 'function' && divLegNew(i), fl: !!D0.fl, cap: D0.cap, upn: dvUpN(i) };
}
const ligX = x => x >= 10 ? '×' + Math.round(x) : '×' + (Math.round(x * 10) / 10);
const ligCoin = (n, cls) => `<b class="coin tn${cls ? ' ' + cls : ''}"><i></i>${nb(n)}</b>`;
const ligPk = (i, s) => `<span class="pk-ic lgpk" style="--pc:${DIVS[Math.max(1, Math.min(DIVN, i))].c};--pw:${s || 15}px"><i></i></span>`;
const ligLead = () => S.party.map(monBy).filter(Boolean)[0] || null;

/* ---------- Ligakortet på forsiden (divRow) ----------
   Merket stort med navnet i divisjonens farge, stjernene og skjoldet, kveldspremien her og i trinnet over (så det alltid synes at det lønner seg å klatre),
   og en skinne med alle femten trinnene og «de fire» ytterst. Hele toppen er en knapp inn til tårnet. Tekstene testene leser («Opponents Lv …»,
   «Promotion round · …», «The League ladder») står som før. */
function ligRail() {
  const cur = divN(), best = divBest();
  return `<span class="lgc-rail" role="img" aria-label="Division ${cur} of ${DIVN}${best > cur ? `, best ${best}` : ''}">${Array.from({ length: DIVN }, (_, k) => { const i = k + 1; return `<i class="${i < cur ? 'on' : i === cur ? 'cur' : i <= best ? 'held' : ''}${DIVS[i].fl ? ' fl' : ''}" style="--c:${ligGlow(i)}"></i>`; }).join('')}<i class="g4${S.lad.g4w ? ' on' : ''}" style="--c:${ligGlow(LIGG4)}"></i></span>`;
}
function ligRow() {
  const L = S.lad, D0 = divOf(), i = D0.i, pro = divPromo(), T = ligTier(i), top = i >= DIVN, N = top ? null : ligTier(i + 1), g4 = Math.round(5 * DVPURSE * divRef(DIVN));
  return `<div class="lgc" style="--dc:${ligGlow(i)}">
    <button type="button" class="lgc-top" data-a="dladder" aria-label="${D0.n}: open the League ladder">${ligBadge(i, { s: 68 })}<span class="sp"><b class="lgc-n">${D0.n}</b><span class="sm tn">${i >= DIVN && L.td ? `${L.td} ${L.td > 1 ? 'titles' : 'title'} defended · ` : ''}${divOpp(D0)}</span><span class="lgc-st">${ligStars(L.ds | 0, i)}${L.dsh ? ligShield() : ''}</span></span><span class="lgc-go">${icn('chev')}</span></button>
    <div class="lgc-pz"><span><small>${tl("Tonight's prize")}</small>${ligCoin(T.purse)}</span><span class="lgc-ar">${icn('up')}</span><span class="nx"><small>${top ? 'The Final Four' : 'In ' + N.n}</small>${ligCoin(top ? g4 : N.purse)}</span></div>
    ${ligRail()}
    <button type="button" class="btn sm2 dvlb" data-a="dladder">The League ladder</button>
    ${pro ? `<p class="sm dvpro">${i >= DIVN ? `Title defense round · the final is ${esc(divChampN())}` : `Promotion round · the final is the ${D0.n} champion`}</p>` : ''}</div>`;
}

/* ---------- STIGEN SOM ET STED: TÅRNET ----------
   Et eget lag over appen (#ligw, mørk sone): femten trinn oppover en lysstråle, hvert med merket sitt på en plattform, navnet og nivået til venstre og det
   trinnet betaler til høyre. Trinnene du har nådd, lyser i divisjonens farge, det neste blafrer, resten står som mørkt stål – men tallene står alltid i gull,
   så det synes hvor mye mer som venter. «De fire» står øverst, gulvene (Gold, Master, Champion) er stålbjelker du aldri faller under, og laget ditt står der
   du er. Bak går himmelen på et lerret (ligWorldFrame): åsene nederst, skyene, nordlyset og stjernene øverst, med parallakse. Alt som må stå stille mot
   merkene, er DOM (rulles av nettleseren selv), så ingenting henger etter fingeren. Et trykk på et trinn åpner alt det gir (ligTierOpen). */
const LIGTOP = 322, LIGBOT = 132;
const ligTh = () => (innerWidth < 350 ? 128 : innerHeight < 640 ? 132 : 148);
const ligY = (i, th) => LIGTOP + (DIVN - i) * th + th / 2;
function ligLadder() {
  ligClose(1); try { closeSheet(); } catch (_) {}
  const cur = divN(), best = divBest(), L = S.lad, th = ligTh(), lead = ligLead(), rows = [], sm = smFor('league'), first = !(S.tip && S.tip.lig);
  for (let i = DIVN; i >= 1; i--) {
    const T = ligTier(i), st = i === cur ? 'cur' : i < cur ? 'done' : i <= best ? 'held' : 'lock', nx = i === cur + 1, bs = i === cur ? (th < 140 ? 92 : 104) : th < 140 ? 70 : 78;
    rows.push(`<div class="lgt s-${st}${nx ? ' s-next' : ''}${T.fl ? ' fl' : ''}" style="--dc:${T.c};--dn:${ligGlow(Math.min(DIVN, i + 1))};--bw:${bs}px" data-i="${i}">
      <i class="lgt-bu${i < cur ? ' on' : ''}"></i><i class="lgt-bd${i <= cur ? ' on' : ''}"></i><i class="lgt-plat"></i>
      ${i === cur ? '<i class="lgt-halo"></i>' : ''}
      <button type="button" class="lgt-hit" data-a="ligtier" data-k="${i}" aria-label="${T.n}: opponents ${T.lv}, ${nb(T.purse)} coins a night${st === 'lock' ? ', not reached yet' : ''}">
        <span class="lgt-l">${i === cur ? '<i class="lgt-tag">You are here</i>' : nx ? '<i class="lgt-tag nx">Next</i>' : ''}<b>${T.n}</b><span class="tn">${T.lv}</span>${i === cur ? `<span class="lgt-st">${ligStars(L.ds | 0, i)}${L.dsh ? ligShield() : ''}</span>` : `<em>${esc(T.nw)}</em>`}</span>
        <span class="lgt-b">${ligBadge(i, { s: bs, lock: st === 'lock' })}</span>
        <span class="lgt-r">${ligCoin(T.purse)}<small>${i === cur ? tl('every night') : i > cur ? `<u>${ligX(T.x)}</u> ${tl('your prize')}` : tl('every night')}</small>${nx && i > best ? `<span class="lgt-pp">${tl('Promotion prize')} ${nb(T.promo)}</span>` : `<span class="lgt-k">${ligPk(i)}<i class="tn">${T.cards}</i>${T.leg >= 0.02 ? `<i class="tn lg">${dvPct(T.leg)}</i>` : ''}${T.opens ? `<i class="rd">${icn('spark')}</i>` : ''}</span>`}</span>
      </button>
      ${i === cur && lead ? `<span class="lgt-you">${spr(lead.id, { ani: 1, sh: lead.sh, mega: lead.mega, s: '46px' })}</span>` : ''}
      ${T.fl ? `<div class="lgt-fl${best >= i ? ' on' : ''}"><i></i><span>${icn('lock')}${best >= i ? `Floor · you never drop below ${T.n}` : `Floor`}</span><i></i></div>` : ''}</div>`);
  }
  const g4c = Math.round(5 * DVPURSE * divRef(DIVN)), g4on = !!L.g4, g4w = L.g4w | 0, g4n = g4on ? Math.min(DVG4.length, L.n | 0) : 0;
  const top = `<div class="lgt4${g4w ? ' won' : ''}${g4on ? ' on' : ''}" style="--dc:${ligGlow(LIGG4)};height:${LIGTOP}px"><i class="lgt4-ray"></i>
      <button type="button" class="lgt4-hit" data-a="ligtier" data-k="${LIGG4}" aria-label="The Final Four">${ligBadge(LIGG4, { s: 96, lock: !g4w && !g4on && best < DIVN })}
      <span class="lgt4-p">${DVG4.map((_, k) => `<i class="${g4w || k < g4n ? 'on' : ''}"></i>`).join('')}</span><b>The Final Four</b>
      <span class="sm">${tl('After a title in {d}: four battles in a row, the hardest in the League', { d: DIVS[DIVN].n })}</span><span class="lgt4-c">${ligCoin(g4c)}${g4w ? `<span class="pill tn au">Grandmaster ×${g4w}</span>` : ''}</span></button></div>`;
  const w = document.createElement('div'); w.id = 'ligw'; w.className = 'ligw dkz'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'The League ladder'); w.style.setProperty('--th', th + 'px');
  w.innerHTML = `<canvas class="lgw-cv" aria-hidden="true"></canvas>
    <div class="lgw-sc" id="lgwsc"><div class="lgw-in" style="height:${LIGTOP + DIVN * th + LIGBOT}px">${top}${rows.join('')}
      <div class="lgw-gr" style="height:${LIGBOT}px"><span class="sm">${tl('Every trainer starts here.')}</span></div></div></div>
    <div class="lgw-bar"><button type="button" class="lgw-x" data-a="ligclose" aria-label="Close">${icn('x')}</button><div class="sp"><b>The League ladder</b><span class="sm">${tl('Every step up pays more, every night.')}</span></div><span class="pill tn au">Coins ×${sm}</span></div>
    <div class="lgw-jump"><button type="button" data-a="ligjump" data-k="top" aria-label="To the top">${icn('up')}</button><button type="button" class="me" data-a="ligjump" data-k="me" aria-label="To your division" style="--dc:${ligGlow(cur)}"><i></i></button></div>
    <div class="lgw-d" id="lgwd" hidden></div>`;
  document.body.appendChild(w);
  const sc = w.querySelector('#lgwsc'), W = LIG.w = { el: w, sc, cv: w.querySelector('.lgw-cv'), th, cur, best, t0: performance.now(), raf: 0, last: 0, dirty: 1, near: cur, tw: 0, snd: 0 };
  ligWorldSize(W); W.seed = ligWorldSeed(W);
  const yMe = ligY(cur, th) - sc.clientHeight * 0.52, yMax = sc.scrollHeight - sc.clientHeight;
  W.yMe = Math.max(0, Math.min(yMax, yMe));
  /* Inn: første gang fra toppen og ned til deg (toppen er synlig, langt unna og fristende); siden bare et lite glid ovenfra. */
  if (calm()) sc.scrollTop = W.yMe;
  else { const from = first ? 0 : Math.max(0, W.yMe - th * 2.4); sc.scrollTop = from; W.tw = 1; setTimeout(() => ligScrollTo(W.yMe, first ? 2300 : 900, first ? 520 : 120), 30); }
  if (first) { S.tip = Object.assign({}, S.tip, { lig: 1 }); save(); }
  sc.addEventListener('scroll', () => { W.dirty = 1; ligNear(W); }, { passive: true });
  W.rs = () => { ligWorldSize(W); W.dirty = 1; }; addEventListener('resize', W.rs);
  W.key = ev => { if (ev.key === 'Escape') { if (!w.querySelector('#lgwd').hidden) ligTierClose(); else ligClose(); } }; document.addEventListener('keydown', W.key);
  ligWorldRun(W);
  ligSnd.open(cur);
}
function ligClose(quiet) {
  const W = LIG.w; if (!W) return; LIG.w = null; cancelAnimationFrame(W.raf); removeEventListener('resize', W.rs); document.removeEventListener('keydown', W.key);
  if (quiet || calm()) return W.el.remove();
  W.el.classList.add('out'); setTimeout(() => W.el.remove(), 200);
}
/* Rull til y over ms millisekunder (etter wait), myk start og stopp. Fingeren tar over med en gang den rører skjermen. */
function ligScrollTo(y, ms, wait) {
  const W = LIG.w; if (!W) return; const sc = W.sc, id = W.tw = (W.tw | 0) + 1;
  if (calm() || !ms) { sc.scrollTop = y; W.tw = 0; return; }
  const stop = () => { if (W.tw === id) W.tw = 0; }; sc.addEventListener('touchstart', stop, { once: true, passive: true }); sc.addEventListener('wheel', stop, { once: true, passive: true });
  setTimeout(() => { const y0 = sc.scrollTop, t0 = performance.now();
    (function f(t) { if (LIG.w !== W || W.tw !== id) return; const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; sc.scrollTop = y0 + (y - y0) * e; if (k < 1) requestAnimationFrame(f); else W.tw = 0; })(t0); }, wait || 0);
}
/* Trinnet som står midt på skjermen: en tone per trinn som passerer, høyere jo lenger opp (en skala, så klatringen blir en melodi). */
function ligNear(W) {
  const mid = W.sc.scrollTop + W.sc.clientHeight * 0.5, i = Math.max(1, Math.min(DIVN, DIVN - Math.floor((mid - LIGTOP) / W.th)));
  if (i === W.near) return; W.near = i; const now = performance.now(); if (now - W.snd > 70) { W.snd = now; ligSnd.step(i); }
}
/* Det trinnet gir, i et kort nederst: få ord, tall og ikoner. i = LIGG4 er «de fire». */
function ligTierOpen(i) {
  const W = LIG.w; if (!W) return; const d = W.el.querySelector('#lgwd'), cur = divN(), best = divBest();
  const row = (ic, a, b, cls) => `<div class="lgd-r${cls ? ' ' + cls : ''}"><span class="lgd-i">${ic}</span><span class="sp">${a}</span><b class="tn">${b}</b></div>`;
  let h;
  if (i >= LIGG4) { const c = Math.round(5 * DVPURSE * divRef(DIVN)), on = !!S.lad.g4;
    h = `<div class="lgd" style="--dc:${ligGlow(LIGG4)}"><div class="lgd-h">${ligBadge(LIGG4, { s: 78 })}<div class="sp"><span class="sm">${tl('Above the ladder')}</span><b>The Final Four</b><span class="sm">${on ? tl('They are waiting for you now.') : tl('Defend a title in {d}, and they open.', { d: DIVS[DIVN].n })}</span></div><button type="button" class="sh-x" data-a="ligdclose" aria-label="Close">${icn('x')}</button></div>
      <div class="lgd-g">${row(icn('sword'), tl('Four battles in a row'), tl('no rest'))}${row('<span class="coin"><i></i></span>', tl('All four beaten'), nb(c), 'au')}${row(itPic('candy', '22px'), 'Rare Candy', '10')}${row(ligPk(DIVN, 16), 'League Pack', '1')}${row(icn('star'), tl('The title'), 'Grandmaster' + (S.lad.g4w ? ' ×' + S.lad.g4w : ''))}${row(icn('gift'), tl('And more'), '?')}</div></div>`; }
  else { const T = ligTier(i), lock = i > best;
    h = `<div class="lgd" style="--dc:${T.c}"><div class="lgd-h">${ligBadge(i, { s: 78, lock })}<div class="sp"><span class="sm">${i === cur ? tl('Your division') : `Division ${i} of ${DIVN}`}</span><b>${T.n}</b><span class="sm tn">${divOpp(T.D0)}</span></div><button type="button" class="sh-x" data-a="ligdclose" aria-label="Close">${icn('x')}</button></div>
      ${T.nw ? `<p class="lgd-new">${icn('spark')}${esc(T.nw)}</p>` : ''}
      <div class="lgd-g">${row('<span class="coin"><i></i></span>', tl("Tonight's prize"), nb(T.purse) + (i > cur ? ` <u>${ligX(T.x)}</u>` : ''), 'au')}
        ${i > best ? row(icn('gift'), tl('The first time you get here'), `${nb(T.promo)} · ${T.pcandy} Rare Candy · League Pack`) : ''}
        ${row(ligPk(i, 16), 'League Pack', `${T.cards} cards${T.leg ? ` · legendary ${dvPct(T.leg)}` : ''} · shiny ×${T.shm}`)}
        ${T.ace ? row(icn('star'), tl('In the pack now and then'), tl("a champion's ace")) : ''}
        ${row(icn('box'), tl('Weekly chest'), `${nb(T.chest)} · ${T.ccandy} Rare Candy · League Pack`)}
        ${T.fac > 1.001 ? row(icn('tower'), tl('Battle Frontier coins'), ligX(T.fac)) : ''}
        ${T.opens ? row(icn('spark'), tl('Legendary raids'), tl('more powerful from here')) : ''}
        ${row(icn('cap'), tl('Level cap'), 'Lv ' + T.cap)}
        ${T.fl ? row(icn('lock'), tl('Floor'), tl('you never drop below {d}', { d: T.n })) : ''}
        ${i < DIVN ? row(icn('up'), tl('To move up'), T.upn > 1 ? tl('three stars') : tl('win one lap')) : row(icn('up'), tl('At the top'), tl('defend your title'))}</div>
      ${T.upn > 1 && i < DIVN ? `<p class="sm lgd-f">${tl('A won lap is a star. Two laps in a row give two. A shield takes your first loss at zero.')}</p>` : ''}</div>`; }
  d.innerHTML = h; d.hidden = false; d.classList.remove('in'); void d.offsetWidth; d.classList.add('in'); ligSnd.step(Math.min(DIVN, i), 1);
}
function ligTierClose() { const W = LIG.w; if (!W) return; const d = W.el.querySelector('#lgwd'); d.hidden = true; d.innerHTML = ''; }
actReg({ ligtier: el => ligTierOpen(+el.dataset.k), ligdclose: () => { sfx.close(); ligTierClose(); }, ligclose: () => { sfx.close(); ligClose(); },
  ligjump: el => { const W = LIG.w; if (!W) return; ligTierClose(); ligScrollTo(el.dataset.k === 'top' ? 0 : W.yMe, 900, 0); } }, { own: ['ligtier', 'ligdclose', 'ligclose', 'ligjump'] });

/* ---------- Himmelen bak tårnet (lerretet) ----------
   Verden er H høy (toppen y = 0). Kameraet er rullingen. Lagene har hver sin parallakse: stjernene nesten stille, skyene og åsene saktere enn trinnene.
   ligWorldSeed lager det faste (stjernene, skyene, støvet og de ferdigtegnede bitene), ligWorldFrame tegner ett bilde. 30 bilder i sekundet er nok. */
const ligHash = (n, s) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
function ligSkyAt(a) { const st = ligSkin().world.sky; a = Math.max(0, Math.min(1, a)); for (let k = 1; k < st.length; k++) if (a <= st[k][0]) return ligMix(st[k - 1][1], st[k][1], (a - st[k - 1][0]) / Math.max(1e-6, st[k][0] - st[k - 1][0])); return st[st.length - 1][1]; }
function ligWorldSize(W) { const d = Math.min(2, devicePixelRatio || 1), w = W.el.clientWidth, h = W.el.clientHeight; W.W = w; W.VH = h; W.dpr = d; W.cv.width = Math.round(w * d); W.cv.height = Math.round(h * d); W.g = W.cv.getContext('2d'); W.H = LIGTOP + DIVN * W.th + LIGBOT; }
function ligWorldSeed(W) {
  const sk = ligSkin().world, mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const stars = Array.from({ length: 170 }, (_, k) => ({ x: ligHash(k, 1), y: Math.pow(ligHash(k, 2), 1.55), r: 0.5 + ligHash(k, 3) * 1.3, ph: ligHash(k, 4) * 6.28, sp: 0.6 + ligHash(k, 5) * 1.8, w: ligHash(k, 6) < 0.16 }));
  const clouds = Array.from({ length: 9 }, (_, k) => ({ x: ligHash(k, 11), y: 0.5 + ligHash(k, 12) * 0.36, s: 0.7 + ligHash(k, 13) * 0.9, v: 3 + ligHash(k, 14) * 7, a: 0.1 + ligHash(k, 15) * 0.1 }));
  const motes = Array.from({ length: 54 }, (_, k) => ({ x: (ligHash(k, 21) + ligHash(k, 22) + ligHash(k, 23) - 1.5) * 0.36, y: ligHash(k, 24), v: 10 + ligHash(k, 25) * 26, r: 0.8 + ligHash(k, 26) * 1.6, ph: ligHash(k, 27) * 6.28 }));
  const cloud = mk(320, 110, (g, w, h) => { for (let k = 0; k < 9; k++) { const cx = 50 + ligHash(k, 31) * 220, cy = 44 + ligHash(k, 32) * 26, r = 34 + ligHash(k, 33) * 30, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(214,206,255,.5)'); gr.addColorStop(1, 'rgba(214,206,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const aur = sk.aurora.map(c => mk(8, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ligA(c, 0)); gr.addColorStop(0.35, ligA(c, 0.5)); gr.addColorStop(1, ligA(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  return { stars, clouds, motes, cloud, aur };
}
function ligWorldFrame(W, t) {
  const g = W.g, w = W.W, vh = W.VH, H = W.H, st = W.sc.scrollTop, sk = ligSkin().world, Sd = W.seed, still = calm(), tt = still ? 0 : t - W.t0, bot = Math.max(0, H - vh - st), ac = 1 - (st + vh / 2) / H, cx = w / 2;
  g.setTransform(W.dpr, 0, 0, W.dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const gr = g.createLinearGradient(0, 0, 0, vh); for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, ligSkyAt(1 - (st + vh * k / 6) / H)); g.fillStyle = gr; g.fillRect(0, 0, w, vh);
  /* Lyset fra toppen: en glød bak «de fire» med to brede stråler som dreier sakte, og et svakt skjær ned langs midten hele veien. */
  { const sy = 176 - st, a = Math.max(0, 1 - Math.max(0, sy + 200) / (vh * 1.6)); g.globalCompositeOperation = 'lighter';
    const v = g.createLinearGradient(cx - 90, 0, cx + 90, 0); v.addColorStop(0, 'rgba(255,233,168,0)'); v.addColorStop(0.5, `rgba(255,233,168,${0.035 + 0.05 * Math.max(0, ac)})`); v.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = v; g.fillRect(cx - 90, 0, 180, vh);
    if (sy > -520) { const r = 300, rg = g.createRadialGradient(cx, sy, 0, cx, sy, r); rg.addColorStop(0, 'rgba(255,236,180,.42)'); rg.addColorStop(0.4, 'rgba(255,214,140,.14)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(cx - r, sy - r, r * 2, r * 2);
      for (let k = 0; k < 2; k++) { const an = tt * 0.00012 + k * Math.PI + 0.5; g.save(); g.translate(cx, sy); g.rotate(an); const bg = g.createLinearGradient(0, 0, 520, 0); bg.addColorStop(0, 'rgba(255,236,180,.16)'); bg.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(0, 0); g.lineTo(520, -64); g.lineTo(520, 64); g.closePath(); g.fill(); g.restore(); } }
    g.globalAlpha = 1; void a; }
  /* Stjernene: flest øverst, nesten stille (parallakse 0,3), og noen få blinker. */
  { g.globalCompositeOperation = 'lighter'; const p = 0.3, span = vh + (H - vh) * p; g.fillStyle = sk.star;
    for (const s of Sd.stars) { const sy = s.y * span - st * p; if (sy < -4 || sy > vh + 4) continue; const alt = 1 - (st + sy) / H, af = Math.max(0, Math.min(1, (alt - 0.1) / 0.45)); if (af <= 0) continue;
      const tw = s.w && !still ? 0.45 + 0.55 * Math.sin(tt * 0.001 * s.sp + s.ph) : 0.85; g.globalAlpha = af * tw * (0.35 + 0.5 * (s.r / 1.8)); g.beginPath(); g.arc(s.x * w, sy, s.r, 0, 6.283); g.fill();
      if (s.r > 1.5) { g.globalAlpha *= 0.5; g.fillRect(s.x * w - s.r * 3, sy - 0.4, s.r * 6, 0.8); g.fillRect(s.x * w - 0.4, sy - s.r * 3, 0.8, s.r * 6); } } }
  /* Nordlyset høyt oppe: tre bånd som bølger. */
  { const a = Math.max(0, Math.min(1, (ac - 0.36) / 0.24)); if (a > 0) { g.globalCompositeOperation = 'lighter';
      Sd.aur.forEach((im, k) => { g.globalAlpha = a * (0.3 - k * 0.06); const base = vh * (0.16 + 0.19 * k) + (0.5 - ac) * 260 * (0.6 + 0.2 * k);
        for (let x = -8; x < w + 8; x += 4) { const y = base + Math.sin(x * 0.0105 + tt * 0.00033 + k * 2.1) * 30 + Math.sin(x * 0.027 - tt * 0.00021 + k) * 12, h = 120 + 54 * Math.sin(x * 0.0061 + tt * 0.00019 + k * 4); g.drawImage(im, x, y, 4, h); } }); } }
  /* Skyene midt i tårnet. */
  { g.globalCompositeOperation = 'source-over'; const p = 0.72;
    for (const c of Sd.clouds) { const wy = c.y * H, sy = vh / 2 + (wy - (st + vh / 2)) * p; if (sy < -140 || sy > vh + 40) continue; const cw = 320 * c.s, x = ((c.x * (w + cw) + tt * 0.001 * c.v) % (w + cw)) - cw; g.globalAlpha = c.a; g.drawImage(Sd.cloud, x, sy - 55 * c.s, cw, 110 * c.s); } }
  /* Bakken: skumringen i horisonten og to rekker åser. */
  if (bot < vh * 1.7) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; const hy = vh + bot * 0.86 - 26, hr = Math.max(w, 420) * 0.95, hg = g.createRadialGradient(cx, hy, 0, cx, hy, hr); hg.addColorStop(0, ligA(sk.horizon, 0.5)); hg.addColorStop(0.45, ligA(sk.haze, 0.2)); hg.addColorStop(1, ligA(sk.haze, 0)); g.fillStyle = hg; g.fillRect(0, hy - hr, w, hr * 2);
    g.globalCompositeOperation = 'source-over';
    [[0.56, 96, '#3a2c57', 1], [0.8, 58, '#1d1731', 2]].forEach(([p, hh, col, sd]) => { const by = vh + bot * p; g.fillStyle = col; g.beginPath(); g.moveTo(0, vh + 2); for (let x = 0; x <= w + 12; x += 12) { const n = Math.sin(x * 0.013 + sd * 1.7) * 0.5 + Math.sin(x * 0.031 + sd * 4.1) * 0.3 + Math.sin(x * 0.071 + sd) * 0.2; g.lineTo(x, by - hh * (0.55 + 0.45 * n)); } g.lineTo(w, vh + 2); g.closePath(); g.fill(); }); }
  /* Støvet som stiger langs strålen: farget av trinnet det passerer når du har nådd det. */
  { g.globalCompositeOperation = 'lighter';
    for (const m of Sd.motes) { const wy = H - ((m.y * H + tt * 0.001 * m.v) % H), sy = wy - st; if (sy < -6 || sy > vh + 6) continue; const i = Math.max(1, Math.min(DIVN, DIVN - Math.floor((wy - LIGTOP) / W.th))), on = i <= W.best && wy > LIGTOP;
      g.globalAlpha = (on ? 0.75 : 0.22) * (0.6 + 0.4 * Math.sin(tt * 0.002 + m.ph)); g.fillStyle = on ? ligGlow(i) : '#cfd4ff'; const x = cx + m.x * w + Math.sin(tt * 0.0007 + m.ph) * 9; g.beginPath(); g.arc(x, sy, m.r, 0, 6.283); g.fill(); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function ligWorldRun(W) {
  ligWorldFrame(W, performance.now());
  const step = ts => { if (LIG.w !== W || !W.el.isConnected) return; if (document.visibilityState === 'visible' && (calm() ? W.dirty : ts - W.last > 30)) { W.last = ts; W.dirty = 0; ligWorldFrame(W, ts); } W.raf = requestAnimationFrame(step); };
  W.raf = requestAnimationFrame(step);
}

/* ---------- Lydene ----------
   Alt lages i kode med tone, noise og swell fra ui.js (de følger lydbryteren og lydstyrken selv). LIGSC = skalaen trinnene går i: en tone per divisjon. */
const LIGSC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
const ligHz = (i, o) => 196 * Math.pow(2, (LIGSC[Math.max(0, Math.min(15, i - 1))] + (o || 0)) / 12);
const ligSnd = {
  step: (i, big) => { tone(ligHz(i), 0, big ? 0.22 : 0.09, big ? 0.035 : 0.016, 'triangle'); if (big) tone(ligHz(i, 7), 0.05, 0.3, 0.02, 'sine'); },
  open: i => { noise(0, 0.5, 0.012, 500, 3200); [0, 4, 7].forEach((s, k) => tone(ligHz(i, s), 0.08 + k * 0.07, 0.34, 0.022, 'triangle')); }
};

/* ---------- Stilen ----------
   Settes inn herfra (som dblCss i dblui.js), så style.css ikke får flere blokker som kolliderer mellom øktene. */
const LIGCSS = `
.lgb{display:inline-block;flex:none;width:var(--s);height:var(--s);line-height:0;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.5)) drop-shadow(0 0 calc(var(--s)*.14) color-mix(in srgb,var(--dc) 50%,transparent))}
.lgb svg{width:100%;height:100%;display:block;overflow:visible}
.lgb.lk{filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.55)) drop-shadow(0 0 calc(var(--s)*.1) var(--dc))}
.dvs.lgs{gap:4px}.dvs.lgs i{width:17px;height:17px;background:var(--track);filter:none}
.dvs.lgs i.on{background:linear-gradient(160deg,#fff6cf,var(--gold) 55%,color-mix(in srgb,var(--gold) 60%,#7a4a00));filter:drop-shadow(0 0 4px color-mix(in srgb,var(--gold) 70%,transparent))}
.dvs.lgs.lg i{width:30px;height:30px}
.dvsh.lgsh{width:15px;height:17px;background:linear-gradient(160deg,#e9f7ff,#8fc3dc 55%,#4d7f9c);filter:drop-shadow(0 0 4px #9fd6f080)}
.dvsh.lgsh.lg{width:26px;height:30px}
/* Ligakortet */
.lgc{display:grid;gap:10px}
.lgc-top{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px 10px 8px;border-radius:22px;overflow:hidden;background:radial-gradient(130% 150% at 0 50%,color-mix(in srgb,var(--dc) 30%,transparent),transparent 64%),var(--card2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 42%,var(--line));transition:transform .12s ease}
.lgc-top:active{transform:scale(.98)}
.lgc-top::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.13) 46%,transparent 58%);transform:translateX(-120%);animation:lgsheen 5.5s ease-in-out 1.2s infinite;pointer-events:none}
.lgc-top .sp{min-width:0;display:flex;flex-direction:column;gap:2px}
.lgc-n{font-size:22px;font-weight:800;letter-spacing:-.015em;line-height:1.1;color:color-mix(in srgb,var(--dc) 62%,var(--ink))}
.lgc-st{display:flex;align-items:center;gap:8px;margin-top:4px}
.lgc-go{color:var(--ink2);font-size:18px;line-height:0}
.lgc-pz{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:8px;padding:0 6px}
.lgc-pz small{display:block;font-size:11.5px;color:var(--ink2);margin-bottom:1px;white-space:nowrap}
.lgc-pz .coin{font-size:17px;font-weight:750}
.lgc-pz .nx{text-align:right}.lgc-pz .nx .coin{color:var(--gold);justify-content:flex-end}
.lgc-ar{color:var(--gold);font-size:13px;line-height:0;padding-bottom:6px;transform:rotate(90deg);animation:lgnudge 1.8s ease-in-out infinite}
.lgc-rail{display:flex;align-items:center;gap:3px;height:14px;padding:0 4px}
.lgc-rail i{position:relative;flex:1;height:5px;border-radius:3px;background:var(--track)}
.lgc-rail i.on{background:var(--c)}
.lgc-rail i.held{background:color-mix(in srgb,var(--c) 38%,var(--track))}
.lgc-rail i.cur{height:11px;border-radius:4px;background:var(--c);box-shadow:0 0 0 1.5px var(--panel),0 0 0 3px var(--c),0 0 10px var(--c)}
.lgc-rail i.fl::after{content:"";position:absolute;left:0;right:0;bottom:-4px;height:2px;border-radius:1px;background:var(--ink3)}
.lgc-rail i.g4{flex:none;width:9px;height:9px;margin-left:3px;border-radius:2px;transform:rotate(45deg);background:var(--track)}
.lgc-rail i.g4.on{background:var(--c);box-shadow:0 0 8px var(--c)}
.lgc .dvlb{margin-top:0}.lgc .dvpro{margin-top:0}
@keyframes lgsheen{0%,62%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
@keyframes lgnudge{0%,100%{transform:rotate(90deg) translateY(0)}50%{transform:rotate(90deg) translateY(-3px)}}
/* Tårnet */
.ligw{position:absolute;inset:0;z-index:70;overflow:hidden;background:#05050d;color:var(--ink);animation:fade .22s ease;--page:#05050d}
.ligw.out{opacity:0;transition:opacity .2s ease}
.lgw-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.lgw-sc{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}
.lgw-sc::-webkit-scrollbar{display:none}
.lgw-in{position:relative;width:100%;max-width:480px;margin:0 auto}
.lgt{position:relative;height:var(--th)}
.lgt-bu,.lgt-bd{position:absolute;left:50%;width:2px;margin-left:-1px;height:50%;background:repeating-linear-gradient(rgba(255,255,255,.26) 0 5px,transparent 5px 12px)}
.lgt-bu{top:0}.lgt-bd{top:50%}
.lgt.s-held .lgt-bu,.lgt.s-held .lgt-bd,.lgt.s-cur .lgt-bu{background:repeating-linear-gradient(color-mix(in srgb,var(--dc) 70%,transparent) 0 5px,transparent 5px 12px)}
.lgt-bu.on,.lgt-bd.on{width:5px;margin-left:-2.5px;border-radius:3px;overflow:hidden;box-shadow:0 0 14px 2px color-mix(in srgb,var(--dc) 75%,transparent),0 0 50px 12px color-mix(in srgb,var(--dc) 26%,transparent)}
.lgt-bu.on{background:linear-gradient(var(--dn),var(--dc))}.lgt-bd.on{background:var(--dc)}
.lgt-bu.on::after,.lgt-bd.on::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent,#fff,transparent) 0 0/100% 74px repeat-y;opacity:.8;animation:lgflow 1.4s linear infinite}
@keyframes lgflow{from{background-position:0 74px}to{background-position:0 0}}
.lgt-plat{position:absolute;left:50%;top:50%;width:168px;height:40px;margin:calc(var(--bw)*.36) 0 0 -84px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--dc) 78%,#fff) 0,color-mix(in srgb,var(--dc) 42%,transparent) 46%,transparent 100%);opacity:.62}
.lgt-plat::after{content:"";position:absolute;inset:9px 28px;border-radius:50%;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--dc) 80%,#fff),0 0 12px color-mix(in srgb,var(--dc) 80%,transparent)}
.lgt.s-lock .lgt-plat{background:radial-gradient(closest-side,rgba(255,255,255,.16),transparent);opacity:.7}.lgt.s-lock .lgt-plat::after{box-shadow:0 0 0 1px rgba(255,255,255,.2)}
.lgt.s-held .lgt-plat{opacity:.3}
.lgt.s-next .lgt-plat{animation:lgflick 3.1s steps(1) infinite}
.lgt.s-next.s-lock .lgt-b{animation:lgwake 3.1s steps(1) infinite}
@keyframes lgwake{0%,100%{filter:none}7%{filter:brightness(1.5)}11%{filter:none}14%{filter:brightness(1.7)}19%{filter:none}58%{filter:none}61%{filter:brightness(1.6)}65%{filter:none}}
@keyframes lgflick{0%,100%{opacity:.62}7%{opacity:.25}11%{opacity:.7}14%{opacity:.3}19%{opacity:.62}58%{opacity:.62}61%{opacity:.3}65%{opacity:.62}}
.lgt-halo{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--dc) 50%,transparent),transparent 70%)}
.lgt-halo::after{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--dc) 34%,transparent) 0 7deg,transparent 7deg 24deg);-webkit-mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);mask-image:radial-gradient(closest-side,#000 22%,transparent 72%);animation:lgspin 26s linear infinite}
@keyframes lgspin{to{transform:rotate(360deg)}}
.lgt-tag{display:inline-block;margin-bottom:4px;font-style:normal;text-shadow:none;font-size:10.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;white-space:nowrap;padding:3px 9px;border-radius:9px;color:#14101e;background:var(--dc);box-shadow:0 0 14px color-mix(in srgb,var(--dc) 70%,transparent)}
.lgt-tag.nx{color:var(--gold);background:rgba(10,9,20,.82);box-shadow:inset 0 0 0 1px var(--gold)}
.lgt-hit{position:absolute;inset:4px 6px;display:grid;grid-template-columns:minmax(0,1fr) var(--bw) minmax(0,1fr);align-items:center;gap:14px;border-radius:24px;z-index:1}
.lgt-hit:active .lgt-b{transform:scale(.95)}
.lgt-b{display:block;line-height:0;transition:transform .12s ease}
.lgt-l{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:1px;min-width:0;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt-l b{font-size:17px;font-weight:800;letter-spacing:-.01em;line-height:1.15;color:color-mix(in srgb,var(--dc) 70%,#fff)}
.lgt-l .tn{font-size:12.5px;color:#d5d1e6;white-space:nowrap}
.lgt-l em{font-style:normal;font-size:11px;line-height:1.25;color:#9d98b4;max-width:128px}
.lgt-st{display:flex;align-items:center;gap:7px;margin-top:5px}
.lgt-r{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-width:0;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt-r .coin{font-size:17px;font-weight:800;color:var(--gold);gap:5px}
.lgt-r small{font-size:11px;color:#9d98b4;white-space:nowrap}.lgt-r small u{text-decoration:none;font-weight:800;color:var(--gold)}
.lgt-k{display:flex;align-items:center;gap:5px;margin-top:4px}
.lgt-k i{font-style:normal;font-size:11.5px;font-weight:700;color:#d5d1e6}.lgt-k i.lg{color:#f0c987;padding:1px 6px;border-radius:8px;background:rgba(240,201,135,.14)}.lgt-k i.rd{color:#c79bff;line-height:0;font-size:13px}
.lgt-pp{margin-top:4px;font-size:11px;font-weight:700;color:var(--gold);line-height:1.2}
.pk-ic.lgpk{width:var(--pw);height:calc(var(--pw)*1.3);border-radius:3px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),0 1px 3px rgba(0,0,0,.5)}
.pk-ic.lgpk i{width:calc(var(--pw)*.42);height:calc(var(--pw)*.42);box-shadow:0 0 0 1px #1b1b1f}
.lgt.s-lock .lgt-l b{color:color-mix(in srgb,var(--dc) 38%,#b4b0c8)}.lgt.s-lock .lgt-l .tn{color:#8f8aa6}.lgt.s-lock .lgt-l em{color:#6f6a86}
.lgt.s-done .lgt-l,.lgt.s-done .lgt-r{opacity:.72}
.lgt.s-held .lgt-b{opacity:.55}
.lgt.s-cur .lgt-l b{font-size:21px;color:#fff}
.lgt.s-cur .lgt-r .coin{font-size:20px}
.lgt-you{position:absolute;left:50%;top:50%;margin:8px 0 0 calc(var(--bw)*-.5 - 30px);z-index:2;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.lgt-you .sprb{--s:46px}
.lgt.s-cur .lgt-l{padding-right:22px}.lgt.s-cur .lgt-tag{margin-right:-22px;letter-spacing:.06em}
.lgt-fl{position:absolute;left:8px;right:8px;bottom:-10px;height:20px;z-index:2;display:flex;align-items:center;gap:6px;pointer-events:none}
.lgt-fl i{flex:1;height:5px;border-radius:3px;background:linear-gradient(#8e96b4,#454b68 60%,#23263a);box-shadow:0 1px 0 rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.12)}
.lgt-fl span{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap;padding:3px 9px;border-radius:9px;color:#aeb5d0;background:rgba(9,9,20,.86);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
.lgt-fl.on i{background:linear-gradient(#fff3c9,#d9ad52 55%,#7a5718);box-shadow:0 0 10px rgba(240,201,135,.45),0 1px 0 rgba(0,0,0,.7)}
.lgt-fl.on span{color:#f6dca0;box-shadow:inset 0 0 0 1px rgba(240,201,135,.6)}
.lgt4{position:relative;display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px}
.lgt4-ray{position:absolute;left:50%;top:130px;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(from 8deg,rgba(255,233,168,.2) 0 5deg,transparent 5deg 20deg);-webkit-mask-image:radial-gradient(closest-side,#000 18%,transparent 70%);mask-image:radial-gradient(closest-side,#000 18%,transparent 70%);animation:lgspin 40s linear infinite reverse}
.lgt4-hit{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:0 26px;text-shadow:0 1px 8px rgba(0,0,0,.75)}
.lgt4-hit b{font-size:22px;font-weight:800;letter-spacing:.02em;color:#fff3cf}
.lgt4-hit .sm{color:#bdb8d2;max-width:300px}
.lgt4-p{display:flex;gap:9px;margin:2px 0 4px}
.lgt4-p i{width:9px;height:9px;border-radius:2px;transform:rotate(45deg);background:rgba(255,255,255,.2)}
.lgt4-p i.on{background:#ffe9a8;box-shadow:0 0 9px #ffe9a8}
.lgt4-c{display:flex;align-items:center;gap:8px;margin-top:2px}.lgt4-c .coin{font-size:17px;font-weight:800;color:var(--gold)}
.lgw-gr{display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));text-align:center}
.lgw-gr .sm{color:#a39cbd;text-shadow:0 1px 6px rgba(0,0,0,.8)}
.lgw-bar{position:absolute;left:0;right:0;top:0;z-index:4;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 22px;background:linear-gradient(rgba(5,5,13,.92) 30%,rgba(5,5,13,0));pointer-events:none}
.lgw-bar>*{pointer-events:auto}
.lgw-bar .sp{min-width:0;display:flex;flex-direction:column}.lgw-bar .sp b{font-size:16px}.lgw-bar .sm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lgw-x,.lgw-jump button{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:17px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.lgw-jump button{width:36px;height:36px;font-size:15px}
.lgw-jump{position:absolute;right:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:4;display:flex;flex-direction:column;gap:8px}
.lgw-jump .me i{width:13px;height:13px;border-radius:50%;background:var(--dc);box-shadow:0 0 10px var(--dc)}
.lgw-d{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:0 8px calc(10px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center}
.lgw-d.in .lgd{animation:up .26s cubic-bezier(.2,.8,.2,1)}
.lgd{width:100%;max-width:464px;border-radius:26px;padding:14px 16px 16px;background:linear-gradient(color-mix(in srgb,var(--dc) 13%,#17162a),#12111f);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 45%,rgba(255,255,255,.1)),0 -18px 50px -12px rgba(0,0,0,.8);max-height:76vh;overflow-y:auto}
.lgd-h{display:flex;align-items:center;gap:12px}.lgd-h .sp{min-width:0;display:flex;flex-direction:column;gap:1px}.lgd-h b{font-size:23px;font-weight:800;line-height:1.1;color:color-mix(in srgb,var(--dc) 60%,#fff)}
.lgd-h .sh-x{align-self:flex-start;flex:none}
.lgd-new{display:flex;align-items:center;gap:7px;margin:10px 0 0;padding:7px 11px;border-radius:13px;font-size:13px;font-weight:650;color:color-mix(in srgb,var(--dc) 55%,#fff);background:color-mix(in srgb,var(--dc) 13%,transparent)}
.lgd-g{display:grid;gap:1px;margin-top:10px;border-radius:16px;overflow:hidden}
.lgd-r{display:flex;align-items:center;flex-wrap:wrap;gap:2px 10px;padding:9px 12px;background:rgba(255,255,255,.05);font-size:13.5px}
.lgd-r .sp{flex:1 0 auto;color:#c9c5dc;white-space:nowrap}.lgd-r b{flex:0 1 auto;margin-left:auto;text-align:right;font-weight:700;font-size:13px}.lgd-r b u{text-decoration:none;color:var(--gold);margin-left:4px}
.lgd-r.au b{color:var(--gold);font-size:15px}
.lgd-i{flex:none;width:24px;display:grid;place-items:center;font-size:16px;color:color-mix(in srgb,var(--dc) 60%,#fff);line-height:0}
.lgd-f{margin-top:9px}
@media (max-width:350px){.lgt-tag{font-size:9.5px;letter-spacing:.03em!important;padding:3px 7px}.lgt-hit{gap:8px;inset:4px 3px}.lgt-l b{font-size:15px}.lgt.s-cur .lgt-l b{font-size:18px}.lgt-r .coin{font-size:15px}.lgt.s-cur .lgt-r .coin{font-size:17px}.lgt-l em{font-size:10.5px;max-width:104px}.lgt-plat{width:140px;margin-left:-70px}.lgc-n{font-size:20px}.lgc-pz .coin{font-size:15.5px}.lgd-r{font-size:12.5px;padding:8px 10px}.lgd-r b{font-size:12px}}
`;
function ligCss() { if (document.getElementById('ligcss')) return; const st = document.createElement('style'); st.id = 'ligcss'; st.textContent = LIGCSS; document.head.append(st); }

/* ---------- Krokene ----------
   Fila lastes etter bui.js: funksjonene der byttes ut her (function-navn er vanlige globale navn), og const-navnene (divBadge, divStars, divShield) spør
   liga.js selv (tre linjer i bui.js). Ingenting her kjører før noe tegnes. */
function ligHook() {
  if (LIG.on) return; LIG.on = 1; ligCss();
  LIG.o = { divRow, divLadder };
  divRow = function () { try { return ligRow(); } catch (e) { return LIG.o.divRow.apply(this, arguments); } };
  divLadder = function () { try { return ligLadder(); } catch (e) { ligClose(1); return LIG.o.divLadder.apply(this, arguments); } };
}
if (typeof document !== 'undefined' && typeof divRow === 'function') ligHook();
